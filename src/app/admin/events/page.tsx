"use client";

import { useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { ApiError, listAdminEvents, type EventListItem } from "@/lib/api";

export default function AdminEventsPage() {
  const [items, setItems] = useState<EventListItem[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void listAdminEvents({ page: 1, page_size: 50, search, status })
      .then((result) => {
        setItems(result.items);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load events.");
      });
  }, [search, status]);

  return (
    <>
      <PageHeader title="Events" description="Read-only platform view of ingested events." />
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by event ID or type"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="delivered">Delivered</option>
          <option value="partially_failed">Partially failed</option>
          <option value="failed">Failed</option>
        </select>
      </div>
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {items.length === 0 ? (
        <EmptyState title="No events" description="Ingested events will appear here after organizations publish them." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Organization</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((event) => (
                <tr key={event.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{event.event_type}</p>
                    <p className="text-xs text-slate-500">{event.id}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{event.organization_name ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{event.project_name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge label={event.status} tone="warn" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
