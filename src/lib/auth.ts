import bcrypt from "bcryptjs";
import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { prisma } from "./db";
import { getSessionTtlHours, isCookieSecure } from "./env";
import { getDemoState, isDemoDataMode, resolveDemoSession, saveDemoState } from "./demo-store";

export const SESSION_COOKIE_NAME = "pharmaweb_session";

export type AppRole = "SUPER_ADMIN" | "PHARMACY_OWNER" | "PHARMACY_STAFF" | "PHARMACIST";

export interface AuthenticatedSession {
  sessionId: string;
  userId: string;
  email: string;
  fullName: string;
  pharmacyId: string | null;
  pharmacySlug: string | null;
  pharmacyName: string | null;
  roles: AppRole[];
  permissions: string[];
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  return hdrs.get("x-real-ip")?.slice(0, 64) || "unknown";
}

export function verifyCsrfOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin server/non-browser calls without Origin
  const host = request.headers.get("host");
  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) return true;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (appUrl && originUrl.origin === new URL(appUrl).origin) return true;
    return false;
  } catch {
    return false;
  }
}

export async function createSession(userId: string, userAgent?: string | null): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const token = generateOpaqueToken(32);
  const tokenHash = hashToken(token);
  const ttlHours = getSessionTtlHours();
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);
  const ipAddress = await getClientIp();

  if (isDemoDataMode()) {
    const state = getDemoState();
    state.sessions.push({
      id: crypto.randomUUID(),
      userId,
      tokenHash,
      ipAddress,
      userAgent: userAgent ? userAgent.slice(0, 300) : null,
      expiresAt: expiresAt.toISOString(),
      revokedAt: null,
      createdAt: new Date().toISOString(),
    });
    saveDemoState(state);
  } else {
    await prisma.session.create({
      data: {
        userId,
        tokenHash,
        ipAddress,
        userAgent: userAgent ? userAgent.slice(0, 300) : null,
        expiresAt,
      },
    });
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isCookieSecure(),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return { token, expiresAt };
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (raw) {
    const tokenHash = hashToken(raw);
    if (isDemoDataMode()) {
      const state = getDemoState();
      const s = state.sessions.find((x) => x.tokenHash === tokenHash && !x.revokedAt);
      if (s) {
        s.revokedAt = new Date().toISOString();
        saveDemoState(state);
      }
    } else {
      await prisma.session
        .updateMany({
          where: { tokenHash, revokedAt: null },
          data: { revokedAt: new Date() },
        })
        .catch(() => {});
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentSession(): Promise<AuthenticatedSession | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!raw || raw.length < 32) return null;

    const tokenHash = hashToken(raw);
    if (isDemoDataMode()) {
      return resolveDemoSession(tokenHash);
    }
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            pharmacy: {
              select: { id: true, slug: true, name: true, status: true, deletedAt: true },
            },
            userRoles: {
              include: {
                role: {
                  include: {
                    permissions: {
                      include: { permission: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      return null;
    }

    if (!session.user.isActive || session.user.deletedAt) {
      return null;
    }

    if (session.user.pharmacy?.deletedAt) {
      return null;
    }

    const roles = session.user.userRoles.map((ur) => ur.role.name as AppRole);
    const permissionSet = new Set<string>();
    for (const ur of session.user.userRoles) {
      for (const rp of ur.role.permissions) {
        permissionSet.add(rp.permission.code);
      }
    }

    return {
      sessionId: session.id,
      userId: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      pharmacyId: session.user.pharmacyId,
      pharmacySlug: session.user.pharmacy?.slug ?? null,
      pharmacyName: session.user.pharmacy?.name ?? null,
      roles,
      permissions: Array.from(permissionSet),
    };
  } catch {
    return null;
  }
}

export function hasRole(session: AuthenticatedSession, allowed: AppRole[]): boolean {
  return session.roles.some((r) => allowed.includes(r));
}

export function hasPermission(session: AuthenticatedSession, code: string): boolean {
  if (session.roles.includes("SUPER_ADMIN")) return true;
  return session.permissions.includes(code);
}

/**
 * Enforce tenant ownership strictly on the server.
 * Never trust client-supplied pharmacyId.
 */
export function assertTenantScope(
  session: AuthenticatedSession,
  targetPharmacyId: string,
): boolean {
  if (session.roles.includes("SUPER_ADMIN")) {
    return true;
  }
  return Boolean(session.pharmacyId && session.pharmacyId === targetPharmacyId);
}
