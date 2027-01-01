"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, Input, Label, Badge } from "@/components/ui";
import { formatDate, formatINR } from "@/lib/utils";
import { calculateMarginPercentage } from "@/lib/inventory";
import { Plus, Loader2 } from "lucide-react";

interface Disclosure {
  id: string;
  manufacturerName: string;
  brandName: string;
  genericName: string;
  packSize: string | null;
  ptr: string;
  ptc: string;
  effectiveDate: string;
}

export default function PriceDisclosurePage() {
  const [enabled, setEnabled] = useState(false);
  const [disclosures, setDisclosures] = useState<Disclosure[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    manufacturerName: "",
    brandName: "",
    genericName: "",
    strength: "",
    packSize: "",
    ptr: "",
    ptc: "",
    effectiveDate: new Date().toISOString().slice(0, 10),
  });

  async function load() {
    const res = await fetch("/api/admin/price-disclosure");
    if (res.ok) {
      const json = await res.json();
      setEnabled(Boolean(json.enabled));
      setDisclosures(json.disclosures || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/price-disclosure")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) {
          setEnabled(Boolean(json.enabled));
          setDisclosures(json.disclosures || []);
        }
      });
    return () => { active = false; };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/price-disclosure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ptr: Number(form.ptr),
          ptc: Number(form.ptc),
          isPublicVisible: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to add price entry");
      toast.success("Price disclosure entry added.");
      setForm({ ...form, manufacturerName: "", brandName: "", genericName: "", ptr: "", ptc: "" });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error adding disclosure");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">PTR / PTC Price Disclosure</h1>
          <p className="text-sm text-slate-600">
            Conditional module for eligible hospital pharmacies. Enable or disable in Settings.
          </p>
        </div>
        <Badge variant={enabled ? "emerald" : "slate"}>{enabled ? "Publicly Enabled" : "Disabled"}</Badge>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">Generic</th>
              <th className="px-4 py-3">Manufacturer</th>
              <th className="px-4 py-3 text-right">PTR</th>
              <th className="px-4 py-3 text-right">PTC</th>
              <th className="px-4 py-3 text-right">Margin</th>
              <th className="px-4 py-3">Effective</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {disclosures.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-slate-500">No PTR/PTC entries yet.</td></tr>
            ) : (
              disclosures.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3 font-medium">{d.brandName}</td>
                  <td className="px-4 py-3">{d.genericName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{d.manufacturerName}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(d.ptr)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-800">{formatINR(d.ptc)}</td>
                  <td className="px-4 py-3 text-right text-xs">{calculateMarginPercentage(d.ptr, d.ptc)}%</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDate(d.effectiveDate)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      <Card className="p-6 max-w-3xl">
        <h2 className="font-semibold text-slate-900 mb-4">Add PTR / PTC Entry</h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="manufacturerName">Manufacturer *</Label>
            <Input id="manufacturerName" required value={form.manufacturerName} onChange={(e) => setForm({ ...form, manufacturerName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="brandName">Brand Name *</Label>
            <Input id="brandName" required value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="genericName">Generic Name *</Label>
            <Input id="genericName" required value={form.genericName} onChange={(e) => setForm({ ...form, genericName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="packSize">Pack Size</Label>
            <Input id="packSize" value={form.packSize} onChange={(e) => setForm({ ...form, packSize: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ptr">PTR (INR) *</Label>
            <Input id="ptr" type="number" step="0.01" min="0.01" required value={form.ptr} onChange={(e) => setForm({ ...form, ptr: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ptc">PTC (INR) *</Label>
            <Input id="ptc" type="number" step="0.01" min="0.01" required value={form.ptc} onChange={(e) => setForm({ ...form, ptc: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="effectiveDate">Effective Date *</Label>
            <Input id="effectiveDate" type="date" required value={form.effectiveDate} onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add Price Disclosure
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
