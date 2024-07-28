FROM node:18-alpine as base

FROM base as builder


ENV NEXT_BUILD="true"

WORKDIR /home/node/app
COPY package*.json ./
COPY yarn.lock ./

COPY . .
RUN yarn install && yarn cache clean
RUN yarn build

FROM base as runtime

# Set environment variables
ENV NEXT_BUILD=""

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
