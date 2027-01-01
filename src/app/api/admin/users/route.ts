import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { createUserSchema } from "@/lib/validations";
import { getClientIp, hashPassword } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request, { permission: "users.manage" });
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    const users = getDemoState().users
      .filter((u) => u.pharmacyId === guard.pharmacyId)
      .map((u) => ({ id: u.id, email: u.email, fullName: u.fullName, phone: u.phone, isActive: u.isActive, lastLoginAt: u.lastLoginAt, createdAt: u.createdAt, roles: u.roles }));
    return NextResponse.json({ mode: "demo", users });
  }

  const users = await prisma.user.findMany({
    where: { pharmacyId: guard.pharmacyId, deletedAt: null },
    select: { id: true, email: true, fullName: true, phone: true, isActive: true, lastLoginAt: true, createdAt: true, userRoles: { include: { role: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ users: users.map((u) => ({ ...u, roles: u.userRoles.map((r) => r.role.name) })) });
}

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "users.manage" });
  if ("error" in guard) return guard.error;
  const body = await request.json().catch(() => null);
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  const email = parsed.data.email.toLowerCase();

  if (isDemoDataMode()) {
    const state = getDemoState();
    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
    }
    const passwordHash = await hashPassword(parsed.data.password);
    const user = {
      id: crypto.randomUUID(),
      pharmacyId: guard.pharmacyId,
      email,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone || null,
      passwordHash,
      roles: [parsed.data.roleName],
      isActive: true,
      lastLoginAt: null,
      failedAttempts: 0,
      lockedUntil: null,
      createdAt: new Date().toISOString(),
    };
    state.users.unshift(user);
    saveDemoState(state);
    appendDemoAudit({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "TENANT_USER_CREATED", entityType: "USER", entityId: user.id, metadata: { role: parsed.data.roleName }, ipAddress: await getClientIp() });
    return NextResponse.json({ mode: "demo", user: { id: user.id, email: user.email, fullName: user.fullName, isActive: user.isActive, roles: user.roles } }, { status: 201 });
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
  const role = await prisma.role.findUnique({ where: { name: parsed.data.roleName } });
  if (!role) return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  const user = await prisma.user.create({
    data: { pharmacyId: guard.pharmacyId, email, fullName: parsed.data.fullName, phone: parsed.data.phone || null, passwordHash: await hashPassword(parsed.data.password), userRoles: { create: { roleId: role.id } } },
    select: { id: true, email: true, fullName: true, isActive: true },
  });
  await writeAuditLog({ pharmacyId: guard.pharmacyId, userId: guard.session.userId, actorEmail: guard.session.email, action: "TENANT_USER_CREATED", entityType: "USER", entityId: user.id, metadata: { role: parsed.data.roleName }, ipAddress: await getClientIp() });
  return NextResponse.json({ user }, { status: 201 });
}
