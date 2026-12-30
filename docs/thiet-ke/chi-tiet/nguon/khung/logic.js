class Component extends DCLogic {
  state = {
    data: {
      events: [
        { id: 'e1', title: 'Môn A', role: 'hoc', date: '2026-12-21', start: '07:00', end: '09:30', room: 'Phòng X', repeat: 'week', until: '2027-01-17', rem: [{ n: 30, u: 'm' }] },
        { id: 'e2', title: 'Môn B', role: 'hoc', date: '2026-12-22', start: '12:30', end: '15:00', room: 'Phòng Y', repeat: 'week', until: '2027-01-17', rem: [{ n: 30, u: 'm' }] },
        { id: 'e3', title: 'Web FE', role: 'day', kind: 'tro', date: '2026-12-22', start: '18:00', end: '20:30', room: 'Lớp Web FE', repeat: 'week', until: '2027-01-17', rem: [{ n: 1, u: 'h' }] },
        { id: 'e4', title: 'Môn C', role: 'hoc', date: '2026-12-23', start: '09:30', end: '11:30', room: 'Phòng X', repeat: 'week', until: '2027-01-17', rem: [{ n: 30, u: 'm' }] },
        { id: 'e5', title: 'Môn E', role: 'hoc', date: '2026-12-25', start: '07:00', end: '09:30', room: 'Phòng Z', repeat: 'week', until: '2027-01-17', rem: [{ n: 30, u: 'm' }] },
        { id: 'e6', title: 'Môn D', role: 'hoc', date: '2026-12-26', start: '07:00', end: '11:00', room: 'Phòng Y', repeat: 'week', until: '2027-01-17', rem: [{ n: 30, u: 'm' }] },
        { id: 'e7', title: 'Web FE', role: 'day', kind: 'chinh', date: '2027-01-02', start: '10:00', end: '12:00', room: 'Lớp Web FE', repeat: 'none', until: '', rem: [{ n: 1, u: 'h' }] }
      ],
      ms: [
        { id: 'm1', title: 'Nộp báo cáo đồ án', type: 'nop', date: '2026-12-31', time: '14:00', steps: [{ t: 'Chốt dàn ý', off: 6, u: 'd', at: '20:00', done: true }, { t: 'Viết bản nháp', off: 4, u: 'd', at: '20:00', done: true }, { t: 'Rà soát, chạy thử', off: 2, u: 'd', at: '20:00', done: false }, { t: 'Đóng gói, nộp thử', off: 1, u: 'd', at: '20:00', done: false }, { t: 'Nộp', off: 0, u: 'm', done: false }] },
        { id: 'm2', title: 'Đứng chính buổi Web FE', type: 'day', date: '2027-01-02', time: '10:00', steps: [{ t: 'Soạn nội dung', off: 3, u: 'd', at: '20:00', done: false }, { t: 'Soạn code demo', off: 2, u: 'd', at: '20:00', done: false }, { t: 'Chạy thử', off: 1, u: 'd', at: '20:00', done: false }, { t: 'Đến lớp, mở máy', off: 15, u: 'm', done: false }, { t: 'Đứng lớp', off: 0, u: 'm', done: false }] }
      ],
      tasks: [
        { id: 't1', title: 'Soạn 5 câu quiz cho tối nay', due: '2026-12-29', time: '17:00', done: false },
        { id: 't2', title: 'Gửi slide cho lớp', due: '2026-12-28', time: '20:00', done: false },
        { id: 't3', title: 'Trả sách thư viện', due: '2027-01-04', time: '08:00', done: false, web: true }
      ],
      notes: [
        { id: 'n1', title: 'Ý cho bài live-code buổi tới', body: 'Bắt đầu từ form trống, thêm kiểm lỗi từng ô.\nĐể 10 phút cuối cho câu hỏi.', role: 'day', ms: 'm2' },
        { id: 'n2', title: 'Dàn ý báo cáo đồ án', body: 'Vấn đề, cách làm, kết quả, việc còn thiếu.', role: 'hoc', ms: 'm1' }
      ],
      ideas: [{ id: 'i1', t: 'Nhắc đóng học phí' }, { id: 'i2', t: 'Đếm giờ tập trung' }],
      labels: [{ id: 'hoc', n: 'Học', c: 0 }, { id: 'day', n: 'Dạy', c: 1 }, { id: 'duan', n: 'Dự án', c: 2 }],
      types: [{ id: 'nop', n: 'Nộp bài' }, { id: 'thi', n: 'Thi' }, { id: 'day', n: 'Buổi dạy' }],
      tpl: {
        nop: [{ t: 'Chốt dàn ý', off: 6, u: 'd', at: '20:00' }, { t: 'Viết bản nháp', off: 4, u: 'd', at: '20:00' }, { t: 'Rà soát, chạy thử', off: 2, u: 'd', at: '20:00' }, { t: 'Đóng gói, nộp thử', off: 1, u: 'd', at: '20:00' }, { t: 'Nộp', off: 0, u: 'm' }],
        thi: [{ t: 'Gom đề cương', off: 6, u: 'd', at: '20:00' }, { t: 'Ôn phần đầu', off: 4, u: 'd', at: '20:00' }, { t: 'Ôn phần còn lại', off: 2, u: 'd', at: '20:00' }, { t: 'Làm đề thử', off: 1, u: 'd', at: '20:00' }, { t: 'Ra khỏi nhà', off: 45, u: 'm' }, { t: 'Vào thi', off: 0, u: 'm' }],
        day: [{ t: 'Soạn nội dung', off: 3, u: 'd', at: '20:00' }, { t: 'Soạn code demo', off: 2, u: 'd', at: '20:00' }, { t: 'Chạy thử', off: 1, u: 'd', at: '20:00' }, { t: 'Đến lớp, mở máy', off: 15, u: 'm' }, { t: 'Đứng lớp', off: 0, u: 'm' }]
      }
    },
    hist: [], mode: null, day: '2026-12-29', evId: 'e3', evDate: '2026-12-29', msId: 'm1', taskId: 't1',
    noteForm: null, form: null, mform: null, capText: null, capOv: {}, nq: '', nrole: 'all', q: '', idea: '', tplType: 'nop', step: '',
    last: 'hoc', add: '', addText: '', newLabel: '', night: true, nightTime: '21:00', lockStep: 'open', lockMsg: '', testSent: false, err: '', toast: null, seq: 1
  };

  // Ngày, giờ
  TODAY = '2026-12-29'; NOW = '16:20';
  DOW = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
  // Màu nhãn: nền, chữ, chấm. Người dùng chọn màu trong bảng này, không gõ mã màu.
  MAU = [['#e9effe', '#1e3a8a', '#1d4ed8'], ['#fdeeda', '#6b2f00', '#d97706'], ['#e0f3e8', '#0e4d33', '#15803d'], ['#f1eafe', '#4c1d95', '#7c3aed'], ['#fde8ef', '#831843', '#db2777'], ['#ddf3f5', '#134e4a', '#0e7490']];
  role(id) {
    const l = this.state.data.labels.find((x) => x.id === id);
    if (!l) return { n: '', bg: '#f3f3f5', fg: '#18181b', dot: '#d3d4d9' };
    const [bg, fg, dot] = this.MAU[l.c]; return { n: l.n, bg, fg, dot };
  }
  // Đoán nhãn, mẫu từ tên mục; không thấy thì lấy nhãn dùng gần nhất.
  guess(list, text, other) { const t = ' ' + this.fold(text).replace(/[^a-z0-9]+/g, ' ') + ' '; return (list.find((x) => t.includes(' ' + this.fold(x.n).replace(/[^a-z0-9]+/g, ' ').trim() + ' ')) || {}).id ?? other; }
  lastLabel() { const L = this.state.data.labels; return L.some((x) => x.id === this.state.last) ? this.state.last : (L[0] || {}).id ?? ''; }
  ok(iso) { return /^\d{4}-\d{2}-\d{2}$/.test(iso || '') && !isNaN(new Date(iso + 'T00:00:00Z')); }
  d(iso) { return new Date(iso + 'T00:00:00Z'); }
  add(iso, n) { const x = this.d(iso); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
  diff(a, b) { return Math.round((this.d(b) - this.d(a)) / 864e5); }
  dow(iso) { return (this.d(iso).getUTCDay() + 6) % 7; }
  dm(iso) { return iso.slice(8) + '/' + iso.slice(5, 7); }
  full(iso) { return `${this.DOW[this.dow(iso)]} ${this.dm(iso)}` + (iso.slice(0, 4) === '2026' ? '' : '/' + iso.slice(0, 4)); }
  min(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }
  hm(n) { n = Math.max(0, Math.min(1439, n)); return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); }
  left(iso, time) {
    const n = this.diff(this.TODAY, iso);
    if (n === 0 && time) { const k = this.min(time) - this.min(this.NOW); return k === 0 ? 'bây giờ' : (k > 0 ? 'còn ' : 'quá ') + this.dur(Math.abs(k)); }
    return n === 0 ? 'hôm nay' : n < 0 ? `quá ${-n} ngày` : `còn ${n} ngày`;
  }
  dur(k) { return [Math.floor(k / 60) && `${Math.floor(k / 60)} giờ`, k % 60 && `${k % 60} phút`].filter(Boolean).join(' '); }
  // Lùi một giờ hẹn đi k phút (âm là tiến), tự sang ngày khác khi cần.
  shift(date, time, k) { const x = this.min(time) - k, d = Math.floor(x / 1440); return { on: this.add(date, d), time: this.hm(x - d * 1440) }; }
  fold(s) { return [...(s || '').normalize('NFC')].map((c) => { const f = c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('đ', 'd'); return f.length === 1 ? f : ' '; }).join(''); }

  // Buổi học, buổi dạy
  hits(e, date) {
    if (date < e.date || (e.repeat !== 'none' && e.until && date > e.until)) return false;
    if (e.repeat === 'week') return this.diff(e.date, date) % 7 === 0;
    if (e.repeat === 'none') return date === e.date;
    const last = this.d(this.add(date.slice(0, 8) + '01', 31).slice(0, 8) + '01'); last.setUTCDate(0);
    const day = Math.min(+e.date.slice(8), last.getUTCDate());
    return +date.slice(8) === day && (e.repeat === 'month' || date.slice(5, 7) === e.date.slice(5, 7));
  }
  occ(date, events = this.state.data.events) {
    const list = events.filter((e) => this.hits(e, date)).map((e) => ({ ...e, ...((e.ex || {})[date] || {}), on: date })).filter((e) => !e.off).sort((a, b) => a.start.localeCompare(b.start));
    return list.map((e) => ({ ...e, clash: list.find((o) => o.id !== e.id && o.start < e.end && e.start < o.end) }));
  }
  evName(e) { return e.title + (e.role === 'day' ? (e.kind === 'chinh' ? ', đứng chính' : ', trợ giảng') : ''); }
  evRow(e) {
    const r = this.role(e.role);
    return { start: e.start, end: e.end, dot: r.dot, ink: '#18181b', title: this.evName(e), meta: [r.n, e.room].filter(Boolean).join(', '), clash: e.clash ? `Trùng giờ với ${this.evName(e.clash)}` : '', bg: r.bg, fg: r.fg, open: () => this.go('event', { evId: e.id, evDate: e.on }) };
  }

  // Mốc
  // Bước: off là khoảng cách tới mốc, u là phút, giờ hay ngày, after là sau mốc, at là giờ riêng của bước tính theo ngày.
  stepRaw(m, s) {
    const n = s.after ? -s.off : s.off;
    if (s.u === 'd') return { on: this.add(m.date, -n), time: s.at || m.time || '' };
    return m.time ? this.shift(m.date, m.time, n * (s.u === 'h' ? 60 : 1)) : { on: m.date, time: '' };
  }
  // Mốc quá gần thì bước lỡ ngày dồn về hôm nay, không kèm giờ cũ.
  stepAt(m, s) { const x = this.stepRaw(m, s); return x.on < this.TODAY && !s.done && m.date >= this.TODAY ? { on: this.TODAY, time: '' } : x; }
  // Đặt lại bước theo ngày giờ cụ thể; bước tính bằng phút, giờ vẫn đi theo giờ của mốc.
  stepSet(m, s, on, time) {
    if (s.u !== 'd' && m.time && time) { const k = this.diff(on, m.date) * 1440 + this.min(m.time) - this.min(time); return { ...s, u: 'm', off: Math.abs(k), after: k < 0 }; }
    const n = this.diff(on, m.date); return { ...s, u: 'd', off: Math.abs(n), after: n < 0, at: time };
  }
  noTime(m, s) { return !m.time && s.u !== 'd' && !!s.off; }
  UNIT = { m: 'phút', h: 'giờ', d: 'ngày' };
  stepText(s) { return !s.off && !(s.u === 'd' && s.at) ? 'Đúng giờ' : (s.off ? `${s.after ? 'Sau' : 'Trước'} ${s.off} ${this.UNIT[s.u]}` : 'Cùng ngày') + (s.u === 'd' && s.at ? `, ${s.at}` : ''); }
  tplStep({ t, off, u, at, after }) { return { t, off, u, at, after }; }
  msView(m) {
    const key = (s) => { const x = this.stepRaw(m, s); return x.on + (x.time || '99'); };
    const steps = [...m.steps].map((s, i) => ({ ...s, i })).sort((a, b) => key(a).localeCompare(key(b)) || a.i - b.i).map((s) => {
      const { on, time } = this.stepAt(m, s), late = !s.done && (on < this.TODAY || (on === this.TODAY && !!time && time < this.NOW));
      return { ...s, on, time, dm: this.dm(on), bar: s.done ? '#1d4ed8' : '#e3e3e7', deco: s.done ? 'line-through' : 'none', fg: s.done ? '#62646c' : '#18181b', subFg: late || (!s.done && this.noTime(m, s)) ? '#b42318' : '#62646c',
        when: (on === this.TODAY ? 'Hôm nay' : this.full(on)) + (time ? ', ' + time : !s.done && this.noTime(m, s) ? ', chưa có giờ' : ''), toggle: () => this.put('ms', m.id, { steps: m.steps.map((x, k) => k === s.i ? { ...x, done: !x.done } : x) }) };
    });
    const n = steps.filter((s) => s.done).length;
    return { id: m.id, title: m.title, when: `${this.full(m.date)}${m.time ? ', ' + m.time : ''}`, left: this.left(m.date, m.time), steps, leftFg: this.diff(this.TODAY, m.date) <= 3 ? '#b42318' : '#62646c', progress: `${n}/${steps.length} bước`, open: () => this.go('milestone', { msId: m.id }) };
  }

  // Đổi dữ liệu và điều hướng
  screen() { const s = this.state.screen ?? this.props.start ?? 'today'; return { night: 'lock', capture: 'plan', day: 'calendar' }[s] || s; }
  go(screen, more = {}) { this.setState({ hist: [...this.state.hist, this.screen()].slice(-20), screen, err: '', toast: null, add: '', step: '', ...more }); }
  tab(screen) { this.setState({ screen, hist: [], err: '', toast: null }); }
  back() { const h = [...this.state.hist]; const s = h.pop() || 'today'; this.setState({ screen: s, hist: h, err: '', form: null, mform: null, noteForm: null }); }
  put(key, id, patch) { this.setState({ data: { ...this.state.data, [key]: this.state.data[key].map((x) => x.id === id ? { ...x, ...patch } : x) } }); }
  change(key, list, text, more = {}) { this.setState({ data: { ...this.state.data, [key]: list }, toast: { text, prev: this.state.data }, err: '', ...more }); }
  id(p) { return p + '-' + this.state.data[{ e: 'events', m: 'ms', t: 'tasks', n: 'notes', i: 'ideas', l: 'labels', k: 'types' }[p]].length + '-' + Math.random().toString(36).slice(2, 7); }

  chips(items, cur, pick) {
    return items.map(([k, label]) => { const on = k === cur; return { label, on, bg: on ? '#ffffff' : 'transparent', fg: on ? '#18181b' : '#62646c', pick: () => pick(k) }; });
  }

  // Dãy nhãn: đang chọn thì tô nền; có chấm màu nếu là nhãn.
  tags(items, cur, pick) { return items.map((x) => { const on = x.id === cur; return { label: x.n, on, dot: x.c === undefined ? '' : this.MAU[x.c][2], bg: on ? '#ececef' : 'transparent', fg: on ? '#18181b' : '#62646c', pick: () => pick(x.id) }; }); }

  // Đọc một câu gõ nhanh. Không chắc thì để trống.
  parse(input) {
    const raw = (input || '').normalize('NFC'), cuts = [], T = this.TODAY, rem = [];
    let s = this.fold(raw);
    let date = '', time = '', sure = true, m;
    const cut = (x) => cuts.push([x.index, x.index + x[0].length]);
    const word = (x, w) => raw.slice(x.index, x.index + x[0].length).toLowerCase().includes(w);
    const U = { phut: ['m', 1], gio: ['h', 60], tieng: ['h', 60], ngay: ['d', 1440] };
    if ((m = s.match(/\b(?:nhac\s+)?truoc\s+(\d{1,3})\s*(phut|gio|tieng|ngay)\b/))) { rem.push({ n: +m[1], u: U[m[2]][0] }); cut(m); s = s.slice(0, m.index) + ' '.repeat(m[0].length) + s.slice(m.index + m[0].length); }
    if ((m = s.match(/\b(\d{1,3})\s*(phut|gio|tieng)\s+nua\b/))) { const w = this.shift(T, this.NOW, -m[1] * U[m[2]][1]); date = w.on; time = w.time; cut(m); s = s.slice(0, m.index) + ' '.repeat(m[0].length) + s.slice(m.index + m[0].length); }
    if (!date && (m = s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/))) {
      const mk = (y) => `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      let x = mk(m[3] || '2026');
      if (this.ok(x) && this.d(x).toISOString().slice(0, 10) === x) { if (!m[3] && x < T) x = mk('2027'); date = x; cut(m); }
    }
    let part = '';
    if ((m = s.match(/\b(sang|trua|chieu|toi)\s+(nay|mai)\b/)) && !word(m, 'tôi') && !word(m, 'tới')) { part = m[1]; if (!date) date = m[2] === 'nay' ? T : this.add(T, 1); cut(m); }
    if (!date && (m = s.match(/\bhom nay\b/))) { date = T; cut(m); }
    if (!date && (m = s.match(/\b(ngay kia|ngay mot)\b/)) && !word(m, 'một')) { date = this.add(T, 2); cut(m); }
    if (!date && (m = s.match(/\b(ngay mai|mai)\b/)) && !(m.index > 0 && raw.slice(m.index, m.index + 3) === 'Mai')) { date = this.add(T, 1); cut(m); }
    if (!date && (m = s.match(/\b(?:thu\s*([2-7]|hai|ba|tu|nam|sau|bay)|t([2-7])|(chu nhat|cn))(?:\s+tuan\s+(nay|sau|toi))?\b/))) {
      const w = m[1] || m[2], i = m[3] ? 6 : ({ hai: 0, ba: 1, tu: 2, nam: 3, sau: 4, bay: 5 }[w] ?? +w - 2), mon = this.add(T, -this.dow(T));
      date = m[4] === 'sau' || m[4] === 'toi' ? this.add(mon, 7 + i) : m[4] === 'nay' ? this.add(mon, i) : this.add(T, (i - this.dow(T) + 7) % 7); cut(m);
    }
    if (!date && (m = s.match(/\bcuoi tuan(\s+(nay|sau))?\b/))) { date = this.add(T, 5 - this.dow(T) + (m[2] === 'sau' ? 7 : 0)); sure = false; cut(m); }
    if (!time && (m = s.match(/\b(\d{1,2})\s*(?:h|:|gio\b)\s*(\d{2}\b|ruoi\b)?(?:\s*(sang|trua|chieu|toi)\b)?/)) && +m[1] < 24 && !(+m[2] > 59)) {
      let h = +m[1], end = m[0].length;
      if (m[3]) { const seg = raw.slice(m.index, m.index + end).toLowerCase(); if (/(tôi|tới)$/.test(seg)) end -= 3; else part = m[3]; }
      if ((part === 'chieu' || part === 'toi') && h < 12) h += 12;
      time = this.hm(h * 60 + (m[2] === 'ruoi' ? 30 : +(m[2] || 0))); cuts.push([m.index, m.index + end]);
    }
    let title = [...raw].filter((_, i) => !cuts.some(([a, b]) => i >= a && i < b)).join('').replace(/\s+/g, ' ').trim().replace(/^(lúc|vào|ngày)\s+/i, '').replace(/\s+(lúc|vào|ngày|trước)$/i, '').trim();
    title = title ? title[0].toUpperCase() + title.slice(1) : '';
    const has = (re) => re.test(s);
    let type = has(/^(y tuong|ghi chu|note)\b/) ? 'note' : (has(/\b(nop|deadline|bao ve|kiem tra)\b/) || (has(/\bthi\b/) && !/thì/i.test(raw)) || /\bhạn\b/i.test(raw)) ? 'ms' : (time && has(/\b(hop|hoc|day|gap|buoi)\b/)) ? 'event' : 'task';
    if (type === 'note') title = title.replace(/^(ý tưởng|ghi chú|note|y tuong|ghi chu)\s*:?\s*/i, '').replace(/^./, (c) => c.toUpperCase());
    return { title, date, time, type, sure, rem };
  }

  mkForm(x = {}) { return { title: '', role: this.lastLabel(), kind: 'tro', date: this.state.day, start: '07:00', end: '09:00', room: '', repeat: 'none', until: this.add(this.state.day, 98), rem: [{ n: 30, u: 'm' }], mode: 'new', ...x }; }
  mkMs(x = {}) { const type = x.type ?? (this.state.data.types[0] || {}).id; return { title: '', type, date: this.add(this.TODAY, 7), time: '', steps: (this.state.data.tpl[type] || []).map((s) => ({ ...s, done: false })), ...x }; }

  saveEvent(f) {
    const D = this.state.data;
    if (!f.title.trim()) return this.setState({ err: 'Chưa có tên.' });
    if (!this.ok(f.date) || !f.start || !f.end) return this.setState({ err: 'Chọn ngày và giờ đã nhé.' });
    if (f.end <= f.start) return this.setState({ err: 'Giờ kết thúc phải sau giờ bắt đầu.' });
    if (f.mode !== 'only' && f.repeat !== 'none' && f.until && f.until < f.date) return this.setState({ err: 'Ngày kết thúc lặp phải sau ngày bắt đầu.' });
    this.state.last = f.role; const { mode, from, ...e } = f; e.title = e.title.trim();
    const done = { screen: 'calendar', hist: [], form: null, day: f.date };
    if (mode === 'only' && f.date === from) return this.change('events', D.events.map((x) => x.id === f.id ? { ...x, ex: { ...(x.ex || {}), [from]: { start: f.start, end: f.end, room: f.room, rem: f.rem } } } : x), `Đã đổi riêng buổi ${this.dm(from)}.`, done);
    if (mode === 'only') return this.change('events', [...D.events.map((x) => x.id === f.id ? { ...x, ex: { ...(x.ex || {}), [from]: { off: true } } } : x), { ...e, ex: undefined, id: this.id('e'), repeat: 'none' }], `Đã dời buổi ${this.dm(from)} sang ${this.dm(f.date)}.`, done);
    if (mode === 'edit') return this.change('events', D.events.map((x) => x.id === f.id ? { ...x, ...e } : x), 'Đã lưu thay đổi', done);
    this.change('events', [...D.events, { ...e, ex: undefined, id: this.id('e') }], mode === 'makeup' ? 'Đã thêm buổi bù' : 'Đã thêm vào lịch', done);
  }
  saveMs(g) {
    const D = this.state.data;
    if (!g.title.trim()) return this.setState({ err: 'Chưa có tên mốc.' });
    if (!this.ok(g.date)) return this.setState({ err: 'Chọn ngày của mốc đã nhé.' });
    if (g.date < this.TODAY) return this.setState({ err: 'Ngày này đã qua. Chọn từ hôm nay trở đi.' });
    const steps = g.steps.filter((s) => s.t.trim()), id = g.id || this.id('m'), item = { ...g, id, title: g.title.trim(), steps };
    this.change('ms', g.id ? D.ms.map((x) => x.id === id ? item : x) : [...D.ms, item], g.id ? 'Đã lưu. Bước chưa xong đã dời theo' : `Đã lưu mốc, ${steps.length} bước.`, { screen: 'milestone', msId: id, mform: null, hist: ['plan'] });
  }

  renderVals() {
    const S = this.state, D = S.data, scr = this.screen(), T = this.TODAY, raw0 = S.screen ?? this.props.start, mode = S.mode ?? (this.props.start === 'day' ? 'day' : 'week');
    const names = ['login', 'perms', 'lock', 'today', 'calendar', 'event', 'eventForm', 'plan', 'milestone', 'msForm', 'task', 'notes', 'note', 'search', 'tools', 'templates', 'labels'];
    const is = Object.fromEntries(names.map((n) => [n, n === scr]));
    const tabs = ['today', 'calendar', 'plan', 'notes', 'tools'], isTab = tabs.includes(scr);
    const evt = (fn) => (e) => fn(e.target.value);
    const offline = this.props.ngoaiTuyen === true;

    // Quyền
    const q0 = this.props.quyen ?? 'du';
    const perms = S.perms ?? { noti: q0 !== 'chan-thong-bao', exact: q0 !== 'thieu-bao-thuc', pin: true };
    const P = [['noti', 'Thông báo'], ['exact', 'Báo thức chính xác'], ['pin', 'Không giới hạn pin']];
    const nOk = P.filter(([k]) => perms[k]).length;

    // Hôm nay
    const taskRow = (t) => {
      const late = !t.done && t.due && t.due < T;
      return { title: t.title, done: t.done, aria: 'Xong: ' + t.title, fg: t.done ? '#62646c' : '#18181b', deco: t.done ? 'line-through' : 'none', subFg: late ? '#b42318' : '#62646c',
        sub: late ? `Quá hạn ${this.dm(t.due)}` : t.due ? (t.due === T ? 'Hôm nay' : this.full(t.due)) + (t.time ? `, ${t.time}` : '') : '',
        toggle: () => this.put('tasks', t.id, { done: !t.done }), open: () => this.go('task', { taskId: t.id }) };
    };
    const msv = [...D.ms].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map((m) => this.msView(m));
    const dueSoon = msv.filter((m) => { const n = this.diff(T, D.ms.find((x) => x.id === m.id).date); return n >= 0 && n <= 14; });
    const due = dueSoon;
    const stepTodo = msv.flatMap((m) => m.steps.filter((s) => s.on === T && (!s.done || this.stepRaw(D.ms.find((x) => x.id === m.id), s).on === T)).map((s) => ({ k: T + (s.time || '99'), title: s.t, done: s.done, aria: 'Xong: ' + s.t, sub: (s.time ? s.time + ', ' : '') + m.title, subFg: s.subFg, fg: s.fg, deco: s.deco, toggle: s.toggle, open: m.open })));
    const tasks = [...D.tasks].sort((a, b) => ((a.due || '9') + a.time).localeCompare((b.due || '9') + b.time));
    const todo = [...tasks.filter((t) => t.due && t.due <= T).map((t) => ({ ...taskRow(t), k: t.due + (t.time || '99') })), ...stepTodo].sort((a, b) => a.k.localeCompare(b.k));
    const nowOcc = this.occ(T), dayRows = nowOcc.map((e) => { const r = this.evRow(e); return e.end <= this.NOW ? { ...r, ink: '#62646c', dot: '#d3d4d9' } : r; });

    // Lịch
    const mon = this.add(S.day, -this.dow(S.day)), week = [0, 1, 2, 3, 4, 5, 6].map((i) => this.add(mon, i));
    const weekDays = week.map((x) => ({ name: x === T ? 'Hôm nay, ' + this.dm(x) : this.full(x), fg: x === T ? '#1d4ed8' : '#62646c', rows: this.occ(x).map((e) => this.evRow(e)) })).filter((x) => x.rows.length);
    const dayOcc = this.occ(S.day), H = 50;
    const blocks = dayOcc.map((e) => { const second = e.clash && (e.clash.start < e.start || (e.clash.start === e.start && e.clash.id < e.id)); return { ...this.evRow(e), title: this.evName(e), meta: `${e.start}–${e.end}${e.clash ? ', trùng giờ' : ''}`, top: `${(this.min(e.start) - 360) / 60 * H}px`, height: `${Math.max(44, (this.min(e.end) - this.min(e.start)) / 60 * H)}px`, left: second ? '204px' : '56px', width: e.clash ? '146px' : '294px' }; });

    // Chi tiết buổi
    const src = D.events.find((e) => e.id === S.evId) || D.events[0] || { id: '', title: '', role: 'hoc', start: '00:00', end: '00:00', date: T, repeat: 'none', rem: [] };
    const one = this.occ(S.evDate).find((e) => e.id === src.id) || { ...src, on: S.evDate };
    const rep = { none: 'Không lặp', week: 'Hằng tuần', month: 'Hằng tháng', year: 'Hằng năm' };
    const REM = { m: 1, h: 60, d: 1440 }, rmText = (e) => !e.rem.length ? 'Không nhắc' : [...e.rem].sort((a, b) => b.n * REM[b.u] - a.n * REM[a.u]).map((x) => { const w = this.shift(e.on, e.start, x.n * REM[x.u]); return `${w.time}${w.on === e.on ? '' : ' ' + this.dm(w.on)}` + (x.n ? `, trước ${x.n} ${this.UNIT[x.u]}` : ', đúng giờ'); }).join('; ');
    const ev = { title: this.evName(one), when: `${this.full(one.on)}, ${one.start}–${one.end}`, place: one.room || '', repeat: rep[src.repeat] + (src.repeat !== 'none' && src.until ? `, đến ${this.full(src.until)}` : ''), remind: rmText(one), series: src.repeat !== 'none', short: this.dm(one.on), allLabel: src.repeat !== 'none' ? 'Cả chuỗi' : 'Buổi này', hasClash: !!one.clash, clash: one.clash ? `Trùng giờ với ${this.evName(one.clash)}, ${one.clash.start}–${one.clash.end}` : '' };

    // Form buổi
    const f0 = S.form ?? this.mkForm(), setF = (k) => evt((v) => this.setState({ form: { ...f0, [k]: v }, err: '' }));
    // Đổi giờ bắt đầu thì giờ kết thúc đi theo, giữ nguyên độ dài buổi.
    const setStart = evt((v) => this.setState({ form: { ...f0, start: v, end: v && f0.start && f0.end > f0.start ? this.hm(this.min(v) + this.min(f0.end) - this.min(f0.start)) : f0.end }, err: '' }));
    const setRem = (rem) => this.setState({ form: { ...f0, rem } }), num = (v, max = 999) => Math.max(0, Math.min(max, parseInt(v, 10) || 0));
    const rems = f0.rem.map((x, i) => { const up = (p) => setRem(f0.rem.map((y, k) => k === i ? { ...y, ...p } : y)); return { ...x, num: String(x.n), aria: `Lần nhắc ${i + 1}, trước bao lâu`, rm: `Bỏ lần nhắc ${i + 1}`, setN: evt((v) => up({ n: num(v) })), setU: evt((v) => up({ u: v })), remove: () => setRem(f0.rem.filter((_, k) => k !== i)) }; });
    const f = { ...f0, isTeach: f0.role === 'day', canRepeat: ['new', 'edit'].includes(f0.mode), repeats: f0.repeat !== 'none' };
    const hit = this.ok(f0.date) && f0.start && f0.end > f0.start ? this.occ(f0.date).find((o) => o.id !== f0.id && o.start < f0.end && f0.start < o.end) : null;

    // Form mốc
    const g = S.mform ?? this.mkMs(), setG = (k) => evt((v) => this.setState({ mform: { ...g, [k]: v }, err: '' }));
    const gOk = this.ok(g.date);
    const setSteps = (steps) => this.setState({ mform: { ...g, steps }, err: '' });
    const expand = (k) => () => this.setState({ step: S.step === k ? '' : k });
    const gsteps = g.steps.map((s, i) => {
      const w = gOk ? this.stepAt(g, s) : { on: '', time: '' }, up = (x) => setSteps(g.steps.map((y, k) => k === i ? x : y));
      return { ...s, on: w.on, clock: w.time, open: S.step === 'ms' + i, expand: expand('ms' + i), aria: `Bước ${i + 1}`, ariaWhen: `Đổi giờ bước ${i + 1}`, rm: `Bỏ bước ${s.t}`, whenFg: this.noTime(g, s) ? '#b42318' : '#1d4ed8',
        when: gOk && this.noTime(g, s) ? 'Chưa có giờ' : gOk ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][this.dow(w.on)] + ' ' + this.dm(w.on) + (w.time ? ', ' + w.time : '') : 'Chọn giờ',
        setT: evt((v) => up({ ...s, t: v })), setOn: evt((v) => gOk && this.ok(v) && up(this.stepSet(g, s, v, w.time))), setAt: evt((v) => gOk && up(this.stepSet(g, s, w.on, v))), remove: () => { setSteps(g.steps.filter((_, k) => k !== i)); this.setState({ step: '' }); } };
    });

    // Việc
    const t = D.tasks.find((x) => x.id === S.taskId) || { title: '', due: '', time: '' };
    const tk = { ...t, setTitle: evt((v) => this.put('tasks', t.id, { title: v })), setDue: evt((v) => this.put('tasks', t.id, { due: v })), setTime: evt((v) => this.put('tasks', t.id, { time: v })),
      status: !t.done && t.time && !t.due ? 'Chọn hạn để được nhắc' : !t.done && t.time && !perms.noti ? 'Máy đang chặn thông báo' : '',
      doneLabel: t.done ? 'Chưa xong' : 'Đã xong', toggle: () => this.put('tasks', t.id, { done: !t.done }), del: () => this.change('tasks', D.tasks.filter((x) => x.id !== t.id), 'Đã xóa việc', { screen: 'plan', hist: [] }) };

    // Ghi chú
    const nf = this.fold(S.nq).trim();
    const noteList = D.notes.filter((n) => (S.nrole === 'all' || n.role === S.nrole) && (!nf || this.fold(n.title + ' ' + n.body).includes(nf))).map((n) => { const m = D.ms.find((x) => x.id === n.ms), b = n.body.split('\n')[0]; return { title: n.title || 'Chưa có tiêu đề', preview: b.length > 62 ? b.slice(0, 60) + '…' : b, meta: [this.role(n.role).n, m && m.title].filter(Boolean).join(', '), dot: this.role(n.role).dot, open: () => this.go('note', { noteForm: { ...n } }) }; });
    const nt0 = S.noteForm ?? { title: '', body: '', role: S.nrole === 'all' ? this.lastLabel() : S.nrole, ms: '' }, setN = (k) => evt((v) => this.setState({ noteForm: { ...nt0, [k]: v } }));
    const nt = { ...nt0, setTitle: setN('title'), setBody: setN('body'), setMs: setN('ms'), chips: this.tags(D.labels, nt0.role, (k) => this.setState({ noteForm: { ...nt0, role: k === nt0.role ? '' : k } })), opts: D.ms, delLabel: nt0.id ? 'Xóa' : 'Bỏ',
      del: () => nt0.id ? this.change('notes', D.notes.filter((n) => n.id !== nt0.id), 'Đã xóa ghi chú', { screen: 'notes', hist: [], noteForm: null }) : this.setState({ screen: 'notes', hist: [], noteForm: null }),
      save: () => !nt0.title.trim() && !nt0.body.trim() ? this.setState({ toast: { text: 'Ghi chú còn trống.' } }) : this.change('notes', nt0.id ? D.notes.map((n) => n.id === nt0.id ? nt0 : n) : [{ ...nt0, id: this.id('n') }, ...D.notes], 'Đã lưu ghi chú', { last: nt0.role, screen: 'notes', hist: [], noteForm: null, nrole: 'all', nq: '' }) };

    // Tìm
    const qf = this.fold(S.q).trim(), match = (s) => qf && this.fold(s).includes(qf);
    const found = [...D.events.filter((e) => match(this.evName(e) + ' ' + e.room)).map((e) => { let x = e.date; for (let i = 0; i < 370; i++) { const c = this.add(T, i); if (this.occ(c).some((o) => o.id === e.id)) { x = c; break; } } return { title: this.evName(e), sub: `Lịch, ${this.full(x)}, ${e.start}`, open: () => this.go('event', { evId: e.id, evDate: x }) }; }),
      ...msv.filter((m) => match(m.title + ' ' + m.steps.map((s) => s.t).join(' '))).map((m) => ({ title: m.title, sub: `Mốc, ${m.when}`, open: m.open })),
      ...D.tasks.filter((x) => match(x.title)).map((x) => ({ title: x.title, sub: 'Việc, ' + taskRow(x).sub, open: () => this.go('task', { taskId: x.id }) })),
      ...D.notes.filter((n) => match(n.title + ' ' + n.body)).map((n) => ({ title: n.title, sub: ['Ghi chú', this.role(n.role).n].filter(Boolean).join(', '), open: () => this.go('note', { noteForm: { ...n } }) }))];

    // Mẫu
    const tplType = D.types.some((x) => x.id === S.tplType) ? S.tplType : (D.types[0] || {}).id, tpl = D.tpl[tplType] || [], setTpl = (list) => this.setState({ data: { ...D, tpl: { ...D.tpl, [tplType]: list } } });
    const tplSteps = tpl.map((s, i) => {
      const up = (p) => setTpl(tpl.map((x, k) => k === i ? { ...x, ...p } : x));
      return { ...s, num: String(s.off), unit: (s.after ? '-' : '') + s.u, byDay: s.u === 'd', clock: s.at || '', open: S.step === 'tpl' + i, expand: expand('tpl' + i), when: this.stepText(s), whenFg: '#1d4ed8', aria: `Tên bước ${i + 1}`, ariaWhen: `Đổi giờ bước ${i + 1}, ${this.stepText(s)}`, rm: `Bỏ bước ${s.t}`,
        setT: evt((v) => up({ t: v })), setOff: evt((v) => up({ off: num(v) })), setUnit: evt((v) => up({ u: v.slice(-1), after: v[0] === '-' })), setAt: evt((v) => up({ at: v })), remove: () => { this.setState({ data: { ...D, tpl: { ...D.tpl, [tplType]: tpl.filter((_, k) => k !== i) } }, step: '' }); } };
    });

    // Ghi nhanh
    const capText = S.capText ?? (raw0 === 'capture' ? 'thứ 5 tuần sau 14h nộp báo cáo' : ''), capOpen = S.capOpen ?? raw0 === 'capture';
    const cp = this.parse(capText), cap = { ...cp, ...S.capOv }, setC = (k) => evt((v) => this.setState({ capOv: { ...S.capOv, [k]: v } }));
    const capClosed = { capOpen: false, capText: null, capOv: {}, screen: scr };
    const saveCap = () => {
      if (cap.type === 'ms') return this.setState({ ...capClosed, hist: [...S.hist, scr], screen: 'msForm', toast: null, err: '', mform: this.mkMs({ title: cap.title, date: cap.date || this.add(T, 7), time: cap.time, type: this.guess(D.types, cap.title, (D.types[0] || {}).id) }) });
      if (cap.type === 'event') return this.setState({ ...capClosed, hist: [...S.hist, scr], screen: 'eventForm', toast: null, err: '', form: this.mkForm({ ...(cp.rem.length ? { rem: cp.rem } : {}), title: cap.title, role: this.guess(D.labels, cap.title, this.lastLabel()), date: cap.date || T, start: cap.time || '07:00', end: this.hm(this.min(cap.time || '07:00') + 60) }) });
      if (!cap.title.trim()) return this.setState({ capOv: { ...S.capOv, title: '' } });
      if (cap.type === 'note') return this.change('notes', [{ id: this.id('n'), title: cap.title, body: '', role: this.guess(D.labels, cap.title, this.lastLabel()), ms: '' }, ...D.notes], 'Đã lưu vào Ghi chú', capClosed);
      this.change('tasks', [...D.tasks, { id: this.id('t'), title: cap.title, due: cap.date, time: cap.time, done: false }], cap.date ? `Đã lưu, ${this.full(cap.date)}` : 'Đã lưu vào Việc', capClosed);
    };
    const capHint = !cap.title.trim() ? 'Chưa có tên' : cap.type === 'note' ? '' : cap.date && !cp.sure && !S.capOv.date ? `Đoán là ${this.full(cap.date)}, kiểm tra lại` : cap.date && !this.ok(cap.date) ? 'Ngày chưa đúng' : '';

    // Màn khóa
    const nightScr = raw0 === 'night' || S.lockNight === true, T1 = this.add(T, 1);
    const nightRows = [...this.occ(T1).map((e) => ({ k: e.start, text: this.evName(e) })), ...msv.flatMap((m) => m.steps.filter((s) => s.on === T1 && !s.done).map((s) => ({ k: s.time, text: `${s.t}, ${m.title}` }))), ...D.tasks.filter((x) => x.due === T1 && !x.done).map((x) => ({ k: x.time, text: x.title }))].sort((a, b) => (a.k || '99').localeCompare(b.k || '99')).map((x) => ({ text: (x.k ? x.k + ' ' : '') + x.text }));
    const setT1 = (patch, msg) => this.setState({ data: { ...D, tasks: D.tasks.map((x) => x.id === 't1' ? { ...x, ...patch } : x) }, lockStep: 'result', lockMsg: msg });
    const ico = { today: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5', calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M3 10h18M8 3v4M16 3v4', plan: 'M5 21V4h13l-3 4.5 3 4.5H5', notes: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7', tools: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' };
    const label = { today: 'Hôm nay', calendar: 'Lịch', plan: 'Kế hoạch', notes: 'Ghi chú', tools: 'Tiện ích' };
    const formTitle = { new: 'Thêm buổi', edit: src.repeat !== 'none' ? 'Sửa cả chuỗi' : 'Sửa buổi', only: 'Đổi riêng một buổi', makeup: 'Thêm buổi bù' };
    const sub = { event: 'Buổi', eventForm: formTitle[f0.mode], milestone: 'Mốc', msForm: g.id ? 'Sửa mốc' : 'Tạo mốc', task: 'Việc', note: nt0.id ? 'Sửa ghi chú' : 'Ghi chú mới', search: 'Tìm', templates: 'Mẫu checklist', labels: 'Nhãn' };

    // Thêm nhãn, thêm mẫu ngay tại chỗ đang chọn. Trùng tên thì chọn cái đã có.
    const same = (list, n) => list.find((x) => this.fold(x.n) === this.fold(n));
    const newLabelIn = (n) => { const old = same(D.labels, n); if (old) return [old.id, D]; const id = this.id('l'), used = D.labels.map((x) => x.c), c = this.MAU.findIndex((_, i) => !used.includes(i)); return [id, { ...D, labels: [...D.labels, { id, n, c: c < 0 ? D.labels.length % this.MAU.length : c }] }]; };
    const newTypeIn = (n, steps) => { const old = same(D.types, n); if (old) return [old.id, D]; const id = this.id('k'); return [id, { ...D, types: [...D.types, { id, n }], tpl: { ...D.tpl, [id]: steps } }]; };
    const addSave = () => {
      const n = S.addText.trim(), shut = { add: '', addText: '' };
      if (!n) return this.setState(shut);
      if (S.add === 'tpl') { const [id, data] = newTypeIn(n, []); return this.setState({ ...shut, data, tplType: id }); }
      if (S.add === 'ms') { const [id, data] = newTypeIn(n, g.steps.filter((x) => x.t.trim()).map(this.tplStep)); return this.setState({ ...shut, data, mform: { ...g, type: id, ...(data === D ? { steps: D.tpl[id].map((x) => ({ ...x, done: false })) } : {}) } }); }
      const [id, data] = newLabelIn(n);
      this.setState({ ...shut, data, ...(S.add === 'form' ? { form: { ...f0, role: id } } : S.add === 'note' ? { noteForm: { ...nt0, role: id } } : { nrole: id }) });
    };
    const KEYS = ['form', 'note', 'filter', 'tpl', 'ms'], used = (id) => D.events.filter((x) => x.role === id).length + D.notes.filter((x) => x.role === id).length;
    const labelRows = D.labels.map((l) => ({ n: l.n, dot: this.MAU[l.c][2], used: used(l.id) || '', aria: 'Tên nhãn ' + l.n, ariaColor: 'Đổi màu nhãn ' + l.n, rm: 'Xóa nhãn ' + l.n,
      recolor: () => this.put('labels', l.id, { c: (l.c + 1) % this.MAU.length }), rename: evt((v) => this.put('labels', l.id, { n: v })),
      remove: () => this.change('labels', D.labels.filter((x) => x.id !== l.id), `Đã xóa nhãn ${l.n}`, S.nrole === l.id ? { nrole: 'all' } : {}) }));
    const addLabel = () => { const n = S.newLabel.trim(); if (n) this.setState({ data: newLabelIn(n)[1], newLabel: '' }); };
    const addIdea = () => S.idea.trim() && this.setState({ data: { ...D, ideas: [...D.ideas, { id: this.id('i'), t: S.idea.trim() }] }, idea: '' });
    return {
      adding: Object.fromEntries(KEYS.map((k) => [k, S.add === k])), notAdding: Object.fromEntries(KEYS.map((k) => [k, S.add !== k])), addOpen: Object.fromEntries(KEYS.map((k) => [k, () => this.setState({ add: k, addText: '' })])),
      addText: S.addText, setAdd: evt((v) => this.setState({ addText: v })), addSave, addCancel: () => this.setState({ add: '', addText: '' }), addKey: (e) => { if (e.key === 'Enter') addSave(); if (e.key === 'Escape') this.setState({ add: '', addText: '' }); },
      labelRows, newLabel: S.newLabel, setNewLabel: evt((v) => this.setState({ newLabel: v })), labelKey: (e) => { if (e.key === 'Enter') addLabel(); }, goLabels: () => this.go('labels'),
      tplName: (D.types.find((x) => x.id === tplType) || { n: '' }).n, setTplName: evt((v) => this.put('types', tplType, { n: v })), canDelTpl: D.types.length > 1, delTpl: () => this.change('types', D.types.filter((x) => x.id !== tplType), 'Đã xóa mẫu', { tplType: '' }),
      is, isTab, isSub: scr in sub, subTitle: sub[scr] || '', offline, back: () => this.back(),
      login: () => this.setState({ screen: 'perms', onboard: true, hist: [], perms: { noti: false, exact: false, pin: false }, testSent: false }),
      permRows: P.map(([k, name]) => ({ name, label: perms[k] ? 'Đã bật' : 'Bật', bg: perms[k] ? 'transparent' : '#f3f3f5', fg: perms[k] ? '#62646c' : '#1d4ed8', toggle: () => this.setState({ perms: { ...perms, [k]: !perms[k] }, testSent: false }) })),
      testText: !S.testSent ? '' : perms.noti ? 'Sẽ báo lúc 16:21' : 'Máy đang chặn thông báo', testFg: perms.noti ? '#62646c' : '#b42318',
      testLabel: S.testSent ? 'Thử lại' : 'Thử nhắc sau 1 phút', testSent: S.testSent && perms.noti, sendTest: () => this.setState({ testSent: true }), seeLock: () => this.go('lock', { lockStep: 'open', lockNight: false }),
      enter: () => S.onboard ? this.setState({ screen: 'today', onboard: false, hist: [] }) : this.back(), enterLabel: S.onboard ? (nOk === 3 ? 'Vào app' : 'Để sau') : 'Xong',
      warn: nOk < 3, warnTitle: perms.noti ? 'Nhắc có thể trễ' : 'Máy đang chặn thông báo',
      goPerms: () => this.go('perms', { onboard: false }), permText: nOk === 3 ? 'Đủ' : `Thiếu ${3 - nOk}`, permFg: nOk === 3 ? '#62646c' : '#b42318',
      lockTime: nightScr ? S.nightTime : '17:00', lockDay: !nightScr, lockNight: nightScr, lockOpen: S.lockStep === 'open', lockMoving: S.lockStep === 'move', lockResult: S.lockStep === 'result', lockMsg: S.lockMsg,
      lockDone: () => setT1({ done: true }, 'Đã xong'), lockSnooze: () => setT1({ time: '17:15' }, 'Nhắc lại lúc 17:15'), lockMove: () => this.setState({ lockStep: 'move' }),
      moveOpts: [{ label: 'Tối nay, 21:00', pick: () => setT1({ time: '21:00' }, 'Đã dời sang 21:00 tối nay') }, { label: 'Sáng mai, 07:00', pick: () => setT1({ due: T1, time: '07:00' }, 'Đã dời sang 07:00 sáng mai') }, { label: 'Chọn giờ khác trong app', pick: () => this.setState({ screen: 'task', taskId: 't1', hist: ['today'] }) }],
      nightRows, nightCount: nightRows.length ? `${nightRows.length} mục` : 'không có gì', nightMissed: D.tasks.some((x) => x.id === 't2' && !x.done && x.due < T), missDone: () => this.put('tasks', 't2', { done: true }), missMove: () => this.put('tasks', 't2', { due: T1 }),
      openApp: () => this.setState({ screen: 'today', hist: [], lockNight: false, lockStep: 'open' }),
      goSearch: () => this.go('search'), due, noDue: !due.length, todo, noTodo: !todo.length, dayRows, noDay: !dayRows.length,
      modes: [['week', 'Tuần'], ['day', 'Ngày']].map(([k, l]) => ({ label: l, on: mode === k, bg: mode === k ? '#ffffff' : 'transparent', fg: mode === k ? '#18181b' : '#62646c', pick: () => this.setState({ mode: k }) })), weekMode: mode === 'week', dayMode: mode === 'day',
      prevWeek: () => this.setState({ day: this.add(S.day, -7) }), nextWeek: () => this.setState({ day: this.add(S.day, 7) }), thisWeek: () => this.setState({ day: T }), weekLabel: `${this.dm(week[0])} – ${this.dm(week[6])}/${week[6].slice(0, 4)}`,
      strip: week.map((x, i) => ({ dow: i < 6 ? 'T' + (i + 2) : 'CN', num: String(+x.slice(8)), aria: this.full(x), bg: x === S.day ? '#1d4ed8' : 'transparent', fg: x === S.day ? '#ffffff' : x === T ? '#1d4ed8' : '#18181b', pick: () => this.setState({ day: x, mode: 'day' }) })), weekDays, noWeek: !weekDays.length,
      hours: Array.from({ length: 17 }, (_, i) => ({ top: `${i * H}px`, label: String(i + 6).padStart(2, '0') + ':00' })), blocks, newEvent: () => this.go('eventForm', { form: this.mkForm({ repeat: 'week' }) }),
      ev, evOnly: () => this.go('eventForm', { form: this.mkForm({ ...one, mode: 'only', from: one.on, date: one.on }) }), evMakeup: () => this.go('eventForm', { form: this.mkForm({ ...one, id: undefined, ex: undefined, mode: 'makeup', repeat: 'none', title: src.title + ' (bù)', date: this.add(one.on, 1) }) }), evEdit: () => this.go('eventForm', { form: this.mkForm({ ...src, mode: 'edit' }) }),
      evOff: () => this.change('events', D.events.map((e) => e.id === src.id ? { ...e, ex: { ...(e.ex || {}), [one.on]: { off: true } } } : e), `Đã nghỉ buổi ${this.dm(one.on)}`, { screen: 'calendar', hist: [], day: one.on }),
      evDelete: () => this.change('events', D.events.filter((e) => e.id !== src.id), src.repeat !== 'none' ? 'Đã xóa cả chuỗi' : 'Đã xóa buổi', { screen: 'calendar', hist: [], day: one.on }),
      f, set: { title: setF('title'), date: setF('date'), start: setStart, end: setF('end'), room: setF('room'), repeat: setF('repeat'), until: setF('until')}, rems, addRem: () => setRem([...f0.rem, f0.rem.some((x) => x.u === 'd') ? { n: 10, u: 'm' } : { n: 1, u: 'd' }]), roleChips: this.tags(D.labels, f0.role, (k) => this.setState({ form: { ...f0, role: k === f0.role ? '' : k } })), teachChips: this.chips([['chinh', 'Đứng chính'], ['tro', 'Trợ giảng']], f0.kind, (k) => this.setState({ form: { ...f0, kind: k } })),
      formClash: !!hit, clashText: hit ? `Trùng giờ với ${this.evName(hit)}, ${hit.start}–${hit.end}` : '', hasErr: !!S.err, err: S.err, saveEvent: () => this.saveEvent(f0), saveEventLabel: f0.mode === 'only' ? 'Lưu riêng buổi này' : f0.mode === 'edit' && src.repeat !== 'none' ? 'Lưu cả chuỗi' : 'Lưu',
      msList: msv, noMs: !msv.length, allTasks: tasks.map(taskRow), newMs: () => this.go('msForm', { mform: this.mkMs() }), ms: msv.find((m) => m.id === S.msId) || msv[0] || { steps: [] }, msEdit: () => this.go('msForm', { mform: { ...(D.ms.find((m) => m.id === S.msId) || D.ms[0]) } }), msDelete: () => this.change('ms', D.ms.filter((m) => m.id !== S.msId), 'Đã xóa mốc và các bước', { screen: 'plan', hist: [] }),
      g, gset: { title: setG('title'), date: setG('date'), time: setG('time') }, typeChips: this.tags(D.types, g.type, (k) => this.setState({ mform: { ...g, type: k, steps: (D.tpl[k] || []).map((s) => ({ ...s, done: false })) }, step: '' })), addStep: () => this.setState({ mform: { ...g, steps: [...g.steps, g.time ? { t: '', off: 30, u: 'm', done: false } : { t: '', off: 1, u: 'd', at: '20:00', done: false }] }, step: 'ms' + g.steps.length }), gsteps, saveMs: () => this.saveMs(g),
      tk, nq: S.nq, setNq: evt((v) => this.setState({ nq: v })), noteChips: this.tags([{ id: 'all', n: 'Tất cả' }, ...D.labels], S.nrole, (k) => this.setState({ nrole: k })), noteList, noNotes: !noteList.length, newNote: () => this.go('note', { noteForm: null }), nt,
      ideaList: D.ideas.map((i) => ({ t: i.t, make: () => this.setState({ data: { ...D, ideas: D.ideas.filter((x) => x.id !== i.id), tasks: [...D.tasks, { id: this.id('t'), title: i.t, due: '', time: '', done: false }] }, toast: { text: 'Đã chuyển sang Việc', prev: D } }) })), idea: S.idea, setIdea: evt((v) => this.setState({ idea: v })), ideaKey: (e) => { if (e.key === 'Enter') addIdea(); }, addIdea,
      q: S.q, setQ: evt((v) => this.setState({ q: v })), found, foundText: qf && !found.length ? 'Không thấy' : '',
      night: S.night, toggleNight: () => this.setState({ night: !S.night }), nightTime: S.nightTime, setNight: evt((v) => this.setState({ nightTime: v || '21:00' })), seeNight: () => this.go('lock', { lockNight: true }), goTemplates: () => this.go('templates'), logout: () => this.setState({ screen: 'login', hist: [], toast: null }),
      tplChips: this.tags(D.types, tplType, (k) => this.setState({ tplType: k, step: '' })), tplSteps, addTpl: () => this.setState({ data: { ...D, tpl: { ...D.tpl, [tplType]: [...tpl, { t: '', off: 30, u: 'm' }] } }, step: 'tpl' + tpl.length }),
      nav: tabs.map((k) => ({ label: label[k], d: ico[k], fg: k === scr ? '#1d4ed8' : '#62646c', fw: k === scr ? '600' : '400', cur: k === scr ? 'page' : undefined, go: () => this.tab(k) })),
      openCapture: () => this.setState({ capOpen: true, capText: '', capOv: {}, toast: null }), closeCapture: () => this.setState(capClosed), capOpen, capText, setCap: evt((v) => this.setState({ capText: v, capOv: S.capOv.type ? { type: S.capOv.type } : {} })), capHas: !!capText.trim(), cap, capSet: { title: setC('title'), date: setC('date'), time: setC('time') }, capChips: this.chips([['ms', 'Mốc'], ['task', 'Việc'], ['event', 'Lịch'], ['note', 'Ghi chú']], cap.type, (k) => this.setState({ capOv: { ...S.capOv, type: k } })), capDated: cap.type !== 'note', capHint, saveCap, capSave: cap.type === 'ms' ? 'Tiếp' : cap.type === 'event' ? 'Tiếp' : 'Lưu',
      hasToast: !!S.toast && scr !== 'lock', toastText: S.toast ? S.toast.text : '', canUndo: !!(S.toast && S.toast.prev), undo: () => this.setState({ data: S.toast.prev, toast: null, screen: { milestone: 'plan', task: 'plan', event: 'calendar' }[scr] || scr }), closeToast: () => this.setState({ toast: null }), toastBottom: isTab ? '84px' : '90px', toastRight: isTab ? '84px' : '20px'
    };
  }
}
