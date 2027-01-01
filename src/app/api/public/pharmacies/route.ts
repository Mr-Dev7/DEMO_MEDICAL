import { NextResponse } from "next/server";
import { listPublicPharmacies } from "@/lib/dal";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET() {
  if (isDemoDataMode()) {
    const state = getDemoState();
    const pharmacies = state.pharmacies
      .filter((p) => p.status === "ACTIVE" || p.status === "PENDING_VERIFICATION")
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        type: p.type,
        status: p.status,
        isDemo: p.isDemo,
        priceDisclosureEnabled: p.priceDisclosureEnabled,
        lastPublishedAt: p.lastPublishedAt,
        profile: { city: p.profile.city, state: p.profile.state, addressLine1: p.profile.addressLine1, phone: p.profile.phone },
      }));
    return NextResponse.json({ mode: "demo", pharmacies });
  }
  const pharmacies = await listPublicPharmacies();
  return NextResponse.json({ pharmacies });
}
