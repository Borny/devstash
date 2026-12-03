import { createHash, randomBytes } from "node:crypto";

import { getAppUrl } from "@/lib/app-url";
import { sendVerificationEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

export type VerifyResult = "verified" | "expired" | "invalid";

// Only the hash is stored, so a database leak doesn't expose working links.
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Replaces any earlier token for this email and emails a fresh link.
export async function sendVerification(email: string): Promise<boolean> {
  const token = randomBytes(32).toString("hex");

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier: email } }),
    prisma.verificationToken.create({
      data: {
        identifier: email,
        token: hashToken(token),
        expires: new Date(Date.now() + TOKEN_TTL_MS),
      },
    }),
  ]);

  const url = `${getAppUrl()}/api/auth/verify?token=${token}`;
  return sendVerificationEmail(email, url);
}

// True if a link for this email was sent within the cooldown window.
export async function wasRecentlySent(email: string): Promise<boolean> {
  const latest = await prisma.verificationToken.findFirst({
    where: { identifier: email },
    orderBy: { expires: "desc" },
    select: { expires: true },
  });
  if (!latest) return false;
  const sentAt = latest.expires.getTime() - TOKEN_TTL_MS;
  return Date.now() - sentAt < RESEND_COOLDOWN_MS;
}

export async function verifyEmailToken(token: string): Promise<VerifyResult> {
  const record = await prisma.verificationToken.findFirst({
    where: { token: hashToken(token) },
  });
  if (!record) return "invalid";

  if (record.expires < new Date()) {
    await prisma.verificationToken.deleteMany({ where: { identifier: record.identifier } });
    return "expired";
  }

  const [{ count }] = await prisma.$transaction([
    prisma.user.updateMany({
      where: { email: record.identifier },
      data: { emailVerified: new Date() },
    }),
    prisma.verificationToken.deleteMany({ where: { identifier: record.identifier } }),
  ]);
  return count > 0 ? "verified" : "invalid";
}
