# Web UI (default) + optional CLI via MODE=cli
FROM node:22-slim AS web-build

WORKDIR /app/web
COPY web/package.json ./
RUN npm install --no-audit --no-fund

COPY web/ ./
RUN npm run build

FROM python:3.11-slim AS cli-deps
WORKDIR /app
COPY cli/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

FROM nginx:1.27-alpine AS web

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=web-build /app/web/dist /usr/share/nginx/html

# CLI binaries for MODE=cli
COPY --from=cli-deps /usr/local /usr/local
COPY cli/ /app/cli/

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 8601
ENTRYPOINT ["/entrypoint.sh"]
