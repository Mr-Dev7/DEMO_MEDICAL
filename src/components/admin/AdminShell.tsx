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
  Menu,
  X,
  ShieldCheck,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/profile", label: "Pharmacy Profile", icon: Building2 },
  { href: "/admin/licence", label: "Drug Licence", icon: FileBadge2 },
  { href: "/admin/pharmacist", label: "Pharmacist", icon: UserCheck },
  { href: "/admin/inventory", label: "Inventory", icon: Package },
  { href: "/admin/inventory/add", label: "Add Medicine", icon: PlusCircle },
  { href: "/admin/inventory/import", label: "Bulk Import", icon: Upload },
  { href: "/admin/stock-updates", label: "Stock Updates", icon: RefreshCw },
  { href: "/admin/price-disclosure", label: "Price Disclosure", icon: IndianRupee },
  { href: "/admin/qr-code", label: "QR & Posters", icon: QrCode },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/users", label: "Team Users", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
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

  const renderSidebar = (isCompact: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#087E8B] to-[#059669] text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          {!isCompact && (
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
              onClick={() => setMobileOpen(false)}
              title={isCompact ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isCompact && "justify-center px-2",
                active
                  ? "bg-[#087E8B] text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!isCompact && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-2.5 space-y-1">
        <Link
          href="/"
          title={isCompact ? "View Public Website" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#6ee7b7] hover:bg-white/10 hover:text-white",
            isCompact && "justify-center px-2",
          )}
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          {!isCompact && <span>Public Website</span>}
        </Link>
        <button
          onClick={handleLogout}
          title={isCompact ? "Sign Out" : undefined}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 hover:text-white transition-colors cursor-pointer",
            isCompact && "justify-center px-2",
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCompact && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F3F8FA]">
      <aside
        className={cn(
          "hidden lg:block shrink-0 bg-[#102A43] text-white sticky top-0 h-screen transition-all duration-200 no-print",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        {renderSidebar(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-72 max-w-[85vw] bg-[#102A43] text-white h-full shadow-2xl">
            <div className="flex justify-end p-2 border-b border-white/10">
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="h-[calc(100%-53px)]">{renderSidebar(false)}</div>
          </div>
          <div className="flex-1 bg-[#102A43]/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <div className="bg-[#E6F7F2] border-b border-[#b7e4d6] px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-[#102A43] no-print">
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

        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#DCE7EE] bg-white/95 backdrop-blur-sm px-4 sm:px-6 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-[#DCE7EE] p-2 text-[#102A43] hover:bg-[#F3F8FA]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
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
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#E6F7F2] px-3 py-1 text-xs font-semibold text-[#059669]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
            Tenant Isolated
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
