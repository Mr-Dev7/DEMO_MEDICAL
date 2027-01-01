import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { inventoryCreateSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import type { Prisma, StockAvailabilityStatus } from "@prisma/client";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request, { permission: "inventory.read" });
  if ("error" in guard) return guard.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().slice(0, 100);
  const status = searchParams.get("status")?.trim().toUpperCase();
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const pageSize = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("pageSize") || "20", 10) || 20));
  const includeArchived = searchParams.get("includeArchived") === "true";

  const where: Prisma.InventoryItemWhereInput = {
    pharmacyId: guard.pharmacyId,
    medicine: {
      ...(includeArchived ? {} : { isArchived: false }),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { brandName: { contains: q } },
              { genericName: { contains: q } },
            ],
          }
        : {}),
    },
    ...(status && ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "ON_ORDER"].includes(status)
      ? { availabilityStatus: status as StockAvailabilityStatus }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.inventoryItem.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { lastUpdatedAt: "desc" },
      include: {
        medicine: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
            manufacturer: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.inventoryItem.count({ where }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "inventory.write" });
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = inventoryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const baseSlug = slugify(d.name) || `medicine-${Date.now()}`;

  const created = await prisma.$transaction(async (tx) => {
    let categoryId: string | null = null;
    if (d.categoryName) {
      const catSlug = slugify(d.categoryName);
      const cat = await tx.medicineCategory.upsert({
        where: { slug: catSlug },
        update: {},
        create: { name: d.categoryName, slug: catSlug },
      });
      categoryId = cat.id;
    }

    let manufacturerId: string | null = null;
    if (d.manufacturerName) {
      const mfg = await tx.manufacturer.upsert({
        where: { name: d.manufacturerName },
        update: {},
        create: { name: d.manufacturerName },
      });
      manufacturerId = mfg.id;
    }

    const existingSlug = await tx.medicine.findUnique({
      where: { pharmacyId_slug: { pharmacyId: guard.pharmacyId, slug: baseSlug } },
    });
    const medSlug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const medicine = await tx.medicine.create({
      data: {
        pharmacyId: guard.pharmacyId,
        categoryId,
        manufacturerId,
        slug: medSlug,
        name: d.name,
        brandName: d.brandName,
        genericName: d.genericName,
        composition: d.composition || null,
        dosageForm: d.dosageForm || null,
        strength: d.strength || null,
        packSize: d.packSize || null,
        description: d.description || null,
      },
    });

    return tx.inventoryItem.create({
      data: {
        pharmacyId: guard.pharmacyId,
        medicineId: medicine.id,
        batchNumber: d.batchNumber || null,
        expiryDate: d.expiryDate ? new Date(d.expiryDate) : null,
        internalQuantity: d.internalQuantity,
        lowStockThreshold: d.lowStockThreshold,
        purchaseCost: d.purchaseCost !== undefined && d.purchaseCost !== null ? d.purchaseCost.toFixed(2) : null,
        mrp: d.mrp !== undefined && d.mrp !== null ? d.mrp.toFixed(2) : null,
        availabilityStatus: d.availabilityStatus,
        publicQuantity: d.publicQuantity ?? null,
        isPublicVisible: d.isPublicVisible,
        notes: d.notes || null,
        lastUpdatedAt: new Date(),
      },
      include: { medicine: true },
    });
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "INVENTORY_CREATED",
    entityType: "INVENTORY_ITEM",
    entityId: created.id,
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
