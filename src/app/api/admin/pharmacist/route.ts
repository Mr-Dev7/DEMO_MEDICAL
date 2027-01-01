import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { pharmacistSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  const pharmacists = await prisma.pharmacist.findMany({
    where: { pharmacyId: guard.pharmacyId },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
    include: { documents: { select: { id: true, documentType: true, fileName: true, uploadedAt: true } } },
  });
  return NextResponse.json({ pharmacists });
}

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "pharmacist.write" });
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = pharmacistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const pharmacist = await prisma.$transaction(async (tx) => {
    if (d.isPrimary) {
      await tx.pharmacist.updateMany({
        where: { pharmacyId: guard.pharmacyId, isPrimary: true },
        data: { isPrimary: false },
      });
    }
    return tx.pharmacist.create({
      data: {
        pharmacyId: guard.pharmacyId,
        fullName: d.fullName,
        registrationNumber: d.registrationNumber,
        registrationCouncil: d.registrationCouncil,
        registrationState: d.registrationState,
        qualification: d.qualification || null,
        bio: d.bio || null,
        photoUrl: "/images/pharmacist-placeholder.svg",
        isActive: d.isActive,
        isPrimary: d.isPrimary,
        verificationStatus: "PENDING",
      },
    });
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "PHARMACIST_CREATED",
    entityType: "PHARMACIST",
    entityId: pharmacist.id,
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ pharmacist }, { status: 201 });
}
