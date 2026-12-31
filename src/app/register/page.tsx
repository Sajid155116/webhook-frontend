"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { PageHeader } from "@/components/PageHeader";
import { ApiError } from "@/lib/api";

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    organization_name: "",
    owner_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to register.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <PageHeader
          title="Create an organization"
          description="Register as the organization owner. Platform administrators are provisioned separately."
        />
        <form className="space-y-4" onSubmit={onSubmit}>
          {(
            [
              ["organization_name", "Organization name", "text"],
              ["owner_name", "Owner name", "text"],
              ["email", "Email", "email"],
              ["password", "Password", "password"],
              ["confirm_password", "Confirm password", "password"],
            ] as const
          ).map(([field, label, type]) => (
            <label key={field} className="block text-sm font-medium text-slate-700">
              {label}
              <input
                type={type}
                value={form[field]}
                onChange={(event) => update(field, event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
              />
            </label>
          ))}
          {error ? <p className="text-sm text-amber-700">{error}</p> : null}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {submitting ? "Creating organization..." : "Create organization"}
          </button>
        </form>
        <p className="mt-4 text-sm text-slate-500">
          Already registered?{" "}
          <Link href="/login" className="font-medium text-teal-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
