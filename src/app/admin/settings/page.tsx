"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, Input, Label, Select } from "@/components/ui";
import { Save, Loader2 } from "lucide-react";

export default function AdminSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    weeklyReminderEnabled: true,
    reminderDayOfWeek: 1,
    priceDisclosureEnabled: false,
    brandPrimaryColor: "#047857",
    brandAccentColor: "#0f766e",
    templateKey: "emerald-classic",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) {
          setForm({
            weeklyReminderEnabled: Boolean(d.settings.weeklyReminderEnabled),
            reminderDayOfWeek: Number(d.settings.reminderDayOfWeek ?? 1),
            priceDisclosureEnabled: Boolean(d.settings.priceDisclosureEnabled),
            brandPrimaryColor: d.settings.brandPrimaryColor || "#047857",
            brandAccentColor: d.settings.brandAccentColor || "#0f766e",
            templateKey: d.settings.templateKey || "emerald-classic",
          });
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to update settings");
      toast.success("Settings saved.");
    } catch {
      toast.error("Unable to save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pharmacy Settings</h1>
        <p className="text-sm text-slate-600">Configure reminders, optional hospital price disclosure, and branding.</p>
      </div>
      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-5">
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800">
            <input
              type="checkbox"
              checked={form.weeklyReminderEnabled}
              onChange={(e) => setForm({ ...form, weeklyReminderEnabled: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            Enable weekly stock-update reminders
          </label>
          <div className="space-y-1.5">
            <Label htmlFor="reminderDayOfWeek">Reminder Day</Label>
            <Select
              id="reminderDayOfWeek"
              value={form.reminderDayOfWeek}
              onChange={(e) => setForm({ ...form, reminderDayOfWeek: Number(e.target.value) })}
            >
              <option value={1}>Monday</option>
              <option value={2}>Tuesday</option>
              <option value={3}>Wednesday</option>
              <option value={4}>Thursday</option>
              <option value={5}>Friday</option>
              <option value={6}>Saturday</option>
            </Select>
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800">
            <input
              type="checkbox"
              checked={form.priceDisclosureEnabled}
              onChange={(e) => setForm({ ...form, priceDisclosureEnabled: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            Enable conditional PTR/PTC public price list (for eligible hospital pharmacies)
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="brandPrimaryColor">Primary Brand Color</Label>
              <Input id="brandPrimaryColor" type="color" value={form.brandPrimaryColor} onChange={(e) => setForm({ ...form, brandPrimaryColor: e.target.value })} className="h-10 p-1" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="brandAccentColor">Accent Color</Label>
              <Input id="brandAccentColor" type="color" value={form.brandAccentColor} onChange={(e) => setForm({ ...form, brandAccentColor: e.target.value })} className="h-10 p-1" />
            </div>
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Settings
          </Button>
        </form>
      </Card>
    </div>
  );
}
