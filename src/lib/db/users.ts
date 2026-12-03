import { cache } from "react";

import { prisma } from "@/lib/prisma";

const DEMO_USER_EMAIL = "demo@devstash.io";

// Temporary stand-in for the signed-in user until auth is added.
// Cached per request so the layout and page share one lookup.
export const getDemoUserId = cache(async (): Promise<string | null> => {
  const user = await prisma.user.findUnique({
    where: { email: DEMO_USER_EMAIL },
    select: { id: true },
  });
  return user?.id ?? null;
});

// Everything the profile page shows about the account. Only whether a password
// is set leaves this function, never the hash itself.
export async function getAccountDetails(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, image: true, createdAt: true, password: true },
  });
  if (!user) return null;
  const { password, ...details } = user;
  return { ...details, hasPassword: password !== null };
}

// Profile fields for the signed-in user, read fresh so edits show without re-signing in.
export const getUserProfile = cache(async (userId: string) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, image: true },
  });
});
