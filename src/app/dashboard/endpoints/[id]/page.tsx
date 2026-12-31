"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { RequestBuilder } from "@/components/endpoints/RequestBuilder";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  ApiError,
  disableEndpoint,
  enableEndpoint,
  getEndpoint,
  listEvents,
  listProjects,
  rotateEndpointSecret,
  updateEndpoint,
  type Endpoint,
  type EventListItem,
  type Project,
} from "@/lib/api";
import { stateFromEndpoint, toConfigInput, validateJsonBody, type RequestBuilderState } from "@/lib/endpointConfig";

export default function EndpointDetailsPage() {
  const params = useParams<{ id: string }>();
  const [endpoint, setEndpoint] = useState<Endpoint | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [state, setState] = useState<RequestBuilderState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);
  const [rotateOpen, setRotateOpen] = useState(false);

  async function load() {
    try {
      const [detail, projectResult, eventResult] = await Promise.all([
        getEndpoint(params.id),
        listProjects({ page_size: 50 }),
        listEvents({ page_size: 20 }),
      ]);
      setEndpoint(detail);
      setState(stateFromEndpoint(detail));
      setProjects(projectResult.items);
      setEvents(eventResult.items);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load endpoint.");
    }
  }

  useEffect(() => {
    const stored = sessionStorage.getItem(`endpoint-secret:${params.id}`);
    if (stored) {
      setSecret(stored);
      sessionStorage.removeItem(`endpoint-secret:${params.id}`);
    }
    void load();
  }, [params.id]);

  async function onSave() {
    if (!state) return;
    const jsonError = validateJsonBody(state.body_type, state.body_text);
    if (jsonError) {
      setError(jsonError);
      return;
    }
    setSaving(true);
    try {
      const updated = await updateEndpoint(params.id, toConfigInput(state));
      if (state.enabled && updated.status !== "active") {
        await enableEndpoint(params.id);
      }
      if (!state.enabled && updated.status === "active") {
        await disableEndpoint(params.id);
      }
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to update endpoint.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmRotate() {
    const rotated = await rotateEndpointSecret(params.id);
    setSecret(rotated.signing_secret);
    setRotateOpen(false);
  }

  return (
    <>
      <PageHeader
        title={endpoint?.name ?? "Endpoint"}
        description="Configure the outgoing request, preview event mapping, and manage signing secrets."
        actions={
          <button
            type="button"
            onClick={() => setRotateOpen(true)}
            className="rounded-lg border border-amber-300 px-4 py-2 text-sm text-amber-800"
          >
            Rotate secret
          </button>
        }
      />
      {endpoint ? (
        <div className="mb-4 flex flex-wrap gap-2">
          <StatusBadge label={endpoint.status} tone={endpoint.status === "active" ? "ok" : "warn"} />
          <StatusBadge label={`v${endpoint.config_version}`} />
        </div>
      ) : null}
      {secret ? (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-medium">Copy this signing secret now. It will not be shown again.</p>
          <code className="mt-2 block break-all">{secret}</code>
        </div>
      ) : null}
      {state ? (
        <RequestBuilder
          state={state}
          projects={projects}
          events={events.filter((item) => item.project_id === state.project_id)}
          saving={saving}
          error={error}
          onChange={setState}
          onSave={onSave}
        />
      ) : error ? (
        <p className="text-sm text-amber-700">{error}</p>
      ) : null}
      <ConfirmDialog
        open={rotateOpen}
        title="Rotate signing secret?"
        description="The current secret will stop working after rotation. The new secret is shown only once."
        confirmLabel="Rotate"
        onCancel={() => setRotateOpen(false)}
        onConfirm={() => void confirmRotate()}
      />
    </>
  );
}
