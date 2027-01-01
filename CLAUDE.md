# chrissutton.co.uk

Personal site. Astro builds it to static HTML and Cloudflare Pages serves it. Nothing runs on a server at request time.

## How it deploys

Pushing to GitHub triggers a Cloudflare Pages build. The project settings must be:

- Build command: `npm run build`
- Output directory: `dist`
- Node version: read from `.nvmrc`

`dist/` is build output and is not committed.

## Commands

- `npm run dev`: local server on port 4321.
- `npm run build`: static build into `dist/`.
- `npm run check`: types, including `.astro` files.
- `npm test`: Playwright tests in `tests/`, run against a fresh build. A new machine needs `npx playwright install chromium` once.

## Things to know when changing pages

- Every file in `src/pages/` becomes a page. `about.astro` is served at `/about/`.
- Colours and the font are theme tokens in `src/styles/global.css`. Epilogue is self-hosted through Fontsource.
- Images shown on a page go in `src/assets/` and use Astro's `<Image>`, which resizes them. `public/` is copied as it is.
- Astro gives files in `/_astro/` hashed names, so `public/_headers` caches them for a year. HTML keeps Cloudflare's default, which revalidates it, so a deploy shows up straight away.

## Pages

- `/`: `src/pages/index.astro`. 225 squares spell Chris Sutton, then rearrange into a new shape for each `[data-scene]` section as the page scrolls. The shapes are in `src/scripts/formations.ts`; scrolling and drawing are in `src/scripts/squares.ts`. Scenes and sections are matched by order, so adding one means adding a section, a formation and an entry in `delays`.
- `/about/`: `src/pages/about.astro`. The CV, including how Chris uses AI.
- `/working-with-me/`: `src/pages/working-with-me.astro`. A short manual for colleagues. Its icons are drawn from text rows by `src/components/PixelIcon.astro`.

The layout is `src/layouts/Layout.astro`, with the header and footer in `src/components/`. The homepage canvas sits under the header and assumes it is one line, 84px tall.
