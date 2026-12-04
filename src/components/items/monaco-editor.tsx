"use client";

import { useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";

import { DEVSTASH_THEME } from "@/components/items/monaco-setup";
import {
  EDITOR_LINE_HEIGHT,
  clampEditorHeight,
  estimateEditorHeight,
} from "@/lib/code-editor";

export interface MonacoEditorProps {
  value: string;
  language: string;
  readOnly?: boolean;
  ariaLabel: string;
  onChange?: (value: string) => void;
}

// The Monaco editor itself. Imported on the client only by CodeEditor, since
// Monaco needs the browser. Grows with its content up to MAX_EDITOR_HEIGHT
// (see src/lib/code-editor.ts), then scrolls.
export default function MonacoEditor({
  value,
  language,
  readOnly = false,
  ariaLabel,
  onChange,
}: MonacoEditorProps) {
  // Start at the estimated height so swapping in the editor doesn't jump.
  const [height, setHeight] = useState(() =>
    estimateEditorHeight(value.split("\n").length),
  );

  const handleMount: OnMount = (editor) => {
    const fit = () => setHeight(clampEditorHeight(editor.getContentHeight()));
    editor.onDidContentSizeChange(fit);
    fit();
  };

  return (
    <div style={{ height }}>
      <Editor
        value={value}
        language={language}
        theme={DEVSTASH_THEME}
        onMount={handleMount}
        onChange={(next) => onChange?.(next ?? "")}
        loading={null}
        options={{
          readOnly,
          domReadOnly: readOnly,
          ariaLabel,
          fontSize: 13,
          lineHeight: EDITOR_LINE_HEIGHT,
          fontFamily:
            "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          renderLineHighlight: readOnly ? "none" : "line",
          lineNumbersMinChars: 3,
          folding: false,
          glyphMargin: false,
          padding: { top: 12, bottom: 12 },
          automaticLayout: true,
          contextmenu: false,
          tabSize: 2,
          scrollbar: {
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
            useShadows: false,
            // Let the page scroll when the editor itself has nothing to scroll.
            alwaysConsumeMouseWheel: false,
          },
        }}
      />
    </div>
  );
}
