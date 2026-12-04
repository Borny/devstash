"use client";

import { createElement, useId, useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { createItem, type CreateItemState } from "@/actions/items";
import { CodeEditor } from "@/components/items/code-editor";
import { MarkdownEditor } from "@/components/items/markdown-editor";
import { Field } from "@/components/items/item-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatTypeName } from "@/lib/format";
import {
  getEditableFields,
  parseTagInput,
  isCreatableTypeSlug,
  usesCodeEditor,
  usesMarkdownEditor,
  type CreatableTypeSlug,
} from "@/lib/item-fields";
import { getTypeIcon } from "@/lib/type-icons";
import { cn } from "@/lib/utils";
import type { ItemTypeSummary } from "@/types/items";

export interface CreatableItemType extends ItemTypeSummary {
  slug: CreatableTypeSlug;
}

// Narrows the user's item types to the ones the dialog can create.
export function getCreatableTypes(
  itemTypes: ItemTypeSummary[],
): CreatableItemType[] {
  return itemTypes.filter((type): type is CreatableItemType =>
    isCreatableTypeSlug(type.slug),
  );
}

interface NewItemDialogProps {
  itemTypes: CreatableItemType[];
}

// "New Item" button and dialog. The form lives in its own component so its
// state is dropped whenever the dialog closes.
export function NewItemDialog({ itemTypes }: NewItemDialogProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <DialogTrigger
        render={<Button className="ml-auto" disabled={!itemTypes.length} />}
      >
        <Plus data-icon="inline-start" />
        New Item
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>New item</DialogTitle>
          <DialogDescription>
            Choose a type and fill in the details.
          </DialogDescription>
        </DialogHeader>
        {itemTypes.length > 0 && (
          <NewItemForm
            itemTypes={itemTypes}
            onPendingChange={setPending}
            onCreated={() => setOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

type FieldErrors = NonNullable<CreateItemState["fieldErrors"]>;

interface NewItemFormProps {
  itemTypes: CreatableItemType[];
  onPendingChange: (pending: boolean) => void;
  onCreated: () => void;
}

function NewItemForm({
  itemTypes,
  onPendingChange,
  onCreated,
}: NewItemFormProps) {
  const [type, setType] = useState<CreatableTypeSlug>(itemTypes[0].slug);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("");
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const typeLabelId = useId();
  const fields = getEditableFields(type);
  const canSubmit = title.trim() && (!fields.url || url.trim());

  function handleSubmit() {
    setErrors({});
    onPendingChange(true);
    startTransition(async () => {
      const result = await createItem({
        type,
        title,
        description,
        tags: parseTagInput(tags),
        ...(fields.content && { content }),
        ...(fields.language && { language }),
        ...(fields.url && { url }),
      });
      onPendingChange(false);
      if (result.success) {
        toast.success("Item created");
        onCreated();
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error ?? "Couldn't create the item.");
      }
    });
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
    >
      <div className="space-y-1.5">
        <p id={typeLabelId} className="text-sm font-medium">
          Type
        </p>
        <div
          role="group"
          aria-labelledby={typeLabelId}
          className="flex flex-wrap gap-2"
        >
          {itemTypes.map((itemType) => {
            const selected = itemType.slug === type;
            return (
              <Button
                key={itemType.id}
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={selected}
                disabled={pending}
                onClick={() => setType(itemType.slug)}
                className={cn(
                  // dark: too, or the outline variant's dark: border/background win.
                  selected &&
                    "border-primary bg-primary/10 text-foreground hover:bg-primary/15 dark:border-primary dark:bg-primary/15 dark:hover:bg-primary/20",
                )}
              >
                {createElement(getTypeIcon(itemType.icon ?? ""), {
                  style: { color: itemType.color ?? undefined },
                  "aria-hidden": true,
                })}
                {formatTypeName(itemType.name)}
              </Button>
            );
          })}
        </div>
      </div>

      <Field label="Title" error={errors.title}>
        {(id, describedBy) => (
          <Input
            id={id}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            maxLength={200}
            autoFocus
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
            rows={2}
            maxLength={1000}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={describedBy}
          />
        )}
      </Field>

      {fields.content && (
        <Field label="Content" error={errors.content}>
          {(id, describedBy) => (
            usesCodeEditor(type) ? (
              <CodeEditor
                value={content}
                language={language}
                onChange={setContent}
                ariaLabel="Content"
              />
            ) : usesMarkdownEditor(type) ? (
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
                rows={8}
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
              required
              aria-invalid={Boolean(errors.url)}
              aria-describedby={describedBy}
            />
          )}
        </Field>
      )}

      <Field label="Tags" hint="Separate tags with commas" error={errors.tags}>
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

      <DialogFooter>
        <Button type="submit" disabled={pending || !canSubmit}>
          {pending ? "Creating..." : "Create item"}
        </Button>
      </DialogFooter>
    </form>
  );
}
