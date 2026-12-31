export type HealthResponse = {
  status: string;
  service: string;
  environment: string;
};

export type ReadinessResponse = {
  status: string;
  checks: Record<string, { status: string; detail?: string }>;
};

export type UserRole = "PLATFORM_ADMIN" | "ORGANIZATION_OWNER";
export type OrganizationStatus = "ACTIVE" | "SUSPENDED";

export type OrganizationSummary = {
  id: string;
  name: string;
  slug: string;
  status: OrganizationStatus;
};

export type UserProfile = {
  id: string;
  organization_id: string | null;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  organization: OrganizationSummary | null;
};

export type AuthResponse = {
  user: UserProfile;
  csrf_token: string;
};

export type Organization = OrganizationSummary & {
  created_at: string;
  updated_at: string;
};

export type OrganizationStats = {
  organization_name: string;
  status: OrganizationStatus;
  project_count: number;
  endpoint_count: number;
  event_count: number;
  recent_activity: Array<Record<string, string>>;
};

export type AdminDashboardStats = {
  total_organizations: number;
  active_organizations: number;
  suspended_organizations: number;
  total_users: number;
  total_projects: number;
  total_webhook_endpoints: number;
  total_webhook_events: number;
  events_by_status: Record<string, number>;
  recent_events: Array<Record<string, string>>;
  delivery_success_rate: number | null;
  delivery_success_rate_available: boolean;
};

export type ProjectEnvironment = "development" | "staging" | "production";
export type ProjectStatus = "active" | "archived";
export type EndpointStatus = "active" | "disabled";
export type EventStatus = "pending" | "processing" | "delivered" | "partially_failed" | "failed";
export type DeliveryStatus =
  | "pending"
  | "queued"
  | "processing"
  | "retry_scheduled"
  | "succeeded"
  | "failed"
  | "unknown"
  | "cancelled";

export type Project = {
  id: string;
  organization_id: string;
  name: string;
  slug: string;
  description: string | null;
  environment: ProjectEnvironment;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
  organization_name?: string | null;
};

export type ProjectDetail = Project & {
  endpoint_count: number;
  event_count: number;
  organization_name?: string | null;
};

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type BodyType = "none" | "json" | "raw" | "form";
export type AuthType = "none" | "bearer" | "basic" | "api_key_header" | "api_key_query";

export type KeyValueItem = {
  enabled: boolean;
  key: string;
  value: string;
  description?: string;
  sensitive?: boolean;
  configured?: boolean;
};

export type Endpoint = {
  id: string;
  organization_id: string;
  project_id: string;
  name: string;
  url: string;
  url_template: string;
  description: string | null;
  status: EndpointStatus;
  subscribed_events: string[];
  http_method: HttpMethod;
  query_params: KeyValueItem[];
  headers: KeyValueItem[];
  body_type: BodyType;
  body_template: unknown;
  auth_type: AuthType;
  auth_config: Record<string, string | boolean>;
  timeout_seconds: number;
  follow_redirects: boolean;
  config_version: number;
  created_at: string;
  updated_at: string;
};

export type EndpointConfigInput = {
  project_id?: string;
  name?: string;
  url?: string;
  url_template?: string;
  description?: string;
  subscribed_events?: string[];
  http_method?: HttpMethod;
  query_params?: KeyValueItem[];
  headers?: KeyValueItem[];
  body_type?: BodyType;
  body_template?: unknown;
  auth_type?: AuthType;
  auth_config?: Record<string, string>;
  timeout_seconds?: number;
  follow_redirects?: boolean;
  enabled?: boolean;
};

export type CurlParseResult = {
  http_method: HttpMethod;
  url: string;
  url_template: string;
  query_params: KeyValueItem[];
  headers: KeyValueItem[];
  body_type: BodyType;
  body_template: unknown;
  auth_type: AuthType;
  auth_config: Record<string, string>;
  follow_redirects?: boolean;
  warnings: string[];
};

export type RenderedRequest = {
  http_method: string;
  url: string;
  query_params: Array<{ key: string; value: string }>;
  headers: Array<{ key: string; value: string; sensitive?: boolean }>;
  body: unknown;
  content_type: string | null;
  timeout_seconds: number;
  follow_redirects: boolean;
};

