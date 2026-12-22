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

- `/`: `src/pages/index.astro`. Squares that spell Chris Sutton, an introduction and a "Make a mess" / "Refactor" button. The animation is `src/scripts/squares.ts`.
- `/about/`: `src/pages/about.astro`. The CV.

The layout is `src/layouts/Layout.astro`, with the header and footer in `src/components/`.
