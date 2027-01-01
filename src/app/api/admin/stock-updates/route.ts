import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  const [publications, draftCount] = await Promise.all([
    prisma.stockPublication.findMany({
      where: { pharmacyId: guard.pharmacyId },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        publishedBy: { select: { fullName: true, email: true } },
      },
    }),
    prisma.inventoryItem.count({
      where: { pharmacyId: guard.pharmacyId, isPublicVisible: true, medicine: { isArchived: false } },
    }),
  ]);

  return NextResponse.json({ publications, currentPublicItemCount: draftCount });
}
