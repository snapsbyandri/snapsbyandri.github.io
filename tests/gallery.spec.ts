import { expect, test } from '@playwright/test';
import { gallery, pages } from './pages';

test.describe('galleries', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  for (const section of gallery.sections) {
    test(`#${section.html_id} shows its photos in order, in justified rows`, async ({
      page,
    }, { project }) => {
      const mobile = project.name === 'mobile';
      const expectedRows = mobile
        ? section.mobile_rows
        : section.desktop_rows.map((row) => row.map(({ file }) => file));

      const rows = await page.locator(`#${section.html_id} .row:visible`).evaluateAll((elements) =>
        elements.map((row) => {
          const { left, right } = row.getBoundingClientRect();
          return {
            left,
            right,
            photos: [...row.querySelectorAll('img')].map((img) => {
              const box = img.getBoundingClientRect();
              return {
                width: box.width,
                file: `${img.getAttribute('src')!.match(/([pn]\d\d)\./)![1]}.jpg`,
                left: box.left,
                right: box.right,
                height: box.height,
                originalRatio: Number(img.getAttribute('width')) / Number(img.getAttribute('height')),
              };
            }),
          };
        }),
      );

      expect(rows.map(({ photos }) => photos.map(({ file }) => file))).toEqual(expectedRows);
      for (const { left, right, photos } of rows) {
        const heights = photos.map(({ height }) => height);
        // Aspects in gallery.yaml are rounded, which leaves up to 1.25 px between neighbours.
        expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1.5);
        for (const { width, height, originalRatio } of photos) {
          expect(width / height).toBeCloseTo(originalRatio, 2);
        }
        expect(photos[0].left).toBeCloseTo(left, 0);
        // The approved mobile design keeps a lone portrait photo at its flex share, not full width.
        const lonePortrait = photos.length === 1 && photos[0].originalRatio < 1;
        if (!lonePortrait) expect(photos.at(-1)!.right).toBeCloseTo(right, 0);
        photos.slice(1).forEach((photo, i) => {
          expect(photo.left - photos[i].right).toBeCloseTo(mobile ? 8 : 14, 0);
        });
      }
    });
  }

  test('downloads each gallery photo once and nothing for the hidden grouping', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (request) => {
      const isHero = request.url().includes('/p10.');
      if (request.url().match(/\/_astro\/[pn]\d\d\./) && !isHero) requested.push(request.url());
    });
    await page.reload();
    const visible = page.locator('[data-act] img:visible');
    for (const img of await visible.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
    }

    const shown = await visible.evaluateAll((list: HTMLImageElement[]) => list.map((img) => img.currentSrc));
    expect(requested.toSorted()).toEqual(shown.toSorted());
    expect(shown.every((url) => url.endsWith('.webp'))).toBe(true);
  });
});

for (const { locale, path } of pages) {
  test(`${path} photos have translated alt text, dimensions and lazy loading`, async ({ page }) => {
    await page.goto(path);
    const alts = gallery.sections.flatMap(({ desktop_rows }) =>
      desktop_rows.flat().map(({ alt }) => alt[locale]),
    );
    const images = page.locator('[data-act] img:visible');
    expect(await images.evaluateAll((list) => list.map((img) => img.getAttribute('alt')))).toEqual(alts);
    for (const img of await images.all()) {
      await expect(img).toHaveAttribute('width', /^\d+$/);
      await expect(img).toHaveAttribute('height', /^\d+$/);
      await expect(img).toHaveAttribute('loading', 'lazy');
    }
  });

  test(`${path} nav links reach the acts`, async ({ page }) => {
    await page.goto(path);
    for (const { html_id } of gallery.sections) {
      await page.locator(`header a[href="#${html_id}"]`).click();
      await expect(page.locator(`#${html_id}`)).toBeInViewport();
      await page.evaluate(() => scrollTo(0, 0));
    }
  });
}
