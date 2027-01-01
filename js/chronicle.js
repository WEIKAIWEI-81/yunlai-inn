// 用途：客棧評價結局與經營手札
// ============================================================
//  v11：客棧評價（五種結局）＋經營手札
//  （載入順序：… → veil → chronicle → ui）
// ============================================================

// ---------- 客棧評價：由好到壞，符合的第一個就是結局 ----------
// v245（作者 2026-12-31「天下第一樓的名聲跟所有的名聲再做調整，計算假設踢館都符合要求加上你試玩的情況」）：名聲 5000／3500／2000／800 → 8000／6000／4000／1500。
//   試玩那一輪踢館只贏 4 場，名聲就有 7,495。照每天的紀錄重算、踢館和包場剛好達標時，年底大約是 8,690（五星）、7,340（四星，客棧停在四級）、7,170（三星，停在三級）、4,660（二星，停在二級）
//   踢館場數直接寫 11、8、5（以前這裡寫 12、10、7，再由 inn-01.js 改掉，結局畫廊讀到的是改掉以前的數字）
const INN_RANKS = [
  { r: 1, stars: 5, name: '天下第一樓', req: { banquet: 5, duels: 11, inn: 5, rep: 8000 },
    see: '樓上樓下的燈籠全都點上了。街坊站在雪地裡仰著頭看，有人還把孩子扛到肩膀上。',
    lines: [['uncle', '我這一路走回來，不管是茶樓還是酒館，大家說的都是同一句話：「天下第一樓就在桃溪鎮」。'],
      ['uncle', '這一整年，包場沒有搞砸過一場，上門踢館的人也沒有一個討到便宜。這塊招牌現在的份量，可比叔父交給你的時候重多嘍。'],
      ['uncle', '從今以後，叔父得叫你一聲「大掌櫃」啦！']] },
  { r: 2, stars: 4, name: '名動天下', req: { banquet: 3, duels: 8, inn: 4, rep: 6000 },
    see: '這麼晚了，門口還是有人。挑擔子的、牽驢子的、帶著孩子趕路的，都在問今晚還有沒有空房。',
    lines: [['uncle', '一路上聽人說起雲來客棧，好幾次我都以為說的是別家。'],
      ['uncle', '{好小子，|好丫頭，}叔父果然沒看錯人。這塊招牌就交給你了。']] },
  { r: 3, stars: 3, name: '遠近馳名', req: { duels: 5, inn: 3, rep: 4000 },
    see: '鄰鎮來的馬車剛停好，車夫正往手上呵氣。門口排著七八個撐傘的人，都是來投宿的。',
    lines: [['uncle', '客棧的名聲都傳到鄰鎮去了，做得不錯。'],
      ['uncle', '這塊招牌就交給你了。好好幹，叔父以後出門，也敢跟人說這是我家的店了。']] },
  { r: 4, stars: 2, name: '小有名氣', req: { inn: 2, rep: 1500 },
    see: '門口掛著兩盞紅燈籠。長凳上的雪剛撥掉，又薄薄地蓋了一層。',
    lines: [['uncle', '嗯……鎮上的人都認得這塊招牌了。比起一年前，總算有點樣子。'],
      ['uncle', '不過嘛，離「客似雲來」還差得遠。明年再加把勁。']] },
  { r: 5, stars: 1, name: '原地踏步', req: {},
    see: '茅草屋頂上積著厚厚的雪，門口只掛了一盞燈籠。雪地上的腳印，都是自家人踩出來的。',
    lines: [['uncle', '……桌子還是那幾張，招牌也還是那一塊。'],
      ['uncle', '咳，客棧還在，大家都還在就好。明年叔父陪你從頭來過。']] },
];

