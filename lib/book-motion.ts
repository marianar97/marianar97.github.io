// How the 3D book on a book's page turns. It is plain arithmetic, kept apart from the page so it can be tested.

// How far the book is turned, in degrees: x tips it forward or back, and y turns it left or right.
export type Pose = { x: number; y: number };

// How the book stands when its page opens.
export const homePose = (): Pose => ({ x: 4, y: -26 });

// The book tips at most 65 degrees forward or back, so a cover always stays in view.
const clampPitch = (x: number) => Math.max(-65, Math.min(65, x));

// The seconds a frame stands for. The first frame counts as a sixtieth of a second, and no frame counts
// for more than 0.04, so the book does not jump after the browser was busy or the tab was hidden.
export function frameSeconds(now: number, lastFrame: number) {
  return Math.min(lastFrame ? (now - lastFrame) / 1000 : 1 / 60, 0.04);
}

const GLIDE_MS = 550;

// The pose `elapsed` milliseconds into the glide back to the first pose. The glide starts fast and
// slows as it arrives.
export function returnHome(from: Pose, elapsed: number) {
  const home = homePose();
  const t = Math.min(1, elapsed / GLIDE_MS);
  const ease = 1 - (1 - t) ** 3;
  return {
    pose: {
      x: from.x + (home.x - from.x) * ease,
      y: from.y + (home.y - from.y) * ease,
    },
    done: t === 1,
  };
}

// One frame of the book coasting after it is let go. It turns on at its speed, in degrees a second,
// and the speed dies away; below half a degree a second it stops.
export function coast(pose: Pose, velocity: Pose, seconds: number) {
  const decay = Math.exp(-7 * seconds);
  const slowed = (speed: number) =>
    Math.abs(speed * decay) < 0.5 ? 0 : speed * decay;
  return {
    pose: {
      x: clampPitch(pose.x + velocity.x * seconds),
      y: pose.y + velocity.y * seconds,
    },
    velocity: { x: slowed(velocity.x), y: slowed(velocity.y) },
  };
}

// The pose drawn while the book waits to be touched: it sways slowly around its own pose, 1.3 degrees
// forward and back and 3 degrees from side to side.
export function swayed(pose: Pose, seconds: number): Pose {
  const sway = Math.sin(seconds * 0.65);
  return { x: pose.x + sway * 1.3, y: pose.y + sway * 3 };
}

// How far a movement of the pointer turns the book. Moving across the book's own width turns it
// 200 degrees, and moving up or down tips it six tenths as far.
function turned(dx: number, dy: number, bookWidth: number): Pose {
  const degreesPerPixel = 200 / bookWidth;
  return { x: -dy * degreesPerPixel * 0.6, y: dx * degreesPerPixel };
}

// The pose during a drag, from the pose when it began and how far the pointer has moved since.
export function dragPose(
  start: Pose,
  dx: number,
  dy: number,
  bookWidth: number,
): Pose {
  const by = turned(dx, dy, bookWidth);
  return { x: clampPitch(start.x + by.x), y: start.y + by.y };
}

// The speed a drag leaves the book with, in degrees a second, from the pointer's last movement and
// the seconds it took. The speed has a ceiling, and a movement counts as taking at least 8
// milliseconds, so two pointer events close together cannot fling the book.
export function throwVelocity(
  dx: number,
  dy: number,
  bookWidth: number,
  seconds: number,
): Pose {
  const by = turned(dx, dy, bookWidth);
  const dt = Math.max(0.008, seconds);
  return {
    x: Math.max(-120, Math.min(120, by.x / dt)),
    y: Math.max(-240, Math.min(240, by.y / dt)),
  };
}

// The pose after an arrow key: left and right turn the book 15 degrees, up and down tip it 10.
// Any other key leaves it as it is.
export function keyPose(pose: Pose, key: string): Pose {
  if (key === "ArrowLeft") return { ...pose, y: pose.y - 15 };
  if (key === "ArrowRight") return { ...pose, y: pose.y + 15 };
  if (key === "ArrowUp") return { ...pose, x: clampPitch(pose.x + 10) };
  if (key === "ArrowDown") return { ...pose, x: clampPitch(pose.x - 10) };
  return pose;
}
