"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { JsonViewer } from "@/components/JsonViewer";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ApiError, getEvent, listDeliveries, replayEvent, type DeliveryListItem, type EventDetail } from "@/lib/api";

export default function EventDetailPage() {
  const params = useParams<{ eventId: string }>();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [deliveries, setDeliveries] = useState<DeliveryListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [replayOpen, setReplayOpen] = useState(false);

  async function load() {
    try {
      const detail = await getEvent(params.eventId);
      const deliveryResult = await listDeliveries({ event_id: detail.id, page_size: 50 });
      setEvent(detail);
      setDeliveries(deliveryResult.items);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load event.");
    }
  }

  useEffect(() => {
    void load();
  }, [params.eventId]);

  return (
    <>
      <PageHeader title={event?.event_type ?? "Event"} description="Payload, matching endpoints, and delivery status." />
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {event ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap gap-2">
              <StatusBadge label={event.status} tone={event.status === "delivered" ? "ok" : "warn"} />
              <StatusBadge label={event.project?.name ?? "Project"} />
              {deliveries.length > 0 ? (
                <button type="button" onClick={() => setReplayOpen(true)} className="rounded-lg border border-slate-300 px-3 py-1 text-sm">
                  Replay event
                </button>
              ) : null}
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Event ID</dt>
                <dd className="font-medium text-slate-900">{event.id}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Created</dt>
                <dd className="font-medium text-slate-900">{new Date(event.created_at).toLocaleString()}</dd>
              </div>
            </dl>
          </div>
          <JsonViewer value={event.payload} />
          {deliveries.length === 0 ? (
            <EmptyState title="No matching deliveries" description="No active subscribed endpoint matched this event." />
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Endpoint</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Attempts</th>
                    <th className="px-4 py-3 font-medium">HTTP</th>
                    <th className="px-4 py-3 font-medium">Last error</th>
                    <th className="px-4 py-3 font-medium">Next retry</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-4 py-3">
                        <Link href={`/dashboard/deliveries/${item.id}`} className="font-medium text-teal-700">
                          {item.endpoint_name ?? item.endpoint_id}
                        </Link>
                      </td>
                      <td className="px-4 py-3"><StatusBadge label={item.status} tone={item.status === "succeeded" ? "ok" : "warn"} /></td>
                      <td className="px-4 py-3">{item.attempt_count}</td>
                      <td className="px-4 py-3">{item.last_http_status ?? "—"}</td>
                      <td className="px-4 py-3">{item.last_error_message ?? "—"}</td>
                      <td className="px-4 py-3">{item.next_retry_at ? new Date(item.next_retry_at).toLocaleString() : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}
      <ConfirmDialog
        open={replayOpen}
        title="Replay this event?"
        description="Replay creates new delivery records for the selected endpoints. Existing attempts stay unchanged."
        confirmLabel="Replay"
        onCancel={() => setReplayOpen(false)}
        onConfirm={() => {
          if (!event) return;
          const endpointIds = [...new Set(deliveries.map((item) => item.endpoint_id))];
          void replayEvent(event.project_id, event.id, endpointIds).then(() => {
            setReplayOpen(false);
            void load();
          });
        }}
      />
    </>
  );
}
