import type { MetadataRoute } from "next";
import { site } from "@/lib/content";
import {
  loadBooks,
  loadExperiments,
  loadNotes,
} from "@/lib/thinking-space-content";

// The site is exported as plain files, so the sitemap is written once, when the site is built.
export const dynamic = "force-static";

// Every page a search engine should know about. A note also says when it was written,
// as long as its date is a full YYYY-MM-DD, the only kind a sitemap accepts here.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [notes, books, experiments] = await Promise.all([
    loadNotes(),
    loadBooks(),
    loadExperiments(),
  ]);
  const written = (date = "") =>
    /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
  return [
    { url: site.url },
    { url: `${site.url}/thinking-space` },
    { url: `${site.url}/thinking-space/notes` },
    { url: `${site.url}/thinking-space/links` },
    { url: `${site.url}/thinking-space/experimenting-with-ai` },
    ...experiments.map(({ id, date }) => ({
      url: `${site.url}/thinking-space/experimenting-with-ai/${id}`,
      lastModified: date,
    })),
    ...notes.map((note) => ({
      url: `${site.url}/thinking-space/notes/${note.id}`,
      lastModified: written(note.date),
    })),
    ...books.map(({ book }) => ({
      url: `${site.url}/thinking-space/books/${book.id}`,
    })),
  ];
}
