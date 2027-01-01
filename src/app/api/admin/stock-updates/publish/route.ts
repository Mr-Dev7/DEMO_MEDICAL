import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { stockPublishSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "stock.publish" });
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = stockPublishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please confirm accuracy before publishing.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  if (isDemoDataMode()) {
    const state = getDemoState();
    const pharmacy = state.pharmacies.find((p) => p.id === guard.pharmacyId);
    if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
    const publicItems = state.inventory.filter((i) => i.pharmacyId === guard.pharmacyId && !i.isArchived && i.isPublicVisible);
    const nowIso = new Date().toISOString();
    const pub = {
      id: crypto.randomUUID(),
      pharmacyId: guard.pharmacyId,
      publishedById: guard.session.userId,
      publishedByName: guard.session.fullName,
      publishedByEmail: guard.session.email,
      status: "PUBLISHED" as const,
      summary: parsed.data.summary || `Published ${publicItems.length} public medicine records.`,
      totalItems: publicItems.length,
      inStockCount: publicItems.filter((i) => i.availabilityStatus === "IN_STOCK").length,
      lowStockCount: publicItems.filter((i) => i.availabilityStatus === "LOW_STOCK").length,
      outStockCount: publicItems.filter((i) => i.availabilityStatus === "OUT_OF_STOCK").length,
      publishedAt: nowIso,
    };
    state.publications.unshift(pub);
    pharmacy.lastPublishedAt = nowIso;
    saveDemoState(state);
    appendDemoAudit({
      pharmacyId: guard.pharmacyId,
      userId: guard.session.userId,
      actorEmail: guard.session.email,
      action: "STOCK_PUBLISHED",
      entityType: "STOCK_PUBLICATION",
      entityId: pub.id,
      metadata: { totalItems: pub.totalItems },
      ipAddress: await getClientIp(),
    });
    return NextResponse.json({ mode: "demo", publication: pub }, { status: 201 });
  }

  const publicItems = await prisma.inventoryItem.findMany({
    where: { pharmacyId: guard.pharmacyId, isPublicVisible: true, medicine: { isArchived: false } },
    include: { medicine: { include: { category: { select: { name: true } } } } },
  });
  const now = new Date();
  const publication = await prisma.$transaction(async (tx) => {
    const pub = await tx.stockPublication.create({
      data: {
        pharmacyId: guard.pharmacyId,
        publishedById: guard.session.userId,
        status: "PUBLISHED",
        summary: parsed.data.summary || `Published ${publicItems.length} public medicine records.`,
        totalItems: publicItems.length,
        inStockCount: publicItems.filter((i) => i.availabilityStatus === "IN_STOCK").length,
        lowStockCount: publicItems.filter((i) => i.availabilityStatus === "LOW_STOCK").length,
        outStockCount: publicItems.filter((i) => i.availabilityStatus === "OUT_OF_STOCK").length,
        publishedAt: now,
        items: {
          create: publicItems.map((i) => ({
            medicineId: i.medicineId,
            medicineName: i.medicine.name,
            brandName: i.medicine.brandName,
            genericName: i.medicine.genericName,
            categoryName: i.medicine.category?.name ?? null,
            dosageForm: i.medicine.dosageForm,
            strength: i.medicine.strength,
            packSize: i.medicine.packSize,
            availabilityStatus: i.availabilityStatus,
            publicQuantity: i.publicQuantity,
          })),
        },
      },
    });
    await tx.pharmacy.update({ where: { id: guard.pharmacyId }, data: { lastPublishedAt: now } });
    return pub;
  });
  await writeAuditLog({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "STOCK_PUBLISHED", entityType: "STOCK_PUBLICATION", entityId: publication.id, metadata: { totalItems: publication.totalItems }, ipAddress: await getClientIp() });
  return NextResponse.json({ publication }, { status: 201 });
}
