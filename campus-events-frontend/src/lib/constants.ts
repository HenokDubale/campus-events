/** Categories offered in the filter and in the create-event form. Edit to match your backend data. */
export const CATEGORIES = [
  "technology",
  "workshop",
  "career",
  "academic",
  "sports",
  "culture",
  "social",
] as const;

export function labelFor(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
