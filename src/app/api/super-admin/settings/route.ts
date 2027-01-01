import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdminSession } from "@/lib/api-guard";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";
import { appendDemoAudit, getDemoState, isDemoDataMode, saveDemoState } from "@/lib/demo-store";
import { z } from "zod";

const settingSchema = z.object({
  key: z.string().trim().min(2).max(120),
  value: z.unknown(),
  description: z.string().trim().max(255).optional(),
});

export async function GET(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;

  if (isDemoDataMode()) {
    return NextResponse.json({ mode: "demo", settings: getDemoState().settings });
  }
  const settings = await prisma.systemSetting.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const guard = await requireSuperAdminSession(request);
  if ("error" in guard) return guard.error;
  const body = await request.json().catch(() => null);
  const parsed = settingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid setting payload." }, { status: 400 });

  if (isDemoDataMode()) {
    const state = getDemoState();
    const existing = state.settings.find((s) => s.key === parsed.data.key);
    const nowIso = new Date().toISOString();
    if (existing) {
      existing.value = parsed.data.value;
      existing.description = parsed.data.description;
      existing.updatedAt = nowIso;
    } else {
      state.settings.push({ id: crypto.randomUUID(), key: parsed.data.key, value: parsed.data.value, description: parsed.data.description, updatedAt: nowIso });
    }
    saveDemoState(state);
    appendDemoAudit({ userId: guard.session.userId, actorEmail: guard.session.email, action: "SYSTEM_SETTING_UPDATED", entityType: "SYSTEM_SETTING", entityId: null, metadata: { key: parsed.data.key }, ipAddress: await getClientIp(), pharmacyId: null });
    return NextResponse.json({ mode: "demo", setting: existing ?? state.settings[state.settings.length - 1] });
  }

  const setting = await prisma.systemSetting.upsert({
    where: { key: parsed.data.key },
    update: { value: parsed.data.value as object, description: parsed.data.description },
    create: { key: parsed.data.key, value: parsed.data.value as object, description: parsed.data.description },
  });
  await writeAuditLog({ userId: guard.session.userId, actorEmail: guard.session.email, action: "SYSTEM_SETTING_UPDATED", entityType: "SYSTEM_SETTING", entityId: setting.id, metadata: { key: setting.key }, ipAddress: await getClientIp() });
  return NextResponse.json({ setting });
}
