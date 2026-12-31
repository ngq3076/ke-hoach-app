// Dựng phần web của bản thử vào www/.
import { build } from 'esbuild'
import { copyFileSync, mkdirSync, rmSync } from 'node:fs'
rmSync('www', { recursive: true, force: true })
mkdirSync('www')
await build({ entryPoints: ['src/main.tsx'], bundle: true, minify: true, target: ['chrome100'], jsx: 'automatic', jsxImportSource: 'preact', loader: { '.woff2': 'file', '.woff': 'empty' }, outfile: 'www/main.js' })
copyFileSync('src/index.html', 'www/index.html')
