# API Documentation

All API endpoints are implemented as Next.js Route Handlers under `src/app/api/`. State-changing requests verify CSRF `Origin` headers, validate payloads with **Zod**, and record structured **AuditLogs**.

## Health & Auth
- `GET /api/health` — Database & service health check.
- `POST /api/auth/login` — Rate-limited login creating a DB-backed opaque session cookie.
- `POST /api/auth/logout` — Revokes active session and clears cookie.
- `GET /api/auth/me` — Returns current authenticated session metadata.
- `POST /api/auth/forgot-password` — Enumeration-safe password reset token generation.
- `POST /api/auth/reset-password` — Consumes token, updates bcrypt hash, revokes prior sessions.

## Public (Allowlisted, No Auth)
- `GET /api/public/pharmacies` — List active/pending public pharmacies.
- `GET /api/public/pharmacies/[slug]` — Public pharmacy profile, licence summary, pharmacist info.
- `GET /api/public/pharmacies/[slug]/medicines?q=&category=&availability=&page=&pageSize=` — Searchable public medicine availability (excludes private fields).
- `GET /api/public/pharmacies/[slug]/qr?format=png|svg` — Downloads tenant QR code resolving to `/p/[slug]`.

## Pharmacy Admin (Tenant Session Required)
- `GET /api/admin/dashboard`
- `GET / PUT /api/admin/profile`
- `GET / POST /api/admin/licence`
- `GET / POST /api/admin/pharmacist`
- `POST /api/admin/pharmacist/upload` — MIME & size-validated photo upload.
- `GET / POST /api/admin/inventory`
- `GET / PATCH / DELETE /api/admin/inventory/[id]` — Scoped by session `pharmacyId` (soft-archives on `DELETE`).
- `POST /api/admin/inventory/import` — CSV / Excel (`.xlsx`) preview validation & transactional commit.
- `GET /api/admin/inventory/export` — Formula-neutralized CSV export.
- `GET /api/admin/stock-updates`
- `POST /api/admin/stock-updates/publish` — Creates immutable `StockPublication` snapshot and updates `lastPublishedAt`.
- `GET / POST /api/admin/price-disclosure`
- `GET /api/admin/qr`
- `GET /api/admin/reports`
- `GET / POST /api/admin/users`
- `GET / PATCH /api/admin/notifications`
- `GET /api/admin/audit-logs`
- `GET / PUT /api/admin/settings`

## Velanture Super-Admin (`SUPER_ADMIN` Role Required)
- `GET /api/super-admin/dashboard`
- `GET / POST /api/super-admin/pharmacies`
- `GET / PATCH /api/super-admin/pharmacies/[id]`
- `GET /api/super-admin/users`
- `GET / POST /api/super-admin/verification`
- `GET /api/super-admin/analytics`
- `GET /api/super-admin/audit-logs`
- `GET / PUT /api/super-admin/settings`
