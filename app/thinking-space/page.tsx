import type { Metadata } from "next";
import Link from "next/link";
import { loadBooks } from "@/lib/thinking-space-content";
import Book, { bookStyle } from "./book";
import { pageMetadata } from "./metadata";
import bookEffects from "./book.module.css";

export const metadata: Metadata = pageMetadata(
  "/thinking-space",
  "Thinking space",
  "Books, notes, links, and experiments with AI.",
);

export default async function BookshelfPage() {
  const books = (await loadBooks()).map(({ book }) => book);
  return (
    <section className={bookEffects.shelf} aria-label="Bookshelf">
      {books.map((book) => (
        <Link
          className={`${bookEffects.shelfLink} relative w-full max-w-[190px] justify-self-center`}
          key={book.id}
          href={`/thinking-space/books/${book.id}`}
          aria-label={`Read notes: ${book.title}`}
          title={`${book.title} — ${book.author}`}
        >
          <span className={bookEffects.object} aria-hidden="true">
            <span
              className={`${bookEffects.volume} ${bookEffects.shelfVolume}`}
              style={bookStyle(book)}
            >
              <Book book={book} />
            </span>
          </span>
          <span className={bookEffects.shelfCaption}>
            {book.title}
            <br />
            <small className="text-[11px] text-(--fg-2)">{book.author}</small>
          </span>
        </Link>
      ))}
    </section>
  );
}
