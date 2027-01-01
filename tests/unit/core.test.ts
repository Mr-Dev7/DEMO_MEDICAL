import { describe, it, expect } from "vitest";
import {
  inventoryCreateSchema,
  loginSchema,
  pharmacyProfileSchema,
  priceDisclosureSchema,
  resetPasswordSchema,
} from "@/lib/validations";
import {
  calculateMarginPercentage,
  calculateProfileCompletion,
  deriveAvailabilityStatus,
  evaluateExpiry,
  isLowStock,
  toDecimalString,
  toPublicMedicineDTO,
} from "@/lib/inventory";
import { sanitizeCsvCell, slugify, formatINR } from "@/lib/utils";
import { assertTenantScope, hasPermission, hasRole, type AuthenticatedSession } from "@/lib/auth";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { generateQrDataUrl, generateQrSvg } from "@/lib/qr";
import { parseCsvBuffer } from "@/lib/import-parser";

describe("PharmaWeb Validations", () => {
  it("accepts valid login credentials and rejects short passwords", () => {
    expect(loginSchema.safeParse({ email: "owner@example.com", password: "ValidPassword1" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "not-an-email", password: "ValidPassword1" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "a@b.com", password: "short" }).success).toBe(false);
  });

  it("enforces strong password complexity on reset", () => {
    expect(resetPasswordSchema.safeParse({ token: "a".repeat(32), password: "StrongPassword9" }).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ token: "a".repeat(32), password: "weakpassword" }).success).toBe(false);
  });

  it("validates 6-digit Indian PIN codes for pharmacy profiles", () => {
    const valid = pharmacyProfileSchema.safeParse({
      name: "Demo Pharmacy",
      addressLine1: "12 Main Road",
      city: "Lucknow",
      state: "Uttar Pradesh",
      postalCode: "226010",
      phone: "+91 522 000 0101",
      email: "demo@example.com",
      openingHours: "9 AM - 9 PM",
      licenceHolder: "Holder Name",
    });
    expect(valid.success).toBe(true);
    expect(
      pharmacyProfileSchema.safeParse({
        name: "Demo",
        addressLine1: "12 Main Road",
        city: "Lucknow",
        postalCode: "2260",
        phone: "1234567",
        email: "demo@example.com",
        openingHours: "9-9",
        licenceHolder: "Holder",
      }).success,
    ).toBe(false);
  });

  it("validates price disclosure positive PTR/PTC", () => {
    expect(
      priceDisclosureSchema.safeParse({
        manufacturerName: "Labs",
        brandName: "BrandA",
        genericName: "Paracetamol",
        ptr: 18.5,
        ptc: 30,
        effectiveDate: "2027-01-01",
      }).success,
    ).toBe(true);
    expect(
      priceDisclosureSchema.safeParse({
        manufacturerName: "Labs",
        brandName: "BrandA",
        genericName: "Paracetamol",
        ptr: -5,
        ptc: 30,
        effectiveDate: "2027-01-01",
      }).success,
    ).toBe(false);
  });
});

