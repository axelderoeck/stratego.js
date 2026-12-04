# --- Build stage: install everything and build the app ---
FROM node:26-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Keep only the runtime dependencies (express, ws, dotenv). SQLite is built into
# Node (node:sqlite), so there is no native module to compile.
RUN npm prune --omit=dev

# --- Runtime stage: Node runs the TypeScript server as is ---
FROM node:26-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    API_PORT=3001 \
    DATA_DIR=/data

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
COPY --from=build /app/shared ./shared
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

# The entrypoint starts as root, chowns /data to PUID:PGID (default 1000, the
# built-in node user) and then drops to that user with su-exec.
RUN apk add --no-cache su-exec \
    && chmod +x /usr/local/bin/docker-entrypoint.sh \
    && mkdir -p /data && chown -R node:node /data

EXPOSE 3001
VOLUME ["/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO /dev/null http://127.0.0.1:3001/api/health || exit 1

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "--disable-warning=ExperimentalWarning", "server/index.ts"]
