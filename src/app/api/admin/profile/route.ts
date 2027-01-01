import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { pharmacyProfileSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const pharmacy = getDemoState().pharmacies.find((p) => p.id === guard.pharmacyId);
    if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    return NextResponse.json({ mode: "demo", pharmacy });
  }

  const pharmacy = await prisma.pharmacy.findUnique({
    where: { id: guard.pharmacyId },
    select: { id: true, name: true, slug: true, type: true, status: true, profile: true },
  });
  return NextResponse.json({ pharmacy });
}

export async function PUT(request: Request) {
  const guard = await requireTenantSession(request, { permission: "pharmacy.profile.write" });
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = pharmacyProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const data = parsed.data;
  if (isDemoDataMode()) {
    const state = getDemoState();
    const pharmacy = state.pharmacies.find((p) => p.id === guard.pharmacyId);
    if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    pharmacy.name = data.name;
    pharmacy.profile = {
      tagline: data.tagline || "",
      description: data.description || "",
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2 || null,
      city: data.city,
      district: data.district || null,
      state: data.state,
      postalCode: data.postalCode,
      phone: data.phone,
      alternatePhone: data.alternatePhone || null,
      email: data.email,
      openingHours: data.openingHours,
      mapUrl: data.mapUrl || null,
      licenceHolder: data.licenceHolder,
    };
    saveDemoState(state);
    appendDemoAudit({
      pharmacyId: guard.pharmacyId,
      userId: guard.session.userId,
      actorEmail: guard.session.email,
      action: "PHARMACY_PROFILE_UPDATED",
      entityType: "PHARMACY_PROFILE",
      entityId: guard.pharmacyId,
      ipAddress: await getClientIp(),
    });
    return NextResponse.json({ success: true, mode: "demo" });
  }

  await prisma.$transaction([
    prisma.pharmacy.update({ where: { id: guard.pharmacyId }, data: { name: data.name } }),
    prisma.pharmacyProfile.upsert({
      where: { pharmacyId: guard.pharmacyId },
      update: { ...data, tagline: data.tagline || null, description: data.description || null, addressLine2: data.addressLine2 || null, district: data.district || null, alternatePhone: data.alternatePhone || null, mapUrl: data.mapUrl || null },
      create: { pharmacyId: guard.pharmacyId, ...data, tagline: data.tagline || null, description: data.description || null, addressLine2: data.addressLine2 || null, district: data.district || null, alternatePhone: data.alternatePhone || null, mapUrl: data.mapUrl || null },
    }),
  ]);
  await writeAuditLog({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "PHARMACY_PROFILE_UPDATED", entityType: "PHARMACY_PROFILE", entityId: guard.pharmacyId, ipAddress: await getClientIp() });
  return NextResponse.json({ success: true });
}
