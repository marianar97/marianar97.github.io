// What Thinking Space books, notes, and links are made of. All of them are written in content/thinking-space/.
import type { Motif } from "./thinking-space-shelf";

// A book as it stands on the shelf, built from its file by shelfBook in thinking-space-shelf.ts.
export interface Book {
  id: string;
  title: string;
  author: string;
  color: string;
  foil: string;
  lean: number;
  thought: string;
  motif: Motif;
  number: number;
  cover: {
    src: string;
    width: number;
    height: number;
    source: string;
    isbn: string;
  };
}
export interface DocumentEntry {
  id: string;
  type: "book" | "note";
  title: string;
  subtitle: string;
  markdown: string;
  // Written as YYYY-MM-DD. Notes show it in their list.
  date?: string;
  properties: DocumentProperty[];
}
export type PropertyScalar = string | number | boolean;
export interface DocumentProperty {
  name: string;
  value: PropertyScalar | PropertyScalar[];
}
export interface LinkItem {
  title: string;
  date: string;
  href: string;
  tags: string[];
}
