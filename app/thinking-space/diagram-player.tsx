"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiPause,
  FiPlay,
  FiRotateCcw,
} from "react-icons/fi";
import type { Example, Step } from "@/lib/system-design-examples";
import styles from "./diagram-player.module.css";

const Frame = createContext<{
  step: Step;
  progress: number;
  reduced: boolean;
  visited: string[];
  previousQueue: string;
  source?: string;
} | null>(null);

// The moving dot follows the exact path of the underlying diagram, including its curves.
export function Trace({
  edge,
  d,
  marker,
}: {
  edge: string;
  d: string;
  marker: string;
}) {
  const frame = useContext(Frame)!;
  const index = frame.step.path?.indexOf(edge) ?? -1;
  const position = frame.step.parallel
    ? frame.progress
    : frame.progress * (frame.step.path?.length ?? 0) - index;
  const active = index >= 0 && position >= 0;
  const reverse = active && frame.step.reverse;
  const visited = frame.visited.includes(edge);
  return (
    <g
      data-edge={edge}
      className={styles.trace}
      data-state={active ? "active" : visited ? "visited" : undefined}
    >
      <path
        d={d}
        markerStart={reverse ? marker : undefined}
        markerEnd={reverse ? undefined : marker}
      />
      {active &&
        frame.step.queue === undefined &&
        !frame.reduced &&
        position < 1 && (
          <path
            d={d}
            pathLength={100}
            strokeDasharray="0.01 101"
            strokeDashoffset={-100 * (reverse ? 1 - position : position)}
            strokeWidth={9}
            strokeLinecap="round"
          />
        )}
    </g>
  );
}

// State lives beside the component it describes, so the reader can follow the handoff.
export function Node({
  title,
  detail,
  children,
  storage = false,
}: {
  title: string;
  detail?: string;
  children: ReactNode;
  storage?: boolean;
}) {
  const { step } = useContext(Frame)!;
  const status = step.nodes?.[title];
  const line = status ?? detail;
  return (
    <g className={status ? styles.selected : undefined}>
      {children}
      <text y={storage ? (line ? 1 : 8) : line ? -2 : 5}>{title}</text>
      {line && (
        <text y={storage ? 17 : 12} className={styles.count}>
          {line}
        </text>
      )}
    </g>
  );
}

// All three routes lead to the same servers. Only the source and the path change.
export function RoutingSource({ x, y }: { x: number; y: number }) {
  const { source } = useContext(Frame)!;
  return (
    <g transform={`translate(${x} ${y})`}>
      {source === "Database" ? (
        <Node title="Database" storage>
          <g className={styles.database}>
            <path d="M-60 -15V15a60 5 0 0 0 120 0V-15Z" />
            <ellipse cy={-15} rx={60} ry={5} />
          </g>
        </Node>
      ) : (
        <Node title={source!}>
          <rect x={-60} y={-19} width={120} height={38} />
        </Node>
      )}
    </g>
  );
}

// The first letter is the oldest job, nearest the worker. Interpolate from
// the previous queue so stepping back or replaying always gives the same order.
export function Queue({ small }: { small: boolean }) {
  const { previousQueue, step, progress } = useContext(Frame)!;
  const next = step.queue ?? "";
  const slots = small ? [173, 135, 97] : [312, 270, 228];
  const producer = small ? 49 : 114;
  const worker = small ? 221 : 426;
  const jobs = previousQueue.length > next.length ? previousQueue : next;
  return (
    <>
      {slots.map((pos) => (
        <rect
          key={pos}
          x={small ? 117 : pos - 21}
          y={small ? pos - 19 : 24}
          width={small ? 50 : 42}
          height={38}
        />
      ))}
      {[...jobs].map((job) => {
        const from = slots[previousQueue.indexOf(job)] ?? producer;
        const to = slots[next.indexOf(job)] ?? worker;
        if (to === worker && progress === 1) return null;
        const pos = from + (to - from) * progress;
        return (
          <g
            key={job}
            transform={`translate(${small ? 142 : pos} ${small ? pos : 43})`}
            className={styles.job}
          >
            <circle r={13} />
            <text y={4}>{job}</text>
          </g>
        );
      })}
    </>
  );
}

export function Server({
  x,
  y,
  server,
}: {
  x: number;
  y: number;
  server: "A" | "B";
}) {
  const frame = useContext(Frame);
  const selected = frame?.step.path?.includes(server);
  const count = frame?.step.totals?.[server] ?? 0;
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={selected ? styles.selected : undefined}
    >
      <rect x={-55} y={-26} width={110} height={52} />
      <text y={-3}>Server {server}</text>
      <text y={15} className={styles.count}>
        {count} {count === 1 ? "request" : "requests"}
      </text>
    </g>
  );
}

