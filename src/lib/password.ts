import { randomBytes } from "node:crypto";

import bcrypt from "bcryptjs";

const BCRYPT_ROUNDS = 12;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Hash of a random value nobody knows, made once per server instance.
let dummyHash: Promise<string> | undefined;

// Compares against a dummy hash when there's no real one (unknown email or a
// GitHub-only account), so those take as long as a wrong password and response
// times don't reveal which emails have accounts.
export async function verifyPasswordOrDummy(
  password: string,
  hash: string | null | undefined,
): Promise<boolean> {
  if (hash) return verifyPassword(password, hash);
  dummyHash ??= hashPassword(randomBytes(32).toString("hex"));
  await verifyPassword(password, await dummyHash);
  return false;
}
