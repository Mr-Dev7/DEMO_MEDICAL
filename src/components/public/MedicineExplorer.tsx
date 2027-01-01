"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, LayoutGrid, List, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { Input, Select, StatusBadge, Button, Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export interface ExplorerMedicine {
  id: string;
  slug: string;
  name: string;
  brandName: string;
  genericName: string;
  categoryName: string | null;
  dosageForm: string | null;
  strength: string | null;
  packSize: string | null;
  availabilityStatus: string;
  publicQuantity: number | null;
  lastUpdatedAt: string;
}

export function MedicineExplorer({
  initialItems,
  categories,
}: {
  initialItems: ExplorerMedicine[];
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [availability, setAvailability] = useState("");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [page, setPage] = useState(1);
  const pageSize = 9;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialItems.filter((item) => {
      if (category && item.categoryName !== category) return false;
      if (availability && item.availabilityStatus !== availability) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.genericName.toLowerCase().includes(q) ||
        item.brandName.toLowerCase().includes(q)
      );
    });
  }, [initialItems, query, category, availability]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by medicine name, generic name, or brand..."
            className="pl-9"
            aria-label="Search medicines"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-44"
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-40"
            aria-label="Filter by availability"
          >
            <option value="">All Statuses</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="ON_ORDER">On Order</option>
          </Select>
          <div className="hidden sm:flex rounded-lg border border-slate-200 p-0.5">
            <button
              onClick={() => setView("grid")}
              className={`rounded-md p-1.5 ${view === "grid" ? "bg-emerald-50 text-emerald-800" : "text-slate-500"}`}
              aria-label="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView("table")}
              className={`rounded-md p-1.5 ${view === "table" ? "bg-emerald-50 text-emerald-800" : "text-slate-500"}`}
              aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <p className="text-sm text-slate-600">
        Showing <span className="font-semibold text-slate-900">{filtered.length}</span> publicly disclosed medicine records. Private procurement and batch numbers are never published.
      </p>

      {paginated.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-base font-medium text-slate-800">No medicines match your search criteria.</p>
          <p className="mt-1 text-sm text-slate-500">Try clearing filters or searching by generic name.</p>
        </Card>
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((med) => (
            <Link key={med.id} href={`/medicines/${med.slug}`} className="group">
              <Card className="h-full p-5 transition-colors hover:border-emerald-300">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-emerald-800 transition-colors">
                      {med.name}
                    </h3>
                    <p className="text-sm text-slate-600">{med.brandName}</p>
                  </div>
                  <StatusBadge status={med.availabilityStatus} />
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Generic: <span className="font-medium text-slate-700">{med.genericName}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                  {med.categoryName && (
                    <span className="rounded bg-slate-100 px-2 py-0.5">{med.categoryName}</span>
                  )}
                  {med.packSize && (
                    <span className="rounded bg-slate-100 px-2 py-0.5">{med.packSize}</span>
                  )}
                </div>
                <div className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Updated {formatDateTime(med.lastUpdatedAt)}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Medicine</th>
                <th className="px-4 py-3">Generic Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Pack Size</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((med) => (
                <tr key={med.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link href={`/medicines/${med.slug}`} className="font-medium text-emerald-800 hover:underline">
                      {med.name}
                    </Link>
                    <p className="text-xs text-slate-500">{med.brandName}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{med.genericName}</td>
                  <td className="px-4 py-3 text-slate-600">{med.categoryName || "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{med.packSize || "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={med.availabilityStatus} /></td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(med.lastUpdatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-600">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
