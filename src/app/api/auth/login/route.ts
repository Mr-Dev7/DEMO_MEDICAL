import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validations";
import { createSession, getClientIp, verifyCsrfOrigin, verifyPassword } from "@/lib/auth";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { writeAuditLog } from "@/lib/audit";
import { sanitizeErrorMessage } from "@/lib/utils";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid credentials format.", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const email = parsed.data.email.toLowerCase();
    const ip = await getClientIp();
    const rlKey = `login:${ip}:${email}`;
    const rl = checkRateLimit(rlKey);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
      );
    }

    if (isDemoDataMode()) {
      const state = getDemoState();
      const user = state.users.find((u) => u.email.toLowerCase() === email);
      if (!user || !user.isActive) {
        appendDemoAudit({
          pharmacyId: null,
          userId: null,
          actorEmail: email,
          action: "AUTH_LOGIN_FAILED",
          entityType: "USER",
          entityId: null,
          ipAddress: ip,
          metadata: { reason: "user_not_found_or_inactive" },
        });
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
      }
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        return NextResponse.json(
          { error: "Account temporarily locked due to repeated failed attempts." },
          { status: 423 },
        );
      }
      const ok = await verifyPassword(parsed.data.password, user.passwordHash);
      if (!ok) {
        user.failedAttempts += 1;
        if (user.failedAttempts >= 5) {
          user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
        }
        saveDemoState(state);
        appendDemoAudit({
          pharmacyId: user.pharmacyId,
          userId: user.id,
          actorEmail: email,
          action: "AUTH_LOGIN_FAILED",
          entityType: "USER",
          entityId: user.id,
          ipAddress: ip,
        });
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
      }

      resetRateLimit(rlKey);
      user.failedAttempts = 0;
      user.lockedUntil = null;
      user.lastLoginAt = new Date().toISOString();
      saveDemoState(state);

      await createSession(user.id, request.headers.get("user-agent"));
      const pharmacy = user.pharmacyId ? state.pharmacies.find((p) => p.id === user.pharmacyId) : null;
      appendDemoAudit({
        pharmacyId: user.pharmacyId,
        userId: user.id,
        actorEmail: email,
        action: "AUTH_LOGIN_SUCCESS",
        entityType: "USER",
        entityId: user.id,
        ipAddress: ip,
      });

      return NextResponse.json({
        mode: "demo",
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          pharmacyId: user.pharmacyId,
          pharmacySlug: pharmacy?.slug ?? null,
          pharmacyName: pharmacy?.name ?? null,
          roles: user.roles,
        },
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        pharmacy: { select: { id: true, slug: true, name: true, status: true, deletedAt: true } },
        userRoles: { include: { role: true } },
      },
    });

    if (!user || user.deletedAt || !user.isActive) {
      await writeAuditLog({ actorEmail: email, action: "AUTH_LOGIN_FAILED", entityType: "USER", ipAddress: ip });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      return NextResponse.json({ error: "Account temporarily locked due to repeated failed attempts." }, { status: 423 });
    }
    const ok = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!ok) {
      const nextAttempts = user.failedAttempts + 1;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedAttempts: nextAttempts,
          lockedUntil: nextAttempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    resetRateLimit(rlKey);
    await prisma.user.update({
      where: { id: user.id },
      data: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
    });
    await createSession(user.id, request.headers.get("user-agent"));
    const roles = user.userRoles.map((ur) => ur.role.name);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        pharmacyId: user.pharmacyId,
        pharmacySlug: user.pharmacy?.slug ?? null,
        pharmacyName: user.pharmacy?.name ?? null,
        roles,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: sanitizeErrorMessage(err) }, { status: 500 });
  }
}
