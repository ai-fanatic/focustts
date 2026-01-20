# FocusTTS Deployment Guide

This guide covers deployment of FocusTTS to various platforms.

## Vercel Deployment (Recommended)

Vercel is the optimal platform for Next.js applications and offers free tier.

### Prerequisites
- GitHub account with your repository
- Vercel account (free tier available)
- OpenTTS backend URL (publicly accessible)

### Steps

1. **Push to GitHub**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Import to Vercel**
   - Visit [vercel.com](https://vercel.com)
   - Click "Add New..." → "Project"
   - Select your GitHub repository
   - Click "Import"

3. **Configure Environment Variables**
   - In Vercel dashboard, go to Settings → Environment Variables
   - Add the following variables:

   ```
   NEXT_PUBLIC_OPENTTS_API_BASE_URL=https://your-opentts-domain.com
   OPENTTS_API_BASE_URL=https://your-opentts-domain.com
   NEXT_PUBLIC_MAX_INPUT_LENGTH=8000
   RATE_LIMIT_REQUESTS_PER_MINUTE=10
   LOG_LEVEL=info
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app is live!

### Custom Domain

1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS setup instructions
4. Configure SSL (automatic with Vercel)

### Environment-specific Variables

For different environments (production, preview, development):

```
Production:
  NEXT_PUBLIC_OPENTTS_API_BASE_URL=https://api.production.com
  LOG_LEVEL=warn

Preview:
  NEXT_PUBLIC_OPENTTS_API_BASE_URL=https://api.staging.com
  LOG_LEVEL=info

Development:
  NEXT_PUBLIC_OPENTTS_API_BASE_URL=http://localhost:8080
  LOG_LEVEL=debug
```

## Docker Deployment

### Build Docker Image

**Dockerfile:**
```dockerfile
FROM node:18-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY src ./src
COPY public ./public
COPY next.config.ts ./
COPY tsconfig.json ./
COPY tailwind.config.ts ./
COPY postcss.config.mjs ./
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

USER nextjs
EXPOSE 3000

CMD ["npm", "start"]
```

### Build and Run

```bash
# Build image
docker build -t focustts:latest .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_OPENTTS_API_BASE_URL=http://opentts-service:8080 \
  -e OPENTTS_API_BASE_URL=http://opentts-service:8080 \
  focustts:latest

# With docker-compose
docker-compose up
```

### Docker Compose

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  focustts:
    build: .
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_OPENTTS_API_BASE_URL: http://opentts:8080
      OPENTTS_API_BASE_URL: http://opentts:8080
      NEXT_PUBLIC_MAX_INPUT_LENGTH: 8000
      RATE_LIMIT_REQUESTS_PER_MINUTE: 10
      LOG_LEVEL: info
    depends_on:
      - opentts
    restart: unless-stopped

  opentts:
    image: opentts:latest  # Your OpenTTS image
    ports:
      - "8080:8080"
    environment:
      # OpenTTS environment variables
      - VOICES_DIR=/app/voices
    volumes:
      - ./voices:/app/voices
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

## AWS Deployment

### Using AWS Amplify

1. **Connect GitHub Repository**
   - Go to AWS Amplify Console
   - Click "Create app"
   - Select GitHub provider
   - Authorize and select repository

2. **Configure Build Settings**
   - Build command: `npm run build`
   - Start command: `npm start`
   - Base directory: (leave empty)

3. **Set Environment Variables**
   - In build settings, add environment variables:
   ```
   NEXT_PUBLIC_OPENTTS_API_BASE_URL=your-backend-url
   OPENTTS_API_BASE_URL=your-backend-url
   ```

4. **Deploy**
   - Click "Save and deploy"
   - Amplify builds and deploys your app

### Using AWS EC2

1. **Launch EC2 Instance**
   - Choose: Node.js compatible AMI
   - Instance type: t3.small (for testing)
   - Security group: Allow ports 80, 443, 3000

2. **SSH into Instance**
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

3. **Install Dependencies**
```bash
sudo apt update
sudo apt install nodejs npm git

# Clone repository
git clone your-repo
cd focustts

# Install dependencies
npm install

# Build
npm run build
```

4. **Configure Environment**
```bash
cat > .env.production.local << EOF
NEXT_PUBLIC_OPENTTS_API_BASE_URL=your-backend-url
OPENTTS_API_BASE_URL=your-backend-url
LOG_LEVEL=warn
EOF
```

5. **Setup PM2 (Process Manager)**
```bash
sudo npm install -g pm2

# Start application
pm2 start "npm start" --name "focustts"

# Enable auto-start on reboot
pm2 startup
pm2 save
```

6. **Setup Nginx Reverse Proxy**
```bash
sudo apt install nginx

# Configure nginx
sudo cat > /etc/nginx/sites-available/focustts << EOF
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/focustts /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

7. **Setup SSL with Let's Encrypt**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Google Cloud Run

1. **Create Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create new project

2. **Enable Cloud Run API**
   - Enable "Cloud Run" API

3. **Deploy from GitHub**
   - Click "Create Service"
   - Select "Continuously deploy from a git repository"
   - Connect your GitHub repository
   - Configure build settings
   - Add environment variables
   - Deploy

4. **Environment Variables in Cloud Run**
   - In Cloud Run service settings
   - Set environment variables in deployment configuration

## Performance Optimization for Production

### 1. Enable Compression
Already configured in `next.config.ts`:
```typescript
compress: true,
```

### 2. Database Connection Pooling
If using database, implement connection pooling.

### 3. CDN Configuration
Use Cloudflare or similar:
- Cache static assets
- Cache API responses (GET /api/voices)
- Minify HTML/CSS/JS

### 4. Rate Limiting Enhancement
For production, consider:
```typescript
// Use Redis for distributed rate limiting
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

// Share rate limit data across instances
```

### 5. Monitoring & Logging
- Setup error tracking (Sentry, LogRocket)
- Monitor performance (New Relic, DataDog)
- Setup uptime monitoring

### 6. Environment Variables
Production `.env.production.local`:
```env
NODE_ENV=production
NEXT_PUBLIC_OPENTTS_API_BASE_URL=https://api.yourdomain.com
OPENTTS_API_BASE_URL=https://opentts-internal.yourdomain.com
NEXT_PUBLIC_MAX_INPUT_LENGTH=8000
RATE_LIMIT_REQUESTS_PER_MINUTE=50
LOG_LEVEL=warn
```

## Monitoring & Health Checks

### Add Health Check Endpoint

**`src/app/api/health/route.ts`:**
```typescript
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
}
```

### Configure Platform Health Checks

**Vercel:** Automatic
**AWS Amplify:** Automatic
**Docker/Custom:** Configure in load balancer

## Backup & Recovery

### Environment Variables Backup
```bash
# Export current configuration
vercel env pull > .env.backup

# Or manually backup:
cp .env.local .env.backup.$(date +%Y%m%d)
```

### Database Backup (if using)
- Implement regular backups
- Test recovery procedures
- Store backups in secure location

## Security Hardening

### 1. HTTPS Only
```nginx
# Nginx redirect
if ($scheme != "https") {
    return 301 https://$server_name$request_uri;
}
```

### 2. Security Headers
Already configured in `next.config.ts`:
- X-Content-Type-Options
- X-Frame-Options
- X-XSS-Protection

### 3. CORS Configuration
In API routes, set appropriate CORS headers.

### 4. Rate Limiting
Already implemented with IP-based limiting.

### 5. Input Validation
Already implemented server-side.

## Troubleshooting Deployment

### Issue: Build Fails
```bash
# Check Node version
node --version  # Should be 18+

# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Issue: 502 Bad Gateway
- Check if application is running
- Check logs for errors
- Verify environment variables

### Issue: Slow Performance
- Check API response times
- Monitor OpenTTS backend
- Check network latency
- Enable caching

### Issue: Rate Limiting Too Strict
- Increase `RATE_LIMIT_REQUESTS_PER_MINUTE`
- Implement Redis for distributed limiting
- Whitelist trusted IPs if needed

## Rollback Procedure

### Vercel
- Go to Deployments
- Click "Redeploy" on previous version
- Or use `vercel rollback`

### Docker
```bash
# Keep older images tagged
docker run focustts:v1.0.1

# Or restore from docker-compose
docker-compose down
docker-compose up  # Previous version
```

### Custom Server
```bash
# Keep previous build
cp -r .next .next.backup
git checkout previous-commit
npm run build
# If issues, restore: cp -r .next.backup .next
```

## Continuous Deployment

### GitHub Actions

**`.github/workflows/deploy.yml`:**
```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

## Support & SLA

For production deployments:
- Setup monitoring & alerting
- Document runbook for common issues
- Implement on-call rotation
- Establish SLA targets
- Regular disaster recovery drills

---

Choose the deployment platform that best fits your needs. Vercel is recommended for simplicity, while Docker offers flexibility.
