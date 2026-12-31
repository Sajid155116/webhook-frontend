"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import Link from "next/link";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { RequestBuilder } from "@/components/endpoints/RequestBuilder";
import { ApiError, createEndpoint, listEvents, listProjects, type EventListItem, type Project } from "@/lib/api";
import { defaultBuilderState, toConfigInput, validateJsonBody, type RequestBuilderState } from "@/lib/endpointConfig";

export default function NewEndpointPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [state, setState] = useState<RequestBuilderState>(defaultBuilderState());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void Promise.all([listProjects({ page_size: 50, status: "active" }), listEvents({ page_size: 20 })])
      .then(([projectResult, eventResult]) => {
        setProjects(projectResult.items);
        setEvents(eventResult.items);
        setState((current) => ({ ...current, project_id: current.project_id || projectResult.items[0]?.id || "" }));
        setLoaded(true);
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load projects.");
        setLoaded(true);
      });
  }, []);

  async function onSave() {
    const jsonError = validateJsonBody(state.body_type, state.body_text);
    if (jsonError) {
      setError(jsonError);
      return;
    }
    if (!state.project_id) {
      setError("Create and select a project before saving an endpoint.");
      return;
    }
    setSaving(true);
    try {
      const created = await createEndpoint({
        ...toConfigInput(state),
        project_id: state.project_id,
        name: state.name,
      });
      sessionStorage.setItem(`endpoint-secret:${created.id}`, created.signing_secret);
      router.push(`/dashboard/endpoints/${created.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to create endpoint.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Create endpoint"
        description="Build the outgoing HTTP request that will be used when delivery is enabled."
      />
      {!loaded ? <p className="text-sm text-slate-500">Loading projects...</p> : null}
      {loaded && projects.length === 0 ? (
        <EmptyState
          title="Create a project first"
          description="Webhook endpoints belong to a project. Create a project, then import or build the outgoing request."
        />
      ) : null}
      {loaded && projects.length > 0 ? (
        <RequestBuilder
          state={state}
          projects={projects}
          events={events.filter((item) => item.project_id === state.project_id)}
          saving={saving}
          error={error}
          onChange={setState}
          onSave={onSave}
        />
      ) : null}
      {loaded && projects.length === 0 ? (
        <p className="mt-4 text-sm">
          <Link href="/dashboard/projects" className="text-teal-700">
            Go to projects
          </Link>
        </p>
      ) : null}
    </>
  );
}
