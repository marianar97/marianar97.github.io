import Link from "next/link";
import { site } from "@/lib/content";
import Navigation from "./navigation";
import styles from "./thinking-space.module.css";

// The site name and section links stay in place while the bookshelf, notes, and links change beside them.
export default function ThinkingSpaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`thinking-space ${styles.layout}`}>
      <aside
        aria-label="Site navigation"
        className="sticky top-[40px] max-[600px]:static"
      >
        <header className="mb-[52px] max-[600px]:mb-0">
          <Link
            href="/"
            className="text-[18px] leading-[1.2] tracking-[-.02em] max-[850px]:text-[17px] max-[600px]:text-[20px]"
          >
            {site.name}
          </Link>
        </header>
        <Navigation />
        {/* A note may list its sections here; see note-outline.tsx. */}
        <div id="note-outline" />
      </aside>
      <div className="min-w-0 pt-17 max-[600px]:pt-0">{children}</div>
    </div>
  );
}
