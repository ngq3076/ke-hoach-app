async()=>{
const R={},now=()=>performance.now(),med=a=>+[...a].sort((x,y)=>x-y)[a.length>>1].toFixed(1);
const J=async u=>(await fetch(u)).json();
// cách cũ: mở từ lần đầu phải tải gói từ + tệp liên kết
const oi=await J('/old/index.json'),li=await J('/old/links/index.json');let t=[];
for(let i=0;i<9;i++){const p=oi.packs[(i*7+3)%oi.packs.length].file;const a=now();await Promise.all([J('/old/'+p),J('/old/'+p.replace('packs','links')).catch(()=>0)]);t.push(now()-a)}
R['CŨ mở một từ khi chưa có gói (ms)']=med(t)+' | chậm nhất '+Math.max(...t).toFixed(0);
const open=(n,st)=>new Promise(r=>{const q=indexedDB.open(n,1);q.onupgradeneeded=()=>st.forEach(s=>q.result.createObjectStore(s));q.onsuccess=()=>r(q.result)});
const tx=(d,s,m,f)=>new Promise((r,x)=>{const T=d.transaction(s,m),o=f(T.objectStore(s));T.oncomplete=()=>r(o&&o.result);T.onerror=x});
const m=await J('/new/moi-nhat.json');const d=await open('a'+Math.random(),['w','c','t']);
let a=now(),long=0;const ob=new PerformanceObserver(l=>l.getEntries().forEach(e=>long=Math.max(long,e.duration)));ob.observe({entryTypes:['longtask']});
const T=[];let put=[];
const tra=await (await fetch('/new/'+m.tra)).text();await tx(d,'t','readwrite',s=>s.put(tra,1));const t1=now()-a;
for(const p of m.packs){const x=await (await fetch('/new/'+p.file)).text();T.push(x);await tx(d,'c','readwrite',s=>s.put(x,p.file))}
R['MỚI tải nền: xong mục tra (ms)']=t1.toFixed(0);R['MỚI tải nền: xong cả kho, lưu nguyên gói (ms)']=(now()-a).toFixed(0);R['  đứng hình dài nhất (ms)']=long.toFixed(0);
long=0;a=now();for(const x of T){const l=JSON.parse(x);await tx(d,'w','readwrite',s=>{for(const e of l)s.put(e,e.w)})}
R['  thêm bước tách từng từ (ms)']=(now()-a).toFixed(0)+', đứng hình '+long.toFixed(0);
a=now();const L=JSON.parse(tra);R['đọc mục tra (ms)']=(now()-a).toFixed(1);
let g=[];for(let i=0;i<21;i++){const k=L[(i*271)%L.length][0];a=now();await tx(d,'w','readonly',s=>s.get(k));g.push(now()-a)}R['MỚI mở một từ, lưu theo từ (ms)']=med(g);
g=[];for(let i=0;i<11;i++){const p=m.packs[i%m.packs.length];a=now();const x=await tx(d,'c','readonly',s=>s.get(p.file));JSON.parse(x);g.push(now()-a)}R['MỚI mở một từ, lưu theo gói (ms)']=med(g);
g=[];const strip=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');const N=L.map(r=>[r[0].toLowerCase(),strip(r[1])]);
for(const q of ['evol','tu','ngan hang','con','rev','sch','xin']){a=now();const o=[];for(let i=0;i<N.length&&o.length<30;i++)if(N[i][0].startsWith(q)||N[i][1].includes(q))o.push(i);g.push(now()-a)}R['tìm một chữ trong 6.024 từ (ms)']=med(g)+' | chậm nhất '+Math.max(...g).toFixed(1);
return R}
