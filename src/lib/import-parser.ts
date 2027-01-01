import Papa from "papaparse";
import ExcelJS from "exceljs";
import { inventoryCreateSchema } from "./validations";
import type { z } from "zod";

export type ParsedInventoryRow = z.infer<typeof inventoryCreateSchema>;

export interface ImportRowError {
  rowNumber: number;
  message: string;
  raw: Record<string, unknown>;
}

export interface ImportParseResult {
  validRows: ParsedInventoryRow[];
  errors: ImportRowError[];
  totalRows: number;
}

const COLUMN_ALIASES: Record<string, keyof ParsedInventoryRow> = {
  name: "name",
  medicine: "name",
  medicinename: "name",
  brand: "brandName",
  brandname: "brandName",
  generic: "genericName",
  genericname: "genericName",
  composition: "composition",
  category: "categoryName",
  categoryname: "categoryName",
  manufacturer: "manufacturerName",
  manufacturername: "manufacturerName",
  dosageform: "dosageForm",
  form: "dosageForm",
  strength: "strength",
  packsize: "packSize",
  pack: "packSize",
  batch: "batchNumber",
  batchnumber: "batchNumber",
  expiry: "expiryDate",
  expirydate: "expiryDate",
  quantity: "internalQuantity",
  internalquantity: "internalQuantity",
  qty: "internalQuantity",
  lowstockthreshold: "lowStockThreshold",
  purchasecost: "purchaseCost",
  cost: "purchaseCost",
  mrp: "mrp",
  status: "availabilityStatus",
  availabilitystatus: "availabilityStatus",
  availability: "availabilityStatus",
  publicquantity: "publicQuantity",
  ispublicvisible: "isPublicVisible",
  publicvisible: "isPublicVisible",
  visible: "isPublicVisible",
  notes: "notes",
};

function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function normalizeStatus(value: unknown): string {
  const raw = String(value ?? "IN_STOCK")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_");
  if (raw === "AVAILABLE" || raw === "IN_STOCK" || raw === "INSTOCK") return "IN_STOCK";
  if (raw === "LOW" || raw === "LOW_STOCK" || raw === "LIMITED") return "LOW_STOCK";
  if (raw === "OUT" || raw === "OUT_OF_STOCK" || raw === "UNAVAILABLE") return "OUT_OF_STOCK";
  if (raw === "ON_ORDER" || raw === "ORDERED") return "ON_ORDER";
  return raw;
}

function normalizeBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  const s = String(value ?? "true")
    .trim()
    .toLowerCase();
  return !["false", "0", "no", "n", "private", "hidden"].includes(s);
}

export function validateInventoryRows(rawRows: Array<Record<string, unknown>>): ImportParseResult {
  const validRows: ParsedInventoryRow[] = [];
  const errors: ImportRowError[] = [];

  rawRows.forEach((raw, idx) => {
    const rowNumber = idx + 2; // Header is row 1
    const mapped: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(raw)) {
      const target = COLUMN_ALIASES[normalizeHeader(key)];
      if (target) {
        mapped[target] = value;
      }
    }

    if (mapped.availabilityStatus !== undefined) {
      mapped.availabilityStatus = normalizeStatus(mapped.availabilityStatus);
    } else {
      const qty = Number(mapped.internalQuantity ?? 0);
      mapped.availabilityStatus = qty > 10 ? "IN_STOCK" : qty > 0 ? "LOW_STOCK" : "OUT_OF_STOCK";
    }

    mapped.isPublicVisible = normalizeBoolean(mapped.isPublicVisible);

    const parsed = inventoryCreateSchema.safeParse(mapped);
    if (!parsed.success) {
      errors.push({
        rowNumber,
        message: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
        raw,
      });
    } else {
      validRows.push(parsed.data);
    }
  });

  return { validRows, errors, totalRows: rawRows.length };
}

export function parseCsvBuffer(buffer: Buffer): ImportParseResult {
  const text = buffer.toString("utf8").replace(/^\uFEFF/, "");
  const parsed = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });
  return validateInventoryRows(parsed.data);
}

export async function parseExcelBuffer(buffer: Buffer): Promise<ImportParseResult> {
  const workbook = new ExcelJS.Workbook();
  const arrayBuffer = buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ) as ArrayBuffer;
  await workbook.xlsx.load(arrayBuffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) {
    return { validRows: [], errors: [], totalRows: 0 };
  }

  const headers: string[] = [];
  const rawRows: Array<Record<string, unknown>> = [];

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      row.eachCell((cell, colNumber) => {
        headers[colNumber] = String(cell.value ?? "").trim();
      });
      return;
    }
    const obj: Record<string, unknown> = {};
    let hasData = false;
    headers.forEach((header, colNumber) => {
      if (!header) return;
      const cellVal = row.getCell(colNumber).value;
      const value =
        cellVal instanceof Date
          ? cellVal.toISOString().slice(0, 10)
          : cellVal && typeof cellVal === "object" && "text" in cellVal
            ? String((cellVal as { text: unknown }).text)
            : cellVal;
      if (value !== null && value !== undefined && String(value).trim() !== "") {
        hasData = true;
      }
      obj[header] = value ?? undefined;
    });
    if (hasData) rawRows.push(obj);
  });

  return validateInventoryRows(rawRows);
}
