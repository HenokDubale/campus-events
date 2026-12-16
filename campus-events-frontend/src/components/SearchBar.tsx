"use client";

import { SearchIcon } from "./Icons";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="search">
      <label htmlFor="event-search" className="sr-only">
        Search events by title
      </label>
      <SearchIcon />
      <input
        id="event-search"
        type="search"
        placeholder="Search by event title"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
