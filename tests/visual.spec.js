import { test, expect } from '@playwright/test';

// Visual regression for the main sections (desktop Chromium only;
// other projects are covered by the functional specs).
test.describe('visual regression', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium-desktop', 'snapshots are desktop-chromium baselines');
    // Deterministic rendering: third-party hosts (webfonts, embeds) render
    // differently across environments, so visual baselines cover this
    // site's own layout and assets only.
    await page.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
  });

  test('hero and about sections', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    await page.waitForTimeout(600);
    await expect(page.locator('.hero')).toHaveScreenshot('hero.png', {
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
      mask: [page.locator('.x-embed'), page.locator('#video iframe')],
    });
    await page.locator('#about').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await expect(page.locator('#about')).toHaveScreenshot('about.png', { maxDiffPixelRatio: 0.02, animations: 'disabled' });
  });

  test('links and faq sections', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    await page.locator('#links').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await expect(page.locator('#links')).toHaveScreenshot('links.png', { maxDiffPixelRatio: 0.02, animations: 'disabled' });
    await page.locator('#faq').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await expect(page.locator('#faq')).toHaveScreenshot('faq.png', { maxDiffPixelRatio: 0.02, animations: 'disabled' });
  });
});
