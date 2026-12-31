import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import DeliveriesPage from "@/app/dashboard/deliveries/page";

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    listProjects: vi.fn(async () => ({ items: [], total: 0, page: 1, page_size: 50 })),
    listEndpoints: vi.fn(async () => ({ items: [], total: 0, page: 1, page_size: 50 })),
    listDeliveries: vi.fn(async () => ({
      items: [
        {
          id: "del-1",
          event_id: "evt-1",
          endpoint_id: "ep-1",
          endpoint_name: "Orders",
          organization_id: "org",
          project_id: "proj",
          destination_url: "https://example.com/orders",
          status: "succeeded",
          attempt_count: 1,
          max_attempts: 5,
          last_http_status: 200,
          last_error_code: null,
          last_error_message: null,
          next_retry_at: null,
          last_attempt_at: "2026-12-30T10:00:00Z",
          created_at: "2026-12-30T10:00:00Z",
          configuration_version: 1,
        },
      ],
      total: 1,
      page: 1,
      page_size: 20,
    })),
  };
});

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

afterEach(() => {
  cleanup();
});

describe("DeliveriesPage", () => {
  it("renders delivery rows from the backend", async () => {
    render(<DeliveriesPage />);
    expect(await screen.findByText("Orders")).toBeInTheDocument();
    expect(screen.getAllByText("succeeded").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Status")).toBeInTheDocument();
  });
});
