import assert from "node:assert/strict";
import test from "node:test";
import {
  coast,
  dragPose,
  frameSeconds,
  homePose,
  keyPose,
  returnHome,
  swayed,
  throwVelocity,
} from "../lib/book-motion.ts";

// Compares two poses, allowing for the rounding of decimal arithmetic.
function assertPose(actual, expected) {
  for (const axis of ["x", "y"]) {
    assert.ok(
      Math.abs(actual[axis] - expected[axis]) < 1e-9,
      `${axis} is ${actual[axis]}, not ${expected[axis]}`,
    );
  }
}

test("a frame counts for the time since the last one, within limits", () => {
  assert.equal(frameSeconds(5000, 0), 1 / 60);
  assert.equal(frameSeconds(1016, 1000), 0.016);
  assert.equal(frameSeconds(9000, 1000), 0.04);
});

test("the glide home starts fast, slows, and ends on the first pose", () => {
  const from = { x: 44, y: 54 };
  assert.deepEqual(returnHome(from, 0), { pose: from, done: false });
  // Halfway through its time, the glide has covered seven eighths of the way.
  assert.deepEqual(returnHome(from, 275), {
    pose: { x: 9, y: -16 },
    done: false,
  });
  assert.deepEqual(returnHome(from, 550), { pose: homePose(), done: true });
  assert.deepEqual(returnHome(from, 2000), { pose: homePose(), done: true });
});

test("a book that is let go turns on, slows down, and stops within a second", () => {
  let pose = { x: 0, y: 0 };
  let velocity = { x: 0, y: 100 };
  let frames = 0;
  while ((velocity.x || velocity.y) && frames < 1000) {
    ({ pose, velocity } = coast(pose, velocity, 1 / 60));
    frames++;
  }
  assert.ok(frames < 60, `it took ${frames} frames to stop`);
  assert.ok(pose.y > 14 && pose.y < 16, `it turned ${pose.y} degrees`);
  assert.deepEqual(velocity, { x: 0, y: 0 });
});

test("a coasting book tips no further than its limit", () => {
  assert.equal(coast({ x: 64, y: 0 }, { x: 120, y: 0 }, 0.04).pose.x, 65);
  assert.equal(coast({ x: -64, y: 0 }, { x: -120, y: 0 }, 0.04).pose.x, -65);
});

test("the waiting book sways around its pose", () => {
  const pose = { x: 4, y: -26 };
  assert.deepEqual(swayed(pose, 0), pose);
  // A quarter of the way through a sway it is at its furthest one way, and at three quarters the other.
  assertPose(swayed(pose, Math.PI / 2 / 0.65), { x: 5.3, y: -23 });
  assertPose(swayed(pose, (Math.PI * 1.5) / 0.65), { x: 2.7, y: -29 });
});

test("dragging across the width of the book turns it 200 degrees", () => {
  assertPose(dragPose({ x: 4, y: -26 }, 180, 0, 180), { x: 4, y: 174 });
  assertPose(dragPose({ x: 4, y: -26 }, -90, 0, 180), { x: 4, y: -126 });
});

test("dragging up or down tips the book six tenths as far, and no further than its limit", () => {
  assertPose(dragPose({ x: 0, y: 0 }, 0, -90, 180), { x: 60, y: 0 });
  assert.equal(dragPose({ x: 0, y: 0 }, 0, -180, 180).x, 65);
  assert.equal(dragPose({ x: 0, y: 0 }, 0, 180, 180).x, -65);
});

test("the speed of a throw comes from the last movement and has a ceiling", () => {
  assertPose(throwVelocity(9, 0, 180, 0.1), { x: 0, y: 100 });
  assertPose(throwVelocity(0, -9, 180, 0.1), { x: 60, y: 0 });
  assertPose(throwVelocity(500, -500, 180, 0.016), { x: 120, y: 240 });
  assertPose(throwVelocity(-500, 500, 180, 0.016), { x: -120, y: -240 });
  // Two pointer events at the same instant count as 8 milliseconds apart.
  assertPose(throwVelocity(0.9, 0, 180, 0), { x: 0, y: 125 });
});

test("the arrow keys turn the book in steps", () => {
  const pose = { x: 4, y: -26 };
  assert.deepEqual(keyPose(pose, "ArrowLeft"), { x: 4, y: -41 });
  assert.deepEqual(keyPose(pose, "ArrowRight"), { x: 4, y: -11 });
  assert.deepEqual(keyPose(pose, "ArrowUp"), { x: 14, y: -26 });
  assert.deepEqual(keyPose(pose, "ArrowDown"), { x: -6, y: -26 });
  assert.equal(keyPose({ x: 60, y: 0 }, "ArrowUp").x, 65);
  assert.equal(keyPose(pose, "Enter"), pose);
});
