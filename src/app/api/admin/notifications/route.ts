import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  const notifications = await prisma.notification.findMany({
    where: { pharmacyId: guard.pharmacyId },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json({ notifications });
}

export async function PATCH(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  await prisma.notification.updateMany({
    where: { pharmacyId: guard.pharmacyId, isRead: false },
    data: { isRead: true },
  });

  return NextResponse.json({ success: true });
}
