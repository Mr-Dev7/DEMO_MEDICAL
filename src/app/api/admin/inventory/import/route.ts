import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/api-guard";
import { parseCsvBuffer, parseExcelBuffer } from "@/lib/import-parser";
import { slugify } from "@/lib/utils";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "inventory.write" });
  if ("error" in guard) return guard.error;

  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });

  const file = formData.get("file");
  const mode = formData.get("mode") === "commit" ? "commit" : "preview";
  if (!(file instanceof File)) return NextResponse.json({ error: "CSV or Excel (.xlsx) file is required." }, { status: 400 });
  if (file.size === 0 || file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "File size must be between 1 byte and 5 MB." }, { status: 400 });

  const lowerName = file.name.toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());
  const parsed = lowerName.endsWith(".xlsx")
    ? await parseExcelBuffer(buffer)
    : lowerName.endsWith(".csv")
      ? parseCsvBuffer(buffer)
      : null;

  if (!parsed) return NextResponse.json({ error: "Unsupported file type. Upload .csv or .xlsx only." }, { status: 400 });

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

  if (isDemoDataMode()) {
    const state = getDemoState();
    let importedCount = 0;
    for (const row of parsed.validRows) {
      const slug = slugify(row.name) || `med-${Date.now()}-${importedCount}`;
      const existing = state.inventory.find((i) => i.pharmacyId === guard.pharmacyId && i.slug === slug);
      if (existing) {
        existing.brandName = row.brandName;
        existing.genericName = row.genericName;
        existing.internalQuantity = row.internalQuantity;
        existing.availabilityStatus = row.availabilityStatus;
        existing.isPublicVisible = row.isPublicVisible;
        existing.isArchived = false;
        existing.lastUpdatedAt = new Date().toISOString();
      } else {
        state.inventory.unshift({
          id: crypto.randomUUID(),
          pharmacyId: guard.pharmacyId,
          slug,
          name: row.name,
          brandName: row.brandName,
          genericName: row.genericName,
          composition: row.composition || null,
          categoryName: row.categoryName || "General",
          manufacturerName: row.manufacturerName || null,
          dosageForm: row.dosageForm || null,
          strength: row.strength || null,
          packSize: row.packSize || null,
          batchNumber: row.batchNumber || null,
          expiryDate: row.expiryDate ? new Date(row.expiryDate).toISOString() : null,
          internalQuantity: row.internalQuantity,
          lowStockThreshold: row.lowStockThreshold,
          purchaseCost: row.purchaseCost !== undefined && row.purchaseCost !== null ? row.purchaseCost.toFixed(2) : null,
          mrp: row.mrp !== undefined && row.mrp !== null ? row.mrp.toFixed(2) : null,
          availabilityStatus: row.availabilityStatus,
          publicQuantity: row.publicQuantity ?? null,
          isPublicVisible: row.isPublicVisible,
          isArchived: false,
          notes: row.notes || null,
          lastUpdatedAt: new Date().toISOString(),
        });
      }
      importedCount += 1;
    }
    saveDemoState(state);
    appendDemoAudit({
      pharmacyId: guard.pharmacyId,
      userId: guard.session.userId,
      actorEmail: guard.session.email,
      action: "INVENTORY_BULK_IMPORTED",
      entityType: "INVENTORY_ITEM",
      entityId: null,
      metadata: { importedCount, errorCount: parsed.errors.length, fileName: file.name },
      ipAddress: await getClientIp(),
    });
    return NextResponse.json({ mode: "commit", demo: true, importedCount, errorCount: parsed.errors.length, errors: parsed.errors });
  }

  return NextResponse.json({ error: "Database import requires configured DATABASE_URL." }, { status: 503 });
}
