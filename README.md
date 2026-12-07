# marianaramirezduque.com

Personal website for Mariana Ramirez Duque: a home page with bio and portrait,
and the thinking space — a bookshelf (`/thinking-space`), notes
(`/thinking-space/notes`), and links (`/thinking-space/links`). Each note and
book has its own page, such as `/thinking-space/notes/mental-models`.

## Stack

- **Next.js 16** (App Router) with `output: "export"` — the whole site is
  prerendered to static HTML at build time; there is no server at runtime.
- **Tailwind CSS v4** for layout and spacing, plus hand-written CSS in
  `app/globals.css` for color tokens, hover states, and the two-column grid.
- **TypeScript**, strict mode.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
```

## Build

```bash
npm run build   # static export to out/
npm run check   # lint, type check, tests, content check, markdownlint
```

To preview the exported site exactly as it deploys:

```bash
npm run build && (cd out && python3 -m http.server 3000)
```

Every commit and every pull request runs `npm run check`. `AGENTS.md` explains how to add a note, a
link, or a book, and the conventions the code follows.
