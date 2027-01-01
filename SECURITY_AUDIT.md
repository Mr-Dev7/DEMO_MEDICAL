# Security Audit Summary

## Controls Implemented
- **Password Hashing:** `bcryptjs` with cost factor 12.
- **Sessions:** Cryptographically random 32-byte opaque tokens hashed with SHA-256 before database persistence; `HttpOnly`, `SameSite=Lax`, and `Secure` (production) cookie flags.
- **Brute-Force Protection:** Sliding-window login rate limiter + per-account lockout after 5 failed attempts.
- **Authorization & IDOR Prevention:** Server-side `requireTenantSession` and `requireSuperAdminSession` guards in `src/lib/api-guard.ts`. Client-supplied `pharmacyId` and roles are ignored.
- **Data Exposure Prevention:** Explicit allowlist mapper `toPublicMedicineDTO` prevents batch numbers, expiry dates, purchase costs, and internal counts from reaching public APIs.
- **CSV Formula Injection (CWE-1236):** Neutralized via `sanitizeCsvCell`.
- **SQL Injection:** Parameterized queries through Prisma ORM.
- **CSRF Protection:** `Origin` header validation on state-changing API handlers combined with `SameSite=Lax` cookies.
- **HTTP Security Headers:** Configured in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`).
- **Upload Validation:** Explicit MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), UUID filenames, and configurable byte limits.
- **Audit Redaction:** `src/lib/audit.ts` recursively redacts sensitive keys (`password`, `token`, `secret`, `hash`, `cookie`).

## Verified Demo-Mode vs Production Security Scope
- **Verified in demo mode (Vitest + Playwright):**
  - Unauthenticated access to `/api/admin/*` and `/api/super-admin/*` returns `401`.
  - Pharmacy owner access to `/api/super-admin/*` returns `403` (RBAC).
  - Cross-tenant inventory lookup (Lucknow owner requesting Varanasi item) returns `404` (IDOR blocked).
  - Public medicine API excludes `batchNumber`, `purchaseCost`, `internalQuantity`, and `mrp`.
  - Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Content-Security-Policy`) confirmed on HTTP responses.
  - CSV formula injection (CWE-1236) neutralization verified via unit test.
  - Login rate limiting verified via unit test.
- **Requires live database verification before production:**
  - MySQL 8+ foreign key constraints, concurrent transaction isolation, and session table cleanup jobs.

## `npm audit --omit=dev` Findings (8 total: 1 moderate, 7 high — breaking transitive upgrades)
- `zod <4.6.6` (high — upgrade path is major `zod@4`).
- `exceljs` transitive `unzipper <=0.12.4` (high) & `uuid <11.1.1` (moderate).
- `prisma` 6.x transitive `deepmerge-ts <8.0.0` (high) & `effect <=3.22.0` (high — upgrade path is major `prisma@8`).

## Known Recommendations Before Production Launch
1. Replace in-memory rate limiter (`src/lib/rate-limit.ts`) with Redis/Upstash for multi-instance deployments.
2. Move file uploads from local `./storage/uploads` to private S3/R2 object storage with signed URLs.
3. Run `npm audit` and upgrade transitive dev dependencies as upstream patches are published.
4. Tighten CSP `script-src` with nonces once moving past Next.js inline hydration scripts.
