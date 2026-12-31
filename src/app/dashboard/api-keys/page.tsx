"use client";

import { FormEvent, useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import {
  ApiError,
  createApiKey,
  listApiKeys,
  listProjects,
  revokeApiKey,
  type ApiKey,
  type Project,
} from "@/lib/api";

export default function ApiKeysPage() {
  const [items, setItems] = useState<ApiKey[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const [form, setForm] = useState({ project_id: "", name: "" });

  async function load() {
    try {
      const [keys, projectResult] = await Promise.all([
        listApiKeys({ page_size: 50 }),
        listProjects({ page_size: 50, status: "active" }),
      ]);
      setItems(keys.items);
      setProjects(projectResult.items);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load API keys.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const created = await createApiKey(form.project_id, form.name);
      setCreatedKey(created.api_key);
      setOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to create API key.");
    }
  }

  async function copyKey() {
    if (!createdKey) return;
    try {
      await navigator.clipboard.writeText(createdKey);
      setCopied(true);
    } catch {
      setError("Unable to copy the API key. Select and copy it manually.");
    }
  }

  async function confirmRevoke() {
    if (!revokeId) return;
    await revokeApiKey(revokeId);
    setRevokeId(null);
    await load();
  }

  return (
    <>
      <PageHeader
        title="API keys"
        description="Project-scoped keys for publishing events. Complete keys are shown only once."
        actions={
          <button
            type="button"
            onClick={() => {
              setForm({ project_id: projects[0]?.id ?? "", name: "" });
              setOpen(true);
            }}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white"
          >
            Create API key
          </button>
        }
      />
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {createdKey ? (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-medium">Copy this API key now. It cannot be viewed again after you leave this screen.</p>
          <code className="mt-2 block break-all">{createdKey}</code>
          <button type="button" onClick={() => void copyKey()} className="mt-3 text-teal-800">
            {copied ? "Copied" : "Copy key"}
          </button>
        </div>
      ) : null}
      {items.length === 0 ? (
        <EmptyState title="No API keys yet" description="Create a key for an active project to publish events." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Prefix</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Last used</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((key) => (
                <tr key={key.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{key.name}</td>
                  <td className="px-4 py-3 text-slate-600">{key.key_prefix}…</td>
                  <td className="px-4 py-3 text-slate-600">{key.project_name ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {key.last_used_at ? new Date(key.last_used_at).toLocaleString() : "Never"}
                  </td>
                  <td className="px-4 py-3">
                    {key.revoked_at ? (
                      <StatusBadge label="revoked" tone="warn" />
                    ) : (
                      <button type="button" onClick={() => setRevokeId(key.id)} className="text-amber-700">
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={open} title="Create API key" onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Project
            <select
              value={form.project_id}
              onChange={(event) => setForm((current) => ({ ...current, project_id: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white">
            Generate key
          </button>
        </form>
      </Modal>
      <ConfirmDialog
        open={Boolean(revokeId)}
        title="Revoke API key?"
        description="Revoked keys immediately stop working for event ingestion."
        confirmLabel="Revoke"
        onCancel={() => setRevokeId(null)}
        onConfirm={() => void confirmRevoke()}
      />
    </>
  );
}
