"use client";

import { Card } from "@/components/ui";

export default function SuperAdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
        <p className="text-sm text-slate-600">Platform-level governance parameters for Velanture PharmaWeb.</p>
      </div>
      <Card className="p-6 space-y-3 text-sm text-slate-700">
        <p><strong>Custom Domain Architecture:</strong> Each tenant supports unique <code>slug</code>, <code>subdomain</code>, and <code>customDomain</code> columns in MySQL for seamless SaaS expansion.</p>
        <p><strong>Regulatory Compliance Mode:</strong> Store disclosures (including optional PTR/PTC lists) remain configurable per pharmacy and never imply government approval.</p>
        <p><strong>Security Policy:</strong> Database-backed opaque sessions, bcrypt password hashing (cost 12), sliding-window login rate limiting, and strict server-side tenant isolation are enforced globally.</p>
      </Card>
    </div>
  );
}
