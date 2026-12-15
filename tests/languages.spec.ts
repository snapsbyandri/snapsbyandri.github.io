import { expect, test } from '@playwright/test';
import { pages } from './pages';

const site = 'https://snapsbyandri.github.io';

for (const { locale, path, title, t } of pages) {
  test.describe(path, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
    });

    test('switches to every language', async ({ page }) => {
      const switcher = page.locator('header .languages');
      await expect(switcher.locator('[aria-current]')).toHaveText(locale);
      await expect(switcher.locator('[aria-current]')).toHaveCSS('opacity', '1');
      for (const other of pages) {
        await switcher.getByRole('link', { name: other.locale, exact: true }).click();
        await expect(page).toHaveURL(other.path);
        await expect(page).toHaveTitle(other.title);
        await page.goto(path);
      }
    });

    test('tells search engines and social networks about the page', async ({ page, request }) => {
      const content = (selector: string) => page.locator(selector).getAttribute('content');
      expect(await content('meta[name="description"]')).toBe(t.hero_text);
      expect(await content('meta[property="og:title"]')).toBe(title);
      expect(await content('meta[property="og:description"]')).toBe(t.hero_text);
      expect(await content('meta[property="og:url"]')).toBe(site + path);
      expect(await content('meta[property="og:image"]')).toBe(`${site}/og.jpg`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site + path);

      const alternates = await page
        .locator('link[rel="alternate"]')
        .evaluateAll((links) => links.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')]));
      expect(alternates).toEqual([
        ...pages.map((other) => [other.locale, site + other.path]),
        ['x-default', `${site}/`],
      ]);

      const image = await request.get('/og.jpg');
      expect(image.headers()['content-type']).toContain('image/jpeg');
    });

    test('fits any width without horizontal scroll or header overlap', async ({ page }) => {
      for (const width of [320, 390, 560, 699, 700, 900, 1200, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const layout = await page.evaluate(() => {
          const boxes = [...document.querySelectorAll('header > *')].map((e) => e.getBoundingClientRect());
          const overlaps = boxes.some((a, i) =>
            boxes
              .slice(i + 1)
              .some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom),
          );
          const { scrollWidth, clientWidth } = document.documentElement;
          return { overlaps, overflow: scrollWidth - clientWidth };
        });
        expect(layout, `at ${width}px`).toEqual({ overlaps: false, overflow: 0 });
      }
    });
  });
}
