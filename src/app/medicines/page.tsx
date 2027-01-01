import { Suspense } from "react";
import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { MedicineExplorer } from "@/components/public/MedicineExplorer";
import { formatDateTime } from "@/lib/utils";
import { Clock, ShieldCheck, Pill } from "lucide-react";
import { Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function MedicinesPage() {
  const { pharmacy, medicines, categories } = await resolvePublicSite();

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <section className="border-b border-[#DCE7EE] bg-gradient-to-br from-white via-[#F3F8FA] to-[#E6F7F2]/60">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-3 max-w-2xl">
              <Badge variant="teal">
                <Pill className="h-3.5 w-3.5" /> Public Medicine Catalogue
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#102A43]">
                Medicine Stock Directory
              </h1>
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                Search publicly disclosed stock availability by medicine name, generic composition, brand, category, or manufacturer. Informational directory only — no online purchasing.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 text-xs">
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7EE] bg-white px-3.5 py-2.5 text-[#102A43] shadow-xs">
                <Clock className="h-4 w-4 text-[#087E8B]" />
                <span>Last Published: <strong>{formatDateTime(pharmacy.lastPublishedAt)}</strong></span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#b7e4d6] bg-[#E6F7F2] px-3.5 py-2.5 text-[#066570] font-semibold">
                <ShieldCheck className="h-4 w-4 text-[#059669]" />
                <span>{medicines.length} Listed Items</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="py-12 text-center text-sm text-[#64748B]">Loading medicine catalogue...</div>}>
          <MedicineExplorer initialItems={medicines} categories={categories} />
        </Suspense>
      </div>
    </PublicSiteFrame>
  );
}
