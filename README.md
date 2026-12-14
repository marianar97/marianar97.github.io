# marianaramirezduque.com

Personal website for Mariana Ramirez Duque: a home page with bio and portrait,
and the thinking space — a bookshelf (`/thinking-space`), notes
(`/thinking-space/notes`), links (`/thinking-space/links`), and experiments
(`/thinking-space/experimenting-with-ai`). Each entry has its own page, such as
`/thinking-space/notes/mental-models`.

## Adding an experiment

Use `content/thinking-space/experiments/time-machine.md` as a template. Give
the new file a lowercase, hyphenated name. The title, subtitle, date, and
preview description go in the frontmatter. Write the prompts below it.

In `public/experiments/`, use the same name for the standalone result
(`<id>.html`), its preview (`<id>.webp`), and a thumbnail (`<id>-thumb.webp`).
Both images use a 3:2 aspect ratio. The list shows new experiments first.

## Stack

- **Next.js 16** (App Router) with `output: "export"` — the whole site is
  prerendered to static HTML at build time; there is no server at runtime.
- **Tailwind CSS v4** for layout and spacing, plus hand-written CSS in
  `app/globals.css` for color tokens, hover states, and the two-column grid.
- **TypeScript**, strict mode.

## Working with AI

I build this site with [Claude Code](https://claude.com/claude-code). The repo
is set up so that an agent starts every session with the same instructions, and
so that its work is checked whether or not it remembers to check:

- **`AGENTS.md`** is what a coding agent reads when a session starts: the
  commands, the rules a static export puts on a page, how to add a note, a
  link, or a book, and the conventions the code follows. Next.js writes the
  last two sections itself, to point agents at the documentation that ships
  with the installed version and at its upgrade reminders.
- **Two Claude Code hooks**, set in `.claude/settings.json` with their scripts
  in `.claude/hooks/`. After each edit, the edited file is checked (ESLint for
  code, the content check and markdownlint for Markdown) and formatted with
  Prettier, and any problem is handed back to the agent. Before the agent ends
  its turn, the type check, the tests, and the content check run if code or
  content has changed.
- **`npm run check`** runs before every commit (`.husky/pre-commit`) and on
  every pull request (`.github/workflows/checks.yml`): lint, formatting, type
  check, tests, content check, and markdownlint.
- A commit written with an agent says so in a `Co-Authored-By` line.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
```

## Build

```bash
npm run build   # static export to out/
npm run format  # Prettier, on everything but Markdown
npm run check   # lint, formatting, type check, tests, content check, markdownlint
```

To preview the exported site exactly as it deploys:

```bash
npm run build && (cd out && python3 -m http.server 3000)
```
