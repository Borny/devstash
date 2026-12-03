import type { Metadata } from "next";
import Link from "next/link";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { checkResetToken } from "@/lib/password-reset";

// The token is in the URL, so don't leak it to other sites via the Referer header.
export const metadata: Metadata = { title: "Reset password | DevStash", referrer: "no-referrer" };

const TOKEN_ERRORS = {
  expired: "This reset link has expired.",
  invalid: "This reset link is invalid or has already been used.",
} as const;

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  const value = typeof token === "string" ? token : undefined;
  const status = value ? await checkResetToken(value) : "invalid";

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold">Choose a new password</h1>
        <p className="text-sm text-muted-foreground">Use at least 8 characters</p>
      </div>
      {status === "valid" && value ? (
        <ResetPasswordForm token={value} />
      ) : (
        <div className="space-y-4">
          <p
            role="alert"
            className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {TOKEN_ERRORS[status === "expired" ? "expired" : "invalid"]}
          </p>
          <Link
            href="/forgot-password"
            className="block text-center text-sm text-foreground underline underline-offset-4"
          >
            Request a new reset link
          </Link>
        </div>
      )}
    </div>
  );
}
