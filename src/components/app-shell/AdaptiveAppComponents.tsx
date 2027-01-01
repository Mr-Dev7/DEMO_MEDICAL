"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { X, LogOut, RotateCcw, ExternalLink, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdaptiveNavItem {
  href: string;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
}

/**
 * Compact mobile app header (phones < 640px).
 * Follows Apple HIG / Material Design 3 compact top app bar patterns.
 */
export function MobileAppHeader({
  initials,
  title,
  subtitle,
  accentClass = "from-[#087E8B] to-[#059669]",
  onOpenNotifications,
  onLogout,
}: {
  initials: string;
  title: string;
  subtitle: string;
  accentClass?: string;
  onOpenNotifications?: () => void;
  onLogout: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex sm:hidden h-14 items-center justify-between gap-2 border-b border-[#DCE7EE] bg-white/95 backdrop-blur-md px-3 no-print">
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-extrabold text-white shadow-xs",
            accentClass,
          )}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#102A43] leading-tight">{title}</p>
          <p className="truncate text-[10px] font-semibold text-[#059669] leading-tight">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {onOpenNotifications && (
          <button
            onClick={onOpenNotifications}
            aria-label="Open notifications"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#102A43] hover:bg-[#F3F8FA] cursor-pointer"
          >
            <Bell className="h-[18px] w-[18px]" />
          </button>
        )}
        <button
          onClick={onLogout}
          aria-label="Sign out"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#64748B] hover:bg-red-50 hover:text-red-600 cursor-pointer"
        >
          <LogOut className="h-[18px] w-[18px]" />
        </button>
      </div>
    </header>
  );
}

/**
 * Fixed mobile bottom tab bar (phones < 640px).
 * Follows Material Design 3 Navigation Bar & Apple HIG Tab Bar:
 * 5 primary destinations, active pill indicator, safe-area inset bottom padding.
 */
export function MobileBottomNavigation({
  items,
  pathname,
  accentBgClass = "bg-[#E6F7F2]",
  accentTextClass = "text-[#087E8B]",
  onOpenMore,
}: {
  items: AdaptiveNavItem[];
  pathname: string;
  accentBgClass?: string;
  accentTextClass?: string;
  onOpenMore: () => void;
}) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 sm:hidden border-t border-[#DCE7EE] bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] no-print"
    >
      <div className="grid grid-cols-5 h-16">
        {items.map((item) => {
          const isMore = item.href === "#more";
          const active =
            !isMore &&
            (pathname === item.href ||
              (item.href !== "/admin/inventory" && pathname.startsWith(item.href + "/")));
          const Icon = item.icon;
          const label = item.shortLabel || item.label;

          if (isMore) {
            return (
              <button
                key="more"
                onClick={onOpenMore}
                className="flex flex-col items-center justify-center gap-0.5 text-[#64748B] hover:text-[#102A43] active:scale-95 transition-transform cursor-pointer min-h-[44px]"
                aria-label="More navigation options"
              >
                <span className="flex h-7 w-12 items-center justify-center rounded-full">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold leading-none">{label}</span>
              </button>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all min-h-[44px]",
                active ? accentTextClass : "text-[#64748B]",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                  active && accentBgClass,
                )}
              >
                <Icon className={cn("h-5 w-5", active && "stroke-[2.4]")} />
              </span>
              <span className={cn("text-[10px] leading-none truncate max-w-full px-0.5", active ? "font-bold" : "font-medium")}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Polished bottom sheet drawer for "More" destinations on phones (< 640px).
 */
export function MobileMoreDrawer({
  open,
  title,
  items,
  pathname,
  publicHref = "/",
  onClose,
  onResetDemo,
  onLogout,
}: {
  open: boolean;
  title: string;
  items: AdaptiveNavItem[];
  pathname: string;
  publicHref?: string;
  onClose: () => void;
  onResetDemo: () => void;
  onLogout: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 sm:hidden flex flex-col justify-end no-print" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-[#102A43]/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 max-h-[82dvh] rounded-t-3xl bg-white shadow-2xl flex flex-col pb-[env(safe-area-inset-bottom)]">
        {/* Sheet drag handle */}
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="h-1 w-10 rounded-full bg-slate-300" />
        </div>

        <div className="flex items-center justify-between border-b border-[#DCE7EE] px-5 py-3">
          <h2 className="text-base font-bold text-[#102A43]">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3F8FA] text-[#102A43] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-4 py-4 grid grid-cols-2 gap-2.5">
          {items.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl border p-3.5 text-xs font-semibold transition-colors min-h-[52px]",
                  active
                    ? "border-[#087E8B] bg-[#E6F7F2] text-[#087E8B]"
                    : "border-[#DCE7EE] bg-[#F3F8FA]/60 text-[#102A43] hover:bg-[#E6F7F2]/60",
                )}
              >
                <Icon className="h-4 w-4 shrink-0 text-[#087E8B]" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="border-t border-[#DCE7EE] px-4 py-3 flex flex-wrap gap-2">
          <Link
            href={publicHref}
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE7EE] bg-white px-3 py-2.5 text-xs font-semibold text-[#102A43]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#087E8B]" /> Public Site
          </Link>
          <button
            onClick={() => {
              onClose();
              onResetDemo();
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#b7e4d6] bg-[#E6F7F2] px-3 py-2.5 text-xs font-semibold text-[#066570] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
          </button>
          <button
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-700 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Material Design 3 Navigation Rail for tablets (640px – 1023px).
 */
export function ResponsiveNavigationRail({
  initials,
  items,
  pathname,
  activeClass = "bg-[#087E8B] text-white",
  onLogout,
}: {
  initials: string;
  items: AdaptiveNavItem[];
  pathname: string;
  activeClass?: string;
  onLogout: () => void;
}) {
  return (
    <aside
      aria-label="Tablet navigation rail"
      className="hidden sm:flex lg:hidden w-[78px] shrink-0 flex-col items-center bg-[#102A43] text-white sticky top-0 h-screen py-4 justify-between no-print"
    >
      <div className="flex flex-col items-center gap-3 w-full px-1.5 overflow-y-auto">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#087E8B] to-[#059669] text-xs font-extrabold">
          {initials}
        </div>
        <nav className="flex flex-col items-center gap-1.5 w-full mt-1">
          {items.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/admin/inventory" && pathname.startsWith(item.href + "/"));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={cn(
                  "flex w-full flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 transition-colors",
                  active ? activeClass : "text-slate-300 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="text-[10px] font-medium leading-tight truncate max-w-full">
                  {item.shortLabel || item.label.split(" ")[0]}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        onClick={onLogout}
        title="Sign Out"
        aria-label="Sign out"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-red-300 hover:bg-red-500/20 hover:text-white cursor-pointer"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </aside>
  );
}
