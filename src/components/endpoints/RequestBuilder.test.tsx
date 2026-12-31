import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RequestBuilder } from "@/components/endpoints/RequestBuilder";
import { parseEndpointCurl } from "@/lib/api";
import { defaultBuilderState, validateJsonBody } from "@/lib/endpointConfig";

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    parseEndpointCurl: vi.fn(async () => ({
      http_method: "POST",
      url: "https://example.com/orders",
      url_template: "https://example.com/orders",
      query_params: [{ enabled: true, key: "source", value: "webhook" }],
      headers: [{ enabled: true, key: "Content-Type", value: "application/json" }],
      body_type: "json",
      body_template: { order_id: "ORD-1001" },
      auth_type: "bearer",
      auth_config: { token: "example-token" },
      warnings: ["Imported command contains credentials. Review them before saving."],
    })),
    previewEndpoint: vi.fn(async () => ({
      http_method: "POST",
      url: "https://example.com/orders/ORD-1001",
      query_params: [],
      headers: [{ key: "Authorization", value: "********", sensitive: true }],
      body: { reference: "ORD-1001" },
      content_type: "application/json",
      timeout_seconds: 10,
      follow_redirects: false,
    })),
  };
});

afterEach(() => {
  cleanup();
});

describe("RequestBuilder", () => {
  it("selects an HTTP method and manages params and headers", async () => {
    const user = userEvent.setup();
    let state = defaultBuilderState("project-1");
    const onChange = vi.fn((next) => {
      state = next;
    });

    const { rerender } = render(
      <RequestBuilder
        state={state}
        projects={[{ id: "project-1", organization_id: "org", name: "Production", slug: "production", description: null, environment: "production", status: "active", created_at: "", updated_at: "" }]}
        events={[]}
        saving={false}
        error={null}
        onChange={onChange}
        onSave={async () => undefined}
      />,
    );

    await user.selectOptions(screen.getByLabelText("HTTP method"), "PUT");
    expect(onChange).toHaveBeenCalled();

    rerender(
      <RequestBuilder
        state={{ ...state, http_method: "PUT" }}
        projects={[{ id: "project-1", organization_id: "org", name: "Production", slug: "production", description: null, environment: "production", status: "active", created_at: "", updated_at: "" }]}
        events={[]}
        saving={false}
        error={null}
        onChange={onChange}
        onSave={async () => undefined}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Add row" }));
    await user.click(screen.getByRole("button", { name: "Headers" }));
    expect(screen.getByText("Secret")).toBeInTheDocument();
  });

  it("validates JSON body content", () => {
    expect(validateJsonBody("json", "{bad")).toBeTruthy();
    expect(validateJsonBody("json", '{"ok":true}')).toBeNull();
  });

  it("imports cURL, shows variables, and previews a masked request", async () => {
    const user = userEvent.setup();
    let state = defaultBuilderState("project-1");
    const onChange = vi.fn((next) => {
      state = next;
    });
    const onSave = vi.fn(async () => undefined);

    const { rerender } = render(
      <RequestBuilder
        state={state}
        projects={[{ id: "project-1", organization_id: "org", name: "Production", slug: "production", description: null, environment: "production", status: "active", created_at: "", updated_at: "" }]}
        events={[]}
        saving={false}
        error="Unable to create endpoint."
        onChange={onChange}
        onSave={onSave}
      />,
    );

    expect(screen.getAllByText("{{event.data.order_id}}").length).toBeGreaterThan(0);
    expect(screen.getByText("Unable to create endpoint.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Import cURL" }));
    await user.type(screen.getByLabelText("cURL command"), "curl https://example.com/orders");
    await user.click(screen.getByRole("button", { name: "Parse and review" }));
    expect(await screen.findByText("Review parsed request before applying")).toBeInTheDocument();
    expect(screen.getByText("Imported command contains credentials. Review them before saving.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Apply configuration" }));
    expect(onChange).toHaveBeenCalled();

    rerender(
      <RequestBuilder
        state={{
          ...state,
          auth_type: "bearer",
          auth_config: { token: "********", token_configured: "true" },
        }}
        projects={[{ id: "project-1", organization_id: "org", name: "Production", slug: "production", description: null, environment: "production", status: "active", created_at: "", updated_at: "" }]}
        events={[]}
        saving={false}
        error={null}
        onChange={onChange}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Authentication" }));
    expect(screen.getByText("A credential is already stored and masked.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Preview request" }));
    expect(await screen.findByText("POST https://example.com/orders/ORD-1001")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save endpoint" }));
    expect(onSave).toHaveBeenCalled();
  });

  it("does not call parse-curl when no project is selected", async () => {
    const user = userEvent.setup();
    render(
      <RequestBuilder
        state={defaultBuilderState()}
        projects={[]}
        events={[]}
        saving={false}
        error={null}
        onChange={() => undefined}
        onSave={async () => undefined}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Import cURL" }));
    await user.type(screen.getByLabelText("cURL command"), "curl https://example.com/orders");
    await user.click(screen.getByRole("button", { name: "Parse and review" }));
    expect(await screen.findByText("Select a project before importing a cURL command.")).toBeInTheDocument();
    expect(parseEndpointCurl).not.toHaveBeenCalled();
  });
});
