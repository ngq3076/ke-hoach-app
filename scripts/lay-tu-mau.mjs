// Lấy 120 từ mẫu mức B (6 từ đầu mỗi chủ đề) từ kho đang phát hành, để app mở được khi chưa có mạng. Chạy lại khi kho đổi nhiều.
import { writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const NOI = 'https://raw.githubusercontent.com/ngq3076/dictionary/main/kho/', lay = async (t) => (await fetch(NOI + t)).json()
const m = await lay('moi-nhat.json'), dem = {}
const tu = (await Promise.all(m.packs.filter((p) => p.band === 'B').map((p) => lay(p.file)))).flat().filter((t) => (dem[t.t] = (dem[t.t] ?? 0) + 1) <= 6)
const ra = JSON.stringify({ chuDe: m.topics, tu })
writeFileSync(new URL('../src/modules/vocab/kho/mau.json', import.meta.url), ra)
console.log(tu.length, 'từ,', Object.keys(dem).length, 'chủ đề,', (gzipSync(ra).length / 1024).toFixed(1), 'KB nén')
