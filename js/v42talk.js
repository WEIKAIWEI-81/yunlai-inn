// ============================================================
//  v42c：任務的對話紀錄
//  ・劇情頁上點主線、支線、夥伴專屬支線、共同支線的卡片，打開這條任務到目前為止的對話（小頭像、可以捲動）
//  ・從這個版本開始記：每段對話、夜探事件播完時，看哪幾條任務的進度跟著變了，就記在那幾條底下
//    早上的劇情一段一段分開記（同一個早上有兩段也不會混在一起）
//  ・存在經營手札裡（G.journal.talk42），每一筆有編號（G.talkSeq42）；用後悔寶物回到過去時，之後的紀錄自動作廢
//  （載入順序：… → v42top → v42talk）
// ============================================================

const Talk42 = {
  MAX: 600,          // 一輪最多記幾段
  cp: null,          // 上一次對帳時各任務的進度
  cur: null,         // 正在播的對話
  tags: [],          // 早上的劇情：哪一段屬於哪幾條任務
  evPre: null,

  ok() { return typeof G !== 'undefined' && G && G.day != null && typeof Game !== 'undefined' && Game.phase !== 'ending' && Game.phase !== 'title'; },
  J() { return G.journal || (G.journal = { days: {} }); },
  list() {
    const J = Talk42.J(), seq = typeof G.talkSeq42 === 'number' ? G.talkSeq42 : 0;
    if (!Array.isArray(J.talk42)) J.talk42 = [];
    if (J.talk42.some(e => e.s > seq)) J.talk42 = J.talk42.filter(e => e.s <= seq);   // 回到過去：之後的作廢
    return J.talk42;
  },

  // ---------- 每條任務的進度 ----------
  safe(f) { try { return f(); } catch (e) { return '?'; } },
  sigAll() {
    const out = {};
    if (typeof QUESTS !== 'undefined') for (const q of QUESTS) {
      out['q:' + q.id] = [Talk42.safe(() => !!q.started()), (q.steps || []).map(s => Talk42.safe(() => s.done() ? 1 : 0)).join(''), Talk42.safe(() => q.result() || '')].join('|');
    }
    if (typeof MATE_QUESTS !== 'undefined' && typeof MateQuest !== 'undefined') for (const id in MATE_QUESTS) {
      if (!G.companions[id]) continue;
      out['mq:' + id] = Talk42.safe(() => (MateQuest.started(id) ? 1 : 0) + ':' + MateQuest.n(id));
    }
    if (typeof ENSEMBLES !== 'undefined' && typeof Ens !== 'undefined') for (const k in ENSEMBLES) out['ens:' + k] = Talk42.safe(() => Ens.n(k));
    if (typeof Final !== 'undefined' && G.final) out.final = Talk42.safe(() => JSON.stringify(G.final));
    return out;
  },
  diff(a, b) {
    if (!a || !b) return [];
    return Object.keys(b).filter(k => a[k] !== undefined && a[k] !== b[k]);
  },
  check() { if (Talk42.ok()) Talk42.cp = Talk42.sigAll(); },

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
    Talk42.cp = now;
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
    const q = typeof QUESTS !== 'undefined' ? QUESTS.find(x => x.name === t) : null;
    return q ? 'q:' + q.id : null;
  },
  decorate(root) {
    if (!root || !G) return;
    const L = Talk42.list();
    root.querySelectorAll('.quest').forEach(card => {
      const k = Talk42.keyOf(card); if (!k) return;
      card.dataset.q42 = k;
      const n = L.filter(e => e.q.includes(k)).length;
      const h = card.querySelector('.q-title');
      if (h && !h.querySelector('.tk42-chip')) h.insertAdjacentHTML('beforeend', `<span class="tk42-chip" title="點卡片看對話紀錄">💬${n ? ' ' + n : ''}</span>`);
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
    const L = Talk42.list().filter(e => e.q.includes(key));
    let body = '', lastD = null;
    for (const e of L) {
      if (e.d !== lastD) { body += `<div class="tk42-day">${U.esc(State.dateStr(e.d))}</div>`; lastD = e.d; }
      body += `<div class="tk42-e ${e.ti ? 'ev' : ''}">${e.ti ? `<div class="tk42-ti">✦ ${U.esc(typeof Gender !== 'undefined' ? Gender.tx(e.ti, 'narr') : e.ti)}</div>` : ''}${e.l.map(Talk42.lineHTML).join('')}</div>`;
    }
    if (!body) body = '<p class="hint">還沒有這條任務的對話紀錄。</p>';
    body += '<p class="hint tk42-note">這項紀錄加入以前的對話沒有存下來。</p>';
    UI.modal(`<h2>📜 ${U.esc(Talk42.title(key))}・對話紀錄</h2><div class="tk42">${body}</div>`, [{ text: '關閉', cls: 'primary' }], { wide: true, cls: 'tk42-modal' });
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
          if (pre && Array.isArray(L) && L.length) {
            const keys = Talk42.diff(pre, Talk42.sigAll());
            const texts = L.slice(0, 6).map(l => Array.isArray(l) ? l[1] : null).filter(Boolean);
            if (keys.length && texts.length) Talk42.tags.push({ texts, keys });
          }
        } catch (e) { }
        return out;
      };
    }
    if (typeof Story !== 'undefined' && Story.today) {
      const td0 = Story.today;
      Story.today = function () { Talk42.tags = []; const out = td0.apply(this, arguments); try { Talk42.check(); } catch (e) { } return out; };
    }

    // —— 對話 ——
    const d0 = UI.dialog;
    UI.dialog = function (lines, onDone) {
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
          ent = { d: G.day, l: [], pre, tag };
        }
      } catch (e) { ent = null; }
      const done = function () {
        if (ent) { try { ent.closed = Talk42.sigAll(); } catch (e) { } }
        try { return onDone && onDone.apply(this, arguments); }
        finally { if (ent && !ent.done) { try { Talk42.finish(ent); } catch (e) { } } }
      };
      const out = d0.call(this, lines, done);
      if (ent) { Talk42.cur = ent; if (UI.dlg) UI.dlg._t42 = ent; }
      return out;
    };
    UI.dialog._t42 = true;
    const rd0 = UI.renderDialog;
    UI.renderDialog = function () {
      try {
        const d = UI.dlg, ent = d && d._t42, l = d && d.lines && d.lines[d.i];
        if (ent && Array.isArray(l) && typeof l[1] === 'string' && ent.at !== d.i) { ent.at = d.i; ent.l.push([Talk42.who(l[0]), l[1]]); }
      } catch (e) { }
      return rd0.apply(this, arguments);
    };
    const act0 = UI.act;
    UI.act = function (a, ds) {
      if (a === 'dlgChoice') { try { const d = UI.dlg, c = d && d.choices && d.choices[+ds.i]; if (d && d._t42 && c) d._t42.l.push(['>', String(c.text).replace(/<[^>]+>/g, '')]); } catch (e) { } }
      return act0.apply(this, arguments);
    };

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
      return function () { try { Talk42.finish(ent); } catch (e) { } return done && done.apply(this, arguments); };
    };
    if (typeof Explore !== 'undefined' && Explore.event && Explore.showEvent) {
      const ee0 = Explore.event;
      Explore.event = function () { try { if (Talk42.ok()) Talk42.evPre = Talk42.sigAll(); } catch (e) { } return ee0.apply(this, arguments); };
      const se0 = Explore.showEvent;
      Explore.showEvent = function (ev, done) { const pre = Talk42.evPre; Talk42.evPre = null; return se0.call(this, ev, evWrap(ev, pre, done)); };
    }
    if (UI.choiceEvent) {
      const ce0 = UI.choiceEvent;
      UI.choiceEvent = function (ev, sp, done) { return ce0.call(this, ev, sp, evWrap(ev, Talk42.cp, done)); };
    }

    // —— 每次畫完準備、夜晚畫面（沒有對話、視窗開著）就對一次帳 ——
    const calm = () => !Talk42.cur && !document.querySelector('#dialog.show') && !document.querySelector('#modal.show');
    for (const k of ['renderNight', 'renderPrep']) {
      if (!UI[k]) continue;
      const f0 = UI[k];
      UI[k] = function () { const out = f0.apply(this, arguments); try { if (calm()) Talk42.check(); } catch (e) { } return out; };
    }

    // —— 劇情頁的卡片 ——
    const tb0 = UI.renderTabBody;
    UI.renderTabBody = function () { const out = tb0.apply(this, arguments); try { if (UI.tab === 'story') Talk42.decorate(document.getElementById('tab-body')); } catch (e) { } return out; };
    if (typeof Night42 !== 'undefined') {
      const nd0 = Night42.decorate, nr0 = Night42.refresh;
      Night42.decorate = function () { const out = nd0.apply(this, arguments); try { Talk42.decorate(document.querySelector('#panel .night-panel > .ns42')); } catch (e) { } return out; };
      Night42.refresh = function () { const out = nr0.apply(this, arguments); try { Talk42.decorate(document.querySelector('#panel .night-panel > .ns42')); } catch (e) { } return out; };
    }
    document.addEventListener('click', (e) => {
      const card = e.target.closest && e.target.closest('.quest[data-q42]');
      if (!card || e.target.closest('button, a, summary, input, select, [data-act], [data-final]')) return;
      Talk42.show(card.dataset.q42);
    });
  };
  window.addEventListener('load', () => setTimeout(install, 0));
})();
