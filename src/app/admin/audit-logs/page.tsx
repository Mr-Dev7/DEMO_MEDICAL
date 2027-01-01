"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

interface AuditEntry {
  id: string;
  action: string;
  entityType: string;
  actorEmail: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);

  useEffect(() => {
    fetch("/api/admin/audit-logs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setLogs(d?.logs || []));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
        <p className="text-sm text-slate-600">Immutable record of administrative actions inside your pharmacy.</p>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No audit logs recorded yet.</td></tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-800">{l.action}</td>
                  <td className="px-4 py-3 text-xs">{l.entityType}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{l.actorEmail || "system"}</td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">{l.ipAddress || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
