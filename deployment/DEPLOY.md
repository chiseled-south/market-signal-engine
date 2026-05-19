# VPS Deployment Guide

This guide covers deploying market-signal-engine on a VPS using PM2, Nginx, and SSL.

## Prerequisites

- Ubuntu 20.04+ VPS
- Domain pointing to your VPS IP
- SSH access

## Quick Deploy

### 1. Upload Package

```bash
scp -r market-signal-engine user@vps:/opt/
```

### 2. Install Dependencies

```bash
cd /opt/market-signal-engine
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
nano .env  # Fill in your credentials
```

### 4. Start with PM2

```bash
npm install -g pm2
pm2 start deployment/ecosystem.config.js --env production
pm2 save
pm2 startup  # Follow output to enable startup script
```

### 5. Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/market-signal-engine
```

Add:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/market-signal-engine /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 6. Enable SSL (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Docker Deployment

### Quick Start

```bash
cd deployment
cp .env.example .env
nano .env  # Configure
docker-compose up -d
```

### Build Custom Image

```bash
docker build -t market-signal-engine:latest ..
```

## PM2 Commands

| Command | Description |
|---------|-------------|
| `pm2 status` | Check status |
| `pm2 logs` | View logs |
| `pm2 restart all` | Restart |
| `pm2 monit` | Monitor |

## Troubleshooting

### Port Already in Use

```bash
lsof -i :3000
pkill -f node
```

### Check Logs

```bash
pm2 logs market-signal-engine
tail -f /var/log/market-signal-engine/error.log
```

## Update Deployment

```bash
cd /opt/market-signal-engine
git pull  # or upload new version
npm install
pm2 restart all
```