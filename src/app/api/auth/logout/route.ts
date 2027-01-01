import { NextResponse } from "next/server";
import { destroySession, getClientIp, getCurrentSession, verifyCsrfOrigin } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = await getCurrentSession();
  const ip = await getClientIp();
  await destroySession();

  if (session) {
    await writeAuditLog({
      pharmacyId: session.pharmacyId,
      userId: session.userId,
      actorEmail: session.email,
      action: "AUTH_LOGOUT",
      entityType: "USER",
      entityId: session.userId,
      ipAddress: ip,
    });
  }

  return NextResponse.json({ success: true });
}
