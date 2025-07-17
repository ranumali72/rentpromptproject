const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: false,
});

console.log(`Bundle Analyzer is ${process.env.ANALYZE === 'true' ? 'enabled' : 'disabled'}`);

/** @type {import('next').NextConfig} */

const nextConfig = {
  transpilePackages: ['@radix-ui/react-slider'],
  experimental: {
    esmExternals: false, // disables externalizing ESM packages during build




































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
        hostname: "**",
    },
      {
        protocol: "https",
        hostname: "dev.rentprompts.com",
      },
    ],
    unoptimized: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return [
      {
        source: "/socket.io/:path*",
        destination: "http://localhost:3000/socket.io/:path*",
      },
    ];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  swcMinify: true,
  cacheHandler: require.resolve('./cache-handler.js'),
  cacheMaxMemorySize: 50, // in MB
  onDemandEntries: {
    maxInactiveAge: 60 * 1000, // 60 seconds
    pagesBufferLength: 4,
  },
	fastRefresh: true,
};

console.log('Next.js configuration is being applied...');


module.exports = withBundleAnalyzer({
  ...nextConfig,
  webpack(config, { isServer }) {
    // Additional webpack configuration if needed
    console.log(`Building in ${isServer ? 'server' : 'client'} mode.`);
    return config;
  },
});
