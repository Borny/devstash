"use client";

import { useEffect, useState, type ComponentType } from "react";

import { EditorFrame } from "@/components/items/editor-frame";
import type { MonacoEditorProps } from "@/components/items/monaco-editor";
import { estimateEditorHeight, toMonacoLanguage } from "@/lib/code-editor";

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
    <EditorFrame
      copyValue={value}
      headerEnd={
        label && (
          <span className="px-1.5 font-mono text-xs text-muted-foreground">
            {label}
          </span>
        )
      }
    >
      <MonacoEditor
        value={value}
        language={toMonacoLanguage(language)}
        readOnly={readOnly}
        ariaLabel={ariaLabel}
        onChange={onChange}
        placeholderLines={value.split("\n").length}
      />
    </EditorFrame>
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
