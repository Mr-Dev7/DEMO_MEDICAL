"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button, Card, Badge } from "@/components/ui";
import { Upload, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

interface PreviewResult {
  totalRows: number;
  validCount: number;
  errorCount: number;
  errors: Array<{ rowNumber: number; message: string }>;
}

export default function BulkImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<PreviewResult | null>(null);

  async function runImport(mode: "preview" | "commit") {
    if (!file) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("mode", mode);
      const res = await fetch("/api/admin/inventory/import", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Import failed");
      if (mode === "preview") {
        setPreview(json);
        toast.success(`Validated ${json.totalRows} rows.`);
      } else {
        toast.success(`Imported ${json.importedCount} medicines.`);
        setPreview(null);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bulk Import (CSV / Excel .xlsx)</h1>
        <p className="text-sm text-slate-600">
          Upload a spreadsheet with columns like Name, Brand Name, Generic Name, Category, Quantity, Status, Batch Number, Expiry Date.
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setPreview(null);
            }}
            className="text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
          />
          <Button variant="secondary" disabled={!file || loading} onClick={() => runImport("preview")}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Validate & Preview
          </Button>
        </div>

        {preview && (
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex flex-wrap gap-3">
              <Badge variant="slate">Total Rows: {preview.totalRows}</Badge>
              <Badge variant="emerald">
                <CheckCircle2 className="h-3.5 w-3.5" /> Valid: {preview.validCount}
              </Badge>
              {preview.errorCount > 0 && (
                <Badge variant="red">
                  <AlertTriangle className="h-3.5 w-3.5" /> Errors: {preview.errorCount}
                </Badge>
              )}
            </div>

            {preview.errors.length > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 max-h-60 overflow-y-auto space-y-1.5 text-xs text-red-900">
                <p className="font-semibold">Validation Error Report:</p>
                {preview.errors.map((e, idx) => (
                  <p key={idx}>Row {e.rowNumber}: {e.message}</p>
                ))}
              </div>
            )}

            <Button disabled={preview.validCount === 0 || loading} onClick={() => runImport("commit")}>
              Commit {preview.validCount} Valid Rows
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
