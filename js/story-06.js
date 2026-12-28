// 劇情第 6 包：原本的 7 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v42talk、v45talk、v45love、v45teach、v45pact、v46bond、v52traveldata

;
// ===== [v42talk.js] 任務對話紀錄，劇情頁可回看 =====
// ============================================================
//  v42c：任務的對話紀錄
//  ・劇情頁上點主線、支線、夥伴專屬支線、共同支線的卡片，打開這條任務到目前為止的對話（小頭像、可以捲動）
//  ・從這個版本開始記：每段對話、夜探事件播完時，看哪幾條任務的進度跟著變了，就記在那幾條底下
//    早上的劇情一段一段分開記（同一個早上有兩段也不會混在一起）
//  ・存在經營手札裡（G.journal.talk42），每一筆有編號（G.talkSeq42）；用後悔寶物回到過去時，之後的紀錄自動作廢
//  ・2026-12-17：支線做完一步接著演的提示小劇情（v100quest 的 Hint100）也記進那條任務（Talk42.note）
//  ・v214（作者 2026-12-26「跟沈硯的對話沒有加到對話紀錄」）：演完任務進度沒有變的那幾場也要記。
//    早上、打烊後的劇情照 Talk42.DAYS 對到任務，新的劇情日 id 要用同樣的開頭，不然就在表裡加一行
//  （載入順序：… → v42top → v42talk）
// ============================================================

const Talk42 = {
  MAX: 600,          // 一輪最多記幾段
  cp: null,          // 上一次對帳時各任務的進度
  cur: null,         // 正在播的對話
  tags: [],          // 早上的劇情：哪一段屬於哪幾條任務
  born: null,        // 正要開始播的那一筆（第一句畫出來的時候用）
  evPre: null,

  ok() { return typeof G !== 'undefined' && G && G.day != null && typeof Game !== 'undefined' && Game.phase !== 'ending' && Game.phase !== 'title'; },
  J() { return G.journal || (G.journal = { days: {} }); },
  list() {
    const J = Talk42.J(), seq = typeof G.talkSeq42 === 'number' ? G.talkSeq42 : 0;
    if (!Array.isArray(J.talk42)) J.talk42 = [];
    if (J.talk42.some(e => e.s > seq)) J.talk42 = J.talk42.filter(e => e.s <= seq);   // 回到過去：之後的作廢
    const v = J.talk42v || 0;
    if (v < 218) { J.talk42v = 218; try { if (v < 214) Talk42.mend(J.talk42); Talk42.mend218(J.talk42); } catch (e) { Dbg.err(e, 'v218mend'); } }
    return J.talk42;
  },

  // v214：46f 以前的存檔。古墓夜哭跟沈硯的那幾場沒有記到，照演過的日子補進去；跟任務無關的那一句「該四處打聽打聽了」拿掉
  mend(L) {
    for (let i = L.length - 1; i >= 0; i--) if (L[i].l.length === 1 && String(L[i].l[0][1]).includes(Veil.NONE)) L.splice(i, 1);
    const put = (d, f) => {
      if (!Number.isFinite(d)) return;
      const l = f().map(x => [Talk42.who(x[0]), x[1]]), tx = new Set(l.filter(x => x[0] === 'narr').map(x => x[1]));
      if (L.some(e => e.q.includes('q:m2') && e.l.some(x => tx.has(x[1])))) return;
      let i = L.length; while (i > 0 && L[i - 1].d > d) i--;
      L.splice(i, 0, { s: i ? L[i - 1].s : 0, d, q: ['q:m2'], l });
    };
    put(Story.f('m2Ask'), () => Case202.askLines());
    put(Story.f('m2Visit'), () => Case202.tombLines());
    put(Story.f('m2CaseDay'), () => Case202.lines());
  },

  // v218（作者 2026-12-27：青苗的「花開之時」記進了「埋桃核的人」）：以前好感一到、專屬支線剛開始的那一刻，正在演的不相干的對話也記進去。
  //   舊存檔拿掉每位夥伴專屬支線的第一筆：裡面沒有那條支線的台詞，而且是別條任務的劇情、或有選項的閒聊，才拿掉
  mend218(L) {
    for (const id in MATE_QUESTS) {
      const key = 'mq:' + id, i = L.findIndex(e => e.q.includes(key)), e = L[i];
      if (!e || !(e.q.some(k => k !== key) || e.l.some(x => x[0] === '>'))) continue;
      const tx = new Set(), put = f => { const l = Talk42.safe(f); if (Array.isArray(l)) for (const x of l) if (Array.isArray(x)) tx.add(x[1]); };
      MATE_QUESTS[id].steps.forEach((s, n) => {
        put(() => (typeof s.lines === 'function' ? s.lines() : s.lines)); for (const a of s.alt || []) put(() => a.lines);
        const h = HINT100_SCENE[`${key}:${n}`]; if (h) for (const f of [() => h.lines, () => h.alt]) put(f);
      });
      if (e.l.some(x => tx.has(x[1]))) continue;
      e.q = e.q.filter(k => k !== key);
      if (!e.q.length) L.splice(i, 1);
    }
  },

  // ---------- 早上、打烊後的劇情（STORY_DAYS 的 id）屬於哪一條任務 ----------
  DAYS: [
    [/^m([123])_/, 'q:m$1'], [/^(?:qing_mono|qing_decide|qing_bro_sugar|s1_\w+)$/, 'q:s1'], [/^s([2-5])_/, 'q:s$1'],
    [/^bz_/, 'q:s6'], [/^my_rumor$/, 'q:s7'], [/^an_/, 'q:s8'], [/^sp_/, 'q:s9'], [/^j([12])_/, 'q:j$1'],
    [/^er_shan_/, 'q:s10'], [/^er_miao_/, 'q:s11'], [/^er_jl_/, 'q:s12'], [/^er_an_/, 'q:s13'], [/^er_sp_/, 'q:s14'], [/^er_my_/, 'q:s15'], [/^er_sx_/, 'q:s16'],
    [/^(?:er_lh_\w+|legend_mohui)$/, 'q:s17'], [/^legend_haire$/, 'q:s18'], [/^legend_zhongwan$/, 'q:c3_zw'], [/^legend_guqu$/, 'q:c3_gq'],
    [/^legend_(xiefu|yan|yaoguang|lubu)$/, 'q:l_$1'], [/^h_(yan|yao)_/, 'q:h_$1'], [/^v184_xia$/, 'q:h_yan'], [/^pair_(star|gate)_/, 'q:pair_$1'],
    [/^(?:sx_\w+|saga_echo|gx178|laba9_202|saga_finale)$/, 'q:x1'], [/^sv(?:52)?_/, 'q:x2'], [/^sg_/, 'q:x3'], [/^(?:st_\w+|saga_finale)$/, 'q:x4'],
    [/^(?:last178(?:nov)?|sisui179|spoon179|fin_hr_sg)$/, 'final'],
  ],
  dayKeys(id) { return Talk42.DAYS.filter(([re]) => re.test(id || '')).map(([re, k]) => String(id).match(re)[0].replace(re, k)); },

  // ---------- 每條任務的進度 ----------
  safe(f) { try { return f(); } catch (e) { return '?'; } },
  sigAll() {
    const out = {};
    if (typeof QUESTS !== 'undefined') for (const q of QUESTS) {
      out['q:' + q.id] = [Talk42.safe(() => !!q.started()), (q.steps || []).map(s => Talk42.safe(() => s.done() ? 1 : 0)).join(''), Talk42.safe(() => q.result() || '')].join('|');
    }
    if (typeof MATE_QUESTS !== 'undefined' && typeof MateQuest !== 'undefined') for (const id in MATE_QUESTS) {
      if (!G.companions[id]) continue;
      out['mq:' + id] = Talk42.safe(() => MateQuest.n(id));   // v218：只看走到第幾步。好感剛好到了開始的門檻，不算這條支線的劇情
    }
    if (typeof ENSEMBLES !== 'undefined' && typeof Ens !== 'undefined') for (const k in ENSEMBLES) out['ens:' + k] = Talk42.safe(() => Ens.n(k));
    if (typeof Final !== 'undefined' && G.final) out.final = Talk42.safe(() => JSON.stringify(G.final));
    return out;
  },
  diff(a, b) {
    if (!a || !b) return [];
    return Object.keys(b).filter(k => a[k] !== undefined && a[k] !== b[k]);
  },
  check() { if (Talk42.ok()) { Talk42.list(); Talk42.cp = Talk42.sigAll(); } },   // v214：先叫一次 list，舊存檔要在演新的劇情以前補好（mend），不然會重複

  // ---------- 提示的小劇情（2026-12-17 使用者要求：遊戲裡演出來的提示也記進劇情頁） ----------
  // 支線做完一步接著演的那一小段（story-09.js 的 Hint100），演的時候任務進度已經不會再變，對帳記不到，
  // 所以演之前直接記在那條任務底下（keys：'q:任務id'、'mq:夥伴id'、'ens:代號'），「【支線・…】」那一行不記
  note(keys, lines) {
    if (!Array.isArray(lines) || !lines.length) return lines;
    try {
      if (Talk42.ok()) {
        const l = lines.filter(x => Array.isArray(x) && typeof x[1] === 'string' && !(x[0] === 'narr' && /^【(主線|支線)・/.test(x[1]))).map(x => [Talk42.who(x[0]), x[1]]);
        const ent = { d: G.day, l }, ks = [].concat(keys).filter(Boolean);
        // v161（作者 2026-12-20 回報青苗那段順序顛倒）：提示是在前一段對話的結束回呼裡排的，那時前一段還沒記。
        //   前一段已經關掉的話先把它記好；還在播的話，這段等它記完再接在後面
        const cur = Talk42.cur;
        if (cur && !cur.done) {
          if (cur.closed) Talk42.finish(cur, cur.closed);
          else { (cur.after || (cur.after = [])).push([ent, ks]); return lines; }
        }
        Talk42.push(ent, ks);
      }
    } catch (e) { Dbg.err(e); }
    return lines;
  },
  // 用 note 記過的台詞：播的時候對話框那一層不要再記一次
  skip: typeof WeakSet !== 'undefined' ? new WeakSet() : null,

  // ---------- 記一段 ----------
  who(w) {
    if (typeof w === 'string') return w;
    if (w && typeof w === 'object') {
      const lk = typeof LOOKS !== 'undefined' && w.look ? Object.keys(LOOKS).find(k => LOOKS[k] === w.look) : null;
      return { n: w.name || '', k: lk || null };
    }
    return 'narr';
  },
  push(ent, keys) {
    if (!keys.length || !ent.l.length || !Talk42.ok()) return;
    if (ent.l.every(l => l[0] === 'narr' && /^【(主線|支線)・/.test(l[1]))) return;   // 早上的進度提示不算對話
    const L = Talk42.list();
    G.talkSeq42 = (typeof G.talkSeq42 === 'number' ? G.talkSeq42 : 0) + 1;
    L.push(Object.assign({ s: G.talkSeq42, d: ent.d, q: keys }, ent.ti ? { ti: ent.ti } : {}, { l: ent.l }));
    if (L.length > Talk42.MAX) L.splice(0, L.length - Talk42.MAX);
  },
  finish(ent, extraFrom) {
    if (!ent || ent.done) return;
    ent.done = true;
    if (Talk42.cur === ent) Talk42.cur = null;
    if (!Talk42.ok()) return;
    const now = Talk42.sigAll();
    const keys = new Set(ent.tag || []);
    for (const k of Talk42.diff(ent.pre, extraFrom || now)) keys.add(k);
    if (extraFrom) for (const k of Talk42.diff(extraFrom, now)) keys.add(k);
    Talk42.push(ent, [...keys]);
    if (ent.after) for (const [e, ks] of ent.after.splice(0)) Talk42.push(e, ks);   // v161：這段播的時候排進來的提示，接在後面
    Talk42.cp = now;
  },
  // v214：走進某一層跳出來的事件（story-09 的 Arrive123）。視窗那段話記一筆；後面接著說的話，播的時候照任務進度的變化記
  arrive(e, pre) {
    if (!Talk42.ok() || !pre || typeof pre !== 'object') return;
    Talk42.push({ d: G.day, ti: e.title, l: [['narr', String(e.text || '')]] }, Talk42.diff(pre, Talk42.sigAll()));
  },
  // 這段對話是不是早上某一段劇情
  tagOf(lines) {
    if (!Talk42.tags.length || !Array.isArray(lines)) return null;
    const texts = new Set(lines.slice(0, 6).map(l => Array.isArray(l) ? l[1] : null).filter(Boolean));
    const hit = Talk42.tags.filter(t => t.texts.some(x => texts.has(x)));
    if (!hit.length) return null;
    Talk42.tags = Talk42.tags.filter(t => !hit.includes(t));
    return [...new Set(hit.flatMap(t => t.keys))];
  },

  // ---------- 視窗 ----------
  title(key) {
    if (key === 'final') return typeof FINAL_NAME !== 'undefined' ? FINAL_NAME : '最終主線';
    const [t, id] = key.split(':');
    if (t === 'q') { const q = QUESTS.find(x => x.id === id); return q ? q.name : ''; }
    if (t === 'mq') return MATE_QUESTS[id] ? MATE_QUESTS[id].title : '';
    if (t === 'ens') return ENSEMBLES[id] ? ENSEMBLES[id].name : '';
    return '';
  },
  keyOf(card) {
    const b = card.querySelector('.q-title > b'); if (!b) return null;
    const t = b.textContent.trim(); if (!t || /^？+$/.test(t)) return null;
    if (typeof FINAL_NAME !== 'undefined' && t === FINAL_NAME) return 'final';
    if (card.classList.contains('mq')) {
      if (card.querySelector('.ens-cast') && typeof ENSEMBLES !== 'undefined') { const k = Object.keys(ENSEMBLES).find(k => ENSEMBLES[k].name === t); return k ? 'ens:' + k : null; }
      if (typeof MATE_QUESTS !== 'undefined') { const id = Object.keys(MATE_QUESTS).find(id => MATE_QUESTS[id].title === t); return id ? 'mq:' + id : null; }
      return null;
    }
    const q = typeof QUESTS !== 'undefined' ? QUESTS.find(x => x.name === t || Mask.t(x.name) === t) : null;   // v198：名字遮成「？？」的任務卡也點得開對話紀錄
    return q ? 'q:' + q.id : null;
  },
  decorate(root) {
    if (!root || !G) return;
    const L = Talk42.list();
    root.querySelectorAll('.quest').forEach(card => {
      const k = Talk42.keyOf(card); if (!k) return;
      card.dataset.q42 = k;
      if (L.some(e => e.q.includes(k))) card.title = '點一下看這段故事的對話紀錄';
    });
  },
  lineHTML(l) {
    const [w, raw] = l;
    const tx = (t, who) => {
      let s = typeof Gender !== 'undefined' ? Gender.tx(t, who) : t.replace(/\{P\}/g, G.playerName || '');
      if (typeof Aff42 !== 'undefined') s = Aff42.txt(s);
      return U.esc(s);
    };
    if (w === '>') return `<div class="tk42-ch">▸ ${tx(raw, 'player')}</div>`;
    if (w === 'narr') return `<p class="tk42-n">${tx(raw, 'narr')}</p>`;
    let sp;
    if (typeof w === 'object') sp = { name: w.n, look: w.k && LOOKS[w.k] ? LOOKS[w.k] : null };
    else sp = UI.speaker(w);
    if (typeof w === 'string' && typeof Mask !== 'undefined' && Mask.known && COMPANIONS[w] && !G.companions[w] && !Mask.known(w)) sp = { name: '？？', look: sp.look };
    const pt = sp.look ? `<img class="pt" src="${portraitURL(sp.look, 2)}" alt="">` : '<i class="pt tk42-np"></i>';
    return `<div class="tk42-l">${pt}<div><b>${U.esc(sp.name || '')}</b><p>${tx(raw, typeof w === 'string' ? w : 'npc')}</p></div></div>`;
  },
  show(key) {
    if (!key || !G) return;
    const all = Talk42.list(), L = all.filter(e => e.q.includes(key));
    let body = '', lastD = null;
    for (const e of L) {
      if (e.d !== lastD) { body += `<div class="tk42-day">${U.esc(State.dateStr(e.d))}</div>`; lastD = e.d; }
      body += `<div class="tk42-e ${e.ti ? 'ev' : ''}">${e.ti ? `<div class="tk42-ti">✦ ${U.esc(typeof Gender !== 'undefined' ? Gender.tx(e.ti, 'narr') : e.ti)}</div>` : ''}${e.l.map(Talk42.lineHTML).join('')}</div>`;
    }
    if (!body) body = '<p class="hint">還沒有這條任務的對話紀錄。</p>';
    // v214：從一月就開始記的存檔什麼都沒漏，不寫這一句（很舊的存檔、或太多被擠掉的才寫）
    if (all.length && all[0].d > 31) body += '<p class="hint tk42-note">更早以前的對話沒有存下來。</p>';
    UI.modal(`<h2>📜 ${U.esc(Talk42.title(key))}・對話紀錄</h2><div class="tk42">${body}</div>`, [{ text: '關閉' }], { wide: true, cls: 'tk42-modal' });
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const install = () => {
    if (typeof UI === 'undefined' || !UI.dialog || UI.dialog._t42) return;

    // —— 早上的劇情：每一段各自對帳 ——
    if (typeof STORY_DAYS !== 'undefined') for (const def of STORY_DAYS) {
      if (def._t42) continue; def._t42 = true;
      const c0 = def.cond, l0 = def.lines, n0 = def.now;
      def.cond = function () { const ok = c0 ? c0.apply(this, arguments) : true; if (ok && Talk42.ok()) def._pre = Talk42.sigAll(); return ok; };
      def.lines = function () { const L = l0.apply(this, arguments); def._L = L; return L; };
      def.now = function () {
        const out = n0 ? n0.apply(this, arguments) : undefined;
        try {
          const L = def._L, pre = def._pre; def._L = null; def._pre = null;
          if (Array.isArray(L) && L.length) {
            const keys = [...new Set([...Talk42.dayKeys(def.id), ...Talk42.diff(pre, Talk42.sigAll())])];
            const texts = L.slice(0, 6).map(l => Array.isArray(l) ? l[1] : null).filter(Boolean);
            if (keys.length && texts.length) Talk42.tags.push({ texts, keys });
          }
        } catch (e) { Dbg.err(e); }
        return out;
      };
    }
    if (typeof Story !== 'undefined' && Story.today) {
      const td0 = Layers.below('Story.today', 'v42talk', Story);
      Layers.add('Story.today', 'v42talk', function () { Talk42.tags = []; try { Talk42.check(); } catch (e) { Dbg.err(e); } const out = td0.apply(this, arguments); try { Talk42.check(); } catch (e) { Dbg.err(e); } return out; }, Story);
    }

    // —— 對話 ——
    const d0 = Layers.below('UI.dialog', 'v42talk', UI);
    Layers.add('UI.dialog', 'v42talk', function (lines, onDone) {
      const prev = Talk42.cur;
      let ent = null;
      try {
        if (Talk42.ok()) {
          const tag = Talk42.tagOf(lines);
          let pre = tag ? Talk42.sigAll() : Talk42.cp || Talk42.sigAll();
          if (prev && !prev.done) {
            if (prev.closed) { const cl = prev.closed; Talk42.finish(prev, cl); if (!tag) pre = cl; }
            else Talk42.finish(prev);   // 上一段還沒播完就被換掉
          }
          ent = Talk42.skip && Array.isArray(lines) && Talk42.skip.has(lines) ? null : { d: G.day, l: [], pre, tag };
        }
      } catch (e) { ent = null; }
      const done = function () {
        if (ent) { try { ent.closed = Talk42.sigAll(); } catch (e) { Dbg.err(e); } }
        try { return onDone && onDone.apply(this, arguments); }
        finally { if (ent && !ent.done) { try { Talk42.finish(ent); } catch (e) { Dbg.err(e); } } }
      };
      // v214：第一句在 d0 裡面就畫了，那時候還沒有接上這一筆，祕境裡的對話第一句都沒有記到。先放在 born，畫的時候接上
      let out;
      Talk42.born = ent;
      try { out = d0.call(this, lines, done); } finally { Talk42.born = null; }
      if (ent) { Talk42.cur = ent; if (UI.dlg) UI.dlg._t42 = ent; }
      return out;
    }, UI);
    UI.dialog._t42 = true;
    const rd0 = Layers.below('UI.renderDialog', 'v42talk', UI);
    Layers.add('UI.renderDialog', 'v42talk', function () {
      try {
        const d = UI.dlg; if (d && !d._t42 && Talk42.born) d._t42 = Talk42.born;
        const ent = d && d._t42, l = d && d.lines && d.lines[d.i];
        if (ent && Array.isArray(l) && typeof l[1] === 'string' && ent.at !== d.i) { ent.at = d.i; ent.l.push([Talk42.who(l[0]), l[1]]); }
      } catch (e) { Dbg.err(e); }
      return rd0.apply(this, arguments);
    }, UI);
    UI.onAct('dlgChoice', function (a, ds, _el, next) {
      if (a === 'dlgChoice') { try { const d = UI.dlg, c = d && d.choices && d.choices[+ds.i]; if (d && d._t42 && c) d._t42.l.push(['>', String(c.text).replace(/<[^>]+>/g, '')]); } catch (e) { Dbg.err(e); } }
      return next();
    }, 'v42talk.js');

    // —— 夜探事件、夜晚住客的抉擇 ——
    const evWrap = (ev, pre, done) => {
      if (!Talk42.ok() || !ev) return done;
      const ent = { d: G.day, ti: ev.title, l: [['narr', String(ev.text || '')]], pre: pre || Talk42.sigAll() };
      (ev.choices || []).forEach(c => {
        const f0 = c.fn;
        c.fn = function () {
          ent.l.push(['>', String(c.text || '').replace(/<[^>]+>/g, '')]);
          const r = f0.apply(this, arguments);
          if (typeof r === 'string' && r) ent.l.push(['narr', r]);
          return r;
        };
      });
      return function () { try { Talk42.finish(ent); } catch (e) { Dbg.err(e); } return done && done.apply(this, arguments); };
    };
    if (typeof Explore !== 'undefined' && Explore.event && Explore.showEvent) {
      const ee0 = Layers.below('Explore.event', 'v42talk', Explore);
      Layers.add('Explore.event', 'v42talk', function () { try { if (Talk42.ok()) Talk42.evPre = Talk42.sigAll(); } catch (e) { Dbg.err(e); } return ee0.apply(this, arguments); }, Explore);
      const se0 = Layers.below('Explore.showEvent', 'v42talk', Explore);
      Layers.add('Explore.showEvent', 'v42talk', function (ev, done) { const pre = Talk42.evPre; Talk42.evPre = null; return se0.call(this, ev, evWrap(ev, pre, done)); }, Explore);
    }
    if (UI.choiceEvent) {
      const ce0 = Layers.below('UI.choiceEvent', 'v42talk', UI);
      Layers.add('UI.choiceEvent', 'v42talk', function (ev, sp, done) { return ce0.call(this, ev, sp, evWrap(ev, Talk42.cp, done)); }, UI);
    }

    // —— 每次畫完準備、夜晚畫面（沒有對話、視窗開著）就對一次帳 ——
    const calm = () => !Talk42.cur && !document.querySelector('#dialog.show') && !document.querySelector('#modal.show');
    for (const k of ['renderNight', 'renderPrep']) {
      if (!UI[k]) continue;
      Layers.wrap(UI, 'UI', k, 'v42talk/check', (f0) => function () { const out = f0.apply(this, arguments); try { if (calm()) Talk42.check(); } catch (e) { Dbg.err(e); } return out; });
    }

    // —— 劇情頁的卡片 ——
    const tb0 = Layers.below('UI.renderTabBody', 'v42talk', UI);
    Layers.add('UI.renderTabBody', 'v42talk', function () { const out = tb0.apply(this, arguments); try { if (UI.tab === 'story') Talk42.decorate(document.getElementById('tab-body')); } catch (e) { Dbg.err(e); } return out; }, UI);
    if (typeof Night42 !== 'undefined') {
      const nd0 = Layers.below('Night42.decorate', 'v42talk', Night42), nr0 = Layers.below('Night42.refresh', 'v42talk', Night42);
      Layers.add('Night42.decorate', 'v42talk', function () { const out = nd0.apply(this, arguments); try { Talk42.decorate(document.querySelector('#panel .night-panel > .ns42')); } catch (e) { Dbg.err(e); } return out; }, Night42);
      Layers.add('Night42.refresh', 'v42talk', function () { const out = nr0.apply(this, arguments); try { Talk42.decorate(document.querySelector('#panel .night-panel > .ns42')); } catch (e) { Dbg.err(e); } return out; }, Night42);
    }
    document.addEventListener('click', (e) => {
      const card = e.target.closest && e.target.closest('.quest[data-q42]');
      if (!card || e.target.closest('button, a, summary, input, select, [data-act], [data-final]')) return;
      Talk42.show(card.dataset.q42);
    });
  };
  Boot.onLoad(() => setTimeout(install, 0));
})();

;
// ===== [v45talk.js] 補齊初次同行單句（已被 v52 取代） =====
// ============================================================
//  v45talk：補齊「第一次同行到某個地方」的台詞
//   ・槐伯、紅綃、陸小七、秋水原本一句都沒有；甜姑、海老大、慧明禪師、血手廚魔只有前四個地方；
//     歸墟海眼、鏡淵、雲海天闕、碎裂迴廊也有很多人沒有。這裡補到每個人、每個地方都有。
//   ・TALK45 記下哪些是後來補的：舊存檔已經去過的地方，下次同行時補說一次（tales.js 的 Tales.onBegin）。
// ============================================================
const TALK45 = {
  // —— 原本一句都沒有的四位 ——
  hongxiao: {
    market: '夜市我熟。戲班以前就在這種地方搭台，鑼一敲，鞋都能擠掉好幾隻。',
    river: '戲班散的那天，我就在這種河邊跳了一整夜。……看什麼？今天不跳。',
    quarry: '滿地碎石頭，這雙鞋算是毀了。喂，走慢點，等我。',
    tomb: '靜成這樣……誰怕了？姑奶奶是不習慣沒人拍手。',
    fox: '這霧會跟著人轉。你看，我往左，它就往左。可惜沒帶鼓。',
    mech: '齒輪轉得真齊，比戲班的鼓手還準。準成這樣，沒意思。',
    sword: '這麼多劍插在地上，沒有一把是拿來跳舞的。白生得這麼好看。',
    star: '這座台子比哪個戲台都高。在這裡跳，底下坐誰啊？',
    hulao: '班主說過，唱戲唱到虎牢關，台下坐的不一定是活人。……你別回頭。',
    xia: '晚霞一整夜都不散？在這裡開戲，燈油錢都省了。',
    guixu: '海水往下掉，連個響都聽不見。站我旁邊，別亂走。',
    jing: '鏡子裡的我還在戲班，穿著那件舊紅衣。……不看了，走。',
    yunque: '腳底是軟的。這種地方轉個圈，人都不知道落在哪。',
    jie: '這個早晨我過過，連大堂的光都一樣。是哪一天呢，想不起來。',
  },
  xiaoqi: {
    market: '這裡是我的地盤！那個位置看到沒？我以前就在那兒頂碗。',
    river: '打水漂我可以連跳九下。……好啦，七下。看好了！',
    quarry: '黑成這樣！等著，我吞一口火給大家照路。鏘鏘！',
    tomb: '師父說，賣藝的別在墳前耍寶，人家笑不出來。我今天安分一點。',
    fox: '那團狐火自己會飄耶！真沒牽線？這把戲能不能教我？',
    mech: '這些機關人走路比我頂碗還穩。可別讓它們上街啊，我會沒飯吃的。',
    sword: '這麼多劍！我只會丟飛刀。劍太重，丟出去先砸自己的腳。',
    star: '這麼高，丟一枚銅板下去要多久才聽得到響？別看我，我不丟。',
    hulao: '這裡的鬼排隊排得真整齊。我講個笑話，你說它們會不會笑？……算了算了。',
    xia: '滿天都是紅的！誰吞的火啊，這麼大一口。',
    guixu: '水全往下掉。等等，我先把銅板收進最裡面那個口袋。',
    jing: '鏡子裡那個是師父。……他還沒喝酒，還在教我疊銅板。走吧，少掌櫃。',
    yunque: '在雲上頂碗，摔下去也不知道砸了誰家屋頂。我收起來好了。',
    jie: '怪了，這一場我演過啊。同一個把戲，同一批人，連站的位置都沒變。',
  },
  qiushui: {
    market: '人太多。……那攤的魚不新鮮，別買。',
    river: '這裡我每天來。水很清，明天是好天氣。',
    quarry: '地底下有水聲，是條暗河。這種水裡的魚沒有眼睛。',
    tomb: '我爹說水邊撈到的東西要還回去，山上的也一樣。別亂撿。',
    fox: '霧重。跟緊，別走散。',
    mech: '這裡的水是被管子趕著走的。水不喜歡這樣。',
    sword: '山這麼高，一點水氣都沒有。鼻子乾。',
    star: '湖裡都是星星。想撒一網看看。',
    hulao: '這裡的風很乾，吹了一千年。……有點想回河上了。',
    xia: '這片海的顏色我沒見過。紅的水裡，魚也是紅的嗎？',
    guixu: '水往下走，不回頭。……桃溪的水最後也是流到這裡吧。',
    jing: '鏡子裡是我爹，他的腿還好好的，在撐船。……我看一眼就好。',
    yunque: '雲在腳下流，跟水一樣。可是撐不了船。',
    jie: '這霧我見過。船、岸、水色都一樣。可是我不記得有這一天。',
  },
  laohuai: {
    market: '老伴在的時候，每年都來這裡賣蜜。那個攤位現在換人擺了。',
    river: '這河邊的土肥，種桃樹最好。大水來之前，老頭子的果園就在下游。',
    quarry: '石頭縫裡也能長出草來。不容易，不容易。繞著走，別踩了。',
    tomb: '人埋下去可不會發芽。……走輕一點吧。',
    fox: '這林子的樹歲數都比老頭子大。各位老哥哥，借過，借過。',
    mech: '滿屋子鐵疙瘩，一片葉子都沒有。老頭子待著心慌。',
    sword: '一山的劍，插得比苗還密。唉，土都給扎硬了。',
    star: '老頭子看了一輩子天色，頭一回離天這麼近。脖子都痠嘍。',
    hulao: '打過仗的地，幾百年都長不好莊稼。這土是苦的。',
    xia: '這裡的桃樹沒人照顧，結的果子倒比老頭子種的還大。服氣，服氣。',
    guixu: '水都流到這個洞裡去了。難怪有的年頭，田裡盼不到雨。',
    jing: '鏡子裡是老伴，在市集上分蜜給小孩吃。……老頭子多看一會兒，你們先走。',
    yunque: '雲上頭沒有土啊。老頭子踩著，心裡不踏實。',
    jie: '這個早晨老頭子過過。你看樹上那朵花，開的還是那根枝子。',
  },
  // —— 踢館後留下來的四位：補後面的地方 ——
  tiangu: {
    fox: '這林子裡有桃花的香味耶！摘一些回去熬糖水……好啦，看路，看路。',
    mech: '齒輪轉個不停，跟我鋪子裡那口磨豆的石磨一樣。喂，你們不會頭暈啊？',
    sword: '這麼多劍，看得我牙都酸了。走完這段我要吃糖！',
    star: '星星像撒在黑糖糕上的芝麻。……我是不是餓了？',
    hulao: '這些人打了一輩子仗，有沒有人給他們熬過一碗甜的啊。',
    xia: '哇，這顏色！桃膠熬到剛好，就是這個顏色！整座島都是甜的吧？',
    guixu: '鹹的，全是鹹的！我不喜歡這裡。',
    jing: '鏡子裡的我在笑，笑得好假喔。……我以前都這樣笑的嗎？',
    yunque: '這雲跟白糖雲片糕一個樣！我偷舔了一口，沒味道。哼，騙人。',
    jie: '有紅豆沙的味道，跟我熬的一模一樣！可是我今天還沒開火耶。',
  },
  hailao: {
    fox: '這霧比海上的還濃。先說好，老子在海上不迷路，林子裡可沒打過包票！',
    mech: '這些機關要是裝在船上，老子一個人就能開十艘！',
    sword: '山頂上插劍，跟海底下沉船一個樣。主人都沒回來。',
    star: '老子在海上全靠這幾顆星認方向。站這麼近一瞧，哪顆是哪顆啊？',
    hulao: '仗打完了，人還站在這裡，沒人來送。海上走的，好歹有浪送一程。',
    xia: '這片海老子跑了大半輩子，就是沒見過這座島！服了。',
    guixu: '跑船的都聽過這個地方，都說千萬別來。哼，老子今天偏要看一眼。',
    jing: '鏡子裡有一艘船，老子認得。……不說了，走。',
    yunque: '哈哈哈！這不就是天上的海嘛！帆呢？老子要試試！',
    jie: '這個早晨的風向老子記得，一點不差。可老子翻遍腦袋就沒有這一天！',
  },
  huiming: {
    fox: '林子深，霧又重。施主走慢一點，留神腳下的樹根。',
    mech: '齒輪轉了三百年，沒有一刻歇過。貧僧替它們念一句辛苦了。',
    sword: '這一整座山峰的劍，都是主人自己放下的。不容易。貧僧給諸位行個禮。',
    star: '星光照到這裡已經走了很遠的路。施主，我們也歇一歇。',
    hulao: '阿彌陀佛。貧僧多帶了些素包子。這一關的人，怕是很久沒吃過熱的了。',
    xia: '善哉，好景色。只是看久了人就不想走了。施主留心，貧僧也留心。',
    guixu: '天下的水都流到這一個地方。貧僧煮了半輩子的湯，今天才見到最大的那口鍋。',
    jing: '鏡子裡的貧僧很年輕，端著一只空缽。……阿彌陀佛，走吧。',
    yunque: '兩排燈，沒有一盞是亮的。貧僧走過很多山門，沒見過這樣的。',
    jie: '這段早課貧僧念過。一個字都不差，就是記不得是哪一天。',
  },
  xueshou: {
    fox: '這林子裡的狐狸，本座一隻都不動。……牠們的肉是酸的。',
    mech: '這些鐵人不吃飯。不吃飯的東西，本座懶得理。',
    sword: '這麼多好鋼埋在這裡生鏽。拿一把回去剁骨頭剛好。……看什麼，本座說說而已。',
    star: '本座以前待的地方，看不到天。星星有這麼多？',
    hulao: '這裡死過很多人。本座的刀只見過豬羊的血。別站那麼遠，本座也不自在。',
    xia: '這裡的桃子本座要「一個不留」。意思是全部做成蜜餞。',
    guixu: '哼。這麼大一鍋水，全倒掉了。',
    jing: '鏡子裡的本座還在魔教的灶房，沒人敢嚐本座的菜。……現在有人敢了。',
    yunque: '沒有柴，沒有水，怎麼開灶？這種地方本座待不久。',
    jie: '這個早晨，本座切的是同一塊肉，下刀的位置都一樣。……有人動過本座的日子。',
  },
  // —— 歸墟海眼、鏡淵、雲海天闕、碎裂迴廊 ——
  mo: {
    guixu: '「百川東到海」，書上就寫到這裡。海的後頭是這副模樣，在下得記下來。掌櫃，可有筆？',
    jing: '鏡中的在下還坐在考場裡，交了白卷。……字倒是一個都沒寫錯。',
    yunque: '雲上有樓，階上有燈。在下一直以為，寫遊仙詩的人都是喝多了。',
    jie: '這一頁書在下今早抄過。墨還沒乾，日子卻對不上。',
  },
  miao: {
    guixu: '水一直往下流，樹根會被沖走的啦！吶，手給青苗抓一下。',
    jing: '吶，鏡子裡的青苗是一顆種子耶。埋在土裡，誰都不認識。',
    yunque: '這裡沒有土，也沒有雨。雲是從這裡出發去澆花的嗎？',
    jie: '這裡的花開了又開，開的都是同一朵。它說它好累。',
  },
  shan: {
    guixu: '俺走鏢只走陸路，就是怕水。這個洞……俺站遠一點看。',
    jing: '鏡子裡是俺年輕時走的一趟鏢。……小掌櫃，有酒沒有？',
    yunque: '腳底下全是雲，俺一步都踩不實。小掌櫃，你走前面。',
    jie: '這條路俺走過，哪裡有坑都曉得。怪了，俺明明是頭一回來。',
  },
  tie: {
    guixu: '你看那些船，釘子都鏽光了！海水真狠，打鐵的看了要哭。',
    jing: '鏡子裡有一把劍，我沒打完的那把。……別催啦，我會打完的。',
    yunque: '台階上那些燈是誰打的？一千盞每一盞都一樣，手也太穩了吧！',
    jie: '這塊鐵我打過！連火星往哪邊濺都一樣。好怪喔。',
  },
  jinling: {
    guixu: '哼，不就是個大洞……喂，那邊的貝別踩！我要帶回去的。',
    jing: '鏡子裡的我還在金鼎樓，一個人試菜，旁邊站的全都只會說好吃。……不准看！',
    yunque: '這麼高的地方東西蒸不熟的。哼，我當然知道，書上寫的。',
    jie: '這道菜我今天早上做過。……不對，我是不是每天早上都做這一道？',
  },
  shenyan: {
    guixu: '這種地方最好藏東西，丟下去就沒人找得到。我得記一筆。',
    jing: '鏡子裡是我沒破的那件案子。……我每天都在想它，不差這一面鏡子。',
    yunque: '雲上的樓沒有門牌，也沒有主人。要問話，不知道找誰。',
    jie: '每一樣東西都在原位。太準了。有人照著樣子重新擺過。',
  },
  ruyan: {
    guixu: '「海的盡頭有個洞」，這段書我說了十年。嘻，我還當是編的呢。',
    jing: '鏡子裡的我不說書了，守著一間鋪子過日子。……那個人看起來睡得很好。',
    yunque: '這一段哪本話本都沒寫過。噗，回去以後全鎮只有我能說。',
    jie: '這一回我說過。同一個開頭，同一批客人，連哪句有人叫好都一樣。',
  },
  aishan: {
    guixu: '在沙漠裡，人一輩子都在找水！這麼多就這樣流掉了？拿桶來，快拿桶來！',
    jing: '鏡子裡是沙海，駝隊正要出發。……走吧，走吧。看多了會想回去。',
    yunque: '哈哈！這雲跟沙丘一樣，風一吹就換樣子！我還以為回家了。',
    jie: '這個早晨我撒的香料，分量跟昨天一樣，跟前天也一樣。……到底有幾個昨天？',
  },
  baizhi: {
    guixu: '海邊濕氣重，回去每人一碗薑湯。不准不喝。',
    jing: '鏡子裡有個病人，我沒救回來的那一個。……看夠了，走。',
    yunque: '這裡比摘星台還高，喘不過氣就停下來。逞強的人我不治。',
    jie: '這帖藥我開過，同一個方子，同一個人。可是他的病明明早就好了。',
  },
  moyu: {
    guixu: '……沒有樹，也沒有腳印。追不了。',
    jing: '鏡子裡是我爹的那把弓，弦還沒斷。……我知道那是假的。',
    yunque: '山頂我爬過很多座。沒有這麼高的。',
    jie: '這裡的腳印是我的。踩了很多遍，都在同一個地方。',
  },
  aniu: {
    guixu: '這麼多水往下掉，底下得有多大的缸才裝得完啊。',
    jing: '鏡子裡是俺娘，在門口等俺回去吃飯。……俺想多看一下。',
    yunque: '俺一階一階數著上來的！數到後來就亂了，嘿嘿。',
    jie: '這擔東西俺挑過！少掌櫃你看，肩膀上的印子，還是那個地方。',
  },
  sunpo: {
    guixu: '哎喲，婆婆一輩子沒出過鎮子，一出門就走到海的盡頭。夠本嘍。',
    jing: '鏡子裡是你爹年輕的時候，坐在婆婆的茶攤上喝茶。……唉，茶都涼了。',
    yunque: '這麼高的地方水滾不透，泡不了茶。忍著點，回去婆婆給你們泡好的。',
    jie: '這壺茶婆婆今兒早上泡過了呀。哎喲，人老嘍，是不是記錯了？',
  },
  // —— 雲海天闕、碎裂迴廊 ——
  lian: {
    yunque: '這裡的雲好白，像剛蒸好的饅頭。……阿蓮不是餓了，真的。',
    jie: '這鍋高湯的味道，阿蓮熬過……可是阿蓮今天還沒進廚房呀。',
  },
  qing: {
    yunque: '在雲上練劍！師父知道了一定罵我貪玩。一招，就一招！',
    jie: '這套劍法我今天早上練過。……不對，這個早上我練了幾次？',
  },
  jiu: {
    yunque: '活了五百年，天上倒是頭一回來。呵，這麼冷清，難怪神仙老往人間跑。',
    jie: '這裡有一股舊日子的味道，一層疊著一層。別不信，狐狸的鼻子靈著呢。',
  },
  xuan: {
    yunque: '無量天尊！師父說修道的人最後都想來這裡。貧道的道行還沒到，人先走上來了！',
    jie: '這一卦貧道算過，卦象一模一樣！再算一次。……還是一樣。',
  },
  xiefu: {
    yunque: '高度：無法測量。謝夫的銅殼結霜了。謝夫，繼續走。',
    jie: '謝夫的紀錄裡，今天早上出現了很多次。謝夫，不明白。謝夫，都留著。',
  },
  yaoguang: {
    yunque: '這裡離我的星宮很近了。……少掌櫃，我們什麼時候回客棧呀？',
    jie: '從天上看，看不到這些碎掉的日子。原來都掉在這裡呀。',
  },
  yan: {
    yunque: '三百年前有人問我，劍練到頭，是不是就到天上了。……到了。也沒什麼。',
    jie: '這一劍我出過。同一個早晨，同一個角度。……不只一次。',
  },
  lubu: {
    yunque: '哈哈哈！吾到天上來了！這裡的雷夠資格替吾擂鼓！……不能去惹？好吧。',
    jie: '這個早晨吾吃過同一碗飯，還添了三次！……怎麼肚子還是餓的？',
  },
  haire: {
    yunque: '這裡沒有海。雲的聲音跟浪很像，我差點要去點燈了。',
    jie: '這裡跟海眼很像。掉進來的東西都沒有消失，只是回不去了。',
  },
  mohui: {
    yunque: '這座天闕，我從鏡子裡看過很多次。鏡子裡沒有這麼多台階。',
    jie: '被翻掉的日子，原來沒有消失。……我一直以為只有我記得。',
  },
  zhongwan: {
    jie: '地上碎的都是日子。我只會報今晚的更。這麼多天要從哪一天報起？',
  },
  // —— 拾光（沙漏裡長出來的人，外面的地方都是第一次看到） ——
  shiguang: {
    market: '沙漏裡沒有夜市。這麼多燈，這麼多聲音。走慢一點，我還沒記完。',
    river: '水一直往前流，不會翻回去。……我喜歡這條河。',
    quarry: '石頭裡壓著很久以前的日子，一層一層的。跟沙子很像。',
    tomb: '他們的日子過完了，就停在這裡。……很安靜。',
    fox: '這片林子只在深夜出現，天亮就不見。可是它每一晚都回來。',
    mech: '齒輪轉一圈，又回到原來的地方。……它們也出不去。',
    sword: '這麼多劍，一把記著一個人。有沒有誰數過？我來數。',
    star: '星星的光要走很久才到得了這裡。跟我差不多久。',
    hulao: '他們還在打一千年前的仗，不知道早就結束了。……我懂。',
    xia: '晚霞不散，這一天就不算過完。住在這裡不用數日子。',
    guixu: '水流下去就不見了。沙子流下去，還會被翻回來。……哪一種比較好？',
    jing: '鏡子裡是空的。……我的日子才剛開始過，還沒有可以後悔的。',
    yunque: '這裡我以前來過，一個人。那時候覺得台階好多。',
    jie: '這些碎掉的日子每一片我都數過。……走吧，我帶路。',
  },
  guqu: {
    jie: '你聽，回音都疊在一起。同一首曲子，彈了很多遍，沒有一遍彈完。',
  },
};
if (typeof FIRST_TALK !== 'undefined') {
  for (const id in TALK45) {
    FIRST_TALK[id] = FIRST_TALK[id] || {};
    for (const a in TALK45[id]) { if (FIRST_TALK[id][a]) delete TALK45[id][a]; else FIRST_TALK[id][a] = TALK45[id][a]; }
  }
}

;
// ===== [v45love.js] 戀人加強親傳技、心意相通與同行事件 =====
// ============================================================
//  v45love：戀人
//   一、親傳技能：這一輪和教你這一招的人成為戀人（G.partner），這一招會變強。
//       每一招變強以後的數值都寫在 LOVE_SKILL 裡，說明文字跟著換，畫面上看到的就是實際算的。
//       不是戀人、或下一輪換了人，數值回到原本的。
//   二、同行：晚上帶戀人出門，隊伍多一個「心意相通」的效果（併在夜探組合裡）。
//   三、同行事件：帶著戀人探索時，偶爾會有一小段只屬於兩個人的事（一趟最多一次）。
//   （載入順序：… → v44rebal → … → v45love）
// ============================================================

// ---------- 一、戀人的親傳技能 ----------
//  set：成為戀人以後換上的數值；desc：換上的說明
const LOVE_SKILL = {
  wokguard:    { set: { gW: [0.62, 0.57] }, desc: '敵人蓄力時舉起大鐵鍋護在身前：受到傷害 -38%（堅守 -43%），有時還能趁勢反擊' },   // v101：原本 -48%／-53%
  qinglan:     { set: { mul: 2.1 }, desc: '蘇嵐親授的清風劍路：攻擊 ×2.1，必定命中且必定會心' },
  hammer:      { set: { forge: 20 }, desc: '姜家傳下來的打鐵手法。少掌櫃當冶煉師時，成功率 +20%。學會就有用，不必帶在身上。' },   // v130：原本是開山破甲錘
  thunder:     { set: { mul: 2.65 }, desc: '掌帶紅麴烈焰震碎護甲：攻擊 ×2.65 並擊碎敵方防禦（比武時再 ×1.25）' },
  yansword:    { set: { mul: 1.85, converge: 2.55 }, desc: '劍無歸親傳劍氣：攻擊 ×1.85 橫掃所有敵人（單敵時 ×2.55）；必中且不受反震' },
  wokfire:     { set: { mul: 1.75, converge: 2.6 }, desc: '烈油猛火橫掃全場：術法 ×1.75 打中所有敵人；只剩一名敵人時匯聚為 ×2.6' },
  ps_jiu:      { set: { mul: 2.65 }, desc: '燃起一簇青色狐火穿透硬甲：術法 ×2.65，無視敵方防禦' },
  ps_mohui:    { set: { mul: 2.55 }, desc: '照見對手破綻：術法 ×2.55，必定命中且無視防禦' },
  ps_zhongwan: { set: { mul: 1.8 }, desc: '鐘聲餘韻凝住敵手：術法 ×1.8，定住敵人下回合無法行動（對頭目也容易生效）' },
  ps_guqu:     { set: { amt: 0.25 }, desc: '琴韻激昂如千軍馳騁：本場戰鬥全隊傷害 +25%（每場一次）' },
  ps_haire:    { set: { base: 32, mul: 0.55 }, desc: '借東海漁歌潮聲撫慰傷疲：全隊回復更多生命（每場一次）' },
  thrift:      { set: { biz: { job: 'desk', attr: { charm: 10 } }, bizExp: { all: 0.15 } }, desc: '站櫃檯時口才 +100；全店經營經驗 +15%；每月自動多探聽一層踢館情報' },
  sharp:       { set: { fx: { crit: 0.18 }, biz: { gather: 0.25 }, delve: { loot: 0.25 } }, desc: '全隊會心率 +18%；外出採集與冒險隊帶回食材 +25%' },
  fortune:     { set: { fx: { money: 1.5, treasure: 1.35, ambush: 0.5 }, delve: { curio: 0.07 } }, desc: '戰利品銅錢 ×1.5、尋寶 ×1.35、遭埋伏機率減半；冒險隊古玩率提升' },
  ps_jinling:  { set: { biz: { job: 'cook', attr: { cook: 10, speed: 5 } }, duelCook: { n: 15 } }, desc: '掌勺時廚藝 +100、身法 +50；料理踢館掌勺評分 +15' },
  ps_ruyan:    { set: { biz: { job: 'desk', attr: { charm: 9 } }, bizExp: { all: 0.1 }, showBill: 0.07 }, desc: '站櫃檯時口才 +90；全店經營經驗 +10%；客棧營業菜錢額外 +7%' },
  ps_yaoguang: { set: { fx: { ward: { all: 0.85 } }, expMul: 1.2 }, desc: '全隊受到的傷害 -15%；夜間探索獲得經驗 +20%' },
  ps_baizhi:   { set: { fx: { potion: 1.45, snack: 8 }, biz: { herbGrow: 0.4 } }, desc: '戰鬥用藥回復量 +45%、戰後全隊回生命 4%；田園藥材成長 +40%' },
  ps_hongxiao: { set: { showTip: 0.13, fx: { crit: 0.1 } }, desc: '營業全店小費 +13%；全隊會心率 +10%' },
  ps_qiushui:  { set: { biz: { fishy: 0.5, safe: 1 }, delve: { loot: 0.25 } }, desc: '外出採集魚蝦蟹 +50% 且不會受傷而歸；冒險隊搜刮 +25%' },
  ps_shiguang: { set: { fx: { ward: { all: 0.87 } }, duelCook: { n: 13 }, bizExp: { all: 0.18 } }, desc: '全隊受到的傷害 -13%；料理踢館掌勺評分 +13；全店經營經驗 +18%' },
};

// ---------- 三、同行事件：每位戀人在三種場合說的話 ----------
//  rest 歇腳、care 打完架或淋了雨、view 看到好景色
const LOVE_LINES = {
  lian:     { rest: '我帶了飯糰，還是熱的。你先吃，我幫你看著路。', care: '手給我看看。還好還好，只擦破了皮。回去我燉湯，你要喝完喔。', view: '這裡真好看。少掌櫃，再站一下下好不好？回去我做點心給你吃。' },
  qing:     { rest: '歇就歇，劍我可不離手。喂，肩膀借你靠，就一下子！', care: '剛才那一下，你躲我後面不就好了！下次不准逞強，聽到沒有？', view: '以前練劍我哪會抬頭看這些。再看一眼吧，不耽誤。' },
  mo:       { rest: '在下背了一卷書出來，本想路上讀。走到這裡一頁也沒翻。', care: '在下手無縛雞之力，包個傷口還行。掌櫃別動。……包成粽子了，見諒。', view: '此情此景，本該賦詩一首。在下起了三次頭，寫來寫去都是掌櫃的名字。' },
  jiu:      { rest: '走累了？來，坐奴家旁邊。尾巴借你墊著，別跟人說。', care: '傷著哪裡了？還知道喊疼，那就不要緊。別動，奴家替你吹吹。', view: '景色你慢慢看，奴家先替你把後面那幾隻探頭探腦的瞪回去。好了，看吧。' },
  tie:      { rest: '你坐！行李我來背。我力氣大，再多背一個你也行。', care: '你護腕裂了！脫下來，回去我重打一副，打厚一點，看誰還砍得穿！', view: '好亮……哎，先別說話，讓我多看兩眼。這顏色我要記起來，打進給你的東西裡。' },
  jinling:  { rest: '哼，這麼點路就喘。水，拿去。看什麼，剛好多帶了一壺而已！', care: '笨，手是拿鍋鏟的，傷了我找誰比廚藝去？伸過來，我看看。', view: '……還行吧。比金鼎樓的屏風好看一點。只有一點。' },
  shenyan:  { rest: '背後是石壁，前面看得遠，可以歇。你睡，我守著。', care: '傷口不深。下次有動靜，站到我左手邊，我的鐵尺在右手。', view: '那邊有兩條路可以下去。……好，不看路了。你剛才指的是哪邊？' },
  ruyan:    { rest: '累了吧？來，我說段書給你解悶。這段台上沒講過，聽完不許往外傳喔。', care: '剛才嚇得我一句詞都想不起來。手別動，我綁緊一點。你要是有個萬一，我的書說給誰聽去？', view: '嘻，這個景我先不寫。一寫進書裡，全鎮都跑來看，哪還有我們坐的地方。' },
  aishan:   { rest: '坐下坐下！我帶了饢，掰一半給你。在沙海，饢只跟最親的人分著吃。', care: '你流血了！別動別動，這是我們那邊的藥粉，撒上去有點刺，明天就結痂！', view: '好看！沙海的星星還要更大，有這麼大！哪天我帶你去看。' },
  yaoguang: { rest: '我藏了兩顆糖葫蘆。一顆給你，另一顆……也給你。我看你吃就好。', care: '別動喔，我用星光替你照一下。還疼嗎？那再照一下。', view: '你看那一顆，我以前就住那裡呀。住在上面的時候，都不曉得它這麼好看。' },
  yan:      { rest: '歇著。有我在，沒有東西敢靠近。', care: '傷在哪裡。……下一次站在我的劍後面。', view: '風景不錯。缺一壺茶。你下次記得帶。' },
  baizhi:   { rest: '坐好。這個含著，補氣的。皺什麼眉，病人不准挑藥。', care: '手伸出來。再有下次，我就開最苦的方子，黃連加倍。', view: '這一帶的草，十樣有八樣能入藥。……知道了，今晚不採，陪你看。' },
  moyu:     { rest: '……這裡沒有野獸的味道。可以歇。', care: '……你流血了。我走前面。', view: '……石縫裡有一窩鳥。你別出聲，牠們還在睡。' },
  haire:    { rest: '以前你也是走到這裡就喊累。歇吧，我等你。', care: '這道傷以前從來沒有過。日子真的不一樣了。……疼嗎？', view: '你站過去一點。嗯，就那裡。遠遠看，像燈塔剛點上燈。' },
  mohui:    { rest: '歇一會兒吧。鏡子不會累的，我是跟著你走多了，才曉得腿會痠。', care: '傷在哪裡鏡子照得出來。疼，我替不了你。……你靠著我坐一會兒。', view: '很多人的從前，我都照過，好看的地方不少。這一處不一樣，是我自己走來的。' },
  zhongwan: { rest: '以前一個人在雲階上巡夜，累了就自己站一會兒。現在可以跟你說。我累了。', care: '你剛才擋在我前面。……不要再這樣了。我怕。', view: '明天再來就不是這個樣子了。……明天。明天的我也想看。' },
  guqu:     { rest: '歇腳最好聽曲子。你想聽哪一首？彈錯了要告訴我。', care: '剛才那一陣太吵，我聽不見你的腳步聲。……你走兩步，我聽聽。嗯，沒事就好。', view: '你聽，風到這裡會轉個彎。我記下來了，回去譜成曲子，只彈給你聽。' },
  hongxiao: { rest: '腳痠了？戲班有套鬆筋的法子，我教你。腳伸過來。躲什麼，又不疼！', care: '剛才你往前那一擋，比台上的武生還好看。好看歸好看，下回不准了。', view: '這塊地平，夠跳一支舞。你坐好，這支不收錢，別人想看還看不到。' },
  qiushui:  { rest: '……坐。魚乾分你一半。', care: '……傷口不要碰水。前面那段我背你過去。', view: '……這裡的水很靜。你坐著，先別走。' },
  xueshou:  { rest: '坐下。本座帶了紅麴糕，路上墊肚子。看什麼，本座不能帶點心嗎。', care: '誰傷的你？指給本座看。……罷了，先包紮，帳等一下再算。', view: '本座在總壇二十年，抬頭只看得到屋樑。往旁邊站一點，你擋到本座看景了。' },
  shiguang: { rest: '我還不太會累。你想歇就歇，我陪你坐，坐多久都行。', care: '這一幕沙漏裡沒有過。……我不知道你會不會疼。會嗎？', view: '以前我是隔著砂看的。現在沒有東西擋著，原來顏色這麼多。' },
};

const Love45 = {
  FX: { atk: 0.06, skill: 0.06, taken: 0.06 },   // 心意相通
  CHANCE: 0.2,                                    // 每搜一次，遇上同行事件的機會（一趟最多一次）
  // 這一招現在是不是戀人教的
  on(s) { return !!(s && s.mate && typeof G !== 'undefined' && G && G.partner && G.partner === s.mate); },
  // 這一趟帶著的戀人
  who(mates) {
    const p = typeof G !== 'undefined' && G ? G.partner : null;
    return p && G.companions[p] && (mates || []).includes(p) ? p : null;
  },
  out(r) { const a = typeof Amb45 !== 'undefined' ? (Amb45.FLOOR[(Explore.floorDef() || {}).id] || Amb45.AREA[r.areaId] || {}) : {}; return a; },
  // 同行事件（mood 對應 LOVE_LINES；ok：出現的條件）
  EVENTS: [
    { key: 'rest', mood: 'rest', title: '歇腳', ok: () => true,
      a: (n) => `路邊有塊平整的石頭，你和${n}並肩坐下來歇腳。`, b: () => '再上路的時候，兩個人的腳步都輕了。', heal: 0.08, aff: 5 },
    { key: 'wound', mood: 'care', title: '包紮', ok: (r) => (r.kills || 0) >= 1,
      a: (n) => `剛打完一場，${n}沒急著往前走，先把你的手翻過來看了看。`, b: (n) => `傷口包好了，${n}又把那個結緊了緊，才肯繼續趕路。`, heal: 0.12, aff: 5 },
    { key: 'rain', mood: 'rest', title: '躲雨', ok: (r, p) => !!p.out && (G.weather === 'rain' || G.weather === 'snow'),
      a: (n) => `${G.weather === 'snow' ? '雪' : '雨'}下大了。${n}拽著你躲到一處能遮擋的地方，窄得很，兩個人肩膀挨著肩膀。`, b: () => `等${G.weather === 'snow' ? '雪' : '雨'}小了一點，你們才又出發。`, aff: 7 },
    { key: 'season', mood: 'view', title: '路上的景色', ok: (r, p) => !!p.out,
      a: (n) => ['路邊的花開了一整片。風一過，花瓣落了兩個人一肩。', '草叢裡飛起一群螢火蟲，繞著你們轉了幾圈。', '滿地落葉，兩雙腳踩上去，沙沙地一前一後。', `呼出來的氣都是白的。${n}往你這邊靠了一點。`][State.season()],
      b: () => '你們多站了一會兒才走。', aff: 7 },
    { key: 'late', mood: 'view', title: '夜深了', ok: (r, p) => !!p.sky && !r.area.town && Love45.min(r) >= 24 * 60,
      a: () => '夜深了。路走到開闊的地方，一抬頭，滿天都是亮的。', b: (n) => `${n}沒有催你。兩個人並肩站著，看到脖子都痠了。`, aff: 7 },
    { key: 'town', mood: 'view', title: '並肩', ok: (r) => !!r.area.town,
      a: (n, r) => `${r.areaId === 'river' ? '月光照在河面上' : '燈一盞一盞亮著'}。${n}走在你旁邊，袖子不時碰到你的手。`, b: () => '這一段路不長，你們走得比平常慢。', aff: 7 },
    { key: 'gift', mood: null, title: '遞過來的東西', ok: (r) => !r.area.town,
      a: (n) => `${n}在前面蹲了下來，從角落裡撿起一樣東西，擦乾淨了才遞給你。`, b: (n) => `${n}沒多說什麼，把它往你手心一按，先往前走了。`, loot: 0.6, aff: 5 },
  ],
  min(r) { return (r.startMin != null ? r.startMin : 21 * 60) + (r.slots || 0) * 30; },
  flag(k, v) { const F = G.dungeon.flags; if (v === undefined) return !!F['lv45_' + k]; F['lv45_' + k] = v; },
  // 這一步要不要出事件
  roll(r) {
    if (!r || r.arena || r.love45 || (r.nodes || 0) < 1 || Explore.headless) return null;
    const id = Love45.who(r.mates);
    if (!id || !LOVE_LINES[id] || Math.random() >= Love45.CHANCE) return null;
    const p = Love45.out(r);
    let pool = Love45.EVENTS.filter(e => e.ok(r, p));
    const fresh = pool.filter(e => !Love45.flag(e.key));   // 這一輪還沒遇過的先出
    if (fresh.length) pool = fresh; else for (const e of pool) Love45.flag(e.key, false);
    return pool.length ? { e: U.pick(pool), id } : null;
  },
  play(r, hit, done) {
    const e = hit.e, id = hit.id, n = State.name(id), c = G.companions[id];
    r.love45 = e.key; Love45.flag(e.key, true);
    const lines = [['narr', e.a(n, r)]];
    if (e.mood) lines.push([id, LOVE_LINES[id][e.mood]]);
    lines.push(['narr', e.b(n, r)]);
    const got = [];
    if (e.heal) { const v = Explore.heal(Math.round(r.pool0 * e.heal)); if (v > 0) got.push(`生命回復 ${v}`); }
    if (e.loot) { try { Explore.scavenge(Explore.floorDef(), e.loot); } catch (err) { Dbg.err(err); } }
    Aff.add(c, e.aff);
    got.push(`${n}的好感 +${e.aff}`);
    Explore.log(`【同行・${e.title}】${lines[0][1]}（${got.join('，')}）`, 'talk');
    if (typeof UI !== 'undefined' && UI.renderTop) UI.renderTop();
    Explore.render();
    Explore.say(lines, done);
  },
};
(function () {
  // ---------- 一、把戀人的數值接到技能上 ----------
  if (typeof PLAYER_SKILLS !== 'undefined') {
    for (const k in LOVE_SKILL) {
      const s = PLAYER_SKILLS[k], L = LOVE_SKILL[k];
      if (!s || !s.mate) continue;
      const base = { desc: s.desc };
      const put = (f, hi) => {
        base[f] = s[f];
        Object.defineProperty(s, f, { enumerable: true, configurable: true, get() { return Love45.on(s) ? hi : base[f]; }, set(v) { base[f] = v; } });
      };
      for (const f in L.set) put(f, L.set[f]);
      put('desc', L.desc);
      s.love45 = true;
    }
  }
  // 技能等級（魄）的加強版是快取的；戀人換了就重算
  if (typeof Soul !== 'undefined' && Soul.view) {
    const v0 = Layers.below('Soul.view', 'v45love', Soul); let last;
    Layers.add('Soul.view', 'v45love', function (id, s) {
      const p = typeof G !== 'undefined' && G ? G.partner || null : null;
      if (p !== last) { last = p; if (Soul._c) delete Soul._c.player; }
      return v0.apply(this, arguments);
    }, Soul);
  }

  // ---------- 二、帶戀人同行：心意相通 ----------
  if (typeof Combo !== 'undefined') {
    const of0 = Layers.below('Combo.of', 'v45love', Combo);
    Layers.add('Combo.of', 'v45love', function (mates) {
      const c = of0.apply(this, arguments);
      const id = Love45.who(mates);
      if (!id) return c;
      const fx = Combo.merge([c ? c.fx : {}, Love45.FX]);
      return Object.assign({}, c || { ids: [id] }, { name: c ? c.name + '・心意相通' : '心意相通', fx, love: id });
    }, Combo);
  }

  // ---------- 三、同行事件 ----------
  if (typeof Explore !== 'undefined') {
    const ex0 = Layers.below('Explore.explore', 'v45love', Explore);
    Layers.add('Explore.explore', 'v45love', function () {
      const r = Explore.run;
      let hit = null;
      try {
        if (r && !r.battle && !r.encounter && !r.over && Explore.staLeft(r) > Explore.exploreCost(Explore.floorDef()) && Explore.timeLeft() > 0) hit = Love45.roll(r);
      } catch (e) { hit = null; }
      if (!hit) return ex0.apply(this, arguments);
      const self = this;
      Love45.play(r, hit, () => ex0.call(self));
    }, Explore);
  }

  // ---------- 成為戀人以後，提醒一次這一招變強了 ----------
  if (typeof window !== 'undefined' && window.setInterval) {
    window.setInterval(() => {
      try {
        if (typeof G === 'undefined' || !G || !G.partner || !G.dungeon || !G.dungeon.flags || typeof Game === 'undefined' || !Game.phase || Game.phase === 'title') return;
        if (document.querySelector('#dialog.show')) return;
        for (const k in LOVE_SKILL) {
          const s = PLAYER_SKILLS[k];
          if (!s || s.mate !== G.partner || G.dungeon.flags['lv45s_' + k] || !Skills.pCan(k)) continue;
          G.dungeon.flags['lv45s_' + k] = true;
          const t = `和${State.name(s.mate)}成為戀人，「${s.name}」變得更強了`;
          UI.toast(t);
          if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✨', t);
        }
      } catch (e) { Dbg.err(e); }
    }, 2000);
  }
})();

;
// ===== [v45teach.js] 親傳技改在心意事件那晚學會；v136 起教的時候有兩三句教學對話（Teach45.LINES） =====
// ============================================================
//  v45teach：親傳技能改成「心意事件那一晚」學會
//   ・原本：夥伴好感到 90 就自動學會。
//   ・現在：好感 100 的心意事件結束時（v103 以前是 95），對方把這一招教給你。結果是戀人、知己、結義（師徒、道友…）都會教。
//     當晚選了戀人，學到的直接是加強版（js/v45love.js）。
//   ・v136（2026-12-17 使用者要求）：會告白的夥伴要先走完專屬支線，告白之後（戀人、知己都一樣）才教；教的時候演兩三句教學的對話（LINES）。
//     好感 100 時支線還沒走完，只演「話到嘴邊又嚥回去」，不會先變成知己（ui.js 的 checkBond、story-01 的 MateQuest.confess）。
//   ・劍無歸、瑤光：好感 100 的專屬事件裡教（成為師徒／知己的那一晚），見 js/v45pact.js。
//   ・蘇嵐：心意事件之後接她親手教劍的對話（v52：教的是她自創的蘇嵐劍訣；離店時只留下劍穗，不傳招）。
//   ・舊存檔：改版前已經學會的，全部保留（記在 G.pskKeep）。
//   （載入順序：… → v44rebal → v45love → v45teach）
// ============================================================
const Teach45 = {
  old: {},      // 改版前的學會條件（只用來替舊存檔保留）
  how: {},      // 教的那一晚的旁白
  HOW: {        // 原本的說明不適合直接當旁白的幾位
    yan: '劍無歸把一式劍氣傳給了你',
    shiguang: '拾光把這些年看會的本事，一樣一樣說給你聽',
    zhongwan: '鍾晚把她報更的手法教給了你，鐘聲很輕，卻能讓人停下腳步',
  },
  // v136：教招式時的對話（兩三句）。沒寫到的人用 how 的一句旁白。劍無歸、瑤光在專屬事件裡教；蘇嵐有自己的一段（MateQuest.teach）
  //   對話框會經過 Gender.tx：{P} 是主角的名字，女主角時別人說的「你」會變成「妳」
  LINES: {
    lian: [
      ['lian', '少掌櫃，夜裡出門，萬一被逼到沒地方躲，你就把鍋舉起來喔。'],
      ['lian', '鍋底最厚。接招不能硬頂，要順著它往外推，跟躲熱油一樣。來，鍋鏟當刀，阿蓮砍嘍，你接接看。'],
      ['narr', '阿蓮的鍋鏟噹噹噹敲了十幾下。最後一下你把鍋一偏，鍋鏟彈了回去。阿蓮甩著震麻的手，笑說可以了。'],
    ],
    xuan: [
      ['xuan', '少掌櫃，這張定身符，貧道教你畫！照理說不能外傳……咳，我們是道友嘛，師父應該不會知道。'],
      ['xuan', '硃砂蘸飽，筆一落下去就不能停。最後這一勾往上挑，雷才請得下來。看，像這樣！'],
      ['narr', '你畫的符比玄塵的還歪，貼上去卻真的滋出一點電光。玄塵看看你那張，又看看自己那張，小聲問能不能跟{她|他}換。'],
    ],
    tie: [
      ['tie', '{P}，站過來！掄錘子用腰，光靠手臂兩下就痠了。'],
      ['tie', '姜家打鐵就看鐵的顏色。紅得發亮，下錘。偏黃了，收手。這是我爹教我的，現在換我教你。'],
      ['narr', '爐火烤得兩個人滿臉通紅。你打出來的那塊鐵，捲得像片菜葉。鐵兒翻過來翻過去地看，把它掛在爐子旁邊，說哪天打出比它好的，才准拿下來。'],
    ],
    xueshou: [
      ['xueshou', '手伸出來。你顛鍋本座看了這麼多天，火候夠了。'],
      ['xueshou', '力氣從腳底起，到掌心才放出去。揉麵也是這樣。掌心會燙，意思是紅麴的火到了，本座沒有要燒你。'],
      ['narr', '血手廚魔握著你的手腕，一掌拍上院子裡的木樁。煙散了，木樁上留下一個焦紅的掌印，聞著是紅麴香。'],
    ],
    aishan: [
      ['aishan', '{P}！駝隊在沙漠裡紮營，晚上有狼摸過來，你猜我們怎麼辦？'],
      ['aishan', '油燒到冒煙，手穩住，鍋往前一送火就出去了！呼的一下，狼掉頭就跑！'],
      ['narr', '艾山把鍋交到你手上。你學著往前一送，一道火舌竄出丈把遠，整個後院照得通亮。'],
    ],
    mo: [
      ['mo', '{P}，這套理帳的法子，書上沒有。落榜那幾年，在下在別人的帳房裡學來的。'],
      ['mo', '記帳之前，先看客人的臉。哪一桌會加菜，哪一桌坐不久，臉上都寫著呢。'],
      ['narr', '白墨把算盤推到你面前，一顆珠子一顆珠子教你撥。撥到三更，兩本帳對上了，一文不差。'],
    ],
    aniu: [
      ['aniu', '少掌櫃，挑擔子不能光靠力氣。俺爹教過俺一個法子。'],
      ['aniu', '扁擔壓這裡，肩膀，別壓脖子。它會晃嘛，你就跟著它的拍子走。它往上，你邁步，走一整天都不累！'],
      ['narr', '阿牛讓你挑著兩桶水在後院繞圈。頭幾圈水灑得滿鞋都是。繞到第十圈，你的腳步總算跟上了扁擔的拍子。'],
    ],
    moyu: [
      ['moyu', '……看那棵樹。樹枝上有什麼？'],
      ['moyu', '別找，等。風一吹，動得不對的那個就是活的。野獸也一樣，一動就有破綻。'],
      ['narr', '你盯著樹枝，盯到眼睛發酸，其中一截忽然眨了一下眼。是隻貓頭鷹。墨羽「嗯」了一聲。'],
    ],
    lubu: [
      ['lubu', '義父！天下無雙的本事，吾今天就傳給義父！'],
      ['lubu', '戰意這東西不用學！站上去，心裡就想一件事：這一仗，吾不會輸！腳下再快一點，快過對手一步，夠了！'],
      ['narr', '呂布在後院跑了三圈給你看，只看得見兩根雉雞翎在牆邊飄。你跟著跑了一圈，扶著牆喘，話都說不出來。'],
    ],
    shan: [
      ['shan', '小掌櫃，走鏢的哪個身上沒傷。俺這身硬功夫，就是挨打挨出來的。'],
      ['shan', '吸口氣沉到丹田，憋住。俺打你一拳，你別躲。這口氣沒散，人就倒不了。'],
      ['narr', '鐵山收著力，拳頭只在你胸口碰了碰，你還是退了兩步。他哈哈大笑，說明天再來。'],
    ],
    shenyan: [
      ['shenyan', '{P}，查案先看鞋。鞋底沾什麼泥，人就從哪裡來。'],
      ['shenyan', '再看手。說謊的人手閒不住，又摸袖子又摸茶杯。夜裡出門也一樣，路上的東西有沒有被動過，看得出來。'],
      ['narr', '沈硯指著大堂裡的空桌，一桌一桌考你白天坐的是什麼客人。考到最後一桌，全對。'],
    ],
    huiming: [
      ['huiming', '施主，這碗禪湯的方子，貧僧原本只傳給寺裡管齋堂的師弟。今日再多傳一個。'],
      ['huiming', '湯裡沒什麼仙藥，就是薑、紅棗和一把炒過的米。要緊的是端過去的時候，喊一聲對方的名字。人倒下了，聽見有人喊才肯醒。'],
      ['narr', '慧明在灶房煮了一小鍋，又退到一旁看你照做，手裡撥著佛珠，一聲不吭。湯滾起來，滿屋子都是米香。'],
    ],
    miao: [
      ['miao', '吶吶，你把耳朵貼在土上。聽到了嗎？'],
      ['miao', '草吸氣的聲音很小很小，渴了就急急的。聽懂了，你就知道什麼時候要澆水，什麼時候不要吵它們睡覺喔。'],
      ['narr', '你在田埂上趴了半個時辰，耳朵都涼了，真的聽見一點細細的沙沙聲。青苗張開兩隻手，在田裡轉起圈來。'],
    ],
    jiu: [
      ['jiu', '小掌櫃，手給奴家。呵，抖什麼，燒不到你。'],
      ['jiu', '青丘的火，跟灶裡那種可不一樣。什麼鎧甲、鱗片，它都燒得過去。你心裡想著要護誰，它就往前走。'],
      ['narr', '胡九娘的指尖在你掌心一點，一簇青色的小火苗冒了出來。不燙，手心微微發熱。'],
    ],
    jinling: [
      ['jinling', '{P}，金鼎樓的刀法從來不外傳。……你又不算外人！站好，看我的手。'],
      ['jinling', '手腕別動，動手肘。下刀前先看紋路，順著切，肉才不會散。好，切一片給我看。'],
      ['narr', '一整塊豬肉切完，你的手肘都抬不起來了。金鈴把最後一片舉到燈下，正面照完照反面，哼了一聲，說還能入口。'],
    ],
    ruyan: [
      ['ruyan', '{P}，說書最難的是什麼，你猜？是停在哪裡。'],
      ['ruyan', '說到最要緊的那一句，先不說。喘口氣，醒木一拍，客人捨不得走，茶就再點一壺了。你來試試，就說我們客棧的事。'],
      ['narr', '你學著拍醒木，說了一段客棧開張的事。停在要緊處，柳如煙的筆也跟著懸在半空。末了她在本子上記了一行字，笑說可以出師了。'],
    ],
    xiefu: [
      ['xiefu', '少掌櫃。謝夫，有一樣東西，要交給你。控火的紀錄。'],
      ['xiefu', '火候，分九段。油面起細紋，三段。冒青煙，六段。青煙轉白，九段。主人花了十一年，記熟。謝夫，已經全部刻進這塊玉簡。'],
      ['narr', '謝夫遞過來一塊玉簡，摸著是溫的。你拿著它守在灶前，對著油面一段一段看，油燒乾了再添，添到天亮。'],
    ],
    baizhi: [
      ['baizhi', '手伸出來。今天換你替我把脈。'],
      ['baizhi', '三根手指，按這裡，別用力。跳得穩，沒事。跳得急，累了。跳得亂……就是心裡有事。學會了，往後出門有人受傷，你也知道該怎麼辦。'],
      ['narr', '你按著白芷的手腕，從頭數了三遍。她說你數錯了。可是手指底下，那脈確實跳得有點亂。'],
    ],
    sunpo: [
      ['sunpo', '乖孫，來，坐婆婆旁邊。這茶啊，婆婆炒了四十年，今天教給你嘍。'],
      ['sunpo', '手別怕燙。你聽，葉子翻起來沙沙的，等聲音變脆了，就起鍋。急了會焦，慢了會悶。哎喲，別看婆婆，看鍋。'],
      ['narr', '你的手被燙紅了兩次。第三鍋起鍋，孫婆婆抓了一撮湊到鼻子底下：「是我們家的味道了。」'],
    ],
    haire: [
      ['haire', '{P}，這首漁歌，是我在燈塔上唱給回不了家的人聽的。'],
      ['haire', '不用唱得好聽。慢就好，跟著潮水走。受了傷的人聽著，氣會喘得慢一點，就沒那麼痛了。'],
      ['narr', '海若唱一句，你跟一句。後院那盞燈燒乾了油，誰也沒去添，歌還在唱。'],
    ],
    mohui: [
      ['mohui', '{P}，鏡子照人，照的是對方自己看不到的那一面。'],
      ['mohui', '這片碎鏡，對準對手。別看他的臉，看影子。影子先動的地方就是他要出手的地方。破綻也在那裡。'],
      ['narr', '莫回把一小片碎鏡放進你手裡。鏡面冰手，照出來的你比平常清楚，連睫毛都數得出來。'],
    ],
    tiangu: [
      ['tiangu', '少掌櫃，招呼客人跟熬糖水一樣，要看火候的喔。'],
      ['tiangu', '客人皺著眉進門，別急著問要吃什麼！先誇他一句，再端碗溫的給他。喝兩口，他自己就會跟你說了，嘻嘻。'],
      ['narr', '甜姑拉著你在大堂門口練了一晚上的笑臉和好話。練到後來，你臉頰都僵了，甜姑倒被你一句好話逗得扶著門框笑。'],
    ],
    hailao: [
      ['hailao', '少掌櫃，船上打架跟岸上兩回事！腳底下晃得你站都站不住。'],
      ['hailao', '兩腳打開，膝蓋放軟，浪讓它從腳底過去。等船晃回來那一下，整個人跟上去，一拳！岸上的地不晃？那你就自己晃！'],
      ['narr', '海老大把你拉到井邊的石板上，一晚上教了一百拳。最後一拳打出去，沙包盪了個來回，差點撞上他的鼻子。'],
    ],
    zhongwan: [
      ['zhongwan', '{P}，報更的鐘要敲輕。敲重了人會嚇醒。輕一點，他會停下來聽。'],
      ['zhongwan', '妖物也一樣。它聽見了就會停一下。你敲敲看，再輕一點。'],
      ['narr', '鍾晚把她巡夜用的那口小鐘提到你面前，又把短木槌放進你手裡。你敲了一下，後院的蟲聲齊齊斷了。過了幾息才有一隻先叫起來。'],
    ],
    guqu: [
      ['guqu', '{P}，曲子有兩種。一種讓人坐得住，一種讓人坐不住。今天教你第二種。'],
      ['guqu', '鼓點要比心跳快一點點。聽的人腳步會跟著快，手上也有力氣。你先拍拍看，跟著我的弦。'],
      ['narr', '你拍著桌子，顧曲撥著那把少一根弦的琵琶。拍到後來，樓上也咚咚咚跟著打拍子，睡下的人全起來了。'],
    ],
    hongxiao: [
      ['hongxiao', '{P}，站好。上了台，第一眼要人看見你，第二眼要人捨不得移開。背挺起來！'],
      ['hongxiao', '袖子一甩，眼睛跟著袖子走，最後落在客人身上。沒叫你瞪人！眼神放軟一點。'],
      ['narr', '紅綃在後院教了你一整晚的轉身和甩袖。最後一次轉完，她張了張嘴，沒挑出毛病：「還行。」'],
    ],
    xiaoqi: [
      ['xiaoqi', '少掌櫃，接碗的訣竅我只說一遍喔：別看手，看碗。'],
      ['xiaoqi', '碗往哪裡掉，腳先往哪裡去。人到了，手自然接得住。來，我丟嘍！一、二、三！'],
      ['narr', '你接住了第三個碗，摔破了第四個。陸小七說陸家班的規矩，摔破的碗自己賠。第五個你接住了。'],
    ],
    qiushui: [
      ['qiushui', '……網要這樣拿。手放鬆，腰轉過去，網就會自己張開。'],
      ['qiushui', '看水色。水發青，魚在深處；水發白，魚在淺灘。撒網之前先看一眼。'],
      ['narr', '秋水帶你到桃溪邊試了一網，撈上來三條魚。她把最小的那條放回水裡，說頭一回就有魚，算你厲害。'],
    ],
    laohuai: [
      ['laohuai', '來，抓一把土。不是這樣抓，要用手心捏。'],
      ['laohuai', '捏得成團，一碰就散，這是好土。黏手的，多摻沙。捏不成團的，多施肥。老頭子種了一輩子田，看的就是這一把。'],
      ['narr', '槐伯帶著你一壟一壟地走，每一壟都要你捏一把土說給他聽。走到最後一壟，雞叫了。'],
    ],
    shiguang: [
      ['shiguang', '{P}，我在沙漏底下，看的就是你們。大家做過的事、說過的話，我都記得。'],
      ['shiguang', '阿蓮怎麼切菜，你叔父怎麼招呼客人，大家出門前怎麼互相看那一眼。今天一樣一樣說給你聽。'],
      ['narr', '拾光說了一整晚。有些事你早就知道，有些事是頭一回聽，下半句卻已經到了嘴邊。'],
    ],
  },
  // 這位夥伴教的技能
  of(id) { const out = []; for (const k in PLAYER_SKILLS) { const s = PLAYER_SKILLS[k]; if (s && s.mate === id && !s.self) out.push(k); } return out; },
  // 心意事件那一晚過了沒（戀人、知己、結義都算）
  night(id) {
    if (typeof G === 'undefined' || !G) return false;
    const c = G.companions && G.companions[id];
    if (c && c.bonds >= 4) return true;
    if (G.partner === id || (G.family && G.family[id]) || (G.confidant && G.confidant[id])) return true;
    return false;
  },
  // 舊存檔：第一次讀到時，把照舊條件已經學會的記下來
  keep(k) {
    if (typeof G === 'undefined' || !G || !G.companions || !G.companions.player) return false;
    if (!G.v45t) {
      const add = [];
      for (const o in Teach45.old) { try { if (Teach45.old[o]()) add.push(o); } catch (e) { Dbg.err(e); } }
      G.pskKeep = [...new Set([...(G.pskKeep || []), ...add])];
      G.v45t = 1;
    }
    return !!(G.pskKeep && G.pskKeep.includes(k));
  },
  // 教的那一段：教招式的對話（v136，LINES；沒寫到的人一句旁白），接「習得新招式」
  show(id, ks, after) {
    const n = State.name(id), lover = G.partner === id;
    const next = (i) => {
      if (i >= ks.length) return after && after();
      const k = ks[i], s = PLAYER_SKILLS[k];
      G.pskillSeen = G.pskillSeen || {}; G.pskillSeen[k] = true;
      if (lover && G.dungeon && G.dungeon.flags) G.dungeon.flags['lv45s_' + k] = true;   // 學到的已經是加強版，不必再提示一次
      const fin = () => next(i + 1);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✨', `${n}把「${s.name}」教給了${State.name('player')}`);
      if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'skill', title: '習得新招式', name: s.name, sub: `${n}親手傳授`, desc: s.desc, who: 'player', icon: s.kind === 'active' ? '⚔' : '◆' }, fin);
      else { UI.toast(`少掌櫃學會了「${s.name}」`, 'good'); fin(); }
    };
    // 劍無歸、瑤光：專屬事件的對話裡已經教了（js/v45pact.js），不必再說一次
    if (typeof HEART_Q !== 'undefined' && HEART_Q[id]) return next(0);
    const L = Teach45.LINES[id] ? Teach45.LINES[id].map(l => [...l]) : [['narr', `那一晚，${Teach45.how[id] || n + '把看家的本事教給了你'}。`]];
    UI.dialog(Seen197.s(L, 'teach:' + id), () => next(0));
  },
};

(function () {
  if (typeof PLAYER_SKILLS === 'undefined') return;
  // ---------- 學會的條件 ----------
  for (const k in PLAYER_SKILLS) {
    const s = PLAYER_SKILLS[k];
    if (!s || !s.mate || s.self) continue;
    const id = s.mate, name = (typeof COMPANIONS !== 'undefined' && COMPANIONS[id] && COMPANIONS[id].name) || id;
    if (s.req) Teach45.old[k] = s.req;
    const m = /（([^）]+)）/.exec(s.reqText || '');
    Teach45.how[id] = Teach45.HOW[id] || (m && !/^或/.test(m[1]) ? m[1] : null);
    if (k === 'qinglan') {
      s.req = () => Teach45.keep(k) || !!(G.dungeon && G.dungeon.flags && G.dungeon.flags.qingSkill);
      s.reqText = '蘇嵐的心意事件之後親手傳授';
    } else {
      s.req = () => Teach45.keep(k) || Teach45.night(id);
      // v136：有專屬支線的人（家人型的也一樣）要先走完支線
      const R = typeof ROMANCE !== 'undefined' && ROMANCE[id], mq = typeof MATE_QUESTS !== 'undefined' && MATE_QUESTS[id] && MATE_QUESTS[id].steps && MATE_QUESTS[id].steps.length;
      s.reqText = R && mq ? `${name}的心意事件（專屬支線走完、好感 100）` : `${name}的心意事件（好感 100）`;
    }
  }
  // 新開的遊戲不必檢查舊條件
  if (typeof State !== 'undefined' && State.newGame) {
    const ng0 = Layers.below('State.newGame', 'v45teach', State);
    Layers.add('State.newGame', 'v45teach', function () { const g = ng0.apply(this, arguments); if (g) g.v45t = 1; return g; }, State);
  }
  // 蘇嵐親手教劍的那一段：改成心意事件之後
  if (typeof MateQuest !== 'undefined') {
    MateQuest.teachReady = function (id) {
      if (id !== 'qing' || typeof G === 'undefined' || !G || !G.companions.qing || !State.available('qing')) return false;
      return Teach45.night('qing') && !Skills.pCan('qinglan');   // 前幾輪帶過來的也算學會了，不再教一次（跟其他夥伴一樣）
    };
  }

  // ---------- 心意事件結束時教 ----------
  const install = () => {
    if (typeof UI === 'undefined' || !UI.checkBond || UI.checkBond._t45) return;
    const cb0 = Layers.below('UI.checkBond', 'v45teach', UI);
    Layers.add('UI.checkBond', 'v45teach', function (id, after) {
      let ks = [];
      try { ks = Teach45.of(id); } catch (e) { ks = []; }
      if (!ks.length) return cb0.apply(this, arguments);
      const had = ks.filter(k => { try { return Skills.pCan(k); } catch (e) { return true; } });
      const b0 = G.companions[id] ? G.companions[id].bonds : 0;
      return cb0.call(this, id, () => {
        try {
          if (id === 'qing' && MateQuest.teachReady('qing') && MateQuest.teach) return MateQuest.teach(after, b0 < 4 && G.companions.qing.bonds >= 4);
          const fresh = ks.filter(k => !had.includes(k) && Skills.pCan(k));
          if (fresh.length) return Teach45.show(id, fresh, after);
        } catch (e) { Dbg.err(e); }
        return after && after();
      });
    }, UI);
    UI.checkBond._t45 = true;
  };
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(install, 70));
  else install();
})();

;
// ===== [v45pact.js] 劍無歸、瑤光專屬事件與戀人事件 =====
// ============================================================
//  v45pact：劍無歸、瑤光——專屬事件和戀人事件分開
//   ・專屬事件（PACT）：好感 100 的那一晚（v103 以前是 95）。劍無歸收徒、教「劍氣縱橫」；瑤光成為知己、教「星輝垂護」。
//       不必做任務，一周目就有。
//   ・「茶約」「星願」（劍心魔、天璇的對決）照舊是二周目起的任務，是通往戀人的那一條，強度不變。
//   ・戀人事件（PACT_LOVE）：二周目起，專屬事件過了、任務也做完之後，晚上找對方聊才會出現（當時沒有別的戀人）。
//       答應 → 戀人；不答應 → 維持師徒／知己。只問一次。
//   ・拿掉的：好感 95 時任務沒做完會被擋下來的那一段（先拜師／先當知己／繼續等）。
//   （載入順序：… → v45love → v45teach → v45pact）
// ============================================================

// ---------- 專屬事件 ----------
const PACT = {
  yan: {
    lines: [
      ['narr', '夜裡你端著茶到後院。劍無歸正在練劍，見你來了，收住劍勢，把那柄無名斷劍橫放在石桌上。'],
      ['yan', '我在孤峰上待了三百年。上山求劍的人不少，我一個也沒收。'],
      ['yan', '他們要的是劍仙的名號。你呢，心裡就只有怎麼把這間店守好。'],
      ['yan', '我那位故人也是這樣。菜刀拿得比誰都穩，一輩子沒想過要贏誰。'],
      ['yan', '我以前練劍，只想著贏。後來有人拿命替我擋了一劍，我才知道劍該拿來做什麼。你劍都還沒學，就已經在做這件事了。'],
      ['narr', '劍無歸把斷劍推到你面前。'],
      ['yan', '收下它就是我的弟子。叫聲師父來聽聽。'],
      ['player', '……師父。那我以後，不能再叫您老前輩了？'],
      ['yan', '不能。第一條門規：再讓我聽見「老前輩」三個字，後院的柴全歸你一個人劈。'],
      ['yan', '做我的弟子總得會一招像樣的劍法。這一式叫「劍氣縱橫」。看好了，我只演一遍。'],
      ['narr', '劍氣掃過整個後院，滿地落葉齊齊貼到了牆根。石桌上那杯茶，連一圈波紋也沒有。'],
    ],
    // 二周目起，「茶約」還沒做完
    quest: [['yan', '茶約是另一件事。等那壺茶泡成了，我再跟你說。']],
    tail: [['narr', '你成了白髮劍仙唯一的弟子。（少掌櫃體魄、身法 +50）']],
    c1tail: [['narr', '（劍無歸還有一件事沒有說。）']],
    done() { G.family = G.family || {}; G.family.yan = true; const R = ROMANCE.yan; if (R && R.gift) R.gift(); },
    note: '師徒【劍無歸】',
  },
  yaoguang: {
    lines: [
      ['narr', '夜裡，瑤光拉著你爬上屋頂，指著北斗的方向。'],
      ['yaoguang', '{P}，你看，勺柄最尾端的那個位置，以前是我。'],
      ['yaoguang', '在天上我每天照著一樣的路轉圈圈。天樞姊姊只管盯著皇帝發脾氣，天璇姊姊整天在算誰家欠了因果，沒人問過我「今天過得好不好、晚飯想吃什麼」。'],
      ['yaoguang', '來到這裡，你每天都問。我一開始還不知道怎麼答呢。現在天還沒黑，我就在想今晚要先跟你說哪一件了。'],
      ['player', '往後也可以每天說。'],
      ['yaoguang', '嗯！鎮上的人說，這樣的人叫「知己」。'],
      ['narr', '瑤光攤開手掌，掌心浮起一點星光，只有米粒大。她把手按在你的胸口，那點光就沉了進去。'],
      ['yaoguang', '這是星宮護身的法子，叫「星輝垂護」。本來只能教給同一片天上的人。'],
      ['yaoguang', '我現在住在這裡呀，這裡就是我的天。往後你出門，它會替我看著你。'],
    ],
    quest: [['yaoguang', '還有一句話，要等心願完成了才能說。你要等我。']],
    c1: [
      ['yaoguang', '天上的姊姊們說，掉下來的星星，還不能說「喜歡」。'],
      ['yaoguang', '所以有一句話，我先藏著。{P}，你別忘記喔，我還欠你一句。'],
    ],
    tail: [['narr', '瑤光成了你最信賴的知己。']],
    c1tail: [['narr', '（瑤光還有一句話沒有說出口。）']],
    done() { G.confidant = G.confidant || {}; G.confidant.yaoguang = true; },
    note: '知己【瑤光】',
  },
};

// ---------- 戀人事件（二周目起；專屬事件過了、「茶約」「星願」也做完） ----------
const PACT_LOVE = {
  yan: {
    ask: [
      ['narr', '下雪的夜裡，劍無歸在後院泡了一壺茶，用的是那天剩下的老樹茶芽。'],
      ['yan', '三百年前，有個人說要用這種茶替我泡一壺。他沒有等到我。'],
      ['yan', '我本來以為，這茶得一個人喝到天荒地老。'],
      ['yan', '……可是那壺歸來茶，最後是你泡成的。'],
      ['yan', '做師父的，本來不該對弟子說這種話。所以我只問一次。往後的茶，你願不願意都陪我喝？'],
    ],
    yesText: '「願意。」（成為戀人）', noText: '「師父。」（維持師徒）',
    yes: [['yan', '……傻子。我比你大三百歲。'], ['yan', '算了。你泡的茶還是難喝，我喝慣了。往後的茶都歸你泡。'], ['narr', '雪落進兩隻茶杯裡，一沾茶湯就化了。']],
    no: [['yan', '……也好。'], ['yan', '那我還是你師父。你這聲師父我聽不膩。'], ['narr', '你們還是師徒。']],
    // 那一晚沒有下雪
    dry: [['下雪的夜裡，劍無歸在後院泡了一壺茶，', '夜裡，劍無歸在後院泡了一壺茶，'], ['雪落進兩隻茶杯裡，一沾茶湯就化了。', '兩隻茶杯挨著，熱氣飄到一處去了。']],
    keep: 'family',
  },
  yaoguang: {
    ask: [
      ['narr', '流星雨的夜晚，瑤光拉著你爬上客棧的屋頂。'],
      ['yaoguang', '{P}，天上的姊姊們說，只要我願意，隨時可以回去。'],
      ['yaoguang', '可是我想留在這裡。留在……你身邊。'],
      ['yaoguang', '我偷翻了鎮上說書人的話本子，人間的人喜歡誰，都是這樣講的：「我喜歡你」。欸，是這樣嗎？我沒念反吧？'],
    ],
    yesText: '回應這份心意（成為戀人）', noText: '珍惜彼此，維持知己',
    yes: [['yaoguang', '……被人喜歡，臉會這麼燙呀。天上沒有這種事。'], ['narr', '那一夜瑤光在屋頂上一直笑，笑到流星雨都下完了。']],
    no: [['yaoguang', '……嗯，我懂了。人間的喜歡有很多種。'], ['yaoguang', '那我還是你最好的朋友喔。每天晚上我都幫你看星星。'], ['narr', '你們還是知己。']],
    keep: 'confidant',
  },
};
if (typeof GenderText !== 'undefined') GenderText.add(PACT, PACT_LOVE);

const Pact45 = {
  ng() { return typeof Cycle === 'undefined' || Cycle.ng(); },
  canLove(id) { return Cycle.canLove(id); },   // v184：第二輪起就可以，不用上一輪加入過
  flag(k, v) { const F = G.dungeon.flags; if (v === undefined) return F['pact45' + k]; F['pact45' + k] = v; },
  // 專屬事件過了沒（改版前的拜師、知己也算）
  done(id) { return !!((G.family && G.family[id]) || (G.confidant && G.confidant[id])); },
  // 戀人的問題問過了沒
  asked(id) { return !!Pact45.flag('ask_' + id); },
  // 這一輪已經不可能成為戀人（少掌櫃另有戀人，或對方和別人湊成一對）
  taken(id) { return !!(G.partner && G.partner !== id) || !!(typeof Love32 !== 'undefined' && Love32.pairOf && Love32.pairOf(id)); },
  copy(a) { return (a || []).map(l => [...l]); },
  // 專屬事件（好感 100 的那一晚）
  event(id) {
    const P = PACT[id], canLove = Pact45.canLove(id);
    const lines = Pact45.copy(P.lines);
    if (!canLove) lines.push(...Pact45.copy(P.c1));
    else if (!Hearts.ready(id) && !Pact45.taken(id) && Hearts.st(id).start != null) lines.push(...Pact45.copy(P.quest));
    lines.push(...Pact45.copy(P.tail));
    if (!canLove) lines.push(...Pact45.copy(P.c1tail));
    return { lines, after: () => { P.done(); Pact45.flag('_' + id, G.day); }, note: P.note };
  },
  // 戀人事件現在會不會出現（以前的周目邀過；劍無歸、瑤光從第二輪起第一次加入也可以，見 Cycle.canLove）
  loveReady(id) {
    if (typeof G === 'undefined' || !G || typeof HEART_Q === 'undefined' || !HEART_Q[id] || !PACT_LOVE[id] || !G.companions[id] || !Pact45.canLove(id)) return false;
    if (!Pact45.done(id) || !Hearts.ready(id) || Pact45.asked(id) || G.partner || Pact45.taken(id)) return false;
    const d = Pact45.flag('_' + id);
    if (d != null && G.day <= d) return false;          // 專屬事件的同一個晚上不問
    if (id === 'yan' && G.dungeon.flags.yanTeaDone === G.day) return false;   // v138：泡完歸來茶的那一天不問，隔天以後（yanTeaDone 記的是泡茶那天）
    return G.companions[id].aff >= 100 && State.available(id);   // v103：95 → 100
  },
  love(id, after) {
    const L = PACT_LOVE[id], c = G.companions[id], n = State.name(id);
    const dry = L.dry && G.weather !== 'snow';
    const fix = (a) => Pact45.copy(a).map(l => { if (dry) for (const [from, to] of L.dry) if (typeof l[1] === 'string' && l[1].includes(from)) l[1] = l[1].replace(from, to); return l; });
    Pact45.flag('ask_' + id, true);
    const lines = fix(L.ask);
    lines[lines.length - 1] = [...lines[lines.length - 1], [
      C(L.yesText, () => {
        G.partner = id; c.aff = 100;
        if (G[L.keep]) delete G[L.keep][id];
        for (const k in c.attr) c.attr[k] = Math.min(100, c.attr[k] + 3);
        G.rep += 50;
        return [...fix(L.yes), ['narr', `你與${n}成為了戀人。（${n}全能力 +30、名聲 +50）`]];
      }),
      C(L.noText, () => fix(L.no)),
    ]];
    UI.dialog(Seen197.s(lines, 'pact:' + id), () => { UI.renderTop(); after && after(); });
  },
};

(function () {
  if (typeof Hearts === 'undefined' || typeof HEART_Q === 'undefined') return;

  // ---------- 任務有沒有結果：成為戀人、問過了，或是做完了但這一輪已經不可能成為戀人 ----------
  const over0 = Layers.below('Hearts.over', 'v45pact', Hearts);
  Layers.add('Hearts.over', 'v45pact', function (id) {
    if (!HEART_Q[id] || !PACT[id]) return over0.apply(this, arguments);
    if (!Pact45.canLove(id)) return over0.apply(this, arguments);      // 初次取得的周目沒有這兩個戀愛任務
    return G.partner === id || Pact45.asked(id) || (Pact45.done(id) && Hearts.ready(id) && Pact45.taken(id));
  }, Hearts);

  // ---------- 好感 100：不再擋下來，直接是專屬事件 ----------
  Hearts.gate = function () { return null; };   // 遊戲裡不再問；電腦玩家的測試工具（sim63）還會呼叫
  if (typeof Story !== 'undefined' && Story.heartEvent) {
    const he0 = Layers.below('Story.heartEvent', 'v45pact', Story);
    Layers.add('Story.heartEvent', 'v45pact', function (id) {
      if (HEART_Q[id] && PACT[id] && !Pact45.done(id) && G.partner !== id) return Pact45.event(id);
      return he0.apply(this, arguments);
    }, Story);
  }

  // ---------- 戀人事件：走夜裡聊天的「有話想對你說」 ----------
  if (typeof MateQuest !== 'undefined') {
    const cr0 = Layers.below('MateQuest.confessReady', 'v45pact', MateQuest);
    Layers.add('MateQuest.confessReady', 'v45pact', function (id) { return Pact45.loveReady(id) || cr0.apply(this, arguments); }, MateQuest);
    const cf0 = Layers.below('MateQuest.confess', 'v45pact', MateQuest);
    Layers.add('MateQuest.confess', 'v45pact', function (id, after) { if (Pact45.loveReady(id)) return Pact45.love(id, after); return cf0.apply(this, arguments); }, MateQuest);
    const mk0 = Layers.below('MateQuest.mark', 'v45pact', MateQuest);
    Layers.add('MateQuest.mark', 'v45pact', function (id) {
      const m = mk0.apply(this, arguments);
      if (m != null || !HEART_Q[id] || !PACT[id]) return m;
      // 改版前被擋下來過的存檔：好感 100 的那一晚照樣有專屬事件
      const c = G && G.companions[id];
      if (!c || c.bonds !== 3 || Pact45.done(id) || !State.available(id)) return m;
      const gain = G.chattedToday && G.chattedToday[id] ? 1 : (typeof Aff42 !== 'undefined' ? Aff42.amt(3) : 3);
      return Math.min(100, c.aff + gain) >= 100 ? 'heart' : m;
    }, MateQuest);
  }

  // ---------- 任務說明 ----------
  if (typeof QUEST !== 'undefined') {
    const fix = (qid, id, rel) => {
      const q = QUEST[qid]; if (!q) return;
      q.result = () => G.partner === id ? '戀人' : (Pact45.canLove(id) && Hearts.over(id)) ? rel : Pair184.out(id) ? '沒有留下' : null;   // v200：二選一請走了，這一輪做不了
      const last = q.steps[q.steps.length - 1];
      if (last) {
        last.text = `晚上找${COMPANIONS[id].name}聊聊`;
        last.done = () => G.partner === id || (Pact45.canLove(id) && Hearts.over(id));
        last.hint = `要和${COMPANIONS[id].name}交情夠深`;
      }
    };
    fix('h_yan', 'yan', '師徒');
    fix('h_yao', 'yaoguang', '知己');
    // 劍心魔的等級照實際的寫
    const st = QUEST.h_yan && QUEST.h_yan.steps[2];
    if (st && typeof ENEMIES !== 'undefined' && ENEMIES.yandemon) Object.defineProperty(st, 'hint', { enumerable: true, configurable: true, get() { return `劍無歸要同行。劍心魔 Lv${ENEMIES.yandemon.L}，每回合連擊兩次`; }, set() { } });
  }
})();

;
// ===== [v46bond.js] 跨周目情誼：好感 90、支線算完成 =====
// ============================================================
//  v46 跨周目的情誼
//  ・曾經接受過心意事件（成為戀人、知己、師徒、家人）的夥伴：
//    下一輪加入時好感直接是 90，30／60／90 的羈絆事件不再發生，好感到 100 就是心意事件（v103 以前是 95）
//  ・心意事件開頭多一句話（BOND46_LINES，每個人不一樣）：說一件照理不該知道、卻知道的小事（拾光本來就記得，不加）
//  ・做完過的專屬支線，下一輪算完成，不用再解，也不會再發一次獎勵
//  ・劍無歸「茶約」、瑤光「星願」做完過的，下一輪不用再做，專屬事件隔天就能談成為戀人
//  紀錄跟著通關紀錄走（carry.heart46／mq46／hq46），只增不減
//  （載入順序：… → v46duel → v46bond）
// ============================================================
const BOND46_AFF = 90;
// 2026-12-24：每個人一句自己的，說一件「照理不該知道、卻知道」的小事。只有拾光會數輪迴，所以誰都說不出原因；莫回也不提輪數
const BOND46_LINES = {
  lian: [['lian', '少掌櫃，阿蓮第一次替你煎蛋，鏟子自己就多翻了一面。……你又沒跟阿蓮說過，你愛吃老一點的呀。']],
  qing: [['qing', '{P}，有件事我想不通！你第一次叫我端菜，哪一桌都還沒說，我的腳就先往那邊走了。']],
  mo: [['mo', '掌櫃，有一件事在下算不清楚。頭一天翻開這本帳，還沒見到你的字，在下就知道你的「叁」會少一橫。']],
  miao: [['miao', '吶吶，好奇怪喔。第一次聽到你走路的聲音，我就知道是你耶！可是我那時候還沒看過你呀。']],
  shan: [['shan', '小掌櫃，說來也怪。俺頭一天來，屁股一沾這張凳子，就曉得是俺坐慣的。']],
  jiu: [['jiu', '小掌櫃，有件事奴家想不通。頭一回在這裡喝酒，你還背對著奴家呢，奴家就知道你一回頭，準是先笑。']],
  tie: [['tie', '少掌櫃，跟你說件怪事喔！我第一天來，誰都沒問，就知道小火爐要架在後院的哪個角落，連風往哪邊吹都知道！']],
  xuan: [['xuan', '少掌櫃，有件事貧道不敢寫信告訴師父。貧道頭一次踏進這間客棧，就知道樓上哪扇窗子關不緊。貧道那天又沒有起卦！']],
  jinling: [['jinling', '喂。我第一次煮菜給你吃，就知道你吃到喜歡的，會先不說話。……我、我可沒有在注意你！']],
  shenyan: [['shenyan', '有件事，我查不出原因。第一次見你，我就知道你說謊會摸耳朵。那時候你還沒對我說過謊。']],
  ruyan: [['ruyan', '少掌櫃，我寫書一寫到你開口，筆就不用停。你還沒說過的話，我怎麼早就聽過了？']],
  aishan: [['aishan', '少掌櫃，奇怪得很！我來這裡第一次烤肉，手自己就把你那一串的辣椒抖掉了一半。你又沒跟我說過！']],
  lubu: [['lubu', '少掌櫃，有件事吾想不通！樓梯的第三階缺了一角，沒人告訴過吾，吾頭一天上樓，腳就先抬高了。']],
  xiefu: [['xiefu', '報告。謝夫的紀錄裡有一筆：少掌櫃的菜，鹽要少放半勺。這一筆，沒有日期，也查不到是誰寫的。']],
  baizhi: [['baizhi', '第一次替你把脈，手指還沒搭上去，我就知道你左手的脈會比右手慢一點。……我以前沒替你看過病吧？']],
  moyu: [['moyu', '……你的腳步聲，我第一天就認得。山裡的東西，我要聽過好幾回才會記住。']],
  aniu: [['aniu', '少掌櫃，俺腦袋不好，這件事俺可記得清楚。頭一天來，還沒人告訴俺米缸在哪裡，俺扛著米就走過去了！']],
  sunpo: [['sunpo', '乖孫啊，婆婆跟你說件怪事。你頭一回來陪婆婆喝茶，婆婆問都沒問就給你拿了那只缺角的杯子。你猜怎麼著？你偏偏就愛用那一只。']],
  haire: [['haire', '還沒見過你的時候，我就知道你走路，左腳比右腳重一點。可是水鏡裡，聽不到腳步聲的。']],
  mohui: [['mohui', '我照過的人，隔天就忘了長什麼樣子。你的臉我還沒照過，就已經會畫了。']],
  tiangu: [['tiangu', '少掌櫃，跟你說喔，我第一次替你盛糖水，不知怎的就少放了半勺糖。那時候你都還沒嫌過我的糖水太甜耶！']],
  hailao: [['hailao', '少掌櫃，老子跟你說件邪門的！頭一回爬你這屋頂，摸著黑，老子就知道哪片瓦是鬆的。老子一個跑船的，怎麼會曉得你家的屋頂！']],
  zhongwan: [['zhongwan', '少掌櫃，我第一次在這裡報更，還沒走到你窗子外面，腳步就先放輕了。沒有人跟我說過，你睡得淺。']],
  guqu: [['guqu', '少掌櫃，第一次聽你哼歌，我就知道你下一句要走音。……真的走了。']],
  hongxiao: [['hongxiao', '喂，問你。我頭一次站上那座表演台，就知道左邊那塊板子踩下去會響。我又沒來過，你說奇不奇怪？']],
  xiaoqi: [['xiaoqi', '少掌櫃，你第一次看我拋碗，我就知道拋到第四個你會閉眼睛，還特地拋低了一點。咦，我怎麼會知道？']],
  qiushui: [['qiushui', '……你第一次上我的船，我就把左邊空出來了。沒人告訴我，你坐右邊會暈。']],
  laohuai: [['laohuai', '少掌櫃，老頭子的記性不行嘍。可你頭一回來跟我學種菜，我就曉得你會把豆子埋得太深。你說，我打哪曉得的？']],
  huiming: [['huiming', '施主，貧僧有一件事參不透。頭一次替施主盛粥，勺子還沒放下，貧僧就知道施主會說「再來半碗」。']],
  xueshou: [['xueshou', '有件事本座想不通。第一天進灶房，本座伸手就摸到了鹽罐。……本座以前可沒來過你的灶房。']],
  yan: [['yan', '……有件事我想不通。'], ['yan', '我活了三百年，信得過的人一隻手數得完。你，我頭一天就信了。說不出道理。']],
  yaoguang: [['yaoguang', '{P}，我第一次看到你，心裡就想，啊，找到了。'], ['yaoguang', '明明才剛認識呀。我又沒有在找誰，好奇怪喔。']],
};

const Bond46 = {
  had(id) { return !!(typeof G !== 'undefined' && G && G.heart46 && G.heart46[id]); },
  heartQuestDone(id) { return !!(typeof G !== 'undefined' && G && G.hq46 && G.hq46[id]); },
  // 這一輪心意事件有了結果的人
  nowHeart(g) { const s = new Set(); if (g.partner) s.add(g.partner); for (const id in (g.family || {})) if (g.family[id]) s.add(id); for (const id in (g.confidant || {})) if (g.confidant[id]) s.add(id); s.delete('player'); return [...s]; },
  nowQuest() { return typeof MATE_QUESTS === 'undefined' ? [] : Object.keys(MATE_QUESTS).filter(id => MateQuest.has(id) && MateQuest.done(id)); },
  nowHeartQuest(g) { const f = (g.dungeon && g.dungeon.flags) || {}, out = []; if (f.yanTeaDone || (g.hq46 && g.hq46.yan)) out.push('yan'); if (f.yaoDuel || (g.hq46 && g.hq46.yaoguang)) out.push('yaoguang'); return out; },
  // 夥伴在客棧了：好感補到 90、羈絆事件算看過（每人每輪只做一次）
  sync(g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    if (!g || !g.heart46 || !g.companions) return [];
    g.b46 = g.b46 || {};
    const out = [];
    for (const id in g.heart46) {
      const c = g.companions[id];
      if (!c || id === 'player' || g.b46[id]) continue;
      g.b46[id] = true;
      if ((c.aff || 0) < BOND46_AFF) c.aff = BOND46_AFF;
      if ((c.bonds || 0) < 3) { Bond46.keep(g, id, c.bonds || 0); c.bonds = 3; }
      out.push(id);
    }
    return out;
  },
  // 跳過的羈絆事件：事件教的拿手菜系、菜、道具照樣有（能力、名聲、食材不再給）
  keep(g, id, from) {
    const be = typeof BOND_EVENTS !== 'undefined' && BOND_EVENTS[id], c = g.companions[id];
    if (!be) return;
    for (let i = from; i < 3 && i < be.length; i++) {
      const rw = be[i].reward || {};
      if (rw.spec) { c.specExtra = c.specExtra || []; if (!c.specExtra.includes(rw.spec)) c.specExtra.push(rw.spec); }
      try { if (typeof G !== 'undefined' && g === G) { if (rw.recipe && RECIPE[rw.recipe]) State.learn(rw.recipe); if (rw.tool && TOOLS[rw.tool] && !(G.tools || []).includes(rw.tool)) State.gainTool(rw.tool); } } catch (e) { Dbg.err(e); }
    }
  },
  // 專屬支線：上一輪做完的直接算完成
  syncQuests(g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    if (!g || !g.mq46 || typeof MATE_QUESTS === 'undefined') return;
    g.mq = g.mq || {};
    // v176：支線後來才加長的人（拾光）：以前的周目只做完舊的那幾步，就從加長的地方接著做（q.carry46 回傳算到第幾步，寫在 story-11 的 v176shiguang）
    for (const id in g.mq46) { const q = MATE_QUESTS[id]; if (!q || !q.steps) continue; const n = Math.min(q.steps.length, q.carry46 ? q.carry46(g) : q.steps.length); if ((g.mq[id] || 0) < n) g.mq[id] = n; }
  },
  lines(id) {
    if (id === 'shiguang') return [];
    const fam = typeof ROMANCE !== 'undefined' && ROMANCE[id] && ROMANCE[id].family;   // 家人、師徒這一類，說法不帶曖昧
    return (BOND46_LINES[id] || [[id, '有一件事我一直想不通。'], [id, fam ? '明明才認識沒多久，怎麼覺得已經認識你好些年了。我也說不上來，看到你就想多說兩句話。' : '明明才認識沒多久，怎麼覺得已經認識你好些年了。我也說不上來，你一走近我就想笑。']]).map(l => [...l]);
  },
};

(function () {
  if (typeof Cycle === 'undefined') return;
  if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'bonds'); if (it) it.desc = '上一輪加入過的夥伴，重新加入時好感 +15；接受過心意事件的夥伴好感從 90 開始，做完的專屬支線不用再解；打倒過頭目的傳說祕境免名聲門檻，地圖一定找得到'; }
  // ---------- 通關時記下來 ----------
  Cycle.onRecord(function (r) {
    const uni = (a, b) => [...new Set([...(a || []), ...(b || [])])];
    let h = [], q = [], hq = [];
    try { h = uni(Object.keys(G.heart46 || {}), Bond46.nowHeart(G)); q = uni(Object.keys(G.mq46 || {}), Bond46.nowQuest()); hq = uni(Object.keys(G.hq46 || {}), Bond46.nowHeartQuest(G)); } catch (e) { Dbg.err(e); }
    r.carry.heart46 = h; r.carry.mq46 = q; r.carry.hq46 = hq;
  }, 'v46bond.js');
  // ---------- 新的一輪 ----------
  Cycle.onApply(function (g, rec) { const C = (rec && rec.carry) || {};
    if (g) {
      const obj = (a) => Object.fromEntries((a || []).map(id => [id, true]));
      g.heart46 = obj(C.heart46); g.mq46 = obj(C.mq46); g.hq46 = obj(C.hq46); g.b46 = {};
      Bond46.syncQuests(g); Bond46.sync(g);
    }
  }, 'v46bond.js');
})();

(function () {
  const install = () => {
  if (typeof State === 'undefined') return;
  // ---------- 加入的時候 ----------
  const tell = (ids) => { for (const id of ids) { const t = `${State.name(id)}第一眼看到你，就覺得很親近。（好感 ${BOND46_AFF}）`; try { if (typeof UI !== 'undefined' && UI.toast) UI.toast(t, 'good'); } catch (e) { Dbg.err(e); } } };
  const add0 = Layers.below('State.addCompanion', 'v46bond', State);
  Layers.add('State.addCompanion', 'v46bond', function (g, id) { const r = add0.apply(this, arguments); try { const n = Bond46.sync(g); if (g === G) tell(n); } catch (e) { Dbg.err(e); } return r; }, State);
  if (typeof Legends !== 'undefined' && Legends.talk) { const t0 = Layers.below('Legends.talk', 'v46bond', Legends); Layers.add('Legends.talk', 'v46bond', function (id) { const had = !!(G && G.companions[id]); const r = t0.apply(this, arguments); try { const n = Bond46.sync(G), c = G.companions[id]; if (!had && c && Bond46.had(id)) { if ((c.aff || 0) < BOND46_AFF) c.aff = BOND46_AFF; if (!n.includes(id)) n.push(id); } tell([...new Set(n)]); } catch (e) { Dbg.err(e); } return r; }, Legends); }
  if (typeof Game !== 'undefined' && Game.beginDay) { const b0 = Layers.below('Game.beginDay', 'v46bond', Game); Layers.add('Game.beginDay', 'v46bond', function () { try { Bond46.syncQuests(G); tell(Bond46.sync(G)); } catch (e) { Dbg.err(e); } return b0.apply(this, arguments); }, Game); }
  if (typeof UI !== 'undefined' && UI.renderNight) { const n0 = Layers.below('UI.renderNight', 'v46bond', UI); Layers.add('UI.renderNight', 'v46bond', function () { try { Bond46.sync(G); } catch (e) { Dbg.err(e); } return n0.apply(this, arguments); }, UI); }

  // ---------- 心意事件：開頭多兩句 ----------
  if (typeof Story !== 'undefined' && Story.heartEvent) {
    const he0 = Layers.below('Story.heartEvent', 'v46bond', Story);
    Layers.add('Story.heartEvent', 'v46bond', function (id) {
      const hv = he0.apply(this, arguments);
      if (!hv || !hv.lines || !Bond46.had(id) || (G.b46said && G.b46said[id])) return hv;
      const pre = Bond46.lines(id);
      if (!pre.length) return hv;
      G.b46said = G.b46said || {}; G.b46said[id] = true;
      return Object.assign({}, hv, { lines: [...pre, ...hv.lines] });
    }, Story);
  }

  // ---------- 茶約、星願：做完過的不用再做 ----------
  if (typeof Hearts !== 'undefined') {
    const rd0 = Layers.below('Hearts.ready', 'v46bond', Hearts);
    Layers.add('Hearts.ready', 'v46bond', function (id) { return Bond46.heartQuestDone(id) || rd0.apply(this, arguments); }, Hearts);
    const on0 = Layers.below('Hearts.on', 'v46bond', Hearts);
    Layers.add('Hearts.on', 'v46bond', function (id) { return !Bond46.heartQuestDone(id) && on0.apply(this, arguments); }, Hearts);
    if (typeof STORY_DAYS !== 'undefined') for (const [eid, id] of [['h_yan_start', 'yan'], ['h_yao_start', 'yaoguang'], ['h_yan_tea', 'yan']]) {
      const ev = STORY_DAYS.find(e => e.id === eid); if (!ev) continue;
      const c0 = ev.cond; ev.cond = function () { return !Bond46.heartQuestDone(id) && c0.apply(this, arguments); };
    }
    if (typeof QUESTS !== 'undefined') for (const q of QUESTS) {
      const id = q.id === 'h_yan' ? 'yan' : q.id === 'h_yao' ? 'yaoguang' : null;
      if (!id || !q.result) continue;
      const r0 = q.result;
      q.result = function () { const r = r0.apply(this, arguments); return r || (Bond46.heartQuestDone(id) ? '上一輪已經完成' : r); };
    }
  }
  };
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(install, 90));
  else install();
})();

;
// ===== [v52traveldata.js] 每層初次同行與組合對話資料 =====
// ============================================================
//  v52traveldata：同行對話的台詞（作者在劇情修改台的定稿）
//  由 docs/story-tool/build/gen52_travel.js 從 docs/story-tool/story.json 產生，不要手改；改稿後重跑那支程式
//  說話人：夥伴代號、player（少掌櫃）、narr（旁白）、mate（同行夥伴，隊伍裡第一位夥伴）
//  （載入順序：… → v51icons → v52traveldata → v52travel）
// ============================================================
const V52_TRAVEL = {
  // 地區 → 作者稿裡每一層的地圖名（樓層序號從 1 起；deep＝三周目最深處那一層）
  areas: {
    market: {"name":"桃溪村內","floors":{"gate":"桃溪村口","1":"桃溪夜市","dock":"桃溪碼頭"}},   // v141：村口、碼頭是後來加的（Travel52.floorKey）
    river: {"name":"桃溪河畔","floors":{"1":"桃溪河畔"}},
    quarry: {"name":"後山礦坑","floors":{"1":"後山石場","2":"廢棄礦坑","3":"地底暗河","4":"水晶石窟","5":"熔岩深淵","deep":"熔爐之心"}},
    tomb: {"name":"荒山古墓","floors":{"1":"墓園入口","2":"陰森幽林","3":"墓園深處","4":"亂葬崗","5":"將軍陵墓","6":"將軍墳堂","deep":"渡船泊處"}},
    fox: {"name":"狐仙古林","floors":{"1":"林間小徑","2":"迷霧竹林","3":"狐火溪谷","4":"月下狐冢","5":"青丘祭壇","deep":"玄霜雪庭"}},
    mech: {"name":"偃師地宮","floors":{"1":"機關迴廊","2":"齒輪大殿","3":"千機水閘","4":"偃師工坊","deep":"天樞中樞"}},
    sword: {"name":"孤峰劍冢","floors":{"1":"劍冢山道","2":"萬劍坑","3":"洗劍池","4":"劍心崖","deep":"斷劍之底"}},
    star: {"name":"摘星台","floors":{"1":"觀星古道","2":"星墜湖","3":"天河棧道","4":"摘星台","deep":"斷岸盡頭"}},
    hulao: {"name":"虎牢古關","floors":{"1":"古關殘道","2":"烽火台","3":"甕城","4":"白門樓","deep":"中軍帳"}},
    xia: {"name":"流霞仙島","floors":{"1":"霞光沙洲","2":"蟠桃仙林","3":"飛霞瀑","4":"雲頂瑤池","deep":"瑤闕正殿"}},
    guixu: {"name":"歸墟海眼","floors":{"1":"沉船墳場","2":"逆流水宮","3":"鯨骨迴廊","4":"海眼燈塔","deep":"眼底深淵"}},
    jing: {"name":"鏡淵","floors":{"1":"碎鏡長廊","2":"倒影城","3":"回影戲台","4":"千悔之間","deep":"無影之地"}},
    yunque: {"name":"雲海天闕","floors":{"1":"雲階千級","2":"九霄雷閣","3":"漏刻長廊","4":"望更樓"}},
    jie: {"name":"碎裂迴廊","floors":{"1":"重疊的早晨","2":"不散的宴席","3":"無字的書庫","4":"沒有人的客棧","5":"沙漏之心"}},
  },
  // 每張圖的初次對話：夥伴 → 地區 → 樓層序號 → 句子
  first: {
    lian: {
      market: {
        "gate": [["lian","少掌櫃你看，茶棚的婆婆還沒收攤耶。這麼晚了，一個人守著一壺熱水。"],["lian","夜裡風好涼喔。我們過去買碗茶好不好？坐一下下就好。"],["player","走，我也想喝碗熱的。"]],   // v159：村口第一次同行
        "dock": [["lian","少掌櫃你聞，那艘貨船運的是新米！米糠香香的。"],["player","灶房的米缸還有半缸呢。"],["lian","新米煮粥不一樣嘛。一小袋就好，真的，就一小袋。明天早上煮給大家吃。"]],   // v159：碼頭第一次同行
        "1": [["lian","夜市的糖葫蘆好脆喔。糖衣要熬到能拉絲才會這樣。阿蓮回去也試試看，熬焦了不准笑喔。"],["lian","少掌櫃，那邊的烤串用什麼香料呀？阿蓮去聞一下，就一下。"],["player","聞可以。別又在人家攤子前面一站半個時辰，記個沒完。"]],
      },
      river: {
        "1": [["lian","小時候，爹常帶阿蓮去河邊挑魚。爹說先看眼睛，亮的才新鮮。"],["lian","晚上的溪蝦比較肥喔。少掌櫃，撈幾隻回去嘛，明天做蝦餅給你吃。"]],
      },
      quarry: {
        "1": [["lian","這塊石頭又冷又沉，搬回去壓醃菜缸剛剛好。"],["player","妳是來挖礦的，還是來挑醃菜石的？"],["lian","都、都要嘛。礦要挖，醃菜石也要挑呀。"]],
        "2": [["lian","礦車上有個飯盒，空的。還好，走的那天是吃飽的。"]],
        "3": [["lian","少掌櫃，好涼喔。豆腐放在這裡，夏天也不會壞掉吧。"],["player","那每天拿塊豆腐，得走上一個時辰。"],["lian","……那還是放在後院的井裡好了。"]],
        "4": [["lian","這些水晶亮晶晶的，好像冰糖呀。少掌櫃放心，阿蓮不會去舔的，真的。"]],
        "5": [["lian","好、好熱呀。鞋底都燙燙的，鍋子一放上去，菜馬上就焦了。"],["lian","少掌櫃，我們不要往裡面走太深，好不好？"]],
        "deep": [["lian","這麼大一口灶，都沒有人來顧呀。"],["lian","灶顧久了就看得出來，火現在是餓著還是飽著。……少掌櫃，這裡的火是餓的。"]],
      },
      tomb: {
        "1": [["lian","少、少掌櫃，袖子借阿蓮抓一下好不好？阿蓮是怕你走丟喔。"],["player","好，抓緊一點，我也怕我走丟。"]],
        "2": [["lian","少掌櫃……後面有東西在看我們。阿蓮不回頭，你也不要回頭喔。"]],
        "3": [["lian","這麼大一座墳，供桌是空的。下次來，阿蓮帶幾個饅頭放著吧。"]],
        "4": [["lian","烏鴉好吵喔。埋在這裡的人連塊碑都沒有，也沒人給他們送飯吧。"],["lian","以前要是有人迷路困在這裡，連口熱水都喝不上呀……不想了不想了。回去阿蓮多蒸一籠饅頭，給大家壓壓驚。"]],
        "5": [["lian","石、石人的眼睛在動！少掌櫃，袖子再借阿蓮一下。"],["player","再扯，這隻袖子就是妳的了。"]],
        "6": [["lian","火是綠的耶。這種火煮出來的東西，阿蓮不敢吃。"],["lian","那口棺材好大。阿蓮聽說，裡面的將軍到現在都還沒睡著……"]],
        "deep": [["lian","少掌櫃，船上有一只空碗，擺得端端正正的。"],["player","別去拿，那不是我們的。"],["lian","沒有要拿啦。阿蓮在想，撐這艘船的人，今天吃飯了沒有呀。"]],
      },
      fox: {
        "1": [["lian","林子裡好香呀，是哪一種花草呢？阿蓮好想摘一點回去入菜。"],["player","說不定是狐仙種的喔。"],["lian","那、那阿蓮先問一聲。狐仙狐仙，阿蓮可以摘一朵嗎？"]],
        "2": [["lian","霧好濃喔。剛剛阿蓮要挖的那支筍，不見了。"],["player","路都快不見了，妳還在找筍啊。"]],
        "3": [["lian","這溪水好清好冰，拿來發豆芽，一定又白又胖。"],["player","這麼漂亮的地方，妳就看到豆芽？"],["lian","漂、漂亮也有看到啦。豆芽也很好吃嘛。"]],
        "4": [["lian","好多小小的墳呀。每一座前面都放著花，有人記得這些狐狸呢。"]],
        "5": [["lian","樹上綁了好多紅繩喔。這麼多人來許願呀。"],["lian","阿蓮也想綁一條。許什麼願……不、不能告訴少掌櫃。"]],
        "deep": [["lian","雪下得好大，睫毛上都是。"],["lian","少掌櫃，阿蓮的手好冰，指頭都不會彎了。回去煮一鍋熱湯，大家都要喝喔。"]],
      },
      mech: {
        "1": [["lian","牆縫裡彈出來的銅刃，比阿蓮切菜還快。少掌櫃，手不要亂伸喔。"],["lian","呀！地板陷下去了！少掌櫃，是阿蓮太重了嗎？"],["player","每一塊都會陷，我踩也陷，不關妳的事。"]],
        "2": [["lian","好大的齒輪呀。轉得這麼慢，跟磨豆漿一樣。"],["lian","兩邊的銅人站得好整齊，阿蓮不敢從中間走……"]],
        "3": [["lian","少掌櫃你看，水裡面有小魚耶！牠們會不會被水車捲進去呀？"],["player","應該會從旁邊繞過去吧。"],["lian","啊，真的繞過去了。還好還好。"]],
        "4": [["lian","爐火還旺著，人呢？哪有人出門不封爐子的呀。"],["lian","桌上那個只做了一半。做它的人，還會回來把它做完嗎？"]],
        "deep": [["lian","兩邊都站滿了，就中間那個位子空著。少掌櫃，他們在等誰呀？"]],
      },
      sword: {
        "1": [["lian","這麼多劍，一把一把插著。阿蓮還是覺得菜刀最好用。"],["lian","都生鏽了。刀也會的，放著不磨就變成這樣。"],["lian","……阿蓮自己的那把刀，收起來以後，也沒再拿出來過。"]],
        "2": [["lian","坑底下有聲音，是劍在叫嗎？少掌櫃，你站進來一點啦。"]],
        "3": [["lian","這池水好冰喔！少掌櫃，你的手借阿蓮捂一下。"],["player","妳不是才剛把手伸進去？"],["lian","就是因為伸進去了才冰嘛！"]],
        "4": [["lian","好高的劍，比阿蓮還高。呀！風好大，少、少掌櫃，阿蓮站不穩了！"],["player","手給我，抓緊。別看崖下面。"]],
        "deep": [["lian","少掌櫃，這裡的劍都好尖，袖子捲起來，會勾破的。"],["player","勾破了再補就好。"],["lian","補的人每次都是阿蓮耶。"]],
      },
      star: {
        "1": [["lian","離天好近喔。爹說過，御膳房的燈一整夜都不熄，遠遠看過去就是這樣一片。"],["player","整夜不熄？御膳房點著燈做什麼？"],["lian","爹說，怕皇上半夜肚子餓。皇上也跟少掌櫃一樣，會半夜找東西吃呀。"]],
        "2": [["lian","少掌櫃你看，湖裡有兩個月亮耶！天上一個、水裡一個！"],["player","那妳要哪一個？"],["lian","水裡那一個，離得比較近嘛。"]],
        "3": [["lian","腳、腳下面是銀河！少掌櫃，阿蓮可以閉著眼睛走嗎？"],["player","閉吧。手給我，我牽妳過去。"]],
        "4": [["lian","好高喔。少掌櫃，我們客棧在哪一邊呀？"],["player","那邊吧，有一點點亮的那裡。"],["lian","灶火有沒有封好呀？少掌櫃，我們早點回去好不好？"]],
        "deep": [["lian","石頭都燒黑了，還有好多抓痕。是什麼東西這麼生氣呀？"],["player","可能不是生氣，是急了。"],["lian","那牠是不是也想回家？"]],
      },
      hulao: {
        "1": [["lian","風裡有鐵鏽的味道。回去阿蓮熬一鍋薑湯，每個人都要喝喔。"],["player","多放一點薑嗎？"],["lian","多放一點。……也替站在這裡的人倒一碗吧，風這麼大。"]],
        "2": [["lian","火燒得好旺喔。少掌櫃，上面可以放一口鍋子嗎？"],["player","守烽火台的人不罵妳才怪。"],["lian","煮好了先盛一碗給他，他就不罵了嘛。"]],
        "3": [["lian","四面都是牆，好像掉進大鍋裡。少、少掌櫃，牆上的弩對著我們！"],["player","別抬頭。跟著我，貼著牆邊走。"]],
        "4": [["lian","他一個人在樓上練了這麼久，都沒有人喊他開飯嗎？"]],
        "deep": [["lian","桌上沒有令箭，帳裡也沒有糧食。打仗的人連飯都沒得吃呀。"],["lian","咦，阿蓮是不是替這裡的人擔心過一次了？好奇怪喔。"]],
      },
      xia: {
        "1": [["lian","蝦、蝦子好大喔！少掌櫃你看，阿蓮的手在抖。這種食材連御膳房都沒見過！"],["lian","連浪花都是桃紅色的！少掌櫃，這裡的海水會不會是甜的？"],["player","甜不甜都不准喝。"]],
        "2": [["lian","蟠桃比拳頭還大！做蜜餞太可惜了，這個要整顆蒸。"],["lian","少掌櫃，阿蓮可以摘嗎？三顆就好……還是五顆好了。"]],
        "3": [["lian","哇，頭髮都濕了。石階好滑，少掌櫃走慢一點喔。"]],
        "4": [["lian","會發光的仙芝……爺爺的食譜裡提過一次，阿蓮以為是寫著玩的。"],["player","採一點回去？"],["lian","一朵就好。……爺爺寫的是真的耶。"]],
        "deep": [["lian","這麼大一座殿，地上一點灰都沒有耶。"],["player","有人來掃過？"],["lian","沒有腳印呀。會不會是霞光把灰都曬跑了？好好喔，阿蓮每天都要掃兩次。"]],
      },
      guixu: {
        "1": [["lian","船艙裡的灶上，鍋子都還在。人都不在了。"],["player","幫他們把鍋子收一收？"],["lian","嗯。鍋子倒過來放，才不會積水。"]],
        "2": [["lian","宮、宮殿倒掛在頭上耶。少掌櫃，阿蓮有點頭暈。"],["player","看自己的腳，上面不要看。"]],
        "3": [["lian","這麼大的魚骨頭呀。熬湯的話要多大的鍋子？"],["player","妳又在算鍋子了。"],["lian","……對不起，阿蓮不該對著人家的骨頭想這個。"]],
        "4": [["lian","燈塔就這一座，孤零零的。守燈的人只有一個的話，三餐要怎麼辦呀？"],["player","等一下做一點給守燈的人吃吧。"],["lian","嗯！等、等一下，少掌櫃，下面有東西在動。"]],
        "deep": [["lian","好黑喔。阿蓮連自己的手都看不到。"],["lian","少、少掌櫃，你還在旁邊吧？"],["player","在，就在妳旁邊。手給我。"]],
      },
      jing: {
        "1": [["lian","鏡子裡好多個阿蓮……有一個還很小，站在後門外面。"],["player","別看了，走快一點。"],["lian","……等一下。阿蓮跟她說一句話。「進去吧，沒有人會趕妳的。」"]],
        "2": [["player","那間客棧，跟我們家的一模一樣。"],["lian","廚房也在耶。鍋子倒著，湯都沒有灑出來。可是少掌櫃，那個鍋子阿蓮上個月就換掉了。"]],
        "3": [["lian","台上的人一直在說同一句話……爹，阿蓮那時候也有話沒說完。"],["lian","你叫阿蓮不要回頭，阿蓮就真的沒有回頭。"],["lian","……少掌櫃，走吧。"]],
        "4": [["lian","少掌櫃，我們把耳朵摀起來好不好？"],["player","裡面在說什麼？"],["lian","「如果那時候」，「如果那時候」。阿蓮不要聽了，我們來想今天晚上要吃什麼。"]],
        "deep": [["lian","這裡到處都好白，好像掉進麵粉袋裡面了。"],["lian","高湯的味道阿蓮還記得。記得味道就不會走丟了。"],["player","那妳多想幾道，順便幫我也記著。"]],
      },
      yunque: {
        "1": [["lian","這裡的雲好白，像剛蒸好的饅頭。……阿蓮不是餓了，真的。"],["player","被妳一說，我倒餓了。"],["lian","那回去以後，阿蓮蒸一籠……蒸兩籠好了。"]],
        "2": [["lian","柱、柱子上纏著閃電！少掌櫃，不要碰喔。"],["lian","桌上的棋還沒下完呢。下棋的人是不是趕著去吃飯了呀？"]],
        "3": [["lian","滴答，滴答。湯快收乾的時候就是這個聲音。"],["lian","少掌櫃，阿蓮老想伸手去關火，這裡又沒有灶。"]],
        "4": [["lian","整棟樓連一張椅子都沒有呀。"],["lian","少掌櫃，這裡好安靜喔。阿蓮想回去煮一鍋清湯麵了。"]],
      },
      jie: {
        "1": [["lian","這鍋高湯的味道，阿蓮熬過……可是阿蓮今天還沒進廚房呀。"],["lian","每一扇門後面都是客棧開張那天的早上。阿蓮開一扇，裡面的阿蓮在生火。再開一扇，還在生火。"]],
        "2": [["lian","菜都還冒著煙，沒有人動筷子。……快吃呀。阿蓮做的菜，不是要這樣放著的。"],["player","出去以後妳再煮一桌，盯著大家吃完。"],["lian","嗯，阿蓮會煮的。"]],
        "3": [["lian","書背上都沒有字。家裡那本食譜，燒掉的那一半，也是這樣空空的。"],["player","要不要翻翻看？"],["lian","……好，翻這一本。是阿蓮的字耶，上面寫「少掌櫃說太鹹了」。"]],
        "4": [["player","櫃檯上的帳本，停在我接手的那一頁。"],["lian","……廚房裡也沒有火。"],["lian","少掌櫃，阿蓮不喜歡這裡。我們的雲來客棧，廚房裡不會沒有火的。"]],
        "5": [["lian","……少掌櫃，這個流完以後，阿蓮還能替你煮飯嗎？"],["player","能，怎麼不能。妳煮的飯我還沒吃夠呢。"]],
      },
    },
    qing: {
      market: {
        "gate": [["qing","我下山那天，走的就是這條驛道！那時候我還想，第一天就要抓個大壞蛋給大家看。"],["player","結果{你}第一天就打破了雲伯的花瓶。"],["qing","那、那是花瓶自己擺得太靠邊！後來我跑堂可認真了，你說是不是！"]],   // v159：村口第一次同行
        "dock": [["qing","{P}，這些船靠得好密！我用輕功從這艘踩到那艘，棧道都不用走！"],["player","{你}踩上去船一晃，人家的魚簍就翻了。"],["qing","師父說輕功練到家，踩上去船都不晃！好啦，我還沒練到家，今天走棧道就是了。"]],   // v159：碼頭第一次同行
        "1": [["qing","烤串！糖人！{P}，我、我就看看，沒有要吃！……好啦，吃一串。"],["player","只是看看？那{妳|你}手上這三串是誰的？"],["qing","那三串是剛剛買的！剛剛的不算！"]],
      },
      river: {
        "1": [["qing","河裡有東西在動！……好啦，是魚。我拔劍比腦子快嘛。"],["qing","{P}，我們來比誰撈得多！輸的人明天要負責洗碗！"]],
      },
      quarry: {
        "1": [["qing","這種地方最適合練輕功了！看我一口氣跳過那堆石料！"],["player","跳可以，別把好的石料踢下山去。"]],
        "2": [["qing","礦車還能動耶！{P}，你坐上去，我推你到底！"],["qing","上面那根木樑看起來快垮了。好啦，用走的，用走的。"]],
        "3": [["qing","蘑菇把我的劍照得藍藍的，好帥！{P}，你快看！"],["player","{妳|你}的臉也是藍的。"],["qing","那、那我們走快一點，去亮一點的地方！"]],
        "4": [["qing","好亮！我的劍照在水晶上，一下子變成幾十把了！"],["player","幾十把裡頭，只有一把是真的。"],["qing","一把真的就夠用了！"]],
        "5": [["qing","熱死了！我、我才沒有腿軟，是地在燙腳！"],["qing","那些黑色的尖塔好像牙齒，我們是不是走進誰的嘴巴裡了？"]],
        "deep": [["qing","這裡好安靜，連我都不敢大聲說話了。"],["player","{妳|你}也有這一天啊。"],["qing","我這是在聽動靜！{P}，你走前面一點點好不好？"]],
      },
      tomb: {
        "1": [["qing","我、我才不怕！劍修怎麼會怕鬼！……{P}你走前面。"],["player","那{妳|你}的劍怎麼已經拔出來了？"],["qing","我、我這是在當護衛！護衛的劍本來就要先拔出來！"]],
        "2": [["qing","這些樹枝好像爪子，哇！誰抓我的頭髮！"],["player","樹枝勾住了。別動，我替{妳|你}解開。"],["qing","……這件事不准跟別人說。"]],
        "3": [["qing","鬼火飄過來了！我、我沒有躲，我是在觀察牠的路數！"]],
        "4": [["qing","這些土丘連個名字都沒有……是誰家的孩子，也沒人知道了。"],["qing","……沒事！烏鴉太吵了，我們走快一點！"]],
        "5": [["qing","石人石馬排得好整齊！比我們早課的隊伍整齊多了！"],["qing","{P}，最後面那一匹馬，剛才頭是不是朝另外一邊的？"]],
        "6": [["qing","寶箱！好多寶箱！……中間那口棺材可以當作沒看到嗎？"],["player","裡面那位，聽說不太喜歡別人碰他的東西。"]],
        "deep": [["qing","師父說過，用劍的人走到最後，也要搭一趟船。他說的就是這種船啊。"],["qing","{P}，哪天要是真的有人來接我，我先問他，那邊有沒有麻辣豆腐。沒有？那我不上船！"]],
      },
      fox: {
        "1": [["qing","師父說過狐仙林裡的路會自己變。跟緊我，別走散了！"],["player","那{妳|你}認得路嗎？"],["qing","我、我是跟著燈籠走的！不行嗎？"]],
        "2": [["qing","往右！不對，往左！{P}，你怎麼都不攔著我？"],["player","{妳|你}自己說的，跟緊{妳|你}就不會走散。"],["qing","好啦好啦，我認不得路，換你帶！"]],
        "3": [["qing","藍色的火！不燙耶！{P}你看，我可以把它放在劍尖上！"]],
        "4": [["qing","月亮大成這樣……這些石狐像都對著月亮，我講話小聲一點好了。"]],
        "5": [["qing","這麼多紅繩，這麼多燈籠，大家是在拜誰啊？"],["qing","師兄說過，祭壇上的東西千萬別亂摸。我這次真的不會摸！"]],
        "deep": [["qing","雪下得這麼密，我的劍都結霜了！"],["player","{妳|你}的鼻子也凍紅了。"],["qing","那、那是冷的！劍修的鼻子也會冷啊！"]],
      },
      mech: {
        "1": [["qing","地板會陷下去！哼，才半寸嘛，嚇不到我！"],["qing","{P}，我要是踩得夠輕，它是不是就不會響？"],["player","從剛剛走到現在，{妳|你}踩響十幾聲了。"]],
        "2": [["qing","這些銅人的招式好死板！就是太硬了，砍上去麻的是我的手。"],["qing","齒輪轉得好慢，看久了我都想睡了！"]],
        "3": [["qing","三丈高的水車！在上面跑一圈一定很練腿力！"],["player","掉進水裡我可不下去撈{妳|你}。"]],
        "4": [["qing","小鎚子才我巴掌大，他一個人在這裡敲了多久啊？比我練劍還坐得住！"],["player","那{妳|你}還不跟人家學學？"],["qing","我有在學啊！我今天只拔了兩次劍！"]],
        "deep": [["qing","這麼多齒輪一起轉，我的劍都跟著在抖！"],["player","是{妳|你}的手在抖吧？"],["qing","才沒有！{P}，你把手借我扶一下，我證明給你看！"]],
      },
      sword: {
        "1": [["qing","這裡的劍每一柄都在哭。青嵐劍派的前輩，說不定也有人埋在這裡。"],["player","那打聲招呼吧。"],["qing","晚、晚輩蘇嵐路過這裡，打擾各位前輩了。"]],
        "2": [["qing","坑底有劍在叫！我的劍也跟著響，壓都壓不住！"]],
        "3": [["qing","他們埋劍之前，會先在這裡洗劍。師父說過，劍修要做的最後一件事，就是把自己的劍洗乾淨。"],["player","{妳|你}的劍還早呢，不准洗。"],["qing","我、我只是把手伸進去試試看水溫！好冰！"]],
        "4": [["qing","這把劍比人還高！誰揮得動啊！"],["qing","在這裡我不太敢拔劍。才不是怕！是有人在看，看我夠不夠格。"]],
        "deep": [["qing","嗡嗡嗡的，吵死了，我的劍還跟著起鬨！叫它安靜它都不聽！"],["player","它平常聽{妳|你}的？"],["qing","……有、有時候會！"]],
      },
      star: {
        "1": [["qing","站這麼高，一劍就能劈到天上去！讓開讓開，我試試！"],["qing","台階這麼長！{P}，我先跑上去，在上面等你！"],["player","跑那麼快，等一下到了上面就沒力氣了！"],["qing","才不會！……呼、呼，這台階怎麼還沒有完啊！"]],
        "2": [["qing","流星砸出這麼大的坑！我要練到什麼時候，一劍才有這個威力？"]],
        "3": [["qing","腳下面是銀河！我、我沒有抓著牆，是牆自己靠過來！"],["player","手指都抓白了。"],["qing","牆、牆靠得太用力了嘛！"]],
        "4": [["qing","銀河從頭頂流過去了……我第一次不想講話。"],["player","難得{妳|你}這麼安靜。"],["qing","……你不要講話，我還在看。"]],
        "deep": [["qing","走了這麼久，前面居然沒有路了！"],["player","站進來一點，邊上的石頭是鬆的。"],["qing","知道了。{P}，你也是，不准站得比我外面！"]],
      },
      hulao: {
        "1": [["qing","這裡是一千年前的戰場。劍意還這麼重，我的劍在鞘裡抖個不停。"],["qing","戰旗都破成這樣了，還插著沒倒。{P}，腳抬高一點，別踩到它們。"]],
        "2": [["qing","這裡看得好遠！{P}，你看，對面那座山頂也有一座烽火台！"],["player","那一座已經沒有火了。"],["qing","……那守在這邊的人，每天都在等那一座亮起來吧。"]],
        "3": [["player","不太對勁。這裡前後都只有一道門。"],["qing","對吧！我也這樣覺得！那、那要是門關起來怎麼辦？"],["player","那就靠{妳|你}了。"],["qing","包在我身上！……你走快一點好不好！"]],
        "4": [["qing","樓上有人在舞戟！我完全看不出破綻！"],["qing","{P}，我手心都是汗。不是怕喔，我想上去跟他比一場！"],["player","{妳|你}剛剛才說看不出破綻。"],["qing","就是看不出來，才要跟他比啊！"]],
        "deep": [["qing","青嵐山的書上寫，大將軍的帳子裡要有虎皮椅。結果只有一張空桌子。"],["player","也沒有虎皮。"],["qing","一定是太冷了，拿去給大家蓋了。……這個將軍人還不錯嘛。"]],
      },
      xia: {
        "1": [["player","這裡的天怎麼還沒有黑？"],["qing","不黑才好！不黑就可以一直玩！"],["qing","浪是桃紅色的！我要脫鞋下去踩！"]],
        "2": [["qing","{P}，這顆給你！這顆也給你！還有這顆！"],["player","等一下，{妳|你}懷裡那三顆呢？"],["qing","那、那三顆是要帶回去給師兄的！真的！……好啦，有兩顆是我的。"]],
        "3": [["qing","瀑布從雲上掉下來！在下面練劍一定很帥！"],["qing","好啦，石階很滑，我先好好走路。"]],
        "4": [["qing","池水一點波紋都沒有耶。{P}，別靠那麼近。"],["player","{妳|你}剛剛不是還說要洗臉？"],["qing","……我現在覺得，我的臉滿乾淨的。"]],
        "deep": [["qing","有人在嗎——！"],["player","小聲一點，回音好大。"],["qing","我就是想聽回音嘛！你也喊一次看看！"]],
      },
      guixu: {
        "1": [["qing","那艘船艙的燈還亮著！有人嗎！"],["qing","……沒人理我。我、我隨口問問而已。"]],
        "2": [["qing","宮殿掛在頭頂上！那我現在算站著還是倒著？"],["player","{妳|你}先把劍收好，別讓它掉上去。"]],
        "3": [["qing","我量過了，我們山門的高度，才到這根骨頭的一半！"],["player","{妳|你}拿什麼量的？"],["qing","拿我自己！我跳了一下，還差好多！"]],
        "4": [["qing","四面都是水，就一個人待在這裡？換我早就悶死了！"],["qing","漩渦底下有東西在翻身。牠翻一下，整片海都在晃！"]],
        "deep": [["qing","水都不動了。好安靜，我聽得見自己的心跳。"],["player","那現在跳得快不快？"],["qing","……快。你靠我近一點，我比較好護著你。才、才不是因為我怕！"]],
      },
      jing: {
        "1": [["qing","每一面鏡子裡，都是我在比武台上輸掉的那一招。連背後的角度都有！我自己都沒看過！"],["player","那不是剛好？學起來。"],["qing","對耶！你等我一下！"]],
        "2": [["qing","裡面有沒有一個倒著跑堂的我？"],["player","有的話，大概也在摔盤子。"],["qing","倒著摔，盤子會往天花板飛嗎？我好想看喔！"]],
        "3": [["qing","我也有一句話，那天在比武台上沒有說。"],["player","現在要說嗎？"],["qing","……還沒想好。想好了再告訴你。"]],
        "4": [["qing","我不要聽了！輸了就是輸了，我才沒有一直想！"],["player","我又沒有問。"],["qing","……好啦，有想過。只有晚上會想。"]],
        "deep": [["qing","這裡什麼都沒有！那在這裡練劍，就什麼都打不破了！"],["player","{妳|你}是認真的嗎？"],["qing","認真的！我從第一式開始練，你幫我數！有人數我就不會停下來亂想。"]],
      },
      yunque: {
        "1": [["qing","在雲上練劍！師父知道了一定罵我貪玩。一招，就一招！"],["player","{妳|你}還沒走到一半呢。"],["qing","我知道！我只是先比一下起手式！哇，腳會陷下去！"]],
        "2": [["qing","柱子上纏著閃電！我不碰，我真的不碰。"],["qing","桌上那盤棋我差點就撞到了。還好還好，沒有打翻。"],["player","{妳|你}打破的碗已經夠多了。"]],
        "3": [["qing","滴答滴答的，煩死了！以前我練劍，師兄就是這樣在旁邊數拍子的！"],["player","那{妳|你}都怎麼辦？"],["qing","我就練快一點，讓他數不過來！"]],
        "4": [["qing","我還以為最上面住著很厲害的人！結果沒有人！"],["player","不然{妳|你}想跟誰打？"],["qing","誰都好啊！爬了這麼久，總要給我打一場嘛！"]],
      },
      jie: {
        "1": [["qing","這套劍法我今天早上練過。……不對，這個早上我練了幾次？"],["player","有幾次？"],["qing","……我手上的繭有幾層，大概就有幾次。"]],
        "2": [["qing","我到底端了多少盤菜出來啊？"],["player","加上{妳|你}打破的那些，還要更多。"],["qing","現在不要提那個啦！"]],
        "3": [["qing","盡頭那扇窗戶外面的東西……那不是天空。我不想再看了。"],["player","那就看我這邊。"],["qing","……嗯。你、你這本書裡面，有沒有寫我最後打贏了？"]],
        "4": [["qing","這張桌子擦得這麼乾淨，是我擦的。我記得擦過好多次了。"],["player","{妳|你}平常都擦不到桌腳。"],["qing","你看，桌腳是髒的。……真的是我。"]],
        "5": [["qing","{P}，這個好高，我連最上面都看不到。"],["qing","以前我滿腦子都是贏。今天不一樣，等一下打完，大家都要在，一個都不准少！"],["player","都會在的。回去還有一大疊碗等著{妳|你}洗呢，想跑？"]],
      },
    },
    mo: {
      market: {
        "gate": [["mo","掌櫃請看，牌坊上「桃溪」這兩個字筆力很穩。"],["mo","只是「溪」字最後一筆收得太急。寫到那裡，想必有人在旁邊催他。"],["player","那{你}去替人家改一改？"],["mo","刻在石頭上，改不了了。所以在下寫春聯都先在廢紙上多寫三遍。"]],   // v159：村口第一次同行
        "dock": [["mo","魚行的帳房在打算盤。掌櫃聽這珠子，剛才那一筆，他少給了船家四文錢。"],["player","隔這麼遠，{你}聽得出來？"],["mo","珠子一響就知道。當眾說破，帳房先生沒面子。不說，船家吃虧。在下過去小聲說一句好了。"]],   // v159：碼頭第一次同行
        "1": [["mo","燈如晝，人如潮。在下身上若有幾文閒錢，倒想去猜幾盞燈謎。"],["player","工錢昨天才發，{妳|你}怎麼會沒有閒錢？"],["mo","買了紙和墨，還剩三文錢。三文錢夠站在旁邊看別人猜。"]],
      },
      river: {
        "1": [["mo","「月湧大江流」。可惜這裡只有一條小溪。無妨，在下看小溪就好。"],["mo","月亮在水面上碎成這樣，撈是撈不起來了。"]],
      },
      quarry: {
        "1": [["mo","石料上鑿著前朝的年號。容在下抄一筆，回去查查是哪一年的事。"],["mo","這麼好的石料，堆了多少年沒人運走。當年收工收得很急。"]],
        "2": [["mo","牆邊靠著一排鐵鎬，沒人收。在下數過，十一把。"],["mo","十一把鐵鎬，十一個人。但願那天走出去的也是十一個。"]],
        "3": [["mo","河水流過竟然沒有聲音。古書說地下有河通往黃泉，在下一向當它是比喻。"]],
        "4": [["mo","不必點火把也能看書，這種地方，在下頭一回見到。"],["player","{妳|你}該不會真的帶了書來吧？"],["mo","帶了兩本。其中一本是備用的，怕半路弄丟沒得看。"]],
        "5": [["mo","熱浪直往臉上撲。在下袖子裡的紙，全捲起來了。"],["mo","古書說地火裡住著石頭成的精怪。掌櫃，在下倒盼著這一段是古人亂寫的。"]],
        "deep": [["mo","掌櫃，在下的筆記，紙邊都烤焦了。"],["player","那就先別拿出來了。"],["mo","不行。不當場寫下來，回去說給大家聽，誰也不信。容在下再寫兩行。"]],
      },
      tomb: {
        "1": [["mo","墓碑上好些是前朝的書體，您看這一捺……在下、在下是手抖，不是怕。"],["player","那{妳|你}抄的字怎麼歪成這樣？"],["mo","霧大，紙受潮了，字才會歪。"]],
        "2": [["mo","書上說「子不語怪力亂神」。在下現在也不語，掌櫃請走快一些。"]],
        "3": [["mo","這幾座墳塚的規制很高，墓主生前至少是三品。"],["player","{妳|你}連這個都看得出來？"],["mo","看碑座的樣式就知道。三品又如何，石塔塌了也沒人來修。"]],
        "4": [["mo","這裡的墳沒有碑，也沒有名字。"],["mo","在下老家有一年冬天也埋了些人，也是這樣沒有碑。後來是先父一個一個記下來。"],["mo","埋在這裡的，怕是沒有人替他們記了。"]],
        "5": [["mo","石人六對，石馬六對，兩側各十二尊，將軍才能用的儀制。在下數過了，一尊不少。"],["player","這種地方，{妳|你}還數得下去？"],["mo","數數的時候，比較不會去想火把照不到的地方。"]],
        "6": [["mo","一具青銅巨棺，陪葬品堆滿了整間墓室。史書說這位將軍死後不肯卸甲，在下還以為是修辭。"],["mo","掌櫃，那些箱子在下建議先別碰。"]],
        "deep": [["mo","船頭一盞青燈，船上沒有人。古書裡寫渡亡魂的船，跟這艘一字不差。"],["player","書裡有沒有寫，搭一趟要多少錢？"],["mo","有，兩文。在下身上剛好有兩文……還是別拿出來好了。"]],
      },
      fox: {
        "1": [["mo","古書上說，青丘山有一種獸，長得像狐狸，九條尾巴。"],["mo","掌櫃，等一下要是看到了，尾巴請您也數一遍。在下怕數錯。"]],
        "2": [["mo","在下在竹子上寫了「一」，走了半刻鐘，又看到「一」。"],["player","我們一直在原地繞圈子？"],["mo","也可能是竹子學會了寫字。在下寧願是繞圈子。"]],
        "3": [["mo","狐火是藍的。在下那本《志怪錄》寫的是紅色，回去得改。"]],
        "4": [["mo","每一座狐冢前面都有石像，一個字也沒刻。"],["mo","不刻字也記得住誰是誰，這一點在下很佩服。"]],
        "5": [["mo","神木上的紅繩，新的壓著舊的，一層一層，少說綁了幾百年。"],["mo","傳說祭壇的主人不喜歡外人。掌櫃，等一下說話客氣些。"]],
        "deep": [["mo","掌櫃，在下的墨凍住了，字寫不出來。"],["player","那就先用記的吧。"],["mo","在下正在背。雪很大，沒有風，掌櫃今天穿得太少。"]],
      },
      mech: {
        "1": [["mo","古書上寫過偃師造人的事。在下讀了二十年，今天才信。"],["mo","石板每一步都陷半寸。在下走了四十步，沒有一步是踏實的。"]],
        "2": [["mo","左邊的銅人十二尊，右邊十一尊。在下不敢數第二遍，怕數目又變了。"]],
        "3": [["mo","整座地宮的齒輪都從這架水車開始轉。三百年沒停過，也沒有人領工錢。"],["player","{妳|你}這句話是說給我聽的吧。"],["mo","在下只是陳述事實。"]],
        "4": [["mo","這些圖紙的字跡很急，越到後面越潦草。"],["mo","桌上這一尊只做到一半，爐火還留著。這位偃師本來是打算回來的。"]],
        "deep": [["mo","所有的齒輪都朝著這座圓台，台上是空的。什麼都齊了，就差這一個。"],["mo","這個空位該誰來填，在下不知道。不是掌櫃就好。"]],
      },
      sword: {
        "1": [["mo","一柄劍就是一個人的墳。沒有人替他們寫墓誌銘。"],["mo","在下抄幾個劍銘回去查。能認出一位劍主也好。"]],
        "2": [["mo","坑裡的劍太多。在下數到三百就放棄了。"],["player","也有{妳|你}數不完的東西啊。"],["mo","不是數不完。霧裡老有聲音，害在下分心。"]],
        "3": [["mo","水底一層一層，全是斷劍。書上寫劍冢，從沒提過有這個池子。"],["player","那{妳|你}把它寫進書裡？"],["mo","要寫。在下先問過劍主……喔，問不到了。那在下就寫「據說」。"]],
        "4": [["mo","掌櫃，在下的帽子被風吹到雲裡面去了。"],["player","我去撿……不行，下面沒地方踩。"],["mo","不必了。讓它替在下看看雲底下長什麼樣子。"]],
        "deep": [["mo","紙全被風吹跑了。掌櫃，你腳邊那一張，勞駕踩住！"],["player","踩到了。這上面寫的是我？"],["mo","那一張請你不要看。"]],
      },
      star: {
        "1": [["mo","「手可摘星辰」。在下還當是詩人說大話。"],["player","那{妳|你}要不要摘一顆？"],["mo","在下手短。掌櫃，你墊一墊腳，說不定就搆得到了。"]],
        "2": [["mo","在下的紙不夠用了。光是形容這座湖，就寫了四張。"],["player","唸一句來聽聽？"],["mo","「湖很大。」……前三張在下都不滿意。"]],
        "3": [["mo","棧道底下是銀河。古人說「不敢高聲語」，在下現在連低頭都不敢。"],["player","{妳|你}的腿在抖。"],["mo","那是棧道在抖。……好吧，在下的腿和棧道都在抖。"]],
        "4": [["mo","渾天儀在下只在書上見過圖。圖上沒說有這麼大，也沒說會轉。"],["mo","聽說夜裡有東西在台上對著星星長嚎。是真是假在下不想查證。"]],
        "deep": [["mo","書上說天河有九萬里長，沒說它會斷在這裡。"],["player","是書上寫錯了？"],["mo","寫書的人大概沒走到最後。在下回去替他補上一句。"]],
      },
      hulao: {
        "1": [["mo","這場戰事史書上只寫了三行。三行字，底下躺了這麼多人。"],["mo","戰旗上的字還認得出來。在下抄一份，回去跟史書對一對。"]],
        "2": [["mo","在下在牆上找到幾行字。「今日無事。」「今日無事。」「今日無事。」"],["player","後面呢？"],["mo","後面那一行只寫了「今日」兩個字。"]],
        "3": [["mo","這裡是甕城。進來的人沒有幾個走得出去。"],["player","{妳|你}怎麼知道？"],["mo","書上寫的。寫這一段的那個人，自己也沒有走出去。"],["mo","牆頭的弩還上著弦。掌櫃，我們貼著牆根走吧。"]],
        "4": [["mo","匾額上寫著「白門」。史書說有位天下無雙的武將，就是在白門樓上被擒的。"],["player","那樓上舞戟的那一位，該不會就是……"],["mo","在下不敢猜。書上沒寫過人死了還會練功。"]],
        "deep": [["mo","帥案的桌角刻了許多道痕，五道一組。在下數過，四十一天。"],["player","算什麼的？"],["mo","算糧到的日子。前面刻得很深，越到後面越淺，刀都拿不穩了。"]],
      },
      xia: {
        "1": [["mo","這樣的景色，在下得作一首詩……不，一首寫不完，得作一卷。"],["player","第一句打算怎麼寫？"],["mo","「啊。」……掌櫃別笑，在下還在想第二個字。"],["mo","第一句還沒有。掌櫃別催，讓在下先看一會兒。"]],
        "2": [["mo","書上說蟠桃三千年一熟。在下看枝頭掛了不少，可見古人也會誇大。"]],
        "3": [["mo","紙被水氣打溼了。這一卷詩得重抄。"],["player","{妳|你}不是背得起來嗎？"],["mo","背得起來。就怕抄著抄著，又忍不住想改。"]],
        "4": [["mo","白玉亭、仙芝、雲海，好話都用完了，在下只好照實寫。"],["mo","池水太靜了。古書說，深水裡住著大的東西，水面上不起浪。"]],
        "deep": [["mo","殿頂開了一個圓口，霞光照進來，殿裡沒有人。"],["player","{妳|你}在看柱子上的字？"],["mo","嗯。一筆一筆刻上去的，沒留名字，就一句「今日有雲」。仙人寫日記，也跟在下差不多。"]],
      },
      guixu: {
        "1": [["mo","「百川東到海」，書上就寫到這裡。海的後頭是這副模樣，在下得記下來。掌櫃，可有筆？"],["mo","沉船的桅杆排得像墓碑。船艙裡還亮著燈，在下就不去敲門了。"]],
        "2": [["mo","在下讀的書裡，沒有一本講得通這件事。"],["player","那{妳|你}打算怎麼記？"],["mo","看到什麼記什麼。講不通的地方，留給後人頭痛吧。"]],
        "3": [["mo","一根肋骨就有一道拱門那麼大。《莊子》說的鯤，在下還當是寓言。"]],
        "4": [["mo","一個人，一座燈塔，一盞燈，守了這麼多年。那是什麼滋味在下寫不出來。"],["player","{妳|你}不是什麼都寫得出來嗎？"],["mo","在下只寫得出「很久」兩個字。到底多久，得問坐在這裡的人。"]],
        "deep": [["mo","水都不動了，在下的筆尖還在抖。"],["player","要不要我幫{妳|你}拿燈？"],["mo","麻煩掌櫃。……請再靠近一點。在下是說燈。"]],
      },
      jing: {
        "1": [["mo","鏡中的在下還坐在考場裡，交了白卷。……字倒是一個都沒寫錯。"]],
        "2": [["mo","連客棧的招牌也是倒的。"],["mo","在下去看看帳房，希望帳沒有倒著記。"]],
        "3": [["mo","在下也有一句，沒說出口。是該對先父說的。"],["player","現在說也不晚。"],["mo","不、不必了，在下回去寫下來就好。"]],
        "4": [["mo","如果那年的糧足數運到……這筆帳在下算過很多次。算得再準也沒有用了。"]],
        "deep": [["mo","掌櫃，借你的手背一用。"],["player","等一下，{妳|你}要在我手上寫字？"],["mo","寫好了。「白墨，雲來客棧帳房。」要是在下忘了，就請掌櫃把手伸出來。"]],
      },
      yunque: {
        "1": [["mo","雲上蓋著樓，台階上擺著燈。古人寫仙境，看來真有人上來過。"],["player","油要是還在呢？"],["mo","那在下就點一盞，借個光把這裡抄下來。"]],
        "2": [["mo","桌上擺著一盤棋，沒下完。輪到黑子了。"],["mo","兩邊的棋盒都沒蓋，下棋的人只打算離開一下子。"],["player","那誰會贏？"],["mo","黑子再下三步就贏了。快贏的棋，誰會丟下不管？在下想不通。"]],
        "3": [["mo","在下抄書的時候，最怕聽到這個聲音。"],["player","為什麼？"],["mo","聽到了，就會去算今天還剩下多少。算完通常天也亮了。"]],
        "4": [["mo","在下還以為，最高的樓上會有藏書。"],["player","結果只有一個木架子。"],["mo","也好。在下把爬樓梯的心得寫下來，這裡就有一本書了。"]],
      },
      jie: {
        "1": [["mo","這一頁書在下今早抄過。墨還沒乾，日子卻對不上。"],["mo","每一扇門後面都是一月初一。在下開了七扇，第八扇不敢開了。"]],
        "2": [["mo","客人不散，這一桌的帳在下就結不了。"],["player","到這種地方了，{妳|你}還想著結帳？"],["mo","總得有人記掛著。"]],
        "3": [["mo","書脊上沒有字。在下翻開一本，是在下的筆跡，寫的是這一年。"],["mo","盡頭那扇窗，外面不是天。在下把書闔上了。掌櫃也別看。"]],
        "4": [["mo","帳房的架子上一本帳也沒有。這間客棧從來沒有客人來過。"]],
        "5": [["mo","一樣東西還剩多少，在下頭一回估不出來。"],["mo","掌櫃，剩多少都好，今天的帳在下會記完。"],["player","好。記完來找我，宵夜我請。"]],
      },
    },
    miao: {
      market: {
        "gate": [["miao","吶，這棵榕樹好老好老，比後院的老桃樹還要老。"],["miao","榕樹爺爺說，每天晚上都有人坐在它底下講話。誰家的雞下了幾顆蛋，它都知道喔。"],["player","那它怎麼說我們客棧？"],["miao","它說客棧的燈每天都最晚才熄。吶，它叫我們早點睡。"]],   // v159：村口第一次同行
        "dock": [["miao","吶，碼頭邊的蘆葦說，船回來的時候常常撞到它們，撞得東倒西歪的。"],["player","那不是很疼？"],["miao","它們說不疼，天亮以前會自己站直。可是划船的人轉彎要轉大一點啦。"]],   // v159：碼頭第一次同行
        "1": [["miao","吶吶，好多人！好多燈！糖葫蘆是山楂樹的孩子做的嗎？"],["player","算是吧。這話別跟山楂樹說。"],["miao","吶，那我吃的時候小聲一點。"]],
      },
      river: {
        "1": [["miao","水草說我們走路太大聲，吵得它們睡不著。"],["miao","吶，月亮掉在水裡碎掉了。水草說每天晚上都這樣，不會痛啦。"]],
      },
      quarry: {
        "1": [["miao","石頭底下也有小草喔！它一邊長一邊喊，嘿咻、嘿咻。"],["miao","吶，你搬石頭要先看下面喔，不要壓到它們。"]],
        "2": [["miao","這些木頭以前是樹。現在累了，嘎嘎叫。"],["player","那是快塌了。走快一點！"]],
        "3": [["miao","蘑菇會發光耶！它們說這裡太黑了，只好自己亮。"],["miao","吶，它們問我們是不是來關燈的。我說不是，它們又亮起來了。"]],
        "4": [["miao","這些亮亮的石頭也是長出來的嗎？長得比樹還慢喔。"],["miao","我跟它們說話，它們都不理我。小氣鬼。"]],
        "5": [["miao","好燙！這裡一根草都沒有，旁邊的草連根都不敢伸過來。"],["miao","吶，地底下有很重的東西在動，青苗的腳底麻麻的。"]],
        "deep": [["miao","吶，這裡沒有草，連一顆種子都沒有。青苗找不到人講話。"],["player","那妳跟我講話。"],["miao","好！可是我想不到要講什麼耶，好熱喔。"]],
      },
      tomb: {
        "1": [["miao","這裡的樹說話都好小聲。它們說以前有很多人來這裡哭。"],["miao","現在都沒有人來哭了。它們說這樣更難過。"]],
        "2": [["miao","這些樹長得歪歪的，是因為曬不到月亮。"],["miao","吶，樹叫我們不要回頭，後面有東西跟著。"],["player","……妳可以等出去了再告訴我嗎？"]],
        "3": [["miao","墳上面的草長得好高喔。草說底下的人睡得很沉。"],["miao","那些藍藍的火不是花喔。我問過了，它們都不講話。"]],
        "4": [["miao","這裡的土埋得太急了，草都長不整齊。"],["miao","烏鴉好吵。枯樹說它也嫌吵，可是它趕不走。"]],
        "5": [["miao","石頭做的人和石頭做的馬，身上都長青苔了。"],["miao","青苔說它們站得很乖，一步都沒有動過。"],["player","拜託，今天晚上也這麼乖。"]],
        "6": [["miao","綠色的火一點都不暖。吶，那個大箱子裡面有人在睡嗎？"],["player","有。聽說脾氣不好，我們小聲一點。"]],
        "deep": [["miao","水走到這裡就不走了。水草說它們也不知道為什麼。"],["miao","吶，岸邊的草全都往船那邊倒。它們是不是也想搭船呀？"]],
      },
      fox: {
        "1": [["miao","這裡的樹都好老好老！比我還老！我要叫它們爺爺。"],["miao","燈籠自己亮了耶。樹爺爺說那是在歡迎我們。"]],
        "2": [["miao","竹子都長得一樣，聲音不一樣喔。"],["miao","吶，跟著我走。左邊那根竹子說，這邊才對。"],["player","好，今天妳帶路。"]],
        "3": [["miao","藍色的火飄來飄去，都不會燒到草耶。"],["miao","溪水說它身上亮亮的是狐火，不是星星。狐火掉進去弄得它好癢。"]],
        "4": [["miao","白色的花開了好多。它們說每一朵都在陪一隻小狐狸。"],["miao","吶，我們從旁邊繞過去，不要踩到這些花。"]],
        "5": [["miao","這棵神木好大！它說紅繩子一條就是一個願望，掛得它肩膀好酸。"],["miao","吶，它還說上面住著一隻很兇的狐狸，叫我們小心。"]],
        "deep": [["miao","雪下得好密，樹都睡著了，青苗怎麼叫都叫不醒。"],["miao","吶，只有最中間那一棵沒有在睡。它不理我，可是它有在聽。"]],
      },
      mech: {
        "1": [["miao","這裡沒有土也沒有草。吶，我們什麼時候回後院？"],["miao","地板還會咬腳！喀一下、喀一下的。"],["player","它沒咬妳，是陷下去了。來，踩我踩過的地方。"]],
        "2": [["miao","好大的輪子在轉。吶，它們轉了這麼久，不會頭暈嗎？"],["miao","那些銅做的人不會長高，也不用澆水，好奇怪喔。"]],
        "3": [["miao","有水！這裡的水好忙喔，一直在推那個大輪子。"],["miao","水說它三百年沒有休息了。蓋這裡的人是小氣鬼。"]],
        "4": [["miao","桌上那個人只做了一半，他會不會冷呀？"],["player","他是銅做的，應該不怕冷吧。"],["miao","那我幫他蓋一片葉子好了，比較不會無聊。"]],
        "deep": [["miao","所有的輪子都看著中間那個台子。"],["miao","吶，青苗不要坐上去。坐上去就下不來了。"]],
      },
      sword: {
        "1": [["miao","吶，劍的旁邊長出了小花！它都不怕耶。"],["miao","雪這麼冷，它還是開了。吶，我可以幫它擋一下風嗎？"]],
        "2": [["miao","好深的坑，裡面插的都是劍，一棵草也沒有。"],["miao","吶，下面有聲音，是劍在說話嗎？青苗聽不懂鐵說的話。"],["player","聽不懂也好，八成不是什麼好話。"]],
        "3": [["miao","這裡的水好冰！冰到連水草都長不出來。"],["miao","水底的劍都斷掉了，可是洗得好乾淨喔。放下去的人，洗了很多遍吧。"]],
        "4": [["miao","那把劍比你還高耶！誰拿得動呀？"],["miao","崖邊的小松樹說，晚上會有人站在劍旁邊，站到露水都下來了還不走。"]],
        "deep": [["miao","這裡硬硬的，一棵草都沒有。"],["miao","吶，青苗想在這裡種一點軟軟的草，讓它們躺著比較舒服。"]],
      },
      star: {
        "1": [["miao","離天好近！星星種下去會發芽嗎？青苗想種一顆。"],["player","種在哪裡？後院？"],["miao","種在桃樹旁邊呀，這樣晚上就不用點燈了。"]],
        "2": [["miao","湖裡的星星比天上還多！吶，可以撈一顆嗎？"],["miao","撈不起來。水說那是星星的影子，還笑我！"]],
        "3": [["miao","腳底下是一條亮亮的河，沒有岸耶。"],["miao","吶，你走裡面，青苗走外面。我掉下去還會再長出來。"],["player","長得出來也不行。妳走裡面。"]],
        "4": [["miao","那個大圓球一直在轉，星星就從頭上流過去。"],["miao","吶，雲底下有東西在叫，聲音像很大很大的狗。"]],
        "deep": [["miao","河斷掉了。星星一顆一顆掉下去，都不會回來了嗎？"],["player","說不定掉到地上，變成別的東西了。"],["miao","那青苗回去要找一下後院，搞不好有一顆掉在菜園裡！"]],
      },
      hulao: {
        "1": [["miao","地底下有好多舊舊的根，它們還記得馬蹄的聲音。它們問我，馬都跑去哪裡了？"],["miao","根說那時候地都在搖，搖了好多天。"]],
        "2": [["miao","這裡好熱，旁邊的草一長出來就焦掉了。"],["miao","吶，我們不能幫它澆熄嗎？"],["player","那種火，水澆不熄的。走吧。"]],
        "3": [["miao","四邊都是牆，是一個很大很大的花盆。"],["miao","可是這個花盆裡什麼都不長。土說它喝過太多不是水的東西。"]],
        "4": [["miao","樓上有人在跳舞嗎？"],["player","那是在練戟。"],["miao","喔。都沒有人陪他練呀。"]],
        "deep": [["miao","帳子裡沒有飯，也沒有水，連草都沒有長一根。"],["miao","吶，我的桃子分給他們好不好？可是只有兩顆，不夠分。"]],
      },
      xia: {
        "1": [["miao","哇——沙子是粉紅色的，好軟！青苗要在這裡打滾！"],["miao","浪也是粉紅色的耶。吶，再往裡面走，我聞到桃樹的味道了。"]],
        "2": [["miao","哇——這裡的桃樹會唱歌！每一棵都在唱！"],["miao","它們長在雲上，沒有土也開花。吶，後院的老桃樹會不會羨慕呀？"],["player","哪天它也開花了，我第一個叫妳去看。"],["miao","嗯！青苗會先跟它說，叫它不要急。"]],
        "3": [["miao","吶，這個石階好滑。青苔說它不是故意的。"],["player","那跟它說沒關係。"],["miao","它說它知道了。啊，它說你剛才踩到它弟弟。"]],
        "4": [["miao","這裡的靈芝說，池子裡的水很甜。"],["miao","可是不要去喝喔，它們說池子有主人。"]],
        "deep": [["miao","屋頂有一個圓圓的洞！光照得到的地方，石頭縫裡長了一顆小芽耶。"],["player","這裡也長得出東西？"],["miao","嗯！種子是風帶進來的。吶，它話好多喔，一直都沒有人跟它說話嘛。"]],
      },
      guixu: {
        "1": [["miao","水一直往下流，樹根會被沖走的啦！吶，手給青苗抓一下。"],["player","抓好，別放開。"],["miao","吶，這些船的木頭都泡爛了，它們說想回岸上。"]],
        "2": [["miao","水往上面流耶！那這裡下雨的時候，雨是從地上長出來的嗎？"],["miao","頭上的房子倒過來了，珊瑚還是開得好好的。"]],
        "3": [["miao","好大的骨頭，一排一排的，跟門一樣。"],["miao","海藻在骨頭上長得很好喔。它們說這隻大魚把自己留給它們了。"]],
        "4": [["miao","白色的塔站在水的正中間，都沒有被沖走。"],["miao","吶，水底下有很大的東西翻了一下身。牠是不是被我們吵醒了？"],["player","沒有沒有，牠翻個身又繼續睡了。走，小聲點。"]],
        "deep": [["miao","這裡的水不動了，海藻也不搖了。"],["miao","吶，海藻說它們不敢動，底下有一個很大很大的在睡覺。"]],
      },
      jing: {
        "1": [["miao","吶，鏡子裡的青苗是一顆種子耶。埋在土裡，誰都不認識。"],["miao","吶，走一步就多一個我，可是她們都不跟我說話。"]],
        "2": [["miao","倒過來的客棧！後院也有一棵桃樹，我叫它，它都不理我。"],["miao","它不是我們家後院的那一棵。"],["player","嗯，我們家那棵還等妳回去澆水呢。"]],
        "3": [["miao","吶，台上的人同一句話講了又講，嘴巴不會痠嗎？"],["player","大概要說到有人聽見吧。"],["miao","那我聽見了喔！我有聽見喔！吶，他笑了。"]],
        "4": [["miao","吶，鏡子碎成這樣，每一片裡面都有一個你耶，這麼小一個。"],["player","妳也在裡面啊，一大堆。"],["miao","真的耶！大家都在揮手，那我也揮一下。"]],
        "deep": [["miao","好白喔。草呢？草都到哪裡去了？"],["player","妳會怕嗎？"],["miao","不怕。青苗還是種子的時候，外面也是什麼都看不到。知道哪邊是上面就好啦。"]],
      },
      yunque: {
        "1": [["miao","這裡沒有土，也沒有雨。雲是從這裡出發去澆花的嗎？"],["player","也許是喔。妳可以問問看。"],["miao","我問了。它說它不是去澆花，它只是隨便走走。"]],
        "2": [["miao","打雷了打雷了！樹最怕這個！青苗要躲你後面！"],["player","來，抓好我的衣服。"],["miao","嗯。吶，雷會不會也打你呀？那我們兩個一起蹲下來。"]],
        "3": [["miao","這些壺一直滴水耶。下面都沒有花盆接，好浪費喔。"],["player","那是算時辰的銅壺，不是澆花的。"]],
        "4": [["miao","好高喔！風好大，青苗頭上的花都被吹歪了。"],["player","過來，我幫妳扶正。"],["miao","嗯！吶，你的頭髮也歪了。蹲下來一點，換我幫你扶。"]],
      },
      jie: {
        "1": [["miao","門邊那盆花開了又開，開的都是同一朵。它說它好累。"],["miao","吶，今天是哪一天呀？……喔，是一月初一。那天我還在樹下睡覺呢。"]],
        "2": [["miao","吶，碗裡還滿滿的，他們怎麼不吃呀？是不是吃完就要回家了，捨不得走？"]],
        "3": [["miao","這些書都沒有名字。紙跟我說它們以前是樹，睡著了，醒過來就變成書了。"],["miao","吶，這本裡面有青苗。那本也有。我聞得出來。"]],
        "4": [["miao","後院怎麼沒有蟲在叫？一隻都沒有。"],["miao","吶，也沒有人喊吃飯。青苗不喜歡這裡。"],["player","我也不喜歡。回去我煮一大鍋麵，大家一起吃。"]],
        "5": [["miao","沙子會發光耶！一粒一粒的，好漂亮。"],["miao","吶，沙子掉完了，青苗還可以住後院嗎？"],["player","可以。沙子掉不掉完都一樣，後院那塊地就是妳的，愛住多久就住多久。"]],
      },
    },
    shan: {
      market: {
        "gate": [["shan","這條驛道俺走過。那年押鏢上府城，半夜歇腳就在這個茶棚。"],["player","那時候就有這個茶棚了？"],["shan","可不是。賣茶的就是這位婆婆，那會兒她頭髮還是黑的。趟子手偷懶，俺還沒開口，她先罵上了，嗓門比俺還大。"]],   // v159：村口第一次同行
        "dock": [["shan","小掌櫃，水路鏢俺這輩子就押過一趟。"],["shan","在船上吐了三天三夜。鏢是送到了，俺下船的時候，褲腰帶得往裡多打一個眼。"],["player","那今晚要不要上船看看？"],["shan","……不了不了，俺站棧道上看就好。小掌櫃，這棧道剛才是不是晃了一下？"]],   // v159：碼頭第一次同行
        "1": [["shan","俺走鏢那些年，想的就是這種熱鬧。來，小掌櫃，烤羊肉俺請！"],["player","你上個月的工錢，不是都換成酒了？"],["shan","剩是沒剩幾文。兩串羊肉俺還請得起。"]],
      },
      river: {
        "1": [["shan","有月亮的晚上坐在河邊，不喝兩口說不過去。小掌櫃放心，說兩口就兩口。"],["shan","喝完俺就在岸上釣兩條魚，明天店裡加菜。下水撈可不成，俺不下水。"]],
      },
      quarry: {
        "1": [["shan","這石場荒了好些年，石料倒沒壞。小掌櫃你來挑，挑中的俺來搬。"],["shan","再往下就是坑道了。裡頭那幾根樑子撐不了幾年，進去以後腳步放輕些。"]],
        "2": [["shan","礦車還停在軌上，鎬頭也沒人收。這不是收工回家，是丟下東西跑掉的。"],["player","你怎麼看得出來？"],["shan","走鏢的時候見過。山賊要來，一整個村子的人全跑了，東西丟了一地，連鞋都掉在路上。"]],
        "3": [["shan","這河怎麼沒聲？俺不喜歡。走夜路最怕這種水，等你曉得有河，腳已經濕了。"],["shan","這些蘑菇倒是好使，會發光，省了咱們一路的火把。"]],
        "4": [["shan","乖乖，這一整洞的水晶。全運出去夠俺以前的鏢局押上十年了。"],["player","你想敲幾塊回去？"],["shan","一塊就好。值錢的東西帶多了招賊，這個俺曉得。"]],
        "5": [["shan","俺這身汗，剛冒出來就乾了。小掌櫃，水囊抱好，省著喝。"],["shan","大熱天走沙地，鞋底抹一層濕泥就不燙腳，走鏢的都這麼幹。來，腳伸過來，俺替你抹。"]],
        "deep": [["shan","這地方就剩火在響。喊一聲連個迴音都沒有。"],["shan","走鏢最怕隊伍裡忽然沒人出聲。小掌櫃，你隨便跟俺說兩句，明天吃什麼都行。"]],
      },
      tomb: {
        "1": [["shan","盜墓賊俺見得多了，鬼倒是頭一回碰上。小掌櫃別怕，拳頭打人好使，打鬼應該也好使。"],["shan","牌坊上的字都磨得看不清了。也好，不曉得裡頭躺的是誰，走進去還踏實些。"]],
        "2": [["shan","走這種林子，隊伍不能拉長。前頭的一拐彎，後頭的就跟丟了。小掌櫃，靠過來。"],["player","我們也才幾個人而已。"],["shan","幾個人也一樣。你走俺左邊，右手俺得空著。"]],
        "3": [["shan","小掌櫃，那些鬼火別去追。走夜鏢有規矩，路邊有什麼亮光，一概不理。"],["player","要是那邊有人喊救命呢？"],["shan","那就先問他今天晚飯吃了什麼。答得出來的才是人。"]],
        "4": [["shan","這裡埋的人，連個名字都沒留下。"],["shan","……俺有個兄弟，也沒能好好下葬。"],["shan","不說了，走吧。小掌櫃，等回了店裡，俺敬他們一碗酒。"]],
        "5": [["shan","石人石馬排了兩溜。嘖，將軍才有這種排場。"],["shan","這墓道太長了，火把照不到頭。俺走前面，小掌櫃你在後頭數步子，數出聲來。"]],
        "6": [["shan","陪葬的箱子堆成這樣，難怪盜墓的一批接一批來。"],["shan","來的俺聽說過，活著出去的，一個都沒聽說。小掌櫃，箱子你先別碰。"]],
        "deep": [["shan","俺怕水，走鏢那時寧可多繞三天山路也不搭船。這條船誰來請俺都不上。"],["player","你不上那我也不上。"]],
      },
      fox: {
        "1": [["shan","當年押鏢經過這片林子，繞了三天三夜都出不去。敢情是狐仙拿俺尋開心！"],["player","那鏢呢？後來送到了沒？"],["shan","晚了三天才送到，賠了半趟鏢錢。這筆帳俺到現在還記著。"]],
        "2": [["shan","就是這片竹子！根根長一個樣，俺當年還刻了記號，白刻！"],["player","你都刻了記號，怎麼還會迷路？"],["shan","俺刻完一回頭，好傢伙，每一根上頭都有那個記號。"]],
        "3": [["shan","這團藍火跟了俺一路。俺走牠也走，俺停牠也停。"],["player","你個子大，牠躲在你後面擋風吧。"],["shan","……行吧，那俺走慢一點。"]],
        "4": [["shan","這麼些小墳，埋的都是狐狸啊。"],["shan","石像擦得這麼乾淨，年年都有人來掃墓的。咱們繞著走，別踩了人家種的花。"]],
        "5": [["shan","崖上風大，小掌櫃往裡站，別站崖邊。樹後頭還蹲著個什麼。"],["player","那你呢？"],["shan","俺站崖邊。俺重，風吹不動。"]],
        "deep": [["shan","雪下得這麼密，地上一個腳印都沒有。走鏢的最忌諱碰上這種事。"],["shan","沒有腳印，就是前頭那東西不用腳走路。"]],
      },
      mech: {
        "1": [["shan","聽說這底下的銅人，力氣比俺還大？哼，待會兒跟它們比比！"],["player","力氣你也許贏得了。人家不會累啊。"],["shan","那俺得趁它們還沒暖好身，頭一下就贏。"]],
        "2": [["shan","頭頂那個大齒輪要是掉下來，十個俺也頂不住。小掌櫃，貼著牆走。"]],
        "3": [["shan","這水車足足有三丈高！得砍多少木料，雇多少人工啊。"],["shan","水俺是怕的。不過推得動這麼個大傢伙，俺服氣。"]],
        "4": [["shan","這麼重的鐵架子，他一個人搬進來的？沒三個壯漢，俺看抬不動。"],["shan","裡頭有大傢伙在走，一步一步的。小掌櫃，要不要先喝一杯壯壯膽？"],["player","出去再喝。"]],
        "deep": [["shan","齒輪全往這裡轉，正中間偏偏空著一個台子。"],["shan","山寨裡也有這種故意空著的椅子，誰坐上去誰倒楣。小掌櫃，你腿痠了坐俺背上都行，別去坐那裡。"]],
      },
      sword: {
        "1": [["shan","俺不懂劍。可這一柄一柄看過去……罷了，都是好漢子。"],["shan","小掌櫃，咱們靠邊走。劍插在這裡，就當是人站在這裡，別從人家面前擠過去。"]],
        "2": [["shan","坑底下有劍在響，一聲接一聲，跟鏢局早上點名似的。"]],
        "3": [["shan","埋之前先把劍洗乾淨，這規矩俺懂。"],["shan","俺那兄弟留下一塊銅牌。俺也是洗了又洗，才收起來。"],["player","回去我陪你喝一杯。"],["shan","好。就一杯。"]],
        "4": [["shan","聽說夜裡有個沒名沒姓的影子守著這把劍，一守三百年。是條硬漢。"]],
        "deep": [["shan","俺那把玄鐵刀砍了大半輩子，就缺過一個口。這些劍斷成這樣，主人到底是碰上了什麼。"]],
      },
      star: {
        "1": [["shan","這麼高……俺腿有點軟。小掌櫃別笑！"],["player","沒笑你。抓著欄杆，慢慢走。"],["shan","哪來的欄杆！這台階兩邊都是空的！"]],
        "2": [["shan","流星砸的？這麼大一個坑。要是砸在鏢車上，賠都不曉得怎麼賠。"],["player","你走鏢的時候看不看星星？"],["shan","看啊。睡在車底下，一睜眼就是。沒有這裡的亮。"]],
        "3": [["shan","這叫什麼路！貼著崖壁走，腳底下連地都沒有，就一條發亮的河。"],["shan","小掌櫃，你先別跟俺說話。俺在看腳。"]],
        "4": [["shan","平地！總算有塊平地了！讓俺坐一下，腿還在抖。"],["shan","雲裡有東西在嚎，聽著像狼。哪有這麼大的狼？"]],
        "deep": [["shan","這爪痕比俺的手掌還寬！"],["player","你把手放進去比一比？"],["shan","俺不比。那東西要是還沒走遠，俺這隻手就沒了。"]],
      },
      hulao: {
        "1": [["shan","這種關口，當年得幾萬人守。俺走鏢碰上的那點陣仗，算個啥。"],["player","換你來守，守得住嗎？"],["shan","守不守得住俺不知道。鏢還在，俺就不走。"]],
        "2": [["shan","等人來救的滋味俺曉得。頭一天還會罵人，第二天就光豎著耳朵，聽外頭有沒有馬蹄聲。"]],
        "3": [["shan","四面都是牆。敵人一進來，就成了甕裡的鱉。"],["shan","牆頭的弩到現在還上著弦。山賊埋伏鏢隊也用這一套，沒這麼大的陣仗就是。"]],
        "4": [["shan","樓上那人的戟使得好。隔這麼遠，風都颳到俺臉上來了。"],["player","你要不要跟他喊一聲？"],["shan","不喊。人家正練到要緊的地方。走鏢的規矩，兵器沒放下的人，別從背後叫他。"]],
        "deep": [["shan","這座軍營斷過糧。小掌櫃你看灶坑，灰都結成塊了。"],["shan","俺走鏢也斷過糧，三天光喝雪水。那時候誰遞個饅頭過來，俺命都給他。"]],
      },
      xia: {
        "1": [["shan","小掌櫃快看！這螃蟹比俺的拳頭還大！"],["player","你不是怕水嗎？"],["shan","牠在沙灘上爬，俺又不用下海去抓。"]],
        "2": [["shan","這桃子比饅頭還大。小掌櫃，這能摘吧？"],["shan","這樹長在雲上，俺踩一腳，腳底就發虛。你上去摘，俺在底下接著。"]],
        "3": [["shan","石階偏要鑿在瀑布邊上，濺得俺一身水。"],["player","你臉色不太好。"],["shan","沒事。這水是往下掉的，又不會追過來。……對吧？"]],
        "4": [["shan","亭子蓋在雲上？俺不進去坐。"],["player","走這麼久了，坐一下嘛。"],["shan","萬一把雲坐破了呢？俺這身量，掉下去要砸死人的。"]],
        "deep": [["shan","好大一座殿。這柱子三個俺都抱不過來。"],["player","叫你押一根回去，押不押？"],["shan","那得四十匹騾子，沿路的橋還要先修一遍。小掌櫃，你別真的叫俺押啊。"]],
      },
      guixu: {
        "1": [["shan","押過那一趟水路鏢，俺就只走陸路了。這麼大個洞，俺站遠一點看就好。"],["shan","這麼多船疊在一起，沒一艘開到地方的。"],["shan","那邊的船艙裡還亮著燈。小掌櫃，千萬別去敲門。"]],
        "2": [["shan","水還能往上頭流。俺這輩子懂的道理，今天全不好使了。"],["player","你臉都白了。"],["shan","沒事。你別鬆手就好。"]],
        "3": [["shan","隨便抽一根骨頭，都能給城門當樑。"],["shan","牠活著的時候得有多大。俺更不想下水了。"]],
        "4": [["shan","塔就立在漩渦正中間。敢在這裡守塔，膽子比俺大多了。"],["shan","底下那東西翻一次身，水就漲高一尺。小掌櫃，站穩了。"]],
        "deep": [["shan","這麼深的水……俺這兩條腿，剛才就不聽使喚了。"],["shan","小掌櫃，你抓著俺的腰帶。俺不是怕，是怕你怕。"]],
      },
      jing: {
        "1": [["shan","鏡子裡是俺年輕時走的一趟鏢。……小掌櫃，有酒沒有？"]],
        "2": [["shan","連酒旗都倒著飄。"],["shan","那間客棧跟咱們的一模一樣，就是門口沒人掃地。那不是咱們的店。"]],
        "3": [["shan","俺也有話沒說出口。欠一家人一句交代，欠好些年了。"],["player","哪天你想去說了，我陪你去。"]],
        "4": [["shan","「如果那時候」，這話俺夜裡也對自己說過。說完了翻個身，天還是照樣亮。"]],
        "deep": [["shan","白成這樣，俺連自己的影子都找不著。"],["shan","小掌櫃，你喊俺一聲。再待下去，俺怕連自己叫什麼都要忘了。"],["player","鐵山。雲來客棧的鐵山，搬酒罈的那個。"],["shan","……對，那就是俺。"]],
      },
      yunque: {
        "1": [["shan","俺走慣夜路，看到燈沒點就不踏實。小掌櫃，走慢些，一階踩實了再踩下一階。"]],
        "2": [["shan","柱子上纏的那是閃電！小掌櫃，身上的鐵器快收起來！"],["player","你的刀要不要先放下來？"],["shan","刀放下，俺就只剩拳頭了。行吧，俺拿布包起來抱在懷裡。"]],
        "3": [["shan","走鏢最怕誤時辰。這幾只壺各滴各的，俺該聽哪一只？"],["player","聽你自己的肚子吧。"],["shan","那俺的肚子說，早就過了飯點了。"]],
        "4": [["shan","站在這裡，整座天闕一眼就看完了。俺要是在這裡放哨，山賊連影子都藏不住。"],["player","你眼睛閉著呢。"],["shan","……俺用聽的。"]],
      },
      jie: {
        "1": [["shan","怪了，俺明明是頭一回來，這條路上哪裡有坑俺都曉得。"],["player","哪裡有坑？"],["shan","前面三步。喏，你看。"]],
        "2": [["shan","席上這些客人，俺個個都面熟。"],["shan","酒都倒好了，怎麼沒人喝。糟蹋了。"],["player","你就看見酒？"],["shan","……客人俺也看見了。"]],
        "3": [["shan","這些書，書脊上一個字也沒有。摸起來倒是每本都一樣厚。"],["shan","俺不識幾個字。哪幾本裡頭有俺，俺倒是曉得。"]],
        "4": [["player","這裡……是我們的客棧吧？"],["shan","不是。"],["shan","咱們的客棧就算打了烊，灶裡也留著火。"],["shan","走吧，小掌櫃。俺在這裡待不住。"]],
        "5": [["shan","小掌櫃，前頭就到了吧？怪事，走到這裡俺的腿反倒不抖了。"],["shan","這趟鏢俺押到底。"],["player","好。走到了我請你喝酒。"]],
      },
    },
    jiu: {
      market: {
        "gate": [["jiu","呵，你看村口那幾條狗。見了奴家，尾巴夾得多緊。"],["player","平常見了生人，牠們叫得可兇了。"],["jiu","狗鼻子比人靈，曉得誰惹不起。小掌櫃，以後走夜路帶著奴家，狗都不敢吵你。"]],   // v159：村口第一次同行
        "dock": [["jiu","呵，這麼多魚。奴家要是還沒化形，今晚就睡在這兒了。"],["player","妳現在眼睛也沒離開過魚簍。"],["jiu","看看又不犯法。小掌櫃，挑兩條肥的帶回去烤，皮要焦一點。酒算奴家請的。"]],   // v159：碼頭第一次同行
        "1": [["jiu","呵，人間的夜市，五百年都是這副樣子，一樣吵，一樣香。"],["jiu","小掌櫃，那一攤的桂花酒先來兩壺，記在帳上。"],["player","夜市的攤子不讓記帳。"],["jiu","那你先付。記在你帳上也是記嘛。"]],
      },
      river: {
        "1": [["jiu","月下的溪水呀……小掌櫃，想不想聽個狐狸報恩的故事？"],["player","好啊，妳說。"],["jiu","呵，下回吧。這故事得配著酒說，今天沒帶酒出來。"]],
      },
      quarry: {
        "1": [["jiu","再往下走陰氣重，小掌櫃靠奴家近一點。……奴家是說，安全起見。"],["jiu","這些石料倒是不錯。你儘管搬，奴家在旁邊替你看著月亮。"]],
        "2": [["jiu","人味都散光了，只聞得到鐵鏽。"],["jiu","呵，你們人類挖東西，總要挖到不該挖的，才肯放下鎬頭。"]],
        "3": [["jiu","這條河奴家聽不見。狐狸的耳朵都聽不見的水，你說怪不怪。"],["jiu","蘑菇倒是好看，藍幽幽的。小掌櫃，採幾朵回去泡酒？"],["player","會發光的東西妳也敢喝？"],["jiu","五百年了，奴家什麼沒喝過？"]],
        "4": [["jiu","滿洞的水晶，晃得奴家眼睛都瞇起來了。"],["jiu","你也別光顧著看。愛亮東西的不只狐狸，這洞裡還有別的。"]],
        "5": [["jiu","熱死了。再待下去，奴家這身毛都要捲了。"],["jiu","熔岩裡有塊石頭在喘氣。……小掌櫃，石頭是不該喘氣的。"]],
        "deep": [["jiu","這裡連一隻蟲子都沒有，奴家不喜歡。"],["jiu","這味道奴家聞過，來沒來過倒想不起來。狐狸很少記錯事的。"]],
      },
      tomb: {
        "1": [["jiu","這裡的鬼見了奴家都要繞道。你只管往前走。"],["player","那妳走前面。"],["jiu","呵，奴家在後頭替你壓陣，一樣的。"]],
        "2": [["jiu","林子裡有東西在看我們。"],["jiu","讓它看。五百年的道行擺在這兒，它敢過來？"]],
        "3": [["jiu","呵，鬼火是藍的，狐火也是藍的。小掌櫃分得出來嗎？"],["player","我分不出來。"],["jiu","會對你笑的那一團是奴家的。"]],
        "4": [["jiu","前頭那幾座墳蓋得那麼高，這裡就堆一堆土。你們人類啊，死了還要分個高低。"],["jiu","烏鴉倒是不挑，哪裡都肯站。"]],
        "5": [["jiu","石人石馬站了幾百年，腳都沒挪過一下。比活人守規矩。"],["jiu","這位將軍奴家聽人說過，他的名氣很大，脾氣也很大。"]],
        "6": [["jiu","綠火配青銅棺，這是誰挑的？五百年了，奴家還是欣賞不來。"],["jiu","那些寶箱先別動。棺裡的那一位，睡得可不沉。"]],
        "deep": [["jiu","這盞燈活人不該看見的。小掌櫃，眼睛挪開。"],["player","看久了會怎麼樣？"],["jiu","會想上船。手伸過來，奴家拉著你。"]],
      },
      fox: {
        "1": [["jiu","……奴家回來了。這條石燈籠小徑，有二十年沒走了。"],["jiu","燈籠還認得奴家。你看，一盞一盞亮過去了。"],["player","二十年沒回家，妳不想家嗎？"],["jiu","狐狸不說這個。……走慢點，急什麼。"]],
        "2": [["jiu","這片霧是擋外人的。竹子也是，故意長得根根一樣。"],["jiu","跟緊奴家。小時候在這裡迷過三天，後來閉著眼睛都能走。"]],
        "3": [["jiu","這些狐火是族裡的小輩放著練手的。你看那一團，抖成那樣。"],["jiu","奴家小時候也在這兒放。那時候溪裡的星星，還沒有這麼多。"]],
        "4": [["jiu","小掌櫃，到了這裡腳步輕些。"],["jiu","睡在這裡的都是奴家的長輩。那幾座小的比奴家晚生。"],["jiu","彼岸花開得好，還有人給它們澆水。"]],
        "5": [["jiu","神木上的紅繩，有一條是奴家小時候綁的。"],["jiu","祭壇上的氣味不對。跟以前不一樣了。"],["jiu","這味道奴家認得。小掌櫃，待會兒別離奴家太遠。"]],
        "deep": [["jiu","古林的最裡面在下雪。奴家在這裡長大的，都沒聽人說過。"],["jiu","地上沒有腳印，奴家這雙腳倒認得路，自己就走過來了。真怪。"]],
      },
      mech: {
        "1": [["jiu","那個偃師，三百年前奴家見過一次。人怪得很，菜倒是做得不錯。"],["jiu","他請奴家吃飯，桌子椅子自己走過來的。那種椅子，小掌櫃，你敢坐嗎？"]],
        "2": [["jiu","小掌櫃，往左邊站一點。上頭在滴油。"],["jiu","齒輪轉了三百年還沒停。你們人類做的東西，比你們自己長命。"]],
        "3": [["jiu","把暗河引進來推水車，心思是真的細。"],["jiu","那個人說過，他只相信會轉的東西。呵，難怪沒有朋友。"]],
        "4": [["jiu","圖紙攤著，茶杯也沒收，他還當自己出去吃頓飯就回來呢。"],["jiu","桌上這個才做到一半。……你們人類老是來不及。"],["player","妳在想誰嗎？"],["jiu","誰也沒想。好好看路，裡面還有一個大傢伙。"]],
        "deep": [["jiu","齒輪全朝著這座空台子轉。"],["jiu","等人坐上去呢。小掌櫃，這種位子狐狸是不坐的。"]],
      },
      sword: {
        "1": [["jiu","劍無歸那傢伙就是在這裡一劍封山的。劍光一過，連雲都裂成兩半。"],["jiu","劍穗還在搖。三百年了，也沒個人來把劍拿回去。"]],
        "2": [["jiu","坑底下有劍在叫。你們人類用過的東西，執念比狐狸還要深。"]],
        "3": [["jiu","別碰，這池水冰得很。"],["player","妳碰過？"],["jiu","三百年前一時好奇，在這池子裡洗過一次手。那寒氣纏了奴家半個月，行幾個周天都化不掉。"]],
        "4": [["jiu","小掌櫃，低頭看。雲在腳底下。"],["player","這地方妳來過？"],["jiu","來過。那時候這塊石頭上老坐著一個人，背對著奴家喝酒。叫他，頭也不回。"]],
        "deep": [["jiu","這風吹得奴家耳朵直抖。"],["player","妳的耳朵露出來了。"],["jiu","……看見了就幫奴家擋著，還看。"]],
      },
      star: {
        "1": [["jiu","天上的星星，有幾顆跟奴家喝過酒呢。"],["player","星星還會喝酒？"],["jiu","會啊。就是酒量差，三杯下肚，就從天上掉下來了。"]],
        "2": [["jiu","流星砸出來的湖，湖面的星星比天上還多。"],["jiu","掉下來的那一位，摔得不輕吧。奴家是說那顆星。"]],
        "3": [["jiu","腳下是銀河，旁邊是崖壁。小掌櫃，手給奴家。"],["player","妳怕高？"],["jiu","怕你掉下去。帳還沒跟奴家算清呢，想跑？"]],
        "4": [["jiu","好地方。就差一壺酒。"],["jiu","哪來的野獸味，像狼。狐狸跟狼一向處不來。"]],
        "deep": [["jiu","這裡的味道奴家不喜歡。有東西在這裡哭過，哭了不止一晚。"],["player","這個妳也聞得出來？"],["jiu","眼淚是鹹的呀。"]],
      },
      hulao: {
        "1": [["jiu","一千年前的事，奴家也是聽族裡的老狐狸說的。她說那年往北看，天是紅的，好多天都沒退。"]],
        "2": [["jiu","站在這種地方，尾巴都要烤焦了。"],["player","站到我後面來。"],["jiu","你才多大一塊，擋得住奴家幾條尾巴？……往左邊一點。對，就這樣。"]],
        "3": [["jiu","只有一個出口。狐狸最討厭這種地方。"],["player","那妳還跟我進來？"],["jiu","所以你記著，這回是奴家陪你來的。帳上又多一筆。"]],
        "4": [["jiu","呵，月下舞戟，樓上那一位的身段倒是好看。"],["player","上去打個招呼？"],["jiu","不了。那種人眼裡只有戟，不會請奴家喝酒的。"]],
        "deep": [["player","妳見過帶兵的人嗎？"],["jiu","見過一個，在青丘躲雨。乾糧全分給底下的人，自己說吃過了。那肚子叫的整個山洞都聽得到。"]],
      },
      xia: {
        "1": [["jiu","流霞島啊，連奴家也是頭一回上來。"],["player","妳覺得怎麼樣？"],["jiu","還行。喏，鞋子幫奴家拿著。你什麼都沒看到。"]],
        "2": [["jiu","小掌櫃，摘幾顆回去釀酒。"],["player","又是酒。"],["jiu","仙桃釀的酒，奴家活了五百年才碰上這一回。快摘。"]],
        "3": [["jiu","這水的顏色，剛下織機的緞子也不過這樣。"],["jiu","石階是濕的，走慢一點。摔下去奴家可不撈你。"]],
        "4": [["player","這裡有人住吧？"],["jiu","主人在家呢。小掌櫃，衣服拉好，我們可是不請自來。"]],
        "deep": [["jiu","仙人的屋子還真是空。連個放酒的架子都不擺。"],["player","說不定他們不喝酒。"],["jiu","不喝酒，又活那麼久？難怪都不笑。"]],
      },
      guixu: {
        "1": [["jiu","海風這麼鹹，奴家尾巴上的毛都要打結了。"],["player","回去我幫妳梳。"],["jiu","……這話可別對別的狐狸說。"]],
        "2": [["jiu","狐狸本來就不愛水。這水還往上流，更不像話。"],["player","那妳抓著我的袖子做什麼？"],["jiu","……安全起見。"]],
        "3": [["jiu","這條魚活著的時候，海都要讓路。"],["jiu","骨縫裡的海藻還亮著。死了這麼久，還在替人照路。"]],
        "4": [["jiu","守燈可不容易。小掌櫃，要是有人替你點三百年的燈，你可要記得回家。"]],
        "deep": [["jiu","五百年裡奴家睡過多少山洞，沒一個靜成這樣。尾巴的毛都豎起來了。"]],
      },
      jing: {
        "1": [["jiu","呵，五百年的樣子，一年不少都在這裡。"],["jiu","那幾面別看。小掌櫃，走快一點。"]],
        "2": [["player","客棧也在裡面。進去看看？"],["jiu","不用。"],["jiu","灶房的味道不對。那裡頭沒有人在煮麵。"]],
        "3": [["jiu","小掌櫃，你有沒有什麼話，憋著沒跟奴家說？"],["player","有。妳欠的酒錢，什麼時候還？"],["jiu","算了，當奴家沒問。這種戲少看，看多了會傻。"]],
        "4": [["jiu","「如果」啊，這種事奴家也有一件。不過不後悔。走了，小掌櫃。"]],
        "deep": [["jiu","白成這樣，看久了連自己什麼樣子都要忘了。"],["jiu","小掌櫃，你看著奴家。說說看，奴家什麼樣子？"],["player","愛喝酒，愛欠帳，一笑準沒好事。胡九娘。"],["jiu","呵，記得倒清楚。有你記著，奴家就丟不了。"]],
      },
      yunque: {
        "1": [["jiu","活了五百年，天上倒是頭一回來。呵，這麼冷清，難怪神仙老往人間跑。"],["player","妳以為會是什麼樣子？"],["jiu","總該有個人出來，喝一聲「來者何人」吧。連趕狐狸的都沒有。"]],
        "2": [["jiu","狐狸聽不得雷。"],["player","過來一點。"],["jiu","五百年前渡劫那天，雷也是這麼響。那時候可沒人叫奴家過去。"]],
        "3": [["jiu","五百年了，奴家從不嫌時辰吵。今天聽這幾滴水倒嫌了。"]],
        "4": [["player","妳在看什麼？"],["jiu","找客棧的燈。喏，左邊那一點。小掌櫃，你出門又忘了熄燈。"],["jiu","……人都走光了，還有誰會上來呢。"]],
      },
      jie: {
        "1": [["jiu","這裡有一股舊日子的味道，一層疊著一層。別不信，狐狸的鼻子靈著呢。"],["player","那今天的味道呢？聞得到嗎？"],["jiu","聞得到。你袖子上，還有奴家昨天打翻的酒。"]],
        "2": [["jiu","這滿桌的客人奴家都招呼過。誰愛喝什麼都記得。"],["jiu","可是沒有人舉杯，也沒有人走。呵，這種席連奴家都不想陪。"]],
        "3": [["jiu","不用翻，聞就知道了。每一本裡都有酒味。"],["player","那是妳欠的帳吧。"],["jiu","呵，奴家欠了這麼多本？"]],
        "4": [["jiu","灶是冷的。這種客棧奴家待不下去。"],["jiu","小掌櫃，回去先煮一碗麵給奴家。"]],
        "5": [["jiu","一年一年的，都從這裡漏下去了。"],["jiu","五百年奴家都等過了，不差這一會兒。就是不想再從頭等一遍。"],["player","不會讓妳從頭等的。這次我們一起走到最後。"]],
      },
    },
    tie: {
      market: {
        "gate": [["tie","少掌櫃你看，驛道上這個蹄印缺了一角！這匹馬的蹄鐵快掉了！"],["player","一個蹄印妳也看得出來？"],["tie","一看就知道啦！蹄鐵鬆了還跑，馬會跛腳的。明天我去驛站問問是哪一匹。"]],   // v159：村口第一次同行
        "dock": [["tie","少掌櫃，你看那個鐵錨！接口打得好漂亮，連條縫都找不到！"],["player","妳想去找打這個錨的鐵匠？"],["tie","想啊！可惜錨上沒有刻名字。我爹說手藝越好的鐵匠，越不愛在東西上刻名字。"]],   // v159：碼頭第一次同行
        "1": [["tie","有鐵匠攤耶！哎，這把刀淬得不行。老闆，我來教你怎麼淬！"],["player","鎚子先還人家，老闆的臉都黑了。"],["tie","嘿嘿，借一下嘛！敲兩下就還！"]],
      },
      river: {
        "1": [["tie","溪裡的鵝卵石磨刀剛剛好！少掌櫃等我一下，我撿幾顆！"],["tie","這水也夠冷，拿來淬小刀應該不錯喔！"]],
      },
      quarry: {
        "1": [["tie","我之前就是在這底下，被困了三天。這次有你們嘛，我才不怕！"],["player","這次不會丟妳一個人在底下。怎麼一起進去，就怎麼一起出來。"],["tie","嗯！裡面的路我還記得，我走前面！"]],
        "2": [["tie","這台礦車的輪軸還能轉！鐵是好鐵，就是沒人給它上油。"],["tie","我那時候就躲在礦車後面，餓了三天。"],["player","今天帶了乾糧。來，先吃一塊再走。"]],
        "3": [["tie","蘑菇在發藍光耶！可是摸起來涼涼的，燒不了爐子。"]],
        "4": [["tie","水晶太脆了，一鎚敲下去就碎。好看是好看，打不成東西啊！"],["player","鐵兒，擺著看就很好了，不用樣樣都拿來打吧。"],["tie","哼，不能打的東西我沒興趣。……是滿亮的啦。"]],
        "5": [["tie","好熱！比我爹的爐子還燙，鐵丟進去馬上就化了吧！"],["tie","我爹說火太旺的地方會養出怪東西。少掌櫃，你小心喔。"]],
        "deep": [["tie","這塊黑岩燒得這麼紅，居然沒化！在我爹的爐子裡燒三天，鐵早就成水了！"],["tie","少掌櫃，我敲它一下好不好？一下就好！"],["player","不行。"]],
      },
      tomb: {
        "1": [["tie","聽說裡面有陪葬的兵器，都是老手藝打的！可以借一把回去看嗎？"],["player","那是人家陪葬的。用眼睛看，不准帶走。"],["tie","哼，我本來就只是要看啊。"]],
        "2": [["tie","這棵樹扭成這樣，砍回去當鎚柄，一定不好握。"],["player","妳還有心情看木頭啊？"],["tie","我、我不看木頭，就會去看樹後面了嘛！"]],
        "3": [["tie","石塔下面有鬼火！那種火是冷的，燒不了東西，對吧？"],["player","妳連鬼火都想拿去燒爐子。"],["tie","才沒有！好啦，有想一下。嘿嘿。"]],
        "4": [["tie","烏鴉吵死了！少掌櫃你看，地上那把鋤頭都鏽成一團了，是埋人的時候用的吧。"],["tie","埋完就跑，連鋤頭都不要了。換我我也跑。"]],
        "5": [["tie","石馬連鞍跟轡頭都刻出來了，釘子的位置也對！這個石匠好厲害！"]],
        "6": [["tie","是青銅棺！這麼大一口，銅水要分好幾次澆，我居然找不到接縫！"],["player","小聲一點，裡面那位說不定還沒睡熟。"],["tie","……喔。那我用眼睛看就好。"]],
        "deep": [["tie","船頭那盞燈，火是青色的，燈芯根本沒在燒。我看不懂這種火。"],["tie","帶一點回去放進爐子裡，打出來的刀會是什麼顏色啊？算了算了，還是不要好了。"]],
      },
      fox: {
        "1": [["tie","這裡的石燈籠是什麼石頭做的？你聽你聽，敲起來好脆！"],["player","別敲了，人家在替我們引路。"],["tie","我敲得很輕啊！又不會壞！"]],
        "2": [["tie","竹子丟進火裡會砰砰響喔！小時候過年，我最愛看我爹燒竹子了！"],["player","這裡是狐仙的林子，不准放火。"],["tie","我、我又沒有說現在要燒！"]],
        "3": [["tie","藍色的火飄在水上！怎麼都不會熄啊？"],["player","狐仙放的火，不跟妳講道理。"],["tie","火一定有道理的！少掌櫃等我一下，我再看一會兒！"]],
        "4": [["tie","石狐像的毛，是一刀一刀刻出來的。這樣一隻要刻多久啊？"],["tie","好想摸一下喔……不行不行，這是人家的墳。"]],
        "5": [["tie","神木上的紅繩都褪色了，燈籠還亮著。誰每天爬上來點啊？"],["player","不一定是人點的。"],["tie","你、你不要嚇我喔！"]],
        "deep": [["tie","好冷！鎚子黏在我手上了！"],["player","別硬扯。手過來，我給妳呵口氣。"],["tie","……嘿嘿，好癢。好了好了，拿下來了！"]],
      },
      mech: {
        "1": [["tie","你看這齒輪咬得多準！三百年前的人到底怎麼做的啊！我要找他拜師！"],["player","人家都走了三百年了，妳找誰拜？"],["tie","那我就拜這面牆當師父！"]],
        "2": [["tie","那個大齒輪是整塊鑄的！沒有砂眼也沒有接縫，我爹看了會哭喔。"],["tie","好想拆一個銅人的關節下來看喔。就一個！我保證！"],["player","一個也不行。"]],
        "3": [["tie","三丈高的水車！整座地宮都是它在推，一塊炭都不用燒！"],["tie","我爹的風箱要是也能接一座就好了。他拉風箱的那隻手，一到冬天就痛。"]],
        "4": [["tie","這把鉗子，手握的地方都磨亮了。他用了好多年喔。"],["player","妳那把鎚子也快了。"],["tie","還早呢！我爹那把亮得照得出我的臉！"]],
        "deep": [["tie","少掌櫃你聽，這麼多齒輪一起轉，一點雜音都沒有！"],["player","那不是很厲害嗎？"],["tie","厲害是厲害……可是再好的機關，總會喀一聲的啊。"]],
      },
      sword: {
        "1": [["tie","這把是名劍，那把也是名劍！我爹要是能來摸一摸，拉都拉不走。"],["tie","劍都鏽成這樣了，劍穗還繫得好好的。埋劍的人，是一把一把繫好才走的吧。"]],
        "2": [["tie","一整坑都是劍！底下還有劍在響，是不是有的還不想躺在這裡？"],["player","妳想撿一把回去嗎？"],["tie","不要。人家都放下了，我撿什麼。"]],
        "3": [["tie","水底下都是斷劍。斷口好乾淨，是淬火的時候裂開的吧。"],["tie","我爹的爐子旁邊也堆著這種斷劍，他都不准我丟。"]],
        "4": [["tie","這把劍比人還高！要幾個人一起拉風箱才打得出來啊！"],["tie","插在這裡這麼久都沒倒，它在等誰來拔啊？"]],
        "deep": [["tie","斷劍的劍尖全都朝上。你聽，風一吹過去，唰唰唰的，磨刀就是這個聲音。"],["tie","少掌櫃，你看斷口。這不是砍斷的，是震斷的。我爹說，打劍的人看到這種斷法會睡不著。"]],
      },
      star: {
        "1": [["tie","這附近有隕石耶！說不定土裡還埋著天外隕鐵！"],["player","台階很滑，先看路。"],["tie","隕鐵比較重要啊！好啦好啦，我看路。"]],
        "2": [["tie","這個坑是流星砸的！那隕鐵一定在湖底，我下去撈！"],["player","妳會游泳嗎？"],["tie","……不會。那、那我在岸邊找就好。"]],
        "3": [["tie","少掌櫃你看，我把鎚子綁在手上了！掉下去就撿不回來了。"],["player","那妳自己呢？"],["tie","對喔！那我也要綁！繩子這一頭給你，抓好喔！"]],
        "4": [["tie","那個渾天儀一圈套一圈，轉了這麼久都沒卡住！誰鑄的啊！"],["tie","我爹找了一輩子天上掉下來的鐵。這裡離天這麼近，總該有一塊吧。"]],
        "deep": [["tie","石頭燒成這樣都沒裂！少掌櫃，我敲一小塊帶回去好不好？"],["player","燒石頭的那一位要是還沒走遠呢？"],["tie","那我不敲，我用撿的！"]],
      },
      hulao: {
        "1": [["tie","地上全是斷掉的槍頭跟箭鏃，這要打多少啊？當年那些鐵匠，一定連放下鎚子的工夫都沒有。"]],
        "2": [["tie","燒了一千年！它都燒什麼啊？我的爐子一個晚上就要添三次炭。"],["player","這種火妳別想帶回去。"],["tie","問一下嘛，又沒有說要帶走。"]],
        "3": [["tie","那些弩弦繃了一千年都沒有放。這樣放著，弓臂是會壞掉的。"],["player","壞了不是更好？"],["tie","……對喔。可是做弩的人看到，會心疼死吧。"]],
        "4": [["tie","好長的戟！桿子打得這麼直，一整爐鐵就只夠燒一次！好想摸一下喔！"],["player","人家舞得正兇，妳怎麼摸？"],["tie","那我先把樣子記起來！"]],
        "deep": [["tie","帳角有座小爐子，修兵器用的。鎚子還掛在上面。"],["player","打鐵的那個人，應該也在外面那些人裡頭吧。"],["tie","嗯。……我把他的鎚子擦一擦，再掛回去。"]],
      },
      xia: {
        "1": [["tie","這裡的貝殼敲都敲不破！拿來做刀柄一定漂亮！"],["tie","浪是桃紅色的喔！我的手泡進去會不會也變紅？"]],
        "2": [["tie","桃子這麼大，核一定很硬！少掌櫃，你吃完把核給我，我要拿來墊鎚柄！"],["player","要幾顆？"],["tie","三顆！你慢慢吃，我蹲在這裡等。"]],
        "3": [["tie","跟剛出爐的鐵水一個顏色！可是摸起來是涼的。"],["player","要是真的是鐵水，妳的手就沒了。"],["tie","我有先用鎚子碰一下啊！"]],
        "4": [["tie","仙芝自己會發光耶。那這裡都不用生火了。"],["player","那妳在這裡就沒活幹了。"],["tie","……對耶。不打鐵，也不燒火，仙人每天都在做什麼啊？"]],
        "deep": [["tie","殿頂的圓口是一整塊鑿出來的！邊邊磨得好圓，連鑿子印都找不到！"],["player","妳連屋頂都要看。"],["tie","我修過客棧的屋頂啊！呃，我修的那一塊到現在還在漏水。"]],
      },
      guixu: {
        "1": [["tie","你看那些船，釘子都鏽光了！海水真狠，打鐵的看了要哭。"],["player","妳要不要撿幾根釘子回去？"],["tie","不要，一捏就碎了。我爹說船釘要多打三鎚，我還以為他騙我。"]],
        "2": [["tie","我的鎚子會不會往上掉啊？"],["player","抓緊就不會。"],["tie","我一直抓著啊！"]],
        "3": [["tie","這根骨頭裡面是空的，你敲敲看，聲音好好聽！"],["player","空的還撐得住這麼大一隻？"],["tie","就是空的才撐得住啊！我爹打的長槍，中間也是空的，反而不容易斷。"]],
        "4": [["tie","這座燈塔，白石頭的縫裡沒有抹灰漿。是一塊一塊磨到剛好，再疊上去的！"],["player","浪這麼大，打不壞？"],["tie","打不壞！石頭咬著石頭，浪越大咬得越緊！"]],
        "deep": [["tie","連水都不動了。少掌櫃，你聽得到我講話嗎？聲音都悶在這裡。"],["player","聽得到。妳想說什麼就說。"],["tie","那就好。你要一直聽得到喔。"]],
      },
      jing: {
        "1": [["tie","鏡子裡有一把劍，我沒打完的那把。……別催啦，我會打完的。"],["player","鏡子裡有這麼多個妳，要是一起打呢？"],["tie","那一定很快！不對，每一個都會來搶我的鎚子！"]],
        "2": [["tie","那間客棧的後院有沒有我的爐子？我要去看！"],["player","要是真的有呢？"],["tie","看它的火有沒有我的旺！我猜一定沒有！"]],
        "3": [["tie","戲台的木頭都爛了，人還站在上面。當年沒講的話，現在講還有人聽得到嗎？"],["player","妳想跟誰說？"],["tie","跟我爹啊。我每次都只說「我去打鐵了」。……我很喜歡打鐵，這句沒跟他說過。"]],
        "4": [["tie","鏡子都裂成這樣了還掛著！裂掉就要回爐重打啊！"],["player","鏡子要怎麼回爐？"],["tie","磨成粉再燒一次！……裡面的人要是也能重來就好了。"]],
        "deep": [["tie","怎麼全是白的！還好我手上有燙疤，一摸就知道是我！"],["tie","這條是第一次拿火鉗。這條是偷吃烤地瓜。這條……這條是你啦！突然叫我，嚇我一跳！"],["player","……對不起。"]],
      },
      yunque: {
        "1": [["tie","這個燈座的銅打得好細！你看底下，看不到的地方也刻了花！"],["player","看不到還刻它做什麼？"],["tie","因為做的人自己知道啊！我爹也這樣！"]],
        "2": [["tie","柱子上有閃電！聽說被雷打過的鐵會變硬，我早就想試試看了！"],["player","妳要拿什麼去試？"],["tie","……我的鎚子。不行不行，當我沒說。"]],
        "3": [["tie","這些銅壺沒有一只生鏽，做壺的人手藝真好！"],["tie","你看這個壺嘴，跟頭髮一樣細。鑽歪一點點就整只重來。我鑽過，鑽壞了十一只。"]],
        "4": [["tie","樓頂有個木架子，上面的銅鉤是整塊打出來的，沒有接縫！"],["tie","鉤子裡面都磨亮了。以前掛在這裡的東西不重，掛了好多年喔。"]],
      },
      jie: {
        "1": [["tie","這塊鐵我打過！連火星往哪邊濺都一樣。好怪喔。"],["player","妳也覺得這個早晨過了不只一次？"],["tie","嗯。可是每次開爐，我還是會先笑一下。"]],
        "2": [["tie","我的碗怎麼還是滿的？我明明吃了三口！"],["player","我看著妳吃的。"],["tie","你看，又滿了！不吃了。怎麼吃都不會少，飯都不香了。"]],
        "3": [["tie","這麼多書一本都沒有寫名字。這要怎麼找啊？"],["tie","窗戶外面那個，不是天吧？少掌櫃，你不要靠太近喔。"]],
        "4": [["tie","後院沒有打鐵的聲音。爐子一定是冷的，我不要過去看。"],["player","回到客棧，妳愛打多久就打多久。"],["tie","你說的喔，不准嫌我吵！"]],
        "5": [["tie","這麼大的琉璃，誰吹出來的啊！我爹要是看到，一定繞著它走三圈。"],["tie","少掌櫃，沙子還剩多少我不管，反正我跟你一起走到最後！"]],
      },
    },
    xuan: {
      market: {
        "gate": [["xuan","少掌櫃等等，貧道先給土地公上炷香。師父說，踩了別人的地頭要先跟人家打聲招呼。"],["player","那{你}上次去亂葬崗，打過招呼沒有？"],["xuan","……那次走得急，忘了。結果貧道一整晚一步都沒敢挪。"]],   // v159：村口第一次同行
        "dock": [["xuan","碼頭水氣重，半夜最招水鬼。少掌櫃，站到貧道後面來。"],["player","補網的老伯說，他在這條河上撐了四十年船，連半隻水鬼都沒見過。"],["xuan","那、那是今天貧道來了，水鬼不敢出來！"]],   // v159：碼頭第一次同行
        "1": [["xuan","肉包！還有糖糕！……咳，貧道是來觀人間煙火的。這也是修行，修行。"],["player","{妳|你}的口水快滴到道袍上了。"],["xuan","那、那是露水！"]],
      },
      river: {
        "1": [["xuan","水邊陰氣重，貧道先畫張符貼著。順便，咳，看看溪裡有沒有魚。"],["xuan","師父說過出家人不可以殺生。貧道就看看，真的只是看看！"]],
      },
      quarry: {
        "1": [["xuan","礦坑深處有股濁氣。少掌櫃，貧道的符先借你一張。"],["player","這張符上面畫的是什麼？"],["xuan","鎮、鎮邪符啊！貧道畫得比較奔放而已！"]],
        "2": [["xuan","少掌櫃你聽，木樑在叫。平安符貧道有，鎮邪符也有，就是沒有叫木樑別掉下來的符。"],["player","那我們走快一點。"],["xuan","師父也是這麼說。碰到這種事，唸經不如跑。"]],
        "3": [["xuan","蘑菇會發藍光！少掌櫃，貧道的臉是不是也藍了？"],["player","很藍，像鬼一樣。"],["xuan","不、不要在這種地方說那個字！"]],
        "4": [["xuan","水晶聚靈氣！在這裡打坐一晚，抵得上在山上坐三天！"],["player","那{妳|你}留下來打坐，我們先走？"],["xuan","不、不用了！貧道跟你們走，打坐改天，改天！"]],
        "5": [["xuan","好燙！貧道的符還沒祭出去，邊角就先捲起來了！"],["player","那這張符還能用嗎？"],["xuan","能用能用，先吹兩口氣就好！"]],
        "deep": [["xuan","少掌櫃，那塊燒得通紅的黑岩，是不是在看我們？"],["player","石頭哪來的眼睛。"],["xuan","就是沒有眼睛，貧道才怕啊！"]],
      },
      tomb: {
        "1": [["xuan","貧道被困三天三夜，就是在這裡面！這次要讓它們瞧瞧貧道的道行！"],["player","玄塵，{妳|你}的腿在抖。"],["xuan","那、那是霧太冷了！"]],
        "2": [["xuan","無量天尊，無量天尊，無量天尊……少掌櫃，你怎麼不跟著唸？"],["player","我在看路。"],["xuan","那、那你看路，你那份貧道一起唸。別、別走太快！"]],
        "3": [["xuan","鬼火是沒人祭拜的孤魂，不害人的。貧道回去給它們唸段經。"]],
        "4": [["xuan","就是這裡。那三天貧道就背靠著一塊歪掉的石碑。四周沒半個人，只有烏鴉整夜整夜地叫。"],["xuan","說也奇怪，後來那兩天，那些東西圍著貧道就是不靠過來。"],["player","想不通就先記著，哪天就知道了。"],["xuan","嗯。師父也是這麼說的。"]],
        "5": [["xuan","石人石馬替主人守了幾百年的路。貧道從中間走過去，是不是該先作個揖？"]],
        "6": [["xuan","綠火是屍氣養出來的！這口棺材裡的怨氣，比外面哪一座都重！"],["player","{妳|你}符帶夠了嗎？"],["xuan","夠！……大概夠。"]],
        "deep": [["xuan","師父說這種船只渡亡魂，活人搭不得。"],["xuan","貧道想唸段經，送送搭過這艘船的人。少掌櫃，你……你站近一點，貧道才不會唸錯。"]],
      },
      fox: {
        "1": [["xuan","師父說狐仙林的妖氣最重。咦，好香！是桂花嗎？"],["player","{妳|你}是來捉妖的，還是來聞香的？"],["xuan","貧道在辨認妖氣！用、用聞的！"]],
        "2": [["xuan","是迷陣！別慌，貧道有羅盤。咦，針怎麼在轉圈？那、那貧道跟著你走！"]],
        "3": [["xuan","這麼多狐火，沒有一團帶煞氣。跟師父講的不一樣啊。"]],
        "4": [["xuan","狐狸也給家裡人立墳、種花啊。無量天尊，在這裡貧道就不畫符了。"]],
        "5": [["xuan","一條紅繩就是一個願。掛了這麼多年，守在這裡的那位，得聽多少人許願啊。"],["player","{妳|你}倒是替妖怪說起話來了。"],["xuan","師父說過，妖也分好壞。貧道那時候光顧著點頭，沒聽懂。"]],
        "deep": [["xuan","雪地上沒有腳印。少掌櫃，剛剛是不是有誰從這裡走過去？"],["player","妖怪？"],["xuan","……不太像。倒像有誰站在這裡等，等了好多年，也沒人來找。"]],
      },
      mech: {
        "1": [["xuan","機關沒有魂魄，貧道的符咒治不了它們。少掌櫃，這裡就靠你了。"],["player","那{妳|你}至少不要亂踩石板。"],["xuan","貧道哪有……啊，又陷下去一塊。"]],
        "2": [["xuan","少掌櫃，貧道跟最左邊那一尊對看到現在，它都沒有眨眼。"],["player","它是銅做的，眨什麼眼。"],["xuan","可是貧道有眨啊。貧道閉眼那一下，怎麼知道它有沒有跟著眨？"]],
        "3": [["xuan","一座水車推著整座地宮轉，半點法術都沒用上。比貧道的法術厲害多了。"]],
        "4": [["xuan","牆上貼了張黃紙，貧道還以為是符。湊近一看，是採買的單子。鹽兩斤、麵粉五斤。"],["xuan","……他還想著要回家煮飯的。"]],
        "deep": [["xuan","齒輪全都朝著中間那座空台子。道觀裡空著的蒲團，也是這麼擺的。"],["player","{妳|你}要不要上去坐坐看？"],["xuan","不要！貧道頭皮都麻了！"]],
      },
      sword: {
        "1": [["xuan","好重的劍氣……少掌櫃先走，貧道唸幾遍清心咒，站穩了就來。"],["xuan","主人都不在了，劍還替他們站在這條山道上。"]],
        "2": [["xuan","坑底有劍在響。師父說器物用久了會有靈，那這一坑得有好幾萬個啊！"],["player","那{妳|你}的桃木劍也有靈嗎？"],["xuan","它、它還年輕，還沒開口說過話！"]],
        "3": [["xuan","水底躺著這麼多斷劍，貧道替它們唸一段經吧。"],["player","劍也聽得懂經嗎？"],["xuan","不知道。唸錯了它們也不會說出去。"]],
        "4": [["xuan","怪了，貧道的符一靠近那柄巨劍，自己就裂了。"],["player","那是什麼意思？"],["xuan","人家不喜歡被貼東西。貧道跟它道過歉了。"]],
        "deep": [["xuan","少掌櫃，貧道的清心咒唸到第幾遍了？"],["player","{妳|你}唸到一半，打了個噴嚏。"],["xuan","那不算，那不算。從頭開始。"]],
      },
      star: {
        "1": [["xuan","在這裡卜卦特別準！貧道算到了，今晚的宵夜是肉包！"],["player","這一卦是{妳|你}的肚子算的吧。"],["xuan","卦象就是這麼說的！這是天意，貧道也沒辦法啊！"]],
        "2": [["xuan","糟了，湖裡也有星星，天上也有星星。貧道這一卦該看哪一邊？"],["player","兩邊都看看？"],["xuan","兩邊都看了。一邊說今晚有口福，一邊說會拉肚子。"]],
        "3": [["xuan","腳、腳下是銀河！無量天尊，無量天尊。貧道貼著牆走就好，不、不用扶！"],["player","那{妳|你}抓著我袖子的手可以放開嗎？"],["xuan","……再借貧道抓一下。"]],
        "4": [["xuan","師父說星宿各有靈獸守著。這麼高的台子，守在上頭的那一位，貧道看不好惹。"]],
        "deep": [["xuan","天河斷了，星光直往下掉。無量天尊，怎麼一點風都沒有。"],["player","沒有風不好嗎？"],["xuan","沒有風，貧道的符就飄不起來。沒事，貧道用丟的。"]],
      },
      hulao: {
        "1": [["xuan","這麼多亡魂。今晚不睡了，貧道給他們誦一夜的經。"],["player","攢了一千年的亡魂，{妳|你}誦一夜哪誦得完。"],["xuan","那就分成很多夜誦！貧道別的沒有，就是有空！"]],
        "2": [["xuan","火裡面有人影，一個接著一個在排隊。"],["player","他們在做什麼？"],["xuan","看不清楚。有一個對貧道點頭，貧道也趕緊點回去。"]],
        "3": [["xuan","貧道胸口悶得很。這裡的怨氣進得來，出不去。"],["xuan","牆上要是能開扇窗就好了。貧道說真的，開一扇窗，他們就散了。"]],
        "4": [["xuan","樓上有人在月下舞戟……那不是普通的亡魂，執念深得嚇人。"],["player","{妳|你}不是帶了安魂符？"],["xuan","那、那也要貧道貼得到他身上才行啊！"]],
        "deep": [["xuan","少掌櫃，這些兵還守著帳子，貧道想替他們上一炷香。"],["xuan","香只剩三枝了。一枝給將軍，兩枝給外面的人，這樣分可以嗎？"]],
      },
      xia: {
        "1": [["xuan","傳說中的仙島！師父，弟子比您先上來了！"],["player","{妳|你}師父沒有來過嗎？"],["xuan","他老人家每次說到這裡就打住，叫貧道下次再聽。好啊，他是編不下去了！"]],
        "2": [["xuan","蟠、蟠桃！咳，貧道是說，這是天地靈氣結成的果子，值得參悟。"],["player","用嘴巴參悟？"],["xuan","參、參悟的法門本來就多，用吃的也算一種！"]],
        "3": [["xuan","成仙的路這麼濕的嗎？貧道的道袍都擰得出水了。"],["player","{妳|你}的符呢？"],["xuan","……糊成一團了。貧道看看，這一團是平安符，還是催財符？"]],
        "4": [["xuan","瑤池！書上寫的是真的！貧道現在就寫信告訴師父！"],["player","先別靠近，水底下有影子。"],["xuan","……那、那信晚一點再寫。"]],
        "deep": [["xuan","這麼大一座殿，一個人都沒有，香火氣也聞不到。仙人們都去哪裡了？"],["player","出門了吧。"],["xuan","那也該留一張字條嘛。貧道的師父去鎮上買豆腐，都會在門上貼一張。"]],
      },
      guixu: {
        "1": [["xuan","這麼多船，這麼多人，都沉在這裡。貧道帶的往生符不夠用了。"],["xuan","船艙裡那盞燈還亮著。船上有人，還不曉得自己已經走了。"]],
        "2": [["xuan","師父沒教過這個，宮殿在頭頂上，貧道該往哪邊拜？"],["player","{妳|你}先顧好自己，別被沖上去。"]],
        "3": [["xuan","無量天尊，牠都死了這麼久，還讓路給我們走。"],["player","那{妳|你}唸段經給牠？"],["xuan","要。咳，貧道只會唸給人的，牠應該不會介意吧？"]],
        "4": [["xuan","底下有東西在翻身。貧道的羅盤針整根彎掉了。"],["player","回去賠{妳|你}一個新的。"],["xuan","那、那貧道要開過光的！"]],
        "deep": [["xuan","這麼深的地方，連陰氣都靜下來了。"],["player","那不是很好嗎？"],["xuan","不好！貧道這張符，該貼在前面，還是貼在自己身上？"]],
      },
      jing: {
        "1": [["xuan","有一個貧道，還穿著山上的舊道袍。"],["xuan","那是貧道偷溜下山的前一晚。要下山這件事，貧道沒敢跟師父說。"]],
        "2": [["xuan","貧道在這裡畫符，是不是也要倒著畫？"],["player","{妳|你}正著畫都是歪的了。"],["xuan","那是貧道的筆不好！"]],
        "3": [["xuan","這個比怨氣還難化解。貧道的符沒有一張能叫人「開口」。"]],
        "4": [["xuan","貧道唸了一段經，裡面的人一句都聽不進去。"],["xuan","師父說執念只能靠自己放下。到底怎麼放，他老人家可沒說。"]],
        "deep": [["xuan","一片白，貧道連自己的道號都差點想不起來。"],["player","玄塵。"],["xuan","對！玄塵！少掌櫃，你走幾步就叫貧道一聲！"]],
      },
      yunque: {
        "1": [["xuan","無量天尊！師父說修道的人最後都想來這裡。貧道的道行還沒到，人先走上來了！"],["player","要不要寫信跟{妳|你}師父說？"],["xuan","不行。他老人家一輩子就想上來看一眼，貧道要當面說給他聽。……還要說得辛苦一點。"]],
        "2": [["xuan","雷！無量天尊！師父說做了虧心事才怕打雷，貧道只是偷吃過供果！"],["player","柱子上的閃電又不認人，{妳|你}離遠一點。"]],
        "3": [["xuan","貧道聽來聽去，還是算不出現在是什麼時辰。"],["player","{妳|你}不是會看天色嗎？"],["xuan","這裡的天從剛才到現在動都沒動。貧道看，還是問肚子比較準。"]],
        "4": [["xuan","貧道還以為上面住著神仙。結果沒有神像，也沒有香爐。"],["player","失望了？"],["xuan","有一點。也好啦，貧道練了一路的見面詞，早忘了一半。"]],
      },
      jie: {
        "1": [["xuan","這一卦貧道以前算過，卦象一模一樣。……連著好幾次都一樣，那就不是巧合了。"],["player","{妳|你}的卦難得這麼準。"],["xuan","貧道寧願這一卦是不準的。"]],
        "2": [["xuan","咳，貧道面前這籠肉包，也一直是滿的。"],["xuan","吃不完的肉包就在眼前，貧道居然一個都不想拿。"]],
        "3": [["xuan","這麼多書，書脊上一個字都沒有。貧道抄經再懶，也會寫上經名。"],["player","那{妳|你}幫它們寫上去？"],["xuan","貧道的字還是不要好了。別人會以為是符。"]],
        "4": [["xuan","沒有鬼氣，也沒有人氣。貧道手上這張符不知道要貼哪裡。"],["player","沒有人，那桌子是誰擦的？"],["xuan","貧道不知道。貧道只知道這裡不是我們的客棧。"]],
        "5": [["xuan","少掌櫃，貧道剛才替大家算了一卦。銅錢丟出去，三枚全都立著不倒。"],["xuan","算不出來就不算了！貧道就站在少掌櫃這邊！"]],
      },
    },
    jinling: {
      market: {
        "gate": [["jinling","這條驛道走到底，就是縣城。一進城門，就看得到金鼎樓的招牌。"],["player","想家了？"],["jinling","誰想家了！我是在想，我不在，樓裡那群廚子一定在偷懶。{P}，走了啦！"]],   // v159：村口第一次同行
        "dock": [["jinling","這簍河蝦的殼還是透明的。拿來做蝦餃剛好。"],["player","那我去跟船家殺個價。"],["jinling","不准殺價！新鮮成這樣還殺，下次人家還肯把好貨留給我們？"]],   // v159：碼頭第一次同行
        "1": [["jinling","哼，夜市的攤子能有多好吃。這家的煎餃……火候嘛，還算可以。"],["player","妳這句「還算可以」，老闆聽了要放鞭炮的。"],["jinling","{P}，不准去告訴他。他會得意的。"]],
      },
      river: {
        "1": [["jinling","這裡的河蝦比縣城賣的還要新鮮。……我、我才沒有很想下去撈。"],["player","網子我帶了，喏。"],["jinling","拿來。我只是順手撈幾隻而已。"]],
      },
      quarry: {
        "1": [["jinling","髒死了，我的鞋子上全是泥。喂，{P}，你走慢一點等我啦！"],["jinling","這些石頭有什麼好撿的，撿回去又不能下鍋。"]],
        "2": [["jinling","木樑都爛了還撐著，掉下來怎麼辦。{P}，你走我旁邊，不准走遠。"]],
        "3": [["jinling","哼，還會發光。顏色這麼豔的蘑菇不能吃，連這個都不懂，就別進灶房。"],["player","我又沒有說要吃。"],["jinling","你剛才明明多看了兩眼。"]],
        "4": [["jinling","這些水晶紫得剛剛好，糖熬成這個顏色就要離火。{P}，不准笑，我在講火候！"]],
        "5": [["jinling","熱死了！這種火只會把東西燒焦，一點分寸都沒有。"],["jinling","{P}，你的汗都滴到我鞋上了，拿去擦。我、我剛好多帶了一條手巾。"]],
        "deep": [["jinling","只聽得到火在燒。灶房裡要是只剩下火聲，就是要出事了。"],["jinling","{P}，袖子捲起來。燒破了我可不幫你縫。"]],
      },
      tomb: {
        "1": [["jinling","我、我才不怕！金鼎樓的大小姐，沒必要來這種地方而已！"],["player","那妳怎麼一直踩到我的鞋跟？"],["jinling","是你走太慢了！誰跟得很緊啊！"]],
        "2": [["jinling","……喂，{P}，你說句話，隨便什麼都好。"],["player","明天早上想吃什麼？"],["jinling","哼，這種時候還問吃的。……蝦餃。"]],
        "3": [["jinling","那些鬼火，顏色跟沒調好的灶一樣，看了就不舒服。{P}，走快一點。"]],
        "4": [["jinling","……我們家的祖墳，每年清明都要擺十二道菜。"],["player","這裡連一碗飯都沒有。"],["jinling","我知道啊。{P}，我們小聲一點走過去。"]],
        "5": [["jinling","哼，人都死了，還修這麼長的墓道，擺什麼架子。"],["player","金鼎樓的大門不也挺氣派？"],["jinling","那、那是給活人走的！不准拿我們家跟這裡比！"]],
        "6": [["jinling","陪葬的箱子堆了這麼多，連一口鍋都沒有。這位將軍，生前一定吃得很隨便。"],["player","妳看人就看他吃什麼？"],["jinling","不然呢？記好，吃得隨便的人脾氣都不好。"]],
        "deep": [["jinling","……等人回來才會這樣點一盞燈。"],["jinling","{P}，我不喜歡這裡。不准問我為什麼。"]],
      },
      fox: {
        "1": [["jinling","這裡的月桂花好得不像話！我要全部摘回去。"],["player","全部？妳打算做多少桂花糕？"],["jinling","哼，有多出來的我才分你。"]],
        "2": [["jinling","煩死了，頭髮上全是霧水。……喂，{P}，手伸出來。我是怕你迷路才牽的，笨蛋。"]],
        "3": [["jinling","{P}，你看，溪水像撒了一層糖霜。……我是說看起來像，不是想嚐。"]],
        "4": [["jinling","彼岸花有毒，不能入菜。看什麼，我又沒說要拔。就讓它開著吧。"]],
        "5": [["jinling","掛了這麼多紅繩，都是來許願的人綁的。哼，有空綁繩子，不如自己動手去做。"],["player","那妳許過願嗎？"],["jinling","……小時候許過一個。就一個。{P}，你別想套我的話。"]],
        "deep": [["jinling","我、我才沒有覺得冷。"],["player","披風給妳，披著。"],["jinling","喂，是你自己要給的，我可沒開口。"]],
      },
      mech: {
        "1": [["jinling","牆裡那些銅盤子轉個不停，看得我眼睛都花了。{P}，這些機關陷阱也太煩人了！"],["jinling","地板還會陷下去！這種地方誰端得穩盤子啊。"]],
        "2": [["jinling","那些銅人站成兩排，跟金鼎樓開席前的伙計一樣。又沒有客人上門，站那麼直給誰看。"]],
        "3": [["jinling","這水車轉得倒穩。拿來磨豆漿，一個早上能磨出十桶。"],["player","妳該不會想搬回客棧吧？"],["jinling","我只是說說而已。……{P}，你覺得我們搬得動嗎？"]],
        "4": [["jinling","哼，圖紙丟得滿地都是，東西做到一半就走開。在灶房裡這是要挨罵的。"],["jinling","……工具倒是照大小排得整整齊齊。{P}，這個人做事是認真的。"]],
        "deep": [["jinling","{P}，你頭髮亂七八糟的。別動，我幫你撥一下。"],["player","謝謝。"],["jinling","不、不要謝！我只是看了礙眼！"]],
      },
      sword: {
        "1": [["jinling","一堆生鏽的劍，有什麼好看的。這裡的風倒是很乾淨。"],["jinling","雪也乾淨，化了泡茶應該不錯。{P}，帶壺了沒有？"]],
        "2": [["jinling","整個坑裡都是別人不要的劍。哼，用了一輩子的東西，說丟就丟。"],["player","捨不得丟才埋在這裡的吧。"],["jinling","哼，這樣說還差不多。"]],
        "3": [["jinling","菜刀也是，收起來之前一定要洗。{P}，客棧那把昨天沒擦乾，是誰用的？"],["player","……是我。"],["jinling","哼，我就知道。回去罰你把每一把都擦一遍。"]],
        "4": [["jinling","風這麼大，那把劍動都不動。喂，{P}，別站太靠崖邊，聽到沒有！"]],
        "deep": [["jinling","連塊能踩的平地都沒有，什麼鬼地方。"],["jinling","{P}，你走我後面。我是說……我裙子長，你幫我看著，別讓劍尖勾到。"]],
      },
      star: {
        "1": [["jinling","……這裡的星星好美。你不准說我看呆了。"],["player","我什麼都沒說。"],["jinling","你臉上明明就寫著！"]],
        "2": [["jinling","黑芝麻湯，上面撒糯米小圓子。{P}，這座湖要是做成甜湯就是這樣。"],["player","妳做的話我第一個喝。"],["jinling","誰、誰說要做給你喝了！先說好，不准剩。"]],
        "3": [["jinling","腳、腳下什麼都沒有！誰把路修成這樣的！{P}，你走外面那一側！"]],
        "4": [["jinling","銀河就從頭頂上流過去。金鼎樓的頂樓號稱看得最遠，哼，差遠了。"],["player","下次帶宵夜上來，邊吃邊看？"],["jinling","哼。宵夜我做，你帶路。"]],
        "deep": [["jinling","石頭都燒黑了，上面全是爪痕。這東西噴火不管火候，下手也沒個輕重。"]],
      },
      hulao: {
        "1": [["jinling","風好大，頭髮全亂了。{P}，你、你讓我站在你後面擋一下風。"],["player","好，妳站過來。"],["jinling","……站近一點，風會從旁邊鑽進來。"]],
        "2": [["jinling","生了火沒有人顧，最浪費了。"],["player","那妳去幫他們顧？"],["jinling","誰、誰要顧啊！我把旁邊的灰撥開而已，不然會悶住！"]],
        "3": [["player","這裡好像一口鍋。"],["jinling","你、你才是鍋裡的菜！不要亂講！"],["jinling","……{P}，我們快點走。"]],
        "4": [["jinling","樓上那個人是要舞給誰看啊。做菜也是，做得再好沒有人吃，有什麼意思。"]],
        "deep": [["jinling","……{P}，下次來，叫阿蓮多蒸兩籠饅頭。誰可憐他們了，我是看不慣。"]],
      },
      xia: {
        "1": [["jinling","這、這是傳說中的龍鬚仙蝦！金鼎樓三代人都沒見過！快，快抓！"],["player","金鈴，妳的鞋子都泡濕了。"],["jinling","鞋子不重要！{P}，左邊！牠往左邊跑了！"]],
        "2": [["jinling","拳頭大的蟠桃，皮薄得透光。{P}，這種桃子誰敢加糖，我跟誰翻臉。"]],
        "3": [["jinling","這瀑布的水氣居然是甜的。喂，幫我裝一壺回去，我要拿來蒸東西試試。"],["player","壺在妳自己的包袱裡。"],["jinling","叫你裝你就裝。"]],
        "4": [["jinling","這裡的仙芝還會發光。哼，燉成湯以後，看它還亮不亮。"],["jinling","{P}，手別伸進池子裡。被咬了我可不幫你包。……會包啦，反正你不要伸！"]],
        "deep": [["jinling","這麼大的殿，連間灶房都找不到。{P}，神仙都不吃飯的嗎？"]],
      },
      guixu: {
        "1": [["jinling","哼，不就是個大洞。這裡的貝倒是不錯，我要帶一些回去。"],["jinling","{P}，那艘沉船的船艙裡還亮著燈。是誰晚飯才吃到一半啊？"]],
        "2": [["jinling","水往上流，宮殿倒掛在頭頂上。在這種地方煮湯，湯要往哪一邊灑？"],["player","妳看什麼都想到煮東西。"],["jinling","不然你以為我是誰，{P}。"]],
        "3": [["jinling","{P}，你看骨頭縫，一點肉都沒剩。吃得比我們店裡的客人還乾淨。"],["player","妳在誇那些魚？"],["jinling","吃乾淨本來就對！剩一半的才要罵！"]],
        "4": [["jinling","這裡的風都是鹹的，頭髮黏在臉上，煩死了。"],["player","我幫妳撥開？"],["jinling","……你、你撥啊。又沒有說不可以。"]],
        "deep": [["jinling","……喂，{P}，你還在吧？"],["player","在。妳踩到我的鞋了。"],["jinling","哼。在就好。不准從我旁邊走開。"]],
      },
      jing: {
        "1": [["jinling","鏡子裡的我還在金鼎樓，一個人試菜，旁邊站的全都只會說好吃。……不准看！"],["player","現在有人敢說了。妳昨天煮的湯太鹹。"],["jinling","{P}！……哼，我知道，是我手滑多放了鹽。"]],
        "2": [["jinling","灶房裡那個我，在做什麼菜？不行，{P}，我要過去看看她的火候。"],["player","要是她做得比妳好呢？"],["jinling","不可能！如、如果真的比較好，我就偷學回來。"]],
        "3": [["jinling","……{P}，你站著不要動，聽我說一句。"],["player","好，妳說。"],["jinling","昨天那道菜你說好吃，我、我記到現在。……說完了！走！"]],
        "4": [["jinling","哼，菜出了鍋就是出了鍋，哪有重做一次的。……我說那面鏡子，不是說你。"],["player","妳也想過重來？"],["jinling","就一次！不准問我是哪一次。"]],
        "deep": [["jinling","白得跟空盤子一樣。哼，空盤子有什麼好怕的，我從小裝到大。"],["player","那妳要裝什麼？"],["jinling","你、你想吃什麼？我只是問問！"]],
      },
      yunque: {
        "1": [["jinling","這麼高的地方，蒸東西蒸不熟的。我當然知道，這是書上寫的。"],["player","妳已經說第三次「書上寫的」了。"],["jinling","……因為我蒸過了，沒有熟。不准跟別人說。"]],
        "2": [["jinling","桌上有一盤沒下完的棋，旁邊還擺著點心盤子。盤子是空的。"],["player","桌上那麼大一盤棋，妳先看盤子？"],["jinling","廚子當然先看盤子！{P}，不准笑！"]],
        "3": [["jinling","{P}，你聽，是不是哪個水缸漏了？滴得我好想去找塊布塞起來。"]],
        "4": [["jinling","連個灶都沒有，住這裡的人吃什麼？"],["player","也許他們都不用吃飯。"],["jinling","不用吃飯？那也太可憐了吧。"]],
      },
      jie: {
        "1": [["jinling","這道菜我今天早上做過。……不對，{P}，我是不是每天早上都做這一道？"],["player","天天做同一道不膩？"],["jinling","……不膩。哼，反正每次都有人吃光。"]],
        "2": [["jinling","菜不會涼，盤子不會空，這哪叫吃飯。我寧可他們嫌我煮得難吃。"]],
        "3": [["jinling","書脊上都沒有字。{P}，哪一本裡面要是有我寫的菜譜，我一定要拿回來。"]],
        "4": [["jinling","鍋子收得整整齊齊，刀也是，一把都沒少。可是一點油味都沒有。我的灶不准變成這樣。"],["player","那一回客棧就生火。"],["jinling","嗯。……{P}，你要在旁邊幫我顧著火。"]],
        "5": [["jinling","{P}，你餓不餓？……我是說，剩下的這點時間夠我再做一頓飯。"],["jinling","你給我坐下來好好吃完，聽到沒有。"]],
      },
    },
    shenyan: {
      market: {
        "gate": [["shenyan","茶棚那兩個背包袱的旅人，鞋上的泥都乾了。"],["shenyan","坐很久了。是在等天亮趕路，不是躲人。"],["player","{你}出來散步，也要先把人家看一遍？"],["shenyan","……習慣了。看完才坐得下來。"]],   // v159：村口第一次同行
        "dock": [["shenyan","棧道這兩塊木板鬆了，踩上去會翹起來。天黑容易絆倒。"],["player","{你}連木板都要管？"],["shenyan","出了事也歸我管，不如現在先管。明天我去跟里正說一聲。"]],   // v159：碼頭第一次同行
        "1": [["shenyan","夜市扒手多。少掌櫃，錢袋收好。"],["player","{妳|你}是來逛夜市的，還是來巡邏的？"],["shenyan","……逛。順便巡邏。"]],
      },
      river: {
        "1": [["shenyan","十七年前，我也在這條河邊等弟弟回家。"],["shenyan","那天我等到月亮都偏西了。"]],
      },
      quarry: {
        "1": [["shenyan","石場上有新的腳印。有人先來過。"],["shenyan","石料也少了幾塊。回去記一筆。"]],
        "2": [["shenyan","鎬頭丟在地上，火把燒到一半就扔了。"],["shenyan","走得這麼急，不是正常收工。"],["player","{妳|你}不要嚇我。"]],
        "3": [["shenyan","這條河的水沒有聲音。有人掉下去，上面聽不到。"],["shenyan","少掌櫃，你走靠牆這邊。"]],
        "4": [["shenyan","水晶會發光，不用拿火把。兩隻手都空得出來。"],["player","這麼漂亮的水晶，{妳|你}只想到這個？"],["shenyan","嗯。就這個。"]],
        "5": [["shenyan","這裡很熱。"],["shenyan","鎮上的老礦工說過，底下的石頭會自己站起來。我當時沒有寫進卷宗。"]],
        "deep": [["shenyan","少掌櫃，往我這邊站。你腳邊那塊石頭是鬆的。"],["player","{你}怎麼看出來的？"],["shenyan","別的石頭縫都是黑的，只有那一塊的縫是紅的。"]],
      },
      tomb: {
        "1": [["shenyan","這裡……我查了七年。這一次一定要查到底。"],["shenyan","牌坊上剩下的那幾個字，我閉著眼睛都描得出來。"]],
        "2": [["shenyan","當年搜山的人只搜到這片林子外面，就說天黑了。"],["shenyan","天是黑了。可是他們每個人手上，都有一支火把。"],["shenyan","……走吧，進去。"]],
        "3": [["shenyan","鬼火不會留腳印。我找的是會留腳印的東西。"],["player","那我幫{妳|你}看地上。"],["shenyan","……多謝。"]],
        "4": [["shenyan","這裡的土丘，我一座一座數過。"],["shenyan","今天沒有多出來。我每次來都先數這個。"]],
        "5": [["shenyan","石人石馬全部面朝裡面。"],["shenyan","守墓的石像，防的不是外面進來的人。"],["player","那防什麼？"],["shenyan","進去就知道了。"]],
        "6": [["shenyan","陪葬的箱子別碰。拿了裡面的東西，就是贓物。"],["player","墓主人又沒說不行。"],["shenyan","……棺蓋剛才動了一下。他要說了。"]],
        "deep": [["shenyan","岸邊的泥地上有很多腳印，全都是往船上走的。"],["player","有沒有走回來的？"],["shenyan","……一個都沒有。你站到我後面來。"]],
      },
      fox: {
        "1": [["shenyan","這片林子不歸縣衙管。也好，少寫一份公文。"],["player","那{你}今天算是休假嗎？"],["shenyan","……算吧。今天陪你出來走走。"]],
        "2": [["shenyan","每一根竹子都長得一樣。我刻個記號。"],["player","{妳|你}的記號，前面那一根也有。"],["shenyan","……那一個不是我刻的。"]],
        "3": [["shenyan","這些狐火摸起來不燙手。"],["shenyan","……我只是確認一下，不是在玩。"]],
        "4": [["shenyan","石像擦得很乾淨，花也有人照顧。"],["shenyan","腳步放輕。這裡是人家的祖墳。"]],
        "5": [["shenyan","紅繩上寫的都是願望。別人的私事我不看。"],["player","{妳|你}剛才停了一下。"],["shenyan","……有一條上面寫著「把人找回來」。字很舊了。"]],
        "deep": [["shenyan","這裡有一塊雪壓得特別實，是很重的東西站過的。"],["player","多重？"],["shenyan","大概跟一棵樹差不多。"]],
      },
      mech: {
        "1": [["shenyan","機關陷阱比盜賊還難防。少掌櫃，你走我踩過的地方。"],["player","{妳|你}怎麼知道哪一塊可以踩？"],["shenyan","不知道。所以我先踩。"]],
        "2": [["shenyan","兩排銅人，左邊十二個，右邊十一個。"],["shenyan","少掉的那一個去了哪裡，要先弄清楚。"]],
        "3": [["shenyan","這些水是從礦坑那條暗河引過來的。"],["shenyan","三百年前動這麼大的工程，沒有報備過。"]],
        "4": [["shenyan","爐火還燒著。三百年沒有人添柴，這說不通。"],["player","也許這裡的東西會自己做事。"],["shenyan","那更要小心。"]],
        "deep": [["shenyan","齒輪全部朝著同一個地方。有東西在那裡看著整座地宮。"],["player","也在看我們？"],["shenyan","應該是。別離開我三步以外。"]],
      },
      sword: {
        "1": [["shenyan","這麼多沒有主人的劍。放在縣城，得一柄一柄登記入庫。"],["player","那{妳|你}要登記到明年了。"],["shenyan","嗯。所以今天先不登記。"]],
        "2": [["shenyan","坑底有劍在響。"],["shenyan","沒有人碰，它自己響。卷宗上我不知道要怎麼寫。"]],
        "3": [["shenyan","池邊這塊石頭特別平。來洗劍的人，都蹲在這裡。"],["shenyan","蹲到石頭都磨平了。捨不得的人動作都慢。"]],
        "4": [["shenyan","崖邊沒有欄杆，也沒有繩子。"],["player","在這種地方立欄杆，會很奇怪吧。"],["shenyan","一年摔下去一個人就不奇怪了。你站進來。"]],
        "deep": [["shenyan","這裡的劍尖全部朝著上面。"],["shenyan","防的是從上面下來的人。……也就是我們。"]],
      },
      star: {
        "1": [["shenyan","今晚不辦案。看一會兒星星吧。"],["player","難得{妳|你}肯休息。"],["shenyan","嗯。休息到這段台階走完。"]],
        "2": [["shenyan","這種地方，一個人來會待很久。"],["player","{妳|你}一個人來過嗎？"],["shenyan","沒有。今天有你在，待一會兒就走。"]],
        "3": [["shenyan","這條棧道的腳下是空的。"],["shenyan","少掌櫃，手給我。……為了安全。"],["player","我又沒有說什麼。"]],
        "4": [["shenyan","這麼高的地方，鎮上的燈一盞都看不到了。"],["shenyan","台上有呼吸聲，很重。不是風。"]],
        "deep": [["shenyan","這裡只有來的腳印，沒有回去的。"],["player","腳印是誰的？"],["shenyan","四隻腳，很大。牠沒有走。……牠還在這裡。"]],
      },
      hulao: {
        "1": [["shenyan","古戰場跟查案一樣。不是你的東西，別碰。"],["shenyan","地上的旗子也別碰。它們還有主人。"]],
        "2": [["shenyan","守烽火台的人，大概還沒有接到撤防的命令。"]],
        "3": [["shenyan","這裡四面都是牆，只有一個出口。"],["shenyan","弩還架在牆頭上。少掌櫃，不要站在正中間。"],["player","{妳|你}這樣說，我更不敢動了。"]],
        "4": [["shenyan","樓上有人在舞戟。"],["shenyan","算半夜擾民。可是這裡沒有住人，我管不了他。"],["player","原來{妳|你}也有管不了的事。"]],
        "deep": [["shenyan","帥案上是空的。沒有命令也沒有飯吃，他們還守著。"],["shenyan","……這種人我不想抓，也不想趕。"]],
      },
      xia: {
        "1": [["shenyan","仙島沒有王法。那就由我來守規矩。"],["player","一個人都沒有，{妳|你}要守給誰看？"],["shenyan","守給我自己看。"]],
        "2": [["shenyan","蟠桃先別摘。不知道是誰種的。"],["player","要是沒有主人呢？"],["shenyan","……那先記我帳上。以後有人來問，我賠。"]],
        "3": [["shenyan","石階濕，容易滑。我走外側，你走裡面。"],["shenyan","……霞光照在水上很好看。這一句不用記。"]],
        "4": [["shenyan","亭子裡沒有茶具，地上沒有腳印。很久沒有客人了。"]],
        "deep": [["shenyan","殿裡沒有人。地上有一塊比較乾淨，以前放過琴。"],["player","{妳|你}怎麼看得出來？"],["shenyan","四個腳印是琴架的。坐的人很輕，坐了很久沒有換過位置。"]],
      },
      guixu: {
        "1": [["shenyan","這種地方最適合藏東西，丟下去沒有人找得到。我得記上一筆。"],["shenyan","那邊的船艙還亮著燈。等一下我去敲門。"]],
        "2": [["shenyan","現場圖畫不了。我分不出哪一邊是上面。"]],
        "3": [["shenyan","光是一根肋骨，就比城門還要高。"],["shenyan","這麼大的東西死在這裡，沒有人報過案。"],["player","誰會替鯨魚報案？"],["shenyan","……也是。"]],
        "4": [["shenyan","底下有東西在翻身。動作很慢，一點也不急。不急的最難對付。"]],
        "deep": [["shenyan","這種地方要是藏了人，一百年也查不到。跟緊我，不要離開我的燈。"]],
      },
      jing: {
        "1": [["shenyan","鏡子裡是我沒破的那件案子。……我每天都在想它，不差這一面鏡子。"],["shenyan","少掌櫃，你不用陪我看。往前走吧。"]],
        "2": [["shenyan","街道是反的，門牌也是反的。"],["shenyan","客棧門口的燈一樣亮。這個我認得。"]],
        "3": [["shenyan","台上的人，說的是當年沒有說出口的話。"],["shenyan","我不聽。偷聽來的話，不能算證詞。"],["player","那{妳|你}怎麼走這麼慢？"]],
        "4": [["shenyan","到處都是「如果那時候」。"],["shenyan","這句話我說了十七年。它們說得還沒有我熟。"]],
        "deep": [["shenyan","……少掌櫃，你說一下我長什麼樣子。"],["player","眉頭皺著，話很少，腰牌擦得很亮。"],["shenyan","嗯。那還是我。"]],
      },
      yunque: {
        "1": [["shenyan","台階上一級一盞燈，沒有點燈的人。我不知道該找誰問話。"],["shenyan","先往上走吧。上面總該有個管事的人。"]],
        "2": [["shenyan","棋下到一半，兩張椅子都往後拉開了。"],["shenyan","兩個人是一起站起來走的，沒有打鬥的痕跡。"],["player","一盤棋而已，{妳|你}別當案子辦。"]],
        "3": [["shenyan","大部分的壺都乾了，只有這幾只還在滴。"],["shenyan","有人每天晚上來添水，只添這幾只。我想不出理由。"]],
        "4": [["shenyan","樓是空的。地上沒有灰。"],["shenyan","有人天天上來，可是不住這裡。"]],
      },
      jie: {
        "1": [["shenyan","每一樣東西都在原位。太準了。有人照著樣子重新擺過。"],["player","{妳|你}發現什麼了？"],["shenyan","每一扇門後面，你都把門口那塊抹布掛反了。十幾次，沒有一次掛對。"]],
        "2": [["shenyan","這些客人我都認得，每一位都問過話。"],["shenyan","可是我在客棧只待了一年。問不了這麼多人。"]],
        "3": [["shenyan","這些書跟沒寫完的卷宗一樣，封面都還沒填。"],["shenyan","我不喜歡沒有結的案子。別人替我結也不行。"]],
        "4": [["shenyan","桌子有人擦過。"],["player","誰擦的？"],["shenyan","……擦法跟你一樣，先擦桌角。"]],
        "5": [["shenyan","我查過的案子，每一樁都有個了結。這一樁拖得最久。"],["shenyan","少掌櫃，還有什麼事沒辦，現在告訴我。都記我帳上。"]],
      },
    },
    ruyan: {
      market: {
        "gate": [["ruyan","少掌櫃你看，告示牌上有人在尋貓：「小花，三花貓，右耳缺一角，愛吃魚頭。」連愛吃什麼都寫了，真可憐。"],["player","妳要幫忙找嗎？"],["ruyan","要啊。找到了就是一段好書，叫《三花貓夜走桃溪村》。嘻，先把貓找到再說。"]],   // v159：村口第一次同行
        "dock": [["ruyan","那位補網的老伯在河上撐了四十年船。少掌櫃，我想去跟他換故事。"],["player","換？"],["ruyan","我說一段，他說一段，誰都不吃虧。四十年的河上故事呢，今晚能換到三個，我就賺了。"]],   // v159：碼頭第一次同行
        "1": [["ruyan","夜市可是說書人的寶庫，隨便一個攤子後頭，都藏著一段故事！"],["ruyan","少掌櫃，你請我吃一串糖葫蘆，我就說一個給你聽。"],["player","是妳自己想吃吧。"]],
      },
      river: {
        "1": [["ruyan","月亮底下的溪邊，最適合說才子佳人的段子了……少掌櫃，你臉紅什麼？"],["player","哪有，月光照的。"],["ruyan","嘻，月光是白的，照不出紅色來喔。"]],
      },
      quarry: {
        "1": [["ruyan","礦工的鬼故事，我收集了十七個！少掌櫃，挑一個？"],["player","最不可怕的那一個。"],["ruyan","那就第十七個。前面十六個，我自己都不敢在這裡說。"]],
        "2": [["ruyan","礦車還停在鐵軌上呢。第三個故事，就是從一輛自己會動的礦車說起的。"],["ruyan","……少掌櫃，那輛礦車剛才是不是動了一下？"]],
        "3": [["ruyan","會發藍光的蘑菇！這個寫進書裡，聽的人一定說我瞎編。"],["player","妳本來就常常瞎編。"],["ruyan","什麼瞎編，那叫潤色！"]],
        "4": [["ruyan","哇，好亮，本子不用湊到火把旁邊了。"],["ruyan","少掌櫃你站著別動，臉再偏一點。嗯，水晶的光照得剛剛好，這一幕我要記下來。"]],
        "5": [["ruyan","好熱，我的墨都要乾了。"],["ruyan","老礦工說過，深淵底下的石頭有脾氣。這一回我站遠一點說。"]],
        "deep": [["ruyan","只剩下火燒的聲音。這種安靜的場面，說書最難說了。"],["ruyan","我一停下來，台下的人還以為我忘詞了。"]],
      },
      tomb: {
        "1": [["ruyan","鎮北將軍的傳說，我說了上百場，墓倒是頭一回見到真的！"],["ruyan","牌坊上的字都看不清楚了。沒關係，我書裡寫得比它清楚。"]],
        "2": [["ruyan","少掌櫃，說書說到這種林子，下一句一定是「忽然」。"],["player","拜託，別在這裡說那兩個字。"],["ruyan","噗，好啦，留到明晚說書再用。"]],
        "3": [["ruyan","鬼火跟我書裡說的不一樣。人家又沒有追人，就在那裡晃。"],["ruyan","我冤枉它們好多年了。"]],
        "4": [["ruyan","這裡的墳連一塊碑都沒有。"],["ruyan","沒有留下名字，也沒有人替他們說故事。我記幾筆吧，總比一個字都沒有好。"]],
        "5": [["ruyan","石人石馬排得好整齊，就等將軍點名了。"],["ruyan","我說了上百場，場場都說他愛兵如子。這一句可別說錯了。"]],
        "6": [["ruyan","那麼大一口青銅棺材！我書裡只敢說是楠木的。"],["player","妳在改稿？"],["ruyan","趁正主還沒出場，趕快改嘛。"]],
        "deep": [["ruyan","一條河，一盞燈，一艘空船。這一段不用我開口，擺著就夠嚇人了。"],["ruyan","可惜船夫不在。這些年載過誰，他們在船上都說些什麼，我真想問問他。"]],
      },
      fox: {
        "1": [["ruyan","狐仙娶親、狐仙報恩、狐仙鬥法……今晚看到的，夠我說三個月！"],["player","狐仙都還沒出來呢。"],["ruyan","噓，主角都是最後才上場的。"]],
        "2": [["ruyan","糟了，我們剛剛是從哪裡進來的？"],["player","狐仙的故事，妳不是最熟嗎？怎麼不認得路？"],["ruyan","書裡迷路的都是書生，說書人要怎麼走出去，我可沒寫過。"]],
        "3": [["ruyan","溪水像撒了一把星星。少掌櫃，這一句聽的人會不會嫌太甜？"],["player","妳平常說的比這個甜多了。"]],
        "4": [["ruyan","這麼多小小的墳，每一座前面都有花。"],["ruyan","狐狸也會好好送走自己的同伴呢。這一段我不加油添醋，照實說。"]],
        "5": [["ruyan","有懸崖，有風，還有滿樹的燈籠。這麼好的台子，就缺一個說書的。"],["player","那妳來一段？"],["ruyan","不敢不敢。這裡的主人聽過的故事比我多，會挑我錯的。"]],
        "deep": [["ruyan","戲散場很久了，戲台還有人在掃。這裡就像這樣。"]],
      },
      mech: {
        "1": [["ruyan","「偃師造人」這一段我還當是前人瞎編的。得回去重寫了。"],["ruyan","哎呀，地板會陷下去！少掌櫃，扶我一下。"]],
        "2": [["ruyan","兩排銅人站得跟戲台上的龍套一樣。"],["ruyan","少掌櫃，你猜主角一出場，它們會不會就動起來？"],["player","我們不是主角就好。"],["ruyan","可惜啊，少掌櫃，你就是主角。"]],
        "3": [["ruyan","水聲這麼大，我的嗓子今天算是白養了。"],["player","妳說什麼？"],["ruyan","你看，就是這樣。"]],
        "4": [["ruyan","圖紙畫到一半，機關人也做到一半。"],["ruyan","做的那個人是出門去了，還是沒能回來呢？這個扣子先留著，以後再解。"]],
        "deep": [["ruyan","中間那個圓台空著。戲台上替角兒留的位子，就是這個樣子。"],["ruyan","……空著的戲台，我以前也看過一個。算了，不說這個。"]],
      },
      sword: {
        "1": [["ruyan","這一段得放慢了說：「劍冢這個地方，三百年來，沒有人踏進去過……」"],["player","我們不是正在踏進去嗎？"],["ruyan","噓，踏進去的事，留到下一句才說。"]],
        "2": [["ruyan","一整坑的劍，一柄就是一個人。"],["ruyan","這麼多人的故事，我說一輩子也說不完。不甘心。"]],
        "3": [["ruyan","埋劍以前要先洗劍啊。"],["ruyan","跟角兒卸妝一樣，卸乾淨了，才算真的下了台。"]],
        "4": [["ruyan","聽說崖上有東西守了很多年，沒等到對手。連個喝倒彩的都沒有，怪寂寞的。"]],
        "deep": [["ruyan","風一吹，滿地的斷劍都在響。你聽，滿堂彩呢。"],["ruyan","滿場叫好，就是沒有一個人在笑。"]],
      },
      star: {
        "1": [["ruyan","摘星台的故事，往後世上只有我能說。誰叫只有我來過！"],["player","我不是也來了？"],["ruyan","你是我書裡的人物，書裡的人不能自己跑出來說書。"]],
        "2": [["ruyan","湖裡的星星比天上還多。"],["ruyan","少掌櫃，你撈一顆給我，我拿它當下一回的彩頭。"]],
        "3": [["ruyan","腳、腳底下是銀河！少掌櫃你走前面，我負責記。"],["player","可是妳寫的字一直在抖。"],["ruyan","那不是抖，那是我的筆法！"]],
        "4": [["ruyan","銀河從頭頂流過去。這一句不用改，照著說就夠了。"],["player","難得妳也有不用改的時候。"],["ruyan","遇到真的就不用改了。平常改來改去，就是沒看過真的嘛。"]],
        "deep": [["ruyan","天河到這裡就斷了，水變成星光往下掉。"],["player","這一段回去怎麼說？"],["ruyan","說到這裡，停。看官回家躺在床上，自己會把後面想完，想得比我說的還好。"]],
      },
      hulao: {
        "1": [["ruyan","這一回叫《夜探古關》。少掌櫃，書裡的主角就是你，走前面點。"]],
        "2": [["ruyan","這就是燒了一千年都沒有熄的烽火啊。"],["ruyan","點火的人沒想到吧，最後等來一個說書的。"]],
        "3": [["ruyan","說書的最怕這種地方，主角想脫身，連個扣子都找不到。"]],
        "4": [["ruyan","這個身段，比戲班的武生還好看……"],["player","千萬別叫好，樓上的人聽得見。"],["ruyan","我知道，我忍著呢。"]],
        "deep": [["ruyan","說書說到這種地方，天一亮援軍就趕到了。"],["ruyan","可是這張桌子空了一千年。……這一段，我說不下去。"]],
      },
      xia: {
        "1": [["ruyan","仙島！壓軸的大戲來了！糟糕，本子不夠寫。"],["player","那妳把字寫小一點。"],["ruyan","這麼漂亮的桃紅色浪花拿來寫小字，多委屈它。"]],
        "2": [["ruyan","書裡說，吃一顆蟠桃能多活三百年。"],["ruyan","少掌櫃，你先吃，我看看是不是真的。"],["player","妳拿我試毒啊。"]],
        "3": [["ruyan","這個顏色我認得，後台掛過一整匹，是綢子。"],["ruyan","……小時候我在台邊打板，一抬頭看到的就是這個顏色。"]],
        "4": [["ruyan","這種地方，我說書一定安排一位神仙，撐著傘慢慢走出來。"],["player","沒有人走出來。"],["ruyan","有。只是牠不撐傘，是從水裡出來的。"]],
        "deep": [["ruyan","殿頂開了一個圓口，霞光剛好照在正中間。"],["ruyan","這麼好的台子，怎麼沒有人唱？少掌櫃，你去坐下面當看官，我試一嗓子。"]],
      },
      guixu: {
        "1": [["ruyan","「海的盡頭有個洞」這一段書我說了十年，還以為是編的。"],["player","現在看到了，要改嗎？"],["ruyan","要改。我以前說洞裡住著龍王。……這裡沒有龍王，只有好多好多沒回家的人。"]],
        "2": [["ruyan","我說了十年的書，沒有看過這種場面！"],["player","這要怎麼說給人聽？"],["ruyan","簡單，請看官把頭倒過來聽。"]],
        "3": [["ruyan","這種大魚，我說書都是一句話帶過：「牠一張口，吞下半片海。」"],["ruyan","看到牠的骨頭才知道，半片海說得太小氣了。"]],
        "4": [["ruyan","漩渦中間立著一盞燈。這盞燈是點給誰看的呢？"],["ruyan","底下有東西在翻身……好，我不問了。"]],
        "deep": [["ruyan","說書人最怕冷場。這裡這麼安靜，我倒不敢出聲了。"]],
      },
      jing: {
        "1": [["ruyan","鏡子裡的我沒去說書，守著一間鋪子過日子。那也是一個好故事。"],["player","那妳喜歡哪一個？"],["ruyan","你問說書的喜歡哪一個故事？沒說完的那一個。"]],
        "2": [["player","客棧裡面，會不會也有一個妳在說書？"],["ruyan","有也沒有我說得好。……不行，我還是去聽聽看。"]],
        "3": [["ruyan","……有一折戲我也是這樣，怎麼說都說不完。"],["ruyan","少掌櫃，走吧，這個戲台我不看了。"]],
        "4": [["ruyan","「如果那時候」，說書的最不能說這一句。"],["ruyan","師父教過我，故事只能往下說，不能倒回去。"]],
        "deep": [["ruyan","什麼都沒有，白得跟還沒落筆的紙一樣。"],["ruyan","說書的看到這種地方，不是逃走，就是坐下來。少掌櫃，你說第一句，我接第二句，一路說到出口去。"],["player","從前從前，有一間客棧。"]],
      },
      yunque: {
        "1": [["ruyan","這個地方，哪一本話本都沒寫過。回去以後，全鎮只有我能說這一段了。"]],
        "2": [["ruyan","棋只下了一半。下棋的那兩個人呢？"],["player","我也想知道。"],["ruyan","這個扣子埋得真深，我喜歡。"]],
        "3": [["ruyan","這個聲音，是散了場以後的板子。"],["ruyan","客人都走光了，還有人捨不得收。"]],
        "4": [["ruyan","爬了一千級台階，最上面是空的。話本要是這樣收尾，客人會翻桌的。"]],
      },
      jie: {
        "1": [["ruyan","這段我以前說過。開頭一樣，客人一樣，連哪一句會有人叫好都一樣。"],["ruyan","一本書開了這麼多次頭，一次都沒寫到結尾。"]],
        "2": [["ruyan","我以前最怕客人中途離席。"],["ruyan","沒有人離席，更可怕。"]],
        "3": [["ruyan","少掌櫃，這裡面說不定有幾本是我寫的。我怎麼不敢翻呢。"],["player","那我替妳翻？"],["ruyan","不要。我書裡的結局，我自己寫。"]],
        "4": [["ruyan","靜成這樣。沒有人喊「說書的再來一段」。"],["ruyan","……我不喜歡這間客棧。我們那一間吵多了。吵的好。"]],
        "5": [["ruyan","這麼大的場面，偏偏台下一個聽書的都沒有。"],["ruyan","少掌櫃，這一回不能再說「明晚說下一回」了，對不對？"],["player","對。這一回我們一起把故事說完。"]],
      },
    },
    aishan: {
      market: {
        "gate": [["aishan","少掌櫃，這棵樹長了好多鬍子！沙漠裡的胡楊樹可不長這個！"],["player","那是榕樹的氣根。垂到地上就長成新的樹幹。"],["aishan","自己長拐杖撐著自己？哈哈！這棵樹真聰明，難怪活這麼久！"]],   // v159：村口第一次同行
        "dock": [["aishan","這麼多船！在沙海，貨都是駱駝背的。"],["aishan","那艘船上的米，我們的駝隊要走十趟才運得完！"],["player","那還是船比較方便。"],["aishan","方便是方便，可是船只會嘎吱嘎吱叫！駝鈴叮叮噹噹的，好聽多了！"]],   // v159：碼頭第一次同行
        "1": [["aishan","這裡的烤串不錯！就是孜然撒得太早了，我去教教老闆！"],["player","你上次教完，人家三天沒敢出來擺攤。"],["aishan","哈哈！這次我小聲一點！"]],
      },
      river: {
        "1": [["aishan","沙漠裡沒有這麼多水。我一看到河就想唱歌！"],["aishan","我娘教過我一首歌，我只會兩段。"],["aishan","在這條河邊唱起來特別順口。怪了，為什麼？"]],
      },
      quarry: {
        "1": [["aishan","這麼多好石頭！搬回我們那邊，砌得出最好的饢坑！"],["aishan","這種往下挖的坑道我們那邊也有，用來引水的，叫坎兒井。……有點想家了。"]],
        "2": [["aishan","牆上還掛著帽子，一頂一頂的，都沒有人拿走！"],["aishan","在沙漠裡，駝隊逃命才會丟下東西。少掌櫃，我們快走。"]],
        "3": [["aishan","地底下有河！這麼多水，沒有人來喝！"],["aishan","我們那邊挖坎兒井，挖好多年，才挖到這麼細一條水。"],["aishan","少掌櫃等我一下，我要把水壺裝滿！"]],
        "4": [["aishan","亮晶晶的！沙漠裡的鹽湖也是這樣，太陽一照，眼睛都睜不開！"]],
        "5": [["aishan","哈哈！好熱！像站在饢坑裡面！"],["aishan","……不對。饢坑底下不會有東西在走路。"]],
        "deep": [["aishan","這個火不用添柴，烤一整隻羊剛剛好！"],["aishan","少掌櫃，下次我們扛一隻羊下來！啊，不行，羊還沒有熟，我就先熟了。"]],
      },
      tomb: {
        "1": [["aishan","我們那邊說，對過世的人要有禮貌。等一下，我先唱一首安魂的歌。"],["player","小聲一點，別把人家唱醒了。"],["aishan","安魂的歌越唱睡得越熟！"]],
        "2": [["aishan","這裡的樹把月亮都吃掉了！在沙漠，晚上比白天還好認路。"],["aishan","少掌櫃，你跟在我後面！我一路唱歌，你就不會跟丟！"],["player","你唱小聲一點。"]],
        "3": [["aishan","鬼火！我們那邊說，那是迷路的人提的燈。"],["aishan","不要跟著它走，它自己也不認得路。"]],
        "4": [["aishan","月亮是紅的。在沙漠裡，月亮變成這個顏色，就要起沙暴了。"],["aishan","埋在這裡的人都沒有名字。安魂的歌我多唱一遍。"]],
        "5": [["aishan","石頭做的馬！還有石頭做的人！"],["aishan","怎麼沒有石頭做的駱駝？這位將軍沒去過我們那邊吧！"],["player","你就在意這個？"]],
        "6": [["aishan","這麼多箱子，沒有一箱是吃的。"],["player","又沒打開，你怎麼知道？"],["aishan","我聞得出來！走路輕一點，睡著的人最氣別人吵他。"]],
        "deep": [["aishan","沙海沒有船。我們送人走，是讓駱駝馱著往西，走到聽不見駝鈴為止。"]],
      },
      fox: {
        "1": [["aishan","我們那邊也有狐狸的傳說。牠們會跟著駝隊走，一走好幾百里。"],["player","跟著做什麼？"],["aishan","等我們掉吃的！我娘每次都故意掉一塊饢。"]],
        "2": [["aishan","霧這麼濃，跟沙暴一樣，伸手看不到自己的手指！"],["player","那遇到沙暴怎麼辦？"],["aishan","抓住駱駝的尾巴！少掌櫃，你抓住我的腰帶。"]],
        "3": [["aishan","少掌櫃你看，我裝了一壺水，把星星也裝進去了！"],["player","那是狐火照的，倒出來就沒有了。"],["aishan","那就不倒！帶回去給大家看！"]],
        "4": [["aishan","月亮好大。這些小石頭狐狸，每一隻的臉都不一樣。"],["aishan","刻的人認識牠們，每一隻都認識！"]],
        "5": [["aishan","樹上掛滿紅繩！我們那邊綁的是布條，綁在胡楊樹上，也是求平安。"],["aishan","祭壇上面狐狸味好濃。這一隻一定很老很老了。"]],
        "deep": [["aishan","雪！我第一次看到這麼多！咦，好像不是第一次？"],["player","沙漠裡也會下雪嗎？"],["aishan","不會啊！所以才奇怪！我怎麼會知道雪踩起來是什麼聲音？"]],
      },
      mech: {
        "1": [["aishan","哈哈，大輪子轉來轉去！跟我們那邊的水車一樣，就是大了一百倍！"],["aishan","地板會往下陷！哈哈！跟流沙一樣！"],["player","踩到流沙有什麼好笑的？"]],
        "2": [["aishan","這些銅人站得好直，都不用喝水嗎？"],["player","你要請它們喝水嗎？"],["aishan","站了三百年，一口水都沒喝到。下次我帶一壺水來。"]],
        "3": [["aishan","掌櫃的！真的是水車！我沒有說錯！"],["aishan","這麼多水，就拿來推輪子！在我們那邊，養得活一整個綠洲。"]],
        "4": [["aishan","爐火還燒著，上面沒有鍋！太浪費了！"],["aishan","少掌櫃，下次帶一塊羊腿來烤！這麼好的火，總要有人吃到才行。"]],
        "deep": [["aishan","轉來轉去的，看得我肚子都餓了！"],["player","這跟肚子有什麼關係？"],["aishan","火堆上的羊也是這樣轉的啊！"]],
      },
      sword: {
        "1": [["aishan","這座山好安靜。風吹過那些劍，嗚嗚的，跟吹笛子一樣。"],["aishan","雪好冷！少掌櫃，你們這邊的山，一點熱氣都不給人留嗎？"],["player","領口拉好，別張著嘴大笑。"]],
        "2": [["aishan","這麼深的坑，這麼多劍！"],["aishan","在沙漠裡，刀壞了也要帶回家。這些劍的主人都回不了家嗎？"]],
        "3": [["aishan","我們送老駱駝走，也會先替牠把毛刷好。"],["player","送去哪裡？"],["aishan","去有草的地方！我娘說，那裡的草比牠的脖子還要高！"]],
        "4": [["aishan","腳底下全是雲！好像站在一大片羊毛上面！"],["aishan","那把劍旁邊有人。我看不到他，可是風都繞著那裡走。"]],
        "deep": [["aishan","哇，這一地跟駱駝刺一樣！駱駝最愛吃這個了！"],["player","吃這個牙齒會斷掉吧。"],["aishan","對喔。那不能讓牠們看到。"]],
      },
      star: {
        "1": [["aishan","在沙漠裡，駝隊靠星星認路。這裡的星星這麼近，問它一聲就行了！"],["player","跟你說了什麼？"],["aishan","它們叫我們再往上走！哈哈！"]],
        "2": [["aishan","湖裡都是星星！舀一瓢起來，不知道能不能喝？"],["player","你看到什麼都想喝一口。"],["aishan","……沙漠裡的人看到水，都先想這個。"]],
        "3": [["aishan","我娘說，銀河是天上的駝道。"],["aishan","你看你看，我走在駝道上了！"]],
        "4": [["aishan","這個大圓球轉得好慢，老駱駝推磨都比它快！"],["aishan","台上有野獸的味道。像狼，可是比狼大很多。"]],
        "deep": [["aishan","天上的河也會斷啊。水一直往下掉，我連一滴都接不住。"],["player","手別伸那麼長，小心掉下去！"],["aishan","沒事沒事，我的腳勾著石頭！咦，石頭好像在動！"]],
      },
      hulao: {
        "1": [["aishan","古關的風跟駝道上的一樣，又乾又冷！哈哈，我不怕！"],["player","圍巾拉起來，沙子要跑進嘴巴裡了。"],["aishan","呸呸！這裡的沙子不好吃，沒有我們家的好吃！"]],
        "2": [["aishan","這個火好漂亮！在沙海看到火就有人家，可以討一碗奶茶喝！"],["player","這裡大概討不到奶茶。"],["aishan","討不到。那換我請。我的水倒一點在這裡。"]],
        "3": [["aishan","好像掉進一口乾掉的井。"],["aishan","……我不喜歡乾掉的井。少掌櫃，我們快點走。"]],
        "4": [["aishan","樓上有人在跳舞！拿著好長的兵器！"],["aishan","他一個人跳，沒有人打鼓。我去幫他打，他會不會生氣？"]],
        "deep": [["aishan","這個帳子裡一點糧食都沒有。"],["aishan","……沒有糧的駝隊走不過三天。他們撐了多久？"],["aishan","少掌櫃，我這裡還有半張饢。我想放在桌上。"]],
      },
      xia: {
        "1": [["aishan","是大海！大海比沙漠還要大！"],["aishan","沙子是粉紅色的！踩起來跟我們那邊的沙一樣軟！"],["player","等一下，你的鞋子呢？"],["aishan","早脫啦！沙子嘛，就該光著腳踩！"]],
        "2": [["aishan","樹長在雲上面！誰給它澆水？"],["aishan","這麼大的桃子，一顆夠整個駝隊分！回去講給他們聽，沒有一個會信的。"]],
        "3": [["player","盯著瀑布看這麼久，看出什麼來了？"],["aishan","看它的顏色啊！剛出坑的饢，就是這個色！"],["player","你這是餓了吧？"],["aishan","哈哈！被你看出來了！"]],
        "4": [["aishan","會發光的草！丟一把進去燉羊肉，不知道是什麼味道。"],["player","那是草藥，不是香料。"],["aishan","放進鍋子裡就是香料！"]],
        "deep": [["aishan","屋頂開了個洞！我們的氈房也這樣，煙從那裡出去，太陽從那裡照進來。"],["player","那下雨呢？"],["aishan","沙漠哪有雨！啊，這裡有。那怎麼辦？"]],
      },
      guixu: {
        "1": [["aishan","在沙漠裡，人一輩子都在找水！這麼多就這樣流掉了？拿桶來，快拿桶來！"],["aishan","這麼多船倒在這裡。駝道上的老駱駝，也是這樣剩一副骨頭。"]],
        "2": [["aishan","水往上流！掌櫃的！水往上流！"],["player","看到了，看到了。別搖我。"],["aishan","我們那邊的水要是也肯往上流，井就不用挖那麼深了！"]],
        "3": [["aishan","好大一根！架起來能搭一座氈房！"],["aishan","沙漠裡也挖得到大魚骨頭。老人說，那裡從前是海。"]],
        "4": [["aishan","我們夜裡在沙漠生營火，也是點給迷路的人看的。燈塔，一樣的！"],["player","那守火的人呢？整晚都不睡？"],["aishan","不能睡！大家輪著守，旁邊還要有人陪他講話。這裡……好像沒有人跟他輪。"]],
        "deep": [["aishan","我們那邊連小孩都知道，不會動的水不能喝。"],["aishan","少掌櫃，渴不渴？喝我這袋，從客棧帶來的。"]],
      },
      jing: {
        "1": [["aishan","鏡子裡是沙海，駝隊正要出發。……走吧，走吧。看多了會想回去。"],["player","想回去看看就回去，沒人攔你。"],["aishan","嗯。可是我的鍋還在客棧裡啊。"]],
        "2": [["aishan","客棧的灶要是也倒過來，湯怎麼煮？"],["player","往上滾唄。"],["aishan","那喝湯得趴在天花板上！哈哈！脖子好痠！"]],
        "3": [["aishan","我娘也有話沒說完。她只肯唱，不肯說。"]],
        "4": [["aishan","在沙漠裡不能想「如果」。走錯了路，就去找下一口井。回頭走的人會渴死。"],["player","下一口井也是乾的呢？"],["aishan","那就再下一口！不然我怎麼走到你們這裡來的！哈哈！"]],
        "deep": [["aishan","全是白的！比我們那邊的鹽湖還白。"],["aishan","過鹽湖的時候要一直唱歌，嘴不能停。少掌櫃，跟著我唱！嘿——！"],["player","嘿——！"],["aishan","哈哈！好難聽！再來一次！"]],
      },
      yunque: {
        "1": [["aishan","哈哈！這雲跟沙丘一樣，風一吹就換樣子！我還以為回家了。"],["player","你家那邊的沙丘，也這麼軟？"],["aishan","更軟！還燙腳！這個摸起來冰冰的，羊奶凍一樣。我咬一口行不行？"]],
        "2": [["aishan","打雷了！打雷好啊！在沙漠裡，雷一響就是要下雨了！"],["player","雷就在你頭頂上，手別舉那麼高！"]],
        "3": [["aishan","這麼多壺，全乾了！跟沙漠裡的井一樣。"],["aishan","井一乾，旁邊的人家就搬走了。"],["player","還有幾只在滴呢。"],["aishan","那就是還有人！走，去找他，請他吃烤羊！"]],
        "4": [["aishan","好高！沙漠裡最高的沙丘，也沒有這麼高！"],["player","要不要喊一聲？"],["aishan","要！——喂——！我在天上——！……哈哈，有人回我耶！怎麼跟我一個嗓門！"]],
      },
      jie: {
        "1": [["aishan","這個早晨我撒的香料，分量跟昨天一樣，跟前天也一樣。……到底有幾個昨天？"],["aishan","每一扇門後面都是開張那天早上。那時候我還在路上呢，怎麼聞得到灶上的麵香？"]],
        "2": [["aishan","這麼多客人！這麼多菜！"],["aishan","沒有一個人吃完。當廚子的最怕看這個。"],["player","他們沒吃完，跟你手藝沒關係。"],["aishan","我知道。他們走不了，所以吃不完。"]],
        "3": [["aishan","這麼多書，外面一個字都沒寫。"],["aishan","我不認得幾個字，翻開也是白翻。可是這裡面有我，我覺得有。"]],
        "4": [["aishan","這間客棧的灶是冷的。"],["aishan","少掌櫃，我去生火。客棧的灶不能冷。"]],
        "5": [["aishan","沙漠裡的沙，怎麼流都還有。這裡的會流完。"],["aishan","掌櫃的！趁砂還沒流完，一起吃頓飯吧！"]],
      },
    },
    yan: {
      market: {
        "gate": [["yan","牌坊上掛燈，是給夜裡回村的人看的。老遠就知道村子在哪裡。"],["player","那你以後回來晚了，就照著這兩盞燈走。"],["yan","……嗯。"]],   // v159：村口第一次同行
        "dock": [["yan","那個船家叉魚手腕穩，一叉就中。"],["player","要不要收他當徒弟？"],["yan","不收。他是打魚的，魚叉在他手上比劍有用。"]],   // v159：碼頭第一次同行
        "1": [["yan","這裡好吵。那個茶攤用的倒是山泉水，過去坐一會。"],["player","你是來逛夜市的，還是來驗水的？"],["yan","都是。"]],
      },
      river: {
        "1": [["yan","三百年前這條溪還沒有橋。"],["yan","月亮倒是沒有變，落到溪水裡照樣碎。"]],
      },
      quarry: {
        "1": [["yan","這些石頭裡有鐵。你店裡那個姓姜的丫頭看見了，肯定不想走。"],["yan","這塊青石磨劍不錯。你搬回去。"],["player","你自己怎麼不搬？"],["yan","我是劍仙，不是挑夫。"]],
        "2": [["yan","木樑爛了一半。腳步放輕，先別說話。"],["player","你平常也沒說幾句啊。"]],
        "3": [["yan","這條暗河水冷，也乾淨。泡茶應該還行。"],["player","岸邊那些蘑菇，要不要也摘一點？"],["yan","會發光的東西，別往茶裡放。"]],
        "4": [["yan","水晶太亮了，晃眼。"],["yan","我的劍要是也有這種光，倒是挺好。"]],
        "5": [["yan","太熱。一杯茶擱在這裡，不到一刻鐘就乾了。"],["yan","下面有東西在動，石頭磨石頭的聲音。站到我後面來。"]],
        "deep": [["yan","火太急。拿來燒水，泡出來的茶會苦。"],["player","你走到哪裡，都先想泡茶。"],["yan","不然要想什麼？"]],
      },
      tomb: {
        "1": [["yan","埋在這裡的，都是放不下的人。我以前也是。"],["player","現在放下了？"],["yan","每天有茶喝。放下一點了。"]],
        "2": [["yan","樹後面有東西在看我們。"],["yan","不用理。躲著看、不敢出來的，強不到哪裡去。"]],
        "3": [["yan","這幾座墳前的石階，都踩平了。以前常有人來。"],["player","現在草都長滿了。"],["yan","嗯。上墳的人也會老。"]],
        "4": [["yan","這些烏鴉，吵。不過肯留在這裡陪這些人，也算不錯了。"]],
        "5": [["yan","這些石人石馬站了幾百年，比我那些師侄站得直。"],["player","你還有師侄啊？"],["yan","有過。很多。全是臭小子。"]],
        "6": [["yan","那口棺材裡的東西，還沒睡著。"],["player","那要不要先退出去？"],["yan","不用。躺了這麼多年，讓他起來活動活動。"]],
        "deep": [["yan","船上這盞青燈我看過。可是那時候我沒上船。我記得沒上。"],["player","那時候是什麼時候？"],["yan","……不知道。怪就怪在這裡。"]],
      },
      fox: {
        "1": [["yan","九娘的老家。她年輕的時候，脾氣比現在還壞。"],["player","你認識年輕時候的九娘？"],["yan","她潑過我一壺酒。別的不要問。"]],
        "2": [["yan","這裡的竹子都長一個樣。別看竹子，聽風。"],["yan","風從哪邊吹過來，出去的路就在哪邊。"]],
        "3": [["yan","這條溪的水甜。裝一壺回去泡茶。"],["player","不怕狐仙生氣？"],["yan","以前九娘讓我裝過一次。收了我三罈酒。"]],
        "4": [["yan","這裡的月亮太大了，不是真的。"],["yan","地上的花是真的。走路看著點，別踩了。"]],
        "5": [["yan","這些紅繩，都是來求事情的人綁的。綁了這麼多條，看來一件都沒求成。"],["player","你這樣講，狐仙聽了要生氣的。"],["yan","會生氣的那一位，大概已經在看我們了。"]],
        "deep": [["yan","劍冢冬天也下這種雪。一下三個月。"],["player","三個月你一個人都在做什麼？"],["yan","把酒埋進雪裡，等客人來。沒人來就自己挖出來喝。"]],
      },
      mech: {
        "1": [["yan","偃師那個怪人，欠我一壺酒。到死都沒還。"],["yan","小心，這裡的地板會陷。他連鋪條路都不肯好好鋪。"]],
        "2": [["yan","這些銅人站得倒整齊。可惜沒一個會泡茶。"],["player","深處說不定藏著一個，會做菜還會泡茶。"],["yan","水溫要是拿捏得準，那倒是比你強不少。"]],
        "3": [["yan","這座水車轉了三百年沒停過。"],["yan","偃師做的東西，樣樣活得比他久。"]],
        "4": [["yan","爐火還燒著，圖紙還是丟得滿地。跟他以前一模一樣。"],["yan","桌上那個只做了一半。他總說，剩下的明天再做。"],["player","你跟偃師很熟？"],["yan","……不熟。喝過幾次酒。"]],
        "deep": [["yan","中間那個位子別去坐。不是留給人的。"]],
      },
      sword: {
        "1": [["yan","……我回來了。這一次，不是一個人。"],["yan","路邊插著的劍別拔。這些劍的主人我大多認得。"]],
        "2": [["yan","坑裡這些劍，每一把都是有人親手帶來埋的。"],["yan","這裡有幾把劍，我數過。數了三百年沒數完。"],["player","數到多少了？"],["yan","忘了。每來一個埋劍的，我就得從頭數。"]],
        "3": [["yan","這池水冷。我拿它泡過茶，有鐵味，難喝。"],["player","你真是什麼水都泡啊。"]],
        "4": [["yan","這塊崖我坐了三百年。那把大劍一直在旁邊。"],["player","你都坐哪裡？"],["yan","那塊平的石頭。坐久了石頭就不冰了。"],["yan","山上的劍氣，到了夜裡會自己走動。跟緊我。"]],
        "deep": [["yan","這底下我沒來過。……應該沒有。"],["yan","斷劍的劍尖全朝上，不肯認輸。脾氣這麼臭，我倒是挺喜歡。"]],
      },
      star: {
        "1": [["yan","星星還是三百年前那幾顆。看星星的人換了。"]],
        "2": [["yan","砸出這麼大一個坑。掉下來的時候，應該很痛。"],["player","你在替那顆墜星擔心？"],["yan","我說的是石頭。"]],
        "3": [["yan","棧道底下是空的。怕的話就抓著我的袖子。"],["player","那你的手怎麼先伸過來了？"],["yan","……風大。"]],
        "4": [["yan","渾天儀轉得這麼慢。比我還有耐心。"],["player","你在看什麼？"],["yan","我住的那座山，從這裡看就這麼一點大。我在那一點上面，坐了三百年。"]],
        "deep": [["yan","天河斷在這裡。水一掉下去就成了光，沒有聲音。"],["yan","石頭上的爪痕很深。我的劍崩過一個缺口，好像就在這裡。"]],
      },
      hulao: {
        "1": [["yan","這道戟意留了一千年，還沒散。留下它的人很強。"],["player","你說的那個人，現在在我們店裡端盤子。"],["yan","……摔盤子也很強。"]],
        "2": [["yan","它燒的是那些人的不甘心。水澆不熄。"]],
        "3": [["yan","守關的把敵人放進來，就沒打算讓他們出去。你走我左邊，我右手拿劍。"]],
        "4": [["yan","他一個人在月亮下面練了一千年，總有人來找過他吧。沒人教過他，「進來坐」要怎麼說。"]],
        "deep": [["yan","仗打到這個地步，還沒有人走。帶兵的那個不簡單。"],["player","要替他們倒杯茶嗎？"],["yan","倒。外面人多，一人一口也好。"]],
      },
      xia: {
        "1": [["yan","出雲頂茶的，就是這座島。以前有個人說過，總有一天要拿這種茶給我泡一壺。"],["player","誰啊？"],["yan","……一個廚子。話很多。菜還可以。"]],
        "2": [["yan","桃子太大了。又這麼甜，配不了茶。"],["player","那你手上那顆是什麼？"],["yan","試試味道。"]],
        "3": [["yan","拿這種水泡茶，應該很好喝。那個廚子沒騙我。"]],
        "4": [["yan","雲頂茶的茶樹，應該就長在這池子旁邊。"],["yan","池子裡有個大傢伙在動。……算了，喝茶本來就要等。"]],
        "deep": [["yan","這裡放過一張小桌子。旁邊沒有第二個座位。"],["player","這你也看得出來？"],["yan","我家也只有一個座位。以前是。"]],
      },
      guixu: {
        "1": [["yan","這裡跟劍冢差不多。那邊埋劍，這裡埋船。"]],
        "2": [["yan","這裡的水往上流。"],["yan","在這裡倒茶，倒不進杯子。麻煩。"],["player","又是茶。"],["yan","不想茶，我還能想什麼？"]],
        "3": [["yan","牠的骨頭這麼乾淨，躺很久了。"],["player","你倒不替牠可惜。"],["yan","能自己挑地方躺下已經很好了。走吧，別吵牠。"]],
        "4": [["yan","一個人在海眼上守一盞燈……守了多久不用問。這種事我做過。"],["player","下次帶罈酒來。"],["yan","嗯。帶兩罈。喝一罈，留一罈，就會有下次。"]],
        "deep": [["yan","太暗了。我以前一個人住，晚上也不點燈，省事。"],["player","現在呢？"],["yan","還是點一盞好。"]],
      },
      jing: {
        "1": [["yan","……鏡子裡的我，頭髮還是黑的。"],["yan","別看那面鏡子。那是老早以前的我。"]],
        "2": [["yan","後院的茶樹倒著長，假的。真這麼長，葉子一定苦。"],["player","你嚐過倒著長的茶葉？"],["yan","不用嚐，看就知道。"]],
        "3": [["yan","戲台上那個人影，來來回回就一句話。"],["yan","當年沒說出口的，在台上演一千遍也還是沒說出口。走吧，不看了。"]],
        "4": [["yan","沒有如果。那一劍出手了，我想了三百年，它也沒收回來。"]],
        "deep": [["yan","白得過頭了。走吧。待久了，連茶是什麼味道都要忘。"],["player","回去我泡給你。"],["yan","那我就記得了。"]],
      },
      yunque: {
        "1": [["yan","三百年前有人問我，劍練到最高，是不是就能到天上。現在上來了。沒什麼特別的。"],["player","那你要怎麼回他？"],["yan","跟他說，天上的茶也沒比較好喝。叫他早點回家。"]],
        "2": [["yan","棋盤旁邊那杯茶早就乾了，杯底剩一圈茶漬。"],["player","你該不會想拿去洗吧？"],["yan","……想。好好的一只杯子。"]],
        "3": [["yan","聽著是在燒水。這壺水等到什麼時候都不會開。"]],
        "4": [["yan","一個人巡這麼大的地方。話少的都被派去守夜。"],["player","你也是？"],["yan","我是自己去的。沒人派我。"]],
      },
      jie: {
        "1": [["yan","這一劍我出過。同一個早晨，同一個角度。不只一次。"],["yan","每一扇門後面，你都在掃同一塊地。"]],
        "2": [["yan","桌上的茶都滿著，沒人喝一口。我看不下去。"],["player","那你去喝一杯？"],["yan","不去。不是倒給我的。"]],
        "3": [["yan","翻了一本，裡面的我在嫌你泡的茶。再翻一本，還在嫌。"],["player","就沒有一本不嫌的？"],["yan","……每一本我都喝完了。"]],
        "4": [["yan","後院應該有棵茶樹。我去看一眼。"],["player","……有嗎？"],["yan","有。葉子一片沒少，也沒人摘過。"]],
        "5": [["yan","三百年，我覺得長。對它來說，大概就一小把砂。"],["yan","以前我坐著等日子過去。這一次，不坐了。"],["player","那就一起上去。"],["yan","……嗯。"]],
      },
    },
    xiefu: {
      market: {
        "gate": [["xiefu","驛道，寬約一丈二。車轍，很深。"],["xiefu","報告，車轍深，運進運出的貨，很多。謝夫推算，桃溪村的生意，很好。"],["player","那我們客棧呢？"],["xiefu","也很好。謝夫，已記錄。"]],   // v159：村口第一次同行
        "dock": [["xiefu","氣味：魚、河水、濕木頭、汗。種類太多，謝夫的鼻子，有點忙。"],["xiefu","簍子裡的魚，新鮮度九成六。報告，比夜市的魚，好。"],["player","那就買這裡的。"],["xiefu","收到。謝夫，負責挑。"]],   // v159：碼頭第一次同行
        "1": [["xiefu","吃食：四十七種。人：很多，很擠。心核溫度，上升中。"],["player","你上次來數的是四十五種。"],["xiefu","報告，新增糖畫與烤年糕。謝夫，已記錄。"]],
      },
      river: {
        "1": [["xiefu","水質分析：清澈。適合，煮湯。"],["xiefu","魚，十四條。蝦，數量太多，謝夫，放棄計算。"]],
      },
      quarry: {
        "1": [["xiefu","礦石成分：鐵、銅、水晶。謝夫的零件，可以補充。"],["xiefu","報告，這塊青石，很平。可以當砧板。"]],
        "2": [["xiefu","木樑，腐朽程度七成。建議，少掌櫃走在謝夫後面。"],["xiefu","礦車，停在軌道上。沒有人來推。謝夫，看了它三息。"]],
        "3": [["xiefu","水溫，很低。流速，很慢。沒有聲音。"],["xiefu","藍色蘑菇，心核食錄裡沒有記載。謝夫，不建議下鍋。"],["player","我又沒有要吃。"],["xiefu","收到。少掌櫃剛才，看了它四次。謝夫，因此提醒。"]],
        "4": [["xiefu","光，很多。來源：石頭。不合理。但是，好看。"],["xiefu","水晶裡，有很多個謝夫。客棧的廚房，只需要一個。"]],
        "5": [["xiefu","溫度，超過灶火的三倍。謝夫的銅殼，有點燙。"],["xiefu","這裡的火，適合爆炒。但是，下面有東西在動。"]],
        "deep": [["xiefu","只有火的聲音。謝夫的紀錄裡，有這個聲音。"],["xiefu","那一筆，日期是空白的。謝夫，不明白。"]],
      },
      tomb: {
        "1": [["xiefu","溫度下降五度。謝夫，不怕鬼。謝夫，沒有魂。"],["player","那你走這麼近做什麼？"],["xiefu","報告，少掌櫃在發抖。謝夫的心核，是暖的。"]],
        "2": [["xiefu","樹後面，有十一雙眼睛。現在，十二雙。"],["player","這個不用報！"],["xiefu","收到。謝夫，改成在心裡數。"]],
        "3": [["xiefu","墳塚，四十三座。石塔，倒了兩座。"],["xiefu","鬼火溫度太低，不能加熱食物。謝夫，試過了。"]],
        "4": [["xiefu","這裡的土丘，沒有名字。謝夫，無法記錄。"],["xiefu","烏鴉在叫。謝夫，把叫聲記下來，代替名字。"],["player","記這個有用嗎？"],["xiefu","不知道。但是，有紀錄，比沒有紀錄好。"]],
        "5": [["xiefu","石人，十二尊。石馬，十二匹。排列，很整齊。"],["xiefu","謝夫，向它們揮手。沒有回應。謝夫的手，多舉了一會。"]],
        "6": [["xiefu","火盆，綠色的。用這種火煮湯，顏色不好看。"],["xiefu","青銅棺裡，有聲音。不是，心核的聲音。"]],
        "deep": [["xiefu","河水，停了。船身，吃水很淺。推算：這艘船，很久沒有載過人了。"],["xiefu","主人出海以後，謝夫在門口，站了三天。船，沒有回來。……主人坐的，是這一艘嗎？"]],
      },
      fox: {
        "1": [["xiefu","狐狸三十二隻，正在觀察謝夫。謝夫，向牠們揮手。"],["player","有揮回來嗎？"],["xiefu","有一隻，搖了尾巴。謝夫，算牠有。"]],
        "2": [["xiefu","每一根竹子，都一樣。謝夫，無法做記號。"],["xiefu","報告，謝夫沿路，撒了芝麻。回程，跟著芝麻走。"],["player","那是明天做菜要用的！"]],
        "3": [["xiefu","狐火，藍色，不燙。溪水裡，有星星的倒影。"],["xiefu","這種顏色，謝夫「想」做成一道甜湯。這個詞，使用正確嗎？"],["player","對，就是這個詞。"]],
        "4": [["xiefu","月亮的大小，不合理。"],["xiefu","石狐像前面，有供品。油豆腐。已經乾了。"]],
        "5": [["xiefu","紅繩，數量無法計算。燈籠，一百零八盞。"],["xiefu","每一條紅繩，是一個願望。謝夫，沒有帶紅繩。"],["player","帶了的話，你想許什麼？"],["xiefu","分析中。……希望，明天的湯，客人喝了會笑。"]],
        "deep": [["xiefu","雪，很密。地面，沒有腳印。"],["xiefu","謝夫的腳印，也被蓋住了。謝夫回頭三次，確認少掌櫃還在。"]],
      },
      mech: {
        "1": [["xiefu","……這裡，是謝夫出生的地方。主人的工坊……還在。"],["xiefu","石板下陷半寸，正常。主人說，這樣才知道有人回來。"],["player","那它知道你回來了。"],["xiefu","是。謝夫的心核，溫度上升。"]],
        "2": [["xiefu","這些銅人，是謝夫的前輩。它們負責守門，謝夫負責做飯。"],["xiefu","它們不會說話。主人說，會說話的，有一個就夠吵了。"]],
        "3": [["xiefu","水車，高三丈。轉速，與三百年前，相同。"],["xiefu","謝夫以前，每天早上來這裡打水，煮主人的粥。路線，還記得。"]],
        "4": [["xiefu","工作台，還是這個高度。圖紙，還是放在地上。"],["xiefu","爐火還在燒。主人說過，火不要熄，回來還要用。"],["xiefu","桌上那一個，只做到一半。謝夫，不認識它。"]],
        "deep": [["xiefu","所有齒輪，都朝向這裡。中間的圓台，是空的。"],["xiefu","尺寸分析：那個位子，謝夫坐得下。謝夫，不想坐。"],["player","不想坐就別坐。"]],
      },
      sword: {
        "1": [["xiefu","劍的數量：無法計算。主人說過：劍客的心跟料理一樣，要磨。"],["xiefu","鏽，很厚。這些劍，很久沒有人磨了。"]],
        "2": [["xiefu","坑的深度，無法測量。下面，有劍在響。"],["xiefu","聲音，跟菜刀該磨的時候，一樣。謝夫，想找磨刀石。"]],
        "3": [["xiefu","水溫，接近結冰。不建議，拿來煮茶。"],["xiefu","劍客埋劍之前，先洗劍。謝夫收工，也洗鍋。"],["player","拿鍋子跟古劍比，讓守劍冢的人聽見，有你好看的。"],["xiefu","收到。謝夫，小聲一點說。"]],
        "4": [["xiefu","風速，很快。少掌櫃的帽帶，建議綁緊。"],["xiefu","報告，崖邊的風裡，有別的東西。不是風。"]],
        "deep": [["xiefu","斷口，每一柄都不同。謝夫的菜刀，二百九十七年換了四把。沒有一把，斷成這樣。"]],
      },
      star: {
        "1": [["xiefu","星星的位置，與三百年前相比：偏移零點三度。謝夫，記錄。"],["xiefu","風險提示：少掌櫃一直抬頭，已經踩空兩次。建議：看路。"]],
        "2": [["xiefu","資料比對：天外流星墜落，留下大坑。舊錄寫的是「很大」。"],["player","寫了等於沒寫。"],["xiefu","是。寫的人，大概也看呆了。"]],
        "3": [["xiefu","腳下，沒有地面。只有，銀河。"],["xiefu","謝夫很重。請少掌櫃走前面，不要走在謝夫正下方。"],["player","棧道又不是樓梯，哪來的正下方！"]],
        "4": [["xiefu","渾天儀，轉一圈需要一個晚上。齒輪，比主人做的還細。"],["xiefu","高台上，有毛。很粗，銀色。會掉這種毛的東西，體型不小。"]],
        "deep": [["xiefu","天河，在這裡中斷。水，變成光，往下掉。"],["xiefu","石頭上的爪痕，深三寸。謝夫的背上有一道舊刮痕，寬度相同。"],["player","你背上那道，什麼時候被抓的？"],["xiefu","沒有紀錄。謝夫，不明白。"]],
      },
      hulao: {
        "1": [["xiefu","地上的殘鐵：全是一千年前的古兵器。煞氣，很重。"],["xiefu","戰旗，破損九成。旗上的字，謝夫認不出來。"]],
        "2": [["xiefu","烽火，燃燒時間：一千年以上。沒有柴。"],["xiefu","不用柴的火，謝夫很需要。可是，用它煮東西，會苦。"],["player","你怎麼知道？"],["xiefu","報告，火裡有不甘心。主人說過，心情會跑進菜裡。"]],
        "3": [["xiefu","城牆，四面。出口，一個。弩，二十四架，都沒有鬆弦。"],["xiefu","建議，少掌櫃不要站在正中間。"]],
        "4": [["xiefu","匾額上的字，是「白門」。樓上，有人在舞戟。"],["xiefu","這兩個字，殺氣太重。謝夫預估，在客棧裡提一次，當天摔破的盤子，多三個。"]],
        "deep": [["xiefu","帥案上，沒有令箭。也沒有糧食。"],["xiefu","沒有飯吃的軍隊，不會聽話。謝夫，應該帶鍋來。"],["xiefu","下一次，謝夫會帶鍋。"]],
      },
      xia: {
        "1": [["xiefu","未知食材，六種。謝夫的腹中食錄，需要增補。請求：各帶一份。"],["xiefu","浪花是桃紅色的。嘗試結果：還是鹹的。"],["player","你喝了？"],["xiefu","報告，只有一小口。銅殼，不會拉肚子。"]],
        "2": [["xiefu","蟠桃，直徑三寸。甜度，超出刻度。"],["xiefu","謝夫摘了一顆，樹上又長出一顆。這種樹，客棧後院需要。"]],
        "3": [["xiefu","瀑布的水，入口，沒有味道。吞下去以後，喉嚨有一點甜。"],["xiefu","石階很滑。謝夫的腳，是銅的。請少掌櫃，扶著謝夫。"],["player","平常都是你扶我。"]],
        "4": [["xiefu","仙芝，會發光。心核食錄裡沒有記載。謝夫，非常想切一片。"]],
        "deep": [["xiefu","殿頂有一個圓口。霞光，照在正中間。那裡，沒有人。"],["xiefu","地上有一塊，灰塵比較少。有人，在這裡坐了很久。"]],
      },
      guixu: {
        "1": [["xiefu","沉船，數量：無法計算。有的船艙，燈還亮著。"],["xiefu","謝夫，在找一艘船。這一區，都不符合。謝夫，再找一次。"],["player","什麼船？"],["xiefu","……主人出門的時候，坐的那一艘。"]],
        "2": [["xiefu","方向，全部錯誤。"],["xiefu","報告，湯在這裡，會從碗裡飛走。謝夫，不建議在此用餐。"]],
        "3": [["xiefu","肋骨，一共三十六對。這條鯨魚的骨頭，夠客棧熬三年。"],["player","這你也算？"],["xiefu","謝夫是廚師。看到骨頭，先想到高湯。"]],
        "4": [["xiefu","燈塔，白石。燈，沒有熄過。"],["xiefu","守燈的人在這裡，等了很久。等待這件事，謝夫，懂。"],["xiefu","漩渦底下，有東西在翻身。體積，量不出來。"]],
        "deep": [["xiefu","光，沒有。聲音，沒有。"],["xiefu","客棧的灶房，最安靜的時候，還有水滴的聲音。這裡，沒有。謝夫，想回去。"]],
      },
      jing: {
        "1": [["xiefu","鏡子裡，謝夫的數量，持續增加。現在，三十一個。"],["xiefu","每一個，都端著一道涼掉的菜。謝夫，不想數了。"]],
        "2": [["xiefu","廚房的灶，倒掛在天花板。無法生火。謝夫，不喜歡這裡。"],["player","那就不進去了。"],["xiefu","同意。謝夫的灶，只有一個。"]],
        "3": [["xiefu","台上的人影，正在重複同一段台詞。次數，超過一千。"],["xiefu","謝夫，沒有「沒說出口的話」。謝夫的話，都報告完了。"],["player","全部？"],["xiefu","……分析中。"]],
        "4": [["xiefu","「如果」，是無法驗證的條件。謝夫，不計算這個。"],["player","你在這裡站了有一盞茶了。"],["xiefu","……是。已經，開始計算了。請少掌櫃，拉謝夫走。"]],
        "deep": [["xiefu","顏色：白。物體：無。謝夫的影子，也沒有。"],["xiefu","報告，謝夫還記得少掌櫃的臉。也記得，今天的晚膳菜單。"],["player","這兩樣夠用了，走。"]],
      },
      yunque: {
        "1": [["xiefu","高度：無法測量。謝夫的銅殼結霜了。謝夫，繼續走。"],["xiefu","每一級，放著一盞燈。點亮的數量：零。謝夫，繼續數。"]],
        "2": [["xiefu","柱子上有閃電。謝夫是銅做的。建議，謝夫離柱子遠一點。"],["player","你也離我遠一點，別連累我。"],["xiefu","收到。距離，三步。"]],
        "3": [["xiefu","漏壺，大多數是乾的。還在滴水的，不到十只。"],["xiefu","謝夫「想」替乾的壺加水。可是，不知道水放在哪裡。"]],
        "4": [["xiefu","樓頂有木架一個。掛鉤，磨損很多。"],["xiefu","謝夫判斷，有人每天使用。同一個時間，同一個動作。跟謝夫一樣。"]],
      },
      jie: {
        "1": [["xiefu","謝夫的紀錄裡，今天早上出現了很多次。謝夫，不明白。謝夫，都留著。"],["xiefu","那一天，謝夫還在地宮裡。可是，謝夫知道，鹽放在哪一格。"]],
        "2": [["xiefu","長桌，沒有盡頭。客人，全部到齊。"],["xiefu","菜，沒有人吃完。謝夫，無法收盤子。謝夫的心核，忽冷忽熱。"]],
        "3": [["xiefu","書，很多。書脊，沒有字。"],["xiefu","報告，謝夫翻開一本。裡面是菜單，字跡是謝夫的。"],["player","最後一頁是什麼菜？"],["xiefu","每一本，最後一頁，都是同一碗湯。"]],
        "4": [["xiefu","桌子，擦過。擦法，是謝夫的擦法。"],["xiefu","可是，謝夫不會讓灶冷掉。這裡的謝夫，去哪裡了？"]],
        "5": [["xiefu","上半的砂，剩下不到一成。"],["xiefu","少掌櫃，砂流完之前，謝夫要再做一頓晚膳。給「家人」。"],["player","這個詞用對了。"]],
      },
    },
    lubu: {
      market: {
        "gate": [["lubu","好寬的驛道！吾要放赤兔在上面跑個痛快！"],["player","半夜跑馬，驛站的人還當來了急報。"],["lubu","那就慢慢走！赤兔，汝聽到沒有？慢、慢、走！"]],   // v159：村口第一次同行
        "dock": [["lubu","哼，這麼多水。吾在下邳被大水圍過一回，從此見了水就不痛快！"],["player","這裡是碼頭，水淹不上來。"],["lubu","吾知道！少掌櫃，汝走靠裡面那一邊。"]],   // v159：碼頭第一次同行
        "1": [["lubu","哈哈哈！好熱鬧！吾要把這整條街的烤肉都買下來！"],["player","你這個月的工錢，只夠買三串。"],["lubu","那就三串！老闆，給吾挑最大的！"]],
      },
      river: {
        "1": [["lubu","吾先帶赤兔到河邊喝水！喂，赤兔，魚都讓汝嚇跑了！"],["lubu","少掌櫃看好了！徒手撈魚，吾也是天下無雙！"]],
      },
      quarry: {
        "1": [["lubu","區區礦坑，吾一戟就能挖通！"],["player","挖通了，坑就塌了。先幫忙搬石頭。"],["lubu","搬就搬！吾一次三塊！賞錢記得算！"]],
        "2": [["lubu","這木樑也太矮了！吾的雉雞翎又勾住了！"],["lubu","哼，幾根爛木頭！撐不住的話，吾拿肩膀頂著，汝等先走！"],["player","又還沒垮。"],["lubu","……那吾先不頂。"]],
        "3": [["lubu","哼，這算什麼河！吾還想捲袖子打水仗，連個浪都沒有！"],["lubu","蘑菇會發光！摘一朵回去，掛在赤兔的馬廄當燈！"]],
        "4": [["lubu","哼，這些石頭有眼光！知道吾要來，先把自己擦亮了！"],["lubu","每一面水晶裡都有一個吾！果然個個天下無雙！"],["player","裡面也有很多個我，怎麼不誇兩句？"],["lubu","少掌櫃嘛……看起來個個都很會算帳！"]],
        "5": [["lubu","好熱！虎牢關的夏天都沒這麼熱！"],["lubu","那些黑石頭排得跟獠牙一樣。底下躲著個大傢伙，吾聞得出來！"]],
        "deep": [["lubu","光聽見火在燒，連一聲戰鼓都沒有！吾不習慣！"],["lubu","吾自己來！咚、咚、咚！少掌櫃，汝倒是跟著喊啊！"]],
      },
      tomb: {
        "1": [["lubu","將軍陵？哼，天下的將軍，在吾面前都要退三步！"],["lubu","不過這霧有點涼。少掌櫃，汝要是想走吾前面，也行。"],["player","天下無雙的人，叫我走前面？"],["lubu","吾走後面是替汝斷後！"]],
        "2": [["lubu","誰躲在樹林裡看吾！有膽子就出來！"],["lubu","不出來？那吾也不過去。兵法上這叫按兵不動！"]],
        "3": [["lubu","墳修得這麼高，裡面埋的，生前一定是個大官！"],["lubu","哼，官做得再大，也就剩這一堆土。這件事吾清楚。"]],
        "4": [["lubu","……連一塊碑都沒有。"],["lubu","打完仗沒人來收的兵，都是這麼埋的。吾見得多了。"]],
        "5": [["lubu","石人石馬排得不錯！這位將軍懂排場！"],["lubu","就是這石馬，跟赤兔差了十萬八千里！"],["player","你連石馬都要比？"]],
        "6": [["lubu","好大一口銅棺！裡面這位將軍，生前一定很能打！"],["lubu","少掌櫃，打完以後，那些寶箱分吾一箱當賞，行不行？"]],
        "deep": [["lubu","有船沒船夫？那吾自己划！"],["lubu","少掌櫃，赤兔上去的話，這船載不載得動？"],["player","載得動也不准上去。"]],
      },
      fox: {
        "1": [["lubu","狐狸？吾當年……咳，吾什麼都沒想起來。"],["player","你當年怎麼了？話別說一半。"],["lubu","沒怎麼！汝看，這燈籠真亮！走走走，往前走！"]],
        "2": [["lubu","什麼迷魂陣！有膽子出來跟吾打一場，躲在霧裡算什麼本事！"],["player","你罵的是一根竹子。"],["lubu","吾知道！吾罵的是竹子後面的！"]],
        "3": [["lubu","藍色的火，居然不燙手！吾抓到一團了……跑了！"],["lubu","哈哈哈！這狐火有意思！夜市的雜耍都沒這麼好看！"]],
        "4": [["lubu","這月亮大得不像話！吾一箭就能……算了，射下來，客棧也沒地方擱。"],["lubu","每座小墳前面都有花。死了還有同伴記得，人倒未必。"]],
        "5": [["lubu","這棵樹上掛了這麼多紅繩！吾也要掛一條！"],["player","你想求什麼？"],["lubu","求、求吾以後端盤子別再摔了！汝不准說出去！"]],
        "deep": [["lubu","什麼鬼天氣，甲片都黏在吾身上了！"],["player","那把披風拉緊一點。"],["lubu","汝拿去披！吾嫌它礙事！又不是看汝在發抖！"]],
      },
      mech: {
        "1": [["lubu","這座地宮的銅牆，比吾當年的營寨還結實！吾要收編！"],["lubu","這地板一踩就陷半寸！吾是不是又胖了？"],["player","那是機關，不怪你。不過你最近的飯確實添多了。"]],
        "2": [["lubu","這兩排銅人站得真直！喂，見了吾怎麼不行禮！"],["player","三百年沒動過了，你跟它們計較。"],["lubu","站了三百年，動都不動？這份定力，吾服！"]],
        "3": [["lubu","三丈高的水車！吾去扳停它看看！"],["player","不准！整座地宮都靠它推著。"],["lubu","吾就說說，又沒真的去扳。"]],
        "4": [["lubu","滿地圖紙！這個工匠比吾還不會收拾！"],["lubu","咦，這張畫的是一碗麵？連麵要切多寬都量過！此人了不起！"]],
        "deep": [["lubu","中間空著一個位子，一定是主帥的！吾去坐坐看！"],["lubu","……不對。不該坐的位子吾坐過太多了。這個，不坐。"]],
      },
      sword: {
        "1": [["lubu","劍？吾向來只用戟。不過這裡的殺氣，吾喜歡。"],["lubu","鏽成這樣，還插得筆直！有骨氣！"]],
        "2": [["lubu","這坑裡的劍，數都數不完！全拿去打成戟，夠吾用一萬年！"],["player","這話讓埋劍的高人聽見，非叫你劈一萬年的柴不可。"],["lubu","那句話吾沒說過！汝什麼都沒聽到！"]],
        "3": [["lubu","水底全是斷劍。打輸了的兵器，吾不愛看。"],["player","你的畫戟也打輸過？"],["lubu","哼，畫戟沒輸過！輸的是吾！……汝不准跟赤兔說。"]],
        "4": [["lubu","那把劍比吾還高！總算有一件配得上吾的！"],["lubu","崖上有東西在等人上去比試。這種氣息，吾認得！"]],
        "deep": [["lubu","斷劍的劍尖全朝上，風一吹就一起叫！還不服氣呢！"],["lubu","好！斷了還不肯倒！吾的畫戟替它們壓陣！"]],
      },
      star: {
        "1": [["lubu","天上最亮的那顆，一定是吾的將星！少掌櫃，汝說是吧？"],["player","那是北斗星。"],["lubu","那吾的將星，就是北斗旁邊那顆！也很亮！"]],
        "2": [["lubu","湖裡的星星比天上還多！撈一顆回去給赤兔玩！"],["lubu","撈不起來！這座湖在耍吾！"]],
        "3": [["lubu","腳、腳下怎麼是空的！"],["lubu","吾不是怕！吾是……擔心赤兔沒走過這種路！"],["player","赤兔在客棧，沒跟來。"]],
        "4": [["lubu","這個大銅球轉得真慢！吾推它一把！"],["lubu","台上有野獸的味道。比狼大，比狼兇。吾手癢了！"]],
        "deep": [["lubu","石頭上這幾道爪痕，下手的力道，不比吾小！"],["player","把手收回來，別跟石頭比。"],["lubu","誰要比了！吾只是……量一下。"]],
      },
      hulao: {
        "1": [["lubu","……虎牢關。吾回來了。"],["lubu","斷掉的城牆還是這幾段。牆上的旗子，認不出是哪一家的了。"],["player","你還好嗎？"],["lubu","……沒事。這一段吾想走慢一點。"]],
        "2": [["lubu","……這把烽火當年就是為吾點的。"],["lubu","好幾路人馬，全盯著這把火趕過來。人都不在了，火還燒著。"]],
        "3": [["lubu","這是甕城。敵人一進來，四面城牆上的弩就一起放，一個都逃不出去。"],["lubu","吾守過這種城，也讓人圍在裡面過。哪一邊都不好受。"]],
        "4": [["lubu","……是白門樓。少掌櫃，樓上那塊匾，吾不太想抬頭看。"],["player","不想上去就改天再來。"],["lubu","不用改天。樓上那個人的步法，吾熟得很。得上去看看。"]],
        "deep": [["lubu","帥案上沒有令箭，帳裡沒有糧。這樣的中軍帳吾待過。"],["lubu","沒糧的時候，兵是拿什麼眼神看主帥的，吾到現在還記得。"]],
      },
      xia: {
        "1": [["lubu","仙島！吾要在這裡插上「雲來」的大旗！"],["player","你哪來的旗？"],["lubu","後院晾的桌布！吾帶來了！"]],
        "2": [["lubu","桃子有拳頭那麼大！吾要一口氣吃十顆！"],["lubu","赤兔也愛吃甜的。少掌櫃，吾帶幾顆回去行不行？"]],
        "3": [["lubu","好威風的水！從天上掛下來，跟大旗一樣！"],["lubu","石階鑿在水邊，滑得很！少掌櫃，抓好吾的披風！"]],
        "4": [["lubu","亭子蓋在雲上面！仙人真會享福！"],["lubu","池子裡有條很長的東西在游。哈哈哈！水裡的，吾還沒打過！"]],
        "deep": [["lubu","這麼大一座殿，一個人都沒有！連個奉茶的都沒留下！"],["player","上面那張椅子，你想坐嗎？"],["lubu","哼，坐那種地方，要盛第二碗飯都沒人聽見！吾坐客棧靠門那一桌就好！"]],
      },
      guixu: {
        "1": [["lubu","這麼多船！湊起來都不只一支水軍了！"],["lubu","可惜全是沉的，桅杆一根一根，跟墓碑似的。少掌櫃，吾本來就不喜歡打水戰。"]],
        "2": [["lubu","吾的雉雞翎怎麼全飄起來了！"],["player","挺好看的。像隻孔雀。"],["lubu","吾是猛虎！不是孔雀！"]],
        "3": [["lubu","這麼大一條魚！活著的時候怎麼沒讓吾遇上！"],["player","遇上了，你要跟牠打？"],["lubu","打贏了就烤，夠全軍吃一個月！打輸了……那就換牠吃一頓！"]],
        "4": [["lubu","一個人守這座孤塔，連個換班的都沒有！"],["lubu","這份耐性吾比不上。……吾當年連一座城都沒守住。"],["lubu","漩渦底下有東西在翻身，個頭不小！"]],
        "deep": [["lubu","這地方連吾的嗓門都傳不遠！"],["lubu","吾、吾才不怕！汝走吾後面就是了。"]],
      },
      jing: {
        "1": [["lubu","鏡子裡全是吾！一、二、三……好一支呂布軍！"],["lubu","等等，有幾個吾，鎧甲不一樣，旗號也不一樣。不看了。"]],
        "2": [["lubu","裡面那個倒吊著的跑堂……是吾？"],["lubu","哼，他一個盤子都沒摔！一定是假的！"],["player","這麼認倒是準。"]],
        "3": [["lubu","台上演的都是當年該說沒說的話。吾也有幾句，欠很久了。"]],
        "4": [["lubu","哼，「如果」！吾也想過，如果那時候沒換旗，如果聽了別人的勸。……想也沒用。"],["player","走吧，回去吃飯。"],["lubu","嗯。今天吃三碗。"]],
        "deep": [["lubu","白茫茫一片！吾的影子呢！"],["lubu","少掌櫃，快說一遍，吾是誰！"],["player","雲來客棧的跑堂，盤子摔得最多的那個。"],["lubu","對！摔得最多的那個，就是吾！"]],
      },
      yunque: {
        "1": [["lubu","哈哈哈！吾到天上來了！"],["lubu","一級一盞燈？吾全給它點起來！"],["player","一千盞你要點到什麼時候？"],["lubu","那吾只點最上面那一盞！"]],
        "2": [["lubu","柱子上纏著閃電！好！這才配得上吾的戟！"],["lubu","桌上還有一盤沒下完的棋？這一步分明該衝過去！誰下的，這麼慢！"]],
        "3": [["lubu","漏壺滴滴答答的，聽得吾都要打瞌睡了！"],["player","你剛剛頭點了一下。"],["lubu","吾是在點頭！這些壺……做得很好！"]],
        "4": [["lubu","樓頂這個木架，吾一戟就挑下來！不能挑？好吧。"],["player","木架擦得一塵不染，八成是樓裡守夜人的傢伙，別挑壞了。"],["lubu","吾就摸了一下！又沒真的挑！"]],
      },
      jie: {
        "1": [["lubu","這個早晨吾吃過同一碗飯，還添了三次！……怎麼肚子還是餓的？"],["player","這扇門後面，是客棧開張那天。"],["lubu","哈哈哈！汝打破了一個碗！每一扇門後面都打破一次！原來不只有吾！"]],
        "2": [["lubu","好長的桌子！這麼多客人，吾一個人端不完！"],["lubu","奇怪，沒人催菜，也沒人罵吾上錯桌。這種宴席吾不喜歡。"]],
        "3": [["lubu","封面上沒有字，吾怎麼知道哪一本在寫吾！"],["player","一本一本翻啊。"],["lubu","有了！這本寫吾摔了盤子！這本也是！哼，寫書的眼睛有問題！"]],
        "4": [["player","三號桌的客人，兩碗麵……啊，喊習慣了。"],["lubu","……來了！兩碗麵！"],["lubu","……沒有人。少掌櫃，這種客棧吾待不住。"]],
        "5": [["lubu","好大一座沙漏！少掌櫃，砂流完了會怎麼樣？"],["player","我也不知道。上去看了才曉得。"],["lubu","好！管它怎麼樣，吾這次不換地方了！吾跟著汝走！"]],
      },
    },
    yaoguang: {
      market: {
        "gate": [["yaoguang","{P}，那間小廟裡坐著一個白鬍子老爺爺。我在天上怎麼沒見過他？"],["player","那是土地公。他不住天上，就待在村子裡，保佑這一帶平平安安的。"],["yaoguang","一直待在這麼小的廟裡呀。晚上風這麼大，他冷不冷？"]],   // v159：村口第一次同行
        "dock": [["yaoguang","{P}，這些船半夜才回來。船上的人不睏嗎？"],["player","魚得趕在天亮以前，送到魚行去。"],["yaoguang","那我們早上吃的魚，就是他們半夜打的？我要過去跟他們說謝謝。"]],   // v159：碼頭第一次同行
        "1": [["yaoguang","從天上看，這裡是一團暖暖的橘色。裡面原來都是吃的呀！"],["yaoguang","{P}，那一串紅紅亮亮的是什麼？有人把小星星串起來了嗎？"],["player","糖葫蘆。買一串給妳，吃了就知道。"]],
      },
      river: {
        "1": [["yaoguang","星星掉進河裡了……不對，是天上的姊姊們在照鏡子。"],["yaoguang","{P}，我用手一撈，她們就碎掉了。等一下會自己好嗎？"],["player","會，等水不動就好了。妳順便幫我撈兩隻蝦上來。"]],
      },
      quarry: {
        "1": [["yaoguang","再往下走就是地底了吧，好黑。有你們在，我不怕。"],["yaoguang","{P}，月亮一照，這些石頭都白白的。我們那邊的地面也有點像這樣。"]],
        "2": [["yaoguang","{P}，那台小車停在這裡多久了呀？它還在等人來推嗎？"],["player","礦工收工很多年了，不會回來推它了。"],["yaoguang","……那我推它一下，好不好？一下就好。"]],
        "3": [["yaoguang","蘑菇會發藍光耶。它們也是掉下來的星星嗎？"],["yaoguang","這條河沒有聲音，我分不出哪邊是水。{P}，你走前面好不好？"]],
        "4": [["yaoguang","好亮呀。地底下也有自己的星空。"],["player","這是水晶，敲一點回去能賣錢。"],["yaoguang","{P}，敲下來的時候，它們會痛嗎？那敲小塊一點的好了。"]],
        "5": [["yaoguang","{P}，這裡好熱。太陽姊姊旁邊，也是這麼熱。"],["yaoguang","那些黑黑尖尖的石頭，排得跟牙齒一樣。裡面是不是住著什麼？"]],
        "deep": [["yaoguang","{P}，中間那塊紅紅的石頭，是不是掉下來很久的星星？還沒有涼呢。"],["yaoguang","岩漿一上一下的。是誰在底下呼吸呀？"]],
      },
      tomb: {
        "1": [["yaoguang","這裡的魂魄，都沒有人作伴。我替它們點一盞星光吧。"],["player","點太亮會不會把它們吵醒？"],["yaoguang","那我點一顆，跟螢火蟲一樣小。"]],
        "2": [["yaoguang","樹把月亮遮住了，我看不到姊姊們。"],["player","怕的話就拉著我的袖子走。"],["yaoguang","那我拉著喔。{P}，姊姊們看不到我，你要看著我。"]],
        "3": [["yaoguang","那些小小的火是什麼呀？飄得好慢。"],["player","鬼火。妳別跟著走。"],["yaoguang","我不跟。{P}，那可以對它們揮揮手嗎？"]],
        "4": [["yaoguang","月亮紅了。在天上的時候，我沒看過它這個樣子。"],["yaoguang","{P}，烏鴉叫得好大聲。是在趕我們走嗎？"]],
        "5": [["yaoguang","石頭做的人和馬站了這麼久，都沒有人跟他們說「辛苦了」。"],["yaoguang","{P}，「辛苦了」是這樣用的，對嗎？"],["player","對。不過他們是石頭做的，聽不到。"]],
        "6": [["yaoguang","綠色的火我第一次看到。{P}，那個大箱子裡睡著誰呀？"],["yaoguang","他一個人睡這麼大的房間，不怕黑嗎？"]],
        "deep": [["yaoguang","天上的船順著星星走。這一艘對著的方向，一顆星星也沒有。"],["yaoguang","{P}，搭上去的人，找得到回家的路嗎？"]],
      },
      fox: {
        "1": [["yaoguang","狐狸們在看我。牠們知道我是從天上來的嗎？"],["player","也可能在看我們有沒有帶吃的。"],["yaoguang","那這包糖分給牠們。{P}，狐狸可以吃糖嗎？"]],
        "2": [["yaoguang","霧這麼白，星星都看不到了。我不認得方向。"],["yaoguang","{P}，你走慢一點好不好？"]],
        "3": [["yaoguang","藍色的火浮在水上，好漂亮呀。"],["yaoguang","溪水好亮，銀河倒進來了。{P}，我可以蹲下來看嗎？"]],
        "4": [["yaoguang","{P}，月亮好大。我有點不敢抬頭。"],["yaoguang","這些小小的石狐狸下面，都睡著一隻狐狸嗎？白花也開得好安靜。"]],
        "5": [["yaoguang","{P}，樹上綁了好多紅繩子。一條就是一個願望嗎？"],["player","差不多。妳也想綁一條？"],["yaoguang","以前都是別人對著我許願。……我也可以許呀？"]],
        "deep": [["yaoguang","{P}你看，雪有六個角，每一片都不一樣。"],["player","妳在天上沒看過雪？"],["yaoguang","看過呀，都是從上面看的。我不知道它落在手上會化掉。"]],
      },
      mech: {
        "1": [["yaoguang","齒輪都按著規矩轉，跟天上的星宿一樣，不能停。"],["yaoguang","地板會「喀」一聲陷下去耶。{P}，我再踩一次好不好？"],["player","不好。踩錯地方會有箭飛出來的。"]],
        "2": [["yaoguang","天花板上的大輪子轉得好慢。北斗繞一圈，也差不多這麼慢。"],["yaoguang","{P}，兩邊的銅人都不說話。他們在排隊嗎？"]],
        "3": [["yaoguang","{P}，原來整座地宮都是這條河在推呀。"],["yaoguang","天上沒有水車，我們是自己轉的。自己轉比較累喔。"]],
        "4": [["yaoguang","圖紙角落畫了好多小星星。他熬夜的時候，也會抬頭看天嗎？"],["yaoguang","{P}，那時候我還在天上。說不定看過他的燈。"]],
        "deep": [["yaoguang","{P}，那個位子在等誰呀？"],["player","不知道。妳想坐坐看？"],["yaoguang","不要。坐上去就不能亂跑了，我才剛學會在地上走路呢。"]],
      },
      sword: {
        "1": [["yaoguang","{P}，這座山從天上看得到喔。白白的，跟一柄劍插在地上一樣。"],["yaoguang","每次從雲上看下來，我都在想，是誰插的呀。"]],
        "2": [["yaoguang","坑裡好多好多劍。{P}，下面的霧裡有聲音，誰在唱歌呀？"],["player","沒人唱歌，是坑裡的劍自己在響。"],["yaoguang","劍也有話想說呀。"]],
        "3": [["yaoguang","水好冰。水底那一層亮亮的，都是斷掉的劍嗎？"],["player","嗯，都是斷了才放進來的。"],["yaoguang","那它們在水裡，晚上看得到星星。{P}，這樣很好。"]],
        "4": [["yaoguang","在天上的時候，每天晚上都有一道細細的光，從這裡朝我飛過來。"],["yaoguang","我不知道那是什麼。今天它離我好近。"],["player","妳在發抖。要不要先回去？"],["yaoguang","不回去。{P}，我想知道那道光是誰。"]],
        "deep": [["yaoguang","{P}，這裡看不到天。"],["player","這麼底下當然看不到。"],["yaoguang","嗯。我想跟姊姊們說一聲，我很好，叫她們別擔心。"]],
      },
      star: {
        "1": [["yaoguang","我就是掉在這裡的。……我們走慢一點，好不好？"],["yaoguang","燈籠裡燒的是星光，我們那邊的光。"],["player","想家了？"],["yaoguang","有一點。可是台階還這麼長，我想先跟{P}一起走完。"]],
        "2": [["yaoguang","這個坑是我砸出來的嗎……對不起。"],["player","妳在跟湖道歉？"],["yaoguang","嗯。{P}你看，它現在裝了好多星星，應該沒有生我的氣。"]],
        "3": [["yaoguang","{P}，腳底下是銀河耶。以前我都從上面看它。"],["player","看得到妳以前的家嗎？"],["yaoguang","看得到。第七個位子現在是黑的。……沒關係，我知道我在這裡。"]],
        "4": [["yaoguang","渾天儀還在轉。第七個位置空著，那裡本來是我。"],["yaoguang","姊姊們一定看得到我站在這裡。"],["yaoguang","{P}，你站我旁邊好不好？她們就知道，我不是一個人。"]],
        "deep": [["yaoguang","{P}，我掉下來的那天好像聽到過什麼在叫。……那個聲音我現在還記得。"]],
      },
      hulao: {
        "1": [["yaoguang","一千年前的那場仗，天上的星星都在看。看到後來，大家都哭了。"],["yaoguang","{P}，旗子都破成這樣了還插著。是不是沒有人跟它說，可以休息了？"]],
        "2": [["yaoguang","{P}，原來這把火燒了一千年呀。"],["yaoguang","從天上看，它就一個小紅點。我還以為是哪顆迷路的星星。"]],
        "3": [["yaoguang","這裡只看得到一小塊天，姊姊們全都不見了。"],["player","這叫甕城，進來的人很難出去。"],["yaoguang","{P}，那我們為什麼要進來呀？"]],
        "4": [["yaoguang","{P}，樓上那個人影子好長，都蓋到我們腳邊來了。"],["yaoguang","一個人在月亮下面練了這麼久，他在等誰來看呀？"]],
        "deep": [["yaoguang","桌子上空空的。{P}，打仗的人不吃飯嗎？"],["yaoguang","從天上看，營火都小小的，很漂亮。我不知道底下的人是餓著肚子點的。"]],
      },
      xia: {
        "1": [["yaoguang","這座島我在天上看了好多年。{P}，我今天踩到它的沙子了！"],["yaoguang","沙子是暖的，浪是桃紅色的。跟我記得的一樣！"],["player","記得航路就很厲害了，妳連顏色都記得。"]],
        "2": [["yaoguang","桃子長在雲上面耶，好大一顆。"],["yaoguang","{P}，可以摘一顆嗎？「不問自取」是不好的意思，對不對？"],["player","是不好。不過這裡沒有主人可以問，妳摘一顆吧。"]],
        "3": [["yaoguang","石階好滑。{P}，手借我牽。"],["player","好，抓緊了。"],["yaoguang","嗯！我以前看人家手牽手走路，都以為是怕對方跑掉。"]],
        "4": [["yaoguang","池子邊的仙芝會發光，一小盞一小盞的。"],["yaoguang","姊姊們說過這裡的水很甜。{P}，我想嚐一口。池子裡的那一位在看我。"]],
        "deep": [["yaoguang","屋頂開了一個圓圓的洞，霞光剛好照在正中間。"],["yaoguang","這裡本來有琴聲的。我在天上聽了好多年，每天都等它開始。……{P}，後來有一天就沒有了。"]],
      },
      guixu: {
        "1": [["yaoguang","海水全往洞底掉，好像星河倒進深淵裡。這裡太暗了，我比較想回客棧。"]],
        "2": [["yaoguang","宮殿掛在頭頂上。哪邊才是天呀？"],["yaoguang","{P}，星星不會頭暈的。我現在會了。"]],
        "3": [["yaoguang","{P}，好大的骨頭。牠活著的時候，一定比客棧大好多。"],["yaoguang","海藻在骨頭縫裡發光。是誰替牠點的燈呀？"]],
        "4": [["yaoguang","從天上往下看，整片海上，就這盞燈不會眨眼。"],["yaoguang","{P}，原來它這麼高呀。我以前只看到小小的一點，還以為是哪個姊姊掉下去了。"]],
        "deep": [["yaoguang","好安靜，比天上還安靜。"],["yaoguang","這裡一顆星星都看不到。沒關係，{P}，我自己會發光，你跟著我走。"]],
      },
      jing: {
        "1": [["yaoguang","鏡子裡有好多個我。有的在天上發亮，有的蹲在客棧啃糖葫蘆。"],["yaoguang","有人叫名字的，是哪一個？"],["player","瑤光。我叫的就是妳。"],["yaoguang","……嗯，在這裡。謝謝你，{P}。"]],
        "2": [["yaoguang","那間客棧沒有粥的味道。"],["yaoguang","{P}，那不是家。我聞得出來。"]],
        "3": [["yaoguang","想說的話要早一點說。{P}，我記住了。"],["player","那妳現在想說什麼？"],["yaoguang","……我餓了。"]],
        "4": [["yaoguang","{P}，如果那時候我沒有掉下來……不要，我不想知道那一邊是什麼樣子。"]],
        "deep": [["yaoguang","好白。在天上當光點的時候，就是這樣。"],["player","妳還好嗎？"],["yaoguang","我捏了自己的臉，會痛耶。那就好。光點不會痛的。"]],
      },
      yunque: {
        "1": [["yaoguang","每一級台階都放著一盞燈，一盞都沒亮。"],["yaoguang","{P}，我借它們一點星光，可以嗎？一下下就好，不會吵到別人的。"]],
        "2": [["yaoguang","柱子上纏著閃電。雷公伯伯今天好忙呀。"],["player","妳認識雷公？"],["yaoguang","認識呀。他嗓門好大，可是怕扎針。{P}，你別說是我說的。"]],
        "3": [["yaoguang","{P}，「漏刻」是用來數時間的，對嗎？"],["yaoguang","那乾掉的壺，是時間用完了嗎？"],["player","說不定只是沒人添水。"],["yaoguang","那我們也要記得添。客棧那只，今天換我去。"]],
        "4": [["yaoguang","{P}，從這裡看星星好近。一個人看會冷吧。"],["player","現在有兩個。"],["yaoguang","嗯。那就不冷了，只有鼻子冷。"]],
      },
      jie: {
        "1": [["yaoguang","門後面那天是一月初一吧？{P}，那天我還在天上，門口的鞭炮聲，我怎麼會記得呀？"]],
        "2": [["yaoguang","{P}，那邊有一碗粥還在冒煙。等這麼久了，怎麼都不涼呢？"]],
        "3": [["yaoguang","書排得好長，看不到頭。"],["player","妳猜裡面寫什麼？"],["yaoguang","{P}，大概是我每一次學會「打烊」是什麼意思吧。"]],
        "4": [["yaoguang","桌子擦得好乾淨。"],["yaoguang","{P}，有人一直在等我們回來呀。等人有一點苦，我知道。"]],
        "5": [["yaoguang","這個地方天上看不到。我以前還以為每一年都是新的。"],["yaoguang","{P}，要是又重來一次，大家還會叫我的名字嗎？"],["player","會。重來幾次都會叫，叫到妳嫌煩。"]],
      },
    },
    baizhi: {
      market: {
        "gate": [["baizhi","榕樹下那幾位老人家，這個時辰了還不睡。"],["baizhi","年紀大了，晚上睡不好。我明天抓幾帖酸棗仁湯過來，比坐在這裡吹風有用。"],["player","現在不過去跟他們說？"],["baizhi","現在過去要被拉著聊到天亮。明天再來。"]],   // v159：村口第一次同行
        "dock": [["baizhi","你看那幾個船家的手，指關節都腫了。整夜泡在冷水裡，濕氣進骨頭了。"],["baizhi","我回去配一罐藥酒，讓他們收工擦。不收錢，拿魚來換。"],["player","這樣做生意不虧本？"],["baizhi","不虧。魚燉了湯，大家都補到了。"]],   // v159：碼頭第一次同行
        "1": [["baizhi","夜市的藥攤，十個有九個賣假藥。我過去看看。"],["baizhi","那一攤的「千年人參」，是蘿蔔乾染的。"],["player","要當場拆穿他嗎？"],["baizhi","不用。我去買一根，再告訴他，那種染料吃了傷肝。"]],
      },
      river: {
        "1": [["baizhi","溪邊有車前草和魚腥草，都用得上。我採一點帶回去。"],["baizhi","鞋子脫了再下水。泡濕了著涼，我可不治。"],["player","我就想撈兩隻蝦。"]],
      },
      quarry: {
        "1": [["baizhi","再往下走濕氣重。回去一人一碗薑湯，不准不喝。"],["baizhi","石料的邊角利。手劃破了馬上跟我講，不准自己吸一吸就算了。"]],
        "2": [["baizhi","灰很細。拿塊布把口鼻掩住，別大口吸氣。"],["baizhi","礦車上還放著水壺。當年的礦工肺都不好，這種地方待久了會咳血。"]],
        "3": [["baizhi","這裡濕氣重，誰的膝蓋會痠就先跟我說。"],["player","才走沒幾步。"],["baizhi","等你走到痠了才講，就得找人揹你出去。"]],
        "4": [["baizhi","水晶自己會亮，不用點火把。大家少吸一點煙。"],["baizhi","紫水晶磨成粉能安神，我敲一小塊帶回去。入藥用的，你那是什麼眼神？"],["player","我可什麼都沒說。"]],
        "5": [["baizhi","熱氣重。每個人喝水，現在就喝。"],["baizhi","臉發紅卻不流汗，就是快中暑了。誰這樣就馬上跟我說。"]],
        "deep": [["baizhi","這裡的氣會燙傷喉嚨。拿濕布把口鼻掩住。"],["baizhi","這句話我好像站在同一個位置說過一次。算了，你先掩好。"]],
      },
      tomb: {
        "1": [["baizhi","屍氣傷身。一人含一顆藥丸再進去。放心，這次是甜的。"],["baizhi","霧裡看不清腳下，墓碑又歪。小心扭到腳。"],["player","真的是甜的。妳以前給我的，明明都是苦的。"]],
        "2": [["baizhi","這種林子底下全是爛葉子。先試一試再踩，別一腳陷進去。"],["player","我心跳得有點快。"],["baizhi","正常。呼吸放慢，跟著我。吸氣，吐氣。"]],
        "3": [["baizhi","這座墳好大。生前再有錢，病了還不是跟大家喝一樣苦的藥。"],["player","有錢人不能喝甜一點的？"],["baizhi","不能。加了糖藥效就差了。"]],
        "4": [["baizhi","埋在這裡的，多半沒有家人來收。瘟疫那年，我們村外也有這樣一片土丘。"],["baizhi","走吧。我沒事，剛剛替自己把過脈，很穩。"],["player","自己把的不算數。"]],
        "5": [["baizhi","墓道不通風。火把越燒越小，就是氣不夠了，馬上退出來。"],["baizhi","石人石馬排得這麼整齊。這位將軍生前很講規矩。"]],
        "6": [["baizhi","火是綠的，那種煙不能多吸。別站下風。"],["baizhi","棺材那麼大。裡面不管是什麼，都不歸我治。"]],
        "deep": [["baizhi","我送過很多病人，每次都只能送到門口。……門口再過去，是這個樣子。"]],
      },
      fox: {
        "1": [["baizhi","這裡的靈草長得真好。狐仙也懂種藥？"],["baizhi","石燈籠旁邊那一叢是夜交藤，治失眠的。"],["player","妳到底是來探險，還是來採藥的？"],["baizhi","都是。你最近睡得不好，這些是替你採的。"]],
        "2": [["baizhi","霧太濃，肺弱的人會喘。一個跟一個，手搭在前面的人肩膀上。"],["player","那我搭誰的？"],["baizhi","搭我的。手怎麼這麼冰？回去喝薑湯。"]],
        "3": [["baizhi","狐火不燙。別盯著看，眼睛會花。"],["baizhi","我才看了一會兒。現在看你，臉上還有三個藍點在晃。"]],
        "4": [["baizhi","彼岸花整株都有毒，誰都不准摘。"],["player","有毒的花種在墳前面做什麼？"],["baizhi","有毒，野獸才不會來刨土。種花的人很細心。"]],
        "5": [["baizhi","神木的樹皮給人剝過，拿去入藥的。剝得很小心，沒傷到樹。"],["baizhi","住在這裡的那一位懂藥。希望也肯講道理。"]],
        "deep": [["baizhi","雪這麼密，手腳凍傷了自己也不知道。互相看一下指尖。"],["player","我的有一點白。"],["baizhi","我的手套給你。不准推，再推下去兩個人的手都要凍壞。"]],
      },
      mech: {
        "1": [["baizhi","全是銅和齒輪，不會受傷。我在這裡沒事做。"],["baizhi","石板會陷。腳踝有舊傷的，走我後面。"]],
        "2": [["baizhi","這兩排銅人，關節的位置跟人一模一樣。"],["baizhi","造它們的人很懂骨頭。我有點想拆一個下來，看看裡面。"],["player","大夫，人家的東西別拆。"]],
        "3": [["baizhi","水氣加上機油味，聞久了會頭痛。"],["baizhi","這座水車三百年沒停過。人的心也是，跳一輩子沒歇過。"]],
        "4": [["baizhi","工作台底下有一堆藥渣。這裡以前有人長年吃藥。"],["baizhi","不是他吃的，這方子是給女人補氣血的。他一邊照顧人，一邊做這些東西。"]],
        "deep": [["baizhi","齒輪全朝著這裡轉。血回心臟也是這樣。"],["player","那這裡就是它的心？"],["baizhi","嗯，跳得比你的還穩。你昨天又沒睡飽，是不是？"]],
      },
      sword: {
        "1": [["baizhi","到處都是劍傷的痕跡。埋在這裡的人，生前都傷得很重。"],["baizhi","山道結冰了。在這裡摔一跤，比挨一劍還麻煩。踩穩了再走。"]],
        "2": [["baizhi","坑底有劍在響，聽久了會耳鳴。頭別一直探下去。"],["player","這妳也要管？"],["baizhi","要管。你掉下去，把你背上來的人是我。"]],
        "3": [["baizhi","池水這麼冷，誰都不准碰。洗手也不行。"],["player","我剛剛好像……沒有，沒事。"],["baizhi","手伸出來，我看。"]],
        "4": [["baizhi","崖邊風大，氣又薄，往裡面站一點。"],["player","上面看起來很漂亮啊。"],["baizhi","看一會兒就好。你嘴唇都沒顏色了。"]],
        "deep": [["baizhi","劍尖全朝上，在這裡跌倒會被刺穿。慢慢走。"],["baizhi","真踩到了別自己拔，叫我。"]],
      },
      star: {
        "1": [["baizhi","高處氣薄，呼吸放慢。頭暈就跟我說，不准硬撐。"]],
        "2": [["baizhi","湖水是涼的，很乾淨。你走一整天了，把腳泡一泡再走。"],["player","大家都在看風景，就我在泡腳，像話嗎？"],["baizhi","我是大夫，我說泡就泡。"]],
        "3": [["baizhi","棧道沒有欄杆。怕高的看前面，別看腳下。"],["player","腳下是一整條銀河耶。"],["baizhi","所以才叫你別看。"]],
        "4": [["baizhi","這裡的氣最薄。嘴唇發紫就坐下休息，不要硬撐。"],["player","我沒硬撐，我是看呆了。"],["baizhi","看呆了也要呼吸。"]],
        "deep": [["baizhi","{P}，袖子捲起來。剛才那段石頭很利，你劃破了也沒說。"],["player","妳怎麼知道？"],["baizhi","石頭上有血，新的。"]],
      },
      hulao: {
        "1": [["baizhi","這裡的土裡混著碎骨。等我一下，我替他們唸一段平安經。"],["baizhi","一千年了，連一個來收屍的人都沒有。"]],
        "2": [["baizhi","燒了一千年，煙還是這麼嗆。口鼻掩住。"],["baizhi","當年守在這裡的人，眼睛怕是都燻壞了。"]],
        "3": [["baizhi","就這一個門。有人受傷根本抬不出去。"],["baizhi","打仗的時候，這種地方最缺大夫。兵倒是不缺。"],["player","所以我帶了一位來。"]],
        "4": [["baizhi","樓上那個人影，動作沒有一點多餘，肩膀卻一直繃著。"],["baizhi","繃了一千年的人，我沒見過。不知道要從哪裡治起。"]],
        "deep": [["baizhi","帳角堆的是樹皮，上面有牙印。他們連這個都吃了。"]],
      },
      xia: {
        "1": [["baizhi","醫書上說，這座島長著能救命的仙芝……我的手都在抖。"],["player","頭一回看到妳這樣。"],["baizhi","哪樣？我只是走得比較快。"]],
        "2": [["baizhi","蟠桃補氣，性熱。一個人最多半顆。"],["player","才半顆？"],["baizhi","想流鼻血的話，你吃一整顆試試。"]],
        "3": [["baizhi","水氣裡帶著霞光。吸進去胸口是暖的。"],["baizhi","石階滑。藥箱裡的跌打膏只剩兩帖，你們省著點摔。"]],
        "4": [["baizhi","玉髓仙芝……真的有。池邊長了一整圈。"],["player","這麼多，不多採一點？"],["baizhi","三株就夠了。剩下的留給下一個跑到這裡來的大夫。"]],
        "deep": [["baizhi","殿裡一個人也沒有，地上卻沒有灰。"],["player","乾淨不好嗎？"],["baizhi","太乾淨了。一根頭髮、一塊點心渣都沒有，不像有人在這裡過過日子。"]],
      },
      guixu: {
        "1": [["baizhi","海邊濕氣重。回去一人一碗薑湯。"],["baizhi","船艙裡還亮著燈。裡面要是有人，我得去看一眼。"],["player","那不是活人點的燈。"],["baizhi","我知道。還是得看一眼。"]],
        "2": [["baizhi","在這種地方，血氣也會往頭上衝。頭脹就跟我說。"],["baizhi","珊瑚燈倒是很好看。"]],
        "3": [["baizhi","肋骨沒斷過。牠是老死的。"],["baizhi","能平安活到老，在哪裡都算福氣。"]],
        "4": [["baizhi","海塔濕氣這麼重，一個人長年守著，關節一定受寒了。真遇上了，我得替她配一帖祛濕的藥。"],["player","妳走到哪裡，都先想替人配藥。"],["baizhi","有病就要治。等等，漩渦底下有東西在動，先別驚動牠。"]],
        "deep": [["baizhi","走慢一點，耳朵會痛就跟我說。下到這麼深，最先受不了的是耳朵。"]],
      },
      jing: {
        "1": [["baizhi","鏡子裡有個病人，我沒救回來的那一個。……看夠了，走。"],["player","要不要先歇一下？"],["baizhi","不用。我每年都會想他一次，今年提早了。"],["player","妳也會開玩笑啊。"]],
        "2": [["baizhi","倒過來的桃溪鎮。連鎮東那戶人家的門，都跟真的一模一樣。"],["baizhi","客棧門口掛著我的義診牌，字是反的。"]],
        "3": [["baizhi","不看了。有些話我還沒準備好要聽。"],["player","那走快一點。"]],
        "4": [["baizhi","鏡子在說「如果那時候我早一天回來」。"],["baizhi","這句話我自己講了很多年，用不著它來替我講。"]],
        "deep": [["baizhi","太白了，看久了眼睛會痛。瞇著眼走。"],["baizhi","想不起自己的樣子也沒關係。手上要做什麼，記得就好。"]],
      },
      yunque: {
        "1": [["baizhi","這裡比摘星台還高。喘不過氣就停下來休息。逞強的人我不治。"],["player","我沒逞強。"],["baizhi","你耳朵都白了。坐下，喝兩口水，數到一百再站起來。"]],
        "2": [["baizhi","等一下打雷，你別去扶柱子。"],["player","柱子上就纏著閃電，誰會去扶。"],["baizhi","你會。所以我先講。"]],
        "3": [["baizhi","一屋子病人，只剩幾個還有脈。這些漏壺就是這個樣子。"],["baizhi","這幾只滴得很穩，照顧的人每天都準時來。這種人自己通常都沒好好睡。"]],
        "4": [["baizhi","每天爬這麼多台階，膝蓋一定不好。"],["player","妳在說誰？"],["baizhi","不知道。木架下面的地板都踩凹了。我留一帖膏藥在這裡。"]],
      },
      jie: {
        "1": [["baizhi","這帖藥我開過。同一個方子，開給同一個人。他的病明明早就好了。"],["player","那還要再吃嗎？"],["baizhi","不用。……不過他的氣色，我還是想再看一眼。"]],
        "2": [["baizhi","久坐傷腰，光看不吃傷胃。我居然想一個一個去勸。"],["player","勸不動的。大夫，走吧。"]],
        "3": [["baizhi","書上沒寫名字，跟病歷沒寫病人一樣。這樣不行，會開錯藥。"],["player","那要寫誰的？"],["baizhi","……每一本都寫你的。每一本裡面，你都受傷了。"]],
        "4": [["baizhi","藥爐是冷的，藥櫃裡一味藥都沒有。"],["baizhi","桌子倒是有人在擦。擦桌子的人，是不是一直沒睡？"]],
        "5": [["baizhi","病人問我還剩多久，我一向照實說。"],["baizhi","……這一次，我不想說。"],["player","那就別說。我們一起去把它治好。"]],
      },
    },
    moyu: {
      market: {
        "gate": [["moyu","狗叫兩聲就停了。回來的是村裡的人。"],["player","這你也聽得出來？"],["moyu","獵狗也這樣。認得的人回來，叫兩聲。一直叫就是山裡有東西來了。"]],   // v159：村口第一次同行
        "dock": [["moyu","打魚跟打獵一樣，天沒亮就要出門。"],["moyu","一網下去，大的小的都上來。我打獵，小的會放走。"],["player","你看，那個船家把小魚丟回河裡了。"],["moyu","……嗯。好漁夫。"]],   // v159：碼頭第一次同行
        "1": [["moyu","人太多。我在山裡待慣了，這裡吵。"],["moyu","那攤烤串肉不新鮮。"],["player","小聲一點，老闆在看我們。"]],
      },
      river: {
        "1": [["moyu","水邊有鹿的腳印。別在這附近打獵，讓牠們喝水。"],["moyu","魚都躲在石頭下面。手放慢再抓。"]],
      },
      quarry: {
        "1": [["moyu","坑道的回音會騙人。別往回音傳來的方向走。"],["moyu","今晚的月亮夠亮，先看清楚路再下去。"]],
        "2": [["moyu","木樑在響。走快一點。"],["moyu","礦車積了灰，地上沒有腳印。很久沒人來了。"]],
        "3": [["moyu","岸邊有爪印，三趾的。來喝水的。"],["moyu","喝完就走，沒有停。這裡不能待太久。"]],
        "4": [["moyu","太亮了。"],["player","亮一點不是比較好走？"],["moyu","我們看得到路，別的東西也看得到我們。"]],
        "5": [["moyu","風是熱的。從下面吹上來。"],["moyu","山裡有這種地方，獵戶都繞路。今天繞不了，走快一點。"]],
        "deep": [["moyu","地上沒有腳印。"],["player","這麼燙，誰會走到這裡來？"],["moyu","有東西爬過去。很重。只留了肚子拖過的痕跡。"]],
      },
      tomb: {
        "1": [["moyu","我就是在這附近被困住的。多虧你們。"],["moyu","今天的霧比那天淡。還是跟緊我。"]],
        "2": [["moyu","……有東西在看我們。"],["moyu","左邊，樹後面。別回頭，照平常那樣走。"]],
        "3": [["moyu","鬼火往哪邊飄，哪邊就有風口。"],["moyu","別怕。就是火。"]],
        "4": [["moyu","烏鴉在叫。牠們看到我們來了。"],["moyu","烏鴉吃腐肉。在這裡牠們不缺吃的。"]],
        "5": [["moyu","墓道太深，火把照不到底。"],["player","你看得到前面？"],["moyu","看不到。聽得到。前面很空，一大片。"]],
        "6": [["moyu","那個寶箱先別碰。"],["moyu","餌擺得太好看，底下一定有夾子。"]],
        "deep": [["moyu","狼老了，會自己走到林子最裡面。人是搭船。"]],
      },
      fox: {
        "1": [["moyu","這裡的狐狸不怕人。我不能射。牠們看我像在看同伴。"],["moyu","燈籠在引路。可以跟，回頭的路要記住。"]],
        "2": [["moyu","狐狸的腳印。踩得很淺，都走在同一條線上。"],["player","跟著走就出得去？"],["moyu","嗯。狐狸不會在自己家裡迷路。"]],
        "3": [["moyu","魚都躲到石頭底下去了。太亮牠們不喜歡。"]],
        "4": [["moyu","這裡的月亮太大了，影子拉得很長。"],["moyu","最後面那座墳後頭，蹲著一隻活的。別看牠，牠會怕。"]],
        "5": [["moyu","紅繩上有狐狸的味道。很老的一隻。"],["moyu","這裡是牠的地方。我們是闖進來的。"]],
        "deep": [["moyu","……我不喜歡下大雪的山。"],["player","那先回去？"],["moyu","……不用。這一次有你們一起走。"]],
      },
      mech: {
        "1": [["moyu","這些機關沒有氣味，也不留腳印。沒辦法追。"],["moyu","石板一踩就陷。跟捕獸夾的踏板一樣。"]],
        "2": [["moyu","銅人不會呼吸。"],["moyu","不呼吸的東西，我看不出它什麼時候要動。"]],
        "3": [["moyu","水聲太大。別的都聽不到。"],["moyu","要說話就靠近一點。"]],
        "4": [["moyu","爐火還在燒。人要不是剛走，就是沒走。"],["player","都三百年了，哪會是剛走。"],["moyu","那就是還沒走。"]],
        "deep": [["moyu","齒輪都朝著這裡。山裡的獸徑也這樣，每一條都通到同一個窩。"],["player","那窩裡的東西呢？"],["moyu","在。……還沒動。"]],
      },
      sword: {
        "1": [["moyu","山頂的風太亂。在這裡箭射不準。"],["moyu","看劍穗就知道風往哪邊吹。好用。"]],
        "2": [["moyu","風從坑底往上吹。這種坑底下一定還有路。"],["player","你想下去？"],["moyu","不想。有聲音，沒有氣味。這種地方我不下去。"]],
        "3": [["moyu","這麼冷，池子裡的水卻沒結冰。"],["player","怎麼不會結冰？"],["moyu","底下有泉眼。你看，中間那塊的水在動。"]],
        "4": [["moyu","崖邊的雪沒人踩過。"],["moyu","有人在這裡站了很久。我感覺得到。"]],
        "deep": [["moyu","這聲音，吵。"],["moyu","風一吹就響。後面有人來，聽不到腳步聲。我走最後面。"]],
      },
      star: {
        "1": [["moyu","在山頂守獵，晚上也是看這些星星。"],["moyu","台階太白了，踩上去不習慣。"]],
        "2": [["moyu","我爹教我認北斗找路。這裡用不上，到處都是星星。"],["player","北斗的第七顆，現在就住在我們客棧裡。"],["moyu","……嗯。"]],
        "3": [["moyu","……腳下沒東西可以踩。"],["player","你也會怕高？"],["moyu","不怕高。怕你一直往下看。"]],
        "4": [["moyu","有野獸的味道。很大的一隻。"],["player","在看我們嗎？"],["moyu","早就在看了。從我們踏上第一階開始。"]],
        "deep": [["moyu","石頭上這些都是爪痕。"],["moyu","四隻爪，比熊還大。抓得很急。"]],
      },
      hulao: {
        "1": [["moyu","野馬的蹄印。很大的一匹，紅的。"],["moyu","還有很多人的腳印，排得很整齊。都是很久以前的。"]],
        "2": [["moyu","夜裡生火是給人看的。……該來的人沒有來。"]],
        "3": [["moyu","……這是陷阱。"],["player","這叫甕城。"],["moyu","一樣的。把獵物趕進來，從上面射。"]],
        "4": [["moyu","……樓上有人。"],["moyu","腳步很穩。這種對手獵戶不會去惹。"]],
        "deep": [["moyu","外面有挖過野菜的痕跡。挖了很多遍。能吃的都挖完了。"]],
      },
      xia: {
        "1": [["moyu","這裡的鳥不怕人，停在我的弓上了。……弓先放下。"],["moyu","沙子軟，留不住腳印。"]],
        "2": [["moyu","桃樹長在雲上。"],["moyu","桃子很香。這裡的鳥吃得比我好。"],["player","摘幾顆回去，你也吃得到。"]],
        "3": [["moyu","水聲大。有人叫會聽不到。"],["moyu","我走前面。我舉手就停。"]],
        "4": [["moyu","身體很長，在水裡繞圈。牠知道我們來了。"]],
        "deep": [["moyu","殿裡沒有人。地上也沒有灰。"],["moyu","屋頂有破洞，鳥飛得進來。一隻都沒有。"]],
      },
      guixu: {
        "1": [["moyu","沒有樹，沒有腳印。在這裡我什麼都追不到。"],["player","那邊船艙有燈。"],["moyu","別過去。那不是人點的。"]],
        "2": [["player","你臉色不太好。"],["moyu","……嗯。山裡的水不會這樣流。"]],
        "3": [["moyu","沒有刀痕，沒有牙印。牠自己游到這裡躺下的。"]],
        "4": [["moyu","孤零零一座塔。一直有人點燈。"],["moyu","一個人守很久，我知道。山下有人帶一點鹽上來，那幾天飯都多吃一碗。"]],
        "deep": [["moyu","在林子裡，鳥不叫就是附近有大的東西。這裡也一樣。"]],
      },
      jing: {
        "1": [["moyu","鏡子裡是我爹的那把弓，弦還沒斷。……我知道那是假的。"],["player","要不要停下來看一會兒？"],["moyu","……不用。真的那把在我背上。"]],
        "2": [["moyu","山腳那間屋子也在，煙囪還冒著煙。……不過去了。"]],
        "3": [["moyu","台上的人一直在講同一句話。"],["player","聽得出是誰嗎？"],["moyu","……像我。那天我沒有跟我爹說「路上小心」。"]],
        "4": [["moyu","那天有人來敲門。我爹拿了弓就走，我沒攔。"],["moyu","……攔了，他也還是會去。我知道。"]],
        "deep": [["moyu","全是白的。大雪封山就是這樣。"],["moyu","做個記號。這裡沒有樹，綁你手上。"],["player","一條繩子？"],["moyu","另一頭在我這裡。"]],
      },
      yunque: {
        "1": [["moyu","很多座山的山頂，我爬過。比山頂還高的地方，第一次來。"],["moyu","台階上沒有灰，也沒有腳印。有人在顧這條路，不想讓別人知道。"]],
        "2": [["moyu","要打雷了。"],["moyu","弓和箭都放低。鐵做的東西，離柱子遠一點。"]],
        "3": [["player","這聲音會吵到你嗎？"],["moyu","不會。屋簷上的雪化了，也是這樣滴。聽久了會想睡。"]],
        "4": [["moyu","地上的腳印只有一個人的。走得很輕，沒有一次走快過。"]],
      },
      jie: {
        "1": [["moyu","這裡的腳印是我的。踩了很多遍，都在同一個地方。"]],
        "2": [["player","要不要坐下來吃一點？"],["moyu","不要。一坐下去就走不了了。"]],
        "3": [["moyu","窗外的不是天。沒有風，也沒有鳥。"]],
        "4": [["moyu","門楣上有箭孔……那是我平常掛箭的地方。箭不在了。"]],
        "5": [["moyu","……沒有風，也沒有腳印。"],["moyu","前面有東西。我走前面，你跟著我。"],["player","嗯，走。"]],
      },
    },
    aniu: {
      market: {
        "gate": [["aniu","少掌櫃，俺每個月寄回家的工錢，就是在這個牌坊底下交給驛差的。"],["aniu","順著這條驛道一直走，就到俺家了。俺娘拿到錢，就知道俺在這邊好好的。"],["player","這個月的寄了沒？"],["aniu","寄了！俺還請驛差帶話給俺娘，說俺每天都吃五碗飯！"]],   // v159：村口第一次同行
        "dock": [["aniu","這裡就是俺以前上工的碼頭！從船上到魚行要走幾步，俺閉著眼睛都數得出來！"],["aniu","那邊扛米的大個子，是俺以前的搭檔！他一次扛兩袋，還是扛不過俺！"],["player","要不要過去打聲招呼？"],["aniu","要！俺順便幫他扛兩趟。嘿嘿。"]],   // v159：碼頭第一次同行
        "1": [["aniu","少掌櫃，想買什麼儘管買！再多俺都扛得動！"],["aniu","那邊的烤串好香！俺、俺就聞一聞，不花錢！"],["player","買兩串，錢算我的。等一下還要靠你扛東西，先吃飽。"]],
      },
      river: {
        "1": [["aniu","俺小時候在河裡摸魚，一摸就是一下午。"],["aniu","摸到的都帶回家，俺娘煮成一大鍋湯，弟弟妹妹搶著喝。"]],
      },
      quarry: {
        "1": [["aniu","這裡的石頭俺以前搬過！一塊一百斤，俺一天搬一百塊！"],["player","那一天是多少斤？"],["aniu","這個俺不會算！反正很多啦！嘿嘿。"]],
        "2": [["aniu","礦車還停在軌道上，車裡的石頭也沒卸。"],["aniu","收工不卸貨，工頭是要扣錢的。他們那時候一定走得很急。"]],
        "3": [["aniu","少掌櫃，這條河好奇怪。俺丟了一塊石頭下去，沒聽見撲通一聲。"],["player","說不定太深了，聽不到。"],["aniu","那俺走靠河這邊，少掌櫃你走裡面。"]],
        "4": [["aniu","哇！整個山洞都是亮晶晶的石頭！"],["aniu","俺娘一輩子沒看過這麼漂亮的石頭。俺撿一小塊，帶回去給她。"]],
        "5": [["aniu","好、好熱！俺的草鞋底都快燙穿了！"],["aniu","少掌櫃，踩著俺的腳印走，比較不燙！"]],
        "deep": [["aniu","少掌櫃你看，俺的汗滴到地上，一下子就沒了！"],["aniu","在這裡上工，一天得喝十桶水。俺娘一定說，這種工錢咱們不賺。"]],
      },
      tomb: {
        "1": [["aniu","俺、俺不怕鬼……俺娘說，沒做虧心事，鬼就不會找上門。"],["player","那你抓著我的袖子做什麼？"],["aniu","俺、俺是怕少掌櫃走丟！"]],
        "2": [["aniu","少、少掌櫃，樹後面是不是有眼睛在看俺們？"],["aniu","俺、俺走前面吧！俺個子大，有東西衝出來俺先擋著。"]],
        "3": [["aniu","這些墳比俺家的屋子還高。"],["aniu","俺爹的墳就一個小土堆。俺每年回去，都把草拔乾淨。"]],
        "4": [["aniu","連一塊墓碑都沒有，家裡的人來了，要怎麼找啊。"],["aniu","烏鴉叫得俺心裡發毛，俺們走快一點好不好？"],["player","好，走快一點。"]],
        "5": [["aniu","這些石馬，一匹少說也有幾千斤，當年是誰扛進來的？"],["player","應該不是用扛的。"],["aniu","那俺就放心了。真用扛的俺就輸給他們了。"]],
        "6": [["aniu","這、這麼大的棺材，裡面的人得有多高啊。"],["aniu","寶箱俺不敢碰。俺娘說，死人的東西不能亂拿。"]],
        "deep": [["aniu","俺在碼頭扛了那麼多年的貨，沒看過不載貨也不載人的船。"],["player","說不定它正載著，我們看不到。"],["aniu","少掌櫃，往、往後站一點。"]],
      },
      fox: {
        "1": [["aniu","這片林子好黑。少掌櫃，俺走前面，有東西衝過來先撞到俺。"],["aniu","咦，路邊的燈自己亮了！是、是誰點的啊？"]],
        "2": [["aniu","俺走最前面！走一步喊一聲，你們聽俺的聲音走！"],["player","好，你喊。"],["aniu","嘿咻！嘿咻！……少掌櫃，你們還在不在？"]],
        "3": [["aniu","溪水亮亮的，好好看！俺妹妹來了一定不肯走。"],["player","那改天帶她來。"],["aniu","她怕狐狸。俺回去畫給她看好了。"]],
        "4": [["aniu","月亮好大，比俺家的鍋蓋還大！"],["aniu","俺把扁擔扛高一點，別掃到人家種的花。"]],
        "5": [["aniu","樹上綁了好多紅繩子，是來許願的吧？"],["aniu","俺也想綁一條，求俺娘的病快點好。"],["player","回去的路上，我幫你找一條。"]],
        "deep": [["aniu","俺家鄉也下雪。雪一下，弟弟妹妹全擠到俺的被窩裡來！"],["player","那不是很擠？"],["aniu","擠是擠，暖啊！"]],
      },
      mech: {
        "1": [["aniu","聽說這裡的銅人搬東西比俺還快？俺不服！"],["player","銅人又不吃飯，你跟它們比什麼？"],["aniu","不吃飯？那俺不羨慕了。俺一天到晚，就盼著吃飯啊！"]],
        "2": [["aniu","天花板上的大輪子一直轉，俺頭都暈了。"],["player","那低頭看路。"],["aniu","俺低頭了，地板也在轉啊……"]],
        "3": [["aniu","這個水車有三層樓那麼高！"],["aniu","碼頭要是也有一個，俺們扛貨上船，就不用爬跳板了。"]],
        "4": [["aniu","這爐子好大！碼頭都沒有這麼大的！"],["aniu","做機關人的師傅，是不是去吃飯了啊？"],["player","那這頓飯吃得也太久了。"]],
        "deep": [["aniu","少掌櫃，俺的頭髮怎麼全站起來了！"],["player","我的也是。"],["aniu","嘿嘿，少掌櫃好像刺蝟！俺是不是也很像？"]],
      },
      sword: {
        "1": [["aniu","這麼陡的山，還要揹東西上來。以前的人一頓得吃幾碗啊？"],["player","背這麼多東西，累不累？"],["aniu","不累！少掌櫃走不動了，就坐到俺的籮筐裡來！"]],
        "2": [["aniu","好、好多劍！這個坑有多深啊？"],["player","丟顆石頭下去，聽聽看多久到底？"],["aniu","不、不要啦！坑底下有聲音，萬一把什麼東西吵醒了……"]],
        "3": [["aniu","水好冰！俺才碰一下，手指就麻了。"],["aniu","水底下都是斷掉的劍。洗得再乾淨，也還是斷的。它們的主人一定很捨不得吧。"]],
        "4": [["aniu","那把劍比俺還高！"],["aniu","三百斤的米袋俺扛過。這把劍俺覺得碰都不該碰。"]],
        "deep": [["aniu","哇，下面好多尖尖的！"],["aniu","少掌櫃，俺走前面，俺皮厚。你踩俺踩過的地方。"]],
      },
      star: {
        "1": [["aniu","好高好高！俺挑擔子從來沒爬過這麼高。"],["aniu","台階是白玉做的，俺的草鞋會不會踩髒啊？"],["player","踩髒了也沒人叫你擦。"]],
        "2": [["aniu","少掌櫃，湖裡有一個人在看俺！"],["player","那是你自己。"],["aniu","喔。俺的臉這麼髒，你們怎麼不早說！"]],
        "3": [["aniu","少、少掌櫃，腳底下是空的！就一條亮亮的河！"],["aniu","俺貼著牆壁走。俺絕對不往下看。"],["player","阿牛，你的腿在抖。"],["aniu","那、那是這條路在抖，不是俺！"]],
        "4": [["aniu","從這裡看下去，碼頭比俺的指甲還小！"],["aniu","俺每天在上面跑來跑去，跑得滿頭大汗，就這麼一點點大啊？"]],
        "deep": [["aniu","前面沒路了。俺挑擔子最怕這種地方，要回頭，肩膀上還有兩百斤。"],["player","今天沒有擔子，慢慢走。"],["aniu","嗯！可是肩膀上沒有東西，俺走起路來會晃耶。"]],
      },
      hulao: {
        "1": [["aniu","城牆都倒了。這麼重的城門，以前要多少人才推得動啊？"],["aniu","俺數過了，光地上這一塊就要八個人扛。"]],
        "2": [["aniu","俺家要是也有這種不用添柴的火，俺娘冬天就不用愁柴火了。"],["player","這種火好像烤不暖。"],["aniu","真的耶。站這麼近，俺的手還是冰的。"]],
        "3": [["aniu","地上好多箭頭，都鏽在一起了。俺撿一個，起來一大塊。"],["player","別撿了，快走。"],["aniu","俺怕後面的人踩到，會刺到腳。"]],
        "4": [["aniu","有人在耍一根很長的東西，俺在下面都聽得到風聲。"],["aniu","那根東西一定很重。那個人耍起來，跟拿筷子一樣。"]],
        "deep": [["aniu","桌上沒有糧食，整個帳子裡也找不到一口鍋。"],["aniu","打仗沒飯吃最苦了。俺以前也餓過肚子，俺知道。"],["player","回去請阿蓮多煮一鍋飯。"]],
      },
      xia: {
        "1": [["aniu","少掌櫃，這島上的東西，俺全幫你扛回去！螃、螃蟹不算，牠剛剛夾了俺一下。"],["aniu","沙子是粉紅色的，浪也是！俺裝一小袋回去給妹妹看！"]],
        "2": [["aniu","桃子比俺的拳頭還大！"],["player","你想吃幾顆？"],["aniu","五、五顆！不對，先摘給少掌櫃，剩下的俺再吃！"]],
        "3": [["aniu","俺娘熬的紅糖水，從天上倒下來了！"],["aniu","石階好滑！少掌櫃，踩俺踩過的地方，俺都先試過了。"]],
        "4": [["aniu","池子邊的香菇會發光！一定很好吃！"],["player","阿牛，那是仙芝。"],["aniu","仙芝啊。煮湯要放幾朵？俺是說，要是可以煮的話。"]],
        "deep": [["aniu","屋頂開了一個圓洞，光從上面照下來。"],["aniu","這麼大的房子，一個人都沒有。說話都有回音，俺、俺小聲一點。"]],
      },
      guixu: {
        "1": [["aniu","這麼多水往下掉，底下得有多大的缸才裝得完啊。"],["aniu","這種船，俺以前在碼頭幫忙卸過貨。船上那些人後來回家了沒有？"]],
        "2": [["aniu","少掌櫃，俺的頭現在是在上面還是下面？"],["player","在上面，好好的。"]],
        "3": [["aniu","這是魚的骨頭？比碼頭的桅杆還粗！"],["aniu","這麼大的魚，一頓要吃幾碗飯啊。"],["player","反正比你多。"]],
        "4": [["aniu","少掌櫃，這塔這麼高，米要怎麼扛上去啊？"],["player","一階一階扛唄。"],["aniu","那俺以後來幫忙扛！一次兩袋！"]],
        "deep": [["aniu","俺連自己喘氣都聽得到。"],["aniu","俺娘說，一直沒聲音的地方不要待太久。少掌櫃，快點走完好不好？"]],
      },
      jing: {
        "1": [["aniu","鏡子裡是俺娘，在門口等俺回去吃飯。……俺想多看一下。"],["player","慢慢看，我在旁邊等你。"]],
        "2": [["aniu","那間客棧的灶房裡，有沒有另一個阿蓮姊在煮麵啊？"],["player","你是餓了吧。"],["aniu","嘿嘿，俺是想，要是有的話就可以吃兩碗了。"]],
        "3": [["aniu","台上那個人想說「對不起」，每次說到「對」就停了。俺看得好急！"],["player","你想幫他說？"],["aniu","俺剛剛幫他說了！說得很大聲！……可是他好像不是要跟俺說。"]],
        "4": [["aniu","俺也想過，那時候要是多扛幾趟貨，爹是不是就不用那麼累。"],["aniu","俺娘說，想這個沒有用。俺是大哥，要往前看。"]],
        "deep": [["aniu","少掌櫃，俺們來報數！一！二！三！"],["player","二。"],["aniu","……三！"],["player","三應該是別人報的吧。"],["aniu","俺怕沒人報嘛。"]],
      },
      yunque: {
        "1": [["aniu","俺一階一階數著上來的！數到後來就亂了，嘿嘿。"],["player","數到多少了？"],["aniu","俺本來就只會數到一百，後來都從頭數。數了八次還沒到。"],["player","看樣子這些燈很久沒人點了。"]],
        "2": [["aniu","柱、柱子上纏著閃電！俺不敢靠太近。"],["player","你頭髮又站起來了。"],["aniu","俺知道！俺不敢摸！少掌櫃，你別碰俺，會麻！"]],
        "3": [["aniu","俺娘說，漏水的東西要趕快補。少掌櫃，這個補不補？"],["player","這個就是要讓它漏的。"],["aniu","喔。城裡人的東西，俺真的不懂。"]],
        "4": [["player","阿牛，你怎麼不上來？"],["aniu","俺怕把樓板踩破！它剛剛「嘎」了一聲！真的！"]],
      },
      jie: {
        "1": [["aniu","這擔東西俺挑過！少掌櫃你看，肩膀上的印子，還是那個地方。"],["player","開張那天早上，你還在碼頭吧。"],["aniu","嗯！那天俺挑到一半，聞到好香的麵味。是這裡傳過去的啊。"]],
        "2": [["aniu","沒吃完就不能收碗。俺站在這裡，手都不知道往哪裡擺。"],["player","那就歇一下。"],["aniu","站著看人家吃飯，比搬貨還累。"]],
        "3": [["aniu","俺不識字，看哪本都一樣。這本不一樣，裡面畫了一個人挑著擔子，是俺！"],["player","畫得很像。"],["aniu","嘿嘿，連草鞋破的那個洞都畫了！"]],
        "4": [["aniu","俺的草鞋不在門口。扁擔也不在。"],["aniu","少掌櫃，俺不喜歡沒有人的客棧。"]],
        "5": [["aniu","少掌櫃，這個比碼頭的糧倉還大！裡面全是沙子！"],["aniu","流完了會怎麼樣，俺不懂。剩下的不多了，這個俺看得出來。"],["aniu","少掌櫃去哪裡，俺的擔子就挑到哪裡。"]],
      },
    },
    sunpo: {
      market: {
        "gate": [["sunpo","乖孫，聞到沒有？茶棚那壺水滾過頭了，泡出來要苦的。"],["player","要不要過去跟賣茶的婆婆說一聲？"],["sunpo","不用說，她是故意的。半夜趕路的人就得喝一碗苦一點的，才提得起精神。"]],   // v159：村口第一次同行
        "dock": [["sunpo","婆婆開茶館那些年，鎮上的茶葉都從這個碼頭運進來。"],["sunpo","每年清明一過，婆婆天天來這裡等船，看新茶到了沒有。"],["player","現在的茶葉也走水路？"],["sunpo","是嘍。乖孫，等新茶的船靠岸，帶婆婆來，婆婆教你怎麼挑。"]],   // v159：碼頭第一次同行
        "1": [["sunpo","四十年前呀，這夜市就三個攤子。你叔父小時候，最愛吃其中那家的糖人。"],["player","叔父也吃糖人？"],["sunpo","吃嘍，吃得滿臉都是，還是婆婆拿茶巾給他擦的。"]],
      },
      river: {
        "1": [["sunpo","老頭子當年說要娶我，就是在這座橋上開的口。"],["sunpo","那天的月亮也是這樣碎在水裡。老婆子光顧著看水，沒敢看他。"]],
      },
      quarry: {
        "1": [["sunpo","老婆子年輕那會兒，常挑著茶擔到礦坑口來，賣給礦工喝。"],["sunpo","一碗茶一文錢。出了汗的人喝什麼都說好，婆婆再沒做過那麼好做的生意。"]],
        "2": [["sunpo","哎喲，礦車還停在這兒呢。"],["sunpo","車上這塊補丁，婆婆認得，是礦工老陳的車。他來喝茶，總愛在碗裡加一撮鹽。"]],
        "3": [["sunpo","這河水沒聲音。老婆子的耳朵，還沒背到這個地步吧？"],["player","婆婆，我也聽不到。"],["sunpo","那就好。這種水太靜了，泡不出好茶。"]],
        "4": [["sunpo","喲，亮得老婆子眼睛都花嘍。"],["sunpo","礦工們當年要是挖到這裡，街上的茶館可不止十七間嘍。"]],
        "5": [["sunpo","熱成這樣，泡茶都不用燒水了。"],["sunpo","乖孫，過來喝口水。婆婆帶了一壺涼茶，一人一口，誰都不准讓。"]],
        "deep": [["sunpo","老婆子顧了一輩子爐火，沒見過這麼大的一爐。"],["sunpo","火大的時候，人要退一步看。乖孫，你也退一步。"]],
      },
      tomb: {
        "1": [["sunpo","別怕別怕，躺在這裡的都是可憐人。走過去的時候，跟他們說一聲打擾了。"],["sunpo","牌坊上的字都看不清嘍。再過些年，誰還知道他們是誰。"]],
        "2": [["sunpo","乖孫，林子裡有東西在看咱們。"],["sunpo","別回頭，也別跑。人家打量你，你越慌，他越不客氣。"],["player","婆婆，妳怎麼一點都不怕？"],["sunpo","開了四十年的店，什麼樣的眼神婆婆沒見過。"]],
        "3": [["sunpo","墳修得這麼高，來上香的一個都沒有。"],["sunpo","換成老婆子，墳矮一點不要緊，年年有人來倒杯茶就好。"]],
        "4": [["sunpo","哎喲，烏鴉別叫嘍。咱們只是路過，打擾各位了。"]],
        "5": [["sunpo","石人石馬站了這麼多年，也沒人給他們換個班。"],["player","婆婆，石頭不用換班。"],["sunpo","一直站著等的，管他是人是石頭，都該有人來換個班。"]],
        "6": [["sunpo","綠色的火？老婆子活了七十年，還沒見過呢。"],["sunpo","乖孫，那些箱子別碰。主人還在屋裡，哪有客人自己翻櫃子的。"]],
        "deep": [["sunpo","老婆子關店那天晚上，也在門口多點了一盞燈。"],["player","等客人嗎？"],["sunpo","是婆婆自己捨不得關嘍。"]],
      },
      fox: {
        "1": [["sunpo","老婆子剛嫁過來那年，在這林子口見過一隻小狐狸，毛色雪白，靈性得很。"],["player","後來呢？"],["sunpo","早不曉得修成哪路仙家嘍。真有緣分，說不定哪天還上咱們客棧，喝碗熱茶呢。"]],
        "2": [["sunpo","哎喲，霧這麼濃，婆婆連自己的腳尖都看不到嘍。"],["sunpo","乖孫，牽著婆婆的袖子。在這裡走丟了，可沒人替你喊名字。"]],
        "3": [["sunpo","一團一團的藍火，誰家的燈籠忘了收啊。"],["player","婆婆，拿這溪水泡茶，會不會發光？"],["sunpo","會發光的茶你敢賣，婆婆可不敢喝。"]],
        "4": [["sunpo","乖孫你看，每座小墳前面的草都拔過了，土也是平的。"],["sunpo","這要蹲下去一座一座弄，腰會痛死喲。來看牠們的那一位，有心了。"]],
        "5": [["sunpo","滿樹的紅繩，都是來求事情的人綁的。"],["sunpo","你猜婆婆年輕的時候求過什麼？求老頭子平安回來。"],["sunpo","……沒求到。走吧，別在這兒站太久了。"]],
        "deep": [["sunpo","哎喲，這雪一片一片的，跟曬乾的茉莉花似的。"],["sunpo","乖孫，脖子縮起來，別讓雪跑進衣領裡。對，學婆婆這樣。"]],
      },
      mech: {
        "1": [["sunpo","哎喲，走一步陷一下，老婆子的膝蓋可受不了。"],["sunpo","聽說裡頭有機關人。機關人泡的茶能喝嗎？"],["player","婆婆要不要跟它比一場？"],["sunpo","比就比。老婆子泡了一輩子茶，還沒輸給過不會喝茶的。"]],
        "2": [["sunpo","兩排銅人站得整整齊齊，一個招呼都不打。"],["sunpo","夥計站得再直，不會看客人臉色，也是白站。"]],
        "3": [["sunpo","水車轉得這麼勤，三百年沒歇過吧。"],["player","那比婆婆開店還久了。"],["sunpo","不一樣喲。它是沒人叫它停，婆婆是自己捨不得停。"]],
        "4": [["sunpo","椅子都磨凹了。一個人要在這兒坐多少年，才坐得出這個樣子？"],["sunpo","旁邊那張小凳子倒是新的。替人準備的，那個人沒坐到。"]],
        "deep": [["sunpo","乖孫，人家留來等人的位子別隨便坐。"],["player","婆婆的茶館裡，也有這樣的位子？"],["sunpo","有一張。開店那些年，婆婆每天早上先擦那一張。"]],
      },
      sword: {
        "1": [["sunpo","山上的雪水泡茶最好。老婆子腿不行嘍，你們替我多看兩眼。"],["player","婆婆，我揹妳上去。"],["sunpo","哎喲，那老婆子可要挑雪最乾淨的地方才肯下來。"]],
        "2": [["sunpo","插了這麼多劍，每一把以前都有主人的。"],["sunpo","你猜把劍插進來的時候，主人是鬆了口氣，還是捨不得？"],["sunpo","婆婆猜是捨不得。收攤的人都一個樣。"]],
        "3": [["sunpo","這裡的水聲好聽。乖孫，扶著婆婆，婆婆想站一會兒。"],["sunpo","老婆子收店那天，也是把每一只壺都洗了一遍，才關的門。"]],
        "4": [["sunpo","哎喲，站到雲上頭來嘍。"],["sunpo","乖孫，手抓好。婆婆這把骨頭輕，風一吹就跑嘍。"]],
        "deep": [["sunpo","哎喲，這裡的風鑽骨頭。乖孫，婆婆帶了薑茶，喝一口再走。"],["player","在這種地方喝茶？"],["sunpo","就是這種地方才要喝。手暖了，走路才不抖。"]],
      },
      star: {
        "1": [["sunpo","老婆子活了七十年，頭一回離星星這麼近。"],["sunpo","燈籠裡燒的是星光呢。這得花多少燈油錢……喲，不用油啊。"]],
        "2": [["sunpo","這湖水甜，婆婆嚐過了，泡白茶剛剛好。"],["player","要是喝到星星怎麼辦？"],["sunpo","吐出來擦一擦，掛回去嘛。"]],
        "3": [["sunpo","乖孫，別讓婆婆往下看。"],["sunpo","腳底下是一條銀河。老婆子怕看上一眼，腿就不聽使喚嘍。"],["player","婆婆抓著我，我們靠牆走。"]],
        "4": [["sunpo","銀河就在頭頂上流。老頭子要是也看得到，該多好。"]],
        "deep": [["sunpo","這麼高，婆婆的腿都軟嘍。乖孫，你走裡面，別往外頭看。"],["player","婆婆走裡面，我走外面。"],["sunpo","好、好。小聲一點，那邊好像有東西在睡覺。"]],
      },
      hulao: {
        "1": [["sunpo","老婆子的爺爺說過，北邊有座古關，夜裡會有人練兵。喲，還真沒哄我。"],["sunpo","旗子破成這樣還插著。仗早打完了，怎麼沒人去跟他們說一聲呢。"]],
        "2": [["sunpo","燒了一千年，沒人添柴，還在燒。"],["sunpo","守烽火的人，大概沒等到換班。唉，都是苦差事。"]],
        "3": [["sunpo","四面都是牆，進得來出不去，請君入甕呀。"],["player","婆婆也懂兵法？"],["sunpo","不懂。婆婆開店，可沒有把客人堵在門裡的。這裡的主人倒好。"]],
        "4": [["sunpo","乖孫你看那欄杆，都讓他的手磨亮了。"],["player","他常靠在那裡？"],["sunpo","等人的都這樣。等累了靠一下，靠完了站起來再等。"]],
        "deep": [["sunpo","沒有糧食，這些兵還肯列陣。這位將軍當年對他們很好吧。"],["sunpo","婆婆要是早生個一千年，好歹挑兩桶茶來給他們喝。"]],
      },
      xia: {
        "1": [["sunpo","聽說這島上有雲頂仙茶。老婆子這輩子，就想喝它一口。"],["player","那先去找茶樹。"],["sunpo","不急不急。這麼好看的地方，茶晚一點喝，又不會跑掉。"]],
        "2": [["sunpo","乖孫，坐下來。婆婆幫你把桃子皮剝了。"],["player","我自己來就好。"],["sunpo","你自己來，連皮一起吃。婆婆還不知道你嗎。"]],
        "3": [["sunpo","這個顏色好啊。紅茶剛出湯，就是這麼亮。"],["sunpo","石階是濕的。乖孫，扶著婆婆，咱們慢慢走上去。"]],
        "4": [["sunpo","有白玉亭子，有雲海，還有仙芝。就差一壺茶嘍。"],["sunpo","水是好水，老婆子聞得出來。池子裡好像有東西，先別去舀。"],["player","婆婆的鼻子比我的眼睛還靈。"]],
        "deep": [["sunpo","光從頂上照下來，照到的都是空位子。"],["sunpo","茶館關門以後，裡面也是這樣。乖孫，來，陪婆婆坐一下。坐一下就不空了。"]],
      },
      guixu: {
        "1": [["sunpo","婆婆以前走得最遠，就到後山的礦坑口。這把年紀還能走到海的盡頭來，夠本嘍。"],["sunpo","哎喲，船艙裡還亮著燈呢。那是等人的燈，別去吹。"]],
        "2": [["sunpo","哎喲，老婆子的頭都暈嘍。"],["player","婆婆要不要歇一下？"],["sunpo","不歇。這種景色婆婆這輩子就看這一回，頭暈也要看完。"]],
        "3": [["sunpo","骨頭縫裡長滿了海藻，還有小魚住在裡面呢。"],["player","牠不在了，這裡倒還是很熱鬧。"],["sunpo","是啊。人走了，屋子還有人住，這就很好嘍。"]],
        "4": [["sunpo","守燈的人，這些年是怎麼熬過來的呀。天天對著大海，連個搭話的都沒有。"],["sunpo","下次來，婆婆帶一包茶、兩個杯子。杯子一定要兩個。"]],
        "deep": [["sunpo","乖孫你聽，遠遠的有東西在喘氣，喘得好慢。"],["sunpo","老婆子不怕牠。牠跟婆婆一樣，也老嘍。"]],
      },
      jing: {
        "1": [["sunpo","鏡子裡是你爹年輕的時候，坐在婆婆的茶館裡喝茶。……那天他說有心事。婆婆忙著招呼客人，沒坐下來聽。"],["player","婆婆，回去我陪妳坐。"],["sunpo","……好。你說，婆婆聽。"]],
        "2": [["sunpo","倒過來的桃溪鎮。你猜婆婆先找什麼？"],["sunpo","先找那條茶館街。喲，十七間茶館都在，招牌一塊都沒少。"],["sunpo","……乖孫，走吧，別讓婆婆看太久。"]],
        "3": [["sunpo","那句沒說出口的話，婆婆聽著耳熟。"],["sunpo","四十年前，婆婆也有一句「{你}別關門」沒說出口。"]],
        "4": [["sunpo","「如果那時候」，這話老婆子也說了大半輩子。"],["sunpo","那天要是沒讓老頭子出門就好了。……說再多遍，涼掉的茶也還是涼的。"],["player","婆婆，回去我泡一壺熱的給妳。"]],
        "deep": [["sunpo","白成這樣，婆婆就當它是霧。"],["sunpo","以前送茶上山，看不見路就一直說話，前面的人聽得到就走不散。來，乖孫，說一件今天店裡的事。"],["player","今天呂布只摔了兩個盤子。"]],
      },
      yunque: {
        "1": [["sunpo","這麼高的地方水滾不透，泡不了茶。忍著點，回去婆婆給你們泡好的。"],["player","婆婆，燈芯都是白的，一次都沒點過。"],["sunpo","喲，真的。好好的燈，買回來捨不得用，就是這個樣子。"]],
        "2": [["sunpo","棋才下到一半，兩邊的凳子都拉開了。八成說好了等一下就回來。這種話婆婆最不愛聽。"]],
        "3": [["sunpo","哎喲，掛了這麼多壺，沒一個人泡茶。"],["player","婆婆，這些不是茶壺。"],["sunpo","婆婆知道。壺乾了就該添水嘛。看來還有人記得來添，就是壺太多，添不過來。"]],
        "4": [["sunpo","爬到頂了，是座空樓嘍。"],["sunpo","樓頂有個掛小鐘的木架。你猜婆婆想到什麼？茶館門口掛水牌的那根釘子。"],["sunpo","茶館的水牌早收走了，那根釘子到現在還留在門口。"]],
      },
      jie: {
        "1": [["sunpo","這壺茶婆婆今兒早上泡過了呀。哎喲，人老嘍，是不是記錯了？"],["player","沒記錯，婆婆。"],["sunpo","那就好。……那就好。記錯了不要緊，婆婆怕的是忘了。"]],
        "2": [["sunpo","客人都還坐著，茶也都還滿著。"],["sunpo","乖孫，這可不是好事。散不了的宴席，茶再怎麼續，喝起來也是冷的。"]],
        "3": [["sunpo","婆婆記了一輩子客人的口味，原來也有人在替咱們記帳。"],["player","可他記的這些帳，外頭都沒寫字。"],["sunpo","沒寫字的帳，才最難還嘍。"]],
        "4": [["sunpo","桌子倒是擦得乾淨。有人天天來擦，就是等不到人開門。"],["sunpo","乖孫，咱們那間客棧可不能變成這樣。"]],
        "5": [["sunpo","老婆子煮茶用的沙漏，一只就手掌那麼大。喲，還有這麼大的。"],["sunpo","婆婆七十歲嘍，不怕砂流完。"],["sunpo","就是還想多給你泡幾年茶。"]],
      },
    },
    haire: {
      market: {
        "gate": [["haire","{P}，牌坊左邊那盞燈，油快燒完了。火苗在跳。"],["haire","照時辰算，管燈的人再過一刻鐘就該來添油了。我們在這裡等一下。"],["player","要是沒來呢？"],["haire","那我去添。燈不能在半夜熄掉。"]],   // v159：村口第一次同行
        "dock": [["haire","{P}，這些船都是自己划回來的。"],["haire","在歸墟，船是被漩渦拖進來的。沒有一艘自己想來。"],["player","所以妳比較喜歡這裡？"],["haire","嗯。看它們自己靠岸，不用我點燈。"]],   // v159：碼頭第一次同行
        "1": [["haire","這條夜市的燈好多。"],["haire","{P}，這個賣糖葫蘆的攤子，每次都擺在同一個位置。一串七顆，我數過。"],["player","這家的妳吃過嗎？"],["haire","沒有。以前只在水鏡裡看。走到攤子前面，今天是第一次。"]],
      },
      river: {
        "1": [["haire","月亮在水上碎掉了，水沒有打轉。"],["haire","歸墟的水只會往下轉。{P}，這裡的河水往前流。我喜歡這裡。"],["player","那以後常來走走。"]],
      },
      quarry: {
        "1": [["haire","這裡的石料堆得很整齊。"],["haire","{P}，搬石頭的人走很久了，東西還照原樣放著。我的燈塔也是這樣。"]],
        "2": [["haire","{P}，牆上每隔十步，有一個放油燈的洞。"],["player","燈油早就乾了吧。"],["haire","嗯。我點一盞就好。等一下往回走，才看得到路。"]],
        "3": [["haire","這條河的對岸，一盞燈都沒有。"],["haire","{P}，蘑菇的光太弱，照不了那麼遠。是我的話，會在這裡放一盞燈。"]],
        "4": [["haire","水晶把這個石窟照得很亮，不用點燈也看得見路。"],["player","守燈的人看了，會不會覺得沒事做？"],["haire","不會。水晶只管自己亮。{P}，守燈的人要看有誰迷路了。"]],
        "5": [["haire","{P}，你剛才在岸邊停了三息才往前走。這裡太熱，別勉強。"],["player","妳不熱？"],["haire","熱。歸墟的冷風我吹了三百年，偶爾熱一次也好。"]],
        "deep": [["haire","只聽得到火燒的聲音。"],["haire","{P}，岩漿一漲一落，跟潮水一樣準。每次隔十二息。"]],
      },
      tomb: {
        "1": [["haire","牌坊上的字，看不清楚了。"],["haire","{P}，名字沒有人抄下來，久了就是這樣。再也認不出來。"]],
        "2": [["haire","林子裡有東西在看我們。"],["haire","{P}，不用怕。躲在暗處看人的，多半自己也迷路了。"]],
        "3": [["haire","鬼火在飄，一共九團。"],["player","妳連鬼火也數？"],["haire","習慣了。{P}，先數過，以後少了一個我才會知道。"]],
        "4": [["haire","埋在這裡的人都沒有墓碑。"],["haire","我名冊上的人，至少還有名字。他們什麼都沒留下。{P}，我想在這裡站一下。"],["player","好，我陪妳。"]],
        "5": [["haire","{P}，石人的手是提著燈的樣子。燈不見了。"],["player","早被人拿走了吧。"],["haire","嗯。沒有燈了，他們還是站在這裡。"]],
        "6": [["haire","墳堂裡的火是綠色的。"],["haire","棺材很大，寶箱也很多。{P}，我看過不少人捨不得這些帶不走的東西，一直靠不了岸。"]],
        "deep": [["haire","{P}，這盞青色的燈是送人走的。跟我的不一樣。我點燈是引人回來。"]],
      },
      fox: {
        "1": [["haire","燈籠自己一盞一盞亮了。"],["haire","{P}，有人在替來的人點燈。走慢一點，等它亮完。"]],
        "2": [["haire","霧裡的燈要提低一點，才照得到路。"],["haire","{P}，跟著我走。在霧裡認路，我認了三百年。"],["player","那就靠妳了。"]],
        "3": [["haire","狐火是藍的，溪水裡也有。"],["haire","{P}，這些狐火不替人引路，只是自己亮著。這樣也很好。"]],
        "4": [["haire","這裡的月亮很大。"],["haire","{P}，每一座小墳前面都有花，一座都沒漏掉。來上墳的人，記得很清楚。"]],
        "5": [["haire","神木上的紅繩，我數到三百就停了。"],["player","難得妳也有數不完的。"],["haire","數得完。{P}，一條紅繩就是一個人在等。我不想往下數了。"]],
        "deep": [["haire","雪很密，地上沒有腳印。"],["haire","{P}，以前我在水鏡裡看你走過這裡。那時候腳印一樣留不住。現在只有我記得。"]],
      },
      mech: {
        "1": [["haire","石板每踩一步，就往下陷半寸。"],["haire","每一塊都是同一聲「喀」。{P}，三百年了還沒有壞，造的人很仔細。"]],
        "2": [["haire","銅人排成兩排。左邊十二個，右邊十一個，空了一個人的位置。"],["haire","{P}，它們一直站著等命令。從來沒有人說一聲「可以休息了」。"],["player","聽起來很像某個守燈的人。"],["haire","……你說的是我吧。嗯，很像。"]],
        "3": [["haire","{P}，這裡的水聲，一整天都一樣大。"],["player","妳覺得吵？"],["haire","不會。歸墟太安靜了。我喜歡有聲音的地方。"]],
        "4": [["haire","{P}，做到一半的那一個，眼睛的位置是空的。它還沒看過任何人。"],["player","怪可憐的。"],["haire","嗯。我也覺得。"]],
        "deep": [["haire","{P}，中間的圓台是空的。我記得它每次都是空的，好像在等誰。"]],
      },
      sword: {
        "1": [["haire","{P}，你看，劍穗還在動。劍的主人不在了，風一吹它還是會擺。"]],
        "2": [["haire","{P}，坑底下有劍在響。沉船上的鐘也這樣，沒有人敲，自己會響。"]],
        "3": [["haire","這池水很冷。"],["player","跟歸墟的海水比，哪一邊冷？"],["haire","海比較冷。不過{P}，海不會讓人先把東西洗乾淨再沉下去。"]],
        "4": [["haire","雲在腳下，一層一層推過來，跟浪很像。"],["haire","{P}，崖邊那柄劍站得很直。它在守什麼，我大概知道。"]],
        "deep": [["haire","風吹過這些斷劍就會響。{P}，以前在水鏡裡看你走到這裡，也是這個聲音，調子都一樣。"]],
      },
      star: {
        "1": [["haire","{P}，這種燈不用添油，也不會熄。我有一點羨慕。"],["player","妳燈塔上那一盞，不也從來沒熄過？"],["haire","那是我每天都去添。"]],
        "2": [["haire","{P}，湖面很平，沒有漩渦。在歸墟，掉下來的東西都會被捲走。這裡的可以一直躺著。"]],
        "3": [["haire","{P}，扶著牆，一次走一階就好。"],["player","走這麼高，妳不怕？"],["haire","不怕。燈塔有兩百零六級台階，我每天上下兩趟。只有第一年會怕。"]],
        "4": [["haire","{P}，站在這裡看得到很遠的地方。"],["player","看得到妳的燈塔嗎？"],["haire","看不到，在水底下。方向我知道。你看我的手。"]],
        "deep": [["haire","天河斷在這裡，水變成光往下掉。"],["haire","石頭上的爪痕有新的也有舊的。{P}，舊的那幾道我認得。"]],
      },
      hulao: {
        "1": [["haire","旗子破了，還插在原地。"],["haire","{P}，月亮是紅的。這裡的人還不知道仗已經打完了。"]],
        "2": [["haire","沒有人來接替那個點火的人。{P}，我知道那是什麼感覺。有人來說一聲「換我」，就好了。"]],
        "3": [["haire","站在這裡，跟站在漩渦底下差不多。"],["haire","{P}，牆上從左邊數過來第七架，弦斷了。我們走那一邊。"]],
        "4": [["haire","{P}，樓上那個人，每天都在同一個時辰開始練，一步都沒有錯過。以前在水鏡裡看，我會跟著他數。"]],
        "deep": [["player","外面的人到底在等什麼？"],["haire","大概在等一句話。{P}，有人說一聲「可以回家了」，就夠了。"]],
      },
      xia: {
        "1": [["haire","這裡的浪是桃紅色的。"],["haire","{P}，這裡的海很淺也很暖。我不知道海可以是這個樣子。"],["player","喜歡嗎？"],["haire","嗯，喜歡。"]],
        "2": [["player","摘顆蟠桃吃吃看？"],["haire","是甜的。{P}，以前在水鏡裡看別人吃，都瞇著眼睛。原來是因為這個。"]],
        "3": [["haire","{P}，水往下掉，我看了三百年。這裡的瀑布比較好看。水掉下去，底下有地方接得住。"]],
        "4": [["haire","仙芝會發光，一共二十三株。"],["haire","池水底下不安靜。{P}，先不要靠近。"]],
        "deep": [["haire","這座正殿裡一個人都沒有。"],["haire","{P}，圓口照進來的光，落在一個空位子上。以前有人坐在那裡彈琴，我在水鏡裡聽過。"]],
      },
      guixu: {
        "1": [["haire","這裡我很熟。"],["haire","沉船一共四百零六艘。艙裡還亮著的燈，是有人走之前捨不得吹熄的。"],["player","這麼多艘，妳全都記得？"],["haire","都記得。{P}，船上的人我也大多還記得。"]],
        "2": [["haire","{P}，多走幾步就會習慣。"],["haire","倒掛的宮殿以前有人住。珊瑚燈不是我點的，我來的時候就亮著。"]],
        "3": [["haire","{P}，我每天都從這裡走到燈塔。海藻夠亮的日子，就不用提燈。"],["haire","跟別人一起走這條路，我還不太習慣。不過你走在前面，影子會碰到我的腳。很好。"]],
        "4": [["haire","到了。這是我的燈塔，燈在最上面。"],["haire","漩渦底下那個東西一翻身，整座塔都會跟著晃。{P}，站穩。"],["player","妳一個人在這裡守了三百年？"],["haire","……嗯。現在不是一個人了。"]],
        "deep": [["haire","{P}，海眼底下這裡，我也沒有下來過幾次。"],["haire","遠處有東西在呼吸，很慢。牠的年紀比我的燈還要老。"]],
      },
      jing: {
        "1": [["haire","{P}，鏡子裡的我，每一個都站在燈塔上往外看。……我後悔的事，只有這一種樣子。"]],
        "2": [["haire","{P}，那間客棧的窗戶是暗的。我們那一間，每天晚上都亮著。"]],
        "3": [["player","台上那句話，聽得出是誰沒說的嗎？"],["haire","聽得出來。以前在水鏡裡看過那個人。"],["haire","{P}，那是別人的話，我不替他說。"]],
        "4": [["haire","{P}，以前的事我全都記得。我說不了「如果」。"],["player","累不累？"],["haire","有一點。今天你幫我記一件，我就少記一件。"]],
        "deep": [["haire","這個地方什麼都沒有。"],["haire","我在歸墟待過，知道怎麼不忘記。你看著我，我報你的名字。"],["player","好，妳報。"],["haire","你是{P}，雲來客棧的少掌櫃。我記得很清楚。"]],
      },
      yunque: {
        "1": [["haire","這裡沒有海。雲的聲音跟浪很像，我差點要去點燈了。"],["haire","{P}，燈不點船就找不到路了。我可以點一盞嗎？一盞就好。"]],
        "2": [["haire","{P}，桌上的棋還沒下完。黑子比白子多三顆。"]],
        "3": [["haire","漏壺很多，大部分是乾的。"],["player","妳該不會又要數吧？"],["haire","數過了，還在滴的有五只。{P}，這五只的水是新添的。"]],
        "4": [["haire","這裡很高，往下看得到整條雲階。適合守夜。"],["haire","在雲上巡夜，跟我在海上看燈有一點像。"],["haire","都要爬很高，也都沒有人說辛苦了。{P}，下次遇到她我想先說。"]],
      },
      jie: {
        "1": [["haire","這裡跟海眼很像。掉進來的東西都沒有消失，只是回不去了。"],["haire","每一扇門後面的早晨，我都記得。{P}，你每一次都先去擦門口的招牌。"]],
        "2": [["haire","以前來過的客人都在這裡。第三個位子的，愛喝熱水；第五個的，鞋子上都是泥。"],["haire","{P}，沒有一個人要走。靠不了岸的船，就是這個樣子。"]],
        "3": [["haire","{P}，書脊上少的那些字我都記著。這些書不算白放。"],["player","辛苦妳了。"],["haire","……嗯。第一次有人這樣跟我說。"]],
        "4": [["haire","{P}，桌子擦得很乾淨，是等人回來的擦法。我以前也這樣擦燈罩。"]],
        "5": [["haire","{P}，它翻不翻回去，我都記得你。"],["haire","你往前走就好。我替你點著燈。"]],
      },
    },
    mohui: {
      market: {
        "gate": [["mohui","少掌櫃，從牌坊走出去的人，上了驛道，大多會回頭看一眼。"],["player","捨不得家吧。"],["mohui","嗯。看完一眼就轉回去繼續走了。這樣很好。"]],   // v159：村口第一次同行
        "dock": [["mohui","船一艘一艘回來了，都裝滿了魚。"],["player","跟{妳|你}的名字剛好相反，莫回。"],["mohui","莫回是叫我自己別回頭看。船靠岸，那是回家。不一樣。"],["mohui","少掌櫃，再站一會兒，等最後那艘靠岸。"]],   // v159：碼頭第一次同行
        "1": [["mohui","燈這麼多，每一盞都照得到我。有點不習慣。"],["player","{妳|你}是鏡子，還怕被照？"],["mohui","我照別人跟燈照我，是兩回事。"]],
      },
      river: {
        "1": [["mohui","水面也是鏡子。月亮碎了，等一下又合起來。"],["mohui","比我這面好修多了。"],["player","{妳|你}也會好的，慢慢來。"]],
      },
      quarry: {
        "1": [["mohui","石頭不會照人。在這裡我可以休息一下。"]],
        "2": [["mohui","車上那只水壺，壺肚子磨得很亮。照得出少掌櫃的鼻子。"],["player","天天拿手擦出來的吧。"],["mohui","嗯。擦它的人，喝水的時候，會順便照一下自己的臉。"]],
        "3": [["mohui","這條河很黑，什麼都照不出來。"],["player","那些蘑菇照到{妳|你}的臉了，藍藍的。"],["mohui","藍的也算有照到。"]],
        "4": [["mohui","每一塊水晶裡都有一個少掌櫃。我數了，數不完。"],["player","不用數，真的就這一個。"]],
        "5": [["mohui","這麼熱，我這面銅鏡會變軟的。"],["player","那{妳|你}走後面，離岩漿遠一點。"],["mohui","少掌櫃，你的臉在我這裡，已經有一點彎了。"]],
        "deep": [["mohui","黑岩燒得這麼紅，我的臉也是紅的。"],["player","看起來氣色很好。"],["mohui","是嗎？那我多站一會兒。"]],
      },
      tomb: {
        "1": [["mohui","霧太濃，我什麼都照不到。"],["mohui","少掌櫃，你走前面。我看著你的背走，就不會走錯。"]],
        "2": [["mohui","有東西在看我們。沒關係，我也在看它。"],["player","{妳|你}看得到它？"],["mohui","看不到。它不知道我看不到。"]],
        "3": [["mohui","鬼火不照人，只是亮著。"],["mohui","跟以前的我有點像。"]],
        "4": [["mohui","月亮是紅的。照在我身上，我也紅了。"],["mohui","少掌櫃，走過去的時候，腳步輕一點。"]],
        "5": [["mohui","石人站了這麼久，都沒有回頭。"],["mohui","我該跟他們學一學。"],["player","偶爾回頭看一下，也沒關係。"]],
        "6": [["mohui","銅棺磨得很亮，照得出少掌櫃。"],["player","那裡面呢，看得到嗎？"],["mohui","看不到。……裡面那一位，好像看得到我們。"]],
        "deep": [["mohui","水面照得出燈，照不出船。這種地方，鏡子最好不要看太久。"]],
      },
      fox: {
        "1": [["mohui","燈一盞一盞亮起來，在叫我們往前走。"],["mohui","我喜歡這樣的燈。"]],
        "2": [["mohui","少掌櫃，別回頭找路。回頭看到的也一樣。"],["player","那怎麼找？"],["mohui","往前走就好。我一向這樣勸人。"]],
        "3": [["mohui","溪水裡有星星，又有狐火。"],["mohui","這片水面，今天要照的東西真多。"]],
        "4": [["mohui","月亮這麼大，也沒有人擦一擦。"],["player","{妳|你}想去擦？"],["mohui","不想。被人擦會癢，我很清楚。"]],
        "5": [["mohui","紅繩上綁的都是願望。"],["mohui","願望我聽過很多。多半是想回到某一天。"]],
        "deep": [["mohui","……我不喜歡下雪天。"],["player","怕冷？"],["mohui","不是。以前有人在下雪天出門，後來沒有回來。"]],
      },
      mech: {
        "1": [["mohui","石板陷下去，就不會再彈回來。"],["mohui","踩過了就是踩過了。往前走吧。"]],
        "2": [["mohui","銅人擦得很亮，照得出少掌櫃，也照得出後面的大齒輪。"],["mohui","它們沒有在看我們。……應該沒有。"]],
        "3": [["mohui","整座地宮，都從這架水車開始轉。"],["mohui","水只往前流，所以它轉得動。"]],
        "4": [["mohui","機關人只做到一半。"],["mohui","做它的人，大概以為明天還能接著做。"],["player","{妳|你}今天話特別多。"],["mohui","鏡子看到沒做完的東西，會多想一點。"]],
        "deep": [["mohui","圓台是空的。"],["mohui","少掌櫃，你不要坐上去。我說不出理由。請你不要坐。"]],
      },
      sword: {
        "1": [["mohui","劍生鏽了就照不出人。"],["mohui","它們大概也不想照了。"]],
        "2": [["mohui","坑底有劍在響。"],["mohui","是想被拿起來，還是想被放下？我聽不出來。"]],
        "3": [["mohui","池水太冷了。鏡子一冷就會裂。"],["player","真的假的？快走。"],["mohui","……開玩笑的。"]],
        "4": [["mohui","雲很厚，下面的東西全蓋住了。"],["player","{妳|你}不喜歡？"],["mohui","喜歡。偶爾什麼都照不到，很清靜。"]],
        "deep": [["mohui","斷了的東西，還是會照出人來。你看，這一片上面有半個你。"]],
      },
      star: {
        "1": [["mohui","現在看到的星光，是很久以前的光。它照過的都是以前的事。"]],
        "2": [["player","莫回，天上的和湖裡的，哪邊才是真的星星？"],["mohui","天上的。湖裡的離我們比較近。"]],
        "3": [["mohui","腳下是銀河。少掌櫃，往前看，別往下看。"],["player","{妳|你}這樣一講，我反而想看了。"],["mohui","那我走外側，替你擋著。"]],
        "4": [["mohui","渾天儀轉完一圈，又接著轉下一圈。"],["player","又回到原來的地方了。"],["mohui","位置一樣。台階上多了我們的腳印。"]],
        "deep": [["mohui","天河流到這裡就斷了。"],["mohui","石頭上的爪痕我好像照過。……那一次我們有走到這裡嗎？"]],
      },
      hulao: {
        "1": [["mohui","旗子破了，還插在土裡。"],["mohui","插旗的人，已經一千年沒有往前走了。"]],
        "2": [["mohui","這裡的火燒了一千年。"],["mohui","有人不肯讓那一天過去。我認得這種火。"]],
        "3": [["mohui","四面是牆，弩都架好了。"],["player","{妳|你}怕嗎？"],["mohui","鏡子不怕箭，只怕碎。……差不多。我怕。"]],
        "4": [["mohui","那個人每一晚都舞同一套戟法。少掌櫃，別學他。你明天要過明天的。"]],
        "deep": [["mohui","沒有人下令，他們就一直站著。也沒有人告訴他們，外面過了一千年。"]],
      },
      xia: {
        "1": [["mohui","晚霞一直不散。這裡的今天，好像沒有過完。"],["player","{妳|你}不喜歡這裡？"],["mohui","……今天還可以。今天大家都在。"]],
        "2": [["mohui","這些花四季都不謝。"],["player","一直開著不好嗎？"],["mohui","好看。可是花不謝，就沒有人看得出今天是哪一天了。"]],
        "3": [["mohui","瀑布不會往回流。"],["mohui","每次看到我都想多看兩眼。"]],
        "4": [["mohui","池水很平，照得很清楚。"],["mohui","比我還清楚。少掌櫃，請你別拿我跟它比。"]],
        "deep": [["mohui","殿裡很亮，亮到沒有影子。"],["player","所以{妳|你}才站在柱子後面？"],["mohui","嗯。沒有影子，我不太知道自己站在哪裡。"]],
      },
      guixu: {
        "1": [["player","那邊有一盞燈還亮著。"],["mohui","點燈的人大概以為，還會有人回到船上。"],["player","說不定真的有人回來過。"],["mohui","……希望是這樣。"]],
        "2": [["player","{妳|你}看得習慣嗎？"],["mohui","習慣。鏡子裡的東西，本來就是反的。"]],
        "3": [["mohui","骨頭一根一根，排成一道一道門。"],["player","要不要數有幾道？"],["mohui","不用。走過去的門，不用回頭數。"]],
        "4": [["mohui","底下有東西在翻身，很慢，還沒睡醒。小聲一點。牠不醒，今天就會平安過完。"]],
        "deep": [["mohui","水不動的時候就是一面鏡子。這一面連我都照不到底。"]],
      },
      jing: {
        "1": [["mohui","這些碎片，原本跟我是同一面鏡子。"],["mohui","少掌櫃，鏡子裡多出來的那些你，不要跟他們說話。"],["player","他們會回話？"],["mohui","會。說的都是你想回頭重來的事。"]],
        "2": [["mohui","倒過來的桃溪鎮，也有一間雲來客棧。"],["mohui","那間客棧裡沒有我。我在這邊，站在少掌櫃旁邊。"]],
        "3": [["mohui","我也有一句沒說。……對不起，少掌櫃，我現在還說不出來。"],["player","不急，想說再說。"]],
        "4": [["mohui","「如果那時候……」這句話我聽了九百九十九次。"],["mohui","對不起。裡面那個聲音，有一半是我。"],["mohui","少掌櫃，我們往前走。"]],
        "deep": [["mohui","在這裡我什麼都照不出來。"],["mohui","少掌櫃，看著我。我還記得你的樣子，你就不會忘記自己。"]],
      },
      yunque: {
        "1": [["mohui","這座天闕我從鏡子裡看過很多次。自己走上來是第一次。"],["mohui","……每一級都有一盞燈，沒有一盞亮過。少掌櫃，讓我站一下。"],["player","好，我等{妳|你}。"]],
        "2": [["mohui","桌上有一盤棋，沒有下完。"],["player","看得出誰會贏嗎？"],["mohui","看得出來。少掌櫃還是別動它。"]],
        "3": [["mohui","滴下去的水，不會再升回來。這樣很好。"]],
        "4": [["mohui","最高的地方，是一座空樓。"],["player","爬了這麼久，白來了？"],["mohui","不會。上來一次，下次就不用再找了。"]],
      },
      jie: {
        "1": [["mohui","過去的日子沒有消失。……我替溫掌櫃倒回去的那些天，不知道是不是也在這裡。"],["mohui","少掌櫃，不用每一扇門都開。開一扇，看一眼就好。"]],
        "2": [["mohui","……溫掌櫃不在這一桌。這樣就好。"]],
        "3": [["player","書裡寫了什麼，{妳|你}讀得出來嗎？"],["mohui","讀不出來。我只會照，不會讀。它很厚。"]],
        "4": [["mohui","櫃檯後面沒有掛鏡子。少掌櫃，這一間不是我們的。"]],
        "5": [["mohui","我照不出它的樣子。鏡子裡只有你跟我，後面是空的。"],["mohui","以前有人求我把日子倒回去。這一次我不倒了。"],["mohui","少掌櫃，我想看明天。"]],
      },
    },
    tiangu: {
      market: {
        "gate": [["tiangu","嘻嘻，茶棚只賣清茶耶。半夜趕路又冷又餓，要是多賣一碗熱甜湯，一定賣光光！"],["player","別人的茶棚，妳也要替人家想生意？"],["tiangu","習慣了嘛！我不會跟婆婆搶生意啦，想想而已。"]],   // v159：村口第一次同行
        "dock": [["tiangu","以前天還沒亮，收工的船家都會繞來我的鋪子，喝一碗熱紅豆湯再回家睡覺。"],["tiangu","打一整夜的魚又冷又累，喝點甜的，身子才暖得起來。"],["player","那要不要來碼頭擺個攤？"],["tiangu","嘻嘻，我已經在算要扛幾口鍋過來了。"]],   // v159：碼頭第一次同行
        "1": [["tiangu","夜市耶！那攤糖葫蘆的糖熬過頭了，我一聞就知道！"],["player","妳是來逛的，還是來踢館的？"],["tiangu","當然是來逛的啦！順便看看別的攤子怎麼賣甜食嘛。"]],
      },
      river: {
        "1": [["tiangu","你看，月亮在水裡搖散了，好像湯圓煮破了皮耶。"],["tiangu","渡口就在下游。我的鋪子在那邊開了十年喔。"]],
      },
      quarry: {
        "1": [["tiangu","這塊石頭好平，拿回去當石磨剛剛好耶！"],["player","妳先搬得動再說。"],["tiangu","哼，我每天都搬一整鍋紅豆沙，你說搬不搬得動？"]],
        "2": [["tiangu","少掌櫃，地上黑黑亮亮的是什麼？誰打翻了黑糖？"],["player","那是礦渣，不能撿。"],["tiangu","我知道啦！踢到了嘛。"]],
        "3": [["tiangu","蘑菇會發藍光耶！可是藍色的，我不敢放進糖水裡。"]],
        "4": [["tiangu","嘻嘻，你看，這整面牆都是冰糖！"],["player","那是水晶，不准舔。"],["tiangu","看一看也不行喔？"]],
        "5": [["tiangu","好熱！用這麼大的火熬糖，三兩下就焦掉了！"],["tiangu","不過烤年糕應該不錯，放一下下就好！"]],
        "deep": [["tiangu","這塊石頭燒得紅通通的，剛裹好糖的糖葫蘆就是這個色喔。"],["player","這顆妳可不能咬。"],["tiangu","嘻嘻，咬下去牙齒就沒有了。"]],
      },
      tomb: {
        "1": [["tiangu","我最怕這種地方了。少掌櫃，你要不要吃糖？"],["player","現在吃？"],["tiangu","嘴巴裡有甜的，就比較不怕嘛。給你一顆，我也一顆。"]],
        "2": [["tiangu","有、有東西在看我們對不對？"],["player","妳抓我袖子抓太緊了。"],["tiangu","哼，我手上都是糖漿，擦在你袖子上而已啦！"]],
        "3": [["tiangu","鬼火藍藍的，一點都不像灶火。"],["tiangu","灶火看了會肚子餓，這個看了會腳軟。"]],
        "4": [["tiangu","少掌櫃，我每個月都會去掃我娘的墳。埋在這裡的人，是不是都沒有人來看？"],["tiangu","回去以後，我要熬一鍋甜湯，端一碗來放在這裡。"]],
        "5": [["tiangu","石人石馬站成兩排，在等著領糖水喔。嘻嘻。"],["player","剛才還怕成那樣，現在不怕了？"],["tiangu","還是很怕啊！所以才要講點甜的壯膽嘛。"]],
        "6": [["tiangu","綠色的火盆，照得人臉都像艾草青團。"],["tiangu","那口棺材好大喔。聽說裡面那位將軍睡了幾百年，醒來還會肚子餓。"]],
        "deep": [["tiangu","我不喜歡沒有人的渡船。少掌櫃，我們不要上去好不好？"],["player","好，站在這裡就好。"]],
      },
      fox: {
        "1": [["tiangu","有桃花的香味耶！摘一些回去熬糖水……不行不行，先看路。"],["player","小心，妳腳下有樹根！"],["tiangu","哇！你看，我就說要先看路嘛。"]],
        "2": [["tiangu","霧白得像剛磨好的豆漿，什麼都看不到！"],["player","跟緊我，別自己亂走。"],["tiangu","那你走慢一點嘛，我腿比較短耶。"]],
        "3": [["tiangu","溪水亮晶晶的！少掌櫃，我想把手伸進去撈撈看。"],["tiangu","狐火是藍的，拿來烤東西會不會熟啊？"]],
        "4": [["tiangu","月亮好大，我兩隻手都抱不住！"],["tiangu","每一座都有花耶。這要摘多久啊？牠一座一座放，腰一定很痠。"]],
        "5": [["tiangu","神木上掛了好多紅繩，一串一串的。遠遠看，我還以為是山楂！"],["player","要不要也綁一條，許個願？"],["tiangu","不用啦，我的願望不求神木，我自己一鍋一鍋熬出來。"]],
        "deep": [["tiangu","這哪是雪，是篩下來的糖粉！少掌櫃你張開嘴，看接不接得到！"],["player","接到了。沒味道。"],["tiangu","當然沒有啊，要淋上黑糖才行嘛！"]],
      },
      mech: {
        "1": [["tiangu","這些齒輪轉個不停，跟我鋪子裡那口磨豆的石磨一樣。可惜磨不出豆漿。"],["player","妳又想到吃的了。"],["tiangu","不然要想什麼？一直想機關，我會更怕耶！"]],
        "2": [["tiangu","這麼大的齒輪吊在頭上，掉下來我就變成紅豆泥了！"],["tiangu","兩排銅人站得好整齊，會不會幫忙端碗啊？"]],
        "3": [["tiangu","三丈高的水車耶！水花噴到臉上，好舒服喔！"],["player","這水好像有機油味。"],["tiangu","啊，真的耶！呸呸呸！"]],
        "4": [["tiangu","架子上有一罐糖！三百年了，硬得跟石頭一樣。"],["tiangu","做粗活的人都愛藏一點甜的在手邊，我娘的爐子旁邊也有一罐。"],["player","台上那個做到一半的機關人，好像在看妳。"],["tiangu","不、不要嚇我啦！"]],
        "deep": [["tiangu","齒輪全朝這裡轉，轉得我頭好暈。"],["player","那妳閉上眼睛，我牽妳走過去。"],["tiangu","那你不可以走太快，也不可以突然放手喔。"]],
      },
      sword: {
        "1": [["tiangu","路邊插了這麼多劍，看得我牙都酸了。走完這一段，我要吃一顆糖。"],["player","出門前不是才吃過？"],["tiangu","那是出門前的份！走完山路還有一顆嘛！"]],
        "2": [["tiangu","一整坑都是劍！插滿竹籤的糖葫蘆攤，都沒這麼密。"],["tiangu","哼，插的又沒有一根是甜的。"]],
        "3": [["tiangu","這潭水好冷，拿來冰鎮綠豆湯一定很棒！"],["player","水底沉的全是斷劍喔。"],["tiangu","那算了，我不想喝到鐵鏽味。"]],
        "4": [["tiangu","腳底下都是雲耶，一大鍋打發的蛋白！"],["tiangu","風好大。聽說崖上有一個不肯離開的影子，我們說話小聲一點喔。"]],
        "deep": [["tiangu","少掌櫃，手借我扶一下。我端糖水從來沒灑過，這種路我不行。"]],
      },
      star: {
        "1": [["tiangu","星星像撒在黑糖糕上的芝麻。……我是不是餓了？"],["player","對，妳餓了。"],["tiangu","哼，那回去你請我吃宵夜！"]],
        "2": [["tiangu","湖裡的星星比天上還多！少掌櫃，你數右邊，我數左邊！"]],
        "3": [["tiangu","腳下面是銀河耶！我、我不敢往下看。"],["player","手給我，我們貼著牆慢慢走。"],["tiangu","嘻嘻，那你不可以放開喔。"]],
        "4": [["tiangu","那個大圓球轉得好慢。紅豆快起沙的時候，我也是這樣攪的。"],["tiangu","我娘說過，攪這種鍋子最不能心急了。"]],
        "deep": [["tiangu","河水變成星光往下掉，糖漿從勺子上滴下去，也是這樣一條一條的。"],["player","妳不怕啊？"],["tiangu","怕啊！所以才一直想糖漿嘛。"]],
      },
      hulao: {
        "1": [["tiangu","守在這裡的人打了一輩子的仗，大概沒喝過幾碗甜湯。"],["player","下次帶一鍋來？"],["tiangu","帶啊！紅豆湯好了，放涼了也好喝。"]],
        "2": [["tiangu","這把火燒了一千年？那鍋底早就燒穿了吧！"],["player","烽火台上沒有鍋。"],["tiangu","我知道啦，我是心疼柴火嘛。"]],
        "3": [["tiangu","少掌櫃，走中間還是走旁邊？你選一邊，我跟你走同一邊。"]],
        "4": [["tiangu","哇，好大的風，我的頭髮都亂了！"],["tiangu","他一個人練了這麼久，肯不肯下來喝一碗甜湯啊？"]],
        "deep": [["tiangu","我帶了一包冰糖，一人一顆分給外面的人，不知道夠不夠。"],["player","外面有幾千個人。"],["tiangu","……那我敲碎一點。敲碎一點就夠了。"]],
      },
      xia: {
        "1": [["tiangu","這片沙洲，跟熬到剛剛好的桃膠一個顏色！這整座島該不會都是甜的吧？"],["player","不要去嚐海水。"],["tiangu","我嚐過了，鹹的。哼。"]],
        "2": [["tiangu","嘻嘻，這麼大一顆，夠熬一鍋桃子糖水了！"],["player","妳的袖子鼓鼓的。"],["tiangu","那是、那是要給你試味道的！一共……六鍋的份！"]],
        "3": [["tiangu","一大鍋麥芽糖倒下來了！"],["tiangu","石階好濕，少掌櫃你扶我一下嘛。"]],
        "4": [["tiangu","池邊的仙芝會發光耶，能不能燉甜湯？"],["player","先問問池子的主人，肯不肯讓妳摘。"],["tiangu","池子有主人？那我小聲一點問。"]],
        "deep": [["tiangu","這座殿好大，連一張可以擺點心的桌子都沒有。"],["player","要不要坐下來休息一下？"],["tiangu","坐地上嗎？好啊，就在這裡吃點心。我有帶綠豆糕！"]],
      },
      guixu: {
        "1": [["tiangu","鹹的，全是鹹的！我不喜歡這裡。"],["player","那走快一點。"],["tiangu","等一下，我放一顆糖在船頭。就算回不去，嘴巴裡也是甜的。"]],
        "2": [["tiangu","水往上流耶！那我的糖水倒出來，會不會流回鍋裡？"],["player","妳試試看啊。"],["tiangu","才不要，倒掉太浪費了！"]],
        "3": [["tiangu","骨縫裡的海藻亮亮的，裹了糖衣耶！"],["player","不可以舔。"],["tiangu","我沒有要舔！我只是靠近一點看！"]],
        "4": [["tiangu","燈塔白白的，好高喔。底下那個漩渦也好大喔。"],["player","妳手怎麼在抖？"],["tiangu","底下有東西在翻身……牠翻得好慢，我心跳得好快。"]],
        "deep": [["tiangu","少掌櫃，來玩接龍好不好？我先，「紅豆湯」。"],["player","……湯圓。"],["tiangu","圓……圓……嘻嘻，有人跟我說話，就沒有那麼黑了。"]],
      },
      jing: {
        "1": [["tiangu","鏡子裡的我在笑，笑得好假。原來我以前，看起來就是這個樣子。"],["player","那現在呢？"],["tiangu","現在？現在是真的在笑啊。你看，右邊的臉頰比較鼓。"]],
        "2": [["tiangu","倒過來的桃溪鎮耶，我鋪子的招牌也是倒的嗎？"],["tiangu","……招牌上寫的，是我的名字，還是我娘的名字啊。"],["player","要過去看看嗎？"],["tiangu","不要，看了我會想很多事情。"]],
        "3": [["player","妳也有嗎？"],["tiangu","有啊。放久了會變酸，跟隔夜的糖水一樣。所以我現在都當天說完！"]],
        "4": [["tiangu","我娘交代過不准哭，我就都用笑的。"],["tiangu","……少掌櫃，走啦。你現在不要看我的臉。"]],
        "deep": [["tiangu","等一下，我找一下。有了！"],["player","妳在吃什麼？"],["tiangu","糖。甜的。嘻嘻，那我還在。你也含一顆。"]],
      },
      yunque: {
        "1": [["tiangu","我還以為這雲是白糖雲片糕，結果一點味道都沒有，害我白高興一場！"],["player","妳真的吃了？"],["tiangu","一小口嘛！"]],
        "2": [["tiangu","柱子上纏著閃電，劈哩啪啦的，糖下熱鍋了！"],["player","離遠一點，別又想到吃的。"],["tiangu","真的很像嘛！糖下鍋也是「啪」一聲，然後就很香……這裡只有焦味。"]],
        "3": [["tiangu","我熬糖水也用這個算時間。壺乾了鍋就會焦，這裡的人都不怕焦嗎？"],["player","他們大概沒有在煮東西。"],["tiangu","不煮東西，幹嘛要算時間？"]],
        "4": [["tiangu","爬到最上面了耶！連個賣糖水的都沒有！"],["player","誰會跑來這裡賣糖水。"],["tiangu","我啊！爬一千級上來的人，一定會買！一碗十文！不對，二十文！"]],
      },
      jie: {
        "1": [["tiangu","有紅豆沙的味道，跟我熬的一模一樣！可是我今天還沒開火耶。"],["player","那是誰熬的？"],["tiangu","……是我。鹽放得比糖早一點點，只有我會這樣做。"]],
        "2": [["tiangu","哼，都不吃完，是嫌菜不好吃嗎？"],["player","這頓飯散不了席，沒有人吃得完。"]],
        "3": [["tiangu","書背上不寫字，要找方子的時候怎麼找嘛。"],["tiangu","窗戶外面不是天。少掌櫃，我不要靠過去。"]],
        "4": [["tiangu","我的糖罐呢？每次都放在這一格的啊……沒有。一粒糖都沒有。"],["tiangu","少掌櫃，回去我馬上熬一鍋甜湯，你一定要吃喔。"]],
        "5": [["tiangu","糖水收乾之前，要趕快起鍋。"],["tiangu","少掌櫃，現在就是那個時候，對不對？"],["player","對。妳怕嗎？"],["tiangu","怕啊。可是起鍋的時候，誰都不可以走開。"]],
      },
    },
    hailao: {
      market: {
        "gate": [["hailao","哈哈哈！榕樹下那幾個老頭在吹牛，說年輕的時候抓過一條比門板還大的魚！"],["hailao","門板算什麼！老子在東海抓過比船還長的！少掌櫃，老子過去跟他們比一比！"],["player","人家聊得好好的，你別去搶話。"],["hailao","好吧，老子坐旁邊聽。等他們吹過頭了，老子再開口。"]],   // v159：村口第一次同行
        "dock": [["hailao","這些河船，也就老子的舢舨那麼大。船頭那幾個繩結倒是打得不錯，懂行的人綁的。"],["player","想你的船了？"],["hailao","誰想了！破浪號有大副顧著，老子放心得很。少掌櫃，走，去魚行看看有沒有好貨。"]],   // v159：碼頭第一次同行
        "1": [["hailao","哈哈哈！比碼頭卸貨那天還熱鬧！烤串給老子來二十串！"],["player","二十串，誰付錢？"],["hailao","先記在老子的工錢上！"]],
      },
      river: {
        "1": [["hailao","這麼淺的水，老子的船連底都放不下去！月亮倒是跟海上的同一個。"],["player","這條河開不了船，只能撈點魚蝦。"],["hailao","那就撈！老子撒網的手藝可沒丟！"]],
      },
      quarry: {
        "1": [["hailao","哈哈哈！這些石料不錯，拿來壓艙剛剛好！"],["player","我要拿回去蓋房子的。"],["hailao","蓋房子？哼。行吧，蓋房子也行。"]],
        "2": [["hailao","這木樑爛得跟泡了十年的船板一樣。"],["hailao","少掌櫃走中間，別碰柱子！"]],
        "3": [["hailao","地底下也有河！可惜沒有風，水流也沒有聲音。"],["hailao","不出聲的水，老子可信不過。"]],
        "4": [["hailao","哈哈哈！亮成這樣，夜裡行船都不用點燈了！敲一塊回去掛桅杆上！"],["player","敲得下來就是你的。"],["hailao","硬得很，敲不下來！算了，留它在這裡亮吧！"]],
        "5": [["hailao","這熱浪比南海沒風的正午還悶！"],["player","那種時候船上怎麼辦？"],["hailao","跳海啊！哼，這裡沒有海。算了，老子忍一忍。"]],
        "deep": [["hailao","岩漿一漲一落，跟潮水一個樣。"],["hailao","漲潮的時候不能站在低的地方，這裡也一樣！少掌櫃，上來這塊石頭！"]],
      },
      tomb: {
        "1": [["hailao","霧裡頭一塊一塊的碑，老子還當是退潮，礁石露出來了。"],["hailao","霧大，咱們慢慢走，別一頭撞到碑上去。"]],
        "2": [["hailao","這林子黑得跟船艙底一樣！老子寧可回海上碰大浪！"],["player","大浪不是更可怕？"],["hailao","浪打過來你看得到啊！這裡什麼都看不到。"]],
        "3": [["hailao","這些鬼火飄來飄去的，老子在海上也見過。"],["player","在船上碰到了怎麼辦？"],["hailao","照樣開你的船。你不理它，它自己就散了。"]],
        "4": [["hailao","這些墳上連一塊牌子都沒有。"],["hailao","人走了，總得有塊木牌寫上名字。"],["hailao","老子不說了，走。"]],
        "5": [["hailao","石人石馬排兩邊，這位將軍的排場比船隊出海還大！"],["player","羨慕啊？"],["hailao","誰羨慕了！老子船隊裡的人，個個都會動！"]],
        "6": [["hailao","哈哈哈！這麼多寶箱，夠買三艘大船了！"],["player","那是陪葬的，你敢拿？"],["hailao","……不敢。聽說棺材裡那位將軍還沒睡死。"]],
        "deep": [["hailao","船頭掛著燈，船家不見了。哪有人這樣丟下船的？"],["hailao","老子的船靠了岸，也一定留一個人守著。丟下船跑掉的，不配叫船家！"]],
      },
      fox: {
        "1": [["hailao","老子在海上不迷路，進了林子就不敢說了。"],["hailao","還好有這排石燈籠，跟港口的引路燈一樣！"]],
        "2": [["hailao","哈哈哈，這下好了，東南西北全是白的，比海上的霧還濃！"],["player","你不是會看風向嗎？"],["hailao","風向？哼。林子裡的風會拐彎，不算數！"]],
        "3": [["hailao","一團一團的藍火。夜裡海面上的水母，也是這麼亮的。"],["hailao","溪水這麼亮，老子都捨不得踩下去。"]],
        "4": [["hailao","這月亮大得嚇人，這種晚上漲的潮一定兇！"],["hailao","你們先過去。老子走路大聲，等一下踮著腳尖走。"]],
        "5": [["hailao","在懸崖上搭祭壇，跟咱們在船頭拜海神，一個道理。"],["hailao","老子每次出海都拜，拜完照樣翻過兩次船。"],["player","那你還拜？"],["hailao","不拜，老子怕翻第三次！"]],
        "deep": [["hailao","這種雪要是下在海上，帆一個時辰就壓垮了！"],["player","那怎麼辦？"],["hailao","全船的人都爬上去敲冰！手指凍得沒感覺了，還是得敲。"]],
      },
      mech: {
        "1": [["hailao","這些機關要是裝在船上，老子一個人就能開十艘！"],["player","那你先別踩那塊石板。"],["hailao","哪塊？……哈哈哈，這塊吧！已經陷下去了！"]],
        "2": [["hailao","這齒輪比老子的舵輪大上一百倍！"],["player","要幾個人才轉得動？"],["hailao","老子一個就夠了！好吧，再加一個大副。"]],
        "3": [["hailao","好傢伙！把暗河引進來推水車，這個偃師懂水！"],["hailao","老子服氣了。這麼懂水的人，心腸壞不到哪裡去。"]],
        "4": [["hailao","好傢伙，這滿牆的繩索滑車，比老子船上的還齊全！"],["hailao","可是飯碗還擺在桌邊，筷子也擱著。海上有時候漂來一條船，也是這樣，人一個都不見了。"],["hailao","老子最怕碰到這種船。"]],
        "deep": [["hailao","齒輪全朝這座圓台轉。"],["player","像不像船上掌舵的位置？"],["hailao","像。沒人坐的舵位，咱們可別隨便坐上去。"]],
      },
      sword: {
        "1": [["hailao","山頂上插著劍，海底下沉著船，都是回不了家的。"],["hailao","劍穗還在晃。桅杆上的破旗沒人收，也是這樣晃。"]],
        "2": [["hailao","這一整坑都是劍！這聲音跟風灌進空船艙一模一樣！"],["player","空船艙很可怕？"],["hailao","船艙空了，船上的人就都不在了。……走走走，不聽了。"]],
        "3": [["hailao","好冷的水！船上要是有這麼一池，抓回來的魚放三天都不會壞！"],["player","這是人家洗劍的地方。"],["hailao","老子知道！說說而已，又沒有真的要放！"]],
        "4": [["hailao","哈哈哈！這麼大一把劍，當船錨都夠了！"],["player","要不要去拔拔看？"],["hailao","拔？哼。聽說崖上有東西守著，老子不佔這個便宜。"]],
        "deep": [["hailao","風一吹就響，跟滿港的桅索一樣！"],["hailao","桅杆斷了也是這樣朝天戳著。那一年的風，老子到現在還記得。"]],
      },
      star: {
        "1": [["hailao","老子在海上全靠這幾顆星認方向。站這麼近一瞧，哪顆是哪顆啊？"],["player","認不出來，那回程怎麼辦？"],["hailao","哈哈哈！順著台階往下走就是了，還能走到天上去？"]],
        "2": [["hailao","流星砸出來的湖！水面比沒有風的海還平。"],["hailao","星星全掉在水裡。這種夜最適合下錨睡覺。"]],
        "3": [["hailao","腳下是銀河！這比走跳板帶勁多了！少掌櫃，腿別軟！"],["player","你自己的手也在抖。"],["hailao","放屁！那是風吹的！"]],
        "4": [["hailao","老子的船上也有一個渾天儀，只有巴掌大。"],["hailao","老子靠它認星認了三十年，原來它祖宗長這個樣子！"],["player","見到祖宗了，要不要拜一下？"],["hailao","當然要拜！咱們跑船的可不能忘本！"]],
        "deep": [["hailao","河到這裡就斷了，水直直往下掉！"],["player","海也有盡頭嗎？"],["hailao","老子跑了三十年的船，沒看過。要是有，大概就長這個樣子！"]],
      },
      hulao: {
        "1": [["hailao","陸上的仗早打完了，這些兵卻還站在這裡不走。咱們海上的人走了，至少還有浪送一程。"]],
        "2": [["hailao","烽火跟燈塔一樣，都是點給遠處的人看的。"],["hailao","燒了一千年。它要等的人，早就不會來了。"]],
        "3": [["hailao","這地形跟開進死港一樣！前面沒路，後面有人堵！"],["player","現在怎麼辦？"],["hailao","進都進來了，還能怎麼辦？穩著走，別亂轉！"]],
        "4": [["hailao","哈哈哈！隔這麼遠，老子的汗毛都站起來了！"],["player","怕了？"],["hailao","是高興！老子多少年沒看過這麼會打架的人了！"]],
        "deep": [["player","外面的兵怎麼到現在還不散？"],["hailao","沒人喊散啊！船沉了，當頭的不喊跳船，底下的人就一直站在甲板上。"],["hailao","當頭的不能不開口下令。這個道理老子懂。"]],
      },
      xia: {
        "1": [["hailao","這片海老子跑了大半輩子，從來沒找到過這座島。這回老子服了。"],["player","回去要跟老水手們說嗎？"],["hailao","說了也沒人信！不管，老子還是要說，說到他們信為止！"]],
        "2": [["hailao","這些樹的根到底紮在哪裡，老子看不懂！"],["player","摘一顆嚐嚐？"],["hailao","嚐！跑船的看到新鮮果子，沒有不吃的道理！"]],
        "3": [["hailao","哈哈哈！這瀑布比大浪拍船頭還響！"],["player","你說什麼？水聲太大，聽不到！"],["hailao","我說！石階很滑！走穩一點！哼，年紀輕輕，耳朵還沒有老子的好！"]],
        "4": [["player","這裡連一點風都沒有。"],["hailao","沒有風才要小心！"],["hailao","水太靜的地方，底下多半有大傢伙。"]],
        "deep": [["hailao","好大的殿！老子的船放進來，還能掉個頭！"],["player","船要怎麼運上來？"],["hailao","開上來啊！剛才那道瀑布，老子看行！"]],
      },
      guixu: {
        "1": [["hailao","跑船的都聽過這個地方，都說千萬別來。哼，老子今天偏要看一眼。"],["hailao","這麼多船，全沉在這兒了。"],["hailao","艙裡還點著燈。哪條船的弟兄啊，還沒等到人來接？"]],
        "2": [["hailao","水往上流？老子跑了三十年船，沒見過這種潮！"],["player","你的頭髮也往上飄了。"],["hailao","頭髮？哼。……還真的！"]],
        "3": [["hailao","這麼大的鯨，老子只聽老水手吹牛的時候講過。"],["hailao","骨頭一路排到燈塔底下。牠是自己游到這兒，才肯躺下的。"]],
        "4": [["hailao","亮著燈哪！有燈就有人在等船回來！"],["player","你以前也看過這種燈？"],["hailao","看過。大霧天，全船的人就盯著那一點，眼睛都不敢眨。今天老子得當面謝謝點燈的。"]],
        "deep": [["hailao","跑船的最怕這種死靜。"],["hailao","弟兄們說，海底下有海底下的規矩，不能大聲。……看什麼，老子這不就是小聲嗎！"]],
      },
      jing: {
        "1": [["hailao","鏡子裡有條船，老子認得。不說了，走。"],["player","好，我不問。走吧。"]],
        "2": [["player","裡面會不會也有一個你？"],["hailao","哈哈哈！那個老子，擦桌子都得倒著擦！……他那條船，不曉得還在不在。"]],
        "3": [["hailao","喂！台上的！有話就說清楚！"],["player","他聽不到的。"],["hailao","老子曉得！老子就是忍不住嘛。"]],
        "4": [["hailao","「如果」？放屁！"],["hailao","海上哪來的如果，舵打下去就是打下去了。"],["hailao","這事老子比誰都清楚。"]],
        "deep": [["hailao","白茫茫的，連條線都沒有。大霧鎖海都沒這麼乾淨。"],["player","在海上碰到這種事，怎麼辦？"],["hailao","敲鐘！沒鐘就扯開嗓子喊！喂——！老子在這裡！你也喊啊！"]],
      },
      yunque: {
        "1": [["hailao","這不就是天上的海嗎！可惜手邊沒帆，不然老子非在這片雲上開一趟不可！"],["player","真開上來了，往哪裡去？"],["hailao","管他的！先開了再說！……好啦，晚飯前還是得開回客棧。"]],
        "2": [["hailao","雷全打在柱子上！海上碰到這種雲，老子早喊收帆了！"],["player","樓裡有一盤棋，要看嗎？"],["hailao","看！……怎麼下到一半就跑了？哪個兔崽子，輸不起啊？"]],
        "3": [["hailao","船上也拿漏壺算更，壺乾了要挨罵的！老子年輕那會兒打瞌睡，忘了添水，刷了三天甲板！"]],
        "4": [["hailao","哈哈哈！到頂了！讓老子看看，是海大還是天大！"],["player","結果呢？"],["hailao","雲太厚，海看不見。算平手！"]],
      },
      jie: {
        "1": [["hailao","這個早晨的風向老子記得，一點不差。可老子翻遍腦袋就沒有這一天！"]],
        "2": [["hailao","那邊那個大嗓門，不是老子嗎！酒碗還滿著！"],["player","是你。你也給留在這裡了。"],["hailao","喂！那個老子！喝完就回家！別賴在人家店裡！"]],
        "3": [["hailao","好傢伙，比碼頭上的貨還多！書脊上怎麼連個字都沒有？"],["hailao","跟沒寫船名的水程簿一樣。誰的船啊，跑了這麼多趟？"]],
        "4": [["hailao","酒窖門開著。老子藏在第三排後頭那罈沒了！果然不是咱們家！"],["player","你在酒窖藏了酒？"],["hailao","走走走！這地方不能待！"]],
        "5": [["hailao","少掌櫃，老子跑船就認一件事，潮水不等人！"],["hailao","潮要退了，再不出港就晚了。你說往哪走，老子海老大就往哪走！"]],
      },
    },
    zhongwan: {
      market: {
        "gate": [["zhongwan","少掌櫃，剛剛敲梆子走過去的那個人，也是更夫嗎？敲得好大聲。"],["player","那是村裡打更的老何。敲小聲了，誰還記得關門窗、熄燈火？"],["zhongwan","我在天闕都敲得很輕，怕吵醒仙人。人間的更，要讓人聽見。……我記住了。"]],   // v159：村口第一次同行
        "dock": [["zhongwan","少掌櫃，這裡的味道好重。"],["player","魚腥味，碼頭都這樣。"],["zhongwan","天闕上只有雲，雲沒有味道。少掌櫃，我有一點喜歡這個魚腥味。"]],   // v159：碼頭第一次同行
        "1": [["zhongwan","好多燈。少掌櫃，那個攤子上紅紅的，一串一串的，是什麼？"],["player","糖葫蘆，甜的。我買一串給妳。"],["zhongwan","糖葫蘆。……我記住了。"]],
      },
      river: {
        "1": [["zhongwan","少掌櫃，月亮掉在水裡，碎掉了。"],["player","等一下，水過去了就合起來。"],["zhongwan","合起來了。我第一次看到水裡的月亮。"]],
      },
      quarry: {
        "1": [["zhongwan","這麼多石頭，沒有人來拿嗎？"],["player","石場荒廢很多年了，現在歸我們撿。"],["zhongwan","沒有人要的，叫荒廢。"]],
        "2": [["zhongwan","少掌櫃，我走一步，響兩聲。前面一聲，後面一聲。"],["player","是回音，坑道裡都這樣。後面沒有人。"],["zhongwan","我以前一個人巡夜，只有一聲。……我可以走你旁邊嗎？"]],
        "3": [["zhongwan","蘑菇也會亮。天闕的夜裡，只有星星會。"]],
        "4": [["zhongwan","少掌櫃，水晶摸起來是冷的。"],["player","妳以為是熱的？"],["zhongwan","嗯。我點過的燈都是熱的。"]],
        "5": [["zhongwan","好熱。下面那條紅的河在動。"],["zhongwan","天闕上冷，巡夜要一直搓手。今天不用搓。"]],
        "deep": [["zhongwan","天闕的夜裡也很靜，只有我那口小鐘會響。那是大家都睡著了。"],["zhongwan","……這裡不一樣。這裡有誰還醒著。"]],
      },
      tomb: {
        "1": [["zhongwan","少掌櫃，這裡的石頭為什麼都是歪的？"],["player","土鬆了。立久了哪有不歪的。"],["zhongwan","……那我走路再輕一點。"]],
        "2": [["zhongwan","樹後面有東西在看我們。"],["zhongwan","我在雲階上也常常往下看人間的燈。被人家看，原來脖子會涼。"]],
        "3": [["zhongwan","墓排得好整齊。少掌櫃，上面飄的那些火，不燙嗎？"],["player","那是鬼火。手收回來，別摸。"],["zhongwan","嗯。不摸。"]],
        "4": [["zhongwan","這裡的月亮是紅的，土堆也染紅了。"],["zhongwan","沒有名字的人，走的時候，有人跟他們說再見嗎？"]],
        "5": [["zhongwan","石頭人、石頭馬都站得好直。少掌櫃，他們站了多久？"],["player","這陵蓋了不知多少年了，少說也站了幾百年。"],["zhongwan","幾百年。我知道那有多長。"]],
        "6": [["zhongwan","火是綠的。箱子好多，不是給活人拿的。"],["zhongwan","少掌櫃，那口棺材裡面，有聲音。"]],
        "deep": [["zhongwan","雲階上的燈沒有人點。這一盞有人添油。"],["player","妳看得出來？"],["zhongwan","油是滿的，剛添的。少掌櫃，那個人是不是還在附近？"]],
      },
      fox: {
        "1": [["zhongwan","燈籠自己亮了。亮完一盞，再亮一盞。"],["zhongwan","它們要我們跟著走，往裡面。"]],
        "2": [["zhongwan","天闕的雲也這樣白，什麼都看不見。雲階只有一條，走不錯。這裡……我分不出來。"],["player","袖子給妳，抓著。別走散了。"],["zhongwan","……抓住了。"]],
        "3": [["zhongwan","藍色的火飄在水上。水裡面也有。水裡也會著火嗎？"],["zhongwan","是倒影。我蹲下來，看懂了。"]],
        "4": [["zhongwan","月亮好大。每一隻石頭小狐狸，前面都有花。"],["zhongwan","有花就是有人還記得牠們。真好。"]],
        "5": [["zhongwan","這棵樹掛了這麼多願望，晚上會不會很重？"],["player","妳也掛一個？"],["zhongwan","我不知道要求什麼。……明天的更不要敲錯，這樣算不算？"]],
        "deep": [["zhongwan","我走雲階也不留腳印，那是腳步放得輕。這裡是雪蓋掉的。"]],
      },
      mech: {
        "1": [["zhongwan","少掌櫃，牆裡面喀啦喀啦的。"],["player","齒輪。轉一圈，響一聲。"],["zhongwan","……我以前也是這樣。走完一圈，敲一聲。"]],
        "2": [["zhongwan","大齒輪帶著整座殿在轉。"],["zhongwan","漏壺的水會滴完。它不會，它不停。"]],
        "3": [["zhongwan","原來是水在推。"],["zhongwan","少掌櫃，水要是停了，全部都會停嗎？"]],
        "4": [["zhongwan","少掌櫃，這裡還留著一盞燈。做東西的人怕黑嗎？"],["player","說不定是怕回來的時候，看不到路。"],["zhongwan","嗯。我出去巡夜，房裡也留一盞。"]],
        "deep": [["zhongwan","這裡好亮。一個人都沒有。"],["zhongwan","天闕的夜裡也是這樣，燈座一個一個都在，沒有人跟我說話。"]],
      },
      sword: {
        "1": [["zhongwan","劍都鏽了。上面的穗子還在搖。"],["player","山上風大。"],["zhongwan","是風呀。我以為它們在跟人揮手。"]],
        "2": [["zhongwan","坑裡面有聲音，很細，很細。是鐘嗎？很小的鐘。"],["zhongwan","聽錯了。是劍在響。"]],
        "3": [["zhongwan","水底都是斷劍。少掌櫃，劍要埋了，為什麼還要先洗？"],["player","讓它乾乾淨淨地走吧。"],["zhongwan","乾乾淨淨地走。嗯。"]],
        "4": [["zhongwan","下面全是雲。"],["zhongwan","天闕的下面也全是雲。"]],
        "deep": [["zhongwan","少掌櫃，好吵。你叫我，我會聽不到。"],["player","那妳拉著我的袖子。我扯一下就是叫妳。"],["zhongwan","……好。"]],
      },
      star: {
        "1": [["zhongwan","這種台階我很熟。天闕的也是白的，也這麼長。"]],
        "2": [["zhongwan","少掌櫃，湖裡的星星可以撈嗎？"],["player","我試過，撈起來只有水。"],["zhongwan","……只有水。那，不撈了。"]],
        "3": [["zhongwan","天闕的路上也沒有欄杆。"],["player","那妳晚上一個人走，不怕掉下去？"],["zhongwan","走十步，摸一下牆上的燈座。這裡沒有燈座。……我摸你的袖子，可以嗎？"]],
        "4": [["zhongwan","大圓球在轉。它在報時辰嗎？"],["player","那是渾天儀，看星星用的。"],["zhongwan","渾天儀。不出聲，不算報更。"]],
        "deep": [["zhongwan","河到這裡就斷了。星星一顆一顆掉下去，沒有聲音。"],["zhongwan","石頭上有爪痕。雷閣的柱子上也有，雷閣舊主磨爪子磨的。"]],
      },
      hulao: {
        "1": [["zhongwan","少掌櫃，這裡的月亮是紅的。"],["player","妳在天闕看過紅的月亮嗎？"],["zhongwan","看過一次。……那天晚上雷打了很久。"]],
        "2": [["zhongwan","少掌櫃，火旁邊有個凳子，很小。"],["player","守火的人坐的吧。"],["zhongwan","嗯。凳子腳磨短了一截。"]],
        "3": [["zhongwan","少掌櫃，牆上的弩，弦還張著。"],["player","別站正中間。"],["zhongwan","嗯。我靠牆邊走。"]],
        "4": [["zhongwan","樓上沒有點燈。他就著月亮練。"],["player","他看得清楚嗎？"],["zhongwan","走熟了，不用看。……我以前也不用看。"]],
        "deep": [["zhongwan","少掌櫃，外面的兵都沒有睡。"],["player","大概是不敢睡。"],["zhongwan","那我去報個時辰。報了就有人來換班，他們就能睡一下。"]],
      },
      xia: {
        "1": [["zhongwan","半夜了。這裡還是亮的。"],["zhongwan","天不會黑。那島上的人，怎麼知道明天到了？"]],
        "2": [["zhongwan","少掌櫃，這個可以吃嗎？"],["player","先摘一顆帶著。能不能吃，回去再說。"],["zhongwan","回去再說。……我記住了。"]],
        "3": [["zhongwan","石階上都是水，好滑。"],["player","妳走路不是沒聲音的嗎？"],["zhongwan","沒有聲音也會滑倒。你的手借我一下。"]],
        "4": [["zhongwan","池子裡的水動了一下。剛才沒有風。"]],
        "deep": [["zhongwan","好大的殿。門沒有關。"],["player","要是妳巡夜，會進來看看嗎？"],["zhongwan","在門口看。以前的規矩，更夫不可以進殿。今天可以進來嗎？"]],
      },
      guixu: {
        "1": [["zhongwan","那艘船的艙裡，還亮著燈。"],["player","想去看看？"],["zhongwan","燈亮著。還有人在等嗎？"]],
        "2": [["zhongwan","少掌櫃，那座宮殿門口也有燈座。倒過來的。"],["player","別一直仰著頭，會暈。"],["zhongwan","……我已經暈了。"]],
        "3": [["zhongwan","風鑽過骨頭的縫，嗚嗚的。"],["player","怕嗎？"],["zhongwan","不會。……牠在說「還沒到、還沒到」。我們再走一下吧。"]],
        "4": [["zhongwan","有人在這裡守燈。跟我一樣，晚上當差的。"],["player","見了面妳們說什麼？"],["zhongwan","「今晚沒事。」這樣就可以了。"]],
        "deep": [["zhongwan","沒有更鼓，沒有漏壺。待久了會忘記是什麼時辰。"],["zhongwan","比天闕的夜還黑。少掌櫃，我走幾步就報一聲，你就知道我在哪裡。平安。……平安。"]],
      },
      jing: {
        "1": [["zhongwan","鏡子裡好多我。少掌櫃，哪一個是現在的？"],["player","抓著我袖子的這一個。"]],
        "2": [["zhongwan","中間那間是我們的客棧。門口掛著鈴，沒有人出來招呼。"],["player","要不要去敲敲看？"],["zhongwan","不要。……我們家的門，不用敲就會開。"]],
        "3": [["zhongwan","台上的人演完，又從頭來。每次都在同一個地方轉身。"],["player","妳看得好仔細。"],["zhongwan","我以前也是。同一條路，同一個地方轉身。……從旁邊看是這個樣子。"]],
        "4": [["zhongwan","「那時候」是過去的晚上。報過的更不會再報第二次。"],["player","那現在報哪一個？"],["zhongwan","現在這一個。亥時，天冷，把衣服穿好。"]],
        "deep": [["zhongwan","這裡沒有牆，也沒有台階，我不知道要怎麼巡。"],["player","那就繞著我走一圈。"],["zhongwan","……好。一圈。平安。"]],
      },
      yunque: {
        "1": [["zhongwan","這裡我認得。每一夜，從第一級走到最後一級。"],["player","這些燈都沒點。平常歸誰點？"],["zhongwan","沒有看過人來點。我都摸黑走。走完了再把台階掃一遍。踩到灰會有聲音。"],["zhongwan","……第一次有人跟我一起走。"]],
        "2": [["zhongwan","柱子上的閃電不打人，不要怕。以前雷閣舊主睡這裡，我巡夜都繞外面。"],["zhongwan","桌上那盤棋，我從窗外看了很多年。一顆都沒有動過。"]],
        "3": [["zhongwan","還在滴的那幾個，以前是我添水的，每一晚。"],["zhongwan","少掌櫃，等我一下。我把水添滿，不會很久。"],["player","我幫妳提水。"]],
        "4": [["zhongwan","這裡是望更樓，天闕最高的地方。樓頂有個木架，我巡完夜，鐘就掛那裡。"],["zhongwan","報完五更把鐘掛上去，我就回去睡了。天亮以後的事不歸更夫管。"],["player","這麼高，那妳看過日出嗎？"],["zhongwan","沒有。天亮的時候我睡了。下一次我晚一點睡，看看日出。"]],
      },
      jie: {
        "1": [["zhongwan","牆上一片一片的，都是過去的日子。我只認得晚上的那幾片。"],["player","早上的呢？"],["zhongwan","早上我都在睡覺。……原來大家的早上，是這個樣子。"]],
        "2": [["zhongwan","他們在等誰說一聲散席嗎？"],["player","妳要不要報一聲更？"],["zhongwan","三更了——。……沒有人抬頭。"]],
        "3": [["zhongwan","少掌櫃，窗外面不是天。……外面沒有人報更。"]],
        "4": [["zhongwan","門口沒有掛鈴。"],["zhongwan","沒有人要回來，才不掛的。我不喜歡這裡。"],["player","我也不喜歡。回去我就把灶火生起來。"]],
        "5": [["zhongwan","漏壺滴完了，我會再添。這個沙漏我不想添。我想看它流完，明天是什麼樣子。"],["player","好，一起看它流完。"]],
      },
    },
    guqu: {
      market: {
        "gate": [["guqu","打更的梆子敲三下，停一下。一路過來都沒變過。"],["guqu","這個拍子很老了，怕是比我在天上彈的那首還老。"],["player","人間打更打了好幾百年，就這麼敲。"],["guqu","……難怪這麼穩。"]],   // v159：村口第一次同行
        "dock": [["guqu","少掌櫃，請聽。卸米的挑夫在喊號子，一個起頭，其他人應。"],["guqu","喊一聲，走一步。一船米就這麼踩著拍子上了岸。"],["player","要記下來嗎？"],["guqu","要。他們卸完這一船就收工，我得快一點。"]],   // v159：碼頭第一次同行
        "1": [["guqu","敲鑼的、叫賣的、下油鍋的，沒有兩攤的拍子是一樣的。"],["guqu","三百年只聽一首曲子，我都忘了，這麼多聲音擠在一起，也可以不吵。"],["player","喊成這樣，你管這個叫不吵？"],["guqu","應該叫熱鬧。這個詞我好久沒用了。"]],
      },
      river: {
        "1": [["guqu","這條溪的拍子很穩，不趕也不拖。"],["guqu","少掌櫃，請先別說話。我記一下。"]],
      },
      quarry: {
        "1": [["guqu","這些石頭敲起來一塊一個音。你聽這一塊，偏高。"],["player","你是來撿石料的，還是來調音的？"],["guqu","都是。偏高的這一塊，我想帶回客棧。"]],
        "2": [["guqu","鐵軌上的礦車一推就響，音很低。"],["guqu","三百年來，我沒聽過這麼舊的聲音。"]],
        "3": [["guqu","這條河流得沒有聲音。流著卻不出聲，我有點不習慣。"]],
        "4": [["guqu","水晶一碰就響，很乾淨。最細的那根弦就是這個音。"],["player","輕點敲，碎了可惜。"],["guqu","只用指甲碰，碎不了的，請放心。"]],
        "5": [["guqu","熱浪一陣一陣湧上來，是很慢的鼓點。"],["guqu","底下還有一個更重的，不是岩漿。"]],
        "deep": [["guqu","這火忽快忽慢，很難合。"],["player","你不用連這個都合。"],["guqu","習慣了。聽見聲音手指就自己動。"]],
      },
      tomb: {
        "1": [["guqu","霧太濃，聲音傳不出去。我撥一下弦，三步以外就沒了。"]],
        "2": [["guqu","少掌櫃，請聽。有風，樹葉卻一片都沒響。"],["player","那剛才沙沙響的是什麼？"],["guqu","我也想知道。我們走快一點吧。"]],
        "3": [["guqu","這些鬼火飄得很整齊。是誰在替它們打拍子？"]],
        "4": [["guqu","烏鴉叫得沒有拍子，想到了才叫一聲。"],["guqu","埋在這裡的人，怕是沒聽過誰為他們彈曲子。回去以後，我想補一首。"],["player","彈大聲一點，說不定他們聽得到。"]],
        "5": [["guqu","這條墓道很長。一步踩下去，走出好幾步了，回音才到。"],["guqu","少掌櫃，可以請你再走幾步嗎？我數一數回音慢幾拍。"],["player","行，你數，我走。"]],
        "6": [["guqu","火盆燒著，沒有聲音。這麼大一座墳堂，會響的只有那口棺材。"]],
        "deep": [["guqu","水停了，船也停了。"],["guqu","曲子停下來，台下的人會等下一個音。這裡停了這麼久，是誰還在等？"]],
      },
      fox: {
        "1": [["guqu","燈籠一盞接一盞地亮，一拍一盞，沒有搶拍。"]],
        "2": [["guqu","風一吹，霧裡的竹子互相敲。每一聲都一樣。"],["guqu","我平常靠聲音認路。在這片竹林裡，不管用了。"],["player","那就跟緊我，我靠運氣認路。"]],
        "3": [["guqu","狐火飄過來的時候，耳朵邊會有一口氣，很輕。"],["guqu","原來火也可以這麼安靜。"]],
        "4": [["guqu","這麼大的月亮，我在天上也沒見過。"],["guqu","天上一直是黃昏，月亮不出來。"]],
        "5": [["guqu","風吹過紅繩，燈籠互相碰，滿樹都是小聲說話的聲音。"],["guqu","神木後面還有一個聲音，那個不是風。"]],
        "deep": [["guqu","雪落下來沒有聲音。我們踩上去也沒有。"],["guqu","少掌櫃，請你說句話，什麼都好。"],["player","……這樣可以嗎？"],["guqu","可以，謝謝。我剛才以為耳朵壞了。"]],
      },
      mech: {
        "1": [["guqu","喀、喀、喀。每一塊石板陷下去，都是同一個音。"],["guqu","少掌櫃，請照這個速度走，很好聽。"],["player","我是怕踩到機關！"]],
        "2": [["guqu","整座大殿只有一個拍子，三百年沒有亂過。"],["guqu","我在天上也是這樣彈的。那很累。"]],
        "3": [["guqu","整座地宮的拍子，原來是這架水車起的頭。"],["guqu","水不停，後面的齒輪就一個都不能出錯。"]],
        "4": [["guqu","這裡的齒輪有高有低，是在哼一首歌。"],["guqu","第七個音一直沒出來。就差那個還沒裝上去的零件吧。"]],
        "deep": [["guqu","齒輪都對著這座圓台轉。樂師等領頭的人入座，也是這樣。"],["guqu","我不想坐這個位子。"]],
      },
      sword: {
        "1": [["guqu","風吹過劍穗，沙沙的，很小聲。"],["guqu","每把劍鏽得不一樣，響得也不一樣。"]],
        "2": [["guqu","坑底有劍在響，音很準。沒有人接它的下一句。"]],
        "3": [["guqu","這池水很冷，連水聲都是硬的。"],["guqu","斷劍都沉在池底。少掌櫃，斷了的東西，就該放在這種地方嗎？"],["player","你是在想琵琶上斷掉的那根弦吧。"],["guqu","……嗯，是有一點。"]],
        "4": [["guqu","雲在腳下。風吹到崖邊，轉一圈才肯走。"],["guqu","那把大劍被風吹得嗡嗡響，一直是同一個音。"]],
        "deep": [["guqu","這裡的劍響起來各響各的，合在一起倒不難聽。"]],
      },
      star: {
        "1": [["guqu","天上的路也是拿星光點燈的。"],["player","想回去了？"],["guqu","不想。那條路很亮，沒有人走。"]],
        "2": [["guqu","湖面很平，丟一顆石子，聲音能走很遠。"],["guqu","少掌櫃，可以請你丟一顆嗎？"],["player","丟了。怎麼樣？"],["guqu","很好聽。可以請你再丟一顆嗎？"]],
        "3": [["guqu","第一次離它這麼近。原來流得這麼慢，也不出聲。"],["player","在天上沒靠近看過？"],["guqu","他們說，樂師不可以離開瑤闕。"]],
        "4": [["guqu","渾天儀轉一圈會響一聲，很低。"],["player","我怎麼沒聽到？"],["guqu","請你把手貼在石頭上。……對，就是現在。"]],
        "deep": [["guqu","星光掉下去沒有回音。"],["player","沒有回音又怎麼樣？"],["guqu","那就不知道有多深。少掌櫃，請不要站在那塊石頭上。"]],
      },
      hulao: {
        "1": [["guqu","風裡有鼓聲，很遠。一千多年前才那樣打鼓。"]],
        "2": [["guqu","烽火很響。底下還有號角，吹來吹去就那一句。"],["player","哪來的號角？我只聽到火在燒。"],["guqu","……可能只有樂師聽得到。請不要在意。"]],
        "3": [["guqu","在這裡彈錯一個音，四面牆會各彈回來一次。"]],
        "4": [["guqu","樓上那個人舞戟，拍子很穩，一步都沒踩錯。"],["guqu","只是舞完又從頭來，總走不到下一段。這個我懂。"]],
        "deep": [["guqu","帳子外面有人在吹笛子。吹得不好，老是停。"],["player","哪裡的曲子？"],["guqu","不知道。應該是他家鄉的。後面那一段他忘了。"]],
      },
      xia: {
        "1": [["guqu","這片晚霞，我在天上天天看，沒從底下看過。"],["player","有什麼不一樣？"],["guqu","底下有人會說「哇」。天上沒有。"]],
        "2": [["guqu","這裡的桃花不謝。天上也是，什麼都不會結束。"],["player","不謝還不好？"],["guqu","……連看三百年，就不一定了。"]],
        "3": [["guqu","瀑布太響，我得大聲一點說話。"],["guqu","以前練新指法，我就來這裡。彈錯了也沒有人聽見。"]],
        "4": [["guqu","瑤池的水很靜。仙芝的光跟著水紋在動。"],["player","牠是不是也在聽你說話？"],["guqu","以前我在這裡彈琴，牠會浮上來聽。不知道還記不記得。"]],
        "deep": [["guqu","我以前就在這裡彈琴。屋頂那個圓口底下，是我的位子。"],["guqu","三百年，每天都坐在這裡。今天才看見這座殿這麼空。"],["player","要不要坐回去彈一曲？"],["guqu","不用了。我比較想回客棧，彈給大家聽。"]],
      },
      guixu: {
        "1": [["guqu","船板被水擠得吱吱響，每一艘船的音高都不一樣。"],["guqu","有一間船艙亮著燈，裡面沒有聲音。"]],
        "2": [["guqu","這裡的聲音，也是往上跑的。"],["guqu","我撥了一下弦，聲音從頭頂回來。少掌櫃，請聽。"],["player","還真是從上面來的。我頭有點暈。"]],
        "3": [["guqu","風穿過骨頭，是簫的聲音。很大的簫。"],["guqu","這隻鯨活著的時候，聲音一定好聽。"],["player","都剩骨頭了，你怎麼知道？"],["guqu","看骨架就知道。肚子裡這麼空，聲音一定沉。"]],
        "4": [["guqu","漩渦裡有一個拍子，很慢，是活的。……少掌櫃，牠停了一拍。牠聽到我們了。"]],
        "deep": [["guqu","一點聲音都沒有的地方，我是第一次來。"],["guqu","這裡唱得出聲音嗎？……我不想試。我怕有人跟著唱。"]],
      },
      jing: {
        "1": [["guqu","鏡子裡的我，個個抱著琵琶，沒有一個在彈。"],["player","怎麼不彈？"],["guqu","大概在等人叫他們彈。我以前也是。"]],
        "2": [["guqu","沒有炒菜聲，也沒有人吵架，不像我們那一間。"],["player","原來你是靠吵架認客棧的？"],["guqu","……還有摔碗。"]],
        "3": [["guqu","……沒說出口的話，跟沒彈出來的音一樣。我不太想看了。"]],
        "4": [["guqu","鏡子裂開的那一聲，跟琵琶斷弦一模一樣。"],["guqu","少掌櫃，請讓我站遠一點。"],["player","站我後面。"]],
        "deep": [["guqu","什麼都沒有。連回音也沒有。"],["guqu","我哼一句試試。還好，曲子都還記得。"]],
      },
      yunque: {
        "1": [["guqu","每一級台階踩上去，音都不一樣。一千級走完，是很長的一首。"],["guqu","少掌櫃，這一首我好像走過。"]],
        "2": [["guqu","這裡的雷沒有拍子，說響就響。"],["player","怕打雷？"],["guqu","不怕，是不喜歡。每次快彈完了它就響。"]],
        "3": [["guqu","這幾只壺滴得有快有慢，合起來不亂。"],["guqu","這是我聽過最有耐心的合奏。"],["player","聽久了會想睡。"],["guqu","……我也有一點。"]],
        "4": [["guqu","樓頂有個掛小鐘的木架。不知道那口鐘，是什麼音。"],["guqu","應該很輕吧。夜裡敲的，總不好把人吵醒。"]],
      },
      jie: {
        "1": [["guqu","你聽，回音都疊在一起。同一首曲子，彈了很多遍，沒有一遍彈完。"],["player","一遍都沒有？"],["guqu","沒有。都停在差不多的地方。"]],
        "2": [["guqu","這麼多人坐在一起，沒有碗筷聲。"],["player","安靜點不好嗎？"],["guqu","曲子一直不收尾，坐著的人會很累。"]],
        "3": [["guqu","這些書翻的時候沒有聲音。"],["guqu","少掌櫃，窗外那個不是天。請別靠太近。"],["player","我本來就沒打算靠近。"]],
        "4": [["guqu","沒有鍋鏟聲。也沒有人喊上菜。"],["guqu","這裡看起來跟雲來客棧一模一樣，可是客棧是有聲音的。"],["player","回去讓你聽個夠。"]],
        "5": [["guqu","砂往下流，聲音很細。我得屏著氣才聽得到。"],["guqu","曲子彈到最後一句，也是這麼輕。我想聽聽看，下一首是什麼。"]],
      },
    },
    hongxiao: {
      market: {
        "gate": [["hongxiao","你看榕樹下那位阿婆，坐著聊天，腳尖還在打拍子。"],["hongxiao","哼，年輕的時候肯定跳過舞。"],["player","這也看得出來？"],["hongxiao","看腳啊。坐著腳尖還踮著，那是跳過舞的人才有的毛病。"]],   // v159：村口第一次同行
        "dock": [["hongxiao","以前戲班走水路，就睡在戲船艙裡，一晃一整夜。"],["hongxiao","我在船頭練轉圈，船家拿竹篙敲著船板罵。"],["player","罵妳什麼？"],["hongxiao","船會晃啊，不然呢？我在船頭轉了那麼多圈，一次都沒掉下去過。"]],   // v159：碼頭第一次同行
        "1": [["hongxiao","夜市我熟。戲班以前就在這種地方搭台，鑼一敲，人就圍過來了。"],["hongxiao","看我做什麼？我是在聞烤串。來都來了，你請。"],["player","行，兩串，一人一串。"]],
      },
      river: {
        "1": [["hongxiao","戲班散的那天，我在這樣的河邊跳了一整夜。今天不跳了，陪你走一走。"],["hongxiao","我不會撈魚，別指望我。……網子拿來，就試一次。"]],
      },
      quarry: {
        "1": [["hongxiao","滿地碎石頭，我這雙鞋要磨壞了。你走慢一點！"],["player","要不要我背妳？"],["hongxiao","想得美。……扶我一下就好。"]],
        "2": [["hongxiao","你看，茶碗、草帽都沒帶，鞋子還掉了一隻。"],["hongxiao","說走就走，跟戲班散夥那時候一樣。"]],
        "3": [["hongxiao","又濕又冷，袖子都黏手上了。"],["hongxiao","這蘑菇的藍光倒還行。照在臉上，省得上妝了。"]],
        "4": [["hongxiao","亮成這樣。我站過的戲台，沒一個比得上。"],["hongxiao","哼，看我幹什麼，看水晶。"],["player","水晶又不會轉圈。"],["hongxiao","多事。"]],
        "5": [["hongxiao","這什麼鬼地方，熱得我妝都要花了。"],["hongxiao","看什麼看，花了也比你好看。走快點啦。"]],
        "deep": [["hongxiao","又紅又亮，偏偏一個看戲的都沒有。"],["hongxiao","可惜了，穿紅的站在這裡最好看。別推我，我又沒說要跳。"]],
      },
      tomb: {
        "1": [["hongxiao","靜成這樣，連個拍手的都沒有。……誰怕了？我是不習慣。"],["player","那妳抓我的手做什麼？"],["hongxiao","你的手暖啊。怎麼，借一下要錢？"]],
        "2": [["hongxiao","樹後面有東西在看我們。喂，看什麼看？沒看過跳舞的？"],["hongxiao","哼，姑奶奶給人盯慣了。走。"]],
        "3": [["hongxiao","鬼火飄來飄去的，跟戲台邊的燈一個樣。"],["hongxiao","就是底下這些，一個都不會鼓掌。"]],
        "4": [["hongxiao","月亮紅成這樣，烏鴉還叫個不停。"],["hongxiao","連塊碑都沒有。我娘墳前好歹還有塊木牌。"],["hongxiao","走吧，別待太久。"]],
        "5": [["hongxiao","石人石馬排兩邊，等開場的龍套似的。"],["hongxiao","站得太直，一點身段都沒有。"]],
        "6": [["hongxiao","這麼多寶箱，就陪一口棺材。"],["hongxiao","班主要是在，死人的錢他也敢捲。……棺材裡有動靜，你小心點。"],["player","妳對班主的怨氣，比這墓裡的還重。"]],
        "deep": [["hongxiao","這船頭掛燈的樣子，跟我們以前的戲船一模一樣。"],["hongxiao","……戲船開走了，岸上那個還站著看。姑奶奶不喜歡這裡，走了走了。"]],
      },
      fox: {
        "1": [["hongxiao","這霧會跟著人轉。你看，我往左，它就往左。可惜沒帶鼓。"],["player","哪來的鼓點？"],["hongxiao","你拍手不就有了？算了算了，狐狸都在看，回去再說。"]],
        "2": [["hongxiao","這霧跟著我轉，轉兩圈就分不出東西南北了。"],["hongxiao","我平常轉三十圈都不暈的。喂，你拉著我走。"],["player","原來妳也會暈。"],["hongxiao","就你話多。拉好。"]],
        "3": [["hongxiao","藍色的火就這樣飄在水面上。……還滿好看的。"],["hongxiao","哼，好看歸好看，誰說要多待了。"],["player","那再看一下。"],["hongxiao","……就一下。看完就走。"]],
        "4": [["hongxiao","這裡的月亮大得嚇人，人往底下一站，影子就上了戲台。"],["hongxiao","底下的看倌都睡了。走小聲一點。"]],
        "5": [["hongxiao","滿樹紅繩，都是來求願的人掛的。"],["hongxiao","我不求這個。姑奶奶的戲台，自己跳出來。"],["player","那妳盯著那條空繩子看什麼？"],["hongxiao","看它的紅染得正不正。"]],
        "deep": [["hongxiao","冷死了！不跳兩下腳都要凍僵了。"],["player","那妳跳，我打拍子。"],["hongxiao","手都凍紅了還打什麼拍子！縮進袖子裡啦！"]],
      },
      mech: {
        "1": [["hongxiao","這些齒輪比戲班的鼓手還準，就是沒人味。"],["player","妳不是最愛踩拍子嗎？"],["hongxiao","踩拍子歸踩拍子。每步都一模一樣，那叫走路。"]],
        "2": [["hongxiao","整座大殿都在轉。跳了這麼多年，沒站過會自己轉的台子。"],["player","在上面跳會更好看嗎？"],["hongxiao","更容易摔。不過摔得漂亮，也有人鼓掌。"]],
        "3": [["hongxiao","往後站，這水車轉一圈就潑一次水。"],["player","妳的鞋……"],["hongxiao","濕了。……哼，我不跟它計較。"]],
        "4": [["hongxiao","桌上那個機關人才做一半，手都沒裝上去。"],["hongxiao","做到一半人就不管了。這種事我看多了。"],["player","爐火還燒著，說不定人只是走開一下。"],["hongxiao","班主當初也說，走開一下。"]],
        "deep": [["hongxiao","平常看到空台子我就腳癢。這一座不想上去，總覺得哪裡不對。"]],
      },
      sword: {
        "1": [["hongxiao","這麼多劍插在地上，沒有一把是拿來跳舞的。白生得這麼好看。"],["hongxiao","你看，那條紅穗子打的是同心結。哪個姑娘替他打的吧。"]],
        "2": [["hongxiao","一整坑的劍，底下還有聲音。"],["hongxiao","散了場，還有人坐在台下哼曲子，就是這種聲音。聽得我手臂發毛。"]],
        "3": [["hongxiao","這水冷得刺骨，別叫我碰。"],["player","那我擋在這邊，水濺不到妳的鞋。"],["hongxiao","……你怎麼知道我怕弄濕鞋？"]],
        "4": [["player","風大，抓著我。"],["hongxiao","……就抓一下。"],["player","這一下有點久了吧。"],["hongxiao","風又還沒停。"]],
        "deep": [["hongxiao","以前戲班有支舞要踩刀山，刀是木頭的。這裡的是真的，你別學我轉圈。"]],
      },
      star: {
        "1": [["hongxiao","這座台子比哪個戲台都高。在這裡跳，底下坐誰啊？"],["player","台階這麼長，爬上去還有力氣跳？"],["hongxiao","兩回事。爬台階用腿，跳舞用這裡。……亂看什麼，我說心！"]],
        "2": [["hongxiao","看什麼？我借水面照一下。……妝沒花吧？"],["player","沒花。妳這樣很好看。"],["hongxiao","……哼。算你會說話。"]],
        "3": [["hongxiao","腳下就是銀河，連個欄杆都沒有。"],["hongxiao","我才不怕高。……你走外側。"]],
        "4": [["hongxiao","這才叫戲台啊。又圓又大，抬頭全是星星。"],["hongxiao","我娘一輩子沒站過像樣的戲台。……這一座，真想讓她看一眼。"],["hongxiao","大圓球旁邊有東西。跳舞的事等一下再說。"]],
        "deep": [["hongxiao","星光一直往下掉，跟散場的時候樓上撒花瓣似的。"],["player","那不是很漂亮嗎？"],["hongxiao","漂亮啊。撒完就沒有下一場了。"]],
      },
      hulao: {
        "1": [["hongxiao","班主說過，唱戲唱到虎牢關，台下坐的不一定是活人。……你別回頭。"],["player","那妳唱一段給他們聽？"],["hongxiao","我是跳舞的，唱什麼唱！等打完了，我跳一小段。就一小段。"]],
        "2": [["hongxiao","熱死了，我的妝都要花了。"],["player","沒花，還是好看。"],["hongxiao","你騙人都不眨眼的耶。"]],
        "3": [["player","妳怎麼一直低著頭？"],["hongxiao","看地板啊。踏一步，四邊都有回聲，拍子會算錯。"],["hongxiao","……你先走。我踩你的拍子。"]],
        "4": [["hongxiao","樓上有個人在舞戟。身段真好，一步都沒亂。"],["hongxiao","可惜沒人看。我也一個人跳給月亮看過。"],["player","現在有兩個人在看了。"]],
        "deep": [["hongxiao","餓著肚子還得打仗。散夥前的戲班就是這樣，沒飯吃照樣上台。"]],
      },
      xia: {
        "1": [["hongxiao","這晚霞一整夜都不散？那在這裡演戲，連燈油都省了。"],["hongxiao","等一下，鞋子進沙了。肩膀借我扶著。"]],
        "2": [["hongxiao","花瓣落個不停，樹上一朵都沒少。班主要是看到，連樹都要搬走。"],["hongxiao","這蟠桃一顆這麼大？你去摘一個。……我吃一半就好。"],["player","另一半呢？"],["hongxiao","……給你啊，不然呢。多事。"]],
        "3": [["hongxiao","一整匹紅綢，就這麼掛下來。"],["hongxiao","裁件舞衣多好。石階滑，你走前面。"],["player","怎麼又是我走前面？"]],
        "4": [["player","妳怎麼忽然走得這麼輕？"],["hongxiao","池子裡有東西在睡。你站過來，不准踩到樹枝。"]],
        "deep": [["hongxiao","殿頂開了個圓口，光正好落在中間。那是給人表演的位子。"],["player","妳要不要站上去？"],["hongxiao","不要。那位子有主人的，人不在也不能亂站。"]],
      },
      guixu: {
        "1": [["hongxiao","海水一直往下掉，連聲音都吞掉了。你站我旁邊，不要亂走。"],["player","妳的手好冰。"],["hongxiao","我、我天生手就冰！……不要放開啦。"]],
        "2": [["hongxiao","我的裙子怎麼往上飄！你，眼睛看前面！"],["player","我什麼都沒看。"],["hongxiao","哼，最好是。"]],
        "3": [["hongxiao","這一根一根的，撐得跟件大裙子似的，我們就在裙子裡頭走。"],["player","妳的裙子也這麼多根？"],["hongxiao","你、你問這個做什麼！走你的路！"]],
        "4": [["hongxiao","這什麼風，裙子頭髮全亂了。"],["player","那妳站到塔後面去。"],["hongxiao","……不要。你站哪裡我就站哪裡。"]],
        "deep": [["hongxiao","奇怪，我的腳步聲呢？"],["hongxiao","沒有腳步聲就沒有拍子。這種地方我一步都不想多待。"]],
      },
      jing: {
        "1": [["hongxiao","鏡子裡的我還在戲班，穿著那件舊紅衣。……不看了，走。"],["player","那件舞衣妳還留著嗎？"],["hongxiao","留著啊，壓在箱底。……穿不下了。不是胖了！是長高了！"]],
        "2": [["hongxiao","那間客棧的表演台是空的。"],["player","因為妳在這裡啊。"],["hongxiao","哼，沒有我，當然空著。你還滿會說話的嘛。"]],
        "3": [["hongxiao","他站得不對。那句話得往前走半步再說，後面的人才聽得到。"],["player","要不要上去教他？"],["hongxiao","沒用。他要說給誰聽，那個人又不在台下。"]],
        "4": [["hongxiao","那面鏡子都裂成這樣了，還掛在半空。"],["player","會不會掉下來？"],["hongxiao","不知道，走快點啦！裡面那個人吵得我心煩。"]],
        "deep": [["hongxiao","連影子都沒有，那我跳給誰看？"],["hongxiao","……算了，你在，我就轉一圈。數著，少一拍都要說。"],["player","一、二、三……七拍，剛剛好。"]],
      },
      yunque: {
        "1": [["hongxiao","腳底是軟的。這種地方轉個圈，人都不知道落在哪。"],["player","那就轉慢一點，我在旁邊接著。"],["hongxiao","你說的喔。我轉了，沒接到你就完了。"]],
        "2": [["hongxiao","柱子上纏著閃電，別碰。我頭髮都豎起來了。"],["player","還真的。要不要我幫妳壓著？"],["hongxiao","不准碰！……也不准笑！"]],
        "3": [["hongxiao","這聲音聽得人發急。在後台等上場，等來等去沒人叫你，就是這樣。"],["player","那怎麼辦？"],["hongxiao","壓腿啊，壓到有人叫。有一次壓到天亮，才曉得那天沒開戲。"]],
        "4": [["hongxiao","這就是最高的地方了？空的，就樓頂一個掛鐘的木架。"],["hongxiao","每晚爬這麼高，就為了掛一口小鐘。這人比我還守規矩。"]],
      },
      jie: {
        "1": [["hongxiao","這個早晨我過過，連大堂的光都一樣。是哪一天呢，想不起來。"],["player","那天妳穿什麼？"],["hongxiao","紅的……不對，我哪天不穿紅的！問這個有什麼用啊！"]],
        "2": [["hongxiao","那個客人，每次都坐第一排看我跳舞。今天沒在看我。"],["player","他好像誰都看不到。"],["hongxiao","哼。那我也不跳給他看。"]],
        "3": [["hongxiao","我以前跳過的那些場，也記在這些書裡？"],["hongxiao","別往窗外看，外面不對勁。看我就好。"]],
        "4": [["hongxiao","表演台的柱子上沒掛舞鞋。不是我們那間客棧。"],["player","嗯，我們那間吵多了。"]],
        "5": [["hongxiao","這麼大的台子，就擺一座沙漏，連個唱戲的都沒有。"],["hongxiao","流光就流光。往後的每一場，姑奶奶照跳。"],["player","我會在台下看。"],["hongxiao","想得美。要看就給我坐第一排。"]],
      },
    },
    xiaoqi: {
      market: {
        "gate": [["xiaoqi","少掌櫃，牌坊這根橫樑夠寬！我站上去頂碗，整條驛道都看得到！"],["player","三更半夜，驛道上就一個打更的老何。"],["xiaoqi","那就演給老何看啊！他明天走遍全村，誰不曉得夜市有個會頂碗的陸小七？"]],   // v159：村口第一次同行
        "dock": [["xiaoqi","我以前也在碼頭擺過攤，一個銅板都沒賺到。"],["player","為什麼？"],["xiaoqi","人家半夜忙著卸貨、搬魚，誰有空看我丟碗？就問我碗賣不賣，說裝魚剛好。"]],   // v159：碼頭第一次同行
        "1": [["xiaoqi","這裡是我的地盤！那個位置看到沒？我以前就在那兒頂碗。"],["xiaoqi","現在換成賣烤串的了。烤得還行，不跟他計較。"],["player","你剛剛明明瞪了人家一眼。"]],
      },
      river: {
        "1": [["xiaoqi","打水漂我可以連跳九下。……好啦，七下。看好了！"],["player","我數了，四下。"],["xiaoqi","是石頭不夠扁！這次不算！"]],
      },
      quarry: {
        "1": [["xiaoqi","黑成這樣，該我上場了！看我吞口火，給大家照路。"],["xiaoqi","哎呀，月亮出來了。那不吞了，省一口油。"]],
        "2": [["xiaoqi","這兩條鐵軌細細的，剛好走！少掌櫃你看，單腳……"],["player","木樑都爛了，你想把坑道震下來？"],["xiaoqi","我走路又沒聲音！……好啦，下來就下來。"]],
        "3": [["xiaoqi","蘑菇自己會發藍光，連火都不用點！摘幾朵回去擺攤，保證圍一圈人。"],["player","那你以後不用吞火了。"],["xiaoqi","那可不行，吞火是壓軸的！"]],
        "4": [["xiaoqi","鏘鏘！滿屋子都是亮的！我丟三顆球，牆上就有三百顆！"]],
        "5": [["xiaoqi","跟這熔岩一比，我吞的那個火，蠟燭頭而已。"],["player","你別又想跟它比。"],["xiaoqi","不比不比，我認輸，眉毛還想留著。"]],
        "deep": [["xiaoqi","少掌櫃，這火要是肯聽我的，我就是全天下最紅的耍把戲的了！"],["player","它看起來不像會聽話的。"],["xiaoqi","所以我才站在你後面啊。"]],
      },
      tomb: {
        "1": [["xiaoqi","師父說，賣藝的別在墳前耍寶，人家笑不出來。我今天安分一點。"],["player","那你手上那個碗怎麼還在轉？"],["xiaoqi","……手自己轉的啦。收，我收。"]],
        "2": [["xiaoqi","少掌櫃，走夜路要吹口哨，吹了就不怕。"],["player","那你怎麼不吹？"],["xiaoqi","嘴巴太乾，吹不出來嘛。"]],
        "3": [["xiaoqi","鬼火飄得好穩，都不掉。我沒有偷學喔，我就看一下。"]],
        "4": [["xiaoqi","烏鴉叫成這樣，比喝倒采還難聽。"],["xiaoqi","少掌櫃，看腳下。那邊凸起來的也是墳，別踩到人家。"]],
        "5": [["xiaoqi","石人石馬站了幾百年，賞錢一文都沒領過。"],["player","你能像它們那樣，站一炷香不動嗎？"],["xiaoqi","半炷香可以。……好啦，半炷香也站不住。"]],
        "6": [["xiaoqi","綠色的火，沒看過耶。棺材這麼大，裡面躺的肯定有來頭。"],["xiaoqi","寶箱我不碰喔。客人丟錯的賞錢我都還，死人的錢更不敢拿。"]],
        "deep": [["xiaoqi","……這條河我不想過。"],["xiaoqi","師父說過，半夜看到掛青燈的船，千萬別招手。少掌櫃，你手放下來。"]],
      },
      fox: {
        "1": [["xiaoqi","燈自己會一盞一盞亮？比我的把戲厲害多了！能不能教我？"],["player","你去問燈籠收不收徒弟。"]],
        "2": [["xiaoqi","少掌櫃，抓著我的袖子，認路我最行。"],["player","那邊是我們剛走過來的路。"],["xiaoqi","……那換你帶路，我抓你的袖子。"]],
        "3": [["xiaoqi","好耶，藍色的火，一團一團的！這個才是狐火吧？"],["xiaoqi","帶一團回夜市，燈油錢就省了。"]],
        "4": [["xiaoqi","月亮這麼大，是誰把它拉近的？"],["xiaoqi","這些小石像都盯著路看。我走旁邊，免得踩到墳前的花。"]],
        "5": [["xiaoqi","這塊地好平，翻筋斗剛好！少掌櫃你別瞪我，我沒要翻。"],["xiaoqi","聽說守祭壇的是隻老狐狸，尾巴墨黑墨黑的。小聲點。"]],
        "deep": [["xiaoqi","這麼大的雪，地上一個腳印都沒有。欸，那我們自己的呢？"],["player","……也沒有。"],["xiaoqi","哎呀，這種事不要講出來啦！"]],
      },
      mech: {
        "1": [["xiaoqi","聽說裡面的機關人走路比我頂碗還穩。要是它們出來賣藝，我就沒飯吃了。"],["xiaoqi","走一步石板就喀一聲。那我翻筋斗過去，不就踩不到了？"],["player","你總要落地吧。"],["xiaoqi","……喔。對耶。"]],
        "2": [["xiaoqi","整座大殿都在轉耶！我站中間不動，看起來是不是變成我在轉？"],["player","你站站看。"],["xiaoqi","不行不行，頭好暈，看客都變兩個了。"]],
        "3": [["xiaoqi","三丈高的水車！我要是在上頭走一圈，夜市的人還不把賞錢丟到滿出來！"],["player","掉下去的話，賞錢我幫你收？"],["xiaoqi","你收一半，另一半幫我買藥。"]],
        "4": [["xiaoqi","少掌櫃你看，小木猴，自己會翻跟斗！……啊，翻半圈就卡住了。"],["xiaoqi","肯定是做來逗誰笑的。變把戲的人看得出來。"]],
        "deep": [["xiaoqi","這麼多輪子，要是一個放一顆球……少掌櫃，想不想看？"],["player","現在不是表演的時候。"],["xiaoqi","知道啦。我就想一下，想一下比較不怕。"]],
      },
      sword: {
        "1": [["xiaoqi","這麼多劍！我只會丟飛刀。劍太重，丟出去先砸自己的腳。"],["player","那你別亂丟。"],["xiaoqi","誰要丟啦！摸都不敢摸。"]],
        "2": [["xiaoqi","一坑都是劍。底下有聲音，劍自己在叫嗎？"],["player","頭別探那麼出去。"],["xiaoqi","我站得穩啦！……好，我退一步。"]],
        "3": [["xiaoqi","少掌櫃，我手長，撿到一枚銅板！就在池子邊邊！"],["player","說不定是誰放在那裡的。"],["xiaoqi","……喔。那我放回去，跟原來一模一樣。"]],
        "4": [["xiaoqi","少掌櫃，風好大！我撐把傘會不會飛起來？"],["player","會，就是飛不回來。"],["xiaoqi","那我把傘收好。"]],
        "deep": [["xiaoqi","少掌櫃，這種地方要踮著腳走，屁股夾緊。別笑，真功夫！"],["player","好，踮著。"]],
      },
      star: {
        "1": [["xiaoqi","這麼高，丟一枚銅板下去要多久才聽得到響？別看我，我不丟。"]],
        "2": [["xiaoqi","湖裡的星星比天上還多！我撈一顆看看。哎呀，是水。"],["player","不然你以為是什麼？"]],
        "3": [["xiaoqi","腳下面是銀河，沒有地耶。走繩索，底下好歹還有人接。"],["xiaoqi","少掌櫃，你走前面，我看著你的腳走。"]],
        "4": [["xiaoqi","那個大圓球轉得比我的盤子還久。我的盤子，最多轉到客人喝完一杯茶。"],["xiaoqi","聽說有一頭狼守在這上面，眼睛像兩顆星星。"]],
        "deep": [["xiaoqi","前面沒路了耶。少掌櫃，數一二三，一起往後退？"],["player","你數，我拉著你。"],["xiaoqi","一、二……不行不行，你先退！你退了我才敢退！"]],
      },
      hulao: {
        "1": [["xiaoqi","這裡的鬼排隊排得真整齊。夜市買包子的，該來學學。"]],
        "2": [["xiaoqi","這把火燒了一千年沒熄？我吞的那個，一口氣都撐不到。"],["player","別打那個的主意。"],["xiaoqi","沒有要吞！我就比一下！"]],
        "3": [["xiaoqi","在這種地方表演，賞錢沒有，箭倒是管夠。"]],
        "4": [["player","樓上那個算你同行嗎？"],["xiaoqi","不算不算！"],["xiaoqi","我是耍把戲的，看得出來。那個人耍的不是把戲。"]],
        "deep": [["xiaoqi","就一張椅子耶。少掌櫃，打仗的時候，大家都站著吃飯嗎？"],["player","沒飯吃也就用不著坐了。"],["xiaoqi","……餓久了肚子就不叫了，光想睡。這個我懂一點點。"]],
      },
      xia: {
        "1": [["xiaoqi","滿天都是紅的！誰吞的火啊，這麼大一口。"],["xiaoqi","少掌櫃，我們來比誰先跑到水邊！我數到三……三！"]],
        "2": [["xiaoqi","桃子跟我拳頭一樣大！來三顆，我拋給你看。"],["player","拋完記得還。"],["xiaoqi","拋完我吃一顆，還兩顆。"]],
        "3": [["xiaoqi","石階好滑。沒事，更滑的竹竿我都走過。"],["player","那你怎麼走得比我還慢？"],["xiaoqi","這叫穩！……好啦，走竹竿的時候，底下有鋪稻草嘛。"]],
        "4": [["xiaoqi","聽說池子裡住著一條大蛟，鱗片跟晚霞同一個顏色。"],["player","想看？"],["xiaoqi","想！就看一眼，看完就跑，好不好？"]],
        "deep": [["xiaoqi","屋頂開了個洞，光照下來剛好一圈。是幫誰留的台子吧？"],["xiaoqi","可是沒人上去。空台子最冷清了。"]],
      },
      guixu: {
        "1": [["xiaoqi","水全往下掉。等等，我先把銅板收進最裡面那個口袋。"],["player","那把銅板攥在手裡。"],["xiaoqi","攥著了。一、二、三、四……少掌櫃，你是不是還欠我一枚？"]],
        "2": [["xiaoqi","水往上流耶！那我往上丟球，是不是就不用接了？"],["player","丟一顆試試。"],["xiaoqi","……飛上去就沒了。少掌櫃，那是我最好的一顆耶。"]],
        "3": [["xiaoqi","我從這根跳到那根，再翻下來！少掌櫃你看好！"],["player","等一下，那是人家的骨頭。"],["xiaoqi","……對喔。那我用走的，走到頭再跟牠鞠個躬。"]],
        "4": [["xiaoqi","把燈塔蓋在漩渦正中間，守燈的人膽子也太大了。"],["player","你敢不敢在這裡睡一晚？"],["xiaoqi","有人陪就敢。一個人的話……那我得講笑話給自己聽，講到天亮。"]],
        "deep": [["xiaoqi","我講話的聲音，怎麼給吃掉一半。"],["xiaoqi","少掌櫃，你講個笑話好不好？不好笑也沒關係。……你還在吧？"],["player","在。我就在你旁邊。"]],
      },
      jing: {
        "1": [["xiaoqi","鏡子裡那個是師父。……他還沒喝酒，還在教我疊銅板。走吧，少掌櫃。"],["player","要不要多看一會兒？"],["xiaoqi","不要。那個老酒鬼，看久了又要罵我。"]],
        "2": [["xiaoqi","倒過來的夜市耶！我以前擺攤那塊地，跑天上去了。"],["xiaoqi","那間是我們的客棧吧？連招牌都歪得一樣。"]],
        "3": [["xiaoqi","都沒人鼓掌耶。我來鼓一下好了。"],["player","我也鼓。"],["xiaoqi","啪啪啪！你看你看，他停了一下！真的，剛剛有停！"]],
        "4": [["xiaoqi","少掌櫃，那片碎片裡的你，鼻子歪一邊！"],["player","你還三個耳朵呢。"],["xiaoqi","真的耶！哈哈哈！欸，笑一下那個聲音就聽不到了。"]],
        "deep": [["xiaoqi","看好喔，銅板在左手。……現在呢？"],["player","右手。"],["xiaoqi","不對，在你袖子裡！嘿嘿，手還會動就沒事！"]],
      },
      yunque: {
        "1": [["xiaoqi","在雲上頂碗，碗掉下去，不知道砸到誰家屋頂。我先把碗收起來。"],["player","一千級台階，要不要倒立走上去？"],["xiaoqi","我最多走過三十級！三十級有人給一枚銅板。一千級，少掌櫃你算算要給多少？"]],
        "2": [["xiaoqi","柱子上纏著閃電！吞火哪比得上這個。"],["player","你不會想吞吧？"],["xiaoqi","我是想，變戲法的時候後頭擺一根這個，鑼都不用敲，全鎮的人都跑來了。"]],
        "3": [["player","你怎麼一直點頭？"],["xiaoqi","我在打拍子！滴、答答、滴……這種拍子我抓得住！要是有球就好了！"]],
        "4": [["xiaoqi","這裡空空的，我講話都有回音。"],["player","那講個笑話？"],["xiaoqi","「從前有一個人爬樓梯——」……（有一個人爬樓梯——）……哈哈，後面那個接得比我還快！"]],
      },
      jie: {
        "1": [["xiaoqi","怪了，這一場我演過啊。同一個把戲，同一批人，連站的位置都沒變。"],["player","那後面會怎麼樣？"],["xiaoqi","我想想……演到這裡，你會說「那後面會怎麼樣」。……啊！"]],
        "2": [["xiaoqi","這場子散不了，最累人了。散了才算演完啊。"],["xiaoqi","少掌櫃，等一下出去，你要跟我說一聲「辛苦了」喔。"]],
        "3": [["xiaoqi","從第一本疊到這本，可以疊到天花板耶！"],["player","別拿書疊羅漢。"],["xiaoqi","……好啦。少掌櫃，窗戶外面那個，真的不是天。我不想一直看它，才玩書的。"]],
        "4": [["xiaoqi","我頂碗的角落也在，我畫的圈圈也在地上。就是沒人看。"],["player","回去我坐第一排，看你頂碗。"],["xiaoqi","說好了喔。"]],
        "5": [["xiaoqi","少掌櫃，把戲最難的就是最後一招，台下全盯著你的手。"],["xiaoqi","這裡沒人看，我腿還是軟的。……我陪你演完。"]],
      },
    },
    qiushui: {
      market: {
        "gate": [["qiushui","村口離水太遠，聽不到水聲。"],["player","走到溪邊也才一刻鐘。"],["qiushui","一刻鐘，很遠了。走快一點，早點到碼頭。"]],   // v159：村口第一次同行
        "dock": [["qiushui","船尾綁紅布的，是我的船。不出船就繫在這裡。"],["player","不怕人划走？"],["qiushui","不怕。漁家的結，外人解不開。船底好像積水了，我下去舀一下就回來。"]],   // v159：碼頭第一次同行
        "1": [["qiushui","夜市人太多，看不過來。那一攤的魚不新鮮，別跟他買。"],["player","隔這麼遠也看得出來？"],["qiushui","魚眼睛都濁了。"]],
      },
      river: {
        "1": [["qiushui","這裡我每天來。水很清，明天是好天氣。"],["qiushui","今晚蝦都在淺水。要抓，手下去慢一點。"],["player","妳怎麼知道？"],["qiushui","看水。底下有蝦，水面的紋就不一樣。"]],
      },
      quarry: {
        "1": [["qiushui","地底下有水聲，是暗河。暗河裡的魚沒有眼睛。"],["qiushui","那邊石頭堆太高，別站下面。"]],
        "2": [["qiushui","牆上一道一道的是水痕。這裡淹過，淹到我肩膀。"],["player","還會淹嗎？"],["qiushui","不會，痕跡都乾透了。走吧。"]],
        "3": [["qiushui","找到了。我在上面聽到的，就是這條河。"],["qiushui","我哥說，不出聲的水最深。別靠太近。"],["player","那河邊這些會發光的蘑菇呢？"],["qiushui","不知道。我只懂魚。"]],
        "4": [["qiushui","好亮。大太陽照進淺水，水底的石頭會這樣亮。"]],
        "5": [["qiushui","整條河都燒紅了。這種水沒有船下得去。"],["qiushui","河底下有東西在動。很重。"]],
        "deep": [["qiushui","紅的水我沒看過。看不出深淺。"],["qiushui","我哥說，看不出深淺的不要踩。你也是。"]],
      },
      tomb: {
        "1": [["qiushui","我爹說水邊撈到的東西要還回去，山上的也一樣。別亂撿。"],["qiushui","霧很低，看好腳下。"]],
        "2": [["qiushui","林子裡有東西在看我們。"],["qiushui","水底下的大魚也不動。牠不動，你也知道牠在。"]],
        "3": [["qiushui","鬼火。夜裡溪上也有，我哥說千萬別跟著走。"],["player","那妳跟過嗎？"],["qiushui","……小時候跟過一次。船擱淺了，我哥把我拖回去的。"]],
        "4": [["qiushui","……這麼多人。家裡大概還在等吧。"],["player","這麼久了，還等嗎？"],["qiushui","等。沒看到人就會等。"]],
        "5": [["qiushui","石馬腳下有一圈水痕。外面下大雨，這裡會進水。"],["player","今天會下嗎？"],["qiushui","不會。出門前看過雲了。"]],
        "6": [["qiushui","中間那口棺材，比我的船還大。"],["player","妳想把它當船划？"],["qiushui","划不動。"]],
        "deep": [["qiushui","……我不上去。那不是載活人的船。"],["player","我沒叫妳上去啊。"],["qiushui","我知道。我說給自己聽的。"]],
      },
      fox: {
        "1": [["qiushui","起霧了，跟天亮前的河面一樣白。跟緊，別走散。"],["player","這裡又沒有河。"],["qiushui","霧是一樣的。走散了就站著別動，喊我的名字。"]],
        "2": [["qiushui","霧裡撐船不看岸，聽水。這裡沒有水，就聽風。"],["player","風從哪邊來？"],["qiushui","左邊。"]],
        "3": [["qiushui","溪水在發光。太亮了，魚看得到我們，今晚撈不到。"]],
        "4": [["qiushui","月亮太大了。在河上碰到這種月亮，潮水很兇。"],["qiushui","地上有花，別踩到。"]],
        "5": [["qiushui","樹上綁了好多紅繩。"],["qiushui","我爹在船頭也綁了一條，求平安。這裡的，不知道誰在聽。"]],
        "deep": [["qiushui","雪下面是冰。冰下面有水，我聽得到。"],["player","會裂嗎？"],["qiushui","走慢一點就不會。不要擠在一起。"]],
      },
      mech: {
        "1": [["qiushui","牆後面有水聲。水讓管子逼著走，流得不順。"],["player","往哪邊流？"],["qiushui","往下轉一個大彎。……它在推一個東西，很大。"]],
        "2": [["qiushui","整間大殿都在轉。跟站在船上一樣，腳下又沒有水。"],["player","會暈嗎？"],["qiushui","我不會。你暈的話就看遠一點。"]],
        "3": [["qiushui","是礦坑底下那條暗河。有人把它引到這裡，推水車。"],["qiushui","水車是推得動。這條河用得太兇了。"]],
        "4": [["qiushui","牆上掛著一張網。銅絲編的，結打得很好。"],["qiushui","他手很巧。只是這種網抓不到魚。"]],
        "deep": [["qiushui","齒輪全朝這裡轉。水也是往低的地方流。"],["qiushui","水到了最低的地方，就出不去了。別待太久。"]],
      },
      sword: {
        "1": [["qiushui","山這麼高，一點水氣都沒有。鼻子乾。"],["qiushui","也看不到河。你走前面，我看著你就好。"]],
        "2": [["qiushui","這坑看不到底。"],["player","妳不是最會看深淺嗎？"],["qiushui","我只會看水。……你站進來一點。"]],
        "3": [["qiushui","總算有水了。很冷也很清。"],["qiushui","水底都是斷劍，魚住不了。"],["player","妳到哪裡都先看魚啊。"],["qiushui","嗯。"]],
        "4": [["qiushui","雲在腳下。漲大水的時候，田也是這麼不見的。"],["qiushui","那把劍插在崖邊，像繫船的樁。"]],
        "deep": [["qiushui","斷劍的尖全都朝上。"],["qiushui","風一吹劍就響。很多張網一起抖，是這個聲音。"]],
      },
      star: {
        "1": [["qiushui","聽說上面有湖，星星落在湖裡，跟一網銀魚一樣。……我想去看。"],["player","星星跟銀魚，妳想看哪個？"],["qiushui","……銀魚可以吃。"]],
        "2": [["qiushui","傳說是真的。湖裡的星星，比天上的多。"],["qiushui","這湖是砸出來的。水很深，沒有魚。"],["player","沒有魚，失望了？"],["qiushui","嗯，有一點。"]],
        "3": [["qiushui","這條河沒有聲音。"],["player","要是把妳的船放上去呢？"],["qiushui","……會一直漂，漂到哪裡都不知道。我不要。"]],
        "4": [["qiushui","從這裡看，桃溪就一條線。"],["player","妳家在哪裡？"],["qiushui","線彎過去那裡。我爹這時候，應該在門口補網。"]],
        "deep": [["qiushui","水一直往下掉，聽不到落地。"],["player","那底下有多深？"],["qiushui","不知道。我第一次聽不出來。"]],
      },
      hulao: {
        "1": [["qiushui","這裡的風很乾，吹了一千年了。站在這裡會想家。"]],
        "2": [["qiushui","夜裡看到岸上有火，就知道往哪裡回去。這把火點給誰看？"]],
        "3": [["qiushui","四面都是牆。跟魚簍一樣，進得來出不去。"],["player","……妳換個比方好不好。"],["qiushui","不用怕，進來的那道門還開著。"]],
        "4": [["qiushui","他一個人在舞給月亮看。"],["qiushui","我在船上補網，也沒有人看。……有人從岸上喊我一聲，那張網就補得快。"]],
        "deep": [["qiushui","桌子底下有一封信，沒有寫完。"],["player","寫了什麼？"],["qiushui","「娘，這裡都好。」……下面就沒有了。我們把它放好。"]],
      },
      xia: {
        "1": [["qiushui","這種顏色的海，我沒見過。魚也是紅的嗎？"],["player","撈一條上來看看？"],["qiushui","……好。"]],
        "2": [["qiushui","桃樹長在雲上，根喝什麼水？"],["player","喝雲吧？"],["qiushui","……那一下雨，它就沒得喝了。"]],
        "3": [["qiushui","石階是濕的。你走裡面。"],["player","那妳走外面沒事嗎？"],["qiushui","船上站慣了，不會滑。"]],
        "4": [["qiushui","這池水看著不動，是活的。"],["qiushui","底下有東西，很大。船底下有大魚，水面就是這種紋。"]],
        "deep": [["qiushui","這裡很安靜。收完網船上也沒有人說話。"]],
      },
      guixu: {
        "1": [["qiushui","水一直往下流，不回頭。桃溪的水最後也是流到這裡吧。"],["qiushui","……這麼多船。一艘都沒回去。"]],
        "2": [["qiushui","撐了這麼多年船，沒看過這種水。你不要問我怎麼走。"],["player","那我們跟著珊瑚燈走？"],["qiushui","嗯。"]],
        "3": [["qiushui","這一整條迴廊，都是魚的骨頭。"],["qiushui","我爹說海裡有比船還大的魚。我以為他騙我。"]],
        "4": [["qiushui","有燈就看得到回去的路。我家船頭也有一盞。"]],
        "deep": [["qiushui","水不動了。我沒遇過不動的水。"],["player","妳會怕嗎？"],["qiushui","有一點。……小時候在船上遇到大霧，我哥會一直敲船舷。你也敲一下。"]],
      },
      jing: {
        "1": [["qiushui","鏡子裡有兩個人在撐船。我爹的腿還好好的，我哥站在船頭。……我看一眼就好。"],["player","多看一會兒吧。"],["qiushui","……不用。看久了會想跟他們說不要出去。"]],
        "2": [["qiushui","桃溪在天上流。我的船也在，繫在一樣的地方。"]],
        "3": [["qiushui","……沒說出口的話，我也有一句。"],["player","想說的時候，我聽著。"],["qiushui","……不是要說給你聽的。謝謝你。"]],
        "4": [["qiushui","「如果那時候」。這句我爹也說過。他說，如果那時候不讓我哥去就好了。後來他就不說了。"],["player","那妳呢？"],["qiushui","我以前每天都在想。現在……隔幾天想一次。"]],
        "deep": [["qiushui","這裡什麼都是白的。"],["qiushui","跟起大霧時船在河中間一樣。你出個聲，我聽得到就好。"]],
      },
      yunque: {
        "1": [["qiushui","雲在腳下流，跟水一樣。可是撐不了船。"],["player","撈得到雲吧。"],["qiushui","……雲又不能醃。"]],
        "2": [["qiushui","快要打雷了。"],["qiushui","打雷的時候，我們不出船。這裡沒有地方躲。"],["player","那走快一點？"],["qiushui","好。"]],
        "3": [["qiushui","屋頂漏雨也是這個聲音。我們家以前，三個盆子都接不完。"],["player","那妳晚上怎麼睡？"],["qiushui","聽久了就睡著了。"]],
        "4": [["qiushui","樓頂有一個掛鐘的架子。"],["qiushui","我們船頭也掛一口鐘，起霧就敲。"],["player","那這裡的鐘敲來做什麼？"],["qiushui","不知道。也是怕有人迷路吧。"]],
      },
      jie: {
        "1": [["qiushui","這霧我見過。船、岸、水色都一樣。可是我不記得有這一天。"]],
        "2": [["qiushui","桌上的魚是我送的，我認得。我不記得送過這麼多次。"]],
        "3": [["qiushui","窗外不是天，也不是水。別看太久。"]],
        "4": [["qiushui","後門沒有魚簍。這裡沒有人送魚來。"],["player","回去以後妳還每天送魚來嗎？"],["qiushui","嗯。每天。"]],
        "5": [["qiushui","潮水退完還會再漲。這個大概也是。"],["player","這次不讓它漲了。"],["qiushui","好。我跟你去。"]],
      },
    },
    laohuai: {
      market: {
        "gate": [["laohuai","老頭子以前每年都來給這位土地公上香，求果子結得好。"],["laohuai","那年大水來，果園還是沒了。"],["player","那後來還來嗎？"],["laohuai","來，來。他一個人顧這麼大一片地，水那麼大，他也沒法子。"]],   // v159：村口第一次同行
        "dock": [["laohuai","以前一入夏，老頭子的桃子就在這個碼頭裝船，運去府城賣。"],["laohuai","一筐一筐疊上去，整條船都是桃子香。"],["player","府城的人愛吃吧？"],["laohuai","聽說是愛吃。府城嘛，老頭子一次都沒去過。"]],   // v159：碼頭第一次同行
        "1": [["laohuai","老伴在的時候，每年都來這裡賣蜜。那個攤位現在換人擺了。"],["laohuai","換成賣糖葫蘆的了。也好，也好，都是甜的。"],["player","那買一串？"],["laohuai","好，好。買兩串吧。"]],
      },
      river: {
        "1": [["laohuai","這河邊的土肥，種桃樹最好。大水來之前，老頭子的果園就在下游。"],["player","還想回下游看看嗎？"],["laohuai","不看了，不看了。土還在，樹不在了。"]],
      },
      quarry: {
        "1": [["laohuai","石頭縫裡也能長出草來。不容易，不容易。繞著走，別踩了。"],["laohuai","這是好石料，拿來砌田埂，一百年都不會垮。"]],
        "2": [["laohuai","這木樑爛了。木頭離了土，又不見太陽，撐不了幾年。"],["laohuai","走慢一點，少掌櫃，走慢一點。"]],
        "3": [["laohuai","這蘑菇自己會亮。老頭子種了一輩子東西，還沒種過會點燈的。"],["player","挖一點回後院試試？"],["laohuai","不成，不成。離了這裡的水它活不了。"]],
        "4": [["laohuai","石頭也會開花啊。紫的，青的，一簇一簇。"],["laohuai","就是不香。蜜蜂不來。"]],
        "5": [["laohuai","這麼燙的地，種子落下去就焦了。"],["player","那這裡就長不出東西了？"],["laohuai","長得出來。等它涼了，過個幾十年，頭一個來的準是草。"]],
        "deep": [["laohuai","火一漲一落，是地在喘氣。"],["laohuai","地也會累的。老頭子以前種完一季，都要讓它歇一歇。"]],
      },
      tomb: {
        "1": [["laohuai","人埋下去可不會發芽。……走輕一點吧。"]],
        "2": [["laohuai","這些樹長歪了。照不到日頭，只好扭著脖子找光。"],["laohuai","樹不壞，樹不壞。壞的是躲在後頭看人的東西。"]],
        "3": [["laohuai","墳修得這麼高，塔倒是塌了。"],["laohuai","草長得好。沒人打擾的地方，草都長得好。"]],
        "4": [["laohuai","……找不到的人，連這樣一個土丘也沒有。"],["laohuai","走吧，少掌櫃。走慢一點，別踩到他們。"]],
        "5": [["laohuai","石人石馬，站得比樁子還直。"],["laohuai","火把照不到頭。少掌櫃，你走前面，老頭子看不清嘍。"],["player","那你抓著我的袖子。"],["laohuai","好，好。"]],
        "6": [["laohuai","這麼大的棺，這麼多箱子。一樣都沒帶走。"],["laohuai","輪到老頭子的時候，抓一把土就夠了。"]],
        "deep": [["laohuai","……老頭子的兒子、孫女走的時候，不曉得有沒有人替他們點燈。"]],
      },
      fox: {
        "1": [["laohuai","這林子的樹歲數都比老頭子大。各位老哥哥，借過，借過。"],["laohuai","老頭子先打聲招呼，省得它們當咱們是來砍樹的。"]],
        "2": [["laohuai","竹子都是一條根長出來的，難怪一模一樣。"],["player","那這裡要怎麼認路？"],["laohuai","看竹節。朝南的那面，節長得密些。"]],
        "3": [["laohuai","藍色的火，不燒草，也不燒葉子。"],["laohuai","溪邊的土是濕的，好土。可惜沒人來種。"]],
        "4": [["laohuai","彼岸花啊。開花不見葉，長葉不見花。"],["laohuai","這花不好養，得天天來看水。種花的人有心，有心。"]],
        "5": [["laohuai","這棵神木怕有上千年了。掛這麼多繩子，它也不嫌重。"],["laohuai","聽說守這裡的是一隻黑尾巴的老狐狸。咱們別碰樹。"]],
        "deep": [["laohuai","雪這麼密，樹一棵都沒壓彎。"],["laohuai","活樹會彎。硬成這樣的，老頭子不敢認。"]],
      },
      mech: {
        "1": [["laohuai","滿屋子鐵疙瘩，一片葉子都沒有。老頭子待著心慌。"],["player","石板還會陷下去，你踩穩。"],["laohuai","不礙事，不礙事。田埂比這個難走。"]],
        "2": [["laohuai","這大輪子轉得慢，倒像水車。"],["laohuai","兩排銅人站著，不吃不喝。蜂還曉得歇一歇呢。"]],
        "3": [["laohuai","這水車好。三丈高，能澆多少畝地啊。"],["laohuai","好好的水引進來轉鐵輪子。糟蹋了，糟蹋了。"],["player","那引一條到後院去？"],["laohuai","你這孩子，淨想好事。"]],
        "4": [["laohuai","做的人放不下，火都沒熄。……老頭子懂，老頭子懂。"]],
        "deep": [["laohuai","輪子都朝這裡轉，一窩蜂都朝著蜂王。"],["laohuai","中間空著。窩裡沒了蜂王，蜂要慌的。"]],
      },
      sword: {
        "1": [["laohuai","一山的劍，插得比苗還密。唉，土都給扎硬了。"],["laohuai","雪積得這麼厚，底下的土一定是凍的。"]],
        "2": [["laohuai","這麼大一個坑，插的全是劍。"],["laohuai","鐵埋進土裡會鏽，鏽了也是回到土裡。都一樣，都一樣。"]],
        "3": [["laohuai","埋之前還先洗一洗。跟下種前泡種一樣，省不得的。"],["player","劍又不會發芽。"],["laohuai","是啊，不發芽嘍。那就更得洗乾淨。"]],
        "4": [["laohuai","石縫裡有棵小松樹，還沒老頭子的手指粗。"],["player","長了幾年？"],["laohuai","少說四十年嘍。風大，長得慢。慢好，根才抓得住。"]],
        "deep": [["laohuai","斷了的劍，尖都朝上。跟剪過的枝一樣，還想往上長。"],["laohuai","枝剪了還會發，劍斷了就斷了。"]],
      },
      star: {
        "1": [["laohuai","老頭子看了一輩子天色，頭一回離天這麼近。脖子都痠嘍。"],["laohuai","這台階老頭子得慢慢爬，你們不用等我。"],["player","一起慢慢爬。"],["laohuai","好，好。"]],
        "2": [["laohuai","流星砸出這麼大一個坑。"],["laohuai","坑裡積了水就成了湖。老天自己砸的，自己補上。"]],
        "3": [["laohuai","腳底下是天河。老頭子不敢往下看。"],["laohuai","少掌櫃，你跟老頭子說說話，說什麼都行。"],["player","後院的桃樹今天又長了兩片新葉。"],["laohuai","兩片啊，好，好。你再說，你再說。"]],
        "4": [["laohuai","那個大鐵球，是看節氣的吧。種田的就靠節氣下種。"],["laohuai","聽說台子上頭有一頭狼守著。咱們小心點。"]],
        "deep": [["laohuai","河斷在這裡了。水斷了，下游的田怎麼辦喲。"],["player","天上也有人種田嗎？"],["laohuai","有水就有人種。老頭子要是住這兒，先挖條溝，把水留住。"]],
      },
      hulao: {
        "1": [["laohuai","打過仗的地，幾百年都長不好莊稼。這土是苦的。"]],
        "2": [["laohuai","老頭子年輕時燒荒草，燒過了頭，把鄰居的籬笆也燒了。"],["player","後來呢？"],["laohuai","賠了人家一棵梨樹。……火啊，點起來容易，叫它停，難嘍。"]],
        "3": [["laohuai","牆根下有一叢草，活的。好啊，這種地方也長得出來。"],["player","牆上的弩還架著呢。"],["laohuai","不要抬頭看它。走過去就好，走過去就好。"]],
        "4": [["laohuai","老頭子眼睛不好，只看到樓上有個影子走過來，又走過去。"],["player","他在練武。"],["laohuai","喔。老頭子睡不著的時候，也在院子裡走過來走過去。"]],
        "deep": [["laohuai","灶坑旁邊有人種過菜。……沒長出來。這種土長不出來的。"],["laohuai","種子還埋在底下呢。人都要餓死了，種子一顆都沒吃。"],["player","所以你才天天往後院的田裡跑啊。"],["laohuai","地不能荒。地不能荒啊。"]],
      },
      xia: {
        "1": [["laohuai","聽說這島上的桃樹不用人照顧。老頭子倒要看看。"],["player","要不要包一把沙子回去種？"],["laohuai","這沙留不住水，種不了。好看就好，好看就好。"]],
        "2": [["laohuai","果子比老頭子種的大，花還四季不謝。服氣了，服氣了。"],["player","你種的桃子比較甜。"],["laohuai","你這孩子。……這話老頭子愛聽。"]],
        "3": [["laohuai","石縫裡長了一排蕨，水濺到哪裡，它就長到哪裡。"],["player","你走慢一點，地上滑。"],["laohuai","不礙事，不礙事。老頭子走得慢，才看得到這些小東西。"]],
        "4": [["laohuai","這仙芝長得密，一株挨著一株，根都擠在一塊了。"],["player","要不要幫它們分一分？"],["laohuai","該分了，該分了。……動不得。人家養的，得先問過人家。"]],
        "deep": [["laohuai","屋頂開了口，光照進來。這麼好的光，也不種點東西。"],["laohuai","這麼大的殿，一個人都沒有。……空屋子啊，老頭子見過。"]],
      },
      guixu: {
        "1": [["laohuai","水都流到這個洞裡去了。難怪有的年頭，田裡盼不到雨。"],["laohuai","大水帶走的東西，原來都到這裡了。……老頭子走慢一點，看一看。"]],
        "2": [["laohuai","老頭子澆了一輩子地，水往上流，還是頭一回見。"],["player","要是後院的水也會往上流呢？"],["laohuai","那就省得挑水了。好，好。"]],
        "3": [["laohuai","這骨頭架子，像搭瓜棚的竹架。"],["laohuai","上頭長了海藻呢。倒了這麼久，成了人家的土。"]],
        "4": [["laohuai","底下有東西在翻身，慢得很。地要是這麼一翻，種下去的全沒了。站穩，大家站穩。"]],
        "deep": [["laohuai","當年那場大水，怎麼就不肯停一停呢。"]],
      },
      jing: {
        "1": [["laohuai","鏡子裡是小孫女，蹲在樹底下問老頭子，樹會不會痛。……老頭子多看一會兒，你們先走。"],["player","我們在前面等你，不急。"],["laohuai","好，好。"]],
        "2": [["laohuai","樹根都朝著天，活不成的。這鎮子是假的，假的。"]],
        "3": [["laohuai","沒說出口的話啊，老頭子也有幾句。都說給後院的桃樹聽了，它嘴緊。"]],
        "4": [["laohuai","「如果」啊，老頭子想過多少遍嘍。……大水不聽人說話的。"]],
        "deep": [["laohuai","白茫茫的，沒有地，也沒有影子。"],["laohuai","少掌櫃，老頭子的手是什麼樣子來著？"],["player","指甲縫裡有土的那雙。"],["laohuai","對，對。就是這雙。"]],
      },
      yunque: {
        "1": [["laohuai","雲上頭沒有土啊。老頭子踩著，心裡不踏實。"],["player","那你踩我走過的地方。"],["laohuai","好，好。以前在果園，都是老頭子走前面撥樹枝。……現在換過來了。"]],
        "2": [["laohuai","打雷了。春雷一響，地裡的蟲就醒了。"],["player","這裡的雷也叫得醒蟲子？"],["laohuai","這裡的雷是乾的，後面沒有雨。光打雷不下雨，種田的最怕這個。"]],
        "3": [["laohuai","這麼多壺，一個一個添水，一晚上都走不完喲。"],["player","所以只剩幾個還有水。"],["laohuai","老頭子園子大的時候，也是顧不過來，就先顧那幾棵。……添水的人，捨不得啊。"]],
        "4": [["laohuai","這木頭沒裂也沒蛀，亮堂堂的。有人常來，拿手摸出來的。"]],
      },
      jie: {
        "1": [["laohuai","樹上那朵花，開的位置都一樣。"],["laohuai","一扇門後頭，一個早晨。花開了這麼多回，一回都沒結果。"]],
        "2": [["laohuai","這頓飯老吃不完，地裡的活誰幹啊。……這些人家裡的菜園子，有沒有人澆水？"]],
        "3": [["laohuai","一本一本疊上去，跟樹的年輪似的。年輪是往外長的，這個只會往上堆。"],["player","你也覺得這一年過了很多次？"],["laohuai","老頭子說不準。這雙手倒是記得，一樣的活做過。"]],
        "4": [["player","外面跟我們的客棧一模一樣。"],["laohuai","後院呢？後院有沒有人去看過？"],["laohuai","……田是空的，桃樹也不在。這種地方老頭子不待，不待。"]],
        "5": [["laohuai","樹心裡一圈一圈的，就是一年一年。"],["laohuai","老是長到一半又退回去，樹也會累的。少掌櫃，這一圈讓它長完吧。"],["player","好，這一圈一定讓它長完。"]],
      },
    },
    huiming: {
      market: {
        "gate": [["huiming","「天乾物燥，小心火燭」……阿彌陀佛，貧僧一聽這句就想起灶上的火熄了沒有。"],["player","出門前我看過了，灶裡的火都熄了。"],["huiming","善哉。……那小爐子上溫著的那鍋豆漿呢？"],["player","也端下來了，禪師放心。"]],   // v159：村口第一次同行
        "dock": [["huiming","阿彌陀佛。貧僧做了三十年素魚，今天才看清楚，魚尾巴是叉開的。"],["player","那你以前做成什麼樣？"],["huiming","圓的。難怪客人都說像，又說總有哪裡不對。"]],   // v159：碼頭第一次同行
        "1": [["huiming","阿彌陀佛。烤串的香味自己飄過來的，貧僧聞一聞，不算破戒。"],["player","禪師，已經三攤了。"],["huiming","出家人不打誑語。四攤。"]],
      },
      river: {
        "1": [["huiming","月亮在水裡碎了，水一靜又圓回來。施主儘管撈魚，貧僧在旁邊替魚念一段經。"],["player","那我到底是撈還是不撈？"]],
      },
      quarry: {
        "1": [["huiming","這些石料放了這麼多年都沒人要。貧僧倒想搬一塊回去壓醬菜。"],["player","我們哪有那麼大的缸。"]],
        "2": [["huiming","這裡有一口土灶，上面還擱著一只小鍋。"],["huiming","阿彌陀佛，下工前總該喝過一碗熱湯吧。貧僧把鍋子翻過來扣著，免得積灰。"]],
        "3": [["huiming","這裡太靜，貧僧唸經都覺得吵。"],["player","禪師，{你}剛才有在唸經嗎？"],["huiming","從石場唸到現在了。走到這裡施主才聽見。"]],
        "4": [["huiming","不點燈也這麼亮。寺裡要是有這麼一間，晚課能省下不少燈油。"]],
        "5": [["huiming","阿彌陀佛，貧僧這是站在鍋底了。"],["huiming","施主，貧僧的汗滴下去，會不會嗤的一聲？貧僧只是好奇。"]],
        "deep": [["huiming","貧僧在寺裡顧大灶，火太旺就抽兩根柴出來。"],["player","這裡沒有柴可以抽。"],["huiming","是啊。貧僧這兩隻手，不知道該往哪裡放。"]],
      },
      tomb: {
        "1": [["huiming","牌坊上的字看不清了。不知道名字也不要緊，貧僧替他們念一句。"]],
        "2": [["huiming","施主，貧僧走前面。樹枝要打，先打貧僧。"],["player","禪師，痛不痛？"],["huiming","阿彌陀佛，痛。貧僧正在忍。"]],
        "3": [["huiming","貧僧跟那團鬼火說了聲借過，它真的讓開了。"],["player","是風吹的吧。"],["huiming","阿彌陀佛。那麼風也很有禮貌。"]],
        "4": [["huiming","施主稍等，貧僧替他們念完一段經再走。"],["player","念吧，不急。"],["huiming","那貧僧念長一點的。"]],
        "5": [["huiming","這些石人站了這麼久，膝蓋該痠了吧。"],["player","石頭不會痠的，禪師。"],["huiming","真好。貧僧做一回晚課，要揉兩回膝蓋。"]],
        "6": [["huiming","那口棺材不太安分，施主別靠太近。"],["player","我想去看看箱子。"],["huiming","善哉，那更別靠近了。"]],
        "deep": [["huiming","施主等一下。貧僧想在岸邊留一碗飯，給趕路的人。"]],
      },
      fox: {
        "1": [["huiming","林子深，霧又重，正好收一收心。施主，腳下走慢一點。"],["player","禪師，後面有三隻狐狸盯著你包袱裡的飯糰。"],["huiming","……善哉。貧僧的心又跑出去了。"]],
        "2": [["huiming","走了半天，貧僧分不出是從哪裡來的了。"],["player","禪師不是把心收回來了嗎？"],["huiming","心收回來了，路還是不認得。出家人不打誑語。"]],
        "3": [["huiming","狐火是藍的，照在水裡倒很好看。什麼也不燒，跟我們一樣出來走走。"]],
        "4": [["huiming","貧僧帶了一顆飯糰，放在這裡給牠們。"],["player","牠們吃素嗎？"],["huiming","心意到了就好。下次帶油豆腐。"]],
        "5": [["huiming","這麼多人來掛紅繩，貧僧也想掛一條。"],["player","禪師求什麼？"],["huiming","求今年的黃豆別再漲了。"]],
        "deep": [["huiming","阿彌陀佛，貧僧的頭頂一片雪都留不住。"],["player","化掉了？"],["huiming","滑下去了。"]],
      },
      mech: {
        "1": [["huiming","齒輪轉了三百年，沒有一刻歇過。貧僧替它們念一句辛苦了。"],["player","禪師先別念，你腳下的石板陷下去了。"]],
        "2": [["huiming","這兩排銅人站得比寺裡的羅漢還齊。貧僧從中間過，忍不住想合個十。"]],
        "3": [["huiming","整座地宮，原來就靠這一道水推著。"],["huiming","寺裡天天挑水的是個小師弟。阿彌陀佛，他歇一天，全寺都沒飯吃。"]],
        "4": [["huiming","阿彌陀佛，這圖紙邊上寫滿了小字，記的都是菜的鹹淡。"],["player","做機關的記這個幹什麼？"],["huiming","在學做菜呢。記得比貧僧當年還認真。"],["huiming","施主，檯上那個做到一半的東西先別碰。"]],
        "deep": [["huiming","齒輪轉出來的風，吹得貧僧手上的佛珠直響。"],["player","先收進袖子裡吧。"],["huiming","好。……阿彌陀佛，袖子也在響。"]],
      },
      sword: {
        "1": [["huiming","這一整座山峰的劍，都是主人自己放下的。不容易。貧僧給諸位行個禮。"]],
        "2": [["huiming","坑底有劍在響。主人早把它放下了，它還響。放下這種事，一次是不夠的。"]],
        "3": [["huiming","水很清，底下的斷劍一把一把都看得見。"],["player","禪師的菜刀可別埋在這裡。"],["huiming","不埋，明天還要切豆腐。"]],
        "4": [["huiming","阿彌陀佛，雲在腳下，山頂在旁邊，貧僧不知道該往哪裡合十。"],["huiming","崖邊風大，施主站裡面一點。"]],
        "deep": [["huiming","阿彌陀佛，貧僧的袈裟勾破了三個洞。"],["player","回去找人補。"],["huiming","不用不用。破了三個洞，貧僧還是貧僧，就是有點漏風。"]],
      },
      star: {
        "1": [["huiming","星光走了這麼遠的路才到這裡。施主，我們也歇一歇吧。"],["player","禪師，才走了十階。"],["huiming","這台階通到天上。現在不歇，後面更沒地方歇了。"]],
        "2": [["huiming","阿彌陀佛，貧僧往湖裡丟了一小塊餅，沒有魚來吃。"],["player","這湖裡沒有魚吧。"],["huiming","那餅怎麼辦？……貧僧去撈回來。"]],
        "3": [["huiming","阿彌陀佛，修行三十年，沒想到是這雙腳先到了天上。"],["player","禪師，你眼睛閉著。"],["huiming","貧僧這是在入定。……還有多遠？"]],
        "4": [["huiming","這個大圓球轉得很慢，像老和尚敲木魚，敲一下打一個盹。"],["huiming","聽說這高台有東西守著，施主留神。"]],
        "deep": [["huiming","阿彌陀佛，貧僧的佛珠掉了一顆，滾到那邊去了。"],["player","掉下去了？"],["huiming","掉下去了。底下的人可別當它是流星，對著許願。"]],
      },
      hulao: {
        "1": [["huiming","阿彌陀佛。貧僧多帶了些素包子。守這一關的人，怕是很久沒吃過熱的了。"],["player","禪師，守關的都是亡魂啊。"],["huiming","也是餓過肚子的人。貧僧帶都帶了。"]],
        "2": [["huiming","阿彌陀佛，貧僧把包子放火邊熱一熱，再供給他們。"],["player","熱好了嗎？"],["huiming","這火不熱，包子還是冰的。阿彌陀佛，只好請他們將就了。"]],
        "3": [["huiming","施主，貧僧這顆頭太亮，走中間顯眼。貧僧走最後。"],["player","走最後不危險嗎？"],["huiming","貧僧頭上頂著鍋子呢。"]],
        "4": [["huiming","施主，上去的時候客氣一點。貧僧先敲門。"],["player","樓上沒有門。"],["huiming","那貧僧敲欄杆。"]],
        "deep": [["huiming","帥案上一粒糧都沒有。阿彌陀佛，貧僧化緣化不到吃的，還能去敲下一家的門。"],["huiming","他們沒有門可以敲。施主，回去以後貧僧想替他們做一桌。"]],
      },
      xia: {
        "1": [["huiming","這種景色看久了，人就不想走了。施主留心。"],["player","禪師，你都在沙灘上坐下來了。"]],
        "2": [["huiming","貧僧摘一個桃子回去做素餡。這不算偷，算化緣。"],["player","跟誰化緣？"],["huiming","跟這棵桃樹。剛才問過了，它沒說不行。"]],
        "3": [["huiming","好一鍋糖色，剛炒好的。石階濕，施主扶著岩壁走。"]],
        "4": [["huiming","池邊的仙芝這麼肥，燉湯正好。"],["player","禪師，那是給神仙吃的。"],["huiming","神仙不在家，放老了可惜。……好好好，貧僧只看。"]],
        "deep": [["huiming","殿裡一個人都沒有。貧僧咳一聲，它也咳一聲。"],["player","那是回音。"],["huiming","阿彌陀佛，有伴就好。"]],
      },
      guixu: {
        "1": [["huiming","天下的水都流到這一個地方。貧僧煮了半輩子的湯，今天才見到最大的那口鍋。"],["huiming","只是鍋邊疊了這麼多船。阿彌陀佛，願船上的人都上了岸。"]],
        "2": [["huiming","抬頭看久了，不知是宮殿倒了，還是貧僧倒了。"],["player","我看我們都倒了。"]],
        "3": [["huiming","骨頭還在替過路的人擋風。阿彌陀佛，這是布施。"],["player","那怎麼謝牠？"],["huiming","貧僧摸了牠一下，說過謝謝了。施主也摸一下。"]],
        "4": [["huiming","阿彌陀佛，貧僧想上去跟守燈的討杯水喝。"],["player","底下那個怎麼辦？"],["huiming","還沒睡醒呢。我們快一點，喝完就走。"]],
        "deep": [["huiming","貧僧閉關的時候，求的就是這樣的安靜。真到了，又想起客棧大堂那個吵。"],["player","回去就有得聽了。"],["huiming","阿彌陀佛。貧僧現在最想聽的，是呂施主摔盤子。"]],
      },
      jing: {
        "1": [["huiming","鏡子裡的貧僧很年輕，端著一個空缽。……是那一年。"],["player","禪師？"],["huiming","沒事。阿彌陀佛，走吧，前面的鏡子還很多。"]],
        "2": [["huiming","灶台在頭頂上，貧僧的湯怕是端不穩。"]],
        "3": [["huiming","……貧僧也欠著一句話，欠了三十年。"],["player","禪師想說的時候，我都在。"],["huiming","善哉。到時候麻煩施主了。"]],
        "4": [["huiming","施主，貧僧的「如果」啊，是昨天那鍋湯如果少放一點鹽。"],["player","就這個？"],["huiming","……先說這個。大的那一個，貧僧還搬不動。"]],
        "deep": [["huiming","貧僧小時候，有人把一碗飯推到貧僧面前。"],["player","怎麼忽然說起這個？"],["huiming","這裡什麼都沒有了。貧僧想來想去，還剩那碗飯。"]],
      },
      yunque: {
        "1": [["huiming","施主，一千級台階，一千盞燈。貧僧走過很多山門，沒見過這麼安靜的。"],["player","看樣子，人走了很久了。"]],
        "2": [["huiming","阿彌陀佛，貧僧的頭頂麻麻的。"],["player","禪師，帽子戴起來。"],["huiming","貧僧沒有帽子。……施主，那口鍋借貧僧一下。"]],
        "3": [["huiming","聽著，是大殿裡只剩兩三個人還在敲木魚。"],["player","聽得我想睡。"],["huiming","寺裡做早課，小沙彌就是這麼睡著的。"]],
        "4": [["huiming","阿彌陀佛，樓頂有個掛鐘的木架。鐘要天天有人敲，才不會啞。"],["player","人也是嗎？"],["huiming","人也是。貧僧一天不說話，第二天開口就是鴨子叫。"]],
      },
      jie: {
        "1": [["huiming","這段早課貧僧念過。一個字都不差，就是記不得是哪一天。"]],
        "2": [["huiming","這桌客人貧僧都認得，個個吃過貧僧的素齋。"],["huiming","貧僧想過去問一句，合不合口味。"],["player","禪師，先別問這個。"]],
        "3": [["huiming","貧僧抽了一本。裡面的事都像做過，又都不敢說做過。"],["player","寫了什麼？"],["huiming","寫貧僧的豆腐又賣完了。……這一件，貧僧希望是真的。"]],
        "4": [["huiming","有人一直在等這間客棧開門。施主，貧僧看不下去了。"],["player","我也是。"],["huiming","貧僧把木魚留在櫃檯上了。等的那個人，會知道有人來過。"]],
        "5": [["huiming","阿彌陀佛。貧僧化緣走過那麼多路，沒有一條走到過盡頭。這一段貧僧陪施主走到底。"],["player","好，走。"]],
      },
    },
    xueshou: {
      market: {
        "gate": [["xueshou","榕樹下那幾個人，一看到本座的手就不說話了。"],["player","跟他們說那是紅麴染的啊。"],["xueshou","懶得解釋。……算了，人家本來聊得好好的。你在這裡等著，本座過去說一聲就回來。"]],   // v159：村口第一次同行
        "dock": [["xueshou","魚販，這一簍本座全要了。一條都別想跑。"],["player","人家還以為你來搶魚的。"],["xueshou","本座的意思是，魚還在跳，簍子蓋好，別讓牠跳回河裡。"]],   // v159：碼頭第一次同行
        "1": [["xueshou","這條街的攤子，本座要一家一家收拾。本座的意思是，每一攤都要吃過一遍。"],["player","賣糖葫蘆的給你嚇跑了。"],["xueshou","……那本座站在這裡，等他回來。"]],
      },
      river: {
        "1": [["xueshou","月亮的影子碎在水裡，魚就躲在底下。本座一下去，一條都別想活。意思是，今晚喝魚湯。"],["player","撈三條就夠了。"]],
      },
      quarry: {
        "1": [["xueshou","這是好石頭。本座拿一塊回去磨刀，夠用十年。"],["player","十年以後呢？"],["xueshou","再來搬一塊。"]],
        "2": [["xueshou","鎬頭丟了一地，人都走了。總壇半夜的灶房，也是這麼空。"]],
        "3": [["xueshou","會發光的蘑菇。本座要它們的命。意思是，摘回去試試有沒有毒。"],["player","誰試？"],["xueshou","本座試。哼，不然你試？"]],
        "4": [["xueshou","水晶又不能吃。亮成這樣，拿回去照砧板還行。"]],
        "5": [["xueshou","火夠旺卻沒人用，白白燒著。"],["xueshou","這底下有東西躲著，本座聞得到焦味。"]],
        "deep": [["xueshou","這塊紅岩能烤東西。刷乾淨，抹一層油，肉一放上去就滋滋響。"],["player","認真的？"],["xueshou","灶房裡的事，本座不開玩笑。"]],
      },
      tomb: {
        "1": [["xueshou","墓碑都歪了，也沒人來扶。哼，死人不嫌菜鹹，也不說好吃。"]],
        "2": [["xueshou","暗處有東西在看。讓牠看，本座給人躲著看了二十年，不差這一個。"],["player","我可沒躲，我就在你旁邊。"],["xueshou","……嗯。"]],
        "3": [["xueshou","這張供桌是整塊石頭鑿出來的，拿來剁骨頭正好。"],["player","那是人家的供桌。"],["xueshou","……哼，看看而已，又沒說要搬。"]],
        "4": [["xueshou","烏鴉，叫什麼叫！再叫，本座就把你們……"],["player","燉了？"],["xueshou","……趕到別棵樹上去。這裡的人要睡覺。"]],
        "5": [["xueshou","石人石馬，又不吃飯。你敢走前面試試看。本座的意思是，太暗了，本座先走。"],["player","差點給你嚇到。"]],
        "6": [["xueshou","綠的火。拿這種火炒出來的菜，誰敢吃。"],["xueshou","那口棺材裡的東西，本座不想知道牠餓了多久。"]],
        "deep": [["xueshou","上路之前總該吃頓飽的。連個灶都沒有，不像話。"]],
      },
      fox: {
        "1": [["xueshou","這林子裡的狐狸，本座一隻都不動。肉是酸的。"],["player","你怎麼知道？"],["xueshou","……聽說的。字面上的意思。"]],
        "2": [["xueshou","本座砍了一根竹子做記號。哼，一回頭又長回去了。"]],
        "3": [["xueshou","溪裡有蝦。太小了，今晚先放過牠們。"],["player","那什麼時候抓？"],["xueshou","等長到本座手指這麼粗。到時候一隻都別想跑。"]],
        "4": [["xueshou","狐狸也替親人立墳，旁邊還種花。比總壇的人有心。"]],
        "5": [["xueshou","滿樹紅繩。來求的多，回來還願的少。這裡的主人脾氣好不了，本座懂。"]],
        "deep": [["xueshou","哼，這種天氣，麵團放三天都發不起來。"],["player","你不冷嗎？"],["xueshou","本座的手是熱的。……你的手拿來。凍壞了明天誰切菜。"]],
      },
      mech: {
        "1": [["xueshou","全是銅，全是鐵。又不吃飯，本座懶得理。"],["player","它們也不吃你啊。"],["xueshou","哼。不吃飯的，本座才不知道怎麼對付。"]],
        "2": [["xueshou","兩排銅人，跟總壇的護法一個樣。以前本座端菜經過，沒有一個敢看本座。"],["player","這些是真的不會看。"],["xueshou","……那還好一點。"]],
        "3": [["xueshou","三丈高的水車。拿來磨豆子，一天就夠全鎮喝豆漿。"],["player","你可別真的打這個主意。"]],
        "4": [["xueshou","火候穩了三百年，一點沒偏。哼，本座灶房裡都沒有這樣的爐子。"],["xueshou","檯上那個只做了一半。……菜做到一半給人叫走，那滋味本座知道。"]],
        "deep": [["xueshou","那座台子等著人坐上去。本座不坐。本座的位子在灶前面。"]],
      },
      sword: {
        "1": [["xueshou","這麼多好鋼，埋在這裡生鏽。拿一把回去剁骨頭，正合用。哼，說說而已。"],["player","那你手伸出去做什麼？"]],
        "2": [["xueshou","坑底有劍在叫。哼，刀放久了也這樣。本座的刀天天磨。"]],
        "3": [["xueshou","本座離開總壇那天，鍋洗了三遍才走。"],["player","捨不得？"],["xueshou","油太厚。……也有一點。"]],
        "4": [["xueshou","這把劍比人還高，切不了菜。插在這裡的人，哪裡是不要它了。"],["xueshou","崖邊有東西。站到本座後面。"]],
        "deep": [["xueshou","從這裡掉下去，一個都別想活。本座的意思是，看腳下。"],["player","你就不能直接說小心嗎？"],["xueshou","……小心。"]],
      },
      star: {
        "1": [["xueshou","本座以前待的地方，看不到天。星星有這麼多？"],["player","現在看得到了。"],["xueshou","……嗯。看久了脖子會痠。這個，總壇也沒人跟本座說過。"]],
        "2": [["xueshou","本座試過了，湖裡的東西撈不起來。哼。"],["player","難怪你袖子濕了。"],["xueshou","……風吹的。"]],
        "3": [["xueshou","腳下就是銀河，掉下去不知道落到哪裡。抓著本座的袖子。字面上的意思。"],["player","抓著了。"]],
        "4": [["xueshou","本座想在這裡擺一桌菜。"],["player","這麼高，誰端上來？"],["xueshou","你端。本座只管做。"],["xueshou","等台上那個東西走了再說。"]],
        "deep": [["xueshou","斷崖本座走過不少，沒見過底下會亮的。"],["player","你怕高？"],["xueshou","不怕。……本座只是不喜歡看得這麼清楚。"]],
      },
      hulao: {
        "1": [["xueshou","這裡死過很多人。本座的刀只見過豬羊的血。別站那麼遠，本座也不自在。"]],
        "2": [["xueshou","什麼煙本座都聞過。這一種不是燒東西的。"],["player","那是什麼？"],["xueshou","人氣到頭頂冒煙，就冒這種。你笑什麼，本座說真的。"]],
        "3": [["xueshou","四面都是牆，我們就站在鍋底。哼，本座還是頭一次給人當下鍋的料。"],["player","趁還沒蓋鍋蓋，快走吧。"]],
        "4": [["xueshou","哼，沒有人看，他還是一直舞。"],["xueshou","……本座做了二十年的菜，吃的人一句話都不說。本座上去看他一眼。"]],
        "deep": [["xueshou","讓人餓著肚子替自己賣命，算什麼主帥。本座最恨這種事。"]],
      },
      xia: {
        "1": [["xueshou","聽說這島上有桃子。一個不留。意思是，全部做成蜜餞。"],["player","那你在水裡洗什麼？"],["xueshou","手。做蜜餞先洗手。"]],
        "2": [["xueshou","太熟的做醬，還硬的切片曬乾。你負責搬。"],["player","就知道是我搬。"]],
        "3": [["xueshou","哼，跟紅麴水一個色。本座的手就是紅麴染的。"],["player","鎮上的人都以為那是……"],["xueshou","以為是什麼？哼，每個人都這樣以為。"]],
        "4": [["xueshou","這仙芝比總壇藥房裡的還好。池子裡有東西在動，先不摘。哼，算牠運氣好。"]],
        "deep": [["xueshou","殿頂開了個口，光照進來，沒有人。……這裡該有人彈琴才對。本座也不知道怎麼會想到這個。"]],
      },
      guixu: {
        "1": [["xueshou","這麼大一鍋水，底下沒火，可惜了。"],["player","船艙裡還有燈。"],["xueshou","灶上說不定還有飯。涼了很多年的飯。"]],
        "2": [["xueshou","哼，湯要是也往上流，本座就不用端了。"],["player","那客人得仰著頭喝。"]],
        "3": [["xueshou","本座看過的骨頭不少。這一根不知道從哪裡下刀。"],["player","你還真想過啊。"],["xueshou","廚子的毛病改不掉。"]],
        "4": [["xueshou","這燈塔的火還有人顧。很好。"],["xueshou","漩渦底下那個東西在翻身。本座煎魚翻面也這麼慢，翻快了會散。"]],
        "deep": [["xueshou","遠處有東西在呼吸。……本座不出聲，你也別出聲。"],["player","你這語氣好嚇人。"],["xueshou","本座是在說，怕。沒人教過本座怎麼說得好聽。"]],
      },
      jing: {
        "1": [["xueshou","鏡子裡的本座還在總壇的灶房，沒人敢嚐本座的菜。……現在有人敢了。"],["player","太鹹我還是會說。"],["xueshou","……說。說了本座就重做一盤。"]],
        "2": [["xueshou","連灶都在頭上。哼，湯會灑，本座不進去。"]],
        "3": [["xueshou","台上有個人不說話，光吃，吃完就走。……本座認得那個背影。"],["player","要不要叫住他？"],["xueshou","不用。他每次盤子都吃得很乾淨。本座今天才看到。"]],
        "4": [["xueshou","……如果那時候，本座先問一句好不好吃。哼，不聽了。"]],
        "deep": [["xueshou","全是白的。本座看了看手，還是紅的。哼，那就好。"]],
      },
      yunque: {
        "1": [["xueshou","沒有柴，沒有水，怎麼開灶？這種地方本座待不久。"],["player","你是說沒有灶房吧？"],["xueshou","哼。不生火的地方，怎麼住人。"]],
        "2": [["xueshou","本座不懂下棋。黑子都把白子逼到牆角了，最後一子偏不落。……哼。"],["player","你是不是笑了？"],["xueshou","本座沒有笑。"]],
        "3": [["xueshou","熬高湯也這樣，一滴一滴等。本座等得起。"],["player","最久等過多久？"],["xueshou","三天三夜。……端上去，一口就喝完了，一個字也沒說。"]],
        "4": [["xueshou","哼，從這裡看下去，沒有一棟樓有煙囪。"],["player","你看這個做什麼？"],["xueshou","本座到一個地方，先找煙囪。沒有煙囪就不用待。"]],
      },
      jie: {
        "1": [["xueshou","這個早晨，本座切的是同一塊肉，下刀的位置都一樣。有人對本座的日子動了手腳。"],["player","我們去把人找出來。"],["xueshou","找到了交給本座。本座的意思是，請他吃頓飯，問清楚。"]],
        "2": [["xueshou","哼，本座的菜沒人敢剩。"],["xueshou","是誰讓他們坐在這裡，不准走的？"]],
        "3": [["xueshou","本座翻了一本，是菜單。每一道本座都做過。"],["player","有寫好不好吃嗎？"],["xueshou","……有。旁邊有人寫了「好吃」，字很小。不是本座的字。"]],
        "4": [["xueshou","灶是冷的。……本座看不得冷灶。你等一下，先生個火。"],["player","這裡不是我們的客棧。"],["xueshou","都一樣。有灶就要有火。"]],
        "5": [["xueshou","出去以後，本座做一頓飯給你吃。吃完說實話。"],["player","好，一定說實話。"]],
      },
    },
    shiguang: {
      market: {
        "gate": [["shiguang","土地公廟的香爐裡有一支香，燒到一半了。"],["shiguang","香只會往下燒，不會長回去。我喜歡看這個。"],["player","那多站一會兒。"],["shiguang","嗯。再站一刻鐘，它會燒掉一寸。"]],   // v159：村口第一次同行
        "dock": [["shiguang","那位船家，魚簍裡二十三條魚，跟魚行的人說二十五條。"],["player","要不要過去說一聲？"],["shiguang","不用。魚行的人在重數了。"]],   // v159：碼頭第一次同行
        "1": [["shiguang","沙漏裡沒有夜市。這裡好多燈，好多聲音，我要一樣一樣記。"],["player","先吃串糖葫蘆，吃完再記。"],["shiguang","好。第一樣，糖葫蘆。"]],
      },
      river: {
        "1": [["shiguang","這條河一直往前流，沒有人把它翻回去。我喜歡這條河。"],["shiguang","月亮在水上碎成好多片。我數到第六十三片，水一晃又亂了。"],["player","明天晚上再來數，我陪{妳|你}。"]],
      },
      quarry: {
        "1": [["shiguang","這些石頭是一層一層壓出來的。沙漏裡的沙子，也是這樣堆。"]],
        "2": [["shiguang","礦車還停在軌道上。那些礦工走的時候，一定以為明天還會來。這種事我看過很多次。"]],
        "3": [["shiguang","這條河沒有聲音。岸邊的藍蘑菇一共十九朵。不是燈也會亮，我頭一回看到。"],["player","連蘑菇{妳|你}都要數？"],["shiguang","嗯。你會忘記。我數了，就有人記得是十九朵。"]],
        "4": [["shiguang","水晶有紫的，有青的。沙漏底下只有一種顏色。我以前不知道石頭可以長成這樣。"]],
        "5": [["shiguang","好熱。以前在沙漏底下看，看不出來會這麼熱。"],["shiguang","岩漿底下有東西在動。難怪鎮上的人每一年都說，不要下來這裡。"]],
        "deep": [["shiguang","岩漿一漲一落，四十一下，再從頭來。上一輪你也站在這塊石頭前面，站左邊。"],["player","那這次我站右邊。"],["shiguang","嗯。站右邊，頭一回。"]],
      },
      tomb: {
        "1": [["shiguang","埋在這裡的人，日子過完了就停在這裡。原來停下來是這個樣子。"]],
        "2": [["shiguang","樹後面有東西在看我們。躲著看的，不會出聲。我以前也在暗處看了很久。"],["player","{妳|你}這樣講我更毛了。"]],
        "3": [["shiguang","墳堆得很高，塔破了。鬼火七團，繞著墳飄，飄一圈又回到同一個地方。"]],
        "4": [["shiguang","沒有墓碑，沒有人記得名字。我想把土丘全部數完，有個數字也好。"],["player","我陪{妳|你}數。"]],
        "5": [["shiguang","石人石馬，一邊十二個。火把照不到盡頭。從沙漏底下看，沒有這麼長。"]],
        "6": [["shiguang","箱子很多，棺材只有一口。旁邊的火是綠的，靠近了也不暖。"],["shiguang","棺材裡面的東西，已經等了很久。聽動靜就聽得出來。"]],
        "deep": [["shiguang","河到這裡就停了。岸邊那艘船，青燈每一輪都亮著，船上每一輪都沒有人。這一輪也是。"]],
      },
      fox: {
        "1": [["shiguang","這片林子深夜才有，天一亮就不見了。到了晚上又會回來。"],["shiguang","你看，石燈籠一盞一盞亮起來了。林子知道我們來了。"]],
        "2": [["shiguang","竹子都長得一樣。我數到一百根就不數了，分不出哪一根數過。"],["player","{妳|你}也會迷路？"],["shiguang","嗯。在沙漏底下看，我以為我認得。走進來就不認得了。迷路還不錯。"]],
        "3": [["shiguang","狐火是藍的，不燙。溪水裡也有好多亮點，我撈了一下，手裡只有水。"]],
        "4": [["shiguang","月亮很大。每一座小墳前面都有花，有新的也有舊的。"],["shiguang","最左邊那一朵，是今天早上才放的。"]],
        "5": [["shiguang","有一條紅繩，上面沒有寫字。{P}，綁它的人，大概不知道要求什麼。"],["shiguang","我以前也是。"]],
        "deep": [["shiguang","雪地上一個腳印都沒有。上一輪你們踩的，也不在了。"],["shiguang","沒關係，路我記得。往左邊，先走到第三棵樹。"]],
      },
      mech: {
        "1": [["shiguang","齒輪轉一圈，又回到原來的地方。它們也出不去。"],["player","「也」？還有誰出不去？"],["shiguang","沒什麼。你聽，這塊石板踩下去，會喀一聲。"]],
        "2": [["shiguang","大殿自己在轉。銅人左邊十二個，右邊十一個，沒有一個看我。沒關係，我習慣了。"]],
        "3": [["shiguang","水推水車，水車推齒輪。原來整座地宮是從這裡開始轉的。"]],
        "4": [["shiguang","爐火還在燒。檯子上那件東西，只做了一半。"],["shiguang","做它的人，大概說了一句「等一下就回來」。"]],
        "deep": [["shiguang","齒輪都朝著這座圓台轉。上面每一輪都是空的。可是我不想讓你坐上去。"],["player","放心，我不坐。"]],
      },
      sword: {
        "1": [["shiguang","一把劍就是一個人留下來的。這麼多，有誰替他們數過嗎？"],["player","{妳|你}想數？"],["shiguang","想。有一些被雪蓋住了，今年數不完。"]],
        "2": [["shiguang","坑裡的劍我數不到底。霧裡面有聲音，隔很久才響一聲。是在問還有沒有人在。"]],
        "3": [["shiguang","池子裡的水不動。手伸進去，它會繞過你的手指。"],["player","手這麼冰，快拿出來。"],["shiguang","等一下。……它繞過去又合起來了。沒有痕跡。"]],
        "4": [["shiguang","這把劍比你高，插在崖邊很久了。"],["shiguang","旁邊有東西守著它。守了多久我也數不出來。"]],
        "deep": [["shiguang","劍尖全都朝上，風一吹就響。這一輪的風比上一輪大。{P}，踩我的腳印走。"],["player","好，踩{妳|你}的腳印。"]],
      },
      star: {
        "1": [["shiguang","星星的光要走很久很久，才照得到這裡。我也是。"]],
        "2": [["shiguang","湖裡的星星比天上多。天上的一百零八顆我數過。湖裡的一直晃，數不完。"]],
        "3": [["shiguang","這條河流得很慢。{P}，我有點害怕。害怕，我也是頭一回。"],["player","抓著我的手，慢慢走過去。"],["shiguang","好，抓緊了。謝謝你。"]],
        "4": [["shiguang","銀河從頭頂上流過去。台子上那個圓儀也在轉，轉一圈要很久。"],["shiguang","台子上還有一個東西在等我們。鎮上的人說，牠是跟著流星掉下來的。"]],
        "deep": [["shiguang","天河到這裡就斷了，水變成光往下掉。石頭上的爪痕，這一輪比上一輪多了兩道。"]],
      },
      hulao: {
        "1": [["shiguang","他們還在打一千年前的那場仗，不知道早就打完了。一直做同一件事，停不下來。這個我懂。"]],
        "2": [["shiguang","這把火燒了一千年。一千年有多長，我知道。沒有人來，它還是每天晚上都亮。"]],
        "3": [["shiguang","四面都是牆，上面只有一塊天。牆上的弩二十四架，弦都繃著。我們走快一點吧。"],["player","{妳|你}也會緊張？"],["shiguang","會啊。它們會不會自己動，我沒有看過。"]],
        "4": [["shiguang","樓上有一個人在舞戟。每一晚都舞，沒有人看。今年有我們看。"],["player","那就看他舞完再上樓。"]],
        "deep": [["shiguang","帥案上沒有令箭，帳裡沒有糧草，每一輪都是這樣。坐在帳子裡的那一個，一直在等人送來。"]],
      },
      xia: {
        "1": [["shiguang","晚霞不散，這一天就不算過完。住在這裡不用數日子。"],["shiguang","海浪是桃紅色的。我脫了鞋子踩進去，海水是溫的。"],["player","感覺怎麼樣？"],["shiguang","很舒服。這個要在冊子裡記兩行。"]],
        "2": [["shiguang","桃子有拳頭那麼大，花不會謝。我比較想看它落下來，一次就好。"]],
        "3": [["shiguang","石階一百四十級，很滑。{P}，你走裡面。"]],
        "4": [["shiguang","仙芝會發光。水底下有東西在繞圈子，我數到十二，牠剛好游完一圈。"]],
        "deep": [["shiguang","正殿裡沒有人。以前每一輪，這裡都有琵琶聲。這一輪，彈曲子的那個人不在這裡了。"],["player","彈琵琶的那個人……是不是到人間去了？"],["shiguang","嗯。這樣比較好。一個人在這裡，彈太久了。"]],
      },
      guixu: {
        "1": [["shiguang","海水流下去就不見了。沙子流下去還會再翻回來。你覺得哪一種比較好？"],["player","不知道。{妳|你}呢？"],["shiguang","以前覺得翻回來比較好。現在我不確定了。"]],
        "2": [["shiguang","整座宮殿倒掛在頭上，珊瑚燈三十六盞。倒過來的東西我看過，沒看過這麼漂亮的。"]],
        "3": [["shiguang","這條鯨魚游了很久，才停在這裡。骨頭上長滿了會發光的海藻，不會太暗。"]],
        "4": [["shiguang","海若一直守著的，就是塔上這一盞燈。"],["shiguang","漩渦底下有東西在翻身。很慢，隔很久才翻一次。"]],
        "deep": [["shiguang","水到這裡就不動了。很遠的地方有東西在呼吸，一下，拉得很長。牠每一輪都在，比我還安靜。"]],
      },
      jing: {
        "1": [["shiguang","我照這面鏡子，裡面是空的。我的日子才剛開始過，還沒有事可以後悔。"],["player","那不是很好嗎？"],["shiguang","嗯。鏡子裡有很多個你，每一個我都想看一下。"]],
        "2": [["shiguang","我在沙漏底下看客棧，看了一千多年。看到的跟這個有點像。"]],
        "3": [["shiguang","台上那個人一直演同一段。有一句話，他當年沒有說出口。"],["shiguang","我每一年走進客棧，也有一句話沒有說出口。"]],
        "4": [["shiguang","鏡子都裂了。裡面的人一直說「如果那時候」，說了四百多遍。我沒有數完。"]],
        "deep": [["shiguang","一片白，沒有東西可以數。{P}，你叫我一聲好不好？我怕待久了會忘記我是誰。"],["player","拾光。"],["shiguang","嗯，我還在。……這個名字是你取的，要你叫才算數。"]],
      },
      yunque: {
        "1": [["shiguang","天闕我從沙漏底下看過。那時候燈就沒有人點了。"],["shiguang","一級一盞燈，一千盞，我數過。台階很乾淨，有人天天掃。"]],
        "2": [["shiguang","這盤棋還沒下完。我把它畫進冊子裡了，每一輪都對一遍，沒有人動過。"],["player","冊子裡還記了什麼？"],["shiguang","很多，都是你沒看過的。明年拿給你看。"]],
        "3": [["shiguang","漏壺大多乾了。還在滴的那幾個，有人每天晚上來添水。我以前以為，只有我一個人在數時間。"]],
        "4": [["shiguang","這座樓還是空的，跟上一輪一樣。"]],
      },
      jie: {
        "1": [["shiguang","這些碎掉的日子，每一片我都數過。路我認得，我走前面。"],["shiguang","每一扇門後面都是一月初一。每一年那一天，我都站在客棧門口，等你問我叫什麼名字。"]],
        "2": [["shiguang","每一輪的客人都坐在這裡。我認得他們，他們不認得我。今年不一樣，你知道我是誰。"],["player","明年我也記得。"],["shiguang","嗯。那我等明年。"]],
        "3": [["shiguang","一輪一本。書脊上沒有字，沒有人記得該寫什麼。裡面的事我都記得，可以念給你聽。"]],
        "4": [["shiguang","灶是冷的，桌子每一張都有人擦過。有人在等大家回來。"]],
        "5": [["shiguang","砂快流完了。那一年年底，我一個人坐在這裡，看著它自己翻過去。"],["player","再看到它，會怕嗎？"],["shiguang","不怕。這一次你在旁邊。"]],
      },
    },
  },
  // 特殊組合（那幾位都在隊伍裡、到了那一層才觸發，每組一次）
  combo: [
    { key: "a_market_sugar", ids: ["yaoguang","jinling"], area: "market", floor: "1", place: "桃溪夜市",
      lines: [["yaoguang","金鈴，那個人用糖在石板上畫畫。『糖畫』是可以吃的畫嗎？"],["jinling","哼，能吃。這攤的糖熬過頭了，顏色這麼深，一定苦。"],["yaoguang","可是那條龍好漂亮呀。"],["jinling","喂，不准用那種眼神看我。老闆，勺子借我，糖錢照付！"],["narr","金鈴重新熬了一小鍋糖，熬到顏色對了才下勺，在石板上畫了一顆七個角的星星。"],["yaoguang","星星是甜的耶。這種時候要說『謝謝招待』，對嗎？"],["jinling","不、不是特地畫給妳的！糖剛好剩下來而已。"]] },
    { key: "a_market_fortune", ids: ["xuan","jiu"], area: "market", floor: "gate", place: "桃溪村口",   // v141：算命攤搬到村口
      lines: [["xuan","少掌櫃你看，那個算命攤掛著「鐵口直斷」！好大的口氣，貧道去跟他切磋一卦！"],["jiu","呵，小道士，{你}上次算今天放晴，奴家可是淋了一路的雨。"],["xuan","那、那是天意難測！"],["jiu","那{你}算算奴家幾歲。算對了，請{你}吃烤串。"],["xuan","咳，貧道可不是為了烤串。看妳的面相，二十出頭！"],["jiu","呵呵，{你}就差了四百八十年左右。這話奴家愛聽，烤串照請。"],["narr","玄塵拿著烤串，扳著指頭算了又算，吃到只剩竹籤，還是沒弄懂自己算對了沒有。"]] },
    { key: "a_market_scale", ids: ["mo","shenyan"], area: "market", floor: "1", place: "桃溪夜市",
      lines: [["mo","掌櫃，在下方才買了一斤栗子，提在手裡總覺得輕了一些。"],["shenyan","哪一攤？"],["mo","沈捕快且慢。在下借隔壁攤的秤重秤過了，一斤大約少一兩半。"],["shenyan","嗯，有憑據了。這一筆記他頭上。"],["narr","沈硯走到攤子前面一站，還沒開口，攤主自己多抓了兩把栗子放進袋裡。"],["mo","古人說不怒而威，今日算是見識了。多出來的這些栗子，還是熱的。"]] },
    { key: "a_river_shrimp", ids: ["lian","qiushui"], area: "river", floor: "1", place: "桃溪河畔",
      lines: [["lian","秋水，今晚月亮好亮喔。是不是比較好撈蝦呀？"],["qiushui","不好撈。太亮了，蝦會躲。"],["lian","咦……那阿蓮明天的醉蝦怎麼辦呀。"],["qiushui","我哥說，蝦躲在石頭的影子裡。翻背光那一面。"],["narr","阿蓮照著翻開幾塊石頭，塊塊底下都有蝦，蹦得水花濺了一臉。"],["lian","真的有耶！秋水，明天第一盤醉蝦給妳留著喔。"],["qiushui","……嗯。我那盤酒少一點。"]] },
    { key: "a_river_water", ids: ["aishan","miao"], area: "river", floor: "1", place: "桃溪河畔",
      lines: [["aishan","哈哈！這麼多水就這麼白白流過去，也沒人看著！在沙漠裡，這得派人守！"],["miao","吶，水草說{你}好吵喔。它們在睡覺。"],["aishan","水草會說話？那妳問問它們，天天泡在水裡是什麼滋味？"],["miao","它們說沒有滋味呀。{你}天天吸氣，有滋味嗎？"],["aishan","哈哈！也對，我在沙漠裡天天想水，到了你們這裡，三天就忘了！"],["miao","吶吶，它們又說了，{你}要是想泡，旁邊還有位子喔。"],["narr","艾山脫了鞋，兩隻腳往溪裡一泡，哈哈大笑。水草大概又被吵醒了。"]] },
    { key: "a_river_boil", ids: ["yan","baizhi"], area: "river", floor: "1", place: "桃溪河畔",
      lines: [["yan","這段水不錯。裝一壺回去泡茶。"],["baizhi","不准喝生水。上游有人洗衣服，還有牛。"],["yan","會煮。"],["baizhi","煮到滾透，至少滾一盞茶的工夫。"],["yan","水太滾，茶葉會燙傷。"],["baizhi","滾透了放涼一點。茶葉沒事，{你}的肚子也沒事。"],["yan","……還行。"]] },
    { key: "a_quarry_cart", ids: ["tie","shan"], area: "quarry", floor: "2", place: "廢棄礦坑",
      lines: [["tie","少掌櫃你看，礦車裡還有沒運走的礦石！我爹說這種帶紅斑的含鐵最多！"],["shan","先別進去。裡頭那根樑不對勁。"],["tie","哪裡不對勁？看起來好好的啊！"],["shan","爛了，敲起來是空的。俺走鏢住過多少破廟，這聲音俺曉得。"],["tie","那怎麼辦，我想要那車礦石啊……"],["shan","礦車還在鐵軌上，俺從這頭拉。妳站著別動。"],["narr","鐵山找了條繩子套住礦車，腳蹬著石壁，把整台車拖了出來。姜鐵兒抱著礦石，嘿嘿笑個不停。"]] },
    { key: "a_quarry_mushroom", ids: ["miao","baizhi"], area: "quarry", floor: "3", place: "地底暗河",
      lines: [["miao","吶，這些蘑菇會發光耶！它們說自己叫「藍燈籠」！"],["baizhi","不准用手摸。顏色越亮的越毒。"],["miao","它們說才沒有！只是不好吃，吃了舌頭會麻一整天。"],["baizhi","……舌頭會麻？再問一次。是麻，不是痛？"],["miao","是麻喔。它們說問兩次很煩。"],["baizhi","那就能入藥。替我跟它們說，我只採老的，小的留著長。"],["narr","白芷採了一小包。青苗說，蘑菇們覺得這個大夫還算講理。"]] },
    { key: "a_quarry_naan", ids: ["aishan","jinling"], area: "quarry", floor: "5", place: "熔岩深淵",
      lines: [["aishan","哈哈！跟沙海的正午一樣熱！我帶了麵團，往這塊石頭上一貼，就是饢！"],["jinling","笨蛋，石頭上都是灰，烤出來{你}敢吃？"],["aishan","我們那邊的饢坑裡也有灰，拍一拍就好了！"],["jinling","哼，至少拿水擦過再貼。還有，{你}麵團擀太厚了，中間不會熟。"],["aishan","那妳來擀！"],["jinling","我、我是看不下去，才不是要幫{你}。"],["narr","熱石頭烤出來的饢外脆內軟。金鈴嘴上說火候勉強，說完，第二塊也吃光了。"]] },
    { key: "a_tomb_tale", ids: ["ruyan","xuan"], area: "tomb", floor: "1", place: "墓園入口",
      lines: [["ruyan","話說這座牌坊底下，每逢起霧的夜裡，就有人聽見背後傳來腳步聲……"],["xuan","柳、柳如煙！不要在這種地方說書啦！"],["ruyan","嘻，小道長不是下山捉妖的嗎？還怕一段書？"],["xuan","貧道才不怕！是妳一說，貧道這脖子就老想往後轉！"],["ruyan","那說個好笑的。從前有個道士上山捉妖，先給自己的影子嚇了一跳……"],["xuan","這個也不准說！"],["narr","兩人一路吵著走過牌坊。霧裡要是真有什麼，這會兒也嫌吵，不肯出來了。"]] },
    { key: "a_tomb_horse", ids: ["lubu","mo"], area: "tomb", floor: "5", place: "將軍陵墓",
      lines: [["lubu","哈哈哈！這石馬，腿細背短，上了戰場跑不出三里！"],["mo","溫侯，石馬是立給後人看的，不必真的跑。"],["lubu","哼。旁邊這塊碑寫的什麼？字太小，吾懶得看。"],["mo","字磨掉了大半，在下只認得出「鎮北」和「守關」，餘下是陪葬的清單。"],["lubu","……守關啊。一輩子守著一個地方，吾以前看不起這種人。"],["mo","那現在呢？"],["lubu","現在？吾天天在同一間客棧端盤子！哈哈哈！這匹石馬吾不笑它了！"]] },
    { key: "a_tomb_eyes", ids: ["lian","shan"], area: "tomb", floor: "2", place: "陰森幽林",
      lines: [["lian","鐵、鐵山，樹後面是不是有東西在看我們……"],["shan","有。兩隻貓頭鷹。"],["lian","這麼暗，{你}怎麼看得出來呀……"],["shan","夜鏢走多了就曉得。眼睛會反光的多半是鳥獸。不反光的，俺才停下來。"],["lian","……那現在有不反光的嗎？"],["shan","沒有。走俺後面，饅頭籃子抓好。"],["narr","阿蓮抓緊籃子跟了上去。走出林子一數，饅頭少了兩個，鐵山的嘴角有屑。"]] },
    { key: "a_fox_marks", ids: ["qing","jiu"], area: "fox", floor: "2", place: "迷霧竹林",
      lines: [["qing","放心！我每走十步就在竹子上刻一道，絕對不會迷路！"],["jiu","呵，小劍修，回頭看看{你}刻的記號還在不在。"],["qing","咦？記號呢？我明明刻了十二道！"],["jiu","這竹林布了青丘障眼法。外人刻的記號，不是轉眼癒合，就是自己挪了位子，再多出幾道假的。你們人類那一套，在這裡不管用。"],["qing","那、那要怎麼走出去啊！"],["jiu","跟著奴家走。帶路錢一壺酒，記{你}帳上。"],["qing","帶個路也要算錢喔！好啦，一壺就一壺！"]] },
    { key: "a_fox_source", ids: ["ruyan","xiefu"], area: "fox", floor: "3", place: "狐火溪谷",
      lines: [["ruyan","相傳這溪谷裡的每一團狐火，都是一隻狐狸沒來得及說完的話。"],["xiefu","記錄中。請問，出處？"],["ruyan","嘻，出處就是我。剛剛才編的。"],["xiefu","收到。標記為「未經查證」。另外報告，狐火，溫度與溪水相同，不能煮菜。"],["ruyan","{你}量過了？不燙手的火，{你}不覺得比較像一句話嗎？"],["xiefu","……分析中。謝夫，無法反駁。標記改為「可能」。"],["narr","柳如煙把這一段記進本子裡，連回目都起好了。"]] },
    { key: "a_fox_moon", ids: ["mo","yaoguang"], area: "fox", floor: "4", place: "月下狐冢",
      lines: [["mo","這麼大的月亮，在下生平僅見。古人說「月是故鄉明」，不知青丘的狐仙是否也這樣想。"],["yaoguang","白墨，你們寫了好多月亮的詩，月亮自己知道嗎？"],["mo","這……在下沒有想過。依您在天上所見，月亮知道嗎？"],["yaoguang","知道喔。每次聽到都很得意，就會亮一點。"],["mo","難怪中秋的月亮特別亮。那一晚唸詩的人也特別多。"],["yaoguang","嗯！那{你}唸一首好不好？"],["narr","白墨唸了一首。月亮有沒有變亮很難說，石狐像旁的白花倒是又開了幾朵。"]] },
    { key: "a_mech_steps", ids: ["qing","lubu"], area: "mech", floor: "1", place: "機關迴廊",
      lines: [["qing","噓！這種石板要用輕功，提一口氣，足尖一點就過去。看我的，沒聲音吧！"],["lubu","哈哈哈！吾走路從來不躲，幾塊石板算什麼！"],["narr","呂布大步踩過去，石板「喀、喀、喀」一路陷下去，牆上的齒輪全都轉了起來。"],["qing","{你}把整條迴廊都吵醒了啦！"],["lubu","吵醒了又如何！吾倒要看看，是它的機關多，還是吾的步子多！"],["qing","欸，什麼事都沒有？{P}，我剛剛是不是白小心了？"],["player","齒輪還在轉，別說得太早。你們兩個都走我後面。"]] },
    { key: "a_mech_witness", ids: ["shenyan","xiefu"], area: "mech", floor: "2", place: "齒輪大殿",
      lines: [["shenyan","兩排銅人。左邊十二個，右邊十一個，少一個。"],["xiefu","報告。缺少的一個，三百年前送修，尚未歸還。"],["shenyan","誰送的？送去哪裡？"],["xiefu","主人送的。送往工坊。謝夫當時在場，看見了。"],["shenyan","嗯，有人證。結案。"],["xiefu","請問，「結案」之後，謝夫可以繼續走了嗎？已被盤問，兩句。"],["shenyan","……可以。多謝{你}配合。"]] },
    { key: "a_mech_master", ids: ["xiefu","yan"], area: "mech", floor: "4", place: "偃師工坊",
      lines: [["xiefu","請問。主人笑的時候，是什麼聲音？謝夫的紀錄裡，沒有。"],["yan","……他在{你}面前不笑？"],["xiefu","主人教菜的時候，不笑。紀錄：嘆氣，兩千零四次。"],["yan","喝了酒就笑。很吵，跟水燒開了沒人管一樣。"],["xiefu","收到。已記錄。"],["yan","有一次酒喝到一半，他忽然站起來，說家裡有人留著飯菜等他，太晚回去不像話。"],["yan","他欠我那壺酒，就是那天欠的。"],["xiefu","……那一天的晚膳，是蘿蔔湯。主人，喝了三碗。"],["narr","劍無歸撿起地上的一張圖紙，拍掉灰，放回桌上。謝夫把那張圖紙的四個角壓平了。"]] },
    { key: "a_mech_wheel", ids: ["tie","yan"], area: "mech", floor: "3", place: "千機水閘",
      lines: [["tie","好大的水車！泡在水裡轉了三百年，軸居然一點都沒鏽！這是什麼鐵啊！"],["yan","不是鐵。是銅，摻了別的。"],["tie","{你}怎麼知道？{你}又不打鐵！"],["yan","聽的。劍也一樣，料子不同響得就不同。"],["tie","那摻了什麼，{你}聽得出來嗎？我想學！"],["yan","聽不出來。……這得打鐵的去敲。"],["tie","嘿嘿，這是在誇我對吧！我回去就開爐試！"]] },
    { key: "b_sword_snow", ids: ["moyu","aniu"], area: "sword", floor: "1", place: "劍冢山道",
      lines: [["aniu","少、少掌櫃，這雪好響！俺走一步就嘎吱一聲！"],["moyu","……{你}太吵了。山上的東西都聽見了。"],["aniu","可俺揹了三個人的行李，腳重啊……"],["moyu","踩我的腳印。那裡的雪壓實了。"],["aniu","真的不響了！可是墨羽，{你}的腳印好小，俺只踩得進半隻腳！"],["moyu","……那{你}就踮著。"],["narr","阿牛踮著腳走完了整條山道，行李一件也沒掉。"]] },
    { key: "b_sword_redhands", ids: ["qiushui","xueshou"], area: "sword", floor: "3", place: "洗劍池",
      lines: [["xueshou","哼。連洗劍的水，也洗不掉本座手上的顏色。"],["qiushui","……洗不掉。那是紅麴。"],["xueshou","……妳不怕？一般人看到這雙手，都以為是別的。"],["qiushui","我爹醃魚也用紅麴。他的手會紅一整個冬天。"],["xueshou","本座要把妳爹的醃魚帶走。意思是，本座想買一罈。"],["qiushui","好。算{你}便宜一點。"]] },
    { key: "b_sword_snowtea", ids: ["sunpo","yan"], area: "sword", floor: "4", place: "劍心崖",
      lines: [["sunpo","哎喲，這崖上的雪真乾淨。乖孫，幫婆婆裝一壺，回去煮茶。"],["yan","雪水太寒，煮出來澀。"],["sunpo","喲，{你}猜四十年前婆婆怎麼煮？雪水先擱一夜，再用小火慢慢燒。"],["yan","……擱一夜。沒試過。"],["sunpo","哎喲，{你}在這山上住了三百年，守著這麼好的雪，都沒試過？"],["yan","明天照這個法子泡一壺。妳喝過再說。"],["narr","劍無歸把那壺雪接過去自己提著，一路上沒讓別人碰。"]] },
    { key: "b_star_sago", ids: ["tiangu","zhongwan"], area: "star", floor: "2", place: "星墜湖",
      lines: [["tiangu","嘻嘻，你們看這座湖，像不像一大鍋剛煮好的酒釀圓子？"],["zhongwan","……酒釀圓子是什麼？"],["tiangu","小湯圓呀，一顆一顆白白胖胖，泡在甜湯裡，滑滑嫩嫩的喔！"],["zhongwan","湖裡的是星星。星星……也是甜的嗎？"],["tiangu","這我就不曉得了。回去煮一碗給妳，妳自己比比看嘛！"],["zhongwan","第一次有人煮東西讓我比。酒釀圓子。……我記住了。"]] },
    { key: "b_star_beat", ids: ["guqu","xiaoqi"], area: "star", floor: "3", place: "天河棧道",
      lines: [["xiaoqi","鏘鏘！少掌櫃看好了，我可以閉著眼睛走完這條棧道！……好啦，走十步。"],["guqu","請等一下。{你}剛才那幾步踩在白玉上，很好聽。"],["xiaoqi","欸？走路也有好不好聽的喔？"],["guqu","有。三步輕，一步重，剛好一個拍子。可以請{你}再走一次嗎？"],["xiaoqi","嘿嘿，早說嘛！那我走慢一點，讓{你}聽清楚！"],["narr","小七睜著眼睛，規規矩矩來回走了三趟。顧曲在旁邊，拿手指跟著打拍子。"]] },
    { key: "b_star_seventh", ids: ["hailao","yaoguang"], area: "star", floor: "4", place: "摘星台",
      lines: [["hailao","哈哈哈！這台子好，星星看得一清二楚！老子在海上大半輩子，全靠北斗認路！"],["yaoguang","北斗……那{你}認得北斗的第七顆星嗎？"],["hailao","當然認得！今年怪了，斗柄尾巴那顆不見了，老子還當自己眼花。"],["yaoguang","沒有眼花喔。那一顆是我，我掉下來了。"],["hailao","妳？妳掉下來了？那老子以後出海看哪裡！"],["yaoguang","看客棧呀。我每天晚上都在那裡。"]] },
    { key: "b_hulao_names", ids: ["lubu","huiming"], area: "hulao", floor: "1", place: "古關殘道",
      lines: [["huiming","阿彌陀佛。貧僧打算沿路替這裡的亡魂念經。呂施主在這裡待過，有沒有哪一位，要貧僧指名念的？"],["lubu","……多得很。跟著吾出關的，吾叫得出名字的不到一半。"],["huiming","那就先念叫得出來的。"],["lubu","老魏，替吾牽馬的。還有個小兵，都叫他二郎，守夜老是偷吃馬料裡的黑豆。"],["huiming","貧僧記下了。叫不出名字的，貧僧就念「跟著呂施主出關的各位」，他們聽得懂。"],["lubu","……哼。順便也替吾念一份。"],["huiming","施主早上才吃了三碗飯，這一份先欠著。"],["lubu","哈哈哈！好！先欠著！"]] },
    { key: "b_hulao_porridge", ids: ["huiming","xueshou"], area: "hulao", floor: "2", place: "烽火台",
      lines: [["huiming","阿彌陀佛。這荒原上的亡魂喊了一千年，貧僧想替他們念一段經。"],["xueshou","念經太慢了。本座要讓他們全部閉嘴。"],["huiming","施主，他們都是亡魂了，怕是沒法再死一次。"],["xueshou","本座的意思是，煮一鍋粥供在這裡。當兵的餓了才會喊個沒完。"],["huiming","善哉。那貧僧念經，施主煮粥。這烽火不燙手，生不了灶，貧僧先去撿些柴來。"],["narr","粥香飄過荒原。遠處列陣的喊聲，一排一排低了下去。"]] },
    { key: "b_hulao_tiptoe", ids: ["hongxiao","moyu"], area: "hulao", floor: "3", place: "甕城",
      lines: [["hongxiao","看什麼？從進甕城開始，{你}就一直盯著我的腳。"],["moyu","……妳走路沒有聲音。"],["hongxiao","哈？"],["moyu","這裡是碎石地。……獵戶要練十年，才走得成這樣。"],["hongxiao","哼，跳舞的都是腳尖先著地，練不好要挨竹板，誰跟{你}慢慢練十年。"],["moyu","……前面有東西在睡。妳走前面。"],["hongxiao","想得美，叫姑奶奶替{你}探路？……就這一次。"]] },
    { key: "b_xia_cloudroot", ids: ["laohuai","miao"], area: "xia", floor: "2", place: "蟠桃仙林",
      lines: [["laohuai","怪了，怪了。這桃樹長在雲上，底下沒有土。老頭子種了一輩子樹，沒見過。"],["miao","吶，樹說它不用土喔。它喝晚霞！"],["laohuai","喝晚霞……那它結的果子甜不甜？"],["miao","它說很甜喔！可是都沒有蜜蜂來，它有一點寂寞。"],["laohuai","好，好。沒有蜜蜂就得靠人授粉。妳替老頭子問問它，花肯不肯讓人碰。"],["narr","槐伯拿了一枝軟毛筆，踮著腳，一朵一朵替桃花授粉。桃樹沙沙響，青苗說它在笑。"]] },
    { key: "b_xia_falls", ids: ["guqu","hongxiao"], area: "xia", floor: "3", place: "飛霞瀑",
      lines: [["hongxiao","石階又寬又平，後頭一整片金紅的瀑布。哼，比哪個戲台都像樣。"],["guqu","妳想在這裡跳嗎？我在這座島上彈了三百年琴，還沒替人伴過舞。"],["hongxiao","多事，我又沒說要跳。……快的曲子{你}會彈嗎？"],["guqu","在天上只彈慢的。不過瀑布是快拍，我跟著它彈。"],["hongxiao","……那就跳一半。{你}錯一拍，我馬上停。"],["narr","顧曲一拍也沒有彈錯。說好只跳一半，紅綃收袖的時候，一整支都跳完了。"]] },
    { key: "b_guixu_wrecks", ids: ["hailao","haire"], area: "guixu", floor: "1", place: "沉船墳場",
      lines: [["hailao","這條是福船，龍骨斷在第三艙。那條是沙船，桅杆是被風扭斷的。唉。"],["haire","嗯。福船上十九個人，沙船上六個人。"],["hailao","那船上的人呢？"],["haire","都上岸了。名字在我的名冊上。"],["hailao","哈哈哈！好！船沉了再造，人上了岸就好！回去老子請妳喝酒！"],["haire","我不太會喝。……不過可以坐著，聽{你}講這些船。"]] },
    { key: "b_guixu_whale", ids: ["huiming","qiushui"], area: "guixu", floor: "3", place: "鯨骨迴廊",
      lines: [["huiming","阿彌陀佛。這麼大一頭鯨，不知道在這裡躺了多少年。"],["qiushui","骨頭上長滿了海藻。小魚都躲在裡面。"],["huiming","施主看得仔細。貧僧只看到一副白骨，正想替牠念往生咒。"],["qiushui","我爹說，大魚死了會養活一整片水。"],["huiming","善哉。那這段經改念給小魚聽，祝牠們長胖一點。"],["qiushui","……長胖了，我來撈。"],["huiming","……阿彌陀佛，貧僧沒聽見。"]] },
    { key: "b_guixu_names", ids: ["sunpo","haire"], area: "guixu", floor: "4", place: "海眼燈塔",
      lines: [["sunpo","孩子，妳一個人待在這座塔上，把救起來的人一個一個都記下來了？"],["haire","嗯。四千一百二十七個人，都在名冊上。"],["sunpo","哎喲，婆婆開了大半輩子茶館，也才記得幾百個客人愛喝什麼茶。"],["haire","我只記了名字。他們愛喝什麼，我不知道。"],["sunpo","那還不簡單。往後有人上門，妳報名字，婆婆報茶，咱們湊成一本嘍。"],["haire","……湊成一本。好。"]] },
    { key: "b_jing_count", ids: ["mohui","aniu"], area: "jing", floor: "1", place: "碎鏡長廊",
      lines: [["aniu","少、少掌櫃！鏡子裡有好多個俺！一個、兩個……俺、俺數不過來！"],["mohui","不用數。只有一個是{你}。"],["aniu","可每一個都長得跟俺一樣啊！哪一個才是？"],["mohui","揹著行李、肚子在叫的那一個。鏡子裡的人不會餓。"],["aniu","真的呢！只有俺的肚子在叫！嘿嘿，莫回{妳|你}好厲害！"],["mohui","不算厲害。我以前就是掛在牆上的那一邊。"]] },
    { key: "b_jing_ship", ids: ["hailao","qiushui"], area: "jing", floor: "1", place: "碎鏡長廊",
      lines: [["qiushui","{你}那面鏡子裡的船，沒有靠岸。"],["hailao","妳怎麼看得出來？"],["qiushui","船頭沒點燈。要靠岸的船會先點燈。"],["hailao","……好利的眼睛。"],["qiushui","我這一面也有一條。很小，也沒點燈。"],["narr","兩個人站在鏡子前面，誰也沒問對方船上是誰。"],["hailao","走吧。前面路窄，老子走前頭，隔一會兒喊妳一聲。"],["qiushui","嗯。起霧的時候，我爹也這樣喊我們。"]] },
    { key: "b_jing_tree", ids: ["laohuai","shiguang"], area: "jing", floor: "2", place: "倒影城",
      lines: [["laohuai","你們看，這間倒過來的客棧，後院那棵老桃樹根朝著天。可憐，可憐。"],["shiguang","樹枝也少。真的那棵有四十七根大枝，這一棵我數到四十根就沒了。"],["laohuai","{妳|你}這孩子，連樹枝都數？"],["shiguang","每一年都數。每一年都不太一樣。"],["shiguang","倒影城這一棵，哪一輪來看都是四十根，一根也沒多過。"],["laohuai","那還是咱們後院那棵好。一年長一圈，慢是慢，年年都在長。"]] },
    { key: "b_yunque_stairs", ids: ["xiaoqi","tiangu"], area: "yunque", floor: "1", place: "雲階千級",
      lines: [["xiaoqi","嘿嘿，一千級算什麼！我倒立著用手走上去給你們看！……好啦，先走五十級。"],["tiangu","哼，{你}真走完五十級，我請{你}喝三碗紅豆湯！"],["xiaoqi","好嘞！……哎呀，等等，每一級台階上都放著一盞燈耶，都沒點。"],["tiangu","真的耶。那{你}倒立著，腳一晃不就把人家的燈踢下去了？"],["xiaoqi","……那我用腳走好了。踢翻人家的燈會倒楣。"],["tiangu","嘻嘻，算{你}識相。紅豆湯還是請{你}，一碗喔。"]] },
    { key: "b_yunque_thunder", ids: ["qiushui","hailao"], area: "yunque", floor: "2", place: "九霄雷閣",
      lines: [["qiushui","要打雷了。我們家的規矩，打雷不出船。"],["hailao","放屁！老子雷雨天照樣出海，雷公見了破浪號都要繞路！"],["narr","話才說完，旁邊柱子上的閃電「啪」地一響，海老大整個人跳了起來。"],["qiushui","……{你}剛才說雷公會繞路。"],["hailao","繞路？哼。……那是老子腳滑！這地板擦得太亮了！"],["qiushui","嗯。我穿草鞋也會滑。"]] },
    { key: "b_yunque_drip", ids: ["zhongwan","shiguang"], area: "yunque", floor: "3", place: "漏刻長廊",
      lines: [["zhongwan","……上回來添滿的水，這幾只還在滴。"],["shiguang","這一只滴得最慢，七息才一滴。我數過了。"],["zhongwan","……數過了。{妳|你}也喜歡數東西嗎？"],["shiguang","等得久的時候，數著數著就不覺得久了。"],["zhongwan","我以前光會聽。一滴又一滴，越聽越久。"],["shiguang","下次一起數吧。兩個人數，我還是頭一回。"],["zhongwan","……一起數。我記住了。"]] },
  ],
  // 帶著頭目愛吃的菜走到牠的地點：地區.樓層序號 → 句子
  // 同一層換一套話（Travel52.seg）：條件成立就改播這一套。支線做完了、人已經（還沒）來客棧、或這一輪是自己找上門的
  alt: {
    "lian.sword.1": [() => MateQuest.done('lian'), [["lian","這麼多劍，一把一把插著。阿蓮還是覺得菜刀最好用。"],["lian","這些劍都生鏽了喔。阿蓮也有把刀，收著好久沒碰。……還好，後來拿出來磨了。"],["player","現在天天拿它切菜。"],["lian","嗯！爹要是看到，準說阿蓮切得太厚。"]]],
    "shan.jing.3": [() => MateQuest.done('shan'), [["shan","俺也有句話，欠了人家十一年。說出口那天，腿軟得比上船還厲害。"],["player","你到底還是說了。"],["shan","嗯，說了。……台上這位兄弟，俺真想推他一把。"]]],
    "ruyan.jing.3": [() => MateQuest.done('ruyan'), [["ruyan","我也有一折戲，從前說來說去，就是說不完。"],["player","現在呢？"],["ruyan","後來師姊替我把下半句補上了。……台上這一位，師姊還沒來呢。"]]],
    "aishan.river.1": [() => MateQuest.done('aishan'), [["aishan","這麼多水！沙漠裡哪有！我一看到河就想唱歌！"],["aishan","我娘教的那首歌，前兩段在沙漠裡唱，第三段要留到這條河邊才唱。"],["player","那你現在唱啊。"],["aishan","好！走音了你可別笑！"]]],
    "shenyan.tomb.1": [() => MateQuest.done('shenyan'), [["shenyan","這裡我查了七年。今天不查案，陪你走走。"],["player","那{妳|你}盯著牌坊上的字做什麼？"],["shenyan","……習慣。走吧。"]]],
    "shenyan.jing.1": [() => MateQuest.done('shenyan'), [["shenyan","鏡子裡是那件案子。以前天天想，現在隔幾天想一次。"],["player","那今天呢？"],["shenyan","今天本來沒想。……走吧，這回不算數。"]]],
    // 呂布還在白門樓上的時候，沒有人在店裡端盤子
    "yan.hulao.1": [() => !G.companions.lubu, [["yan","這道戟意留了一千年，還沒散。留下它的人很強。"],["player","比你還強？"],["yan","……沒打過，不知道。"]]],
    // 劍無歸還沒來客棧的時候，不說他的名字
    "jiu.sword.1": [() => !G.companions.yan, [["jiu","有個練劍的，就在這兒一劍封了山。那一劍下去，連雲都劈開了。"],["jiu","劍穗還在搖。三百年了，也沒個人來把劍拿回去。"]]],
    // v202：提到的人還沒來客棧（瑤光、胡九娘、呂布）
    "moyu.star.2": [() => !G.companions.yaoguang, [["moyu","我爹教我認北斗找路。這裡用不上，到處都是星星。"],["player","那這路怎麼認？"],["moyu","……跟著台階走。"]]],
    "yan.fox.1": [() => !G.companions.jiu, [["yan","這片林子我三百年前來過。有隻狐狸嫌我走路吵，潑了我一壺酒。"],["player","狐狸也喝酒？"],["yan","……比我能喝。別的你少問。"]]],
    "yan.fox.3": [() => !G.companions.jiu, [["yan","這條溪的水甜。裝一壺回去泡茶。"],["player","不怕狐仙生氣？"],["yan","以前有隻狐狸讓我裝過一回。……收了我三罈酒。"]]],
    "sunpo.jing.deep": [() => !G.companions.lubu, [["sunpo","白成這樣，婆婆就當它是霧。"],["sunpo","以前送茶上山，看不見路就一直說話，前面的人聽得到就走不散。來，乖孫，說一件今天店裡的事。"],["player","阿蓮今天燉了一大鍋蘿蔔湯，一碗都沒剩。"]]],
    "huiming.guixu.deep": [() => !G.companions.lubu, [["huiming","貧僧閉關的時候，求的就是這樣的安靜。真到了，又想起客棧大堂那個吵。"],["player","回去就有得聽了。"],["huiming","阿彌陀佛。能聽見灶房剁菜，貧僧就知足了。"]]],
    // 二周目以後自己找上門的三位，這一輪沒有被困在裡面三天
    "tie.quarry.1": [() => R52.joined52('tie'), [["tie","這底下我熟！黑石頭我一塊一塊敲過，哪塊會掉下來我都知道！"],["player","會掉下來的妳也敲？"],["tie","不敲怎麼知道它會掉！我走前面，你踩我踩過的地方！"]]],
    "tie.quarry.2": [() => R52.joined52('tie'), [["tie","這台礦車的輪軸還能轉！鐵是好鐵，就是沒人給它上油。"],["tie","……奇怪，怎麼一看到這台車肚子就餓了。"],["player","帶了乾糧，妳先啃一口。"]]],
    "xuan.tomb.1": [() => R52.joined52('xuan'), [["xuan","上回貧道在門口貼了三張符，三張全掉了。這回貧道帶了漿糊！"],["player","玄塵，{妳|你}的腿在抖。"],["xuan","那、那是霧太冷了！"]]],
    "xuan.tomb.4": [() => R52.joined52('xuan'), [["xuan","那棵歪脖子枯樹……貧道怎麼覺得靠在上面睡過一覺？可貧道明明沒來過啊。"],["player","{妳|你}背上黏著一塊樹皮。"],["xuan","無、無量天尊！什麼時候黏上去的！"]]],
    "moyu.tomb.1": [() => R52.joined52('moyu'), [["moyu","那頭黑彘就是從這裡竄進去的。血跡到牌坊就斷了。"],["moyu","……霧比那天淡。還是跟緊我。"]]],
    // v202：顧曲還沒來客棧（新世界的那幾句由 TRAVEL52_NEWWORLD 換）
    "shiguang.xia.deep": [() => !G.companions.guqu && !(G.final && G.final.broken), [["shiguang","正殿裡沒有人。以前每一輪，都有琵琶聲。今天沒有。"],["player","會不會只是出去走走了？"],["shiguang","希望是。他一個人在這殿裡，彈得太久了。"]]],
  },
  // v202：頭目已經倒下（沒有用聚魄寶珠喚回來）以後，才第一次走到那一層的夥伴說的話（引擎：Travel52.later，story-07.js）
  //   地區.樓層 → { boss: 頭目, to: { 夥伴: [一句一句] } }。沒有列的夥伴，照上面原本的說
  //   數字＝原本那一段的第幾句（從 0 數），「你：…」＝少掌櫃說的，其他的字＝這位夥伴說的，[誰, 句子]＝旁邊的人說的
  //   寫成函式的：頭目還在的時候也會問（參數＝頭目倒下了沒有），回傳 null 就照原本的說
  later: (() => {
    const home = () => !!G.companions.haire, here = () => Explore.inParty('haire');   // 守塔的海若住進客棧了沒有、這一趟有沒有同行
    return {
    "quarry.5": { boss: 'lavagolem', to: {
      mo: [0, '地上那一大堆焦黑的石頭，就是你們打倒的石魔？古書說地火裡有石頭成精，在下一直當是古人胡謅。'],
      miao: [0, '吶，地底下好安靜喔。以前青苗在上面都聽得到，有個好重的東西在下面走來走去。'],
      jiu: [0, '那一地的石頭，都是同一隻身上掉下來的吧？呵，小掌櫃，你們幾個還真敢打。'],
      shenyan: [0, '鎮上的老礦工說，底下的石頭會自己站起來。這一堆站不起來了。'],
      ruyan: [0, '老礦工說過，深淵底下的石頭有脾氣。嘻，碎成這樣還能有什麼脾氣？我可要走近瞧瞧了。'],
      aishan: [0, '你們打倒的石頭大傢伙，就是這一堆？哈哈！夠我砌十個饢坑了！'],
      yan: [0, '那堆碎石頭，就是你們說的石魔？個頭這麼大，也讓你們打倒了。……哼，還行。'],
      xiefu: [0, '這裡的火，適合爆炒。石魔的碎片，餘溫還在，適合當爐台。'],
      lubu: [0, '那一堆石頭，就是汝等打碎的大傢伙？哈哈哈！打得好！吾也來踩兩腳！'],
      yaoguang: [0, '那些石頭黑黑尖尖的，排得好整齊，像一口牙。長這口牙的，就是你們打倒的那一個嗎？'],
      guqu: [0, '除了這個，底下再沒有別的拍子。少掌櫃說的那隻石魔，真的倒下了。'],
      qiushui: [0, '河邊那堆石頭，就是你們打倒的那一隻？……比我家屋頂還高。'],
      xueshou: [0, '石魔碎了一地。挑幾塊平的搬回去，本座要煎魚。'],
      shiguang: [0, '岩漿底下沒有東西在動了。碎石我數到一百塊，太熱就沒再數下去。'],
    } },
    "tomb.6": { boss: 'zombieking', to: {
      lian: [0, '那口棺材好大。少掌櫃，裡頭那位將軍，這回真的睡著了吧？'],
      qing: ['寶箱！好多寶箱！……{P}，中間那口棺材，真的空了？', '你：真的空了。', '那、那我走前面！你可要跟上來喔！'],
      miao: [0, '你：沒有了。他躺在裡頭老是睡不著，現在總算能歇了。', '喔。那我們也小聲一點走過去。'],
      jiu: [0, '棺裡那一位走了，倒剩下這一屋子沒人要的箱子。'],
      tie: [0, '你：妳走近看也行，裡面已經沒人了。', '真的？那我要看！……少掌櫃你也來，我才不要一個人過去。'],
      xuan: ['棺材裡的怨氣散了，只剩火盆裡還有一點屍氣。', '你：那{妳|你}身上的符還用得著嗎？', '用得著！貧道在棺蓋上貼一張，讓將軍好好睡一覺。'],
      shenyan: [0, 1, '他是開不了口了。沒人看守的東西，一樣不能拿。'],
      ruyan: [0, 1, '當然要改。你們跟他打的那一場，我偏偏沒趕上。等一下你得從頭到尾說給我聽，一招都不許漏。'],
      aishan: [0, 1, '我聞得出來！躺了這麼多年，連塊饢都沒有，換我也要生氣！'],
      yan: ['棺裡那位走了。一身盔甲穿著躺了幾百年，總算能脫下來。', '你：這你也懂？', '我在山上也坐了很久。……走吧，沒什麼好看的。'],
      xiefu: [0, '青銅棺裡，沒有聲音。謝夫聽了三遍，確定。'],
      lubu: ['好大一口銅棺！汝等跟這位將軍打過一場？他身手如何？', '你：又重又快，差點沒擋住。', '哈哈哈！好！這種對手也打得過，沒給客棧丟臉！'],
      yaoguang: [0, '你：以前睡著一位將軍，他已經走了。', '這麼大的房間，就他一個人睡呀？那他以前會不會怕黑？'],
      baizhi: [0, '棺材空了最好。那種病我翻遍醫書也開不出方子。'],
      sunpo: [0, '乖孫，那些箱子別碰。主人走了也一樣，哪有客人自己翻櫃子的？'],
      mohui: [0, 1, '看得到。裡面沒有人了。他躺了幾百年，總算走了。'],
      tiangu: [0, '那口棺材好大喔。將軍走的時候，有人給他送點吃的嗎？空著肚子上路很慘耶。'],
      hailao: [0, 1, '……不敢。人都走了還摸他的東西，老子幹不出這種事。'],
      zhongwan: [0, '……棺材裡沒有聲音。他睡著了。'],
      guqu: ['火盆燒著，沒有聲音。這麼大一座墳堂，只剩我們幾個人的腳步。'],
      hongxiao: [0, '這些寶箱要是讓班主看見，哼，連死人的錢都敢捲走。', 2],
      huiming: ['阿彌陀佛，聽說這位將軍已經放下了。貧僧替他念一段經。', '你：那我在旁邊等禪師。', '不用等太久，貧僧只會念短的。'],
      xueshou: [0, '棺材裡那一位等了幾百年，等來你們幾個。……哼，運氣不算差。'],
      shiguang: [0, '棺材是空的。我數著數聽了一會兒，裡面沒有再動過。'],
    } },
    "fox.5": { boss: 'blackfox', to: {
      mo: [0, '那隻黑狐狸不在了，在下站在這裡，嗓門還是大不起來。'],
      miao: [0, '吶，它說那隻很兇的狐狸不在了！沒有尾巴來磨它的樹根，它睡得好香喔。'],
      shan: ['崖上風大。小掌櫃，你別站崖邊。', 1, 2],
      jiu: [0, '你：妳許了什麼願？', '……忘了。多小的時候許的，誰還記得。'],
      xuan: ['一條紅繩就是一個願。掛了這麼多年，連守在這裡的那位都不在了。', '你：{妳|你}還替那隻妖怪可惜上了？', '有一點。師父說過妖也分好壞，貧道分到現在，有的還是分不清。'],
      ruyan: [0, 1, '今天不行，底下沒人坐著我說不下去。……燈籠不算。'],
      aishan: [0, '祭壇上的狐狸味淡了。你們打倒的那一隻，怕是好多年沒出過這裡。'],
      yan: [0, 1, '會生氣的那隻，不是讓你們打倒了？……那我多說兩句。'],
      baizhi: [0, '剝樹皮的很懂藥，大概是從前住在這裡的狐族。現在沒人來剝，已經長回去一半了。'],
      moyu: ['紅繩上還有狐狸味。很淡了。', '牠不會回來。往後上來綁紅繩的，走夜路不用怕。'],
      guqu: [0, '除了這個，神木後面沒有別的聲音了。少掌櫃，再聽一會兒好嗎？'],
      xiaoqi: [0, '守祭壇的老狐狸不是不在了嗎？……就翻一個！翻完就走！'],
      laohuai: [0, '那隻黑尾巴老狐狸，讓你們打倒啦？你看這樹根給牠磨的，得養好幾年嘍，好幾年。'],
      xueshou: ['滿樹紅繩。來求的多，回來還願的少。難怪那隻狐狸脾氣差，本座懂。'],
    } },
    "fox.deep": { boss: 'frostfox', to: {
      miao: [0, '吶，最中間那一棵也睡著了。青苗跟它說晚安，它搖了一下。'],
      shan: [0, '聽說守在這裡的是棵樹。難怪地上沒腳印，樹又不走路。'],
    } },
    "mech.4": { boss: 'colossus', to: {
      shan: [0, '這大腳印，就是你們打停的那個大傢伙踩的？俺光看著，就想先喝一杯壓壓驚。', 2],
      jiu: [0, 1, 2, '沒有，誰也沒想。看你的路，一地都是那大傢伙掉的零件，仔細絆著。'],
    } },
    // 背景左邊那三個齒輪一直在轉，所以這一層不說齒輪停了沒有
    "mech.deep": { boss: 'tianshu', to: {
      lian: ['兩邊都排滿了，就中間那個位子空著。坐在那裡的，已經走了呀。'],
      qing: ['守在這裡的大傢伙不是被你們打倒了嗎？奇怪，我的劍怎麼還在抖！', 1, 2],
      mo: [0, '天樞既然停了，這個位子，往後就讓它空著吧。'],
      shan: ['齒輪全朝著這裡，正中間偏偏留個空台子。', 1],
      jiu: ['這麼多齒輪，全朝著一座空台子。', '坐這兒的那個大傢伙沒了。小掌櫃，這種位子空著狐狸也不坐。'],
      tie: ['少掌櫃，聽說這裡有個大機器，讓你們給打停了？', '你：嗯，它一停，整座地宮都靜了。', '啊，好可惜！我連它動起來什麼樣都沒看到！'],
      xuan: ['齒輪全朝著中間那座空台子，跟道觀裡沒人坐的蒲團一個樣。', 1, 2],
      shenyan: ['齒輪全朝著一個地方。以前有東西坐在這裡，盯著整座地宮。', '你：它停了。', '嗯。……還是別離我三步以外。'],
      aishan: ['這麼大的輪子！掛一整隻羊上去轉，一定烤得又勻又香！', '你：你看什麼都想烤羊。'],
      baizhi: ['齒輪全朝著這裡。血也是這樣，最後都流回心臟。', 1, '以前是，現在不跳了。……手伸出來，你的我也順便把一把。'],
      moyu: [0, 1, '……不在了。窩已經涼了。'],
      tiangu: ['這麼多輪子都朝著這裡，看得我頭好暈喔。', 1, 2],
      hailao: ['齒輪全朝著這座圓台。', 1, 2],
      guqu: ['齒輪都朝著這座圓台。樂師等領頭的人入座，也是這樣。', '領頭的不會來了。……這個位子我也不想坐。'],
      qiushui: ['齒輪都朝著這裡。水也是，都往低的地方流。', 1],
      laohuai: ['你看這些輪子，全朝著中間。蜂圍著蜂王，也是這樣圍的。', '蜂王走嘍。窩裡沒了王，鬧一陣也就靜了。'],
      huiming: ['守在這裡的那位停下來了，貧僧這串佛珠倒還響個不停。', '你：那是禪師的手在抖吧。', '……阿彌陀佛，是這裡冷。'],
      shiguang: ['地宮裡的齒輪都朝著這座圓台。台上是空的，我不想讓你坐上去。', 1],
    } },
    "sword.4": { boss: 'swordsoul', to: {
      miao: [0, '崖邊的小松樹說，以前晚上有人站在劍旁邊，現在不來了。吶，它有點想他。'],
      shan: ['守這把劍的影子，總算等到你們上來打了一場。一守三百年，硬漢！俺給他行個禮。'],
      ruyan: ['崖上那位等了多少年，等到的對手就是你們。嘻，這一段我連醋都不用加，照著說就成。'],
      aishan: [0, '那把劍旁邊沒人了！風直直吹過去，不用繞路！'],
      xiefu: [0, '報告，崖邊的風裡，沒有別的東西。只有風。'],
      lubu: [0, '這裡有道劍魄，專等人上來比試？居然讓汝等搶了先，吾不服氣！'],
      tiangu: [0, '這裡的風好大。崖上那個影子走了喔？他去的地方，可別也這麼冷。'],
      hailao: [0, 1, '不拔。守著它的那位都走了，就讓它插在這兒，給他留個記號。'],
      xueshou: [0, '崖邊沒東西了，自己走。……風大。站過來一點。'],
      shiguang: [0, '守著它的那一位走了。守了多久，連我都沒數出來。'],
    } },
    "star.4": { boss: 'skywolf', to: {
      mo: [0, '聽說從前夜裡，有東西在台上對著星星長嚎。如今只剩風聲。'],
      miao: [0, '吶，青苗聽說這裡有一隻很大很大的狗，牠回家了嗎？', '你：牠回天上去了。', '喔，那就好。'],
      shan: [0, '守在這裡的是頭大狼？幸好不在了。俺這兩條腿，現在可站不穩。'],
      jiu: [0, '那股狼味散得差不多了。狐狸跟狼一向處不來，正好。'],
      xuan: ['師父說，星宿各有靈獸守著。守這兒的天狼真讓你們送回天上去了？', '你：牠自己飛回去的。我們就跟牠打了一架。', '……少掌櫃，貧道給師父寫信，能不能說貧道也在場？'],
      shenyan: [0, '台上的抓痕很深。是你們說的那頭狼。……當時有沒有人受傷？'],
      aishan: [0, '台上好大的爪印！我們那邊的狼，腳只有牠一半大！'],
      xiefu: [0, '高台上，有毛。很粗，銀色。掉毛的，已經不在了。謝夫，把它掃乾淨。'],
      lubu: [0, '守在這裡的狼，比馬還大？可惜走得太早，赤兔還沒跟牠賽過！'],
      moyu: ['爪印很大。走到台邊就沒了。', '你：牠飛回天上去了。', '……難怪。我還在找牠從哪裡下的山。'],
      hongxiao: [0, 1, '大圓球旁邊沒東西了。……少掌櫃，你退後點，我跳一小段。就一小段。'],
      xiaoqi: [0, '聽說守在這上面的狼，眼睛像兩顆星星。牠飛回天上，是不是就真變成星星了？'],
      laohuai: [0, '……聽說守在台上的那頭狼，讓你們給打跑了。老頭子這才敢上來。'],
      huiming: [0, '守在這裡的那位回天上去了。施主，坐一坐再下去吧，不急。'],
      xueshou: [0, 1, 2, '台上那個東西走了。你沒有藉口了。'],
      shiguang: [0, '跟著流星掉下來的那一位，回到上面去了。你看，那邊多了一顆。很亮。'],
    } },
    "star.deep": { boss: 'meteorhound', to: {
      shenyan: [0, 1, '四隻腳，很大。……沒走，在那邊睡著了。你腳步輕點。'],
    } },
    "hulao.4": { boss: 'halberdsoul', to: {
      lian: ['聽說以前有個人，天天在這座樓上練武。少掌櫃，他走的時候吃飽了嗎？', '你：怕是沒有。我們連話都沒說上幾句。', '那阿蓮下次帶碗飯來，擱在欄杆邊上。'],
      qing: ['聽說在這裡舞戟的人，一點破綻都沒有！{P}，快，一招一招比給我看！', '你：在這裡比？', '就在這裡！你看，地上還有他踩出來的印子！'],
      mo: [0, '樓上空了。那段史書在下背得出來，站到這裡，反倒唸不出口。'],
      miao: ['吶，樓上沒有人呀。欄杆是木頭做的，它說以前每天晚上都有人在上面跑來跑去。', '你：那個人已經走了。', '喔……它說它不習慣。'],
      shan: ['樓板磨出一圈一圈的腳印。沒下過苦功踩不出來。', '沒趕上跟他打個照面，俺在這裡給他抱個拳。'],
      jiu: ['聽說這樓上以前有個人，夜夜對著月亮舞戟。', '你：妳現在上去，也看不到他了。', '可惜。奴家難得想請人喝一壺。'],
      tie: ['欄杆上好多兵器削過的口子，每一道都一樣深！', '鐵要好，手也要穩，才削得成這樣。打那把戟的人，手藝一定跟我爹差不多！'],
      xuan: ['樓上的執念散了。你看，貧道的符都不抖了。', '你：那{妳|你}今天敢上樓了？', '當然敢！……少掌櫃你先請。'],
      jinling: ['{P}，聽說以前有個人天天在這樓上練武，從來沒人看。……做了菜沒人吃，我一天都撐不下去。'],
      shenyan: ['樓上沒有人。欄杆上有幾道痕跡是新的，你們上次跟他動手留下的。', '你：{妳|你}要寫進卷宗裡嗎？', '不用。沒有人報案。'],
      ruyan: ['白門樓這段書，我說過多少回了，回回停在這裡。', '今天站到樓下才知道，這座樓比我嘴裡的矮一截。'],
      aishan: ['聽說以前有人在上面跳舞，拿著好長的兵器！', '他走的時候，有人打鼓送他嗎？沒有？那我們現在補一段！'],
      yan: ['他一個人在月亮下面練了一千年，總算有人上樓找他。', '……我在山上坐過三百年。有人走上來是什麼滋味，我知道。'],
      xiefu: ['匾額上的字，是「白門」。樓上，沒有人。', '地板的磨損，集中在同一個圓圈裡。謝夫計算，他在這裡走了很多很多年。'],
      lubu: [0, 1, '……不用改天。樓上沒人了。走，吾上去看一眼。'],
      yaoguang: ['{P}，樓上沒有人，地上只有月亮。', '以前在天上，我每天晚上都看得到這裡有個影子，走過來，走過去。他去哪裡了呀？'],
      baizhi: ['樓上沒人了。地板上那圈腳印，踩得真深。', '肩膀繃了一千年，總算能鬆下來。好事。'],
      moyu: ['腳印繞成一圈。沒有一個往樓下走。', '你：他到最後都沒下過樓。', '……嗯。現在可以去別的地方了。'],
      aniu: ['聽說在這裡耍兵器的那個，一個人耍了一千年！', '俺扛一天貨，手就抬不起來了。他一千年，俺想都不敢想！'],
      sunpo: ['乖孫，你瞧那欄杆都給人摸得發亮嘍。', '你：以前有個人常靠在那裡。', '等人的都這樣。……如今不用等了，就好、就好。'],
      // 新世界的海若只記得守燈的事，沒有在水鏡裡看過這裡
      haire: (down) => (!down ? null : NW198.on() ? ['{P}，樓上沒有人了。腳印一圈疊著一圈，沒有一步踏錯。', '他每天晚上都練吧。……我點燈也是天天走同一條路。']
        : ['{P}，以前我在水鏡裡看過這座樓。每天同一個時辰，那個人在樓上練，我就跟著數他的步子。', '今天到了時辰，樓上沒有聲音。……我還是數完了一遍。']),
      mohui: ['聽說他夜夜舞同一套戟法，舞了很多年。', '現在樓上沒有人了。……少掌櫃，他總算過到明天了。'],
      tiangu: ['哇，好大的風，我的頭髮都亂了！', '聽說以前有個人在上面練武，練了好久好久。早知道就煮鍋甜湯，讓他喝一碗再走嘛。'],
      hailao: ['哈哈哈！聽說你們在這樓上打了一場硬仗！', '你：差一點就輸了。', '輸了也不丟臉！跟這種對手過過招，夠你回去吹一輩子！'],
      zhongwan: ['樓上沒有燈。也沒有人。', '你：以前有一個人，每天晚上都在上面練武。', '……每天晚上。那他也是守夜的。'],
      guqu: ['聽說以前樓上有個人舞戟，每回舞到最後一段，又從頭再來。', '……少掌櫃，最後那一次，他舞完了嗎？', '你：舞完了。還行了一個禮才走。'],
      hongxiao: ['聽說以前有人在這樓上舞戟，身段好得不得了。沒人看過。', '我也曾經一個人跳給月亮看，那滋味我知道。', '你：他走之前，我們看過了。'],
      xiaoqi: ['少掌櫃，聽說你們在這上頭打贏了一個耍戟的高手！', '你：他那個可不是把戲。', '知道啦！我就想問，那麼長的兵器一直轉，他手不痠啊？'],
      qiushui: ['以前有人天天在這上面舞給月亮看？', '我在船上補網，也沒有人看。……有人從岸上喊我一聲，那張網就補得快。', '你們上來喊過他。那就好。'],
      laohuai: ['樓上空空的，老頭子瞇著眼睛找，也沒找著個影子。', '你：以前有個人，每天晚上在上面練武，走過來，走過去。', '喔。老頭子睡不著，也是這樣在院子裡走。……他現在睡得著了吧。'],
      huiming: ['阿彌陀佛，施主，上樓還是客氣些，貧僧先敲門。', '你：樓上沒有人了，也沒有門。', '那貧僧敲敲欄杆，算是送他一程。'],
      xueshou: ['哼，舞了一千年，沒一個人看。', '……本座做了二十年的菜，吃的人沒說過一句話。你們上去看過他。很好。'],
      shiguang: ['樓上沒有人了。地板上只有月光。', '聽說他以前每一晚都在這裡舞。現在不用舞了，那他晚上做什麼？', '你：大概先睡一覺吧。'],
    } },
    "hulao.deep": { boss: 'wargeneral', to: {
      miao: [0, '吶，他們都回家了嗎？回家的路上有沒有東西吃呀？'],
      tie: [0, '你：那個打鐵的，跟大家一起走了。', 2],
      xuan: ['少掌櫃，聽說這裡的兵都走了。貧道想給他們上炷香。', '香只剩三枝了。一枝給將軍，兩枝給他們……這樣分行嗎？'],
      jinling: ['……{P}，那些兵走的時候，帶饅頭了嗎？我才不是可憐他們，我是看不慣！'],
      shenyan: ['帥案是空的。沒軍令，也沒飯吃，他們還是守了一千年。', '……讓他們回家。你做得好。'],
      ruyan: [0, '可是這張桌子空了一千年，等來的是你們。……這一段我回去得好好寫。'],
      yan: ['仗打成那樣，沒有一個人走。帶兵的不簡單。', 1, '倒。人走了也倒。就倒在桌上這一杯。'],
      xiefu: [0, 1, '他們已經走了。謝夫，來晚了。'],
      sunpo: ['這些兵沒糧沒米，還肯守到你們來。這位將軍啊，當年一定沒虧待過他們。', 1],
      haire: ['你：外面的兵都走了。', '嗯。等了一千年，就等一句「可以回家了」。{P}，還好你來了。'],
      mohui: ['以前沒有人下令，他們就站著不動。', '現在外面沒有人了。……少掌櫃，這樣很好。'],
      tiangu: ['我帶了一包冰糖耶，本來要分給外面那些人的。', '你：他們都回家了。', '……太好了！那這包我們自己吃，慶祝一下！'],
      hailao: ['你：外面的兵都散了。', '早該散了！船都沉了，當頭的不喊跳船，底下的人就傻站在甲板上！', 2],
      zhongwan: ['少掌櫃，外面的兵都不在了。', '你：他們回家去了。', '……回家。那今天晚上，他們可以睡了。'],
      guqu: ['帳子外面的地上有一支笛子，是那些兵留下的。', '你：吹笛子的人忘了帶走？', '急著回家吧。……我把它放在桌上，他想起來了還找得到。'],
      shiguang: ['帥案上沒有令箭，帳裡沒有糧草。坐在帳子裡的那一個等了很久，一樣都沒等到。', '現在不用等了。他跟大家一起回家了。'],
    } },
    "xia.4": { boss: 'xiadragon', to: {
      mo: [0, '池水好靜。聽說水裡那一位沉下去，就沒再浮上來過。'],
      miao: [0, '它們還說，池子的主人睡在底下，喝水要小小聲喔。'],
      jiu: [0, '以前是有。主人沉到池底睡去了，白白空著這麼好的亭子。', '小掌櫃，帶酒了沒？'],
      xuan: [0, '你：{妳|你}想寫什麼？', '就寫亭子是白的，靈芝會發光，貧道一腳踩進水裡，鞋子全濕了！'],
      ruyan: [0, 1, '不要緊，你們不是在這裡打倒過一條蛟嘛，有牠就夠了。神仙留到下一回出場。'],
      yan: [0, '池子裡那一位沉下去了，總算能喝杯茶。……你帶茶壺了沒有？'],
      lubu: [0, '池子裡本來有條蛟？讓汝等打到池底去了？哈哈哈！痛快！'],
      yaoguang: [0, '姊姊們說過這裡的水很甜。……{P}，池子裡那一位睡著了，我嚐一口好不好？'],
      moyu: ['池底躺著一道影子，很長。沒有動。', '你：那是之前那條蛟，不會再上來了。', '……嗯。別往水裡丟東西。讓牠睡。'],
      sunpo: [0, '水是好水，老婆子一聞就曉得。乖孫，去舀一瓢，咱們帶回去泡茶。', 2],
      haire: [0, '池水底下很安靜。{P}，想靠近看就牽著我的手。'],
      tiangu: [0, '你：聽說很補。沒人煮過就是了。', '那我摘一小朵就好。煮出來太苦的話，我自己喝掉！'],
      hailao: [0, '老子跑船，最怕這種沒風的水，底下多半有大傢伙。', '不過嘛，那大傢伙讓你們收拾了，今天放心洗腳！'],
      zhongwan: ['……水沒有動。這裡好安靜。我敲更都嫌吵。'],
      guqu: [0, '你：你以前來過這裡嗎？', '來過。我在這裡彈琴，池子裡那條蛟會浮上來聽。……改天帶琴來，彈首輕的給牠。'],
      xiaoqi: [0, '你：牠已經沉到池底去了。', '啊……那我趴在池邊看一眼就好，說不定還有一點光呢。'],
      qiushui: [0, '……底下有道很長的影子，不動。像沉在河底的船。'],
      xueshou: ['這裡的仙芝比總壇藥房的還好。……主人讓你們打倒了？那本座不客氣了。摘兩朵回去燉雞。'],
      shiguang: ['池邊發光的仙芝我數過，一共二十三株。水底下沒有東西在游了。'],
    } },
    // 海若住進客棧以後，大家知道守塔的人是她
    "guixu.4": { boss: 'guiao', to: {
      lian: (down) => (home() ? ['海若以前一個人住這麼高的燈塔，三餐怎麼辦呀？',
        ...(here() ? [['haire', '撈到什麼煮什麼。煮了三百年，還是不好吃。'], '……今天晚上，阿蓮煮一大桌給妳吃！']
          : ['你：這個妳得問她。', down ? '嗯，阿蓮晚上就去問。順便問她想吃什麼。' : '……少、少掌櫃，下面好像有東西在動，先看那個好不好？'])]
        : down ? [0, 1, '嗯！阿蓮下次帶食盒來。'] : null),
      qing: [0, '海面好平！底下那隻巨鰲真的睡著了！'],
      miao: [0, '吶，水底下有很大的東西在打呼，咕嚕咕嚕的。', '你：讓牠睡，我們小聲一點。'],
      shan: (down) => [home() ? '這塔就立在漩渦正中間。海若一個人敢守在這兒，膽子比俺大多了。' : 0, down ? '底下那東西睡著了，水也不漲。小掌櫃，這回不用趕，慢慢走。' : 1],
      xuan: ['底下那東西睡得真沉，打一聲呼，貧道的羅盤針就轉一圈！', '你：那羅盤還能用嗎？', '能用！趁牠吸氣的時候看！'],
      shenyan: ['海面很平。聽說底下那一位睡著了。', '……睡著了最好。這麼大的案犯，縣衙的牢房裝不下。'],
      ruyan: (down) => (home() ? [0, here() ? '點燈的人就在旁邊，還猜什麼。……海若，那三百年的事，改天妳慢慢說給我聽嘛。' : '……回去問海若。她要是肯開口，這一段夠我說三個晚上。']
        : down ? [0, '底下那一位睡著了，我就不吵牠了。'] : null),
      aishan: () => (home() ? [0, 1, 2, here() ? '海若，以後在客棧，我天天找妳講話！' : '少掌櫃，回去以後我們多找海若講話！'] : null),
      yan: () => (home() ? [0, here() ? '你：守燈的就在這裡，找她喝一杯啊。' : '你：海若就住在客棧裡，找她喝一杯啊。', '……嗯。坐過這種地方的人，話都不多。剛好。'] : null),
      xiefu: (down) => [0, home() ? '海若在這裡，等了很久。等待這件事，謝夫，懂。' : 1, down ? '漩渦底下，很安靜。偵測到，打呼聲。' : 2],
      lubu: (down) => [home() ? '海若獨自守的，就是這座孤塔？連個換班的人都沒有！' : 0, 1, ...(down ? [] : [2])],
      baizhi: (down) => [home() ? '海塔濕氣這麼重，海若一個人守了多少年，關節準受了寒。回去我給她配一帖祛濕的藥。' : 0, 1, down ? '有病就要治。……趁現在風浪小，你的手也伸過來，我把個脈。' : 2],
      moyu: () => (home() ? ['……孤零零一座塔。海若一個人在這裡點燈。', 1] : null),
      aniu: () => (home() ? ['少掌櫃，這塔這麼高，米都是海若自己扛上去的？', '你：一階一階扛的吧。', '那以後客棧的米都俺來扛！別再叫她搬了！'] : null),
      sunpo: () => (!home() ? null : here() ? ['海若啊，這些年妳怎麼熬過來的喲。天天對著大海，半個搭話的人都沒有。', '回去婆婆泡一壺茶，擺兩個杯子，妳來坐坐。']
        : ['海若那孩子，這些年怎麼熬過來的喲。天天對著大海，半個搭話的人都沒有。', '回去婆婆泡一壺茶，拿兩個杯子，找她坐坐去。']),
      haire: [0, '漩渦底下那一位睡著了，塔不會晃。{P}，放心往上走。', 2, 3],
      mohui: ['海面很平，照得出整座塔。……底下那一位睡得好。今天平安。'],
      tiangu: [0, '底下那個大傢伙睡著了對不對？那我在這裡吃顆糖，沒關係吧？', '你：含著，別咬出聲。'],
      hailao: () => (home() ? [0, 1, '看過。一起大霧，全船的人都盯著那一點光，眼睛都不敢眨。……' + (here() ? '海若，回去老子非敬妳一碗酒不可！' : '回去老子非敬海若一碗酒不可。')] : null),
      zhongwan: () => (home() ? ['海若守燈，我巡夜報更。都是晚上的差事。', '你：那妳們在客棧見了面，都說什麼？', '……「今晚沒事。」她點頭，我也點頭。'] : null),
      guqu: ['漩渦裡有個很慢的拍子，是活的東西在睡。……少掌櫃，踩著牠的拍子走，就吵不醒牠。'],
      xiaoqi: () => (home() ? ['燈塔蓋在漩渦正中間？哎呀，海若膽子真大！', 1, 2] : null),
      laohuai: ['聽說底下睡著個大傢伙，翻個身整片海都要晃。', '睡沉了好，睡沉了好。……大家走慢些，別吵醒牠。'],
      huiming: (down) => (home() ? (here() ? ['阿彌陀佛，貧僧想上去討一杯水喝。海若施主，塔上還有水嗎？', ['haire', '有。在最上面，自己爬。'], '……阿彌陀佛，貧僧忽然不渴了。']
        : ['阿彌陀佛，貧僧想上去討杯水喝……哎，忘了，海若施主如今住在客棧裡。', '你：那禪師還要上去嗎？', '要。她不在，貧僧上去替她把燈擦一擦。'])
        : down ? [0, '你：底下那個睡著了，慢慢走就行。'] : null),
      xueshou: (down) => [home() ? '這座燈塔的火，三百年沒熄過。海若顧火的本事，不比本座差。' : 0, down ? '漩渦底下那個東西不動了。睡得這麼熟，本座就不煎牠了。' : 1],
      shiguang: (down) => [NW198.on() && !home() ? '塔上這盞燈，一直有人守著。' : 0, down ? '漩渦底下那一位睡著了。牠不翻身，塔就不晃。' : 1],
    } },
    "guixu.deep": { boss: 'deepwhale', to: {
      miao: [0, '吶，海藻說那隻大鯨魚游走了。它們還不習慣，都不敢動。'],
      moyu: ['……在林子裡鳥不叫，就是附近有大東西。', '這裡那一隻聽說走了。……還是我走前面。'],
      sunpo: ['乖孫，這裡真靜。聽說從前有隻老鯨魚住在這兒？', '你：牠游到更深的地方去了。', '好、好。年紀大了，是該換個清靜的地方住。'],
      haire: [0, '以前遠處有東西在呼吸，很慢。……牠游走了，我的燈第一次照得到這裡。'],
      xueshou: ['太安靜了。……本座不出聲，你也別出聲。', 1, 2],
      shiguang: ['到這裡水就不動了。聽說以前住著一隻鯨魚，也很安靜。牠游到更深的地方去了。'],
    } },
    "jing.4": { boss: 'qianhui', to: {
      lian: ['聽說這裡以前老是有人在說話。現在好安靜喔。', '你：他說的那些，妳不會想聽。', '嗯。……那換阿蓮說。少掌櫃，今天晚上想吃什麼？'],
      qing: ['{P}，不是說這裡有個聲音，老問人後不後悔嗎？怎麼沒了？', '你：讓我們打倒了。怎麼，{妳|你}有話想跟他說？', '……才沒有！輸了就是輸了，我哪有一直想！'],
      xuan: ['聽說裡面的人已經放下了。貧道還是唸了段經，盼他一路順當。', 1],
      shenyan: ['聽說這裡以前到處都是那一句，「如果那時候」。', 1],
      baizhi: ['聽說這裡的鏡子，專說人最後悔的那句話。', '……我那句是「如果那時候我早一天回來」。自己講了很多年，用不著鏡子替我講。'],
      mohui: [0, '現在裡面沒有聲音了。……那個聲音有一半是我。', 2],
      hongxiao: [0, 1, '我哪知道，走快點啦！……裡面沒人了，反倒更嚇人。'],
      xiaoqi: [0, 1, '真的耶！哈哈哈！……太安靜了，再笑幾聲，快。'],
      xueshou: ['……如果那時候，本座先開口問一句好不好吃。哼，不想了。'],
      shiguang: ['鏡子都裂了，一片一片都是暗的。裡面的人也不說話了。', '我數到最後，有一片還亮著。照出來的是你。'],
    } },
    "yunque.2": { boss: 'bellsoul', to: {   // 天上不打雷了，柱子上的閃電還在
      miao: ['柱子上還有閃電，劈哩啪啦的。樹最怕這個了！青苗要躲你後面。', 1, '嗯。……吶，天上都不打雷了，它們怎麼還不睡覺？'],
      jiu: ['雷都停了。柱子上那幾道閃電，奴家瞧著還是渾身不自在。', 1, '……五百年前渡劫那天，雷響了一整夜。那時候沒有人叫奴家過去一點。'],
      aishan: ['柱子上有閃電，天上怎麼不打雷？在沙漠裡打雷是最好的消息，要下雨了！', '你：閃電就在你旁邊，手別舉那麼高。'],
      baizhi: ['雷停了，柱子一樣不准扶。', 1, 2],
      moyu: ['……雷停了。柱子上還有閃電。', 1],
      hailao: ['柱子上還在冒閃電！天上要是也打著雷，擱在海上，老子早下令收帆了！', 1, 2],
      guqu: ['雷真的停了。以前在瑤池，我每天都聽得到。', 1, 2],
      qiushui: ['雲散了。今天不打雷。', '……真打起來，這裡沒處躲。', '你：那就慢慢看吧。', 3],
      laohuai: ['柱子上還有幾道閃電呢。老頭子種了一輩子田，春雷一響，就曉得地裡的蟲要醒嘍。', 1, 2],
    } },
    };
  })(),
  lair: {
    "quarry.5": { area: "quarry", floor: "5", place: "熔岩深淵", boss: "熔岩石魔", dish: "麻辣豆腐",
      lines: [["narr","食盒蓋子剛掀開一條縫，熱浪就把麻辣豆腐的辣味捲走，一路捲到熔岩河上。"],["narr","河面鼓起一個大泡，破了。岸邊一塊黑曜石轉了過來，石頭磨著石頭，嘎吱作響。"],["player","（那塊石頭剛才可不是朝著這邊。熔岩石魔多半聞到味道了。）"]] },
    "quarry.deep": { area: "quarry", floor: "deep", place: "熔爐之心", boss: "燼心地龍", dish: "火鹽烤羊排",
      lines: [["narr","火鹽烤羊排的油香散開，四周的岩漿漲到一半，停在那裡，不往下落了。"],["narr","腳下那塊通紅的黑岩震了震。底下有一聲吸氣，拖得很長。"],["player","（腳底下有個很大的東西在翻身。燼心地龍就在下面。）"]] },
    "tomb.6": { area: "tomb", floor: "6", place: "將軍墳堂", boss: "殭屍王", dish: "煎餅",
      lines: [["narr","煎餅還是熱的。蔥油香在墳堂裡散開，綠色的盆火跟著一歪。"],["narr","青銅巨棺裡傳出「咚」的一聲，棺蓋挪開了一條指頭寬的縫。"],["player","（睡了這麼多年，煎餅的味道，殭屍王倒還記得。）"]] },
    "tomb.deep": { area: "tomb", floor: "deep", place: "渡船泊處", boss: "冥河擺渡人", dish: "溫米酒",
      lines: [["narr","溫米酒的甜味飄過水面，船頭那盞青燈的火苗一歪，偏向了這邊。"],["narr","空船自己離了岸，在水上打了個轉，又靠回來。船底磕在石頭上，悶悶一響。"],["narr","船上沒有人。水霧裡有誰把船槳擱上了船舷。"]] },
    "fox.5": { area: "fox", floor: "5", place: "青丘祭壇", boss: "玄尾妖狐", dish: "香菇雞湯",
      lines: [["narr","香菇雞湯的熱氣飄上祭壇。沒有風，神木上的紅繩自己動了。"],["narr","燈籠一盞接一盞暗下去。樹影裡亮起一對金色的眼睛，眨了一下就沒了。"],["player","（牠在樹上盯著這鍋湯，怕是盯了有一陣子。）"]] },
    "fox.deep": { area: "fox", floor: "deep", place: "玄霜雪庭", boss: "玄霜木后", dish: "辣子雞",
      lines: [["narr","辣子雞的嗆香鑽進冷風裡。密密的雪一下子全停在半空，落不下來。"],["narr","空地上還是沒有腳印，只有幾棵結了冰的樹，枝頭的冰稜一閃一閃。"],["player","（那幾棵樹，剛才不是長在這裡的吧？）"]] },
    "mech.4": { area: "mech", floor: "4", place: "偃師工坊", boss: "偃甲巨像", dish: "糖醋里脊",
      lines: [["narr","糖醋里脊的酸甜味飄進工坊，爐火「呼」地竄高，桌上的圖紙嘩嘩翻過去好幾頁。"],["narr","牆後面有個很重的東西站了起來。齒輪一格一格咬上，一聲比一聲近。"],["player","（機關也會嘴饞？聽這腳步聲，偃甲巨像走得還挺急。）"]] },
    "mech.deep": { area: "mech", floor: "deep", place: "天樞中樞", boss: "萬機天樞", dish: "蒸水蛋",
      lines: [["narr","蒸水蛋的蓋子一掀，熱氣升到圓台上方，四周的齒輪全都慢了下來。"],["narr","圓台正中亮起一圈光，轉過來對準食盒，不動了。"],["player","（整座地宮吵成這樣，萬機天樞倒愛吃這麼清淡的。）"]] },
    "sword.4": { area: "sword", floor: "4", place: "劍心崖", boss: "無名劍魄", dish: "雲澤黃酒",
      lines: [["narr","雲澤黃酒的封泥一拍開，酒香就被崖邊的風帶走了。"],["narr","那柄比人還高的巨劍嗡的一聲，劍身上的霜化成水，順著劍刃往下淌。"],["narr","雲海翻湧，裡頭閃過一道人影，手裡拿著劍。再看，只剩白霧。"]] },
    "sword.deep": { area: "sword", floor: "deep", place: "斷劍之底", boss: "天劍遺鋒", dish: "桃花釀",
      lines: [["narr","桃花釀的甜香沉到深淵底。風還在吹，嗡嗡響的斷劍卻全靜了。"],["narr","過了幾息，最遠的那一柄先響，一柄接一柄往這邊傳過來。"],["narr","原本筆直朝天的斷劍，有好幾柄歪了劍尖，指著食盒。"]] },
    "star.4": { area: "star", floor: "4", place: "摘星台", boss: "天狼星獸", dish: "孜然羊肉串",
      lines: [["narr","孜然羊肉串的煙往上飄，飄進頭頂的銀河裡，巨大的渾天儀停了一格。"],["narr","很遠的天邊傳來一聲狼嚎。有一顆星離了原來的位置，往摘星台這邊移過來。"],["player","（那顆星越來越亮。不對，那是天狼星獸的眼睛。）"]] },
    "star.deep": { area: "star", floor: "deep", place: "斷岸盡頭", boss: "隕星天狗", dish: "紅燒肉",
      lines: [["narr","紅燒肉的醬香順著斷掉的天河往下飄。星光往下掉，有一團黑影逆著光爬了上來。"],["narr","岸邊那塊燒黑的大石「喀」地多了一道新的爪痕，離大家腳邊不到三步。誰都沒看清牠的影子。"]] },
    "hulao.4": { area: "hulao", floor: "4", place: "白門樓", boss: "畫戟戰魂", dish: "孜然牛肉",
      lines: [["narr","孜然牛肉的香味飄上白門樓，樓上舞戟的風聲停了。"],["narr","月光下那道披甲的人影把長戟往地上一頓，整面城牆簌簌掉灰。他低下頭，往樓下看。"],["player","（打了這麼多年的仗，熱菜怕是早忘了什麼味道。）"]] },
    "hulao.deep": { area: "hulao", floor: "deep", place: "中軍帳", boss: "破陣鬼將", dish: "烤饢",
      lines: [["narr","烤饢的麥香飄進帥帳。帳外列陣的亡魂一排一排轉過頭來，沒有一個敢挪腳。"],["narr","帥案後面空著，卻響起鐵甲摩擦的聲音。有人在那張椅子上坐直了。"],["player","（帥案上沒有糧。破陣鬼將等的，就是這一口。）"]] },
    "xia.4": { area: "xia", floor: "4", place: "雲頂瑤池", boss: "流霞蛟王", dish: "蜜露蟠桃",
      lines: [["narr","蜜露蟠桃的甜味飄到瑤池上，池邊的仙芝一株一株亮了起來。"],["narr","池水從中間鼓起。一道黑影在水面下繞過去，比白玉亭還要長，繞了大半圈，還沒看見尾巴。"]] },
    "xia.deep": { area: "xia", floor: "deep", place: "瑤闕正殿", boss: "九霄鸞鳥", dish: "星藕桂花糕",
      lines: [["narr","星藕桂花糕的桂花香往上飄，穿出殿頂的圓口。照進來的霞光暗了一半。"],["narr","殿頂一聲鸞鳴，又清又長。巨大的羽翼遮住圓口，一根霞色的長羽打著旋，落在殿中央。"],["player","（牠就停在屋頂上。這一聲是在催菜吧。）"]] },
    "guixu.4": { area: "guixu", floor: "4", place: "海眼燈塔", boss: "玄溟巨鰲", dish: "冰鱈清蒸",
      lines: [["narr","冰鱈清蒸的鮮味被海風吹進漩渦。漩渦轉著轉著就慢了。"],["narr","燈塔底下的白石震了震。漩渦中央浮起一片巨脊，長滿藤壺，有一座小島那麼大。"],["player","（那是玄溟巨鰲的背，牠才翻了一半的身。）"]] },
    "guixu.deep": { area: "guixu", floor: "deep", place: "眼底深淵", boss: "沉淵古鯨", dish: "玄貝清湯",
      lines: [["narr","玄貝清湯的熱氣在不動的水裡散得很慢，遠處那個呼吸聲停了一拍。"],["narr","黑暗裡一聲長鳴，低得腳底發麻。四周的深水全朝著那頭捲過去。"],["player","（水全往那邊去了。沉淵古鯨張開嘴了。）"]] },
    "jing.4": { area: "jing", floor: "4", place: "千悔之間", boss: "千悔魘", dish: "鏡花酥",
      lines: [["narr","鏡花酥的酥香飄到巨鏡前面。鏡裡那個聲音還在小聲唸「如果那時候……」，唸到一半停了。"],["narr","鏡面上的裂痕又長了一寸，裂縫裡伸出一隻手的影子，朝食盒這邊摸過來。"],["player","（剛才講個不停還好，這一靜，背脊都涼了。）"]] },
    "jing.deep": { area: "jing", floor: "deep", place: "無影之地", boss: "無相鏡主", dish: "陽春麵",
      lines: [["narr","陽春麵的熱氣升起來。四面全是白的，就這碗麵有顏色。"],["narr","熱氣對面浮出一個輪廓。沒有臉，頭低著，湊在碗邊聞。"],["player","（白成這樣，要不是這碗麵香，我都不敢說自己還在人間。無相鏡主大概也一樣。）"]] },
  },
};
