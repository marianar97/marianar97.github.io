import type { LinkItem } from "./thinking-space";

// A tag on the links page: its name, the name as it is written in the address ("#ai"), and how many links carry it.
export type Tag = { name: string; slug: string; count: number };

// A tag's name for the address: lowercase, with a hyphen in place of anything but letters and digits.
export const tagSlug = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// The tags in use, most used first. Tags used equally often are in alphabetical order.
export function countTags(links: LinkItem[]): Tag[] {
  const counts = new Map<string, number>();
  for (const link of links)
    for (const name of link.tags) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => ({ name, slug: tagSlug(name), count }))
    .sort(
      (left, right) =>
        right.count - left.count || left.name.localeCompare(right.name),
    );
}
