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
    
    // Image optimization settings
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year - allows Cloudflare to cache
    dangerouslyAllowSVG: true,
    
    // Using Next.js built-in optimization (no custom loader needed)
    // Next.js will automatically optimize all images based on remotePatterns above
  },
  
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

  // Custom headers to fix Cloudflare caching
  async headers() {
    return [
      {
        source: '/_next/image(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },

};

module.exports = nextConfig;