/** @type {import('next').NextConfig} */

const nextConfig = {
  transpilePackages: ['@radix-ui/react-slider'],
  experimental: {
    esmExternals: 'loose', // allow ESM packages like @xenova/transformers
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
  // Externalize native/ESM-only packages from webpack bundling
  webpack: (config, { isServer }) => {
    if (isServer) {
      // These packages run in Node.js natively — do not bundle them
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
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001", // Your local API server port
      },
    ],
    formats: ['image/avif', 'image/webp'],

    // Image optimization settings
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 0, // No server cache - Cloudflare handles all caching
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