import { useEffect, useState, type MouseEvent, type RefObject } from "react";
import styles from "./table-of-contents.module.css";

export type Heading = { id: string; text: string; level: number };

// Space left above a heading after scrolling to it.
const SCROLL_OFFSET = 32;

function scrollToHeading(id: string, smooth = true) {
  const heading = document.getElementById(id);
  if (!heading) return;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  window.scrollTo({
    top: window.scrollY + heading.getBoundingClientRect().top - SCROLL_OFFSET,
    behavior: smooth && !reducedMotion ? "smooth" : "auto",
  });
}

// Follows a link to a heading. A modified click opens it in a new tab, as usual.
function goToHeading(event: MouseEvent, id: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  // Scrolling here, instead of following the link, leaves space above the heading. The address
  // still takes the heading's id, so it can be copied.
  event.preventDefault();
  scrollToHeading(id);
  window.history.replaceState(null, "", `#${id}`);
}

// Reads the note's titles and subtitles from the page and tracks which one the reader has reached.
export function useHeadings(
  article: RefObject<HTMLElement | null>,
  outline = false,
) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    const selector = outline ? "h2[id], h3[id], h4[id]" : "h2[id], h3[id]";
    const elements = [
      ...(article.current?.querySelectorAll<HTMLElement>(selector) ?? []),
    ];
    // The active heading is the last one above a line near the top of the screen. At the end of the
    // page it is the last heading, which may be too close to the bottom to ever reach that line.
    const update = () => {
      const atEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      const reached = elements.filter(
        (element) =>
          atEnd || element.getBoundingClientRect().top <= SCROLL_OFFSET + 48,
      );
      setActiveId(reached.at(-1)?.id);
    };
    const firstFrame = requestAnimationFrame(() => {
      setHeadings(
        elements.map((element) => ({
          id: element.id,
          text: element.textContent ?? "",
          level: Number(element.tagName[1]),
        })),
      );
      // A link to a heading ends with "#" and the heading's id. The browser has already jumped to it;
      // this leaves the usual space above it.
      const linked = decodeURIComponent(window.location.hash.slice(1));
      if (linked) {
        if (outline) document.getElementById(linked)?.scrollIntoView();
        else scrollToHeading(linked, false);
      }
      update();
    });
    // Scrolling has its own frame, so a scroll that comes before the first frame cannot cancel it.
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [article, outline]);

  return { headings, activeId };
}

// One short line per heading at the right edge of the screen, like a small map of the note.
// The headings' names appear in a card on hover or keyboard focus.
export default function TableOfContents({
  headings,
  activeId,
}: {
  headings: Heading[];
  activeId?: string;
}) {
  // A single heading is not worth a table of contents.
  if (headings.length < 2) return null;

  return (
    <nav className={styles.contents} aria-label="On this page">
      <div className={styles.lines} aria-hidden="true">
        {headings.map(({ id, level }) => (
          <span
            key={id}
            data-level={level}
            data-active={id === activeId || undefined}
          />
        ))}
      </div>
      <ol className={styles.card}>
        {headings.map(({ id, text, level }) => (
          <li key={id} data-level={level}>
            <a
              href={`#${id}`}
              aria-current={id === activeId ? "location" : undefined}
              onClick={(event) => goToHeading(event, id)}
            >
              {text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
