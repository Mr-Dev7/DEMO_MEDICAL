import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function PrivacyPolicyPage() {
  const { pharmacy } = await resolvePublicSite();

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Privacy Policy</h1>
        <Card className="p-6 sm:p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
          <p>
            This public pharmacy portal operated on PharmaWeb (by Velanture) is designed as an informational transparency website. We do not collect patient prescriptions, payment card details, or personal health records through this public interface.
          </p>
          <h2 className="font-semibold text-base text-slate-900 pt-2">Publicly Disclosed Information</h2>
          <p>
            Only fields explicitly marked for public disclosure by the pharmacy administrator — such as pharmacy name, address, licence summary, registered pharmacist credentials, and medicine availability status — are shown on public pages. Private internal inventory fields including batch numbers, expiry dates, and procurement costs are never exposed publicly.
          </p>
          <h2 className="font-semibold text-base text-slate-900 pt-2">Administrator Sessions & Cookies</h2>
          <p>
            Authorized pharmacy administrators and Velanture operators use strictly necessary `HttpOnly`, `SameSite=Lax` session cookies for secure authentication. We do not run third-party advertising trackers on this portal.
          </p>
        </Card>
      </div>
    </PublicSiteFrame>
  );
}
