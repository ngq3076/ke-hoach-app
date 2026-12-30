// Gom dist-xem thành một tệp HTML tự chạy, để gửi bấm thử: npm run xem
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
let html = readFileSync('dist-xem/index.html', 'utf8'), js = ''
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, f) => ((js += readFileSync(join('dist-xem', f), 'utf8')), ''))
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, f) => `<style>${readFileSync(join('dist-xem', f), 'utf8')}</style>`)
html = html.replace('</body>', () => `<script type="module">${js.replaceAll('</script', '<\\/script')}</script>\n</body>`)
writeFileSync('dist-xem/khung-app.html', html)
console.log(`dist-xem/khung-app.html ${(html.length / 1024).toFixed(0)} KB`)
