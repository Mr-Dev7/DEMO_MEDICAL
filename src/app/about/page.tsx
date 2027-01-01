import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Card } from "@/components/ui";
import { ShieldCheck, Info, FileBadge2, Eye } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { pharmacy } = await resolvePublicSite();
  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">About {pharmacy.name}</h1>
          <p className="mt-2 text-slate-600">{pharmacy.tagline}</p>
        </div>

        <Card className="p-6 space-y-4">
          <p className="text-sm leading-relaxed text-slate-700">{pharmacy.description}</p>
          <div className="grid gap-4 sm:grid-cols-3 pt-2">
            <div className="rounded-lg bg-emerald-50 p-4 border border-emerald-100">
              <ShieldCheck className="h-5 w-5 text-emerald-700 mb-2" />
              <h3 className="font-semibold text-sm text-slate-900">Transparent Identity</h3>
              <p className="mt-1 text-xs text-slate-600">Drug licence and pharmacist details published clearly.</p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-4 border border-emerald-100">
              <Eye className="h-5 w-5 text-emerald-700 mb-2" />
              <h3 className="font-semibold text-sm text-slate-900">Public Stock Info</h3>
              <p className="mt-1 text-xs text-slate-600">Regularly published medicine availability without private data leaks.</p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-4 border border-emerald-100">
              <FileBadge2 className="h-5 w-5 text-emerald-700 mb-2" />
              <h3 className="font-semibold text-sm text-slate-900">Informational Only</h3>
              <p className="mt-1 text-xs text-slate-600">No online ordering, checkout, or prescription upload.</p>
            </div>
          </div>
        </Card>

        <Card className="p-5 bg-amber-50/70 border-amber-200 flex gap-3 items-start">
          <Info className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-900 leading-relaxed">
            PharmaWeb (by Velanture) is an informational pharmacy website and management platform. It does not claim government approval or certification. Store owners must verify applicable state and central regulations before relying on published disclosures.
          </p>
        </Card>
      </div>
    </PublicSiteFrame>
  );
}
