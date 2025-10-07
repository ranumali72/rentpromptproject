import { PayloadRequest } from "payload/types";
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';

export const downloadWorkshopBrochure = async (req: PayloadRequest, res: any) => {
  try {
    const { workshopId } = req.params;
    const { payload } = req;
    const dispositionType = (req.query && (req.query as any).mode === 'inline') ? 'inline' : 'attachment';

    if (!workshopId) {
      return res.status(400).json({ 
        error: "Workshop ID is required" 
      });
    }

    // Get workshop with brochure
    const workshop: any = await payload.findByID({
      collection: "workshops",
      id: workshopId,
      depth: 1, // Need depth to populate the brochure media
    });

    if (!workshop) {
      return res.status(404).json({ 
        error: "Workshop not found" 
      });
    }

    if (!workshop.brochure) {
      return res.status(404).json({ 
        error: "No brochure available for this workshop" 
      });
    }

    // Check if workshop is published (allow access to brochure for published workshops)
    if (workshop.status !== 'published') {
      return res.status(403).json({ 
        error: "Brochure not available for unpublished workshops" 
      });
    }

    const brochure = workshop.brochure;
    
    // Validate that it's a PDF
    if (!brochure.mimeType || !brochure.mimeType.includes('pdf')) {
      return res.status(400).json({ 
        error: "Brochure is not a PDF file" 
      });
    }

    // Try to stream from Cloudflare R2 (public media bucket) to avoid cross-origin issues
    try {
      const s3Client = new S3Client({
        region: 'auto',
        endpoint: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_ENDPOINT,
        credentials: {
          accessKeyId: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_PUBLIC_ACCESS_KEY as string,
          secretAccessKey: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_PUBLIC_SECRET_KEY as string,
        },
      });
      let key: string | undefined = brochure?.filename;

      // If we don't have a filename, attempt to derive key from URL
      if (!key && brochure?.url) {
        try {
          const u = new URL(brochure.url);
          key = decodeURIComponent(u.pathname.replace(/^\/+/, ''));
        } catch {}
      }

      if (key) {
        const safeFileName = `${workshop.title.replace(/[^a-zA-Z0-9]/g, '_')}_Brochure.pdf`;
        const command = new GetObjectCommand({
          Bucket: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_PUBLIC_BUCKET_NAME,
          Key: key,
        });
        const s3Response = await s3Client.send(command);
        const fileStream = s3Response.Body as any;

        res.setHeader('Content-Disposition', `${dispositionType}; filename="${safeFileName}"`);
        res.setHeader('Content-Type', s3Response.ContentType || 'application/pdf');
        if (s3Response.ContentLength) {
          res.setHeader('Content-Length', s3Response.ContentLength.toString());
        }
        res.setHeader('Cache-Control', 'public, max-age=3600');

        fileStream.on?.('error', (err: any) => {
          console.error('Error streaming brochure from R2:', err);
          if (!res.headersSent) {
            res.status(500).json({ error: 'Error streaming brochure' });
          }
        });

        fileStream.pipe(res);
        return;
      }
    } catch (e) {
      console.error('Error fetching brochure from R2:', e);
    }

    // Fallback: proxy via HTTP from brochure.url to avoid CORS in browser
    if (brochure.url) {
      try {
        const safeFileName = `${workshop.title.replace(/[^a-zA-Z0-9]/g, '_')}_Brochure.pdf`;
        const upstream = await fetch(brochure.url);
        if (!upstream.ok) throw new Error(`Upstream responded ${upstream.status}`);

        const contentType = upstream.headers.get('content-type') || 'application/pdf';
        const contentLength = upstream.headers.get('content-length');

        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Disposition', `${dispositionType}; filename="${safeFileName}"`);
        if (contentLength) res.setHeader('Content-Length', contentLength);
        res.setHeader('Cache-Control', 'public, max-age=3600');

        // Stream or buffer the response body
        if (upstream.body && (upstream as any).body.getReader) {
          // In Node 18, convert Web ReadableStream to Node stream
          const { Readable } = require('stream');
          // @ts-ignore
          Readable.fromWeb(upstream.body).pipe(res);
          return;
        } else {
          const arrayBuffer = await upstream.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          res.end(buffer);
          return;
        }
      } catch (err) {
        console.error('HTTP proxy fallback failed:', err);
        // Continue to local file fallback below
      }
    }

    // If file is stored locally, serve it directly
    const fs = require('fs');
    const path = require('path');
    
    if (brochure.filename) {
      const filePath = path.join(process.cwd(), 'media', brochure.filename);
      
      if (fs.existsSync(filePath)) {
        const safeFileName = `${workshop.title.replace(/[^a-zA-Z0-9]/g, '_')}_Brochure.pdf`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `${dispositionType}; filename="${safeFileName}"`);
        return res.sendFile(filePath);
      }
    }

    return res.status(404).json({ 
      error: "Brochure file not found" 
    });

  } catch (error) {
    console.error("Error downloading workshop brochure:", error);
    return res.status(500).json({ 
      success: false,
      error: "Failed to download brochure",
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
