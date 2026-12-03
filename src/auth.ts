import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import authConfig from "@/auth.config";
import { EmailNotVerifiedError, RateLimitedError } from "@/lib/auth-errors";
import { isEmailVerificationEnabled } from "@/lib/email-verification";
import { verifyPasswordOrDummy } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, rateLimitKey, resetRateLimit } from "@/lib/rate-limit";
import { signInSchema } from "@/lib/validations/auth";

const credentialsProvider = Credentials({
  credentials: {
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" },
  },
  async authorize(credentials) {
    const parsed = signInSchema.safeParse(credentials);
    if (!parsed.success) return null;

    const { email, password } = parsed.data;
    // Runs here rather than in the sign-in action, so it also covers direct
    // POSTs to /api/auth/callback/credentials.
    const ip = await getClientIp();
    const key = rateLimitKey(ip, email);
    const limits = await Promise.all([
      checkRateLimit("signIn", key),
      checkRateLimit("signInIp", ip),
    ]);
    const blocked = limits.filter((limit) => !limit.success);
    if (blocked.length > 0) {
      throw new RateLimitedError(Math.max(...blocked.map((limit) => limit.reset)));
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const valid = await verifyPasswordOrDummy(password, user?.password);
    if (!user || !valid) return null;

    await resetRateLimit("signIn", key);
    // Checked after the password so the response doesn't reveal unverified accounts.
    if (isEmailVerificationEnabled() && !user.emailVerified) throw new EmailNotVerifiedError();

    return { id: user.id, email: user.email, name: user.name, image: user.image };
  },
});

// Swap the edge-safe Credentials placeholder for the real one.
const providers = authConfig.providers.map((provider) =>
  typeof provider !== "function" && provider.id === "credentials"
    ? credentialsProvider
    : provider,
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  ...authConfig,
  providers,
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) {
        session.user.id = token.id;
      }
      return session;
    },
  },
});
