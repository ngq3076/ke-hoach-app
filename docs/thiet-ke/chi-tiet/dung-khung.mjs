// Dựng mọi khung từ thư mục nguon/, để điện thoại và web dùng chung một bộ logic thử.
// Chạy: node docs/thiet-ke/chi-tiet/dung-khung.mjs   (sửa nguon/ xong thì chạy lại)
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { KIEU, thay } from './nguon/khung/kieu.mjs'
const here = dirname(fileURLToPath(import.meta.url))
const dir = process.argv[2] || (existsSync(join(here, 'Main.dc.html')) ? here : join(here, '../project'))
// Main ghép từ thư mục nguon/: mỗi phần của app một thư mục, sửa màn nào thì chỉ mở tệp của màn đó. Đừng sửa thẳng Main.dc.html.
const source = (file) => (file.endsWith('.html') ? thay : String)(readFileSync(join(here, 'nguon', file), 'utf8'))
const ORDER = ['core/auth/dang-nhap', 'core/auth/quyen', 'core/reminders/man-khoa', 'khung/thanh-tren', 'today/hom-nay', 'calendar/lich', 'calendar/chi-tiet-buoi', 'calendar/them-sua-buoi', 'plan/ke-hoach', 'plan/chi-tiet-moc', 'plan/tao-sua-moc', 'plan/chi-tiet-viec', 'notes/ghi-chu', 'notes/soan-ghi-chu', 'core/search/tim-kiem', 'tools/tien-ich', 'tools/nhan', 'plan/mau-checklist', 'khung/muc-chinh', 'core/capture/ghi-nhanh', 'khung/bao']
const main = source('khung/dau.html') + ORDER.map((file) => source(`${file}.html`)).join('') + source('khung/cuoi.html').replace('@@LOGIC@@', () => source('khung/logic.js'))
writeFileSync(join(dir, 'Main.dc.html'), main)
const font = main.match(/<link rel="stylesheet"[^>]*>/)[0]
const page = (title, body, script) => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${font}
<style>body{margin:0}</style>
</helmet>
${body}
</x-dc>
${script}
</body>
</html>
`

// Mỗi màn một khung, tất cả là cùng một app mở sẵn ở màn đó.
const screens = { Onboarding: ['login', 'Đăng nhập, cấp quyền'], QuickCapture: ['capture', 'Ghi nhanh'], Reminder: ['lock', 'Nhắc hẹn'], Evening: ['night', 'Nhắc tối'], Calendar: ['calendar', 'Lịch tuần'], CalendarDay: ['day', 'Lịch theo ngày'], Event: ['event', 'Chi tiết buổi'], EventForm: ['eventForm', 'Thêm buổi'], Plan: ['plan', 'Kế hoạch'], Milestone: ['milestone', 'Mốc và checklist'], MilestoneForm: ['msForm', 'Tạo mốc'], Notes: ['notes', 'Ghi chú'], Tools: ['tools', 'Tiện ích'], Templates: ['templates', 'Mẫu checklist'], Labels: ['labels', 'Nhãn'] }
for (const [file, [start, title]] of Object.entries(screens)) {
  writeFileSync(join(dir, `${file}.dc.html`), page(title, `<div style="width: 390px; height: 844px; font-family: 'Be Vietnam Pro', system-ui, sans-serif; color: #18181b"><dc-import name="Main" start="${start}" hint-size="390px,844px"></dc-import></div>`, `<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>`))
}

// Web: lấy lại các khối của bản điện thoại, xếp thành 3 cột.
const block = (name) => {
  const m = main.match(new RegExp(`<!-- ${name} -->\\n([\\s\\S]*?)(?=\\n  <!-- |\\n</div>\\n</x-dc>)`))
  if (!m) throw new Error('Không thấy khối ' + name)
  return m[1].trimEnd()
}
const inner = (s) => s.slice(s.indexOf('>') + 1, s.lastIndexOf('</sc-if>'))
// Web rộng: hai khối đứng cạnh nhau, dãy nhãn xuống dòng thay vì cuộn ngang.
const wrap = (s) => s.replaceAll('overflow-x: auto; scrollbar-width: none', 'flex-wrap: wrap')
const CU = 'padding: 24px 20px 104px; display: flex; flex-direction: column; gap: 32px'
const MOI = 'padding: 0 0 40px; display: flex; flex-wrap: wrap; align-items: flex-start; align-content: flex-start; gap: 24px 56px'
const wide = (s) => {
  let h = wrap(inner(s))
  if (!h.includes(CU)) throw new Error('Màn web: không thấy kiểu trang để đổi')
  h = h.replace(CU, MOI)
  h = h.replace(/^(\s*<div[^>]*>\s*)<header style="/, '$1<header style="flex: 1 1 100%; ')
  h = h.replace(/^(\s*<div[^>]*>\s*)<div style="/, '$1<div style="flex: 3 1 380px; min-width: 0; ')
  return h.replaceAll('<section style="', '<section style="flex: 2 1 300px; min-width: 0; ')
}
const panel = wrap(['Chi tiết buổi', 'Thêm, sửa buổi', 'Chi tiết mốc', 'Tạo, sửa mốc', 'Chi tiết việc', 'Soạn ghi chú', 'Tìm kiếm', 'Mẫu checklist', 'Nhãn'].map(block).join('\n'))
const capture = block('Ghi nhanh').match(/<section aria-label="Ghi nhanh"[\s\S]*<\/section>/)[0].replace('border-radius: 16px 16px 0 0', 'border-radius: 16px; width: min(520px, 100%); box-sizing: border-box')
const todo = block('Hôm nay')
const due = todo.match(/<section[^>]*>\s*<h2[^>]*>Sắp đến hạn[\s\S]*?<\/section>/)[0]
const list = todo.match(/<section[^>]*>\s*<h2[^>]*>Cần làm[\s\S]*?<\/section>/)[0]
const day = todo.match(/<section[^>]*>\s*<h2[^>]*>Lịch<[\s\S]*?<\/section>/)[0]
const body = thay(`<div style="position: relative; min-height: 100vh; box-sizing: border-box; display: flex; flex-wrap: wrap; background: #ffffff; color: #18181b; font-family: 'Be Vietnam Pro', system-ui, sans-serif; font-size: 15px; line-height: 1.45; font-variant-numeric: tabular-nums">
  <nav aria-label="Mục chính" style="flex: 1 1 184px; max-width: 100%; box-sizing: border-box; padding: 24px 12px; background: #fafafa; border-right: 1px solid #e9e9ec; display: flex; flex-direction: column; gap: 2px">
    <button type="button" onClick="{{ openCapture }}" style="min-height: 44px; margin-bottom: 12px; padding: 0 12px; border: 1px solid #d3d4d9; border-radius: 10px; background: #ffffff; color: #18181b; font: inherit; font-weight: 600; text-align: left; display: flex; align-items: center; gap: 12px; cursor: pointer">[[i-cong]]Ghi nhanh</button>
    <sc-for list="{{ webNav }}" as="n" hint-placeholder-count="5"><button type="button" aria-current="{{ n.cur }}" onClick="{{ n.go }}" style="min-height: 44px; padding: 0 12px; border: 0; border-radius: 10px; background: {{ n.bg }}; color: {{ n.fg }}; font: inherit; font-weight: {{ n.fw }}; text-align: left; display: flex; align-items: center; gap: 12px; cursor: pointer"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="{{ n.d }}"/></svg>{{ n.label }}</button></sc-for>
    <button type="button" onClick="{{ goSearch }}" style="min-height: 44px; padding: 0 12px; border: 0; border-radius: 10px; background: transparent; color: #18181b; font: inherit; text-align: left; display: flex; align-items: center; gap: 12px; cursor: pointer">[[i-tim]]Tìm</button>
  </nav>
  <main style="flex: 999 1 560px; min-width: 0; box-sizing: border-box; padding: 24px 32px; display: flex; flex-direction: column; gap: 24px">
    <sc-if value="{{ web.today }}" hint-placeholder-val="{{ true }}">
      <header style="[[dau]]"><h1 style="[[h1]]">Thứ Ba, 29/12</h1></header>
      <div style="display: flex; flex-wrap: wrap; gap: 32px 56px"><div style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 32px">${day}
      ${due}</div><div style="flex: 1 1 320px; min-width: 0">${list}</div></div>
    </sc-if>
    <sc-if value="{{ web.calendar }}" hint-placeholder-val="{{ false }}">
      <header style="[[dau]]; flex-wrap: wrap"><div style="display: flex; align-items: center; gap: 4px"><h1 style="[[h1]]; margin-right: 8px">{{ weekLabel }}</h1><button type="button" onClick="{{ prevWeek }}" aria-label="Tuần trước" style="[[nut-icon]]">[[i-trai]]</button><button type="button" onClick="{{ nextWeek }}" aria-label="Tuần sau" style="[[nut-icon]]">[[i-phai]]</button><sc-if value="{{ offWeek }}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{ thisWeek }}" style="[[nut-chu]]; min-height: 44px; padding: 0 8px">Tuần này</button></sc-if></div><button type="button" onClick="{{ newEvent }}" style="[[nut-chinh]]; min-height: 44px">Thêm buổi</button></header>
      <sc-if value="{{ gridClash }}" hint-placeholder-val="{{ false }}"><p role="status" style="margin: 0; [[loi]]">{{ gridClashText }}</p></sc-if>
      <div style="overflow-x: auto"><div style="min-width: 600px; padding: 0 0 16px 48px">
        <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr))"><sc-for list="{{ gridDays }}" as="d" hint-placeholder-count="7"><div style="padding: 0 8px 10px; color: {{ d.fg }}"><span style="display: block; font-size: 13px">{{ d.dow }}</span><span style="display: block; font-weight: 600">{{ d.dm }}</span></div></sc-for></div>
        <div style="position: relative; height: 680px">
          <sc-for list="{{ gridHours }}" as="h" hint-placeholder-count="9"><div style="position: absolute; left: 0; right: 0; top: {{ h.top }}; border-top: 1px solid #f0f0f2"><span style="position: absolute; left: -48px; top: -9px; font-size: 12px; color: #62646c">{{ h.label }}</span></div></sc-for>
          <div style="position: absolute; inset: 0; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr))"><sc-for list="{{ gridDays }}" as="d" hint-placeholder-count="7"><div style="position: relative"><sc-for list="{{ d.blocks }}" as="b" hint-placeholder-count="1"><button type="button" onClick="{{ b.open }}" style="position: absolute; top: {{ b.top }}; height: {{ b.height }}; left: {{ b.left }}; width: {{ b.width }}; box-sizing: border-box; overflow: hidden; border: 0; border-radius: 8px; padding: 6px 8px; background: {{ b.bg }}; color: {{ b.fg }}; font: inherit; font-size: 13px; line-height: 1.3; text-align: left; display: flex; flex-direction: column; justify-content: flex-start; cursor: pointer"><span style="font-weight: 600">{{ b.title }}</span><span style="font-size: 12px">{{ b.meta }}</span></button></sc-for></div></sc-for></div>
        </div>
      </div></div>
    </sc-if>
    <sc-if value="{{ web.plan }}" hint-placeholder-val="{{ false }}">${wide(block('Kế hoạch'))}</sc-if>
    <sc-if value="{{ web.notes }}" hint-placeholder-val="{{ false }}">${wide(block('Ghi chú'))}</sc-if>
    <sc-if value="{{ web.tools }}" hint-placeholder-val="{{ false }}">
      <div style="max-width: 640px; [[muc]]; gap: 16px"><header style="[[dau]]"><h1 style="[[h1]]">Tiện ích</h1></header><div style="[[muc]]">
        <button type="button" onClick="{{ goLabels }}" style="[[hang]]; cursor: pointer"><span style="[[gian]]">Nhãn</span>[[i-vao]]</button>
        <button type="button" onClick="{{ goTemplates }}" style="[[hang]]; cursor: pointer"><span style="[[gian]]">Mẫu checklist</span>[[i-vao]]</button>
        <div style="[[hang]]"><span style="[[gian]]">Điện thoại</span><span style="font-size: 13px; color: #62646c">{{ phoneText }}</span></div></div></div>
    </sc-if>
    <sc-if value="{{ hasToast }}" hint-placeholder-val="{{ false }}"><div role="status" style="position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); min-height: 48px; padding: 0 8px 0 16px; border-radius: 10px; background: #18181b; color: #ffffff; display: flex; align-items: center; gap: 8px"><span>{{ toastText }}</span><sc-if value="{{ canUndo }}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{ undo }}" style="min-height: 44px; padding: 0 8px; border: 0; background: transparent; color: #ffffff; font: inherit; font-weight: 600; cursor: pointer">Hoàn tác</button></sc-if></div></sc-if>
  </main>
  <sc-if value="{{ isSub }}" hint-placeholder-val="{{ false }}">
    <aside aria-label="Chi tiết" style="flex: 1 1 360px; min-width: 0; box-sizing: border-box; padding-top: 12px; background: #ffffff; border-left: 1px solid #e9e9ec; display: flex; flex-direction: column">
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 4px 8px 4px 20px"><h2 style="margin: 0; font-size: 17px; font-weight: 600">{{ subTitle }}</h2><button type="button" onClick="{{ closePanel }}" aria-label="Đóng" style="[[nut-icon]]">[[i-dong]]</button></div>
${panel}
    </aside>
  </sc-if>
  <sc-if value="{{ capOpen }}" hint-placeholder-val="{{ false }}"><div style="position: absolute; inset: 0; background: rgba(24, 24, 27, 0.4); padding: 80px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 12px">${capture}<button type="button" onClick="{{ closeCapture }}" style="[[nut-phu]]">Đóng</button></div></sc-if>
