FROM node:22-bookworm-slim AS base
WORKDIR /app

FROM base AS deps
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build
RUN npx esbuild src/scripts/seed-owner.ts --bundle --platform=node --format=cjs --outfile=/app/seed-owner.cjs --external:better-sqlite3 --external:sharp
RUN npx esbuild src/scripts/seed-demo.ts --bundle --platform=node --format=cjs --outfile=/app/seed-demo.cjs --external:better-sqlite3 --external:sharp

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN apt-get update && apt-get install -y --no-install-recommends sqlite3 && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/seed-owner.cjs ./seed-owner.cjs
COPY --from=builder /app/seed-demo.cjs ./seed-demo.cjs

RUN mkdir -p /app/data/db /app/data/media

EXPOSE 3000
CMD ["node", "server.js"]
