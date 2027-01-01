# PharmaWeb Platform (by Velanture)

Production-grade, multi-tenant pharmacy website, transparency, and management platform built with **Next.js App Router (16.5)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **MySQL 8+**.

> **Important:** PharmaWeb is an **informational compliance and management platform**, not an e-pharmacy. Online medicine ordering and prescription uploads are intentionally excluded. Sample pharmacies, licence numbers, and pharmacist profiles are fictional demonstration data.

## Quick Start

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Configure environment
cp .env.example .env
# Edit .env with your MySQL 8+ DATABASE_URL and strong SESSION_SECRET

# 3. Optional: start local MySQL 8 via Docker (port 3307)
docker compose up -d

# 4. Generate Prisma client, apply migrations, and seed demo data
npx prisma generate
npx prisma migrate deploy
npm run db:seed

# 5. Start development server
npm run dev
```

## Demo Seed Accounts (Development Only)

| Role | Email | Password | Tenant |
| --- | --- | --- | --- |
| Super-Admin | `superadmin@velanture.example` | `VelantureAdmin@2027` | Velanture Platform |
| Pharmacy Owner (Lucknow) | `owner.lucknow@pharmaweb.example` | `DemoPharmacy@2027` | `shree-ganesh-medical-lucknow` |
| Pharmacy Owner (Varanasi Hospital) | `owner.varanasi@pharmaweb.example` | `DemoPharmacy@2027` | `arogya-care-hospital-varanasi` (PTR/PTC enabled) |
| Pharmacy Owner (Kanpur) | `owner.kanpur@pharmaweb.example` | `DemoPharmacy@2027` | `kisan-seva-pharma-kanpur` |

**Change or remove all demo accounts before any production deployment.**

## Connecting to a Private GitHub Repository

`gh` CLI was not installed in the initialization environment, so Git was initialized locally with `main`, `develop`, and feature branches. To push to a private GitHub repository:

```bash
# Create an empty private repo named pharmaweb-platform on GitHub, then:
git remote add origin https://github.com/<your-org-or-user>/pharmaweb-platform.git
git push -u origin main
git push -u origin develop
```

Enable branch protection on `main` (require PR reviews + CI status checks) in GitHub repository settings.

## Key Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run lint` — ESLint check
- `npm run typecheck` — TypeScript strict check
- `npm test` — Vitest unit & security tests
- `npm run test:e2e` — Playwright E2E tests
- `npm run db:validate` — Validate Prisma schema
- `npm run db:migrate` — Apply MySQL migrations
- `npm run db:seed` — Seed fictional UP demo pharmacies
