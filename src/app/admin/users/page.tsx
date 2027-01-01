"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, Input, Label, Select, Badge } from "@/components/ui";
import { UserPlus, Loader2 } from "lucide-react";

interface TenantUser {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  roles: string[];
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    roleName: "PHARMACY_STAFF",
  });

  async function load() {
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const json = await res.json();
      setUsers(json.users || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) setUsers(json.users || []);
      });
    return () => { active = false; };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to add user");
      toast.success("Team user created.");
      setForm({ fullName: "", email: "", password: "", roleName: "PHARMACY_STAFF" });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error adding user");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pharmacy Team Users</h1>
        <p className="text-sm text-slate-600">Role-based access control scoped strictly to this pharmacy.</p>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Roles</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium">{u.fullName}</td>
                <td className="px-4 py-3 text-slate-600">{u.email}</td>
                <td className="px-4 py-3">{u.roles.map((r) => <Badge key={r} variant="emerald">{r}</Badge>)}</td>
                <td className="px-4 py-3">{u.isActive ? <Badge variant="emerald">Active</Badge> : <Badge variant="slate">Inactive</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="p-6 max-w-2xl">
        <h2 className="font-semibold text-slate-900 mb-4">Add Team Member</h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full Name *</Label>
            <Input id="fullName" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email *</Label>
            <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Temporary Password (min 10 chars) *</Label>
            <Input id="password" type="password" minLength={10} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="roleName">Role</Label>
            <Select id="roleName" value={form.roleName} onChange={(e) => setForm({ ...form, roleName: e.target.value })}>
              <option value="PHARMACY_STAFF">Pharmacy Staff</option>
              <option value="PHARMACIST">Pharmacist</option>
              <option value="PHARMACY_OWNER">Pharmacy Owner</option>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              Create User
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
