import Link from "next/link";
import { notFound } from "next/navigation";
import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Card, StatusBadge, Button } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { ArrowLeft, Clock, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MedicineDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const { pharmacy, medicines } = await resolvePublicSite();
  const med = medicines.find((m) => m.slug === slug);
  if (!med) notFound();

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <Link href="/medicines">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" /> Back to Medicine Directory
          </Button>
        </Link>

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
                {med.categoryName || "Medicine Information"}
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">{med.name}</h1>
              <p className="mt-1 text-sm text-slate-600">Brand: {med.brandName}</p>
            </div>
            <StatusBadge status={med.availabilityStatus} />
          </div>

          <dl className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <dt className="text-slate-500">Generic Name</dt>
              <dd className="font-medium text-slate-900">{med.genericName}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Manufacturer</dt>
              <dd className="font-medium text-slate-900">{med.manufacturerName || "Not listed"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Dosage Form</dt>
              <dd className="font-medium text-slate-900">{med.dosageForm || "—"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Strength</dt>
              <dd className="font-medium text-slate-900">{med.strength || "—"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Pack Size</dt>
              <dd className="font-medium text-slate-900">{med.packSize || "—"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Publicly Disclosed Quantity</dt>
              <dd className="font-medium text-slate-900">
                {med.publicQuantity !== null ? med.publicQuantity : "Status only"}
              </dd>
            </div>
            {med.composition && (
              <div className="sm:col-span-2">
                <dt className="text-slate-500">Composition</dt>
                <dd className="font-medium text-slate-900">{med.composition}</dd>
              </div>
            )}
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-4 text-xs text-slate-600 border border-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-emerald-700" />
              Last updated: <strong className="text-slate-900">{formatDateTime(med.lastUpdatedAt)}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Private batch & procurement data excluded
            </span>
          </div>
        </Card>
      </div>
    </PublicSiteFrame>
  );
}
