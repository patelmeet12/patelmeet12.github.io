import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { projects } from '../../scripts/templates.mjs';
import { aiProjects } from '../../content/site.mjs';

const {screenshots} = JSON.parse(readFileSync('docs/asset-sources.json','utf8'));

test('each portfolio card opens only its own description and published screens', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await page.locator('#reject-analytics').click();
  await page.locator('#show-projects').click();
  expect(await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/assets/projects/idlog-')).length)).toBe(0);
  const dialog = page.locator('#project-dialog');
  const cards = page.locator('[data-project]');
  await expect(cards.locator('.app-description')).toHaveCount(0);
  for (const [i,project] of [...projects,...aiProjects].entries()) {
    const trigger = cards.nth(i).locator('.project-open');
    await trigger.click();
    await expect(dialog).toHaveAccessibleName(project.name);
    await expect(dialog.locator('.app-description')).toContainText(project.description || project.solution);
    const urls = screenshots.filter(s=>s.slug===project.slug).map(s=>s.path);
    await expect(dialog.locator('.app-gallery')).toHaveCount(Number(urls.length>0));
    expect(await dialog.locator('img').evaluateAll(async images=>{
      await Promise.all(images.map(img=>img.decode()));
      return images.map(img=>img.getAttribute('src'));
    })).toEqual(urls);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }
});

for (const width of [375,1280]) test('project gallery navigation and card links at '+width, async ({page})=>{
  await page.setViewportSize({width,height:812});
  await page.goto('/');
  await page.locator('#reject-analytics').click();
  await page.locator('[data-filter=healthcare]').click();
  const card=page.locator('[data-project]:visible');
  const store=card.getByText('App Store',{exact:true});
  await store.click({trial:true});
  // Click the title coordinates like a visitor. The stretched button receives the event.
  const box = await card.locator('h3').boundingBox();
  await page.mouse.click(box.x + 12, box.y + box.height / 2);
  const dialog=page.locator('#project-dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await dialog.getByLabel('Next screenshot').click();
  await expect(dialog.locator('.screen-controls span')).toHaveText('2 / 3');
  await dialog.getByLabel('Previous screenshot').click();
  await expect(dialog.locator('.screen-controls span')).toHaveText('1 / 3');
  await dialog.getByLabel('Close project').click();
  await expect(dialog).toBeHidden();
  await expect(card).toHaveCount(1);
});
