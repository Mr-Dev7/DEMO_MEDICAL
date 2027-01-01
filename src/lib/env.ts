export function getAppUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return url.replace(/\/+$/, "");
}

export function getDefaultPharmacySlug(): string {
  return process.env.DEFAULT_PHARMACY_SLUG || "shree-ganesh-medical-lucknow";
}

export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
}

export function isCookieSecure(): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return process.env.NODE_ENV === "production";
}

export function getSessionTtlHours(): number {
  const parsed = Number.parseInt(process.env.SESSION_TTL_HOURS || "24", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 24;
}

export function getMaxUploadBytes(): number {
  const parsed = Number.parseInt(process.env.MAX_UPLOAD_BYTES || "2097152", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 2 * 1024 * 1024;
}
