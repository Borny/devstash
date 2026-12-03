import { getAppUrl } from "@/lib/app-url";
import { sendPasswordResetEmail } from "@/lib/email";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { generateToken, hashToken, PASSWORD_RESET_PREFIX } from "@/lib/tokens";

const TOKEN_TTL_MS = 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

export type ResetTokenStatus = "valid" | "expired" | "invalid";
export type ResetResult = "reset" | "expired" | "invalid";

function identifierFor(email: string) {
  return `${PASSWORD_RESET_PREFIX}${email}`;
}

function findResetToken(token: string) {
  return prisma.verificationToken.findFirst({
    where: { token: hashToken(token), identifier: { startsWith: PASSWORD_RESET_PREFIX } },
  });
}

// Replaces any earlier reset token for this email and emails a fresh link.
export async function sendPasswordReset(email: string): Promise<boolean> {
  const token = generateToken();
  const identifier = identifierFor(email);

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier } }),
    prisma.verificationToken.create({
      data: { identifier, token: hashToken(token), expires: new Date(Date.now() + TOKEN_TTL_MS) },
    }),
  ]);

  const url = `${getAppUrl()}/reset-password?token=${token}`;
  return sendPasswordResetEmail(email, url);
}

// True if a reset link for this email was sent within the cooldown window.
export async function wasResetRecentlySent(email: string): Promise<boolean> {
  const latest = await prisma.verificationToken.findFirst({
    where: { identifier: identifierFor(email) },
    orderBy: { expires: "desc" },
    select: { expires: true },
  });
  if (!latest) return false;
  const sentAt = latest.expires.getTime() - TOKEN_TTL_MS;
  return Date.now() - sentAt < RESEND_COOLDOWN_MS;
}

// Read-only check so the reset page can show an error before the form is filled in.
export async function checkResetToken(token: string): Promise<ResetTokenStatus> {
  const record = await findResetToken(token);
  if (!record) return "invalid";
  return record.expires < new Date() ? "expired" : "valid";
}

export async function resetPassword(token: string, newPassword: string): Promise<ResetResult> {
  const record = await findResetToken(token);
  if (!record) return "invalid";

  if (record.expires < new Date()) {
    await prisma.verificationToken.deleteMany({ where: { identifier: record.identifier } });
    return "expired";
  }

  const passwordHash = await hashPassword(newPassword);

  // Consume the token first, so two concurrent submits can't both use it.
  const { count: consumed } = await prisma.verificationToken.deleteMany({
    where: { identifier: record.identifier, token: record.token },
  });
  if (consumed === 0) return "invalid";

  const email = record.identifier.slice(PASSWORD_RESET_PREFIX.length);
  const [{ count }] = await prisma.$transaction([
    prisma.user.updateMany({
      where: { email, password: { not: null } },
      data: { password: passwordHash },
    }),
    // Following the link proves the user owns the inbox.
    prisma.user.updateMany({
      where: { email, password: { not: null }, emailVerified: null },
      data: { emailVerified: new Date() },
    }),
  ]);
  return count > 0 ? "reset" : "invalid";
}
