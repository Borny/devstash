"use client";

import Link from "next/link";
import { Folder, Star } from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatTypeLabel } from "@/lib/format";
import { mockUser } from "@/lib/mock-data";
import { getTypeIcon } from "@/lib/type-icons";
import { cn } from "@/lib/utils";
import type { SidebarData } from "@/types/dashboard";

const PRO_TYPE_SLUGS = new Set(["file", "image"]);

function initials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

interface SidebarProps {
  data: SidebarData;
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ data, open, onClose }: SidebarProps) {
  const { itemTypes, favoriteCollections, recentCollections } = data;

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-x-hidden overflow-y-auto border-r border-border bg-background transition-[width,translate,opacity] duration-300 ease-in-out md:relative md:z-auto md:translate-x-0",
          open
            ? "translate-x-0 md:w-64 md:opacity-100"
            : "-translate-x-full md:w-0 md:overflow-hidden md:border-r-0 md:opacity-0"
        )}
      >
        <div className="w-64 flex-1 space-y-6 p-4">
          <div>
            <h2 className="mb-2 px-2 text-xs font-medium uppercase text-muted-foreground">
              Types
            </h2>
            <nav className="flex flex-col gap-0.5">
              {itemTypes.map((type) => {
                const Icon = getTypeIcon(type.icon ?? "");
                return (
                  <Link
                    key={type.id}
                    href={`/items/${type.slug}`}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted"
                  >
                    <Icon
                      className="size-4"
                      style={{ color: type.color ?? undefined }}
                    />
                    <span className="flex flex-1 items-center gap-1.5">
                      {formatTypeLabel(type.name)}
                      {PRO_TYPE_SLUGS.has(type.slug) && (
                        <Badge
                          variant="outline"
                          className="h-4 px-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground"
                        >
                          PRO
                        </Badge>
                      )}
                    </span>
                    <span className="text-muted-foreground">
                      {type.itemCount}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {favoriteCollections.length > 0 && (
            <div>
              <h2 className="mb-2 px-2 text-xs font-medium uppercase text-muted-foreground">
                Favorites
              </h2>
              <div className="flex flex-col gap-0.5">
                {favoriteCollections.map((collection) => (
                  <div
                    key={collection.id}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm"
                  >
                    <Folder className="size-4 text-muted-foreground" />
                    <span className="flex-1">{collection.name}</span>
                    <Star className="size-4 fill-amber-400 text-amber-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="mb-2 px-2 text-xs font-medium uppercase text-muted-foreground">
              Recent Collections
            </h2>
            <div className="flex flex-col gap-0.5">
              {recentCollections.map((collection) => (
                <div
                  key={collection.id}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm"
                >
                  <span className="flex size-4 items-center justify-center">
                    <span
                      className="size-2.5 rounded-full bg-muted-foreground"
                      style={
                        collection.borderColor
                          ? { backgroundColor: collection.borderColor }
                          : undefined
                      }
                    />
                  </span>
                  <span className="flex-1">{collection.name}</span>
                  <span className="text-muted-foreground">
                    {collection.itemCount}
                  </span>
                </div>
              ))}
              <Link
                href="/collections"
                className="rounded-lg px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                View all collections
              </Link>
            </div>
          </div>
        </div>

        <div className="flex w-64 items-center gap-2 border-t border-border p-4">
          <Avatar>
            <AvatarImage src={mockUser.avatar ?? undefined} />
            <AvatarFallback>
              {initials(mockUser.firstName, mockUser.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {mockUser.firstName} {mockUser.lastName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {mockUser.email}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
