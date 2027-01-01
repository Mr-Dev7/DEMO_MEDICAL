# Performance Report

## Optimizations Applied
- **Selective 3D Loading:** `Hero3DScene` is dynamically imported (`ssr: false`) and skipped entirely when `prefers-reduced-motion` is active, WebGL is unavailable, or `navigator.hardwareConcurrency <= 2`.
- **Zero 3D in Admin Dashboards:** Pharmacy Admin and Velanture Super-Admin portals stay lightweight for rapid operational use.
- **Database Indexing:** Composite indexes on tenant lookup, availability status, expiry date, and audit timestamps.
- **Pagination:** Both public and admin medicine queries enforce bounded `pageSize` limits.
- **Font Optimization:** `Inter` loaded via `next/font/google` with `display: "swap"`.
