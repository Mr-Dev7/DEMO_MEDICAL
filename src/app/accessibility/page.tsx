import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function AccessibilityPage() {
  const { pharmacy } = await resolvePublicSite();

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Accessibility Statement</h1>
        <Card className="p-6 sm:p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
          <p>
            PharmaWeb is built to be usable across mobile, tablet, and desktop devices with clear contrast ratios, semantic HTML landmarks, labeled form controls, keyboard focus indicators, and support for reduced-motion preferences (`prefers-reduced-motion`).
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Decorative 3D visuals automatically degrade to static accessible SVG imagery when reduced motion is enabled or WebGL is unavailable.</li>
            <li>English and Hindi language switching is provided for core public navigation and labels.</li>
            <li>Responsive layouts are tested from 320px compact mobile screens through 1920px desktop monitors.</li>
          </ul>
          <p>
            If you encounter any accessibility barrier while viewing {pharmacy.name}&apos;s information, please reach out using the contact details listed on our Contact page.
          </p>
        </Card>
      </div>
    </PublicSiteFrame>
  );
}
