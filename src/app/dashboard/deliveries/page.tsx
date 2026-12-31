"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import {
  ApiError,
  listDeliveries,
  listEndpoints,
  listProjects,
  type DeliveryListItem,
  type Endpoint,
  type Project,
} from "@/lib/api";

export default function DeliveriesPage() {
  const [items, setItems] = useState<DeliveryListItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [projectId, setProjectId] = useState("");
  const [endpointId, setEndpointId] = useState("");
  const [eventId, setEventId] = useState("");
  const [status, setStatus] = useState("");
  const [httpStatus, setHttpStatus] = useState("");
  const [createdFrom, setCreatedFrom] = useState("");
  const [createdTo, setCreatedTo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const pageSize = 20;

  useEffect(() => {
    void Promise.all([listProjects({ page_size: 50 }), listEndpoints({ page_size: 50 })]).then(
      ([projectResult, endpointResult]) => {
        setProjects(projectResult.items);
        setEndpoints(endpointResult.items);
      },
    );
  }, []);

  useEffect(() => {
    setLoading(true);
    void listDeliveries({
      page,
      page_size: pageSize,
      project_id: projectId,
      endpoint_id: endpointId,
      event_id: eventId,
      status,
      http_status: httpStatus ? Number(httpStatus) : undefined,
      created_from: createdFrom ? new Date(createdFrom).toISOString() : undefined,
      created_to: createdTo ? new Date(createdTo).toISOString() : undefined,
    })
      .then((result) => {
        setItems(result.items);
        setTotal(result.total);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load deliveries.");
      })
      .finally(() => setLoading(false));
  }, [page, projectId, endpointId, eventId, status, httpStatus, createdFrom, createdTo]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <>
      <PageHeader title="Deliveries" description="Outbound HTTP execution history for each event and endpoint." />
      <div className="mb-4 flex flex-wrap gap-3">
        <select aria-label="Project" value={projectId} onChange={(event) => { setProjectId(event.target.value); setPage(1); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>{project.name}</option>
          ))}
        </select>
        <select aria-label="Endpoint" value={endpointId} onChange={(event) => { setEndpointId(event.target.value); setPage(1); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All endpoints</option>
          {endpoints.map((endpoint) => (
            <option key={endpoint.id} value={endpoint.id}>{endpoint.name}</option>
          ))}
        </select>
        <input aria-label="Event ID" value={eventId} onChange={(event) => { setEventId(event.target.value); setPage(1); }} placeholder="Event ID" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <select aria-label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All statuses</option>
          {["pending", "queued", "processing", "retry_scheduled", "succeeded", "failed", "unknown", "cancelled"].map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
        <input aria-label="HTTP status" value={httpStatus} onChange={(event) => { setHttpStatus(event.target.value); setPage(1); }} placeholder="HTTP status" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input aria-label="Created from" type="datetime-local" value={createdFrom} onChange={(event) => { setCreatedFrom(event.target.value); setPage(1); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input aria-label="Created to" type="datetime-local" value={createdTo} onChange={(event) => { setCreatedTo(event.target.value); setPage(1); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {loading ? <p className="text-sm text-slate-500">Loading deliveries...</p> : null}
      {!loading && items.length === 0 ? (
        <EmptyState title="No deliveries yet" description="Deliveries appear after an event matches an active endpoint." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Delivery</th>
                <th className="px-4 py-3 font-medium">Endpoint</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Attempts</th>
                <th className="px-4 py-3 font-medium">HTTP</th>
                <th className="px-4 py-3 font-medium">Last attempt</th>
                <th className="px-4 py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/deliveries/${item.id}`} className="font-medium text-teal-700">{item.id}</Link>
                    <p className="text-xs text-slate-500">{item.event_id}</p>
                    <p className="text-xs text-slate-500">{item.destination_url}</p>
                  </td>
                  <td className="px-4 py-3">{item.endpoint_name ?? item.endpoint_id}</td>
                  <td className="px-4 py-3"><StatusBadge label={item.status} tone={item.status === "succeeded" ? "ok" : "warn"} /></td>
                  <td className="px-4 py-3">{item.attempt_count}/{item.max_attempts}</td>
                  <td className="px-4 py-3">{item.last_http_status ?? "—"}</td>
                  <td className="px-4 py-3">{item.last_attempt_at ? new Date(item.last_attempt_at).toLocaleString() : "—"}</td>
                  <td className="px-4 py-3">
                    {new Date(item.created_at).toLocaleString()}
                    {item.next_retry_at ? <p className="text-xs text-slate-500">Retry {new Date(item.next_retry_at).toLocaleString()}</p> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex items-center gap-3 text-sm">
        <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">Previous</button>
        <span>Page {page} of {totalPages}</span>
        <button type="button" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">Next</button>
      </div>
    </>
  );
}
