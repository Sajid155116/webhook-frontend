"use client";

import { FormEvent, useEffect, useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { ApiError, getMyOrganization, updateMyOrganization } from "@/lib/api";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getMyOrganization()
      .then((organization) => {
        setName(organization.name);
        setStatus(organization.status);
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load organization.");
      });
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    try {
      const organization = await updateMyOrganization(name);
      setName(organization.name);
      setMessage("Organization updated.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to update organization.");
    }
  }

  return (
    <>
      <PageHeader title="Settings" description="Manage your organization profile." />
      <form onSubmit={onSubmit} className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <label className="block text-sm font-medium text-slate-700">
          Organization name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
          />
        </label>
        <p className="mt-3 text-sm text-slate-500">Status: {status || "—"}</p>
        {error ? <p className="mt-3 text-sm text-amber-700">{error}</p> : null}
        {message ? <p className="mt-3 text-sm text-teal-700">{message}</p> : null}
        <button type="submit" className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white">
          Save changes
        </button>
      </form>
    </>
  );
}
