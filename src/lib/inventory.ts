import type { StockAvailabilityStatus } from "@prisma/client";

export interface ExpiryAlertSummary {
  isExpired: boolean;
  isExpiringSoon: boolean;
  daysUntilExpiry: number | null;
}

export function evaluateExpiry(
  expiryDate: Date | string | null | undefined,
  soonThresholdDays = 90,
  now = new Date(),
): ExpiryAlertSummary {
  if (!expiryDate) {
    return { isExpired: false, isExpiringSoon: false, daysUntilExpiry: null };
  }
  const target = typeof expiryDate === "string" ? new Date(expiryDate) : expiryDate;
  if (Number.isNaN(target.getTime())) {
    return { isExpired: false, isExpiringSoon: false, daysUntilExpiry: null };
  }
  const diffMs = target.getTime() - now.getTime();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return {
    isExpired: days < 0,
    isExpiringSoon: days >= 0 && days <= soonThresholdDays,
    daysUntilExpiry: days,
  };
}

export function isLowStock(internalQuantity: number, lowStockThreshold: number): boolean {
  return internalQuantity > 0 && internalQuantity <= lowStockThreshold;
}

export function deriveAvailabilityStatus(
  internalQuantity: number,
  lowStockThreshold: number,
  override?: StockAvailabilityStatus,
): StockAvailabilityStatus {
  if (override === "ON_ORDER") return "ON_ORDER";
  if (internalQuantity <= 0) return "OUT_OF_STOCK";
  if (internalQuantity <= lowStockThreshold) return "LOW_STOCK";
  return "IN_STOCK";
}

/**
 * Exact integer-paisa decimal calculation to avoid floating-point errors for medicine prices.
 */
export function calculateMarginPercentage(ptr: number | string, ptc: number | string): string {
  const ptrPaisa = Math.round(Number(ptr) * 100);
  const ptcPaisa = Math.round(Number(ptc) * 100);
  if (!Number.isFinite(ptrPaisa) || !Number.isFinite(ptcPaisa) || ptcPaisa <= 0) {
    return "0.00";
  }
  const marginPaisa = ptcPaisa - ptrPaisa;
  return ((marginPaisa / ptcPaisa) * 100).toFixed(2);
}

export function toDecimalString(value: number | string): string {
  const paisa = Math.round(Number(value) * 100);
  if (!Number.isFinite(paisa)) return "0.00";
  return (paisa / 100).toFixed(2);
}

export interface ProfileCompletionInput {
  hasProfile: boolean;
  hasAddress: boolean;
  hasPhoneAndEmail: boolean;
  hasOpeningHours: boolean;
  hasPrimaryLicence: boolean;
  hasPharmacist: boolean;
  hasPharmacistPhoto: boolean;
  hasPublishedStock: boolean;
}

export interface ProfileCompletionResult {
  score: number;
  completedCount: number;
  totalCount: number;
  missing: string[];
}

export function calculateProfileCompletion(
  input: ProfileCompletionInput,
): ProfileCompletionResult {
  const checks: Array<[boolean, string]> = [
    [input.hasProfile, "Pharmacy profile details"],
    [input.hasAddress, "Complete store address"],
    [input.hasPhoneAndEmail, "Phone and email contact"],
    [input.hasOpeningHours, "Opening hours schedule"],
    [input.hasPrimaryLicence, "Drug licence record"],
    [input.hasPharmacist, "Registered pharmacist details"],
    [input.hasPharmacistPhoto, "Pharmacist photograph"],
    [input.hasPublishedStock, "Published stock update"],
  ];
  const completedCount = checks.filter(([ok]) => ok).length;
  const totalCount = checks.length;
  const score = Math.round((completedCount / totalCount) * 100);
  const missing = checks.filter(([ok]) => !ok).map(([, label]) => label);
  return { score, completedCount, totalCount, missing };
}

/**
 * Explicit allowlist mapper for public medicine disclosure.
 * Private fields (batchNumber, expiryDate, purchaseCost, mrp, internalQuantity) are NEVER included.
 */
export interface PublicMedicineDTO {
  id: string;
  slug: string;
  name: string;
  brandName: string;
  genericName: string;
  composition: string | null;
  categoryName: string | null;
  manufacturerName: string | null;
  dosageForm: string | null;
  strength: string | null;
  packSize: string | null;
  availabilityStatus: StockAvailabilityStatus;
  publicQuantity: number | null;
  lastUpdatedAt: string;
}

export function toPublicMedicineDTO(record: {
  medicine: {
    id: string;
    slug: string;
    name: string;
    brandName: string;
    genericName: string;
    composition: string | null;
    dosageForm: string | null;
    strength: string | null;
    packSize: string | null;
    category: { name: string } | null;
    manufacturer: { name: string } | null;
  };
  availabilityStatus: StockAvailabilityStatus;
  publicQuantity: number | null;
  lastUpdatedAt: Date;
}): PublicMedicineDTO {
  return {
    id: record.medicine.id,
    slug: record.medicine.slug,
    name: record.medicine.name,
    brandName: record.medicine.brandName,
    genericName: record.medicine.genericName,
    composition: record.medicine.composition,
    categoryName: record.medicine.category?.name ?? null,
    manufacturerName: record.medicine.manufacturer?.name ?? null,
    dosageForm: record.medicine.dosageForm,
    strength: record.medicine.strength,
    packSize: record.medicine.packSize,
    availabilityStatus: record.availabilityStatus,
    publicQuantity: record.publicQuantity,
    lastUpdatedAt: record.lastUpdatedAt.toISOString(),
  };
}
