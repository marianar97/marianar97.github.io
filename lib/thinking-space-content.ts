import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type {
  Book,
  DocumentEntry,
  DocumentProperty,
  LinkItem,
} from "./thinking-space";
// The ".ts" extensions let scripts/check-content.mjs load this file with plain Node.
import { parseFrontmatter } from "./thinking-space-frontmatter.ts";
import { isShelfProperty, shelfBook } from "./thinking-space-shelf.ts";

const contentRoot = path.join(process.cwd(), "content/thinking-space");

function textProperty(properties: DocumentProperty[], name: string) {
  const value = properties.find((property) => property.name === name)?.value;
  return typeof value === "string" ? value : undefined;
}

// A property written as one value or as a list reads the same way.
function listProperty(properties: DocumentProperty[], name: string) {
  const value = properties.find((property) => property.name === name)?.value;
  if (value === undefined) return [];
  return (Array.isArray(value) ? value : [value]).map(String);
}

function withoutHeader(properties: DocumentProperty[]) {
  return properties.filter(
    (property) => !["title", "subtitle"].includes(property.name),
  );
}

function requireText(
  properties: DocumentProperty[],
  name: string,
  file: string,
) {
  const value = textProperty(properties, name);
  if (value) return value;
  throw new Error(`${file} needs a ${name}.`);
}

async function readDocument(folder: string, id: string) {
  const file = `${folder}/${id}.md`;
  try {
    return parseFrontmatter(
      await readFile(path.join(contentRoot, file), "utf8"),
    );
  } catch (error) {
    throw new Error(
      `Could not read ${file}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

async function markdownIds(folder: string) {
  const names = await readdir(path.join(contentRoot, folder));
  return names
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.slice(0, -".md".length));
}

export async function loadNotes(): Promise<DocumentEntry[]> {
  const ids = await markdownIds("notes");
  const notes = await Promise.all(
    ids.map(async (id) => {
      const { body, properties } = await readDocument("notes", id);
      return {
        id,
        type: "note" as const,
        title: textProperty(properties, "title") ?? id,
        subtitle: textProperty(properties, "subtitle") ?? "",
        date: textProperty(properties, "date"),
        // The date appears in the list of notes, not on the note itself.
        properties: withoutHeader(properties).filter(
          (property) => property.name !== "date",
        ),
        markdown: body,
      };
    }),
  );
  return notes.sort((left, right) => left.title.localeCompare(right.title));
}

// A path on this site, such as "/experiments/herdr-lab.html#4k". A path that starts with "//" names
// another site, so it is refused.
const sitePath = /^\/(?!\/)[\w./-]+(#[\w-]+)?$/;

// An experiment's page is built from its frontmatter alone: where the experiment and its two stills
// are, and the words around them. The Markdown below the frontmatter is optional and shown as written.
// The list and the page use stills so the full experiment only runs when opened.
export async function loadExperiments() {
  const ids = await markdownIds("experiments");
  const experiments = await Promise.all(
    ids.map(async (id) => {
      const file = `experiments/${id}.md`;
      const { body, properties } = await readDocument("experiments", id);
      const date = requireText(properties, "date", file);
      const day = new Date(`${date}T00:00:00Z`);
      if (
        Number.isNaN(day.valueOf()) ||
        day.toISOString().slice(0, 10) !== date
      )
        throw new Error(`${file} needs a date in YYYY-MM-DD format.`);

      const href = requireText(properties, "href", file);
      const preview = requireText(properties, "preview", file);
      const thumbnail = requireText(properties, "thumbnail", file);
      for (const [name, value] of [
        ["href", href],
        ["preview", preview],
        ["thumbnail", thumbnail],
      ]) {
        if (!sitePath.test(value))
          throw new Error(
            `${file} needs its ${name} to be a path on this site, such as /experiments/${id}.html.`,
          );
        const asset = value.split("#")[0];
        await access(path.join(process.cwd(), "public", asset)).catch(() => {
          throw new Error(`${file} needs public${asset}.`);
        });
      }
      return {
        id,
        date,
        title: requireText(properties, "title", file),
        subtitle: textProperty(properties, "subtitle"),
        previewAlt: requireText(properties, "preview-alt", file),
        linkLabel:
          textProperty(properties, "link-label") ??
          "Open the experiment in a new tab",
        markdown: body.trim() ? body : undefined,
        href,
        preview,
        thumbnail,
      };
    }),
  );
  return experiments.sort((a, b) => b.date.localeCompare(a.date));
}

// A book is one file in books/ and one cover picture. The file holds the writing, and its properties
// say how the book looks on the shelf. Books come back in shelf order.
export async function loadBooks(): Promise<
  { book: Book; entry: DocumentEntry }[]
> {
  const ids = await markdownIds("books");
  const shelf = await Promise.all(
    ids.map(async (id) => {
      const file = `books/${id}.md`;
      const { body, properties } = await readDocument("books", id);
      const book = shelfBook(id, properties, file);
      await access(path.join(process.cwd(), "public", book.cover.src)).catch(
        () => {
          throw new Error(
            `${file} needs its cover picture at public${book.cover.src}.`,
          );
        },
      );
      return {
        book,
        entry: {
          id,
          type: "book" as const,
          title: book.title,
          subtitle: textProperty(properties, "subtitle") ?? "",
          properties: withoutHeader(properties).filter(
            (property) => !isShelfProperty(property),
          ),
          markdown: body,
        },
      };
    }),
  );
  shelf.sort((left, right) => left.book.number - right.book.number);
  // Two books in one place would also print the same number on their spines.
  shelf.forEach(({ book }, index) => {
    const previous = shelf[index - 1]?.book;
    if (previous?.number === book.number)
      throw new Error(
        `books/${previous.id}.md and books/${book.id}.md have the same shelf-order.`,
      );
  });
  return shelf;
}

export async function loadLinks(): Promise<LinkItem[]> {
  const ids = await markdownIds("links");
  const links = await Promise.all(
    ids.map(async (id) => {
      const file = `links/${id}.md`;
      const { properties } = await readDocument("links", id);
      return {
        title: requireText(properties, "title", file),
        date: requireText(properties, "date", file),
        href: requireText(properties, "href", file),
        tags: listProperty(properties, "tags"),
      };
    }),
  );
  return links.sort((left, right) => left.title.localeCompare(right.title));
}
