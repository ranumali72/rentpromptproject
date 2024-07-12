/** @type {import('next').NextConfig} */

const nextConfig = {
	images: {
		domains: ['https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev'], 
		remotePatterns: [
			{
				protocol: "http",
				hostname: "localhost",
		                pathname:'**',
		                port:'3000'
			},
			{
				protocol: "https",
				hostname: "dev.rentprompts.com",
			},
		],
},

}

module.exports = nextConfig
