// The first paragraph of a note as plain text, shortened to fit search results and link previews.
// Headings, tables, lists, and quotes are skipped; a note with no paragraph has no excerpt.
export function excerpt(markdown: string, limit = 160) {
  const paragraph = markdown
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line && !/^([#|><`]|[-*+] |\d+\. )/.test(line));
  if (!paragraph) return undefined;
  const text = paragraph
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_`]/g, "");
  if (text.length <= limit) return text;
  return `${text.slice(0, limit).replace(/\s+\S*$/, "")}…`;
}
