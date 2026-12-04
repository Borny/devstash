"use client";

import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { EditorFrame } from "@/components/items/editor-frame";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const REMARK_PLUGINS = [remarkGfm];

// Links leave the app in a new tab. Raw HTML in the Markdown is shown as text
// (react-markdown's default) and unsafe URLs such as javascript: are emptied,
// so those links render as plain text.
const MARKDOWN_COMPONENTS: Components = {
  a({ href, title, children }) {
    if (!href) return <span>{children}</span>;
    return (
      <a href={href} title={title} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  },
};

// Same 400px cap as the code editor; both panes scroll past it, with a thin
// scrollbar in the code editor's greys.
const PANE_CLASS =
  "max-h-[400px] min-h-12 overflow-y-auto [scrollbar-color:#ffffff33_transparent] [scrollbar-width:thin]";

interface MarkdownEditorProps {
  value: string;
  readOnly?: boolean;
  ariaLabel?: string;
  id?: string;
  invalid?: boolean;
  describedBy?: string;
  onChange?: (value: string) => void;
}

// Markdown view and editor for prompts and notes, in the same window frame as
// the code editor. Both modes have Write and Preview tabs: read-only opens on
// Preview (Write shows the source, not editable), editing opens on Write.
export function MarkdownEditor({
  value,
  readOnly = false,
  ariaLabel = "Markdown",
  id,
  invalid = false,
  describedBy,
  onChange,
}: MarkdownEditorProps) {
  return (
    <Tabs defaultValue={readOnly ? "preview" : "write"} className="gap-0">
      <EditorFrame
        copyValue={value}
        className="has-[textarea:focus-visible]:border-ring has-[textarea[aria-invalid=true]]:border-destructive/50"
        headerStart={
          <TabsList className="h-7! bg-transparent p-0">
            <TabsTrigger value="write" className="px-2.5 text-xs">
              Write
            </TabsTrigger>
            <TabsTrigger value="preview" className="px-2.5 text-xs">
              Preview
            </TabsTrigger>
          </TabsList>
        }
      >
        <TabsContent value="write">
          <textarea
            id={id}
            value={value}
            onChange={(event) => onChange?.(event.target.value)}
            readOnly={readOnly}
            spellCheck={false}
            placeholder={readOnly ? undefined : "Write in Markdown…"}
            aria-label={id ? undefined : ariaLabel}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            className={`${PANE_CLASS} block field-sizing-content w-full resize-none bg-transparent px-4 py-3 font-mono text-[13px] leading-5 outline-none placeholder:text-muted-foreground`}
          />
        </TabsContent>
        <TabsContent value="preview">
          <MarkdownPreview
            value={value}
            ariaLabel={readOnly ? ariaLabel : `${ariaLabel} preview`}
          />
        </TabsContent>
      </EditorFrame>
    </Tabs>
  );
}

function MarkdownPreview({
  value,
  ariaLabel,
}: {
  value: string;
  ariaLabel: string;
}) {
  if (!value.trim()) {
    return (
      <p className="px-4 py-3 text-sm text-muted-foreground">
        Nothing to preview.
      </p>
    );
  }

  return (
    <div
      className={`markdown-preview ${PANE_CLASS} px-4 py-3`}
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
    >
      <Markdown
        remarkPlugins={REMARK_PLUGINS}
        components={MARKDOWN_COMPONENTS}
      >
        {value}
      </Markdown>
    </div>
  );
}
