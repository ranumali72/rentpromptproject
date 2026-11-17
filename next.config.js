/** @type {import('next').NextConfig} */

const nextConfig = {
  transpilePackages: ['@radix-ui/react-slider'],
  // Loaded from node_modules at runtime instead of being bundled into server code
  // (was experimental.serverComponentsExternalPackages + webpack externals).
  serverExternalPackages: [
    'isomorphic-dompurify',
    'jsdom',
    'onnxruntime-node',
    'onnxruntime-web',
    'canvas',
    'undici',
  ],
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'date-fns',
      'lodash-es',
      '@mui/material',
      '@mui/icons-material',
      '@tabler/icons-react',
      'react-icons',
    ],
  },
  // Built with `next build --webpack` / `next dev --webpack` (package.json):
  // Next 16's default, Turbopack, runs Tailwind 3 so that some @layer rules in
  // app/globals.css come out with empty selectors and fail to parse.
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...(config.resolve.fallback || {}),
        fs: false,
        module: false,
        path: false,
        os: false,
        crypto: false,
      };
    }
    
    // Fixes npm packages that depend on native modules like `canvas` and `undici`
    if (!config.resolve.alias) {
      config.resolve.alias = {};
    }
    config.resolve.alias.canvas = false;
    config.resolve.alias.undici = false;

    if (isServer) {
      config.externals = [
        ...(Array.isArray(config.externals) ? config.externals : config.externals ? [config.externals] : []),
        'onnxruntime-node',
        'onnxruntime-web',
        'canvas',
        'undici',
        'isomorphic-dompurify',
        'jsdom',
      ];
    }
    return config;
  },
  staticPageGenerationTimeout: 120,
  trailingSlash: false,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "testassets.rentprompts.com",
      },
      {
        protocol: "https",
        hostname: "assets.rentprompts.com",
      },
      {
        protocol: "https",
        hostname: "pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev",
      },
      {
        protocol: "https",
        hostname: "dev.rentprompts.com",
      },
      // ── Google OAuth avatars ─────────────────────────────────────────────
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      // ── Marketing stock photos (business page testimonials) ──────────────
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      // ── AI-provider generation output + storage (mirrors download-proxy) ──
      {
        protocol: "https",
        hostname: "replicate.delivery",
      },
      {
        protocol: "https",
        hostname: "**.replicate.delivery",
      },
      {
        protocol: "https",
        hostname: "fal.media",
      },
      {
        protocol: "https",
        hostname: "**.fal.media",
      },
      {
        protocol: "https",
        hostname: "fal.run",
      },
      {
        protocol: "https",
        hostname: "openrouter.ai",
      },
      {
        protocol: "https",
        hostname: "oaidalleapiprodscus.blob.core.windows.net",
      },
      {
        protocol: "https",
        hostname: "runway.com",
      },
      {
        protocol: "https",
        hostname: "runwayml.com",
      },
      {
        protocol: "https",
        hostname: "imagedelivery.net",
      },
      {
        protocol: "https",
        hostname: "videodelivery.net",
      },
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
      {
        protocol: "https",
        hostname: "**.r2.cloudflarestorage.com",
      },
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
      },
      // ── Local dev ────────────────────────────────────────────────────────
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
      },
    ],

    formats: ['image/webp'],
    // Next 16 only serves quality 75 unless listed; two images ask for 100.
    qualities: [75, 100],
    // Next 16 refuses to optimize images from private IPs; the local backend
    // (localhost:3001, above) needs it in development.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
    // Cache optimized images server-side for 7 days (Cloudflare CDN caches further)
    minimumCacheTTL: 60 * 60 * 24 * 7,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'inline',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  compress: true,
  env: {
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 4,
  },

  // Security + trust headers applied to every route. Light SEO trust signal,
  // real security value. Kept conservative (no CSP) to avoid breaking the many
  // third-party embeds (GTM, Clarity, Meta Pixel, PostHog, R2 assets).
  async headers() {
    return [
      // Beta SEO preview (SEO_PREVIEW=true at build): pages carry production metadata, so the
      // whole deploy also sends X-Robots-Tag: noindex. Fails closed: when the variable is absent
      // nothing is added, so production can never receive this header by accident.
      ...(process.env.SEO_PREVIEW === 'true' && process.env.SERVER_ENV !== 'prod'
        ? [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]
        : []),
      {
        source: '/:path*',
        headers: [
          {
            // 1-year HSTS WITHOUT `includeSubDomains`/`preload`. Those are
            // hard-to-reverse commitments that force every subdomain
            // (api., devpayload., beta., …) to HTTPS-forever — only add them
            // once every subdomain is confirmed HTTPS-clean.
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(self), geolocation=()',
          },
        ],
      },
    ]
  },

  async redirects() {
    return [
      {
        source: '/ai-apps',
        destination: '/marketplace',
        permanent: true,
      },
      {
        source: '/products',
        destination: '/marketplace?displayProducts=true',
        permanent: true,
      },
    ];
  },

  // ── PostHog reverse proxy ───────────────────────────────────────────────────
  // Routes PostHog ingestion through our OWN domain (rentprompts.com/ingest/*)
  // so ad blockers / privacy extensions can't block the requests to a known
  // 3rd-party analytics host — recovering otherwise-lost events. The client SDK
  // points api_host at "/ingest" (NEXT_PUBLIC_POSTHOG_HOST). US cloud region:
  //   - static assets (recorder, surveys, config) → us-assets.i.posthog.com
  //   - everything else (capture, flags, replay)   → us.i.posthog.com
  async rewrites() {
    return [
      {
        source: '/ingest/static/:path*',
        destination: 'https://us-assets.i.posthog.com/static/:path*',
      },
      {
        source: '/ingest/:path*',
        destination: 'https://us.i.posthog.com/:path*',
      },
    ];
  },
  // PostHog's API expects trailing-slash paths to pass through unchanged; without
  // this, Next's trailing-slash redirect would break some PostHog requests.
  skipTrailingSlashRedirect: true,
};

module.exports = nextConfig;
