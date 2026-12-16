"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ChangeEvent, FormEvent } from "react";
import { CATEGORIES, labelFor } from "@/lib/constants";

/**
 * Filters, sorting and page size live in the URL (?category=...&sortBy=...).
 * The server page reads them and forwards them to GET /api/events.
 */
export default function EventFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const category = searchParams.get("category") ?? "";
  const categories: string[] =
    category && !(CATEGORIES as readonly string[]).includes(category)
      ? [...CATEGORIES, category]
      : [...CATEGORIES];

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const params = new URLSearchParams();

    for (const [key, value] of data.entries()) {
      const text = String(value).trim();
      if (text) params.set(key, text);
    }
    // A new filter always starts again from page 1.
    router.push(params.toString() ? `${pathname}?${params}` : pathname);
  }

  const submitOnChange = (e: ChangeEvent<HTMLSelectElement>) =>
    e.currentTarget.form?.requestSubmit();

  return (
    // The key resets the inputs whenever the URL changes (for example after "Reset").
    <form
      key={searchParams.toString()}
      className="filters"
      onSubmit={handleSubmit}
      aria-label="Filter and sort events"
    >
      <div className="field">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" defaultValue={category} onChange={submitOnChange}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {labelFor(c)}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="location">Location</label>
        <input
          id="location"
          name="location"
          type="text"
          placeholder="e.g. Engineering Block"
          defaultValue={searchParams.get("location") ?? ""}
        />
      </div>

      <div className="field">
        <label htmlFor="isPublished">Status</label>
        <select
          id="isPublished"
          name="isPublished"
          defaultValue={searchParams.get("isPublished") ?? ""}
          onChange={submitOnChange}
        >
          <option value="">All</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="sortBy">Sort by</label>
        <select
          id="sortBy"
          name="sortBy"
          defaultValue={searchParams.get("sortBy") ?? "eventDate"}
          onChange={submitOnChange}
        >
          <option value="eventDate">Event date</option>
          <option value="title">Title</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="order">Order</label>
        <select
          id="order"
          name="order"
          defaultValue={searchParams.get("order") ?? "asc"}
          onChange={submitOnChange}
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="limit">Per page</label>
        <select
          id="limit"
          name="limit"
          defaultValue={searchParams.get("limit") ?? "6"}
          onChange={submitOnChange}
        >
          <option value="3">3</option>
          <option value="6">6</option>
          <option value="9">9</option>
          <option value="12">12</option>
        </select>
      </div>

      <div className="filters-actions">
        <button type="submit" className="btn btn-primary">
          Apply
        </button>
        <button type="button" className="btn btn-outline" onClick={() => router.push(pathname)}>
          Reset
        </button>
      </div>
    </form>
  );
}
