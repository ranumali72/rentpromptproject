FROM node:20-alpine as base
RUN apk add --no-cache git
FROM base as builder

ENV NEXT_BUILD="true"

WORKDIR /home/node/app
COPY package*.json ./

# Install SSH client
RUN apt-get update && apt-get install -y openssh-client

COPY . .
RUN yarn install && yarn cache clean
RUN yarn build

FROM base as runtime

# Set environment variables
ENV NEXT_BUILD=""
ENV PAYLOAD_CONFIG_PATH=dist/payload.config.js

WORKDIR /home/node/app
COPY package*.json ./

RUN yarn install --production && yarn cache clean
COPY --from=builder /home/node/app/dist ./dist
COPY --from=builder /home/node/app/build ./build
COPY --from=builder /home/node/app/.next ./.next
COPY --from=builder /home/node/app/public ./public

EXPOSE 3000

CMD ["node", "dist/expressServer.js"]
