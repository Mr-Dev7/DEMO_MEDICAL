"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, StatusBadge, Button } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import {
  Building2,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Loader2,
  ArrowUpRight,
  PlusCircle,
  TrendingUp,
} from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

interface SuperDash {
  metrics: {
    totalPharmacies: number;
    activePharmacies: number;
    inactivePharmacies: number;
    pendingVerification: number;
    totalUsers: number;
  };
  recentPharmacies: Array<{
    id: string;
    name: string;
    slug: string;
    type: string;
    status: string;
    lastPublishedAt: string | null;
    profile: { city: string } | null;
  }>;
}

const PIE_COLORS = ["#059669", "#d97706", "#64748B"];

export default function SuperAdminDashboardPage() {
  const [data, setData] = useState<SuperDash | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/super-admin/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-28 text-center text-[#64748B] flex flex-col items-center gap-3"><Loader2 className="h-6 w-6 animate-spin text-[#059669]" /><span className="text-sm font-medium">Loading Velanture control plane...</span></div>;
  }

  if (!data) {
    return (
      <Card className="p-10 text-center space-y-4 max-w-lg mx-auto">
        <p className="text-lg font-bold text-[#102A43]">Super-admin authentication required.</p>
        <Link href="/super-admin/login"><Button variant="navy">Sign In</Button></Link>
      </Card>
    );
  }

  const pieData = [
    { name: "Active", value: data.metrics.activePharmacies },
    { name: "Pending", value: data.metrics.pendingVerification },
    { name: "Inactive", value: data.metrics.inactivePharmacies },
  ].filter((x) => x.value > 0);

  const cityCounts = new Map<string, number>();
  for (const p of data.recentPharmacies) {
    const city = p.profile?.city || "Other";
    cityCounts.set(city, (cityCounts.get(city) ?? 0) + 1);
  }
  const cities = Array.from(cityCounts.entries()).map(([name, count]) => ({ name, count }));

  const activeRate = Math.round(
    (data.metrics.activePharmacies / Math.max(1, data.metrics.totalPharmacies)) * 100,
  );

  return (
    <div className="space-y-6">
      {/* 1. ENTERPRISE CONTROL PLANE BANNER */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1f33] via-[#102A43] to-[#0a3c47] p-6 sm:p-8 text-white shadow-[0_14px_40px_rgba(16,42,67,0.20)]">
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#059669]/20 border border-[#059669]/40 px-3 py-1 text-xs font-semibold text-[#6ee7b7]">
              <TrendingUp className="h-3.5 w-3.5" /> Velanture SaaS Network
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Platform Control Plane
            </h1>
            <p className="text-sm text-slate-300 max-w-xl">
              Governing <strong className="text-white">{data.metrics.totalPharmacies} independent pharmacies</strong> across Uttar Pradesh with{" "}
              <strong className="text-[#6ee7b7]">{data.metrics.totalUsers} authorized operators</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link href="/super-admin/verification">
              <Button variant="outline" size="sm" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white rounded-xl">
                <ShieldCheck className="h-4 w-4" /> Review Queue ({data.metrics.pendingVerification})
              </Button>
            </Link>
            <Link href="/super-admin/pharmacies">
              <Button variant="emerald" size="sm" className="rounded-xl">
                <PlusCircle className="h-4 w-4" /> Onboard Pharmacy
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. ENTERPRISE ANALYTICS BENTO */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Verification Funnel Pipeline */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#102A43]">Verification Pipeline</h2>
            <span className="text-xs font-bold text-[#059669]">{activeRate}% Verified</span>
          </div>
          <div className="space-y-4">
            {[
              { label: "Total Onboarded", count: data.metrics.totalPharmacies, pct: 100, bar: "bg-[#102A43]" },
              { label: "Pending Review", count: data.metrics.pendingVerification, pct: Math.round((data.metrics.pendingVerification / Math.max(1, data.metrics.totalPharmacies)) * 100), bar: "bg-amber-500" },
              { label: "Active & Verified", count: data.metrics.activePharmacies, pct: activeRate, bar: "bg-[#059669]" },
            ].map((stage) => (
              <div key={stage.label} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#102A43]">{stage.label}</span>
                  <span className="font-mono font-bold text-[#64748B]">{stage.count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#F3F8FA] overflow-hidden">
                  <div className={`h-full rounded-full ${stage.bar}`} style={{ width: `${stage.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Tenant Status Donut */}
        <Card className="p-6 flex flex-col justify-between">
          <h2 className="text-sm font-bold text-[#102A43]">Tenant Status Split</h2>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={4}>
                  {pieData.map((_, idx) => <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #DCE7EE" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-around text-xs pt-2 border-t border-[#DCE7EE]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]"><CheckCircle2 className="h-3.5 w-3.5" /> {data.metrics.activePharmacies} Active</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700"><Building2 className="h-3.5 w-3.5" /> {data.metrics.pendingVerification} Pending</span>
          </div>
        </Card>

        {/* Geographic Distribution */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#102A43]">Geographic Presence</h2>
            <MapPin className="h-4 w-4 text-[#087E8B]" />
          </div>
          <div className="space-y-3.5">
            {cities.map((c) => (
              <div key={c.name} className="flex items-center justify-between gap-3 rounded-xl bg-[#F3F8FA] px-3.5 py-2.5">
                <span className="text-xs font-bold text-[#102A43]">{c.name}, UP</span>
                <span className="rounded-full bg-[#e6f4f6] px-2.5 py-0.5 text-xs font-bold text-[#087E8B]">
                  {c.count} store{c.count > 1 ? "s" : ""}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 3. LINEAR-STYLE TENANT DIRECTORY */}
      <Card className="overflow-hidden">
        <div className="p-5 sm:p-6 pb-3 border-b border-[#DCE7EE] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[#102A43]">Registered Pharmacies</h2>
            <p className="text-xs text-[#64748B]">Private internal inventory is excluded from default super-admin inspection.</p>
          </div>
          <Link href="/super-admin/pharmacies" className="text-xs font-bold text-[#087E8B] hover:underline inline-flex items-center gap-1 shrink-0">
            All Stores <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[680px]">
            <thead className="border-b border-[#DCE7EE] bg-[#F3F8FA] text-xs font-bold uppercase tracking-wide text-[#102A43]">
              <tr>
                <th className="px-5 py-3.5">Pharmacy</th>
                <th className="px-5 py-3.5">City</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Last Published</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE7EE]">
              {data.recentPharmacies.map((p) => (
                <tr key={p.id} className="hover:bg-[#F3F8FA]/70 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F7F2] text-xs font-extrabold text-[#059669]">
                        {p.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}
                      </span>
                      <div>
                        <Link href={`/super-admin/pharmacies/${p.id}`} className="font-bold text-[#102A43] hover:text-[#087E8B] hover:underline">
                          {p.name}
                        </Link>
                        <p className="font-mono text-xs text-[#64748B]">/p/{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[#102A43]">{p.profile?.city || "—"}</td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-[#64748B]">{p.type}</td>
                  <td className="px-5 py-3.5 text-xs text-[#64748B]">{formatDateTime(p.lastPublishedAt)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
