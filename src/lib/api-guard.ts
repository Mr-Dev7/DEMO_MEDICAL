import { NextResponse } from "next/server";
import {
  getCurrentSession,
  hasPermission,
  hasRole,
  verifyCsrfOrigin,
  type AppRole,
  type AuthenticatedSession,
} from "./auth";

export async function requireTenantSession(
  request: Request,
  options: { permission?: string; roles?: AppRole[]; checkCsrf?: boolean } = {},
): Promise<{ session: AuthenticatedSession; pharmacyId: string } | { error: NextResponse }> {
  if (options.checkCsrf !== false && request.method !== "GET" && request.method !== "HEAD") {
    if (!verifyCsrfOrigin(request)) {
      return {
        error: NextResponse.json({ error: "Invalid request origin." }, { status: 403 }),
      };
    }
  }

  const session = await getCurrentSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }

  if (!session.pharmacyId) {
    return {
      error: NextResponse.json(
        { error: "Tenant pharmacy context required. Use the super-admin portal." },
        { status: 403 },
      ),
    };
  }

  if (options.roles && !hasRole(session, options.roles)) {
    return {
      error: NextResponse.json({ error: "Insufficient role permissions." }, { status: 403 }),
    };
  }

  if (options.permission && !hasPermission(session, options.permission)) {
    return {
      error: NextResponse.json({ error: "Permission denied." }, { status: 403 }),
    };
  }

  return { session, pharmacyId: session.pharmacyId };
}

export async function requireSuperAdminSession(
  request: Request,
): Promise<{ session: AuthenticatedSession } | { error: NextResponse }> {
  if (request.method !== "GET" && request.method !== "HEAD" && !verifyCsrfOrigin(request)) {
    return {
      error: NextResponse.json({ error: "Invalid request origin." }, { status: 403 }),
    };
  }

  const session = await getCurrentSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }

  if (!session.roles.includes("SUPER_ADMIN")) {
    return {
      error: NextResponse.json({ error: "Super-admin access required." }, { status: 403 }),
    };
  }

  return { session };
}
