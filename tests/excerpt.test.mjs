import assert from "node:assert/strict";
import test from "node:test";
import { excerpt } from "../lib/excerpt.ts";

test("takes the first paragraph as plain text", () => {
  assert.equal(
    excerpt(
      "# A title\n[Mental models](https://fs.blog/mental-models/) are **blueprints** we can use.\n\nA second paragraph.",
    ),
    "Mental models are blueprints we can use.",
  );
});

test("shortens a long paragraph at a word", () => {
  assert.equal(excerpt("one two three four five", 14), "one two three…");
});

test("skips headings, tables, lists, and quotes", () => {
  assert.equal(
    excerpt("# Title\n\n| A | B |\n| --- | --- |\n- item\n1. step\n> quote\n"),
    undefined,
  );
  assert.equal(excerpt("## Title\n- item\n\nThe paragraph."), "The paragraph.");
});
