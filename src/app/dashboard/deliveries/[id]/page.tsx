"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { JsonViewer } from "@/components/JsonViewer";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ApiError, cancelDelivery, getDelivery, retryDelivery, type DeliveryDetail } from "@/lib/api";

export default function DeliveryDetailPage() {
  const params = useParams<{ id: string }>();
  const [delivery, setDelivery] = useState<DeliveryDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryOpen, setRetryOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  async function load() {
    try {
      setDelivery(await getDelivery(params.id));
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load delivery.");
    }
  }

  useEffect(() => {
    void load();
  }, [params.id]);

  const canRetry = delivery && ["failed", "unknown", "retry_scheduled"].includes(delivery.status);
  const canCancel = delivery && ["pending", "queued", "retry_scheduled"].includes(delivery.status);

  return (
    <>
      <PageHeader title="Delivery" description="Resolved request, response, attempts, and audit history." />
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {delivery ? (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <StatusBadge label={delivery.status} tone={delivery.status === "succeeded" ? "ok" : "warn"} />
            <StatusBadge label={`config v${delivery.configuration_version}`} />
            {canRetry ? (
              <button type="button" onClick={() => setRetryOpen(true)} className="rounded-lg bg-teal-700 px-3 py-1 text-sm text-white">Retry now</button>
            ) : null}
            {canCancel ? (
              <button type="button" onClick={() => setCancelOpen(true)} className="rounded-lg border border-amber-300 px-3 py-1 text-sm text-amber-800">Cancel</button>
            ) : null}
          </div>
          {delivery.warning ? <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{delivery.warning}</p> : null}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
              <p>Event: {delivery.event_id}</p>
              <p>Endpoint: {delivery.endpoint_name ?? delivery.endpoint_id}</p>
              <p>Destination: {delivery.destination_url}</p>
              <p>Attempts: {delivery.attempt_count}/{delivery.max_attempts}</p>
              <p>Last HTTP status: {delivery.last_http_status ?? "—"}</p>
              <p>Last error: {delivery.last_error_message ?? "—"}</p>
              <p>Next retry: {delivery.next_retry_at ? new Date(delivery.next_retry_at).toLocaleString() : "—"}</p>
            </div>
            <JsonViewer value={delivery.event_payload} />
          </div>
          <section>
            <h2 className="mb-3 text-lg font-semibold">Attempt timeline</h2>
            <div className="space-y-3">
              {delivery.attempts.map((attempt) => (
                <div key={attempt.id} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                  <p className="font-medium">Attempt {attempt.attempt_number}</p>
                  <p>{attempt.outcome} {attempt.response_status_code ? `- HTTP ${attempt.response_status_code}` : ""} {attempt.error_message ? `- ${attempt.error_message}` : ""}</p>
                  <p>Duration: {attempt.duration_ms ?? "—"} ms</p>
                  <p>{attempt.http_method} {attempt.resolved_url}</p>
                  <JsonViewer value={{ request_headers: attempt.request_headers, request_body: attempt.request_body, response_body: attempt.response_body }} />
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}
      <ConfirmDialog
        open={retryOpen}
        title="Retry this delivery?"
        description={delivery?.status === "unknown" ? "The destination may already have processed this request. Retry only if it is idempotent." : "A new attempt will be queued for this delivery."}
        confirmLabel="Retry"
        onCancel={() => setRetryOpen(false)}
        onConfirm={() => {
          if (!delivery) return;
          void retryDelivery(delivery.project_id, delivery.id).then((result) => {
            setDelivery(result);
            setRetryOpen(false);
          });
        }}
      />
      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this delivery?"
        description="Pending execution will stop. Historical attempts stay unchanged."
        confirmLabel="Cancel delivery"
        onCancel={() => setCancelOpen(false)}
        onConfirm={() => {
          if (!delivery) return;
          void cancelDelivery(delivery.project_id, delivery.id).then((result) => {
            setDelivery(result);
            setCancelOpen(false);
          });
        }}
      />
    </>
  );
}
