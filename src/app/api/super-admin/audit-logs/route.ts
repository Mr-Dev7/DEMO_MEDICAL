import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    return NextResponse.json({
      mode: "demo",
      logs: state.auditLogs.slice(0, 150).map((l) => ({
        ...l,
        pharmacy: l.pharmacyId ? { name: state.pharmacies.find((p) => p.id === l.pharmacyId)?.name ?? "Unknown" } : null,
      })),
    });
  }
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 150, include: { pharmacy: { select: { name: true, slug: true } } } });
  return NextResponse.json({ logs });
}
