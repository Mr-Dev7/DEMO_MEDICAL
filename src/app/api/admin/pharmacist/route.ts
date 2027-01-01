import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { pharmacistSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const pharmacists = getDemoState().pharmacists.filter((p) => p.pharmacyId === guard.pharmacyId);
    return NextResponse.json({ mode: "demo", pharmacists });
  }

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
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const d = parsed.data;

  if (isDemoDataMode()) {
    const state = getDemoState();
    if (d.isPrimary) {
      state.pharmacists.forEach((p) => { if (p.pharmacyId === guard.pharmacyId) p.isPrimary = false; });
    }
    const pharmacist = {
      id: crypto.randomUUID(),
      pharmacyId: guard.pharmacyId,
      fullName: d.fullName,
      registrationNumber: d.registrationNumber,
      registrationCouncil: d.registrationCouncil,
      registrationState: d.registrationState,
      qualification: d.qualification || null,
      photoUrl: "/images/pharmacist-placeholder.svg",
      bio: d.bio || null,
      verificationStatus: "PENDING" as const,
      isActive: d.isActive,
      isPrimary: d.isPrimary,
    };
    state.pharmacists.unshift(pharmacist);
    saveDemoState(state);
    appendDemoAudit({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "PHARMACIST_CREATED", entityType: "PHARMACIST", entityId: pharmacist.id, ipAddress: await getClientIp() });
    return NextResponse.json({ mode: "demo", pharmacist }, { status: 201 });
  }

  const pharmacist = await prisma.$transaction(async (tx) => {
    if (d.isPrimary) await tx.pharmacist.updateMany({ where: { pharmacyId: guard.pharmacyId, isPrimary: true }, data: { isPrimary: false } });
    return tx.pharmacist.create({
      data: { pharmacyId: guard.pharmacyId, fullName: d.fullName, registrationNumber: d.registrationNumber, registrationCouncil: d.registrationCouncil, registrationState: d.registrationState, qualification: d.qualification || null, bio: d.bio || null, photoUrl: "/images/pharmacist-placeholder.svg", isActive: d.isActive, isPrimary: d.isPrimary, verificationStatus: "PENDING" },
    });
  });
  await writeAuditLog({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "PHARMACIST_CREATED", entityType: "PHARMACIST", entityId: pharmacist.id, ipAddress: await getClientIp() });
  return NextResponse.json({ pharmacist }, { status: 201 });
}
