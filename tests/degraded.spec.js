import { test, expect } from '@playwright/test';

// Degraded operation: with every third-party host unreachable, the
// article body, navigation and fallbacks must still work.
test.describe('degraded (external services down)', () => {
  test('page stays readable with all external hosts blocked', async ({ page }) => {
    const external = /googletagmanager|google-analytics|platform\.twitter|platform\.x\.com|syndication|youtube|googleapis|gstatic|jsdelivr|fonts\.googleapis/;
    await page.route(external, (r) => r.abort());
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 20_000 });
    for (const id of ['#news', '#about', '#history', '#links', '#faq', '#guideline']) {
      await expect(page.locator(id)).toHaveCount(1);
    }
    await expect(page.locator('#about')).toContainText('メガ・ウルトラギガ');
    await expect(page.locator('#xFallback')).toBeVisible({ timeout: 30_000 });
    await page.locator('#video').scrollIntoViewIfNeeded();
    await expect(page.locator('#videoFallback')).toBeVisible({ timeout: 30_000 });
    expect(errors).toEqual([]);
  });
});

test.describe('video fallback (embed host reachable)', () => {
  test('fallback note stays hidden when youtube answers', async ({ page }) => {
    const others = /googletagmanager|google-analytics|platform\.twitter|platform\.x\.com|syndication|googleapis|gstatic|jsdelivr|fonts\.googleapis/;
    await page.route(others, (r) => r.abort());
    await page.route(/youtube\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>ok</body></html>' }));
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 20_000 });
    await page.locator('#video').scrollIntoViewIfNeeded();
    await page.waitForTimeout(3000);
    await expect(page.locator('#videoFallback')).toBeHidden();
  });
});
