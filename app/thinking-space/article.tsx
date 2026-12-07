"use client";

import { useEffect, useRef, type ReactNode } from "react";
import TableOfContents from "./table-of-contents";

// The open note or book, with its table of contents. Focus moves to it when its page opens.
export default function Article({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const article = useRef<HTMLElement>(null);

  useEffect(() => {
    article.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <article
        ref={article}
        tabIndex={-1}
        className={`focus:outline-none ${className}`}
        aria-label="Selected document"
      >
        {children}
      </article>
      <TableOfContents article={article} />
    </>
  );
}
