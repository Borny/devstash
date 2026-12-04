"use client";

import { createElement, useState, useTransition } from "react";
import { CalendarDays, FolderOpen, Save, X } from "lucide-react";
import { toast } from "sonner";

import { updateItem, type UpdateItemState } from "@/actions/items";
import { CodeEditor } from "@/components/items/code-editor";
import { MarkdownEditor } from "@/components/items/markdown-editor";
import { Field } from "@/components/items/item-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { formatFullDate, formatTypeName } from "@/lib/format";
import {
  getEditableFields,
  parseTagInput,
  usesCodeEditor,
  usesMarkdownEditor,
} from "@/lib/item-fields";
import { getTypeIcon } from "@/lib/type-icons";
import type { ItemDetail } from "@/types/items";

interface ItemEditFormProps {
  item: ItemDetail;
  onCancel: () => void;
  onSaved: (item: ItemDetail) => void;
}

type FieldErrors = NonNullable<UpdateItemState["fieldErrors"]>;

// Inline edit mode for the item drawer. Controlled inputs with local state;
// unmounting (Cancel or closing the drawer) discards the changes.
export function ItemEditForm({ item, onCancel, onSaved }: ItemEditFormProps) {
  const fields = getEditableFields(item.type.slug);
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description ?? "");
  const [content, setContent] = useState(item.content ?? "");
  const [language, setLanguage] = useState(item.language ?? "");
  const [url, setUrl] = useState(item.url ?? "");
  const [tags, setTags] = useState(item.tags.join(", "));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const color = item.type.color ?? undefined;

  function handleSave() {
    setErrors({});
    startTransition(async () => {
      const result = await updateItem(item.id, {
        title,
        description,
        tags: parseTagInput(tags),
        ...(fields.content && { content }),
        ...(fields.language && { language }),
        ...(fields.url && { url }),
      });
      if (result.success && result.data) {
        toast.success("Item saved");
        onSaved(result.data);
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error ?? "Couldn't save the item.");
      }
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleSave();
      }}
    >
      <div className="space-y-5 border-b border-border p-6 pr-12">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted">
            {createElement(getTypeIcon(item.type.icon ?? ""), {
              className: "size-5",
              style: { color },
              "aria-hidden": true,
            })}
          </div>
          <div className="min-w-0 space-y-1">
            <SheetTitle className="text-lg font-semibold">Edit item</SheetTitle>
            <SheetDescription className="truncate">
              {item.title}
            </SheetDescription>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button type="submit" size="sm" disabled={pending || !title.trim()}>
            <Save />
            {pending ? "Saving..." : "Save"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            disabled={pending}
          >
            <X />
            Cancel
          </Button>
        </div>
      </div>

      <div className="space-y-5 p-6">
        <Field label="Title" error={errors.title}>
          {(id, describedBy) => (
            <Input
              id={id}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              maxLength={200}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={describedBy}
            />
          )}
        </Field>

        <Field label="Description" error={errors.description}>
          {(id, describedBy) => (
            <Textarea
              id={id}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              maxLength={1000}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={describedBy}
            />
          )}
        </Field>

        {fields.content && (
          <Field label="Content" error={errors.content}>
            {(id, describedBy) => (
              usesCodeEditor(item.type.slug) ? (
                <CodeEditor
                  value={content}
                  language={language}
                  onChange={setContent}
                  ariaLabel="Content"
                />
              ) : usesMarkdownEditor(item.type.slug) ? (
                <MarkdownEditor
                  id={id}
                  value={content}
                  onChange={setContent}
                  ariaLabel="Content"
                  invalid={Boolean(errors.content)}
                  describedBy={describedBy}
                />
              ) : (
                <Textarea
                  id={id}
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  rows={12}
                  spellCheck={false}
                  className="font-mono text-xs"
                  aria-invalid={Boolean(errors.content)}
                  aria-describedby={describedBy}
                />
              )
            )}
          </Field>
        )}

        {fields.language && (
          <Field label="Language" error={errors.language}>
            {(id, describedBy) => (
              <Input
                id={id}
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                placeholder="e.g. typescript"
                maxLength={50}
                aria-invalid={Boolean(errors.language)}
                aria-describedby={describedBy}
              />
            )}
          </Field>
        )}

        {fields.url && (
          <Field label="URL" error={errors.url}>
            {(id, describedBy) => (
              <Input
                id={id}
                type="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://"
                aria-invalid={Boolean(errors.url)}
                aria-describedby={describedBy}
              />
            )}
          </Field>
        )}

        <Field
          label="Tags"
          hint="Separate tags with commas"
          error={errors.tags}
        >
          {(id, describedBy) => (
            <Input
              id={id}
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="react, hooks"
              aria-invalid={Boolean(errors.tags)}
              aria-describedby={describedBy}
            />
          )}
        </Field>

        <dl className="space-y-2 border-t border-border pt-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Type</dt>
            <dd>
              <Badge variant="secondary">
                {formatTypeName(item.type.name)}
              </Badge>
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <FolderOpen className="size-4" />
              Collection
            </dt>
            <dd>{item.collection?.name ?? "None"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="size-4" />
              Created
            </dt>
            <dd>{formatFullDate(item.createdAt)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Updated</dt>
            <dd>{formatFullDate(item.updatedAt)}</dd>
          </div>
        </dl>
      </div>
    </form>
  );
}
