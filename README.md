# Snaps by Andri

Landing page for sports photographer Andri Jasinski, in Estonian (`/`), English (`/en/`) and Russian (`/ru/`). Built with Astro as a static site.

## Run

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
npm run preview  # serves dist/
npm run check    # type check
npm test         # builds the site and runs browser tests
```

Before the first `npm test`, run `npx playwright install chromium`.

## Content

- `src/i18n/*.yaml`: approved copy. The files must stay identical to `handoff/i18n/`, and a test checks this.
- `src/i18n/strings.ts`: strings the approved files lack, such as page titles, button labels and the portfolio link.
- `src/data/gallery.yaml`: photo order, rows and alt text, identical to `handoff/data/gallery.yaml`.
- `src/images/`: photos, 2000 px on the long side.
- `handoff/`: the original spec and design references.

## Deploy

A push to `main` tests, builds and publishes the site to https://snapsbyandri.github.io. The repository owner has to enable this once: Settings → Pages → Source → GitHub Actions.

## Moving to andrijasinski.eu

1. Move the old portfolio to `portfolio.andrijasinski.eu` and check that it opens. The footer already links there.
2. Remove the custom domain from the old site's repository.
3. Set `site` in `astro.config.ts` to `https://andrijasinski.eu`, and the same address in `tests/languages.spec.ts`.
4. Set the custom domain in this repository: Settings → Pages → Custom domain.

Old portfolio links on `andrijasinski.eu` will return 404 after the move, because GitHub Pages can't redirect them.
