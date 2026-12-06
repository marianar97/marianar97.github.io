import Markdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import rehypeTableLists from '@/lib/rehype-table-lists';
import styles from './markdown-content.module.css';

// Only HTTPS and internal document links are accepted; anything else renders as plain text.
const safeUrl = (url: string) => /^(#[a-z0-9/-]+|https:\/\/\S+)$/i.test(url) ? url : null;

export default function MarkdownContent({ markdown, variant = 'annotation' }: {
  markdown: string;
  variant?: 'note' | 'annotation';
}) {
  return <div className={variant === 'note' ? `${styles.prose} ${styles.note}` : styles.prose}>
    <Markdown
      remarkPlugins={[remarkGfm]}
      // rehypeRaw renders the HTML written inside notes, such as <br> line breaks in table cells.
      // rehypeSlug gives each heading an id, which the table of contents links to.
      rehypePlugins={[rehypeRaw, rehypeSlug, rehypeTableLists]}
      urlTransform={safeUrl}
      components={{
        a: ({ href, children }) => {
          if (!href) return children;
          return href.startsWith('https:')
            ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
            : <a href={href}>{children}</a>;
        },
        // Wide tables scroll sideways instead of overflowing the reading column on small screens.
        table: ({ children }) => <div className={styles.tableScroll}><table>{children}</table></div>,
      }}
    >
      {markdown}
    </Markdown>
  </div>;
}
