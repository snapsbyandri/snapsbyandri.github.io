import { expect, test } from '@playwright/test';
import { placeOf } from '../src/data/place';
import { desktopRows, mobileRows } from '../src/data/rows';
import { countOf } from '../src/i18n/count';
import { albumPages, albums, pages } from './pages';

const site = 'https://andrijasinski.eu';
const photoWord = { et: 'foto', en: 'photo', ru: 'фото' };
const sportsPhotos = { et: 'spordifotod', en: 'sports photos', ru: 'спортивные фото' };

for (const { locale, path, t } of albumPages) {
  test.describe(path, () => {
    test('lists the albums, newest first', async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(`${t.albums_title}, Andri Jasinski`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(t.albums_title);
      await expect(page.locator('main .heading p')).toHaveText(countOf(t.events_count, albums.length, locale));

      const cards = page.locator('article');
      await expect(cards.locator('h2')).toHaveText(albums.map(({ number, title }) => `${number} ${title}`));
      for (const [index, { slug, date, venue, files, media }] of albums.entries()) {
        const card = cards.nth(index);
        await expect(card.locator('.album')).toHaveAttribute('href', `${path}${slug}/`);
        await expect(card).toContainText(countOf(t.photos_count, files.length, locale));
        await expect(card.locator('.place')).toContainText(`${date} · ${venue}`);
        const outlets = [...new Set(media.map(({ outlet }) => outlet))];
        await expect(card.locator('p a')).toHaveText(outlets.map((outlet) => `${outlet} ↗`));
        if (media.length > 0) {
          await expect(card.locator('p')).toContainText(`${t.media_card}: `);
          await expect(card.locator('p a').first()).toHaveAttribute('href', media[0].url);
        }
      }
    });

    for (const [index, album] of albums.entries()) {
      test(`shows ${album.slug}`, async ({ page, request }) => {
        const { slug, number, title, date, venue, files, captions, media } = album;
        await page.goto(`${path}${slug}/`);
        await expect(page).toHaveTitle(`${title}, Andri Jasinski`);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${number} ${title}`);
        const meta = page.locator('main .heading p');
        await expect(meta).toContainText(`${date} · ${venue}`);
        await expect(meta).toContainText(` · ${countOf(t.photos_count, files.length, locale)}`);
        await expect(page.getByRole('link', { name: t.back })).toHaveAttribute('href', path);

        const alts = files.map(
          (file, i) => captions[file]?.[locale] || `${title}, ${photoWord[locale]} ${i + 1}`,
        );
        const images = page.locator('[data-gallery] img:visible');
        const shown = await images.evaluateAll((list) =>
          list
            .map((img) => ({ alt: img.getAttribute('alt'), index: Number(img.closest('button')!.dataset.index) }))
            .sort((a, b) => a.index - b.index),
        );
        expect(shown).toEqual(alts.map((alt, i) => ({ alt, index: i })));

        await expect(page.getByRole('heading', { name: t.media_heading })).toHaveCount(media.length ? 1 : 0);
        for (const article of media) {
          const link = page.locator(`main a[href="${article.url}"]`);
          await expect(link).toContainText(article.title);
          await expect(link).toHaveAttribute('target', '_blank');
          await expect(link).toHaveAttribute('rel', 'noopener');
        }

        const next = albums[(index + 1) % albums.length];
        const nextLink = page.getByRole('link', { name: t.next });
        if (next === album) {
          await expect(nextLink).toHaveCount(0);
        } else {
          await expect(nextLink).toHaveAttribute('href', `${path}${next.slug}/`);
          await expect(nextLink).toContainText(next.title);
        }

        const content = (selector: string) => page.locator(selector).getAttribute('content');
        expect(await content('meta[name="description"]')).toContain(
          `${title}, ${sportsPhotos[locale]}: ${date}, ${venue}`,
        );
        expect(await content('meta[property="og:url"]')).toBe(`${site}${path}${slug}/`);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site}${path}${slug}/`);
        const cover = new URL((await content('meta[property="og:image"]'))!);
        expect(await content('meta[property="og:image:alt"]')).toBe(alts[files.indexOf(album.cover || files[0])]);
        expect((await request.get(cover.pathname)).headers()['content-type']).toContain('image/jpeg');
      });
    }

    test('switches language without leaving the album', async ({ page }) => {
      for (const inner of ['', `${albums[0].slug}/`]) {
        for (const other of albumPages) {
          await page.goto(path + inner);
          await page.locator('header .languages').getByRole('link', { name: other.locale, exact: true }).click();
          await expect(page).toHaveURL(other.path + inner);
          await expect(page.locator('html')).toHaveAttribute('lang', other.locale);
        }
      }
    });

    test('is linked from the landing page and links back', async ({ page }) => {
      const home = pages.find((other) => other.locale === locale)!;
      await page.goto(home.path);
      await page.locator('header').getByRole('link', { name: t.nav_albums, exact: true }).click();
      await expect(page).toHaveURL(path);
      await expect(page.locator('header .sections [aria-current="page"]')).toHaveText(t.nav_albums);
      await page.locator('header a[href="#kontakt"]').click();
      await expect(page.locator('#kontakt')).toBeInViewport();
      await page.locator('header').getByRole('link', { name: t.nav_home, exact: true }).click();
      await expect(page).toHaveURL(home.path);
    });

    test('fits any width without horizontal scroll', async ({ page }) => {
      for (const inner of ['', ...albums.map(({ slug }) => `${slug}/`)]) {
        await page.goto(path + inner);
        for (const width of [320, 390, 699, 700, 900, 1440, 1920]) {
          await page.setViewportSize({ width, height: 900 });
          const overflow = await page.evaluate(() => {
            const { scrollWidth, clientWidth } = document.documentElement;
            return scrollWidth - clientWidth;
          });
          expect(overflow, `${path}${inner} at ${width}px`).toBe(0);
        }
      }
    });
  });
}