export type EndpointCreated = Endpoint & { signing_secret: string };

export type ApiKey = {
  id: string;
  organization_id: string;
  project_id: string;
  name: string;
  key_prefix: string;
  permissions: string[];
  last_used_at: string | null;
  revoked_at: string | null;
  created_at: string;
  project_name: string | null;
};

export type ApiKeyCreated = ApiKey & { api_key: string };

export type EventListItem = {
  id: string;
  organization_id: string;
  project_id: string;
  event_type: string;
  status: EventStatus;
  created_at: string;
  project_name: string | null;
  organization_name?: string | null;
};

export type EventDetail = EventListItem & {
  payload: Record<string, unknown>;
  updated_at: string;
  project: { id: string; name: string; slug: string } | null;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
};

export type AdminOrganizationDetail = Organization & {
  owner_email: string | null;
  owner_name: string | null;
  user_count: number;
};

export type AdminUser = {
  id: string;
  organization_id: string | null;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  organization_name: string | null;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getApiBaseUrl(): string {
  if (typeof window === "undefined") {
    return process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://backend:8000";
  }
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8100";
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1] ?? "") : null;
}

async function parseError(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { detail?: string | Array<{ msg?: string }> };
    if (typeof payload.detail === "string") {
      return payload.detail;
    }
    if (Array.isArray(payload.detail) && payload.detail[0]?.msg) {
      return payload.detail[0].msg;
    }
  } catch {
    return `Request failed with status ${response.status}`;
  }
  return `Request failed with status ${response.status}`;
}

