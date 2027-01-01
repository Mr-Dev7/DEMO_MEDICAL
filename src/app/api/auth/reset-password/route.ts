import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resetPasswordSchema } from "@/lib/validations";
import { getClientIp, hashPassword, hashToken, verifyCsrfOrigin } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const tokenHash = hashToken(parsed.data.token);
  const tokenRecord = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!tokenRecord || tokenRecord.usedAt || tokenRecord.expiresAt <= new Date()) {
    return NextResponse.json({ error: "Reset token is invalid or expired." }, { status: 400 });
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const ip = await getClientIp();

  await prisma.$transaction([
    prisma.user.update({
      where: { id: tokenRecord.userId },
      data: { passwordHash, failedAttempts: 0, lockedUntil: null },
    }),
    prisma.passwordResetToken.update({
      where: { id: tokenRecord.id },
      data: { usedAt: new Date() },
    }),
    prisma.session.updateMany({
      where: { userId: tokenRecord.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await writeAuditLog({
    pharmacyId: tokenRecord.user.pharmacyId,
    userId: tokenRecord.userId,
    actorEmail: tokenRecord.user.email,
    action: "AUTH_PASSWORD_RESET_COMPLETED",
    entityType: "USER",
    entityId: tokenRecord.userId,
    ipAddress: ip,
  });

  return NextResponse.json({ success: true, message: "Password updated. Please sign in." });
}
