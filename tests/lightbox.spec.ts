import { expect, test, type Page } from '@playwright/test';
import { pages } from './pages';

const photo = (page: Page, act: string, position: number) =>
  page.locator(`#${act} [data-index="${position - 1}"]:visible`);
const counter = (page: Page) => page.locator('#lightbox .counter');

async function swipe(page: Page, from: [number, number], to: [number, number]) {
  const client = await page.context().newCDPSession(page);
  const point = ([x, y]: [number, number]) => [{ x, y }];
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(from) });
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(to) });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('counts each photo of the act once and wraps inside the act', async ({ page }) => {
  for (const [act, total] of [['enne', '07'], ['ajal', '12'], ['parast', '11']]) {
    await photo(page, act, 1).click();
    await expect(counter(page)).toHaveText(`01 / ${total}`);
    await page.keyboard.press('ArrowLeft');
    await expect(counter(page)).toHaveText(`${total} / ${total}`);
    await page.keyboard.press('ArrowRight');
    await expect(counter(page)).toHaveText(`01 / ${total}`);
    await page.keyboard.press('Escape');
  }
});

test('shows the tapped photo whole, with its alt text', async ({ page }) => {
  for (let position = 1; position <= 11; position++) {
    const thumbnail = photo(page, 'parast', position);
    const alt = await thumbnail.locator('img').getAttribute('alt');
    await thumbnail.click();

    const image = page.locator('#lightbox .stage img');
    await expect(image).toHaveAttribute('alt', alt!);
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    const box = (await image.boundingBox())!;
    const viewport = page.viewportSize()!;
    const ratio = await image.evaluate((img) => Number(img.getAttribute('width')) / Number(img.getAttribute('height')));
    expect(box.width / box.height).toBeCloseTo(ratio, 1);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 0.5);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    await page.keyboard.press('Escape');
  }
});

test('works from the keyboard, keeps focus inside and returns it', async ({ page }) => {
  const thumbnail = photo(page, 'ajal', 3);
  await thumbnail.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('II. Võitlus');
  await expect(dialog).toHaveAttribute('aria-modal', 'true');

  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    const escaped = await page.evaluate(() => {
      const active = document.activeElement;
      return active !== document.body && !active?.closest('#lightbox');
    });
    expect(escaped).toBe(false);
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(thumbnail).toBeFocused();
});

test('does not scroll the page behind', async ({ page }) => {
  await photo(page, 'ajal', 1).click();
  const before = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => scrollY)).toBe(before);
});

test.describe('desktop', () => {
  test.beforeEach(({}, { project }) => test.skip(project.name !== 'desktop'));

  test('moves with the arrow buttons and closes with the button', async ({ page }) => {
    await photo(page, 'parast', 1).click();
    await expect(page.locator('#lightbox .marks span')).toHaveCount(11);
    await page.getByRole('button', { name: 'järgmine foto' }).click();
    await expect(counter(page)).toHaveText('02 / 11');
    await expect(page.locator('#lightbox .marks span').nth(1)).toHaveClass('current');
    await page.getByRole('button', { name: 'eelmine foto' }).click();
    await expect(counter(page)).toHaveText('01 / 11');
    await page.getByRole('button', { name: 'sulge' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});

test.describe('mobile', () => {
  test.beforeEach(({}, { project }) => test.skip(project.name !== 'mobile'));

  test('moves on horizontal swipes and closes on a swipe down', async ({ page }) => {
    await photo(page, 'parast', 1).tap();
    await swipe(page, [300, 400], [100, 420]);
    await expect(counter(page)).toHaveText('02 / 11');
    await swipe(page, [100, 400], [300, 380]);
    await expect(counter(page)).toHaveText('01 / 11');
    await swipe(page, [200, 400], [200, 300]);
    await expect(page.getByRole('dialog')).toBeVisible();
    await swipe(page, [200, 300], [210, 500]);
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});

for (const { path, t } of pages) {
  test(`${path} labels the lightbox in the page language`, async ({ page }, { project }) => {
    await page.goto(path);
    await photo(page, 'parast', 1).click();
    await expect(page.getByRole('dialog')).toHaveAccessibleName(`III. ${t.after_title}`);
    await expect(page.getByRole('button', { name: t.lightbox_close })).toBeVisible();
    const hint = page.getByText(`← ${t.lightbox_swipe} →`);
    if (project.name === 'mobile') await expect(hint).toBeVisible();
    else await expect(hint).toBeHidden();
  });
}
