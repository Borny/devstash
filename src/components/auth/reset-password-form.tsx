"use client";

import { useActionState } from "react";
import Link from "next/link";

import { resetPasswordWithToken } from "@/actions/auth";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [state, formAction, pending] = useActionState(resetPasswordWithToken, {});

  return (
    <div className="space-y-4">
      {state.error && (
        <div
          role="alert"
          className="space-y-1 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <p>{state.error}</p>
          <Link href="/forgot-password" className="underline underline-offset-4">
            Request a new link
          </Link>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="token" value={token} />
        <FormField
          name="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          error={state.fieldErrors?.password}
          required
        />
        <FormField
          name="confirmPassword"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={state.fieldErrors?.confirmPassword}
          required
        />
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Updating..." : "Update password"}
        </Button>
      </form>
    </div>
  );
}
