"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import {
  ApiError,
  listEndpoints,
  listProjects,
  type Endpoint,
  type Project,
} from "@/lib/api";

export default function EndpointsPage() {
  const [items, setItems] = useState<Endpoint[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const [endpointResult, projectResult] = await Promise.all([
        listEndpoints({ page_size: 50, project_id: projectId, status }),
        listProjects({ page_size: 50, status: "active" }),
      ]);
      setItems(endpointResult.items);
      setProjects(projectResult.items);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load endpoints.");
    }
  }

  useEffect(() => {
    void load();
  }, [projectId, status]);

  return (
    <>
      <PageHeader
        title="Webhook endpoints"
        description="Configure outgoing HTTP requests and subscribe them to event types."
        actions={
          <Link
            href="/dashboard/endpoints/new"
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white"
          >
            Create endpoint
          </Link>
        }
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <select
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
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
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {items.length === 0 ? (
        <EmptyState title="No endpoints yet" description="Create an endpoint after you have an active project." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">URL</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((endpoint) => (
                <tr key={endpoint.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/endpoints/${endpoint.id}`} className="font-medium text-teal-700">
                      {endpoint.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{endpoint.url}</td>
                  <td className="px-4 py-3">
                    <StatusBadge label={endpoint.status} tone={endpoint.status === "active" ? "ok" : "warn"} />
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
