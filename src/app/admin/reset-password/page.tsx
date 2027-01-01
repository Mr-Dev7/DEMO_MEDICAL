"use client";

import Link from "next/link";
import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, Card, Input, Label } from "@/components/ui";
import { KeyRound, Loader2 } from "lucide-react";

function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState(params.get("token") || "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password updated. Please sign in.");
        router.push("/admin/login");
      } else {
        toast.error(data.error || "Unable to reset password.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="token">Reset Token</Label>
        <Input id="token" required value={token} onChange={(e) => setToken(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">New Password (min 10 chars, upper/lower/number)</Label>
        <Input id="password" type="password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
        Update Password
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md p-7">
        <h1 className="text-xl font-bold text-slate-900">Set New Password</h1>
        <Suspense fallback={<p className="text-sm text-slate-500 mt-4">Loading...</p>}>
          <ResetForm />
        </Suspense>
        <div className="mt-4 text-center text-xs">
          <Link href="/admin/login" className="text-emerald-700 hover:underline">Back to Sign In</Link>
        </div>
      </Card>
    </div>
  );
}
