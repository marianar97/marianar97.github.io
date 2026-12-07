import assert from "node:assert/strict";
import test from "node:test";
import { formatDate } from "../lib/format-date.ts";

test("shows a YYYY-MM-DD date in words", () => {
  assert.equal(formatDate("2026-11-27"), "Nov 27, 2026");
  assert.equal(formatDate("2026-01-01"), "Jan 1, 2026");
});

test("returns other text as it is", () => {
  assert.equal(formatDate("Nov 2026"), "Nov 2026");
  assert.equal(formatDate(""), "");
});

test("shows the day that was written, whatever the time zone", (t) => {
  const zone = process.env.TZ;
  t.after(() => {
    if (zone === undefined) delete process.env.TZ;
    else process.env.TZ = zone;
  });
  // The zones furthest ahead of and behind UTC.
  for (const name of ["Pacific/Kiritimati", "Pacific/Pago_Pago"]) {
    process.env.TZ = name;
    assert.equal(formatDate("2026-01-01"), "Jan 1, 2026", name);
  }
});
