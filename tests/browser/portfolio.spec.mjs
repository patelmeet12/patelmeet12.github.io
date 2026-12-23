import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { site, services } from '../../content/site.mjs';
import { home } from '../../scripts/templates.mjs';
const axe=readFileSync('node_modules/axe-core/axe.min.js','utf8');
const routes=['/','/services/ios-app-development/','/services/ai-app-development/','/work/neuro-physio-rx/','/lab/planora-ai/','/blog/','/blog/swiftui-vs-flutter/','/privacy/','/404.html'];

async function expectSection(page,id,path='/') {
 await expect(page).toHaveURL(path);
 await expect.poll(()=>page.locator('#'+id).evaluate(el=>Math.abs(el.getBoundingClientRect().top-120))).toBeLessThan(100);
}

async function mockConfig(page,patch) {
 await page.route(/^http:\/\/127\.0\.0\.1:4173\/(?:\?.*)?$/,async route=>{
  const response=await route.fetch();let html=await response.text();
  if(patch.analytics){const previous=site.analytics;site.analytics=patch.analytics;try{html=home();}finally{site.analytics=previous;}}
  html=html.replace(/(<script type="application\/json" id="site-config">)(.*?)(<\/script>)/s,(_,start,json,end)=>start+JSON.stringify({...JSON.parse(json),...patch})+end);
  await route.fulfill({response,body:html});
 });
}
// Never send automated test enquiries to the live inbox.
test.beforeEach(async ({context})=>{
 await context.route('https://formspree.io/**', route=>route.abort());
});
async function fillEnquiry(page) {
 await page.locator('#contact-form [name=name]').fill('Test Visitor');
 await page.locator('#contact-form [name=email]').fill('visitor@example.test');
 await page.locator('#contact-form [name=country]').fill('Canada');
 await page.locator('#contact-next').click();
 await page.locator('#contact-form [name=description]').fill('We need a mobile application for a small product team.');
 await page.locator('#contact-next').click();
 await page.locator('#privacy-consent').check();
 // Move the clock past the minimum anti-bot interval without a blocking wait.
 await page.clock.install();await page.clock.fastForward(2500);
}

