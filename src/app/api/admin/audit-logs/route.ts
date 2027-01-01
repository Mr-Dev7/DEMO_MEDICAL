import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request, { permission: "audit.read" });
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const logs = getDemoState().auditLogs.filter((l) => l.pharmacyId === guard.pharmacyId).slice(0, 100);
    return NextResponse.json({ mode: "demo", logs });
  }
  const logs = await prisma.auditLog.findMany({ where: { pharmacyId: guard.pharmacyId }, orderBy: { createdAt: "desc" }, take: 100 });
  return NextResponse.json({ logs });
}
