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
  CheckCircle2,
  Sparkles,
  Building2,
  RefreshCw,
  HelpCircle,
  FileText,
} from "lucide-react";
import { resolvePublicSite } from "@/lib/public-page-data";
import { PublicSiteFrame } from "@/components/public/PublicSiteFrame";
import { Hero3DWrapper } from "@/components/public/Hero3DWrapper";
import { Card, Button, StatusBadge, Badge } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { generateQrDataUrl } from "@/lib/qr";
import { getMedicineImage } from "@/lib/medicine-images";

export const dynamic = "force-dynamic";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Scan Store QR or Visit URL",
    desc: "Patients scan the pharmacy counter QR code or open its dedicated PharmaWeb address on any phone.",
    icon: QrCode,
  },
  {
    step: "02",
    title: "Verify Licence & Pharmacist",
    desc: "Inspect publicly disclosed drug licence validity, licence holder details, and the registered pharmacist on duty.",
    icon: UserCheck,
  },
  {
    step: "03",
    title: "Check Published Availability",
    desc: "Search medicines by name, generic composition, or brand — clearly marked In Stock, Low Stock, or Out of Stock.",
    icon: Search,
  },
];

const OWNER_BENEFITS = [
  { title: "One-Click Stock Publishing", desc: "Review draft changes internally and publish verified snapshots publicly with full history.", icon: RefreshCw },
  { title: "Printable A4 & A5 QR Posters", desc: "Generate branded counter posters that permanently resolve to your live pharmacy profile.", icon: QrCode },
  { title: "Private Internal Inventory", desc: "Batch numbers, expiry dates, and procurement costs stay strictly hidden from public pages.", icon: ShieldCheck },
  { title: "Hospital PTR/PTC Ready", desc: "Optional price-disclosure module configurable per pharmacy for eligible hospital stores.", icon: Building2 },
];

const FAQS = [
  {
    q: "Can I buy medicines or upload prescriptions here?",
    a: "No. PharmaWeb is an informational transparency and management platform only. All prescription medicines are dispensed in person at the pharmacy counter under pharmacist supervision.",
  },
  {
    q: "Are batch numbers or purchase prices shown publicly?",
    a: "Never. Only explicitly approved public fields—store details, licence summary, pharmacist profile, and medicine availability status—are visible on the public site.",
  },
  {
    q: "How often is medicine availability updated?",
    a: "Pharmacies publish explicit stock updates with timestamps so visitors always know exactly when stock was last verified. Configurable weekly reminders help teams keep listings current.",
  },
  {
    q: "Are the pharmacies shown in this demo real?",
    a: "No. This demo environment displays fictional Uttar Pradesh sample pharmacies, placeholder licence numbers, and illustrative category photography for demonstration purposes.",
  },
];

