import { expect, test } from '@playwright/test';

const portfolio = 'https://portfolio.andrijasinski.eu';

test('sends old portfolio links to the same address on the portfolio', async ({ page }) => {
  await page.route(`${portfolio}/**`, (route) =>
    route.fulfill({ contentType: 'text/html', body: 'portfolio' }),
  );
  await page.goto('/japan-okinawa-2026-1001/?from=old#photo');
  await page.waitForURL(`${portfolio}/japan-okinawa-2026-1001/?from=old#photo`);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('links to the landing page and the portfolio', async ({ page }) => {
    const response = await page.goto('/japan-okinawa-2026-1001/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('link', { name: 'snaps by andri' })).toHaveAttribute('href', '/');
    await expect(page.getByRole('link', { name: 'full portfolio' })).toHaveAttribute('href', portfolio);
  });
});
