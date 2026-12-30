class Component extends DCLogic {
  state = {
    data: {
      events: [
        { id: 'e1', title: 'Môn A', role: 'hoc', date: '2026-12-21', start: '07:00', end: '09:30', room: 'Phòng X', repeat: 'week', until: '2027-01-17', remind: '30' },
        { id: 'e2', title: 'Môn B', role: 'hoc', date: '2026-12-22', start: '12:30', end: '15:00', room: 'Phòng Y', repeat: 'week', until: '2027-01-17', remind: '30' },
        { id: 'e3', title: 'Web FE', role: 'day', kind: 'tro', date: '2026-12-22', start: '18:00', end: '20:30', room: 'Lớp Web FE', repeat: 'week', until: '2027-01-17', remind: '60' },
        { id: 'e4', title: 'Môn C', role: 'hoc', date: '2026-12-23', start: '09:30', end: '11:30', room: 'Phòng X', repeat: 'week', until: '2027-01-17', remind: '30' },
        { id: 'e5', title: 'Môn E', role: 'hoc', date: '2026-12-25', start: '07:00', end: '09:30', room: 'Phòng Z', repeat: 'week', until: '2027-01-17', remind: '30' },
        { id: 'e6', title: 'Môn D', role: 'hoc', date: '2026-12-26', start: '07:00', end: '11:00', room: 'Phòng Y', repeat: 'week', until: '2027-01-17', remind: '30' },
        { id: 'e7', title: 'Web FE', role: 'day', kind: 'chinh', date: '2027-01-02', start: '10:00', end: '12:00', room: 'Lớp Web FE', repeat: 'none', until: '', remind: '60' }
      ],
      ms: [
        { id: 'm1', title: 'Nộp báo cáo đồ án', type: 'nop', date: '2026-12-31', time: '14:00', steps: [{ t: 'Chốt dàn ý', off: 6, done: true }, { t: 'Viết bản nháp', off: 4, done: true }, { t: 'Rà soát, chạy thử', off: 2, done: false }, { t: 'Đóng gói, nộp thử', off: 1, done: false }, { t: 'Nộp', off: 0, done: false }] },
        { id: 'm2', title: 'Đứng chính buổi Web FE', type: 'day', date: '2027-01-02', time: '10:00', steps: [{ t: 'Soạn nội dung', off: 3, done: false }, { t: 'Soạn code demo', off: 2, done: false }, { t: 'Chạy thử', off: 1, done: false }, { t: 'Đứng lớp', off: 0, done: false }] }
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
      tpl: {
        nop: [{ t: 'Chốt dàn ý', off: 6 }, { t: 'Viết bản nháp', off: 4 }, { t: 'Rà soát, chạy thử', off: 2 }, { t: 'Đóng gói, nộp thử', off: 1 }, { t: 'Nộp', off: 0 }],
        thi: [{ t: 'Gom đề cương', off: 6 }, { t: 'Ôn phần đầu', off: 4 }, { t: 'Ôn phần còn lại', off: 2 }, { t: 'Làm đề thử', off: 1 }, { t: 'Đi thi', off: 0 }],
        day: [{ t: 'Soạn nội dung', off: 3 }, { t: 'Soạn code demo', off: 2 }, { t: 'Chạy thử', off: 1 }, { t: 'Đứng lớp', off: 0 }]
      }
    },
    hist: [], mode: null, day: '2026-12-29', evId: 'e3', evDate: '2026-12-29', msId: 'm1', taskId: 't1',
    noteForm: null, form: null, mform: null, capText: null, capOv: {}, nq: '', nrole: 'all', q: '', idea: '', tplType: 'nop',
    night: true, nightTime: '21:00', lockStep: 'open', lockMsg: '', testSent: false, err: '', toast: null, seq: 1
  };

  // Ngày, giờ
  TODAY = '2026-12-29'; NOW = '16:20';
  DOW = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
  ROLE = { hoc: { n: 'Học', bg: '#dfe8ff', fg: '#1e3a8a' }, day: { n: 'Dạy', bg: '#ffd9b0', fg: '#6b2f00' }, duan: { n: 'Dự án', bg: '#cdeedd', fg: '#0e4d33' } };
  TYPE = { nop: 'Nộp bài', thi: 'Thi', day: 'Buổi dạy' };
  ok(iso) { return /^\d{4}-\d{2}-\d{2}$/.test(iso || '') && !isNaN(new Date(iso + 'T00:00:00Z')); }
  d(iso) { return new Date(iso + 'T00:00:00Z'); }
  add(iso, n) { const x = this.d(iso); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
  diff(a, b) { return Math.round((this.d(b) - this.d(a)) / 864e5); }
  dow(iso) { return (this.d(iso).getUTCDay() + 6) % 7; }
  dm(iso) { return iso.slice(8) + '/' + iso.slice(5, 7); }
  full(iso) { return `${this.DOW[this.dow(iso)]} ${this.dm(iso)}` + (iso.slice(0, 4) === '2026' ? '' : '/' + iso.slice(0, 4)); }
  min(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }
  hm(n) { n = Math.max(0, Math.min(1439, n)); return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); }
  left(iso) { const n = this.diff(this.TODAY, iso); return n === 0 ? 'hôm nay' : n < 0 ? `quá ${-n} ngày` : `còn ${n} ngày`; }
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
  evName(e) { return e.title + (e.role === 'day' ? (e.kind === 'chinh' ? ' · đứng chính' : ' · trợ giảng') : ''); }
  evRow(e) {
    const r = this.ROLE[e.role];
    return { start: e.start, title: this.evName(e), meta: `${r.n} · đến ${e.end}${e.room ? ' · ' + e.room : ''}`, clash: e.clash ? `Trùng giờ với ${this.evName(e.clash)}` : '', bg: r.bg, fg: r.fg, open: () => this.go('event', { evId: e.id, evDate: e.on }) };
  }

  // Mốc
  stepDate(m, s) { const x = this.add(m.date, -s.off); return x < this.TODAY && !s.done && m.date >= this.TODAY ? this.TODAY : x; }
  msView(m) {
    const steps = [...m.steps].map((s, i) => ({ ...s, i })).sort((a, b) => b.off - a.off).map((s) => {
      const on = this.stepDate(m, s), late = !s.done && on < this.TODAY;
      return { ...s, on, dm: this.dm(on), bar: s.done ? '#1d4ed8' : '#d3daea', dot: s.done ? '#ffffff' : '#1d4ed8', deco: s.done ? 'line-through' : 'none', fg: s.done ? '#515b73' : '#131a2e', subFg: late ? '#a11616' : '#515b73',
        when: (s.off ? `${s.off} ngày trước · ` : 'Đúng ngày · ') + this.full(on) + (on === this.TODAY ? ' · hôm nay' : ''), toggle: () => this.put('ms', m.id, { steps: m.steps.map((x, k) => k === s.i ? { ...x, done: !x.done } : x) }) };
    });
    const n = steps.filter((s) => s.done).length, nx = steps.find((s) => !s.done);
    return { id: m.id, title: m.title, when: `${this.full(m.date)}${m.time ? ' · ' + m.time : ''}`, left: this.left(m.date), steps, progress: `Đã xong ${n}/${steps.length} bước`, next: nx ? `Tiếp theo: ${nx.t}` : 'Đã xong hết các bước', open: () => this.go('milestone', { msId: m.id }) };
  }

  // Đổi dữ liệu và điều hướng
  screen() { const s = this.state.screen ?? this.props.start ?? 'today'; return { night: 'lock', capture: 'plan', day: 'calendar' }[s] || s; }
  go(screen, more = {}) { this.setState({ hist: [...this.state.hist, this.screen()].slice(-20), screen, err: '', toast: null, ...more }); }
  tab(screen) { this.setState({ screen, hist: [], err: '', toast: null }); }
  back() { const h = [...this.state.hist]; const s = h.pop() || 'today'; this.setState({ screen: s, hist: h, err: '', form: null, mform: null, noteForm: null }); }
  put(key, id, patch) { this.setState({ data: { ...this.state.data, [key]: this.state.data[key].map((x) => x.id === id ? { ...x, ...patch } : x) } }); }
  change(key, list, text, more = {}) { this.setState({ data: { ...this.state.data, [key]: list }, toast: { text, prev: this.state.data }, err: '', ...more }); }
  id(p) { return p + '-' + this.state.data[{ e: 'events', m: 'ms', t: 'tasks', n: 'notes', i: 'ideas' }[p]].length + '-' + Math.random().toString(36).slice(2, 7); }

  chips(items, cur, pick, tint) {
    return items.map(([k, label]) => { const on = k === cur, c = tint && this.ROLE[k]; return { label, on, bg: on ? (c ? c.bg : '#1d4ed8') : '#ffffff', fg: on ? (c ? c.fg : '#ffffff') : '#131a2e', bd: on ? (c ? c.fg : '#1d4ed8') : '#c5cde2', pick: () => pick(k) }; });
  }

  // Đọc một câu gõ nhanh. Không chắc thì để trống.
  parse(input) {
    const raw = (input || '').normalize('NFC'), s = this.fold(raw), cuts = [], T = this.TODAY;
    let date = '', time = '', sure = true, m;
    const cut = (x) => cuts.push([x.index, x.index + x[0].length]);
    const word = (x, w) => raw.slice(x.index, x.index + x[0].length).toLowerCase().includes(w);
    if ((m = s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/))) {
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
    if ((m = s.match(/\b(\d{1,2})\s*(?:h|:|gio\b)\s*(\d{2}\b|ruoi\b)?(?:\s*(sang|trua|chieu|toi)\b)?/)) && +m[1] < 24 && !(+m[2] > 59)) {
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
    return { title, date, time, type, sure };
  }

  mkForm(x = {}) { return { title: '', role: 'hoc', kind: 'tro', date: this.state.day, start: '07:00', end: '09:00', room: '', repeat: 'none', until: this.add(this.state.day, 98), remind: '30', mode: 'new', ...x }; }
  mkMs(x = {}) { const type = x.type || 'nop'; return { title: '', type, date: this.add(this.TODAY, 7), time: '', steps: this.state.data.tpl[type].map((s) => ({ ...s, done: false })), ...x }; }

  saveEvent(f) {
    const D = this.state.data;
    if (!f.title.trim()) return this.setState({ err: 'Chưa có tên.' });
    if (!this.ok(f.date) || !f.start || !f.end) return this.setState({ err: 'Chọn ngày và giờ đã nhé.' });
    if (f.end <= f.start) return this.setState({ err: 'Giờ kết thúc phải sau giờ bắt đầu.' });
    if (f.mode !== 'only' && f.repeat !== 'none' && f.until && f.until < f.date) return this.setState({ err: 'Ngày kết thúc lặp phải sau ngày bắt đầu.' });
    const { mode, from, ...e } = f; e.title = e.title.trim();
    const done = { screen: 'calendar', hist: [], form: null, day: f.date };
    if (mode === 'only' && f.date === from) return this.change('events', D.events.map((x) => x.id === f.id ? { ...x, ex: { ...(x.ex || {}), [from]: { start: f.start, end: f.end, room: f.room } } } : x), `Đã đổi riêng buổi ${this.dm(from)}.`, done);
    if (mode === 'only') return this.change('events', [...D.events.map((x) => x.id === f.id ? { ...x, ex: { ...(x.ex || {}), [from]: { off: true } } } : x), { ...e, ex: undefined, id: this.id('e'), repeat: 'none' }], `Đã dời buổi ${this.dm(from)} sang ${this.dm(f.date)}.`, done);
    if (mode === 'edit') return this.change('events', D.events.map((x) => x.id === f.id ? { ...x, ...e } : x), 'Đã lưu thay đổi.', done);
    this.change('events', [...D.events, { ...e, ex: undefined, id: this.id('e') }], mode === 'makeup' ? 'Đã thêm buổi bù.' : 'Đã thêm vào lịch.', done);
  }
  saveMs(g) {
    const D = this.state.data;
    if (!g.title.trim()) return this.setState({ err: 'Chưa có tên mốc.' });
    if (!this.ok(g.date)) return this.setState({ err: 'Chọn ngày của mốc đã nhé.' });
    if (g.date < this.TODAY) return this.setState({ err: 'Ngày này đã qua. Chọn từ hôm nay trở đi.' });
    const steps = g.steps.filter((s) => s.t.trim()), id = g.id || this.id('m'), item = { ...g, id, title: g.title.trim(), steps };
    this.change('ms', g.id ? D.ms.map((x) => x.id === id ? item : x) : [...D.ms, item], g.id ? 'Đã lưu. Bước chưa xong đã dời theo.' : `Đã lưu mốc, ${steps.length} bước.`, { screen: 'milestone', msId: id, mform: null, hist: ['plan'] });
  }

  renderVals() {
    const S = this.state, D = S.data, scr = this.screen(), T = this.TODAY, raw0 = S.screen ?? this.props.start, mode = S.mode ?? (this.props.start === 'day' ? 'day' : 'week');
    const names = ['login', 'perms', 'lock', 'today', 'calendar', 'event', 'eventForm', 'plan', 'milestone', 'msForm', 'task', 'notes', 'note', 'search', 'tools', 'templates'];
    const is = Object.fromEntries(names.map((n) => [n, n === scr]));
    const tabs = ['today', 'calendar', 'plan', 'notes', 'tools'], isTab = tabs.includes(scr);
    const evt = (fn) => (e) => fn(e.target.value);
    const offline = this.props.ngoaiTuyen === true;

    // Quyền
    const q0 = this.props.quyen ?? 'du';
    const perms = S.perms ?? { noti: q0 !== 'chan-thong-bao', exact: q0 !== 'thieu-bao-thuc', pin: true };
    const P = [['noti', 'Thông báo', 'Để lời nhắc hiện ra'], ['exact', 'Báo thức chính xác', 'Android 14 thường tắt sẵn'], ['pin', 'Không giới hạn pin', 'Để máy không tắt app chạy nền']];
    const nOk = P.filter(([k]) => perms[k]).length;

    // Hôm nay
    const taskRow = (t) => {
      const late = !t.done && t.due && t.due < T;
      return { title: t.title, done: t.done, aria: 'Xong: ' + t.title, fg: t.done ? '#515b73' : '#131a2e', deco: t.done ? 'line-through' : 'none', subFg: late ? '#a11616' : '#515b73',
        sub: (late ? `Quá hạn từ ${this.dm(t.due)}` : t.due ? (t.due === T ? 'Hôm nay' : this.full(t.due)) : 'Chưa đặt hạn') + (t.time && !late ? ` · nhắc ${t.time}` : '') + (t.web ? ' · thêm từ web' : ''),
        toggle: () => this.put('tasks', t.id, { done: !t.done }), open: () => this.go('task', { taskId: t.id }) };
    };
    const msv = [...D.ms].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map((m) => this.msView(m));
    const dueSoon = msv.filter((m) => { const n = this.diff(T, D.ms.find((x) => x.id === m.id).date); return n >= 0 && n <= 14; });
    const due = dueSoon.map((m, i) => { const n = this.diff(T, D.ms.find((x) => x.id === m.id).date); return { ...m, num: n === 0 ? 'Nay' : String(n), numSize: n === 0 ? '24px' : '38px', unit: n === 0 ? '' : 'ngày nữa', bg: i ? '#ffffff' : '#1d4ed8', fg: i ? '#131a2e' : '#ffffff', sub: i ? '#515b73' : '#e3eaff' }; });
    const stepTodo = msv.flatMap((m) => m.steps.filter((s) => s.on === T && (!s.done || s.off === this.diff(T, D.ms.find((x) => x.id === m.id).date))).map((s) => ({ title: s.t, done: s.done, aria: 'Xong: ' + s.t, sub: m.title, subFg: '#515b73', fg: s.fg, deco: s.deco, toggle: s.toggle, open: m.open })));
    const tasks = [...D.tasks].sort((a, b) => ((a.due || '9') + a.time).localeCompare((b.due || '9') + b.time));
    const todo = [...tasks.filter((t) => t.due && t.due <= T).map(taskRow), ...stepTodo];
    const nowOcc = this.occ(T), dayRows = nowOcc.map((e) => { const r = this.evRow(e); return e.end <= this.NOW ? { ...r, bg: '#e8ebf3', fg: '#515b73', meta: 'Đã qua · ' + r.meta } : r; });
    const nLeft = nowOcc.filter((e) => e.end > this.NOW).length, nTodo = todo.filter((t) => !t.done).length;

    // Lịch
    const mon = this.add(S.day, -this.dow(S.day)), week = [0, 1, 2, 3, 4, 5, 6].map((i) => this.add(mon, i));
    const weekDays = week.map((x) => ({ name: this.full(x) + (x === T ? ' · hôm nay' : ''), fg: x === T ? '#1d4ed8' : '#515b73', rows: this.occ(x).map((e) => this.evRow(e)) })).filter((x) => x.rows.length);
    const dayOcc = this.occ(S.day), H = 50;
    const blocks = dayOcc.map((e) => { const second = e.clash && (e.clash.start < e.start || (e.clash.start === e.start && e.clash.id < e.id)); return { ...this.evRow(e), title: this.evName(e), meta: `${e.start}–${e.end}${e.clash ? ' · trùng giờ' : ''}`, top: `${(this.min(e.start) - 360) / 60 * H}px`, height: `${Math.max(44, (this.min(e.end) - this.min(e.start)) / 60 * H)}px`, left: second ? '204px' : '56px', width: e.clash ? '146px' : '294px' }; });

    // Chi tiết buổi
    const src = D.events.find((e) => e.id === S.evId) || D.events[0] || { id: '', title: '', role: 'hoc', start: '00:00', end: '00:00', date: T, repeat: 'none', remind: '0' };
    const one = this.occ(S.evDate).find((e) => e.id === src.id) || { ...src, on: S.evDate };
    const rep = { none: 'Không lặp', week: 'Hằng tuần', month: 'Hằng tháng', year: 'Hằng năm' };
    const rmText = (e) => +e.remind ? `${this.hm(this.min(e.start) - +e.remind)}, trước ${+e.remind === 60 ? '1 giờ' : e.remind + ' phút'}` : 'Không nhắc';
    const ev = { title: this.evName(one), when: `${this.full(one.on)} · ${one.start}–${one.end}`, place: one.room || 'Chưa ghi phòng', bg: this.ROLE[one.role].bg, fg: this.ROLE[one.role].fg, repeat: rep[src.repeat] + (src.repeat !== 'none' && src.until ? `, đến ${this.full(src.until)}` : ''), remind: rmText(one), series: src.repeat !== 'none', short: this.dm(one.on), allLabel: src.repeat !== 'none' ? 'Cả chuỗi' : 'Buổi này', hasClash: !!one.clash, clash: one.clash ? `Trùng giờ với ${this.evName(one.clash)}, ${one.clash.start}–${one.clash.end}.` : '' };

    // Form buổi
    const f0 = S.form ?? this.mkForm(), setF = (k) => evt((v) => this.setState({ form: { ...f0, [k]: v }, err: '' }));
    const f = { ...f0, isTeach: f0.role === 'day', canRepeat: ['new', 'edit'].includes(f0.mode), repeats: f0.repeat !== 'none' };
    const hit = this.ok(f0.date) && f0.start && f0.end > f0.start ? this.occ(f0.date).find((o) => o.id !== f0.id && o.start < f0.end && f0.start < o.end) : null;

    // Form mốc
    const g = S.mform ?? this.mkMs(), setG = (k) => evt((v) => this.setState({ mform: { ...g, [k]: v }, err: '' }));
    const gOk = this.ok(g.date);
    const gsteps = g.steps.map((s, i) => ({ ...s, aria: `Bước ${i + 1}`, rm: `Bỏ bước ${s.t}`, when: gOk ? this.DOW[this.dow(this.stepDate(g, s))].replace('Thứ ', 'T.').replace('Chủ nhật', 'CN') + ' ' + this.dm(this.stepDate(g, s)) : '', edit: evt((v) => this.setState({ mform: { ...g, steps: g.steps.map((x, k) => k === i ? { ...x, t: v } : x) } })), remove: () => this.setState({ mform: { ...g, steps: g.steps.filter((_, k) => k !== i) } }) }));

    // Việc
    const t = D.tasks.find((x) => x.id === S.taskId) || { title: '', due: '', time: '' };
    const tk = { ...t, setTitle: evt((v) => this.put('tasks', t.id, { title: v })), setDue: evt((v) => this.put('tasks', t.id, { due: v })), setTime: evt((v) => this.put('tasks', t.id, { time: v })),
      status: t.done ? 'Việc đã xong, không nhắc nữa.' : !t.time || !t.due ? 'Có đủ ngày và giờ thì app mới nhắc.' : !perms.noti ? 'Máy đang chặn thông báo nên sẽ không nhắc được.' : t.web ? 'Thêm từ web. Máy này đã nhận và đặt nhắc.' : 'Máy này đã đặt nhắc.',
      doneLabel: t.done ? 'Đánh dấu chưa xong' : 'Đánh dấu đã xong', toggle: () => this.put('tasks', t.id, { done: !t.done }), del: () => this.change('tasks', D.tasks.filter((x) => x.id !== t.id), 'Đã xóa việc.', { screen: 'plan', hist: [] }) };

    // Ghi chú
    const RC = [['hoc', 'Học'], ['day', 'Dạy'], ['duan', 'Dự án']], nf = this.fold(S.nq).trim();
    const noteList = D.notes.filter((n) => (S.nrole === 'all' || n.role === S.nrole) && (!nf || this.fold(n.title + ' ' + n.body).includes(nf))).map((n) => { const m = D.ms.find((x) => x.id === n.ms), b = n.body.split('\n')[0]; return { title: n.title || 'Chưa có tiêu đề', preview: b.length > 62 ? b.slice(0, 60) + '…' : b, meta: this.ROLE[n.role].n + (m ? ' · ' + m.title : ''), tagFg: this.ROLE[n.role].fg, open: () => this.go('note', { noteForm: { ...n } }) }; });
    const nt0 = S.noteForm ?? { title: '', body: '', role: 'hoc', ms: '' }, setN = (k) => evt((v) => this.setState({ noteForm: { ...nt0, [k]: v } }));
    const nt = { ...nt0, setTitle: setN('title'), setBody: setN('body'), setMs: setN('ms'), chips: this.chips(RC, nt0.role, (k) => this.setState({ noteForm: { ...nt0, role: k } }), true), opts: D.ms, delLabel: nt0.id ? 'Xóa' : 'Bỏ',
      del: () => nt0.id ? this.change('notes', D.notes.filter((n) => n.id !== nt0.id), 'Đã xóa ghi chú.', { screen: 'notes', hist: [], noteForm: null }) : this.setState({ screen: 'notes', hist: [], noteForm: null }),
      save: () => !nt0.title.trim() && !nt0.body.trim() ? this.setState({ toast: { text: 'Ghi chú còn trống.' } }) : this.change('notes', nt0.id ? D.notes.map((n) => n.id === nt0.id ? nt0 : n) : [{ ...nt0, id: this.id('n') }, ...D.notes], 'Đã lưu ghi chú.', { screen: 'notes', hist: [], noteForm: null, nrole: 'all', nq: '' }) };

    // Tìm
    const qf = this.fold(S.q).trim(), match = (s) => qf && this.fold(s).includes(qf);
    const found = [...D.events.filter((e) => match(this.evName(e) + ' ' + e.room)).map((e) => { let x = e.date; for (let i = 0; i < 370; i++) { const c = this.add(T, i); if (this.occ(c).some((o) => o.id === e.id)) { x = c; break; } } return { title: this.evName(e), sub: `Lịch · ${this.full(x)} · ${e.start}`, open: () => this.go('event', { evId: e.id, evDate: x }) }; }),
      ...msv.filter((m) => match(m.title + ' ' + m.steps.map((s) => s.t).join(' '))).map((m) => ({ title: m.title, sub: `Mốc · ${m.when}`, open: m.open })),
      ...D.tasks.filter((x) => match(x.title)).map((x) => ({ title: x.title, sub: 'Việc · ' + taskRow(x).sub, open: () => this.go('task', { taskId: x.id }) })),
      ...D.notes.filter((n) => match(n.title + ' ' + n.body)).map((n) => ({ title: n.title, sub: 'Ghi chú · ' + this.ROLE[n.role].n, open: () => this.go('note', { noteForm: { ...n } }) }))];

    // Mẫu
    const tpl = D.tpl[S.tplType], setTpl = (list) => this.setState({ data: { ...D, tpl: { ...D.tpl, [S.tplType]: list } } });
    const tplSteps = tpl.map((s, i) => ({ ...s, off: String(s.off), aria: `Tên bước ${i + 1}`, ariaOff: `Bước ${i + 1}, số ngày trước mốc`, rm: `Bỏ bước ${s.t}`, setT: evt((v) => setTpl(tpl.map((x, k) => k === i ? { ...x, t: v } : x))), setOff: evt((v) => setTpl(tpl.map((x, k) => k === i ? { ...x, off: Math.max(0, Math.min(60, parseInt(v, 10) || 0)) } : x))), remove: () => setTpl(tpl.filter((_, k) => k !== i)) }));

    // Ghi nhanh
    const capText = S.capText ?? (raw0 === 'capture' ? 'thứ 5 tuần sau 14h nộp báo cáo' : ''), capOpen = S.capOpen ?? raw0 === 'capture';
    const cp = this.parse(capText), cap = { ...cp, ...S.capOv }, setC = (k) => evt((v) => this.setState({ capOv: { ...S.capOv, [k]: v } }));
    const capClosed = { capOpen: false, capText: null, capOv: {}, screen: scr };
    const saveCap = () => {
      if (cap.type === 'ms') return this.setState({ ...capClosed, hist: [...S.hist, scr], screen: 'msForm', toast: null, err: '', mform: this.mkMs({ title: cap.title, date: cap.date || this.add(T, 7), time: cap.time, ...(/\bthi\b/.test(this.fold(cap.title)) ? { type: 'thi' } : {}) }) });
      if (cap.type === 'event') return this.setState({ ...capClosed, hist: [...S.hist, scr], screen: 'eventForm', toast: null, err: '', form: this.mkForm({ title: cap.title, role: /\bday\b/.test(this.fold(cap.title)) ? 'day' : 'hoc', date: cap.date || T, start: cap.time || '07:00', end: this.hm(this.min(cap.time || '07:00') + 60) }) });
      if (!cap.title.trim()) return this.setState({ capOv: { ...S.capOv, title: '' } });
      if (cap.type === 'note') return this.change('notes', [{ id: this.id('n'), title: cap.title, body: '', role: 'hoc', ms: '' }, ...D.notes], 'Đã lưu vào Ghi chú.', capClosed);
      this.change('tasks', [...D.tasks, { id: this.id('t'), title: cap.title, due: cap.date, time: cap.time, done: false }], cap.date ? `Đã lưu việc, ${this.full(cap.date)}.` : 'Đã lưu vào Việc lẻ.', capClosed);
    };
    const capHint = !cap.title.trim() ? 'Chưa thấy tên việc.' : cap.type === 'note' ? 'Lưu vào Ghi chú, không nhắc.' : !cap.date && !cap.time ? 'Chưa thấy ngày giờ. Chọn thêm hoặc để trống.' : !cp.sure && !S.capOv.date ? `Mình đoán là ${this.full(cap.date)}. Kiểm tra lại nhé.` : !this.ok(cap.date) ? 'Chưa rõ ngày nào.' : !cap.time ? `${this.full(cap.date)}. Chưa rõ giờ, bạn chọn hoặc để trống.` : `${this.full(cap.date)}, ${cap.time}.`;

    // Màn khóa
    const nightScr = raw0 === 'night' || S.lockNight === true, T1 = this.add(T, 1);
    const nightRows = [...this.occ(T1).map((e) => ({ text: `${e.start} ${this.evName(e)}` })), ...msv.flatMap((m) => m.steps.filter((s) => s.on === T1 && !s.done).map((s) => ({ text: `Bước: ${s.t}, ${m.title}` }))), ...D.tasks.filter((x) => x.due === T1 && !x.done).map((x) => ({ text: `Việc: ${x.title}` }))];
    const setT1 = (patch, msg) => this.setState({ data: { ...D, tasks: D.tasks.map((x) => x.id === 't1' ? { ...x, ...patch } : x) }, lockStep: 'result', lockMsg: msg });
    const ico = { today: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5', calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M3 10h18M8 3v4M16 3v4', plan: 'M5 21V4h13l-3 4.5 3 4.5H5', notes: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7', tools: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' };
    const label = { today: 'Hôm nay', calendar: 'Lịch', plan: 'Kế hoạch', notes: 'Ghi chú', tools: 'Tiện ích' };
    const formTitle = { new: 'Thêm vào lịch', edit: src.repeat !== 'none' ? 'Sửa cả chuỗi' : 'Sửa buổi', only: 'Đổi riêng một buổi', makeup: 'Thêm buổi bù' };
    const sub = { event: 'Chi tiết buổi', eventForm: formTitle[f0.mode], milestone: 'Mốc', msForm: g.id ? 'Sửa mốc' : 'Tạo mốc', task: 'Chi tiết việc', note: nt0.id ? 'Sửa ghi chú' : 'Ghi chú mới', search: 'Tìm', templates: 'Mẫu checklist' };

    return {
      is, isTab, isSub: scr in sub, subTitle: sub[scr] || '', offline, back: () => this.back(),
      login: () => this.setState({ screen: 'perms', onboard: true, hist: [], perms: { noti: false, exact: false, pin: false }, testSent: false }),
      permRows: P.map(([k, name, why], i) => ({ name, why, line: i ? '1px solid #d9deea' : '0', label: perms[k] ? 'Đã cấp' : 'Cấp quyền', bg: perms[k] ? '#d6f0e3' : '#1d4ed8', fg: perms[k] ? '#0e4d33' : '#ffffff', bd: perms[k] ? '#d6f0e3' : '#1d4ed8', toggle: () => this.setState({ perms: { ...perms, [k]: !perms[k] }, testSent: false }) })),
      testText: !S.testSent ? 'Bấm nút rồi tắt màn hình. Một phút sau máy phải báo.' : perms.noti ? 'Đã đặt lúc 16:21. Tắt màn hình và đợi máy báo.' : 'Máy đang chặn thông báo, nên lời nhắc này sẽ không hiện. Cấp quyền Thông báo rồi thử lại.',
      testLabel: S.testSent ? 'Gửi lại' : 'Gửi nhắc thử sau 1 phút', testSent: S.testSent && perms.noti, sendTest: () => this.setState({ testSent: true }), seeLock: () => this.go('lock', { lockStep: 'open', lockNight: false }),
      enter: () => S.onboard ? this.setState({ screen: 'today', onboard: false, hist: [] }) : this.back(), enterLabel: S.onboard ? (nOk === 3 ? 'Vào app' : 'Để sau, vào app') : 'Xong',
      warn: nOk < 3, warnBg: perms.noti ? '#ffe3c7' : '#fde2e2', warnFg: perms.noti ? '#6b2f00' : '#7f1d1d', warnTitle: perms.noti ? 'Nhắc có thể trễ' : 'Máy đang chặn thông báo', warnText: perms.noti ? 'Còn thiếu quyền. Bấm để bật.' : 'Lời nhắc sẽ không hiện. Bấm để bật lại.',
      goPerms: () => this.go('perms', { onboard: false }), permText: nOk === 3 ? 'Đủ 3 quyền' : `Thiếu ${3 - nOk} quyền`, permFg: nOk === 3 ? '#0e4d33' : '#a11616',
      lockTime: nightScr ? S.nightTime : '17:00', lockDay: !nightScr, lockNight: nightScr, lockOpen: S.lockStep === 'open', lockMoving: S.lockStep === 'move', lockResult: S.lockStep === 'result', lockMsg: S.lockMsg,
      lockDone: () => setT1({ done: true }, 'Đã xong. Không nhắc nữa.'), lockSnooze: () => setT1({ time: '17:15' }, 'Sẽ nhắc lại lúc 17:15.'), lockMove: () => this.setState({ lockStep: 'move' }),
      moveOpts: [{ label: 'Tối nay, 21:00', pick: () => setT1({ time: '21:00' }, 'Đã dời sang 21:00 tối nay.') }, { label: 'Sáng mai, 07:00', pick: () => setT1({ due: T1, time: '07:00' }, 'Đã dời sang 07:00 sáng mai.') }, { label: 'Chọn giờ khác trong app', pick: () => this.setState({ screen: 'task', taskId: 't1', hist: ['today'] }) }],
      nightRows, nightCount: nightRows.length ? `${nightRows.length} mục` : 'không có gì', nightMissed: D.tasks.some((x) => x.id === 't2' && !x.done && x.due < T), missDone: () => this.put('tasks', 't2', { done: true }), missMove: () => this.put('tasks', 't2', { due: T1 }),
      openApp: () => this.setState({ screen: 'today', hist: [], lockNight: false, lockStep: 'open' }),
      todaySum: `${nLeft ? `Còn ${nLeft} buổi` : 'Không còn buổi nào'}, ${nTodo ? `${nTodo} việc cần làm` : 'xong hết việc'}`, goSearch: () => this.go('search'), due, noDue: !due.length, todo, noTodo: !todo.length, dayRows, noDay: !dayRows.length,
      modes: [['week', 'Tuần'], ['day', 'Ngày']].map(([k, l]) => ({ label: l, on: mode === k, bg: mode === k ? '#ffffff' : 'transparent', pick: () => this.setState({ mode: k }) })), weekMode: mode === 'week', dayMode: mode === 'day',
      prevWeek: () => this.setState({ day: this.add(S.day, -7) }), nextWeek: () => this.setState({ day: this.add(S.day, 7) }), thisWeek: () => this.setState({ day: T }), weekLabel: `${this.dm(week[0])} – ${this.dm(week[6])}/${week[6].slice(0, 4)}`,
      strip: week.map((x, i) => ({ dow: i < 6 ? 'T' + (i + 2) : 'CN', num: String(+x.slice(8)), aria: this.full(x), bg: x === S.day ? '#1d4ed8' : x === T ? '#dfe8ff' : 'transparent', fg: x === S.day ? '#ffffff' : '#131a2e', pick: () => this.setState({ day: x, mode: 'day' }) })), weekDays, noWeek: !weekDays.length,
      hours: Array.from({ length: 17 }, (_, i) => ({ top: `${i * H}px`, label: String(i + 6).padStart(2, '0') + ':00' })), blocks, newEvent: () => this.go('eventForm', { form: this.mkForm({ repeat: 'week' }) }),
      ev, evOnly: () => this.go('eventForm', { form: this.mkForm({ ...one, mode: 'only', from: one.on, date: one.on }) }), evMakeup: () => this.go('eventForm', { form: this.mkForm({ ...one, id: undefined, ex: undefined, mode: 'makeup', repeat: 'none', title: src.title + ' (bù)', date: this.add(one.on, 1) }) }), evEdit: () => this.go('eventForm', { form: this.mkForm({ ...src, mode: 'edit' }) }),
      evOff: () => this.change('events', D.events.map((e) => e.id === src.id ? { ...e, ex: { ...(e.ex || {}), [one.on]: { off: true } } } : e), `Đã cho nghỉ buổi ${this.dm(one.on)}. Các buổi khác giữ nguyên.`, { screen: 'calendar', hist: [], day: one.on }),
      evDelete: () => this.change('events', D.events.filter((e) => e.id !== src.id), src.repeat !== 'none' ? 'Đã xóa cả chuỗi.' : 'Đã xóa buổi.', { screen: 'calendar', hist: [], day: one.on }),
      f, set: { title: setF('title'), date: setF('date'), start: setF('start'), end: setF('end'), room: setF('room'), repeat: setF('repeat'), until: setF('until'), remind: setF('remind') }, roleChips: this.chips(RC, f0.role, (k) => this.setState({ form: { ...f0, role: k } }), true), teachChips: this.chips([['chinh', 'Đứng chính'], ['tro', 'Trợ giảng']], f0.kind, (k) => this.setState({ form: { ...f0, kind: k } })),
      formClash: !!hit, clashText: hit ? `Trùng giờ với ${this.evName(hit)}, ${hit.start}–${hit.end}. Vẫn lưu được.` : '', shortMonth: f0.repeat === 'month' && +(f0.date || '').slice(8) > 28, hasErr: !!S.err, err: S.err, saveEvent: () => this.saveEvent(f0), saveEventLabel: f0.mode === 'only' ? 'Lưu riêng buổi này' : f0.mode === 'makeup' ? 'Thêm buổi bù' : f0.mode === 'edit' ? 'Lưu thay đổi' : 'Thêm vào lịch',
      msList: msv, noMs: !msv.length, allTasks: tasks.map(taskRow), newMs: () => this.go('msForm', { mform: this.mkMs() }), ms: msv.find((m) => m.id === S.msId) || msv[0] || { steps: [] }, msEdit: () => this.go('msForm', { mform: { ...(D.ms.find((m) => m.id === S.msId) || D.ms[0]) } }), msDelete: () => this.change('ms', D.ms.filter((m) => m.id !== S.msId), 'Đã xóa mốc và các bước.', { screen: 'plan', hist: [] }),
      g, gset: { title: setG('title'), date: setG('date'), time: setG('time') }, typeChips: this.chips(Object.entries(this.TYPE), g.type, (k) => this.setState({ mform: { ...g, type: k, steps: D.tpl[k].map((s) => ({ ...s, done: false })) } })), gsteps, squeezed: gOk && g.date >= T && g.steps.some((s) => !s.done && this.add(g.date, -s.off) < T), saveMs: () => this.saveMs(g),
      tk, nq: S.nq, setNq: evt((v) => this.setState({ nq: v })), noteChips: this.chips([['all', 'Tất cả'], ...RC], S.nrole, (k) => this.setState({ nrole: k })), noteList, noNotes: !noteList.length, newNote: () => this.go('note', { noteForm: null }), nt,
      ideaList: D.ideas.map((i) => ({ t: i.t, make: () => this.setState({ data: { ...D, ideas: D.ideas.filter((x) => x.id !== i.id), tasks: [...D.tasks, { id: this.id('t'), title: i.t, due: '', time: '', done: false }] }, toast: { text: 'Đã chuyển sang Việc lẻ.', prev: D } }) })), idea: S.idea, setIdea: evt((v) => this.setState({ idea: v })), addIdea: () => S.idea.trim() && this.setState({ data: { ...D, ideas: [...D.ideas, { id: this.id('i'), t: S.idea.trim() }] }, idea: '' }),
      q: S.q, setQ: evt((v) => this.setState({ q: v })), found, foundText: !qf ? 'Gõ không dấu cũng ra, ví dụ “bao cao”.' : found.length ? '' : 'Không thấy gì khớp.',
      night: S.night, toggleNight: () => this.setState({ night: !S.night }), nightTime: S.nightTime, setNight: evt((v) => this.setState({ nightTime: v || '21:00' })), seeNight: () => this.go('lock', { lockNight: true }), goTemplates: () => this.go('templates'), syncText: offline ? 'Chờ có mạng để đồng bộ' : 'Đã đồng bộ', logout: () => this.setState({ screen: 'login', hist: [], toast: null }),
      tplChips: this.chips(Object.entries(this.TYPE), S.tplType, (k) => this.setState({ tplType: k })), tplSteps, addTpl: () => setTpl([...tpl, { t: 'Bước mới', off: 0 }]),
      nav: tabs.map((k) => ({ label: label[k], d: ico[k], fg: k === scr ? '#1d4ed8' : '#515b73', fw: k === scr ? '700' : '500', cur: k === scr ? 'page' : undefined, go: () => this.tab(k) })),
      openCapture: () => this.setState({ capOpen: true, capText: '', capOv: {}, toast: null }), closeCapture: () => this.setState(capClosed), capOpen, capText, setCap: evt((v) => this.setState({ capText: v, capOv: S.capOv.type ? { type: S.capOv.type } : {} })), capHas: !!capText.trim(), cap, capSet: { title: setC('title'), date: setC('date'), time: setC('time') }, capChips: this.chips([['ms', 'Mốc'], ['task', 'Việc'], ['event', 'Lịch'], ['note', 'Ghi chú']], cap.type, (k) => this.setState({ capOv: { ...S.capOv, type: k } })), capDated: cap.type !== 'note', capHint, saveCap, capSave: cap.type === 'ms' ? 'Tiếp: xem checklist' : cap.type === 'event' ? 'Tiếp: xem giờ học, dạy' : cap.type === 'note' ? 'Lưu ghi chú' : 'Lưu việc',
      hasToast: !!S.toast && scr !== 'lock', toastText: S.toast ? S.toast.text : '', canUndo: !!(S.toast && S.toast.prev), undo: () => this.setState({ data: S.toast.prev, toast: null, screen: { milestone: 'plan', task: 'plan', event: 'calendar' }[scr] || scr }), closeToast: () => this.setState({ toast: null }), toastBottom: isTab ? '84px' : '90px'
    };
  }
}
