// Thử logic bản bấm thử đợt 1 (điện thoại và web). Chạy: node docs/thiet-ke/chi-tiet/thu-man-hinh.cjs
const fs = require('fs'), path = require('path')
const dir = process.argv[2] || (fs.existsSync(path.join(__dirname, 'Main.dc.html')) ? __dirname : path.join(__dirname, '../project'))
const load = (file, props = {}) => {
  const html = fs.readFileSync(path.join(dir, file), 'utf8')
  const code = html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1]
  class DCLogic { constructor() { this.props = {} } setState(n) { this.state = { ...this.state, ...n } } }
  const c = new (new Function('DCLogic', code + '; return Component;')(DCLogic))(); c.props = props
  return { c, v: () => c.renderVals(), markup: html.match(/<x-dc>([\s\S]*)<\/x-dc>/)[1] }
}
let pass = 0, fail = 0
const ok = (name, cond, got) => { cond ? pass++ : (fail++, console.log('TRƯỢT:', name, got ?? '')) }
const eq = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), `ra ${JSON.stringify(got)}, cần ${JSON.stringify(want)}`)
const ev = (value) => ({ target: { value } })

// 1. Mọi chỗ trống trong khung đều có giá trị, ở mọi màn
const holes = (file, start) => {
  const { v, markup } = load(file, { start }), vals = v(), scope = {}
  const get = (p) => { const [r, ...rest] = p.split('.'); return rest.reduce((x, k) => x?.[k], r in scope ? scope[r] : vals[r]) }
  for (const m of markup.matchAll(/<sc-for list="\{\{ (\S+) \}\}" as="(\w+)"|\{\{ ([\w.$]+) \}\}/g)) {
    if (m[1]) { const l = get(m[1]); ok(`${file}/${start}: danh sách ${m[1]}`, Array.isArray(l)); scope[m[2]] = l?.[0]; if (!l?.length) scope[m[2]] = null; continue }
    const root = m[3].split('.')[0]; if (/^(true|false)$/.test(m[3]) || (root in scope && !scope[root]) || /\.cur$/.test(m[3])) continue
    ok(`${file}/${start}: {{ ${m[3]} }} trống`, get(m[3]) !== undefined)
  }
}
for (const s of ['login', 'perms', 'today', 'calendar', 'day', 'event', 'eventForm', 'plan', 'milestone', 'msForm', 'notes', 'note', 'search', 'tools', 'templates', 'lock', 'night', 'capture']) holes('Main.dc.html', s)
for (const s of ['today', 'calendar', 'event', 'plan', 'notes', 'tools']) holes('WebCalendar.dc.html', s)

// 2. Đọc câu gõ nhanh
const P = load('Main.dc.html').c, p = (s) => { const r = P.parse(s); return [r.type, r.title, r.date, r.time] }
eq('thứ 5 tuần sau', p('thứ 5 tuần sau 14h nộp báo cáo'), ['ms', 'Nộp báo cáo', '2027-01-07', '14:00'])
eq('không dấu', p('thu 5 tuan sau 14h nop bao cao'), ['ms', 'Nop bao cao', '2027-01-07', '14:00'])
eq('mai 7h', p('mai 7h trả sách'), ['task', 'Trả sách', '2026-12-30', '07:00'])
eq('không có giờ', p('mua mực in'), ['task', 'Mua mực in', '', ''])
eq('chiều mai', p('chiều mai 2h họp nhóm'), ['event', 'Họp nhóm', '2026-12-30', '14:00'])
eq('8h tối nay', p('tối nay 8h gọi về nhà'), ['task', 'Gọi về nhà', '2026-12-29', '20:00'])
eq('giờ rưỡi', p('7 giờ rưỡi tối thứ 6 xem phim'), ['task', 'Xem phim', '2027-01-01', '19:30'])
eq('ngày/tháng đã qua sang năm sau', p('nộp đề cương 5/1 14h30'), ['ms', 'Nộp đề cương', '2027-01-05', '14:30'])
eq('ngày không có thật thì để trống', p('nộp bài 31/2')[2], '')
eq('thứ sáu bằng chữ', p('thứ sáu thi môn A')[2], '2027-01-01')
eq('thì không phải thi', p('mai thì gọi Nam')[0], 'task')
eq('tên Mai không phải ngày mai', p('gặp Mai')[2], '')
eq('"tôi" không phải tối', p('mai 7h tôi học nhóm')[3], '07:00')
eq('chủ nhật', p('cn dọn phòng')[2], '2027-01-03')
eq('ý tưởng', p('ý tưởng: đếm giờ học').slice(0, 2), ['note', 'Đếm giờ học'])
ok('cuối tuần thì hỏi lại', P.parse('cuối tuần đi chơi').sure === false && P.parse('cuối tuần đi chơi').date === '2027-01-02')

