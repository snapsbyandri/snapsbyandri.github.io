import { expect, test } from '@playwright/test';
import { pages } from './pages';

for (const { locale, path, title, t } of pages) {
  test.describe(path, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
    });

    test('shows the hero and intro in the page language', async ({ page }) => {
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page).toHaveTitle(title);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${t.label} AndriJasinski`);
      await expect(page.getByText(t.label, { exact: true })).toBeVisible();
      await expect(page.getByText(t.hero_text)).toBeVisible();
      await expect(page.getByText(t.intro)).toBeVisible();
    });

    test('loads the hero photo first', async ({ page }) => {
      const photo = page.locator('.hero img');
      await expect(photo).toHaveAttribute('loading', 'eager');
      await expect(photo).toHaveAttribute('fetchpriority', 'high');
    });

    test('keeps the hero photo the same size on wide screens', async ({ page }) => {
      const photo = page.locator('.hero img');
      await page.setViewportSize({ width: 1440, height: 900 });
      const { width, height } = (await photo.boundingBox())!;
      await page.setViewportSize({ width: 2560, height: 1440 });
      expect(await photo.boundingBox()).toMatchObject({ width, height });
    });

    test('serves both fonts from the site, covering the page script', async ({ page, baseURL }) => {
      const sample = t.intro;
      const loaded = await page.evaluate(async (text) => {
        const family = (name: string) =>
          getComputedStyle(document.documentElement).getPropertyValue(name).split(',')[0];
        const faces = await Promise.all([
          document.fonts.load(`500 30px ${family('--font-serif')}`, text),
          document.fonts.load(`400 14px ${family('--font-mono')}`, text),
        ]);
        const fontUrls = performance
          .getEntriesByType('resource')
          .map(({ name }) => name)
          .filter((name) => name.includes('.woff2'));
        return { counts: faces.map((list) => list.length), fontUrls };
      }, sample);

      expect(Math.min(...loaded.counts)).toBeGreaterThan(0);
      expect(loaded.fontUrls.length).toBeGreaterThan(0);
      for (const url of loaded.fontUrls) expect(url.startsWith(baseURL!)).toBe(true);
    });
  });
}
