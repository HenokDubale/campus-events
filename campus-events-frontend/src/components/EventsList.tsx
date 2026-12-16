"use client";

import { useState } from "react";
import type { Event } from "@/types/event";
import EmptyState from "./EmptyState";
import EventCard from "./EventCard";
import SearchBar from "./SearchBar";

/**
 * Title search runs here, in the browser, on the events already fetched.
 * The provided API has no search endpoint, so we do not invent one.
 */
export default function EventsList({ events }: { events: Event[] }) {
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const visible = needle
    ? events.filter((event) => event.title.toLowerCase().includes(needle))
    : events;

  if (events.length === 0) {
    return (
      <EmptyState title="No events found. Check back later!">
        <p className="muted">Try changing or clearing the filters.</p>
      </EmptyState>
    );
  }

  return (
    <>
      <SearchBar value={query} onChange={setQuery} />

      {visible.length === 0 ? (
        <EmptyState title={`No events on this page match “${query.trim()}”.`}>
          <p className="muted">Search looks at the titles of the events shown on this page.</p>
          <button type="button" className="btn btn-outline" onClick={() => setQuery("")}>
            Clear search
          </button>
        </EmptyState>
      ) : (
        <div className="grid" aria-live="polite">
          {visible.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </>
  );
}
