"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Building2,
  FileBadge2,
  UserCheck,
  Package,
  PlusCircle,
  Upload,
  RefreshCw,
  IndianRupee,
  QrCode,
  BarChart3,
  Users,
  Settings,
  ScrollText,
  LogOut,
  ShieldCheck,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  MoreHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  MobileAppHeader,
  MobileBottomNavigation,
  MobileMoreDrawer,
  ResponsiveNavigationRail,
  type AdaptiveNavItem,
} from "@/components/app-shell/AdaptiveAppComponents";

const ADMIN_NAV: AdaptiveNavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard },
  { href: "/admin/inventory", label: "Inventory", shortLabel: "Inventory", icon: Package },
  { href: "/admin/stock-updates", label: "Stock Updates", shortLabel: "Stock", icon: RefreshCw },
  { href: "/admin/reports", label: "Reports", shortLabel: "Reports", icon: BarChart3 },
  { href: "/admin/profile", label: "Pharmacy Profile", shortLabel: "Profile", icon: Building2 },
  { href: "/admin/licence", label: "Drug Licence", shortLabel: "Licence", icon: FileBadge2 },
  { href: "/admin/pharmacist", label: "Pharmacist", shortLabel: "Staff", icon: UserCheck },
  { href: "/admin/inventory/add", label: "Add Medicine", shortLabel: "Add", icon: PlusCircle },
  { href: "/admin/inventory/import", label: "Bulk Import", shortLabel: "Import", icon: Upload },
  { href: "/admin/price-disclosure", label: "Price Disclosure", shortLabel: "Prices", icon: IndianRupee },
  { href: "/admin/qr-code", label: "QR & Posters", shortLabel: "QR", icon: QrCode },
  { href: "/admin/users", label: "Team Users", shortLabel: "Users", icon: Users },
  { href: "/admin/settings", label: "Settings", shortLabel: "Settings", icon: Settings },
  { href: "/admin/audit-logs", label: "Audit Logs", shortLabel: "Audit", icon: ScrollText },
];

const MOBILE_BOTTOM_NAV: AdaptiveNavItem[] = [
  { href: "/admin/dashboard", label: "Home", shortLabel: "Home", icon: LayoutDashboard },
  { href: "/admin/inventory", label: "Inventory", shortLabel: "Inventory", icon: Package },
  { href: "/admin/stock-updates", label: "Stock", shortLabel: "Stock", icon: RefreshCw },
  { href: "/admin/reports", label: "Reports", shortLabel: "Reports", icon: BarChart3 },
  { href: "#more", label: "More", shortLabel: "More", icon: MoreHorizontal },
];

const MOBILE_MORE_ITEMS = ADMIN_NAV.filter(
  (i) => !["/admin/dashboard", "/admin/inventory", "/admin/stock-updates", "/admin/reports"].includes(i.href),
);

const TABLET_RAIL_ITEMS = ADMIN_NAV.slice(0, 8);

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const isAuthPage =
    pathname === "/admin/login" ||
    pathname === "/admin/forgot-password" ||
    pathname === "/admin/reset-password";

  if (isAuthPage) {
    return <>{children}</>;
  }

  const currentNav = ADMIN_NAV.find((n) => n.href === pathname) || ADMIN_NAV[0];

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out securely");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  }

  async function handleResetDemo() {
    if (!confirm("Reset all demo data back to the initial fictional pharmacies and inventory?")) return;
    const res = await fetch("/api/demo/reset", { method: "POST" });
    if (res.ok) {
      toast.success("Demo data reset.");
      window.location.reload();
    } else {
      toast.error("Unable to reset demo data.");
    }
  }

  return (
    <div className="flex min-h-[100dvh] bg-[#F3F8FA]">
      {/* Desktop Collapsible Sidebar (>= 1024px) */}
      <aside
        className={cn(
          "hidden lg:flex shrink-0 flex-col bg-[#102A43] text-white sticky top-0 h-screen transition-all duration-200 no-print",
          collapsed ? "w-[74px]" : "w-64",
        )}
      >
        <div className="flex h-16 items-center border-b border-white/10 px-4">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#087E8B] to-[#059669] text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white leading-tight">PharmaWeb</p>
                <p className="text-[11px] text-[#6ee7b7] leading-tight font-medium">Pharmacy Admin</p>
              </div>
            )}
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1" aria-label="Pharmacy admin navigation">
          {ADMIN_NAV.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/admin/inventory" && pathname.startsWith(item.href + "/"));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  collapsed && "justify-center px-2",
                  active
                    ? "bg-[#087E8B] text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-2.5 space-y-1">
          <Link
            href="/"
            title={collapsed ? "Public Website" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#6ee7b7] hover:bg-white/10 hover:text-white",
              collapsed && "justify-center px-2",
            )}
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Public Website</span>}
          </Link>
          <button
            onClick={handleLogout}
            title={collapsed ? "Sign Out" : undefined}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 hover:text-white transition-colors cursor-pointer",
              collapsed && "justify-center px-2",
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Tablet Navigation Rail (640px – 1023px) */}
      <ResponsiveNavigationRail
        initials="VD"
        items={TABLET_RAIL_ITEMS}
        pathname={pathname}
        activeClass="bg-[#087E8B] text-white"
        onLogout={handleLogout}
      />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Demo Mode Bar (tablet/desktop) */}
        <div className="hidden sm:flex bg-[#E6F7F2] border-b border-[#b7e4d6] px-4 py-1.5 items-center justify-between gap-2 text-xs text-[#102A43] no-print">
          <span>
            <strong className="text-[#059669]">Demo Mode:</strong> Simulated file-backed persistence using fictional UP pharmacy data.
          </span>
          <button
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1 rounded-lg border border-[#b7e4d6] bg-white px-2.5 py-1 font-semibold text-[#066570] hover:bg-[#d1f0e6] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset Demo Data
          </button>
        </div>

        {/* Phone Compact App Header (< 640px) */}
        <MobileAppHeader
          initials="VD"
          title="Velanture Demo"
          subtitle={currentNav.label}
          onOpenNotifications={() => router.push("/admin/dashboard")}
          onLogout={handleLogout}
        />

        {/* Tablet & Desktop Top Header (>= 640px) */}
        <header className="hidden sm:flex sticky top-0 z-30 h-16 items-center justify-between border-b border-[#DCE7EE] bg-white/95 backdrop-blur-sm px-4 sm:px-6 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setCollapsed((v) => !v)}
              className="hidden lg:inline-flex rounded-xl border border-[#DCE7EE] p-2 text-[#64748B] hover:bg-[#F3F8FA] hover:text-[#102A43] cursor-pointer"
              aria-label="Collapse sidebar"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#087E8B]">
                Pharmacy Admin
              </p>
              <p className="truncate text-sm font-bold text-[#102A43]">{currentNav.label}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7F2] px-3 py-1 text-xs font-semibold text-[#059669]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
            Tenant Isolated
          </span>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-8 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          {children}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation (< 640px) */}
      <MobileBottomNavigation
        items={MOBILE_BOTTOM_NAV}
        pathname={pathname}
        accentBgClass="bg-[#E6F7F2]"
        accentTextClass="text-[#087E8B]"
        onOpenMore={() => setMoreOpen(true)}
      />

      {/* Mobile "More" Bottom Sheet */}
      <MobileMoreDrawer
        open={moreOpen}
        title="More Pharmacy Tools"
        items={MOBILE_MORE_ITEMS}
        pathname={pathname}
        onClose={() => setMoreOpen(false)}
        onResetDemo={handleResetDemo}
        onLogout={handleLogout}
      />
    </div>
  );
}
