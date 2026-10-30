import { convertToWebP, isImageFile } from './imageConverter'

export interface UploadResult {
  id: string
  filename: string
  url: string
  mimeType: string
  filesize: number
  doc?: any
}

interface PresignedUrlResponse {
  success: boolean
  presignedUrl: string
  key: string
  publicUrl: string
  collection: string
  message?: string
}

interface ConfirmUploadResponse {
  success: boolean
  doc: { id: string; filename: string; url: string; mimeType: string; filesize: number }
  message?: string
}

// The token is identical for every upload in a session, but this used to be re-fetched on
// each one — a full round trip before any bytes could start moving. Cached in-module and
// de-duplicated so concurrent uploads share a single request.
//
// resetUploadAuthCache() is called explicitly on sign-out (profilenav.tsx), but sign-in
// can happen through more than one entry point (email/password, OAuth, magic link) and a
// cache reset was easy to miss on any path that doesn't call it — logout is a client-side
// navigation, not a hard reload, so a stale cached token would otherwise silently survive
// into a second user's session in the same tab. A short TTL bounds that exposure to a
// known worst case even if some login path is never wired up to call the reset directly.
let cachedTokenPromise: Promise<string | null> | null = null
let cachedTokenAt = 0
const TOKEN_CACHE_TTL_MS = 2 * 60_000

async function getAuthToken(): Promise<string | null> {
  if (cachedTokenPromise && Date.now() - cachedTokenAt < TOKEN_CACHE_TTL_MS) return cachedTokenPromise
  cachedTokenAt = Date.now()
  cachedTokenPromise = (async () => {
    try {
      const res = await fetch('/api/auth/token', { method: 'GET', credentials: 'include' })
      if (!res.ok) return null
      const data = await res.json()
      return data.token || null
    } catch {
      return null
    }
  })()
  const token = await cachedTokenPromise
  // A null result may just mean the session wasn't ready yet — don't cache the failure.
  if (!token) cachedTokenPromise = null
  return token
}

/** Call after login/logout so the next upload re-authenticates. */
export function resetUploadAuthCache() {
  cachedTokenPromise = null
  cachedTokenAt = 0
}

export interface UploadOptions {
  onProgress?: (percent: number) => void
  /** Longest-edge cap for images, in px. Omit to upload at original resolution. */
  maxDimension?: number
}

// fetch() has no upload-progress API, so the direct-to-R2 PUT — the slowest part of any
// upload — used to report nothing between the 20% and 80% checkpoints, making the bar
// look frozen and then jump. XHR's upload.onprogress gives real byte-level progress.
function putWithProgress(
  url: string,
  body: Blob,
  contentType: string,
  onProgress?: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url, true)
    xhr.setRequestHeader('Content-Type', contentType)
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return
      // Real transfer progress mapped into the 20–80% band (conversion/presign own
      // 0–20%, confirm-upload owns 80–100%).
      onProgress?.(20 + Math.round((event.loaded / event.total) * 60))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(`Direct upload failed: ${xhr.statusText || xhr.status}`))
    }
    xhr.onerror = () => reject(new Error('Direct upload failed: network error'))
    xhr.send(body)
  })
}

export async function uploadWithPresignedUrl(
  file: File,
  collection: 'media' | 'product_files' = 'media',
  onProgress?: (percent: number) => void,
  maxDimension?: number,
): Promise<UploadResult> {
  let fileToUpload: Blob = file
  let filename = file.name
  let mimeType = file.type || 'application/octet-stream'

  if (collection === 'media' && isImageFile(file)) {
    onProgress?.(5)
    try {
      const converted = await convertToWebP(file, 0.8, maxDimension)
      fileToUpload = converted.blob
      filename = converted.filename
      mimeType = 'image/webp'
    } catch {
      // fallback to original
    }
  }

  onProgress?.(10)

  const authToken = await getAuthToken()
  const authHeaders: Record<string, string> = authToken ? { Authorization: `JWT ${authToken}` } : {}

  const presignedRes = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/get-presigned-url`,
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({ filename, contentType: mimeType, collection, fileSize: fileToUpload.size }),
    },
  )

  if (!presignedRes.ok) {
    if (presignedRes.status === 400) {
      const errBody = await presignedRes.json().catch(() => null)
      throw new Error(errBody?.message || `Failed to get upload URL: ${presignedRes.statusText}`)
    }
    throw new Error(`Failed to get upload URL: ${presignedRes.statusText}`)
  }

  const presignedData: PresignedUrlResponse = await presignedRes.json()
  if (!presignedData.success) throw new Error(presignedData.message || 'Failed to get presigned URL')

  onProgress?.(20)

  await putWithProgress(presignedData.presignedUrl, fileToUpload, mimeType, onProgress)

  onProgress?.(80)

  const confirmRes = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/confirm-upload`,
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({
        key: presignedData.key,
        filename: presignedData.key,
        url: presignedData.publicUrl,
        mimeType,
        filesize: fileToUpload.size,
        collection,
      }),
    },
  )

  if (!confirmRes.ok) throw new Error(`Failed to confirm upload: ${confirmRes.statusText}`)

  const confirmData: ConfirmUploadResponse = await confirmRes.json()
  if (!confirmData.success) throw new Error(confirmData.message || 'Failed to confirm upload')

  onProgress?.(100)

  return {
    id: confirmData.doc.id,
    filename: confirmData.doc.filename,
    url: confirmData.doc.url,
    mimeType: confirmData.doc.mimeType,
    filesize: confirmData.doc.filesize,
    doc: confirmData.doc,
  }
}

