"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ArrowRight,
  Bell,
  Loader2,
  PlusCircle,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, StatusBadge, Button } from "@/components/ui";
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

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      <div className="flex items-center justify-center py-24 text-[#64748B] gap-2.5">
        <Loader2 className="h-5 w-5 animate-spin text-[#087E8B]" /> Loading pharmacy dashboard...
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

  const statCards = [
    { label: "Total Medicines", value: data.metrics.totalMedicines, icon: Package, tint: "bg-[#e6f4f6] text-[#087E8B]", valueColor: "text-[#102A43]" },
    { label: "Publicly Available", value: data.metrics.publiclyAvailable, icon: CheckCircle2, tint: "bg-[#E6F7F2] text-[#059669]", valueColor: "text-[#059669]" },
    { label: "Low Stock Items", value: data.metrics.lowStockCount, icon: AlertTriangle, tint: "bg-amber-50 text-amber-600", valueColor: "text-amber-700" },
    { label: "Out of Stock", value: data.metrics.outOfStock, icon: XCircle, tint: "bg-red-50 text-red-600", valueColor: "text-red-700" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102A43]">{data.pharmacy.name}</h1>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Last published update: <strong className="text-[#102A43]">{formatDateTime(data.pharmacy.lastPublishedAt)}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/inventory/add">
            <Button variant="outline" size="sm">
              <PlusCircle className="h-4 w-4 text-[#087E8B]" /> Add Medicine
            </Button>
          </Link>
          <Link href="/admin/stock-updates">
            <Button size="sm" variant="emerald">
              <RefreshCw className="h-4 w-4" /> Publish Stock Update
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">{s.label}</p>
                <p className={`mt-1.5 text-3xl font-extrabold ${s.valueColor}`}>{s.value}</p>
              </div>
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${s.tint}`}>
                <Icon className="h-6 w-6" />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Inventory Availability Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.statusBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE7EE" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#F3F8FA" }} contentStyle={{ borderRadius: "12px", border: "1px solid #DCE7EE" }} />
                <Bar dataKey="value" fill="#087E8B" radius={[8, 8, 0, 0]} maxBarSize={64} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#102A43]">Profile Completion</h3>
              <span className="text-xl font-extrabold text-[#059669]">{data.completion.score}%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#E6F7F2] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#087E8B] to-[#059669] transition-all"
                style={{ width: `${data.completion.score}%` }}
              />
            </div>
            <div className="space-y-3 pt-3 border-t border-[#DCE7EE] text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Licence Verification</span>
                <StatusBadge status={data.metrics.licenceVerificationStatus} />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Pharmacist Verification</span>
                <StatusBadge status={data.metrics.pharmacistVerificationStatus} />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Expiring ≤ 90 Days</span>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-amber-700 border border-amber-200">
                  {data.metrics.expiringSoonCount} batches
                </span>
              </div>
            </div>
          </div>
          <Link href="/admin/profile" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#087E8B] hover:underline">
            Manage pharmacy profile <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#087E8B]" /> Notifications & Reminders
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.notifications.length === 0 ? (
              <p className="text-sm text-[#64748B]">No active notifications.</p>
            ) : (
              data.notifications.map((n) => (
                <div key={n.id} className="rounded-xl border border-[#DCE7EE] bg-[#F3F8FA] p-3.5">
                  <p className="text-sm font-semibold text-[#102A43]">{n.title}</p>
                  <p className="mt-0.5 text-xs text-[#64748B] leading-relaxed">{n.message}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#087E8B]" /> Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentActivity.length === 0 ? (
              <p className="text-sm text-[#64748B]">No activity recorded yet.</p>
            ) : (
              data.recentActivity.map((a) => (
                <div key={a.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs border-b border-[#DCE7EE] pb-2.5 last:border-0">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#102A43]">{a.action.replace(/_/g, " ")}</p>
                    <p className="truncate text-[#64748B]">{a.actorEmail || "system"}</p>
                  </div>
                  <span className="text-[#64748B] shrink-0">{formatDateTime(a.createdAt)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
