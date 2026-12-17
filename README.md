# Snaps by Andri

Landing page and event albums for sports photographer Andri Jasinski, in Estonian (`/`), English (`/en/`) and Russian (`/ru/`). Built with Astro as a static site.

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

- `src/i18n/*.yaml`: the page copy in each language. The `*.albums.yaml` files hold the copy of the album pages.
- `src/i18n/strings.ts`: strings outside the page copy, such as search titles and descriptions, button labels and the portfolio link.
- `src/data/gallery.yaml`: photo order, rows and alt text.
- `src/images/`: photos, 2000 px on the long side.
- `src/content/albums/`: one folder per album. [HOW-TO-ADD-ALBUM.md](HOW-TO-ADD-ALBUM.md) explains how to add one.

## Analytics

[Umami Cloud](https://cloud.umami.is) counts visits and clicks on the email (`email`) and Instagram (`instagram`) links, without cookies. The script is in `src/layouts/Layout.astro` and counts only on andrijasinski.eu, so local runs are left out.

## Deploy

A push to `main` tests, builds and publishes the site to https://andrijasinski.eu. The repository owner has to enable this once: Settings → Pages → Source → GitHub Actions.

The old portfolio used to live on this domain. `src/pages/404.astro` sends every unknown address to the same path on https://portfolio.andrijasinski.eu, so old links keep working.
