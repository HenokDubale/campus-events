import Link from "next/link";
import EmptyState from "@/components/EmptyState";

export default function EventNotFound() {
  return (
    <EmptyState title="Event not found">
      <p className="muted">
        We couldn’t find an event with that ID. It may have been removed, or the link is wrong.
      </p>
      <Link href="/events" className="btn btn-primary">Browse all events</Link>
    </EmptyState>
  );
}
