"use client";

import { createElement, useEffect, useState, useTransition } from "react";
import {
  CalendarDays,
  Check,
  Copy,
  FolderOpen,
  Pencil,
  Pin,
  Star,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

import { setItemFavorite, setItemPinned } from "@/actions/items";
import { CodeEditor } from "@/components/items/code-editor";
import { MarkdownEditor } from "@/components/items/markdown-editor";
import { DeleteItemDialog } from "@/components/items/delete-item-dialog";
import { ItemEditForm } from "@/components/items/item-edit-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFullDate, formatTypeName } from "@/lib/format";
import { usesCodeEditor, usesMarkdownEditor } from "@/lib/item-fields";
import { getTypeIcon } from "@/lib/type-icons";
import { cn } from "@/lib/utils";
import type { ItemDetail } from "@/types/items";

export type ItemDrawerState =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "ready"; item: ItemDetail };

interface ItemDrawerProps {
  state: ItemDrawerState;
  onItemChange: (item: ItemDetail) => void;
  onItemDeleted: () => void;
}

export function ItemDrawer({
  state,
  onItemChange,
  onItemDeleted,
}: ItemDrawerProps) {
  if (state.status === "loading") return <ItemDrawerSkeleton />;

  if (state.status === "error") {
    return (
      <div className="space-y-2 p-6">
        <SheetTitle>Item unavailable</SheetTitle>
        <SheetDescription>{state.error}</SheetDescription>
      </div>
    );
  }

  // Keyed so local action state (copy confirmation, errors) resets per item.
  return (
    <ItemDetails
      key={state.item.id}
      item={state.item}
      onItemChange={onItemChange}
      onItemDeleted={onItemDeleted}
    />
  );
}

interface ItemDetailsProps {
  item: ItemDetail;
  onItemChange: (item: ItemDetail) => void;
  onItemDeleted: () => void;
}

