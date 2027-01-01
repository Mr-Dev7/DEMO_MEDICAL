import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { inventoryUpdateSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireTenantSession(request, { permission: "inventory.read" });
  if ("error" in guard) return guard.error;
  const { id } = await context.params;

  if (isDemoDataMode()) {
    const item = getDemoState().inventory.find((i) => i.id === id && i.pharmacyId === guard.pharmacyId);
    if (!item) return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });
    return NextResponse.json({ mode: "demo", item });
  }

  const item = await prisma.inventoryItem.findFirst({ where: { id, pharmacyId: guard.pharmacyId }, include: { medicine: { include: { category: true, manufacturer: true } } } });
  if (!item) return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireTenantSession(request, { permission: "inventory.write" });
  if ("error" in guard) return guard.error;
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = inventoryUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  const d = parsed.data;

  if (isDemoDataMode()) {
    const state = getDemoState();
    const item = state.inventory.find((i) => i.id === id && i.pharmacyId === guard.pharmacyId);
    if (!item) return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });
    Object.assign(item, {
      ...(d.name ? { name: d.name } : {}),
      ...(d.brandName ? { brandName: d.brandName } : {}),
      ...(d.genericName ? { genericName: d.genericName } : {}),
      ...(d.internalQuantity !== undefined ? { internalQuantity: d.internalQuantity } : {}),
      ...(d.lowStockThreshold !== undefined ? { lowStockThreshold: d.lowStockThreshold } : {}),
      ...(d.availabilityStatus !== undefined ? { availabilityStatus: d.availabilityStatus } : {}),
      ...(d.publicQuantity !== undefined ? { publicQuantity: d.publicQuantity } : {}),
      ...(d.isPublicVisible !== undefined ? { isPublicVisible: d.isPublicVisible } : {}),
      ...(d.batchNumber !== undefined ? { batchNumber: d.batchNumber || null } : {}),
      lastUpdatedAt: new Date().toISOString(),
    });
    saveDemoState(state);
    appendDemoAudit({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "INVENTORY_UPDATED", entityType: "INVENTORY_ITEM", entityId: item.id, ipAddress: await getClientIp() });
    return NextResponse.json({ mode: "demo", item });
  }

  const existing = await prisma.inventoryItem.findFirst({ where: { id, pharmacyId: guard.pharmacyId } });
  if (!existing) return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });
  const updated = await prisma.inventoryItem.update({
    where: { id: existing.id },
    data: { ...(d.internalQuantity !== undefined ? { internalQuantity: d.internalQuantity } : {}), ...(d.availabilityStatus !== undefined ? { availabilityStatus: d.availabilityStatus } : {}), ...(d.isPublicVisible !== undefined ? { isPublicVisible: d.isPublicVisible } : {}), lastUpdatedAt: new Date() },
    include: { medicine: true },
  });
  await writeAuditLog({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "INVENTORY_UPDATED", entityType: "INVENTORY_ITEM", entityId: updated.id, ipAddress: await getClientIp() });
  return NextResponse.json({ item: updated });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireTenantSession(request, { permission: "inventory.write" });
  if ("error" in guard) return guard.error;
  const { id } = await context.params;

  if (isDemoDataMode()) {
    const state = getDemoState();
    const item = state.inventory.find((i) => i.id === id && i.pharmacyId === guard.pharmacyId);
    if (!item) return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });
    item.isArchived = true;
    saveDemoState(state);
    appendDemoAudit({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "INVENTORY_ARCHIVED", entityType: "INVENTORY_ITEM", entityId: item.id, ipAddress: await getClientIp() });
    return NextResponse.json({ success: true, mode: "demo" });
  }

  const existing = await prisma.inventoryItem.findFirst({ where: { id, pharmacyId: guard.pharmacyId } });
  if (!existing) return NextResponse.json({ error: "Inventory item not found." }, { status: 404 });
  await prisma.medicine.update({ where: { id: existing.medicineId }, data: { isArchived: true } });
  await writeAuditLog({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "INVENTORY_ARCHIVED", entityType: "INVENTORY_ITEM", entityId: existing.id, ipAddress: await getClientIp() });
  return NextResponse.json({ success: true });
}
