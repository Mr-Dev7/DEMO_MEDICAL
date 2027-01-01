import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Card, Badge } from "@/components/ui";
import { formatDate, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PriceListPage() {
  const { pharmacy, priceDisclosures } = await resolvePublicSite();

  return (
    <PublicSiteFrame pharmacy={pharmacy}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              PTR / PTC Price Disclosure List
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Conditional module intended for eligible hospital pharmacies. Not assumed mandatory for every standalone retail store.
            </p>
          </div>
          <Badge variant={pharmacy.priceDisclosureEnabled ? "emerald" : "slate"}>
            {pharmacy.priceDisclosureEnabled ? "Module Enabled" : "Not Enabled for This Store"}
          </Badge>
        </div>

        {!pharmacy.priceDisclosureEnabled ? (
          <Card className="p-8 text-center">
            <p className="font-medium text-slate-900">Price disclosure module is not active for {pharmacy.name}.</p>
            <p className="mt-1 text-sm text-slate-600">
              Hospital pharmacies may enable PTR/PTC public price lists from the Pharmacy Admin Dashboard.
            </p>
          </Card>
        ) : priceDisclosures.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="font-medium text-slate-900">No public price disclosures published yet.</p>
          </Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Brand</th>
                  <th className="px-4 py-3">Generic Name</th>
                  <th className="px-4 py-3">Manufacturer</th>
                  <th className="px-4 py-3">Pack</th>
                  <th className="px-4 py-3 text-right">PTR</th>
                  <th className="px-4 py-3 text-right">PTC</th>
                  <th className="px-4 py-3">Effective Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {priceDisclosures.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{d.brandName}</td>
                    <td className="px-4 py-3 text-slate-700">{d.genericName}</td>
                    <td className="px-4 py-3 text-slate-600">{d.manufacturerName}</td>
                    <td className="px-4 py-3 text-slate-600">{d.packSize || d.strength || "—"}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatINR(d.ptr)}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-800">{formatINR(d.ptc)}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDate(d.effectiveDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </PublicSiteFrame>
  );
}
