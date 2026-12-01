import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";

// Edge-safe config: no adapter, so the proxy can import it.
export default {
  providers: [GitHub],
} satisfies NextAuthConfig;
