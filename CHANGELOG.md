# Changelog

## 0.1.0 — 2027-01-02
- Initialized `pharmaweb-platform` with Next.js 16.5 App Router, React 19, TypeScript strict mode, and Tailwind CSS v4.
- Designed normalized 24-model MySQL 8+ Prisma schema with initial SQL migration and 3-pharmacy UP demo seed script.
- Implemented DB-backed opaque session auth, bcrypt password hashing, RBAC, rate limiting, CSRF origin verification, password reset flow, and redacted audit logging.
- Built Public Pharmacy Website (including `/p/[slug]` QR resolver, Hindi/English toggle, medicine explorer, and selective R3F 3D hero capsule with static SVG fallback).
- Built Pharmacy Admin Dashboard (profile, licence, pharmacist, inventory CRUD, CSV/Excel bulk import/export, explicit stock publishing, conditional PTR/PTC price disclosure, QR & A4/A5 poster generator, reports, users, settings, audit logs).
- Built Velanture Super-Admin Console (platform overview, tenant onboarding, verification queue, users, templates, analytics, audit logs, settings).
- Added Vitest unit/security tests, Playwright E2E responsive smoke tests, GitHub Actions CI/Security workflows, Dependabot config, and complete project documentation.
