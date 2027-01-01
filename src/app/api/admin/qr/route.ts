import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { getAppUrl } from "@/lib/env";
import { generateQrDataUrl, generateQrSvg } from "@/lib/qr";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  const pharmacy = await prisma.pharmacy.findUnique({
    where: { id: guard.pharmacyId },
    include: { profile: true, licences: { where: { isPrimary: true } } },
  });
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  }

  const targetUrl = `${getAppUrl()}/p/${pharmacy.slug}`;
  await prisma.qRCode.upsert({
    where: { pharmacyId: pharmacy.id },
    update: { targetUrl },
    create: {
      pharmacyId: pharmacy.id,
      targetUrl,
      label: "Scan to view pharmacy information",
    },
  });

  const [dataUrl, svg] = await Promise.all([
    generateQrDataUrl(targetUrl, 512),
    generateQrSvg(targetUrl, 512),
  ]);

  return NextResponse.json({
    pharmacy: {
      name: pharmacy.name,
      slug: pharmacy.slug,
      address: pharmacy.profile
        ? `${pharmacy.profile.addressLine1}, ${pharmacy.profile.city} - ${pharmacy.profile.postalCode}`
        : "",
      licenceNumber: pharmacy.licences[0]?.licenceNumber ?? "",
      brandPrimaryColor: pharmacy.brandPrimaryColor,
    },
    targetUrl,
    dataUrl,
    svg,
  });
}
