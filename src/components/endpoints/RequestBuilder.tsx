"use client";

import { useMemo, useState } from "react";

import { JsonViewer } from "@/components/JsonViewer";
import { Modal } from "@/components/ui/Modal";
import {
  ApiError,
  parseEndpointCurl,
  previewEndpoint,
  type CurlParseResult,
  type EventListItem,
  type HttpMethod,
  type KeyValueItem,
  type Project,
  type RenderedRequest,
} from "@/lib/api";
import {
  DEFAULT_SAMPLE_EVENT,
  HTTP_METHODS,
  VARIABLE_HELP,
  emptyPair,
  toConfigInput,
  validateJsonBody,
  type RequestBuilderState,
} from "@/lib/endpointConfig";

const TABS = ["Params", "Headers", "Body", "Authentication", "Settings"] as const;

export function RequestBuilder({
  state,
  projects,
  events,
  saving,
  error,
  onChange,
  onSave,
}: {
  state: RequestBuilderState;
  projects: Project[];
  events: EventListItem[];
  saving: boolean;
  error: string | null;
  onChange: (state: RequestBuilderState) => void;
  onSave: () => Promise<void>;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Params");
  const [curlOpen, setCurlOpen] = useState(false);
  const [curlCommand, setCurlCommand] = useState("");
  const [curlError, setCurlError] = useState<string | null>(null);
  const [curlWarnings, setCurlWarnings] = useState<string[]>([]);
  const [curlReview, setCurlReview] = useState<CurlParseResult | null>(null);
  const [preview, setPreview] = useState<RenderedRequest | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [sampleEventId, setSampleEventId] = useState("");
  const jsonError = useMemo(() => validateJsonBody(state.body_type, state.body_text), [state.body_type, state.body_text]);

  function update<K extends keyof RequestBuilderState>(key: K, value: RequestBuilderState[K]) {
    onChange({ ...state, [key]: value });
  }

  function updatePair(kind: "query_params" | "headers", index: number, patch: Partial<KeyValueItem>) {
    const next = state[kind].map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item));
    update(kind, next);
  }

  async function parseCurl() {
    setCurlError(null);
    setCurlReview(null);
    if (!state.project_id) {
      setCurlError("Select a project before importing a cURL command.");
      return;
    }
    try {
      const parsed = await parseEndpointCurl(state.project_id, curlCommand);
      setCurlReview(parsed);
    } catch (err) {
      setCurlError(err instanceof ApiError ? err.message : "Unable to parse cURL command.");
    }
  }

  function applyCurl() {
    if (!curlReview) {
      return;
    }
    onChange({
      ...state,
      http_method: curlReview.http_method,
      url_template: curlReview.url_template,
      query_params: curlReview.query_params.length ? curlReview.query_params : [emptyPair()],
      headers: curlReview.headers.length ? curlReview.headers : [emptyPair()],
      body_type: curlReview.body_type,
      body_text:
        curlReview.body_type === "json"
          ? JSON.stringify(
              typeof curlReview.body_template === "string"
                ? JSON.parse(curlReview.body_template)
                : curlReview.body_template,
              null,
              2,
            )
          : typeof curlReview.body_template === "string"
            ? curlReview.body_template
            : "",
      auth_type: curlReview.auth_type,
      auth_config: curlReview.auth_config,
      follow_redirects: Boolean(curlReview.follow_redirects),
    });
    setCurlWarnings(curlReview.warnings);
    setCurlOpen(false);
    setCurlReview(null);
  }

  async function runPreview() {
    setPreviewError(null);
    const validation = validateJsonBody(state.body_type, state.body_text);
    if (validation) {
      setPreviewError(validation);
      return;
    }
    if (!state.project_id) {
      setPreviewError("Select a project before previewing the request.");
      return;
    }
    try {
      const selected = events.find((item) => item.id === sampleEventId);
      const result = await previewEndpoint(state.project_id, {
        config: toConfigInput(state),
        event_id: selected?.id,
        event: selected
          ? undefined
          : {
              ...DEFAULT_SAMPLE_EVENT,
            },
      });
      setPreview(result);
    } catch (err) {
      setPreview(null);
      setPreviewError(err instanceof ApiError ? err.message : "Unable to preview request.");
    }
  }

  return (
    <div className="space-y-6">
      {error ? <p className="text-sm text-amber-700">{error}</p> : null}
      {curlWarnings.length ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {curlWarnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      ) : null}

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-[140px_1fr_120px_auto_auto]">
          <select
            aria-label="HTTP method"
            value={state.http_method}
            onChange={(event) => update("http_method", event.target.value as HttpMethod)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {HTTP_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
          <input
            aria-label="Destination URL"
            value={state.url_template}
            onChange={(event) => update("url_template", event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            aria-label="Timeout seconds"
            type="number"
            min={1}
            max={30}
            value={state.timeout_seconds}
            onChange={(event) => update("timeout_seconds", Number(event.target.value))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => setCurlOpen(true)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
          >
            Import cURL
          </button>
          <button
            type="button"
            onClick={() => void onSave()}
            disabled={saving || Boolean(jsonError)}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save endpoint"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Name
          <input
            value={state.name}
            onChange={(event) => update("name", event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Project
          <select
            value={state.project_id}
            onChange={(event) => update("project_id", event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {projects.length === 0 ? <option value="">No projects available</option> : null}
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`rounded-lg px-3 py-2 text-sm ${tab === item ? "bg-slate-900 text-white" : "bg-white text-slate-700 border border-slate-200"}`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Params" ? (
        <PairTable
          items={state.query_params}
          onAdd={() => update("query_params", [...state.query_params, emptyPair()])}
          onChange={(index, patch) => updatePair("query_params", index, patch)}
          onRemove={(index) => update("query_params", state.query_params.filter((_, itemIndex) => itemIndex !== index))}
        />
      ) : null}

      {tab === "Headers" ? (
        <PairTable
          items={state.headers}
          sensitive
          onAdd={() => update("headers", [...state.headers, emptyPair()])}
          onChange={(index, patch) => updatePair("headers", index, patch)}
          onRemove={(index) => update("headers", state.headers.filter((_, itemIndex) => itemIndex !== index))}
        />
      ) : null}

      {tab === "Body" ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <select
            aria-label="Body type"
            value={state.body_type}
            onChange={(event) => update("body_type", event.target.value as RequestBuilderState["body_type"])}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="json">JSON</option>
            <option value="raw">Raw text</option>
            <option value="form">Form URL encoded</option>
            <option value="none">No body</option>
          </select>
          {state.body_type !== "none" ? (
            <textarea
              aria-label="Request body"
              value={state.body_text}
              onChange={(event) => update("body_text", event.target.value)}
              rows={12}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            />
          ) : null}
          {state.body_type === "json" ? (
            <button
              type="button"
              onClick={() => {
                try {
                  update("body_text", JSON.stringify(JSON.parse(state.body_text), null, 2));
                } catch {
                  undefined;
                }
              }}
              className="text-sm text-teal-700"
            >
              Format JSON
            </button>
          ) : null}
          {jsonError ? <p className="text-sm text-amber-700">{jsonError}</p> : null}
        </div>
      ) : null}

      {tab === "Authentication" ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <select
            aria-label="Authentication type"
            value={state.auth_type}
            onChange={(event) => update("auth_type", event.target.value as RequestBuilderState["auth_type"])}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="none">No authentication</option>
            <option value="bearer">Bearer token</option>
            <option value="basic">Basic authentication</option>
            <option value="api_key_header">API key in header</option>
            <option value="api_key_query">API key in query parameter</option>
          </select>
          {state.auth_type === "bearer" ? (
            <SecretField
              label="Bearer token"
              value={state.auth_config.token ?? ""}
              configured={state.auth_config.token_configured === "true"}
              onChange={(value) => update("auth_config", { ...state.auth_config, token: value })}
            />
          ) : null}
          {state.auth_type === "basic" ? (
            <>
              <input
                aria-label="Basic username"
                value={state.auth_config.username ?? ""}
                onChange={(event) => update("auth_config", { ...state.auth_config, username: event.target.value })}
                placeholder="Username"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <SecretField
                label="Password"
                value={state.auth_config.password ?? ""}
                configured={state.auth_config.password_configured === "true"}
                onChange={(value) => update("auth_config", { ...state.auth_config, password: value })}
              />
            </>
          ) : null}
          {state.auth_type === "api_key_header" ? (
            <>
              <input
                aria-label="API key header name"
                value={state.auth_config.header_name ?? "X-API-Key"}
                onChange={(event) => update("auth_config", { ...state.auth_config, header_name: event.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <SecretField
                label="API key"
                value={state.auth_config.api_key ?? ""}
                configured={state.auth_config.api_key_configured === "true"}
                onChange={(value) => update("auth_config", { ...state.auth_config, api_key: value })}
              />
            </>
          ) : null}
          {state.auth_type === "api_key_query" ? (
            <>
              <input
                aria-label="API key query parameter"
                value={state.auth_config.param_name ?? "api_key"}
                onChange={(event) => update("auth_config", { ...state.auth_config, param_name: event.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <SecretField
                label="API key"
                value={state.auth_config.api_key ?? ""}
                configured={state.auth_config.api_key_configured === "true"}
                onChange={(value) => update("auth_config", { ...state.auth_config, api_key: value })}
              />
            </>
          ) : null}
        </div>
      ) : null}

      {tab === "Settings" ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea
              value={state.description}
              onChange={(event) => update("description", event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Subscribed events
            <input
              value={state.subscribed_events}
              onChange={(event) => update("subscribed_events", event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={state.follow_redirects}
              onChange={(event) => update("follow_redirects", event.target.checked)}
            />
            Follow redirects
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={state.enabled}
              onChange={(event) => update("enabled", event.target.checked)}
            />
            Endpoint enabled
          </label>
        </div>
      ) : null}

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm font-medium text-slate-900">Available variables</p>
        <p className="mt-1 text-xs text-slate-500">
          Use these placeholders in the URL, params, headers, and body. Expressions are not supported.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {VARIABLE_HELP.map((item) => (
            <code key={item} className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
              {item}
            </code>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Sample event"
            value={sampleEventId}
            onChange={(event) => setSampleEventId(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Use built-in sample event</option>
            {events.map((item) => (
              <option key={item.id} value={item.id}>
                {item.event_type} · {item.id}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void runPreview()}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
          >
            Preview request
          </button>
        </div>
        {previewError ? <p className="text-sm text-amber-700">{previewError}</p> : null}
        {preview ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-700">
              {preview.http_method} {preview.url}
            </p>
            <p className="text-xs text-slate-500">
              Timeout {preview.timeout_seconds}s · {preview.content_type ?? "no content type"}
            </p>
            <JsonViewer value={preview} />
          </div>
        ) : null}
      </div>

      <Modal
        open={curlOpen}
        title="Import cURL"
        onClose={() => {
          setCurlOpen(false);
          setCurlReview(null);
          setCurlError(null);
        }}
      >
        <div className="space-y-3">
          <textarea
            aria-label="cURL command"
            value={curlCommand}
            onChange={(event) => {
              setCurlCommand(event.target.value);
              setCurlReview(null);
            }}
            rows={10}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
          />
          {curlError ? <p className="text-sm text-amber-700">{curlError}</p> : null}
          {curlReview ? (
            <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
              <p className="font-medium text-slate-800">Review parsed request before applying</p>
              <p>
                {curlReview.http_method} {curlReview.url_template}
              </p>
              <p>Query params: {curlReview.query_params.length}</p>
              <p>Headers: {curlReview.headers.length}</p>
              <p>Body type: {curlReview.body_type}</p>
              <p>Authentication: {curlReview.auth_type}</p>
              {curlReview.warnings.map((warning) => (
                <p key={warning} className="text-amber-800">
                  {warning}
                </p>
              ))}
            </div>
          ) : null}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void parseCurl()}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white"
            >
              Parse and review
            </button>
            {curlReview ? (
              <button
                type="button"
                onClick={applyCurl}
                className="rounded-lg border border-teal-700 px-4 py-2 text-sm font-medium text-teal-800"
              >
                Apply configuration
              </button>
            ) : null}
          </div>
        </div>
      </Modal>
    </div>
  );
}

function PairTable({
  items,
  sensitive = false,
  onAdd,
  onChange,
  onRemove,
}: {
  items: KeyValueItem[];
  sensitive?: boolean;
  onAdd: () => void;
  onChange: (index: number, patch: Partial<KeyValueItem>) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-3 py-2">On</th>
            <th className="px-3 py-2">Key</th>
            <th className="px-3 py-2">Value</th>
            <th className="px-3 py-2">Description</th>
            {sensitive ? <th className="px-3 py-2">Secret</th> : null}
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={`${item.key}-${index}`} className="border-t border-slate-100">
              <td className="px-3 py-2">
                <input
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(event) => onChange(index, { enabled: event.target.checked })}
                />
              </td>
              <td className="px-3 py-2">
                <input
                  aria-label="Parameter key"
                  value={item.key}
                  onChange={(event) => onChange(index, { key: event.target.value })}
                  className="w-full rounded border border-slate-300 px-2 py-1"
                />
              </td>
              <td className="px-3 py-2">
                <input
                  aria-label="Parameter value"
                  type={item.sensitive ? "password" : "text"}
                  value={item.value}
                  onChange={(event) => onChange(index, { value: event.target.value })}
                  className="w-full rounded border border-slate-300 px-2 py-1"
                />
              </td>
              <td className="px-3 py-2">
                <input
                  value={item.description ?? ""}
                  onChange={(event) => onChange(index, { description: event.target.value })}
                  className="w-full rounded border border-slate-300 px-2 py-1"
                />
              </td>
              {sensitive ? (
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    checked={Boolean(item.sensitive)}
                    onChange={(event) => onChange(index, { sensitive: event.target.checked })}
                  />
                </td>
              ) : null}
              <td className="px-3 py-2">
                <button type="button" onClick={() => onRemove(index)} className="text-amber-700">
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={onAdd} className="px-3 py-2 text-sm text-teal-700">
        Add row
      </button>
    </div>
  );
}

function SecretField({
  label,
  value,
  configured,
  onChange,
}: {
  label: string;
  value: string;
  configured: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        aria-label={label}
        type="password"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={configured ? "Configured. Enter a new value to replace it." : ""}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      {configured ? <span className="mt-1 block text-xs text-slate-500">A credential is already stored and masked.</span> : null}
    </label>
  );
}
