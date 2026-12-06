import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { books } from '@/lib/thinking-space';
import { loadBooks } from '@/lib/thinking-space-content';
import Article from '../../article';
import BookPreview from '../../book-preview';
import DocumentProperties from '../../document-properties';
import MarkdownContent from '../../markdown-content';
import { pageMetadata } from '../../metadata';
import styles from '../../thinking-space.module.css';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => books.map(({ id }) => ({ id }));

async function loadBook(id: string) {
  const book = books.find(book => book.id === id);
  const entry = (await loadBooks()).find(entry => entry.id === id);
  if (!book || !entry) notFound();
  return { book, entry };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { book, entry } = await loadBook((await params).id);
  return pageMetadata(entry.title, entry.subtitle || `Reading notes on ${entry.title} by ${book.author}.`);
}

export default async function BookPage({ params }: Props) {
  const { book, entry } = await loadBook((await params).id);
  const properties = entry.properties.some(property => property.name === 'author') ? entry.properties : [{ name: 'author', value: book.author }, ...entry.properties];
  return <section className="min-w-0" aria-label="Book and reading notes">
    <Article>
      <div className={styles.bookHeader}>
        <BookPreview book={book} />
        <div className="min-w-0 pt-[14px] max-[600px]:pt-[22px]">
          <h1 className="mb-[14px] text-[27px] leading-tight font-semibold tracking-tight max-[850px]:text-[23px]">{entry.title}</h1>
          {entry.subtitle && <p className="mb-[32px] max-w-[470px] text-[14px] leading-[1.7] text-(--fg-2)">{entry.subtitle}</p>}
          <DocumentProperties properties={properties} />
        </div>
      </div>
      <div className={`${styles.readingColumn} mt-8 border-t border-[#eee] pt-[38px] pb-[60px] max-[600px]:mt-[28px] max-[600px]:pt-[28px]`}>
        <MarkdownContent markdown={entry.markdown} />
      </div>
    </Article>
  </section>;
}
