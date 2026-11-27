# marianaramirezduque.com

Personal website for Mariana Ramirez Duque. Two pages: a home page with bio
and portrait, and `/links`.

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
npm run lint    # eslint (not run in CI)
```

To preview the exported site exactly as it deploys:

```bash
npm run build && (cd out && python3 -m http.server 3000)
```