const Chronicle = {
  banquetWins() { return Object.values(G.banquets || {}).filter(b => b && b.res === 'win').length; },
  duelWins() { let n = 0; for (let m = 1; m <= 12; m++) if (G.duelResults[m] === 'win') n++; return n; },
  stats() { return { banquet: Chronicle.banquetWins(), duels: Chronicle.duelWins(), inn: G.innLevel, rep: G.rep }; },
  reqText(k, n) {
    if (k === 'banquet') return `包場成功 ${n} 次以上`;
    if (k === 'duels') return n >= 12 ? '踢館全部守住（12 戰全勝）' : `踢館勝 ${n} 場以上`;
    if (k === 'inn') return `客棧升到「${INN_LEVELS[n].name}」`;
    if (k === 'rep') return `名聲 ${n} 以上`;
    return k;
  },
  have(k, st) { return k === 'inn' ? INN_LEVELS[st.inn].name : st[k]; },
  checks(rank, st) {
    return Object.entries(rank.req).map(([k, n]) => ({ k, n, ok: st[k] >= n, text: Chronicle.reqText(k, n), have: Chronicle.have(k, st) }));
  },
  evaluate() {
    const st = Chronicle.stats();
    const rank = INN_RANKS.find(R => Chronicle.checks(R, st).every(c => c.ok)) || INN_RANKS[INN_RANKS.length - 1];
    const up = INN_RANKS[rank.r - 2] || null;
    return { rank, st, up, upChecks: up ? Chronicle.checks(up, st) : [] };
  },
  starStr(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); },
  // v243（作者 2026-12-31）：經營手札裡收成一行，點開看五個等級各要什麼（原本要到結算才看得到）
  peekHTML() { const ev = Chronicle.evaluate(); return `<details class="ranks-peek"><summary>🏮 年底的客棧評價・目前：${ev.rank.name}</summary>${Chronicle.ranksHTML(ev)}</details>`; },
  // 結局畫面：五種評價一覽（達成的那一個會亮起來）
  ranksHTML(ev) {
    return `<div class="end-ranks">${INN_RANKS.map(R => {
      const cs = Chronicle.checks(R, ev.st);
      return `<div class="er ${R === ev.rank ? 'on' : ''}"><b>${Chronicle.starStr(R.stars)} ${R.name}</b><span>${cs.length ? cs.map(c => `<i class="${c.ok ? 'ok' : 'no'}">${c.ok ? '✓' : '✗'} ${c.text}</i>`).join('') : '<i class="ok">其他</i>'}</span></div>`;
    }).join('')}</div>`;
  },
};
if (typeof GenderText !== 'undefined') GenderText.add(INN_RANKS);

