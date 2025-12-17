import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  // Validate URL is from allowed domains
  const allowedDomains = [
    "rentprompts.com",
    "pub-",  // Cloudflare R2 public URLs
    "r2.cloudflarestorage.com",
  ];

  const isAllowed = allowedDomains.some((domain) => url.includes(domain));
  if (!isAllowed) {
    return NextResponse.json({ error: "Domain not allowed" }, { status: 403 });
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "RentPrompts-Download-Proxy/1.0",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch: ${response.statusText}` },
        { status: response.status }
      );
    }

    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();

    // Determine filename from URL or generate one
    const urlPath = new URL(url).pathname;
    const filename = urlPath.split("/").pop() || `download-${Date.now()}`;

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": arrayBuffer.byteLength.toString(),
      },
    });
  } catch (error: any) {
    console.error("Download proxy error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to download" },
      { status: 500 }
    );
  }
}
