// Reads every entry the way the build does, and reports the first file with a
// missing or mistyped property. Run with `npm run check:content`.
import {
  loadBooks,
  loadExperiments,
  loadLinks,
  loadNotes,
} from "../lib/thinking-space-content.ts";

try {
  const [notes, books, links, experiments] = await Promise.all([
    loadNotes(),
    loadBooks(),
    loadLinks(),
    loadExperiments(),
  ]);
  console.log(
    `Content is in order: ${notes.length} notes, ${books.length} books, ${links.length} links, ${experiments.length} experiment${experiments.length === 1 ? "" : "s"}.`,
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
