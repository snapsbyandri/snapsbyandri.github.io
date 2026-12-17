import { expect, test } from '@playwright/test';
import { albumPages, albums, pages } from './pages';

const site = 'https://andrijasinski.eu';

function alternatesOf(versions: { locale: string; path: string }[]) {
  return [
    ...versions.map(({ locale, path }) => [locale, site + path]),
    ['x-default', site + versions[0].path],
  ];
}

for (const { locale, path, description, previewTitle, t } of pages) {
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
      expect(await content('meta[name="description"]')).toBe(description);
      expect(await content('meta[property="og:title"]')).toBe(previewTitle);
      expect(await content('meta[property="og:description"]')).toBe(t.hero_text);
      expect(await content('meta[property="og:url"]')).toBe(site + path);
      expect(await content('meta[property="og:image"]')).toBe(`${site}/og.jpg`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site + path);

      const links = await page
        .locator('link[rel="alternate"]')
        .evaluateAll((links) => links.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')]));
      expect(links).toEqual(alternatesOf([...pages]));

      const image = await request.get('/og.jpg');
      expect(image.headers()['content-type']).toContain('image/jpeg');
    });

    test('describes the photographer, the site and the service as structured data', async ({ page }) => {
      const block = await page.locator('script[type="application/ld+json"]').textContent();
      const data = JSON.parse(block!);
      expect(data['@context']).toBe('https://schema.org');
      const graph: Record<string, any>[] = data['@graph'];
      const entity = (type: string) => graph.find((item) => item['@type'] === type)!;

      const person = entity('Person');
      expect(person).toMatchObject({
        name: 'Andri Jasinski',
        jobTitle: t.label,
        sameAs: ['https://instagram.com/andrijasinski'],
      });
      expect(entity('WebSite')).toMatchObject({
        name: 'snaps by andri',
        url: `${site}/`,
        inLanguage: ['et', 'en', 'ru'],
        publisher: { '@id': person['@id'] },
      });
      const service = entity('Service');
      expect(service).toMatchObject({
        serviceType: 'Sports photography',
        provider: { '@id': person['@id'] },
      });
      expect(service.areaServed.map((area: { name: string }) => area.name)).toEqual([
        'Estonia',
        'Latvia',
        'Finland',
        'Tallinn',
        'Tartu',
        'Riga',
        'Helsinki',
      ]);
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

test('lists every page in the sitemap and links to it from robots.txt', async ({ page, request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.headers()['content-type']).toContain('xml');
  const urls = await page.evaluate((xml) => {
    const document = new DOMParser().parseFromString(xml, 'application/xml');
    if (document.querySelector('parsererror')) throw new Error('The sitemap is not valid XML');
    const sitemapNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
    return [...document.getElementsByTagNameNS(sitemapNamespace, 'url')].map((url) => ({
      loc: url.querySelector('loc')!.textContent,
      alternates: [...url.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link')].map((link) => [
        link.getAttribute('hreflang'),
        link.getAttribute('href'),
      ]),
    }));
  }, await sitemap.text());
  const everyPage = [
    [...pages],
    ...['', ...albums.map(({ slug }) => `${slug}/`)].map((inner) =>
      albumPages.map(({ locale, path }) => ({ locale, path: path + inner })),
    ),
  ];
  expect(urls).toEqual(
    everyPage.flatMap((versions) =>
      versions.map(({ path }) => ({ loc: site + path, alternates: alternatesOf(versions) })),
    ),
  );
});
