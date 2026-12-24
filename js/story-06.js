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
    const L = Talk42.list().filter(e => e.q.includes(key));
    let body = '', lastD = null;
    for (const e of L) {
      if (e.d !== lastD) { body += `<div class="tk42-day">${U.esc(State.dateStr(e.d))}</div>`; lastD = e.d; }
      body += `<div class="tk42-e ${e.ti ? 'ev' : ''}">${e.ti ? `<div class="tk42-ti">✦ ${U.esc(typeof Gender !== 'undefined' ? Gender.tx(e.ti, 'narr') : e.ti)}</div>` : ''}${e.l.map(Talk42.lineHTML).join('')}</div>`;
    }
    if (!body) body = '<p class="hint">還沒有這條任務的對話紀錄。</p>';
    body += '<p class="hint tk42-note">這項紀錄加入以前的對話沒有存下來。</p>';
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
          if (pre && Array.isArray(L) && L.length) {
            const keys = Talk42.diff(pre, Talk42.sigAll());
            const texts = L.slice(0, 6).map(l => Array.isArray(l) ? l[1] : null).filter(Boolean);
            if (keys.length && texts.length) Talk42.tags.push({ texts, keys });
          }
        } catch (e) { Dbg.err(e); }
        return out;
      };
    }
    if (typeof Story !== 'undefined' && Story.today) {
      const td0 = Layers.below('Story.today', 'v42talk', Story);
      Layers.add('Story.today', 'v42talk', function () { Talk42.tags = []; const out = td0.apply(this, arguments); try { Talk42.check(); } catch (e) { Dbg.err(e); } return out; }, Story);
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
      const out = d0.call(this, lines, done);
      if (ent) { Talk42.cur = ent; if (UI.dlg) UI.dlg._t42 = ent; }
      return out;
    }, UI);
    UI.dialog._t42 = true;
    const rd0 = Layers.below('UI.renderDialog', 'v42talk', UI);
    Layers.add('UI.renderDialog', 'v42talk', function () {
      try {
        const d = UI.dlg, ent = d && d._t42, l = d && d.lines && d.lines[d.i];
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
    market: '夜市我熟。戲班以前就在這種地方搭台，鑼一敲，人就圍過來了。',
    river: '戲班散的那天，我就是在這種河邊跳了一整夜。……今天不跳，陪你走走。',
    quarry: '滿地碎石頭，這雙鞋要磨壞了。……走慢點，等我。',
    tomb: '這麼靜，連個拍手的都沒有。……我才不是怕，是不習慣。',
    fox: '這片林子的霧會跟著人轉。要是有鼓點，我能在裡面跳上一整夜。',
    mech: '齒輪轉得真齊，比戲班的鼓手還準。可惜一點人味都沒有。',
    sword: '這麼多劍插在地上，沒有一把是拿來跳舞的。看著有點可惜。',
    star: '這座台子比哪個戲台都高。在這裡跳舞，星星就是看客。',
    hulao: '班主說過，唱戲唱到虎牢關，台下坐的不一定是活人。……原來是真的。',
    xia: '晚霞一整夜都不散？那這裡的戲不用點燈了。',
    guixu: '海水往下掉，連聲音都被吞進去了。……站我旁邊，別亂走。',
    jing: '鏡子裡的我還在戲班，穿的是那件舊紅衣。……我不看了，走吧。',
    yunque: '踩在雲上，腳底是軟的。這種地方，轉個圈都不知道會轉到哪裡去。',
    jie: '這個早晨我好像過過，連大堂的光都一樣。可是我想不起來是哪一天。',
  },
  xiaoqi: {
    market: '這裡是我的地盤！那個位置看到沒？我以前就在那兒頂碗。',
    river: '打水漂我可以連跳九下。……好啦，七下。看好了！',
    quarry: '黑成這樣，正好。我吞一口火給大家照路。',
    tomb: '師父說，賣藝的不要在墳前耍寶，人家笑不出來。……我今天安分一點。',
    fox: '這林子的狐火會自己飄，比我的把戲厲害。能不能教我？',
    mech: '這些機關人走路比我頂碗還穩。它們要是出來賣藝，我就沒飯吃了。',
    sword: '這麼多劍！……我只會丟飛刀，劍太重，丟不遠。',
    star: '這麼高，丟一枚銅板下去，要多久才聽得到響？……我不丟，我捨不得。',
    hulao: '這裡的鬼排隊排得真整齊。我講個笑話，你說它們會不會笑？……算了，不敢。',
    xia: '滿天都是紅的，像有人把火吞下去又吐出來。這個我可學不來。',
    guixu: '水全都往下掉。我的銅板要是滾下去，就真的找不回來了。',
    jing: '鏡子裡那個是師父。……他還沒喝酒，還在教我疊銅板。走吧，少掌櫃。',
    yunque: '在雲上頂碗，摔下去也不知道碎在誰家屋頂。……我先收起來。',
    jie: '怪了，這一段我覺得我演過。同一個把戲，同一批人，一模一樣。',
  },
  qiushui: {
    market: '人太多，眼睛忙不過來。……那攤的魚不新鮮，別買。',
    river: '這裡我每天都來。水的顏色很清，明天會是好天氣。',
    quarry: '地底下有水聲，是條暗河。這種水裡的魚沒有眼睛。',
    tomb: '我爹說，水邊撈到的東西要還回去，山上的也一樣。別亂撿。',
    fox: '霧這麼重，像天亮前的河面。跟緊，別走散。',
    mech: '這裡的水是被管子趕著走的。水不喜歡這樣。',
    sword: '山這麼高，一點水氣都沒有。我有點不習慣。',
    star: '星星映在湖裡，像撒了一網銀魚。',
    hulao: '這裡的風很乾，吹了一千年。……站在這裡，會想家。',
    xia: '這片海的顏色我沒見過。紅的水裡，魚也是紅的嗎？',
    guixu: '水往下走，不回頭。……桃溪的水，最後也是流到這裡吧。',
    jing: '鏡子裡是我爹，他的腿還好好的，在撐船。……我看一眼就好。',
    yunque: '雲在腳下流，跟水一樣。可是在這裡撒網，什麼也撈不到。',
    jie: '這天早上的霧，我見過。船、岸、水色都一樣。可是我不記得有這一天。',
  },
  laohuai: {
    market: '老伴在的時候，每年都來這裡賣蜜。那個攤位，現在換人擺了。',
    river: '這河邊的土肥，種桃樹最好。大水來之前，老頭子的果園就在下游。',
    quarry: '石頭縫裡還能長出草來。草比人有耐性。',
    tomb: '人埋下去，跟種子埋下去不一樣，不會再發芽了。……走輕一點吧。',
    fox: '這片林子的樹，老得連老頭子都要喊一聲前輩。',
    mech: '滿屋子鐵疙瘩，一片葉子都沒有。老頭子待著心慌。',
    sword: '一山的劍，像插了滿坡的樁子。可惜樁子上結不出果子。',
    star: '老頭子看了一輩子天色，今天才曉得天可以離這麼近。',
    hulao: '打過仗的地，幾百年都長不好莊稼。這土是苦的。',
    xia: '這裡的桃樹不用人照顧，結的果子也比老頭子種的大。……服氣了。',
    guixu: '水都流到這個洞裡去了。難怪有的年頭，田裡盼不到雨。',
    jing: '鏡子裡是老伴，在市集上分蜜給小孩吃。……老頭子多看一會兒，你們先走。',
    yunque: '雲上頭沒有土。老頭子的腳踩不到地，心裡不踏實。',
    jie: '這個早晨，老頭子好像過過。樹上那朵花，開的位置都一樣。',
  },
  // —— 踢館後留下來的四位：補後面的地方 ——
  tiangu: {
    fox: '這林子裡有桃花的香味。要是能摘一些回去熬糖水……先看路，先看路。',
    mech: '轉個不停的齒輪，像我鋪子裡那口磨豆的石磨。只是這裡磨不出豆漿。',
    sword: '這麼多劍，看得我牙酸。……走完這段，我要吃糖。',
    star: '星星像撒在黑糖糕上的芝麻。……我是不是餓了？',
    hulao: '這裡的人打了一輩子仗，大概沒喝過幾碗甜的。真可憐。',
    xia: '這顏色，像熬到剛好的桃膠！整座島都是甜的吧？',
    guixu: '海水是鹹的，流再多也變不成糖水。……我不喜歡這裡。',
    jing: '鏡子裡的我在笑，笑得好假。……以前的我，原來是這個樣子。',
    yunque: '這雲看起來像白糖雲片糕，可是一點味道也沒有。白高興一場。',
    jie: '這個早晨有紅豆沙的味道，跟我熬的一模一樣。可是我今天還沒開火。',
  },
  hailao: {
    fox: '這霧比海上的還濃。老子在海上不迷路，進了林子就不敢說了。',
    mech: '這些機關要是裝在船上，老子一個人就能開十艘。',
    sword: '山頂上插劍，海底下沉船。都是回不了家的東西。',
    star: '在海上，老子靠這幾顆星認方向。站這麼近看，反倒認不出來了。',
    hulao: '陸上的仗打完了，人還站在這裡。海上的人走了，至少有浪送一程。',
    xia: '這片海老子跑了大半輩子，從來沒找到這座島。……服了。',
    guixu: '跑船的都聽過這個地方，也都說千萬別來。……老子今天偏要看一眼。',
    jing: '鏡子裡有一艘船，老子認得。……不說了，走。',
    yunque: '這不就是天上的海嗎？可惜沒有帆，不然老子要試試。',
    jie: '這個早晨的風向，老子記得。可是老子明明沒過過這一天。',
  },
  huiming: {
    fox: '林子深，霧又重，正好讓人把心收回來。施主，腳下走慢一點。',
    mech: '齒輪轉了三百年，沒有一刻歇過。貧僧替它們念一句辛苦了。',
    sword: '這一整座山峰的劍，都被主人放下了。要放下並不容易，貧僧敬這些劍的主人。',
    star: '星光照到這裡，已經走了很遠的路。施主，我們也歇一歇。',
    hulao: '阿彌陀佛。貧僧多帶了些素包子。這一關的人，怕是很久沒吃過熱的了。',
    xia: '晚霞一直不散，是很好的景色。只是好景色看久了，人就不想走了。施主要留心。',
    guixu: '天下的水都流到這一個地方。貧僧煮了半輩子的湯，今天才見到最大的那口鍋。',
    jing: '鏡子裡的貧僧很年輕，端著一只空缽。……那一年的事，貧僧到現在還記得。',
    yunque: '雲在腳下，燈在兩旁，卻沒有一盞是亮的。貧僧走過很多山門，沒見過這樣的。',
    jie: '這個早晨，貧僧像是念過同一段早課。一個字都不差，可是記不得是哪一天。',
  },
  xueshou: {
    fox: '這林子裡的狐狸，本座一隻都不動。……牠們的肉是酸的。',
    mech: '這些鐵人不吃飯。不吃飯的東西，本座懶得理。',
    sword: '這麼多好鋼，埋在這裡生鏽。拿一把回去剁骨頭，剛好合用。……本座說說而已。',
    star: '星星看起來很遠。本座以前待的地方，連天都看不到。',
    hulao: '這裡死過很多人。本座的刀只見過豬羊的血，站在這裡也不太自在。',
    xia: '這裡的桃子，本座要「一個不留」。意思是，全部做成蜜餞。',
    guixu: '這麼大一鍋水，卻沒有火。可惜了。',
    jing: '鏡子裡的本座還在魔教的灶房，沒人敢嚐本座的菜。……現在有人敢了。',
    yunque: '雲上頭沒有柴，也沒有水。這種地方，本座待不久。',
    jie: '這個早晨，本座切的是同一塊肉，下刀的位置都一樣。……有人動過本座的日子。',
  },
  // —— 歸墟海眼、鏡淵、雲海天闕、碎裂迴廊 ——
  mo: {
    guixu: '「百川東到海」，書上只寫到海。海的後面是這個樣子，在下要記下來。',
    jing: '鏡中的在下還坐在考場裡，交了白卷。……如今再看，倒也不那麼難受了。',
    yunque: '雲上有樓，階上有燈。古人寫的仙境，原來不是憑空想的。',
    jie: '這個早晨在下抄過同一頁書，墨跡都還沒乾。可是在下不記得有這一天。',
  },
  miao: {
    guixu: '水一直往下流，樹根會被沖走的。青苗抓著你的手，可以嗎？',
    jing: '鏡子裡的青苗還是一顆種子，埋在土裡，誰都不認識。',
    yunque: '這裡沒有土，也沒有雨。雲是從這裡出發去澆花的嗎？',
    jie: '這裡的花開了又開，開的都是同一朵。它說它好累。',
  },
  shan: {
    guixu: '俺走鏢只走陸路，就是怕水。這個洞……俺站遠一點看。',
    jing: '鏡子裡是俺年輕時走的一趟鏢。……小掌櫃，那一趟俺不想再看。',
    yunque: '腳底下是雲，俺每一步都像踩空。小掌櫃，你走前面。',
    jie: '這條路俺像是走過，哪裡有坑都曉得。可俺明明是頭一回來。',
  },
  tie: {
    guixu: '沉在這裡的船，釘子都鏽光了。海水比什麼爐火都狠。',
    jing: '鏡子裡有一把我沒打完的劍。……回去以後，我要把它打完。',
    yunque: '台階上那些燈是誰打的？一千盞每一盞都一樣，手也太穩了吧！',
    jie: '這個早晨我打的是同一塊鐵，連火星濺的方向都一樣。好怪。',
  },
  jinling: {
    guixu: '哼，不過是個大洞……這裡的貝倒是不錯，我要帶一些回去。',
    jing: '鏡子裡的我還在金鼎樓，一個人試菜，沒有人敢說真話。……不准看！',
    yunque: '這麼高的地方，蒸東西是蒸不熟的。……我當然知道，書上寫的。',
    jie: '這道菜我今天早上做過。……不對，我是不是每天早上都做這一道？',
  },
  shenyan: {
    guixu: '這種地方最好藏東西，丟下去就沒人找得到。我得記一筆。',
    jing: '鏡子裡是我沒破的那件案子。……我每天都在想它，不差這一面鏡子。',
    yunque: '雲上的樓沒有門牌，也沒有主人。這種地方，我不知道該找誰問話。',
    jie: '這個早晨每一樣東西都擺在原位，像有人照著樣子重新擺過。我不喜歡。',
  },
  ruyan: {
    guixu: '「海的盡頭有個洞」，這段書我說了十年，一直以為是編的。',
    jing: '鏡子裡的我沒有說書，守著一間鋪子過日子。……那也是一個好故事。',
    yunque: '這一段，哪本話本都沒寫過。回去以後，全鎮只有我能說。',
    jie: '這段故事我說過。同樣的開頭，同樣的客人，連哪裡有人叫好都一樣。',
  },
  aishan: {
    guixu: '沙漠裡的人，一輩子都在找水。這裡的水卻一直往下流走，看得我心疼。',
    jing: '鏡子裡是沙海，駝隊正要出發。……我看一眼就好，看多了會想回去。',
    yunque: '這裡的雲像沙丘，風一吹就換樣子。我好像回家了。',
    jie: '這個早晨我撒的香料，分量跟昨天一樣，跟前天也一樣。……到底有幾個昨天？',
  },
  baizhi: {
    guixu: '海邊濕氣重，回去每個人喝一碗薑湯。……不許討價還價。',
    jing: '鏡子裡有一個我沒救回來的病人。……做大夫的，都有這麼一面鏡子。',
    yunque: '這裡比摘星台還高，喘不過氣就停下來。逞強的人我不治。',
    jie: '這帖藥我開過，同一個方子，同一個人。可是他的病明明早就好了。',
  },
  moyu: {
    guixu: '……沒有樹，沒有腳印。在這裡，我什麼都追不到。',
    jing: '鏡子裡是我爹的那把弓，弦還沒斷。……我知道那是假的。',
    yunque: '山頂我爬過很多座。比山頂還高的地方，是第一次。',
    jie: '這裡的腳印是我的，踩了很多遍，每一遍都踩在同一個地方。',
  },
  aniu: {
    guixu: '這麼多水往下掉，底下得有多大的缸才裝得完啊。',
    jing: '鏡子裡是俺娘，在門口等俺回去吃飯。……俺想多看一下。',
    yunque: '俺是一階一階數著上來的，數到後來就亂了。',
    jie: '這擔東西俺好像挑過，肩膀上的印子都在同一個地方。',
  },
  sunpo: {
    guixu: '婆婆這輩子沒出過鎮子，一出門就走到了海的盡頭。夠本了。',
    jing: '鏡子裡是你爹年輕的時候，坐在婆婆的茶攤上喝茶。……唉，都過去了。',
    yunque: '這麼高的地方，泡茶的水是滾不透的。回去婆婆再給你們泡好的。',
    jie: '這壺茶婆婆今天早上泡過，一樣的水、一樣的茶葉。人老了，是不是記錯了？',
  },
  // —— 雲海天闕、碎裂迴廊 ——
  lian: {
    yunque: '這裡的雲好白，像剛蒸好的饅頭。……阿蓮不是餓了，真的。',
    jie: '這鍋高湯的味道，阿蓮熬過……可是阿蓮今天還沒進廚房呀。',
  },
  qing: {
    yunque: '在雲上練劍！師父知道了一定會罵我貪玩。……可是好想試試！',
    jie: '這套劍法我今天早上練過。……不對，這個早上我練了幾次？',
  },
  jiu: {
    yunque: '活了五百年，天上倒是頭一回來。這裡比我想的冷清。',
    jie: '這裡有一股舊日子的味道，疊了很多很多層。……狐狸的鼻子不會錯。',
  },
  xuan: {
    yunque: '師父說，修道的人最後都想來這裡。貧道還沒修成，倒是先走上來了。',
    jie: '這一卦貧道算過，卦象一模一樣。……連著幾次都一樣，就不是巧合了。',
  },
  xiefu: {
    yunque: '高度：無法測量。謝夫的銅殼結霜了。謝夫，繼續走。',
    jie: '謝夫的紀錄裡，今天早上出現了很多次。謝夫，不明白。謝夫，都留著。',
  },
  yaoguang: {
    yunque: '這裡離我的星宮很近了。……可是我現在比較想回客棧。',
    jie: '這些碎掉的日子，從天上是看不見的。原來它們都掉在這裡。',
  },
  yan: {
    yunque: '三百年前有人問我，劍練到頭，是不是就到天上了。……現在我上來了，其實也沒什麼。',
    jie: '這一劍我出過。同一個早晨，同一個角度。……不只一次。',
  },
  lubu: {
    yunque: '哈哈哈！吾到天上來了！這裡的雷，夠資格替吾擂鼓！……不能去惹？好吧。',
    jie: '這個早晨吾吃過同一碗飯，還添了三次！……怎麼肚子還是餓的？',
  },
  haire: {
    yunque: '這裡沒有海，可是雲的聲音跟浪很像。燈塔要是蓋在這裡，能照得更遠。',
    jie: '這裡跟海眼很像。掉進來的東西都沒有消失，只是回不去了。',
  },
  mohui: {
    yunque: '從鏡子裡看這座天闕，看了很多次。自己走上來，是第一次。',
    jie: '被翻掉的日子，原來沒有消失。……我一直以為只有我記得。',
  },
  zhongwan: {
    jie: '地上碎的都是日子。我只會報今晚的更，這麼多天，我不知道該從哪一天報起。',
  },
  // —— 拾光（沙漏裡長出來的人，外面的地方都是第一次看到） ——
  shiguang: {
    market: '沙漏裡沒有夜市。這麼多燈，這麼多聲音，我要一樣一樣記下來。',
    river: '水一直往前流，不會翻回去。……我喜歡這條河。',
    quarry: '石頭裡壓著很久以前的日子，一層一層的。跟沙子很像。',
    tomb: '他們的日子過完了，就停在這裡。……停下來，原來是這個樣子。',
    fox: '這片林子只在深夜出現，天亮就不見。可是它每一晚都回來。',
    mech: '齒輪轉一圈，又回到原來的地方。……它們也出不去。',
    sword: '每一把劍都記得一個人。這麼多人，有沒有誰替他們數過？',
    star: '星星的光要走很久才到得了這裡，就跟我花了好久才來到客棧一樣。',
    hulao: '他們還在打一千年前的仗，不知道早就結束了。……我懂那種感覺。',
    xia: '晚霞一直不散，像有人捨不得讓這一天過完。',
    guixu: '水流下去就不見了。沙子流下去，還會被翻回來。……哪一種比較好？',
    jing: '鏡子裡是空的。……我的日子才剛開始過，還沒有可以後悔的。',
    yunque: '這裡我以前來過，是一個人來的。跟大家一起走上來，原來沒有那麼高。',
    jie: '這些碎掉的日子，每一片我都數過。……走吧，我帶路。',
  },
  guqu: {
    jie: '這裡每一步的回音都疊在一起，像同一首曲子彈了很多遍，沒有一遍彈完。',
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
  lian:     { rest: '我帶了飯糰，還是熱的。你先吃，我幫你看著路。', care: '手給我看看。……還好，只是擦破皮。回去我燉湯給你補一補。', view: '這裡真好看。等一下回去，我想把它捏成一道點心給你吃。' },
  qing:     { rest: '歇一會兒可以，劍不能離手。……肩膀借你靠，只有一下子。', care: '剛才那一下，你該躲到我後面。下次不准逞強，聽到沒有。', view: '我以前練劍，從來不抬頭看這些。……現在覺得，看一看也不耽誤。' },
  mo:       { rest: '在下背了一卷書出來，本想路上讀。走到這裡，一頁也沒翻。', care: '在下手無縛雞之力，只能替掌櫃把傷口包好。……包得不好看，見諒。', view: '此情此景，本該賦詩一首。可是在下想了半天，只想得出掌櫃的名字。' },
  jiu:      { rest: '走累了？來，坐姊姊旁邊。尾巴借你墊著，別跟人說。', care: '傷著哪裡了？……還知道喊疼，那就不要緊。別動，姊姊替你吹一吹。', view: '景色你慢慢看，姊姊先替你把後面那幾隻探頭探腦的瞪回去。……好了，看吧。' },
  tie:      { rest: '你坐！行李我來背。我力氣大，再多背一個你也行。', care: '你的護腕裂了。回去我重打一副，打厚一點，這次誰也砍不穿。', view: '好亮……像剛出爐的鐵水。我想把這個顏色打進給你的東西裡。' },
  jinling:  { rest: '哼，走這麼點路就喘。……水，拿去。我只是剛好多帶了一壺。', care: '你的手是拿鍋鏟的，傷了我找誰比廚藝去？伸過來，我看看。', view: '……還行吧。比金鼎樓的屏風好看一點。只有一點。' },
  shenyan:  { rest: '這裡視野開闊，背後是石壁，可以歇。你睡一會兒，我守著。', care: '傷口不深。下次有動靜，站到我左手邊，我的鐵尺在右手。', view: '那邊有兩條路可以下去。……好，我不看路了，看你指的那邊。' },
  ruyan:    { rest: '累了吧？我說一段書給你解悶。這一段沒在台上講過，只說給你聽。', care: '剛才嚇得我連詞都忘了。你要是有個萬一，往後我的書說給誰聽？', view: '這個景先不寫。寫進書裡，全鎮都會跑來看，我們就沒有位子坐了。' },
  aishan:   { rest: '坐下坐下！我帶了饢，掰一半給你。在沙海，饢只跟最親的人分著吃。', care: '你流血了！別動，我們那裡的藥粉很靈，撒上去明天就結痂。', view: '好看！可是沙海的星星更大。哪一天，我帶你去看。' },
  yaoguang: { rest: '我藏了兩顆糖葫蘆。一顆給你，另一顆……也給你。我看你吃就好。', care: '不要亂動，我用星光替你照一下。……好了，這樣就不疼了吧？', view: '你看，那一顆是我以前住的地方。現在我覺得，從這裡看它比較好看。' },
  yan:      { rest: '歇著。有我在，沒有東西敢靠近。', care: '傷在哪裡。……下一次，站在我的劍後面。', view: '風景不錯。……缺一壺茶。你下次記得帶。' },
  baizhi:   { rest: '坐好，把這個含著，補氣的。不准嫌苦，病人不准挑藥。', care: '手伸出來。……下次再把自己弄成這樣，我就開最苦的方子。', view: '這一帶長的草，十樣有八樣能入藥。……好吧，今晚先不採，陪你看。' },
  moyu:     { rest: '……這裡沒有野獸的味道。可以歇。', care: '……你流血了。我走前面。', view: '……石縫裡有一窩鳥。你別出聲，牠們還在睡。' },
  haire:    { rest: '以前你也是走到這裡就喊累。……沒關係，我每一次都願意等。', care: '這道傷，我以前從來沒看你受過。看來日子真的不一樣了。……疼嗎？', view: '你站那邊，我站這邊。……這樣遠遠看過去，你就像一盞燈。' },
  mohui:    { rest: '歇一會兒吧。鏡子裡沒有「累」這回事，我是跟著你才學會的。', care: '鏡子照得出你的傷，替不了你疼。……我只能在旁邊陪著。', view: '我照過很多人的從前，裡面有很多好看的地方。這一處，是我自己的。' },
  zhongwan: { rest: '以前我一個人在雲階上巡夜，累了也沒有人知道。現在累了，可以跟你說。', care: '你剛才擋在我前面。……不要再這樣了。我怕的事情不多，這是一件。', view: '這樣的景色，明天就不一樣了。……沒關係，明天的我也想看。' },
  guqu:     { rest: '歇腳的時候最適合聽曲子。想聽哪一首？彈錯了，你再告訴我。', care: '剛才那一陣太吵，我聽不見你的腳步聲，心裡很慌。……你沒事就好。', view: '風吹過這裡的聲音很好聽。我記下來了，回去譜成曲子，只彈給你聽。' },
  hongxiao: { rest: '腳痠了吧？戲班有一套鬆筋的法子，我教你。……別躲，不疼的。', care: '剛才你擋在前面那一下，比台上的武生還好看。可是我寧可你不必擋。', view: '這塊地很平，夠跳一支舞。這一支不收錢，只跳給你一個人看。' },
  qiushui:  { rest: '……坐。魚乾，分你一半。', care: '……傷口不要碰水。前面那段，我背你過去。', view: '……這裡的水很靜。你在旁邊，我覺得很安心。' },
  xueshou:  { rest: '坐下。本座帶了紅麴糕，路上墊肚子。……看什麼，本座不能帶點心嗎。', care: '誰傷的你？指給本座看。……罷了，先包紮，帳等一下再算。', view: '本座在總壇二十年，抬頭只看得到屋樑。……往旁邊站一點，你擋到本座看景了。' },
  shiguang: { rest: '我其實還不太會累。不過你想歇一下，我就陪你坐一會兒。', care: '這一幕，我在沙漏裡沒有看過。……所以我不知道你會不會疼。會嗎？', view: '以前我是隔著砂看的。現在沒有東西擋著，原來顏色這麼多。' },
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
      a: (n) => `走了一段路，你和${n}在一塊平整的石頭上坐下來歇腳。`, b: () => '歇了一會兒，兩個人的腳步都輕了一些。', heal: 0.08, aff: 5 },
    { key: 'wound', mood: 'care', title: '包紮', ok: (r) => (r.kills || 0) >= 1,
      a: (n) => `剛才那一場打完，${n}沒有馬上往前走，先回頭看了看你的手。`, b: (n) => `${n}替你把傷口包好，才肯繼續趕路。`, heal: 0.12, aff: 5 },
    { key: 'rain', mood: 'rest', title: '躲雨', ok: (r, p) => !!p.out && (G.weather === 'rain' || G.weather === 'snow'),
      a: (n) => `${G.weather === 'snow' ? '雪' : '雨'}下大了。${n}把你拉到一處能遮擋的地方，兩個人靠得很近。`, b: () => `等${G.weather === 'snow' ? '雪' : '雨'}小了一點，你們才又出發。`, aff: 7 },
    { key: 'season', mood: 'view', title: '路上的景色', ok: (r, p) => !!p.out,
      a: (n) => ['路邊的花開了一整片，風一吹，花瓣落在兩個人的肩上。', '草叢裡飛起一群螢火蟲，繞著你們轉了幾圈。', '滿地都是落葉，兩個人踩上去沙沙作響。', `呼出來的氣都是白的。${n}往你這邊靠了一點。`][State.season()],
      b: () => '你們多站了一會兒才走。', aff: 7 },
    { key: 'late', mood: 'view', title: '夜深了', ok: (r, p) => !!p.sky && !r.area.town && Love45.min(r) >= 24 * 60,
      a: () => '夜已經很深了。走到一處開闊的地方，頭頂的天空一下子亮了起來。', b: (n) => `${n}沒有催你。兩個人並肩看了很久。`, aff: 7 },
    { key: 'town', mood: 'view', title: '並肩', ok: (r) => !!r.area.town,
      a: (n, r) => `${r.areaId === 'river' ? '月光照在河面上' : '燈一盞一盞亮著'}。${n}走在你旁邊，袖子不時碰到你的手。`, b: () => '這一段路不長，你們走得比平常慢。', aff: 7 },
    { key: 'gift', mood: null, title: '遞過來的東西', ok: (r) => !r.area.town,
      a: (n) => `${n}在前面蹲了下來，從角落裡撿起一樣東西，擦乾淨了才遞給你。`, b: (n) => `${n}沒有多說什麼，只是把它放進你的手裡。`, loot: 0.6, aff: 5 },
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
      ['lian', '少掌櫃，夜裡出門要是被逼到沒地方躲，就把鍋舉起來。'],
      ['lian', '鍋底最厚。接招跟接熱油一樣，不能硬頂，要順著它往外推。來，我拿鍋鏟當刀，你接接看。'],
      ['narr', '阿蓮的鍋鏟來來回回敲了十幾下。最後一下，你把鍋一偏，鍋鏟被彈了回去，阿蓮笑著說可以了。'],
    ],
    xuan: [
      ['xuan', '少掌櫃，這張定身符，貧道教你畫。照理說不能外傳，可是我們是道友，師父應該不會知道……吧。'],
      ['xuan', '筆一落下去就不能停，最後那一勾要往上挑，雷才請得下來。你看，像這樣。'],
      ['narr', '你畫的符比玄塵的還歪，貼上去卻真的冒出一點電光。玄塵盯著它看了半天，小聲問你，可不可以跟{她|他}換一張。'],
    ],
    tie: [
      ['tie', '{P}，站過來。拿錘子不是靠手臂，是靠腰。'],
      ['tie', '姜家打鐵只看一樣東西，就是鐵的顏色。紅得發亮的時候下錘，偏黃了就收手。我爹把這個教給我，現在我教給你。'],
      ['narr', '爐火把兩個人照得滿臉通紅。你打出來的那塊鐵歪得像一片菜葉。鐵兒看了很久，把它掛在爐子旁邊，說等你打出比它好的，才准拿下來。'],
    ],
    xueshou: [
      ['xueshou', '把手伸出來。本座看你顛鍋，看了這麼多天，火候夠了。'],
      ['xueshou', '這一掌的力氣跟揉麵一樣，從腳底起，到掌心才放出去。掌心會燙，那是紅麴的火，不是本座要燒你。'],
      ['narr', '血手廚魔握著你的手腕，一掌拍在院子裡的木樁上。木樁上留下一個焦紅的掌印，飄出一股紅麴的香味。'],
    ],
    aishan: [
      ['aishan', '{P}，駝隊在沙漠裡紮營，晚上要是有狼摸過來，我們就這樣做。'],
      ['aishan', '油燒到冒煙，手要穩，鍋往前一送，火就跟著出去。火一亮，狼就不敢靠近了。'],
      ['narr', '艾山把鍋交到你手上。你學著往前一送，一道火舌竄出去，把整個後院照得通亮。'],
    ],
    mo: [
      ['mo', '{P}，在下這套理帳的法子，書上沒有，是落榜那幾年在別人的帳房裡學會的。'],
      ['mo', '帳要先從客人的臉上算一遍，再落到紙上。哪一桌會加菜、哪一桌坐不久，看一眼就知道了。'],
      ['narr', '白墨把算盤推到你面前，一顆一顆教你撥。撥到三更，你算出來的帳跟白墨的一模一樣。'],
    ],
    aniu: [
      ['aniu', '少掌櫃，挑擔子不能光靠力氣。俺爹教過俺一個法子。'],
      ['aniu', '扁擔壓在肩膀這裡，不是脖子。走路跟著扁擔晃的拍子走，它往上，你就邁步，這樣走一整天都不累。'],
      ['narr', '阿牛讓你挑著兩桶水在後院繞圈。繞到第十圈，你的腳步總算跟上了扁擔的拍子。'],
    ],
    moyu: [
      ['moyu', '……看那棵樹。樹枝上有什麼？'],
      ['moyu', '不要找，要等。風一吹，往不對的方向動的那個，就是活的。野獸也一樣，破綻都在牠動的那一下。'],
      ['narr', '你盯著樹枝看了很久，終於看見一隻貓頭鷹眨了一下眼睛。墨羽點點頭，沒有再說話。'],
    ],
    lubu: [
      ['lubu', '義父！吾今天要把天下無雙的本事，傳給義父！'],
      ['lubu', '戰意這東西不用學。站上去的時候，心裡只想一件事：這一仗，吾不會輸。然後腳下要快，比對手快一步就夠了！'],
      ['narr', '呂布在後院跑了三圈給你看，快得只看得見兩根雉雞翎在飄。你跟著跑了一圈，喘了很久。'],
    ],
    shan: [
      ['shan', '小掌櫃，走鏢的人身上沒有不帶傷的。俺這身硬功夫，是挨打挨出來的。'],
      ['shan', '吸一口氣，沉到肚子裡，憋住。俺打你一拳，你別躲，也別怕。氣在，人就在。'],
      ['narr', '鐵山的拳頭只在你胸口輕輕碰了一下，你還是退了兩步。他哈哈大笑，說明天再來。'],
    ],
    shenyan: [
      ['shenyan', '{P}，查案先看鞋。鞋底沾的是什麼泥，就知道這個人從哪裡來。'],
      ['shenyan', '再看手。說謊的人手會找事做，摸袖子、摸茶杯。夜裡出門也一樣，路上的東西被動過，一定會留下痕跡。'],
      ['narr', '沈硯指著大堂裡的空桌，一桌一桌考你白天坐在那裡的是什麼客人。考到最後一桌，你全答對了。'],
    ],
    huiming: [
      ['huiming', '施主，這碗禪湯的方子，貧僧本來只傳給寺裡管齋堂的師弟。'],
      ['huiming', '湯裡沒有什麼仙藥，就是薑、紅棗和一把炒過的米。要緊的是遞過去的時候，叫一聲對方的名字。人倒下了，聽見有人叫，才肯醒過來。'],
      ['narr', '慧明在灶房煮了一小鍋，看著你一步一步照做。湯煮好的時候，滿屋子都是米香。'],
    ],
    miao: [
      ['miao', '吶吶，你把耳朵貼在土上。聽到了嗎？'],
      ['miao', '草木吸氣的聲音很小，渴了會變得急急的。聽得懂它們在說什麼，就知道什麼時候該澆水、什麼時候該讓它們睡覺。'],
      ['narr', '你在田埂上趴了半個時辰，真的聽見了一點細細的沙沙聲。青苗開心得在田裡轉圈。'],
    ],
    jiu: [
      ['jiu', '小掌櫃，把手給我。……別緊張，燒不到你。'],
      ['jiu', '青丘的火跟灶裡的火不一樣，鎧甲、鱗片都擋不住它。你心裡想著要護住誰，它就往前燒。'],
      ['narr', '胡九娘在你掌心點了一下，一簇青色的小火苗冒了出來。不燙，只覺得手心暖暖的。'],
    ],
    jinling: [
      ['jinling', '{P}，金鼎樓的刀法從來不外傳。……你不是外人，所以不算外傳。'],
      ['jinling', '手腕不要動，動的是手肘。下刀之前先看紋路，順著紋路切，肉才不會散。好，切一片給我看。'],
      ['narr', '你切完了一整塊豬肉。金鈴把最後一片舉到燈下看了很久，哼了一聲，說還能入口。'],
    ],
    ruyan: [
      ['ruyan', '{P}，說書最難的不是故事，是停下來的地方。'],
      ['ruyan', '說到最要緊的那一句，先停一口氣，再拍一下醒木。客人捨不得走，就會再點一壺茶。你來試試，就說我們客棧的事。'],
      ['narr', '你學著拍醒木，說了一段客棧開張的事。柳如煙聽完，在本子上記了一行字，笑著說可以出師了。'],
    ],
    xiefu: [
      ['xiefu', '少掌櫃。謝夫要交給你一樣東西：控火的紀錄。'],
      ['xiefu', '火候分九段。油面起細紋是三段，冒青煙是六段，青煙轉白是九段。主人花了十一年才記熟，謝夫已經全部刻進這塊玉簡。'],
      ['narr', '謝夫遞過來一塊溫溫的玉簡。你拿著它守在灶前，看著油面一段一段變化，一直看到天亮。'],
    ],
    baizhi: [
      ['baizhi', '手伸出來。不是我要替你把脈，是你要替我把。'],
      ['baizhi', '三根手指，輕輕按。跳得穩是平安，跳得急是累了，跳得亂……就是心裡有事。往後出門有人受傷，你也知道該怎麼辦。'],
      ['narr', '你按著白芷的手腕數了很久。她說你數錯了，可是她的脈確實跳得有點亂。'],
    ],
    sunpo: [
      ['sunpo', '乖孫，來，坐到婆婆旁邊。炒茶這件事，婆婆炒了四十年，今天教給你。'],
      ['sunpo', '手不要怕燙。葉子在鍋裡翻的聲音從沙沙變成脆脆的，就起鍋。急了會焦，慢了會悶，跟過日子一樣。'],
      ['narr', '你的手被燙紅了兩次。第三鍋起鍋的時候，孫婆婆聞了一下，點點頭說：「是我們家的味道了。」'],
    ],
    haire: [
      ['haire', '{P}，這首漁歌，是我在燈塔上唱給回不了家的人聽的。'],
      ['haire', '不用唱得好聽，只要慢，慢得跟潮水一樣。受了傷的人聽著聽著，呼吸會跟著放慢，就沒那麼痛了。'],
      ['narr', '海若唱一句，你跟一句。唱到後來，後院安靜得只剩下你們兩個人的聲音。'],
    ],
    mohui: [
      ['mohui', '{P}，鏡子照人，照的是對方自己看不到的那一面。'],
      ['mohui', '拿著這片碎鏡對準對手。不要看他的臉，看他的影子。影子先動的地方，就是他要出手的地方，也是他的破綻。'],
      ['narr', '莫回把一小片碎鏡放進你手裡。鏡面冰冰的，照出來的你，比平常清楚一點。'],
    ],
    tiangu: [
      ['tiangu', '少掌櫃，招呼客人就跟熬糖水一樣，火候要對。'],
      ['tiangu', '客人皺著眉進門，先別問要吃什麼，先誇他一句，再端一碗溫的給他。心先甜了，嘴才會開。'],
      ['narr', '甜姑拉著你在大堂門口練了一晚上的笑臉和好話。練到後來，你說的好話連甜姑都聽得笑出來。'],
    ],
    hailao: [
      ['hailao', '少掌櫃，船上打架跟岸上不一樣，腳底下一直在晃。'],
      ['hailao', '兩腳打開，膝蓋放軟，讓浪從腳底過去。等船晃回來的那一下，整個人跟著一拳打出去。在岸上也一樣，地不晃，你就自己晃。'],
      ['narr', '海老大把你拉到井邊的石板上，一晚上教了一百拳。最後一拳打在沙包上，沙包晃了好久才停。'],
    ],
    zhongwan: [
      ['zhongwan', '{P}，報更的鐘要敲得很輕。敲重了，人會嚇醒；敲輕了，人會停下來聽。'],
      ['zhongwan', '對妖物也一樣。不用大聲，只要它聽見了，就會停一下。你敲敲看，輕一點。'],
      ['narr', '鍾晚把她巡夜用的那口小鐘提到你面前，又把短木槌放進你手裡。你輕輕敲了一下，後院的蟲聲停了好一會兒，才又慢慢響起來。'],
    ],
    guqu: [
      ['guqu', '{P}，曲子有兩種。一種讓人安靜下來，一種讓人站起來。今天教你的是第二種。'],
      ['guqu', '鼓點要比心跳快一點點。大家聽到了，腳步會跟著快，手也會跟著有力。你先拍拍看，跟著我的弦。'],
      ['narr', '你拍著桌子，顧曲撥著那把少一根弦的琵琶。拍到後來，連已經睡下的人都起來跟著打拍子。'],
    ],
    hongxiao: [
      ['hongxiao', '{P}，站好。上台的人，第一眼要讓人看見你，第二眼要讓人捨不得移開。'],
      ['hongxiao', '袖子一甩，眼睛跟著袖子走，最後落在客人身上。……不是叫你瞪人！眼神放軟一點。'],
      ['narr', '紅綃在後院教了你一整晚的轉身和甩袖。最後一次轉完，她難得沒有挑毛病，只說了一句：「還行。」'],
    ],
    xiaoqi: [
      ['xiaoqi', '少掌櫃，接碗的訣竅我只說一遍：不要看手，要看碗。'],
      ['xiaoqi', '碗往哪裡掉，腳就先往哪裡去。人到了，手自然接得住。來，我丟了！一、二、三！'],
      ['narr', '你接住了第三個碗，摔破了第四個。陸小七說陸家班的規矩是摔破的碗自己賠，第五個你就接住了。'],
    ],
    qiushui: [
      ['qiushui', '……網要這樣拿。手放鬆，腰轉過去，網就會自己張開。'],
      ['qiushui', '看水色。水發青，魚在深處；水發白，魚在淺灘。撒網之前，先看一眼。'],
      ['narr', '秋水帶你到桃溪邊試了一網，撈上來三條魚。她說第一次就有魚，算你厲害。'],
    ],
    laohuai: [
      ['laohuai', '來，抓一把土。……不是這樣抓，要用手心捏。'],
      ['laohuai', '捏得成團、一碰就散的是好土。黏手的要多摻沙，捏不成團的要多施肥。種了一輩子田，看的就是這一把。'],
      ['narr', '槐伯帶著你一壟一壟地走，每一壟都要你捏一把土說給他聽。走到最後一壟，天已經亮了。'],
    ],
    shiguang: [
      ['shiguang', '{P}，我在沙漏底下看了很久。大家做過的事、說過的話，我都記得。'],
      ['shiguang', '阿蓮怎麼切菜、你叔父怎麼招呼客人、大家出門前怎麼互相看一眼……今天一樣一樣說給你聽。'],
      ['narr', '拾光說了一整晚。有些事你好像早就知道，有些事是第一次聽，卻覺得很熟悉。'],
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
      return Teach45.night('qing') && !G.dungeon.flags.qingSkill && !Teach45.keep('qinglan');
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
      return cb0.call(this, id, () => {
        try {
          if (id === 'qing' && MateQuest.teachReady('qing') && MateQuest.teach) return MateQuest.teach(after);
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
      ['narr', '夜裡，你端著茶到後院。劍無歸正在練劍，看見你，收了劍，把那柄無名斷劍橫放在石桌上。'],
      ['yan', '我在孤峰上待了三百年。來向我求劍的人不少，可是我一個也沒有收。'],
      ['yan', '他們要的是劍仙的名號。你跟他們不一樣，你心裡想的只有把這間店守好。'],
      ['yan', '我那位故人也是這樣。他菜刀拿得比誰都穩，可是一輩子都沒想過要贏過誰。'],
      ['yan', '我以前練劍，只想著要贏。後來有人拿命替我擋了一劍，我才知道劍該拿來做什麼。你還沒有學劍，就已經在做這件事了。'],
      ['narr', '劍無歸把斷劍推到你面前。'],
      ['yan', '你收下它，就是我的弟子了。叫我一聲師父吧。'],
      ['player', '……師父。那我以後，不能再叫您老前輩了？'],
      ['yan', '不能。這就是第一條門規：往後再讓我聽見「老前輩」三個字，後院的柴就歸你一個人劈。'],
      ['yan', '做我的弟子，總得會一招像樣的劍法。你看好了，這一式叫「劍氣縱橫」，我只演一遍。'],
      ['narr', '劍氣掃過整個後院。院子裡的落葉全被掃到了牆邊，石桌上那杯茶連一圈波紋也沒有。'],
    ],
    // 二周目起，「茶約」還沒做完
    quest: [['yan', '茶約是另一件事。等那壺茶泡成了，我再跟你說。']],
    tail: [['narr', '你成了白髮劍仙唯一的弟子。（少掌櫃體魄、身法 +50）']],
    c1tail: [['narr', '（劍無歸好像還有一件事沒有說。）']],
    done() { G.family = G.family || {}; G.family.yan = true; const R = ROMANCE.yan; if (R && R.gift) R.gift(); },
    note: '師徒【劍無歸】',
  },
  yaoguang: {
    lines: [
      ['narr', '夜裡，瑤光拉著你爬上屋頂，指著北斗的方向。'],
      ['yaoguang', '{P}，你看，勺柄最尾端的那個位置，以前是我。'],
      ['yaoguang', '在天上的時候，我每天照著一樣的路轉圈圈。天樞姊姊只盯著皇帝發脾氣，天璇姊姊整天算著誰家欠因果，從來沒人問過我「今天過得好不好、晚飯想吃什麼」。'],
      ['yaoguang', '來到這裡以後，你每天都問。我一開始不知道要怎麼回答，後來才發現，我每天都有事情想告訴你。'],
      ['player', '往後也可以每天說。'],
      ['yaoguang', '嗯！鎮上的人說，這樣的人叫「知己」。'],
      ['narr', '瑤光攤開手掌，掌心浮起一點很小的星光，輕輕按在你的胸口。'],
      ['yaoguang', '這是星宮護身的法子，叫「星輝垂護」。本來只能教給同一片天上的人。'],
      ['yaoguang', '現在我住在這裡，這裡就是我的天。往後你出門，它會替我看著你。'],
    ],
    quest: [['yaoguang', '還有一句話，要等心願完成了才能說。你要等我。']],
    c1: [
      ['yaoguang', '天上的姊姊們說，掉下來的星星，還不能說「喜歡」。'],
      ['yaoguang', '所以有一句話，我先藏著。{P}，你不要忘記喔，我還欠你一句話。'],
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
      ['narr', '下雪的夜裡，劍無歸在後院泡了一壺茶。用的是那天剩下的雲頂仙茶。'],
      ['yan', '三百年前，有個人說要用這種茶替我泡一壺。可是他沒有等到我。'],
      ['yan', '我本來以為，我會一個人喝這壺茶，一直喝到天荒地老。'],
      ['yan', '……可是那壺歸來茶，最後是你泡成的。'],
      ['yan', '做師父的，本來不該對弟子說這種話，所以我只問一次。往後的茶，你願不願意都陪我一起喝？'],
    ],
    yesText: '「願意。」（成為戀人）', noText: '「師父。」（維持師徒）',
    yes: [['yan', '……傻子。我比你大三百歲。'], ['yan', '算了。你泡的茶還是很難喝，可是我喝慣了。往後的茶，就都歸你泡吧。'], ['narr', '雪落在兩隻茶杯裡，很快就化了。']],
    no: [['yan', '……也好。'], ['yan', '那我就還是你的師父。你叫的這一聲師父，我聽不膩。'], ['narr', '你們還是師徒。']],
    // 那一晚沒有下雪
    dry: [['下雪的夜裡，劍無歸在後院泡了一壺茶。', '夜裡，劍無歸在後院泡了一壺茶。'], ['雪落在兩隻茶杯裡，很快就化了。', '兩隻茶杯裡的茶，冒著一樣的熱氣。']],
    keep: 'family',
  },
  yaoguang: {
    ask: [
      ['narr', '流星雨的夜晚，瑤光拉著你爬上客棧的屋頂。'],
      ['yaoguang', '{P}，天上的姊姊們說，只要我願意，隨時可以回去。'],
      ['yaoguang', '可是我想留在這裡。留在……你身邊。'],
      ['yaoguang', '我偷翻了鎮上說書人的話本子，人間說喜歡一個人的時候，好像都是這樣講的：「我喜歡你」。……欸，是這樣嗎？我沒念反吧？'],
    ],
    yesText: '回應這份心意（成為戀人）', noText: '珍惜彼此，維持知己',
    yes: [['yaoguang', '……原來被人喜歡，臉會這麼燙。天上可沒有這種事。'], ['narr', '那一夜，瑤光在屋頂上一直笑，笑到流星雨都下完了。']],
    no: [['yaoguang', '……嗯，我懂了。人間的喜歡，有很多種。'], ['yaoguang', '那我還是你最好的朋友。每天晚上，我都會幫你看星星。'], ['narr', '你們還是知己。']],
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
  lian: [['lian', '少掌櫃，阿蓮第一次替你煎蛋，手就自己把蛋多翻了一面。……你從來沒有跟阿蓮說過，你喜歡吃老一點的。']],
  qing: [['qing', '{P}，有一件事我想不通。你第一次叫我端菜，還沒說是哪一桌，我的腳就先往那邊走了。']],
  mo: [['mo', '掌櫃，有一件事在下算不清楚。頭一天翻開這本帳，還沒看到你的字，在下就知道你的「叁」會少寫一橫。']],
  miao: [['miao', '吶吶，好奇怪喔。我第一次聽到你走路的聲音，就知道是你耶。可是那時候，我還沒有看過你呀！']],
  shan: [['shan', '小掌櫃，說來也怪，俺頭一天來，就覺得這張凳子是俺坐慣的。']],
  jiu: [['jiu', '小掌櫃，有件事姊姊想不通。頭一回在這裡喝酒，你還背對著姊姊，姊姊就知道你回頭的時候會先笑。']],
  tie: [['tie', '少掌櫃，我跟你說一件怪事喔。我第一天來，沒有問人，就知道小火爐要架在後院的哪個角落。連風往哪邊吹，我都知道！']],
  xuan: [['xuan', '少掌櫃，有一件事貧道不敢寫信告訴師父。貧道頭一次踏進這間客棧，就知道樓上哪一扇窗子關不緊。……貧道明明沒有學過算命。']],
  jinling: [['jinling', '喂。我第一次煮菜給你吃，就知道你吃到喜歡的，會先不說話。……我、我可沒有在注意你！']],
  shenyan: [['shenyan', '有一件事，我查不出原因。我第一次看到你，就知道你說謊的時候會摸耳朵。可是那時候，你還沒有對我說過謊。']],
  ruyan: [['ruyan', '少掌櫃，我寫書寫到你開口的地方，從來不用停筆想。你還沒有說過的話，我好像早就聽過了。']],
  aishan: [['aishan', '少掌櫃，奇怪得很！我來這裡烤第一次肉，手自己就把你那一串的辣椒抖掉了一半。你又沒有跟我說過！']],
  lubu: [['lubu', '少掌櫃，有一件事吾想不通。樓梯的第三階缺了一角，沒有人告訴過吾，吾頭一天就知道要把腳抬高。']],
  xiefu: [['xiefu', '報告。謝夫的紀錄裡有一筆：少掌櫃的菜，鹽要少放半勺。這一筆，沒有日期，也查不到是誰寫的。']],
  baizhi: [['baizhi', '我第一次替你把脈，手指還沒有放上去，就知道你左手的脈會比右手慢一點。……我以前，應該沒有替你看過病才對。']],
  moyu: [['moyu', '……你的腳步聲，我第一天就認得。山裡的東西，我要聽過好幾回才會記住。']],
  aniu: [['aniu', '少掌櫃，俺腦袋不好，可是有一件事俺記得很清楚。俺頭一天來，還沒有人告訴俺米缸在哪裡，俺就扛著米走過去了。']],
  sunpo: [['sunpo', '乖孫啊，婆婆跟你說一件怪事。你頭一回來陪婆婆喝茶，婆婆還沒問，手就先替你拿了那只缺角的杯子。你說巧不巧，你偏偏就愛用那一只。']],
  haire: [['haire', '我還沒有見過你的時候，就知道你走路，左腳會比右腳重一點。……可是水鏡裡，是聽不到腳步聲的。']],
  mohui: [['mohui', '我照過的人，隔天就不記得長什麼樣子了。可是你的臉，我還沒有照過，就已經會畫了。']],
  tiangu: [['tiangu', '少掌櫃，我跟你說喔，我第一次替你盛糖水，手自己就少放了半勺糖。那時候，你可還沒有嫌過我的糖水太甜呢！']],
  hailao: [['hailao', '少掌櫃，老子跟你說一件邪門的事。老子頭一回爬上你這屋頂，摸黑就知道哪一片瓦是鬆的。老子是跑船的，怎麼會曉得你家的屋頂！']],
  zhongwan: [['zhongwan', '少掌櫃，我第一次在這裡報更，還沒有走到你的窗子外面，就先把腳步放輕了。……沒有人跟我說過，你睡得很淺。']],
  guqu: [['guqu', '少掌櫃，我第一次聽你哼歌，就知道你下一句會走音。……可是在那之前，我沒有聽過你哼歌。']],
  hongxiao: [['hongxiao', '喂，我問你。我頭一次站上那座表演台，就知道左邊那塊板子踩下去會響。……我又沒有來過，你說奇不奇怪？']],
  xiaoqi: [['xiaoqi', '少掌櫃，你第一次看我拋碗，我就知道你會在第四個的時候閉眼睛，所以特地把第四個拋低一點。……咦，我怎麼會知道？']],
  qiushui: [['qiushui', '……你第一次上我的船，我就把左邊的位子空出來了。沒有人告訴過我，你坐右邊會暈。']],
  laohuai: [['laohuai', '少掌櫃，老頭子的記性不行嘍。可是你頭一回來跟我學種菜，我就曉得你會把豆子埋得太深。你說，我是從哪裡曉得的？']],
  huiming: [['huiming', '施主，貧僧有一件事參不透。頭一次替施主盛粥，貧僧就知道，施主會說「再來半碗」。']],
  xueshou: [['xueshou', '本座有件事想不通。第一天進灶房，本座就知道你把鹽罐放在哪裡。……本座以前，可沒有來過你的灶房。']],
  yan: [['yan', '……有件事，我想不通。'], ['yan', '我活了三百年，信得過的人用一隻手就數得完。可是對你，我從第一天就信得過。我自己也不知道為什麼。']],
  yaoguang: [['yaoguang', '{P}，我第一次看到你的時候，就覺得這個人我找了很久。'], ['yaoguang', '明明我們才剛認識。我也不知道為什麼，就是覺得你很親近。']],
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
    return (BOND46_LINES[id] || [[id, '有一件事，我一直想不通。'], [id, fam ? '我們認識明明沒有多久，我卻覺得已經認識你很久了。我也不知道為什麼，看到你就覺得親近。' : '我們認識明明沒有多久，我卻覺得已經認識你很久了。我也不知道為什麼，對你有一種莫名的好感。']]).map(l => [...l]);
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
        "gate": [["lian","少掌櫃，茶棚的婆婆這麼晚了還沒收攤，一個人守著一壺熱水呢。"],["lian","夜裡風這麼涼，阿蓮想過去跟她買一碗茶。有客人坐下來，她就不會那麼冷清了。"],["player","好啊，我也想喝一碗熱的。"]],   // v159：村口第一次同行
        "dock": [["lian","少掌櫃你聞，那艘貨船上運的是新米！米糠的味道香香的。"],["player","我們灶房的米缸還有半缸呢。"],["lian","新米煮的粥跟舊米不一樣嘛……阿蓮只要一小袋就好，明天早上煮給大家吃。"]],   // v159：碼頭第一次同行
        "1": [["lian","夜市的糖葫蘆做得真好，糖衣要熬到能拉絲才會這麼脆，阿蓮回去也想試試看。"],["lian","少掌櫃，那邊的烤串用的是什麼香料呀？阿蓮想去聞一下。"],["player","妳要去聞可以，但是別又站在人家攤子前面記上半個時辰喔。"]],
      },
      river: {
        "1": [["lian","小時候，爹常帶阿蓮去河邊挑魚。爹說只要看魚的眼睛亮不亮，就知道這條魚新不新鮮。"],["lian","晚上的溪蝦比較肥喔。少掌櫃，我們撈幾隻回去，明天阿蓮就可以做蝦餅了。"]],
      },
      quarry: {
        "1": [["lian","這裡的石頭又冷又硬，不過拿回去壓醃菜的缸子倒是剛剛好。"],["player","妳是來挖礦的，還是來挑醃菜石的？"],["lian","阿蓮……礦要挖，醃菜石也想挑呀。"]],
        "2": [["lian","礦車上還放著一個飯盒，打開來是空的。礦工們離開的那一天，應該有先把飯吃飽吧。"]],
        "3": [["lian","少掌櫃，這裡好涼喔。豆腐要是放在這裡，夏天也不會壞掉。"],["player","那每天來拿豆腐，得走上一個時辰。"],["lian","……那還是放在後院的井裡好了。"]],
        "4": [["lian","這些水晶亮晶晶的，好像冰糖呀……少掌櫃放心，阿蓮不會去舔的，真的。"]],
        "5": [["lian","好、好熱……這裡的火這麼大，鍋子一放上去，菜馬上就焦了。"],["lian","少掌櫃，我們不要往裡面走太深，好不好？"]],
        "deep": [["lian","這裡就像一口很大的灶，可是一直都沒有人來顧。"],["lian","灶顧久了就看得出來，火現在是餓著還是飽著。……少掌櫃，這裡的火是餓的。"]],
      },
      tomb: {
        "1": [["lian","少、少掌櫃，阿蓮可以抓著你的袖子嗎？……阿蓮只是怕你走丟而已。"],["player","好，抓緊一點，我也怕我走丟。"]],
        "2": [["lian","少掌櫃……好像有東西在看我們。阿蓮不回頭，你也不要回頭喔。"]],
        "3": [["lian","這麼大的一座墳，供桌上卻什麼都沒有擺。下次來的時候，阿蓮帶幾個饅頭來供著吧。"]],
        "4": [["lian","烏鴉叫得好大聲……埋在這裡的人連一塊碑都沒有，應該也沒有人來給他們送飯吧。"],["lian","要是當年有人迷路困在這兒，連口熱水都喝不上，該多難受呀……等回客棧，阿蓮多蒸一籠饅頭給大家壓壓驚。"]],
        "5": [["lian","石、石人的眼睛好像跟著我們在動……少掌櫃，袖子再借阿蓮一下。"],["player","妳再這樣扯下去，我的袖子就要被妳扯下來了。"]],
        "6": [["lian","這裡的火是綠色的……要是用這種火煮東西，煮出來一定不好吃。"],["lian","那口棺材好大。阿蓮聽說，躺在裡面的將軍到現在都還沒有睡著……"]],
        "deep": [["lian","少掌櫃，船上有一只空碗，擺得端端正正的。"],["player","別去拿，那不是我們的。"],["lian","阿蓮沒有要拿。阿蓮只是在想，撐這艘船的人，今天吃飯了沒有。"]],
      },
      fox: {
        "1": [["lian","林子裡好香呀，不知道是哪一種花草的味道，阿蓮好想摘一點回去入菜。"],["player","說不定是狐仙種的喔。"],["lian","那、那阿蓮先問一聲。……狐仙，阿蓮可以摘一朵嗎？"]],
        "2": [["lian","霧這麼濃，阿蓮剛剛想挖的那支筍，已經找不到了。"],["player","我們都快迷路了，妳這種時候還在想筍啊。"]],
        "3": [["lian","這溪水好清好冰，拿來發豆芽，一定又白又胖。"],["player","這麼漂亮的地方，妳只想到豆芽啊？"],["lian","漂、漂亮也有看到啦……可是豆芽真的會很好吃嘛。"]],
        "4": [["lian","這裡有好多小小的墳，每一座前面都放著花。原來一直有人記得這些狐狸呢。"]],
        "5": [["lian","樹上綁了好多紅繩，每一條應該都是一個人許的願望吧。"],["lian","阿蓮也想綁一條。至於阿蓮的願望是什麼……不、不能告訴少掌櫃。"]],
        "deep": [["lian","雪下得好大，睫毛上都是。"],["lian","少掌櫃，阿蓮的手好冰。等回到客棧，阿蓮一定要煮一鍋熱湯給大家喝。"]],
      },
      mech: {
        "1": [["lian","牆縫裡彈出來的銅刃切風又快又齊，比阿蓮切菜還整齊，看得背後都涼涼的。"],["lian","呀！地板陷下去了……少掌櫃，是阿蓮太重了嗎？"],["player","這裡的地板每一塊都會陷下去，跟妳重不重沒有關係。"]],
        "2": [["lian","好大的齒輪呀。它轉得這麼慢，看起來就像石磨在磨豆漿一樣。"],["lian","兩邊的銅人站得好整齊，阿蓮不敢從中間走……"]],
        "3": [["lian","少掌櫃你看，水裡面有小魚耶！牠們會不會被水車捲進去呀？"],["player","應該會從旁邊繞過去吧。"],["lian","……嗯，真的有繞過去。那阿蓮就放心了。"]],
        "4": [["lian","爐火還在燒，工坊裡的人卻不在了，就像菜煮到一半突然被人叫走一樣。"],["lian","桌上那個東西只做了一半就放著了，做它的人一定很想把它做完吧。"]],
        "deep": [["lian","只有中間那個位子是空著的，就像一桌菜都上齊了，主人卻還沒有來。"]],
      },
      sword: {
        "1": [["lian","這裡插了這麼多劍，可是阿蓮還是覺得菜刀最好用。"],["lian","這些劍都生鏽了。刀也是一樣，一直放著不磨就會變成這樣。"],["lian","……阿蓮自己的那一把刀，也已經放了很久沒有拿出來了。"]],
        "2": [["lian","坑底下有聲音，是那些劍在叫嗎？少掌櫃，你不要站得太靠邊喔。"]],
        "3": [["lian","這池水好冰喔！少掌櫃，你的手借阿蓮捂一下。"],["player","妳不是才剛把手伸進去？"],["lian","就是因為伸進去了才冰嘛！"]],
        "4": [["lian","好高的劍，比阿蓮還高……風好大，少掌櫃，阿蓮快站不穩了。"],["player","妳抓著我的手，眼睛不要去看崖下面。"]],
        "deep": [["lian","少掌櫃，這裡的劍都好尖，你把袖子捲起來，才不會勾破。"],["player","勾破了再補就好。"],["lian","可是每次都是阿蓮在補呀……"]],
      },
      star: {
        "1": [["lian","這裡離天好近。爹說過，御膳房的燈像星星一樣，整夜不熄。"],["player","那妳爹有沒有說過，御膳房為什麼不熄燈？"],["lian","他說怕皇上半夜肚子餓。……皇上也跟少掌櫃一樣會半夜找東西吃呢。"]],
        "2": [["lian","少掌櫃你看，湖裡有兩個月亮耶！天上一個、水裡一個！"],["player","那妳要哪一個？"],["lian","水裡那一個，離得比較近嘛。"]],
        "3": [["lian","腳、腳下面是銀河……少掌櫃，阿蓮可以閉著眼睛走嗎？"],["player","可以啊，妳把眼睛閉上，我牽著妳走過去。"]],
        "4": [["lian","好高喔。少掌櫃，我們客棧在哪一邊呀？"],["player","應該是那邊，有一點點亮的地方。"],["lian","……灶火有沒有關好呢？阿蓮越看越擔心。"]],
        "deep": [["lian","石頭都燒黑了，還有好多抓痕……是什麼東西這麼生氣呀。"],["player","牠可能也不是生氣，是急了。"],["lian","那牠是不是也想回家？"]],
      },
      hulao: {
        "1": [["lian","風裡有鐵鏽的味道……回去阿蓮給大家熬一鍋薑湯驅寒。"],["player","多放一點薑嗎？"],["lian","多放一點。……也替站在這裡的人倒一碗吧，他們一定冷了很久。"]],
        "2": [["lian","這把火燒得這麼旺，阿蓮好想在上面放一口鍋子喔。"],["player","妳不怕守烽火台的人生氣嗎？"],["lian","煮好了先盛一碗給他，他就不會生氣了嘛。"]],
        "3": [["lian","好像掉進一口大鍋裡……少掌櫃，牆上的弩是對著我們的。"],["player","妳別抬頭看，跟著我貼著牆邊走過去。"]],
        "4": [["lian","他一個人在樓上練了這麼久，難道都沒有人喊他一聲開飯嗎？"]],
        "deep": [["lian","桌上沒有令箭，帳裡也沒有糧食……打仗的人要是沒有飯吃，那是最可憐的。"],["lian","阿蓮好像替這裡的人擔心過一次了……好奇怪。"]],
      },
      xia: {
        "1": [["lian","這裡的蝦子好大喔！阿蓮的手在發抖。這種食材，連御膳房都沒見過！"],["lian","連浪花都是桃紅色的……少掌櫃，這裡的海水會不會是甜的？"],["player","不管甜不甜，妳都不要去喝海水。"]],
        "2": [["lian","比拳頭還大的蟠桃……做成蜜餞太可惜了，要整顆蒸才對。"],["lian","少掌櫃，阿蓮可以摘嗎？阿蓮只摘三顆就好……還是摘五顆好了。"]],
        "3": [["lian","哇，全身都濕濕的了……石階好滑，少掌櫃走慢一點喔。"]],
        "4": [["lian","會發光的仙芝……爺爺的食譜裡提過一次，阿蓮以為是寫著玩的。"],["player","那妳要採一點回去嗎？"],["lian","一朵就好。……爺爺看到的話，不知道會說什麼。"]],
        "deep": [["lian","這麼大的一座殿，地上一點灰都沒有。"],["player","是有人來掃過嗎？"],["lian","沒有腳印呀……會不會是霞光把灰都曬跑了？好好喔，阿蓮每天都要掃兩次。"]],
      },
      guixu: {
        "1": [["lian","船艙裡的灶上，鍋子都還在……只是沒有人了。"],["player","要不要幫他們把鍋子收好？"],["lian","嗯。鍋子倒過來放，才不會積水。"]],
        "2": [["lian","宮殿倒掛在頭上……少掌櫃，阿蓮有點頭暈。"],["player","妳只要看著自己的腳下就好，不要抬頭看上面。"]],
        "3": [["lian","這麼大的魚骨頭……熬湯的話，要多大的鍋子呀。"],["player","妳又在算鍋子了。"],["lian","……對不起，阿蓮不該對著人家的骨頭想這個。"]],
        "4": [["lian","這麼高的燈塔孤零零立在海眼中間，守燈的人只有一個的話，三餐要怎麼辦呀？"],["player","等一下可以做一點給守燈的人吃。"],["lian","嗯！……可是少掌櫃，下面好像有東西在動，我們先看那個好不好？"]],
        "deep": [["lian","好黑……阿蓮連自己的手都看不到。"],["lian","少、少掌櫃，你還在旁邊吧？"],["player","我在，妳把手給我，我牽著妳。"]],
      },
      jing: {
        "1": [["lian","鏡子裡好多個阿蓮……有一個還很小，站在後門外面。"],["player","那我們走快一點，不要看了。"],["lian","……等一下。阿蓮跟她說一句話。「進去吧，沒有人會趕妳的。」"]],
        "2": [["player","那間客棧……跟我們家的一模一樣。"],["lian","廚房也在耶。鍋子明明是倒著的，裡面的湯卻沒有灑出來。……可是少掌櫃，那個鍋子，阿蓮上個月就換掉了。"]],
        "3": [["lian","台上的人一直在說同一句話……爹，阿蓮那時候也有話沒說完。"],["lian","你叫阿蓮不要回頭，阿蓮就真的沒有回頭。"],["lian","……少掌櫃，我們繼續往前走吧。"]],
        "4": [["lian","少掌櫃，我們把耳朵摀起來好不好？"],["player","裡面的人說了什麼？"],["lian","……「如果那時候」。阿蓮聽久了，胸口會悶悶的。還是想今天晚上要吃什麼好了。"]],
        "deep": [["lian","這裡到處都好白……好像掉進麵粉袋裡面。"],["lian","可是阿蓮還記得高湯的味道。只要記得味道，阿蓮就不會走丟了。"],["player","那妳多想幾道菜，順便幫我也記著。"]],
      },
      yunque: {
        "1": [["lian","這裡的雲好白，像剛蒸好的饅頭。……阿蓮不是餓了，真的。"],["player","我也覺得有一點像。"],["lian","那回去以後，阿蓮蒸一籠……蒸兩籠好了。"]],
        "2": [["lian","柱、柱子上纏著閃電……少掌櫃，不要碰喔。"],["lian","桌上的棋還沒下完呢……下棋的人是不是趕著去吃飯了呀？"]],
        "3": [["lian","滴答、滴答……聽起來就像湯快要收乾的聲音。"],["lian","少掌櫃，阿蓮的手一直想去關火，可是這裡沒有灶。"]],
        "4": [["lian","這棟樓裡，連一張可以坐的椅子也沒有。"],["lian","少掌櫃，這裡好安靜……阿蓮想回去煮一鍋清湯麵了。"]],
      },
      jie: {
        "1": [["lian","這鍋高湯的味道，阿蓮熬過……可是阿蓮今天還沒進廚房呀。"],["lian","每一扇門後面都是客棧開張那天的早上，而且每一個早上，阿蓮都在廚房裡生火。"]],
        "2": [["lian","菜都還冒著煙，可是沒有人動筷子……阿蓮做的菜，不是要這樣放著的。"],["player","等我們出去以後，妳再煮一桌菜，看著大家吃完。"],["lian","嗯，阿蓮會煮的。"]],
        "3": [["lian","書背上都沒有字……家裡那本食譜，燒掉的那一半，也是這樣空空的。"],["player","要不要翻翻看？"],["lian","……好。翻這一本。……是阿蓮的字，上面寫「少掌櫃說太鹹了」。"]],
        "4": [["player","櫃檯上的帳本，停在我接手的那一頁。"],["lian","……廚房裡也沒有火。"],["lian","少掌櫃，阿蓮不喜歡這裡。廚房裡沒有火的客棧，就不是我們的雲來客棧。"]],
        "5": [["lian","……少掌櫃，這個流完以後，阿蓮還能替你煮飯嗎？"],["player","當然能，妳煮的飯我還沒有吃夠呢。"]],
      },
    },
    qing: {
      market: {
        "gate": [["qing","我下山那天，就是從這條驛道走進村子的！那時候我還想，第一天就要抓一個大壞蛋給大家看。"],["player","結果{你}第一天就打破了雲伯的花瓶。"],["qing","那、那是花瓶自己擺得太靠邊了！而且我後來跑堂跑得很認真啊！"]],   // v159：村口第一次同行
        "dock": [["qing","{P}，這些船靠得好密！我用輕功從這一艘踩到那一艘，連棧道都不用走！"],["player","{你}踩上去，船一晃，人家的魚簍就翻了。"],["qing","師父說輕功練到家，踩在船上，船是不會晃的……好啦，我還沒練到家，今天先走棧道。"]],   // v159：碼頭第一次同行
        "1": [["qing","烤串！糖人！{P}，我、我只是看看，沒有要吃！……好吧，吃一串。"],["player","{妳|你}說只是看看，可是{妳|你}手上已經拿著三串了。"],["qing","那三串是剛剛買的！剛剛的不算！"]],
      },
      river: {
        "1": [["qing","河裡有東西在動！……我知道那是魚啦，只是我拔劍比動腦子快了一點。"],["qing","{P}，我們來比誰撈得多！輸的人明天要負責洗碗！"]],
      },
      quarry: {
        "1": [["qing","這種地方最適合練輕功了！看我一口氣跳過那堆石料！"],["player","{妳|你}要跳過去可以，但是別把好的石料踢下山去。"]],
        "2": [["qing","礦車還能動耶！{P}，你坐上去，我推你到底！"],["qing","……好啦，上面的木樑看起來快垮了，我們還是用走的吧。"]],
        "3": [["qing","蘑菇把我的劍照得藍藍的，好帥！{P}，你快看！"],["player","{妳|你}的臉也是藍的。"],["qing","……那我們走快一點，去亮一點的地方！"]],
        "4": [["qing","好亮！我的劍照在水晶上，一下子變成幾十把了！"],["player","就算照出幾十把，裡面也只有一把是真的。"],["qing","我只要有一把真的就夠用了！"]],
        "5": [["qing","熱死了！我、我才沒有腿軟，是地在燙腳！"],["qing","那些黑色的尖塔好像牙齒……我們是不是走進誰的嘴巴裡了？"]],
        "deep": [["qing","這裡好安靜，連我都不敢大聲說話了。"],["player","{妳|你}也有不敢大聲說話的時候啊。"],["qing","我這是在聽動靜！……{P}，你走前面一點點好不好？"]],
      },
      tomb: {
        "1": [["qing","我、我才不怕！劍修怎麼會怕鬼！……{P}你走前面。"],["player","那{妳|你}的劍怎麼已經拔出來了？"],["qing","我、我這是在當護衛！護衛的劍本來就要先拔出來！"]],
        "2": [["qing","這些樹枝好像爪子……哇！誰抓我的頭髮！"],["player","是樹枝勾到了。{妳|你}別動，我替{妳|你}解開。"],["qing","……這件事不准跟別人說。"]],
        "3": [["qing","鬼火飄過來了！……我沒有躲，我是在觀察牠的路數！"]],
        "4": [["qing","這些土丘連名字都沒有……沒有人知道他們是誰家的孩子。"],["qing","……沒事！烏鴉太吵了，我們走快一點！"]],
        "5": [["qing","石人石馬排得好整齊，比我們早課的隊伍還整齊！"],["qing","……{P}，最後面那一匹馬，剛才頭是不是朝另外一邊的？"]],
        "6": [["qing","寶箱！好多寶箱！……中間那口棺材可以當作沒看到嗎？"],["player","我聽說裡面那位不太喜歡別人碰這些東西。"]],
        "deep": [["qing","師父說過，用劍的人走到最後，也要搭一趟船。原來就是這種船啊。"],["qing","{P}，要是哪天真的有人來接我，我一定先問他，那邊有沒有麻辣豆腐。沒有的話我不上船。"]],
      },
      fox: {
        "1": [["qing","師父說過，狐仙林裡的路會自己變。跟緊我，別走散了！"],["player","那{妳|你}認得路嗎？"],["qing","我……我是跟著燈籠走的！不行嗎？"]],
        "2": [["qing","往右！……不對，往左！{P}，你怎麼都不攔著我？"],["player","{妳|你}進林子的時候說，跟緊{妳|你}就不會走散。"],["qing","好啦好啦，我認不得路了，換你來帶路。"]],
        "3": [["qing","藍色的火！不燙耶！{P}你看，我可以把它放在劍尖上！"]],
        "4": [["qing","月亮大成這樣……這些石狐像都對著月亮，我講話小聲一點好了。"]],
        "5": [["qing","這裡掛了這麼多紅繩和燈籠，大家是在拜誰啊？"],["qing","師兄說過，祭壇上的東西千萬別亂摸。我這次真的不會摸！"]],
        "deep": [["qing","雪下得這麼密，我的劍都結霜了！"],["player","{妳|你}的鼻子也凍紅了。"],["qing","那、那是冷的！劍修的鼻子也會冷啊！"]],
      },
      mech: {
        "1": [["qing","地板會陷下去！……不過它只陷半寸嘛，這樣是嚇不到我的！"],["qing","{P}，你說我踩得夠輕的話，它是不是就不會響？"],["player","{妳|你}從剛剛走到現在，已經踩響十幾聲了。"]],
        "2": [["qing","這些銅人的招式看起來好死板……可是一定很硬，砍上去手會麻。"],["qing","齒輪轉得好慢，看久了我都想睡了！"]],
        "3": [["qing","三丈高的水車！在上面跑一圈一定很練腿力！"],["player","{妳|你}要是從上面掉進水裡，我可不會下去撈{妳|你}。"]],
        "4": [["qing","這把小鎚子只有我巴掌大，他一個人在這裡敲了多久啊？比我練劍還有耐心。"],["player","那{妳|你}要不要跟人家學一學？"],["qing","我有在學啊！我今天只拔了兩次劍！"]],
        "deep": [["qing","這麼多齒輪一起轉，我的劍都跟著在抖！"],["player","是{妳|你}的手在抖吧？"],["qing","才沒有！……{P}，你把手借我扶一下，我證明給你看！"]],
      },
      sword: {
        "1": [["qing","這裡的每一柄劍都在哭。青嵐劍派的前輩，說不定也有人埋在這裡。"],["player","那{妳|你}要不要跟他們打聲招呼？"],["qing","……晚、晚輩蘇嵐，路過這裡，打擾各位前輩了。"]],
        "2": [["qing","坑底有劍在叫，我的劍也跟著響，我怎麼壓都壓不住。"]],
        "3": [["qing","原來埋劍之前要先在這裡洗劍。師父說過，劍修要做的最後一件事，就是把自己的劍洗乾淨。"],["player","{妳|你}的劍還要用很久呢，不用洗。"],["qing","我、我只是把手伸進去試試看水溫！……好冰！"]],
        "4": [["qing","這把劍比人還高！這麼大的劍到底有誰用得動啊！"],["qing","站在這裡，我不太敢拔劍。我不是害怕，只是覺得好像有人在看我夠不夠格。"]],
        "deep": [["qing","一直嗡嗡嗡的，我的劍也跟著響！我叫它安靜，它都不聽！"],["player","它平常會聽{妳|你}的話嗎？"],["qing","……有、有時候會！"]],
      },
      star: {
        "1": [["qing","站在這裡揮劍，好像能一劍劈到天上去！"],["qing","台階這麼長！{P}，我先跑上去，在上面等你！"],["player","等一下，{妳|你}跑那麼快，等到了上面就沒力氣了！"],["qing","才不會！……呼、呼……這台階怎麼還沒有完啊！"]],
        "2": [["qing","流星砸出這麼大的坑！要練到什麼時候，我一劍才有這個威力？"]],
        "3": [["qing","腳下面是銀河！我、我沒有抓著牆，是牆自己靠過來！"],["player","{妳|你}連手指都抓白了。"],["qing","牆、牆靠得太用力了嘛！"]],
        "4": [["qing","銀河從頭頂流過去了……我第一次不想講話。"],["player","難得{妳|你}這麼安靜。"],["qing","……你不要講話，我還在看。"]],
        "deep": [["qing","我們走了這麼久，前面居然沒有路了！"],["player","{妳|你}站進來一點，邊邊的石頭是鬆的。"],["qing","知道了。……{P}，你也是。你不准站得比我外面！"]],
      },
      hulao: {
        "1": [["qing","這裡是一千年前的戰場……留下來的劍意好重，連我的劍都跟著嗡嗡作響。"],["qing","這些戰旗都破成這樣了，卻還插在地上。{P}，我們走路小心一點，別踩到它們。"]],
        "2": [["qing","這裡看得好遠！{P}，你看，對面那座山頂也有一座烽火台！"],["player","那一座已經沒有火了。"],["qing","……那這邊的人，一定一直在看那一座什麼時候會亮。"]],
        "3": [["player","這裡好像不太對勁，前後都只有一道門。"],["qing","對吧！我也這樣覺得！……那、那要是門關起來怎麼辦？"],["player","那就靠{妳|你}了。"],["qing","包在我身上！……你走快一點好不好！"]],
        "4": [["qing","樓上有人在舞戟！我完全看不出破綻！"],["qing","{P}，我的手心在流汗。可是我不是害怕，我是想上去跟他比一場！"],["player","{妳|你}剛剛才說看不出破綻。"],["qing","就是因為看不出破綻，我才想跟他比啊！"]],
        "deep": [["qing","我在青嵐山的書裡讀過，大將軍的帳子裡應該有虎皮椅。這裡只有一張空桌子。"],["player","也沒有虎皮。"],["qing","一定是冷到受不了，拿去給大家蓋了。……這個將軍，好像還不錯。"]],
      },
      xia: {
        "1": [["player","這裡的天，怎麼還沒有黑？"],["qing","不黑才好！不黑就可以一直玩！"],["qing","浪是桃紅色的！我要脫鞋下去踩！"]],
        "2": [["qing","{P}，這顆給你！這顆也給你！還有這顆！"],["player","等一下，{妳|你}自己懷裡那三顆呢？"],["qing","那、那三顆是要帶回去給師兄的！真的！……好啦，有兩顆是我的。"]],
        "3": [["qing","瀑布從雲上掉下來！在下面練劍一定很帥！"],["qing","……好啦，石階很滑，我先好好走路。"]],
        "4": [["qing","池水一點波紋都沒有，反而讓人不敢靠近。"],["player","{妳|你}剛剛不是還說要洗臉？"],["qing","……我現在覺得，我的臉滿乾淨的。"]],
        "deep": [["qing","有人在嗎——！"],["player","……{妳|你}小聲一點，回音好大。"],["qing","我就是想聽回音嘛！你也喊一次看看！"]],
      },
      guixu: {
        "1": [["qing","那艘船艙的燈還亮著！有人嗎！"],["qing","……沒有人回答我。我、我本來就只是隨口問問而已。"]],
        "2": [["qing","宮殿掛在頭頂上！那我現在算站著還是倒著？"],["player","{妳|你}先把劍收好，別讓它掉上去。"]],
        "3": [["qing","我剛剛量過了，我們山門的高度，只到這根骨頭的一半！"],["player","{妳|你}拿什麼量的？"],["qing","拿我自己！我跳了一下，還差好多！"]],
        "4": [["qing","這地方四面都是水，一個人待在這裡，換我一定會悶死！"],["qing","漩渦底下有東西在翻身……牠翻一下，整片海都在晃。"]],
        "deep": [["qing","這裡連水都不動了，安靜到我聽得見自己的心跳。"],["player","真的？那現在跳得快不快？"],["qing","……快。你靠我近一點，我比較好護著你。才、才不是因為我怕！"]],
      },
      jing: {
        "1": [["qing","每一面鏡子裡，都是我在比武台上輸掉的那一招。……每一個角度都有，連我自己沒看過的都有！"],["player","那不就剛好可以學？"],["qing","……對耶！你等我一下！"]],
        "2": [["qing","裡面有沒有一個倒著跑堂的我？"],["player","有的話，大概也在摔盤子。"],["qing","倒著摔，盤子會往天花板飛嗎？……我好想看喔！"]],
        "3": [["qing","我也有一句話，當時在比武台上沒有說。"],["player","那句話，{妳|你}現在想說出來嗎？"],["qing","……還沒想好。等我想好了再告訴你。"]],
        "4": [["qing","我不要聽了！輸了就是輸了，我才沒有一直想！"],["player","我又沒有問。"],["qing","……好啦，有想過。只有晚上會想。"]],
        "deep": [["qing","這裡什麼都沒有！那就是說，在這裡練劍，不會打破任何東西！"],["player","……{妳|你}是認真的嗎？"],["qing","認真的！我從第一式開始練，你幫我數！有人數，我就不會停下來亂想。"]],
      },
      yunque: {
        "1": [["qing","在雲上練劍！師父知道了一定會罵我貪玩。……可是好想試試！"],["player","等一下，{妳|你}還沒走到一半呢。"],["qing","我知道！我只是先比一下起手式！……哇，腳會陷下去！"]],
        "2": [["qing","柱子上纏著閃電！……我不碰，我真的不碰。"],["qing","桌上那盤棋，我差點就撞到了。……還好沒有打翻。"],["player","{妳|你}打破的碗已經夠多了。"]],
        "3": [["qing","滴答滴答的，滴得我心裡發慌！我練劍的時候，師兄就是這樣在旁邊數拍子的！"],["player","那{妳|你}都怎麼辦？"],["qing","我就練快一點，讓他數不過來！"]],
        "4": [["qing","我還以為最上面住著很厲害的人！結果沒有人！"],["player","不然{妳|你}想跟誰打？"],["qing","誰都好啊！爬了這麼久，總要給我打一場嘛！"]],
      },
      jie: {
        "1": [["qing","這套劍法我今天早上練過。……不對，這個早上我練了幾次？"],["player","有幾次？"],["qing","……我手上的繭有幾層，大概就有幾次。"]],
        "2": [["qing","我到底端了多少盤菜出來啊？"],["player","如果再加上{妳|你}打破的那些，應該還要更多。"],["qing","現在不要提那個啦！"]],
        "3": [["qing","盡頭那扇窗戶外面的東西……那不是天空。我不想再看了。"],["player","那就看我這邊。"],["qing","……嗯。你、你這本書裡面，有沒有寫我最後打贏了？"]],
        "4": [["qing","這張桌子擦得這麼乾淨……是我擦的。我記得我擦過這張桌子，而且擦過很多次。"],["player","{妳|你}平常都擦不到桌腳。"],["qing","……你看，桌腳是髒的。真的是我。"]],
        "5": [["qing","{P}，這個好高，我連最上面都看不到。"],["qing","我以前老是想著要贏。可是現在我只希望等一下打完，大家都還在一起。"],["player","大家都會在的。回去以後，還有一大疊碗等著{妳|你}洗呢。"]],
      },
    },
    mo: {
      market: {
        "gate": [["mo","掌櫃請看，牌坊上「桃溪」這兩個字寫得很好，筆力很穩。"],["mo","只是「溪」字最後一筆收得急了些，像是寫到一半，有人在旁邊催他。"],["player","{你}要不要去替人家改一改？"],["mo","刻在石頭上的字是改不了的。所以在下每次寫春聯，都會先在廢紙上多寫三遍。"]],   // v159：村口第一次同行
        "dock": [["mo","魚行的帳房在打算盤。在下聽珠子的聲音，他剛才那一筆少給了船家四文錢。"],["player","隔這麼遠，{你}聽得出來？"],["mo","在下打了這麼多年算盤，聽得出來。說出來帳房先生會沒面子，不說船家又吃虧……在下還是過去小聲說一句好了。"]],   // v159：碼頭第一次同行
        "1": [["mo","燈亮得像白天，人多得像潮水。如果在下身上有幾文閒錢，倒是想去猜燈謎。"],["player","{妳|你}的工錢我昨天才發給{妳|你}，怎麼會沒有閒錢呢？"],["mo","在下拿去買了紙和墨，現在只剩三文錢，三文錢只夠站在旁邊看別人猜。"]],
      },
      river: {
        "1": [["mo","「月湧大江流」……可惜這裡只是一條小溪。不過，在下更喜歡小溪。"],["mo","月亮在水面上碎成這樣，倒像寫壞了揉掉的稿紙。"]],
      },
      quarry: {
        "1": [["mo","這些石料上鑿著前朝的年號，在下先把它記下來，回去再查查是哪一年的事。"],["mo","好石料堆了這麼多年沒人運走，當年收工想必很匆忙。"]],
        "2": [["mo","牆邊靠著一排鐵鎬，都沒有人收。在下數了一下，一共十一把。"],["mo","鐵鎬有十一把，就是有十一個人。在下希望他們那天都平安走出去了。"]],
        "3": [["mo","河水流過，竟然沒有聲音。古書說地下有河通往黃泉，在下一向當它是比喻。"]],
        "4": [["mo","不必點火把就能看書的地方，在下還是第一次見到。"],["player","{妳|你}該不會真的帶了書來吧？"],["mo","在下帶了兩本，其中一本是備用的，萬一弄丟了還有得看。"]],
        "5": [["mo","這裡的熱浪直往臉上撲，在下收在袖子裡的紙都捲起來了。"],["mo","古書說地火裡住著石頭成的精怪。掌櫃，在下希望這一段是古人亂寫的。"]],
        "deep": [["mo","掌櫃，在下帶來的筆記，紙邊都烤焦了。"],["player","那就先別拿出來了。"],["mo","可是這裡的樣子要是沒有當場寫下來，回去說給大家聽，不會有人信的。"]],
      },
      tomb: {
        "1": [["mo","墓碑上好些是前朝的書體……在下、在下只是手抖，不是怕。"],["player","那{妳|你}抄的字怎麼歪成這樣？"],["mo","那是因為這裡霧太大，紙受潮了，字才會歪。"]],
        "2": [["mo","書上說「子不語怪力亂神」。在下現在也不語，掌櫃請走快一些。"]],
        "3": [["mo","這幾座墳塚的規制很高，墓主生前至少是三品。"],["player","{妳|你}連這個都看得出來？"],["mo","看碑座的樣式就知道了。……只是石塔塌了，也沒有人來修。"]],
        "4": [["mo","這裡的墳沒有碑，也沒有名字。"],["mo","在下老家有一年冬天，有些人也是這樣埋的。後來是先父一個一個記下來。"],["mo","如果沒有人把他們記下來，這些人就真的像沒有活過一樣了。"]],
        "5": [["mo","這裡有石人六對、石馬六對，兩側各十二尊，是將軍才能用的儀制。在下數過了，一尊都沒有少。"],["player","都到這種地方了，{妳|你}居然還數得下去啊。"],["mo","數數的時候，比較不會去想火把照不到的地方。"]],
        "6": [["mo","這裡放著一具青銅巨棺，陪葬品堆滿了整間墓室。史書說這位將軍死後不肯卸甲，原來不只是修辭。"],["mo","掌櫃，在下建議先別碰那些箱子。"]],
        "deep": [["mo","船頭掛一盞青燈，船上看不到人。古書裡渡亡魂的船，寫的就是這個樣子。"],["player","書裡有沒有寫，搭一趟要多少錢？"],["mo","有，兩文。在下身上剛好有兩文……還是別拿出來好了。"]],
      },
      fox: {
        "1": [["mo","古書上記載，青丘山上有一種野獸，長得像狐狸，卻有九條尾巴。"],["mo","掌櫃，等一下要是看到了，請您也幫忙數一數尾巴，在下怕自己數錯。"]],
        "2": [["mo","在下在竹子上寫了「一」，走了半刻鐘，又看到「一」。"],["player","所以我們一直在原地繞圈子嗎？"],["mo","也可能是竹子學會了寫字。在下寧願是繞圈子。"]],
        "3": [["mo","狐火原來是藍色的。在下那本《志怪錄》寫的是紅色，回去得把它改過來。"]],
        "4": [["mo","每一座狐冢前面都有石像，卻沒有刻字。"],["mo","不刻字也記得住誰是誰，這一點在下很佩服。"]],
        "5": [["mo","神木上的紅繩是新的壓著舊的，一層一層綁上去，少說也掛了幾百年。"],["mo","傳說祭壇的主人不喜歡外人，所以掌櫃，我們等一下說話客氣一些吧。"]],
        "deep": [["mo","掌櫃，在下的墨凍住了，字寫不出來。"],["player","那就先用記的吧。"],["mo","在下正在背。雪很大，沒有風，掌櫃今天穿得太少。"]],
      },
      mech: {
        "1": [["mo","古書上寫過偃師造人的事……在下讀了二十年的書，到今天才相信。"],["mo","石板每一步都陷半寸。在下走了四十步，沒有一步是踏實的。"]],
        "2": [["mo","左邊的銅人有十二尊，右邊卻只站著十一尊。在下不敢再數第二遍，怕數出來的數目會不一樣。"]],
        "3": [["mo","整座地宮的齒輪都從這架水車開始轉。三百年沒停過，也沒有人領工錢。"],["player","{妳|你}這句話是說給我聽的吧。"],["mo","在下只是陳述事實。"]],
        "4": [["mo","這些圖紙的字跡很急，越到後面越潦草。"],["mo","桌上這一尊只做到一半，爐火卻還留著。這位偃師本來是打算回來的。"]],
        "deep": [["mo","所有的齒輪都朝著這座圓台，台上卻是空的，就像一本帳只差最後一筆沒有填。"],["mo","在下不知道這個空位該由誰來填，只希望那個人不是掌櫃。"]],
      },
      sword: {
        "1": [["mo","這裡每一柄劍都是一個人的墳，可是沒有人替他們寫墓誌銘。"],["mo","在下抄幾個劍銘回去查，就算只認得出一位劍主也好。"]],
        "2": [["mo","這個坑裡的劍太多了，在下數到三百就放棄了。"],["player","難得也有{妳|你}數不完的東西啊。"],["mo","在下並不是數不完，只是霧裡一直有聲音，害在下分心了。"]],
        "3": [["mo","水底一層一層全是斷劍。書上寫劍冢的時候，從來沒有提過這個池子。"],["player","那{妳|你}要不要把它寫進書裡？"],["mo","要寫。在下先問過劍主……喔，問不到了。那在下就寫「據說」。"]],
        "4": [["mo","掌櫃，在下的帽子被風吹到雲裡面去了。"],["player","我去幫{妳|你}撿……不行，下面沒有地方可以踩。"],["mo","罷了。讓它替在下去看看雲底下長什麼樣子吧。"]],
        "deep": [["mo","在下的紙全被風吹跑了。掌櫃，你腳邊那一張，麻煩幫在下踩住。"],["player","踩到了。……這上面寫的是我？"],["mo","那一張請你不要看。"]],
      },
      star: {
        "1": [["mo","「手可摘星辰」……在下終於明白，這句詩一點也不誇張。"],["player","那{妳|你}要不要摘一顆？"],["mo","在下手短。……掌櫃，你墊一墊腳，說不定就搆得到了。"]],
        "2": [["mo","在下的紙不夠用了。今晚看到的，光是形容這座湖，就寫了四張。"],["player","唸一句來聽聽？"],["mo","「湖很大。」……前三張在下都不滿意。"]],
        "3": [["mo","棧道底下是銀河。古人說「不敢高聲語」，在下現在連低頭都不敢。"],["player","可是{妳|你}的腿一直在抖喔。"],["mo","那是棧道在抖。……好吧，在下的腿和棧道都在抖。"]],
        "4": [["mo","渾天儀在下只在書上見過圖。這一座比圖上的大了不知多少倍，而且還在轉。"],["mo","聽說夜裡有東西在台上對著星星長嚎，不知道是真是假。"]],
        "deep": [["mo","書上說天河有九萬里長，沒有說它會斷在這裡。"],["player","是書上寫錯了？"],["mo","寫書的人大概沒有走到最後。在下回去替他補上一句。"]],
      },
      hulao: {
        "1": [["mo","這場戰事在史書上只寫了三行，在下到了這裡才知道，原來死了這麼多人。"],["mo","戰旗上的字還認得出來，在下先記下來，回去再跟史書對一對。"]],
        "2": [["mo","在下在牆上找到幾行字。「今日無事。」「今日無事。」「今日無事。」"],["player","後面呢？"],["mo","後面那一行，只寫了「今日」兩個字。"]],
        "3": [["mo","這裡是甕城。進來的人，沒有幾個走得出去。"],["player","{妳|你}怎麼知道？"],["mo","書上寫的。寫這一段的那個人，自己也沒有走出去。"],["mo","牆頭的弩還上著弦。掌櫃，在下建議我們貼著牆根走。"]],
        "4": [["mo","匾額上寫的是「白門」。史書說有一位天下無雙的武將，最後就是在白門樓上被擒的。"],["player","那樓上正在舞戟的那一位，該不會就是……"],["mo","在下不敢猜。書上沒寫過人死了還會練功。"]],
        "deep": [["mo","帥案的桌角刻了很多道痕，五道一組。在下數了一下，一共四十一天。"],["player","是算什麼的？"],["mo","算糧到的日子。……前面刻得很深，後面越來越淺。刻的人應該已經沒有什麼力氣了。"]],
      },
      xia: {
        "1": [["mo","看到這樣的景色，在下得作一首詩……不，一首寫不完，得作一卷。"],["player","那{妳|你}第一句打算怎麼寫？"],["mo","「啊。」……掌櫃別笑，在下還在想第二個字。"],["mo","第一句還沒有想出來，請讓在下先看一會兒。"]],
        "2": [["mo","書上說蟠桃三千年一熟。在下看枝頭掛了不少，可見古人也會誇大。"]],
        "3": [["mo","在下的紙被水氣打溼了，這一卷詩看來要重抄。"],["player","{妳|你}不是背得起來嗎？"],["mo","背得起來。可是重抄的時候，在下會忍不住想改。"]],
        "4": [["mo","白玉亭、仙芝、雲海……在下把形容詞都用完了，只好照實寫。"],["mo","池水太靜了。古書說深水裡住著大的東西，水面上就不起浪。"]],
        "deep": [["mo","殿頂開了一個圓口，霞光照進來，殿裡沒有人。"],["player","{妳|你}在看柱子上的字？"],["mo","嗯。字是一筆一筆刻上去的，沒有寫名字，只刻了一句「今日有雲」。仙人寫日記，也跟在下差不多。"]],
      },
      guixu: {
        "1": [["mo","「百川東到海」，書上只寫到海。海的後面是這個樣子，在下要記下來。"],["mo","沉船的桅杆排得像墓碑。船艙裡還亮著燈，在下就不去敲門了。"]],
        "2": [["mo","在下讀的書裡，沒有一本講得通這件事。"],["player","那{妳|你}打算怎麼記？"],["mo","在下會照看到的樣子記下來，至於講不通的地方，就留給後人去想吧。"]],
        "3": [["mo","這裡一根肋骨就有一道拱門那麼大。《莊子》說的鯤，在下以前一直以為只是寓言。"]],
        "4": [["mo","獨自一人守著這座燈塔和這盞燈這麼多年，在下實在寫不出那是什麼滋味。"],["player","{妳|你}不是什麼都寫得出來嗎？"],["mo","在下寫得出「很久」。可是很久到底是多久，要坐在這裡的人才知道。"]],
        "deep": [["mo","這裡連水都不動，在下的筆尖卻在抖。"],["player","要不要我幫{妳|你}拿燈？"],["mo","麻煩掌櫃。……請再靠近一點。在下是說燈。"]],
      },
      jing: {
        "1": [["mo","鏡中的在下還坐在考場裡，交了白卷。……如今再看，倒也不那麼難受了。"]],
        "2": [["mo","連客棧的招牌也是倒的。"],["mo","在下去看看帳房，希望帳沒有倒著記。"]],
        "3": [["mo","在下也有一句沒說出口的話，本來是該對先父說的。"],["player","{妳|你}現在在這裡說出來也不晚啊。"],["mo","不、不必了，在下回去寫下來就好。"]],
        "4": [["mo","如果那年的糧足數運到……在下算過很多次了。可是不管算出什麼數目，都已經沒有用了。"]],
        "deep": [["mo","掌櫃，借你的手背一用。"],["player","等一下，{妳|你}要在我手上寫字？"],["mo","寫好了。「白墨，雲來客棧帳房。」……要是在下忘了，就請掌櫃把手伸出來。"]],
      },
      yunque: {
        "1": [["mo","雲上面蓋著樓，台階上擺著燈。古人筆下的仙境，原來不是憑空想出來的。"],["player","油要是還在呢？"],["mo","那在下就點一盞，借個光，把這裡抄下來。"]],
        "2": [["mo","桌上擺著一盤棋，還沒有下完。在下看了一下，輪到黑子了。"],["mo","兩邊的棋盒都還開著，可見下棋的人本來只打算離開一下子。"],["player","那這盤棋誰會贏？"],["mo","黑子再下三步就贏了。明明快贏了卻不下完，所以在下才覺得奇怪。"]],
        "3": [["mo","在下抄書的時候，最怕聽到這個聲音。"],["player","為什麼？"],["mo","聽到了，就會去算今天還剩下多少。……算完，通常天也亮了。"]],
        "4": [["mo","在下原本以為，最高的樓上會有藏書。"],["player","結果只有一個木架子。"],["mo","……罷了。在下把爬樓梯的心得寫下來，這裡就有一本書了。"]],
      },
      jie: {
        "1": [["mo","這個早晨在下抄過同一頁書，墨跡都還沒乾。可是在下不記得有這一天。"],["mo","每一扇門後面都是一月初一。在下開了七扇都一樣，就不敢再開下去了。"]],
        "2": [["mo","客人不散，這一桌的帳，在下就結不了。"],["player","都到這種地方了，{妳|你}還在想結帳的事啊。"],["mo","結帳的事，總得有一個人記掛著。"]],
        "3": [["mo","書脊上沒有字。在下翻開一本，裡面是在下的筆跡，寫的是這一年。"],["mo","盡頭那扇窗的外面並不是天。在下不敢再看下去，就把書闔上了。"]],
        "4": [["mo","帳房的架子上，一本帳也沒有。客棧沒有帳，就表示從來沒有客人來過這裡。"]],
        "5": [["mo","在下這是頭一回，估不出一樣東西還剩多少。"],["mo","掌櫃，不管還剩多少，今天的帳在下會記完。"],["player","好，等{妳|你}記完，我請{妳|你}吃宵夜。"]],
      },
    },
    miao: {
      market: {
        "gate": [["miao","吶，這棵榕樹好老好老，比後院的老桃樹還要老。"],["miao","榕樹爺爺說，每天晚上都有人坐在它底下講話，誰家的雞下了幾顆蛋，它全部都知道。"],["player","那它有沒有說到我們客棧？"],["miao","它說客棧的燈每天都最晚才熄。吶，它叫我們早點睡。"]],   // v159：村口第一次同行
        "dock": [["miao","吶，碼頭邊的蘆葦說，船回來的時候常常撞到它們，撞得東倒西歪的。"],["player","那它們不就很辛苦？"],["miao","它們說沒關係，天亮以前會自己站直。可是它們希望划船的人轉彎轉大一點。"]],   // v159：碼頭第一次同行
        "1": [["miao","好多人！好多燈！糖葫蘆是山楂樹的孩子做的嗎？"],["player","算是吧。不過妳別去問山楂樹，它聽了會難過。"],["miao","吶，那我吃的時候小聲一點。"]],
      },
      river: {
        "1": [["miao","水草說，我們走路太大聲，吵得它們睡不著。"],["miao","吶，月亮掉在水裡碎掉了。水草說每天晚上都這樣，不會痛啦。"]],
      },
      quarry: {
        "1": [["miao","石頭底下也有小草喔，它們很努力在長。"],["miao","吶，你搬石頭的時候先看一下下面，不要壓到它們呀。"]],
        "2": [["miao","這些木頭以前是樹，現在累了，一直在嘎嘎叫。"],["player","那是快塌了的聲音，我們走快一點。"]],
        "3": [["miao","蘑菇會發光耶！它們說這裡太黑了，只好自己亮。"],["miao","吶，它們問我們是不是來關燈的。我說不是，它們就放心了。"]],
        "4": [["miao","這些亮亮的石頭也是長出來的嗎？長得比樹還慢喔。"],["miao","我跟它們說話，它們都不理我。小氣鬼。"]],
        "5": [["miao","好燙！這裡一根草都沒有，別的地方的草連根都不敢伸過來。"],["miao","吶，地底下有很重的東西在動，青苗的腳底麻麻的。"]],
        "deep": [["miao","吶，這裡一根草都沒有，連一顆種子都沒有。青苗在這裡找不到人講話。"],["player","那妳跟我講話。"],["miao","好！……可是我現在想不到要講什麼，好熱喔。"]],
      },
      tomb: {
        "1": [["miao","這裡的樹好難過……它們說，以前有很多人來這裡哭。"],["miao","現在沒有人來了，它們說這樣更難過。"]],
        "2": [["miao","這些樹長得歪歪的，是因為曬不到月亮。"],["miao","吶，樹叫我們不要回頭，後面有東西跟著。"],["player","……妳可以等出去了再告訴我嗎？"]],
        "3": [["miao","墳上面的草長得好高喔。草說，底下的人睡得很沉。"],["miao","那些藍藍的火不是花喔。我剛剛問過它們了，可是它們都不會回答。"]],
        "4": [["miao","這裡的土埋得太急了，草都長不整齊。"],["miao","烏鴉好吵。枯樹說它也嫌吵，可是它趕不走。"]],
        "5": [["miao","石頭做的人和石頭做的馬，身上都長青苔了。"],["miao","青苔說它們站了很久，一步都沒有動過。"],["player","我希望它們今天晚上也乖乖站著不要動。"]],
        "6": [["miao","綠色的火一點都不暖。吶，那個大箱子裡面有人在睡嗎？"],["player","有人在睡，而且聽說他脾氣不好，所以我們說話小聲一點。"]],
        "deep": [["miao","水走到這裡就不走了。水草說，它們也不知道為什麼。"],["miao","吶，岸邊的草全都往船那邊倒。它們是不是也想搭船呀？"]],
      },
      fox: {
        "1": [["miao","這裡的樹都好老好老！比我還老！我要叫它們爺爺。"],["miao","燈籠自己亮了耶。樹爺爺說，那是在歡迎我們。"]],
        "2": [["miao","每一根竹子都長得一樣，可是它們的聲音不一樣喔。"],["miao","吶，你跟著我走，左邊那根竹子說這邊才是對的路。"],["player","好，那今天就靠妳帶路了。"]],
        "3": [["miao","藍色的火飄來飄去，都不會燒到草耶。"],["miao","溪水說它身上亮亮的不是星星，是狐火掉進水裡了，弄得它癢癢的。"]],
        "4": [["miao","白色的花開了好多。它們說，每一朵都在陪一隻小狐狸。"],["miao","吶，我們從旁邊繞過去，不要踩到這些花。"]],
        "5": [["miao","這棵神木好大！它說身上每一條紅繩子都是一個願望。"],["miao","吶，它還說上面住著一隻很兇的狐狸，叫我們小心。"]],
        "deep": [["miao","雪下得好密，樹都睡著了，青苗怎麼叫都叫不醒。"],["miao","吶，只有最中間那一棵沒有在睡。它不理我，可是它有在聽。"]],
      },
      mech: {
        "1": [["miao","這裡沒有土、也沒有草……青苗有點想回後院了。"],["miao","地板還會咬腳！喀一下、喀一下的。"],["player","地板沒有咬妳，只是陷下去一點而已。妳踩我踩過的地方就好。"]],
        "2": [["miao","好大的輪子在轉。吶，它們轉了這麼久，不會頭暈嗎？"],["miao","那些銅做的人不會長高，也不用澆水，好奇怪喔。"]],
        "3": [["miao","有水！可是這裡的水好忙，一直在推那個大輪子。"],["miao","水說它三百年沒有休息了。蓋這裡的人是小氣鬼。"]],
        "4": [["miao","桌上那個人只做了一半，他會不會冷呀？"],["player","他是銅做的，應該不怕冷吧。"],["miao","那我幫他蓋一片葉子好了，比較不會無聊。"]],
        "deep": [["miao","所有的輪子都看著中間那個台子。"],["miao","吶，青苗不想坐上去。坐上去好像就下不來了。"]],
      },
      sword: {
        "1": [["miao","劍的旁邊長出了小花！好勇敢喔。"],["miao","雪這麼冷，它還是開了。吶，我可以幫它擋一下風嗎？"]],
        "2": [["miao","好深的坑，裡面插的都是劍，一棵草也沒有。"],["miao","吶，下面有聲音，是劍在說話嗎？青苗聽不懂鐵說的話。"],["player","聽不懂也好，我猜不是什麼好話。"]],
        "3": [["miao","這裡的水好冰！冰到連水草都長不出來。"],["miao","水底的劍斷掉了，可是洗得很乾淨。放它們下去的人一定很捨不得。"]],
        "4": [["miao","那把劍比你還高耶！誰拿得動呀？"],["miao","崖邊的小松樹說，晚上會有人站在劍旁邊，站很久很久。"]],
        "deep": [["miao","這裡硬硬的，一棵草都沒有。"],["miao","吶，青苗想在這裡種一點軟軟的草，讓它們躺著比較舒服。"]],
      },
      star: {
        "1": [["miao","這裡離天好近！星星也會發芽嗎？青苗想種一顆。"],["player","妳要種在哪裡？後院嗎？"],["miao","種在桃樹旁邊呀，這樣晚上就不用點燈了。"]],
        "2": [["miao","湖裡的星星比天上還多！吶，可以撈一顆嗎？"],["miao","……青苗撈不起來。水說那只是星星的影子，還笑我。小氣鬼。"]],
        "3": [["miao","腳底下是一條亮亮的河，沒有岸耶。"],["miao","吶，你走裡面，青苗走外面。我掉下去還會再長出來。"],["player","不行，就算會再長出來也不行。妳走裡面。"]],
        "4": [["miao","那個大圓球一直在轉，星星就從頭上流過去。"],["miao","吶，雲底下有東西在叫，聲音像很大很大的狗。"]],
        "deep": [["miao","河斷掉了。星星一顆一顆掉下去，都不會回來了嗎？"],["player","也許掉到地上，會變成別的東西。"],["miao","那青苗回去要看一下後院，說不定有一顆掉在菜園裡。"]],
      },
      hulao: {
        "1": [["miao","地底下有好多舊舊的根，它們還記得馬蹄的聲音。"],["miao","根說那時候地都在搖，搖了好多天。"]],
        "2": [["miao","這裡好熱，旁邊的草一長出來就焦掉了。"],["miao","吶，我們不能幫它澆熄嗎？"],["player","那不是普通的火，用水是澆不熄的。我們繼續往前走吧。"]],
        "3": [["miao","四邊都是牆，像一個很大的花盆。"],["miao","可是這個花盆裡什麼都不長。土說它喝過太多不是水的東西。"]],
        "4": [["miao","樓上有人在跳舞嗎？"],["player","那不是跳舞，是在練戟。"],["miao","喔……那他練得好寂寞。"]],
        "deep": [["miao","帳子裡沒有飯，也沒有水，連草都沒有長一根。"],["miao","吶，要不要把我的桃子分給他們？可是只有兩顆，不夠分。"]],
      },
      xia: {
        "1": [["miao","哇——沙子是粉紅色的，好軟！青苗要在這裡打滾！"],["miao","浪也是粉紅色的耶。吶，再往裡面走，我聞到桃樹的味道了。"]],
        "2": [["miao","哇——這裡的桃樹會唱歌！每一棵都在唱！"],["miao","它們長在雲上，沒有土也開花。吶，後院的老桃樹會不會羨慕呀？"],["player","它要是哪天也開花了，我第一個叫妳去看。"],["miao","嗯！青苗會先跟它說，叫它不要急。"]],
        "3": [["miao","吶，這個石階好滑。青苔說它不是故意的。"],["player","那跟它說沒關係。"],["miao","它說它知道了。……啊，它說你剛才踩到它弟弟。"]],
        "4": [["miao","這裡的靈芝說，池子裡的水很甜。"],["miao","可是它們又說不要去喝，池子是有主人的。"]],
        "deep": [["miao","屋頂有一個圓圓的洞！光照得到的地方，石頭縫裡長了一顆小芽耶。"],["player","這裡也長得出東西？"],["miao","嗯，種子是風帶進來的。它說它等了好久，才等到有人跟它說話。"]],
      },
      guixu: {
        "1": [["miao","水一直往下流，樹根會被沖走的。青苗抓著你的手，可以嗎？"],["player","可以，妳抓好我的手，不要放開。"],["miao","吶，這些船的木頭都泡爛了，它們說想回岸上。"]],
        "2": [["miao","水往上面流耶！那這裡下雨的時候，雨是從地上長出來的嗎？"],["miao","頭上的房子倒過來了，珊瑚還是開得好好的。"]],
        "3": [["miao","好大的骨頭，像一排一排的門。"],["miao","海藻在骨頭上長得很好喔。它們說，這隻大魚把自己留給它們了。"]],
        "4": [["miao","白色的塔站在水的正中間，都沒有被沖走。"],["miao","吶，水底下有很大的東西翻了一下身。牠是不是被我們吵醒了？"],["player","我希望牠只是翻個身，然後繼續睡。"]],
        "deep": [["miao","這裡的水不動了，連海藻都不搖。"],["miao","吶，海藻跟我說牠們不敢動，因為底下有一個很大很大的在睡覺。"]],
      },
      jing: {
        "1": [["miao","鏡子裡的青苗還是一顆種子，埋在土裡，誰都不認識。"],["miao","吶，走一步就多一個我，可是她們都不跟我說話。"]],
        "2": [["miao","倒過來的客棧！後院也有一棵桃樹，可是我叫了它，它都不理我。"],["miao","它不是我們家後院的那一棵。"],["player","嗯，我們家那一棵在等妳回去澆水。"]],
        "3": [["miao","台上的人一直說同樣的話。吶，他們不累嗎？"],["player","也許說到有人聽見為止。"],["miao","那我聽見了喔！……吶，他好像笑了一下。"]],
        "4": [["miao","吶，這些碎掉的鏡子，每一片裡面都有一個小小的你。"],["player","也有很多個小小的妳。"],["miao","嗯！大家都在揮手。……我也跟他們揮一下好了。"]],
        "deep": [["miao","好白喔，連一棵草都沒有。"],["player","妳會怕嗎？"],["miao","不怕。以前青苗還是種子的時候，外面也是什麼都看不到。只要知道哪邊是上面，就好了。"]],
      },
      yunque: {
        "1": [["miao","這裡沒有土，也沒有雨。雲是從這裡出發去澆花的嗎？"],["player","也許是喔。妳可以問問看。"],["miao","我問了。它說它不是去澆花，它只是隨便走走。"]],
        "2": [["miao","打雷了！樹最怕打雷了，青苗要躲在你後面。"],["player","來，站到我後面。"],["miao","嗯。……吶，你也會被雷打到嗎？那我們兩個一起蹲下來好了。"]],
        "3": [["miao","可是下面沒有花盆接著，好浪費喔。"],["player","那些壺是用來算時間的，不是拿來澆花的。"]],
        "4": [["miao","這棟樓好高喔，風把青苗頭上的花都吹歪了。"],["player","過來，我幫妳扶正。"],["miao","嗯！……吶，你的頭髮也歪了，我也幫你扶一下。"]],
      },
      jie: {
        "1": [["miao","門邊那盆花開了又開，開的都是同一朵。它說它好累。"],["miao","吶，這是哪一天呀？……喔，是那一天。那天我還在樹下睡覺呢。"]],
        "2": [["miao","吶，飯要吃完才算吃過呀。他們是不是捨不得走？"]],
        "3": [["miao","這些書沒有名字。紙說它們以前都是樹。樹睡著以後，就變成書了。"],["miao","吶，有幾本裡面有青苗，我聞得出來。"]],
        "4": [["miao","後院沒有聲音，連一隻蟲都沒有。"],["miao","……吶，這裡沒有人吃飯。青苗不喜歡這樣。"],["player","我也不喜歡。回去我煮麵，大家一起吃。"]],
        "5": [["miao","沙子好漂亮，一粒一粒都在發光。"],["miao","吶，掉完以後，青苗還可以待在後院嗎？"],["player","當然可以。不管沙子有沒有掉完，妳都可以一直待在後院。"]],
      },
    },
    shan: {
      market: {
        "gate": [["shan","這條驛道俺走過。那年押鏢去府城，半夜就是在這個茶棚歇的腳。"],["player","那時候就有這個茶棚了？"],["shan","有。賣茶的就是這位婆婆，那時候她的頭髮還是黑的，罵起偷懶的趟子手，嗓門比俺還大。"]],   // v159：村口第一次同行
        "dock": [["shan","小掌櫃，俺跟你說，俺這輩子只押過一趟水路鏢。"],["shan","在船上吐了三天三夜，鏢送到的時候，俺整個人瘦了一圈。"],["player","那今晚要不要上船看看？"],["shan","……不了不了，俺站在棧道上看就好。這棧道一晃，俺的腿就有點軟了。"]],   // v159：碼頭第一次同行
        "1": [["shan","俺走鏢那些年，最想的就是這種熱鬧。來，小掌櫃，俺請你吃串烤羊肉！"],["player","你上個月的工錢不是都買酒了嗎？"],["shan","……工錢是花得差不多了，不過兩串羊肉俺還是請得起的。"]],
      },
      river: {
        "1": [["shan","有月亮的晚上坐在河邊，最適合喝兩口酒了。小掌櫃放心，俺說喝兩口就只喝兩口。"],["shan","等俺喝完了，就坐在岸上釣兩條魚，明天好給店裡加菜。……下水就算了，俺不下水。"]],
      },
      quarry: {
        "1": [["shan","這座石場雖然荒了好些年，石料倒還是好的。小掌櫃你來挑，挑中的俺來搬。"],["shan","再往下走就是坑道了，裡頭的樑子撐不了幾年，咱們進去以後走路要輕一點。"]],
        "2": [["shan","礦車還停在軌上，鎬頭也沒人收。俺看這些礦工不是收工回家，是丟下東西急著跑掉的。"],["player","你怎麼看得出來？"],["shan","俺走鏢的時候見過被山賊嚇跑的村子，東西丟了一地，就是這個樣子。"]],
        "3": [["shan","這條河流得一點聲音都沒有，俺不喜歡。走夜路的人最怕的就是這種聽不見的水。"],["shan","不過這些蘑菇會發光，倒是替咱們省了火把，挺好使的。"]],
        "4": [["shan","乖乖，這一整洞的水晶要是都運出去，夠俺以前的鏢局押上十年了。"],["player","你想敲幾塊回去？"],["shan","俺敲一塊就好。值錢的東西帶多了，路上會招賊，這個道理俺曉得。"]],
        "5": [["shan","這裡熱得俺連汗都流不出來了。小掌櫃，你把水囊拿好，水要省著喝。"],["shan","俺走鏢走過大熱天的沙地，鞋底抹一層濕泥就不燙腳。來，腳伸過來，俺替你抹。"]],
        "deep": [["shan","這地方只有火的聲音，連個迴音都沒有。"],["shan","俺走鏢的時候，最怕隊伍裡忽然沒人出聲。小掌櫃，你跟俺隨便聊兩句，聊明天吃什麼都好。"]],
      },
      tomb: {
        "1": [["shan","盜墓賊俺見得多了，鬼倒是頭一回碰上。小掌櫃別怕，俺的拳頭打鬼應該也一樣好使。"],["shan","牌坊上的字都磨得看不清了。這樣也好，咱們不曉得裡頭躺的是誰，走進去心裡還踏實一點。"]],
        "2": [["shan","小掌櫃，走這種林子，隊伍不能拉長。前頭的人一拐彎，後頭的就看不到了。"],["player","我們也才幾個人而已。"],["shan","幾個人也一樣。你走俺的左邊，俺的右手要空出來。"]],
        "3": [["shan","小掌櫃，那些鬼火你別去追。俺們走夜鏢有個規矩，路邊不管有什麼亮光，一概不要理它。"],["player","要是那邊有人喊救命呢？"],["shan","那你就問他，今天晚飯吃了什麼。答得出來的才是人。"]],
        "4": [["shan","這裡埋的人，連塊碑都沒有。"],["shan","……俺有個兄弟，也沒能好好下葬。"],["shan","不說這個了。小掌櫃，咱們走吧，等回到店裡，俺再敬他們一碗酒。"]],
        "5": [["shan","路的兩邊排著石人石馬，只有將軍才有這樣的排場。"],["shan","這條墓道太長了，火把照不到盡頭。俺走在前面，小掌櫃你在後頭幫俺數著步子。"]],
        "6": [["shan","陪葬的箱子堆成這樣，難怪盜墓的一批接一批來。"],["shan","可是俺沒聽說有哪個盜墓的活著出去過。小掌櫃，這些箱子你先別碰。"]],
        "deep": [["shan","俺怕水，以前走鏢寧可多繞三天山路也不肯搭船。這條船，誰來請俺都不上。"],["player","你不上，那我也不上。"]],
      },
      fox: {
        "1": [["shan","當年押鏢經過這片林子，繞了三天三夜都出不去……原來是狐仙在開玩笑。"],["player","那趟鏢後來怎麼樣了？"],["shan","那趟鏢晚了三天才送到，俺賠了半趟的鏢錢。這筆帳俺到現在還記著。"]],
        "2": [["shan","就是這片竹子！每根都一樣，俺當年在竹子上刻記號都沒用。"],["player","你都刻了記號，怎麼還會迷路？"],["shan","因為俺刻完一回頭，就發現每一根竹子上都有一樣的記號。"]],
        "3": [["shan","這團藍火一直跟在俺後頭，俺走牠也走，俺停牠也停。"],["player","可能是看你個子大，躲在你後面擋風。"],["shan","……行吧，那俺走慢一點。"]],
        "4": [["shan","這裡有這麼多小墳，原來埋的都是狐狸。"],["shan","石像擦得這麼乾淨，一定是有人年年來掃墓。咱們繞著走，別踩到人家種的花。"]],
        "5": [["shan","崖上的風很大，樹的後頭還蹲著什麼東西。小掌櫃，你別站在崖邊。"],["player","那你呢？"],["shan","俺站崖邊。俺重，風吹不動。"]],
        "deep": [["shan","雪下得這麼密，地上卻一個腳印都沒有，俺們走鏢的最忌諱碰上這種事。"],["shan","地上沒有腳印，就表示前頭的那個東西不是用腳走路的。"]],
      },
      mech: {
        "1": [["shan","聽說這底下的銅人力氣比俺還大？哼，待會俺就跟它們比比看！"],["player","你比力氣也許贏得了。可是它們不會累喔。"],["shan","……那俺得趁它們還沒暖身，一開始就贏。"]],
        "2": [["shan","頭頂那個大齒輪要是掉下來，就算有十個俺也頂不住。小掌櫃，咱們貼著牆走吧。"]],
        "3": [["shan","這水車足足有三丈高！蓋這麼一座，得用掉多少木料、多少人工啊。"],["shan","俺雖然怕水，可是這裡的水能推動這麼大的水車，俺是服氣的。"]],
        "4": [["shan","這麼重的鐵架子，他一個人搬進來的？俺看沒有三個壯漢抬不動。"],["shan","裡頭傳來大傢伙的腳步聲。小掌櫃，要不要先喝一杯酒壯壯膽？"],["player","等我們出去以後再喝。"]],
        "deep": [["shan","所有的齒輪都往這裡轉，可是正中間偏偏留了一個空台子。"],["shan","這就像山寨裡故意留著的空椅子，誰坐上去誰就倒楣。小掌櫃，你腿要是痠了，坐俺背上都行，別去坐那裡。"]],
      },
      sword: {
        "1": [["shan","俺不懂劍，可是看著這些劍，心裡就發酸。都是好漢子啊。"],["shan","小掌櫃，咱們靠邊走。人家的劍插在這裡，就跟人站在這裡一樣，別從他們面前擠過去。"]],
        "2": [["shan","坑底下有劍在響，俺聽起來就像是有人在點名。"]],
        "3": [["shan","埋劍以前要先把劍洗乾淨，這個規矩俺懂。"],["shan","俺那兄弟留下的銅牌，俺也是洗了又洗才收起來的。"],["player","……回去我陪你喝一杯。"],["shan","好，那俺就只喝一杯。"]],
        "4": [["shan","聽說夜裡有個沒名沒姓的影子守著這把劍。他一守就是三百年，俺覺得是條硬漢。"]],
        "deep": [["shan","俺那把玄鐵刀，砍了大半輩子也只缺過一個口。這些劍的主人，不知道碰上了什麼。"]],
      },
      star: {
        "1": [["shan","這麼高……俺腿有點軟。小掌櫃別笑！"],["player","我沒有笑你。你抓著欄杆慢慢走就好。"],["shan","哪來的欄杆！這台階兩邊都是空的！"]],
        "2": [["shan","流星砸出這麼大的坑，要是砸在鏢車上可不得了。"],["player","你走鏢的時候，也會看星星嗎？"],["shan","會啊。睡在車底下，睜開眼睛就是。……沒有這裡的亮就是了。"]],
        "3": [["shan","這條路貼著崖壁走，腳底下連地都沒有，只看得到一條發亮的河。"],["shan","小掌櫃，你先別跟俺說話，俺要專心看腳。"]],
        "4": [["shan","總算走到一塊平地了！俺先坐一下，俺的腿還在抖。"],["shan","雲裡有東西在嚎，聽著像狼，可是沒有這麼大的狼。"]],
        "deep": [["shan","這爪痕比俺的手掌還寬！"],["player","你把手放進去比一比？"],["shan","……俺不比。人家的爪子要是還熱著，俺的手就沒了。"]],
      },
      hulao: {
        "1": [["shan","這種關口，當年得幾萬人守。俺走鏢那點陣仗，跟這比不算什麼。"],["player","要是你守在這裡，你守得住嗎？"],["shan","……守不守得住，俺不知道。可是鏢還在，俺就不會走。"]],
        "2": [["shan","等人來救的滋味俺曉得。頭一天還會罵人，第二天就只會聽外頭有沒有馬蹄聲了。"]],
        "3": [["shan","這裡四面都是牆，敵人只要一進來，就成了甕裡的鱉。"],["shan","牆頭的弩到現在還上著弦。山賊埋伏鏢隊用的也是這一套，只是陣仗沒有這麼大。"]],
        "4": [["shan","樓上那人的戟使得好，俺隔這麼遠都覺得臉上有風。"],["player","你要不要跟他喊一聲？"],["shan","不喊。人家正練到要緊的地方。……走鏢的規矩，對方兵器沒放下，就不要從背後叫他。"]],
        "deep": [["shan","這是一座斷了糧的軍營，俺一看灶坑就曉得，灰都結成塊了。"],["shan","走鏢的時候俺也斷過糧，三天就喝雪水。那時候要是有人遞一個饅頭來，俺命都給他。"]],
      },
      xia: {
        "1": [["shan","這島上的螃蟹比俺的拳頭還大！"],["player","你不是怕水嗎？"],["shan","螃蟹都在沙灘上爬，俺又不用下海去抓。"]],
        "2": [["shan","這桃子比饅頭還大。小掌櫃，這能摘吧？"],["shan","可是這些樹長在雲上，俺踩上去腳底發虛。不如你上去摘，俺在底下接著。"]],
        "3": [["shan","石階就鑿在瀑布邊上，濺得俺一身水。"],["player","你看起來臉色不太好。"],["shan","俺沒事。這個水是往下掉的，又不會追過來。……對吧？"]],
        "4": [["shan","這亭子蓋在雲上，俺是不敢進去坐的。"],["player","走了這麼久，坐一下沒關係吧。"],["shan","萬一坐下去，雲就破了呢？俺這個身子，掉下去可是會砸死人的。"]],
        "deep": [["shan","這麼大的一座殿，柱子比俺三個人抱起來還粗。"],["player","要是叫你押一根回去呢？"],["shan","那要四十匹騾子，還要先把一路上的橋都修一遍。……你別真的叫俺押啊。"]],
      },
      guixu: {
        "1": [["shan","俺押過一趟水路鏢以後，就只走陸路了。這個大洞……俺還是站遠一點看就好。"],["shan","這麼多船疊在一起，卻沒有一艘開到它要去的地方。"],["shan","那邊的船艙裡還亮著燈。小掌櫃，你可千萬別去敲門。"]],
        "2": [["shan","俺這輩子懂的道理，今天全不好使了。"],["player","你還好嗎？臉都白了。"],["shan","……俺沒事。只要你別鬆手就好。"]],
        "3": [["shan","這骨頭隨便一根都能當城門的樑。"],["shan","牠活著的時候得有多大。俺現在更不想下水了。"]],
        "4": [["shan","這座塔就立在漩渦的正中間，敢在這裡守塔的人，膽子比俺大多了。"],["shan","底下那個東西每翻一次身，水就漲高一尺。小掌櫃，你要站穩了。"]],
        "deep": [["shan","這麼深的水……俺的腿從剛才就不聽使喚了。"],["shan","小掌櫃，你抓著俺的腰帶。俺不是怕，是怕你怕。"]],
      },
      jing: {
        "1": [["shan","鏡子裡是俺年輕時走的一趟鏢。……小掌櫃，那一趟俺不想再看。"]],
        "2": [["shan","連酒旗都是倒著飄的。"],["shan","那間客棧跟咱們的一模一樣，可是門口沒有人掃地，所以那不是咱們的店。"]],
        "3": [["shan","俺也有沒說出口的話。俺欠一家人一句交代，已經欠了很多年。"],["player","等你想說的時候，我陪你去。"]],
        "4": [["shan","「如果那時候」，這句話俺夜裡也對自己說過。可是說再多遍，走過的路也沒辦法回頭。"]],
        "deep": [["shan","這地方白得連俺自己的影子都看不到。"],["shan","小掌櫃，你喊俺一聲。俺怕待久了，連自己叫什麼都忘了。"],["player","鐵山。你是在雲來客棧搬酒罈的鐵山。"],["shan","……對，那就是俺。"]],
      },
      yunque: {
        "1": [["shan","俺是走慣夜路的人，看到燈沒有點，心裡就很不踏實。小掌櫃，咱們走慢一點，一階一階踩。"]],
        "2": [["shan","柱子上纏的是閃電！小掌櫃，身上的鐵器收一收。"],["player","你的刀要不要先放下來？"],["shan","刀放下來，俺就只剩拳頭了。……行，俺用布包起來，抱在懷裡。"]],
        "3": [["shan","走鏢最怕誤時辰。這幾只壺滴得都不一樣，到底該聽哪一只的？"],["player","聽你自己的肚子吧。"],["shan","那俺的肚子說，早就過了飯點了。"]],
        "4": [["shan","站在這裡，整座天闕都看得到。俺要是在這裡放哨，山賊連影子都藏不住。"],["player","可是你的眼睛一直閉著。"],["shan","……俺用聽的。"]],
      },
      jie: {
        "1": [["shan","這條路俺好像走過，連哪裡有坑都曉得。可是俺明明是頭一回來這裡。"],["player","哪裡有坑？"],["shan","前面三步。……你看，真的有。"]],
        "2": [["shan","坐在席上的客人，俺每一個都覺得面熟。"],["shan","酒倒好了也沒有人喝，真是可惜。"],["player","你在意的居然是酒？"],["shan","……這些客人俺當然也在意。"]],
        "3": [["shan","這些書的書脊上一個字也沒有，摸起來倒是每一本都一樣厚。"],["shan","俺不識幾個字，可是俺曉得哪幾本裡頭有俺。"]],
        "4": [["player","這裡……是我們的客棧吧？"],["shan","不是。"],["shan","咱們的客棧就算打烊了，灶裡也一定留著火。"],["shan","小掌櫃，俺不喜歡這個地方。"]],
        "5": [["shan","小掌櫃，前頭就到了吧？走到這裡，俺反倒不緊張了。"],["shan","這趟鏢，俺押到底。"],["player","好。等我們走到了，我請你喝酒。"]],
      },
    },
    jiu: {
      market: {
        "gate": [["jiu","呵，你看，村口的狗一看到姊姊我，尾巴就夾起來了。"],["player","牠們平常看到生人都會叫的。"],["jiu","狗的鼻子比人靈多了。小掌櫃，以後走夜路帶著姊姊，連狗都不敢吵你。"]],   // v159：村口第一次同行
        "dock": [["jiu","呵，這麼多魚……姊姊我要是還沒修成人形，今晚是不會走的。"],["player","妳現在就一直盯著魚簍看。"],["jiu","看看又不犯法。小掌櫃，挑兩條肥的帶回去，烤得焦一點，姊姊我請你喝酒。"]],   // v159：碼頭第一次同行
        "1": [["jiu","人間的夜市，五百年來一點都沒變，一樣吵，一樣香。"],["jiu","呵，小掌櫃，那一攤的桂花酒先來兩壺，記在帳上。"],["player","夜市的攤子不讓記帳。"],["jiu","那你先付，就記在小掌櫃你的帳上吧。"]],
      },
      river: {
        "1": [["jiu","月下的溪水呀……小掌櫃，要不要聽一個狐狸報恩的故事？"],["player","好啊，妳說。"],["jiu","呵，還是下回再說吧。這個故事要配著酒才好聽，可惜今天我沒帶酒出來。"]],
      },
      quarry: {
        "1": [["jiu","再往下走陰氣重，小掌櫃靠我近一點。……我是說，安全起見。"],["jiu","這些石料倒是不錯。你儘管搬，姊姊我在旁邊替你看著月亮。"]],
        "2": [["jiu","這裡一點人的味道都沒有了，只剩下鐵鏽。"],["jiu","呵，你們人類挖東西，總要挖到不該挖的才肯停手。"]],
        "3": [["jiu","這條河沒有聲音，連狐狸的耳朵都聽不見它。"],["jiu","蘑菇的藍光倒是好看。小掌櫃，採幾朵回去泡酒怎麼樣？"],["player","會發光的東西妳也敢喝？"],["jiu","姊姊我活了五百年，還有什麼東西是沒喝過的？"]],
        "4": [["jiu","呵，這麼多水晶，亮得我眼睛都瞇起來了。"],["jiu","不過你別光顧著看。亮晶晶的東西不只狐狸喜歡，洞裡別的東西也喜歡。"]],
        "5": [["jiu","好熱。再待下去，姊姊我的毛都要捲了。"],["jiu","熔岩裡有塊石頭在喘氣。……小掌櫃，石頭是不該喘氣的。"]],
        "deep": [["jiu","這裡連一隻蟲子都沒有，我不喜歡。"],["jiu","這個味道我聞過，可是我不記得來過。狐狸很少記錯事的。"]],
      },
      tomb: {
        "1": [["jiu","這裡的鬼，見了我都要繞道。你只管放心往前走。"],["player","既然這樣，那妳走前面好不好？"],["jiu","呵，姊姊我走在後面替你壓陣，效果也是一樣的。"]],
        "2": [["jiu","林子裡有東西在看我們。"],["jiu","就讓它看吧。我是修了五百年的狐狸，它看得再久也不敢過來。"]],
        "3": [["jiu","呵，鬼火是藍的，狐火也是藍的。小掌櫃分得出來嗎？"],["player","我分不出來。"],["jiu","會對你笑的那一團是我的。"]],
        "4": [["jiu","前面那幾座墳蓋得那麼高，這裡的就只堆一堆土。你們人類啊，連死了以後都還要分高低。"],["jiu","烏鴉倒是不挑，哪裡都肯站。"]],
        "5": [["jiu","石人石馬站了幾百年，比活人還守規矩。"],["jiu","這位將軍我聽人說過，他的名氣很大，脾氣也很大。"]],
        "6": [["jiu","用綠火來配青銅棺，這種品味，我活了五百年還是欣賞不來。"],["jiu","那些寶箱先別動。棺裡的那一位，睡得可不沉。"]],
        "deep": [["jiu","這盞燈不該讓活人看見的。小掌櫃，別一直盯著它。"],["player","看久了會怎麼樣？"],["jiu","會想上船。……把手給我。姊姊我拉著你，你就不會想了。"]],
      },
      fox: {
        "1": [["jiu","……我回來了。這條石燈籠小徑，我有二十年沒走了。"],["jiu","燈籠還認得我，一盞一盞都亮了。"],["player","妳二十年沒回家了，難道不想家嗎？"],["jiu","呵，狐狸是不說想家的。我只是今天走得比平常慢了一點而已。"]],
        "2": [["jiu","這片霧是用來擋外人的，所以每一根竹子都長得一樣。"],["jiu","跟著我走。我小時候在這裡迷過三天，後來就不會了。"]],
        "3": [["jiu","這些狐火，是族裡的小輩練手的時候放的。"],["jiu","我小時候也放過。那時候溪裡的星星，沒有現在這麼多。"]],
        "4": [["jiu","……小掌櫃，到了這裡腳步放輕一點。"],["jiu","睡在這裡的都是我的長輩，還有幾個比我晚生的。"],["jiu","彼岸花開得很好。還有人在照顧，我就放心了。"]],
        "5": [["jiu","神木上的紅繩，有一條是我小時候綁的。"],["jiu","不過祭壇上的氣味跟以前不一樣了。"],["jiu","……是我認得的味道。小掌櫃，待會別離我太遠。"]],
        "deep": [["jiu","古林的最裡面原來在下雪。我在這裡長大，卻不知道。"],["jiu","地上沒有腳印，可是這條路我的腳記得。……真怪。"]],
      },
      mech: {
        "1": [["jiu","那個偃師，三百年前我見過一次。是個怪人，不過菜做得不錯。"],["jiu","他請我吃飯的時候，桌子和椅子是自己走過來的。小掌櫃，這種椅子你敢坐嗎？"]],
        "2": [["jiu","小掌櫃，往左邊站一點，上面的油會滴到你頭上。"],["jiu","頭上的齒輪轉了三百年還沒停。你們人類做的東西，有時候比人長命。"]],
        "3": [["jiu","把暗河引進來推水車，心思是真的細。"],["jiu","那個人說過，他只相信會轉的東西。呵，難怪沒有朋友。"]],
        "4": [["jiu","圖紙攤著，茶杯也沒有收，像是他只是出去吃一頓飯。"],["jiu","桌上這個做到一半就停了。……有些事，是來不及做完的。"],["player","妳在想誰嗎？"],["jiu","沒有，我誰也沒想。你好好看路，裡面還有一個大傢伙。"]],
        "deep": [["jiu","所有的齒輪都朝著這座空台子轉。"],["jiu","它在等人坐上去。小掌櫃，這種位子，狐狸是不坐的。"]],
      },
      sword: {
        "1": [["jiu","劍無歸那傢伙，就是在這裡一劍封山的。那一劍，連雲都劈開了。"],["jiu","這些劍穗還在搖。呵，三百年了，也沒有人來把劍拿回去。"]],
        "2": [["jiu","坑底下有劍在叫。你們人類用過的東西，執念比狐狸還要深。"]],
        "3": [["jiu","這池水冰得很，你別碰。"],["player","妳碰過這裡的水嗎？"],["jiu","三百年前我一時好奇，在這池子裡洗過一次手，結果冷了我半個月。"]],
        "4": [["jiu","小掌櫃，你低頭看，雲就在腳下。"],["player","妳以前來過這裡嗎？"],["jiu","來過。那時候這塊石頭上，總是有一個人背對著我喝酒，叫他也不回頭。"]],
        "deep": [["jiu","這風吹得我的耳朵一直抖。"],["player","妳的耳朵露出來了。"],["jiu","……看見了就幫我擋著，還看。"]],
      },
      star: {
        "1": [["jiu","天上的星星，有幾顆跟我喝過酒呢。"],["player","星星也會喝酒嗎？"],["jiu","呵，會喝的。只是它們酒量不好，喝個三杯就從天上往下掉了。"]],
        "2": [["jiu","流星砸出來的湖，湖面的星星比天上還多。"],["jiu","掉下來的那一位一定很疼。呵，我是說那顆星。"]],
        "3": [["jiu","腳下是銀河，旁邊是崖壁。小掌櫃，手給我。"],["player","原來妳怕高嗎？"],["jiu","我是怕你掉下去，你的帳還沒跟我算清呢。"]],
        "4": [["jiu","真是好地方，要是有一壺酒就更好了。"],["jiu","可惜有一股野獸的味道，像狼。狐狸跟狼一向處不來。"]],
        "deep": [["jiu","這裡的味道我不喜歡。……有東西在這裡哭過，而且哭了很久。"],["player","這個妳也聞得出來？"],["jiu","眼淚是鹹的，狐狸怎麼會聞不出來。"]],
      },
      hulao: {
        "1": [["jiu","一千年前的事，我也是聽族裡的老狐狸說的。她說，那年北方的天空紅了好多天。"]],
        "2": [["jiu","站在這種地方，尾巴都要烤焦了。"],["player","妳可以站到我後面。"],["jiu","你才多大一塊，擋得住我幾條尾巴？……往左邊一點。對，就這樣。"]],
        "3": [["jiu","狐狸最討厭只有一個出口的地方。"],["player","那妳還跟我進來？"],["jiu","所以你要記得，這一次是我陪你。帳上又多一筆了。"]],
        "4": [["jiu","呵，月下舞戟，樓上那一位的身段倒是好看。"],["player","妳要上去跟他打招呼嗎？"],["jiu","不了。那種人眼裡只有戟，不會請我喝酒的。"]],
        "deep": [["player","妳見過帶兵的人嗎？"],["jiu","見過一個，在青丘躲雨。他把乾糧全分給底下的人，自己騙大家說吃過了。……肚子叫得整個山洞都聽得到。"]],
      },
      xia: {
        "1": [["jiu","流霞島……連我也是第一次上來。"],["player","妳覺得怎麼樣？"],["jiu","還不錯。……鞋子幫我拿著。你什麼都沒看到。"]],
        "2": [["jiu","小掌櫃，摘幾顆回去釀酒。"],["player","妳怎麼又想到酒了。"],["jiu","用仙桃釀的酒，五百年才遇得上一次，我當然要釀。"]],
        "3": [["jiu","這水的顏色像一匹剛織好的緞子。"],["jiu","石階是濕的，走慢一點。摔下去姊姊我可不撈你。"]],
        "4": [["player","這裡看起來像是有人住。"],["jiu","主人在家。……小掌櫃，把衣服拉好。我們可是不請自來的客人。"]],
        "deep": [["jiu","仙人的屋子，還真是什麼都沒有。連一個放酒的架子都沒有。"],["player","說不定他們不喝酒。"],["jiu","不喝酒，又活那麼久？……難怪都不笑。"]],
      },
      guixu: {
        "1": [["jiu","海風這麼鹹，我的尾巴毛都要打結了。"],["player","回去我幫妳梳。"],["jiu","……這話你可不要對別的狐狸說。"]],
        "2": [["jiu","狐狸本來就不愛水，像這種不講道理的水，我就更不喜歡了。"],["player","那妳抓著我的袖子做什麼？"],["jiu","……我是為了安全起見。"]],
        "3": [["jiu","這條魚活著的時候，海都要讓路。"],["jiu","骨縫裡的海藻會發光。牠死了這麼久，還在替人照路。"]],
        "4": [["jiu","守燈的人不容易。……小掌櫃，要是有人替你點三百年的燈，你可要記得回家。"]],
        "deep": [["jiu","五百年來我睡過很多山洞，沒有一個像這裡這麼靜。靜到連尾巴的毛都自己豎起來了。"]],
      },
      jing: {
        "1": [["jiu","呵，五百年的樣子都在這裡了。"],["jiu","……有幾面我不想看。小掌櫃，走快一點。"]],
        "2": [["player","客棧也在裡面。要進去看看嗎？"],["jiu","不用。"],["jiu","灶房的味道不對，那間客棧裡面沒有人在煮麵。"]],
        "3": [["jiu","小掌櫃，你有沒有什麼話，一直沒有跟我說？"],["player","妳欠的酒錢，什麼時候還？"],["jiu","……算了，當我沒問。這種戲，看了會變傻。"]],
        "4": [["jiu","我也有一件事，可以說「如果」。……不過那件事我不後悔。小掌櫃，走了。"]],
        "deep": [["jiu","白成這樣，連自己的樣子都快想不起來了。"],["jiu","小掌櫃，你看著我。我是什麼樣子？"],["player","妳是愛喝酒、愛欠帳，笑起來總是不懷好意的胡九娘。"],["jiu","呵，你記得很清楚嘛。有你記著，我就丟不了。"]],
      },
      yunque: {
        "1": [["jiu","活了五百年，天上倒是頭一回來。這裡比我想的冷清。"],["player","妳以為會是什麼樣子？"],["jiu","至少該有人出來，問一句「你是誰」。……連趕狐狸的人都沒有。"]],
        "2": [["jiu","狐狸看到雷，心裡總是不太舒服。"],["player","妳過來一點。"],["jiu","……五百年前渡劫那天，雷也是這樣響的。那時候，沒有人叫我過去一點。"]],
        "3": [["jiu","五百年來我都沒覺得時間吵，今天聽這幾滴水，倒是覺得了。"]],
        "4": [["player","妳在看什麼？"],["jiu","找客棧的燈。……看到了，左邊那一點。小掌櫃，你出門的時候又忘了熄燈。"],["jiu","……人都走光了，還有誰會上來呢。"]],
      },
      jie: {
        "1": [["jiu","這裡有一股舊日子的味道，疊了很多很多層。……狐狸的鼻子不會錯。"],["player","那妳聞得到今天的味道嗎？"],["jiu","……聞得到。今天你身上，有我昨天打翻的酒。"]],
        "2": [["jiu","滿桌的客人我都招呼過，每一位愛喝什麼我都記得。"],["jiu","可是沒有人舉杯，也沒有人走。呵，這種席，連我都不想陪。"]],
        "3": [["jiu","不用翻，我聞得出來，每一本裡都有酒味。"],["player","那是妳欠的帳吧。"],["jiu","呵，這麼說來，我欠的帳可真不少。"]],
        "4": [["jiu","……灶冷的客棧，我待不下去。"],["jiu","小掌櫃，回去以後，先煮一碗麵給我。"]],
        "5": [["jiu","原來一年一年的，就是從這裡漏下去的。"],["jiu","五百年我都等過了，不差這一點。只是這一次，我不想再從頭等。"],["player","不會的。這次我們一起走到最後。"]],
      },
    },
    tie: {
      market: {
        "gate": [["tie","少掌櫃你看，驛道上這個馬蹄印少了一角，這匹馬的蹄鐵快掉了！"],["player","一個腳印妳也看得出來？"],["tie","打鐵的人一看就知道啦！蹄鐵鬆了，馬跑久了會跛腳的。我明天去驛站問問是哪一匹馬。"]],   // v159：村口第一次同行
        "dock": [["tie","少掌櫃，那艘船的鐵錨接口打得好漂亮，一點縫都看不出來！"],["player","妳想去找打這個錨的鐵匠？"],["tie","想啊！……可是錨上沒有刻名字。我爹說，手藝好的鐵匠都不愛在東西上刻名字。"]],   // v159：碼頭第一次同行
        "1": [["tie","這裡有鐵匠攤耶！可是這把刀的淬火做得不行……老闆，我來教你怎麼淬！"],["player","妳先別搶人家的鎚子，老闆的臉都黑了。"],["tie","嘿嘿，我只是借來示範一下，馬上就還給老闆啊！"]],
      },
      river: {
        "1": [["tie","溪裡的鵝卵石拿來磨刀剛剛好！少掌櫃等我一下，我撿幾顆帶回去。"],["tie","這水也夠冷，拿來淬小刀應該不錯喔！"]],
      },
      quarry: {
        "1": [["tie","我之前被困了三天的地方，就在這底下。不過這次有你們在，我不怕了。"],["player","這次不會只有妳一個人，要出來的時候，我們大家一起走出來。"],["tie","嗯！我還記得裡面的路，那就讓我走前面帶路吧！"]],
        "2": [["tie","這台礦車的輪軸還能轉！鐵是好鐵，只是很久沒人上油了。"],["tie","我那時候就是躲在礦車後面，餓了三天啊。"],["player","今天我們帶了乾糧，妳不用再餓肚子了。"]],
        "3": [["tie","蘑菇會發藍光喔！可惜這種光不會熱，不能拿來燒爐子。"]],
        "4": [["tie","水晶太脆了，一鎚敲下去就會碎掉。雖然好看是好看，可是打不成東西啊！"],["player","鐵兒，這些水晶擺著看就很好了，不用每樣東西都拿來打吧。"],["tie","哼，不能拿來打的東西我就沒興趣。……不過這些水晶真的很亮。"]],
        "5": [["tie","好熱！這裡比我爹的爐子還燙，鐵丟進去馬上就化了！"],["tie","我爹說火太旺的地方會養出怪東西。少掌櫃，小心一點喔。"]],
        "deep": [["tie","這塊黑岩燒得這麼紅，居然沒有化！我爹的爐子燒上三天，鐵早就變成水了。"],["tie","少掌櫃，我可以敲它一下嗎？一下就好！"],["player","不行。"]],
      },
      tomb: {
        "1": [["tie","聽說裡面有陪葬的兵器，鍛造手法很古老！可以帶一把回去研究嗎？"],["player","那是人家的陪葬品，我們看看就好，不能帶走。"],["tie","哼，我本來就只是要看手法啊。"]],
        "2": [["tie","這棵樹扭成這樣，砍回去當鎚柄，一定不好握。"],["player","妳還有心情看木頭啊？"],["tie","我、我不看木頭的話，就會一直想看樹後面了嘛！"]],
        "3": [["tie","石塔下面有鬼火……那種火沒有溫度，燒不了東西的，對吧？"],["player","妳連鬼火都要想能不能燒爐子。"],["tie","嘿嘿，我看到火就會想到爐子，已經習慣了嘛。"]],
        "4": [["tie","烏鴉一直叫，好吵！……少掌櫃，地上那把鋤頭都鏽成一團了，是埋人的時候留下來的吧。"],["tie","埋完就丟著走了，連鋤頭都不要。那個人一定也很怕這裡。"]],
        "5": [["tie","石馬的鞍和轡頭都刻出來了，連釘子的位置都對！這個石匠好厲害。"]],
        "6": [["tie","是青銅棺！這麼大一口棺材要分好幾次澆銅水，可是接縫居然完全看不出來！"],["player","妳小聲一點，裡面的人可能還沒睡熟。"],["tie","……喔。那我不出聲，用眼睛看就好。"]],
        "deep": [["tie","船頭那盞燈是青色的，火芯卻沒有在燒東西。我看不懂這種火。"],["tie","要是能把這種火帶回爐子裡，不知道打出來的刀會是什麼顏色。……算了，還是不要好了。"]],
      },
      fox: {
        "1": [["tie","這裡的石燈籠是用什麼石頭做的？敲起來聲音好清脆。"],["player","妳別敲了，這些石燈籠是在替我們引路的。"],["tie","我明明敲得很輕啊，又不會敲壞！"]],
        "2": [["tie","竹子燒起來會砰砰響，我小時候過年，最喜歡看我爹燒竹子了！"],["player","妳不要在狐仙的林子裡放火。"],["tie","我、我又沒有說現在要燒！"]],
        "3": [["tie","藍色的火飄在水上，居然不會熄！水不是應該把火弄熄嗎？"],["player","狐仙放的火，大概不用講道理。"],["tie","不行，火一定有它的道理！少掌櫃等我一下，我再看一會兒！"]],
        "4": [["tie","石狐像的毛是一刀一刀刻出來的，刻的人一定很捨不得牠們。"],["tie","好想摸一下喔……不行不行，這是人家的墳。"]],
        "5": [["tie","神木上的紅繩都褪色了，燈籠卻還亮著。是誰每天上來點的啊？"],["player","這些燈籠也有可能不是人上來點的。"],["tie","你、你不要嚇我喔！"]],
        "deep": [["tie","好冷！鎚子黏在我手上了！"],["player","不要硬扯，我幫妳呵一口氣。"],["tie","……嘿嘿，好癢。好了好了，拿下來了！"]],
      },
      mech: {
        "1": [["tie","這些齒輪咬得這麼準……三百年前的人到底是怎麼做到的！我要找做這個的人拜師！"],["player","做這些齒輪的人都走了三百年了，妳要找誰拜師啊？"],["tie","找不到人的話，那我就拜這面牆當師父！"]],
        "2": [["tie","那個大齒輪是整塊鑄的！沒有砂眼也沒有接縫，我爹看了會哭喔。"],["tie","我也想拆一個銅人的關節下來看看……我保證只拆一個！"],["player","不行，就算只拆一個也不可以。"]],
        "3": [["tie","三丈高的水車！原來整座地宮是靠水在推，一塊炭都不用燒。"],["tie","要是我爹的風箱也能接一座這種水車，他拉風箱的那隻手，就不會一到冬天就痛了。"]],
        "4": [["tie","這把鉗子的握柄磨得好亮，他一定用了很多年。"],["player","妳的鎚子也快要這麼亮了。"],["tie","還早呢！我爹那一把，亮得可以照出我的臉！"]],
        "deep": [["tie","少掌櫃你聽，這麼多齒輪一起轉，一點雜音都沒有！"],["player","那不是很厲害嗎？"],["tie","厲害是厲害……可是再好的機器，都會有一點聲音的啊。"]],
      },
      sword: {
        "1": [["tie","這裡的每一柄都是名劍……我爹要是能來摸一摸，一定會捨不得離開。"],["tie","這些劍都鏽成這樣了，劍穗卻還繫得好好的。把劍埋在這裡的人，一定是很認真在送它們。"]],
        "2": [["tie","一整坑都是劍！底下還有劍在響，是不是有的還不想躺在這裡？"],["player","妳想撿一把回去嗎？"],["tie","不要。這些是別人已經放下的劍，我不會去撿的。"]],
        "3": [["tie","水底的都是斷劍。斷口很乾淨，應該是淬火的時候裂開的。"],["tie","我爹的爐子旁邊也堆著這樣的斷劍，他從來都不讓我丟掉。"]],
        "4": [["tie","比人還高的劍！這要多少人一起拉風箱才打得出來啊！"],["tie","它插在這裡這麼久都沒有倒，好像還在等誰來把它拔起來。"]],
        "deep": [["tie","斷劍的劍尖全部朝上。風吹過去的聲音，像很多人同時在磨刀。"],["tie","少掌櫃，你看斷口。不是砍斷的，是震斷的。我爹說過，這種斷法，打劍的人看了會睡不著。"]],
      },
      star: {
        "1": [["tie","這附近有隕石耶！說不定土裡還埋著天外隕鐵！"],["player","這裡的台階很滑，妳先看好腳下的路。"],["tie","隕鐵比較重要啊！……好啦，我看路。"]],
        "2": [["tie","這個坑是流星砸出來的！那隕鐵一定沉在湖底，我下去找！"],["player","妳會游泳嗎？"],["tie","……不會。那、那我在岸邊找就好。"]],
        "3": [["tie","少掌櫃，我把鎚子綁在手上了。掉下去就撿不回來了。"],["player","那妳自己呢？"],["tie","……對喔！那我也綁一下！繩子的另外一頭給你！"]],
        "4": [["tie","那個渾天儀一圈套一圈，轉了這麼久都沒有卡住！是誰鑄的啊！"],["tie","我爹找了一輩子天上掉下來的鐵。這裡應該是離天最近的地方了。"]],
        "deep": [["tie","這塊石頭燒成這樣都沒有裂！少掌櫃，我敲一小塊帶回去好不好？"],["player","燒石頭的那一位要是還在附近呢？"],["tie","……那我不敲，我用撿的！"]],
      },
      hulao: {
        "1": [["tie","地上都是斷掉的槍頭和箭鏃。當年打這些的鐵匠，手一定沒停過。"]],
        "2": [["tie","燒了一千年的火！是用什麼當柴啊？我的爐子一個晚上就要添三次炭。"],["player","這種火妳最好不要想帶回去。"],["tie","我只是問問它燒的是什麼嘛，又沒有說要帶走。"]],
        "3": [["tie","那些弩弦繃了一千年都沒有放。這樣放著，弓臂是會壞掉的。"],["player","壞掉了不是比較好嗎？"],["tie","……對喔。可是做它的人看到了，會很心疼的。"]],
        "4": [["tie","好長的戟！桿子要打得這麼直，一整爐鐵只能燒一次……我好想摸一下！"],["player","人家在樓上舞得正兇，妳想怎麼摸？"],["tie","那我就先用眼睛把它的樣子記下來！"]],
        "deep": [["tie","帳角有一座小爐子，是用來修兵器的。鎚子還掛在上面。"],["player","那個打鐵的人，應該也在外面吧。"],["tie","嗯。……我把他的鎚子擦一擦，再掛回去。"]],
      },
      xia: {
        "1": [["tie","這裡的貝殼好硬，拿來做刀柄一定很漂亮！"],["tie","浪是桃紅色的喔！我的手泡進去會不會也變紅？"]],
        "2": [["tie","桃核一定很硬！少掌櫃，你吃完把核給我，我要拿來做鎚柄的墊子。"],["player","好，那妳要幾顆？"],["tie","三顆！……你可以慢慢吃，我蹲在這裡等。"]],
        "3": [["tie","好像剛出爐的鐵水！可是摸起來是涼的。"],["player","要是真的是鐵水，妳的手就沒了。"],["tie","所以我是先用鎚子碰一下，才用手摸的啊！"]],
        "4": [["tie","仙芝自己會發光耶，這裡沒有一個地方需要生火。"],["player","那妳在這裡就沒有事做了。"],["tie","……對耶。不能打鐵，也不能燒火，仙人每天都在做什麼啊？"]],
        "deep": [["tie","殿頂的圓口是一整塊鑿出來的，邊邊磨得好圓，一點痕跡都沒有！"],["player","妳連屋頂都看得這麼仔細。"],["tie","因為我修過客棧的屋頂啊！我修的那一塊，到現在還在漏水……"]],
      },
      guixu: {
        "1": [["tie","沉在這裡的船，釘子都鏽光了。海水比什麼爐火都狠。"],["player","妳要不要撿幾根釘子回去？"],["tie","不要，一捏就碎了。……我爹說，船釘要多打三鎚。原來是真的。"]],
        "2": [["tie","我的鎚子會不會往上掉啊？"],["player","妳把鎚子抓緊一點，它就不會掉上去。"],["tie","我一直都抓得很緊！"]],
        "3": [["tie","這根骨頭裡面是空的，你敲敲看，聲音好好聽！"],["player","空的還撐得住這麼大的身體？"],["tie","就是空的才撐得住啊！我爹打的長槍也是這樣，中間是空的，反而不容易斷。"]],
        "4": [["tie","白石頭砌的燈塔，縫裡沒有灰漿，是一塊一塊磨到剛好的。"],["player","這麼大的浪也打不壞？"],["tie","打不壞！石頭跟石頭互相咬著，浪越大，咬得越緊！"]],
        "deep": [["tie","連水都不動了。我講話的聲音好像也傳不出去。"],["player","我聽得到妳的聲音，妳想說什麼就說吧。"],["tie","那就好。少掌櫃，你要一直聽得到我講話喔。"]],
      },
      jing: {
        "1": [["tie","鏡子裡有一把我沒打完的劍。……回去以後，我要把它打完。"],["player","要是有很多個妳一起打呢？"],["tie","那一定很快！……可是每一個都會搶那一把鎚子。"]],
        "2": [["tie","那間客棧的後院有沒有我的爐子？我要去看！"],["player","如果那邊真的也有一座爐子，妳打算怎麼辦？"],["tie","我要看看它的火有沒有比我的爐子旺。我猜一定沒有！"]],
        "3": [["tie","這個戲台的木頭都爛了，人還站在上面。……當年沒講的話，現在講還有人聽得到嗎？"],["player","妳想跟誰說？"],["tie","跟我爹啊。我每次都說「我去打鐵了」，從來沒有跟他說過，我很喜歡打鐵。"]],
        "4": [["tie","這面鏡子都裂成這樣了還掛在這裡。裂掉的東西，就要回爐重新打過啊！"],["player","鏡子要怎麼回爐？"],["tie","磨成粉，再燒一次！……要是裡面的人也可以這樣，就好了。"]],
        "deep": [["tie","什麼都是白的！還好我的手上有燙疤，一摸就知道是我！"],["tie","這一條是第一次拿火鉗，這一條是偷吃烤地瓜，這一條……是你叫我的時候嚇到的！"],["player","……對不起。"]],
      },
      yunque: {
        "1": [["tie","這個燈座的銅打得好細！連底下看不到的地方，都有刻花！"],["player","都看不到了，為什麼還要刻？"],["tie","因為做的人自己知道啊！我爹也這樣！"]],
        "2": [["tie","柱子上纏著閃電！聽說被雷打過的鐵會變硬，我一直想試試看！"],["player","妳想拿什麼東西去讓雷打？"],["tie","……我的鎚子。算了，還是不要好了。"]],
        "3": [["tie","這些銅壺沒有一只生鏽，做壺的人手藝真好！"],["tie","你看這個嘴，細得跟頭髮一樣。鑽歪一點點，整只就要重來。……我鑽過，鑽壞了十一只。"]],
        "4": [["tie","樓頂有個木架子，上面的銅鉤是整塊打出來的，沒有接縫！"],["tie","鉤子內側磨得發亮……掛在這裡的東西不重，可是掛了很久。"]],
      },
      jie: {
        "1": [["tie","這個早晨我打的是同一塊鐵，連火星濺的方向都一樣。好怪。"],["player","妳也覺得這個早晨過了不只一次？"],["tie","嗯。可是每一次開爐，我都很高興。"]],
        "2": [["tie","我的碗為什麼一直是滿的？我明明吃了三口！"],["player","我看著妳吃的。"],["tie","你看，又滿了！……我不吃了。吃不完的飯，一點都不香。"]],
        "3": [["tie","沒有名字的書，就像沒有刻銘的劍一樣。"],["tie","窗戶外面那一片不是天空。少掌櫃，你不要靠窗戶太近喔。"]],
        "4": [["tie","後院沒有打鐵的聲音。那個爐子一定是冷的，我不想過去看。"],["player","等我們回到客棧以後，妳想打鐵打多久就打多久。"],["tie","這是你說的喔，到時候你不准嫌我吵！"]],
        "5": [["tie","這麼大的玻璃，是誰吹出來的啊……我爹要是看到，一定會繞著它走三圈。"],["tie","少掌櫃，它還剩多少我不管。我都會跟你一起走到最後！"]],
      },
    },
    xuan: {
      market: {
        "gate": [["xuan","少掌櫃等一下，貧道先去給土地公上炷香。師父說，到了別人的地頭，要先跟這裡的土地打聲招呼。"],["player","那{你}上次去亂葬崗，有先打招呼嗎？"],["xuan","……那次走得太急，忘了。那天晚上貧道一步都不敢走出去。"]],   // v159：村口第一次同行
        "dock": [["xuan","碼頭的水氣重，半夜最容易招水鬼。少掌櫃，站到貧道後面來。"],["player","補網的老伯說，他在這條河上撐了四十年船，一次都沒遇過水鬼。"],["xuan","那、那是因為今天貧道來了，水鬼都不敢出來！"]],   // v159：碼頭第一次同行
        "1": [["xuan","有肉包！還有糖糕！……咳，貧道只是在觀察人間煙火，這也是修行，修行。"],["player","{妳|你}的口水快滴到道袍上了。"],["xuan","那、那是夜裡的露水滴到的！"]],
      },
      river: {
        "1": [["xuan","水邊的陰氣比較重，貧道先畫一張符貼著……嗯，順便看看溪裡有沒有魚。"],["xuan","師父說過出家人不可以殺生。所以貧道只是看看魚而已，真的只是看看！"]],
      },
      quarry: {
        "1": [["xuan","礦坑深處有股濁氣。少掌櫃，貧道的符先借你一張。"],["player","這張符上面畫的是什麼？"],["xuan","是鎮、鎮邪符！貧道只是把它畫得比較有個性而已！"]],
        "2": [["xuan","少掌櫃你聽，上面的木樑一直在叫。貧道身上有平安符、鎮邪符，就是沒有叫木樑不要掉下來的符。"],["player","那我們走快一點。"],["xuan","師父也說過，碰到這種事，唸經不如走快一點。"]],
        "3": [["xuan","這些蘑菇會發藍光……少掌櫃，貧道的臉現在是不是也藍藍的？"],["player","很藍，像鬼一樣。"],["xuan","不、不要在這種地方說那個字！"]],
        "4": [["xuan","水晶能聚靈氣！在這裡打坐一晚，大概抵得上在山上坐三天！"],["player","那{妳|你}留在這裡打坐，我們幾個先往前走？"],["xuan","不、不用了！貧道跟你們一起走，改天再來打坐！"]],
        "5": [["xuan","好燙！貧道的符還沒貼出去，邊角就先捲起來了！"],["player","那這張符還能用嗎？"],["xuan","能用能用，貼出去以前先吹兩口氣就好！"]],
        "deep": [["xuan","這塊黑岩燒得通紅，貧道卻覺得它在看我們。"],["player","石頭又沒有眼睛。"],["xuan","就是沒有眼睛，貧道才怕啊！"]],
      },
      tomb: {
        "1": [["xuan","貧道被困三天三夜的地方就在這裡面……這次要讓它們瞧瞧貧道的厲害！"],["player","可是玄塵，{妳|你}的腿一直在抖耶。"],["xuan","那、那是因為這裡的霧太冷了！"]],
        "2": [["xuan","無量天尊，無量天尊，無量天尊……少掌櫃，你怎麼不跟著唸？"],["player","我在看路。"],["xuan","那、那你看路，貧道連你的份一起唸。你不要走太快！"]],
        "3": [["xuan","鬼火是沒有人祭拜的孤魂，不會害人。貧道回去替它們唸一段經。"]],
        "4": [["xuan","就是這裡……貧道那三天，就是背靠著一塊歪掉的石碑撐過來的。四周一個人也沒有，只聽到烏鴉整夜整夜地叫。"],["xuan","說也奇怪，後來那兩天，它們圍著貧道，卻一直沒有靠過來。"],["player","想不通就先記著，總有一天會知道的。"],["xuan","嗯。師父也是這麼說的。"]],
        "5": [["xuan","石人石馬站了幾百年，替主人守著這條路。貧道走在中間有點不好意思。"]],
        "6": [["xuan","綠色的火是屍氣養出來的！這口棺材裡的怨氣，比外面的都重。"],["player","{妳|你}身上帶的符夠用嗎？"],["xuan","夠用！……貧道是說，大概夠用。"]],
        "deep": [["xuan","師父說這種船專門載亡魂，活人搭不得。"],["xuan","少掌櫃，貧道想唸一段經，送送搭過這艘船的人。你……你站近一點，貧道才不會唸錯。"]],
      },
      fox: {
        "1": [["xuan","師父說狐仙林的妖氣最重……可是聞起來好香，是桂花嗎？"],["player","{妳|你}到底是來捉妖還是來聞香的？"],["xuan","貧道是在辨認妖氣！只不過是用聞的而已！"]],
        "2": [["xuan","是迷陣！貧道用羅盤……咦，針一直在轉圈。那、那就跟著少掌櫃走！"]],
        "3": [["xuan","這麼多狐火，卻沒有一團帶著惡意。這跟師父講的不太一樣。"]],
        "4": [["xuan","原來狐狸也替家人立墳、種花。無量天尊，貧道在這裡就不畫符了。"]],
        "5": [["xuan","祭壇上每一條紅繩都是一個願。掛了這麼多年，守在這裡的那位一定很累。"],["player","{妳|你}倒是替妖怪說起話來了。"],["xuan","師父說過妖也分好壞。貧道到了現在，才聽懂這句話。"]],
        "deep": [["xuan","雪地上沒有腳印，可是貧道感覺有誰剛從這裡走過。"],["player","是妖怪嗎？"],["xuan","……不太像。貧道覺得，比較像有誰一直站在這裡，很久沒有人來找過。"]],
      },
      mech: {
        "1": [["xuan","這些機關沒有魂魄，貧道的符咒對它們不管用……少掌櫃，這裡就要靠你了。"],["player","那{妳|你}至少不要亂踩石板。"],["xuan","貧道哪有……啊，又陷下去一塊。"]],
        "2": [["xuan","少掌櫃，貧道剛才跟最左邊那一尊對看了好久，它都沒有眨眼。"],["player","它是銅做的，當然不會眨眼。"],["xuan","可是貧道自己有眨。貧道眨眼的時候，怎麼知道它有沒有也在眨？"]],
        "3": [["xuan","水車推著整座地宮在轉。這不是法術，卻比貧道的法術厲害多了。"]],
        "4": [["xuan","牆上貼了一張黃紙，貧道還以為是符，結果是採買的單子。鹽兩斤、麵粉五斤。"],["xuan","他那時候還想著要回家煮飯啊。……貧道看了有點難過。"]],
        "deep": [["xuan","所有齒輪都朝著中間那座空台子轉，像道觀裡空著的蒲團。"],["player","{妳|你}想坐到那座台子上去試試看嗎？"],["xuan","不要！貧道一看到它就頭皮發麻。"]],
      },
      sword: {
        "1": [["xuan","好重的劍氣……貧道得唸幾遍清心咒才站得穩。"],["xuan","這些劍的主人都已經不在了，劍卻還替他們站在這條山道上。"]],
        "2": [["xuan","坑底有劍在響。師父說器物用久了會有靈，這裡有好幾萬個靈啊！"],["player","那{妳|你}的桃木劍也有靈嗎？"],["xuan","它、它還年輕，所以還沒有開口說話！"]],
        "3": [["xuan","水底躺著這麼多斷劍，貧道替它們唸一段經吧。"],["player","劍也聽得懂經嗎？"],["xuan","不知道。不過貧道要是唸錯了，它們也不會說出去。"]],
        "4": [["xuan","貧道的符一靠近那柄巨劍，就自己裂了。"],["player","那是什麼意思？"],["xuan","意思是人家不喜歡被貼東西。……貧道跟它道過歉了。"]],
        "deep": [["xuan","少掌櫃，貧道的清心咒，剛才唸到第幾遍了？"],["player","{妳|你}唸到一半，停下來打了一個噴嚏。"],["xuan","那就不算。……從頭開始，從頭開始。"]],
      },
      star: {
        "1": [["xuan","在這裡卜卦特別準！……貧道算到，今晚的宵夜是肉包。"],["player","這一卦是{妳|你}的肚子算的吧。"],["xuan","卦象就是這樣說的！貧道也沒有辦法啊！"]],
        "2": [["xuan","糟了，湖裡也有星星，天上也有星星，貧道這一卦到底該看哪一邊？"],["player","兩邊都看看？"],["xuan","兩邊都看了。一邊說今晚有口福，一邊說會拉肚子。"]],
        "3": [["xuan","腳下是銀、銀河！無量天尊，貧道貼著牆走就好，不用扶！"],["player","那{妳|你}抓著我袖子的手可以放開嗎？"],["xuan","……再借貧道抓一下。"]],
        "4": [["xuan","師父說星宿各有靈獸守著。這麼高的台子，守在這裡的那一位一定不好惹。"]],
        "deep": [["xuan","天河斷了，星光一直往下掉。無量天尊，這裡連一點風都沒有。"],["player","沒有風不好嗎？"],["xuan","沒有風，貧道的符就飄不起來。沒事，貧道用丟的。"]],
      },
      hulao: {
        "1": [["xuan","這麼多亡魂……貧道今晚要誦一整夜的經了。"],["player","這裡的亡魂攢了一千年，{妳|你}只誦一夜恐怕誦不完。"],["xuan","那貧道就分成很多夜慢慢誦！反正貧道有的是時間！"]],
        "2": [["xuan","火裡面有人影，一個接著一個，好像在排隊。"],["player","他們在做什麼？"],["xuan","貧道看不清楚。……有一個對貧道點了點頭，貧道也跟他點了頭。"]],
        "3": [["xuan","貧道胸口悶得很。這裡的怨氣進得來，出不去。"],["xuan","要是牆上能開一扇窗就好了。……貧道是說真的，開一扇窗，他們就散了。"]],
        "4": [["xuan","樓上有人在月下舞戟……那不是普通的亡魂，執念深得嚇人。"],["player","那{妳|你}帶來的安魂符呢？不拿出來用嗎？"],["xuan","那、那也要貧道貼得到他身上才行啊！"]],
        "deep": [["xuan","少掌櫃，這些兵還守著帳子，貧道想替他們上一炷香。"],["xuan","香只剩三枝了。……一枝給將軍，兩枝給外面的人，這樣分可以嗎？"]],
      },
      xia: {
        "1": [["xuan","傳說中的仙島……師父，弟子比您先上來了！"],["player","{妳|你}師父沒有來過嗎？"],["xuan","他老人家每次說到這裡就停下來，說下次再講。貧道現在知道了，他是編不下去。"]],
        "2": [["xuan","蟠、蟠桃！咳，貧道是說，這是天地靈氣結成的果子，值得參悟。"],["player","{妳|你}打算用嘴巴來參悟這顆蟠桃嗎？"],["xuan","參、參悟的方法本來就有很多種，用吃的也算一種！"]],
        "3": [["xuan","原來成仙的路這麼濕。貧道的道袍都可以擰出水來了。"],["player","{妳|你}的符呢？"],["xuan","……糊成一團了。貧道看看，這一團是平安符，還是催財符？"]],
        "4": [["xuan","瑤池！書上寫的是真的！貧道要把這個寫信告訴師父！"],["player","{妳|你}先不要靠近，水底下有影子。"],["xuan","……那、那信晚一點再寫。"]],
        "deep": [["xuan","這麼大的殿裡卻一個人都沒有，連一絲香火氣都聞不到。仙人們都去哪裡了？"],["player","也許他們只是出門了。"],["xuan","那也該留一張字條嘛。貧道的師父去鎮上買豆腐，都會在門上貼一張。"]],
      },
      guixu: {
        "1": [["xuan","這麼多船、這麼多人都沉在這裡。貧道帶的往生符不夠用了。"],["xuan","船艙裡那盞燈還亮著……是因為船上還有人不知道自己已經走了。"]],
        "2": [["xuan","師父沒教過這個，宮殿在頭頂上，貧道該往哪邊拜？"],["player","{妳|你}先顧好自己，別被沖上去。"]],
        "3": [["xuan","無量天尊，牠都死了這麼久，還讓路給我們走。"],["player","{妳|你}要不要唸一段經給牠？"],["xuan","要。……貧道只會唸給人的，牠應該不會介意吧？"]],
        "4": [["xuan","底下有東西在翻身。貧道的羅盤針整根彎掉了。"],["player","等回到客棧，我賠{妳|你}一個新的羅盤。"],["xuan","那、那貧道要開過光的羅盤！"]],
        "deep": [["xuan","這麼深的地方，連陰氣都靜下來了。"],["player","那不是很好嗎？"],["xuan","不好。貧道這張符，到底是該貼在前面，還是貼在自己身上？"]],
      },
      jing: {
        "1": [["xuan","有一個貧道，還穿著山上的舊道袍。"],["xuan","那是貧道偷溜下山前一晚的樣子。貧道那時候不敢跟師父說要下山。"]],
        "2": [["xuan","貧道在這裡畫符，是不是也要倒著畫？"],["player","{妳|你}正著畫的符都已經是歪的了。"],["xuan","那是貧道的筆不好！"]],
        "3": [["xuan","這個比怨氣還難化解。貧道的符，沒有一張是用來叫人「開口」的。"]],
        "4": [["xuan","貧道唸了一段經，裡面的人一句都聽不進去。"],["xuan","師父說執念只能靠自己放下。可是師父沒有告訴貧道，到底要怎麼放下。"]],
        "deep": [["xuan","一片白，貧道連自己的道號都差點想不起來。"],["player","玄塵。"],["xuan","對！玄塵！少掌櫃，你隔一會兒就叫貧道一聲！"]],
      },
      yunque: {
        "1": [["xuan","師父說，修道的人最後都想來這裡。貧道還沒修成，倒是先走上來了。"],["player","要不要寫信跟{妳|你}師父說？"],["xuan","不行。他老人家一輩子就想上來看一眼，貧道要當面說給他聽。……還要說得辛苦一點。"]],
        "2": [["xuan","雷！無量天尊！師父說做了虧心事才怕打雷，貧道只是偷吃過供果！"],["player","柱子上纏著閃電，那{妳|你}就離柱子遠一點吧。"]],
        "3": [["xuan","貧道聽了半天，還是算不出現在是什麼時辰。"],["player","{妳|你}不是會看天色嗎？"],["xuan","這裡的天，從剛才到現在都沒有動過。……貧道覺得，是我們的肚子比較準。"]],
        "4": [["xuan","貧道還以為上面住著神仙。結果沒有神像，也沒有香爐。"],["player","{妳|你}失望了嗎？"],["xuan","有一點。……不過這樣也好，貧道準備了一路的見面詞，忘了一半。"]],
      },
      jie: {
        "1": [["xuan","這一卦貧道以前算過，卦象跟現在一模一樣。……連著好幾次都一樣，那就不是巧合了。"],["player","{妳|你}的卦難得這麼準。"],["xuan","貧道寧願這一卦是不準的。"]],
        "2": [["xuan","咳，貧道面前這籠肉包，也一直是滿的。"],["xuan","明明是吃不完的肉包，貧道居然一點都不想吃。"]],
        "3": [["xuan","這麼多書，書脊上卻沒有一個字。貧道抄經，至少會寫上經名。"],["player","{妳|你}要不要幫它們寫上去？"],["xuan","貧道的字……還是不要好了。別人會以為是符。"]],
        "4": [["xuan","這裡沒有鬼氣，也沒有人氣。貧道連一張符都不知道要貼在哪裡。"],["player","既然這裡沒有人，那桌子是誰擦的？"],["xuan","貧道不知道。貧道只知道這裡不是我們的客棧。"]],
        "5": [["xuan","少掌櫃，貧道剛才想替大家算一卦，銅錢丟出去，三枚全都立著不倒。"],["xuan","算不出來就不算了。不管怎樣，貧道都站在少掌櫃這邊！"]],
      },
    },
    jinling: {
      market: {
        "gate": [["jinling","這條驛道一直走下去，就是縣城。金鼎樓的招牌，進了城門就看得到。"],["player","想家了？"],["jinling","誰想家了！我只是在想，我不在，樓裡那群廚子現在一定在偷懶。……{P}，走了啦。"]],   // v159：村口第一次同行
        "dock": [["jinling","這一簍河蝦的殼還是透明的，拿來做蝦餃剛好。"],["player","那我去跟船家殺個價。"],["jinling","{P}，不准殺價。新鮮成這樣還殺價，船家下次就不把好貨留給我們了。"]],   // v159：碼頭第一次同行
        "1": [["jinling","哼，夜市的攤子能有多好吃……不過這家的煎餃，火候倒是還算可以。"],["player","能讓妳說一句還算可以，這家老闆都可以去放鞭炮慶祝了。"],["jinling","{P}，不准你去告訴他，不然他會驕傲的。"]],
      },
      river: {
        "1": [["jinling","這裡的河蝦比縣城賣的還要新鮮。……我、我才沒有很想下去撈。"],["player","撈蝦的網子我帶來了，就在這裡。"],["jinling","……把網子拿來。{P}，我只是順手撈幾隻而已。"]],
      },
      quarry: {
        "1": [["jinling","髒死了，我的鞋子上全是泥。……喂，{P}，你走慢一點等我啦。"],["jinling","這些石頭有什麼好撿的，撿回去又不能下鍋。"]],
        "2": [["jinling","木樑都爛了還撐著，掉下來怎麼辦。……{P}，你走我旁邊，不准走遠。"]],
        "3": [["jinling","哼，這些蘑菇還會發光。顏色這麼豔的蘑菇是不能吃的，連這個都不懂的話，就別進灶房了。"],["player","我又沒有說要吃。"],["jinling","{P}，你剛才明明多看了兩眼。"]],
        "4": [["jinling","這些水晶的紫色，就像糖熬到剛剛好的時候的顏色。{P}，不准笑，我只是在講火候。"]],
        "5": [["jinling","熱死了！這種火只會把東西燒焦，一點分寸都沒有。"],["jinling","……{P}，你的汗一直滴，拿去擦。我、我只是剛好多帶了一條手巾。"]],
        "deep": [["jinling","這裡只聽得到火在燒的聲音。灶房裡如果只剩下火聲，通常就是要出事了。"],["jinling","{P}，把你的袖子捲起來。等一下燒到了，我可不幫你縫。"]],
      },
      tomb: {
        "1": [["jinling","我、我才不怕！我只是覺得金鼎樓的大小姐，沒必要來這種地方而已！"],["player","那妳怎麼一直踩到我的鞋跟？"],["jinling","{P}，那是你走太慢了！我才沒有跟得很緊！"]],
        "2": [["jinling","……喂，{P}，你說句話，隨便什麼都好。"],["player","那我問妳，明天早上妳想吃什麼？"],["jinling","……哼，這種時候你居然還問吃的。我要吃蝦餃。"]],
        "3": [["jinling","{P}，你看那些鬼火，顏色跟火沒調好的灶一樣，我看了就不舒服。"]],
        "4": [["jinling","……我們家的祖墳，每年清明都要擺十二道菜。"],["player","這裡連一碗飯都沒有。"],["jinling","我知道啊。……{P}，我們小聲一點走過去。"]],
        "5": [["jinling","哼，人都死了，還要修這麼長的墓道來擺架子。"],["player","金鼎樓的大門不也修得很氣派嗎？"],["jinling","那、那是給活人走的！{P}，你不要拿我們家跟這裡比！"]],
        "6": [["jinling","陪葬的箱子堆了這麼多，裡面卻連一口鍋都沒有。這位將軍生前一定吃得很隨便。"],["player","妳看一個人好不好，難道只看他吃什麼嗎？"],["jinling","不然呢？{P}，你記好，吃得隨便的人，脾氣都不好。"]],
        "deep": [["jinling","……在等人回來的時候，大家都是這樣點一盞燈的。"],["jinling","{P}，我不喜歡這個地方，你不准問我為什麼。"]],
      },
      fox: {
        "1": [["jinling","這裡的月桂花好得不像話……我要把它們全部摘下來帶回去。"],["player","全部？妳打算做多少桂花糕？"],["jinling","哼，{P}，做完如果有多出來的，我才會分給你。"]],
        "2": [["jinling","煩死了，霧水都沾到頭髮上了。……喂，{P}，把手伸出來。我是怕你迷路才牽的，笨蛋。"]],
        "3": [["jinling","{P}，你看，溪水像撒了一層糖霜。……我是說看起來像，不是想嚐。"]],
        "4": [["jinling","{P}，彼岸花有毒，不能入菜。……不過開在這裡的話，就讓它開吧。"]],
        "5": [["jinling","這裡掛了這麼多紅繩，都是來許願的人綁的。哼，願望要靠自己動手去做才會實現。"],["player","那妳許過願嗎？"],["jinling","……我小時候許過一個。{P}，不准問我許了什麼。"]],
        "deep": [["jinling","我、我才沒有覺得冷。"],["player","我的披風給妳披著吧。"],["jinling","……{P}，是你自己要給的，我可沒有開口。"]],
      },
      mech: {
        "1": [["jinling","{P}，牆裡那些轉個不停的銅盤子，看起來倒像灶上的鐵鍋，可是這些機關陷阱也太煩人了。"],["jinling","地板還會陷下去，煩死了。在這種地方，有誰能把盤子端得穩啊。"]],
        "2": [["jinling","{P}，你看那些銅人站成兩排，像金鼎樓開席前的伙計。……不過沒有客人上門，站得再整齊也沒有用。"]],
        "3": [["jinling","這水車轉得倒是很穩。要是用這個力道來磨豆漿，一個早上就能磨出十桶。"],["player","妳該不會是想搬一台回客棧吧？"],["jinling","我只是說說而已。……{P}，你覺得我們搬得動嗎？"]],
        "4": [["jinling","哼，圖紙丟得滿地都是，東西做到一半就走開，這在灶房裡是要挨罵的。"],["jinling","……不過他的工具全都照大小排得整整齊齊。{P}，這個人做事是認真的。"]],
        "deep": [["jinling","{P}，你的頭髮被風吹得亂七八糟的。……別動，我幫你撥一下。"],["player","謝謝。"],["jinling","不、不要謝！我只是看了礙眼！"]],
      },
      sword: {
        "1": [["jinling","就是一堆生鏽的劍而已，有什麼好看的……不過，這裡的風倒是很乾淨。"],["jinling","{P}，這裡的雪也乾淨，化了拿來泡茶應該不錯。"]],
        "2": [["jinling","整個坑裡都是別人不要的劍。哼，用了一輩子的東西，居然說丟就丟。"],["player","也許他們是捨不得丟掉，才把劍埋在這裡的。"],["jinling","……{P}，你這樣說還差不多。"]],
        "3": [["jinling","{P}，菜刀也是，收起來之前一定要洗。客棧那一把昨天就沒有擦乾，是誰用的？"],["player","……是我。"],["jinling","哼，我就知道。回去罰你把每一把都擦一遍。"]],
        "4": [["jinling","風這麼大，那把劍動都不動。……喂，{P}，別站太靠崖邊，聽到沒有。"]],
        "deep": [["jinling","這裡怎麼連一塊能踩的平地都沒有。"],["jinling","{P}，你走我後面。我是說……我裙子長，你幫我看著，別讓劍尖勾到。"]],
      },
      star: {
        "1": [["jinling","……這裡的星星好美。你不准說我看呆了。"],["player","我什麼都沒說。"],["jinling","{P}，你臉上明明就寫著了！"]],
        "2": [["jinling","{P}，要是有一道甜湯能做成這樣就好了。黑芝麻湯，上面撒糯米小圓子。"],["player","妳做的話，我第一個喝。"],["jinling","誰、誰說要做給你喝了！……先說好，不准剩。"]],
        "3": [["jinling","腳、腳下什麼都沒有！誰把路修成這樣的！{P}，你走外面那一側！"]],
        "4": [["jinling","銀河就在我們頭頂上流過去。……金鼎樓的頂樓號稱看得最遠，但根本比不上這裡。"],["player","那我們下次帶宵夜上來，邊吃邊看好不好？"],["jinling","哼。……{P}，那你負責帶路，宵夜由我來做。"]],
        "deep": [["jinling","{P}，你看，石頭都被燒黑了，上面還全是爪痕。這東西噴火不管火候，下手也沒有輕重。"]],
      },
      hulao: {
        "1": [["jinling","風好大，頭髮全亂了。……{P}，你、你讓我站在你後面擋一下風。"],["player","好，妳站過來。"],["jinling","……站近一點，風會從旁邊鑽進來。"]],
        "2": [["jinling","生了火卻沒有人顧，是最浪費的事了。"],["player","妳要去幫他們顧一下嗎？"],["jinling","……誰、誰要顧啊！我只是把旁邊的灰撥開而已，不然會悶住！"]],
        "3": [["player","這裡好像一口鍋。"],["jinling","你、你才是鍋裡的菜！不要亂比喻！"],["jinling","……{P}，我們快點走。"]],
        "4": [["jinling","{P}，樓上那個人是要舞給誰看呢。……做菜也一樣，做得再好，沒有人吃也沒有意思。"]],
        "deep": [["jinling","……{P}，下次來，叫阿蓮多蒸兩籠饅頭。我不是可憐他們，我是看不慣。"]],
      },
      xia: {
        "1": [["jinling","這、這是傳說中的龍鬚仙蝦！金鼎樓三代人都沒見過！快，快抓！"],["player","金鈴，妳的鞋子都泡濕了。"],["jinling","鞋子不重要！{P}，左邊！牠往左邊跑了！"]],
        "2": [["jinling","這些蟠桃有拳頭那麼大，皮還薄得透光。……{P}，這種桃子不用加糖，加了反而是糟蹋。"]],
        "3": [["jinling","這瀑布的水氣居然是甜的。……喂，你幫我裝一壺回去，我要試試看拿來蒸東西。"],["player","壺在妳自己的包袱裡。"],["jinling","{P}，我叫你裝你就裝。"]],
        "4": [["jinling","這裡的仙芝還會發光。哼，不知道拿去燉成湯以後，還會不會亮。"],["jinling","……{P}，你別把手伸進池子裡。被咬了，我可不幫你包紮。……會幫你包啦，可是你不要伸！"]],
        "deep": [["jinling","{P}，這麼大的殿沒有人，連灶房都找不到。神仙難道都不吃飯？"]],
      },
      guixu: {
        "1": [["jinling","哼，也就是個大洞而已……不過這裡的貝倒是不錯，我要帶一些回去。"],["jinling","{P}，那艘沉船的船艙裡還亮著燈。……難道是有誰的晚飯才吃到一半嗎？"]],
        "2": [["jinling","這裡的水往上流，宮殿還倒掛在頭頂上。要是在這種地方煮湯，湯會往哪一邊灑呢？"],["player","妳真的每件事都能想到煮東西。"],["jinling","不然你以為我是誰，{P}。"]],
        "3": [["jinling","{P}，你看骨頭縫，一點肉都沒剩。……吃得比我們店裡的客人還乾淨。"],["player","妳是在誇獎吃牠的那些魚嗎？"],["jinling","吃乾淨是對的啊！剩一半的人才要罵！"]],
        "4": [["jinling","這裡的風都是鹹的，頭髮黏在臉上，煩死了。"],["player","要不要我幫妳撥開？"],["jinling","……你、你撥啊。又沒有說不可以。"]],
        "deep": [["jinling","……喂，{P}，你還在吧？"],["player","我在，就在妳旁邊。"],["jinling","哼。你在就好，不准從我旁邊走開。"]],
      },
      jing: {
        "1": [["jinling","鏡子裡的我還在金鼎樓，一個人試菜，沒有人敢說真話。……不准看！"],["player","現在有人敢跟妳說真話了。妳昨天煮的湯太鹹了。"],["jinling","{P}！……哼，我知道，是我手滑多放了鹽。"]],
        "2": [["jinling","灶房裡的那個我在做什麼菜？不行，{P}，我要過去看看她的火候。"],["player","要是她做得比妳好呢？"],["jinling","不可能！……如、如果真的比較好，我就偷學回來。"]],
        "3": [["jinling","……{P}，你站在這裡不要動，聽我說一句。"],["player","好，妳說。"],["jinling","昨天那道菜，你說好吃的時候，我、我其實很高興。……說完了！走！"]],
        "4": [["jinling","哼，菜一旦出了鍋，就不能重新再做一次了。……我說那面鏡子，不是說你。"],["player","妳也這樣想過嗎？"],["jinling","只有一次！{P}，不准問我是哪一次。"]],
        "deep": [["jinling","這裡白得像一只空盤子。……哼，空盤子有什麼好怕的，我從小就是把空盤子裝滿的人。"],["player","那妳要裝什麼？"],["jinling","你、你想吃什麼？……我只是問問！"]],
      },
      yunque: {
        "1": [["jinling","{P}，這麼高的地方，蒸東西是蒸不熟的。……我當然知道，這是書上寫的。"],["player","妳已經說第三次「書上寫的」了。"],["jinling","……因為我蒸過了，沒有熟。不准跟別人說。"]],
        "2": [["jinling","桌上有一盤沒下完的棋，旁邊還擺著點心盤子。……盤子是空的。"],["player","桌上有棋，妳怎麼先看的是盤子？"],["jinling","廚子當然先看盤子！{P}，不准笑！"]],
        "3": [["jinling","{P}，你聽，像不像灶房裡沒關好的水缸？我聽了好想去把它蓋起來。"]],
        "4": [["jinling","……連個灶都沒有，住這裡的人吃什麼？"],["player","也許他們都不用吃飯。"],["jinling","不用吃飯？……{P}，我忽然覺得他們很可憐。"]],
      },
      jie: {
        "1": [["jinling","這道菜我今天早上做過。……不對，{P}，我是不是每天早上都做這一道？"],["player","那妳天天做同一道菜，做膩了嗎？"],["jinling","……沒有做膩。哼，因為每次都有人把它吃光。"]],
        "2": [["jinling","{P}，菜不會涼，盤子不會空，這樣根本不算吃飯。……我寧可他們嫌我煮得難吃。"]],
        "3": [["jinling","這裡的書，書脊上都沒有寫字。……{P}，要是哪一本裡面有我寫的菜譜，我一定要拿回來。"]],
        "4": [["jinling","你看，鍋子都收得整整齊齊，刀也是，一把都沒有少。……可是一點油味都沒有。我不准我自己的灶變成這樣。"],["player","那我們一回到客棧就生火。"],["jinling","嗯。……{P}，到時候你要在旁邊幫我顧著火。"]],
        "5": [["jinling","{P}，你餓不餓？……我是說，剩下的這點時間，夠我再做一頓飯。"],["jinling","到時候你要坐下來，好好把它吃完，聽到沒有。"]],
      },
    },
    shenyan: {
      market: {
        "gate": [["shenyan","茶棚那兩個背包袱的旅人，鞋上的泥都乾了。"],["shenyan","他們在這裡坐很久了，應該是在等天亮趕路，不是在躲人。"],["player","{你}出來散步，也要先把人家看一遍？"],["shenyan","……習慣了。看完了，我才放心坐下。"]],   // v159：村口第一次同行
        "dock": [["shenyan","棧道這兩塊木板鬆了，踩上去會翹起來。天黑看不清楚，很容易絆倒。"],["player","{你}連木板都要管？"],["shenyan","出了事，就歸我管了。不如現在先管。我明天去跟里正說一聲。"]],   // v159：碼頭第一次同行
        "1": [["shenyan","夜市裡的扒手最多。少掌櫃，你把錢袋收好。"],["player","{妳|你}是來逛夜市的，還是來巡邏的？"],["shenyan","……我是來逛的，也順便巡邏。"]],
      },
      river: {
        "1": [["shenyan","……十七年前，我也是在這條河邊，等弟弟回家。"],["shenyan","那天我等到月亮都偏西了。"]],
      },
      quarry: {
        "1": [["shenyan","石場上有新的腳印。有人比我們先來過。"],["shenyan","石料也少了幾塊。這件事我回去會記上一筆。"]],
        "2": [["shenyan","鎬頭丟在地上，火把也是燒到一半就扔掉的。"],["shenyan","他們走得這麼急，看起來不像是正常收工。"],["player","{妳|你}不要嚇我。"]],
        "3": [["shenyan","這條河的水沒有聲音。如果有人掉下去，上面的人是聽不到的。"],["shenyan","少掌櫃，你走靠牆的這一邊。"]],
        "4": [["shenyan","這裡的水晶會發光，不用拿火把也好，這樣我兩隻手都能空出來。"],["player","這麼漂亮的水晶，{妳|你}只想到這個？"],["shenyan","嗯，我只想到這個。"]],
        "5": [["shenyan","這裡很熱。"],["shenyan","鎮上的老礦工說過，底下的石頭會自己站起來。我當時沒有寫進卷宗。"]],
        "deep": [["shenyan","少掌櫃，往我這邊站。你腳邊那塊石頭是鬆的。"],["player","{你}怎麼看出來的？"],["shenyan","別的石頭縫都是黑的，只有那一塊的縫是紅的。"]],
      },
      tomb: {
        "1": [["shenyan","這裡……就是我查了七年的地方。這一次，我一定要查到底。"],["shenyan","牌坊上剩下的那幾個字，我閉著眼睛都描得出來。"]],
        "2": [["shenyan","當年搜山的人只搜到這片林子外面，就說天黑了。"],["shenyan","天是黑了。可是他們每個人手上，都有一支火把。"],["shenyan","……走吧，我們往裡面走。"]],
        "3": [["shenyan","鬼火不會留腳印。我找的是會留腳印的東西。"],["player","那我幫{妳|你}看地上。"],["shenyan","……多謝。"]],
        "4": [["shenyan","這裡的土丘，我一座一座數過。"],["shenyan","今天土丘的數目沒有多出來。……我每次來都會先數這個。"]],
        "5": [["shenyan","石人石馬全部面朝裡面。"],["shenyan","看來這些守墓的石像要防的，並不是從外面進來的人。"],["player","那它們是要防什麼？"],["shenyan","……我們進去就知道了。"]],
        "6": [["shenyan","陪葬的箱子不要碰。拿了裡面的東西，就算是贓物了。"],["player","可是墓主人又沒有開口說不行。"],["shenyan","……棺蓋剛才動了一下。他可能正要開口了。"]],
        "deep": [["shenyan","岸邊的泥地上有很多腳印，全都是往船上走的。"],["player","有沒有走回來的？"],["shenyan","……一個都沒有。你站到我後面來。"]],
      },
      fox: {
        "1": [["shenyan","這片林子不歸縣衙管。……這樣也好，我可以少寫一份公文。"],["player","那{你}今天算是休假嗎？"],["shenyan","……算是吧。今天我只是陪你出來走走。"]],
        "2": [["shenyan","每一根竹子都長得一樣，所以我在竹子上刻一個記號。"],["player","{妳|你}刻的那個記號，前面那一根也有。"],["shenyan","……那一個不是我刻的。"]],
        "3": [["shenyan","這些狐火摸起來不燙手。"],["shenyan","……我只是確認一下，不是在玩。"]],
        "4": [["shenyan","石像擦得很乾淨，花也有人照顧。"],["shenyan","腳步放輕一點吧，這裡是人家的祖墳。"]],
        "5": [["shenyan","紅繩上寫的都是願望。我不看，那是別人的私事。"],["player","{妳|你}剛才停了一下。"],["shenyan","……有一條上面寫著「把人找回來」。字很舊了。"]],
        "deep": [["shenyan","這裡有一塊雪壓得特別實，是很重的東西站過的。"],["player","多重？"],["shenyan","……大概跟一棵樹差不多。"]],
      },
      mech: {
        "1": [["shenyan","機關陷阱比盜賊還難防。少掌櫃，你走我踩過的地方。"],["player","{妳|你}怎麼知道哪一塊可以踩？"],["shenyan","我也不知道，所以由我先踩。"]],
        "2": [["shenyan","兩排銅人，左邊十二個，右邊十一個。"],["shenyan","少掉的那一個去了哪裡，我想先弄清楚。"]],
        "3": [["shenyan","這些水是從礦坑那條暗河引過來的。"],["shenyan","三百年前動這麼大的工程，沒有跟任何人報備過。"]],
        "4": [["shenyan","爐火還燒著。三百年沒有人添柴，這說不通。"],["player","也許這裡的東西會自己做事。"],["shenyan","……那我們就更要小心了。"]],
        "deep": [["shenyan","齒輪全部朝著同一個地方，就表示這裡有東西在看著整座地宮。"],["player","它現在也在看我們嗎？"],["shenyan","應該是。你別離開我三步以外。"]],
      },
      sword: {
        "1": [["shenyan","這麼多沒有主人的劍。如果是在縣城，得一柄一柄登記入庫。"],["player","這麼多劍，那{妳|你}要登記到明年了。"],["shenyan","嗯。所以今天先不登記。"]],
        "2": [["shenyan","坑底有劍在響。"],["shenyan","沒有人碰它，它卻自己在響。這件事我不知道要怎麼寫進卷宗。"]],
        "3": [["shenyan","池邊有一塊石頭特別平，都是來洗劍的人蹲在這裡磨出來的。"],["shenyan","每個人都蹲了很久。……捨不得的人，動作都慢。"]],
        "4": [["shenyan","崖邊沒有欄杆，也沒有繩子。"],["player","在這種地方立欄杆，會很奇怪吧。"],["shenyan","一年摔下去一個人就不奇怪了。……你站進來。"]],
        "deep": [["shenyan","這裡的劍尖全部朝著上面。"],["shenyan","像是在防從上面下來的人。……也就是我們。"]],
      },
      star: {
        "1": [["shenyan","……我今晚不辦案，就看一會兒星星吧。"],["player","難得{妳|你}肯休息。"],["shenyan","嗯。不過我只休息到這段台階走完為止。"]],
        "2": [["shenyan","這種地方，一個人來會待很久。"],["player","{妳|你}一個人來過嗎？"],["shenyan","沒有。我是說，今天有你在，我們待一會兒就走。"]],
        "3": [["shenyan","這條棧道的腳下是空的。"],["shenyan","少掌櫃，把手給我。……我這是為了安全。"],["player","我又沒有說什麼。"]],
        "4": [["shenyan","這麼高的地方，鎮上的燈一盞都看不到了。"],["shenyan","台上有很重的呼吸聲，那不是風的聲音。"]],
        "deep": [["shenyan","這裡只有來的腳印，沒有回去的。"],["player","腳印是誰的？"],["shenyan","四隻腳，很大。……牠沒有走。牠還在這裡。"]],
      },
      hulao: {
        "1": [["shenyan","古戰場的規矩跟查案一樣，不屬於你的東西就別碰。"],["shenyan","地上的旗子也一樣不要碰，因為它們還有主人。"]],
        "2": [["shenyan","守烽火台的人，大概還沒有接到撤防的命令。"]],
        "3": [["shenyan","這裡四面都是牆，只有一個出口。"],["shenyan","弩還架在牆頭上。少掌櫃，不要站在正中間。"],["player","{妳|你}這樣說，我更不敢動了。"]],
        "4": [["shenyan","樓上有人在舞戟。"],["shenyan","……這算是半夜擾民。可是這裡沒有住人，所以我管不了他。"],["player","原來{妳|你}也有管不了的事。"]],
        "deep": [["shenyan","帥案上是空的。沒有命令，也沒有飯吃，他們卻還守在這裡。"],["shenyan","……這種人，我不想抓，也不想趕。"]],
      },
      xia: {
        "1": [["shenyan","仙島沒有王法……那就由我來守規矩。"],["player","這裡連一個人都沒有，{妳|你}要守給誰看？"],["shenyan","守給我自己看。"]],
        "2": [["shenyan","這些蟠桃先不要摘，因為我們不知道是誰種的。"],["player","要是這些桃樹沒有主人呢？"],["shenyan","……那就先記在我的帳上。以後如果有人來問，就由我來賠。"]],
        "3": [["shenyan","石階很濕，容易滑。我走外側，你走裡面。"],["shenyan","……霞光照在水上很好看。這一句不用記。"]],
        "4": [["shenyan","亭子裡沒有茶具，地上也沒有腳印。很久沒有客人來過了。"]],
        "deep": [["shenyan","殿裡沒有人。地上有一塊地方比較乾淨，像以前放過琴。"],["player","{妳|你}怎麼看得出來？"],["shenyan","四個腳印，是琴架的。……坐的人很輕，坐了很久，沒有換過位置。"]],
      },
      guixu: {
        "1": [["shenyan","這種地方最適合藏東西，丟下去就沒有人找得到。我得把這裡記上一筆。"],["shenyan","那邊的船艙還亮著燈。等一下我去敲門。"]],
        "2": [["shenyan","……要在這裡畫現場圖，我分不出哪一邊是上面。"]],
        "3": [["shenyan","光是一根肋骨，就比城門還要高。"],["shenyan","這麼大的東西死在這裡，卻沒有人報過案。"],["player","誰會替鯨魚報案？"],["shenyan","……你說的也是。"]],
        "4": [["shenyan","底下有東西在翻身。牠的動作很慢，看起來一點也不急。……不急的，通常最難對付。"]],
        "deep": [["shenyan","這種地方要是藏了人，一百年也查不到。……跟緊我，不要離開我的燈。"]],
      },
      jing: {
        "1": [["shenyan","鏡子裡是我沒破的那件案子。……我每天都在想它，不差這一面鏡子。"],["shenyan","少掌櫃，你不用陪我看。往前走吧。"]],
        "2": [["shenyan","街道是反的，門牌也是反的。"],["shenyan","客棧門口的燈倒是一樣亮。……這個我認得出來。"]],
        "3": [["shenyan","台上的人，說的是當年沒有說出口的話。"],["shenyan","……我不聽，因為偷聽來的話不能算證詞。"],["player","那{妳|你}為什麼走得這麼慢？"]],
        "4": [["shenyan","這裡到處都是「如果那時候」這句話。"],["shenyan","這句話我自己說了十七年，這個地方說得還沒有我熟。"]],
        "deep": [["shenyan","……少掌櫃，你說一下我長什麼樣子。"],["player","眉頭皺著，話很少，腰牌擦得很亮。"],["shenyan","嗯。那我就還是原來的我。"]],
      },
      yunque: {
        "1": [["shenyan","台階上每一級都有一盞燈，卻沒有一個點燈的人。我不知道該找誰問話。"],["shenyan","我們先往上走吧，上面總該有一個管事的人。"]],
        "2": [["shenyan","棋下到一半，兩張椅子都往後拉開了。"],["shenyan","兩個人是一起站起來走的，沒有打鬥的痕跡。"],["player","……{妳|你}不要連一盤棋都當成案子來辦。"]],
        "3": [["shenyan","大部分的壺都乾了，只有這幾只還在滴。"],["shenyan","有人每天晚上來添水，而且只添這幾只。我想不出理由。"]],
        "4": [["shenyan","樓是空的，地上卻沒有灰塵。"],["shenyan","……有人天天上來，可是不住在這裡。"]],
      },
      jie: {
        "1": [["shenyan","這個早晨每一樣東西都擺在原位，像有人照著樣子重新擺過。我不喜歡。"],["player","{妳|你}發現什麼了？"],["shenyan","每一扇門後面，你都把門口那塊抹布掛反了。……十幾次，沒有一次掛對。"]],
        "2": [["shenyan","這些客人我都認得，每一位我都問過話。"],["shenyan","……可是我在客棧只待了一年，問不了這麼多人。"]],
        "3": [["shenyan","這些書像還沒有寫完的卷宗，連封面都還沒有填。"],["shenyan","我不喜歡沒有結的案子。不過我也不想讓別人替我結。"]],
        "4": [["shenyan","桌子有人擦過。"],["player","會是誰擦的？"],["shenyan","……這個人的擦法跟你一樣，都是先擦桌角。"]],
        "5": [["shenyan","我查過的案子，每一樁都有個了結。這一樁拖得最久。"],["shenyan","少掌櫃，你有什麼事還沒辦，現在告訴我，都算在我的帳上。"]],
      },
    },
    ruyan: {
      market: {
        "gate": [["ruyan","少掌櫃，告示牌上貼了一張尋貓的告示，寫得好可憐：「小花，三花貓，右耳缺一角，愛吃魚頭。」"],["player","妳要幫忙找嗎？"],["ruyan","要啊。等找到了，這就是一段好書，叫《三花貓夜走桃溪村》。當然，要先把貓找到再說。"]],   // v159：村口第一次同行
        "dock": [["ruyan","那位補網的老伯在河上撐了四十年船。少掌櫃，我想去跟他換故事。"],["player","換？"],["ruyan","我說一段給他聽，他說一段給我聽，誰都不吃虧。四十年的河上故事，我今晚能換到三個就好了。"]],   // v159：碼頭第一次同行
        "1": [["ruyan","夜市是說書人的寶庫，每個攤子後面都藏著一個故事！"],["ruyan","少掌櫃，你請我吃一串糖葫蘆，我就說一個給你聽。"],["player","明明是妳自己想吃糖葫蘆吧。"]],
      },
      river: {
        "1": [["ruyan","月亮底下的溪邊，最適合說才子佳人的段子了……少掌櫃，你臉紅什麼？"],["player","我沒有臉紅，那是月光照的。"],["ruyan","嘻，可是月光是白的，照不出紅色來喔。"]],
      },
      quarry: {
        "1": [["ruyan","礦工的鬼故事，我一共收集了十七個！少掌櫃，你想聽哪一個？"],["player","那我要聽最不可怕的那一個。"],["ruyan","那就是第十七個了，因為前面十六個，連我自己也不敢在這裡說。"]],
        "2": [["ruyan","礦車還停在鐵軌上呢。第三個故事，就是從一輛自己會動的礦車說起的。"],["ruyan","……少掌櫃，那輛礦車剛才是不是動了一下？"]],
        "3": [["ruyan","會發藍光的蘑菇！我要是把這個寫進書裡，聽的人一定會說我瞎編。"],["player","妳本來就常常瞎編。"],["ruyan","我那不叫瞎編，叫潤色！"]],
        "4": [["ruyan","哇，亮得我不用把本子湊到火把旁邊了。"],["ruyan","少掌櫃你站著別動。水晶的光照在你臉上，這一幕我要記下來。"]],
        "5": [["ruyan","好熱，我的墨都要乾了。"],["ruyan","老礦工說過，深淵底下的石頭有脾氣，所以這一回我得站遠一點再說。"]],
        "deep": [["ruyan","這裡只剩下火燒的聲音……像這種安靜的場面，說書的時候最難說了。"],["ruyan","我要是跟著停下來不出聲，台下的人一定會以為我忘詞了。"]],
      },
      tomb: {
        "1": [["ruyan","鎮北將軍的傳說，我說了上百場……今天終於見到真的墓了！"],["ruyan","牌坊上的字都看不清楚了。不過沒關係，我書裡寫的比它還清楚。"]],
        "2": [["ruyan","少掌櫃，說書說到這種林子，下一句一定是「忽然」。"],["player","拜託妳不要在這裡說那兩個字。"],["ruyan","噗，好啦，那兩個字我留到明晚說書的時候再說。"]],
        "3": [["ruyan","鬼火跟我書裡說的不一樣。它們沒有追人，只是在那裡晃。"],["ruyan","看來我冤枉它們好多年了。"]],
        "4": [["ruyan","這裡的墳，連一塊碑都沒有。"],["ruyan","這些人沒有留下名字，也沒有人替他們說故事……我替他們記幾筆吧，總比什麼都沒有好。"]],
        "5": [["ruyan","石人石馬排得好整齊，像在等將軍點名。"],["ruyan","我說了上百場，都說他愛兵如子。希望這一句我沒有說錯。"]],
        "6": [["ruyan","那麼大一口青銅棺材……我書裡只敢說是楠木的。"],["player","妳現在是在改稿嗎？"],["ruyan","趁正主還沒有出場，趕快改一改嘛。"]],
        "deep": [["ruyan","一條河、一盞燈、一艘空船。這一段不用我開口，光擺在這裡就夠嚇人了。"],["ruyan","可惜船夫不在。我真想問問他，這些年都載過誰，他們在船上都說了些什麼。"]],
      },
      fox: {
        "1": [["ruyan","狐仙娶親、狐仙報恩、狐仙鬥法……今晚的見聞，夠我說三個月！"],["player","可是狐仙都還沒出來。"],["ruyan","噓，主角都是最後才上場的。"]],
        "2": [["ruyan","糟了，我連我們剛剛是從哪裡進來的，都看不出來了。"],["player","妳不是說狐仙的故事妳最熟嗎？怎麼會不認得路？"],["ruyan","書裡迷路的都是書生，我可沒有寫過說書人要怎麼走出去。"]],
        "3": [["ruyan","溪水像撒了一把星星……少掌櫃，這一句聽的人會不會嫌太甜？"],["player","妳平常說的比這個甜多了。"]],
        "4": [["ruyan","這麼多小小的墳，每一座前面都有花。"],["ruyan","原來狐狸也會好好送走自己的同伴。這一段我就不加油添醋了，我會照實說。"]],
        "5": [["ruyan","有懸崖、有風，還掛了滿樹的燈籠。這麼好的台子，就缺一個說書的。"],["player","妳要在這裡說一段嗎？"],["ruyan","不敢。這裡的主人聽過的故事一定比我多，我怕被挑錯。"]],
        "deep": [["ruyan","這裡就像一齣戲已經散場很久了，戲台卻還有人在掃。"]],
      },
      mech: {
        "1": [["ruyan","「偃師造人」這一段，我一直以為是前人瞎編的……看來我得回去重寫了。"],["ruyan","哎，地板會陷下去！少掌櫃，你扶我一下。"]],
        "2": [["ruyan","兩排銅人站得跟戲台上的龍套一樣。"],["ruyan","少掌櫃，你猜它們會不會等主角一出場就動起來？"],["player","只要我們不是主角就好。"],["ruyan","可惜啊，少掌櫃，你就是主角。"]],
        "3": [["ruyan","水聲這麼大，我的嗓子今天算是白養了。"],["player","妳說什麼？"],["ruyan","……你看，就是這樣。"]],
        "4": [["ruyan","圖紙畫到一半，機關人也做到一半。"],["ruyan","做機關人的那個人是出門去了，還是沒能回來呢？……這個扣子我先留著，以後再解。"]],
        "deep": [["ruyan","中間那個圓台空著，像戲台上替角兒留的位子。"],["ruyan","……我以前也看過一個像這樣空著的戲台。算了，我們不說這個了。"]],
      },
      sword: {
        "1": [["ruyan","這一段，要用最慢最慢的語氣說：「劍冢這個地方，三百年來都沒有人踏進去過……」"],["player","我們不是正在踏進去嗎？"],["ruyan","噓，我們踏進去的事，要留到下一句才說。"]],
        "2": [["ruyan","這一整坑的劍，每一柄後面都有一個用過它的人。"],["ruyan","這麼多人的故事，我說一輩子也說不完，想到這裡就有點不甘心。"]],
        "3": [["ruyan","原來埋劍以前要先洗劍啊。"],["ruyan","這就像角兒卸妝一樣，要把妝卸乾淨了，才算是真的下了台。"]],
        "4": [["ruyan","聽說崖上有東西守了很多年，一直沒有等到對手。聽起來怪寂寞的。"]],
        "deep": [["ruyan","風一吹，滿地的斷劍都在響，像滿場的人一起叫好。"],["ruyan","只是這滿場的叫好聲裡，沒有一個人在笑。"]],
      },
      star: {
        "1": [["ruyan","摘星台的故事，世上只有我能說了。因為只有我來過！"],["player","可是我也跟妳一起來了啊。"],["ruyan","你是我書裡的人物，書裡的人不能自己跑出來說書。"]],
        "2": [["ruyan","湖裡的星星比天上還多。"],["ruyan","少掌櫃，你撈一顆給我，我拿它當下一回的彩頭。"]],
        "3": [["ruyan","腳、腳底下是銀河……少掌櫃你走前面，我負責記。"],["player","可是妳寫的字一直在抖。"],["ruyan","那不是抖，那是我的筆法！"]],
        "4": [["ruyan","銀河從頭頂流過去……這一句我不用改，照著說就夠了。"],["player","難得妳也有不用改的時候。"],["ruyan","遇到真的就不用改了。平常改來改去，都是因為沒有看過真的。"]],
        "deep": [["ruyan","天河到這裡就斷了，水變成星光往下掉。"],["player","這一段妳回去要怎麼說？"],["ruyan","說到這裡就停。看官回家躺在床上，會自己把後面想完，想得比我說的還好。"]],
      },
      hulao: {
        "1": [["ruyan","這一回叫《夜探古關》……少掌櫃，你就是書裡的主角。"]],
        "2": [["ruyan","這就是燒了一千年都沒有熄的烽火啊。"],["ruyan","點火的人大概沒有想到，最後等來的是一個說書的。"]],
        "3": [["ruyan","說書的最怕這種地方，連一個能讓主角脫身的扣子都找不到。"]],
        "4": [["ruyan","這個身段，比戲班的武生還好看……"],["player","妳千萬不要叫好，會被樓上的人聽見的。"],["ruyan","我知道，我正在拼命忍著呢。"]],
        "deep": [["ruyan","說書的說到這種地方，都會讓援軍在天亮的時候趕到。"],["ruyan","可是這張桌子空了一千年。……這一段，我說不下去。"]],
      },
      xia: {
        "1": [["ruyan","仙島！這可是壓軸的大戲！我的本子不夠寫了！"],["player","那妳就把字寫小一點吧。"],["ruyan","這麼漂亮的桃紅色浪花，用小字來寫就太委屈它了。"]],
        "2": [["ruyan","書裡說，吃一顆蟠桃能多活三百年。"],["ruyan","少掌櫃，你先吃，我看看是不是真的。"],["player","妳這根本是拿我來試毒吧。"]],
        "3": [["ruyan","這個顏色，像後台掛著的一整匹綢子。"],["ruyan","……小時候我在台邊打板，一抬頭看到的就是這個顏色。"]],
        "4": [["ruyan","這種地方，我說書的時候一定會安排一位神仙出來，撐著傘，慢慢走過來。"],["player","沒有人走出來。"],["ruyan","有。……只是牠不撐傘，而且是從水裡出來。"]],
        "deep": [["ruyan","殿頂開了一個圓口，霞光剛好照在正中間。"],["ruyan","這麼好的台子，怎麼沒有人唱？……少掌櫃，你去坐下面當看官，我試一嗓子。"]],
      },
      guixu: {
        "1": [["ruyan","「海的盡頭有個洞」這一段書我說了十年，一直以為是編的。"],["player","現在親眼看到了，要改嗎？"],["ruyan","要改。我以前說洞裡住著龍王。……這裡沒有龍王，只有好多好多沒回家的人。"]],
        "2": [["ruyan","我說了十年的書，沒有看過這種場面！"],["player","這個妳要怎麼說給人聽？"],["ruyan","簡單，我請聽的人把頭倒過來聽。"]],
        "3": [["ruyan","這種大魚，我說書的時候都是一句話帶過：「牠一張口，吞下半片海。」"],["ruyan","現在看到牠的骨頭……半片海，好像說得太小氣了。"]],
        "4": [["ruyan","漩渦中間立著一盞燈。這盞燈是點給誰看的呢？"],["ruyan","底下有東西在翻身……我還是先不問牠了。"]],
        "deep": [["ruyan","說書人最怕的就是冷場，可是這裡這麼安靜，我反而不敢出聲打斷它。"]],
      },
      jing: {
        "1": [["ruyan","鏡子裡的我沒有去說書，就守著一間鋪子過日子。……那樣過也是一個好故事。"],["player","那妳喜歡哪一個？"],["ruyan","你問一個說書的喜歡哪一個故事？……我喜歡還沒有說完的那一個。"]],
        "2": [["player","客棧裡面，會不會也有一個妳在說書？"],["ruyan","就算有，她也一定說得沒有我好。……不行，我還是去聽聽看。"]],
        "3": [["ruyan","……有一折戲我也是這樣，怎麼說都說不完。"],["ruyan","少掌櫃，我們走吧，這個戲台我不想再多看了。"]],
        "4": [["ruyan","「如果那時候」……說書的人最不能說這一句。"],["ruyan","師父教過我，故事只能一直往下說，不能倒回去重說。"]],
        "deep": [["ruyan","這裡什麼都沒有，白得像一張還沒有落筆的紙。"],["ruyan","說書的看到這種地方，要不是逃走，就是坐下來。……少掌櫃，你說第一句，我接第二句，我們一路說到出口去。"],["player","從前從前，有一間客棧。"]],
      },
      yunque: {
        "1": [["ruyan","這個地方，沒有任何一本話本寫過。等我們回去以後，全鎮就只有我能說這一段了。"]],
        "2": [["ruyan","這盤棋只下了一半。下棋的那兩個人，到哪裡去了呢？"],["player","我也想知道他們去了哪裡。"],["ruyan","這個扣子埋得真深，我喜歡。"]],
        "3": [["ruyan","這個聲音，像散了場以後的板子。"],["ruyan","客人都走光了，卻還有人捨不得收板子。"]],
        "4": [["ruyan","我們爬了一千級台階，結果最上面是空的。話本要是這樣收尾，客人會翻桌的。"]],
      },
      jie: {
        "1": [["ruyan","這段故事我以前說過，開頭一樣，客人也一樣，連說到哪裡會有人叫好都一樣。"],["ruyan","一本書開了這麼多次頭，卻沒有一次寫到結尾。"]],
        "2": [["ruyan","我以前最怕客人中途離席。"],["ruyan","現在才知道，沒有人離席，更可怕。"]],
        "3": [["ruyan","少掌櫃，這裡面說不定有幾本是我寫的，可是我竟然不敢翻開來看。"],["player","那要不要我替妳翻開來看？"],["ruyan","不要，我書裡的結局，我想自己來寫。"]],
        "4": [["ruyan","沒有人聲，也沒有人喊「說書的再來一段」。"],["ruyan","……我不喜歡這間客棧。我們那一間比這裡吵多了，我比較喜歡吵的。"]],
        "5": [["ruyan","這麼大的場面，偏偏台下一個聽書的都沒有。"],["ruyan","少掌櫃，這一回不能再說「明晚說下一回」了，對不對？"],["player","對，這一回我們就一起把故事說完吧。"]],
      },
    },
    aishan: {
      market: {
        "gate": [["aishan","少掌櫃，這棵樹的樹枝上垂下來好多鬍子！沙漠裡的胡楊樹都沒有這種東西！"],["player","那是榕樹的氣根。垂到地上以後，會長成新的樹幹。"],["aishan","樹自己長拐杖撐著自己？哈哈！這棵樹真聰明，難怪它可以活這麼久。"]],   // v159：村口第一次同行
        "dock": [["aishan","這麼多船！在沙海，貨都是駱駝背的。"],["aishan","那艘船上的米，我們的駝隊大概要走十趟才運得完。"],["player","那還是船比較方便。"],["aishan","船是方便，可是船只會嘎吱嘎吱叫。駝鈴叮叮噹噹的，好聽多了！"]],   // v159：碼頭第一次同行
        "1": [["aishan","這裡的烤串不錯！不過老闆的孜然撒得太早了，我去教教他！"],["player","你上次教完以後，那個老闆三天都不敢出來擺攤。"],["aishan","哈哈！這次我小聲一點教！"]],
      },
      river: {
        "1": [["aishan","沙漠裡沒有這麼多水。我每次看到河，都想唱歌。"],["aishan","我娘教過我一首歌，我只會兩段。"],["aishan","我在這條河邊唱起來特別順口，可是我也不知道是為什麼。"]],
      },
      quarry: {
        "1": [["aishan","這麼多好石頭！要是搬回我們那邊，就可以砌一座最好的饢坑！"],["aishan","這種往下挖的坑道，很像我們那邊的地下水道，我們叫它坎兒井。……我好想家。"]],
        "2": [["aishan","牆上還掛著一頂一頂的帽子，都沒有人拿走！"],["aishan","在沙漠裡，駝隊只有在逃命的時候才會丟下東西。……少掌櫃，我們快走吧。"]],
        "3": [["aishan","地底下有河！這麼多水，竟然沒有人來喝！"],["aishan","我們那邊挖坎兒井，要挖好多年，才挖得到一條這麼小的水。"],["aishan","少掌櫃等我一下，我要把水壺裝滿！"]],
        "4": [["aishan","亮晶晶的！像沙漠裡的鹽湖，太陽一照，眼睛都睜不開！"]],
        "5": [["aishan","哈哈！好熱！像站在饢坑裡面！"],["aishan","……不對。饢坑底下不會有東西在走路。"]],
        "deep": [["aishan","這個火不用添柴，烤一整隻羊剛剛好！"],["aishan","少掌櫃，下次我們扛一隻羊下來！……啊，不行，羊還沒有熟，我就先熟了。"]],
      },
      tomb: {
        "1": [["aishan","我們那邊說，對過世的人要有禮貌。我先唱一首安魂的歌。"],["player","小聲一點，不要把人家唱醒了。"],["aishan","安魂的歌是讓人睡得更好的！"]],
        "2": [["aishan","這裡的樹把月亮都吃掉了！在沙漠，晚上比白天還好認路。"],["aishan","少掌櫃，你跟在我後面。我一邊走一邊唱歌，這樣你就不會跟丟。"],["player","……你唱小聲一點。"]],
        "3": [["aishan","鬼火！我們那邊說，那是迷路的人提的燈。"],["aishan","你不要跟著它走，因為它自己也不認得路。"]],
        "4": [["aishan","月亮是紅的。在沙漠裡，起沙暴之前的月亮也是這個顏色。"],["aishan","埋在這裡的人都沒有名字……那我替他們多唱一遍安魂的歌。"]],
        "5": [["aishan","石頭做的馬！還有石頭做的人！"],["aishan","可惜這裡沒有石頭做的駱駝，看來這位將軍沒有去過我們那邊。"],["player","你最在意的居然是有沒有駱駝？"]],
        "6": [["aishan","這麼多箱子，裡面卻沒有一箱裝的是吃的。"],["player","你怎麼知道？你又沒有打開。"],["aishan","我聞得出來！……我們走路輕一點，睡著的人最氣別人吵他。"]],
        "deep": [["aishan","沙海沒有船。我們送人走，是讓駱駝馱著往西，一直走到聽不見駝鈴為止。"]],
      },
      fox: {
        "1": [["aishan","我們那邊也有狐狸的傳說，牠們會跟著駝隊走好幾百里。"],["player","牠們跟著駝隊做什麼？"],["aishan","等我們掉吃的！所以我娘每次都會故意掉一塊饢。"]],
        "2": [["aishan","霧這麼濃，跟沙暴一樣，伸手看不到自己的手指！"],["player","在沙漠裡遇到沙暴要怎麼辦？"],["aishan","抓住駱駝的尾巴！……少掌櫃，你抓住我的腰帶。"]],
        "3": [["aishan","少掌櫃你看，我裝了一壺水，把星星也裝進去了！"],["player","那是狐火照的，倒出來就沒有了。"],["aishan","那我就不倒，帶回去給大家看！"]],
        "4": [["aishan","月亮好大。這些小石頭狐狸，每一隻的臉都不一樣。"],["aishan","刻的人一定認識牠們，每一隻都認識！"]],
        "5": [["aishan","樹上掛滿紅繩！我們那邊是把布條綁在胡楊樹上，一樣是求平安。"],["aishan","祭壇上面有很濃的狐狸味道，留下味道的這一隻一定很老了。"]],
        "deep": [["aishan","雪！我第一次看到這麼多……咦，好像不是第一次？"],["player","沙漠裡也會下雪嗎？"],["aishan","不會啊！所以才奇怪！我怎麼會知道雪踩起來是什麼聲音？"]],
      },
      mech: {
        "1": [["aishan","轉來轉去的大輪子！像我們那邊的水車，只是大了一百倍！"],["aishan","地板會往下陷！哈哈！像踩在流沙上！"],["player","踩到流沙有什麼好笑的？"]],
        "2": [["aishan","這些銅人站得好直，都不用喝水嗎？"],["player","你要請它們喝水嗎？"],["aishan","它們站了三百年，一口水都沒有喝到。……下次我帶一壺水來給它們。"]],
        "3": [["aishan","掌櫃的！真的是水車！我沒有說錯！"],["aishan","這麼多水只拿來推輪子。在我們那邊，這些水可以養活一整個綠洲。"]],
        "4": [["aishan","爐火還燒著，上面卻沒有鍋。火空燒著，太浪費了！"],["aishan","少掌櫃，下次我們帶一塊羊腿來烤。這麼好的火，總要有人吃到才行。"]],
        "deep": [["aishan","轉來轉去的，看得我肚子都餓了！"],["player","這跟肚子有什麼關係？"],["aishan","火堆上的羊也是這樣轉的啊！"]],
      },
      sword: {
        "1": [["aishan","這座山好安靜。風吹過那些劍的時候，聽起來像有人在吹笛子。"],["aishan","雪好冷！少掌櫃，你們這邊的山不給人留一點熱氣嗎？"],["player","冷就把領口拉好，不要一直張嘴大笑。"]],
        "2": [["aishan","這麼深的坑裡，竟然有這麼多劍！"],["aishan","在沙漠裡，刀壞了也要帶回家。這些劍的主人都回不了家嗎？"]],
        "3": [["aishan","我們送走老駱駝的時候，也會先替牠把毛刷好。"],["player","那老駱駝會去哪裡？"],["aishan","去有草的地方！我娘說，那裡的草比牠的脖子還要高！"]],
        "4": [["aishan","腳底下全是雲！好像站在一大片羊毛上面！"],["aishan","那把劍旁邊有人。雖然我看不到他，可是風都繞著那個地方走。"]],
        "deep": [["aishan","哇，好像一地的駱駝刺！駱駝看到一定會很開心，牠們最愛吃這個！"],["player","駱駝要是吃這個，牙齒會斷掉吧。"],["aishan","……對喔。那不能讓牠們看到。"]],
      },
      star: {
        "1": [["aishan","在沙漠裡，駝隊靠星星認路。這裡的星星，好像在跟我說話。"],["player","星星跟你說了什麼？"],["aishan","它們叫我們再往上走！哈哈！"]],
        "2": [["aishan","湖裡都是星星！舀一瓢起來，不知道能不能喝？"],["player","你看到什麼都想喝一口。"],["aishan","……沙漠裡的人看到水，都會先想這個。"]],
        "3": [["aishan","我娘說，銀河是天上的駝道。"],["aishan","你看你看，現在我就走在駝道的上面！"]],
        "4": [["aishan","這個大圓球轉得好慢，好像老駱駝在推磨！"],["aishan","台上有野獸的味道。像狼，可是比狼大很多。"]],
        "deep": [["aishan","原來天上的河也會斷。……水一直往下掉，我連一滴都接不住。"],["player","你把手伸那麼長，小心掉下去！"],["aishan","沒事沒事，我的腳勾著石頭！……石頭好像在動！"]],
      },
      hulao: {
        "1": [["aishan","古關的風，跟駝道上的風一樣，又乾又冷……可是我不怕！"],["player","你把圍巾拉起來，沙子要跑進嘴巴裡了。"],["aishan","呸呸……這裡的沙子不好吃，沒有我們家的好吃！"]],
        "2": [["aishan","這個火好漂亮！在沙海，看到這種火就表示有人家，可以討一碗奶茶喝！"],["player","這裡大概討不到奶茶。"],["aishan","討不到。……那我把我的水倒一點在這裡，請他們喝。"]],
        "3": [["aishan","好像掉進一口乾掉的井。"],["aishan","……我不喜歡乾掉的井。少掌櫃，我們快點走。"]],
        "4": [["aishan","樓上有人在跳舞！拿著好長的兵器！"],["aishan","他一個人跳，沒有人打鼓。我想幫他打，又覺得他會生氣。"]],
        "deep": [["aishan","這個帳子裡一點糧食都沒有。"],["aishan","……沒有糧的駝隊走不過三天。他們撐了多久？"],["aishan","少掌櫃，我這裡還有半張饢。我想放在桌上。"]],
      },
      xia: {
        "1": [["aishan","是大海！原來大海比沙漠還要大！"],["aishan","沙子是粉紅色的！踩起來跟我們那邊的沙一樣軟！"],["player","等一下，你的鞋子到哪裡去了？"],["aishan","我脫掉了！沙子就是要光著腳踩才對！"]],
        "2": [["aishan","樹長在雲上面！都不用澆水嗎？"],["aishan","這麼大的桃子，一顆可以分給整個駝隊！……可是駝隊的人，沒有一個會相信我說的話。"]],
        "3": [["player","你一直盯著瀑布看，在看什麼？"],["aishan","看它的顏色啊！像剛出坑的饢！"],["player","……你是不是餓了？"],["aishan","哈哈！被你發現了！"]],
        "4": [["aishan","會發光的草！不知道拿來燉羊肉是什麼味道。"],["player","那是草藥，不是香料。"],["aishan","放進鍋子裡就是香料！"]],
        "deep": [["aishan","屋頂開了一個洞，跟我們的氈房一樣！煙從那裡出去，光從那裡進來。"],["player","那要是下雨呢？"],["aishan","沙漠不下雨！……對喔，那這裡下雨怎麼辦？"]],
      },
      guixu: {
        "1": [["aishan","沙漠裡的人，一輩子都在找水。這裡的水卻一直往下流走，看得我心疼。"],["aishan","這麼多船，像倒在駝道上的駱駝骨頭。"]],
        "2": [["aishan","水往上流！掌櫃的！水往上流！"],["player","我看到了，你不要一直搖我。"],["aishan","要是我們那邊的水也肯往上流，井就不用挖那麼深了！"]],
        "3": [["aishan","好大一根！可以搭一座氈房！"],["aishan","沙漠裡也挖得到大魚的骨頭。老人說，很久以前那裡也是海。"]],
        "4": [["aishan","燈塔跟沙漠裡夜晚的營火一樣，是點給迷路的人看的。"],["player","那守火的人自己呢？"],["aishan","守火的人不能睡著。所以大家要輪流，還要有人陪他講話。這裡……好像沒有人可以輪。"]],
        "deep": [["aishan","我們那邊的人都知道，不會動的水是不能喝的。"],["aishan","少掌櫃，你渴不渴？我這袋是從客棧帶來的水，喝這個就好。"]],
      },
      jing: {
        "1": [["aishan","鏡子裡是沙海，駝隊正要出發。……我看一眼就好，看多了會想回去。"],["player","你要是想回去看看，也沒有關係的。"],["aishan","……嗯。可是我的鍋還放在客棧裡啊。"]],
        "2": [["aishan","客棧的灶要是也倒過來，湯要怎麼煮？"],["player","也許湯會往上滾。"],["aishan","那喝湯的人，要趴在天花板上喝！哈哈！好累！"]],
        "3": [["aishan","……我娘也有沒說完的話。她只肯用唱的，從來不用說的。"]],
        "4": [["aishan","在沙漠裡不能想「如果」。走錯了路，就要去找下一口井，回頭走的人會渴死。"],["player","那要是下一口井也是乾的呢？"],["aishan","那就再下一口！所以我才會走到你們這裡來啊！哈哈！"]],
        "deep": [["aishan","這裡全部都是白的，比我們那邊的鹽湖還要白。"],["aishan","走鹽湖的時候，大家要一直唱歌。少掌櫃，你跟著我唱！嘿——！"],["player","嘿——！"],["aishan","哈哈！唱得好難聽！再一次！"]],
      },
      yunque: {
        "1": [["aishan","這裡的雲像沙丘，風一吹就換樣子。我好像回家了。"],["player","你家那邊的沙丘，也這麼軟嗎？"],["aishan","更軟！而且更燙！……這個摸起來冰冰的，像羊奶凍。我可以吃一口嗎？"]],
        "2": [["aishan","打雷了！在沙漠裡，打雷是最好的消息，因為要下雨了！"],["player","這裡的雷就在你頭上，手不要舉那麼高。"]],
        "3": [["aishan","這麼多壺都乾了，跟沙漠裡的井一樣！"],["aishan","……乾掉的井旁邊，通常就沒有人住了。"],["player","可是還有幾只在滴。"],["aishan","那就還有人！走，我們去找他，請他吃烤羊！"]],
        "4": [["aishan","好高！比沙漠裡最高的沙丘還高！"],["player","你要喊一聲嗎？"],["aishan","要！——喂——！我在天上——！……哈哈，有人回我耶！聽起來好像我自己！"]],
      },
      jie: {
        "1": [["aishan","這個早晨我撒的香料，分量跟昨天一樣，跟前天也一樣。……到底有幾個昨天？"],["aishan","每一扇門後面都是開張那天早上。那時候我還在路上……可是我怎麼聞得到灶上的麵香？"]],
        "2": [["aishan","這麼多客人！這麼多菜！"],["aishan","可是沒有一個人把菜吃完。……當廚子的最怕看到這個。"],["player","他們沒吃完，不是因為你做得不好吃。"],["aishan","我知道。他們吃不完，是因為他們走不了。"]],
        "3": [["aishan","這麼多書，外面卻沒有一個字。"],["aishan","我不認得幾個字，翻開了也看不懂。可是我覺得這些書裡面有我。"]],
        "4": [["aishan","這間客棧的灶是冷的。"],["aishan","……少掌櫃，我去生火。客棧的灶不可以是冷的。"]],
        "5": [["aishan","沙漠裡的沙永遠流不完。可是這裡的，會流完。"],["aishan","掌櫃的！在砂流完以前，我們一起吃一頓飯吧！"]],
      },
    },
    yan: {
      market: {
        "gate": [["yan","牌坊上掛燈，是為了讓夜裡回村的人，遠遠就知道村子在哪裡。"],["player","那你以後晚回來，就看著這兩盞燈走。"],["yan","……嗯。"]],   // v159：村口第一次同行
        "dock": [["yan","那個船家叉魚，手腕很穩，一叉就中。"],["player","要不要收他當徒弟？"],["yan","我不收徒弟。而且他是打魚的，魚叉在他手上比劍有用。"]],   // v159：碼頭第一次同行
        "1": [["yan","這裡好吵。不過那個茶攤用的水是山泉水，我們可以過去坐一會。"],["player","你是來逛夜市的，還是來驗水的？"],["yan","……兩樣都是。"]],
      },
      river: {
        "1": [["yan","三百年前，這條溪還沒有橋。"],["yan","月亮倒是沒有變，映在溪水裡還是碎成一片一片的。"]],
      },
      quarry: {
        "1": [["yan","這些石頭裡有鐵。你店裡那個姓姜的丫頭，應該會喜歡這種地方。"],["yan","這塊青石拿來磨劍很不錯，你幫我搬回去吧。"],["player","你自己怎麼不搬？"],["yan","我是劍仙，不是挑夫。"]],
        "2": [["yan","這裡的木樑已經爛了一半，你走路輕一點，也先不要說話。"],["player","你平常本來就不太說話啊。"]],
        "3": [["yan","這條暗河的水很冷，也很乾淨。如果拿來泡茶的話，應該還可以。"],["player","岸邊的蘑菇要不要也摘一點？"],["yan","會發光的東西，不要放進茶裡。"]],
        "4": [["yan","這些水晶太亮了，照得我眼睛都花了。"],["yan","不過我的劍如果也能有這種光，倒是挺好的。"]],
        "5": [["yan","這裡太熱了。一杯茶放在這裡，不到一刻鐘就會乾掉。"],["yan","下面有東西在動，我聽到石頭磨石頭的聲音了。你站到我後面來。"]],
        "deep": [["yan","這裡的火太急，拿來燒水，泡出來的茶會苦。"],["player","你每到一個地方，都先想泡茶。"],["yan","……不然要想什麼？"]],
      },
      tomb: {
        "1": [["yan","埋在這裡的，都是一些放不下的人。……我以前也是這樣。"],["player","那你現在放下了嗎？"],["yan","現在每天有茶可以喝，我就放下一點了。"]],
        "2": [["yan","樹後面有東西在看我們。"],["yan","你不用理它。只敢躲著看、不敢出來的東西，都不會太強。"]],
        "3": [["yan","這幾座墳前面的石階，被人踩得很平。以前應該常常有人來。"],["player","現在都長滿草了。"],["yan","嗯。……來的人，也會老吧。"]],
        "4": [["yan","這些烏鴉很吵。不過牠們肯留在這裡陪這些人，也算不錯了。"]],
        "5": [["yan","這些石人石馬站了幾百年，站得比我那些師侄還要直。"],["player","原來你有師侄啊？"],["yan","……我以前有過很多師侄，全都是臭小子。"]],
        "6": [["yan","那口棺材裡的東西還沒有睡著。"],["player","那我們要不要先退出去？"],["yan","不用。他躺了這麼多年，起來活動一下也好。"]],
        "deep": [["yan","船上這盞青燈我看過。可是我記得，我那時候並沒有上船。"],["player","你是什麼時候來過這裡的？"],["yan","……我不知道。就是因為想不起來，我才覺得奇怪。"]],
      },
      fox: {
        "1": [["yan","這裡是九娘的老家。她年輕的時候，脾氣比現在還壞。"],["player","你認識年輕時候的九娘？"],["yan","……我被她潑過一壺酒。其他的你不要問了。"]],
        "2": [["yan","這裡的竹子都長得一樣，所以你不要看竹子認路，要聽風的聲音。"],["yan","風是從哪個方向吹過來的，出去的路就在那個方向。"]],
        "3": [["yan","這條溪的水很甜，我們裝一壺帶回去泡茶。"],["player","這樣不會惹狐仙生氣嗎？"],["yan","以前九娘讓我裝過一次。……她收了我三罈酒。"]],
        "4": [["yan","這裡的月亮太大了，那不是真的月亮。"],["yan","不過地上的花是真的，你走路小心，不要踩到了。"]],
        "5": [["yan","這些紅繩是來求事情的人綁上去的。綁了這麼多條，可見他們求的事都沒有成。"],["player","你這樣講，這裡的狐仙會生氣吧。"],["yan","……會生氣的那一位狐仙，大概已經在看著我們了。"]],
        "deep": [["yan","劍冢冬天也下這種雪，一下就是三個月。"],["player","那你一個人都在做什麼？"],["yan","把酒埋在雪裡，等客人來。……沒有人來，就自己挖出來喝了。"]],
      },
      mech: {
        "1": [["yan","偃師那個怪人以前欠了我一壺酒，一直到他死了都沒有還。"],["yan","小心，這裡的地板會陷下去。他這個人連鋪一條路都不肯好好鋪。"]],
        "2": [["yan","這些銅人站得很整齊，可惜裡面沒有一個會泡茶的。"],["player","說不定深處還藏著會做菜泡茶的機關人呢。"],["yan","……要是有水溫拿捏得剛剛好的機關人，那倒是比你強不少。"]],
        "3": [["yan","這座水車轉了三百年，一次都沒有停過。"],["yan","偃師做出來的東西，每一樣都活得比他自己還久。"]],
        "4": [["yan","爐火到現在還燒著。圖紙也還是丟得到處都是，跟他以前一模一樣。"],["yan","桌上那個東西只做了一半。他以前總是說，剩下的明天再做。"],["player","你跟偃師很熟嗎？"],["yan","……不熟。我只是跟他喝過幾次酒而已。"]],
        "deep": [["yan","中間那個位子你不要去坐，那不是留給人坐的位子。"]],
      },
      sword: {
        "1": [["yan","……我回來了。這一次，我不是一個人回來的。"],["yan","路邊插著的劍你不要去拔。這些劍的主人，我大多都認得。"]],
        "2": [["yan","這個坑裡的每一把劍，都是有人親手帶來埋的。"],["yan","我數過這裡有幾把劍。可是數了三百年，還是沒有數完。"],["player","那你數到多少了？"],["yan","……我忘了。因為每次有人來埋劍，我就得從頭再數一遍。"]],
        "3": [["yan","這池水很冷。我用這裡的水泡過茶，喝起來有鐵味，不好喝。"],["player","你真的什麼水都拿來泡啊。"]],
        "4": [["yan","我在這塊崖上坐了三百年，那把大劍一直都在我旁邊。"],["player","你都坐在哪裡？"],["yan","我都坐在那塊平的石頭上。坐久了以後，石頭就不冰了。"],["yan","這座山上的劍氣到了夜裡會自己走動，你要跟緊我一點。"]],
        "deep": [["yan","這底下我以前沒有下來過。……應該是沒有。"],["yan","這些斷劍的劍尖全部朝上，意思是它們不肯認輸。脾氣這麼臭，我倒是挺喜歡的。"]],
      },
      star: {
        "1": [["yan","星星還是三百年前的那幾顆，只是看星星的人換了。"]],
        "2": [["yan","砸出這麼大一個坑，從天上掉下來的時候應該很痛。"],["player","你是在替那顆墜星擔心嗎？"],["yan","……我是在說那塊石頭。"]],
        "3": [["yan","這條棧道底下是空的。你要是害怕的話，可以抓著我的袖子。"],["player","那你的手為什麼先伸過來了？"],["yan","……因為這裡風大。"]],
        "4": [["yan","這座渾天儀轉得很慢，它比我還要有耐心。"],["player","你在看什麼？"],["yan","我住的那座山，從這裡看過去只有這麼一點大。……我居然在那一點上面，坐了三百年。"]],
        "deep": [["yan","天河在這裡斷掉了。河水一掉下去就變成光，連一點聲音都沒有。"],["yan","石頭上的爪痕很深。我的劍好像就是在這裡，被崩出過一個缺口。"]],
      },
      hulao: {
        "1": [["yan","一千年前留下來的戟意，到現在都還沒有散。留下它的那個人很強。"],["player","你說的那個人，現在在我們店裡端盤子。"],["yan","……他摔盤子的本事，也一樣很強。"]],
        "2": [["yan","它燒的是那些人的不甘心，所以這種火用水是澆不熄的。"]],
        "3": [["yan","守關的人把敵人放進來的時候，就沒有打算讓他們出去。……你走我左邊，我右手拿劍。"]],
        "4": [["yan","他一個人在月亮下面練了一千年，中間應該也有人來找過他吧。……沒有人教他，要怎麼跟人家說「進來坐」。"]],
        "deep": [["yan","仗都打到這個地步了，還沒有人走。帶兵的那個人，不簡單。"],["player","要替他們倒一杯茶嗎？"],["yan","倒。外面人多，一人一口也好。"]],
      },
      xia: {
        "1": [["yan","這裡就是出雲頂茶的那座島。以前有個人說過，總有一天要用這種茶給我泡一壺。"],["player","你說的那個人是誰？"],["yan","……是一個廚子。他的話很多，不過做的菜還可以。"]],
        "2": [["yan","這裡的桃子太大了。而且這麼甜的東西，不適合拿來配茶。"],["player","那你手上那顆是什麼？"],["yan","……我只是試一下味道。"]],
        "3": [["yan","用這種水來泡茶應該會很好喝。那個廚子沒有騙我。"]],
        "4": [["yan","雲頂茶的茶樹，應該就長在這個池子旁邊。"],["yan","可是池子裡有很大的東西在動。……算了，喝茶本來就要等。"]],
        "deep": [["yan","地上放過一張小桌子，旁邊沒有第二個座位。"],["player","你怎麼知道是一個人坐的？"],["yan","我家也只有一個座位。……以前是。"]],
      },
      guixu: {
        "1": [["yan","這裡跟劍冢差不多，只是劍冢埋的是劍，這裡埋的是船。"]],
        "2": [["yan","這裡的水是往上流的。"],["yan","如果在這裡倒茶，茶水會倒不進杯子裡，很麻煩。"],["player","你到哪裡都在想茶。"],["yan","……不想茶的話，我還能想什麼？"]],
        "3": [["yan","牠的骨頭這麼乾淨，表示已經躺在這裡很久了。"],["player","你好像不太難過。"],["yan","能自己選地方躺下來，已經很好了。……走吧，別吵牠。"]],
        "4": [["yan","一個人在這海眼上守著一盞燈……守了多久不用問我也知道，因為這種事我自己也做過。"],["player","下次可以帶一罈酒來。"],["yan","嗯。帶兩罈，一罈喝，一罈留給下次。這樣就會有下次。"]],
        "deep": [["yan","太暗了。我以前一個人住，晚上也不點燈，覺得很省事。"],["player","那現在呢？"],["yan","……現在覺得，還是有一盞比較好。"]],
      },
      jing: {
        "1": [["yan","……鏡子裡的我，頭髮還是黑的。"],["yan","你不用看那面鏡子，那是我很久以前的樣子了。"]],
        "2": [["yan","後院的茶樹是倒著長的，那是假的。茶樹如果倒著長，長出來的葉子一定是苦的。"],["player","你嚐過倒著長的茶葉嗎？"],["yan","……不用嚐，我用看的就知道了。"]],
        "3": [["yan","戲台上那個人影，一直在重複說同一句話。"],["yan","當年沒有說出口的話，在台上演了一千遍，也還是沒有說出來。……我們走吧，我不想看了。"]],
        "4": [["yan","世上沒有如果。那一劍已經出手了，我想了三百年，它也沒有收回來。"]],
        "deep": [["yan","這裡白得太過頭了。……走吧，待久了，連茶是什麼味道都會忘記。"],["player","回去我泡給你。"],["yan","那我就記得了。"]],
      },
      yunque: {
        "1": [["yan","三百年前有人問過我，劍練到最高的境界，是不是就能到天上了。現在我真的上來了，其實也沒有什麼特別的。"],["player","那你要怎麼回答他？"],["yan","跟他說，天上的茶也不會比較好喝。叫他早一點回家。"]],
        "2": [["yan","棋盤旁邊的那杯茶早就乾了，杯底只剩一圈茶漬。"],["player","你該不會想把它洗乾淨吧？"],["yan","……想。好好的一只杯子。"]],
        "3": [["yan","這個聲音聽起來很像在燒水，可是這壺水永遠都燒不開。"]],
        "4": [["yan","一個人巡這麼大的地方……話少的人，好像都會被派去守夜。"],["player","你也是嗎？"],["yan","我是自己去的。沒有人派我。"]],
      },
      jie: {
        "1": [["yan","這一劍我以前出過，是在同一個早晨，用的也是同一個角度。……而且不只出過一次。"],["yan","每一扇門後面，你都在掃同一塊地。"]],
        "2": [["yan","桌上的茶一直是滿的，卻沒有人喝一口，我看了很難受。"],["player","你去喝一杯？"],["yan","……不去。那一杯不是倒給我的。"]],
        "3": [["yan","我翻了一本，裡面的我在嫌你泡的茶。再翻一本，還是在嫌。"],["player","你每一本都在嫌啊？"],["yan","……不過每一本裡面，我也都把茶喝完了。"]],
        "4": [["yan","後院應該有一棵茶樹。我去看一眼。"],["player","……有嗎？"],["yan","有。葉子一片都沒有少，也一片都沒有人摘過。"]],
        "5": [["yan","三百年對我來說很長，對它來說，大概只是一小把砂。"],["yan","以前我只會坐著等日子過去。這一次，我不想坐著了。"],["player","那我們就一起上去吧。"],["yan","……嗯。"]],
      },
    },
    xiefu: {
      market: {
        "gate": [["xiefu","驛道，寬約一丈二。車轍，很深。"],["xiefu","報告，車轍深，表示運進運出的貨很多。謝夫推算，桃溪村的生意，很好。"],["player","那我們客棧的生意呢？"],["xiefu","也很好。謝夫，已記錄。"]],   // v159：村口第一次同行
        "dock": [["xiefu","氣味：魚、河水、濕木頭、汗。種類太多，謝夫的鼻子，有點忙。"],["xiefu","簍子裡的魚，新鮮度九成六。報告，比夜市的魚，好。"],["player","那就在這裡買吧。"],["xiefu","收到。謝夫，負責挑。"]],   // v159：碼頭第一次同行
        "1": [["xiefu","吃食：四十七種。人很多，很擠。謝夫，有點高興。"],["player","你上次來，數的是四十五種。"],["xiefu","報告，新增糖畫與烤年糕。謝夫，已記錄。"]],
      },
      river: {
        "1": [["xiefu","水質分析：清澈。適合，煮湯。"],["xiefu","魚，十四條。蝦，數量太多，謝夫，放棄計算。"]],
      },
      quarry: {
        "1": [["xiefu","礦石成分：鐵、銅、水晶。謝夫的零件，可以補充。"],["xiefu","報告，這塊青石很平，適合拿來當砧板。"]],
        "2": [["xiefu","木樑，腐朽程度七成。建議，少掌櫃走在謝夫後面。"],["xiefu","礦車停在軌道上，像在等人。謝夫，看了它三秒。"]],
        "3": [["xiefu","水溫，很低。流速，很慢。沒有聲音。"],["xiefu","藍色蘑菇，心核食錄裡沒有記載。謝夫，不建議下鍋。"],["player","我本來也沒有要吃。"],["xiefu","收到。少掌櫃剛才看了它四次，所以謝夫才提醒。"]],
        "4": [["xiefu","光，很多。來源：石頭。不合理。但是，好看。"],["xiefu","水晶裡，有很多個謝夫。客棧的廚房，只需要一個。"]],
        "5": [["xiefu","溫度，超過灶火的三倍。謝夫的銅殼，有點燙。"],["xiefu","這裡的火，適合爆炒。但是，下面有東西在動。"]],
        "deep": [["xiefu","只有火的聲音。謝夫的紀錄裡，有這個聲音。"],["xiefu","那一筆紀錄的日期，是空白的。謝夫，不明白。"]],
      },
      tomb: {
        "1": [["xiefu","溫度下降五度。謝夫，不怕鬼。謝夫，沒有魂。"],["player","那你為什麼走得這麼靠近我？"],["xiefu","報告，少掌櫃在發抖。謝夫的心核，是暖的。"]],
        "2": [["xiefu","樹後面，有十一雙眼睛。現在，十二雙。"],["player","這個不用報給我聽！"],["xiefu","收到。謝夫，改成在心裡數。"]],
        "3": [["xiefu","墳塚，四十三座。石塔，倒了兩座。"],["xiefu","鬼火溫度太低，不能加熱食物。謝夫，試過了。"]],
        "4": [["xiefu","這裡的土丘，沒有名字。謝夫，無法記錄。"],["xiefu","烏鴉在叫。謝夫，把牠們的叫聲記下來，代替名字。"],["player","這樣記有用嗎？"],["xiefu","不知道。但是，有紀錄，比沒有紀錄好。"]],
        "5": [["xiefu","石人，十二尊。石馬，十二匹。排列，很整齊。"],["xiefu","謝夫向它們揮手。沒有回應。謝夫，有點失望。"]],
        "6": [["xiefu","火盆是綠色的。用這種火煮湯，顏色不會好看。"],["xiefu","青銅棺裡，有聲音。不是，心核的聲音。"]],
        "deep": [["xiefu","河水，停了。船身，吃水很淺。推算：這艘船，很久沒有載過人了。"],["xiefu","主人出海以後，謝夫在門口站了三天，沒有看到船回來。……主人，是坐這一艘走的嗎？"]],
      },
      fox: {
        "1": [["xiefu","狐狸三十二隻，正在觀察謝夫。謝夫，向牠們揮手。"],["player","牠們有揮回來嗎？"],["xiefu","有一隻，搖了尾巴。謝夫，算牠有。"]],
        "2": [["xiefu","每一根竹子，都一樣。謝夫，無法做記號。"],["xiefu","報告，謝夫沿路撒了芝麻。回程，可以跟著走。"],["player","那是明天做菜要用的芝麻吧！"]],
        "3": [["xiefu","狐火，藍色，不燙。溪水裡，有星星的倒影。"],["xiefu","這種顏色，謝夫「想」做成一道甜湯。這個詞，使用正確嗎？"],["player","嗯，你用得沒有錯。"]],
        "4": [["xiefu","月亮的大小，不合理。"],["xiefu","石狐像前面，有人放過供品。是油豆腐，已經乾了。"]],
        "5": [["xiefu","紅繩，數量無法計算。燈籠，一百零八盞。"],["xiefu","每一條紅繩，是一個願望。謝夫，沒有帶紅繩。"],["player","你想許什麼願？"],["xiefu","分析中。……希望，明天的湯，客人喝了會笑。"]],
        "deep": [["xiefu","雪，很密。地面，沒有腳印。"],["xiefu","謝夫的腳印，也被蓋住了。謝夫回頭三次，確認少掌櫃還在。"]],
      },
      mech: {
        "1": [["xiefu","……這裡，是謝夫出生的地方。主人的工坊……還在。"],["xiefu","石板下陷半寸，是正常的。主人說，這樣才知道有人回來。"],["player","那它現在知道你回來了。"],["xiefu","……是。謝夫的心核，溫度上升了。"]],
        "2": [["xiefu","這些銅人，是謝夫的前輩。它們負責守門，謝夫負責做飯。"],["xiefu","它們不會說話。主人說，會說話的，有一個就夠吵了。"]],
        "3": [["xiefu","水車，高三丈。轉速，與三百年前，相同。"],["xiefu","謝夫以前每天早上，來這裡打水，煮主人的粥。路線，還記得。"]],
        "4": [["xiefu","工作台，還是這個高度。圖紙，還是放在地上。"],["xiefu","爐火還在燒。主人說過，火不要熄，回來還要用。"],["xiefu","桌上那一個，只做到一半。謝夫，不認識它。"]],
        "deep": [["xiefu","所有齒輪，都朝向這裡。中間的圓台，是空的。"],["xiefu","尺寸分析：那個位子，謝夫坐得下。謝夫，不想坐。"],["player","你不想坐的話，就不要坐。"]],
      },
      sword: {
        "1": [["xiefu","劍的數量：無法計算。主人說過：劍客的心跟料理一樣，要磨。"],["xiefu","鏽，很厚。這些劍，很久沒有人磨了。"]],
        "2": [["xiefu","坑的深度，無法測量。下面，有劍在響。"],["xiefu","聲音很像，菜刀該磨的時候。謝夫，聽了難受。"]],
        "3": [["xiefu","水溫，接近結冰。不建議，拿來煮茶。"],["xiefu","劍客埋劍之前要先洗劍。謝夫收工之前，也要先洗鍋。"],["player","你拿鍋子跟古劍比，要是被守劍冢的人聽到，怕是會不高興。"],["xiefu","收到。謝夫，小聲一點說。"]],
        "4": [["xiefu","風速，很快。少掌櫃的帽帶，建議綁緊。"],["xiefu","報告，崖邊的風裡，有別的東西。不是風。"]],
        "deep": [["xiefu","斷口，每一柄都不同。謝夫的菜刀，一百三十年換了四把。沒有一把，斷成這樣。"]],
      },
      star: {
        "1": [["xiefu","星星的位置，與三百年前相比：偏移零點三度。謝夫，記錄。"],["xiefu","風險提示：少掌櫃一直抬頭，已經踩空兩次。建議：看路。"]],
        "2": [["xiefu","資料比對：天外流星墜落留下的大坑。舊錄寫的是「很大」。"],["player","寫得真不清楚。"],["xiefu","是。寫的人，大概也看呆了。"]],
        "3": [["xiefu","腳下，沒有地面。只有，銀河。"],["xiefu","謝夫很重。請少掌櫃走前面，不要走在謝夫正下方。"],["player","棧道又不是樓梯，哪來的正下方！"]],
        "4": [["xiefu","渾天儀，轉一圈需要一個晚上。齒輪，比主人做的還細。"],["xiefu","高台上，有毛。很粗，銀色。會掉這種毛的東西，體型不小。"]],
        "deep": [["xiefu","天河，在這裡中斷。水，變成光，往下掉。"],["xiefu","石頭上的爪痕，深三寸。謝夫的背上有一道舊刮痕，寬度相同。"],["player","你背上那一道刮痕，是什麼時候被抓的？"],["xiefu","沒有紀錄。謝夫，不明白。"]],
      },
      hulao: {
        "1": [["xiefu","地上的殘鐵：全是一千年前的古兵器。煞氣，很重。"],["xiefu","戰旗，破損九成。旗上的字，謝夫認不出來。"]],
        "2": [["xiefu","烽火，燃燒時間：一千年以上。沒有柴。"],["xiefu","不用柴的火，謝夫很需要。可是，用這種火煮東西，會苦。"],["player","你怎麼知道會苦？"],["xiefu","報告，火裡有不甘心。主人說過，心情會跑進菜裡。"]],
        "3": [["xiefu","城牆，四面。出口，一個。弩，二十四架，都沒有鬆弦。"],["xiefu","建議，少掌櫃不要站在正中間。"]],
        "4": [["xiefu","匾額上的字，是「白門」。樓上，有人在舞戟。"],["xiefu","這兩個字殺氣太重。謝夫預估，要是拿這兩個字在客棧裡提，當天摔破的盤子會多三個。"]],
        "deep": [["xiefu","帥案上，沒有令箭。也沒有糧食。"],["xiefu","沒有飯吃的軍隊，不會聽話。謝夫，如果有帶鍋來就好了。"],["xiefu","下一次，謝夫會帶鍋。"]],
      },
      xia: {
        "1": [["xiefu","未知食材，六種。謝夫的腹中食錄……需要增補。非常，期待。"],["xiefu","浪花是桃紅色的。嘗試結果：還是鹹的。"],["player","你喝了海水？"],["xiefu","報告，只有一小口。銅殼，不會拉肚子。"]],
        "2": [["xiefu","蟠桃，直徑三寸。甜度，超出量表。"],["xiefu","謝夫摘了一顆，樹上又長出一顆。這種樹，客棧後院需要。"]],
        "3": [["xiefu","瀑布的水，剛入口沒有味道。吞下去以後，喉嚨有一點甜。"],["xiefu","石階很滑。謝夫的腳，是銅的。請少掌櫃，扶著謝夫。"],["player","平常都是你扶我呢。"]],
        "4": [["xiefu","仙芝，會發光。心核食錄裡沒有記載。謝夫，非常想切一片。"]],
        "deep": [["xiefu","殿頂有一個圓口。霞光，照在正中間。那裡，沒有人。"],["xiefu","地上有一塊，灰塵比較少。有人，在這裡坐了很久。"]],
      },
      guixu: {
        "1": [["xiefu","沉船，數量：無法計算。有的船艙，燈還亮著。"],["xiefu","謝夫，在找一艘船。這一區，都不符合。謝夫，再找一次。"],["player","你在找什麼船？"],["xiefu","……主人出門的時候，坐的那一艘。"]],
        "2": [["xiefu","方向，全部錯誤。"],["xiefu","報告，湯在這裡，會從碗裡飛走。謝夫，不建議在此用餐。"]],
        "3": [["xiefu","肋骨，一共三十六對。這條鯨魚的骨頭，夠客棧熬三年。"],["player","你連骨頭能熬幾年都算啊？"],["xiefu","謝夫是廚師。看到骨頭，會先想到高湯。"]],
        "4": [["xiefu","燈塔，白石。燈，沒有熄過。"],["xiefu","守燈的人在這裡，等了很久。等待這件事，謝夫，懂。"],["xiefu","漩渦底下，有東西在翻身。體積，超出量表。"]],
        "deep": [["xiefu","光，沒有。聲音，沒有。"],["xiefu","客棧的灶房，最安靜的時候，還有水滴的聲音。這裡，沒有。謝夫，想回去。"]],
      },
      jing: {
        "1": [["xiefu","鏡子裡，謝夫的數量，持續增加。現在，三十一個。"],["xiefu","每一個，都端著一道涼掉的菜。謝夫，不想數了。"]],
        "2": [["xiefu","廚房的灶，倒掛在天花板。無法生火。謝夫，不喜歡這裡。"],["player","那我們不要進去了。"],["xiefu","同意。謝夫的灶，只有一個。"]],
        "3": [["xiefu","台上的人影，正在重複同一段台詞。次數，超過一千。"],["xiefu","謝夫，沒有「沒說出口的話」。謝夫的話，都報告完了。"],["player","你真的全部都報告完了嗎？"],["xiefu","……分析中。"]],
        "4": [["xiefu","「如果」，是無法驗證的條件。謝夫，不計算這個。"],["player","你好像站在這裡很久了。"],["xiefu","……是。已經，開始計算了。請少掌櫃，拉謝夫走。"]],
        "deep": [["xiefu","顏色：白。物體：無。謝夫的影子，也沒有。"],["xiefu","報告，謝夫還記得少掌櫃的臉。也記得，今天的晚膳菜單。"],["player","記得這兩樣就夠了，走吧。"]],
      },
      yunque: {
        "1": [["xiefu","高度：無法測量。謝夫的銅殼結霜了。謝夫，繼續走。"],["xiefu","每一級，放著一盞燈。點亮的數量：零。謝夫，繼續數。"]],
        "2": [["xiefu","柱子上有閃電。謝夫是銅做的。建議，謝夫離柱子遠一點。"],["player","你離我也遠一點，我怕被你連累。"],["xiefu","收到。距離，三步。"]],
        "3": [["xiefu","漏壺，大多數是乾的。還在滴水的，不到十只。"],["xiefu","謝夫「想」替乾的壺加水。可是，不知道水放在哪裡。"]],
        "4": [["xiefu","樓頂有木架一個。掛鉤，磨損很多。"],["xiefu","謝夫判斷，有人每天使用。每天，同一個時間，同一個動作。……跟謝夫一樣。"]],
      },
      jie: {
        "1": [["xiefu","謝夫的紀錄裡，今天早上出現了很多次。謝夫，不明白。謝夫，都留著。"],["xiefu","那一天，謝夫還在地宮裡。……可是，謝夫知道，鹽放在哪一格。"]],
        "2": [["xiefu","長桌，沒有盡頭。客人，全部到齊。"],["xiefu","菜沒有人吃完，謝夫，無法收盤子。謝夫的心核，很亂。"]],
        "3": [["xiefu","書，很多。書脊，沒有字。"],["xiefu","報告，謝夫翻開一本。裡面是菜單，字跡是謝夫的。"],["player","最後一頁寫了什麼菜？"],["xiefu","每一本的最後一頁，都是同一碗湯。"]],
        "4": [["xiefu","桌子，擦過。擦法，是謝夫的擦法。"],["xiefu","可是，謝夫不會讓灶冷掉。這裡的謝夫，去哪裡了？"]],
        "5": [["xiefu","上半的砂，剩下不到一成。"],["xiefu","少掌櫃，砂流完之前，謝夫要再做一頓晚膳。給「家人」。"],["player","這個詞，你用得很正確。"]],
      },
    },
    lubu: {
      market: {
        "gate": [["lubu","好寬的驛道！吾要讓赤兔在這上面跑個痛快！"],["player","半夜在驛道上跑馬，驛站的人會以為有急報。"],["lubu","……那吾就讓赤兔慢慢走！赤兔，汝聽到沒有？慢、慢、走！"]],   // v159：村口第一次同行
        "dock": [["lubu","哼，這麼多水。吾在下邳被大水圍過一回，從此看到水多的地方就不痛快！"],["player","這裡只是碼頭，水又不會淹上來。"],["lubu","吾知道！……少掌櫃，汝還是走靠裡面的那一邊。"]],   // v159：碼頭第一次同行
        "1": [["lubu","哈哈哈！好熱鬧！吾要把這整條街的烤肉都買下來！"],["player","你這個月的工錢只夠買三串。"],["lubu","那吾就買三串！老闆，給吾挑最大的三串！"]],
      },
      river: {
        "1": [["lubu","吾先讓赤兔到河邊喝水！……喂，赤兔，汝別把河裡的魚都嚇跑了！"],["lubu","少掌櫃看好了！吾徒手撈魚，也是天下無雙！"]],
      },
      quarry: {
        "1": [["lubu","區區礦坑，吾一戟就能挖通！"],["player","挖通了礦坑會塌的，你還是先幫忙搬石頭吧。"],["lubu","搬就搬！吾一次可以搬三塊，汝要記得把賞錢算給吾！"]],
        "2": [["lubu","這木樑也太矮了！吾頭上的雉雞翎一直勾到！"],["lubu","哼，這幾根爛木頭要是撐不住，吾就用肩膀頂著，汝等先走！"],["player","又還沒有垮下來。"],["lubu","……那吾先不頂了。"]],
        "3": [["lubu","哼，這條河！吾還想捲起袖子打水仗，結果連個浪都沒有！"],["lubu","蘑菇會發光！吾摘一朵回去，掛在赤兔的馬廄當燈！"]],
        "4": [["lubu","哼，這些石頭倒是有眼光，知道吾要來，先把自己擦亮了！"],["lubu","每一面水晶裡都有一個吾！果然個個天下無雙！"],["player","水晶裡面也有很多個我，你怎麼不誇我幾句？"],["lubu","少掌櫃嘛……裡面的每一個看起來也都很會算帳！"]],
        "5": [["lubu","好熱！這地方比虎牢關的夏天還熱！"],["lubu","那些黑石頭排得像一排獠牙。而且吾聞得出來，底下躲著一個大傢伙！"]],
        "deep": [["lubu","這裡只聽得到火在燒的聲音，沒有戰鼓聲，吾很不習慣！"],["lubu","來，吾自己來！咚、咚、咚！……少掌櫃，汝怎麼不跟著喊？"]],
      },
      tomb: {
        "1": [["lubu","將軍陵？哼，天下的將軍，在吾面前都要退三步！"],["lubu","……只是這裡的霧有點涼。少掌櫃，汝要是想走在吾前面一點，也是可以的。"],["player","你不是說自己天下無雙嗎？怎麼要我走前面？"],["lubu","吾走在後面，是在替汝斷後！"]],
        "2": [["lubu","是誰躲在樹林裡看吾！有膽子就給吾出來！"],["lubu","……還是不出來？那吾也不過去找汝，這在兵法上叫按兵不動！"]],
        "3": [["lubu","這座墳修得這麼高，埋在裡面的人生前一定是個大官！"],["lubu","哼，可是官做得再大，死了以後也只剩一堆土。……這件事吾很清楚。"]],
        "4": [["lubu","……這裡連一塊碑都沒有。"],["lubu","打完仗以後沒有人來收的兵，都是這樣隨便埋的，吾以前看過很多。"]],
        "5": [["lubu","這些石人石馬排得不錯，看來這位將軍很懂得排場！"],["lubu","只是這石馬跟赤兔比起來，差了十萬八千里！"],["player","你連石馬都要比？"]],
        "6": [["lubu","好大一口銅棺！躺在裡面的這位將軍，生前一定也很能打！"],["lubu","少掌櫃，等打完之後，那些寶箱可以分一箱給吾當賞嗎？"]],
        "deep": [["lubu","這裡停著船，卻沒有船夫？那吾就自己來划！"],["lubu","……少掌櫃，汝說這條船，載不載得動赤兔？"],["player","載得動也不准你上去。"]],
      },
      fox: {
        "1": [["lubu","狐狸？吾當年……咳，吾什麼都沒想起來。"],["player","你當年怎麼了？話怎麼只說一半？"],["lubu","沒怎麼！汝看這裡的燈籠真亮！少掌櫃，快點往前走吧！"]],
        "2": [["lubu","這是什麼迷魂陣！有膽子就出來跟吾打一場，躲在霧裡算什麼本事！"],["player","你在罵的那個，是一根竹子。"],["lubu","……吾知道！吾是罵給竹子後面的聽！"]],
        "3": [["lubu","這藍色的火居然不燙手！吾剛抓到一團……它就從吾手裡跑掉了！"],["lubu","哈哈哈！這狐火真有意思，比夜市的雜耍還好看！"]],
        "4": [["lubu","這月亮大得不像話！吾一箭就能……算了，就算把它射下來，客棧也沒有地方放。"],["lubu","每座小墳前面都有花。……看來狐狸比人更記得死去的同伴。"]],
        "5": [["lubu","這棵樹上掛了這麼多紅繩！吾也要掛一條上去！"],["player","你掛紅繩是想求什麼？"],["lubu","求……求吾以後端盤子不要再摔了！這件事汝不准說出去！"]],
        "deep": [["lubu","這種天氣，吾的甲片都黏在身上了！"],["player","那你把披風拉緊一點。"],["lubu","……汝拿去披！吾是嫌它礙事，不是看汝在發抖！"]],
      },
      mech: {
        "1": [["lubu","這座地宮的銅牆，比吾當年的營寨還結實！吾要收編這裡！"],["lubu","這地板一踩就陷半寸！……吾是不是又胖了？"],["player","那是地板的機關，不是你的問題。不過你最近確實添太多碗飯了。"]],
        "2": [["lubu","這兩排銅人站得真筆直！喂，汝等見了吾，怎麼不行禮！"],["player","它們三百年沒有動過了。"],["lubu","站了三百年都不動？……這份定力，吾是真的佩服。"]],
        "3": [["lubu","三丈高的水車！吾去把它扳停看看！"],["player","不准，那是推動整座地宮的水車。"],["lubu","……吾只是嘴上說說，沒有真的要去扳。"]],
        "4": [["lubu","滿地都是圖紙，這個工匠比吾還不會收拾！"],["lubu","……咦，這張圖紙上畫的是一碗麵？他連麵要切多寬都量過了！吾佩服！"]],
        "deep": [["lubu","中間空了一個位子，那一定是主帥的位子！吾過去坐坐看！"],["lubu","……不對，吾以前坐過太多不該坐的位子了，所以這個位子吾不坐。"]],
      },
      sword: {
        "1": [["lubu","劍？吾向來只用戟。……不過吾很喜歡這裡的殺氣。"],["lubu","這些劍都鏽成這樣了，還插得這麼筆直，真有骨氣！"]],
        "2": [["lubu","這坑裡的劍多得數不完！要是全部拿去打成戟，夠吾用上一萬年！"],["player","這話要是被埋劍的高人聽到了，非叫你劈一萬年的柴不可。"],["lubu","……那句話吾沒有說過！汝也什麼都沒聽到！"]],
        "3": [["lubu","水底全都是斷劍。……這些都是打輸的兵器，吾看了心裡不舒服。"],["player","你的畫戟也打輸過嗎？"],["lubu","哼，畫戟沒有輸過！輸的是吾！……汝不准跟赤兔說。"]],
        "4": [["lubu","那把劍比吾還高！總算有一件配得上吾的兵器！"],["lubu","……崖上有東西在等人上去比試，吾認得這種氣息！"]],
        "deep": [["lubu","這些斷劍的劍尖全部朝上，風一吹就一起叫！它們這是還不服氣！"],["lubu","好！斷了還不肯倒，都是好兵器！吾的畫戟，替它們壓陣！"]],
      },
      star: {
        "1": [["lubu","天上最亮的那一顆，一定是吾的將星！少掌櫃，汝說是吧？"],["player","那顆分明是北斗星啊。"],["lubu","那吾的將星就是北斗旁邊的那一顆！它也很亮！"]],
        "2": [["lubu","湖裡的星星比天上還多！吾撈一顆回去給赤兔玩！"],["lubu","……怎麼撈都撈不起來！這座湖是在耍吾！"]],
        "3": [["lubu","腳、腳下怎麼是空的！"],["lubu","吾不是怕！吾是……擔心赤兔沒走過這種路！"],["player","赤兔留在客棧，沒有跟來。"]],
        "4": [["lubu","這個大銅球轉得真慢！吾幫它推一把！"],["lubu","……台上有野獸的味道，而且那東西比狼還大、比狼還兇。吾的手開始癢了！"]],
        "deep": [["lubu","石頭上這幾道爪痕，下手的力道，不比吾小！"],["player","你把手收回來，不要跟石頭比。"],["lubu","吾沒有要比！吾只是……量一下。"]],
      },
      hulao: {
        "1": [["lubu","……這裡是虎牢關。吾回來了。"],["lubu","斷掉的城牆還是這幾段，可是牆上的旗子，已經認不出是哪一家的了。"],["player","你還好嗎？"],["lubu","……吾沒事。吾只是想在這裡走慢一點。"]],
        "2": [["lubu","……這把烽火，當年是為了吾點的。"],["lubu","當年好幾路人馬，都是盯著這把火趕過來的。現在那些人都不在了，只剩這把火還燒著。"]],
        "3": [["lubu","……這是甕城。敵人一走進來，四面城牆上的弩就一起放箭，一個人都逃不出去。"],["lubu","吾守過這種城，也被人圍在裡面過，不管是哪一邊，滋味都不好受。"]],
        "4": [["lubu","……是白門樓。少掌櫃，吾不太想抬頭看樓上那塊匾。"],["player","不想上去的話，我們改天再來。"],["lubu","……不用改天。樓上那個人的步法吾很熟，所以吾一定要上去看看。"]],
        "deep": [["lubu","……帥案上沒有令箭，帳裡也沒有糧。吾以前待過這樣的中軍帳。"],["lubu","吾到現在還記得，沒有糧的時候，兵是用什麼眼神看主帥的。"]],
      },
      xia: {
        "1": [["lubu","仙島！吾要在這裡插上「雲來」的大旗！"],["player","你哪裡來的旗？"],["lubu","吾把晾在後院的桌布帶來了！"]],
        "2": [["lubu","這裡的桃子有拳頭那麼大！吾要一口氣吃十顆！"],["lubu","……赤兔也愛吃甜的。少掌櫃，吾可以帶幾顆回去嗎？"]],
        "3": [["lubu","好威風的水！像一面大旗從天上掛下來！"],["lubu","這石階鑿在水邊，滑得很！少掌櫃，汝抓好吾的披風再走！"]],
        "4": [["lubu","居然把亭子蓋在雲上面！仙人真是會享福！"],["lubu","……池子裡有一條很長的東西在游。哈哈哈！吾還沒有跟水裡的東西打過架！"]],
        "deep": [["lubu","這麼大的一座殿，裡面竟然一個人都沒有！連個奉茶的人都沒留下！"],["player","你想坐在上面那張椅子上嗎？"],["lubu","哼，坐在那種地方，連要盛第二碗飯都沒有人聽得到！吾坐客棧靠門的那一桌就好！"]],
      },
      guixu: {
        "1": [["lubu","這裡有這麼多船！全部湊起來，都不只一支水軍了！"],["lubu","……可惜全都是沉船，一根根桅杆看起來就像墓碑。少掌櫃，吾本來就不喜歡打水戰。"]],
        "2": [["lubu","吾的雉雞翎怎麼全飄起來了！"],["player","飄起來滿好看的，你現在看起來像一隻孔雀。"],["lubu","……吾是猛虎！不是孔雀！"]],
        "3": [["lubu","這麼大一條魚，要是牠活著的時候讓吾遇上就好了！"],["player","你要跟牠打架嗎？"],["lubu","打贏了就烤起來，夠全軍吃一個月！打輸了……那就換牠吃一頓！"]],
        "4": [["lubu","居然有人獨自守著這座孤塔，連個換班的人都沒有！"],["lubu","這份耐性，吾是比不上的。……吾當年連一座城都沒有守住。"],["lubu","漩渦底下有個東西在翻身，看起來個頭不小！"]],
        "deep": [["lubu","……這地方，連吾這麼大的嗓門都傳不遠！"],["lubu","……吾才不怕！吾只是覺得，汝還是走在吾後面比較好。"]],
      },
      jing: {
        "1": [["lubu","鏡子裡全是吾！一、二、三……好一支呂布軍！"],["lubu","……可是有幾個吾穿的鎧甲不一樣，打的旗號也不一樣。吾不想再看下去了。"]],
        "2": [["lubu","裡面那個倒吊著的跑堂……難道是吾？"],["lubu","哼，他一個盤子都沒摔！一定是假的！"],["player","這個判斷方法很可靠。"]],
        "3": [["lubu","……台上演的，都是當年該說卻沒說出口的話。吾也有幾句，已經欠了很久。"]],
        "4": [["lubu","哼，「如果」！吾也想過，如果那時候沒有換旗、如果有聽別人的勸。……可是想這些也沒有用了。"],["player","走吧，回去吃飯。"],["lubu","……嗯。今天吃三碗。"]],
        "deep": [["lubu","白茫茫一片！吾連自己的影子都找不到！"],["lubu","少掌櫃，汝快說一遍，吾是誰！"],["player","雲來客棧的跑堂，盤子摔最多的那一個。"],["lubu","……對！那個摔最多盤子的跑堂就是吾！"]],
      },
      yunque: {
        "1": [["lubu","哈哈哈！吾到天上來了！"],["lubu","每一級都放著一盞燈？吾要把它們全部點起來！"],["player","一千盞，你要點到什麼時候？"],["lubu","……那吾只點最上面那一盞！"]],
        "2": [["lubu","柱子上纏著閃電！好！這才配得上吾的戟！"],["lubu","桌上還擺著一盤沒下完的棋？……這一步分明就該衝過去！到底是誰下得這麼慢！"]],
        "3": [["lubu","這些漏壺滴滴答答的，聽得吾都想打瞌睡了！"],["player","你剛剛頭點了一下。"],["lubu","吾是在點頭！吾覺得這些壺……做得很好！"]],
        "4": [["lubu","樓頂這個木架，吾一戟就能挑下來！……不能挑？好吧。"],["player","那木架擦得一塵不染，八成是樓裡守夜人的傢伙，別給挑壞了。"],["lubu","吾只是伸手摸了一下！並沒有真的把它挑下來！"]],
      },
      jie: {
        "1": [["lubu","這個早晨吾吃過同一碗飯，還添了三次！……怎麼肚子還是餓的？"],["player","看這扇門後面，是客棧開張那天。"],["lubu","哈哈哈！汝打破了一個碗！每一扇門後面都打破一次！原來不只有吾！"]],
        "2": [["lubu","好長的桌子！這麼多客人，吾一個人端不完！"],["lubu","……奇怪，這裡沒有人催菜，也沒有人罵吾上錯桌。吾不喜歡這樣的宴席。"]],
        "3": [["lubu","封面上沒有字，那吾怎麼知道哪一本在寫吾！"],["player","你一本一本翻開來看啊。"],["lubu","……有了！這一本寫吾摔了盤子！這一本也是！……哼，寫書的人眼睛有問題！"]],
        "4": [["player","三號桌的客人，要兩碗麵……啊，我說習慣了。"],["lubu","……來了！兩碗麵！"],["lubu","……沒有人。少掌櫃，吾不想待在這種客棧。"]],
        "5": [["lubu","好大一座沙漏！少掌櫃，砂流完了以後會怎麼樣？"],["player","我也不知道，所以我們才要上去看個清楚。"],["lubu","好！不管怎麼樣，吾這次不換地方了！吾跟著汝走！"]],
      },
    },
    yaoguang: {
      market: {
        "gate": [["yaoguang","{P}，那間小小的廟裡坐著一個白鬍子老爺爺。我在天上，怎麼從來沒見過他？"],["player","那是土地公。他不住天上，一直待在村子裡，保佑這一帶平平安安的。"],["yaoguang","一直待在這麼小的廟裡呀……那晚上風這麼大，他會不會冷？"]],   // v159：村口第一次同行
        "dock": [["yaoguang","{P}，這些船都是半夜才回來的。船上的人不睏嗎？"],["player","打魚的人要趁天亮以前，把魚送到魚行去。"],["yaoguang","那我們早上吃的魚，就是他們半夜打的？……那我要過去跟他們說謝謝。"]],   // v159：碼頭第一次同行
        "1": [["yaoguang","從天上看，這裡是一團暖暖的橘色光點。原來裡面有這麼多好吃的！"],["yaoguang","{P}，那一串紅紅亮亮的是什麼？是把小星星串起來了嗎？"],["player","那是糖葫蘆。我買一串給妳，吃了就知道。"]],
      },
      river: {
        "1": [["yaoguang","星星掉進河裡了……不對，是天上的姊姊們在照鏡子。"],["yaoguang","{P}，我用手去撈，她們就碎掉了。等一下會自己好嗎？"],["player","會的，等水不動了，她們就會自己好。妳順便幫我撈兩隻蝦上來吧。"]],
      },
      quarry: {
        "1": [["yaoguang","再往下走就是地底了吧，看起來好黑……可是有你們在我身邊，我就不怕了。"],["yaoguang","{P}，這些石頭被月亮照得白白的，有點像我們那邊的地面。"]],
        "2": [["yaoguang","{P}，那台小車停在這裡多久了呀？它好像還在等人來推。"],["player","礦工們已經收工很多年了，他們不會再回來推它了。"],["yaoguang","……那我來推它一下好不好？我只推一下就好。"]],
        "3": [["yaoguang","蘑菇會發藍光耶。它們也是掉下來的星星嗎？"],["yaoguang","這條河沒有聲音，我分不出哪邊是水。{P}，你走前面好不好？"]],
        "4": [["yaoguang","好亮呀。原來地底下也有自己的星空。"],["player","這是水晶，可以敲一點回去賣錢。"],["yaoguang","……{P}，敲下來的時候它們會痛嗎？那我們敲小塊一點的就好。"]],
        "5": [["yaoguang","{P}，這裡好熱，像站在太陽姊姊旁邊。"],["yaoguang","那些黑黑尖尖的石頭排得好整齊，像誰的牙齒。裡面是不是住著什麼？"]],
        "deep": [["yaoguang","{P}，中間那塊紅紅的石頭，好像一顆掉下來很久、還沒有涼掉的星星。"],["yaoguang","岩漿一上一下地動，好像有什麼東西在底下呼吸。"]],
      },
      tomb: {
        "1": [["yaoguang","這裡的魂魄好孤單……我替它們點一盞星光吧。"],["player","點太亮了，會不會把它們吵醒？"],["yaoguang","那我點小小的一顆，跟螢火蟲一樣小。"]],
        "2": [["yaoguang","樹把月亮遮住了，我看不到姊姊們。"],["player","妳要是會怕的話，可以拉著我的袖子走。"],["yaoguang","……那我拉著喔。{P}，姊姊們看不到我的時候，你要看著我。"]],
        "3": [["yaoguang","那些小小的火是什麼？它們飄得好慢。"],["player","那是鬼火，妳別跟著它們走。"],["yaoguang","我不跟著走。……{P}，那我可以對它們揮揮手嗎？"]],
        "4": [["yaoguang","月亮變成紅色了。在天上的時候，我沒看過它這個樣子。"],["yaoguang","{P}，烏鴉叫得好大聲，牠們是在趕我們走嗎？"]],
        "5": [["yaoguang","石頭做的人和馬站了好久好久，都沒有人跟他們說「辛苦了」。"],["yaoguang","{P}，「辛苦了」是這樣用的，對嗎？"],["player","對，是這樣用的。不過他們是石頭做的，聽不到妳說的話。"]],
        "6": [["yaoguang","我第一次看到綠色的火。……{P}，那個大箱子裡睡著誰呀？"],["yaoguang","他一個人睡這麼大的房間，會不會怕黑呀？"]],
        "deep": [["yaoguang","天上的船是順著星星走的。這一艘對著的方向，一顆星星也沒有。"],["yaoguang","{P}，搭上去的人，會不會找不到回家的路呀？"]],
      },
      fox: {
        "1": [["yaoguang","狐狸們在看我……牠們知道我是從天上來的嗎？"],["player","也可能是在看我們有沒有帶吃的。"],["yaoguang","那我把這包糖分給牠們。……{P}，狐狸可以吃糖嗎？"]],
        "2": [["yaoguang","霧這麼白，我看不到星星，就不知道方向了。"],["yaoguang","{P}，你不要走太快好不好？"]],
        "3": [["yaoguang","藍色的火浮在水上，好漂亮呀。"],["yaoguang","溪水亮得像把銀河倒進來了。{P}，我可以蹲下來看一下嗎？"]],
        "4": [["yaoguang","{P}，月亮好大，大到我有點不敢抬頭。"],["yaoguang","這些小小的石狐狸下面，都睡著一隻狐狸嗎？白色的花開得好安靜。"]],
        "5": [["yaoguang","{P}，樹上綁了好多紅繩子，每一條都是一個願望嗎？"],["player","差不多是這個意思。妳也想綁一條嗎？"],["yaoguang","……以前都是別人對著我許願，我不知道自己也可以許。"]],
        "deep": [["yaoguang","{P}你看，雪有六個角，每一片都不一樣。"],["player","妳在天上沒有看過雪嗎？"],["yaoguang","看過呀，可是都是從上面看的。我不知道它落在手上會化掉。"]],
      },
      mech: {
        "1": [["yaoguang","這些齒輪跟天上的星宿一樣，按著規矩轉個不停。"],["yaoguang","地板會「喀」一聲陷下去耶。{P}，我再踩一次好不好？"],["player","不好，要是踩錯了地方，會有箭飛出來的。"]],
        "2": [["yaoguang","天花板上的大輪子轉得好慢，跟北斗繞一圈差不多慢。"],["yaoguang","{P}，兩邊的銅人都不說話，他們是在排隊嗎？"]],
        "3": [["yaoguang","{P}，原來整座地宮都是這條河在推呀。"],["yaoguang","天上沒有水車，我們是自己轉的。……自己轉比較累喔。"]],
        "4": [["yaoguang","圖紙的角落畫了好多小星星。他熬夜的時候，也會抬頭看天上嗎？"],["yaoguang","{P}，那時候我還在天上。說不定我看過他的燈。"]],
        "deep": [["yaoguang","{P}，那個位子在等誰呀？"],["player","我也不知道。妳想坐坐看嗎？"],["yaoguang","不想。坐上去就不能亂跑了，我才剛學會怎麼在地上走路呢。"]],
      },
      sword: {
        "1": [["yaoguang","{P}，這座山從天上看得到喔。白白的，像一柄插在地上的劍。"],["yaoguang","每次從雲上看下來，我都在想，是誰把它插在這裡的呀。"]],
        "2": [["yaoguang","坑裡插了好多好多劍。{P}，下面的霧裡有聲音，是誰在唱歌嗎？"],["player","不是有人在唱歌，那是坑裡的劍自己在響。"],["yaoguang","劍也會想說話呀……"]],
        "3": [["yaoguang","水好冰。水底那一層亮亮的，都是斷掉的劍嗎？"],["player","嗯，都是斷了才放進來的。"],["yaoguang","那它們在水裡，晚上看得到星星。……{P}，這樣很好。"]],
        "4": [["yaoguang","在天上的時候，每天晚上都有一道很細的光，從這裡朝我飛過來。"],["yaoguang","我一直不知道那道光是什麼。……今天它離我好近。"],["player","妳一直在發抖，我們要不要先回去？"],["yaoguang","不要回去。{P}，我想知道那道光是誰。"]],
        "deep": [["yaoguang","{P}，這裡看不到天。"],["player","我們在很底下，當然看不到。"],["yaoguang","嗯。我只是想跟姊姊們說一聲，我很好，叫她們不要擔心。"]],
      },
      star: {
        "1": [["yaoguang","……這裡是我墜落的地方。好懷念，又有點害怕。"],["yaoguang","燈籠裡燒的是星光，是我們那邊的光。"],["player","妳是不是想家了？"],["yaoguang","……有一點。可是台階這麼長，我現在比較想跟{P}一起走。"]],
        "2": [["yaoguang","這個坑是我砸出來的嗎……對不起。"],["player","妳是在跟湖道歉嗎？"],["yaoguang","嗯。不過{P}你看，它現在裝了好多星星，應該沒有生我的氣。"]],
        "3": [["yaoguang","{P}，腳底下是銀河耶。以前我都是從上面看它的。"],["player","妳看得到妳以前的家嗎？"],["yaoguang","看得到。第七個位子，現在是黑的。……沒關係，我知道我在這裡。"]],
        "4": [["yaoguang","渾天儀還在轉。上面第七個位置是空的，那裡本來是我的位置。"],["yaoguang","……姊姊們一定看得到我站在這裡。"],["yaoguang","{P}，你站我旁邊好不好？這樣她們就知道我不是一個人。"]],
        "deep": [["yaoguang","{P}，我掉下來的那天，好像聽到過什麼在叫。……叫得很難過。"]],
      },
      hulao: {
        "1": [["yaoguang","一千年前的那場仗，天上的星星都在看。大家都哭了。"],["yaoguang","{P}，旗子破成這樣還插著，是因為沒有人跟它說可以休息了嗎？"]],
        "2": [["yaoguang","{P}，原來這把火已經燒了一千年呀。"],["yaoguang","從天上看它是一個小紅點，我一直以為是哪顆迷路的星星。"]],
        "3": [["yaoguang","這裡只看得到一小塊天空，姊姊們全都不見了。"],["player","這叫甕城，進來的人很難出去。"],["yaoguang","……{P}，那我們為什麼要進來呀？"]],
        "4": [["yaoguang","{P}，樓上那個人，影子好長，都蓋到我們腳邊來了。"],["yaoguang","一個人在月亮下面練了這麼久，他是在等誰來看嗎？"]],
        "deep": [["yaoguang","桌子上什麼都沒有。{P}，打仗的人不用吃飯嗎？"],["yaoguang","……從天上看下來，營火都小小的，很漂亮。我不知道底下的人是餓著肚子點的。"]],
      },
      xia: {
        "1": [["yaoguang","我在天上看著這座島好久好久……{P}，我今天終於踩到它的沙子了！"],["yaoguang","沙子是暖的，浪是桃紅色的。跟我記得的顏色一樣，太好了。"],["player","妳記得航路就很厲害了，居然連顏色都記得。"]],
        "2": [["yaoguang","桃子長在雲上面耶，好大一顆。"],["yaoguang","{P}，我可以摘一顆嗎？「不問自取」是不好的意思，對不對？"],["player","對，是不好的意思。不過這裡沒有主人可以問，妳就摘一顆吧。"]],
        "3": [["yaoguang","石階好滑，{P}，你牽著我好不好？"],["player","好，抓緊了。"],["yaoguang","嗯！……我以前看人家手牽手走路，還以為是怕對方跑掉。原來不是呀。"]],
        "4": [["yaoguang","池子邊的仙芝會發光，像一小盞一小盞的燈。"],["yaoguang","姊姊們說過這裡的水很甜。……{P}，我想嚐一口，可是池子裡的那一位在看我。"]],
        "deep": [["yaoguang","屋頂開了一個圓圓的洞，霞光剛好照在正中間。"],["yaoguang","這裡本來有琴聲的，我在天上聽過好多年。……{P}，我每天都會等它開始。後來有一天，就沒有了。"]],
      },
      guixu: {
        "1": [["yaoguang","海水全往洞底掉下去了，好像星河倒進深淵裡一樣……可是這裡太暗了，我比較想回客棧。"]],
        "2": [["yaoguang","宮殿掛在頭頂上，我分不清楚哪邊是天了。"],["yaoguang","{P}，星星不會頭暈，可是我現在會。"]],
        "3": [["yaoguang","{P}，好大的骨頭。牠活著的時候，一定比我們的客棧大很多。"],["yaoguang","海藻在骨頭縫裡發光，像有人替牠點了燈。"]],
        "4": [["yaoguang","這盞燈，從天上往下看，是海上唯一不會眨眼的光。"],["yaoguang","{P}，原來在底下看，它這麼高呀。我以前都只看到小小的一點，還以為是哪個姊姊掉下去了。"]],
        "deep": [["yaoguang","好安靜，比天上還安靜。"],["yaoguang","這裡一顆星星都看不到。……沒關係，{P}，我自己會發光，你跟著我走。"]],
      },
      jing: {
        "1": [["yaoguang","鏡子裡有好多個我。有的在天上發亮，有的蹲在客棧啃糖葫蘆。"],["yaoguang","……哪一個才是會被叫名字的那一個？"],["player","瑤光。我叫的就是妳這一個。"],["yaoguang","……嗯，是我。謝謝你，{P}。"]],
        "2": [["yaoguang","那間客棧裡面，沒有粥的味道。"],["yaoguang","{P}，我聞得出來，那不是家。"]],
        "3": [["yaoguang","想說的話要早一點說。{P}，我記住了。"],["player","那妳現在有什麼想說的嗎？"],["yaoguang","有。……我餓了。"]],
        "4": [["yaoguang","{P}，如果那時候我沒有掉下來……不要，我不想知道那一邊是什麼樣子。"]],
        "deep": [["yaoguang","好白，什麼都沒有。在天上當光點的時候，就是這種感覺。"],["player","妳還好嗎？"],["yaoguang","……我捏了一下自己的臉，會痛耶。那就好，光點是不會痛的。"]],
      },
      yunque: {
        "1": [["yaoguang","每一級台階都放著一盞燈，可是都沒有亮。"],["yaoguang","{P}，我可以借它們一點星光嗎？……只借一下下，不會吵到別人的。"]],
        "2": [["yaoguang","柱子上纏著閃電，雷公伯伯今天好像很忙。"],["player","妳認識雷公？"],["yaoguang","認識呀。他嗓門很大，可是很怕打針。……{P}你不要跟他說是我說的。"]],
        "3": [["yaoguang","{P}，「漏刻」是用來數時間的，對嗎？"],["yaoguang","那乾掉的壺，是時間用完了嗎？"],["player","可能只是沒有人添水。"],["yaoguang","那我們也要記得添。客棧的那一只，今天換我去。"]],
        "4": [["yaoguang","……{P}，從這裡看星星好近。一個人看，應該會很冷。"],["player","現在有我們兩個。"],["yaoguang","嗯。所以我現在不冷，只有鼻子冷。"]],
      },
      jie: {
        "1": [["yaoguang","門後面那天是一月初一吧？{P}，那天我還在天上……可是我怎麼會記得門口的鞭炮聲？"]],
        "2": [["yaoguang","{P}，那邊有一碗粥還在冒煙。……它等了多久，怎麼都不會涼呢？"]],
        "3": [["yaoguang","這裡的書排得好長好長。"],["player","妳覺得裡面寫了什麼？"],["yaoguang","……{P}，大概寫了我每一次學會「打烊」是什麼意思吧。"]],
        "4": [["yaoguang","桌子擦得好乾淨。"],["yaoguang","{P}，有人一直在等我們回來呀。等人有一點苦，我知道。"]],
        "5": [["yaoguang","天上看不到這個地方。我以前一直以為，每一年都是新的。"],["yaoguang","{P}，要是又重來一次，大家還會叫我的名字嗎？"],["player","會的。不管重來幾次，大家都會叫妳的名字。"]],
      },
    },
    baizhi: {
      market: {
        "gate": [["baizhi","榕樹下那幾位老人家，這個時辰還睡不著。"],["baizhi","年紀大了，晚上睡不好是常有的事。我明天抓幾帖酸棗仁湯的藥帶過來，比坐在這裡吹風有用。"],["player","那妳現在不過去跟他們說？"],["baizhi","現在過去，他們只會拉著我聊到天亮。明天再來。"]],   // v159：村口第一次同行
        "dock": [["baizhi","你看那幾個船家，手指關節都腫了。整夜泡在冷水裡，濕氣都積到骨頭裡去了。"],["baizhi","我回去配一罐藥酒，讓他們收工以後擦一擦。錢就不收了，他們拿魚來換就好。"],["player","妳這樣做生意，不會虧本嗎？"],["baizhi","不會。魚拿來燉湯，大家都補到了。"]],   // v159：碼頭第一次同行
        "1": [["baizhi","夜市的藥攤，十個裡面有九個在賣假藥，我過去看看他們賣什麼。"],["baizhi","你看那一攤的「千年人參」，其實是拿蘿蔔乾染了顏色做的。"],["player","那妳要當場拆穿他嗎？"],["baizhi","我不拆穿他。我去跟他買一根，再告訴他那種染料吃了會傷肝。"]],
      },
      river: {
        "1": [["baizhi","溪邊長著車前草和魚腥草，都是用得上的藥草，我採一點帶回去。"],["baizhi","你把鞋子脫了再下水。要是鞋子泡濕了害你著涼，我可不幫你治。"],["player","我只是想撈兩隻蝦。"]],
      },
      quarry: {
        "1": [["baizhi","再往下走濕氣會很重，回去以後每個人都要喝一碗薑湯，誰都不准不喝。"],["baizhi","石料的邊角很利，手要是劃破了就馬上跟我講，不要自己吸一吸就算了。"]],
        "2": [["baizhi","這裡的灰很細，大家拿塊布把口鼻掩一下，不要大口吸氣。"],["baizhi","礦車上還放著水壺。當年的礦工肺都不好，這種地方待久了會咳血。"]],
        "3": [["baizhi","這裡濕氣重，誰的膝蓋會痠，先跟我說。"],["player","我們才走沒幾步。"],["baizhi","等你走到痠了才講，就得有人把你揹出去了。"]],
        "4": [["baizhi","水晶自己會發光，所以這裡不用點火把，大家可以少吸一點煙。"],["baizhi","紫水晶磨成粉能安神，我敲一小塊帶回去。這是要拿來入藥的，你不要用那種眼神看我。"],["player","我可是什麼都沒說啊。"]],
        "5": [["baizhi","這裡的熱氣很重，每個人都要喝水，而且現在就喝。"],["baizhi","如果臉發紅卻不流汗，那就是中暑的前兆，有這種感覺要立刻跟我說。"]],
        "deep": [["baizhi","這裡的空氣會燙傷喉嚨，大家用濕布把口鼻掩住。"],["baizhi","剛才這句話，我好像站在同一個位置說過一次。算了，你先把口鼻掩好再說。"]],
      },
      tomb: {
        "1": [["baizhi","屍氣很傷身體，大家各含一顆藥丸再進去。放心，這次的藥丸是甜的。"],["baizhi","霧裡看不清腳下，墓碑又都是歪的，小心不要扭到腳。"],["player","真的是甜的啊。妳以前給我的藥丸明明都是苦的。"]],
        "2": [["baizhi","這種林子底下全是爛葉子，踩下去以前先試一試，別一腳陷進去。"],["player","我的心跳得有點快。"],["baizhi","正常的。把呼吸放慢，跟著我，吸氣，吐氣。"]],
        "3": [["baizhi","這座墳好大。不過生前再有錢，生了病，還是要跟大家喝一樣苦的藥。"],["player","有錢人不能喝甜一點的嗎？"],["baizhi","不能。加了糖，藥效會變差。"]],
        "4": [["baizhi","這裡埋的多半是沒有家人來收的人。瘟疫那年，我們村外也有這樣一片土丘。"],["baizhi","我們走吧。我沒事，我剛剛替自己把過脈，脈很穩。"],["player","妳自己把的脈不算數。"]],
        "5": [["baizhi","墓道不通風。如果火把越燒越小，就是氣不夠了，要馬上退出來。"],["baizhi","石人石馬排得這麼整齊，看來這位將軍生前是個很講規矩的人。"]],
        "6": [["baizhi","這裡的火是綠色的，那種煙不能多吸，大家不要站在下風的地方。"],["baizhi","棺材那麼大……裡面不管是什麼，都不是我能治的了。"]],
        "deep": [["baizhi","我送過很多病人，每一次都只能送到門口。……原來門口再過去，是這個樣子。"]],
      },
      fox: {
        "1": [["baizhi","這裡的靈草長得好茂盛……原來狐仙也懂得種藥。"],["baizhi","石燈籠旁邊那一叢是夜交藤，可以用來治失眠。"],["player","妳是來探險的還是來採藥的？"],["baizhi","兩樣都是。你最近睡得不好，所以這些夜交藤是替你採的。"]],
        "2": [["baizhi","霧太濃了，肺比較弱的人會喘。大家一個跟著一個，把手搭在前面的人肩膀上走。"],["player","那我搭誰的肩膀？"],["baizhi","搭我的。你的手怎麼這麼冰？回去喝薑湯。"]],
        "3": [["baizhi","狐火不燙，可是不要盯著看太久，眼睛會花。"],["baizhi","我才看了一會兒，現在看你，臉上還有三個藍點在晃。"]],
        "4": [["baizhi","彼岸花整株都有毒，你們誰都不准摘。"],["player","有毒的花，為什麼要種在墳前面？"],["baizhi","有毒，野獸才不會來刨土。種花的那個人很細心。"]],
        "5": [["baizhi","神木的樹皮被剝過，是拿去入藥的。剝得很小心，沒有傷到樹。"],["baizhi","住在這裡的那一位很懂藥，希望對方也是個講道理的。"]],
        "deep": [["baizhi","雪下得這麼密，手腳凍傷了自己也不會發現，所以大家互相看一下對方的指尖。"],["player","我的指尖有一點白。"],["baizhi","我的手套給你戴。不准推來推去，再推下去，兩個人的手都要凍壞了。"]],
      },
      mech: {
        "1": [["baizhi","這裡全是銅和齒輪，它們不會受傷，我的醫術派不上用場呢。"],["baizhi","這裡的石板會陷下去，腳踝有舊傷的人請走在我後面。"]],
        "2": [["baizhi","這兩排銅人，關節的位置跟人一模一樣。"],["baizhi","造這些銅人的人很懂骨頭，我有點想拆一個下來看看裡面。"],["player","大夫，那個叫破壞古蹟。"]],
        "3": [["baizhi","水氣加上機油的味道，聞久了會頭痛。"],["baizhi","這座水車轉了三百年都沒有停過。人的心臟也是這樣，一輩子都在跳，沒有休息過。"]],
        "4": [["baizhi","工作台底下有一堆藥渣。這裡以前有人長年在吃藥。"],["baizhi","不是他自己吃的，這個方子是給女人補氣血的。……他是一邊照顧人，一邊做這些東西的。"]],
        "deep": [["baizhi","所有的齒輪都朝著這裡轉，像血都流回心臟。"],["player","那這裡就是它的心？"],["baizhi","嗯，跳得很穩，比你的還穩。……你昨天是不是又沒有睡飽？"]],
      },
      sword: {
        "1": [["baizhi","到處都是劍傷的痕跡……埋在這裡的人，生前都受過很重的傷。"],["baizhi","山道結冰了，在這裡摔一跤比挨一劍還麻煩，每一步都踩穩了再走。"]],
        "2": [["baizhi","坑底有劍在響，那個聲音聽久了會耳鳴，你不要一直探頭下去聽。"],["player","妳連這個都要管？"],["baizhi","當然要管。你要是掉下去了，得把你背上來的人是我。"]],
        "3": [["baizhi","池子裡的水這麼冷，誰都不准碰，就算只是洗手也不行。"],["player","我剛剛好像……沒有，沒事。"],["baizhi","你把手伸出來給我看。"]],
        "4": [["baizhi","崖邊的風很大，空氣又稀薄，大家往裡面站一點。"],["player","可是上面看起來很漂亮。"],["baizhi","漂亮也只能看一會兒。你的嘴唇已經沒有顏色了。"]],
        "deep": [["baizhi","這些劍的劍尖全部朝上，在這裡跌倒會被刺穿，所以大家慢慢走。"],["baizhi","要是真的踩到了，先不要自己拔，叫我。"]],
      },
      star: {
        "1": [["baizhi","高的地方空氣比較稀薄，大家慢慢呼吸。如果頭暈就跟我說。"]],
        "2": [["baizhi","湖水是涼的，不過很乾淨。你走了一整天，把腳泡一泡再走。"],["player","大家都在看風景，我在泡腳，不太好看吧？"],["baizhi","我是大夫，我說泡就泡。"]],
        "3": [["baizhi","這條棧道沒有欄杆，怕高的人就看著前面走，不要看腳下。"],["player","可是腳下就是一整條銀河啊。"],["baizhi","所以我才叫你不要看。"]],
        "4": [["baizhi","這裡的空氣最稀薄，要是嘴唇發紫了就坐下來休息，不要硬撐。"],["player","我沒有硬撐，我是看呆了。"],["baizhi","看呆了也要記得呼吸。"]],
        "deep": [["baizhi","{P}，把袖子捲起來。剛才那段石頭很利，你劃破了，沒有說。"],["player","……妳怎麼知道的？"],["baizhi","石頭上有血，是新的。"]],
      },
      hulao: {
        "1": [["baizhi","這裡的土裡混著碎骨……我替他們唸一段平安經吧。"],["baizhi","已經一千年了，連一個來收屍的人都沒有。"]],
        "2": [["baizhi","這把火燒了一千年，煙還是一樣嗆，大家把口鼻掩住。"],["baizhi","當年守在這裡的人，眼睛應該都被燻壞了。"]],
        "3": [["baizhi","這裡只有一個門，要是有人受傷了，根本抬不出去。"],["baizhi","打仗的時候，這種地方最缺的不是兵，是大夫。"],["player","所以我才會帶妳這位大夫一起來啊。"]],
        "4": [["baizhi","樓上那個人影的動作沒有一點多餘，肩膀卻一直是緊的。"],["baizhi","繃了一千年的人，我沒有見過，也不知道要從哪裡治起。"]],
        "deep": [["baizhi","帳角堆的是樹皮，上面有牙印。……他們連這個都吃過了。"]],
      },
      xia: {
        "1": [["baizhi","醫書上說，這座島長著能救命的仙芝……我的手都在抖。"],["player","我還是第一次看到妳這麼興奮呢。"],["baizhi","……我沒有興奮，我只是走得比較快而已。"]],
        "2": [["baizhi","蟠桃補氣，可是性熱，一個人最多吃半顆。"],["player","一個人才能吃半顆嗎？"],["baizhi","你想流鼻血的話，可以吃一整顆試試。"]],
        "3": [["baizhi","水氣裡帶著霞光，吸進去胸口是暖的。"],["baizhi","石階很滑。我藥箱裡的跌打膏只剩兩帖，你們省著點摔。"]],
        "4": [["baizhi","玉髓仙芝……真的有，而且在池邊長了一整圈。"],["player","這麼多，不多採一點嗎？"],["baizhi","我只採三株，夠用就好。剩下的，要留給下一個跑到這裡來的大夫。"]],
        "deep": [["baizhi","殿裡一個人也沒有，地上卻沒有灰。"],["player","這樣不是很乾淨嗎？"],["baizhi","太乾淨了。連一根頭髮、一塊點心渣都沒有，不像有人在這裡生活過。"]],
      },
      guixu: {
        "1": [["baizhi","海邊的濕氣很重，回去以後每個人都要喝一碗薑湯。"],["baizhi","船艙裡還亮著燈。如果裡面有人，我得去看一眼。"],["player","那不是活人點的燈。"],["baizhi","我知道那不是活人點的，可是我還是要進去看一眼。"]],
        "2": [["baizhi","在這種地方，人的血氣也會跟著往頭上衝，如果覺得頭脹就跟我說。"],["baizhi","不過這裡的珊瑚燈倒是很好看。"]],
        "3": [["baizhi","這副肋骨沒有斷過，牠是老死的。"],["baizhi","能平平安安活到老，在哪裡都算是福氣。"]],
        "4": [["baizhi","一個人長年守在這種濕氣重的海塔上，關節一定受寒了。真遇上了，我得替她配一帖祛濕的藥。"],["player","妳不管走到哪裡，第一個念頭都是替人配藥。"],["baizhi","有病就要治啊。……漩渦底下有個東西在動，我們先不要驚動牠。"]],
        "deep": [["baizhi","你走慢一點，耳朵會痛就跟我說。下到這麼深，最先受不了的是耳朵。"]],
      },
      jing: {
        "1": [["baizhi","鏡子裡有一個我沒救回來的病人。……做大夫的，都有這麼一面鏡子。"],["player","要不要先休息一下？"],["baizhi","不用。我每年都會想他一次，今年只是提早了。"],["player","原來妳也會開玩笑。"]],
        "2": [["baizhi","這是倒過來的桃溪鎮，連鎮東那戶人家的門都跟真的一模一樣。"],["baizhi","客棧門口掛著我的義診牌，不過牌子上的字是反的。"]],
        "3": [["baizhi","我不看了。有些話我還沒有準備好要聽。"],["player","那我們走快一點。"]],
        "4": [["baizhi","鏡子在說「如果那時候我早一天回來」。"],["baizhi","……這句話我自己講了很多年，不用鏡子來替我講。"]],
        "deep": [["baizhi","這裡太白了，看久了眼睛會痛，大家瞇著眼睛走。"],["baizhi","就算想不起自己的樣子也沒關係，只要記得手上要做的事就好了。"]],
      },
      yunque: {
        "1": [["baizhi","這裡比摘星台還高，要是喘不過氣就停下來休息。硬要逞強的人，我是不治的。"],["player","我沒有逞強。"],["baizhi","你的耳朵都白了。坐下，喝兩口水，數到一百再站起來。"]],
        "2": [["baizhi","等一下打雷的時候，你不要去扶柱子。"],["player","柱子上就纏著閃電，誰會去扶。"],["baizhi","你就是會去扶，所以我才先跟你講。"]],
        "3": [["baizhi","好像一屋子病人裡，只剩幾個還有脈。"],["baizhi","這幾只滴得很穩，表示照顧的人每天都很準時。……這種人，自己通常都沒有好好睡。"]],
        "4": [["baizhi","每天爬這麼多台階上來，膝蓋一定不好。"],["player","妳在說誰？"],["baizhi","不知道，可是木架下面的地板都踩凹了。……我留一帖膏藥在這裡。"]],
      },
      jie: {
        "1": [["baizhi","這帖藥我開過，是同一個方子，也是開給同一個人。可是他的病明明早就好了。"],["player","那這帖藥還要再吃嗎？"],["baizhi","不用。……不過我還是想再看看他的氣色，看完我才放心。"]],
        "2": [["baizhi","久坐傷腰，光看不吃傷胃。……我居然想一個一個去勸。"],["player","妳勸不動他們的。大夫，我們先走吧。"]],
        "3": [["baizhi","這就像沒有寫病人名字的病歷，這樣是不行的，會開錯藥。"],["player","那要寫上誰的名字？"],["baizhi","……每一本都要寫你的。每一本裡面，你都受傷了。"]],
        "4": [["baizhi","藥爐是冷的，我的藥櫃裡一味藥都沒有。"],["baizhi","桌子倒是有人在擦。……擦桌子的人，是不是一直都沒有睡？"]],
        "5": [["baizhi","病人問我還剩多久，我一向照實說。"],["baizhi","……這一次，我不想說。"],["player","那妳就不要說。我們一起去把它治好。"]],
      },
    },
    moyu: {
      market: {
        "gate": [["moyu","……狗只叫了兩聲就停了。回來的是村裡的人。"],["player","你連這個都聽得出來？"],["moyu","獵狗也是這樣，認得的人回來，叫兩聲就停了。要是一直叫，就是山裡有東西來了。"]],   // v159：村口第一次同行
        "dock": [["moyu","打魚的跟打獵的一樣，天還沒亮就要出門。"],["moyu","可是一網撒下去，大的小的都會撈起來。我打獵，小的都會放走。"],["player","你看，那個船家把小魚都丟回河裡了。"],["moyu","……嗯。那他是個好漁夫。"]],   // v159：碼頭第一次同行
        "1": [["moyu","這裡的人太多了。我在山裡待慣了，覺得這裡好吵。"],["moyu","那一攤烤串用的肉不新鮮。"],["player","你小聲一點，老闆在看我們。"]],
      },
      river: {
        "1": [["moyu","水邊有鹿的腳印。我們不要在這附近打獵，讓牠們好好喝水。"],["moyu","魚都躲在石頭下面，你把手放慢一點再去抓。"]],
      },
      quarry: {
        "1": [["moyu","下面坑道的回音會騙人，你們不要往回音傳來的方向走。"],["moyu","今晚的月亮夠亮，我們先把路看清楚再下去。"]],
        "2": [["moyu","頭上的木樑在響，我們走快一點。"],["moyu","礦車上積了灰，地上也沒有腳印，這裡已經很久沒有人來了。"]],
        "3": [["moyu","……岸邊有爪印，三趾的，是來喝水的。"],["moyu","牠喝完就走了，沒有停下來。這裡不能待太久。"]],
        "4": [["moyu","……這裡太亮了。"],["player","亮一點不是比較好走嗎？"],["moyu","我們看得到路，別的東西也一樣看得到我們。"]],
        "5": [["moyu","這裡的風是熱的，而且是從下面吹上來的。"],["moyu","山裡有這種地方，獵戶都會繞路。……今天沒辦法繞，那就走快一點。"]],
        "deep": [["moyu","……地上沒有腳印。"],["player","這麼燙，誰會走到這裡來？"],["moyu","有東西爬過去。牠很重，沒有腳印，只有肚子拖過的痕跡。"]],
      },
      tomb: {
        "1": [["moyu","我那時候就是在這附近被困住的……多虧你們救了我。"],["moyu","今天的霧比那天淡，不過你們還是跟緊我。"]],
        "2": [["moyu","……有東西在看我們。"],["moyu","牠在左邊的樹後面。……你們別回頭，照平常那樣走。"]],
        "3": [["moyu","鬼火往哪邊飄，就表示哪邊有風口。"],["moyu","你們不用怕，它只是火而已。"]],
        "4": [["moyu","烏鴉在叫，是因為牠們看到我們來了。"],["moyu","烏鴉吃腐肉，所以牠們在這裡不缺吃的。"]],
        "5": [["moyu","……這條墓道太深，火把照不到底。"],["player","你看得到前面嗎？"],["moyu","我看不到，但是聽得到。……前面是很空的一大片地方。"]],
        "6": [["moyu","……那個寶箱你們先別碰。"],["moyu","餌擺得太好看，底下一定有夾子。"]],
        "deep": [["moyu","狼老了，會自己走到林子最裡面。……人是搭船。"]],
      },
      fox: {
        "1": [["moyu","這裡的狐狸不怕人……我不能射牠們。牠們看我的樣子，像在看同伴。"],["moyu","這些燈籠在替我們引路。可以跟著走，但是要記住回頭的路。"]],
        "2": [["moyu","地上有狐狸的腳印，踩得很淺，都走在同一條線上。"],["player","跟著牠們走，就出得去嗎？"],["moyu","嗯。狐狸不會在自己家裡迷路。"]],
        "3": [["moyu","……魚都躲到石頭底下去了。這裡太亮，牠們不喜歡。"]],
        "4": [["moyu","這裡的月亮太大了，我們的影子被拉得很長。"],["moyu","……最後面那座墳後頭，蹲著一隻活的。別看牠，牠會怕。"]],
        "5": [["moyu","紅繩上有狐狸的味道，而且是很老的一隻狐狸。"],["moyu","這裡是牠的地方，我們才是闖進來的人。"]],
        "deep": [["moyu","……我不喜歡下大雪的山。"],["player","那我們要不要先回去？"],["moyu","……不用回去。這一次有你們跟我一起走。"]],
      },
      mech: {
        "1": [["moyu","這些機關沒有氣味，也不會留下腳印……獵人沒辦法追蹤它們。"],["moyu","這些石板踩了會陷下去，跟捕獸夾的踏板一樣。"]],
        "2": [["moyu","……這些銅人不會呼吸。"],["moyu","不呼吸的東西，我看不出它什麼時候要動。"]],
        "3": [["moyu","這裡的水聲太大了，別的聲音我都聽不到。"],["moyu","你們要說話，就靠近一點說。"]],
        "4": [["moyu","爐火還在燒。這裡的人要不是剛走，就是根本沒有走。"],["player","都三百年了，應該不是剛走。"],["moyu","……那就是人還沒走。"]],
        "deep": [["moyu","齒輪都朝著這裡，就像山裡的獸徑，每一條都通到同一個窩。"],["player","那窩裡的東西呢？"],["moyu","在。……只是牠還沒有動。"]],
      },
      sword: {
        "1": [["moyu","山頂的風向很亂，在這裡射箭很難。"],["moyu","看這些劍穗就知道風往哪邊吹，這個很好用。"]],
        "2": [["moyu","……風是從坑底往上吹的。這種坑，底下一定還有路。"],["player","你想下去看看？"],["moyu","不想。有聲音，沒有氣味，這種地方我不下去。"]],
        "3": [["moyu","天氣這麼冷，池子裡的水卻沒有結冰。"],["player","為什麼不會結冰？"],["moyu","……底下有泉眼。你看，中間那一塊的水在動。"]],
        "4": [["moyu","……崖邊的雪沒有人踩過。"],["moyu","可是我感覺得到，有人在這裡站了很久。"]],
        "deep": [["moyu","……這個聲音很吵。"],["moyu","風一吹會響。……有人從後面來，就聽不到腳步聲了。我走最後面。"]],
      },
      star: {
        "1": [["moyu","晚上在山頂守獵的時候，我也常這樣看星星。"],["moyu","這些台階太白了，我踩上去很不習慣。"]],
        "2": [["moyu","我爹教我認北斗找路。……在這裡用不上，到處都是星星。"],["player","北斗的第七顆現在就住在我們客棧裡喔。"],["moyu","……嗯。"]],
        "3": [["moyu","……腳下沒有東西可以踩。"],["player","你也會怕高？"],["moyu","我不怕高。我怕你一直往下看。"]],
        "4": [["moyu","……這裡有野獸的味道，而且是很大的一隻。"],["player","牠在看我們嗎？"],["moyu","牠早就在看了。從我們踏上第一階開始。"]],
        "deep": [["moyu","……石頭上這些都是爪痕。"],["moyu","牠有四隻爪，比熊還大。……而且牠抓這些石頭的時候很急。"]],
      },
      hulao: {
        "1": [["moyu","地上有野馬的蹄印……是一匹很大的紅馬留下的。"],["moyu","地上還有很多人的腳印，排得很整齊，不過都是很久以前留下的。"]],
        "2": [["moyu","夜裡生火是為了給人看的。……可是該來看的人一直沒有來。"]],
        "3": [["moyu","……這個地方是陷阱。"],["player","這個地方叫甕城。"],["moyu","那也是一樣的東西，都是把獵物趕進來，再從上面射。"]],
        "4": [["moyu","……樓上有人。"],["moyu","那個人的腳步很穩。遇到這種對手，獵戶是不會去惹的。"]],
        "deep": [["moyu","外面有挖過野菜的痕跡，挖了很多遍。……能吃的都挖完了。"]],
      },
      xia: {
        "1": [["moyu","這裡的鳥不怕人，還停在我的弓上……我把弓放下好了。"],["moyu","這裡的沙子很軟，留不住腳印。"]],
        "2": [["moyu","……這些桃樹居然長在雲上。"],["moyu","這些桃子很香，這裡的鳥吃得比我還好。"],["player","摘幾顆回去，你也吃得到。"]],
        "3": [["moyu","水聲很大。有人叫你們，會聽不到。"],["moyu","我走前面。看到我舉手，就停下來。"]],
        "4": [["moyu","牠的身體很長，正在水裡繞圈。……牠已經知道我們來了。"]],
        "deep": [["moyu","……這座殿裡沒有人，地上也沒有灰。"],["moyu","屋頂有破洞，鳥可以飛進來，可是這裡一隻鳥都沒有。"]],
      },
      guixu: {
        "1": [["moyu","這裡沒有樹，也沒有腳印，所以我在這裡什麼都追不到。"],["player","那邊的船艙有燈。"],["moyu","……不要過去。那個不是人點的。"]],
        "2": [["player","你的臉色不太好。"],["moyu","……我不太好。山裡的水不會這樣流。"]],
        "3": [["moyu","沒有刀痕，也沒有牙印。牠是自己游到這裡躺下的。"]],
        "4": [["moyu","……孤零零一座塔，卻一直有人點著燈。"],["moyu","我知道一個人守很久是什麼感覺。……要是有人從山下帶一點鹽上來，就會高興好幾天。"]],
        "deep": [["moyu","……在林子裡，鳥不叫的時候，就是有大的東西在附近。這裡也一樣。"]],
      },
      jing: {
        "1": [["moyu","鏡子裡是我爹的那把弓，弦還沒斷。……我知道那是假的。"],["player","要不要停下來看一會兒？"],["moyu","……不用。真的那一把，在我背上。"]],
        "2": [["moyu","山腳那間屋子也在，煙囪還冒著煙。……我不過去看了。"]],
        "3": [["moyu","……台上的人一直在講同一句話。"],["player","你聽得出台上的人是誰嗎？"],["moyu","……聽起來像我。那天我沒有跟我爹說「路上小心」。"]],
        "4": [["moyu","那天有人來敲門。我爹拿了弓就走，我沒有攔。"],["moyu","……我知道，就算我攔了，他也還是會去。"]],
        "deep": [["moyu","……這裡全是白的，就像大雪封山的時候。"],["moyu","……我做一個記號。這裡沒有樹，就綁在你手上。"],["player","一條繩子？"],["moyu","另一頭在我這裡。"]],
      },
      yunque: {
        "1": [["moyu","我爬過很多座山的山頂，可是比山頂還高的地方，我是第一次來。"],["moyu","台階上沒有灰，也沒有腳印。……有人在顧這條路，可是那個人不想讓別人知道。"]],
        "2": [["moyu","……要打雷了。"],["moyu","大家把弓和箭都放低，鐵做的東西也要離柱子遠一點。"]],
        "3": [["player","這個聲音會吵到你嗎？"],["moyu","不會吵。這個聲音像屋簷上的雪在融化，聽久了會想睡。"]],
        "4": [["moyu","地上的腳印，只有一個人的。……走得很輕，沒有一次走快過。"]],
      },
      jie: {
        "1": [["moyu","這裡的腳印是我的，踩了很多遍，每一遍都踩在同一個地方。"]],
        "2": [["player","你想坐下來吃一點嗎？"],["moyu","……我不想。一坐下去就走不了了。"]],
        "3": [["moyu","窗外的不是天，因為外面沒有風，也沒有鳥。"]],
        "4": [["moyu","門楣上有箭孔……那是我平常掛箭的位置。箭不在了。"]],
        "5": [["moyu","……這裡沒有風，也沒有腳印。"],["moyu","不過前面有東西。我走前面，你跟著我。"],["player","嗯，我們走。"]],
      },
    },
    aniu: {
      market: {
        "gate": [["aniu","少掌櫃，俺每個月寄回家的工錢，都是在這個牌坊底下交給驛差的。"],["aniu","順著這條驛道一直走，就會走到俺家。俺娘拿到錢，就知道俺在這邊過得好好的。"],["player","這個月的工錢寄了嗎？"],["aniu","寄了！俺還請驛差幫俺跟俺娘說，俺每天都吃五碗飯。"]],   // v159：村口第一次同行
        "dock": [["aniu","這裡就是俺以前上工的碼頭！從船上走到魚行要幾步，俺閉著眼睛都數得出來。"],["aniu","那邊扛米的大個子，是俺以前的搭檔。他一次扛兩袋，還是扛不過俺。"],["player","要不要過去跟他打聲招呼？"],["aniu","要！俺去幫他扛兩趟，順便打招呼。嘿嘿。"]],   // v159：碼頭第一次同行
        "1": [["aniu","少掌櫃，你想買什麼就儘管買，再多的東西俺都扛得動！"],["aniu","那邊的烤串好香……俺、俺只是聞一聞，不花錢！"],["player","那就買兩串吧，錢算我的。等一下還要靠你扛東西，你得先吃飽才行。"]],
      },
      river: {
        "1": [["aniu","俺小時候在河裡摸魚，一摸就是一下午。"],["aniu","摸到的都帶回家，俺娘會煮成一大鍋湯，弟弟妹妹搶著喝。"]],
      },
      quarry: {
        "1": [["aniu","這裡的石頭俺以前搬過！一塊就有一百斤重，俺一天要搬一百塊！"],["player","那一天總共是多少斤？"],["aniu","……這個俺不會算。反正加起來一定很多啦！嘿嘿。"]],
        "2": [["aniu","礦車還停在軌道上，車裡面的石頭也都沒有卸下來。"],["aniu","收工的時候不卸貨，工頭是會扣錢的，所以他們那時候一定走得很急。"]],
        "3": [["aniu","少掌櫃，這條河好奇怪。俺丟了一塊石頭下去，沒有撲通一聲。"],["player","說不定是太深了，聽不到。"],["aniu","……那俺走靠河這一邊，少掌櫃你走裡面。"]],
        "4": [["aniu","哇！整個山洞裡都是亮晶晶的石頭！"],["aniu","俺娘一輩子沒看過這麼漂亮的石頭，俺想撿一小塊帶回去給她。"]],
        "5": [["aniu","好、好熱！俺的草鞋底都快燙穿了！"],["aniu","少掌櫃你踩著俺的腳印走，俺踩過的地方比較不燙。"]],
        "deep": [["aniu","少掌櫃，俺的汗滴到地上，一下子就不見了。"],["aniu","俺要是在這裡上工，一天得喝十桶水。……俺娘一定會說，這種工錢咱們不賺。"]],
      },
      tomb: {
        "1": [["aniu","俺、俺不怕鬼……俺娘說，沒做虧心事，鬼就不會找上門。"],["player","那你抓著我的袖子做什麼？"],["aniu","俺、俺是怕少掌櫃走丟！"]],
        "2": [["aniu","少、少掌櫃，樹後面是不是有眼睛在看俺們？"],["aniu","還是讓俺走前面吧，俺的個子大，有什麼東西衝出來俺可以先擋著。"]],
        "3": [["aniu","這些墳比俺家的屋子還高。"],["aniu","俺爹的墳只有一個小土堆，俺每年回去都會把草拔乾淨。"]],
        "4": [["aniu","這裡連一塊墓碑都沒有，他們家裡的人來了要怎麼找啊。"],["aniu","烏鴉叫得俺心裡發慌，俺們走快一點好不好？"],["player","好，那我們就走快一點吧。"]],
        "5": [["aniu","這些石馬一匹少說也有幾千斤，當年是誰扛進來的？"],["player","我想這些石馬應該不是靠人扛進來的。"],["aniu","那俺就放心了，不然比扛東西，俺就輸給他們了。"]],
        "6": [["aniu","這、這麼大的棺材，裡面躺的人一定很高大。"],["aniu","那些寶箱俺不敢碰，俺娘說死人的東西不能亂拿。"]],
        "deep": [["aniu","俺在碼頭扛了那麼多年的貨，沒看過不載貨也不載人的船。"],["player","說不定它正載著，只是我們看不到。"],["aniu","……少掌櫃，俺們往後站一點好不好？"]],
      },
      fox: {
        "1": [["aniu","這片林子好黑……少掌櫃，讓俺走前面吧，就算有東西衝過來，也是先撞到俺。"],["aniu","咦，路邊的燈怎麼自己亮了？是、是誰點的啊？"]],
        "2": [["aniu","俺走最前面，每走一步就喊一聲，你們聽俺的聲音走！"],["player","好，你喊吧。"],["aniu","嘿咻！嘿咻！……少掌櫃，你們還在不在？"]],
        "3": [["aniu","溪水亮亮的好好看，俺妹妹看到一定會很高興。"],["player","那改天帶她來。"],["aniu","她怕狐狸。……俺回去畫給她看好了。"]],
        "4": [["aniu","月亮好大，比俺家的鍋蓋還大！"],["aniu","俺把扁擔扛高一點，才不會掃到人家種的花。"]],
        "5": [["aniu","樹上綁了好多紅繩子，是來許願的吧？"],["aniu","俺也想綁一條，求俺娘的病快點好。"],["player","回去的路上，我幫你找一條紅繩。"]],
        "deep": [["aniu","俺家鄉也會下雪。雪一下，弟弟妹妹就全擠到俺的被窩裡來。"],["player","那不是很擠嗎？"],["aniu","擠是擠，可是很暖啊！"]],
      },
      mech: {
        "1": [["aniu","聽說這裡的銅人搬東西比俺還快？……俺不服！"],["player","銅人又不用吃飯，你跟它們比什麼？"],["aniu","不用吃飯？……那俺不羨慕它們了。吃飯是一天裡最開心的事啊！"]],
        "2": [["aniu","天花板上的大輪子一直轉，看得俺頭都暈了。"],["player","那你低頭看路就好。"],["aniu","俺低頭看了，地板也在轉啊……"]],
        "3": [["aniu","這個水車有三層樓那麼高！"],["aniu","要是碼頭也有一個，俺們扛貨上船就不用爬跳板了。"]],
        "4": [["aniu","這爐子好大！俺在碼頭都沒看過這麼大的爐子。"],["aniu","做這個機關人的師傅，是不是去吃飯了啊？"],["player","如果他真的是去吃飯，那這頓飯也吃得太久了。"]],
        "deep": [["aniu","少掌櫃，俺的頭髮怎麼全都站起來了！"],["player","我的也是。"],["aniu","嘿嘿，少掌櫃看起來好像刺蝟！……俺是不是也很像？"]],
      },
      sword: {
        "1": [["aniu","這麼陡的山，以前背東西上來的人一定很辛苦。"],["player","你背著這麼多東西，會不會累？"],["aniu","不累！少掌櫃要是走不動了，就坐到俺的籮筐裡來！"]],
        "2": [["aniu","好、好多劍！這個坑到底有多深啊？"],["player","要不要丟一顆石頭下去，聽聽看多久才會到底？"],["aniu","不、不要啦，坑底下有聲音，萬一把什麼東西吵醒了怎麼辦……"]],
        "3": [["aniu","水好冰！俺才碰一下，手指就麻了。"],["aniu","水底下都是斷掉的劍。就算洗乾淨了，劍也還是斷的，它們的主人一定很捨不得吧。"]],
        "4": [["aniu","那把劍比俺還高！"],["aniu","俺扛過三百斤的米袋，可是這把劍，俺覺得俺連碰都不該碰。"]],
        "deep": [["aniu","哇，這下面好多尖尖的東西。"],["aniu","少掌櫃，俺走前面，俺皮厚。你踩俺踩過的地方就好。"]],
      },
      star: {
        "1": [["aniu","好高好高……俺挑擔子從來沒爬過這麼高。"],["aniu","台階是白玉做的，俺的草鞋會不會把它踩髒啊？"],["player","踩髒了也沒有人會叫你擦。"]],
        "2": [["aniu","少掌櫃，湖裡有一個人在看俺！"],["player","那是你自己。"],["aniu","……喔。俺的臉怎麼這麼髒，你們也不早一點跟俺說！"]],
        "3": [["aniu","少、少掌櫃，腳底下是空的！只有一條亮亮的河！"],["aniu","俺要貼著牆壁走，而且俺絕對不往下看。"],["player","可是阿牛，你的腿一直在抖喔。"],["aniu","那、那是這條路在抖，不是俺！"]],
        "4": [["aniu","從這裡看下去，碼頭比俺的指甲還小。"],["aniu","俺每天在上面跑來跑去，跑得滿頭大汗，原來就這麼一點點大啊。"]],
        "deep": [["aniu","前面沒有路了。俺挑擔子最怕走到這種地方，要回頭，肩膀上還有兩百斤。"],["player","今天沒有擔子，你慢慢走。"],["aniu","嗯！……可是俺肩膀上沒有東西，走起路來會晃耶。"]],
      },
      hulao: {
        "1": [["aniu","城牆都倒了。可是這麼重的城門，以前到底要多少人才推得動啊。"],["aniu","俺數過了，光是地上這一塊，就要八個人扛。"]],
        "2": [["aniu","要是俺家也有這種不用添柴的火，俺娘冬天就不用為柴火發愁了。"],["player","這種火好像不會讓人暖和起來。"],["aniu","……真的耶。站得這麼近，俺的手還是冰的。"]],
        "3": [["aniu","地上有好多箭頭，都鏽在一起了，俺撿起來還是一大塊。"],["player","別撿了，快點走。"],["aniu","俺是怕後面的人踩到，會刺到腳。"]],
        "4": [["aniu","有人在耍一根很長的東西，俺在下面都聽得到風聲。"],["aniu","那根東西一定很重，可是那個人耍起來像拿筷子一樣。"]],
        "deep": [["aniu","桌上沒有擺糧食，整個帳子裡也找不到一口鍋。"],["aniu","打仗的人沒飯吃是最苦的。俺以前也餓過肚子，所以俺知道那有多難受。"],["player","回去我請阿蓮多煮一鍋飯。"]],
      },
      xia: {
        "1": [["aniu","少掌櫃，這島上的東西，俺全都幫你扛回去！……不、不包括螃蟹，牠剛剛夾了俺一下。"],["aniu","沙子是粉紅色的，浪也是！俺要裝一小袋回去給妹妹看。"]],
        "2": [["aniu","桃子比俺的拳頭還大！"],["player","你想吃幾顆？"],["aniu","五、五顆……不對，先摘給少掌櫃，剩下的俺再吃！"]],
        "3": [["aniu","好像俺娘熬的紅糖水，從天上倒下來。"],["aniu","石階好滑，少掌櫃你就踩俺踩過的地方，那些地方俺都先試過了。"]],
        "4": [["aniu","池子邊的香菇會發光！一定很好吃！"],["player","阿牛，那不是香菇，那是仙芝。"],["aniu","仙芝……煮湯要放幾朵？俺是說，如果可以煮的話。"]],
        "deep": [["aniu","屋頂開了一個圓洞，光從上面照下來。"],["aniu","這麼大的房子一個人都沒有，俺說話都有回音，俺不敢大聲。"]],
      },
      guixu: {
        "1": [["aniu","這麼多水往下掉，底下得有多大的缸才裝得完啊。"],["aniu","這種船俺以前在碼頭幫忙卸過貨。不知道船上的那些人後來回家了沒有。"]],
        "2": [["aniu","少掌櫃，俺的頭現在是在上面還是下面？"],["player","你的頭還好好地在上面，放心吧。"]],
        "3": [["aniu","這是魚的骨頭？比碼頭的桅杆還粗！"],["aniu","這麼大的魚，一頓要吃幾碗飯啊。"],["player","比你多，這一點我可以確定。"]],
        "4": [["aniu","少掌櫃，這塔這麼高，米要怎麼扛上去啊？"],["player","一階一階扛吧。"],["aniu","那俺以後來幫忙扛！俺一次可以扛兩袋！"]],
        "deep": [["aniu","俺連自己喘氣的聲音都聽得到。"],["aniu","俺娘說，一直沒有聲音的地方不要待太久。少掌櫃，俺們快點走完好不好？"]],
      },
      jing: {
        "1": [["aniu","鏡子裡是俺娘，在門口等俺回去吃飯。……俺想多看一下。"],["player","你慢慢看吧，我在旁邊等你。"]],
        "2": [["aniu","那間客棧的灶房裡，不知道有沒有另一個阿蓮姊在煮麵。"],["player","你是肚子餓了吧。"],["aniu","嘿嘿……俺只是想，要是有的話，是不是可以吃兩碗。"]],
        "3": [["aniu","台上那個人想說「對不起」，每次說到「對」就停下來了，俺看了好急。"],["player","你想幫他說？"],["aniu","俺剛剛幫他說了！說得很大聲！……可是他好像不是要跟俺說。"]],
        "4": [["aniu","俺也想過，要是那時候俺多扛幾趟貨，爹是不是就不用那麼累。"],["aniu","可是俺娘說，想這個沒有用，俺是大哥，要往前看。"]],
        "deep": [["aniu","少掌櫃，俺們來報數好不好？一！"],["player","二。"],["aniu","……三！"],["player","三應該是別人報的。"],["aniu","俺怕沒有人報嘛。"]],
      },
      yunque: {
        "1": [["aniu","俺是一階一階數著上來的，數到後來就亂了。"],["player","你數到多少？"],["aniu","俺本來也只會數到一百，所以就一直從頭數。……數了八次，還沒有到。"],["player","看起來已經很久沒有人點了。"]],
        "2": [["aniu","柱、柱子上纏著閃電！俺不敢靠太近。"],["player","你頭髮又站起來了。"],["aniu","俺知道！俺不敢摸！……少掌櫃，你的手不要碰俺，會麻！"]],
        "3": [["aniu","俺娘說漏水的東西要趕快補。少掌櫃，這個要不要補？"],["player","這個就是要讓它漏的。"],["aniu","喔……城裡人的東西，俺真的不懂。"]],
        "4": [["player","阿牛，你怎麼不上來？"],["aniu","俺怕把樓板踩破！……它剛剛「嘎」了一聲！真的！"]],
      },
      jie: {
        "1": [["aniu","這擔東西俺好像挑過，肩膀上的印子都在同一個地方。"],["player","開張那天早上，你還在碼頭吧。"],["aniu","嗯！俺記得那天挑到一半，聞到好香的麵味。……原來是這裡傳過去的。"]],
        "2": [["aniu","沒吃完就不能收碗，俺站在這裡不知道該做什麼。"],["player","那你就休息一下。"],["aniu","俺站著看人家吃飯，比搬貨還累。"]],
        "3": [["aniu","俺不識字，本來都一樣。可是這一本，裡面畫了一個人挑著擔子，是俺！"],["player","畫得很像。"],["aniu","嘿嘿，連草鞋破掉的那個洞都有畫！"]],
        "4": [["aniu","俺的草鞋不在門口，扁擔也不在。"],["aniu","少掌櫃，俺不喜歡這種沒有人的客棧。"]],
        "5": [["aniu","少掌櫃，這個比碼頭的糧倉還大！裝的還全都是沙子！"],["aniu","俺不懂它流完了會怎麼樣。俺只知道，剩下的不多了。"],["aniu","可是少掌櫃要去哪裡，俺就把擔子挑到哪裡。"]],
      },
    },
    sunpo: {
      market: {
        "gate": [["sunpo","乖孫，聞到沒有？茶棚那壺水滾得太久了，泡出來的茶會苦。"],["player","那要不要過去跟賣茶的婆婆說一聲？"],["sunpo","不用說。半夜趕路的人，就是要喝一碗苦一點的茶，才提得起精神。她是故意的。"]],   // v159：村口第一次同行
        "dock": [["sunpo","婆婆開茶館的那些年，鎮上的茶葉都是從這個碼頭運進來的。"],["sunpo","每年清明一過，婆婆就天天來這裡等船，看今年的新茶到了沒有。"],["player","現在的茶葉也是走水路來的嗎？"],["sunpo","是嘍。乖孫，等新茶的船靠岸，記得帶婆婆來，婆婆教你怎麼挑。"]],   // v159：碼頭第一次同行
        "1": [["sunpo","四十年前呀，這夜市才只有三個攤子。你叔父小時候，最愛吃的就是其中那家的糖人。"],["player","叔父也有吃糖人的時候？"],["sunpo","有嘍，吃得滿臉都是，還是婆婆拿茶巾給他擦的。"]],
      },
      river: {
        "1": [["sunpo","老頭子當年，就是在這座橋上說要娶我的。"],["sunpo","那天的月亮也是這樣碎在水裡。老婆子一直低頭看水，沒敢看他。"]],
      },
      quarry: {
        "1": [["sunpo","老婆子年輕的時候，常常挑著茶到礦坑口賣給礦工。"],["sunpo","一碗茶一文錢。出了汗的人喝什麼都說好，那是婆婆最好做的生意。"]],
        "2": [["sunpo","哎喲，礦車還停在這兒呢。"],["sunpo","婆婆認得車上這塊補丁，這是礦工老陳的車。他以前來喝茶，總愛在碗裡加一撮鹽。"]],
        "3": [["sunpo","這河水沒有聲音，老婆子的耳朵還沒背到這個地步吧？"],["player","婆婆，不是妳的耳朵不好，我也聽不到水聲。"],["sunpo","那就好。不過這種水實在太靜了，拿來泡茶是泡不出好味道的。"]],
        "4": [["sunpo","喲，亮得老婆子眼睛都花了。"],["sunpo","礦工們當年要是挖到這裡，街上的茶館就不止十七間嘍。"]],
        "5": [["sunpo","熱成這樣，泡茶都不用另外燒水了。"],["sunpo","乖孫，過來喝口水。婆婆帶了一壺涼茶，一人一口，誰都不准讓來讓去。"]],
        "deep": [["sunpo","老婆子顧了一輩子的爐火，沒見過這麼大的一爐。"],["sunpo","火大的時候，人就要退一步看。乖孫，你也退一步。"]],
      },
      tomb: {
        "1": [["sunpo","別怕別怕，這裡躺的都是可憐人。你走過去的時候，記得跟他們說一聲打擾了。"],["sunpo","牌坊上的字都看不清嘍。再過些年，就沒人知道他們是誰了。"]],
        "2": [["sunpo","乖孫，林子裡有東西正在看著咱們。"],["sunpo","不要回頭，也不要跑。人家打量你的時候，你越慌，他越不客氣。"],["player","婆婆，妳怎麼一點都不怕？"],["sunpo","婆婆開了四十年的店，什麼樣的眼神沒見過呢。"]],
        "3": [["sunpo","墳修得這麼高，來上香的人卻一個都沒有。"],["sunpo","要是換成老婆子，寧可自己的墳矮一點，只要年年有人來倒一杯茶就好。"]],
        "4": [["sunpo","哎喲，烏鴉你們別叫了。老婆子替咱們幾個說一聲，咱們只是路過，打擾各位了。"]],
        "5": [["sunpo","石人石馬站了這麼多年，也沒人給他們換個班。"],["player","婆婆，石頭不用換班。"],["sunpo","不管是人還是石頭，只要是一直站著等的，婆婆都覺得該有人來替他換班。"]],
        "6": [["sunpo","老婆子活了七十年，還沒見過綠色的火呢。"],["sunpo","乖孫，那些箱子別碰。主人還在屋裡，哪有客人自己翻櫃子的道理。"]],
        "deep": [["sunpo","老婆子關店那天晚上，也是這樣，在門口多點了一盞燈。"],["player","是在等客人嗎？"],["sunpo","是婆婆自己捨不得關嘍。"]],
      },
      fox: {
        "1": [["sunpo","老婆子剛嫁過來那年，在這林子口見過一隻毛色雪白的小狐狸，靈性得很。"],["player","那隻小狐狸後來呢？"],["sunpo","早不曉得修成哪路仙家嘍。真有緣分，說不定哪天還會上咱們客棧喝碗熱茶呢。"]],
        "2": [["sunpo","哎喲，霧這麼濃，連婆婆自己的腳尖都看不到了。"],["sunpo","乖孫，牽著婆婆的袖子。在這裡走丟了，可沒有人替你喊名字。"]],
        "3": [["sunpo","一團一團的藍火，像誰家忘了收的燈籠。"],["player","婆婆，用這溪水泡的茶會不會發光？"],["sunpo","會發光的茶，你敢賣，婆婆可不敢喝。"]],
        "4": [["sunpo","乖孫你看，每座小墳前面的草都拔過了，土也是平的。"],["sunpo","這要蹲下去一座一座弄，腰會痛死喲。來看牠們的那一位，是真的把牠們放在心上。"]],
        "5": [["sunpo","樹上掛滿了紅繩，這些都是來求事情的人綁上去的。"],["sunpo","你猜婆婆年輕的時候求過什麼？求老頭子平安回來。"],["sunpo","……可惜婆婆沒有求到。咱們走吧，別在這兒站太久了。"]],
        "deep": [["sunpo","哎喲，這雪一片一片的，跟曬乾的茉莉花一樣。"],["sunpo","乖孫，把脖子縮起來，別讓雪跑進衣領裡。……對，像婆婆這樣。"]],
      },
      mech: {
        "1": [["sunpo","哎喲，這地板走一步就陷一下，老婆子的膝蓋可受不了。"],["sunpo","聽說裡頭有機關人。機關人泡的茶，能好喝嗎？"],["player","婆婆要不要跟它比一場？"],["sunpo","比就比。老婆子泡了一輩子茶，還沒輸給過自己不會喝茶的對手呢。"]],
        "2": [["sunpo","兩排銅人站得整整齊齊，一個招呼都不打。"],["sunpo","夥計就算站得再直，要是不會看客人的臉色，那也是白站。"]],
        "3": [["sunpo","水車轉得這麼勤，三百年沒歇過吧。"],["player","那它轉的時間，比婆婆開店還要久了。"],["sunpo","這不一樣的。它是因為沒有人叫它停，婆婆是自己捨不得把店停下來。"]],
        "4": [["sunpo","這張椅子磨得都凹下去了。一個人要在這兒坐多少年，才坐得出這個樣子？"],["sunpo","旁邊那張小凳子倒是新的。……是替誰準備的，那個人沒有坐到。"]],
        "deep": [["sunpo","乖孫，留了位子等人的地方，別隨便坐上去。"],["player","婆婆的茶館裡，也有這樣的位子嗎？"],["sunpo","有一張。開店的那些年，婆婆每天早上都先擦那一張。"]],
      },
      sword: {
        "1": [["sunpo","山上的雪水泡茶最好……老婆子腿不行了，你們替我多看兩眼。"],["player","婆婆，我揹妳上去。"],["sunpo","哎喲，那老婆子可要挑雪最乾淨的地方才肯下來。"]],
        "2": [["sunpo","這裡插了這麼多劍，每一把以前都是有主人的。"],["sunpo","你猜把劍插進來的時候，主人是鬆了口氣，還是捨不得？"],["sunpo","婆婆猜他們是捨不得。要收攤的人，心情都是一樣的。"]],
        "3": [["sunpo","這裡的水聲真好聽。乖孫，你扶著婆婆，婆婆想在這兒站一會兒。"],["sunpo","老婆子收店那天，也是把每一只壺都洗了一遍，才把門關上的。"]],
        "4": [["sunpo","哎喲，站到雲上頭來嘍。"],["sunpo","乖孫你把老婆子的手抓好，婆婆這把骨頭輕，風一吹就跑了。"]],
        "deep": [["sunpo","哎喲，這裡的風鑽骨頭。乖孫，婆婆帶了薑茶，先喝一口再走。"],["player","在這種地方喝茶嗎？"],["sunpo","就是這種地方才要喝。手暖了，走路才不會抖。"]],
      },
      star: {
        "1": [["sunpo","老婆子活了七十年，這還是頭一次離星星這麼近。"],["sunpo","燈籠裡燒的是星光呢，這得花多少燈油錢……喲，原來不用油啊。"]],
        "2": [["sunpo","這湖水甜，婆婆嚐過了，拿來泡白茶剛剛好。"],["player","婆婆，要是喝到星星怎麼辦？"],["sunpo","那就吐出來，擦一擦，掛回去嘛。"]],
        "3": [["sunpo","乖孫，別讓婆婆往下看。"],["sunpo","腳底下是一條銀河，老婆子怕看了一眼，腿就不聽使喚嘍。"],["player","婆婆抓著我，我們靠牆走。"]],
        "4": [["sunpo","銀河就在頭頂上流。老頭子要是也看得到，該多好。"]],
        "deep": [["sunpo","這麼高的地方，婆婆的腿都軟了。乖孫，你走裡面，別往外頭看。"],["player","婆婆走裡面，我走外面。"],["sunpo","好、好。……說話小聲一點，那邊好像有東西在睡覺。"]],
      },
      hulao: {
        "1": [["sunpo","老婆子的爺爺說過，北邊有座古關，夜裡會有人練兵。原來是真的。"],["sunpo","旗子破成這樣還插著，看來是一直沒有人告訴他們，那場仗早就打完了。"]],
        "2": [["sunpo","這把火燒了一千年，沒有人添柴卻還在燒。"],["sunpo","守烽火的人大概沒等到換班。唉，都是苦差事。"]],
        "3": [["sunpo","四面都是牆，進得來出不去，這是請君入甕呀。"],["player","婆婆也懂兵法？"],["sunpo","兵法婆婆不懂。婆婆只知道做生意不能把客人堵在門裡，可是這裡的主人不明白這個道理。"]],
        "4": [["sunpo","乖孫，你看那欄杆，被他的手磨得都發亮了。"],["player","他常常靠在那裡嗎？"],["sunpo","等人的人都這樣。等累了就靠一下，靠完了，又站起來繼續等。"]],
        "deep": [["sunpo","沒有糧食，這些兵卻還肯列陣，可見這位將軍當年對他們很好。"],["sunpo","婆婆要是早生個一千年，好歹也挑兩桶茶來給他們喝。"]],
      },
      xia: {
        "1": [["sunpo","聽說這島上有雲頂仙茶，老婆子這輩子就想喝一口。"],["player","那我們先去找茶樹。"],["sunpo","不急不急。這麼好看的地方，茶晚一點喝也不會跑掉。"]],
        "2": [["sunpo","乖孫，你先坐下來。婆婆幫你把桃子皮剝了。"],["player","婆婆，我自己來就好。"],["sunpo","你自己來，會連皮一起吃。婆婆還不知道你嗎。"]],
        "3": [["sunpo","這個顏色好啊，像一壺剛出湯的紅茶。"],["sunpo","石階是濕的，乖孫你扶著婆婆，咱們慢慢走上去。"]],
        "4": [["sunpo","有白玉亭子，有雲海，還有仙芝，這種地方應該要有一壺茶才對。"],["sunpo","水是好水，老婆子聞得出來。只是池子裡好像有東西，先別去舀。"],["player","婆婆的鼻子比我的眼睛還靈。"]],
        "deep": [["sunpo","光從頂上照下來，照到的都是空位子。"],["sunpo","茶館關門以後，裡面也是這個樣子。……乖孫，來，陪婆婆在這兒坐一下。坐一下就不空了。"]],
      },
      guixu: {
        "1": [["sunpo","婆婆以前去得最遠的地方，就是後山的礦坑口。沒想到這把年紀，還能走到海的盡頭來。這一趟婆婆算是夠本了。"],["sunpo","哎喲，船艙裡還亮著燈呢。那是等人的燈，別去吹它。"]],
        "2": [["sunpo","哎喲，老婆子的頭都暈嘍。"],["player","婆婆要不要歇一下？"],["sunpo","不用歇。這種景色婆婆這輩子就只能看這一回，就算頭暈也要看下去。"]],
        "3": [["sunpo","骨頭縫裡長滿了海藻，還有小魚住在裡面呢。"],["player","牠都不在了，這裡還是很熱鬧。"],["sunpo","是啊。人走了，屋子還有人住，這就很好了。"]],
        "4": [["sunpo","守燈的人這些年是怎麼熬過來的呀。長年對著大海，沒有半個人搭話。"],["sunpo","下次來，婆婆帶一包茶、兩個杯子。……一定要兩個杯子。"]],
        "deep": [["sunpo","乖孫你聽，遠遠的有東西在喘氣，喘得很慢。"],["sunpo","老婆子不怕牠，只是覺得牠跟婆婆一樣，也已經老了。"]],
      },
      jing: {
        "1": [["sunpo","鏡子裡是你爹年輕的時候，坐在婆婆的茶館裡喝茶。……那天他說有心事，婆婆忙著招呼客人，沒有坐下來聽。"],["player","婆婆，回去我陪妳坐。"],["sunpo","……好。你說，婆婆聽。"]],
        "2": [["sunpo","倒過來的桃溪鎮……你猜婆婆先找什麼？"],["sunpo","婆婆先找的是那條茶館街。喲，十七間茶館都還在，招牌一塊都沒少。"],["sunpo","……乖孫，別讓婆婆看太久。"]],
        "3": [["sunpo","那句沒說出口的話，婆婆聽著耳熟。"],["sunpo","四十年前，婆婆也有一句「{你}別關門」沒說出口。"]],
        "4": [["sunpo","「如果那時候」，這話老婆子也說了大半輩子。"],["sunpo","如果那天婆婆沒讓老頭子出門就好了。……可是這句話說再多遍，涼掉的茶也還是涼的。"],["player","婆婆，回去我泡一壺熱的給妳。"]],
        "deep": [["sunpo","白成這樣，婆婆就當作是霧。"],["sunpo","以前送茶上山，看不見路就一直說話，前面的人聽得到，就不會走散。……來，乖孫，你說一件今天店裡的事。"],["player","今天呂布只摔了兩個盤子。"]],
      },
      yunque: {
        "1": [["sunpo","這麼高的地方，泡茶的水是滾不透的。回去婆婆再給你們泡好的。"],["player","婆婆，燈芯都是白的，一次都沒點過。"],["sunpo","喲，真的。……好好的燈，買回來捨不得用，就是這個樣子。"]],
        "2": [["sunpo","棋才下到一半，兩邊的凳子都拉開了，像是說好了等一下就回來。……這種話啊，婆婆最不愛聽了。"]],
        "3": [["sunpo","哎喲，掛了這麼多壺，都沒有人泡茶。"],["player","婆婆，這些不是茶壺。"],["sunpo","婆婆知道。不過壺乾了就該添水，這裡看來還有人記得來添，只是壺太多了，添不過來。"]],
        "4": [["sunpo","爬到頂了，原來是一座空樓嘍。"],["sunpo","樓頂有個掛小鐘的木架。你猜婆婆想到什麼？茶館門口掛水牌的釘子。"],["sunpo","茶館的水牌早就收走了，可是那根釘子到現在還留在門口。"]],
      },
      jie: {
        "1": [["sunpo","這壺茶婆婆今天早上泡過，一樣的水、一樣的茶葉。人老了，是不是記錯了？"],["player","婆婆，妳沒有記錯。"],["sunpo","那就好。……那就好。記錯了不要緊，婆婆怕的是忘了。"]],
        "2": [["sunpo","客人都還坐著，茶也都還是滿的。"],["sunpo","乖孫，這不是好事。宴席要是一直散不了，茶不管再怎麼續，喝起來也是冷的。"]],
        "3": [["sunpo","婆婆記了一輩子客人的口味，原來也有人在替咱們記帳。"],["player","只是他記的這些帳，上面都沒有寫字。"],["sunpo","帳上要是沒有寫字，那才是最難還的嘍。"]],
        "4": [["sunpo","桌子倒是擦得乾淨。這是有人天天來擦，卻等不到人開門。"],["sunpo","乖孫，咱們那間客棧，可不能變成這樣。"]],
        "5": [["sunpo","老婆子煮茶用的沙漏，一只手掌那麼大。沒想到還有這麼大的一只。"],["sunpo","婆婆七十歲了，不怕砂流完。"],["sunpo","婆婆只是還想多給你泡幾年茶。"]],
      },
    },
    haire: {
      market: {
        "gate": [["haire","{P}，牌坊左邊那盞燈的油快燒完了，火苗一直在跳。"],["haire","照時辰算，管燈的人再過一刻鐘就該來添油了。我們在這裡等一下，看他有沒有來。"],["player","他要是沒來呢？"],["haire","那就我去添。燈不能在半夜熄掉。"]],   // v159：村口第一次同行
        "dock": [["haire","{P}，這些船都是自己划回來的。"],["haire","在歸墟，船是被漩渦拖進來的，沒有一艘是自己想來的。"],["player","所以妳比較喜歡這裡？"],["haire","嗯。看著它們自己靠岸，我不用替它們點燈。"]],   // v159：碼頭第一次同行
        "1": [["haire","這條夜市的燈好多。"],["haire","{P}，這個賣糖葫蘆的攤子一直擺在同一個位置，一串都是七顆，我數過。"],["player","妳吃過這家的糖葫蘆嗎？"],["haire","沒有。以前我只在水鏡裡看過它，今天是第一次走到攤子前面。"]],
      },
      river: {
        "1": [["haire","月亮在水上碎掉了，可是水沒有打轉。"],["haire","歸墟的水只會往下轉。可是{P}，這裡的河水會一直往前流，所以我喜歡這裡。"],["player","那我們以後常來這裡走走吧。"]],
      },
      quarry: {
        "1": [["haire","這裡的石料堆得很整齊。"],["haire","{P}，搬石頭的人走了很久，東西還照原樣放著，像在等人回來。……我的燈塔也是這樣。"]],
        "2": [["haire","{P}，牆上每隔十步就有一個放油燈的洞。"],["player","燈油早就乾了吧。"],["haire","嗯。我點一盞就好，等一下我們往回走的時候，才看得到路。"]],
        "3": [["haire","這條河的對岸，一盞燈都沒有。"],["haire","{P}，蘑菇的光太弱了，照不了那麼遠。如果是我，就會在這裡放一盞燈。"]],
        "4": [["haire","這個石窟被水晶照得很亮，不用點燈也看得見路。"],["player","守燈的人看到這個，會不會覺得沒事做了？"],["haire","不會的。{P}，水晶只是自己亮著，可是守燈的人會去看有誰迷路了。"]],
        "5": [["haire","{P}，你剛才在岸邊停了三息才往前走。這裡太熱，別勉強。"],["player","妳不熱嗎？"],["haire","熱。可是我在歸墟吹了三百年的冷風，偶爾熱一次也好。"]],
        "deep": [["haire","這裡只聽得到火燒的聲音。"],["haire","{P}，岩漿一漲一落，跟潮水一樣準。我數了，每一次隔十二息。"]],
      },
      tomb: {
        "1": [["haire","牌坊上的字已經看不清楚了。"],["haire","{P}，名字要是沒有人抄下來，過了很久就會變成這樣，再也認不出來。"]],
        "2": [["haire","林子裡有東西在看我們。"],["haire","{P}，你不用怕。會躲在暗處看人的東西，多半是自己也迷路了。"]],
        "3": [["haire","鬼火在飄，一共九團。"],["player","妳連鬼火也要數嗎？"],["haire","我習慣了。{P}，東西要先數過，以後少了一個，我才會知道。"]],
        "4": [["haire","埋在這裡的人都沒有墓碑。"],["haire","我名冊上的人至少還留著名字，可是這裡的人什麼都沒有留下。{P}，我想在這裡站一下。"],["player","好，我陪妳站一會兒。"]],
        "5": [["haire","{P}，石人手上是提著燈的樣子，可是燈不見了。"],["player","可能早就被人拿走了。"],["haire","嗯。沒有燈了，他們還是站在這裡。"]],
        "6": [["haire","這座墳堂裡的火是綠色的。"],["haire","棺材很大，寶箱也很多。{P}，我看過不少人捨不得這些帶不走的東西，結果一直靠不了岸。"]],
        "deep": [["haire","{P}，這盞青色的燈是用來送人走的。我點的燈是引人回來的，所以跟它不一樣。"]],
      },
      fox: {
        "1": [["haire","燈籠自己一盞一盞亮了。"],["haire","{P}，這是有人在替來的人點燈。我們走慢一點，等它亮完。"]],
        "2": [["haire","霧裡的燈要提低一點，才照得到路。"],["haire","{P}，你跟著我走吧。我在霧裡認路已經認了三百年了。"],["player","那就拜託妳了。"]],
        "3": [["haire","狐火是藍的，溪水裡也有。"],["haire","{P}，這些狐火不是燈，也不會替人引路，只是自己亮著。……我覺得這樣也很好。"]],
        "4": [["haire","這裡的月亮看起來很大。"],["haire","{P}，每一座小墳前面都有花，沒有一座漏掉。來上墳的人把每一座都記得很清楚。"]],
        "5": [["haire","神木上的紅繩，我數到三百就沒有再數。"],["player","難得妳也有數不完的東西。"],["haire","我不是數不完。{P}，每一條紅繩都是一個人在等，所以我再數下去會難過。"]],
        "deep": [["haire","雪很密，地上沒有腳印。"],["haire","{P}，以前我在水鏡裡看過你走這裡。那時候腳印一樣留不住，現在只有我還記得。"]],
      },
      mech: {
        "1": [["haire","這裡的石板，每踩一步就會往下陷半寸。"],["haire","每一塊踩下去都是同一聲「喀」。{P}，這些石板過了三百年還沒有壞，可見造的人很仔細。"]],
        "2": [["haire","銅人排成兩排，左邊十二個，右邊十一個，像是空出了一個人的位置。"],["haire","{P}，它們一直站著等命令，可是從來沒有人來跟它們說一聲「可以休息了」。"],["player","聽起來跟某個守燈的人很像。"],["haire","……你說的是我吧。確實很像。"]],
        "3": [["haire","{P}，這裡的水聲一整天都是一樣大。"],["player","妳會覺得吵嗎？"],["haire","不會。歸墟太安靜了，我喜歡有聲音的地方。"]],
        "4": [["haire","{P}，做到一半的那一個，眼睛的位置是空的。它還沒有看過任何人。"],["player","這樣聽起來，它有點可憐。"],["haire","嗯，我也這麼覺得。"]],
        "deep": [["haire","{P}，中間的圓台是空的。我記得它一直都是空的，好像一直在等誰。"]],
      },
      sword: {
        "1": [["haire","{P}，你看，劍穗還在動。劍的主人已經不在了，可是風一吹，劍穗還是會跟著擺。"]],
        "2": [["haire","{P}，坑底下有劍在響，就像沉船上的鐘，沒有人去敲，自己也會響。"]],
        "3": [["haire","這池水很冷。"],["player","跟歸墟的海水比起來，哪一邊比較冷？"],["haire","海比較冷。不過{P}，海不會讓人先把東西洗乾淨再沉下去。"]],
        "4": [["haire","雲在腳下，一層一層推過來，跟浪很像。"],["haire","{P}，崖邊那柄劍站得很直。我大概知道它在守什麼。"]],
        "deep": [["haire","風吹過這些斷劍就會響。{P}，以前在水鏡裡看你走到這裡，也是這個聲音，連調子都一樣。"]],
      },
      star: {
        "1": [["haire","{P}，這種燈不用添油，也不會熄。我有一點羨慕。"],["player","可是妳燈塔上那一盞，也從來沒有熄過啊。"],["haire","那是因為我每天都有去添。"]],
        "2": [["haire","{P}，湖面很平，沒有漩渦。在歸墟，掉下來的東西都會被捲走。這裡不會，它們只是靜靜躺著。"]],
        "3": [["haire","{P}，扶著牆，一次走一階就好。"],["player","走在這麼高的地方，妳不怕嗎？"],["haire","不怕。我的燈塔有兩百零六級台階，每天都要上下兩趟。……只有第一年會怕。"]],
        "4": [["haire","{P}，站在這裡可以看到很遠的地方。"],["player","看得到妳的燈塔嗎？"],["haire","看不到，那裡在水底下。……不過我知道是那個方向，你看我的手。"]],
        "deep": [["haire","天河在這裡斷了，水變成光往下掉。"],["haire","石頭上的爪痕有新的也有舊的。{P}，我認得舊的那幾道。"]],
      },
      hulao: {
        "1": [["haire","旗子已經破了，可是還插在原地。"],["haire","{P}，月亮是紅的。這裡的人還不知道仗已經打完了。"]],
        "2": [["haire","一直沒有人來接替那個點火的人。{P}，我知道那是什麼感覺。……要是有人來跟他說一聲「換我」，就好了。"]],
        "3": [["haire","站在這裡，跟站在漩渦底下差不多。"],["haire","{P}，牆上從左邊數過來第七架，弦已經斷了。我們走那一邊。"]],
        "4": [["haire","{P}，樓上那個人，每天都在同一個時辰開始練，一步都沒有錯過。我以前在水鏡裡看著，會跟著他一起數。"]],
        "deep": [["player","外面的人，到底還在等什麼？"],["haire","他們大概是在等一句話。{P}，只要有人說一聲「可以回家了」，那就夠了。"]],
      },
      xia: {
        "1": [["haire","這裡的浪是桃紅色的。"],["haire","{P}，這裡的海很淺，也很暖。我不知道海可以是這個樣子。"],["player","妳喜歡這樣的海嗎？"],["haire","嗯，我喜歡。"]],
        "2": [["player","要不要摘一顆蟠桃吃？"],["haire","……是甜的。{P}，我以前只在水鏡裡看過別人吃。原來他們瞇起眼睛，是因為這個。"]],
        "3": [["haire","{P}，我看水往下掉已經看了三百年。這裡的瀑布比較好看，因為水掉下去，底下有地方接得住。"]],
        "4": [["haire","仙芝會發光，一共二十三株。"],["haire","池水底下不安靜。{P}，先不要靠近池邊。"]],
        "deep": [["haire","這座正殿裡一個人都沒有。"],["haire","{P}，圓口照進來的光落在一個空位子上。原本有人坐在那裡彈琴，我在水鏡裡聽過。"]],
      },
      guixu: {
        "1": [["haire","我對這裡很熟。"],["haire","這裡的沉船一共四百零六艘。艙裡還亮著的那些燈，是有人走之前捨不得吹熄的。"],["player","這麼多艘船，妳全都記得嗎？"],["haire","每一艘我都記得。{P}，連船上的人，我也大多還記得。"]],
        "2": [["haire","{P}，你多走幾步就會習慣了。"],["haire","倒掛的宮殿以前有人住。珊瑚燈不是我點的，我來的時候就亮著。"]],
        "3": [["haire","{P}，我每天都從這裡走到燈塔。遇到海藻夠亮的日子，我就不用提燈。"],["haire","跟別人一起走這條路，我還不太習慣。……不過你走在前面，影子會跟著我的腳，很好。"]],
        "4": [["haire","到了。這是我的燈塔，燈在最上面。"],["haire","漩渦底下那個東西翻身的時候，整座塔都會跟著晃。{P}，你要站穩。"],["player","妳一個人在這裡守了三百年？"],["haire","……嗯。不過現在我已經不是一個人了。"]],
        "deep": [["haire","{P}，海眼底下的這裡，連我也沒有下來過幾次。"],["haire","遠處有東西在呼吸，呼吸得很慢。牠的年紀，比我的燈還要老。"]],
      },
      jing: {
        "1": [["haire","{P}，鏡子裡的我，每一個都站在燈塔上往外看。……我後悔的事，原來只有這一種樣子。"]],
        "2": [["haire","{P}，那間客棧的窗戶是暗的。我們那一間，每天晚上都亮著。"]],
        "3": [["player","台上那句話，妳聽得出是誰沒說的嗎？"],["haire","聽得出來。我以前在水鏡裡看過那個人。"],["haire","可是{P}，那是別人的話，我不替他說。"]],
        "4": [["haire","{P}，以前的事我全都記得，所以我沒有辦法說「如果」。"],["player","那妳會覺得累嗎？"],["haire","……有一點。今天你幫我記一件，我就可以少記一件。"]],
        "deep": [["haire","這個地方什麼都沒有。"],["haire","我在歸墟待過，知道怎麼不忘記。你看著我，我報你的名字給你聽。"],["player","好，妳報給我聽吧。"],["haire","你是{P}，雲來客棧的少掌櫃。我記得很清楚。"]],
      },
      yunque: {
        "1": [["haire","這裡沒有海，可是雲的聲音跟浪很像。燈塔要是蓋在這裡，能照得更遠。"],["haire","{P}，燈要是不點，船就找不到路了。……我可以點一盞嗎？一盞就好。"]],
        "2": [["haire","{P}，桌上的棋還沒下完。黑子比白子多三顆，我數過了。"]],
        "3": [["haire","漏壺很多，大部分是乾的。"],["player","妳該不會又要數吧？"],["haire","數過了，還在滴的有五只。{P}，這五只的水是新添的。"]],
        "4": [["haire","這裡很高，往下看得到整條雲階，很適合守夜。"],["haire","在雲上巡夜，跟我在海上看燈，其實有一點像。"],["haire","都要爬很高，也都沒有人說辛苦了。……{P}，下次遇到她，我想先說。"]],
      },
      jie: {
        "1": [["haire","這裡跟海眼很像。掉進來的東西都沒有消失，只是回不去了。"],["haire","每一扇門後面的早晨我都記得。{P}，你每一次都先去擦門口的招牌。"]],
        "2": [["haire","以前來過的客人都在這裡。第三個位子的，愛喝熱水；第五個的，鞋子上都是泥。"],["haire","{P}，他們沒有一個人要走。我看過靠不了岸的船，就是這個樣子。"]],
        "3": [["haire","{P}，這些書，書脊上少的那些字，我都記著，所以它們不算白放。"],["player","辛苦妳了。"],["haire","……嗯。這是第一次有人這樣跟我說。"]],
        "4": [["haire","{P}，桌子擦得很乾淨，是等人回來的擦法。我以前也這樣擦燈罩。"]],
        "5": [["haire","{P}，不管它會不會翻回去，我都記得你。"],["haire","所以你只要往前走就好，我會替你點著燈。"]],
      },
    },
    mohui: {
      market: {
        "gate": [["mohui","少掌櫃，從牌坊走出去的人，到了驛道上，大多會回頭看一眼。"],["player","捨不得家吧。"],["mohui","嗯。他們看完一眼，就轉回去繼續走了。……這樣很好。"]],   // v159：村口第一次同行
        "dock": [["mohui","船一艘一艘回來了，每一艘都裝滿了魚。"],["player","跟你的名字剛好相反呢，莫回。"],["mohui","莫回是叫我自己別回頭看。船回到岸邊，那是回家，不一樣。"],["mohui","少掌櫃，我們再站一會兒，等最後那艘靠岸。"]],   // v159：碼頭第一次同行
        "1": [["mohui","燈這麼多，每一盞都照得到我。……有點不習慣。"],["player","你是鏡子，怎麼會怕被照？"],["mohui","我照別人，和我自己被燈照，是兩回事。"]],
      },
      river: {
        "1": [["mohui","水面也是鏡子。月亮碎了，等一下又會合起來。"],["mohui","……水面比我這面鏡子好修多了。"],["player","你也會好的，慢慢來。"]],
      },
      quarry: {
        "1": [["mohui","石頭不會照人。待在這裡，我可以休息一下。"]],
        "2": [["mohui","車上那只水壺，壺肚子磨得很亮，照得出少掌櫃的鼻子。"],["player","應該是天天用手擦出來的。"],["mohui","嗯。擦它的那個人，喝水的時候，會順便照一下自己的臉。"]],
        "3": [["mohui","這條河很黑，什麼都照不出來。"],["player","那些蘑菇有照到你的臉，藍藍的。"],["mohui","……照出來是藍的，那也算有照到。"]],
        "4": [["mohui","每一塊水晶裡都有一個少掌櫃。我數了，數不完。"],["player","你不用數，真的只有這一個。"]],
        "5": [["mohui","這裡這麼熱，我這面銅鏡會變軟的。"],["player","那你走後面，離岩漿遠一點。"],["mohui","……少掌櫃，你的臉在我這裡，照起來已經有一點彎了。"]],
        "deep": [["mohui","黑岩燒得這麼紅，照得我的臉也是紅的。"],["player","看起來氣色很好。"],["mohui","……是嗎？那我多站一會兒。"]],
      },
      tomb: {
        "1": [["mohui","霧太濃了，我什麼都照不到。"],["mohui","少掌櫃，你走前面，我看著你的背走，就不會走錯。"]],
        "2": [["mohui","有東西在看我們。沒關係，我也在看它。"],["player","你看得到那個東西嗎？"],["mohui","我看不到。可是它不知道我看不到。"]],
        "3": [["mohui","鬼火不照人，它只是亮著。"],["mohui","這一點跟以前的我有點像。"]],
        "4": [["mohui","月亮是紅的。照在我身上，我也跟著變紅了。"],["mohui","少掌櫃，走過去的時候，腳步輕一點。"]],
        "5": [["mohui","石人站了這麼久，都沒有回頭。"],["mohui","……我應該跟這些石人學一學。"],["player","你偶爾回頭看一下，也沒有關係。"]],
        "6": [["mohui","銅棺磨得很亮，照得出少掌櫃的樣子。"],["player","那你看得到裡面嗎？"],["mohui","看不到。……可是裡面的那一位，好像看得到我們。"]],
        "deep": [["mohui","水面照得出燈，照不出船。……這種地方，鏡子最好不要看太久。"]],
      },
      fox: {
        "1": [["mohui","燈一盞一盞亮起來，是在叫我們往前走。"],["mohui","我喜歡這樣的燈。"]],
        "2": [["mohui","少掌櫃，別回頭找路，回頭看到的也一樣。"],["player","那我們該怎麼找路？"],["mohui","往前走就好。我一向都是這樣勸人的。"]],
        "3": [["mohui","溪水裡有星星，又有狐火。"],["mohui","今天這片水面要照的東西真多。"]],
        "4": [["mohui","月亮這麼大，像一面沒有人擦的鏡子。"],["player","你想幫月亮擦一擦嗎？"],["mohui","我不想。被人擦的時候會癢，這個我很清楚。"]],
        "5": [["mohui","紅繩上綁的都是願望。"],["mohui","我聽過很多人的願望，他們多半是想回到某一天。"]],
        "deep": [["mohui","……我不喜歡下雪天。"],["player","是因為下雪天太冷嗎？"],["mohui","不是因為冷。是以前有人在下雪天出門，後來就沒有回來了。"]],
      },
      mech: {
        "1": [["mohui","石板陷下去，就不會再彈回來。"],["mohui","踩過的石板就是踩過了，所以我們往前走吧。"]],
        "2": [["mohui","銅人擦得很亮，照得出少掌櫃，也照得出後面的大齒輪。"],["mohui","……它們沒有在看我們。應該沒有。"]],
        "3": [["mohui","整座地宮從這架水車開始轉。"],["mohui","水只往前流，所以它轉得動。"]],
        "4": [["mohui","機關人只做到一半。"],["mohui","做它的人大概以為，明天還能接著做。"],["player","你今天的感想好像特別多。"],["mohui","鏡子看到沒做完的東西，會多想一點。"]],
        "deep": [["mohui","那座圓台是空的。"],["mohui","少掌櫃，你不要坐上去。我說不出理由，可是請你不要坐。"]],
      },
      sword: {
        "1": [["mohui","劍生鏽了，就照不出人。"],["mohui","它們大概也不想再照了。"]],
        "2": [["mohui","坑底有劍在響。"],["mohui","它是想被拿起來，還是想被放下，我聽不出來。"]],
        "3": [["mohui","這池水太冷了，鏡子一冷就會裂。"],["player","真的嗎？那我們快走。"],["mohui","……我開玩笑的。"]],
        "4": [["mohui","這裡的雲很厚，把下面的東西全都蓋住了。"],["player","你不喜歡嗎？"],["mohui","喜歡。偶爾有一個什麼都照不到的地方，很清靜。"]],
        "deep": [["mohui","斷了的東西，還是會照出人來。……你看，這一片上面有半個你。"]],
      },
      star: {
        "1": [["mohui","我們現在看到的星光，是很久以前的光。它照到的，都是以前的事。"]],
        "2": [["player","莫回，天上的和湖裡的，哪一邊才是真的星星？"],["mohui","天上的才是真的。……不過湖裡的離我們比較近。"]],
        "3": [["mohui","腳下是銀河。少掌櫃，往前看，不要往下看。"],["player","你這樣講，我反而想往下看了。"],["mohui","……那我走外側，替你擋著。"]],
        "4": [["mohui","渾天儀轉完一圈，又接著轉下一圈。"],["player","看起來好像又回到原來的地方。"],["mohui","位置一樣，可是台階上多了我們的腳印。所以不一樣。"]],
        "deep": [["mohui","天河流到這裡就斷了。"],["mohui","石頭上的爪痕，我好像照過。……那一次，我們有走到這裡嗎？"]],
      },
      hulao: {
        "1": [["mohui","旗子破了，還插在土裡。"],["mohui","插這面旗的人，已經一千年沒有往前走了。"]],
        "2": [["mohui","這裡的火燒了一千年。"],["mohui","這是有人不肯讓那一天過去。……我認得這種火。"]],
        "3": [["mohui","四面是牆，弩都架好了。"],["player","你會怕嗎？"],["mohui","鏡子不怕箭，只怕被射碎。……所以意思差不多，我會怕。"]],
        "4": [["mohui","那個人每一晚都舞同一套戟法。……少掌櫃，不要學他。你明天要過明天的。"]],
        "deep": [["mohui","沒有人下令，所以他們就一直站著。……也沒有人告訴他們，外面已經過了一千年。"]],
      },
      xia: {
        "1": [["mohui","晚霞一直不散，所以這裡的今天，好像一直沒有過完。"],["player","你不喜歡嗎？"],["mohui","……今天還可以。今天大家都在。"]],
        "2": [["mohui","這些花四季都不謝。"],["player","花一直開著，這樣不好嗎？"],["mohui","是很好看。可是花要是一直不謝，就沒有人看得出今天是哪一天了。"]],
        "3": [["mohui","瀑布不會往回流。"],["mohui","我每次看到，都覺得放心。"]],
        "4": [["mohui","池水很平，照得很清楚。"],["mohui","它照得比我還清楚。……少掌櫃，請你不要拿我跟它比。"]],
        "deep": [["mohui","殿裡很亮，亮到沒有影子。"],["player","所以你才一直站在柱子後面？"],["mohui","……嗯。沒有影子的地方，我不太知道自己站在哪裡。"]],
      },
      guixu: {
        "1": [["player","那邊有一盞燈還亮著。"],["mohui","點燈的人大概以為，還會有人回到船上來。"],["player","說不定真的有人回來過。"],["mohui","……我也希望是這樣。"]],
        "2": [["player","你看得習慣嗎？"],["mohui","我看得習慣，因為鏡子裡的東西本來就是反的。"]],
        "3": [["mohui","骨頭排得像一道一道門。"],["player","要不要數一數有幾道？"],["mohui","不用。走過去的門，不用再回頭數。"]],
        "4": [["mohui","底下有東西在翻身，翻得很慢，像還沒睡醒。……我們小聲一點，牠如果不醒，今天就會是平安的一天。"]],
        "deep": [["mohui","水不動的時候，就是一面鏡子。可是這一面，連我都照不到底。"]],
      },
      jing: {
        "1": [["mohui","這些碎片，原本跟我是同一面鏡子。"],["mohui","少掌櫃，鏡子裡多出來的那些你，不要跟他們說話。"],["player","我跟他們說話，他們會回話嗎？"],["mohui","會。而且他們說的，都是你想回頭重來的事。"]],
        "2": [["mohui","倒過來的桃溪鎮，也有一間雲來客棧。"],["mohui","那間客棧裡沒有我。我在這邊，站在少掌櫃旁邊。"]],
        "3": [["mohui","我也有一句沒說。……對不起，少掌櫃，我現在還說不出來。"],["player","不急，等你想說的時候再說。"]],
        "4": [["mohui","「如果那時候……」這句話，我聽了九百九十九次。"],["mohui","對不起。裡面那個聲音，有一半是我。"],["mohui","少掌櫃，我們往前走。"]],
        "deep": [["mohui","在這裡，我什麼都照不出來。"],["mohui","少掌櫃，你看著我。只要我還記得你的樣子，你就不會忘記自己。"]],
      },
      yunque: {
        "1": [["mohui","我從鏡子裡看過這座天闕很多次，可是自己走上來，這還是第一次。"],["mohui","……每一級都有一盞燈，沒有一盞亮過。少掌櫃，讓我站一下。"],["player","好，我等你。"]],
        "2": [["mohui","桌上有一盤棋，沒有下完。"],["player","你看得出這盤棋誰會贏嗎？"],["mohui","看得出來。……不過少掌櫃還是不要動它比較好。"]],
        "3": [["mohui","滴下去的水不會再升回來。我覺得這樣很好。"]],
        "4": [["mohui","最高的地方，是一座空樓。"],["player","爬了這麼久，你會不會覺得白來了？"],["mohui","不會。上來一次，下次就知道不用再找了。"]],
      },
      jie: {
        "1": [["mohui","過去的日子，原來沒有消失。……我替溫掌櫃倒回去的那些天，不知道是不是也在這裡。"],["mohui","少掌櫃，不用每一扇門都開。開一扇，看一眼就好。"]],
        "2": [["mohui","……溫掌櫃不在這一桌。這樣就好。"]],
        "3": [["player","書裡寫了什麼，你讀得出來嗎？"],["mohui","讀不出來。我只會照，不會讀。……可是我知道它很厚。"]],
        "4": [["mohui","櫃檯後面沒有掛鏡子。……少掌櫃，這一間不是我們的。"]],
        "5": [["mohui","我照不出它的樣子。鏡子裡只有你跟我，後面是空的。"],["mohui","以前有人求我把日子倒回去。可是這一次，我不會再倒了。"],["mohui","少掌櫃，我想看明天。"]],
      },
    },
    tiangu: {
      market: {
        "gate": [["tiangu","嘻嘻，茶棚只賣清茶耶。半夜趕路的人又冷又餓，要是多賣一碗熱甜湯，一定賣得光光的。"],["player","妳連別人的茶棚都要替人家想生意？"],["tiangu","習慣了嘛！……不過我不會去跟婆婆搶生意啦，我只是想想而已。"]],   // v159：村口第一次同行
        "dock": [["tiangu","以前天還沒亮，收工的船家都會繞來我的鋪子，喝一碗熱紅豆湯再回家睡覺。"],["tiangu","打一整夜的魚又冷又累，喝點甜的，身子才暖得起來。"],["player","那妳要不要在碼頭這邊也擺個攤？"],["tiangu","嘻嘻，我已經在算要扛幾口鍋過來了。"]],   // v159：碼頭第一次同行
        "1": [["tiangu","嘻嘻，夜市耶！那攤糖葫蘆的糖熬過頭了，我一聞就知道！"],["player","妳是來逛的，還是來踢館的？"],["tiangu","我當然是來逛的啦！只是順便看看別的攤子是怎麼賣甜食的嘛。"]],
      },
      river: {
        "1": [["tiangu","你看，月亮映在水裡被水波搖散了，好像湯圓煮破了皮耶。"],["tiangu","渡口就在下游，我的鋪子在那邊開了十年喔。"]],
      },
      quarry: {
        "1": [["tiangu","這塊石頭好平，拿回去當石磨剛剛好耶！"],["player","這麼大一塊石頭，妳先搬得動再說吧。"],["tiangu","哼，我每天都要搬一整鍋紅豆沙，你說我搬不搬得動？"]],
        "2": [["tiangu","少掌櫃，地上黑黑亮亮的這些是什麼？我還以為有人打翻了黑糖。"],["player","那是礦渣，不能撿。"],["tiangu","我知道啦！我只是踢到了嘛。"]],
        "3": [["tiangu","蘑菇會發藍光耶！可是藍色的東西，我不敢放進糖水裡。"]],
        "4": [["tiangu","嘻嘻，你看這整面牆亮晶晶的，看起來全都是冰糖耶！"],["player","那些是水晶不是冰糖，妳不能去舔喔。"],["tiangu","我知道啦！我只是看一看嘛。"]],
        "5": [["tiangu","這裡好熱！要是用這麼大的火來熬糖，糖三兩下就焦掉了！"],["tiangu","不過拿來烤年糕應該不錯，放一下下就好！"]],
        "deep": [["tiangu","這塊石頭燒得紅通通的，好像剛裹好糖的糖葫蘆喔。"],["player","這一顆妳可不能咬。"],["tiangu","嘻嘻，咬下去，牙齒就沒有了。"]],
      },
      tomb: {
        "1": [["tiangu","我最怕這種地方了……少掌櫃，你要不要吃糖？"],["player","現在吃？"],["tiangu","嘴巴裡有甜的，就比較不會怕嘛。給你一顆，我也一顆。"]],
        "2": [["tiangu","有、有東西在看我們對不對？"],["player","妳抓我的袖子抓太緊了。"],["tiangu","哼，我手上都是糖漿，擦在你袖子上而已啦！"]],
        "3": [["tiangu","鬼火藍藍的，一點都不像灶火。"],["tiangu","灶火讓人看了會肚子餓，可是這些鬼火只會讓人看了腳軟。"]],
        "4": [["tiangu","少掌櫃，我每個月都會去掃我娘的墳。埋在這裡的人，是不是都沒有人來看他們呢？"],["tiangu","……等回去以後，我要熬一鍋甜湯，再端一碗來放在這裡給他們。"]],
        "5": [["tiangu","石人石馬站成兩排，像在排隊等糖水。嘻嘻。"],["player","妳剛才還怕成那樣，現在又不怕了嗎？"],["tiangu","我還是很怕啊！所以才要講一點甜的東西來壯膽嘛。"]],
        "6": [["tiangu","綠色的火盆，照得人臉都像艾草青團。"],["tiangu","那口棺材好大喔。我聽說躺在裡面的那位將軍睡了幾百年，醒來的時候還會肚子餓。"]],
        "deep": [["tiangu","……我不喜歡沒有人的渡船。少掌櫃，我們不要上去好不好？"],["player","好，我們站在這裡就好。"]],
      },
      fox: {
        "1": [["tiangu","這林子裡有桃花的香味耶。要是能摘一些回去熬糖水就好了……不行不行，我要先看路。"],["player","小心，妳腳下有樹根！"],["tiangu","哇！……你看，我就說要先看路嘛。"]],
        "2": [["tiangu","霧白得像剛磨好的豆漿，什麼都看不到！"],["player","霧這麼大，妳要跟緊我，不要自己亂走。"],["tiangu","那你要走慢一點嘛，我的腿比較短，會跟不上。"]],
        "3": [["tiangu","溪水亮晶晶的，像撒了一把碎冰糖。"],["tiangu","狐火是藍的，不知道拿來烤東西會不會熟？"]],
        "4": [["tiangu","月亮好大，像一整塊白糖糕。"],["tiangu","每一座都有花耶。這要摘多久啊？牠一座一座放過去，腰一定很痠。"]],
        "5": [["tiangu","神木上掛了好多紅繩，像一串一串的山楂。"],["player","妳要不要也綁一條紅繩許個願？"],["tiangu","不用啦，我的願望不用求神木，我要靠自己一鍋一鍋熬出來。"]],
        "deep": [["tiangu","雪好像篩下來的糖粉！少掌櫃你張開嘴，看接不接得到！"],["player","……接到了，可是沒有味道。"],["tiangu","當然沒有啊，要淋上黑糖才行嘛！"]],
      },
      mech: {
        "1": [["tiangu","這些齒輪轉個不停，好像我鋪子裡那口磨豆的石磨，只可惜它們磨不出豆漿來。"],["player","妳又想到吃的了。"],["tiangu","不然要想什麼？一直想機關的話，我會更怕耶！"]],
        "2": [["tiangu","這麼大的齒輪吊在頭上，掉下來我就變成紅豆泥了！"],["tiangu","兩排銅人站得好整齊，不知道會不會幫忙端碗？"]],
        "3": [["tiangu","三丈高的水車耶！水花噴到臉上涼涼的，好舒服喔！"],["player","裡面好像有機油的味道。"],["tiangu","啊，真的耶！呸呸呸！"]],
        "4": [["tiangu","架子上有一罐糖！……三百年了，已經硬得跟石頭一樣了。"],["tiangu","做粗活的人都愛藏一點甜的在手邊，我娘的爐子旁邊也有一罐。"],["player","台上那個做到一半的機關人，好像在看妳。"],["tiangu","不、不要嚇我啦！"]],
        "deep": [["tiangu","所有齒輪都朝這裡轉，轉得我頭好暈。"],["player","那妳閉上眼睛，我牽妳走過去。"],["tiangu","……那你不可以走太快，也不可以突然放手喔。"]],
      },
      sword: {
        "1": [["tiangu","路邊插了這麼多劍，我看得牙都酸了。等走完這一段，我要吃一顆糖。"],["player","妳出門前不是才吃過？"],["tiangu","那一顆是出門前的份，走完山路還要再吃一顆嘛！"]],
        "2": [["tiangu","一整坑都是劍，像插滿竹籤的糖葫蘆攤。"],["tiangu","哼，可是這裡插的沒有一根是甜的。"]],
        "3": [["tiangu","這潭水好冷，拿來冰鎮綠豆湯一定很棒！"],["player","可是這潭水的水底，沉的全都是斷劍喔。"],["tiangu","……那算了，我不想喝到鐵鏽味。"]],
        "4": [["tiangu","腳底下都是雲耶，好像一大鍋打發的蛋白！"],["tiangu","這裡的風好大。我聽說崖上有一個不肯離開的影子，所以我們說話要小聲一點喔。"]],
        "deep": [["tiangu","少掌櫃，你手借我扶一下。我端糖水從來沒灑過，可是這種路我不行。"]],
      },
      star: {
        "1": [["tiangu","星星像撒在黑糖糕上的芝麻。……我是不是餓了？"],["player","對，妳是餓了。"],["tiangu","哼，那回去你要請我吃宵夜！"]],
        "2": [["tiangu","湖裡的星星比天上還多，像一碗滿出來的酒釀圓子！"]],
        "3": [["tiangu","腳下面是銀河耶……我、我不敢往下看。"],["player","妳把手給我，我們貼著牆慢慢走。"],["tiangu","嘻嘻，那你不可以放開喔。"]],
        "4": [["tiangu","那個大圓球轉得好慢，像我在攪一鍋快起沙的紅豆。"],["tiangu","我娘說過，攪這種快起沙的鍋子，最不能心急了。"]],
        "deep": [["tiangu","河水變成星光往下掉，像糖漿從勺子上滴下去。"],["player","妳不怕嗎？"],["tiangu","怕啊！所以我才一直在想糖漿。"]],
      },
      hulao: {
        "1": [["tiangu","守在這裡的人打了一輩子的仗，大概沒喝過幾碗甜湯，真可憐。"],["player","妳下次要不要帶一鍋來？"],["tiangu","帶啊！紅豆湯好了，紅豆湯放涼了也好喝。"]],
        "2": [["tiangu","這把火燒了一千年？那鍋底早就燒穿了吧！"],["player","烽火台上沒有鍋。"],["tiangu","我知道啦，我是替它心疼柴火嘛。"]],
        "3": [["tiangu","少掌櫃，我們走中間還是走旁邊？……你選一邊，我跟你走同一邊。"]],
        "4": [["tiangu","哇，好大的風，把我的頭髮都吹亂了！"],["tiangu","他一個人練了這麼久，一定很寂寞。要是他肯下來喝一碗甜湯就好了。"]],
        "deep": [["tiangu","我帶了一包冰糖，一顆一顆分給外面的人，不知道夠不夠。"],["player","外面有幾千個人。"],["tiangu","……那我把它敲碎一點。敲碎一點，就夠了。"]],
      },
      xia: {
        "1": [["tiangu","這片沙洲的顏色，就像熬到剛剛好的桃膠！這整座島該不會都是甜的吧？"],["player","妳不要去嚐海水。"],["tiangu","……我已經嚐過了，海水還是鹹的。哼。"]],
        "2": [["tiangu","嘻嘻，這麼大一顆，一顆就能熬一鍋桃子糖水！"],["player","妳的袖子鼓鼓的。"],["tiangu","那是、那是要給你試味道的！一共……六鍋的份！"]],
        "3": [["tiangu","好像一大鍋麥芽糖倒下來！"],["tiangu","石階好濕，少掌櫃你扶我一下嘛。"]],
        "4": [["tiangu","池邊的仙芝會發光耶，不知道能不能燉甜湯？"],["player","妳要先問問這座池子的主人肯不肯讓妳摘。"],["tiangu","池子有主人？……那我小聲一點問。"]],
        "deep": [["tiangu","這座殿好大，可是連一張可以擺點心的桌子都沒有。"],["player","妳要不要坐下來休息一下？"],["tiangu","坐地上嗎？……好啊，那我們就在這裡吃點心。我有帶綠豆糕！"]],
      },
      guixu: {
        "1": [["tiangu","海水是鹹的，流再多也變不成糖水。……我不喜歡這裡。"],["player","那我們走快一點。"],["tiangu","等一下，我放一顆糖在船頭。……這樣，就算回不去，嘴巴裡也是甜的。"]],
        "2": [["tiangu","水往上流耶！那我的糖水倒出來，會不會流回鍋裡？"],["player","妳可以試試看。"],["tiangu","我才不要試，把糖水倒掉太浪費了！"]],
        "3": [["tiangu","骨縫裡的海藻亮亮的，好像糖葫蘆外面那一層糖衣。"],["player","妳不可以舔。"],["tiangu","我沒有要舔！我只是靠近看一下而已！"]],
        "4": [["tiangu","燈塔白白的，像插在漩渦上的一根糖棍。"],["player","妳的手怎麼在發抖？"],["tiangu","底下有東西在翻身……牠翻得好慢，我的心卻跳得好快。"]],
        "deep": [["tiangu","少掌櫃，我們來玩接龍好不好？我先說，「紅豆湯」。"],["player","……湯圓。"],["tiangu","圓……圓……嘻嘻，有人跟我說話，就沒有那麼黑了。"]],
      },
      jing: {
        "1": [["tiangu","鏡子裡的我在笑，可是笑得好假。……原來以前的我，看起來就是這個樣子。"],["player","那現在的妳呢？"],["tiangu","現在？現在是真的在笑啊。……你看，右邊的臉頰會比較鼓。"]],
        "2": [["tiangu","倒過來的桃溪鎮耶，那我鋪子的招牌也是倒的嗎？"],["tiangu","……招牌上寫的，不知道是我的名字，還是我娘的名字。"],["player","妳要過去看看招牌上寫的是誰的名字嗎？"],["tiangu","不要，我怕看了以後會想很多事情。"]],
        "3": [["player","妳也有嗎？"],["tiangu","有啊。放久了，會跟隔夜的糖水一樣變酸。……所以我現在都當天說完！"]],
        "4": [["tiangu","我娘交代過不准哭，所以我都用笑的。"],["tiangu","……少掌櫃，我們走啦，你現在不要看我的臉。"]],
        "deep": [["tiangu","等一下，我找一下。……有了！"],["player","妳在吃什麼？"],["tiangu","糖。甜的。嘻嘻，那我還在。你也含一顆。"]],
      },
      yunque: {
        "1": [["tiangu","這雲看起來像白糖雲片糕，可是吃起來一點味道也沒有，害我白高興一場。"],["player","妳真的吃了？"],["tiangu","我只吃了一小口嘛！"]],
        "2": [["tiangu","柱子上纏著閃電，劈哩啪啦的，像糖下了熱鍋！"],["player","妳離遠一點，不要又想到吃的。"],["tiangu","可是真的很像嘛！糖下鍋的時候，也是「啪」一聲，然後就很香……這裡只有焦味。"]],
        "3": [["tiangu","我熬糖水也用這個算時間。壺乾了鍋就會焦，這裡的人都不怕焦嗎？"],["player","他們大概沒有在煮東西。"],["tiangu","沒有在煮東西，那幹嘛要算時間？"]],
        "4": [["tiangu","爬到最上面了耶！連個賣糖水的都沒有！"],["player","誰會在這裡賣糖水。"],["tiangu","我啊！爬一千級上來的人，一定會買！一碗賣十文！……不對，賣二十文！"]],
      },
      jie: {
        "1": [["tiangu","這個早晨有紅豆沙的味道，跟我熬的一模一樣。可是我今天還沒開火。"],["player","那是誰熬的？"],["tiangu","……是我。這個味道，鹽放得比糖早一點點，只有我會這樣做。"]],
        "2": [["tiangu","哼，大家都不吃完，是嫌菜不好吃嗎？"],["player","菜不是不好吃，是這頓飯一直散不了席，所以沒有人吃得完。"]],
        "3": [["tiangu","書背上不寫字，那要找方子的時候怎麼找嘛。"],["tiangu","窗戶外面不是天……少掌櫃，我不要靠過去。"]],
        "4": [["tiangu","我的糖罐呢？每次都放在這一格的啊……沒有。一粒糖都沒有。"],["tiangu","少掌櫃，等回去以後我馬上熬一鍋甜湯，你一定要吃喔。"]],
        "5": [["tiangu","糖水收乾之前，要趕快起鍋。"],["tiangu","少掌櫃，現在就是那個時候了，對不對？"],["player","對。妳怕嗎？"],["tiangu","怕啊。可是起鍋的時候，誰都不可以走開。"]],
      },
    },
    hailao: {
      market: {
        "gate": [["hailao","哈哈哈！榕樹下那幾個老頭在吹牛，說他們年輕的時候抓過一條比門板還大的魚！"],["hailao","比門板大算什麼！老子在東海抓過比船還長的！少掌櫃，老子過去跟他們比一比！"],["player","人家聊得好好的，你別過去搶話。"],["hailao","……好吧，那老子就坐在旁邊聽。等他們吹得太過分了，老子再開口。"]],   // v159：村口第一次同行
        "dock": [["hailao","這些河船小得跟老子的舢舨差不多。不過船頭那幾個繩結打得不錯，是懂行的人綁的。"],["player","你想念你的船了吧？"],["hailao","誰想了！破浪號有大副顧著，老子放心得很。……少掌櫃，走，去魚行看看有沒有好貨。"]],   // v159：碼頭第一次同行
        "1": [["hailao","哈哈哈！這比碼頭卸貨那天還熱鬧！烤串給老子來二十串！"],["player","二十串烤串，是誰要付錢？"],["hailao","……先記在老子的工錢上！"]],
      },
      river: {
        "1": [["hailao","這麼淺的水，老子的船連底都放不下去。不過月亮倒是跟海上的同一個。"],["player","這條河開不了船，只能撈一些魚蝦。"],["hailao","那就撈！老子撒網的手藝可還沒丟！"]],
      },
      quarry: {
        "1": [["hailao","哈哈哈！這些石料不錯，拿來壓艙剛剛好！"],["player","我是要拿回去蓋房子的。"],["hailao","蓋房子？哼。好吧，拿去蓋房子也行。"]],
        "2": [["hailao","這木樑爛得跟泡了十年的船板一樣。"],["hailao","少掌櫃走中間，別去碰柱子！"]],
        "3": [["hailao","原來地底下也有河！可惜這條河上沒有風，水流也沒有聲音。"],["hailao","流起來不出聲的水，老子可信不過。"]],
        "4": [["hailao","哈哈哈！亮成這樣，夜裡行船都不用點燈了！敲一塊回去掛桅杆上！"],["player","你敲得下來就是你的。"],["hailao","……這水晶好硬，敲不下來！算了，就讓它留在這裡亮吧！"]],
        "5": [["hailao","這熱浪，比南海沒風的正午還悶！"],["player","那種時候，你們在船上怎麼辦？"],["hailao","跳海啊！……這裡沒有海。算了，老子忍一忍。"]],
        "deep": [["hailao","岩漿一漲一落，跟潮水一個樣。"],["hailao","漲潮的時候不能站在低的地方，這裡也一樣。少掌櫃，上來這塊石頭！"]],
      },
      tomb: {
        "1": [["hailao","霧裡頭一塊一塊的碑，像退潮以後露出來的礁石。"],["hailao","霧太大了，咱們慢慢走，別一頭撞到碑上去。"]],
        "2": [["hailao","這林子黑得跟船艙底一樣。老子寧可待在起大浪的海上！"],["player","起大浪不是更可怕嗎？"],["hailao","浪打過來，你看得到啊！……這裡什麼都看不到。"]],
        "3": [["hailao","這些鬼火飄來飄去的，老子在海上也見過這種火。"],["player","在船上看到了，要怎麼辦？"],["hailao","照樣開你的船。你不理它，它自己就散了。"]],
        "4": [["hailao","這些墳上連一塊牌子都沒有。"],["hailao","人走了，總得有塊木牌寫上名字。"],["hailao","算了，老子不說了，咱們走吧。"]],
        "5": [["hailao","石人石馬排兩邊，這位將軍的排場比船隊出海還大！"],["player","你羨慕啊？"],["hailao","誰羨慕了！老子船隊裡的人，個個都會動！"]],
        "6": [["hailao","哈哈哈！這麼多寶箱，夠買三艘大船了！"],["player","那是陪葬品，你敢拿？"],["hailao","……老子不敢拿。聽說棺材裡的那位將軍還沒有睡死。"]],
        "deep": [["hailao","船頭掛著燈，船家卻不見了，哪有人這樣丟下船的？"],["hailao","老子的船就算靠了岸，也一定留一個人守著。丟下船跑掉的，不配叫船家。"]],
      },
      fox: {
        "1": [["hailao","老子在海上不迷路，進了林子就不敢說了。"],["hailao","還好有這排石燈籠，跟港口的引路燈一樣！"]],
        "2": [["hailao","哈哈哈……這下好了，東南西北全是白的，比海上的霧還濃！"],["player","你不是會看風向嗎？"],["hailao","風向？哼。林子裡的風會拐彎，不算數！"]],
        "3": [["hailao","一團一團的藍火，像夜裡海面上會發光的水母。"],["hailao","溪水這麼亮，老子都捨不得踩下去。"]],
        "4": [["hailao","這月亮大得嚇人，這種晚上漲的潮一定兇！"],["hailao","你們先過去。老子走路大聲，等一下踮著腳尖走。"]],
        "5": [["hailao","在懸崖上搭祭壇，跟咱們在船頭拜海神是一個道理。"],["hailao","老子每次出海都拜，拜完照樣翻過兩次船。"],["player","那你還拜？"],["hailao","不拜的話，老子怕翻第三次！"]],
        "deep": [["hailao","這種雪要是下在海上，帆一個時辰就壓垮了！"],["player","那要怎麼辦？"],["hailao","全船的人都爬上去敲冰！手指凍得沒有感覺了，還是得敲。"]],
      },
      mech: {
        "1": [["hailao","這些機關要是裝在船上，老子一個人就能開十艘。"],["player","那你先別踩那塊石板。"],["hailao","哪塊？……哈哈哈，是這塊吧！已經陷下去了！"]],
        "2": [["hailao","這齒輪比老子的舵輪大上一百倍！"],["player","那要幾個人才轉得動它？"],["hailao","老子一個人就夠了！……好吧，再加一個大副。"]],
        "3": [["hailao","好傢伙！把暗河引進來推水車，這個偃師懂水！"],["hailao","老子服氣了。一個人要是這麼懂水，心腸也壞不到哪裡去。"]],
        "4": [["hailao","好傢伙，這滿牆的繩索滑車，比老子船上的還齊全！"],["hailao","可是飯碗還擺在桌邊，筷子也擱著，像一條船漂在海上，人卻一個都不見了。"],["hailao","……老子最怕碰到這種船。"]],
        "deep": [["hailao","所有齒輪都朝這座圓台轉。"],["player","像不像船上掌舵的位置？"],["hailao","……是很像。不過沒有人坐的舵位，咱們可別隨便坐上去。"]],
      },
      sword: {
        "1": [["hailao","山頂上插著劍，海底下沉著船，說起來都是回不了家的東西。"],["hailao","劍穗還在晃，像桅杆上沒有收的破旗。"]],
        "2": [["hailao","這一整坑都是劍！這聲音，跟風灌進空船艙的聲音一模一樣！"],["player","空船艙很可怕嗎？"],["hailao","船艙空了，就表示船上的人都不在了。……走走走，不聽了。"]],
        "3": [["hailao","好冷的水！船上要是有這麼一池，抓回來的魚放三天都不會壞！"],["player","這是人家洗劍的地方。"],["hailao","老子知道！說說而已，又沒有真的要放！"]],
        "4": [["hailao","哈哈哈！這麼大一把劍，拿來當船錨都夠了！"],["player","那你要不要去拔拔看？"],["hailao","拔？哼。聽說崖上有東西守著，老子不佔這個便宜。"]],
        "deep": [["hailao","風一吹就響，跟滿港的桅索一樣！"],["hailao","桅杆斷了也是這樣朝天戳著。那一年的風，老子到現在還記得。"]],
      },
      star: {
        "1": [["hailao","在海上，老子靠這幾顆星認方向。站這麼近看，反倒認不出來了。"],["player","你認不出星星，那我們回程要怎麼辦？"],["hailao","哈哈哈！順著台階往下走就是了，還能走到天上去？"]],
        "2": [["hailao","流星砸出來的湖！水面比沒有風的海還平。"],["hailao","星星全掉在水裡，這種夜最適合下錨睡覺。"]],
        "3": [["hailao","腳下是銀河！這比走跳板刺激多了！少掌櫃，腿別軟！"],["player","可是你自己的手也在抖。"],["hailao","放屁！那是風吹的，不是老子在抖！"]],
        "4": [["hailao","老子的船上也有一個這種渾天儀，不過只有巴掌大。"],["hailao","老子靠它認星認了三十年，原來它的祖宗長這個樣子！"],["player","見到祖宗了，要不要拜一下？"],["hailao","當然要拜！咱們跑船的可不能忘本！"]],
        "deep": [["hailao","河到這裡就斷了，水直直往下掉！"],["player","海也有盡頭嗎？"],["hailao","老子跑了三十年的船，沒有看過海的盡頭。要是有，大概就長這個樣子！"]],
      },
      hulao: {
        "1": [["hailao","陸上的仗早就打完了，這些兵卻還站在這裡不走。咱們海上的人走了，至少還有浪送他一程。"]],
        "2": [["hailao","烽火跟燈塔一樣，都是點給遠處的人看的。"],["hailao","這把火燒了一千年，可是它要等的人早就不會來了。"]],
        "3": [["hailao","這地形跟開進死港一樣！前面沒路，後面有人堵！"],["player","那我們現在該怎麼辦？"],["hailao","怎麼辦？進都進來了，穩著走，別亂轉！"]],
        "4": [["hailao","哈哈哈！隔這麼遠，老子的汗毛都站起來了！"],["player","你是怕了嗎？"],["hailao","是高興！老子好久沒有看過這麼會打架的人了！"]],
        "deep": [["player","外面的兵，怎麼到現在還不散？"],["hailao","沒有人喊散啊！船沉了，當頭的沒有喊跳船，底下的人就會一直站在甲板上。"],["hailao","……當頭的人不能不開口下令，這個道理老子懂。"]],
      },
      xia: {
        "1": [["hailao","這片海老子跑了大半輩子，卻從來沒找到過這座島。……這回老子服了。"],["player","回去要不要跟老水手們說？"],["hailao","說了也沒有人會信！……不管，老子還是要說，說到他們信為止！"]],
        "2": [["hailao","這些樹的根到底紮在哪裡，老子實在看不懂！"],["player","要不要摘一顆嚐嚐？"],["hailao","嚐！跑船的看到新鮮果子，沒有不吃的道理！"]],
        "3": [["hailao","哈哈哈！這瀑布的水聲，比大浪拍船頭還響！"],["player","你說什麼？水聲太大了，我聽不到！"],["hailao","我說！石階很滑！走穩一點！……這小子，耳朵還沒有老子的好！"]],
        "4": [["player","這裡連一點風都沒有。"],["hailao","沒有風才要小心！"],["hailao","水太靜的地方，底下多半有大傢伙。"]],
        "deep": [["hailao","好大的一座殿！拿來放老子的船都還有剩！"],["player","船要怎麼運上來？"],["hailao","……開上來啊！剛才那道瀑布，老子看差不多可以！"]],
      },
      guixu: {
        "1": [["hailao","跑船的都聽過這個地方，也都說千萬別來。……老子今天偏要看一眼。"],["hailao","……沉在這裡的船居然有這麼多。"],["hailao","艙裡還亮著燈。是哪一條船的弟兄，還在等人來接？"]],
        "2": [["hailao","水往上流？老子跑了三十年船，沒見過這種潮！"],["player","你的頭髮也往上飄了。"],["hailao","頭髮？哼。……還真的！"]],
        "3": [["hailao","這麼大的鯨，老子只在老水手的故事裡聽過。"],["hailao","骨頭一路排到燈塔底下，像是牠自己游到這裡才躺下的。"]],
        "4": [["hailao","有燈的地方，就有人盼著船回來！"],["player","你以前也看過這種燈嗎？"],["hailao","看過。起大霧的時候，全船的人都盯著那一點，沒有一個人敢眨眼睛。……今天老子要來謝謝點燈的人。"]],
        "deep": [["hailao","跑船的最怕這種死靜。"],["hailao","弟兄們都說海底下有海底下的規矩，不能大聲。……老子這不是在小聲說嗎！"]],
      },
      jing: {
        "1": [["hailao","鏡子裡有一艘船，那艘船老子認得。……算了，不說了，咱們走吧。"],["player","好，我不問。走吧。"]],
        "2": [["player","裡面會不會也有一個你？"],["hailao","哈哈哈！那個老子一定正倒著擦桌子！……不知道他的船，還在不在。"]],
        "3": [["hailao","喂！台上的！有話就說清楚！"],["player","他聽不到的。"],["hailao","……老子知道。老子就是忍不住。"]],
        "4": [["hailao","「如果」？放屁！"],["hailao","海上沒有如果，舵打下去就是打下去了。"],["hailao","……這個道理老子知道，老子比誰都清楚。"]],
        "deep": [["hailao","白茫茫一片，比大霧鎖海還乾淨。"],["player","這種時候，在海上要怎麼辦？"],["hailao","敲鐘！沒有鐘就用喊的！喂——！老子在這裡！……你也喊！"]],
      },
      yunque: {
        "1": [["hailao","這不就是天上的海嗎？可惜手邊沒有帆，不然老子真想在這片雲上開一趟船。"],["player","船開上來了，要往哪裡去？"],["hailao","管他往哪裡！先開了再說！……好啦，還是得開回客棧吃晚飯。"]],
        "2": [["hailao","雷打在柱子上！在海上碰到這種雲，老子早就下令收帆了！"],["player","樓裡有一盤棋，要看嗎？"],["hailao","看！……下到一半人就跑了？這是哪個兔崽子，輸不起啊？"]],
        "3": [["hailao","船上也用漏壺算更，壺乾了是要挨罵的！老子年輕的時候，就因為打瞌睡忘了添水，被罰刷了三天甲板！"]],
        "4": [["hailao","哈哈哈！爬到頂了！老子要看看，到底是海大，還是天大！"],["player","結果呢？"],["hailao","……雲太多了，看不到海。算平手！"]],
      },
      jie: {
        "1": [["hailao","這個早晨的風向，老子記得。可是老子明明沒過過這一天。"]],
        "2": [["hailao","那邊那個大嗓門的，是不是老子？酒碗還是滿的！"],["player","是你。看來你也被留在這裡了。"],["hailao","喂！那個老子！喝完就回家！別賴在人家店裡！"]],
        "3": [["hailao","這些書排得跟碼頭上的貨一樣多，可是書脊上都沒有寫字。"],["hailao","像沒寫船名的水程簿。……是誰的船，跑了這麼多趟？"]],
        "4": [["hailao","酒窖的門開著。……老子藏在第三排後面那罈也不見了，果然不是咱們家。"],["player","你在酒窖藏了酒？"],["hailao","……走走走！這個地方不能待！"]],
        "5": [["hailao","少掌櫃，老子跑船就認一件事，潮水不等人！"],["hailao","現在潮要退了，再不出港就來不及了。你說往哪走，老子海老大跟著！"]],
      },
    },
    zhongwan: {
      market: {
        "gate": [["zhongwan","少掌櫃，那個敲著梆子走過去的人，也是更夫嗎？他敲得好大聲。"],["player","那是村裡打更的老何。人間打更要大聲，大家聽到了，才會記得關好門窗、熄掉燈火。"],["zhongwan","我在天闕都敲得很輕，怕把睡著的仙人吵醒。……原來在人間，報更是要讓大家聽見的。我記住了。"]],   // v159：村口第一次同行
        "dock": [["zhongwan","少掌櫃，這裡的味道好重。"],["player","那是魚腥味，碼頭都是這個味道。"],["zhongwan","天闕上只有雲，雲是沒有味道的。……少掌櫃，我有一點喜歡這個味道。"]],   // v159：碼頭第一次同行
        "1": [["zhongwan","這裡有好多燈。少掌櫃，攤子上那個紅紅一串的東西是什麼？"],["player","那個叫糖葫蘆，是甜的，我買一串給妳吃吧。"],["zhongwan","原來它叫糖葫蘆。……我記住了。"]],
      },
      river: {
        "1": [["zhongwan","少掌櫃，月亮掉在水裡，碎掉了。"],["player","水流過去就會合起來，妳等一下。"],["zhongwan","……真的合起來了。我是第一次看到水裡的月亮。"]],
      },
      quarry: {
        "1": [["zhongwan","這些石頭堆在這裡，沒有人來拿嗎？"],["player","石場荒廢很多年了，現在歸我們撿。"],["zhongwan","沒有人要的地方就叫荒廢。……我記住了。"]],
        "2": [["zhongwan","少掌櫃，這裡走一步會響兩聲，前面一聲，後面一聲。"],["player","那是坑道裡的回音，不是有人跟著我們。"],["zhongwan","我巡夜的時候一個人走，也只有一聲。……我可以走你旁邊嗎？"]],
        "3": [["zhongwan","這裡的蘑菇會發光。在天闕的夜裡，只有星星會亮。"]],
        "4": [["zhongwan","少掌櫃，水晶摸起來是冷的。"],["player","妳以為會是熱的嗎？"],["zhongwan","嗯。我點過的燈都是熱的。我以為會亮的東西，都是熱的。"]],
        "5": [["zhongwan","這裡好熱。下面那條紅色的河一直在動。"],["zhongwan","天闕上很冷，我巡夜的時候都要一直搓手。……我現在手不冷了。"]],
        "deep": [["zhongwan","天闕的夜裡，也只聽得到我那口小鐘的聲音。那種安靜，是大家都睡著了。"],["zhongwan","……這裡的安靜不太一樣，好像有誰還醒著。"]],
      },
      tomb: {
        "1": [["zhongwan","少掌櫃，這裡的石頭為什麼都是歪的？"],["player","底下的土鬆了，立久了就歪了。"],["zhongwan","……那我走路再輕一點。"]],
        "2": [["zhongwan","樹後面有東西在看我們。"],["zhongwan","我在雲階上也常常往下看人間的燈。原來被別人盯著看，是這種感覺。"]],
        "3": [["zhongwan","這些墓一座一座排得很整齊。少掌櫃，上面飄著的火不會燙嗎？"],["player","那是鬼火，別伸手去摸。"],["zhongwan","……嗯，那我不摸。"]],
        "4": [["zhongwan","這裡的月亮是紅的，連土堆也照得紅紅的。"],["zhongwan","沒有名字的人，也有人跟他們說過再見嗎？"]],
        "5": [["zhongwan","這些石頭做的人和馬站得好直。少掌櫃，他們在這裡站了多久？"],["player","這座陵是很久以前蓋的，他們大概站了幾百年吧。"],["zhongwan","幾百年啊。……我知道幾百年有多長。"]],
        "6": [["zhongwan","這裡的火是綠色的。箱子雖然很多，可是都不是放給活人拿的。"],["zhongwan","……少掌櫃，那口棺材裡面有聲音。"]],
        "deep": [["zhongwan","雲階上的燈沒有人點，這一盞卻有人替它添油。"],["player","妳看得出來？"],["zhongwan","油是滿的，應該是剛剛才添過。……少掌櫃，那個人是不是還在附近？"]],
      },
      fox: {
        "1": [["zhongwan","燈籠自己亮起來了，而且是一盞亮完，下一盞才跟著亮。"],["zhongwan","……它們是要我們跟著燈往裡面走。"]],
        "2": [["zhongwan","天闕的雲也是這樣，白得什麼都看不見。可是雲階只有一條，不會走錯。這裡……我分不出來。"],["player","抓著我的袖子，別走散了。"],["zhongwan","……好，我抓住你的袖子了。"]],
        "3": [["zhongwan","有藍色的火飄在水上。水裡面也亮亮的，那也是火嗎？"],["zhongwan","原來水裡的是倒影，我蹲下來看才看懂。"]],
        "4": [["zhongwan","這裡的月亮好大。每一隻石頭小狐狸的前面都放著花。"],["zhongwan","有花就表示還有人記得牠們。……我覺得這樣很好。"]],
        "5": [["zhongwan","這棵樹掛了這麼多願望，晚上會不會很重？"],["player","妳也可以掛一個上去。"],["zhongwan","……我想不到要求什麼。明天的更不要敲錯，這樣算不算？"]],
        "deep": [["zhongwan","我走雲階也不留腳印，那是我故意把腳步放輕的。這裡的腳印是被雪蓋掉的。"]],
      },
      mech: {
        "1": [["zhongwan","少掌櫃，牆裡面一直有喀啦喀啦的聲音。"],["player","那是齒輪在轉，每轉一圈就響一聲。"],["zhongwan","……我以前也是這樣。走完一圈，敲一聲。"]],
        "2": [["zhongwan","大齒輪帶著整座殿在轉。"],["zhongwan","它跟漏壺不一樣。漏壺的水會滴完，可是它不會停，一直在轉。"]],
        "3": [["zhongwan","原來那些齒輪是水在推的。"],["zhongwan","少掌櫃，水停了的話，齒輪就都停了嗎？"]],
        "4": [["zhongwan","少掌櫃，這裡還留著一盞燈。做東西的人，是不是很怕黑？"],["player","也可能是怕自己回來的時候，看不到路。"],["zhongwan","……嗯。我每天出去巡夜，也會在房裡留一盞。"]],
        "deep": [["zhongwan","這裡好亮，可是一個人也沒有。"],["zhongwan","……天闕的夜裡也是這樣，燈座都在，就是沒有人跟我說話。"]],
      },
      sword: {
        "1": [["zhongwan","這些劍插在雪裡，都生鏽了，可是劍上的穗子還在搖。"],["player","山上風大，穗子才會一直搖。"],["zhongwan","原來是風吹的。……看起來像它們在跟人揮手。"]],
        "2": [["zhongwan","坑裡面有聲音，很細很細，像一口很小的鐘在響。"],["zhongwan","……我聽錯了，那不是鐘，是劍在響。"]],
        "3": [["zhongwan","水底都是斷掉的劍。少掌櫃，為什麼把劍埋起來之前要先洗過？"],["player","大概是想讓它乾乾淨淨地走。"],["zhongwan","要乾乾淨淨地走。……我記住了。"]],
        "4": [["zhongwan","下面全是雲。"],["zhongwan","……這裡跟天闕有一點像，天闕的下面也全是雲。"]],
        "deep": [["zhongwan","少掌櫃，這裡的聲音好吵，我怕你叫我的時候，我會聽不到。"],["player","那妳拉著我的袖子好了。"],["zhongwan","……好。"]],
      },
      star: {
        "1": [["zhongwan","這種台階我很熟。天闕的也是白的，也是這麼長。"]],
        "2": [["zhongwan","少掌櫃，湖裡的星星可以撈嗎？"],["player","撈起來只有水，我試過了。"],["zhongwan","……原來撈起來只有水，那我就不撈了。"]],
        "3": [["zhongwan","天闕的路上也沒有欄杆。"],["player","那妳晚上一個人走，不怕掉下去嗎？"],["zhongwan","每走十步，就摸一下牆上的燈座。……這裡沒有燈座，我摸你的袖子可以嗎？"]],
        "4": [["zhongwan","那個大圓球在轉。它是在報時辰嗎？"],["player","那是渾天儀，看星星用的。"],["zhongwan","渾天儀。它不出聲，那就不算報更。"]],
        "deep": [["zhongwan","河流到這裡就斷了。星星一顆一顆往下掉，可是沒有聲音。"],["zhongwan","石頭上有爪痕。雷閣的柱子上也有，那是雷閣舊主磨爪子留下的。"]],
      },
      hulao: {
        "1": [["zhongwan","少掌櫃，這裡的月亮是紅的。"],["player","妳在天闕看過紅的月亮嗎？"],["zhongwan","看過一次。……那天晚上，雷打了很久。"]],
        "2": [["zhongwan","少掌櫃，火旁邊放著一個很小的凳子。"],["player","是守火的人坐的吧。"],["zhongwan","嗯，凳子腳磨短了一截。……他坐了很久。"]],
        "3": [["zhongwan","少掌櫃，牆上的弩還沒有放開。"],["player","所以別站在正中間，免得被弩箭射到。"],["zhongwan","……嗯，我靠著牆邊走。"]],
        "4": [["zhongwan","樓上沒有點燈，他只靠月亮練。"],["player","他看得清楚嗎？"],["zhongwan","走熟了的地方，不用看。……我以前也不用看。"]],
        "deep": [["zhongwan","少掌櫃，外面的兵一直沒有睡。"],["player","他們大概是不敢睡。"],["zhongwan","……那我出去替他們報個時辰。有人報時，就會有人換班，就可以睡一下了。"]],
      },
      xia: {
        "1": [["zhongwan","已經半夜了，這裡還是亮的。"],["zhongwan","……這裡的天不會黑。那島上的人要怎麼知道明天已經到了？"]],
        "2": [["zhongwan","少掌櫃，這個可以吃嗎？"],["player","先摘一顆帶著，能不能吃等回去再說。"],["zhongwan","要等回去再說。……我記住了。"]],
        "3": [["zhongwan","石階被水濺得很滑。"],["player","妳走路不是一向都沒有聲音嗎？"],["zhongwan","沒有聲音是一回事，會不會滑倒是另外一回事。……你的手借我一下。"]],
        "4": [["zhongwan","……池子裡的水動了一下，可是剛才沒有風。"]],
        "deep": [["zhongwan","這座殿很大，門也沒有關。"],["player","要是妳巡夜，會不會進來看一看？"],["zhongwan","會站在門口看。我以前的規矩是不可以進殿的。……今天可以進來嗎？"]],
      },
      guixu: {
        "1": [["zhongwan","有一艘船的艙裡還亮著燈。"],["player","妳想去看看嗎？"],["zhongwan","……燈亮著，是還有人在等嗎？"]],
        "2": [["zhongwan","少掌櫃，那座宮殿的門口也有燈座，是倒過來的。"],["player","別一直抬頭看，看久了頭會暈。"],["zhongwan","……我已經暈了。"]],
        "3": [["zhongwan","風吹過骨頭的縫，會有嗚嗚的聲音。"],["player","妳會怕嗎？"],["zhongwan","……不會。牠好像在說「還沒到、還沒到」。我們再走一下吧。"]],
        "4": [["zhongwan","有人在這裡守燈，跟我巡夜報更一樣，都是晚上的差事。"],["player","那妳們見了面，會說什麼？"],["zhongwan","……「今晚沒事。」這樣就可以了。"]],
        "deep": [["zhongwan","這裡沒有更鼓，也沒有漏壺。待久了，會不知道現在是什麼時辰。"],["zhongwan","這裡比天闕的夜還黑。少掌櫃，我每走幾步就報一聲，你就知道我在哪裡。……平安。……平安。"]],
      },
      jing: {
        "1": [["zhongwan","……鏡子裡的我太多了。少掌櫃，哪一個才是現在的我？"],["player","就是現在抓著我袖子的這一個。"]],
        "2": [["zhongwan","中間那一間是我們的客棧。門口有掛鈴，可是裡面沒有人出來招呼。"],["player","妳要不要去敲敲看？"],["zhongwan","不要。……我們家的門，不用敲就會開。"]],
        "3": [["zhongwan","台上的人演完了，又從頭演。每一次都是在同一個地方轉身。"],["player","妳看得好仔細。"],["zhongwan","我以前也是走同一條路，在同一個地方轉身。……原來從旁邊看，是這個樣子。"]],
        "4": [["zhongwan","「那時候」是已經過去的晚上。更夫報過的更，不會再報第二次。"],["player","那妳現在要報哪一個？"],["zhongwan","……現在的這一個。亥時，天冷，把衣服穿好。"]],
        "deep": [["zhongwan","這裡沒有牆，也沒有台階，我不知道要怎麼巡。"],["player","那就繞著我走一圈吧。"],["zhongwan","……好。一圈。平安。"]],
      },
      yunque: {
        "1": [["zhongwan","這裡我認得。我每一夜都從第一級走到最後一級。"],["player","這些燈都沒有點。平常是誰負責點的？"],["zhongwan","我沒有看過有人來點。我都是一個人摸黑走，走完了，再把台階掃一遍。踩到灰會有聲音。"],["zhongwan","……今天是第一次有人跟我一起走。"]],
        "2": [["zhongwan","柱子上的閃電不會打人，不要怕。以前雷閣舊主睡在這裡，我巡夜都繞到外面走。"],["zhongwan","桌上那盤棋，我從窗外看了很多年。黑子和白子，一顆都沒有動過。"]],
        "3": [["zhongwan","還在滴的那幾個，以前都是我每晚添水。"],["zhongwan","少掌櫃，等我一下，我把水添滿再走。……不會很久。"],["player","我幫妳提水。"]],
        "4": [["zhongwan","這裡是望更樓，天闕最高的地方。樓頂那個木架，是我巡完夜掛鐘的地方。"],["zhongwan","我每一夜報完五更，就把鐘掛上去，然後回去睡。天亮以後的事，不歸更夫管。"],["player","那妳在這麼高的地方，看過日出嗎？"],["zhongwan","沒有，因為天亮的時候我已經睡了。下一次我想晚一點睡，看看日出。"]],
      },
      jie: {
        "1": [["zhongwan","牆上一片一片的，都是過去的日子。我只認得晚上的那幾片。"],["player","那早上的那些呢？"],["zhongwan","早上我都在睡覺。……原來大家的早上，是這個樣子。"]],
        "2": [["zhongwan","……他們是在等誰說一聲散席嗎？"],["player","妳要不要報一聲更？"],["zhongwan","三更了——。……沒有人抬頭。"]],
        "3": [["zhongwan","少掌櫃，窗外面不是天。……外面沒有人報更。"]],
        "4": [["zhongwan","門口沒有掛鈴。"],["zhongwan","……這裡沒有人要回來，所以才沒有掛。我不喜歡。"],["player","我也不喜歡。等我們回去，我馬上就把灶火生起來。"]],
        "5": [["zhongwan","漏壺的水滴完了，我會再添。這個沙漏我不想添，我想看它流完之後的明天。"],["player","那我們就一起看它流完吧。"]],
      },
    },
    guqu: {
      market: {
        "gate": [["guqu","打更的梆子，敲三下就停一下，一直都是這個拍子。"],["guqu","這個拍子很老了，大概比我在天上彈的那首曲子還要老。"],["player","人間打更，已經打了好幾百年了。"],["guqu","……難怪它這麼穩。"]],   // v159：村口第一次同行
        "dock": [["guqu","少掌櫃，請聽。卸米的挑夫在喊號子，一個人起頭，其他人跟著應。"],["guqu","喊一聲，走一步，肩上的米袋就跟著拍子上了岸。"],["player","你要把它記下來嗎？"],["guqu","要。他們卸完這一船就收工了，我得趁現在記下來。"]],   // v159：碼頭第一次同行
        "1": [["guqu","鑼聲、叫賣聲、油鍋的聲音，這裡每一攤的拍子都不一樣。"],["guqu","三百年只聽一首曲子，我都忘了，這麼多聲音同時響也不會覺得吵。"],["player","這麼多人擠在一起喊，你管這個叫不吵？"],["guqu","……應該說是熱鬧。這個詞我好久沒有用到了。"]],
      },
      river: {
        "1": [["guqu","這條溪水的拍子很穩，一直都是同一個速度。"],["guqu","少掌櫃，請先不要說話，我想把它記下來。"]],
      },
      quarry: {
        "1": [["guqu","這些石頭敲起來，每一塊的音都不同，像這一塊就偏高。"],["player","你是來撿石料的，還是來調音的？"],["guqu","……兩樣都是。這一塊偏高的石頭，我想帶回客棧。"]],
        "2": [["guqu","鐵軌上的礦車一推就響，是很低的一個音。"],["guqu","這三百年來，我都沒有聽過這麼舊的聲音。"]],
        "3": [["guqu","這條河流得沒有聲音。會流動的東西卻不出聲，讓我有點不習慣。"]],
        "4": [["guqu","水晶輕輕一碰就響，很乾淨，像最細的那根弦。"],["player","別敲太大力，敲碎了很可惜。"],["guqu","我只用指甲輕輕碰，不會敲碎的，請放心。"]],
        "5": [["guqu","熱浪一陣一陣地湧上來，像有人在打很慢的鼓。"],["guqu","底下還有一個更重的拍子，不是岩漿打出來的。"]],
        "deep": [["guqu","火的聲音忽快忽慢，很難跟它合拍子。"],["player","你不用連這個都合。"],["guqu","……習慣了。聽到什麼聲音，手指就自己動起來了。"]],
      },
      tomb: {
        "1": [["guqu","這裡的霧太濃，聲音都傳不出去。我撥一下弦，三步以外就聽不見了。"]],
        "2": [["guqu","少掌櫃，請聽。有風，可是這裡的樹葉一片都沒有響。"],["player","……那剛才沙沙的聲音是什麼？"],["guqu","我也想知道。我們走快一點吧。"]],
        "3": [["guqu","這些鬼火飄得很整齊，像有人躲在暗處替它們打拍子。"]],
        "4": [["guqu","這裡的烏鴉叫得沒有拍子，都是想到了才叫一聲。"],["guqu","埋在這裡的人，應該從來沒有人為他們彈過曲子。回去以後，我想替他們補一首。"],["player","他們要是聽得到，一定會高興的。"]],
        "5": [["guqu","這條墓道很長，腳步聲要過很久才會傳回來。"],["guqu","少掌櫃，可以請你再走幾步嗎？我想數回音有幾拍。"],["player","……好吧，那你負責數，我負責走。"]],
        "6": [["guqu","火盆燒得一點聲音都沒有。這麼大的一座墳堂，只有那口棺材裡有動靜。"]],
        "deep": [["guqu","水停了，船也停了。"],["guqu","……曲子停下來的時候，台下的人會等下一個音。這裡停了這麼久，也不知道是誰在等。"]],
      },
      fox: {
        "1": [["guqu","燈籠一盞接一盞地亮起來，像有人照著譜在點燈。"]],
        "2": [["guqu","霧裡的竹子被風吹得互相敲，每一聲都一樣。"],["guqu","我平常是靠聲音認路的，可是在這片竹林裡不管用。"],["player","那就跟緊我，我靠運氣認路。"]],
        "3": [["guqu","狐火飄動的時候有很輕的聲音，像有人在旁邊吹氣。"],["guqu","原來火也可以這麼安靜。"]],
        "4": [["guqu","這麼大的月亮，我在天上也沒見過。"],["guqu","因為天上一直是黃昏，所以月亮從來不出來。"]],
        "5": [["guqu","風一吹過紅繩，燈籠就互相碰在一起，聽起來像很多人在小聲說話。"],["guqu","神木後面還有一個聲音，那個不是風。"]],
        "deep": [["guqu","雪落下來沒有聲音，我們踩上去也沒有聲音。"],["guqu","少掌櫃，請你說一句話，隨便什麼都好。"],["player","……這樣可以嗎？"],["guqu","可以，謝謝。我剛才以為是我的耳朵壞了。"]],
      },
      mech: {
        "1": [["guqu","喀、喀、喀。這裡每一塊石板陷下去的時候，都是同一個音。"],["guqu","少掌櫃，請照這個速度走，很好聽。"],["player","我是怕踩到機關，才走這麼慢的。"]],
        "2": [["guqu","整座大殿只有一個拍子，而且三百年來都沒有亂過。"],["guqu","這跟我在天上彈琴的時候一樣，所以我知道那有多累。"]],
        "3": [["guqu","原來整座地宮的拍子，是從這架水車開始的。"],["guqu","只要水不停下來，這裡的每一個齒輪就都不能出錯。"]],
        "4": [["guqu","這裡的齒輪轉起來有高有低，聽久了像在哼一首歌。"],["guqu","第七個音一直沒有出來。大概就差那一個還沒裝上去的零件吧。"]],
        "deep": [["guqu","所有齒輪都對著這座圓台轉，像樂師們在等領頭的人坐下。"],["guqu","我不想坐這個位子。"]],
      },
      sword: {
        "1": [["guqu","風吹過劍穗的時候，會有一點沙沙的聲音。"],["guqu","每一把劍鏽得不一樣，響起來也不一樣。"]],
        "2": [["guqu","坑底有劍在響。它的音很準，可是沒有人替它接下一句。"]],
        "3": [["guqu","這池水很冷，連水聲聽起來都是硬的。"],["guqu","斷掉的劍都沉在池子底下。少掌櫃，斷了的東西就應該放在這種地方嗎？"],["player","你是在想你琵琶上斷掉的那根弦吧。"],["guqu","……嗯，我是有一點想到它。"]],
        "4": [["guqu","雲都在我們腳下，風吹到崖邊還會轉一圈才離開。"],["guqu","那把大劍被風吹得嗡嗡響，一直是同一個音。"]],
        "deep": [["guqu","這裡的劍，每一柄響的音都不一樣，合在一起卻不難聽。"]],
      },
      star: {
        "1": [["guqu","天上的路，也是這樣用星光點燈的。"],["player","看到這個，你會想回去嗎？"],["guqu","不會。天上的路很亮，可是沒有人在路上走。"]],
        "2": [["guqu","湖面很平，丟一顆石子進去，聲音會傳很遠。"],["guqu","少掌櫃，可以請你丟一顆嗎？"],["player","……好，我丟了。聽起來怎麼樣？"],["guqu","很好聽。可以請你再丟一顆嗎？"]],
        "3": [["guqu","我第一次離它這麼近。原來它流得這麼慢，一點聲音都沒有。"],["player","你在天上沒有靠近看過？"],["guqu","他們說樂師不可以離開座位。"]],
        "4": [["guqu","渾天儀轉一圈，會有一聲很低的響。"],["player","我什麼也沒聽到。"],["guqu","你把手貼在石頭上。……對，就是現在。"]],
        "deep": [["guqu","星光掉下去，沒有回音。"],["player","沒有回音，會怎麼樣？"],["guqu","就不知道有多深。……少掌櫃，請你不要站在那塊石頭上。"]],
      },
      hulao: {
        "1": [["guqu","風裡有很遠的鼓聲，那是一千多年前才有的打法。"]],
        "2": [["guqu","烽火燒的聲音很大，可是底下還有號角聲，一直在吹同一句。"],["player","有號角嗎？我怎麼只聽到火在燒的聲音？"],["guqu","……那個號角聲可能只有樂師才聽得到，請你不要在意。"]],
        "3": [["guqu","如果在這裡彈錯一個音，就會聽見它從四面牆各彈回來一次。"]],
        "4": [["guqu","樓上那個人舞戟的拍子很穩，一步都沒有踩錯。"],["guqu","可是那個人一直從頭再來，沒有往下一段走。……這種感覺我懂。"]],
        "deep": [["guqu","帳子外面有一個人在吹笛子，吹得不好，一直停。"],["player","是哪裡的曲子？"],["guqu","不知道。……應該是他家鄉的。他把後面那一段忘記了。"]],
      },
      xia: {
        "1": [["guqu","這片晚霞我在天上每天都看，只是從來沒有從底下看過。"],["player","從底下看，有什麼不一樣？"],["guqu","底下有人會說「哇」。天上沒有。"]],
        "2": [["guqu","這裡的桃花一直都不謝。天上也是這樣，沒有任何東西會結束。"],["player","花不會謝，聽起來很不錯啊。"],["guqu","……如果連續看上三百年，就不一定覺得不錯了。"]],
        "3": [["guqu","瀑布的聲音蓋過一切，我說話要大聲一點。"],["guqu","以前我會來這裡練新的指法，因為彈錯了也沒有人聽得見。"]],
        "4": [["guqu","瑤池的水很靜，仙芝的光會跟著水紋一起動。"],["player","牠是不是也在聽你說話？"],["guqu","……以前我在這裡彈琴的時候，牠也會浮上來聽。不知道牠還記不記得。"]],
        "deep": [["guqu","這裡是我以前彈琴的地方，我的位子就在屋頂那個圓口底下。"],["guqu","這三百年來，我每天都坐在這裡。現在回頭看，才發現這座殿原來這麼空。"],["player","你要不要坐回去彈一曲？"],["guqu","……不用了。現在我比較想回客棧彈給大家聽。"]],
      },
      guixu: {
        "1": [["guqu","船板被水擠得吱吱響，每一艘船的音高都不一樣。"],["guqu","有一間船艙亮著燈，可是裡面沒有聲音。"]],
        "2": [["guqu","這裡的聲音，也是往上跑的。"],["guqu","我撥了一下弦，結果聲音是從頭頂傳回來的。少掌櫃，你聽聽看。"],["player","真的是從上面傳回來的，聽得我有點頭暈。"]],
        "3": [["guqu","風穿過骨頭，聽起來像一支很大的簫。"],["guqu","這隻鯨活著的時候，聲音應該很好聽。"],["player","牠早就只剩骨頭了，你怎麼知道牠的聲音好聽？"],["guqu","因為牠的骨架這麼大，發出來的聲音共鳴一定很好。"]],
        "4": [["guqu","漩渦裡面有一個很慢的拍子，是活的東西發出來的。……少掌櫃，牠剛剛停了一拍。牠聽到我們了。"]],
        "deep": [["guqu","我是第一次待在完全沒有聲音的地方。"],["guqu","這裡唱得出聲音嗎？……我不想試。我怕有人跟著唱。"]],
      },
      jing: {
        "1": [["guqu","鏡子裡的每一個我都抱著琵琶，可是沒有一個在彈。"],["player","他們為什麼不彈？"],["guqu","大概是在等人叫他們彈。……我以前也是這樣。"]],
        "2": [["guqu","可是裡面沒有炒菜聲，也沒有人吵架，一點都不像我們那一間。"],["player","原來你是靠吵架聲認客棧的。"],["guqu","……除了吵架聲，我還靠摔碗的聲音認。"]],
        "3": [["guqu","……沒說出口的話，跟沒彈出來的音很像。我不太想看下去。"]],
        "4": [["guqu","這面鏡子裂開的聲音，很像琵琶的弦斷掉的那一下。"],["guqu","少掌櫃，請讓我站遠一點。"],["player","好，那你就站到我後面來吧。"]],
        "deep": [["guqu","這裡什麼都沒有，連回音都聽不到。"],["guqu","……我哼一句試試看。還好，曲子我都還記得。"]],
      },
      yunque: {
        "1": [["guqu","這裡每一級台階踩上去的音都不一樣，一千級走完就是很長的一首曲子。"],["guqu","少掌櫃，這一首我好像走過。"]],
        "2": [["guqu","這裡的雷聲沒有拍子，什麼時候響都說不準。"],["player","你以前怕打雷嗎？"],["guqu","不怕。……是不喜歡。每次快要彈完了，它就響。"]],
        "3": [["guqu","這幾只壺滴得快慢差一點點，合起來卻不亂。"],["guqu","這是我聽過最有耐心的合奏。"],["player","可是這種滴水聲聽久了會讓人想睡。"],["guqu","……我也是有一點想睡。"]],
        "4": [["guqu","樓頂有一個掛小鐘的木架，不知道那口鐘敲起來是什麼音。"],["guqu","我猜它的聲音應該很輕，因為夜裡敲的鐘是不會把人吵醒的。"]],
      },
      jie: {
        "1": [["guqu","這裡每一步的回音都疊在一起，像同一首曲子彈了很多遍，沒有一遍彈完。"],["player","一遍都沒有嗎？"],["guqu","沒有。每一遍，都停在差不多的地方。"]],
        "2": [["guqu","這麼多人坐在一起，卻聽不到碗筷的聲音。"],["player","這樣不是比較安靜嗎？"],["guqu","不是安靜。是曲子一直沒有收尾，坐著的人會很累。"]],
        "3": [["guqu","這些書，翻的時候沒有聲音。"],["guqu","少掌櫃，窗外那個不是天，請不要靠太近。"],["player","我本來就沒打算靠近。"]],
        "4": [["guqu","聽不到鍋鏟聲，也沒有人喊上菜。"],["guqu","這裡看起來跟雲來客棧一模一樣，可是客棧是有聲音的。"],["player","等我們回去以後，客棧的聲音讓你聽個夠。"]],
        "5": [["guqu","砂往下流的聲音很細，我要很專心才聽得到。"],["guqu","曲子彈到最後一句的時候，聲音也是這麼輕。……我想聽聽看，下一首是什麼。"]],
      },
    },
    hongxiao: {
      market: {
        "gate": [["hongxiao","榕樹下那位阿婆坐著聊天，腳尖還一點一點地在打拍子。"],["hongxiao","我看她年輕的時候，一定會跳舞。"],["player","妳看得出來？"],["hongxiao","看腳就知道。她坐著的時候，腳尖是踮起來的，那是跳過舞的人才有的習慣。"]],   // v159：村口第一次同行
        "dock": [["hongxiao","以前戲班走水路，我們就睡在戲船的船艙裡，一晃就是一整夜。"],["hongxiao","我常在船頭練轉圈，練到船家拿竹篙敲船板罵人。"],["player","為什麼罵妳？"],["hongxiao","船會晃啊，你以為呢？……不過我在船頭轉了那麼多圈，一次都沒掉下去過。"]],   // v159：碼頭第一次同行
        "1": [["hongxiao","夜市這種地方我很熟。戲班以前就是在這種地方搭台的，只要鑼一敲，人就圍過來了。"],["hongxiao","你看我做什麼？我只是聞到烤串的味道而已。既然來了，你就請我吃吧。"],["player","行，那我買兩串，我們一人一串。"]],
      },
      river: {
        "1": [["hongxiao","戲班散掉的那天，我就是在這樣的河邊跳了一整夜的舞。不過今天我不跳了，陪你走一走吧。"],["hongxiao","我不會撈魚，你別指望我。……算了，把網子拿來，我就試一次。"]],
      },
      quarry: {
        "1": [["hongxiao","這裡滿地都是碎石頭，我這雙鞋都要磨壞了。你走慢一點，等我一下。"],["player","要不要我背妳？"],["hongxiao","你想得美。……你扶我一下就好了。"]],
        "2": [["hongxiao","你看，茶碗、草帽都沒帶走，連鞋子都掉了一隻。"],["hongxiao","這裡的人說走就走，就跟戲班散夥的時候一樣。"]],
        "3": [["hongxiao","這裡又濕又冷，我的袖子都黏在手上了。"],["hongxiao","不過這些蘑菇的藍光倒是挺好看的，照在臉上就像上了妝一樣。"]],
        "4": [["hongxiao","這裡亮成這樣，比我站過的哪一個戲台的燈都還要亮。"],["hongxiao","哼，你別一直看我，要看就看水晶。"],["player","可是水晶又不會像妳一樣轉圈。"],["hongxiao","你真多事。"]],
        "5": [["hongxiao","這裡熱死了，我臉上的妝都要花了。"],["hongxiao","……看什麼看，我的妝花了也比你好看。走啦，走快一點。"]],
        "deep": [["hongxiao","這裡這麼紅、這麼亮，偏偏一個看戲的都沒有。"],["hongxiao","可惜了，穿紅的站在這裡最好看。……你別推我，我又沒說我要跳。"]],
      },
      tomb: {
        "1": [["hongxiao","這裡這麼安靜，連一個拍手的人都沒有。……我才不是害怕，我只是不習慣這麼安靜。"],["player","那妳抓著我的手做什麼？"],["hongxiao","……你的手比較暖。怎麼，借一下要錢嗎？"]],
        "2": [["hongxiao","樹後面有東西在看我們。……喂，看什麼看？沒看過跳舞的人嗎？"],["hongxiao","哼，被人盯著看這種事我最習慣了。我們走吧。"]],
        "3": [["hongxiao","鬼火飄來飄去的，倒像戲台邊的燈。"],["hongxiao","……只是坐在底下的這些，都不會替我鼓掌。"]],
        "4": [["hongxiao","月亮紅成這樣，烏鴉還叫個不停。"],["hongxiao","這些墳連一塊碑都沒有。……我娘的墳前至少還有一塊木牌。"],["hongxiao","我們走吧，這種地方不要待太久。"]],
        "5": [["hongxiao","石人石馬排在兩邊，像等著開場的龍套。"],["hongxiao","可惜站得太直了，一點身段都沒有。"]],
        "6": [["hongxiao","這麼多的寶箱，全都是拿來陪一口棺材的。"],["hongxiao","班主要是看到這些寶箱，大概連死人的錢都敢捲走。……棺材裡面有動靜，你小心一點。"],["player","妳對班主的怨氣，比這座墓裡的怨氣還要重。"]],
        "deep": [["hongxiao","這船頭掛燈的樣子，跟我們以前的戲船一模一樣。"],["hongxiao","……戲船開走以後，留在岸上的那一個最難受。姑奶奶不喜歡這裡，走了走了。"]],
      },
      fox: {
        "1": [["hongxiao","這片林子的霧會跟著人轉。要是有鼓點，我能在裡面跳上一整夜。"],["player","這裡哪來的鼓點？"],["hongxiao","你拍手不就有了？……算了算了，狐狸都在看，回去再說。"]],
        "2": [["hongxiao","這霧跟著我轉，轉兩圈我就分不出方向了。"],["hongxiao","……我平常轉三十圈都不會暈的。你拉著我走吧。"],["player","原來妳也會暈。"],["hongxiao","……就你話多，把我拉好就對了。"]],
        "3": [["hongxiao","藍色的火就這樣飄在水面上。……還滿好看的。"],["hongxiao","哼，我只是說好看，又沒有說想在這裡多待。"],["player","那我們就再多看一下吧。"],["hongxiao","……只看一下，看完我們就走。"]],
        "4": [["hongxiao","這裡的月亮大得嚇人，人站在底下，影子都像在戲台上。"],["hongxiao","可惜底下的看倌都睡著了。……我們走小聲一點。"]],
        "5": [["hongxiao","樹上掛滿了紅繩，都是來這裡求願的人掛上去的。"],["hongxiao","我不求這個。我想要的戲台，姑奶奶會靠自己跳出來。"],["player","那妳盯著那條空繩子看什麼？"],["hongxiao","……我只是在看它的紅色染得正不正。"]],
        "deep": [["hongxiao","冷死了！我得一直跳，才不會凍僵。"],["player","那妳跳吧，我替妳打拍子。"],["hongxiao","你的手都凍紅了，還打什麼拍子！放進袖子裡啦！"]],
      },
      mech: {
        "1": [["hongxiao","這些齒輪轉得真整齊，比戲班的鼓手還要準，可惜一點人味都沒有。"],["player","妳不是最喜歡踩著拍子跳嗎？"],["hongxiao","踩拍子是踩拍子，可是每一步都一模一樣，那叫走路，不叫跳舞。"]],
        "2": [["hongxiao","整座大殿都在轉。我跳了這麼多年舞，還沒有站過會自己轉的台子。"],["player","在這上面跳，會更好看嗎？"],["hongxiao","會更容易摔。……不過摔得漂亮，也會有人鼓掌。"]],
        "3": [["hongxiao","你往後站一點，這水車轉一圈就往外潑一次水。"],["player","妳的鞋……"],["hongxiao","濕了。……哼，算了，我不跟它計較。"]],
        "4": [["hongxiao","桌上那個機關人只做了一半，連手都還沒有裝上去。"],["hongxiao","……做到一半就被人丟下不管，這種事我看得太多了。"],["player","爐火還燒著，說不定人只是走開一下。"],["hongxiao","班主當初也是跟我們說，他只是走開一下。"]],
        "deep": [["hongxiao","平常我看到空的台子就想上去跳。……可是這一座我不想上去，總覺得哪裡不對。"]],
      },
      sword: {
        "1": [["hongxiao","這麼多劍插在地上，沒有一把是拿來跳舞的。看著有點可惜。"],["hongxiao","……你看，那條紅穗子打的是同心結。是哪個姑娘替他打的吧。"]],
        "2": [["hongxiao","這一整個坑裡都是劍，而且底下還有聲音傳上來。"],["hongxiao","……就像散場以後，還有人留在台下哼著曲子。我聽了很不舒服。"]],
        "3": [["hongxiao","這池水冷得刺骨，你可別叫我去碰。"],["player","那我替妳擋著，免得水濺到鞋子。"],["hongxiao","……你怎麼知道我最怕弄濕鞋？"]],
        "4": [["player","風這麼大，妳抓著我吧。"],["hongxiao","……那我就抓一下。只有一下喔。"],["player","妳已經抓很久了。"],["hongxiao","風還沒有停嘛。"]],
        "deep": [["hongxiao","……以前戲班有一支舞要踩刀山，刀是木頭的。這裡的是真的，你可別學我轉圈。"]],
      },
      star: {
        "1": [["hongxiao","這座台子比哪個戲台都高。在這裡跳舞，星星就是看客。"],["player","台階這麼長，妳爬上去還有力氣跳嗎？"],["hongxiao","這是兩回事。爬台階用的是腿，跳舞用的是這裡。……不要亂看，我是說心！"]],
        "2": [["hongxiao","……你看什麼？我只是用水面照一下臉而已。我的妝沒有花吧？"],["player","妝沒有花，妳這樣很好看。"],["hongxiao","……哼。算你會說話。"]],
        "3": [["hongxiao","腳下就是一條銀河，連欄杆都沒有。"],["hongxiao","我才不是怕高。……不過你還是走外側吧。"]],
        "4": [["hongxiao","這才叫做戲台啊。台子又圓又大，抬起頭來全是星星。"],["hongxiao","我娘一輩子都沒有站過像樣的戲台。……要是她能來看一眼這座台子就好了。"],["hongxiao","那個大圓球的旁邊有東西在。跳舞的事情，我們等一下再說吧。"]],
        "deep": [["hongxiao","星光一直往下掉，好像散場的時候，有人從樓上撒花瓣。"],["player","那不是很漂亮嗎？"],["hongxiao","漂亮呀。可是花瓣撒完了，就沒有下一場了。"]],
      },
      hulao: {
        "1": [["hongxiao","班主說過，唱戲唱到虎牢關，台下坐的不一定是活人。……原來是真的。"],["player","那妳要不要唱一段給他們聽？"],["hongxiao","我是跳舞的，又不會唱！……等打完了，我跳一小段好了。小小的一段。"]],
        "2": [["hongxiao","熱死了，我的妝都要花了。"],["player","沒有花，還是很好看。"],["hongxiao","……你騙人的時候，眼睛都不會眨一下耶。"]],
        "3": [["player","妳怎麼一直低著頭？"],["hongxiao","我在看地板。這裡踏一步，四邊都有回聲，會讓人算錯拍子。"],["hongxiao","……你先走。我踩你的拍子。"]],
        "4": [["hongxiao","樓上有個人在舞戟。……他的身段真好，連一步都沒有亂。"],["hongxiao","可惜沒有人在看他。我也曾經一個人跳給月亮看，所以我知道那種滋味。"],["player","現在有兩個人在看了。"]],
        "deep": [["hongxiao","……人都餓著肚子，仗卻還是得照打。這就跟散夥前的戲班差不多，沒飯吃也得上台。"]],
      },
      xia: {
        "1": [["hongxiao","這裡的晚霞一整夜都不會散嗎？那在這裡演戲就不用點燈了。"],["hongxiao","……等一下，我的鞋子裡進沙了。你肩膀借我扶著。"]],
        "2": [["hongxiao","風一吹，花瓣就一直落，樹上卻一朵都沒有少。……班主要是看到，一定會想把這棵樹搬回去。"],["hongxiao","……這蟠桃一顆就這麼大。你去摘一個下來，我只吃一半就好。"],["player","那另一半要給誰吃？"],["hongxiao","……另一半當然是給你，你真多事。"]],
        "3": [["hongxiao","好像一整匹紅綢掛下來。"],["hongxiao","……要是能拿來做舞衣該有多好。這石階很滑，你走在前面吧。"],["player","怎麼又是我走前面啊。"]],
        "4": [["player","妳怎麼忽然走得這麼輕？"],["hongxiao","池子裡有東西在睡覺。……你站到我旁邊來，不准踩到樹枝。"]],
        "deep": [["hongxiao","殿頂上開了一個圓口，光正好照在大殿的中間。這是給人站著表演的位子。"],["player","妳要不要站上去？"],["hongxiao","……不要。這個位子已經有主人了。人不在，也不能亂站。"]],
      },
      guixu: {
        "1": [["hongxiao","海水一直往下掉，連聲音都被吞進去了。……你站在我旁邊，不要亂走。"],["player","妳的手好冰。"],["hongxiao","我、我天生手就冰！……不要放開啦。"]],
        "2": [["hongxiao","我的裙子怎麼往上飄了！……你給我把眼睛看著前面！"],["player","我什麼都沒看。"],["hongxiao","哼，最好是這樣。"]],
        "3": [["hongxiao","這裡走起來，好像走在一件大裙子的裡面，一根一根都是裙撐。"],["player","妳的裙子也有這麼多根嗎？"],["hongxiao","……你、你問這個做什麼！走你的路！"]],
        "4": [["hongxiao","站在這種地方，風一吹，裙子跟頭髮全都亂了。"],["player","那妳站到塔的後面去。"],["hongxiao","……不要。你站在這裡，我就站在這裡。"]],
        "deep": [["hongxiao","奇怪，我的腳步聲跑到哪裡去了？"],["hongxiao","……沒有腳步聲，就等於沒有拍子。沒有拍子的地方，我一步都不想多待。"]],
      },
      jing: {
        "1": [["hongxiao","鏡子裡的我還在戲班，穿的是那件舊紅衣。……我不看了，走吧。"],["player","那件舞衣，妳還留著嗎？"],["hongxiao","留著啊，壓在箱子最底下。……已經穿不下了。不是變胖！是長高了！"]],
        "2": [["hongxiao","……那間客棧裡的表演台是空的。"],["player","因為妳在這裡啊。"],["hongxiao","哼，那裡沒有我，台子當然是空的。你還滿會說話的嘛。"]],
        "3": [["hongxiao","他站的位置不對。那句話要往前走半步再說，後面的人才聽得到。"],["player","妳要上去教他嗎？"],["hongxiao","……沒用的。他要說給誰聽，那個人根本就不在台下。"]],
        "4": [["hongxiao","那面鏡子都裂成這樣了，居然還掛在半空中。"],["player","它掛在上面，會不會掉下來？"],["hongxiao","不知道，走快一點啦！……裡面那個人，吵得我心很煩。"]],
        "deep": [["hongxiao","連影子都沒有，那我跳給誰看？"],["hongxiao","……算了，你在這裡，我就轉一圈。你數著，少一拍都要說。"],["player","一、二、三……七拍，剛剛好。"]],
      },
      yunque: {
        "1": [["hongxiao","踩在雲上，腳底是軟的。這種地方，轉個圈都不知道會轉到哪裡去。"],["player","那妳轉慢一點，我在旁邊接著。"],["hongxiao","……你說的喔。我轉了，你要是沒有接到，我可是會生氣的。"]],
        "2": [["hongxiao","柱子上纏著閃電。別碰，我的頭髮已經豎起來了。"],["player","真的豎起來了，要不要我幫妳壓著？"],["hongxiao","不准碰！……也不准笑！"]],
        "3": [["hongxiao","這個聲音，好像在後台等著上場，等了又等，一直沒有人來叫你。"],["player","那妳都怎麼辦？"],["hongxiao","壓腿啊。壓到有人叫為止。……有一次壓到天亮，才知道那天沒有開戲。"]],
        "4": [["hongxiao","這裡就是最高的地方了嗎？裡面是空的，只有樓頂上有一個用來掛鐘的木架。"],["hongxiao","……有人每晚爬這麼高，就為了掛一口小鐘。這個人比我還守規矩。"]],
      },
      jie: {
        "1": [["hongxiao","這個早晨我好像過過，連大堂的光都一樣。可是我想不起來是哪一天。"],["player","那天妳穿什麼？"],["hongxiao","紅的……不對，我每一天都穿紅的！這種問題有什麼用啊！"]],
        "2": [["hongxiao","那個位子的客人，每次都坐第一排看我跳舞。……他今天沒有在看我。"],["player","他好像誰都看不到。"],["hongxiao","……哼。那我也不跳給他看。"]],
        "3": [["hongxiao","我以前跳過的那些場，也都記在這些書裡面嗎？"],["hongxiao","……你別往窗外看，外面不對勁。看我就好。"]],
        "4": [["hongxiao","表演台的柱子上沒有掛著舞鞋。……這裡不是我們那間客棧。"],["player","嗯，我們那間客棧比這裡吵多了。"]],
        "5": [["hongxiao","這麼大的台子，就擺一座沙漏，連個唱戲的都沒有。"],["hongxiao","……流光了就流光了吧。往後的每一場，姑奶奶都還要接著跳下去。"],["player","我會在台下看。"],["hongxiao","……你想得美。要看的話，你就給我坐到第一排來。"]],
      },
    },
    xiaoqi: {
      market: {
        "gate": [["xiaoqi","少掌櫃，這座牌坊的橫樑夠寬，我站上去頂碗，整條驛道都看得到！"],["player","半夜三更的，驛道上只有打更的老何。"],["xiaoqi","那就演給老何一個人看。他明天走遍全村，大家就都知道夜市有個會頂碗的陸小七了。"]],   // v159：村口第一次同行
        "dock": [["xiaoqi","我以前也在碼頭擺過攤，可是一個銅板都沒賺到。"],["player","為什麼？"],["xiaoqi","碼頭的人半夜忙著卸貨、搬魚，誰有空看我丟碗？他們只會問我那幾個碗賣不賣，說拿來裝魚剛好。"]],   // v159：碼頭第一次同行
        "1": [["xiaoqi","這裡是我的地盤！那個位置看到沒？我以前就在那兒頂碗。"],["xiaoqi","現在換成賣烤串的了。……他的烤串還不錯，我不跟他計較。"],["player","你剛剛明明瞪了他一眼。"]],
      },
      river: {
        "1": [["xiaoqi","打水漂我可以連跳九下。……好啦，七下。看好了！"],["player","我數過了，只跳了四下。"],["xiaoqi","那是因為那顆石頭不夠扁，這次不算！"]],
      },
      quarry: {
        "1": [["xiaoqi","這裡黑成這樣，剛好輪到我上場。我吞一口火來幫大家照路。"],["xiaoqi","……哎呀，月亮出來了。那我就不吞了，省下一口油。"]],
        "2": [["xiaoqi","這兩條鐵軌細細的，剛好可以走！少掌櫃你看，我單腳站……"],["player","木樑都爛了，你想把整條坑道震下來嗎？"],["xiaoqi","我走路又沒有聲音！……好啦，我下來就是了。"]],
        "3": [["xiaoqi","蘑菇自己會發藍光，不用點火。摘幾朵回去擺攤，一定很多人看。"],["player","那你以後就不用吞火了。"],["xiaoqi","那可不行，吞火是壓軸的！"]],
        "4": [["xiaoqi","鏘鏘！滿屋子都是亮的！我在這裡丟三顆球，牆上會有三百顆。"]],
        "5": [["xiaoqi","我吞的火跟這裡的熔岩比起來，根本就只是蠟燭。"],["player","你不要又想跟它比。"],["xiaoqi","不比了不比了，我認輸，我還想留著眉毛。"]],
        "deep": [["xiaoqi","少掌櫃，這裡的火要是肯聽我的話，我就是全天下最紅的雜耍藝人了。"],["player","它看起來不太像會聽話的樣子。"],["xiaoqi","所以我才站在你後面啊。"]],
      },
      tomb: {
        "1": [["xiaoqi","師父說，賣藝的不要在墳前耍寶，人家笑不出來。……我今天安分一點。"],["player","那你手上為什麼還轉著一個碗？"],["xiaoqi","……是手自己轉的啦。收起來，我現在就收起來。"]],
        "2": [["xiaoqi","少掌櫃，走夜路要吹口哨，這樣就不會怕了。"],["player","那你怎麼不吹？"],["xiaoqi","……我嘴巴太乾，吹不出來。"]],
        "3": [["xiaoqi","鬼火飄得好穩，都不會掉。……我沒有在偷學，我只是看一下。"]],
        "4": [["xiaoqi","烏鴉叫成這樣，比喝倒采還難聽。"],["xiaoqi","少掌櫃，你走路看一下，那邊凸起來的也是墳，別踩到人家了。"]],
        "5": [["xiaoqi","石人石馬站了幾百年，都不用領賞錢。"],["player","那你像它們那樣站著不動，站得住一炷香嗎？"],["xiaoqi","半炷香可以。……好啦，其實我連半炷香都站不住。"]],
        "6": [["xiaoqi","綠色的火我沒看過。棺材這麼大，裡面躺的一定不是普通人。"],["xiaoqi","寶箱我不碰喔。客人丟錯的賞錢我都會還回去了，何況是死人的錢。"]],
        "deep": [["xiaoqi","……這條河我不想過。"],["xiaoqi","師父以前跟我說過，半夜看到掛青燈的船，千萬不要招手。……少掌櫃，你手放下來。"]],
      },
      fox: {
        "1": [["xiaoqi","這林子的燈會自己一盞一盞亮，比我的把戲厲害。能不能教我？"],["player","你先問問燈籠願不願意收徒弟。"]],
        "2": [["xiaoqi","少掌櫃，你抓著我的袖子，我方向感很好。"],["player","那邊是我們剛剛走過來的地方。"],["xiaoqi","……那換你帶路，我抓你的袖子。"]],
        "3": [["xiaoqi","好耶，一團一團藍色的火！這個才是狐火吧？"],["xiaoqi","要是能帶一團回夜市，我就不用再買燈油了。"]],
        "4": [["xiaoqi","月亮這麼大，像有人把它拉近了。"],["xiaoqi","這些小石像都在看著路。我靠旁邊走，才不會踩到墳前的花。"]],
        "5": [["xiaoqi","這塊地好平喔，拿來翻筋斗剛剛好！……少掌櫃你不要瞪我，我沒有要翻。"],["xiaoqi","聽說守祭壇的是隻老狐狸，尾巴黑得像墨。我們小聲一點。"]],
        "deep": [["xiaoqi","雪下得這麼大，地上一個腳印也沒有。那我們自己的腳印呢？"],["player","……我們走過的地方也沒有留下腳印。"],["xiaoqi","哎呀，這種事你不要講出來啦。"]],
      },
      mech: {
        "1": [["xiaoqi","聽說裡面的機關人走路比我頂碗還穩。要是它們出來賣藝，我就沒飯吃了。"],["xiaoqi","每走一步，石板就喀一聲。那我用翻筋斗的過去，是不是就不會踩到了？"],["player","你翻過去以後，落地的時候還是會踩到。"],["xiaoqi","……喔，對耶，我沒想到。"]],
        "2": [["xiaoqi","整座大殿都在轉耶。我要是站在中間不動，看起來會不會像是我在轉？"],["player","你站站看。"],["xiaoqi","……不行，頭好暈，看客都變成兩個了。"]],
        "3": [["xiaoqi","三丈高的水車！我要是在上面走一圈，夜市的人會把賞錢丟到滿出來。"],["player","掉下去的話，賞錢是我幫你收嗎？"],["xiaoqi","你收一半，另一半幫我買藥。"]],
        "4": [["xiaoqi","少掌櫃你看，這裡有一隻會自己翻跟斗的小木猴！……啊，只翻了半圈就卡住了。"],["xiaoqi","他一定是做來逗誰開心的。變把戲的人看得出來。"]],
        "deep": [["xiaoqi","這麼多輪子，要是每一個上面都放一顆球……少掌櫃，你想不想看？"],["player","現在不是表演的時候。"],["xiaoqi","我知道啦。我就是想一下，想一下就比較不會怕了。"]],
      },
      sword: {
        "1": [["xiaoqi","這麼多劍！……我只會丟飛刀，劍太重，丟不遠。"],["player","那你可不要亂丟。"],["xiaoqi","我沒有要丟啦！我連摸都不敢摸。"]],
        "2": [["xiaoqi","坑裡全部都是劍。……底下有聲音，是劍自己在叫嗎？"],["player","你不要把頭探那麼出去。"],["xiaoqi","我平衡很好的！……好，我退一步。"]],
        "3": [["xiaoqi","少掌櫃，我手比較長，剛才撿到一枚銅板！就在池子邊邊！"],["player","那可能是誰放在那裡的。"],["xiaoqi","……喔。那我放回去，放得跟原來一模一樣。"]],
        "4": [["xiaoqi","少掌櫃，這裡風好大！我要是在這裡撐一把傘，會不會飛起來？"],["player","會，而且就回不來了。"],["xiaoqi","……那我把傘收好。"]],
        "deep": [["xiaoqi","少掌櫃，這種地方要踮著腳走，屁股夾緊。……你不要笑，這是真功夫。"],["player","好，我踮著腳走。"]],
      },
      star: {
        "1": [["xiaoqi","這麼高，丟一枚銅板下去，要多久才聽得到響？……我不丟，我捨不得。"]],
        "2": [["xiaoqi","湖裡的星星比天上還多。我伸手撈一顆看看。……哎呀，是水。"],["player","不然你以為是什麼？"]],
        "3": [["xiaoqi","腳下面是銀河，沒有地。我走過繩索，可是繩索下面至少有人接。"],["xiaoqi","少掌櫃，你走前面，我看著你的腳走。"]],
        "4": [["xiaoqi","那個大圓球自己在轉，轉得比我的盤子還久。我的盤子最多轉到客人喝完一杯茶。"],["xiaoqi","聽說有一頭狼守在這上面，眼睛像兩顆星星。"]],
        "deep": [["xiaoqi","前面沒有路了耶。少掌櫃，我們要不要數一二三一起往後退？"],["player","你數，我拉著你。"],["xiaoqi","一、二……不行不行，你先退！你退了我才敢退！"]],
      },
      hulao: {
        "1": [["xiaoqi","這裡的鬼排隊排得真整齊，比夜市排隊買包子的還整齊。"]],
        "2": [["xiaoqi","這把火燒了一千年都沒熄。我吞的火連一口氣都撐不到。"],["player","你不要想去吞那個。"],["xiaoqi","我沒有要吞，我只是拿來比一下而已！"]],
        "3": [["xiaoqi","站在這種地方表演，觀眾一定不給賞錢，只給箭。"]],
        "4": [["player","樓上那個人，算不算你的同行？"],["xiaoqi","不算不算！"],["xiaoqi","我是耍把戲的，所以我看得出來，那個人耍的不是把戲。"]],
        "deep": [["xiaoqi","這裡的椅子只有一張。少掌櫃，打仗的時候，大家都是站著吃飯的嗎？"],["player","可能沒有飯，也就不用坐了。"],["xiaoqi","……餓久了，肚子就不叫了，只會一直想睡。這種事我知道一點點。"]],
      },
      xia: {
        "1": [["xiaoqi","滿天都是紅的，像有人把火吞下去又吐出來。這個我可學不來。"],["xiaoqi","少掌櫃，我們來比誰先跑到水邊！我數到三……三！"]],
        "2": [["xiaoqi","桃子跟我的拳頭一樣大！我可以拿三顆來拋。"],["player","你拋完以後，要把桃子還回去。"],["xiaoqi","……拋完我吃一顆，還兩顆。"]],
        "3": [["xiaoqi","石階好滑。不過沒關係，我走過比這個更滑的竹竿。"],["player","那你怎麼走得比我還慢？"],["xiaoqi","這叫穩！……好啦，走竹竿的時候，底下有鋪稻草嘛。"]],
        "4": [["xiaoqi","聽說池子裡住著一條大蛟，鱗片跟晚霞同一個顏色。"],["player","你想看嗎？"],["xiaoqi","想看一眼。……就一眼，看完我們就跑，好不好？"]],
        "deep": [["xiaoqi","屋頂開了一個洞，光照下來剛好一圈，像幫誰留的台子。"],["xiaoqi","可是台上沒有人。……沒人的台子最冷清了。"]],
      },
      guixu: {
        "1": [["xiaoqi","水全都往下掉。我的銅板要是滾下去，就真的找不回來了。"],["player","那你把銅板拿在手上。"],["xiaoqi","拿著了。一、二、三、四……少掌櫃，你是不是剛剛還欠我一枚？"]],
        "2": [["xiaoqi","水往上流耶！那我往上丟球，球是不是就不會掉下來了？"],["player","那你丟一顆試試看。"],["xiaoqi","……球飛上去就不見了。少掌櫃，那是我最好的一顆球。"]],
        "3": [["xiaoqi","我從這一根，跳到那一根，再翻下來！少掌櫃你看好！"],["player","等一下，那是人家的骨頭。"],["xiaoqi","……對喔。那我用走的，走到那一頭再跟牠鞠個躬。"]],
        "4": [["xiaoqi","燈塔蓋在漩渦正中間，守燈的人膽子真大。"],["player","你敢不敢在這裡面睡一個晚上？"],["xiaoqi","有人陪就敢。……一個人的話，我會講笑話給自己聽，講到天亮。"]],
        "deep": [["xiaoqi","我講話的聲音，好像被吃掉一半。"],["xiaoqi","少掌櫃，你講個笑話好不好？不好笑也沒關係。……你還在吧？"],["player","在。我就在你旁邊。"]],
      },
      jing: {
        "1": [["xiaoqi","鏡子裡那個是師父。……他還沒喝酒，還在教我疊銅板。走吧，少掌櫃。"],["player","要不要多看一會兒？"],["xiaoqi","不要。那個老酒鬼，看久了又要罵我。"]],
        "2": [["xiaoqi","是倒過來的夜市！我以前擺攤的位置跑到天上去了。"],["xiaoqi","那邊那間是我們的客棧吧？連招牌歪的角度都一樣。"]],
        "3": [["xiaoqi","都沒有人鼓掌耶。……我來鼓一下好了。"],["player","我也幫他鼓一下。"],["xiaoqi","啪啪啪！……你看，他有停一下！真的，他剛剛有停一下！"]],
        "4": [["xiaoqi","少掌櫃，有一片碎片照出來的你，鼻子歪一邊！"],["player","你自己的耳朵也有三個。"],["xiaoqi","真的耶！哈哈哈！……你看，笑一下就聽不到那個聲音了。"]],
        "deep": [["xiaoqi","你看好喔，銅板在左手。……現在在哪裡？"],["player","在右手。"],["xiaoqi","不對，在你的袖子裡！嘿嘿，手還會動，我就沒事！"]],
      },
      yunque: {
        "1": [["xiaoqi","要是在雲上頂碗，碗摔下去也不知道會碎在誰家的屋頂上。……我還是先把碗收起來。"],["player","一千級台階，你要不要倒立走上去？"],["xiaoqi","我走過最多的是三十級！……三十級就有人給一枚銅板。一千級的話，你要給我多少？"]],
        "2": [["xiaoqi","柱子上纏著閃電！這個比吞火厲害太多了。"],["player","你不會想吞吧？"],["xiaoqi","我只想，要是我變戲法的時候後面有這個，根本不用敲鑼，全鎮的人都會跑過來。"]],
        "3": [["player","你怎麼一直在點頭？"],["xiaoqi","我在打拍子！滴、答答、滴……這種拍子我抓得住！要是有球就好了！"]],
        "4": [["xiaoqi","這裡空空的，我講話都有回音。"],["player","你要不要講個笑話？"],["xiaoqi","「從前有一個人爬樓梯——」……（有一個人爬樓梯——）……哈哈，後面那個接得比我還快！"]],
      },
      jie: {
        "1": [["xiaoqi","怪了，這一段我覺得我演過。同一個把戲，同一批人，一模一樣。"],["player","那後面會怎麼樣？"],["xiaoqi","我想想……演到這裡，你會說「那後面會怎麼樣」。……啊！"]],
        "2": [["xiaoqi","散不了的場子最累人，要散場才算演完。"],["xiaoqi","少掌櫃，等一下出去，你要跟我說一聲「辛苦了」喔。"]],
        "3": [["xiaoqi","我從第一本疊到這裡，可以疊到天花板耶！"],["player","你不要拿書來疊羅漢。"],["xiaoqi","……好啦。可是少掌櫃，窗戶外面那個，真的不是天。我不想一直看著它，才去玩書的。"]],
        "4": [["xiaoqi","我頂碗的那個角落也在，地上還有我畫的圈圈。……可是沒有人看。"],["player","回去以後，我會坐在第一排看你頂碗。"],["xiaoqi","那我們說好了喔。"]],
        "5": [["xiaoqi","少掌櫃，把戲的最後一招都是最難的，因為台下的人全都盯著看。"],["xiaoqi","這裡沒有人看，我還是有點腿軟。……我陪你演完。"]],
      },
    },
    qiushui: {
      market: {
        "gate": [["qiushui","村口離水太遠了，聽不到水聲，我有點不習慣。"],["player","這裡走到溪邊，不過一刻鐘的路。"],["qiushui","一刻鐘已經很遠了。……你走快一點，我想早點走到碼頭。"]],   // v159：村口第一次同行
        "dock": [["qiushui","那艘船尾綁紅布的，是我的船。我不出船的時候，就綁在這裡。"],["player","不怕被人划走嗎？"],["qiushui","不怕。我打的是漁家的結，外人解不開。……船底好像積水了，我下去舀一下就回來。"]],   // v159：碼頭第一次同行
        "1": [["qiushui","夜市的人太多了，我的眼睛忙不過來。不過那一攤的魚不新鮮，你別跟他買。"],["player","隔這麼遠，妳也看得出來魚新不新鮮嗎？"],["qiushui","看得出來，因為那一攤的魚眼睛都是濁的。"]],
      },
      river: {
        "1": [["qiushui","這裡我每天都來。水的顏色很清，明天會是好天氣。"],["qiushui","今晚蝦都待在水淺的地方。你要抓的話，手伸下去要慢一點。"],["player","妳怎麼知道蝦在哪裡？"],["qiushui","我是看水的。蝦躲在哪裡，那裡水面的動靜就不一樣。"]],
      },
      quarry: {
        "1": [["qiushui","地底下有水聲，應該是一條暗河。這種暗河裡的魚是沒有眼睛的。"],["qiushui","那邊的石頭堆得很高，你別站在下面。"]],
        "2": [["qiushui","牆上有一道一道的水痕，這裡以前淹過水，淹到我的肩膀這麼高。"],["player","現在還會淹嗎？"],["qiushui","不會，痕跡都乾透了。你放心走。"]],
        "3": [["qiushui","找到了，我在上面聽到的就是這條河。"],["qiushui","我哥說過，水不出聲的地方最深，所以你別靠太近。"],["player","那河邊這些會發光的蘑菇是什麼呢？"],["qiushui","這個我不知道，我只懂魚。"]],
        "4": [["qiushui","這裡好亮，就像太陽照進淺水的時候，水底的石頭都在發光。"]],
        "5": [["qiushui","這條河整條都是燒紅的，我沒有哪一艘船能下這種水。"],["qiushui","河底下有東西在動，而且那東西很重。"]],
        "deep": [["qiushui","我沒有看過紅色的水，看不出它有多深。"],["qiushui","我哥教過我，看不出深淺的水，就不要踩下去。你也是。"]],
      },
      tomb: {
        "1": [["qiushui","我爹說，水邊撈到的東西要還回去，山上的也一樣。別亂撿。"],["qiushui","霧壓得很低，你要看好腳下。"]],
        "2": [["qiushui","……林子裡有東西在看我們。"],["qiushui","就像水底下的大魚，牠就算不動，你也知道牠在那裡。"]],
        "3": [["qiushui","鬼火在飄。我夜裡在溪上也看過，我哥說千萬別跟著它走。"],["player","那妳自己跟著鬼火走過嗎？"],["qiushui","……小時候跟過一次。我跟了一段路，船就擱淺了，是我哥把我拖回去的。"]],
        "4": [["qiushui","……這裡這麼多人，他們家裡，大概還在等他們回去吧。"],["player","等了這麼久，還會等嗎？"],["qiushui","會。沒有看到人，就會一直等。"]],
        "5": [["qiushui","石馬的腳底下有一圈水痕，外面要是下大雨，這裡會進水。"],["player","今天會下雨嗎？"],["qiushui","不會。我出門以前看過雲了。"]],
        "6": [["qiushui","……中間那口棺材，比我的船還大。"],["player","妳想把它當船划？"],["qiushui","不想。它一定划不動。"]],
        "deep": [["qiushui","……我不上去。那不是載活人的船。"],["player","我沒有要叫妳上去啊。"],["qiushui","我知道。我是說給我自己聽的。"]],
      },
      fox: {
        "1": [["qiushui","林子裡起霧了，像天亮前的河面。跟緊，別走散。"],["player","這裡又沒有河。"],["qiushui","霧是一樣的。真的走散了，就站著別動，喊我的名字。"]],
        "2": [["qiushui","在霧裡撐船不能看岸，要聽水聲。這裡沒有水，那就聽風吧。"],["player","妳聽得出來風是從哪邊吹來的嗎？"],["qiushui","嗯，聽得出來，風是從左邊吹過來的。"]],
        "3": [["qiushui","溪水在發光。這麼亮的話，魚也看得到我們，今晚是撈不到了。"]],
        "4": [["qiushui","月亮太大了。在河上遇到這種月亮，潮水會很兇。"],["qiushui","……地上的花，你別踩到。"]],
        "5": [["qiushui","樹上綁了好多紅繩。"],["qiushui","我爹也在船頭綁了一條，是求平安的。可是在這裡求的，不知道是誰在聽。"]],
        "deep": [["qiushui","雪的下面是冰。冰下面有水，我聽得到。"],["player","冰會不會裂開？"],["qiushui","走慢一點就不會。……大家不要擠在一起。"]],
      },
      mech: {
        "1": [["qiushui","牆後面有水聲。這裡的水是被管子逼著走的，所以流得很不順。"],["player","妳聽得出來水往哪邊流？"],["qiushui","往下，再轉一個大彎。……有一個很大的東西，正被它推著轉。"]],
        "2": [["qiushui","……整間大殿都在轉。就像站在船上一樣，可是腳下沒有水。"],["player","妳站在這裡會暈嗎？"],["qiushui","我不會。你要是會暈的話，就看遠一點的地方。"]],
        "3": [["qiushui","這是礦坑底下的那條暗河，被人引到這裡來推水車了。"],["qiushui","……水車是推得動，可是這條河被用得太兇了，我看了不太舒服。"]],
        "4": [["qiushui","……牆上掛著一張網。銅絲編的，結打得很好。"],["qiushui","他手很巧。只是這種網，抓不到魚。"]],
        "deep": [["qiushui","齒輪全都朝著這裡轉，就像水都往低的地方流。"],["qiushui","水流到最低的地方，就出不去了。……我們不要在這裡待太久。"]],
      },
      sword: {
        "1": [["qiushui","山這麼高，一點水氣都沒有。我有點不習慣。"],["qiushui","……這裡也看不到河。你走我前面，我看著你就好。"]],
        "2": [["qiushui","這個坑深得看不到底。"],["player","妳不是最會看深淺嗎？"],["qiushui","我只會看水。……你站進來一點。"]],
        "3": [["qiushui","……這裡總算有水了。這池水很冷，也很清。"],["qiushui","可是水底都是斷劍，魚沒辦法住在這裡。"],["player","妳不管到哪裡，第一個看的都還是魚啊。"],["qiushui","嗯。"]],
        "4": [["qiushui","雲在我們腳下。就像漲大水的時候，什麼都被蓋住了。"],["qiushui","……那把劍插在崖邊，像繫船的樁。"]],
        "deep": [["qiushui","這裡的斷劍，劍尖全都朝上。"],["qiushui","……風一吹，這些劍就響，像很多張網一起在抖。"]],
      },
      star: {
        "1": [["qiushui","聽說上面有湖，星星映在湖裡，像撒了一網銀魚。……我想去看。"],["player","星星跟銀魚，妳比較想看哪一個？"],["qiushui","……銀魚可以吃。"]],
        "2": [["qiushui","……傳說是真的。湖裡的星星比天上的還多。"],["qiushui","這座湖的坑是被砸出來的。水很深，可是裡面沒有魚。"],["player","湖裡沒有魚，妳是不是有點失望？"],["qiushui","嗯，有一點失望。"]],
        "3": [["qiushui","這條河一點聲音也沒有。"],["player","要是把妳的船放上去呢？"],["qiushui","……會一直漂，漂到哪裡都不知道。我不要。"]],
        "4": [["qiushui","從這裡看下去，桃溪只有一條線那麼細。"],["player","妳家在哪裡？"],["qiushui","……線彎過去的那個地方。我爹這時候應該在門口補網。"]],
        "deep": [["qiushui","……水一直往下掉，卻聽不到落地的聲音。"],["player","那底下有多深？"],["qiushui","不知道。我第一次聽不出來。"]],
      },
      hulao: {
        "1": [["qiushui","這裡的風很乾，已經吹了一千年了。我站在這裡，就會想家。"]],
        "2": [["qiushui","……我夜裡看到岸上有火，就知道要往哪裡回去。那這把火，是點給誰看的呢？"]],
        "3": [["qiushui","四面都是牆。這裡就像魚簍一樣，進得來，卻出不去。"],["player","……妳這個比方讓我有點緊張。"],["qiushui","不用怕，我們進來的那道門還開著。"]],
        "4": [["qiushui","他一個人在舞給月亮看。"],["qiushui","……我在船上補網的時候，也沒有人看。可是有人從岸上喊我一聲，我會很高興。"]],
        "deep": [["qiushui","桌子底下有一封信，沒有寫完。"],["player","寫了什麼？"],["qiushui","「娘，這裡都好。」……下面就沒有了。我們把它放好。"]],
      },
      xia: {
        "1": [["qiushui","這片海的顏色我從來沒見過。這裡的魚，也是紅的嗎？"],["player","那妳要不要撈一條上來看看？"],["qiushui","……好，我撈撈看。"]],
        "2": [["qiushui","桃樹長在雲上，那它的根喝的是什麼水呢？"],["player","會不會是喝雲？"],["qiushui","……那下雨的時候，它就會沒水喝了。"]],
        "3": [["qiushui","……石階是濕的，你走靠裡面的那一側吧。"],["player","那妳走外面沒關係嗎？"],["qiushui","沒關係，我在船上站慣了，不會滑倒。"]],
        "4": [["qiushui","這池水看起來沒有在動，可是水是活的。"],["qiushui","……底下有很大的東西。水面的紋路，跟船底下有大魚的時候一樣。"]],
        "deep": [["qiushui","……這裡很安靜，就像收完網以後的船。"]],
      },
      guixu: {
        "1": [["qiushui","這裡的水一直往下流，不會再回頭。桃溪的水，最後也是流到這裡來的吧。"],["qiushui","……這麼多的船，一艘都沒有回去。"]],
        "2": [["qiushui","……我撐了這麼多年的船，從來沒看過這種水，所以你不要問我怎麼走。"],["player","那我們跟著珊瑚燈走？"],["qiushui","嗯。"]],
        "3": [["qiushui","這一整條迴廊，都是魚的骨頭。"],["qiushui","……我爹說過海裡有比船還大的魚，我一直以為他是騙我的。"]],
        "4": [["qiushui","……有燈的地方，就看得到回去的路。我家的船頭，也有一盞。"]],
        "deep": [["qiushui","水不動了。……這種完全不動的水，我從來沒有遇過。"],["player","妳會怕嗎？"],["qiushui","有一點怕。……小時候在船上遇到大霧，我哥會一直敲船舷，讓我知道他在。你也敲一下。"]],
      },
      jing: {
        "1": [["qiushui","鏡子裡有兩個人在撐船。我爹的腿還好好的，我哥站在船頭。……我看一眼就好。"],["player","妳可以多看一會兒。"],["qiushui","……不用。看久了，會想跟他們說不要出去。"]],
        "2": [["qiushui","……桃溪變成在天上流。我的船也還在，繫在跟原來一樣的地方。"]],
        "3": [["qiushui","……沒說出口的話，我自己也有一句。"],["player","想說的時候，再說給我聽。"],["qiushui","嗯。……不是要說給你聽的。可是謝謝你。"]],
        "4": [["qiushui","……「如果那時候」。這句話我爹也說過。他說，如果那時候不讓我哥去就好了。後來他就不說了。"],["player","那妳呢？"],["qiushui","我以前每天都在想。現在……隔幾天想一次。"]],
        "deep": [["qiushui","這裡什麼都是白的。"],["qiushui","……就像起大霧的時候待在河中間。你出個聲音，我只要聽得到你就好。"]],
      },
      yunque: {
        "1": [["qiushui","雲在腳下流，跟水一樣。可是在這裡撒網，什麼也撈不到。"],["player","撈得到雲吧。"],["qiushui","……雲又不能醃。"]],
        "2": [["qiushui","快要打雷了。"],["qiushui","……打雷的時候我們是不出船的。可是在這裡，沒有地方可以躲。"],["player","那我們走快一點？"],["qiushui","好。"]],
        "3": [["qiushui","屋頂漏雨的時候，也是這種聲音。我們家以前，三個盆子都接不完。"],["player","那妳晚上怎麼睡？"],["qiushui","……聽久了，就睡著了。"]],
        "4": [["qiushui","樓頂有一個掛鐘的架子。"],["qiushui","……我們船頭也會掛一口鐘，起霧的時候就敲。"],["player","那這裡的鐘是做什麼用的呢？"],["qiushui","我不知道，大概也是怕有人迷路吧。"]],
      },
      jie: {
        "1": [["qiushui","這天早上的霧，我見過。船、岸、水色都一樣。可是我不記得有這一天。"]],
        "2": [["qiushui","……桌上的魚是我送的，我認得。可是我不記得送過這麼多次。"]],
        "3": [["qiushui","……窗外不是天，也不是水，你別盯著看太久。"]],
        "4": [["qiushui","……後門沒有放魚簍。這裡沒有人送魚來。"],["player","等我們回去以後，妳還是會每天送魚來嗎？"],["qiushui","嗯，我每天都會送。"]],
        "5": [["qiushui","潮水退完了，還會再漲回來。這個大概也是這樣。"],["player","這次我不想讓它再漲了。"],["qiushui","好，那我跟你一起去。"]],
      },
    },
    laohuai: {
      market: {
        "gate": [["laohuai","老頭子以前每年都來給這位土地公上香，求果子結得好。"],["laohuai","那年大水來，果園還是沒了。"],["player","那你後來還來上香嗎？"],["laohuai","來，來。他一個人顧這麼大一片地，那年的水太大了，不能怪他。"]],   // v159：村口第一次同行
        "dock": [["laohuai","以前每年夏天，老頭子的桃子就是從這個碼頭裝船，運到府城去賣的。"],["laohuai","一筐一筐疊上去，整條船都是桃子香。"],["player","府城的人一定很愛吃。"],["laohuai","嗯，聽說是愛吃。……老頭子自己一次都沒去過府城。"]],   // v159：碼頭第一次同行
        "1": [["laohuai","老伴在的時候，每年都來這裡賣蜜。那個攤位，現在換人擺了。"],["laohuai","……現在換成賣糖葫蘆的了。也好，也好，反正都是甜的。"],["player","那我們要不要去買一串糖葫蘆？"],["laohuai","好，好。那就買兩串吧。"]],
      },
      river: {
        "1": [["laohuai","這河邊的土肥，種桃樹最好。大水來之前，老頭子的果園就在下游。"],["player","你現在還會想回下游去看看嗎？"],["laohuai","不看了，不看了。土是還在，可是樹都不在了。"]],
      },
      quarry: {
        "1": [["laohuai","石頭縫裡還能長出草來。草比人有耐性。"],["laohuai","這是好石料，拿來砌田埂，一百年都不會垮。"]],
        "2": [["laohuai","這木樑爛了。木頭離了土，又不見太陽，撐不了幾年。"],["laohuai","走慢一點，少掌櫃，走慢一點。"]],
        "3": [["laohuai","這蘑菇自己會亮。老頭子種了一輩子東西，還沒種過會點燈的。"],["player","要不要挖一點回後院試試？"],["laohuai","不成，不成。這蘑菇離了這裡的水就活不了。"]],
        "4": [["laohuai","石頭也會開花啊。紫的，青的，一簇一簇。"],["laohuai","可惜就是不香，蜜蜂是不會來的。"]],
        "5": [["laohuai","這麼燙的地，種子落下去就焦了。"],["player","那這裡永遠都長不出東西嗎？"],["laohuai","長得出來。等它涼了，過個幾十年，頭一個來的一定是草。"]],
        "deep": [["laohuai","火一漲一落，像地在喘氣。"],["laohuai","地也會累的。老頭子以前種完一季，都要讓它歇一歇。"]],
      },
      tomb: {
        "1": [["laohuai","人埋下去，跟種子埋下去不一樣，不會再發芽了。……走輕一點吧。"]],
        "2": [["laohuai","這些樹長歪了。照不到日頭的樹，都會這樣扭著找光。"],["laohuai","樹不壞，樹不壞。壞的是躲在後頭看人的東西。"]],
        "3": [["laohuai","墳修得這麼高，塔倒是塌了。"],["laohuai","草長得好。沒人打擾的地方，草都長得好。"]],
        "4": [["laohuai","……找不到的人，連這樣一個土丘也沒有。"],["laohuai","走吧，少掌櫃。走慢一點，別踩到他們。"]],
        "5": [["laohuai","石人石馬，站得比樁子還直。"],["laohuai","火把照不到頭。少掌櫃，你走前面，老頭子眼睛不行了。"],["player","那你抓著我的袖子。"],["laohuai","好，好。"]],
        "6": [["laohuai","這麼大的棺，這麼多箱子。人走的時候，其實一樣都帶不走。"],["laohuai","要是輪到老頭子，只要帶一把土就夠了。"]],
        "deep": [["laohuai","……老頭子的兒子、孫女走的時候，不曉得有沒有人替他們點燈。"]],
      },
      fox: {
        "1": [["laohuai","這片林子的樹，老得連老頭子都要喊一聲前輩。"],["laohuai","老頭子先跟它們打聲招呼，它們才曉得咱們不是來砍樹的。"]],
        "2": [["laohuai","竹子都是一條根長出來的，難怪一模一樣。"],["player","那我們在這裡要怎麼認路？"],["laohuai","你看竹節就行了。朝南的那一面，節長得密一點。"]],
        "3": [["laohuai","藍色的火，不燒草，也不燒葉子。"],["laohuai","溪邊的土是濕的，好土。可惜沒人來種。"]],
        "4": [["laohuai","彼岸花，開花的時候不見葉，長葉的時候不見花。"],["laohuai","……這花不好養，得有人天天來看著水。種花的人有心，有心。"]],
        "5": [["laohuai","這棵神木怕有上千年了。掛這麼多繩子，它也不嫌重。"],["laohuai","聽說守這裡的是一隻黑尾巴的老狐狸。咱們別碰樹。"]],
        "deep": [["laohuai","雪下得這麼密，樹卻沒被壓彎。"],["laohuai","會彎的才是活得好好的樹。這幾棵硬成這樣，老頭子不敢認。"]],
      },
      mech: {
        "1": [["laohuai","滿屋子都是鐵疙瘩，連一片葉子都沒有，老頭子待在這裡心慌。"],["player","石板還會陷下去，你踩穩。"],["laohuai","不礙事，不礙事。田埂比這個難走。"]],
        "2": [["laohuai","這大輪子轉得慢，倒像水車。"],["laohuai","兩排銅人站著，不吃不喝。蜂還曉得歇一歇呢。"]],
        "3": [["laohuai","這水車好。三丈高，能澆多少畝地啊。"],["laohuai","可惜水引進來，只是轉鐵輪子。糟蹋了，糟蹋了。"],["player","那我們引一條水到後院去怎麼樣？"],["laohuai","你這孩子，淨想好事。"]],
        "4": [["laohuai","做的人是放不下，才不熄火的。……老頭子懂，老頭子懂。"]],
        "deep": [["laohuai","所有輪子都朝這裡轉，像蜂都朝著蜂王。"],["laohuai","中間空著。沒有蜂王的窩，蜂是會慌的。"]],
      },
      sword: {
        "1": [["laohuai","一山的劍，像插了滿坡的樁子。可惜樁子上結不出果子。"],["laohuai","雪積得這麼厚，底下的土一定是凍的。"]],
        "2": [["laohuai","這麼大一個坑，插的全是劍。"],["laohuai","鐵埋進土裡會鏽，鏽了也是回到土裡。都一樣，都一樣。"]],
        "3": [["laohuai","埋劍之前還要先洗一洗。這跟下種前要泡種一樣，是一份心意。"],["player","可是劍不會發芽。"],["laohuai","是啊，劍不會發芽，所以才更要洗乾淨。"]],
        "4": [["laohuai","石縫裡長了一棵小松樹，樹幹還沒有老頭子的手指粗。"],["player","它在這裡長了幾年？"],["laohuai","少說也有四十年嘍。風大，它就長得慢。慢一點好，根才抓得住。"]],
        "deep": [["laohuai","斷了的劍，尖都朝上。像剪過的枝，還想往上長。"],["laohuai","可惜枝剪了還會發芽，劍斷了就是斷了。"]],
      },
      star: {
        "1": [["laohuai","老頭子看了一輩子天色，今天才曉得天可以離這麼近。"],["laohuai","這台階老頭子得慢慢爬，你們不用等我。"],["player","沒關係，我們也陪你慢慢爬。"],["laohuai","好，好。"]],
        "2": [["laohuai","流星砸出這麼大一個坑。"],["laohuai","坑積了水，就成了湖。老天砸壞的地方，自己又補上了。"]],
        "3": [["laohuai","腳底下是天河。老頭子不敢往下看。"],["laohuai","少掌櫃，你跟老頭子說說話，說什麼都行。"],["player","後院的桃樹今天又長了兩片新葉。"],["laohuai","好，好。聽你這麼說，老頭子就不怕了。"]],
        "4": [["laohuai","那個大鐵球轉著，是在看節氣吧。種田的人就靠節氣下種。"],["laohuai","……聽說台子上頭有一頭狼守著，咱們小心點。"]],
        "deep": [["laohuai","河斷在這裡了。水斷了，下游的田要怎麼辦。"],["player","天上也有人種田嗎？"],["laohuai","有水的地方就有人種。老頭子要是住這兒，會先挖一條溝，把水留住。"]],
      },
      hulao: {
        "1": [["laohuai","打過仗的地，幾百年都長不好莊稼。這土是苦的。"]],
        "2": [["laohuai","老頭子年輕的時候，燒荒草燒過了頭，把鄰居的籬笆也燒了。"],["player","那後來怎麼辦？"],["laohuai","賠了他一棵梨樹。……火這種東西，點起來容易，要叫它停，難嘍。"]],
        "3": [["laohuai","這牆根下有一叢草，是活的。……好啊，這種地方也長得出來。"],["player","牆上的弩到現在還架著。"],["laohuai","不要抬頭看它。走過去就好，走過去就好。"]],
        "4": [["laohuai","老頭子眼睛不好，只看到樓上有個影子，走過來，又走過去。"],["player","他在練武。"],["laohuai","喔。跟老頭子睡不著的時候一樣，在院子裡走過來，走過去。"]],
        "deep": [["laohuai","灶坑旁邊有人種過菜。……沒長出來。這種土，長不出來的。"],["laohuai","種子還埋在底下呢。人都要餓死了，也沒有把種子吃掉，還是想著明年。"],["player","所以你才天天往後院的田裡跑啊。"],["laohuai","地不能荒。地不能荒啊。"]],
      },
      xia: {
        "1": [["laohuai","聽說這島上的桃樹不用人照顧。老頭子倒要看看。"],["player","要不要包一把沙子回去種？"],["laohuai","這沙留不住水，種不了東西的。……好看就好，好看就好。不是每塊地都要拿來種。"]],
        "2": [["laohuai","果子比老頭子種的大，花還四季不謝。……服氣了，服氣了。"],["player","可是你種的桃子比較甜。"],["laohuai","你這孩子。……這話老頭子愛聽。"]],
        "3": [["laohuai","石縫裡長了一排蕨，水濺到哪裡，它就長到哪裡。"],["player","你走慢一點，地上滑。"],["laohuai","不礙事，不礙事。老頭子走得慢，才看得到這些小東西。"]],
        "4": [["laohuai","這仙芝長得密，一株挨著一株，根都擠在一塊了。"],["player","要不要幫它們分一分？"],["laohuai","該分了，該分了。……可是不能動。這是人家養的，得先問過人家。"]],
        "deep": [["laohuai","屋頂開了口，光照進來。這麼好的光，卻沒種一點東西。"],["laohuai","這麼大的殿，一個人都沒有。……空屋子老頭子見過，心裡不好受。"]],
      },
      guixu: {
        "1": [["laohuai","水都流到這個洞裡去了。難怪有的年頭，田裡盼不到雨。"],["laohuai","大水帶走的東西，原來都到這裡了。……老頭子走慢一點，看一看。"]],
        "2": [["laohuai","老頭子澆了一輩子地，水往上流，還是頭一回見。"],["player","要是後院的水也會往上流呢？"],["laohuai","那就省得挑水了。好，好。"]],
        "3": [["laohuai","這骨頭架子，像搭瓜棚的竹架。"],["laohuai","上頭還長了海藻。再大的東西倒下來，也是給小的當土。"]],
        "4": [["laohuai","底下有東西在翻身，慢得很，像地在翻。……地要是這樣翻，種下去的東西就全沒了。大家站穩，站穩。"]],
        "deep": [["laohuai","當年那場大水，要是也肯這樣停一停就好了。"]],
      },
      jing: {
        "1": [["laohuai","鏡子裡是小孫女，蹲在樹底下問老頭子，樹會不會痛。……老頭子多看一會兒，你們先走。"],["player","我們在前面等你，你慢慢看，不用急。"],["laohuai","好，好。"]],
        "2": [["laohuai","樹根都朝著天。樹根朝了天是活不成的，所以這鎮子是假的，假的。"]],
        "3": [["laohuai","沒說出口的話啊。……老頭子也有幾句，都說給後院的桃樹聽了。樹不會傳出去，好，好。"]],
        "4": [["laohuai","……「如果」啊，老頭子想過多少遍了。想也沒用，大水不聽人說話。"]],
        "deep": [["laohuai","白茫茫的，沒有地，也沒有影子。"],["laohuai","少掌櫃，老頭子的手是什麼樣子來著？"],["player","是指甲縫裡有土的那一雙手。"],["laohuai","對，對。就是這雙手。"]],
      },
      yunque: {
        "1": [["laohuai","雲上頭沒有土。老頭子的腳踩不到地，心裡不踏實。"],["player","那你踩我走過的地方。"],["laohuai","好，好。……在果園裡，都是老頭子走前面，替後頭的人撥樹枝。現在換過來了。"]],
        "2": [["laohuai","打雷了。春雷一響，地裡的蟲就醒了。"],["player","這裡的雷也會叫醒蟲子嗎？"],["laohuai","這裡的不一樣，乾乾的，後面沒有雨。……雷打了沒有雨，種田的人最怕了。"]],
        "3": [["laohuai","這麼多壺，要一個一個添水，一個晚上也走不完啊。"],["player","所以只剩幾個還有水。"],["laohuai","是啊。老頭子的園子大的時候也是這樣，顧不過來，就先顧那幾棵。……添水的人，是捨不得啊。"]],
        "4": [["laohuai","老頭子看這木頭，沒裂也沒蛀，有人常常來擦。……這種木頭，要人的手常常摸，才會這麼亮。"]],
      },
      jie: {
        "1": [["laohuai","樹上那朵花，開的位置都一樣。"],["laohuai","一扇門後面就是一個早晨。花開了這麼多回，卻一回也沒結果。"]],
        "2": [["laohuai","飯吃不完，地裡的活就沒人幹了。……這些人家裡的菜園子，不知道有沒有人澆水。"]],
        "3": [["laohuai","這些書一本一本疊上去，有點像樹的年輪。可是年輪是往外長的，這些書只會往上堆。"],["player","你也覺得這一年過了很多次？"],["laohuai","老頭子說不準，可是這雙手記得做過一樣的活。"]],
        "4": [["player","外面跟我們的客棧一模一樣。"],["laohuai","後院呢？後院有沒有人去看過？"],["laohuai","……田是空的，桃樹也不在。這種地方老頭子不待，不待。"]],
        "5": [["laohuai","樹心裡一圈一圈的，就是一年一年。"],["laohuai","老是長到一半又退回去，樹也會累的。少掌櫃，這一圈讓它長完吧。"],["player","好，這一次我會讓它長完。"]],
      },
    },
    huiming: {
      market: {
        "gate": [["huiming","「天乾物燥，小心火燭」……阿彌陀佛，貧僧一聽到這句，就想到灶上的火關了沒有。"],["player","出門前我看過了，灶裡的火都熄了。"],["huiming","那就好。……施主，灶裡的火是熄了，那小爐子上溫著的那鍋豆漿呢？"],["player","那鍋我出門前就端下來了，禪師放心。"]],   // v159：村口第一次同行
        "dock": [["huiming","阿彌陀佛。貧僧做了三十年的素魚，今天才看清楚，真的魚尾巴是叉開的。"],["player","那你以前做的是什麼樣子？"],["huiming","圓的。……難怪每次端出去，客人都說像，又說不出是哪裡不像。"]],   // v159：碼頭第一次同行
        "1": [["huiming","阿彌陀佛。烤串的香味飄過來了，貧僧只是聞一聞，應該不算破戒吧。"],["player","禪師，你已經聞了三攤了。"],["huiming","出家人不打誑語，其實貧僧已經聞了四攤。"]],
      },
      river: {
        "1": [["huiming","月亮在水裡碎了，水一靜又圓回來。施主要撈魚的話，貧僧就在旁邊替魚念一段經。"],["player","那我到底是撈還是不撈？"]],
      },
      quarry: {
        "1": [["huiming","這些石料放了這麼多年都沒人要。貧僧倒想搬一塊回去壓醬菜。"],["player","我們的醬菜缸沒有那麼大。"]],
        "2": [["huiming","這裡有一口土灶，上面還擱著一只小鍋。"],["huiming","阿彌陀佛，他們下工以前，應該有喝一碗熱湯吧。貧僧把鍋子翻過來放好，才不會積灰。"]],
        "3": [["huiming","這裡這麼靜，貧僧唸經的聲音，聽起來就特別大聲。"],["player","禪師，{你}剛才有在唸經嗎？"],["huiming","有。貧僧從石場就一直唸到現在，走到這裡，施主才聽見。"]],
        "4": [["huiming","這個石窟不點燈也這麼亮。寺裡要是有這樣一間，晚課就能省下不少燈油了。"]],
        "5": [["huiming","阿彌陀佛，這裡熱得像一口燒過頭的鍋。"],["huiming","施主，貧僧的汗要是滴下去，會不會嗤的一聲？……阿彌陀佛，貧僧只是好奇。"]],
        "deep": [["huiming","貧僧在寺裡顧大灶的時候，火太旺，就抽掉兩根柴。"],["player","這裡沒有柴可以抽。"],["huiming","是啊。所以貧僧站在這裡，手都不知道要放在哪裡。"]],
      },
      tomb: {
        "1": [["huiming","牌坊上的字已經看不清了。不知道名字也沒關係，貧僧一樣替他們念一句。"]],
        "2": [["huiming","施主，貧僧走前面，樹枝會先打到貧僧。"],["player","那禪師痛不痛？"],["huiming","阿彌陀佛，痛是痛的。貧僧正在忍。"]],
        "3": [["huiming","貧僧剛才跟那團鬼火說了一聲借過，它真的讓開了。"],["player","是風吹的吧。"],["huiming","阿彌陀佛。那麼風也很有禮貌。"]],
        "4": [["huiming","施主等貧僧一下，貧僧替他們念完一段經再走。"],["player","好，我等你。"],["huiming","……那貧僧念長一點的那一段。"]],
        "5": [["huiming","這些石人站了這麼久，膝蓋應該很痠吧。"],["player","石頭不會痠的，禪師。"],["huiming","那真好。貧僧做一回晚課，就要揉兩回膝蓋。"]],
        "6": [["huiming","那口棺材看起來不太安分，施主別靠太近。"],["player","我本來想去看看箱子的。"],["huiming","善哉，那就更不要靠近了。"]],
        "deep": [["huiming","阿彌陀佛，施主等貧僧一下。貧僧想在岸邊留一碗飯，給趕路的人。"]],
      },
      fox: {
        "1": [["huiming","這片林子很深，霧又重，正好讓人把心收回來。施主，腳下走慢一點。"],["player","禪師，後面有三隻狐狸，一直在看你包袱裡的飯糰。"],["huiming","……善哉。貧僧的心，又跑出去了。"]],
        "2": [["huiming","走了半天，貧僧已經分不出我們是從哪裡來的了。"],["player","禪師不是說把心收回來就好嗎？"],["huiming","心是收回來了，可是路貧僧還是不認得。出家人不打誑語。"]],
        "3": [["huiming","狐火是藍的，照在水裡倒很好看。它們不燒東西，只是出來走走，跟我們一樣。"]],
        "4": [["huiming","貧僧帶了一顆飯糰，放在這裡給牠們。"],["player","牠們會吃素的嗎？"],["huiming","心意到了就好。……下次貧僧帶油豆腐來。"]],
        "5": [["huiming","這麼多人來掛紅繩，貧僧也想掛一條。"],["player","禪師想求什麼？"],["huiming","求今年的黃豆不要再漲價了。"]],
        "deep": [["huiming","阿彌陀佛，貧僧的頭頂，一片雪都留不住。"],["player","是化掉了嗎？"],["huiming","是滑下去了。"]],
      },
      mech: {
        "1": [["huiming","齒輪轉了三百年，沒有一刻歇過。貧僧替它們念一句辛苦了。"],["player","禪師，你腳下的石板陷下去了，先別念。"]],
        "2": [["huiming","這兩排銅人站得比寺裡的羅漢還整齊。貧僧從中間走過去，總想跟它們合個十。"]],
        "3": [["huiming","原來整座地宮是靠這一道水在推。"],["huiming","阿彌陀佛，跟寺裡天天挑水的小師弟一樣。他只要請一天假，全寺就都沒有飯吃。"]],
        "4": [["huiming","阿彌陀佛，這張圖紙的邊上寫滿了小字，記的都是菜的鹹淡。"],["player","做機關的人，記這個做什麼？"],["huiming","他在學做菜。……記得比貧僧當年還認真。"],["huiming","施主，檯上那個做到一半的東西先別碰。"]],
        "deep": [["huiming","齒輪轉出來的風，把貧僧手上的佛珠吹得一直響。"],["player","先收進袖子裡吧。"],["huiming","好。……阿彌陀佛，連袖子也在響。"]],
      },
      sword: {
        "1": [["huiming","這一整座山峰的劍，都被主人放下了。要放下並不容易，貧僧敬這些劍的主人。"]],
        "2": [["huiming","坑底有劍在響。這些劍已經被主人放下了還會出聲，可見要放下一樣東西，不是一次就做得到的。"]],
        "3": [["huiming","這池水很清，水底的斷劍一把一把都看得見。"],["player","禪師的菜刀可別埋在這裡。"],["huiming","貧僧不會埋的，明天還要用它切豆腐。"]],
        "4": [["huiming","阿彌陀佛，雲在腳下，山頂在旁邊，貧僧不知道該往哪裡合十。"],["huiming","施主，崖邊的風很大，你站裡面一點。"]],
        "deep": [["huiming","阿彌陀佛，貧僧的袈裟被勾破了三個洞。"],["player","回去請人幫你補吧。"],["huiming","不用不用。破了三個洞，貧僧還是貧僧，就是有點漏風。"]],
      },
      star: {
        "1": [["huiming","星光照到這裡，已經走了很遠的路。施主，我們也歇一歇吧。"],["player","禪師，我們才走了十階而已。"],["huiming","台階通到天上，現在不歇，後面就沒有地方歇了。"]],
        "2": [["huiming","阿彌陀佛，貧僧往湖裡丟了一小塊餅，沒有魚來吃。"],["player","湖裡好像沒有魚。"],["huiming","那餅怎麼辦？……貧僧去撈回來。"]],
        "3": [["huiming","阿彌陀佛，貧僧修行了三十年，沒想到是用腳先走到天上的。"],["player","禪師，你的眼睛是閉著的。"],["huiming","貧僧這是在入定。……還有多遠？"]],
        "4": [["huiming","這個大圓球轉得很慢，像老和尚敲木魚，敲一下，打一個盹。"],["huiming","聽說這座高台有東西守著，施主要多留神。"]],
        "deep": [["huiming","阿彌陀佛，貧僧的佛珠斷了一顆，滾到那邊去了。"],["player","掉下去了嗎？"],["huiming","掉下去了。……希望底下的人不要以為是流星，對著它許願。"]],
      },
      hulao: {
        "1": [["huiming","阿彌陀佛。貧僧多帶了些素包子，因為守這一關的人恐怕很久沒吃過熱的東西了。"],["player","可是禪師，守關的都是亡魂啊。"],["huiming","亡魂生前也是餓過肚子的人，貧僧還是想替他們帶一份。"]],
        "2": [["huiming","阿彌陀佛，貧僧想把包子放在火邊熱一熱，再供給他們。"],["player","熱好了嗎？"],["huiming","這火不會熱，包子還是冰的。……沒關係，心意是熱的。"]],
        "3": [["huiming","阿彌陀佛，施主，貧僧的頭比較亮，站在中間太顯眼了，貧僧走最後一個。"],["player","走最後一個不危險嗎？"],["huiming","貧僧拿著鍋子，頂在頭上了。"]],
        "4": [["huiming","施主，我們上去的時候客氣一點。貧僧先敲門。"],["player","樓上沒有門。"],["huiming","那貧僧就敲欄杆。"]],
        "deep": [["huiming","帥案上一粒糧都沒有。阿彌陀佛，貧僧化緣化到一整天都沒吃的時候，至少還能去敲下一家的門。"],["huiming","他們連門都沒有得敲。施主，回去以後，貧僧想替他們做一桌。"]],
      },
      xia: {
        "1": [["huiming","好景色看久了，人就不想走了。施主要留心。"],["player","禪師，你自己已經在沙灘上坐下來了。"]],
        "2": [["huiming","貧僧摘一個桃子回去做素餡，應該不算偷，算化緣。"],["player","你是跟誰化的緣？"],["huiming","貧僧是跟這棵桃樹化的緣。剛才問過了，它沒有說不行。"]],
        "3": [["huiming","好像一鍋剛炒好的糖色。石階很濕，施主扶著岩壁走。"]],
        "4": [["huiming","池邊的仙芝這麼肥，貧僧看了就想拿來燉湯。"],["player","禪師，那個是給神仙吃的。"],["huiming","神仙不在家，放老了就可惜了。……好好好，貧僧只看。"]],
        "deep": [["huiming","殿裡一個人都沒有。貧僧咳嗽一聲，它也跟著咳嗽一聲。"],["player","那是回音。"],["huiming","阿彌陀佛，有人作伴，總是好的。"]],
      },
      guixu: {
        "1": [["huiming","天下的水都流到這一個地方。貧僧煮了半輩子的湯，今天才見到最大的那口鍋。"],["huiming","只是鍋邊疊了這麼多船。阿彌陀佛，願船上的人都上了岸。"]],
        "2": [["huiming","貧僧抬頭看久了，分不清是宮殿倒了，還是貧僧倒了。"],["player","我覺得是我們兩個都倒了。"]],
        "3": [["huiming","牠的骨頭現在替過路的人擋風，也是一種布施。"],["player","那我們要怎麼謝牠？"],["huiming","貧僧剛才摸了摸牠，說了一聲謝謝。施主也摸一下。"]],
        "4": [["huiming","阿彌陀佛，貧僧想上去跟守燈的人討一杯水喝。"],["player","底下那個怎麼辦？"],["huiming","牠還沒睡醒。……我們動作快一點，喝完就走。"]],
        "deep": [["huiming","貧僧閉關的時候也求過這樣的安靜，真的到了，倒是想念起客棧的吵鬧來了。"],["player","回去就有得聽了。"],["huiming","阿彌陀佛。貧僧現在最想聽的，是呂施主摔盤子。"]],
      },
      jing: {
        "1": [["huiming","鏡子裡的貧僧很年輕，端著一個空缽。……那一年的事，貧僧到現在還記得。"],["player","禪師，你怎麼了？"],["huiming","貧僧沒事。阿彌陀佛，我們走吧，前面的鏡子還很多。"]],
        "2": [["huiming","灶台在上面，貧僧的湯恐怕端不穩。"]],
        "3": [["huiming","……貧僧也有一句話沒說出口，已經欠了三十年。"],["player","等禪師想說的時候，我會聽你說。"],["huiming","善哉。到時候再麻煩施主。"]],
        "4": [["huiming","施主，貧僧的「如果」，是如果昨天那鍋湯少放一點鹽。"],["player","只有這個嗎？"],["huiming","……先說這個。大的那一個，貧僧還搬不動。"]],
        "deep": [["huiming","貧僧小時候，有人把一碗飯推到貧僧面前。"],["player","怎麼忽然說起這個？"],["huiming","這裡什麼都沒有，貧僧就想，最後還剩下什麼。……剩下那碗飯。"]],
      },
      yunque: {
        "1": [["huiming","施主，一千級台階，一千盞燈。貧僧走過很多山門，沒見過這麼安靜的。"],["player","我也不知道，看起來他們已經離開很久了。"]],
        "2": [["huiming","阿彌陀佛，貧僧的頭頂麻麻的。"],["player","禪師，你把帽子戴起來。"],["huiming","貧僧沒有帽子。……施主，那口鍋借貧僧一下。"]],
        "3": [["huiming","貧僧聽著，像大殿裡只剩兩三個人在敲木魚。"],["player","我聽久了有點想睡。"],["huiming","寺裡做早課的時候，小沙彌也是這樣睡著的。"]],
        "4": [["huiming","阿彌陀佛，樓頂有個掛鐘的木架。鐘要天天有人敲，才不會啞。"],["player","人也是嗎？"],["huiming","人也是。貧僧要是一天不說話，第二天聲音就像鴨子。"]],
      },
      jie: {
        "1": [["huiming","這個早晨，貧僧像是念過同一段早課。一個字都不差，可是記不得是哪一天。"]],
        "2": [["huiming","這一桌的客人貧僧都認得，每一位都吃過貧僧的素齋。"],["huiming","貧僧想過去問一句，合不合口味。"],["player","禪師，現在不是問這個的時候。"]],
        "3": [["huiming","貧僧抽了一本來看，裡面的事都像做過，又都不敢說做過。"],["player","裡面寫了什麼？"],["huiming","寫貧僧的豆腐又賣完了。……這一件，貧僧希望是真的。"]],
        "4": [["huiming","有人一直在等這間客棧開門。施主，貧僧看了心裡難受。"],["player","我也是。"],["huiming","……貧僧把木魚留在櫃檯上了。這樣，等的那個人就會知道有人來過。"]],
        "5": [["huiming","阿彌陀佛。貧僧化緣走過很多路，從來沒有走到路的盡頭過。這一段，貧僧陪施主走到底。"],["player","我知道，那我們走吧。"]],
      },
    },
    xueshou: {
      market: {
        "gate": [["xueshou","榕樹下那幾個人，一看到本座的手就不說話了。"],["player","你要不要跟他們說，那是紅麴染的？"],["xueshou","本座懶得解釋。……算了，他們本來聊得好好的。你在這裡等著，本座過去說一聲就回來。"]],   // v159：村口第一次同行
        "dock": [["xueshou","魚販，這一簍本座全要了。一條都別想跑。"],["player","你這樣講，人家還以為你是來搶魚的。"],["xueshou","本座的意思是，魚還在跳，叫他把簍子蓋好，別讓魚跳回河裡。"]],   // v159：碼頭第一次同行
        "1": [["xueshou","這條街的攤子，本座要一家一家收拾。本座的意思是，每一攤都要吃過一遍。"],["player","你剛才那句話把賣糖葫蘆的嚇跑了。"],["xueshou","……那本座就站在這裡，等他回來再買。"]],
      },
      river: {
        "1": [["xueshou","月亮的影子碎在水裡，魚就躲在底下。只要本座下去，牠們一條都別想活。意思是，今晚有魚湯可以喝了。"],["player","我們撈三條就夠了，不用全部撈光。"]],
      },
      quarry: {
        "1": [["xueshou","這是好石頭。本座拿一塊回去磨刀，夠用十年。"],["player","那十年以後呢？"],["xueshou","十年以後本座再來搬一塊。"]],
        "2": [["xueshou","鎬頭丟了一地，人都走了。……這裡很像總壇半夜的灶房。"]],
        "3": [["xueshou","這些蘑菇會發光。本座要它們的命。意思是，本座要摘回去試試有沒有毒。"],["player","試毒是誰來試？"],["xueshou","當然是本座自己試。哼，不然要叫你試嗎？"]],
        "4": [["xueshou","水晶又不能吃。就算亮成這樣，也只能拿回去照砧板。"]],
        "5": [["xueshou","這裡的火夠旺，可惜沒有人拿來用，就這樣白白燒著。"],["xueshou","這底下有東西躲著，本座聞得到焦味。"]],
        "deep": [["xueshou","本座想在這塊紅岩上面烤東西。先刷乾淨，再抹一層油，肉一放上去就會滋滋響。"],["player","你是認真的？"],["xueshou","灶房裡的事，本座從來不開玩笑。"]],
      },
      tomb: {
        "1": [["xueshou","這些墓碑都歪了，也沒有人來扶。哼，死人不會嫌菜鹹，可是也不會說好吃。"]],
        "2": [["xueshou","暗處有東西在看我們。牠要看就讓牠看，本座被人躲著看了二十年，早就習慣了。"],["player","我沒有躲你，我就走在你旁邊。"],["xueshou","……嗯。"]],
        "3": [["xueshou","這張供桌是整塊石頭鑿出來的，拿來剁骨頭正好。"],["player","那是人家的供桌。"],["xueshou","……哼，本座只是看看，又沒說要搬。"]],
        "4": [["xueshou","烏鴉，叫什麼叫！再叫，本座就把你們……"],["player","燉了？"],["xueshou","……趕到別棵樹上去。這裡的人要睡覺。"]],
        "5": [["xueshou","這些石人石馬又不吃飯。你敢走前面試試看。本座的意思是，前面太暗了，讓本座先走。"],["player","你這樣講話，差點嚇到我了。"]],
        "6": [["xueshou","這裡的火是綠色的。用這種火做出來的菜，誰都不敢吃。"],["xueshou","那口棺材裡的東西，本座不想知道牠餓了多久。"]],
        "deep": [["xueshou","上路之前總該吃頓飽的。這種地方居然連個灶都沒有，不像話。"]],
      },
      fox: {
        "1": [["xueshou","這片林子裡的狐狸，本座一隻都不會動，因為牠們的肉是酸的。"],["player","你怎麼知道是酸的？"],["xueshou","……本座是聽別人說的。這句就是字面上的意思。"]],
        "2": [["xueshou","本座砍了一根竹子做記號。……哼，結果回頭一看，那一根又長回去了。"]],
        "3": [["xueshou","溪裡有蝦，可是牠們還太小，本座今晚先放過牠們。"],["player","那什麼時候才抓？"],["xueshou","等牠們長到本座的手指這麼粗。到時候，一隻都別想跑。"]],
        "4": [["xueshou","狐狸也會替親人立墳，還在旁邊種花。……牠們比總壇的人有心。"]],
        "5": [["xueshou","樹上掛滿了紅繩。來求的人很多，回來還願的人卻很少，所以這裡的主人脾氣不會好，這一點本座懂。"]],
        "deep": [["xueshou","哼，這種天氣，麵團放三天都發不起來。"],["player","你不冷嗎？"],["xueshou","本座的手一直是熱的。……你的手拿來。凍壞了，明天誰切菜。"]],
      },
      mech: {
        "1": [["xueshou","這個地方全是銅和鐵做的東西。它們都不吃飯，本座懶得理它們。"],["player","它們也不會吃你啊。"],["xueshou","哼。不吃飯的東西，本座才不知道要怎麼對付。"]],
        "2": [["xueshou","這兩排銅人站著不動，跟總壇的護法一樣。本座以前端菜經過的時候，沒有一個護法敢看本座。"],["player","可是這些銅人是真的不會看人。"],["xueshou","……那這些銅人還好一點。"]],
        "3": [["xueshou","這架水車有三丈高。要是拿來磨豆子，一天就夠磨出全鎮喝的豆漿。"],["player","你回去以後可別真的打這個主意。"]],
        "4": [["xueshou","火候穩了三百年，一點都沒有偏。哼，本座的灶房裡也找不到這樣的爐子。"],["xueshou","……檯上那個東西只做了一半。本座知道菜做到一半就被人叫走是什麼滋味。"]],
        "deep": [["xueshou","那座台子像是在等人坐上去，可是本座不坐。本座的位子在灶前面，這件事本座一直都記得。"]],
      },
      sword: {
        "1": [["xueshou","這麼多好鋼，就這樣埋在這裡生鏽。拿一把回去剁骨頭，應該剛好合用。……本座只是說說而已。"],["player","可是你的手已經伸出去了。"]],
        "2": [["xueshou","坑底有劍在叫。哼，刀放久了沒有人用也會這樣，所以本座的刀每天都磨。"]],
        "3": [["xueshou","本座離開總壇的那一天，把鍋洗了三遍才走。"],["player","是捨不得嗎？"],["xueshou","是油太厚。……哼，也有一點捨不得。"]],
        "4": [["xueshou","這把劍比人還高，切不了菜。把它插在這裡的人並沒有不要它，他只是還放不下。"],["xueshou","崖邊有東西在，你站到本座後面。"]],
        "deep": [["xueshou","這裡掉下來的人一個都別想活。本座的意思是，你走路要看腳下。"],["player","你就不能直接說小心嗎？"],["xueshou","……小心。"]],
      },
      star: {
        "1": [["xueshou","星星看起來很遠。本座以前待的地方，連天都看不到。"],["player","現在看得到了。"],["xueshou","……嗯。看久了脖子會痠。這種事，總壇也沒有人跟本座說過。"]],
        "2": [["xueshou","本座剛才試過了，這湖裡的東西撈不起來。哼。"],["player","難怪你的袖子是濕的。"],["xueshou","……風吹的。"]],
        "3": [["xueshou","我們腳下就是銀河，掉下去不知道會落在哪裡，所以你抓著本座的袖子。這句就是字面上的意思。"],["player","好，我抓著。"]],
        "4": [["xueshou","……本座想在這裡擺一桌菜。"],["player","這麼高的地方，誰要端上來？"],["xueshou","你端。本座只管做。"],["xueshou","不過要等台上那個東西走了再說。"]],
        "deep": [["xueshou","本座走過很多斷崖，沒有哪一個底下是亮的。"],["player","你怕高？"],["xueshou","本座不怕高。……本座只是不喜歡看得這麼清楚。"]],
      },
      hulao: {
        "1": [["xueshou","這裡死過很多人。本座的刀只見過豬羊的血，站在這裡也不太自在。"]],
        "2": [["xueshou","本座聞過很多種煙。這一種，不是燒東西的煙。"],["player","那是什麼？"],["xueshou","是人很生氣的時候，頭頂會冒的那一種。……你笑什麼，本座是說真的。"]],
        "3": [["xueshou","這裡四面都是牆，像一口鍋，而我們就站在鍋底。哼，本座還是頭一次被人當成下鍋的料。"],["player","那我們就別等人蓋上鍋蓋了，快走吧。"]],
        "4": [["xueshou","哼，沒有人看，他還是一直舞。"],["xueshou","……本座做了二十年的菜，吃的人從來不說一句話。所以本座要上去看他一眼。"]],
        "deep": [["xueshou","……本座最恨這種事。讓人餓著肚子替自己賣命，算什麼主帥。"]],
      },
      xia: {
        "1": [["xueshou","聽說這座島上有桃子。本座要「一個不留」，意思是，本座要把它們全部做成蜜餞。"],["player","那你在水裡洗什麼？"],["xueshou","手。做蜜餞之前要先洗手。"]],
        "2": [["xueshou","太熟的拿來做醬，還硬的就切片曬乾。你負責把桃子搬回去。"],["player","我就知道最後是我搬。"]],
        "3": [["xueshou","哼，好像紅麴水。……本座的手，就是被紅麴染成這個顏色的。"],["player","我一直以為那是……"],["xueshou","你以為是什麼。……哼，每個人都這樣以為。"]],
        "4": [["xueshou","這裡的仙芝長得比總壇藥房裡的還好。……池子裡有東西在動，本座先不摘。哼，算牠運氣好。"]],
        "deep": [["xueshou","殿頂開了一個口，光照進來，殿裡卻沒有人。……這裡應該要有人彈琴才對。本座不知道自己為什麼會這樣想。"]],
      },
      guixu: {
        "1": [["xueshou","這麼大的一鍋水，底下卻沒有火，實在可惜了。"],["player","船艙裡還有燈。"],["xueshou","灶上說不定還有飯，只是那已經是涼了很多年的飯了。"]],
        "2": [["xueshou","哼，湯要是也會這樣往上流，本座就不用端了。"],["player","那樣的話，客人就得抬著頭喝湯了。"]],
        "3": [["xueshou","本座看過的骨頭不算少，這一根，大到本座不知道要從哪裡下刀。"],["player","你還真的想過啊。"],["xueshou","看到骨頭會想刀，這是廚子的毛病，改不掉的。"]],
        "4": [["xueshou","這座燈塔的火還有人在顧，這樣很好。"],["xueshou","漩渦底下那個東西在翻身。本座煎魚翻面的時候也是這麼慢，因為翻太快魚會散掉。"]],
        "deep": [["xueshou","遠處有東西在呼吸。……本座不出聲，你也別出聲。"],["player","你的語氣好嚇人。"],["xueshou","本座是在跟你說怕。……沒有人教過本座要怎麼說得好聽。"]],
      },
      jing: {
        "1": [["xueshou","鏡子裡的本座還在總壇的灶房，沒人敢嚐本座的菜。……現在有人敢了。"],["player","太鹹的時候我還是會說。"],["xueshou","……你就說。你說了，本座就重做一盤。"]],
        "2": [["xueshou","連灶都在頭上。哼，鍋裡的湯會灑出來，本座不進去。"]],
        "3": [["xueshou","台上有一個人不說話。他只是吃，吃完就走了。……本座認得那個背影。"],["player","要不要叫住他？"],["xueshou","不用。他每次都把盤子吃得很乾淨。本座今天才看到。"]],
        "4": [["xueshou","……如果那時候，本座先開口問一句好不好吃就好了。哼，本座不聽了。"]],
        "deep": [["xueshou","這裡全是白的，什麼都沒有。……本座看了一下自己的手，還是紅的。那就好，本座沒有被這裡吞掉。"]],
      },
      yunque: {
        "1": [["xueshou","雲上頭沒有柴，也沒有水。這種地方，本座待不久。"],["player","你是在說沒有灶房嗎？"],["xueshou","哼。連火都不生的地方，是養不出人的。"]],
        "2": [["xueshou","本座不懂下棋，只看得出黑子把白子逼到了牆角，卻偏偏沒落下最後一子。……哼。"],["player","你剛才是不是在笑？"],["xueshou","本座沒有笑。"]],
        "3": [["xueshou","熬高湯也是要這樣，一滴一滴地等。本座等得起。"],["player","你最久等過多久？"],["xueshou","三天三夜。……端上去，他們一口就喝完了，什麼也沒說。"]],
        "4": [["xueshou","哼，從這裡看下去，每一棟樓都沒有煙囪。"],["player","你連這個都看得到？"],["xueshou","本座看一個地方，都是先找煙囪。……沒有煙囪的地方，不用待。"]],
      },
      jie: {
        "1": [["xueshou","這個早晨，本座切的是同一塊肉，連下刀的位置都一樣。……一定是有人對本座過的日子動了手腳。"],["player","我們會找出是誰做的。"],["xueshou","找到了就把他交給本座。本座的意思是，本座要請他吃一頓飯，把事情問清楚。"]],
        "2": [["xueshou","哼，本座做的菜，從來沒有人敢剩。"],["xueshou","……到底是誰讓他們坐在這裡，不准他們走的？"]],
        "3": [["xueshou","本座翻開其中一本，裡面是菜單，而且每一道菜本座都做過。"],["player","有寫好不好吃嗎？"],["xueshou","……有。旁邊有人用很小的字寫了「好吃」。不是本座的字。"]],
        "4": [["xueshou","這裡的灶是冷的。……本座看不得灶是冷的。你等一下，讓本座先生個火。"],["player","這裡不是我們的客棧。"],["xueshou","對本座來說都一樣，有灶的地方就要有火。"]],
        "5": [["xueshou","出去以後，本座要做一頓飯給你吃。你吃完要跟本座說實話。"],["player","好，我吃完一定跟你說實話。"]],
      },
    },
    shiguang: {
      market: {
        "gate": [["shiguang","土地公廟的香爐裡，有一支香燒到一半了。"],["shiguang","香燒得很慢，可是只會往下燒，不會倒回去長。我喜歡看這個。"],["player","那我們在這裡多站一會兒。"],["shiguang","嗯。再站一刻鐘，它會燒掉一寸。"]],   // v159：村口第一次同行
        "dock": [["shiguang","那位船家的魚簍裡有二十三條魚，他跟魚行的人說是二十五條。"],["player","你要過去說嗎？"],["shiguang","不用。魚行的人已經在重新數了。"]],   // v159：碼頭第一次同行
        "1": [["shiguang","沙漏裡面沒有夜市。這裡有這麼多的燈和聲音，我想要一樣一樣記下來。"],["player","你先吃一串糖葫蘆，吃完再慢慢記吧。"],["shiguang","好，那糖葫蘆就是我記下來的第一樣東西。"]],
      },
      river: {
        "1": [["shiguang","這條河的水一直往前流，不會像沙子那樣被翻回去，所以我喜歡這條河。"],["shiguang","月亮映在水上碎成了很多片。我才數到第六十三片，水一晃它們又亂了。"],["player","數不完也沒關係，明天晚上我再陪你來數。"]],
      },
      quarry: {
        "1": [["shiguang","這些石頭是很久以前一層一層壓出來的，跟沙漏裡的沙子堆起來的樣子很像。"]],
        "2": [["shiguang","礦車還停在軌道上，像是昨天才有人推過。那些礦工一定以為自己明天還會再來，結果卻沒有來，這種事我看過很多次。"]],
        "3": [["shiguang","這條河流得一點聲音都沒有。岸邊的蘑菇是藍色的，一共有十九朵，我頭一回看到不是燈卻會發光的東西。"],["player","你連蘑菇有幾朵都要數嗎？"],["shiguang","嗯。日子過得那麼快，人總會忘掉一些小事。多數一遍，就當替你多留一份記性。"]],
        "4": [["shiguang","這裡的水晶有紫色的，也有青色的，而且都很亮。沙漏底下只有一種顏色，我以前不知道石頭可以長成這樣。"]],
        "5": [["shiguang","這裡好熱。以前我只在沙漏底下看過這裡，看不出來會熱成這個樣子。"],["shiguang","岩漿底下有東西在動。難怪鎮上的人每一年都勸大家不要下來這裡。"]],
        "deep": [["shiguang","這裡的岩漿一漲一落，我數過，漲落四十一下之後會再從頭來一遍。上一輪你也站在這塊石頭前面，不過那時候你站的是左邊。"],["player","既然上一輪站過左邊了，那我這次就改站右邊吧。"],["shiguang","嗯。你站在右邊，這是頭一回。"]],
      },
      tomb: {
        "1": [["shiguang","埋在這裡的人日子都過完了，就停在這裡不走了。原來一個人停下來以後，是這個樣子的。"]],
        "2": [["shiguang","樹後面有東西在看我們。我站在暗處看了很久，所以我知道躲著看的那一邊是不會出聲的。"],["player","你這樣講我更毛了。"]],
        "3": [["shiguang","這裡的墳堆得很高，塔也破了。鬼火一共有七團，它們繞著墳飄，可是每飄一圈都會回到同一個地方。"]],
        "4": [["shiguang","這裡沒有墓碑，也沒有人記得他們叫什麼名字。我想把這些土丘全部數完，這樣至少還有人知道這裡埋了多少人。"],["player","那我陪你一起數吧。"]],
        "5": [["shiguang","路的兩邊站著石人和石馬，一邊各有十二個，排得很整齊。火把照不到盡頭。以前從沙漏底下看，好像沒有這麼長。"]],
        "6": [["shiguang","這裡擺了很多箱子，可是棺材只有一口。旁邊點的火是綠色的，靠近了也不會覺得暖。"],["shiguang","棺材裡面的東西已經等了很久，我聽牠的動靜就聽得出來。"]],
        "deep": [["shiguang","河流到這裡就停了。岸邊有一艘船，船頭掛著一盞青燈。我每一輪往這裡看，燈都是亮的，船上卻都沒有人，這一輪也一樣。"]],
      },
      fox: {
        "1": [["shiguang","這片林子只有深夜才會出現，天一亮就不見了，可是到了隔天晚上它又會回來。"],["shiguang","你看，石燈籠一盞一盞亮起來了，看來這片林子知道我們來了。"]],
        "2": [["shiguang","這裡每一根竹子都長得一樣。我數到一百根就不數了，因為就算數了，我也分不出哪一根已經數過。"],["player","連你都會在這裡迷路嗎？"],["shiguang","嗯。在沙漏底下看的時候，我以為我認得路，自己走進來就不認得了。不過迷路的感覺還不錯。"]],
        "3": [["shiguang","這裡的狐火是藍色的，摸起來不燙。溪水裡也有很多亮點，可是我伸手撈了一下，手裡什麼都沒有。"]],
        "4": [["shiguang","今晚的月亮很大。每一座小墳前面都放了花，有新的，也有舊的。"],["shiguang","最左邊那一朵，是今天早上才放的。"]],
        "5": [["shiguang","有一條紅繩，上面什麼都沒有寫。{P}，我覺得綁它的人不是忘了寫，是不知道要求什麼。"],["shiguang","我以前也是這樣。"]],
        "deep": [["shiguang","雪地上一個腳印都沒有，連上一輪你們踩出來的腳印也不在了。"],["shiguang","不過沒關係，路我還記得。我們往左邊走，先走到第三棵樹那裡。"]],
      },
      mech: {
        "1": [["shiguang","這些齒輪轉了一圈，又回到原來的地方。看來它們也一樣出不去。"],["player","你剛才說「也」，是還有誰出不去嗎？"],["shiguang","沒什麼。你聽，這塊石板踩下去會喀一聲，我喜歡這個聲音。"]],
        "2": [["shiguang","這座大殿自己在轉。銅人左邊站了十二個，右邊站了十一個，它們都不看我。不過沒有人看我這件事，我早就習慣了。"]],
        "3": [["shiguang","水推著水車轉，水車再帶動地宮裡全部的齒輪，原來那些齒輪都是從這裡開始轉的。我想每一樣東西都有一個開始的地方。"]],
        "4": [["shiguang","工坊的爐火還在燒，可是檯子上那件東西只做了一半。"],["shiguang","做它的人大概是說了一句等一下就回來，結果出去以後就再也沒有回來了。"]],
        "deep": [["shiguang","地宮裡所有的齒輪都朝著這座圓台轉。圓台上面是空的，我每一輪來看都是空的。可是我不想讓你坐上去。"],["player","你放心，我不會坐上去的。"]],
      },
      sword: {
        "1": [["shiguang","這裡每一把劍都是一個人留下來的。有這麼多人，不知道有沒有誰替他們數過？"],["player","你想替他們數一數嗎？"],["shiguang","想啊。可是有一些劍被雪蓋住了，今年是數不完的。"]],
        "2": [["shiguang","坑裡的劍多到我數不到底。霧裡面有聲音，隔很久才響一聲，聽起來像是有人在問這裡還有沒有人在。"]],
        "3": [["shiguang","池子裡的水不會動。可是手伸進去，它就會繞過你的手指。"],["player","你的手好冰，快拿出來。"],["shiguang","等一下。……它繞過去以後，又變回原來的樣子了，一點痕跡都沒有留下來。"]],
        "4": [["shiguang","這把劍比你高，插在崖邊很久了。"],["shiguang","劍的旁邊有東西守著它。守了多久，連我也數不出來。"]],
        "deep": [["shiguang","這裡的劍尖全都朝上，風一吹就會響，而且這一輪的風比上一輪大。{P}，你要跟著我的腳印走，才不會踩到劍。"],["player","好，我就踩著你的腳印走。"]],
      },
      star: {
        "1": [["shiguang","星星的光要走很久很久才能照到這裡。我也一樣，等了很久才走到這裡來。"]],
        "2": [["shiguang","湖裡的星星比天上的還要多。天上的我數過了，一共是一百零八顆，可是湖裡的一直在晃，我怎麼數都數不完。"]],
        "3": [["shiguang","這條河流得很慢。{P}，我有點害怕。連害怕是什麼感覺，我也是頭一回知道。"],["player","那你就抓著我的手，我們慢慢走過去。"],["shiguang","好，那我抓緊了。謝謝你。"]],
        "4": [["shiguang","銀河就從我們的頭頂上流過去。台子上那個很大的圓儀也在轉，不過它轉一圈要花很久的時間。"],["shiguang","台子上還有一個東西在等我們。鎮上的人都說，牠是跟著流星一起掉下來的。"]],
        "deep": [["shiguang","天河流到這裡就斷了，河水變成光往下掉。石頭上有爪痕，而且這一輪比上一輪多了兩道。"]],
      },
      hulao: {
        "1": [["shiguang","他們到現在還在打一千年前的那場仗，不知道仗早就打完了。一直做同一件事卻停不下來，這種感覺我懂。"]],
        "2": [["shiguang","這座烽火台的火已經燒了一千年。一千年有多長我很清楚，可是就算一直沒有人來，它還是每天晚上都亮著。"]],
        "3": [["shiguang","這裡四面都是牆，抬頭只看得到上面那一塊天。牆上的弩一共有二十四架，弦都繃得緊緊的，我們走快一點吧。"],["player","原來你也會緊張啊？"],["shiguang","會啊。因為那些弩到底會不會自己動，我以前沒有看過。"]],
        "4": [["shiguang","樓上有一個人在舞戟。他每一晚都在那裡舞，卻從來沒有人看，不過今年有我們來看了。"],["player","那我們就在這裡看他舞完，再上樓去吧。"]],
        "deep": [["shiguang","帥案上沒有令箭，帳裡也沒有糧草，我每一輪來看都是這樣。坐在帳子裡的那一個，一直在等人把這些東西送來。"]],
      },
      xia: {
        "1": [["shiguang","晚霞一直不散，像有人捨不得讓這一天過完。"],["shiguang","這裡的海浪是桃紅色的。我剛才脫了鞋子踩進去，發現海水是溫的。"],["player","踩在溫溫的海水裡，感覺怎麼樣？"],["shiguang","很舒服，所以這件事我要在冊子裡記上兩行。"]],
        "2": [["shiguang","這裡的桃子有拳頭那麼大，花也不會謝。可是不會謝的花，我不確定自己喜不喜歡，我比較想看它落下來一次。"]],
        "3": [["shiguang","旁邊的石階一共有一百四十級，而且很滑。{P}，你走靠裡面那一邊吧。"]],
        "4": [["shiguang","池邊的仙芝會發光。池水看起來很平靜，可是水底下有東西繞著圈子在游，我每數到十二，牠就剛好游完一圈。"]],
        "deep": [["shiguang","正殿裡面沒有人。以前我每一輪來，都聽得到這裡有琵琶聲，可是這一輪彈曲子的那個人不在這裡了。"],["player","你說的那個彈琵琶的人……是不是已經下山，到人間去了？"],["shiguang","嗯。我覺得這樣比較好，因為那個人獨自在這大殿裡彈得太久了。"]],
      },
      guixu: {
        "1": [["shiguang","這裡的海水流下去以後就不見了，可是沙漏裡的沙子流下去，還會再被翻回來。你覺得哪一種比較好呢？"],["player","我不知道。你覺得呢？"],["shiguang","我以前覺得能翻回來比較好，可是現在我不太確定了。"]],
        "2": [["shiguang","整座宮殿倒掛在我們頭上，珊瑚燈一共有三十六盞。倒過來的東西我以前也看過，可是沒有看過這麼漂亮的。"]],
        "3": [["shiguang","這條鯨魚一定是游了很久，才停在這裡的。現在牠的骨頭上長滿了會發光的海藻，不會太暗。"]],
        "4": [["shiguang","海若一直守著的，就是塔上這一盞燈。"],["shiguang","漩渦的底下有一個東西在翻身。牠翻得很慢，而且要隔很久才翻一次。"]],
        "deep": [["shiguang","到了這裡，水就不動了。很遠的地方有東西在呼吸，每一下都拉得很長。牠每一輪都待在這裡，而且比我還要安靜。"]],
      },
      jing: {
        "1": [["shiguang","我照這面鏡子，裡面什麼都沒有。大概是因為我的日子才剛開始過，還沒有什麼事可以後悔吧。"],["player","沒有後悔的事，那不是很好嗎？"],["shiguang","嗯。可是鏡子裡有很多個你，我每一個都想看一下。"]],
        "2": [["shiguang","我以前從沙漏底下看了客棧一千多年，看到的樣子跟這個有點像。"]],
        "3": [["shiguang","台上那個人一直在演同一段戲，因為戲裡有一句話，他當年沒有說出口。"],["shiguang","其實我每一年走進客棧的時候，也有一句話一直沒有說出口。"]],
        "4": [["shiguang","這裡的鏡子都裂了。鏡子裡面的人一直在說「如果那時候」，已經說了四百多遍。我沒有把它數完，因為聽久了會難過。"]],
        "deep": [["shiguang","這裡一片白，什麼東西都沒有。{P}，你叫我一聲好不好？我怕待在這種地方，連我自己都會記不得我是誰。"],["player","拾光。"],["shiguang","嗯，我還在。……這個名字是你給我取的，所以要你叫才算數。"]],
      },
      yunque: {
        "1": [["shiguang","這座天闕我以前來過。那時候這些燈就沒有人點了。"],["shiguang","每一級一盞燈，我數過，一共一千盞。台階很乾淨，有人天天來掃。"]],
        "2": [["shiguang","桌上的這盤棋還沒有下完。我以前就把它畫進冊子裡了，後來每次來對照，棋子都沒有人動過。"],["player","你那本冊子還記了什麼？"],["shiguang","裡面記了很多事，都是你沒看過的。等到明年，我再拿給你看。"]],
        "3": [["shiguang","這裡的漏壺大多已經乾了。還在滴水的那幾個，是有人每天晚上來添水。我以前一直以為，只有我一個人在數時間。"]],
        "4": [["shiguang","這座樓還是空的，跟我上次來的時候一樣。"]],
      },
      jie: {
        "1": [["shiguang","這些碎掉的日子，每一片我都數過，所以這裡的路我認得。我們走吧，由我來帶路。"],["shiguang","每一扇門後面都是一月初一。每一年的那一天，我都站在客棧門口，等你來問我叫什麼名字。"]],
        "2": [["shiguang","每一輪來過客棧的客人都坐在這裡。我每一個都認得，可是他們都不認得我。不過今年不一樣，你知道我是誰。"],["player","明年我也不會忘記你。"],["shiguang","嗯。那我就等到明年，看你還認不認得我。"]],
        "3": [["shiguang","這裡的書是一輪一本。書脊上沒有字，是因為沒有人記得那一輪該寫什麼。不過書裡面的事我都記得，我可以念給你聽。"]],
        "4": [["shiguang","這間客棧的灶是冷的，可是每一張桌子都有人擦過，是有人在等大家回來。等人是什麼感覺，我很清楚。"]],
        "5": [["shiguang","沙漏上面的砂快要流完了。那一年年底，我就是一個人坐在這裡，看著它自己翻過去的。"],["player","再回來看它，你會怕嗎？"],["shiguang","不怕，因為這一次有你在我旁邊。"]],
      },
    },
  },
  // 特殊組合（那幾位都在隊伍裡、到了那一層才觸發，每組一次）
  combo: [
    { key: "a_market_sugar", ids: ["yaoguang","jinling"], area: "market", floor: "1", place: "桃溪夜市",
      lines: [["yaoguang","金鈴，那個人用糖在石板上畫畫。『糖畫』是可以吃的畫嗎？"],["jinling","哼，可以吃。不過這攤的糖熬過頭了，顏色太深，吃起來會苦。"],["yaoguang","……可是那條龍畫得好漂亮呀。"],["jinling","喂，妳不准露出那種失望的表情啦。老闆，勺子借我用一下，糖錢我會照付！"],["narr","金鈴重新熬了一小鍋糖，在石板上畫了一顆七個角的星星。"],["yaoguang","這顆星星是甜的。這種時候要說『謝謝招待』，這樣說對嗎？"],["jinling","不、不是特地畫給妳的！是糖剛好剩下來而已。"]] },
    { key: "a_market_fortune", ids: ["xuan","jiu"], area: "market", floor: "gate", place: "桃溪村口",   // v141：算命攤搬到村口
      lines: [["xuan","少掌櫃你看，那個算命攤掛著「鐵口直斷」！貧道去跟他切磋一卦！"],["jiu","呵，小道士，{你}上次算今天會放晴，結果我淋了一路的雨。"],["xuan","那、那是因為天意本來就很難算準嘛！"],["jiu","不如{你}先算算我幾歲。算對了，我請{你}吃烤串。"],["xuan","咳，貧道可不是為了烤串才算的。……看妳的面相，應該是二十出頭！"],["jiu","呵呵，{你}差了四百八十年左右。不過這句話我愛聽，所以烤串我照樣請{你}。"],["narr","玄塵拿著烤串想了很久，還是沒弄懂自己到底算對了沒有。"]] },
    { key: "a_market_scale", ids: ["mo","shenyan"], area: "market", floor: "1", place: "桃溪夜市",
      lines: [["mo","掌櫃，在下方才買了一斤栗子，提在手裡總覺得輕了一些。"],["shenyan","那個栗子攤在哪裡？"],["mo","沈捕快且慢。在下借隔壁攤的秤重新秤過，一斤大約少了一兩半。"],["shenyan","嗯，{你}重新秤過就有憑據了，這一筆我會記在他頭上。"],["narr","沈硯走到攤子前面，什麼都還沒說，攤主就自己多抓了兩把栗子放進袋裡。"],["mo","古人說的不怒而威，大概就是沈捕快這個樣子。而且多出來的這些栗子還是熱的。"]] },
    { key: "a_river_shrimp", ids: ["lian","qiushui"], area: "river", floor: "1", place: "桃溪河畔",
      lines: [["lian","秋水，今晚的月亮好亮喔。這樣是不是比較好撈蝦？"],["qiushui","不好撈。月亮太亮的時候，蝦會躲起來。"],["lian","咦……那阿蓮明天的醉蝦怎麼辦呀。"],["qiushui","我哥教過我，蝦會躲在石頭的影子裡，所以要翻背光的那一面。"],["narr","阿蓮照著翻開幾塊石頭，果然每一塊底下都有蝦。"],["lian","真的有蝦！秋水，明天做好的第一盤醉蝦就給妳吃喔。"],["qiushui","……嗯。我那一盤酒放少一點。"]] },
    { key: "a_river_water", ids: ["aishan","miao"], area: "river", floor: "1", place: "桃溪河畔",
      lines: [["aishan","哈哈！這麼多水就這樣流過去，都沒有人看著！在沙漠裡，這是要派人守的！"],["miao","吶，水草說{你}好吵喔。它們在睡覺。"],["aishan","水草會說話？那妳幫我問問它們，天天泡在水裡是什麼感覺？"],["miao","……它們說沒有感覺呀，就跟{你}天天吸氣一樣。"],["aishan","哈哈！也對，我在沙漠裡天天想水，到了你們這裡，三天就忘了！"],["miao","吶吶，它們又說了，{你}要是想泡，旁邊還有位子喔。"],["narr","艾山脫了鞋把腳泡進溪裡，哈哈大笑。水草大概又被吵醒了。"]] },
    { key: "a_river_boil", ids: ["yan","baizhi"], area: "river", floor: "1", place: "桃溪河畔",
      lines: [["yan","這段溪水不錯，我想裝一壺回去泡茶。"],["baizhi","生水不准直接喝，因為上游有人在洗衣服，也有牛在喝水。"],["yan","……我會先煮過再泡。"],["baizhi","水要煮到滾透，至少要滾一盞茶的時間。"],["yan","可是水太滾的話，茶葉會被燙傷。"],["baizhi","那就滾透了再放涼一點。這樣茶葉沒事，{你}的肚子也沒事。"],["yan","……這個辦法還行。"]] },
    { key: "a_quarry_cart", ids: ["tie","shan"], area: "quarry", floor: "2", place: "廢棄礦坑",
      lines: [["tie","少掌櫃你看，礦車裡還有沒運走的礦石！我爹說這種帶紅斑的含鐵最多！"],["shan","妳先別進去，裡面那根樑不對勁。"],["tie","哪裡不對勁？看起來好好的啊！"],["shan","那根木頭已經爛了，敲起來聲音是空的。俺走鏢的時候住過不少破廟，所以聽得出來。"],["tie","那怎麼辦，我想要那車礦石啊……"],["shan","礦車還在鐵軌上，俺從這頭把它拉出來，妳別進去就行了。"],["narr","鐵山找了條繩子套住礦車，把整台車拖了出來。姜鐵兒抱著礦石，嘿嘿笑個不停。"]] },
    { key: "a_quarry_mushroom", ids: ["miao","baizhi"], area: "quarry", floor: "3", place: "地底暗河",
      lines: [["miao","吶，這些蘑菇會發光耶！它們說自己叫「藍燈籠」！"],["baizhi","妳不准用手摸。顏色越亮的蘑菇，通常就越毒。"],["miao","它們說才沒有！它們說自己只是不好吃，吃了舌頭會麻一整天。"],["baizhi","……舌頭會麻？妳再幫我問一次，吃了是會麻，不是會痛嗎？"],["miao","嗯，是麻喔。它們還說被問兩次很煩。"],["baizhi","那這種蘑菇就是能入藥的。妳替我跟它們說，我只採老的，小的會留著讓它們繼續長。"],["narr","白芷採了一小包。青苗說，蘑菇們覺得這個大夫還算講理。"]] },
    { key: "a_quarry_naan", ids: ["aishan","jinling"], area: "quarry", floor: "5", place: "熔岩深淵",
      lines: [["aishan","哈哈！這裡跟沙海的正午一樣熱！我帶了麵團，貼在這塊石頭上就能烤饢了！"],["jinling","笨蛋，石頭上都是灰，這樣烤出來的饢{你}敢吃嗎？"],["aishan","我們那邊的饢坑裡也有灰，拍一拍就好了！"],["jinling","……哼。至少先拿水把石頭擦過。還有，{你}的麵團擀太厚了，中間會不熟。"],["aishan","那不然換妳來擀！"],["jinling","我、我只是看不下去，不是想幫{你}。"],["narr","熱石頭烤出來的饢外脆內軟。金鈴吃了兩塊，說火候勉強及格。"]] },
    { key: "a_tomb_tale", ids: ["ruyan","xuan"], area: "tomb", floor: "1", place: "墓園入口",
      lines: [["ruyan","話說這座牌坊底下，每逢起霧的夜裡，就有人聽見背後傳來腳步聲……"],["xuan","柳、柳如煙！不要在這種地方說書啦！"],["ruyan","嘻，小道長不是專門下山捉妖的嗎？怎麼會怕一段書？"],["xuan","貧道才不怕！只是妳一說，貧道就會一直想回頭看！"],["ruyan","那我改說一個好笑的。從前有個道士上山捉妖，結果先被自己的影子嚇了一跳……"],["xuan","這個也不准說！"],["narr","兩人吵吵鬧鬧走過牌坊。霧裡要是真有什麼東西，大概也被吵得不想出來了。"]] },
    { key: "a_tomb_horse", ids: ["lubu","mo"], area: "tomb", floor: "5", place: "將軍陵墓",
      lines: [["lubu","哈哈哈！這石馬腿這麼細，背又這麼短，上了戰場跑不出三里！"],["mo","溫侯，石馬是立給後人看的，不必真的跑。"],["lubu","哼。那旁邊這塊碑上寫了什麼？字太小，吾懶得看。"],["mo","字磨掉了大半，在下只看得出「鎮北」和「守關」，剩下的部分是陪葬的清單。"],["lubu","……守關啊。這種一輩子待在同一個地方的人，吾以前是看不起的。"],["mo","那麼溫侯現在怎麼看呢？"],["lubu","現在吾天天在同一間客棧端盤子！哈哈哈！所以這匹石馬，吾就不笑它了！"]] },
    { key: "a_tomb_eyes", ids: ["lian","shan"], area: "tomb", floor: "2", place: "陰森幽林",
      lines: [["lian","鐵、鐵山，樹後面是不是有東西在看我們……"],["shan","有，不過那是兩隻貓頭鷹。"],["lian","這麼暗，{你}怎麼知道是貓頭鷹呀……"],["shan","俺夜鏢走多了就知道，眼睛會反光的多半是鳥獸。要是遇到不反光的，俺才會停下來。"],["lian","……那現在有不反光的嗎？"],["shan","現在沒有。妳走在俺後面，把手上那籃饅頭抓好。"],["narr","阿蓮抓緊籃子跟了上去。走出林子的時候，籃裡的饅頭少了兩個，鐵山的嘴角有屑。"]] },
    { key: "a_fox_marks", ids: ["qing","jiu"], area: "fox", floor: "2", place: "迷霧竹林",
      lines: [["qing","不用擔心！我每走十步就在竹子上刻一道記號，絕對不會迷路！"],["jiu","呵，小劍修，{你}回頭看看{你}刻的記號還在不在。"],["qing","……咦？記號呢？我明明刻了十二道！"],["jiu","這片竹林布了青丘障眼法，外人刻的記號不是轉眼癒合，就是自己挪了位子、多出幾道假的來。你們人類的辦法在這裡不管用。"],["qing","那、那要怎麼走出去啊！"],["jiu","跟著我走就行了。帶路的錢算一壺酒，記在{你}的帳上。"],["qing","帶個路也要算錢喔！好啦，一壺就一壺！"]] },
    { key: "a_fox_source", ids: ["ruyan","xiefu"], area: "fox", floor: "3", place: "狐火溪谷",
      lines: [["ruyan","相傳這溪谷裡的每一團狐火，都是一隻狐狸沒來得及說完的話。"],["xiefu","記錄中。請問，資料來源？"],["ruyan","嘻，來源就是我這個說書人，這是我剛剛才編出來的。"],["xiefu","收到。標記為「未經查證」。另外報告，狐火，溫度與溪水相同，不能煮菜。"],["ruyan","{你}量過了？那{你}不覺得，不燙手的火比較像一句話嗎？"],["xiefu","……分析中。謝夫，無法反駁。標記改為「可能」。"],["narr","柳如煙笑著把這一段記進本子裡，連這一回的名字都想好了。"]] },
    { key: "a_fox_moon", ids: ["mo","yaoguang"], area: "fox", floor: "4", place: "月下狐冢",
      lines: [["mo","這麼大的月亮，在下生平僅見。古人說「月是故鄉明」，不知青丘的狐仙是否也這樣想。"],["yaoguang","白墨，你們寫了好多月亮的詩，月亮自己知道嗎？"],["mo","這……在下沒有想過。依您在天上所見，月亮知道嗎？"],["yaoguang","知道喔。月亮每次聽到都很得意，然後就會亮一點。"],["mo","原來如此。那麼中秋的月亮特別亮，或許是因為那一晚唸詩的人特別多。"],["yaoguang","嗯！那{你}現在唸一首試試看，好不好？"],["narr","白墨唸了一首。月亮有沒有變亮很難說，石狐像旁的白花倒是開得更滿了。"]] },
    { key: "a_mech_steps", ids: ["qing","lubu"], area: "mech", floor: "1", place: "機關迴廊",
      lines: [["qing","噓！這種石板要用輕功走，腳尖點一下就過去。看我的，一點聲音都沒有！"],["lubu","哈哈哈！吾走路從來不躲，幾塊石板算什麼！"],["narr","呂布大步踩過去，石板「喀、喀、喀」一路陷下去，牆上的齒輪全都轉了起來。"],["qing","{你}把整條迴廊都吵醒了啦！"],["lubu","吵醒了又如何！吾倒要看看，是它的機關多，還是吾的步子多！"],["qing","……可是好像什麼事都沒發生啊。{P}，我剛剛是不是白小心了？"],["player","牆上的齒輪還在轉，現在說沒事還太早。你們兩個都走在我後面吧。"]] },
    { key: "a_mech_witness", ids: ["shenyan","xiefu"], area: "mech", floor: "2", place: "齒輪大殿",
      lines: [["shenyan","這兩排銅人，左邊有十二個，右邊只有十一個，少了一個。"],["xiefu","報告。缺少的一個，三百年前送修，尚未歸還。"],["shenyan","送修？是誰送的，又送去了哪裡？"],["xiefu","主人送的。送往工坊。謝夫當時在場，看見了。"],["shenyan","嗯，既然有人證，這件事就結案了。"],["xiefu","請問，「結案」之後，謝夫可以繼續走了嗎？已被盤問，兩句。"],["shenyan","……可以走了。多謝{你}配合。"]] },
    { key: "a_mech_master", ids: ["xiefu","yan"], area: "mech", floor: "4", place: "偃師工坊",
      lines: [["xiefu","請問。主人笑的時候，是什麼聲音？謝夫的紀錄裡，沒有。"],["yan","……他在{你}面前不笑嗎？"],["xiefu","主人教菜的時候，不笑。紀錄：嘆氣，兩千零四次。"],["yan","喝了酒就會笑。很吵，像水燒開了沒有人管。"],["xiefu","收到。已記錄。"],["yan","有一次酒喝到一半，他忽然站起來，說家裡有個人會把飯菜留著等他，太晚回去不好意思。"],["yan","……他欠我的那壺酒，就是那天欠的。"],["xiefu","……那一天的晚膳，是蘿蔔湯。主人，喝了三碗。"],["narr","劍無歸撿起地上的一張圖紙，拍掉灰，放回桌上。謝夫把那張圖紙的四個角壓平了。"]] },
    { key: "a_mech_wheel", ids: ["tie","yan"], area: "mech", floor: "3", place: "千機水閘",
      lines: [["tie","好大的水車！泡在水裡轉了三百年，軸居然一點都沒鏽！這是什麼鐵啊！"],["yan","那不是鐵，是銅裡面摻了別的東西。"],["tie","{你}怎麼知道？{你}又不打鐵！"],["yan","我是聽聲音聽出來的。劍也一樣，料子不同，響起來的聲音就不同。"],["tie","那{你}聽得出來摻了什麼嗎？我想學！"],["yan","摻了什麼我聽不出來。……所以才需要妳這種打鐵的人去敲敲看。"],["tie","嘿嘿，這是在誇我對吧！我回去就開爐試！"]] },
    { key: "b_sword_snow", ids: ["moyu","aniu"], area: "sword", floor: "1", place: "劍冢山道",
      lines: [["aniu","少、少掌櫃，這雪踩下去好響！俺每走一步都嘎吱嘎吱的！"],["moyu","……{你}太吵了。山上的東西都聽見了。"],["aniu","可是俺揹了三個人的行李，腳就是重啊……"],["moyu","……{你}踩我的腳印走。那裡的雪已經壓實了。"],["aniu","真的不響了！可是墨羽，{你}的腳印好小，俺只踩得進半隻腳！"],["moyu","……那{你}就踮著腳走。"],["narr","阿牛踮著腳走完了整條山道，行李一件也沒掉。"]] },
    { key: "b_sword_redhands", ids: ["qiushui","xueshou"], area: "sword", floor: "3", place: "洗劍池",
      lines: [["xueshou","哼。連洗劍的水，也洗不掉本座手上的顏色。"],["qiushui","……洗不掉的。那是紅麴染上去的顏色。"],["xueshou","……妳不怕？一般人看到這雙手，都以為是別的東西。"],["qiushui","我爹醃魚也用紅麴，他的手會紅一整個冬天。"],["xueshou","本座要把妳爹的醃魚帶走。意思是，本座想買一罈。"],["qiushui","……好。我會算{你}便宜一點。"]] },
    { key: "b_sword_snowtea", ids: ["sunpo","yan"], area: "sword", floor: "4", place: "劍心崖",
      lines: [["sunpo","哎喲，這崖上的雪真乾淨。乖孫，幫婆婆裝一壺，回去煮茶。"],["yan","……雪水太寒了，煮出來的茶會澀。"],["sunpo","喲，{你}猜四十年前婆婆怎麼煮？雪水先放一夜，再用小火慢慢燒。"],["yan","……先放一夜嗎？這個我沒試過。"],["sunpo","{你}在這山上住了三百年，守著這麼好的雪，居然都沒試過？"],["yan","……我明天照這個方法泡一壺，妳喝過了再說好不好。"],["narr","劍無歸把那壺雪接過去自己提著，一路上沒讓別人碰。"]] },
    { key: "b_star_sago", ids: ["tiangu","zhongwan"], area: "star", floor: "2", place: "星墜湖",
      lines: [["tiangu","嘻嘻，你們看這座湖，像不像一大鍋剛煮好的酒釀圓子？"],["zhongwan","……酒釀圓子是什麼？"],["tiangu","就是一顆一顆白胖胖的小湯圓，泡在甜湯裡，滑滑嫩嫩的喔！"],["zhongwan","湖裡的是星星。星星……也是甜的嗎？"],["tiangu","這個我就不知道了呢。回去我煮一碗給妳，妳自己比比看嘛！"],["zhongwan","這是第一次有人要煮東西讓我比。……酒釀圓子，我記住了。"]] },
    { key: "b_star_beat", ids: ["guqu","xiaoqi"], area: "star", floor: "3", place: "天河棧道",
      lines: [["xiaoqi","鏘鏘！少掌櫃看好了，我可以閉著眼睛走完這條棧道！……好啦，走十步。"],["guqu","……請等一下。{你}剛才那幾步，踩在白玉上的聲音很好聽。"],["xiaoqi","欸？走路也有好不好聽的喔？"],["guqu","有。{你}是三步輕、一步重，剛好是一個拍子。可以請{你}再走一次嗎？"],["xiaoqi","嘿嘿，早說嘛！那我走慢一點，讓{你}聽清楚！"],["narr","小七睜著眼睛，規規矩矩來回走了三趟。顧曲在旁邊用手指輕輕打著拍子。"]] },
    { key: "b_star_seventh", ids: ["hailao","yaoguang"], area: "star", floor: "4", place: "摘星台",
      lines: [["hailao","哈哈哈！這台子好，星星看得一清二楚！老子在海上大半輩子，全靠北斗認路！"],["yaoguang","北斗……那{你}認得北斗的第七顆星嗎？"],["hailao","當然認得！不過今年怪了，斗柄尾巴那顆不見了，老子還以為自己眼花。"],["yaoguang","沒有眼花喔。那一顆是我，我掉下來了。"],["hailao","……妳？妳掉下來了？那老子以後出海要看哪裡！"],["yaoguang","看客棧的方向就好了呀。我每天晚上都在那裡。"]] },
    { key: "b_hulao_names", ids: ["lubu","huiming"], area: "hulao", floor: "1", place: "古關殘道",
      lines: [["huiming","阿彌陀佛。貧僧打算沿路替這裡的亡魂念經。呂施主在這裡待過，有沒有哪一位，想請貧僧指名來念的？"],["lubu","……多得很。跟著吾出關的人，吾叫得出名字的不到一半。"],["huiming","那就先把叫得出來的告訴貧僧。"],["lubu","替吾牽馬的老魏。還有一個小兵，大家都叫他二郎，守夜的時候老是偷吃馬料裡的黑豆。"],["huiming","貧僧記下了。叫不出名字的，貧僧就念「跟著呂施主出關的各位」，他們聽得懂。"],["lubu","……哼。那順便也替吾念一份。"],["huiming","施主今天早上才吃了三碗飯，這一份可以先欠著。"],["lubu","……哈哈哈！好！那就先欠著！"]] },
    { key: "b_hulao_porridge", ids: ["huiming","xueshou"], area: "hulao", floor: "2", place: "烽火台",
      lines: [["huiming","阿彌陀佛。這荒原上的亡魂喊了一千年，貧僧想替他們念一段經。"],["xueshou","念經太慢了。本座要讓他們全部閉嘴。"],["huiming","施主，他們已經是亡魂了，恐怕沒辦法再死一次。"],["xueshou","本座的意思是，要煮一鍋粥供在這裡。當兵的都是肚子餓了才會一直喊。"],["huiming","善哉。那貧僧念經，施主煮粥，這堆烽火正好借來生火。"],["narr","粥香飄過荒原，遠處列陣的喊聲真的小了一些。"]] },
    { key: "b_hulao_tiptoe", ids: ["hongxiao","moyu"], area: "hulao", floor: "3", place: "甕城",
      lines: [["hongxiao","{你}在看什麼？從進甕城開始，{你}就一直盯著我的腳。"],["moyu","……妳走路沒有聲音。"],["hongxiao","哈？"],["moyu","……這裡是碎石地，妳走過去卻沒有聲音。獵戶要練十年才做得到。"],["hongxiao","哼，跳舞的都是腳尖先著地，練不好要挨竹板，誰跟{你}慢慢練十年。"],["moyu","……前面有東西在睡覺。妳走路沒聲音，所以妳走前面。"],["hongxiao","{你}想得美，居然叫姑奶奶替{你}探路。……我只幫{你}這一次。"]] },
    { key: "b_xia_cloudroot", ids: ["laohuai","miao"], area: "xia", floor: "2", place: "蟠桃仙林",
      lines: [["laohuai","怪了，怪了。這桃樹長在雲上，底下沒有土，老頭子種了一輩子樹也沒見過。"],["miao","吶，樹說它不用土喔。它說它喝的是晚霞！"],["laohuai","喝晚霞……那它結的果子甜不甜？"],["miao","它說很甜，可是它有一點寂寞。這裡都沒有蜜蜂來。"],["laohuai","好，好。沒有蜜蜂來，花就要靠人來幫忙授粉。妳替老頭子問問它，肯不肯讓人碰它的花。"],["narr","槐伯拿了一枝軟毛筆，一朵一朵替桃花授粉。桃樹沙沙地響，青苗說那是在笑。"]] },
    { key: "b_xia_falls", ids: ["guqu","hongxiao"], area: "xia", floor: "3", place: "飛霞瀑",
      lines: [["hongxiao","這石階又寬又平，後面還有一整片金紅色的瀑布。……比哪個戲台都像樣。"],["guqu","……妳想在這裡跳嗎？我在這座島上彈了三百年琴，還沒有替人伴過舞。"],["hongxiao","{你}少多事，我又沒說要跳。……{你}會彈快的曲子嗎？"],["guqu","我在天上只彈慢的曲子。不過瀑布的水聲是快拍，我可以跟著它彈。"],["hongxiao","……那我就只跳一半。{你}要是彈錯拍子，我就馬上停下來。"],["narr","顧曲一拍也沒有彈錯。紅綃跳完了一整支，自己好像沒有發現。"]] },
    { key: "b_guixu_wrecks", ids: ["hailao","haire"], area: "guixu", floor: "1", place: "沉船墳場",
      lines: [["hailao","這條是福船，龍骨斷在第三艙。那條是沙船，桅杆是被風扭斷的。唉。"],["haire","嗯。福船上有十九個人，沙船上有六個人。"],["hailao","……那船上的人後來怎麼樣了？"],["haire","他們都上岸了，名字全記在我的名冊上。"],["hailao","哈哈哈！好！船沉了可以再造，人上了岸就好！回去老子請妳喝酒！"],["haire","我不太會喝。……不過可以坐著，聽{你}講這些船。"]] },
    { key: "b_guixu_whale", ids: ["huiming","qiushui"], area: "guixu", floor: "3", place: "鯨骨迴廊",
      lines: [["huiming","阿彌陀佛。這麼大的一頭鯨，不知道在這裡躺了多少年。"],["qiushui","……牠的骨頭上長滿了海藻，小魚都躲在裡面。"],["huiming","施主看得仔細。貧僧只看到一副白骨，正想替牠念往生咒。"],["qiushui","我爹說過，大魚死了以後會養活一整片水，所以不用替牠難過。"],["huiming","善哉。那貧僧這段經就改成念給小魚聽，祝牠們長得胖一點。"],["qiushui","……等牠們長胖了，我會來撈。"],["huiming","……出家人聽到這一句，應該當作沒聽見。阿彌陀佛。"]] },
    { key: "b_guixu_names", ids: ["sunpo","haire"], area: "guixu", floor: "4", place: "海眼燈塔",
      lines: [["sunpo","孩子，妳一個人待在這座塔上，把救起來的人一個一個都記下來了？"],["haire","嗯，一共四千一百二十七個人，名字都記在名冊上。"],["sunpo","哎喲，婆婆開了大半輩子茶館，也才記得幾百個客人愛喝什麼茶。"],["haire","妳記的是口味。我只記了名字，不知道他們愛喝什麼。"],["sunpo","那還不簡單。往後有人上門，妳報名字，婆婆報茶，咱們湊成一本嘍。"],["haire","……把名字和茶湊成一本嗎？好。"]] },
    { key: "b_jing_count", ids: ["mohui","aniu"], area: "jing", floor: "1", place: "碎鏡長廊",
      lines: [["aniu","少、少掌櫃！鏡子裡有好多個俺！一個、兩個……俺、俺數不過來！"],["mohui","{你}不用數，因為裡面只有一個是{你}。"],["aniu","可是每一個都長得跟俺一樣啊！哪一個才是？"],["mohui","揹著行李、肚子在叫的那一個才是{你}。鏡子裡的人不會餓。"],["aniu","……真的呢！只有俺的肚子在叫！嘿嘿，莫回{你}好厲害！"],["mohui","這不算厲害。我以前就是掛在牆上的那一邊，所以才知道。"]] },
    { key: "b_jing_ship", ids: ["hailao","qiushui"], area: "jing", floor: "1", place: "碎鏡長廊",
      lines: [["qiushui","……{你}那面鏡子裡的船，沒有靠岸。"],["hailao","妳怎麼看得出來？"],["qiushui","船頭沒有點燈。要靠岸的船，會先把燈點起來。"],["hailao","……好利的眼睛。"],["qiushui","我這一面也有一條。很小的一條，也沒有點燈。"],["narr","兩個人在鏡子前面站了一會兒，誰也沒有問對方船上是誰。"],["hailao","走吧。前面路窄，老子走前頭，隔一會兒喊妳一聲。"],["qiushui","嗯。起霧的時候，我爹也是這樣喊我們的。"]] },
    { key: "b_jing_tree", ids: ["laohuai","shiguang"], area: "jing", floor: "2", place: "倒影城",
      lines: [["laohuai","你們看，這間倒過來的客棧，後院那棵老桃樹的根朝著天。可憐，可憐。"],["shiguang","它的樹枝也比較少。真的那棵有四十七根大枝，這一棵我只數到四十根。"],["laohuai","{你}這孩子，連樹枝都數？"],["shiguang","我每一年都會數，而且每一年數出來都不太一樣。"],["shiguang","可倒影城裡這一棵，不管哪一輪來看，都永遠停在四十根，一根也沒多過。"],["laohuai","那還是咱們後院那棵好。樹一年只長一圈，走得慢，可它年年都在往前長。"]] },
    { key: "b_yunque_stairs", ids: ["xiaoqi","tiangu"], area: "yunque", floor: "1", place: "雲階千級",
      lines: [["xiaoqi","嘿嘿，一千級算什麼！我倒立著用手走上去給你們看！……好啦，先走五十級。"],["tiangu","哼，{你}要是真的走完五十級，我就請{你}喝三碗紅豆湯！"],["xiaoqi","好嘞！……哎呀，等等，每一級台階上都放著一盞燈呢，可是都沒有點。"],["tiangu","真的呢。那{你}倒立的話，腳一晃不就把人家的燈踢下去了？"],["xiaoqi","……那我還是用腳走好了。踢翻人家的燈，會倒楣的。"],["tiangu","嘻嘻，算{你}識相。好啦，紅豆湯我還是請{你}，不過只有一碗喔。"]] },
    { key: "b_yunque_thunder", ids: ["qiushui","hailao"], area: "yunque", floor: "2", place: "九霄雷閣",
      lines: [["qiushui","……要打雷了。我們家的規矩，打雷的時候不出船。"],["hailao","放屁！老子雷雨天照樣出海，雷公見了破浪號都要繞路！"],["narr","話才說完，旁邊柱子上的閃電「啪」地一響，海老大整個人跳了起來。"],["qiushui","……{你}剛才說雷公會繞路。"],["hailao","繞路？哼。……那是老子腳滑！這地板擦得太亮了！"],["qiushui","嗯。我穿草鞋也會滑。"]] },
    { key: "b_yunque_drip", ids: ["zhongwan","shiguang"], area: "yunque", floor: "3", place: "漏刻長廊",
      lines: [["zhongwan","……我上次來把水添滿了，這幾只還在滴。"],["shiguang","這一只滴得最慢，七息才一滴。我數過了。"],["zhongwan","{你}數過了？……{你}也喜歡數東西嗎？"],["shiguang","要等很久的時候，我一邊數著就不覺得久了。"],["zhongwan","我以前只會聽水滴的聲音，聽著聽著，反而覺得更久了。"],["shiguang","那下次我們一起數吧。兩個人一起數，對我來說還是頭一回。"],["zhongwan","……一起數。我記住了。"]] },
  ],
  // 帶著頭目愛吃的菜走到牠的地點：地區.樓層序號 → 句子
  // 同一層換一套話（Travel52.seg）：條件成立就改播這一套。支線做完了、人已經（還沒）來客棧、或這一輪是自己找上門的
  alt: {
    "lian.sword.1": [() => MateQuest.done('lian'), [["lian","這裡插了這麼多劍，可是阿蓮還是覺得菜刀最好用。"],["lian","這些劍都生鏽了。阿蓮也有一把放了很久的刀。……還好，後來拿出來磨了。"],["player","那把刀現在天天都在切菜。"],["lian","嗯！爹看到的話，應該會說切得太厚了。"]]],
    "shan.jing.3": [() => MateQuest.done('shan'), [["shan","俺以前也有一句話，欠了人家十一年。說出口那天，腿軟得比上船還厲害。"],["player","可是你說了。"],["shan","嗯，說了。……台上這位兄弟，俺真想推他一把。"]]],
    "ruyan.jing.3": [() => MateQuest.done('ruyan'), [["ruyan","有一折戲，我以前也是這樣，怎麼說都說不完。"],["player","現在呢？"],["ruyan","後來師姊替我把下半句補上了。……台上這一位，還在等他的師姊。"]]],
    "aishan.river.1": [() => MateQuest.done('aishan'), [["aishan","沙漠裡沒有這麼多水。我每次看到河，都想唱歌！"],["aishan","我娘教過我一首歌，前兩段在沙漠唱，第三段就是要在這條河邊唱的。"],["player","那你現在唱啊。"],["aishan","好！……你不要笑我走音喔！"]]],
    "shenyan.tomb.1": [() => MateQuest.done('shenyan'), [["shenyan","這裡我查了七年。……今天是陪你走，不是來查案的。"],["player","那{妳|你}為什麼還在看牌坊上的字？"],["shenyan","……習慣。走吧。"]]],
    "shenyan.jing.1": [() => MateQuest.done('shenyan'), [["shenyan","鏡子裡是那件案子。以前我每天都在想它。現在是隔幾天想一次。"],["player","那今天呢？"],["shenyan","今天本來沒有想。……走吧，不要讓它算數。"]]],
    // 呂布還在白門樓上的時候，沒有人在店裡端盤子
    "yan.hulao.1": [() => !G.companions.lubu, [["yan","一千年前留下來的戟意，到現在都還沒有散。留下它的那個人很強。"],["player","比你還強？"],["yan","……沒打過，不知道。"]]],
    // 劍無歸還沒來客棧的時候，不說他的名字
    "jiu.sword.1": [() => !G.companions.yan, [["jiu","有個練劍的，就是在這裡一劍封山的。那一劍，連雲都劈開了。"],["jiu","這些劍穗還在搖。呵，三百年了，也沒有人來把劍拿回去。"]]],
    // v202：提到的人還沒來客棧（瑤光、胡九娘、呂布）
    "moyu.star.2": [() => !G.companions.yaoguang, [["moyu","我爹教我認北斗找路。……在這裡用不上，到處都是星星。"],["player","那我們要怎麼認路？"],["moyu","……跟著台階走。"]]],
    "yan.fox.1": [() => !G.companions.jiu, [["yan","這片林子，三百年前我來過。那時候有一隻狐狸嫌我走路太吵，潑了我一壺酒。"],["player","狐狸也喝酒？"],["yan","……喝得比我還多。其他的你不要問了。"]]],
    "yan.fox.3": [() => !G.companions.jiu, [["yan","這條溪的水很甜，我們裝一壺帶回去泡茶。"],["player","這樣不會惹狐仙生氣嗎？"],["yan","以前有一隻狐狸讓我裝過一次。……她收了我三罈酒。"]]],
    "sunpo.jing.deep": [() => !G.companions.lubu, [["sunpo","白成這樣，婆婆就當作是霧。"],["sunpo","以前送茶上山，看不見路就一直說話，前面的人聽得到，就不會走散。……來，乖孫，你說一件今天店裡的事。"],["player","今天阿蓮燉了一鍋蘿蔔湯，一碗都沒有剩。"]]],
    "huiming.guixu.deep": [() => !G.companions.lubu, [["huiming","貧僧閉關的時候也求過這樣的安靜，真的到了，倒是想念起客棧的吵鬧來了。"],["player","回去就有得聽了。"],["huiming","阿彌陀佛。貧僧現在最想聽的，是灶房裡剁菜的聲音。"]]],
    // 二周目以後自己找上門的三位，這一輪沒有被困在裡面三天
    "tie.quarry.1": [() => R52.joined52('tie'), [["tie","這底下我熟！每一塊黑石頭我都敲過，連哪一塊會掉下來都知道！"],["player","會掉下來的妳也敲？"],["tie","敲了才知道會掉嘛！……我走前面，你踩我踩過的地方！"]]],
    "tie.quarry.2": [() => R52.joined52('tie'), [["tie","這台礦車的輪軸還能轉！鐵是好鐵，只是很久沒人上油了。"],["tie","……奇怪，我看到這台車，肚子就好餓。"],["player","我們帶了乾糧，妳先吃一口。"]]],
    "xuan.tomb.1": [() => R52.joined52('xuan'), [["xuan","貧道上次在門口貼了三張符，三張都掉下來了……這次貧道帶了漿糊！"],["player","可是玄塵，{妳|你}的腿一直在抖耶。"],["xuan","那、那是因為這裡的霧太冷了！"]]],
    "xuan.tomb.4": [() => R52.joined52('xuan'), [["xuan","那棵又枯又歪的老樹……貧道好像靠在上面睡過覺。可是貧道明明沒有來過這裡。"],["player","{妳|你}的背後有一塊樹皮。"],["xuan","無、無量天尊！什麼時候黏上去的！"]]],
    "moyu.tomb.1": [() => R52.joined52('moyu'), [["moyu","那頭黑彘就是從這裡竄進去的，血跡到牌坊就斷了。"],["moyu","……今天的霧比那天淡，不過你們還是跟緊我。"]]],
    // v202：顧曲還沒來客棧（新世界的那幾句由 TRAVEL52_NEWWORLD 換）
    "shiguang.xia.deep": [() => !G.companions.guqu && !(G.final && G.final.broken), [["shiguang","正殿裡面沒有人。以前我每一輪來，都聽得到這裡有琵琶聲，今天卻一點聲音都沒有。"],["player","他會不會只是出去走一走？"],["shiguang","希望是這樣。他一個人在這座大殿裡彈得太久了。"]]],
  },
  // v202：頭目已經倒下（沒有用聚魄寶珠喚回來）以後，才第一次走到那一層的夥伴說的話（引擎：Travel52.later，story-07.js）
  //   地區.樓層 → { boss: 頭目, to: { 夥伴: [一句一句] } }。沒有列的夥伴，照上面原本的說
  //   數字＝原本那一段的第幾句（從 0 數），「你：…」＝少掌櫃說的，其他的字＝這位夥伴說的，[誰, 句子]＝旁邊的人說的
  //   寫成函式的：頭目還在的時候也會問（參數＝頭目倒下了沒有），回傳 null 就照原本的說
  later: (() => {
    const home = () => !!G.companions.haire, here = () => Explore.inParty('haire');   // 守塔的海若住進客棧了沒有、這一趟有沒有同行
    return {
    "quarry.5": { boss: 'lavagolem', to: {
      mo: [0, '地上那一大堆焦黑的石頭，就是你們打倒的石魔嗎？古書說地火裡住著石頭成的精怪，在下一直以為是古人亂寫的。'],
      miao: [0, '吶，地底下好安靜喔。以前青苗在上面都聽得到有很重的東西在動，現在都沒有了。'],
      jiu: [0, '那邊堆了一地的石頭，看起來都是同一隻身上掉下來的。……小掌櫃，你們幾個還真敢打。'],
      shenyan: [0, '鎮上的老礦工說過，底下的石頭會自己站起來。這一堆，我看是不會再站起來了。'],
      ruyan: [0, '老礦工說過，深淵底下的石頭有脾氣。現在它碎了一地，我總算可以走近一點看了。'],
      aishan: [0, '聽說你們在這裡打倒了一個石頭做的大傢伙！那麼大一堆石頭，夠我砌十個饢坑了！'],
      yan: [0, '那一堆碎石頭，就是你們說的石魔吧。那麼大一隻，你們也打得倒。……哼，還不錯。'],
      xiefu: [0, '這裡的火，適合爆炒。石魔的碎片，餘溫還在，適合當爐台。'],
      lubu: [0, '那一堆石頭，就是汝等打碎的大傢伙？哈哈哈！打得好！吾也來踩兩腳！'],
      yaoguang: [0, '那些黑黑尖尖的石頭排得好整齊，像誰的牙齒。牙齒的主人，就是你們打倒的那一個嗎？'],
      guqu: [0, '除了這個，就沒有別的聲音了。少掌櫃說過的那隻石魔，是真的倒下了。'],
      qiushui: [0, '河邊那一堆石頭，就是你們打倒的那一隻？……堆起來比我家的屋頂還高。'],
      xueshou: [0, '那隻石魔碎成了一地的石頭。挑幾塊平的搬回去，剛好可以煎魚。'],
      shiguang: [0, '岩漿底下已經沒有東西在動了。地上的碎石我數到一百塊就沒有再數，因為太熱了。'],
    } },
    "tomb.6": { boss: 'zombieking', to: {
      lian: [0, '那口棺材好大。少掌櫃，躺在裡面的將軍，現在是真的睡著了吧？'],
      qing: ['寶箱！好多寶箱！……{P}，中間那口棺材裡面，真的已經沒有人了嗎？', '你：真的沒有了。', '那、那我走前面！……你也要跟上來喔。'],
      miao: [0, '你：沒有了。他之前一直睡不著，現在總算可以休息了。', '喔……那我們小聲一點走過去。'],
      jiu: [0, '棺裡的那一位已經走了，現在這裡只剩下一屋子沒有人要的箱子。'],
      tie: [0, '你：妳可以走近一點看，裡面已經沒有人了。', '真的嗎？那我要看！……少掌櫃，你也要跟過來喔，我不要一個人過去。'],
      xuan: ['這口棺材裡的怨氣已經散了，只剩下火盆裡還有一點屍氣。', '你：{妳|你}身上帶的符還用得到嗎？', '用得到，貧道貼一張在棺蓋上，讓將軍好好睡一覺。'],
      shenyan: [0, 1, '他現在是沒有辦法開口了。可是沒有人看守的東西，一樣不能拿。'],
      ruyan: [0, 1, '當然要改。可惜你們跟他打的那一場我沒有親眼看到，你等一下要從頭到尾說給我聽。'],
      aishan: [0, 1, '我聞得出來！將軍躺了這麼多年，連一塊饢都沒有，難怪他會生氣！'],
      yan: ['棺材裡的那一位已經走了。他穿著那身盔甲躺了幾百年，現在總算可以脫下來了。', '你：你怎麼好像很懂的樣子？', '我在山上也坐了很久。……走吧，這裡沒什麼好看的。'],
      xiefu: [0, '青銅棺裡，沒有聲音。謝夫聽了三遍，確定。'],
      lubu: ['好大一口銅棺！聽說汝等跟這位將軍打過一場？他的身手如何？', '你：又重又快，我們差一點就擋不住。', '哈哈哈！好！打得過這種對手，汝等沒有給客棧丟臉！'],
      yaoguang: [0, '你：以前睡著一位將軍，現在他已經走了。', '他一個人睡這麼大的房間，以前會不會怕黑呀？'],
      baizhi: [0, '棺材已經空了。這樣最好，那一種病，我翻遍醫書也找不到藥方。'],
      sunpo: [0, '乖孫，那些箱子別碰。就算主人已經走了，也沒有客人自己翻櫃子的道理。'],
      mohui: [0, 1, '看得到，裡面已經沒有人了。他在這裡躺了幾百年，總算可以走了。'],
      tiangu: [0, '那口棺材好大喔。躺在裡面的將軍走的時候，有沒有人給他送一點吃的啊？'],
      hailao: [0, 1, '……老子不敢拿。人都走了還拿他的東西，這種事老子做不出來。'],
      zhongwan: [0, '……那口棺材裡面沒有聲音。他應該已經睡著了。'],
      guqu: ['火盆燒得一點聲音都沒有。這麼大的一座墳堂，現在只聽得到我們幾個人的腳步。'],
      hongxiao: [0, '班主要是看到這些寶箱，大概連死人的錢都敢捲走。', 2],
      huiming: ['阿彌陀佛，聽說這位將軍已經放下了。貧僧替他念一段經。', '你：那我在旁邊等禪師。', '不用等太久，貧僧只會念短的。'],
      xueshou: [0, '棺材裡那一位等了幾百年，最後等到的是你們。……哼，他運氣還不算差。'],
      shiguang: [0, '棺材裡面現在是空的。我聽了一會兒，裡面一點動靜都沒有了。'],
    } },
    "fox.5": { boss: 'blackfox', to: {
      mo: [0, '那隻黑狐狸已經不在了，可是在下站在這裡，還是不敢大聲說話。'],
      miao: [0, '吶，它說那隻很兇的狐狸不在了，再也沒有人拿尾巴磨它的樹根，它現在睡得很好。'],
      shan: ['崖上的風很大。小掌櫃，你別站在崖邊。', 1, 2],
      jiu: [0, '你：妳許了什麼願？', '……忘了。那麼小的時候許的，哪裡還記得。'],
      xuan: ['祭壇上每一條紅繩都是一個願。掛了這麼多年，現在連守在這裡的那位也不在了。', '你：{妳|你}是在替那隻妖怪難過嗎？', '有一點。師父說過妖也分好壞，貧道分了這麼多年，有時候還是分不清楚。'],
      ruyan: [0, 1, '今天不行，沒有人坐著聽，我會說不下去。……燈籠不算人。'],
      aishan: [0, '祭壇上面的狐狸味道已經很淡了。你們打倒的那一隻，大概很久都沒有離開過這裡。'],
      yan: [0, 1, '會生氣的那一隻，不是已經被你們打倒了嗎？……那我就多說兩句。'],
      baizhi: [0, '剝樹皮的人很懂藥，大概是從前住在這裡的狐族。現在沒有人來剝了，樹皮已經長回去一半。'],
      moyu: ['紅繩上還有狐狸的味道，不過已經很淡了。', '牠不會回來了。以後上來綁紅繩的人，不用再怕走夜路。'],
      guqu: [0, '除了這個，神木後面就沒有別的聲音了。少掌櫃，我們可以多聽一會兒。'],
      xiaoqi: [0, '守祭壇的老狐狸不是已經不在了嗎？……那我只翻一個，翻完就走！'],
      laohuai: [0, '聽說守這裡的那隻黑尾巴老狐狸，已經讓你們打倒了。樹根被牠磨成這樣，得養上好幾年嘍。'],
      xueshou: ['樹上掛滿了紅繩。來求的人很多，回來還願的人卻很少。難怪那隻狐狸的脾氣會那麼差，這一點本座懂。'],
    } },
    "fox.deep": { boss: 'frostfox', to: {
      miao: [0, '吶，最中間那一棵也睡著了。青苗跟它說晚安，它搖了一下。'],
      shan: [0, '聽說守在這裡的是一棵樹。難怪地上沒有腳印，樹又不用走路。'],
    } },
    "mech.4": { boss: 'colossus', to: {
      shan: [0, '聽說守在這裡的大傢伙已經被你們打停了？俺光看它的腳印，就想先喝一杯酒壓壓驚。', 2],
      jiu: [0, 1, 2, '沒有，我誰也沒想。你好好看路，地上都是那個大傢伙掉下來的零件。'],
    } },
    // 背景左邊那三個齒輪一直在轉，所以這一層不說齒輪停了沒有
    "mech.deep": { boss: 'tianshu', to: {
      lian: ['只有中間那個位子是空著的，就像一桌菜都上齊了，主人卻已經走了。'],
      qing: ['聽說守在這裡的大傢伙已經被你們打倒了。……奇怪，那我的劍怎麼還在抖？', 1, 2],
      mo: [0, '聽說守在這裡的天樞已經停了。那這個空位，以後就讓它空著吧。'],
      shan: ['所有的齒輪都朝著這裡，可是正中間偏偏留了一個空台子。', 1],
      jiu: ['所有的齒輪都朝著這座空台子。', '坐在這裡的那個大傢伙已經沒了。小掌櫃，這種位子，狐狸還是不坐的。'],
      tie: ['少掌櫃，聽說守在這裡的那個大機器，被你們打停了？', '你：嗯，它停下來以後，整座地宮都安靜了。', '好可惜喔！我好想看它動起來的樣子！'],
      xuan: ['所有齒輪都朝著中間那座空台子，像道觀裡空著的蒲團。', 1, 2],
      shenyan: ['齒輪全部朝著同一個地方。以前有東西坐在這裡，看著整座地宮。', '你：它現在已經停了。', '嗯。……你還是別離開我三步以外。'],
      aishan: ['這麼大的輪子，把一整隻羊掛上去烤，一定烤得很均勻！', '你：你不要什麼都想拿來烤羊。'],
      baizhi: ['所有的齒輪都朝著這裡，像血都流回心臟。', 1, '以前是，現在已經不跳了。……手伸出來，你的我也順便聽一下。'],
      moyu: [0, 1, '……不在了。窩已經涼了。'],
      tiangu: ['所有的輪子都朝著這裡，看得我頭好暈。', 1, 2],
      hailao: ['所有齒輪都朝著這座圓台。', 1, 2],
      guqu: ['所有齒輪都朝著這座圓台，像樂師們在等領頭的人坐下。', '領頭的人不會來了。……可是我也不想坐這個位子。'],
      qiushui: ['齒輪全都朝著這裡，就像水都往低的地方流。', 1],
      laohuai: ['所有輪子都朝著這裡，像蜂都朝著蜂王。', '現在蜂王走了。沒有蜂王的窩，慢慢就會靜下來的。'],
      huiming: ['守在這裡的那位已經停下來了，貧僧手上的佛珠卻還在響。', '你：那是禪師的手在抖吧。', '……阿彌陀佛，這裡有一點冷。'],
      shiguang: ['地宮裡所有的齒輪都朝著這座圓台。圓台上面是空的，可是我不想讓你坐上去。', 1],
    } },
    "sword.4": { boss: 'swordsoul', to: {
      miao: [0, '崖邊的小松樹說，以前晚上會有人站在劍旁邊，現在都不來了。它有一點想他。'],
      shan: ['聽說守著這把劍的那個影子，總算等到你們上來跟他打了一場。他守了三百年，是條硬漢，俺要跟他行個禮。'],
      ruyan: ['聽說守在崖上的那一位等了很多年，最後等到的對手就是你們。這一段不用我加油添醋，照著說就很好聽了。'],
      aishan: [0, '那把劍旁邊現在沒有人了，風也不用繞路了。'],
      xiefu: [0, '報告，崖邊的風裡，沒有別的東西。只有風。'],
      lubu: [0, '聽說守在這裡的是一道劍魄，專門等人上來比試。……居然被汝等搶先了，吾不服氣！'],
      tiangu: [0, '這裡的風好大。聽說守在崖上的影子已經走了，希望他去的地方沒有這麼冷。'],
      hailao: [0, 1, '不拔。守著它的那一位都走了，就讓它插在這裡，當作是給他立個記號。'],
      xueshou: [0, '崖邊現在沒有東西了，你可以自己走。……風大，還是站過來一點。'],
      shiguang: [0, '守著它的那一位已經走了。他守了多久，連我也數不出來。'],
    } },
    "star.4": { boss: 'skywolf', to: {
      mo: [0, '以前聽說夜裡有東西在台上對著星星長嚎，現在台上只剩下風聲了。'],
      miao: [0, '吶，青苗聽說這裡有一隻很大很大的狗，牠回家了嗎？', '你：牠回天上去了。', '喔，那就好。'],
      shan: [0, '聽說守在這裡的是一頭大狼。幸好牠已經不在了，不然俺現在連站都站不穩。'],
      jiu: [0, '那隻狼的味道已經散得差不多了。狐狸跟狼一向處不來，這樣正好。'],
      xuan: ['師父說星宿各有靈獸守著。守在這裡的天狼，聽說已經讓你們送回天上去了？', '你：牠自己飛回去的，我們只是跟牠打了一架。', '……少掌櫃，貧道寫信給師父的時候，可以說貧道也在場嗎？'],
      shenyan: [0, '台上的抓痕很深，是你們說的那頭狼留下來的。……你們當時有沒有人受傷？'],
      aishan: [0, '台上有好大的爪印！我們那邊的狼，腳只有這個的一半大！'],
      xiefu: [0, '高台上，有毛。很粗，銀色。掉毛的，已經不在了。謝夫，把它掃乾淨。'],
      lubu: [0, '聽說守在這裡的是一頭比馬還大的狼？牠走得太早了，赤兔還沒有跟牠賽跑過！'],
      moyu: ['台上有很大的爪印，一路走到邊上就沒有了。', '你：牠後來飛回天上去了。', '……難怪。我一直在找牠是從哪裡下山的。'],
      hongxiao: [0, 1, '那個大圓球的旁邊已經沒有東西了。……少掌櫃，你退後一點，我跳一小段就好。'],
      xiaoqi: [0, '聽說守在這上面的狼，眼睛像兩顆星星。牠飛回天上以後，是不是就真的變成星星了？'],
      laohuai: [0, '……聽說守在台上的那頭狼，讓你們給打跑了。老頭子這才敢上來。'],
      huiming: [0, '守在這裡的那位已經回天上去了。施主，我們可以坐一會兒再下去。'],
      xueshou: [0, 1, 2, '現在台上那個東西也走了，你沒有理由再推了。'],
      shiguang: [0, '跟著流星掉下來的那一位，已經回到上面去了。你看，那裡多了一顆很亮的。'],
    } },
    "star.deep": { boss: 'meteorhound', to: {
      shenyan: [0, 1, '四隻腳，很大。……牠沒有走，在那邊睡著了。你走路輕一點。'],
    } },
    "hulao.4": { boss: 'halberdsoul', to: {
      lian: ['聽說以前有一個人，一直在這座樓上練武。少掌櫃，他走之前有吃飽嗎？', '你：應該沒有，我們連話都沒有說上幾句。', '那阿蓮下次帶一碗飯來，放在欄杆旁邊。'],
      qing: ['聽說在這裡舞戟的那個人好厲害，完全看不出破綻！{P}，你一招一招比給我看！', '你：在這裡比？', '就在這裡！這裡的地上還有他踩出來的印子！'],
      mo: [0, '樓上現在什麼都沒有了。在下站在這裡，反而比讀史書的時候還要難過。'],
      miao: ['吶，樓上沒有人呀。欄杆是木頭做的，它說以前每天晚上都有人在上面跑來跑去。', '你：那個人已經走了。', '喔……它說它有一點不習慣。'],
      shan: ['樓上的地板磨出了一圈一圈的腳印，這是下過苦功的人才踩得出來的。', '俺沒有趕上跟他打個照面，就在這裡給他抱個拳。'],
      jiu: ['聽說這樓上以前有個人，天天對著月亮舞戟。', '你：妳現在上去，也看不到他了。', '可惜了。我剛才還想，這次要帶一壺酒請他喝呢。'],
      tie: ['欄杆上有好多被兵器削過的痕跡，每一道都一樣深！', '鐵要好，手也要穩，才削得出這種痕跡。能打出那把戟的人，手藝一定跟我爹差不多好！'],
      xuan: ['樓上的執念已經散了，貧道的符都不會自己抖了。', '你：所以{妳|你}今天可以放心上樓了？', '當然可以！……少掌櫃你先上。'],
      jinling: ['{P}，聽說以前有一個人天天在這樓上練武，從來沒有人看。……做菜要是沒有人吃，我一天都練不下去。'],
      shenyan: ['樓上沒有人。欄杆上有幾道痕跡是新的，應該是你們上次跟他動手的時候留下來的。', '你：{妳|你}要寫進卷宗裡嗎？', '不用。這裡沒有人報案。'],
      ruyan: ['白門樓這一段書我說過很多次，每次都說到這裡就停了。', '今天真的站在樓下，才發現這座樓比我說的還要矮一點。'],
      aishan: ['聽說以前有人在上面跳舞，拿著好長的兵器！', '他走的時候有沒有人給他打鼓？沒有的話，我們現在補一段！'],
      yan: ['他一個人在月亮下面練了一千年，最後總算有人上樓去找他了。', '……我在山上坐了三百年，知道有人走上來是什麼感覺。'],
      xiefu: ['匾額上的字，是「白門」。樓上，沒有人。', '地板的磨損，集中在同一個圓圈裡。謝夫計算，他在這裡走了很多很多年。'],
      lubu: [0, 1, '……不用改天。樓上已經沒有人了。走，吾想上去看一眼。'],
      yaoguang: ['{P}，樓上沒有人，只有月亮照在地上。', '以前我在天上的時候，每天晚上都看得到這裡有一個影子走來走去。現在他去哪裡了呢？'],
      baizhi: ['樓上沒有人了，地板上那一圈腳印卻踩得很深。', '一個人的肩膀繃了一千年，最後能放鬆下來，是好事。'],
      moyu: ['樓上的腳印全部繞成一圈，沒有一個是往樓下走的。', '你：他到最後都沒有離開過這裡。', '……嗯。現在他可以去別的地方了。'],
      aniu: ['聽說在這裡耍兵器的那個人，一個人耍了一千年。', '俺扛一天的貨，手就抬不起來了。俺覺得他真的很了不起。'],
      sunpo: ['乖孫，你看那欄杆，被人摸得都發亮了。', '你：以前有一個人常常靠在那裡。', '等人的人都這樣。……現在不用等了，就好、就好。'],
      // 新世界的海若只記得守燈的事，沒有在水鏡裡看過這裡
      haire: (down) => (!down ? null : NW198.on() ? ['{P}，樓上沒有人了。地板上的腳印一圈一圈疊在一起，一步都沒有踏錯。', '他一定每天晚上都練。……我點燈的時候，也是走同一條路。']
        : ['{P}，以前我在水鏡裡看著這座樓，每天同一個時辰，都會跟著樓上那個人一起數他的步子。', '今天到了時辰，樓上沒有聲音。……我還是數完了一遍。']),
      mohui: ['聽說他每一晚都舞同一套戟法，舞了很多年。', '現在樓上沒有人了。……少掌櫃，他總算過到明天了。'],
      tiangu: ['哇，好大的風，把我的頭髮都吹亂了！', '聽說以前有一個人在上面練武，練了好久好久。早知道我就先煮一鍋甜湯，請他喝一碗再走。'],
      hailao: ['哈哈哈！聽說你們在這樓上打了一場硬仗！', '你：差一點就輸了。', '輸了也不丟臉！跟這種對手打過，夠你回去吹一輩子了！'],
      zhongwan: ['樓上沒有點燈，也沒有人了。', '你：以前有一個人，每天晚上都在上面練武。', '……每天晚上都在。那他也算是守夜的人。'],
      guqu: ['聽說以前有一個人在上面舞戟，舞到最後一段總是從頭再來。', '……少掌櫃，他最後那一次，有舞完嗎？', '你：有。他舞完以後，還行了一個禮才走。'],
      hongxiao: ['聽說以前有一個人在這樓上舞戟，身段好得不得了，卻從來沒有人看過。', '我也曾經一個人跳給月亮看，所以我知道那種滋味。', '你：至少他走之前，有我們看過。'],
      xiaoqi: ['少掌櫃，聽說你們在這上面打贏了一個很會耍戟的人！', '你：他那個可不是把戲。', '我知道啦。我是想問，他轉那麼長的兵器，手會不會痠？'],
      qiushui: ['以前有人天天在這上面舞給月亮看？', '……我在船上補網的時候，也沒有人看。可是有人從岸上喊我一聲，我會很高興。', '你們上來喊過他，他應該也很高興。'],
      laohuai: ['樓上空空的，老頭子一個影子都沒有看到。', '你：以前有一個人，每天晚上都在上面走來走去地練武。', '喔。老頭子睡不著的時候，也是這樣在院子裡走。……他現在睡得著了吧。'],
      huiming: ['阿彌陀佛，施主，我們上去的時候還是客氣一點，貧僧先敲門。', '你：樓上沒有人了，也沒有門。', '那貧僧就敲欄杆，當作是跟他道別。'],
      xueshou: ['哼，聽說他在這裡舞了一千年，都沒有人看。', '……本座做了二十年的菜，吃的人從來不說一句話。所以你們上去看過他，本座覺得很好。'],
      shiguang: ['樓上已經沒有人了，只剩下月光照在地板上。', '聽說他以前每一晚都在這裡舞。現在不用舞了，他要做什麼呢？', '你：也許是好好睡一覺。'],
    } },
    "hulao.deep": { boss: 'wargeneral', to: {
      miao: [0, '吶，他們都回家了嗎？回家的路上有沒有東西吃呀？'],
      tie: [0, '你：那個打鐵的人，已經跟大家一起走了。', 2],
      xuan: ['少掌櫃，聽說這裡的兵都走了，貧道想替他們上一炷香。', '香只剩三枝了。……一枝給將軍，兩枝給他們，這樣分可以嗎？'],
      jinling: ['……{P}，那些兵走的時候，有人給他們帶饅頭嗎？我不是可憐他們，我是看不慣。'],
      shenyan: ['帥案上是空的。沒有命令，也沒有飯吃，他們還是守了一千年。', '……能讓他們回家，你做得很好。'],
      ruyan: [0, '可是這張桌子空了一千年，最後等到的是你們。……這一段，我回去要好好寫。'],
      yan: ['仗打到那個地步都沒有人走。帶兵的那個人，不簡單。', 1, '倒。人走了也要倒，就倒在桌上這一杯。'],
      xiefu: [0, 1, '他們已經走了。謝夫，來晚了。'],
      sunpo: ['聽說這些兵沒有糧食，還是一直守到你們來，可見這位將軍當年對他們很好。', 1],
      haire: ['你：外面的兵都走了。', '嗯。他們等了一千年，就是在等有人告訴他們「可以回家了」。{P}，還好你來了。'],
      mohui: ['以前沒有人下令，所以他們就一直站著。', '現在外面一個人都沒有了。……少掌櫃，這樣很好。'],
      tiangu: ['我帶了一包冰糖，本來想分給外面的人。', '你：他們都已經回家了。', '……太好了！那這包糖我們自己吃，慶祝一下！'],
      hailao: ['你：外面的兵都散了。', '早就該散了！船沉了，當頭的沒有喊跳船，底下的人就會一直站在甲板上。', 2],
      zhongwan: ['少掌櫃，外面的兵都不在了。', '你：他們回家去了。', '……那今天晚上，他們可以好好睡一覺。'],
      guqu: ['帳子外面的地上有一支笛子，是那些兵留下來的。', '你：吹笛子的人忘了帶走？', '大概是急著回家吧。……我把它放在桌上，他要是想起來，還找得到。'],
      shiguang: ['帥案上沒有令箭，帳裡也沒有糧草。坐在帳子裡的那一個，等了很久都沒有等到。', '不過他現在不用等了，他跟大家一起回家了。'],
    } },
    "xia.4": { boss: 'xiadragon', to: {
      mo: [0, '池水好靜。聽說住在水裡的那一位沉下去以後，就再也沒有浮上來了。'],
      miao: [0, '它們還說，池子的主人在底下睡著了，叫我們喝水的時候小聲一點。'],
      jiu: [0, '以前是有。現在主人沉到池底去睡了，把這麼好的亭子空了出來。', '小掌櫃，你帶酒了沒有？'],
      xuan: [0, '你：{妳|你}想寫什麼？', '就寫亭子是白的，靈芝會發光，貧道剛才還踩到水，鞋子全濕了！'],
      ruyan: [0, 1, '沒關係，聽說你們在這裡打倒過一條蛟，有牠就夠了，神仙下一回再出場。'],
      yan: [0, '池子裡的那一位沉下去了，總算可以安安靜靜喝一杯茶。……你有沒有帶茶壺？'],
      lubu: [0, '聽說池子裡本來有一條蛟？汝等把牠打到池底去了？哈哈哈！痛快！'],
      yaoguang: [0, '姊姊們說過這裡的水很甜。……{P}，池子裡的那一位睡著了，我可以嚐一口嗎？'],
      moyu: ['水底下有一道很長的影子，躺在池底，沒有動。', '你：那是之前的蛟，牠已經不會再上來了。', '……嗯。不要往水裡丟東西，讓牠睡。'],
      sunpo: [0, '水是好水，老婆子聞得出來。乖孫，你去舀一瓢來，咱們帶回去泡茶。', 2],
      haire: [0, '池水底下很安靜。{P}，你想靠近看的話，牽著我的手就好。'],
      tiangu: [0, '你：聽說很補，可是沒有人拿來煮過。', '那我先摘一小朵就好，煮出來要是太苦，我自己喝掉。'],
      hailao: [0, '老子跑船的時候，最怕這種沒有風的水，底下多半有大傢伙。', '不過那個大傢伙已經被你們收拾了，今天可以放心洗個腳！'],
      zhongwan: ['……池子裡的水沒有動。這裡好安靜，連我敲更都會嫌吵。'],
      guqu: [0, '你：你以前來過這裡嗎？', '來過。我在這裡彈琴的時候，池子裡那條蛟會浮上來聽。……改天我帶琴來，彈一首輕的給牠聽。'],
      xiaoqi: [0, '你：牠已經沉到池底去了。', '啊……那我趴在池邊看一眼就好，說不定還看得到一點光。'],
      qiushui: [0, '……底下有一個很長的影子，一動也不動，像沉在河底的船。'],
      xueshou: ['這裡的仙芝長得比總壇藥房裡的還好。……池子的主人已經被你們打倒了，那本座就不客氣了，摘兩朵回去燉雞。'],
      shiguang: ['池邊的仙芝會發光，我數過了，一共二十三株。池水很平靜，底下也沒有東西在游了。'],
    } },
    // 海若住進客棧以後，大家知道守塔的人是她
    "guixu.4": { boss: 'guiao', to: {
      lian: (down) => (home() ? ['海若以前一個人住在這麼高的燈塔上，三餐要怎麼辦呀？',
        ...(here() ? [['haire', '撈得到什麼就煮什麼。煮了三百年，還是不太好吃。'], '……今天晚上，阿蓮煮一大桌給妳吃！']
          : ['你：這個妳要問她本人。', down ? '嗯，阿蓮晚上去問她，順便問她想吃什麼。' : '……少掌櫃，下面好像有東西在動，我們先看那個好不好？'])]
        : down ? [0, 1, '嗯！阿蓮下次帶食盒來。'] : null),
      qing: [0, '海面好平，底下那隻巨鰲真的睡著了耶。'],
      miao: [0, '吶，水底下有很大的東西在打呼，咕嚕咕嚕的。', '你：讓牠睡，我們小聲一點。'],
      shan: (down) => [home() ? '這座塔就立在漩渦的正中間。海若一個人敢在這裡守塔，膽子比俺大多了。' : 0, down ? '底下那個東西睡著了，水也不漲了。小掌櫃，這回你可以慢慢走。' : 1],
      xuan: ['底下那個東西睡得好沉，打一個呼，貧道的羅盤針就轉一圈！', '你：那羅盤還能用嗎？', '能用，等牠吸氣的時候再看就好！'],
      shenyan: ['海面很平，聽說是底下那一位睡著了。', '……睡著了最好。這麼大的案犯，縣衙的牢房裝不下。'],
      ruyan: (down) => (home() ? [0, here() ? '點燈的人就在旁邊，那我就不用猜了。……海若，那三百年的事，妳改天慢慢說給我聽。' : '……回去問海若好了。她要是肯說，這一段我可以說三個晚上。']
        : down ? [0, '底下那一位睡著了，我就不吵牠了。'] : null),
      aishan: () => (home() ? [0, 1, 2, here() ? '海若，以後在客棧，我天天找妳講話！' : '少掌櫃，我們回去以後多找海若講講話！'] : null),
      yan: () => (home() ? [0, here() ? '你：守燈的人就在這裡，你可以找她喝一杯。' : '你：海若現在就住在客棧裡，你可以找她喝一杯。', '……嗯。坐過這種地方的人，話都不多。剛好。'] : null),
      xiefu: (down) => [0, home() ? '海若在這裡，等了很久。等待這件事，謝夫，懂。' : 1, down ? '漩渦底下，很安靜。偵測到，打呼聲。' : 2],
      lubu: (down) => [home() ? '原來海若就是獨自守著這座孤塔，連個換班的人都沒有！' : 0, 1, ...(down ? [] : [2])],
      baizhi: (down) => [home() ? '海若長年一個人守在這種濕氣重的海塔上，關節一定受寒了。回去我要替她配一帖祛濕的藥。' : 0, 1, down ? '有病就要治啊。……趁現在風浪小，你也伸手讓我把個脈。' : 2],
      moyu: () => (home() ? ['……孤零零一座塔，海若就一個人在這裡點燈。', 1] : null),
      aniu: () => (home() ? ['少掌櫃，這塔這麼高，海若以前要自己把米扛上去嗎？', '你：應該是一階一階扛上去的。', '那以後客棧的米都讓俺來扛，不要再叫她搬了！'] : null),
      sunpo: () => (!home() ? null : here() ? ['海若啊，這些年妳是怎麼熬過來的呀。長年對著大海，沒有半個人搭話。', '回去以後，婆婆泡一壺茶，拿兩個杯子，妳來陪婆婆坐坐。']
        : ['海若那孩子，這些年是怎麼熬過來的呀。長年對著大海，沒有半個人搭話。', '回去以後，婆婆泡一壺茶，拿兩個杯子去找她坐坐。']),
      haire: [0, '漩渦底下那一位已經睡著了，塔不會再晃。{P}，你可以放心往上走。', 2, 3],
      mohui: ['海面很平，把整座塔都照出來了。……底下那一位睡得很好，今天是平安的一天。'],
      tiangu: [0, '底下那個大傢伙睡著了對不對？那我在這裡吃一顆糖應該沒關係吧？', '你：妳慢慢吃，不要咬出聲音。'],
      hailao: () => (home() ? [0, 1, '看過。起大霧的時候，全船的人都盯著那一點，沒有一個人敢眨眼睛。……' + (here() ? '海若，回去老子要好好敬妳一碗酒！' : '回去老子要好好敬海若一碗酒。')] : null),
      zhongwan: () => (home() ? ['海若在這裡守燈，跟我巡夜報更一樣，都是晚上的差事。', '你：那妳們在客棧見了面，都說什麼？', '……「今晚沒事。」她點頭，我也點頭。'] : null),
      guqu: ['漩渦裡面有一個很慢的拍子，是活的東西在睡覺。……少掌櫃，我們踩著牠的拍子走，就不會吵醒牠。'],
      xiaoqi: () => (home() ? ['燈塔蓋在漩渦正中間，海若的膽子真大。', 1, 2] : null),
      laohuai: ['聽說底下睡著一個大傢伙，牠一翻身，整片海都會晃。', '現在牠睡沉了，好，好。……大家走慢一點，別把牠吵醒了。'],
      huiming: (down) => (home() ? (here() ? ['阿彌陀佛，貧僧想上去討一杯水喝。海若施主，塔上還有水嗎？', ['haire', '有。不過要自己爬到最上面去拿。'], '……阿彌陀佛，貧僧忽然不渴了。']
        : ['阿彌陀佛，貧僧想上去討一杯水喝……喔，貧僧忘了，海若施主現在住在客棧裡。', '你：那禪師還要上去嗎？', '要。她不在，貧僧上去替她把燈擦一擦。'])
        : down ? [0, '你：底下那個已經睡著了，我們慢慢走。'] : null),
      xueshou: (down) => [home() ? '這座燈塔的火三百年都沒有熄過，海若顧火的本事不比本座差。' : 0, down ? '漩渦底下那個東西不動了。睡得這麼熟，本座就不煎牠了。' : 1],
      shiguang: (down) => [NW198.on() && !home() ? '塔上這一盞燈，一直都有人在守。' : 0, down ? '漩渦底下的那一位睡著了。牠睡著以後，塔就不會再晃了。' : 1],
    } },
    "guixu.deep": { boss: 'deepwhale', to: {
      miao: [0, '吶，海藻說住在這裡的那隻大鯨魚游走了，它們還不習慣，所以都不敢動。'],
      moyu: ['……在林子裡，鳥不叫的時候，就是有大的東西在附近。', '可是這裡的那一隻，聽說已經走了。……我還是走前面。'],
      sunpo: ['乖孫，這裡好靜。聽說以前有一隻很老的鯨魚住在這兒？', '你：牠已經游到更深的地方去了。', '好、好。年紀大了，是該換個清靜的地方住。'],
      haire: [0, '以前遠處有東西在呼吸，呼吸得很慢。……牠游走以後，我的燈第一次照得到這裡。'],
      xueshou: ['這裡太安靜了。……本座不出聲，你也別出聲。', 1, 2],
      shiguang: ['到了這裡，水就不動了。聽說這裡原本住著一隻很安靜的鯨魚，牠現在游到更深的地方去了。'],
    } },
    "jing.4": { boss: 'qianhui', to: {
      lian: ['聽說這裡以前一直有人在說話，現在好安靜。', '你：他說的話，妳不會想聽的。', '嗯。……那阿蓮來說好了。少掌櫃，今天晚上要吃什麼？'],
      qing: ['{P}，聽說這裡會有聲音一直問你後不後悔？現在怎麼沒有了？', '你：已經被我們打倒了。{妳|你}本來想跟他說什麼？', '……沒有！輸了就是輸了，我才沒有一直想！'],
      xuan: ['聽說裡面的人已經放下了。貧道還是唸了一段經，希望他走得順一點。', 1],
      shenyan: ['聽說這裡以前到處都是「如果那時候」這句話。', 1],
      baizhi: ['聽說這裡的鏡子，會把人最後悔的那句話說出來。', '……我那一句是「如果那時候我早一天回來」。我自己講了很多年，不用鏡子來替我講。'],
      mohui: [0, '現在裡面沒有聲音了。……那個聲音，有一半是我。', 2],
      hongxiao: [0, 1, '不知道，走快一點啦！……裡面沒有人了，反而更嚇人。'],
      xiaoqi: [0, 1, '真的耶！哈哈哈！……這裡太安靜了，我們再多笑幾聲。'],
      xueshou: ['……如果那時候，本座先開口問一句好不好吃就好了。哼，本座不想了。'],
      shiguang: ['這裡的鏡子都裂了，每一片都是暗的，裡面的人也不說話了。', '我數過了，還有一片是亮的，那一片裡面照出來的是你。'],
    } },
    "yunque.2": { boss: 'bellsoul', to: {   // 天上不打雷了，柱子上的閃電還在
      miao: ['柱子上還有一點閃電，劈哩啪啦的。樹最怕這個了，青苗要躲在你後面。', 1, '嗯。……吶，天上都不打雷了，它們怎麼還不睡覺？'],
      jiu: ['雷都停了，可是看到柱子上那幾道閃電，我心裡還是不太舒服。', 1, '……五百年前渡劫那天，雷響了一整夜。那時候，沒有人叫我過去一點。'],
      aishan: ['柱子上有閃電，天上卻沒有打雷。在沙漠裡，打雷是最好的消息，因為要下雨了！', '你：這裡的閃電就在你旁邊，手不要舉那麼高。'],
      baizhi: ['天上不打雷了，柱子還是不能扶。', 1, 2],
      moyu: ['……雷停了。可是柱子上還有閃電。', 1],
      hailao: ['柱子上還在冒閃電！要是天上也在打雷，老子在海上早就下令收帆了！', 1, 2],
      guqu: ['雷聲真的停了。以前我在瑤池，每天都聽得到。', 1, 2],
      qiushui: ['雲散了，今天不會打雷。', '……要是還在打雷，這裡連躲的地方都沒有。', '你：那我們可以慢慢看。', 3],
      laohuai: ['柱子上還留著幾道閃電。老頭子種了一輩子的田，春雷一響，就知道地裡的蟲要醒了。', 1, 2],
    } },
    };
  })(),
  lair: {
    "quarry.5": { area: "quarry", floor: "5", place: "熔岩深淵", boss: "熔岩石魔", dish: "麻辣豆腐",
      lines: [["narr","食盒的蓋子才鬆開一點，麻辣豆腐的辣味就被熱浪捲著飄到熔岩河上。"],["narr","河面鼓起一個大泡，岸邊一塊黑曜石慢慢轉了過來，像是有人回頭。"],["player","（那塊石頭剛才不是朝著這邊的。熔岩石魔多半已經聞到味道了。）"]] },
    "quarry.deep": { area: "quarry", floor: "deep", place: "熔爐之心", boss: "燼心地龍", dish: "火鹽烤羊排",
      lines: [["narr","火鹽烤羊排的油香一散開，四周的岩漿就不再一漲一落，整片停在半高的地方。"],["narr","腳下那塊通紅的黑岩輕輕震了一下，底下傳來很長的一聲吸氣。"],["player","（腳底下有很大的東西在慢慢翻身……燼心地龍就在下面。）"]] },
    "tomb.6": { area: "tomb", floor: "6", place: "將軍墳堂", boss: "殭屍王", dish: "煎餅",
      lines: [["narr","煎餅還是熱的，蔥油的香味在墳堂裡散開，綠色的火盆跟著晃了一下。"],["narr","青銅巨棺裡傳出「咚」的一聲，棺蓋挪開了一條指頭寬的縫。"],["player","（睡了這麼多年，殭屍王還記得煎餅的味道。）"]] },
    "tomb.deep": { area: "tomb", floor: "deep", place: "渡船泊處", boss: "冥河擺渡人", dish: "溫米酒",
      lines: [["narr","溫米酒的甜味飄過水面，船頭那盞青燈的火苗往這邊偏了過來。"],["narr","空蕩蕩的船自己離了岸，又慢慢靠回來，船底在石頭上輕輕磕了一下。"],["narr","船上明明空無一人，水霧裡卻傳來船槳輕輕放上船舷的聲音。"]] },
    "fox.5": { area: "fox", floor: "5", place: "青丘祭壇", boss: "玄尾妖狐", dish: "香菇雞湯",
      lines: [["narr","香菇雞湯的熱氣飄上祭壇，神木上的紅繩沒有風也動了起來。"],["narr","燈籠一盞接一盞暗下去，樹影裡亮起一對金色的眼睛，很快又不見了。"],["player","（牠在樹上盯著這鍋湯，已經看了好一會兒了。）"]] },
    "fox.deep": { area: "fox", floor: "deep", place: "玄霜雪庭", boss: "玄霜木后", dish: "辣子雞",
      lines: [["narr","辣子雞的嗆香在冷空氣裡特別明顯，密密的雪忽然全都停在半空。"],["narr","空地上還是沒有腳印，只有幾棵結了冰的樹，枝頭的冰稜一閃一閃。"],["player","（剛才那幾棵樹，好像不是長在這個位置……）"]] },
    "mech.4": { area: "mech", floor: "4", place: "偃師工坊", boss: "偃甲巨像", dish: "糖醋里脊",
      lines: [["narr","糖醋里脊的酸甜味飄進工坊，爐火「呼」地旺了起來，桌上的圖紙被吹得翻了好幾頁。"],["narr","牆後面有很重的東西站了起來，齒輪一格一格地咬上，聲音越來越近。"],["player","（機關造的東西難道也會嘴饞？聽這沉重的腳步聲，偃甲巨像走得還挺急的。）"]] },
    "mech.deep": { area: "mech", floor: "deep", place: "天樞中樞", boss: "萬機天樞", dish: "蒸水蛋",
      lines: [["narr","蒸水蛋的蓋子一掀開，熱氣升到圓台上方，四周的齒輪全都慢了下來。"],["narr","圓台正中亮起一圈光，那圈光轉向食盒這邊，停住不動了。"],["player","（整座地宮這麼吵，萬機天樞愛吃的卻是這麼清淡的東西。）"]] },
    "sword.4": { area: "sword", floor: "4", place: "劍心崖", boss: "無名劍魄", dish: "雲澤黃酒",
      lines: [["narr","雲澤黃酒的封泥一拍開，酒香就被崖邊的風帶走了。"],["narr","那柄比人還高的巨劍輕輕響了一聲，劍身上的霜化成水，沿著劍刃流下來。"],["narr","翻湧的雲海裡隱約閃過一道拿著劍的人影，轉眼又散成白霧。"]] },
    "sword.deep": { area: "sword", floor: "deep", place: "斷劍之底", boss: "天劍遺鋒", dish: "桃花釀",
      lines: [["narr","桃花釀的甜香沉到深淵底，原本被風吹得嗡嗡響的斷劍一下子全安靜了。"],["narr","過了一會兒，最遠的那一柄先響了起來，聲音一柄接一柄地往這邊傳。"],["narr","原本筆直朝天的斷劍，現在居然有好幾柄微微歪過劍尖，指著食盒的方向。"]] },
    "star.4": { area: "star", floor: "4", place: "摘星台", boss: "天狼星獸", dish: "孜然羊肉串",
      lines: [["narr","孜然羊肉串的煙往上飄，飄進頭頂的銀河裡，巨大的渾天儀停了一格。"],["narr","很遠的天邊傳來一聲狼嚎，有一顆星離開了原本的位置，往摘星台這邊移過來。"],["player","（那顆星越來越亮。那多半不是星星，是天狼星獸的眼睛。）"]] },
    "star.deep": { area: "star", floor: "deep", place: "斷岸盡頭", boss: "隕星天狗", dish: "紅燒肉",
      lines: [["narr","紅燒肉的醬香順著斷掉的天河往下飄，往下掉的星光裡有一團黑影逆著爬了上來。"],["narr","岸邊那塊燒黑的大石「喀」地多了一道新的爪痕，離大家腳邊不到三步，可是誰都沒看清牠的影子。"]] },
    "hulao.4": { area: "hulao", floor: "4", place: "白門樓", boss: "畫戟戰魂", dish: "孜然牛肉",
      lines: [["narr","孜然牛肉的香味飄上白門樓，樓上舞戟的風聲停了。"],["narr","月光下那道披甲的人影把長戟往地上一頓，整面城牆的灰都震了下來，接著慢慢低頭往樓下看。"],["player","（他打了這麼多年的仗，大概很久沒有吃過一頓熱菜了。）"]] },
    "hulao.deep": { area: "hulao", floor: "deep", place: "中軍帳", boss: "破陣鬼將", dish: "烤饢",
      lines: [["narr","烤饢的麥香飄進帥帳，帳外列陣的亡魂一排一排轉過頭來，卻沒有一個敢動。"],["narr","空空的帥案後面響起鐵甲摩擦的聲音，有人在那張椅子上坐直了。"],["player","（帥案上沒有糧，原來破陣鬼將一直在等的是這個。）"]] },
    "xia.4": { area: "xia", floor: "4", place: "雲頂瑤池", boss: "流霞蛟王", dish: "蜜露蟠桃",
      lines: [["narr","蜜露蟠桃的甜味飄到瑤池上，池邊的仙芝一株一株亮了起來。"],["narr","平靜的池水從中間鼓起，一道比白玉亭還要長的黑影在水面下慢慢繞著，過了很久都還看不到尾巴。"]] },
    "xia.deep": { area: "xia", floor: "deep", place: "瑤闕正殿", boss: "九霄鸞鳥", dish: "星藕桂花糕",
      lines: [["narr","星藕桂花糕的桂花香往上飄，穿過殿頂的圓口，照進來的霞光忽然暗了一半。"],["narr","殿頂傳來一聲又清又長的鸞鳴，巨大的羽翼遮住圓口，一根帶著霞色的長羽慢慢飄落在殿中央。"],["player","（牠就停在屋頂上，聽這叫聲倒像是在催我們。）"]] },
    "guixu.4": { area: "guixu", floor: "4", place: "海眼燈塔", boss: "玄溟巨鰲", dish: "冰鱈清蒸",
      lines: [["narr","冰鱈清蒸的鮮味被海風吹進漩渦，漩渦轉得慢了下來。"],["narr","燈塔底下的白石震了一下，漩渦中央浮起一片長滿藤壺的巨脊，像一座突然冒出來的小島。"],["player","（那是玄溟巨鰲的背，牠才翻了一半的身。）"]] },
    "guixu.deep": { area: "guixu", floor: "deep", place: "眼底深淵", boss: "沉淵古鯨", dish: "玄貝清湯",
      lines: [["narr","玄貝清湯的熱氣在不動的水裡散得很慢，遠處那個呼吸聲停了一拍。"],["narr","接著黑暗裡傳來一聲很低很長的鳴叫，四周的深水一下子全朝著那頭捲過去。"],["player","（水流全往那邊匯過去。沉淵古鯨張開嘴了。）"]] },
    "jing.4": { area: "jing", floor: "4", place: "千悔之間", boss: "千悔魘", dish: "鏡花酥",
      lines: [["narr","鏡花酥的酥香飄到巨鏡前面，鏡裡那個一直小聲說著「如果那時候……」的聲音突然停了。"],["narr","鏡面上的裂痕又長了一寸，裂縫裡伸出一隻手的影子，朝食盒這邊摸過來。"],["player","（它忽然安靜下來，反而比剛才講個不停的時候更讓人背脊發涼。）"]] },
    "jing.deep": { area: "jing", floor: "deep", place: "無影之地", boss: "無相鏡主", dish: "陽春麵",
      lines: [["narr","陽春麵的熱氣升起來，這片什麼都沒有的白色裡第一次有了別的顏色。"],["narr","熱氣對面慢慢浮出一個輪廓，它沒有臉，卻微微低著頭，像是在聞這碗麵。"],["player","（在這片看不到邊的白色裡，聞到這碗麵香，我才確定自己還站在人間。無相鏡主大概也是這樣吧。）"]] },
  },
};
