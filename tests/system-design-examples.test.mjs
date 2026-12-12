import assert from "node:assert/strict";
import test from "node:test";
import {
  lessons,
  balancing,
  reads,
  connections,
} from "../lib/system-design-examples.ts";

test("each routing step counts precisely the requests sent so far", () => {
  for (const [i, order] of ["ABABAB", "AABAAB"].entries()) {
    const counts = { A: 0, B: 0 };
    assert.equal(balancing[i].steps.length, order.length);
    balancing[i].steps.forEach(({ path, totals }, step) => {
      assert.deepEqual(path, ["incoming", order[step]]);
      counts[order[step]]++;
      assert.deepEqual(totals, counts);
    });
  }
});

test("only the cache miss goes to the database", () => {
  const paths = reads.map(({ steps }) => steps.flatMap(({ path }) => path));
  assert.deepEqual(paths[0], ["api", "app", "cache", "database"]);
  assert.deepEqual(paths[1], ["api", "app", "cache"]);
  assert.ok(paths[2].every((edge) => edge === "cdn"));
});

test("a reply goes back on a WebSocket while SSE keeps streaming one way", () => {
  const directions = (name) =>
    connections
      .find((c) => c.label === name)
      .steps.slice(2)
      .map((s) => s.direction)
      .filter(Boolean);
  assert.deepEqual(directions("SSE"), ["receive", "receive"]);
  assert.deepEqual(directions("WebSockets"), ["receive", "send", "receive"]);
});

test("the gateway never forwards an unauthenticated request", () => {
  const [messages, profiles, denied] = lessons["api-gateway"].examples;
  assert.deepEqual(messages.steps[1].path, ["A"]);
  assert.deepEqual(profiles.steps[1].path, ["B"]);
  assert.ok(denied.steps.every((s) => s.path.every((e) => e === "incoming")));
  assert.equal(denied.steps.at(-1).nodes.Client, "401");
});

test("a repeat profile read avoids the database and the first read fills the cache", () => {
  const [first, next] = lessons.cache.examples;
  assert.deepEqual(
    first.steps.filter((s) => s.path.includes("B")).map((s) => !!s.reverse),
    [false, true],
  );
  assert.equal(first.steps.at(-1).nodes.Cache, "Saved");
  assert.ok(next.steps.every((s) => !s.path.includes("B")));
});

test("the selected shard changes first and its replica catches up later", () => {
  for (const [i, shard] of ["B", "A"].entries()) {
    const { steps } = lessons.database.examples[i];
    const replica = "Replica of " + shard;
    assert.equal(steps[1].nodes["Shard " + shard], "Version 2");
    assert.equal(steps[1].nodes[replica], "Version 1");
    assert.deepEqual(steps[2].path, [shard]);
    assert.equal(steps.at(-1).nodes[replica], "Version 2");
  }
});

test("a traffic burst changes the queue depth while preserving FIFO order", () => {
  const peaks = lessons["message-queues"].examples.map(({ steps }) => {
    let waiting = "";
    let processed = "";
    for (const { path, queue } of steps) {
      if (path[0] === "enqueue") assert.equal(queue.slice(0, -1), waiting);
      else {
        processed += waiting[0];
        assert.equal(queue, waiting.slice(1));
      }
      waiting = queue;
    }
    assert.equal(processed, "ABC");
    assert.equal(waiting, "");
    return Math.max(...steps.map((s) => s.queue.length));
  });
  assert.deepEqual(peaks, [3, 1]);
});

test("each example has a visible outcome and the lesson follows the guide", async () => {
  const { readFile } = await import("node:fs/promises");
  const note = await readFile(
    new URL(
      "../content/thinking-space/notes/system-design-primitives.md",
      import.meta.url,
    ),
    "utf8",
  );
  const diagrams = [...note.matchAll(/<figure data-diagram="([^"]+)"/g)].map(
    (m) => m[1],
  );
  assert.deepEqual(diagrams.sort(), Object.keys(lessons).sort());
  for (const { examples } of Object.values(lessons)) {
    for (const { label, steps } of examples) {
      assert.ok(steps.length >= 2, label);
      assert.ok(
        steps.every((s) => s.text && (s.path?.length || s.nodes || s.message)),
        label,
      );
    }
  }
});
