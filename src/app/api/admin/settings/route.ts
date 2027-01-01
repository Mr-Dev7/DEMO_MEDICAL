import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { pharmacySettingsSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const p = getDemoState().pharmacies.find((x) => x.id === guard.pharmacyId);
    if (!p) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    return NextResponse.json({
      mode: "demo",
      settings: {
        weeklyReminderEnabled: p.weeklyReminderEnabled,
        reminderDayOfWeek: p.reminderDayOfWeek,
        priceDisclosureEnabled: p.priceDisclosureEnabled,
        brandPrimaryColor: p.brandPrimaryColor,
        brandAccentColor: p.brandAccentColor,
        templateKey: p.templateKey,
      },
    });
  }
  const pharmacy = await prisma.pharmacy.findUnique({ where: { id: guard.pharmacyId }, select: { weeklyReminderEnabled: true, reminderDayOfWeek: true, priceDisclosureEnabled: true, brandPrimaryColor: true, brandAccentColor: true, templateKey: true } });
  return NextResponse.json({ settings: pharmacy });
}

export async function PUT(request: Request) {
  const guard = await requireTenantSession(request, { permission: "pharmacy.profile.write" });
  if ("error" in guard) return guard.error;
  const body = await request.json().catch(() => null);
  const parsed = pharmacySettingsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten().fieldErrors }, { status: 400 });

  if (isDemoDataMode()) {
    const state = getDemoState();
    const p = state.pharmacies.find((x) => x.id === guard.pharmacyId);
    if (!p) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    Object.assign(p, parsed.data);
    saveDemoState(state);
    appendDemoAudit({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "PHARMACY_SETTINGS_UPDATED", entityType: "PHARMACY", entityId: guard.pharmacyId, ipAddress: await getClientIp() });
    return NextResponse.json({ mode: "demo", settings: parsed.data });
  }
  const settings = await prisma.pharmacy.update({ where: { id: guard.pharmacyId }, data: parsed.data, select: { weeklyReminderEnabled: true, reminderDayOfWeek: true, priceDisclosureEnabled: true, brandPrimaryColor: true, brandAccentColor: true, templateKey: true } });
  await writeAuditLog({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "PHARMACY_SETTINGS_UPDATED", entityType: "PHARMACY", entityId: guard.pharmacyId, ipAddress: await getClientIp() });
  return NextResponse.json({ settings });
}
