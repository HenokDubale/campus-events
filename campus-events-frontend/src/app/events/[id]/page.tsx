import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ErrorState from "@/components/ErrorState";
import { BackIcon, CalendarIcon, ClockIcon, DoorIcon, PinIcon } from "@/components/Icons";
import StatusBadge from "@/components/StatusBadge";
import { labelFor } from "@/lib/constants";
import { formatDateTime, formatTimeRange, getDateParts } from "@/lib/format";
import { ApiError, getEventById, getEventSessions } from "@/services/eventService";
import type { Event, Session } from "@/types/event";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  try {
    const event = await getEventById(id);
    return { title: event.title };
  } catch {
    return { title: "Event details" };
  }
}

export default async function EventDetailsPage({ params }: { params: Params }) {
  const { id } = await params;

  let event: Event;
  try {
    event = await getEventById(id);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    return (
      <ErrorState
        title="This event could not be loaded"
        message={e instanceof Error ? e.message : "Failed to fetch the event."}
      />
    );
  }
  if (!event || !event.id) notFound();

  let sessions: Session[] = [];
  let sessionsError: string | null = null;
  try {
    sessions = await getEventSessions(id);
  } catch (e) {
    sessionsError = e instanceof Error ? e.message : "Failed to fetch sessions.";
  }

  const { day, month, year } = getDateParts(event.eventDate);

  return (
    <article>
      <Link href="/events" className="back-link">
        <BackIcon /> All events
      </Link>

      <header className="detail-head">
        <time className="date-tile date-tile-lg" dateTime={event.eventDate}>
          <span className="date-tile-day">{day}</span>
          <span className="date-tile-month">{month}</span>
          <span className="date-tile-year">{year}</span>
        </time>
        <div>
          <div className="badges">
            <span className="badge badge-category">{labelFor(event.category)}</span>
            <StatusBadge isPublished={event.isPublished} />
          </div>
          <h1>{event.title}</h1>
          <ul className="meta-list">
            <li><PinIcon />{event.location}</li>
            <li><CalendarIcon />{formatDateTime(event.eventDate)}</li>
          </ul>
        </div>
      </header>

      <section className="panel" aria-labelledby="about-heading">
        <h2 id="about-heading">About this event</h2>
        <p className="prose">{event.description}</p>
      </section>

      <section aria-labelledby="sessions-heading">
        <h2 id="sessions-heading">Sessions</h2>

        {sessionsError ? (
          <ErrorState title="Sessions could not be loaded" message={sessionsError} />
        ) : sessions.length === 0 ? (
          <p className="muted">No sessions have been scheduled for this event yet.</p>
        ) : (
          <ul className="session-list">
            {sessions.map((session) => (
              <li key={session.id}>
                <Link
                  href={`/events/${event.id}/sessions/${session.id}`}
                  className="session-item"
                >
                  <span className="session-title">{session.title}</span>
                  <span className="session-meta">
                    <span><ClockIcon />{formatTimeRange(session.startsAt, session.endsAt)}</span>
                    <span><DoorIcon />{session.room}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
