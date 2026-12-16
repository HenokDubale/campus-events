import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ErrorState from "@/components/ErrorState";
import { BackIcon, CalendarIcon, ClockIcon, DoorIcon, PinIcon } from "@/components/Icons";
import { formatDate, formatTimeRange } from "@/lib/format";
import { ApiError, getEventById, getSessionById } from "@/services/eventService";
import type { Event, Session } from "@/types/event";

type Params = Promise<{ id: string; sessionId: string }>;

export const metadata: Metadata = { title: "Session details" };

export default async function SessionDetailsPage({ params }: { params: Params }) {
  const { id, sessionId } = await params;

  let event: Event;
  let session: Session;
  try {
    [event, session] = await Promise.all([getEventById(id), getSessionById(id, sessionId)]);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    return (
      <ErrorState
        title="This session could not be loaded"
        message={e instanceof Error ? e.message : "Failed to fetch the session."}
      />
    );
  }
  if (!event?.id || !session?.id) notFound();

  return (
    <article>
      <Link href={`/events/${event.id}`} className="back-link">
        <BackIcon /> Back to {event.title}
      </Link>

      <header className="page-head">
        <h1>{session.title}</h1>
        <ul className="meta-list">
          <li><CalendarIcon />{formatDate(session.startsAt)}</li>
          <li><ClockIcon />{formatTimeRange(session.startsAt, session.endsAt)}</li>
          <li><DoorIcon />{session.room}</li>
        </ul>
      </header>

      <section className="panel" aria-labelledby="related-heading">
        <h2 id="related-heading">Part of this event</h2>
        <h3 className="panel-title">{event.title}</h3>
        <p className="prose">{event.description}</p>
        <ul className="meta-list">
          <li><PinIcon />{event.location}</li>
          <li><CalendarIcon />{formatDate(event.eventDate)}</li>
        </ul>
        <Link href={`/events/${event.id}`} className="btn btn-outline">View event</Link>
      </section>
    </article>
  );
}
