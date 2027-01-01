"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, Input, Label, StatusBadge, Textarea } from "@/components/ui";
import { Plus, Loader2 } from "lucide-react";

interface PharmacistRecord {
  id: string;
  fullName: string;
  registrationNumber: string;
  registrationCouncil: string;
  registrationState: string;
  qualification: string | null;
  photoUrl: string | null;
  verificationStatus: string;
  isActive: boolean;
}

export default function AdminPharmacistPage() {
  const [pharmacists, setPharmacists] = useState<PharmacistRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    registrationNumber: "",
    registrationCouncil: "UP State Pharmacy Council",
    registrationState: "Uttar Pradesh",
    qualification: "B.Pharm",
    bio: "",
    isActive: true,
    isPrimary: true,
  });

  async function load() {
    const res = await fetch("/api/admin/pharmacist");
    if (res.ok) {
      const json = await res.json();
      setPharmacists(json.pharmacists || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/pharmacist")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) setPharmacists(json.pharmacists || []);
      });
    return () => { active = false; };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/pharmacist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to add pharmacist");
      toast.success("Pharmacist record created.");
      setForm({ ...form, fullName: "", registrationNumber: "", bio: "" });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error adding pharmacist");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pharmacist Management</h1>
        <p className="text-sm text-slate-600">Manage registered pharmacists, registration numbers, and verification status.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {pharmacists.map((ph) => (
          <Card key={ph.id} className="p-5 flex gap-4 items-start">
            <img
              src={ph.photoUrl || "/images/pharmacist-placeholder.svg"}
              alt={ph.fullName}
              className="h-16 w-16 rounded-xl border border-slate-200 object-cover bg-emerald-50"
            />
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-900 truncate">{ph.fullName}</h3>
                <StatusBadge status={ph.verificationStatus} />
              </div>
              <p className="text-xs text-slate-600">{ph.qualification || "Registered Pharmacist"}</p>
              <p className="font-mono text-xs text-emerald-700">{ph.registrationNumber}</p>
              <p className="text-xs text-slate-500">{ph.registrationCouncil}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6 max-w-3xl">
        <h2 className="font-semibold text-slate-900 mb-4">Register Pharmacist</h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full Name *</Label>
            <Input id="fullName" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="registrationNumber">Registration Number *</Label>
            <Input id="registrationNumber" required value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="registrationCouncil">Registration Council *</Label>
            <Input id="registrationCouncil" required value={form.registrationCouncil} onChange={(e) => setForm({ ...form, registrationCouncil: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qualification">Qualification</Label>
            <Input id="qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="bio">Short Bio</Label>
            <Textarea id="bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add Pharmacist
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
