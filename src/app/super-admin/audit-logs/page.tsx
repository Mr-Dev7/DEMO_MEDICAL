"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

interface SuperAuditRow {
  id: string;
  action: string;
  entityType: string;
  actorEmail: string | null;
  ipAddress: string | null;
  createdAt: string;
  pharmacy: { name: string } | null;
}

export default function SuperAdminAuditLogsPage() {
  const [logs, setLogs] = useState<SuperAuditRow[]>([]);

  useEffect(() => {
    fetch("/api/super-admin/audit-logs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setLogs(d?.logs || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Platform Audit Logs</h1>
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Tenant</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-800">{l.action}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{l.pharmacy?.name || "Platform"}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{l.actorEmail || "system"}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{l.ipAddress || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
