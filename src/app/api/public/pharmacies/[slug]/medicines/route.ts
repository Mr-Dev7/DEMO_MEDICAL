import { NextResponse } from "next/server";
import { getPublicPharmacyBySlug, queryPublicMedicines } from "@/lib/dal";
import type { StockAvailabilityStatus } from "@prisma/client";

const ALLOWED_STATUSES = new Set(["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "ON_ORDER"]);

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const pharmacy = await getPublicPharmacyBySlug(slug);
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().slice(0, 100) || undefined;
  const category = searchParams.get("category")?.trim().slice(0, 100) || undefined;
  const rawAvail = searchParams.get("availability")?.trim().toUpperCase();
  const availability =
    rawAvail && ALLOWED_STATUSES.has(rawAvail)
      ? (rawAvail as StockAvailabilityStatus)
      : undefined;
  const page = Number.parseInt(searchParams.get("page") || "1", 10) || 1;
  const pageSize = Number.parseInt(searchParams.get("pageSize") || "12", 10) || 12;

  const result = await queryPublicMedicines({
    pharmacyId: pharmacy.id,
    q,
    category,
    availability,
    page,
    pageSize,
  });

  return NextResponse.json(result);
}
