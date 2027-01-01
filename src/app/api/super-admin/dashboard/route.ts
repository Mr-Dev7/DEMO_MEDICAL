import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const [
    totalPharmacies,
    activePharmacies,
    pendingVerification,
    totalUsers,
    recentPharmacies,
    recentLogs,
  ] = await Promise.all([
    prisma.pharmacy.count({ where: { deletedAt: null } }),
    prisma.pharmacy.count({ where: { deletedAt: null, status: "ACTIVE" } }),
    prisma.pharmacy.count({ where: { deletedAt: null, status: "PENDING_VERIFICATION" } }),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.pharmacy.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        status: true,
        isDemo: true,
        lastPublishedAt: true,
        profile: { select: { city: true } },
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const inactivePharmacies = totalPharmacies - activePharmacies - pendingVerification;

  return NextResponse.json({
    metrics: {
      totalPharmacies,
      activePharmacies,
      inactivePharmacies: Math.max(0, inactivePharmacies),
      pendingVerification,
      totalUsers,
    },
    recentPharmacies,
    recentLogs,
  });
}
