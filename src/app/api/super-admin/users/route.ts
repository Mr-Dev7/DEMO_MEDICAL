import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      fullName: true,
      isActive: true,
      lastLoginAt: true,
      pharmacy: { select: { name: true, slug: true } },
      userRoles: { include: { role: { select: { name: true } } } },
    },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      ...u,
      roles: u.userRoles.map((r) => r.role.name),
    })),
  });
}
