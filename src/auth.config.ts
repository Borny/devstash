import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";

// Edge-safe config: no adapter or database access, so the proxy can import it.
// The Credentials `authorize` is a placeholder; `auth.ts` overrides it.
export default {
  pages: { signIn: "/sign-in" },
  providers: [
    GitHub,
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: () => null,
    }),
  ],
} satisfies NextAuthConfig;
