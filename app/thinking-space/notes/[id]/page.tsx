import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { excerpt } from "@/lib/excerpt";
import { loadNotes } from "@/lib/thinking-space-content";
import Article from "../../article";
import DocumentProperties from "../../document-properties";
import MarkdownContent from "../../markdown-content";
import { pageMetadata } from "../../metadata";
import styles from "../../thinking-space.module.css";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = async () =>
  (await loadNotes()).map(({ id }) => ({ id }));

async function loadNote(id: string) {
  const note = (await loadNotes()).find((note) => note.id === id);
  if (!note) notFound();
  return note;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const note = await loadNote((await params).id);
  return pageMetadata(
    `/thinking-space/notes/${note.id}`,
    note.title,
    note.subtitle || excerpt(note.markdown),
  );
}

export default async function NotePage({ params }: Props) {
  const note = await loadNote((await params).id);
  return (
    <section
      className="min-h-[65vh] min-w-0 max-[600px]:min-h-0"
      aria-label="Notes reader"
    >
      <div
        className={`${styles.readingColumn} min-w-0 pb-[60px] max-[600px]:pb-[40px]`}
      >
        <Link
          className="block pb-[24px] text-[13px] text-(--fg-2)"
          href="/thinking-space/notes"
        >
          ← All notes
        </Link>
        <Article className="w-full">
          <DocumentProperties properties={note.properties} />
          <MarkdownContent markdown={note.markdown} />
        </Article>
      </div>
    </section>
  );
}
