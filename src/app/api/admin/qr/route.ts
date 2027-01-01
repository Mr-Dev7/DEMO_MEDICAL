import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { getAppUrl } from "@/lib/env";
import { generateQrDataUrl, generateQrSvg } from "@/lib/qr";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    const pharmacy = state.pharmacies.find((p) => p.id === guard.pharmacyId);
    if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    const lic = state.licences.find((l) => l.pharmacyId === pharmacy.id && l.isPrimary);
    const targetUrl = `${getAppUrl()}/p/${pharmacy.slug}`;
    const [dataUrl, svg] = await Promise.all([generateQrDataUrl(targetUrl, 512), generateQrSvg(targetUrl, 512)]);
    return NextResponse.json({
      mode: "demo",
      pharmacy: {
        name: pharmacy.name,
        slug: pharmacy.slug,
        address: `${pharmacy.profile.addressLine1}, ${pharmacy.profile.city} - ${pharmacy.profile.postalCode}`,
        licenceNumber: lic?.licenceNumber ?? "",
        brandPrimaryColor: pharmacy.brandPrimaryColor,
      },
      targetUrl,
      dataUrl,
      svg,
    });
  }

  const pharmacy = await prisma.pharmacy.findUnique({ where: { id: guard.pharmacyId }, include: { profile: true, licences: { where: { isPrimary: true } } } });
  if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  const targetUrl = `${getAppUrl()}/p/${pharmacy.slug}`;
  const [dataUrl, svg] = await Promise.all([generateQrDataUrl(targetUrl, 512), generateQrSvg(targetUrl, 512)]);
  return NextResponse.json({
    pharmacy: { name: pharmacy.name, slug: pharmacy.slug, address: pharmacy.profile ? `${pharmacy.profile.addressLine1}, ${pharmacy.profile.city} - ${pharmacy.profile.postalCode}` : "", licenceNumber: pharmacy.licences[0]?.licenceNumber ?? "", brandPrimaryColor: pharmacy.brandPrimaryColor },
    targetUrl,
    dataUrl,
    svg,
  });
}
