// Gom dist-xem thành một tệp HTML tự chạy, để gửi bấm thử: npm run xem
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
let html = readFileSync('dist-xem/index.html', 'utf8'), js = ''
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, f) => ((js += readFileSync(join('dist-xem', f), 'utf8')), ''))
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, f) => `<style>${readFileSync(join('dist-xem', f), 'utf8')}</style>`)
html = html.replace(/<title>.*?<\/title>/, '<title>Khung app kế hoạch</title>\n<meta name="claude:search" content="Bản bấm thử khung app kế hoạch cá nhân: menu 5 mục Hôm nay, Lịch, Kế hoạch, Ghi chú, Tiện ích, bấm để chuyển trang. Các trang còn trống, chưa có tính năng. Nền xanh xám nhạt, chữ đậm, điện thoại có menu dưới, máy tính có menu bên trái.">')
html = html.replace('</body>', () => `<script type="module">${js.replaceAll('</script', '<\\/script')}</script>\n</body>`)
writeFileSync('dist-xem/khung-app.html', html)
console.log(`dist-xem/khung-app.html ${(html.length / 1024).toFixed(0)} KB`)
