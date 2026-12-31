FROM node:22-slim AS web
WORKDIR /app/web
COPY web/package*.json ./
RUN npm ci
COPY web ./
RUN npm run build

FROM node:22-slim
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server ./
COPY --from=web /app/web/dist /app/web/dist
USER node
EXPOSE 3000
CMD ["npx", "tsx", "src/server.ts"]
