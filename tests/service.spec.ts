import { expect, test } from '@playwright/test';
import { pages } from './pages';

for (const { path, t } of pages) {
  test(`${path} tells what the client gets`, async ({ page }) => {
    await page.goto(path);
    const service = page.locator('section', { has: page.getByRole('heading', { name: t.service_title }) });
    await expect(service.locator('dt')).toHaveText([
      t.service_sports_label,
      t.service_area_label,
      t.service_photos_label,
      t.service_usage_label,
    ]);
    await expect(service.locator('dd')).toHaveText([
      t.service_sports,
      t.service_area,
      t.service_photos,
      t.service_usage,
    ]);
  });
}
