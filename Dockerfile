# The website and the server in one container. See docs/changes/add-pipeline.md.

# The full image, not -slim: Prisma needs openssl and the Gluestack setup needs git
FROM node:22 AS base
RUN npm install -g pnpm@10.28.0

# 1. Build the website. It calls the server at its own address, under /api.
FROM base AS website
WORKDIR /app/client
COPY client/package.json client/pnpm-lock.yaml client/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY client/ ./
RUN bash scripts/setup-ui.sh
ENV EXPO_PUBLIC_BACKEND_URL=/api
RUN pnpm build:web

# 2. The server, with the website's files beside it
FROM base
WORKDIR /app/server
COPY server/package.json server/pnpm-lock.yaml server/pnpm-workspace.yaml ./
COPY server/prisma ./prisma
RUN pnpm install --frozen-lockfile && pnpm exec prisma generate
COPY server/ ./
# A volume mounted on uploads/ hides the photos in the repository, so keep a
# copy to fill the volume from
RUN cp -r uploads uploads-initial
COPY --from=website /app/client/dist /app/website

ENV NODE_ENV=production WEBSITE_DIR=/app/website
EXPOSE 3000
CMD ["sh", "-c", "cp -rn uploads-initial/. uploads/ && exec node src/app.js"]