// ============================================================
//  經營手札：記下這一輪第 1～120 天做過的每個選擇
//  G.journal.days[day] = [ {i, t} | {k:'buy', m:{名:數}, c} | {x:1, i, t, l:[...]} ]
// ============================================================
const JOURNAL_MAX = { day: 80, ex: 60 };
const Journal = {
  ok() { return typeof G !== 'undefined' && G && G.day != null && G.stats; },
  days() { return (G.journal || (G.journal = { days: {} })).days; },
  list(d = G.day) { const D = Journal.days(); return D[d] || (D[d] = []); },
  add(i, t) {
    if (!Journal.ok() || !t) return;
    const L = Journal.list();
    if (L.length >= JOURNAL_MAX.day) return;
    L.push({ i, t: Journal.clean(t) });
  },
  // 收回今天寫過的一行（最後寫的那一行）
  drop(t) { const L = Journal.list(), k = L.map(x => x.t).lastIndexOf(Journal.clean(t)); if (k >= 0) L.splice(k, 1); },
  clean(t) { return String(t).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); },
  short(t, n = 40) { t = Journal.clean(t); return t.length > n ? t.slice(0, n) + '…' : t; },
  // 同一天的同類動作合併成一行（採買、種田、收成）
  bump(k, i, name, n, cost) {
    if (!Journal.ok()) return;
    const L = Journal.list();
    let e = L.find(x => x.k === k);
    if (!e) { if (L.length >= JOURNAL_MAX.day) return; e = { k, i, m: {}, c: 0 }; L.push(e); }
    e.m[name] = (e.m[name] || 0) + n;
    e.c += cost || 0;
  },
  // ---------- 夜間探索（可折疊） ----------
  ex: null,
  exStart(title) {
    if (!Journal.ok()) return;
    const L = Journal.list();
    Journal.ex = { x: 1, i: '🌙', t: Journal.clean(title), l: [] };
    L.push(Journal.ex);
  },
  exLine(t) {
    const e = Journal.ex;
    if (!e || !t) return;
    if (e.l.length >= JOURNAL_MAX.ex) { if (e.l.length === JOURNAL_MAX.ex) e.l.push('……（後面省略）'); return; }
    e.l.push(Journal.clean(t));
  },
  exEnd(t) { Journal.exLine(t); Journal.ex = null; },
  onBattle(b) {
    try { Journal.exLine(`⚔ ${b.boss ? '頭目戰：' : '遭遇'}${b.name}（Lv ${b.L}）${b.adds && b.adds.length ? `＋${b.adds.map(a => a.name).join('、')}` : ''}・戰法「${Explore.tactic().name}」`); } catch (e) { Dbg.err(e); }
  },
  // ---------- 文字 ----------
  entryText(e) {
    if (e.k === 'buy') return `採買：${Object.entries(e.m).map(([n, k]) => `${n}×${k}`).join('、')}${e.c ? `（共 ${U.n(e.c)} 文）` : ''}`;
    if (e.k === 'plant') return `田園播種：${Object.entries(e.m).map(([n, k]) => k > 1 ? `${n}×${k}` : n).join('、')}${e.c ? `（種子 ${U.n(e.c)} 文）` : ''}`;
    if (e.k === 'harvest') return `田園收成：${Object.entries(e.m).map(([n, k]) => `${n}×${k}`).join('、')}`;
    return e.t;
  },
  totals() {
    const D = Journal.days(); let biz = 0, rest = 0, ex = 0, ch = 0;
    for (const d in D) for (const e of D[d]) { if (e.i === '🍳') biz++; else if (e.i === '😴') rest++; else if (e.x) ex++; else if (e.i === '💭') ch++; }
    return { biz, rest, ex, ch };
  },
  html() {
    const D = Journal.days(), esc = (t) => (typeof U !== 'undefined' && U.esc ? U.esc(t) : t);
    const nu = (t) => UI.nu(Aff42.txt(t));   // v246：數字和單位不拆成兩行。「好感 +N」要先換成實際加的數字，包起來以後彈窗那一層就認不到了
    const li = (e) => e.x
      ? `<li class="jx"><details><summary><i>${e.i}</i>${nu(e.t)} <small>（${e.l.length} 則，點開看經過）</small></summary><ul>${e.l.map(t => `<li>${nu(t)}</li>`).join('')}</ul></details></li>`
      : `<li><i>${e.i}</i>${nu(Journal.entryText(e))}</li>`;
    const cur = State.month();
    let body = '';
    for (let m = 1; m <= 12; m++) {
      const ds = [];
      for (let k = 0; k < DAYS_PER_MONTH; k++) { const d = (m - 1) * DAYS_PER_MONTH + k; if ((D[d] && D[d].length) || (d === G.day && typeof Regret !== 'undefined' && Regret.which(d))) ds.push(d); }
      if (!ds.length) continue;
      body += `<details class="jm" ${m === cur ? 'open' : ''}><summary>${CN_NUM[m]}月 <small>（${ds.length} 天有記錄）</small></summary>${ds.map(d => {
        const fest = State.festival(d);
        return `<div class="jd"><b class="jd-date">第 ${d + 1} 天・${State.dateStr(d)}${fest ? `・${fest.name}` : ''}${typeof Regret !== 'undefined' ? Regret.dayBtn(d) : ''}</b><ul>${(D[d] || []).map(li).join('')}</ul></div>`;
      }).join('')}</details>`;
    }
    const T = Journal.totals();
    return `<h2>📜 經營手札</h2>${typeof Regret !== 'undefined' && !(typeof Game !== 'undefined' && Game.phase === 'ending') ? Regret.barHTML() : ''}
      <div class="j-sum">${UI.nb([`營業 ${T.biz} 天`, `公休 ${T.rest} 天`, `夜探 ${T.ex} 次`, `劇情抉擇 ${T.ch} 次`, `踢館 ${Duel.record()}`, `包場成功 ${Chronicle.banquetWins()} 次`])}</div>
      ${typeof Game !== 'undefined' && Game.phase === 'ending' ? '' : Chronicle.peekHTML()}
      <div class="journal">${body || '<p class="hint">還沒有記錄</p>'}</div>`;
  },
  open() {
    if (!Journal.ok() || typeof UI === 'undefined') return;
    // v114：分享手札、看別人的手札（js/v114share.js）
    const sh = typeof Share114 !== 'undefined' ? [{ text: '分享手札', fn: () => Share114.openShare() }, { text: '看別人的手札', fn: () => Share114.openImport() }] : [];
    UI.modal(Journal.html(), [...sh, { text: '關閉' }], { wide: true });
  },
};

