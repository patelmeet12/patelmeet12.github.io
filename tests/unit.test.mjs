import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateScope, scopeSummary, safeCampaign, emailDraft } from '../assets/js/model.js';
import { site, aiProjects, services, testimonials } from '../content/site.mjs';
import { projects, home, servicePage } from '../scripts/templates.mjs';

test('no unapproved pricing is published, including unconfigured currencies',()=>{
 const s={platform:'iOS',complexity:'Basic MVP',currency:'USD',features:[]};
 assert.equal(estimateScope(s,site.pricing).label,'Request a Custom Estimate');
 assert.equal(estimateScope({...s,currency:'AED'},{approved:true,currencies:{}}).range,null);
});
test('approved test-only pricing requires complete, valid currency-specific inputs',()=>{
 const s={platform:'iOS',complexity:'Basic MVP',currency:'USD',features:['Authentication']};
 const table={base:{'Basic MVP':[100,200]},platform:{iOS:2},features:{Authentication:[10,20]}};
 const price={approved:true,currencies:{USD:table}};
 assert.deepEqual(estimateScope(s,price).range,[210,420]);
 assert.equal(estimateScope({...s,features:['Unpriced feature']},price).range,null);
 assert.equal(estimateScope(s,{approved:true,currencies:{USD:{...table,base:{'Basic MVP':[-1,5]}}}}).range,null);
 assert.equal(estimateScope(s,{approved:true,currencies:{USD:{...table,base:{'Basic MVP':[300,200]}}}}).range,null);
});
test('scope summary preserves selected requirements and currency without contact data',()=>{
 const summary=scopeSummary({platform:'iOS & Android',complexity:'Basic MVP',features:['AI integration'],currency:'INR',budget:'500',timeline:'Flexible'});
 assert.match(summary,/iOS & Android/);assert.match(summary,/500 INR/);assert.match(summary,/AI integration/);
});
test('email drafts encode Unicode, control characters and arbitrary user text safely',()=>{
 const draft=emailDraft(site.email,{name:'મીટ & <test>',projectType:'App?&x',description:'Hello\nNeeds a camera',consent:'on',website:''});
 const parsed=new URL(draft);assert.equal(parsed.pathname,site.email);
 assert.equal(parsed.searchParams.get('subject'),'Project enquiry — App?&x');
 assert.match(parsed.searchParams.get('body'),/મીટ & <test>/);assert.doesNotMatch(parsed.searchParams.get('body'),/consent:|website:/);
});
test('campaign attribution rejects emails, URLs and freeform text',()=>{
 assert.deepEqual(safeCampaign(new URLSearchParams('utm_source=linkedin&utm_medium=referral&utm_campaign=winter_2026&email=a@b.com')),{utm_source:'linkedin',utm_medium:'referral',utm_campaign:'winter_2026'});
 assert.deepEqual(safeCampaign(new URLSearchParams('utm_source=person@example.com&utm_medium=https://example.com&utm_campaign=private%20project')),{});
});
test('all original projects and verified contact details remain in the static markup',()=>{
 const html=home();assert.equal(projects.length,22);for(const project of projects)for(const url of project.links){if(project.unavailableLinks?.includes(url))assert.ok(!html.includes(`href="${url.replaceAll('&','&amp;')}"`));else assert.ok(html.includes(url.replaceAll('&','&amp;')));}
 assert.ok(html.includes(site.email));assert.equal(services.length,8);assert.equal(aiProjects.length,4);
 assert.equal(testimonials.length,0);assert.ok(!html.includes('id="testimonials"'));
 assert.ok(!html.includes('36%'));assert.ok(!html.includes('99% Proficiency'));assert.ok(!html.includes('cdn.tailwindcss'));
});
test('service pages have distinct SEO metadata and static content',()=>{
 const titles=services.map(s=>servicePage(s).match(/<title>(.*?)<\/title>/)[1]);assert.equal(new Set(titles).size,8);
});
