import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request, { permission: "audit.read" });
  if ("error" in guard) return guard.error;

  const logs = await prisma.auditLog.findMany({
    where: { pharmacyId: guard.pharmacyId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ logs });
}
