import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Card, StatusBadge } from "@/components/ui";
import { formatDate, formatDateTime } from "@/lib/utils";
import { ExternalLink, FileBadge2, MapPin, Clock, Phone, Mail } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PharmacyDetailsPage() {
  const { pharmacy } = await resolvePublicSite();

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Pharmacy & Licence Details</h1>
          <p className="mt-1 text-sm text-slate-600">Publicly disclosed identification and drug licence information.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-emerald-800">
              <FileBadge2 className="h-5 w-5" />
              <h2 className="font-semibold text-slate-900">Drug Licence Record</h2>
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Licence Number</dt>
                <dd className="font-mono font-semibold text-slate-900">{pharmacy.licenceNumber}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Licence Type</dt>
                <dd className="font-medium text-slate-800">{pharmacy.licenceType}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Licence Holder</dt>
                <dd className="font-medium text-slate-800">{pharmacy.licenceHolder}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Issuing Authority</dt>
                <dd className="text-right text-slate-800">{pharmacy.licenceAuthority}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Valid Until</dt>
                <dd className="font-medium text-slate-800">{formatDate(pharmacy.licenceValidUntil)}</dd>
              </div>
              <div className="flex justify-between items-center gap-4">
                <dt className="text-slate-500">Status</dt>
                <dd><StatusBadge status={pharmacy.licenceStatus} /></dd>
              </div>
            </dl>
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-emerald-800">
              <MapPin className="h-5 w-5" />
              <h2 className="font-semibold text-slate-900">Store Address & Hours</h2>
            </div>
            <div className="space-y-3 text-sm text-slate-700">
              <p className="leading-relaxed">{pharmacy.address}</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-emerald-700" /> {pharmacy.phone}</p>
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-emerald-700" /> {pharmacy.email}</p>
              <p className="flex items-start gap-2"><Clock className="h-4 w-4 mt-0.5 text-emerald-700" /> {pharmacy.openingHours}</p>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                Last stock publication: <strong className="text-slate-800">{formatDateTime(pharmacy.lastPublishedAt)}</strong>
              </p>
              {pharmacy.mapUrl && (
                <a
                  href={pharmacy.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline pt-1"
                >
                  View on Google Maps <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </Card>
        </div>
      </div>
    </PublicSiteFrame>
  );
}
