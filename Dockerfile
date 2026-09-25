# Stage 1: Base image
FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat git

# Enable corepack (bundled with Node 24; Node 25+ no longer ships it)
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# Stage 2: Build stage
FROM base AS builder
WORKDIR /app

# Copy package files first (for caching). patches/ holds pnpm patchedDependencies,
# which the install below applies (it fails without them).
COPY package.json pnpm-lock.yaml* ./
COPY patches ./patches

# Install dependencies (including dev)
RUN pnpm install --frozen-lockfile

# Copy rest of the code
COPY . .

# Build Next.js app
RUN pnpm build

# Stage 3: Runtime image
FROM base AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_SHARP_PATH=/app/node_modules/sharp

# Copy only package files (+ pnpm patches, applied by the install)
COPY package.json pnpm-lock.yaml* ./
COPY patches ./patches

# Install only production dependencies
RUN pnpm install --prod --frozen-lockfile

# Copy built app from builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/next.config.js ./next.config.js
COPY --from=builder /app/package.json ./package.json

COPY --from=builder /app/scripts ./scripts

EXPOSE 3000

CMD ["pnpm", "start"]