"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, Input, Label, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { Plus, Loader2 } from "lucide-react";

interface LicenceRecord {
  id: string;
  licenceNumber: string;
  licenceType: string;
  holderName: string;
  issuingAuthority: string;
  validFrom: string;
  validUntil: string;
  verificationStatus: string;
  isPrimary: boolean;
}

export default function AdminLicencePage() {
  const [licences, setLicences] = useState<LicenceRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    licenceNumber: "",
    licenceType: "Form 20 / 21",
    holderName: "",
    issuingAuthority: "Uttar Pradesh Licensing Authority",
    validFrom: "",
    validUntil: "",
    isPrimary: true,
  });

  async function load() {
    const res = await fetch("/api/admin/licence");
    if (res.ok) {
      const json = await res.json();
      setLicences(json.licences || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/licence")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) setLicences(json.licences || []);
      });
    return () => { active = false; };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/licence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to add licence");
      toast.success("Drug licence record added for review.");
      setForm({ ...form, licenceNumber: "", holderName: "", validFrom: "", validUntil: "" });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error adding licence");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Drug Licence Management</h1>
        <p className="text-sm text-slate-600">Maintain licence numbers, validity dates, and verification status.</p>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Licence Number</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Holder</th>
              <th className="px-4 py-3">Validity</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {licences.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No licence records yet.</td></tr>
            ) : (
              licences.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-mono font-medium">{l.licenceNumber}</td>
                  <td className="px-4 py-3">{l.licenceType}</td>
                  <td className="px-4 py-3">{l.holderName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{formatDate(l.validFrom)} → {formatDate(l.validUntil)}</td>
                  <td className="px-4 py-3"><StatusBadge status={l.verificationStatus} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      <Card className="p-6 max-w-3xl">
        <h2 className="font-semibold text-slate-900 mb-4">Add Drug Licence</h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="licenceNumber">Licence Number *</Label>
            <Input id="licenceNumber" required value={form.licenceNumber} onChange={(e) => setForm({ ...form, licenceNumber: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="licenceType">Licence Type *</Label>
            <Input id="licenceType" required value={form.licenceType} onChange={(e) => setForm({ ...form, licenceType: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="holderName">Holder Name *</Label>
            <Input id="holderName" required value={form.holderName} onChange={(e) => setForm({ ...form, holderName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="issuingAuthority">Issuing Authority *</Label>
            <Input id="issuingAuthority" required value={form.issuingAuthority} onChange={(e) => setForm({ ...form, issuingAuthority: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="validFrom">Valid From *</Label>
            <Input id="validFrom" type="date" required value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="validUntil">Valid Until *</Label>
            <Input id="validUntil" type="date" required value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add Licence Record
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
