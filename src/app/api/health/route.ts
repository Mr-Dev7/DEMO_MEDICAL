import { NextResponse } from "next/server";
import { isDatabaseAvailable } from "@/lib/db";
import { isDemoDataMode } from "@/lib/demo-store";

export async function GET() {
  if (isDemoDataMode()) {
    return NextResponse.json({
      status: "ok",
      mode: "demo",
      service: "pharmaweb-platform",
      database: "demo-file-store",
      timestamp: new Date().toISOString(),
    });
  }
  const dbOk = await isDatabaseAvailable();
  return NextResponse.json(
    {
      status: dbOk ? "ok" : "degraded",
      mode: "production",
      service: "pharmaweb-platform",
      database: dbOk ? "connected" : "unavailable",
      timestamp: new Date().toISOString(),
    },
    { status: dbOk ? 200 : 503 },
  );
}
