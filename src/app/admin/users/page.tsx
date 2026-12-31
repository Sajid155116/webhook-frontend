"use client";

import { useEffect, useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { ApiError, getAdminUsers, type AdminUser } from "@/lib/api";

export default function AdminUsersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getAdminUsers({ page: 1, page_size: 50, search })
      .then((result) => {
        setItems(result.items);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Unable to load users.");
      });
  }, [search]);

  return (
    <>
      <PageHeader title="Users" description="Platform administrators and organization owners." />
      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search by name or email"
        className="mb-4 rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      {error ? <p className="mb-4 text-sm text-amber-700">{error}</p> : null}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Organization</th>
            </tr>
          </thead>
          <tbody>
            {items.map((user) => (
              <tr key={user.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-900">{user.full_name}</td>
                <td className="px-4 py-3 text-slate-600">{user.email}</td>
                <td className="px-4 py-3 text-slate-600">{user.role}</td>
                <td className="px-4 py-3 text-slate-600">{user.organization_name ?? "Platform"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
