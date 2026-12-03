import { test, expect } from '@playwright/test';

// OS の「動きを減らす」設定（prefers-reduced-motion: reduce）を尊重することの検証。
// 04-boot.js の reduced 判定が matchMedia を見るようになったため、
// 設定オンでもローダーが完了し、スクロールロックが解除され、
// コンテンツが（アニメーションなしで）表示されることを確認する。
test.describe('prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('loader completes, scroll unlocks, content is visible without animation', async ({ page }) => {
    await page.goto('');
    const mq = await page.evaluate(() =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    expect(mq).toBe(true);

    // ローダーが詰まらず完了する
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    await expect(page.locator('#loader')).toBeHidden({ timeout: 15_000 });

    // スクロールロックが解除されている
    const overflow = await page.evaluate(() => ({
      html: document.documentElement.style.overflow,
      body: document.body.style.overflow,
    }));
    expect(overflow.html).toBe('');
    expect(overflow.body).toBe('');

    // 実際にスクロールできる
    await page.locator('#about').scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => window.scrollY);
    expect(y).toBeGreaterThan(0);

    // ヒーローと各セクション見出しが表示されている（GSAP 導入なしでも不可視にならない）
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    await expect(page.locator('.hero-logo .logo-plate')).toBeVisible();
    await expect(page.locator('#about .section-head')).toBeVisible();

    // タイムラインは全項目が即時に tl-on（不透明）になる
    await expect(page.locator('#timeline .tl-item.tl-on').first()).toBeAttached();
    const tlOpacity = await page
      .locator('#timeline .tl-item')
      .first()
      .evaluate((el) => getComputedStyle(el).opacity);
    expect(tlOpacity).toBe('1');
  });

  test('costume swap still works (immediate, no transition)', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('body.loaded')).toBeAttached({ timeout: 15_000 });
    await page.locator('#about').scrollIntoViewIfNeeded();
    await page.locator('.costume-tab[data-costume="1"]').click();
    await expect(page.locator('#stageImg')).toHaveAttribute('src', /costume2\.webp/);
  });
});
