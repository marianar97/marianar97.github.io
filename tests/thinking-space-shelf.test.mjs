import assert from "node:assert/strict";
import test from "node:test";
import { parseFrontmatter } from "../lib/thinking-space-frontmatter.ts";
import {
  isShelfProperty,
  motifs,
  shelfBook,
} from "../lib/thinking-space-shelf.ts";

const file = "books/greek-lessons.md";
const yaml = [
  "title: Greek Lessons",
  "author: Han Kang",
  "genres:\n  - Literary Fiction",
  "shelf-order: 4",
  'shelf-color: "#f3f3f1"',
  'shelf-foil: "#0b6f78"',
  "shelf-lean: -0.7",
  "shelf-thought: Where words fall away, a language is still learned.",
  "shelf-motif: alpha",
  "shelf-cover-width: 298",
  "shelf-cover-height: 450",
  "shelf-cover-source: https://www.penguinrandomhouse.com/books/717358/greek-lessons-by-han-kang/",
  'shelf-cover-isbn: "9780593595275"',
];
// The properties of a book's file, with one line taken out or written differently.
const properties = (change = {}) =>
  parseFrontmatter(
    `---\n${yaml
      .map((line) => {
        const name = line.slice(0, line.indexOf(":"));
        return name in change ? change[name] : line;
      })
      .filter((line) => line !== null)
      .join("\n")}\n---\nBody`,
  ).properties;

test("builds the book on the shelf from the properties of its file", () => {
  assert.deepEqual(shelfBook("greek-lessons", properties(), file), {
    id: "greek-lessons",
    title: "Greek Lessons",
    author: "Han Kang",
    number: 4,
    color: "#f3f3f1",
    foil: "#0b6f78",
    lean: -0.7,
    thought: "Where words fall away, a language is still learned.",
    motif: "alpha",
    cover: {
      src: "/thinking-space/covers/greek-lessons.jpg",
      width: 298,
      height: 450,
      source:
        "https://www.penguinrandomhouse.com/books/717358/greek-lessons-by-han-kang/",
      isbn: "9780593595275",
    },
  });
});

test("keeps shelf properties apart from the ones a book page shows", () => {
  assert.deepEqual(
    properties()
      .filter((property) => !isShelfProperty(property))
      .map((property) => property.name),
    ["title", "author", "genres"],
  );
});

test("names the file and the property when one is missing or mistyped", () => {
  const mistakes = {
    title: null,
    author: "author:\n  - Han Kang\n  - Someone Else",
    "shelf-order": "shelf-order: 1.5",
    // Without quotes YAML reads the color as a comment and the ISBN as a number.
    "shelf-color": "shelf-color: #f3f3f1",
    "shelf-foil": "shelf-foil: teal",
    "shelf-lean": 'shelf-lean: "-0.7"',
    "shelf-thought": null,
    "shelf-motif": "shelf-motif: toString",
    "shelf-cover-width": "shelf-cover-width: 0",
    "shelf-cover-height": null,
    "shelf-cover-source": null,
    "shelf-cover-isbn": "shelf-cover-isbn: 9780593595275",
  };
  for (const [name, line] of Object.entries(mistakes)) {
    assert.throws(
      () => shelfBook("greek-lessons", properties({ [name]: line }), file),
      {
        message: new RegExp(
          `^books/greek-lessons\\.md needs ${name} to be .+\\.$`,
        ),
      },
      name,
    );
  }
  // A motif that does not exist is answered with the ones that do.
  assert.throws(
    () =>
      shelfBook(
        "greek-lessons",
        properties({ "shelf-motif": "shelf-motif: spiral" }),
        file,
      ),
    {
      message: `books/greek-lessons.md needs shelf-motif to be one of ${Object.keys(motifs).join(", ")}.`,
    },
  );
});
