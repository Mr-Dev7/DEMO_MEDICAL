import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { getMaxUploadBytes } from "@/lib/env";
import { writeAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/auth";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export async function POST(request: Request) {
  const guard = await requireTenantSession(request, { permission: "pharmacist.write" });
  if ("error" in guard) return guard.error;

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const pharmacistId = String(formData.get("pharmacistId") || "");

  if (!(file instanceof File) || !pharmacistId) {
    return NextResponse.json({ error: "File and pharmacistId are required." }, { status: 400 });
  }

  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, and WebP images are allowed." },
      { status: 400 },
    );
  }

  const maxBytes = getMaxUploadBytes();
  if (file.size > maxBytes || file.size === 0) {
    return NextResponse.json(
      { error: `File size must be between 1 byte and ${Math.round(maxBytes / 1024)} KB.` },
      { status: 400 },
    );
  }

  const pharmacist = await prisma.pharmacist.findFirst({
    where: { id: pharmacistId, pharmacyId: guard.pharmacyId },
  });
  if (!pharmacist) {
    return NextResponse.json({ error: "Pharmacist not found." }, { status: 404 });
  }

  const safeName = `${crypto.randomUUID()}${ext}`;
  const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "./storage/uploads");
  await mkdir(uploadDir, { recursive: true });
  const targetPath = path.join(uploadDir, safeName);
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(targetPath, bytes);

  // Store safe key reference (serve through authenticated/validated handler in production object storage)
  const doc = await prisma.pharmacistDocument.create({
    data: {
      pharmacistId: pharmacist.id,
      documentType: "PHOTO",
      fileName: safeName,
      storageKey: safeName,
      mimeType: file.type,
      sizeBytes: file.size,
    },
  });

  await writeAuditLog({
    pharmacyId: guard.pharmacyId,
    userId: guard.session.userId,
    actorEmail: guard.session.email,
    action: "PHARMACIST_PHOTO_UPLOADED",
    entityType: "PHARMACIST",
    entityId: pharmacist.id,
    metadata: { documentId: doc.id, sizeBytes: file.size, mimeType: file.type },
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ document: doc }, { status: 201 });
}
