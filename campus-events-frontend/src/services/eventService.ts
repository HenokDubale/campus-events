import type {
  CreateEventInput,
  Event,
  EventQuery,
  PaginatedEvents,
  Session,
} from "@/types/event";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001/api"
).replace(/\/+$/, "");

/** Error thrown for every failed request, so pages can react to the status code. */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Sends a request with fetch() and converts failures into ApiError. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      ...init,
    });
  } catch {
    // fetch() only rejects when the server cannot be reached at all.
    throw new ApiError(
      "Could not reach the Campus Events API. Check that the backend is running.",
      0,
    );
  }

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status);
  }

  return response.json() as Promise<T>;
}

/** NestJS errors look like { message: string | string[] }. */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (Array.isArray(body?.message)) return body.message.join(", ");
    if (typeof body?.message === "string") return body.message;
  } catch {
    // The body was not JSON - fall through to the default message.
  }
  return `Request failed with status ${response.status}`;
}

/** Accepts either a plain array or a wrapper such as { items: [...] } / { data: [...] }. */
function toArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object") {
    const wrapper = data as { items?: unknown; data?: unknown };
    if (Array.isArray(wrapper.items)) return wrapper.items as T[];
    if (Array.isArray(wrapper.data)) return wrapper.data as T[];
  }
  return [];
}

/** Accepts either the object itself or { data: object }. */
function unwrap<T>(data: unknown): T {
  if (data && typeof data === "object" && "data" in data && !("id" in data)) {
    return (data as { data: T }).data;
  }
  return data as T;
}

function buildQuery(query: EventQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

// GET /api/events
export async function getEvents(query: EventQuery = {}): Promise<PaginatedEvents> {
  const data = await request<unknown>(`/events${buildQuery(query)}`);

  if (Array.isArray(data)) {
    // Backend without pagination: wrap the array so the UI keeps working.
    return {
      items: data as Event[],
      total: data.length,
      page: 1,
      limit: data.length,
      totalPages: 1,
    };
  }

  const paged = data as Partial<PaginatedEvents>;
  const items = toArray<Event>(data);
  return {
    items,
    total: paged.total ?? items.length,
    page: paged.page ?? query.page ?? 1,
    limit: paged.limit ?? query.limit ?? items.length,
    totalPages: paged.totalPages ?? 1,
  };
}

// GET /api/events/upcoming
export async function getUpcomingEvents(): Promise<Event[]> {
  return toArray<Event>(await request<unknown>("/events/upcoming"));
}

// GET /api/events/:id
export async function getEventById(id: string): Promise<Event> {
  return unwrap<Event>(await request<unknown>(`/events/${encodeURIComponent(id)}`));
}

// GET /api/events/:id/sessions
export async function getEventSessions(id: string): Promise<Session[]> {
  return toArray<Session>(
    await request<unknown>(`/events/${encodeURIComponent(id)}/sessions`),
  );
}

// GET /api/events/:id/sessions/:sessionId
export async function getSessionById(
  eventId: string,
  sessionId: string,
): Promise<Session> {
  return unwrap<Session>(
    await request<unknown>(
      `/events/${encodeURIComponent(eventId)}/sessions/${encodeURIComponent(sessionId)}`,
    ),
  );
}

// POST /api/events
export async function createEvent(event: CreateEventInput): Promise<Event> {
  return unwrap<Event>(
    await request<unknown>("/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
    }),
  );
}
