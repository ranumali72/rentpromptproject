/** @type {import('next').NextConfig} */

const nextConfig = {
	images: {
		remotePatterns: [
			{
				protocol: "http",
				hostname: "localhost",
                pathname:'**',
                port:'3000'
			},
			// {
			// 	protocol: "https",
			// 	hostname: "digitalhippo-production.up.railway.app",
			// },
		],
	},
	swcMinify: true,
	fastRefresh: true,
	optimizeFonts: false, // Disable font optimization
    minify: false,
};

module.exports = nextConfig