// 3. Năm việc bấm thử
let { c, v } = load('Main.dc.html')
v().openCapture(); v().setCap(ev('thứ 5 tuần sau 14h nộp bài')); v().saveCap(); v().saveMs()
ok('1. ghi hạn', v().is.milestone && v().ms.title === 'Nộp bài' && v().ms.steps.length === 5, v().ms.title)
v().nav[0].go(); ok('1. hạn mới hiện ở Hôm nay', v().due.some((d) => d.title === 'Nộp bài' && d.num === '9'))
v().nav[1].go(); ok('2. lịch dạy hôm nay', v().weekDays.find((d) => d.name.includes('29/12')).rows.some((r) => r.title === 'Web FE · trợ giảng'))
v().newMs ? (v().nav[2].go(), v().newMs()) : 0
v().typeChips[1].pick(); v().gset.title(ev('Thi môn A')); v().gset.date(ev('2026-12-31')); ok('3. mốc gần thì báo dồn bước', v().squeezed)
v().gsteps[0].remove(); v().saveMs(); ok('3. bỏ được bước', v().ms.steps.length === 4); v().ms.steps[0].toggle(); ok('3. đánh dấu bước', v().ms.progress.startsWith('Đã xong 1/4'))
;({ c, v } = load('Main.dc.html', { start: 'lock' }))
v().lockSnooze(); ok('4. hoãn 15 phút', v().lockResult && v().lockMsg.includes('17:15')); v().openApp(); ok('4. Hôm nay thấy giờ mới', v().todo.some((t) => t.sub.includes('17:15')))
v().nav[3].go(); v().newNote(); v().nt.save(); ok('5. ghi chú trống thì không lưu', v().is.note)
v().nt.setTitle(ev('Điểm danh')); v().nt.save(); ok('5. ghi chú mới đứng đầu', v().is.notes && v().noteList[0].title === 'Điểm danh')
v().setNq(ev('bao cao')); ok('tìm ghi chú không dấu', v().noteList.length === 1)

// 4. Lịch: A học bù, B lặp tháng, C trùng giờ
;({ c, v } = load('Main.dc.html'))
const on = (d) => c.occ(d).map((e) => c.evName(e))
ok('C. trùng giờ báo hai bên', c.occ('2027-01-02').every((e) => e.clash) && c.occ('2027-01-02').length === 2)
c.go('event', { evId: 'e1', evDate: '2027-01-04' }); v().evOff()
ok('A. nghỉ một buổi, tuần sau còn', !on('2027-01-04').includes('Môn A') && on('2027-01-11').includes('Môn A')); v().undo(); ok('A. hoàn tác', on('2027-01-04').includes('Môn A'))
c.go('event', { evId: 'e1', evDate: '2027-01-04' }); v().evOnly(); v().set.end(ev('06:00')); v().saveEvent(); ok('giờ kết thúc sớm hơn', v().hasErr && v().is.eventForm)
v().set.date(ev('2027-01-05')); v().set.start(ev('09:00')); v().set.end(ev('11:00')); v().saveEvent()
ok('A. dời riêng một buổi', !on('2027-01-04').includes('Môn A') && on('2027-01-05').includes('Môn A') && on('2027-01-11').includes('Môn A'))
c.go('event', { evId: 'e2', evDate: '2026-12-29' }); v().evMakeup(); v().saveEvent(); ok('A. buổi bù', on('2026-12-30').includes('Môn B (bù)') && !on('2027-01-06').includes('Môn B (bù)'))
v().newEvent(); v().set.title(ev('Họp lớp')); v().set.date(ev('2027-01-31')); v().set.repeat(ev('month')); v().set.until(ev('2027-06-30')); v().saveEvent()
ok('B. lặp tháng, thiếu ngày 31', on('2027-02-28').includes('Họp lớp') && on('2027-03-31').includes('Họp lớp') && !on('2027-03-28').includes('Họp lớp'))
v().newEvent(); v().set.title(ev('Sinh nhật')); v().set.date(ev('2027-03-02')); v().set.repeat(ev('year')); v().set.until(ev('')); v().saveEvent(); ok('B. lặp năm', on('2029-03-02').includes('Sinh nhật') && !on('2029-04-02').includes('Sinh nhật'))
ok('hết hạn lặp thì thôi', !on('2027-01-18').includes('Môn A') && on('2027-01-11').includes('Môn A'))

