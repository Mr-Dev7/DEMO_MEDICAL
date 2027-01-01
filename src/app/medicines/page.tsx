import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { MedicineExplorer } from "@/components/public/MedicineExplorer";
import { formatDateTime } from "@/lib/utils";
import { Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MedicinesPage() {
  const { pharmacy, medicines, categories } = await resolvePublicSite();

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Medicine Stock Directory
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Search by medicine name, generic name, or brand. Informational availability only — no online purchasing.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
            <Clock className="h-3.5 w-3.5 text-emerald-700" />
            Last Published: <strong className="text-slate-900">{formatDateTime(pharmacy.lastPublishedAt)}</strong>
          </div>
        </div>

        <MedicineExplorer initialItems={medicines} categories={categories} />
      </div>
    </PublicSiteFrame>
  );
}
