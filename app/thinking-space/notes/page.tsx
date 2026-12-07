import type { Metadata } from "next";
import { loadNotes } from "@/lib/thinking-space-content";
import { pageMetadata } from "../metadata";
import NoteList from "./note-list";

export const metadata: Metadata = pageMetadata(
  "/thinking-space/notes",
  "Notes",
  "Notes worth returning to.",
);

export default async function NotesPage() {
  // The list needs each note's title and date, not its writing.
  const notes = (await loadNotes()).map(({ id, title, subtitle, date }) => ({
    id,
    title,
    subtitle,
    date,
  }));
  return (
    <section
      className="min-h-[65vh] min-w-0 max-[600px]:min-h-0"
      aria-label="Notes"
    >
      <NoteList notes={notes} />
    </section>
  );
}
