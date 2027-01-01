import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    const totalPharmacies = state.pharmacies.length;
    const activePharmacies = state.pharmacies.filter((p) => p.status === "ACTIVE").length;
    const pendingVerification = state.pharmacies.filter((p) => p.status === "PENDING_VERIFICATION").length;
    return NextResponse.json({
      mode: "demo",
      metrics: {
        totalPharmacies,
        activePharmacies,
        inactivePharmacies: Math.max(0, totalPharmacies - activePharmacies - pendingVerification),
        pendingVerification,
        totalUsers: state.users.length,
      },
      recentPharmacies: state.pharmacies.slice(0, 10).map((p) => ({
        id: p.id, name: p.name, slug: p.slug, type: p.type, status: p.status, isDemo: true, lastPublishedAt: p.lastPublishedAt, profile: { city: p.profile.city },
      })),
      recentLogs: state.auditLogs.slice(0, 10),
    });
  }

  const [totalPharmacies, activePharmacies, pendingVerification, totalUsers, recentPharmacies, recentLogs] = await Promise.all([
    prisma.pharmacy.count({ where: { deletedAt: null } }),
    prisma.pharmacy.count({ where: { deletedAt: null, status: "ACTIVE" } }),
    prisma.pharmacy.count({ where: { deletedAt: null, status: "PENDING_VERIFICATION" } }),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.pharmacy.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 6, select: { id: true, name: true, slug: true, type: true, status: true, isDemo: true, lastPublishedAt: true, profile: { select: { city: true } } } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  return NextResponse.json({
    metrics: { totalPharmacies, activePharmacies, inactivePharmacies: Math.max(0, totalPharmacies - activePharmacies - pendingVerification), pendingVerification, totalUsers },
    recentPharmacies,
    recentLogs,
  });
}
