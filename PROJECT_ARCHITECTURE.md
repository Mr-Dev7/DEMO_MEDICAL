# Project Architecture

PharmaWeb is a multi-tenant SaaS application serving **three interfaces** from a unified Next.js App Router backend and MySQL 8+ database:

1. **Public Pharmacy Website** (`/`, `/about`, `/pharmacy-details`, `/pharmacist`, `/medicines`, `/medicines/[slug]`, `/price-list`, `/contact`, `/privacy-policy`, `/accessibility`, and tenant slug route `/p/[slug]`).
2. **Pharmacy Admin Dashboard** (`/admin/*`): Authenticated, tenant-isolated workspace for pharmacy owners, pharmacists, and staff.
3. **Velanture Super-Admin Console** (`/super-admin/*`): Platform governance portal for onboarding pharmacies, verifying licences/pharmacists, templates, analytics, and audit logs.

## Multi-Tenancy & Isolation

- Every pharmacy-owned record contains a `pharmacyId` foreign key.
- `src/lib/api-guard.ts` (`requireTenantSession`) extracts `pharmacyId` exclusively from the **server-side database-backed session** — never from client payloads or query strings.
- `src/lib/dal.ts` enforces an explicit allowlist DTO (`toPublicMedicineDTO`) so internal fields (`batchNumber`, `expiryDate`, `purchaseCost`, `mrp`, `internalQuantity`) never leak to public responses.
- Super-admin routes intentionally omit private pharmacy inventory by default.
- The schema supports `slug`, `subdomain`, and `customDomain` fields to enable custom domain routing without migrations.

## Selective 3D Architecture

- `src/components/public/Hero3DScene.tsx` uses `@react-three/fiber` v9, `@react-three/drei`, and `three` with lightweight capsule geometry.
- `Hero3DWrapper.tsx` dynamically imports the scene with `ssr: false`, checks `prefers-reduced-motion`, hardware concurrency, and WebGL support, and degrades cleanly to `/images/hero-fallback.svg`.
- Admin and Super-Admin dashboards contain zero 3D scenes to prioritize data density and speed.
