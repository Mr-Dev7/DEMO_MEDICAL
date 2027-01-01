import { NextResponse } from "next/server";
import { isDatabaseAvailable } from "@/lib/db";

export async function GET() {
  const dbOk = await isDatabaseAvailable();
  return NextResponse.json(
    {
      status: dbOk ? "ok" : "degraded",
      service: "pharmaweb-platform",
      database: dbOk ? "connected" : "unavailable",
      timestamp: new Date().toISOString(),
    },
    { status: dbOk ? 200 : 503 },
  );
}
