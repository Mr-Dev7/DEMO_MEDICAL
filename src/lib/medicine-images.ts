const CATEGORY_IMAGE_MAP: Record<string, string> = {
  "antibiotics": "/images/medicines/antibiotics.jpg",
  "pain & fever": "/images/medicines/tablets.jpg",
  "cardiac & bp": "/images/medicines/bottles.jpg",
  "diabetes care": "/images/medicines/bottles.jpg",
  "gastrointestinal": "/images/medicines/tablets.jpg",
  "respiratory & allergy": "/images/medicines/antibiotics.jpg",
  "vitamins & nutrition": "/images/medicines/bottles.jpg",
  "dermatology": "/images/medicines/dermatology.jpg",
};

export const MEDICINE_FALLBACK_IMAGE = "/images/hero-fallback.svg";

export function getMedicineImage(categoryName?: string | null, dosageForm?: string | null): string {
  const cat = (categoryName || "").trim().toLowerCase();
  if (cat && CATEGORY_IMAGE_MAP[cat]) {
    return CATEGORY_IMAGE_MAP[cat];
  }
  const form = (dosageForm || "").trim().toLowerCase();
  if (form.includes("cream") || form.includes("gel") || form.includes("ointment")) {
    return "/images/medicines/dermatology.jpg";
  }
  if (form.includes("capsule")) {
    return "/images/medicines/antibiotics.jpg";
  }
  if (form.includes("syrup") || form.includes("drop") || form.includes("bottle")) {
    return "/images/medicines/bottles.jpg";
  }
  return "/images/medicines/tablets.jpg";
}
