# Docker Deployment Guide — LaundryFlow

LaundryFlow includes Docker support for containerized deployments.

---

## 1. Dockerfile Example

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src/generated ./src/generated

EXPOSE 3000
CMD ["npm", "run", "start"]
```

---

## 2. Building & Running Container

```bash
# Build Docker image
docker build -t laundryflow:v1.0.0 .

# Run container with volume for SQLite persistence
docker run -d -p 3000:3000 \
  -v $(pwd)/dev.db:/app/dev.db \
  -v $(pwd)/public/uploads:/app/public/uploads \
  --name laundryflow-container laundryflow:v1.0.0
```
