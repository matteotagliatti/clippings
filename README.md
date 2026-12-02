# Clippings

View and export your e-reader highlights, and send them to Notion or Hardcover.
Supports **KoboReader.sqlite** (Kobo) and **My Clippings.txt** (Kindle, KOReader).
Files are parsed in the browser; the parsed library is kept in `localStorage`.

Built with Vite, React, TanStack Start / Router / Query / Store, Tailwind v4 and shadcn/ui.

## Develop

```sh
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production server on :3000
npm run typecheck
npm run lint
```

### Deploy

The [Nitro](https://nitro.build) Vite plugin turns the build into a
deployable server. On Vercel it auto-detects the platform and emits
`.vercel/output`: import the repo, leave the framework preset on **Other**,
and keep the default build command (`npm run build`). No `vercel.json` needed.

### Optional environment

Notion requests go through a TanStack Start server function (Notion's API blocks
browser CORS). You can preconfigure credentials on the server so users don't
have to paste them:

```sh
NOTION_API_KEY=ntn_...
NOTION_PAGE_ID=1234567890abcdef1234567890abcdef
```

## Structure

- `src/routes/_app.tsx`: gate. Shows the full-screen upload until a file is loaded, then the top bar and the library.
- `src/routes/_app/index.tsx`: library grid (search, sort and author filter live in the URL).
- `src/routes/_app/books.$bookId.tsx`: a book's highlights, with download / send actions.
- `src/lib/`: parsers (`parse-clippings.ts`, `parse-kobo.ts`), library store, export, Hardcover client.
- `src/server/`: server functions proxying Notion and Hardcover.

Based on [Hylit](https://github.com/TaylanTatli/Hylit) (AGPL-3.0).
