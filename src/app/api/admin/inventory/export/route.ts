import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { sanitizeCsvCell } from "@/lib/utils";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request, { permission: "inventory.read" });
  if ("error" in guard) return guard.error;

  const headers = [
    "Name", "Brand Name", "Generic Name", "Category", "Manufacturer", "Dosage Form",
    "Strength", "Pack Size", "Batch Number", "Expiry Date", "Internal Quantity",
    "Low Stock Threshold", "Purchase Cost", "MRP", "Availability Status",
    "Public Quantity", "Public Visible", "Last Updated",
  ];

  if (isDemoDataMode()) {
    const items = getDemoState().inventory.filter((i) => i.pharmacyId === guard.pharmacyId && !i.isArchived);
    const rows = items.map((i) =>
      [i.name, i.brandName, i.genericName, i.categoryName ?? "", i.manufacturerName ?? "", i.dosageForm ?? "",
       i.strength ?? "", i.packSize ?? "", i.batchNumber ?? "", i.expiryDate ? i.expiryDate.slice(0, 10) : "",
       i.internalQuantity, i.lowStockThreshold, i.purchaseCost ?? "", i.mrp ?? "", i.availabilityStatus,
       i.publicQuantity ?? "", i.isPublicVisible ? "true" : "false", i.lastUpdatedAt].map(sanitizeCsvCell).join(","),
    );
    return new NextResponse([headers.join(","), ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="pharmaweb-inventory-export.csv"`,
      },
    });
  }

  const items = await prisma.inventoryItem.findMany({
    where: { pharmacyId: guard.pharmacyId, medicine: { isArchived: false } },
    include: { medicine: { include: { category: true, manufacturer: true } } },
    orderBy: { medicine: { name: "asc" } },
  });
  const rows = items.map((item) =>
    [item.medicine.name, item.medicine.brandName, item.medicine.genericName, item.medicine.category?.name ?? "",
     item.medicine.manufacturer?.name ?? "", item.medicine.dosageForm ?? "", item.medicine.strength ?? "",
     item.medicine.packSize ?? "", item.batchNumber ?? "", item.expiryDate ? item.expiryDate.toISOString().slice(0, 10) : "",
     item.internalQuantity, item.lowStockThreshold, item.purchaseCost?.toString() ?? "", item.mrp?.toString() ?? "",
     item.availabilityStatus, item.publicQuantity ?? "", item.isPublicVisible ? "true" : "false",
     item.lastUpdatedAt.toISOString()].map(sanitizeCsvCell).join(","),
  );
  return new NextResponse([headers.join(","), ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pharmaweb-inventory-export.csv"`,
    },
  });
}
