# Snaps by Andri: landing page build spec

A handoff from the design phase. The design is final. Build it as a new, separate project (not the existing Hugo site). Recommended stack: Astro with static output, its built-in i18n routing and `astro:assets` for images. The landing goes on `andrijasinski.eu`. The old Hugo portfolio moves to `portfolio.andrijasinski.eu` (see "Domains and the old site").

## What is in this folder

- `reference/`: the approved designs as static HTML. Open them in a browser. They are the visual source of truth.
  - `desktop-et.html`: master design, 1440 px.
  - `desktop-en.html`, `desktop-ru.html`: same layout, translated.
  - `mobile-et.html` (plus `-en`, `-ru`): phone layout, 390 px.
  - `lightbox-desktop-et.html`, `lightbox-mobile-et.html`: what opens when a photo is tapped.
  - The files contain design-tool tags (`<x-dc>`, `<helmet>`, a `text/x-dc` script). Ignore those tags and keep the markup and inline styles inside them.
- `images/`: all 31 photos used, JPEG, 2000 px on the long side.
- `data/gallery.yaml`: photo order per section, aspect ratios, alt text in et/en/ru, the desktop row grouping and the mobile row grouping.
- `i18n/et.yaml`, `en.yaml`, `ru.yaml`: every UI string. The copy is final. Do not rewrite it.

## Languages

- Estonian is the default language at `/`. English at `/en/`, Russian at `/ru/`.
- Use Astro i18n routing (`defaultLocale: 'et'`, `prefixDefaultLocale: false`) and load the strings from the i18n YAML files as given.
- Add `hreflang` links and a correct `lang` attribute per page.
- The design has no language switcher yet. Add a small one in the header after the nav (`et / en / ru`, same 13 px mono style, current language at full opacity, others at 0.6). Keep it out of the way.

## Design tokens

- Background `#0A0807`. Text `#F2E9DF`. Muted text `#B8ADA3`. Dim text `#8A807A`. Lines `#2B2421`. Accent red `#E0442E` (only for the roman numerals I., II., III.).
- Fonts from Google Fonts: Cormorant Garamond 500 (and 500 italic) for h1, h2, the intro sentence and the contact heading. Roboto Mono 400/500 for everything else. The Russian pages need the Cyrillic subset of both.
- Film grain: an SVG `feTurbulence` overlay over the whole page at opacity 0.07, `mix-blend-mode: screen`, `pointer-events: none`. See the reference.
- Content width: max 1360 px with 40 px side padding on desktop, 20 px on mobile.

## Page structure

1. Hero. Desktop: 900 px tall, photo `p10.jpg` on the right 52 % with `object-fit: cover`, gradient into the background on the left. Header row on top (brand "snaps by andri" left, nav right). Bottom left: small label, then the name "Andri / Jasinski" huge. Bottom right: the hero text. Mobile: photo full width, 560 px tall, name and text below it overlapping the photo's faded bottom (see `mobile-et.html`, 32 px gap between the name and the text).
2. Intro sentence, centered, Cormorant, about 46 px on desktop, 30 px on mobile.
3. Three acts, each with a thin top rule, a heading with a red italic roman numeral, a one-line caption, then the gallery:
   - `#enne` (I. Before), `#ajal` (II. Now), `#parast` (III. After). Keep these ids, the nav links point to them.
4. Contact: big heading, offer line, credits line (small, dim), email link `mailto:andri.jasinski@gmail.com`, Instagram link `https://instagram.com/andrijasinski`.
5. Footer: copyright left, domain right.

## Galleries

- Justified rows: every photo in a row has the same height, the row fills the full width, nothing is cropped. Do this with flexbox: each `img` gets `flex: <aspect> 1 0; min-width: 0; width: 100%; height: auto`. The aspect values are in `gallery.yaml`.
- Gap 14 px on desktop, 8 px on mobile.
- Desktop uses `desktop_rows`, mobile (below about 700 px) uses `mobile_rows`. Render both groupings and switch with a media query, or regroup in a component. Either is fine.
- Use `astro:assets` (`<Picture>`): generate WebP plus JPEG fallback at about 800, 1400 and 2000 px wide, serve with `srcset` and `sizes`. `loading="lazy"` for everything below the hero. Hero photo eager with `fetchpriority="high"`.

## Lightbox

- Tapping any gallery photo opens it full screen.
- Dark backdrop (`#050403`), photo centered and as large as fits, never cropped.
- Top bar: section name with the red numeral (desktop, left), counter like `01 / 11` (center on desktop, left on mobile), close button (desktop: the word from `lightbox_close` plus a round ×, mobile: round × only).
- Desktop: round arrow buttons left and right, a row of small position marks at the bottom. Keyboard: left/right arrows, Esc closes.
- Mobile: swipe left/right to move, swipe down or × to close. Bottom: section name and the hint `← {lightbox_swipe} →`.
- Navigation stays inside the current act (the 11 photos of "After" do not continue into "Before").
- Use a small library such as PhotoSwipe v5, or write it by hand if that stays under about 150 lines. Must be accessible: focus trap, `aria-modal`, close button reachable by keyboard.

## SEO and sharing

- Search title and description per language: `search_title` and `search_description` in `src/i18n/strings.ts`.
- Link preview title per language: "Andri Jasinski, spordifotograaf" / "Andri Jasinski, sports photographer" / "Andri Jasinski, спортивный фотограф". The name stays in Latin script in every language.
- Link preview description: use the hero text of that language.
- Open Graph image: `p10.jpg` cropped to 1200 × 630.

## Not decided yet (ask Andri)

- Phone number: not on the page, add only if he provides one.
- The hero text mentions the track ("rajal" / "on the track" / "на дорожке"). There are no track photos yet. Keep the copy as is unless he says otherwise.

## Domains and the old site

- The existing Hugo site (Andri's general photo portfolio) moves to `portfolio.andrijasinski.eu`. In its repo: set `baseURL` to the new address, deploy, add a DNS record for the subdomain. Andri does the DNS part.
- The new landing takes `andrijasinski.eu`.
- Old URLs must not break. On the new host, add 301 redirects from every old path to the same path on `portfolio.andrijasinski.eu`, except the landing's own routes (`/`, `/en/`, `/ru/`, assets). Before switching DNS, crawl the old site's sitemap and list the paths, so the redirect rules can be checked against them.
- Footer of the landing gets one more link to the portfolio, in each language. Short labels, for example "kogu portfoolio", "full portfolio", "всё портфолио". Ask Andri to approve the wording.

## Done means

- Old portfolio URLs redirect correctly to the subdomain.
- All three languages render at `/`, `/en/`, `/ru/` and match the references at 1440 px and 390 px.
- Lighthouse on mobile: performance 90+, accessibility 95+.
- No layout shift when images load (set `width` and `height` on every `img`).
