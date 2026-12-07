"use client";

import { useEffect, useRef } from "react";
import {
  coast,
  dragPose,
  frameSeconds,
  homePose,
  keyPose,
  returnHome,
  swayed,
  throwVelocity,
  type Pose,
} from "@/lib/book-motion";
import type { Book as BookData } from "@/lib/thinking-space";
import Book, { bookStyle } from "./book";
import styles from "./book.module.css";

// A drag in progress: its pointer, where the pointer and the book were when it began, and where and
// when the pointer last moved, which give the speed the book is let go at.
type Drag = {
  id: number;
  startX: number;
  startY: number;
  pose: Pose;
  lastX: number;
  lastY: number;
  lastTime: number;
};

const arrowKeys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
const homeKeys = ["Home", "Escape"];

// Makes the book in `volume` turn inside `stage`, and returns the function that stops it.
// The book sways slowly until it is first touched. It can be dragged and let go to coast, turned with
// the arrow keys, and sent back to its first pose with Home or Escape. With reduced motion it does not
// sway, coast, or glide home.
// The arithmetic is in lib/book-motion.ts. This function keeps the state and listens to the page.
function animateBook(stage: HTMLElement, volume: HTMLElement) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // The book's own pose, and the pose last drawn, which adds the sway to it.
  let pose = homePose();
  let drawn = homePose();
  // Degrees a second, left over from a drag.
  let velocity: Pose = { x: 0, y: 0 };
  let drag: Drag | null = null;
  // The glide back to the first pose, while it lasts.
  let glide: { from: Pose; start: number } | null = null;
  // The sway ends for good the first time the book is touched.
  let touched = false;
  let swayTime = 0;
  let frame = 0;
  let lastFrame = 0;
  let stopped = false;

  function requestFrame() {
    if (!frame && !stopped && !document.hidden)
      frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    const seconds = frameSeconds(now, lastFrame);
    lastFrame = now;
    if (glide) {
      const step = returnHome(glide.from, now - glide.start);
      pose = step.pose;
      if (step.done) glide = null;
    } else if (!drag && !reducedMotion.matches) {
      ({ pose, velocity } = coast(pose, velocity, seconds));
    }
    const swaying = !touched && !reducedMotion.matches && !drag && !glide;
    if (swaying) swayTime += seconds;
    drawn = swaying ? swayed(pose, swayTime) : pose;
    volume.style.transform = `rotateX(${drawn.x}deg) rotateY(${drawn.y}deg)`;
    // Frames stop when nothing is moving. The next drag or key asks for one.
    if (swaying || glide || velocity.x || velocity.y) requestFrame();
  }

  // Takes the book as it is drawn, sway included, as its pose, and stops whatever was moving it.
  function hold() {
    pose = drawn;
    glide = null;
    velocity = { x: 0, y: 0 };
    swayTime = 0;
    touched = true;
  }

  // Lets go of the book. It coasts on only if the pointer was still moving when it was released.
  function endDrag(cancelled = false) {
    if (!drag) return;
    const { id, lastTime } = drag;
    if (
      cancelled ||
      performance.now() - lastTime > 100 ||
      reducedMotion.matches
    )
      velocity = { x: 0, y: 0 };
    drag = null;
    stage.classList.remove(styles.dragging);
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    requestFrame();
  }

  stage.addEventListener(
    "pointerdown",
    (event) => {
      if (
        !event.isPrimary ||
        event.button !== 0 ||
        drag ||
        !volume.contains(event.target as Node)
      )
        return;
      hold();
      drag = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        pose,
        lastX: event.clientX,
        lastY: event.clientY,
        lastTime: performance.now(),
      };
      // The pointer stays with the book even when it leaves the stage.
      stage.setPointerCapture(event.pointerId);
      // A book taken with the pointer shows no focus outline. A key brings the outline back.
      stage.classList.add(styles.dragging, styles.pointerFocused);
      stage.focus({ preventScroll: true });
      event.preventDefault();
    },
    options,
  );
  stage.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const now = performance.now();
      const width = volume.offsetWidth;
      pose = dragPose(
        drag.pose,
        event.clientX - drag.startX,
        event.clientY - drag.startY,
        width,
      );
      velocity = throwVelocity(
        event.clientX - drag.lastX,
        event.clientY - drag.lastY,
        width,
        (now - drag.lastTime) / 1000,
      );
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      drag.lastTime = now;
      requestFrame();
    },
    options,
  );
  stage.addEventListener(
    "pointerup",
    (event) => {
      if (event.pointerId === drag?.id) endDrag();
    },
    options,
  );
  stage.addEventListener("pointercancel", () => endDrag(true), options);
  stage.addEventListener("lostpointercapture", () => endDrag(true), options);
  stage.addEventListener(
    "keydown",
    (event) => {
      stage.classList.remove(styles.pointerFocused);
      const goesHome = homeKeys.includes(event.key);
      if (!goesHome && !arrowKeys.includes(event.key)) return;
      event.preventDefault();
      endDrag(true);
      hold();
      if (!goesHome) pose = keyPose(pose, event.key);
      else if (reducedMotion.matches) pose = homePose();
      else glide = { from: pose, start: performance.now() };
      requestFrame();
    },
    options,
  );
  reducedMotion.addEventListener(
    "change",
    () => {
      hold();
      requestFrame();
    },
    options,
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      endDrag(true);
      // The time spent hidden is not counted as a frame.
      lastFrame = 0;
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        requestFrame();
      }
    },
    options,
  );
  // Switching to another window in the middle of a drag lets go of the book.
  window.addEventListener("blur", () => endDrag(true), options);
  requestFrame();

  return () => {
    stopped = true;
    controller.abort();
    endDrag(true);
    cancelAnimationFrame(frame);
  };
}

export default function BookPreview({ book }: { book: BookData }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stageRef.current && volumeRef.current)
      return animateBook(stageRef.current, volumeRef.current);
  }, []);

  return (
    <aside className="min-w-0" aria-label="Book preview">
      <div
        ref={stageRef}
        className={`${styles.stage} focus:outline-none`}
        tabIndex={0}
        role="group"
        aria-label="3D book. Drag to rotate, or use arrow keys. Press Home to reset."
      >
        <div className={styles.shadow} aria-hidden="true" />
        <div
          ref={volumeRef}
          className={`${styles.volume} ${styles.interactiveVolume}`}
          style={bookStyle(book)}
          aria-hidden="true"
        >
          <Book book={book} />
        </div>
      </div>
    </aside>
  );
}