</div>`)
const code = main.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1]
const web = code.replace('  renderVals() {', '  phoneVals() {').replace(/\}\s*$/, `
  // Phần riêng của web
  renderVals() {
    const v = this.phoneVals(), S = this.state, scr = this.screen(), tabs = ['today', 'calendar', 'plan', 'notes', 'tools'];
    const tab = tabs.includes(scr) ? scr : [...S.hist].reverse().find((x) => tabs.includes(x)) || { event: 'calendar', eventForm: 'calendar', milestone: 'plan', msForm: 'plan', note: 'notes', templates: 'tools', labels: 'tools' }[scr] || 'today';
    const mon = this.add(S.day, -this.dow(S.day)), H = 40;
    const gridDays = [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = this.add(mon, i); return { dow: i < 6 ? 'Thứ ' + (i + 2) : 'CN', dm: this.dm(x), fg: x === this.TODAY ? '#1d4ed8' : '#18181b', blocks: this.occ(x).map((e) => { const second = e.clash && (e.clash.start < e.start || (e.clash.start === e.start && e.clash.id < e.id)); return { ...this.evRow(e), title: e.clash ? e.title : this.evName(e), meta: e.clash ? e.start : e.start + '–' + e.end, top: (this.min(e.start) - 360) / 60 * H + 'px', height: Math.max(40, (this.min(e.end) - this.min(e.start)) / 60 * H) + 'px', left: second ? '50%' : '2px', width: e.clash ? '48%' : 'calc(100% - 4px)' }; }) }; });
    const clash = [0, 1, 2, 3, 4, 5, 6].flatMap((i) => this.occ(this.add(mon, i)).filter((e) => e.clash)).slice(0, 1);
    const sent = (id) => String(id).includes('-') ? 'Điện thoại chưa nhận' : '';
    return { ...v, web: Object.fromEntries(tabs.map((k) => [k, k === tab])), webNav: v.nav.map((n, i) => { const on = tabs[i] === tab; return { ...n, bg: on ? '#ececef' : 'transparent', fg: '#18181b', fw: on ? '600' : '400', cur: on ? 'page' : undefined }; }), closePanel: () => this.tab(tab),
      gridDays, gridHours: Array.from({ length: 9 }, (_, i) => ({ top: i * 2 * H + 'px', label: String(6 + i * 2).padStart(2, '0') + ':00' })), gridClash: !!clash.length, gridClashText: clash.length ? this.full(clash[0].on) + ': ' + this.evName(clash[0]) + ' trùng giờ với ' + this.evName(clash[0].clash) : '',
      ev: { ...v.ev, remind: v.ev.remind === 'Không nhắc' || !sent(S.evId) ? v.ev.remind : v.ev.remind + ', ' + sent(S.evId) }, tk: { ...v.tk, status: v.tk.done || !v.tk.due || !v.tk.time ? v.tk.status : v.tk.status || sent(S.taskId) },
      offWeek: mon !== this.add(this.TODAY, -this.dow(this.TODAY)), phoneText: 'Đồng bộ lúc 16:18' };
  }
}
`)
writeFileSync(join(dir, 'WebCalendar.dc.html'), page('Web, lịch tuần', body, `<script type="text/x-dc" data-dc-script data-props='{"start":{"editor":"enum","default":"calendar","options":["today","calendar","event","plan","notes","tools"],"section":"Bấm thử"},"$preview":{"width":1280,"height":860}}'>${web.replaceAll("this.props.start ?? 'today'", "this.props.start ?? 'calendar'").replace('S.screen ?? this.props.start;', "S.screen ?? this.props.start ?? 'calendar';")}</script>`))
for (const [file, start, title] of [['WebToday', 'today', 'Web, Hôm nay'], ['WebEvent', 'event', 'Web, chi tiết buổi']]) {
  writeFileSync(join(dir, `${file}.dc.html`), page(title, `<div style="font-family: 'Be Vietnam Pro', system-ui, sans-serif; color: #18181b"><dc-import name="WebCalendar" start="${start}" hint-size="100%,960px"></dc-import></div>`, `<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1280,"height":960}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>`))
}
console.log(`Đã dựng ${Object.keys(screens).length + 3} khung`)
