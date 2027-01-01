# Deployment Guide

## Requirements
- Node.js 20+ (LTS) or 22+
- MySQL 8.0+ database
- Persistent object storage (recommended for uploaded pharmacist photos/documents in production)
- HTTPS termination (required for `COOKIE_SECURE=true`)

## Steps
1. Provision MySQL 8+ and set `DATABASE_URL` in your hosting provider's secret store.
2. Generate a strong `SESSION_SECRET` (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
3. Set `NEXT_PUBLIC_APP_URL` to your production HTTPS origin.
4. Set `NEXT_PUBLIC_DEMO_MODE="false"` and `COOKIE_SECURE="true"`.
5. Run `npx prisma migrate deploy`.
6. Build with `npm run build` and start with `npm run start`.
7. Verify `GET /api/health` returns `200 OK` with `"database": "connected"`.
