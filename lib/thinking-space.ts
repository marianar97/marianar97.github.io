// Shelf visuals for Thinking Space books. Writing lives in content/thinking-space/.
export interface Book {
 id: string; title: string; author: string; color: string; foil: string;
 lean: number; thought: string; motif: string; number: number;
 cover?: { src: string; width: number; height: number; source: string; isbn: string };
}
export interface DocumentEntry {
 id: string; type: "book" | "note"; title: string; subtitle: string; markdown: string;
 // Written as YYYY-MM-DD. Notes show it in their list.
 date?: string;
 properties: DocumentProperty[];
}
export type PropertyScalar = string | number | boolean;
export interface DocumentProperty { name: string; value: PropertyScalar | PropertyScalar[] }
export interface LinkItem { title: string; date: string; href: string; tags: string[] }
export const books: Book[] = [
  {
    "id": "beginning-of-infinity",
    "cover": {
      "src": "/thinking-space/covers/beginning-of-infinity.jpg",
      "width": 290,
      "height": 450,
      "source": "https://www.penguinrandomhouse.com/books/293575/the-beginning-of-infinity-by-david-deutsch/",
      "isbn": "9780143121350"
    },
    "title": "The Beginning of Infinity",
    "author": "David Deutsch",
    "color": "#111414",
    "foil": "#eeeae2",
    "lean": 0.6,
    "thought": "A better question can open a much bigger door.",
    "motif": "<path d=\"M7 87h18V70h18V53h18V36h18V19h16M7 97h28V80h18V63h18V46h18V29h6\"/>",
    "number": 1
  },
  {
    "id": "infinity-machine",
    "cover": {
      "src": "/thinking-space/covers/infinity-machine.jpg",
      "width": 298,
      "height": 450,
      "source": "https://www.penguinrandomhouse.com/books/752231/the-infinity-machine-by-sebastian-mallaby/",
      "isbn": "9780593831847"
    },
    "title": "The Infinity Machine",
    "author": "Sebastian Mallaby",
    "color": "#18234d",
    "foil": "#f3eee4",
    "lean": -0.5,
    "thought": "Demis Hassabis, DeepMind, and the Quest for Superintelligence",
    "motif": "<path d=\"M50 50C35 22 10 22 10 50s25 28 40 0 40-28 40 0-25 28-40 0Z\"/>",
    "number": 2
  },
  {
    "id": "seeking-wisdom",
    "cover": {
      "src": "/thinking-space/covers/seeking-wisdom.jpg",
      "width": 280,
      "height": 450,
      "source": "https://openlibrary.org/works/OL9288328W",
      "isbn": "9781578644285"
    },
    "title": "Seeking Wisdom",
    "author": "Peter Bevelin",
    "color": "#0b0b0b",
    "foil": "#f0efe9",
    "lean": 0.4,
    "thought": "From Darwin to Munger",
    "motif": "<path d=\"M20 20h60v60H20zM40 20v60M60 20v60M20 40h60M20 60h60\"/>",
    "number": 3
  },
  {
    "id": "greek-lessons",
    "cover": {
      "src": "/thinking-space/covers/greek-lessons.jpg",
      "width": 298,
      "height": 450,
      "source": "https://www.penguinrandomhouse.com/books/717358/greek-lessons-by-han-kang/",
      "isbn": "9780593595275"
    },
    "title": "Greek Lessons",
    "author": "Han Kang",
    "color": "#f3f3f1",
    "foil": "#0b6f78",
    "lean": -0.7,
    "thought": "Where words fall away, a language is still learned.",
    "motif": "<path d=\"M66 36C60 56 52 64 42 64c-8 0-12-6-12-14s5-14 12-14c10 0 16 10 24 28M74 64h2M82 64h2M90 64h1\"/>",
    "number": 4
  }
];
