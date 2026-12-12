"use client";

import { useEffect, useRef, type ReactNode } from "react";
import NoteOutline from "./note-outline";
import TableOfContents, { useHeadings } from "./table-of-contents";

// The open note or book, with its table of contents. Focus moves to it when its page opens.
// With an outline, the sections are always listed beside the note instead of hidden behind lines.
export default function Article({
  className = "",
  outline = false,
  children,
}: {
  className?: string;
  outline?: boolean;
  children: ReactNode;
}) {
  const article = useRef<HTMLElement>(null);
  const { headings, activeId } = useHeadings(article, outline);

  useEffect(() => {
    article.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      {outline && <NoteOutline headings={headings} activeId={activeId} />}
      <article
        ref={article}
        tabIndex={-1}
        className={`focus:outline-none ${className}`}
        aria-label="Selected document"
      >
        {children}
      </article>
      {!outline && <TableOfContents headings={headings} activeId={activeId} />}
    </>
  );
}
