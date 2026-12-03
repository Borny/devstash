import type { Metadata } from "next";

import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in | DevStash" };

// Errors NextAuth adds to the URL when it redirects back here.
const AUTH_ERRORS: Record<string, string> = {
  OAuthAccountNotLinked: "That email is already registered with a different sign-in method.",
  AccessDenied: "Access denied.",
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const error = first(params.error);

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold">Sign in to DevStash</h1>
        <p className="text-sm text-muted-foreground">Welcome back</p>
      </div>
      <SignInForm
        callbackUrl={first(params.callbackUrl) ?? "/dashboard"}
        notice={first(params.registered) ? "Account created. You can sign in now." : undefined}
        initialError={
          error ? (AUTH_ERRORS[error] ?? "Sign in failed. Please try again.") : undefined
        }
      />
    </div>
  );
}
