"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, Input, Label, StatusBadge } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { RefreshCw, Loader2 } from "lucide-react";

interface Publication {
  id: string;
  status: string;
  summary: string | null;
  totalItems: number;
  inStockCount: number;
  lowStockCount: number;
  outStockCount: number;
  publishedAt: string | null;
  publishedBy: { fullName: string; email: string } | null;
}

export default function StockUpdatesPage() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [currentCount, setCurrentCount] = useState(0);
  const [summary, setSummary] = useState("");
  const [confirmAccuracy, setConfirmAccuracy] = useState(false);
  const [publishing, setPublishing] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/stock-updates");
    if (res.ok) {
      const json = await res.json();
      setPublications(json.publications || []);
      setCurrentCount(json.currentPublicItemCount || 0);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/stock-updates")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) {
          setPublications(json.publications || []);
          setCurrentCount(json.currentPublicItemCount || 0);
        }
      });
    return () => { active = false; };
  }, []);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setPublishing(true);
    try {
      const res = await fetch("/api/admin/stock-updates/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary, confirmAccuracy }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Publish failed");
      toast.success("Public stock snapshot published.");
      setSummary("");
      setConfirmAccuracy(false);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error publishing stock");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Stock Update & Publication Workflow</h1>
        <p className="text-sm text-slate-600">
          Review and explicitly publish public availability updates. Stock is never silently marked updated.
        </p>
      </div>

      <Card className="p-6 max-w-3xl">
        <h2 className="font-semibold text-slate-900 mb-1">Publish Current Public Stock</h2>
        <p className="text-xs text-slate-600 mb-4">
          Currently <strong>{currentCount}</strong> medicines are marked visible for public disclosure.
        </p>
        <form onSubmit={handlePublish} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="summary">Update Summary Note</Label>
            <Input
              id="summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="e.g. Weekly stock review — updated antibiotics and cardiac stock"
            />
          </div>
          <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmAccuracy}
              onChange={(e) => setConfirmAccuracy(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            <span>I confirm that the public availability statuses reflect our actual inventory as of today.</span>
          </label>
          <Button type="submit" disabled={!confirmAccuracy || publishing}>
            {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Publish Stock Update
          </Button>
        </form>
      </Card>

      <Card className="overflow-x-auto">
        <div className="p-5 pb-3 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Publication History</h2>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Published At</th>
              <th className="px-4 py-3">Summary</th>
              <th className="px-4 py-3">Counts (In / Low / Out)</th>
              <th className="px-4 py-3">Published By</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {publications.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No publications yet.</td></tr>
            ) : (
              publications.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDateTime(p.publishedAt)}</td>
                  <td className="px-4 py-3 text-slate-800">{p.summary || "—"}</td>
                  <td className="px-4 py-3 text-xs font-mono">
                    <span className="text-emerald-700">{p.inStockCount}</span> /{" "}
                    <span className="text-amber-700">{p.lowStockCount}</span> /{" "}
                    <span className="text-red-700">{p.outStockCount}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.publishedBy?.fullName || "System"}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
