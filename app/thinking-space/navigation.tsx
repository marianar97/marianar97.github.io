"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./thinking-space.module.css";

const sections = [
  { href: "/thinking-space", label: "Bookshelf" },
  { href: "/thinking-space/notes", label: "Notes" },
  { href: "/thinking-space/links", label: "Links" },
  { href: "/thinking-space/experimenting-with-ai", label: "Experiments" },
];

export default function Navigation() {
  const pathname = usePathname();
  // A book's page belongs to the bookshelf, and a note's page to the notes.
  const current =
    sections.slice(1).find((section) => pathname.startsWith(section.href)) ??
    sections[0];
  return (
    <nav className={styles.navigation} aria-label="Thinking space">
      {sections.map((section) => (
        <Link
          key={section.href}
          href={section.href}
          aria-current={section === current ? "page" : undefined}
          className="transition-colors duration-150"
        >
          {section.label}
        </Link>
      ))}
    </nav>
  );
}
