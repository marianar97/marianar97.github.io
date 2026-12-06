import { useEffect, useState, type MouseEvent, type RefObject } from 'react';
import styles from './table-of-contents.module.css';

type Heading = { id: string; text: string; level: number };

// Space left above a heading after scrolling to it.
const SCROLL_OFFSET = 32;

function scrollToHeading(id: string, smooth = true) {
  const heading = document.getElementById(id);
  if (!heading) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({
    top: window.scrollY + heading.getBoundingClientRect().top - SCROLL_OFFSET,
    behavior: smooth && !reducedMotion ? 'smooth' : 'auto',
  });
}

// Reads the note's titles and subtitles from the page and tracks which one the reader has reached.
function useHeadings(article: RefObject<HTMLElement | null>, path: string) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    const elements = [...article.current?.querySelectorAll<HTMLElement>('h2[id], h3[id]') ?? []];
    // The active heading is the last one above a line near the top of the screen. At the end of the
    // page it is the last heading, which may be too close to the bottom to ever reach that line.
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const reached = elements.filter(element => atEnd || element.getBoundingClientRect().top <= SCROLL_OFFSET + 48);
      setActiveId(reached.at(-1)?.id);
    };
    const firstFrame = requestAnimationFrame(() => {
      setHeadings(elements.map(element => ({ id: element.id, text: element.textContent ?? '', level: Number(element.tagName[1]) })));
      // A link copied from the table of contents ends with the heading's id.
      const linked = window.location.hash.split('/')[2];
      if (linked) scrollToHeading(linked, false);
      update();
    });
    // Scrolling has its own frame, so a scroll that comes before the first frame cannot cancel it.
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [article, path]);

  return { headings, activeId };
}

// One short line per heading at the right edge of the screen, like a small map of the note.
// The headings' names appear in a card on hover or keyboard focus. `path` is the open note's
// hash, such as "note/mental-models".
export default function TableOfContents({ article, path }: { article: RefObject<HTMLElement | null>; path: string }) {
  const { headings, activeId } = useHeadings(article, path);
  // A single heading is not worth a table of contents.
  if (headings.length < 2) return null;

  const navigate = (event: MouseEvent, id: string) => {
    // A modified click opens the link in a new tab, as usual.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    // Scrolling here, instead of following the link, keeps the page's hash on the note itself.
    event.preventDefault();
    scrollToHeading(id);
  };

  return <nav className={styles.contents} aria-label="On this page">
    <div className={styles.lines} aria-hidden="true">
      {headings.map(({ id, level }) => <span key={id} data-level={level} data-active={id === activeId || undefined} />)}
    </div>
    <ol className={styles.card}>
      {headings.map(({ id, text, level }) => <li key={id} data-level={level}>
        <a href={`#${path}/${id}`} aria-current={id === activeId ? 'location' : undefined} onClick={event => navigate(event, id)}>{text}</a>
      </li>)}
    </ol>
  </nav>;
}
