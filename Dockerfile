FROM node:20-alpine as base
RUN apk add --no-cache git

FROM base as builder

ENV NEXT_BUILD="true"
ENV MONGODB_URL="mongodb+srv://rentprompts:Bhatanyawadi%401@rentprompts.hk1sbrr.mongodb.net/Rentprompts-prod"
ENV NEXT_PUBLIC_SERVER_URL="https://rentprompts.com"
ENV NX_DAEMON=""
ENV OPENAI_API_KEY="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"
ENV PAYLOAD_CONFIG_PATH="dist/payload.config.js"
ENV PAYLOAD_PUBLIC_SERVER_URL="https://rentprompts.com"
ENV PAYLOAD_PUBLIC_SITE_URL="https://rentprompts.com"
ENV PAYLOAD_SECRET="wewillseeyouforever"
ENV RESEND_API_KEY="re_g6hutZCM_HW51dVW2cA23c1qRs9fZD8dp"
ENV RESEND_USER="business"
ENV STRIPE_WEBHOOK_SECRET="abc"
ENV CLOUDFLARE_ACCESS_KEY="cb71ea3ae9f6e805a48b24b8ec5baef8"
ENV CLOUDFLARE_BUCKET_NAME="rentprompts-community-prod"
ENV CLOUDFLARE_ENDPOINT="https://6f5872827cafa9e21baa89d28813a330.r2.cloudflarestorage.com"
ENV CLOUDFLARE_PUBLIC_ACCESS_KEY="d093ea78de8145907329bc2e138e4ac7"
ENV CLOUDFLARE_PUBLIC_BUCKET_NAME="rentprompts-public-prod"
ENV CLOUDFLARE_PUBLIC_R2="https://pub-da3424292dce4cf68a2a723d4b46e866.r2.dev"
ENV CLOUDFLARE_PUBLIC_SECRET_KEY="09bdc87e60e00c48f9f979a6e2441beab493006ebcc2d4e5a7386b7e4080ea7f"
ENV CLOUDFLARE_SECRET_KEY="ea8360c9cda6f2ed06e33b2eff98cade87933451894ed75f84300a86631bb3d9"

WORKDIR /home/node/app
COPY package*.json ./

COPY . .
RUN yarn install && yarn cache clean
RUN yarn build

FROM base as runtime

# Set environment variables
ENV NEXT_BUILD=""
ENV CLOUDFLARE_ACCESS_KEY="cb71ea3ae9f6e805a48b24b8ec5baef8"
ENV CLOUDFLARE_BUCKET_NAME="rentprompts-community-prod"
ENV CLOUDFLARE_ENDPOINT="https://6f5872827cafa9e21baa89d28813a330.r2.cloudflarestorage.com"
ENV CLOUDFLARE_PUBLIC_ACCESS_KEY="d093ea78de8145907329bc2e138e4ac7"
ENV CLOUDFLARE_PUBLIC_BUCKET_NAME="rentprompts-public-prod"
ENV CLOUDFLARE_PUBLIC_R2="https://pub-da3424292dce4cf68a2a723d4b46e866.r2.dev"
ENV CLOUDFLARE_PUBLIC_SECRET_KEY="09bdc87e60e00c48f9f979a6e2441beab493006ebcc2d4e5a7386b7e4080ea7f"
ENV CLOUDFLARE_SECRET_KEY="ea8360c9cda6f2ed06e33b2eff98cade87933451894ed75f84300a86631bb3d9"
ENV MONGODB_URL="mongodb+srv://rentprompts:Bhatanyawadi%401@rentprompts.hk1sbrr.mongodb.net/Rentprompts-prod"
ENV MUID="MUID123"
ENV NEXT_PUBLIC_SERVER_URL="https://rentprompts.com"
ENV NX_DAEMON=""
ENV OPENAI_API_KEY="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"
ENV PAYLOAD_CONFIG_PATH="dist/payload.config.js"
ENV PAYLOAD_PUBLIC_SERVER_URL="https://rentprompts.com"
ENV PAYLOAD_PUBLIC_SITE_URL="https://rentprompts.com"
ENV PAYLOAD_SECRET="iwillseeyouforever"
ENV PAYMENT_MODE="dev"
ENV PHONEPE_HOST="https://api-preprod.phonepe.com/apis/pg-sandbox"
ENV PHONEPE_HOST_UAT="https://api-preprod.phonepe.com/apis/pg-sandbox"
ENV PHONEPE_MERCHANT_ID="RENTPROMPTSUAT"
ENV PHONEPE_PAY_ENDPOINT="/pg/v1/pay"
ENV RAZORPAY_KEY="rzp_test_1RMP8s6Ky24n7i"
ENV RAZORPAY_SECRET="4VJRDLj6hwjuaqg3ExJJ9ZMk"
ENV RESEND_API_KEY="re_g6hutZCM_HW51dVW2cA23c1qRs9fZD8dp"
ENV RESEND_USER="business"
ENV SALT="abece734-ba82-4d71-9ee3-0c31fab3789e"
ENV STRIPE_SECRET_KEY="sk_test_51OfiP4SA5X4MA4CuYMLB0CX9h3HXAv6II3zGeycPOIZeqQtDlBGhjKn4PsfmUxKyYNMwnQ9R62RKXipOlMzu3aZf00b67WnHN1"
ENV STRIPE_WEBHOOK_SECRET="abc"

WORKDIR /home/node/app
COPY package*.json ./

RUN yarn install --production && yarn cache clean
COPY --from=builder /home/node/app/dist ./dist
COPY --from=builder /home/node/app/build ./build
COPY --from=builder /home/node/app/.next ./.next
COPY --from=builder /home/node/app/public ./public

EXPOSE 3000

CMD ["node", "dist/expressServer.js"]
