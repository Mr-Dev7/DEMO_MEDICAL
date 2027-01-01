"use client";

import { useEffect, useState } from "react";
import { Card, Badge } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

interface PlatformUser {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  lastLoginAt: string | null;
  pharmacy: { name: string } | null;
  roles: string[];
}

export default function SuperAdminUsersPage() {
  const [users, setUsers] = useState<PlatformUser[]>([]);

  useEffect(() => {
    fetch("/api/super-admin/users")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUsers(d?.users || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Platform Users & Roles</h1>
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Tenant</th>
              <th className="px-4 py-3">Roles</th>
              <th className="px-4 py-3">Last Login</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{u.fullName}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{u.pharmacy?.name || "Velanture Platform"}</td>
                <td className="px-4 py-3">{u.roles.map((r) => <Badge key={r} variant="emerald">{r}</Badge>)}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(u.lastLoginAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
