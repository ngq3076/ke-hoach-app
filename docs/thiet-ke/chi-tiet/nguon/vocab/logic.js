class Component extends DCLogic {
  DATA = __DATA__;
  state = { tab: 'en', stack: [], q: '', known: {}, saved: {}, open: {}, hide: false, time: '07:00', want: { en: { count: 5, level: 'B', topics: [] }, it: { count: 3, level: 1, topics: [] } } };
  NAME = { en: 'Tiếng Anh', it: 'Chuyên ngành CNTT' };
  NEW = { en: 'New Vocab', it: 'New IT Vocab' };
  LEVELS = { en: [['A', 'A · cơ bản'], ['B', 'B · vừa'], ['C', 'C · khó']], it: [[1, 'Cơ bản'], [2, 'Trong nghề'], [3, 'Chuyên sâu']] };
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
  tone(on) { return { on, bg: on ? '#1d4ed8' : '#ffffff', fg: on ? '#ffffff' : '#131a2e', bd: on ? '#1d4ed8' : '#c5cde2' }; }
  detail(set, w) {
    const e = this.DATA[set].words.find((x) => x.w === w) || this.DATA[set].words[0], it = set === 'it', said = {};
    if (it) e.x.forEach(([en, sense]) => { said[sense || e.m[0][0] + 0] = en; });
    else { (e.y || []).forEach(([sense, en]) => { said[sense] = en; }); said[e.i || e.m[0][0] + 0] = e.x[0]; }
    const other = it ? 'en' : 'it', twin = this.DATA[other].words.find((x) => x.w === e.w), id = set + e.w;
    const facts = it ? (e.g ? [{ k: '', t: e.g, x: '', b: 400 }] : []) : [e.v && { k: 'Quá khứ, phân từ', t: e.v.join(' · '), x: '' }, e.s && { k: 'Số nhiều', t: e.s, x: '' }, e.u && { k: 'Danh từ không đếm được', t: 'Không thêm s, không dùng a, an', x: '' }, ...(e.g || []).map(([t, x]) => ({ k: 'Mẫu câu', t, x })), e.o && { k: 'Trái nghĩa', t: e.o.join(', '), x: '' }, e.n && { k: 'Lưu ý', t: e.n, x: '' }].filter(Boolean).map((f) => ({ b: 600, ...f }));
    const c = it ? (e.c || e.ct ? [{ words: (e.c || []).map(([w, vi]) => ({ w, vi })), tip: e.ct || '' }] : []) : (e.c || []).map(([tip, list]) => ({ tip, words: list.map(([w, vi]) => ({ w, vi })) }));
    return {
      w: e.w, sound: e.us ? `Anh /${e.ipa}/ · Mỹ /${e.us}/` : `/${e.ipa}/`, place: `${this.topicName(set, e.t)} · ${it ? this.levelName(set, e.lv) : 'cấp ' + e.lv}`,
      m: e.m.map(([p, list]) => ({ pos: this.POS[p], list: list.map((vi, n) => ({ vi, en: said[p + n] || '' })) })),
      hasOther: !!twin, otherLabel: it ? 'Nghĩa trong tiếng Anh thường ngày' : 'Nghĩa trong ngành CNTT', otherVi: twin ? this.first(twin) : '', goOther: () => this.go({ screen: 'word', set: other, w: e.w }),
      hasC: c.length > 0, c, facts, errs: it ? [] : (e.e || []).map(([bad, good]) => ({ bad, good })), hasG: facts.length > 0 || (!it && !!e.e),
      family: (e.f || []).map(([w, p, vi]) => ({ w, pos: this.POS[p] || '', vi: vi || '' })), hasF: !!(e.f && e.f.length),
      pv: { has: !!(e.p && e.p.length), rows: (e.p || []).slice(0, 5).map(([en, vi, plain]) => ({ en, vi: vi || plain })) },
      k: { has: !!(e.k && e.k.length), rows: (e.k || []).slice(0, 6).map(([en, vi, s]) => ({ en, vi, said: s || (e.kx && e.kx[en]) || '' })) },
      saved: !!this.state.saved[id], saveText: this.state.saved[id] ? 'Đã lưu' : 'Lưu vào sổ', save: () => this.setState({ saved: { ...this.state.saved, [id]: !this.state.saved[id] } }),
      speak: () => { try { const v = new SpeechSynthesisUtterance(e.w); v.lang = 'en-GB'; window.speechSynthesis.speak(v); } catch (error) {} },
    };
  }
  renderVals() {
    const at = this.here(), tab = this.tab(), want = this.state.want, data = this.DATA[tab], openWord = (set, w) => () => this.go({ screen: 'word', set, w });
    const row = (set, e, i) => ({ w: e.w, ipa: e.ipa, vi: this.first(e), topic: this.topicName(set, e.t), lv: this.levelName(set, e.lv), line: i ? '#d9deea' : 'transparent', open: openWord(set, e.w), knownLabel: 'Đã biết ' + e.w, known: () => this.setState({ known: { ...this.state.known, [set + e.w]: true } }) });
    const q = this.state.q.trim().toLowerCase(), today = this.pickToday(tab), n = want[tab].count;
    const found = q ? ['en', 'it'].flatMap((set) => this.DATA[set].words.filter((e) => e.w.toLowerCase().includes(q)).map((e) => ({ w: e.w, vi: this.first(e), set: this.NAME[set], open: openWord(set, e.w), at: e.w.toLowerCase().indexOf(q) }))).sort((a, b) => a.at - b.at).slice(0, 12) : [];
    const topicSet = at.set || tab, words = at.screen === 'topic' ? this.DATA[topicSet].words.filter((e) => e.t === at.topic) : [], topic = this.DATA[topicSet].topics.find((t) => t.id === at.topic) || { name: '', n: 0 };
    const topicRow = (t, i) => ({ name: t.name, n: t.n, line: i ? '#d9deea' : 'transparent', open: () => this.go({ screen: 'topic', set: tab, topic: t.id }) });
    const word = this.detail(at.set || 'it', at.w || 'deploy');
    return {
      ...word, is: { home: at.screen === 'home', topic: at.screen === 'topic', word: at.screen === 'word', settings: at.screen === 'settings', card: at.screen === 'card' },
      back: () => this.back(), goSettings: () => this.go({ screen: 'settings' }), setName: this.NAME[at.set || tab],
      sets: ['en', 'it'].map((s) => ({ name: this.NAME[s], on: s === tab, bg: s === tab ? '#ffffff' : 'transparent', fg: s === tab ? '#1d4ed8' : '#3b4560', pick: () => this.setState({ tabPicked: s }) })),
      q: this.state.q, setQ: (e) => this.setState({ q: e.target.value }), finding: !!q, browsing: !q, found, foundText: found.length ? `Thấy ${found.length} từ` : 'Bản thử không có từ này',
      newTitle: this.NEW[tab], newSub: n ? `${n} từ mỗi ngày` : 'đang tắt', isOff: !n, isShort: n > 0 && today.length < n, shortText: `Bản thử chỉ còn ${today.length} từ hợp với mức và chủ đề đang chọn. Kho thật nhiều hơn.`,
      today: today.map((e, i) => row(tab, e, i)),
      groups: data.groups ? Object.entries(data.groups).map(([id, name]) => ({ name, topics: data.topics.filter((t) => t.group === id).map(topicRow) })) : [{ name: '', topics: data.topics.map(topicRow) }],
      topicName: topic.name, topicText: `Bản thử có ${words.length} trên ${topic.n} từ của chủ đề này.`, topicWords: words.map((e, i) => row(topicSet, e, i)),
      totalText: `Tổng ${want.en.count + want.it.count} từ mới mỗi ngày: ${want.en.count} New Vocab và ${want.it.count} New IT Vocab.`,
      blocks: ['en', 'it'].map((s) => ({
        title: this.NEW[s], name: this.NAME[s], count: want[s].count, lessLabel: `Bớt một từ ${this.NEW[s]}`, moreLabel: `Thêm một từ ${this.NEW[s]}`, levelLabel: `Mức của ${this.NEW[s]}`,
        less: () => this.change(s, { count: Math.max(0, want[s].count - 1) }), more: () => this.change(s, { count: Math.min(30, want[s].count + 1) }),
        levels: this.LEVELS[s].map(([id, name]) => ({ name, ...this.tone(want[s].level === id), pick: () => this.change(s, { level: id }) })),
        open: !!this.state.open[s], toggle: () => this.setState({ open: { ...this.state.open, [s]: !this.state.open[s] } }), toggleText: this.state.open[s] ? 'Xong' : 'Chọn',
        topicText: want[s].topics.length ? want[s].topics.map((id) => this.topicName(s, id)).join(', ') : 'Ngẫu nhiên trong mọi chủ đề',
        topics: this.DATA[s].topics.map((t) => { const on = want[s].topics.includes(t.id); return { name: t.name, ...this.tone(on), pick: () => this.change(s, { topics: on ? want[s].topics.filter((x) => x !== t.id) : [...want[s].topics, t.id] }) }; }),
      })),
      time: this.state.time, setTime: (e) => this.setState({ time: e.target.value }), hide: this.state.hide, setHide: () => this.setState({ hide: !this.state.hide }),
      cardOff: !want.en.count && !want.it.count,
      card: ['en', 'it'].filter((s) => want[s].count).map((s) => ({ title: this.NEW[s], n: `${want[s].count} từ`, words: this.pickToday(s).map((e) => e.w).join(', '), open: () => { this.setState({ tabPicked: s }); this.go({ screen: 'home' }); } })),
    };
  }
}
