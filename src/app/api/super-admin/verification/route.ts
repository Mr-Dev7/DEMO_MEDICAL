import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { verificationDecisionSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const [licences, pharmacists, pharmacies] = await Promise.all([
    prisma.drugLicence.findMany({
      include: { pharmacy: { select: { id: true, name: true, slug: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.pharmacist.findMany({
      include: { pharmacy: { select: { id: true, name: true, slug: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.pharmacy.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true, slug: true, status: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({ licences, pharmacists, pharmacies });
}

export async function POST(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = verificationDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  await prisma.$transaction(async (tx) => {
    await tx.verification.create({
      data: {
        pharmacyId: d.pharmacyId,
        entityType: d.entityType,
        entityId: d.entityId,
        status: d.status,
        reviewedById: guard.session.userId,
        reviewNotes: d.reviewNotes || null,
        reviewedAt: new Date(),
      },
    });

    if (d.entityType === "LICENCE") {
      await tx.drugLicence.update({
        where: { id: d.entityId },
        data: { verificationStatus: d.status },
      });
    } else if (d.entityType === "PHARMACIST") {
      await tx.pharmacist.update({
        where: { id: d.entityId },
        data: { verificationStatus: d.status },
      });
    } else if (d.entityType === "PHARMACY") {
      await tx.pharmacy.update({
        where: { id: d.entityId },
        data: { status: d.status === "VERIFIED" ? "ACTIVE" : "PENDING_VERIFICATION" },
      });
    }
  });

  await writeAuditLog({
    pharmacyId: d.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "VERIFICATION_DECISION_RECORDED",
    entityType: d.entityType,
    entityId: d.entityId,
    metadata: { status: d.status, reviewNotes: d.reviewNotes },
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ success: true });
}
