"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/ui/StatCard";
import {
  ApiError,
  getProject,
  listEndpoints,
  listEvents,
  type Endpoint,
  type EventListItem,
  type ProjectDetail,
} from "@/lib/api";

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([
      getProject(params.projectId),
      listEndpoints({ project_id: params.projectId, page_size: 20 }),
      listEvents({ project_id: params.projectId, page_size: 8 }),
    ])
      .then(([detail, endpointResult, eventResult]) => {
        setProject(detail);
        setEndpoints(endpointResult.items);
        setEvents(eventResult.items);
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load project.");
      });
  }, [params.projectId]);

  return (
    <>
      <PageHeader
        title={project?.name ?? "Project"}
        description={project?.description || "Project overview, endpoints, and recent events."}
      />
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {project ? (
        <>
          <div className="mb-6 flex flex-wrap gap-2">
            <StatusBadge label={project.environment} />
            <StatusBadge label={project.status} tone={project.status === "active" ? "ok" : "warn"} />
          </div>
          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <StatCard label="Endpoints" value={project.endpoint_count} />
            <StatCard label="Events" value={project.event_count} />
            <StatCard label="Slug" value={project.slug} />
          </div>
          <section className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Endpoints</h2>
              <Link href="/dashboard/endpoints" className="text-sm text-teal-700">
                Manage endpoints
              </Link>
            </div>
            {endpoints.length === 0 ? (
              <EmptyState title="No endpoints" description="Register a webhook destination for this project." />
            ) : (
              <ul className="rounded-xl border border-slate-200 bg-white">
                {endpoints.map((endpoint) => (
                  <li key={endpoint.id} className="flex items-center justify-between border-b border-slate-100 px-4 py-3 last:border-0">
                    <div>
                      <Link href={`/dashboard/endpoints/${endpoint.id}`} className="font-medium text-teal-700">
                        {endpoint.name}
                      </Link>
                      <p className="text-xs text-slate-500">{endpoint.url}</p>
                    </div>
                    <StatusBadge label={endpoint.status} tone={endpoint.status === "active" ? "ok" : "warn"} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Recent events</h2>
            {events.length === 0 ? (
              <EmptyState
                title="No events yet"
                description="Publish an event with a project API key to populate this list."
              />
            ) : (
              <ul className="rounded-xl border border-slate-200 bg-white">
                {events.map((event) => (
                  <li key={event.id} className="flex items-center justify-between border-b border-slate-100 px-4 py-3 last:border-0">
                    <Link href={`/dashboard/events/${event.id}`} className="font-medium text-teal-700">
                      {event.event_type}
                    </Link>
                    <StatusBadge label={event.status} tone="warn" />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </>
  );
}
