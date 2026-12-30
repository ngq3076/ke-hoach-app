// Dựng phần web của bản thử vào www/.
import { build } from 'esbuild'
import { copyFileSync, mkdirSync, rmSync } from 'node:fs'
rmSync('www', { recursive: true, force: true })
mkdirSync('www')
await build({ entryPoints: ['src/main.ts'], bundle: true, minify: true, target: 'es2022', outfile: 'www/main.js' })
copyFileSync('src/index.html', 'www/index.html')
