import assert from "node:assert/strict";
import test from "node:test";
import { safeUrl } from "../lib/safe-url.ts";

test("accepts HTTPS links, headings, and pages of this site", () => {
  for (const url of [
    "https://fs.blog/mental-models/",
    "#urgent-vs-important",
    "/thinking-space/notes/mental-models",
    "/thinking-space/notes/mental-models#urgent-vs-important",
  ])
    assert.equal(safeUrl(url), url);
});

test("refuses every other kind of link", () => {
  for (const url of [
    "http://example.com",
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "mailto:hi@example.com",
    "notes/mental-models",
    " https://example.com",
    "https://exa mple.com",
    "",
  ])
    assert.equal(safeUrl(url), null, url);
});

test("refuses a path that names another site", () => {
  assert.equal(safeUrl("//example.com/page"), null);
  assert.equal(safeUrl("//example"), null);
  assert.equal(safeUrl("/\\example.com"), null);
});
