"use client";

import { useState, type ReactNode } from "react";
import { PublicNavbar, PublicFooter, type PublicPharmacySummary } from "./PublicShell";
import type { Locale } from "@/lib/i18n";

export function PublicSiteFrame({
  pharmacy,
  children,
}: {
  pharmacy: PublicPharmacySummary;
  children: ReactNode | ((locale: Locale) => ReactNode);
}) {
  const [locale, setLocale] = useState<Locale>("en");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicNavbar pharmacy={pharmacy} locale={locale} onLocaleChange={setLocale} />
      <main className="flex-1">
        {typeof children === "function" ? children(locale) : children}
      </main>
      <PublicFooter pharmacy={pharmacy} locale={locale} />
    </div>
  );
}
