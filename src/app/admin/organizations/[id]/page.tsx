"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  ApiError,
  getAdminOrganization,
  updateAdminOrganizationStatus,
  type AdminOrganizationDetail,
} from "@/lib/api";

export default function AdminOrganizationDetailPage() {
  const params = useParams<{ id: string }>();
  const [organization, setOrganization] = useState<AdminOrganizationDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setOrganization(await getAdminOrganization(params.id));
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load organization.");
    }
  }

  useEffect(() => {
    void load();
  }, [params.id]);

  const nextStatus = organization?.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";

  async function confirmStatusChange() {
    if (!organization) {
      return;
    }
    setBusy(true);
    try {
      setOrganization(await updateAdminOrganizationStatus(organization.id, nextStatus));
      setConfirmOpen(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to update organization status.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title={organization?.name ?? "Organization details"}
        description="Review tenant status and owner information."
      />
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      {organization ? (
        <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Slug</p>
              <p className="font-medium text-slate-900">{organization.slug}</p>
            </div>
            <StatusBadge
              label={organization.status}
              tone={organization.status === "ACTIVE" ? "ok" : "warn"}
            />
          </div>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-slate-500">Owner</dt>
              <dd className="font-medium text-slate-900">{organization.owner_name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Owner email</dt>
              <dd className="font-medium text-slate-900">{organization.owner_email ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Users</dt>
              <dd className="font-medium text-slate-900">{organization.user_count}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Created</dt>
              <dd className="font-medium text-slate-900">
                {new Date(organization.created_at).toLocaleString()}
              </dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="mt-6 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white"
          >
            {organization.status === "ACTIVE" ? "Suspend organization" : "Reactivate organization"}
          </button>
        </div>
      ) : null}
      <ConfirmDialog
        open={confirmOpen}
        title={nextStatus === "SUSPENDED" ? "Suspend organization?" : "Reactivate organization?"}
        description={
          nextStatus === "SUSPENDED"
            ? "Suspended organizations cannot sign in or access organization APIs."
            : "Reactivating restores owner access to this organization."
        }
        confirmLabel={nextStatus === "SUSPENDED" ? "Suspend" : "Reactivate"}
        busy={busy}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void confirmStatusChange()}
      />
    </>
  );
}
