import assert from "node:assert/strict";
import test from "node:test";
import { countTags, tagSlug } from "../lib/thinking-space-tags.ts";

const link = (title, tags) => ({
  title,
  date: "Nov 2026",
  href: `https://example.com/${title}`,
  tags,
});

test("counts the tags in use, most used first and then by name", () => {
  const links = [
    link("one", ["Essays"]),
    link("two", ["AI", "Engineering"]),
    link("three", ["AI"]),
    link("four", []),
  ];
  assert.deepEqual(countTags(links), [
    { name: "AI", slug: "ai", count: 2 },
    { name: "Engineering", slug: "engineering", count: 1 },
    { name: "Essays", slug: "essays", count: 1 },
  ]);
  assert.deepEqual(countTags([]), []);
});

test("writes a tag for the address in lowercase, with hyphens for everything else", () => {
  assert.equal(tagSlug("AI"), "ai");
  assert.equal(tagSlug("Machine Learning"), "machine-learning");
  assert.equal(tagSlug("R&D / Ops"), "r-d-ops");
});
