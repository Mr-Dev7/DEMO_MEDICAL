import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { stockPublishSchema } from "@/lib/validations";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "stock.publish" });
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = stockPublishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please confirm accuracy before publishing.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const publicItems = await prisma.inventoryItem.findMany({
    where: {
      pharmacyId: guard.pharmacyId,
      isPublicVisible: true,
      medicine: { isArchived: false },
    },
    include: {
      medicine: {
        include: { category: { select: { name: true } } },
      },
    },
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

    await tx.pharmacy.update({
      where: { id: guard.pharmacyId },
      data: { lastPublishedAt: now },
    });

    return pub;
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "STOCK_PUBLISHED",
    entityType: "STOCK_PUBLICATION",
    entityId: publication.id,
    metadata: { totalItems: publication.totalItems },
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ publication }, { status: 201 });
}
