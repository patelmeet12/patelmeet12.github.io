import { test, expect } from '@playwright/test';

test('sections reveal on scroll and the main heading remains opaque', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'active');
  expect(await page.locator('h1').evaluate(element => getComputedStyle(element).opacity)).toBe('1');
  const card = page.locator('.service-card').first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute('data-motion-seen', 'true');
  await expect.poll(() => card.evaluate(element => getComputedStyle(element).opacity)).toBe('1');
  await page.locator('[data-filter=ai]').click();
  await expect(page.locator('[data-project]:visible')).toHaveCount(4);
  await expect.poll(() => page.locator('[data-project]:visible').first().evaluate(element => getComputedStyle(element).opacity)).toBe('1');
});

test('pause cancels motion immediately and persists across pages and reloads', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('.hero-proof strong').nth(1)).toHaveText('22+');
  await expect(page.locator('.footer-bottom a, .footer-bottom button')).toHaveText(['Privacy']);
  await page.locator('.footer-bottom a').click();
  await page.locator('#motion-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  await expect(page.locator('#motion-toggle')).toHaveText('Enable animations');
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0);
  await page.goto('/services/flutter-app-development/');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  await expect(page.locator('h1')).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  await page.goto('/privacy/');
  await page.locator('#motion-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'active');
});

test('changing the system motion preference stops all motion and keeps content visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');

  await expect(page.locator('.reading-progress')).toBeHidden();
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('#contact-form [name=name]')).toBeEditable();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'active');
});

test('detail, project, lab and article pages share the animation system', async ({ page }) => {
  for (const route of ['/services/ios-app-development/', '/work/neuro-physio-rx/', '/lab/planora-ai/', '/blog/swiftui-vs-flutter/', '/privacy/', '/404.html']) {
    await page.goto(route);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'active');
    if (route === '/privacy/') await expect(page.locator('#motion-toggle')).toBeEnabled();
    await expect(page.locator('h1')).toHaveAttribute('data-motion-reveal', 'headline');
    await expect(page.locator('h1')).toBeVisible();
  }
});

test('reading progress follows scrolling without a continuous render loop', async ({ page }) => {
  await page.goto('/blog/swiftui-vs-flutter/');
  // At the top, the bar is intentionally scaled to zero and has no visible width.
  await expect(page.locator('.reading-progress')).toHaveCSS('display', 'block');
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(() => page.locator('.reading-progress').evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).a)).toBeGreaterThan(0.99);
  await page.goto('/privacy/');
  await page.locator('#motion-toggle').click();
  await expect(page.locator('.reading-progress')).toBeHidden();
});

test('unsupported observation falls back to readable content and working filters', async ({ page }) => {
  await page.addInitScript(() => { delete window.IntersectionObserver; });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await page.locator('[data-filter=healthcare]').click();
  await expect(page.locator('[data-project]:visible')).toHaveCount(1);
  await page.goto('/privacy/');
  await expect(page.locator('#motion-toggle')).toBeHidden();
  expect(errors).toEqual([]);
});

test('touch devices use subtle motion without ambient background loops', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('html')).toHaveAttribute('data-motion-quality', 'subtle');
  expect(await page.locator('.hero').evaluate(element => getComputedStyle(element, '::before').animationName)).toBe('none');
  await context.close();
});

test('process and FAQ each animate both ways and allow only one answer', async ({ page }) => {
  await page.goto('/');
  for (const group of ['process', 'faq']) {
    const rows = page.locator('details[name=' + group + ']');
    const target = rows.nth(1);
    const summary = target.locator('summary');
    const open = page.locator('details[name=' + group + '][open]');
    await summary.scrollIntoViewIfNeeded();
    await summary.focus();
    const closed = await target.evaluate(el => el.offsetHeight);
    // Sample rendered heights because pseudo-element transitions are not
    // consistently included in Element.getAnimations() across engines.
    await target.evaluate(el => {
      window.heights = [];
      const sample = () => {
        window.heights.push(el.offsetHeight);
        window.frame = requestAnimationFrame(sample);
      };
      sample();
    });
    await summary.press('Enter');
    await expect(open).toHaveCount(1);
    await expect(target).toHaveJSProperty('open', true);
    const opacity = () => target.evaluate(el => getComputedStyle(el, '::details-content').opacity);
    await expect.poll(opacity).toBe('1');
    const expanded = await target.evaluate(el => el.offsetHeight);
    expect(expanded).toBeGreaterThan(closed);
    const partial = () => page.evaluate(([min,max]) =>
      window.heights.splice(0).some(h => h > min && h < max), [closed,expanded]);
    expect(await partial()).toBe(true);
    await summary.press('Space');
    await expect.poll(() => target.evaluate(el => el.offsetHeight)).toBe(closed);
    expect(await partial()).toBe(true);
    await page.evaluate(() => cancelAnimationFrame(window.frame));
    await rows.evaluateAll(items => [0,1,0].forEach(i => items[i].querySelector('summary').click()));
    await expect(open).toHaveCount(1);
    await expect(rows.first()).toHaveJSProperty('open', true);
  }
  await expect(page.locator('details[open]')).toHaveCount(2);
});

test('theme wave works in both directions and respects reduced motion', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('#theme-toggle');
  const wave = () => page.evaluate(() => document.getAnimations().some(a => a.animationName === 'theme-wave'));
  for (const reduce of [false,false,true]) {
    if (reduce) await page.emulateMedia({ reducedMotion: 'reduce' });
    const before = await page.locator('html').getAttribute('data-theme');
    await toggle.click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', before);
    if (!reduce) await expect.poll(wave).toBe(true);
    await expect.poll(wave).toBe(false);
  }
});
