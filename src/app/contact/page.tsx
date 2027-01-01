import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Card } from "@/components/ui";
import { MapPin, Phone, Mail, Clock, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const { pharmacy } = await resolvePublicSite();

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Contact {pharmacy.name}</h1>
          <p className="mt-1 text-sm text-slate-600">Visit our store or call to confirm medicine availability directly.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-4">
            <h2 className="font-semibold text-slate-900">Store Information</h2>
            <p className="flex items-start gap-2.5 text-sm text-slate-700">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-emerald-700" />
              <span>{pharmacy.address}</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-slate-700">
              <Phone className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>{pharmacy.phone}</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-slate-700">
              <Mail className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>{pharmacy.email}</span>
            </p>
            <p className="flex items-start gap-2.5 text-sm text-slate-700">
              <Clock className="h-4 w-4 mt-0.5 shrink-0 text-emerald-700" />
              <span>{pharmacy.openingHours}</span>
            </p>
            {pharmacy.mapUrl && (
              <a
                href={pharmacy.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline pt-2"
              >
                Get Directions on Google Maps <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </Card>

          <Card className="p-6 bg-emerald-50/60 border-emerald-200 space-y-3">
            <h2 className="font-semibold text-slate-900">In-Person Dispensing Notice</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              This website is an informational compliance portal only. Please do not submit prescriptions, medical records, or payment information online. All prescription medicines are dispensed in person at the pharmacy counter under supervision of our registered pharmacist.
            </p>
          </Card>
        </div>
      </div>
    </PublicSiteFrame>
  );
}