export default async function HomePage() {
  const site = await resolvePublicSite();
  const { pharmacy, medicines, categories } = site;
  const qrDataUrl = await generateQrDataUrl(pharmacy.qrTargetUrl, 240);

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
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-[#DCE7EE] bg-medical-grid">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#087E8B]/10 blur-3xl hidden md:block" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#059669]/10 blur-3xl hidden md:block" />

        {/* Mobile Hero (< 768px): Compact Healthcare E-Commerce App Layout (No 3D Visual) */}
        <div className="relative mx-auto max-w-lg px-4 pt-5 pb-6 md:hidden space-y-4">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#059669]/25 bg-[#E6F7F2] px-2.5 py-1 text-[11px] font-semibold text-[#059669]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              Verified Pharmacy Portal
            </span>

            <h1 className="text-[1.6rem] leading-[1.18] font-extrabold tracking-tight text-[#102A43]">
              Your Pharmacy.{" "}
              <span className="text-[#087E8B]">Clear Information.</span>{" "}
              Trusted Care.
            </h1>

            <p className="text-[13px] leading-relaxed text-[#64748B]">
              Check medicine availability, verify licence details, and meet the registered pharmacist at{" "}
              <strong className="font-semibold text-[#102A43]">{pharmacy.name}</strong>.
            </p>
          </div>

          {/* Primary Focal Point: Medicine Search */}
          <form
            action="/medicines"
            method="GET"
            className="rounded-2xl border border-[#DCE7EE] bg-white p-3 shadow-[0_6px_24px_rgba(16,42,67,0.06)] space-y-2.5"
          >
            <label
              htmlFor="mobile-hero-search"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#102A43]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
              Find available medicines
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#087E8B]" />
              <input
                id="mobile-hero-search"
                name="q"
                type="search"
                placeholder="Search medicines, brands or generic names"
                className="h-11 w-full rounded-xl border border-[#DCE7EE] bg-[#F3F8FA] pl-9.5 pr-3 text-[13px] text-[#102A43] placeholder:text-[#64748B] focus:border-[#087E8B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#087E8B]/20"
              />
            </div>
            <Button
              type="submit"
              variant="default"
              className="h-11 w-full rounded-xl bg-[#087E8B] hover:bg-[#066974] text-sm font-semibold shadow-xs"
            >
              Search Medicines <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          {/* Compact 2x2 Quick-Access Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/medicines"
              className="flex items-center gap-2.5 rounded-xl border border-[#DCE7EE] bg-white px-3 py-2.5 shadow-xs active:scale-[0.99] transition-transform min-w-0"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e6f4f6] text-[#087E8B]">
                <Pill className="h-4 w-4" />
              </span>
              <span className="text-[12px] font-semibold text-[#102A43] leading-tight">
                Browse Medicines
              </span>
            </Link>

            <Link
              href="/pharmacy-details"
              className="flex items-center gap-2.5 rounded-xl border border-[#DCE7EE] bg-white px-3 py-2.5 shadow-xs active:scale-[0.99] transition-transform min-w-0"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F7F2] text-[#059669]">
                <FileBadge2 className="h-4 w-4" />
              </span>
              <span className="text-[12px] font-semibold text-[#102A43] leading-tight">
                Pharmacy Details
              </span>
            </Link>

            <Link
              href="/pharmacist"
              className="flex items-center gap-2.5 rounded-xl border border-[#DCE7EE] bg-white px-3 py-2.5 shadow-xs active:scale-[0.99] transition-transform min-w-0"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F7F2] text-[#059669]">
                <UserCheck className="h-4 w-4" />
              </span>
              <span className="text-[12px] font-semibold text-[#102A43] leading-tight">
                Verify Pharmacist
              </span>
            </Link>

            <Link
              href="/price-list"
              className="flex items-center gap-2.5 rounded-xl border border-[#DCE7EE] bg-white px-3 py-2.5 shadow-xs active:scale-[0.99] transition-transform min-w-0"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e6f4f6] text-[#087E8B]">
                <FileText className="h-4 w-4" />
              </span>
              <span className="text-[12px] font-semibold text-[#102A43] leading-tight">
                View Price List
              </span>
            </Link>
          </div>
        </div>

        {/* Tablet & Desktop Hero (>= 768px): Preserved 3D Capsule Visual */}
        <div className="relative mx-auto hidden max-w-7xl items-center gap-8 lg:gap-10 px-6 py-12 md:grid md:grid-cols-12 lg:px-8 lg:py-20">
          <div className="min-w-0 space-y-5 sm:space-y-6 md:col-span-7 animate-fade-up">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="emerald" className="py-1 px-3">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Public Pharmacy Portal
              </Badge>
              <Badge variant="teal" className="py-1 px-3">
                <Sparkles className="h-3.5 w-3.5" />
                Powered by Velanture
              </Badge>
            </div>

            <h1 className="fluid-hero-title font-extrabold text-[#102A43] break-words">
              Trusted Care,{" "}
              <span className="text-[#087E8B]">Transparent</span> Pharmacy Information
            </h1>

            <p className="max-w-2xl text-base text-[#64748B] sm:text-lg leading-relaxed">
              Welcome to <strong className="text-[#102A43]">{pharmacy.name}</strong>. Verify drug licence credentials, meet the registered pharmacist, and check publicly updated medicine availability—all in one mobile-first portal.
            </p>

            {/* Quick Search */}
            <form action="/medicines" method="GET" className="flex flex-col gap-2.5 sm:flex-row max-w-xl">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  name="q"
                  type="search"
                  placeholder="Search medicine name, generic name, or brand..."
                  className="h-12 w-full rounded-xl border border-[#DCE7EE] bg-white pl-10 pr-4 text-sm text-[#102A43] placeholder:text-[#94A3B8] shadow-xs focus:border-[#087E8B] focus:outline-none focus:ring-2 focus:ring-[#087E8B]"
                />
              </div>
              <Button type="submit" size="lg" variant="default" className="shrink-0">
                Search Stock <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {/* Trust Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 max-w-2xl">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#DCE7EE] bg-white/90 px-3.5 py-2.5 text-xs min-w-0">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                <div className="min-w-0">
                  <p className="font-bold text-[#102A43] truncate">Licence Disclosed</p>
                  <p className="font-mono text-[11px] text-[#64748B] truncate">{pharmacy.licenceNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#DCE7EE] bg-white/90 px-3.5 py-2.5 text-xs min-w-0">
                <UserCheck className="h-4 w-4 shrink-0 text-[#087E8B]" />
                <div className="min-w-0">
                  <p className="font-bold text-[#102A43] truncate">Registered Pharmacist</p>
                  <p className="text-[11px] text-[#64748B] truncate">{pharmacy.pharmacist.fullName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#DCE7EE] bg-white/90 px-3.5 py-2.5 text-xs min-w-0">
                <Clock className="h-4 w-4 shrink-0 text-[#059669]" />
                <div className="min-w-0">
                  <p className="font-bold text-[#102A43] truncate">Last Published</p>
                  <p className="text-[11px] text-[#64748B] truncate">{formatDateTime(pharmacy.lastPublishedAt)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 md:col-span-5">
            <div className="relative rounded-3xl border border-[#DCE7EE] bg-gradient-to-br from-white via-[#F3F8FA] to-[#E6F7F2]/70 p-4 shadow-[0_12px_40px_rgba(8,126,139,0.10)]">
              <Hero3DWrapper />
              <div className="mt-2 flex items-center justify-between px-2 text-[11px] text-[#64748B]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#102A43]">
                  <span className="h-2 w-2 rounded-full bg-[#059669]" /> Interactive 3D Visual
                </span>
                <span>Offline procedural lighting</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Pharmacy Identity & Transparency Cards */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="teal" className="mb-3">Store Transparency</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102A43]">
            Essential Pharmacy Verification at a Glance
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#64748B]">
            Every core compliance record published clearly for patients and caregivers.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6 flex flex-col justify-between transition-all hover:border-[#087E8B]/40">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F7F2] text-[#059669]">
                  <FileBadge2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#102A43]">Drug Licence Details</h3>
                  <p className="text-xs text-[#64748B]">{pharmacy.licenceType}</p>
                </div>
              </div>
              <p className="font-mono text-sm font-bold text-[#102A43] bg-[#F3F8FA] rounded-lg px-3 py-2 border border-[#DCE7EE]">
                {pharmacy.licenceNumber}
              </p>
              <p className="mt-3 text-sm text-[#64748B]">Holder: <strong className="text-[#102A43]">{pharmacy.licenceHolder}</strong></p>
            </div>
            <div className="mt-5 pt-4 border-t border-[#DCE7EE] flex items-center justify-between">
              <StatusBadge status={pharmacy.licenceStatus} />
              <Link href="/pharmacy-details" className="text-xs font-semibold text-[#087E8B] hover:underline inline-flex items-center gap-1">
                View Details <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>

          <Card className="p-6 flex flex-col justify-between transition-all hover:border-[#087E8B]/40">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={pharmacy.pharmacist.photoUrl}
                  alt={pharmacy.pharmacist.fullName}
                  className="h-14 w-14 rounded-2xl border border-[#DCE7EE] object-cover bg-[#E6F7F2] shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-bold text-[#102A43] truncate">{pharmacy.pharmacist.fullName}</h3>
                  <p className="text-xs font-semibold text-[#059669]">{pharmacy.pharmacist.qualification}</p>
                  <p className="font-mono text-xs text-[#087E8B] truncate">{pharmacy.pharmacist.registrationNumber}</p>
                </div>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">{pharmacy.pharmacist.bio}</p>
            </div>
            <div className="mt-5 pt-4 border-t border-[#DCE7EE] flex items-center justify-between">
              <StatusBadge status={pharmacy.pharmacist.verificationStatus} />
              <Link href="/pharmacist" className="text-xs font-semibold text-[#087E8B] hover:underline inline-flex items-center gap-1">
                Full Profile <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>

          <Card className="p-6 flex flex-col justify-between transition-all hover:border-[#087E8B]/40">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e6f4f6] text-[#087E8B]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#102A43]">Store Address & Hours</h3>
                  <p className="text-xs text-[#64748B]">{pharmacy.city}, {pharmacy.state}</p>
                </div>
              </div>
              <p className="text-sm text-[#102A43] leading-relaxed">{pharmacy.address}</p>
              <p className="mt-2.5 text-xs text-[#64748B]">{pharmacy.openingHours}</p>
            </div>
            <div className="mt-5 pt-4 border-t border-[#DCE7EE] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#102A43]">{pharmacy.phone}</span>
              {pharmacy.mapUrl && (
                <a href={pharmacy.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#087E8B] hover:underline">
                  Directions <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </Card>
        </div>
      </section>

      {/* 3. Featured Medicine Catalogue Preview */}
      <section className="border-y border-[#DCE7EE] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <Badge variant="emerald" className="mb-2">Stock Directory</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102A43]">
                Public Medicine Availability
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Browse categories or explore our illustrated stock catalogue. Images are illustrative only.
              </p>
            </div>
            <Link href="/medicines">
              <Button variant="outline">
                Browse Full Directory <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/medicines?category=${encodeURIComponent(cat)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE7EE] bg-[#F3F8FA] px-3.5 py-1.5 text-xs font-semibold text-[#102A43] hover:bg-[#E6F7F2] hover:border-[#087E8B]/40 hover:text-[#087E8B] transition-colors"
              >
                <Pill className="h-3.5 w-3.5 text-[#087E8B]" />
                {cat}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {medicines.slice(0, 8).map((med) => (
              <Link key={med.id} href={`/medicines/${med.slug}`} className="group min-w-0">
                <Card className="h-full overflow-hidden flex flex-col rounded-xl sm:rounded-2xl transition-all hover:-translate-y-0.5 hover:border-[#087E8B]/50">
                  <div className="relative aspect-square w-full overflow-hidden bg-[#F3F8FA] border-b border-[#DCE7EE]">
                    <img
                      src={getMedicineImage(med.categoryName, med.dosageForm)}
                      alt={`Illustrative photograph for ${med.categoryName || "medicine"}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 scale-[0.82] sm:scale-95 origin-top-left">
                      <StatusBadge status={med.availabilityStatus} />
                    </div>
                  </div>
                  <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2 min-w-0">
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="font-bold text-[12px] sm:text-sm text-[#102A43] group-hover:text-[#087E8B] transition-colors line-clamp-2 leading-snug">
                        {med.name}
                      </h3>
                      <p className="text-[11px] text-[#64748B] line-clamp-2 leading-tight">{med.genericName}</p>
                      {(med.strength || med.packSize) && (
                        <p className="text-[10px] font-medium text-[#087E8B] truncate pt-0.5">
                          {[med.strength, med.packSize].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#DCE7EE] text-[10px] sm:text-xs font-semibold text-[#087E8B]">
                      <span>View Details</span>
                      <ArrowRight className="h-3 w-3 shrink-0" />
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="teal" className="mb-3">How It Works</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102A43]">
            Simple, Transparent Access in Three Steps
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="p-6 relative">
                <span className="text-4xl font-extrabold text-[#E6F7F2] select-none absolute top-4 right-5">
                  {item.step}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#087E8B] text-white mb-4 shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#102A43]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 5. Benefits for Pharmacy Owners */}
      <section className="bg-[#102A43] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <Badge className="bg-white/15 text-[#6ee7b7] ring-white/20">For Pharmacy Owners</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                Built for Real Medical Stores, Powered by Velanture
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Manage internal inventory privately while publishing accurate, transparent availability on your own branded website and counter QR posters.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/admin/login">
                  <Button variant="emerald">Open Pharmacy Admin</Button>
                </Link>
                <Link href="/super-admin/login">
                  <Button variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white">
                    Velanture Console
                  </Button>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {OWNER_BENEFITS.map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <Icon className="h-5 w-5 text-[#2dd4bf] mb-3" />
                    <h3 className="font-bold text-sm text-white">{b.title}</h3>
                    <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{b.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ + QR Contact Card */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-3">
            <Badge variant="teal">
              <HelpCircle className="h-3.5 w-3.5" /> FAQ
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43]">Frequently Asked Questions</h2>
            <p className="text-sm text-[#64748B]">
              Common questions about how PharmaWeb keeps pharmacy information accurate and private.
            </p>
          </div>
          <div className="lg:col-span-7 space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-[#DCE7EE] bg-white p-5">
                <summary className="cursor-pointer list-none font-bold text-sm text-[#102A43] flex items-center justify-between gap-4">
                  <span>{f.q}</span>
                  <span className="text-[#087E8B] font-bold text-lg leading-none group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-sm text-[#64748B] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>

        <Card className="overflow-hidden border-[#b7e4d6] bg-gradient-to-br from-white via-[#F3F8FA] to-[#E6F7F2]/60">
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12 items-center">
            <div className="space-y-4 lg:col-span-8">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#087E8B]">
                <QrCode className="h-5 w-5" />
                Instant Pharmacy Verification QR
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43]">
                Scan to view store information on any phone
              </h2>
              <p className="text-sm text-[#64748B] max-w-2xl leading-relaxed">
                This unique QR code permanently resolves to {pharmacy.name}&apos;s public portal, ensuring patients always see the latest published pharmacist details, licence validity, and medicine availability.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7EE] bg-white px-4 py-2.5 text-xs font-medium text-[#102A43]">
                  <Phone className="h-4 w-4 text-[#087E8B]" /> {pharmacy.phone}
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7EE] bg-white px-4 py-2.5 text-xs font-medium text-[#102A43]">
                  <Mail className="h-4 w-4 text-[#087E8B]" /> {pharmacy.email}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-center lg:col-span-4">
              <div className="rounded-2xl border border-[#DCE7EE] bg-white p-4 shadow-md">
                <img src={qrDataUrl} alt={`QR code for ${pharmacy.name}`} className="h-44 w-44" />
              </div>
              <p className="mt-2.5 text-xs font-semibold text-[#102A43]">Scan to view pharmacy information</p>
            </div>
          </div>
        </Card>
      </section>
    </PublicSiteFrame>
  );
}
