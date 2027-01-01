import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";
import { z } from "zod";

const updatePharmacySchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE", "PENDING_VERIFICATION", "SUSPENDED"]).optional(),
  templateKey: z.string().trim().min(2).max(80).optional(),
  priceDisclosureEnabled: z.boolean().optional(),
  customDomain: z.string().trim().max(255).optional().nullable(),
});

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;
  const { id } = await context.params;

  if (isDemoDataMode()) {
    const state = getDemoState();
    const p = state.pharmacies.find((x) => x.id === id);
    if (!p) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    return NextResponse.json({
      mode: "demo",
      pharmacy: {
        ...p,
        licences: state.licences.filter((l) => l.pharmacyId === id),
        pharmacists: state.pharmacists.filter((ph) => ph.pharmacyId === id).map((ph) => ({ id: ph.id, fullName: ph.fullName, registrationNumber: ph.registrationNumber, verificationStatus: ph.verificationStatus, isActive: ph.isActive })),
        users: state.users.filter((u) => u.pharmacyId === id).map((u) => ({ id: u.id, email: u.email, fullName: u.fullName, isActive: u.isActive, lastLoginAt: u.lastLoginAt })),
      },
    });
  }

  const pharmacy = await prisma.pharmacy.findUnique({
    where: { id },
    include: { profile: true, licences: true, pharmacists: { select: { id: true, fullName: true, registrationNumber: true, verificationStatus: true, isActive: true } }, users: { select: { id: true, email: true, fullName: true, isActive: true, lastLoginAt: true } }, verifications: { orderBy: { createdAt: "desc" }, take: 10 }, qrCodes: true },
  });
  if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  return NextResponse.json({ pharmacy });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updatePharmacySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });

  if (isDemoDataMode()) {
    const state = getDemoState();
    const p = state.pharmacies.find((x) => x.id === id);
    if (!p) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    Object.assign(p, parsed.data);
    saveDemoState(state);
    appendDemoAudit({ pharmacyId: p.id, userId: guard.session.userId, actorEmail: guard.session.email, action: "SUPER_ADMIN_PHARMACY_UPDATED", entityType: "PHARMACY", entityId: p.id, metadata: parsed.data, ipAddress: await getClientIp() });
    return NextResponse.json({ mode: "demo", pharmacy: p });
  }

  const pharmacy = await prisma.pharmacy.update({ where: { id }, data: parsed.data, select: { id: true, slug: true, status: true, templateKey: true, priceDisclosureEnabled: true, customDomain: true } });
  await writeAuditLog({ pharmacyId: pharmacy.id, userId: guard.session.userId, actorEmail: guard.session.email, action: "SUPER_ADMIN_PHARMACY_UPDATED", entityType: "PHARMACY", entityId: pharmacy.id, metadata: parsed.data, ipAddress: await getClientIp() });
  return NextResponse.json({ pharmacy });
}
