import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { pharmacySettingsSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  const pharmacy = await prisma.pharmacy.findUnique({
    where: { id: guard.pharmacyId },
    select: {
      weeklyReminderEnabled: true,
      reminderDayOfWeek: true,
      priceDisclosureEnabled: true,
      brandPrimaryColor: true,
      brandAccentColor: true,
      templateKey: true,
      customDomain: true,
      subdomain: true,
    },
  });
  return NextResponse.json({ settings: pharmacy });
}

export async function PUT(request: Request) {
  const guard = await requireTenantSession(request, { permission: "pharmacy.profile.write" });
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = pharmacySettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const settings = await prisma.pharmacy.update({
    where: { id: guard.pharmacyId },
    data: parsed.data,
    select: {
      weeklyReminderEnabled: true,
      reminderDayOfWeek: true,
      priceDisclosureEnabled: true,
      brandPrimaryColor: true,
      brandAccentColor: true,
      templateKey: true,
    },
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "PHARMACY_SETTINGS_UPDATED",
    entityType: "PHARMACY",
    entityId: guard.pharmacyId,
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ settings });
}
