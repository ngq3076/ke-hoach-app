import {build} from 'esbuild';import {gzipSync,brotliCompressSync} from 'node:zlib'
const T={
 'react + react-dom/client':`import {createRoot} from 'react-dom/client';import {useState} from 'react';createRoot(document.body).render(null);globalThis.x=useState`,
 'preact + hooks':`import {render} from 'preact';import {useState} from 'preact/hooks';render(null,document.body);globalThis.x=useState`,
 'preact/compat':`import {createRoot} from 'preact/compat/client';import {useState,memo,lazy,Suspense} from 'preact/compat';createRoot(document.body).render(null);globalThis.x=[useState,memo,lazy,Suspense]`,
 'supabase-js (đủ bộ)':`import {createClient} from '@supabase/supabase-js';globalThis.x=createClient('https://a.b','c')`,
 'chỉ auth-js + postgrest-js':`import {AuthClient} from '@supabase/auth-js';import {PostgrestClient} from '@supabase/postgrest-js';globalThis.x=[new AuthClient({url:'x'}),new PostgrestClient('x')]`,
 'chỉ postgrest-js':`import {PostgrestClient} from '@supabase/postgrest-js';globalThis.x=[new PostgrestClient('x')]`,
 'react-router':`import {createBrowserRouter,RouterProvider} from 'react-router';globalThis.x=[createBrowserRouter,RouterProvider]`,
 'capacitor core':`import {Capacitor,registerPlugin} from '@capacitor/core';globalThis.x=[Capacitor,registerPlugin]`,
 'idb':`import {openDB} from 'idb';globalThis.x=openDB`,
 'dayjs':`import d from 'dayjs';globalThis.x=d`,
 'ts-fsrs':`import {fsrs,createEmptyCard} from 'ts-fsrs';globalThis.x=[fsrs,createEmptyCard]`,
}
for(const [n,c] of Object.entries(T)){try{const r=await build({stdin:{contents:c,resolveDir:'.'},bundle:true,minify:true,write:false,format:'esm',target:'es2022',define:{'process.env.NODE_ENV':'"production"'},external:n=='react-router'?['react','react-dom']:[]});const b=r.outputFiles[0].contents;console.log(n.padEnd(30),(b.length/1024).toFixed(1),'KB, gzip',(gzipSync(b).length/1024).toFixed(1),', brotli',(brotliCompressSync(b).length/1024).toFixed(1))}catch(e){console.log(n,'LỖI',e.message.slice(0,150))}}
