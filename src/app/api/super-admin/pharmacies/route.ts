import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { createPharmacySchema } from "@/lib/validations";
import { getClientIp, hashPassword } from "@/lib/auth";
import { getAppUrl } from "@/lib/env";
import { writeAuditLog } from "@/lib/audit";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const pharmacies = await prisma.pharmacy.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      name: true,
      type: true,
      status: true,
      templateKey: true,
      isDemo: true,
      priceDisclosureEnabled: true,
      lastPublishedAt: true,
      createdAt: true,
      profile: { select: { city: true, phone: true, email: true } },
      _count: { select: { users: true, pharmacists: true, licences: true } },
    },
  });

  return NextResponse.json({ pharmacies });
}

export async function POST(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = createPharmacySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const existing = await prisma.pharmacy.findUnique({ where: { slug: d.slug } });
  if (existing) {
    return NextResponse.json({ error: "Pharmacy slug already exists." }, { status: 409 });
  }

  const ownerRole = await prisma.role.findUnique({ where: { name: "PHARMACY_OWNER" } });
  const appUrl = getAppUrl();

  const created = await prisma.$transaction(async (tx) => {
    const pharmacy = await tx.pharmacy.create({
      data: {
        name: d.name,
        slug: d.slug,
        type: d.type,
        status: "PENDING_VERIFICATION",
        templateKey: d.templateKey,
        priceDisclosureEnabled: d.priceDisclosureEnabled,
        profile: {
          create: {
            addressLine1: d.addressLine1,
            city: d.city,
            postalCode: d.postalCode,
            phone: d.phone,
            email: d.email,
            licenceHolder: d.licenceHolder,
            openingHours: "Mon - Sat: 09:00 AM - 09:00 PM",
          },
        },
        qrCodes: {
          create: {
            targetUrl: `${appUrl}/p/${d.slug}`,
            label: "Scan to view pharmacy information",
          },
        },
      },
    });

    if (d.ownerEmail && d.ownerPassword && d.ownerName && ownerRole) {
      const passwordHash = await hashPassword(d.ownerPassword);
      await tx.user.create({
        data: {
          pharmacyId: pharmacy.id,
          email: d.ownerEmail.toLowerCase(),
          fullName: d.ownerName,
          passwordHash,
          userRoles: { create: { roleId: ownerRole.id } },
        },
      });
    }

    return pharmacy;
  });

  await writeAuditLog({
    pharmacyId: created.id,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "SUPER_ADMIN_PHARMACY_CREATED",
    entityType: "PHARMACY",
    entityId: created.id,
    metadata: { slug: created.slug, type: created.type },
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ pharmacy: created }, { status: 201 });
}
