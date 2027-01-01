"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, StatusBadge, Button } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { Building2, CheckCircle2, Clock, Users, Loader2 } from "lucide-react";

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
    return <div className="py-20 text-center text-slate-500 flex justify-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> Loading platform overview...</div>;
  }

  if (!data) {
    return (
      <Card className="p-8 text-center space-y-3">
        <p className="font-semibold text-slate-900">Super-admin authentication required.</p>
        <Link href="/super-admin/login"><Button>Sign In</Button></Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
          <p className="text-sm text-slate-600">Velanture PharmaWeb multi-tenant SaaS operations.</p>
        </div>
        <Link href="/super-admin/pharmacies"><Button size="sm">Manage Pharmacies</Button></Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex justify-between text-xs text-slate-500"><span>Total Pharmacies</span><Building2 className="h-4 w-4 text-emerald-700" /></div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{data.metrics.totalPharmacies}</p>
        </Card>
        <Card className="p-5">
          <div className="flex justify-between text-xs text-slate-500"><span>Active</span><CheckCircle2 className="h-4 w-4 text-emerald-600" /></div>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{data.metrics.activePharmacies}</p>
        </Card>
        <Card className="p-5">
          <div className="flex justify-between text-xs text-slate-500"><span>Pending Verification</span><Clock className="h-4 w-4 text-amber-600" /></div>
          <p className="mt-2 text-3xl font-bold text-amber-700">{data.metrics.pendingVerification}</p>
        </Card>
        <Card className="p-5">
          <div className="flex justify-between text-xs text-slate-500"><span>Total Users</span><Users className="h-4 w-4 text-slate-600" /></div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{data.metrics.totalUsers}</p>
        </Card>
      </div>

      <Card className="overflow-x-auto">
        <div className="p-5 pb-3 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Registered Pharmacies</h2>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Pharmacy</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Last Published</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.recentPharmacies.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <Link href={`/super-admin/pharmacies/${p.id}`} className="font-medium text-emerald-800 hover:underline">
                    {p.name}
                  </Link>
                  <p className="font-mono text-xs text-slate-500">/p/{p.slug}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{p.profile?.city || "—"}</td>
                <td className="px-4 py-3 text-xs">{p.type}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(p.lastPublishedAt)}</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
