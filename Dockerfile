FROM node:18-alpine as base

FROM base as builder


ENV NODE_ENV="production"
ENV MONGODB_URL="mongodb+srv://test:test@cluster0.lowbwlf.mongodb.net/?retryWrites=true&w=majority"
ENV NEXT_BUILD="true"
ENV NEXT_PUBLIC_SERVER_URL="https://dev.rentprompts.com"
ENV NX_DAEMON=""
ENV PAYLOAD_PUBLIC_SERVER_URL="https://dev.rentprompts.com"
ENV PAYLOAD_PUBLIC_SITE_URL="https://dev.rentprompts.com"
ENV PAYLOAD_SECRET="iwillseeyouforever"
ENV STRIPE_WEBHOOK_SECRET="abc"
ENV RESEND_USER="business"
ENV RESEND_API_KEY="re_g6hutZCM_HW51dVW2cA23c1qRs9fZD8dp"
ENV PAYLOAD_CONFIG_PATH="dist/payload.config.js"

WORKDIR /home/node/app
COPY package*.json ./
COPY yarn.lock ./

COPY . .
RUN yarn install && yarn cache clean
RUN yarn build

FROM base as runtime

# Set environment variables
ENV NODE_ENV="production"
ENV MONGODB_URL="mongodb+srv://test:test@cluster0.lowbwlf.mongodb.net/?retryWrites=true&w=majority"
ENV MUID="MUID123"
ENV NEXT_BUILD=""
ENV NEXT_PUBLIC_SERVER_URL="https://dev.rentprompts.com"
ENV NX_DAEMON=""
ENV OPENAI_API_KEY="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"
ENV PAYLOAD_PUBLIC_SERVER_URL="https://dev.rentprompts.com"
ENV PAYLOAD_PUBLIC_SITE_URL="https://dev.rentprompts.com"
ENV PAYLOAD_SECRET="iwillseeyouforever"
ENV PHONEPE_HOST=https://api-preprod.phonepe.com/apis/pg-sandbox
ENV PHONEPE_HOST_UAT="https://api-preprod.phonepe.com/apis/pg-sandbox"
ENV PHONEPE_MERCHANT_ID="RENTPROMPTSUAT"
ENV PHONEPE_PAY_ENDPOINT="/pg/v1/pay"
ENV MUID=MUID123
ENV SALT=abece734-ba82-4d71-9ee3-0c31fab3789e
ENV RAZORPAY_KEY="rzp_test_1RMP8s6Ky24n7i"
ENV RAZORPAY_SECRET="4VJRDLj6hwjuaqg3ExJJ9ZMk"
ENV STRIPE_SECRET_KEY="sk_test_51OfiP4SA5X4MA4CuYMLB0CX9h3HXAv6II3zGeycPOIZeqQtDlBGhjKn4PsfmUxKyYNMwnQ9R62RKXipOlMzu3aZf00b67WnHN1"
ENV RESEND_USER="business"
ENV RESEND_API_KEY="re_g6hutZCM_HW51dVW2cA23c1qRs9fZD8dp"
ENV STRIPE_WEBHOOK_SECRET="abc"
ENV PAYLOAD_CONFIG_PATH="dist/payload.config.js"
ENV PAYMENT_MODE="dev"


# cloudflare
ENV CLOUDFLARE_PUBLIC_BUCKET_NAME="rentprompts-public-assets"
ENV CLOUDFLARE_PUBLIC_ACCESS_KEY="b690c23fb1722dd4612707e7feab701d"
ENV CLOUDFLARE_PUBLIC_SECRET_KEY="08c471c7322f5419d29ffd1d191fc3467f693bef8c553f39bdfd2bbd048f95eb"
ENV CLOUDFLARE_BUCKET_NAME="rentprompts-community-assets"
ENV CLOUDFLARE_ACCESS_KEY = '053f25be15a2b1c8935992d9649587d3'
ENV CLOUDFLARE_SECRET_KEY = 'd4e5bb6781642f2bc1a6ab19d65fa8f7f9495b011a7b365b464d0c65f6ae0836'
ENV CLOUDFLARE_ENDPOINT ="https://6f5872827cafa9e21baa89d28813a330.r2.cloudflarestorage.com"
ENV CLOUDFLARE_PUBLIC_R2="https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev"


WORKDIR /home/node/app
COPY package*.json ./

RUN yarn install --production && yarn cache clean
COPY --from=builder /home/node/app/dist ./dist
COPY --from=builder /home/node/app/build ./build
COPY --from=builder /home/node/app/.next ./.next
COPY --from=builder /home/node/app/media ./media
COPY --from=builder /home/node/app/public ./public
COPY --from=builder /home/node/app/product_files ./product_files

EXPOSE 3000

CMD ["node", "dist/expressServer.js"]
