import Link from "next/link";
import {
  MapPin,
  FileBadge2,
  UserCheck,
  Search,
  Clock,
  QrCode,
  Phone,
  Mail,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
  Pill,
} from "lucide-react";
import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Hero3DWrapper } from "@/components/public/Hero3DWrapper";
import { Card, Button, StatusBadge, Badge } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { generateQrDataUrl } from "@/lib/qr";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const site = await resolvePublicSite();
  const { pharmacy, medicines, categories } = site;
  const qrDataUrl = await generateQrDataUrl(pharmacy.qrTargetUrl, 220);

  return (
    <PublicSiteFrame
      pharmacy={{
        name: pharmacy.name,
        slug: pharmacy.slug,
        address: pharmacy.address,
        phone: pharmacy.phone,
        email: pharmacy.email,
        openingHours: pharmacy.openingHours,
        licenceNumber: pharmacy.licenceNumber,
        isDemo: pharmacy.isDemo,
        priceDisclosureEnabled: pharmacy.priceDisclosureEnabled,
      }}
    >
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-emerald-100 bg-gradient-to-br from-white via-emerald-50/40 to-teal-50/40">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="emerald" className="py-1 px-3">
              <ShieldCheck className="h-3.5 w-3.5" />
              Public Pharmacy Information Portal
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-tight">
              {pharmacy.name}
            </h1>
            <p className="max-w-2xl text-base text-slate-600 sm:text-lg leading-relaxed">
              {pharmacy.tagline} Inspect verified drug licence records, registered pharmacist credentials, and publicly disclosed medicine stock status.
            </p>

            {/* Quick stock search */}
            <form
              action="/medicines"
              method="GET"
              className="flex flex-col gap-2 sm:flex-row max-w-xl"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="q"
                  type="search"
                  placeholder="Search medicine name, generic name, or brand..."
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <Button type="submit" size="lg">
                Search Stock
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-700" />
                Last Published: <strong className="text-slate-900">{formatDateTime(pharmacy.lastPublishedAt)}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileBadge2 className="h-4 w-4 text-emerald-700" />
                Licence: <strong className="font-mono text-slate-900">{pharmacy.licenceNumber}</strong>
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Hero3DWrapper />
          </div>
        </div>
      </section>

      {/* Core Disclosure Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          <Card className="p-6">
            <div className="flex items-center gap-2.5 text-emerald-800 mb-3">
              <div className="rounded-lg bg-emerald-50 p-2">
                <FileBadge2 className="h-5 w-5" />
              </div>
              <h2 className="font-semibold text-slate-900">Drug Licence Details</h2>
            </div>
            <p className="font-mono text-sm font-semibold text-slate-900">{pharmacy.licenceNumber}</p>
            <p className="mt-1 text-sm text-slate-600">Holder: {pharmacy.licenceHolder}</p>
            <p className="mt-1 text-xs text-slate-500">{pharmacy.licenceType}</p>
            <div className="mt-3 flex items-center justify-between">
              <StatusBadge status={pharmacy.licenceStatus} />
              <Link href="/pharmacy-details" className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1">
                View Details <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2.5 text-emerald-800 mb-3">
              <div className="rounded-lg bg-emerald-50 p-2">
                <UserCheck className="h-5 w-5" />
              </div>
              <h2 className="font-semibold text-slate-900">Registered Pharmacist</h2>
            </div>
            <div className="flex items-center gap-3">
              <img
                src={pharmacy.pharmacist.photoUrl}
                alt={pharmacy.pharmacist.fullName}
                className="h-14 w-14 rounded-lg border border-slate-200 object-cover bg-emerald-50"
              />
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{pharmacy.pharmacist.fullName}</p>
                <p className="text-xs text-slate-600">{pharmacy.pharmacist.qualification}</p>
                <p className="font-mono text-xs text-emerald-700">{pharmacy.pharmacist.registrationNumber}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <StatusBadge status={pharmacy.pharmacist.verificationStatus} />
              <Link href="/pharmacist" className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1">
                Full Profile <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2.5 text-emerald-800 mb-3">
              <div className="rounded-lg bg-emerald-50 p-2">
                <MapPin className="h-5 w-5" />
              </div>
              <h2 className="font-semibold text-slate-900">Address & Hours</h2>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{pharmacy.address}</p>
            <p className="mt-2 text-xs text-slate-500">{pharmacy.openingHours}</p>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">{pharmacy.phone}</span>
              {pharmacy.mapUrl && (
                <a
                  href={pharmacy.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline"
                >
                  Open Map <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </Card>
        </div>
      </section>

      {/* Featured Categories & Sample Stock */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Public Medicine Availability
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Browse categories or search our latest published stock status. No online sales or prescription uploads.
              </p>
            </div>
            <Link href="/medicines">
              <Button variant="outline" size="sm">
                View All Medicines <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/medicines?category=${encodeURIComponent(cat)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <Pill className="h-3 w-3" />
                {cat}
              </Link>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {medicines.slice(0, 6).map((med) => (
              <Link key={med.id} href={`/medicines/${med.slug}`}>
                <Card className="h-full p-4 transition-colors hover:border-emerald-300">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900">{med.name}</h3>
                      <p className="text-xs text-slate-500">{med.genericName}</p>
                    </div>
                    <StatusBadge status={med.availabilityStatus} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span>{med.brandName}</span>
                    <span>{med.packSize || ""}</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & QR Code Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="overflow-hidden border-emerald-200">
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 items-center">
            <div className="space-y-4 lg:col-span-8">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <QrCode className="h-5 w-5" />
                Instant Pharmacy Verification QR
              </div>
              <h2 className="text-2xl font-bold text-slate-900">
                Scan to view store information on any phone
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                This unique QR code permanently resolves to {pharmacy.name}&apos;s public pharmacy portal, ensuring patients always see the latest published pharmacist details, licence validity, and medicine availability.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">
                  <Phone className="h-3.5 w-3.5 text-emerald-700" />
                  {pharmacy.phone}
                </div>
                <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">
                  <Mail className="h-3.5 w-3.5 text-emerald-700" />
                  {pharmacy.email}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-center lg:col-span-4">
              <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${pharmacy.name}`}
                  className="h-44 w-44"
                />
              </div>
              <p className="mt-2 text-xs font-medium text-slate-600">
                Scan to view pharmacy information
              </p>
            </div>
          </div>
        </Card>
      </section>
    </PublicSiteFrame>
  );
}