function Exchange({ steps, index }: { steps: Step[]; index: number }) {
  const frame = useContext(Frame);
  return (
    <div className={styles.exchange} aria-hidden="true">
      <div className={styles.parties}>
        <span>Phone</span>
        <span>Server</span>
      </div>
      {steps.map(({ direction, message }, i) => (
        <div
          key={i}
          className={styles.row}
          data-direction={direction}
          data-state={i === index ? "current" : i < index ? "past" : "future"}
        >
          <span>{message}</span>
          {i === index &&
            direction &&
            frame &&
            !frame.reduced &&
            frame.progress < 1 && (
              <i
                style={{
                  left: `${100 * (direction === "send" ? frame.progress : 1 - frame.progress)}%`,
                }}
              />
            )}
        </div>
      ))}
    </div>
  );
}

const stepDuration = 2450;
// Leave a short pause on the destination before the next step.
const travelFraction = 0.72;

export default function DiagramPlayer({
  title,
  examples,
  children,
}: {
  title: string;
  examples: Example[];
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [choice, setChoice] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  // Time is measured in steps, so changing speed or pausing preserves the position.
  const [time, setTime] = useState(0);
  const { steps } = examples[choice];
  const end = time >= steps.length;
  const index = Math.min(Math.floor(time), steps.length - 1);
  const running = playing && !end;
  const step = steps[index];
  const progress = reduced ? 1 : Math.min(1, (time - index) / travelFraction);

  useEffect(() => {
    const element = root.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let firstView = true;
    function onMotion() {
      setReduced(motion.matches);
      if (motion.matches) setPlaying(false);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const inView = entry.isIntersecting && entry.intersectionRatio >= 0.45;
        setVisible(entry.isIntersecting);
        if (inView && firstView) {
          firstView = false;
          if (!motion.matches) setPlaying(true);
        }
      },
      { threshold: [0, 0.45] },
    );
    onMotion();
    observer.observe(element);
    motion.addEventListener("change", onMotion);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  useEffect(() => {
    if (!running || !visible) return;
    let previous = performance.now();
    let frame = 0;
    const advance = (now: number) => {
      const elapsed = Math.min(100, Math.max(0, now - previous));
      previous = now;
      setTime((t) =>
        Math.min(steps.length, t + (elapsed * speed) / stepDuration),
      );
      frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [running, visible, speed, steps.length]);

  function jump(to: number) {
    setPlaying(false);
    setTime(to === steps.length - 1 ? steps.length : to + 0.75);
  }

  return (
    <div className={styles.player} ref={root} role="group" aria-label={title}>
      {examples.length > 1 && (
        <div className={styles.options} role="group" aria-label="Example">
          {examples.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={i === choice}
              onClick={() => {
                if (choice === i) return;
                setChoice(i);
                setTime(0);
                setPlaying(!reduced);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <Frame.Provider
        value={{
          step,
          progress,
          reduced,
          previousQueue: steps[index - 1]?.queue ?? "",
          source: examples[choice].source,
          visited: step.totals
            ? []
            : steps.slice(0, index).flatMap((s) => s.path ?? []),
        }}
      >
        {children ?? <Exchange steps={steps} index={index} />}
      </Frame.Provider>
      <div
        className={styles.explanation}
        aria-live={running ? "off" : "polite"}
        aria-atomic="true"
      >
        <span>
          {index + 1} / {steps.length}
        </span>
        <span>{step.text}</span>
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          aria-label="Previous step"
          disabled={index === 0}
          onClick={() => jump(index - 1)}
        >
          <FiChevronLeft />
        </button>
        <button
          type="button"
          aria-label={end ? "Replay" : running ? "Pause" : "Play"}
          className={styles.toggle}
          onClick={() => {
            if (end) setTime(0);
            setPlaying(!running);
          }}
        >
          {end ? <FiRotateCcw /> : running ? <FiPause /> : <FiPlay />}
        </button>
        <button
          type="button"
          aria-label="Next step"
          disabled={index === steps.length - 1}
          onClick={() => jump(index + 1)}
        >
          <FiChevronRight />
        </button>
        <div className={styles.timeline} aria-hidden="true">
          {steps.map((_, i) => (
            <span key={i}>
              <i
                style={{
                  transform: `scaleX(${i < index ? 1 : i > index ? 0 : reduced ? 1 : time - index})`,
                }}
              />
            </span>
          ))}
        </div>
        <div className={styles.speeds} role="group" aria-label="Playback speed">
          {[0.5, 1, 2].map((s) => (
            <button
              type="button"
              key={s}
              aria-pressed={speed === s}
              onClick={() => setSpeed(s)}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
