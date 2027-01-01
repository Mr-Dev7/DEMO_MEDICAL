"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, StatusBadge, Button } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { Building2, CheckCircle2, Clock, Users, Loader2, ArrowRight, PlusCircle } from "lucide-react";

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
    return <div className="py-24 text-center text-[#64748B] flex justify-center gap-2"><Loader2 className="h-5 w-5 animate-spin text-[#087E8B]" /> Loading platform overview...</div>;
  }

  if (!data) {
    return (
      <Card className="p-10 text-center space-y-4 max-w-lg mx-auto">
        <p className="text-lg font-bold text-[#102A43]">Super-admin authentication required.</p>
        <Link href="/super-admin/login"><Button variant="navy">Sign In</Button></Link>
      </Card>
    );
  }

  const cards = [
    { label: "Total Pharmacies", value: data.metrics.totalPharmacies, icon: Building2, tint: "bg-[#e6f4f6] text-[#087E8B]", color: "text-[#102A43]" },
    { label: "Active Tenants", value: data.metrics.activePharmacies, icon: CheckCircle2, tint: "bg-[#E6F7F2] text-[#059669]", color: "text-[#059669]" },
    { label: "Pending Verification", value: data.metrics.pendingVerification, icon: Clock, tint: "bg-amber-50 text-amber-600", color: "text-amber-700" },
    { label: "Platform Users", value: data.metrics.totalUsers, icon: Users, tint: "bg-slate-100 text-[#102A43]", color: "text-[#102A43]" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102A43]">Platform Overview</h1>
          <p className="mt-0.5 text-sm text-[#64748B]">Velanture PharmaWeb multi-tenant SaaS operations.</p>
        </div>
        <Link href="/super-admin/pharmacies">
          <Button size="sm" variant="default">
            <PlusCircle className="h-4 w-4" /> Manage Pharmacies
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">{c.label}</p>
                <p className={`mt-1.5 text-3xl font-extrabold ${c.color}`}>{c.value}</p>
              </div>
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${c.tint}`}>
                <Icon className="h-6 w-6" />
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="p-5 sm:p-6 pb-3 border-b border-[#DCE7EE] flex items-center justify-between gap-3">
          <h2 className="font-bold text-[#102A43]">Registered Pharmacies</h2>
          <Link href="/super-admin/verification" className="text-xs font-semibold text-[#087E8B] hover:underline inline-flex items-center gap-1">
            Review Queue <ArrowRight className="h-3.5 w-3.5" />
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
                <tr key={p.id} className="hover:bg-[#F3F8FA]/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <Link href={`/super-admin/pharmacies/${p.id}`} className="font-semibold text-[#087E8B] hover:underline">
                      {p.name}
                    </Link>
                    <p className="font-mono text-xs text-[#64748B]">/p/{p.slug}</p>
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
