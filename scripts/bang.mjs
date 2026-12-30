// Dựng bảng tình trạng docs/BANG.md từ module.json và docs/phan.json. Đừng sửa tay BANG.md.
//   node scripts/bang.mjs          ghi lại bảng
//   node scripts/bang.mjs --xem    chỉ in ra
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { cacPhan, ROOT } from './phan.mjs'

const TRANG_THAI = { planned: 'Mới có đặc tả', designed: 'Đã vẽ', building: 'Đang làm', live: 'Dùng được', off: 'Tắt' }
const LOP = ['Khung', 'Tính năng', 'Dùng chung', 'Nội dung', 'Thử riêng']
export const bang = () => {
  const phan = cacPhan()
  return `# Bảng tình trạng
Tự sinh bằng \`node scripts/bang.mjs\`, đừng sửa tay. Đổi việc tiếp theo ở \`docs/phan.json\`; đổi trạng thái tính năng ở \`module.json\` của nó.

${LOP.map((lop) => `## ${lop}
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
${phan.filter((p) => p.lop === lop).map((p) => `| \`${p.id}\` | ${p.ten} | ${TRANG_THAI[p.trangThai] ?? p.trangThai} | ${p.viec} | \`${p.vung[0]}\` |`).join('\n')}`).join('\n\n')}
`
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (process.argv.includes('--xem')) console.log(bang())
  else writeFileSync(join(ROOT, 'docs/BANG.md'), bang()), console.log('Đã ghi docs/BANG.md')
}
