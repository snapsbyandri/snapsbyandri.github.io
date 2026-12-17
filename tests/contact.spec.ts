import { expect, test } from '@playwright/test';
import { albumPages, albums, pages } from './pages';

const portfolioLabels = { et: 'kogu portfoolio', en: 'full portfolio', ru: 'всё портфолио' };

for (const { locale, path, t } of pages) {
  test(`${path} shows the contact section and footer`, async ({ page }) => {
    await page.goto(path);
    await page.locator('header a[href="#kontakt"]').click();
    const contact = page.locator('#kontakt');
    await expect(contact).toBeInViewport();
    expect(await contact.locator('h2').innerHTML()).toBe(t.contact_title_html);
    await expect(contact.getByText(t.contact_offer)).toBeVisible();
    await expect(contact.getByText(t.contact_credits)).toBeVisible();

    const albumsPath = albumPages.find((other) => other.locale === locale)!.path;
    const credited = albums.filter(({ title }) => t.contact_credits.includes(title));
    for (const { slug, title } of credited) {
      await expect(contact.getByRole('link', { name: title, exact: true })).toHaveAttribute(
        'href',
        `${albumsPath}${slug}/`,
      );
    }
    const articles = albums.flatMap(({ media }) => media);
    for (const outlet of new Set(articles.map((article) => article.outlet))) {
      const link = contact.getByRole('link', { name: `${outlet} ↗`, exact: true });
      await expect(link).toHaveAttribute('href', articles.find((article) => article.outlet === outlet)!.url);
      await expect(link).toHaveAttribute('target', '_blank');
    }

    await expect(contact.getByRole('link', { name: 'andri.jasinski@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:andri.jasinski@gmail.com',
    );
    const instagram = contact.getByRole('link', { name: '@andrijasinski' });
    await expect(instagram).toHaveAttribute('href', 'https://instagram.com/andrijasinski');
    await expect(instagram).toHaveAttribute('target', '_blank');
    await expect(instagram).toHaveAttribute('data-umami-event', 'instagram');
    await expect(contact.locator('[data-umami-event="email"]')).toHaveText('andri.jasinski@gmail.com');
    await expect(page.getByRole('link', { name: portfolioLabels[locale] })).toHaveAttribute(
      'href',
      'https://portfolio.andrijasinski.eu/tags/sports-portfolio/',
    );
  });
}
