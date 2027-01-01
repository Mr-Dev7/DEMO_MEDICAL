"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShieldCheck, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Input, Label } from "@/components/ui";

export default function AdminLoginPage() {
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
      if (data.user?.roles?.includes("SUPER_ADMIN") && !data.user?.pharmacyId) {
        router.push("/super-admin/dashboard");
      } else {
        router.push("/admin/dashboard");
      }
      toast.success("Signed in successfully");
      router.refresh();
    } catch {
      setError("Network error. Ensure database and server are running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4">
      <Card className="w-full max-w-md p-7 shadow-sm border-slate-200">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Pharmacy Admin Sign In</h1>
          <p className="mt-1 text-sm text-slate-600">PharmaWeb by Velanture</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner.lucknow@pharmaweb.example"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link href="/admin/forgot-password" className="text-xs text-emerald-700 hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Sign In
          </Button>
        </form>

        <div className="mt-6 rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600 border border-slate-200">
          <p className="font-semibold text-slate-700">Demo Seed Account (Development Only):</p>
          <p className="font-mono mt-0.5">owner.lucknow@pharmaweb.example</p>
          <p className="text-slate-500 mt-1">See README.md for full local setup & demo credentials.</p>
        </div>

        <div className="mt-4 text-center text-xs">
          <Link href="/" className="text-slate-500 hover:text-emerald-700">
            ← Back to Public Pharmacy Website
          </Link>
        </div>
      </Card>
    </div>
  );
}
