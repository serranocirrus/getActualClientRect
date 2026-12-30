import { expect, test } from '@playwright/test';

const trialName = 'transforms-preserve-3d-complicated';

test('scroll position is kept when a transform extends the scrollable area', async ({ page }) => {
  await page.setViewportSize({ width: 500, height: 300 });
  await page.goto(`http://localhost:4173/?hideUI&trialNames=${trialName}`);

  const matcher = page.locator('.matcher', { hasText: trialName });
  await expect(matcher).toBeAttached();

  const scrollY = await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
    return window.scrollY;
  });
  expect(scrollY).toBeGreaterThan(0);

  // the matcher updates every second
  await page.waitForTimeout(1500);

  expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);

  const expected = (await page.locator('.trial-element').boundingBox())!;
  const actual = (await matcher.boundingBox())!;
  expect(actual.x).toBeCloseTo(expected.x, 0);
  expect(actual.y).toBeCloseTo(expected.y, 0);
});
