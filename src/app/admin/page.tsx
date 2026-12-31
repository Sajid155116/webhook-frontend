"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { ApiError, getAdminDashboard, type AdminDashboardStats } from "@/lib/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getAdminDashboard()
      .then(setStats)
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load admin dashboard.");
      });
  }, []);

  return (
    <>
      <PageHeader title="Platform overview" description="Live organization, project, and event counts from the API." />
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total organizations" value={stats?.total_organizations ?? "—"} />
        <StatCard label="Active organizations" value={stats?.active_organizations ?? "—"} />
        <StatCard label="Suspended organizations" value={stats?.suspended_organizations ?? "—"} />
        <StatCard label="Registered users" value={stats?.total_users ?? "—"} />
        <StatCard label="Projects" value={stats?.total_projects ?? "—"} />
        <StatCard label="Webhook endpoints" value={stats?.total_webhook_endpoints ?? "—"} />
        <StatCard label="Webhook events" value={stats?.total_webhook_events ?? 0} />
        <StatCard label="Pending events" value={stats?.events_by_status?.pending ?? 0} />
        <StatCard label="Processing events" value={stats?.events_by_status?.processing ?? 0} />
        <StatCard label="Delivered events" value={stats?.events_by_status?.delivered ?? 0} />
        <StatCard label="Partially failed events" value={stats?.events_by_status?.partially_failed ?? 0} />
        <StatCard label="Failed events" value={stats?.events_by_status?.failed ?? 0} />
      </div>
      {stats?.recent_events.length ? (
        <div className="mb-6 rounded-xl border border-slate-200 bg-white">
          {stats.recent_events.map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b border-slate-100 px-4 py-3 last:border-0">
              <div>
                <p className="font-medium text-slate-900">{item.event_type}</p>
                <p className="text-xs text-slate-500">
                  {item.organization_name} · {item.project_name}
                </p>
              </div>
              <span className="text-xs text-slate-500">{item.status}</span>
            </div>
          ))}
        </div>
      ) : null}
      <div className="mb-6 flex gap-4 text-sm">
        <Link href="/admin/projects" className="text-teal-700">
          View projects
        </Link>
        <Link href="/admin/events" className="text-teal-700">
          View events
        </Link>
      </div>
      <EmptyState
        title="Delivery success rate is not available"
        description="Delivery functionality has not been implemented, so no success-rate metric is shown."
      />
    </>
  );
}
