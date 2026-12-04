"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const COPY_CONFIRM_MS = 1500;

interface EditorFrameProps {
  // Shown after the window dots (e.g. the Write/Preview tabs).
  headerStart?: React.ReactNode;
  // Shown before the Copy button (e.g. the language).
  headerEnd?: React.ReactNode;
  copyValue: string;
  className?: string;
  children: React.ReactNode;
}

// The macOS-style window shared by the code and Markdown editors: red, yellow
// and green dots, optional header content, a Copy button, then the body.
export function EditorFrame({
  headerStart,
  headerEnd,
  copyValue,
  className,
  children,
}: EditorFrameProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-[#171717]",
        className,
      )}
    >
      <div className="flex min-h-9 items-center gap-3 border-b border-border bg-muted/40 px-3 py-1">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        {headerStart}
        <div className="ml-auto flex items-center gap-1">
          {headerEnd}
          <CopyButton value={copyValue} />
        </div>
      </div>
      {children}
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), COPY_CONFIRM_MS);
    return () => clearTimeout(timeout);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      toast.error("Couldn't copy to the clipboard.");
    }
  }

  const label = copied ? "Copied" : "Copy";
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      onClick={handleCopy}
      disabled={!value}
      aria-label={label}
      title={label}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  );
}
