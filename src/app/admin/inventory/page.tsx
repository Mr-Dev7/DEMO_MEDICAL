"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button, Card, Input, Select, StatusBadge } from "@/components/ui";
import { formatDate, formatINR } from "@/lib/utils";
import { Search, PlusCircle, Upload, Download, Archive } from "lucide-react";

interface InventoryRow {
  id: string;
  batchNumber: string | null;
  expiryDate: string | null;
  internalQuantity: number;
  mrp: string | null;
  availabilityStatus: string;
  isPublicVisible: boolean;
  medicine: {
    name: string;
    brandName: string;
    genericName: string;
    packSize: string | null;
    category: { name: string } | null;
  };
}

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryRow[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    const res = await fetch(`/api/admin/inventory?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setItems(json.items || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    fetch(`/api/admin/inventory?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((json) => {
        if (active) setItems(json.items || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status]);

  async function archiveItem(id: string) {
    if (!confirm("Archive this medicine from active inventory and public listings?")) return;
    const res = await fetch(`/api/admin/inventory/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Medicine archived.");
      load();
    } else {
      toast.error("Failed to archive medicine.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Internal Inventory</h1>
          <p className="text-sm text-slate-600">
            Batch numbers, expiry dates, and internal quantities remain strictly private.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const res = await fetch("/api/admin/inventory/export");
              if (!res.ok) {
                toast.error("Export failed. Please sign in again.");
                return;
              }
              const blob = await res.blob();
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = "pharmaweb-inventory-export.csv";
              document.body.appendChild(link);
              link.click();
              link.remove();
              URL.revokeObjectURL(url);
            }}
          >
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          <Link href="/admin/inventory/import">
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4" /> Bulk Import
            </Button>
          </Link>
          <Link href="/admin/inventory/add">
            <Button size="sm">
              <PlusCircle className="h-4 w-4" /> Add Medicine
            </Button>
          </Link>
        </div>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder="Search medicine, brand, or generic name..."
            className="pl-9"
          />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-44">
          <option value="">All Statuses</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="LOW_STOCK">Low Stock</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
          <option value="ON_ORDER">On Order</option>
        </Select>
        <Button variant="secondary" onClick={load}>Search</Button>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Medicine</th>
              <th className="px-4 py-3">Batch (Private)</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3 text-right">MRP</th>
              <th className="px-4 py-3">Public Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading inventory...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No inventory items found.</td></tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{item.medicine.name}</p>
                    <p className="text-xs text-slate-500">{item.medicine.brandName} · {item.medicine.genericName}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.batchNumber || "—"}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{item.expiryDate ? formatDate(item.expiryDate) : "—"}</td>
                  <td className="px-4 py-3 text-right font-semibold">{item.internalQuantity}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{formatINR(item.mrp)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.availabilityStatus} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="sm" onClick={() => archiveItem(item.id)} title="Archive medicine">
                      <Archive className="h-4 w-4 text-slate-500" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
