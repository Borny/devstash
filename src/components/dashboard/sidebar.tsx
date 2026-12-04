"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Folder, LayoutDashboard, Star } from "lucide-react";

import { UserMenu } from "@/components/dashboard/user-menu";
import { Badge } from "@/components/ui/badge";
import { formatTypeLabel } from "@/lib/format";
import { getTypeIcon } from "@/lib/type-icons";
import { cn } from "@/lib/utils";
import type { SidebarData, SidebarUser } from "@/types/dashboard";

const PRO_TYPE_SLUGS = new Set(["file", "image"]);

const NAV_LINK_CLASS = "flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted";
const ACTIVE_NAV_LINK_CLASS = "bg-muted font-medium";

interface SidebarProps {
  data: SidebarData;
  user: SidebarUser;
  // Desktop: inline column that collapses. Mobile: overlay drawer, closed by default.
  desktopOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  data,
  user,
  desktopOpen,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { itemTypes, favoriteCollections, recentCollections } = data;
  const pathname = usePathname();
  const isDashboard = pathname === "/dashboard";

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-hidden border-r border-border bg-background transition-[width,translate,opacity] duration-300 ease-in-out md:relative md:z-auto md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          desktopOpen
            ? "md:w-64 md:opacity-100"
            : "md:w-0 md:overflow-hidden md:border-r-0 md:opacity-0"
        )}
      >
        <div className="min-h-0 w-64 flex-1 space-y-6 overflow-y-auto p-4">
          <Link
            href="/dashboard"
            aria-current={isDashboard ? "page" : undefined}
            onClick={onCloseMobile}
            className={cn(NAV_LINK_CLASS, isDashboard && ACTIVE_NAV_LINK_CLASS)}
          >
            <LayoutDashboard className="size-4 text-muted-foreground" />
            Dashboard
          </Link>

          <div>
            <h2 className="mb-2 px-2 text-xs font-medium uppercase text-muted-foreground">
              Types
            </h2>
            <nav className="flex flex-col gap-0.5">
              {itemTypes.map((type) => {
                const Icon = getTypeIcon(type.icon ?? "");
                const href = `/items/${type.slug}`;
                const isActive = pathname === href;
                return (
                  <Link
                    key={type.id}
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={onCloseMobile}
                    className={cn(NAV_LINK_CLASS, isActive && ACTIVE_NAV_LINK_CLASS)}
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
                onClick={onCloseMobile}
                className="rounded-lg px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                View all collections
              </Link>
            </div>
          </div>
        </div>

        <div className="w-64 shrink-0 border-t border-border p-2">
          <UserMenu user={user} />
        </div>
      </aside>
    </>
  );
}