// 5. Mốc, quyền, nhắc tối, ý tưởng, xóa
v().nav[2].go(); v().msList[0].open(); v().msEdit(); v().gset.date(ev('2026-12-20')); v().saveMs(); ok('mốc đã qua thì báo', v().hasErr)
v().gset.date(ev('2027-01-10')); v().saveMs(); ok('dời mốc, giữ bước đã xong', v().ms.steps.filter((s) => s.done).length === 2 && v().ms.steps[2].on === '2027-01-08')
v().msDelete(); ok('xóa mốc', v().msList.length === 1); v().undo(); ok('hoàn tác xóa', v().msList.length === 2)
ok('D. mai có gì', load('Main.dc.html', { start: 'night' }).v().nightRows.length === 3, load('Main.dc.html', { start: 'night' }).v().nightRows)
ok('chặn thông báo thì báo đỏ', load('Main.dc.html', { quyen: 'chan-thong-bao' }).v().warnTitle.includes('chặn')); ok('đủ quyền thì không báo', !load('Main.dc.html').v().warn)
;({ c, v } = load('Main.dc.html', { start: 'login' })); v().login(); v().sendTest(); ok('thử nhắc khi bị chặn', v().testText.includes('chặn') && !v().testSent); v().permRows[0].toggle(); v().sendTest(); ok('thử nhắc khi đã cấp', v().testSent); v().enter(); ok('Để sau vẫn vào app', v().is.today && v().warn)
v().nav[3].go(); v().ideaList[0].make(); ok('ý thành việc', v().ideaList.length === 1 && v().allTasks.some((t) => t.title === 'Nhắc đóng học phí'))
v().goSearch(); v().setQ(ev('BAO CAO')); ok('tìm chung', v().found.length === 2, v().found.length); v().setQ(ev('zzz')); ok('không thấy', v().foundText.includes('Không'))
v().found; c.setState({ data: { ...c.state.data, events: [], ms: [], tasks: [], notes: [], ideas: [] } }); for (const s of ['today', 'calendar', 'plan', 'milestone', 'event', 'task', 'notes']) { c.tab(s); try { v(); pass++ } catch (e) { fail++; console.log('TRƯỢT: chưa có dữ liệu', s, e.message) } }

ok('lịch theo ngày', load('Main.dc.html', { start: 'day' }).v().dayMode && load('Main.dc.html').v().weekMode)

