
const { S3Client } = require("@aws-sdk/client-s3");

export const getS3Client = () => {
    const s3Client = new S3Client({
        region: "auto",
        endpoint: process.env.CLOUDFLARE_ENDPOINT', // Replace with your Cloudflare R2 endpoint
        credentials: {
          accessKeyId: process.env.CLOUDFLARE_ACCESS_KEY,
          secretAccessKey: process.env.CLOUDFLARE_SECRET_KEY,
        },
    });

    return s3Client;
}
