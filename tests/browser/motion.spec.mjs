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
  await page.locator('#motion-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  await expect(page.locator('#motion-toggle')).toHaveText('Enable animations');
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0);
  await page.goto('/services/flutter-app-development/');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  await expect(page.locator('h1')).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  await page.locator('#motion-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'active');
});

test('changing the system motion preference stops all motion and keeps content visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expect(page.locator('#motion-toggle')).toBeDisabled();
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
    await expect(page.locator('#motion-toggle')).toBeEnabled();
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
