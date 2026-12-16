import Link from "next/link";

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  /** Current query string values, so filters survive page changes. */
  params: Record<string, string>;
}

function hrefFor(params: Record<string, string>, page: number) {
  const next = new URLSearchParams(params);
  next.set("page", String(page));
  return `/events?${next.toString()}`;
}

export default function Pagination({ page, totalPages, total, params }: PaginationProps) {
  if (totalPages <= 1) {
    return <p className="pagination-summary">{total} event{total === 1 ? "" : "s"}</p>;
  }

  // Show at most five page numbers around the current page.
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="pagination-summary">
        Page {page} of {totalPages} · {total} events
      </p>
      <ul>
        <li>
          {page > 1 ? (
            <Link href={hrefFor(params, page - 1)} className="page-link">Previous</Link>
          ) : (
            <span className="page-link disabled" aria-disabled="true">Previous</span>
          )}
        </li>
        {pages.map((p) => (
          <li key={p}>
            <Link
              href={hrefFor(params, p)}
              className={`page-link${p === page ? " current" : ""}`}
              aria-current={p === page ? "page" : undefined}
            >
              {p}
            </Link>
          </li>
        ))}
        <li>
          {page < totalPages ? (
            <Link href={hrefFor(params, page + 1)} className="page-link">Next</Link>
          ) : (
            <span className="page-link disabled" aria-disabled="true">Next</span>
          )}
        </li>
      </ul>
    </nav>
  );
}
