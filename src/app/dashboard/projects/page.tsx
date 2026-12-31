"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import {
  ApiError,
  archiveProject,
  createProject,
  listProjects,
  updateProject,
  type Project,
  type ProjectEnvironment,
} from "@/lib/api";

export default function ProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [environment, setEnvironment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [archiveId, setArchiveId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    environment: "development" as ProjectEnvironment,
  });

  async function load() {
    try {
      const result = await listProjects({ page: 1, page_size: 50, search, status, environment });
      setItems(result.items);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load projects.");
    }
  }

  useEffect(() => {
    void load();
  }, [search, status, environment]);

  function startCreate() {
    setEditing(null);
    setForm({ name: "", description: "", environment: "development" });
    setOpen(true);
  }

  function startEdit(project: Project) {
    setEditing(project);
    setForm({
      name: project.name,
      description: project.description ?? "",
      environment: project.environment,
    });
    setOpen(true);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      if (editing) {
        await updateProject(editing.id, form);
      } else {
        await createProject(form);
      }
      setOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to save project.");
    }
  }

  async function confirmArchive() {
    if (!archiveId) return;
    try {
      await archiveProject(archiveId);
      setArchiveId(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to archive project.");
    }
  }

  return (
    <>
      <PageHeader
        title="Projects"
        description="Separate production, staging, and development event traffic."
        actions={
          <button
            type="button"
            onClick={startCreate}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white"
          >
            Create project
          </button>
        }
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search projects"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={environment}
          onChange={(event) => setEnvironment(event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All environments</option>
          <option value="development">Development</option>
          <option value="staging">Staging</option>
          <option value="production">Production</option>
        </select>
      </div>
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {items.length === 0 ? (
        <EmptyState title="No projects yet" description="Create a project to start receiving events." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Environment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((project) => (
                <tr key={project.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/projects/${project.id}`} className="font-medium text-teal-700">
                      {project.name}
                    </Link>
                    <p className="text-xs text-slate-500">{project.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={project.environment} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={project.status}
                      tone={project.status === "active" ? "ok" : "warn"}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <button type="button" onClick={() => startEdit(project)} className="text-teal-700">
                        Edit
                      </button>
                      {project.status === "active" ? (
                        <button type="button" onClick={() => setArchiveId(project.id)} className="text-amber-700">
                          Archive
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={open} title={editing ? "Edit project" : "Create project"} onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Environment
            <select
              value={form.environment}
              onChange={(event) =>
                setForm((current) => ({ ...current, environment: event.target.value as ProjectEnvironment }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </select>
          </label>
          <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white">
            {editing ? "Save changes" : "Create project"}
          </button>
        </form>
      </Modal>
      <ConfirmDialog
        open={Boolean(archiveId)}
        title="Archive project?"
        description="Archived projects keep historical events and endpoints, but they cannot accept new events."
        confirmLabel="Archive"
        onCancel={() => setArchiveId(null)}
        onConfirm={() => void confirmArchive()}
      />
    </>
  );
}