// 6. Web
;({ c, v } = load('WebCalendar.dc.html'))
ok('web mở ở Lịch, có báo trùng', v().web.calendar && v().gridClash); v().gridDays[1].blocks[1].open(); ok('web mở chi tiết bên phải', v().isSub && v().web.calendar && v().ev.remind.includes('Điện thoại đã nhận'))
v().closePanel(); v().openCapture(); v().setCap(ev('mai 7h trả sách')); v().saveCap(); const nt = v().allTasks.find((t) => t.title === 'Trả sách'); nt.open(); ok('web: mục mới chờ điện thoại nhận', v().tk.status.includes('chưa thấy'))
// 7. Học tiếng Anh: hai mục, từ mới mỗi ngày, chi tiết từ, cài đặt, thẻ
for (const s of ['home', 'it', 'word', 'settings', 'card']) holes('English.dc.html', s)
const VIET = /[ăâđêôơưàảãạằẳẵặắầẩẫậấèẻẽẹềểễệếìỉĩịòỏõọồổỗộốờởỡợớùủũụừửữựứỳỷỹỵý]/i
;({ c, v } = load('English.dc.html'))
ok('hai mục, mở ở Tiếng Anh', v().sets.length === 2 && v().sets[0].on && v().newTitle === 'New Vocab' && v().today.length === 5)
v().sets[1].pick(); ok('sang Chuyên ngành CNTT', v().newTitle === 'New IT Vocab' && v().today.length === 3 && v().groups.length === 5)
const gone = v().today[0].w; v().today[0].known(); ok('Đã biết thì đổi từ khác, vẫn đủ số', v().today.length === 3 && !v().today.some((t) => t.w === gone))
v().groups[1].topics[0].open(); ok('mở chủ đề', v().is.topic && v().topicWords.length > 0); v().topicWords[0].open(); ok('mở từ trong chủ đề', v().is.word); v().back(); v().back(); ok('lùi hai lần về đúng mục', v().is.home && v().sets[1].on)
v().goSettings(); for (let i = 0; i < 40; i++) v().blocks[1].more(); ok('tối đa 30', v().blocks[1].count === 30 && v().blocks[0].count === 5)
for (let i = 0; i < 40; i++) v().blocks[1].less(); ok('0 là tắt', v().blocks[1].count === 0); v().back(); ok('mục tắt thì báo, không trống trơn', v().isOff && !v().today.length)
v().sets[0].pick(); ok('tắt mục này không ảnh hưởng mục kia', v().today.length === 5)
v().goSettings(); v().blocks[0].levels[0].pick(); v().blocks[0].toggle(); v().blocks[0].topics[2].pick(); v().back(); ok('lọc theo mức và chủ đề', v().today.length > 0 && v().today.every((t) => t.topic === v().groups[0].topics[2].name && t.lv[0] === 'A')); ok('thiếu từ thì nói rõ', v().isShort)
v().setQ(ev('BRANCH')); ok('tra cả hai bộ', v().found.length === 2 && v().found[0].set !== v().found[1].set); v().found.find((r) => r.set === 'Tiếng Anh').open(); ok('có lối sang nghĩa CNTT', v().hasOther && v().otherVi.includes('nhánh')); v().goOther(); ok('nghĩa CNTT riêng', v().setName === 'Chuyên ngành CNTT' && v().k.has)
v().back(); v().back(); v().setQ(ev('zzz')); ok('không thấy', !v().found.length && v().foundText.includes('không có'))
let cau = 0; for (const set of ['en', 'it']) for (const e of c.DATA[set].words) { const d = c.detail(set, e.w); const all = [...d.m.flatMap((g) => g.list.map((s) => s.en)), ...d.k.rows.map((r) => r.said)].filter(Boolean); cau += all.length; ok(`${set} ${e.w}: có câu, không câu nào tiếng Việt`, all.length && !all.some((s) => VIET.test(s))); ok(`${set} ${e.w}: có nghĩa, phiên âm`, d.m[0].list[0].vi && !d.sound.includes('undefined')) }
const chiTiet = (set, w) => c.detail(set, w)
ok('desert nhắc dessert', JSON.stringify(chiTiet('en', 'desert').c).includes('dessert')); ok('discuss có lỗi hay mắc', chiTiet('en', 'discuss').errs[0].good === 'discuss the plan')
ok('deploy đủ mọi phần', ((d) => d.hasC && d.hasG && d.hasF && d.k.has)(chiTiet('it', 'deploy')))
ok('thẻ có hai dòng', load('English.dc.html', { start: 'card' }).v().card.length === 2)
console.log(`${pass} đạt, ${fail} trượt`); process.exit(fail ? 1 : 0)
