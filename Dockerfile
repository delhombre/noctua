ARG PNPM_VERSION=10.28.0
ARG TURBO_VERSION=2.8.2

# Build stage
FROM node:22-alpine AS base

ARG PNPM_VERSION

RUN apk add --no-cache libc6-compat
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate
ENV PNPM_STORE_PATH=/pnpm/store
RUN pnpm config set store-dir ${PNPM_STORE_PATH}

FROM base AS pruner
ARG TURBO_VERSION

COPY . .
RUN pnpm dlx turbo@${TURBO_VERSION} prune --scope=noctua --docker

FROM base AS deps

COPY --from=pruner /app/out/json/ ./
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml

RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --frozen-lockfile

# Builder stage
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps ./apps
COPY --from=deps /app/packages ./packages
COPY --from=deps /app/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=pruner /app/out/full/ ./

# Build the app
ARG SKIP_ENV_VALIDATION=true
ARG TURBO_API
ARG TURBO_TEAM
ENV SKIP_ENV_VALIDATION=${SKIP_ENV_VALIDATION}
ENV TURBO_API=${TURBO_API}
ENV TURBO_TEAM=${TURBO_TEAM}
ENV TURBO_CACHE_DIR=/turbo
RUN --mount=type=cache,id=turbo-cache,target=/turbo \
  --mount=type=secret,id=turbo_token,required=false \
  sh -c 'export TURBO_TOKEN=$(cat /run/secrets/turbo_token 2>/dev/null || true); pnpm turbo run build --filter=noctua'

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
