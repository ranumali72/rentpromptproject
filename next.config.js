/** @type {import('next').NextConfig} */

const nextConfig = {
  transpilePackages: ['@radix-ui/react-slider'],
  experimental: {
    esmExternals: 'loose',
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
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = [
        ...(Array.isArray(config.externals) ? config.externals : config.externals ? [config.externals] : []),
        '@xenova/transformers',
        'vectra',
        'onnxruntime-node',
        'onnxruntime-web',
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
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
      },
    ],
    // Prefer AVIF → WebP — Next.js serves best format the browser supports
    formats: ['image/avif', 'image/webp'],
    // Cache optimized images server-side for 7 days (Cloudflare CDN caches further)
    minimumCacheTTL: 60 * 60 * 24 * 7,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  compress: true,
  swcMinify: true,
  env: {
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  swcMinify: true,
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 4,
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
};

module.exports = nextConfig;
