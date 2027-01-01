import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const [byType, byStatus, publicationsCount] = await Promise.all([
    prisma.pharmacy.groupBy({
      by: ["type"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.pharmacy.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.stockPublication.count({ where: { status: "PUBLISHED" } }),
  ]);

  return NextResponse.json({
    byType: byType.map((r) => ({ name: r.type, count: r._count._all })),
    byStatus: byStatus.map((r) => ({ name: r.status, count: r._count._all })),
    totalPublications: publicationsCount,
  });
}
