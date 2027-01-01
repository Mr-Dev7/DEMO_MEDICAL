"use client";

import Link from "next/link";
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
} from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui";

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
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      {pharmacy.isDemo !== false && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-center text-xs text-amber-900">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Info className="h-3.5 w-3.5 shrink-0" />
            {t(locale, "demoBanner")}
          </span>
        </div>
      )}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900 leading-tight">
              {pharmacy.name}
            </p>
            <p className="text-[11px] text-emerald-700 font-medium leading-tight">
              {t(locale, "brandSub")}
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onLocaleChange(locale === "en" ? "hi" : "en")}
            aria-label="Toggle language"
          >
            <Globe className="h-4 w-4" />
            {locale === "en" ? "हिंदी" : "EN"}
          </Button>
          <Link href="/admin/login">
            <Button size="sm" variant="secondary">
              {t(locale, "navAdmin")}
            </Button>
          </Link>
        </div>

        <button
          className="lg:hidden rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 flex items-center gap-2 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onLocaleChange(locale === "en" ? "hi" : "en")}
            >
              <Globe className="h-4 w-4" />
              {locale === "en" ? "हिंदी" : "English"}
            </Button>
            <Link href="/admin/login" className="flex-1" onClick={() => setOpen(false)}>
              <Button size="sm" className="w-full">
                {t(locale, "navAdmin")}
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
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-white mb-3">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <span className="font-semibold">{pharmacy.name}</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t(locale, "noOnlineSales")}
            </p>
            {pharmacy.licenceNumber && (
              <p className="mt-3 text-xs font-mono text-emerald-300">
                Licence: {pharmacy.licenceNumber}
              </p>
            )}
          </div>

          <div className="space-y-2.5 text-sm">
            <h4 className="font-semibold text-white">Store Contact</h4>
            {pharmacy.address && (
              <p className="flex items-start gap-2 text-slate-400">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-emerald-400" />
                <span>{pharmacy.address}</span>
              </p>
            )}
            {pharmacy.phone && (
              <p className="flex items-center gap-2 text-slate-400">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{pharmacy.phone}</span>
              </p>
            )}
            {pharmacy.email && (
              <p className="flex items-center gap-2 text-slate-400">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{pharmacy.email}</span>
              </p>
            )}
            {pharmacy.openingHours && (
              <p className="flex items-start gap-2 text-slate-400">
                <Clock className="h-4 w-4 mt-0.5 shrink-0 text-emerald-400" />
                <span>{pharmacy.openingHours}</span>
              </p>
            )}
          </div>

          <div className="space-y-2 text-sm">
            <h4 className="font-semibold text-white">Links & Policies</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li><Link href="/pharmacy-details" className="hover:text-white">Pharmacy & Licence Details</Link></li>
              <li><Link href="/pharmacist" className="hover:text-white">Registered Pharmacist</Link></li>
              <li><Link href="/medicines" className="hover:text-white">Medicine Stock Lookup</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/accessibility" className="hover:text-white">Accessibility Statement</Link></li>
              <li><Link href="/super-admin/login" className="hover:text-white">Velanture Super-Admin</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-800 pt-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {pharmacy.name}. Powered by PharmaWeb (Velanture).</p>
          <p>Informational portal only — not endorsed as government-certified.</p>
        </div>
      </div>
    </footer>
  );
}
