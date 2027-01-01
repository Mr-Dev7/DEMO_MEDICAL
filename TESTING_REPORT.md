# Testing Report

## Verified Execution Results (Demo Mode — No Live MySQL)
- **Prisma Schema Validation (`prisma validate`):** Passed.
- **TypeScript (`npm run typecheck`):** Passed (0 errors).
- **ESLint (`npm run lint`):** Passed (0 errors, 8 informational `<img>` warnings).
- **Vitest Unit & Security Tests (`npm test`):** **15 / 15 passed** in `tests/unit/core.test.ts`.
- **Playwright E2E & Responsive Suite (`npx playwright test -c playwright.demo.config.ts`):** **8 / 8 passed** on Chromium in `7.0s`:
  1. Health endpoint reports `mode: "demo"` and `database: "demo-file-store"`.
  2. Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `CSP`) and public DTO private-field redaction verified.
  3. Zero horizontal overflow verified across all **12 viewports**: 320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920px.
  4. Public site, Demo Mode banner, Hindi/English toggle, medicine search, and `/p/arogya-care-hospital-varanasi` QR portal verified.
  5. Unauthenticated admin & super-admin APIs return `401`.
  6. Full Pharmacy Admin E2E: login → add medicine → publish stock update → visible on public `/medicines` → RBAC `403` on super-admin API → IDOR `404` on cross-tenant inventory item → CSV export → logout.
  7. Full Velanture Super-Admin E2E: login → dashboard → pharmacies → verification queue → analytics.
  8. QR SVG & PNG downloads return valid QR payloads.
- **Production Build (`npm run build`):** Passed (0 errors).

## Environment Notes
- Demo mode uses persistent file-backed JSON state (`storage/demo-state.json`, gitignored) via `src/lib/demo-store.ts` with a one-click **Reset Demo Data** button (`POST /api/demo/reset`).
- Live MySQL 8+ migration/seed/integration execution is deferred to CI (`.github/workflows/ci.yml`) or deployments with `DATABASE_URL` configured.
- Firefox and WebKit Playwright binaries were not downloaded locally in this pass; Chromium was executed end-to-end.
