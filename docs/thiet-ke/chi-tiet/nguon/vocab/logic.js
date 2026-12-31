class Component extends DCLogic {
  DATA = __DATA__;
  state = { tab: 'en', stack: [], q: '', known: {}, saved: {}, open: {}, hide: false, times: ['08:00', '12:15', '20:30'], want: { en: { count: 5, level: 'B', topics: [] }, it: { count: 3, level: 1, topics: [] } } };
  NAME = { en: 'Tiếng Anh', it: 'Chuyên ngành CNTT' };
  NEW = { en: 'New Vocab', it: 'New IT Vocab' };
  LEVELS = { en: [['A', 'Cơ bản'], ['B', 'Vừa'], ['C', 'Khó']], it: [[1, 'Cơ bản'], [2, 'Trong nghề'], [3, 'Chuyên sâu']] };
  POS = { v: 'động từ', n: 'danh từ', a: 'tính từ', r: 'trạng từ', p: 'từ nối, giới từ' };
  // Màn mở đầu lấy từ prop start: home, it, word, settings, card.
  here() {
    const first = { it: { screen: 'home', tab: 'it' }, word: { screen: 'word', set: 'it', w: 'deploy' }, settings: { screen: 'settings' }, card: { screen: 'card' } }[this.props.start] || { screen: 'home' };
    return this.state.stack.length ? this.state.stack[this.state.stack.length - 1] : first;
  }
  tab() { return this.state.tabPicked || this.here().tab || (this.props.start === 'it' ? 'it' : this.state.tab); }
  go(to) { this.setState({ stack: [...this.state.stack, to], q: '' }); }
  back() { this.setState({ stack: this.state.stack.length ? this.state.stack.slice(0, -1) : [{ screen: 'home' }] }); }
  band(set, e) { return set === 'it' ? e.lv : e.lv[0]; }
  levelName(set, lv) { return set === 'it' ? this.LEVELS.it[lv - 1][1] : lv; }
  topicName(set, id) { return (this.DATA[set].topics.find((t) => t.id === id) || {}).name || ''; }
  first(e) { return e.m[0][1][0]; }
  pickToday(set) {
    const want = this.state.want[set];
    return this.DATA[set].words.filter((e) => this.band(set, e) === want.level && !this.state.known[set + e.w] && (!want.topics.length || want.topics.includes(e.t))).slice(0, want.count);
  }
  change(set, patch) { this.setState({ want: { ...this.state.want, [set]: { ...this.state.want[set], ...patch } } }); }
  // Giờ trống thì giữ giờ cũ; trùng nhau thì chỉ còn một; luôn xếp từ sớm tới muộn.
  setTimes(list) { if (list.every(Boolean)) this.setState({ times: [...new Set(list)].sort() }); }
  // Giờ mới: hai tiếng sau giờ cuối; hết ngày hoặc trùng thì tìm giờ còn trống.
  nextTime() {
    const has = this.state.times, last = has[has.length - 1] || '06:00', hours = [Number(last.slice(0, 2)) + 2, ...Array.from({ length: 16 }, (_, i) => i + 7)].filter((h) => h < 23);
    return hours.map((h) => `${String(h).padStart(2, '0')}:${last.slice(3)}`).find((t) => !has.includes(t));
  }
  tone(on) { return { on, bg: on ? '#ffffff' : 'transparent', fg: on ? '#18181b' : '#62646c' }; }
  detail(set, w) {
    const e = this.DATA[set].words.find((x) => x.w === w) || this.DATA[set].words[0], it = set === 'it', said = {};
    if (it) e.x.forEach(([en, sense]) => { said[sense || e.m[0][0] + 0] = en; });
    else { (e.y || []).forEach(([sense, en]) => { said[sense] = en; }); said[e.i || e.m[0][0] + 0] = e.x[0]; }
    const other = it ? 'en' : 'it', twin = this.DATA[other].words.find((x) => x.w === e.w), id = set + e.w;
    const facts = it ? (e.g ? [{ k: '', t: e.g, x: '' }] : []) : [e.v && { k: 'Quá khứ, phân từ', t: e.v.join(', '), x: '' }, e.s && { k: 'Số nhiều', t: e.s, x: '' }, e.u && { k: 'Danh từ', t: 'Không đếm được', x: '' }, ...(e.g || []).map(([t, x]) => ({ k: 'Mẫu câu', t, x })), e.o && { k: 'Trái nghĩa', t: e.o.join(', '), x: '' }, e.n && { k: 'Lưu ý', t: e.n, x: '' }].filter(Boolean).map((f) => f);
    const c = it ? (e.c || e.ct ? [{ words: (e.c || []).map(([w, vi]) => ({ w, vi })), tip: e.ct || '' }] : []) : (e.c || []).map(([tip, list]) => ({ tip, words: list.map(([w, vi]) => ({ w, vi })) }));
    return {
      w: e.w, sound: e.us ? `Anh /${e.ipa}/, Mỹ /${e.us}/` : `/${e.ipa}/`,
      m: e.m.map(([p, list]) => ({ pos: this.POS[p], list: list.map((vi, n) => ({ vi, en: said[p + n] || '' })) })),
      hasOther: !!twin, otherLabel: it ? 'Nghĩa thường ngày' : 'Trong CNTT', otherVi: twin ? this.first(twin) : '', goOther: () => this.go({ screen: 'word', set: other, w: e.w }),
      hasC: c.length > 0, c, facts, errs: it ? [] : (e.e || []).map(([bad, good]) => ({ bad, good })), hasG: facts.length > 0 || (!it && !!e.e),
      family: (e.f || []).map(([w, p, vi]) => ({ w, pos: this.POS[p] || '', vi: vi || '' })), hasF: !!(e.f && e.f.length),
      pv: { has: !!(e.p && e.p.length), rows: (e.p || []).slice(0, 5).map(([en, vi, plain]) => ({ en, vi: vi || plain })) },
      k: { has: !!(e.k && e.k.length), rows: (e.k || []).slice(0, 6).map(([en, vi, s]) => ({ en, vi, said: s || (e.kx && e.kx[en]) || '' })) },
      saved: !!this.state.saved[id], saveText: this.state.saved[id] ? 'Bỏ lưu' : 'Lưu', saveFill: this.state.saved[id] ? 'currentColor' : 'none', save: () => this.setState({ saved: { ...this.state.saved, [id]: !this.state.saved[id] } }),
      speak: () => { try { const v = new SpeechSynthesisUtterance(e.w); v.lang = 'en-GB'; window.speechSynthesis.speak(v); } catch (error) {} },
    };
  }
  renderVals() {
    const at = this.here(), tab = this.tab(), want = this.state.want, data = this.DATA[tab], openWord = (set, w) => () => this.go({ screen: 'word', set, w });
    const row = (set, e, i) => ({ w: e.w, ipa: e.ipa, vi: this.first(e), topic: this.topicName(set, e.t), lv: this.levelName(set, e.lv), open: openWord(set, e.w), knownLabel: 'Đã biết ' + e.w, known: () => this.setState({ known: { ...this.state.known, [set + e.w]: true } }) });
    const q = this.state.q.trim().toLowerCase(), today = this.pickToday(tab), n = want[tab].count;
    const found = q ? ['en', 'it'].flatMap((set) => this.DATA[set].words.filter((e) => e.w.toLowerCase().includes(q)).map((e) => ({ w: e.w, vi: this.first(e), set: this.NAME[set], open: openWord(set, e.w), at: e.w.toLowerCase().indexOf(q) }))).sort((a, b) => a.at - b.at).slice(0, 12) : [];
    const topicSet = at.set || tab, words = at.screen === 'topic' ? this.DATA[topicSet].words.filter((e) => e.t === at.topic) : [], topic = this.DATA[topicSet].topics.find((t) => t.id === at.topic) || { name: '', n: 0 };
    const topicRow = (t, i) => ({ name: t.name, n: t.n, open: () => this.go({ screen: 'topic', set: tab, topic: t.id }) });
    const word = this.detail(at.set || 'it', at.w || 'deploy');
    return {
      ...word, is: { home: at.screen === 'home', topic: at.screen === 'topic', word: at.screen === 'word', settings: at.screen === 'settings', card: at.screen === 'card' },
      back: () => this.back(), goSettings: () => this.go({ screen: 'settings' }), setName: this.NAME[at.set || tab],
      sets: ['en', 'it'].map((s) => ({ name: this.NAME[s], on: s === tab, ...this.tone(s === tab), pick: () => this.setState({ tabPicked: s }) })),
      q: this.state.q, setQ: (e) => this.setState({ q: e.target.value }), finding: !!q, browsing: !q, found, noFound: !found.length,
      newTitle: this.NEW[tab], isOff: !n, isShort: n > 0 && !today.length,
      today: today.map((e, i) => row(tab, e, i)),
      groups: data.groups ? Object.entries(data.groups).map(([id, name]) => ({ name, topics: data.topics.filter((t) => t.group === id).map(topicRow) })) : [{ name: 'Chủ đề', topics: data.topics.map(topicRow) }],
      topicName: topic.name, topicWords: words.map((e, i) => row(topicSet, e, i)),
      blocks: ['en', 'it'].map((s) => ({
        title: this.NEW[s], count: want[s].count, lessLabel: `Bớt một từ ${this.NEW[s]}`, moreLabel: `Thêm một từ ${this.NEW[s]}`, levelLabel: `Mức của ${this.NEW[s]}`,
        less: () => this.change(s, { count: Math.max(0, want[s].count - 1) }), more: () => this.change(s, { count: Math.min(30, want[s].count + 1) }),
        levels: this.LEVELS[s].map(([id, name]) => ({ name, ...this.tone(want[s].level === id), pick: () => this.change(s, { level: id }) })),
        open: !!this.state.open[s], toggle: () => this.setState({ open: { ...this.state.open, [s]: !this.state.open[s] } }),
        topicText: want[s].topics.length ? want[s].topics.map((id) => this.topicName(s, id)).join(', ') : 'Ngẫu nhiên',
        topics: this.DATA[s].topics.map((t) => { const on = want[s].topics.includes(t.id); return { name: t.name, ...this.tone(on), pick: () => this.change(s, { topics: on ? want[s].topics.filter((x) => x !== t.id) : [...want[s].topics, t.id] }) }; }),
      })),
      times: this.state.times.map((t, i) => ({ t, label: `Giờ nhắc ${i + 1}`, dropLabel: `Bỏ giờ ${t}`, set: (e) => this.setTimes(this.state.times.map((x, j) => (j === i ? e.target.value : x))), drop: () => this.setTimes(this.state.times.filter((_, j) => j !== i)) })),
      noTimes: !this.state.times.length, canAdd: this.state.times.length < 12, addTime: () => this.setTimes([...this.state.times, this.nextTime()]), hide: this.state.hide, setHide: () => this.setState({ hide: !this.state.hide }),
      cardOn: want.en.count + want.it.count > 0,
      card: ['en', 'it'].filter((s) => want[s].count).map((s) => ({ title: this.NEW[s], n: want[s].count, words: this.pickToday(s).map((e) => e.w).join(', '), open: () => { this.setState({ tabPicked: s }); this.go({ screen: 'home' }); } })),
    };
  }
}
