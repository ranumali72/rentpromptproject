/** @type {import('next').NextConfig} */

const nextConfig = {
	images: {
		domains: ['https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev'], 
		remotePatterns: [
			{
			        protocol: 'https',
			        hostname: 'https://6f5872827cafa9e21baa89d28813a330.r2.cloudflarestorage.com',
			        port: '',
			        pathname: '/rentprompts-public-assets/**',
			},
			{
				protocol: "https",
				hostname: "dev.rentprompts.com",
			},
		],
},

}

module.exports = nextConfig
