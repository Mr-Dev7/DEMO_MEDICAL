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

## Known Recommendations Before Production Launch
1. Replace in-memory rate limiter (`src/lib/rate-limit.ts`) with Redis/Upstash for multi-instance deployments.
2. Move file uploads from local `./storage/uploads` to private S3/R2 object storage with signed URLs.
3. Run `npm audit` and upgrade transitive dev dependencies as upstream patches are published.
4. Tighten CSP `script-src` with nonces once moving past Next.js inline hydration scripts.
