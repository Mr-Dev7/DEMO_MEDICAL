import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    const publications = state.publications
      .filter((p) => p.pharmacyId === guard.pharmacyId)
      .map((p) => ({
        ...p,
        publishedBy: { fullName: p.publishedByName, email: p.publishedByEmail },
      }));
    const currentPublicItemCount = state.inventory.filter(
      (i) => i.pharmacyId === guard.pharmacyId && !i.isArchived && i.isPublicVisible,
    ).length;
    return NextResponse.json({ mode: "demo", publications, currentPublicItemCount });
  }

  const [publications, draftCount] = await Promise.all([
    prisma.stockPublication.findMany({
      where: { pharmacyId: guard.pharmacyId },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: { publishedBy: { select: { fullName: true, email: true } } },
    }),
    prisma.inventoryItem.count({
      where: { pharmacyId: guard.pharmacyId, isPublicVisible: true, medicine: { isArchived: false } },
    }),
  ]);
  return NextResponse.json({ publications, currentPublicItemCount: draftCount });
}
