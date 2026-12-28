# ─── Stage 1: dev (hot reload) — used by docker-compose.yml ───
FROM node:20-alpine AS dev
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npm", "start"]

# ─── Stage 2: build the static files ───────────────────────────
FROM dev AS build
ARG REACT_APP_API_URL=/api
ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV CI=false
RUN npm run build

# ─── Stage 3: production image (default target) ────────────────
# Only nginx + the built files: no Node, no source code, no dev dependencies
FROM nginx:alpine AS prod
COPY --from=build /app/build /usr/share/nginx/html
# SPA fallback: unknown paths (e.g. /admin/login) return index.html
RUN printf 'server {\n  listen 80;\n  root /usr/share/nginx/html;\n  location / {\n    try_files $uri /index.html;\n  }\n}\n' \
    > /etc/nginx/conf.d/default.conf
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD wget -qO- http://localhost/ >/dev/null || exit 1
