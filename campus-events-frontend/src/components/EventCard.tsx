import Link from "next/link";
import type { Event } from "@/types/event";
import { labelFor } from "@/lib/constants";
import { formatDateTime, getDateParts } from "@/lib/format";
import { CalendarIcon, PinIcon } from "./Icons";
import StatusBadge from "./StatusBadge";

export default function EventCard({ event }: { event: Event }) {
  const { day, month } = getDateParts(event.eventDate);

  return (
    <article className="event-card">
      <div className="event-card-head">
        <time className="date-tile" dateTime={event.eventDate}>
          <span className="date-tile-day">{day}</span>
          <span className="date-tile-month">{month}</span>
        </time>
        <div>
          <div className="badges">
            <span className="badge badge-category">{labelFor(event.category)}</span>
            <StatusBadge isPublished={event.isPublished} />
          </div>
          <h3 className="event-card-title">{event.title}</h3>
        </div>
      </div>

      <p className="event-card-description">{event.description}</p>

      <ul className="meta-list">
        <li>
          <PinIcon />
          {event.location}
        </li>
        <li>
          <CalendarIcon />
          {formatDateTime(event.eventDate)}
        </li>
      </ul>

      <Link href={`/events/${event.id}`} className="btn btn-outline">
        View details
      </Link>
    </article>
  );
}
