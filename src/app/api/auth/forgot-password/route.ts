import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validations";
import { generateOpaqueToken, getClientIp, hashToken, verifyCsrfOrigin } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { writeAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = await getClientIp();
  const rl = checkRateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } }).catch(() => null);

  if (user && user.isActive && !user.deletedAt) {
    const rawToken = generateOpaqueToken(32);
    const tokenHash = hashToken(rawToken);
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    await writeAuditLog({
      pharmacyId: user.pharmacyId,
      userId: user.id,
      actorEmail: email,
      action: "AUTH_PASSWORD_RESET_REQUESTED",
      entityType: "USER",
      entityId: user.id,
      ipAddress: ip,
    });
    if (process.env.NODE_ENV === "development") {
      console.info(`[dev-only] Password reset link generated for ${email}: /admin/reset-password?token=${rawToken}`);
    }
  }

  // Always return generic response to prevent account enumeration
  return NextResponse.json({
    message: "If an account exists for that email, a password reset link has been sent.",
  });
}
