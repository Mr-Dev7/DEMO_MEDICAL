import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { verificationDecisionSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    return NextResponse.json({
      mode: "demo",
      licences: state.licences.map((l) => ({ ...l, pharmacy: { id: l.pharmacyId, name: state.pharmacies.find((p) => p.id === l.pharmacyId)?.name ?? "Unknown", slug: state.pharmacies.find((p) => p.id === l.pharmacyId)?.slug ?? "" } })),
      pharmacists: state.pharmacists.map((ph) => ({ ...ph, pharmacy: { id: ph.pharmacyId, name: state.pharmacies.find((p) => p.id === ph.pharmacyId)?.name ?? "Unknown", slug: state.pharmacies.find((p) => p.id === ph.pharmacyId)?.slug ?? "" } })),
      pharmacies: state.pharmacies.map((p) => ({ id: p.id, name: p.name, slug: p.slug, status: p.status, createdAt: p.createdAt })),
    });
  }

  const [licences, pharmacists, pharmacies] = await Promise.all([
    prisma.drugLicence.findMany({ include: { pharmacy: { select: { id: true, name: true, slug: true } } }, orderBy: { updatedAt: "desc" } }),
    prisma.pharmacist.findMany({ include: { pharmacy: { select: { id: true, name: true, slug: true } } }, orderBy: { updatedAt: "desc" } }),
    prisma.pharmacy.findMany({ where: { deletedAt: null }, select: { id: true, name: true, slug: true, status: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
  ]);
  return NextResponse.json({ licences, pharmacists, pharmacies });
}

export async function POST(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;
  const body = await request.json().catch(() => null);
  const parsed = verificationDecisionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  const d = parsed.data;

  if (isDemoDataMode()) {
    const state = getDemoState();
    if (d.entityType === "LICENCE") {
      const l = state.licences.find((x) => x.id === d.entityId);
      if (l) l.verificationStatus = d.status;
    } else if (d.entityType === "PHARMACIST") {
      const ph = state.pharmacists.find((x) => x.id === d.entityId);
      if (ph) ph.verificationStatus = d.status;
    } else if (d.entityType === "PHARMACY") {
      const p = state.pharmacies.find((x) => x.id === d.entityId);
      if (p) p.status = d.status === "VERIFIED" ? "ACTIVE" : "PENDING_VERIFICATION";
    }
    saveDemoState(state);
    appendDemoAudit({ pharmacyId: d.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "VERIFICATION_DECISION_RECORDED", entityType: d.entityType, entityId: d.entityId, metadata: { status: d.status }, ipAddress: await getClientIp() });
    return NextResponse.json({ success: true, mode: "demo" });
  }

  await prisma.$transaction(async (tx) => {
    await tx.verification.create({ data: { pharmacyId: d.pharmacyId, entityType: d.entityType, entityId: d.entityId, status: d.status, reviewedById: guard.session.userId, reviewNotes: d.reviewNotes || null, reviewedAt: new Date() } });
    if (d.entityType === "LICENCE") await tx.drugLicence.update({ where: { id: d.entityId }, data: { verificationStatus: d.status } });
    else if (d.entityType === "PHARMACIST") await tx.pharmacist.update({ where: { id: d.entityId }, data: { verificationStatus: d.status } });
    else if (d.entityType === "PHARMACY") await tx.pharmacy.update({ where: { id: d.entityId }, data: { status: d.status === "VERIFIED" ? "ACTIVE" : "PENDING_VERIFICATION" } });
  });
  await writeAuditLog({ pharmacyId: d.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "VERIFICATION_DECISION_RECORDED", entityType: d.entityType, entityId: d.entityId, metadata: { status: d.status }, ipAddress: await getClientIp() });
  return NextResponse.json({ success: true });
}
