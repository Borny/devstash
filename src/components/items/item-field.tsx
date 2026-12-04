"use client";

import { useId } from "react";

import { Label } from "@/components/ui/label";

// A labelled form field with a hint or an inline error, linked to the input
// through aria-describedby. Shared by the item create and edit forms.
interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: (id: string, describedBy: string | undefined) => React.ReactNode;
}

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children(id, message ? messageId : undefined)}
      {message && (
        <p
          id={messageId}
          className={
            error ? "text-sm text-destructive" : "text-xs text-muted-foreground"
          }
        >
          {message}
        </p>
      )}
    </div>
  );
}
