"use client";

import { useEffect, useState, type ComponentType } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { MonacoEditorProps } from "@/components/items/monaco-editor";
import { estimateEditorHeight, toMonacoLanguage } from "@/lib/code-editor";

const COPY_CONFIRM_MS = 1500;

interface CodeEditorProps {
  value: string;
  language?: string | null;
  readOnly?: boolean;
  ariaLabel?: string;
  onChange?: (value: string) => void;
}

// Code view and editor for snippets and commands: a macOS-style window bar
// with the language and a Copy button, over a Monaco editor.
export function CodeEditor({
  value,
  language,
  readOnly = false,
  ariaLabel = "Code",
  onChange,
}: CodeEditorProps) {
  const label = language?.trim();

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-[#171717]">
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-1.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <div className="ml-auto flex items-center gap-1">
          {label && (
            <span className="px-1.5 font-mono text-xs text-muted-foreground">
              {label}
            </span>
          )}
          <CopyCodeButton value={value} />
        </div>
      </div>
      <MonacoEditor
        value={value}
        language={toMonacoLanguage(language)}
        readOnly={readOnly}
        ariaLabel={ariaLabel}
        onChange={onChange}
        placeholderLines={value.split("\n").length}
      />
    </div>
  );
}

interface LazyMonacoEditorProps extends MonacoEditorProps {
  placeholderLines: number;
}

// Monaco needs the browser, so its module is imported on the client only; a
// placeholder of about the same height shows until it has loaded.
function MonacoEditor({ placeholderLines, ...props }: LazyMonacoEditorProps) {
  const [Editor, setEditor] = useState<ComponentType<MonacoEditorProps> | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    import("@/components/items/monaco-editor").then((module) => {
      if (!cancelled) setEditor(() => module.default);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!Editor) {
    return (
      <div
        className="animate-pulse bg-muted/20"
        style={{ height: estimateEditorHeight(placeholderLines) }}
        aria-busy="true"
        aria-label="Loading editor"
      />
    );
  }
  return <Editor {...props} />;
}

function CopyCodeButton({ value }: { value: string }) {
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

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      onClick={handleCopy}
      disabled={!value}
      aria-label={copied ? "Copied" : "Copy code"}
      title={copied ? "Copied" : "Copy code"}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  );
}
