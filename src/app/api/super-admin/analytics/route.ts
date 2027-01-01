import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    const byType = new Map<string, number>();
    const byStatus = new Map<string, number>();
    for (const p of state.pharmacies) {
      byType.set(p.type, (byType.get(p.type) ?? 0) + 1);
      byStatus.set(p.status, (byStatus.get(p.status) ?? 0) + 1);
    }
    return NextResponse.json({
      mode: "demo",
      byType: Array.from(byType.entries()).map(([name, count]) => ({ name, count })),
      byStatus: Array.from(byStatus.entries()).map(([name, count]) => ({ name, count })),
      totalPublications: state.publications.length,
    });
  }

  const [byType, byStatus, publicationsCount] = await Promise.all([
    prisma.pharmacy.groupBy({ by: ["type"], where: { deletedAt: null }, _count: { _all: true } }),
    prisma.pharmacy.groupBy({ by: ["status"], where: { deletedAt: null }, _count: { _all: true } }),
    prisma.stockPublication.count({ where: { status: "PUBLISHED" } }),
  ]);
  return NextResponse.json({
    byType: byType.map((r) => ({ name: r.type, count: r._count._all })),
    byStatus: byStatus.map((r) => ({ name: r.status, count: r._count._all })),
    totalPublications: publicationsCount,
  });
}
