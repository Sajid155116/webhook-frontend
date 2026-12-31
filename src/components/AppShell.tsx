import { Sidebar } from "@/components/Sidebar";

export function AppShell({
  children,
  variant,
}: {
  children: React.ReactNode;
  variant: "organization" | "admin";
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar variant={variant} />
      <main className="flex-1 px-8 py-8">{children}</main>
    </div>
  );
}
