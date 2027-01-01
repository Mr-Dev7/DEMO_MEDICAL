import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { z } from "zod";

const settingSchema = z.object({
  key: z.string().trim().min(2).max(120),
  value: z.unknown(),
  description: z.string().trim().max(255).optional(),
});

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const settings = await prisma.systemSetting.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  const body = await request.json().catch(() => null);
  const parsed = settingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid setting payload." }, { status: 400 });
  }

  const setting = await prisma.systemSetting.upsert({
    where: { key: parsed.data.key },
    update: {
      value: parsed.data.value as object,
      description: parsed.data.description,
    },
    create: {
      key: parsed.data.key,
      value: parsed.data.value as object,
      description: parsed.data.description,
    },
  });

  await writeAuditLog({
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "SYSTEM_SETTING_UPDATED",
    entityType: "SYSTEM_SETTING",
    entityId: setting.id,
    metadata: { key: setting.key },
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ setting });
}
