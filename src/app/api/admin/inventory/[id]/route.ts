import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { inventoryUpdateSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireTenantSession(request, { permission: "inventory.read" });
  if ("error" in guard) return guard.error;

  const { id } = await context.params;
  // Strict tenant isolation: always scope lookup by pharmacyId from session
  const item = await prisma.inventoryItem.findFirst({
    where: { id, pharmacyId: guard.pharmacyId },
    include: { medicine: { include: { category: true, manufacturer: true } } },
  });
  if (!item) {
    return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });
  }
  return NextResponse.json({ item });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireTenantSession(request, { permission: "inventory.write" });
  if ("error" in guard) return guard.error;

  const { id } = await context.params;
  const existing = await prisma.inventoryItem.findFirst({
    where: { id, pharmacyId: guard.pharmacyId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = inventoryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const updated = await prisma.$transaction(async (tx) => {
    if (d.name || d.brandName || d.genericName || d.composition || d.dosageForm || d.strength || d.packSize) {
      await tx.medicine.update({
        where: { id: existing.medicineId },
        data: {
          ...(d.name ? { name: d.name } : {}),
          ...(d.brandName ? { brandName: d.brandName } : {}),
          ...(d.genericName ? { genericName: d.genericName } : {}),
          ...(d.composition !== undefined ? { composition: d.composition || null } : {}),
          ...(d.dosageForm !== undefined ? { dosageForm: d.dosageForm || null } : {}),
          ...(d.strength !== undefined ? { strength: d.strength || null } : {}),
          ...(d.packSize !== undefined ? { packSize: d.packSize || null } : {}),
        },
      });
    }

    return tx.inventoryItem.update({
      where: { id: existing.id },
      data: {
        ...(d.batchNumber !== undefined ? { batchNumber: d.batchNumber || null } : {}),
        ...(d.expiryDate !== undefined
          ? { expiryDate: d.expiryDate ? new Date(d.expiryDate) : null }
          : {}),
        ...(d.internalQuantity !== undefined ? { internalQuantity: d.internalQuantity } : {}),
        ...(d.lowStockThreshold !== undefined ? { lowStockThreshold: d.lowStockThreshold } : {}),
        ...(d.purchaseCost !== undefined
          ? { purchaseCost: d.purchaseCost !== null ? d.purchaseCost.toFixed(2) : null }
          : {}),
        ...(d.mrp !== undefined ? { mrp: d.mrp !== null ? d.mrp.toFixed(2) : null } : {}),
        ...(d.availabilityStatus !== undefined ? { availabilityStatus: d.availabilityStatus } : {}),
        ...(d.publicQuantity !== undefined ? { publicQuantity: d.publicQuantity } : {}),
        ...(d.isPublicVisible !== undefined ? { isPublicVisible: d.isPublicVisible } : {}),
        ...(d.notes !== undefined ? { notes: d.notes || null } : {}),
        lastUpdatedAt: new Date(),
      },
      include: { medicine: true },
    });
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "INVENTORY_UPDATED",
    entityType: "INVENTORY_ITEM",
    entityId: updated.id,
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireTenantSession(request, { permission: "inventory.write" });
  if ("error" in guard) return guard.error;

  const { id } = await context.params;
  const existing = await prisma.inventoryItem.findFirst({
    where: { id, pharmacyId: guard.pharmacyId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });
  }

  // Soft-archive the medicine rather than hard deleting historical publication references
  await prisma.medicine.update({
    where: { id: existing.medicineId },
    data: { isArchived: true },
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "INVENTORY_ARCHIVED",
    entityType: "INVENTORY_ITEM",
    entityId: existing.id,
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ success: true });
}
