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

async function getAuthToken(): Promise<string | null> {
  try {
    const res = await fetch('/api/auth/token', { method: 'GET', credentials: 'include' })
    if (!res.ok) return null
    const data = await res.json()
    return data.token || null
  } catch {
    return null
  }
}

export async function uploadWithPresignedUrl(
  file: File,
  collection: 'media' | 'product_files' = 'media',
  onProgress?: (percent: number) => void,
): Promise<UploadResult> {
  let fileToUpload: Blob = file
  let filename = file.name
  let mimeType = file.type

  if (collection === 'media' && isImageFile(file)) {
    onProgress?.(5)
    try {
      const converted = await convertToWebP(file, 0.8)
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
      body: JSON.stringify({ filename, contentType: mimeType, collection }),
    },
  )

  if (!presignedRes.ok) throw new Error(`Failed to get upload URL: ${presignedRes.statusText}`)

  const presignedData: PresignedUrlResponse = await presignedRes.json()
  if (!presignedData.success) throw new Error(presignedData.message || 'Failed to get presigned URL')

  onProgress?.(20)

  const uploadRes = await fetch(presignedData.presignedUrl, {
    method: 'PUT',
    mode: 'cors',
    headers: { 'Content-Type': mimeType },
    body: fileToUpload,
  })

  if (!uploadRes.ok) throw new Error(`Direct upload failed: ${uploadRes.statusText}`)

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
): Promise<UploadResult> {
  const usePresigned = file.size > 1 * 1024 * 1024 || isImageFile(file)
  if (usePresigned) return uploadWithPresignedUrl(file, collection, onProgress)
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
    prepared.map(({ filename, mimeType }) =>
      fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/get-presigned-url`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ filename, contentType: mimeType, collection }),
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
