# Production Deployment Guide — LaundryFlow

Instructions for deploying LaundryFlow to production VPS servers (Node.js + PM2 + NGINX).

---

## 1. Production Prerequisites

- **VPS Server:** Ubuntu 22.04 / 24.04 LTS (1 vCPU, 1GB RAM minimum)
- **Node.js:** v20.x LTS
- **Process Manager:** PM2 (`npm install -g pm2`)
- **Reverse Proxy:** NGINX with SSL (Let's Encrypt / Certbot)

---

## 2. Server Deployment Commands

```bash
# Clone source code on server
git clone <your-repo> /var/www/laundryflow
cd /var/www/laundryflow

# Install packages & build
npm ci
npx prisma migrate deploy
npm run db:seed
npm run build

# Start process using PM2
pm2 start npm --name "laundryflow" -- start
pm2 save
```

---

## 3. NGINX Reverse Proxy Configuration

```nginx
server {
    server_name laundry.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
