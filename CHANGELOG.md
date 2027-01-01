# Changelog

## 0.3.0 — 2027-01-02 (MD3 / Apple HIG Adaptive App Redesign & PWA Manifest)
- Added reusable adaptive navigation primitives (`src/components/app-shell/AdaptiveAppComponents.tsx`): `MobileAppHeader`, fixed `MobileBottomNavigation` (5 primary destinations with active pill indicators & safe-area inset bottom padding), `MobileMoreDrawer` (bottom sheet with drag handle), and tablet `ResponsiveNavigationRail`.
- Upgraded both `AdminShell` (`Home`, `Inventory`, `Stock`, `Reports`, `More` in `#087E8B`) and `SuperAdminShell` (`Overview`, `Stores`, `Verify`, `Analytics`, `More` in `#059669`) with mutually exclusive breakpoints (phones: bottom nav, tablets 640–1023px: MD3 navigation rail, desktop ≥1024px: collapsible sidebar).
- Redesigned Pharmacy Admin Inventory (`/admin/inventory`) with mobile app-style medicine cards, thumbnails, availability badges, quick archive button, and floating `+` Add Medicine button above the bottom tab bar.
- Added Web App Manifest (`src/app/manifest.ts` → `/manifest.webmanifest`, HTTP 200) for PWA installability.
- Verified with Playwright across 21 viewports (`320px–2560px`): zero overflow, zero console errors, and mutually exclusive nav assertions passing.

## 0.2.1 — 2027-01-02 (Branding Update & 24-Viewport Responsive Pass)
- Renamed primary demo pharmacy display name to **Velanture Demo Medical Store** (preserving slug `shree-ganesh-medical-lucknow`, tenant ID, QR URLs, and demo login credentials).
- Added fluid `clamp()` typography, `100dvh`, safe-area insets, and `overflow-x: clip` in `src/app/globals.css`.
- Fixed `320px` hero grid column clipping (`grid-cols-1` + `min-w-0`), made 3D capsule height fluid, and ensured QR posters fit compact phones.
- Verified 24 viewport widths (`320px`–`3440px`) plus landscape orientations via Playwright with zero overflow and zero console errors.

## 0.2.0 — 2027-01-02 (Complete UI/UX Revamp)
- Applied cohesive medical palette (`#087E8B`, `#059669`, `#102A43`, `#F3F8FA`, `#E6F7F2`, `#64748B`) across Tailwind v4 `@theme` tokens and UI primitives.
- Added local studio-lit medicine category photographs under `public/images/medicines/` with illustrative labels and offline fallback.
- Completely redesigned the Public Homepage (`/`), Medicine Directory (`/medicines?category=Antibiotics` with manufacturer filter, sorting, mobile filter drawer), Pharmacy Admin shell/login/dashboard, and Velanture Super-Admin shell/login/dashboard/settings.
- Added password visibility toggles and split-screen layouts on both admin login portals.
- Added collapsible desktop sidebars and mobile drawer navigation across Admin and Super-Admin shells.
- Verified zero console errors and zero broken images across desktop and mobile Playwright screenshots; fixed `320px` trust-strip truncation overflow.

## 0.1.1 — 2027-01-02 (Demo QA & Security Pass)
- Added persistent file-backed demo data layer (`src/lib/demo-store.ts`) so Public, Pharmacy Admin, and Velanture Super-Admin share consistent real-time mutations without a live MySQL server.
- Added Demo Mode banners and one-click Reset Demo Data (`POST /api/demo/reset`) across Admin and Super-Admin consoles.
- Routed `writeAuditLog` cleanly to demo audit logs in demo mode (eliminating `PrismaClientInitializationError` warnings on logout).
- Switched CSV inventory export to a `fetch` blob download button with proper error feedback.
- Executed Playwright Chromium E2E & responsive suite (`tests/e2e/demo-qa.spec.ts`): 8/8 passed including all 12 viewports (320px–1920px), RBAC `403`, IDOR `404`, DTO redaction, stock publication sync, and QR downloads.
- Recorded `npm audit --omit=dev` findings honestly in `SECURITY_AUDIT.md`.

## 0.1.0 — 2027-01-02
- Initialized `pharmaweb-platform` with Next.js 16.5 App Router, React 19, TypeScript strict mode, and Tailwind CSS v4.
- Designed normalized 24-model MySQL 8+ Prisma schema with initial SQL migration and 3-pharmacy UP demo seed script.
- Implemented DB-backed opaque session auth, bcrypt password hashing, RBAC, rate limiting, CSRF origin verification, password reset flow, and redacted audit logging.
- Built Public Pharmacy Website (including `/p/[slug]` QR resolver, Hindi/English toggle, medicine explorer, and selective R3F 3D hero capsule with static SVG fallback).
- Built Pharmacy Admin Dashboard (profile, licence, pharmacist, inventory CRUD, CSV/Excel bulk import/export, explicit stock publishing, conditional PTR/PTC price disclosure, QR & A4/A5 poster generator, reports, users, settings, audit logs).
- Built Velanture Super-Admin Console (platform overview, tenant onboarding, verification queue, users, templates, analytics, audit logs, settings).
- Added Vitest unit/security tests, Playwright E2E responsive smoke tests, GitHub Actions CI/Security workflows, Dependabot config, and complete project documentation.
