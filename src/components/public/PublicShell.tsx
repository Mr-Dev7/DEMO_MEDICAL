"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ShieldCheck,
  Menu,
  X,
  Globe,
  Phone,
  Mail,
  MapPin,
  Clock,
  Info,
  ArrowUpRight,
} from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface PublicPharmacySummary {
  name: string;
  slug: string;
  address?: string;
  phone?: string;
  email?: string;
  openingHours?: string;
  licenceNumber?: string;
  isDemo?: boolean;
  priceDisclosureEnabled?: boolean;
}

export function PublicNavbar({
  pharmacy,
  locale,
  onLocaleChange,
}: {
  pharmacy: PublicPharmacySummary;
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navItems = [
    { href: "/", label: t(locale, "navHome") },
    { href: "/medicines", label: t(locale, "navMedicines") },
    { href: "/pharmacist", label: t(locale, "navPharmacist") },
    { href: "/pharmacy-details", label: t(locale, "navDetails") },
    ...(pharmacy.priceDisclosureEnabled
      ? [{ href: "/price-list", label: t(locale, "navPriceList") }]
      : []),
    { href: "/about", label: t(locale, "navAbout") },
    { href: "/contact", label: t(locale, "navContact") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE7EE] bg-white/95 backdrop-blur-md">
      {pharmacy.isDemo !== false && (
        <div className="bg-[#E6F7F2] border-b border-[#b7e4d6] px-4 py-1.5 text-center text-[11px] sm:text-xs text-[#102A43]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#087E8B]" />
            <span>{t(locale, "demoBanner")}</span>
          </span>
        </div>
      )}
      <div className="mx-auto flex h-16 sm:h-[68px] max-w-[1440px] items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 group flex-1 lg:flex-initial">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#087E8B] to-[#059669] text-white shadow-[0_3px_10px_rgba(8,126,139,0.28)]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] sm:text-[15px] font-bold text-[#102A43] leading-tight group-hover:text-[#087E8B] transition-colors">
              {pharmacy.name}
            </p>
            <p className="truncate text-[10px] sm:text-[11px] text-[#059669] font-semibold leading-tight tracking-wide">
              {t(locale, "brandSub")}
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-[#E6F7F2] text-[#087E8B] font-semibold"
                    : "text-[#102A43]/80 hover:bg-[#F3F8FA] hover:text-[#087E8B]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onLocaleChange(locale === "en" ? "hi" : "en")}
            aria-label="Toggle language"
          >
            <Globe className="h-4 w-4 text-[#087E8B]" />
            {locale === "en" ? "हिंदी" : "EN"}
          </Button>
          <Link href="/admin/login">
            <Button size="sm" variant="default">
              {t(locale, "navAdmin")}
            </Button>
          </Link>
        </div>

        <div className="flex lg:hidden items-center gap-1.5 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 px-2.5"
            onClick={() => onLocaleChange(locale === "en" ? "hi" : "en")}
            aria-label="Toggle language"
          >
            <Globe className="h-4 w-4 text-[#087E8B]" />
            <span className="text-xs">{locale === "en" ? "हिं" : "EN"}</span>
          </Button>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE7EE] bg-white text-[#102A43] hover:bg-[#F3F8FA]"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#DCE7EE] bg-white px-4 py-4 space-y-1.5 shadow-lg">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#E6F7F2] text-[#087E8B] font-semibold"
                    : "text-[#102A43] hover:bg-[#F3F8FA]",
                )}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-4 w-4 opacity-50" />
              </Link>
            );
          })}
          <div className="pt-3 mt-2 border-t border-[#DCE7EE] grid grid-cols-2 gap-2">
            <Link href="/admin/login" onClick={() => setOpen(false)}>
              <Button size="sm" className="w-full">
                {t(locale, "navAdmin")}
              </Button>
            </Link>
            <Link href="/super-admin/login" onClick={() => setOpen(false)}>
              <Button size="sm" variant="outline" className="w-full">
                Velanture Console
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter({
  pharmacy,
  locale,
}: {
  pharmacy: PublicPharmacySummary;
  locale: Locale;
}) {
  return (
    <footer className="mt-auto bg-[#102A43] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#087E8B] to-[#059669] text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-white text-base leading-tight">{pharmacy.name}</p>
                <p className="text-xs text-[#6ee7b7] font-medium">Powered by PharmaWeb · Velanture</p>
              </div>
            </div>
            <p className="text-sm text-slate-300/90 leading-relaxed max-w-md">
              {t(locale, "noOnlineSales")}
            </p>
            {pharmacy.licenceNumber && (
              <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-mono text-[#a7f3d0]">
                Licence: {pharmacy.licenceNumber}
              </div>
            )}
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <h4 className="font-semibold text-white tracking-wide text-xs uppercase">Store Contact</h4>
            {pharmacy.address && (
              <p className="flex items-start gap-2.5 text-slate-300">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#2dd4bf]" />
                <span>{pharmacy.address}</span>
              </p>
            )}
            {pharmacy.phone && (
              <p className="flex items-center gap-2.5 text-slate-300">
                <Phone className="h-4 w-4 shrink-0 text-[#2dd4bf]" />
                <span>{pharmacy.phone}</span>
              </p>
            )}
            {pharmacy.email && (
              <p className="flex items-center gap-2.5 text-slate-300">
                <Mail className="h-4 w-4 shrink-0 text-[#2dd4bf]" />
                <span className="break-all">{pharmacy.email}</span>
              </p>
            )}
            {pharmacy.openingHours && (
              <p className="flex items-start gap-2.5 text-slate-300">
                <Clock className="h-4 w-4 mt-0.5 shrink-0 text-[#2dd4bf]" />
                <span>{pharmacy.openingHours}</span>
              </p>
            )}
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <h4 className="font-semibold text-white tracking-wide text-xs uppercase">Portal & Policies</h4>
            <ul className="space-y-2 text-slate-300">
              <li><Link href="/medicines" className="hover:text-white transition-colors">Medicine Stock Directory</Link></li>
              <li><Link href="/pharmacy-details" className="hover:text-white transition-colors">Pharmacy & Licence Details</Link></li>
              <li><Link href="/pharmacist" className="hover:text-white transition-colors">Registered Pharmacist</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/accessibility" className="hover:text-white transition-colors">Accessibility Statement</Link></li>
              <li><Link href="/admin/login" className="hover:text-white transition-colors">Pharmacy Admin Login</Link></li>
              <li><Link href="/super-admin/login" className="text-[#6ee7b7] hover:text-white transition-colors font-medium">Velanture Super-Admin</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {pharmacy.name}. Powered by PharmaWeb (Velanture).</p>
          <p className="text-center sm:text-right">Informational portal only — not endorsed as government-certified.</p>
        </div>
      </div>
    </footer>
  );
}
