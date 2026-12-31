"use client";

import { useEffect, useState } from "react";

import { getHealth, getReadiness, type HealthResponse, type ReadinessResponse } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";

export function BackendStatus() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [readiness, setReadiness] = useState<ReadinessResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [healthResult, readinessResult] = await Promise.all([getHealth(), getReadiness()]);
        if (!cancelled) {
          setHealth(healthResult);
          setReadiness(readinessResult);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to reach the backend");
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Platform connectivity</h2>
          <p className="mt-1 text-sm text-slate-500">
            Live checks against the FastAPI health endpoints.
          </p>
        </div>
        <StatusBadge
          label={error ? "Backend unreachable" : health ? "Frontend running" : "Checking"}
          tone={error ? "warn" : health ? "ok" : "neutral"}
        />
      </div>

      {error ? (
        <p className="mt-4 text-sm text-amber-700">{error}</p>
      ) : (
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs uppercase tracking-wide text-slate-500">Backend</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {health ? `${health.service} · ${health.status}` : "Waiting for response"}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs uppercase tracking-wide text-slate-500">Readiness</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {readiness ? readiness.status : "Waiting for response"}
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}
