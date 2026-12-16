export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  eventDate: string;
  category: string;
  isPublished: boolean;
}

export interface Session {
  id: string;
  eventId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  room: string;
}

export interface PaginatedEvents {
  items: Event[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Body sent to POST /api/events (the backend generates the id). */
export type CreateEventInput = Omit<Event, "id">;

/** Query parameters supported by GET /api/events. */
export interface EventQuery {
  category?: string;
  location?: string;
  isPublished?: "true" | "false" | "";
  sortBy?: "eventDate" | "title";
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}
