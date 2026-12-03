import { test, expect } from '@playwright/test';

// State/URL design (see TECH_SPEC): section anchors are the only URL
// state. Views (archives, menu) and transient UI state are NOT pushed
// to history; back/forward must never break the page.
test.describe('state and browser history', () => {
  test('anchor URL opens at the intended section', async ({ page }) => {
    await page.goto('#about');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    const y = await page.evaluate(() => document.getElementById('about').getBoundingClientRect().top);
    expect(Math.abs(y)).toBeLessThan(400);
  });

  test('back after opening an archive does not break the page', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    await page.evaluate(() => { window.location.hash = '#news'; });
    await page.locator('#historyAllBtn').click();
    await expect(page.locator('#historyArchive')).toHaveAttribute('aria-hidden', 'false');
    await page.goBack();
    await expect(page.locator('#news')).toHaveCount(1);
    await expect(page.locator('body.loaded')).toBeAttached();
    await page.goForward();
    await expect(page.locator('#news')).toHaveCount(1);
  });

  test('costume selection is transient (resets to 01 on reload)', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    await page.locator('#costumeTab1').click();
    await expect(page.locator('#stageNo')).toHaveText('02');
    await page.reload();
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    await expect(page.locator('#stageNo')).toHaveText('01');
  });
});
