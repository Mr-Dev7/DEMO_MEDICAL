import { NextResponse } from "next/server";
import { appendDemoAudit, isDemoDataMode, resetDemoState } from "@/lib/demo-store";
import { getClientIp, getCurrentSession, verifyCsrfOrigin } from "@/lib/auth";

export async function POST(request: Request) {
  if (!isDemoDataMode()) {
    return NextResponse.json({ error: "Demo reset is disabled outside demo mode." }, { status: 403 });
  }
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = await getCurrentSession();
  const ip = await getClientIp();
  resetDemoState();
  appendDemoAudit({
    pharmacyId: session?.pharmacyId ?? null,
    userId: session?.userId ?? null,
    actorEmail: session?.email ?? "anonymous-demo",
    action: "DEMO_DATA_RESET",
    entityType: "SYSTEM",
    entityId: null,
    ipAddress: ip,
  });
  return NextResponse.json({ success: true, message: "Demo data reset to initial fictional state." });
}
