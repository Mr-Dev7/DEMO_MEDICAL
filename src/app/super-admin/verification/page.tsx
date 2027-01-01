"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, StatusBadge } from "@/components/ui";

interface LicenceQueueItem {
  id: string;
  pharmacyId: string;
  licenceNumber: string;
  verificationStatus: string;
  pharmacy: { name: string };
}

interface PharmacistQueueItem {
  id: string;
  pharmacyId: string;
  fullName: string;
  registrationNumber: string;
  verificationStatus: string;
  pharmacy: { name: string };
}

export default function SuperAdminVerificationPage() {
  const [licences, setLicences] = useState<LicenceQueueItem[]>([]);
  const [pharmacists, setPharmacists] = useState<PharmacistQueueItem[]>([]);

  async function load() {
    const res = await fetch("/api/super-admin/verification");
    if (res.ok) {
      const json = await res.json();
      setLicences(json.licences || []);
      setPharmacists(json.pharmacists || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/super-admin/verification")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) {
          setLicences(json.licences || []);
          setPharmacists(json.pharmacists || []);
        }
      });
    return () => { active = false; };
  }, []);

  async function decide(
    entityType: "LICENCE" | "PHARMACIST",
    entityId: string,
    pharmacyId: string,
    status: "VERIFIED" | "REJECTED",
  ) {
    const res = await fetch("/api/super-admin/verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entityType, entityId, pharmacyId, status }),
    });
    if (res.ok) {
      toast.success(`Marked ${entityType.toLowerCase()} as ${status}`);
      load();
    } else {
      toast.error("Failed to record decision.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Verification Queue</h1>
        <p className="text-sm text-slate-600">Review pharmacy drug licences and pharmacist registrations. All decisions are audited.</p>
      </div>

      <Card className="p-5 space-y-3">
        <h2 className="font-semibold text-slate-900">Drug Licences</h2>
        {licences.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <p className="font-medium text-sm">{l.pharmacy.name}</p>
              <p className="font-mono text-xs text-slate-600">{l.licenceNumber}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={l.verificationStatus} />
              <Button size="sm" variant="secondary" onClick={() => decide("LICENCE", l.id, l.pharmacyId, "VERIFIED")}>Verify</Button>
              <Button size="sm" variant="outline" onClick={() => decide("LICENCE", l.id, l.pharmacyId, "REJECTED")}>Reject</Button>
            </div>
          </div>
        ))}
      </Card>

      <Card className="p-5 space-y-3">
        <h2 className="font-semibold text-slate-900">Registered Pharmacists</h2>
        {pharmacists.map((ph) => (
          <div key={ph.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <p className="font-medium text-sm">{ph.fullName} — {ph.pharmacy.name}</p>
              <p className="font-mono text-xs text-slate-600">{ph.registrationNumber}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={ph.verificationStatus} />
              <Button size="sm" variant="secondary" onClick={() => decide("PHARMACIST", ph.id, ph.pharmacyId, "VERIFIED")}>Verify</Button>
              <Button size="sm" variant="outline" onClick={() => decide("PHARMACIST", ph.id, ph.pharmacyId, "REJECTED")}>Reject</Button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
