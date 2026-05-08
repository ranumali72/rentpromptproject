COPY package.json pnpm-lock.yaml* ./

RUN pnpm install --frozen-lockfile

# ---- Build stage ----
FROM base AS build

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN pnpm build

# ---- Production stage ----
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=build /app/.next ./.next
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

# Copy whichever config exists
COPY --from=build /app/next.config.js ./next.config.js

EXPOSE 3000

CMD ["pnpm", "start"]