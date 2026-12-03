"use client";

import { useActionState } from "react";
import Link from "next/link";

import { requestPasswordReset } from "@/actions/auth";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, {});

  return (
    <div className="space-y-4">
      {state.message && (
        <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm">
          {state.message}
        </p>
      )}

      <form action={formAction} className="space-y-4">
        <FormField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={state.error}
          required
        />
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Sending..." : "Send reset link"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link href="/sign-in" className="text-foreground underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
