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

  const isAuthPage =
    pathname === "/admin/login" ||
    pathname === "/admin/forgot-password" ||
    pathname === "/admin/reset-password";

  if (isAuthPage) {
    return <>{children}</>;
  }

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

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-emerald-900/40 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white leading-tight">PharmaWeb Admin</p>
          <p className="text-[11px] text-emerald-300 leading-tight">by Velanture</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {ADMIN_NAV.map((item) => {
          const active = pathname === item.href || (item.href !== "/admin/inventory" && pathname.startsWith(item.href + "/"));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-emerald-700 text-white"
                  : "text-emerald-100/80 hover:bg-emerald-900/60 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-emerald-900/40 p-3 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-900/60 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          View Public Website
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-950/60 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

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
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-emerald-950 text-white sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-64 bg-emerald-950 text-white h-full shadow-xl">
            {sidebarContent}
          </div>
          <div className="flex-1 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 no-print">
          <span>
            <strong>Demo Mode:</strong> Simulated persistence using fictional UP pharmacy data (no live MySQL connected).
          </span>
          <button
            onClick={handleResetDemo}
            className="rounded border border-amber-300 bg-white px-2 py-0.5 font-medium text-amber-900 hover:bg-amber-100"
          >
            Reset Demo Data
          </button>
        </div>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 no-print">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden rounded-lg p-1.5 text-slate-700 hover:bg-slate-100"
              aria-label="Toggle sidebar"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Pharmacy Administration
            </span>
          </div>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Tenant-Isolated Workspace
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
