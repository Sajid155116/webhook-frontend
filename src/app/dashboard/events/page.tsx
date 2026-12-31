"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { ApiError, listEvents, listProjects, type EventListItem, type Project } from "@/lib/api";

export default function EventsPage() {
  const [items, setItems] = useState<EventListItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [projectId, setProjectId] = useState("");
  const [eventType, setEventType] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [createdFrom, setCreatedFrom] = useState("");
  const [createdTo, setCreatedTo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const pageSize = 20;

  useEffect(() => {
    void listProjects({ page_size: 50 }).then((result) => setProjects(result.items));
  }, []);

  useEffect(() => {
    void listEvents({
      page,
      page_size: pageSize,
      project_id: projectId,
      event_type: eventType,
      status,
      search,
      created_from: createdFrom ? new Date(createdFrom).toISOString() : undefined,
      created_to: createdTo ? new Date(createdTo).toISOString() : undefined,
    })
      .then((result) => {
        setItems(result.items);
        setTotal(result.total);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load events.");
      });
  }, [page, projectId, eventType, status, search, createdFrom, createdTo]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <>
      <PageHeader
        title="Events"
        description="Inspect ingested events and follow outbound delivery status."
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(event) => {
            setPage(1);
            setSearch(event.target.value);
          }}
          placeholder="Search by event ID or type"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          value={eventType}
          onChange={(event) => {
            setPage(1);
            setEventType(event.target.value);
          }}
          placeholder="Event type"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={projectId}
          onChange={(event) => {
            setPage(1);
            setProjectId(event.target.value);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => {
            setPage(1);
            setStatus(event.target.value);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="delivered">Delivered</option>
          <option value="partially_failed">Partially failed</option>
          <option value="failed">Failed</option>
        </select>
        <input
          type="datetime-local"
          value={createdFrom}
          onChange={(event) => {
            setPage(1);
            setCreatedFrom(event.target.value);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          aria-label="Created from"
        />
        <input
          type="datetime-local"
          value={createdTo}
          onChange={(event) => {
            setPage(1);
            setCreatedTo(event.target.value);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          aria-label="Created to"
        />
      </div>
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {items.length === 0 ? (
        <EmptyState
          title="No events yet"
          description="Publish an event with a project API key. Delivery attempts are not created in this milestone."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {items.map((event) => (
                <tr key={event.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/events/${event.id}`} className="font-medium text-teal-700">
                      {event.event_type}
                    </Link>
                    <p className="text-xs text-slate-500">{event.id}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{event.project_name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge label={event.status} tone="warn" />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{new Date(event.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
        <span>
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}
