import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Card, StatusBadge } from "@/components/ui";
import { UserCheck, Award, Building2, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PharmacistPage() {
  const { pharmacy } = await resolvePublicSite();
  const ph = pharmacy.pharmacist;

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Registered Pharmacist</h1>
          <p className="mt-1 text-sm text-slate-600">Details of the pharmacist overseeing safe dispensing at {pharmacy.name}.</p>
        </div>

        <Card className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <img
              src={ph.photoUrl}
              alt={ph.fullName}
              className="h-36 w-36 rounded-2xl border border-slate-200 object-cover bg-emerald-50 shrink-0"
            />
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-bold text-slate-900">{ph.fullName}</h2>
                <StatusBadge status={ph.verificationStatus} />
              </div>
              <p className="text-sm font-medium text-emerald-800">{ph.qualification}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{ph.bio}</p>

              <div className="grid gap-3 sm:grid-cols-2 pt-3 border-t border-slate-100 text-sm">
                <div className="flex items-center gap-2 text-slate-700">
                  <UserCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>Reg No: <strong className="font-mono">{ph.registrationNumber}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Building2 className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>{ph.registrationCouncil}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <MapPin className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>State: {ph.registrationState}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Award className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>{ph.qualification}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </PublicSiteFrame>
  );
}
