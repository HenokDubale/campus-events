import Link from "next/link";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import EventCard from "@/components/EventCard";
import { getUpcomingEvents } from "@/services/eventService";
import type { Event } from "@/types/event";

export default async function HomePage() {
  let upcoming: Event[] = [];
  let error: string | null = null;

  try {
    upcoming = await getUpcomingEvents();
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load upcoming events.";
  }

  return (
    <>
      <section className="hero">
        <h1>Discover what’s happening on campus</h1>
        <p>Find workshops, technology events and activities, then see who is speaking and where.</p>
        <div className="hero-actions">
          <Link href="/events" className="btn btn-sun">Explore events</Link>
          <Link href="/create-event" className="btn btn-ghost">Create an event</Link>
        </div>
      </section>

      <section aria-labelledby="upcoming-heading">
        <div className="section-head">
          <h2 id="upcoming-heading">Upcoming events</h2>
          <Link href="/events" className="text-link">View all events</Link>
        </div>

        {error ? (
          <ErrorState title="Upcoming events are unavailable" message={error} />
        ) : upcoming.length === 0 ? (
          <EmptyState title="No events found. Check back later!" />
        ) : (
          <div className="grid">
            {upcoming.slice(0, 3).map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