describe("Inventory & Decimal Calculations", () => {
  it("computes expiry alerts accurately", () => {
    const now = new Date("2027-01-01T00:00:00Z");
    expect(evaluateExpiry("2026-12-15T00:00:00Z", 90, now).isExpired).toBe(true);
    expect(evaluateExpiry("2027-02-01T00:00:00Z", 90, now).isExpiringSoon).toBe(true);
    expect(evaluateExpiry("2028-01-01T00:00:00Z", 90, now).isExpiringSoon).toBe(false);
  });

  it("derives availability status and low stock correctly", () => {
    expect(isLowStock(5, 10)).toBe(true);
    expect(isLowStock(0, 10)).toBe(false);
    expect(deriveAvailabilityStatus(0, 10)).toBe("OUT_OF_STOCK");
    expect(deriveAvailabilityStatus(5, 10)).toBe("LOW_STOCK");
    expect(deriveAvailabilityStatus(25, 10)).toBe("IN_STOCK");
    expect(deriveAvailabilityStatus(0, 10, "ON_ORDER")).toBe("ON_ORDER");
  });

  it("avoids floating-point drift in price margin math", () => {
    expect(calculateMarginPercentage(20, 25)).toBe("20.00");
    expect(toDecimalString(18.5)).toBe("18.50");
    expect(formatINR(125.5)).toContain("125.50");
  });

  it("calculates profile completion score", () => {
    const res = calculateProfileCompletion({
      hasProfile: true,
      hasAddress: true,
      hasPhoneAndEmail: true,
      hasOpeningHours: true,
      hasPrimaryLicence: true,
      hasPharmacist: true,
      hasPharmacistPhoto: false,
      hasPublishedStock: false,
    });
    expect(res.score).toBe(75);
    expect(res.missing).toHaveLength(2);
  });

  it("strips private inventory fields from public DTO", () => {
    const raw = {
      availabilityStatus: "IN_STOCK" as const,
      publicQuantity: 20,
      lastUpdatedAt: new Date("2027-01-01T00:00:00Z"),
      batchNumber: "SECRET-BATCH-99",
      purchaseCost: "12.00",
      internalQuantity: 500,
      medicine: {
        id: "m1",
        slug: "test-med",
        name: "Test Med",
        brandName: "BrandT",
        genericName: "GenericT",
        composition: "Comp",
        dosageForm: "Tablet",
        strength: "500mg",
        packSize: "10 tabs",
        category: { name: "Pain & Fever" },
        manufacturer: { name: "Labs" },
      },
    };
    const dto = toPublicMedicineDTO(raw) as unknown as Record<string, unknown>;
    expect(dto.batchNumber).toBeUndefined();
    expect(dto.purchaseCost).toBeUndefined();
    expect(dto.internalQuantity).toBeUndefined();
    expect(dto.availabilityStatus).toBe("IN_STOCK");
  });
});

describe("Security, RBAC & Tenant Isolation", () => {
  const tenantSession: AuthenticatedSession = {
    sessionId: "s1",
    userId: "u1",
    email: "owner@a.example",
    fullName: "Owner A",
    pharmacyId: "pharmacy-a",
    pharmacySlug: "pharmacy-a",
    pharmacyName: "Pharmacy A",
    roles: ["PHARMACY_OWNER"],
    permissions: ["inventory.read", "inventory.write"],
  };

  it("blocks cross-tenant access (IDOR protection)", () => {
    expect(assertTenantScope(tenantSession, "pharmacy-a")).toBe(true);
    expect(assertTenantScope(tenantSession, "pharmacy-b")).toBe(false);
    expect(hasRole(tenantSession, ["SUPER_ADMIN"])).toBe(false);
    expect(hasPermission(tenantSession, "platform.manage")).toBe(false);
  });

  it("neutralizes CSV formula injection (CWE-1236)", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeCsvCell("+1+1")).toBe("'+1+1");
    expect(sanitizeCsvCell("Normal Text")).toBe("Normal Text");
  });

  it("enforces login rate limiting", () => {
    const key = "test-rl-key";
    resetRateLimit(key);
    expect(checkRateLimit(key, 2, 60000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60000).allowed).toBe(false);
  });
});

describe("CSV Import Parser & QR Generation", () => {
  it("parses valid CSV rows and flags invalid rows", () => {
    const csv = [
      "Name,Brand Name,Generic Name,Quantity,Status",
      "Paracetamol 500mg,Pyro500,Paracetamol,40,IN_STOCK",
      "X,,G,-5,INVALID_STATUS",
    ].join("\n");
    const result = parseCsvBuffer(Buffer.from(csv, "utf8"));
    expect(result.totalRows).toBe(2);
    expect(result.validRows).toHaveLength(1);
    expect(result.errors).toHaveLength(1);
    expect(inventoryCreateSchema.safeParse(result.validRows[0]).success).toBe(true);
  });

  it("generates valid SVG and PNG DataURL QR codes", async () => {
    const url = "http://localhost:3000/p/shree-ganesh-medical-lucknow";
    const svg = await generateQrSvg(url, 256);
    const dataUrl = await generateQrDataUrl(url, 256);
    expect(svg).toContain("<svg");
    expect(dataUrl.startsWith("data:image/png;base64,")).toBe(true);
  });

  it("slugifies pharmacy and medicine names cleanly", () => {
    expect(slugify("Shree Ganesh Medical & Store!")).toBe("shree-ganesh-medical-store");
  });
});
