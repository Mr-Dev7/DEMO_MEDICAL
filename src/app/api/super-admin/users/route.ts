import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const state = getDemoState();
    return NextResponse.json({
      mode: "demo",
      users: state.users.map((u) => {
        const p = u.pharmacyId ? state.pharmacies.find((x) => x.id === u.pharmacyId) : null;
        return { id: u.id, email: u.email, fullName: u.fullName, isActive: u.isActive, lastLoginAt: u.lastLoginAt, pharmacy: p ? { name: p.name, slug: p.slug } : null, roles: u.roles };
      }),
    });
  }

  const users = await prisma.user.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, select: { id: true, email: true, fullName: true, isActive: true, lastLoginAt: true, pharmacy: { select: { name: true, slug: true } }, userRoles: { include: { role: { select: { name: true } } } } } });
  return NextResponse.json({ users: users.map((u) => ({ ...u, roles: u.userRoles.map((r) => r.role.name) })) });
}
