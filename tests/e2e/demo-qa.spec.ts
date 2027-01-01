import { test, expect } from "@playwright/test";

const VIEWPORTS = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920];

test.describe("PharmaWeb Demo QA & Security", () => {
  test.beforeEach(async ({ request }) => {
    await request.post("/api/demo/reset");
  });

  test("health endpoint reports demo mode cleanly", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.mode).toBe("demo");
    expect(body.database).toBe("demo-file-store");
  });

  test("security headers and public DTO redaction are enforced", async ({ request }) => {
    const pageRes = await request.get("/");
    expect(pageRes.headers()["x-content-type-options"]).toBe("nosniff");
    expect(pageRes.headers()["x-frame-options"]).toBe("DENY");
    expect(pageRes.headers()["content-security-policy"]).toContain("default-src 'self'");

    const medRes = await request.get("/api/public/pharmacies/shree-ganesh-medical-lucknow/medicines");
    expect(medRes.status()).toBe(200);
    const data = await medRes.json();
    expect(data.items.length).toBeGreaterThan(0);
    for (const item of data.items) {
      expect(item.batchNumber).toBeUndefined();
      expect(item.purchaseCost).toBeUndefined();
      expect(item.internalQuantity).toBeUndefined();
      expect(item.mrp).toBeUndefined();
    }
  });

  test("responsive layout has zero horizontal overflow across all 12 viewports", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      await expect(page.locator("h1")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow at ${width}px on /`).toBe(false);
    }
  });

  test("public site, Hindi toggle, search, and multi-tenant QR portal work", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByText(/DEMONSTRATION DATA/i)).toBeVisible();

    // Hindi / English toggle
    await page.getByLabel("Toggle language").click();
    await expect(page.getByText("दवाइयाँ").first()).toBeVisible();
    await page.getByLabel("Toggle language").click();

    // Medicine search
    await page.goto("/medicines");
    await page.getByLabel("Search medicines").fill("Paracetamol");
    await expect(page.getByText("Paracetamol 500mg Tablet")).toBeVisible();

    // Multi-tenant QR route for Varanasi hospital pharmacy
    await page.goto("/p/arogya-care-hospital-varanasi");
    await expect(page.getByRole("heading", { name: /Arogya Care Hospital Pharmacy/i })).toBeVisible();
  });

  test("unauthenticated admin & super-admin APIs return 401", async ({ request }) => {
    expect((await request.get("/api/admin/dashboard")).status()).toBe(401);
    expect((await request.get("/api/admin/inventory")).status()).toBe(401);
    expect((await request.get("/api/super-admin/dashboard")).status()).toBe(401);
    expect((await request.get("/api/super-admin/pharmacies")).status()).toBe(401);
  });

  test("pharmacy admin E2E: login, CRUD, publish, RBAC, IDOR block, CSV export", async ({ page, request }) => {
    // Login via UI
    await page.goto("/admin/login");
    await page.getByLabel("Email Address").fill("owner.lucknow@pharmaweb.example");
    await page.getByLabel("Password", { exact: true }).fill("DemoPharmacy@2027");
    await page.getByRole("button", { name: /Sign In to Dashboard/i }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByRole("heading", { name: /Velanture Demo Medical Store/i })).toBeVisible();

    // Add a new medicine via UI
    await page.goto("/admin/inventory/add");
    await page.getByLabel(/Medicine Display Name/i).fill("QA Test Vitamin C 500mg");
    await page.getByLabel(/Brand Name/i).fill("QACee 500");
    await page.getByLabel(/Generic Name/i).fill("Ascorbic Acid");
    await page.getByLabel(/Internal Quantity/i).fill("35");
    await page.getByRole("button", { name: /Save Medicine/i }).click();
    await expect(page).toHaveURL(/\/admin\/inventory/);
    await expect(page.getByText("QA Test Vitamin C 500mg")).toBeVisible();

    // Publish stock update
    await page.goto("/admin/stock-updates");
    await page.getByLabel(/Update Summary Note/i).fill("Playwright QA publication");
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: /Publish Stock Update/i }).click();
    await expect(page.getByText("Playwright QA publication")).toBeVisible();

    // Confirm published medicine appears on public website
    await page.goto("/medicines");
    await page.getByLabel("Search medicines").fill("QA Test Vitamin C");
    await expect(page.getByText("QA Test Vitamin C 500mg")).toBeVisible();

    // RBAC check: Pharmacy owner must get 403 on Super-Admin API
    const saRes = await page.request.get("/api/super-admin/pharmacies");
    expect(saRes.status()).toBe(403);

    // IDOR check: Lucknow owner must NOT access Varanasi inventory item
    const idorRes = await page.request.get("/api/admin/inventory/22222222-inv-1");
    expect(idorRes.status()).toBe(404);

    // CSV Export check
    const csvRes = await page.request.get("/api/admin/inventory/export");
    expect(csvRes.status()).toBe(200);
    const csvText = await csvRes.text();
    expect(csvText).toContain("QA Test Vitamin C 500mg");

    // Sign out from admin dashboard
    await page.goto("/admin/dashboard");
    await page.getByRole("button", { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    expect((await page.request.get("/api/admin/dashboard")).status()).toBe(401);
  });

  test("Velanture super-admin E2E: login, overview, pharmacies, verification", async ({ page }) => {
    await page.goto("/super-admin/login");
    await page.getByLabel("Operator Email").fill("superadmin@velanture.example");
    await page.getByLabel("Password", { exact: true }).fill("VelantureAdmin@2027");
    await page.getByRole("button", { name: /Sign In to Control Plane/i }).click();
    await expect(page).toHaveURL(/\/super-admin\/dashboard/);
    await expect(page.getByText("Kisan Seva Pharma Hub")).toBeVisible();

    await page.goto("/super-admin/pharmacies");
    await expect(page.getByRole("heading", { name: /Pharmacy Tenants/i })).toBeVisible();

    await page.goto("/super-admin/verification");
    await expect(page.getByText("DEMO-UP-KNP-20B-00303")).toBeVisible();

    await page.goto("/super-admin/analytics");
    await expect(page.getByRole("heading", { name: /Platform Analytics/i })).toBeVisible();
  });

  test("QR SVG/PNG download endpoints return valid QR payloads", async ({ request }) => {
    const svgRes = await request.get("/api/public/pharmacies/shree-ganesh-medical-lucknow/qr?format=svg");
    expect(svgRes.status()).toBe(200);
    expect(await svgRes.text()).toContain("<svg");

    const pngRes = await request.get("/api/public/pharmacies/shree-ganesh-medical-lucknow/qr?format=png");
    expect(pngRes.status()).toBe(200);
    expect(pngRes.headers()["content-type"]).toBe("image/png");
  });

  test("3D hero renders offline with zero HDR fetches, zero Clock warnings, and zero page errors", async ({ page }) => {
    const consoleWarnings: string[] = [];
    const pageErrors: string[] = [];
    const failedRequests: string[] = [];

    // Block all external network requests to simulate offline / strict CSP
    await page.route("**/*", (route) => {
      const url = route.request().url();
      if (url.startsWith("http://127.0.0.1") || url.startsWith("http://localhost") || url.startsWith("data:") || url.startsWith("blob:")) {
        return route.continue();
      }
      failedRequests.push(`EXTERNAL_BLOCKED: ${url}`);
      return route.abort();
    });

    page.on("console", (msg) => {
      if (msg.type() === "error" || /THREE\.Clock|potsdamer_platz|hdr/i.test(msg.text())) {
        consoleWarnings.push(`[${msg.type()}] ${msg.text()}`);
      }
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("requestfailed", (req) => {
      failedRequests.push(`${req.url()} -> ${req.failure()?.errorText}`);
    });

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await page.waitForTimeout(2500);

    expect(pageErrors, `Page errors: ${pageErrors.join("; ")}`).toEqual([]);
    expect(
      consoleWarnings.filter((w) => /THREE\.Clock|potsdamer_platz|hdr/i.test(w)),
      `3D/HDR warnings: ${consoleWarnings.join("; ")}`,
    ).toEqual([]);
    expect(
      failedRequests.filter((r) => /hdr|potsdamer|raw\.githack|jsdelivr/i.test(r)),
      `Failed HDR requests: ${failedRequests.join("; ")}`,
    ).toEqual([]);
  });

  test("3D hero respects prefers-reduced-motion with static SVG fallback", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator('img[src="/images/hero-fallback.svg"]')).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
  });
});