test('navigation, real assets and theme persistence have no runtime errors',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const bad=[];page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1')&&r.status()>=400)bad.push(r.url());});
 await page.goto('/');await expect(page.locator('h1')).toContainText('iOS and Flutter');
 await expect(page.locator('#hero-photo-card img')).toHaveJSProperty('naturalWidth',460);
 const before=await page.locator('html').getAttribute('data-theme');await page.locator('#theme-toggle').click();
 await expect(page.locator('html')).not.toHaveAttribute('data-theme',before);
 const after=await page.locator('html').getAttribute('data-theme');expect(after).not.toBe(before);
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme',after);
 await page.getByRole('link',{name:'Services',exact:true}).first().click();await expectSection(page,'services');
 expect(errors).toEqual([]);expect(bad).toEqual([]);
});
test('mobile menu works with keyboard and removes collapsed links from navigation',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 await expect(page.locator('#navigation')).toBeHidden();
 await page.locator('#menu-toggle').click();await expect(page.locator('#navigation')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.locator('#navigation')).toBeHidden();await expect(page.locator('#menu-toggle')).toBeFocused();
 await page.locator('#menu-toggle').click();await page.locator('#navigation').getByRole('link',{name:'AI Lab'}).click();
 await expectSection(page,'ai-lab');await expect(page.locator('#navigation')).toBeHidden();
});
test('portfolio filters use all preserved projects and show more correctly',async({page})=>{
 await page.goto('/');await expect(page.locator('[data-project]:visible')).toHaveCount(6);
 await page.locator('[data-filter=healthcare]').click();await expect(page.locator('[data-project]:visible')).toHaveCount(1);
 await expect(page.locator('[data-project]:visible')).toContainText('Neuro Physio');
 await page.locator('[data-filter=ai]').click();await expect(page.locator('[data-project]:visible')).toHaveCount(4);
 await page.locator('[data-filter=all]').click();await page.locator('#show-projects').click();
 await expect(page.locator('[data-project]:visible')).toHaveCount(26);
});
test('five-step scope builder transfers choices, supports currency and resets',async({page})=>{
 await page.goto('/');await page.locator('#estimate-form [value="iOS & Android"]').check();await page.locator('#estimate-next').click();
 await page.locator('#estimate-form [value="Advanced Application"]').check();await page.locator('#estimate-next').click();
 await page.locator('#estimate-form [value="AI integration"]').check();await page.locator('#estimate-form [value="Payment gateway"]').check();await page.locator('#estimate-next').click();
 await page.locator('#estimate-form [value="3–6 months"]').check();await page.locator('#estimate-next').click();
 await page.locator('#estimate-form [name=currency]').selectOption('AED');await page.locator('#estimate-form [name=budget]').fill('10000');
 await page.locator('#estimate-form [name=contactName]').fill('Project Founder');await page.locator('#estimate-form [name=contactEmail]').fill('founder@example.test');
 await expect(page.locator('#estimate-price')).toHaveText('Request a Custom Estimate');await page.locator('#estimate-next').click();
 await expect(page.locator('#enquiry-scope')).toHaveValue(/iOS & Android/);await expect(page.locator('#enquiry-scope')).toHaveValue(/AI integration/);await expect(page.locator('#enquiry-scope')).toHaveValue(/10000 AED/);
 await expect(page.locator('#contact-form [name=name]')).toHaveValue('Project Founder');await expect(page.locator('#contact-form [name=email]')).toHaveValue('founder@example.test');
 await page.locator('#estimate-reset').click();await expect(page.locator('#estimate-progress')).toHaveText('Step 1 of 5');await expect(page.locator('#enquiry-scope')).toHaveValue('');
});
test('contact validates visible steps, consent and never simulates delivery',async({page})=>{
 await mockConfig(page,{form:{endpoint:'',timeoutMs:15000}});
 await page.goto('/');await page.locator('#contact-next').click();await expect(page.locator('#contact-progress')).toHaveText('Step 1 of 3');
 await fillEnquiry(page);await page.locator('#contact-submit').click();
 await expect(page.locator('#contact-status')).toContainText('No enquiry has been submitted');
 await expect(page.locator('#email-fallback')).toHaveAttribute('href',/^mailto:patelmeet0809@gmail.com\?subject=/);
 const href=await page.locator('#email-fallback').getAttribute('href');expect(new URL(href).searchParams.get('body')).toContain('Test Visitor');
 await expect(page.locator('#contact-form [name=email]')).toHaveValue('visitor@example.test');
});
test('configured provider success is confirmed only after an accepted response',async({page})=>{
 await mockConfig(page,{form:{endpoint:'https://forms.example.test/submit',timeoutMs:1000}});
 const posted=[];await page.route('https://forms.example.test/submit',async route=>{posted.push(route.request().postDataJSON());await route.fulfill({status:200,json:{ok:true}});});
 await page.goto('/');await fillEnquiry(page);await page.locator('#contact-submit').click();
 await expect(page.locator('#contact-status')).toContainText('accepted by the form service');expect(posted[0].email).toBe('visitor@example.test');
 await expect(page.locator('#contact-form [name=name]')).toHaveValue('');
});
test('provider rejection retains enquiry and exposes a real email fallback',async({page})=>{
 await mockConfig(page,{form:{endpoint:'https://forms.example.test/submit',timeoutMs:1000}});
 await page.route('https://forms.example.test/submit',route=>route.fulfill({status:503,json:{error:'unavailable'}}));
 await page.goto('/');await fillEnquiry(page);await page.locator('#contact-submit').click();
 await expect(page.locator('#contact-status')).toContainText('could not confirm');await expect(page.locator('#email-fallback')).toBeVisible();
 await expect(page.locator('#contact-form [name=email]')).toHaveValue('visitor@example.test');await expect(page.locator('#contact-submit')).toBeEnabled();
});
test('analytics makes no third-party requests with empty IDs',async({page})=>{
 await mockConfig(page,{analytics:{ga4:'',gtm:'',clarity:''}});
 const requests=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1'))requests.push(r.url());});
 await page.goto('/');await page.locator('#contact-form [name=name]').fill('Private person');expect(requests).toEqual([]);
 await expect(page.locator('#consent-banner')).toHaveCount(0);
});
test('analytics waits for consent and excludes enquiry information and query strings',async({page})=>{
 await mockConfig(page,{analytics:{ga4:'G-TEST123',gtm:'',clarity:''}});
 const thirdParty=[];await page.route('https://www.googletagmanager.com/**',async route=>{thirdParty.push(route.request().url());await route.fulfill({status:200,body:''});});
 await page.goto('/?utm_source=linkedin&utm_campaign=launch_2026&private=secret-brief');expect(thirdParty).toEqual([]);await expect(page.locator('#consent-banner')).toBeVisible();
 await page.locator('#accept-analytics').click();await expect.poll(()=>thirdParty.length).toBe(1);
 await page.locator('#contact-form [name=name]').fill('Confidential visitor');
 const events=await page.evaluate(()=>JSON.stringify(window.dataLayer));
 expect(events).toContain('contact_form_start');expect(events).toContain('linkedin');expect(events).not.toContain('Confidential visitor');expect(events).not.toContain('description');expect(events).not.toContain('secret-brief');expect(events).not.toContain('?');
 await page.goto('/privacy/');
 await page.locator('#privacy-settings').click();await page.locator('#reject-analytics').click();await expect(page.locator('#consent-banner')).toBeHidden();
});
test('certificate native dialog traps focus, closes with Escape and restores focus',async({page})=>{
 await page.goto('/');await page.locator('#certificate-preview').click();await expect(page.locator('#certificate-dialog')).toBeVisible();
 await expect(page.locator('#certificate-dialog img')).toHaveJSProperty('naturalWidth',1140);await page.keyboard.press('Escape');
 await expect(page.locator('#certificate-dialog')).toBeHidden();await expect(page.locator('#certificate-preview')).toBeFocused();
});
test('reduced motion stops animation and perspective movement',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.locator('#hero-photo-card').hover();
 const values=await page.locator('#hero-photo-card').evaluate(el=>({transform:getComputedStyle(el).transform,animation:getComputedStyle(document.querySelector('.floating-stack')).animationName}));
 expect(values).toEqual({transform:'none',animation:'none'});
});

