# Responsive Audit

## Verified Viewport Matrix (24 Widths + Landscape Orientations)
Tested via Playwright Chromium with zero horizontal overflow (`overflow: []`) and zero console errors:
- **Small Mobile:** `320px`, `340px`, `360px`, `375px`
- **Standard & Large Mobile:** `390px`, `393px`, `414px`, `430px`, `480px`, `540px`
- **Tablets:** `600px`, `640px`, `768px`, `820px`, `912px`, `1024px`
- **Laptops:** `1280px`, `1366px`, `1440px`, `1536px`
- **Desktop & Ultra-Wide:** `1600px`, `1920px`, `2560px`, `3440px`
- **Landscape Orientations:** `667×375` (phone), `844×390` (large phone), `1024×768` (tablet)

## Responsive Architecture & Fixes Applied
- Added fluid `clamp()` typography (`.fluid-hero-title`, `.fluid-section-title`), `min-height: 100dvh`, safe-area inset padding, and `overflow-x: clip` (preserving `position: sticky`) in `src/app/globals.css`.
- Fixed right-edge `320px` hero column clipping by adding explicit `grid-cols-1` and `min-w-0` on hero grid children in `src/app/page.tsx`.
- Made 3D capsule wrapper fluid: `h-[clamp(220px,52vw,390px)]`.
- Converted Admin & Super-Admin sidebars into collapsible desktop rails and responsive mobile drawers.
- Made printable QR poster image sizing responsive (`h-44 w-44 sm:h-64 sm:w-64`).
- Updated primary demo pharmacy display name to **Velanture Demo Medical Store** while preserving slug, ID, and demo credentials.
