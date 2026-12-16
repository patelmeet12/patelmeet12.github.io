import { readFile, writeFile } from 'node:fs/promises';
import { site, aiProjects } from '../content/site.mjs';
import { articles } from '../content/articles.mjs';
const projects=JSON.parse(await readFile('content/projects.json','utf8'));
const urls=[...new Set([...projects.flatMap(p=>p.links),...Object.values(site.social),...aiProjects.map(p=>p.repo),'https://certificate.hack2skill.com/verify/2026H2S06PWAHM-P00077',...articles.flatMap(a=>a.sources.map(s=>s[1])).filter(u=>u.startsWith('https://'))])];
const queue=[...urls];const results=[];
async function worker(){
 while(queue.length){
  const url=queue.shift();
  try{
   const response=await fetch(url,{redirect:'follow',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'Mozilla/5.0 PortfolioLinkCheck/1.0'}});
   results.push({url,status:response.status,finalUrl:response.url,result:response.ok?'reachable':[401,403,429,999].includes(response.status)?'restricted / manual review':'review required'});
   await response.body?.cancel();
  }catch(error){results.push({url,status:null,result:'unconfirmed',reason:error.name});}
 }
}
await Promise.all(Array.from({length:5},worker));
results.sort((a,b)=>a.url.localeCompare(b.url));
await writeFile('docs/external-links.json',JSON.stringify({checkedAt:new Date().toISOString(),note:'HTTP reachability only; does not establish content ownership or availability in every country.',results},null,2)+'\n');
console.log(JSON.stringify({checked:results.length,reachable:results.filter(r=>r.result==='reachable').length,review:results.filter(r=>r.result!=='reachable')},null,2));
