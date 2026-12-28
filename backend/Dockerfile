FROM node:20-alpine

ENV NODE_ENV=production
WORKDIR /app

# Copy manifests first: this layer is cached until dependencies change
COPY package*.json ./

# Reproducible install, production dependencies only
RUN npm ci --omit=dev && npm cache clean --force

COPY . .

# Do not run as root
USER node

EXPOSE 5000

# Mark the container unhealthy if the API stops answering
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1

CMD ["node", "server.js"]
