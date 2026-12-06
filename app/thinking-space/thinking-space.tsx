'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { site } from '@/lib/content';
import { books, type DocumentEntry, type LinkItem } from '@/lib/thinking-space';
import Book, { bookStyle } from './book';
import BookPreview from './book-preview';
import DocumentProperties, { formatDate } from './document-properties';
import MarkdownContent from './markdown-content';
import TableOfContents from './table-of-contents';
import bookEffects from './book.module.css';
import styles from './thinking-space.module.css';

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}
const getHash = () => window.location.hash.slice(1) || 'shelf';
const serverHash = () => 'shelf';

export default function ThinkingSpace({ entries, links }: { entries: DocumentEntry[]; links: LinkItem[] }) {
  const hash = useSyncExternalStore(subscribeToHash, getHash, serverHash);
  const [kind, id] = hash.split('/');
  const [query, setQuery] = useState('');
  const article = useRef<HTMLElement>(null);
  const selected = entries.find(entry => entry.type === kind && entry.id === id);
  const book = kind === 'book' ? books.find(book => book.id === id) : undefined;
  const section = kind === 'links' ? 'links' : ['notes', 'note'].includes(kind) ? 'notes' : 'shelf';
  const showReader = ['book', 'note', 'notes', 'books'].includes(kind);
  const catalogType = ['book', 'books'].includes(kind) ? 'book' : 'note';
  const catalog = entries.filter(entry => entry.type === catalogType && `${entry.title} ${entry.subtitle}`.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    if (selected) article.current?.focus({ preventScroll: true });
  }, [selected]);

  return <div className={`thinking-space ${styles.layout}`}>
    <aside aria-label="Site navigation" className="sticky top-[40px] max-[600px]:static">
      <header className="mb-[52px] max-[600px]:mb-0">
        <Link href="/" className="text-[18px] leading-[1.2] tracking-[-.02em] max-[850px]:text-[17px] max-[600px]:text-[20px]">{site.name}</Link>
      </header>
      <nav className={styles.navigation} aria-label="Thinking space">
        {(['shelf', 'notes', 'links'] as const).map(key => <a key={key} href={`#${key}`} aria-current={section === key ? 'page' : undefined} onClick={() => setQuery('')}
          className="transition-colors duration-150">
          {{ shelf: 'Bookshelf', notes: 'Notes', links: 'Links' }[key]}
        </a>)}
      </nav>
    </aside>
    <div className="min-w-0 pt-17 max-[600px]:pt-0">

      {/* bookshelf section */}
      {!showReader && section === 'shelf' && <section className={bookEffects.shelf} aria-label="Bookshelf">
        {books.map(book => <a className={`${bookEffects.shelfLink} relative w-full max-w-[190px] justify-self-center`} key={book.id} href={`#book/${book.id}`} aria-label={`Read notes: ${book.title}`} title={`${book.title} — ${book.author}`}>
          <span className={bookEffects.object} aria-hidden="true">
            <span className={`${bookEffects.volume} ${bookEffects.shelfVolume}`} style={bookStyle(book)}><Book book={book} /></span>
          </span>
          <span className={bookEffects.shelfCaption}>
            {book.title}<br /><small className="text-[11px] text-(--fg-2)">{book.author}</small>
          </span>
        </a>)}
      </section>
      }

      {/* book section */}
      {book && selected && <section className="min-w-0" aria-label="Book and reading notes">
        <article ref={article} tabIndex={-1} className="focus:outline-none" aria-label="Selected document">
          <div className={styles.bookHeader}>
            <BookPreview key={book.id} book={book} />
            <div className="min-w-0 pt-[14px] max-[600px]:pt-[22px]">
              <h1 className="mb-[14px] text-[27px] leading-tight font-semibold tracking-tight max-[850px]:text-[23px]">{selected.title}</h1>
              {selected.subtitle && <p className="mb-[32px] max-w-[470px] text-[14px] leading-[1.7] text-(--fg-2)">{selected.subtitle}</p>}
              <DocumentProperties properties={selected.properties.some(property => property.name === 'author') ? selected.properties : [{ name: 'author', value: book.author }, ...selected.properties]} />
            </div>
          </div>
          <div className={`${styles.readingColumn} mt-8 border-t border-[#eee] pt-[38px] pb-[60px] max-[600px]:mt-[28px] max-[600px]:pt-[28px]`}>
            <MarkdownContent markdown={selected.markdown} />
          </div>
        </article>
        <TableOfContents article={article} path={`book/${book.id}`} />
      </section>}

      {/* notes section */}
      {showReader && !book && <section className="min-h-[65vh] min-w-0 max-[600px]:min-h-0" aria-label="Notes reader">
        {!selected && <div className="pb-[20px]">
          <label className="sr-only" htmlFor="note-search">Search titles and topics</label>
          <input className="mb-[15px] w-full rounded-none border-0 border-b border-[#eee] bg-transparent pt-[8px] pb-[12px] text-[14px] outline-hidden transition-colors duration-150 placeholder:text-(--fg-2) focus:border-(--fg-2)" id="note-search" type="search" placeholder={catalogType === 'book' ? 'Find a book…' : 'Find a note…'} value={query} onChange={e => setQuery(e.target.value)} />
          <nav aria-label="Documents">{catalog.map(entry => <a key={entry.id} className="flex items-baseline justify-between gap-[20px] border-l-2 border-transparent py-[13px] pl-[12px] transition-opacity duration-150 hover:opacity-60" href={`#${entry.type}/${entry.id}`}>
            <span><strong className="block text-[15px] leading-[1.4] font-normal">{entry.title}</strong><small className="mt-[5px] block text-[12px] leading-normal text-(--fg-2)">{entry.subtitle}</small></span>
            {entry.date && <time className="shrink-0 text-[12px] text-(--fg-2) tabular-nums" dateTime={entry.date}>{formatDate(entry.date)}</time>}
          </a>)}</nav>
          {!catalog.length && <p className="text-[15px] leading-[1.7] text-(--fg-2)">No matching notes.</p>}
          {id && <p role="status" className="mt-[20px] text-[15px] leading-[1.7] text-(--fg-2)">This note could not be found. Choose one from the list.</p>}
        </div>}
        {selected && <div className={`${styles.readingColumn} min-w-0 pb-[60px] max-[600px]:pb-[40px]`}>
          <a className="block pb-[24px] text-[13px] text-(--fg-2)" href={catalogType === 'book' ? '#books' : '#notes'}>← All {catalogType === 'book' ? 'books' : 'notes'}</a>
          <article ref={article} className="w-full focus:outline-none" tabIndex={-1} aria-label="Selected document">
            <DocumentProperties properties={selected.properties} />
            <MarkdownContent markdown={selected.markdown} />
          </article>
          {selected.type === 'note' && <TableOfContents article={article} path={`note/${selected.id}`} />}
        </div>}
      </section>}

      {/* links section */}
      {section === 'links' && <section className="max-w-[680px]" aria-label="Saved links">
        {links.map(link => <a key={link.href} className="flex items-center justify-between gap-[20px] border-b border-[#eee] py-[21px] transition-opacity duration-150 first:pt-[5px] hover:opacity-60" href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${link.title} — opens in a new tab`}>
          <span><strong className="mb-[5px] block text-[16px] leading-normal font-normal">{link.title}</strong><small className="text-[12px] text-(--fg-2)">{new URL(link.href).hostname}</small></span><span aria-hidden="true">↗</span>
        </a>)}
      </section>}
    </div>
  </div>;
}
