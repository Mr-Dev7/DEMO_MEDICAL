"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, Input, Label, Textarea } from "@/components/ui";
import { Loader2, Save } from "lucide-react";

export default function AdminProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    tagline: "",
    description: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    district: "",
    state: "Uttar Pradesh",
    postalCode: "",
    phone: "",
    alternatePhone: "",
    email: "",
    openingHours: "",
    mapUrl: "",
    licenceHolder: "",
  });

  useEffect(() => {
    fetch("/api/admin/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.pharmacy) {
          const p = d.pharmacy.profile || {};
          setForm({
            name: d.pharmacy.name || "",
            tagline: p.tagline || "",
            description: p.description || "",
            addressLine1: p.addressLine1 || "",
            addressLine2: p.addressLine2 || "",
            city: p.city || "",
            district: p.district || "",
            state: p.state || "Uttar Pradesh",
            postalCode: p.postalCode || "",
            phone: p.phone || "",
            alternatePhone: p.alternatePhone || "",
            email: p.email || "",
            openingHours: p.openingHours || "",
            mapUrl: p.mapUrl || "",
            licenceHolder: p.licenceHolder || "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save profile");
      toast.success("Pharmacy profile updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error saving profile");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="py-12 text-center text-slate-500">Loading profile...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pharmacy Profile</h1>
        <p className="text-sm text-slate-600">Details shown on your public pharmacy website and footer.</p>
      </div>
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="name">Pharmacy Name *</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="tagline">Tagline</Label>
            <Input id="tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="licenceHolder">Licence Holder *</Label>
            <Input id="licenceHolder" required value={form.licenceHolder} onChange={(e) => setForm({ ...form, licenceHolder: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Public Email *</Label>
            <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="postalCode">PIN Code (6 digits) *</Label>
            <Input id="postalCode" required pattern="\d{6}" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="addressLine1">Address Line 1 *</Label>
            <Input id="addressLine1" required value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="city">City *</Label>
            <Input id="city" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="state">State *</Label>
            <Input id="state" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="openingHours">Opening Hours *</Label>
            <Input id="openingHours" required value={form.openingHours} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="mapUrl">Map Link (URL)</Label>
            <Input id="mapUrl" type="url" value={form.mapUrl} onChange={(e) => setForm({ ...form, mapUrl: e.target.value })} placeholder="https://maps.google.com/..." />
          </div>
          <div className="sm:col-span-2 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Profile
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
