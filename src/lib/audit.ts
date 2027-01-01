import { prisma } from "./db";
import type { Prisma } from "@prisma/client";

const REDACTED_KEYS = new Set([
  "password",
  "passwordHash",
  "token",
  "tokenHash",
  "secret",
  "mfaSecretEnc",
  "authorization",
  "cookie",
]);

function sanitizeMetadata(input: unknown): Prisma.InputJsonValue | undefined {
  if (input === null || input === undefined) return undefined;
  if (typeof input !== "object") return input as Prisma.InputJsonValue;
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeMetadata(item) ?? null) as Prisma.InputJsonArray;
  }
  const result: Record<string, Prisma.InputJsonValue | null> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (REDACTED_KEYS.has(key)) {
      result[key] = "[REDACTED]";
    } else {
      result[key] = sanitizeMetadata(value) ?? null;
    }
  }
  return result;
}

export interface AuditLogInput {
  pharmacyId?: string | null;
  userId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}

export async function writeAuditLog(entry: AuditLogInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        pharmacyId: entry.pharmacyId ?? null,
        userId: entry.userId ?? null,
        actorEmail: entry.actorEmail ?? null,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId ?? null,
        metadata: sanitizeMetadata(entry.metadata),
        ipAddress: entry.ipAddress ?? null,
      },
    });
  } catch (err) {
    // Audit failure must never leak secrets or crash caller
    console.error("[audit] Failed to write audit log:", err instanceof Error ? err.name : "unknown");
  }
}
