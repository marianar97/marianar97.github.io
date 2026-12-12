"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import styles from "./note-outline.module.css";
import type { Heading } from "./table-of-contents";

export default function NoteOutline({
  headings,
  activeId,
}: {
  headings: Heading[];
  activeId?: string;
}) {
  const [sidebar, setSidebar] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setSidebar(document.getElementById("note-outline")),
    );
    return () => cancelAnimationFrame(frame);
  }, []);

  const chapters: (Heading & { topics: Heading[] })[] = [];
  for (const heading of headings) {
    if (heading.level === 2) chapters.push({ ...heading, topics: [] });
    else chapters.at(-1)?.topics.push(heading);
  }
  const current = headings.find(({ id }) => id === activeId);
  const chapter =
    chapters.find(
      ({ id, topics }) =>
        id === activeId || topics.some((topic) => topic === current),
    ) ?? chapters[0];

  // Keep the sidebar short. The phone menu can show every topic in one scrollable list.
  const contents = (
    <ol className={styles.chapters}>
      {chapters.map(({ id, text, topics }) => (
        <li key={id} data-current={chapter.id === id || undefined}>
          <a
            href={`#${id}`}
            aria-current={id === activeId ? "location" : undefined}
          >
            {text}
          </a>
          <ol>
            {topics.map((topic) => (
              <li key={topic.id} data-level={topic.level}>
                <a
                  href={`#${topic.id}`}
                  aria-current={topic === current ? "location" : undefined}
                >
                  {topic.text}
                </a>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      {sidebar &&
        createPortal(
          <nav className={styles.outline} aria-label="On this page">
            <a className={styles.label} href="#system-design">
              System Design ↑
            </a>
            {contents}
          </nav>,
          sidebar,
        )}
      <div className={styles.bar}>
        {current ? (
          <a href="#system-design">{current.text} ↑</a>
        ) : (
          <Link href="/thinking-space/notes">← All notes</Link>
        )}
        <button type="button" popoverTarget="guide-contents">
          Contents
        </button>
      </div>
      <nav
        popover="auto"
        id="guide-contents"
        aria-label="On this page"
        className={styles.menu}
        onToggle={(event) => {
          if (event.newState !== "open") return;
          const menu = event.currentTarget;
          const active = menu.querySelector<HTMLElement>("[aria-current]");
          menu.scrollTop = active
            ? active.offsetTop - menu.clientHeight / 2
            : 0;
        }}
        onClick={(event) => {
          if ((event.target as Element).closest("a"))
            event.currentTarget.hidePopover();
        }}
      >
        <header>
          <a href="#system-design">System Design ↑</a>
          <button
            type="button"
            popoverTarget="guide-contents"
            popoverTargetAction="hide"
          >
            Close
          </button>
        </header>
        {contents}
      </nav>
    </>
  );
}
