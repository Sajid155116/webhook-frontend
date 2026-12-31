"use client";

import { useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { ApiError, listAdminProjects, type Project } from "@/lib/api";

export default function AdminProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void listAdminProjects({ page: 1, page_size: 50, search })
      .then((result) => {
        setItems(result.items);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load projects.");
      });
  }, [search]);

  return (
    <>
      <PageHeader title="Projects" description="Read-only platform view of tenant projects." />
      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search projects"
        className="mb-4 rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {items.length === 0 ? (
        <EmptyState title="No projects" description="Projects created by organizations will appear here." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Organization</th>
                <th className="px-4 py-3 font-medium">Environment</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((project) => (
                <tr key={project.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{project.name}</td>
                  <td className="px-4 py-3 text-slate-600">{project.organization_name ?? project.organization_id}</td>
                  <td className="px-4 py-3">
                    <StatusBadge label={project.environment} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={project.status} tone={project.status === "active" ? "ok" : "warn"} />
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
