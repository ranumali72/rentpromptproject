FROM node:20.16.1-alpine as base

FROM base as builder

ENV NEXT_BUILD="true"

WORKDIR /home/node/app
COPY package*.json ./

COPY . .
RUN npm install --legacy-peer-deps && npm cache clean
RUN npm run build

FROM base as runtime

# Set environment variables
ENV NEXT_BUILD=""

WORKDIR /home/node/app
COPY package*.json ./

RUN npm install --legacy-peer-deps --production && npm cache clean
COPY --from=builder /home/node/app/dist ./dist
COPY --from=builder /home/node/app/build ./build
COPY --from=builder /home/node/app/.next ./.next
COPY --from=builder /home/node/app/public ./public

EXPOSE 3000

CMD ["node", "dist/expressServer.js"]