// ---------- 掛鉤：載入時就能掛的（State、Explore、Duel、Arena、Banquet） ----------
(function () {
  const wrap = (obj, name, after) => {
    if (!obj || typeof obj[name] !== 'function') return;
    const mk = (base) => function (...args) {
      const pre = Journal.ok() ? { money: G.money, run: typeof Explore !== 'undefined' ? Explore.run : null } : null;
      const res = base.apply(this, args);
      if (pre) { try { after.call(this, res, args, pre); } catch (e) { Dbg.err(e, '手札'); } }
      return res;
    };
    Layers.wrapAny(obj, name, 'chronicle/after', mk);
  };
  const nm = (id) => (INGREDIENTS[id] ? INGREDIENTS[id].name : id);
  wrap(State, 'buy', (ok, [id, n], pre) => { if (ok) Journal.bump('buy', '🛒', nm(id), n, pre.money - G.money); });
  wrap(State, 'plant', (ok, [i, crop], pre) => { if (ok) Journal.bump('plant', '🌱', (typeof CROPS !== 'undefined' && CROPS[crop] && CROPS[crop].name) || nm(crop), 1, pre.money - G.money); });
  wrap(State, 'harvest', (r) => { if (r) { const mm = String(r).match(/^(.+?)×(\d+)/); Journal.bump('harvest', '🌾', mm ? mm[1] : r, mm ? +mm[2] : 1); } });
  wrap(State, 'sendExpedition', (_, [who, loc]) => { const L = LOCATIONS.find(l => l.id === loc); Journal.add('🧭', `派${State.name(who)}外出到${L ? L.name : loc}`); });
  wrap(State, 'resolveExpedition', (msg) => Journal.add('🎒', msg));
  wrap(State, 'buildRoom', (ok, _, pre) => { if (ok) Journal.add('🏮', `加蓋了一間客房（${U.n(pre.money - G.money)} 文）`); });
  wrap(State, 'sellCurio', (v) => { if (v) Journal.add('💰', `賣掉一件古玩，得 ${U.n(v)} 文`); });
  wrap(State, 'addCompanion', (_, [g, id]) => { if (g === G && COMPANIONS[id]) Journal.add('🤝', `${COMPANIONS[id].name}加入了雲來客棧`); });
  wrap(State, 'learn', (ok, [rid]) => { if (ok && RECIPE[rid]) Journal.add('📖', `學會新菜「${RECIPE[rid].name}」（${'★'.repeat(RECIPE[rid].tier)}）`); });
  if (typeof Skills !== 'undefined') wrap(Skills, 'setPlayer', (ok, [k]) => { if (ok && typeof PLAYER_SKILLS !== 'undefined' && PLAYER_SKILLS[k]) Journal.add('✨', `少掌櫃改用技能「${PLAYER_SKILLS[k].name}」`); });

  // 踢館：經營系
  if (typeof Duel !== 'undefined') {
    const lineup = (D) => (D.slots || []).filter(s => s.rid).map(s => `${RECIPE[s.rid].name}（${State.name(s.chef)}）`).join('、');
    wrap(Duel, 'settle', function (res) {
      const D = Duel;
      Journal.add('🥢', `經營系踢館 vs ${D.emperor ? '御膳房總管' : D.ch.name}：${res.won ? '勝' : res.draw ? '平手' : '敗'} ${res.mine}:${res.theirs}｜出菜：${lineup(D)}`);
    });
    if (Duel.finishSpecial) wrap(Duel, 'finishSpecial', function (_, [won]) {
      Journal.add('⭐', `與天璇的料理對決：${won ? '勝' : '敗'} ${Duel.sumMine}:${Duel.sumTheirs}｜出菜：${lineup(Duel)}`);
    });
  }
  // 踢館：戰鬥系
  if (typeof Arena !== 'undefined') wrap(Arena, 'end', function (_, [won], pre) {
    const r = pre.run, ch = Arena.ch && Arena.ch();
    if (!r || !r.arena || r.jn) return;
    r.jn = true;
    Journal.add('⚔', `戰鬥系踢館 vs ${ch ? ch.name : '對手'}：${won ? '勝' : '敗'}｜出戰：${r ? r.party.map(id => State.name(id)).join('、') : ''}｜戰法：${(TACTICS[G.tactic] || TACTICS.balanced).name}`);
  });
  // 包場
  if (typeof Banquet !== 'undefined') wrap(Banquet, 'settle', (rec, [sim]) => {
    const B = sim.stats.banquet;
    if (B) Journal.add('🎎', `包場「${B.name}」${B.ok ? '圓滿成功' : B.near ? '只差一點點' : '辦砸了'}：吃完 ${B.served}/${B.parties} 桌、平均 ${B.avg.toFixed(2)} 星，酬金 ${U.n(B.pay)} 文、名聲 ${B.rep ? `${B.rep > 0 ? '+' : ''}${B.rep}` : '不變'}`);
  });
  // 劇情解鎖
  if (typeof Story !== 'undefined') wrap(Story, 'unlockNotes', (out) => { for (const x of out || []) Journal.add('📜', x.text); });

  // ---------- 夜間探索 ----------
  const E = Explore;
  // 出發前就開好記錄（進第一層會立刻寫進來）
  const b0 = Layers.below('Explore.begin', 'chronicle', E);
  Layers.add('Explore.begin', 'chronicle', function (areaId) {
    let rec = null;
    try { if (Journal.ok() && DUNGEONS[areaId]) { Journal.exStart(`夜探「${DUNGEONS[areaId].name}」`); rec = Journal.ex; } } catch (e) { rec = null; }
    const ok = b0.apply(this, arguments);
    try {
      if (rec && !ok) { const L = Journal.list(); L.splice(L.indexOf(rec), 1); if (Journal.ex === rec) Journal.ex = null; }
      else if (rec && E.run) rec.t += E.run.mates.length ? `・同行：${E.run.mates.map(id => State.name(id)).join('、')}` : '・獨自一人';
    } catch (e) { Dbg.err(e); }
    return ok;
  }, E);
  wrap(E, 'enter', (_, [fi]) => { const r = E.run; if (r && r.area.floors[fi]) Journal.exLine(r.area.town ? `來到${r.area.floors[fi].name}` : `—— 第 ${fi + 1} 層・${r.area.floors[fi].name}`); });
  wrap(E, 'decide', (_, [kind]) => { if (kind === 'flee') Journal.exLine('🏃 選擇避開戰鬥（放棄這次的收穫）'); });

  wrap(E, 'win', () => { const r = E.run; if (r && !r.arena) Journal.exLine(`✓ 打贏了（今晚已擊倒 ${r.kills} 隻）`); });
  wrap(E, 'finish', (_, __, pre) => {
    const r = pre.run; if (!r || !Journal.ex || r.arena) return;
    const g = r.gain, parts = [];
    if (g.stone) parts.push(`石材 +${g.stone}`);
    if (g.money) parts.push(`${U.n(g.money)} 文`);
    const items = Object.keys(g.items).length; if (items) parts.push(`食材 ${Object.values(g.items).reduce((a, b) => a + b, 0)} 份`);
    if (g.curios.length) parts.push(`古玩 ${g.curios.length} 件`);
    if (g.tools.length) parts.push(`道具 ${g.tools.length} 件`);
    if (g.recipes.length) parts.push(`食譜「${g.recipes.join('、')}」`);
    if (r.defeat) Journal.exLine('✗ 大家都倒下了，狼狽逃回客棧（弄丟了一半的收穫）');
    Journal.ex.t += `・最深第 ${r.deepest} 層・擊倒 ${r.kills} 隻${r.defeat ? '・敗退' : ''}`;
    Journal.exEnd(`收穫：${parts.join('、') || '空手而歸'}｜經驗：${r.party.map(id => `${State.name(id)} +${r.exp[id] || 0}`).join('、')}`);
  });
})();

