import { readFile, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { site } from '../content/site.mjs';
const files=JSON.parse(await readFile('docs/generated-files.json','utf8'));
const errors=[];
const titles=new Set();
let linkCount=0,schemas=0;
for (const file of files.filter(f=>f.endsWith('.html'))) {
  const html=await readFile(file,'utf8');
  const title=html.match(/<title>(.*?)<\/title>/)?.[1];
  if (!title||titles.has(title)) errors.push(`${file}: missing or duplicate title`);
  titles.add(title);
  if ((html.match(/<h1[\s>]/g)||[]).length!==1) errors.push(`${file}: expected one h1`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) errors.push(`${file}: missing description`);
  if (!/<link rel="canonical" href="https:\/\//.test(html)) errors.push(`${file}: invalid canonical`);
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  if(new Set(ids).size!==ids.length) errors.push(`${file}: duplicate element ids`);
  for (const match of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try {const schema=JSON.parse(match[1]);if(schema['@context']!=='https://schema.org')throw new Error();schemas++;} catch {errors.push(`${file}: invalid JSON-LD`);}
  }
  for (const img of html.matchAll(/<img\b[^>]*>/g)) if(!/\balt="[^"]*"/.test(img[0])||!/\bwidth="/.test(img[0])||!/\bheight="/.test(img[0])) errors.push(`${file}: image needs alt and dimensions`);
  for (const anchor of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) if(!/rel="noopener noreferrer"/.test(anchor[0])) errors.push(`${file}: unsafe external anchor`);
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const url=match[1].replaceAll('&amp;','&');
    if (/^(https?:|mailto:|data:)/.test(url)) continue;
    if (!url.startsWith('/')&&!url.startsWith('#')) {errors.push(`${file}: unexpected relative URL ${url}`);continue;}
    let targetFile=file, fragment='';
    if (url.startsWith('#')) fragment=url.slice(1);
    else {
      const parsed=new URL(url,'https://local.test'); fragment=parsed.hash.slice(1);
      const pathname=parsed.pathname.slice(site.basePath.length);
      targetFile=pathname.endsWith('/')?pathname.slice(1)+'index.html':pathname.slice(1);
    }
    try {
      await stat(resolve(targetFile)); linkCount++;
      if(fragment) {const target=await readFile(targetFile,'utf8');if(!target.includes(`id="${fragment}"`))errors.push(`${file}: missing fragment ${url}`);}
    } catch {errors.push(`${file}: missing local destination ${url}`);}
  }
}
for(const file of ['assets/js/app.js','assets/js/motion.js','assets/js/model.js','assets/js/theme.js','scripts/templates.mjs','scripts/build.mjs','scripts/serve.mjs']) {
 const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});if(r.status!==0)errors.push(r.stderr);
}
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log(`Validated ${titles.size} unique pages, ${linkCount} local links/assets and ${schemas} JSON-LD documents; JavaScript syntax valid.`);
