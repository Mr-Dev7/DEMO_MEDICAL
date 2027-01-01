import { NextResponse } from "next/server";
import { getPublicPharmacyBySlug, queryPublicMedicines } from "@/lib/dal";
import { getDemoState, isDemoDataMode, toDemoPublicMedicineDTO } from "@/lib/demo-store";
import type { StockAvailabilityStatus } from "@prisma/client";

const ALLOWED_STATUSES = new Set(["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "ON_ORDER"]);

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().slice(0, 100).toLowerCase() || "";
  const category = searchParams.get("category")?.trim().slice(0, 100) || "";
  const rawAvail = searchParams.get("availability")?.trim().toUpperCase();
  const availability = rawAvail && ALLOWED_STATUSES.has(rawAvail) ? (rawAvail as StockAvailabilityStatus) : undefined;
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const pageSize = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("pageSize") || "12", 10) || 12));

  if (isDemoDataMode()) {
    const state = getDemoState();
    const p = state.pharmacies.find((x) => x.slug === slug);
    if (!p) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    const all = state.inventory.filter((i) => i.pharmacyId === p.id && !i.isArchived && i.isPublicVisible);
    const filtered = all.filter((i) => {
      if (category && i.categoryName !== category) return false;
      if (availability && i.availabilityStatus !== availability) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.genericName.toLowerCase().includes(q) ||
        i.brandName.toLowerCase().includes(q)
      );
    });
    const paged = filtered.slice((page - 1) * pageSize, page * pageSize).map(toDemoPublicMedicineDTO);
    return NextResponse.json({
      mode: "demo",
      items: paged,
      total: filtered.length,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
      categories: Array.from(new Set(all.map((x) => x.categoryName).filter(Boolean))).map((name) => ({ name, slug: name })),
    });
  }

  const pharmacy = await getPublicPharmacyBySlug(slug);
  if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  const result = await queryPublicMedicines({
    pharmacyId: pharmacy.id,
    q: q || undefined,
    category: category || undefined,
    availability,
    page,
    pageSize,
  });
  return NextResponse.json(result);
}
