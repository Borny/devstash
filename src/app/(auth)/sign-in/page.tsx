import type { Metadata } from "next";

import { SignInForm } from "@/components/auth/sign-in-form";
import { RATE_LIMITED, SIGN_IN_RATE_LIMITED } from "@/lib/auth-errors";
import { isEmailVerificationEnabled } from "@/lib/email-verification";

export const metadata: Metadata = { title: "Sign in | DevStash" };

// Errors NextAuth adds to the URL when it redirects back here.
const AUTH_ERRORS: Record<string, string> = {
  OAuthAccountNotLinked: "That email is already registered with a different sign-in method.",
  AccessDenied: "Access denied.",
  VerificationExpired: "That verification link has expired. Sign in to get a new one.",
  VerificationInvalid: "That verification link is invalid or has already been used.",
  RateLimited: SIGN_IN_RATE_LIMITED,
};

function getNotice(params: Record<string, string | string[] | undefined>) {
  if (first(params.verified)) return "Email verified. You can sign in now.";
  if (first(params.deleted)) return "Your account has been deleted.";
  if (first(params.reset)) return "Password updated. You can sign in with your new password.";
  if (first(params.registered)) {
    if (!isEmailVerificationEnabled()) return "Account created. You can sign in now.";
    return first(params.emailSent) === "0"
      ? "Account created, but we couldn't send the verification email. Sign in to request a new link."
      : "Account created. Check your email for a link to verify your account.";
  }
  return undefined;
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  // NextAuth puts the thrown error's code in `code` when it redirects back here.
  const error =
    first(params.code) === RATE_LIMITED ? "RateLimited" : first(params.error);

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold">Sign in to DevStash</h1>
        <p className="text-sm text-muted-foreground">Welcome back</p>
      </div>
      <SignInForm
        callbackUrl={first(params.callbackUrl) ?? "/dashboard"}
        notice={getNotice(params)}
        initialError={
          error ? (AUTH_ERRORS[error] ?? "Sign in failed. Please try again.") : undefined
        }
      />
    </div>
  );
}
