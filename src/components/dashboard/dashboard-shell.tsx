"use client";

import { useState } from "react";

import { Sidebar } from "@/components/dashboard/sidebar";
import { ItemDrawerProvider } from "@/components/items/item-drawer-provider";
import { getCreatableTypes } from "@/components/items/new-item-dialog";
import { TopBar } from "@/components/dashboard/top-bar";
import type { SidebarData, SidebarUser } from "@/types/dashboard";

interface DashboardShellProps {
  sidebarData: SidebarData;
  user: SidebarUser;
  children: React.ReactNode;
}

// Below Tailwind's md breakpoint (48rem), where the sidebar is an overlay drawer
const MOBILE_QUERY = "(max-width: 47.99rem)";

export function DashboardShell({
  sidebarData,
  user,
  children,
}: DashboardShellProps) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleSidebar() {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      setMobileOpen((open) => !open);
    } else {
      setDesktopOpen((open) => !open);
    }
  }

  return (
    <ItemDrawerProvider>
      <div className="flex h-dvh flex-col">
        <TopBar
          onToggleSidebar={toggleSidebar}
          creatableTypes={getCreatableTypes(sidebarData.itemTypes)}
        />
        <div className="flex min-h-0 flex-1">
          <Sidebar
            data={sidebarData}
            user={user}
            desktopOpen={desktopOpen}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />
          <main className="min-w-0 flex-1 overflow-y-auto p-4">
            <div className="mx-auto w-full max-w-5xl">{children}</div>
          </main>
        </div>
      </div>
    </ItemDrawerProvider>
  );
}
