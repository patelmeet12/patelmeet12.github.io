import { mkdir, writeFile, readFile, copyFile, cp, rm, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import sharp from 'sharp';
import { site, services, aiProjects } from '../content/site.mjs';
import { articles } from '../content/articles.mjs';
import { caseStudies } from '../content/case-studies.mjs';
import { home, servicePage, casePage, labPage, blogIndex, articlePage, privacyPage, notFound, absolute } from './templates.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
if (!/^https:\/\/[^/]+$/.test(site.url)) throw new Error('site.url must be an HTTPS origin with no trailing slash.');
if (site.basePath && !/^\/[a-zA-Z0-9/_-]+$/.test(site.basePath)) throw new Error('basePath must start with / and have no trailing slash.');
if (site.basePath.endsWith('/')) throw new Error('basePath must not end with /.');
for (const key of ['bookingUrl','whatsappUrl']) if (site[key] && !site[key].startsWith('https://')) throw new Error(`${key} must use HTTPS.`);
if (site.form.endpoint && !/^https:\/\/[^\s]+$/.test(site.form.endpoint)) throw new Error('The form provider must be an HTTPS endpoint.');
for (const [key,pattern] of [['ga4',/^G-[A-Z0-9]+$/],['gtm',/^GTM-[A-Z0-9]+$/],['clarity',/^[a-zA-Z0-9]+$/]]) {
  if (site.analytics[key] && !pattern.test(site.analytics[key])) throw new Error(`Invalid ${key} analytics ID.`);
}
if (site.analytics.ga4 && site.analytics.gtm) throw new Error('Configure GA4 directly OR through GTM to avoid duplicate events.');
if (site.resumePath) await stat(resolve(root, site.resumePath.replace(/^\//,'')));

if ((await readFile('CNAME', 'utf8')).trim() !== new URL(site.url).hostname) {
  throw new Error('The GitHub Pages CNAME must match site.url.');
}

await mkdir('assets/fonts', {recursive:true});
await sharp('profile.jpg').resize({width:460,withoutEnlargement:true}).webp({quality:82,effort:6}).toFile('assets/profile.webp');
await sharp('promptwars_certificate.png').resize({width:1140,withoutEnlargement:true}).webp({quality:85,effort:6}).toFile('assets/certificate.webp');

const pages = new Map([['/',home()],['/blog/',blogIndex()],['/privacy/',privacyPage()],['/404.html',notFound()]]);
for (const service of services) pages.set(`/services/${service.slug}/`, servicePage(service));
for (const slug of Object.keys(caseStudies)) pages.set(`/work/${slug}/`, casePage(slug));
for (const project of aiProjects) pages.set(`/lab/${project.slug}/`, labPage(project));
for (const article of articles) pages.set(`/blog/${article.slug}/`, articlePage(article));
const generated = [];
for (const [route, html] of pages) {
  const file = route.endsWith('/') ? route.slice(1)+'index.html' : route.slice(1);
  await mkdir(dirname(file), {recursive:true});
  await writeFile(file, html.replaceAll('/promptwars_certificate.png', '/assets/certificate.webp'));
  generated.push(file);
}
// Editorial dates stay fixed across builds. Omit dates for new, undated routes.
const modified = new Map([
  ['/', '2026-12-23'],
  ['/blog/', '2026-12-23'],
  ['/privacy/', '2026-12-21'],
  ['/services/ios-app-development/', '2026-12-23'],
  ['/services/flutter-app-development/', '2026-12-23'],
  ['/services/ai-app-development/', '2026-12-23'],
  ['/services/startup-mvp-development/', '2026-12-23'],
  ['/services/app-maintenance/', '2026-12-23'],
  ['/services/backend-cloud-integration/', '2026-12-23'],
  ['/services/app-store-deployment/', '2026-12-23'],
  ['/services/technical-consulting/', '2026-12-23'],
  ['/work/neuro-physio-rx/', '2026-12-23'],
  ['/work/tradeasia/', '2026-12-23'],
  ['/work/polstrat-cadre/', '2026-12-23'],
  ['/lab/stadiumpilot-ai/', '2026-12-23'],
  ['/lab/legallens-ai/', '2026-12-23'],
  ['/lab/clearair-ai/', '2026-12-23'],
  ['/lab/planora-ai/', '2026-12-23'],
  ['/blog/mobile-app-development-cost/', '2026-12-23'],
  ['/blog/swiftui-vs-flutter/', '2026-12-23'],
  ['/blog/scalable-mobile-app-mvp/', '2026-12-23'],
  ['/blog/ai-in-mobile-applications/', '2026-12-23'],
  ['/blog/hire-freelance-mobile-app-developer/', '2026-12-23'],
]);
await writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...pages.keys()].filter(p=>p!=='/404.html').map(route=>`\n  <url><loc>${absolute(route)}</loc>${modified.has(route) ? `<lastmod>${modified.get(route)}</lastmod>` : ''}</url>`).join('')}\n</urlset>\n`);
await writeFile('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${absolute('/sitemap.xml')}\n`);
await writeFile('.nojekyll', '');
await writeFile('docs/generated-files.json', JSON.stringify([...generated,'robots.txt','sitemap.xml','.nojekyll'],null,2)+'\n');

// Publish only static files. Source, test reports and development dependencies stay out.
const dist = resolve(root, 'dist');
await rm(dist, {recursive:true,force:true});
await mkdir(dist, {recursive:true});
for (const file of [...generated,'robots.txt','sitemap.xml','.nojekyll','CNAME','og-preview.png','profile.jpg']) {
  await mkdir(dirname(resolve(dist,file)), {recursive:true});
  await copyFile(file,resolve(dist,file));
}
await cp('assets',resolve(dist,'assets'),{recursive:true});
console.log(`Built ${pages.size} static pages. Root output and dist/ are ready for GitHub Pages.`);
