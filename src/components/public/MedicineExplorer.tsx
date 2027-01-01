"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Clock,
  SlidersHorizontal,
  X,
  Building2,
  ArrowRight,
  Package,
  RotateCcw,
} from "lucide-react";
import { Input, Select, StatusBadge, Button, Card, Badge } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { getMedicineImage, MEDICINE_FALLBACK_IMAGE } from "@/lib/medicine-images";

export interface ExplorerMedicine {
  id: string;
  slug: string;
  name: string;
  brandName: string;
  genericName: string;
  composition?: string | null;
  categoryName: string | null;
  manufacturerName?: string | null;
  dosageForm: string | null;
  strength: string | null;
  packSize: string | null;
  availabilityStatus: string;
  publicQuantity: number | null;
  lastUpdatedAt: string;
}

function MedicineImage({
  categoryName,
  dosageForm,
  availabilityStatus,
  alt,
}: {
  categoryName: string | null;
  dosageForm: string | null;
  availabilityStatus: string;
  alt: string;
}) {
  const [src, setSrc] = useState(() => getMedicineImage(categoryName, dosageForm));
  return (
    <div className="relative aspect-square w-full overflow-hidden bg-[#F3F8FA] border-b border-[#DCE7EE]">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => {
          if (src !== MEDICINE_FALLBACK_IMAGE) setSrc(MEDICINE_FALLBACK_IMAGE);
        }}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 scale-[0.82] sm:scale-95 origin-top-left">
        <StatusBadge status={availabilityStatus} />
      </div>
      <span className="absolute bottom-1.5 left-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-medium text-[#64748B] backdrop-blur-xs border border-[#DCE7EE]">
        Illustrative
      </span>
    </div>
  );
}

