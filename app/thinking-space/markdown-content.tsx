import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Only HTTPS and internal document links are accepted; anything else renders as plain text.
const safeUrl = (url: string) => /^(#[a-z0-9/-]+|https:\/\/\S+)$/i.test(url) ? url : null;

export default function MarkdownContent({ markdown, variant = 'annotation' }: {
  markdown: string;
  variant?: 'note' | 'annotation';
}) {
  const typography = variant === 'note'
    ? `[font-family:'Iowan_Old_Style',Georgia,serif] tracking-normal leading-[28px]
       [&_h1]:mb-[22px] [&_h1]:text-[30px] [&_h1]:leading-[1.2]
       [&_h2]:mt-[44px] [&_h2]:mb-[14px] [&_h2]:text-[23px] [&_h2]:leading-[1.35] [&_h2]:font-semibold
       [&_p]:mb-[22px]`
    : `leading-[1.75] [&_h1]:mb-[16px] [&_h1]:text-[24px] [&_h1]:leading-[1.3]
       [&_h2]:mt-[30px] [&_h2]:mb-[14px] [&_h2]:text-[20px] [&_h2]:leading-[1.5] [&_h2]:font-medium
       [&_p]:mb-[18px]`;

  return <div
    className={`${typography} w-full text-[18px] [&_h1]:font-semibold [&_h1]:tracking-[-.02em]
      [&_:is(h3,h4,h5,h6)]:mt-[28px] [&_:is(h3,h4,h5,h6)]:mb-[10px] [&_:is(h3,h4,h5,h6)]:text-[18px] [&_:is(h3,h4,h5,h6)]:leading-[1.5] [&_:is(h3,h4,h5,h6)]:font-medium
      [&_blockquote]:my-[28px] [&_blockquote]:border-l-2 [&_blockquote]:border-[#ddd] [&_blockquote]:py-[3px] [&_blockquote]:pl-[20px] [&_blockquote_p]:m-0
      [&_a]:underline [&_a]:decoration-[#ddd] [&_a]:underline-offset-[2.5px] [&_a:hover]:decoration-[var(--fg)]
      [&_:is(ul,ol)]:mt-[16px] [&_:is(ul,ol)]:mb-[25px] [&_:is(ul,ol)]:pl-[22px] [&_ul]:list-disc [&_ol]:list-decimal [&_li]:my-[8px] [&_li]:pl-[5px]
      [&_hr]:my-[34px] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-[#eee]
      [&_table]:w-full [&_table]:border-collapse [&_table]:text-[15px] [&_table]:leading-[1.6]
      [&_:is(th,td)]:border-b [&_:is(th,td)]:border-[#eee] [&_:is(th,td)]:px-[10px] [&_:is(th,td)]:py-[10px] [&_:is(th,td)]:align-top [&_th]:text-left [&_th]:font-medium
      [&_code]:bg-[#fafafa] [&_code]:px-[4px] [&_code]:py-[2px] [&_code]:font-mono [&_code]:text-[14px]
      [&>:first-child]:mt-0`}
  >
    <Markdown
      remarkPlugins={[remarkGfm]}
      urlTransform={safeUrl}
      components={{
        a: ({ href, children }) => {
          if (!href) return children;
          return href.startsWith('https:')
            ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
            : <a href={href}>{children}</a>;
        },
        // Wide tables scroll sideways instead of overflowing the reading column on small screens.
        table: ({ children }) => <div className="my-[28px] overflow-x-auto"><table>{children}</table></div>,
      }}
    >
      {markdown}
    </Markdown>
  </div>;
}
