"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button, Card, Input, Select, StatusBadge } from "@/components/ui";
import { formatDate, formatINR } from "@/lib/utils";
import { getMedicineImage } from "@/lib/medicine-images";
import { Search, PlusCircle, Upload, Download, Archive, Plus } from "lucide-react";

interface InventoryRow {
  id: string;
  batchNumber: string | null;
  expiryDate: string | null;
  internalQuantity: number;
  mrp: string | null;
  availabilityStatus: string;
  isPublicVisible: boolean;
  dosageForm?: string | null;
  strength?: string | null;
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
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#102A43]">Internal Inventory</h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Batch numbers, expiry dates, and internal quantities remain strictly private.
          </p>
        </div>
        <div className="hidden sm:flex flex-wrap gap-2">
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

      {/* Search & Status Filter */}
      <Card className="p-3.5 sm:p-4 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder="Search medicine, brand, or generic name..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="flex-1 sm:w-44">
            <option value="">All Statuses</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="ON_ORDER">On Order</option>
          </Select>
          <Button variant="secondary" onClick={load} className="shrink-0">
            Search
          </Button>
        </div>
      </Card>

      {/* Mobile App-Style Medicine Cards (< 640px) */}
      <div className="sm:hidden space-y-3">
        {loading ? (
          <Card className="p-8 text-center text-sm text-[#64748B]">Loading inventory...</Card>
        ) : items.length === 0 ? (
          <Card className="p-8 text-center text-sm text-[#64748B]">No inventory items found.</Card>
        ) : (
          items.map((item) => (
            <Card key={item.id} className="p-3.5 flex gap-3 items-start">
              <img
                src={getMedicineImage(item.medicine.category?.name, item.dosageForm)}
                alt={item.medicine.name}
                className="h-16 w-16 shrink-0 rounded-xl object-cover border border-[#DCE7EE] bg-[#F3F8FA]"
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-sm text-[#102A43]">{item.medicine.name}</h3>
                    <p className="truncate text-xs text-[#64748B]">{item.medicine.brandName}</p>
                  </div>
                  <button
                    onClick={() => archiveItem(item.id)}
                    aria-label={`Archive ${item.medicine.name}`}
                    className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-600 shrink-0"
                  >
                    <Archive className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <StatusBadge status={item.availabilityStatus} />
                  <span className="text-xs font-bold text-[#102A43]">
                    Qty: {item.internalQuantity}
                  </span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Tablet & Desktop Table (>= 640px) */}
      <Card className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[700px]">
          <thead className="border-b border-[#DCE7EE] bg-[#F3F8FA] text-xs font-bold uppercase tracking-wide text-[#102A43]">
            <tr>
              <th className="px-4 py-3.5">Medicine</th>
              <th className="px-4 py-3.5">Batch (Private)</th>
              <th className="px-4 py-3.5">Expiry</th>
              <th className="px-4 py-3.5 text-right">Qty</th>
              <th className="px-4 py-3.5 text-right">MRP</th>
              <th className="px-4 py-3.5">Public Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE7EE]">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[#64748B]">Loading inventory...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[#64748B]">No inventory items found.</td></tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-[#F3F8FA]/60 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#102A43]">{item.medicine.name}</p>
                    <p className="text-xs text-[#64748B]">{item.medicine.brandName} · {item.medicine.genericName}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#64748B]">{item.batchNumber || "—"}</td>
                  <td className="px-4 py-3.5 text-xs text-[#64748B]">{item.expiryDate ? formatDate(item.expiryDate) : "—"}</td>
                  <td className="px-4 py-3.5 text-right font-bold text-[#102A43]">{item.internalQuantity}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-[#102A43]">{formatINR(item.mrp)}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={item.availabilityStatus} /></td>
                  <td className="px-4 py-3.5 text-right">
                    <Button variant="ghost" size="sm" onClick={() => archiveItem(item.id)} title="Archive medicine">
                      <Archive className="h-4 w-4 text-[#64748B]" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      {/* Mobile Floating Action Button (positioned above bottom nav bar) */}
      <Link
        href="/admin/inventory/add"
        aria-label="Add new medicine"
        className="sm:hidden fixed bottom-20 right-4 z-30 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#087E8B] text-white shadow-[0_8px_24px_rgba(8,126,139,0.38)] active:scale-95 transition-transform"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </div>
  );
}
