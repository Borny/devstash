"use client";

import { useState } from "react";

import { Sidebar } from "@/components/dashboard/sidebar";
import { TopBar } from "@/components/dashboard/top-bar";
import type { SidebarData, SidebarUser } from "@/types/dashboard";

interface DashboardShellProps {
  sidebarData: SidebarData;
  user: SidebarUser;
  children: React.ReactNode;
}

export function DashboardShell({ sidebarData, user, children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar onToggleSidebar={() => setSidebarOpen((open) => !open)} />
      <div className="flex flex-1">
        <Sidebar
          data={sidebarData}
          user={user}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <main className="flex-1 p-4">{children}</main>
      </div>
    </div>
  );
}
