import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { parseCsvBuffer, parseExcelBuffer } from "@/lib/import-parser";
import { slugify } from "@/lib/utils";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "inventory.write" });
  if ("error" in guard) return guard.error;

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const mode = formData.get("mode") === "commit" ? "commit" : "preview";
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "CSV or Excel (.xlsx) file is required." }, { status: 400 });
  }

  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "File size must be between 1 byte and 5 MB." }, { status: 400 });
  }

  const lowerName = file.name.toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());
  const parsed = lowerName.endsWith(".xlsx")
    ? await parseExcelBuffer(buffer)
    : lowerName.endsWith(".csv")
      ? parseCsvBuffer(buffer)
      : null;

  if (!parsed) {
    return NextResponse.json(
      { error: "Unsupported file type. Upload .csv or .xlsx only." },
      { status: 400 },
    );
  }

  if (mode === "preview") {
    return NextResponse.json({
      mode: "preview",
      totalRows: parsed.totalRows,
      validCount: parsed.validRows.length,
      errorCount: parsed.errors.length,
      sampleValid: parsed.validRows.slice(0, 10),
      errors: parsed.errors.slice(0, 50),
    });
  }

  let importedCount = 0;
  await prisma.$transaction(async (tx) => {
    for (const row of parsed.validRows) {
      let categoryId: string | null = null;
      if (row.categoryName) {
        const catSlug = slugify(row.categoryName);
        const cat = await tx.medicineCategory.upsert({
          where: { slug: catSlug },
          update: {},
          create: { name: row.categoryName, slug: catSlug },
        });
        categoryId = cat.id;
      }

      let manufacturerId: string | null = null;
      if (row.manufacturerName) {
        const mfg = await tx.manufacturer.upsert({
          where: { name: row.manufacturerName },
          update: {},
          create: { name: row.manufacturerName },
        });
        manufacturerId = mfg.id;
      }

      const medSlug = slugify(row.name) || `med-${Date.now()}-${importedCount}`;
      const medicine = await tx.medicine.upsert({
        where: { pharmacyId_slug: { pharmacyId: guard.pharmacyId, slug: medSlug } },
        update: {
          brandName: row.brandName,
          genericName: row.genericName,
          composition: row.composition || null,
          categoryId,
          manufacturerId,
          dosageForm: row.dosageForm || null,
          strength: row.strength || null,
          packSize: row.packSize || null,
          isArchived: false,
        },
        create: {
          pharmacyId: guard.pharmacyId,
          categoryId,
          manufacturerId,
          slug: medSlug,
          name: row.name,
          brandName: row.brandName,
          genericName: row.genericName,
          composition: row.composition || null,
          dosageForm: row.dosageForm || null,
          strength: row.strength || null,
          packSize: row.packSize || null,
        },
      });

      const existingInv = await tx.inventoryItem.findFirst({
        where: { pharmacyId: guard.pharmacyId, medicineId: medicine.id },
      });

      if (existingInv) {
        await tx.inventoryItem.update({
          where: { id: existingInv.id },
          data: {
            batchNumber: row.batchNumber ?? existingInv.batchNumber,
            expiryDate: row.expiryDate ? new Date(row.expiryDate) : existingInv.expiryDate,
            internalQuantity: row.internalQuantity,
            lowStockThreshold: row.lowStockThreshold,
            purchaseCost: row.purchaseCost !== undefined && row.purchaseCost !== null ? row.purchaseCost.toFixed(2) : existingInv.purchaseCost,
            mrp: row.mrp !== undefined && row.mrp !== null ? row.mrp.toFixed(2) : existingInv.mrp,
            availabilityStatus: row.availabilityStatus,
            publicQuantity: row.publicQuantity ?? existingInv.publicQuantity,
            isPublicVisible: row.isPublicVisible,
            lastUpdatedAt: new Date(),
          },
        });
      } else {
        await tx.inventoryItem.create({
          data: {
            pharmacyId: guard.pharmacyId,
            medicineId: medicine.id,
            batchNumber: row.batchNumber || null,
            expiryDate: row.expiryDate ? new Date(row.expiryDate) : null,
            internalQuantity: row.internalQuantity,
            lowStockThreshold: row.lowStockThreshold,
            purchaseCost: row.purchaseCost !== undefined && row.purchaseCost !== null ? row.purchaseCost.toFixed(2) : null,
            mrp: row.mrp !== undefined && row.mrp !== null ? row.mrp.toFixed(2) : null,
            availabilityStatus: row.availabilityStatus,
            publicQuantity: row.publicQuantity ?? null,
            isPublicVisible: row.isPublicVisible,
          },
        });
      }
      importedCount += 1;
    }
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "INVENTORY_BULK_IMPORTED",
    entityType: "INVENTORY_ITEM",
    metadata: { importedCount, errorCount: parsed.errors.length, fileName: file.name },
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({
    mode: "commit",
    importedCount,
    errorCount: parsed.errors.length,
    errors: parsed.errors,
  });
}
