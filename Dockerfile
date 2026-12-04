# syntax=docker/dockerfile:1.7
# Next.js standalone image. Node images from 25 on ship without
# corepack: it is installed here, then it runs the pnpm version pinned by "packageManager" in package.json.
ARG NODE_IMAGE=node:26.14.0-alpine

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1
RUN npm install -g corepack@0.36.0 && corepack enable pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

FROM deps AS build
# Error tracking of the browser bundle: Next.js inlines these at build time. Empty (the default), the SDK is a no-op.
ARG NEXT_PUBLIC_SENTRY_DSN=""
ARG NEXT_PUBLIC_SENTRY_RELEASE=""
COPY . .
# The site's settings are read at build time from the env_local secret, never baked into a layer.
RUN --mount=type=secret,id=env_local,target=/app/.env.local pnpm build

FROM ${NODE_IMAGE} AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next/main/standalone ./
COPY --from=build --chown=node:node /app/.next/main/static ./.next/main/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
