"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ArrowUpRight,
  Bell,
  Loader2,
  PlusCircle,
  RefreshCw,
  Upload,
  QrCode,
  FileBadge2,
  ShieldCheck,
  Activity,
  ChevronRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, StatusBadge, Button } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

interface DashboardData {
  pharmacy: {
    name: string;
    slug: string;
    status: string;
    lastPublishedAt: string | null;
  };
  metrics: {
    totalMedicines: number;
    publiclyAvailable: number;
    outOfStock: number;
    lowStockCount: number;
    expiringSoonCount: number;
    expiredCount: number;
    licenceVerificationStatus: string;
    pharmacistVerificationStatus: string;
  };
  completion: {
    score: number;
    completedCount: number;
    totalCount: number;
    missing: string[];
  };
  statusBreakdown: Array<{ name: string; value: number }>;
  recentActivity: Array<{
    id: string;
    action: string;
    actorEmail: string | null;
    createdAt: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    isRead: boolean;
  }>;
}

const CHART_COLORS = ["#059669", "#d97706", "#dc2626", "#087E8B"];

function RadialRing({ value, size = 84, stroke = 8, color = "#2dd4bf" }: { value: number; size?: number; stroke?: number; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const dash = c - (pct / 100) * c;
  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={c}
        strokeDashoffset={dash}
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chartTab, setChartTab] = useState<"distribution" | "volume">("distribution");

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(async (res) => {
        if (res.status === 401) {
          setError("Please sign in to access the pharmacy dashboard.");
          return;
        }
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load dashboard");
        setData(json);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 gap-3 text-[#64748B]">
        <Loader2 className="h-6 w-6 animate-spin text-[#087E8B]" />
        <p className="text-sm font-medium">Loading pharmacy command center...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="p-10 text-center space-y-4 max-w-lg mx-auto">
        <p className="text-lg font-bold text-[#102A43]">{error || "Dashboard unavailable"}</p>
        <p className="text-sm text-[#64748B]">Sign in with a pharmacy owner or staff account to continue.</p>
        <Link href="/admin/login"><Button>Go to Sign In</Button></Link>
      </Card>
    );
  }

  const total = Math.max(1, data.metrics.totalMedicines);
  const stockHealthPct = Math.round((data.metrics.publiclyAvailable / total) * 100);
  const attentionCount = data.metrics.lowStockCount + data.metrics.outOfStock;

  return (
    <div className="space-y-6">
      {/* 1. HERO COMMAND BANNER — Completely new dark architectural composition */}
      <section className="relative overflow-hidden rounded-3xl bg-[#102A43] text-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(16,42,67,0.18)]">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(rgba(45,212,191,0.5) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#087E8B]/35 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669]/20 border border-[#059669]/40 px-3 py-1 font-semibold text-[#6ee7b7]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
                {data.pharmacy.status.replace(/_/g, " ")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 font-medium text-slate-200">
                <Clock className="h-3.5 w-3.5 text-[#2dd4bf]" />
                Published {formatDateTime(data.pharmacy.lastPublishedAt)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              {data.pharmacy.name}
            </h1>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
              Your store stock health is at <strong className="text-white">{stockHealthPct}%</strong> with{" "}
              <strong className="text-[#6ee7b7]">{data.metrics.publiclyAvailable}</strong> publicly available medicines
              {attentionCount > 0 ? (
                <> and <strong className="text-amber-300">{attentionCount} items</strong> needing restock attention.</>
              ) : "."}
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link href="/admin/stock-updates">
                <Button variant="emerald" size="sm" className="rounded-xl">
                  <RefreshCw className="h-4 w-4" /> Publish Stock Update
                </Button>
              </Link>
              <Link href="/admin/inventory/add">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
                >
                  <PlusCircle className="h-4 w-4" /> Add Medicine
                </Button>
              </Link>
              <Link href={`/p/${data.pharmacy.slug}`}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-xl text-[#6ee7b7] hover:bg-white/10 hover:text-white"
                >
                  Live Public Page <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Radial Stock Health Gauge */}
          <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm p-4 sm:p-5 shrink-0 self-start lg:self-center">
            <div className="relative flex items-center justify-center">
              <RadialRing value={stockHealthPct} size={88} stroke={8} color="#2dd4bf" />
              <span className="absolute text-xl font-extrabold text-white">{stockHealthPct}%</span>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2dd4bf]">Stock Health</p>
              <p className="text-sm font-bold text-white mt-0.5">{data.metrics.publiclyAvailable} / {data.metrics.totalMedicines} Ready</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Profile {data.completion.score}% complete</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HAIRLINE-DIVIDED METRIC STRIP (Stripe/Linear style — replaces 4 generic boxes) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#DCE7EE] rounded-2xl border border-[#DCE7EE] bg-white overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>Total Catalog</span>
            <Package className="h-4 w-4 text-[#087E8B]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#102A43]">{data.metrics.totalMedicines}</span>
            <span className="text-[11px] font-medium text-[#64748B]">SKUs</span>
          </div>
          <div className="h-1 w-full rounded-full bg-[#e6f4f6] overflow-hidden">
            <div className="h-full bg-[#087E8B] rounded-full" style={{ width: "100%" }} />
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2 border-l border-[#DCE7EE] lg:border-l-0">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>In Stock</span>
            <CheckCircle2 className="h-4 w-4 text-[#059669]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#059669]">{data.metrics.publiclyAvailable}</span>
            <span className="text-[11px] font-semibold text-[#059669]">{stockHealthPct}%</span>
          </div>
          <div className="h-1 w-full rounded-full bg-[#E6F7F2] overflow-hidden">
            <div className="h-full bg-[#059669] rounded-full" style={{ width: `${stockHealthPct}%` }} />
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>Low Stock</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-amber-700">{data.metrics.lowStockCount}</span>
            <span className="text-[11px] font-medium text-amber-700">reorder soon</span>
          </div>
          <div className="h-1 w-full rounded-full bg-amber-100 overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.round((data.metrics.lowStockCount / total) * 100)}%` }} />
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2 border-l border-[#DCE7EE] lg:border-l-0">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>Out of Stock</span>
            <XCircle className="h-4 w-4 text-red-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-red-700">{data.metrics.outOfStock}</span>
            <span className="text-[11px] font-medium text-red-600">unavailable</span>
          </div>
          <div className="h-1 w-full rounded-full bg-red-100 overflow-hidden">
            <div className="h-full bg-red-500 rounded-full" style={{ width: `${Math.round((data.metrics.outOfStock / total) * 100)}%` }} />
          </div>
        </div>
      </div>

      {/* 3. ASYMMETRIC BENTO GRID: Interactive Chart + Quick Action Tiles */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-bold text-[#102A43]">Stock Analytics & Distribution</h2>
              <p className="text-xs text-[#64748B]">Live breakdown of your pharmacy inventory statuses</p>
            </div>
            <div className="inline-flex rounded-xl border border-[#DCE7EE] bg-[#F3F8FA] p-1 self-start">
              <button
                onClick={() => setChartTab("distribution")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${chartTab === "distribution" ? "bg-white text-[#102A43] shadow-xs" : "text-[#64748B]"}`}
              >
                Donut Split
              </button>
              <button
                onClick={() => setChartTab("volume")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${chartTab === "volume" ? "bg-white text-[#102A43] shadow-xs" : "text-[#64748B]"}`}
              >
                Bar Volume
              </button>
            </div>
          </div>

          {chartTab === "distribution" ? (
            <div className="grid gap-6 sm:grid-cols-2 items-center">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.statusBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={4}
                    >
                      {data.statusBreakdown.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #DCE7EE" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {data.statusBreakdown.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between gap-3 rounded-xl bg-[#F3F8FA] px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                      <span className="text-xs font-semibold text-[#102A43]">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-extrabold text-[#102A43]">{item.value}</span>
                      <span className="ml-1.5 text-[11px] text-[#64748B]">({Math.round((item.value / total) * 100)}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE7EE" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: "#F3F8FA" }} contentStyle={{ borderRadius: "12px", border: "1px solid #DCE7EE" }} />
                  <Bar dataKey="value" fill="#087E8B" radius={[8, 8, 0, 0]} maxBarSize={64} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Right Panel: Quick Launch Actions + Compliance */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-bold text-[#102A43]">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { href: "/admin/inventory/add", label: "Add SKU", icon: PlusCircle, bg: "bg-[#e6f4f6] text-[#087E8B]" },
                { href: "/admin/inventory/import", label: "Bulk CSV", icon: Upload, bg: "bg-[#E6F7F2] text-[#059669]" },
                { href: "/admin/qr-code", label: "QR Posters", icon: QrCode, bg: "bg-slate-100 text-[#102A43]" },
                { href: "/admin/licence", label: "Licence", icon: FileBadge2, bg: "bg-amber-50 text-amber-700" },
              ].map((qa) => {
                const Icon = qa.icon;
                return (
                  <Link
                    key={qa.href}
                    href={qa.href}
                    className="flex flex-col items-start gap-2 rounded-2xl border border-[#DCE7EE] p-3.5 hover:border-[#087E8B]/50 hover:bg-[#F3F8FA] transition-colors"
                  >
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${qa.bg}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-[#102A43]">{qa.label}</span>
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#102A43]">
                <ShieldCheck className="h-4 w-4 text-[#059669]" /> Compliance
              </span>
              <span className="text-xs font-extrabold text-[#059669]">{data.completion.score}%</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Drug Licence</span>
                <StatusBadge status={data.metrics.licenceVerificationStatus} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Pharmacist</span>
                <StatusBadge status={data.metrics.pharmacistVerificationStatus} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Expiry ≤ 90 Days</span>
                <Link href="/admin/reports" className="font-bold text-amber-700 hover:underline inline-flex items-center gap-0.5">
                  {data.metrics.expiringSoonCount} batches <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 4. TIMELINE ROW: Notifications & Activity Stream */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#102A43] flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#087E8B]" /> Alerts & Expiry Monitoring
            </h2>
            <Link href="/admin/reports" className="text-xs font-semibold text-[#087E8B] hover:underline">
              View Reports
            </Link>
          </div>
          <div className="space-y-3 border-l-2 border-[#DCE7EE] pl-4 ml-1.5">
            {data.notifications.length === 0 ? (
              <p className="text-sm text-[#64748B]">No active alerts.</p>
            ) : (
              data.notifications.map((n) => (
                <div key={n.id} className="relative rounded-xl border border-[#DCE7EE] bg-[#F3F8FA]/80 p-3.5">
                  <span className="absolute -left-[22px] top-4 h-2.5 w-2.5 rounded-full bg-[#087E8B] ring-4 ring-white" />
                  <p className="text-sm font-bold text-[#102A43]">{n.title}</p>
                  <p className="mt-0.5 text-xs text-[#64748B] leading-relaxed">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#102A43] flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#059669]" /> Recent Activity Stream
            </h2>
            <Link href="/admin/audit-logs" className="text-xs font-semibold text-[#087E8B] hover:underline">
              Full Audit Log
            </Link>
          </div>
          <div className="divide-y divide-[#DCE7EE]">
            {data.recentActivity.length === 0 ? (
              <p className="text-sm text-[#64748B]">No activity recorded yet.</p>
            ) : (
              data.recentActivity.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-2 w-2 rounded-full bg-[#059669] shrink-0" />
                    <div className="min-w-0">
                      <p className="font-bold text-[#102A43] truncate">{a.action.replace(/_/g, " ")}</p>
                      <p className="truncate text-[#64748B]">{a.actorEmail || "system"}</p>
                    </div>
                  </div>
                  <span className="text-[#64748B] shrink-0">{formatDateTime(a.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
