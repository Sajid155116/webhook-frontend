"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { useAuth } from "@/components/auth/AuthProvider";
import { ApiError, getMyOrganizationStats, type OrganizationStats } from "@/lib/api";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<OrganizationStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getMyOrganizationStats()
      .then(setStats)
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load organization stats.");
      });
  }, []);

  return (
    <>
      <PageHeader
        title={stats?.organization_name ?? "Organization dashboard"}
        description="Account information and current platform usage."
      />
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Owner" value={user?.full_name ?? "—"} hint={user?.email} />
        <StatCard label="Projects" value={stats?.project_count ?? "—"} />
        <StatCard label="Endpoints" value={stats?.endpoint_count ?? "—"} />
        <StatCard label="Events" value={stats?.event_count ?? "—"} />
      </div>
      {stats?.recent_activity.length ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          {stats.recent_activity.map((item) => (
            <Link
              key={item.id}
              href={`/dashboard/events/${item.id}`}
              className="flex items-center justify-between border-b border-slate-100 px-4 py-3 last:border-0"
            >
              <span className="font-medium text-teal-700">{item.event_type}</span>
              <span className="text-xs text-slate-500">{item.status}</span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No recent activity"
          description="Published events will appear here after an application sends them with a project API key."
        />
      )}
    </>
  );
}
