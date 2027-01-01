"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Building2,
  Users,
  ShieldCheck,
  Palette,
  BarChart3,
  ScrollText,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const SUPER_NAV = [
  { href: "/super-admin/dashboard", label: "Platform Overview", icon: LayoutDashboard },
  { href: "/super-admin/pharmacies", label: "Pharmacies", icon: Building2 },
  { href: "/super-admin/verification", label: "Verification Queue", icon: ShieldCheck },
  { href: "/super-admin/users", label: "Users & Roles", icon: Users },
  { href: "/super-admin/templates", label: "Templates", icon: Palette },
  { href: "/super-admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/super-admin/audit-logs", label: "Audit Logs", icon: ScrollText },
  { href: "/super-admin/settings", label: "System Settings", icon: Settings },
];

export function SuperAdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (pathname === "/super-admin/login") {
    return <>{children}</>;
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.push("/super-admin/login");
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-tight">Velanture</p>
          <p className="text-[11px] text-emerald-400 leading-tight">Super-Admin Console</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {SUPER_NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-emerald-700 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-3 space-y-1">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-slate-800">
          <ExternalLink className="h-4 w-4" /> Public Portal
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-red-300 hover:bg-red-950/60"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  async function handleResetDemo() {
    if (!confirm("Reset all demo data back to the initial fictional state?")) return;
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
      <aside className="hidden lg:block w-64 shrink-0 bg-slate-950 text-white sticky top-0 h-screen">
        {sidebar}
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-slate-950 text-white h-full shadow-xl">{sidebar}</div>
          <div className="flex-1 bg-slate-900/50" onClick={() => setOpen(false)} />
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
          <span>
            <strong>Demo Mode:</strong> Velanture control plane running on simulated file-backed demo state.
          </span>
          <button
            onClick={handleResetDemo}
            className="rounded border border-amber-300 bg-white px-2 py-0.5 font-medium text-amber-900 hover:bg-amber-100"
          >
            Reset Demo Data
          </button>
        </div>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen((v) => !v)} className="lg:hidden rounded-lg p-1.5 text-slate-700 hover:bg-slate-100">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Velanture Platform Governance
            </span>
          </div>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Private tenant inventory isolated by default
          </span>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