test('the lightbox counts over the whole album', async ({ page }) => {
  const [{ slug, title, files }] = albums;
  const total = files.length;
  await page.goto(`/albumid/${slug}/`);
  await page.locator('[data-index="0"]:visible').click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName(`01 ${title}`);
  await expect(page.locator('#lightbox .counter')).toHaveText(`1 / ${total}`);
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#lightbox .counter')).toHaveText(`${total} / ${total}`);
});

test('names the city only when the venue does not', () => {
  expect(placeOf('Tallinna Lauluväljak', 'Tallinn')).toBe('Tallinna Lauluväljak');
  expect(placeOf('Holm park', 'Tartu')).toBe('Holm park, Tartu');
});

test.describe('rows', () => {
  const portrait = { aspect: 2 / 3 };
  const landscape = { aspect: 3 / 2 };

  test('on desktop hold 2 to 4 photos, in order, for any album', () => {
    for (let length = 2; length <= 60; length++) {
      for (const pick of [() => portrait, () => landscape, (i: number) => (i % 3 ? portrait : landscape)]) {
        const photos = Array.from({ length }, (_, i) => ({ ...pick(i), i }));
        const rows = desktopRows(photos);
        expect(rows.flat()).toEqual(photos);
        for (const row of rows) {
          expect(row.length).toBeGreaterThanOrEqual(2);
          expect(row.length).toBeLessThanOrEqual(4);
        }
      }
    }
    expect(desktopRows([portrait])).toEqual([[portrait]]);
  });

  test('on desktop aim for a summed aspect ratio of 3 to 3.7', () => {
    const photos = [landscape, portrait, portrait, portrait, portrait, landscape, portrait, portrait];
    expect(desktopRows(photos).map((row) => row.length)).toEqual([4, 4]);
  });

  test('on mobile pair portraits and keep landscapes alone', () => {
    const [a, b, c, d] = [{ ...portrait }, { ...landscape }, { ...portrait }, { ...portrait }];
    expect(mobileRows([a, b, c, d])).toEqual([[a, c], [b], [d]]);
  });
});

test('counts events with Russian plural forms', () => {
  const template = albumPages[2].t.events_count;
  expect([1, 4, 5, 11, 21, 22].map((n) => countOf(template, n, 'ru'))).toEqual([
    '1 мероприятие',
    '4 мероприятия',
    '5 мероприятий',
    '11 мероприятий',
    '21 мероприятие',
    '22 мероприятия',
  ]);
});