export function MedicineExplorer({
  initialItems,
  categories,
}: {
  initialItems: ExplorerMedicine[];
  categories: string[];
}) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [manufacturer, setManufacturer] = useState("");
  const [availability, setAvailability] = useState(searchParams.get("availability") || "");
  const [sortBy, setSortBy] = useState<"name-asc" | "name-desc" | "updated">("name-asc");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 9;

  const manufacturers = useMemo(
    () =>
      Array.from(
        new Set(initialItems.map((i) => i.manufacturerName).filter(Boolean) as string[]),
      ).sort(),
    [initialItems],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialItems.filter((item) => {
      if (category && (item.categoryName || "").toLowerCase() !== category.toLowerCase()) return false;
      if (manufacturer && item.manufacturerName !== manufacturer) return false;
      if (availability && item.availabilityStatus !== availability) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.genericName.toLowerCase().includes(q) ||
        item.brandName.toLowerCase().includes(q) ||
        (item.composition || "").toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name-desc") return b.name.localeCompare(a.name);
      if (sortBy === "updated") return b.lastUpdatedAt.localeCompare(a.lastUpdatedAt);
      return a.name.localeCompare(b.name);
    });
  }, [initialItems, query, category, manufacturer, availability, sortBy]);

  const activeFilterCount = [category, manufacturer, availability].filter(Boolean).length;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function resetFilters() {
    setQuery("");
    setCategory("");
    setManufacturer("");
    setAvailability("");
    setSortBy("name-asc");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Category quick chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => { setCategory(""); setPage(1); }}
          className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            !category
              ? "bg-[#102A43] text-white"
              : "bg-white text-[#64748B] border border-[#DCE7EE] hover:border-[#087E8B] hover:text-[#087E8B]"
          }`}
        >
          All Categories ({initialItems.length})
        </button>
        {categories.map((cat) => {
          const active = category.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              onClick={() => { setCategory(active ? "" : cat); setPage(1); }}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-[#087E8B] text-white shadow-xs"
                  : "bg-white text-[#102A43] border border-[#DCE7EE] hover:bg-[#E6F7F2] hover:border-[#087E8B]/40"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Search & Controls Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <Input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search medicine name, generic composition, or brand..."
              className="pl-10"
              aria-label="Search medicines"
            />
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 h-10"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal className="h-4 w-4 text-[#087E8B]" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </Button>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "name-asc" | "name-desc" | "updated")}
              className="flex-1 h-10 text-xs"
              aria-label="Sort medicines"
            >
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
              <option value="updated">Recently Updated</option>
            </Select>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <Select
              value={manufacturer}
              onChange={(e) => { setManufacturer(e.target.value); setPage(1); }}
              className="w-48"
              aria-label="Filter by manufacturer"
            >
              <option value="">All Manufacturers</option>
              {manufacturers.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </Select>
            <Select
              value={availability}
              onChange={(e) => { setAvailability(e.target.value); setPage(1); }}
              className="w-40"
              aria-label="Filter by availability"
            >
              <option value="">All Statuses</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
              <option value="ON_ORDER">On Order</option>
            </Select>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "name-asc" | "name-desc" | "updated")}
              className="w-40"
              aria-label="Sort medicines"
            >
              <option value="name-asc">Sort: Name A–Z</option>
              <option value="name-desc">Sort: Name Z–A</option>
              <option value="updated">Sort: Updated</option>
            </Select>
            <div className="flex rounded-xl border border-[#DCE7EE] bg-[#F3F8FA] p-1">
              <button
                onClick={() => setView("grid")}
                className={`rounded-lg p-1.5 transition-colors cursor-pointer ${view === "grid" ? "bg-white text-[#087E8B] shadow-xs" : "text-[#64748B]"}`}
                aria-label="Card view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView("table")}
                className={`rounded-lg p-1.5 transition-colors cursor-pointer ${view === "table" ? "bg-white text-[#087E8B] shadow-xs" : "text-[#64748B]"}`}
                aria-label="Table view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden" role="dialog" aria-modal="true" aria-label="Filter Medicines">
          <div className="fixed inset-0 bg-[#102A43]/55 backdrop-blur-[2px]" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 flex max-h-[82dvh] w-full flex-col rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300" />
            <div className="flex items-center justify-between border-b border-[#DCE7EE] pb-3">
              <h3 className="font-bold text-[#102A43]">Filter Medicines</h3>
              <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters" className="rounded-lg p-1.5 hover:bg-[#F3F8FA]">
                <X className="h-5 w-5 text-[#102A43]" />
              </button>
            </div>
            <div className="flex-1 space-y-4 py-5 overflow-y-auto">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#102A43]">Category</label>
                <Select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
                  <option value="">All Categories</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#102A43]">Manufacturer</label>
                <Select value={manufacturer} onChange={(e) => { setManufacturer(e.target.value); setPage(1); }}>
                  <option value="">All Manufacturers</option>
                  {manufacturers.map((m) => <option key={m} value={m}>{m}</option>)}
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#102A43]">Availability</label>
                <Select value={availability} onChange={(e) => { setAvailability(e.target.value); setPage(1); }}>
                  <option value="">All Statuses</option>
                  <option value="IN_STOCK">In Stock</option>
                  <option value="LOW_STOCK">Low Stock</option>
                  <option value="OUT_OF_STOCK">Out of Stock</option>
                  <option value="ON_ORDER">On Order</option>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-[#DCE7EE] pt-4">
              <Button variant="outline" onClick={resetFilters}>Clear All</Button>
              <Button onClick={() => setMobileFiltersOpen(false)}>Apply ({filtered.length})</Button>
            </div>
          </div>
        </div>
      )}

      {/* Results summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#64748B]">
        <p>
          Showing <span className="font-bold text-[#102A43]">{filtered.length}</span> publicly disclosed medicine records
          {category ? (
            <> in <span className="font-semibold text-[#087E8B]">{category}</span></>
          ) : null}.
        </p>
        {(activeFilterCount > 0 || query) && (
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#087E8B] hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset filters
          </button>
        )}
      </div>

      {/* Results Grid / Table */}
      {paginated.length === 0 ? (
        <Card className="p-12 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F7F2] text-[#087E8B]">
            <Package className="h-6 w-6" />
          </div>
          <p className="text-base font-bold text-[#102A43]">No medicines match your current filters.</p>
          <p className="text-sm text-[#64748B]">Try searching by generic name or resetting category filters.</p>
          <Button variant="secondary" size="sm" onClick={resetFilters}>Clear Filters</Button>
        </Card>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {paginated.map((med) => (
            <Link key={med.id} href={`/medicines/${med.slug}`} className="group block min-w-0">
              <Card className="h-full overflow-hidden flex flex-col rounded-xl sm:rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-[#087E8B]/50 hover:shadow-[0_12px_28px_rgba(8,126,139,0.12)]">
                <MedicineImage
                  categoryName={med.categoryName}
                  dosageForm={med.dosageForm}
                  availabilityStatus={med.availabilityStatus}
                  alt={`Illustrative photograph representing ${med.categoryName || "medicine"} category`}
                />
                <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 min-w-0">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-[12px] sm:text-sm font-bold text-[#102A43] group-hover:text-[#087E8B] transition-colors leading-snug line-clamp-2">
                      {med.name}
                    </h3>
                    <p className="text-[11px] text-[#64748B] line-clamp-2 leading-tight">
                      {med.genericName}
                    </p>
                    {(med.strength || med.packSize) && (
                      <p className="text-[10px] sm:text-[11px] font-semibold text-[#087E8B] truncate">
                        {[med.strength, med.packSize].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    {med.manufacturerName && (
                      <p className="hidden sm:flex items-center gap-1 text-[10px] text-[#64748B] truncate pt-0.5">
                        <Building2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">{med.manufacturerName}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-[#DCE7EE]">
                    <div className="hidden sm:flex items-center gap-1 text-[10px] text-[#64748B]">
                      <Clock className="h-3 w-3 text-[#087E8B] shrink-0" />
                      <span className="truncate">{formatDateTime(med.lastUpdatedAt)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-1 rounded-lg bg-[#E6F7F2]/70 px-2.5 py-1.5 text-[11px] font-bold text-[#087E8B] group-hover:bg-[#087E8B] group-hover:text-white transition-colors">
                      <span>View Details</span>
                      <ArrowRight className="h-3 w-3 shrink-0" />
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[720px]">
            <thead className="border-b border-[#DCE7EE] bg-[#F3F8FA] text-xs font-bold uppercase tracking-wide text-[#102A43]">
              <tr>
                <th className="px-4 py-3.5">Medicine</th>
                <th className="px-4 py-3.5">Generic</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Strength / Pack</th>
                <th className="px-4 py-3.5">Availability</th>
                <th className="px-4 py-3.5">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE7EE]">
              {paginated.map((med) => (
                <tr key={med.id} className="hover:bg-[#F3F8FA]/60 transition-colors">
                  <td className="px-4 py-3.5">
                    <Link href={`/medicines/${med.slug}`} className="font-semibold text-[#087E8B] hover:underline">
                      {med.name}
                    </Link>
                    <p className="text-xs text-[#64748B]">{med.brandName}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[#102A43]">{med.genericName}</td>
                  <td className="px-4 py-3.5"><Badge variant="teal">{med.categoryName || "General"}</Badge></td>
                  <td className="px-4 py-3.5 text-xs text-[#64748B]">{[med.strength, med.packSize].filter(Boolean).join(" · ") || "—"}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={med.availabilityStatus} /></td>
                  <td className="px-4 py-3.5 text-xs text-[#64748B]">{formatDateTime(med.lastUpdatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <p className="text-xs text-[#64748B]">
            Showing page <strong className="text-[#102A43]">{currentPage}</strong> of <strong className="text-[#102A43]">{totalPages}</strong>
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

      <p className="text-[11px] text-[#64748B] text-center pt-2">
        Photographs shown on demo medicine cards are illustrative category images and do not verify specific brands or stock counts. Private batch numbers and procurement data are never disclosed publicly.
      </p>
    </div>
  );
}
