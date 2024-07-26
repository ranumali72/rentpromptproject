
const { S3Client } = require("@aws-sdk/client-s3");

export const getS3Client = () => {
    const s3Client = new S3Client({
        region: "auto",
        endpoint: 'https://6f5872827cafa9e21baa89d28813a330.r2.cloudflarestorage.com', // Replace with your Cloudflare R2 endpoint
        credentials: {
          accessKeyId: process.env.CLOUDFLARE_ACCESS_KEY,
          secretAccessKey: process.env.CLOUDFLARE_SECRET_KEY,
        },
    });

    return s3Client;
}