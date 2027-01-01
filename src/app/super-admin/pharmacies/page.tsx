"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button, Card, Input, Label, Select, StatusBadge } from "@/components/ui";
import { Plus, Loader2 } from "lucide-react";

interface PharmacyRow {
  id: string;
  name: string;
  slug: string;
  type: string;
  status: string;
  templateKey: string;
  profile: { city: string; email: string } | null;
}

export default function SuperAdminPharmaciesPage() {
  const [pharmacies, setPharmacies] = useState<PharmacyRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    type: "RETAIL",
    city: "",
    addressLine1: "",
    postalCode: "",
    phone: "",
    email: "",
    licenceHolder: "",
    ownerName: "",
    ownerEmail: "",
    ownerPassword: "",
  });

  async function load() {
    const res = await fetch("/api/super-admin/pharmacies");
    if (res.ok) {
      const json = await res.json();
      setPharmacies(json.pharmacies || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/super-admin/pharmacies")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) setPharmacies(json.pharmacies || []);
      });
    return () => { active = false; };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/super-admin/pharmacies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to create pharmacy");
      toast.success("Pharmacy tenant created.");
      setForm({
        name: "", slug: "", type: "RETAIL", city: "", addressLine1: "", postalCode: "",
        phone: "", email: "", licenceHolder: "", ownerName: "", ownerEmail: "", ownerPassword: "",
      });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error creating pharmacy");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pharmacy Tenants</h1>
        <p className="text-sm text-slate-600">Onboard independent pharmacies with isolated data and unique public URLs.</p>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Public Slug</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pharmacies.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <Link href={`/super-admin/pharmacies/${p.id}`} className="font-medium text-emerald-800 hover:underline">
                    {p.name}
                  </Link>
                </td>
                <td className="px-4 py-3 font-mono text-xs">/p/{p.slug}</td>
                <td className="px-4 py-3 text-xs">{p.type}</td>
                <td className="px-4 py-3 text-slate-600">{p.profile?.city || "—"}</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="p-6 max-w-4xl">
        <h2 className="font-semibold text-slate-900 mb-4">Onboard New Pharmacy</h2>
        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Pharmacy Name *</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="slug">URL Slug *</Label>
            <Input id="slug" required placeholder="city-pharmacy-up" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="type">Type</Label>
            <Select id="type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="RETAIL">Retail</option>
              <option value="HOSPITAL">Hospital</option>
              <option value="WHOLESALE">Wholesale</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="licenceHolder">Licence Holder *</Label>
            <Input id="licenceHolder" required value={form.licenceHolder} onChange={(e) => setForm({ ...form, licenceHolder: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="addressLine1">Address *</Label>
            <Input id="addressLine1" required value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="city">City *</Label>
            <Input id="city" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="postalCode">PIN Code *</Label>
            <Input id="postalCode" required pattern="\d{6}" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Pharmacy Email *</Label>
            <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="sm:col-span-2 pt-2 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-700">Optional Initial Owner Account</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ownerName">Owner Name</Label>
            <Input id="ownerName" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ownerEmail">Owner Email</Label>
            <Input id="ownerEmail" type="email" value={form.ownerEmail} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="ownerPassword">Owner Password (min 10 chars)</Label>
            <Input id="ownerPassword" type="password" value={form.ownerPassword} onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Create Pharmacy Tenant
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
