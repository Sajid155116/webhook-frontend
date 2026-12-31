"use client";

import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth role="ORGANIZATION_OWNER">
      <AppShell variant="organization">{children}</AppShell>
    </RequireAuth>
  );
}
