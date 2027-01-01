"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, Badge, Button, Input, Label } from "@/components/ui";
import { Globe, ShieldCheck, FileCheck2, Database, Bell, Save, Loader2 } from "lucide-react";

export default function SuperAdminSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [platformName, setPlatformName] = useState("PharmaWeb by Velanture");
  const [defaultReminderDay, setDefaultReminderDay] = useState("Monday");
  const [supportEmail, setSupportEmail] = useState("support@velanture.example");
  const [allowHospitalPriceList, setAllowHospitalPriceList] = useState(true);
  const [requireManualVerify, setRequireManualVerify] = useState(true);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/super-admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "platform.governance",
          value: { platformName, defaultReminderDay, supportEmail, allowHospitalPriceList, requireManualVerify },
          description: "Platform-wide governance defaults",
        }),
      });
      if (!res.ok) throw new Error("Unable to save settings");
      toast.success("Platform governance settings saved.");
    } catch {
      toast.error("Sign in as Super-Admin to save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102A43]">System Settings</h1>
          <p className="mt-0.5 text-sm text-[#64748B]">Enterprise governance, security defaults, and SaaS architecture controls.</p>
        </div>
        <Badge variant="emerald">Demo Governance Mode</Badge>
      </div>

      {/* Status Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5 flex items-start gap-3">
          <div className="rounded-xl bg-[#e6f4f6] p-2.5 text-[#087E8B]"><Globe className="h-5 w-5" /></div>
          <div>
            <p className="text-xs font-semibold text-[#64748B]">Routing Mode</p>
            <p className="font-bold text-sm text-[#102A43] mt-0.5">Slug + Domain Ready</p>
          </div>
        </Card>
        <Card className="p-5 flex items-start gap-3">
          <div className="rounded-xl bg-[#E6F7F2] p-2.5 text-[#059669]"><ShieldCheck className="h-5 w-5" /></div>
          <div>
            <p className="text-xs font-semibold text-[#64748B]">Security Policy</p>
            <p className="font-bold text-sm text-[#102A43] mt-0.5">RBAC + Tenant Strict</p>
          </div>
        </Card>
        <Card className="p-5 flex items-start gap-3">
          <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600"><Database className="h-5 w-5" /></div>
          <div>
            <p className="text-xs font-semibold text-[#64748B]">Active Store</p>
            <p className="font-bold text-sm text-[#102A43] mt-0.5">File-Backed Demo</p>
          </div>
        </Card>
        <Card className="p-5 flex items-start gap-3">
          <div className="rounded-xl bg-[#e6f4f6] p-2.5 text-[#087E8B]"><FileCheck2 className="h-5 w-5" /></div>
          <div>
            <p className="text-xs font-semibold text-[#64748B]">Compliance Mode</p>
            <p className="font-bold text-sm text-[#102A43] mt-0.5">Configurable</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Governance Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="platformName">Platform Display Name</Label>
                  <Input id="platformName" value={platformName} onChange={(e) => setPlatformName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="supportEmail">Support Email</Label>
                  <Input id="supportEmail" type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="reminderDay">Default Weekly Stock Reminder Day</Label>
                  <Input id="reminderDay" value={defaultReminderDay} onChange={(e) => setDefaultReminderDay(e.target.value)} />
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#DCE7EE]">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowHospitalPriceList}
                    onChange={(e) => setAllowHospitalPriceList(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-[#DCE7EE] text-[#087E8B]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#102A43]">Allow conditional PTR/PTC price disclosure module</p>
                    <p className="text-xs text-[#64748B]">Configurable per tenant for eligible hospital pharmacies.</p>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireManualVerify}
                    onChange={(e) => setRequireManualVerify(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-[#DCE7EE] text-[#087E8B]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#102A43]">Require manual review for drug licences & pharmacists</p>
                    <p className="text-xs text-[#64748B]">All verification decisions are recorded in immutable audit logs.</p>
                  </div>
                </label>
              </div>

              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Governance Settings
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#102A43]">
            <Bell className="h-5 w-5 text-[#087E8B]" />
            <h3 className="font-bold">Architecture Summary</h3>
          </div>
          <div className="space-y-3 text-xs text-[#64748B] leading-relaxed">
            <p><strong className="text-[#102A43]">Custom Domains:</strong> Each pharmacy row supports unique <code className="text-[#087E8B]">slug</code>, <code className="text-[#087E8B]">subdomain</code>, and <code className="text-[#087E8B]">customDomain</code> fields.</p>
            <p><strong className="text-[#102A43]">Auth & Sessions:</strong> Database/store-backed SHA-256 opaque session tokens, bcrypt password hashing, CSRF origin checks, and sliding-window login rate limiting.</p>
            <p><strong className="text-[#102A43]">Inventory Privacy:</strong> Private batch numbers, expiry dates, and procurement costs are excluded from both public APIs and default super-admin views.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
