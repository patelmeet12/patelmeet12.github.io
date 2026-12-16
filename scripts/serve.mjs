import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
const root = resolve(process.argv.includes('--source') ? '.' : 'dist');
const port = Number(process.env.PORT || 4173);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain'};
createServer(async (request,response)=>{
  try {
    const pathname = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
    if (pathname.includes('\0')) throw new Error('Invalid URL');
    let file = resolve(root,'.'+pathname);
    if (file!==root&&!file.startsWith(root+sep)) throw new Error('Outside root');
    if ((await stat(file)).isDirectory()) file=resolve(file,'index.html');
    let body=await readFile(file);
    const compress=/\btext\/|javascript|xml/.test(types[extname(file)]||'') && /gzip/.test(request.headers['accept-encoding']||'');
    if(compress) body=gzipSync(body);
    response.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Vary':'Accept-Encoding',...(compress?{'Content-Encoding':'gzip'}:{})}); response.end(body);
  } catch {
    response.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});
    try {response.end(await readFile(resolve(root,'404.html')));} catch {response.end('Build the site with npm run build first.');}
  }
}).listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${port}`));
