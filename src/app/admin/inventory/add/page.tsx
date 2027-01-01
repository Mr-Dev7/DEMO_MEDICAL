"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, Card, Input, Label, Select } from "@/components/ui";
import { Loader2, PlusCircle } from "lucide-react";

export default function AddMedicinePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    brandName: "",
    genericName: "",
    composition: "",
    categoryName: "Pain & Fever",
    manufacturerName: "",
    dosageForm: "Tablet",
    strength: "",
    packSize: "",
    batchNumber: "",
    expiryDate: "",
    internalQuantity: "0",
    lowStockThreshold: "10",
    purchaseCost: "",
    mrp: "",
    availabilityStatus: "IN_STOCK",
    isPublicVisible: true,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          internalQuantity: Number(form.internalQuantity),
          lowStockThreshold: Number(form.lowStockThreshold),
          purchaseCost: form.purchaseCost ? Number(form.purchaseCost) : undefined,
          mrp: form.mrp ? Number(form.mrp) : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to add medicine");
      toast.success("Medicine added to inventory.");
      router.push("/admin/inventory");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error adding medicine");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add Medicine</h1>
        <p className="text-sm text-slate-600">Internal batch and procurement fields are never shown publicly.</p>
      </div>
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="name">Medicine Display Name *</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Paracetamol 500mg Tablet" />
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
            <Label htmlFor="categoryName">Category</Label>
            <Input id="categoryName" value={form.categoryName} onChange={(e) => setForm({ ...form, categoryName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="manufacturerName">Manufacturer</Label>
            <Input id="manufacturerName" value={form.manufacturerName} onChange={(e) => setForm({ ...form, manufacturerName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dosageForm">Dosage Form</Label>
            <Input id="dosageForm" value={form.dosageForm} onChange={(e) => setForm({ ...form, dosageForm: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="strength">Strength</Label>
            <Input id="strength" value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="packSize">Pack Size</Label>
            <Input id="packSize" value={form.packSize} onChange={(e) => setForm({ ...form, packSize: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="availabilityStatus">Public Availability Status *</Label>
            <Select id="availabilityStatus" value={form.availabilityStatus} onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}>
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
              <option value="ON_ORDER">On Order</option>
            </Select>
          </div>

          <div className="sm:col-span-2 pt-3 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800">Private Internal Inventory Fields</h3>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="batchNumber">Batch Number (Private)</Label>
            <Input id="batchNumber" value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="expiryDate">Expiry Date (Private)</Label>
            <Input id="expiryDate" type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="internalQuantity">Internal Quantity *</Label>
            <Input id="internalQuantity" type="number" min={0} required value={form.internalQuantity} onChange={(e) => setForm({ ...form, internalQuantity: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
            <Input id="lowStockThreshold" type="number" min={0} value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="purchaseCost">Purchase Cost (INR)</Label>
            <Input id="purchaseCost" type="number" step="0.01" min={0} value={form.purchaseCost} onChange={(e) => setForm({ ...form, purchaseCost: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="mrp">MRP (INR)</Label>
            <Input id="mrp" type="number" step="0.01" min={0} value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2 pt-2">
            <input
              id="isPublicVisible"
              type="checkbox"
              checked={form.isPublicVisible}
              onChange={(e) => setForm({ ...form, isPublicVisible: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            <Label htmlFor="isPublicVisible">Disclose availability status on public pharmacy website</Label>
          </div>
          <div className="sm:col-span-2 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
              Save Medicine
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