export async function uploadLegacy(
  file: File,
  collection: 'media' | 'product_files' = 'media',
): Promise<UploadResult> {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/${collection}?depth=0`,
    { method: 'POST', credentials: 'include', body: formData },
  )

  if (!res.ok) throw new Error(`Upload failed: ${res.statusText}`)

  const data = await res.json()
  if (!data?.doc?.id) throw new Error('Invalid response from server')

  return {
    id: data.doc.id,
    filename: data.doc.filename,
    url: data.doc.url,
    mimeType: data.doc.mimeType || file.type,
    filesize: data.doc.filesize || file.size,
    doc: data.doc,
  }
}

export async function smartUpload(
  file: File,
  collection: 'media' | 'product_files' = 'media',
  onProgress?: (percent: number) => void,
  maxDimension?: number,
): Promise<UploadResult> {
  const usePresigned = file.size > 1 * 1024 * 1024 || isImageFile(file)
  if (usePresigned) return uploadWithPresignedUrl(file, collection, onProgress, maxDimension)
  return uploadLegacy(file, collection)
}

/**
 * Upload multiple files in parallel.
 * - Fetches the auth token once (shared across all uploads)
 * - Converts images to WebP in parallel
 * - Requests all presigned URLs in parallel
 * - Uploads to R2 in parallel
 * - Confirms all uploads in parallel
 * This is much faster than calling smartUpload() sequentially for each file.
 */
export async function batchUpload(
  files: File[],
  collection: 'media' | 'product_files' = 'media',
): Promise<UploadResult[]> {
  if (!files.length) return []

  // 1. Get auth token once
  const authToken = await getAuthToken()
  const authHeaders: Record<string, string> = authToken ? { Authorization: `JWT ${authToken}` } : {}

  // 2. Convert images to WebP in parallel
  const prepared = await Promise.all(
    files.map(async (file) => {
      if (collection === 'media' && isImageFile(file)) {
        try {
          const converted = await convertToWebP(file, 0.8)
          return { blob: converted.blob, filename: converted.filename, mimeType: 'image/webp' as string }
        } catch {
          // fallback to original
        }
      }
      return { blob: file as Blob, filename: file.name, mimeType: file.type }
    })
  )

  // 3. Request all presigned URLs in parallel
  const presignedResults = await Promise.all(
    prepared.map(({ filename, mimeType, blob }) =>
      fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/get-presigned-url`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ filename, contentType: mimeType, collection, fileSize: blob.size }),
      }).then(async (res) => {
        if (!res.ok) throw new Error(`Failed to get upload URL: ${res.statusText}`)
        const data: PresignedUrlResponse = await res.json()
        if (!data.success) throw new Error(data.message || 'Failed to get presigned URL')
        return data
      })
    )
  )

  // 4. Upload all files to R2 in parallel
  await Promise.all(
    presignedResults.map(({ presignedUrl }, i) =>
      fetch(presignedUrl, {
        method: 'PUT',
        mode: 'cors',
        headers: { 'Content-Type': prepared[i].mimeType },
        body: prepared[i].blob,
      }).then((res) => {
        if (!res.ok) throw new Error(`Direct upload failed: ${res.statusText}`)
      })
    )
  )

  // 5. Confirm all uploads in parallel
  const confirmed = await Promise.all(
    presignedResults.map(({ key, publicUrl }, i) =>
      fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/confirm-upload`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          key,
          filename: key,
          url: publicUrl,
          mimeType: prepared[i].mimeType,
          filesize: prepared[i].blob.size,
          collection,
        }),
      }).then(async (res) => {
        if (!res.ok) throw new Error(`Failed to confirm upload: ${res.statusText}`)
        const data: ConfirmUploadResponse = await res.json()
        if (!data.success) throw new Error(data.message || 'Failed to confirm upload')
        return data.doc
      })
    )
  )

  return confirmed.map((doc) => ({
    id: doc.id,
    filename: doc.filename,
    url: doc.url,
    mimeType: doc.mimeType,
    filesize: doc.filesize,
    doc,
  }))
}
