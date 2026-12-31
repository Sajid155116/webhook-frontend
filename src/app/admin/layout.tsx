"use client";

import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth role="PLATFORM_ADMIN">
      <AppShell variant="admin">{children}</AppShell>
    </RequireAuth>
  );
}
