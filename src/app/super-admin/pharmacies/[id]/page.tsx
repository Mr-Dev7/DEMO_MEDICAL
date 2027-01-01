"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button, Card, StatusBadge } from "@/components/ui";
import { ArrowLeft } from "lucide-react";

interface PharmacyDetail {
  id: string;
  name: string;
  slug: string;
  type: string;
  status: string;
  templateKey: string;
  priceDisclosureEnabled: boolean;
  profile: { city: string; addressLine1: string; phone: string; email: string } | null;
  licences: Array<{ id: string; licenceNumber: string; verificationStatus: string }>;
  pharmacists: Array<{ id: string; fullName: string; registrationNumber: string; verificationStatus: string }>;
  users: Array<{ id: string; fullName: string; email: string; isActive: boolean }>;
}

export default function SuperAdminPharmacyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [pharmacy, setPharmacy] = useState<PharmacyDetail | null>(null);

  async function load() {
    const res = await fetch(`/api/super-admin/pharmacies/${id}`);
    if (res.ok) {
      const json = await res.json();
      setPharmacy(json.pharmacy);
    }
  }

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetch(`/api/super-admin/pharmacies/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) setPharmacy(json.pharmacy);
      });
    return () => { active = false; };
  }, [id]);

  async function updateStatus(status: string) {
    const res = await fetch(`/api/super-admin/pharmacies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(`Pharmacy status updated to ${status}`);
      load();
    } else {
      toast.error("Failed to update status");
    }
  }

  if (!pharmacy) return <p className="text-sm text-slate-500">Loading pharmacy details...</p>;

  return (
    <div className="space-y-6">
      <Link href="/super-admin/pharmacies">
        <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /> Back to Pharmacies</Button>
      </Link>

      <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{pharmacy.name}</h1>
          <p className="font-mono text-xs text-slate-500">/p/{pharmacy.slug} · {pharmacy.type}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={pharmacy.status} />
          <Button size="sm" variant="secondary" onClick={() => updateStatus("ACTIVE")}>Activate</Button>
          <Button size="sm" variant="outline" onClick={() => updateStatus("INACTIVE")}>Deactivate</Button>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-5 space-y-2 text-sm">
          <h2 className="font-semibold text-slate-900">Licences</h2>
          {pharmacy.licences.map((l) => (
            <div key={l.id} className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="font-mono text-xs">{l.licenceNumber}</span>
              <StatusBadge status={l.verificationStatus} />
            </div>
          ))}
        </Card>
        <Card className="p-5 space-y-2 text-sm">
          <h2 className="font-semibold text-slate-900">Pharmacists</h2>
          {pharmacy.pharmacists.map((ph) => (
            <div key={ph.id} className="flex justify-between items-center border-b border-slate-100 pb-2">
              <div>
                <p className="font-medium">{ph.fullName}</p>
                <p className="font-mono text-xs text-slate-500">{ph.registrationNumber}</p>
              </div>
              <StatusBadge status={ph.verificationStatus} />
            </div>
          ))}
        </Card>
      </div>
      <p className="text-xs text-slate-500">
        Private medicine inventory (batch numbers, purchase cost, internal counts) is intentionally excluded from default super-admin inspection.
      </p>
    </div>
  );
}
