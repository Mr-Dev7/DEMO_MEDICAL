import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    return NextResponse.json({ mode: "demo", notifications: getDemoState().notifications.filter((n) => n.pharmacyId === guard.pharmacyId) });
  }
  const notifications = await prisma.notification.findMany({ where: { pharmacyId: guard.pharmacyId }, orderBy: { createdAt: "desc" }, take: 30 });
  return NextResponse.json({ notifications });
}

export async function PATCH(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    state.notifications.forEach((n) => { if (n.pharmacyId === guard.pharmacyId) n.isRead = true; });
    saveDemoState(state);
    return NextResponse.json({ success: true, mode: "demo" });
  }
  await prisma.notification.updateMany({ where: { pharmacyId: guard.pharmacyId, isRead: false }, data: { isRead: true } });
  return NextResponse.json({ success: true });
}
