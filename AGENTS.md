# Working in this repo

Personal site of Mariana Ramirez Duque, live at https://marianaramirezduque.com: a home page (bio and
portrait) and the thinking space (a bookshelf, notes, and links).

## Commands

```bash
npm run dev             # http://localhost:3000
npm run format          # prettier --write: formats the code, and leaves Markdown alone
npm run check           # everything below except the build; about five seconds
npm run lint            # eslint
npm run check:format    # prettier --check
npm run typecheck       # regenerates route types, then tsc --noEmit
npm test                # node --test tests/
npm run check:content   # reads every note, book, and link the way the build does
npm run lint:md         # markdownlint, with the short rule list in .markdownlint-cli2.jsonc
npm run build           # static export to out/
```

Node 26 (`.nvmrc`). The tests import `.ts` files directly, which older Node versions cannot do.

## How the site is built

- Next.js App Router with `output: "export"`: every page is written to HTML at build time and there is
  no server. A dynamic route needs `generateStaticParams` and `dynamicParams = false`; a generated file
  such as `app/sitemap.ts` needs `dynamic = "force-static"`; images are `unoptimized`.
- `lib/thinking-space-content.ts` reads the Markdown files with `node:fs`, so only server components may
  import it. `lib/thinking-space.ts` (types) and `lib/thinking-space-shelf.ts` are safe anywhere.
- Every thinking-space page gets its title, description, canonical address, and preview picture from
  `pageMetadata(path, title, description)` in `app/thinking-space/metadata.ts`. A new page should use it
  and be added to `app/sitemap.ts`.

| Address | Page |
| --- | --- |
| `/` | home |
| `/thinking-space` | bookshelf |
| `/thinking-space/books/<id>` | a book |
| `/thinking-space/notes`, `/thinking-space/notes/<id>` | notes list, a note |
| `/thinking-space/links` | links |

Only two things live after a `#`: a heading inside a note or book (`…/mental-models#urgent-vs-important`)
and the tag chosen on the links page (`/thinking-space/links#ai`).

## Adding content

Content is Markdown in `content/`. A file's name is its address, so use lowercase words joined by
hyphens. A missing or mistyped property stops the build with a message naming the file.

### A note — `content/thinking-space/notes/<id>.md`

```yaml
---
title: Mental Models
date: 2026-11-27       # YYYY-MM-DD; shown in the notes list
subtitle: One line     # optional; shown in the list and used as the page's description
---
# Mental Models
```

- The writing starts with its own `# Title`.
- Without a `subtitle`, the page's description is the first paragraph.
- `##` and `###` headings make up the table of contents.
- Any other property is shown above the note: a list as chips, a `YYYY-MM-DD` value as a date, an
  `https://` value as a link.

### A link — `content/thinking-space/links/<id>.md`

```yaml
---
title: LangChain blog
date: Nov 2026                      # required, not shown yet
href: https://www.langchain.com/blog
tags: [AI, Engineering]             # the Filter menu is built from these
---
```

Reuse the tags already in use (AI, Engineering, Essays, Philosophy) before adding one.

### A book — `content/thinking-space/books/<id>.md` and `public/thinking-space/covers/<id>.jpg`

```yaml
---
title: Greek Lessons
author: Han Kang                    # one author, as text
genres: [Literary Fiction]          # any other property is shown on the book's page
shelf-order: 4                      # place on the shelf and number on the spine; no two books share one
shelf-color: "#f3f3f1"              # cover color, in quotes
shelf-foil: "#0b6f78"               # color of the print on the cover, in quotes
shelf-lean: -0.7                    # degrees
shelf-thought: Where words fall away, a language is still learned.
shelf-motif: alpha                  # back-cover drawing: steps, infinity, grid, or alpha
shelf-cover-width: 298              # size of the cover picture in pixels
shelf-cover-height: 450
shelf-cover-source: https://…       # where the cover picture came from
shelf-cover-isbn: "9780593595275"   # in quotes
---
```

The `shelf-` properties are not shown on the page. A new back-cover drawing is added to `motifs` in
`lib/thinking-space-shelf.ts`.

### Markdown in notes and books

- GitHub-flavored Markdown, and HTML written in a note is rendered.
- A list inside a table cell is written as `- one<br>- two`.
- Links may be `https://…` (opens in a new tab), `#heading`, or a path on this site such as
  `/thinking-space/…`. Any other link is rendered as plain text.

### Elsewhere

- `content/bio.md` is the home page text. Bold marks a muted label, as in `**Currently reading**: …`.
- `node scripts/sync-portrait-playlist.mjs` refreshes the portrait's playlist in
  `lib/portrait-playlist.json`.

## Code conventions

- Prettier formats the code with its default settings, and `npm run format` applies them, so there is
  no style to match by hand. A long Tailwind class list stays on one line. Thinking-space files use
  Tailwind arbitrary values (`text-[14px]`).
- Colors come from `--fg`, `--fg-2`, `--fg-3`, and `--bg` in `app/globals.css`; hairlines are `#eee`.
- Small screens are `max-[600px]:`; the narrower two-column layout is `max-[850px]:`.
- Comments are short, in plain words, and say why.
- A pure function in `lib/` gets a test in `tests/<name>.test.mjs`.

## Checks that run by themselves

Every commit runs `npm run check` first, through the husky hook in `.husky/pre-commit`. The Checks
workflow runs the same command on every pull request. `git commit --no-verify` skips the hook once.

`.claude/settings.json` also gives Claude Code two hooks, whose scripts are in `.claude/hooks/`:

- After a file is edited: ESLint (with its automatic fixes) on a code file, then Prettier on any file
  it formats; the content check and markdownlint on a Markdown file. A problem is handed back to be
  fixed.
- Before a turn ends: the type check, the tests, and the content check, if code or content has changed
  since they last passed.

markdownlint only looks for mistakes: a skipped heading level, a `#heading` link that points nowhere,
an empty link, a picture without a description, a table row with the wrong number of cells. It does
not format, and `.prettierignore` keeps Prettier away from Markdown, so writing brought in from
Obsidian is left as it is.

## Shipping a change

1. Branch from `main`, named for the area and the change, such as `notes/list-dates`.
2. Run `npm run check` and the build, and look at the change in a browser, at phone width too.
3. Open a pull request. It runs the Checks workflow (`npm run check`) and a Cloudflare preview.
4. Merging to `main` deploys the site.

A commit's subject is one sentence saying what changes, such as "Show each note's date in the notes list".

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
