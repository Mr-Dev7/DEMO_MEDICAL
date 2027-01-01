# Responsive Audit

## Breakpoint Coverage
Layouts use mobile-first Tailwind CSS utility classes and are structured for:
- Compact phones: `320px`, `360px`, `375px`, `390px`, `414px`, `430px`
- Tablets: `768px`, `820px`
- Laptops / Desktops: `1024px`, `1280px`, `1440px`, `1920px`

## Key Safeguards
- `overflow-x: hidden` on `body` with `overflow-x-auto` wrappers on all data tables.
- Collapsible mobile drawer navigation in `PublicNavbar`, `AdminShell`, and `SuperAdminShell`.
- Responsive card/table toggle in `MedicineExplorer`.
- Print stylesheets (`@media print` / `.no-print`) for clean A4/A5 QR posters and reports.
- Automated Playwright overflow assertions in `tests/e2e/smoke.spec.ts`.