for (const width of [320,375,390,768,1024,1440,1920]) test(`responsive home has no horizontal overflow at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/');await page.evaluate(()=>document.fonts.ready);
 for(const theme of ['dark','light']) {
  await page.locator('html').evaluate((el,t)=>el.setAttribute('data-theme',t),theme);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);expect(overflow).toBe(false);
 }
});

for (const route of routes) test(`static page, metadata and WCAG automated scan: ${route}`,async({page})=>{
 const response=await page.goto(route);expect(response.status()).toBe(200);await expect(page.locator('h1')).toHaveCount(1);
 await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',/^https:\/\/meetpatel\.cv\//);
 await page.addScriptTag({content:axe});
 // Render deferred sections for a complete document scan, including offscreen controls.
 await page.addStyleTag({content:'main>.section{content-visibility:visible!important}'});
 // Color/semantics are checked at the settled state; motion behavior has its own tests.
 await page.evaluate(() => Promise.all(document.getAnimations().filter(animation => animation.effect?.getTiming().iterations !== Infinity).map(animation => animation.finished.catch(() => {}))));
 for(const theme of ['dark','light']) {
  await page.locator('html').evaluate((el,t)=>el.setAttribute('data-theme',t),theme);
  const violations=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));});
  expect(violations).toEqual([]);
 }
});
test('all static text remains available without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('/');
 await expect(page.locator('[data-project]:visible')).toHaveCount(26);await expect(page.locator('.noscript-note')).toBeVisible();
 await context.close();
});

test('multiple services are retained in the real email draft',async({page})=>{
 await mockConfig(page,{form:{endpoint:'',timeoutMs:15000}});
 await page.goto('/');await fillEnquiry(page);
 await page.locator('#contact-back').click();await page.locator('[name=service]').selectOption(['flutter-app-development','backend-cloud-integration']);
 await page.locator('#contact-next').click();await page.locator('#contact-submit').click();
 const draft=await page.locator('#email-fallback').getAttribute('href');
 expect(new URL(draft).searchParams.get('body')).toContain('flutter-app-development, backend-cloud-integration');
});
test('provider timeout preserves data and does not claim success',async({page})=>{
 await mockConfig(page,{form:{endpoint:'https://forms.example.test/submit',timeoutMs:1000}});
 let pending;await page.route('https://forms.example.test/submit',route=>{pending=route;});
 await page.goto('/');await fillEnquiry(page);await page.locator('#contact-submit').click();
 await expect(page.locator('#contact-submit')).toBeDisabled();await page.clock.fastForward(1100);
 await expect(page.locator('#contact-status')).toContainText('Delivery is unconfirmed');await expect(page.locator('#contact-form [name=email]')).toHaveValue('visitor@example.test');
 if(pending)await pending.abort();
});
test('global privacy control prevents analytics even after an attempted opt-in',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true}));
 await mockConfig(page,{analytics:{ga4:'G-TEST123',gtm:'',clarity:''}});
 const requests=[];page.on('request',r=>{if(r.url().includes('googletagmanager'))requests.push(r.url());});
 await page.goto('/');await expect(page.locator('#consent-banner')).toBeHidden();expect(requests).toEqual([]);
});
test('capture final desktop and mobile review previews',async({page})=>{
 await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:1000});await page.goto('/');await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:'docs/preview-desktop.png'});
 await page.setViewportSize({width:390,height:1000});await page.screenshot({path:'docs/preview-mobile.png'});
});

for (const delivery of ['draft','rejected','challenge','accepted']) {
 test('analytics separates email intent and confirmed leads - '+delivery,async({page})=>{
  const endpoint=delivery==='draft'?'':'https://forms.example.test/submit';
  await mockConfig(page,{analytics:{ga4:'G-TEST123',gtm:'',clarity:''},form:{endpoint,timeoutMs:2000}});
  await page.route('https://www.googletagmanager.com/**',r=>r.fulfill({body:''}));
  if(endpoint) await page.route(endpoint,r=>r.fulfill({status:delivery==='rejected'?503:200,json:delivery==='challenge'?{ok:false,errors:[{message:'Verification required'}]}:{ok:delivery==='accepted'}}));
  await page.goto('/?utm_source=linkedin&utm_medium=social&utm_campaign=portfolio',{referer:'https://example.org/private?secret=123'});
  await page.locator('#accept-analytics').click();
  await fillEnquiry(page);
  await page.locator('#contact-submit').click();
  if(delivery==='accepted') await expect(page.locator('#contact-status')).toContainText('accepted by the form service');
  else {
   await expect(page.locator('#email-fallback')).toBeVisible();
   await page.locator('#email-fallback').evaluate(a=>{a.addEventListener('click',e=>e.preventDefault());a.click();});
  }
  const commands=await page.evaluate(()=>window.dataLayer.map(entry=>Array.from(entry)));
  const events=commands.filter(c=>c[0]==='event').map(c=>c[1]);
  expect(events.filter(e=>e==='generate_lead')).toHaveLength(delivery==='accepted'?1:0);
  expect(events.filter(e=>e==='enquiry_draft_click')).toHaveLength(delivery==='accepted'?0:1);
  expect(events.filter(e=>e==='contact_form_start')).toHaveLength(1);
  expect(commands.find(c=>c[0]==='config')[2]).toMatchObject({campaign_source:'linkedin',campaign_medium:'social',campaign_name:'portfolio',page_referrer:'https://example.org/'});
  expect(JSON.stringify(commands)).not.toMatch(/Test Visitor|visitor@example|private|secret|mailto:|small product team/);
 });
}

test('service enquiries keep the chosen service and clean up the URL on mobile',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/services/flutter-app-development/');
 await page.locator('#reject-analytics').click();
 await page.locator('.detail-hero .hero-buttons a').first().click();
 await expectSection(page,'contact');
 await expect(page.locator('#contact-form [name=service]')).toHaveValues(['flutter-app-development']);
 await page.goto('/lab/legallens-ai/');
 await page.locator('.closing-cta a').click();
 await expect(page.locator('#contact-form [name=service]')).toHaveValues(['ai-app-development']);
 await expect(page.locator('#contact-form [name=projectType]')).toHaveValue('AI prototype or integration');
 await page.goto('/?service=unknown#contact');
 await expect(page.locator('#contact-form [name=service]')).toHaveValues(['multiple']);
});

test('service pages fit narrow phones and link to the right enquiry',async({page})=>{
 await page.setViewportSize({width:320,height:680});
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const {slug} of services){
  await page.goto('/services/'+slug+'/');
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),slug).toBeLessThanOrEqual(320);
  for(const selector of ['.nav-cta','.detail-hero .hero-buttons a:first-child','.closing-cta a']){
   await expect(page.locator(selector)).toHaveAttribute('href','/?service='+slug+'#contact');
  }
 }
});

test('old section links, cross-page navigation and keyboard links keep clean addresses',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#services');
 await expectSection(page,'services');
 // Focusing a sticky header link programmatically can itself scroll the page.
 await page.locator('#navigation a[href="/#work"]').evaluate(link=>link.focus({preventScroll:true}));
 await page.keyboard.press('Enter');
 await expectSection(page,'work');
 await expect(page.locator('#work')).toBeFocused();
 await page.goBack();
 await expectSection(page,'services');
 await page.goForward();
 await expectSection(page,'work');
 await page.goto('/blog/swiftui-vs-flutter/');
 await page.locator('a[href="#section-2"]').click();
 await expectSection(page,'section-2','/blog/swiftui-vs-flutter/');
 await page.locator('#navigation a[href="/#ai-lab"]').click();
 await expectSection(page,'ai-lab');
 await page.locator('.skip-link').press('Enter');
 await expect(page.locator('#main')).toBeFocused();
 await expect(page).toHaveURL('/');
});
