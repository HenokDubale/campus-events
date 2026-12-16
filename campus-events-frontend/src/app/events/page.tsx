import type { Metadata } from "next";
import { Suspense } from "react";
import ErrorState from "@/components/ErrorState";
import EventFilters from "@/components/EventFilters";
import EventsList from "@/components/EventsList";
import Loading from "@/components/Loading";
import Pagination from "@/components/Pagination";
import { getEvents } from "@/services/eventService";
import type { EventQuery, PaginatedEvents } from "@/types/event";

export const metadata: Metadata = { title: "All events" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function positiveInt(value: string, fallback: number): number {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;

  const isPublished = first(sp.isPublished);
  const sortBy = first(sp.sortBy);
  const order = first(sp.order);

  const query: EventQuery = {
    category: first(sp.category),
    location: first(sp.location),
    isPublished: isPublished === "true" || isPublished === "false" ? isPublished : "",
    sortBy: sortBy === "title" ? "title" : "eventDate",
    order: order === "desc" ? "desc" : "asc",
    page: positiveInt(first(sp.page), 1),
    limit: positiveInt(first(sp.limit), 6),
  };

  // Query values without "page", used to keep filters when changing pages.
  const baseParams: Record<string, string> = {};
  for (const [key, value] of Object.entries(sp)) {
    const text = first(value);
    if (text && key !== "page") baseParams[key] = text;
  }

  return (
    <>
      <div className="page-head">
        <h1>All events</h1>
        <p>Filter, sort and search everything happening on campus.</p>
      </div>

      <EventFilters />

      {/* Re-suspends on every query change, so the filters stay visible while the list loads. */}
      <Suspense key={JSON.stringify(query)} fallback={<Loading />}>
        <EventResults query={query} baseParams={baseParams} />
      </Suspense>
    </>
  );
}

async function EventResults({
  query,
  baseParams,
}: {
  query: EventQuery;
  baseParams: Record<string, string>;
}) {
  let data: PaginatedEvents;
  try {
    data = await getEvents(query);
  } catch (e) {
    return (
      <ErrorState
        title="Events could not be loaded"
        message={e instanceof Error ? e.message : "Failed to fetch events."}
      />
    );
  }

  return (
    <>
      <EventsList events={data.items} />
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        params={baseParams}
      />
    </>
  );
}
