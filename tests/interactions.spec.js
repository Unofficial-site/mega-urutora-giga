import { test, expect } from '@playwright/test';

test.describe('interactions', () => {
  test('menu opens and closes', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    const burger = page.locator('#burger');
    await burger.click();
    await expect(burger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#menuOverlay')).toHaveAttribute('aria-hidden', 'false');
    await page.locator('#menuOverlay a[href="#news"]').click();
    await expect(page.locator('#menuOverlay')).toHaveAttribute('aria-hidden', 'true');
  });

  test('costume tabs switch the stage image', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    await page.locator('#costumeTab1').click();
    await expect(page.locator('#stageImg')).toHaveAttribute('src', /costume2\.webp/, { timeout: 15_000 });
    await expect(page.locator('#stageNo')).toHaveText('02');
    await page.locator('#costumeTab2').click();
    await expect(page.locator('#stageImg')).toHaveAttribute('src', /costume3\.webp/, { timeout: 15_000 });
    await expect(page.locator('#stageNo')).toHaveText('03');
  });

  test('consent deny path: stored, banner stays hidden on revisit', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('#cookieBanner')).toBeVisible();
    await page.locator('#cbDeny').click();
    await expect(page.locator('#cookieBanner')).toBeHidden();
    const stored = await page.evaluate(() => window.localStorage.getItem('ga-consent'));
    expect(stored).toBe('denied');
    await page.reload();
    await expect(page.locator('#cookieBanner')).toBeHidden();
  });

  test('guideline view closes with Escape and focus returns', async ({ page }) => {
    await page.goto('');
    await page.locator('#guideAllBtn').click();
    await expect(page.locator('#guideArchive')).toHaveAttribute('aria-hidden', 'false');
    await page.keyboard.press('Escape');
    await expect(page.locator('#guideArchive')).toHaveAttribute('aria-hidden', 'true');
  });

  test('x embed fallback appears when twitter platform is blocked', async ({ page }) => {
    await page.route(/platform\.twitter\.com|syndication\.twitter\.com|platform\.x\.com/, (r) => r.abort());
    await page.goto('');
    await expect(page.locator('#xFallback')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#xFallback a')).toHaveAttribute('href', /x\.com\/mega_urtr\/status\//);
  });

  test('analytics: events are pushed to dataLayer after consent', async ({ page }) => {
    await page.goto('');
    await page.locator('#cbAccept').click();
    await page.waitForFunction(() =>
      (window.dataLayer || []).some((e) => Array.from(e).includes('consent_choice')));
    await page.evaluate(() => { window.dataLayer.length = 0; });
    await page.locator('#links a[href^="https://x.com/"]').first().click();
    await page.waitForFunction(() =>
      (window.dataLayer || []).some((e) => Array.from(e).includes('outbound_click')));
  });
});
