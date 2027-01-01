"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, Card, Input, Label } from "@/components/ui";
import { ShieldCheck, Lock, Loader2 } from "lucide-react";

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      if (!data.user?.roles?.includes("SUPER_ADMIN")) {
        setError("This portal requires Velanture Super-Admin privileges.");
        await fetch("/api/auth/logout", { method: "POST" });
        return;
      }
      toast.success("Authenticated as Velanture Super-Admin");
      router.push("/super-admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Ensure database and server are running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <Card className="w-full max-w-md p-7 bg-white border-slate-800">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Velanture Super-Admin</h1>
          <p className="mt-1 text-sm text-slate-600">PharmaWeb Multi-Tenant Control Plane</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">Operator Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="superadmin@velanture.example" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Sign In to Control Plane
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          All privileged actions are immutably audited.
        </p>
        <div className="mt-3 text-center text-xs">
          <Link href="/" className="text-emerald-700 hover:underline">← Public Portal</Link>
        </div>
      </Card>
    </div>
  );
}
