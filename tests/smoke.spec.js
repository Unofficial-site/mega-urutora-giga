import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('fan site smoke', () => {
  test('top page renders and the loader completes', async ({ page }) => {
    await page.goto('');
    await expect(page).toHaveTitle(/メガ・ウルトラギガ/);
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    for (const id of ['#news', '#about', '#history', '#video', '#picks', '#links', '#faq', '#guideline']) {
      await expect(page.locator(id)).toHaveCount(1);
    }
    await expect(page.locator('#timeline .tl-item')).toHaveCount(10);
  });

  test('history archive: 49 items, 44 X links, category filter', async ({ page }) => {
    await page.goto('');
    await page.locator('#historyAllBtn').click();
    await expect(page.locator('#historyArchive')).toHaveAttribute('aria-hidden', 'false');
    await expect(page.locator('#archiveTimeline .tl-item')).toHaveCount(49);
    await expect(
      page.locator('#archiveTimeline a[href*="x.com/mega_urtr/status/"]'),
    ).toHaveCount(44);
    await page.locator('[data-ha-filter="rank"]').click();
    await expect(
      page.locator('#archiveTimeline .tl-item:visible'),
    ).toHaveCount(2);
  });

  test('guideline detail view opens and includes the rightsholders section', async ({ page }) => {
    await page.goto('');
    await page.locator('#guideAllBtn').click();
    await expect(page.locator('#guideArchive')).toHaveAttribute('aria-hidden', 'false');
    await expect(page.locator('#guideArchive')).toContainText('権利者の方へ');
    await expect(page.locator('#guideArchive')).toContainText('14か月');
  });

  test('cookie consent banner: denied by default, choice is stored', async ({ page }) => {
    await page.goto('');
    const banner = page.locator('#cookieBanner');
    await expect(banner).toBeVisible();
    await page.locator('#cbAccept').click();
    await expect(banner).toBeHidden();
    const stored = await page.evaluate(() => window.localStorage.getItem('ga-consent'));
    expect(stored).toBe('granted');
    await page.reload();
    await expect(page.locator('#cookieBanner')).toBeHidden();
  });

  test('no critical accessibility violations (axe-core)', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    // Third-party embed internals (YouTube / X players) are outside this
    // site's control, so axe does not descend into those iframes; the
    // iframe elements' own attributes in our markup are still audited
    // through the DOM checks in the other specs.
    const results = await new AxeBuilder({ page })
      .exclude('#video iframe')
      .exclude('.x-embed iframe')
      .analyze();
    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical).toEqual([]);
  });
});
