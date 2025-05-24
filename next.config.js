/** @type {import('next').NextConfig} */

const nextConfig = {
	images: {
		remotePatterns: [
			{
			        protocol: 'https',
			        hostname: '**',
			},
			{
				protocol: "https",
				hostname: "dev.rentprompts.com",
			},
		],
		
		unoptimized: true,
		// domains: ['api.dicebear.com'],
		// dangerouslyAllowSVG: true,
    	// contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
	},
	eslint: {
		ignoreDuringBuilds: true,
	  },
    staticPageGenerationTimeout:300,
	typescript: {
		ignoreBuildErrors: true,
	},
	experimental: {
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
    swcMinify: true,
    cacheHandler: require.resolve('./cache-handler.js'),
    cacheMaxMemorySize: 50, // in MB,
    // Optimize on-demand entries
    onDemandEntries: {
        maxInactiveAge: 60 * 1000, // 60 seconds
  			pagesBufferLength: 4,
    },
	fastRefresh: true,
};

module.exports = nextConfig
