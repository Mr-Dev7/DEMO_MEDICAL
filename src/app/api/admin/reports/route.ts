import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { evaluateExpiry } from "@/lib/inventory";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request, { permission: "reports.read" });
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    const items = state.inventory.filter((i) => i.pharmacyId === guard.pharmacyId && !i.isArchived);
    const byCategory = new Map<string, number>();
    for (const i of items) {
      const cat = i.categoryName ?? "Uncategorized";
      byCategory.set(cat, (byCategory.get(cat) ?? 0) + 1);
    }
    return NextResponse.json({
      mode: "demo",
      totalMedicines: items.length,
      categoryBreakdown: Array.from(byCategory.entries()).map(([name, count]) => ({ name, count })),
      expiringSoon: items.filter((i) => { const e = evaluateExpiry(i.expiryDate); return e.isExpired || e.isExpiringSoon; }).map((i) => ({ id: i.id, name: i.name, batchNumber: i.batchNumber, expiryDate: i.expiryDate, internalQuantity: i.internalQuantity })),
      lowStock: items.filter((i) => i.availabilityStatus === "LOW_STOCK" || i.availabilityStatus === "OUT_OF_STOCK").map((i) => ({ id: i.id, name: i.name, internalQuantity: i.internalQuantity, lowStockThreshold: i.lowStockThreshold, availabilityStatus: i.availabilityStatus })),
      publications: state.publications.filter((p) => p.pharmacyId === guard.pharmacyId).slice(0, 12),
    });
  }

  const [items, publications] = await Promise.all([
    prisma.inventoryItem.findMany({ where: { pharmacyId: guard.pharmacyId, medicine: { isArchived: false } }, include: { medicine: { include: { category: true } } } }),
    prisma.stockPublication.findMany({ where: { pharmacyId: guard.pharmacyId }, orderBy: { publishedAt: "desc" }, take: 12 }),
  ]);
  const byCategory = new Map<string, number>();
  for (const i of items) { const cat = i.medicine.category?.name ?? "Uncategorized"; byCategory.set(cat, (byCategory.get(cat) ?? 0) + 1); }
  return NextResponse.json({
    totalMedicines: items.length,
    categoryBreakdown: Array.from(byCategory.entries()).map(([name, count]) => ({ name, count })),
    expiringSoon: items.filter((i) => { const e = evaluateExpiry(i.expiryDate); return e.isExpired || e.isExpiringSoon; }).map((i) => ({ id: i.id, name: i.medicine.name, batchNumber: i.batchNumber, expiryDate: i.expiryDate, internalQuantity: i.internalQuantity })),
    lowStock: items.filter((i) => i.availabilityStatus === "LOW_STOCK" || i.availabilityStatus === "OUT_OF_STOCK").map((i) => ({ id: i.id, name: i.medicine.name, internalQuantity: i.internalQuantity, lowStockThreshold: i.lowStockThreshold, availabilityStatus: i.availabilityStatus })),
    publications,
  });
}
