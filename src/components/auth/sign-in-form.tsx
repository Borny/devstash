"use client";

import { useActionState } from "react";
import Link from "next/link";

import {
  resendVerificationEmail,
  signInWithCredentials,
  signInWithGitHub,
} from "@/actions/auth";
import { FormField } from "@/components/auth/form-field";
import { GitHubIcon } from "@/components/auth/github-icon";
import { Button } from "@/components/ui/button";

interface SignInFormProps {
  callbackUrl: string;
  notice?: string;
  initialError?: string;
}

export function SignInForm({ callbackUrl, notice, initialError }: SignInFormProps) {
  const [state, formAction, pending] = useActionState(signInWithCredentials, {
    error: initialError,
  });
  const [resendState, resendAction, resending] = useActionState(resendVerificationEmail, {});

  return (
    <div className="space-y-4">
      {notice && (
        <p className="rounded-md bg-muted px-3 py-2 text-sm">{notice}</p>
      )}
      {state.error && (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.unverifiedEmail && (
        <form action={resendAction} className="space-y-2">
          <input type="hidden" name="email" value={state.unverifiedEmail} />
          <Button type="submit" variant="outline" className="w-full" disabled={resending}>
            {resending ? "Sending..." : "Resend verification email"}
          </Button>
          {resendState.message && (
            <p className="text-sm text-muted-foreground">{resendState.message}</p>
          )}
        </form>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <FormField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          defaultValue={state.unverifiedEmail}
          required
        />
        <FormField
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
        />
        <div className="-mt-2 text-right">
          <Link
            href="/forgot-password"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <form action={signInWithGitHub}>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <Button type="submit" variant="outline" className="w-full">
          <GitHubIcon />
          Sign in with GitHub
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-foreground underline underline-offset-4">
          Register
        </Link>
      </p>
    </div>
  );
}
