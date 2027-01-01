import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { evaluateExpiry } from "@/lib/inventory";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request, { permission: "reports.read" });
  if ("error" in guard) return guard.error;

  const [items, publications] = await Promise.all([
    prisma.inventoryItem.findMany({
      where: { pharmacyId: guard.pharmacyId, medicine: { isArchived: false } },
      include: { medicine: { include: { category: true } } },
    }),
    prisma.stockPublication.findMany({
      where: { pharmacyId: guard.pharmacyId },
      orderBy: { publishedAt: "desc" },
      take: 12,
    }),
  ]);

  const byCategory = new Map<string, number>();
  for (const i of items) {
    const cat = i.medicine.category?.name ?? "Uncategorized";
    byCategory.set(cat, (byCategory.get(cat) ?? 0) + 1);
  }

  const expiringSoon = items
    .filter((i) => {
      const exp = evaluateExpiry(i.expiryDate);
      return exp.isExpired || exp.isExpiringSoon;
    })
    .map((i) => ({
      id: i.id,
      name: i.medicine.name,
      batchNumber: i.batchNumber,
      expiryDate: i.expiryDate,
      internalQuantity: i.internalQuantity,
    }));

  const lowStock = items
    .filter((i) => i.availabilityStatus === "LOW_STOCK" || i.availabilityStatus === "OUT_OF_STOCK")
    .map((i) => ({
      id: i.id,
      name: i.medicine.name,
      internalQuantity: i.internalQuantity,
      lowStockThreshold: i.lowStockThreshold,
      availabilityStatus: i.availabilityStatus,
    }));

  return NextResponse.json({
    totalMedicines: items.length,
    categoryBreakdown: Array.from(byCategory.entries()).map(([name, count]) => ({ name, count })),
    expiringSoon,
    lowStock,
    publications,
  });
}
