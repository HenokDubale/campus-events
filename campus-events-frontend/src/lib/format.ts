// Dates are always shown in campus time so the server and the browser print the same text.
const TIME_ZONE = "Africa/Addis_Ababa";
const LOCALE = "en-GB";

function parse(value: string): Date | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string): string {
  const date = parse(value);
  if (!date) return "Date to be announced";
  return new Intl.DateTimeFormat(LOCALE, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(date);
}

export function formatTime(value: string): string {
  const date = parse(value);
  if (!date) return "";
  return new Intl.DateTimeFormat(LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIME_ZONE,
  }).format(date);
}

export function formatDateTime(value: string): string {
  const time = formatTime(value);
  return time ? `${formatDate(value)}, ${time}` : formatDate(value);
}

export function formatTimeRange(start: string, end: string): string {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

export function getDateParts(value: string): { day: string; month: string; year: string } {
  const date = parse(value);
  if (!date) return { day: "–", month: "TBA", year: "" };
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: TIME_ZONE }).format(date);
  return {
    day: part({ day: "numeric" }),
    month: part({ month: "short" }),
    year: part({ year: "numeric" }),
  };
}
