import Link from "next/link";
import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import rehypeTableLists from "@/lib/rehype-table-lists";
import { safeUrl } from "@/lib/safe-url";
import styles from "./markdown-content.module.css";
import SystemDiagram from "./system-diagram";

export default function MarkdownContent({ markdown }: { markdown: string }) {
  return (
    <div className={styles.prose}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        // rehypeRaw renders the HTML written inside notes, such as <br> line breaks in table cells.
        // rehypeSlug gives each heading an id, which the table of contents links to.
        rehypePlugins={[rehypeRaw, rehypeSlug, rehypeTableLists]}
        urlTransform={safeUrl}
        components={{
          figure: ({ node, children, ...props }) => {
            const name = node?.properties.dataDiagram;
            return typeof name === "string" ? (
              <SystemDiagram name={name}>{children}</SystemDiagram>
            ) : (
              <figure {...props}>{children}</figure>
            );
          },
          a: ({ href, children }) => {
            if (!href) return children;
            if (href.startsWith("https:"))
              return (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              );
            return href.startsWith("/") ? (
              <Link href={href}>{children}</Link>
            ) : (
              <a href={href}>{children}</a>
            );
          },
          // Wide tables scroll sideways instead of overflowing the reading column on small screens.
          table: ({ children }) => (
            <div className={styles.tableScroll}>
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
