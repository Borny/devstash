import { createHash, randomBytes } from "node:crypto";

// VerificationToken identifiers: plain email for email verification,
// this prefix plus the email for password resets, so the two never mix.
export const PASSWORD_RESET_PREFIX = "password-reset:";

export function generateToken(): string {
  return randomBytes(32).toString("hex");
}

// Only the hash is stored, so a database leak doesn't expose working links.
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
