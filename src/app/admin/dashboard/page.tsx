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
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-700" /> Loading dashboard...
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="p-8 text-center space-y-4">
        <p className="font-semibold text-slate-900">{error || "Dashboard unavailable"}</p>
        <p className="text-sm text-slate-600">
          Ensure MySQL is running and you are authenticated as a pharmacy user.
        </p>
        <Link href="/admin/login">
          <Button>Go to Sign In</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{data.pharmacy.name}</h1>
          <p className="text-sm text-slate-600">
            Last published update: <strong className="text-slate-900">{formatDateTime(data.pharmacy.lastPublishedAt)}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/inventory/add">
            <Button variant="outline" size="sm">Add Medicine</Button>
          </Link>
          <Link href="/admin/stock-updates">
            <Button size="sm">Publish Stock Update</Button>
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Medicines</span>
            <Package className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{data.metrics.totalMedicines}</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Publicly Available</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{data.metrics.publiclyAvailable}</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Low Stock Items</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-amber-700">{data.metrics.lowStockCount}</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Out of Stock</span>
            <XCircle className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-red-700">{data.metrics.outOfStock}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Inventory Availability Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.statusBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#047857" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Profile Completion</h3>
            <span className="text-lg font-bold text-emerald-700">{data.completion.score}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${data.completion.score}%` }}
            />
          </div>
          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Licence Verification</span>
              <StatusBadge status={data.metrics.licenceVerificationStatus} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Pharmacist Verification</span>
              <StatusBadge status={data.metrics.pharmacistVerificationStatus} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Expiring Within 90 Days</span>
              <span className="font-semibold text-amber-700">{data.metrics.expiringSoonCount}</span>
            </div>
          </div>
          <Link href="/admin/profile" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
            Complete profile <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-emerald-700" /> Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.notifications.length === 0 ? (
              <p className="text-sm text-slate-500">No active notifications.</p>
            ) : (
              data.notifications.map((n) => (
                <div key={n.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="text-sm font-medium text-slate-900">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-700" /> Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.recentActivity.length === 0 ? (
              <p className="text-sm text-slate-500">No activity recorded yet.</p>
            ) : (
              data.recentActivity.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2 last:border-0">
                  <div>
                    <p className="font-medium text-slate-800">{a.action.replace(/_/g, " ")}</p>
                    <p className="text-slate-500">{a.actorEmail || "system"}</p>
                  </div>
                  <span className="text-slate-400 shrink-0">{formatDateTime(a.createdAt)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
