"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShieldCheck, Lock, Loader2, Eye, EyeOff, CheckCircle2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Input, Label } from "@/components/ui";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      setError("Network error. Ensure the local server is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F3F8FA]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#102A43] p-12 text-white relative overflow-hidden">
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#087E8B]/25 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#087E8B] to-[#059669]">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-lg font-bold leading-tight">PharmaWeb</p>
            <p className="text-xs text-[#6ee7b7] font-medium">by Velanture</p>
          </div>
        </div>

        <div className="relative space-y-6">
          <h2 className="text-3xl font-bold leading-tight">
            Manage your pharmacy profile, inventory, and stock updates in one secure workspace.
          </h2>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
              Strict tenant-isolated inventory & batch privacy
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
              Explicit stock publication & audit history
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
              Instant A4/A5 QR poster generation
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-slate-400">
          Demo environment — fictional sample pharmacies only.
        </p>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-7 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md space-y-6">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#087E8B]">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Public Website
          </Link>

          <Card className="p-6 sm:p-8">
            <div className="mb-6">
              <div className="lg:hidden mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#087E8B] to-[#059669] text-white">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold text-[#102A43]">Pharmacy Admin Sign In</h1>
              <p className="mt-1 text-sm text-[#64748B]">Access your store dashboard, inventory, and QR tools.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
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
                  <Link href="/admin/forgot-password" className="text-xs font-semibold text-[#087E8B] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#102A43] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                Sign In to Dashboard
              </Button>
            </form>

            <div className="mt-6 rounded-xl bg-[#E6F7F2] p-3.5 text-[11px] text-[#102A43] border border-[#b7e4d6]">
              <p className="font-bold text-[#066570]">Demo Pharmacy Account (Lucknow):</p>
              <p className="font-mono mt-0.5 break-all">owner.lucknow@pharmaweb.example</p>
              <p className="text-[#64748B] mt-1">Need super-admin access? <Link href="/super-admin/login" className="font-semibold text-[#087E8B] hover:underline">Velanture Super-Admin</Link></p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
