import { NextResponse } from "next/server";
import { getPublicPharmacyBySlug } from "@/lib/dal";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (isDemoDataMode()) {
    const state = getDemoState();
    const p = state.pharmacies.find((x) => x.slug === slug);
    if (!p) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    return NextResponse.json({
      mode: "demo",
      pharmacy: {
        id: p.id,
        slug: p.slug,
        name: p.name,
        type: p.type,
        status: p.status,
        isDemo: true,
        priceDisclosureEnabled: p.priceDisclosureEnabled,
        lastPublishedAt: p.lastPublishedAt,
        profile: p.profile,
        licences: state.licences.filter((l) => l.pharmacyId === p.id),
        pharmacists: state.pharmacists.filter((ph) => ph.pharmacyId === p.id && ph.isActive),
      },
    });
  }
  const pharmacy = await getPublicPharmacyBySlug(slug);
  if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  return NextResponse.json({ pharmacy });
}
