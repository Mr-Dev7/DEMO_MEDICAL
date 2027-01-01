"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, Card, Input, Label, Badge } from "@/components/ui";
import { ShieldCheck, Lock, Loader2, Eye, EyeOff, ArrowLeft, CheckCircle2, Globe } from "lucide-react";

export default function SuperAdminLoginPage() {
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
      if (!data.user?.roles?.includes("SUPER_ADMIN")) {
        setError("This portal requires Velanture Super-Admin privileges.");
        await fetch("/api/auth/logout", { method: "POST" });
        return;
      }
      toast.success("Authenticated as Velanture Super-Admin");
      router.push("/super-admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Ensure the local server is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#102A43]">
      {/* Left Enterprise Control Plane Panel */}
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-12 text-white relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#087E8B]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#059669]/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#087E8B] to-[#059669] shadow-md">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-lg font-bold leading-tight">Velanture</p>
            <p className="text-xs text-[#2dd4bf] font-semibold">PharmaWeb SaaS Control Plane</p>
          </div>
        </div>

        <div className="relative space-y-6 max-w-lg">
          <Badge className="bg-white/10 text-[#6ee7b7] ring-white/20">
            <Globe className="h-3.5 w-3.5" /> Multi-Tenant Operations
          </Badge>
          <h2 className="text-4xl font-extrabold leading-tight">
            Enterprise governance for independent pharmacy networks.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Onboard new pharmacies, review licence and pharmacist verification queues, configure website templates, and monitor audited platform activity from one secure console.
          </p>
          <ul className="space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
              Role-isolated governance with immutable audit logs
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
              Private store inventory remains excluded by default
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
              Custom domain & multi-branch SaaS architecture
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-slate-400">
          © {new Date().getFullYear()} Velanture · PharmaWeb Platform
        </p>
      </div>

      {/* Right Login Card */}
      <div className="lg:col-span-6 flex items-center justify-center bg-[#F3F8FA] p-4 sm:p-8 lg:rounded-l-[2.5rem]">
        <div className="w-full max-w-md space-y-6">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#087E8B]">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Public Portal
          </Link>

          <Card className="p-6 sm:p-8">
            <div className="mb-6">
              <div className="lg:hidden mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#102A43] text-[#2dd4bf]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold text-[#102A43]">Velanture Super-Admin</h1>
              <p className="mt-1 text-sm text-[#64748B]">Sign in with your operator credentials.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
                  {error}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">Operator Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="superadmin@velanture.example"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter operator password"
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
              <Button type="submit" size="lg" variant="navy" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                Sign In to Control Plane
              </Button>
            </form>

            <div className="mt-6 rounded-xl bg-[#F3F8FA] p-3.5 text-[11px] text-[#64748B] border border-[#DCE7EE]">
              <p className="font-bold text-[#102A43]">Demo Operator Account:</p>
              <p className="font-mono mt-0.5 text-[#087E8B] break-all">superadmin@velanture.example</p>
              <p className="mt-1">All privileged actions are immutably audited.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
