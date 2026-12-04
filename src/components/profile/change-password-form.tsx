"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import { changePassword } from "@/actions/profile";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, {});

  // One toast per submission result; field errors stay next to their inputs.
  useEffect(() => {
    if (state.success && state.data) toast.success(state.data.message);
    else if (state.error) toast.error(state.error);
  }, [state]);

  return (
    // Remount on success so the password fields clear.
    <form key={state.success ? "done" : "editing"} action={formAction} className="space-y-4">
      <FormField
        name="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={state.fieldErrors?.currentPassword}
        required
      />
      <FormField
        name="newPassword"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={state.fieldErrors?.newPassword}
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
      <Button type="submit" disabled={pending}>
        {pending ? "Updating..." : "Update password"}
      </Button>
    </form>
  );
}
