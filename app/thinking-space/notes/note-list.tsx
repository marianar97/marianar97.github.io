"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate } from "@/lib/format-date";
import type { DocumentEntry } from "@/lib/thinking-space";

export default function NoteList({
  notes,
}: {
  notes: Pick<DocumentEntry, "id" | "title" | "subtitle" | "date">[];
}) {
  const [query, setQuery] = useState("");
  const catalog = notes.filter((note) =>
    `${note.title} ${note.subtitle}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  // The search text is 16px on a small screen: iPhone Safari zooms the page when a field with smaller text is tapped.
  return (
    <div className="pb-[20px]">
      <label className="sr-only" htmlFor="note-search">
        Search titles and topics
      </label>
      <input
        className="mb-[15px] w-full rounded-none border-0 border-b border-[#eee] bg-transparent pt-[8px] pb-[12px] text-[14px] max-[600px]:text-[16px] outline-hidden transition-colors duration-150 placeholder:text-(--fg-2) focus:border-(--fg-2)"
        id="note-search"
        type="search"
        placeholder="Find a note…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <nav aria-label="Documents">
        {catalog.map((note) => (
          <Link
            key={note.id}
            className="flex items-baseline justify-between gap-[20px] border-l-2 border-transparent py-[13px] pl-[12px] transition-opacity duration-150 hover:opacity-60"
            href={`/thinking-space/notes/${note.id}`}
          >
            <span>
              <strong className="block text-[15px] leading-[1.4] font-normal">
                {note.title}
              </strong>
              <small className="mt-[5px] block text-[12px] leading-normal text-(--fg-2)">
                {note.subtitle}
              </small>
            </span>
            {note.date && (
              <time
                className="shrink-0 text-[12px] text-(--fg-2) tabular-nums"
                dateTime={note.date}
              >
                {formatDate(note.date)}
              </time>
            )}
          </Link>
        ))}
      </nav>
      {!catalog.length && (
        <p className="text-[15px] leading-[1.7] text-(--fg-2)">
          No matching notes.
        </p>
      )}
    </div>
  );
}
