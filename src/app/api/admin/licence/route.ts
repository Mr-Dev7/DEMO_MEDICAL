import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { drugLicenceSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const licences = getDemoState().licences.filter((l) => l.pharmacyId === guard.pharmacyId);
    return NextResponse.json({ mode: "demo", licences });
  }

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
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const d = parsed.data;
  if (new Date(d.validUntil) <= new Date(d.validFrom)) {
    return NextResponse.json({ error: "Expiry date must be after start date." }, { status: 400 });
  }

  if (isDemoDataMode()) {
    const state = getDemoState();
    if (d.isPrimary) {
      state.licences.forEach((l) => { if (l.pharmacyId === guard.pharmacyId) l.isPrimary = false; });
    }
    const licence = {
      id: crypto.randomUUID(),
      pharmacyId: guard.pharmacyId,
      licenceNumber: d.licenceNumber,
      licenceType: d.licenceType,
      holderName: d.holderName,
      issuingAuthority: d.issuingAuthority,
      validFrom: new Date(d.validFrom).toISOString(),
      validUntil: new Date(d.validUntil).toISOString(),
      verificationStatus: "PENDING" as const,
      isPrimary: d.isPrimary,
      notes: d.notes || null,
    };
    state.licences.unshift(licence);
    saveDemoState(state);
    appendDemoAudit({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "LICENCE_CREATED", entityType: "DRUG_LICENCE", entityId: licence.id, ipAddress: await getClientIp() });
    return NextResponse.json({ mode: "demo", licence }, { status: 201 });
  }

  const licence = await prisma.$transaction(async (tx) => {
    if (d.isPrimary) await tx.drugLicence.updateMany({ where: { pharmacyId: guard.pharmacyId, isPrimary: true }, data: { isPrimary: false } });
    return tx.drugLicence.create({
      data: { pharmacyId: guard.pharmacyId, licenceNumber: d.licenceNumber, licenceType: d.licenceType, holderName: d.holderName, issuingAuthority: d.issuingAuthority, validFrom: new Date(d.validFrom), validUntil: new Date(d.validUntil), isPrimary: d.isPrimary, notes: d.notes || null, verificationStatus: "PENDING" },
    });
  });
  await writeAuditLog({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "LICENCE_CREATED", entityType: "DRUG_LICENCE", entityId: licence.id, ipAddress: await getClientIp() });
  return NextResponse.json({ licence }, { status: 201 });
}
