import { expect, test } from '@playwright/test';
import { pages } from './pages';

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
    await expect(contact.getByRole('link', { name: 'andri.jasinski@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:andri.jasinski@gmail.com',
    );
    const instagram = contact.getByRole('link', { name: '@andrijasinski' });
    await expect(instagram).toHaveAttribute('href', 'https://instagram.com/andrijasinski');
    await expect(instagram).toHaveAttribute('target', '_blank');
    await expect(page.getByRole('link', { name: portfolioLabels[locale] })).toHaveAttribute(
      'href',
      'https://portfolio.andrijasinski.eu/tags/sports-portfolio/',
    );
  });
}
