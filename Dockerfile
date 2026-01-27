ARG PNPM_VERSION=10.28.0

# Build stage
FROM node:22-alpine AS base

# Install dependencies only when needed
FROM base AS deps
ARG PNPM_VERSION
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate
ENV PNPM_STORE_PATH=/pnpm/store
RUN pnpm config set store-dir ${PNPM_STORE_PATH}

# Copy workspace files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/noctua/package.json ./apps/noctua/
COPY packages/ui/package.json ./packages/ui/
COPY packages/utils/package.json ./packages/utils/
COPY packages/tsconfig/package.json ./packages/tsconfig/

# Install only noctua + its workspace deps
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --filter noctua... --frozen-lockfile

# Builder stage
FROM base AS builder
ARG PNPM_VERSION
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/noctua/node_modules ./apps/noctua/node_modules
COPY --from=deps /app/packages ./packages

# Copy source code
COPY . .

# Build the app
ARG SKIP_ENV_VALIDATION=true
ENV SKIP_ENV_VALIDATION=${SKIP_ENV_VALIDATION}
RUN pnpm turbo run build --filter=noctua

# Production stage
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built assets
COPY --from=builder /app/apps/noctua/public ./apps/noctua/public
COPY --from=builder --chown=nextjs:nodejs /app/apps/noctua/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/noctua/.next/static ./apps/noctua/.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "apps/noctua/server.js"]