function ItemDetails({ item, onItemChange, onItemDeleted }: ItemDetailsProps) {
  const [editing, setEditing] = useState(false);
  const color = item.type.color ?? undefined;

  if (editing) {
    return (
      <ItemEditForm
        item={item}
        onCancel={() => setEditing(false)}
        onSaved={(updated) => {
          onItemChange(updated);
          setEditing(false);
        }}
      />
    );
  }

  return (
    <>
      <div className="space-y-5 border-b border-border p-6 pr-12">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted">
            {createElement(getTypeIcon(item.type.icon ?? ""), {
              className: "size-5",
              style: { color },
              "aria-hidden": true,
            })}
          </div>
          <div className="min-w-0 space-y-2">
            <SheetTitle className="text-lg font-semibold break-words">
              {item.title}
            </SheetTitle>
            <SheetDescription className="sr-only">
              {formatTypeName(item.type.name)} item details
            </SheetDescription>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="secondary">
                {formatTypeName(item.type.name)}
              </Badge>
              {item.language && (
                <Badge variant="outline">{item.language}</Badge>
              )}
            </div>
          </div>
        </div>
        <ItemActionBar
          item={item}
          onItemChange={onItemChange}
          onItemDeleted={onItemDeleted}
          onEdit={() => setEditing(true)}
        />
      </div>

      <div className="space-y-6 p-6">
        {item.description && (
          <Section title="Description">
            <p className="text-sm">{item.description}</p>
          </Section>
        )}

        <ItemContent item={item} />

        {item.tags.length > 0 && (
          <Section title="Tags" icon={Tag}>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </Section>
        )}

        {item.collection && (
          <Section title="Collection" icon={FolderOpen}>
            <Badge variant="outline">{item.collection.name}</Badge>
          </Section>
        )}

        <Section title="Details" icon={CalendarDays}>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Created</dt>
              <dd>{formatFullDate(item.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Updated</dt>
              <dd>{formatFullDate(item.updatedAt)}</dd>
            </div>
          </dl>
        </Section>
      </div>
    </>
  );
}

function ItemContent({ item }: { item: ItemDetail }) {
  if (item.contentType === "url" && item.url) {
    return (
      <Section title="URL">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm break-all text-primary underline-offset-4 hover:underline"
        >
          {item.url}
        </a>
      </Section>
    );
  }

  if (!item.content) return null;

  if (usesCodeEditor(item.type.slug)) {
    return (
      <Section title="Content">
        <CodeEditor
          value={item.content}
          language={item.language}
          readOnly
          ariaLabel={`${item.title} content`}
        />
      </Section>
    );
  }

  if (usesMarkdownEditor(item.type.slug)) {
    return (
      <Section title="Content">
        <MarkdownEditor
          value={item.content}
          readOnly
          ariaLabel={`${item.title} content`}
        />
      </Section>
    );
  }

  return (
    <Section title="Content">
      <pre className="max-h-96 overflow-auto rounded-lg border border-border bg-muted/50 p-4 font-mono text-xs leading-relaxed whitespace-pre">
        <code>{item.content}</code>
      </pre>
    </Section>
  );
}

const COPY_CONFIRM_MS = 1500;

const FLAG_MESSAGES = {
  isFavorite: { on: "Added to favorites", off: "Removed from favorites" },
  isPinned: { on: "Item pinned", off: "Item unpinned" },
} as const;

interface ItemActionBarProps extends ItemDetailsProps {
  onEdit: () => void;
}

function ItemActionBar({
  item,
  onItemChange,
  onItemDeleted,
  onEdit,
}: ItemActionBarProps) {
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const copyText = item.contentType === "url" ? item.url : item.content;

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), COPY_CONFIRM_MS);
    return () => clearTimeout(timeout);
  }, [copied]);

  function toggle(flag: "isFavorite" | "isPinned") {
    const previous = item;
    const value = !item[flag];
    // Optimistic: flip right away, roll back if the server refuses.
    onItemChange({ ...item, [flag]: value });
    startTransition(async () => {
      const save = flag === "isFavorite" ? setItemFavorite : setItemPinned;
      const result = await save(item.id, value);
      if (result.success) {
        toast.success(FLAG_MESSAGES[flag][value ? "on" : "off"]);
      } else {
        onItemChange(previous);
        toast.error(result.error ?? "Something went wrong. Please try again.");
      }
    });
  }

  async function handleCopy() {
    if (!copyText) return;
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
    } catch {
      toast.error("Couldn't copy to the clipboard.");
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => toggle("isFavorite")}
          disabled={pending}
          aria-pressed={item.isFavorite}
          className={cn(
            item.isFavorite && "text-amber-400 hover:text-amber-400",
          )}
        >
          <Star className={cn(item.isFavorite && "fill-amber-400")} />
          Favorite
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => toggle("isPinned")}
          disabled={pending}
          aria-pressed={item.isPinned}
        >
          <Pin className={cn(item.isPinned && "fill-current")} />
          {item.isPinned ? "Pinned" : "Pin"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          disabled={!copyText}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={onEdit} disabled={pending}>
            <Pencil />
            Edit
          </Button>
          <DeleteItemDialog
            itemId={item.id}
            title={item.title}
            disabled={pending}
            onDeleted={onItemDeleted}
          />
        </div>
      </div>
    </div>
  );
}

interface SectionProps {
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}

function Section({ title, icon: Icon, children }: SectionProps) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        {Icon && <Icon className="size-4" />}
        {title}
      </h3>
      {children}
    </section>
  );
}

function ItemDrawerSkeleton() {
  return (
    <div className="space-y-6 p-6" aria-busy="true">
      <SheetTitle className="sr-only">Loading item</SheetTitle>
      <div className="flex items-start gap-3">
        <Skeleton className="size-11 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-5 w-32" />
        </div>
      </div>
      <Skeleton className="h-8 w-full" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-full" />
      </div>
      <Skeleton className="h-40 w-full" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-16" />
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-5 w-14" />
        </div>
      </div>
    </div>
  );
}
