import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { createPharmacySchema } from "@/lib/validations";
import { getClientIp, hashPassword } from "@/lib/auth";
import { getAppUrl } from "@/lib/env";
import { writeAuditLog } from "@/lib/audit";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    return NextResponse.json({
      mode: "demo",
      pharmacies: state.pharmacies.map((p) => ({
        id: p.id, slug: p.slug, name: p.name, type: p.type, status: p.status, templateKey: p.templateKey, isDemo: true, priceDisclosureEnabled: p.priceDisclosureEnabled, lastPublishedAt: p.lastPublishedAt, createdAt: p.createdAt,
        profile: { city: p.profile.city, phone: p.profile.phone, email: p.profile.email },
        _count: {
          users: state.users.filter((u) => u.pharmacyId === p.id).length,
          pharmacists: state.pharmacists.filter((ph) => ph.pharmacyId === p.id).length,
          licences: state.licences.filter((l) => l.pharmacyId === p.id).length,
        },
      })),
    });
  }

  const pharmacies = await prisma.pharmacy.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, slug: true, name: true, type: true, status: true, templateKey: true, isDemo: true, priceDisclosureEnabled: true, lastPublishedAt: true, createdAt: true, profile: { select: { city: true, phone: true, email: true } }, _count: { select: { users: true, pharmacists: true, licences: true } } },
  });
  return NextResponse.json({ pharmacies });
}

export async function POST(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;
  const body = await request.json().catch(() => null);
  const parsed = createPharmacySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  const d = parsed.data;

  if (isDemoDataMode()) {
    const state = getDemoState();
    if (state.pharmacies.some((p) => p.slug === d.slug)) {
      return NextResponse.json({ error: "Pharmacy slug already exists." }, { status: 409 });
    }
    const nowIso = new Date().toISOString();
    const pharmacy = {
      id: crypto.randomUUID(),
      slug: d.slug,
      name: d.name,
      type: d.type,
      status: "PENDING_VERIFICATION" as const,
      templateKey: d.templateKey,
      brandPrimaryColor: "#047857",
      brandAccentColor: "#0f766e",
      isDemo: true,
      priceDisclosureEnabled: d.priceDisclosureEnabled,
      weeklyReminderEnabled: true,
      reminderDayOfWeek: 1,
      lastPublishedAt: null,
      createdAt: nowIso,
      profile: {
        tagline: "Transparent medicine availability and verified pharmacy information.",
        description: `${d.name} onboarded via Velanture Super-Admin (Demo Mode).`,
        addressLine1: d.addressLine1,
        addressLine2: null,
        city: d.city,
        district: d.city,
        state: "Uttar Pradesh",
        postalCode: d.postalCode,
        phone: d.phone,
        alternatePhone: null,
        email: d.email,
        openingHours: "Mon - Sat: 09:00 AM - 09:00 PM",
        mapUrl: null,
        licenceHolder: d.licenceHolder,
      },
    };
    state.pharmacies.unshift(pharmacy);
    if (d.ownerEmail && d.ownerPassword && d.ownerName) {
      state.users.unshift({
        id: crypto.randomUUID(),
        pharmacyId: pharmacy.id,
        email: d.ownerEmail.toLowerCase(),
        fullName: d.ownerName,
        phone: d.phone,
        passwordHash: await hashPassword(d.ownerPassword),
        roles: ["PHARMACY_OWNER"],
        isActive: true,
        lastLoginAt: null,
        failedAttempts: 0,
        lockedUntil: null,
        createdAt: nowIso,
      });
    }
    saveDemoState(state);
    appendDemoAudit({ pharmacyId: pharmacy.id, userId: guard.session.userId, actorEmail: guard.session.email, action: "SUPER_ADMIN_PHARMACY_CREATED", entityType: "PHARMACY", entityId: pharmacy.id, metadata: { slug: pharmacy.slug }, ipAddress: await getClientIp() });
    return NextResponse.json({ mode: "demo", pharmacy }, { status: 201 });
  }

  const existing = await prisma.pharmacy.findUnique({ where: { slug: d.slug } });
  if (existing) return NextResponse.json({ error: "Pharmacy slug already exists." }, { status: 409 });
  const ownerRole = await prisma.role.findUnique({ where: { name: "PHARMACY_OWNER" } });
  const appUrl = getAppUrl();
  const created = await prisma.$transaction(async (tx) => {
    const pharmacy = await tx.pharmacy.create({
      data: {
        name: d.name, slug: d.slug, type: d.type, status: "PENDING_VERIFICATION", templateKey: d.templateKey, priceDisclosureEnabled: d.priceDisclosureEnabled,
        profile: { create: { addressLine1: d.addressLine1, city: d.city, postalCode: d.postalCode, phone: d.phone, email: d.email, licenceHolder: d.licenceHolder, openingHours: "Mon - Sat: 09:00 AM - 09:00 PM" } },
        qrCodes: { create: { targetUrl: `${appUrl}/p/${d.slug}`, label: "Scan to view pharmacy information" } },
      },
    });
    if (d.ownerEmail && d.ownerPassword && d.ownerName && ownerRole) {
      await tx.user.create({ data: { pharmacyId: pharmacy.id, email: d.ownerEmail.toLowerCase(), fullName: d.ownerName, passwordHash: await hashPassword(d.ownerPassword), userRoles: { create: { roleId: ownerRole.id } } } });
    }
    return pharmacy;
  });
  await writeAuditLog({ pharmacyId: created.id, userId: guard.session.userId, actorEmail: guard.session.email, action: "SUPER_ADMIN_PHARMACY_CREATED", entityType: "PHARMACY", entityId: created.id, ipAddress: await getClientIp() });
  return NextResponse.json({ pharmacy: created }, { status: 201 });
}
