// Reads every note, book, and link the way the build does, and reports the first file with a
// missing or mistyped property. Run with `npm run check:content`.
import {
  loadBooks,
  loadLinks,
  loadNotes,
} from "../lib/thinking-space-content.ts";

try {
  const [notes, books, links] = await Promise.all([
    loadNotes(),
    loadBooks(),
    loadLinks(),
  ]);
  console.log(
    `Content is in order: ${notes.length} notes, ${books.length} books, ${links.length} links.`,
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
