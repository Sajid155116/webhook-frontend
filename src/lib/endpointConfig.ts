import type { AuthType, BodyType, Endpoint, EndpointConfigInput, HttpMethod, KeyValueItem } from "@/lib/api";

export const HTTP_METHODS: HttpMethod[] = ["POST", "PUT", "PATCH", "GET", "DELETE"];
export const MASK = "********";

export const DEFAULT_SAMPLE_EVENT = {
  id: "evt_123",
  type: "order.created",
  timestamp: "2026-12-30T10:00:00Z",
  data: {
    order_id: "ORD-1001",
    customer: { name: "John" },
    amount: 500,
  },
};

export const VARIABLE_HELP = [
  "{{event.id}}",
  "{{event.type}}",
  "{{event.timestamp}}",
  "{{event.data.order_id}}",
  "{{event.data.customer.name}}",
  "{{delivery.id}}",
  "{{delivery.attempt_number}}",
];

export type RequestBuilderState = {
  project_id: string;
  name: string;
  description: string;
  subscribed_events: string;
  http_method: HttpMethod;
  url_template: string;
  timeout_seconds: number;
  follow_redirects: boolean;
  enabled: boolean;
  query_params: KeyValueItem[];
  headers: KeyValueItem[];
  body_type: BodyType;
  body_text: string;
  auth_type: AuthType;
  auth_config: Record<string, string>;
};

export function emptyPair(): KeyValueItem {
  return { enabled: true, key: "", value: "", description: "", sensitive: false };
}

export function defaultBuilderState(projectId = ""): RequestBuilderState {
  return {
    project_id: projectId,
    name: "",
    description: "",
    subscribed_events: "order.created",
    http_method: "POST",
    url_template: "https://",
    timeout_seconds: 10,
    follow_redirects: false,
    enabled: true,
    query_params: [emptyPair()],
    headers: [
      { enabled: true, key: "Content-Type", value: "application/json", description: "", sensitive: false },
    ],
    body_type: "json",
    body_text: JSON.stringify(
      {
        id: "{{event.id}}",
        type: "{{event.type}}",
        timestamp: "{{event.timestamp}}",
        data: "{{event.data}}",
      },
      null,
      2,
    ),
    auth_type: "none",
    auth_config: {},
  };
}

export function stateFromEndpoint(endpoint: Endpoint): RequestBuilderState {
  return {
    project_id: endpoint.project_id,
    name: endpoint.name,
    description: endpoint.description ?? "",
    subscribed_events: endpoint.subscribed_events.join(", "),
    http_method: endpoint.http_method,
    url_template: endpoint.url_template || endpoint.url,
    timeout_seconds: endpoint.timeout_seconds,
    follow_redirects: endpoint.follow_redirects,
    enabled: endpoint.status === "active",
    query_params: endpoint.query_params.length ? endpoint.query_params : [emptyPair()],
    headers: endpoint.headers.length ? endpoint.headers : [emptyPair()],
    body_type: endpoint.body_type,
    body_text:
      endpoint.body_type === "json"
        ? JSON.stringify(endpoint.body_template ?? {}, null, 2)
        : typeof endpoint.body_template === "string"
          ? endpoint.body_template
          : JSON.stringify(endpoint.body_template ?? {}, null, 2),
    auth_type: endpoint.auth_type,
    auth_config: Object.fromEntries(
      Object.entries(endpoint.auth_config).map(([key, value]) => [key, String(value)]),
    ),
  };
}

export function validateJsonBody(bodyType: BodyType, bodyText: string): string | null {
  if (bodyType !== "json") {
    return null;
  }
  try {
    JSON.parse(bodyText);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : "JSON body is invalid";
  }
}

export function toConfigInput(state: RequestBuilderState): EndpointConfigInput {
  let body_template: unknown = null;
  if (state.body_type === "json") {
    body_template = JSON.parse(state.body_text);
  } else if (state.body_type === "form") {
    try {
      body_template = JSON.parse(state.body_text);
    } catch {
      body_template = state.body_text;
    }
  } else if (state.body_type === "raw") {
    body_template = state.body_text;
  }

  return {
    project_id: state.project_id,
    name: state.name,
    url: state.url_template,
    url_template: state.url_template,
    description: state.description,
    subscribed_events: state.subscribed_events
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    http_method: state.http_method,
    query_params: state.query_params.filter((item) => item.key.trim()),
    headers: state.headers.filter((item) => item.key.trim()),
    body_type: state.body_type,
    body_template,
    auth_type: state.auth_type,
    auth_config: state.auth_config,
    timeout_seconds: state.timeout_seconds,
    follow_redirects: state.follow_redirects,
    enabled: state.enabled,
  };
}
