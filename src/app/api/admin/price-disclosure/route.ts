import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { priceDisclosureSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  const [pharmacy, disclosures] = await Promise.all([
    prisma.pharmacy.findUnique({
      where: { id: guard.pharmacyId },
      select: { priceDisclosureEnabled: true, type: true },
    }),
    prisma.priceDisclosure.findMany({
      where: { pharmacyId: guard.pharmacyId },
      orderBy: { effectiveDate: "desc" },
    }),
  ]);

  return NextResponse.json({
    enabled: Boolean(pharmacy?.priceDisclosureEnabled),
    pharmacyType: pharmacy?.type ?? "RETAIL",
    disclosures,
  });
}

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "price_disclosure.write" });
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = priceDisclosureSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const disclosure = await prisma.priceDisclosure.create({
    data: {
      pharmacyId: guard.pharmacyId,
      manufacturerName: d.manufacturerName,
      brandName: d.brandName,
      genericName: d.genericName,
      strength: d.strength || null,
      packSize: d.packSize || null,
      ptr: d.ptr.toFixed(2),
      ptc: d.ptc.toFixed(2),
      effectiveDate: new Date(d.effectiveDate),
      isPublicVisible: d.isPublicVisible,
    },
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "PRICE_DISCLOSURE_CREATED",
    entityType: "PRICE_DISCLOSURE",
    entityId: disclosure.id,
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ disclosure }, { status: 201 });
}
