import Link from "next/link";
import EmptyState from "@/components/EmptyState";

export default function NotFound() {
  return (
    <EmptyState title="Page not found">
      <p className="muted">The page you are looking for doesn’t exist.</p>
      <Link href="/" className="btn btn-primary">Go to home</Link>
    </EmptyState>
  );
}
