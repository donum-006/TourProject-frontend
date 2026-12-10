import type {
  Destination,
  DestinationInput,
  SavedTourInput,
  SavedTourResponse,
  SignupResponse,
} from "./types";

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "http://localhost:8080/api/tour";
// If your application.yml sets `server.servlet.context-path: /api/tour`, set
// VITE_API_BASE_URL=http://localhost:8080/api/tour (see .env.example).

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface Credentials {
  username: string;
  password: string;
}

type QueryValue = string | number | null | undefined;

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const base = API_BASE_URL.endsWith("/") ? API_BASE_URL : `${API_BASE_URL}/`;
  const cleanPath = path.replace(/^\/+/, "");
  const url = new URL(cleanPath, base);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== null && value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

export function cleanErrorMessage(message: string): string {
  const cleaned = message
    .split(/\s*;\s*/)
    .map((part) => part.replace(/^[a-zA-Z_][a-zA-Z0-9_]*:(?!\/\/)\s*/, "").trim())
    .filter(Boolean)
    .join("; ");
  return cleaned || message;
}

async function parseErrorMessage(response: Response): Promise<string | null> {
  try {
    const data = (await response.json()) as { message?: unknown } | null;
    if (data && typeof data.message === "string" && data.message.trim() !== "") {
      return cleanErrorMessage(data.message);
    }
  } catch {
    // Response body was not JSON; fall back to the generic message below.
  }
  return null;
}

async function request<T>(
  path: string,
  options: {
    method?: string;
    credentials?: Credentials | null;
    body?: unknown;
    query?: Record<string, QueryValue>;
  } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.credentials) {
    const { username, password } = options.credentials;
    headers["Authorization"] = `Basic ${btoa(`${username}:${password}`)}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      "Could not reach the Wayfarer Ethiopia API. Check that the backend is running, and inspect the failed request in the browser Network tab for details.",
    );
  }

  if (!response.ok) {
    const backendMessage = await parseErrorMessage(response);
    const message =
      backendMessage ??
      (response.status === 401
        ? "Invalid username or password."
        : response.status === 403
          ? "You do not have permission to do that (admin access required)."
          : `Request failed with status ${response.status}.`);
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json()) as T;
  return data;
}

// ---- Public routes (no auth) ----

export function getDestinations(
  filters: { category?: string; state?: string } = {},
): Promise<Destination[]> {
  return request<Destination[]>("/destination/", {
    query: { category: filters.category, state: filters.state },
  });
}

export function searchDestinationById(id: number): Promise<Destination> {
  return request<Destination>(`/destination/search/${id}`);
}

// ---- Auth routes ----

export function signup(body: { username: string; password: string }): Promise<SignupResponse> {
  return request<SignupResponse>("/auth/signup", { method: "POST", body });
}

export function signupAdmin(
  body: { username: string; password: string },
  credentials: Credentials,
): Promise<SignupResponse> {
  return request<SignupResponse>("/auth/signup/admin", {
    method: "POST",
    body,
    credentials,
  });
}

// ---- Saved tours (authenticated user) ----

export function getMyTours(credentials: Credentials): Promise<SavedTourResponse[]> {
  return request<SavedTourResponse[]>("/tours", { credentials });
}

export function searchMyTours(
  credentials: Credentials,
  filters: { q?: string; category?: string; state?: string },
): Promise<SavedTourResponse[]> {
  return request<SavedTourResponse[]>("/tours/search", {
    credentials,
    query: {
      q: filters.q,
      category: filters.category,
      state: filters.state,
    },
  });
}

export function createTour(
  credentials: Credentials,
  body: SavedTourInput,
): Promise<SavedTourResponse> {
  return request<SavedTourResponse>("/tours", { method: "POST", credentials, body });
}

export function deleteTour(credentials: Credentials, tourId: number): Promise<void> {
  return request<void>(`/tours/${tourId}`, { method: "DELETE", credentials });
}

// ---- Admin routes (ROLE_ADMIN) ----

export function saveDestination(
  credentials: Credentials,
  body: DestinationInput,
): Promise<Destination> {
  return request<Destination>("/destination/save", { method: "POST", credentials, body });
}

export function updateDestination(
  credentials: Credentials,
  id: number,
  body: DestinationInput,
): Promise<Destination> {
  return request<Destination>(`/destination/update/${id}`, {
    method: "PUT",
    credentials,
    body,
  });
}

export function deleteDestination(credentials: Credentials, id: number): Promise<void> {
  return request<void>(`/destination/delete/${id}`, { method: "DELETE", credentials });
}

export type { Credentials as ApiCredentials };
