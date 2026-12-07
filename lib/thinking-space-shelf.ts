import type { Book, DocumentProperty } from "./thinking-space";

// The line drawings a back cover can carry. A book's file picks one by name, as in "shelf-motif: steps".
export const motifs = {
  steps:
    '<path d="M7 87h18V70h18V53h18V36h18V19h16M7 97h28V80h18V63h18V46h18V29h6"/>',
  infinity:
    '<path d="M50 50C35 22 10 22 10 50s25 28 40 0 40-28 40 0-25 28-40 0Z"/>',
  grid: '<path d="M20 20h60v60H20zM40 20v60M60 20v60M20 40h60M20 60h60"/>',
  alpha:
    '<path d="M66 36C60 56 52 64 42 64c-8 0-12-6-12-14s5-14 12-14c10 0 16 10 24 28M74 64h2M82 64h2M90 64h1"/>',
};
export type Motif = keyof typeof motifs;

// A book's file says how the book looks on the shelf in properties that start with "shelf-".
// They are kept out of the properties shown on the book's page.
export const isShelfProperty = (property: DocumentProperty) =>
  property.name.startsWith("shelf-");

// Builds the book on the shelf from the properties of its file:
//   title, author             the words on the spine and under the book
//   shelf-order               its place on the shelf and the number printed on it, counting from 1
//   shelf-color, shelf-foil   the cover color and the color of the print on it, as "#rrggbb" in quotes
//   shelf-lean                how far it leans, in degrees
//   shelf-thought             the sentence on the back cover
//   shelf-motif               the drawing on the back cover, one of the motifs above
//   shelf-cover-width, shelf-cover-height   the size in pixels of public/thinking-space/covers/<id>.jpg
//   shelf-cover-source, shelf-cover-isbn    where the cover picture came from
// A missing or mistyped property stops the build with a message naming the file and the property.
export function shelfBook(
  id: string,
  properties: DocumentProperty[],
  file: string,
): Book {
  const read = (name: string) =>
    properties.find((property) => property.name === name)?.value;
  const need = (name: string, expected: string): never => {
    throw new Error(`${file} needs ${name} to be ${expected}.`);
  };
  const text = (name: string, expected = "text") => {
    const value = read(name);
    return typeof value === "string" && value.trim()
      ? value
      : need(name, expected);
  };
  const number = (name: string) => {
    const value = read(name);
    return typeof value === "number" ? value : need(name, "a number");
  };
  const count = (name: string) => {
    const value = read(name);
    return typeof value === "number" && Number.isInteger(value) && value > 0
      ? value
      : need(name, "a whole number, 1 or more");
  };
  // YAML reads an unquoted # as the start of a comment, so a color has to be written in quotes.
  const color = (name: string) => {
    const value = read(name);
    return typeof value === "string" &&
      /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
      ? value
      : need(name, 'a color in quotes, such as "#18234d"');
  };
  const motif = read("shelf-motif");

  return {
    id,
    title: text("title"),
    author: text("author"),
    number: count("shelf-order"),
    color: color("shelf-color"),
    foil: color("shelf-foil"),
    lean: number("shelf-lean"),
    thought: text("shelf-thought"),
    motif:
      typeof motif === "string" && Object.hasOwn(motifs, motif)
        ? (motif as Motif)
        : need("shelf-motif", `one of ${Object.keys(motifs).join(", ")}`),
    cover: {
      src: `/thinking-space/covers/${id}.jpg`,
      width: count("shelf-cover-width"),
      height: count("shelf-cover-height"),
      source: text("shelf-cover-source"),
      // An ISBN can start with 0 or end in X, so it is kept as text.
      isbn: text("shelf-cover-isbn", 'text in quotes, such as "9780143121350"'),
    },
  };
}
