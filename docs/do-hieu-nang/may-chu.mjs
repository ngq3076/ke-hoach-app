// node may-chu.mjs <thư mục do xuat-kho.mjs xuất ra>
import http from 'node:http';import {readFileSync} from 'node:fs';import {gzipSync} from 'node:zlib'
const C={};http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u=='/'){r.setHeader('content-type','text/html');return r.end('<!doctype html><p>x')}
try{const m={'/new/':process.argv[2]+'/','/old/':new URL('../../src/modules/vocab/data/',import.meta.url).pathname};const k=u.slice(0,5);C[u]??=gzipSync(readFileSync(m[k]+u.slice(5)));r.writeHead(200,{'content-type':'application/json','content-encoding':'gzip','content-length':C[u].length,'cache-control':'no-store'});r.end(C[u])}catch(e){r.writeHead(404);r.end()}}).listen(8099)
