import Link from "next/link";
import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Card, StatusBadge, Badge } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { generateQrDataUrl } from "@/lib/qr";
import { FileBadge2, UserCheck, MapPin, Clock, ShieldCheck, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TenantPublicPortalPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const { pharmacy, medicines } = await resolvePublicSite(slug);
  const qrDataUrl = await generateQrDataUrl(pharmacy.qrTargetUrl, 200);

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <Card className="p-6 sm:p-8 border-emerald-200 bg-gradient-to-br from-white to-emerald-50/40">
          <div className="flex flex-col md:flex-row justify-between gap-6 items-start">
            <div className="space-y-3 max-w-2xl">
              <Badge variant="emerald">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified Tenant URL: /p/{pharmacy.slug}
              </Badge>
              <h1 className="text-3xl font-bold text-slate-900">{pharmacy.name}</h1>
              <p className="text-sm text-slate-600">{pharmacy.description}</p>
              <div className="flex flex-wrap gap-4 text-xs text-slate-600 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" /> {pharmacy.city}, {pharmacy.state}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-emerald-700" /> Last Published: {formatDateTime(pharmacy.lastPublishedAt)}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-center shrink-0">
              <img src={qrDataUrl} alt={`QR for ${pharmacy.name}`} className="h-28 w-28 mx-auto" />
              <p className="mt-1 text-[10px] font-medium text-slate-600">Scan to view pharmacy info</p>
            </div>
          </div>
        </Card>

        <div className="grid gap-5 md:grid-cols-2">
          <Card className="p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
                <FileBadge2 className="h-4 w-4 text-emerald-700" /> Drug Licence
              </span>
              <StatusBadge status={pharmacy.licenceStatus} />
            </div>
            <p className="font-mono text-sm font-semibold">{pharmacy.licenceNumber}</p>
            <p className="text-xs text-slate-600">Holder: {pharmacy.licenceHolder}</p>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
                <UserCheck className="h-4 w-4 text-emerald-700" /> Registered Pharmacist
              </span>
              <StatusBadge status={pharmacy.pharmacist.verificationStatus} />
            </div>
            <p className="text-sm font-semibold text-slate-900">{pharmacy.pharmacist.fullName}</p>
            <p className="font-mono text-xs text-emerald-700">{pharmacy.pharmacist.registrationNumber}</p>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Published Stock Highlights</h2>
            <Link href="/medicines" className="text-sm font-medium text-emerald-700 hover:underline inline-flex items-center gap-1">
              Full Directory <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {medicines.slice(0, 6).map((m) => (
              <Card key={m.id} className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-sm text-slate-900">{m.name}</p>
                  <p className="truncate text-xs text-slate-500">{m.genericName}</p>
                </div>
                <StatusBadge status={m.availabilityStatus} />
              </Card>
            ))}
          </div>
        </div>
      </div>
    </PublicSiteFrame>
  );
}
