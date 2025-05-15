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
	}
};

module.exports = nextConfig
