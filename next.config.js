/** @type {import('next').NextConfig} */

const nextConfig = {
	images: {
		remotePatterns: [
			{
			        protocol: 'https',
			        hostname: '**',
			},
			// {
			// 	protocol: "https",
			// 	hostname: "dev.rentprompts.com",
			// },
		],
},

}

module.exports = nextConfig
