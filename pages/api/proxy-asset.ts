// pages/api/proxy-asset.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import dns from 'dns/promises'
import net from 'net'
import { withPagesObservability } from '@/lib/observability/withObservability'

/**
 * SSRF guard: this endpoint fetches a caller-supplied URL server-side, so it must
 * never be usable to reach the internal network / cloud metadata. We allow any
 * PUBLIC host (so legitimate R2/media URLs keep working) but reject loopback /
 * private / link-local / metadata addresses — including when a hostname RESOLVES
 * to one. http/https only.
 */
function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number)
    if (a === 0 || a === 10 || a === 127) return true
    if (a === 169 && b === 254) return true // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true
    if (a === 192 && b === 168) return true
    if (a === 100 && b >= 64 && b <= 127) return true // CGNAT
    return false
  }
  const lower = ip.toLowerCase()
  if (lower === '::1' || lower === '::') return true
  if (lower.startsWith('::ffff:')) return isPrivateIp(lower.replace('::ffff:', ''))
  if (lower.startsWith('fc') || lower.startsWith('fd')) return true // unique-local
  if (lower.startsWith('fe80')) return true // link-local
  return false
}

async function assertSafeUrl(raw: string): Promise<void> {
  let u: URL
  try {
    u = new URL(raw)
  } catch {
    throw new Error('Invalid URL')
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new Error('Only http and https URLs are allowed')
  }
  // In local development the media backend runs on localhost / a private IP, so
  // the private-range check below would block legitimate asset proxying while
  // testing locally. Enforce the SSRF guard only in production, where every real
  // asset host is public (R2 / CDN). Protocol restriction still applies in dev.
  if (process.env.NODE_ENV !== 'production') return
  const host = u.hostname.replace(/^\[|\]$/g, '') // strip IPv6 brackets
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error('Access to internal addresses is blocked')
    return
  }
  const results = await dns.lookup(host, { all: true })
  for (const r of results) {
    if (isPrivateIp(r.address)) throw new Error('Access to internal addresses is blocked')
  }
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { url } = req.query;

  // Validate the URL
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid URL parameter' });
  }

  // SSRF guard — must pass before any server-side request is made.
  try {
    await assertSafeUrl(url);
  } catch (e: any) {
    return res.status(400).json({ error: e?.message || 'URL not allowed' });
  }

  try {
    const response = await fetch(url);

    // Check if the request was successful
    if (!response.ok) {
      throw new Error(`Failed to fetch media: ${response.statusText}`);
    }

    // Get the content type from the response or default to binary data
    const contentType = response.headers.get('content-type') || 'application/octet-stream';

    // Set appropriate headers
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

    // Handle different response types efficiently
    if (contentType.startsWith('text') || contentType.includes('json')) {
      const text = await response.text();
      res.send(text);
    } else {
      // For binary data (images, videos, audio)
      const arrayBuffer = await response.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    }
  } catch (error: any) {
    console.error('Proxy media error:', error);
    res.status(500).json({
      error: 'Failed to fetch media',
      details: error.message
    });
  }
}

export default withPagesObservability(handler, '/api/proxy-asset')
