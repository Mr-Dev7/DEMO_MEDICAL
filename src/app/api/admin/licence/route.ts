import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { drugLicenceSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  const licences = await prisma.drugLicence.findMany({
    where: { pharmacyId: guard.pharmacyId },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ licences });
}

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "licence.write" });
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = drugLicenceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  if (new Date(d.validUntil) <= new Date(d.validFrom)) {
    return NextResponse.json({ error: "Expiry date must be after start date." }, { status: 400 });
  }

  const licence = await prisma.$transaction(async (tx) => {
    if (d.isPrimary) {
      await tx.drugLicence.updateMany({
        where: { pharmacyId: guard.pharmacyId, isPrimary: true },
        data: { isPrimary: false },
      });
    }
    return tx.drugLicence.create({
      data: {
        pharmacyId: guard.pharmacyId,
        licenceNumber: d.licenceNumber,
        licenceType: d.licenceType,
        holderName: d.holderName,
        issuingAuthority: d.issuingAuthority,
        validFrom: new Date(d.validFrom),
        validUntil: new Date(d.validUntil),
        isPrimary: d.isPrimary,
        notes: d.notes || null,
        verificationStatus: "PENDING",
      },
    });
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "LICENCE_CREATED",
    entityType: "DRUG_LICENCE",
    entityId: licence.id,
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ licence }, { status: 201 });
}
