import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
];

test("public homepage renders without horizontal overflow", async ({ page }) => {
  for (const vp of VIEWPORTS) {
    await page.setViewportSize(vp);
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasOverflow, `Overflow detected at ${vp.width}px`).toBe(false);
  }
});

test("public medicine search and navigation work", async ({ page }) => {
  await page.goto("/medicines");
  await expect(page.getByRole("heading", { name: /Medicine Stock Directory/i })).toBeVisible();
  await page.getByLabel("Search medicines").fill("Paracetamol");
  await expect(page.getByText("Paracetamol 500mg Tablet")).toBeVisible();
});

test("unauthorized access to protected admin API returns 401", async ({ request }) => {
  const res = await request.get("/api/admin/inventory");
  expect(res.status()).toBe(401);
  const superRes = await request.get("/api/super-admin/pharmacies");
  expect(superRes.status()).toBe(401);
});

test("admin and super-admin login pages render cleanly", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.getByRole("heading", { name: /Pharmacy Admin Sign In/i })).toBeVisible();
  await page.goto("/super-admin/login");
  await expect(page.getByRole("heading", { name: /Velanture Super-Admin/i })).toBeVisible();
});
