import Link from "next/link";
import EmptyState from "@/components/EmptyState";

export default function SessionNotFound() {
  return (
    <EmptyState title="Session not found">
      <p className="muted">That session doesn’t exist, or it belongs to a different event.</p>
      <Link href="/events" className="btn btn-primary">Browse all events</Link>
    </EmptyState>
  );
}
