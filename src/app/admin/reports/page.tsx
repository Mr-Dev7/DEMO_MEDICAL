"use client";

import { useEffect, useState } from "react";
import { Button, Card, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { Printer } from "lucide-react";

interface ReportsPayload {
  totalMedicines: number;
  categoryBreakdown: Array<{ name: string; count: number }>;
  expiringSoon: Array<{ id: string; name: string; batchNumber: string | null; expiryDate: string | null; internalQuantity: number }>;
  lowStock: Array<{ id: string; name: string; internalQuantity: number; lowStockThreshold: number; availabilityStatus: string }>;
}

export default function AdminReportsPage() {
  const [data, setData] = useState<ReportsPayload | null>(null);

  useEffect(() => {
    fetch("/api/admin/reports")
      .then((r) => (r.ok ? r.json() : null))
      .then(setData);
  }, []);

  if (!data) {
    return <Card className="p-8 text-center text-sm text-slate-600">Loading printable reports...</Card>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Alerts</h1>
          <p className="text-sm text-slate-600">Internal low-stock, expiry alerts, and category summary.</p>
        </div>
        <Button size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print Report
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold text-slate-900 mb-3">Low & Out-of-Stock Alerts</h2>
          <div className="space-y-2 text-sm">
            {data.lowStock.length === 0 ? (
              <p className="text-slate-500">All items above threshold.</p>
            ) : (
              data.lowStock.map((i) => (
                <div key={i.id} className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <p className="font-medium text-slate-800">{i.name}</p>
                    <p className="text-xs text-slate-500">Qty: {i.internalQuantity} (Min: {i.lowStockThreshold})</p>
                  </div>
                  <StatusBadge status={i.availabilityStatus} />
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-slate-900 mb-3">Expiry Alerts (≤ 90 Days)</h2>
          <div className="space-y-2 text-sm">
            {data.expiringSoon.length === 0 ? (
              <p className="text-slate-500">No batches expiring within 90 days.</p>
            ) : (
              data.expiringSoon.map((i) => (
                <div key={i.id} className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <p className="font-medium text-slate-800">{i.name}</p>
                    <p className="text-xs font-mono text-slate-500">Batch: {i.batchNumber || "—"} · Qty: {i.internalQuantity}</p>
                  </div>
                  <span className="text-xs font-medium text-amber-800">{formatDate(i.expiryDate)}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
