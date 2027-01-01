import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: { pharmacy: { select: { name: true, slug: true } } },
  });

  return NextResponse.json({ logs });
}