// ---------- 掛鉤：UI／Game 要等網頁載入完才有 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  const wrapUI = (obj, name, before, after) => {
    if (!obj || typeof obj[name] !== 'function') return;
    Layers.wrapAny(obj, name, 'chronicle/ui', (base) => function (...args) {
      let pre = null;
      try { pre = Journal.ok() ? Object.assign({ ap: G.nightAP, money: G.money, inn: G.innLevel, tools: G.tools.length }, before ? before(...args) : {}) : null; } catch (e) { pre = null; }
      const res = base.apply(this, args);
      if (pre) { try { after(pre, args, res); } catch (e) { Dbg.err(e); } }
      return res;
    });
  };
  // 劇情對話裡的抉擇
  UI.onAct('dlgChoice', function (a, ds, el, next) {
    let pre = null;
    try {
      if (Journal.ok() && UI.dlg && UI.dlg.choices) {
        const line = UI.dlg.lines[UI.dlg.i] || [], c = UI.dlg.choices[+ds.i];
        const sp = line[0] ? UI.speaker(line[0]) : null;
        pre = { choice: c ? c.text : null, q: line[1] || '', who: sp && sp.name ? sp.name : '' };
      }
    } catch (e) { pre = null; }
    const res = next();
    if (pre && pre.choice) {
      try {
        const gx = (t, w) => (typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(t, w) : t);
        Journal.add('💭', `${pre.who ? pre.who + '：' : ''}「${Journal.short(gx(pre.q, 'narr'), 30)}」→ 你選擇「${Journal.clean(gx(pre.choice, 'player'))}」`);
      } catch (e) { Dbg.err(e); }
    }
    return res;
  }, 'chronicle.js');
  // 營業中的突發事件
  if (UI.showBusinessEvent) {
    const base = Layers.below('UI.showBusinessEvent', 'chronicle', UI);
    Layers.add('UI.showBusinessEvent', 'chronicle', function (ev, done) {
      try { ev = Object.assign({}, ev, { choices: ev.choices.map(c => Object.assign({}, c, { fn: (...a) => { const r = c.fn(...a); Journal.add('⚡', `營業突發「${ev.title}」→ 選擇「${Journal.clean(c.text)}」：${Journal.short(r || '', 36)}`); return r; } })) }); } catch (e) { Dbg.err(e); }
      return base.call(this, ev, done);
    }, UI);
  }
  // 探索事件的抉擇
  if (Explore.showEvent) {
    const base = Layers.below('Explore.showEvent', 'chronicle', Explore);
    Layers.add('Explore.showEvent', 'chronicle', function (ev, done) {
      try {
        Journal.exLine(`✦ ${ev.title}`);
        ev.choices = ev.choices.map(c => Object.assign({}, c, { fn: (...a) => { const r = c.fn(...a); Journal.exLine(`→ 選擇「${Journal.clean(c.text)}」：${Journal.short(r || '', 44)}`); return r; } }));
      } catch (e) { Dbg.err(e); }
      return base.call(this, ev, done);
    }, Explore);
  }
  const nameOf = (id) => (id === 'player' ? G.playerName : COMPANIONS[id] ? COMPANIONS[id].name : id);
  wrapUI(UI, 'nightChat', null, (pre, [id]) => { if (G.nightAP < pre.ap) Journal.add('💬', `夜裡和${nameOf(id)}聊天`); });
  wrapUI(UI, 'doTreat', null, (pre, [id, rid]) => { if (G.nightAP < pre.ap) Journal.add('🍵', `請${nameOf(id)}吃「${RECIPE[rid].name}」`); });
  wrapUI(UI, 'doTrain', null, (pre, [id, attr]) => { if (G.nightAP < pre.ap) Journal.add('💪', id === 'player' ? `夜裡自修${ATTRS[attr]}` : `和${nameOf(id)}切磋${ATTRS[attr]}`); });
  wrapUI(UI, 'talkLodger', (id) => { const l = G.lodgers.find(x => x.id === id); return { ln: l ? l.name : '住客' }; }, (pre) => { if (G.nightAP < pre.ap) Journal.add('🛏', `和住客${pre.ln}聊天`); });
  wrapUI(UI, 'talkVisitor', null, (pre, [id]) => { if (G.nightAP < pre.ap) Journal.add('🌟', `和來訪的${nameOf(id)}談話${G.companions[id] ? '，對方答應留下來了！' : ''}`); });
  wrapUI(UI, 'upgradeInn', null, (pre) => { if (G.innLevel > pre.inn) Journal.add('🏮', `客棧升級為「${INN_LEVELS[G.innLevel].name}」（${U.n(pre.money - G.money)} 文）`); });
  wrapUI(UI, 'buyDecor', (id) => ({ dl: DecorLv.of(id) }), (pre, [id]) => { const n = DecorLv.of(id); if (n > pre.dl) { const d = DECORS.find(x => x.id === id), nm = d ? d.name : id; Journal.add('🏮', `${pre.dl ? `裝潢「${nm}」升到第 ${n} 級` : `添購裝潢「${nm}」`}（${U.n(pre.money - G.money)} 文）`); } });   // v203：升級也記
  wrapUI(UI, 'buyTool', null, (pre, [t]) => { if (G.tools.length > pre.tools && TOOLS[t]) Journal.add('🛠', `買下道具「${TOOLS[t].name}」（${U.n(pre.money - G.money)} 文）`); });
  wrapUI(UI, 'buyRare', null, (pre, [id]) => { if (G.money < pre.money) Journal.bump('buy', '🛒', nm2(id), 1, pre.money - G.money); });
  wrapUI(UI, 'buyPotion', null, (pre, [k, n]) => { if (G.money < pre.money && POTIONS[k]) Journal.add('💊', `買了${POTIONS[k].name}×${n}（${U.n(pre.money - G.money)} 文）`); });
  function nm2(id) { return INGREDIENTS[id] ? INGREDIENTS[id].name : id; }
  // 營業／公休
  if (typeof Game !== 'undefined') {
    const eb = Layers.below('Game.endBusiness', 'chronicle', Game);
    Layers.add('Game.endBusiness', 'chronicle', function (s) {
      try {
        if (Journal.ok() && s) {
          const total = s.revenue + s.tips + s.lodging + s.lodgeTips;
          const jobs = {};
          for (const id of State.joined()) { const j = G.companions[id].job; if (State.available(id) && j && j !== 'rest' && JOBS[j]) (jobs[j] = jobs[j] || []).push(State.name(id)); }
          Journal.add('🍳', `開門營業：接待 ${s.served} 桌、收入 ${U.n(total)} 文、名聲 ${s.repDelta >= 0 ? '+' : ''}${s.repDelta}｜菜單：${G.menu.map(id => RECIPE[id].name).join('、')}｜${JOB_ORDER.filter(j => jobs[j]).map(j => `${JOBS[j].name}：${jobs[j].join('、')}`).join('；')}`);
        }
      } catch (e) { Dbg.err(e); }
      return eb.apply(this, arguments);
    }, Game);
    const rd = Layers.below('Game.restDay', 'chronicle', Game);
    Layers.add('Game.restDay', 'chronicle', function () { Journal.add('😴', '公休一天，大家好好休息'); return rd.apply(this, arguments); }, Game);
  }
});
