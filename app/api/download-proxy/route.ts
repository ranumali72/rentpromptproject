import { NextRequest, NextResponse } from "next/server";

// Only allow proxying from known AI provider CDNs + our own storage.
// This prevents the proxy from being abused to fetch arbitrary internet URLs.
const ALLOWED_HOSTS = new Set([
  "rentprompts.com",
  "replicate.delivery",
  "replicate.com",
  "pbxt.replicate.delivery",
  "fal.media",
  "fal.run",
  "openrouter.ai",
  "oaidalleapiprodscus.blob.core.windows.net",
  "runway.com",
  "runwayml.com",
  "imagedelivery.net",
  "videodelivery.net",
]);

const ALLOWED_HOST_SUFFIXES = [
  ".r2.cloudflarestorage.com",
  ".r2.dev",
  ".replicate.delivery",
  ".fal.media",
  ".amazonaws.com",
  ".fal-ai.s3",
];

function isAllowedUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    // Must be HTTPS
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    
    if (ALLOWED_HOSTS.has(host)) return true;
    return ALLOWED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
  } catch {
    return false;
  }
}

function guessExtension(contentType: string, fallbackUrl: string): string {
  const ct = contentType.split(";")[0].trim().toLowerCase();
  const map: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mov",
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/ogg": "ogg",
    "audio/aac": "aac",
    "audio/flac": "flac",
    "audio/x-wav": "wav",
    "application/octet-stream": "",
  };
  if (map[ct]) return map[ct];
  // Fallback: try to extract from URL path
  const urlExt = fallbackUrl.split("?")[0].split(".").pop();
  if (urlExt && urlExt.length <= 5) return urlExt;
  return "download";
}

export async function GET(request: NextRequest) {
  // Verify the caller is an authenticated user. We forward the browser cookies
  // to the Payload /api/users/me endpoint — if it rejects them, deny the download.
  // This prevents unauthenticated actors from using our server as a CDN proxy.
  const serverUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;
  if (serverUrl) {
    try {
      const meRes = await fetch(`${serverUrl}/api/users/me`, {
        headers: {
          cookie: request.headers.get("cookie") ?? "",
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(5_000),
      });
      if (!meRes.ok) {
        return NextResponse.json(
          { error: "Authentication required" },
          { status: 401 }
        );
      }
    } catch {
      return NextResponse.json(
        { error: "Authentication service unavailable" },
        { status: 503 }
      );
    }
  }

  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  const filename = searchParams.get("filename") || "";

  if (!url) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  if (!isAllowedUrl(url)) {
    return NextResponse.json(
      { error: "Domain not permitted for download" },
      { status: 403 }
    );
  }

  try {
    const upstream = await fetch(url, {
      headers: {
        "User-Agent": "RentPrompts-Download-Proxy/1.0",
        Accept: "*/*",
      },
      // 30-second timeout
      signal: AbortSignal.timeout(30_000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Upstream error: ${upstream.status} ${upstream.statusText}` },
        { status: 502 }
      );
    }

    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream";
    const contentLength = upstream.headers.get("content-length");
    const ext = guessExtension(contentType, url);

    // Use caller-supplied name or derive from URL, always add extension
    let downloadName = filename || url.split("/").pop()?.split("?")[0] || `download-${Date.now()}`;
    if (ext && !downloadName.endsWith(`.${ext}`)) {
      downloadName = `${downloadName}.${ext}`;
    }

    // Sanitize filename to prevent header injection (strip quotes and control chars)
    const safeFilename = downloadName.replace(/["\r\n\x00-\x1f]/g, "").slice(0, 200);

    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${safeFilename}"`,
      "Cache-Control": "no-store",
    };
    if (contentLength) headers["Content-Length"] = contentLength;

    return new NextResponse(upstream.body, { status: 200, headers });
  } catch (error: any) {
    const isTimeout = error?.name === "TimeoutError" || error?.code === "ETIMEDOUT";
    return NextResponse.json(
      { error: isTimeout ? "Download timed out" : "Failed to download file" },
      { status: isTimeout ? 504 : 502 }
    );
  }
}
