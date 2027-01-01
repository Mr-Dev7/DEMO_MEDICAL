# Testing Report

## Automated Test Suites
- **Unit & Security Tests (Vitest):** `tests/unit/core.test.ts` — covers Zod validations, expiry calculations, low-stock logic, decimal margin math, profile completion, public DTO field-stripping, cross-tenant IDOR blocking, CSV formula neutralization, login rate limiting, CSV import validation, and QR code SVG/PNG generation.
- **E2E & Responsive Smoke Tests (Playwright):** `tests/e2e/smoke.spec.ts` — covers horizontal overflow across 320px–1440px, public medicine search, unauthorized `401` checks on protected APIs, and login page rendering across Chromium, Firefox, and WebKit.

## Environment Notes
- Live MySQL 8+ migration/seed/integration execution requires either Docker Desktop running (`docker compose up -d`) or a configured `DATABASE_URL` in `.env`.
- GitHub Actions CI (`.github/workflows/ci.yml`) provisions a fresh `mysql:8.0` service container to run `prisma migrate deploy`, `db:seed`, `lint`, `typecheck`, `test`, and `build` automatically on every push and pull request.
