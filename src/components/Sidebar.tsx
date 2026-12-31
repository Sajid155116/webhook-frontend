"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/components/auth/AuthProvider";

const organizationNav = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/projects", label: "Projects" },
  { href: "/dashboard/endpoints", label: "Webhook Endpoints" },
  { href: "/dashboard/events", label: "Events" },
  { href: "/dashboard/deliveries", label: "Deliveries" },
  { href: "/dashboard/api-keys", label: "API Keys" },
  { href: "/dashboard/settings", label: "Settings" },
];

const adminNav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/organizations", label: "Organizations" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/settings", label: "Platform Settings" },
];

export function Sidebar({ variant }: { variant: "organization" | "admin" }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const items = variant === "admin" ? adminNav : organizationNav;

  return (
    <aside className="flex w-64 shrink-0 flex-col bg-[#0b1220] text-slate-300">
      <div className="border-b border-white/10 px-5 py-5">
        <p className="text-xs uppercase tracking-[0.2em] text-teal-300">Webhook</p>
        <p className="mt-1 text-lg font-semibold text-white">
          {variant === "admin" ? "Platform Admin" : "Infrastructure"}
        </p>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {items.map((item) => {
          const active =
            pathname === item.href || (item.href !== "/dashboard" && item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm ${
                active ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4 pb-16">
        <p className="truncate text-sm text-white">{user?.full_name}</p>
        <p className="truncate text-xs text-slate-400">{user?.email}</p>
        <button
          type="button"
          onClick={() => void logout()}
          className="mt-3 text-xs text-teal-300 hover:text-white"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