export async function ensureCsrfToken(): Promise<string> {
  const existing = readCookie("csrf_token");
  if (existing) {
    return existing;
  }
  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/csrf`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new ApiError(response.status, await parseError(response));
  }
  const payload = (await response.json()) as { csrf_token: string };
  return payload.csrf_token;
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    headers.set("X-CSRF-Token", await ensureCsrfToken());
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    method,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  if (response.status === 401 && retry && !path.startsWith("/api/v1/auth/")) {
    const refreshed = await fetch(`${getApiBaseUrl()}/api/v1/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "X-CSRF-Token": await ensureCsrfToken() },
    });
    if (refreshed.ok) {
      return request<T>(path, init, false);
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, await parseError(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export function getHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/health");
}

export function getReadiness(): Promise<ReadinessResponse> {
  return request<ReadinessResponse>("/health/ready");
}

export function registerOrganization(payload: {
  organization_name: string;
  owner_name: string;
  email: string;
  password: string;
  confirm_password: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function login(payload: { email: string; password: string }): Promise<AuthResponse> {
  return request<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logout(): Promise<{ detail: string }> {
  return request<{ detail: string }>("/api/v1/auth/logout", { method: "POST" });
}

export function getCurrentUser(): Promise<UserProfile> {
  return request<UserProfile>("/api/v1/auth/me");
}

export function getMyOrganization(): Promise<Organization> {
  return request<Organization>("/api/v1/organizations/me");
}

export function updateMyOrganization(name: string): Promise<Organization> {
  return request<Organization>("/api/v1/organizations/me", {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export function getMyOrganizationStats(): Promise<OrganizationStats> {
  return request<OrganizationStats>("/api/v1/organizations/me/stats");
}

export function getAdminDashboard(): Promise<AdminDashboardStats> {
  return request<AdminDashboardStats>("/api/v1/admin/dashboard");
}

export function getAdminOrganizations(params: {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
}): Promise<Paginated<Organization>> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.page_size) query.set("page_size", String(params.page_size));
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  return request<Paginated<Organization>>(`/api/v1/admin/organizations?${query.toString()}`);
}

export function getAdminOrganization(id: string): Promise<AdminOrganizationDetail> {
  return request<AdminOrganizationDetail>(`/api/v1/admin/organizations/${id}`);
}

export function updateAdminOrganizationStatus(
  id: string,
  status: OrganizationStatus,
): Promise<AdminOrganizationDetail> {
  return request<AdminOrganizationDetail>(`/api/v1/admin/organizations/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function getAdminUsers(params: {
  page?: number;
  page_size?: number;
  search?: string;
}): Promise<Paginated<AdminUser>> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.page_size) query.set("page_size", String(params.page_size));
  if (params.search) query.set("search", params.search);
  return request<Paginated<AdminUser>>(`/api/v1/admin/users?${query.toString()}`);
}

export function homePathForRole(role: UserRole): string {
  return role === "PLATFORM_ADMIN" ? "/admin" : "/dashboard";
}

function withQuery(path: string, params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString();
  return suffix ? `${path}?${suffix}` : path;
}

export function listProjects(params: {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
  environment?: string;
}): Promise<Paginated<Project>> {
  return request<Paginated<Project>>(withQuery("/api/v1/projects", params));
}

export function createProject(payload: {
  name: string;
  description?: string;
  environment: ProjectEnvironment;
}): Promise<Project> {
  return request<Project>("/api/v1/projects", { method: "POST", body: JSON.stringify(payload) });
}

export function getProject(id: string): Promise<ProjectDetail> {
  return request<ProjectDetail>(`/api/v1/projects/${id}`);
}

export function updateProject(
  id: string,
  payload: { name?: string; description?: string; environment?: ProjectEnvironment },
): Promise<Project> {
  return request<Project>(`/api/v1/projects/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function archiveProject(id: string): Promise<Project> {
  return request<Project>(`/api/v1/projects/${id}/archive`, { method: "POST" });
}

export function listEndpoints(params: {
  page?: number;
  page_size?: number;
  project_id?: string;
  status?: string;
}): Promise<Paginated<Endpoint>> {
  return request<Paginated<Endpoint>>(withQuery("/api/v1/endpoints", params));
}

export function createEndpoint(payload: EndpointConfigInput & { project_id: string; name: string }): Promise<EndpointCreated> {
  return request<EndpointCreated>("/api/v1/endpoints", { method: "POST", body: JSON.stringify(payload) });
}

export function getEndpoint(id: string): Promise<Endpoint> {
  return request<Endpoint>(`/api/v1/endpoints/${id}`);
}

export function updateEndpoint(id: string, payload: EndpointConfigInput): Promise<Endpoint> {
  return request<Endpoint>(`/api/v1/endpoints/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function parseEndpointCurl(projectId: string, command: string): Promise<CurlParseResult> {
  return request<CurlParseResult>(`/api/v1/projects/${projectId}/endpoints/parse-curl`, {
    method: "POST",
    body: JSON.stringify({ command }),
  });
}

export function previewEndpoint(
  projectId: string,
  payload: {
    endpoint_id?: string;
    event_id?: string;
    event?: { id: string; type: string; timestamp: string; data: Record<string, unknown> };
    config?: EndpointConfigInput;
  },
): Promise<RenderedRequest> {
  return request<RenderedRequest>(`/api/v1/projects/${projectId}/endpoints/preview`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function validateEndpointConfig(projectId: string, config: EndpointConfigInput): Promise<{ valid: boolean }> {
  return request<{ valid: boolean }>(`/api/v1/projects/${projectId}/endpoints/validate`, {
    method: "POST",
    body: JSON.stringify({ config }),
  });
}

export function enableEndpoint(id: string): Promise<Endpoint> {
  return request<Endpoint>(`/api/v1/endpoints/${id}/enable`, { method: "POST" });
}

export function disableEndpoint(id: string): Promise<Endpoint> {
  return request<Endpoint>(`/api/v1/endpoints/${id}/disable`, { method: "POST" });
}

export function rotateEndpointSecret(id: string): Promise<{ id: string; signing_secret: string }> {
  return request<{ id: string; signing_secret: string }>(`/api/v1/endpoints/${id}/rotate-secret`, {
    method: "POST",
  });
}

export function deleteEndpoint(id: string): Promise<void> {
  return request<void>(`/api/v1/endpoints/${id}`, { method: "DELETE" });
}

export function listApiKeys(params: {
  page?: number;
  page_size?: number;
  project_id?: string;
}): Promise<Paginated<ApiKey>> {
  return request<Paginated<ApiKey>>(withQuery("/api/v1/api-keys", params));
}

export function createApiKey(projectId: string, name: string): Promise<ApiKeyCreated> {
  return request<ApiKeyCreated>(`/api/v1/projects/${projectId}/api-keys`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function revokeApiKey(id: string): Promise<ApiKey> {
  return request<ApiKey>(`/api/v1/api-keys/${id}/revoke`, { method: "POST" });
}

export function listEvents(params: {
  page?: number;
  page_size?: number;
  project_id?: string;
  event_type?: string;
  status?: string;
  search?: string;
  created_from?: string;
  created_to?: string;
}): Promise<Paginated<EventListItem>> {
  return request<Paginated<EventListItem>>(withQuery("/api/v1/events", params));
}

export function getEvent(id: string): Promise<EventDetail> {
  return request<EventDetail>(`/api/v1/events/${id}`);
}

export type DeliveryListItem = {
  id: string;
  event_id: string;
  endpoint_id: string;
  endpoint_name: string | null;
  organization_id: string;
  project_id: string;
  destination_url: string;
  status: DeliveryStatus;
  attempt_count: number;
  max_attempts: number;
  last_http_status: number | null;
  last_error_code: string | null;
  last_error_message: string | null;
  next_retry_at: string | null;
  last_attempt_at: string | null;
  created_at: string;
  configuration_version: number;
};

export type DeliveryAttempt = {
  id: string;
  delivery_id: string;
  attempt_number: number;
  started_at: string;
  completed_at: string | null;
  duration_ms: number | null;
  http_method: string;
  resolved_url: string;
  request_headers: Record<string, string>;
  request_body: string | null;
  response_status_code: number | null;
  response_headers: Record<string, string> | null;
  response_body: string | null;
  error_type: string | null;
  error_message: string | null;
  outcome: string;
  created_at: string;
};

export type DeliveryDetail = DeliveryListItem & {
  event_payload: Record<string, unknown>;
  event_type: string;
  request_snapshot: Record<string, unknown>;
  attempts: DeliveryAttempt[];
  audit: Array<{
    id: string;
    actor: string;
    action: string;
    previous_state: string | null;
    new_state: string | null;
    reason: string | null;
    metadata: Record<string, unknown>;
    created_at: string;
  }>;
  idempotency_key: string;
  replay_of_delivery_id: string | null;
  warning: string | null;
};

export function listDeliveries(params: {
  page?: number;
  page_size?: number;
  project_id?: string;
  endpoint_id?: string;
  event_id?: string;
  status?: string;
  http_status?: number;
  created_from?: string;
  created_to?: string;
}): Promise<Paginated<DeliveryListItem>> {
  return request<Paginated<DeliveryListItem>>(withQuery("/api/v1/deliveries", params));
}

export function getDelivery(id: string): Promise<DeliveryDetail> {
  return request<DeliveryDetail>(`/api/v1/deliveries/${id}`);
}

export function retryDelivery(projectId: string, deliveryId: string): Promise<DeliveryDetail> {
  return request<DeliveryDetail>(`/api/v1/projects/${projectId}/deliveries/${deliveryId}/retry`, { method: "POST" });
}

export function cancelDelivery(projectId: string, deliveryId: string): Promise<DeliveryDetail> {
  return request<DeliveryDetail>(`/api/v1/projects/${projectId}/deliveries/${deliveryId}/cancel`, { method: "POST" });
}

export function replayEvent(projectId: string, eventId: string, endpointIds: string[]): Promise<DeliveryListItem[]> {
  return request<DeliveryListItem[]>(`/api/v1/projects/${projectId}/events/${eventId}/replay`, {
    method: "POST",
    body: JSON.stringify({ endpoint_ids: endpointIds }),
  });
}

export function listAdminProjects(params: {
  page?: number;
  page_size?: number;
  search?: string;
}): Promise<Paginated<Project>> {
  return request<Paginated<Project>>(withQuery("/api/v1/admin/projects", params));
}

export function listAdminEvents(params: {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
}): Promise<Paginated<EventListItem>> {
  return request<Paginated<EventListItem>>(withQuery("/api/v1/admin/events", params));
}
