/** @type {import('next').NextConfig} */

const nextConfig = {
  transpilePackages: ['@radix-ui/react-slider'],
  experimental: {
    esmExternals: false, // disables externalizing ESM packages during build
    // Optimize large packages
    optimizePackageImports: [
      'lucide-react',
      'date-fns',
      'lodash-es',
      '@mui/material',
      '@mui/icons-material',
      '@tabler/icons-react',
      'react-icons'
    ],
  },
  staticPageGenerationTimeout: 120,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "testassets.rentprompts.com", // Your Cloudflare bucket
      },
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "https",
        hostname: "dev.rentprompts.com",
      },
    ],
    formats: ['image/avif', 'image/webp'],

    // unoptimized: true,
    // domains: ['api.dicebear.com'],
    // dangerouslyAllowSVG: true,
    // contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
   ...(process.env.NODE_ENV === 'production'
    ? {
      async headers() {
    return [
      // Cache static assets FOREVER (they have hashed filenames)
      {
        source: '/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=7200, immutable, stale-while-revalidate=60',
          },
        ],
      },
      // Cache Next.js static assets
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=7200, immutable, stale-while-revalidate=60',
          },
        ],
      },
      // Cache images
      {
        source: '/_next/image/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=7200, immutable, stale-while-revalidate=60',
          },
        ],
      },
      // Cache font files
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=7200, immutable, stale-while-revalidate=60',
          },
        ],
      },
    ];
  },
    }: {}),
  
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  compress: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  swcMinify: true,
  // Optimize on-demand entries
  onDemandEntries: {
    maxInactiveAge: 60 * 1000, // 60 seconds
    pagesBufferLength: 4,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  swcMinify: true,
  // Optimize on-demand entries
  onDemandEntries: {
    maxInactiveAge: 60 * 1000, // 60 seconds
    pagesBufferLength: 4,
  },

};

module.exports = nextConfig;