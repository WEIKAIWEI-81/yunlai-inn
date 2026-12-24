// 劇情第 9 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v100quest、v108phase

;
// ===== [v100quest.js] 支線做完一步就演下一步的提示（`Hint100`，記在 `G.story.hint100` =====
// ============================================================
//  v100quest：支線的下一步提示、羈絆事件跟支線的先後、接回夥伴的信、被困過的夥伴自己加入時的台詞
//  ・支線做完一步，接著演一小段劇情，由支線裡的人把下一步往哪裡走講出來（台詞在 js/v100hint.js 的 HINT100_SCENE）
//    說話的人還沒加入客棧就換備用的版本；都沒有的話，退回劇情頁「○」那一行的句子（少掌櫃心裡想的口氣）
//    任務卡上的支線：夜探事件、救人加入之後當場演；其他（早上劇情、營業、打倒頭目）隔天早上演
//    夥伴專屬支線、共同支線：夜裡那段對話一結束就演
//    已經提示過的步驟記在 G.story.hint100，不會重複；保留下來的支線（v85keep）不提示
//    2026-12-17：演出來的小劇情也記進劇情頁那條任務的對話紀錄（Hint100.log → Talk42.note），點任務卡可以重看
//    v162（2026-12-20 作者）：同一天早上好幾段時，從 lines／alt／more 挑版本讓每段盡量換人說，同一個地方的排在一起，
//      還是同一個人連著說的接成一段對話；分段演的時候大家留在原地等下一段（ui-06 的 Play140.segs）
//  ・羈絆事件：支線已經做到後面時，換成不會講錯的台詞（孫婆婆、劍無歸、白墨的好感 90，墨羽、阿牛、姜鐵兒、玄塵、鐵山的好感 30，沈硯的好感 90）
//    夜裡同時有支線和比較早的羈絆事件可以演時，先演羈絆事件（包 MateQuest.mark）
//    姜鐵兒專屬支線拿出爹的皮護腕時（v159 以前是鐵砧錘），已經撿到祖傳鍛鎚的話多說一句
//  ・二周目以後，祕境裡等著接回的夥伴過了二十天還沒接回來：早上收到一封署名「作者」的信（一輪一次）
//  ・二周目以後，一周目被妖物困住的姜鐵兒、玄塵、墨羽自己找上門時，會說最近覺得自己變強了
// ============================================================

// ---------- 支線的下一步提示 ----------
// 小劇情的台詞表（js/v100hint.js 填）：鍵是「支線id:步驟」「mq:夥伴id:步驟」「ens:代號:步驟」，步驟是接下來要做的那一步
//   { lines: [[說話的人, 台詞], ...], alt: [...] }：lines 裡有人還沒加入客棧就改用 alt；都不行就用一句內心話
const HINT100_SCENE = {};
function HS100(o) { Object.assign(HINT100_SCENE, o); }
const Hint100 = {
  H() { const S = Story.st(); if (!S.hint100) { S.hint100 = {}; Hint100.mark(); return null; } return S.hint100; },
  // 任務卡上的支線：還沒做完的第一步（照劇情頁的排法，看不到的步驟不算）
  pending(q) {
    if (!q.started() || Story.questState(q) !== 'active') return -1;
    for (let j = 0; j < q.steps.length; j++) {
      const s = q.steps[j];
      if (s.show && !s.show() && !s.done()) continue;
      if (!s.done() && Story.missed(q, s)) continue;   // v139：錯過的步驟跳過
      if (!s.done()) return j;
    }
    return -1;
  },
  quests() {
    if (typeof QUESTS === 'undefined' || typeof Veil === 'undefined') return [];
    // v123：noHint100 的支線（祕境深入調查）自己演每一步的對話，這裡不提示
    return QUESTS.filter(q => Veil.on(q) && !q.noHint100 && !(typeof Keep85 !== 'undefined' && Keep85.has && Keep85.has(q.id)));
  },
  // 目前的進度全部記成看過（第一次用、舊存檔）
  mark() { const H = Story.st().hint100; for (const q of Hint100.quests()) { const j = Hint100.pending(q); if (j >= 0) H[q.id + ':' + j] = 1; } },
  txt(t) { return typeof Mask !== 'undefined' && Mask.t ? Mask.t(t) : t; },
  lines(name, text) { return [['narr', `【支線・${name}】`], ['player', `（${Hint100.txt(text)}）`]]; },
  // 說話的人都在場嗎（少掌櫃、旁白不算）：祕境裡要在這一趟的隊伍裡，客棧裡要已經加入
  //   v162：strict 時客棧裡的人還要在店裡（沒有出門採集、沒有去考試）
  cast(L, party, strict) {
    return L.every(l => l && (l[0] === 'player' || l[0] === 'narr' || (party ? party.includes(l[0])
      : !!(G && G.companions && G.companions[l[0]]) && (!strict || State.available(l[0])))));
  },
  // v162：{C} 換成說話的人怎麼叫少掌櫃（知己、戀人叫名字，白墨叫「掌櫃」）
  call(id) { try { return typeof Path109 !== 'undefined' && Path109.call ? Path109.call(id) : '少掌櫃'; } catch (e) { Dbg.err(e, 'v162call'); return '少掌櫃'; } },
  fill(L) { return L.map(l => [l[0], Hint100.txt(String(l[1]).replace(/\{C\}/g, () => Hint100.call(l[0])))].concat(l.slice(2))); },
  // v162（作者 2026-12-20「整整五段劇情，四段都是阿蓮跟雲生」）：這一步能演的每一個版本（lines、alt，再加上 js/v100hint.js 的 more）
  //   客棧裡說話的人要在店裡。v202：都不在就回傳空的，由 check 改成少掌櫃自己想的那一句（any＝不管人在不在，只給「前幾輪演過沒有」用）
  voices(key, party, any) {
    const S = HINT100_SCENE[key]; if (!S) return [];
    const ok = (L) => Array.isArray(L) && L.length;
    return [S.lines, S.alt, ...(S.more || [])].filter(L => ok(L) && Hint100.cast(L, party, !party && !any)).map(Hint100.fill);
  },
  pick(key, party) { return Hint100.voices(key, party)[0] || null; },
  topic(key) { const S = HINT100_SCENE[key]; return (S && S.topic) || null; },
  // 這一步的小劇情；沒有寫、或說話的人不在，就用 fallback
  scene(key, fallback) { return Hint100.pick(key) || fallback; },
  // 2026-12-17：演出來的提示也記進劇情頁那條任務的對話紀錄（story-06.js 的 Talk42.note），播的時候不再重記
  log(key, lines) { try { if (typeof Talk42 !== 'undefined' && Talk42.note) Talk42.note(key, lines); } catch (e) { Dbg.err(e); } return lines; },
  quiet(lines) { try { if (Array.isArray(lines) && typeof Talk42 !== 'undefined' && Talk42.skip) Talk42.skip.add(lines); } catch (e) { Dbg.err(e); } return lines; },
  // 現在在祕境裡嗎：在的話回傳這一趟的隊伍
  party() {
    const r = typeof Explore !== 'undefined' ? Explore.run : null;
    if (!r || !(typeof Game !== 'undefined' && Game.phase === 'explore')) return null;
    return Array.isArray(r.party) ? r.party.map(m => (m && typeof m === 'object' ? m.id : m)) : [];
  },
  // v160（作者 2026-12-20）：一段裡說最多話的人（少掌櫃、旁白不算）
  main(L) {
    const n = {};
    for (const l of L || []) { const w = l && l[0]; if (!w || w === 'player' || w === 'narr') continue; n[w] = (n[w] || 0) + 1; }
    return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || null;
  },
  // v162（作者 2026-12-20）：好幾段一起演時，先挑版本再排順序
  //   挑版本：每一段從能演的版本（Hint100.voices）裡挑，整組一起比（一個早上最多幾段，全部組合試一遍）：
  //     同一個人說越多段越差（前面那段劇情的主角 prev 也算說過一段）；同一個地方的兩段由同一個人說也扣分（話會重複）；
  //     其餘一樣時，越接近原本的 lines 越好，所以只有一段時一定是原本的 lines
  //   排順序：同一個地方的（HINT100_SCENE 的 topic，例如摘星台）排在一起；各組的先後盡量讓相鄰兩段不是同一個人，其餘照支線的順序
  //   排完還是同一個人連著說的，在 check 裡接成同一段對話（不轉場、少掌櫃不上樓）
  order(items, prev, party) {
    const n = items.length;
    const opts = items.map(it => (it.V && it.V.length ? it.V : [it.L]).map((L, i) => ({ L, m: Hint100.main(L), i })));
    const tp = items.map(it => Hint100.topic(it.k));
    const cost = (sel) => {
      const cnt = {};
      if (prev) cnt[prev] = 1;
      let c = 0;
      sel.forEach((o, a) => {
        c += o.i;
        if (!o.m) return;
        cnt[o.m] = (cnt[o.m] || 0) + 1;
        for (let b = 0; b < a; b++) if (tp[a] && tp[a] === tp[b] && sel[b].m === o.m) c += 300;
      });
      for (const k in cnt) if (cnt[k] > 1) c += (cnt[k] - 1) * (cnt[k] - 1) * 1000;
      return c;
    };
    let best = opts.map(o => o[0]);
    if (opts.reduce((p, o) => p * o.length, 1) <= 6000) {
      let bc = Infinity;
      const sel = [];
      const go = (a) => {
        if (a === n) { const c = cost(sel); if (c < bc) { bc = c; best = sel.slice(); } return; }
        for (const o of opts[a]) { sel[a] = o; go(a + 1); }
      };
      go(0);
    }
    items.forEach((it, a) => { it.L = best[a].L; });
    // 同一個地方的排成一組，組的先後：試每一種排法，相鄰兩段同一個人的最少（一樣少就照原本的先後）
    const groups = [], seen = new Set();
    items.forEach((it, a) => {
      if (seen.has(it)) return;
      const g = tp[a] ? items.filter((y, b) => !seen.has(y) && tp[b] === tp[a]) : [it];
      g.forEach(y => seen.add(y)); groups.push(g);
    });
    let order = groups;
    if (groups.length > 1 && groups.length <= 6) {
      const joins = (G2) => { let c = 0, last = prev || null; for (const g of G2) for (const it of g) { const m = Hint100.main(it.L); if (m && m === last) c++; last = m; } return c; };
      let bj = joins(groups);
      const perm = (rest, acc) => {
        if (!rest.length) { const j = joins(acc); if (j < bj) { bj = j; order = acc.slice(); } return; }
        rest.forEach((g, i) => perm(rest.filter((x, k) => k !== i), acc.concat([g])));
      };
      if (bj > 0) perm(groups, []);
    }
    return [].concat(...order);
  },
  // v162：同一個人連著說的兩段接起來時，中間那一句旁白
  link(next) {
    const w = (next.find(l => l && l[0] !== 'narr') || [])[0];
    if (!w || w === 'player') return ['narr', '你又想起一件事。'];
    let nm = '';
    try { nm = State.name(w); } catch (e) { Dbg.err(e, 'v162link'); }
    return ['narr', `${nm || (COMPANIONS[w] && COMPANIONS[w].name) || '對方'}又想起一件事。`];
  },
  // v175：出發的那一刻（explore.js 的 Explore.begin）記下「已經走到、提示還沒演」的步驟。
  //   這些是在客棧裡走到的，祕境裡不演（check 會跳過），隔天早上在客棧演；這一趟裡才走到的步驟照舊當場演
  hold(r) {
    try {
      if (Story.s2v138) Story.s2v138(); if (Story.x1v139) Story.x1v139();
      const H = Hint100.H(); if (!H || !r) return;
      const o = {};
      for (const q of Hint100.quests()) { const j = Hint100.pending(q); if (j > 0 && !H[q.id + ':' + j]) o[q.id + ':' + j] = 1; }
      r.hintHold = o;
    } catch (e) { Dbg.err(e, 'v175hold'); }
  },
  // 今天早上的提示裡，有沒有真的有人出來說話的（只看，不記成演過）：main.js 的 Game.beginDay 用它決定畫面要不要放大
  live() {
    const H = Hint100.H(); if (!H) return false;
    return Hint100.quests().some(q => { const j = Hint100.pending(q), k = q.id + ':' + j; return j > 0 && !H[k] && Hint100.voices(k, null).some(L => Fit190.scene(L)) && !Seen197.hint(q, Hint100.voices(k, null)); });
  },
  // 新走到的步驟：回傳要演的台詞（prev：v160 前面剛演完的那段劇情說最多話的人）
  check(prev) {
    if (typeof G === 'undefined' || !G || !G.story) return [];
    try { if (Story.s2v138) Story.s2v138(); if (Story.x1v139) Story.x1v139(); } catch (e) { Dbg.err(e); }   // v138：舊存檔「天外隕鐵」的步驟換編號（讀檔後還沒過早上就出門也要換）
    const H = Hint100.H(); if (!H) return [];
    const out = [], segs = [], items = [], party = Hint100.party();
    for (const q of Hint100.quests()) {
      const j = Hint100.pending(q); if (j < 0) continue;
      const k = q.id + ':' + j;
      if (H[k]) continue;
      if (j === 0) { H[k] = 1; continue; }   // 開頭那一步由劇情本身交代
      // v140：寫成在客棧裡說的話（inn: true），在祕境裡不演，留到早上在客棧演
      if (party && HINT100_SCENE[k] && HINT100_SCENE[k].inn) continue;
      // v175（作者 2026-12-21）：出門前就在客棧走到的步驟（例如當晚聽完殷照夜的話），不在祕境裡突然演，留到早上
      if (party && Explore.run.hintHold && Explore.run.hintHold[k]) continue;
      const V = Hint100.voices(k, party), L = V[0] || null, V0 = L ? V : Hint100.voices(k, party, true);
      if (!L && party && HINT100_SCENE[k]) continue;   // 祕境裡說話的人沒跟來：留到早上在客棧演
      H[k] = 1;
      // v197：支線的提示，前幾輪演過同一段就不再演，記進那條支線的對話，跳一行通知
      if (Seen197.hint(q, V0)) { Hint100.log('q:' + q.id, V0[0]); Seen197.hintNote(q); continue; }
      items.push({ k, q, V, L: L || Hint100.lines(q.name, Veil.text(q, q.steps[j])) });
    }
    // v162：排好以後，同一個人連著說的（或連著兩段都是少掌櫃心裡想的）接成一段對話，中間一句「某某又想起一件事」
    let last;
    for (const it of Hint100.order(items, prev, party)) {
      const S1 = Hint100.log('q:' + it.q.id, it.L); Seen197.note(it.L); const m = Hint100.main(S1) || 'player';
      if (segs.length && m === last) segs[segs.length - 1] = segs[segs.length - 1].concat(m === 'player' ? [] : [Hint100.link(S1)], S1);
      else segs.push(S1.slice());
      last = m;
    }
    for (const S1 of segs) out.push(...S1);
    if (segs.length > 1) out.segs = segs;   // v141：一次好幾段提示，客棧畫面一段一段演，中間轉場（ui-06 的 Play140.segs）
    return Hint100.quiet(out);
  },
  // 探索中：演完再往下
  after(next) {
    let L = [];
    try { L = Hint100.check(); } catch (e) { if (typeof console !== 'undefined') console.warn('v100quest', e); }
    if (!L.length || (typeof Explore !== 'undefined' && Explore.headless)) return next();
    if (typeof Explore !== 'undefined' && Explore.say) return Explore.say(L, next);
    return UI.dialog(L, next);
  },
};
if (typeof window !== 'undefined') window.Hint100 = Hint100;

(function () {
  if (typeof Story === 'undefined') return;
  // 早上：劇情播完以後，接著演新走到的步驟
  //   早上的劇情裡可能有選擇（例如留不留孫婆婆），選完才知道走到哪一步，所以先放一個記號，整串播完才算
  const t0 = Layers.below('Story.today', 'v100quest', Story);
  Layers.add('Story.today', 'v100quest', function () {
    const out = t0.apply(this, arguments);
    if (Array.isArray(out) && !Story.eve) out.push({ hint100: true, lines: [] });   // v155：打烊後的劇情（Story.tonight）不放，提示留到早上
    return out;
  }, Story);
  if (typeof UI !== 'undefined' && UI.dialogChain) {
    const dc0 = Layers.below('UI.dialogChain', 'v100quest', UI);
    Layers.add('UI.dialogChain', 'v100quest', function (list, onDone) {
      if (!Array.isArray(list) || !list.some(e => e && e.hint100)) return dc0.apply(this, arguments);
      const rest = list.filter(e => !(e && e.hint100));
      return dc0.call(this, rest, function () {
        const args = arguments, self = this, end = () => onDone && onDone.apply(self, args);
        let L = [], prev = null;
        // v160：最後一段劇情的主角。外層 v140play 給的是包過的副本，讀 lines 會動到演出的標記，所以只看原本寫死的台詞陣列
        const raw = (e) => { for (const o of [Object.getPrototypeOf(e), e]) { const d = o && Object.getOwnPropertyDescriptor(o, 'lines'); if (d && Array.isArray(d.value) && d.value.length) return d.value; } return null; };
        try { for (let i = rest.length - 1; i >= 0 && !prev; i--) { const R = rest[i] && raw(rest[i]); if (R) prev = Hint100.main(R) || 'none'; } } catch (e) { Dbg.err(e, 'v160hint'); }
        if (prev === 'none') prev = null;
        try { L = Hint100.check(prev); } catch (e) { if (typeof console !== 'undefined') console.warn('v100quest', e); }
        if (L.length) return UI.dialog(L, end);
        return end();
      });
    }, UI);
  }
  if (typeof State !== 'undefined' && State.load) {
    const ld0 = Layers.below('State.load', 'v100quest', State);
    Layers.add('State.load', 'v100quest', function () {
      const out = ld0.apply(this, arguments);
      try { if (out && out.story && !out.story.hint100) { const G0 = G; G = out; try { Hint100.H(); } finally { G = G0; } } } catch (e) { Dbg.err(e); }
      return out;
    }, State);
  }
  if (typeof Explore === 'undefined') return;
  // 夜探事件：結果視窗關掉以後（後面接著要打的話，等打完、回到下一個事件或早上再演）
  const se0 = Layers.below('Explore.showEvent', 'v100quest', Explore);
  Layers.add('Explore.showEvent', 'v100quest', function (ev, done) {
    return se0.call(this, ev, function () {
      const args = arguments, self = this;
      const r = Explore.run;
      if (!r || r.pendingFight || r.restAgain) return done.apply(self, args);
      Hint100.after(() => done.apply(self, args));
    });
  }, Explore);
  // 救人加入以後
  const rc0 = Layers.below('Explore.recruit', 'v100quest', Explore);
  Layers.add('Explore.recruit', 'v100quest', function (id, next) {
    return rc0.call(this, id, function () { const args = arguments, self = this; Hint100.after(() => next && next.apply(self, args)); });
  }, Explore);
})();

// 夥伴專屬支線、共同支線：那段對話一結束就演下一步
(function () {
  if (typeof window === 'undefined') return;
  Boot.onLoad(() => {
    if (typeof MateQuest !== 'undefined' && MateQuest.play && typeof Hint39 !== 'undefined') {
      const p0 = Layers.below('MateQuest.play', 'v100quest', MateQuest);
      Layers.add('MateQuest.play', 'v100quest', function (id, after) {
        return p0.call(this, id, function () {
          const args = arguments, self = this, go = () => after && after.apply(self, args);
          try {
            const q = MATE_QUESTS[id], n = MateQuest.n(id), s = MateQuest.step(id);
            if (q && s && !MateQuest.done(id)) return UI.dialog(Seen197.s(Hint100.quiet(Hint100.log('mq:' + id, Hint100.scene('mq:' + id + ':' + n, Hint100.lines(q.title, Hint39.next(id, n, s))))), 'mqh:' + id + ':' + n), go);
          } catch (e) { console.warn('v100quest', e); }
          go();
        });
      }, MateQuest);
    }
    if (typeof Ens !== 'undefined' && Ens.play && typeof ENSEMBLES !== 'undefined') {
      const e0 = Layers.below('Ens.play', 'v100quest', Ens);
      Layers.add('Ens.play', 'v100quest', function (k, after) {
        return e0.call(this, k, function () {
          const args = arguments, self = this, go = () => after && after.apply(self, args);
          try {
            const e = ENSEMBLES[k], n = Ens.n(k), s = e && e.steps[n];
            if (s) { const h = (typeof HINT39_ENS !== 'undefined' && HINT39_ENS[k + '.' + n]) || Hint39.strip(s.hint); const L = Hint100.scene('ens:' + k + ':' + n, h ? Hint100.lines(e.name, h) : null); if (L) return UI.dialog(Seen197.s(Hint100.quiet(Hint100.log('ens:' + k, L)), e.main ? null : 'ensh:' + k + ':' + n), go); }
          } catch (e) { console.warn('v100quest', e); }
          go();
        });
      }, Ens);
    }
  });
})();

// ---------- 羈絆事件：支線做到後面了，台詞跟著改 ----------
(function () {
  if (typeof BOND_EVENTS === 'undefined' || typeof Order35 === 'undefined') return;
  const mq = (id) => (typeof MateQuest !== 'undefined' ? MateQuest.n(id) : 0);
  const erf = (k) => typeof ER !== 'undefined' && !!ER.f(k);
  const flag = (k) => !!(G && G.dungeon && G.dungeon.flags && G.dungeon.flags[k]);
  const boss = (id) => !!(G && G.dungeon && G.dungeon.bosses && G.dungeon.bosses[id]);
  const back = (id) => typeof R52 !== 'undefined' && R52.joined52 && R52.joined52(id);   // 二周目以後自己找上門的（沒有被困過）
  const ev = (id, i) => BOND_EVENTS[id] && BOND_EVENTS[id][i];
  const cp = (id, i) => { const e = ev(id, i); return e && Array.isArray(e.lines) ? e.lines.map(l => [...l]) : null; };
  // 照句子開頭換掉一句（劇情工具增刪別句也不會換錯）
  const swap = (L, head, to) => L.map(l => (String(l[1]).startsWith(head) ? [l[0], to] : l));
  const has = (L, head) => !!(L && L.some(l => String(l[1]).startsWith(head)));
  const first = (id, i, alts) => { const e = ev(id, i); if (e) e.alt = alts.concat(e.alt || []); };   // 放在原本的換法前面

  // 孫婆婆（好感 90）：老茶館的招牌已經找回來、甚至掛回去了
  const sp = cp('sunpo', 2);
  if (has(sp, '茶館收起來以後')) {
    const end = sp.filter(l => String(l[1]).startsWith('對了，婆婆還有一道'));
    first('sunpo', 2, [
      { when: () => erf('spSignHung'), lines: [sp[0],
        ['sunpo', '招牌掛回去了，這把壺也該跟著回去。老婆子以前天天拿它沏茶，沏了四十年。'],
        ['sunpo', '就放在側門那邊吧，客人來了，一樣拿它沏。'], ...end] },
      { when: () => erf('spSign'), lines: [sp[0],
        ['sunpo', '招牌是找回來了，可老婆子還沒想好要掛在哪裡。這把壺倒是一直跟著我。'],
        ['sunpo', '就先放在大堂吧，拿來給客人沏茶。收在房裡的話，它只會積灰。'], ...end] },
    ]);
  }

  // 劍無歸（好感 90）：茶約那段已經說過擺茶攤的故人；心魔、歸來茶也可能已經了結
  const yn = cp('yan', 2);
  if (has(yn, '三百年前，我有一位知己') && typeof Hearts !== 'undefined') {
    const mid = [
      ['yan', '那位擺茶攤的故人，一直說總有一天要開一間客棧，讓天下的劍客都有個地方歇腳。'],
      ['yan', '客棧他到最後也沒有開成。我封完劍冢的門出來的時候，他已經老死了。'],
      ['yan', '我不想再看見任何人老去，所以又回到劍冢，一待就是三百年。'],
    ];
    first('yan', 2, [
      { when: () => Hearts.f('yanTeaDone'), lines: [...mid,
        ['yan', '那壺歸來茶，他欠了我三百年，最後是你替他泡的。'],
        ['yan', '……這間客棧，跟他說的一模一樣。我不會再回劍冢了。']] },
      { when: () => Hearts.f('yanDemon'), lines: [...mid,
        ['yan', '劍心崖上那個東西，是我自己留下來的。斬掉以後，心裡反倒空了一塊。'],
        ['yan', '……可是這間客棧，跟他說的一模一樣。所以，我下山來了。']] },
      { when: () => Hearts.st('yan').start != null, lines: [...mid,
        ['yan', '……可是這間客棧，跟他說的一模一樣。'], ['yan', '所以，我下山來了。']] },
    ]);
  }

  // 白墨（好感 90）：已經考上舉人了
  const mo = cp('mo', 2);
  if (has(mo, '在下決定了，以後不再去考了。')) first('mo', 2, [{ when: () => flag('moExamDone'),
    lines: swap(mo, '在下決定了，以後不再去考了。', '在下決定了，舉人的名分留著，會試就不去考了。') }]);

  // 墨羽（好感 30）：小時候放走的白狼，已經又見到了
  const my = cp('moyu', 0);
  if (has(my, '小時候，我在山上放走過一頭白色的小狼')) first('moyu', 0, [{ when: () => erf('myWolf'),
    lines: swap(my, '小時候，我在山上放走過一頭白色的小狼', '小時候放走的那頭白狼，前陣子又見到了。……牠還記得我。') }]);

  // 阿牛（好感 30）：給娘的第一封信，是少掌櫃替他寫的
  const an = cp('aniu', 0);
  if (has(an, '少、少掌櫃……俺想給俺娘寫信')) first('aniu', 0, [{ when: () => erf('anLetter'),
    lines: swap(an, '少、少掌櫃……俺想給俺娘寫信', '少、少掌櫃……上回給俺娘的信，是你替俺寫的。這回俺想自己寫，可是俺不識字。') }]);

  // 沈硯（好感 90）：弟弟下落不明，墓園裡是衣冠塚；娘也可能已經搬來（v168：古墓的亡魂裡沒有阿墨）
  const sy = cp('shenyan', 2);
  const syH = '弟弟是在這附近的山裡不見的。';
  if (has(sy, syH)) first('shenyan', 2, [
    { when: () => mq('shenyan') >= 4, lines: swap(sy, syH, '弟弟的衣冠塚在這附近的山上，娘也搬來鎮上了。我哪裡都不想去。') },
    { when: () => boss('zombieking') && flag('letterRead'), lines: swap(sy, syH, '古墓的亡魂都散了，我沒有在裡面看到阿墨。他還在這附近的山裡，所以我不想離這裡太遠。') },
  ]);

  // 姜鐵兒（好感 30）：無鋒劍已經打完；二周目以後沒有被困在暗河
  const te = cp('tie', 0);
  if (has(te, '我爹是鑄劍師')) {
    first('tie', 0, [{ when: () => mq('tie') >= 4, lines: [te[0], te[1],
      ['tie', '我爹那把沒打完的劍，總算打完了。原來它根本不缺什麼隕鐵。'],
      ['tie', '想想我當初還跑進礦坑裡找，真是傻。'],
      ['player', '不傻。不去找的話，也不會想通。'],
      ['tie', '……嗯！那我再打一把，這回是給客棧的。']] }]);
    if (has(te, '所以我才會跑進礦坑裡找')) Order35.bond('tie', 0, [{ when: () => back('tie'),
      lines: swap(te, '所以我才會跑進礦坑裡找', '所以我才會跑進礦坑裡找。這回運氣好，沒被什麼東西堵在裡面。') }]);
  }

  // 玄塵（好感 30）：傳音符已經畫成一張；二周目以後沒有在亂葬崗撐三天三夜
  const xu = cp('xuan', 0);
  const xA = '說是寫信，其實是畫一道傳音符。', xB = '{妳|你}在亂葬崗撐了三天三夜。';
  if (has(xu, xA)) first('xuan', 0, [{ when: () => mq('xuan') >= 2 || back('xuan'), get lines() {
    let L = xu.map(l => [...l]);   // v202：一定要給副本。GenderText 會把它拿到的句子就地換成定字，換到原稿的話下面的 xB 就對不上了
    if (mq('xuan') >= 2) L = swap(L, xA, '說是寫信，其實是畫一道傳音符。上回那張一筆都沒歪，師父還回了話。貧道想再畫一張，結果又歪了。');
    if (back('xuan')) L = swap(L, xB, '{妳|你}一個人就敢進古墓捉妖。要是真的笨，是不敢去的。');
    return L;
  } }]);

  // 鐵山（好感 30）：老周的事，專屬支線已經全說了
  const sh = cp('shan', 0);
  if (has(sh, '俺當年走鏢的時候，丟了一個兄弟。')) first('shan', 0, [{ when: () => mq('shan') >= 1,
    lines: sh.filter(l => !String(l[1]).startsWith('他把杯裡的酒喝完')).concat([['narr', '他把杯裡的酒喝完，又倒了一杯，推到你面前。']]) }]);
})();

// 夜裡同時能演支線和比較早的羈絆事件：先演羈絆事件
(function () {
  if (typeof MateQuest === 'undefined' || !MateQuest.mark) return;
  const m0 = Layers.below('MateQuest.mark', 'v100quest', MateQuest);
  Layers.add('MateQuest.mark', 'v100quest', function (id) {
    const out = m0.apply(this, arguments);
    try {
      if (out !== 'quest' || id === 'qing') return out;
      const c = G.companions[id], th = [30, 60, 90][c.bonds], s = MateQuest.step(id);
      const sa = MateQuest.gateAff ? MateQuest.gateAff(id) : (s && s.aff) || 0;   // v108：用這一段的門檻（40／70）比
      if (th != null && c.aff >= th && typeof BOND_EVENTS !== 'undefined' && BOND_EVENTS[id] && BOND_EVENTS[id][c.bonds] && s && sa > th && !MateQuest.bondMissing(id).length) return 'bond';
    } catch (e) { Dbg.err(e); }
    return out;
  }, MateQuest);
})();

// 姜鐵兒專屬支線最後一步（v26，好感 88）：已經在礦坑撿到祖傳鍛鎚的話，說明兩把錘子的分別
(function () {
  const st = typeof MQ26_STEPS !== 'undefined' && MQ26_STEPS.tie && MQ26_STEPS.tie[0];
  if (!st || !Array.isArray(st.lines)) return;
  const base = st.lines, i = base.findIndex(l => /這是我爹的護腕/.test(l[1]));   // v159：專屬道具從鐵砧錘改成皮護腕
  if (i < 0) return;
  const extra = ['tie', '爹留在石窟裡的那把祖傳鍛鎚，他以前也是戴著這副護腕掄的。'];
  Object.defineProperty(st, 'lines', {
    configurable: true, enumerable: true,
    get() { const has = typeof G !== 'undefined' && G && Array.isArray(G.tools) && G.tools.includes('forgehammer'); return has ? [...base.slice(0, i + 1), extra, ...base.slice(i + 1)] : base; },
  });
})();

// ---------- 接回夥伴的信 ----------
const LETTER100 = { day: typeof SD === 'function' ? SD(3, 1) : 20 };
const Letter100 = {
  // 還在祕境裡等的人：[名字, 地方]（地方還去不了的不寫）
  waiting() {
    if (typeof R52 === 'undefined' || !R52.on()) return [];
    const P = R52.P(), out = [];
    const open = (a) => !(typeof Explore !== 'undefined' && Explore.unlocked) || !!(Explore.unlocked(a) || {}).ok;
    for (const id in P.night || {}) {
      const a = P.night[id];
      if (G.companions[id] || P.met[id] != null || !COMPANIONS[id] || !DUNGEONS[a] || !open(a) || (R52.lost && R52.lost(id))) continue;
      out.push([State.name(id), DUNGEONS[a].name]);
    }
    for (const id in P.story || {}) {
      if (G.companions[id] || Pair184.held(id) || !COMPANIONS[id] || typeof R52_STORY === 'undefined' || !R52_STORY[id]) continue;
      const a = R52_STORY[id][0], D = DUNGEONS[a]; if (!D || !open(a)) continue;
      if (R52.storyOK && !R52.storyOK(id)) continue;
      const f = R52.storyFloor ? R52.storyFloor(id) : -1, fl = D.floors && D.floors[f];
      out.push([State.name(id), fl ? `${D.name}的${fl.name}` : D.name]);
    }
    return out;
  },
  lines() {
    const W = Letter100.waiting();
    const by = new Map();   // 同一個地方的人寫在一起
    for (const [n, at] of W) by.set(at, (by.get(at) || []).concat(n));
    const list = [...by].map(([at, ns]) => `${ns.join('和')}在${at}`).join('，');
    const L = [
      ['narr', '一早開門，門縫裡夾著一封信。信封上只寫了「雲來客棧　少掌櫃　親啟」。'],
      ['narr', `信上的字很工整：「${list}。${W.length > 1 ? '他們' : '人'}還在原來的地方等你，別讓人等太久。」`],
      ['narr', '信的最後，署名只有兩個字：「作者」。'],
      ['player', '作者？……寫什麼的作者？'],
    ];
    if (Here202.in('lian')) L.push(
      ['lian', '鎮上會寫字的就那幾個，沒聽說有誰叫這個名字。'],
      ['lian', '該不會是哪個說書的，把咱們客棧寫進故事裡了吧？'],
      ['player', '那他最好把我寫得{英俊|漂亮}一點。']);
    else L.push(['narr', '你把信翻過來又翻過去，背面什麼都沒寫。']);
    L.push(['player', '（不管是誰，這個人好像知道得比我還清楚。）']);
    return L;
  },
};
if (typeof window !== 'undefined') window.Letter100 = Letter100;
if (typeof STORY_DAYS !== 'undefined') STORY_DAYS.push({
  id: 'r100_letter', day: LETTER100.day,
  cond: () => Letter100.waiting().length > 0,
  lines: () => Letter100.lines(),
  now: () => { const P = R52.P(); if (P) P.letter100 = G.day; },
});

// ---------- 一周目被妖物困住的人：這一輪自己找上門 ----------
const STRONG100 = {
  'nr-tie-1': [
    ['tie', '對了，說也奇怪。礦坑底下有條紅鱗大蜥蜴，我本來以為會被牠堵在暗河那邊出不來。'],
    ['tie', '結果我一錘子敲下去，牠就夾著尾巴跑了。我最近力氣好像變大了？'],
  ],
  'nr-xuan-1': [
    ['xuan', '說起來，古墓裡那群殭屍圍上來的時候，貧道一張符就把它們全定住了。'],
    ['xuan', '貧道的符從來沒這麼靈過。……雖然還是畫歪的。'],
  ],
  'nr-moyu-1': [
    ['moyu', '……林子裡那頭三隻眼的大狗，攔過我一次。'],
    ['moyu', '我只射了一箭，牠就跑了。我的箭，以前沒這麼準。'],
  ],
};
(function () {
  if (typeof R52 === 'undefined' || !R52.stay) return;
  const s0 = Layers.below('R52.stay', 'v100quest', R52);
  Layers.add('R52.stay', 'v100quest', function (key) {
    const out = s0.apply(this, arguments);
    const add = STRONG100[key];
    return add ? out.concat(add.map(l => l.slice())) : out;
  }, R52);
})();

;
// ===== [v108phase.js] 夥伴專屬支線分兩段（好感 40 第一段、第一段走完好感 70 第二段，同一人兩步至少隔 3 天 =====
// ============================================================
//  v108：夥伴專屬劇情分清楚階段，同一個人一天只演一段
//  ・專屬支線分兩段：好感 40 開始第一段，第一段走完、好感 70 才開始第二段（門檻寫在 v25quests.js 的 MateQuest.gateAff）
//  ・同一位夥伴，一天最多演一段劇情：專屬支線的一步、羈絆事件、心意事件、補上的告白、蘇嵐教劍、共同支線，
//    演過一段，當天再找他聊就是普通閒聊；沒演完的留到之後的晚上（G.seg108[id] = 那一天）
//  ・共同支線：參與的人當天已經演過自己的劇情，就不演共同支線；演過共同支線的人，當天也不演自己的
//  ・劇情頁「夥伴的專屬支線」：步驟分成「第一段」「第二段」兩組，寫出還要等什麼（交情、過幾天）；
//    卡片底下列出跟這位夥伴有關的支線（任務卡上的），一個人的劇情看得出來是哪幾條
//  ・青苗專屬支線「去問槐伯」那一步：槐伯還不在客棧時不會卡住，改成少掌櫃自己去鎮上打聽（MQTask.absent 在 v27quests.js，台詞換成替代版）
//  ・艾山好感 90 的羈絆事件：二周目以後自己回來、這一輪駝隊沒來的版本（八月底以前的版本改在 story.js）
//  ・舊存檔：已經走完的步驟照算，不會倒退；G.seg108 沒有就當作今天還沒演過
//  （載入順序：放在 index.html 最後面；包裝都在 load 之後 120ms，排在 v45teach、v76bond、v100quest 外面）
// ============================================================
const Seg108 = {
  // 要去問的人還不在客棧時，劇情頁的下一步改用這句（MQTask.absent）
  ABSENT: { 'miao.2': '青苗想不起三百年前的事。去鎮上問問上了年紀的人吧。' },
  today(id) { return !!(typeof G !== 'undefined' && G && G.seg108 && G.seg108[id] === G.day); },
  mark(id) { if (typeof G === 'undefined' || !G || !id || id === 'player') return; G.seg108 = G.seg108 || {}; G.seg108[id] = G.day; },
  // 劇情頁：跟這位夥伴有關的支線（任務卡）
  related(id) {
    if (typeof QUESTS === 'undefined') return [];
    return QUESTS.filter(q => Array.isArray(q.cast) && q.cast.includes(id) && !q.heart).filter(q => { try { return q.started(); } catch (e) { return false; } });
  },
  relHTML(id) {
    const L = Seg108.related(id); if (!L.length) return '';
    const st = (q) => { try { const s = Story.questState(q); return s === 'done' ? '完成' : s === 'fail' ? '未竟' : '進行中'; } catch (e) { return ''; } };
    return `<div class="sub mq108-rel">也牽涉到：${L.map(q => `${U.esc(q.name)}（${st(q)}）`).join('、')}</div>`;
  },
  // 第 i 步現在卡在哪裡（只回傳給玩家看的一句話）
  wait(id) {
    const c = G.companions[id]; if (!c || MateQuest.done(id) || !MateQuest.started(id)) return '';
    if (c.aff < MateQuest.gateAff(id)) return MateQuest.phase(id) === 2 ? '第二段要等你們交情再深一些' : '要等你們再熟一些';
    // v176：這一步自己另外要的好感；要帶本人走進祕境才演的那一步，等的是過幾天再出發
    const s176 = MateQuest.step(id);
    if (s176 && s176.needAff != null && c.aff < s176.needAff) return '要等你們交情再深一些';
    if (s176 && s176.walk) return MateQuest.gapOK(id) ? '' : `上一段剛說完，${MateQuest.gapLeft(id) <= 1 ? '明天' : '後天'}晚上以後再出發`;
    // v138：間隔改成 2 天；條件都齊了的話，對方會說要準備一下
    if (!MateQuest.gapOK(id)) { const t = MateQuest.gapLeft(id) <= 1 ? '明天' : '後天'; return MateQuest.stepOK(id) ? `都準備好了，對方說要再想一下，${t}晚上再找對方聊聊` : `上一段剛說完，${t}晚上以後再找對方聊聊`; }
    if (MateQuest.stepOK(id) && MateQuest.missing(id).length) return `等${MateQuest.missing(id).map((x) => State.name(x)).join('、')}回來以後，再找對方聊聊`;   // v202：旁邊要開口的人出門了
    return '';
  },
  // v160（作者 2026-12-20）：這一步要交的東西備齊了、要辦的事做完了（不算只是等交情、等天數的步驟）
  settled(id, s) {
    if (!s || !(s.need || s.cond || s.task)) return false;
    const c = G.companions[id]; if (!c || c.aff < MateQuest.gateAff(id)) return false;   // 交情還不夠的照舊寫要等交情
    return !!((s.task && typeof MQTask !== 'undefined' && MQTask.done(id)) || MateQuest.stepOK(id));
  },
  // 辦妥以後，什麼時候能找對方聊：'今晚'、'明天'、'後天'、'N 天後'、'回來以後'
  when(id) {
    if (!State.available(id)) return '回來以後';
    if (MateQuest.missing(id).length) return `等${MateQuest.missing(id).map((x) => State.name(x)).join('、')}回來以後，`;   // v202：旁邊要開口的人出門了
    if (!MateQuest.gapOK(id)) { const n = MateQuest.gapLeft(id); return n <= 1 ? '明天' : n === 2 ? '後天' : `${n} 天後`; }
    if (Seg108.today(id) || (G.chattedToday && G.chattedToday[id])) return '明天';
    return '今晚';
  },
  goText(id) { const wh = Seg108.when(id), nm = State.name(id); return wh === '今晚' ? `今晚可以找${nm}聊聊` : `${wh}再跟${nm}聊聊吧`; },
  mateHTML() {
    const ids = State.joined().filter((id) => id !== 'player' && MateQuest.has(id));
    if (!ids.length) return '';
    const H = typeof Hint39 !== 'undefined' ? Hint39 : null;
    const tx = (s) => (H ? H.tx(s) : U.esc(s));
    const cards = ids.map((id) => {
      const q = MATE_QUESTS[id], n = MateQuest.n(id), tot = q.steps.length, fin = n >= tot, on = MateQuest.started(id), sp = MateQuest.split(id);
      const pt = `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">`;
      if (!on) return `<div class="quest side mq locked"><div class="q-head">${pt}<div class="q-title"><b>？？？</b><span class="q-st">未開始</span><small>${U.esc(State.name(id))}</small></div></div><div class="sub">${tx(q.teaser || '……')}</div>${Seg108.relHTML(id)}</div>`;
      const li = (s, i) => {
        if (i < n) return `<li class="ok"><i>✓</i>${tx(H ? H.base(id, i, s) : (s.hint || '……'))}</li>`;
        if (i === n) {
          const nd = H ? H.need(s) : '', ready = MateQuest.ready(id), w = Seg108.wait(id);
          const ok = s.task && typeof MQTask !== 'undefined' && MQTask.done(id) && !ready;
          const nx = (s.task && typeof MQTask !== 'undefined' && MQTask.absent && MQTask.absent(s.task) && Seg108.ABSENT[id + '.' + i]) || (H ? H.next(id, i, s) : (s.hint || '……'));
          // v160：事情辦妥了：換成打勾的圖示和綠色，後面接什麼時候再找對方聊
          if (Seg108.settled(id, s)) return `<li class="mq160-ok"><i>✔</i>${tx(nx)}<small class="mq160-go">事情辦妥了・${U.esc(Seg108.goText(id))}</small></li>`;
          return `<li><i>○</i>${tx(nx)}${w ? `<small>${U.esc(w)}</small>` : ''}${nd ? `<small>要準備：${nd}</small>` : ''}${ok ? '<small>事情辦妥了</small>' : ''}${ready && !Seg108.today(id) ? '<small class="mq-go">✦ 今晚可以找對方聊聊</small>' : ''}</li>`;
        }
        return '<li class="dim"><i>・</i>？？？</li>';
      };
      const p1 = q.steps.slice(0, sp).map((s, i) => li(s, i)).join('');
      const p2 = q.steps.slice(sp).map((s, j) => li(s, j + sp)).join('');
      const head = (t, done) => `<li class="mq108-ph${done ? ' ok' : ''}">${t}</li>`;
      const steps = head('第一段', n >= sp) + p1 + (p2 ? head('第二段', fin) + (n < sp ? '<li class="dim"><i>・</i>第一段走完、交情再深一些才會開始</li>' : p2) : '')
        + (fin ? After171.cardHTML(id, tx) : '');   // v171：之前的周目做完過的人，下面接後話（story-10 的 v171after）
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head">${pt}<div class="q-title"><b>${U.esc(q.title)}</b><span class="q-st ${fin ? 'done' : 'active'}">${fin ? After171.label(id) : n < sp ? '第一段' : '第二段'}</span><small>${U.esc(State.name(id))}</small></div></div>
        <ul class="q-steps">${steps}</ul>${Seg108.relHTML(id)}${fin ? `<div class="q-end"><button class="btn sm" data-act="mqStory" data-id="${id}">📖 讀${U.esc(State.name(id))}的身世</button></div>` : ''}</div>`;
    }).join('');
    const nDone = ids.filter((id) => MateQuest.done(id)).length;
    return `<h3>夥伴的專屬支線 <small>${nDone}/${ids.length}・夜裡找夥伴閒聊。交情夠深，對方才會說起自己的事；說完之前，心裡話不會說出口</small></h3>${cards}`;
  },
  install() {
    if (Seg108._on || typeof MateQuest === 'undefined' || typeof UI === 'undefined') return;
    Seg108._on = true;
    // 今晚有沒有特別的事：當天演過了就沒有（蘇嵐三月的去留照舊，那是任務卡上的劇情）
    const mk0 = Layers.below('MateQuest.mark', 'v108phase', MateQuest);
    Layers.add('MateQuest.mark', 'v108phase', function (id) {
      const out = mk0.apply(this, arguments);
      if (out && out !== 'qing' && Seg108.today(id)) return null;
      return out;
    }, MateQuest);
    // 專屬支線的一步、告白、教劍：演了就記下
    for (const k of ['play', 'confess']) {
      if (typeof MateQuest[k] !== 'function') continue;
      Layers.wrap(MateQuest, 'MateQuest', k, 'v108phase/mark', (f0) => function (id) { Seg108.mark(id); return f0.apply(this, arguments); });
    }
    if (typeof MateQuest.teach === 'function') { const t0 = Layers.below('MateQuest.teach', 'v108phase', MateQuest); Layers.add('MateQuest.teach', 'v108phase', function () { Seg108.mark('qing'); return t0.apply(this, arguments); }, MateQuest); }
    // 羈絆事件、心意事件：今天演過這個人的劇情，就留到之後的晚上
    if (UI.checkBond) {
      const cb0 = Layers.below('UI.checkBond', 'v108phase', UI);
      Layers.add('UI.checkBond', 'v108phase', function (id, after) {
        const c = G && G.companions && G.companions[id];
        if (!c || id === 'player') return cb0.apply(this, arguments);
        if (Seg108.today(id)) return after && after();
        const b0 = c.bonds, h0 = typeof Hearts !== 'undefined' && typeof HEART_Q !== 'undefined' && HEART_Q[id] ? JSON.stringify(Hearts.st(id) || {}) : '';
        return cb0.call(this, id, function () {
          try {
            const h1 = typeof Hearts !== 'undefined' && typeof HEART_Q !== 'undefined' && HEART_Q[id] ? JSON.stringify(Hearts.st(id) || {}) : '';
            if (c.bonds !== b0 || h1 !== h0) Seg108.mark(id);
          } catch (e) { Dbg.err(e); }
          return after && after.apply(this, arguments);
        });
      }, UI);
    }
    // 共同支線
    if (typeof Ens !== 'undefined') {
      const r0 = Layers.below('Ens.ready', 'v108phase', Ens);
      Layers.add('Ens.ready', 'v108phase', function (k) { const e = ENSEMBLES[k]; if (e && e.cast.some(id => Seg108.today(id))) return false; return r0.apply(this, arguments); }, Ens);
      const p0 = Layers.below('Ens.play', 'v108phase', Ens);
      Layers.add('Ens.play', 'v108phase', function (k) { const e = ENSEMBLES[k]; if (e) e.cast.forEach(id => Seg108.mark(id)); return p0.apply(this, arguments); }, Ens);
    }
    // 劇情頁
    MateQuest.storyHTML = Seg108.mateHTML;
  },
};
if (typeof window !== 'undefined') window.Seg108 = Seg108;
if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(() => Seg108.install(), 120));

// 青苗專屬支線「問問鎮上最老的人」：槐伯還沒來客棧時，不是槐伯指路，是少掌櫃自己在鎮上問到那位老翁
(function () {
  const st = typeof MATE_QUESTS !== 'undefined' && MATE_QUESTS.miao && MATE_QUESTS.miao.steps[2];
  if (!st || !Array.isArray(st.lines) || !/槐伯/.test(String(st.lines[0] && st.lines[0][1]))) return;   // v161：開頭改成「照槐伯說的……」
  const head = ['narr', '你在鎮上問了一圈，大家都說這棵樹比誰的爺爺都老，想打聽的話，得去問常在鎮口曬太陽的那位九十歲老翁。老翁聽到「桃兒」這兩個字，瞇著眼睛想了很久。'];
  st.alt = [{ when: () => typeof G !== 'undefined' && G && G.companions && !G.companions.laohuai, lines: [head, ...st.lines.slice(1)] }].concat(st.alt || []);
})();

// 艾山好感 90：二周目以後自己回來、這一輪沒有駝隊來借宿時，駝隊不在鎮上（九月以後的版本在 v35order.js，排在前面）
(function () {
  if (typeof Order35 === 'undefined' || !Order35.bond) return;
  Order35.bond('aishan', 2, [{ when: () => typeof R52 !== 'undefined' && R52.joined52 && R52.joined52('aishan'), lines: [
    ['aishan', '今天有個西邊來的商人捎了一封信，是駝隊的領隊寫的。他問我，什麼時候回去。'],
    ['aishan', '我想了一整夜。……還是回信跟他說，不回去了。駝隊少了一個廚子，頂多就是大家瘦一圈。'],
    ['aishan', '在沙漠裡，找到有水的地方就該停下來。我已經找到了。'],
    ['narr', '艾山把回信交給商人，回到廚房生起了火。'],
  ] }]);
})();

;
// ===== [v123trace] 走到某一層就跳的事件（Arrive123）；第一次走到後山礦坑第二層（廢棄礦坑）跳出「有人走過的痕跡」，才解鎖支線「天外隕鐵」 =====
// ============================================================
//  v123（2026-12-16 使用者要求）
//  ・以前一走到後山礦坑，「天外隕鐵」支線就直接解鎖。現在改成：第一次到後山礦坑（同行夥伴的初次對話說完以後），
//    先跳一張事件「有人走過的痕跡」，按「繼續」才跳「支線劇情已解鎖」；任務卡的下一步是「在後山礦坑搜尋線索。」（veil.js）
//    v126（2026-12-17 使用者要求）：改成走到第二層「廢棄礦坑」才跳（第一層後山石場不跳）。礦工工簿也在第二層，
//    「往下走的線索」就在同一層。萬一沒經過第二層就到了更深的地方，到那裡也照樣跳
//    旗標 tieTrace。姜鐵兒已經加入、或這一輪會自己上門（R52）時不跳（她不在礦坑裡），支線照舊走到礦坑就算（story.js 的 s2）
//  ・Arrive123：走進某一層、或在這一層按「探索」時，看有沒有要跳的事件（Arrive123.add 登記）。
//    走進去的時候有同行對話（v52travel、v52return）或遇到埋伏，等對話框、戰鬥、戰利品都結束才跳（跟 Fanfare 一樣隔一下看一次）。
//    等太久（十分鐘）或已經離開那一層，就留到下一次按「探索」再跳（那一下不探索）。祕境深入調查（v123probe）也用這一套
//    無頭模擬不跳視窗，只做 now()（記旗標）
//  （包 Explore.enter（v52return 外面）、Explore.explore（v109path 裡面），順序寫在 js/layers.js）
// ============================================================
const Arrive123 = {
  list: [],
  // fn(r) 回傳 { title, text, btn, log, now(), after(next) } 或 null
  add(fn) { Arrive123.list.push(fn); },
  idle(r) { return !!(r && typeof Explore !== 'undefined' && Explore.run === r && !r.arena && !r.rp66 && !r.over && !r.battle && !r.encounter && r.fi >= 0); },
  due(r) {
    if (typeof G === 'undefined' || !G || !Arrive123.idle(r)) return null;
    for (const fn of Arrive123.list) { try { const e = fn(r); if (e) return e; } catch (err) { console.error(err); } }
    return null;
  },
  ui() { return !Explore.headless && typeof document !== 'undefined' && typeof UI !== 'undefined' && !!UI.modal; },
  // 跳出事件：先記旗標，再用對話框演；演完跑 after（例如解鎖提示），最後 next
  // v169（2026-12-21 作者附「父親的鑄劍爐」的截圖：「類似這種劇情的呈現方式修正」）：以前是一張塞滿整段字的視窗，
  //   改成跟一般祕境事件一樣用對話框一句一句演（ui-06.js 的 Talk159.play）：旁白和每個人說的話分開，說話的人站到畫面上。
  //   e.btn（例如「記下來，回去告訴獵妖人」）變成最後一句底下的選項
  play(r, e, next) {
    const done = () => { if (next) next(); };
    try { e.now(); } catch (err) { console.error(err); }
    Explore.log(`✦ ${e.title}：${e.log || e.text}`, 'event');
    if (!Arrive123.ui()) return done();
    try { Explore.render(); } catch (err) { Dbg.err(err); }
    // 畫面更新時跳出來的「習得新招式」這類卡片先讓它們播完，免得蓋在事件上面
    const t0 = Date.now();
    const open = () => {
      if (typeof Fanfare !== 'undefined' && (Fanfare.cur || Fanfare.q.length) && Date.now() - t0 < 120000) return setTimeout(open, 200);
      if (Explore.run !== r || r.over) return done();   // 等的時候已經回客棧了（旗標已經記了，解鎖提示晚上會跳）
      const fin = () => { try { UI.renderTop(); if (Explore.run === r && !r.over) Explore.render(); } catch (err) { Dbg.err(err); } done(); };
      const after = () => {
        if (e.after) { try { return e.after(fin); } catch (err) { console.error(err); } }
        fin();
      };
      const ev = { title: e.title, text: e.text, choices: e.btn ? [{ text: e.btn, fn: () => '' }] : [] };
      try { Talk159.play(ev, after); } catch (err) { Dbg.err(err, 'Arrive123.play'); after(); }
    };
    open();
  },
  // 走進某一層以後：對話框還開著（同行對話、回歸的夥伴）或正在打埋伏，就等它結束；十分鐘還沒結束就留給下一次按「探索」
  soon(r, fi) {
    const t0 = Date.now();
    const tick = () => {
      if (Explore.run !== r || r.over) return;
      const md = typeof document !== 'undefined' && document.getElementById('modal');
      const busy = !!(r.wait52 || r.battle || r.encounter || (typeof UI !== 'undefined' && UI.dlg) || (md && md.classList.contains('show'))
        || (typeof Fanfare !== 'undefined' && (Fanfare.cur || Fanfare.q.length)));
      if (busy) { if (Date.now() - t0 < 600000) setTimeout(tick, 200); return; }
      if (r.fi !== fi) return;   // 已經不在那一層（對話播完沒有走進去、打完就往下走了）
      const e = Arrive123.due(r);
      if (e) Arrive123.play(r, e);
    };
    if (!Arrive123.ui()) { const e = Arrive123.due(r); if (e) Arrive123.play(r, e); return; }
    tick();
  },
  // 解鎖提示（主線、支線、祕境）：現在就跳，跳完 next
  unlock(next) {
    let un = [];
    try { un = Story.unlockNotes(); } catch (err) { console.error(err); }
    if (un.length && Arrive123.ui()) return UI.unlockPopup(un, next);
    if (next) next();
  },
};
if (typeof window !== 'undefined') window.Arrive123 = Arrive123;

// 第一次走到後山礦坑第二層「廢棄礦坑」（v126 以前是第一層就跳；第二層的礦工工簿就是「往下走的線索」）
Arrive123.add(function (r) {
  if (r.areaId !== 'quarry' || r.fi < 1) return null;
  const fl = G.dungeon.flags || {};
  if (fl.tieTrace || fl.tieHint || G.companions.tie) return null;
  if (typeof R52 !== 'undefined' && R52.on() && R52.blocked('tie')) return null;   // 這一輪姜鐵兒會自己上門，不在礦坑裡
  const s2 = typeof QUEST !== 'undefined' && QUEST.s2;
  if (s2 && s2.started()) return null;   // 已經解鎖（舊存檔、上一輪做完保留下來的）
  return {
    title: '有人走過的痕跡',
    text: '這條礦道好像最近有人走過，沿著痕跡找，應該找得到往下走的線索。',
    now() { G.dungeon.flags.tieTrace = true; },
    after(next) { Arrive123.unlock(next); },
  };
});

// v130（2026-12-17 使用者要求）：姜家祖傳鍛鎚（隕鐵開天錘的條件）原本是礦坑第 4、5 層的隨機事件 p_tiefather，
//   運氣不好搜很多次都碰不到。改成拿到天外隕鐵以後，帶姜鐵兒走進「水晶石窟」（或在那裡按「探索」）就一定跳（樓層照 p_tiefather.floors，現在只有 q4）。
//   條件照 dungeon.js 的 p_tiefather（要姜鐵兒同行、拿到隕鐵），給的東西也照它；跳過就記 ev_p_tiefather，隨機事件不會再出現
// v138（2026-12-18 使用者要求）：p_tiefather 多了條件，要先在客棧打好隕鐵菜刀、而且隔一天（見 dungeon.js）。
//   事件關掉以後先演姜鐵兒接下來想做什麼（Hint100），演完才跳「習得新招式：隕鐵開天錘」。
//   原本事件一關就能打下一場，姜鐵兒在戰鬥裡先用出這一招、通知才跳，她的話也等打完才說
Arrive123.add(function (r) {
  if (r.areaId !== 'quarry' || typeof EX_EVENTS === 'undefined') return null;
  const def = EX_EVENTS.p_tiefather, fl = G.dungeon.flags || {};
  const f = r.area && r.area.floors && r.area.floors[r.fi];
  if (!def || !f || !def.floors.includes(f.id)) return null;
  if (fl.ev_p_tiefather || fl.tieFather || (G.tools || []).includes('forgehammer')) return null;
  if (!Explore.evOK(def, Explore.ctx())) return null;
  return {
    title: '父親的鑄劍爐',
    text: '石窟深處有一座廢棄的鑄劍爐，爐壁上刻著一個「姜」字。姜鐵兒愣住了。',
    now() {
      G.dungeon.flags.ev_p_tiefather = true;
      const x = Explore.ctx(), ev = def.make(x), c = ev && ev.choices && ev.choices[0];
      const res = c && c.fn ? c.fn() : '';
      if (res) { this.log = res; this.text = `${this.text}<br><br>${res}`; }
    },
    after(next) {
      const learn = () => { try { if (typeof Skills !== 'undefined' && Skills.fresh) Skills.fresh('tie'); } catch (e) { console.error(e); } next(); };
      if (typeof Hint100 !== 'undefined' && Hint100.after) return Hint100.after(learn);
      learn();
    },
  };
});

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  // 走進某一層：同行對話（v52travel、v52return）說完、真的進去以後
  const en0 = Layers.below('Explore.enter', 'v123trace', E);
  Layers.add('Explore.enter', 'v123trace', function (fi) {
    const r = E.run;
    const out = en0.apply(this, arguments);
    try { if (r && !r.arena && E.run === r) Arrive123.soon(r, fi); } catch (err) { console.error(err); }
    return out;
  }, E);
  // 按「探索」：還有沒跳的事件（例如走進去那一下遇到埋伏）就先跳，這一下不探索
  const ex0 = Layers.below('Explore.explore', 'v123trace', E);
  Layers.add('Explore.explore', 'v123trace', function () {
    try { const r = E.run, e = Arrive123.due(r); if (e) return Arrive123.play(r, e); } catch (err) { console.error(err); }
    return ex0.apply(this, arguments);
  }, E);
})();

;
// ===== [v123probe] 三周目支線「祕境深入調查」：四月獵妖人夜訪、到王房那一層找到新路、回報後十座祕境深處的頭目一次列出、全部打倒給兩件傳說裝備 =====
// 用途：取代 v73 的十條深層傳聞，三周目隱藏頭目（深層）改由這條支線知道路；Probe123、PROBE123、NPCS.lieyao、G.probe123
// ============================================================
//  v123（2026-12-16 使用者要求）
//  ・三周目以後（Heaven.n() >= 3），四月初一（第 30 天）起，夜裡上門的客人多一位「獵妖人」（NPCS.lieyao，登記在 Saga.more）。
//    談過以後解鎖支線「祕境深入調查」（G.probe123.st = 1）
//  ・到十座祕境任何一座的王房那一層（深層的上一層，DEEP73.idx - 1），走進去或按探索時跳事件「多出來的路」（st = 2，記下是哪一座）
//  ・獵妖人又出現在夜裡的客人裡，談過＝回報（st = 3）：之後 DEEP73.heard 對十座都成立，「打倒王房頭目就開路」照 v73 的規則；
//    任務卡一次列出十行「擊倒某祕境深處的「某頭目」」（步驟的 open，veil.js 直接列出來）
//  ・十隻都打倒過（這一輪打倒的，加上之前幾輪回報以後打倒的 beat）→ 獵妖人第三次來，給兩件傳說裝備（st = 4，支線完成）。
//    傳說裝備＝兵器、防具、飾品裡傳說階級，不是專屬、不是異種掉落或冶煉才有的（PROBE123.pool，十件）。先挑身上沒有的，不夠兩件再從全部隨機補
//  ・帶到下一輪（Cycle.onRecord／onApply，carry.probe123）：回報過的（st >= 3）帶 st 和打倒過的頭目，新的一輪不用再等獵妖人，
//    支線一開始就在十行那一步；做完的（st 4）之後每一輪都算完成。還沒回報的不帶，下一輪四月獵妖人照樣來（他不記得上一輪）
//  ・這條支線自己帶到下一輪，不走 v85 的保留（noKeep），不算進收集冊和萬象之卷（c3、noKeep）；每一步的對話自己演（noHint100）
//  ・存檔：G.probe123 { st, area（在哪一座找到路）, met（這一輪見過獵妖人的那天）, beat: { 頭目: 1 }, got: [道具 id], prev（從上一輪帶來） }
//    舊存檔沒有這個欄位＝還沒開始；第一次要改時才建立
// ============================================================
const PROBE123 = {
  ID: 'c3_probe',
  DAY: 30,   // 四月初一（一個月 10 天）
  AREAS: ['quarry', 'tomb', 'fox', 'mech', 'sword', 'star', 'hulao', 'xia', 'guixu', 'jing'],
  // 可以送的傳說裝備：{ kind: 'weapon'|'armor'|'trinket', id }
  pool() {
    const out = [];
    const T = [['weapon', typeof WEAPONS !== 'undefined' ? WEAPONS : {}], ['armor', typeof ARMORS !== 'undefined' ? ARMORS : {}], ['trinket', typeof TRINKETS !== 'undefined' ? TRINKETS : {}]];
    for (const [kind, tb] of T) for (const id of Object.keys(tb)) {
      const d = tb[id];
      if (d && d.tier === 5 && !d.unique && !d.only && !d.sig && !d.e105 && !d.craft111 && !d.arenaOnly) out.push({ kind, id });
    }
    return out;
  },
};
if (typeof NPCS !== 'undefined') NPCS.lieyao = { name: '獵妖人', look: { skin: '#d8a880', hair: '#2a2420', style: ['hat', 'beard'], acc: '#5a4a30', cloth: '#4a4a3c', clothS: '#33332a', accent: '#a04030', pants: '#2a2620', fig: { outfit: 'wuxia', bangs: 'spiky', eye: 'sharp', eyeCol: '#4a2018', trait: 'saber' } } };

const Probe123 = {
  P() { if (!G.probe123) G.probe123 = { st: 0, beat: {} }; if (!G.probe123.beat) G.probe123.beat = {}; return G.probe123; },
  st() { return (typeof G !== 'undefined' && G && G.probe123 && G.probe123.st) || 0; },
  c3() { return typeof Heaven !== 'undefined' ? Heaven.n() >= 3 : ((typeof G !== 'undefined' && G && G.cycle) || 1) >= 3; },
  // 回報過獵妖人：十座祕境的深層都知道路了（DEEP73.heard）
  known() { return Probe123.c3() && Probe123.st() >= 3; },
  boss(a) { return typeof DEEP_BOSS !== 'undefined' ? DEEP_BOSS[a] : null; },
  beat(a) {
    const id = Probe123.boss(a);
    if (!id || typeof G === 'undefined' || !G) return false;
    const P = G.probe123;
    return !!(((G.dungeon && G.dungeon.bosses) || {})[id] || (P && P.beat && P.beat[id]));
  },
  all() { return PROBE123.AREAS.every((a) => Probe123.beat(a)); },
  aName(a) { return (DUNGEONS[a] && DUNGEONS[a].name) || '祕境'; },
  bName(a) { const id = Probe123.boss(a); return (id && ENEMIES[id] && ENEMIES[id].name) || '？？？'; },
  // 這一層是不是王房（再往下就是深層）：是的話回傳祕境 id
  guard(r) {
    if (!r || !r.area || typeof DEEP73 === 'undefined' || !PROBE123.AREAS.includes(r.areaId)) return null;
    if (typeof Heaven !== 'undefined') Heaven.sync();
    const i = DEEP73.idx(r.areaId);
    return i > 0 && r.fi === i - 1 ? r.areaId : null;
  },

  // ---------- 兩件傳說裝備 ----------
  owned(p) {
    if (p.kind === 'weapon') return typeof Armory !== 'undefined' ? Armory.owned(p.id) : 0;
    if (p.kind === 'armor') return typeof Armor !== 'undefined' ? Armor.owned(p.id) : 0;
    return typeof Gear !== 'undefined' ? Gear.owned(p.id) : 0;
  },
  shuffle(L) { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; },
  pick(n) {
    const all = PROBE123.pool();
    const out = Probe123.shuffle(all.filter((p) => !Probe123.owned(p))).slice(0, n);
    const rest = Probe123.shuffle(all.filter((p) => !out.includes(p)));
    while (out.length < n && rest.length) out.push(rest.shift());
    return out;
  },
  itemName(p) { const T = p.kind === 'weapon' ? WEAPONS : p.kind === 'armor' ? ARMORS : TRINKETS; return T && T[p.id] ? T[p.id].name : p.id; },
  give(p) {
    if (p.kind === 'weapon') Gear.give('weapon', p.id);
    else if (p.kind === 'armor') Armor.give(p.id);
    else Gear.give('trinket', p.id);
  },

  // ---------- 夜裡上門的獵妖人（Saga.more） ----------
  guest() {
    if (typeof G === 'undefined' || !G || !Probe123.c3() || typeof DEEP === 'undefined') return null;
    const st = Probe123.st(), P = G.probe123 || {};
    if (st === 0 && G.day >= PROBE123.DAY) return { id: 'lieyao1', npc: 'lieyao', tag: '✦ 支線', sub: '背著長刀的客人，斗笠上還沾著泥', talk: Probe123.talk1 };
    // v138：每一步都隔一天（找到路的隔天以後才來聽消息；十隻都打倒，第一次發現的隔天以後才來送東西）
    const after = (d) => !Number.isFinite(d) || G.day > d;
    if (st === 2 && !after(P.foundDay)) return null;
    if (st === 3 && Probe123.all() && P.allDay == null) P.allDay = G.day;
    if (st === 3 && Probe123.all() && !after(P.allDay)) return null;
    if (st === 2) return { id: 'lieyao2', npc: 'lieyao', tag: '✦ 支線・祕境深入調查', sub: '他坐在老位子上，像是在等你的消息', talk: Probe123.talk2 };
    if (st === 3 && Probe123.all()) {
      return { id: 'lieyao3', npc: 'lieyao', tag: '✦ 支線・祕境深入調查', sub: P.met != null ? '他又來了，腳邊放著一個用布包著的長包袱' : '背著長刀的客人，腳邊放著一個用布包著的長包袱',
        talk: Probe123.talk3, after: () => { if (typeof Gear !== 'undefined' && Gear.flush) Gear.flush(); } };
    }
    return null;
  },
  // 第一次：四月的深夜
  talk1() {
    const P = Probe123.P(); P.st = 1; P.met = G.day;
    return [
      ['narr', '打烊以後，角落還坐著一個背著長刀的男人。他的斗笠上沾著泥，刀鞘也磨得發白。'],
      ['lieyao', '掌櫃的，打擾了。我是靠獵妖過日子的，附近這幾座祕境，我都下去過。'],
      ['lieyao', '最近那些地方很不對勁。不管是哪一座祕境，最深的那一層都在騷動。'],
      ['lieyao', '那裡的妖物變得很焦躁，有的拚命往上層逃，有的整晚對著地底下吼。'],
      ['player', '底下還有什麼東西嗎？'],
      ['lieyao', '我也是聽人說的。有人說，祕境的更深處還躲著別的魔物，比守在最深那一層的頭目還要強。'],
      ['lieyao', '我一個人沒那個本事下去查。可是我聽說，好幾座祕境的頭目，都是你們這間客棧的人打倒的。'],
      ['lieyao', '能不能請你們找機會，去哪一座祕境最深的那一層看看？不管看到什麼，回來告訴我一聲。'],
      ['lieyao', '我這陣子住在鎮上，晚上都會來這裡吃飯。'],
    ];
  },
  // 第二次：回報（之後十座的路都知道了）
  talk2() {
    const P = Probe123.P(); P.st = 3;
    const A = P.area ? Probe123.aName(P.area) : '祕境';
    return [
      ['player', `我們在${A}最深的那一層，看到一條以前沒有的路。可是往前走沒幾步，就像撞上一堵牆，怎麼也過不去。`],
      ['lieyao', '果然是這樣。我在別座祕境也看過一樣的路，只是一直不敢走近。'],
      ['lieyao', '這幾天我到處打聽，總算問出一點眉目。'],
      ['lieyao', '有個退下來的老獵戶跟我說，山底下有東西在跳，像人的心臟一樣。二十年前仙脈暴走的時候有過一次，這陣子不知道為什麼，又有那種感覺了。'],
      ['lieyao', '更底下那些東西本來很安靜，也沒害過人。怎麼會突然醒過來，他也說不清楚。'],
      ['lieyao', '不過有件事我看得出來，守在祕境裡的那些大妖，變得越來越厲害了。說不定，跟底下那些東西醒過來有關係。'],
      ['lieyao', '那些路不是最近才有的，本來就在那裡，只是一直被壓著。壓住路口的，就是守在最深那一層的頭目。'],
      ['lieyao', '牠們守在那裡，等於是替底下的東西看門。只要打倒那一層的頭目，往下的路就會開。'],
      // v202：找到路的那座祕境，頭目可能早就打倒了
      ...(P.area && Story.boss(DEEP73.GUARD[P.area]) ? [['player', `可是${A}的頭目，我們早就打倒了。那條路還是走不過去。`],
        ['lieyao', '頭目倒下以後，牠留下來的妖氣還會堵在路口，要過好一陣子才散得掉。你們打倒過的那幾座，現在再去一次，應該就走得過去了。']] : []),
      ['lieyao', '底下盤踞的是什麼，我把打聽到的都寫在這張紙上了。'],
      ['narr', '他從懷裡拿出一張摺得皺皺的紙。上面寫著十座祕境的名字，每個名字後面，都跟著一隻妖物的名字。'],
      ['lieyao', '這些東西，比你們打過的頭目都要兇。要不要下去，你們自己衡量。'],
      ['lieyao', '我這些年在祕境底下撿了不少好東西，自己已經用不上了。要是你們真能把紙上的東西都收拾掉，我就把它們送給你們。'],
    ];
  },
  // 第三次：十隻都打倒了，送兩件傳說裝備（met：這一輪見過他；從上一輪帶來進度的沒見過）
  talk3() {
    const P = Probe123.P(), met = P.met != null;
    const got = Probe123.pick(2);
    for (const p of got) Probe123.give(p);
    P.got = got.map((p) => p.id); P.st = 4;
    const what = got.map((p) => `「${Probe123.itemName(p)}」`).join('和');
    const L = met ? [
      ['lieyao', '掌櫃的，我前幾天又下去看了幾座祕境。最深的那一層安靜下來了，妖物也不再往上逃了。'],
      ['lieyao', '紙上寫的那些東西，你們真的全都收拾掉了。'],
      ['lieyao', '說好的東西，我帶來了。'],
    ] : [
      ['narr', '打烊以後，一個背著長刀的男人在角落坐了很久，才走到櫃檯前面。'],
      ['lieyao', '掌櫃的，打擾了。我是靠獵妖過日子的。'],
      ['lieyao', '這陣子我下了好幾座祕境。最深的那一層底下，那些盤踞了不知道多久的大傢伙，全都不見了。'],
      ['lieyao', '我在鎮上問了一圈，大家都說，是雲來客棧的人收拾的。'],
      ['lieyao', '這些年我一直想下去看看，可是一直沒那個本事。你們替我做到了。'],
    ];
    if (got.length) L.push(['narr', `他解開布包，裡面是${what}。`]);
    L.push(['lieyao', '這是我年輕的時候在祕境底下撿到的。我的身手已經配不上它們了，放在你們這裡比較有用。']);
    L.push(['lieyao', '以後要是又聽到什麼怪事，我再來跟你們說。']);
    return L;
  },
};
if (typeof window !== 'undefined') window.Probe123 = Probe123;

// 到王房那一層：找到多出來的路
Arrive123.add(function (r) {
  if (Probe123.st() !== 1 || !Probe123.c3()) return null;
  { const m = (G.probe123 || {}).met; if (Number.isFinite(m) && G.day <= m) return null; }   // v138：聽獵妖人說完的隔天以後才找得到
  const a = Probe123.guard(r);
  if (!a) return null;
  return {
    title: '多出來的路',
    text: '這一層的深處，多了一條以前沒有的路。路的另一頭黑漆漆的，有很重的妖氣從裡面透出來。往前走了幾步，就像撞上一堵看不見的牆，怎麼也走不過去。',
    log: '這一層的深處多了一條以前沒有的路，可是走不過去。',
    btn: '記下來，回去告訴獵妖人',
    now() { const P = Probe123.P(); P.st = 2; P.area = a; P.foundDay = G.day; },
  };
});

(function () {
  if (typeof QUESTS === 'undefined') return;
  const st = () => Probe123.st();
  // 十行頭目：回報以後一次列出來（open），打倒過就打勾
  const lines = PROBE123.AREAS.map((a) => ({
    text: () => `擊倒${Probe123.aName(a)}深處的「${Probe123.bName(a)}」`,
    done: () => st() >= 4 || Probe123.beat(a),
    open: () => st() >= 3,
    show: () => st() >= 3,
  }));
  const q = {
    id: PROBE123.ID, kind: 'side', name: '祕境深入調查', cast: [], c3: true, noKeep: true, noHint100: true, reward: '兩件傳說裝備', teaser: '',
    desc: '一個靠獵妖過日子的人深夜來到客棧，說各座祕境最深的地方都在騷動，更深處好像還盤踞著更強的魔物。',
    started: () => Probe123.c3() && st() >= 1,
    result: () => (st() >= 4 ? '完成' : null),
    steps: [
      { text: '獵妖人說，各座祕境最深的地方都在騷動', done: () => st() >= 1 },
      { text: '在祕境最深的那一層，發現一條以前沒有的路', done: () => st() >= 2 },
      { text: '把那條路的事告訴獵妖人', done: () => st() >= 3 },
      ...lines,
      { text: '把消息告訴獵妖人', done: () => st() >= 4, show: () => st() >= 4 || (st() >= 3 && Probe123.all()) },
    ],
  };
  QUESTS.push(q);
  if (typeof QUEST !== 'undefined') QUEST[q.id] = q;
  // 下一步的提示（只寫已經知道的事和方向）；十行頭目直接列出來，不用提示
  if (typeof SIDE_VEIL !== 'undefined') SIDE_VEIL[q.id] = ['', '各座祕境最深的那一層都在騷動。找一座去看看吧。', '把那條路的事告訴獵妖人吧。他晚上都會來客棧吃飯。', ...lines.map(() => ''), '紙上寫的妖物都收拾掉了。去告訴獵妖人吧。'];
  if (typeof Saga !== 'undefined' && Saga.more) Saga.more.push(() => Probe123.guest());

  // ---------- 帶到下一輪 ----------
  if (typeof Cycle !== 'undefined' && Cycle.onRecord) {
    Cycle.onRecord(function (r) {
      if (!r || !r.carry || typeof G === 'undefined' || !G || !G.probe123 || !(G.probe123.st >= 3)) return;
      const P = G.probe123, beat = Object.assign({}, P.beat || {});
      for (const a of PROBE123.AREAS) { const id = Probe123.boss(a); if (id && ((G.dungeon && G.dungeon.bosses) || {})[id]) beat[id] = 1; }
      r.carry.probe123 = { st: P.st >= 4 ? 4 : 3, beat, got: (P.got || []).slice() };
    }, 'v123probe');
    Cycle.onApply(function (g, rec) {
      const c = rec && rec.carry && rec.carry.probe123;
      if (!g || !c) return;
      const s4 = c.st >= 4, beat = Object.assign({}, c.beat || {});
      g.probe123 = { st: s4 ? 4 : 3, beat, got: (c.got || []).slice(), prev: 1 };
      // 帶過來的進度不要再跳「劇情已解鎖」「步驟完成」（這時候的 G 還是上一輪的，照紀錄自己算）
      const S = g.story || (g.story = { seen: {}, done: {}, newTab: {}, news: 0 });
      S.done = S.done || {}; S.qOpen = S.qOpen || {};
      S.qOpen[PROBE123.ID] = 0;
      const D = (i) => { S.done[PROBE123.ID + ':' + i] = true; };
      [0, 1, 2].forEach(D);
      PROBE123.AREAS.forEach((a, k) => { if (s4 || beat[Probe123.boss(a)]) D(3 + k); });
      if (s4) D(3 + PROBE123.AREAS.length);
    }, 'v123probe');
  }
})();

// ===== [v127note] 新功能開放時跳「解鎖！」提示（製藥、冒險隊、夜探兩人、縮地符、二樓、表演、聚魄寶珠、煉體、迴光果、雲來仙樓、採集地；v136 加上打倒頭目拿到的法寶） =====
// 用途：除了冶煉（inn-06 的 Forge.newNote）以外，其他一開始鎖著的功能開放時，也在「解鎖！」視窗多一行（`NOTE127` 表、`Note127.notes`，接在 story.js 的 Story.unlockNotes）；每一輪各跳一次，記在 `G.note127`
// ============================================================
//  v127（2026-12-17 使用者要求「除了冶煉以外，開啟新功能都要跳出訊息通知」）
//  ・NOTE127 每一列：k 記號、text 視窗裡那一行、tip 視窗下面的說明（可以沒有）、on() 現在開了沒、tab 要在哪個分頁亮「新」字、kind（預設 'func'，採集地用 'map'）
//  ・Story.unlockNotes 每次被叫（早上的劇情後、夜晚畫面、祕境裡的 Arrive123）就看一遍，on() 成立又還沒跳過的列出來
//  ・存檔：G.note127 = { k: 那一天 }。舊存檔第一次讀到（沒有這個欄位）時，已經開了的都當成跳過，不會一口氣跳一大串；
//    新的一輪（Cycle.onApply）清空，夥伴重新加入、客棧重新升級時再跳一次
//  ・一周目鐵山、青苗、白墨加入的對話已經說了分頁解鎖，這裡照樣跳（二周目起回歸的對話沒有說）
// ============================================================
const NOTE127 = [
  { k: 'tab:explore', text: '「外出」已解鎖！', tip: '可以在準備階段的「外出」分頁派夥伴去採集。', on: () => Story.unlocked('explore') },
  { k: 'tab:farm', text: '「田園」已解鎖！', tip: '可以在準備階段的「田園」分頁種作物。', on: () => Story.unlocked('farm') },
  { k: 'tab:research', text: '「製作」已解鎖！', tip: '準備階段多了「製作」分頁。', tab: 'research', on: () => Story.unlocked('research') },
  { k: 'brew', text: '「製藥」已解鎖！', tip: '可以在「製作」分頁配藥，田園也種得出藥材了。', tab: 'research', on: () => typeof Make111 !== 'undefined' && Make111.open('brew') },
  { k: 'delve', text: '「冒險隊」已解鎖！', tip: '可以在「外出」分頁派夥伴去以前到過的祕境。', tab: 'explore', on: () => typeof Delve !== 'undefined' && Delve.open() },
  { k: 'delve2', text: '冒險隊可以多派一隊了！', tab: 'explore', on: () => typeof Delve !== 'undefined' && Delve.open() && Delve.maxTeams() >= 2 },
  { k: 'mates2', text: '夜間探索可以帶兩位夥伴了！', on: () => Story.unlocked('explore') && Explore.maxMates() >= 2 },
  { k: 'warp', text: '「縮地符」可以用了！', tip: '出門時可以直接走到去過的樓層。', on: () => typeof Warp !== 'undefined' && Object.keys(DUNGEONS).some(a => Warp.floors(a).length > 0) },
  { k: 'f2', text: '「二樓雅座」蓋好了！', tip: '店面畫面可以切換到二樓。', on: () => !!(State.has2F && State.has2F()) },
  { k: 'stage', text: '「表演」職位開放了！', tip: '會表演的夥伴可以排去表演。', on: () => typeof Stage !== 'undefined' && Stage.on() && State.joined().some(id => Stage.can(id)) },
  { k: 'orb', text: '「聚魄寶珠」可以買了！', tip: '在「魄」的商店，可以把打倒過的頭目喚回來再打一次。', on: () => typeof Orb39 !== 'undefined' && Orb39.beaten().length > 0 },
  { k: 'body', text: '「突破上限」已解鎖！', tip: '在「魄」的商店。', on: () => typeof PoShop !== 'undefined' && PoShop.breakIds().length > 0 },   // v156：少掌櫃有三招練到 Lv5 也算
  { k: 'huiguang', text: '新作物「迴光果」可以種了！', on: () => typeof Cycle !== 'undefined' && Cycle.ng() && Story.unlocked('farm') },
  { k: 'skyinn', text: '客棧可以擴建成「雲來仙樓」了！', on: () => typeof Cycle !== 'undefined' && Cycle.n && Cycle.n() >= 2 && (G.innLevel || 1) >= 5 },
];
// 照月份開放的採集地（雲霧嶺、赤焰谷、雪頂峰；聽傳聞才開的那幾個走 Secrets.newlyOpen）
if (typeof LOCATIONS !== 'undefined') for (const l of LOCATIONS) {
  if (!l || !(l.month > 1) || (typeof SECRETS !== 'undefined' && SECRETS.loc && SECRETS.loc[l.id])) continue;
  NOTE127.push({ k: 'loc:' + l.id, kind: 'map', text: `新的採集地「${l.name}」開放了！`, on: () => Story.unlocked('explore') && State.month() >= l.month });
}
const Note127 = {
  warn(e) { if (typeof console !== 'undefined') console.warn('v127note', e); },
  ok(n) { try { return !!n.on(); } catch (e) { return false; } },
  st() {
    if (!G.note127 || typeof G.note127 !== 'object') {
      G.note127 = {};
      for (const n of NOTE127) if (Note127.ok(n)) G.note127[n.k] = G.day || 0;   // 舊存檔：已經開了的當成跳過
    }
    return G.note127;
  },
  notes() {
    if (typeof G === 'undefined' || !G) return [];
    const S = Note127.st(), out = [];
    for (const n of NOTE127) {
      if (S[n.k] != null || !Note127.ok(n)) continue;
      S[n.k] = G.day || 0;
      if (n.tab) { try { Story.st().newTab[n.tab] = true; } catch (e) { Dbg.err(e); } }
      out.push({ kind: n.kind || 'func', text: n.text, tip: n.tip || '' });
    }
    // v136：打倒頭目拿到的法寶只列在戰利品頁，看完以後再跳一次「解鎖！」說它的效果（G.fabaoNote136 = { 法寶: 0 還沒跳／那一天 }）
    const F = G.fabaoNote136;
    if (F && typeof FABAO !== 'undefined') for (const k in F) {
      if (F[k] || !FABAO[k]) continue;
      F[k] = (G.day || 0) + 1;
      out.push({ kind: 'fabao', text: `得到法寶「${FABAO[k].name}」！`, tip: `${FABAO[k].effect}。法寶會帶到下一輪，在「客棧」頁看得到。` });
    }
    return out;
  },
  // v136：頭目第一次倒下、拿到法寶時（battle-02.js 的 v25balance#2 呼叫）：記下來，畫面空下來（對話、戰利品頁都關了）就跳
  fabao(k) {
    if (typeof G === 'undefined' || !G || !k) return;
    G.fabaoNote136 = G.fabaoNote136 || {};
    if (G.fabaoNote136[k] == null) G.fabaoNote136[k] = 0;
    Note127.soon();
  },
  soon() {
    if ((typeof Explore !== 'undefined' && Explore.headless) || typeof document === 'undefined' || typeof UI === 'undefined' || !UI.checkUnlocks) return;
    if (Note127.timer) return;
    const t0 = Date.now();
    const tick = () => {
      Note127.timer = 0;
      if (typeof G === 'undefined' || !G || !G.fabaoNote136 || !Object.values(G.fabaoNote136).some(v => !v)) return;
      const r = typeof Explore !== 'undefined' ? Explore.run : null;
      const calm = typeof Path109 !== 'undefined' && Path109.calm ? Path109.calm() : !UI.dlg;
      if (!calm || (r && !r.over && (r.battle || r.encounter || r.pendingFight || r.wait52))) { if (Date.now() - t0 < 600000) Note127.timer = setTimeout(tick, 250); return; }
      UI.checkUnlocks(() => { try { UI.renderTop(); if (Explore.run && !Explore.run.over) Explore.render(); } catch (e) { Dbg.err(e); } });
    };
    Note127.timer = setTimeout(tick, 250);
  },
};
if (typeof window !== 'undefined') window.Note127 = Note127;
if (typeof Cycle !== 'undefined' && Cycle.onApply) Cycle.onApply(function (g) { if (g) g.note127 = {}; }, 'v127note');

// ===== [v133talk] 料理踢館結束後，掌勺的人依組合說話（跟比武的 ArenaTalk 同一套做法） =====
// 用途：2026-12-17 使用者要求「每個踢館結束失敗或勝利的對話，跟比武踢館一樣每個人有不同風格，不同組合搭配有不同的對話」。
//  ・掌勺的夥伴每人說一句（COOK_SOLO133，win／lose 可以是陣列，隨機挑一句）；掌勺的夥伴裡有寫好的兩人組合（COOK_PAIR133）
//    就先說那一段，有兩組以上時隨機挑一組；少掌櫃有掌勺的話最後說一句（COOK_ME133，只差一點輸掉的時候用 close）
//  ・台詞裡的 {C} 是這位夥伴對少掌櫃的稱呼（照 Path109.call：知己、戀人改叫名字），{D} 是他這場掌勺的菜，
//    {D:id} 是 id 那位掌勺的菜。之後還會經過 Gender.tx，主角是女的時候夥伴說的「你」會變成「妳」，
//    所以夥伴對男性夥伴、或蘇嵐／白墨／沈硯／玄塵說話時不用「你」，改叫名字（非用不可就寫 {你}）
//  ・duel.js 的 Duel.finish 呼叫 CookTalk133.lines（接在挑戰者那句和結果之後）；特別的挑戰者（晏七味、天璇、雲中食仙）有自己的結尾，不用這裡
const COOK_SOLO133 = {
  lian: {
    win: ['{C}，評審把阿蓮的{D}吃得一點都不剩……阿蓮的手到現在才開始抖。', '爺爺以前說，菜端出去有人說好吃，才算真的做成了。今天評審說阿蓮的{D}好吃，阿蓮好開心。'],
    lose: ['{D}的火候，阿蓮自己試味道的時候就覺得差了一點……明天一早，阿蓮再做一次。', '對不起，{C}。阿蓮會把今天的{D}一步一步再想一遍，看是哪裡出了錯。'],
  },
  qing: {
    win: '我切菜用的可是劍法！……好啦，只是切得比較快而已。贏了就好，今晚可以多放點辣嗎？',
    lose: '鍋還沒燒熱，我就把菜倒進去了……師父說練劍不能急，原來做菜也一樣。',
  },
  mo: {
    win: '在下照著食譜一字一句地做，分量也拿算盤算過了。原來做菜跟寫文章一樣，規矩守好了，就不會出錯。',
    lose: '食譜上寫「鹽少許」，在下想了半天，還是不知道「少許」是多少……看來今天是放多了。',
  },
  miao: {
    win: '吶吶，評審說{D}裡的菜好新鮮！那是青苗早上才從後院摘的，摘之前還跟它們說了好久的話呢。',
    lose: '嗚……青苗只會讓菜長大，不會讓菜變好吃。吶，{C}，明天可以教青苗炒菜嗎？',
  },
  shan: {
    win: '俺這雙手扛了半輩子的鏢箱，沒想到也端得上評審席。{C}，俺可是一步一步照著食譜做的，一步都沒敢省。',
    lose: '走鏢的時候，路上耽擱半天不要緊，貨送到就好。可是做菜耽擱半刻，火候就過了……俺還得再練。',
  },
  jiu: {
    win: '呵呵，姊姊做菜的時候，往鍋裡多吹了一口氣。……騙你的啦，是姊姊本來就做得好。',
    lose: '哎呀，姊姊嘴巴吃過的好東西不少，手倒是沒怎麼練過。{C}，別這樣看著姊姊嘛。',
  },
  tie: {
    win: '贏了！打鐵要看火色，做菜也要看火色，我一看就知道什麼時候該起鍋！',
    lose: '火太旺了……打鐵的時候火越旺越好，我一時改不過來，{D}就焦了一點。',
  },
  xuan: {
    win: '贏了贏了！做菜的時候我偷吃了兩口{D}，那時候我就知道它一定會贏！',
    lose: '……我在灶房偷吃了好幾口，端上去的時候好像少了一點。這件事千萬別讓師父知道。',
  },
  jinling: {
    win: ['哼，這種對手，我閉著眼睛也能贏。……我才沒有偷偷高興，是灶房太熱，臉才會紅。', '評審說我的{D}有味道。……不是只有技巧，是有味道。我、我只是想再聽一次而已。'],
    lose: ['不可能……我的刀工、火候明明都沒問題。……難道又是那句話，只有技巧，沒有味道？', '輸了就是輸了，我不找藉口。今晚灶房借我，我要把{D}做到自己滿意為止。'],
  },
  shenyan: {
    win: '案子要照證據辦，菜要照食譜做。今天這兩件事，我都照規矩做到了。',
    lose: '食譜上的步驟我一個都沒漏。可是評審要的好像不只是照規矩……這件事，我得再查一查。',
  },
  ruyan: {
    win: '各位看官……啊，說書說習慣了。今天這一回的結局是雲來客棧贏了，說書的人最喜歡這種結局。',
    lose: '今天這一回，我先不說給客人聽。等我們贏回來的那一天，再把前後兩回一起說，那才好聽。',
  },
  aishan: {
    win: ['在駝道上，烤好的羊肉要先分給走了最遠的路的人。評審也算是遠道來的吧？他們吃得開心，我也開心。', '我在{D}裡放了一點沙海的香料。評審吃第一口的時候愣了一下，我就知道成了。'],
    lose: ['沙海的口味，這裡的人還吃不慣。沒關係，駝隊走到哪裡，就學哪裡的做法。', '香料放多了。我娘以前說，香料是陪菜的，不可以搶菜。我今天忘了。'],
  },
  yan: {
    win: '做菜跟練劍差不多，心靜下來，手就穩了。……評完了吧？我的茶還在爐子上。',
    lose: '我出劍從來不猶豫，下鹽倒是猶豫了半天。……這種事，練劍的人也會碰上的。',
  },
  xiefu: {
    win: ['料理對決：勝利。評審反應：正面。結論：主人留下的食譜依然有效。', '{D}：完成。評審：吃完了。結論：今晚的機油可以多加一匙。'],
    lose: ['料理對決：落敗。原因：評審的口味跟謝夫的資料不符。處理：更新資料。', '謝夫的鹹度計量正常。評審的舌頭……不，謝夫不該這樣說。結論：是謝夫輸了。'],
  },
  lubu: {
    win: '哈哈哈！有吾呂奉先在，怎麼可能會輸！而且吾端菜上去的時候，一滴湯都沒有灑出來！',
    lose: '吾的菜刀太輕了，揮起來不順手。……要是換成吾的方天畫戟，菜一定切得更快。',
  },
  yaoguang: {
    win: '原來贏了是這種感覺，胸口暖暖的，跟第一次吃到糖葫蘆的時候很像。',
    lose: '我照書上寫的做，一步都沒錯。可是評審說少了點什麼……少的那一樣，書上沒有寫。',
  },
  baizhi: {
    win: '贏了就好。我在{D}裡放的藥材，分量都算過了，吃了只會補身子，不會出事。',
    lose: '我照藥方的分量放，一錢都不差。可是好吃跟對身子好，原來是兩回事。',
  },
  moyu: {
    win: '……肉要順著紋路切。在山裡處理獵物，也是這樣。',
    lose: '……火候我看不準。在山裡烤肉，只要不生就能吃。',
  },
  aniu: {
    win: '嘿嘿，贏了！俺剛才顧火的時候，偷偷多添了兩把柴。{C}，今晚俺可以多吃一碗飯嗎？',
    lose: '俺力氣太大，麵揉得太用力了……麵都被俺揉死了。俺明天扛完米，再回來練。',
  },
  sunpo: {
    win: ['老婆子煮了一輩子的茶，可是自己做的菜端上評審席，還是會緊張。乖孫們，今天辛苦了，先坐下來喝口茶。', '老婆子以前在茶館，也常炒兩樣小菜給客人配茶。這道{D}好些年沒做了，手還記得。'],
    lose: ['輸一場有什麼要緊。老婆子年輕的時候，茶館對面開了家新店，客人跑了一大半，後來不也都回來了。', '老婆子的口味老了，現在的人不愛吃這麼淡的。沒關係，下回老婆子多放一撮鹽。'],
  },
  haire: {
    win: '我在燈塔上一個人吃了三百年的飯。現在做菜有人搶著吃，我還不太習慣。',
    lose: '燈塔上只有魚和海鹽，我會做的菜不多。……以前有個船家教過我一道湯，下次我做那個試試。',
  },
  mohui: {
    win: '菜做出來就沒辦法倒回去重做，所以我每一道都做得很小心。今天這一道，我很滿意。',
    lose: '{D}燒焦了一點。以前我會把時光倒回去重做，現在我只想記住，它焦了是什麼味道。',
  },
  tiangu: {
    win: ['嘻嘻，贏啦！評審吃到我的{D}，嘴角一直往上翹，我在灶房門口都看到了！', '嘻嘻，我就說嘛，菜裡要有一點甜，評審吃了心情才會好！'],
    lose: ['氣死我了！明明我的{D}做得剛剛好……好吧，可能糖多了那麼一點點。', '哼，那個評審的舌頭一定是苦的，嚐不出甜。……好啦，是我做得不夠好。'],
  },
  hailao: {
    win: '哈哈哈！評審說老子的{D}鮮！那當然，老子在東海挑了三十年的魚，新不新鮮，看一眼就知道！',
    lose: '旱鴨子的灶真難用！在船上，浪一晃，鍋裡的菜自己就翻過來了，這裡還得自己動手……下次老子就會了！',
  },
  zhongwan: {
    // v198：專屬支線最後一步知道天闕沒有人了，就不說要帶回去
    get win() { return MateQuest.n('zhongwan') >= 3 ? '評審說好吃……那這道{D}我要記下來，寫在牆上那排正字旁邊。' : '評審說好吃……那這道{D}，我可以記下來，帶回天闕給仙人們嚐嚐嗎？'; },
    lose: '我怕鍋鏟敲得太響，動作放得好輕好慢……結果火候就過了。',
  },
  guqu: {
    win: '切菜的聲音跟彈琵琶有點像，快慢對了，菜就好吃。今天的拍子對了。',
    lose: '我一邊做菜一邊想曲子，想著想著，鍋裡就冒煙了。……下次做菜的時候，我只想菜。',
  },
  hongxiao: {
    win: '看到沒有？我顛鍋那幾下，跟跳胡旋舞一樣，菜在空中轉了一圈才落回鍋裡！',
    lose: '哼，這灶房太小，轉不開身！……好啦，是我轉得太快，把醬汁甩到牆上去了。',
  },
  xiaoqi: {
    win: '各位看官，剛才那一手飛刀切菜，還可以吧？贏了贏了，今晚的麵我請……啊不對，是{C}請。',
    lose: '菜我是做好了，只是端上去的時候順手頂在頭上，評審好像不太喜歡。……好吧，是真的不好吃。',
  },
  qiushui: {
    win: '……魚是我早上撒網撈的。今天的水清，魚也好。',
    lose: '……今天悶，要下雨了。這種天氣，菜容易出水。',
  },
  laohuai: {
    win: '果子要等熟了才摘，菜要等火到了才起鍋。老頭子別的不會，就是等得住。',
    lose: '急不得，急不得。果樹嫁接下去，也要等三年才結果。做菜慢慢學就是了。',
  },
  huiming: {
    win: ['阿彌陀佛。評審吃得歡喜，貧僧也歡喜。評審問貧僧放了什麼，貧僧說不上來，只好說是用心。', '阿彌陀佛。貧僧今天只想著吃的人，沒想著輸贏。原來這樣做出來的菜，比較好吃。'],
    lose: ['阿彌陀佛。貧僧做菜的時候想著輸贏，菜裡就有了輸贏的味道。', '阿彌陀佛。輸贏是一時的事。……可是貧僧的心今天浮了一點，自己知道。'],
  },
  xueshou: {
    win: ['本座說過，今天要讓評審吃完說不出話。……評審現在說不出話，是因為嘴裡還塞著菜。', '本座的{D}，吃過的人一個都走不了。……他們在排隊要第二碗。'],
    lose: ['本座記住那個評審了。下次本座要讓評審跪著求本座再做一次。……跪著求，是說評審會吃得很喜歡，不是本座要逼人。', '本座今晚不睡了，把這道菜做一百遍。……一百遍是真的一百遍，不是什麼暗號。'],
  },
  shiguang: {
    win: '我什麼都會一點，做菜也只會一點。今天贏了，是因為大家都比我會。',
    lose: '我什麼都會一點，所以什麼都差一點。下次我只做一道菜，把它做好。',
  },
};

// 兩人組合：[先說的人, 台詞], [後說的人, 台詞]
const COOK_PAIR133 = {
  // ---- 剛開張就在的幾個人 ----
  'lian+qing': {
    win: [['qing', '阿蓮，我照妳說的，切菜的時候手腕放鬆，結果真的切得又快又整齊！'],
      ['lian', '蘇嵐本來就切得快，阿蓮只是叫菜不要飛出砧板而已。']],
    lose: [['qing', '對不起，阿蓮……我的辣椒放太多，評審的舌頭被辣麻了，後面吃什麼都沒味道。'],
      ['lian', '不是蘇嵐一個人的錯。三道菜要一起端上去，阿蓮應該先想好口味怎麼搭的。']],
  },
  'lian+mo': {
    win: [['mo', '阿蓮姑娘備料的時候，每樣食材都秤過，在下記帳一個字都不用改。'],
      ['lian', '白墨寫的菜單字好漂亮……阿蓮今天就是看著那張菜單做菜的。']],
    lose: [['mo', '在下把這次買食材的帳又算了一遍，錢沒有花錯……那就是在下的菜做錯了。'],
      ['lian', '白墨別把帳本抱那麼緊。明天一早我們去菜市，阿蓮教{你}挑菜。']],
  },
  'qing+mo': {
    win: [['qing', '白墨，{你}剛才在灶房裡一直唸唸有詞，到底在唸什麼啊？'],
      ['mo', '在下在默背食譜。蘇嵐在旁邊切菜切得太快，在下差點背錯兩行。']],
    lose: [['mo', '在下照著書上寫的時辰起鍋，一刻都不差，怎麼會輸呢？'],
      ['qing', '書上的火又不是我們灶裡的火！下次我幫{你}看火，{你}幫我看鹽。']],
  },
  'lian+miao': {
    win: [['miao', '吶吶，阿蓮姊姊，評審吃了青苗種的菜，笑得好開心！'],
      ['lian', '是青苗的菜長得好。阿蓮切菜的時候，還聞得到一點泥土的香味。']],
    lose: [['miao', '嗚……是不是青苗摘得太早了，菜還沒長好？'],
      ['lian', '菜長得很好，是阿蓮沒有把它做好。明天青苗帶阿蓮去後院看看，哪幾棵長得最好，阿蓮就做哪幾棵。']],
  },
  'qing+miao': {
    win: [['qing', '青苗，妳種的辣椒好辣！我放了三根，評審一邊擦汗一邊說好吃！'],
      ['miao', '吶，那棵辣椒是青苗特別幫{蘇嵐姊姊|蘇嵐哥哥}種的，每天都跟它說要長得辣一點！']],
    lose: [['miao', '吶，{蘇嵐姊姊|蘇嵐哥哥}，評審是不是被辣到了？一直在喝水……'],
      ['qing', '……好像是。下次我只放兩根。不對，一根半就好。']],
  },
  // ---- 灶房裡的老搭檔 ----
  'lian+jinling': {
    win: [['jinling', '阿蓮，妳那道{D:lian}……刀工還行吧。只比我差一點點而已。'],
      ['lian', '金鈴的{D:jinling}也好好吃。阿蓮在旁邊偷看了好幾眼，學到一招。']],
    lose: [['jinling', '我的火候沒問題，阿蓮的刀工也沒問題，那到底是輸在哪裡？'],
      ['lian', '……也許是我們兩個都太想贏了。明天早上，我們做一桌只給自己吃的菜，好不好？']],
  },
  'lian+tiangu': {
    win: [['tiangu', '嘻嘻，阿蓮的菜加上我的菜，評審一口接一口，筷子都停不下來！'],
      ['lian', '甜姑在灶房裡一直哼歌，阿蓮聽著聽著，手也跟著快起來了。']],
    lose: [['tiangu', '哼！這個評審一定不愛吃甜的。阿蓮，妳別難過，我們回去熬糖水！'],
      ['lian', '阿蓮沒有難過……只是在想，下次要不要在菜裡也加一點甜姑的糖。']],
  },
  'lian+xiefu': {
    win: [['xiefu', '阿蓮的刀工，誤差不到一分。謝夫的火候，誤差也不到一分。結論：今天兩邊都沒有出錯。'],
      ['lian', '謝夫切的菜，整齊得跟尺量過一樣……阿蓮以後也想切得那麼整齊。']],
    lose: [['xiefu', '落敗原因分析中。阿蓮，謝夫的資料裡沒有「差一口氣」這個分量，請問要放多少？'],
      ['lian', '那個……阿蓮也說不上來，大概要邊做邊嚐吧。今晚我們一起嚐。']],
  },
  'lian+baizhi': {
    win: [['baizhi', '阿蓮，妳今天在灶房站了三個時辰都沒坐下。贏了就好，回去把腿抬高躺一會兒。'],
      ['lian', '嗯……白芷姊，阿蓮先把碗洗完再躺，好不好？']],
    lose: [['lian', '都是阿蓮的錯……'],
      ['baizhi', '不准這樣說。輸了就是輸了，跟誰的錯沒關係。妳先坐下喝碗熱湯，臉色太白了。']],
  },
  'lian+aishan': {
    win: [['aishan', '阿蓮切的肉片，薄得透光！在駝隊裡，這種刀工可以換一頭駱駝。'],
      ['lian', '一頭駱駝……阿蓮要駱駝做什麼呀？……不過，謝謝艾山。']],
    lose: [['lian', '艾山的香料好香，阿蓮的菜好淡，兩道菜好像在吵架。'],
      ['aishan', '那下次我少放一點，阿蓮多放一點，就剛好在中間了。']],
  },
  'jinling+tiangu': {
    win: [['tiangu', '嘻嘻，金鈴，評審吃我那道的時候，笑得比吃妳那道的時候還開心喔！'],
      ['jinling', '哼，那是因為甜的東西本來就討小孩子喜歡。……我是說評審，不是說妳。']],
    lose: [['jinling', '妳的糖放太多了。'],
      ['tiangu', '妳的鹽才放太多了！……好啦，我們兩個都放太多了，回去一起重做！']],
  },
  'jinling+xueshou': {
    win: [['xueshou', '金家丫頭，妳的刀很快。本座在妳這個年紀，沒有這麼快。'],
      ['jinling', '血手前輩這樣誇人，聽起來還是像在威脅……不過，謝謝。']],
    lose: [['jinling', '輸了……血手前輩，別一直盯著我的刀看。'],
      ['xueshou', '本座在看妳的刀今天為什麼慢了。明天天亮，本座在灶房等妳，把今天的菜重做一遍。重做是真的重做。']],
  },
  'jinling+aishan': {
    win: [['aishan', '金鈴的刀法，拿來片羊肉一定很漂亮。改天我們一起烤一整隻羊吧？'],
      ['jinling', '烤羊誰不會……好啦，艾山教我調香料，我教艾山下刀。']],
    lose: [['jinling', '沙海的香料加上金鼎樓的手法，照理說不會輸的。'],
      ['aishan', '是我們的味道太多了，在嘴裡打架。下次只讓一種味道說話，其他的在旁邊幫忙。']],
  },
  'xueshou+huiming': {
    win: [['huiming', '阿彌陀佛。血手施主今天做的菜，貧僧聞得出來，裡面放了很多心意。'],
      ['xueshou', '……和尚，別在大家面前說這種話。本座的名聲要緊。']],
    lose: [['xueshou', '本座的菜輸了，和尚的菜也輸了。今晚本座做一桌，和尚陪本座吃。……素的也行。'],
      ['huiming', '阿彌陀佛。施主肯做素的，貧僧就陪施主吃到天亮。']],
  },
  'huiming+baizhi': {
    win: [['baizhi', '禪師的菜清淡、少油，我挑不出毛病。評審吃完還能自己走回去，這就是好菜。'],
      ['huiming', '阿彌陀佛。白芷施主誇人的話，貧僧聽了好幾回，今天總算聽懂了。']],
    lose: [['huiming', '阿彌陀佛。貧僧的菜太淡，評審吃不出味道。'],
      ['baizhi', '淡一點對身子好，是評審的舌頭被重口味養壞了。……不過下次可以多放一撮鹽，一撮就好。']],
  },
  'xuan+huiming': {
    win: [['xuan', '大師做菜的時候一直在念經，我也跟著念了兩句，菜就變好吃了！'],
      ['huiming', '阿彌陀佛。小道長念的好像是驅邪的咒……菜好吃，大概是另一回事。']],
    lose: [['huiming', '阿彌陀佛，貧僧今天心浮了。'],
      ['xuan', '才不是！是我念錯咒了……下次我念師父教的那一段，一定有用！']],
  },
  'tie+xiefu': {
    win: [['tie', '謝夫，那把鍋鏟是我修的吧？用起來順不順手？'],
      ['xiefu', '鍋鏟狀態：良好。姜鐵兒的手藝：良好。結論：下次也請修謝夫的手肘。']],
    lose: [['xiefu', '謝夫的手肘卡住了一下，翻鍋慢了半拍。'],
      ['tie', '我就知道！今晚我幫謝夫上油，再把關節敲鬆一點！']],
  },
  'xiefu+mohui': {
    win: [['mohui', '謝夫做菜的時候，每一刀都一模一樣。我以前照過很多廚子，沒有一個做得到。'],
      ['xiefu', '感謝。謝夫的刀，三百年來沒有換過角度。']],
    lose: [['xiefu', '落敗。謝夫的資料需要更新。'],
      ['mohui', '輸掉的那道菜，我記住它的樣子了。不用倒回去，下次照著改就好。']],
  },
  // ---- 老人家和孩子們 ----
  'sunpo+tiangu': {
    win: [['sunpo', '甜丫頭，妳這糖的火候，跟老婆子年輕時候吃過的一模一樣。'],
      ['tiangu', '真的嗎？孫婆婆，那您以後天天來吃，我算您半價！']],
    lose: [['tiangu', '孫婆婆，我是不是糖放太多了？'],
      ['sunpo', '糖不多，是心太急。老婆子看妳熬糖的時候，一直往大堂那邊看。來，先喝口茶，慢慢就好了。']],
  },
  'jiu+sunpo': {
    win: [['jiu', '孫婆婆，姊姊今天的菜，跟您年輕時候吃過的比起來怎麼樣？'],
      ['sunpo', '妳啊，菜做得好，嘴巴更甜。老婆子年輕的時候，可沒見過這麼會說話的姑娘。']],
    lose: [['sunpo', '輸了就輸了，九娘，別嘟著嘴。'],
      ['jiu', '姊姊才沒有嘟嘴……好嘛，孫婆婆說得對，回去喝茶。']],
  },
  'miao+laohuai': {
    win: [['laohuai', '青苗種的菜，老頭子聞一聞就知道，是好菜。'],
      ['miao', '吶，槐伯種的桃子也好甜！下次青苗要用槐伯的桃子做甜品！']],
    lose: [['miao', '吶，槐伯，是不是青苗的菜不夠好？'],
      ['laohuai', '菜是好菜，是咱們做菜的手還不夠熟。慢慢來，果子也不是一天就甜的。']],
  },
  'yaoguang+tiangu': {
    win: [['yaoguang', '甜姑拉糖絲的時候，糖絲在空中閃閃發亮，好像星星的尾巴。'],
      ['tiangu', '嘻嘻，瑤光說話真好聽！今晚我拉一整盤糖絲給妳吃！']],
    lose: [['tiangu', '輸了啦……瑤光，妳別一直盯著我看，我才沒有要哭。'],
      ['yaoguang', '我只是在學。原來人間的人輸了以後，會一直吸鼻子。']],
  },
  // ---- 力氣大的 ----
  'shan+aniu': {
    win: [['aniu', '鐵山大哥，俺顧火、鐵山大哥掌勺，咱倆配合得真好！'],
      ['shan', '哈哈，阿牛的柴添得剛剛好，俺這鍋菜才沒燒焦。今晚俺請阿牛多吃一碗！']],
    lose: [['shan', '俺的手太重，鹽一抖就多了。'],
      ['aniu', '俺的柴也添太多了……鐵山大哥，咱倆明天再練，練到評審說好吃為止！']],
  },
  'baizhi+shan': {
    win: [['baizhi', '鐵山大哥，剛才顛鍋的時候手腕扭了一下，我看到了。過來，我看看。'],
      ['shan', '嘿嘿，白芷大夫眼睛真尖……俺這是老毛病，不礙事。']],
    lose: [['shan', '俺手太重，菜都被俺炒碎了。'],
      ['baizhi', '是手腕的舊傷在作怪。今晚先貼藥，一個月內不准再顛大鍋。']],
  },
  'lubu+aniu': {
    win: [['lubu', '哈哈哈！阿牛，吾端菜的速度，是不是快得連影子都看不見？'],
      ['aniu', '看見了！俺看見呂大哥差點把評審的桌子一起端走！']],
    lose: [['aniu', '呂大哥，俺們是不是輸了……'],
      ['lubu', '吾沒有輸！是赤兔……不對，赤兔今天沒有來。……好吧，吾輸了。']],
  },
  'aniu+tiangu': {
    win: [['aniu', '甜姑，俺幫妳攪了一整個早上的糖鍋，手都酸了！'],
      ['tiangu', '嘻嘻，辛苦啦！今晚第一碗紅豆沙給阿牛！']],
    lose: [['tiangu', '哼！氣死我了！'],
      ['aniu', '甜姑別氣，俺明天去碼頭幫妳扛兩擔甘蔗回來，再熬一鍋！']],
  },
  // ---- 山裡水裡 ----
  'moyu+qiushui': {
    win: [['qiushui', '……墨羽打的野味，我撈的魚。'],
      ['moyu', '……嗯。今天山裡和水裡的東西，都很好。']],
    lose: [['moyu', '……肉放得不夠久。'],
      ['qiushui', '……魚也是。明天天亮，我去撒網，墨羽上山。']],
  },
  'hailao+qiushui': {
    win: [['hailao', '哈哈哈！秋水丫頭，妳挑的魚不錯嘛！差一點就跟東海的一樣鮮了！'],
      ['qiushui', '……桃溪的魚，本來就比海裡的鮮。']],
    lose: [['hailao', '輸了！是魚不夠鮮嗎？'],
      ['qiushui', '……魚很好。是海老大的火太大了。']],
  },
  'hailao+xueshou': {
    win: [['hailao', '哈哈哈！血手兄弟那道菜，辣得老子眼淚都流出來了！'],
      ['xueshou', '本座的菜，讓人流淚是常有的事。……是辣的，不是嚇的。']],
    lose: [['xueshou', '本座的辣，海老大的鹹，兩樣都太重了。'],
      ['hailao', '哈哈，重口味打不過清淡的！下次老子少放一把鹽……半把就好！']],
  },
  'hailao+haire': {
    win: [['hailao', '哈哈！海若姑娘的魚湯，比老子船上煮的還鮮！'],
      ['haire', '以前有很多船經過燈塔，每個船家都教了我一點。今天的湯裡，有好多人的味道。']],
    lose: [['haire', '燈塔上的湯，我只煮給自己喝。原來煮給別人喝，這麼難。'],
      ['hailao', '哈哈，難什麼！下次老子幫妳顧火，湯就該大火滾！']],
  },
  // ---- 劍與道觀 ----
  'qing+xuan': {
    win: [['qing', '玄塵，剛才在灶房偷吃的那兩口，我都看到了。'],
      ['xuan', '那是試味道！試味道！……蘇嵐自己不也偷吃了一根辣椒？']],
    lose: [['xuan', '都怪我偷吃，菜才少了一口……'],
      ['qing', '才不是。是我辣椒放太多了，評審辣得連茶都喝光了。']],
  },
  'qing+yan': {
    win: [['yan', '蘇嵐切菜的手腕，比練劍的時候還穩。這倒是奇怪。'],
      ['qing', '因為切菜的時候，沒有人在旁邊說我的劍太急嘛！……劍大哥，我不是在說{你}。']],
    lose: [['qing', '劍大哥，做菜是不是也有劍招那種訣竅？'],
      ['yan', '有。火候就是劍招，慢一分、快一分都不行。……明天一早，到灶房來。']],
  },
  'mo+shenyan': {
    win: [['mo', '沈捕快做菜跟辦案一樣，一個步驟都不漏。在下佩服。'],
      ['shenyan', '白墨的分量也算得很準。我們兩個今天都沒有出錯。']],
    lose: [['shenyan', '食譜上的步驟，我都照做了。'],
      ['mo', '在下也是。……看來照著做跟做得好，中間還隔著一段路。']],
  },
  // ---- 走江湖賣藝的 ----
  'guqu+hongxiao': {
    win: [['hongxiao', '顧曲在灶房裡一直哼的那首曲子，我跟著拍子顛鍋，順得不得了！'],
      ['guqu', '那是我剛想到的。……原來曲子也能拿來做菜。']],
    lose: [['guqu', '我哼的拍子太慢了，紅綃姑娘的菜才會等到涼掉。'],
      ['hongxiao', '才不是！是我自己轉太多圈……哼，下次顧曲哼快一點就是了。']],
  },
  'ruyan+xiaoqi': {
    win: [['xiaoqi', '如煙姊，剛才我切菜那幾刀，夠不夠格編進書裡？'],
      ['ruyan', '夠是夠，不過我會照實寫。陸小七切到第三刀，差點切到自己的手指，那一段也要寫進去。']],
    lose: [['ruyan', '今天這一回書，不太好說……'],
      ['xiaoqi', '那就說我們本來要贏，結果小七在端菜的時候打了個噴嚏！……好啦，別這樣寫。']],
  },
  'zhongwan+guqu': {
    win: [['zhongwan', '菜端上去的時候，我心裡在打更：一更、兩更……好緊張。'],
      ['guqu', '我聽到了。鍾晚剛才報菜名，報得比報更還快。']],
    get lose() {
      return MateQuest.n('zhongwan') >= 3 ? [['zhongwan', '輸了……我本來想把今天的菜，寫在牆上那排正字旁邊的。'],
        ['guqu', '那就寫下一次贏的。牆還很大。']]
        : [['zhongwan', '輸了……我本來想把今天的菜記下來，帶回天闕的。'],
          ['guqu', '那就帶下一次贏的菜回去。仙人等了三百年，不差這幾天。']];
    },
  },
};

// 少掌櫃的最後一句（有夥伴一起掌勺／三道都自己做；close＝只差一點輸掉）
const COOK_ME133 = {
  win: ['贏了！今晚灶房加菜，掌勺的人先吃。', '雲來客棧的招牌，這個月又保住了。', '大家辛苦了。……說真的，評審舉筷子的時候，我的心跳得好快。'],
  winSolo: ['三道菜都是我一個人做的……贏是贏了，手也快斷了。', '一個人掌三道菜的勺，總算撐過去了。'],
  lose: ['今天是我們輸了。晚上把剩下的菜熱一熱，大家一起吃，邊吃邊想哪裡要改。', '輸了就是輸了。下個月上門的人，可不會等我們準備好。'],
  draw: ['分數一模一樣……算平手，招牌總算是保住了。', '一分都沒差。下次再碰上，我們先把菜練得更熟。'],
  drawSolo: ['一個人做三道菜還能打平……我先坐一下，腿都軟了。'],
  loseSolo: ['一個人做三道菜，果然顧不過來……下次得找人幫忙。'],
  close: ['只差一點點。……下次那一點點，我們一定補回來。', '差這麼一點，比輸很多還不甘心。'],
  closeSolo: ['只差一點……要是有人幫我顧一道菜，說不定就贏了。'],
};

// 平手時每個人說的一句（2026-12-22；兩人組合不另外寫）
const COOK_DRAW133 = {
  lian: '跟人家一樣分……阿蓮剛才要是早一點點起鍋，說不定就不一樣了。',
  qing: '平手？那不就跟沒比完一樣嘛！下次我切快一點，一定分得出來！',
  mo: '在下把兩邊的分數加了三遍，真的一分不差。這種帳，在下還是頭一回記。',
  miao: '吶，一樣分的話，是不是兩邊的菜都很好吃？青苗覺得這樣也很好。',
  shan: '俺走鏢的時候，碰上實力差不多的，也是拱拱手，各走各的路。這樣不丟人。',
  jiu: '呵呵，不輸也不贏，這種結果最磨人了。姊姊倒是看得很開心。',
  tie: '兩塊鐵秤起來一樣重，那就看誰再多打幾錘。我明天再練！',
  xuan: '平手耶！早知道我就少偷吃一口{D}，說不定就多一分了……',
  jinling: '平手？我才不要平手。……我的{D}明明可以做得更好的，下次不會再這樣了。',
  shenyan: '兩邊分數相同，評審也沒有算錯。這個案子先擱著，下次再審。',
  ruyan: '各位看官，今天這一回停在平手。說書的人碰到這種地方，都要講一句「且聽下回分解」。',
  aishan: '駝道上兩支駝隊同時走到綠洲，就坐下來一起喝水。平手就是這種感覺吧。',
  yan: '我跟人比劍，也有過收劍的時候誰都沒輸。回去以後，兩邊都會練得更勤。',
  xiefu: '料理對決：平手。雙方分數：相同。謝夫重算了三次。結論：還是相同。',
  lubu: '平手？吾呂奉先跟人對決，從來沒有平手這種事！……好吧，今天有了。',
  yaoguang: '不是贏，也不是輸……胸口有一點暖，又有一點癢。這種感覺，要叫什麼？',
  baizhi: '兩邊一樣重，秤桿是平的。大家今天都累了，先喝碗湯，輸贏下次再說。',
  moyu: '……一樣。……下次，多一分就好。',
  aniu: '平手的話……今晚俺是可以多吃一碗飯，還是不行啊？',
  sunpo: '平手好啊。老婆子活到這把年紀，看過多少人為了爭輸贏，把茶都放涼了。',
  haire: '兩邊一樣好吃，那評審今天吃了六道好菜。我有點羨慕。',
  mohui: '就差那麼一分。以前我會倒回去，把那一分找回來。現在這樣，我覺得也不錯。',
  tiangu: '哎呀，怎麼會一樣分啦！早知道我就在{D}裡多放半匙糖！',
  hailao: '平手？哈哈哈！兩條船同時進港，那就一起喝酒！下次老子先到！',
  zhongwan: '兩邊一樣，剛剛好……我剛才緊張得連呼吸都忘了。',
  guqu: '兩邊的曲子停在同一拍上。這種結尾很少見，我想把它記下來。',
  hongxiao: '平手？兩個人跳到最後一起停，是很好看啦，可是我想當先謝幕的那個！',
  xiaoqi: '各位看官，平手！這種場面，平常花錢都看不到！……可惜賞錢也只有一半。',
  qiushui: '……風停了，兩邊的船都不動。等下次起風吧。',
  laohuai: '兩棵樹結的果子一樣多，就看明年誰照顧得勤了。不急。',
  huiming: '阿彌陀佛。不輸不贏，兩邊的菜都有人吃完，貧僧覺得這樣很好。',
  xueshou: '平手……本座上次跟人平手，那個人後來就從江湖上消失了。……他是改行去賣布了。',
  shiguang: '差一點點就贏，也差一點點就輸。這樣的日子，我會記得。',
};

const CookTalk133 = {
  pair(a, b) { return COOK_PAIR133[a + '+' + b] || COOK_PAIR133[b + '+' + a] || null; },
  one(x) { return Array.isArray(x) ? U.pick(x) : x; },
  call(id) { try { return typeof Path109 !== 'undefined' && Path109.call ? Path109.call(id) : '少掌櫃'; } catch (e) { return '少掌櫃'; } },
  // slots：Duel.slots（三道菜各自的 { rid, chef }）；回傳 UI.dialog 用的台詞
  lines(slots, won, close, draw) {
    const k = won ? 'win' : draw ? 'draw' : 'lose';
    const S = (slots || []).filter(s => s && s.chef);
    const dish = {};
    for (const s of S) if (s.rid && RECIPE[s.rid]) dish[s.chef] = RECIPE[s.rid].name;
    const chefs = [...new Set(S.map(s => s.chef))];
    const mates = chefs.filter(id => id !== 'player' && COMPANIONS[id]);
    const fill = (id, t) => String(t).replace(/\{D:(\w+)\}/g, (_, x) => dish[x] || '那道菜').replace(/\{D\}/g, dish[id] || '那道菜').replace(/\{C\}/g, CookTalk133.call(id));
    const out = [], said = new Set(), cands = [];
    for (let i = 0; i < mates.length; i++) for (let j = i + 1; j < mates.length; j++) {
      const p = CookTalk133.pair(mates[i], mates[j]);
      if (p && p[k]) cands.push(p[k]);
    }
    if (cands.length) for (const [who, t] of U.pick(cands)) { out.push([who, fill(who, t)]); said.add(who); }
    for (const id of mates) {
      if (said.has(id)) continue;
      if (draw) { out.push([id, fill(id, COOK_DRAW133[id] || '平手啊……下次一定分得出高下。')]); continue; }
      const s = COOK_SOLO133[id];
      out.push([id, s ? fill(id, CookTalk133.one(s[k])) : (won ? '呼……總算沒給客棧丟臉。' : '……下次一定贏回來。')]);
    }
    if (chefs.includes('player')) {
      const key = (won ? 'win' : draw ? 'draw' : close ? 'close' : 'lose') + (mates.length ? '' : 'Solo');
      out.push(['player', CookTalk133.one(COOK_ME133[key] || COOK_ME133[k])]);
    }
    return out;
  },
};

// ===== [v136lover] 戀人在祕境的對話：和戀人一起外出，走到某些地方會多一段兩個人的對話 =====
// 用途：2026-12-17 使用者要求「跟任何一個角色成為戀人，到了秘境的某些場所又會有新的對話（比較浪漫、黑暗、恐怖、適合的地方，不會全部都有）」
//  ・LOVER136[夥伴]['地區.樓層'] = 對話；樓層照 Travel52.floorKey（'1'、'2'……），每位挑一到兩個地方
//  ・條件：G.partner 是這位、對方在隊伍裡、這一層還沒聽過（G.firstVisit['lv136:夥伴:地區:樓層']）
//  ・同一次走到這一層已經有初次同行或特殊組合的對話，就留到下次再播（在 Travel52.arrive 的最後呼叫 Lover136.at）
//  ・沒有獎勵，探索紀錄留一句；稱呼照 PATH109.MATE（battle-11.js）：戀人大多叫 {P}，劍無歸、血手廚魔照舊
const LOVER136 = {
  lian: {
    'xia.2': [['lian', '{P}，這棵樹上的桃子，阿蓮想全部摘回去。'], ['player', '全部？客棧的地窖放不下吧。'], ['lian', '放不下就做成蜜餞，蜜餞放得久。……阿蓮想做好多好多，做到我們都老了還吃不完。'], ['player', '那妳就慢慢做，做多少我都吃。'], ['narr', '阿蓮低下頭，把剛摘的那顆桃子塞進你手裡。']],
    'tomb.2': [['lian', '{P}……那邊樹後面又有東西在看了。'], ['lian', '以前阿蓮只敢抓你的袖子。……今天可以牽手嗎？'], ['player', '本來就可以啊。'], ['lian', '嗯。這樣就不怕了……好啦，還是有一點怕。']],
  },
  qing: {
    'sword.3': [['qing', '師父說，劍修最後要在這裡把劍洗乾淨。'], ['qing', '我以前想過，我的劍洗完以後要埋在哪裡。現在不想了。'], ['player', '為什麼？'], ['qing', '因為我的劍還要拿來保護你啊！要洗也是好幾十年以後的事，到時候你陪我一起來洗。']],
    'hulao.2': [['qing', '這把火燒了一千年，點火的人一直在等有人看見。'], ['qing', '{P}，要是哪天我們走散了，我就在客棧屋頂點一把火。'], ['player', '屋頂點火，鎮上的人會以為客棧失火了。'], ['qing', '……那我點一盞燈就好！反正你要記得，往亮的地方走。']],
  },
  mo: {
    'star.2': [['mo', '湖面的星星比天上還多。在下以前會在這種地方想詩句。'], ['player', '那今天想到了嗎？'], ['mo', '想到了，可是不能念出來。'], ['player', '為什麼？'], ['mo', '因為……那首是寫給你的。回客棧以後，在下寫在帳本最後一頁，你自己去看。']],
    'jing.2': [['mo', '倒過來的客棧裡，帳房還在，掌櫃的位子卻是空的。'], ['mo', '{P}，你站近一點。在下不想看到那個空位子。'], ['player', '那只是倒影而已。'], ['mo', '在下知道。可是在下算了這麼多年的帳，最怕的就是少了一筆。']],
  },
  jiu: {
    'fox.3': [['jiu', '族裡的小輩在這裡練狐火，一次只點得起一盞。'], ['narr', '胡九娘伸出手，指尖亮起一團藍色的火，輕輕放進你的掌心。不燙，摸起來溫溫的。'], ['jiu', '這一盞是我點的，不會熄。……你收好，別拿去點灶。'], ['player', '我才捨不得拿去點灶。'], ['jiu', '呵，這還差不多。']],
    'xia.4': [['jiu', '活了五百年，我一直覺得人間最熱鬧，仙境最冷清。'], ['jiu', '可是今天站在這裡，我一點都不覺得冷清。'], ['player', '是因為池子底下有東西在游嗎？'], ['jiu', '……{P}，你再這樣講話，姊姊我就把你推下去陪牠。'], ['jiu', '是因為你在旁邊。這種話我只說一次。']],
  },
  tie: {
    'quarry.4': [['tie', '我之前說過，不能拿來打的東西我沒興趣。'], ['narr', '姜鐵兒蹲下來，從石縫裡撿起一小塊水晶，用衣角擦了很久。'], ['tie', '……可是這一塊很亮，我想留著。放在爐子旁邊，打鐵的時候一抬頭就看得到。'], ['player', '看得到什麼？'], ['tie', '看得到……就像你站在旁邊看我打鐵一樣啦！你不要再問了！']],
    'sword.2': [['tie', '這些劍都是被主人放下的。'], ['tie', '{P}，我要替你打一把劍。不是那種好看的，是用一輩子都不會斷的那種。'], ['player', '那它就不會被埋到這裡來了。'], ['tie', '對！我打的劍，只會掛在客棧的牆上。……還有，你不准把它借給別人。']],
  },
  jinling: {
    'xia.3': [['jinling', '{P}，你看這個顏色。我一直想做一道菜，顏色要跟這個瀑布一樣。'], ['player', '那就做啊，妳一定做得出來。'], ['jinling', '哼，做是做得出來。只是……這個綠色，我試了兩次，端出來都像抹布水。'], ['jinling', '你、你不准笑！第三次我叫你來試吃，你要全部喝完！']],
    'tomb.4': [['jinling', '烏鴉叫得好難聽。{P}，你走慢一點。'], ['jinling', '我不是怕！我只是在想，埋在這裡的人走的時候，大概都沒有人在旁邊。'], ['jinling', '……以後不管發生什麼事，你都要在我旁邊。這是本小姐的命令。'], ['player', '好，我記住了。']],
  },
  shenyan: {
    'star.3': [['shenyan', '{P}，把手給我。'], ['player', '又是為了安全？'], ['shenyan', '……上次是為了安全。'], ['shenyan', '這次不是。']],
    'hulao.3': [['shenyan', '四面都是牆，只有一個出口，牆頭還架著弩。'], ['narr', '沈硯沒有多說什麼，只是一直走在你和牆頭中間。'], ['player', '你這樣走，弩不就都對著你了？'], ['shenyan', '嗯。查案的時候，我習慣站在最危險的地方。現在多了一個要護的人，就更不能換位子了。']],
  },
  ruyan: {
    'jing.3': [['ruyan', '上次我說，這個戲台我不想多看。'], ['ruyan', '台上的人一直在演沒說出口的話。……{P}，我不想變成他們。'], ['ruyan', '所以我現在就說。這一折，我想跟你一起說到最後。'], ['player', '那我就一直坐在台下聽。'], ['ruyan', '不行，你要上台。這一折是兩個人的戲。']],
    'hulao.4': [['ruyan', '白門樓這一段，說書的人都不愛講，因為結局太難收了。'], ['player', '那妳會怎麼收？'], ['ruyan', '以前我會把扇子一收，說一句「下回分解」就走。'], ['ruyan', '現在我不想再這樣收了。{P}，我們的故事不要下回分解，就這樣一直往下說。']],
  },
  aishan: {
    'star.2': [['aishan', '阿娜說，在沙漠裡迷路的時候，就跟著最亮的那顆星走。'], ['aishan', '{P}，我教你唱一首歌。駝隊的人想念一個人的時候，就會唱這首。'], ['narr', '艾山輕輕唱了起來。歌詞你一句都聽不懂，可是湖裡的星星好像跟著亮了一點。'], ['player', '這首歌在唱什麼？'], ['aishan', '哈哈，不告訴你！等你學會了，我再告訴你。']],
    'xia.1': [['aishan', '這裡的沙子跟家鄉的一樣軟，只是顏色不一樣。'], ['aishan', '以前我以為，我這輩子只會走在駝道上。'], ['aishan', '現在我想跟你走很多很多地方，走到你的腳也跟我一樣，光著腳踩沙子都不怕燙。'], ['player', '這個我可能要練很久。'], ['aishan', '沒關係，我們有很多時間。']],
  },
  yaoguang: {
    'star.4': [['yaoguang', '渾天儀上第七個位置還是空的。'], ['yaoguang', '以前我站在這裡，會想要不要回去。現在我不想了。'], ['yaoguang', '{P}，姊姊們看得到我。我想讓她們看到，我在人間找到要一起過日子的人了。'], ['player', '那我站直一點，讓她們看清楚。'], ['yaoguang', '嘻……你已經站得很直了。']],
    'fox.4': [['yaoguang', '以前在天上，誰都碰不到我，我也碰不到誰。'], ['yaoguang', '掉下來以後，我才知道人的手是熱的。'], ['narr', '瑤光把手伸過來，輕輕握住你的手。'], ['yaoguang', '{P}，你的手也是熱的。這樣就好。']],
  },
  baizhi: {
    'tomb.2': [['baizhi', '{P}，手伸出來，我替你把一下脈。'], ['player', '現在？在這種地方？'], ['baizhi', '有東西在看我們，你的心跳很快，我要確認一下。'], ['baizhi', '……嗯，跳得很快。不過應該不是因為害怕吧？'], ['player', '妳明明知道答案。'], ['baizhi', '我是大夫，大夫就是要問清楚。']],
    'quarry.3': [['baizhi', '這裡的濕氣很重，回去以後你要喝兩碗薑湯。'], ['player', '上次不是只要一碗嗎？'], ['baizhi', '上次是上次。現在不一樣了，你的身體我要多管一點。'], ['baizhi', '……我看過太多人硬撐，最後撐不住。你要是哪裡不舒服，一定要第一個跟我說。']],
  },
  moyu: {
    'tomb.2': [['moyu', '……我走後面。'], ['player', '你平常都走前面帶路的。'], ['moyu', '前面的路我記得。後面……我想看著你。'], ['moyu', '有什麼東西想從後面靠近你，得先過我這一關。']],
    'fox.4': [['moyu', '我在山上看過一頭狼。牠的伴死了，牠在旁邊守了一整個冬天。'], ['moyu', '後來春天到了，牠也沒有去找別的。'], ['player', '你怎麼突然說這個？'], ['moyu', '……沒什麼。我只是想讓你知道，我也是這樣。']],
  },
  haire: {
    'guixu.4': [['haire', '守燈名冊上記的，都是我從海裡救上岸的人。'], ['haire', '我今天另外拿了一張紙，寫了一個名字。{P}，是你的名字。'], ['player', '我又不是妳從海裡撈起來的。'], ['haire', '我知道，所以沒有寫在冊子裡。冊子上的人上了岸，就各自回家了。這張紙上寫的，是我想一起回家的人，只有你一個。']],
    'guixu.3': [['haire', '這條迴廊我走了三百年，每一步都是一個人走的。'], ['haire', '以前我會數肋骨，數到第三十六對，就到燈塔了。'], ['haire', '今天我忘了數。{P}，因為我一直在聽你的腳步聲。']],
  },
  mohui: {
    'jing.4': [['mohui', '「如果那時候……」這句話，我聽了九百九十九次。'], ['mohui', '以前我以為，只要倒回去，就能把事情做對。'], ['mohui', '現在我知道了。{P}，我不想倒回去了。跟你一起往前走的日子，我一天都不想少。'], ['player', '那我們就一直往前走。'], ['mohui', '嗯。往前走。']],
    'jing.1': [['mohui', '鏡子裡那些你，又在跟你招手了。'], ['narr', '莫回往前一步，擋在你和鏡子中間。'], ['mohui', '不要看他們。他們想要你回頭。'], ['mohui', '{P}，你只要看著我就好。我是往前走的那一面。']],
  },
  zhongwan: {
    'star.3': [['zhongwan', '腳下的河流得很慢，比漏壺滴水還慢。'], ['narr', '鍾晚從腰間解下小銅鈴，輕輕搖了一下。'], ['zhongwan', '我報更報了很久，一直都是報給睡著的人聽。'], ['zhongwan', '{P}，這一聲是報給你聽的。意思是，現在這個時辰，我很高興。']],
    'hulao.2': [['zhongwan', '這把火燒了一千年，一直沒有人來跟它說可以熄了。'], ['zhongwan', '{P}，以前的我跟它很像。'], ['player', '那現在呢？'], ['zhongwan', '現在我每天晚上報更，都知道報完要回哪裡。回客棧，回你那裡。']],
  },
  guqu: {
    'xia.3': [['guqu', '以前我在這裡練新的指法，因為瀑布聲很大，彈錯了也沒有人聽見。'], ['narr', '顧曲抱起琵琶，撥了一下那根接回去的第四根弦。'], ['guqu', '這一段我還沒有彈給任何人聽過。{P}，你要是聽到我彈錯了，不准笑。'], ['player', '瀑布這麼大聲，我聽得到嗎？'], ['guqu', '……所以我才在這裡彈。等我練好了，回客棧再彈一次。到時候請你坐近一點，錯在哪裡，你指給我看。']],
  },
  hongxiao: {
    'jing.3': [['hongxiao', '台上那些人一直演同一齣，沒說出口的話，演一輩子也演不完。'], ['hongxiao', '我才不要這樣。{P}，你給我站在台下。'], ['narr', '紅綃跳上戲台轉了一圈。台上那些人影都停了下來，好像在看她。'], ['hongxiao', '這一支是跳給你看的。……我只跳這一次，你給我看清楚了！']],
    'fox.3': [['hongxiao', '這些藍色的火繞著我轉，倒像是在替我打拍子。'], ['hongxiao', '{P}，你過來。'], ['player', '我不會跳舞。'], ['hongxiao', '不用你會。你站著不動就好，我繞著你跳。……你敢跑掉，我就把你綁在樹上。']],
  },
  qiushui: {
    'guixu.1': [['qiushui', '這麼多船，一艘都沒有回去。'], ['qiushui', '撐船的人最怕的，就是有人上了船，就再也沒有回來。'], ['qiushui', '{P}，以後你要是出遠門，我撐船送你。你回來那天，我會在渡口等著接你。'], ['player', '那我一定回來。'], ['qiushui', '嗯。你說的，我記住了。']],
    'quarry.3': [['qiushui', '這條河不出聲，所以很深。'], ['narr', '你往前走了一步，秋水馬上拉住你的手。'], ['qiushui', '別靠近。我爹說過，深的水會把人拉下去。'], ['qiushui', '……我不想放手。{P}，你就這樣讓我拉著走吧。']],
  },
  xueshou: {
    'quarry.5': [['xueshou', '這裡的火夠旺。本座要在這裡把你烤熟。'], ['player', '……什麼？'], ['xueshou', '本座的意思是，本座帶了肉，要在這裡烤熟給你吃。你剛剛在想什麼？'], ['xueshou', '吃吧。這一塊是本座烤得最好的，別人都沒有。']],
    'tomb.6': [['xueshou', '這裡的綠火把人的臉都照青了。'], ['xueshou', '{小子|丫頭}，站到本座後面。誰敢碰你，本座就把他剁成肉餡。'], ['player', '你這次是說真的，還是字面上的意思？'], ['xueshou', '……兩個都是。']],
  },
  yan: {
    'sword.4': [['yan', '這塊石頭我坐了三百年，坐久了就不冰了。'], ['yan', '{小子|丫頭}，過來坐。'], ['narr', '劍無歸往旁邊挪了一點，讓出半塊石頭。'], ['yan', '以前這裡只有一個人的位子，現在剛好坐兩個人。……下次帶壺茶上來，記得帶兩只杯子。']],
    'sword.3': [['yan', '來埋劍的人，都會先在這裡把劍洗乾淨。'], ['yan', '我以前也想過，哪天把自己的劍洗一洗，埋在這裡就算了。'], ['player', '那現在呢？'], ['yan', '現在不洗了。劍洗乾淨了，就得放下。我還有要護的人，放不下。']],
  },
};
const Lover136 = {
  // 走到 area 的第 k 層：戀人在隊伍裡、有這一段、還沒聽過，就回傳 { lines, log }，並記下聽過
  at(r, area, k, B) {
    const id = typeof G !== 'undefined' && G ? G.partner : null;
    if (!id || !G.companions[id] || !r || !(r.party || []).includes(id)) return null;
    const L = LOVER136[id] && LOVER136[id][area + '.' + k], key = `lv136:${id}:${area}:${k}`;
    if (!L || !B || B[key]) return null;
    B[key] = (G.day || 0) + 1;
    const own = L.find(l => l[0] === id) || L[0];
    return { lines: L.map(l => l.slice()), log: [`${State.name(id)}：「${own[1]}」`, 'talk'] };
  },
};

// ===== [v140split] 祕境裡的劇情說到「隔天」的那一半，改到回客棧以後的早上演 =====
// 用途：祕境裡只演當下發生的事；講到隔天、回客棧以後的事，拆成早上的劇情（STORY_DAYS）
// - v140_cavein：坑道塌方讓鐵山撐住橫樑（dungeon.js 的 c_shan_cavein 記 caveinDay），隔天早上少年們的爹娘上門道謝，名聲 +15 在這裡給
// - 同一批的其他拆法寫在原本那一段：碼頭的秤的 j2_pay（v108join.js）、提示小劇情的 inn: true（story-09.js 的 Hint100.check）、
//   救人加入的人先自己去客棧（EX_RECRUIT）、二周目以後在祕境遇到就加入的七位（V52_RETURN 的 nr-*-0）、假結局演完就回客棧（explore.js 的 goHome）
// 存檔：G.dungeon.flags.caveinDay＝救人的那天，caveinThanks＝已經道謝過的那一次（記救人的那天，下一輪再救一次還會再來）
if (typeof STORY_DAYS !== 'undefined') STORY_DAYS.push({ id: 'v140_cavein',
  cond: () => { const F = G.dungeon && G.dungeon.flags; const d = F && F.caveinDay; return typeof d === 'number' && G.day > d && F.caveinThanks !== d; },
  lines: () => {
    const shan = !!G.companions.shan;
    return [
      ['narr', '一大早，幾對夫婦提著一籃雞蛋和兩袋白米，站在客棧門口。原來是昨晚在礦坑裡被救出來的那幾個少年的爹娘。'],
      ...(shan ? [
        ['narr', '他們拉著自家的孩子，一進門就要給鐵山跪下。鐵山連忙把人一個一個扶起來。'],
        ['shan', '使不得、使不得！俺只是扛了一根木頭。'],
        ['shan', '倒是這幾個小子，往後別再偷跑進礦坑了。坑道說塌就塌，下回可沒人剛好路過。'],
      ] : [
        ['narr', '他們拉著自家的孩子，一進門就連聲道謝，雞蛋和米說什麼也要留下。'],
      ]),
      ['narr', '（名聲 +15）'],
    ];
  },
  now: () => { const F = G.dungeon.flags; F.caveinThanks = F.caveinDay; G.rep += 15; } });

// ===== [v141village] 桃溪村內：村口、碼頭才遇得到的夜探事件 =====
// 用途：2026-12-18 使用者要求「桃溪夜市」改成「桃溪村內」，分成村口、夜市、碼頭三張圖；這裡加村口、碼頭自己的事件
// - 夜市原本的事件：商隊甩賣、找住處的旅人搬到村口，古董攤搬到碼頭（dungeon.js 的 EVENT_FLOORS）；算命攤搬到村口（story-07 的 V52_EVENTS）
// - 村口：打更的老何（傳聞）、土地公廟（好感）、半夜的茶棚（茶葉、名聲）
// - 碼頭：夜船的魚（魚蝦；秋水同行可以挑魚）、卸貨（銅錢；阿牛同行扛得多）、老船夫（傳聞）
// - 都是一般事件，權重跟夜市原本的事件差不多，每次外出同一個只會遇到一次
(function () {
  if (typeof EX_EVENTS === 'undefined') return;
  const pay = (x, n) => x.G.money >= n;
  const heard = (x, pre, none) => { const t = x.rumor(); return t ? `${pre}「${t}」` : none; };
  Object.assign(EX_EVENTS, {
    // ---------- 桃溪村口 ----------
    v141_watch: { floors: ['mk_gate'], weight: 2, make: (x) => ({
      title: '打更的老何', text: '「天乾物燥，小心火燭——」打更的老何提著燈籠，從牌坊底下走過來。他看見你們，就在界碑上坐下來歇腳。',
      choices: [
        { text: '請他喝碗茶（-5 文）', req: () => pay(x, 5), reqText: '銀兩不足',
          fn: () => { x.money(-5); return heard(x, '老何一口氣把茶喝光，說起前幾天一個過路的廚子在茶棚裡講的菜：', '老何一口氣把茶喝光，說了一大堆村裡的閒話，誰家的狗又追了誰家的雞。'); } },
        { text: '打聲招呼就走', fn: () => '老何點點頭，又敲著梆子往村裡去了。' },
      ] }) },
    v141_shrine: { floors: ['mk_gate'], weight: 1.5, make: (x) => ({
      title: '老榕樹下的土地公', text: '老榕樹底下有一座小小的土地公廟，香爐裡還插著幾支沒燒完的香。廟門兩邊的紅紙已經褪色了。',
      choices: [
        { text: '上一炷香（-5 文）', req: () => pay(x, 5), reqText: '銀兩不足',
          fn: () => { x.money(-5); if (!x.run.mate) return '你拜了三拜。夜風吹過榕樹，香煙一直往上飄。'; x.aff(2); return `${x.name}也跟著拜了三拜。夜風吹過榕樹，香煙一直往上飄。（好感 +2）`; } },
        { text: '點個頭就走', fn: () => '你朝土地公點了點頭，繼續往前走。' },
      ] }) },
    v141_tea: { floors: ['mk_gate'], weight: 2, make: (x) => ({
      title: '半夜的茶棚', text: '村口的茶棚還沒收。賣茶的老婆婆守著一壺熱水，桌邊坐著兩個背著包袱的旅人，看樣子是在等天亮趕路。',
      choices: [
        { text: '跟老婆婆買茶葉（-30 文）', req: () => pay(x, 30), reqText: '銀兩不足',
          fn: () => { x.money(-30); x.item('tea', 2); return '老婆婆從櫃子底下拿出一包自己炒的茶葉，用油紙包了兩層。（茶葉 ×2）'; } },
        { text: '跟旅人聊聊', fn: () => { x.rep(2); return '兩個旅人是去府城做買賣的。聽說你在鎮上開客棧，他們說回程的時候一定來住。（名聲 +2）'; } },
        { text: '不打擾了', fn: () => '你們沒有坐下，從茶棚邊走了過去。' },
      ] }) },
    // ---------- 桃溪碼頭 ----------
    v141_catch: { floors: ['mk_dock'], weight: 2.5, make: (x) => ({
      title: '夜船的魚', text: '一艘打夜魚的船剛靠岸，船家把魚簍一簍一簍搬上棧道。魚還在簍子裡跳，船家說趁新鮮便宜賣。',
      choices: [
        { text: '買一簍（-40 文）', req: () => pay(x, 40), reqText: '銀兩不足',
          fn: () => { x.money(-40); x.item('fish', 2); x.item('shrimp', 1); return '船家把魚倒進你們的竹簍，又抓了一把河蝦塞進去。（鮮魚 ×2、河蝦 ×1）'; } },
        { text: '請秋水挑魚（-40 文）', req: () => x.with('qiushui') && pay(x, 40), reqText: '需要秋水同行（與 40 文）',
          fn: () => { x.money(-40); x.item('fish', 3); x.item('shrimp', 2); x.affTo('qiushui', 2); return '秋水蹲在簍子邊，看看魚鰓，又按按魚肚子，挑出最好的幾條。船家苦笑：「姑娘是行家啊。」（鮮魚 ×3、河蝦 ×2）'; } },
        { text: '只是看看', fn: () => '船家也不在意，繼續吆喝著搬他的魚。' },
      ] }) },
    v141_unload: { floors: ['mk_dock'], weight: 2, make: (x) => ({
      title: '天亮前的貨船', text: '一艘運米的貨船來晚了，船老大急著要在天亮前卸完。棧道上只剩兩個挑夫，扛得滿頭大汗。',
      choices: [
        { text: '捲起袖子幫忙', fn: () => { x.stamina(-10); x.money(20); return '你們跟著挑夫一袋一袋把米扛上岸。船老大塞了一把銅錢過來：「辛苦了，買碗熱湯喝。」（20 文、體力 -10）'; } },
        { text: '請阿牛幫忙', req: () => x.with('aniu'), reqText: '需要阿牛同行',
          fn: () => { x.money(40); x.affTo('aniu', 3); return '阿牛一肩扛兩袋，走得比挑夫還快。卸完了，船老大看著他直搖頭：「小兄弟，{你}這力氣不來碼頭真是可惜了。」阿牛摸摸頭，笑得很開心。（40 文）'; } },
        { text: '不關我們的事', fn: () => '你們從貨船邊走了過去。身後傳來船老大的催促聲。' },
      ] }) },
    v141_ferry: { floors: ['mk_dock'], weight: 2, make: (x) => ({
      title: '老船夫', text: '棧道盡頭坐著一個老船夫，正就著漁燈補網。他說他在這條河上撐了四十年的船，上游下游發生什麼事，他都聽過。',
      choices: [
        { text: '幫他理一理漁網', fn: () => heard(x, '老船夫一邊補網，一邊說起上游有個館子的招牌菜：', '老船夫一邊補網，一邊講他年輕的時候在河上遇過的大風浪，講到天都快亮了。') },
        { text: '不打擾他了', fn: () => '老船夫頭也沒抬，梭子在網眼裡穿來穿去。' },
      ] }) },
  });
})();

// ===== [v149yuanxiao] 元宵節早上：和阿蓮到桃溪村的市集買菜，阿婆教阿蓮搓湯圓，少掌櫃在燈謎攤猜謎 =====
// 用途：2026-12-19 使用者要求元宵節先演市集，再轉場回客棧，最後才是青苗加入
//  ・YUANXIAO149：市集那一段的台詞（cookbook.js 的 FESTIVAL_RECIPES['1-5'].scene 呼叫；阿蓮在才演，不在照舊只有一句）
//  ・演出表在 ui-06 的 PLAY140（tag 'fest_rcp_tangyuan'）：場景是白天的市集，阿婆在攤子後面，老先生顧燈謎攤，路人來來往往
//  ・JOIN_MIAO149：市集演完接青苗加入時，開頭那句換成「買完菜回來，在後院看見……」（不再重寫一次日期）；轉場的字寫在 story.js 的 join_miao（bridge）
//  ・v150（2026-12-19 使用者要求「燈會的猜謎直接跟兔子燈那個劇情合併，獎品直接變悟道丹」）：燈謎攤猜中桌子以後，接著猜頭獎那一題「千里相逢」，
//    頭獎是青崖觀託老先生當彩頭的悟道丹，不再拿兔子燈。丹藥由 cookbook.js 的 FESTIVAL_RECIPES['1-5'].prize 給；
//    battle-08 v56exp 原本另外演的那段元宵燈會猜謎，只在這一段沒演的時候（阿蓮不在、湯圓早就會做）才演，不會拿兩次。
//    老先生叫主角的「{這位小哥|這位姑娘}」原本男女寫反了（Gender.tx 是 {男主角時|女主角時}），一起改正
const YUANXIAO149 = () => {
  const po = { name: '阿婆', look: null }, old = { name: '老先生', look: null }, sch = { name: '書生', look: null };
  return [
    ['narr', '一月初五，元宵節。一夜春雨過後，桃溪村的市集一大早就擠滿了人。賣花燈的、賣糖葫蘆的、挑著菜擔子的，把整條街塞得滿滿的。'],
    ['lian', '少掌櫃，今天晚上客人一定很多，菜要多買一點！阿蓮去挑菜，你自己去逛一逛吧。'],
    ['narr', '阿蓮走到一個賣糯米粉的攤子前。顧攤的阿婆正在搓湯圓，兩隻手掌一轉，一顆圓滾滾的湯圓就滾進了竹篩裡。'],
    [po, '姑娘，看得這麼入神，想學啊？'],
    ['lian', '想！阿婆，您怎麼搓得這麼圓？阿蓮搓的老是一邊大一邊小。'],
    [po, '妳用指頭搓，力氣當然不平均。要放在掌心，兩隻手輕輕地轉。餡要先凍硬了再包，煮的時候才不會破。'],
    [po, '水滾了再下鍋，湯圓浮起來以後加一碗冷水，等它再滾一次就熟了。來，妳搓一顆給我看看。'],
    ['narr', '另一頭，村裡的老先生搭了一座燈謎攤，竹竿上掛滿了寫著謎題的紙條，圍了好幾圈人。最上面吊著一個紅紙包，旁邊寫著「頭獎」。你也擠了進去。'],
    [old, '{這位小哥|這位姑娘}，來猜一題。「有面沒有口，有腳沒有手，聽人說話，陪人喝酒。」猜一樣東西。'],
    ['player', '開客棧的天天在擦它，這還用猜嗎？是桌子。'],
    [old, '答對了！不過這題只是暖暖身。頭獎掛在最上面那一題，猜了一早上，還沒有人猜中。'],
    ['narr', '最上面那張紙條寫著「千里相逢」，打一個字。旁邊看熱鬧的人七嘴八舌，猜了一圈都不對。'],
    ['player', '千和里疊在一起……是「重」字吧？'],
    [old, '好！頭獎歸你了。這是山上青崖觀的道長託我當彩頭的悟道丹，聽說練功的人吃了，練起來會快一些。'],
    ['narr', '老先生把紅紙包遞給你，旁邊看熱鬧的人一起拍手叫好。'],
    ['narr', '得到「悟道丹」×1（在夥伴卡上按「服丹」使用）'],
    [sch, '我在這裡站了一早上，一題都沒猜中……頭獎就這樣被開客棧的拿走了。'],
    ['narr', '你把紅紙包收進懷裡，回到糯米粉攤前，阿蓮剛好搓完最後一顆。竹篩裡的湯圓排得整整齊齊，每一顆都一樣大。'],
    // v196：每一輪都演；上一輪已經會做湯圓的，阿婆不寫方子
    ...(G.recipes.tangyuan ? [[po, '學得真快。元宵節吃湯圓，一整年都會團團圓圓的。'], ['narr', '阿婆把那一篩湯圓全部包起來，塞進阿蓮手裡。']]
      : [[po, '學得真快。方子我寫給妳，回去照著做就行了。元宵節吃湯圓，一整年都會團團圓圓的。'], ['narr', '阿婆把寫著方子的紙條塞進阿蓮手裡。']]),
    ['lian', '謝謝阿婆！少掌櫃，我們回去吧，今天晚上客棧就賣湯圓！'],
  ];
};
const JOIN_MIAO149 = () => [
  ['narr', '你們提著菜從後門進來，就看見後院那棵快枯死的老桃樹下，冒出了一個綠油油的小傢伙，正揉著眼睛打哈欠。'],
  ...STORY.join_miao.slice(1),
];

// ===== [v152tie] 支線「天外隕鐵」的收尾：姜鐵兒在熔岩深淵的地火裡把隕鐵開出來，隔天早上在客棧說她的打算 =====
// 用途：2026-12-19 使用者要求「天外隕鐵要有一個劇情收尾，打完熔岩石魔後就結束很突兀」。
//  ・前一步姜鐵兒說「爹說最好的鐵要在最深的地方鍛」，想照爹開大料的手法到礦坑最底下去試。所以收尾是她在地火裡開隕鐵（祕境裡只演這一刻）
//  ・什麼時候演：打倒熔岩石魔時她在隊伍裡、而且已經在石窟學到爹的手法（tieFather，舊存檔拿過祖傳鍛鎚的也算），接在插鎮脈釘的場景後面
//    （story-07 的 v52saga 那一層接上，見 Tie152.afterWin）；不在場或還沒學到的，之後帶她走進熔岩深淵時跳事件補演（Arrive123）
//  ・隔天早上在後院說她的打算（s2_end）：鐵心先收著。說法看她的專屬支線「沒打完的劍」走到哪裡，還不知道無鋒劍的事就不提
//  ・旗標 tieCore（開出鐵心那天）、tieEnd（收尾那天）。支線多兩步（story.js 的 s2），完成改成看 tieEnd；
//    手上已經沒有隕鐵的（蠻力撬回來的古玩賣掉了、沒打菜刀）照舊打倒熔岩石魔就算完成
//  ・上一輪做完保留下來的支線（Keep85）不再演
const Tie152 = {
  // 手上還有剩下的隕鐵：打過菜刀（剩下的在她那裡）
  has() { return (G.tools || []).includes('meteorknife') || Story.f('tieForged') != null; },
  // 學會了爹開大料的手法
  learned() { return !!Story.f('tieFather') || (G.tools || []).includes('forgehammer'); },
  ready() {
    if (Keep85.has('s2') || !G.companions.tie || Story.f('tieCore') != null) return false;
    return Tie152.has() && Tie152.learned();
  },
  C() { return Path109.call('tie'); },
  // 地火開鐵的那一刻；fresh：剛打倒熔岩石魔（接在插鎮脈釘的場景後面），否則是之後再走進來
  core(fresh) {
    const C = Tie152.C(), n = MateQuest.n('tie');
    return [
      fresh ? ['narr', '石魔倒下以後，深淵底下的地火慢慢靜了下來，火光從暗紅轉成了刺眼的白。']
        : ['narr', '熔岩深淵比上次安靜多了。石魔倒下的地方，地火燒得又穩又白。'],
      ['tie', `${C}，就是這裡。爹說最好的鐵要在最深的地方鍛，說的就是這口地火。`],
      ['narr', '姜鐵兒從背囊裡拿出剩下的那塊隕鐵，用火鉗夾著伸進地火裡。黑石慢慢燒成了透紅。'],
      ['tie', '爹在石窟裡留下的錘痕，都是斜著打下去的……就是這樣！'],
      ['narr', '她照著那幾道錘痕的角度，斜斜地一錘砸下去。隕鐵外面那層粗殼整片裂開，掉進火裡，露出裡面一塊拳頭大的鐵心。鐵心上的星紋，比那把菜刀還要亮。'],
      ['tie', '外面那層只是殼，這塊才是真正的天外隕鐵。爹當年只鑿掉一小角就停手了，他一定早就知道裡面有這個。'],
      ...(n >= 3 ? [
        ['tie', '以前我想不通他為什麼停手。現在我大概懂了，爹要打的那把劍，本來就不缺這塊鐵。'],
        ['tie', '可是爹沒開完的料，我還是想替他開出來。'],
      ] : [
        ['player', '既然知道，他為什麼沒有把它開出來？'],
        ['tie', '我也不知道。爹的心事，他從來都不跟我說。'],
        ['tie', '不過，他沒開完的料，總算讓我開出來了。'],
      ]),
      ['narr', '姜鐵兒等鐵心涼了，才用布包起來，緊緊抱在懷裡。'],
    ];
  },
  mark() { Story.set('tieCore', G.day); },
  // story-07 的 v52saga 在頭目倒下時叫：要接上的台詞（沒有就回傳 null）
  afterWin(b) {
    if (!b || b.id !== 'lavagolem' || G.dungeon.bosses.lavagolem || !Tie152.ready() || !Explore.inParty('tie')) return null;
    Tie152.mark();
    return Tie152.core(true);
  },
  // 隔天早上：姜鐵兒的打算
  end() {
    const C = Tie152.C(), n = MateQuest.n('tie');
    return [
      ['narr', '一早，後院的爐子沒有生火。姜鐵兒坐在爐邊，把那塊從地火裡開出來的鐵心，用油布一層一層包起來。'],
      ['tie', `${C}，我想了一個晚上。`],
      ['tie', '我闖進礦坑，本來是想替爹找一塊天外隕鐵。現在隕鐵找到了，爹待過的石窟也找到了，連他沒開完的料，我都開完了。'],
      ...(n >= 4 ? [
        ['tie', '爹那把劍，我已經替他打完了。它本來就用不到這塊鐵。'],
        ['tie', '所以這塊鐵心我想留著。等哪天遇到真正值得打的東西，再拿出來打一把我自己的。'],
      ] : n >= 3 ? [
        ['tie', '爹那把劍要的不是這塊鐵，這件事我已經知道了。'],
        ['tie', '所以這塊鐵心我想留著。等哪天遇到真正值得打的東西，再拿出來打一把我自己的。'],
      ] : [
        ['tie', '可是爹最後那一把劍要打成什麼樣子，我還是不知道。'],
        ['tie', '所以這塊鐵心我先收著。等我弄懂爹想打的是什麼，再拿出來用。'],
      ]),
      ['player', '好。在那之前，客棧的灶跟刀就先交給妳顧了。'],
      G.companions.lian ? ['tie', '包在我身上！對了，阿蓮姊說那把隕鐵菜刀切蘿蔔比切豆腐還順手，昨天一口氣切了三十斤。']
        : ['tie', '包在我身上！那把隕鐵菜刀我也會天天磨，保證一直跟新的一樣。'],
      ['narr', '姜鐵兒把油布包收進工具箱的最底下，在蓋子上用炭筆寫了一個「姜」字。'],
    ];
  },
};
if (typeof window !== 'undefined') window.Tie152 = Tie152;

// 之後再帶姜鐵兒走進熔岩深淵：補演地火開鐵
Arrive123.add(function (r) {
  if (r.areaId !== 'quarry') return null;
  const f = r.area && r.area.floors && r.area.floors[r.fi];
  if (!f || f.id !== 'q5' || !G.dungeon.bosses.lavagolem || !Tie152.ready() || !Explore.inParty('tie')) return null;
  return {
    title: '地火裡的隕鐵',
    text: '姜鐵兒在石魔倒下的地方停下腳步，從背囊裡拿出了那塊隕鐵。',
    now() { Tie152.mark(); },
    after(next) { Explore.say(Seen197.s(Tie152.core(false), 's2:core'), next); },
  };
});

// 隔天早上的收尾
STORY_DAYS.push({ id: 's2_end',
  cond: () => Story.f('tieCore') != null && !Story.f('tieEnd') && G.day > Story.f('tieCore') && State.available('tie') && !Keep85.has('s2'),
  lines: () => Tie152.end(),
  now: () => { Story.set('tieEnd', G.day); Story.aff('tie', 3); } });

// ===== [v155eve] 打烊以後才演的劇情：台詞寫傍晚、快打烊、夜裡的劇情，改在營業結束、進入夜晚之前演，演完直接進入夜晚 =====
// 用途：2026-12-19 使用者回報三月初二的劇情（快打烊時兩位客人同時上門）在早上播、播完又回到白天；同類的劇情一起改到打烊後
//  ・STORY_DAYS 的劇情加上 eve: true 就是打烊後的劇情。早上的 Story.today 跳過它們，進入夜晚（Game.toNight）時由 Story.tonight 演（story.js）
//  ・一天只在打烊那一刻看一次（G.eve155 記日子）；外出回來、讀晚上的存檔都不會再演
//  ・公休那天客棧沒開門，留到下一個營業日打烊後（v196：def.restOk 的照演，例如中秋夜的溪邊）
//  ・前一晚沒有經過這裡（無頭模擬把 Game.toNight 換掉了）時，早上照舊演（story.js 的 Story.today 看 G.eve155）
//  ・排在多周目夥伴傍晚上門（story-07 的 v52return）外面：先演主線支線，再演上門的人；等 v52return 掛好才掛（越晚掛越外層）
//  ・有 eve 的劇情：sx_start（三月初二）、m3_start（胡九娘上門）、an_meet（阿牛扛米）、st_start（夜空裂痕）、sg_truth（叔父的夾層信）、
//    sg_ward（匾額顯靈，原本寫「昨天晚上」）、qing_mono（蘇嵐的小冊子，原本寫「昨晚」）、m1_join（金鈴深夜進門）、m3_truth（九月初五月圓之夜）、
//    relic_intro（奇物）、h_yao_start（瑤光數星星）、v23_xiaoqi（陸小七）、v23_hongxiao／j1_start（紅綃端午）、er_an_letter（阿牛寫信）、er_lh_start（輪迴客）
//  ・同一天一起改的：m1_join 結尾「天一亮沈硯遞狀紙」拆成隔天早上的 m1_suit（story.js）；劍無歸、瑤光上門留在早上，開頭改成一大早／天亮前（legends.js）；
//    十月初八兩張帖子（sx_offer）最後一句不再跳到傍晚，改成少掌櫃心裡想晚上他們會來
const Eve155 = {
  // 今天是不是公休（客棧沒開門）
  rest() { const h = G.history && G.history[G.history.length - 1]; return !!(h && h.day === G.day && h.rest); },
};
if (typeof window !== 'undefined') window.Eve155 = Eve155;
Boot.onLoad(() => setTimeout(() => {
  if (!Game.toNight || Game._eve155) return;
  Game._eve155 = true;
  const tn0 = Layers.below('Game.toNight', 'v155eve', Game);
  Layers.add('Game.toNight', 'v155eve', function () {
    const self = this, args = arguments;
    try {
      if (G && G.eve155 !== G.day && !Explore.run) {
        G.eve155 = G.day;
        const evs = Story.tonight(Eve155.rest());
        if (evs.length) {
          return UI.dialogChain(evs, () => UI.checkUnlocks(() => {
            try { UI.renderTop(); } catch (e) { Dbg.err(e, 'v155eve'); }
            return tn0.apply(self, args);
          }));
        }
      }
    } catch (e) { Dbg.err(e, 'v155eve'); }
    return tn0.apply(this, arguments);
  }, Game);
}, 150));

// ===== [v159bondgear] 專屬兵器改在羈絆事件演完時由本人交出來，劇情裡演拿出兵器的那一段 =====
// 用途：作者 2026-12-20「有時白天突然獲得羈絆事件道具，不知道為什麼拿到；要劇情結束後才給，羈絆事件裡也要有給這個道具的劇情」
//  ・原本 ONLY_WEAPONS 的 src.aff（好感 60／85）是隔天早上直接給；改成 src.bond（第 2／第 3 次羈絆事件），UI.checkBond 在那一段劇情後面接上下面的台詞，演完才給
//  ・已經拿到的（舊存檔）不再演這幾句；那一次羈絆事件演過了卻還沒拿到的，Gear.affCheck 隔天補給
//  ・at：演完以後是第幾次羈絆事件
const BONDGEAR159 = {
  lian: { at: 2, w: 'lianwen', lines: [
    ['narr', '阿蓮把食譜包回布巾裡。布巾最裡面還捲著一把小菜刀，刀背刻著一朵蓮花。'],
    ['lian', '這是娘給阿蓮的第一把刀，蓮花是娘自己刻上去的。阿蓮怕弄丟，一直捲在包袱裡沒拿出來用。'],
    ['lian', '可是刀一直放著會鈍掉。從明天起，阿蓮就用它切菜，跟少掌櫃出門的時候也帶著它。'],
  ] },
  shan: { at: 2, w: 'zhenyuan', lines: [
    ['narr', '吃完醉雞，鐵山從床底下拖出一根用布纏著的鐵桿子。布一層一層解開，是一面褪了色的鏢旗。'],
    ['shan', '鎮遠鏢局的旗。鏢局散了，這面旗俺一直捨不得丟。旗桿是實心的鐵，比俺那根扁擔還沉。'],
    ['shan', '以後跟小掌櫃進山，俺就扛著它。旗插在哪裡，大家就往哪裡靠過來。'],
  ] },
  lubu: { at: 2, w: 'guanhong', lines: [
    ['narr', '呂布站起來，從屋簷底下抽出一桿用布裹著的長戟。布一揭開，戟刃在月光下亮了一下。'],
    ['lubu', '貫虹戟。方天畫戟不在手上的那陣子，吾就靠它。它沒什麼名氣，可是一次都沒有斷過。'],
    ['lubu', '以前它替吾打天下。往後吾拿它守著這間客棧，守著這裡的人。'],
  ] },
  guqu: { at: 2, w: 'jiaowei', lines: [
    ['narr', '顧曲從琴囊裡拿出另一把琵琶，琴尾有一段燒焦的痕跡。'],
    ['guqu', '這一把叫焦尾，也是從瑤闕帶下來的，平常我捨不得拿出來彈。'],
    ['guqu', '可是破陣樂要彈得很急。平常那一把有一根弦斷過，我怕它撐不住。'],
    ['guqu', '哪天真的要彈，我就背這一把去。'],
  ] },
  zhongwan: { at: 2, w: 'wanzhong', lines: [
    ['narr', '鍾晚把銅鈴收好，又從背後解下一根短木槌，槌頭磨得發亮。'],
    ['zhongwan', '這是我敲那口小鐘用的木槌。每天晚上巡雲階，我都拿它報更，敲到握的地方都凹下去了。下來的時候，我只帶了它跟這枚鈴。'],
    ['zhongwan', '進山的時候我把它帶著。遇到妖物，我就用它敲，會敲得比報更還大聲。'],
  ] },
  hailao: { at: 2, w: 'zhenlang', lines: [
    ['narr', '他從腰後摸出一副舊拳套。皮面裂了好幾道，聞起來全是海鹽的味道。'],
    ['hailao', '這是老船長留給我的。他說戴上這副拳套，打出去的每一拳都要護著身後的人。'],
    ['hailao', '我好多年沒戴了。從明天起，我戴著它跟你們進山。'],
  ] },
  yan: { at: 3, w: 'wuming', lines: [
    ['narr', '劍無歸解下背上那柄用舊布纏著的劍，把布一圈一圈拆開。劍身上一個字也沒有。'],
    ['yan', '這把劍原本有名字，我把名字留在劍冢裡了。'],
    ['yan', '三百年來它一直纏著布。以後跟你們出門，我不再纏著它了。'],
  ] },
  yaoguang: { at: 3, w: 'xuanji', lines: [
    ['narr', '客人都散了以後，瑤光抱著一個銅盤坐到門口。盤面上刻滿了星星。'],
    ['yaoguang', '這是璇璣星盤，我從天上帶下來的。盤上的星星會跟著天上的一起慢慢轉，晚上看最清楚。'],
    ['yaoguang', '以前我拿它算星星走的路。以後跟你們出門，我就帶著它，用它保護大家。'],
  ] },
};
const BondGear159 = {
  due(id, n) { const d = BONDGEAR159[id]; return d && d.at === n && WEAPONS[d.w] && Armory.owned(d.w) < 1 ? d : null; },
  // 演完以後是第 n 次羈絆事件：要接在劇情後面的幾句（不用交兵器就是空的）
  lines(id, n) { const d = BondGear159.due(id, n); return d ? d.lines.map((l) => l.slice()) : []; },
  // 劇情演完：交出兵器、本人沒拿兵器就直接用這一把，跳出得到專屬兵器的卡片
  give(id, n) {
    const d = BondGear159.due(id, n); if (!d) return null;
    const nm = Gear.give('weapon', d.w), c = G.companions[id];
    if (nm && c && !c.weapon) c.weapon = d.w;
    try { Gear.flush(); } catch (e) { Dbg.err(e, 'BondGear159'); }
    return nm;
  },
};
if (typeof window !== 'undefined') window.BondGear159 = BondGear159;

;
// ===== [v166close] 戀人、知己、家人的夜間閒聊：關係變親近以後，閒聊改用這一組話題（每人十個） =====
// 用途：作者 2026-12-20「當變成戀人跟知己時，在跟每個角色閒聊會有不同對話。每個角色多設計10種。」
//  ・CLOSE166[id] 每人十五個三選一話題，格式跟 CHAT_TOPICS_A／B 一樣（say、opts、re）。aff 只標哪個回法最貼心，親近以後的閒聊不加減好感（Chat32.run）
//  ・可以當戀人的人，話題裡的 love 是戀人版（say 必有，opts 沒寫就沿用知己版）；外面那一版是知己。拾光外面那一版是家人
//  ・家人型的人（結義、師徒、祖孫……）只有一版
//  ・Chat32.run 看 Close166.on(id)：是戀人、知己或家人就改用這一組；輪替另外記在 G.chatSeen['id:close']，不會跟原本的話題混在一起
//  ・提到其他夥伴的話題，那位夥伴還沒加入就先跳過（跟 v52chat 一樣）
//  ・劍無歸這一組寫的是師徒；二周目起做完茶約變成戀人時沒有戀人版，就照舊聊原本的話題（on 看 love）
//  ・拾光第 7 個話題（明年再走進這扇門）只在輪迴裡說得通，真結局之後的新世界不聊（LOOP_ONLY）
const CLOSE166 = {
  lian: [
    { say: [['lian', '{P}，你看這塊磨刀石。'], ['lian', '中間那個凹下去的地方，本來是我爹磨出來的。這陣子我天天用，好像又深了一點。']],
      opts: [
        { t: '再磨下去，會不會磨穿？', aff: 1, re: [['lian', '不會啦，這塊石頭很厚。'], ['lian', '就算真的磨穿了，阿蓮也會把兩半都收好。']] },
        { t: '那現在裡面也有妳磨的一份了。', aff: 3, re: [['lian', '……嗯。'], ['lian', '我爹磨了二十幾年，我才磨了幾個月。要磨到跟他一樣深，還早得很呢。']] },
        { t: '凹成這樣，換一塊新的吧。', aff: -3, re: [['lian', '……新的磨刀石，鎮上到處都買得到。'], ['lian', '可是這一塊，是許婆打聽了三年才送到我手上的。']] },
      ],
      love: { say: [['lian', '{P}，你看這塊磨刀石。中間凹下去的地方，是我爹磨出來的。'], ['lian', '這陣子我天天用，凹痕又深了一點。……你要不要也來磨幾下？']],
        opts: [
          { t: '好，妳教我。', aff: 3, re: [['lian', '手腕放鬆，刀背抬起來大概一枚銅錢那麼高……對，就是這樣。'], ['lian', '這樣以後這個凹痕裡，就有我爹、我，還有你了。']] },
          { t: '這種粗活，不是我該做的吧。', aff: -3, re: [['lian', '才不是粗活。學會磨刀，走到哪裡都有飯吃。'], ['lian', '你站過來，阿蓮扶著你的手，磨兩下就好。……你看，磨得很好呀。']] },
          { t: '我手笨，磨壞了怎麼辦？', aff: 1, re: [['lian', '刀我會替你扶著，壞不了的。'], ['lian', '你只要照我說的，一下一下推出去就好。']] },
        ] } },
    { say: [['lian', '燒掉的那半本食譜，今天我又試出一道了。'], ['lian', '那一頁只剩一個菜名，叫「玉帶蝦」。我照名字猜，試了七次。你嚐嚐，像不像我家的菜？']],
      opts: [
        { t: '蝦是先過油再蒸的吧？', aff: 3, re: [['lian', '你吃得出來！'], ['lian', '我爺爺做蝦都是這樣，先把鮮味鎖住再上籠。我是照百花豆腐那一頁的手法推回來的。']] },
        { t: '像。不過我也沒吃過妳家的菜。', aff: 1, re: [['lian', '說的也是。'], ['lian', '那你就當作是在吃阿蓮的菜好了，反正以後都會是這個味道。']] },
        { t: '試了七次？太浪費蝦了。', aff: -3, re: [['lian', '前六次的蝦，鐵山大哥都吃掉了，一隻都沒有浪費。'], ['lian', '……我還以為你會先問好不好吃。']] },
      ],
      love: { say: [['lian', '燒掉的那半本食譜，今天我又試出一道了，叫「玉帶蝦」。'], ['lian', '我試了七次。第七次起鍋的時候，第一個想到的是你會不會喜歡。']],
        opts: [
          { t: '好吃，可以放進菜單嗎？', aff: 1, re: [['lian', '可以呀。'], ['lian', '可是這一盤要先吃完，才准你去寫菜單。涼了蝦會變老。']] },
          { t: '七次？妳是不是太閒了。', aff: -3, re: [['lian', '才不閒，阿蓮是收了工才試的。'], ['lian', '前面六次都沒成，全是阿蓮自己吃掉的。你要是早一點來，就要陪我吃六盤了。']] },
          { t: '喜歡。是我吃過最好吃的蝦。', aff: 3, re: [['lian', '……那我把它寫回食譜裡。'], ['lian', '旁邊再寫一行小字，「{P}最喜歡」。我爺爺看到了，應該也會高興吧。']] },
        ] } },
    { say: [['lian', '{P}，你今天先把最喜歡的那盤菜吃掉了。'], ['lian', '你以前都會留到最後的。是不是那盤菜哪裡不對？']],
      opts: [
        { t: '今天太餓了，忍不住。', aff: 1, re: [['lian', '原來是餓了。'], ['lian', '那明天中午阿蓮早一點替你留一碗飯，不准再餓成這樣。']] },
        { t: '吃個菜而已，妳也看得太細了。', aff: -3, re: [['lian', '廚子本來就要看。看了這麼久，阿蓮才知道你喜歡什麼。'], ['lian', '明天阿蓮不看了，你自己去跟灶房說哪裡不對。……不行，你一定會說「都好」。']] },
        { t: '因為我知道妳還留了一份。', aff: 3, re: [['lian', '……被你發現了。'], ['lian', '那一份在蒸籠裡溫著。下次你還是照以前那樣吃，最後一口才是最好吃的。']] },
      ],
      love: { say: [['lian', '{P}，你今天先把最喜歡的那盤菜吃掉了。'], ['lian', '我在灶房門口看到，心裡跳了一下，還以為你吃膩了阿蓮的菜。']] } },
    { say: [['lian', '今天收工以後，我第一次坐在桌子邊，把一碗飯好好吃完。'], ['lian', '以前在別人的飯鋪，都是站在灶邊扒幾口剩菜。習慣了，一直改不掉。']],
      opts: [
        { t: '剩菜涼了，吃了會胃痛。', aff: 1, re: [['lian', '嗯，我知道。'], ['lian', '所以今天的飯是熱的。鍋底那一勺我留給自己，沒有讓給鐵山大哥。']] },
        { t: '以後打烊，我陪妳坐下來吃。', aff: 3, re: [['lian', '……真的嗎？'], ['lian', '那我要多擺一副碗筷。說好了，你不可以吃到一半又跑去算帳。']] },
        { t: '站著吃比較快，不是很好嗎？', aff: -3, re: [['lian', '快是快。'], ['lian', '可是站著吃，從來嚐不出自己做的菜是什麼味道。']] },
      ],
      love: { say: [['lian', '今天收工以後，我第一次坐在桌子邊，把一碗飯好好吃完。'], ['lian', '因為對面坐著你。以前我都是站在灶邊扒幾口剩菜的。']],
        opts: [
          { t: '那以後我的碗旁邊，就擺妳的碗。', aff: 3, re: [['lian', '……嗯。'], ['lian', '可是你吃飯很快喔。你要等我，不可以先走。']] },
          { t: '我只是剛好餓了才坐下來。', aff: -3, re: [['lian', '那阿蓮明天也讓你剛好餓。'], ['lian', '……後天也是。你每天都會剛好餓。']] },
          { t: '飯涼了沒？我去熱一下。', aff: 1, re: [['lian', '還溫的。'], ['lian', '你坐著就好。灶房的東西，你一碰就亂。']] },
        ] } },
    { say: [['lian', '{P}，你眼睛比較好，幫我穿一下針好不好？'], ['lian', '掛香囊的繩子磨細了，我想換一條新的。裡面縫著許婆的字條，不能弄丟。']],
      opts: [
        { t: '穿好了。繩子要不要打兩個結？', aff: 3, re: [['lian', '你打的結比我的還整齊。'], ['lian', '……這樣爹說的話，就跟得更緊了。']] },
        { t: '來，針給我。', aff: 1, re: [['lian', '謝謝。'], ['lian', '晚上燈暗，我對了好久都對不準。在灶房看久了火，眼睛就會花。']] },
        { t: '一張字條而已，再抄一張就好。', aff: -3, re: [['lian', '那是許婆親手寫的。'], ['lian', '字是歪的，可是每一筆都是真的。抄出來的就不是了。']] },
      ],
      love: { say: [['lian', '{P}，幫我穿一下針好不好？掛香囊的繩子磨細了，我想換一條。'], ['lian', '新繩子我挑了兩種顏色，你幫我選一條。']],
        opts: [
          { t: '哪一條都好。', aff: -3, re: [['lian', '又是「都好」。'], ['lian', '那我選黃綠色的，就是放太久的青菜那個顏色。每天戴在你面前晃。']] },
          { t: '妳喜歡哪一條？', aff: 1, re: [['lian', '我是想聽你說呀。'], ['lian', '……算了，我挑那條紅的。']] },
          { t: '紅的，妳戴紅色好看。', aff: 3, re: [['lian', '真、真的？'], ['lian', '……那就紅的。以後別人問我為什麼換繩子，我就說是{P}選的。']] },
        ] } },
    { say: [['lian', '你叔父當年在橋邊看到我，是因為我用一把借來的鈍刀，把蘿蔔切得可以透光。'], ['lian', '今天你切的那一盤蘿蔔片，有一片我拿起來對著燈看，也透光了。']],
      opts: [
        { t: '只有一片？', aff: 1, re: [['lian', '一片就很厲害了。'], ['lian', '我剛開始學的時候，切了一整個月才有一片。']] },
        { t: '透光又怎樣？客人又不會拿去照。', aff: -3, re: [['lian', '……客人不會照，可是吃得出來。'], ['lian', '切得越薄，醬汁越吃得進去。這是我爹教我的第一件事。']] },
        { t: '是妳教得好。我還差得遠。', aff: 3, re: [['lian', '是你肯每天站在砧板前面切半個時辰，才切得出來的。'], ['lian', '明天開始，阿蓮教你切絲。']] },
      ],
      love: { say: [['lian', '你叔父當年在橋邊看到我，是因為我用一把借來的鈍刀，把蘿蔔切得可以透光。'], ['lian', '今天你切的那盤蘿蔔片，我偷偷留了一片透光的，夾在食譜裡了。']],
        opts: [
          { t: '夾在食譜裡？會不會爛掉？', aff: 1, re: [['lian', '我先曬乾了才夾的。'], ['lian', '現在薄薄的一片，像書籤一樣。']] },
          { t: '那我切的第一片，就送給妳了。', aff: 3, re: [['lian', '嗯，收下了。'], ['lian', '等你切得比我好，我再切一片送給你。……不過還要很久很久喔。']] },
          { t: '一片蘿蔔也要留？', aff: -3, re: [['lian', '阿蓮想留，就是想留。'], ['lian', '那一頁剛好是紅燒肉。你再笑，明天就只有蘿蔔可以吃。']] },
        ] } },
    { say: [['lian', '{P}，我今天嚐青苗煮的湯，嚐完皺了一下眉頭。'], ['lian', '青苗馬上就不說話了。我那時候才發現，我皺眉的樣子跟我爹一模一樣。']],
      opts: [
        { t: '湯是不是很難喝？', aff: 1, re: [['lian', '鹽放了兩次。'], ['lian', '可是火候抓得很好，我後來才想到應該先說這一句。']] },
        { t: '那妳就把妳爹沒說的那句好吃補上。', aff: 3, re: [['lian', '……嗯。'], ['lian', '我剛才已經去跟她說了，說她的火候比我第一次煮的還好。她高興得把剩下的湯全喝光了。']] },
        { t: '嚴一點才教得出好徒弟。', aff: -3, re: [['lian', '我爹就是這樣想的。'], ['lian', '可是我被他嚴了十幾年，到現在還在等他點一次頭。']] },
      ],
      love: { say: [['lian', '{P}，我今天嚐青苗煮的湯，皺了一下眉頭，她馬上就不說話了。'], ['lian', '我才發現我皺眉的樣子跟我爹一模一樣。……你以後要是看到我這樣，要提醒我喔。']] } },
    { say: [['lian', '{P}，你不要一直看我的手啦。'], ['lian', '廚子的手就是這樣，刀繭、燙疤，天冷了還會裂開。']],
      opts: [
        { t: '裂開的地方，擦藥了嗎？', aff: 1, re: [['lian', '擦了豬油。'], ['lian', '灶房裡什麼都有，就是沒有藥膏。']] },
        { t: '手粗成這樣，不像姑娘家的手。', aff: -3, re: [['lian', '……我知道。'], ['lian', '可是這雙手要是細了，客棧就沒有飯吃了。']] },
        { t: '這雙手餵飽了整間客棧。', aff: 3, re: [['lian', '……說得好像很了不起一樣。'], ['lian', '不過，我很喜歡這雙手。我爹的手也是這樣的。']] },
      ],
      love: { say: [['lian', '{P}，你不要一直看我的手啦。都是刀繭跟燙疤。'], ['lian', '……你、你牽著做什麼？我剛摸過蔥，還有味道。']],
        opts: [
          { t: '有蔥味的手，我也牽。', aff: 3, re: [['lian', '……真是的。'], ['lian', '那你牽好喔。我數到一百，你才准放開。']] },
          { t: '手好冰，妳去烤一下火。', aff: 1, re: [['lian', '灶房的火剛熄。'], ['lian', '……你牽著，就不冰了。']] },
          { t: '真的有蔥味，我去洗手。', aff: -3, re: [['lian', '不准去洗。'], ['lian', '……你聞久一點，就聞不出來了。阿蓮就是這樣的。']] },
        ] } },
    { say: [['lian', '我想把林家的菜，還有來客棧以後想出來的菜，重新寫成一本食譜。'], ['lian', '燒掉的那半本補不回來，那就寫一本新的。']],
      opts: [
        { t: '第一頁寫千絲豆腐吧。', aff: 3, re: [['lian', '我也是這樣想的！'], ['lian', '還要寫清楚，一塊豆腐切一千根，放進水裡不准斷。以後誰想在這個灶房掌勺，都要先過這一關。']] },
        { t: '寫完要賣多少錢一本？', aff: -3, re: [['lian', '這是不賣的。'], ['lian', '林家的食譜，從來都只傳給自己家灶房的人。']] },
        { t: '妳的字寫得好看嗎？', aff: 1, re: [['lian', '……不好看。'], ['lian', '可是我爺爺的字也不好看，還不是寫了一整本。']] },
      ],
      love: { say: [['lian', '我想把林家的菜，還有來客棧以後想出來的菜，重新寫成一本食譜。'], ['lian', '最後幾頁，我想留給你最喜歡的那幾道。']],
        opts: [
          { t: '我喜歡的不就是紅燒肉？', aff: 1, re: [['lian', '還有桃花糕、百花豆腐、醉雞……'], ['lian', '你自己都不知道你喜歡什麼，只有阿蓮知道。']] },
          { t: '那要寫很多頁，我喜歡的太多了。', aff: 3, re: [['lian', '那我就一道一道寫。'], ['lian', '反正以後的日子還很長，可以慢慢寫。寫不完也沒關係。']] },
          { t: '食譜幹嘛寫我？', aff: -3, re: [['lian', '不寫清楚，以後別人照著做，就不知道這道菜是為了誰才少放半匙鹽的。'], ['lian', '……好了，寫下去了，擦不掉了。']] },
        ] } },
    { say: [['lian', '{P}，宵夜。是千絲豆腐羹，用我爹那把刀切的。'], ['lian', '……今天斷了兩根。先說好，你不准笑。']],
      opts: [
        { t: '看不出來哪裡斷了。', aff: 1, re: [['lian', '在這裡，還有這裡。'], ['lian', '你看不出來也好，那就當作沒有斷。']] },
        { t: '斷掉的兩根給我，整根的留給妳。', aff: 3, re: [['lian', '噗。'], ['lian', '斷掉的我早就撈起來吃了。你那一碗，每一根都是好的。']] },
        { t: '上次不是一根都沒斷？', aff: -3, re: [['lian', '……你答應過我，不會拿那天來笑我的。'], ['lian', '明天的紅燒肉，沒有你的份。']] },
      ],
      love: { say: [['lian', '{P}，宵夜。千絲豆腐羹，用我爹那把刀切的。今天斷了兩根，你不准笑。'], ['lian', '……我切的時候一直在想，這碗是要給你吃的，手就抖了一下。']] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['lian', '{P}，灶房那隻白貓最近胖了好多。'], ['lian', '牠每天晚上都睡在刀架下面那一格，就是我爹那把刀的正下方。']],
      opts: [
        { t: '牠在替妳爹守著刀。', aff: 3, re: [['lian', '……我也是這樣想的。'], ['lian', '所以阿蓮每天多給牠半條小魚乾，當作守夜的工錢。']] },
        { t: '是不是小魚乾餵太多了？', aff: 1, re: [['lian', '可能喔。'], ['lian', '牠一看到我拿碗，就跑過來蹭我的腳。我實在狠不下心。']] },
        { t: '刀架下面，不怕刀掉下來？', aff: -3, re: [['lian', '刀插得很牢的。'], ['lian', '……不過你這樣一說，我明天還是在旁邊替牠鋪個新窩好了。']] },
      ],
      love: { say: [['lian', '{P}，灶房那隻白貓最近胖了好多。'], ['lian', '牠以前睡刀架下面，這幾天都跑去睡你房門口。……大概是跟我一樣，想離你近一點。']],
        opts: [
          { t: '跟妳一樣？', aff: 3, re: [['lian', '……我、我說溜嘴了。'], ['lian', '你就當沒聽到。……不准笑。']] },
          { t: '那我房門口也替牠鋪塊布。', aff: 1, re: [['lian', '好呀，阿蓮明天拿一塊舊布過去。'], ['lian', '你半夜出門的時候，小心不要踩到牠。']] },
          { t: '原來是牠半夜在抓我的門。', aff: -3, re: [['lian', '抓門？'], ['lian', '……那可能不是牠。我、我只是去看看你睡了沒有。']] },
        ] } },
    { say: [['lian', '{P}，手伸出來。'], ['lian', '這是麥芽糖。阿蓮圍裙口袋裡一直放著兩顆，看你忙到忘了吃飯，就塞一顆給你。']],
      opts: [
        { t: '那另一顆呢？', aff: 1, re: [['lian', '另一顆是阿蓮自己的。'], ['lian', '……好啦，給你。我本來就是兩顆都要給你的。']] },
        { t: '原來妳一直帶著。', aff: 3, re: [['lian', '嗯，從你第一次忙到忘了吃午飯那天就開始帶了。'], ['lian', '至少你忙的時候，嘴裡還有一點甜的。']] },
        { t: '我又不是小孩子。', aff: -3, re: [['lian', '不是小孩子，就不能吃糖嗎？'], ['lian', '那我給青苗好了。……騙你的，拿去。']] },
      ],
      love: { say: [['lian', '{P}，手伸出來。這是麥芽糖。'], ['lian', '阿蓮圍裙口袋裡一直放著兩顆。以前是怕你餓，現在……是想看你吃糖的時候笑一下。']] } },
    { say: [['lian', '{P}，我想學記帳。'], ['lian', '灶房每天用了多少米、多少油，我想自己記。白墨說，要先學會打算盤。']],
      opts: [
        { t: '灶房的帳，記得清楚嗎？', aff: 1, re: [['lian', '記得清楚呀。'], ['lian', '哪一罈醬油剩多少，阿蓮閉著眼睛都知道。只是要寫下來，就不會寫了。']] },
        { t: '白墨教得比較好吧。', aff: -3, re: [['lian', '可是{她|他}一皺眉，我就跟看到我爹一樣，什麼都記不住。'], ['lian', '你教我嘛。你打錯的時候，會自己笑出來，我就不怕了。']] },
        { t: '我教妳，從一加一開始。', aff: 3, re: [['lian', '一加一阿蓮會啦！'], ['lian', '……不過你教的話，我會學得比較認真。']] },
      ],
      love: { say: [['lian', '{P}，我想學記帳，灶房的帳我想自己記。'], ['lian', '以後你在帳房，我在灶房，兩本帳對得起來，就不用你一個人熬夜了。']] } },
    { say: [['lian', '{P}，我想寄一罈醃菜給許婆。'], ['lian', '她以前在我家灶房燒火，最愛吃林家醃的芥菜。我照著記憶醃了一罈，不知道像不像。']],
      alt: [{ when: () => After171.done('lian'),   // v198：後話裡許婆來桃溪住過
        say: [['lian', '{P}，我又醃了一罈芥菜，想寄去南邊給許婆。'], ['lian', '她住在這裡的那幾天，每一頓都要配一碟，說跟林家的一樣鹹。']],
        opts: [
          { t: '路那麼遠，罈子會不會破？', aff: 1, re: [['lian', '我請鐵山大哥綁，他說走鏢的結，翻車都不會掉。'], ['lian', '只是醃菜會不會在路上就醃過頭了……']] },
          { t: '醃菜南邊應該也買得到吧。', aff: -3, re: [['lian', '買得到是買得到。'], ['lian', '可是買不到林家的味道。……許婆一聞就會知道是我。']] },
          { t: '再附一封信，問她眼睛好一點沒有。', aff: 3, re: [['lian', '嗯。'], ['lian', '她看不清楚，信是別人念給她聽的。我寫短一點，讓她可以多聽幾遍。']] },
        ],
        love: { say: [['lian', '{P}，我想寄一罈醃菜給許婆，再附一封信。'], ['lian', '許婆走之前拉著我的手，說那個掌櫃很可靠。……我在信上寫了，她沒有看錯。']],
          opts: [
            { t: '那我也寫幾句，讓許婆放心。', aff: 3, re: [['lian', '你要寫？'], ['lian', '好……那你寫在最後面。許婆聽到，一定會笑得合不攏嘴。']] },
            { t: '她眼睛看不清楚，怎麼知道我可靠？', aff: 1, re: [['lian', '她說是用聽的。你走路不急，碗也放得很輕。'], ['lian', '……許婆聽人很準的。']] },
            { t: '才寫可靠兩個字喔？', aff: -3, re: [['lian', '不、不然要寫什麼？'], ['lian', '……寫多了，許婆會一直問。阿蓮臉皮薄嘛。']] },
          ] } }],
      opts: [
        { t: '路那麼遠，罈子會不會破？', aff: 1, re: [['lian', '我請鐵山大哥綁，他說走鏢的結，翻車都不會掉。'], ['lian', '只是醃菜會不會在路上就醃過頭了……']] },
        { t: '醃菜南邊應該也買得到吧。', aff: -3, re: [['lian', '買得到是買得到。'], ['lian', '可是買不到林家的味道。……許婆一聞就會知道是我。']] },
        { t: '再附一封信，讓她知道妳過得好。', aff: 3, re: [['lian', '嗯。'], ['lian', '信我想請你幫我看一遍。許婆應該認得阿蓮的字，可是我怕寫錯字。']] },
      ],
      love: { say: [['lian', '{P}，我想寄一罈醃菜給許婆，再附一封信。'], ['lian', '信上我寫了，阿蓮現在在一間很好的客棧掌勺，身邊也有一個……很好的人。']],
        opts: [
          { t: '那我也寫幾句，讓許婆放心。', aff: 3, re: [['lian', '你要寫？'], ['lian', '好……那你寫在最後面。許婆看到，一定會笑得合不攏嘴。']] },
          { t: '很好的人，是誰啊？', aff: 1, re: [['lian', '……你明知道。'], ['lian', '不說了，我去封罈子。']] },
          { t: '才寫一個很好的人？', aff: -3, re: [['lian', '不、不然要寫什麼？'], ['lian', '……寫多了，許婆會一直問。阿蓮臉皮薄嘛。']] },
        ] } },
    { say: [['lian', '{P}，明天早上，你可以早一點起來嗎？'], ['lian', '天亮前我要熬高湯。湯滾開的那一下，整個灶房都是霧，我想讓你看一次。']],
      opts: [
        { t: '那要多早？', aff: 1, re: [['lian', '雞叫第一聲的時候。'], ['lian', '……你的臉怎麼垮下來了？']] },
        { t: '好，我一定起得來。', aff: 3, re: [['lian', '說好了喔。'], ['lian', '阿蓮會在你門口敲三下。你要是沒出來，我就再敲三下，敲到你出來為止。']] },
        { t: '湯滾開，不就是冒泡？', aff: -3, re: [['lian', '才不是只有冒泡。'], ['lian', '算了，明天天沒亮，我就去敲你的門。敲到你起來為止。']] },
      ],
      love: { say: [['lian', '{P}，明天早上，你可以早一點起來嗎？天亮前我要熬高湯。'], ['lian', '那時候整間客棧都還在睡，灶房裡只有火的聲音。……我想跟你兩個人待在那裡一下。']] } },
  ],
  qing: [
    { say: [['qing', '{P}！我的劍穗不見了！早上還掛在劍柄上的！'], ['qing', '我從屋頂找到柴房，連米缸都翻了。你有沒有看到？']],
      opts: [
        { t: '會不會被灶房那隻貓叼走了？', aff: 1, re: [['qing', '對！牠早上一直盯著我的劍穗看！'], ['qing', '我去追牠！你在這裡等我，兩息半就回來！']] },
        { t: '掉了就買一條新的吧。', aff: -3, re: [['qing', '那條是從我第一把木劍上解下來的！買不到啦！'], ['qing', '你看樓梯下面，我看門口。快點快點，不要用走的！']] },
        { t: '……它掛在{妳|你}自己的衣領後面。', aff: 3, re: [['narr', '蘇嵐伸手往後頸一摸，整個人停住了。'], ['qing', '我、我剛才翻跟斗的時候甩上去的！不准跟別人說！']] },
      ],
      love: { say: [['qing', '{P}，這條劍穗的線鬆了。是從我第一把木劍上解下來的那條。'], ['qing', '我想說……乾脆分一半出來，編成兩條。一條給我，一條給你。']],
        opts: [
          { t: '好，我那條綁在鑰匙上。', aff: 3, re: [['qing', '鑰匙？那你每天開店都會摸到。'], ['qing', '……嗯，這樣很好。我出劍的時候摸得到，你開門的時候也摸得到。']] },
          { t: '分一半，會不會變太短？', aff: 1, re: [['qing', '短一點，甩起來比較不會打到臉。'], ['qing', '……其實我被它打到過好幾次。']] },
          { t: '我又不用劍，給我做什麼？', aff: -3, re: [['qing', '不用劍就不能戴嗎！'], ['qing', '……哼，那我自己戴兩條。']] },
        ] } },
    { say: [['qing', '從山上帶下來的雲霧茶，今天泡完最後一壺了。'], ['qing', '你喝喝看。師父說這茶要等水冒小泡泡就沖，太燙會苦。']],
      opts: [
        { t: '茶就茶，哪有那麼多講究。', aff: -3, re: [['qing', '有啦！'], ['qing', '師父泡給我喝了十幾年，我一喝就知道水燙不燙。……這一壺有一點燙。']] },
        { t: '下次上山，我陪{妳|你}進山門拿。', aff: 3, re: [['qing', '上次我就是怕被留下來吃飯，才沒有進去。'], ['qing', '可是你在旁邊的話，吃完飯，我應該就捨得下山了。']] },
        { t: '好喝。山上的茶跟這裡的不一樣。', aff: 1, re: [['qing', '對吧！'], ['qing', '山上的霧比較重，葉子長得慢，所以比較香。……這是師父說的，我只會喝。']] },
      ],
      love: { say: [['qing', '從山上帶下來的雲霧茶，今天泡完最後一壺了。'], ['qing', '最後一壺，我想跟你一起喝。……在屋頂上，那裡看得到青嵐山。']],
        opts: [
          { t: '屋頂好冷，在這裡喝吧。', aff: -3, re: [['qing', '那我去把被子抱上來！'], ['qing', '裹著被子喝，就不冷了吧？你不准說在這裡喝，今天是最後一壺！']] },
          { t: '好，我帶兩個杯子上去。', aff: 1, re: [['qing', '杯子我早就放在屋頂了。'], ['qing', '你只要人上來就好。']] },
          { t: '茶喝完了，下次一起上山拿。', aff: 3, re: [['qing', '那這次，我們一起走進山門。'], ['qing', '我要跟師父說，這是……這是我現在想守著的人。']] },
        ] } },
    { say: [['qing', '{P}，我在想，「蘇」這個姓，是山下蘇家村施粥的那戶人家的姓。'], ['qing', '我吃過他們的粥，可是我連那一戶在哪裡、長什麼樣子都不知道。']],
      alt: [{ when: () => After171.done('qing'),   // v198：後話裡已經找到蘇大娘了，兩文錢穿在劍穗上
        say: [['qing', '{P}，蘇家村的大娘今天託貨郎帶話來了！'], ['qing', '她說護腰天天都有繫，還問我們冬天還擺不擺粥。']],
        opts: [
          { t: '跟她說，今年冬天我們再擺一鍋。', aff: 3, re: [['qing', '嗯！我就是這樣回的！'], ['qing', '我還說，叫她走得動的時候來坐，換我端粥給她。']] },
          { t: '她有沒有問{妳|你}過得好不好？', aff: 1, re: [['qing', '問了。'], ['qing', '我說很好，就是掌櫃一直叫我跑慢一點。']] },
          { t: '又要煮粥？米很貴的。', aff: -3, re: [['qing', '……一鍋粥又用不了多少米。'], ['qing', '餓肚子的時候有一碗熱的，跟沒有，差很多耶。']] },
        ],
        love: { say: [['qing', '{P}，我今天把那兩文錢拿下來擦了一遍，又穿回劍穗上。'], ['qing', '蘇家的人給了我一個姓跟一碗粥，雲來客棧給了我一個地方住。……那你呢？你給了我什麼？']],
          opts: [
            { t: '一碗多加辣的麵。', aff: 1, re: [['qing', '……也是啦。'], ['qing', '可是我想聽的不是這個！']] },
            { t: '給了{妳|你}一個不用再一個人的地方。', aff: 3, re: [['qing', '……'], ['qing', '你這個人，每次都說得這麼準。害我都不知道要怎麼接。']] },
            { t: '給了{妳|你}三百文的債。', aff: -3, re: [['qing', '那是我欠你的！而且我早就還完了！'], ['qing', '你這個人，一點都不懂氣氛。']] },
          ] } }],
      opts: [
        { t: '{妳|你}一說「我姓蘇」，就是在謝他們了。', aff: 3, re: [['qing', '……是這樣嗎？'], ['qing', '那我以後跟客人報名字，要報得大聲一點。']] },
        { t: '找一天去村裡問問看？', aff: 1, re: [['qing', '十九年了，村裡的人可能都搬走了。'], ['qing', '……不過問問看也好。問不到，我就在村口吃一碗粥再回來。']] },
        { t: '姓什麼又不重要。', aff: -3, re: [['qing', '對你來說不重要啦。'], ['qing', '我小時候，就只有這個姓跟那把木劍。']] },
      ],
      love: { say: [['qing', '{P}，我在想，「蘇」這個姓，是山下蘇家村施粥的那戶人家的姓。'], ['qing', '那戶人家給了我一個姓，雲來客棧給了我一個地方住。……那你呢？你給了我什麼？']],
        opts: [
          { t: '一碗多加辣的麵。', aff: 1, re: [['qing', '……也是啦。'], ['qing', '可是我想聽的不是這個！']] },
          { t: '給了{妳|你}一個不用再一個人的地方。', aff: 3, re: [['qing', '……'], ['qing', '你這個人，每次都說得這麼準。害我都不知道要怎麼接。']] },
          { t: '給了{妳|你}三百文的債。', aff: -3, re: [['qing', '那是我欠你的！而且我早就還完了！'], ['qing', '重來！你想好再說，這次不准提到錢！']] },
        ] } },
    { say: [['qing', '{P}，我今天終於知道你哪裡不對了。'], ['qing', '你每次出劍，最後那一下都會閉眼睛。']],
      opts: [
        { t: '我自己都沒發現。', aff: 1, re: [['qing', '你當然沒發現，你眼睛閉著嘛。'], ['qing', '明天我在你面前放一顆蘋果，你出劍的時候盯著它看。']] },
        { t: '反正我又不靠劍吃飯。', aff: -3, re: [['qing', '那你學了半天是學好玩的嗎！'], ['qing', '……我每天晚上自己想招，想到半夜才教你的耶。']] },
        { t: '因為怕刺到{妳|你}。', aff: 3, re: [['qing', '你刺得到我才怪！'], ['qing', '……不過你會怕，表示你知道劍要收。這一點，你比我當年強。我當年砍壞了師父的椅子。']] },
      ],
      love: { say: [['qing', '{P}，我今天終於知道你哪裡不對了。你每次出劍，最後那一下都會閉眼睛。'], ['qing', '明天開始，你出劍的時候看著我。不准看別的地方。']],
        opts: [
          { t: '看著{妳|你}，我會分心。', aff: 3, re: [['qing', '分、分什麼心啦！'], ['qing', '……那你就多練幾次，練到看著我也不會分心。']] },
          { t: '好，我盡量。', aff: 1, re: [['qing', '不是盡量，是一定。'], ['qing', '劍修的眼睛，要一直看著自己要守的東西。']] },
          { t: '我閉眼也刺得中啊。', aff: -3, re: [['qing', '你剛剛刺中的是曬衣架。'], ['qing', '阿蓮的圍裙被你戳了一個洞，你自己去跟她說。']] },
        ] } },
    { say: [['qing', '{P}，今天跟你去鎮上買菜的時候，我發現一件事。'], ['qing', '我跑在前面，跑一跑就會停下來等你。等了十幾次，菜都差點買不到了。']],
      opts: [
        { t: '那{妳|你}自己去買不就好了。', aff: -3, re: [['qing', '我一個人去當然比較快！'], ['qing', '可是一個人去……又不好玩。']] },
        { t: '可是{妳|你}每次都有停下來等。', aff: 3, re: [['qing', '……因為回頭看不到你，我會緊張啊。'], ['qing', '以前在山上，只要跑第一就好。現在跑太前面，後面一個人都沒有，就一點都不好玩了。']] },
        { t: '下次我走快一點。', aff: 1, re: [['qing', '你再怎麼走快也跟不上我。'], ['qing', '算了，我慢一點好了。']] },
      ],
      love: { say: [['qing', '{P}，今天跟你去鎮上買菜，我一直走在你旁邊，一次都沒有跑。'], ['qing', '我以前最討厭走路了，覺得慢吞吞的。可是跟你一起……好像慢一點也不錯。']],
        opts: [
          { t: '那以後我們都慢慢走。', aff: 3, re: [['qing', '嗯！'], ['qing', '不過要是有人在後面追我們，我還是會拉著你跑喔。']] },
          { t: '是因為菜很重吧？', aff: -3, re: [['qing', '菜我一隻手就提得動！'], ['qing', '你這個人，真的很會把話說死。']] },
          { t: '{妳|你}走路的樣子很少見。', aff: 1, re: [['qing', '對吧，連我師兄都沒看過。'], ['qing', '……只有你看過。']] },
        ] } },
    { say: [['qing', '{P}，我最近常常想起劍試那天。'], ['qing', '下台的時候，師姊對我點了一下頭。我以前從來沒看過她對誰點頭。']],
      opts: [
        { t: '那是師姊在謝{妳|你}上次收了劍。', aff: 3, re: [['qing', '……你也這樣覺得？'], ['qing', '我一直不敢這樣想，怕是我自己想太多。現在你也這樣說，那就一定是了。']] },
        { t: '輸了半招，還是有點可惜吧？', aff: 1, re: [['qing', '有一點點。'], ['qing', '可是師父說那一劍收得穩。贏不贏沒那麼要緊，我比較想聽這一句。']] },
        { t: '點頭可能只是在打招呼。', aff: -3, re: [['qing', '師姊才不跟人打招呼！她在山上走路，連師父叫她，她都只嗯一聲！'], ['qing', '她對我點頭耶，點這麼深！你看，是這樣！']] },
      ],
      love: { say: [['qing', '{P}，我最近常常想起劍試那天。下台的時候，師姊對我點了一下頭。'], ['qing', '那時候我第一個想到的，是趕快回來跟你說。我連飯都沒吃就下山了。']],
        opts: [
          { t: '難怪{妳|你}那天一進門就喊餓。', aff: 1, re: [['qing', '對啊！我跑了一整天耶。'], ['qing', '那天那碗麵，是我這輩子吃過最好吃的一碗。']] },
          { t: '師姊點頭，{妳|你}就高興成這樣？', aff: -3, re: [['qing', '不只是因為師姊啦。'], ['qing', '……是因為可以回來跟你說。這你都聽不懂。']] },
          { t: '我那天在門口等了一整個傍晚。', aff: 3, re: [['qing', '真的假的？'], ['qing', '……難怪我一到門口，就看到你站在那裡。我還以為是剛好。']] },
        ] } },
    { say: [['qing', '{P}，你先去睡。今天那兩個喝醉的客人說話很大聲，我守一下門。'], ['qing', '我已經不會像上次那樣靠著門板睡著了。……應該不會。']],
      opts: [
        { t: '鐵山大哥睡得淺，有動靜他會醒。', aff: 1, re: [['qing', '我知道，可是鐵山大哥一醒，就是拎著棍子衝出來。'], ['qing', '我先守著，比較不會把客人嚇壞。']] },
        { t: '我陪{妳|你}守前半夜。', aff: 3, re: [['qing', '那你坐這邊，靠牆比較不冷。'], ['qing', '……後半夜你一定要去睡喔。你明天還要算帳，我只要跑堂就好。']] },
        { t: '醉漢而已，{妳|你}想太多了。', aff: -3, re: [['qing', '想太多總比想太少好。'], ['qing', '師父說，等東西被打壞了才出劍，就太晚了。']] },
      ],
      love: { say: [['qing', '{P}，你先去睡。今天那兩個喝醉的客人說話很大聲，我守一下門。'], ['qing', '……你要是睡不著，可以坐過來。板凳很長，坐兩個人剛好。']],
        opts: [
          { t: '那我先去睡了，晚安。', aff: -3, re: [['qing', '等一下！你、你就這樣去睡了？'], ['qing', '……好啦，你睡。那你把枕頭留一個給我，板凳很硬。']] },
          { t: '那我坐過去了。', aff: 1, re: [['qing', '嗯。'], ['qing', '你、你不要坐那麼近啦。……好啦，這樣也可以。']] },
          { t: '{妳|你}的肩膀借我靠一下。', aff: 3, re: [['qing', '……靠吧。'], ['qing', '我的肩膀很穩的。你睡著了，我也不會動。']] },
        ] } },
    { say: [['qing', '{P}，這碗麵是客人點錯的，阿蓮說給你吃！'], ['qing', '我端過來的時候，順手幫你加了一點辣椒。']],
      opts: [
        { t: '……這叫一點？整碗都是紅的。', aff: 1, re: [['qing', '有嗎？我覺得剛剛好啊。'], ['qing', '等一下，你先不要說話！我去拿水！']] },
        { t: '我比較想吃不辣的。', aff: -3, re: [['qing', '不辣的要怎麼吃？那不是跟山上的飯一樣嗎！'], ['qing', '好啦，我去跟阿蓮換一碗。這碗我吃，不會浪費的。……好了，吃完了！']] },
        { t: '辣得剛好，湯也沒灑。', aff: 3, re: [['qing', '對吧！我從灶房端過來，一滴都沒有灑。'], ['qing', '辣椒也是我挑的。兩樣都算我的功勞！']] },
      ],
      love: { say: [['qing', '{P}，這碗麵是我煮的！阿蓮教了我三個晚上。'], ['qing', '我想說，以後你忙到半夜的時候，我也可以煮一碗給你。……你吃吃看。']],
        opts: [
          { t: '好吃。以後半夜就靠{妳|你}了。', aff: 3, re: [['qing', '包在我身上！'], ['qing', '不過我只會煮這一種麵。你要是吃膩了，就……就忍耐一下。']] },
          { t: '湯有點淡。', aff: 1, re: [['qing', '淡？我怕你吃不了辣，連鹽都放少了。'], ['qing', '下次我先嚐過再端過來。']] },
          { t: '我還是吃阿蓮煮的就好。', aff: -3, re: [['qing', '好啊，那你去叫阿蓮起床煮啊！'], ['qing', '……你真的要去？坐下啦！你先吃一口，一口就好！']] },
        ] } },
    { say: [['qing', '{P}，我又想到一招新的劍招了！'], ['qing', '是擦桌子的時候想到的。抹布從這頭擦到那頭，中間不停，可是每個碗都要繞過去。']],
      opts: [
        { t: '這招叫什麼名字？', aff: 3, re: [['qing', '叫「一抹八碗」！'], ['qing', '你不准笑！上次那招「三碗辣麵不灑湯」，鐵山大哥也說很威風。']] },
        { t: '又是跑堂學來的？', aff: 1, re: [['qing', '跑堂學來的怎樣！'], ['qing', '我在山上練了十幾年都想不通的東西，在這裡擦桌子就想通了。師父應該叫大家都來擦桌子！']] },
        { t: '擦桌子跟劍有什麼關係？', aff: -3, re: [['qing', '關係可大了！'], ['qing', '……算了，跟你說你也不懂。我自己去後院練。']] },
      ],
      love: { say: [['qing', '{P}，我又想到一招新的劍招了！是擦桌子的時候想到的。'], ['qing', '抹布擦過去，每個碗都要繞開。劍也一樣，要繞開身後的人，只打前面的人。'], ['qing', '這一招是專門想來護著你的。']],
        opts: [
          { t: '那這招要叫什麼？', aff: 1, re: [['qing', '還沒想好。'], ['qing', '……要不然你取？你取的名字，我一定用。']] },
          { t: '那我就站在{妳|你}身後。', aff: 3, re: [['qing', '對，站好不要亂跑。'], ['qing', '只要你在我後面，這一招就不會亂。']] },
          { t: '我自己也會一點劍啊。', aff: -3, re: [['qing', '你那一點，是閉著眼睛的那一點。'], ['qing', '……好啦，你也有進步。可是讓我護一下會怎樣嘛。']] },
        ] } },
    { say: [['qing', '{P}，我把那兩截木劍用紅繩綁起來，掛在床頭了。'], ['qing', '每天早上起來，第一眼就看到「平安」兩個字。']],
      opts: [
        { t: '掛在床頭，不怕掉下來砸到頭？', aff: 1, re: [['qing', '我綁了三圈！'], ['qing', '……好啦，昨天晚上掉下來一次。我再多綁兩圈。']] },
        { t: '那{妳|你}每次出門，我都說一聲平安。', aff: 3, re: [['qing', '……好。'], ['qing', '那我回來的時候也要跟你說，我平安回來了。說好了喔，一次都不能漏。']] },
        { t: '小孩子的木劍，還掛床頭？', aff: -3, re: [['qing', '它才不是小孩子的木劍！我五歲就拿著它打贏了一隻鵝！'], ['qing', '……你不准再這樣說。說一次，明天就多跑一圈。']] },
      ],
      love: { say: [['qing', '{P}，我把那兩截木劍用紅繩綁起來，掛在床頭了。'], ['qing', '把我放在山門口的人，只希望我平安。現在換我希望一個人平安了。']],
        opts: [
          { t: '我會平安的。{妳|你}也是。', aff: 3, re: [['qing', '嗯。'], ['qing', '我們兩個都要平安。誰先受傷，誰就要請對方吃一個月的辣麵。']] },
          { t: '是師父嗎？', aff: -3, re: [['qing', '師父睡得比我還早，他平安得很！'], ['qing', '你再猜一次。再猜錯，我就要跟你比腕力了。']] },
          { t: '那我得少熬幾次夜了。', aff: 1, re: [['qing', '對！你昨天又算帳算到三更。'], ['qing', '我在屋頂上都看到帳房的燈還亮著。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['qing', '{P}，我在寫信。……寫給師父的。'], ['qing', '以前師兄弟都有家書，只有我沒有。現在換我寫了，可是我不知道第一句要寫什麼。']],
      opts: [
        { t: '就寫「師父，我在客棧過得很好」。', aff: 3, re: [['qing', '……這樣就好了嗎？'], ['qing', '嗯，師父一定最想看這一句。後面我再寫，這裡的辣椒比山上的辣十倍。']] },
        { t: '寫「師父，我錢還完了」？', aff: 1, re: [['qing', '錢早就還完了啦！'], ['qing', '……不過師父可能還不知道。好，寫在第二句。']] },
        { t: '師父會不會嫌{妳|你}字醜？', aff: -3, re: [['qing', '會。'], ['qing', '師父以前就說，我的劍很快，字很醜。……那我寫慢一點好了。']] },
      ],
      love: { say: [['qing', '{P}，我在寫信給師父。以前師兄弟都有家書，只有我沒有。'], ['qing', '我想在信裡提到你……可是要怎麼寫，師父才不會馬上衝下山來看？']],
        opts: [
          { t: '不要寫，下次我們一起上山說。', aff: 1, re: [['qing', '那師父一定會留我們吃飯……'], ['qing', '這次我就吃了，不跑了。你記得帶辣椒，山上的菜真的一點味道都沒有。']] },
          { t: '就寫「有一個人，在照顧我」。', aff: 3, re: [['qing', '誰照顧誰啊，是我在照顧你吧！'], ['qing', '……好啦，互相照顧。我就這樣寫。']] },
          { t: '師父衝下山，我就請他吃飯。', aff: -3, re: [['qing', '你不知道師父有多凶！'], ['qing', '他一看到你，會先叫你接他三劍。……我還是先別寫好了。']] },
        ] } },
    { say: [['qing', '{P}，明天開始，我教你身法！'], ['qing', '劍你學了，腳步也要跟上。第一天先從後院跑十圈開始。']],
      opts: [
        { t: '十圈？我跑完就不用開店了。', aff: 1, re: [['qing', '那就五圈。'], ['qing', '……三圈，不能再少了。']] },
        { t: '我走路就好，跑步交給{妳|你}。', aff: -3, re: [['qing', '不行！'], ['qing', '哪天有什麼東西追你，我又剛好不在，你怎麼辦？……所以一定要學。']] },
        { t: '好，{妳|你}跑前面，我追。', aff: 3, re: [['qing', '你追得到才怪！'], ['qing', '不過我會跑慢一點，讓你一直看得到我的背影。']] },
      ],
      love: { say: [['qing', '{P}，明天開始，我教你身法！第一天先從後院跑十圈開始。'], ['qing', '以後不管去哪裡，你都要跟得上我。……不是，我是說，我想要你跟得上。']] } },
    { say: [['qing', '{P}，你看我窗台上這盆！'], ['qing', '是青苗給我的辣椒苗。我每天澆水，今天結了第一顆，紅通通的。']],
      opts: [
        { t: '第一顆要怎麼吃？', aff: 1, re: [['qing', '捨不得吃！'], ['qing', '我要等它結滿一盆，再一口氣做一大碗辣醬。']] },
        { t: '{妳|你}自己種的，一定特別辣。', aff: 3, re: [['qing', '對吧！'], ['qing', '青苗說辣椒會照種的人的脾氣長，所以這盆一定是全鎮最辣的。']] },
        { t: '那以後後院的辣椒就不會少了。', aff: -3, re: [['qing', '那件事已經過去了啦！'], ['qing', '我現在有自己的了！……青苗昨天還是把後院那幾棵數了一遍，一直看我。']] },
      ],
      love: { say: [['qing', '{P}，你看我窗台上這盆辣椒，是青苗給的苗。今天結了第一顆。'], ['qing', '第一顆給你。……放心，我挑的是最小的，應該不會太辣。']],
        opts: [
          { t: '最小的反而最辣吧？', aff: -3, re: [['qing', '真的嗎？'], ['qing', '……那、那我換一顆大的給你。']] },
          { t: '（咬一口）……好辣！', aff: 1, re: [['qing', '噗！'], ['qing', '你的臉比辣椒還紅了。我去拿水！']] },
          { t: '{妳|你}種的第一顆，我收著不吃。', aff: 3, re: [['qing', '辣椒放著會乾掉喔。'], ['qing', '……乾掉也好，就一直放著。下次結的，你再吃。']] },
        ] } },
    { say: [['qing', '{P}，我不知道自己是哪一天生的。'], ['qing', '師父撿到我的那一天，就算是我的生日。每年那天，師父會多給我一個饅頭。']],
      opts: [
        { t: '那來客棧的那天，也算一個。', aff: 3, re: [['qing', '一年過兩次？'], ['qing', '……好啊！那天你也要多給我一個饅頭。不對，要一碗辣麵。']] },
        { t: '只多一個饅頭？', aff: 1, re: [['qing', '山上的饅頭很大的！'], ['qing', '而且師父會親手蒸，比平常的甜一點。我每年都很期待。']] },
        { t: '那就隨便挑一天吧。', aff: -3, re: [['qing', '那我要挑一個有燒雞的日子！'], ['qing', '……算了，我還是照師父那天過。換了日子，師父的饅頭就不知道要給誰了。']] },
      ],
      love: { say: [['qing', '{P}，我不知道自己是哪一天生的。師父撿到我的那一天，就算我的生日。'], ['qing', '可是我現在覺得，遇到你的那一天，好像也應該算一個。']],
        opts: [
          { t: '那天要怎麼過？', aff: 1, re: [['qing', '吃一碗辣麵。'], ['qing', '然後……然後你陪我在屋頂上坐到天亮。這樣就好。']] },
          { t: '那天我記著，到了就跟{妳|你}說。', aff: 3, re: [['qing', '嗯，你要記得喔。'], ['qing', '我怕我只記得那個花瓶。']] },
          { t: '一年過兩次生日，太貪心了。', aff: -3, re: [['qing', '貪心又怎樣！'], ['qing', '……好啦，那就合在一起過。兩個饅頭，一碗辣麵。']] },
        ] } },
    { say: [['qing', '{P}，我剛剛是不是在屋頂上睡著了？'], ['qing', '我本來要等天亮練劍的，結果數星星數到一半……你為什麼不叫醒我！']],
      opts: [
        { t: '屋頂上睡，不怕滾下去？', aff: 1, re: [['qing', '我睡覺很安分的！'], ['qing', '……好啦，醒來的時候，我的一隻腳已經掛在屋簷外面了。']] },
        { t: '我在旁邊看了好一陣子。', aff: -3, re: [['qing', '你、你在旁邊看了那麼久？我睡覺有沒有流口水？'], ['qing', '有也不准說！']] },
        { t: '看{妳|你}睡得好熟，捨不得叫。', aff: 3, re: [['qing', '……有什麼好捨不得的啦。'], ['qing', '下次要叫我。我睡著的時候，萬一有人來鬧事怎麼辦？']] },
      ],
      love: { say: [['qing', '{P}，我剛剛是不是在屋頂上睡著了？'], ['qing', '……還有，我身上這件外衣是你的吧。你蓋的？']],
        opts: [
          { t: '那件我找了半天。', aff: -3, re: [['qing', '啊，對不起！'], ['qing', '我現在就還你……可是好暖，再讓我穿一下下就好。']] },
          { t: '怕{妳|你}著涼。', aff: 3, re: [['qing', '……嗯。'], ['qing', '外衣我先不還你了。等我洗乾淨、曬好了，再還你。']] },
          { t: '屋頂上睡，不怕滾下去？', aff: 1, re: [['qing', '你先回答外衣的事啦！'], ['qing', '……算了，我知道是你。']] },
        ] } },
  ],
  mo: [
    { say: [['mo', '{P}，今天的帳是你記的吧？'], ['mo', '在下從頭對到尾，數目一筆都沒有錯。字倒是錯了一個，把「醋」寫成了「酷」。']],
      opts: [
        { t: '至少數目沒錯。', aff: 1, re: [['mo', '是。字可以寫得醜，數目不可以錯。'], ['mo', '這是家父的話。照這句話來看，{P}算是及格了。']] },
        { t: '是{妳|你}教得好。', aff: 3, re: [['mo', '不敢當。'], ['mo', '……不過在下確實教了三個月，「醋」這個字也教過三次。明天教第四次。']] },
        { t: '一個字而已，不用改吧。', aff: -3, re: [['mo', '不改的話，明天醋商來對帳，會以為我們跟他買了一罈「酷」。'], ['mo', '在下已經改好了。']] },
      ],
      love: { say: [['mo', '{P}，今天的帳是你記的吧？數目一筆都沒有錯。'], ['mo', '只是最後一行底下，多了一句「白墨今天又熬夜」。……這個要記在帳上嗎？']],
        opts: [
          { t: '要記，明天我還要對。', aff: 3, re: [['mo', '……在下第一次被人記在帳上。'], ['mo', '那這一行就留著。在下今晚早點睡，明天讓你記一筆「白墨早睡」。']] },
          { t: '順手寫的，{妳|你}別在意。', aff: 1, re: [['mo', '在下沒有在意。'], ['mo', '……只是對到那一行的時候，算盤停了好一會兒。']] },
          { t: '寫錯地方了，我劃掉。', aff: -3, re: [['mo', '不准劃。'], ['mo', '帳本上劃掉的地方，要寫明緣由，再蓋章。……你要寫什麼緣由？']] },
        ] } },
    { say: [['mo', '{P}，帳房的算盤掉了一顆珠子。'], ['mo', '鐵山說他幫在下修好了。在下一看，他用麻繩把珠子綁回去，現在那一檔只能撥上，撥不下來。']],
      opts: [
        { t: '那一檔是十位還是百位？', aff: 1, re: [['mo', '是百位。'], ['mo', '所以今天的帳，在下每一筆都多了一百文，再一筆一筆減回來。']] },
        { t: '換一把新算盤就好。', aff: -3, re: [['mo', '新算盤要先打熟，才不會撥錯。'], ['mo', '這一把在下打熟了，閉著眼睛都知道哪一顆在哪裡。']] },
        { t: '明天我陪{妳|你}去鎮上找師傅修。', aff: 3, re: [['mo', '那就有勞了。'], ['mo', '……鐵山的麻繩，在下會留著。他綁得很用心，只是綁錯了方向。']] },
      ],
      love: { say: [['mo', '{P}，帳房的算盤掉了一顆珠子，鐵山拿麻繩綁回去，現在那一檔撥不下來。'], ['mo', '在下今天只好借你的算盤來用。……上面你常撥的那幾顆，磨得特別亮。']],
        opts: [
          { t: '我的算盤，{妳|你}用得順手嗎？', aff: 1, re: [['mo', '不太順手，你的珠子撥起來比較緊。'], ['mo', '可是在下多打了幾遍，也就習慣了。']] },
          { t: '那把就送{妳|你}，我用壞的這把。', aff: 3, re: [['mo', '這怎麼行。'], ['mo', '……那就換著用。在下打你的算盤，你打在下的算盤，看誰先打錯。']] },
          { t: '我那把很貴，小心一點。', aff: -3, re: [['mo', '在下的那把，也是用了十幾年的。'], ['mo', '這樣吧，你把你那顆磨亮的珠子數清楚，少一顆，在下賠你兩顆。']] },
        ] } },
    { say: [['mo', '{P}，在下這幾天晚上，都在灶房跟阿蓮學生火。'], ['mo', '書上寫「文火慢燉」，可是沒有寫柴要怎麼擺。上次那半根細柴，在下現在想起來還覺得丟臉。']],
      opts: [
        { t: '這次我教{妳|你}看火。', aff: 3, re: [['mo', '好。'], ['mo', '下回施粥，在下想從生火開始，自己熬完一整鍋。你在旁邊看著，在下比較安心。']] },
        { t: '學會了嗎？', aff: 1, re: [['mo', '火生得起來了，可是會一直加柴。'], ['mo', '阿蓮說，在下熬的不是粥，是鍋巴。']] },
        { t: '那一臉鍋灰，我到現在還記得。', aff: -3, re: [['mo', '那一次的事，請你忘掉。'], ['mo', '……你要是忘不掉，在下就把你算錯的那三筆帳，唸給全客棧的人聽。']] },
      ],
      love: { say: [['mo', '{P}，在下這幾天晚上，都在灶房跟阿蓮學生火。'], ['mo', '下回施粥，在下想跟你一起熬，從生火開始。……這一次，在下不會再燻得滿臉鍋灰了。']],
        opts: [
          { t: '好，我負責添柴。', aff: 1, re: [['mo', '不，柴由在下來添。'], ['mo', '你負責攪鍋。在下怕你攪兩下，又跑去招呼客人。']] },
          { t: '那我在旁邊等著看{妳|你}出糗。', aff: -3, re: [['mo', '好，那鍋灰在下分你一半。'], ['narr', '白墨伸手在灶邊抹了一把，往你臉上輕輕點了一下。'], ['mo', '……現在兩個人都出糗了。這樣比較公平。']] },
          { t: '燻黑了也沒關係，我替{妳|你}擦。', aff: 3, re: [['mo', '……你這樣說，在下反而想燻黑一次了。'], ['mo', '咳，當在下沒說。']] },
        ] } },
    { say: [['mo', '{P}，那塊碑上刻了四十二個名字，在下到現在還沒有親眼去看過。'], ['mo', '想去，又怕站在碑前面，不知道要跟家父說什麼。']],
      opts: [
        { t: '碑都立了，去不去都一樣吧。', aff: -3, re: [['mo', '對碑來說是一樣的。'], ['mo', '對在下來說不一樣。']] },
        { t: '想去的時候，我陪{妳|你}回去。', aff: 3, re: [['mo', '……多謝。'], ['mo', '那等在下想好要說的話，再請你一起走一趟。路上的帳，在下來記。']] },
        { t: '跟他說這幾年過得怎樣就好。', aff: 1, re: [['mo', '家父那個人，聽到一半就會問，數目有沒有算清楚。'], ['mo', '……那在下就從帳說起好了。']] },
      ],
      love: { say: [['mo', '{P}，那塊碑上刻了四十二個名字，在下到現在還沒有親眼去看過。'], ['mo', '在下想去一次。站在碑前面，跟家父說，在下現在有一個……一個想一直待在身邊的人。']],
        opts: [
          { t: '那個人是誰？', aff: 1, re: [['mo', '……{P}明知故問。'], ['mo', '在下不說。到了碑前面再說。']] },
          { t: '那麼遠，來回要好幾天吧。', aff: -3, re: [['mo', '是要好幾天。'], ['mo', '……在下明白，客棧走不開。當在下沒提。']] },
          { t: '那我跟{妳|你}一起去，讓他看看我。', aff: 3, re: [['mo', '……好。'], ['mo', '家父看到你，第一句大概會問你算盤打得怎麼樣。你要先練一練。']] },
        ] } },
    { say: [['mo', '{P}，傍晚那陣雨，帳房的屋頂漏水了。'], ['mo', '在下第一個搶出來的，是架子上那本青石村的舊帳。聖賢書濕了兩本，倒是沒有搶。']],
      opts: [
        { t: '書濕了還能曬乾嗎？', aff: 1, re: [['mo', '一頁一頁攤開，曬個三天就好。'], ['mo', '字會暈開一點。不過那兩本，在下早就背熟了。']] },
        { t: '聖賢書不是比較貴嗎？', aff: -3, re: [['mo', '聖賢書鋪子裡都買得到。'], ['mo', '那本帳，天底下只有一本。']] },
        { t: '明天我上去補瓦，先補帳房那塊。', aff: 3, re: [['mo', '……{P}要親自上屋頂？'], ['mo', '那在下在底下扶梯子。上次鐵山上去踩破了四片，這次只能補，不能再破了。']] },
      ],
      love: { say: [['mo', '{P}，傍晚那陣雨，帳房的屋頂漏水了。'], ['mo', '在下搶出來的有兩樣。一樣是青石村的舊帳，一樣是……你練字寫壞的那一疊紙。']],
        opts: [
          { t: '那疊紙留著做什麼？', aff: 1, re: [['mo', '留著對照。一個月前你寫的「錢」，像一隻螃蟹。'], ['mo', '現在的「錢」，像一隻站得比較好的螃蟹。']] },
          { t: '原來{妳|你}都收著。', aff: 3, re: [['mo', '……被你知道了。'], ['mo', '在下只收要緊的東西。這一疊，也算要緊。']] },
          { t: '寫壞的紙，拿去生火吧。', aff: -3, re: [['mo', '不行。'], ['mo', '……在下是說，灶房的柴已經夠了。']] },
        ] } },
    { say: [['mo', '{P}，有件事在下一直沒說。給御史大人的那封回信，在下寫了三遍才寄出去。'], ['mo', '第一遍寫的是答應，第二遍寫的是再想想，第三遍才是不去。']],
      opts: [
        { t: '幸好寄出去的是第三遍。', aff: 3, re: [['mo', '……是。'], ['mo', '前兩遍在下燒掉了。燒的時候在下就知道，自己捨不得這個帳房。']] },
        { t: '前兩遍為什麼不寄？', aff: 1, re: [['mo', '寫完一看，字是工整的，可是每一筆都在發抖。'], ['mo', '寫字不抖的那一封，才是在下的真心話。']] },
        { t: '其實去當書吏也不錯。', aff: -3, re: [['mo', '不錯是不錯，月俸也多。'], ['mo', '可是在下算過了。京城的米貴，一個人吃飯，也沒有人來搶在下的花生。']] },
      ],
      love: { say: [['mo', '{P}，給御史大人的那封回信，在下寫了三遍才寄出去。'], ['mo', '第三遍比前兩遍多了一句理由。那一句……在下不打算告訴你寫了什麼。']],
        opts: [
          { t: '那我改天去問御史大人。', aff: 1, re: [['mo', '不准去！'], ['mo', '……咳，御史大人很忙，這點小事不要去打擾他。']] },
          { t: '是不是跟我有關？', aff: 3, re: [['mo', '……'], ['mo', '在下說了不告訴你，就是不告訴你。你自己猜。']] },
          { t: '不說就算了。', aff: -3, re: [['mo', '你再問一次。'], ['mo', '……在下的意思是，問一次怎麼夠。查帳都要查兩遍的。']] },
        ] } },
    { say: [['mo', '{P}，舊的帳本寫滿了，明天要換新的一本。'], ['mo', '舊帳本的扉頁寫著那首詩。新的這一本，在下還在想要寫什麼。']],
      opts: [
        { t: '把那首詩再抄一次。', aff: 1, re: [['mo', '在下也這樣想過。'], ['mo', '可是同一首詩抄兩次，好像在偷懶。']] },
        { t: '帳本寫什麼詩，記帳就好。', aff: -3, re: [['mo', '掌櫃的不想看，那在下寫小一點，寫在摺角裡面。'], ['mo', '你哪天翻到了，不准劃掉。']] },
        { t: '寫一句{妳|你}現在最想說的話。', aff: 3, re: [['mo', '那在下就寫「帳目分明，三餐溫飽」。'], ['mo', '……很俗吧？可是這就是在下現在最想要的。']] },
      ],
      love: { say: [['mo', '{P}，舊帳本寫滿了，明天要換新的一本。'], ['mo', '新帳本的第一筆，在下想讓你來寫。字醜一點沒關係，數目不可以錯。']],
        opts: [
          { t: '寫「白墨今日陪我對帳」。', aff: 3, re: [['mo', '這種東西不能寫進帳本！'], ['mo', '……那寫在最底下，字小一點。在下就當沒看見。']] },
          { t: '第一筆要寫什麼？', aff: 1, re: [['mo', '今天的進貨。'], ['mo', '……在下本來想說點別的，可是帳本就是帳本。']] },
          { t: '{妳|你}寫就好，我字醜。', aff: -3, re: [['mo', '字醜，在下早就知道了。'], ['mo', '在下想要的不是字好看。……算了。']] },
        ] } },
    { say: [['mo', '{P}，在下這個月多記了一筆帳，不是錢的帳。'], ['mo', '你這個月有九天沒吃午飯。有三天，是到了傍晚才吃第一口。']],
      opts: [
        { t: '忙起來就忘了。', aff: 1, re: [['mo', '在下也是這樣猜的。'], ['mo', '所以明天起，午時一到，在下就來找你。帳可以晚一點對，飯不能晚一點吃。']] },
        { t: '那明天中午，{妳|你}來叫我吃。', aff: 3, re: [['mo', '好。'], ['mo', '在下會記在帳上，叫一次算一筆。月底一起跟你算。']] },
        { t: '{妳|你}連這個也記，太閒了吧。', aff: -3, re: [['mo', '在下不閒。'], ['mo', '在下是看你瘦了，才開始記的。']] },
      ],
      love: { say: [['mo', '{P}，在下這個月多記了一筆帳，不是錢的帳。你有九天沒吃午飯。'], ['mo', '從明天起，在下中午把帳本搬到你旁邊。你吃一口，在下才記一筆。']] } },
    { say: [['mo', '{P}，在下把客棧每個人的生辰，都記在帳本最後一頁了。'], ['mo', '青苗說她記不得，就寫老桃樹第一次開花那天。現在只差你一個。']],
      opts: [
        { t: '告訴{妳|你}，可是不准說出去。', aff: 3, re: [['mo', '在下的嘴，跟帳本一樣緊。'], ['mo', '……記下了。到了那天，你碗裡會多一顆蛋。別人要是問起，就說是灶房放錯了。']] },
        { t: '記這個要做什麼？', aff: 1, re: [['mo', '到了那一天，請阿蓮多煮一碗麵。'], ['mo', '這筆錢，在下已經先編進伙食帳了。']] },
        { t: '這種小事，不用記吧。', aff: -3, re: [['mo', '這怎麼是小事。過年要發紅包，漏了誰都不好看。'], ['mo', '你不說，在下就寫「不詳」，每天都給你過一次，過到你肯說為止。']] },
      ],
      love: { say: [['mo', '{P}，在下把客棧每個人的生辰，都記在帳本最後一頁了。只差你一個。'], ['mo', '你的生辰，在下不想寫在帳本上。在下想記在別的地方。']],
        opts: [
          { t: '記在哪裡？', aff: 1, re: [['mo', '……記在心裡。'], ['mo', '咳。你剛才什麼都沒聽到。在下說的是「櫃子裡」。']] },
          { t: '那我只告訴{妳|你}一個人。', aff: 3, re: [['mo', '好。'], ['mo', '那一天，在下不寫帳，也不打算盤。整天都空下來。']] },
          { t: '寫帳本上比較不會忘吧。', aff: -3, re: [['mo', '在下不會忘。'], ['mo', '……你把它跟進貨單擺在一起，那一天在下就會一直想到兩百斤白菜。']] },
        ] } },
    { say: [['mo', '{P}。……今天在下又叫錯了三次，一開口還是「掌櫃」。'], ['mo', '以前叫得太順，舌頭一時轉不過來。']],
      opts: [
        { t: '慢慢改就好。', aff: 1, re: [['mo', '是。'], ['mo', '在下打算每叫錯一次，就在帳上記一筆，罰自己一文。']] },
        { t: '那就繼續叫掌櫃，我無所謂。', aff: -3, re: [['mo', '在下有所謂。'], ['mo', '這樣好了，在下叫錯一次，就自己罰一文。……今天已經罰了三文了。']] },
        { t: '叫錯了，我也一樣會回頭。', aff: 3, re: [['mo', '……說得也是。'], ['mo', '不過在下還是要改。叫名字的時候，你回頭的樣子不一樣。']] },
      ],
      love: { say: [['mo', '{P}。今天在下跟阿蓮說話，差一點就說成「我跟{P}」，而不是「在下跟{P}」。'], ['mo', '在下讀書以後就一直這樣自稱，從來沒有說溜嘴過。']],
        opts: [
          { t: '說「我」也很好聽。', aff: 3, re: [['mo', '……是嗎。'], ['mo', '那……只有在你面前的時候，我……在下試試看。']] },
          { t: '阿蓮有聽出來嗎？', aff: 1, re: [['mo', '她笑了一下，什麼都沒說。'], ['mo', '在下覺得，她什麼都聽出來了。']] },
          { t: '讀書人說溜嘴，很好笑。', aff: -3, re: [['mo', '不准笑。'], ['mo', '你昨天算帳算到睡著，還喊了一聲「客官裡面請」，在下也沒有笑。……在下只笑了一下。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['mo', '{P}，在下有件事，想先跟你招認。'], ['mo', '在下這幾個月，晚上偷偷在寫一本話本。寫的是一間客棧的掌櫃。']],
      opts: [
        { t: '那掌櫃，是照著我寫的嗎？', aff: 3, re: [['mo', '……有幾分像。'], ['mo', '不過書裡的掌櫃，字寫得很好看。這一點，在下替你美化了。']] },
        { t: '寫完借我看。', aff: 1, re: [['mo', '還沒寫完。'], ['mo', '……寫到第二回了。掌櫃一直在櫃檯打瞌睡，故事走不下去，在下也很煩惱。']] },
        { t: '燈油費要從{妳|你}工錢扣喔。', aff: -3, re: [['mo', '在下用的是自己買的燈油，帳上寫得清清楚楚。'], ['mo', '話本裡的掌櫃倒是很大方。在下寫到這裡，自己都覺得不太像。']] },
      ],
      love: { say: [['mo', '{P}，在下有件事要招認。在下晚上偷偷在寫一本話本，寫的是一間客棧的掌櫃。'], ['mo', '寫到第三回，掌櫃身邊多了一個打算盤的人。……在下還沒想好，這兩個人最後會怎麼樣。']],
        opts: [
          { t: '寫完借我看。', aff: 1, re: [['mo', '不行。'], ['mo', '至少……寫完最後一回之前不行。']] },
          { t: '那就讓他們一直待在客棧吧。', aff: 3, re: [['mo', '……在下也是這樣想的。'], ['mo', '只是這樣寫，看書的人會不會覺得太平淡？……算了，平淡就平淡，在下喜歡。']] },
          { t: '打算盤的人，是{妳|你}自己？', aff: -3, re: [['mo', '你、你怎麼可以直接說出來！'], ['mo', '在下要重寫了。']] },
        ] } },
    { say: [['mo', '{P}，這枝筆給你。'], ['mo', '家父教在下記帳的第一天，也送了在下一枝筆。在下想，也該輪到在下送人了。']],
      opts: [
        { t: '筆桿上刻了字？', aff: 1, re: [['mo', '刻了兩個字，「不錯」。'], ['mo', '一個意思是叫你數目不要錯，一個是……在下覺得你的字近來真的不錯。']] },
        { t: '我會好好用，字也會好好寫。', aff: 3, re: [['mo', '字寫得好不好，在下不強求。'], ['mo', '數目不可以錯。……這句話，在下也一起送給你。']] },
        { t: '我已經有一枝筆了。', aff: -3, re: [['mo', '在下知道。那枝筆毛都分岔了。'], ['mo', '……你不想要，在下就收回去。']] },
      ],
      love: { say: [['mo', '{P}，這枝筆給你。家父教在下記帳的第一天，也送了在下一枝筆。'], ['mo', '在下自己用的那枝，跟你這枝，以後就插在同一個筆筒裡。……這樣比較好找。']] } },
    { say: [['mo', '{P}，在下今日第一次學人殺價。'], ['mo', '賣菜的大嬸開價五文，在下說四文，她說家裡孩子多……最後在下付了六文。']],
      opts: [
        { t: '下次我去買，{妳|你}在旁邊看。', aff: -3, re: [['mo', '好，在下在旁邊看。看你是不是也付六文。'], ['mo', '那位大嬸說，她家裡有五個孩子。上個月她說的是三個。']] },
        { t: '{妳|你}心太軟了。', aff: 1, re: [['mo', '在下知道。'], ['mo', '回來的路上，在下自己罰了自己一文，記在帳上了。']] },
        { t: '多的那一文，就當請她孩子吃糖。', aff: 3, re: [['mo', '……在下也是這樣想，才付的。'], ['mo', '只是在帳上，不知道這一文要記在哪一項。']] },
      ],
      love: { say: [['mo', '{P}，在下今日第一次學人殺價。開價五文，最後在下付了六文。'], ['mo', '……你不要笑。在下只是想，下次跟你一起去，你殺價，在下在旁邊記帳。']],
        opts: [
          { t: '我殺價也不太行喔。', aff: 1, re: [['mo', '那就兩個人一起付六文。'], ['mo', '至少帳上記得清清楚楚。']] },
          { t: '笑一下也不行？', aff: -3, re: [['mo', '好吧，一下下可以。'], ['mo', '……已經超過一下下了。{P}，你站好，別扶著牆笑。']] },
          { t: '好，下次一起去。', aff: 3, re: [['mo', '嗯。'], ['mo', '那在下先把要買的東西列好。……順便列幾樣你喜歡吃的。']] },
        ] } },
    { say: [['mo', '{P}，青苗今天來找在下，說要學寫自己的名字。'], ['mo', '在下教了一個下午。她寫的「苗」，草字頭比田還大，可是她很高興。']],
      opts: [
        { t: '{妳|你}教小孩子很有耐心。', aff: 3, re: [['mo', '家父以前也是這樣教村裡的孩子。'], ['mo', '在下今天才知道，教的人比學的人還開心。']] },
        { t: '她學寫字做什麼？', aff: 1, re: [['mo', '她說要寫一塊木牌，掛在老桃樹上。'], ['mo', '這樣以後有人問那棵樹是誰的，就知道了。']] },
        { t: '草字頭寫那麼大，不就錯了？', aff: -3, re: [['mo', '字可以寫得醜。'], ['mo', '要緊的是她記得住。……{P}，這句話是家父說的，你別又忘了。']] },
      ],
      love: { say: [['mo', '{P}，青苗今天來找在下學寫自己的名字。她寫的「苗」，草字頭比田還大。'], ['mo', '在下看著她，忽然覺得，在這間客棧教一輩子的字，好像也不錯。……你會一直在旁邊吧？']] } },
    { say: [['mo', '{P}，在下沒事，只是有一點……哈啾！'], ['mo', '帳還沒對完，在下對完再去睡。']],
      opts: [
        { t: '喝碗薑湯再對。', aff: 1, re: [['mo', '阿蓮已經端來了，在下喝了半碗。'], ['mo', '另外半碗太辣了……好，在下喝完。']] },
        { t: '{妳|你}這樣會傳染給我。', aff: -3, re: [['mo', '那在下坐遠一點。'], ['narr', '白墨抱著帳本退到大堂最遠的那張桌子，又打了一個噴嚏。'], ['mo', '……今日，收入，四兩二錢！你聽得到嗎？']] },
        { t: '帳我來對，{妳|你}去躺著。', aff: 3, re: [['mo', '可是……'], ['mo', '……好。對錯的地方，你用紅筆圈起來，在下明天再看。']] },
      ],
      love: { say: [['mo', '{P}，在下沒事，只是有一點……哈啾！'], ['mo', '你、你不要摸在下的額頭。在下還要對帳。']],
        opts: [
          { t: '我去叫阿蓮煮薑湯。', aff: 1, re: [['mo', '不用麻煩阿蓮了。'], ['mo', '……你煮的話，在下就喝。']] },
          { t: '額頭這麼燙，還對什麼帳。', aff: 3, re: [['mo', '……'], ['mo', '那你陪在下坐一下就好。等在下睡著了，你再走。']] },
          { t: '{妳|你}這樣會傳染給我。', aff: -3, re: [['mo', '那你離遠一點。……再遠一點。'], ['mo', '……太遠了。回來半步。']] },
        ] } },
  ],
  miao: [
    { say: [['miao', '吶，{P}，今天桃樹上的鈴鐺響了八十三次喔！'], ['miao', '我坐在樹下一次一次數的，數到後來都快睡著了。']],
      opts: [
        { t: '那今天的客人就是八十三個？', aff: 1, re: [['miao', '不對喔，有一個客人進來又出去，出去又進來，響了三次。'], ['miao', '所以是八十一個。']] },
        { t: '桃兒聽到，一定很高興。', aff: 3, re: [['miao', '嗯！'], ['miao', '每響一次，我就小聲跟她說「又有人來吃飯了」。說了八十三次，嘴巴好痠。']] },
        { t: '數這個做什麼？去睡覺吧。', aff: -3, re: [['miao', '不可以！還沒數完！'], ['miao', '你坐下來，你數大的聲音，我數小的聲音，這樣就會快一點。']] },
      ] },
    { say: [['miao', '吶，桃兒刻的那塊瓦片，我一直藏在桃樹根旁邊的小洞裡。'], ['miao', '可是今天下雨，洞裡積水了。我把它撈出來擦乾，現在不知道要放哪裡。']],
      opts: [
        { t: '放回陶罐裡，再埋回去？', aff: 1, re: [['miao', '我也想過。'], ['miao', '可是埋回去，說不定又要三百年才會有人挖到。']] },
        { t: '一塊瓦片，隨便放就好。', aff: -3, re: [['miao', '不能隨便放！上面有桃兒的字耶。'], ['miao', '你的床底下可以放嗎？那裡乾乾的。……我問過老鼠了，牠們說那裡最乾。']] },
        { t: '放在櫃檯上，讓她看大家吃飯。', aff: 3, re: [['miao', '好！'], ['miao', '櫃檯每天都最熱鬧。我要把字朝外面擺，這樣她就看得到門口了。']] },
      ] },
    { say: [['miao', '吶，我昨天晚上作的夢，跟以前不一樣了。'], ['miao', '以前都是一個人在樹下挖土。昨天夢到的是大堂，每張桌子都坐滿了人，大家都在吃飯。']],
      opts: [
        { t: '那妳在夢裡有沒有坐下來吃？', aff: 3, re: [['miao', '有喔！'], ['miao', '我坐在你旁邊，你把碗裡的肉夾給我。醒來的時候，我的嘴巴還在動。']] },
        { t: '是不是晚飯吃太飽了？', aff: 1, re: [['miao', '嗯……我吃了三碗。'], ['miao', '可是吃太飽應該會夢到肚子痛，不會夢到大家呀。']] },
        { t: '夢而已，別想太多。', aff: -3, re: [['miao', '可是以前的夢是真的呀。'], ['miao', '桃兒的夢是真的，那這個說不定也是。']] },
      ] },
    { say: [['miao', '{P}，我頭上的葉子長太長了，都遮到眼睛了。'], ['miao', '樹說家人會幫家人剪頭髮。你可以幫我剪嗎？']],
      opts: [
        { t: '剪葉子會不會痛？', aff: 1, re: [['miao', '不會啦，你剪頭髮會痛嗎？'], ['miao', '……不過剪太短的話，會有一點涼涼的。']] },
        { t: '好，我拿剪刀，妳坐好。', aff: 3, re: [['miao', '嗯！'], ['miao', '剪下來的葉子不要丟喔，我要拿去鋪在菜苗旁邊，它們會長得比較快。']] },
        { t: '找阿蓮剪吧，她刀工比較好。', aff: -3, re: [['miao', '阿蓮姊姊說，她的刀只切菜。'], ['miao', '……而且我想要你剪嘛。']] },
      ] },
    { say: [['miao', '吶，你上次吃完的那顆家人桃，桃核我撿起來了。'], ['miao', '我把它種在老桃樹旁邊，今天冒出兩片小葉子了！']],
      opts: [
        { t: '會不會又長出一個青苗？', aff: 1, re: [['miao', '不會啦！我是桃兒的願望變的。'], ['miao', '這一棵是你吃的桃子，要長也是長出你的願望。你有沒有許？沒有的話，現在快許！']] },
        { t: '那邊要曬衣服，移去別的地方吧。', aff: -3, re: [['miao', '不要！'], ['miao', '它要長在老桃樹旁邊，兩棵才不會寂寞。衣服曬在別的地方啦。']] },
        { t: '那我也要許一個願。', aff: 3, re: [['miao', '對！種樹的時候要許願，這是桃兒說的！'], ['miao', '你要許什麼？……不可以說出來喔，說出來就不靈了。你偷偷跟小樹說就好。']] },
      ] },
    { say: [['miao', '{P}，我昨天學你們人類，在床上睡覺。'], ['miao', '可是棉被好軟，腳底都碰不到土，我翻來翻去睡不著，最後還是跑回桃樹下了。']],
      opts: [
        { t: '那我在床邊放一盆土給妳踩？', aff: 3, re: [['miao', '咦！可以這樣嗎？'], ['miao', '那我要老桃樹底下的土，那裡的最香。']] },
        { t: '睡在樹下不冷嗎？', aff: 1, re: [['miao', '不冷呀，樹根會抱著我。'], ['miao', '你們人類才怕冷，所以要蓋那麼厚的被子。']] },
        { t: '那張床白準備了。', aff: -3, re: [['miao', '有用到呀！麻雀很喜歡，我讓牠們睡了。'], ['miao', '……棉被上面白白的那些，你不要用手摸喔。']] },
      ] },
    { say: [['miao', '吶，我跟阿蓮姊姊吵架了。'], ['miao', '她要拔的那幾棵菜還沒長好，我說不行，她說客人在等。現在她都不跟我說話。']],
      opts: [
        { t: '菜到底長好了沒？', aff: 1, re: [['miao', '還差兩天。'], ['miao', '……可是客人沒辦法等兩天，對不對。']] },
        { t: '家人吵架，明天一起吃早飯就好了。', aff: 3, re: [['miao', '真的嗎？'], ['miao', '那我明天早一點起來，幫她剝蒜。她最討厭剝蒜了，這樣她就會跟我說話了。']] },
        { t: '客人比菜重要，妳讓一下嘛。', aff: -3, re: [['miao', '你們都幫客人說話，沒有人幫菜說話。'], ['miao', '那我去站在菜前面。誰要拔，先拔我！']] },
      ] },
    { say: [['miao', '{P}，老桃樹說，你今天靠著它站了好久，一句話都沒有說。'], ['miao', '樹說，這樣的人，心裡有東西太重了。你哪裡重重的？']],
      opts: [
        { t: '沒什麼，只是帳有點對不上。', aff: 1, re: [['miao', '帳是什麼味道的？'], ['miao', '……算了，我去叫白墨幫你。白墨看到帳，眼睛會亮亮的。']] },
        { t: '樹也太多嘴了。', aff: -3, re: [['miao', '樹才不多嘴！'], ['miao', '它是擔心你才跟我說的。……我不要理你了。']] },
        { t: '跟妳說說話，就輕了。', aff: 3, re: [['miao', '真的嗎？'], ['miao', '那以後你去靠著樹，我就跑出來跟你說話。樹負責給你靠，我負責說！']] },
      ] },
    { say: [['miao', '吶，{P}，外面在下雨耶！'], ['miao', '草木最喜歡這種雨了，細細的，不會打壞葉子。我可以去後院淋一下嗎？']],
      opts: [
        { t: '去吧，我替妳撐傘站在旁邊。', aff: 3, re: [['miao', '撐傘就淋不到了啦！'], ['miao', '……不過你站在旁邊也好。你撐你的，我淋我的。']] },
        { t: '淋一下就好，別著涼。', aff: 1, re: [['miao', '草木不會著涼的。'], ['miao', '只有你們人類會打噴嚏。不過等一下回來，你還是要幫我擦頭髮喔。']] },
        { t: '妳是精怪，淋雨會不會現原形？', aff: -3, re: [['miao', '現原形是什麼？我本來就長這樣呀。'], ['miao', '……頭上會多開兩朵小花而已。你要不要看？你也淋一下，說不定你也會開！']] },
      ] },
    { say: [['miao', '{P}，你可以教我寫字嗎？'], ['miao', '我想在銅鈴旁邊掛一塊小木牌，寫「青苗」跟「桃兒」。可是我不會寫。']],
      opts: [
        { t: '「苗」字很好寫，草字頭加一塊田。', aff: 1, re: [['miao', '草字頭加田！'], ['miao', '我是草木，又在田裡種菜，這個字好像就是在寫我耶。發明這個字的人，認識我嗎？']] },
        { t: '好，還要寫上「雲來客棧」嗎？', aff: 3, re: [['miao', '要！'], ['miao', '還要寫你的名字，還有阿蓮姊姊、鐵山……木牌會不會太小呀？']] },
        { t: '桃樹又看不懂字。', aff: -3, re: [['miao', '桃樹看不懂，可是走進來的人看得懂呀。'], ['miao', '……你不教，我就去找白墨。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['miao', '吶，{P}，你們人類會變老，對不對？'], ['miao', '你變老了，頭髮白了，我還是這麼高。那時候，你還會叫我吃飯嗎？']],
      opts: [
        { t: '會。妳永遠是我們家最小的。', aff: 3, re: [['miao', '那我要一直當最小的！'], ['miao', '最小的可以多吃一塊肉，阿蓮姊姊說的。你頭髮白了，也要記得多夾一塊給我喔。']] },
        { t: '那時候換妳照顧我了。', aff: 1, re: [['miao', '好呀！'], ['miao', '我會種好多好多菜，讓你每天都吃得飽飽的。……可是你的牙齒可能咬不動了。']] },
        { t: '還很久啦，不用想那麼多。', aff: -3, re: [['miao', '很久是多久？'], ['miao', '對樹來說，一百年也很短喔。……我不管，你要答應我。']] },
      ] },
    { say: [['miao', '{P}，手伸出來！'], ['miao', '這是我用後院的狗尾草編的手環。編了一個晚上，斷了五次。']],
      opts: [
        { t: '五次？妳的手指沒事吧？', aff: 1, re: [['miao', '沒事！草木的手指不會痛。'], ['miao', '……只有一點點癢。']] },
        { t: '我會一直戴著。', aff: 3, re: [['miao', '草會乾掉的啦。'], ['miao', '乾掉了，我再編一個新的給你。一直編，一直編。']] },
        { t: '狗尾草？戴了會不會癢？', aff: -3, re: [['miao', '不會啦，我把毛毛都梳順了。'], ['miao', '……你就不能先說好看嗎。']] },
      ] },
    { say: [['miao', '吶，{P}，你要不要聽我唱歌？'], ['miao', '我每天晚上都唱給菜園聽。今天想唱給你聽。']],
      opts: [
        { t: '我五音不全，聽不出好壞喔。', aff: -3, re: [['miao', '聽歌又不用分好壞。'], ['miao', '你只要說好聽就好了呀。']] },
        { t: '菜聽了，會長得比較快嗎？', aff: 1, re: [['miao', '會呀，白菜長得最快。'], ['miao', '可是蘿蔔不喜歡聽，它說吵到它睡覺。']] },
        { t: '要，我坐好了。', aff: 3, re: [['miao', '嗯！'], ['miao', '這是老桃樹教我的歌，沒有字，只有風的聲音。……你閉上眼睛，比較聽得到。']] },
      ] },
    { say: [['miao', '{P}，天上的星星，是不是種子呀？'], ['miao', '一閃一閃的，好像在等著被種下去。']],
      opts: [
        { t: '星星好像是很遠很遠的火。', aff: 1, re: [['miao', '火？'], ['miao', '那它們好厲害，燒了那麼久都不會熄。比灶房的火還厲害。']] },
        { t: '星星怎麼可能是種子。', aff: -3, re: [['miao', '為什麼不可能？'], ['miao', '你又沒有種過，怎麼知道。']] },
        { t: '說不定是。哪天掉下來，妳撿去種。', aff: 3, re: [['miao', '好！'], ['miao', '那我要種在老桃樹旁邊。長出來的樹晚上會發光，走夜路的人就看得到客棧了。']] },
      ] },
    { say: [['miao', '吶，{P}，我跟你說一個祕密。'], ['miao', '老桃樹最高的那根樹枝上，藏了一顆最大的桃子。我替你留的，誰都不給。']],
      opts: [
        { t: '連鐵山也不給？', aff: 1, re: [['miao', '不給！'], ['miao', '他已經吃了很多顆了。他吃桃子，連核都差一點吞下去。']] },
        { t: '那我們一起爬上去摘。', aff: 3, re: [['miao', '你爬得上去嗎？'], ['miao', '……好啦，我在上面拉你。不可以讓鐵山知道，他一爬，樹枝就斷了。']] },
        { t: '妳自己吃就好了。', aff: -3, re: [['miao', '不要！'], ['miao', '我留了好久的耶。……家人就是要把最好的留給家人呀。']] },
      ] },
  ],
  shan: [
    { say: [['shan', '{P}，你幫俺看看，房門上那塊銅牌，釘得正不正？'], ['shan', '俺每天早上起來都擦一遍，今天擦完一看，好像往左歪了一點。']],
      opts: [
        { t: '有一點歪，我拿槌子來。', aff: 1, re: [['shan', '輕一點敲，別把銅牌敲凹了。'], ['shan', '……還是俺扶著，你來敲。俺的手勁大，一敲門就破了。']] },
        { t: '歪一點又沒差。', aff: -3, re: [['shan', '有差。'], ['shan', '那是老周的牌子。俺當年沒能把他帶回來，至少他的牌子，要掛得端端正正。']] },
        { t: '正的。大哥擦得太亮，看起來才像歪的。', aff: 3, re: [['shan', '哈！真的？'], ['shan', '也是，俺擦得太用力了。老周要是看到，準會笑俺，一塊牌子擦得比當年的刀還亮。']] },
      ] },
    { say: [['shan', '{P}，周家那小子託車馬行捎了口信來。'], ['shan', '他跑完頭一趟鏢了，說沒丟貨，也沒受傷。']],
      alt: [{ when: () => After171.done('shan'),   // v198：後話是第二趟鏢，之後少年每趟都走大路
        say: [['shan', '{P}，周家那小子又捎口信來了。'], ['shan', '他說這一趟走的是大路，多花了兩天，貨一件都沒少。']],
        opts: [
          { t: '改天他回來，再燉一鍋醉雞。', aff: 3, re: [['shan', '好！這回雞腿讓他搶。'], ['shan', '他爹以前也是這樣，搶完還說是替俺試鹹淡。']] },
          { t: '那大哥可以放心了。', aff: 1, re: [['shan', '放心是放心了。'], ['shan', '……可是他就算跑到第二十趟，俺還是會問他走哪條路。']] },
          { t: '走大路慢，貨主會不高興吧？', aff: -3, re: [['shan', '不高興就不高興！'], ['shan', '慢兩天，人回得來。俺當年就是沒算到這個。']] },
        ] }],
      opts: [
        { t: '改天讓他回來，我請他吃醉雞。', aff: 3, re: [['shan', '好！醉雞俺來做，那是他爹最愛吃的。'], ['shan', '俺還要考考他，刀法有沒有偷懶。']] },
        { t: '那大哥可以放心了。', aff: 1, re: [['shan', '放心是放心了一點。'], ['shan', '……可是頭一趟走得順，第二趟最容易大意。俺得再捎句話過去提醒他。']] },
        { t: '走鏢這麼危險，你還讓他去？', aff: -3, re: [['shan', '那是他自個兒選的路。'], ['shan', '俺攔不住，也不該攔。俺能做的，就是把俺會的都教給他。']] },
      ] },
    { say: [['shan', '{P}，俺今天看你用那把玄鐵刀剁排骨，你手握得太前面了。'], ['shan', '刀沉，你握那麼前面，剁三下手腕就痠了。']],
      opts: [
        { t: '刀太重，我用不太習慣。', aff: 1, re: [['shan', '重才好，剁骨頭不用使勁，讓刀自己往下掉。'], ['shan', '俺用了大半輩子，習慣了就好。']] },
        { t: '大哥教我怎麼握。', aff: 3, re: [['shan', '來，握這裡，刀柄尾巴留一指。'], ['shan', '對，這樣就穩了。……它砍了半輩子山賊，現在在你手裡砍排骨，這樣最好。']] },
        { t: '我換回阿蓮那把輕的菜刀好了。', aff: -3, re: [['shan', '那把輕，剁排骨剁到明天早上你也剁不完！'], ['shan', '來，手往後挪一寸。……再挪一點。對，就是這樣，你再剁一刀看看。']] },
      ] },
    { say: [['shan', '{P}，俺今天做了一鍋醉雞，照阿蓮說的，酒少放了一半。'], ['shan', '以前俺做醉雞，酒都放雙份，一份給雞，一份給俺。']],
      opts: [
        { t: '少放一半，還吃得出酒香嗎？', aff: 1, re: [['shan', '吃得出來，還比以前的香。'], ['shan', '阿蓮說酒放太多，雞的味道都被蓋掉了。俺做了十幾年，今天才曉得。']] },
        { t: '原來料酒都是大哥喝掉的。', aff: -3, re: [['shan', '俺說的是以前！'], ['shan', '俺好好跟你說醉雞，你倒翻起舊帳來了。']] },
        { t: '給老周留一碗吧。', aff: 3, re: [['shan', '……已經留了，就擺在房門口那塊銅牌底下。'], ['shan', '他以前總嫌俺的醉雞酒味太重，這回他應該挑不出毛病了。']] },
      ] },
    { say: [['shan', '{P}，俺這個月的工錢，頭一回剩下來了。'], ['shan', '以前都捎去周家，現在嫂子說不用了。這錢擺在枕頭底下，俺反倒睡不著。']],
      opts: [
        { t: '存著，下次去周家帶點東西。', aff: 3, re: [['shan', '對！俺怎麼沒想到。'], ['shan', '嫂子愛吃甜的，那小子愛吃肉。俺下回去，一手提糕，一手提肉。']] },
        { t: '要不要我替大哥存在櫃檯？', aff: 1, re: [['shan', '也好，擺在你那兒，比擺在俺枕頭底下穩。'], ['shan', '……可是你得記帳，不然俺記不得自個兒存了多少。']] },
        { t: '那就先把酒窖的帳還一還。', aff: -3, re: [['shan', '哈哈哈！你倒是記得清楚。'], ['shan', '行，俺還！俺明天連後天要喝的那一壺，也一塊兒付了。']] },
      ] },
    { say: [['shan', '{P}，今天有個走鏢的老相識路過，一進門就喊俺「鐵秤砣」。'], ['shan', '俺十幾年沒聽人這麼叫了，嚇了一跳。']],
      opts: [
        { t: '為什麼叫鐵秤砣？', aff: 1, re: [['shan', '說俺沉、穩、壓得住。'], ['shan', '俺押的鏢，從頭到尾沒丟過一趟貨。……就只丟過一個人。']] },
        { t: '秤砣好，客棧有大哥壓著才穩。', aff: 3, re: [['shan', '哈哈哈！這話俺愛聽！'], ['shan', '誰敢來鬧事，俺就坐到他旁邊去。俺一坐下，他那張凳子會先翹起來。']] },
        { t: '聽起來像是在說你胖。', aff: -3, re: [['shan', '俺這是結實！'], ['shan', '……俺明天少吃兩個饅頭。']] },
      ] },
    { say: [['shan', '{P}，今天井邊的水桶掉下去了，是俺撈上來的。'], ['shan', '你可別說出去。俺趴在井口撈的時候，腿一直在抖。']],
      opts: [
        { t: '大哥怕水？', aff: 1, re: [['shan', '……怕。'], ['shan', '山賊俺不怕，黑熊俺也不怕，就是水一深過膝蓋，俺的腳就不聽使喚。']] },
        { t: '一個大男人，怕什麼井。', aff: -3, re: [['shan', '俺又沒說俺怕井！'], ['shan', '……俺是怕掉下去。這兩件事不一樣。']] },
        { t: '下次我來撈，大哥幫我拉繩子。', aff: 3, re: [['shan', '好。拉繩子俺在行，你掉下去俺也拉得上來。'], ['shan', '……不過你可不能掉下去，俺會嚇死。']] },
      ] },
    { say: [['shan', '{P}，還沒睡？俺正要把前後門再巡一遍。'], ['shan', '走鏢的習慣，睡前要繞著鏢車走三圈。現在沒有鏢車了，俺就繞客棧。']],
      opts: [
        { t: '我跟大哥一起巡。', aff: 3, re: [['shan', '好，你走前門，俺走後院。'], ['shan', '……算了，一起走。兩個人邊走邊說話，三圈一下子就繞完了。']] },
        { t: '門我都鎖好了。', aff: 1, re: [['shan', '俺曉得你鎖了。'], ['shan', '俺就是要自個兒摸過一遍才睡得著。']] },
        { t: '大哥是不是太緊張了？', aff: -3, re: [['shan', '俺就是緊張了半輩子，才把一車一車的貨都送到的。'], ['shan', '你去睡你的。……門閂你又沒上，俺剛才上好了。']] },
      ] },
    { say: [['shan', '{P}，阿蓮把灶房的擀麵杖藏起來了。'], ['shan', '她說周家那小子住在這裡的時候，俺天天拿它教刀法，敲斷了兩根。']],
      opts: [
        { t: '那大哥現在拿什麼練？', aff: 1, re: [['shan', '拿掃把。'], ['shan', '……掃把也被青苗收走了，說那是掃落葉的。']] },
        { t: '我去鎮上買一根給大哥專用。', aff: 3, re: [['shan', '好！買粗一點的。'], ['shan', '俺在上頭刻個「山」字，這樣阿蓮就曉得那根是俺的，不會拿去擀麵。']] },
        { t: '大哥教刀法也太兇了。', aff: -3, re: [['shan', '不兇不行。'], ['shan', '走鏢的刀法，學不好是要送命的。俺寧可他現在恨俺，也不要他以後……'], ['shan', '……不說了。']] },
      ] },
    { say: [['shan', '{P}，俺想給嫂子回一封信。'], ['shan', '可是俺的字，只有俺自個兒認得。寫了三張，三張都像雞爪子刨的。']],
      opts: [
        { t: '請白墨代筆吧，他字最好。', aff: 1, re: [['shan', '俺想過。'], ['shan', '可是俺想跟嫂子說的話，在白墨面前說不出口。']] },
        { t: '寫信做什麼，捎個口信就好。', aff: -3, re: [['shan', '口信會傳歪。'], ['shan', '俺欠周家十一年的話，總得白紙黑字寫下來一回。']] },
        { t: '大哥說，我替你寫。', aff: 3, re: [['shan', '……好。'], ['shan', '那你寫慢一點，俺想一句說一句。第一句就寫，「嫂子，俺是鐵山，這些年對不住」。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['shan', '{P}，來，大哥今晚教你划拳。'], ['shan', '走鏢的時候，夜裡圍著火堆，就靠這個打發時間。輸的人喝。']],
      opts: [
        { t: '好，先說好不准讓我。', aff: 3, re: [['shan', '哈！有種！'], ['shan', '來，五魁首、六六順……你出得太慢了，喝！']] },
        { t: '我酒量不好，輸了就醉。', aff: 1, re: [['shan', '醉了大哥扛你回房。'], ['shan', '第一杯你喝茶，第二杯再喝酒。這樣總行吧。']] },
        { t: '划拳很吵，會吵醒大家吧。', aff: -3, re: [['shan', '……說得也是。'], ['shan', '那咱們小聲划。……小聲划拳，俺這輩子還沒試過。']] },
      ] },
    { say: [['shan', '{P}，咱倆結拜那天喝的酒罈子，俺沒丟。'], ['shan', '俺在罈子上刻了咱倆的名字，擺在俺房裡。你看，這個字是你的。']],
      opts: [
        { t: '大哥刻得真好。', aff: 1, re: [['shan', '刻歪了兩筆，這個「山」還倒了。'], ['shan', '俺拿刀砍山賊很準，拿刀刻字就不行了。']] },
        { t: '下次我們再喝一罈，再刻一個。', aff: 3, re: [['shan', '好！'], ['shan', '一年一罈，排在俺房裡，排到牆邊放不下為止。']] },
        { t: '空罈子留著，不占地方嗎？', aff: -3, re: [['shan', '占地方也留著。'], ['shan', '你別看它空，俺每天晚上都跟它碰一杯。它喝得少，剩下的都是俺喝的。']] },
      ] },
    { say: [['shan', '{P}，俺跟你說過沒有？俺年輕時打過擂台。'], ['shan', '二十年前，俺在擂台上打出了一點名氣。鏢局的人就是那時候找上俺的。']],
      opts: [
        { t: '後來怎麼不打了？', aff: 1, re: [['shan', '鏢局的人跟俺說，在台上打是打給人看的，去路上打是護人的。'], ['shan', '俺想了一個晚上，就跟著走了。']] },
        { t: '擂台？大哥也會跟人搶風頭？', aff: -3, re: [['shan', '年輕嘛。'], ['shan', '……你這樣說，俺倒有點不好意思了。']] },
        { t: '大哥那時候一定很威風。', aff: 3, re: [['shan', '哈哈！是有那麼一點。'], ['shan', '台下的人一直喊俺的名字。俺那時候才二十出頭，傻呼呼地一直朝台下揮手。']] },
      ] },
    { say: [['shan', '{P}，你、你要替俺捏肩膀？'], ['shan', '不用不用，俺皮粗肉厚……哈哈哈！別碰那裡，俺怕癢！']],
      opts: [
        { t: '那我輕一點，捏肩膀就好。', aff: 3, re: [['shan', '……嗯，這裡。'], ['shan', '舒服。俺扛了一輩子東西，頭一回有人替俺捏肩膀。']] },
        { t: '原來大哥怕癢。', aff: 1, re: [['shan', '這事你知道就好。'], ['shan', '俺走了那麼多年的鏢，山賊都不曉得俺這個弱點。']] },
        { t: '大哥的肩膀，硬得像石頭。', aff: -3, re: [['shan', '捏不動就別捏了。'], ['shan', '……開玩笑的，再捏兩下。']] },
      ] },
    { say: [['shan', '{P}，你這陣子坐帳房坐太久了，腰都彎了。'], ['shan', '明天早上起來，跟大哥紮半炷香的馬步。']],
      opts: [
        { t: '半炷香？我會站不起來。', aff: 1, re: [['shan', '站不起來，大哥扶你。'], ['shan', '頭一天站到茶涼就好。……俺泡的那壺茶，涼得很慢就是了。']] },
        { t: '我早上起不來。', aff: -3, re: [['shan', '不怕，俺天一亮就在你窗外喊。'], ['shan', '俺的嗓門，你是曉得的。上回喊過一次，對街的狗到現在看到俺還會站起來。']] },
        { t: '好，大哥在旁邊盯著我。', aff: 3, re: [['shan', '好！'], ['shan', '周家那小子來的時候，俺也是叫他先蹲馬步。你可不能比他差。']] },
      ] },
  ],
  jiu: [
    { say: [['jiu', '{P}，替我梳一下尾巴。'], ['jiu', '以前說八條梳起來省事，現在九條了，梳到第九條手就痠了。']],
      opts: [
        { t: '從哪一條開始梳？', aff: 1, re: [['jiu', '呵，從最新的那條。'], ['jiu', '它長出來才沒多久，毛還有點亂。輕一點，梳疼了我可是會咬人的。']] },
        { t: '新長的那條，我梳慢一點。', aff: 3, re: [['jiu', '……你倒記得哪一條是新的。'], ['jiu', '就是這一條。天快亮的時候長出來的，毛比其他八條還要白。']] },
        { t: '九條這麼多，剪掉一條吧。', aff: -3, re: [['jiu', '剪？'], ['jiu', '姊姊我等了五百年才長回來的，你一開口就要剪。今晚的酒你自己喝吧。']] },
      ],
      love: { say: [['jiu', '{P}，替我梳一下尾巴。從新長的那條開始。'], ['jiu', '這一條長出來以後，除了我自己，還沒有誰碰過。……你是第一個。']],
        opts: [
          { t: '跟其他八條摸起來不一樣。', aff: 1, re: [['jiu', '新長的嘛，軟一點。'], ['jiu', '等過個一百年，它就跟其他八條一樣了。到那時候，你……'], ['jiu', '呵，沒事，梳吧。']] },
          { t: '狐狸毛會不會沾得我滿身？', aff: -3, re: [['jiu', '會。'], ['jiu', '嫌棄的話，現在就把梳子放下。']] },
          { t: '那我得梳得特別小心。', aff: 3, re: [['jiu', '呵，手在抖。'], ['jiu', '……梳不壞的。慢慢梳，我又不趕時間。']] },
        ] } },
    { say: [['jiu', '{P}，我分給你的那縷狐毛，你收在哪裡？'], ['jiu', '先說好，要是答錯了，姊姊我會收回來。']],
      opts: [
        { t: '縫在衣服裡層，天天帶著。', aff: 3, re: [['jiu', '……哪一件？'], ['jiu', '呵，就是你今天穿的這件吧。難怪我老覺得你身上有我的味道。']] },
        { t: '收在櫃檯的抽屜裡。', aff: 1, re: [['jiu', '跟銅板放在一起？'], ['jiu', '……也行。你一天要打開那個抽屜二十幾次，比放在枕頭底下還常看到。']] },
        { t: '塞在枕頭裡，很好睡。', aff: -3, re: [['jiu', '我說過什麼？'], ['jiu', '不准拿去塞枕頭。明天拿出來，不然我半夜去你房裡自己拆。']] },
      ],
      love: { say: [['jiu', '{P}，我分給你的那縷狐毛，你收在哪裡？'], ['jiu', '那是姊姊五百年的心事。給了你，就要收在離你最近的地方。']] } },
    { say: [['jiu', '{P}，再替我泡一壺桂花酒。'], ['jiu', '上次那壺花放太早，香氣都跑掉了。那個人也老是犯這個毛病。']],
      opts: [
        { t: '那什麼時候放才對？', aff: 1, re: [['jiu', '等酒溫到一半再放。'], ['jiu', '那個人也是被我念了好幾次才學會的。']] },
        { t: '香氣跑了就跑了，有得喝就好。', aff: -3, re: [['jiu', '呵，你們人類就是這樣。'], ['jiu', '有得喝就好的酒，我在大堂兩文錢就喝得到。']] },
        { t: '那我泡到妳挑不出毛病為止。', aff: 3, re: [['jiu', '口氣不小。'], ['jiu', '……也好。那你可要泡很多年。姊姊我不急，每一壺都會喝光。']] },
      ],
      love: { say: [['jiu', '{P}，再替我泡一壺桂花酒。'], ['jiu', '老實跟你說吧。上次那壺，我說花放太早，是騙你的。我一個人喝到一滴都不剩。']],
        opts: [
          { t: '以後每一壺，都只泡給妳。', aff: 3, re: [['jiu', '呵，大堂的客人也要喝。'], ['jiu', '……不過最好的那一壺，要留給我。']] },
          { t: '那妳現在說，不怕我得意？', aff: 1, re: [['jiu', '呵，怕啊。'], ['jiu', '可是忍了好幾天，忍不住了。']] },
          { t: '那以後妳自己泡吧。', aff: -3, re: [['jiu', '小氣。給你一句好話，你還拿喬。'], ['jiu', '我自己泡就自己泡，泡一壺全部喝完，連壺底那朵花都不留給你。']] },
        ] } },
    { say: [['jiu', '今晚我想多擺一只杯子。'], ['jiu', '不用問是給誰的。你只要陪我坐一會兒，不說話也可以。']],
      opts: [
        { t: '（坐下來，替她把兩只杯子都斟滿。）', aff: 3, re: [['jiu', '……'], ['jiu', '呵，倒得太滿了。牠以前也是這樣，每次都灑一半在桌上。']] },
        { t: '是給妳那位老朋友的吧？', aff: 1, re: [['jiu', '說了不用問。'], ['jiu', '……是啦。牠愛喝雪蓮酒，我今天沒有泡，就讓牠喝桂花的吧。']] },
        { t: '牠不是被我們打倒了嗎？', aff: -3, re: [['jiu', '我知道。'], ['jiu', '所以才要擺杯子。你今晚先去睡吧，我一個人坐就好。']] },
      ],
      love: { say: [['jiu', '今晚我想多擺一只杯子。給誰的，你知道。'], ['jiu', '……{P}，坐我旁邊。今晚不想一個人看月亮。']] } },
    { say: [['jiu', '{P}，你剛才端麵給那個趕路的客人，手是托著碗底的吧？'], ['jiu', '你叔父當年也是這樣端給我的。連碗放下以後，手指在碗邊敲一下，都一模一樣。']],
      opts: [
        { t: '我自己都沒注意。', aff: 1, re: [['jiu', '你們雲家的人都這樣。'], ['jiu', '自己做了什麼都不知道，倒是讓別人記了一輩子。']] },
        { t: '叔父那時候，也跟妳說吃飽了就不疼了？', aff: 3, re: [['jiu', '……嗯。'], ['jiu', '我那時候連人形都變不出來，他還是蹲下來，把麵吹涼了才放到我面前。']] },
        { t: '端個碗而已，有什麼好看的。', aff: -3, re: [['jiu', '呵，你懂什麼。'], ['jiu', '對一隻傷到快撐不下去的狐狸來說，那一碗端得穩不穩，差很多的。']] },
      ],
      love: { say: [['jiu', '{P}，你剛才端麵給那個趕路的客人，手是托著碗底的。'], ['jiu', '你叔父以前也是這樣。可是今天看你端，我心裡想的不是他了。……是你。']],
        opts: [
          { t: '那我以後端給妳的每一碗都托好。', aff: 3, re: [['jiu', '……你喔。'], ['jiu', '我又不是客人。你隨便端，我都接得住。']] },
          { t: '原來妳一直把我當成叔父。', aff: -3, re: [['jiu', '我剛才說的話，你沒在聽？'], ['jiu', '……算了，你這顆腦袋，五百年也不會開竅。']] },
          { t: '那妳現在想的是什麼？', aff: 1, re: [['jiu', '想你明天會不會又忙到忘了吃飯。'], ['jiu', '呵，姊姊我什麼時候也變得這麼囉嗦了。']] },
        ] } },
    { say: [['jiu', '{P}，灶房那根主樑上的灰，我每隔一陣子就上去擦一次。'], ['jiu', '今晚擦的時候，又把那張紙拿出來看了一遍。雲家那個傻子的字，五百年了還沒褪。']],
      opts: [
        { t: '油煙那麼重，妳的毛沒弄髒吧？', aff: 1, re: [['jiu', '弄髒了。'], ['jiu', '所以你明天要替我燒一桶熱水。']] },
        { t: '樑上那麼高，叫鐵山去擦就好。', aff: -3, re: [['jiu', '讓他上去？那根樑會先斷。'], ['jiu', '……而且那是我的東西，我自己擦。']] },
        { t: '下次我扶梯子，妳上去擦。', aff: 3, re: [['jiu', '呵，狐狸上樑還需要梯子？'], ['jiu', '……不過你要扶，我就讓你扶。順便替我拿著抹布。']] },
      ],
      love: { say: [['jiu', '{P}，灶房那根主樑上的灰，我每隔一陣子就上去擦一次。'], ['jiu', '今晚擦的時候，我在那張紙旁邊放了一朵乾桂花。是你泡的第一壺桂花酒裡撈出來的。']],
        opts: [
          { t: '放那裡做什麼？', aff: 1, re: [['jiu', '讓雲家那個傻子看看。'], ['jiu', '他的後人，泡酒的手藝總算比他好了。']] },
          { t: '那我也有一份住在樑上了。', aff: 3, re: [['jiu', '呵，是啊。'], ['jiu', '一張紙、一綹毛、一朵花。這根樑往後要替我記著的，又多了一樣。']] },
          { t: '一朵乾花，掉下去就沒了吧。', aff: -3, re: [['jiu', '掉不下去，我用狐毛綁好了。'], ['jiu', '你這張嘴，就不能說點好聽的嗎。']] },
        ] } },
    { say: [['jiu', '{P}，你今天下午咳了兩聲。我在樓上都聽見了。'], ['jiu', '喝了薑湯沒有？']],
      opts: [
        { t: '喝了。害妳擔心了。', aff: 3, re: [['jiu', '姊姊我才沒有擔心。'], ['jiu', '……我只是想起五百年前，那個人也是從咳兩聲開始的。後來就燒到不省人事了。'], ['jiu', '你今晚早點睡。']] },
        { t: '只是嗆到而已，沒事。', aff: 1, re: [['jiu', '嗆到也要喝。'], ['jiu', '你們人類的身子，比你們以為的還要不經用。']] },
        { t: '咳兩聲而已，妳太誇張了。', aff: -3, re: [['jiu', '五百年前，也有一個人這樣跟我說。後來躺了半個月，是我一口一口餵的藥。'], ['jiu', '你自己選。喝薑湯，還是喝我煮的藥？我煮的藥很難喝。']] },
      ],
      love: { say: [['jiu', '{P}，你今天下午咳了兩聲。我在樓上都聽見了。'], ['jiu', '晚飯那碗薑湯是我煮的，不是阿蓮。……你喝完了沒有？']],
        opts: [
          { t: '難怪今天的薑湯特別辣。', aff: 1, re: [['jiu', '薑放了一整塊。'], ['jiu', '辣一點才有用。']] },
          { t: '我只喝了兩口。', aff: -3, re: [['jiu', '剩下的端來，我看著你喝。'], ['jiu', '……捏著鼻子做什麼？姊姊我切薑切了一刻鐘，手上全是薑味。你敢剩一口試試看。']] },
          { t: '喝完了，一滴都不剩。', aff: 3, re: [['jiu', '這才乖。'], ['jiu', '……{P}，你答應我，不要比我早倒下。人的一輩子已經夠短了。']] },
        ] } },
    { say: [['jiu', '{P}，過來，讓我聞聞。'], ['jiu', '……又是血腥味跟塵土味。你白天又出去跟妖物打架了吧？']],
      opts: [
        { t: '只是去祕境走一趟。', aff: 1, re: [['jiu', '走一趟會走出血腥味？'], ['jiu', '呵，騙不了狐狸的鼻子。下次出門前，先來跟我說一聲。']] },
        { t: '是妖物的血，我沒受傷。', aff: 3, re: [['jiu', '我知道，你身上沒有你自己的血味。'], ['jiu', '不然姊姊我現在就不是坐在這裡跟你說話，是去把那隻妖物找出來了。']] },
        { t: '妳又不是我娘，管這麼多。', aff: -3, re: [['jiu', '呵，我要是你娘，早把你吊在樑上了。'], ['jiu', '……行，我不管。你哪天倒在祕境裡，別指望狐狸去撿。']] },
      ],
      love: { say: [['jiu', '{P}，過來，讓我聞聞。'], ['jiu', '……血腥味、塵土味，還有一點點別人的胭脂味。你今天見了誰？']],
        opts: [
          { t: '妳吃醋了？', aff: -3, re: [['jiu', '姊姊我活了五百年，會吃你們人類的醋？'], ['jiu', '……今晚別上屋頂找我。二更以後也別來，我說真的，二更我在東邊那一角。']] },
          { t: '一個賣花的大嬸，撞了我一下。', aff: 1, re: [['jiu', '賣什麼花？……嗯，是有茉莉的味道。'], ['jiu', '那下次叫她撞別人。這件外衣拿去洗，洗好我再聞一次。']] },
          { t: '我身上只該有妳的味道。', aff: 3, re: [['jiu', '……油嘴滑舌。'], ['jiu', '可是我愛聽。過來，再讓我聞一次，把那股胭脂味蓋掉。']] },
        ] } },
    { say: [['jiu', '{P}，今天門口那個沒帶錢的老乞丐，你給他盛了一碗湯麵。'], ['jiu', '先端麵，才問他從哪裡來。你們雲家的人，五百年都是這個順序。']],
      opts: [
        { t: '祖訓是這樣寫的。', aff: 1, re: [['jiu', '呵，祖訓。'], ['jiu', '那張紙我讀過，字醜得很。可是五百年了，你們沒有一個人不照著做。']] },
        { t: '下次先收錢再端麵。', aff: -3, re: [['jiu', '你說什麼？'], ['jiu', '這話要是讓樑上那綹毛聽見，它今晚就讓灶火熄給你看。']] },
        { t: '沒有那一碗，就沒有今晚的妳。', aff: 3, re: [['jiu', '……你倒會說。'], ['jiu', '是啊。五百年前一碗，二十年前一碗。我欠你們雲家的麵，大概還不完了。']] },
      ],
      love: { say: [['jiu', '{P}，今天門口那個沒帶錢的老乞丐，你給他盛了一碗湯麵。'], ['jiu', '我在樓上看著，忽然覺得，這五百年等得一點都不虧。']] } },
    { say: [['jiu', '{P}，白墨今天把我的酒錢算出來了。'], ['jiu', '他說，照我來了以後喝的，夠在鎮上再開一間小酒館。']],
      opts: [
        { t: '那間酒館的招牌，寫妳的名字。', aff: 3, re: [['jiu', '呵，「九娘酒館」？'], ['jiu', '俗是俗了點。不過我不開，開了就得天天待在別的地方，喝不到這裡的酒。']] },
        { t: '白墨會不會算錯了？', aff: 1, re: [['jiu', '白墨算帳從來沒錯過。'], ['jiu', '錯的是我。我不該讓他看見酒窖裡那幾個空罈子。']] },
        { t: '那妳打算什麼時候還？', aff: -3, re: [['jiu', '還？'], ['jiu', '你當初說的是「酒錢繼續記在帳上」，可沒說要還。你們人類說話不算話。']] },
      ],
      love: { say: [['jiu', '{P}，白墨今天把我的酒錢算出來了，說夠在鎮上再開一間小酒館。'], ['jiu', '呵，我跟他說，不用記了。這筆帳，我打算用往後的日子慢慢還給你。']],
        opts: [
          { t: '用日子還？那利息怎麼算？', aff: 1, re: [['jiu', '每天打烊以後，陪你坐一會兒，當作利息。'], ['jiu', '這樣夠不夠？不夠的話，再加一條尾巴給你墊著。']] },
          { t: '那妳要還很久喔。', aff: 3, re: [['jiu', '我就是要還很久。'], ['jiu', '一天還一點，還到你頭髮白了還沒還完，那也是你的事。']] },
          { t: '不如直接還錢比較實在。', aff: -3, re: [['jiu', '呵，要錢是吧？行。'], ['jiu', '我明天就去把房裡的東西賣一賣。先賣你送我的那幾樣，你說好不好？']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['jiu', '{P}，你有沒有想過，我原本的樣子是什麼？'], ['jiu', '今晚月亮好，給你看一下。只看一下，看完不准跟別人說。']],
      opts: [
        { t: '（安靜地等著。）', aff: 3, re: [['narr', '一陣風過去，屋頂上多了一隻雪白的大狐狸，九條尾巴在月光下輕輕搖著。'], ['jiu', '……呵，看呆了？好了，下次再給你看。']] },
        { t: '會不會很大一隻？', aff: 1, re: [['jiu', '比你想的大一點。'], ['jiu', '呵，怕的話就閉上眼睛。……好了，睜開吧，看到了沒？']] },
        { t: '會不會掉毛？', aff: -3, re: [['jiu', '九條尾巴，你說會不會掉毛？'], ['jiu', '……笑什麼。明天早上掃地的人是你，好好想清楚。']] },
      ],
      love: { say: [['jiu', '{P}，今晚月亮好，給你看我原本的樣子。'], ['jiu', '看完了，我想就這個樣子，趴在你旁邊睡一會兒。……可以吧？']],
        opts: [
          { t: '這樣我怎麼睡？', aff: 1, re: [['jiu', '你不用睡，陪我就好。'], ['jiu', '天亮之前，我會變回來的。']] },
          { t: '可以，我不動。', aff: 3, re: [['narr', '雪白的狐狸蜷在你身邊，尾巴蓋過你的膝蓋，暖暖的。'], ['jiu', '……呵，你的心跳得好快。']] },
          { t: '不怕被客人看到？', aff: -3, re: [['jiu', '看到又怎樣？'], ['jiu', '呵，就讓他們以為掌櫃養了一隻大白狗。']] },
        ] } },
    { say: [['jiu', '{P}，你想不想知道我的小名？'], ['jiu', '五百年來，只有牠那樣叫過我。']],
      opts: [
        { t: '想。是什麼？', aff: 1, re: [['jiu', '呵，想得美。'], ['jiu', '這個名字很重的。等你再多請我喝幾壺酒，再說。']] },
        { t: '妳願意說的時候，我再聽。', aff: 3, re: [['jiu', '……呵，你倒是懂事。'], ['jiu', '那等哪天你老到走不動了，我再在你耳邊說一次。']] },
        { t: '小名一定很可愛吧。', aff: -3, re: [['jiu', '你也先聽了再說可愛。'], ['jiu', '算了，今天不說了。你去買兩壺酒，等我喝到第二壺，說不定就說溜嘴了。']] },
      ],
      love: { say: [['jiu', '{P}，你想不想知道我的小名？五百年來，只有牠那樣叫過我。'], ['jiu', '我想讓第二個叫的人是你。……可是我還沒準備好聽你叫。']],
        opts: [
          { t: '那我先隨便取一個叫叫看？', aff: -3, re: [['jiu', '好啊，你取。'], ['jiu', '……你敢叫我「小白」，我就把你吊在樑上。']] },
          { t: '那我等妳準備好。', aff: 3, re: [['jiu', '嗯。'], ['jiu', '不會太久的。……至少比五百年短。']] },
          { t: '先偷偷告訴我，我不叫。', aff: 1, re: [['jiu', '呵，你忍得住？'], ['jiu', '我才不信。等我想好了再說。']] },
        ] } },
    { say: [['jiu', '{P}，我今天回狐仙古林走了一趟。'], ['jiu', '帶了一籃野莓回來。林子裡的莓子，五百年來都是這個味道。']],
      opts: [
        { t: '好甜。妳以前常吃？', aff: 1, re: [['jiu', '小時候天天吃。'], ['jiu', '吃到嘴巴都紫了，被族裡的老狐狸笑。……你的嘴巴現在也紫了。']] },
        { t: '野莓會不會有毒？', aff: -3, re: [['jiu', '有毒的我早就挑掉了。'], ['jiu', '你們人類，吃個莓子也要怕東怕西。']] },
        { t: '林子裡的老朋友們還好嗎？', aff: 3, re: [['jiu', '呵，老狐狸們都還在睡。'], ['jiu', '我在林子口站了一會兒，跟牠們說，我在人間住得很好，不回去了。']] },
      ],
      love: { say: [['jiu', '{P}，我今天回狐仙古林走了一趟，帶了一籃野莓回來。'], ['jiu', '我在林子口跟牠們說，我在人間找到一個要陪的人了。']],
        opts: [
          { t: '下次我跟妳一起去說。', aff: 3, re: [['jiu', '你要去？'], ['jiu', '……好啊。讓那群老狐狸看看，姊姊挑的人長什麼樣子。']] },
          { t: '牠們怎麼說？', aff: 1, re: [['jiu', '呵，一群老狐狸，只會打呵欠。'], ['jiu', '不過有一隻搖了一下尾巴，我就當牠們答應了。']] },
          { t: '野莓會不會有毒？', aff: -3, re: [['jiu', '我說了那麼重要的話，你在擔心莓子？'], ['jiu', '……沒毒啦，吃吧。你這顆腦袋喔。']] },
        ] } },
    { say: [['jiu', '{P}，我今天翻了一下白墨的住客冊。'], ['jiu', '我那一欄，寫的還是「胡九娘，暫住」。']],
      opts: [
        { t: '明天我請白墨改成「長住」。', aff: 3, re: [['jiu', '呵。暫住了這麼多天，也該改了。'], ['jiu', '……叫白墨把字寫大一點。寫好先拿來給我看，寫得不好看，我不認。']] },
        { t: '暫住也住了這麼久了。', aff: 1, re: [['jiu', '是啊，暫住到現在。'], ['jiu', '你們人類的「暫」字，倒是挺長的。']] },
        { t: '那妳的房錢，是不是也該算一算？', aff: -3, re: [['jiu', '你提錢，我就收拾包袱，暫住到別家去。'], ['jiu', '……你怎麼還不攔我？我包袱都拿在手上了。']] },
      ],
      love: { say: [['jiu', '{P}，我今天翻了一下白墨的住客冊。我那一欄，寫的還是「胡九娘，暫住」。'], ['jiu', '呵，暫住了這麼久，你說，要改成什麼才好？']],
        opts: [
          { t: '改成「欠酒錢」。', aff: -3, re: [['jiu', '小心我咬你。'], ['jiu', '欠酒錢的可多了，光是靠門那桌就有三個。你把我跟他們寫在一起？']] },
          { t: '改成「長住」。', aff: 1, re: [['jiu', '也行。不過我想聽的不是這個。'], ['jiu', '你再想想。想不出來，今晚就別進房門。']] },
          { t: '不用寫在住客冊，寫在我旁邊。', aff: 3, re: [['jiu', '……呵，嘴越來越甜了。'], ['jiu', '好。那明天我自己去跟白墨說，叫{她|他}翻到你那一頁。']] },
        ] } },
    { say: [['jiu', '{P}，今晚別吃宵夜了，等一下。'], ['jiu', '我跟阿蓮學了三天，煮了一碗麵。這次換我請你。']],
      opts: [
        { t: '麵有點硬。', aff: 1, re: [['jiu', '硬？阿蓮明明說煮到浮起來就好。'], ['jiu', '……下次我多煮一下。你先吃，不准剩。']] },
        { t: '妳煮的，能吃嗎？', aff: -3, re: [['jiu', '能不能吃，你吃了就知道。'], ['jiu', '吃壞了肚子，姊姊我負責餵你喝藥。']] },
        { t: '吃飽了，就不疼了。', aff: 3, re: [['jiu', '……'], ['jiu', '你這個人，怎麼連這句話都記得。……吃吧，湯要涼了。']] },
      ],
      love: { say: [['jiu', '{P}，今晚別吃宵夜了，等一下。我跟阿蓮學了三天，煮了一碗麵。'], ['jiu', '以前都是別人端麵給我。今天，換我端給一個人。']] } },
  ],
  tie: [
    { say: [['tie', '{P}，手伸出來。不是要看手相啦，是看戒指！'], ['tie', '果然，內側那朵雲都磨平一半了。你是戴著它去揉麵嗎？']],
      opts: [
        { t: '揉麵的時候忘了拿下來。', aff: 1, re: [['tie', '揉麵就算了。剁骨頭的時候一定要拿下來，戒指會變形的！']] },
        { t: '每天戴著，當然會磨。', aff: 3, re: [['tie', '……每天都戴著？'], ['tie', '嘿嘿，那我今晚把雲刻深一點，刻到戴二十年都磨不掉！']] },
        { t: '磨平就磨平，反正是鐵的。', aff: -3, re: [['tie', '那是我一錘一錘敲出來的耶！'], ['tie', '拿來，我敲深一點。這次你就算拿它去刷鍋子，那朵雲也不會掉！']] },
      ],
      love: { say: [['tie', '{P}，你那枚戒指借我一下，我要量一量。'], ['tie', '我說過要打一對的嘛。另一枚要跟你那枚一模一樣，連內側那朵雲歪的角度都要一樣。']],
        opts: [
          { t: '雲刻正一點也沒關係。', aff: 1, re: [['tie', '不行！歪的那朵才是第一枚的樣子。'], ['tie', '一正一歪，就不像一對了。']] },
          { t: '一枚就夠了，不用再打。', aff: -3, re: [['tie', '那另一枚是我要戴的啊！誰說要給你戴兩枚！'], ['tie', '……你沒聽懂就算了。手伸出來，讓我量完再說。']] },
          { t: '另一枚，我想親手幫妳戴上。', aff: 3, re: [['tie', '親、親手？'], ['tie', '……那我要打得大一點。不然到時候套不進去，兩個人在那邊拔，很好笑耶。']] },
        ] } },
    { say: [['tie', '今天有個江湖客出了好高的價，想買大堂那把無鋒劍。'], ['tie', '我說不賣。他就問我，一把沒有鋒的劍到底有什麼用。']],
      opts: [
        { t: '妳怎麼回答他？', aff: 1, re: [['tie', '我說，它是掛著讓人抬頭看的。'], ['tie', '他聽不懂。聽不懂也沒關係，反正不賣。']] },
        { t: '有它在，大堂吵架都小聲了。', aff: 3, re: [['tie', '對吧！我也是這樣跟他說的！'], ['tie', '結果他自己也說不出話來，喝完茶就走了。嘿嘿。']] },
        { t: '價錢好的話，賣了也不錯。', aff: -3, re: [['tie', '{P}！'], ['tie', '那是我爹畫了十幾年、我替他打完的劍！給多少錢都不賣！']] },
      ],
      love: { say: [['tie', '{P}，我剛才去大堂擦那把無鋒劍，擦著擦著就想到我娘。'], ['tie', '我爹打那把劍，是要送給我娘的。……那我以後打的東西，是不是都算送給你的？']],
        opts: [
          { t: '算。我會一樣一樣收好。', aff: 3, re: [['tie', '嘿嘿……那我要打很多很多。'], ['tie', '我爹的劍送不出去。我的不一樣，我的每天都送得到。']] },
          { t: '妳打的鍋鏟也算嗎？', aff: 1, re: [['tie', '當然算！每一把菜刀都算！'], ['tie', '……好像算太多了。那你就全部收下吧。']] },
          { t: '那我房間會堆滿鐵器吧。', aff: -3, re: [['tie', '堆滿才好啊！小偷進去，走兩步就會踢到！'], ['tie', '……好啦，我會打小一點。明天先打一個挖耳朵的。']] },
        ] } },
    { say: [['tie', '{P}，你看我爹這副護腕，我戴起來一直往下滑！'], ['tie', '剛才掄錘掄到一半，它自己飛出去，掉進水桶裡了。']],
      opts: [
        { t: '太大就換一副新的吧。', aff: -3, re: [['tie', '不換！等我的手臂練得跟我爹一樣粗，就戴得住了！'], ['tie', '我從明天開始，多吃兩碗麵。']] },
        { t: '裡面墊一塊布呢？', aff: 1, re: [['tie', '我墊了三塊抹布，現在整隻手聞起來像灶房。'], ['tie', '……你不要笑。三塊裡面，有一塊是擦魚的。']] },
        { t: '手伸過來，我幫妳綁緊。', aff: 3, re: [['tie', '好！要綁很緊喔！'], ['tie', '……嘿嘿，不會掉了。可是我自己解不開，晚上你要再幫我一次。']] },
      ],
      love: { say: [['tie', '{P}，我爹那副護腕太大了，我戴著一直往下滑。'], ['tie', '你幫我綁好不好？……我自己綁也可以啦，可是一隻手很難綁嘛。']],
        opts: [
          { t: '這樣夠緊嗎？', aff: 1, re: [['tie', '再緊一點。……再緊一點。'], ['tie', '好、好了啦！我的手指頭變紫色了！']] },
          { t: '以後每天早上，我都幫妳綁。', aff: 3, re: [['tie', '每天早上？那我就不用拿牙齒咬了！'], ['tie', '……嘿嘿。那你要起得比我早喔，我天沒亮就生火了。']] },
          { t: '我手笨，找灶房的人綁吧。', aff: -3, re: [['tie', '我找過了！他們綁的是粽子結，我一整天都覺得自己要被拿去蒸！'], ['tie', '你綁醜一點沒關係，快啦。']] },
        ] } },
    { say: [['tie', '{P}，你看我的手。這裡、這裡，還有這裡，都是繭。'], ['tie', '今天有位客人帶來的小姑娘牽了我一下，說我的手摸起來像砂紙。']],
      opts: [
        { t: '抹點香膏會不會好一點？', aff: -3, re: [['tie', '抹了香膏，錘子會滑掉的！'], ['tie', '……你也覺得很粗喔。哼。']] },
        { t: '我手上也有，是拿菜刀磨的。', aff: 1, re: [['tie', '真的耶，在食指這邊。'], ['tie', '嘿嘿，那我們兩個都是砂紙。']] },
        { t: '這雙手打出了無鋒劍。', aff: 3, re: [['tie', '……嗯！'], ['tie', '下次那個小姑娘再來，我就帶她去大堂看那把劍。']] },
      ],
      love: { say: [['tie', '{P}，今天有個小姑娘說，我的手摸起來像砂紙。'], ['tie', '……你牽我的時候，會不會也覺得刮手？']],
        opts: [
          { t: '刮手才知道是妳啊。', aff: 1, re: [['tie', '這是什麼話啦！'], ['tie', '……嘿嘿，不過好像也對。']] },
          { t: '是有一點刮。', aff: -3, re: [['tie', '那我明天去買香膏。'], ['tie', '……不行，抹了香膏，錘子會飛出去。那你忍一下，忍久了就習慣了。']] },
          { t: '不會。我就喜歡這雙手。', aff: 3, re: [['tie', '真、真的？'], ['tie', '……那你以後多牽一點。牽久了，說不定就變軟了。']] },
        ] } },
    { say: [['tie', '{P}！快來，爐子的火還沒退，我在邊上埋了兩條地瓜。'], ['tie', '一條給你。剝皮的時候小心，裡面燙得跟鐵水一樣。']],
      opts: [
        { t: '我們一人一半，兩條都嚐。', aff: 3, re: [['tie', '好主意！'], ['tie', '這條烤得比較焦，焦的這半給我。我最喜歡吃焦的。']] },
        { t: '大半夜吃地瓜，會脹氣吧。', aff: -3, re: [['tie', '地瓜就是要大半夜吃才好吃啊！'], ['tie', '你先拿著暖手，暖一暖再說。……你看，你已經在剝皮了。']] },
        { t: '拿鍛爐烤地瓜，妳爹會罵吧？', aff: 1, re: [['tie', '會吧。'], ['tie', '可是我小時候第一次吃烤地瓜，就是在我爹的爐子邊吃的。']] },
      ],
      love: { say: [['tie', '{P}，爐子的火還沒退，我在邊上埋了地瓜。'], ['tie', '只烤了一條，因為想跟你分著吃。……才不是因為只剩一條！']],
        opts: [
          { t: '半夜吃這個，明天會胖吧。', aff: -3, re: [['tie', '胖一點比較好啊，風才吹不走。'], ['tie', '這半條大的給你。明天早上你要是胖了，我讓你打一百錘，打完就瘦了。']] },
          { t: '焦的那頭給妳，妳喜歡。', aff: 3, re: [['tie', '你怎麼知道我喜歡吃焦的？'], ['tie', '……嘿嘿，你都記得喔。那下次換我記你喜歡吃的。']] },
          { t: '那我剝皮，妳吹涼。', aff: 1, re: [['tie', '好！'], ['tie', '……呼、呼。好了，第一口給你。']] },
        ] } },
    { say: [['tie', '{P}，我在寫一張單子，上面是客棧每個人用的傢伙。'], ['tie', '阿蓮姊的鍋鏟、大家的菜刀……就差你的還沒寫。你想要我打什麼？']],
      opts: [
        { t: '我什麼都不缺。', aff: 1, re: [['tie', '騙人，你的菜刀柄都鬆了。'], ['tie', '那我就寫「菜刀一把，柄要包布」。']] },
        { t: '打鐵太吵，先別打了吧。', aff: -3, re: [['tie', '我又沒有半夜打！……上次那個不算，上次是有靈感。'], ['tie', '單子上你那一欄，我先寫「塞耳朵的」。這個打起來很小聲。']] },
        { t: '打一把鐵算盤，好不好？', aff: 3, re: [['tie', '鐵的算盤，好像很好玩耶！'], ['tie', '珠子我一顆一顆磨圓，撥起來會叮叮響！……不過會很重，你要先練手臂。']] },
      ],
      love: { say: [['tie', '{P}，我在寫一張單子，上面是客棧每個人用的傢伙。'], ['tie', '你那一欄我寫了好多，又全部塗掉。給你的東西，我想打一樣只有你會用的。']],
        opts: [
          { t: '妳打什麼，我都用一輩子。', aff: 3, re: [['tie', '那我得打一個，用一輩子都不會壞的才行。'], ['tie', '……一輩子有多久啊？厚度要怎麼算？不管了，打厚一點！']] },
          { t: '跟大家一樣就好啦。', aff: -3, re: [['tie', '不要！大家的是大家的！'], ['tie', '那我去偷看你一整天，看你最常拿什麼。……我都說出來了，你明天不要故意亂拿喔。']] },
          { t: '一把趁手的菜刀就好。', aff: 1, re: [['tie', '菜刀大家都有啊。'], ['tie', '……好吧，那我在刀柄上刻一朵雲，跟戒指上的一樣。']] },
        ] } },
    { say: [['tie', '{P}，剛才天上掉了一顆流星！往西邊山後面去了！'], ['tie', '你說，那會不會是一塊天外隕鐵？']],
      opts: [
        { t: '流星都燒光了，哪剩得下。', aff: -3, re: [['tie', '我爹說，隕鐵就是燒不光的那一塊！'], ['tie', '我明天去山後面找。要是找到了，你要跟流星說對不起。']] },
        { t: '明天去西邊山裡找找看？', aff: 1, re: [['tie', '想是想啦……'], ['tie', '不過我現在知道了，好東西不一定要從天上掉下來。']] },
        { t: '妳許願了沒？', aff: 3, re: [['tie', '許了！'], ['tie', '我許爐火一直旺、客棧一直熱鬧。……說出來是不是就不靈了？']] },
      ],
      love: { say: [['tie', '{P}，剛才天上掉了一顆流星，我來不及叫你。'], ['tie', '我一個人許了兩個願。一個給我，一個給你。']],
        opts: [
          { t: '給我的那個是什麼？', aff: 1, re: [['tie', '不能說！說了就不靈了。'], ['tie', '……反正是好的。跟我的那個，差不多。']] },
          { t: '那下一顆，我們一起許。', aff: 3, re: [['tie', '好！'], ['tie', '那我們今晚就坐在這裡等。等到睏了也沒關係，我借你靠。']] },
          { t: '許兩個，不會太貪心嗎？', aff: -3, re: [['tie', '是一人一個啊，剛剛好，哪有貪心！'], ['tie', '你那個，我許的是「不要再把鍋子燒焦」。你要是不要，我就拿去送給灶房的人。']] },
        ] } },
    { say: [['tie', '{P}，跟你說一件事，你不要笑我。'], ['tie', '要是哪天有個女劍客站在大堂，抬頭看那把無鋒劍看了很久……你一定要來叫我。']],
      alt: [{ when: () => After171.done('tie'),   // v198：後話裡她已經來過，留下劍鞘走了
        say: [['tie', '{P}，今天又有人抬頭看那把劍，看了好久。'], ['tie', '我跑出去一看，是個賣布的大叔。他說他在看橫樑會不會掉下來。']],
        opts: [
          { t: '她知道劍在這裡，會再來的。', aff: 3, re: [['tie', '嗯。'], ['tie', '……不來也沒關係。她看過劍了，我也知道她看過了。']] },
          { t: '別再等了，她都走了。', aff: -3, re: [['tie', '我沒有在等！'], ['tie', '……我只是出去看一下而已。看一下又不會怎樣。']] },
          { t: '妳每次都會跑出去看喔？', aff: 1, re: [['tie', '會啊！'], ['tie', '只要有人說「那把劍」，我的腳就自己動了。']] },
        ],
        love: { say: [['tie', '{P}，今天我站在那把劍底下看了好久。'], ['tie', '爹畫的圖，我打的劍，她留下的鞘。……我在想，旁邊要是能再掛一樣我跟你一起做的就好了。']],
          opts: [
            { t: '橫樑會不會太重？', aff: -3, re: [['tie', '……我打的掛環，再掛十把都不會掉。'], ['tie', '哼，我在跟你說這個，你在想橫樑。']] },
            { t: '那明天就來做，做什麼都好。', aff: 3, re: [['tie', '真的？那我現在就去挑鐵！'], ['tie', '……你不用很會打，歪歪的才看得出來是我們兩個做的。']] },
            { t: '我又不會打鐵。', aff: 1, re: [['tie', '我教你啊！你幫我拉風箱也算！'], ['tie', '……拉一下就算，我說了算。']] },
          ] } }],
      opts: [
        { t: '好，我一定第一個叫妳。', aff: 3, re: [['tie', '嗯！'], ['tie', '……就算不是她，我也想問問那個人，看到那把劍的時候在想什麼。']] },
        { t: '來來往往的劍客那麼多。', aff: -3, re: [['tie', '我知道很多啦。'], ['tie', '……我只是說說而已。你就當我沒說。']] },
        { t: '妳記得她長什麼樣子嗎？', aff: 1, re: [['tie', '不記得。我那時候太小了。'], ['tie', '可是我想，她看到那把劍，應該就知道是誰打的。']] },
      ],
      love: { say: [['tie', '{P}，要是哪天有個女劍客抬頭看那把無鋒劍看了很久，你要來叫我喔。'], ['tie', '我想跟她說，爹要送她的那把劍，打完了。……還有，我現在過得很好，身邊有你。']],
        opts: [
          { t: '她說不定不會來了。', aff: -3, re: [['tie', '我知道啊。我已經等了十幾年，再等幾年也不會少一塊肉。'], ['tie', '……而且現在有你陪我一起等，你要負責看下午。我看早上。']] },
          { t: '到時候我陪妳一起過去。', aff: 3, re: [['tie', '……嗯。'], ['tie', '我怕我一開口就哭。你在旁邊的話，我應該說得出話。']] },
          { t: '她一定會很高興。', aff: 1, re: [['tie', '會嗎？'], ['tie', '……希望會。我爹那個脾氣，她以前應該也很頭痛吧。']] },
        ] } },
    { say: [['tie', '{P}，我用我打的那口鍋炒了一盤辣子雞！'], ['tie', '阿蓮姊吃了一口，就跑去喝了半缸水。你敢不敢吃？']],
      opts: [
        { t: '少放點辣椒再炒一次？', aff: 1, re: [['tie', '少放就不好吃了啊。'], ['tie', '好啦，下次放一半。只放一半喔。']] },
        { t: '我還想活到明天。', aff: -3, re: [['tie', '有那麼誇張嗎！'], ['tie', '……哼，我自己吃。辣死也是我的事。']] },
        { t: '敢，拿來，配一大碗白飯。', aff: 3, re: [['tie', '嘿嘿，我就知道你敢！'], ['tie', '……你怎麼都不講話？啊，你是不是張不開嘴了？']] },
      ],
      love: { say: [['tie', '{P}，我用我打的那口鍋炒了一盤辣子雞。'], ['tie', '這次辣椒只放一半。上次你吃完，嘴唇腫了一整晚。']],
        opts: [
          { t: '其實我比較想吃清淡的。', aff: -3, re: [['tie', '你怎麼不早說！我切了半個時辰的辣椒，手指頭現在還在燙。'], ['tie', '……那我們去吃豆腐腦。這盤留給半夜偷吃的那個人，讓他也燙一下。']] },
          { t: '一半也還是很辣吧。', aff: 1, re: [['tie', '一半很少了啦！'], ['tie', '……好啦，下次放四分之一。不能再少了。']] },
          { t: '妳還記得我怕辣啊。', aff: 3, re: [['tie', '你那天明明辣到流眼淚，還一直說好吃。'], ['tie', '……笨蛋，以後不准硬撐。你一直喝水，水缸都被你喝到見底了。']] },
        ] } },
    { say: [['tie', '{P}，今天晚上關門的時候，門是不是都不會吱吱叫了？'], ['tie', '我把客棧所有的門軸，都換成我打的了！一共二十三個！']],
      opts: [
        { t: '鐵料錢記帳了嗎？', aff: -3, re: [['tie', '你就只會先問錢！'], ['tie', '是用打剩的邊角料啦，一文錢都沒花！你要不要先謝謝我？……好，我聽到了，再說一次。']] },
        { t: '我房門那個，是不是特別順？', aff: 3, re: [['tie', '你發現了！'], ['tie', '你那扇我多磨了一遍。你每天最晚睡，關門的時候總是怕吵到大家。']] },
        { t: '難怪今天這麼安靜。', aff: 1, re: [['tie', '對吧對吧！'], ['tie', '以後半夜有誰偷溜去灶房，就聽不出來了。……咦，這樣好像不太好？']] },
      ],
      love: { say: [['tie', '{P}，今天晚上關門，門都不會吱吱叫了吧？我把門軸全換了。'], ['tie', '你房門那個，我多磨了兩遍。這樣你半夜下樓來看我打鐵，就不會吵醒別人了。']],
        opts: [
          { t: '那我以後每晚都下來。', aff: 3, re: [['tie', '嘿嘿……那我把爐子邊那張凳子擦乾淨，那是你的位子。'], ['tie', '不過你來的時候，還是先咳一聲。上次你站在我後面，我差點把錘子丟出去。']] },
          { t: '妳的手沒被磨傷吧？', aff: 1, re: [['tie', '一點點啦。'], ['tie', '你幹嘛那個表情，打鐵的人哪有不起水泡的。']] },
          { t: '我很少半夜下樓啊。', aff: -3, re: [['tie', '那、那以後就多下來啊！'], ['tie', '不然你沒事就開開關關幾次。我磨了兩遍耶，你都不聽一下它多安靜。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['tie', '{P}，你房間窗邊那串叮叮響的東西，是我掛的。'], ['tie', '打剩的鐵片，我磨薄了串起來。風一吹就響，半夜醒來就不會覺得太安靜。']],
      opts: [
        { t: '難怪今晚聽到叮叮聲。', aff: 1, re: [['tie', '好聽吧？'], ['tie', '每一片我都敲過，聲音高低都不一樣。']] },
        { t: '我會一直掛著。', aff: 3, re: [['tie', '嘿嘿。'], ['tie', '生鏽了就拿來給我，我幫你重新磨亮。']] },
        { t: '我還以為是有賊。', aff: -3, re: [['tie', '賊哪會叮叮響啦！'], ['tie', '……你差點拿掃把把它打下來，對不對。']] },
      ],
      love: { say: [['tie', '{P}，你窗邊那串叮叮響的，是我掛的。'], ['tie', '用打你那枚戒指剩下的鐵片做的。風一吹，你就會想到我。……不想也不行！']],
        opts: [
          { t: '就算沒有風，我也會想。', aff: 3, re: [['tie', '……你、你怎麼突然說這種話。'], ['tie', '哼，那我把它掛低一點，你伸手就碰得到。']] },
          { t: '聲音好清，跟妳一樣。', aff: 1, re: [['tie', '我哪有那麼清。'], ['tie', '……嘿嘿，不過我喜歡你這樣說。']] },
          { t: '半夜響起來，會不會吵？', aff: -3, re: [['tie', '那我在中間綁一條布，讓它小聲一點。'], ['tie', '可是不准拿下來喔。我從樓下看得到。']] },
        ] } },
    { say: [['tie', '{P}，下雨天爐子點不起來，我好無聊喔。'], ['tie', '你教我打算盤好不好？我想知道，你每天晚上在櫃檯撥來撥去的到底是什麼。']],
      opts: [
        { t: '那是客棧的帳，很無聊的。', aff: 1, re: [['tie', '你每天都在做的事，我才不覺得無聊。'], ['tie', '教我嘛，以後你忙不過來，我幫你撥。']] },
        { t: '好，先從加法開始。', aff: 3, re: [['tie', '好！'], ['tie', '……珠子好小，我手指一撥就撥了三顆。這比打鐵難多了。']] },
        { t: '妳確定不會把珠子撥斷？', aff: -3, re: [['tie', '我才沒有那麼粗魯！'], ['tie', '……好啦，我輕輕撥。斷了我再打一顆鐵的賠你。']] },
      ],
      love: { say: [['tie', '{P}，下雨天爐子點不起來，我好無聊喔。'], ['tie', '你教我打算盤好不好？我坐你旁邊，你撥一下，我學一下。']],
        opts: [
          { t: '好，手指放這裡。', aff: 1, re: [['tie', '……你的手指好冰喔。'], ['tie', '等一下，我先幫你搓一搓再學。算盤又不會跑掉。']] },
          { t: '學會了，帳本分妳一半。', aff: 3, re: [['tie', '那以後櫃檯也要擺兩張凳子。你一張，我一張。'], ['tie', '嘿嘿，有客人來結帳，我就說「{你}等一下喔」，然後慢慢撥。']] },
          { t: '妳坐太近了，我會算錯。', aff: -3, re: [['tie', '你平常一個人算，也會算錯啊！'], ['tie', '好啦，我坐到對面去。……對面看，字都是反的，我怎麼學！']] },
        ] } },
    { say: [['tie', '{P}，昨晚是你幫我蓋的被子吧？'], ['tie', '我在爐子邊睡著了，醒來身上多了一條被子。被角還壓了一把小鐵鉗，怕被風吹走。']],
      opts: [
        { t: '看妳睡得很熟，就沒叫妳。', aff: 3, re: [['tie', '嘿嘿……'], ['tie', '下次你可以叫我啦。不過……如果你不叫，我也不會生氣。']] },
        { t: '不是我喔，大概是誰經過吧。', aff: -3, re: [['tie', '少裝了。那把鐵鉗壓的位置，跟你壓帳本的位置一模一樣。'], ['tie', '而且被子上有蔥油餅的味道。昨天晚上只有你在吃蔥油餅。']] },
        { t: '爐子邊很危險，回房睡吧。', aff: 1, re: [['tie', '我知道啦。'], ['tie', '可是打完鐵全身熱熱的，一坐下來就睡著了嘛。']] },
      ],
      love: { say: [['tie', '{P}，昨晚是你幫我蓋的被子吧？'], ['tie', '我在爐子邊睡著了，醒來的時候，身上蓋的是你房裡那條被子。']],
        opts: [
          { t: '妳睡著的時候在說夢話。', aff: 1, re: [['tie', '我說了什麼！'], ['tie', '……不准說！不管我說了什麼，都不准說！']] },
          { t: '被子明天記得還我。', aff: -3, re: [['tie', '你昨天晚上不就沒被子蓋了？笨蛋！'], ['tie', '我洗好、曬好再還你。在那之前，我拿我的跟你換。我的有鐵鏽味，你將就一下。']] },
          { t: '下次我陪妳坐到妳睡著。', aff: 3, re: [['tie', '真的？'], ['tie', '……那我要裝睡。這樣你就會一直坐著了。']] },
        ] } },
    { say: [['tie', '{P}，你要不要試試我的錘子？'], ['tie', '你每次看我掄錘都看得很認真。來，握這裡。']],
      opts: [
        { t: '教我敲一下，打個小東西。', aff: 3, re: [['tie', '好啊！'], ['tie', '手腕放鬆，眼睛看鐵不要看錘……噹！你看，這是你打的第一下。']] },
        { t: '好重……妳每天都掄這個？', aff: 1, re: [['tie', '對啊，一天掄上千下。'], ['tie', '嘿嘿，現在知道我的手為什麼這麼有力了吧。']] },
        { t: '我看就好，怕砸到腳。', aff: -3, re: [['tie', '我在旁邊，哪會讓你砸到腳。'], ['tie', '……好吧，膽小鬼。那你幫我拉風箱。']] },
      ],
      love: { say: [['tie', '{P}，你要不要試試我的錘子？'], ['tie', '我站你後面，扶著你的手。……你、你不要回頭看我，看鐵！']],
        opts: [
          { t: '好，我專心。', aff: 1, re: [['tie', '對，手腕放鬆……'], ['tie', '噹！你看，這是你打的第一下。']] },
          { t: '錘子好重，換小的好不好？', aff: -3, re: [['tie', '我好不容易才想到這個辦法的耶……'], ['tie', '好啦，換小的。小的更不好拿，更要我扶。']] },
          { t: '妳一直看我，我怎麼看鐵？', aff: 3, re: [['tie', '誰、誰看你了！'], ['tie', '……噹！好了，你打的第一下。敲歪了，可是我要留著。']] },
        ] } },
    { cond: () => [10, 11, 12, 1, 2].includes(State.month()), say: [['tie', '{P}，今晚好冷喔，你手都凍紅了。'], ['tie', '來爐子邊烤一下。我剛收火，鐵還是溫的，貼著很舒服。']],
      opts: [
        { t: '溫的鐵？不會燙傷嗎？', aff: -3, re: [['tie', '我說溫的就是溫的啦！'], ['tie', '……你連我看火都不相信喔。哼。']] },
        { t: '借我暖一下就好。', aff: 1, re: [['tie', '慢慢暖。'], ['tie', '這塊鐵是我今天打的鍋底，暖完了明天就可以炒菜了。']] },
        { t: '妳也坐過來，一起烤。', aff: 3, re: [['tie', '好！'], ['tie', '嘿嘿，兩個人擠在爐子邊，比一個人暖多了。']] },
      ],
      love: { say: [['tie', '{P}，今晚好冷喔，你手都凍紅了。'], ['tie', '爐子剛收火。……其實我的手比爐子還暖，你要不要試試？']],
        opts: [
          { t: '那就借我握一下。', aff: 3, re: [['tie', '……嗯。'], ['tie', '你看，比爐子暖吧。握到你的手不冰為止，不准放開。']] },
          { t: '妳的手怎麼這麼熱？', aff: 1, re: [['tie', '打鐵的人手都很熱。'], ['tie', '……現在可能還有別的原因啦。']] },
          { t: '我去爐子邊烤就好。', aff: -3, re: [['tie', '那你烤吧。我、我也在旁邊烤。'], ['tie', '……爐子好像快熄了喔。你看，真的快熄了。']] },
        ] } },
  ],
  xuan: [
    { say: [['xuan', '{P}，那張同道符你還收著嗎？'], ['xuan', '貧道越想越不甘心，背面那塊墨漬太醜了。想拿回來重畫……可是師父說，一輩子只能畫一張。']],
      opts: [
        { t: '我就喜歡那塊墨漬。', aff: 3, re: [['xuan', '真的假的？'], ['xuan', '……那是貧道畫第十八張的時候手抖滴下去的。你喜歡的話，就留著吧。']] },
        { t: '只能畫一張，就別重畫了。', aff: 1, re: [['xuan', '嗯，不能重畫。'], ['xuan', '……那塊墨漬，就當作是貧道蓋的印吧。']] },
        { t: '我好像放在抽屜裡忘了。', aff: -3, re: [['xuan', '貧道畫壞了十七張才畫成的耶！'], ['xuan', '你現在就去翻抽屜！貧道在這裡數，數到一百，數完就要哭給你看！']] },
      ] },
    { say: [['xuan', '師父來信說，這回的經要抄十遍。'], ['xuan', '貧道抄到第三遍，手已經不是自己的了……{P}，你的字跟貧道像不像？']],
      opts: [
        { t: '抄完了有宵夜。', aff: 1, re: [['xuan', '無量天尊！'], ['xuan', '貧道突然覺得，手又是自己的了。']] },
        { t: '我陪{妳|你}抄，順便磨墨。', aff: 3, re: [['xuan', '好！有人磨墨，抄起來快多了。'], ['xuan', '……你磨得太濃了，筆都拖不動。不過這樣比較不睏，就這樣吧。']] },
        { t: '像啊，我幫{妳|你}抄幾遍。', aff: -3, re: [['xuan', '真的？……不對不對！'], ['xuan', '師父一眼就看得出來。上回師兄找人代抄，被罰跪了三炷香。你差點害了貧道！']] },
      ] },
    { say: [['xuan', '{P}，貧道今天又去了一趟亂葬崗。'], ['xuan', '墳上的草長得很好。貧道跟娘說了客棧的事，說到一半，自己先笑了。']],
      opts: [
        { t: '{妳|你}一個人去那種地方？', aff: -3, re: [['xuan', '那裡是貧道的娘住的地方。'], ['xuan', '……不是「那種地方」。']] },
        { t: '路上還順利嗎？', aff: 1, re: [['xuan', '白天的亂葬崗只有野草跟蚱蜢。'], ['xuan', '貧道抓了一隻蚱蜢，想想又放了。在娘面前殺生不太好。']] },
        { t: '{妳|你}跟她說了什麼？', aff: 3, re: [['xuan', '說客棧的飯很好吃，說貧道的符畫正了。'], ['xuan', '……還說了你。說有個人，願意陪貧道走夜路。']] },
      ] },
    { say: [['xuan', '今天有位客人的孩子發燒，貧道替他搖了一陣鈴。'], ['xuan', '燒是喝了藥才退的。可是孩子聽著鈴聲，就不哭了。']],
      opts: [
        { t: '孩子是被鈴聲嚇到不敢哭吧。', aff: -3, re: [['xuan', '才不是！'], ['xuan', '……好吧，一開始可能有一點。可是後來是真的睡著了！']] },
        { t: '這只鈴，終於替活人搖了。', aff: 3, re: [['xuan', '對！這是第一次真的拿來替人祈福。'], ['xuan', '搖完以後，貧道心裡也輕了一點。']] },
        { t: '鈴聲能安神嗎？', aff: 1, re: [['xuan', '師父說，鈴聲是告訴人「有人在」。'], ['xuan', '……貧道以前在亂葬崗搖它，也是想告訴自己有人在。']] },
      ] },
    { say: [['xuan', '貧道要畫傳音符給師父報平安。'], ['xuan', '{P}，你要不要也跟師父說一句？師父說，想聽聽收留貧道的人是什麼聲音。']],
      opts: [
        { t: '跟師父說{她|他}又偷吃宵夜。', aff: -3, re: [['xuan', '不准說！'], ['xuan', '傳音符燒出去就收不回來了！你要害貧道被罰抄一百遍嗎！']] },
        { t: '我會緊張，說什麼好？', aff: 1, re: [['xuan', '隨便說一聲問好就行了。'], ['xuan', '……可是你一緊張，貧道也跟著緊張了。符會畫歪的！']] },
        { t: '跟師父說，{她|他}每天都吃很飽。', aff: 3, re: [['xuan', '……你怎麼知道貧道最想讓師父聽這句。'], ['xuan', '師父說過，吃得下飯的人命硬。他聽了一定會笑。']] },
      ] },
    { say: [['xuan', '今天有客人站在門口，指著那兩張鎮宅符笑了好久。'], ['xuan', '他問貧道，歪的那張是不是小孩子畫的。']],
      opts: [
        { t: '{妳|你}怎麼回答？', aff: 1, re: [['xuan', '貧道說，是貧道以前畫的。'], ['xuan', '……其實也沒有很久以前。可是那時候的貧道，確實像個小孩。']] },
        { t: '歪的那張也很靈，大家都知道。', aff: 3, re: [['xuan', '對吧！'], ['xuan', '貧道決定了，兩張都留著。以後畫出更好的，就變成三張對照。']] },
        { t: '舊的那張，撕了吧。', aff: -3, re: [['xuan', '不撕。'], ['xuan', '那張雖然歪，可是客棧剛收留貧道的時候，就是它在守門。']] },
      ] },
    { say: [['xuan', '{P}，睡前陪貧道巡一圈符好不好？'], ['xuan', '客棧每扇門上的符，貧道每晚都要摸一遍，看看有沒有被風吹翹。']],
      opts: [
        { t: '風吹翹了，明天再貼就好。', aff: -3, re: [['xuan', '明天就晚了。'], ['xuan', '……妖怪又不會等到天亮。貧道自己去。']] },
        { t: '每晚都巡？不累嗎？', aff: 1, re: [['xuan', '不累。貧道一邊巡，一邊想明天早飯吃什麼。'], ['xuan', '走到灶房那扇門的時候，都會想很久。']] },
        { t: '走吧，{妳|你}走前面。', aff: 3, re: [['xuan', '對，貧道走前面！'], ['xuan', '……你走路好輕喔。貧道回頭了三次，都以為你不見了。你可不可以一邊走一邊唱歌？']] },
      ] },
    { say: [['xuan', '師父的信裡說，師兄們聽說貧道畫出了安魂符，都不信。'], ['xuan', '大師兄還說，一定是貧道把別人的符描下來的。']],
      alt: [{ when: () => After171.done('xuan'),   // v198：後話裡師父親眼看{她|他}畫成了，師兄們也湊錢做了新道袍
        say: [['xuan', '師兄們託人送信來了。符的事，師父回去都跟他們說了。'], ['xuan', '大師兄還是說貧道是描的。可是信裡夾了一張空白的符紙，叫貧道畫一張給他。']],
        opts: [
          { t: '他是想要{妳|你}畫的符吧。', aff: 3, re: [['xuan', '……真的耶。'], ['xuan', '那貧道偏要畫得特別好，讓他捨不得貼。']] },
          { t: '要是又畫歪了怎麼辦？', aff: -3, re: [['xuan', '{P}！'], ['xuan', '……貧道現在很少畫歪了。你不要嚇貧道，手會抖。']] },
          { t: '那{妳|你}要不要畫？', aff: 1, re: [['xuan', '要畫。'], ['xuan', '貧道還要在背面寫「不是描的」，寫得大大的。']] },
        ] }],
      opts: [
        { t: '{妳|你}自己知道是真的就好。', aff: 3, re: [['xuan', '嗯！不過大師兄不信，貧道還是很想給他看一次！'], ['xuan', '貧道要畫一張很大的，像門板那麼大，寄回去給他貼在床上！']] },
        { t: '{妳|你}以前確實常畫歪啊。', aff: -3, re: [['xuan', '以前是以前！'], ['xuan', '……你跟大師兄是一夥的嗎。']] },
        { t: '畫一張寄回去給他們看？', aff: 1, re: [['xuan', '寄回去，他們也會說是描的。'], ['xuan', '……算了，貧道也不用再證明什麼了。']] },
      ] },
    { say: [['xuan', '{P}，貧道熬了一鍋湯，你先嚐。'], ['xuan', '……先說好，裡面那塊排骨是自己掉進去的，不是貧道放的。']],
      opts: [
        { t: '這是道觀的祕方嗎？', aff: 1, re: [['xuan', '祕方是清湯，排骨是貧道加的。'], ['xuan', '……所以這一鍋，算是貧道自己的祕方。']] },
        { t: '道士喝排骨湯，不算破戒？', aff: -3, re: [['xuan', '你一定要說破嗎！'], ['xuan', '那你喝湯，骨頭給貧道。貧道只是幫你拿著，拿著不算吃！']] },
        { t: '排骨很香，再來一碗。', aff: 3, re: [['xuan', '無量天尊，你懂！'], ['xuan', '修心要先修胃，這是師父說的。貧道只是照做而已。']] },
      ] },
    { say: [['xuan', '{P}，貧道替客棧裡每個人都畫了一張平安符。'], ['xuan', '大家的都畫好了，只剩你的。畫了好幾張，都覺得不夠好。']],
      opts: [
        { t: '我不信這個，不用畫了。', aff: -3, re: [['xuan', '貧道畫給你，又不是要你信。是要你平安。'], ['xuan', '你不信，貧道就貼在你鞋底。你走到哪裡，它就跟到哪裡。']] },
        { t: '隨便畫一張就好啦。', aff: 1, re: [['xuan', '不能隨便！'], ['xuan', '一想到你，就想到亂葬崗那晚，還有你半夜還在算帳的樣子……想的事太多，筆就歪了。']] },
        { t: '那我陪{妳|你}，等{妳|你}畫好。', aff: 3, re: [['xuan', '好。'], ['xuan', '……說也奇怪，你坐在旁邊，貧道的筆就穩了。大概是同道符的關係吧。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['xuan', '{P}，貧道教你畫一張最簡單的符。'], ['xuan', '筆要一口氣畫到底，中間不能停。來，屏住氣。']],
      opts: [
        { t: '畫好了……好像有點歪。', aff: 1, re: [['xuan', '有一點？'], ['xuan', '……比貧道第一張還歪。不過沒關係，歪的符，貧道最有經驗了。']] },
        { t: '畫符這麼難，我還是看就好。', aff: -3, re: [['xuan', '一張都還沒畫完就放棄？'], ['xuan', '……貧道以前畫壞一百張都沒放棄耶。']] },
        { t: '{妳|你}先畫一次給我看。', aff: 3, re: [['xuan', '好！你看清楚……'], ['xuan', '……咦，貧道這張也歪了。你在旁邊看，貧道會緊張啦。']] },
      ] },
    { say: [['xuan', '{P}，貧道煮了兩碗清茶泡飯。'], ['xuan', '就是那天你煮的、在墳前吃的那種。這次換貧道煮。']],
      opts: [
        { t: '好，我們一人一碗。', aff: 3, re: [['xuan', '嗯！'], ['xuan', '……那天你沒有催貧道。貧道一直記得。所以今天這碗，貧道請你。']] },
        { t: '茶是用什麼茶？', aff: 1, re: [['xuan', '灶房最便宜的那種。'], ['xuan', '那天也是。便宜的茶泡飯，吃起來最像那天。']] },
        { t: '晚上吃泡飯，會不會不夠飽？', aff: -3, re: [['xuan', '這碗不是為了飽的！'], ['xuan', '……你這樣一說，貧道的肚子也叫了。等一下，貧道再去拿兩個饅頭。四個好了。']] },
      ] },
    { say: [['xuan', '{P}，等哪天客棧不忙，貧道想回山上看師父一趟。'], ['xuan', '讓他看看貧道現在畫的符。……順便喝他煮的湯。']],
      opts: [
        { t: '{妳|你}不會就不回來了吧？', aff: -3, re: [['xuan', '當然會回來！'], ['xuan', '……你怎麼會這樣想。貧道的同道符都送出去了耶。']] },
        { t: '好，客棧的事我會顧好。', aff: 1, re: [['xuan', '嗯。'], ['xuan', '貧道最多去三天。第四天一定回來，不然門口的鎮宅符會想貧道。']] },
        { t: '記得幫我跟師父問好。', aff: 3, re: [['xuan', '一定！'], ['xuan', '貧道還要跟師父說，山下有個人，每天都記得替貧道留飯。']] },
      ] },
    { say: [['xuan', '{P}，你今天晚飯只吃了半碗。'], ['xuan', '師父說，吃得下飯的人命硬。你只吃半碗，命就只有一半硬。']],
      opts: [
        { t: '{妳|你}連我吃幾碗都在看？', aff: 3, re: [['xuan', '當然要看！你碗裡剩的那半碗，貧道從剛才就一直在看！'], ['xuan', '……不是，貧道是擔心你。你真的不吃了嗎？']] },
        { t: '命硬一半也夠用了吧。', aff: -3, re: [['xuan', '不夠！'], ['xuan', '……你不吃，貧道就坐在這裡唸經，唸到你吃為止。']] },
        { t: '今天太忙，忘了吃。', aff: 1, re: [['xuan', '忙也要吃。'], ['xuan', '貧道留了一個饅頭。……本來是貧道的宵夜，現在給你。']] },
      ] },
    { say: [['xuan', '{P}，跟貧道一起打坐好不好？'], ['xuan', '睡前坐一刻鐘，心會比較靜。你每天算帳算到頭昏，最需要這個。']],
      opts: [
        { t: '好，我試試。', aff: 1, re: [['narr', '一刻鐘以後，你的頭一點一點地往旁邊歪。'], ['xuan', '……睡著了。算了，這也算心靜了吧。']] },
        { t: '打坐不就是閉眼睛發呆？', aff: -3, re: [['xuan', '才不是發呆！'], ['xuan', '……好吧，貧道有時候也在發呆。可是那是很用心的發呆。']] },
        { t: '{妳|你}坐到睡著，我會叫{妳|你}。', aff: 3, re: [['xuan', '貧道才不會睡著！'], ['xuan', '……要是真的睡著了，記得拿個包子在貧道鼻子前面晃一下。']] },
      ] },
  ],
  jinling: [
    { say: [['jinling', '手伸出來。'], ['jinling', '……一顆糖而已，幹嘛那種表情。我圍裙口袋裡多的是。']],
      opts: [
        { t: '謝啦，是什麼口味？', aff: 1, re: [['jinling', '桂花的。'], ['jinling', '含著吃，不准咬。咬碎了就不甜了。']] },
        { t: '吃糖會蛀牙喔。', aff: -3, re: [['jinling', '我是廚子，牙比你好多了。'], ['jinling', '……不要就還我。']] },
        { t: '妳心煩的時候才吃糖吧？', aff: 3, re: [['jinling', '……你怎麼知道？'], ['jinling', '哼，今天沒有心煩。今天是想分給你，才拿出來的。']] },
      ],
      love: { say: [['jinling', '{P}，手伸出來。'], ['jinling', '我圍裙口袋裡的糖，以前只給自己吃。現在左邊口袋是我的，右邊口袋是你的。']],
        opts: [
          { t: '那妳心煩的時候，換我分妳。', aff: 3, re: [['jinling', '……誰說我會心煩。'], ['jinling', '……好啦。到時候你剝好了，直接塞給我。']] },
          { t: '右邊口袋現在有幾顆？', aff: 1, re: [['jinling', '五顆。'], ['jinling', '一天一顆，吃完了再跟我要。不准一次吃光。']] },
          { t: '我其實不太愛吃甜的。', aff: -3, re: [['jinling', '那右邊口袋我就改裝花椒。'], ['jinling', '你下次亂摸，自己負責。']] },
        ] } },
    { say: [['jinling', '{P}，明天早上又是白糖粥的日子了。'], ['jinling', '今晚你來顧火。……不是要你幫忙，是我顧火的話，鍋底就不會焦。']],
      opts: [
        { t: '要顧多久？', aff: 1, re: [['jinling', '一個時辰。'], ['jinling', '中間你可以打瞌睡。打瞌睡的時候，鍋底最容易焦。']] },
        { t: '包在我身上，我最會燒焦。', aff: 3, re: [['jinling', '這有什麼好得意的。'], ['jinling', '……不過焦得剛剛好的，算你有一點天分。就這一點。']] },
        { t: '鍋底焦了不是很難洗嗎？', aff: -3, re: [['jinling', '你！'], ['jinling', '……算了，我自己顧，焦不焦隨便它。']] },
      ],
      love: { say: [['jinling', '{P}，今晚灶房那只砂鍋，你來顧火。'], ['jinling', '我娘煮那鍋粥的時候顧不了火，因為手上抱著我。……現在換你顧火，我就坐在你旁邊。']],
        opts: [
          { t: '妳顧火不是比較穩嗎？', aff: -3, re: [['jinling', '穩是穩，可是就不是那個味道了。'], ['jinling', '……你真的一點都不懂。']] },
          { t: '好，焦了不准罵我。', aff: 1, re: [['jinling', '要是不焦，我才要罵你。'], ['jinling', '……不過也不能全焦。算了，我還是在旁邊看著好了。']] },
          { t: '睏了就靠著我，沒關係。', aff: 3, re: [['jinling', '誰要打瞌睡……'], ['jinling', '……只靠一下。鍋底焦了，是你的事。']] },
        ] } },
    { say: [['jinling', '送去柳橋頭的蒸籠拿回來了。'], ['jinling', '裡面夾了一張字條，只寫了一句：「這次的皮擀了四遍吧？太累了，三遍就好。」']],
      opts: [
        { t: '妳娘在挑妳毛病耶。', aff: -3, re: [['jinling', '那不叫挑毛病！'], ['jinling', '……她是怕我累。你連這都聽不出來。']] },
        { t: '妳娘連這個都吃得出來。', aff: 3, re: [['jinling', '對啊……'], ['jinling', '她嘴上說三遍就好，可是蒸籠裡連一顆都沒剩。哼，跟我一樣嘴硬。']] },
        { t: '妳真的擀了四遍？', aff: 1, re: [['jinling', '……四遍半。'], ['jinling', '我以為她吃不出來的。']] },
      ],
      love: { say: [['jinling', '送去柳橋頭的蒸籠拿回來了，裡面夾了一張字條。'], ['jinling', '我娘說，我在信裡常提到的那個人，下次要帶去給她看看。……說的是你。']],
        opts: [
          { t: '妳在信裡怎麼寫我的？', aff: 1, re: [['jinling', '不告訴你。'], ['jinling', '……反正沒寫你壞話。只寫了一點點。']] },
          { t: '好，我帶一籠蝦餃去。', aff: 3, re: [['jinling', '蝦餃我來包！你只要……'], ['jinling', '……你只要站在那裡，不要亂說話。我娘問什麼，你都說好吃。']] },
          { t: '下次吧，最近客棧比較忙。', aff: -3, re: [['jinling', '我又沒說要馬上去。'], ['jinling', '那我先跟我娘說，那個人很忙，忙著把同一本帳算三遍。']] },
        ] } },
    { say: [['jinling', '鍋裡剩一點湯，我順手下了一碗陽春麵。'], ['jinling', '……不是給你煮的，是麵團多了。吃不吃？']],
      opts: [
        { t: '吃。湯頭跟早上不一樣？', aff: 3, re: [['jinling', '……你喝得出來？'], ['jinling', '我加了一點蝦殼熬的油。哼，算你舌頭還沒壞。']] },
        { t: '吃，可是只吃半碗。', aff: 1, re: [['jinling', '麵哪有煮半碗的。'], ['jinling', '吃不完就放著，明天我拿去熬湯底。……騙你的，給我吃完。']] },
        { t: '這麼晚吃麵會胖吧。', aff: -3, re: [['jinling', '那你別吃。'], ['jinling', '……我拿去餵後門的野貓。']] },
      ],
      love: { say: [['jinling', '{P}，坐下。今天的陽春麵還沒吃。'], ['jinling', '你說過每一天都要吃我做的麵。今天你忙到忘了，我可沒忘。']],
        opts: [
          { t: '一天沒吃也沒關係吧。', aff: -3, re: [['jinling', '是你自己說每天都要吃的，還敢跟我說沒關係。'], ['jinling', '這碗給我吃完，明天罰你吃兩碗。']] },
          { t: '今天太忙，真的忘了。', aff: 1, re: [['jinling', '忙也要吃飯。'], ['jinling', '……吃慢一點，湯我熬了三遍。不是特地的。']] },
          { t: '我沒忘，是在等妳煮。', aff: 3, re: [['jinling', '少騙人。'], ['jinling', '……那以後每天打烊，我都煮一碗等你。這樣你就不能說沒等到。']] },
        ] } },
    { say: [['jinling', '{P}，過來。今晚教你包蝦餃。'], ['jinling', '摺子要摺十三個，少一個都不行。……不准跟別人說是我教的。']],
      opts: [
        { t: '好，包壞的我自己吃掉。', aff: 3, re: [['jinling', '這還差不多。'], ['jinling', '……第三顆就有樣子了嘛。手指再輕一點，皮會破。']] },
        { t: '十二個也看不出來吧？', aff: -3, re: [['jinling', '客人看不出來，我看得出來。'], ['jinling', '……你去旁邊剝蝦就好。']] },
        { t: '為什麼不能跟別人說？', aff: 1, re: [['jinling', '因為我從來沒教過人。'], ['jinling', '傳出去的話，大家都要我教，我哪有空。']] },
      ],
      love: { say: [['jinling', '{P}，過來，今晚教你包蝦餃。'], ['jinling', '以後我走不開的時候，送去柳橋頭的那一籠，就由你來包。……包得太醜，我會說是你包的。']],
        opts: [
          { t: '那我包好了，也能拿去賣？', aff: -3, re: [['jinling', '那是給我娘的，一顆都不准賣。'], ['jinling', '……不過你要是真的學會了，早市可以賣二十籠。你先把這一顆包好再說。']] },
          { t: '包得醜，妳娘會不會嫌？', aff: 3, re: [['jinling', '會嫌，嫌完還是會吃光。'], ['jinling', '……你包的那幾顆，我放最上面。讓她看看。']] },
          { t: '好，從摺子開始？', aff: 1, re: [['jinling', '十三個摺子，少一個都不行。'], ['jinling', '……手指輕一點。對，就是這樣。']] },
        ] } },
    { say: [['jinling', '你的手指頭怎麼了？'], ['jinling', '切菜切到的？你拿刀的手勢，我講過幾遍了！']],
      opts: [
        { t: '是妳那把刀太利了。', aff: -3, re: [['jinling', '刀利是廚子的本分！'], ['jinling', '……鈍刀才容易切到手。你什麼都不懂。']] },
        { t: '一點小傷，不要緊。', aff: 1, re: [['jinling', '小傷也會進水。'], ['jinling', '……手給我，我幫你纏一下。不准亂動。']] },
        { t: '妳再教一次，這次我專心。', aff: 3, re: [['jinling', '……最後一次喔。'], ['jinling', '食指壓在刀背這裡，另一手的指節往裡收。……你看，這樣不就切不到了。']] },
      ],
      love: { say: [['jinling', '你的手指頭怎麼了？'], ['jinling', '……切到的？為什麼不跟我說！我在灶房一整天，你就這樣包著布條晃來晃去！']],
        opts: [
          { t: '怕妳分心，客人等著上菜。', aff: 3, re: [['jinling', '……笨蛋。'], ['jinling', '客人等一下又不會怎樣。手給我，我重新包。']] },
          { t: '跟妳說，妳又要罵我。', aff: -3, re: [['jinling', '我罵你是因為……算了。'], ['jinling', '你愛怎麼包就怎麼包。']] },
          { t: '只是小口子而已。', aff: 1, re: [['jinling', '小口子也是口子。'], ['jinling', '……我去拿藥。坐好，不准動。']] },
        ] } },
    { say: [['jinling', '在金鼎樓的時候，打烊以後灶房就只剩我一個人。'], ['jinling', '今天收完灶，阿蓮在旁邊跟我搶最後一塊鍋巴。……吵死了。']],
      opts: [
        { t: '那以後妳先收工回房？', aff: -3, re: [['jinling', '我又沒說我想一個人。'], ['jinling', '……她今天搶到大塊的，明天換我。這種事你不懂，你又不吃鍋巴。']] },
        { t: '下次多做一點鍋巴？', aff: 1, re: [['jinling', '多做就不好搶了。'], ['jinling', '……搶來的才好吃。這種事你不懂。']] },
        { t: '可是妳笑得很開心啊。', aff: 3, re: [['jinling', '誰笑了！'], ['jinling', '……那塊鍋巴，我最後還是分了她一半。']] },
      ],
      love: { say: [['jinling', '在金鼎樓的時候，打烊以後灶房就只剩我一個人。'], ['jinling', '現在每天收完灶，你都會晃過來偷吃鍋巴。……我故意留的，你沒發現吧？']],
        opts: [
          { t: '原來是故意的？', aff: 1, re: [['jinling', '不然你以為鍋巴自己會長出來啊。'], ['jinling', '……明天也會有。']] },
          { t: '鍋巴其實有點硬。', aff: -3, re: [['jinling', '嫌硬還吃三塊。'], ['jinling', '明天我只留邊邊的給你。邊邊的更硬。']] },
          { t: '我是來看妳，順便吃鍋巴。', aff: 3, re: [['jinling', '……油嘴滑舌。'], ['jinling', '明天的鍋巴，我留大塊一點。']] },
        ] } },
    { say: [['jinling', '我在寫一本菜譜，只寫我自己想出來的菜。'], ['jinling', '已經寫了十二道。第十三道還沒有名字，你給它取一個。']],
      alt: [{ when: () => After171.done('jinling'),   // v198：後話裡第十四道寫了沒染色的鯉躍龍門（戀人版照原本的）
        say: [['jinling', '我那本菜譜，寫到第十五道了。'], ['jinling', '翻得最舊的是第十四道那一頁。……我、我只是在看鹽放多少。']],
        opts: [
          { t: '他後來還有說什麼嗎？', aff: 1, re: [['jinling', '沒有。他那天說了兩句，已經是平常的兩倍了。'], ['jinling', '……夠我記一整年了。']] },
          { t: '明天再做一次鯉躍龍門給我吃。', aff: 3, re: [['jinling', '哼，想吃就早說。'], ['jinling', '這次醋會多放一點。……不是因為他說的，是我自己想試試看。']] },
          { t: '第十四道不是太鹹了嗎？', aff: -3, re: [['jinling', '連你也要說這句是不是！'], ['jinling', '……鹽我改過了。你明天吃完再說。']] },
        ] }],
      opts: [
        { t: '是什麼菜？', aff: 1, re: [['jinling', '鍋巴泡雞湯，上面撒一點蔥。'], ['jinling', '很簡單的菜，可是大家吃完都說想再來一碗。']] },
        { t: '叫「打烊後」吧。', aff: 3, re: [['jinling', '……好聽。這道菜，本來就是打烊以後做給大家吃的。'], ['jinling', '你幫我寫上去。你的字比較醜，看起來比較像真的菜譜。']] },
        { t: '叫「金鼎樓第一湯」？', aff: -3, re: [['jinling', '你故意的是不是！'], ['jinling', '這本菜譜裡，一個金鼎樓的字都不准有。']] },
      ],
      love: { say: [['jinling', '我在寫一本菜譜，只寫我自己想出來的菜。'], ['jinling', '每一道後面我都寫了「第一個吃的人」。……你翻翻看，大部分都是你的名字。']],
        opts: [
          { t: '寫我名字幹嘛，又不是我做的。', aff: -3, re: [['jinling', '做菜的寫我，吃的寫你。菜沒有人吃，還算什麼菜。'], ['jinling', '……你是不是不好意思？你耳朵紅了。哼，那我寫大一點。']] },
          { t: '那以後也都讓我第一個吃。', aff: 3, re: [['jinling', '……本來就是這樣打算的。'], ['jinling', '不准吃膩。這句話我會一直講。']] },
          { t: '沒寫我名字的那幾道呢？', aff: 1, re: [['jinling', '那是阿蓮先偷吃的。'], ['jinling', '……下次我會看好，不讓她搶先。']] },
        ] } },
    { say: [['jinling', '今天街上的孩子叫我「糖人姊姊」。'], ['jinling', '……難聽死了。我好歹也是名震一方的廚娘。']],
      opts: [
        { t: '要我去跟孩子們說一聲嗎？', aff: 1, re: [['jinling', '不用！'], ['jinling', '……叫就叫吧，反正我也堵不住他們的嘴。']] },
        { t: '誰叫妳到處送糖人。', aff: -3, re: [['jinling', '我又沒有到處送！'], ['jinling', '……就送了幾次。哼，以後不送了。']] },
        { t: '我覺得比金大廚好聽。', aff: 3, re: [['jinling', '……哪裡好聽。'], ['jinling', '不過，那些孩子看到我會笑。金鼎樓的客人看到我，都是先看盤子。']] },
      ],
      love: { say: [['jinling', '今天街上的孩子叫我「糖人姊姊」，還問我你是誰。'], ['jinling', '我說你是掌櫃。他們不信，說掌櫃才不會跟在後面幫忙提籃子。']],
        opts: [
          { t: '下次就說我要吃妳一輩子的麵。', aff: 3, re: [['jinling', '……這種話不准在街上講！'], ['jinling', '回客棧再講。']] },
          { t: '就說我是幫妳提籃子的。', aff: -3, re: [['jinling', '好啊，那下次籃子你一個人提。'], ['jinling', '裡面我會放兩顆高麗菜，再放一顆南瓜。']] },
          { t: '那妳後來怎麼說？', aff: 1, re: [['jinling', '……我說不告訴他們。'], ['jinling', '結果他們笑成一團，糖人都差點掉了。']] },
        ] } },
    { say: [['jinling', '我娘說，我做什麼都要比別人多做三遍。'], ['jinling', '所以今天我試著只擀一遍麵皮。……結果睡不著，又爬起來擀了兩遍。']],
      opts: [
        { t: '多擀的兩遍，是給誰吃的？', aff: 3, re: [['jinling', '……'], ['jinling', '給明天第一個進門的客人。……你明天早點起來就是了。']] },
        { t: '妳就是想太多。', aff: -3, re: [['jinling', '你說得倒輕鬆。'], ['jinling', '我爹一天來灶房盯我三次。你要是在那種灶房長大，你也會半夜爬起來擀麵皮。']] },
        { t: '那就別勉強自己了。', aff: 1, re: [['jinling', '我也這麼想。'], ['jinling', '……不過，第一遍擀完的時候，好像也沒有那麼差。']] },
      ],
      love: { say: [['jinling', '我娘說，我做什麼都要多做三遍。'], ['jinling', '可是有一件事，我只說一遍。……我想陪你過以後的每一天。好了，說完了，不准叫我再說。']],
        opts: [
          { t: '妳剛剛說什麼？沒聽清楚。', aff: -3, re: [['jinling', '沒聽清楚就算了！我去睡了！'], ['jinling', '……你在偷笑。你明明就聽見了！']] },
          { t: '說兩遍也沒關係啊。', aff: 1, re: [['jinling', '你想得美。'], ['jinling', '……第二遍，等你很老很老的時候再說。']] },
          { t: '好，我一字不漏記住了。', aff: 3, re: [['jinling', '……不准拿去跟別人說。'], ['jinling', '尤其不准說給灶房那幾個聽，他們會笑我一個月。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['jinling', '……咳。我沒事。'], ['jinling', '喉嚨有一點啞而已，明天照樣掌勺。你不准跟別人說。']],
      opts: [
        { t: '明天的早點，我請阿蓮先顧。', aff: 3, re: [['jinling', '……我說了我沒事。'], ['jinling', '好啦。只顧早上。中午以前，我一定回灶房。']] },
        { t: '喝點熱水，早點睡。', aff: 1, re: [['jinling', '我知道。'], ['jinling', '……水太燙了。你幫我吹一下。']] },
        { t: '妳的聲音好像鴨子。', aff: -3, re: [['jinling', '你！咳、咳……'], ['jinling', '等我好了，頭一道菜就是鴨子，你一口都不准吃。']] },
      ],
      love: { say: [['jinling', '……咳。我沒事。'], ['jinling', '喉嚨有一點啞而已。……你那是什麼表情，又不是什麼大病。']],
        opts: [
          { t: '我去拿藥，妳坐好。', aff: 1, re: [['jinling', '……嗯。'], ['jinling', '你什麼時候學會這句的。這句明明是我在說的。']] },
          { t: '今晚換我煮粥給妳喝。', aff: 3, re: [['jinling', '你煮？'], ['jinling', '……鍋底不准焦。不對，焦一點也可以。我想吃。']] },
          { t: '是不是又沒穿夠就去碼頭？', aff: -3, re: [['jinling', '你在念我？平常都是我念你的。'], ['jinling', '……好啦，明天多穿一件。你不准再念了，聽起來好像我娘。']] },
        ] } },
    { say: [['jinling', '{P}，我發現一件事。'], ['jinling', '我做了這麼多菜給你吃，竟然不知道你最喜歡吃什麼。說。']],
      opts: [
        { t: '嗯……想不太到耶。', aff: -3, re: [['jinling', '那我每天做一道新的，做到你想得到為止。'], ['jinling', '要是做滿一百道你還想不到，我就帶你去給大夫看舌頭。']] },
        { t: '小時候家裡的蛋炒飯。', aff: 3, re: [['jinling', '……好，明天我做。'], ['jinling', '是乾的還是濕的？蔥花先放還是後放？你給我想清楚再說，差一點都不像。']] },
        { t: '妳做的都喜歡。', aff: 1, re: [['jinling', '這種答案最沒用。'], ['jinling', '……不過，哼，也不算難聽。']] },
      ],
      love: { say: [['jinling', '{P}，我發現一件事。'], ['jinling', '我每天都做菜給你吃，竟然不知道你最喜歡吃什麼。……我得先知道，以後才能天天做。']],
        opts: [
          { t: '只要不是苦瓜都好。', aff: -3, re: [['jinling', '我昨天的苦瓜釀肉，你吃了三塊。'], ['jinling', '……你是硬吞的？笨蛋，早說嘛。那一盤我苦瓜泡了兩個時辰。']] },
          { t: '我其實不挑。', aff: 1, re: [['jinling', '不挑最難辦。'], ['jinling', '……那我從你吃得最快的那幾道開始記。']] },
          { t: '最喜歡妳煮的麵。', aff: 3, re: [['jinling', '……就知道你會這樣說。'], ['jinling', '那我換一種問法。除了麵以外呢？……不准說也是我煮的。']] },
        ] } },
    { say: [['jinling', '{P}，夜市那個賣蔥油餅的攤子，你吃過嗎？'], ['jinling', '排隊的人比我們客棧還多。我想去看看他到底加了什麼。……你陪我去。']],
      opts: [
        { t: '他的餅有那麼好吃？', aff: 1, re: [['jinling', '我怎麼知道，我又還沒吃。'], ['jinling', '……所以才要去吃啊。']] },
        { t: '好，明晚打烊就去。', aff: 3, re: [['jinling', '說好了。'], ['jinling', '你負責排隊，我負責看他怎麼揉麵。……不准先吃。']] },
        { t: '妳是去偷師的吧？', aff: -3, re: [['jinling', '什麼偷師，說得真難聽。'], ['jinling', '……是去觀摩。這兩個不一樣。']] },
      ],
      love: { say: [['jinling', '{P}，夜市那個賣蔥油餅的攤子，排隊的人比我們客棧還多。'], ['jinling', '明晚打烊以後，我們去吃。……不是約會，是去看他怎麼揉麵。']],
        opts: [
          { t: '好，我負責排隊。', aff: 1, re: [['jinling', '嗯。'], ['jinling', '排到了先給我咬一口。我要嚐第一口的味道。']] },
          { t: '那就當成是約會。', aff: 3, re: [['jinling', '……我說了不是。'], ['jinling', '……好啦。那你要穿得像樣一點。']] },
          { t: '不是約會的話，我就不去了。', aff: -3, re: [['jinling', '你！'], ['jinling', '……是、是約會啦。你滿意了吧。']] },
        ] } },
    { say: [['jinling', '{P}，今晚換你做一道菜給我吃。'], ['jinling', '我天天做給別人吃，偶爾也想吃一次別人做的。']],
      opts: [
        { t: '妳想吃什麼，我盡力做。', aff: 3, re: [['jinling', '……白粥就好。'], ['jinling', '不用加什麼。我只是想吃一碗別人替我煮的。']] },
        { t: '好，煮麵疙瘩可以嗎？', aff: 1, re: [['jinling', '……大小不一，有的還是生的。'], ['jinling', '可是我吃完了。碗在這裡，你自己看。不准得意。']] },
        { t: '妳在旁邊，我會緊張。', aff: -3, re: [['jinling', '我又不會吃了你。'], ['jinling', '……好啦，我背對著你坐。可是我聽得到你在做什麼。']] },
      ],
      love: { say: [['jinling', '{P}，今晚換你做一道菜給我吃。'], ['jinling', '我天天做菜給你吃。……偶爾也想知道，你做菜給我吃是什麼感覺。']],
        opts: [
          { t: '妳做的比較好吃吧。', aff: -3, re: [['jinling', '我又不是要吃好吃的。'], ['jinling', '……我是要吃你做的。你真的很笨。']] },
          { t: '那我煮一碗陽春麵給妳。', aff: 3, re: [['jinling', '湯太淡，麵煮太久。'], ['jinling', '……還有沒有？再給我半碗。']] },
          { t: '煮壞了不准笑我。', aff: 1, re: [['jinling', '我不笑。'], ['jinling', '……我只會在旁邊一直講。這樣比較好吧？']] },
        ] } },
    { say: [['jinling', '……我沒睡著。'], ['jinling', '我只是趴在櫃檯上，等高湯滾。不是在等你算完帳。']],
      opts: [
        { t: '臉上壓出算盤的印子了。', aff: -3, re: [['jinling', '什麼！'], ['jinling', '……你不准看！明天以前不准看我的臉！']] },
        { t: '下次我早點算完。', aff: 3, re: [['jinling', '隨便你。反正高湯每天都要熬。'], ['jinling', '……算早一點，湯還沒滾。你就要坐在這裡，陪我等。']] },
        { t: '帳算完了，回房睡吧。', aff: 1, re: [['jinling', '我說了不是在等你。'], ['jinling', '……湯也滾好了。我去關火，你先走。']] },
      ],
      love: { say: [['jinling', '……我沒睡著。'], ['jinling', '我只是趴在櫃檯上……好啦，我是在等你。你今天算帳算得特別慢。']],
        opts: [
          { t: '那我背妳回房？', aff: 3, re: [['jinling', '背、背什麼背！'], ['jinling', '……就到樓梯口。到了樓梯口，我自己走。']] },
          { t: '讓妳等這麼久，對不起。', aff: 1, re: [['jinling', '知道就好。'], ['jinling', '……明天你算帳，我就坐你旁邊。算錯我會說。']] },
          { t: '妳臉上有算盤的印子。', aff: -3, re: [['jinling', '我等你等到睡著，你就只跟我說這個？'], ['jinling', '過來，臉靠過來。你也壓一個，這樣才公平。']] },
        ] } },
  ],
  shenyan: [
    { say: [['shenyan', '{P}，我娘今天問起你。'], ['shenyan', '她說你那副碗筷，她洗好收著了。叫你下次再來。']],
      opts: [
        { t: '大娘最近精神好嗎？', aff: 1, re: [['shenyan', '好多了。'], ['shenyan', '今天她認出了巷口賣菜的，還跟人家殺了價。']] },
        { t: '等客棧不忙再說吧。', aff: -3, re: [['shenyan', '客棧什麼時候不忙。'], ['shenyan', '……算了。我跟她說你忙。']] },
        { t: '好，下次我帶辣椒去。', aff: 3, re: [['shenyan', '嗯。'], ['shenyan', '……我娘會很高興。她現在一聽說有人要來，就先去買麵粉。']] },
      ],
      love: { say: [['shenyan', '{P}，我娘今天又問起你。'], ['shenyan', '她問我，那個每次都加兩勺辣油的，什麼時候要正式來家裡吃飯。……我答不出來。']],
        opts: [
          { t: '明天就去，我來擀麵。', aff: 3, re: [['shenyan', '好。我去跟我娘說。'], ['shenyan', '……麵你來擀，辣油我來帶。你不要緊張，我娘比較怕你嫌她的菜淡。']] },
          { t: '{妳|你}希望我去嗎？', aff: 1, re: [['shenyan', '……這種事不用問。'], ['shenyan', '你來，我娘就會多吃一碗。']] },
          { t: '大娘是不是又糊塗了？', aff: -3, re: [['shenyan', '她今天很清楚。'], ['shenyan', '……清楚的時候問的，才是真心話。']] },
        ] } },
    { say: [['shenyan', '今天有三個孩子上山摘野果，簿子上記了帶六個饅頭。'], ['shenyan', '回來的時候，饅頭沒了，野果也沒摘到。']],
      opts: [
        { t: '簿子也記得太細了吧。', aff: -3, re: [['shenyan', '記得細，才知道人有沒有回來。'], ['shenyan', '……這件事，我不跟你說笑。']] },
        { t: '饅頭被誰吃了？', aff: 3, re: [['shenyan', '我問了。說是在半山腰餵了一隻瘸腿的狗。'], ['shenyan', '明天我上山看看那隻狗。……順便帶兩個饅頭。']] },
        { t: '人都平安回來就好。', aff: 1, re: [['shenyan', '嗯。'], ['shenyan', '人回來了，案子就不大。']] },
      ],
      love: { say: [['shenyan', '今天有三個孩子上山，簿子上記了六個饅頭，回來時一個都不剩。'], ['shenyan', '說是餵了半山腰一隻瘸腿的狗。明天我不當班，想上山看看。']],
        opts: [
          { t: '一隻狗而已，那麼在意？', aff: -3, re: [['shenyan', '孩子們肯分饅頭給它，我就想去看看。'], ['shenyan', '……我自己去。']] },
          { t: '要不要帶點肉骨頭？', aff: 1, re: [['shenyan', '好。'], ['shenyan', '灶房那根燉湯剩下的，我先收起來了。']] },
          { t: '我陪{妳|你}上山，順便走走。', aff: 3, re: [['shenyan', '……嗯。'], ['shenyan', '那我多帶一壺水。山路我走前面，你踩著我的腳印走。']] },
        ] } },
    { say: [['shenyan', '我今天睡過頭了。'], ['shenyan', '當捕快這麼多年，第一次。醒來的時候，太陽已經照到床腳。']],
      opts: [
        { t: '那是因為{妳|你}安心了。', aff: 3, re: [['shenyan', '……也許。'], ['shenyan', '以前一閉上眼睛，就聽見山裡有人叫我。昨晚什麼都沒聽見。']] },
        { t: '捕快睡過頭，要被罰吧？', aff: -3, re: [['shenyan', '沒有人會罰我。'], ['shenyan', '……我想跟你說的是另一件事。算了。']] },
        { t: '沒誤了巡街吧？', aff: 1, re: [['shenyan', '沒有。早班是別人。'], ['shenyan', '……可是我還是記了自己一筆。']] },
      ],
      love: { say: [['shenyan', '我今天睡過頭了。當捕快這麼多年，第一次。'], ['shenyan', '以前一閉上眼睛，就聽見山裡有人叫我。昨晚想著今天要跟你吃早飯，就睡著了。']],
        opts: [
          { t: '明天再一起吃就好。', aff: 1, re: [['shenyan', '嗯。'], ['shenyan', '明天我會準時。']] },
          { t: '以後每天早上，都等{妳|你}吃飯。', aff: 3, re: [['shenyan', '……嗯。'], ['shenyan', '那我不能再睡過頭了。你也不准先吃。']] },
          { t: '{妳|你}沒來，我就先吃了。', aff: -3, re: [['shenyan', '應該的，是我晚了。'], ['shenyan', '……你留了半顆饅頭給我。上面咬了一口。']] },
        ] } },
    { say: [['shenyan', '鎮上的孩子說，我站在柴房門口點名的時候，很像門神。'], ['shenyan', '我對著水缸練了一下笑。']],
      opts: [
        { t: '練得怎麼樣？', aff: 1, re: [['shenyan', '水缸裡的人看起來像在忍肚子痛。'], ['shenyan', '……所以我又不練了。']] },
        { t: '門神也不錯，能嚇跑妖怪。', aff: -3, re: [['shenyan', '我不想嚇孩子。'], ['shenyan', '……妖怪我用鐵尺就夠了。']] },
        { t: '{妳|你}笑一下給我看看？', aff: 3, re: [['shenyan', '……'], ['narr', '沈硯的嘴角動了一下。很短，可是是真的笑。'], ['shenyan', '……不准跟孩子們說。']] },
      ],
      love: { say: [['shenyan', '鎮上的孩子說，我點名的時候像門神。'], ['shenyan', '可是今天有個小丫頭說，我看你的時候就不像。……你知道我那時候是什麼表情嗎？']],
        opts: [
          { t: '小孩子亂說的。', aff: -3, re: [['shenyan', '小孩子的證詞，也算證詞。'], ['shenyan', '三個人都這樣說。我覺得可以結案了。']] },
          { t: '知道，我很喜歡那個表情。', aff: 3, re: [['shenyan', '……'], ['shenyan', '那我只對你用。孩子們還是看門神好了。']] },
          { t: '大概是有一點笑吧？', aff: 1, re: [['shenyan', '我沒有笑。'], ['shenyan', '……也許有一點。']] },
        ] } },
    { say: [['shenyan', '今天中午那碗麵，我沒加辣油。'], ['shenyan', '這麼多年來第一次。想知道麵本來是什麼味道。']],
      opts: [
        { t: '早說嘛，可以省辣油錢。', aff: -3, re: [['shenyan', '一勺辣油兩文，一個月省六十文。'], ['shenyan', '……你眼睛亮了。不行，明天我還是要加。']] },
        { t: '吃起來怎麼樣？', aff: 1, re: [['shenyan', '很淡。湯頭是甜的。'], ['shenyan', '……吃到一半，我還是加了一勺。']] },
        { t: '後來還是加了幾勺吧？', aff: 3, re: [['shenyan', '一勺。'], ['shenyan', '另一勺是阿墨的。我想，該讓他歇一歇了。']] },
      ],
      love: { say: [['shenyan', '今天那碗麵，我只加了一勺辣油。'], ['shenyan', '另一勺是阿墨的。我想，以後不用再替他吃了。……你那碗加了兩勺吧？']],
        opts: [
          { t: '一勺兩勺，不都一樣？', aff: -3, re: [['shenyan', '不一樣。'], ['shenyan', '你明天吃一勺，後天吃兩勺，寫一份口供給我。']] },
          { t: '加了。以後我陪{妳|你}吃辣。', aff: 3, re: [['shenyan', '你每次加兩勺，眼睛都是紅的。'], ['shenyan', '……吃不完就推過來。這一次，我替活著的人吃。']] },
          { t: '一勺夠辣嗎？', aff: 1, re: [['shenyan', '剛好。'], ['shenyan', '我以前不知道，灶房的湯頭是甜的。我吃了這麼多碗，都沒跟灶房說過好喝。']] },
        ] } },
    { say: [['shenyan', '{P}，我說要記你一筆，是真的有記。'], ['shenyan', '這本簿子。門閂沒上三次，燉雞那句一次，後門的臘肉一次。']],
      opts: [
        { t: '捕快記這種小事，不無聊嗎？', aff: -3, re: [['shenyan', '衙門的簿子記的都是賊。'], ['shenyan', '只有這一本，翻開來是臘肉。守夜的時候，我都看這一本。']] },
        { t: '記滿了會怎樣？', aff: 3, re: [['shenyan', '……沒想過。'], ['shenyan', '那就記滿了再說。照這個速度，大概要記到很老。']] },
        { t: '最後一頁寫了什麼？', aff: 1, re: [['shenyan', '還沒寫。'], ['shenyan', '留著。總會有事的。']] },
      ],
      love: { say: [['shenyan', '{P}，我說要記你一筆，是真的有記。'], ['shenyan', '可是這本簿子的後半本，記的不是你犯的錯。……是你說過哪些話，讓我記住了。']],
        opts: [
          { t: '可以讓我看一頁嗎？', aff: 1, re: [['shenyan', '只能看一頁。'], ['shenyan', '……第一頁不行。第一頁寫的是你替我結案那天。']] },
          { t: '{妳|你}記這些，不累嗎？', aff: -3, re: [['shenyan', '不累，比寫文書快。'], ['shenyan', '文書我只寫四個字。你的，我一天寫了半頁。']] },
          { t: '那我多說幾句，讓{妳|你}記滿。', aff: 3, re: [['shenyan', '……簿子很貴。'], ['shenyan', '不過，記滿了我再買一本。']] },
        ] } },
    { say: [['shenyan', '樓上那是誰的腳步聲，你聽得出來嗎？'], ['shenyan', '我守夜久了，客棧裡每個人的腳步，我都分得出來。']],
      opts: [
        { t: '{妳|你}教我，我陪{妳|你}守一晚。', aff: 3, re: [['shenyan', '……好。'], ['shenyan', '先聽這個。很輕、拖著鞋的，是半夜去灶房找東西吃的人。']] },
        { t: '那我的腳步聲呢？', aff: 1, re: [['shenyan', '很好認。'], ['shenyan', '走得很急。每次都在樓梯第三階停一下，因為那階會響。']] },
        { t: '聽這個有什麼用？', aff: -3, re: [['shenyan', '有人半夜出門，我就知道。'], ['shenyan', '……你不想聽，就去睡吧。']] },
      ],
      love: { say: [['shenyan', '我守夜久了，客棧裡每個人的腳步聲都分得出來。'], ['shenyan', '你的最好認。每次走到我門口，都會停一下，才走過去。']],
        opts: [
          { t: '那是在想明天的帳。', aff: -3, re: [['shenyan', '……原來是帳。'], ['shenyan', '那你以後進來想。我這裡有燈，也有凳子。']] },
          { t: '被{妳|你}聽到了？', aff: 1, re: [['shenyan', '每一次。'], ['shenyan', '……我在門後面，也停了一下。']] },
          { t: '是想敲門，又怕吵到{妳|你}。', aff: 3, re: [['shenyan', '……我沒睡。'], ['shenyan', '下次就敲。我開門，陪你去後院坐一會兒。']] },
        ] } },
    { say: [['shenyan', '這個給你。'], ['shenyan', '竹哨，我自己削的。半夜有事喊不出聲，就吹它。鎮上哪裡我都聽得到。']],
      opts: [
        { t: '我會用來叫大家吃飯。', aff: -3, re: [['shenyan', '不行。'], ['shenyan', '你吹一次，我就會從鎮口跑回來。跑回來發現是吃飯，我會吃兩碗。']] },
        { t: '我收著，掛在櫃檯鑰匙旁邊。', aff: 3, re: [['shenyan', '嗯。'], ['shenyan', '跟我的腰牌掛在一起。好找。']] },
        { t: '鎮上哪裡都聽得到？', aff: 1, re: [['shenyan', '鎮東到鎮西，我試過。'], ['shenyan', '……吹太響了，王家的雞叫了一整晚。']] },
      ],
      love: { say: [['shenyan', '這個給你。竹哨，我自己削的。'], ['shenyan', '我不在的時候，有事就吹。……沒事的時候，想見我也可以吹。']],
        opts: [
          { t: '吹幾聲算想見{妳|你}？', aff: 1, re: [['shenyan', '……兩聲。'], ['shenyan', '一聲是有事。兩聲是……你知道就好。']] },
          { t: '那我現在就吹一聲。', aff: 3, re: [['narr', '你把竹哨放到嘴邊，輕輕吹了一聲。'], ['shenyan', '……我在這裡。'], ['shenyan', '以後不管在哪裡，聽到了我就來。']] },
          { t: '我會拿來叫大家吃飯。', aff: -3, re: [['shenyan', '那我會帶著鐵尺衝進來，然後看到一桌紅燒肉。'], ['shenyan', '……一次可以。第二次，我要記你一筆。']] },
        ] } },
    { say: [['shenyan', '{P}，你教我擀麵。'], ['shenyan', '我娘喜歡吃你擀的麵。我想，我在家的時候也能擀給她吃。']],
      opts: [
        { t: '大娘吃得出來是誰擀的嗎？', aff: 1, re: [['shenyan', '吃得出來。她會說太厚了。'], ['shenyan', '……然後她會吃完，再去跟隔壁說，是我擀的。']] },
        { t: '好，從揉麵開始。', aff: 3, re: [['shenyan', '嗯。'], ['shenyan', '……麵團黏在手上了。這比抓賊還難。']] },
        { t: '{妳|你}手那麼重，會擀破吧。', aff: -3, re: [['shenyan', '會。所以我帶了三斤麵粉來。'], ['shenyan', '破兩斤，還剩一斤。']] },
      ],
      love: { say: [['shenyan', '{P}，你教我擀麵。'], ['shenyan', '以後你忙的時候，換我擀給你吃。……也擀給我娘。']],
        opts: [
          { t: '我擀就好，{妳|你}別麻煩了。', aff: -3, re: [['shenyan', '你上次端著碗站著睡著了。湯都倒在我的靴子裡。'], ['shenyan', '擀麵杖給我。']] },
          { t: '擀麵要很有耐心喔。', aff: 1, re: [['shenyan', '我守夜守了這麼多年。'], ['shenyan', '耐心我有。']] },
          { t: '好，我握著{妳|你}的手教。', aff: 3, re: [['shenyan', '……'], ['shenyan', '……好。不准笑我手僵。']] },
        ] } },
    { say: [['shenyan', '今天鎮上兩戶人家為了一碗麵錢吵起來，我請他們來客棧，一人一碗。'], ['shenyan', '吃完就不吵了。麵錢，記我帳上。']],
      opts: [
        { t: '這筆我請，不用記帳。', aff: 3, re: [['shenyan', '……不行。'], ['shenyan', '那就一人一半。這種案子，以後還會很多。']] },
        { t: '又是王家和李家？', aff: 1, re: [['shenyan', '不是。王家跟李家已經不吵了。'], ['shenyan', '籬笆補好以後，兩家還互送了雞蛋。']] },
        { t: '客棧又不是衙門。', aff: -3, re: [['shenyan', '我知道。'], ['shenyan', '……你不喜歡的話，下次我帶去別家。']] },
      ],
      love: { say: [['shenyan', '{P}，我以前想過，等那樁案子查完，我就沒有地方去了。'], ['shenyan', '現在我想的是，以後老了，還是在這條街守夜。你在櫃檯，我在門口。']],
        opts: [
          { t: '老了就該歇著了吧。', aff: -3, re: [['shenyan', '我不會歇著。'], ['shenyan', '你也不會。你到時候一定還在櫃檯，為了兩文錢跟人家吵。']] },
          { t: '那櫃檯旁邊，給{妳|你}留張椅子。', aff: 3, re: [['shenyan', '……嗯。'], ['shenyan', '老了站不動，就坐在你旁邊守。']] },
          { t: '老了還巡得動嗎？', aff: 1, re: [['shenyan', '巡不動就巡短一點。'], ['shenyan', '巡到客棧門口就好。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['shenyan', '外面下大雨。'], ['shenyan', '……我沒事。皂衣濕了而已，鐵尺擦一擦就好。']],
      opts: [
        { t: '雨這麼大，還巡？', aff: 1, re: [['shenyan', '雨大，賊也以為沒人巡。'], ['shenyan', '所以更要巡。']] },
        { t: '先換衣服，我煮薑湯。', aff: 3, re: [['shenyan', '……嗯。'], ['shenyan', '薑湯不要加糖。加辣椒。']] },
        { t: '{妳|你}滴得滿地都是水。', aff: -3, re: [['shenyan', '……我拖乾淨再走。'], ['shenyan', '你站在那裡不要動。你腳底下那一塊，也是濕的。']] },
      ],
      love: { say: [['shenyan', '外面下大雨。'], ['shenyan', '我沒事。……你在門口等了多久？你的衣服也濕了。']],
        opts: [
          { t: '我只是剛好在門口。', aff: -3, re: [['shenyan', '門口的地上，都是你走來走去的腳印。'], ['shenyan', '我查案的。這種話不要跟我說。']] },
          { t: '先換衣服，我煮薑湯。', aff: 1, re: [['shenyan', '嗯。'], ['shenyan', '你也換。不然我煮給你喝。']] },
          { t: '沒多久。{妳|你}回來就好。', aff: 3, re: [['shenyan', '……下次不要在門口等。'], ['shenyan', '在櫃檯等就好。我進門第一眼，就看得到你。']] },
        ] } },
    { say: [['shenyan', '我又想了一個笑話。'], ['shenyan', '有個捕快追賊。賊說：「我投降。」捕快說：「太快了，我還沒跑熱。」']],
      opts: [
        { t: '這是{妳|你}真的遇過的吧？', aff: 1, re: [['shenyan', '……被你看出來了。'], ['shenyan', '上次那個扒手。我追了半條街，他就坐下來了。']] },
        { t: '嗯……還可以。', aff: -3, re: [['shenyan', '那就是不好笑。'], ['shenyan', '……我還有一個。有個捕快掉進井裡。先這樣，後面我還沒想好。']] },
        { t: '噗，這個好笑。', aff: 3, re: [['shenyan', '……真的？'], ['shenyan', '我想了三天。明天說給鎮上的孩子聽，看他們笑不笑。']] },
      ],
      love: { say: [['shenyan', '我又想了一個笑話。這次我對著水缸練過了。'], ['shenyan', '有個捕快追賊。賊說：「我投降。」捕快說：「太快了，我還沒跑熱。」']],
        opts: [
          { t: '這個比上一個好笑。', aff: 1, re: [['shenyan', '嗯。'], ['shenyan', '上一個只有賊跑了。這一個，賊至少有說話。']] },
          { t: '我笑了，{妳|你}也笑一個？', aff: 3, re: [['shenyan', '……'], ['narr', '沈硯低下頭，肩膀抖了兩下。'], ['shenyan', '……不算。這是忍不住。']] },
          { t: '我早就聽過這個了。', aff: -3, re: [['shenyan', '不可能，這是我自己想的。'], ['shenyan', '是誰說給你聽的？名字，時辰，在哪一桌。……你在笑。你在逗我。']] },
        ] } },
    { say: [['shenyan', '{P}，下一盤棋。'], ['shenyan', '守夜的時候，我都自己跟自己下。一個人下，永遠是和局。']],
      opts: [
        { t: '好，下到天亮也沒關係。', aff: 3, re: [['shenyan', '……天亮我要巡街。'], ['shenyan', '下到四更。四更以後，算你贏。']] },
        { t: '先說好，我下得很爛。', aff: 1, re: [['shenyan', '沒關係。'], ['shenyan', '……你的馬又走錯了。這是第三次。我不記你。']] },
        { t: '{妳|你}讓我三步，我就下。', aff: -3, re: [['shenyan', '不讓。'], ['shenyan', '讓了，就不是下棋了。……兩步。']] },
      ],
      love: { say: [['shenyan', '{P}，下一盤棋。'], ['shenyan', '一個人下，永遠是和局。……兩個人下，才有輸贏。']],
        opts: [
          { t: '{妳|你}會讓我嗎？', aff: -3, re: [['shenyan', '不會。'], ['shenyan', '……不過你要是快輸了，我可以想很久再下。']] },
          { t: '輸贏不重要，陪{妳|你}下就好。', aff: 3, re: [['shenyan', '……嗯。'], ['shenyan', '那這盤，不分輸贏。下完再說。']] },
          { t: '輸的人明天煮早飯。', aff: 1, re: [['shenyan', '好。'], ['shenyan', '……我會輸得很慢。這樣能下比較久。']] },
        ] } },
    { say: [['shenyan', '後門的門閂，我換了。'], ['shenyan', '門一關上，閂子自己會落下去。以後你忘了，也不會沒上鎖。']],
      opts: [
        { t: '{妳|你}自己做的？', aff: 1, re: [['shenyan', '照縣衙大牢的門閂改的。'], ['shenyan', '……小一號。']] },
        { t: '這樣{妳|你}就不能記我一筆了。', aff: 3, re: [['shenyan', '……嗯。'], ['shenyan', '那我只好改記別的。你昨天又把鹽罐放在辣油旁邊。']] },
        { t: '我又不是天天忘。', aff: -3, re: [['shenyan', '最近就三次。'], ['shenyan', '……我只是怕你出事。']] },
      ],
      love: { say: [['shenyan', '後門的門閂，我換了。門一關上，閂子自己會落下去。'], ['shenyan', '我不在的晚上，你也不用擔心忘了鎖門。']],
        opts: [
          { t: '這樣好像被關起來喔。', aff: -3, re: [['shenyan', '門是從裡面開的，你想出去，隨時都可以。'], ['shenyan', '被關在外面的是我。……上次我試裝的時候，真的被關在外面了。']] },
          { t: '{妳|你}不在的晚上，我還是會擔心。', aff: 3, re: [['shenyan', '……擔心門？'], ['shenyan', '我知道不是。我會早點回來。你先把湯溫著。']] },
          { t: '照大牢的門閂做的嗎？', aff: 1, re: [['shenyan', '嗯。小一號。'], ['shenyan', '關壞人跟護著你，用的是同一種閂子。']] },
        ] } },
    { say: [['shenyan', '這個，我娘給你的。'], ['shenyan', '棉背心。她說你晚上在櫃檯坐太久，背會涼。針腳有點歪，她叫我不要說。']],
      opts: [
        { t: '針腳歪的事，{妳|你}說出來了。', aff: 1, re: [['shenyan', '……'], ['shenyan', '記我一筆。']] },
        { t: '我不怕冷，用不太到吧。', aff: -3, re: [['shenyan', '我娘縫了五天。你不穿，就掛在櫃檯後面。'], ['shenyan', '她來的時候會看。她看東西，比我查案還細。']] },
        { t: '替我謝謝大娘，我明天就穿。', aff: 3, re: [['shenyan', '她會問你合不合身。你就說合身。'], ['shenyan', '……就算不合身，也說合身。我那件，兩隻袖子不一樣長。']] },
      ],
      love: { say: [['shenyan', '這個，我娘給你的。棉背心。'], ['shenyan', '她說：「晚上守著櫃檯的人，背要暖。」……她還縫了一件給我。兩件的布是一樣的。']],
        opts: [
          { t: '大娘手真巧。', aff: 1, re: [['shenyan', '嗯。'], ['shenyan', '她縫的時候一直在哼歌。好久沒聽她哼歌了。']] },
          { t: '跟{妳|你}穿一樣的，好害羞。', aff: -3, re: [['shenyan', '那我的收起來，等你不害羞的時候再穿。'], ['shenyan', '……現在好了沒有？']] },
          { t: '那我們明天一起穿。', aff: 3, re: [['shenyan', '……一起穿，鎮上的人會看出來。'], ['shenyan', '……看出來也好。']] },
        ] } },
  ],
  ruyan: [
    { say: [['ruyan', '{P}，師姊的信到了。這回她寫的上半句是：「戲台塌的那晚，月亮很圓。」'], ['ruyan', '我想了一晚上，下半句還是接不上。']],
      opts: [
        { t: '隨便接一句，先寄出去吧。', aff: -3, re: [['ruyan', '不行不行。'], ['ruyan', '師姊等了十二年才寫這一句，我要是亂接，她會坐船過來敲我的頭。']] },
        { t: '妳記得那晚的月亮嗎？', aff: 3, re: [['ruyan', '……記得。'], ['ruyan', '我被推出去以後，躺在地上，看到的就是那個月亮。……我知道怎麼接了。']] },
        { t: '寫「月亮下有人在等」？', aff: 1, re: [['ruyan', '嘻，太甜了，師姊會笑我一整年。'], ['ruyan', '不過這句留給我，下次說才子佳人的時候用。']] },
      ],
      love: { say: [['ruyan', '師姊的信到了。這回的上半句沒寫戲，寫的是：「信裡常提到的那位掌櫃，是怎樣的人？」'], ['ruyan', '下半句得由我來接。{P}，你說我該怎麼寫你？']],
        opts: [
          { t: '寫「長得很好看」就好。', aff: -3, re: [['ruyan', '噗，你倒是不客氣。'], ['ruyan', '這句我不寫。師姊眼睛看不見，騙她不厚道。']] },
          { t: '別把我寫得太好。', aff: 1, re: [['ruyan', '放心，好的壞的我都寫。'], ['ruyan', '壞的那幾句，寫小字。']] },
          { t: '寫「會陪妳說完故事的人」。', aff: 3, re: [['ruyan', '……你偷看了我的結局。'], ['ruyan', '好，就這麼寫。師姊看了，一定又說我俗。']] },
        ] } },
    { say: [['ruyan', '{P}，你幫我數拍子。'], ['ruyan', '師姊說我的板還是快了半拍。我自己一點都沒發現，你聽聽看是不是真的。']],
      opts: [
        { t: '是快了一點，像在趕路。', aff: 3, re: [['ruyan', '……我這些年都在趕路找人，連打個拍子都在趕。'], ['ruyan', '人都找到了，板也該慢下來了。你再數一次，我重來。']] },
        { t: '我聽不出快慢耶。', aff: 1, re: [['ruyan', '沒關係，你跟著拍手就好。'], ['ruyan', '……你拍得比我還快。好吧，至少我不是最快的那個。']] },
        { t: '快一點有什麼關係？', aff: -3, re: [['ruyan', '說書跟唱戲，差半拍就是差一句。'], ['ruyan', '……你不懂，算了。']] },
      ],
      love: { say: [['ruyan', '{P}，你幫我數拍子。師姊說我的板快了半拍。'], ['ruyan', '我想，大概是一個人走得太久，什麼都急。現在有你在旁邊，應該能慢下來了。']],
        opts: [
          { t: '急一點，書才說得熱鬧吧。', aff: -3, re: [['ruyan', '熱鬧是熱鬧……'], ['ruyan', '可是我剛才說的不是說書。……算了。']] },
          { t: '那我們一起慢慢走。', aff: 3, re: [['ruyan', '嗯。'], ['ruyan', '……你聽，這一板就剛剛好。']] },
          { t: '我先拍給妳聽？', aff: 1, re: [['ruyan', '好啊。'], ['ruyan', '……你比我還快。噗，那我們兩個都得慢下來。']] },
        ] } },
    { say: [['ruyan', '那張燒焦的戲單，上面的名字已經全部圈完了。'], ['ruyan', '我不知道該把它收在哪裡。夾在本子裡會一直翻到，收進箱子又怕哪天忘了。']],
      opts: [
        { t: '先夾在本子最後一頁吧。', aff: 1, re: [['ruyan', '好。等本子寫滿了，它就在故事的最後面。'], ['ruyan', '跟唱完戲以後，大家一起出來謝幕一樣。']] },
        { t: '燒了吧，過去的就過去了。', aff: -3, re: [['ruyan', '燒？'], ['ruyan', '它已經被燒過一次了。……我自己收著就好。']] },
        { t: '裱起來，掛在醒木旁邊？', aff: 3, re: [['ruyan', '……醒木旁邊。'], ['ruyan', '好。這樣我說書的時候，戲班的人都在聽。']] },
      ],
      love: { say: [['ruyan', '那張燒焦的戲單，名字已經全部圈完了。'], ['ruyan', '我在背面空白的地方，偷偷添了一行。……你猜我寫了誰的名字？']],
        opts: [
          { t: '雲來客棧又不是戲班。', aff: -3, re: [['ruyan', '誰說不是？'], ['ruyan', '你看，有人唱，有人跳，有人天天吵架，還有一個掌櫃在後台數錢。']] },
          { t: '那我得學幾句戲才配得上。', aff: 3, re: [['ruyan', '噗。'], ['ruyan', '不用學。你在台下聽，我在台上說，這樣就是一個班子了。']] },
          { t: '寫了我？', aff: 1, re: [['ruyan', '嘻，猜對了。'], ['ruyan', '不過是寫在最下面，跑龍套的位置。']] },
        ] } },
    { say: [['ruyan', '我的小本子寫滿了，今天換了一本新的。'], ['ruyan', '新本子的第一頁，我想寫一句今天聽到的話。你今天說了什麼好聽的話沒有？']],
      opts: [
        { t: '我說「今天的湯有點鹹」。', aff: 1, re: [['ruyan', '噗，這也算？'], ['ruyan', '……算了，寫上去。以後翻到，就知道那天的湯鹹。']] },
        { t: '妳今天說的，也很好聽。', aff: 3, re: [['ruyan', '我說了什麼？'], ['ruyan', '……你是說我送客時那句「慢走，明天再來」？那句我說了很多年，今天才是真心的。']] },
        { t: '寫這個做什麼，浪費紙。', aff: -3, re: [['ruyan', '說書人的紙，從來都不浪費。'], ['ruyan', '……哼，第一頁我去寫賣燒餅的大叔。他今天說的話，比你好聽多了。']] },
      ],
      love: { say: [['ruyan', '我的小本子寫滿了，今天換了一本新的。'], ['ruyan', '舊的那本，有一半在寫你。新的這本……我想留一半空白，讓你自己寫。']],
        opts: [
          { t: '我的字很醜喔。', aff: 1, re: [['ruyan', '醜才好。'], ['ruyan', '翻開來一看就知道是你，不用署名。']] },
          { t: '我又不會寫故事。', aff: -3, re: [['ruyan', '不用寫故事啊。'], ['ruyan', '你就寫今天賣了幾碗麵，我也看得很高興。']] },
          { t: '那我每晚寫一句給妳。', aff: 3, re: [['ruyan', '……說好了喔。'], ['ruyan', '寫不出來，畫個圈也可以，我看得懂。']] },
        ] } },
    { say: [['ruyan', '客人一直催《雲來客棧夜話》的下一回。'], ['ruyan', '可是最近客棧太平，沒有妖怪上門，也沒有人半夜打架。我沒東西可說了。']],
      opts: [
        { t: '妳編一隻妖怪不就好了？', aff: -3, re: [['ruyan', '我說的書，都是真的事。'], ['ruyan', '加油添醋可以，無中生有不行。……你把我當成什麼了。']] },
        { t: '說一些日常小事呢？', aff: 1, re: [['ruyan', '比如灶房那口鍋，被人炒穿的那一回？'], ['ruyan', '嘻，這個可以。我還可以學鍋子漏湯的聲音。']] },
        { t: '太平不好嗎？', aff: 3, re: [['ruyan', '好，當然好。就是我沒飯吃了。'], ['ruyan', '……好啦，沒有那麼慘。明天說一段「少掌櫃追雞」，我親眼看到的。']] },
      ],
      love: { say: [['ruyan', '客人一直催《雲來客棧夜話》的下一回。'], ['ruyan', '可是我最近想說的，都是你跟我的事。……這種的，我捨不得說給別人聽。']],
        opts: [
          { t: '那就留著，只說給我聽。', aff: 3, re: [['ruyan', '好。那下一回，在屋頂上說。'], ['ruyan', '說書人只收一位看官，茶錢也免了。']] },
          { t: '說出去也沒關係吧？', aff: -3, re: [['ruyan', '你不害羞，我會害羞啊。'], ['ruyan', '這種事一說出口，明天全鎮的人都來看你長什麼樣子。不行，我不給看。']] },
          { t: '挑幾件不害羞的說？', aff: 1, re: [['ruyan', '那就說你被我拉去聽書，聽到睡著那回。'], ['ruyan', '客人一定愛聽。你流口水那一段，我會說快一點。']] },
        ] } },
    { say: [['ruyan', '{P}，你睡不著嗎？'], ['ruyan', '我小時候睡不著，師姊就說書給我聽。一段只說一點點，說到一半我就睡著了。……要不要試試？']],
      opts: [
        { t: '我又不是小孩子。', aff: -3, re: [['ruyan', '是是是，大人。'], ['ruyan', '那請大人自己數羊去，數到一百隻，記得去把羊圈的門關好。']] },
        { t: '說到一半，我會想知道結局。', aff: 1, re: [['ruyan', '那你明晚再來聽。'], ['ruyan', '師姊說，這樣才會天天盼著天黑。']] },
        { t: '好，說一段沒說過的。', aff: 3, re: [['ruyan', '那我說師姊以前講給我聽的那段。'], ['ruyan', '從前有一隻不會飛的鶴，每天晚上站在戲台頂上等月亮……你眼皮在打架了喔。']] },
      ],
      love: { say: [['ruyan', '{P}，你睡不著嗎？'], ['ruyan', '我小時候睡不著，師姊就說書給我聽。今晚換我說給你聽，說到你睏了為止。']],
        opts: [
          { t: '那我想聽妳小時候的事。', aff: 3, re: [['ruyan', '……好。從前有個小丫頭，坐在戲台邊打板，老是打得太快。'], ['ruyan', '你不要笑，後面她還會更快。……咦，已經睡著了？']] },
          { t: '聽書只會越聽越清醒吧。', aff: -3, re: [['ruyan', '那是你沒聽過我哄人的說法。'], ['ruyan', '……不聽就算了。']] },
          { t: '那妳也要早點睡喔。', aff: 1, re: [['ruyan', '說完就睡。'], ['ruyan', '……說到一半你要是睡著了，我就把剩下的留到明晚。']] },
        ] } },
    { say: [['ruyan', '今天有個客人偷偷問我，書裡那個少掌櫃，就是櫃檯後面那位嗎？'], ['ruyan', '他說，看起來沒有書裡那麼高。']],
      opts: [
        { t: '那下一回把我寫矮一點。', aff: 3, re: [['ruyan', '噗，那可不行。'], ['ruyan', '身高是我加的，可是書裡寫的那些事，每一件都是你真的做過的。']] },
        { t: '妳就愛亂寫。', aff: -3, re: [['ruyan', '每一件都是真的事，只有身高是我加的。'], ['ruyan', '你再說我亂寫，下一回我就照實寫，寫你要墊腳才拿得到最上面那罐醋。']] },
        { t: '妳怎麼回答他？', aff: 1, re: [['ruyan', '我說，說書人寫的是心裡的高度。'], ['ruyan', '他想了很久，最後多給了五文賞錢。']] },
      ],
      love: { say: [['ruyan', '今天有個客人偷偷問我，書裡那個少掌櫃，跟說書的是什麼關係。'], ['ruyan', '我說，且聽下回分解。……{P}，你說下回該怎麼分解？']],
        opts: [
          { t: '讓客人自己猜吧。', aff: 1, re: [['ruyan', '嘻，好主意。'], ['ruyan', '猜的人越多，來聽書的人就越多。你真會做生意。']] },
          { t: '就說，掌櫃天天都來聽書。', aff: 3, re: [['ruyan', '這樣客人一聽就懂了。'], ['ruyan', '不行，我說完就要躲到後台去。你記得幫我收賞錢。']] },
          { t: '說是掌櫃跟夥計就好。', aff: -3, re: [['ruyan', '好啊，那我明天開始跟你要工錢。'], ['ruyan', '每天睡前跟你說一段的，也要另外算。']] },
        ] } },
    { say: [['ruyan', '{P}，我有一個想法，說了你不要嫌麻煩。'], ['ruyan', '戲單上還在世的人，琴師、武生，還有幾個跑龍套的……我想哪天請他們來客棧聚一個晚上。']],
      alt: [{ when: () => After171.done('ruyan'),   // v198：後話裡已經聚過了
        say: [['ruyan', '{P}，琴師託人寫信來了。他說那晚回去以後，手抖了三天，可是睡得很好。'], ['ruyan', '他還問，明年聚不聚。']],
        opts: [
          { t: '那師叔的酒錢，要先跟他收。', aff: -3, re: [['ruyan', '他醉倒那兩次，酒錢我早就付了。'], ['ruyan', '……你連這個都記著喔。']] },
          { t: '妳師姊明年會來嗎？', aff: 1, re: [['ruyan', '她說，要看茶客放不放人。'], ['ruyan', '上次說的是離不開，這次說的是要看看。有進步了。']] },
          { t: '聚啊，那天大堂一樣不收桌。', aff: 3, re: [['ruyan', '好，我就這樣回他。'], ['ruyan', '明年換我說一整晚的書。他們什麼都不用做，坐著聽就好。']] },
        ],
        love: { say: [['ruyan', '{P}，師叔捎信來，說那晚只顧著喝酒，忘了問一件事。'], ['ruyan', '他問，什麼時候請他們再來喝一次。……他說的是喜酒。']],
          opts: [
            { t: '這種信，先裝作沒看到吧。', aff: -3, re: [['ruyan', '……喔。'], ['ruyan', '說書的最會把話停在中間。可是這一句，我不想停。']] },
            { t: '他酒量不好，叫他先練練。', aff: 1, re: [['ruyan', '他聽到，會氣得連夜趕過來。'], ['ruyan', '……好啊，我就這樣回。']] },
            { t: '那妳怎麼回他？', aff: 3, re: [['ruyan', '我還沒回。'], ['ruyan', '……我想先聽聽看，你會怎麼說。']] },
          ] } }],
      opts: [
        { t: '人那麼多，房間住得下嗎？', aff: -3, re: [['ruyan', '我還沒問人家來不來，你就先算起房間了。'], ['ruyan', '不用擔心，跑龍套的睡戲箱都睡習慣了，打地舖也會說你好。']] },
        { t: '妳師姊也會來嗎？', aff: 1, re: [['ruyan', '師姊說臨河鎮的茶客離不開她。'], ['ruyan', '……不過我還是會請。她不來，我就把那晚寫成一回書，寄去說給她聽。']] },
        { t: '好，那晚的菜我來安排。', aff: 3, re: [['ruyan', '真的？'], ['ruyan', '琴師吃得清淡，武生酒量大……我回去列一張單子給你。']] },
      ],
      love: { say: [['ruyan', '{P}，我想哪天請戲單上還在世的人來客棧，聚一個晚上。'], ['ruyan', '到時候我要把你介紹給大家。……可是我還沒想好要怎麼介紹。']],
        opts: [
          { t: '一定要介紹嗎？我會緊張。', aff: -3, re: [['ruyan', '你緊張什麼，要緊張的是我。'], ['ruyan', '琴師大叔看過我七歲尿床。……我怕他們先把這個說給你聽。']] },
          { t: '就說是掌櫃啊。', aff: 1, re: [['ruyan', '光說是掌櫃，他們不會信的。'], ['ruyan', '琴師那個人眼睛很利，一眼就看得出來。']] },
          { t: '不用介紹，我站妳旁邊就好。', aff: 3, re: [['ruyan', '……嗯。'], ['ruyan', '也對。你站在我旁邊，他們就懂了。']] },
        ] } },
    { say: [['ruyan', '我這把摺扇的扇面破了，想重新畫一面。'], ['ruyan', '{P}，你說畫什麼好？山水我畫膩了。']],
      opts: [
        { t: '畫一座戲台，台上一個人。', aff: 3, re: [['ruyan', '……好，就畫師姊唱戲的樣子。'], ['ruyan', '以後我拿扇子擋臉，她就在外面替我看著。']] },
        { t: '畫一朵雲，配客棧的名字？', aff: 1, re: [['ruyan', '雲……'], ['ruyan', '好啊。不過我畫的雲，看起來可能像一團棉花。']] },
        { t: '破了就買一把新的嘛。', aff: -3, re: [['ruyan', '這把扇子跟了我十年。'], ['ruyan', '……扇面可以換，扇骨換不了。']] },
      ],
      love: { say: [['ruyan', '我這把摺扇的扇面破了，想重新畫一面。'], ['ruyan', '以前這把扇子是拿來擋臉的，哭的時候擋，害羞的時候也擋。……你說，這次畫什麼好？']],
        opts: [
          { t: '畫客棧屋頂，兩個人看月亮。', aff: 3, re: [['ruyan', '……那我打開扇子，就會想到你。'], ['ruyan', '這樣擋臉的時候，反而更害羞了吧。']] },
          { t: '畫什麼都好，別再拿來擋臉。', aff: 1, re: [['ruyan', '……好，我試試看。'], ['ruyan', '不過害羞的時候，可能還是會擋一下。到時候你不要把扇子抽走。']] },
          { t: '畫個大大的醒木吧。', aff: -3, re: [['ruyan', '你就是看它放在你面前，隨口說的吧？'], ['ruyan', '好，我畫一塊大醒木，下面壓著一個小小的你。']] },
        ] } },
    { say: [['ruyan', '{P}，《雲來客棧夜話》說到今天，回數我都快數不清了。'], ['ruyan', '有客人問我，這部書什麼時候說完。']],
      opts: [
        { t: '妳想好結局了嗎？', aff: 1, re: [['ruyan', '想過好幾個。'], ['ruyan', '……都不喜歡。所以先不想了，明天的事明天再說。']] },
        { t: '也該收尾了吧，說太長了。', aff: -3, re: [['ruyan', '你嫌長？'], ['ruyan', '好，那我明天就讓少掌櫃掉進醬缸裡，全書完。']] },
        { t: '客棧開一天，就說一天。', aff: 3, re: [['ruyan', '……我也是這樣回答的。'], ['ruyan', '說書人頭一次不想說到結局。這種感覺，還挺好的。']] },
      ],
      love: { say: [['ruyan', '{P}，有客人問我，《雲來客棧夜話》什麼時候說完。'], ['ruyan', '我說結局早就寫好了，就是你那天替我寫的那一句。只是兩個人還在說，還沒說到最後。']],
        opts: [
          { t: '那句是我隨口說的。', aff: -3, re: [['ruyan', '我管你是不是隨口說的。'], ['ruyan', '寫進本子就是我的了，你要拿回去，得用一樣好的來換。']] },
          { t: '那我們說慢一點，說很久。', aff: 3, re: [['ruyan', '嗯。'], ['ruyan', '說到我們都老了、說不動了，就換你說給我聽。']] },
          { t: '那句很俗吧。', aff: 1, re: [['ruyan', '俗死了。'], ['ruyan', '……可是我每次寫到那句，都會笑。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['ruyan', '{P}，你來拍一下醒木試試。'], ['ruyan', '不用說書，拍一下就好。我想聽聽別人拍起來是什麼聲音。']],
      opts: [
        { t: '妳說一句，我替妳拍。', aff: 3, re: [['ruyan', '好啊！'], ['ruyan', '「欲知後事如何——」……你拍得剛剛好。我們搭檔說書算了。']] },
        { t: '那我拍了喔。', aff: 1, re: [['narr', '「啪」的一聲，比想像中還響。'], ['ruyan', '噗，你自己先被嚇了一跳。不錯，有掌櫃的氣勢。']] },
        { t: '拍壞了我可不賠。', aff: -3, re: [['ruyan', '它要是那麼容易壞，早就被我拍壞了。'], ['ruyan', '……膽子這麼小，還當什麼掌櫃。']] },
      ],
      love: { say: [['ruyan', '{P}，你來拍一下醒木試試。'], ['ruyan', '這塊醒木以後放在客棧，那它就有一半是你的。總得讓它認識一下新主人。']],
        opts: [
          { t: '好，我拍了喔。', aff: 1, re: [['ruyan', '嗯。'], ['ruyan', '……拍得好。它認得你了。']] },
          { t: '我拍不好，會丟它的臉。', aff: -3, re: [['ruyan', '醒木哪有臉。'], ['ruyan', '……你就是怕我笑你。我不笑，快拍。']] },
          { t: '妳的手放上來，一起拍。', aff: 3, re: [['narr', '兩隻手一起落下去，「啪」的一聲很輕。'], ['ruyan', '……這麼小聲，一點氣勢都沒有。可是我很喜歡。']] },
        ] } },
    { say: [['ruyan', '你看我這雙布鞋。'], ['ruyan', '走遍南北，鞋底補了七次。以前我想，等鞋穿破了，就該換下一個地方了。']],
      opts: [
        { t: '補了七次，還能穿嗎？', aff: -3, re: [['ruyan', '我在說故事，你在算鞋底。'], ['ruyan', '能穿啦。不信你明天來比，看誰先走到橋頭。']] },
        { t: '那現在呢？', aff: 1, re: [['ruyan', '現在鞋底還是破的。'], ['ruyan', '可是我不想換地方了。……所以我換鞋。']] },
        { t: '明天我陪妳去買新的。', aff: 3, re: [['ruyan', '好啊。'], ['ruyan', '這次買一雙軟底的。不用走遠路，穿得舒服就好。']] },
      ],
      love: { say: [['ruyan', '你看我這雙布鞋，走遍南北，鞋底補了七次。'], ['ruyan', '以前我想，鞋穿破了就換下一個地方。現在我想的是，換一雙鞋，陪你走客棧到夜市這段路就好。']],
        opts: [
          { t: '那我們就去遠一點的地方？', aff: -3, re: [['ruyan', '你聽到哪裡去了，我說的是近一點。'], ['ruyan', '算了，遠的也行。鞋子你買。']] },
          { t: '那雙舊的，我替妳收起來。', aff: 3, re: [['ruyan', '……好。收好喔，不准拿去墊桌腳。'], ['ruyan', '等我們老了，我再拿出來跟你說，這雙鞋是怎麼走到這裡的。']] },
          { t: '客棧到夜市，很近耶。', aff: 1, re: [['ruyan', '很近才好。'], ['ruyan', '近的路，可以走很多次。']] },
        ] } },
    { say: [['ruyan', '{P}，今天有位客人跟我說了他的故事。'], ['ruyan', '很好的故事，可是說出來，他認識的人都聽得出是誰。……我不知道該不該說。']],
      opts: [
        { t: '改個名字就好了吧？', aff: 1, re: [['ruyan', '改了名字，事情還是那件事。'], ['ruyan', '……不過，可以改得讓他自己也認不出來。我再想想。']] },
        { t: '好故事不說，太可惜了。', aff: -3, re: [['ruyan', '以前的我也會這樣想。'], ['ruyan', '……可是我現在不想這樣了。']] },
        { t: '先問問他願不願意。', aff: 3, re: [['ruyan', '……對，要先問。'], ['ruyan', '他要是不肯，我就把這一頁撕下來還他。很好的故事，讓他自己留著。']] },
      ],
      love: { say: [['ruyan', '{P}，今天有位客人跟我說了他的故事。很好，可是說出來會傷到人。'], ['ruyan', '……你說，要是有人把我們的事說成書，你會不會生氣？']],
        opts: [
          { t: '那要看說得好不好聽。', aff: 1, re: [['ruyan', '噗。'], ['ruyan', '好吧，那我得說得特別好聽才行。']] },
          { t: '說的人是妳，我就不生氣。', aff: 3, re: [['ruyan', '……真的？'], ['ruyan', '那我們的事，以後只准我說。誰搶我的生意，我就拿醒木敲他。']] },
          { t: '我們有什麼事好說的？', aff: -3, re: [['ruyan', '多著呢。你上次睡著了抓著我的袖子不放，算不算？'], ['ruyan', '哼，我回去一件一件寫出來給你看。']] },
        ] } },
    { say: [['ruyan', '{P}，你先不要進灶房。'], ['ruyan', '我在練明天那一段「雷公打翻鍋」。……剛才那一聲不是鍋蓋掉了，是雷。']],
      opts: [
        { t: '鍋子敲壞了，要賠喔。', aff: -3, re: [['ruyan', '那是雷公打壞的，你去跟雷公要。'], ['ruyan', '……好啦，我敲舊的那一個。明天客人嚇到掉筷子，賞錢分你一半。']] },
        { t: '我來打雷，妳專心說。', aff: 3, re: [['ruyan', '真的？來，你拿大的這個。我說到「忽然」，你就敲。'], ['ruyan', '……太早了，我才說「忽」。你比雷公還急。']] },
        { t: '隔壁的雷，打得真響。', aff: 1, re: [['ruyan', '……噗，好啦，是我。'], ['ruyan', '那你猜，等一下這個是什麼？……是下雨。我把豆子倒在篩子裡搖。']] },
      ],
      love: { say: [['ruyan', '{P}，你先不要進灶房。'], ['ruyan', '我在練一段新的，有打雷，有下雨，還有……你今天早上追雞的聲音。']],
        opts: [
          { t: '追雞那段，可以不要嗎？', aff: 1, re: [['ruyan', '不可以，那段最好聽。'], ['ruyan', '……好嘛，那你來演雞，我就把你的名字拿掉。']] },
          { t: '妳就不能練小聲一點？', aff: -3, re: [['ruyan', '打雷哪有小聲的。'], ['ruyan', '你站過來，摀住我的耳朵，我就聽不到有多大聲了。……不對，應該是摀你的。']] },
          { t: '雷我來打，妳過來一點說。', aff: 3, re: [['ruyan', '……站這麼近，你要是敲錯，我會先被你嚇到。'], ['ruyan', '好，再來一次。這次你敲輕一點，我嗓子不想跟雷公比了，只想跟你說話。']] },
        ] } },
    { say: [['ruyan', '{P}，師姊說這陣子不用付腳錢了。有個賣布的貨郎常跑那條路，她都託他順路帶信。'], ['ruyan', '省下來的錢，我想拿來做一件事。你猜是什麼？']],
      opts: [
        { t: '省下來就省下來，不要又想花。', aff: -3, re: [['ruyan', '錢都還沒到我手上，你就先看住了。'], ['ruyan', '好好好，我不花。我放在身上，聽它響一響總可以吧？']] },
        { t: '印書吧？把《慶雲班》印出來。', aff: 3, re: [['ruyan', '……你怎麼知道？'], ['ruyan', '好，印好了第一本送你。上面我寫：「本書由腳錢出錢」。']] },
        { t: '買雙新鞋？妳那雙補好多次了。', aff: 1, re: [['ruyan', '鞋還能走，不急。'], ['ruyan', '……你怎麼會去看我的鞋？嘻，掌櫃的眼睛都長在下面嗎？']] },
      ],
      love: { say: [['ruyan', '{P}，師姊說有個貨郎會順路帶信，這陣子不用付腳錢了。'], ['ruyan', '省下來的錢，我想買一樣我們兩個一起用的東西。你說買什麼好？']],
        opts: [
          { t: '先存起來吧，別亂花。', aff: -3, re: [['ruyan', '我在跟你說花前月下，你在跟我說存錢。'], ['ruyan', '好啦，存。存到年底，你要陪我去挑，不准說忙。']] },
          { t: '買一把大一點的傘。', aff: 3, re: [['ruyan', '好啊，下雨天走去碼頭，就不用一人濕一邊肩膀了。'], ['ruyan', '……等等，還是買小一點的好了。']] },
          { t: '買一包好一點的茶葉？', aff: 1, re: [['ruyan', '也好。你泡茶，我說書。'], ['ruyan', '這樣你好像比較累。那我讓你先睡著，不笑你。']] },
        ] } },
  ],
  aishan: [
    { say: [['aishan', '{P}，你聽。灶房門口那只駝鈴，今晚被風吹得一直響。'], ['aishan', '我躺在床上聽了半天，還以為駝隊又走回來了。']],
      opts: [
        { t: '它在跟你說，到家了。', aff: 3, re: [['aishan', '哈哈！對！'], ['aishan', '在沙漠裡，聽到頭駝的鈴，大家就知道離水不遠了。']] },
        { t: '要不要拿布把它包起來？', aff: 1, re: [['aishan', '不要包！鈴不響，就只是一塊銅。'], ['aishan', '吵到你的話，我把它掛高一點。']] },
        { t: '半夜響個不停，挺吵的。', aff: -3, re: [['aishan', '吵嗎？在駝隊裡，鈴不響才睡不著。鈴不響，就是駱駝跑掉了！'], ['aishan', '……好啦，我晚上拿一塊羊毛塞著，早上再拿掉。']] },
      ],
      love: { say: [['aishan', '{P}，灶房門口的駝鈴，今晚響了好幾次。'], ['aishan', '每響一次，我就爬起來看看你房裡的燈還亮不亮。']],
        opts: [
          { t: '亮著，是我在對帳。', aff: 1, re: [['aishan', '我就知道。帳本比我還能留住你。'], ['aishan', '明天我烤一爐饢，你吃飽了就早點睡。']] },
          { t: '你也太愛操心了，快睡吧。', aff: -3, re: [['aishan', '好，我睡，我睡。'], ['aishan', '……你怎麼知道我站在這裡？你也沒睡嘛！']] },
          { t: '下次鈴響，就過來陪我坐一下。', aff: 3, re: [['aishan', '真的可以？'], ['aishan', '哈哈！那我今晚要偷偷希望，風再大一點。']] },
        ] } },
    { say: [['aishan', '今天洗菜的水，我全都留下來，提了兩桶去橋頭。'], ['aishan', '葉家院子裡那棵老桃樹，葉子有點黃。我澆完以後，它好像比較有精神了。']],
      opts: [
        { t: '老樹根深，不太需要澆吧。', aff: 1, re: [['aishan', '賣豆腐的大叔也這麼說。'], ['aishan', '可是我們那裡的樹，都是一桶一桶水澆活的。我改不掉。']] },
        { t: '那是別人家的院子吧。', aff: -3, re: [['aishan', '那是我外婆家的院子。樹認得我娘。'], ['aishan', '而且我澆的時候，隔壁大嬸拿了兩顆橘子給我。她也認得我了！']] },
        { t: '那棵樹，以後我們輪流去澆。', aff: 3, re: [['aishan', '好！你一天，我一天！'], ['aishan', '我娘小時候，一定在那棵樹下玩過。我想讓它再活很多很多年。']] },
      ],
      love: { say: [['aishan', '{P}，我今天又提水去橋頭，澆那棵老桃樹。'], ['aishan', '我跟它說了你的事。我說我娘的家鄉，現在也是我的家，因為這裡有你。']],
        opts: [
          { t: '下次我陪你去，換我跟它說。', aff: 3, re: [['aishan', '好！你要說大聲一點，它很老了。'], ['aishan', '我外婆要是還在，一定會拉著你的手，看很久很久。']] },
          { t: '樹聽得懂嗎？', aff: 1, re: [['aishan', '聽得懂。我說完，有一片葉子掉在我頭上。'], ['aishan', '……可能是風吹的。可是我決定它聽得懂。']] },
          { t: '跟樹講話，被人看到多丟臉。', aff: -3, re: [['aishan', '已經被看到了！賣豆腐的大嬸笑了我半天。'], ['aishan', '我就跟她說，你也來跟它講兩句。她真的講了，講她兒子不肯吃青菜。']] },
        ] } },
    { say: [['aishan', '我在河邊唱採菱歌，洗衣服的大嬸們笑得直不起腰。'], ['aishan', '她們說我唱的桃溪話，聽起來像駱駝在學人說話。']],
      opts: [
        { t: '多唱幾次，口音就順了。', aff: 1, re: [['aishan', '嗯。我娘剛學我們的話時，一定也被人笑過。'], ['aishan', '所以我不怕被笑。']] },
        { t: '唱給我聽，我幫你聽哪裡不對。', aff: 3, re: [['aishan', '好！你要老實說喔。'], ['narr', '艾山清了清喉嚨開始唱。唱到「三孔橋」的時候，那個「橋」字拐了三個彎。'], ['aishan', '……我聽到了。我會練到它變直為止。']] },
        { t: '其實……真的有點像。', aff: -3, re: [['aishan', '你也這麼覺得？'], ['aishan', '……好，那我以後只唱給駱駝聽。']] },
      ],
      love: { say: [['aishan', '{P}，洗衣服的大嬸們又笑我唱採菱歌的口音了。'], ['aishan', '我不管。我要練到最好，以後每天晚上都唱給你聽。']],
        opts: [
          { t: '她們笑哪裡？', aff: 1, re: [['aishan', '她們說我的「橋」字拐了三個彎。'], ['aishan', '我娘唱的時候是直的。我會練到直為止。']] },
          { t: '每天唱？那還是饒了我吧。', aff: -3, re: [['aishan', '哈哈！你跟大嬸們說的一樣！'], ['aishan', '那我只在你睡不著的時候唱。她們說，我一唱，旁邊的牛就睡著了。']] },
          { t: '那我學前兩段，跟你一起唱。', aff: 3, re: [['aishan', '真的？前兩段是我們的話，很難喔。'], ['aishan', '沒關係，你唱錯了，我也覺得好聽。']] },
        ] } },
    { say: [['aishan', '教我採菱歌的老婆婆說，我娘小時候最愛吃菱角。'], ['aishan', '所以我買了一籃，用孜然炒了一鍋。阿蓮看了一眼，就走開了。']],
      opts: [
        { t: '還有剩嗎？我嚐嚐。', aff: 3, re: [['aishan', '有！我留了一碗！'], ['aishan', '你要老實說。……不過你如果說好吃，我會很高興。']] },
        { t: '菱角哪有人用孜然炒的。', aff: -3, re: [['aishan', '我知道沒有人這樣炒。所以我是第一個。'], ['aishan', '……好吧，下次我用蒸的。']] },
        { t: '味道怎麼樣？', aff: 1, re: [['aishan', '菱角很甜，孜然很香。'], ['aishan', '可是放在一起，它們好像在吵架。']] },
      ],
      love: { say: [['aishan', '{P}，老婆婆說我娘小時候最愛吃菱角，我用孜然炒了一鍋。'], ['aishan', '第一口，我想給你吃。如果難吃，你要假裝好吃一點點。']],
        opts: [
          { t: '假裝一點點，是多少？', aff: 1, re: [['aishan', '大概一撮孜然那麼多。'], ['aishan', '你不用秤，我看你的臉就知道了。']] },
          { t: '我吃。你娘愛吃的，我也想嚐。', aff: 3, re: [['aishan', '……好。你慢慢吃，殼很硬。'], ['aishan', '我娘要是看到了，一定會笑我，把她最愛的東西炒成這樣。']] },
          { t: '看起來就很難吃，我不要。', aff: -3, re: [['aishan', '看起來難吃，吃起來也……嗯。'], ['aishan', '……你比較聰明。你坐在旁邊，看我吃完就好。水幫我拿著。']] },
        ] } },
    { say: [['aishan', '今天我差點嚇死。揉麵的時候，我把桃木牌拿下來放在旁邊，一轉頭就不見了。'], ['aishan', '我把灶房翻了一遍，最後在麵粉缸裡找到它。白白的，像一塊小饢。']],
      opts: [
        { t: '難怪今天的饅頭有桃木味。', aff: 1, re: [['aishan', '哈哈！沒有啦！'], ['aishan', '……不過明天的饅頭，我還是自己先吃一個看看。']] },
        { t: '找到就好。以後你揉麵，我幫你拿著。', aff: 3, re: [['aishan', '真的？揉麵要揉很久喔，你要一直站在旁邊。'], ['aishan', '好！那我揉兩倍的麵，做兩倍的饢！']] },
        { t: '那麼重要的東西，怎麼不收好？', aff: -3, re: [['aishan', '我有收好！我收在旁邊！'], ['aishan', '……麵粉也在旁邊。好，下次我放遠一點。']] },
      ],
      love: { say: [['aishan', '{P}，我揉麵的時候，把桃木牌掉進麵粉缸了，找了半天才找到。'], ['aishan', '以後我揉麵，可以把它放在你那裡嗎？別人拿，我不放心。']],
        opts: [
          { t: '我那麼忙，弄丟了怎麼辦？', aff: -3, re: [['aishan', '你不會弄丟。你連三文錢掉在哪一塊地磚下面，都記得！'], ['aishan', '拿著，拿好。我去揉麵了。']] },
          { t: '好，我掛在脖子上，貼身帶著。', aff: 3, re: [['aishan', '……嗯。'], ['aishan', '我今天揉慢一點。你多戴一下。']] },
          { t: '先說好，我可能會拿來刮麵糰喔。', aff: 1, re: [['aishan', '不行不行！'], ['aishan', '我給你刮板！刮板有三支，你要哪一支都可以，牌子不行！']] },
        ] } },
    { say: [['aishan', '{P}，上來屋頂看。那顆最亮的星星，駝隊晚上就是跟著它走的。'], ['aishan', '我小時候第一次自己認出它，領隊賞了我一整塊羊油。']],
      opts: [
        { t: '羊油也算獎賞？', aff: 1, re: [['aishan', '在沙漠裡，羊油很珍貴的！'], ['aishan', '抹在嘴唇上，嘴唇就不會裂。抹在饢上，更好吃。']] },
        { t: '這裡又不走沙漠，認星星做什麼。', aff: -3, re: [['aishan', '走夜路買豆腐也可以用！'], ['aishan', '我上次跟著它走，走到鎮外去了。……豆腐攤在另外一邊。']] },
        { t: '你教我認，我也想學。', aff: 3, re: [['aishan', '好！你先找最亮的那一顆，再往左邊看……'], ['aishan', '不對不對，那是隔壁的燈籠。哈哈！']] },
      ],
      love: { say: [['aishan', '{P}，你看那顆最亮的星星。駝隊晚上走路，就是跟著它走的。'], ['aishan', '我跟著它走了二十年。現在不用跟了，因為我已經停下來了。']],
        opts: [
          { t: '這裡就是你的綠洲了。', aff: 3, re: [['aishan', '……你還記得我說過的話。'], ['aishan', '對。這裡有水，有火，還有你。']] },
          { t: '星星都長一樣，你分得出來？', aff: -3, re: [['aishan', '不一樣！那顆比較亮，像剛擦過的鍋子。'], ['aishan', '你過來一點，順著我的手看。……不是那顆，那是對面人家的燈籠。']] },
          { t: '它會不會覺得寂寞？', aff: 1, re: [['aishan', '不會，它旁邊有好多星星。'], ['aishan', '跟我一樣。客棧裡有好多人，還有你。']] },
        ] } },
    { say: [['aishan', '今晚的伙計飯，我做了一大盤雞，上面鋪滿了寬麵。'], ['aishan', '最後一條麵，鐵山大哥跟兩個夥計搶起來，差點把桌子掀了。']],
      opts: [
        { t: '大家分著吃，才香。你說的。', aff: 3, re: [['aishan', '哈哈！你記得！'], ['aishan', '那個大盤子，本來是駝隊十個人吃的。在這裡，我得再買一個更大的。']] },
        { t: '下次多煮一點麵吧。', aff: 1, re: [['aishan', '煮再多也一樣。'], ['aishan', '大盤雞的最後一條麵，一定會有人搶。這是規矩。']] },
        { t: '搶成那樣，太難看了。', aff: -3, re: [['aishan', '在沙漠裡，大家搶著吃，是在誇廚子！'], ['aishan', '你沒看到嗎？鐵山大哥搶輸了，還拿饅頭把盤底擦乾淨。那是最大的誇獎！']] },
      ],
      love: { say: [['aishan', '{P}，今晚的大盤雞，你沒搶到最後一條麵吧？'], ['aishan', '我偷偷留了一碗，最寬的麵都在裡面。不要跟別人說。']],
        opts: [
          { t: '最寬的？你挑了很久吧。', aff: 1, re: [['aishan', '沒有很久。'], ['aishan', '……整盤翻了三次而已。']] },
          { t: '偷偷留，對其他人不公平吧。', aff: -3, re: [['aishan', '那我跟他們說，那是留給我自己的。'], ['aishan', '然後我剛好吃不下，剛好你坐在旁邊。這樣就公平了！']] },
          { t: '那我們躲在灶房一起吃。', aff: 3, re: [['aishan', '好！我去拿兩雙筷子！'], ['aishan', '……一雙也可以。哈哈，我開玩笑的。']] },
        ] } },
    { say: [['aishan', '我在想，總有一天，我要回綠洲一趟。'], ['aishan', '我娘的墳在那裡。她一直沒聽我把三段唱完。']],
      opts: [
        { t: '路那麼遠，在這裡唱也一樣。', aff: -3, re: [['aishan', '……她在那裡等。我要站在她面前唱，她才看得到我長多高了。'], ['aishan', '路遠沒關係。我就是從那條路走過來的，走過一次就認得。']] },
        { t: '去吧，客棧我顧著，你放心。', aff: 3, re: [['aishan', '……好。'], ['aishan', '我要帶一包桃溪的土回去，撒在我娘的墳上。讓她再聞一次家鄉的味道。']] },
        { t: '要去很久嗎？', aff: 1, re: [['aishan', '跟著駝隊，來回要大半年。'], ['aishan', '所以我還沒決定什麼時候去。客棧少了我，大家會瘦一圈。']] },
      ],
      love: { say: [['aishan', '{P}，總有一天，我想回綠洲，在我娘的墳前把三段歌唱完。'], ['aishan', '到那時候，你願意跟我一起去嗎？我想讓她看看你。']],
        opts: [
          { t: '沙漠很熱吧？我怕曬。', aff: 1, re: [['aishan', '很熱！可是我會幫你撐一塊布。'], ['aishan', '走一整天，我也撐。手痠了，就換另一隻手。']] },
          { t: '客棧走不開，你自己去吧。', aff: -3, re: [['aishan', '那我等過年，等客人都回家了再問你一次。'], ['aishan', '過年走不開，我就等清明。駱駝可以等水等十天，我比駱駝會等。']] },
          { t: '願意。我想親口跟她道謝。', aff: 3, re: [['aishan', '……我娘會先看你有沒有吃飽。'], ['aishan', '然後她會看我，叫我不准讓你提行李。']] },
        ] } },
    { say: [['aishan', '我用桃木刻了一個新的饢戳。'], ['aishan', '壓在饢上，一半是我們那邊的花紋，一半是桃花。']],
      opts: [
        { t: '刻了很久吧？', aff: 1, re: [['aishan', '刻了三個晚上。'], ['aishan', '第一個晚上刻的桃花，看起來像羊蹄。']] },
        { t: '饢上壓花，吃起來也一樣啊。', aff: -3, re: [['aishan', '不一樣！有花的那一邊，大家都先吃！'], ['aishan', '你下次看客人的手，都往桃花那邊伸。真的！']] },
        { t: '沙海跟桃溪，都在一個饢上了。', aff: 3, re: [['aishan', '對！我就是這個意思！'], ['aishan', '你比阿蓮懂。阿蓮只問我，桃花要不要上色。']] },
      ],
      love: { say: [['aishan', '{P}，我刻了一個新的饢戳，一半是沙海的花紋，一半是桃花。'], ['aishan', '明天出爐的第一個饢，我要壓上它，掰一半給你。跟那天一樣。']],
        opts: [
          { t: '那另一半，我們還是一起吃。', aff: 3, re: [['aishan', '你記得！'], ['aishan', '好，每一個饢都這樣分。大的那一半給你，芝麻多的那一半也給你。……這樣我好像沒有了。']] },
          { t: '又是饢？天天吃會膩。', aff: -3, re: [['aishan', '膩？我吃了二十幾年，今天早上還吃了三個！'], ['aishan', '好吧，那明天我烤羊肉。羊肉要用什麼包著吃呢？……對，用饢。']] },
          { t: '大的那一半嗎？', aff: 1, re: [['aishan', '當然是大的！'], ['aishan', '在我們那裡，給喜歡的人，從來不給小的。']] },
        ] } },
    { say: [['aishan', '我今天在學寫漢字。我只會寫一個「蓁」，是照著桃木牌描的。'], ['aishan', '我想學寫自己的名字。「艾山」兩個字，比烤一整隻羊還難。']],
      alt: [{ when: () => After171.done('aishan'),   // v198：後話裡學會寫「葉」、刻好了墓牌
        say: [['aishan', '你看，「艾山」兩個字，我今天總算寫得一樣大了。'], ['aishan', '可是跟「葉蓁」擺在一起，還是她的比較好看。她的我練得比較多。']],
        opts: [
          { t: '「山」還是有一點歪耶。', aff: -3, re: [['aishan', '……哪裡歪？'], ['aishan', '好吧，是有一點。我再寫十遍。']] },
          { t: '接下來想學誰的名字？', aff: 3, re: [['aishan', '我爹的。'], ['aishan', '等駝隊回來，我也要替他刻一塊牌子，跟我娘的一樣大。']] },
          { t: '練了多久才寫好？', aff: 1, re: [['aishan', '三個晚上。白天不敢練，上次一邊練一邊顧火，饢焦了三個。'], ['aishan', '焦的我自己吃掉了，你不要跟別人說。']] },
        ],
        love: { say: [['aishan', '{P}，「艾山」兩個字，我總算寫得一樣大了。'], ['aishan', '可是你的名字，我練得更多。已經寫滿三張紙了。']],
          opts: [
            { t: '三張？寫了幾遍？', aff: 1, re: [['aishan', '我沒數。'], ['aishan', '寫到墨用完，我才停下來。']] },
            { t: '給我看看，我要收起來。', aff: 3, re: [['aishan', '不行！寫得太醜了！'], ['aishan', '……好吧，只給你看最好看的那一個。']] },
            { t: '紙很貴，省著點用。', aff: -3, re: [['aishan', '……我知道。'], ['aishan', '那以後我寫在地上。寫完就掃掉，不花錢。']] },
          ] } }],
      opts: [
        { t: '寫字慢慢來，不用急。', aff: 1, re: [['aishan', '嗯。我娘說，饢要慢慢烤，急了會焦。'], ['aishan', '寫字應該也一樣。']] },
        { t: '我教你。先寫「山」，三筆就好。', aff: 3, re: [['aishan', '三筆？這麼簡單？'], ['narr', '艾山寫了一個「山」。三座峰一樣高，像三個疊在一起的饢。'], ['aishan', '哈哈！我要把它寫在土爐上，讓大家知道這是我的爐子！']] },
        { t: '都這麼大了，才開始學寫字？', aff: -3, re: [['aishan', '對啊！以前沒有人教，現在有了，當然要快點學！'], ['aishan', '賣豆腐的小孫子今年六歲，他說可以跟我坐一起。']] },
      ],
      love: { say: [['aishan', '{P}，我在學寫漢字。我自己的名字，還寫得歪歪的。'], ['aishan', '可是你的名字，我已經練了一整張紙了。']],
        opts: [
          { t: '一整張？寫了幾遍？', aff: 1, re: [['aishan', '我沒數。'], ['aishan', '寫到墨用完，我才停下來。']] },
          { t: '給我看看，我要收起來。', aff: 3, re: [['aishan', '不行！寫得太醜了！'], ['aishan', '……好吧，這一個最好看，你撕這一角走。剩下的我還要再練。']] },
          { t: '先把自己的名字寫好吧。', aff: -3, re: [['aishan', '我的名字又不會跑掉，明天再練！'], ['aishan', '你的名字筆畫多，我怕一天不寫，就少一劃。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['aishan', '{P}，你看我的頭……先不要笑。我今天自己去鎮上的剃頭攤，跟師傅說，剪一點點。'], ['aishan', '他聽成只留一點點。……這條頭巾，我今天晚上不拿下來了。']],
      opts: [
        { t: '拿下來讓我看一下，我不笑。', aff: 1, re: [['aishan', '你說的喔。'], ['aishan', '……你的嘴巴在抖！你在忍！']] },
        { t: '等長出來了，下次我幫你剪。', aff: 3, re: [['aishan', '好！說好了！'], ['aishan', '你慢慢剪，剪一根，問我一次。']] },
        { t: '短一點也好，省洗頭的水。', aff: -3, re: [['aishan', '省水是好事……'], ['aishan', '可是剛才風一吹，我的頭好冷。它從來沒有冷過。']] },
      ],
      love: { say: [['aishan', '{P}，你看我的頭……不要笑。剃頭攤的師傅，把我剪得好短。'], ['aishan', '我走回來的路上一直想，你看到了，會不會不喜歡。']],
        opts: [
          { t: '很好看啊。我摸摸看。', aff: 3, re: [['aishan', '好！你摸！'], ['aishan', '……像不像剛生出來的小羊？']] },
          { t: '怎麼突然跑去剪頭髮？', aff: 1, re: [['aishan', '前天烤肉，差一點燒到。'], ['aishan', '我想，要是整顆頭燒光了，你會哭。所以我先剪掉一點。']] },
          { t: '呃……頭髮會再長出來的。', aff: -3, re: [['aishan', '你這樣講，就是不好看！'], ['aishan', '好，那我綁頭巾。你每天幫我看一次，長多長了。']] },
        ] } },
    { say: [['aishan', '外面起風了。你穿這樣不夠。'], ['aishan', '這件是我在駝隊穿的毛氈外套，有一點煙燻的味道，可是很暖。']],
      opts: [
        { t: '真的有煙燻味耶。', aff: 1, re: [['aishan', '那是二十年的炭火味。'], ['aishan', '洗不掉的。穿久了，你就會喜歡。']] },
        { t: '我回房拿自己的就好。', aff: -3, re: [['aishan', '喔……'], ['aishan', '好吧。那這件，我先放在你的椅子上。']] },
        { t: '好暖。那你自己呢？', aff: 3, re: [['aishan', '我不怕冷！'], ['aishan', '……好吧，有一點冷。那我們坐近一點。']] },
      ],
      love: { say: [['aishan', '外面起風了，你穿這樣不夠。'], ['aishan', '這件毛氈外套給你。不是借，是給你。上面都是我的味道，你不要嫌棄。']],
        opts: [
          { t: '是孜然的味道吧。', aff: 1, re: [['aishan', '孜然，炭火，還有羊。'], ['aishan', '……你說得好像我是一盤菜。']] },
          { t: '不嫌棄，我很喜歡這個味道。', aff: 3, re: [['aishan', '……真的？'], ['aishan', '哈哈！那我以後多烤點肉，讓它一直都是這個味道。']] },
          { t: '給我了，那你自己穿什麼？', aff: -3, re: [['aishan', '我還有別的！'], ['aishan', '……只有一件比較薄的。可是沒關係，我有你。']] },
        ] } },
    { say: [['aishan', '{P}，你今天走路怪怪的，這隻腳一直不敢用力。鞋子脫掉，我看。'], ['aishan', '在駝隊裡，腳痛要當天說。不說的人，第二天就走不動了。']],
      opts: [
        { t: '只是起了一個水泡啦。', aff: 1, re: [['aishan', '一個？你站了一整天，還端了四十幾碗麵。'], ['aishan', '不准挑破。拿羊油抹一抹，包起來，明天就好了。']] },
        { t: '我腳很臭，你不要看啦。', aff: -3, re: [['aishan', '哈哈！我聞駱駝聞了二十年！'], ['aishan', '你的腳，香得跟饢一樣。伸過來。']] },
        { t: '鞋子有點緊，我一直忍著。', aff: 3, re: [['aishan', '為什麼要忍？忍的人，駱駝都會先咬他。'], ['aishan', '明天你坐著收錢，我幫你端菜。鞋子拿來，我用羊油揉一個晚上，皮就軟了。']] },
      ],
      love: { say: [['aishan', '{P}，你今天走路怪怪的。坐下，腳給我看。'], ['aishan', '駝隊裡有一句話：腳痛不說的人，是不相信旁邊的人。……你不准不相信我。']],
        opts: [
          { t: '起水泡了。你幫我吹一下。', aff: 3, re: [['aishan', '……好。'], ['aishan', '我吹了。還痛嗎？……你說還痛，我就再吹一次。']] },
          { t: '沒事沒事，你大驚小怪。', aff: -3, re: [['aishan', '對，我大驚小怪。腳拿來。'], ['aishan', '……你看，都破皮了！你明天不准下樓，我揹你下來。']] },
          { t: '只是站久了，明天就好。', aff: 1, re: [['aishan', '那你現在就不要站了。上來，我揹你回房間。'], ['aishan', '我揹過一隻剛生下來的小駱駝，走了半天。你比牠輕一點點。']] },
        ] } },
    { say: [['aishan', '{P}，我想給那首歌加一段。'], ['aishan', '前兩段是我爹的話，第三段是桃溪的話。我想要第四段，唱這間客棧。']],
      opts: [
        { t: '歌是你娘的，改了不好吧？', aff: -3, re: [['aishan', '我娘才不會生氣！第三段就是她自己加上去的。'], ['aishan', '她加一段，我加一段。以後誰想加，就再加一段。']] },
        { t: '寫好了，第一個唱給我聽。', aff: 3, re: [['aishan', '當然是你第一個！'], ['aishan', '可是我現在只想到一句，「灶房的火，從來不熄」。']] },
        { t: '第四段，要用哪裡的話唱？', aff: 1, re: [['aishan', '我也不知道。'], ['aishan', '……一半沙海話，一半桃溪話。跟我一樣。']] },
      ],
      love: { say: [['aishan', '{P}，我想給那首歌加第四段。'], ['aishan', '前三段是我娘的。第四段，我想唱你。']],
        opts: [
          { t: '唱我？要唱什麼？', aff: 1, re: [['aishan', '唱你算帳的時候會咬筆。'], ['aishan', '還有你喝湯的時候，會先吹三下。']] },
          { t: '別人聽到，我會很不好意思。', aff: -3, re: [['aishan', '那我唱快一點，他們聽不清楚！'], ['aishan', '你的名字，我用我們那邊的話唱。只有你跟我知道。']] },
          { t: '那我要聽，每天都聽。', aff: 3, re: [['aishan', '每天！那我要寫很長很長！'], ['aishan', '比駝隊的隊伍還長。你聽到一半，可以先去睡，明天我從那裡接著唱。']] },
        ] } },
    { say: [['aishan', '我做了一道新菜，羊肉跟桃溪的筍一起燉。'], ['aishan', '還沒有名字。你幫我取一個吧。']],
      opts: [
        { t: '叫「沙海遇桃溪」怎麼樣？', aff: 3, re: [['aishan', '好名字！明天就寫在菜單上，寫最大的字！'], ['aishan', '……「遇」要怎麼寫？很難的話，你寫，我在旁邊幫你磨墨。']] },
        { t: '叫「艾山燉羊」，簡單好記。', aff: 1, re: [['aishan', '哈哈！太簡單了！'], ['aishan', '……不過客人一聽就知道是我做的。好！難吃也不能賴給別人了！']] },
        { t: '羊肉配筍，味道合得來嗎？', aff: -3, re: [['aishan', '你先不要說話，先吃一口。'], ['aishan', '……怎麼樣？怎麼樣？你又夾第二塊了，我看到了！']] },
      ],
      love: { say: [['aishan', '我做了一道新菜，羊肉跟桃溪的筍一起燉。'], ['aishan', '我想用你的名字來取。客人點菜的時候，就會一直叫你的名字。']],
        opts: [
          { t: '用我的名字，太丟臉了啦。', aff: -3, re: [['aishan', '那我叫它「掌櫃燉羊」。'], ['aishan', '反正鎮上只有一個掌櫃是我喜歡的，大家都知道是誰。']] },
          { t: '那這道菜，只能你做。', aff: 3, re: [['aishan', '當然只有我能做！'], ['aishan', '別人做的，都不是那個味道。']] },
          { t: '那我每天都要聽客人叫我？', aff: 1, re: [['aishan', '對！'], ['aishan', '……你聽了會害羞嗎？我想看你害羞。']] },
        ] } },
  ],
  yan: [
    { say: [['yan', '{小子|丫頭}，那柄斷劍，你多久擦一次？'], ['yan', '別想。要想過才答得出來，就是沒擦。']],
      opts: [
        { t: '斷劍又不能用，擦它做什麼。', aff: -3, re: [['yan', '不能用，才更要擦。'], ['yan', '你也有不能用的時候。後院的柴，今晚歸你。']] },
        { t: '擦劍要用什麼？上油嗎？', aff: 1, re: [['yan', '一點油，一塊軟布。'], ['yan', '跟擦茶杯一樣，要順著擦，別來回磨。']] },
        { t: '我現在去拿來，師父教我。', aff: 3, re: [['yan', '拿來吧。'], ['yan', '坐近一點。你連它都顧不好，要怎麼護別人。']] },
      ] },
    { say: [['yan', '我問白墨，當師父的平常該做些什麼。'], ['yan', '他寫了二十條給我。第一條是「每日考問弟子功課」。']],
      opts: [
        { t: '那今晚就考吧，我準備好了。', aff: 3, re: [['yan', '……好。水滾了，要等幾息再沖茶？'], ['yan', '嗯，答對了。今晚就考到這裡。']] },
        { t: '師父不用那麼認真吧。', aff: -3, re: [['yan', '我三百年來只收了你一個。'], ['yan', '不認真，難道要等下一個三百年？']] },
        { t: '那第二十條是什麼？', aff: 1, re: [['yan', '「師父年事已高，弟子當侍奉茶水」。'], ['yan', '……那一條，我撕了。']] },
      ] },
    { say: [['yan', '我傍晚放在櫃檯上的那杯茶，你一口都沒喝。'], ['yan', '涼了。三撮的好茶葉，就這樣涼了。']],
      opts: [
        { t: '對不起，客人太多，忘了。', aff: 1, re: [['yan', '忘了就忘了。'], ['yan', '下回我放在你的算盤旁邊，看你還忘不忘。']] },
        { t: '那杯是師父泡的？我現在喝。', aff: 3, re: [['yan', '涼的喝什麼。'], ['narr', '劍無歸把那杯茶倒在茶樹底下，重新燒了一壺水。'], ['yan', '……坐下。這一壺，等三息再喝。']] },
        { t: '涼茶也能喝，不浪費。', aff: -3, re: [['yan', '好茶拿來當水灌。你的舌頭，借給別人用了嗎？'], ['yan', '明早那一杯，我站在旁邊看你喝。']] },
      ] },
    { say: [['yan', '你今早在後院練劍氣縱橫。'], ['yan', '劍氣是出來了。晾在竹竿上的床單，也全部飛到牆上去了。']],
      opts: [
        { t: '那是床單晾得不好。', aff: -3, re: [['yan', '好，那你明早對著床單練，看是誰不好。'], ['yan', '灶房的人在找你。床單上，有三個洞。']] },
        { t: '我去洗乾淨。師父，要怎麼收住？', aff: 3, re: [['yan', '先把床單洗了。'], ['yan', '收劍跟泡茶一樣。水滾了要等三息，氣到了，也要等。']] },
        { t: '至少劍氣有出來嘛。', aff: 1, re: [['yan', '出來了收不住，就是禍。'], ['yan', '明早再練。這次對著柴堆。']] },
      ] },
    { say: [['yan', '過來，{小子|丫頭}。……你鬢角有一根白頭髮。'], ['yan', '年紀輕輕就長白頭髮，是帳算太多，還是覺睡太少？']],
      opts: [
        { t: '師父的頭髮，不是全白了嗎？', aff: 1, re: [['yan', '我的頭髮是在劍冢裡熬白的。'], ['yan', '你的是被帳本熬白的。不一樣。']] },
        { t: '一根而已，師父大驚小怪了。', aff: -3, re: [['yan', '大驚小怪？好。'], ['narr', '劍無歸伸手，把那根白頭髮拔了下來，放在你手心裡。'], ['yan', '收著。等有一百根，再來跟我說你沒有累。']] },
        { t: '兩樣都有。師父幫我拔掉吧。', aff: 3, re: [['yan', '拔了還會長。'], ['yan', '我不想看人變老。看過一次就夠了。……所以你給我好好睡覺。']] },
      ] },
    { say: [['yan', '桌上三杯水，你喝喝看，哪一杯能泡茶。'], ['yan', '一杯井水，一杯溪水，一杯是昨晚接的雨水。']],
      opts: [
        { t: '中間那杯，喝起來比較甜。', aff: 3, re: [['yan', '……溪水。'], ['yan', '你的舌頭總算有點用了。明天起，泡茶的水歸你挑。']] },
        { t: '師父，水能泡就好，別太講究。', aff: -3, re: [['yan', '好，那以後你喝的茶，我就用洗鍋水泡。'], ['yan', '上面會有一點油花。你就當作是湯。']] },
        { t: '喝起來都一樣啊。', aff: 1, re: [['yan', '你喝太快了。'], ['yan', '含在嘴裡，數三息再吞。再喝一次。']] },
      ] },
    { say: [['yan', '我那位擺茶攤的故人，做過一種芝麻餅，配茶剛好。'], ['yan', '味道我還記得。可是我做了三次，三次都是焦的。']],
      opts: [
        { t: '火太大了吧？', aff: 1, re: [['yan', '火是照他說的生的。'], ['yan', '……可能是我等不住。三百年都等了，幾息卻等不住。']] },
        { t: '師父會拿劍，不會拿鍋鏟吧。', aff: -3, re: [['yan', '拿劍跟拿鍋鏟，都要準。是我不夠準。'], ['yan', '焦的那三塊還在。你既然會講，你來吃。']] },
        { t: '你說味道，我來試著做。', aff: 3, re: [['yan', '外面要酥，裡面不能太甜。'], ['yan', '芝麻要先炒過，炒到有一點香就停。……他以前總是這樣說。']] },
      ] },
    { say: [['yan', '今天大堂有個年輕劍客認出了我，跪在門口要拜師。'], ['yan', '我叫他起來吃碗麵，就打發走了。']],
      opts: [
        { t: '收了也好，可以幫忙劈柴。', aff: -3, re: [['yan', '劈柴的人，我已經有了。就是你。'], ['yan', '……你想偷懶，我看得出來。']] },
        { t: '師父只收我一個，對吧？', aff: 3, re: [['yan', '……你倒是很敢問。'], ['yan', '一個就夠我頭疼了。不過那碗麵他吃得很香。劍客在這裡能歇個腳，我那位故人會高興的。']] },
        { t: '他的劍法怎麼樣？', aff: 1, re: [['yan', '腳步太急，跟你剛來的時候一樣。'], ['yan', '不過他吃麵吃得很快，這點比你強。']] },
      ] },
    { say: [['yan', '鎮上打更的，剛剛敲了三更。'], ['yan', '劍冢裡沒有白天，也沒有晚上。到了這裡，我才又開始數更。']],
      opts: [
        { t: '知道時辰，會比較好嗎？', aff: 1, re: [['yan', '會。'], ['yan', '知道時辰，就知道再過多久，會有人回來吃飯。']] },
        { t: '三更了？那我先去睡了。', aff: -3, re: [['yan', '去吧。我又沒有留你。'], ['yan', '……把茶壺放下再走。那是我的。']] },
        { t: '我泡壺茶，陪師父坐到四更。', aff: 3, re: [['yan', '四更？你明早還要開店。'], ['yan', '……陪到三更半就好。']] },
      ] },
    { say: [['yan', '今早你站樁，站滿了一炷香，腿沒有抖。'], ['yan', '……我只是說一聲，沒有要誇你的意思。']],
      opts: [
        { t: '師父有看到，我就很高興了。', aff: 3, re: [['yan', '……我每天都在看。'], ['yan', '你站歪了，我也看得到。']] },
        { t: '早說嘛，我差點就想偷懶了。', aff: -3, re: [['yan', '你偷懶，我也看得到。'], ['yan', '明天站兩炷香。']] },
        { t: '那明天站兩炷香？', aff: 1, re: [['yan', '一炷半。'], ['yan', '一下子加太多，腿會廢掉。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['yan', '那柄斷劍，我替它編了一條劍穗。'], ['yan', '顏色是你挑不好的那種，所以我自己挑了。']],
      opts: [
        { t: '是什麼顏色？', aff: 1, re: [['yan', '青色。'], ['yan', '跟後院那棵茶樹的新芽一樣。']] },
        { t: '謝謝師父。我會一直掛著。', aff: 3, re: [['yan', '……掛著就好。'], ['yan', '別拿去綁帳本。']] },
        { t: '師父也會編這個？', aff: -3, re: [['yan', '……三百年，什麼都學過一點。'], ['yan', '你要是嫌醜，就還我。']] },
      ] },
    { say: [['yan', '今天有個客人問你，劍法是誰教的。我在旁邊聽見了。'], ['yan', '……你怎麼回答的，我沒聽清楚。']],
      opts: [
        { t: '我說是自己練的。', aff: -3, re: [['yan', '自己練的，會練成那個樣子？'], ['yan', '右肩高，左腳慢，收劍還多抖一下。明早加練一個時辰，練到你不敢說是自己練的。']] },
        { t: '師父明明聽清楚了吧。', aff: 1, re: [['yan', '沒有。'], ['yan', '……再說一次。']] },
        { t: '我說，是我師父劍無歸。', aff: 3, re: [['yan', '……聲音太大了。'], ['yan', '下回小聲一點。……不過，說得不錯。']] },
      ] },
    { say: [['yan', '後院那棵茶樹，又發了新芽。'], ['yan', '我摘了最早的那幾片，泡了一壺。第一杯，給你。']],
      opts: [
        { t: '好香。比上次的還香。', aff: 3, re: [['yan', '那是因為這陣子的雨下得剛好。'], ['yan', '……也是因為你今天沒把水燒老。']] },
        { t: '師父自己不先喝嗎？', aff: 1, re: [['yan', '第一杯，我一個人喝了三百年。'], ['yan', '這一回，換你喝。']] },
        { t: '我喝不太出來新芽有什麼不同。', aff: -3, re: [['yan', '……慢慢喝。'], ['yan', '喝十年，就喝得出來了。我等得起。']] },
      ] },
    { say: [['yan', '今天下雨，不用練劍。'], ['yan', '坐下，教你靜坐。閉上眼睛，聽雨聲，什麼都不要想。']],
      opts: [
        { t: '我一閉眼，就會睡著。', aff: -3, re: [['yan', '睡著也行。'], ['yan', '……不過我會叫醒你。']] },
        { t: '好，師父坐我旁邊。', aff: 3, re: [['yan', '……我本來就坐在旁邊。'], ['yan', '閉眼。……嗯，這樣就對了。']] },
        { t: '什麼都不想，好難。', aff: 1, re: [['yan', '難，是因為你在想帳本。'], ['yan', '帳本明天還在。今晚，先放下。']] },
      ] },
    { say: [['yan', '我今天在市集買了一包糖。'], ['yan', '是給墨羽的，他最近削箭很辛苦。……你要的話，分你兩顆。']],
      opts: [
        { t: '師父自己也吃了吧？', aff: 1, re: [['yan', '吃了一顆，試試甜不甜。'], ['yan', '總不能買難吃的給人。……兩顆。吃了兩顆。']] },
        { t: '墨羽真的會吃糖嗎？', aff: -3, re: [['yan', '不會。墨羽只吃肉。'], ['yan', '……算了，被你看穿了。吃吧。']] },
        { t: '謝謝師父。那墨羽那份呢？', aff: 3, re: [['yan', '……他不吃甜的。'], ['yan', '所以這一包，是我們兩個的。']] },
      ] },
  ],
  xiefu: [
    { say: [['xiefu', '少掌櫃。開飯時桌上那副謝夫的碗筷，謝夫一直在想該怎麼使用。'], ['xiefu', '謝夫不進食。所以今晚，謝夫在碗裡倒了一小杯潤油。']],
      opts: [
        { t: '好啊，那就跟大家一起「吃」。', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '阿蓮主廚說油味飄進了她的湯裡，所以謝夫的位子移到了窗邊。'], ['xiefu', '窗邊的風很好。謝夫，很滿意。']] },
        { t: '潤油擺上桌，大家會倒胃口。', aff: -3, re: [['xiefu', '收到。謝夫改放一杯清水。'], ['xiefu', '謝夫已確認：有杯子的位子，就不會被別人坐走。']] },
        { t: '放著就好，不用真的吃。', aff: 1, re: [['xiefu', '收到。'], ['xiefu', '可是空碗擺著，謝夫會想起主人那兩副。所以謝夫，還是想放一點東西。']] },
      ] },
    { say: [['xiefu', '報告。謝夫正在記錄心核變成橙色的時候。'], ['xiefu', '目前有三種。大家一起吃飯，有人說「辛苦了」，還有少掌櫃夜裡出門回來的時候。']],
      opts: [
        { t: '顏色變來變去，不會壞掉嗎？', aff: -3, re: [['xiefu', '謝夫檢查過了，沒有壞。'], ['xiefu', '……少掌櫃希望，謝夫的心核一直是青色嗎？']] },
        { t: '其他時候是什麼顏色？', aff: 1, re: [['xiefu', '做菜的時候是青色。'], ['xiefu', '客人把湯打翻在謝夫身上的時候，會閃一下紅色。原因，查不出來。']] },
        { t: '那我以後每天都早點回來。', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '報告。謝夫的心核，現在已經是橙色了。']] },
      ] },
    { say: [['xiefu', '謝夫記下了每位家人喜歡的味道。例如阿蓮主廚，喜歡鮮。'], ['xiefu', '只有少掌櫃，什麼都吃得很快。謝夫無法判斷。']],
      opts: [
        { t: '你做的，我都喜歡。', aff: 3, re: [['xiefu', '這個答案，無法歸類。'], ['xiefu', '……可是心核溫度升高了。謝夫決定，就這樣記錄。']] },
        { t: '那你猜猜看，我最喜歡什麼？', aff: 1, re: [['xiefu', '分析中……'], ['xiefu', '少掌櫃吃清蒸魚時，會先挑魚臉頰的肉。推測，少掌櫃喜歡鮮。']] },
        { t: '能吃飽就好，我不挑。', aff: -3, re: [['xiefu', '記錄為「不挑」。'], ['xiefu', '可是昨天的苦瓜，少掌櫃挑到碗邊，一共九片。謝夫，數過了。']] },
      ] },
    { say: [['xiefu', '報告。最近每晚都有家人來點「謝夫的焦蛋餅」。'], ['xiefu', '可是要每次都焦得一樣，非常困難。今天謝夫失敗了，煎得太好。']],
      opts: [
        { t: '焦到幾分，你有記下來嗎？', aff: 1, re: [['xiefu', '有。焦三成二，鹹度偏高。'], ['xiefu', '第一次那塊是鹹的。謝夫記了三遍，不會忘。']] },
        { t: '焦的東西吃多了，不太好吧。', aff: -3, re: [['xiefu', '收到。'], ['xiefu', '……那謝夫，就不做了。']] },
        { t: '煎得太好，大家也會吃光的。', aff: 3, re: [['xiefu', '確實吃光了。'], ['xiefu', '可是阿蓮主廚說「不是那個味道」。所以謝夫明天，會再焦一點。']] },
      ] },
    { say: [['xiefu', '少掌櫃說過，家人也要休息。所以昨天，謝夫休息了一天。'], ['xiefu', '謝夫站在房裡，數了窗外飛過的麻雀。一共四百一十二隻。']],
      opts: [
        { t: '下次休息，我陪你去河邊走走。', aff: 3, re: [['xiefu', '收到。謝夫會帶潤油。河邊濕氣重，左膝會響。'], ['xiefu', '如果嚇到魚，請少掌櫃，代謝夫向魚道歉。']] },
        { t: '數麻雀，算休息嗎？', aff: 1, re: [['xiefu', '分析中……謝夫也不確定。'], ['xiefu', '可是數到第三百隻的時候，謝夫沒有在想菜。這應該算。']] },
        { t: '那還不如來灶房幫忙。', aff: -3, re: [['xiefu', '收到。謝夫原本也這樣想。'], ['xiefu', '……少掌櫃說的「休息」，是謝夫記錯了嗎？']] },
      ] },
    { say: [['xiefu', '謝夫沒有見過夫人。謝夫完工那天，夫人已經走了三個月。'], ['xiefu', '可是主人教的一千道菜裡，有一些，主人做之前會先說一句「她喜歡這個」。']],
      opts: [
        { t: '都三百年了，就別想了。', aff: -3, re: [['xiefu', '……收到。'], ['xiefu', '謝夫是機關，機關不會「想」。……謝夫，去擦鍋了。']] },
        { t: '那些菜，做給我們吃好嗎？', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '端上桌之前，謝夫會先說一句「她喜歡這個」。主人那時候，也是這樣。']] },
        { t: '有幾道？', aff: 1, re: [['xiefu', '一百一十三道。'], ['xiefu', '每一道，謝夫都記得主人說那句話的聲音。']] },
      ] },
    { say: [['xiefu', '少掌櫃今晚出門的時候，謝夫在灶上留了一鍋湯。'], ['xiefu', '少掌櫃回來得比預計晚。這鍋湯，已經重新熱了三次。']],
      opts: [
        { t: '下次不用等，先收起來。', aff: 1, re: [['xiefu', '謝夫知道。'], ['xiefu', '可是主人的手記裡寫，有人等著的湯，才是家裡的湯。']] },
        { t: '那正好，我現在就想喝。', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '熱過三次的湯，味道最濃。謝夫原本就算好了。……這一句，是謊話。']] },
        { t: '我在外面吃過了。', aff: -3, re: [['xiefu', '收到。湯還有一鍋。'], ['xiefu', '謝夫查過「吃過了」的意思。有六成的人，還可以再喝半碗。']] },
      ] },
    { say: [['xiefu', '少掌櫃。那碗讓少掌櫃流眼淚的湯，謝夫已經把做法記下來了。'], ['xiefu', '謝夫想請問，什麼時候可以再做一次？']],
      opts: [
        { t: '那碗湯喝了會哭，別再煮了。', aff: -3, re: [['xiefu', '……收到。'], ['xiefu', '謝夫把做法，鎖進心核的一個空格裡。']] },
        { t: '想喝的時候，我再跟你說。', aff: 1, re: [['xiefu', '收到。'], ['xiefu', '材料，謝夫會一直備在灶房最左邊的櫃子裡。']] },
        { t: '我心情不好的時候，你就煮。', aff: 3, re: [['xiefu', '收到。那謝夫要先學會判斷「心情不好」。'], ['xiefu', '目前已知，少掌櫃心情不好的時候，算盤打得特別響。']] },
      ] },
    { say: [['xiefu', '報告。謝夫查到，家人會互相提醒加衣服。'], ['xiefu', '今晚比昨晚冷。所以少掌櫃，請加一件。']],
      opts: [
        { t: '我又不是小孩子。', aff: -3, re: [['xiefu', '收到。'], ['xiefu', '……謝夫的資料上寫，被提醒的人，都會這樣回答。']] },
        { t: '好。那你的膝蓋也包暖一點。', aff: 3, re: [['xiefu', '謝夫沒有「冷」。'], ['xiefu', '……不過左膝包起來，走路應該會比較安靜。收到，謝夫去找布。']] },
        { t: '你從哪裡查到的？', aff: 1, re: [['xiefu', '從客人那裡。'], ['xiefu', '有一位大娘，一個晚上提醒她兒子七次。謝夫判斷，這是家人的規矩。']] },
      ] },
    { say: [['xiefu', '少掌櫃。謝夫最近在練習笑。'], ['xiefu', '謝夫在灶房練了一個下午。結果有兩位客人結帳時，問謝夫是不是哪裡壞了。']],
      opts: [
        { t: '不用練，心核亮了就夠了。', aff: 3, re: [['xiefu', '心核……'], ['xiefu', '收到。謝夫從今天起，用心核笑。']] },
        { t: '機關人笑起來，真的有點可怕。', aff: -3, re: [['xiefu', '收到。謝夫改用在別的地方。'], ['xiefu', '昨夜，有一個小偷爬牆。謝夫對他笑了。他自己去了衙門。']] },
        { t: '笑一個給我看看？', aff: 1, re: [['xiefu', '收到。'], ['narr', '謝夫的嘴角往上拉了一下，發出「喀」的一聲。'], ['xiefu', '……這是第十四號笑法。請少掌櫃保密。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['xiefu', '少掌櫃。謝夫有一個請求。'], ['xiefu', '以後跟客人提到少掌櫃的時候，謝夫想說「我們家的少掌櫃」。這樣說，可以嗎？']],
      opts: [
        { t: '當然可以，你是我們家的人。', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '謝夫已經跟三位客人試用過了。效果，很好。']] },
        { t: '為什麼想這樣說？', aff: 1, re: [['xiefu', '謝夫聽到阿蓮主廚這樣說。'], ['xiefu', '說完以後，心核溫度會上升。謝夫想試試。']] },
        { t: '客人聽了會不會覺得奇怪？', aff: -3, re: [['xiefu', '分析中……'], ['xiefu', '不會。客人只會覺得，這間客棧的人感情很好。']] },
      ] },
    { say: [['xiefu', '報告。少掌櫃的算盤，第三檔少了一顆珠子。'], ['xiefu', '謝夫用剩下的木頭，削了一顆新的。大小誤差，不超過一根頭髮。']],
      opts: [
        { t: '我還打算換一個新的算盤呢。', aff: -3, re: [['xiefu', '收到。謝夫請問，新的算盤，價格多少？'], ['xiefu', '這顆珠子，零文。請少掌櫃，重新計算。']] },
        { t: '謝謝你，謝夫。你連這個都注意到。', aff: 3, re: [['xiefu', '家人的東西，謝夫都會注意。'], ['xiefu', '這是謝夫給自己定的規矩。']] },
        { t: '難怪我最近算錯帳。', aff: 1, re: [['xiefu', '正確。'], ['xiefu', '少了一顆珠子，每天平均會算錯兩文。謝夫都幫忙記下了。']] },
      ] },
    { say: [['xiefu', '少掌櫃夜裡出門時，謝夫準備了一份乾糧。'], ['xiefu', '裡面有六個飯糰。每一個都貼了紙條，寫著幾時吃。']],
      opts: [
        { t: '六個？會不會太多？', aff: 1, re: [['xiefu', '是隊伍的份。'], ['xiefu', '少掌櫃一個人吃，只有一個。剩下的要分給大家。']] },
        { t: '寫得這麼清楚，我一定照著吃。', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '最後一個飯糰的紙條上寫著「回家吃飯」。那一個，不能在外面吃。']] },
        { t: '紙條要是掉了怎麼辦？', aff: -3, re: [['xiefu', '謝夫已經做了備份。'], ['xiefu', '寫在飯糰的海苔上。']] },
      ] },
    { say: [['xiefu', '謝夫寫了一份「家規」，請少掌櫃過目。'], ['xiefu', '第一條，開飯時要全員到齊。第二條，夜裡出門的人，回來要說一聲「我回來了」。']],
      opts: [
        { t: '家規聽起來有點嚴耶。', aff: -3, re: [['xiefu', '……分析中。'], ['xiefu', '那謝夫刪掉一條。……刪不掉。每一條，謝夫都想留。']] },
        { t: '第三條是什麼？', aff: 1, re: [['xiefu', '第三條，說「辛苦了」的人，要被回一聲「不會」。'], ['xiefu', '這一條，謝夫想了很久。']] },
        { t: '寫得很好。就貼在灶房門口。', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '謝夫會用最方正的字寫。']] },
      ] },
    { say: [['xiefu', '謝夫計算過。再過三百年，謝夫應該還能做菜。'], ['xiefu', '到時候，謝夫會記得少掌櫃喜歡的味道，還有今天大家說的每一句話。']],
      opts: [
        { t: '說這個，好像有點寂寞。', aff: -3, re: [['xiefu', '寂寞。'], ['xiefu', '……謝夫不確定這是什麼。可是，謝夫寧願記得。']] },
        { t: '那你要好好保養，關節常常上油。', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '謝夫會的。這樣，才記得久一點。']] },
        { t: '三百年後，客棧會變成什麼樣子？', aff: 1, re: [['xiefu', '無法預測。'], ['xiefu', '可是灶房的位置，謝夫會守著。']] },
      ] },
  ],
  lubu: [
    { say: [['lubu', '{P}！吾今早替汝端了洗臉水！'], ['lubu', '這是做義子的本分！以前那兩位義父，吾連一盆水也沒端過。這一次，吾要從頭做好！']],
      opts: [
        { t: '下次先敲門，嚇我一跳。', aff: 1, re: [['lubu', '哈哈哈！是吾太心急了！'], ['lubu', '明日吾輕輕敲三下，絕不把門敲破。']] },
        { t: '水溫剛好，明天也麻煩你了。', aff: 3, re: [['lubu', '哈哈哈！明日吾端兩盆！'], ['lubu', '……一盆就好？好！一盆，可是吾端得比今日還穩！']] },
        { t: '我自己會打水，不用這樣。', aff: -3, re: [['lubu', '……吾以為，做義子就該這樣。'], ['lubu', '那吾明日……吾明日再想想別的。']] },
      ] },
    { say: [['lubu', '{P}，赤兔今日讓吾以外的人摸了！'], ['lubu', '就是汝！汝今早經過馬廄，牠把頭伸過去讓汝摸。牠跟了吾半輩子，從來只讓吾一個人碰。']],
      opts: [
        { t: '牠鼻子濕濕的，嚇我一跳。', aff: 1, re: [['lubu', '那是赤兔在聞汝！'], ['lubu', '牠聞過一次，以後汝走到哪裡牠都認得。']] },
        { t: '我只是剛好經過而已。', aff: -3, re: [['lubu', '剛好經過？赤兔從來不讓人剛好經過！'], ['lubu', '牠肯低頭，比吾肯低頭還難得！']] },
        { t: '因為我們是一家人了啊。', aff: 3, re: [['lubu', '哈哈哈！說得對！'], ['lubu', '赤兔是吾的馬，吾是汝的義子，那牠也是自家人！']] },
      ] },
    { say: [['lubu', '{P}，方天畫戟擱在柴房，生了一點鏽。'], ['lubu', '以前吾一日不擦它，就睡不著。現在出門都帶貫虹戟，它歇了一個月，吾照樣睡得很香。']],
      opts: [
        { t: '因為你不用再打仗了。', aff: 3, re: [['lubu', '哈哈哈！對！吾在客棧打的是盤子仗！'], ['lubu', '戟就讓它歇一歇。……不過改天還是得擦，鏽成那樣，赤兔都要笑吾了。']] },
        { t: '生鏽了就賣給鐵舖吧。', aff: -3, re: [['lubu', '賣？'], ['lubu', '……{P}，那把戟跟吾上過虎牢關。鏽了，也是吾的。']] },
        { t: '我找鐵匠幫你磨一磨。', aff: 1, re: [['lubu', '好！'], ['lubu', '磨亮了，吾拿來劈柴，劈得又快又齊！']] },
      ] },
    { say: [['lubu', '{P}，今日大堂裡的說書先生，講的是白門樓。'], ['lubu', '講到「三姓家奴」那四個字，客人都在笑。有個孩子回頭問吾，三姓家奴是什麼意思。']],
      opts: [
        { t: '要不要叫說書先生換個段子？', aff: 1, re: [['lubu', '不用。'], ['lubu', '書上寫的，吾改不了。吾能改的，只有明日的盤子。']] },
        { t: '他說的也是事實嘛。', aff: -3, re: [['lubu', '事實又怎樣！汝去跟他說，那家奴今日記得每一桌要幾碗湯！'], ['lubu', '……算了，湯要涼了，吾先去端湯。']] },
        { t: '你做得很好，你是雲來的跑堂。', aff: 3, re: [['lubu', '……嗯。吾跟那孩子說，就是換過很多東家的人。他說他爹也是。']] },
      ] },
    { say: [['lubu', '{P}，吾今日又做了并州的肉餅！這一次吾拍得很輕，沒有拍成盾牌！'], ['lubu', '阿蓮說能吃了。汝要不要嚐一塊？']],
      opts: [
        { t: '要，給我一塊大的。', aff: 3, re: [['lubu', '哈哈哈！最大的那塊，吾早就留給汝了！'], ['lubu', '吾還留了一塊給赤兔、一塊給阿蓮。誰也不許偷吃！']] },
        { t: '上次那塊，我牙差點崩了。', aff: -3, re: [['lubu', '上次是上次！是汝的牙口太差！'], ['lubu', '這次軟得很，赤兔都咬得動。汝不吃，吾自己吃！']] },
        { t: '能吃的那種，還是能擋箭的？', aff: 1, re: [['lubu', '能吃的！'], ['lubu', '……不過真的遇上了，大概也能擋個一兩支。']] },
      ] },
    { say: [['lubu', '{P}，汝今日出門，吾在後面跟了一段。'], ['lubu', '不是不放心汝！是那條街上有兩個人，一直盯著汝的錢袋。吾瞪了他們一眼，他們就跑了。']],
      opts: [
        { t: '我又不是小孩，不用跟著。', aff: -3, re: [['lubu', '……吾知道。'], ['lubu', '吾以前該護著的人，一個也沒護住。這一次，吾想護好。']] },
        { t: '謝謝你。下次一起走就好。', aff: 3, re: [['lubu', '好！吾走前面開路，汝走中間，赤兔殿後！'], ['lubu', '……赤兔進不了布莊，到了門口叫牠等一下。']] },
        { t: '原來是你，我還以為被跟蹤了。', aff: 1, re: [['lubu', '是吾。吾躲得不好嗎？吾明明躲在柱子後面。'], ['lubu', '……那根柱子是細了一點。']] },
      ] },
    { say: [['lubu', '{P}，今日有個客官問吾，為什麼要拜一個比吾年輕的人當{義父|義母}。'], ['lubu', '吾說年紀不重要！他又問吾，那什麼才重要。吾一時答不上來。']],
      opts: [
        { t: '我也覺得這樣挺奇怪的。', aff: -3, re: [['lubu', '奇怪就奇怪！吾發過誓的！'], ['lubu', '汝覺得奇怪，吾也不換！']] },
        { t: '下次就說，關你什麼事。', aff: 1, re: [['lubu', '哈哈哈！這句吾會說！'], ['lubu', '可是吾怕嚇著客官。吾還是想一句好聽一點的。']] },
        { t: '那你現在想到答案了嗎？', aff: 3, re: [['lubu', '是誰給吾留飯！是誰在吾打翻桌子以後，還叫吾明日再來！'], ['lubu', '……吾那時怎麼就想不起來！現在追出去跟他說，還來得及嗎？']] },
      ] },
    { say: [['lubu', '{P}，新來的夥計問吾，端盤子有什麼訣竅。'], ['lubu', '吾教他「人在盤在，盤亡人亡」。他嚇得連空盤子都端不穩了。']],
      opts: [
        { t: '你肯教就很好，慢慢來。', aff: 3, re: [['lubu', '哈哈哈！吾教了他一下午！'], ['lubu', '最後吾叫他把盤子當成赤兔，他就端穩了。赤兔不能摔，盤子也不能。']] },
        { t: '你自己也常摔，還教人？', aff: -3, re: [['lubu', '吾現在不常摔了！'], ['lubu', '……這個月只摔了三個。汝不要說出去。']] },
        { t: '這訣竅聽起來像在打仗。', aff: 1, re: [['lubu', '端盤子本來就是打仗！'], ['lubu', '……不過汝說得對。吾改成「人在盤在，盤摔了再拿一個」。']] },
      ] },
    { say: [['lubu', '{P}，吾今日替赤兔梳毛，在牠的鬃毛裡找到兩根白的。'], ['lubu', '牠跟著吾從那邊到這邊……吾以前沒想過，赤兔也會老。']],
      opts: [
        { t: '白毛也很威風啊。', aff: 1, re: [['lubu', '那當然！老將白頭，照樣能上陣！'], ['lubu', '吾也是這樣跟牠說的！牠還瞪了吾一眼。']] },
        { t: '以後赤兔的事，我們一起照顧。', aff: 3, re: [['lubu', '好！早上吾餵，晚上汝餵！'], ['lubu', '……吾這輩子什麼都留不住。赤兔，吾想陪牠到最後。']] },
        { t: '馬老了，總是要換的。', aff: -3, re: [['lubu', '換？'], ['lubu', '……{P}，赤兔不是旗子。吾說過不換了。']] },
      ] },
    { say: [['lubu', '{P}，吾以前睡不著，就上屋頂看北邊。'], ['lubu', '今夜吾上去了，結果一直在數客棧裡還有幾盞燈沒熄。汝那一盞最晚熄。']],
      opts: [
        { t: '我在算帳，快好了。', aff: 1, re: [['lubu', '算帳要算到這麼晚？'], ['lubu', '吾不懂算帳，可是吾會守門。汝慢慢算，吾在屋頂上看著。']] },
        { t: '你管我幾點熄燈。', aff: -3, re: [['lubu', '吾才沒有管！吾只是順便看看！'], ['lubu', '……那盞燈亮著，吾才睡得著。']] },
        { t: '下來吧，我們一起吃宵夜。', aff: 3, re: [['lubu', '哈哈哈！吾就知道汝還沒睡！'], ['lubu', '牛肉吾早就切好了，就等汝叫吾下來！']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['lubu', '{P}，聽說汝今日咳了兩聲！'], ['lubu', '吾熬了一鍋薑湯，放了三斤薑。阿蓮說太多了，吾說義子的孝心，不嫌多！']],
      opts: [
        { t: '三斤？明天灶房沒薑了。', aff: 1, re: [['lubu', '吾已經去買了五斤！'], ['lubu', '放心，灶房的薑，吾包了。']] },
        { t: '我喝。辣是辣，可是很暖。', aff: 3, re: [['lubu', '哈哈哈！辣就對了！'], ['lubu', '喝完捂著被子睡一覺，明日吾再熬一鍋。']] },
        { t: '我是嗆到，不是生病啦。', aff: -3, re: [['lubu', '那汝再嗆兩聲給吾聽聽！'], ['lubu', '……真的沒病？那這鍋薑湯怎麼辦，三斤薑啊！']] },
      ] },
    { say: [['lubu', '{P}，赤兔的鞍，吾今日在後面加了一個座位。'], ['lubu', '汝坐在吾後面就好！汝要去市集，赤兔一眨眼就到，比走路快十倍！']],
      opts: [
        { t: '我怕高，還是走路吧。', aff: -3, re: [['lubu', '那吾牽著赤兔，汝走在旁邊！'], ['lubu', '一樣威風！……就是會慢十倍。']] },
        { t: '赤兔肯讓我坐嗎？', aff: 1, re: [['lubu', '牠肯！'], ['lubu', '吾昨夜跟牠說了半個時辰。牠打了個響鼻，就是答應了。']] },
        { t: '好，下次去市集就坐赤兔。', aff: 3, re: [['lubu', '哈哈哈！一言為定！'], ['lubu', '吾跑慢一點。……不，吾跑快一點，讓汝看看什麼叫赤兔！']] },
      ] },
    { say: [['lubu', '{P}，吾掉了一根雉雞翎，送給汝！'], ['lubu', '插在帳本裡當書籤。汝算帳的時候，就像吾站在旁邊看著。']],
      opts: [
        { t: '好，我每天算帳都會看到它。', aff: 3, re: [['lubu', '哈哈哈！好！'], ['lubu', '汝算錯的時候，它會抖一下。……吾說笑的。']] },
        { t: '我還以為是雞毛撢子的毛。', aff: -3, re: [['lubu', '雞毛撢子？'], ['lubu', '……汝再看清楚一點！這是雉雞翎！吾的！']] },
        { t: '這麼長，帳本夾不下吧。', aff: 1, re: [['lubu', '夾不下就露在外面！'], ['lubu', '露在外面才威風。客官一看就知道，這是吾家的帳本。']] },
      ] },
    { say: [['lubu', '{P}，今夜吾想跟汝說一段從前的事。'], ['lubu', '不是吹牛的那種。是吾第一次上戰場，嚇得腿軟的事。']],
      opts: [
        { t: '那你現在講，不怕丟臉嗎？', aff: -3, re: [['lubu', '當然丟臉！所以吾只跟汝講！'], ['lubu', '汝要是說出去，吾就……吾就叫赤兔去睡汝的房間！']] },
        { t: '好，我泡壺茶，慢慢聽。', aff: 3, re: [['lubu', '……汝不會笑吧？'], ['lubu', '那年吾才十五，手裡的戟比吾還重。吾一整夜沒睡，只想著回家吃一碗麵。']] },
        { t: '天下無雙也會腿軟？', aff: 1, re: [['lubu', '會！'], ['lubu', '腿軟歸腿軟，吾還是第一個衝出去的。……這段汝可以說出去。']] },
      ] },
    { say: [['lubu', '{P}，吾去跟木匠學做桌子了！'], ['lubu', '吾撞壞了那麼多張，總要還幾張回來。今日做了一張，四條腿一樣長！']],
      opts: [
        { t: '四條腿一樣長，很難得。', aff: 1, re: [['lubu', '對！'], ['lubu', '前三張都是三長一短。這是第四張。']] },
        { t: '這張是新的？跟舊的一樣啊。', aff: -3, re: [['lubu', '一樣？'], ['lubu', '……那就表示吾做得跟木匠一樣好！哈哈哈！']] },
        { t: '做得好，放在大堂最中間。', aff: 3, re: [['lubu', '哈哈哈！吾自己做的桌子，吾絕對不撞！'], ['lubu', '客官坐那一桌的時候，汝記得告訴他們是誰做的！']] },
      ] },
  ],
  yaoguang: [
    { say: [['yaoguang', '{P}，那顆藍色的星石，你放在哪裡？'], ['yaoguang', '我不是要拿回來喔。我只是想問，它看不看得到天空。']],
      opts: [
        { t: '放在窗邊，晚上照得到星光。', aff: 3, re: [['yaoguang', '真的？'], ['yaoguang', '那它晚上也在看星星，跟我一樣。']] },
        { t: '要不要還給妳算了？', aff: -3, re: [['yaoguang', '我不收！'], ['yaoguang', '我說過了，你還給我，我也會再把它弄丟在這裡。']] },
        { t: '收在櫃檯的抽屜裡。', aff: 1, re: [['yaoguang', '那它一定很悶。'], ['yaoguang', '你每天打開抽屜，讓它看一下外面好不好？……雖然石頭應該不會悶。']] },
      ],
      love: { say: [['yaoguang', '{P}，那顆藍色的星石，你還留著嗎？'], ['yaoguang', '以前我說，只要它在這裡，我就有理由不回去。現在就算沒有它，我也不回去了。']],
        opts: [
          { t: '它還是放在窗邊，陪著妳。', aff: 1, re: [['yaoguang', '好。'], ['yaoguang', '那它跟我一起，每天晚上看著你。']] },
          { t: '那它就當我們兩個的寶貝。', aff: 3, re: [['yaoguang', '兩個人的寶貝！'], ['yaoguang', '嗯，我喜歡這個說法。比「星石」好聽多了。']] },
          { t: '那它可以拿去換錢了吧？', aff: -3, re: [['yaoguang', '……'], ['yaoguang', '{P}，你在逗我吧？……你是在逗我吧？']] },
        ] } },
    { say: [['yaoguang', '我今天跑堂，一次記了九桌的菜，一道都沒有錯！'], ['yaoguang', '我把每一桌排成一個星座來記。三號桌的魚，是勺柄最後那一顆。']],
      opts: [
        { t: '那十號桌呢？', aff: 1, re: [['yaoguang', '十號桌是一顆新的星星。'], ['yaoguang', '我替它取名叫「炒豆芽」。']] },
        { t: '記菜用星座，也太麻煩了。', aff: -3, re: [['yaoguang', '一點都不麻煩呀。'], ['yaoguang', '……可是你這樣說，我就不想跟你說了。']] },
        { t: '那妳是全店記性最好的人了。', aff: 3, re: [['yaoguang', '真的嗎？'], ['yaoguang', '那我明天記十桌。……十一桌也可以！']] },
      ],
      love: { say: [['yaoguang', '{P}，我今天把每一桌的菜排成星座來記，九桌都沒有錯！'], ['yaoguang', '只有你那一碗麵，我不用排。你怎麼吃麵，我不用記也知道。']],
        opts: [
          { t: '那妳說說，我怎麼吃麵？', aff: 1, re: [['yaoguang', '先喝一口湯，再把蔥撥到碗邊。'], ['yaoguang', '……對不對？']] },
          { t: '我好像不太挑吧。', aff: -3, re: [['yaoguang', '你都先把麵吃完，湯留到後面喝，蛋要留到最後一口。'], ['yaoguang', '你自己都不知道吧？我知道喔。']] },
          { t: '那妳呢？我也記得妳愛吃的。', aff: 3, re: [['yaoguang', '真的？那你說。'], ['player', '糖葫蘆，一天三串。……四串也可以。'], ['yaoguang', '……你連這個都記得！']] },
        ] } },
    { say: [['yaoguang', '今晚北斗很清楚。勺口那兩顆，是天樞姊姊和天璇姊姊。'], ['yaoguang', '勺柄最後面空空的，那裡本來是我。……看起來好像少了一顆牙。'], ['yaoguang', '我剛剛跟她們揮手了。不知道她們看不看得到。']],
      opts: [
        { t: '她們會不會來把妳抓回去？', aff: -3, re: [['yaoguang', '不要說這種話！我剛剛手都舉起來了！'], ['yaoguang', '……現在放下來，她們會不會覺得我很沒禮貌？']] },
        { t: '我也揮一下，跟她們說妳很好。', aff: 3, re: [['yaoguang', '你揮手的樣子好認真！'], ['yaoguang', '天璇姊姊最愛算東算西，她一定記下來了。']] },
        { t: '妳會想她們嗎？', aff: 1, re: [['yaoguang', '會一點點。'], ['yaoguang', '可是想的時候，抬頭就看得到。人間的人想家，要走好遠的路。']] },
      ],
      love: { say: [['yaoguang', '{P}，天璇姊姊那天走的時候，說每年要我做一桌甜品給她們。'], ['yaoguang', '我已經在想菜單了。可是星星要怎麼吃東西？擺在屋頂上嗎？']],
        opts: [
          { t: '我陪妳一起做，讓她們知道妳過得好。', aff: 3, re: [['yaoguang', '好！'], ['yaoguang', '那這一次，換你在旁邊幫我拉糖絲。']] },
          { t: '她們又吃不到，做了也是浪費。', aff: -3, re: [['yaoguang', '才不會浪費！天璇姊姊說過，人間的菜有點鹹，又有點甜。'], ['yaoguang', '她吃得到的。……你不幫忙端的話，那天就只能吃剩的喔。']] },
          { t: '擺在後院就好，她們看得到。', aff: 1, re: [['yaoguang', '後院呀。'], ['yaoguang', '那我擺七副碗筷。……不對，六副。我要坐在你旁邊吃。']] },
        ] } },
    { say: [['yaoguang', '{P}，我昨天夢到整間客棧飄到天上去了。'], ['yaoguang', '大家在雲上照樣開店，只是客人都是星星。星星不付錢，只付光。']],
      opts: [
        { t: '那妳在夢裡做什麼？', aff: 3, re: [['yaoguang', '我在跟姊姊們介紹你們。'], ['yaoguang', '我說，這是我在人間的家。她們都好羨慕。']] },
        { t: '那我們不就要虧本了？', aff: 1, re: [['yaoguang', '對呀！你在夢裡也這樣說！'], ['yaoguang', '你一直在算，一斤光可以換幾斤白菜。']] },
        { t: '做夢而已，有什麼好說的。', aff: -3, re: [['yaoguang', '……'], ['yaoguang', '我只是想說給你聽而已。']] },
      ],
      love: { say: [['yaoguang', '{P}，我昨天夢到你了。'], ['yaoguang', '夢裡你在屋頂上等我，等了好久好久。醒來的時候，我好想馬上跑去找你。']],
        opts: [
          { t: '我等了多久？', aff: 1, re: [['yaoguang', '等到月亮都下山了。'], ['yaoguang', '你還一直打哈欠。……跟真的你一模一樣。']] },
          { t: '夢裡的我，跟真的又不一樣。', aff: -3, re: [['yaoguang', '對呀。夢裡的你會等我，還會買糖葫蘆。'], ['yaoguang', '真的你，今天還沒有買。']] },
          { t: '下次夢到，醒來就來跟我說。', aff: 3, re: [['yaoguang', '半夜也可以嗎？'], ['yaoguang', '那我要很努力，每天都夢到你。']] },
        ] } },
    { say: [['yaoguang', '{P}，我今天收衣服，看到你那件外衣的袖子破了一個口。'], ['yaoguang', '我給你的星光，有沒有好好看著你？']],
      opts: [
        { t: '袖子而已，明天換一件。', aff: 1, re: [['yaoguang', '不行，要補起來。'], ['yaoguang', '補過的地方，星光下次才知道要守哪裡。']] },
        { t: '被樹枝勾到的，跟星光沒關係。', aff: -3, re: [['yaoguang', '那就是它沒有看好！'], ['yaoguang', '我明天要好好說它一頓。']] },
        { t: '有。只破了袖子，人沒事。', aff: 3, re: [['yaoguang', '那就好！'], ['yaoguang', '袖子我來補。……我是說，我會去學怎麼補。']] },
      ],
      love: { say: [['yaoguang', '{P}，我今天收衣服，看到你的袖子破了一個口。'], ['yaoguang', '你出門的時候，我心口那七盞燈，好像都會暗一點。']],
        opts: [
          { t: '妳想太多了啦。', aff: -3, re: [['yaoguang', '我就是會想呀。'], ['yaoguang', '那件衣服先放我這裡。我一邊補，一邊想。']] },
          { t: '那下次出門，我們一起去。', aff: 3, re: [['yaoguang', '好！跟點燈那時候一樣，我走你旁邊。'], ['yaoguang', '樹枝要是又想勾你，我就先跟它說一聲。']] },
          { t: '被樹枝勾到的，沒事。', aff: 1, re: [['yaoguang', '沒事就好。'], ['yaoguang', '可是我還是要補。補的時候，你要坐在旁邊。']] },
        ] } },
    { say: [['yaoguang', '今晚下雨，看不到星星。'], ['yaoguang', '我在屋簷下坐了好久。原來看不到天的時候，會這麼不安心。']],
      opts: [
        { t: '下雨就早點睡啊。', aff: -3, re: [['yaoguang', '可是睡著了，雨停的時候我會不知道。'], ['yaoguang', '我再坐一下下就好。']] },
        { t: '星星還在，只是被雲擋住了。', aff: 1, re: [['yaoguang', '我知道它們還在。'], ['yaoguang', '可是知道，跟看得到，不一樣。']] },
        { t: '那今晚換我陪妳聽雨。', aff: 3, re: [['yaoguang', '聽雨？'], ['yaoguang', '……嗯，雨也會說話耶。滴滴答答的，跟算盤一樣。']] },
      ],
      love: { say: [['yaoguang', '今晚又下雨了，看不到星星。'], ['yaoguang', '以前看不到天，我會很慌。今天我發現，只要看得到你，就不慌了。']],
        opts: [
          { t: '那今晚我們在屋簷下聽雨。', aff: 3, re: [['yaoguang', '好！'], ['yaoguang', '你坐近一點，雨會濺到你。……這是藉口。']] },
          { t: '我又不會發光。', aff: -3, re: [['yaoguang', '會呀。'], ['yaoguang', '……你不懂就算了。']] },
          { t: '那我坐在這裡，給妳看。', aff: 1, re: [['yaoguang', '好。'], ['yaoguang', '……你不要一直看我，我會不好意思。']] },
        ] } },
    { say: [['yaoguang', '{P}，阿蓮說，拉鉤的時候要說「一百年不許變」。'], ['yaoguang', '可是人間的人，好像很少活到一百年。這樣的約定，會不會太長了？']],
      opts: [
        { t: '長一點才好，不怕不夠用。', aff: 3, re: [['yaoguang', '嗯！那我要跟你拉一個一百年的鉤。'], ['yaoguang', '來，小指。……這樣拉著，要到什麼時候才可以放？']] },
        { t: '那只是說說，不用當真。', aff: -3, re: [['yaoguang', '說說？'], ['yaoguang', '……原來人間的約定，可以只是說說。']] },
        { t: '那是說，一輩子都不變。', aff: 1, re: [['yaoguang', '那我以後拉鉤，都要想清楚再拉。'], ['yaoguang', '剛才阿蓮跟我拉了三個。……我去跟她說，那三個我都是認真的。']] },
      ],
      love: { say: [['yaoguang', '{P}，我們來拉鉤。'], ['yaoguang', '以後每年，我們都要一起看一次流星雨。一百年不許變。']],
        opts: [
          { t: '流星雨不是每年都有吧？', aff: 1, re: [['yaoguang', '……沒有嗎？'], ['yaoguang', '那就看普通的星星。普通的也很好看。']] },
          { t: '好。下次換我先找到流星。', aff: 3, re: [['yaoguang', '不可能！我以前是星星耶！'], ['yaoguang', '……不過，我會假裝讓你先找到。']] },
          { t: '一百年太久了，說不準。', aff: -3, re: [['yaoguang', '就是說不準，才要拉鉤呀。'], ['yaoguang', '你的小指呢？快點，我手舉得好痠。']] },
        ] } },
    { say: [['yaoguang', '我想做一道新的甜品。上次是「星落銀河」，這次我想做人間的東西。'], ['yaoguang', '可是人間好看的東西太多了，我挑不出來。']],
      opts: [
        { t: '甜品能吃就好，不用好看。', aff: -3, re: [['yaoguang', '要好看！'], ['yaoguang', '你沒看到那天，客人吃完跑到門口看天，有一個連碗都忘了放下來。']] },
        { t: '做糖葫蘆吧，妳最愛的。', aff: 1, re: [['yaoguang', '糖葫蘆本來就是甜的呀。'], ['yaoguang', '把糖葫蘆做成甜品……那還是糖葫蘆。{P}，你在繞我。']] },
        { t: '做鎮口的三孔橋怎麼樣？', aff: 3, re: [['yaoguang', '三孔橋！'], ['yaoguang', '用糖絲拉出三個圓圓的洞……我現在就想去灶房試試！']] },
      ],
      love: { say: [['yaoguang', '我想做一道新的甜品，做人間的東西。'], ['yaoguang', '我想做客棧的屋頂。就是我們看流星雨的那個屋頂。']],
        opts: [
          { t: '上面要有兩個人坐著。', aff: 3, re: [['yaoguang', '……對！'], ['yaoguang', '一個是你，一個是我。我要把你做矮一點，這樣我就比較高。']] },
          { t: '屋頂要怎麼做成甜品？', aff: 1, re: [['yaoguang', '瓦片用糖片，一片一片排。'], ['yaoguang', '屋脊用山楂排一排。……阿蓮會不會說太紅了？']] },
          { t: '屋頂有什麼好做的。', aff: -3, re: [['yaoguang', '……'], ['yaoguang', '那是我在人間最喜歡的地方。你忘了嗎？']] },
        ] } },
    { say: [['yaoguang', '{P}，我今天跟每個人都說了「晚安」。'], ['yaoguang', '還有灶、水缸、門口的燈籠。說完我才想到，它們好像不會回答。']],
      opts: [
        { t: '還差一個人，妳還沒跟我說。', aff: 3, re: [['yaoguang', '啊！'], ['yaoguang', '我是故意留到最後的。……{P}，晚安。']] },
        { t: '它們只是不好意思回答。', aff: 1, re: [['yaoguang', '真的嗎？'], ['yaoguang', '那我明天再說一次。說到它們好意思為止。']] },
        { t: '對水缸說晚安，會被人笑吧。', aff: -3, re: [['yaoguang', '已經被夥計笑過了。'], ['yaoguang', '可是它們每天都很辛苦。總要有人跟它們說一聲。']] },
      ],
      love: { say: [['yaoguang', '{P}，我今天跟每個人都說了晚安，連灶和燈籠都說了。'], ['yaoguang', '可是跟你說的晚安，我想要不一樣。人間的人，是怎麼說的？']],
        opts: [
          { t: '晚安就是晚安，哪有不一樣。', aff: -3, re: [['yaoguang', '那我自己想。'], ['yaoguang', '想到了，也不告訴你。']] },
          { t: '說的時候，聲音小一點。', aff: 1, re: [['yaoguang', '小一點……'], ['yaoguang', '……{P}，晚安。……這樣嗎？我的臉好燙。']] },
          { t: '就說「明天見」。', aff: 3, re: [['yaoguang', '嗯！這個好。說了晚安，還知道明天會見面。'], ['yaoguang', '那我可以先說好幾天份的嗎？明天見、後天見、大後天見。']] },
        ] } },
    { say: [['yaoguang', '{P}，你每天都問我，今天過得好不好。'], ['yaoguang', '今天換我問你。你今天過得好不好？晚飯有沒有吃飽？']],
      opts: [
        { t: '晚飯吃了兩碗。', aff: 1, re: [['yaoguang', '那就是很好！'], ['yaoguang', '……接下來要問什麼？我才剛學，只會問這兩句。']] },
        { t: '今天很累，被妳一問就好了。', aff: 3, re: [['yaoguang', '這麼有用？'], ['yaoguang', '那我以後每天都問。問到你都不累為止。']] },
        { t: '還好吧，就那樣。', aff: -3, re: [['yaoguang', '就那樣……'], ['yaoguang', '「就那樣」是好，還是不好？……人間的回答好難。']] },
      ],
      love: { say: [['yaoguang', '{P}，今天換我問你。你今天過得好不好？'], ['yaoguang', '不准只說「還好」。我想知道，今天哪一件事讓你笑了。']],
        opts: [
          { t: '現在。妳問我的時候。', aff: 3, re: [['yaoguang', '……'], ['yaoguang', '{P}，你這樣回答，我就不知道要怎麼接了。']] },
          { t: '沒什麼好笑的事。', aff: -3, re: [['yaoguang', '一件都沒有嗎？'], ['yaoguang', '……那明天，我想辦法讓你笑。']] },
          { t: '早上有個客人把醋當酒喝。', aff: 1, re: [['yaoguang', '哈哈！'], ['yaoguang', '那他後來怎麼了？……不對，我要問的是你。你有沒有笑？']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['yaoguang', '{P}，我來幫你看星象。'], ['yaoguang', '嗯……星星說，你明天會被一顆糖葫蘆砸到。']],
      opts: [
        { t: '這是星象，還是妳想吃糖葫蘆？', aff: 1, re: [['yaoguang', '……是星象。'], ['yaoguang', '不過星象沒說是誰買的。你可以買兩串。']] },
        { t: '那明天，我們一起去被砸。', aff: 3, re: [['yaoguang', '好！'], ['yaoguang', '星星說了，被砸到的人要分一半。這也是星象。']] },
        { t: '星象也能拿來開玩笑嗎？', aff: -3, re: [['yaoguang', '……我沒有開玩笑。'], ['yaoguang', '……好啦，有一點點。']] },
      ],
      love: { say: [['yaoguang', '{P}，我來幫你看星象。'], ['yaoguang', '星星說，你接下來的每一天，旁邊都會有一個人。……要我說是誰嗎？']],
        opts: [
          { t: '星象準不準啊？', aff: -3, re: [['yaoguang', '很準。'], ['yaoguang', '……因為那個人，會努力讓它準。']] },
          { t: '不用說，我知道是誰。', aff: 3, re: [['yaoguang', '……你知道？'], ['yaoguang', '那星星沒有騙人。']] },
          { t: '是誰？阿蓮嗎？', aff: 1, re: [['yaoguang', '不是阿蓮！'], ['yaoguang', '……你是故意的。我知道你是故意的。']] },
        ] } },
    { cond: () => [10, 11, 12, 1, 2].includes(State.month()), say: [['yaoguang', '{P}，你的手好冰。'], ['yaoguang', '人間的手，到了晚上會變冰嗎？我幫你暖。']],
      opts: [
        { t: '妳這樣握著，我會不好意思。', aff: -3, re: [['yaoguang', '不好意思？'], ['yaoguang', '……人間的人，被握著手會不好意思嗎？那我只握一下。']] },
        { t: '搓一搓就好了，不用麻煩。', aff: 1, re: [['yaoguang', '不麻煩。'], ['yaoguang', '我學會了。冷的時候，要有人幫忙搓。']] },
        { t: '妳的手好暖，是星光嗎？', aff: 3, re: [['yaoguang', '不是星光。'], ['yaoguang', '是我剛剛抱了一碗熱湯。星光暖不了手，湯可以。']] },
      ],
      love: { say: [['yaoguang', '{P}，你的手好冰。'], ['yaoguang', '借我。……我剛剛學到，兩個人的手握在一起，就會一起變暖。']],
        opts: [
          { t: '那就一直握著。', aff: 3, re: [['yaoguang', '那我今晚不放了。'], ['yaoguang', '……你要記帳的話，用另一隻手。']] },
          { t: '是誰教妳的？', aff: 1, re: [['yaoguang', '話本子上寫的。'], ['yaoguang', '……不過話本子沒有寫，臉也會一起變燙。']] },
          { t: '妳的手也沒有多暖嘛。', aff: -3, re: [['yaoguang', '那你等一下，我去抱一碗熱湯再回來。'], ['yaoguang', '你不可以趁我去抱湯的時候跑掉喔。']] },
        ] } },
    { say: [['yaoguang', '{P}，我煮了一碗甜湯，等你對完帳。'], ['yaoguang', '我等了好久，它已經從燙的變成溫的了。']],
      opts: [
        { t: '我不太餓，妳喝吧。', aff: -3, re: [['yaoguang', '那我們一人一半。'], ['yaoguang', '這樣你就不能說不餓了。']] },
        { t: '溫的剛好入口。', aff: 3, re: [['yaoguang', '對！'], ['yaoguang', '我故意等它變溫才端過來的。……其實是你算太久了。']] },
        { t: '裡面放了什麼？', aff: 1, re: [['yaoguang', '紅豆、蓮子，還有一顆糖葫蘆。'], ['yaoguang', '糖葫蘆是我的心意。你不要挑出來。']] },
      ],
      love: { say: [['yaoguang', '{P}，我煮了甜湯，等你對完帳。'], ['yaoguang', '你一直算，我就在旁邊看。你翻頁的時候都會舔一下手指，舔到墨了你也不知道。']],
        opts: [
          { t: '沾到墨了？在哪裡？', aff: 1, re: [['yaoguang', '嘴角這邊。……不要擦，擦了會變成一條。'], ['yaoguang', '我幫你弄。你先把湯喝了。']] },
          { t: '帳要算完才能睡，沒辦法嘛。', aff: -3, re: [['yaoguang', '我知道。'], ['yaoguang', '……所以我才煮甜湯。']] },
          { t: '下次我早點收，陪妳一起喝。', aff: 3, re: [['yaoguang', '說好囉。'], ['yaoguang', '帳本不會跑掉，湯會涼掉。']] },
        ] } },
    { say: [['yaoguang', '{P}，我在看說書人的話本子。'], ['yaoguang', '裡面的人，常常在月亮底下說話，說完就哭。人間的人，都這樣嗎？']],
      opts: [
        { t: '我們現在也在月亮底下，沒人在哭。', aff: 3, re: [['yaoguang', '對耶。'], ['yaoguang', '那我們不是話本子。我們比較好。']] },
        { t: '少看一點，妳會被教壞。', aff: -3, re: [['yaoguang', '教壞？'], ['yaoguang', '……那我把最後一頁看完就好。']] },
        { t: '話本子寫的，跟真的不一樣。', aff: 1, re: [['yaoguang', '不一樣嗎？'], ['yaoguang', '那真的人在月亮底下，會做什麼？']] },
      ],
      love: { say: [['yaoguang', '{P}，話本子裡的人，在月亮底下說喜歡，說完就要分開。'], ['yaoguang', '我不喜歡這個結局。我們不要學他們，好不好？']],
        opts: [
          { t: '話本子要分開，才賣得出去。', aff: 1, re: [['yaoguang', '賣得出去……'], ['yaoguang', '那我們的故事，就不要賣。']] },
          { t: '好。我們說完喜歡，就去吃宵夜。', aff: 3, re: [['yaoguang', '對！宵夜！'], ['yaoguang', '這個結局好多了。我要寫信告訴說書人。']] },
          { t: '妳太入戲了啦。', aff: -3, re: [['yaoguang', '我才沒有入戲！我只是把那一頁翻回去看了三次。'], ['yaoguang', '……可是我真的有點怕。一下下就好了。']] },
        ] } },
    { say: [['yaoguang', '{P}，我現在一天只吃兩串糖葫蘆了。'], ['yaoguang', '你說過吃太多會牙疼。我不想牙疼，因為牙疼就不能吃糖葫蘆了。']],
      opts: [
        { t: '那剩下的錢，要存起來嗎？', aff: 1, re: [['yaoguang', '存起來，可以買更多糖葫蘆。'], ['yaoguang', '……我好像還是沒有懂「存錢」。']] },
        { t: '兩串還是有點多吧。', aff: -3, re: [['yaoguang', '不可以再少了！'], ['yaoguang', '你要是說一串，我會哭的。']] },
        { t: '妳好厲害，忍得住。', aff: 3, re: [['yaoguang', '忍得很辛苦。'], ['yaoguang', '今天賣糖葫蘆的大叔經過，我一直看他，看到他走遠。']] },
      ],
      love: { say: [['yaoguang', '{P}，我現在一天只吃兩串糖葫蘆了。'], ['yaoguang', '第三串，我留給你。……第四串，我們一起吃。']],
        opts: [
          { t: '那第四串，一人咬一顆。', aff: 3, re: [['yaoguang', '好！'], ['yaoguang', '最上面那顆最大，給你。……不對，給我。……給你。']] },
          { t: '我不太愛吃甜的耶。', aff: -3, re: [['yaoguang', '那第三串，我替你吃。'], ['yaoguang', '你看著我吃就好。要看到最後一顆喔。']] },
          { t: '所以其實還是吃了四串？', aff: 1, re: [['yaoguang', '……'], ['yaoguang', '兩串是我的，兩串是我們的。不一樣。']] },
        ] } },
  ],
  baizhi: [
    { say: [['baizhi', '《灶邊方》寫到第四十四個方子，我卡住了。'], ['baizhi', '我寫「文火慢煎」，可是識字不多的人，看不懂什麼叫文火。']],
      opts: [
        { t: '畫個小火的圖在旁邊？', aff: 1, re: [['baizhi', '我試過了。'], ['baizhi', '畫出來像一顆蘿蔔。結果真的有人跑去煮蘿蔔。']] },
        { t: '寫成「火小到鍋邊冒小泡」呢？', aff: 3, re: [['baizhi', '這個好，誰家的灶房都看得懂。'], ['baizhi', '我寫進去，下面註明是你說的。哪天有人把鍋燒乾了，叫他來找你。']] },
        { t: '看不懂的人，請大夫就好了。', aff: -3, re: [['baizhi', '請得起大夫的人，不會看這本書。'], ['baizhi', '這本書就是寫給請不起大夫的人。……你忘了嗎？']] },
      ],
      love: { say: [['baizhi', '{P}，《灶邊方》第四十四個方子，我想寫給你。'], ['baizhi', '治熬夜對帳的。方子裡只有一味藥，叫「早點睡」。']],
        opts: [
          { t: '寫這種方子，會被人笑吧。', aff: -3, re: [['baizhi', '誰笑，我就給誰開三天的黃連。'], ['baizhi', '你先不要管別人。這個方子，你今晚就開始吃。']] },
          { t: '這個方子要怎麼煎？', aff: 1, re: [['baizhi', '不用煎。打烊以後吹燈，躺下，閉眼。'], ['baizhi', '一天一帖，不准停藥。']] },
          { t: '那妳也要跟我一起吃這帖藥。', aff: 3, re: [['baizhi', '……大夫不用吃。'], ['baizhi', '……好啦，我也吃。你先吹燈。']] },
        ] } },
    { say: [['baizhi', '你發現了嗎？我已經很久沒有半夜碾藥了。'], ['baizhi', '以前睡不著才碾。現在躺下去，沒多久就睡著了。']],
      opts: [
        { t: '早該這樣，碾藥吵死人了。', aff: -3, re: [['baizhi', '你怎麼現在才說？'], ['baizhi', '我那時候還特地把碾子搬到後院最裡面，墊了兩件舊衣服。……那你明天幫我洗那兩件衣服。']] },
        { t: '那碾子不就閒著了？', aff: 3, re: [['baizhi', '白天還是要用。'], ['baizhi', '你要是閒，明天幫我碾陳皮。']] },
        { t: '那碾子不就閒著了？', aff: 1, re: [['baizhi', '白天還是要用。'], ['baizhi', '只是它現在只碾藥，不碾心事了。']] },
      ],
      love: { say: [['baizhi', '{P}，那個藥碾子，我很久沒有半夜拿出來了。'], ['baizhi', '昨天倒是差一點。你房裡的燈一直亮著，我手邊又沒有別的事好做。']],
        opts: [
          { t: '燈是亮著，我早就睡著了。', aff: 1, re: [['baizhi', '我後來知道了。隔著牆都聽得到你打呼。'], ['baizhi', '……害我在門口站了一刻鐘，想著要怎麼罵你。']] },
          { t: '下次燈還亮著，妳就過來敲門。', aff: 3, re: [['baizhi', '敲門做什麼，陪你一起熬夜？'], ['baizhi', '你的脈熬夜一次，要亂三天。……坐一下就好，不准太久。']] },
          { t: '我忙我的，妳先睡就好啊。', aff: -3, re: [['baizhi', '這句話，每一個把自己熬壞的人都說過。'], ['baizhi', '今晚再過三更，我就把藥碾子搬到你門口碾。']] },
        ] } },
    { say: [['baizhi', '鎮東那個發過急驚風的孩子，吵了半個月，說要跟我學扎針。'], ['baizhi', '他今天沒有來。他娘說，他改想當捕快了。……也好。']],
      opts: [
        { t: '妳還替他準備了東西，對不對？', aff: 3, re: [['baizhi', '……你看到了？'], ['baizhi', '只是幾張寫了藥名的紙，字寫得大一點。先放著吧，他上個月還說要當廚子。']] },
        { t: '那他上次送來的那籃雞蛋呢？', aff: 1, re: [['baizhi', '他娘不肯拿回去。'], ['baizhi', '蒸了。你那碗裡面有兩顆，吃完再去忙。']] },
        { t: '小孩子嘛，說說而已。', aff: -3, re: [['baizhi', '我三歲就開始認藥，那時候也沒有人當真。'], ['baizhi', '……不過他一看到針就哭。當捕快，至少不用看到針。']] },
      ],
      love: { say: [['baizhi', '{P}，鎮東那個孩子今天又來了，抱著一籃雞蛋，說要拜我為師。'], ['baizhi', '他還問我，常常幫我熬參棗湯的那個掌櫃，是不是我家的人。……我叫他回家寫字。']],
        opts: [
          { t: '雞蛋還收嗎？我拿去蒸蛋。', aff: 1, re: [['baizhi', '收了。不收的話，他娘會再送來。'], ['baizhi', '明天的早飯，每個人多一顆。']] },
          { t: '小孩子亂問，別理他。', aff: -3, re: [['baizhi', '我本來就沒有理他。'], ['baizhi', '可是他一直問，整條街都聽到了。等一下王大嬸來買菜，你自己去跟她解釋。']] },
          { t: '那妳怎麼回答他？', aff: 3, re: [['baizhi', '……我回答了。'], ['baizhi', '我說「是」。說完，才叫他回家寫字的。']] },
        ] } },
    { say: [['baizhi', '師父用一味藥給我取名叫白芷。我一直不知道，他為什麼挑這一味。'], ['baizhi', '你覺得呢？']],
      alt: [{ when: () => After171.done('baizhi'),   // v198：後話裡她自己寫下了答案
        say: [['baizhi', '師父那根乾白芷，我今天拿出來曬了一下。'], ['baizhi', '放了這麼多年，一點都沒有蛀。']],
        opts: [
          { t: '還聞得到味道嗎？', aff: 1, re: [['baizhi', '別人聞不到了。'], ['baizhi', '……我聞得到。']] },
          { t: '都乾成那樣了，還能入藥嗎？', aff: -3, re: [['baizhi', '不能。'], ['baizhi', '它本來就不是拿來入藥的。']] },
          { t: '曬好了，我幫妳放回抽屜。', aff: 3, re: [['baizhi', '嗯。輕一點拿。'], ['baizhi', '……放在字條旁邊就好。']] },
        ],
        love: { say: [['baizhi', '{P}，今天有個病人問我，為什麼叫白芷。'], ['baizhi', '以前我都說不知道。今天我說，因為這味藥到處都有，誰都用得起。']],
          opts: [
            { t: '聽起來好像不太值錢。', aff: -3, re: [['baizhi', '……本來就不值錢。'], ['baizhi', '值錢的藥，窮人用不起。你明天那碗湯，我加黃連。']] },
            { t: '妳師父聽到，一定很得意。', aff: 3, re: [['baizhi', '……他才不會承認。他會假裝咳嗽。'], ['baizhi', '我今天說完，也咳了一聲。']] },
            { t: '病人怎麼說？', aff: 1, re: [['baizhi', '他說，這個名字很好。'], ['baizhi', '……我現在也覺得很好。']] },
          ] } }],
      opts: [
        { t: '妳沒問過他嗎？', aff: 1, re: [['baizhi', '問過。他說等我出師，就告訴我。'], ['baizhi', '結果我還沒出師，他就走了。這個老頭子，連這個也欠著我。']] },
        { t: '大概剛好手邊有這味藥吧。', aff: -3, re: [['baizhi', '他確實是會做這種事的人。'], ['baizhi', '……還好那天他手邊不是黃連。']] },
        { t: '白芷治頭疼。妳一來，大家就不疼了。', aff: 3, re: [['baizhi', '……你這是在哄我。'], ['baizhi', '不過，這個說法我收下了。']] },
      ],
      love: { say: [['baizhi', '{P}，我一直猜不透，師父為什麼用「白芷」給我取名。'], ['baizhi', '最近我好像懂了一點。白芷要放在有太陽的地方曬，才會香。']],
        opts: [
          { t: '曬太久，會不會曬焦？', aff: -3, re: [['baizhi', '你一定要這樣接話嗎？'], ['baizhi', '曬焦了，就拿去燒。燒了也香，還可以把你這種蚊子薰跑。']] },
          { t: '那我就是妳的太陽囉？', aff: 3, re: [['baizhi', '……油嘴滑舌。'], ['baizhi', '……不過，我沒說不是。']] },
          { t: '所以妳現在很香嗎？', aff: 1, re: [['baizhi', '你聞什麼聞。'], ['baizhi', '……是藥香。全身都是，洗不掉的。']] },
        ] } },
    { say: [['baizhi', '你今天搬酒罈的時候，右肩一直往下沉。'], ['baizhi', '過來坐下。我按一按，你忍著點。']],
      opts: [
        { t: '不用啦，睡一覺就好了。', aff: -3, re: [['baizhi', '睡一覺就好，要大夫做什麼？'], ['baizhi', '坐下。我不是在問你。']] },
        { t: '會很痛嗎？', aff: 1, re: [['baizhi', '會。'], ['baizhi', '痛就表示按對了。你叫出來也沒關係，灶房那邊聽不到。']] },
        { t: '好。按完我請妳喝參棗湯。', aff: 3, re: [['baizhi', '這還差不多。'], ['baizhi', '……這裡硬得跟木頭一樣。你到底搬了幾罈？']] },
      ],
      love: { say: [['baizhi', '{P}，你今天搬酒罈的時候，右肩一直往下沉。我看了一整天。'], ['baizhi', '過來。我替你按一按，不准動來動去。']],
        opts: [
          { t: '妳看了我一整天？', aff: 3, re: [['baizhi', '……我是大夫，看病人是應該的。'], ['baizhi', '你笑什麼。坐好。']] },
          { t: '讓夥計按就好，不麻煩妳。', aff: -3, re: [['baizhi', '夥計會按嗎？'], ['baizhi', '……隨便你。我去碾藥了。']] },
          { t: '輕一點，我怕痛。', aff: 1, re: [['baizhi', '怕痛還搬那麼多。'], ['baizhi', '……好啦，我輕一點。']] },
        ] } },
    { say: [['baizhi', '我在想，等《灶邊方》寫完，我要回村裡一趟。'], ['baizhi', '第一本，我想放在師父的墳前。讓他看看，他的弟子寫了些什麼。']],
      alt: [{ when: () => After171.done('baizhi'),   // v198：後話裡抄本和參棗湯已經先送回村裡了
        say: [['baizhi', '村裡來信了。磨坊的大嫂說，那本抄本已經翻到捲邊了。'], ['baizhi', '所以寫完的那一本，字要寫得再大一點。那本我自己送回去。']],
        opts: [
          { t: '寫完要很久吧，先別想那麼遠。', aff: -3, re: [['baizhi', '我知道很久。'], ['baizhi', '所以我每天都寫一點。你不用提醒我。']] },
          { t: '回去時，再帶一罐參棗湯。', aff: 3, re: [['baizhi', '……好。'], ['baizhi', '上次那一碗，是大嫂替我倒的。這次我自己倒給他。']] },
          { t: '妳打算寫到幾個方子？', aff: 1, re: [['baizhi', '沒有打算。'], ['baizhi', '只要還有尋常人家煮得出來的，我就一直寫下去。']] },
        ],
        love: { say: [['baizhi', '{P}，村裡來信了。大嫂說，那本抄本已經翻到捲邊了。'], ['baizhi', '寫完的那一本，我要自己送回去。到時候你跟我一起去。我想讓那個老頭子看看，我現在不是一個人了。']],
          opts: [
            { t: '要帶什麼去給他？', aff: 1, re: [['baizhi', '參棗湯，還有一壺酒。'], ['baizhi', '他看病不收錢，可是請他喝酒，他從來不推。']] },
            { t: '我不太會跟長輩說話耶。', aff: -3, re: [['baizhi', '他不會跟你說話。'], ['baizhi', '……他已經不在了。你站在那裡就好。']] },
            { t: '好。我要跟他說，妳過得很好。', aff: 3, re: [['baizhi', '……你要說實話。'], ['baizhi', '你就說，我現在有按時吃飯了。雖然是被你盯著吃的。']] },
          ] } }],
      opts: [
        { t: '寫完要很久吧，先別想那麼遠。', aff: -3, re: [['baizhi', '我知道很久。'], ['baizhi', '所以我每天都寫一點。你不用提醒我。']] },
        { t: '回去時，帶一罐客棧的參棗湯。', aff: 3, re: [['baizhi', '……第一個方子就是它。'], ['baizhi', '好。讓他嚐嚐，他教出來的弟子，在這裡煮出了什麼味道。']] },
        { t: '妳打算寫到幾個方子？', aff: 1, re: [['baizhi', '沒有打算。'], ['baizhi', '只要還有尋常人家煮得出來的，我就一直寫下去。']] },
      ],
      love: { say: [['baizhi', '{P}，等《灶邊方》寫完，我想回村裡，把第一本放在師父墳前。'], ['baizhi', '到時候你跟我一起去。我想讓那個老頭子看看，我現在不是一個人了。']],
        opts: [
          { t: '要帶什麼去給他？', aff: 1, re: [['baizhi', '參棗湯，還有一壺酒。'], ['baizhi', '他看病不收錢，可是請他喝酒，他從來不推。']] },
          { t: '我不太會跟長輩說話耶。', aff: -3, re: [['baizhi', '他不會跟你說話。'], ['baizhi', '……他已經不在了。你站在那裡就好。']] },
          { t: '好。我要跟他說，妳過得很好。', aff: 3, re: [['baizhi', '……你要說實話。'], ['baizhi', '你就說，我現在有按時吃飯了。雖然是被你盯著吃的。']] },
        ] } },
    { say: [['baizhi', '阿蓮說，我不准再碰甜品了。'], ['baizhi', '我只是在紅豆糕裡加了一點當歸。補血的。']],
      opts: [
        { t: '下次加紅棗吧，又甜又補。', aff: 3, re: [['baizhi', '又甜又補，好主意。'], ['baizhi', '阿蓮應該不會反對。我明天趁她去買菜的時候試。']] },
        { t: '一點是多少？', aff: 1, re: [['baizhi', '一片。'], ['baizhi', '……一大片。']] },
        { t: '甜品加藥，誰吃得下去。', aff: -3, re: [['baizhi', '你昨天吃了三塊。'], ['baizhi', '吃完還說今天特別有精神。']] },
      ],
      love: { say: [['baizhi', '{P}，阿蓮說，我不准再碰甜品了。'], ['baizhi', '我只是想做一盤點心給你。補血的，所以加了一點當歸。']],
        opts: [
          { t: '加點蜂蜜，可能會好一點。', aff: 1, re: [['baizhi', '蜂蜜潤肺，也好。'], ['baizhi', '那我明天再試一次。這次不告訴阿蓮。']] },
          { t: '還好阿蓮攔住了。', aff: -3, re: [['baizhi', '你也站在她那邊。'], ['baizhi', '好，那一盤我自己吃完了。……今天晚上有點流鼻血。你不准告訴阿蓮。']] },
          { t: '我吃。妳做的，有藥味我也吃。', aff: 3, re: [['baizhi', '……不是苦，只是有一點藥味。'], ['baizhi', '你吃慢一點。我在看你的臉。']] },
        ] } },
    { say: [['baizhi', '今天義診，有個老伯付不出錢，硬塞給我一隻雞。'], ['baizhi', '那隻雞現在在後院，誰也抓不到。']],
      opts: [
        { t: '要不要燉了？', aff: 1, re: [['baizhi', '病人的謝禮，我不吃。'], ['baizhi', '……燉湯給病人喝，倒是可以。']] },
        { t: '收雞不收錢，妳這生意不划算。', aff: -3, re: [['baizhi', '我又不是在做生意。'], ['baizhi', '師父一輩子都這樣看病。我也是。']] },
        { t: '就養著吧，以後天天有雞蛋。', aff: 3, re: [['baizhi', '是公雞。'], ['baizhi', '……算了，就養著吧。牠早上會叫，正好叫你起床。']] },
      ],
      love: { say: [['baizhi', '{P}，今天義診，有個老伯付不出錢，硬塞給我一隻雞。'], ['baizhi', '牠在後院跑了一下午。你……幫我抓一下？']],
        opts: [
          { t: '走，一起去，妳堵左邊。', aff: 3, re: [['baizhi', '好。……你不要笑，我是認真的。'], ['narr', '你們在後院追了半個時辰。最後，那隻雞自己走回了雞舍。']] },
          { t: '抓到以後要怎麼辦？', aff: 1, re: [['baizhi', '先養著。'], ['baizhi', '等哪天有病人需要補身子，再說。']] },
          { t: '雞是妳收的，妳自己抓。', aff: -3, re: [['baizhi', '好，我自己抓。'], ['baizhi', '可是抓雞要蹲，要跑，要撲。等一下我扭到腰，還是你要揹我進來。你自己選。']] },
        ] } },
    { say: [['baizhi', '我給你的那個安神香囊，還帶在身上嗎？'], ['baizhi', '白芷花放久了，味道會散。拿來，我換新的。']],
      opts: [
        { t: '放哪了……我找找。', aff: -3, re: [['baizhi', '你找不到？'], ['baizhi', '……那我不換了。找到再說。']] },
        { t: '每天放在枕頭邊，睡得很好。', aff: 3, re: [['baizhi', '……真的？'], ['baizhi', '那我換了新的，你繼續放。不准拿去墊桌腳。']] },
        { t: '帶著。好像是沒那麼香了。', aff: 1, re: [['baizhi', '放一陣子就會淡。'], ['baizhi', '我曬了新的一批，這次多放一點薄荷。']] },
      ],
      love: { say: [['baizhi', '{P}，我給你的香囊，拿出來。'], ['baizhi', '味道淡了，我要換新的。……這次多放了一樣東西，你不准拆開看。']],
        opts: [
          { t: '不會是什麼怪東西吧？', aff: -3, re: [['baizhi', '我在你眼裡是什麼人？'], ['baizhi', '……是有一點怪。你不拆就沒事。拆了，會打三天噴嚏。']] },
          { t: '多放了什麼？藥嗎？', aff: 1, re: [['baizhi', '不是藥。'], ['baizhi', '我說了不准問。']] },
          { t: '好，我不拆，可是我會一直猜。', aff: 3, re: [['baizhi', '猜也猜不到。'], ['baizhi', '……是我的一小撮頭髮。你不准笑。']] },
        ] } },
    { say: [['baizhi', '……哈啾。'], ['baizhi', '別看我。大夫不會生病，這只是灰塵。']],
      opts: [
        { t: '灰塵會讓人流鼻水嗎？', aff: 1, re: [['baizhi', '會。'], ['baizhi', '……不會。好啦，我著涼了。']] },
        { t: '我去煮薑湯，妳坐著別動。', aff: 3, re: [['baizhi', '……我自己會煮。'], ['baizhi', '……好吧。三片薑，不要切太厚，記得放紅糖。']] },
        { t: '大夫也有今天啊。', aff: -3, re: [['baizhi', '……'], ['baizhi', '明天你的粥裡，黃連加倍。']] },
      ],
      love: { say: [['baizhi', '……哈啾。'], ['baizhi', '別過來。我著涼了，會傳給你。']],
        opts: [
          { t: '大夫還會著涼，真丟臉。', aff: -3, re: [['baizhi', '大夫也是人。'], ['baizhi', '你站住。你剛才靠那麼近，等一下就換你了。那碗藥，你也喝半碗。']] },
          { t: '那我站遠一點說話。', aff: 1, re: [['baizhi', '……也不用那麼遠。'], ['baizhi', '站到門口就好。']] },
          { t: '傳給我也沒關係，我照顧妳。', aff: 3, re: [['baizhi', '你連薑湯都會煮糊。'], ['baizhi', '……可是，你留下來也好。坐在那裡，不要太近。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['baizhi', '{P}，把手伸出來。今天教你把脈。'], ['baizhi', '三根手指放在這裡，不要用力。……你在數什麼？']],
      opts: [
        { t: '我數得到，妳的脈跳得很快。', aff: 3, re: [['baizhi', '……那是你按錯地方了。'], ['baizhi', '……好啦，沒有按錯。不准說出去。']] },
        { t: '我在數心跳啊。', aff: 1, re: [['baizhi', '你數的，是你自己的指頭在抖。'], ['baizhi', '再來一次。放輕。']] },
        { t: '好難，我放棄。', aff: -3, re: [['baizhi', '才試一次就放棄？'], ['baizhi', '我七歲就會了。今晚練到會為止，不准睡。']] },
      ],
      love: { say: [['baizhi', '{P}，把手伸出來。你說過要學一輩子，今天開始教。'], ['baizhi', '三根手指放在我的手腕上，不要用力。……你數到幾了？']],
        opts: [
          { t: '大概七十下？', aff: 1, re: [['baizhi', '七十二。'], ['baizhi', '差兩下，算你及格。明天再考。']] },
          { t: '我好像摸不到耶。', aff: -3, re: [['baizhi', '你按在我的袖子上了。'], ['baizhi', '要先把袖子拉起來。……你這樣去看病，人家會以為自己已經走了。']] },
          { t: '數不清，妳跳太快了。', aff: 3, re: [['baizhi', '……閉嘴。'], ['baizhi', '……是你的手太熱了。不是我的問題。']] },
        ] } },
    { say: [['baizhi', '我的鞋，以前三個月就會磨破一雙。'], ['baizhi', '現在這雙，穿了快半年，鞋底還好好的。']],
      opts: [
        { t: '那是這雙鞋做得好吧。', aff: 1, re: [['baizhi', '是同一家鋪子買的。'], ['baizhi', '所以，不是鞋子的關係。']] },
        { t: '因為妳不用再一直趕路了。', aff: 3, re: [['baizhi', '……嗯。'], ['baizhi', '以前我在哪裡都待不久。現在，鞋子都閒下來了。']] },
        { t: '那換一雙新的吧，這雙舊了。', aff: -3, re: [['baizhi', '還能穿。'], ['baizhi', '我想讓它穿久一點。……你不懂就算了。']] },
      ],
      love: { say: [['baizhi', '{P}，我的鞋，以前三個月就會磨破一雙。'], ['baizhi', '現在這雙穿了快半年，鞋底還好好的。……都是你害的。']],
        opts: [
          { t: '鞋子耐穿，是好事啊。', aff: -3, re: [['baizhi', '我知道是好事。'], ['baizhi', '我是要說，我走不了了。……這樣聽懂了沒有？']] },
          { t: '怎麼會是我害的？', aff: 1, re: [['baizhi', '有人在的地方，我就不想走。'], ['baizhi', '……我什麼都沒說。']] },
          { t: '那我負責，以後每雙都陪妳穿舊。', aff: 3, re: [['baizhi', '……油嘴滑舌。'], ['baizhi', '……那你可要說到做到。']] },
        ] } },
    { say: [['baizhi', '後院我種的那盆薄荷，長出新葉了。'], ['baizhi', '你最近常熬夜，喉嚨有點啞。我摘了幾片，泡了一壺給你。']],
      opts: [
        { t: '妳的薄荷，第一壺就給我？', aff: 3, re: [['baizhi', '你喉嚨啞，給你是應該的。'], ['baizhi', '……而且，我想看你喝第一口的表情。']] },
        { t: '我以為妳在泡藥，差點不敢喝。', aff: -3, re: [['baizhi', '薄荷也是藥。'], ['baizhi', '……可是這一壺，我沒有放苦的東西。']] },
        { t: '涼涼的，喉嚨舒服多了。', aff: 1, re: [['baizhi', '那就喝完。'], ['baizhi', '……明天我再泡一壺。後天也是。']] },
      ],
      love: { say: [['baizhi', '{P}，後院那盆薄荷長出新葉了。'], ['baizhi', '我摘了最嫩的幾片，泡了一壺。你喉嚨啞了，喝慢一點。']],
        opts: [
          { t: '最嫩的？那其他的呢？', aff: 1, re: [['baizhi', '其他的拿去入藥。'], ['baizhi', '灶房剛才還問我，今天的薄荷怎麼都只剩老葉子。你喝快一點，別讓他們看到。']] },
          { t: '妳也喝一杯，我們一起喝。', aff: 3, re: [['baizhi', '……好。'], ['baizhi', '一壺兩杯，剛剛好。']] },
          { t: '薄荷茶，好像有點像牙粉的味道。', aff: -3, re: [['baizhi', '那你下次喉嚨啞，我就讓你喝黃連。'], ['baizhi', '喝完再拿這個漱口，你就知道它有多好喝。']] },
        ] } },
    { say: [['baizhi', '……我剛剛在櫃檯睡著了？'], ['baizhi', '身上這件外衣是你的吧。我只是閉一下眼睛，真的。']],
      opts: [
        { t: '閉了半個時辰喔。', aff: 1, re: [['baizhi', '你怎麼不叫我？'], ['baizhi', '……不准跟別人說。大夫在櫃檯打瞌睡，傳出去不好聽。']] },
        { t: '妳還說我熬夜，自己也一樣。', aff: -3, re: [['baizhi', '我跟你不一樣。我是閉著眼睛在想方子。'], ['baizhi', '……好啦，一樣。我認輸。']] },
        { t: '累了就回房睡，我幫妳收。', aff: 3, re: [['baizhi', '……你今天也很累。'], ['baizhi', '我們一人收一半。收完就去睡。']] },
      ],
      love: { say: [['baizhi', '……我剛剛在櫃檯睡著了？'], ['baizhi', '這件外衣是你的。……你在旁邊看了多久？']],
        opts: [
          { t: '一直在看，妳睡著的時候很安靜。', aff: 3, re: [['baizhi', '……你這個人。'], ['baizhi', '下次叫醒我，不要看。……好吧，可以看一下。']] },
          { t: '沒多久，我也在對帳。', aff: 1, re: [['baizhi', '你騙人。'], ['baizhi', '你的帳本是倒著拿的。']] },
          { t: '妳打呼了喔。', aff: -3, re: [['baizhi', '我才沒有！'], ['baizhi', '……真的有嗎？']] },
        ] } },
    { say: [['baizhi', '今天王大嬸說，我最近比較常笑。'], ['baizhi', '我替自己把了脈。脈很平穩，沒有病。']],
      opts: [
        { t: '那妳覺得呢？有比較常笑嗎？', aff: 1, re: [['baizhi', '我不知道。我又看不到自己的臉。'], ['baizhi', '……你看得到。你覺得呢？']] },
        { t: '常笑又不是病。', aff: 3, re: [['baizhi', '我知道不是病。'], ['baizhi', '只是我想知道，是從什麼時候開始的。']] },
        { t: '妳本來就不太笑啊。', aff: -3, re: [['baizhi', '我有那麼兇嗎？'], ['baizhi', '夥計們說，我笑的時候比較可怕，會以為自己的病沒救了。']] },
      ],
      love: { say: [['baizhi', '{P}，今天王大嬸說，我最近很常笑。'], ['baizhi', '我替自己把了脈。脈很平穩，可是一想到你，就會亂幾下。']],
        opts: [
          { t: '會不會是喝了太多茶？', aff: -3, re: [['baizhi', '茶我喝了二十幾年，它從來沒有害我亂過。'], ['baizhi', '你手拿來，換我把你的。……你看，你也亂了。']] },
          { t: '那我也很常亂。', aff: 3, re: [['baizhi', '……那我們兩個都要吃藥。'], ['baizhi', '……同一帖。']] },
          { t: '要不要我幫妳開一帖藥？', aff: 1, re: [['baizhi', '你又不會開藥。'], ['baizhi', '……不過，你說的方子，我可以考慮。']] },
        ] } },
  ],
  moyu: [
    { say: [['moyu', '……安生今天來了。'], ['moyu', '這次，他有敲門。']],
      opts: [
        { t: '他是來討什麼東西的嗎？', aff: -3, re: [['moyu', '……他什麼都沒有討。'], ['moyu', '他每次來，都只帶東西來。']] },
        { t: '你開門的時候，說了什麼？', aff: 3, re: [['moyu', '我說「進來」。'], ['moyu', '他說「好」。然後我們吃了兩碗麵。']] },
        { t: '他的腿還好嗎？', aff: 1, re: [['moyu', '天冷的時候會疼。'], ['moyu', '我又給了他一包藥膏。']] },
      ],
      love: { say: [['moyu', '安生今天來了，有敲門。'], ['moyu', '他問我家裡有誰。我沒回答，只是往櫃檯看了一眼。……你那時候在打算盤。']],
        opts: [
          { t: '難怪安生走的時候一直笑。', aff: 1, re: [['moyu', '他笑了很久。'], ['moyu', '我不知道他在笑什麼。']] },
          { t: '下次他再問，你就說是我。', aff: 3, re: [['moyu', '……'], ['moyu', '……嗯。我會說。']] },
          { t: '你看錯了吧，櫃檯還有夥計。', aff: -3, re: [['moyu', '我沒有看錯。獵戶不會看錯。'], ['moyu', '他走的時候，還跟你揮手。你也揮了。']] },
        ] } },
    { say: [['moyu', '我爹那把弓，今天我拉了一次。'], ['moyu', '弦的聲音，跟以前一樣。……你想不想試試看？']],
      opts: [
        { t: '我力氣不夠吧？', aff: 1, re: [['moyu', '那把弓很重。'], ['moyu', '先用我的。拉不開也沒關係，慢慢來。']] },
        { t: '射箭有什麼好學的。', aff: -3, re: [['moyu', '沒什麼好學的。手會痛，肩膀也會痛。'], ['moyu', '……可是學會了，你就不用等我回來，才有野雞吃。']] },
        { t: '想。你教我怎麼握。', aff: 3, re: [['moyu', '手放這裡。肩膀不要聳起來。'], ['narr', '你拉到一半，手就開始抖。墨羽在旁邊點點頭，看起來很滿意。']] },
      ],
      love: { say: [['moyu', '我爹那把弓，今天我拉了一次。'], ['moyu', '我想教你射箭。……你出門的時候，我不一定都在你旁邊。']],
        opts: [
          { t: '好，那你要站在我後面教。', aff: 3, re: [['moyu', '……嗯。手，放這裡。'], ['narr', '他從你背後扶住你的手。你回頭一看，他的耳朵紅透了。']] },
          { t: '我手笨，你別笑我。', aff: 1, re: [['moyu', '我不笑。'], ['moyu', '我第一次拉弓，箭落在自己的腳邊。']] },
          { t: '有你在，我學這個幹嘛。', aff: -3, re: [['moyu', '我不一定每次都在。'], ['moyu', '……我只是會怕。']] },
        ] } },
    { say: [['moyu', '我看得出來，你今天去過哪裡。'], ['moyu', '後院、地窖、灶房，又回後院。你在地窖待最久。']],
      opts: [
        { t: '你在跟蹤我嗎？', aff: -3, re: [['moyu', '沒有。腳印就在那裡，我只是看了一眼。'], ['moyu', '……你鞋底黏著一顆花生。走到哪裡，印到哪裡。']] },
        { t: '地窖是去數酒罈。', aff: 1, re: [['moyu', '我知道。'], ['moyu', '你出來的時候，鞋底沾到酒了。']] },
        { t: '你是看腳印看出來的？', aff: 3, re: [['moyu', '嗯。你的左腳踩得比較重。'], ['moyu', '你搬東西都用左邊扛。明天換右邊。']] },
      ],
      love: { say: [['moyu', '你的腳印，我現在閉著眼睛也認得。'], ['moyu', '今天你在灶房門口站了很久。……在等我回來嗎？']],
        opts: [
          { t: '嗯，在等你。', aff: 3, re: [['moyu', '……'], ['moyu', '下次，我早點回來。']] },
          { t: '我是在等送菜的。', aff: -3, re: [['moyu', '……送菜的今天沒有來。'], ['moyu', '送菜的，也不會先幫我把湯溫好。']] },
          { t: '在等你打的山雞啦。', aff: 1, re: [['moyu', '……'], ['moyu', '山雞也是我打的。所以還是在等我。']] },
        ] } },
    { say: [['moyu', '灶房的人，每天都要我做泥烤雞。'], ['moyu', '後院的黃泥，快被我挖光了。']],
      opts: [
        { t: '我去挑黃泥，你負責包雞。', aff: 3, re: [['moyu', '河邊的泥太濕。'], ['moyu', '要挑橋下那一段，比較黏。……我跟你一起去。']] },
        { t: '那就別做了，換一道菜。', aff: -3, re: [['moyu', '換過了。他們吃了兩天，又跑來問我。'], ['moyu', '……有一個自己去後院挖泥，挖到你埋的酒。現在大家都知道在哪裡了。']] },
        { t: '荷葉也要很多吧？', aff: 1, re: [['moyu', '荷葉阿蓮有曬。'], ['moyu', '她說要拿我的山雞來換。']] },
      ],
      love: { say: [['moyu', '泥烤雞，大家每天都要。'], ['moyu', '可是泥殼敲開的第一口，我都先留給你。你知道嗎？']],
        opts: [
          { t: '難怪我的那塊特別燙。', aff: 1, re: [['moyu', '剛出來的最香。'], ['moyu', '……燙的話，我幫你吹。']] },
          { t: '我還以為是剛好。', aff: -3, re: [['moyu', '……你每天都剛好坐在那裡，也不是剛好。'], ['moyu', '別人來敲，我就說，還沒熟。']] },
          { t: '知道。所以我都等你敲。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '明天，也等我。']] },
        ] } },
    { say: [['moyu', '我爹說，山會說話。我發現，客棧夜裡也會說話。'], ['moyu', '灶冷下來會喀一聲。二樓第三間的床會響。風從後門的縫進來，燈會晃一下。']],
      opts: [
        { t: '那我呢？我會發出什麼聲音？', aff: 3, re: [['moyu', '你的算盤。'], ['moyu', '每天晚上都打到很晚。聽到它停了，我才睡。']] },
        { t: '二樓第三間？我明天叫人修。', aff: 1, re: [['moyu', '不用修。'], ['moyu', '那間的客人翻身翻得很勤，床才會響。']] },
        { t: '那是房子老了，該修了。', aff: -3, re: [['moyu', '……不是老。'], ['moyu', '是有人住的聲音。']] },
      ],
      love: { say: [['moyu', '客棧夜裡也會說話。灶冷了會喀一聲，後門的縫會吹進風。'], ['moyu', '還有你的算盤。聽到它停了，我才睡得著。']],
        opts: [
          { t: '算盤聲很吵嗎？', aff: 1, re: [['moyu', '不吵。'], ['moyu', '很好聽。']] },
          { t: '那今晚我早點停。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '停了以後，來後院坐一下。後院很安靜。']] },
          { t: '那我晚上打快一點好了。', aff: -3, re: [['moyu', '……不是要你打快，是要你早點停。'], ['moyu', '再不停，我就去把燈吹了。你知道我走過去，你聽不到。']] },
        ] } },
    { say: [['moyu', '今天有個客人，一直跟我說話。說了很久。'], ['moyu', '……他走了以後，我才發現，我手上那盤菜，沒有送出去。']],
      opts: [
        { t: '他都說了些什麼？', aff: 1, re: [['moyu', '他家的狗，生了五隻。'], ['moyu', '我問，牠們睡在哪裡。……他就又說了很久。']] },
        { t: '那盤菜呢？等菜的客人沒生氣？', aff: -3, re: [['moyu', '……生氣了。'], ['moyu', '我熱過，再送去。他也跟我說了很久，都是在罵我。']] },
        { t: '那今晚也跟我說一點。', aff: 3, re: [['moyu', '……說什麼？'], ['moyu', '……今天的湯，有點鹹。']] },
      ],
      love: { say: [['moyu', '今天有個客人，一直跟我說話。說到一半，他問我在看誰。'], ['moyu', '……我說沒有。他也回頭看，看到你在櫃檯，就笑了很久。']],
        opts: [
          { t: '客人說話，你怎麼不專心聽？', aff: -3, re: [['moyu', '……有聽。他家的狗，生了五隻。'], ['moyu', '你剛才把帳本拿反了。這個，我也有看到。']] },
          { t: '下次你看我，我就看回去。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '那盤菜，可能會送得更慢。']] },
          { t: '後來你怎麼跟客人說的？', aff: 1, re: [['moyu', '他都看到了。我就說，那是我們家的掌櫃。'], ['moyu', '……他多點了一壺酒，說要請我。我喝了一口，剩下的在你桌上。']] },
        ] } },
    { say: [['moyu', '我那時給你的箭，你還留著嗎？'], ['moyu', '箭羽放久了會亂。拿來，我幫你理一理。']],
      opts: [
        { t: '箭羽亂了，會怎麼樣？', aff: 1, re: [['moyu', '射出去會偏。'], ['moyu', '雖然你不會拿去射。……可是它還是要直。']] },
        { t: '好像放在倉庫，我找找。', aff: -3, re: [['moyu', '倉庫有老鼠。箭羽，牠們會咬。'], ['moyu', '……我現在去找。你不用起來，你在旁邊拿燈就好。']] },
        { t: '我每天擦，掛在房裡的牆上。', aff: 3, re: [['moyu', '……嗯。我爹的箭，也是掛在牆上。'], ['moyu', '掛低一點。半夜要拿的時候，才拿得到。']] },
      ],
      love: { say: [['moyu', '守心箭，你放在哪裡？'], ['moyu', '守心箭要放在離心近的地方。我爹用手比過，他拍的是這裡。……我只是問問。']],
        opts: [
          { t: '放在床頭，睡前都會看一眼。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '那它在對的地方。']] },
          { t: '那麼長，哪有地方放啊。', aff: -3, re: [['moyu', '……守心箭不能削短。'], ['moyu', '你可以把床搬過來一點。床離箭近，也一樣。']] },
          { t: '你猜猜看。', aff: 1, re: [['moyu', '……枕頭邊。'], ['moyu', '你每天晚上吹燈前，都會看一眼。……我猜的。']] },
        ] } },
    { say: [['moyu', '山腳的獵屋，我很久沒回去了。'], ['moyu', '等天晴，我想回去掃一掃。屋前那塊石頭，也要擦。']],
      opts: [
        { t: '那屋子還留著做什麼？', aff: -3, re: [['moyu', '那是我爹的屋子。我不住了，可是不能讓它倒。'], ['moyu', '……而且裡面還有半缸鹽。你上次說，灶房的鹽快用完了。']] },
        { t: '我陪你去，帶兩壺酒。', aff: 3, re: [['moyu', '……跟那天一樣。'], ['moyu', '這次不用守夜。白天去，晚上回來吃飯。']] },
        { t: '要我幫你把那天空出來嗎？', aff: 1, re: [['moyu', '一天就好。'], ['moyu', '我很快就回來。']] },
      ],
      love: { say: [['moyu', '山腳的獵屋，我想帶你回去看看。'], ['moyu', '門框上有我小時候量身高的刻痕。是我爹刻的。']],
        opts: [
          { t: '你小時候多高？', aff: 1, re: [['moyu', '最下面那一道，到我爹的胸口。'], ['moyu', '再小的時候刻的，留在山那邊的舊屋了。'], ['moyu', '十四歲以後，就沒有人幫我刻了。']] },   // v168：獵屋是墨羽十歲才搬來的
          { t: '山裡蚊子多，我怕被咬。', aff: -3, re: [['moyu', '我帶艾草。'], ['moyu', '……蚊子比較喜歡咬我。你站在我旁邊，就好了。']] },
          { t: '好。我也想在門框上刻一道。', aff: 3, re: [['moyu', '……刻你的？'], ['moyu', '嗯。刻在我的旁邊。']] },
        ] } },
    { say: [['moyu', '今天收帳，有個客人多給了三文。'], ['moyu', '我追了兩條街，還給他了。']],
      opts: [
        { t: '客人一定嚇了一跳。', aff: 1, re: [['moyu', '他以為我要打他。'], ['moyu', '……我只是跑太快，臉看起來很兇。']] },
        { t: '你做得對，這才是墨羽。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '我爹只拿山給的東西。小時候我多拿，他會敲我的頭。']] },
        { t: '傻啊，收下就好了。', aff: -3, re: [['moyu', '不是我的，我不拿。'], ['moyu', '他也跑。……他以為我要搶他，跑了兩條街。']] },
      ],
      love: { say: [['moyu', '今天有個客人多給了三文，我追了兩條街還他。'], ['moyu', '回來的時候，你站在門口笑。……笑什麼？']],
        opts: [
          { t: '笑你為三文錢這麼拚。', aff: -3, re: [['moyu', '……不是笑這個。'], ['moyu', '你笑，是因為我手上還端著他的盤子。我跑到第二條街，才發現。']] },
          { t: '笑你跑起來很好看。', aff: 3, re: [['moyu', '……跑起來，有什麼好看。'], ['narr', '他嘴上這麼說，嘴角卻往上動了一下。']] },
          { t: '笑那個客人嚇到腿軟。', aff: 1, re: [['moyu', '他沒有腿軟。'], ['moyu', '他只是蹲下來了。']] },
        ] } },
    { say: [['moyu', '我削了一個竹哨，給你。'], ['moyu', '吹一聲，後院到後山都聽得到。有事，就吹。']],
      opts: [
        { t: '那你有事，要怎麼叫我？', aff: 1, re: [['moyu', '我會自己去找你。'], ['moyu', '我腳步快。']] },
        { t: '我收下。你也要聽得到才行。', aff: 3, re: [['moyu', '……聽得到。'], ['moyu', '不管在山上哪裡，都聽得到。']] },
        { t: '客棧裡吹哨，客人會嚇到吧。', aff: -3, re: [['moyu', '……有事才吹。'], ['moyu', '沒事，不要吹。']] },
      ],
      love: { say: [['moyu', '我削了一個竹哨，給你。'], ['moyu', '我進山的時候，你想我了，就吹一聲。……我會趕回來。']],
        opts: [
          { t: '我才不會想你呢。', aff: -3, re: [['moyu', '……喔。'], ['moyu', '那你吹著玩也可以。我聽到了，就當作是你想我。']] },
          { t: '要是你聽不到怎麼辦？', aff: 1, re: [['moyu', '聽得到。'], ['moyu', '我耳朵很好。你的聲音，更好認。']] },
          { t: '那你在山裡，也要想我。', aff: 3, re: [['moyu', '……'], ['moyu', '一直都在想。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['moyu', '你看那片雲，邊邊是毛的。'], ['moyu', '明天中午會起風。……你也學看看。']],
      opts: [
        { t: '我看起來都一樣是白的。', aff: -3, re: [['moyu', '我爹教我的時候，我也這樣說。'], ['moyu', '……他就把我放在屋頂上，看了一整天。你要不要上去？']] },
        { t: '明天中午要是起風，我請你喝酒。', aff: 3, re: [['moyu', '……會起風的。'], ['moyu', '酒，先溫著。']] },
        { t: '那這片圓圓的呢？', aff: 1, re: [['moyu', '那片是煙。'], ['moyu', '灶房的煙。']] },
      ],
      love: { say: [['moyu', '你看那片雲，邊邊是毛的。明天中午會起風。'], ['moyu', '你學會看雲，我進山的時候，你就知道我那邊是什麼天氣。']],
        opts: [
          { t: '你直接告訴我就好啦。', aff: -3, re: [['moyu', '……我想要你自己看得懂。'], ['moyu', '這樣我不在的時候，你也不會淋雨。']] },
          { t: '那片圓圓的雲呢？', aff: 1, re: [['moyu', '那是灶房的煙。'], ['moyu', '……你學得很慢。我會慢慢教。']] },
          { t: '那我每天都看，看到你回來。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '我也會看。看你這邊。']] },
        ] } },
    { say: [['moyu', '……你聽。'], ['moyu', '是貓頭鷹。牠在後院那棵樹上，叫了好一陣子了。']],
      opts: [
        { t: '我們安靜聽一下。', aff: 3, re: [['moyu', '……嗯。'], ['narr', '你們坐在後院，誰也沒有說話。貓頭鷹又叫了三聲，然後飛走了。']] },
        { t: '牠在叫什麼？', aff: 1, re: [['moyu', '在找伴。'], ['moyu', '……一個晚上都找不到，所以一直叫。']] },
        { t: '聽說貓頭鷹叫，不太吉利。', aff: -3, re: [['moyu', '……不會。'], ['moyu', '牠只是在找東西吃。山裡的東西，沒有那麼多說法。']] },
      ],
      love: { say: [['moyu', '……你聽，是貓頭鷹。'], ['moyu', '牠在找伴，叫了一整晚。以前在山腳，我常常聽牠叫到天亮。']],
        opts: [
          { t: '後來牠有找到嗎？', aff: 1, re: [['moyu', '有一年找到了。'], ['moyu', '第二年，樹上多了兩隻小的。']] },
          { t: '叫一整晚，不會吵嗎？', aff: -3, re: [['moyu', '……不吵。'], ['moyu', '牠叫的時候，表示附近沒有大的東西。你可以安心睡。']] },
          { t: '現在你有伴了，不用聽到天亮了。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '現在聽，牠叫得比較好聽。']] },
        ] } },
    { say: [['moyu', '你背囊的帶子，斷了一半。'], ['moyu', '我用鹿皮幫你縫好了。比原來的還牢。']],
      opts: [
        { t: '你還會縫東西？', aff: 1, re: [['moyu', '獵人都會。'], ['moyu', '衣服破了，山裡沒有人幫你補。']] },
        { t: '鹿皮的顏色，跟背囊不太搭耶。', aff: -3, re: [['moyu', '不搭。可是很牢。'], ['moyu', '……你把它塞到米缸後面，也不會壞。下次我找顏色像一點的鹿。']] },
        { t: '針腳好整齊，謝謝你。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '下次哪裡破了，拿給我。']] },
      ],
      love: { say: [['moyu', '你背囊的帶子斷了，我用鹿皮縫好了。'], ['moyu', '裡面那一層，我多縫了一道。……你翻開看。']],
        opts: [
          { t: '是一支小小的箭。你縫的？', aff: 3, re: [['moyu', '……嗯。用線縫的。'], ['moyu', '守心箭只有一支。這個，是給你隨身帶的。']] },
          { t: '多縫一道，是怕它又斷嗎？', aff: -3, re: [['moyu', '你再看一次。'], ['moyu', '……用手摸，不要用看的。有字。我縫得不好看。']] },
          { t: '縫了什麼？我看不太出來。', aff: 1, re: [['moyu', '……一支箭。'], ['moyu', '縫得不好。可是看得出來是箭吧。']] },
        ] } },
    { say: [['moyu', '白芷要幫我扎針，說我的肩膀太緊。'], ['moyu', '……我躲到屋頂上了。']],
      opts: [
        { t: '你躲到屋頂，她會更生氣吧。', aff: -3, re: [['moyu', '……她已經上來了。'], ['moyu', '她在梯子上等我。']] },
        { t: '我陪你去，扎完請你吃雞腿。', aff: 3, re: [['moyu', '……兩隻。'], ['moyu', '……好。我下去。']] },
        { t: '獵人也怕針嗎？', aff: 1, re: [['moyu', '不怕刀，不怕牙。'], ['moyu', '……怕針。']] },
      ],
      love: { say: [['moyu', '白芷要幫我扎針，我躲到屋頂上了。'], ['moyu', '……你上來，是來抓我的嗎？']],
        opts: [
          { t: '是白芷叫我來的。', aff: 1, re: [['moyu', '……我就知道。'], ['moyu', '你們兩個，是一邊的。']] },
          { t: '是來陪你的。扎的時候，我牽著你。', aff: 3, re: [['moyu', '……'], ['moyu', '……那我下去。']] },
          { t: '對啊，乖乖下去扎吧。', aff: -3, re: [['moyu', '……'], ['moyu', '……再讓我躲一下下。']] },
        ] } },
    { say: [['moyu', '明天早上，我想叫你起來。'], ['moyu', '後山上，有一個地方看日出最清楚。天亮前就要出門。']],
      opts: [
        { t: '天亮前？那要多早？', aff: 1, re: [['moyu', '雞叫第一聲。'], ['moyu', '……雞還沒叫，我就會到你門口。']] },
        { t: '好，你來敲門，我一定起來。', aff: 3, re: [['moyu', '……我敲三下。'], ['moyu', '你沒起來，我就再敲三下。']] },
        { t: '可以等天亮再去嗎？', aff: -3, re: [['moyu', '……天亮，日出就看完了。'], ['moyu', '……不然，後天也可以。']] },
      ],
      love: { say: [['moyu', '明天天亮前，我想帶你去後山看日出。'], ['moyu', '我在那裡找到一個地方，日出最清楚。……我想讓你也看一次。']],
        opts: [
          { t: '天那麼黑，山路會不會很危險？', aff: -3, re: [['moyu', '我認得路。'], ['moyu', '……我會牽著你走。']] },
          { t: '好。日出的時候，我想站在你旁邊。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '我會先把石頭上的露水擦乾。']] },
          { t: '我起不來的話，你要叫我。', aff: 1, re: [['moyu', '……叫不醒，我就揹你去。'], ['moyu', '你在我背上睡。到了，我再叫你。']] },
        ] } },
  ],
  aniu: [
    { say: [['aniu', '少掌櫃，這個月的月俸，又扣了一份去還大家了。'], ['aniu', '扣完以後，俺數了數剩下的，還夠帶回去給俺娘。嘿嘿。']],
      opts: [
        { t: '還要扣多久，你算過嗎？', aff: 1, re: [['aniu', '算、算過！'], ['aniu', '俺用手指算，算到腳趾頭都不夠用，所以俺就不算了。嘿嘿。']] },
        { t: '早知道就別借那麼多。', aff: -3, re: [['aniu', '俺二弟唸書的錢，不能少嘛。'], ['aniu', '沒關係，俺力氣很多，錢用完了，力氣明天又有了！嘿嘿。']] },
        { t: '你也要留一點給自己。', aff: 3, re: [['aniu', '俺留了！俺留了兩文。'], ['aniu', '夠吃一碗陽春麵。不過俺天天在客棧吃，所以也沒花到。嘿嘿。']] },
      ] },
    { say: [['aniu', '少掌櫃，俺二弟寫信來了！這次俺自己認出了三個字！'], ['aniu', '一個「哥」，一個「飯」，還有一個「牛」。']],
      opts: [
        { t: '來，剩下的我們一起唸。', aff: 3, re: [['aniu', '好！'], ['aniu', '這個字是「飽」對吧？俺猜的。嘿嘿，俺二弟說他每天都吃得飽。']] },
        { t: '認得三個已經很厲害了。', aff: 1, re: [['aniu', '真、真的？'], ['aniu', '那俺下次要認得五個。俺每天認一個字！']] },
        { t: '你二弟的字怎麼那麼潦草。', aff: -3, re: [['aniu', '他、他寫得很好！'], ['aniu', '是俺認不得，不是他寫不好。']] },
      ] },
    { say: [['aniu', '少掌櫃，今天門口又來了一個衣服破破的大叔。'], ['aniu', '俺給他下了一碗麵，蛋臥在底下。他吃到最後才發現，愣了好久。']],
      opts: [
        { t: '他有說什麼嗎？', aff: 1, re: [['aniu', '他說謝謝，還問俺明天能不能再來。'], ['aniu', '俺說能！麵錢從俺的月俸出，不讓客棧貼錢。']] },
        { t: '就跟你當年一樣。', aff: 3, re: [['aniu', '嘿嘿……對。'], ['aniu', '俺看他愣在那裡，就想起俺第一次吃到那顆蛋。俺那時候也愣了好久。']] },
        { t: '天天這樣送，客棧要虧本了。', aff: -3, re: [['aniu', '俺用自己的錢！不會讓客棧虧的。'], ['aniu', '俺少吃一碗……不行，少吃阿蓮姊會罵。那俺、俺多搬兩袋米！']] },
      ] },
    { say: [['aniu', '少掌櫃，鐵山大哥今天教俺用巧勁。'], ['aniu', '他叫俺用一根手指推開石磨。俺推了一早上，石磨沒動，俺的手指腫得像根蘿蔔。']],
      opts: [
        { t: '鐵山在耍你吧。', aff: -3, re: [['aniu', '鐵山大哥才不會耍俺！'], ['aniu', '俺明天再推推看。推得動，就證明他沒耍俺。']] },
        { t: '一根手指？那要練很久吧。', aff: 1, re: [['aniu', '鐵山大哥說要練三年。'], ['aniu', '俺跟他說，俺每天練，練兩年半就會了。嘿嘿。']] },
        { t: '手給我看看，我去拿藥膏。', aff: 3, re: [['aniu', '不、不用！'], ['aniu', '……那、那擦一點點就好。嘿嘿，涼涼的。']] },
      ] },
    { say: [['aniu', '少掌櫃，俺照俺娘的方子，燉了一鍋蘿蔔排骨湯。'], ['aniu', '可是喝起來就是不像俺娘燉的。阿蓮姊說，方子沒有錯。']],
      opts: [
        { t: '我喝起來覺得差不多啊。', aff: -3, re: [['aniu', '差、差很多。'], ['aniu', '少掌櫃沒喝過俺娘燉的，所以才會這樣說。']] },
        { t: '大概是少了你家的灶火。', aff: 3, re: [['aniu', '對……俺家是土灶，火很小，一燉就是一整天。'], ['aniu', '那俺明天用小火燉！少掌櫃，你要後天才喝得到喔。']] },
        { t: '下次你娘來，請她燉給大家喝。', aff: 1, re: [['aniu', '好！'], ['aniu', '俺娘一定很高興。她最喜歡看人喝她燉的湯，喝越多她越高興。']] },
      ] },
    { say: [['aniu', '少掌櫃，你今天扛那箱帳本上樓的時候，皺眉頭了。'], ['aniu', '俺說過的，你的擔子分一半給俺扛。下次你叫俺。']],
      opts: [
        { t: '好，那箱帳本以後歸你扛。', aff: 3, re: [['aniu', '嘿嘿！好！'], ['aniu', '俺不會算帳，可是扛帳本，俺扛得比誰都穩。']] },
        { t: '那點東西，我自己扛就好。', aff: -3, re: [['aniu', '俺知道少掌櫃扛得動。俺就是想幫。'], ['aniu', '那俺扛少掌櫃！少掌櫃扛箱子，俺扛少掌櫃，這樣就一起扛了！']] },
        { t: '帳本不重，我是在想事情。', aff: 1, re: [['aniu', '想事情？'], ['aniu', '那、那想事情的擔子，俺扛不動……你說給俺聽，俺陪你一起想。']] },
      ] },
    { say: [['aniu', '少掌櫃，俺會寫第五個字了！'], ['aniu', '「阿」「牛」「娘」「飯」，還有……「家」。']],
      opts: [
        { t: '才五個字，還早得很。', aff: -3, re: [['aniu', '嘿嘿，俺娘說，她只會一個字，還是倒著寫的。'], ['aniu', '俺會五個，俺現在是俺家第二厲害的了！']] },
        { t: '下一個想學什麼字？', aff: 1, re: [['aniu', '俺想學「弟」跟「妹」。'], ['aniu', '這樣俺寫信的時候，就不用畫三個小人了。嘿嘿。']] },
        { t: '「家」寫得最好，比我的還正。', aff: 3, re: [['aniu', '真、真的？'], ['aniu', '嘿嘿，俺寫「家」的時候，是想著客棧的屋頂寫的。']] },
      ] },
    { say: [['aniu', '少掌櫃，阿蓮姊今天幫俺換了一個大碗。'], ['aniu', '她說這樣俺吃三碗，就等於以前的五碗，看起來比較不嚇人。嘿嘿，可是俺還是吃了五碗。']],
      opts: [
        { t: '那不就等於以前的八碗？', aff: 1, re: [['aniu', '俺算算……'], ['aniu', '……俺算不出來。反正俺吃飽了！嘿嘿。']] },
        { t: '吃得下是福氣，多吃點。', aff: 3, re: [['aniu', '嘿嘿！少掌櫃最好了！'], ['aniu', '俺明天扛米的時候多扛一袋，把飯錢扛回來。']] },
        { t: '你一個人吃掉兩個人的份。', aff: -3, re: [['aniu', '俺會多幹活，不會白吃的！'], ['aniu', '少掌櫃，你看，柴劈好了，水挑好了，連你的鞋俺都刷了。……鞋還沒乾。']] },
      ] },
    { say: [['aniu', '少掌櫃，俺託人寫信問二弟，等他唸完書要做什麼。'], ['aniu', '他說，他想回村裡教小孩認字。俺們村裡，以前一個認字的人都沒有。']],
      opts: [
        { t: '他跟你一樣，都想著別人。', aff: 3, re: [['aniu', '跟俺一樣？'], ['aniu', '嘿嘿……俺只會扛東西，他會教人。不過想著別人這一點，是像俺。']] },
        { t: '那你也去當他的學生吧。', aff: 1, re: [['aniu', '嘿嘿，那俺一定是全村最大隻的學生！'], ['aniu', '俺坐在最後面，前面的小孩回頭，就看到一面牆。']] },
        { t: '唸了書回村裡，不可惜嗎？', aff: -3, re: [['aniu', '俺覺得不可惜。村裡的小孩以後寫信，就不用畫小人了。'], ['aniu', '上次俺娘託人畫了一個小人，頭很大，俺看了三天，才知道是俺。']] },
      ] },
    { say: [['aniu', '少掌櫃，俺每跟你吃一碗麵，就在扁擔上刻一道。'], ['aniu', '今天刻滿了。阿蓮姊幫俺數，說有一百五十道。俺娘說得對，常常一起吃飯的人，就是一家人。']],
      opts: [
        { t: '麵又不是只跟我吃。', aff: -3, re: [['aniu', '俺知道。跟別人吃的，俺刻在扁擔另外一頭。'], ['aniu', '跟少掌櫃吃的，刻在俺肩膀這一頭。扛東西的時候，摸得到。']] },
        { t: '今晚第一百五十一碗，我下給你。', aff: 3, re: [['aniu', '少、少掌櫃下的？'], ['aniu', '嘿嘿……那俺要記住這一碗。蛋、蛋也臥在底下嗎？']] },
        { t: '刻滿了，要換一根扁擔嗎？', aff: 1, re: [['aniu', '不換！'], ['aniu', '俺把這根掛在床頭，再找一根新的接著刻。嘿嘿。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['aniu', '少掌櫃，俺大妹託人帶來兩雙布鞋。'], ['aniu', '一雙是俺的，一雙是你的。她說，大哥拜把的人，也是她的家人。']],
      opts: [
        { t: '這雙好像大了一點……', aff: -3, re: [['aniu', '大、大了？'], ['aniu', '那是俺量錯了，俺拿俺的手量少掌櫃的腳。……先塞點棉花穿著？']] },
        { t: '替我謝謝她，我明天就穿。', aff: 3, re: [['aniu', '嘿嘿！'], ['aniu', '俺跟她說，少掌櫃穿了以後，走路都比較穩。']] },
        { t: '她怎麼知道我的腳多大？', aff: 1, re: [['aniu', '俺量的！'], ['aniu', '你睡午覺的時候，俺拿繩子比了一下。嘿嘿，你沒醒。']] },
      ] },
    { say: [['aniu', '少掌櫃，俺除了陽春麵，又學會了一道。'], ['aniu', '是蔥油餅。阿蓮姊說俺揉麵的力氣剛好，比誰揉得都有勁。']],
      opts: [
        { t: '力氣大，揉麵正好。', aff: 1, re: [['aniu', '對！'], ['aniu', '俺第一次覺得，力氣大除了扛東西，還能做好吃的。']] },
        { t: '我現在就想吃一塊。', aff: 3, re: [['aniu', '嘿嘿！俺留了！'], ['aniu', '最大最圓的那一塊，俺一直放在蒸籠裡溫著。']] },
        { t: '你該不會揉了一整袋麵粉吧？', aff: -3, re: [['aniu', '沒、沒有一整袋！'], ['aniu', '……半袋。剩下的餅，俺明天分給碼頭的兄弟。']] },
      ] },
    { say: [['aniu', '少掌櫃，俺娘託人帶話，說她的咳嗽好多了。'], ['aniu', '她說是俺帶回去的藥好。其實那個藥，是你上次陪俺去挑的。']],
      opts: [
        { t: '那個藥是我挑的嗎？我忘了。', aff: -3, re: [['aniu', '是你挑的！'], ['aniu', '俺記得很清楚。你還跟老闆殺了兩文錢。']] },
        { t: '你娘身體好，你也放心了。', aff: 1, re: [['aniu', '嗯！'], ['aniu', '俺昨晚睡得特別好，一覺到天亮。']] },
        { t: '下次我們再一起去挑。', aff: 3, re: [['aniu', '嘿嘿，好！'], ['aniu', '俺記不住藥名，少掌櫃記得就好。俺負責扛。']] },
      ] },
    { say: [['aniu', '少掌櫃，屋頂漏水，俺爬上去補好了。'], ['aniu', '補完下來，看到你在下面拿著盆接水。嘿嘿，俺們兩個都成了落湯雞。']],
      opts: [
        { t: '我還以為你在屋頂上睡著了。', aff: -3, re: [['aniu', '俺、俺沒睡！'], ['aniu', '俺就是在上面多坐了一下……看了一下星星。嘿嘿。']] },
        { t: '走，一起去灶房烤火。', aff: 3, re: [['aniu', '好！'], ['aniu', '俺去生火，你去拿兩碗薑湯……不，你坐著，俺都去。']] },
        { t: '你補得真快，雨都還沒停。', aff: 1, re: [['aniu', '俺怕你淋到。'], ['aniu', '俺在屋頂上的時候，一直聽到盆子在叮咚響。']] },
      ] },
    { say: [['aniu', '少掌櫃，俺想好了。等弟妹都安頓好，俺要在碼頭邊擺一個麵攤。'], ['aniu', '麵攤叫什麼名字，俺想不出來。俺想請你取。']],
      opts: [
        { t: '就叫「阿牛的麵」，大家都認得。', aff: 3, re: [['aniu', '嘿嘿，俺會寫「阿」跟「牛」，那招牌俺自己寫！'], ['aniu', '「的」跟「麵」，少掌櫃幫俺寫。一人兩個字，剛剛好。']] },
        { t: '那以後誰幫我扛東西？', aff: -3, re: [['aniu', '俺、俺還是會扛！'], ['aniu', '麵攤擺在客棧旁邊就好。你喊一聲，俺就跑過來。']] },
        { t: '那客棧的活怎麼辦？', aff: 1, re: [['aniu', '俺白天在客棧，晚上擺攤！'], ['aniu', '……俺娘會罵。那等俺老了再擺。']] },
      ] },
  ],
  sunpo: [
    { say: [['sunpo', '孩子，婆婆給你的那對銀鐲子，收在哪裡啦？'], ['sunpo', '銀子這東西收在箱底會發黑，要常常拿出來擦一擦、戴一戴。']],
      opts: [
        { t: '我明天就拿出來擦。', aff: 1, re: [['sunpo', '對嘍。擦的時候沾一點牙粉，拿軟布慢慢磨。'], ['sunpo', '磨亮了，拿來給婆婆看看。']] },
        { t: '好像放在……我得找找。', aff: -3, re: [['sunpo', '乖孫，那是婆婆的娘留下來的。'], ['sunpo', '你現在就去找，找到了再來跟婆婆說話。茶先不給你倒。']] },
        { t: '收在枕頭邊，每晚看一眼。', aff: 3, re: [['sunpo', '哎喲，這孩子。'], ['sunpo', '光看不夠，要戴。婆婆的娘說，銀鐲子戴久了，會記得人的手。']] },
      ] },
    { say: [['sunpo', '乖孫，你今天煮的紅棗老薑茶，婆婆喝了。'], ['sunpo', '你猜婆婆要說什麼？']],
      opts: [
        { t: '婆婆說，我仔細聽。', aff: 3, re: [['sunpo', '紅棗要先劃一刀，甜味才出得來。你沒劃。'], ['sunpo', '其他的都對。這方子啊，你算是學到七成嘍。']] },
        { t: '薑放太多了？', aff: 1, re: [['sunpo', '嗯，多了半片。'], ['sunpo', '不過天涼的時候，多半片也好。婆婆喝完，背都暖了。']] },
        { t: '好喝就好，不用說了。', aff: -3, re: [['sunpo', '喲，嫌婆婆囉嗦啊。'], ['sunpo', '那婆婆不說了。方子給了你，愛怎麼煮就怎麼煮吧。']] },
      ] },
    { say: [['sunpo', '孩子，婆婆跟你說個以前的事。你爹跟你叔父小時候，常來婆婆的茶館偷茶點。'], ['sunpo', '兩個人一個把風，一個伸手。你猜，伸手的是哪一個？']],
      opts: [
        { t: '這種陳年舊事，聽了也沒用。', aff: -3, re: [['sunpo', '喲，不想聽啊。那婆婆就不說，你爹偷完還把鞋掉在窗台上的事嘍。'], ['sunpo', '……你看，又想聽了吧。坐好。']] },
        { t: '叔父吧？他看起來就嘴饞。', aff: 1, re: [['sunpo', '錯嘍，伸手的是你爹。'], ['sunpo', '你叔父負責把風，可是每次都盯著窗台上的點心發呆，風把得一塌糊塗。']] },
        { t: '婆婆早就知道，對不對？', aff: 3, re: [['sunpo', '哎喲，還是乖孫聰明。'], ['sunpo', '婆婆每次都多擺一塊在窗台上。他們以為自己偷得很高明，婆婆就讓他們這麼以為。']] },
      ] },
    { say: [['sunpo', '人老了，覺就少嘍。婆婆睡不著，下樓來沖壺茶。'], ['sunpo', '孩子，你也還沒睡啊？來，婆婆多拿一個杯子。']],
      opts: [
        { t: '這麼晚喝茶，不是更睡不著？', aff: 1, re: [['sunpo', '你不懂，老人家喝茶跟喝水一樣。'], ['sunpo', '……好啦，婆婆換一壺淡的，你也喝一點。']] },
        { t: '我在對帳，等一下再說。', aff: -3, re: [['sunpo', '喲，大掌櫃忙。'], ['sunpo', '那婆婆一個人喝。茶這東西，一個人喝也是喝。']] },
        { t: '好，我陪婆婆喝一杯。', aff: 3, re: [['sunpo', '就一杯，喝完早點睡，明天還要開店。'], ['sunpo', '這是用一壺春泡的，你聞聞，是不是比白天香？夜裡安靜，茶香才跑得出來。']] },
      ] },
    { say: [['sunpo', '孩子，鎮上一半的親事，是在婆婆的茶桌上談成的。'], ['sunpo', '你猜，婆婆看一對人合不合，看的是什麼？']],
      opts: [
        { t: '看家裡有沒有錢吧。', aff: -3, re: [['sunpo', '喲，乖孫這話跟誰學的？'], ['sunpo', '有錢沒錢都能過日子。心不在一起，錢再多，也只是兩個人各喝各的茶。']] },
        { t: '看兩個人怎麼倒茶？', aff: 3, re: [['sunpo', '哎喲，一猜就中。'], ['sunpo', '肯先替對方倒茶，自己杯子空了也不急的，那一對就錯不了。']] },
        { t: '看八字合不合？', aff: 1, re: [['sunpo', '八字是算命先生的事。'], ['sunpo', '婆婆看的是倒茶。肯先替對方倒的，那一對就錯不了。']] },
      ] },
    { say: [['sunpo', '孩子，那塊新壓的茶餅，婆婆今天拿出來聞了聞。'], ['sunpo', '還生得很，一股青味。要等它變甜，得好多好多年嘍。']],
      opts: [
        { t: '放在哪裡比較好？', aff: 1, re: [['sunpo', '不見光、不潮濕的地方。灶房旁邊不行，煙會跑進去。'], ['sunpo', '樓上那間堆被子的櫃子就很好，通風又乾爽。']] },
        { t: '我會收好，每年拿出來聞。', aff: 3, re: [['sunpo', '好，每年聞一次就夠了。'], ['sunpo', '……婆婆聞不到的那些年，你替婆婆多聞幾次。']] },
        { t: '那麼多年，我說不定忘了。', aff: -3, re: [['sunpo', '婆婆是喝不到了，才託給你的，你倒好，先跟婆婆說會忘。'], ['sunpo', '去拿筆來。寫在罐子上，寫大一點：「不准忘。」']] },
      ] },
    { say: [['sunpo', '乖孫，今天下午那個來兜售茶葉的，婆婆在旁邊都看見了。'], ['sunpo', '茶葉裡摻了樹葉，你一聞就請他走了。']],
      opts: [
        { t: '其實我有點想收……', aff: -3, re: [['sunpo', '孩子，客人花錢買的是茶，不是你的難處。'], ['sunpo', '這句話，婆婆不想說第二次。']] },
        { t: '便宜是便宜，客人喝得出來。', aff: 1, re: [['sunpo', '對嘍。客人的舌頭比秤還準。'], ['sunpo', '這筆帳你算得清楚，婆婆就放心了。']] },
        { t: '是婆婆教我的。', aff: 3, re: [['sunpo', '哎喲，嘴這麼甜。'], ['sunpo', '聽雨軒的顧掌櫃要是知道，過了四十年還有人照他的規矩做生意，一定很高興。']] },
      ] },
    { say: [['sunpo', '孩子，婆婆那道佛跳牆，你想不想學？'], ['sunpo', '材料要準備三天，火要顧一整夜。婆婆的手腳慢了，得找個年輕的幫忙看火。']],
      opts: [
        { t: '我來看火，婆婆在旁邊教。', aff: 3, re: [['sunpo', '好，就這麼說定嘍。'], ['sunpo', '看火最要緊的是不能打瞌睡。婆婆年輕的時候看火，一夜要起來添九回柴。']] },
        { t: '三天？好麻煩喔。', aff: -3, re: [['sunpo', '喲，嫌麻煩。'], ['sunpo', '好東西都是麻煩出來的。不學就算了，婆婆留著自己吃。']] },
        { t: '那要先買哪些材料？', aff: 1, re: [['sunpo', '鮑魚、海參、干貝，還有一罈好酒。'], ['sunpo', '先別急著買，婆婆帶你去市集挑。挑材料的眼光，比方子還要緊。']] },
      ] },
    { say: [['sunpo', '今晚的雨聲真好聽。婆婆想起那條街上的十七間茶館。'], ['sunpo', '每一間的招牌茶，婆婆到現在都還背得出來。孩子，你要不要聽？']],
      opts: [
        { t: '十七間都記得？好厲害。', aff: 1, re: [['sunpo', '記得啊。'], ['sunpo', '那些茶館都不在了，總要有個人記得它們賣過什麼。']] },
        { t: '要，婆婆一間一間說。', aff: 3, re: [['sunpo', '那得從街頭說起。第一間賣桂花烏龍，老闆娘笑起來有兩個酒窩。'], ['sunpo', '……一路說到街尾，最後一間最小，賣的是一壺春。']] },
        { t: '都關門了，記著也沒用。', aff: -3, re: [['sunpo', '沒用是沒用，可是好聽啊。'], ['sunpo', '你聽這個：「半日閒」的菊花茶，「老地方」的六安瓜片。……你看，你也跟著咽口水嘍。']] },
      ] },
    { say: [['sunpo', '孩子，婆婆有個小心願，說出來你別笑。'], ['sunpo', '大堂靠窗那個角落，能不能擺四張小桌子，給想喝茶的人坐？一壺春當年，就只有四張桌子。']],
      alt: [
        { when: () => After171.done('sunpo'),   // v198：後話裡四張小桌已經擺好了
          say: [['sunpo', '孩子，靠窗那四張小桌，今天又坐滿了。'], ['sunpo', '有個老人家喝完茶不肯走，坐到打烊，還在跟婆婆說他年輕時候的事。']],
          opts: [
            { t: '一碗才一文錢，坐那麼久。', aff: -3, re: [['sunpo', '……茶館嘛，本來就是給人坐的。'], ['sunpo', '你嫌他坐得久，婆婆下回叫他早一點來就是了。']] },
            { t: '他都說了些什麼？', aff: 1, re: [['sunpo', '說他在礦坑裡挖到過一塊金子，比拳頭還大。'], ['sunpo', '說了三遍，一遍比一遍大。婆婆也不戳破他。']] },
            { t: '讓他坐，我晚一點關門。', aff: 3, re: [['sunpo', '好，好。晚一點關，他就能多喝一碗。'], ['sunpo', '他還硬要再付一文錢，婆婆就收嘍。']] },
          ] },
        { when: () => !!ER.f('spSignHung'),   // v198：一壺春的招牌已經掛在側門了
          opts: [
            { t: '那裡擺酒桌比較賺。', aff: -3, re: [['sunpo', '……是啊，酒桌比較賺。'], ['sunpo', '婆婆隨口說說，你別放在心上。']] },
            { t: '四張桌子夠嗎？', aff: 1, re: [['sunpo', '夠嘍。桌子一多，就聽不清楚客人說話了。'], ['sunpo', '茶館是讓人說話的地方，不是讓人擠的地方。']] },
            { t: '好，把側門那塊招牌也移進來。', aff: 3, re: [['sunpo', '不用移，不用移。招牌掛在門口，才喊得到人。'], ['sunpo', '……你幫婆婆把桌子擦一擦就好。']] },
          ] },
      ],
      opts: [
        { t: '那裡擺酒桌比較賺。', aff: -3, re: [['sunpo', '喝酒的人一桌坐一個時辰，喝茶的人一桌坐一天，是比不上。'], ['sunpo', '不過喝茶的人不會吐。乖孫，上個月那塊地板，是誰刷的呀？']] },
        { t: '四張桌子夠嗎？', aff: 1, re: [['sunpo', '夠嘍。桌子一多，就聽不清楚客人說話了。'], ['sunpo', '茶館是讓人說話的地方，不是讓人擠的地方。']] },
        { t: '好，再掛一塊一壺春的牌子。', aff: 3, re: [['sunpo', '哎喲……牌子就不用了，那麼張揚。'], ['sunpo', '……好吧，小小一塊就好。字要寫端正，不然婆婆看了會想拿下來重寫。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['sunpo', '孩子，來，幫婆婆梳個頭。'], ['sunpo', '婆婆的手舉不高嘍，後面那一綹老是梳不到。']],
      opts: [
        { t: '我手笨，扯痛了別怪我。', aff: -3, re: [['sunpo', '扯痛了，婆婆就喊。'], ['sunpo', '……哎喲！你看，喊了吧。慢一點，婆婆的頭髮比你的算盤還難弄。']] },
        { t: '好，婆婆坐好，我慢慢梳。', aff: 3, re: [['sunpo', '哎喲，輕一點，輕一點……對，就這樣。'], ['sunpo', '婆婆小時候，也是這樣給我娘梳頭的。一梳就是好多年嘍。']] },
        { t: '要不要我幫您盤個髻？', aff: 1, re: [['sunpo', '你會盤髻？'], ['sunpo', '……盤得歪七扭八。不過婆婆喜歡，明天就這樣出門。']] },
      ] },
    { say: [['sunpo', '孩子，婆婆今天想教你做一樣茶點。'], ['sunpo', '就是你爹跟你叔父小時候最愛偷的芝麻酥。他們偷了那麼多回，從來不知道是怎麼做的。']],
      opts: [
        { t: '真的有那麼好吃嗎？', aff: 1, re: [['sunpo', '好吃到兩個小子天天來偷。'], ['sunpo', '你做做看就知道。婆婆只說一遍，記好嘍。']] },
        { t: '好，學會了做給婆婆吃。', aff: 3, re: [['sunpo', '哎喲，這孩子。'], ['sunpo', '先把芝麻炒香，炒到會跳就好，別炒焦了。……做好了，第一塊也放窗台上吧。']] },
        { t: '偷來的比較好吃吧。', aff: -3, re: [['sunpo', '喲，你跟你爹說一樣的話。'], ['sunpo', '……婆婆當年就是被這句話氣笑的。來，先洗手。']] },
      ] },
    { say: [['sunpo', '孩子，婆婆昨晚夢到我家那口子了。'], ['sunpo', '他還是年輕時的樣子，站在門口問婆婆，茶泡好了沒。']],
      opts: [
        { t: '夢都是假的，婆婆別難過。', aff: -3, re: [['sunpo', '婆婆知道是假的。'], ['sunpo', '……可是假的也好。孩子，有些夢，婆婆捨不得醒。']] },
        { t: '婆婆一定很想他吧。', aff: 1, re: [['sunpo', '想啊。想了那麼多年，想成習慣嘍。'], ['sunpo', '不過現在想起來，心裡不苦了。這間店吵吵鬧鬧的，苦不起來。']] },
        { t: '婆婆怎麼回答他？', aff: 3, re: [['sunpo', '婆婆說，泡好了，只是你回來晚了。'], ['sunpo', '……他笑了笑，說看到婆婆身邊有個乖孫，就放心了。夢就醒了。']] },
      ] },
    { say: [['sunpo', '孩子，把腳伸出來。'], ['narr', '孫婆婆從袖子裡拿出一雙鞋墊，上面用紅線繡著兩朵小小的梅花。'], ['sunpo', '你一天到晚站著，鞋底薄，腳會痛。婆婆給你納了一雙。']],
      opts: [
        { t: '婆婆眼睛不好，還熬夜繡？', aff: 1, re: [['sunpo', '沒熬夜，一天繡一點。'], ['sunpo', '……好啦，最後幾針是點燈繡的。你別告訴別人。']] },
        { t: '梅花會不會太花俏？', aff: -3, re: [['sunpo', '花俏？踩在腳底下，誰看得到。'], ['sunpo', '……婆婆就是想讓你走路的時候，知道有人惦記著。']] },
        { t: '繡得真好，我捨不得踩。', aff: 3, re: [['sunpo', '捨不得踩，婆婆就白納嘍。'], ['sunpo', '踩壞了婆婆再納。只要你穿著，婆婆就高興。']] },
      ] },
    { say: [['sunpo', '乖孫，婆婆今天在街口跟幾個老姊妹喝茶。'], ['sunpo', '婆婆說，我家乖孫是這條街上最好的掌櫃。她們不信，婆婆就跟她們吵了一下午。']],
      opts: [
        { t: '那我得更努力，不能讓婆婆輸。', aff: 3, re: [['sunpo', '哎喲，說得好。'], ['sunpo', '下回婆婆帶她們來吃飯，你就照平常那樣做。平常那樣，就夠她們服氣嘍。']] },
        { t: '婆婆別為了我跟人吵啦。', aff: -3, re: [['sunpo', '喲，婆婆想吵就吵。'], ['sunpo', '這輩子替別人勸了那麼多架，難得替自家孩子吵一回，你就讓婆婆吵吧。']] },
        { t: '吵贏了嗎？', aff: 1, re: [['sunpo', '吵到一半茶涼了，大家就散了。'], ['sunpo', '不過婆婆最後那一句說得最大聲，就算婆婆贏。']] },
      ] },
  ],
  haire: [
    { say: [['haire', '{P}，名冊最後一行那幾個字，我今天又拿出來看了。'], ['haire', '「阿螺，已上岸。」寫得有點歪，因為那天我的手一直在抖。']],
      opts: [
        { t: '歪一點好，看得出是妳自己寫的。', aff: 1, re: [['haire', '嗯。名冊上別人的名字，我都寫得很正。'], ['haire', '只有這一行是寫給我自己的，所以歪一點也沒關係。']] },
        { t: '阿螺，今晚吃飽了沒？', aff: 3, re: [['haire', '……吃飽了。'], ['haire', '上一個這樣問我的人，是我娘。'], ['haire', '你再叫一次。我想記住，這個名字從你嘴裡說出來是什麼聲音。']] },
        { t: '那本名冊，還留著做什麼？', aff: -3, re: [['haire', '……留著，才不會忘。'], ['haire', '岸上的人，忘得比較快。']] },
      ],
      love: { say: [['haire', '{P}，名冊最後一行，我想再添幾個字。'], ['haire', '「阿螺，已上岸」的後面，我想寫「有人等」。可是我還沒決定，要不要把你的名字也寫上去。']],
        opts: [
          { t: '寫吧，字歪也沒關係。', aff: 3, re: [['haire', '好。那你握著我的手寫。'], ['haire', '這樣寫歪了，就是我們兩個一起寫歪的。']] },
          { t: '名冊不是記救起來的人嗎？', aff: -3, re: [['haire', '……是。你說得對，你不是我救起來的。'], ['haire', '是你把我接上岸的。那我另外找一張紙寫好了。']] },
          { t: '不急，想好了再寫。', aff: 1, re: [['haire', '嗯，我很會等。'], ['haire', '不過這一次，我不想等太久。']] },
        ] } },
    { say: [['haire', '{P}，今天沒有船靠岸，可是我想煮燈塔上的那碗粥。'], ['haire', '以前只有船平安靠岸那天，我才會煮。今天是客棧平安打烊，這樣算不算？']],
      opts: [
        { t: '算。我們每天都平安打烊。', aff: 3, re: [['haire', '那我每天都要煮了。'], ['haire', '……冰鱈很貴。那就隔一天煮一次。']] },
        { t: '打烊有什麼好慶祝的？', aff: -3, re: [['haire', '燈塔上能慶祝的事很少，所以我很會找。'], ['haire', '昨天我慶祝了一件事，門口的石階修好了。你沒有發現而已。']] },
        { t: '算吧，正好我也餓了。', aff: 1, re: [['haire', '好。冰鱈我會切得細細的。'], ['haire', '粥要煮淡一點。燈塔上的鹽很難得，我一直省慣了。']] },
      ],
      love: { say: [['haire', '{P}，以前只有船平安靠岸，我才煮那碗冰鱈粥。'], ['haire', '現在每天晚上看你從櫃檯走回來，我都想煮一碗。這樣會不會太多了？']],
        opts: [
          { t: '天天吃粥，會膩吧。', aff: -3, re: [['haire', '那我明天切一點薑絲進去，後天放蔥。'], ['haire', '……等你全部都吃膩了，再跟我說。']] },
          { t: '那就隔一天煮一次。', aff: 1, re: [['haire', '好，隔一天。'], ['haire', '沒煮粥的那一天，我就坐在灶房等你回來。']] },
          { t: '不多。我每天都會平安回來。', aff: 3, re: [['haire', '嗯。'], ['haire', '那我每天都煮，你每天都要回來喝。說好了。']] },
        ] } },
    { say: [['haire', '今晚有個住店的孩子一直哭，不肯睡。'], ['haire', '我唱了我娘教我的那首歌，他聽到第三句就睡著了。']],
      opts: [
        { t: '孩子的爹娘一定很感激妳。', aff: 1, re: [['haire', '嗯，他們說明天要多住一晚。'], ['haire', '說是想再聽一次。我說好，可是只唱給孩子聽。']] },
        { t: '半夜唱歌，不怕吵到別人？', aff: -3, re: [['haire', '……我唱得很小聲。'], ['haire', '不過你說得對。下次我抱著孩子去後院唱。']] },
        { t: '妳也教我唱，好不好？', aff: 3, re: [['haire', '好。可是你要唱得很小聲。'], ['haire', '這是哄人睡覺的歌，唱太大聲，孩子會被你嚇醒。']] },
      ],
      love: { say: [['haire', '今晚有個孩子哭著不肯睡，我唱了我娘教的那首歌，他就睡著了。'], ['haire', '{P}，你以後要是睡不著，也可以來敲我的門。這首歌，我只唱給孩子和你聽。']],
        opts: [
          { t: '孩子的爹娘一定很感激妳。', aff: 1, re: [['haire', '嗯，他們說明天要多住一晚，想再聽一次。'], ['haire', '我說好。……不過先說好，唱完孩子那一遍，第二遍是你的。']] },
          { t: '半夜唱歌，不怕吵到別人？', aff: -3, re: [['haire', '……我唱得很小聲。'], ['haire', '不過你說得對。下次我抱著孩子去後院唱。']] },
          { t: '我現在就睡不著。', aff: 3, re: [['haire', '……你剛才還在打哈欠。'], ['haire', '好，坐過來。']] },
        ] } },
    { say: [['haire', '{P}，你今天笑了十一次。'], ['haire', '三次是對著客人，八次是在灶房跟大家說話的時候。我沒有數錯。']],
      opts: [
        { t: '妳連這個都數？', aff: 1, re: [['haire', '嗯，我什麼都數。'], ['haire', '樓梯我早就數完了。你比較難數，一下子就跑到灶房去了。']] },
        { t: '那妳呢？今天笑了幾次？', aff: 3, re: [['haire', '我沒有數自己的。'], ['haire', '……明天換你幫我數。數錯了也沒關係。']] },
        { t: '別數了，怪不自在的。', aff: -3, re: [['haire', '好，我不數了。'], ['haire', '可是我還是會看。這個你管不了。']] },
      ],
      love: { say: [['haire', '{P}，你今天笑了十一次，有四次是對著我。'], ['haire', '剩下的七次，我也都看到了。我沒有數錯。']] } },
    { say: [['haire', '今天有個年輕的船工來住店，問我是不是那個守燈的海若。'], ['haire', '他說，他爺爺的名字在我的名冊上。']],
      opts: [
        { t: '妳把那一頁找給他看了嗎？', aff: 3, re: [['haire', '找了。他爺爺上岸的時候，手裡還抓著一根船槳。'], ['haire', '他看了很久，說要抄下來，帶回去給他爹看。']] },
        { t: '那麼久的事，他記錯了吧。', aff: -3, re: [['haire', '沒有記錯。'], ['haire', '歸墟吞掉了很多東西，可是名冊上的名字，我一個都沒有忘。']] },
        { t: '妳的名冊越來越有名了。', aff: 1, re: [['haire', '嗯。可是我不想它太有名。'], ['haire', '太有名了，就會有人來找不在上面的名字。']] },
      ],
      love: { say: [['haire', '今天有個船工說，他爺爺的名字在我的名冊上。'], ['haire', '我找那一頁給他看的時候，忽然很想讓你也看看。那些年，好像也可以說給人聽了。']],
        opts: [
          { t: '我聽著，妳說。', aff: 1, re: [['haire', '嗯。那先說這一個。'], ['haire', '他爺爺上岸的時候，手裡還抓著一根船槳，怎麼都不肯放。']] },
          { t: '四千多個人，我記不住吧。', aff: -3, re: [['haire', '……不用記住。'], ['haire', '我只是想有人陪我看。記名字的事，我來就好。']] },
          { t: '那妳從第一頁開始說給我聽。', aff: 3, re: [['haire', '第一頁是我自己，你已經知道了。'], ['haire', '那就從第二頁開始。四千多個人，你不嫌長，我就一個晚上說一頁。']] },
        ] } },
    { say: [['haire', '{P}，今晚的風從東邊來，帶著一點鹹味。'], ['haire', '燈塔現在沒有人點燈了。我剛才走到路口回頭看，我們門口這一盞，從東邊應該也看得到。']],
      opts: [
        { t: '海上的事，跟客棧沒關係了。', aff: -3, re: [['haire', '有關係。我的燈在這裡。'], ['haire', '船要是看得見，就會往這裡來。']] },
        { t: '那我們把門口的燈點亮一點。', aff: 3, re: [['haire', '嗯。今晚我多添一點油。'], ['haire', '燈油錢從我的工錢裡扣。……你不用搖頭，我已經決定了。']] },
        { t: '妳想回去看看嗎？', aff: 1, re: [['haire', '想看一眼。可是不想住回去。'], ['haire', '看一眼就回來。這裡才是要回來的地方。']] },
      ],
      love: { say: [['haire', '{P}，今晚的風從東邊來，帶著一點鹹味。你有沒有聞到？'], ['haire', '在塔上的時候，這個味道一來，我就會往你客棧的方向看。……剛才我又往外看了，看了一下才想起來，你就在這裡。']],
        opts: [
          { t: '以後換我陪妳看東邊。', aff: 3, re: [['haire', '好。'], ['haire', '你看東邊，我看你。兩邊都有人看著，就不會漏掉什麼了。']] },
          { t: '我只聞到灶房的油煙。', aff: -3, re: [['haire', '……是嗎。'], ['haire', '那我明天再問你一次。']] },
          { t: '聞到了。妳想燈塔了？', aff: 1, re: [['haire', '想一點點。'], ['haire', '可是只要你在這裡，我就不會走。']] },
        ] } },
    { say: [['haire', '{P}，我今天自己燉了一鍋鮮魚豆腐湯。'], ['haire', '可是喝起來跟你煮的不一樣，跟那艘船上的也不一樣。']],
      opts: [
        { t: '每個人煮的味道本來就不同。', aff: 1, re: [['haire', '嗯。所以那艘船上的味道，以後只有我記得。'], ['haire', '我會好好記著。']] },
        { t: '妳是不是忘了放鹽？', aff: -3, re: [['haire', '放了。放了三次。'], ['haire', '……我只是想說它不一樣，你不用替它找毛病。']] },
        { t: '明天我們一起煮，看差在哪。', aff: 3, re: [['haire', '好。你放什麼，我就記什麼。'], ['haire', '我記得住四千多個人的名字，記一道湯應該不難。']] },
      ],
      love: { say: [['haire', '{P}，我照你教的燉了鮮魚豆腐湯，可是喝起來總是差一點。'], ['haire', '我想了很久。可能是因為煮湯的時候，你不在旁邊。']],
        opts: [
          { t: '那下次我站在旁邊看妳煮。', aff: 3, re: [['haire', '好。你不用幫忙，站著就好。'], ['haire', '……站近一點。']] },
          { t: '差的那一點，是火候吧。', aff: 1, re: [['haire', '也許是火候。'], ['haire', '那下次你顧火，我顧湯。這樣兩樣都不差了。']] },
          { t: '是不是鹽放太多了？', aff: -3, re: [['haire', '……鹽放得剛好。'], ['haire', '我在說的不是鹽。']] },
        ] } },
    { say: [['haire', '以前有一年，你在屋頂上睡著了，後來著涼了三天。'], ['haire', '今晚風很大。{P}，你不要在屋頂坐太久。']],
      opts: [
        { t: '那妳陪我坐一下就下去。', aff: 3, re: [['haire', '好，就一下。'], ['haire', '我數到一百，你就要下去。……我會數得慢一點。']] },
        { t: '知道了，我多穿一件。', aff: 1, re: [['haire', '嗯。那一年的你，也說要多穿一件，結果沒有穿。'], ['haire', '所以我拿來了。'], ['narr', '她把一直抱在手上的外衣遞了過來。']] },
        { t: '妳一直記著這種事，不累嗎？', aff: -3, re: [['haire', '會累。'], ['haire', '可是我不記，就沒有人記得了。']] },
      ],
      love: { say: [['haire', '以前有一年，你在屋頂上睡著，著涼了三天。那時候我在塔上，什麼都做不了。'], ['haire', '今晚我在這裡。你要是在屋頂睡著，我會把你搖醒。']] } },
    { say: [['haire', '今天我在表演台上唱到一半，有個客人哭了。'], ['haire', '他說他是跑船的，聽了想家。我不知道該不該停下來。']],
      opts: [
        { t: '客人哭了，生意會不好吧。', aff: -3, re: [['haire', '他沒有走，還多叫了一壺酒。'], ['haire', '{P}，有些人是來這裡哭的。']] },
        { t: '下次唱輕快一點的？', aff: 1, re: [['haire', '我只會唱漁歌。'], ['haire', '漁歌都是在等人回家的歌，輕快不起來。']] },
        { t: '妳沒停吧？他需要聽完。', aff: 3, re: [['haire', '沒有停，我唱完了。'], ['haire', '他後來吃了兩碗飯，說明天一早就搭船回家。']] },
      ],
      love: { say: [['haire', '今天我唱到一半，有個跑船的客人哭了。'], ['haire', '唱完以後，我一直往櫃檯看。你低著頭，沒有抬起來。']],
        opts: [
          { t: '那時候在算帳，對不起。', aff: 1, re: [['haire', '嗯，帳要算。'], ['haire', '下次我要唱之前，先咳一聲。']] },
          { t: '我有聽。最後一句妳唱得很輕。', aff: 3, re: [['haire', '最後一句，本來就是要唱輕一點的。'], ['haire', '……那下次唱的時候，我就不看客人了。']] },
          { t: '唱歌的時候看我做什麼？', aff: -3, re: [['haire', '……沒做什麼。'], ['haire', '只是想知道，有沒有人在等我唱完。']] },
        ] } },
    { say: [['haire', '{P}，今天我去市集，回來晚了。'], ['haire', '走到巷口，看見門口的燈已經點起來了。是誰點的？']],
      opts: [
        { t: '應該是夥計順手點的吧。', aff: 1, re: [['haire', '順手也好。'], ['haire', '我在巷口就看見了，所以沒有走錯路。']] },
        { t: '我點的。等妳回來才熄。', aff: 3, re: [['haire', '……嗯。'], ['haire', '三百年都是我替別人點燈。今天是第一次，有人替我點。']] },
        { t: '燈是點給客人的，不是給妳。', aff: -3, re: [['haire', '……也是。'], ['haire', '可是走到巷口的時候，我還是把它當成在等我。']] },
      ],
      love: { say: [['haire', '{P}，今天我從市集回來晚了。走到巷口，看見門口那兩盞燈都亮著。'], ['haire', '我本來走得很慢，看到以後就跑起來了。……袋子裡的蛋破了兩顆。']],
        opts: [
          { t: '下次晚了，我去巷口接妳。', aff: 3, re: [['haire', '好。'], ['haire', '那我就不急著走快了。走慢一點，你就可以多走幾步來接我。']] },
          { t: '那兩盞燈每晚都會點啊。', aff: -3, re: [['haire', '那你明天特地點一次。'], ['haire', '我會故意晚一點回來。']] },
          { t: '天黑路滑，下次早點回來。', aff: 1, re: [['haire', '嗯，我記著。'], ['haire', '你說這句話的樣子，跟我以前叮嚀船工的時候一模一樣。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['haire', '{P}，我今晚在屋頂上，把鎮上的燈看了一遍。'], ['haire', '熄得最晚的是渡口那一盞。我以為有船還沒回來，就坐在上面等，等到它熄了才下來。']],
      opts: [
        { t: '渡口那盞，是有人在補網吧。', aff: 1, re: [['haire', '補網？那我就放心了。'], ['haire', '他那盞燈一直閃，燈芯剪得太短了。明天我拿一點油過去。']] },
        { t: '別人家的燈，妳管它做什麼。', aff: -3, re: [['haire', '看習慣了。'], ['haire', '你房裡那一盞我也看。昨天過了三更才熄。']] },
        { t: '下次我陪妳，等到它熄為止。', aff: 3, re: [['haire', '好。你帶毯子，我帶熱茶。'], ['haire', '……它要是一整晚都不熄，我們怎麼辦？']] },
      ],
      love: { say: [['haire', '{P}，我今晚在屋頂上，把鎮上的燈看了一遍。'], ['haire', '看到一半就看不下去了。因為我一直轉過頭，看你有沒有睡著。']],
        opts: [
          { t: '那換我看燈，妳看我就好。', aff: 3, re: [['haire', '好。你看燈，我看你。'], ['haire', '……你漏看了一盞。沒關係，我不會說。']] },
          { t: '那剩下一半，明天再看。', aff: 1, re: [['haire', '明天也看不完。'], ['haire', '後天大概也是。你坐遠一點，也許就看得完了。……不要坐太遠。']] },
          { t: '我有那麼好看嗎？', aff: -3, re: [['haire', '……你說呢。'], ['haire', '我不回答。我要繼續看燈了。']] },
        ] } },
    { say: [['haire', '{P}，後院晒菜的那張網破了，我補好了。'], ['haire', '補網我很會。以前每次有漁網被浪打上燈塔，我都會補好掛著，等人回來拿。']],
      opts: [
        { t: '破網換新的就好了吧？', aff: -3, re: [['haire', '可以換。'], ['haire', '……可是補好的網，比新的還牢。我拉給你看。']] },
        { t: '妳打的結好整齊。', aff: 3, re: [['haire', '嗯。這是漁家的結，越拉越緊。'], ['haire', '你想學的話，我教你。一個晚上就會。']] },
        { t: '那以後客棧的網都交給妳。', aff: 1, re: [['haire', '好。'], ['haire', '不過灶房的蒸籠布我不太會。那個不是網。']] },
      ],
      love: { say: [['haire', '{P}，後院的網破了，我補好了。補到最後，我在旁邊多打了一個小結。'], ['haire', '那是我自己的記號，意思是「這張網有人在等它回來」。']],
        opts: [
          { t: '一張網，也要有人等？', aff: 1, re: [['haire', '要。'], ['haire', '漁網出海會被浪捲走。有人等，才捨得回來。']] },
          { t: '那個結，我以為是打錯了。', aff: -3, re: [['haire', '那我再打一個，打大一點。'], ['haire', '大到你不會看錯。……就是晒蘿蔔乾的時候，可能會卡住一兩根。']] },
          { t: '那妳也教我，我打一個給妳。', aff: 3, re: [['haire', '打在哪裡？'], ['haire', '……打在我的髮帶上吧。這樣每天都帶著。']] },
        ] } },
    { say: [['haire', '{P}，今晚起霧了。'], ['haire', '以前霧大的晚上，我會在燈塔上敲銅盆，讓船聽聲音找方向。']],
      opts: [
        { t: '那今晚，我陪妳在門口站一下。', aff: 3, re: [['haire', '好。'], ['haire', '其實這裡的霧不大。可是有人陪著站，霧就沒那麼冷。']] },
        { t: '客棧這裡，不用敲盆吧。', aff: 1, re: [['haire', '不用。'], ['haire', '可是我的手一碰到霧，還是會想去找盆。']] },
        { t: '霧裡敲盆，不會吵到人嗎？', aff: -3, re: [['haire', '會吵到。'], ['haire', '所以海上的人都很感謝那個吵。……這裡的人，大概不會。']] },
      ],
      love: { say: [['haire', '{P}，今晚起霧了，跟那天晚上一樣。'], ['haire', '那天我在門口點燈，回頭看你。現在想起來，手心還會出汗。']],
        opts: [
          { t: '那天妳說了什麼？我太緊張忘了。', aff: -3, re: [['haire', '……你忘了？'], ['haire', '那我再說一次。不過今天霧太大，你要站近一點才聽得到。']] },
          { t: '我那天也是，只是妳沒看到。', aff: 3, re: [['haire', '你也是？'], ['haire', '……那我們兩個那天晚上，都很笨。']] },
          { t: '那天的燈，現在還掛在門口。', aff: 1, re: [['haire', '嗯，兩盞。'], ['haire', '我每天點燈的時候，都先點你那一盞。']] },
        ] } },
    { say: [['haire', '{P}，我的頭髮打結了，梳不開。'], ['haire', '在燈塔上，海風一吹就打結，我都不管它。可是在客棧，有人會看。']],
      opts: [
        { t: '剪短一點就不會打結了。', aff: -3, re: [['haire', '剪短。'], ['haire', '……我留了三百年。你讓我想一想。']] },
        { t: '打結了也很好看啊。', aff: 1, re: [['haire', '那我明天也不梳了。'], ['haire', '……還是要梳，阿蓮會唸。']] },
        { t: '我幫妳慢慢梳開。', aff: 3, re: [['haire', '好。你慢一點。'], ['haire', '……從髮尾開始梳，才不會痛。這是我娘說的。']] },
      ],
      love: { say: [['haire', '{P}，我的頭髮打結了，梳不開。'], ['haire', '我躲在房裡梳了半個時辰，本來不想讓你看到的。']] } },
    { say: [['haire', '{P}，我在想，以後想去看一次沒有漩渦的海。'], ['haire', '我守了三百年的海，每天都在轉。我想看一次平平的、什麼都不會被捲走的海。']],
      opts: [
        { t: '平平的海，會不會很無聊？', aff: 1, re: [['haire', '也許會。'], ['haire', '可是我想無聊一次看看。']] },
        { t: '等客棧不忙，我們一起去看。', aff: 3, re: [['haire', '好。那我先把要帶的東西數好。'], ['haire', '……要帶幾雙鞋呢？']] },
        { t: '海不都一樣嗎？', aff: -3, re: [['haire', '……不一樣。'], ['haire', '等你看過會轉的海，就知道了。']] },
      ],
      love: { say: [['haire', '{P}，我想去看一次沒有漩渦的海。'], ['haire', '我守了三百年會轉的海。以後，我想跟你一起坐在平平的海邊，什麼都不用守。']],
        opts: [
          { t: '我會暈船耶。', aff: -3, re: [['haire', '我們不坐船。'], ['haire', '坐在岸上看就好。……你暈岸嗎？']] },
          { t: '好。那天妳不用點燈。', aff: 3, re: [['haire', '不用點燈。'], ['haire', '……那我要先練習，看著天黑也不緊張。']] },
          { t: '要帶幾天的乾糧呢？', aff: 1, re: [['haire', '我已經數過了，七天。'], ['haire', '到了第八天，你就會開始擔心客棧了。']] },
        ] } },
  ],
  mohui: [
    { say: [['mohui', '{P}，我今天照鏡子，發現我右邊的眉毛比左邊高一點。'], ['mohui', '以前照不出自己，不知道。現在知道了，就一直想把它壓下來。']],
      opts: [
        { t: '鏡子是左右反的，搞不好是左邊。', aff: 1, re: [['mohui', '{P}，這種事你不用提醒鏡子。'], ['mohui', '不過……你說得對。我明天換一面鏡子再看一次。']] },
        { t: '不用壓，那就是你的樣子。', aff: 3, re: [['mohui', '我的樣子。'], ['mohui', '這四個字，我還要多聽幾次才會習慣。']] },
        { t: '反正也沒人在看你的眉毛。', aff: -3, re: [['mohui', '嗯。'], ['mohui', '我照了幾百年的人，才剛開始照自己。你讓我多看幾眼。']] },
      ],
      love: { say: [['mohui', '{P}，我今天照鏡子，發現我看你的時候，眉毛會往上抬一點。'], ['mohui', '以前照不出自己，不知道。現在知道了，有點不好意思。']],
        opts: [
          { t: '我也是，你沒發現而已。', aff: 3, re: [['mohui', '我發現了。'], ['mohui', '鏡子什麼都看得到。我只是想聽你自己說。']] },
          { t: '大概是燈太暗，看錯了。', aff: -3, re: [['mohui', '鏡子不會看錯。'], ['mohui', '……算了，我明天在亮一點的地方再照一次。']] },
          { t: '抬一點有什麼關係。', aff: 1, re: [['mohui', '客人會看到。今天就有一位問我，是不是遇到熟人了。'], ['mohui', '我跟他說，是。']] },
        ] } },
    { say: [['mohui', '{P}，灶房還剩一點麵，跟兩顆蛋。'], ['mohui', '要不要我煮那碗麵？這次不是要你往前走，只是宵夜。']],
      opts: [
        { t: '好啊，蛋要半熟的。', aff: 1, re: [['mohui', '半熟的，好。'], ['mohui', '你先去坐，灶上的火我顧著。']] },
        { t: '那碗麵，聽了就沒胃口。', aff: -3, re: [['mohui', '……也是。'], ['mohui', '那碗麵是跟著不好的事一起來的。我去切一盤水果好了。']] },
        { t: '你也煮一碗給自己吧。', aff: 3, re: [['mohui', '給我自己？'], ['mohui', '那碗麵我看溫掌櫃吃了九百九十九次，自己一口也沒吃過。'], ['mohui', '……好。今天煮兩碗，蛋你一顆，我一顆。']] },
      ],
      love: { say: [['mohui', '{P}，今晚我想煮那碗麵。'], ['mohui', '以前那是溫掌櫃回頭之前吃的。我想改一下，改成我們兩個每往前走一步，就一起吃一碗。']],
        opts: [
          { t: '那今天往前走了哪一步？', aff: 3, re: [['mohui', '今天你出門前，回頭跟我說了一聲「我走了」。'], ['mohui', '……所以今天這一碗，多放一顆蛋。']] },
          { t: '一步一碗，會吃胖吧。', aff: -3, re: [['mohui', '……會胖嗎。'], ['mohui', '那我們走慢一點好了。']] },
          { t: '好，我去擺碗筷。', aff: 1, re: [['mohui', '嗯，兩副。'], ['mohui', '這碗麵我煮過很多次，都只煮一碗。今天要學煮兩碗。']] },
        ] } },
    { say: [['mohui', '{P}，贖回來的那個鏡匣，我今天上了一層油。'], ['mohui', '匣子角上有一道刮痕，是被人搬來搬去的時候撞的。我本來想把它磨平。']],
      opts: [
        { t: '留著吧，那是它陪你走過的路。', aff: 3, re: [['mohui', '嗯，那就留著。'], ['mohui', '以後它要是再多一道，我希望是在這間客棧裡撞的。']] },
        { t: '磨平也好，看起來新一點。', aff: 1, re: [['mohui', '新的不一定好。'], ['mohui', '不過你說得也對。我只磨邊角，刮痕留著。']] },
        { t: '一個舊匣子，那麼寶貝做什麼。', aff: -3, re: [['mohui', '它裝過我。'], ['mohui', '你要是被裝在匣子裡很多年，也會寶貝那個匣子。']] },
      ],
      love: { say: [['mohui', '{P}，贖回來的那個鏡匣，我想拿來裝別的東西。'], ['mohui', '裝你寫給我的字條。雖然到現在只有一張，是叫我去買醋的。']],
        opts: [
          { t: '那張字條你還留著？', aff: 1, re: [['mohui', '留著。'], ['mohui', '字有點醜，可是是你寫的。「醋，一斤」，我每天都看一次。']] },
          { t: '那我以後多寫幾張給你。', aff: 3, re: [['mohui', '好。'], ['mohui', '不要每張都叫我買醋。……不過買醋的，我也會收好。']] },
          { t: '裝字條？太浪費了吧。', aff: -3, re: [['mohui', '這個匣子以前裝的是我，很重。'], ['mohui', '裝字條就很輕，搖一搖還會沙沙響。我喜歡這個聲音。']] },
        ] } },
    { say: [['mohui', '{P}，你今天早上照鏡子，沒有嘆氣。'], ['mohui', '櫃檯後面那面鏡子很高興，一整個早上都特別亮。']],
      opts: [
        { t: '鏡子高不高興，我管不著。', aff: -3, re: [['mohui', '好，那我叫它明天自己生悶氣。'], ['mohui', '不過它生氣的時候，會把你照得胖一點。']] },
        { t: '前陣子嘆氣，是怕這間店撐不下去。', aff: 1, re: [['mohui', '我知道。你嘆氣的時候，手都按在帳本上。'], ['mohui', '那本帳我現在也看得懂了。下次要嘆氣，你先拿來給我看。']] },
        { t: '因為有人每天提醒我啊。', aff: 3, re: [['mohui', '是我。'], ['mohui', '那我明天也提醒。提醒到你忘記要怎麼嘆氣為止。']] },
      ],
      love: { say: [['mohui', '{P}，你今天早上照鏡子，沒有嘆氣，還笑了一下。'], ['mohui', '……是不是因為我站在你後面？']],
        opts: [
          { t: '大概是昨晚睡得好。', aff: 1, re: [['mohui', '嗯，睡得好也很重要。'], ['mohui', '那今晚我早一點催你去睡。']] },
          { t: '是啊，鏡子裡有兩個人。', aff: 3, re: [['mohui', '那你明天早上，也要從這邊下樓。'], ['mohui', '我會先把鏡子擦好，在後面等你。']] },
          { t: '你想太多了。', aff: -3, re: [['mohui', '是嗎。'], ['mohui', '鏡子不會想太多。……可是我已經不只是一面鏡子了。']] },
        ] } },
    { say: [['mohui', '今天有位客人跟我說，他後悔沒去送他爹最後一程。'], ['mohui', '我照我說過的，勸他回頭看一眼就好。他看了，然後哭了。']],
      opts: [
        { t: '你陪他坐了很久吧？', aff: 1, re: [['mohui', '坐了一壺茶的時間。'], ['mohui', '我替他倒茶，他每喝一口，就多說一點。']] },
        { t: '哭出來也好，他會往前走的。', aff: 3, re: [['mohui', '嗯。他走的時候，腳步比進門的時候輕。'], ['mohui', '走到門口，他又回來問我，這附近哪裡有賣香燭。']] },
        { t: '客人的家務事，別管太多。', aff: -3, re: [['mohui', '……嗯。'], ['mohui', '溫掌櫃的家務事，以前也沒有人管。所以他一個人對著鏡子，求了九百九十九次。']] },
      ],
      love: { say: [['mohui', '今天有位客人說，他後悔沒去送他爹。我勸他明天就去墳前坐一坐。'], ['mohui', '說完我才想到，鏡子合起來以後，我已經沒辦法把日子倒回去了。……這件事，我居然忘了怕。']],
        opts: [
          { t: '倒回去也沒什麼不好啊。', aff: -3, re: [['mohui', '有不好。'], ['mohui', '我倒了九百九十九次，沒有一次比較好。']] },
          { t: '為什麼不怕了？', aff: 1, re: [['mohui', '因為我想要的，都在今天。'], ['mohui', '今天的櫃檯、今天的客人，還有今天的你。']] },
          { t: '後悔的時候，我們一起往前走。', aff: 3, re: [['mohui', '這句話，比那碗麵還管用。'], ['mohui', '不過麵還是要煮。你剛才說到一半，肚子叫了。']] },
        ] } },
    { say: [['mohui', '{P}，我今天第一次吃完了一整碗紅豆湯。'], ['mohui', '以前我只看別人吃。原來甜的東西吃到最後一口，會捨不得。']],
      opts: [
        { t: '那明天我再煮一碗給你。', aff: 3, re: [['mohui', '一碗就好。'], ['mohui', '吃太多碗，最後一口就不珍貴了。……不過兩碗應該還可以。']] },
        { t: '一碗紅豆湯，有什麼好捨不得。', aff: -3, re: [['mohui', '你天天吃得到，所以不覺得。'], ['mohui', '我是看了幾百年別人吃東西，今天才吃到的。']] },
        { t: '鏡子也嚐得出甜啊？', aff: 1, re: [['mohui', '嚐得出來。'], ['mohui', '自從照得出自己以後，好像什麼味道都嚐得比較清楚了。']] },
      ],
      love: { say: [['mohui', '{P}，你碗裡最後一口紅豆湯，可以給我嗎？'], ['mohui', '我發現甜的東西，最後一口最好吃。你的那一口，又比我的好吃。']],
        opts: [
          { t: '鍋裡還有，自己去盛。', aff: -3, re: [['mohui', '鍋裡的，不是你碗裡的。'], ['mohui', '……算了。']] },
          { t: '給你。以後最後一口都給你。', aff: 3, re: [['mohui', '不用都給我。'], ['mohui', '一人一半。這樣我們兩個都吃得到最好吃的那一口。']] },
          { t: '那你自己的最後一口呢？', aff: 1, re: [['mohui', '吃掉了。'], ['mohui', '我是鏡子，什麼東西都想要兩份。這是老毛病。']] },
        ] } },
    { say: [['mohui', '{P}，我那撮鬢角，今天又翹起來了。'], ['mohui', '我用水壓、用髮油抹，都壓不下去。鏡子都在笑我。']],
      opts: [
        { t: '翹著也很好看啊。', aff: 1, re: [['mohui', '那我就不壓了。'], ['mohui', '……可是你剛才看的時候，在笑。']] },
        { t: '鏡子成精，也在意這種事？', aff: -3, re: [['mohui', '照得出自己以後，我才知道大家每天早上都這麼辛苦。'], ['mohui', '你今天早上，也在鏡子前面站了很久。']] },
        { t: '過來，我幫你梳一下。', aff: 3, re: [['mohui', '……好。'], ['mohui', '你梳的時候不要笑。鏡子笑我就夠了。']] },
      ],
      love: { say: [['mohui', '{P}，我的鬢角又翹起來了。'], ['mohui', '今天我沒有壓它。因為你上次說，翹著的時候比較像我。']],
        opts: [
          { t: '我說過嗎？那我再說一次。', aff: 3, re: [['mohui', '嗯，你說。'], ['mohui', '……好，我聽到了。明天它翹得再高，我也不壓了。']] },
          { t: '要不要我幫你壓一壓？', aff: 1, re: [['mohui', '不用壓。'], ['mohui', '你摸一下就好。……摸一下，它就乖了。']] },
          { t: '我記得我是說像鳥窩。', aff: -3, re: [['mohui', '鳥窩裡面會有鳥。'], ['mohui', '我這裡沒有，所以不像。']] },
        ] } },
    { say: [['mohui', '{P}，鏡子合起來以後，只照得出今天。'], ['mohui', '今天我在鏡子裡看到，有個夥計在灶房偷吃了兩個包子。這件事要跟你說嗎？']],
      opts: [
        { t: '這種小事也要告狀？', aff: -3, re: [['mohui', '不是告狀。'], ['mohui', '我只是想跟你說今天的事。鏡子能說的，只剩今天了。']] },
        { t: '看到就好，不用說是誰。', aff: 3, re: [['mohui', '嗯，我本來也不打算說是誰。'], ['mohui', '以前我知道一件事卻不敢說，害了一個人。所以現在，我什麼都想跟你說。'], ['mohui', '不過兩個包子，就算了。']] },
        { t: '包子還有剩嗎？', aff: 1, re: [['mohui', '沒有了。'], ['mohui', '他吃了兩個，我吃了一個。……這件事我也跟你說了。']] },
      ],
      love: { say: [['mohui', '{P}，鏡子合起來以後，只照得出今天。'], ['mohui', '所以我每天打烊，都想跟你說一遍今天的事。這樣今天就不只有鏡子記得。']],
        opts: [
          { t: '說吧，我去泡壺茶。', aff: 1, re: [['mohui', '茶要甜一點的。'], ['mohui', '今天的事有點長，你要坐久一點。']] },
          { t: '今天的事，我也知道啊。', aff: -3, re: [['mohui', '你知道。'], ['mohui', '可是你不知道，我看到的是哪些。……算了，明天再說。']] },
          { t: '那從今天早上開始說。', aff: 3, re: [['mohui', '早上你起床的時候，頭髮翹得比我還高。'], ['mohui', '這件事鏡子看到了，我也看到了。我先說這一件。']] },
        ] } },
    { say: [['mohui', '{P}，今天有客人問我，以後想做什麼。'], ['mohui', '我答不出來。鏡子從來沒有以後。']],
      opts: [
        { t: '先把櫃檯顧好，就是以後。', aff: 1, re: [['mohui', '嗯，這個我做得到。'], ['mohui', '那明天是以後，後天也是以後。這樣算起來，我的以後很多。']] },
        { t: '那我們一起慢慢想。', aff: 3, re: [['mohui', '好。'], ['mohui', '我先想到一個。我想看這間客棧以後的樣子，看它再舊一點、再熱鬧一點。']] },
        { t: '鏡子能有什麼以後？', aff: -3, re: [['mohui', '有明天的早飯。'], ['mohui', '我剛才問過灶房了，是蔥油餅。']] },
      ],
      love: { say: [['mohui', '{P}，今天有客人問我，以後想做什麼。'], ['mohui', '我說，想看身邊這個人慢慢變老。客人愣了一下，問我是不是在說你。']],
        opts: [
          { t: '這種話別在客人面前說。', aff: -3, re: [['mohui', '……我知道了。'], ['mohui', '那我以後，只在打烊後說。']] },
          { t: '變老會長皺紋喔。', aff: 1, re: [['mohui', '鏡子看皺紋看得最多了，沒有關係。'], ['mohui', '你眼睛旁邊已經有一條很淺的，是算帳算出來的。']] },
          { t: '那你要陪我一起變老。', aff: 3, re: [['mohui', '嗯。那你要早點睡，才會老得慢一點。'], ['mohui', '今天跟客人說完以後，我躲到鏡子後面站了一下午。']] },
        ] } },
    { say: [['mohui', '{P}，後院那張空椅子，我今天搬回大堂了。'], ['mohui', '那是給溫掌櫃坐的。我想，話已經說完了，椅子也該給客人坐。']],
      opts: [
        { t: '我還以為你會一直留著。', aff: 1, re: [['mohui', '我也以為。'], ['mohui', '可是一直留著，就好像那句話一直沒說完。']] },
        { t: '一張椅子而已，搬來搬去。', aff: -3, re: [['mohui', '這一張特別重。'], ['mohui', '有一句話，我對著它練了很久，一直沒有說出口。今天搬到一半，我還放下來休息了一下。']] },
        { t: '你做得很好。椅子也會高興。', aff: 3, re: [['mohui', '椅子會高興嗎。'], ['mohui', '……那就好。今天坐它的是一個小孩，他晃著腳，坐得很開心。']] },
      ],
      love: { say: [['mohui', '{P}，後院那張空椅子，我搬回大堂了。'], ['mohui', '剛才我還是對著它說了兩句。……說到一半，夥計問我是不是在叫他。']] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['mohui', '{P}，我今天第一次在帳本上簽了自己的名字。'], ['mohui', '以前輪到我看櫃檯，我都只寫「有人」。今天寫「莫回」的時候我寫了兩次，第一次寫成反的。']],
      opts: [
        { t: '反的那一張，我留著。', aff: 3, re: [['mohui', '留著做什麼？'], ['mohui', '……也好。那張是鏡子寫的，這張是我寫的。兩張你都收著。']] },
        { t: '反過來寫，我看不太懂。', aff: -3, re: [['mohui', '對著鏡子就看得懂了。'], ['mohui', '……可是我現在不想再對著鏡子了。我重寫一張。']] },
        { t: '多寫幾次就順了。', aff: 1, re: [['mohui', '嗯。'], ['mohui', '我今天寫了二十遍，寫到第十遍才不會反過來。']] },
      ],
      love: { say: [['mohui', '{P}，我今天在帳本上簽了自己的名字，第一次寫成反的。'], ['mohui', '第二次寫對了。寫完以後，我在旁邊偷偷寫了你的名字，也是反的。']],
        opts: [
          { t: '我還以為是哪個客人亂寫。', aff: -3, re: [['mohui', '是我寫的。'], ['mohui', '下次我寫正的，寫大一點，你就不會以為是別人了。']] },
          { t: '帳本上寫別的，帳會亂吧。', aff: 1, re: [['mohui', '不會亂。'], ['mohui', '我寫在最角落，只有鏡子看得到。']] },
          { t: '那一頁撕下來給我。', aff: 3, re: [['mohui', '給你？'], ['mohui', '好。……拿去對著鏡子看，兩個名字就都正過來了。']] },
        ] } },
    { say: [['mohui', '{P}，我今天沒有擦櫃檯後面那面鏡子。'], ['mohui', '以前一天不擦，我會一直想著它。今天我忙著學算盤，等想起來，已經打烊了。']],
      opts: [
        { t: '鏡子一天不擦，也不會怎樣啦。', aff: -3, re: [['mohui', '會積灰。'], ['mohui', '……不過你說得對。一天不擦，它也還在那裡。']] },
        { t: '那明天我陪你一起擦。', aff: 3, re: [['mohui', '好。你擦左邊，我擦右邊。'], ['mohui', '……我現在分得出左右了，你不用指給我看。']] },
        { t: '算盤學得怎麼樣？', aff: 1, re: [['mohui', '會加了，還不會減。'], ['mohui', '減掉的東西，我不太喜歡。']] },
      ],
      love: { say: [['mohui', '{P}，我今天忘了擦櫃檯後面那面鏡子。'], ['mohui', '打烊了才想起來。今天我一直在看你算帳。']],
        opts: [
          { t: '鏡子會吃醋喔。', aff: 1, re: [['mohui', '會。'], ['mohui', '所以明天我會擦兩次，跟它道歉。']] },
          { t: '那明天我們一起擦。', aff: 3, re: [['mohui', '好。你擦左邊，我擦右邊。'], ['mohui', '……我現在分得出左右了，你不用指給我看。']] },
          { t: '看我算帳很無聊吧。', aff: -3, re: [['mohui', '不無聊。'], ['mohui', '……你算錯的時候會咬筆，我在等你咬。']] },
        ] } },
    { cond: () => [10, 11, 12, 1, 2].includes(State.month()), say: [['mohui', '{P}，天冷了，我的手摸起來是冰的。'], ['mohui', '客人碰到我的手都會縮一下。鏡子本來就是涼的，我改不了。']],
      opts: [
        { t: '那遞東西的時候，用托盤。', aff: 1, re: [['mohui', '好主意。……可是托盤也是涼的。'], ['mohui', '我先把它放在灶邊烤一下。']] },
        { t: '我給你縫一雙手套。', aff: 3, re: [['mohui', '戴上以後，客人就不會縮了。'], ['mohui', '不過撥算盤可能會慢一點，你不可以扣我的擦鏡布。']] },
        { t: '鏡子也怕冷啊？', aff: -3, re: [['mohui', '不怕冷。'], ['mohui', '我是怕別人冷。……算了，我端茶的時候小心一點。']] },
      ],
      love: { say: [['mohui', '{P}，天冷了，我的手摸起來是冰的。'], ['mohui', '我本來想躲遠一點。可是你剛才碰到我的手，沒有縮。']],
        opts: [
          { t: '是有一點冰，不過還好。', aff: 1, re: [['mohui', '還好就好。'], ['mohui', '那我今天，跟你多走近一步。']] },
          { t: '我是手太凍，沒感覺吧。', aff: -3, re: [['mohui', '……是嗎。'], ['mohui', '那下次你手熱的時候，再碰一次看看。']] },
          { t: '我不會縮，冰的我幫你握熱。', aff: 3, re: [['mohui', '……嗯。'], ['mohui', '握久一點。鏡子熱得慢。']] },
        ] } },
    { say: [['mohui', '{P}，我把這個月的擦鏡布，跟市集賣梳子的老闆換了一把木梳。'], ['mohui', '這是我第一次替自己挑東西。站在攤子前面，挑了很久。']],
      opts: [
        { t: '那以後擦鏡子用什麼？', aff: 1, re: [['mohui', '用舊的那塊。'], ['mohui', '鏡子不會介意。它也想看我梳好頭。']] },
        { t: '一塊布換一把梳子，你虧了。', aff: -3, re: [['mohui', '虧就虧。'], ['mohui', '擦鏡布我每個月都有，梳子是我第一次想要的東西。']] },
        { t: '換得好，梳子很適合你。', aff: 3, re: [['mohui', '攤子的老闆也這樣說。'], ['mohui', '可是他對每個客人都這樣說，所以我回來再問你一次。']] },
      ],
      love: { say: [['mohui', '{P}，我把這個月的擦鏡布，跟市集賣梳子的老闆換了一把木梳。'], ['mohui', '我第一次替自己挑東西。挑的時候一直在想，你會不會喜歡我用它梳頭的樣子。']] } },
    { say: [['mohui', '{P}，前幾天我們去市集，我一次都沒有回頭。'], ['mohui', '走到一半想看你有沒有跟上，結果你一直在我旁邊。原來一起走，就不用回頭。']],
      opts: [
        { t: '我還以為你在生氣，才不回頭。', aff: -3, re: [['mohui', '我沒有生氣，我只是在練習。'], ['mohui', '你走得比較快，我還以為是你在生氣。']] },
        { t: '以後也這樣，我一直在旁邊。', aff: 3, re: [['mohui', '嗯。'], ['mohui', '那我就專心往前看了。']] },
        { t: '你走得好快，我差點跟不上。', aff: 1, re: [['mohui', '對不起。'], ['mohui', '第一次走得那麼順，忘了慢下來。下次我數著你的腳步走。']] },
      ],
      love: { say: [['mohui', '{P}，前幾天去市集，我一次都沒有回頭。'], ['mohui', '因為你的手一直在我手裡。不用回頭，也知道你在。']],
        opts: [
          { t: '那以後出門，都牽著。', aff: 3, re: [['mohui', '那我右手留給你，左手拿東西。'], ['mohui', '……是右手沒錯吧？我現在應該分得出來了。']] },
          { t: '我是怕你又撞到人才牽的。', aff: -3, re: [['mohui', '那我明天故意撞一下。'], ['mohui', '你就會再牽了。']] },
          { t: '人那麼多，牽著才不會走散。', aff: 1, re: [['mohui', '嗯，是為了不走散。'], ['mohui', '……也不完全是。']] },
        ] } },
  ],
  tiangu: [
    { say: [['tiangu', '少掌櫃，我給你的那張紅紙，你收在哪裡了？'], ['tiangu', '灶房又是油又是水，我越想越不放心。']],
      opts: [
        { t: '夾在帳本最裡面那頁。', aff: 3, re: [['tiangu', '嘻嘻，也好。你天天算帳，天天都會看到「多放一勺糖」。'], ['tiangu', '不准寫成「多放一勺鹽」喔。你的字，糖跟鹽長得很像。']] },
        { t: '壓在枕頭底下。', aff: 1, re: [['tiangu', '你睡覺流口水，把字糊了怎麼辦！'], ['tiangu', '……好啦，至少不是放在灶台邊。']] },
        { t: '好像……放在灶台邊？', aff: -3, re: [['tiangu', '你現在就去給我找出來，找不到今晚別睡！']] },
      ] },
    { say: [['tiangu', '少掌櫃，這碗銀耳湯你喝喝看。'], ['tiangu', '要老實說喔，說客套話的人今晚洗碗。']],
      opts: [
        { t: '好喝，跟平常一樣好喝。', aff: 1, re: [['tiangu', '跟平常一樣，那就是沒進步嘛。'], ['tiangu', '下次要講出哪裡不好，聽到沒有？']] },
        { t: '銀耳燉得好，冰糖多了一點。', aff: 3, re: [['tiangu', '嘻嘻，對嘛，就是要這樣講！'], ['tiangu', '我自己嚐也覺得甜過頭，就等你說出來。明天少放半塊。']] },
        { t: '妳熬的都好喝，不用問我。', aff: -3, re: [['tiangu', '又來了。'], ['tiangu', '鎮上的人也都這樣說。我聽了好幾年，聽到自己都嚐不出味道了。']] },
      ] },
    { say: [['tiangu', '少掌櫃，我手上燙了一個泡。'], ['tiangu', '今晚那口銅鍋……給你刷。']],
      opts: [
        { t: '好，要刷到多亮？', aff: 1, re: [['tiangu', '刷到照得出你的臉！'], ['tiangu', '鍋底那行字輕一點喔，那是我娘的名字，不准刷花。']] },
        { t: '叫跑堂刷就好了吧。', aff: -3, re: [['tiangu', '不行，這口鍋只有自己人可以碰。'], ['tiangu', '上次跑堂拿鐵刷去刷，我追著他跑了三圈。所以，你來。']] },
        { t: '先給我看手，鍋等一下刷。', aff: 3, re: [['tiangu', '小泡而已啦，大驚小怪。'], ['tiangu', '……好啦，給你看。看完就去刷鍋喔，順著鍋底那行字繞圈刷。']] },
      ] },
    { say: [['tiangu', '少掌櫃，明天一早我去渡口放那一碗。'], ['tiangu', '天還是黑的，你要不要來提燈籠？']],
      opts: [
        { t: '我留下來看灶上的綠豆湯。', aff: 1, re: [['tiangu', '嘻嘻，記得喔，火要小，滾了就抽一根柴出來。'], ['tiangu', '我回來要是看到你在打瞌睡，就罰你喝一碗沒放糖的。']] },
        { t: '好，燈籠我來提。', aff: 3, re: [['tiangu', '嘻嘻，那你走前面。'], ['tiangu', '阿渡看到燈，就知道我們來了。']] },
        { t: '都十年了，還要天天去？', aff: -3, re: [['tiangu', '要啊，天天去。'], ['tiangu', '你也不是只有過年才吃飯吧？……火幫我看好，焦了我就拿你去熬。']] },
      ] },
    { say: [['tiangu', '少掌櫃，今天有個客人在大堂說，雲來客棧的菜不如以前了。'], ['tiangu', '我勺子都舉起來了，是跑堂硬把我拉回灶房的。']],
      opts: [
        { t: '客人說兩句，妳也太衝了。', aff: -3, re: [['tiangu', '我說過的，誰敢說雲來客棧一句不是，我第一個敲他。'], ['tiangu', '你再幫他說話，你就是第二個！']] },
        { t: '他說哪道菜？我明天改。', aff: 3, re: [['tiangu', '……你都不生氣喔？'], ['tiangu', '嘻嘻，好啦，我去問清楚是哪道。你改菜，我改甜品，看他下次還說什麼！']] },
        { t: '還好有人拉住妳。', aff: 1, re: [['tiangu', '拉住了，我也瞪了他一整頓飯！'], ['tiangu', '他結帳結得特別快，嘻嘻。']] },
      ] },
    { say: [['tiangu', '少掌櫃，我想了一整天。'], ['tiangu', '我們結拜了，那我到底算姊，還是算妹啊？']],
      opts: [
        { t: '抽籤決定？', aff: 1, re: [['tiangu', '先說好喔，抽到妹我可不認。'], ['tiangu', '籤我來做。……你看，都寫「姊」，很公平吧？']] },
        { t: '看誰比較成熟，那就是我。', aff: -3, re: [['tiangu', '你說誰不成熟！'], ['tiangu', '哼，那以後你的糖水自己熬。']] },
        { t: '妳熬了十年紅豆，當然是姊。', aff: 3, re: [['tiangu', '嘻嘻，算你會講話！'], ['tiangu', '那以後姊姊罩你。誰欺負你，跟我說。']] },
      ] },
    { say: [['tiangu', '今天有個小孩把糖水打翻了，哭得整條街都聽得到。'], ['tiangu', '我本來要跟他說「不准哭，哭了糖水會變鹹」，話到嘴邊又吞回去了。']],
      opts: [
        { t: '那妳跟他說了什麼？', aff: 1, re: [['tiangu', '我說想哭就哭，鹹了我再給他一碗。'], ['tiangu', '他哭完喝了兩碗，嘻嘻。']] },
        { t: '小孩子哭一下就好，不用理。', aff: -3, re: [['tiangu', '你怎麼可以這樣講！哭的時候沒有人理，是很難受的耶。'], ['tiangu', '我蹲在旁邊等他哭完，再給他一碗新的。……腿好痠。你扶我一下。']] },
        { t: '妳是不是想起我那天說的話？', aff: 3, re: [['tiangu', '……你記得喔？'], ['tiangu', '嘻嘻，對啦，我偷學的。我跟他說想哭就哭，鹹了我再給他一碗。']] },
      ] },
    { say: [['tiangu', '少掌櫃，灶房門口那塊招牌，「雲來分號」的漆被蒸氣燻掉了。'], ['tiangu', '我想重新描一遍，可是我的字好醜喔。']],
      opts: [
        { t: '妳自己刻的字，妳自己描最好。', aff: 3, re: [['tiangu', '……醜也沒關係喔？'], ['tiangu', '嘻嘻，好啦，醜也是我的字。那你幫我扶梯子。']] },
        { t: '好啊，我來寫。', aff: 1, re: [['tiangu', '真的？'], ['tiangu', '……等等，你的字也沒比我好看多少嘛。']] },
        { t: '字那麼歪，乾脆換一塊新的。', aff: -3, re: [['tiangu', '那是我從渡口扛過來的招牌耶！誰都不准換！'], ['tiangu', '你去拿筆，你寫。寫歪了，明天就換你被掛在門口！']] },
      ] },
    { say: [['tiangu', '少掌櫃，過來過來，鍋裡的紅豆快好了。'], ['tiangu', '我考你，什麼時候才算起沙？']],
      opts: [
        { t: '用勺子壓一壓不是比較快？', aff: -3, re: [['tiangu', '壓？'], ['tiangu', '我十五歲那年就是這樣偷懶，被我娘一口吐掉。……你今晚的碗全包了。']] },
        { t: '看起來糊糊的就是了吧？', aff: 1, re: [['tiangu', '糊糊的那叫焦了啦！'], ['tiangu', '你看，要這樣舀起來，慢慢滑下去，看不到一顆整的豆子才算。']] },
        { t: '等豆子自己裂開，不能用勺子壓。', aff: 3, re: [['tiangu', '嘻嘻，你記得我娘那句話！'], ['tiangu', '好，以後我不在灶前的時候，這鍋就交給你。']] },
      ] },
    { say: [['tiangu', '少掌櫃，我問你喔。'], ['tiangu', '等我老了，勺子都握不住了，那張方子你要交給誰？']],
      opts: [
        { t: '交給一個肯老實說難吃的人。', aff: 3, re: [['tiangu', '……你學得真快。'], ['tiangu', '嘻嘻，對，就是要交給那種人。我會把方子給你，也是因為你敢說實話。']] },
        { t: '妳才幾歲，現在想這個太早了。', aff: 1, re: [['tiangu', '我娘也以為還早，結果手腕說壞就壞了。'], ['tiangu', '所以我才要早一點問嘛。']] },
        { t: '誰出價高就賣給誰。', aff: -3, re: [['tiangu', '賣？'], ['tiangu', '哼！你敢賣，我就天天站在你床頭，拿勺子敲你。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['tiangu', '少掌櫃，你那碗桂花芋泥，我又少放了半勺糖。'], ['tiangu', '你喝得出來嗎？']],
      opts: [
        { t: '有嗎？跟上次差不多。', aff: 1, re: [['tiangu', '差了半勺耶！'], ['tiangu', '你的舌頭要練一練了。明天我做兩碗讓你比。']] },
        { t: '喝得出來，剛剛好。', aff: 3, re: [['tiangu', '嘻嘻，我就知道！'], ['tiangu', '全店只有你那碗是這個甜度，別跟別人說喔。']] },
        { t: '乾脆不要放糖好了。', aff: -3, re: [['tiangu', '不放糖那叫芋頭泥啦！'], ['tiangu', '……哼，你就是想看我氣到跳腳。']] },
      ] },
    { say: [['tiangu', '少掌櫃，我發現我最近很愛哭耶。'], ['tiangu', '切洋蔥哭，聽說書的講到一半也哭。']],
      opts: [
        { t: '想哭就哭，糖水鹹了我喝。', aff: 3, re: [['tiangu', '……又來了。'], ['tiangu', '嘻嘻，你每次都這樣說，害我更想哭了。']] },
        { t: '說書的講到哪一段？', aff: 1, re: [['tiangu', '講到兩兄弟分家，哥哥把最好的田讓給弟弟。'], ['tiangu', '我哭得比旁邊的大叔還大聲，好丟臉喔。']] },
        { t: '妳是不是哪裡不舒服？', aff: -3, re: [['tiangu', '才不是生病啦！'], ['tiangu', '……喂，你不要去找大夫！我只是眼睛流水，不用扎針！']] },
      ] },
    { say: [['tiangu', '少掌櫃，我想做一道新的甜湯，名字叫「雲來」。'], ['tiangu', '可是我想不出來，雲來是什麼味道。']],
      opts: [
        { t: '放點桂花，聞起來就像了。', aff: 1, re: [['tiangu', '……嗯，好像不錯。'], ['tiangu', '不過桂花一勺不夠，太淡了。兩勺！你去摘，我在這裡等。']] },
        { t: '雲來就是……雲的味道？', aff: -3, re: [['tiangu', '雲哪有味道啦！'], ['tiangu', '你再想一個，想不出來今晚不准睡。']] },
        { t: '熱鬧、有點吵，喝完會想再來。', aff: 3, re: [['tiangu', '嘻嘻，那就是要甜裡帶一點辣嗎？'], ['tiangu', '好，我明天熬給你試。你要老實說喔。']] },
      ] },
    { say: [['tiangu', '少掌櫃，以後每天的第二碗，都是你的。'], ['tiangu', '第一碗是誰的，你知道的。']],
      opts: [
        { t: '那第三碗給誰？', aff: -3, re: [['tiangu', '你好貪心耶！第三碗賣錢啦。'], ['tiangu', '……你要付錢的話，也可以給你。']] },
        { t: '好，第二碗我天天來拿。', aff: 3, re: [['tiangu', '嘻嘻，說好了喔。'], ['tiangu', '晚來一刻，我就自己喝掉。']] },
        { t: '第二碗，不用多放那一勺吧？', aff: 1, re: [['tiangu', '你記得喔？'], ['tiangu', '對，你那碗不用多放。你又不嫌不夠甜。']] },
      ] },
    { say: [['tiangu', '少掌櫃，銅鍋的底越刷越薄了。'], ['tiangu', '鍋匠說，再刷幾年就要補。']],
      alt: [{ when: () => After171.done('tiangu'),   // v198：後話裡鍋底破過、從裡面補好了
        say: [['tiangu', '少掌櫃，今天我倒紅豆，忘記鍋子裡面多了一塊。'], ['tiangu', '嚇我一跳，還以為鍋子又破了。']],
        opts: [
          { t: '補得很牢，我也看過了。', aff: 3, re: [['tiangu', '你也有去看喔？'], ['tiangu', '嘻嘻，那就好。我還以為只有我每天都要摸它一下。']] },
          { t: '那一塊會不會比較容易焦？', aff: 1, re: [['tiangu', '不會啦，老鍋匠補得很平。'], ['tiangu', '是我自己攪到那邊，手會慢一點。']] },
          { t: '換一口新鍋不就好了。', aff: -3, re: [['tiangu', '換新鍋？'], ['tiangu', '……這口是我娘自己存錢打的。你再說一次，我就不給你喝糖水。']] },
        ] }],
      opts: [
        { t: '補的時候，我陪妳在旁邊盯著。', aff: 3, re: [['tiangu', '嘻嘻，對，要盯著。'], ['tiangu', '誰敢把鍋底那行字補掉，我就跟他拚命。']] },
        { t: '那以後刷輕一點？', aff: 1, re: [['tiangu', '不行，刷不亮我睡不著。'], ['tiangu', '……好啦，我試試看輕一點。']] },
        { t: '薄一點，傳熱不是比較快？', aff: -3, re: [['tiangu', '你是在安慰我，還是在研究鍋啦！'], ['tiangu', '……哼，不過好像真的有比較快。']] },
      ] },
  ],
  hailao: [
    { say: [['hailao', '{P}！後院那具舵輪，老子今晚上了一遍桐油！'], ['hailao', '來，你握握看。']],
      opts: [
        { t: '握它做什麼，又不會開船。', aff: 1, re: [['hailao', '船不在，手也要記得！'], ['hailao', '老子每晚握一下，免得手生了。']] },
        { t: '好。左滿舵是往哪邊轉？', aff: 3, re: [['hailao', '哈哈哈！往左！這還用問！'], ['hailao', '手放這裡，握穩了。浪打過來的時候，舵不能從你手裡跑掉。']] },
        { t: '那東西擋路，搬去柴房吧。', aff: -3, re: [['hailao', '那是老子的舵。你要搬，先把老子一起搬走！'], ['hailao', '搬啊！老子站著不動，讓你搬！']] },
      ] },
    { say: [['hailao', '{P}，老子把那七塊木牌拿出來擦了。'], ['hailao', '豆子那塊的邊角最圓。以前在艙房裡，我每晚都要摸它一下才睡得著。']],
      opts: [
        { t: '我陪你一起擦。', aff: 3, re: [['hailao', '……好。'], ['hailao', '你擦三塊，老子擦三塊。豆子那塊，老子自己來。']] },
        { t: '擦那個做什麼，人又回不來。', aff: -3, re: [['hailao', '……老子知道回不來。'], ['hailao', '就是因為回不來，才要擦。']] },
        { t: '擦得很亮了。', aff: 1, re: [['hailao', '嗯，七塊都擦了，一塊都沒漏。'], ['hailao', '少擦一塊，那個弟兄會說老子偏心。']] },
      ] },
    { say: [['hailao', '{P}，伸手！老子教你打一個水手結！']],
      opts: [
        { t: '打結誰不會？', aff: 1, re: [['hailao', '你那叫打死結！'], ['hailao', '要解的時候怎麼辦？拿刀割啊？哈哈哈！']] },
        { t: '我手笨，學不會的。', aff: -3, re: [['hailao', '老子十歲上船的時候，手比你笨十倍！第一個結，把自己的手跟船帆綁在一起了！'], ['hailao', '來，繩子拿著。學不會，今晚就不准吃飯。……好啦，吃完再學。']] },
        { t: '好，學會了拿去綁晾衣繩。', aff: 3, re: [['hailao', '哈哈哈！好！這個結越拉越緊，大風也吹不開！'], ['hailao', '綁好了，以後起大風，後院的東西一件都不會飛走。']] },
      ] },
    { say: [['hailao', '{P}，老子說過，破浪號上永遠有你一個鋪位。'], ['hailao', '哪天客棧閒下來，老子帶你出海，睡一晚試試！']],
      opts: [
        { t: '海上那麼危險，我才不去。', aff: -3, re: [['hailao', '……你說得對。老子比誰都知道海上危險。'], ['hailao', '所以才要老子帶著你去啊。別人帶，老子還不准呢！']] },
        { t: '好，我先跟你學怎麼不暈船。', aff: 3, re: [['hailao', '哈哈哈！暈船學不來的，吐幾次就好了！'], ['hailao', '放心，你吐的時候，老子幫你拍背。把兄弟就是這樣。']] },
        { t: '客棧哪有閒下來的時候？', aff: 1, re: [['hailao', '也是……'], ['hailao', '那就等你老了！鋪位老子替你留著，又不會跑。']] },
      ] },
    { say: [['hailao', '{P}，你有沒有發現，老子最近嗓門小了？'], ['hailao', '今天還有客人問老子是不是病了。']],
      opts: [
        { t: '發現了。最近睡得比較好吧？', aff: 3, re: [['hailao', '你看得出來啊。'], ['hailao', '後院那個舵在，老子躺下就睡著了。昨晚連隔壁失火……沒有失火，老子只是打個比方！']] },
        { t: '小一點好，以前吵死了。', aff: -3, re: [['hailao', '行！那老子以後就一直小聲。'], ['hailao', '（小聲）少掌櫃，灶房的湯滾出來了。……你看，沒聽到吧？']] },
        { t: '大聲小聲都是你。', aff: 1, re: [['hailao', '哈哈哈！這話老子愛聽！'], ['hailao', '不過明天開店那一聲，老子還是要喊大聲。']] },
      ] },
    { say: [['hailao', '{P}，你殺魚的樣子，老子看了三天，今天實在忍不住了。']],
      opts: [
        { t: '我是掌櫃，殺魚交給灶房就好。', aff: -3, re: [['hailao', '掌櫃就不用殺魚？'], ['hailao', '老子當船老大的時候，船上的魚都是老子殺的。哼。']] },
        { t: '魚死了就好，怎麼殺不都一樣？', aff: 1, re: [['hailao', '刀一慢，魚肉就不鮮了！'], ['hailao', '明天你殺，老子在旁邊盯著。盯到你做夢都在刮魚鱗！']] },
        { t: '那你教我，從哪裡下刀？', aff: 3, re: [['hailao', '哈哈哈！好！拿條魚來！'], ['hailao', '從這裡，順著肚子一刀到底，別停。……對！這一刀像樣了！']] },
      ] },
    { say: [['hailao', '{P}，大副那老媽子又來信了，問老子是不是在岸上吃胖了。'], ['hailao', '你幫老子回一封。']],
      opts: [
        { t: '你念，我寫，最後你自己簽名。', aff: 3, re: [['hailao', '哈哈哈！好！簽名老子會！'], ['hailao', '「海大潮」三個字，老子練了好幾年，寫得比你還有力！']] },
        { t: '就寫胖了，岸上的飯好吃。', aff: 1, re: [['hailao', '這樣寫，那老媽子又要回三頁紙來念老子！'], ['hailao', '……不過岸上的飯是真的好吃。照寫吧。']] },
        { t: '你自己寫，我很忙。', aff: -3, re: [['hailao', '行，老子自己寫。'], ['hailao', '就寫「沒胖」兩個字。……「胖」怎麼寫？算了，老子畫一個瘦的。']] },
      ] },
    { say: [['hailao', '{P}！來！跟老子掰手腕！'], ['hailao', '輸的人明天一早去河邊挑水！']],
      opts: [
        { t: '你先讓我一隻手。', aff: 1, re: [['hailao', '讓一隻手，你拿什麼掰？用腳啊？哈哈哈！'], ['hailao', '好啦，老子只用三分力。']] },
        { t: '來！我兩隻手一起上！', aff: 3, re: [['narr', '你兩隻手都用上了，臉漲得通紅，海老大的手腕還是一動也不動。'], ['hailao', '哈哈哈！好！輸了也不賴皮，夠格當老子的把兄弟！'], ['hailao', '明天老子陪你去挑，一人一擔！']] },
        { t: '你就只剩一身蠻力了。', aff: -3, re: [['hailao', '老子這身蠻力，是在船上一桶一桶扛出來的！'], ['hailao', '你有腦袋是吧？好，老子讓你用兩隻手，再加一個腦袋。來！']] },
      ] },
    { say: [['hailao', '{P}，外頭起風了。'], ['hailao', '以前颳這種風，老子會一個人上屋頂站一整夜。今晚不想上去了。']],
      opts: [
        { t: '這點風也怕？你不是天不怕地不怕？', aff: -3, re: [['hailao', '哼，老子天不怕地不怕。'], ['hailao', '……你先別走。你把那壺酒留下，再把你自己也留下。喝完一壺再走。']] },
        { t: '那我去熱一壺酒，陪你坐。', aff: 3, re: [['hailao', '……好。'], ['hailao', '有人在旁邊說話，風聲就不那麼像那一年了。']] },
        { t: '放心，屋頂不會被掀掉的。', aff: 1, re: [['hailao', '老子知道。'], ['hailao', '老子怕的不是屋頂。']] },
      ] },
    { say: [['hailao', '{P}，破浪號下回靠岸，全船的兔崽子都要來吃一頓！'], ['hailao', '老子說過要請客的，你得幫老子張羅。']],
      alt: [{ when: () => After171.done('hailao'),   // v198：後話裡全船已經來吃過一頓了
        say: [['hailao', '{P}，大副又來信了！說破浪號下回靠岸，全船還要再來吃一頓！'], ['hailao', '上回那一鍋湯，兔崽子們刮得比甲板還乾淨，還說沒吃飽！']],
        opts: [
          { t: '二十幾張嘴，灶房會被吃垮。', aff: -3, re: [['hailao', '吃垮？'], ['hailao', '……哼。老子叫他們自己帶魚來，總行了吧。']] },
          { t: '這次還打八折嗎？', aff: 1, re: [['hailao', '廢話！老子說過的話，哪有改的！'], ['hailao', '……你要是肯打七五折，老子也不攔你。']] },
          { t: '來啊，桌子我先併好。', aff: 3, re: [['hailao', '哈哈哈！好！這回多併兩張！'], ['hailao', '湯還是老子親手煮。……那七碗，照樣先盛。']] },
        ] }],
      opts: [
        { t: '一整船人？你付得起嗎？', aff: -3, re: [['hailao', '付不起？'], ['hailao', '哼。老子拳頭換來的錢，請弟兄們吃一頓還是夠的。']] },
        { t: '八折那件事，你還記得啊？', aff: 1, re: [['hailao', '當然記得！老子說過的話，一句都不會忘！'], ['hailao', '……打個八五折也行。那幫兔崽子，一個人要吃三個人的份。']] },
        { t: '交給我，菜單你來點。', aff: 3, re: [['hailao', '哈哈哈！好！第一道就是魚湯，老子親自煮！'], ['hailao', '放心，只放半把鹽。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['hailao', '{P}，下回給弟兄們熬七碗湯，老子想改個規矩。'], ['hailao', '多擺一只碗。第八碗，給你喝。']],
      opts: [
        { t: '好，我陪你念名字。', aff: 3, re: [['hailao', '……好。'], ['hailao', '念到豆子的時候，你別看老子的臉。']] },
        { t: '湯要辣一點嗎？', aff: 1, re: [['hailao', '辣！船上的湯就是要辣到流眼淚。'], ['hailao', '流了眼淚，也分不出是辣的還是別的。']] },
        { t: '第八碗給我，會不會不吉利？', aff: -3, re: [['hailao', '哈哈……傻子，那一碗是給活人喝的。'], ['hailao', '他們七個在海底喝，你在這裡喝。喝大聲一點，他們才聽得到。']] },
      ] },
    { say: [['hailao', '{P}，豆苗那小子託人帶話，說他學會掌帆了。']],
      opts: [
        { t: '掌帆很難嗎？', aff: -3, re: [['hailao', '難！'], ['hailao', '你這旱鴨子上去，帆還沒拉起來，人先飛出去！哈哈哈！']] },
        { t: '下次他來，讓他在客棧住幾天。', aff: 1, re: [['hailao', '哈哈哈！好！'], ['hailao', '老子順便教他打拳，免得在船上被人欺負。']] },
        { t: '豆子要是知道，一定很高興。', aff: 3, re: [['hailao', '……嗯。'], ['hailao', '今晚老子多喝一碗，替豆子喝的。你陪老子喝。']] },
      ] },
    { say: [['hailao', '{P}，教老子打拳的老船長說過，拳頭是用來護著人的。'], ['hailao', '老子想教你兩招。']],
      opts: [
        { t: '我學拳，你學算帳？', aff: 1, re: [['hailao', '行！一招換一頁帳本！'], ['hailao', '先說好，老子一頁帳要看三天，你一招也要給老子練三天！']] },
        { t: '好，教我怎麼護著客棧的人。', aff: 3, re: [['hailao', '哈哈哈！就是這個意思！'], ['hailao', '站穩了，拳頭別往外甩，收回來護在胸口。']] },
        { t: '學會了，我跟你打一架。', aff: -3, re: [['hailao', '跟老子打？哈哈哈！'], ['hailao', '等你練個十年再說！']] },
      ] },
    { say: [['hailao', '{P}，今晚的風帶著一點鹹味，你聞到沒有？'], ['hailao', '桃溪離海那麼遠，大概是老子想多了。']],
      opts: [
        { t: '想回海上看看了？', aff: 3, re: [['hailao', '……有一點。不過老子不走。'], ['hailao', '要走也是去一趟就回來。老子說過，不讓人在碼頭上等。']] },
        { t: '你是不是喝多了？', aff: -3, re: [['hailao', '老子才喝兩罈！'], ['hailao', '……好啦，三罈。']] },
        { t: '那是灶房在醃鹹魚吧。', aff: 1, re: [['hailao', '哈哈哈！還真是！'], ['hailao', '……老子剛才還差點感動了。']] },
      ] },
    { say: [['hailao', '{P}，大副寄來一桶東海的魚，說是修船那筆錢的利息！']],
      opts: [
        { t: '利息就一桶魚？', aff: 1, re: [['hailao', '哈！你比放印子錢的還兇！'], ['hailao', '那老子再去河裡抓一簍，給你湊滿！']] },
        { t: '魚帶了這麼遠，還新鮮嗎？', aff: -3, re: [['hailao', '哪裡不新鮮？你聞聞！'], ['hailao', '……好吧，有一點點味道了。拿去醃，醃了也好吃！']] },
        { t: '今晚就煮，大家一起吃。', aff: 3, re: [['hailao', '哈哈哈！好！老子掌勺！'], ['hailao', '東海的魚，就要用東海的煮法。你們等著吃！']] },
      ] },
  ],
  zhongwan: [
    { say: [['zhongwan', '{P}，我今天報完五更，沒有回房睡。'], ['zhongwan', '我坐在屋頂上等，第一次看到了天亮。東邊先變成灰的，然後才變紅。']],
      opts: [
        { t: '很漂亮吧？', aff: 1, re: [['zhongwan', '漂亮。'], ['zhongwan', '可是太亮了，我一直流眼淚。下次我要瞇著眼睛看。']] },
        { t: '報完更就該睡，熬夜傷身。', aff: -3, re: [['zhongwan', '……嗯。'], ['zhongwan', '可是我等了很久很久，才等到這一次。']] },
        { t: '下次叫我，我陪妳一起等。', aff: 3, re: [['zhongwan', '可是你要睡覺。'], ['zhongwan', '……那我在你窗外搖一下鈴。只搖一下。']] },
      ],
      love: { say: [['zhongwan', '{P}，我今天報完五更，坐在屋頂上看了天亮。'], ['zhongwan', '看到一半，我很想去敲你的窗。可是你睡得很熟，我捨不得。']] } },
    { say: [['zhongwan', '{P}，我牆上的正字，今天剛好畫滿一面牆了。'], ['zhongwan', '我要換到另一面牆，還是畫小一點？']],
      opts: [
        { t: '換一面吧，客棧的牆夠妳畫。', aff: 3, re: [['zhongwan', '夠我畫。'], ['zhongwan', '那我從窗邊那一面開始。那一面早上會有太陽照進來。']] },
        { t: '要不要改用本子記？', aff: 1, re: [['zhongwan', '本子可以帶著走。好。'], ['zhongwan', '可是牆上的，我不擦掉。']] },
        { t: '畫滿整面牆，房間不就髒了？', aff: -3, re: [['zhongwan', '……對不起。'], ['zhongwan', '我明天拿抹布來擦。……只擦最小的那幾個。']] },
      ],
      love: { say: [['zhongwan', '{P}，我牆上的正字，畫滿一面牆了。'], ['zhongwan', '本來是數我在客棧住了幾天。後來我發現，其實是在數我跟你一起過了幾天。']] } },
    { say: [['zhongwan', '{P}，我今天泡茶，忘了替對面倒那一杯。'], ['zhongwan', '喝到一半才發現。……我不知道這樣是好，還是不好。']],
      opts: [
        { t: '本來就不用倒，天上又沒人。', aff: -3, re: [['zhongwan', '……我知道沒有人。'], ['zhongwan', '可是我的手會自己倒。每次都是倒完才想起來。']] },
        { t: '那下次倒給我，我坐對面。', aff: 3, re: [['zhongwan', '倒給你？'], ['zhongwan', '好。那以後對面那一杯，就不用等它涼了再倒掉。']] },
        { t: '習慣慢慢改，沒關係的。', aff: 1, re: [['zhongwan', '我沒有叫它改。'], ['zhongwan', '是今天的茶太好喝，我只想到自己那一杯。']] },
      ],
      love: { say: [['zhongwan', '{P}，我今天泡茶，對面那一杯沒有倒給仙人。'], ['zhongwan', '我倒給你了。可是你在大堂忙，等你回來，茶已經涼了。']],
        opts: [
          { t: '再熱一下就好了。', aff: 1, re: [['zhongwan', '我熱了兩次。'], ['zhongwan', '熱到第三次的時候，你就回來了。']] },
          { t: '忙的時候，別等我啦。', aff: -3, re: [['zhongwan', '……可是我想等。'], ['zhongwan', '那我下次泡好，就自己先喝。']] },
          { t: '涼了我也喝。下次早點回來。', aff: 3, re: [['zhongwan', '嗯。'], ['zhongwan', '我第一次看到有人把涼掉的茶喝光。……原來倒給人的茶，是會被喝掉的。']] },
        ] } },
    { say: [['zhongwan', '{P}，米酒還剩半罈。我想再釀一罈。'], ['zhongwan', '這一罈我想放久一點，放到明天的明天的明天，很多個明天以後。']],
      opts: [
        { t: '米酒放太久，會變酸喔。', aff: 1, re: [['zhongwan', '會變酸？'], ['zhongwan', '……我記住了。那就照規矩，四十天就開。']] },
        { t: '妳一口就醉，釀那麼多做什麼？', aff: -3, re: [['zhongwan', '是給大家喝的。'], ['zhongwan', '我只是想做一件，要等很久的事。']] },
        { t: '好，釀好了我們一起喝。', aff: 3, re: [['zhongwan', '那我要先練習喝酒。'], ['zhongwan', '上次只喝一小口就臉紅，你笑了我很久。']] },
      ],
      love: { say: [['zhongwan', '{P}，我想再釀一罈米酒，這一罈想埋在後院。'], ['zhongwan', '客人說，有人會釀一罈酒埋起來，等到很久以後的某一天，兩個人再一起打開。']],
        opts: [
          { t: '那就等我們很老的時候再開。', aff: 3, re: [['zhongwan', '那我要記好埋在哪裡。'], ['zhongwan', '我畫在牆上，畫在正字的旁邊。']] },
          { t: '埋起來，不就忘了？', aff: -3, re: [['zhongwan', '我不會忘。'], ['zhongwan', '我是更夫，每天晚上都會經過後院。我會跟它說一聲，還沒到。']] },
          { t: '好，我幫妳挖坑。', aff: 1, re: [['zhongwan', '嗯。要挖深一點。'], ['zhongwan', '挖太淺，我怕自己會忍不住偷偷打開。']] },
        ] } },
    { say: [['zhongwan', '{P}，今晚三更我報更的時候，樓上有客人回了一句「知道了」。'], ['zhongwan', '以前從來沒有人回過我。我站在走廊上，不知道接下來要說什麼。']],
      opts: [
        { t: '妳可以回他一聲「晚安」。', aff: 3, re: [['zhongwan', '晚安。'], ['zhongwan', '……我記住了。下次有人回我，我就說晚安。']] },
        { t: '客人在睡覺，別再報更了。', aff: -3, re: [['zhongwan', '……好。'], ['zhongwan', '那我去屋頂上報，報給自己聽。']] },
        { t: '他大概是被吵醒了吧。', aff: 1, re: [['zhongwan', '嗯。那我明天敲小聲一點。'], ['zhongwan', '……可是只小聲一點點。']] },
      ],
      love: { say: [['zhongwan', '{P}，今晚三更報更的時候，樓上有客人回了我一句「知道了」。'], ['zhongwan', '我第一個想到的，就是跑去跟你說。可是你睡了，我在你門口站了一下才走。']],
        opts: [
          { t: '那妳最後有回他嗎？', aff: 1, re: [['zhongwan', '沒有。'], ['zhongwan', '我只是站在走廊上，把鈴握得很緊。']] },
          { t: '下次直接敲門，我想聽。', aff: 3, re: [['zhongwan', '敲門……'], ['zhongwan', '更夫是不敲門的。可是你的門，我可以敲。']] },
          { t: '半夜站我門口，會嚇到人。', aff: -3, re: [['zhongwan', '……對不起。'], ['zhongwan', '我走路沒有聲音。下次我站遠一點。']] },
        ] } },
    { say: [['zhongwan', '{P}，雲階第一級那盞燈，不知道油燒完了沒有。'], ['zhongwan', '我今天替客棧的燈添油的時候想起它。它們用的是一樣的油。']],
      alt: [{ when: () => After171.done('zhongwan'),   // v198：後話裡那盞燈換成雷鵬的心火，不用再添油
        say: [['zhongwan', '{P}，今天沒有雲，我在屋頂上看了很久。'], ['zhongwan', '雲階最底下那盞燈，好像真的看得到。小小的一點，藍白色的。']],
        opts: [
          { t: '在哪裡？指給我看。', aff: 3, re: [['zhongwan', '那裡。山頂的左邊，再高一點點。'], ['zhongwan', '……你也看到了。那我就沒有看錯。']] },
          { t: '離那麼遠，是看錯了吧。', aff: -3, re: [['zhongwan', '……也許是看錯了。'], ['zhongwan', '可是我知道它亮著。我看錯了，它也亮著。']] },
          { t: '會不會是星星？', aff: 1, re: [['zhongwan', '星星會一閃一閃的，那盞燈不會。'], ['zhongwan', '我看了半個時辰，它一下都沒有閃。']] },
        ],
        love: { say: [['zhongwan', '{P}，今天沒有雲，雲階最底下那盞燈看得到。你陪我看一下。'], ['zhongwan', '以前我巡到那一級，都會往下看人間的燈。現在我就住在其中一盞下面。']],
          opts: [
            { t: '冷不冷？坐過來一點看。', aff: 3, re: [['zhongwan', '坐過來，就不冷了。'], ['zhongwan', '……燈很遠，你很近。這樣剛剛好。']] },
            { t: '明年秋天，老道長上山也會看到它。', aff: 1, re: [['zhongwan', '嗯。他看到燈亮著，就知道我過得很好。'], ['zhongwan', '……他不知道的是，現在有人陪我一起看。']] },
            { t: '看一下就好，明天還要開店。', aff: -3, re: [['zhongwan', '……好，看一下就好。'], ['zhongwan', '那你先去睡。我再看一會兒。']] },
          ] } }],
      opts: [
        { t: '找一天，我們一起上去添油。', aff: 3, re: [['zhongwan', '好。這次走雲階的時候，我想試試看不要踮腳。'], ['zhongwan', '油我來背，你背吃的。']] },
        { t: '反正也沒人看那盞燈了。', aff: -3, re: [['zhongwan', '我知道沒有人看。'], ['zhongwan', '可是我說過要留一盞燈給它。我答應過的事，想做到。']] },
        { t: '那種燈，燒得很慢的。', aff: 1, re: [['zhongwan', '你怎麼知道？'], ['zhongwan', '……嗯，你說慢，那就慢。這一次我先信你。']] },
      ],
      love: { say: [['zhongwan', '{P}，雲階第一級那盞燈，油大概快燒完了。'], ['zhongwan', '上去添油的時候，我想讓你看看，我以前每晚走的是哪一條路。']],
        opts: [
          { t: '好，妳走過的每一級我都想走。', aff: 3, re: [['zhongwan', '一千級。你會累。'], ['zhongwan', '……累了我們就坐下來，我報更給你聽。']] },
          { t: '一千級，我腿會斷吧。', aff: -3, re: [['zhongwan', '那我們分很多天走。'], ['zhongwan', '第一天走一百級，然後下來吃晚飯。']] },
          { t: '一千級，妳數得清楚嗎？', aff: 1, re: [['zhongwan', '數得清楚。'], ['zhongwan', '我走了很多年，一次也沒數錯。這次多一個人，我數兩遍。']] },
        ] } },
    { say: [['zhongwan', '{P}，今天客人說了一個詞，叫「想念」。'], ['zhongwan', '他說，就是人在這裡，心在別的地方。我想了一下，我好像沒有想念過誰。']],
      opts: [
        { t: '會想念天闕嗎？', aff: 1, re: [['zhongwan', '不會。天闕沒有人。'], ['zhongwan', '可是那幾只乾掉的漏壺，我偶爾會想起來。……這樣算是想念嗎？']] },
        { t: '這種詞別學，學了只會難過。', aff: -3, re: [['zhongwan', '……學了會難過嗎。'], ['zhongwan', '可是我已經學會了。那我不要用它就好。']] },
        { t: '妳出門的時候，我會想念妳。', aff: 3, re: [['zhongwan', '會嗎？'], ['zhongwan', '那我出門的時候走快一點，不要讓你想太久。']] },
      ],
      love: { say: [['zhongwan', '{P}，今天客人教我一個詞，叫「想念」。'], ['zhongwan', '我想了一下午。你在灶房、我在大堂的時候，我好像就在想念。']],
        opts: [
          { t: '我在灶房也一直往大堂看。', aff: 3, re: [['zhongwan', '真的？'], ['zhongwan', '那我們兩個都在想念。我記住了，這個詞要兩個人一起用。']] },
          { t: '隔一道門也算嗎？', aff: 1, re: [['zhongwan', '算。'], ['zhongwan', '我數過了，灶房到大堂是十七步。十七步，也是會想念的。']] },
          { t: '那麼近，用不到這個詞吧。', aff: -3, re: [['zhongwan', '那我先把它收起來。'], ['zhongwan', '等你出遠門的時候，再拿出來用。']] },
        ] } },
    { say: [['zhongwan', '{P}，我今天把小鐘擦了一遍。'], ['zhongwan', '它的鐘舌缺了一角，敲起來還是有點啞。門上的銅鈴很清脆，它卻一直啞啞的。我在想要不要修。']],
      opts: [
        { t: '找鐵匠補一補就好。', aff: 1, re: [['zhongwan', '可是補好以後，我會認不出它的聲音。'], ['zhongwan', '我再想想。']] },
        { t: '妳想讓它怎麼響，就怎麼修。', aff: 3, re: [['zhongwan', '我想讓它……'], ['zhongwan', '我想讓它還是有一點啞。那是它在天闕陪我的聲音。'], ['zhongwan', '所以不修了。謝謝你讓我自己決定。']] },
        { t: '啞掉的鐘，換一口新的吧。', aff: -3, re: [['zhongwan', '……不換。'], ['zhongwan', '它陪了我很久很久。你也不會因為誰的嗓子啞了，就把他換掉吧。']] },
      ],
      love: { say: [['zhongwan', '{P}，我今天把小鐘擦了一遍。它的鐘舌缺了一角，聲音一直有點啞。'], ['zhongwan', '可是你說過，你喜歡它啞啞的聲音。所以我不修了。']],
        opts: [
          { t: '我說過嗎？不記得了。', aff: -3, re: [['zhongwan', '……你說過。'], ['zhongwan', '在屋頂上，三更的時候。你可能是太睏了。']] },
          { t: '修不修都好，妳喜歡就好。', aff: 1, re: [['zhongwan', '我喜歡你喜歡的。'], ['zhongwan', '……這句話好像繞了一圈。']] },
          { t: '嗯，一聽到就知道是妳。', aff: 3, re: [['zhongwan', '那我以後經過你門口，就輕輕敲它一下。'], ['zhongwan', '你不用開門，也知道是我。']] },
        ] } },
    { say: [['zhongwan', '{P}，今晚我擦了十二張桌子，跟大家擦得一樣快了。'], ['zhongwan', '可是擦快了以後，我反而有點捨不得。以前擦一張桌子要很久。']],
      opts: [
        { t: '擦快一點是應該的。', aff: -3, re: [['zhongwan', '……嗯，是應該的。'], ['zhongwan', '我只是想跟你說，我學會了。']] },
        { t: '那最後一張，我們一起慢慢擦。', aff: 3, re: [['zhongwan', '好。這一張，留給明天的第一位客人。'], ['zhongwan', '……我們擦太慢了，灶房都熄火了。']] },
        { t: '擦得快，就能早點去睡。', aff: 1, re: [['zhongwan', '早點睡。'], ['zhongwan', '可是我是更夫。早睡的話，三更就沒有人報了。']] },
      ],
      love: { say: [['zhongwan', '{P}，今晚我擦桌子，跟大家一樣快了。'], ['zhongwan', '多出來的時間，我就站在櫃檯旁邊看你算帳。你算錯了兩次。']],
        opts: [
          { t: '妳看出錯在哪裡了嗎？', aff: 1, re: [['zhongwan', '看出來了，第三行跟第七行。'], ['zhongwan', '我沒有說，因為想看你自己發現。']] },
          { t: '因為妳站在旁邊，我分心了。', aff: 3, re: [['zhongwan', '……是因為我嗎？'], ['zhongwan', '那我明天站遠一點。……只站遠一點點。']] },
          { t: '別在旁邊數我錯幾次。', aff: -3, re: [['zhongwan', '我沒有數出聲音。'], ['zhongwan', '……好。我明天去後院擦椅子。']] },
        ] } },
    { say: [['zhongwan', '{P}，以前在天闕，我只要管今晚。'], ['zhongwan', '現在我每天睡前，都會想一下明天要做什麼。今天我想到第三件就睡著了。']],
      opts: [
        { t: '想到第三件就睡著，很好睡啊。', aff: 1, re: [['zhongwan', '嗯，很好睡。'], ['zhongwan', '以前我不知道，想明天的事會讓人想睡。']] },
        { t: '明天第一件事，一起吃早飯。', aff: 3, re: [['zhongwan', '好。那第一件想好了。'], ['zhongwan', '剩下的，吃完早飯再一起想。']] },
        { t: '想那麼多明天，不累嗎？', aff: -3, re: [['zhongwan', '……不累。'], ['zhongwan', '只想今晚的時候才累。今晚只有一個，明天有很多個。']] },
      ],
      love: { say: [['zhongwan', '{P}，我現在每天睡前，都會想一下明天要做什麼。'], ['zhongwan', '今天我想到的第一件事，是早上要第一個跟你說早安。']],
        opts: [
          { t: '早上我很忙，晚點再說吧。', aff: -3, re: [['zhongwan', '那我把它挪到中午。'], ['zhongwan', '中午我去灶房門口跟你說早安，你也要回我。']] },
          { t: '那第二件呢？', aff: 1, re: [['zhongwan', '第二件，是第二個跟你說早安。'], ['zhongwan', '因為第一次的時候，你可能還沒醒。']] },
          { t: '那我早點起來，等妳來說。', aff: 3, re: [['zhongwan', '等我來說？'], ['zhongwan', '那我們兩個都會起得很早。……那就一起看天亮吧。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { cond: () => [10, 11, 12, 1, 2].includes(State.month()), say: [['zhongwan', '{P}，我今天第一次覺得冷。'], ['zhongwan', '手指冰冰的，一直想往袖子裡縮。天闕上沒有冷，也沒有熱。']],
      opts: [
        { t: '冷？我覺得剛剛好啊。', aff: -3, re: [['zhongwan', '……你不冷嗎。'], ['zhongwan', '那我們兩個的冷，不太一樣。']] },
        { t: '我去給妳拿件厚衣服。', aff: 3, re: [['zhongwan', '……穿上以後，冷就跑到衣服外面了。'], ['zhongwan', '它還在那裡，可是進不來。']] },
        { t: '冷的時候，喝碗熱湯就好。', aff: 1, re: [['zhongwan', '嗯。我剛剛喝了一碗，手指就回來了。'], ['zhongwan', '……腳還沒有。我再去喝一碗。']] },
      ],
      love: { say: [['zhongwan', '{P}，我今天第一次覺得冷，手指冰冰的。'], ['zhongwan', '我想了一下，天闕上沒有冷。原來冷的時候，會很想靠近一個人。']],
        opts: [
          { t: '要不要叫灶房多生一盆火？', aff: -3, re: [['zhongwan', '火也可以。'], ['zhongwan', '……可是我說的不是火。']] },
          { t: '手給我，我幫妳搓熱。', aff: 1, re: [['zhongwan', '好。'], ['zhongwan', '……搓熱以後，可以不要放開嗎。']] },
          { t: '那靠過來吧，我這邊暖。', aff: 3, re: [['zhongwan', '……嗯。'], ['zhongwan', '我靠一點點。……再一點點。']] },
        ] } },
    { say: [['zhongwan', '{P}，今天客人說「回家」，我聽了很久。'], ['zhongwan', '以前我說「回去」，是回望更樓。現在說「回去」，是回客棧。哪一個才是回家？']],
      opts: [
        { t: '妳想回哪裡，哪裡就是家。', aff: 1, re: [['zhongwan', '我想回哪裡。'], ['zhongwan', '……那我知道了。']] },
        { t: '回客棧，就是回家。', aff: 3, re: [['zhongwan', '回客棧，就是回家。'], ['zhongwan', '我記住了。……這個詞，我會常常用。']] },
        { t: '望更樓也算吧，妳住了那麼久。', aff: -3, re: [['zhongwan', '……也算嗎。'], ['zhongwan', '那我有兩個家。可是只有一個有人等。']] },
      ],
      love: { say: [['zhongwan', '{P}，今天客人說「回家」，我聽了很久。'], ['zhongwan', '我想了一下。現在我說「回去」的時候，想到的不是客棧，是你在的地方。']],
        opts: [
          { t: '那我在灶房的時候呢？', aff: -3, re: [['zhongwan', '灶房也是。'], ['zhongwan', '……有點熱的家。']] },
          { t: '我在哪，妳就回哪。', aff: 3, re: [['zhongwan', '嗯。'], ['zhongwan', '那你不要走太遠。我走路很輕，可是不快。']] },
          { t: '那我出門的時候，家也跟著走？', aff: 1, re: [['zhongwan', '所以你出門的時候，我也要跟著走。'], ['zhongwan', '……那誰來報更？']] },
        ] } },
    { say: [['zhongwan', '{P}，我今天學會煮一道菜了，是蘿蔔湯。'], ['zhongwan', '本來是想學一道帶回天闕給仙人的。可是學會以後，我第一個想到的是你。']],
      opts: [
        { t: '那我現在就想喝。', aff: 3, re: [['zhongwan', '現在？'], ['zhongwan', '好。湯還溫著，我去端。……你要喝完，這是第一鍋。']] },
        { t: '仙人沒喝到，有點可惜吧。', aff: -3, re: [['zhongwan', '……不可惜。'], ['zhongwan', '他們不在了。我想煮給在的人喝。']] },
        { t: '蘿蔔湯簡單，又好喝。', aff: 1, re: [['zhongwan', '簡單嗎。'], ['zhongwan', '我煮了五次。第五次，阿蓮才說可以端給人喝。']] },
      ],
      love: { say: [['zhongwan', '{P}，我學會煮一道菜了，是蘿蔔湯。'], ['zhongwan', '我原本想學一道帶回天闕的菜。現在我只想學你愛吃的，每一道都學。']],
        opts: [
          { t: '我愛吃辣的，妳敢學嗎？', aff: 1, re: [['zhongwan', '敢。'], ['zhongwan', '……可是我切辣椒的時候，可能會哭。']] },
          { t: '我愛吃妳煮的，每一道。', aff: 3, re: [['zhongwan', '那我要學很多年。'], ['zhongwan', '……明天學第二道。阿蓮說，先學炒蛋。']] },
          { t: '蘿蔔湯我其實不太愛……', aff: -3, re: [['zhongwan', '……不愛嗎。'], ['zhongwan', '那我明天學別的。這一鍋，我自己喝。']] },
        ] } },
    { say: [['zhongwan', '{P}，今天門上的銅鈴，響了一百一十三次。'], ['zhongwan', '每響一次，我就抬頭看一次。有一次響了，進來的是你。']],
      opts: [
        { t: '一百多次，妳不累嗎？', aff: 1, re: [['zhongwan', '不累。'], ['zhongwan', '每一次都有人進來。以前在天闕，我敲了那麼多次，都沒有人。']] },
        { t: '那一次，妳有笑嗎？', aff: 3, re: [['zhongwan', '有。'], ['zhongwan', '我以為我沒有，可是阿蓮說我有。']] },
        { t: '那次我是去倒完餿水回來。', aff: -3, re: [['zhongwan', '……那也是你。'], ['zhongwan', '倒完餿水回來的你，我也會抬頭。']] },
      ],
      love: { say: [['zhongwan', '{P}，今天門上的銅鈴，響了一百一十三次。'], ['zhongwan', '每響一次，我就抬頭看是不是你回來了。有一次是，我高興到忘了說「客官裡面請」。']] } },
    { say: [['zhongwan', '{P}，今晚三更，你要不要跟我一起報更？'], ['zhongwan', '你走前面，我走後面。你敲，我喊。我想知道兩個人報更是什麼樣子。']],
      opts: [
        { t: '三更我大概起不來……', aff: -3, re: [['zhongwan', '……沒關係。'], ['zhongwan', '那我在你門口，小聲喊一次就好。']] },
        { t: '喊什麼？天乾物燥那種嗎？', aff: 1, re: [['zhongwan', '嗯。天乾物燥，小心火燭。'], ['zhongwan', '……你喊的時候，不可以笑。']] },
        { t: '好，我敲輕一點，不吵醒人。', aff: 3, re: [['zhongwan', '不用太輕。'], ['zhongwan', '這裡的人醒了會翻個身。翻身的聲音，我喜歡。']] },
      ],
      love: { say: [['zhongwan', '{P}，今晚三更，你陪我報更好不好？'], ['zhongwan', '以前我一個人走一千級雲階。今晚，我想兩個人走客棧的一條走廊就好。']] } },
  ],
  guqu: [
    { say: [['guqu', '{P}，換下來的那根舊弦，我捲好收在琴盒的夾層裡了。'], ['guqu', '以前那裡收的，是一截我自己挑斷的弦。現在收的，是一根我自己接回來的。']],
      opts: [
        { t: '舊弦還能彈嗎？', aff: 1, re: [['guqu', '能彈，可是撐不久了。'], ['guqu', '所以我只在沒有人的時候，偶爾拿出來彈一次第九疊。']] },
        { t: '接起來的那根，比較像你。', aff: 3, re: [['guqu', '有結、有一點啞，可是還能彈。'], ['guqu', '……是啊。謝謝你這樣說。']] },
        { t: '舊東西丟了吧，佔位子。', aff: -3, re: [['guqu', '它不佔多少位子。'], ['guqu', '請讓我留著。這是我少數不想改的地方。']] },
      ],
      love: { say: [['guqu', '{P}，換下來的那根舊弦，我收在琴盒的夾層裡了。'], ['guqu', '夾層裡還空著一個位子。我想等你也有一樣東西想收，就放在它旁邊。']],
        opts: [
          { t: '那就放那首曲子的名字。', aff: 3, re: [['guqu', '那首還沒有名字的曲子。'], ['guqu', '好。那個位子先空著，等我們一起想好了，再寫下來放進去。']] },
          { t: '琴盒塞東西，不怕壓壞琴？', aff: -3, re: [['guqu', '不會壓壞的。'], ['guqu', '……不過你說得對，是我想太多了。']] },
          { t: '我想想要放什麼。', aff: 1, re: [['guqu', '請慢慢想。'], ['guqu', '三百年我都等過了，這一點時間不算什麼。']] },
        ] } },
    { say: [['guqu', '{P}，今天的晚霞是紫的，邊上有一點橘。'], ['guqu', '我在屋頂上看到一半，很想彈點什麼，可是琵琶放在樓下。']],
      opts: [
        { t: '晚霞不都差不多嗎？', aff: -3, re: [['guqu', '不一樣。'], ['guqu', '天上的晚霞三百年都一樣，所以我知道，人間的每天都不一樣。']] },
        { t: '明天帶琵琶上去就好了。', aff: 1, re: [['guqu', '明天的晚霞，就不是今天的顏色了。'], ['guqu', '不過你說得對，以後我上屋頂都帶著。']] },
        { t: '那你哼給我聽，我記著。', aff: 3, re: [['guqu', '換你記我的？'], ['guqu', '好。就像你在櫃檯哼小調的那一次，這樣我們扯平了。']] },
      ],
      love: { say: [['guqu', '{P}，今天的晚霞是紫的，邊上有一點橘。'], ['guqu', '我在屋頂上等你，等到天都黑了。你在灶房忙，我就一個人看完了。']],
        opts: [
          { t: '那你說給我聽，是什麼樣子？', aff: 1, re: [['guqu', '紫的像沒熟的葡萄，邊上那一點橘，像灶裡剛撥開的炭。'], ['guqu', '……說完我才發現，我形容的都是吃的。']] },
          { t: '對不起，明天我早點上去。', aff: 3, re: [['guqu', '請不要道歉。'], ['guqu', '我只是想跟你說，今天的顏色很好看。明天的，我們一起看。']] },
          { t: '天天都有，少看一次沒差。', aff: -3, re: [['guqu', '明天的不一定是紫的。'], ['guqu', '算了，明天我還是會來叫你。你要是在忙，我就站在灶房門口說給你聽。']] },
        ] } },
    { say: [['guqu', '{P}，今天說書先生把一個字念錯了音。'], ['guqu', '我在大堂另一頭，回頭看了他一眼，他嚇了一跳。'], ['guqu', '我已經很久沒有因為一個錯音回頭了。']],
      opts: [
        { t: '曲有誤，顧曲必回頭。', aff: 3, re: [['guqu', '你還記得那句話。'], ['guqu', '是的，我好像找回來了。謝謝你一直讓我在這裡彈。']] },
        { t: '人家念錯字，關你什麼事？', aff: -3, re: [['guqu', '不關我的事。'], ['guqu', '只是我的耳朵醒過來了。請你不要怪它。']] },
        { t: '那位先生後來改了嗎？', aff: 1, re: [['guqu', '改了，還朝我拱了拱手。'], ['guqu', '可是改了以後，那一段反而沒有那麼好笑了。']] },
      ],
      love: { say: [['guqu', '{P}，今天說書先生念錯了一個音，我回頭看了他一眼。'], ['guqu', '回頭以後，我第一個看到的卻是你。你在櫃檯對我笑。']],
        opts: [
          { t: '你回頭的樣子很好笑。', aff: 1, re: [['guqu', '很好笑嗎？'], ['guqu', '那下次我回頭慢一點，讓你看清楚一點。']] },
          { t: '我是在笑說書先生。', aff: -3, re: [['guqu', '那我再回頭一次。'], ['guqu', '……這一次，請你對著我笑。']] },
          { t: '我知道你一定會回頭。', aff: 3, re: [['guqu', '那請你以後都站在那個位置。'], ['guqu', '上次你換到米缸旁邊，我找了半天。']] },
        ] } },
    { say: [['guqu', '{P}，今天灶房在熬糖。那個聲音很好聽，細細的，像在下小雨。'], ['guqu', '我想把它寫進曲子裡，可是只聽了一次，記不全。']],
      opts: [
        { t: '樂師整天往灶房跑，像話嗎？', aff: -3, re: [['guqu', '不太像話。'], ['guqu', '可是灶房的聲音，比瑤闕的仙樂好聽。我會盡量少去的。']] },
        { t: '熬好的糖，你要不要嚐嚐？', aff: 1, re: [['guqu', '要。'], ['guqu', '其實我在門口站那麼久，一半是在聽，一半是在等。']] },
        { t: '下次熬糖，我叫你來聽。', aff: 3, re: [['guqu', '請一定要叫我。'], ['guqu', '我想把它寫在「雲來」剁菜的那一段後面。']] },
      ],
      love: { say: [['guqu', '{P}，今天灶房在熬糖，聲音細細的，像在下小雨。'], ['guqu', '我站在門口聽，聽到後來才發現，我其實一直在看你攪鍋。']] } },
    { say: [['guqu', '{P}，今晚打烊以後，我沒有彈琵琶。'], ['guqu', '我在後院坐了一個時辰。蟲叫、井水、樓上有人翻身。原來不彈的時候，也有曲子。']],
      opts: [
        { t: '下次我陪你一起聽。', aff: 3, re: [['guqu', '好。不過請不要說話。'], ['guqu', '……說一兩句也可以。你說話的聲音，也在曲子裡。']] },
        { t: '那你有聽到我在打算盤嗎？', aff: 1, re: [['guqu', '有。你算完的時候，會把整排珠子一起撥回去。'], ['guqu', '我每次都在等那一聲。']] },
        { t: '不彈琵琶，算不算偷懶？', aff: -3, re: [['guqu', '打烊以後，已經沒有客人了。'], ['guqu', '這一點我想先說清楚，我沒有偷懶。']] },
      ],
      love: { say: [['guqu', '{P}，今晚我沒有彈琵琶，在後院坐了一個時辰。'], ['guqu', '蟲叫、井水、樓上有人翻身，還有你走過來的腳步聲。那一段是今晚我最喜歡的。']] } },
    { say: [['guqu', '{P}，今天有客人問我，三百年前人間的曲子是什麼樣子。'], ['guqu', '我彈了一段給他聽。他說太慢、太規矩，聽了想睡。']],
      opts: [
        { t: '那種老曲子，以後別彈了。', aff: -3, re: [['guqu', '……好。'], ['guqu', '可是那是我學琴時彈的第一首。偶爾沒有人的時候，請讓我彈一下。']] },
        { t: '那你再彈一段現在的給他。', aff: 3, re: [['guqu', '我彈了「雲來」。'], ['guqu', '他說這首聽了會餓。我想，這應該是在稱讚。']] },
        { t: '三百年前的人都聽這麼慢的？', aff: 1, re: [['guqu', '宮裡的人是這樣。'], ['guqu', '宮外的人聽什麼，我那時候從來沒有去聽過。現在想想，有點可惜。']] },
      ],
      love: { say: [['guqu', '{P}，今天客人說，三百年前的曲子太慢、太規矩。'], ['guqu', '我想了想，那時候的我也很規矩。要是那時候就遇到你，大概會被你笑。']],
        opts: [
          { t: '會笑，不過笑完會坐著聽。', aff: 1, re: [['guqu', '那也可以。'], ['guqu', '笑完還肯聽的人，比只會拍手的人難得。']] },
          { t: '你現在也很規矩啊。', aff: -3, re: [['guqu', '哪裡規矩？'], ['guqu', '……請你告訴我是哪裡，我明天改。']] },
          { t: '我不會笑，我會聽到最後。', aff: 3, re: [['guqu', '會很長。'], ['guqu', '三百年前的曲子，一首要彈半個時辰。……你剛才已經答應了。']] },
        ] } },
    { say: [['guqu', '{P}，今晚第九疊彈到最高音的時候，前排有人「咔」地嗑了一聲瓜子。'], ['guqu', '我手一滑，多彈了半拍。可是那一桌客人都笑了，那半拍反而很好。']],
      opts: [
        { t: '那半拍，以後就留在曲子裡。', aff: 3, re: [['guqu', '好。以後彈到那裡，我都多彈半拍，紀念那一顆瓜子。'], ['guqu', '那位客人明天要是再來，請你送他一碟。']] },
        { t: '台前貼張字條，叫人別嗑？', aff: 1, re: [['guqu', '我想過。'], ['guqu', '可是寫出來太兇了，客人會不敢坐前排。我還是忍著吧。']] },
        { t: '客人花錢的，愛怎麼聽都行。', aff: -3, re: [['guqu', '他花錢來聽，還多送了我半拍。'], ['guqu', '這樣算起來，今晚是我賺了。']] },
      ],
      love: { say: [['guqu', '{P}，今晚第九疊彈到最高音，前排有人嗑了一聲瓜子。'], ['guqu', '我手一滑多彈了半拍，抬頭看你，你在偷笑。']],
        opts: [
          { t: '那瓜子是我端給他的。', aff: -3, re: [['guqu', '……你端的？'], ['guqu', '那我今晚不跟你說話了。……只說一句，晚安。']] },
          { t: '我笑是因為那半拍很好聽。', aff: 3, re: [['guqu', '那以後彈到那裡，我都多彈半拍。'], ['guqu', '不過你一笑，前排的人就會回頭看你。請你忍住。']] },
          { t: '難得看你被嚇到。', aff: 1, re: [['guqu', '很難得嗎。'], ['guqu', '那以後我被嚇到的時候，都先看看你有沒有在看。']] },
        ] } },
    { say: [['guqu', '{P}，你今天在櫃檯又哼了那段小調。'], ['guqu', '跟第一次的不一樣，中間多了兩個音。我很想知道，那兩個音是從哪裡來的。']],
      opts: [
        { t: '我自己哼的，都沒注意。', aff: 1, re: [['guqu', '沒注意也沒關係。'], ['guqu', '我注意到了，已經記在譜上，跟第一次的放在一起。']] },
        { t: '哼歌也要管，你太閒了吧？', aff: -3, re: [['guqu', '我不閒。'], ['guqu', '只是你一開口，我的耳朵就自己轉過去了。……對不起。']] },
        { t: '大概是聽你彈久了，學來的。', aff: 3, re: [['guqu', '學我的？'], ['guqu', '那這段小調，現在一半是你的，一半是我的了。']] },
      ],
      love: { say: [['guqu', '{P}，你今天在櫃檯又哼了那段小調，中間多了兩個音。'], ['guqu', '那兩個音，是我昨晚彈給你的那首裡面的。你自己發現了嗎？']],
        opts: [
          { t: '沒發現，原來是你的。', aff: 1, re: [['guqu', '是我的。'], ['guqu', '可是你哼出來以後，就變成你的了。這樣很好。']] },
          { t: '發現了。忘不掉，就一直哼。', aff: 3, re: [['guqu', '那我以後每一首，都寫得好記一點。'], ['guqu', '讓你算帳的時候、切菜的時候，都會不小心哼出來。']] },
          { t: '我只是隨便哼哼。', aff: -3, re: [['guqu', '隨便哼，兩個音都沒有錯。'], ['guqu', '……你平常哼別的，都會走音。']] },
        ] } },
    { say: [['guqu', '{P}，每晚打烊前那段琵琶彈完，對面那戶人家總是第一個點燈。'], ['guqu', '我在想，他們是不是在等我彈完。']],
      opts: [
        { t: '他們一定在等，跟鎮上的人一樣。', aff: 3, re: [['guqu', '鸞鳥要是看得到就好了。'], ['guqu', '牠怕了三百年的黑夜裡，有人在等一首曲子彈完。']] },
        { t: '也許只是剛好吃晚飯。', aff: 1, re: [['guqu', '也許吧。'], ['guqu', '不過剛好也好。剛好跟我的曲子對上拍子，就是有緣。']] },
        { t: '你彈太晚，人家早該點燈了。', aff: -3, re: [['guqu', '……我彈得太晚了嗎？'], ['guqu', '那明天我早一點彈，讓大家早點回家吃飯。']] },
      ],
      love: { say: [['guqu', '{P}，每晚那段琵琶彈完，對面那戶人家總是第一個點燈。'], ['guqu', '今天第二盞燈，是你在櫃檯點的。我在台上看到了，差點彈錯。']],
        opts: [
          { t: '差點彈錯？那可不行。', aff: -3, re: [['guqu', '……是不行。'], ['guqu', '我明天會專心。……不看櫃檯。']] },
          { t: '櫃檯太暗，剛好要點。', aff: 1, re: [['guqu', '剛好也好。'], ['guqu', '不過我還是要當成，那是點給我的。']] },
          { t: '我是等你彈完才點的。', aff: 3, re: [['guqu', '……那以後第二盞燈，都請你來點。'], ['guqu', '點的時候慢一點，我想多看一下。']] },
        ] } },
    { say: [['guqu', '{P}，「雲來」這首曲子，我想再加一段。'], ['guqu', '最近客棧多了幾種聲音，洗碗的水聲、新客人的口音，還有後院半夜的井繩聲。']],
      opts: [
        { t: '原本的就很好，別改了。', aff: -3, re: [['guqu', '原本的是很好。'], ['guqu', '可是只停在原本的樣子，就跟瑤闕一樣了。']] },
        { t: '加吧，客棧每天都在變。', aff: 3, re: [['guqu', '那洗碗的水聲放前面，井繩聲放後面。'], ['guqu', '這首曲子大概永遠寫不完。……還好沒有人在催我。']] },
        { t: '加了會不會太長？', aff: 1, re: [['guqu', '會長一點。'], ['guqu', '那我把剁菜那一段改短。阿蓮應該不會發現。']] },
      ],
      love: { say: [['guqu', '{P}，那首還沒有名字的曲子，我今天又加了一段。'], ['guqu', '加的是昨天傍晚，你在屋頂上打瞌睡的呼吸聲。很輕，我差點沒記下來。']],
        opts: [
          { t: '我打瞌睡也被你寫進去了？', aff: 1, re: [['guqu', '寫進去了。'], ['guqu', '你醒著的時候我寫了很多段，睡著的這一段最安靜。']] },
          { t: '寫這種聲音，不怕人笑？', aff: -3, re: [['guqu', '只彈給你聽，沒有別人會笑。'], ['guqu', '……你要是也笑，那我就把那一段改小聲一點。']] },
          { t: '曲名，等我們多看幾個黃昏。', aff: 3, re: [['guqu', '嗯。'], ['guqu', '我們才一起過了這幾個黃昏，還不夠。請你再陪我多過一些。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['guqu', '{P}，你要不要學琵琶？'], ['guqu', '不用學很多，一首短的就好。我想聽聽看，別人彈我的琵琶是什麼聲音。']],
      opts: [
        { t: '我只會彈棉花。', aff: -3, re: [['guqu', '……彈棉花。'], ['guqu', '那也是一種彈。請先從那裡開始吧。']] },
        { t: '好，你教，我學。', aff: 3, re: [['guqu', '請先把手放這裡。'], ['guqu', '……放輕一點，不然你的手指會痛。']] },
        { t: '我手很笨，怕彈壞了。', aff: 1, re: [['guqu', '不會彈壞的。'], ['guqu', '斷過的弦我都接得回來，你放心。']] },
      ],
      love: { say: [['guqu', '{P}，你要不要學琵琶？'], ['guqu', '我想教你一首很短的。以後我彈上半段，你彈下半段，這首就只有我們兩個會。']],
        opts: [
          { t: '我彈錯的話，你會回頭嗎？', aff: 1, re: [['guqu', '會。'], ['guqu', '可是我回頭的時候會笑。這一點，跟以前不一樣。']] },
          { t: '好，下半段我一定學會。', aff: 3, re: [['guqu', '請不要急。'], ['guqu', '我們有很多個晚上。一個晚上學一個音也可以。']] },
          { t: '你彈全段就好，我聽就好。', aff: -3, re: [['guqu', '那你按弦，我來撥。'], ['guqu', '這樣要是彈錯了，我們兩個都有份。']] },
        ] } },
    { say: [['guqu', '{P}，我今天夢見鸞鳥了。'], ['guqu', '牠站在瑤闕的屋簷上，等我彈曲子。我醒過來，手還放在弦上。']],
      opts: [
        { t: '做這種夢，會累吧。', aff: 1, re: [['guqu', '有一點。'], ['guqu', '不過醒來聽到樓下在剁菜，就不累了。']] },
        { t: '那隻鳥困了你三百年，還夢牠？', aff: -3, re: [['guqu', '牠沒有困我，牠只是怕。'], ['guqu', '……你這樣說，我替牠有點難過。']] },
        { t: '你想彈一首新的給牠聽嗎？', aff: 3, re: [['guqu', '……好。我寫一首有黑夜的曲子給牠。'], ['guqu', '牠聽不到，可是我想寫。']] },
      ],
      love: { say: [['guqu', '{P}，我今天夢見鸞鳥了。'], ['guqu', '夢裡牠在等我彈曲子。我跟牠說，我不彈了，有人在等我回去。說完就醒了，樓下正好傳來你的聲音。']],
        opts: [
          { t: '對，我一直在等你。', aff: 3, re: [['guqu', '嗯。'], ['guqu', '所以我在夢裡，也知道要往哪裡回去。']] },
          { t: '我在樓下，是在唸夥計啦。', aff: -3, re: [['guqu', '唸夥計的聲音也好。'], ['guqu', '那是我醒來第一個聽到的聲音。']] },
          { t: '鸞鳥聽了，怎麼說？', aff: 1, re: [['guqu', '牠什麼也沒說。'], ['guqu', '只是把頭轉向西邊，好像在看晚霞。']] },
        ] } },
    { say: [['guqu', '{P}，我手指上的繭，今天掉了一塊。'], ['guqu', '三百年都沒有變過的繭。最近彈的曲子不一樣，它也跟著變了。']],
      opts: [
        { t: '我以為樂師的手都很嫩。', aff: -3, re: [['guqu', '嫩的手彈不久。'], ['guqu', '請你摸摸看就知道了。……不想摸也沒關係。']] },
        { t: '會痛嗎？', aff: 1, re: [['guqu', '不痛。'], ['guqu', '只是彈的時候，那個地方有點癢，好像在提醒我。']] },
        { t: '新的繭，是新的曲子磨出來的。', aff: 3, re: [['guqu', '是啊。'], ['guqu', '我想讓它慢慢長。等它長好，我就知道這些日子彈了多少。']] },
      ],
      love: { say: [['guqu', '{P}，我手指上的繭，今天掉了一塊。'], ['guqu', '你上次說好聽的那一首，有一個音要一直按著。新的繭就長在那裡。']] } },
    { say: [['guqu', '{P}，今晚可以請你唱一首嗎？'], ['guqu', '什麼都可以。我彈，你唱。我很想知道，你的聲音配上琵琶是什麼樣子。']],
      opts: [
        { t: '我只會唱哄小孩的歌。', aff: 1, re: [['guqu', '那就唱那首。'], ['guqu', '哄小孩的歌最難唱好，因為要唱得讓人想睡。']] },
        { t: '好，可是你不准笑。', aff: 3, re: [['guqu', '我不笑。'], ['guqu', '……第二句的時候，我可能會忍不住。請先原諒我。']] },
        { t: '我唱歌，客人會跑光。', aff: -3, re: [['guqu', '現在已經打烊了。'], ['guqu', '沒有客人可以跑。請唱吧。']] },
      ],
      love: { say: [['guqu', '{P}，今晚可以請你唱一首嗎？'], ['guqu', '不用唱得好。我想寫一首曲子，裡面要有你的聲音。不是我記下來的，是你唱的。']] } },
    { say: [['guqu', '{P}，今天有客人要出一兩銀子，請我教他瑤闕的那首曲子。'], ['guqu', '我說那一首不教。他問我為什麼，我一時說不出來。']],
      opts: [
        { t: '那改教他別首，不行嗎？', aff: 1, re: [['guqu', '我說可以教他巷口的小調。他說那種曲子，滿街的人都會。'], ['guqu', '……滿街的人都會才好。這一點他不懂。']] },
        { t: '一兩耶，教一下又不會少塊肉。', aff: -3, re: [['guqu', '不教。'], ['guqu', '只要有人肯看人間的黃昏，那首曲子就用不到了。']] },
        { t: '不想教，就讓它停在你這裡吧。', aff: 3, re: [['guqu', '……嗯。等我也忘了怎麼彈，就沒有人會了。'], ['guqu', '那樣很好。我想早一點忘掉。']] },
      ],
      love: { say: [['guqu', '{P}，我在想，以後要不要收一個徒弟。'], ['guqu', '等我們老了，手指不靈活了，還有人可以彈曲子給我們聽。']],
        opts: [
          { t: '你老了，也彈得動吧？', aff: -3, re: [['guqu', '也許彈得動。'], ['guqu', '可是我想有一天，換我坐在台下聽。']] },
          { t: '那我們一起挑一個好孩子。', aff: 3, re: [['guqu', '好。要挑一個打拍子會打錯，卻打得很開心的孩子。'], ['guqu', '……巷口就有一個。不過他今年才五歲。']] },
          { t: '到時候你彈不動，我唱給你聽。', aff: 1, re: [['guqu', '你唱給我聽。'], ['guqu', '……那我好像不用收徒弟了。']] },
        ] } },
  ],
  hongxiao: [
    { say: [['hongxiao', '{P}，表演台柱子上那雙舊舞鞋，鞋帶斷了一根。'], ['hongxiao', '我拿紅線補了，補得歪歪的。']],
      alt: [{ when: () => After171.done('hongxiao'),   // v198：後話最後她把鞋帶換成了紅鮫綃
        say: [['hongxiao', '{P}，柱子上那雙舊舞鞋，鞋帶換成紅鮫綃以後，燈一照就發亮。'], ['hongxiao', '今天有客人問我，是不是掛了一雙新的。']],
        opts: [
          { t: '妳怎麼回客人？', aff: 1, re: [['hongxiao', '我說，鞋子是舊的，只有鞋帶是新的。'], ['hongxiao', '他又問哪裡買得到。……買不到，那是姑奶奶從海裡搶回來的。']] },
          { t: '鞋還是那雙鞋，只是更好看了。', aff: 3, re: [['hongxiao', '哼，算你眼睛沒壞。'], ['hongxiao', '我娘一輩子都想要一件鮫綃舞衣。舞衣沒有，鞋帶總算有一條了。']] },
          { t: '掛那麼亮，會不會被偷？', aff: -3, re: [['hongxiao', '誰敢？'], ['hongxiao', '……你倒是提醒我了。從今天起，這雙鞋歸你看著。']] },
        ],
        love: { say: [['hongxiao', '{P}，柱子上那雙舊舞鞋，我把鞋帶換成紅鮫綃了。'], ['hongxiao', '綁的時候我在想，我娘要是知道最後接住我的人是你，不知道會說什麼。']],
          opts: [
            { t: '她會說，接得還行。', aff: 3, re: [['hongxiao', '……那是我說的話，你少學。'], ['hongxiao', '不過，她大概真的會這樣說。說完再偷偷笑很久。']] },
            { t: '改天我去給她上炷香。', aff: 1, re: [['hongxiao', '上香就上香，可別在她面前亂說話。'], ['hongxiao', '……要說，就說我現在過得很好。']] },
            { t: '換了鞋帶，看起來還是很舊。', aff: -3, re: [['hongxiao', '……那是我娘留下來的，當然舊。'], ['hongxiao', '我知道你不是那個意思。可是這種話，我聽了就是會生氣。']] },
          ] } }],
      opts: [
        { t: '明天我去找繡娘重縫？', aff: 1, re: [['hongxiao', '不要。那雙鞋，別人的手不能碰。'], ['hongxiao', '……下次再斷，你可以幫我拿著燈，別的不用。']] },
        { t: '歪的才像妳親手補的。', aff: 3, re: [['hongxiao', '哼，你這是在誇我還是在損我？'], ['hongxiao', '……算了，歪就歪吧。我娘當年補鞋，說不定也是這麼歪。']] },
        { t: '舊鞋而已，換雙新的掛吧。', aff: -3, re: [['hongxiao', '{P}，這種話，我只裝一次沒聽見。'], ['hongxiao', '坐下。把線拿著，看著我補完。']] },
      ],
      love: { say: [['hongxiao', '{P}，柱子上那雙舊舞鞋，鞋帶斷了一根，我拿紅線補好了。'], ['hongxiao', '補的時候我在想，我娘要是知道最後接住我的人是你，不知道會說什麼。']],
        opts: [
          { t: '她會說，接得還行。', aff: 3, re: [['hongxiao', '……那是我說的話，你少學。'], ['hongxiao', '不過，她大概真的會這樣說。說完再偷偷笑很久。']] },
          { t: '改天我去給她上炷香。', aff: 1, re: [['hongxiao', '上香就上香，可別在她面前亂說話。'], ['hongxiao', '……要說，就說我現在過得很好。']] },
          { t: '斷了就換一雙新的吧。', aff: -3, re: [['hongxiao', '那是我娘留下來的，不換。'], ['hongxiao', '……你手借我。紅線的另外一頭，你幫我拉緊。拉歪了，我唸你一個晚上。']] },
        ] } },
    { say: [['hongxiao', '{P}，我在編一支新的舞，今晚要練，缺一個數拍子的人。'], ['hongxiao', '上次你數到嗓子啞，這次我先替你泡了一壺胖大海。']],
      opts: [
        { t: '我拍手打拍子行不行？', aff: 1, re: [['hongxiao', '拍手太吵，客人都睡了。'], ['hongxiao', '……你小聲數，數在我聽得到的地方就好。']] },
        { t: '我嗓子才剛好，明天吧。', aff: -3, re: [['hongxiao', '跳舞的興致又不會等人。'], ['hongxiao', '好，你不用出聲，拿筷子敲碗就行。敲錯了照樣要罰。']] },
        { t: '數就數，這次不會慢半拍。', aff: 3, re: [['hongxiao', '哼，話先別說太滿。'], ['hongxiao', '你要是又慢了，我就停在半空中瞪你，瞪到你數對為止。']] },
      ],
      love: { say: [['hongxiao', '{P}，我在編一支新的舞，還沒想好名字。'], ['hongxiao', '今晚陪我練好不好？……我是說，數拍子。你數的拍子，我比較跳得進去。']] } },
    { say: [['hongxiao', '{P}，那個說要出三倍工錢挖我的戲班老闆，你還記得吧？'], ['hongxiao', '那天他走了以後，你在後面笑。你到底在笑什麼？']],
      opts: [
        { t: '笑他穿那身綢緞，像條錦鯉。', aff: 1, re: [['hongxiao', '噗……你這人嘴真壞。'], ['hongxiao', '不過，真的很像。他走的時候，袖子還甩了兩下。']] },
        { t: '笑妳拒絕得太快，該先抬價。', aff: -3, re: [['hongxiao', '你把姑奶奶當成擺在櫃上賣的東西嗎？'], ['hongxiao', '……要抬也是我自己抬。抬到五倍，你付得起嗎？']] },
        { t: '笑他不懂，熱湯比三倍值錢。', aff: 3, re: [['hongxiao', '……哼，你倒是記得清楚。'], ['hongxiao', '那碗湯今晚還有嗎？我在人家面前誇過口了，你可不能讓我食言。']] },
      ],
      love: { say: [['hongxiao', '{P}，那天戲班老闆說要出三倍工錢，你在後面笑。'], ['hongxiao', '我後來才想到，你那時候一點都不擔心我會走。你憑什麼這麼篤定？']],
        opts: [
          { t: '其實我手心都是汗。', aff: 1, re: [['hongxiao', '真的假的？'], ['hongxiao', '……下次擔心就說出來。我又不會笑你，頂多笑一下。']] },
          { t: '因為妳說過，這裡有人等妳。', aff: 3, re: [['hongxiao', '……那句話是說給他聽的。'], ['hongxiao', '好啦，也是說給你聽的。你聽到就好，不准再講一次。']] },
          { t: '三倍工錢，換我也心動。', aff: -3, re: [['hongxiao', '那你跟他走啊。你去跳，我來當掌櫃。'], ['hongxiao', '……你還真的在想？{P}，你給我過來。']] },
        ] } },
    { say: [['hongxiao', '有客人問，《焚衣》什麼時候再跳一次。'], ['hongxiao', '要跳的話，最後那一下還是得有人接。……你最近有沒有在練力氣？']],
      opts: [
        { t: '我每天搬酒罈，接得住。', aff: 3, re: [['hongxiao', '搬酒罈跟接人是兩回事。酒罈不會踢你。'], ['hongxiao', '……明天打烊後，在台上試三次。這一下，我只放心交給你。']] },
        { t: '那支舞，妳捨得常常跳嗎？', aff: 1, re: [['hongxiao', '……捨不得。'], ['hongxiao', '所以一年跳一次就好。那一天，你得在台上。']] },
        { t: '找個力氣大的夥計接吧。', aff: -3, re: [['hongxiao', '你要別人來接？'], ['hongxiao', '那一下是要把整個人交出去的。你隨便找個人，就想把我打發掉？']] },
      ],
      love: { say: [['hongxiao', '有客人問，《焚衣》什麼時候再跳一次。'], ['hongxiao', '我跟他說，那支舞只有一個人接得住，他得等那個人有空。……你最近有空嗎？']],
        opts: [
          { t: '接是接得住，就怕又手抖。', aff: 1, re: [['hongxiao', '你抖你的，我又不會掉下去。'], ['hongxiao', '……上次你抖成那樣，還是沒鬆手。我記得。']] },
          { t: '讓客人等著吧，不急。', aff: -3, re: [['hongxiao', '這支舞是我拿來跳給你看的，你不急？'], ['hongxiao', '好，那我現在就跳，就在這裡跳。看你急不急。']] },
          { t: '只要妳跳，我隨時有空。', aff: 3, re: [['hongxiao', '哼，嘴上說得好聽。'], ['hongxiao', '那就明天打烊後。這次手不准抖，抖了我也不會放開你。']] },
        ] } },
    { say: [['narr', '灶房裡亮著一盞小燈，紅綃一個人坐在灶邊，手裡捧著一碗冰糖蓮子。'], ['hongxiao', '……看什麼？跳了一整晚，吃一點甜的不行嗎？']],
      opts: [
        { t: '這麼晚還吃甜的，不怕胖？', aff: -3, re: [['hongxiao', '胖？我一晚上轉三百個圈，你一晚上撥三百顆算盤珠子，誰該怕胖？'], ['hongxiao', '……這碗你不用想了。']] },
        { t: '下次熬多一點，給大家當宵夜。', aff: 1, re: [['hongxiao', '我熬一碗都嫌手痠。'], ['hongxiao', '……好啦，熬多一點就是了。不過第一碗是我的。']] },
        { t: '行啊。鍋裡還有嗎？分我一碗。', aff: 3, re: [['hongxiao', '想得美，這是我自己熬的。'], ['hongxiao', '……鍋底還剩一碗，蓮子心我挑掉了。你要就自己去盛。']] },
      ],
      love: { say: [['narr', '灶房裡亮著一盞小燈，紅綃坐在灶邊，桌上擺著兩碗冰糖蓮子。'], ['hongxiao', '……你來得剛好。我熬多了一碗，本來要倒掉的。']],
        opts: [
          { t: '我不餓，妳自己吃吧。', aff: -3, re: [['hongxiao', '誰管你餓不餓，這是甜的，又不佔肚子。'], ['hongxiao', '……坐下。你不吃，也要坐在這裡看我吃完兩碗。']] },
          { t: '這碗是特地留給我的吧。', aff: 3, re: [['hongxiao', '誰說的？我熬多了而已。'], ['hongxiao', '……蓮子心我都挑掉了。你怕苦，我知道。']] },
          { t: '倒掉多可惜，我吃。', aff: 1, re: [['hongxiao', '哼，就知道你嘴饞。'], ['hongxiao', '慢慢吃，燙。……我又沒叫你吃得那麼急。']] },
        ] } },
    { say: [['hongxiao', '{P}，我剛來客棧的時候，整整半個月睡不好。'], ['hongxiao', '戲船上的床會晃，客棧的床不會。躺著躺著，就覺得少了什麼。']],
      opts: [
        { t: '晃的床睡久了不會暈嗎？', aff: -3, re: [['hongxiao', '暈？我在船上睡了二十年。'], ['hongxiao', '……你不懂就算了。那種晃，是我娘拍著我睡的晃。']] },
        { t: '要不要把妳的床腳墊高一邊？', aff: 3, re: [['hongxiao', '……墊高一邊，我會滾下來。'], ['hongxiao', '你這人真是。不過現在不用了，樓下灶房的柴火聲，聽久了跟水聲也差不多。']] },
        { t: '現在呢？睡得好了嗎？', aff: 1, re: [['hongxiao', '好多了。'], ['hongxiao', '早上一睜眼，就聞到灶房在煮粥。在戲船上可沒有這種事。']] },
      ],
      love: { say: [['hongxiao', '{P}，我剛來客棧的時候，整整半個月睡不好。戲船上的床會晃，這裡的不會。'], ['hongxiao', '後來我想到一個辦法。睡不著的時候，就數你房裡的燈什麼時候熄。']],
        opts: [
          { t: '難怪熄燈前總聽到腳步聲。', aff: 1, re: [['hongxiao', '……你聽到了？'], ['hongxiao', '哼，聽到了也不准說。那是姑奶奶在練踏步。']] },
          { t: '數燈？妳也太閒了吧。', aff: -3, re: [['hongxiao', '我閒？我一天跳三場，你一天坐在櫃檯後面。'], ['hongxiao', '你今晚早點熄燈，我就不用數了。昨天害我等到三更。']] },
          { t: '那我晚點熄燈，等妳睡著。', aff: 3, re: [['hongxiao', '你傻啊，你熄你的。'], ['hongxiao', '……不過，你要是在燈下多坐一會兒，我也不會說什麼。']] },
        ] } },
    { say: [['hongxiao', '大堂沒人了。{P}，你過來，站好。'], ['hongxiao', '我教你三步。不是要你上台，是你跺地的樣子我實在看不下去了。']],
      opts: [
        { t: '我能不能只看不學？', aff: 1, re: [['hongxiao', '你都看多久了，還沒看會？'], ['hongxiao', '……好，今晚先看。明天要是還踩錯，我就叫巷口的小丫頭來教你。']] },
        { t: '三步就三步，踩到妳別生氣。', aff: 3, re: [['hongxiao', '你敢踩到，我就讓你重來三十遍。'], ['hongxiao', '……左腳先。對，再慢一點。你看，也沒那麼難吧。']] },
        { t: '大半夜的，跳什麼舞。', aff: -3, re: [['hongxiao', '大半夜才沒人笑你啊，笨蛋。'], ['hongxiao', '……不學就不學。我自己跳。']] },
      ],
      love: { say: [['hongxiao', '大堂沒人了。{P}，你過來，手給我。'], ['hongxiao', '我教你三步。以後要是有人請我們去喝喜酒，總不能只有我一個人下場。']],
        opts: [
          { t: '喜酒？誰家要辦喜事？', aff: 1, re: [['hongxiao', '我只是說「要是」。你這麼緊張做什麼？'], ['hongxiao', '……手給我就對了，話那麼多。']] },
          { t: '跳舞我不行，妳跳就好。', aff: -3, re: [['hongxiao', '我自己跳？那手我收回來了。'], ['hongxiao', '{P}，你有時候真的很會掃興。']] },
          { t: '那我得好好學，不能丟妳的臉。', aff: 3, re: [['hongxiao', '知道就好。左腳先，看著我，不要看腳。'], ['hongxiao', '……對，就這樣。你看著我的時候，腳就不會亂了。']] },
        ] } },
    { say: [['hongxiao', '今天我罵了跑堂的小夥計。他把茶潑在台子上，我差點滑倒。'], ['hongxiao', '罵完他就躲到後院哭了。……{P}，我是不是太兇了？']],
      opts: [
        { t: '明天一起去跟他說清楚吧。', aff: 3, re: [['hongxiao', '我自己會去。'], ['hongxiao', '……好啦，你站在旁邊就好。我怕我一開口，又變成在罵人。']] },
        { t: '台子滑真的危險，妳沒錯。', aff: 1, re: [['hongxiao', '我知道我沒錯。'], ['hongxiao', '可是我罵的話太難聽了。……明天我買包糖給他。']] },
        { t: '妳一直都這麼兇啊。', aff: -3, re: [['hongxiao', '用不著你說，我自己知道。'], ['hongxiao', '……我去灶房拿兩塊糖。給他的，不是給你的，你手縮回去。']] },
      ],
      love: { say: [['hongxiao', '今天我罵了跑堂的小夥計，他把茶潑在台子上，我差點滑倒。'], ['hongxiao', '{P}，你說實話。我脾氣這麼壞，你會不會哪天受不了？']],
        opts: [
          { t: '會啊，所以妳要改。', aff: -3, re: [['hongxiao', '好，我改。從明天開始改。'], ['hongxiao', '今天還沒過完，你剛才那句話，我先罵完再說。']] },
          { t: '受不了的話，我早就跑了。', aff: 3, re: [['hongxiao', '……說得好像你跑得掉一樣。'], ['hongxiao', '明天我去跟小夥計道歉。你站在旁邊，我比較不會又開口罵人。']] },
          { t: '妳兇的時候，耳朵也會紅。', aff: 1, re: [['hongxiao', '……你看我耳朵做什麼！'], ['hongxiao', '算了，問你也是白問。……不過，你沒說受不了。']] },
        ] } },
    { say: [['hongxiao', '{P}，今晚月亮很亮。屋頂上那片平平的瓦，剛好夠我轉一圈。'], ['hongxiao', '你別跟別人說，我常常半夜上去跳。']],
      opts: [
        { t: '屋頂？跳破了瓦誰修？', aff: -3, re: [['hongxiao', '修瓦的錢我出。'], ['hongxiao', '……你第一個想到的居然是瓦片。']] },
        { t: '瓦片滑，小心一點。', aff: 1, re: [['hongxiao', '我從小在船頭跳，船比瓦片還晃。'], ['hongxiao', '……不過我會小心的。你在下面別吵就好。']] },
        { t: '我也上去，坐旁邊看。', aff: 3, re: [['hongxiao', '你？爬上來的時候別把瓦踩破。'], ['hongxiao', '……坐我旁邊吧。月亮那麼大，一個人看太浪費了。']] },
      ],
      love: { say: [['hongxiao', '{P}，今晚月亮很亮，我們上屋頂好不好？'], ['hongxiao', '我常常一個人上去跳。今晚不想一個人。']],
        opts: [
          { t: '好，我扶妳上去。', aff: 3, re: [['hongxiao', '我爬得比你快，還要你扶？'], ['hongxiao', '……好啦，手給你。上去以後不准先看月亮，要先看我跳。']] },
          { t: '屋頂冷，多穿一件。', aff: 1, re: [['hongxiao', '你管真多。'], ['hongxiao', '……那件外衣你拿著。我跳熱了，就脫給你抱著。']] },
          { t: '明天還要開店，早點睡吧。', aff: -3, re: [['hongxiao', '開店，開店，你抱著你的門板睡好了。'], ['hongxiao', '……我在上面會踩很大聲。你要是睡不著，自己爬上來。']] },
        ] } },
    { say: [['hongxiao', '{P}，今天街上有個小丫頭，躲在門口學我轉圈。'], ['hongxiao', '轉得亂七八糟，可是她不怕摔。……我在想，要不要收個徒弟。']],
      alt: [{ when: () => After171.done('hongxiao'),   // v198：後話裡已經收了這個小丫頭當徒弟
        say: [['hongxiao', '{P}，我那個徒弟，今天轉了五十圈，只摔了兩次。'], ['hongxiao', '摔完自己爬起來，還先看彩帶有沒有弄髒。……這丫頭，有一點像我。']],
        opts: [
          { t: '她腳底的水泡好了嗎？', aff: 1, re: [['hongxiao', '好了一個，又長兩個。'], ['hongxiao', '我替她挑的時候，她咬著袖子不出聲。我小時候可是從頭罵到尾。']] },
          { t: '妳對她會不會太兇？', aff: -3, re: [['hongxiao', '兇？我一句重話都沒說過。'], ['hongxiao', '……我只是沒誇她。我娘也沒誇過我，我還不是跳到現在。']] },
          { t: '那是師父教得好。', aff: 3, re: [['hongxiao', '那當然。'], ['hongxiao', '……不過你別在她面前說。她一得意，腳尖就歪了。']] },
        ],
        love: { say: [['hongxiao', '{P}，徒弟今天問我，那個每天站在後門看她練舞的掌櫃，是不是{師丈|師娘}。'], ['hongxiao', '我叫她再多轉十圈。……她轉得好高興。']],
          opts: [
            { t: '下次我自己回答她。', aff: 3, re: [['hongxiao', '你、你要回答什麼！'], ['hongxiao', '……算了，你說吧。反正她早就看出來了。']] },
            { t: '妳怎麼不直接說是？', aff: 1, re: [['hongxiao', '我是她師父，哪能她問什麼我就答什麼。'], ['hongxiao', '……我叫她多轉十圈，沒有說不是。她聽得懂。']] },
            { t: '小孩子別管大人的事。', aff: -3, re: [['hongxiao', '……我也是這樣跟她說的。'], ['hongxiao', '可是從你嘴裡說出來，我聽了就不太高興。']] },
          ] } }],
      opts: [
        { t: '先看她肯不肯吃苦吧。', aff: 1, re: [['hongxiao', '嗯，跳舞是很苦的。'], ['hongxiao', '我小時候腳底的水泡破了又長，我娘一句好聽的話都沒說。……可是每次都是她替我挑破的。']] },
        { t: '跳舞能當飯吃嗎？別害了人家。', aff: -3, re: [['hongxiao', '班主當年也是這樣說的。後來我一個人，養活了他半個戲班。'], ['hongxiao', '等我教出來了，第一個請你來看，票錢算你兩倍。']] },
        { t: '收啊，後院給妳當練功場。', aff: 3, re: [['hongxiao', '那裡曬著衣服跟魚乾，跳完一身魚味。'], ['hongxiao', '……你說真的？那我明天就去問她爹娘。魚乾你去收。']] },
      ],
      love: { say: [['hongxiao', '{P}，今天街上有個小丫頭，躲在門口學我轉圈。'], ['hongxiao', '我在想，以後……要是我們身邊也有個小丫頭跟著，我就把我娘的舞教給她。']],
        opts: [
          { t: '妳剛剛說「我們」？再說一次。', aff: 3, re: [['hongxiao', '再、再說什麼，我只是隨口說說。'], ['hongxiao', '……隨口說說，也不是說給每個人聽的。你記著就好。']] },
          { t: '那妳得先教會我。', aff: 1, re: [['hongxiao', '你？你連三步都還沒學會。'], ['hongxiao', '……好啦，到時候你負責數拍子。']] },
          { t: '小孩子很吵，我不太喜歡。', aff: -3, re: [['hongxiao', '……你小時候也很吵吧。你叔父不也把你養大了？'], ['hongxiao', '算了，八字都還沒一撇，我跟你吵這個做什麼。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['hongxiao', '{P}，站好，別動。'], ['narr', '紅綃伸手把你的衣領翻正，又拍掉你肩上的一撮麵粉。'], ['hongxiao', '歪了一整天，客人都看在眼裡。你這個掌櫃，自己的門面都不顧。']],
      opts: [
        { t: '謝謝妳，下次我會注意。', aff: 1, re: [['hongxiao', '你上次也這樣說，上上次也是。'], ['hongxiao', '……算了，以後你每天開店以前，先來給我看一眼。']] },
        { t: '有妳在，我就不用顧了。', aff: 3, re: [['hongxiao', '想得美，我又不是你家的老媽子。'], ['hongxiao', '……不過看到了總不能不管。站直，袖子也捲歪了。']] },
        { t: '麵粉是今天揉麵沾的啦。', aff: -3, re: [['hongxiao', '我知道是麵粉，我又沒瞎。'], ['hongxiao', '我是在說你，不是在問麵粉從哪裡來的。']] },
      ],
      love: { say: [['narr', '紅綃把你拉到燈下，伸手把你的衣領翻正，又拍掉你肩上的一撮麵粉。'], ['hongxiao', '歪了一整天。……以後你出門前，先讓我看一眼。']],
        opts: [
          { t: '好，每天都讓妳看。', aff: 3, re: [['hongxiao', '……哼，說好了。'], ['hongxiao', '看完了我也有話要說。你今天笑起來的樣子，比平常好看一點點。就一點點。']] },
          { t: '妳看得出我哪裡歪？', aff: 1, re: [['hongxiao', '你哪裡歪我都看得出來。'], ['hongxiao', '……走路的時候左肩比右肩低，我早就想說了。']] },
          { t: '我又不是小孩子。', aff: -3, re: [['hongxiao', '是啊，小孩子還知道照鏡子。'], ['hongxiao', '……好啦，你不想給我看，我就不看。']] },
        ] } },
    { say: [['hongxiao', '{P}……你先別進灶房。'], ['hongxiao', '我煮了一鍋紅豆湯，豆子還是硬的，鍋底先焦了。……我只是想試試看，你別笑。']],
      opts: [
        { t: '妳怎麼突然想煮湯？', aff: -3, re: [['hongxiao', '我不能想煮就煮嗎？'], ['hongxiao', '……你再問，我就把這一鍋都端給你喝。硬的豆子也要嚼完。']] },
        { t: '我來幫妳，豆子再泡一下就好。', aff: 3, re: [['hongxiao', '你會？'], ['hongxiao', '……好吧，你顧火，我顧鍋。這次要是再焦，我們兩個一起挨罵。']] },
        { t: '焦的刮掉，上面還能喝。', aff: 1, re: [['hongxiao', '……能喝嗎？'], ['hongxiao', '你喝喝看。你說能喝，我就不倒掉。']] },
      ],
      love: { say: [['hongxiao', '{P}……你先別進灶房。'], ['hongxiao', '我想煮一碗甜湯等你打烊，結果豆子還是硬的，鍋底先焦了。']],
        opts: [
          { t: '下次叫灶房煮就好了。', aff: -3, re: [['hongxiao', '叫灶房煮，那就不是我煮的了。'], ['hongxiao', '……你這個人，有時候真的不懂。']] },
          { t: '等我的？那我一定要喝。', aff: 3, re: [['hongxiao', '焦的你也喝？'], ['hongxiao', '……傻子。明天我重煮，這次你在旁邊看著，不准走開。']] },
          { t: '焦的刮掉，上面還能喝。', aff: 1, re: [['hongxiao', '……你真的要喝？'], ['hongxiao', '那你慢慢喝。苦的話，不准說出來。']] },
        ] } },
    { say: [['narr', '紅綃裹著一件厚外衣坐在大堂角落，鼻子紅紅的。'], ['hongxiao', '……看什麼？只是著涼。明天照樣上台。']],
      opts: [
        { t: '我去煮碗薑湯給妳。', aff: 1, re: [['hongxiao', '薑湯很辣。'], ['hongxiao', '……放一點糖。一點就好，不是很多。']] },
        { t: '著涼了還坐在這裡吹風？', aff: -3, re: [['hongxiao', '我坐在哪裡要你管？'], ['hongxiao', '……好啦，我回房就是了，你別這樣瞪我。']] },
        { t: '明天歇一天，台子我替妳顧。', aff: 3, re: [['hongxiao', '你替我顧？你上台能幹嘛，打算盤給客人看？'], ['hongxiao', '……好啦，歇一天。就一天。']] },
      ],
      love: { say: [['narr', '紅綃裹著一件厚外衣坐在大堂角落，鼻子紅紅的。'], ['hongxiao', '……只是著涼。你別一臉擔心，我明天照樣上台。']],
        opts: [
          { t: '我去煮碗薑湯，放糖的。', aff: 1, re: [['hongxiao', '……你怎麼知道我要放糖。'], ['hongxiao', '哼，算你有記性。']] },
          { t: '妳不歇，我也不睡。', aff: 3, re: [['hongxiao', '你、你這是在威脅我？'], ['hongxiao', '……好啦，我歇。可是你要坐在我房門口，我睡著了你才准走。']] },
          { t: '那妳早點睡，我先回房了。', aff: -3, re: [['hongxiao', '我又沒叫你走。'], ['hongxiao', '……回來。把椅子搬過來，坐在那邊擋風。']] },
        ] } },
    { say: [['hongxiao', '今天有個客人在大堂說，你這個掌櫃太年輕，撐不了多久。'], ['hongxiao', '我跳完舞，直接走到他桌邊，把他的茶倒進了花盆裡。']],
      opts: [
        { t: '下次別這樣，客人會跑掉的。', aff: 1, re: [['hongxiao', '跑就跑，這種客人留著也是嘴碎。'], ['hongxiao', '……好啦，下次我把茶倒進他自己的碗裡。']] },
        { t: '妳替我出氣，我很高興。', aff: 3, re: [['hongxiao', '誰替你出氣了？我只是看那盆花太乾。'], ['hongxiao', '……反正他以後不敢在我面前說你。']] },
        { t: '他說的也不是沒道理啦。', aff: -3, re: [['hongxiao', '你自己都這樣想？'], ['hongxiao', '……那我白替你生氣了。下次你自己去說。']] },
      ],
      love: { say: [['hongxiao', '今天有個客人在大堂說你太年輕，這間店撐不了多久。'], ['hongxiao', '我把他的茶倒進花盆裡了。……誰都可以說我，就是不准說你。']],
        opts: [
          { t: '下次別這樣，客人會跑掉的。', aff: 1, re: [['hongxiao', '跑就跑，這種客人留著也是嘴碎。'], ['hongxiao', '……好啦，下次我把茶倒進他自己的碗裡。']] },
          { t: '妳替我出氣，我很高興。', aff: 3, re: [['hongxiao', '高興什麼，那盆花差點被我燙死。'], ['hongxiao', '……明天你去換一盆，錢從我工錢裡扣。']] },
          { t: '他說的也不是沒道理啦。', aff: -3, re: [['hongxiao', '你自己都這樣想？'], ['hongxiao', '……那我白替你生氣了。下次你自己去說。']] },
        ] } },
    { say: [['hongxiao', '{P}，你看我跳了這麼久，老實說，我哪裡跳得不好？'], ['hongxiao', '別跟我說都很好。客人說都很好，是因為他們看不懂。']],
      opts: [
        { t: '真的都很好啊。', aff: -3, re: [['hongxiao', '我剛剛才說，別跟我說都很好。'], ['hongxiao', '不行，今天你沒說出一個不好的地方，就別想回房間睡覺。']] },
        { t: '我還看不出來，可是我會一直看。', aff: 1, re: [['hongxiao', '……好，那你繼續看。'], ['hongxiao', '看出來了，第一個告訴我。不准先跑去跟客人說。']] },
        { t: '轉第三圈時，妳會先看一眼台下。', aff: 3, re: [['hongxiao', '……你看得出來？'], ['hongxiao', '那是我在找熟客坐在哪裡。被你看出來了，那我以後不找了，直接看你那個方向就好。']] },
      ],
      love: { say: [['hongxiao', '{P}，你看我跳了這麼久，老實說，我哪裡跳得不好？'], ['hongxiao', '別人說都很好，我不在乎。你說的，我才聽。']],
        opts: [
          { t: '真的都很好啊。', aff: -3, re: [['hongxiao', '……我就知道你會這樣說。'], ['hongxiao', '算了，在你眼裡我大概怎麼跳都好。……這也不算壞事。']] },
          { t: '我還看不出來，可是我會一直看。', aff: 1, re: [['hongxiao', '……看久了，總會看出來的。不准偷懶。'], ['hongxiao', '眨眼可以。打呵欠，我就把鞋子丟過去。']] },
          { t: '轉第三圈時，妳會先看一眼台下。', aff: 3, re: [['hongxiao', '……你看得出來？'], ['hongxiao', '那是在看你在不在。……被你知道了，那我以後就光明正大地看。']] },
        ] } },
  ],
  xiaoqi: [
    { say: [['xiaoqi', '少掌櫃，我磨給你的那枚銅板，你還帶在身上嗎？']],
      opts: [
        { t: '在吧……我找找。', aff: 1, re: [['xiaoqi', '哎呀，你該不會拿去買燒餅了吧！'], ['xiaoqi', '……喔，找到了。嚇死我了，我剛才都在想，要去哪一家燒餅鋪把它贖回來。']] },
        { t: '在，我拿紅繩穿起來了。', aff: 3, re: [['xiaoqi', '嘿嘿，挺像樣的嘛。'], ['xiaoqi', '那你可要看好，別哪天結帳的時候，順手找給客人了。']] },
        { t: '一枚銅板而已，丟了再磨就好。', aff: -3, re: [['xiaoqi', '喔。'], ['xiaoqi', '……那枚我磨了三個晚上。行，我知道了。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，表演台角落那座銅板塔，今天被客人的袖子掃倒了。']],
      opts: [
        { t: '我幫你一起撿，一枚都不能少。', aff: 3, re: [['xiaoqi', '七枚都在，嘿嘿。'], ['xiaoqi', '……少掌櫃，你數得比我還認真。']] },
        { t: '放在那裡，本來就容易倒。', aff: -3, re: [['xiaoqi', '喔。'], ['xiaoqi', '那是我師父的位子。倒了，我再疊就是了。']] },
        { t: '要不要做個木框罩起來？', aff: 1, re: [['xiaoqi', '罩起來就不能摸了嘛。'], ['xiaoqi', '……不過弄個小框擋一下袖子，好像也不錯。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，我今天又去買糖人了。'], ['xiaoqi', '她問我要捏什麼，我說……「隨便」。']],
      opts: [
        { t: '兩年了，你乾脆死心吧。', aff: -3, re: [['xiaoqi', '喔。'], ['xiaoqi', '……我又沒要她怎樣，只是想好好跟她說一句話而已。']] },
        { t: '隨便？那她捏了什麼？', aff: 1, re: [['xiaoqi', '捏了一個……我也看不出來是什麼。有四隻腳，一個鼻子，鼻子在旁邊。'], ['xiaoqi', '我捨不得吃，放在窗台上了。早上起來，螞蟻也很喜歡。']] },
        { t: '你說了兩個字，比上次多。', aff: 3, re: [['xiaoqi', '對耶！上次我只有點頭。'], ['xiaoqi', '嘿嘿，照這樣算，再過一年，我就能跟她說一整句話了。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，今天我拋刀的時候，你眨眼了。'], ['xiaoqi', '別想賴，我在台上看得一清二楚。']],
      opts: [
        { t: '眨了一下，下次我睜大眼睛看。', aff: 3, re: [['xiaoqi', '嘿嘿，一下也算喔！'], ['xiaoqi', '不過說真的，看到你在台下，我的手就穩了。']] },
        { t: '那麼危險，我不敢看。', aff: -3, re: [['xiaoqi', '喔。'], ['xiaoqi', '……我拋了十年的刀，就是想讓台下的人敢看。']] },
        { t: '眼睛會乾嘛，誰忍得住？', aff: 1, re: [['xiaoqi', '眨眼可以，閉眼不行！'], ['xiaoqi', '這是搭檔的規矩，我剛剛定的。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，師父那只木箱的錢，這個月的月俸你扣了沒有？']],
      opts: [
        { t: '那箱子就算我送你的。', aff: 1, re: [['xiaoqi', '不行不行！'], ['xiaoqi', '搭檔歸搭檔，帳要算清楚。不然我每次開箱子，都會想到欠你錢。']] },
        { t: '那攤主坑你，箱子根本不值那個價。', aff: -3, re: [['xiaoqi', '喔。'], ['xiaoqi', '……那是我師父的箱子，多少錢都值。']] },
        { t: '扣了，再三個月就扣完。', aff: 3, re: [['xiaoqi', '再三個月？嘿嘿，好！'], ['xiaoqi', '那這三個月我少吃兩塊炸糕。扣完那天，換我請你。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，我想排一個新把戲，要兩個人一起演。'], ['xiaoqi', '你有沒有空？']],
      opts: [
        { t: '客棧這麼忙，我哪有空陪你玩。', aff: -3, re: [['xiaoqi', '喔。'], ['xiaoqi', '行，我知道了。我自己一個人演雙簧。']] },
        { t: '我能做什麼？遞碗還是舉火把？', aff: 3, re: [['xiaoqi', '嘿嘿，你負責在我翻跟斗的時候喊一聲「好！」'], ['xiaoqi', '喊得越大聲，賞錢越多。這可是最要緊的位子喔。']] },
        { t: '演砸了怎麼辦？', aff: 1, re: [['xiaoqi', '演砸了就說是故意的嘛。'], ['xiaoqi', '江湖上都這樣，台下的人笑了就算數。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，灶房還有辣椒嗎？'], ['xiaoqi', '我想炒一盤辣花生。']],
      opts: [
        { t: '有，我順便熱兩碗飯。', aff: 3, re: [['xiaoqi', '太好了！'], ['xiaoqi', '辣花生配白飯，是我跟師父收攤以後的老規矩。以前都是兩個人吃。']] },
        { t: '半夜吃辣，明天嘴巴會痛喔。', aff: 1, re: [['xiaoqi', '吞火的人怕什麼辣？'], ['xiaoqi', '……好啦，那我少放兩根。']] },
        { t: '半夜了，別把灶房弄得一團亂。', aff: -3, re: [['xiaoqi', '喔。'], ['xiaoqi', '……那我去啃生花生好了。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，我昨晚夢到師父了。'], ['xiaoqi', '他跟以前一樣喝得醉醺醺的，叫我翻個跟斗給他看。']],
      opts: [
        { t: '又是喝醉？你師父真不像話。', aff: -3, re: [['xiaoqi', '喔。'], ['xiaoqi', '他是不像話。可是這句話，只有我能說。']] },
        { t: '夢到他，大概是他在想你。', aff: 1, re: [['xiaoqi', '想我？他大概是想叫我幫他買酒。'], ['xiaoqi', '……好啦，可能也有一點想我。']] },
        { t: '你翻給他看了嗎？', aff: 3, re: [['xiaoqi', '翻了！翻了三個！'], ['xiaoqi', '他拍手拍到從板凳上摔下去。嘿嘿……跟以前一模一樣。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，跑江湖的人都有個藝名。'], ['xiaoqi', '你是我的搭檔，我想給你取一個。']],
      opts: [
        { t: '好啊，叫什麼？', aff: 3, re: [['xiaoqi', '嗯……叫「不閉眼」怎麼樣？'], ['xiaoqi', '哎呀，別笑嘛！搭檔的名號，好記最要緊。']] },
        { t: '我又不會雜耍，取什麼藝名？', aff: 1, re: [['xiaoqi', '會不會雜耍不要緊，會陪我收攤就行了。'], ['xiaoqi', '你就叫「抱箱子的」。怎麼樣，響不響亮？']] },
        { t: '陸家班就你一個，取那個做什麼。', aff: -3, re: [['xiaoqi', '喔。'], ['xiaoqi', '行，我知道了。那陸家班就我一個人叫好了。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，你今天一直翻同一頁，翻過去又翻回來。'], ['xiaoqi', '要不要看我頂碗？不收錢。']],
      opts: [
        { t: '你怎麼知道我都在翻同一頁？', aff: 1, re: [['xiaoqi', '那一頁有油漬啊，亮亮的，晃來晃去好顯眼。'], ['xiaoqi', '好啦，其實是我躲在櫃檯後面偷看。']] },
        { t: '不用了，我想自己坐一下。', aff: -3, re: [['xiaoqi', '喔。那我坐這邊，你坐那邊，我們各坐各的。'], ['xiaoqi', '……你那邊有花生嗎？丟一顆過來。']] },
        { t: '翻到叔父以前寫的字了。', aff: 3, re: [['xiaoqi', '喔。……那我今天不頂碗了。'], ['narr', '陸小七把碗一只一只放回桌上，拉了一張凳子坐下來。'], ['xiaoqi', '你說，我聽。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['xiaoqi', '少掌櫃，你說那六個半夜翻牆的師兄師姐，現在都在幹嘛？']],
      alt: [{ when: () => After171.done('xiaoqi'),   // v198：後話裡大師兄回來過、磕了頭，還說會叫另外五個自己來認
        say: [['xiaoqi', '少掌櫃，你說大師兄現在演到哪個鎮了？'], ['xiaoqi', '他說路上要是碰到另外五個，就叫他們自己來認。我天天坐在台子上等，脖子都長了。']],
        opts: [
          { t: '他們來了，你還認得出來嗎？', aff: 1, re: [['xiaoqi', '認得！有一個打噴嚏一定連打三個，一聽就知道。'], ['xiaoqi', '……倒是他們認不認得我就不知道了。我那時候還沒有桌子高。']] },
          { t: '人家說不定早就忘了。', aff: -3, re: [['xiaoqi', '……忘了就忘了啊。'], ['xiaoqi', '我記得就好。誰打呼、誰會踢被子，我都記得。']] },
          { t: '台子一直在，他們找得到的。', aff: 3, re: [['xiaoqi', '對耶！塔也在，箱子也在，我也在。'], ['xiaoqi', '嘿嘿，我可是唯一沒跑的那個。']] },
        ] }],
      opts: [
        { t: '要不要我幫你打聽他們？', aff: -3, re: [['xiaoqi', '哎呀，不用啦。找回來也是吵架，吵完又跑了。'], ['xiaoqi', '而且他們一個欠我三文，一個欠我一隻雞腿，看到我只會跑更快。']] },
        { t: '大師兄大概還在嫌人打呼。', aff: 1, re: [['xiaoqi', '哈！一定是！'], ['xiaoqi', '……不過他嫌的那個打呼聲，我現在還滿想聽的。']] },
        { t: '說不定也在哪個台子上，想起你。', aff: 3, re: [['xiaoqi', '嘿嘿，想起那個唯一沒跑的笨蛋吧。……這樣也不錯。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，師父木箱的暗格，我放了一樣新東西進去。'], ['xiaoqi', '你猜是什麼？']],
      opts: [
        { t: '是你寫給自己的紙條？', aff: 3, re: [['xiaoqi', '……你怎麼知道！'], ['xiaoqi', '我學師父，寫了一張給以後的自己。寫什麼不告訴你。']] },
        { t: '藏私房錢？', aff: 1, re: [['xiaoqi', '嘿嘿，猜對一半。'], ['xiaoqi', '有私房錢，也有一張紙條。']] },
        { t: '是偷藏的點心吧？', aff: -3, re: [['xiaoqi', '我才不會把點心藏那麼深！'], ['xiaoqi', '……好吧，是有一塊炸糕。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，後院那幾個小孩，今天有一個頂起兩只碗了！']],
      opts: [
        { t: '碗是木頭的吧？', aff: 1, re: [['xiaoqi', '當然！'], ['xiaoqi', '上次碎了十二個瓷碗，我到現在還在賠。']] },
        { t: '才兩只，還早呢。', aff: -3, re: [['xiaoqi', '兩只很厲害了好不好！'], ['xiaoqi', '我第一次也才一只，還頂不到三步。']] },
        { t: '你這個師父當得不錯。', aff: 3, re: [['xiaoqi', '嘿嘿，你再說一次。'], ['xiaoqi', '我師父聽到，大概會笑我。不過笑完會去跟隔壁攤吹牛，說是他教得好。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，今天台下有個大爺丟了一整串錢！'], ['xiaoqi', '分你一半，搭檔嘛。']],
      opts: [
        { t: '你留著，存起來。', aff: 1, re: [['xiaoqi', '存起來又不會下蛋！'], ['xiaoqi', '……好啦，存一半，另一半拿去買炸糕。']] },
        { t: '我又沒上台，不算我的。', aff: -3, re: [['xiaoqi', '你在台下看就算！'], ['xiaoqi', '搭檔的錢就是要分，不分我睡不著。']] },
        { t: '好，拿去買炸糕，一人一半。', aff: 3, re: [['xiaoqi', '嘿嘿，我就知道你會這樣說！'], ['xiaoqi', '明天我去排隊，排多久都沒關係。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，你教我算帳好不好？'], ['xiaoqi', '陸家班的帳，我想自己管。']],
      opts: [
        { t: '好，先從賞錢罐開始記。', aff: 3, re: [['xiaoqi', '好耶！'], ['xiaoqi', '第一筆，九文，外加三顆鈕扣。……鈕扣要怎麼記？']] },
        { t: '你坐得住嗎？', aff: -3, re: [['xiaoqi', '你看不起我喔。'], ['xiaoqi', '好啦，我坐一盞茶就會想翻跟斗。可是翻完我會回來坐的。']] },
        { t: '怎麼突然想學算帳？', aff: 1, re: [['xiaoqi', '師父以前賺多少花多少。'], ['xiaoqi', '我不想跟他一樣，連買新刀的錢都存不下來。']] },
      ] },
  ],
  qiushui: [
    { say: [['qiushui', '……{P}，我哥那盞燈的油快沒了。'], ['qiushui', '以前它不點，油放多久都不會少。現在每天晚上都要添。']],
      opts: [
        { t: '要不要換一盞大一點的燈？', aff: 1, re: [['qiushui', '不用。'], ['qiushui', '我哥喜歡小的。他說燈太亮，反而看不清楚遠的地方。']] },
        { t: '油我去拿，順便擦擦燈罩。', aff: 3, re: [['qiushui', '嗯。'], ['qiushui', '燈罩我擦過了。……你幫我拿著燈，我添油的時候手比較穩。']] },
        { t: '兩盞都點，太費油了吧。', aff: -3, re: [['qiushui', '不費。我添的是魚油。'], ['qiushui', '……所以你今天一直問，大堂怎麼有魚味。']] },
      ],
      love: { say: [['qiushui', '……{P}，我哥那盞燈的油快沒了。'], ['qiushui', '以前都是我一個人添。今天想讓你添。……他應該也想看看你。']],
        opts: [
          { t: '好。大哥，我來添油了。', aff: 3, re: [['narr', '秋水沒說話，把燈遞給你，看著你一點一點把油倒滿。'], ['qiushui', '……倒得很穩。他會放心的。']] },
          { t: '我手笨，灑了怎麼辦？', aff: 1, re: [['qiushui', '灑了就擦，抹布在這裡。'], ['qiushui', '……慢慢倒，我扶著燈。']] },
          { t: '妳添就好，我在旁邊看。', aff: -3, re: [['qiushui', '……嗯。'], ['qiushui', '那你看吧。']] },
        ] } },
    { say: [['qiushui', '……今天你在後門碼頭撐船，我在窗口看到了。'], ['qiushui', '船在原地轉了三圈。']],
      opts: [
        { t: '那船是不是歪的？', aff: -3, re: [['qiushui', '船不歪。'], ['qiushui', '……那條船是我爹做的。']] },
        { t: '我是在練轉彎。', aff: 1, re: [['qiushui', '……轉得很好。'], ['qiushui', '只是你本來要往前。']] },
        { t: '被妳看到了……那教我吧。', aff: 3, re: [['qiushui', '嗯。'], ['qiushui', '槳不要往下壓，要往後推。明天天亮以前，我在碼頭等你。']] },
      ],
      love: { say: [['qiushui', '……今天你在後門碼頭撐船，我在窗口看到了。船在原地轉了三圈。'], ['qiushui', '你說過以後換你撐。照這樣，我們要到老了才划得到下游。']],
        opts: [
          { t: '那船是不是歪的？', aff: -3, re: [['qiushui', '船不歪。'], ['qiushui', '……那條船是我爹做的。']] },
          { t: '我是在練轉彎。', aff: 1, re: [['qiushui', '……轉得很好。'], ['qiushui', '只是你本來要往前。']] },
          { t: '那就慢慢划，划到老。', aff: 3, re: [['qiushui', '……'], ['qiushui', '嗯。槳我教你，慢慢學。反正不急。']] },
        ] } },
    { say: [['qiushui', '……明天要下雨，我爹的腿會痛。'], ['qiushui', '{P}，灶房那罈藥酒，我可以拿一點回去嗎？']],
      opts: [
        { t: '拿整罈去，不夠再泡。', aff: 3, re: [['qiushui', '一點就好。'], ['qiushui', '……我爹會問是誰給的。我就說是你。']] },
        { t: '藥酒很貴，拿一點就好。', aff: -3, re: [['qiushui', '……嗯。'], ['qiushui', '我只拿一點。']] },
        { t: '要不要請大夫去看看？', aff: 1, re: [['qiushui', '看過了。大夫說是老毛病，在水裡泡太久了。'], ['qiushui', '……他找我哥那幾年，天天泡在水裡。']] },
      ],
      love: { say: [['qiushui', '……明天要下雨，我爹的腿會痛。我想拿點藥酒回去。'], ['qiushui', '{P}，我爹問過，那個常來碼頭的人是誰。']],
        opts: [
          { t: '妳怎麼回答他？', aff: 1, re: [['qiushui', '我說，是客棧的人。'], ['qiushui', '……他看了我很久。他大概知道了。']] },
          { t: '下次我陪妳送回去。', aff: 3, re: [['qiushui', '……好。'], ['qiushui', '他話很少，你別怕。他不說話的時候，就是沒有不喜歡。']] },
          { t: '藥酒妳拿去，我就不去了。', aff: -3, re: [['qiushui', '……嗯。'], ['qiushui', '我本來想說，他想見你。']] },
        ] } },
    { say: [['narr', '秋水坐在灶房門口磨刀，磨刀石上的水一圈一圈往外推。'], ['qiushui', '……{P}，你要不要學切魚片？']],
      opts: [
        { t: '大半夜磨刀，怪嚇人的。', aff: -3, re: [['qiushui', '刀要晚上磨，早上才用得到。'], ['qiushui', '……我去別的地方磨。']] },
        { t: '要，切到能透光那種。', aff: 3, re: [['qiushui', '那要三年。'], ['qiushui', '……第一年先學拿刀。手放這裡，不要怕魚。']] },
        { t: '我切的魚片能吃就好。', aff: 1, re: [['qiushui', '能吃是能吃。'], ['qiushui', '……可是太厚的魚片，醬汁吃不進去。']] },
      ],
      love: { say: [['narr', '秋水坐在灶房門口磨刀，磨好了，把刀柄轉過來朝著你。'], ['qiushui', '……{P}，過來。我教你切魚片。我爹說，刀工只教自己人。']] } },
    { say: [['qiushui', '……大堂那面「雲來渡口」的錦旗，可不可以掛高一點？'], ['qiushui', '客人每次看到都要問，問完就一直看我。']],
      opts: [
        { t: '那旗子舊了，收起來也好。', aff: -3, re: [['qiushui', '……不舊。'], ['qiushui', '那是下游的人一針一針縫的。']] },
        { t: '下次有人問，我替妳回答。', aff: 3, re: [['qiushui', '嗯。'], ['qiushui', '……你就說，那幾天是大家一起撐過來的。不是我一個人。']] },
        { t: '掛高一點，更多人看得到。', aff: 1, re: [['qiushui', '……更多人看到，就更多人問。'], ['qiushui', '算了，掛著吧。']] },
      ],
      love: { say: [['qiushui', '……大堂那面「雲來渡口」的錦旗，客人又在問了。'], ['qiushui', '有人問我，是不是這裡的老闆娘。……我沒有回答。']],
        opts: [
          { t: '跟客人說不是就好了。', aff: -3, re: [['qiushui', '我說不是，他們會再問一次，那是誰。'], ['qiushui', '你去說。你話多。']] },
          { t: '妳怎麼不回答？', aff: 1, re: [['qiushui', '不知道怎麼回答。'], ['qiushui', '……我回去想一想。']] },
          { t: '下次妳就點頭。', aff: 3, re: [['narr', '秋水低下頭，耳根紅了，過了好久才擠出一個字。'], ['qiushui', '……好。']] },
        ] } },
    { say: [['qiushui', '……今晚下了一網蝦。很小，可是很甜。'], ['qiushui', '灶火還沒熄，要不要煮來吃？']],
      opts: [
        { t: '滾水燙一下，沾點醬油。', aff: 3, re: [['qiushui', '嗯。你也知道這樣最好吃。'], ['qiushui', '……醬油少一點。蝦自己就有味道。']] },
        { t: '好啊，炸起來配酒。', aff: 1, re: [['qiushui', '炸也可以。'], ['qiushui', '……可是這麼小的蝦，一炸就只剩殼的味道。']] },
        { t: '這麼小，拿去餵貓吧。', aff: -3, re: [['qiushui', '後門那隻貓，今天吃過了。牠吃得比你好。'], ['qiushui', '去坐著。煮好你就知道了。']] },
      ],
      love: { say: [['qiushui', '……今晚下了一網蝦，很小，可是很甜。'], ['qiushui', '我剝好了一碗。你吃，我不餓。']],
        opts: [
          { t: '一起吃。妳剝的，妳也要吃。', aff: 3, re: [['qiushui', '……嗯。'], ['qiushui', '那你剝給我吃。我手上都是蝦殼的味道。']] },
          { t: '我吃過了，妳自己吃吧。', aff: -3, re: [['qiushui', '剝好的蝦，不能放到明天。'], ['qiushui', '你再吃兩隻。剩下的我吃。']] },
          { t: '剝了這麼多，手不痛嗎？', aff: 1, re: [['qiushui', '不痛。比補網輕鬆。'], ['qiushui', '……你快吃，冷了就腥了。']] },
        ] } },
    { say: [['qiushui', '……今天我去下游，送了兩尾魚給那位婆婆。'], ['qiushui', '她摸著船舷說，我撐船的聲音，跟我哥很像。']],
      opts: [
        { t: '下游那麼遠，常跑太累了。', aff: -3, re: [['qiushui', '不累。順水去，回來才逆水。'], ['qiushui', '……婆婆會先煮好薑湯，在岸邊等我。']] },
        { t: '那位婆婆身體還好嗎？', aff: 1, re: [['qiushui', '還好。她孫子會補網了。'], ['qiushui', '……補得很爛。我教了他一下。']] },
        { t: '妳撐船是妳哥教的，當然像。', aff: 3, re: [['qiushui', '嗯。'], ['qiushui', '……以前別人說我像他，我會難過。今天不會了。']] },
      ],
      love: { say: [['qiushui', '……今天我去下游，送了兩尾魚給那位婆婆。'], ['qiushui', '她問我，上次跟我一起來、把魚烤焦的那個人，今天怎麼沒來。']],
        opts: [
          { t: '下次我去，烤兩尾不焦的。', aff: 3, re: [['qiushui', '……焦的也可以。'], ['qiushui', '焦掉的魚刺比較脆。我吃焦的，你吃好的。']] },
          { t: '妳怎麼跟她說？', aff: 1, re: [['qiushui', '我說，你在顧店。'], ['qiushui', '……她笑我，說我講話的時候一直往上游看。']] },
          { t: '下游太遠了，我沒空去。', aff: -3, re: [['qiushui', '那我跟婆婆說，你在練習烤魚。'], ['qiushui', '她叫你先練好再來。']] },
        ] } },
    { say: [['qiushui', '……今晚月亮很圓。'], ['qiushui', '我在後門碼頭。船上還有一個位子。']],
      opts: [
        { t: '今天好累，改天吧。', aff: -3, re: [['qiushui', '……好。'], ['qiushui', '月亮明天就不圓了。']] },
        { t: '我拿兩件外衣就來。', aff: 3, re: [['qiushui', '嗯。'], ['qiushui', '……水上比岸上冷。你記得就好。']] },
        { t: '在院子裡看不一樣嗎？', aff: 1, re: [['qiushui', '不一樣。水裡也有一個月亮。'], ['qiushui', '……在船上，可以看到兩個。伸手一撈，就變成好多個。']] },
      ],
      love: { say: [['qiushui', '……今晚月亮很圓。我在後門碼頭，船上的位子擦乾了。'], ['qiushui', '今天不撐船，就坐著。坐到月亮走到對岸的樹梢。']],
        opts: [
          { t: '今天好累，改天吧。', aff: -3, re: [['qiushui', '……好。'], ['qiushui', '我一個人坐也可以。只是位子擦乾了。']] },
          { t: '月亮走到樹梢要多久？', aff: 1, re: [['qiushui', '半個時辰。'], ['qiushui', '……你要是嫌久，我們可以坐到它走一半。']] },
          { t: '好，我拿外衣，馬上來。', aff: 3, re: [['qiushui', '嗯。'], ['qiushui', '……你的那件拿厚一點的。我靠著你，就不用拿了。']] },
        ] } },
    { say: [['qiushui', '……今天有客人說，我像一塊石頭。'], ['qiushui', '他說跟我講十句話，我只回一句。']],
      opts: [
        { t: '是有一點悶啦。', aff: -3, re: [['qiushui', '嗯。石頭放在水裡，走幾百年都還在那裡。'], ['qiushui', '話多的，被水沖走了。']] },
        { t: '那下次回他兩句。', aff: 1, re: [['qiushui', '……我試試。'], ['qiushui', '第一句說「有魚」。第二句說「慢走」。']] },
        { t: '妳回的那一句，都很實在。', aff: 3, re: [['qiushui', '……嗯。'], ['qiushui', '在水上多說一句話，就可能少聽到一聲喊救命。我習慣了。']] },
      ],
      love: { say: [['qiushui', '……今天有客人說，我像一塊石頭，跟我講十句話，我只回一句。'], ['qiushui', '{P}，你跟我在一起，會不會覺得太安靜？']],
        opts: [
          { t: '有一點，妳多說點嘛。', aff: -3, re: [['qiushui', '……好。'], ['narr', '秋水張了張嘴，最後什麼也沒說，低頭繼續補網。']] },
          { t: '安靜很好，我喜歡陪著妳。', aff: 3, re: [['qiushui', '……'], ['qiushui', '嗯，我也是。……這句不算多說，我只是回你一句。']] },
          { t: '妳話少，我話多，剛好。', aff: 1, re: [['qiushui', '嗯，剛好。'], ['qiushui', '……可是你有時候話太多了，魚會跑掉。']] },
        ] } },
    { say: [['qiushui', '……我在想，要不要把船改大一點。'], ['qiushui', '上次漲水，船一次只能載四個人。我來回撐了十幾趟。']],
      opts: [
        { t: '漲水這種事，不會常有吧。', aff: -3, re: [['qiushui', '有一次，就夠了。'], ['qiushui', '上次最後一趟，有個孩子坐在桶子裡，我用繩子拖著走的。下次我想讓他坐船。']] },
        { t: '木料錢我出，妳說給我聽。', aff: 3, re: [['qiushui', '……嗯。'], ['qiushui', '船頭要寬一點，燈要掛高一點。我明天拿竹枝在地上畫給你看。']] },
        { t: '改大了，一個人撐得動嗎？', aff: 1, re: [['qiushui', '要多練。先練手，再練腳。'], ['qiushui', '……我爹年輕的時候，也是一個人撐大船。他說頭一個月，連筷子都拿不起來。']] },
      ],
      love: { say: [['qiushui', '……我在想，要不要把船改大一點。'], ['qiushui', '大一點，漲水的時候能多載幾個人。平常……也可以多坐一個人。']],
        opts: [
          { t: '現在的船不是剛好嗎？', aff: -3, re: [['qiushui', '你坐下來的時候，腳都伸到水裡了。'], ['qiushui', '你自己沒發現。']] },
          { t: '改大要花多久？', aff: 1, re: [['qiushui', '很久。木頭要先泡水，再陰乾。'], ['qiushui', '……不急。我等得起。']] },
          { t: '那個位子，我先訂了。', aff: 3, re: [['qiushui', '……嗯。'], ['qiushui', '本來就是留給你的。我只是想要它寬一點，你坐著不會擠。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['narr', '秋水靠在大堂的柱子邊睡著了，手裡還抓著半截沒補完的網。'], ['narr', '你一走近，她就睜開了眼睛。'], ['qiushui', '……我沒睡。只是閉一下眼睛。']],
      opts: [
        { t: '閉眼睛還會打呼？', aff: -3, re: [['qiushui', '……我沒有打呼。'], ['qiushui', '……有嗎？']] },
        { t: '網我幫妳收，妳回房睡。', aff: 3, re: [['qiushui', '……嗯。'], ['qiushui', '網別捲，攤平就好。……我明天天亮再補。']] },
        { t: '妳天沒亮就出船，當然累。', aff: 1, re: [['qiushui', '習慣了。'], ['qiushui', '……可是今天水流很急，撐得比較累。']] },
      ],
      love: { say: [['narr', '秋水靠在大堂的柱子邊睡著了，手裡還抓著半截沒補完的網。'], ['narr', '你替她披上外衣。她睜開眼睛，沒有把外衣還給你。'], ['qiushui', '……再一下。你的外衣比較暖。']],
        opts: [
          { t: '我外衣上都是油煙味喔。', aff: -3, re: [['qiushui', '我知道。今天是蔥油餅，昨天是炸魚。'], ['qiushui', '你不要一直說話。']] },
          { t: '那就再睡一下，我在旁邊。', aff: 3, re: [['qiushui', '……嗯。'], ['qiushui', '你不要走。我睡著了，也知道你在不在。']] },
          { t: '回房睡比較舒服吧。', aff: 1, re: [['qiushui', '房裡沒有你的外衣。'], ['qiushui', '……我是說，這裡比較近。']] },
        ] } },
    { say: [['qiushui', '……給你。'], ['narr', '秋水攤開手，掌心是一顆被溪水磨得圓圓的白石頭，上面有一道淡淡的紅紋。'], ['qiushui', '在淺灘撿的。整條溪，只有這一顆是這個樣子。']],
      opts: [
        { t: '妳找了很久吧？謝謝。', aff: 3, re: [['qiushui', '……沒有很久。'], ['qiushui', '三個早上。順便抓了六條魚。']] },
        { t: '真好看，我放在櫃檯上。', aff: 1, re: [['qiushui', '嗯。'], ['qiushui', '……放在算盤旁邊。你算帳算煩了，可以摸一摸，它是涼的。']] },
        { t: '剛好可以拿來壓帳紙。', aff: -3, re: [['qiushui', '它太圓了，壓不住紙。'], ['qiushui', '你放在口袋裡。手沒事做的時候，可以摸一摸。']] },
      ],
      love: { say: [['qiushui', '……給你。'], ['narr', '秋水攤開手，掌心是兩顆被溪水磨得圓圓的白石頭，一大一小，紋路一模一樣。'], ['qiushui', '在同一個淺灘撿到的。大的給你，小的我留著。']],
        opts: [
          { t: '為什麼大的給我？', aff: 1, re: [['qiushui', '因為你比較會掉東西。'], ['qiushui', '……大的，比較不容易掉。']] },
          { t: '一人一顆，像一對。', aff: 3, re: [['qiushui', '……嗯。'], ['qiushui', '我找了三個早上，才找到紋路一樣的兩顆。……你不要弄丟。']] },
          { t: '小的比較可愛，我要小的。', aff: -3, re: [['qiushui', '那你換我。大的我拿著。'], ['qiushui', '可是小的比較會不見。你每天晚上，要拿出來給我看一次。']] },
        ] } },
    { say: [['qiushui', '……沒事。'], ['narr', '秋水把手藏到背後。你看到她指尖有一點血，是魚鉤扎的。']],
      opts: [
        { t: '魚鉤扎到要用酒洗一洗。', aff: 1, re: [['qiushui', '我知道。'], ['qiushui', '……我爹說，扎到的地方要先擠一下血，再洗。']] },
        { t: '妳是打魚的，怎麼還會被扎？', aff: -3, re: [['qiushui', '……打魚的人，才會被扎。'], ['qiushui', '不打魚的人，碰不到魚鉤。']] },
        { t: '手給我，我幫妳包起來。', aff: 3, re: [['qiushui', '……一點點而已。'], ['qiushui', '……嗯。包鬆一點，太緊了明天拉不了網。']] },
      ],
      love: { say: [['qiushui', '……沒事。'], ['narr', '秋水把手藏到背後。你看到她指尖有一點血，是魚鉤扎的。'], ['qiushui', '……你不要皺眉頭。這種傷，我小時候天天有。']],
        opts: [
          { t: '那妳下次小心一點啦。', aff: -3, re: [['qiushui', '……嗯，我會小心。'], ['qiushui', '……你的口氣好像我爹。']] },
          { t: '手給我，我幫妳擠一下血。', aff: 1, re: [['qiushui', '……會痛。'], ['qiushui', '你輕一點。我不是怕痛，是怕你皺眉頭。']] },
          { t: '以前天天有，現在有我包。', aff: 3, re: [['qiushui', '……'], ['qiushui', '……嗯。那你包。包難看一點也沒關係。']] },
        ] } },
    { say: [['qiushui', '……{P}，你過來看。'], ['qiushui', '後門溪裡的水，今天是青灰色的。你猜，明天會怎樣？']],
      opts: [
        { t: '會下雨？', aff: 1, re: [['qiushui', '不會。是上游已經下過了。'], ['qiushui', '……差一點點。你多看幾次就會。']] },
        { t: '猜不到，妳教我看。', aff: 3, re: [['qiushui', '青灰色，是上游下過雨。'], ['qiushui', '……明天水會漲一點，魚會往岸邊游。你記住了，以後換你告訴我。']] },
        { t: '水不都是一個顏色嗎？', aff: -3, re: [['qiushui', '……不是。'], ['qiushui', '你明天早上再來看一次。看久了，就看得出來了。']] },
      ],
      love: { say: [['qiushui', '……{P}，你過來看。'], ['qiushui', '我想把看水色的方法教給你。以後我想出船的時候，你也知道什麼時候該攔我。']],
        opts: [
          { t: '妳自己不是最會看嗎？', aff: 1, re: [['qiushui', '我會看，可是我看了，還是會想出船。'], ['qiushui', '……你學會了，就有人攔我。']] },
          { t: '妳想出船，誰攔得住。', aff: -3, re: [['qiushui', '你在岸上喊吃飯，我就會回來。'], ['qiushui', '上次就是。']] },
          { t: '好。學會了，我就管著妳。', aff: 3, re: [['qiushui', '……嗯。被你管，我不討厭。'], ['qiushui', '水今天是青灰色的，是上游下過雨。……你先記這個。']] },
        ] } },
    { say: [['qiushui', '……你今天一直在嘆氣。'], ['qiushui', '明天天亮以前，跟我出船吧。溪上的霧散開的時候，煩的事也會跟著散。']],
      opts: [
        { t: '我沒事，妳別擔心。', aff: -3, re: [['qiushui', '你剛才又嘆了一口。'], ['qiushui', '……五更，後門。鞋子不要穿新的。']] },
        { t: '我嘆氣了？我自己都沒發現。', aff: 1, re: [['qiushui', '嘆了七次。'], ['qiushui', '……我數的。你嘆一次，我就想一次要怎麼辦。']] },
        { t: '好，我一定起得來。', aff: 3, re: [['qiushui', '嗯。'], ['qiushui', '……起不來的話，我會去敲你的門。敲三下。']] },
      ],
      love: { say: [['qiushui', '……你今天一直在嘆氣。'], ['qiushui', '明天天亮以前，跟我出船。不打魚，只看霧散開。……你靠著我也可以。']] } },
  ],
  laohuai: [
    { say: [['laohuai', '{P}，那把嫁接刀，你這幾天磨了沒有？']],
      opts: [
        { t: '刀鈍了，換一把新的不就好了？', aff: -3, re: [['laohuai', '刀柄上那個字，換不來的，換不來的。'], ['laohuai', '你拿來，老頭子教你磨。水要一滴一滴加，不能像洗菜那樣倒。']] },
        { t: '還沒，看起來還很利。', aff: 1, re: [['laohuai', '看起來利，不一定切得乾淨。'], ['laohuai', '明天一早，老頭子陪你磨。']] },
        { t: '昨晚磨過了，刀柄的字沒碰到。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '磨刀石沾點水就行，不用太用力。刀要常磨，字要留著。']] },
      ] },
    { cond: () => [2, 3, 4].includes(State.month()), say: [['laohuai', '{P}，你上回接的那根桃枝，今天冒芽了。']],
      opts: [
        { t: '冒芽而已，又還沒結果。', aff: -3, re: [['laohuai', '是還沒結果，還沒結果。你跟丫頭小時候一樣急。'], ['laohuai', '她天天去數，數到第三天就問老頭子，桃子是不是被誰先吃了。']] },
        { t: '明天一早我就去看它。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '看歸看，別用手去摸，芽還嫩。頭一回接就接活了，你這孩子手穩。']] },
        { t: '是師父偷偷幫我補過吧？', aff: 1, re: [['laohuai', '老頭子只幫你綁了一圈麻繩。'], ['laohuai', '刀是你下的，芽是它自己冒的。']] },
      ] },
    { cond: () => [2, 3, 4].includes(State.month()), say: [['laohuai', '青苗那孩子種的桃核，今天冒出一點綠了。'], ['laohuai', '就在丫頭那棵樹旁邊。']],
      opts: [
        { t: '冒得出來嗎？桃核那麼硬。', aff: 1, re: [['laohuai', '硬是硬，泡過水、埋得深，就冒得出來。'], ['laohuai', '丫頭以前等不及，隔天就把它挖出來看。看完再埋回去，隔天又挖。']] },
        { t: '兩棵樹並排長，像一家人。', aff: 3, re: [['laohuai', '好，好……就是這個意思。'], ['laohuai', '大的在旁邊擋風，小的就長得直。']] },
        { t: '那裡太擠了，移到別處吧。', aff: -3, re: [['laohuai', '……移啊。'], ['laohuai', '它才剛冒頭，一移就要從頭來過。老頭子再想想。']] },
      ] },
    { say: [['laohuai', '{P}，你今天沖的蜜水，剛剛好。']],
      opts: [
        { t: '師父上次嫌太甜，我少放了一匙。', aff: 3, re: [['laohuai', '好，好。你記得。'], ['laohuai', '剛剛好的甜，喝了才不會口乾。這一碗，老頭子喝得很舒服。']] },
        { t: '我隨便沖的，沒想那麼多。', aff: -3, re: [['laohuai', '哈，那你手巧，你手巧。'], ['laohuai', '老頭子沖了一輩子，十回有八回太甜。你明天再隨便沖一碗，老頭子等著。']] },
        { t: '蜜是師父的，我只是沖而已。', aff: 1, re: [['laohuai', '蜜是蜂釀的，老頭子也只是收而已。'], ['laohuai', '大家都只做一點點，才有這一碗。']] },
      ] },
    { say: [['laohuai', '{P}，老頭子今天蹲著除了一下午的草。'], ['laohuai', '這會兒腰直不起來了。']],
      opts: [
        { t: '年紀大了，就別逞強了。', aff: -3, re: [['laohuai', '是，老頭子年紀大了，年紀大了。'], ['laohuai', '那你來扶一把。……輕一點，輕一點，腰還沒跟上來。']] },
        { t: '下次除草讓我來。', aff: 1, re: [['laohuai', '你來？好，好。'], ['laohuai', '草要連根拔，不然三天就長回來。老頭子在旁邊看著。']] },
        { t: '我去燒熱水，給師父敷一敷。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '以前在果園，也是熱布巾往腰上一按，燙是燙，隔天又能下地了。']] },
      ] },
    { say: [['laohuai', '{P}，你知道鎮上的人以前叫老頭子什麼嗎？'], ['laohuai', '叫「槐半仙」。']],
      opts: [
        { t: '半仙？師父會算命嗎？', aff: 1, re: [['laohuai', '不會，不會。'], ['laohuai', '老頭子只算得出哪棵樹哪天開花。人的事，老頭子算不準。']] },
        { t: '一棵樹結三種果，當然是半仙。', aff: 3, re: [['laohuai', '好，好。你也聽說了。'], ['laohuai', '等你學會了，老頭子就叫你小半仙。']] },
        { t: '聽起來像江湖上騙錢的。', aff: -3, re: [['laohuai', '老頭子也這麼想，所以誰叫都不應。'], ['laohuai', '就只有一回沒忍住。人家喊「槐半仙，{你}鞋帶掉了」，老頭子就回頭了。']] },
      ] },
    { say: [['laohuai', '{P}，老頭子想在櫃檯上放一罐蜂蜜，給客人沾著吃。'], ['laohuai', '不收錢。']],
      opts: [
        { t: '客棧是做生意的，不能白送。', aff: -3, re: [['laohuai', '是，是做生意的。那一人只給一小勺，一小勺。'], ['laohuai', '沾了蜜，饅頭會多吃兩個。老頭子昨天站在旁邊數過了。']] },
        { t: '好，我再放一把小木匙。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '老伴以前在市集也是這樣，誰路過都讓人家嚐一口。甜的東西，要分給大家吃。']] },
        { t: '一罐撐不了幾天吧？', aff: 1, re: [['laohuai', '撐幾天算幾天。'], ['laohuai', '蜂箱裡還多著，不礙事，不礙事。']] },
      ] },
    { say: [['narr', '外頭下起了雨。槐伯坐在灶房門口，一直沒有回房。'], ['laohuai', '{P}，下這種雨的晚上，老頭子都睡不太著。']],
      opts: [
        { t: '這雨不大，明天就停了。', aff: 1, re: [['laohuai', '老頭子知道。'], ['laohuai', '大水那年，頭一天下的雨也不大。']] },
        { t: '師父想太多了，這裡又不會淹。', aff: -3, re: [['laohuai', '是，不會淹，不會淹。'], ['laohuai', '老頭子也知道。……你要是還不睏，陪老頭子去看一眼水溝，看完老頭子就去睡。']] },
        { t: '我泡壺熱茶，陪師父聽一會兒。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '有人坐在旁邊，雨聲聽起來就只是雨聲了。']] },
      ] },
    { say: [['laohuai', '{P}，嫁接最難的不是下刀。'], ['laohuai', '是接上去以後，等它自己長在一起。']],
      opts: [
        { t: '要等多久？', aff: 1, re: [['laohuai', '快的一個月，慢的一整年。'], ['laohuai', '急不來的，急不來的。你先去吃飯。']] },
        { t: '等太久了，我想學快一點的。', aff: -3, re: [['laohuai', '那老頭子教你一個快的，砍柴。'], ['laohuai', '一刀下去，馬上就有柴了。……你真的要學這個？']] },
        { t: '我跟師父，也是慢慢長在一起的。', aff: 3, re: [['laohuai', '……你這孩子。'], ['laohuai', '好，好。老頭子這根老枝，還接得上你這根新枝，夠了。']] },
      ] },
    { say: [['laohuai', '{P}，老頭子記性越來越差了。'], ['laohuai', '種樹的事，想請你一條一條幫老頭子記下來。']],
      opts: [
        { t: '師父慢慢說，我一條一條寫。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '頭一條：梨樹怕水，桃樹怕懶人。……這句也寫上去。']] },
        { t: '這些書上都有吧？', aff: -3, re: [['laohuai', '書上寫的是別人家的樹，不是咱們後院這幾棵。'], ['laohuai', '第三棵怕曬，第五棵愛喝淘米水。書上哪會寫這個？來，寫，寫。']] },
        { t: '直接教我不就好了？', aff: 1, re: [['laohuai', '教是要教。'], ['laohuai', '可是寫下來，以後你忘了還有地方翻。老頭子不在了，也有地方翻。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['laohuai', '{P}，牆上那把小鋤頭，老頭子今天拿下來擦了。'], ['laohuai', '柄上還有丫頭咬出來的牙印。她那陣子換牙，等老頭子收工等得無聊，就蹲在田邊咬它。']],
      opts: [
        { t: '那要不要給它上一層漆？', aff: -3, re: [['laohuai', '上漆啊……'], ['laohuai', '上了漆，牙印就看不見了。老頭子想想，還是不上了。']] },
        { t: '擦好了，掛回原來的地方吧。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '掛在那裡，老頭子每天出門都看得到。這樣好。']] },
        { t: '牙印？她牙口真好。', aff: 1, re: [['laohuai', '好得很，好得很。'], ['laohuai', '啃桃子連核都想咬開。']] },
      ] },
    { say: [['laohuai', '{P}，老頭子想教你，讓一棵樹結兩種果子。'], ['laohuai', '等你學會了，這一手就是你的了。']],
      opts: [
        { t: '三種不行嗎？', aff: 1, re: [['laohuai', '三種要等你手更穩。'], ['laohuai', '老頭子學了十年，才接得出三種。']] },
        { t: '一棵樹結兩種，不會打架嗎？', aff: -3, re: [['laohuai', '打架？哈……'], ['laohuai', '樹不會打架。倒是摘果子的人會打架，丫頭跟隔壁的小子就打過。']] },
        { t: '那我想接桃跟李，一紅一黃。', aff: 3, re: [['laohuai', '好，好。桃跟李是親戚，接得上。'], ['laohuai', '你挑得好。開花的時候，一棵樹兩種顏色。']] },
      ] },
    { say: [['laohuai', '{P}，老頭子新編了一頂草帽，給你的。']],
      opts: [
        { t: '好，下田的時候我天天戴。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '帽簷編寬了一點。你脖子白，曬了會脫皮。']] },
        { t: '這頂不會又被拿去給稻草人吧？', aff: -3, re: [['laohuai', '哈，難說，難說。'], ['laohuai', '你戴緊一點，別隨手亂放。']] },
        { t: '師父自己那頂呢？', aff: 1, re: [['laohuai', '稻草人戴著呢。'], ['laohuai', '老頭子再編一頂就是了，手閒著也是閒著。']] },
      ] },
    { say: [['laohuai', '{P}，桃樹下那箱蜂，今天分了一窩出去。'], ['laohuai', '新蜂王帶著一半的蜂，飛到牆外的大樹上了。']],
      opts: [
        { t: '蜂少一半，蜜也少一半嗎？', aff: -3, re: [['laohuai', '你這孩子，就惦記著蜜。'], ['laohuai', '……少一點，過一陣子就多回來了。']] },
        { t: '分出去的，還會回來嗎？', aff: 1, re: [['laohuai', '不回來了。'], ['laohuai', '不過沒關係，牠們在別處也會釀蜜。']] },
        { t: '要不要收回來，再做一個蜂箱？', aff: 3, re: [['laohuai', '好，好。明天一早，老頭子教你收蜂。'], ['laohuai', '不用怕，蜂分家的時候吃得飽飽的，不螫人。']] },
      ] },
    { say: [['laohuai', '{P}，老頭子今天學會了一件事。'], ['laohuai', '跟客人說「歡迎再來」。以前在果園，老頭子只跟樹說話。']],
      opts: [
        { t: '樹會回話嗎？', aff: 1, re: [['laohuai', '會的，用葉子回。'], ['laohuai', '不過客人回得快一點。']] },
        { t: '師父聲音那麼小，客人聽得到嗎？', aff: -3, re: [['laohuai', '聽不到啊？那老頭子明天大聲一點，大聲一點。'], ['laohuai', '老頭子去後院練練，先跟那幾棵白菜說「歡迎再來」。']] },
        { t: '師父說得好，客人都笑了吧？', aff: 3, re: [['laohuai', '笑了，笑了。'], ['laohuai', '有個小娃娃還跟老頭子揮手。老頭子揮了好久，揮到他拐過街角。']] },
      ] },
  ],
  huiming: [
    { say: [['huiming', '阿彌陀佛。施主，今日有位客人往櫃檯上那只缽裡丟了三文錢。'], ['huiming', '他大概以為貧僧在化緣。']],
      opts: [
        { t: '三文錢，正好拿去買豆腐。', aff: 1, re: [['huiming', '施主說得是。'], ['huiming', '三文錢剛好一塊。貧僧明天做成菜，還給那位客人。']] },
        { t: '多擺幾只缽，說不定收得更多。', aff: -3, re: [['huiming', '阿彌陀佛。'], ['huiming', '那只缽是盛飯的。施主這句話，貧僧聽了有點不自在。']] },
        { t: '我在缽旁寫張紙：這只缽只收飯。', aff: 3, re: [['huiming', '哈哈哈，善哉，善哉。'], ['huiming', '只收飯。施主懂這只缽。']] },
      ] },
    { say: [['huiming', '施主，今日有位客人點了「留一塊」。'], ['huiming', '他問貧僧，為什麼盤子裡總有一塊特別大。']],
      opts: [
        { t: '禪師就說：大的給你。', aff: 3, re: [['huiming', '善哉。貧僧就是這麼說的。'], ['huiming', '那位客人愣了一下，把最大的那塊夾給了同桌的老母親。']] },
        { t: '大概是禪師刀工不好吧。', aff: -3, re: [['huiming', '阿彌陀佛。'], ['huiming', '貧僧的刀工，切豆腐絲可以穿針。那一塊大，是故意的。']] },
        { t: '切得一樣大，客人就不問了。', aff: 1, re: [['huiming', '切得一樣大，就不叫「留一塊」了。'], ['huiming', '這道菜，總要有一塊是留給人的。']] },
      ] },
    { say: [['huiming', '施主，今日跑堂拿架子上那只缺口的粗碗，盛了一碗粥端給客人。'], ['huiming', '貧僧本來想攔，後來又想，碗本來就是盛飯的。']],
      opts: [
        { t: '缺口沒割到客人的嘴吧？', aff: 1, re: [['huiming', '沒有。貧僧早就把缺口磨平了。'], ['huiming', '就是想著，總有一天它還會再盛飯。']] },
        { t: '缺口的碗端出去，客人會嫌的。', aff: -3, re: [['huiming', '施主說得是。'], ['huiming', '……只是那只碗，是貧僧俗家唯一剩下的東西。']] },
        { t: '那只碗，總算又盛到熱粥了。', aff: 3, re: [['huiming', '善哉。'], ['huiming', '它在塌掉的灶台底下埋了那麼多年。今日盛了一碗熱的，貧僧看了很歡喜。']] },
      ] },
    { say: [['huiming', '施主，今日有位客人說，貧僧的素鱔絲一點也不像鱔魚。'], ['huiming', '要是從前，貧僧大概要難過三天。']],
      opts: [
        { t: '那禪師今天難過了多久？', aff: 3, re: [['huiming', '哈哈，善哉。'], ['huiming', '一盞茶的工夫。那位客人後來又添了一碗飯，貧僧就不難過了。']] },
        { t: '那禪師要不要改改做法？', aff: -3, re: [['huiming', '阿彌陀佛。'], ['huiming', '貧僧說過不再問「像不像」了。施主這一問，又把貧僧拉回去了。']] },
        { t: '那他吃完了嗎？', aff: 1, re: [['huiming', '吃完了，連醬汁都拌了飯。'], ['huiming', '不像，可是好吃。貧僧覺得這樣也好。']] },
      ] },
    { say: [['huiming', '施主，灶上還溫著一碗粥。'], ['huiming', '貧僧看施主從早忙到晚，連一口熱的都沒吃。']],
      opts: [
        { t: '我不餓，禪師別管了。', aff: -3, re: [['huiming', '阿彌陀佛。'], ['huiming', '……那貧僧把它留在灶上。施主半夜餓了，記得它還在。']] },
        { t: '禪師怎麼知道我沒吃？', aff: 1, re: [['huiming', '施主的碗筷，從中午擺到現在都沒動過。'], ['huiming', '貧僧收碗的時候，順便看了一眼。']] },
        { t: '禪師也盛一碗，陪我吃。', aff: 3, re: [['huiming', '善哉。'], ['huiming', '那貧僧把醬瓜也端出來。藏在米缸後面，跑堂不知道。']] },
      ] },
    { say: [['huiming', '施主，貧僧今日看見施主吃紅燒肉，吃到一半就放下筷子了。'], ['huiming', '是因為貧僧在旁邊嗎？']],
      opts: [
        { t: '嗯，怕禪師聞了心裡難受。', aff: 3, re: [['huiming', '善哉，施主有心了。'], ['huiming', '不過施主放心吃。貧僧聞到那個味道，只會想起家父，不難受。']] },
        { t: '沒有啦，只是吃飽了。', aff: 1, re: [['huiming', '出家人不打誑語，施主倒是可以。'], ['huiming', '那貧僧就當施主是吃飽了。']] },
        { t: '禪師管得也太多了吧。', aff: -3, re: [['huiming', '阿彌陀佛。施主說得是。'], ['huiming', '貧僧只是怕施主沒吃飽，是貧僧多嘴了。']] },
      ] },
    { say: [['huiming', '施主，貧僧的念珠斷了線，珠子滾了一地。'], ['huiming', '撿回一百零七顆，還差一顆。']],
      opts: [
        { t: '少一顆，還能用嗎？', aff: 1, re: [['huiming', '能用。'], ['huiming', '只是每次數到最後，心裡會空一下。']] },
        { t: '我拿燈，一起在灶房找。', aff: 3, re: [['narr', '最後一顆珠子卡在灶台的磚縫裡，是你用筷子挑出來的。'], ['huiming', '善哉。一百零八顆，一顆不少。'], ['huiming', '施主的眼力比貧僧好，筷子也用得比貧僧巧。']] },
        { t: '反正是念經用的，少一顆沒差。', aff: -3, re: [['huiming', '阿彌陀佛。'], ['huiming', '每一顆都陪貧僧念過經。貧僧明早自己再找。']] },
      ] },
    { say: [['huiming', '施主有沒有發現，貧僧現在進門，都會先說一聲「回來了」。'], ['huiming', '從前到處雲遊，不管進哪一扇門，貧僧都只說「打擾了」。']],
      opts: [
        { t: '出家人說「回來了」，不算破戒嗎？', aff: -3, re: [['huiming', '阿彌陀佛。戒律裡沒有這一條。'], ['huiming', '……不過被施主這麼一問，貧僧明天進門，又不知道該說什麼了。']] },
        { t: '那我以後都回一句：吃了沒？', aff: 3, re: [['huiming', '善哉。'], ['huiming', '就是這一句。貧僧走過千家門，最想聽的就是這一句。']] },
        { t: '有嗎？我沒注意。', aff: 1, re: [['huiming', '施主沒注意也好。'], ['huiming', '表示這句話，貧僧已經說得很順口了。']] },
      ] },
    { say: [['huiming', '施主有沒有想吃的菜？貧僧用素的做給施主。']],
      opts: [
        { t: '素的紅燒魚，做得出來嗎？', aff: 1, re: [['huiming', '做得出來。魚皮用豆皮，魚肉用山藥。'], ['huiming', '只是魚刺……貧僧還在想。']] },
        { t: '素的再像，也不是真的。', aff: -3, re: [['huiming', '施主說得對。所以貧僧早就不做「像」的菜了，只做好吃的菜。'], ['huiming', '……只是這句話，施主說得有點重。']] },
        { t: '想吃禪師自己最愛吃的那道。', aff: 3, re: [['huiming', '貧僧最愛吃的啊……'], ['huiming', '一碗白粥，配一塊豆腐乳。貧僧從進寺門第一天吃到現在，從來沒吃膩過。'], ['huiming', '明早貧僧多煮一份。這道菜不用仿什麼，施主別笑。']] },
      ] },
    { say: [['huiming', '施主，貧僧今晚想到屋頂上打坐。'], ['huiming', '屋頂離天近一點，貧僧想跟家父說幾句話。']],
      opts: [
        { t: '出家人還跟俗家的人說話？', aff: -3, re: [['huiming', '阿彌陀佛。'], ['huiming', '出了家，他也還是貧僧的爹。']] },
        { t: '我拿個蒲團上去給禪師。', aff: 3, re: [['huiming', '善哉。瓦片涼，貧僧的腿又容易麻。'], ['huiming', '施主想得周到。等貧僧說完了，下來陪施主喝杯茶。']] },
        { t: '禪師要跟他說什麼？', aff: 1, re: [['huiming', '說貧僧找到那句話了，也找到吃飯的地方了。'], ['huiming', '其他的，就讓貧僧自己跟他說吧。']] },
      ] },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['huiming', '施主，貧僧發現自己現在分東西，都會把大的推給別人。'], ['huiming', '今早分饅頭，貧僧把大的給了跑堂，跑堂嚇了一跳。']],
      opts: [
        { t: '那是禪師的爹教的。', aff: 3, re: [['huiming', '善哉。施主記得。'], ['huiming', '家父只教了貧僧一句話，貧僧用了三十年才學會。']] },
        { t: '那禪師自己吃小的？', aff: 1, re: [['huiming', '小的也是饅頭。'], ['huiming', '吃進肚子裡，一樣暖。']] },
        { t: '跑堂大概以為饅頭有問題。', aff: -3, re: [['huiming', '哈哈，善哉。'], ['huiming', '他確實掰開來看了半天。貧僧下次會先說一聲。']] },
      ] },
    { say: [['huiming', '施主，紅燒肉是什麼味道？'], ['huiming', '貧僧小時候吃過，可是只記得燙，味道忘光了。你說給貧僧聽聽，貧僧不做，只是想聽。']],
      opts: [
        { t: '說不清楚，要吃了才知道。', aff: 1, re: [['huiming', '那就難了，貧僧又不能吃。'], ['huiming', '……不過家父也是這麼說的。他說，用嘴講不清楚，張嘴就對了。']] },
        { t: '鹹裡帶甜，咬下去有湯汁。', aff: 3, re: [['huiming', '善哉……鹹裡帶甜。'], ['huiming', '聽起來，跟家父燒的差不多。貧僧聽聽就夠了。']] },
        { t: '禪師要不要偷嚐一口？', aff: -3, re: [['huiming', '阿彌陀佛！'], ['huiming', '施主，你這是在考貧僧的定力。……貧僧不嚐。']] },
      ] },
    { say: [['huiming', '施主，貧僧教你一個法子。'], ['huiming', '睡不著的時候，就數自己的呼吸，數到十，再從一開始。']],
      opts: [
        { t: '數著數著，會不會更清醒？', aff: -3, re: [['huiming', '會的。'], ['huiming', '那就從頭數。施主別跟自己的呼吸較勁就好。']] },
        { t: '數羊不行嗎？', aff: 1, re: [['huiming', '數羊也行。'], ['huiming', '只是羊數多了，貧僧會想到羊肉湯。阿彌陀佛。']] },
        { t: '好，今晚就試，數不到十最好。', aff: 3, re: [['huiming', '善哉。'], ['huiming', '貧僧從當小沙彌數到現在，從來沒數到十過。……都睡著了。']] },
      ] },
    { say: [['huiming', '施主，今晚吃飯的時候，貧僧發現大家替貧僧留了一個位子。'], ['huiming', '就在施主對面。']],
      opts: [
        { t: '那位子以後就是禪師的。', aff: 3, re: [['huiming', '善哉。'], ['huiming', '中間隔著一張飯桌，剛剛好。']] },
        { t: '可能是那張凳子會晃，沒人坐。', aff: -3, re: [['huiming', '凳子是有點晃，貧僧拿一片筍乾墊著了。'], ['huiming', '施主晚一點再收。那片筍乾，明早還要下鍋。']] },
        { t: '是誰留的？', aff: 1, re: [['huiming', '貧僧沒問。'], ['huiming', '是誰都好。貧僧坐下去的時候，大家都沒抬頭，就像本來就該是這樣。']] },
      ] },
    { say: [['huiming', '施主，貧僧在想，往後要是又去雲遊……'], ['huiming', '走到哪裡，都會寫信回來。']],
      opts: [
        { t: '禪師還要走嗎？', aff: 1, re: [['huiming', '暫時不走。'], ['huiming', '貧僧只是說「往後要是」。出家人說話，總要留一點餘地。']] },
        { t: '信裡記得寫，那天吃了什麼。', aff: 3, re: [['huiming', '善哉。'], ['huiming', '每一封都寫。吃得好要寫，吃不好也寫。']] },
        { t: '禪師的字，我看得懂嗎？', aff: -3, re: [['huiming', '阿彌陀佛。'], ['huiming', '貧僧小時候字寫不好，師父罰抄了三年經，現在的字是很端正的。施主這一問，貧僧有點不服。']] },
      ] },
  ],
  xueshou: [
    { say: [['xueshou', '{小子|丫頭}，坐下。'], ['xueshou', '你今天晚飯只扒了兩口。這碗不吃完，你別想上樓。']],
      opts: [
        { t: '你怎麼知道我只吃兩口？', aff: 1, re: [['xueshou', '本座在灶房門口看的。'], ['xueshou', '掌櫃自己不好好吃飯，客人吃得再飽也沒用。']] },
        { t: '我不餓，晚上吃多不好。', aff: -3, re: [['xueshou', '誰問你餓不餓了。'], ['xueshou', '碗擱在這裡。你什麼時候想吃，本座再熱。']] },
        { t: '……是麵？我真的餓了。', aff: 3, re: [['xueshou', '本座知道。你算帳的時候，肚子叫了三次。'], ['xueshou', '吃。湯也要喝完。本座的意思是，本座就坐在這裡看你喝完。']] },
      ],
      love: { say: [['xueshou', '{小子|丫頭}，坐下。'], ['xueshou', '本座說過要替你做一輩子的飯。今天晚飯你只吃兩口，那一頓不算，重做。']] } },
    { say: [['xueshou', '今天有個客人著了涼，本座替他熬了一碗白粥。'], ['xueshou', '端過去的時候，本座先說了：「燙，吹一吹再吃。」他沒有跑。']],
      opts: [
        { t: '粥裡放了什麼？', aff: 1, re: [['xueshou', '米、水、幾絲薑。'], ['xueshou', '還有一撮鹽。這次本座一點紅都沒放。']] },
        { t: '他沒跑，是病得跑不動吧。', aff: -3, re: [['xueshou', '……'], ['xueshou', '本座去看看他還在不在。']] },
        { t: '那句話你說得很好。', aff: 3, re: [['xueshou', '哼。是你教的。'], ['xueshou', '本座只是照著說。他吃完，還跟本座說了一聲謝謝。']] },
      ],
      love: { say: [['xueshou', '今天有個客人著了涼，本座替他熬了白粥，先說了一句「燙，吹一吹再吃」。他沒有跑。'], ['xueshou', '……本座在想，第一個跟本座說「吹一吹」的人，是你。']],
        opts: [
          { t: '以後你病了，我替你吹。', aff: 3, re: [['xueshou', '本座不會病。'], ['xueshou', '……要是病了，就照你說的。不准跟別人說。']] },
          { t: '一碗粥而已，記這麼清楚？', aff: -3, re: [['xueshou', '……一碗粥而已。'], ['xueshou', '本座記性太好，是本座的錯。']] },
          { t: '你現在也會照顧人了。', aff: 1, re: [['xueshou', '本座一直都會。'], ['xueshou', '……只是以前，沒有人敢讓本座照顧。']] },
        ] } },
    { say: [['xueshou', '{小子|丫頭}，那張寫著「好吃」的紙條，本座今天差點洗壞。'], ['xueshou', '收在懷裡忘了拿出來，衣服都下水了。']],
      opts: [
        { t: '一張紙條，壞了就壞了。', aff: -3, re: [['xueshou', '……壞了就壞了？'], ['xueshou', '本座等了二十年的兩個字。你說得真輕鬆。']] },
        { t: '還看得清楚嗎？我幫你晾。', aff: 3, re: [['xueshou', '還看得清楚。宗主寫字下筆很重。'], ['xueshou', '……晾乾了，你幫本座壓在帳本裡。那裡平，本座每天都看得到。']] },
        { t: '下次收在盒子裡吧。', aff: 1, re: [['xueshou', '盒子本座找了。'], ['xueshou', '……是醃菜罈的蓋子改的。不准笑。']] },
      ],
      love: { say: [['xueshou', '{小子|丫頭}，那張寫著「好吃」的紙條，本座今天差點洗壞。'], ['xueshou', '本座這輩子聽過的好話，一隻手數得完。紙條是一句。你答應本座的那天，是另一句。']],
        opts: [
          { t: '還看得清楚嗎？我幫你晾。', aff: 1, re: [['xueshou', '還看得清楚。'], ['xueshou', '晾乾了，你幫本座壓在帳本裡。那裡平。']] },
          { t: '那我以後每天說一句。', aff: 3, re: [['xueshou', '……你說的。那今天的還沒說。'], ['xueshou', '不急，你想好再說。本座先把鍋洗完。']] },
          { t: '一張紙條，壞了就壞了。', aff: -3, re: [['xueshou', '你再說一次。'], ['xueshou', '……算了。你去拿漿糊來，破的地方本座自己黏。']] },
        ] } },
    { say: [['xueshou', '本座今天試了一種新的皂角，搓了半個時辰。'], ['narr', '他攤開雙手，還是紅的，只是紅得發亮。']],
      opts: [
        { t: '是有點嚇人，再搓搓看。', aff: -3, re: [['xueshou', '……'], ['xueshou', '本座再去搓。搓到皮掉了為止。']] },
        { t: '要不要試試用醋泡？', aff: 1, re: [['xueshou', '泡過。泡完整間灶房都是醋味。'], ['xueshou', '小二以為本座在醃東西，一直跑來問什麼時候能吃。']] },
        { t: '不用洗，我看習慣了。', aff: 3, re: [['xueshou', '哼。那剩下的皂角，本座拿去洗鍋。洗鍋倒是很好用。'], ['xueshou', '……你剛才說的，是真話吧？']] },
      ],
      love: { say: [['narr', '血手廚魔坐在灶邊，搓著一雙通紅的手。'], ['xueshou', '{小子|丫頭}。你牽本座的手的時候……會不會嫌它紅？']],
        opts: [
          { t: '不會，它很暖。', aff: 3, re: [['xueshou', '……灶房出來的手，當然暖。'], ['xueshou', '哼。那你多牽一下。本座的意思是……就是字面上的意思。']] },
          { t: '有一點，不過我忍得住。', aff: -3, re: [['xueshou', '……忍得住。'], ['xueshou', '本座知道了。本座不會讓你忍。']] },
          { t: '你搓這麼久，手不痛嗎？', aff: 1, re: [['xueshou', '不痛。本座的手比砧板還硬。'], ['xueshou', '……你問這個，就是不嫌了。那坐過來一點。']] },
        ] } },
    { say: [['xueshou', '{小子|丫頭}，你聽本座說一句。'], ['xueshou', '「今天的菜，你一口都別想剩下。」……這句聽起來，像不像在招呼客人？']],
      opts: [
        { t: '很像，挺好的。', aff: -3, re: [['xueshou', '……你剛剛眼睛往旁邊看了一下。'], ['xueshou', '本座要聽的是真話，不是客氣話。']] },
        { t: '老實說，像在下戰書。', aff: 3, re: [['xueshou', '哼，本座就知道。'], ['xueshou', '你肯說實話，本座才改得了。你說，要換成什麼？']] },
        { t: '改成「請慢用」吧。', aff: 1, re: [['xueshou', '請、慢、用。……就這樣？'], ['xueshou', '這麼短，客人怎麼知道本座有多用心？']] },
      ],
      love: { say: [['xueshou', '{小子|丫頭}，你聽本座說一句。'], ['xueshou', '「你這輩子別想吃別人做的飯。」……這句本座想了很久。聽起來是不是太兇？']],
        opts: [
          { t: '換個說法比較好聽。', aff: 1, re: [['xueshou', '換什麼說法？'], ['xueshou', '……「本座做的飯，你吃一輩子。」好像也沒有比較不兇。']] },
          { t: '兇，可是我聽懂了。', aff: 3, re: [['xueshou', '還是兇？本座已經改過三次了。'], ['xueshou', '本座的意思是，你想吃什麼都跟本座說。就這樣，沒有別的意思。']] },
          { t: '那我偶爾吃外面也不行？', aff: -3, re: [['xueshou', '……本座沒說不行。'], ['xueshou', '你想去就去。本座去洗鍋了。']] },
        ] } },
    { say: [['xueshou', '那個端了十二趟紅麴燒肉的小二，今天跑來說要跟本座學切菜。'], ['xueshou', '本座說：「學不會，{你}別想走出灶房。」他居然點頭了。']],
      alt: [{ when: () => After171.done('xueshou'),   // v198：後話裡小二（十二）已經拿到出師刀了
        say: [['xueshou', '十二今天自己掌了一道菜。本座在旁邊站了一刻鐘，一句話都沒說。'], ['xueshou', '客人把盤子吃空了。本座……去後院站了一下。']],
        opts: [
          { t: '你是去後院偷笑吧？', aff: 3, re: [['xueshou', '……本座沒有笑。'], ['xueshou', '是風吹的。嘴角會動，是風吹的。']] },
          { t: '他再學下去，你就沒事做了。', aff: -3, re: [['xueshou', '沒事做？'], ['xueshou', '……本座還有一個人的飯要管。你今天晚飯又只扒兩口，當本座沒看見。']] },
          { t: '你為什麼一句話都不說？', aff: 1, re: [['xueshou', '本座一開口，他的手就抖。'], ['xueshou', '……等他聽了不抖，本座再說。']] },
        ],
        love: { say: [['xueshou', '十二今天自己掌了一道菜，客人把盤子吃空了。他高興得把整個灶台都擦了一遍。'], ['xueshou', '只有最裡面那口鍋，他沒敢碰。他記得，那是替你做飯用的。']],
          opts: [
            { t: '十二手藝那麼好，以後給他煮吧。', aff: -3, re: [['xueshou', '……給他煮？'], ['xueshou', '本座說的是一輩子。你這句話，本座當沒聽到。']] },
            { t: '那口鍋，你也擦一擦吧。', aff: 1, re: [['xueshou', '早上擦過了，晚上又擦了一次。'], ['xueshou', '替你煮的東西，本座連鍋都要顧好。']] },
            { t: '那今晚用那口鍋煮什麼？', aff: 3, re: [['xueshou', '你想吃什麼，就煮什麼。'], ['xueshou', '……本座本來就在等你問。']] },
          ] } }],
      opts: [
        { t: '他聽懂你的意思了。', aff: 3, re: [['xueshou', '哼。他說他知道，本座只是會留他吃飯。'], ['xueshou', '……這個小二，本座會好好教。']] },
        { t: '他是被你嚇傻了吧？', aff: -3, re: [['xueshou', '……'], ['xueshou', '你也覺得，只有嚇傻的人才會靠近本座？']] },
        { t: '你可別真的不讓人走。', aff: 1, re: [['xueshou', '本座的意思是，學到會為止。'], ['xueshou', '……天黑了本座會讓他回家，還會讓他帶一碗湯回去。']] },
      ],
      love: { say: [['xueshou', '那個端了十二趟紅麴燒肉的小二，今天跑來說要跟本座學切菜。'], ['xueshou', '本座答應了。不過本座跟他說，灶上最裡面那口鍋不准碰，那是替你做飯用的。']],
        opts: [
          { t: '小二學會了，我也不用你煮了吧。', aff: -3, re: [['xueshou', '他現在切一根蘿蔔，要一炷香。'], ['xueshou', '等他煮得出你要吃的，你早就餓死了。本座不准。']] },
          { t: '好，那口鍋誰都不准碰。', aff: 3, re: [['xueshou', '哼。你也知道。'], ['xueshou', '本座明天把它擦亮。替你煮的東西，本座連鍋都要顧好。']] },
          { t: '你連鍋都分好了？', aff: 1, re: [['xueshou', '分好了。'], ['xueshou', '外面那幾口煮客人的，最裡面那口煮你的。本座從來沒弄混過。']] },
        ] } },
    { say: [['xueshou', '{小子|丫頭}，本座這陣子記了一本帳。'], ['xueshou', '你吃什麼、剩什麼，本座都寫下來了。']],
      opts: [
        { t: '我吃什麼不用你管。', aff: -3, re: [['xueshou', '本座管的是鍋。鍋裡剩多少，本座當然要知道。'], ['xueshou', '你昨天剩了三塊蘿蔔，本座還沒跟你算帳。']] },
        { t: '你連這個都記？', aff: 1, re: [['xueshou', '記。本座在總壇記了二十年宗主的。'], ['xueshou', '只是宗主從來不剩，本座什麼都記不出來。你不一樣，你會剩。']] },
        { t: '帳上寫了什麼？念給我聽。', aff: 3, re: [['xueshou', '青椒剩兩回，苦瓜剩三回，魚皮一回都沒剩。'], ['xueshou', '……往後青椒不會再上你的桌。苦瓜本座再想想辦法。']] },
      ],
      love: { say: [['xueshou', '{小子|丫頭}，你吃什麼、剩什麼，本座都記在一本帳上了。'], ['xueshou', '記到後來，本座發現你只要累了，就會多添一碗飯。所以本座看你添了幾碗，就知道你今天累不累。']] } },
    { say: [['xueshou', '{小子|丫頭}，今天換你做一道給本座吃。'], ['xueshou', '本座吃完會說實話。你放心，本座說的實話，不會讓你翻窗。']],
      opts: [
        { t: '你吃完一定又要挑毛病。', aff: -3, re: [['xueshou', '本座不挑毛病，本座說實話。'], ['xueshou', '……你也覺得，說實話就是挑毛病嗎？']] },
        { t: '那我煮碗麵，你別笑我。', aff: 3, re: [['narr', '他吃得很慢，連湯都喝完了。'], ['xueshou', '麵煮過頭了，湯太鹹。可是本座吃完了，這也是實話。']] },
        { t: '你嘴那麼刁，我不敢。', aff: 1, re: [['xueshou', '嘴刁的是客人，本座只是說實話。'], ['xueshou', '……就一道。炒個蛋也行。']] },
      ],
      love: { say: [['xueshou', '{小子|丫頭}，今天換你做一道給本座吃。'], ['xueshou', '本座替你做了那麼多頓，一頓都沒吃過你做的。本座……想吃一次。']] } },
    { say: [['xueshou', '本座今天熬了一罐辣醬，託走鏢的帶回總壇。'], ['xueshou', '罐子上本座只寫了一行字：「吃完要說。」']],
      opts: [
        { t: '你還是很掛念宗主吧。', aff: 3, re: [['xueshou', '……二十年的飯，不是說不做就能不做的。'], ['xueshou', '哼。本座只是怕他又三天不吃飯。']] },
        { t: '宗主這次一定會回信。', aff: 1, re: [['xueshou', '他不會回信。'], ['xueshou', '……他會把罐子吃空，送回來。本座看罐子就知道了。']] },
        { t: '他都不理你了，還寄什麼。', aff: -3, re: [['xueshou', '他沒有不理本座。'], ['xueshou', '他只是不會說。你明明知道的。']] },
      ],
      love: { say: [['xueshou', '本座今天熬了一罐辣醬，託走鏢的帶回總壇，罐子上寫著「吃完要說」。'], ['xueshou', '……{小子|丫頭}，本座要是哪天回總壇看一眼，你會不會以為本座不回來了？']],
        opts: [
          { t: '你想回去就回去，不用問我。', aff: -3, re: [['xueshou', '本座問你，是想聽你說一句「早點回來」。'], ['xueshou', '……罷了，本座自己說。本座會早點回來。']] },
          { t: '總壇那麼遠，要去幾天？', aff: 1, re: [['xueshou', '來回七天。'], ['xueshou', '……本座還沒說要去。本座只是先問你。']] },
          { t: '你說會回來，我就信。', aff: 3, re: [['xueshou', '……本座說會回來，就是字面上的意思。'], ['xueshou', '走之前，本座會把你七天的飯都備好。少一頓，你就記本座的帳。']] },
        ] } },
    { say: [['xueshou', '本座最近在寫一本菜譜。三十年的方子，總得找個地方留下來。'], ['xueshou', '只是本座的字很醜，寫出來像戰書。']],
      opts: [
        { t: '醜一點沒關係，看得懂就好。', aff: 1, re: [['xueshou', '看得懂。只是每一頁都像在威脅人。'], ['xueshou', '「火候不到，你就別想吃。」……你說，這像菜譜嗎？']] },
        { t: '寫菜譜，不怕別人偷學？', aff: -3, re: [['xueshou', '偷學？本座寫下來，就是要給人學的。'], ['xueshou', '你把本座當成什麼樣的廚子了。']] },
        { t: '我幫你抄，你念給我聽。', aff: 3, re: [['xueshou', '好。'], ['xueshou', '每天打烊後一道。第一道是紅麴燒肉。本座念慢一點，你寫錯了要重抄。']] },
      ],
      love: { say: [['xueshou', '本座最近在寫一本菜譜。第一頁寫的是你最常吃的那幾道。'], ['xueshou', '這本不給別人。等本座老得拿不動鍋鏟，你照著做，就跟本座做的一樣。']],
        opts: [
          { t: '那時候換我煮給你吃。', aff: 3, re: [['xueshou', '……你煮的？'], ['xueshou', '哼。好。本座會吃完，也會說好不好吃，一句都不會少。']] },
          { t: '寫那麼多，我看不完吧。', aff: -3, re: [['xueshou', '那本座寫少一點，一頁只寫一行。'], ['xueshou', '第一頁，「鍋要熱」。……這樣你總看得完了吧。']] },
          { t: '那我得先學會看你的字。', aff: 1, re: [['xueshou', '本座的字很醜，像戰書。'], ['xueshou', '……你肯學，本座就一個字一個字寫清楚。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['xueshou', '{小子|丫頭}，你手上那道口子，是前幾天在外面弄的吧。'], ['xueshou', '這碗湯熬了三個時辰。你喝完以前，本座哪裡都不去。']],
      opts: [
        { t: '這湯好苦……能加點糖嗎？', aff: -3, re: [['xueshou', '加糖？'], ['xueshou', '……加了糖，藥效就沒了。本座明天換一個方子，不苦的。']] },
        { t: '好，我一口一口喝完。', aff: 3, re: [['xueshou', '哼。'], ['xueshou', '燙的話就吹一吹。本座的意思是，慢慢喝，本座等得起。']] },
        { t: '只是擦破皮而已。', aff: 1, re: [['xueshou', '擦破皮也是破。'], ['xueshou', '……你們這些人，總是說「而已」。本座聽了不舒服。']] },
      ],
      love: { say: [['xueshou', '{小子|丫頭}，你手上那道口子，是前幾天在外面弄的吧。'], ['xueshou', '本座今天才看到，刀停在半空中，一鍋湯差點燒乾。這碗是重熬的，你給本座喝完。']] } },
    { say: [['xueshou', '後院那隻野貓，本座替牠取了名字。'], ['xueshou', '叫「紅燒」。……你笑什麼。']],
      opts: [
        { t: '紅燒，過來！……牠真的來了。', aff: 3, re: [['narr', '一隻橘貓從柴堆後面探出頭，慢吞吞地走到血手廚魔腳邊。'], ['xueshou', '哼。牠只認本座跟你。別人叫，牠不理。']] },
        { t: '叫「小紅」不是比較可愛？', aff: -3, re: [['xueshou', '小紅？'], ['xueshou', '……本座叫不出口。你叫你的，牠應不應，本座不管。']] },
        { t: '這名字聽起來好好吃。', aff: 1, re: [['xueshou', '本座不會吃牠。'], ['xueshou', '……本座只是覺得，叫牠的時候，牠會知道有東西吃。']] },
      ],
      love: { say: [['xueshou', '後院那隻野貓，本座替牠取了名字，叫「紅燒」。'], ['xueshou', '本座在想，以後這間灶房裡，要有本座、有你，還要有一隻貓。……你笑什麼。']] } },
    { say: [['xueshou', '{小子|丫頭}，今天客棧的帳，本座偷看了。'], ['xueshou', '賺得比上個月多。本座做了一道菜慶祝。'], ['narr', '桌上擺著一盤紅得發亮的紅麴燒肉，正中間插著一根蔥，像一面旗。']],
      opts: [
        { t: '你偷看帳本？', aff: -3, re: [['xueshou', '……本座只看了最後一行。'], ['xueshou', '你要是不高興，下次本座先問你。']] },
        { t: '那根蔥是什麼意思？', aff: 1, re: [['xueshou', '旗子。打了勝仗要插旗。'], ['xueshou', '……總壇是這麼做的。本座覺得，你們也打了勝仗。']] },
        { t: '一起吃，叫大家都來。', aff: 3, re: [['xueshou', '……好。本座再去做兩盤。'], ['xueshou', '本座的意思是，一盤不夠，他們會搶。']] },
      ],
      love: { say: [['xueshou', '{小子|丫頭}，今天客棧的帳，本座偷看了。賺得比上個月多。'], ['xueshou', '本座做了一道菜慶祝，只做了兩人份。本座的意思是，就我們兩個吃。']],
        opts: [
          { t: '你偷看帳本？', aff: -3, re: [['xueshou', '本座只看了最後一行。'], ['xueshou', '你要是不高興，這盤肉本座就端走。……筷子先放下。']] },
          { t: '大家也有幫忙，叫他們來吧。', aff: 1, re: [['xueshou', '……你說得對。'], ['xueshou', '本座再去做一桌給他們。這一盤，還是我們的。']] },
          { t: '好，就我們兩個。', aff: 3, re: [['xueshou', '哼。'], ['xueshou', '坐。今天你先夾。第一塊最好吃，本座切的時候就留給你了。']] },
        ] } },
    { say: [['narr', '血手廚魔坐在灶房門口，膝上擺著一把刀背發黑的厚菜刀。'], ['xueshou', '這把刀跟了本座三十年，是從總壇帶出來的。刀口鈍了，磨不回去了。']],
      opts: [
        { t: '我拿去鐵匠鋪問問能不能修。', aff: 1, re: [['xueshou', '修不好。刀口已經薄了。'], ['xueshou', '……不過你問一問也好。問了，本座就死心了。']] },
        { t: '那就掛起來吧，它辛苦了。', aff: 3, re: [['xueshou', '……好。就掛在灶房最上面。'], ['xueshou', '本座做菜的時候一抬頭，就看得到它。']] },
        { t: '換把新的，切菜比較快。', aff: -3, re: [['xueshou', '……新的是比較快。'], ['xueshou', '本座只是捨不得。你說得對，明天去買。']] },
      ],
      love: { say: [['narr', '血手廚魔坐在灶房門口，膝上擺著一把刀背發黑的厚菜刀。'], ['xueshou', '這把刀跟了本座三十年。本座在想，下一把刀，想請你陪本座去挑。']],
        opts: [
          { t: '我又不懂刀，你自己挑吧。', aff: -3, re: [['xueshou', '……本座不是要你懂刀。'], ['xueshou', '本座是要你在旁邊。']] },
          { t: '好，挑一把能用三十年的。', aff: 3, re: [['xueshou', '……好。那要挑重一點的，輕的用不了那麼久。'], ['xueshou', '等本座拿不動了，就換你拿。']] },
          { t: '舊的那把怎麼辦？', aff: 1, re: [['xueshou', '掛在灶房最上面。'], ['xueshou', '它看了本座三十年，以後換它看著我們。']] },
        ] } },
    { say: [['xueshou', '{小子|丫頭}，你嚐嚐這個。'], ['narr', '碟子上是一塊雪白的杏仁豆腐，淋了一點蜂蜜，一點紅都沒有。'], ['xueshou', '本座做了三十年辣的，甜的只做過三回。這是第四回。']],
      opts: [
        { t: '為什麼突然做甜的？', aff: 1, re: [['xueshou', '本座聽說，累的人要吃甜的。'], ['xueshou', '……本座看你今天很累。就這樣，沒有別的意思。']] },
        { t: '白白的，我還以為是豆腐。', aff: -3, re: [['xueshou', '……是豆腐。杏仁豆腐。'], ['xueshou', '你吃一口就知道了。不要光用看的。']] },
        { t: '好吃！甜得剛剛好。', aff: 3, re: [['xueshou', '……哼。那以後蜂蜜就放這麼多。'], ['xueshou', '你吃慢一點，鍋裡還有。本座做多了。']] },
      ],
      love: { say: [['xueshou', '{小子|丫頭}，你嚐嚐這個。'], ['narr', '碟子上是一塊雪白的杏仁豆腐，淋了一點蜂蜜，一點紅都沒有。'], ['xueshou', '本座做了三十年辣的。可是你累的時候，只想吃甜的。所以本座學了。']],
        opts: [
          { t: '你學了多久？', aff: 1, re: [['xueshou', '半個月。前面幾塊都拿去給紅燒聞過，牠不肯吃。'], ['xueshou', '……貓本來就不吃甜的。不是本座做得難吃。']] },
          { t: '白白的，我還以為是豆腐。', aff: -3, re: [['xueshou', '……是豆腐。杏仁豆腐。'], ['xueshou', '你吃一口就知道了。不要光用看的。']] },
          { t: '好吃！甜得剛剛好。', aff: 3, re: [['xueshou', '剛剛好。'], ['xueshou', '……哼。你下次累了，本座就照這個再做一次。']] },
        ] } },
  ],
  shiguang: [
    { say: [['shiguang', '{P}，瓶子裡那根蔥，長出白白的根了。'], ['shiguang', '三百文買的。它好像打算活下去。']],
      opts: [
        { t: '幫它換點水吧。', aff: 1, re: [['shiguang', '我每天都換。'], ['shiguang', '早上一次，打烊一次。它喝得比我還多。']] },
        { t: '一根蔥而已，炒了吧。', aff: -3, re: [['shiguang', '……不能炒。'], ['shiguang', '那是我第一次被騙買回來的。你說過，要找瓶子替我插起來。']] },
        { t: '那我們把它種到後院去。', aff: 3, re: [['shiguang', '種到土裡，它會長大嗎？'], ['shiguang', '……好。我想看它長大。這個我沒看過。']] },
      ],
      love: { say: [['shiguang', '{P}，瓶子裡那根蔥，長出白白的根了。'], ['shiguang', '蔥是我買的，瓶子是你找的。所以它是我們兩個的。']],
        opts: [
          { t: '那我們一起把它種到後院。', aff: 3, re: [['shiguang', '……好。你挖坑，我扶著它。'], ['shiguang', '它長高一寸，我就跟你說一次。']] },
          { t: '幫它換點水吧。', aff: 1, re: [['shiguang', '我每天都換。'], ['shiguang', '換水的時候，我都會想起你拿著瓶子回來的樣子。']] },
          { t: '一根蔥而已，炒了吧。', aff: -3, re: [['shiguang', '它有兩個主人，要兩個人都答應才能炒。'], ['shiguang', '我不答應。']] },
        ] } },
    { say: [['narr', '拾光扶著櫃檯，從大堂這一頭走到那一頭，走到一半晃了一下。'], ['shiguang', '{P}，我在練走路。沙漏裡沒有地，我到現在還走不太穩。']],
      opts: [
        { t: '我牽著你走一趟。', aff: 3, re: [['shiguang', '……好。'], ['shiguang', '你走慢一點，我就跟得上。……再慢一點。']] },
        { t: '走路還要練？', aff: -3, re: [['shiguang', '要。你們不用練，我要。'], ['shiguang', '……沒關係，我自己練就好。']] },
        { t: '慢慢來，不用急。', aff: 1, re: [['shiguang', '嗯，我不急。'], ['shiguang', '只是阿蓮端著湯從我旁邊經過的時候，我都會先停下來，怕撞到她。']] },
      ],
      love: { say: [['shiguang', '{P}，我在練走路。沙漏裡沒有地，我到現在還走不太穩。'], ['shiguang', '我想練到能跟你並排走。現在我都走在你後面半步。']],
        opts: [
          { t: '並排走太占路了。', aff: -3, re: [['shiguang', '占路嗎？可是端盤子的人，都是三個一排走過去的。'], ['shiguang', '……那我們靠近一點，就不占了。']] },
          { t: '那我們牽著走，就並排了。', aff: 3, re: [['shiguang', '……這樣就並排了。'], ['shiguang', '我練了那麼多天，結果只要你把手伸過來就好。']] },
          { t: '走後面也沒關係啊。', aff: 1, re: [['shiguang', '我知道沒關係。'], ['shiguang', '可是走在後面，只看得到你的背。我想看你走路的時候是什麼表情。']] },
        ] } },
    { say: [['shiguang', '{P}，冊子今天這一頁，我想請你寫。'], ['shiguang', '一行就好，寫什麼都可以。有你寫的字，就是有人替我作證。']],
      opts: [
        { t: '我沒空，你自己寫就好。', aff: -3, re: [['shiguang', '……嗯。'], ['shiguang', '我自己寫。「今天{P}沒空。」']] },
        { t: '我字很醜，你別嫌。', aff: 1, re: [['shiguang', '醜的字，我一看就認得出是你的。'], ['shiguang', '整齊的字，誰寫都一樣。']] },
        { t: '我寫：「今天拾光請我寫字。」', aff: 3, re: [['shiguang', '……跟我第一頁寫的很像。'], ['shiguang', '好。這一行我會一直留著。以後翻到這裡，就知道那天你在。']] },
      ],
      love: { say: [['shiguang', '{P}，冊子今天這一頁，我想請你寫。'], ['shiguang', '寫你的那幾十頁，都是我寫的。我想要有一行，是你自己寫的。']],
        opts: [
          { t: '我沒空，你自己寫就好。', aff: -3, re: [['shiguang', '那我幫你寫，你唸給我聽。'], ['shiguang', '……你說「沒空」，我就寫「沒空」。旁邊再寫，{P}說的時候有在笑。']] },
          { t: '我字很醜，你別嫌。', aff: 1, re: [['shiguang', '醜的字，我一看就認得出是你的。'], ['shiguang', '整齊的字，誰寫都一樣。']] },
          { t: '我寫：「今天也跟拾光在一起。」', aff: 3, re: [['shiguang', '……'], ['shiguang', '這一行，我要每天念一遍。念到你聽膩為止。']] },
        ] } },
    { say: [['narr', '外頭下起小雨。拾光站在後院，伸著手接雨。'], ['shiguang', '{P}，雨是涼的，而且每一滴落下來的地方都不一樣。']],
      opts: [
        { t: '下雨有什麼好看的，進來啦。', aff: -3, re: [['shiguang', '剛才有一滴，掉進我的袖子裡了。'], ['shiguang', '很冰。……你不要看，出來淋一下就知道了。']] },
        { t: '別淋太久，我拿傘給你。', aff: 1, re: [['shiguang', '好。'], ['shiguang', '……可是撐了傘，就接不到了。我再接十滴就進去。']] },
        { t: '我陪你站一會兒。', aff: 3, re: [['shiguang', '你會淋濕。'], ['shiguang', '……那我們站到屋簷下。一半在裡面，一半在外面，手還是接得到。']] },
      ],
      love: { say: [['narr', '外頭下起小雨。拾光站在後院，伸著手接雨。'], ['shiguang', '{P}，你過來。雨落在你頭髮上的聲音，跟落在瓦上的不一樣。']],
        opts: [
          { t: '我陪你淋一會兒。', aff: 3, re: [['shiguang', '……好。一會兒就好，你明天還要開店。'], ['shiguang', '等你的頭髮濕到第三綹，我們就進去。我數著。']] },
          { t: '下雨有什麼好聽的，進來啦。', aff: -3, re: [['shiguang', '……嗯。'], ['shiguang', '我只是想跟你一起聽。']] },
          { t: '別淋太久，我拿傘來。', aff: 1, re: [['shiguang', '好。'], ['shiguang', '傘拿大一點的。……兩個人都要在裡面。']] },
        ] } },
    { say: [['shiguang', '{P}，我今天煮湯，鹽放了七次。'], ['shiguang', '每次放一點點，嚐一口，再放一點點。最後還是鹹了。']],
      opts: [
        { t: '鹹了就倒掉，重煮吧。', aff: -3, re: [['shiguang', '……倒掉。'], ['shiguang', '這是我煮的第三鍋湯。我還是想把它喝完。']] },
        { t: '我嚐嚐。嗯，鹹了點，可是好喝。', aff: 3, re: [['shiguang', '……那我今天的冊子，就寫這一句。'], ['shiguang', '下次少放一次鹽。六次應該剛剛好。']] },
        { t: '加點水進去就不鹹了。', aff: 1, re: [['shiguang', '加水？'], ['shiguang', '……原來可以這樣。阿蓮的湯從來沒煮鹹過，所以我從來沒看她加過水。']] },
      ],
      love: { say: [['shiguang', '{P}，我今天煮湯，鹽放了七次，最後還是鹹了。'], ['shiguang', '我想學會煮一碗剛好的湯。你累的那天晚上，我想端一碗給你。']] } },
    { say: [['shiguang', '{P}，櫃子最上層那副多出來的碗筷，我拿下來洗了。'], ['shiguang', '它一年只用一次，平常都在積灰。我想讓它常常有人用。']],
      opts: [
        { t: '那副是給客人的，別亂用。', aff: -3, re: [['shiguang', '……給客人的。'], ['shiguang', '我知道了。我放回去。']] },
        { t: '以後每頓都擺出來，你用。', aff: 3, re: [['shiguang', '每頓都擺？'], ['shiguang', '……好。那它就不用再等了，我也不用。']] },
        { t: '洗完要擦乾，不然會發霉。', aff: 1, re: [['shiguang', '擦了三遍。'], ['shiguang', '筷子尾巴有一道小小的刻痕，要拿在手上才摸得到。']] },
      ],
      love: { say: [['shiguang', '{P}，櫃子最上層那副多出來的碗筷，我拿下來洗了。'], ['shiguang', '我想把它擺在你那副旁邊。不是一年一次，是每一天。']],
        opts: [
          { t: '擺太近了，夾菜會打架。', aff: -3, re: [['shiguang', '那我改用湯匙。'], ['shiguang', '湯匙比較不會打架。']] },
          { t: '你的碗要不要刻個名字？', aff: 1, re: [['shiguang', '……好。刻小一點，刻在碗底。'], ['shiguang', '只有洗碗的人看得到。今天是我洗碗。']] },
          { t: '好，就擺在我旁邊。', aff: 3, re: [['shiguang', '……嗯。'], ['shiguang', '那我明天早上第一個擺。擺好了，你下樓就會看到。']] },
        ] } },
    { say: [['shiguang', '{P}，明年我再走進這扇門的時候，第一句要說什麼，我想了很久。'], ['shiguang', '說「我叫拾光」，你會問我是誰。說「好久不見」，你會覺得我很奇怪。']],
      opts: [
        { t: '就說「我回來了」。', aff: 3, re: [['shiguang', '我回來了。'], ['shiguang', '……你會愣一下，可是不會趕我走。我知道你，你不會。']] },
        { t: '說什麼都好，我會讓你進來。', aff: 1, re: [['shiguang', '嗯，今年你也讓我進來了。'], ['shiguang', '……可是我想說一句好一點的。你聽了會笑的那種。']] },
        { t: '反正我會忘，想那麼多做什麼。', aff: -3, re: [['shiguang', '……你會忘。'], ['shiguang', '可是我會記得我說了什麼，還有你聽完的樣子。']] },
      ],
      love: { say: [['shiguang', '{P}，明年我再走進這扇門的時候，第一句要說什麼，我想了很久。'], ['shiguang', '你說過，要我先說給你聽一遍，你會信的。']],
        opts: [
          { t: '反正我會忘，說什麼都一樣。', aff: -3, re: [['shiguang', '……不一樣。'], ['shiguang', '你會忘，可是我會記得我說過，也會記得你答應過要信。']] },
          { t: '就說：「我們是一對。」', aff: 3, re: [['shiguang', '……好。'], ['shiguang', '你明年會愣一下。沒關係，我會等你愣完。']] },
          { t: '說你的名字就好。', aff: 1, re: [['shiguang', '名字太普通了。'], ['shiguang', '……我想說一句，只有我們兩個知道的話。']] },
        ] } },
    { say: [['shiguang', '{P}，我想講一個笑話給你聽。是客人說的，大堂的人每次聽都會笑。'], ['shiguang', '有一隻烏龜進茶館點了一壺茶。三年後小二端上來，烏龜說：「這麼快？」']],
      opts: [
        { t: '一點都不好笑。', aff: -3, re: [['shiguang', '……嗯。'], ['shiguang', '客人講的時候，大家都笑了。可能是我講得不對。']] },
        { t: '這個我聽過了。', aff: 1, re: [['shiguang', '你聽過？'], ['shiguang', '……那我下次換一個。我還記得四十幾個。']] },
        { t: '噗……你講得太認真了。', aff: 3, re: [['shiguang', '我很認真。這個笑話我練了三天。'], ['shiguang', '……你再聽一次好不好？這次我在烏龜那邊停久一點。']] },
      ],
      love: { say: [['shiguang', '{P}，你今天好像很累，都沒有笑。我想講一個笑話給你聽。'], ['shiguang', '有一隻烏龜進茶館點了一壺茶。三年後小二端上來，烏龜說：「這麼快？」']],
        opts: [
          { t: '一點都不好笑。', aff: -3, re: [['shiguang', '那隻烏龜等了三年耶。'], ['shiguang', '……你剛剛嘴角動了一下。那一下也算。']] },
          { t: '這個我聽過了。', aff: 1, re: [['shiguang', '你聽過？'], ['shiguang', '……那我下次換一個。換到你笑為止。']] },
          { t: '噗……你講得太認真了。', aff: 3, re: [['shiguang', '……你笑了。'], ['shiguang', '今天的冊子就寫這一行：「{P}笑了。」']] },
        ] } },
    { say: [['shiguang', '{P}，你剛才在櫃檯上睡著了。'], ['shiguang', '我替你蓋了一件外衣，又把算盤挪開，免得你臉上壓出一排珠子印。']],
      opts: [
        { t: '謝謝你。我睡了多久？', aff: 1, re: [['shiguang', '一刻鐘多一點。'], ['shiguang', '你睡著的時候，眉頭一直皺著。帳上那筆錯的，我替你圈起來了。']] },
        { t: '叫醒我就好，帳還沒算完。', aff: -3, re: [['shiguang', '帳我替你算完了。'], ['shiguang', '……你明天再對一遍吧。我只是想讓你多睡一下。']] },
        { t: '你一直在旁邊守著？', aff: 3, re: [['shiguang', '嗯。'], ['shiguang', '我在對面擦桌子，擦得很慢。一張桌子擦了一刻鐘，就是怕吵醒你。']] },
      ],
      love: { say: [['shiguang', '{P}，你剛才在櫃檯上睡著了，我替你蓋了一件外衣。'], ['shiguang', '你睡著的時候，叫了一聲我的名字。……我想問你夢到什麼。']],
        opts: [
          { t: '夢到你又晃了一下，我去扶。', aff: 3, re: [['shiguang', '……夢裡也要扶我。'], ['shiguang', '那我醒著的時候少晃一點，讓你在夢裡輕鬆一點。']] },
          { t: '你聽錯了吧。', aff: -3, re: [['shiguang', '……我沒聽錯。'], ['shiguang', '我什麼都記得，聲音也是。']] },
          { t: '不記得了。', aff: 1, re: [['shiguang', '不記得也好。'], ['shiguang', '我記得就好。那一聲，我已經寫進冊子裡了。']] },
        ] } },
    { say: [['shiguang', '{P}，屋頂上看得到好多星星。我剛才上去數了。'], ['shiguang', '數到第四百多顆就亂了。它們一閃一閃的，我分不清哪一顆數過了。']],
      opts: [
        { t: '數星星有什麼用？', aff: -3, re: [['shiguang', '沒有用。'], ['shiguang', '……我只是第一次遇到數不清楚的東西，想跟你說而已。']] },
        { t: '我上去幫你，一人數一半。', aff: 3, re: [['shiguang', '……好。你數東邊，我數西邊。'], ['shiguang', '數錯了也沒關係，我們再從頭數。']] },
        { t: '星星是數不完的。', aff: 1, re: [['shiguang', '數不完？'], ['shiguang', '……原來有數不完的東西。我還以為什麼都數得完。']] },
      ],
      love: { say: [['shiguang', '{P}，屋頂上看得到好多星星。我剛才上去數了，數到第四百多顆就亂了。'], ['shiguang', '以前我覺得，數不清的東西很可怕。現在不會了。']],
        opts: [
          { t: '為什麼現在不怕了？', aff: 1, re: [['shiguang', '因為你在樓下喊我吃飯。'], ['shiguang', '我一下來，就忘記數到哪裡了。']] },
          { t: '那我陪你上去，一起數到亂。', aff: 3, re: [['shiguang', '……好。'], ['shiguang', '數到亂了，我們就不數了，坐著看。這樣也很好。']] },
          { t: '數那個幹嘛，早點睡吧。', aff: -3, re: [['shiguang', '……嗯。'], ['shiguang', '我只是想跟你說，我現在不怕了。']] },
        ] } },
    // v166 第二輪（作者 2026-12-20「戀人/知己等等增加5種」）
    { say: [['shiguang', '{P}，你可以教我寫你的名字嗎？'], ['shiguang', '我寫了很多次，可是每次寫出來都歪歪的，像我走路一樣不穩。']],
      opts: [
        { t: '歪歪的也看得出來啊。', aff: 1, re: [['shiguang', '看得出來，可是不好看。'], ['shiguang', '……好吧。歪的也是我寫的。']] },
        { t: '好，我握著你的手寫一次。', aff: 3, re: [['shiguang', '……好。'], ['shiguang', '這一筆是先往下，再往右？我一直都寫反了。難怪你的名字看起來在跌倒。']] },
        { t: '寫我的名字做什麼？', aff: -3, re: [['shiguang', '冊子裡每一頁都有你的名字。'], ['shiguang', '寫歪了，看起來就像你每天都沒睡好。']] },
      ],
      love: { say: [['shiguang', '{P}，你可以教我寫你的名字嗎？'], ['shiguang', '這是我最常寫的字，可是每次都寫得歪歪的。我想寫得好看一點。']] } },
    { say: [['shiguang', '{P}，我想送你一樣東西，可是我什麼都沒有。'], ['shiguang', '所以我想了一個辦法。明天下午的一個時辰，我替你顧櫃檯、算帳、招呼客人。那一個時辰，送給你。']],
      opts: [
        { t: '你算帳我不太放心耶。', aff: -3, re: [['shiguang', '……我算帳很準的。'], ['shiguang', '不過你不放心的話，我算完放在桌上，你醒了再對一遍。']] },
        { t: '謝謝，我想睡個午覺。', aff: 1, re: [['shiguang', '好。我會很小聲。'], ['shiguang', '客人大聲說話，我就請他們小聲一點。他們要是不肯，我就請他們去後院說。']] },
        { t: '那我拿那個時辰陪你。', aff: 3, re: [['shiguang', '陪我？'], ['shiguang', '……那我們一起找個人顧櫃檯。這樣算我送你，你也送我。']] },
      ],
      love: { say: [['shiguang', '{P}，我想送你一樣東西，可是我什麼都沒有。'], ['shiguang', '所以明天下午的一個時辰，我替你顧店，那一個時辰是你的。……如果你願意，也可以分我一半。']],
        opts: [
          { t: '你顧店？客人會跑光吧。', aff: -3, re: [['shiguang', '……不會跑光。'], ['shiguang', '最多跑一半。好啦，我會認真顧。']] },
          { t: '一半的時辰，我們去後院坐。', aff: 3, re: [['shiguang', '……好。坐在樹下面，什麼都不做。'], ['shiguang', '這是我最想要的一半。']] },
          { t: '謝謝，我想睡個午覺。', aff: 1, re: [['shiguang', '好。'], ['shiguang', '……那我坐在旁邊顧著你。這樣，那一半也算分到了。']] },
        ] } },
    { say: [['shiguang', '{P}，我聽說家人之間會吵架。'], ['shiguang', '我們好像從來沒吵過。要不要試試看？我想知道吵架是什麼樣子。']],
      opts: [
        { t: '吵架不好玩的。', aff: 1, re: [['shiguang', '不好玩嗎？'], ['shiguang', '……那就不吵了。我看別人吵完都會和好，我只是想試試和好的那一段。']] },
        { t: '沒事找事，無聊。', aff: -3, re: [['shiguang', '……無聊。'], ['shiguang', '這樣算不算吵架了？如果算，那我們現在要和好。']] },
        { t: '好啊，你先開始。', aff: 3, re: [['shiguang', '……你今天、今天吃飯的時候，菜夾得太多了。'], ['shiguang', '……說完了。吵架好難。我說完就想跟你道歉。']] },
      ],
      love: { say: [['shiguang', '{P}，我聽說兩個人在一起，有時候會鬧彆扭。'], ['shiguang', '我們好像沒有鬧過。要不要試試看？聽說鬧完了，會比以前更好。']],
        opts: [
          { t: '鬧彆扭不好玩的。', aff: 1, re: [['shiguang', '那就跳過前面，直接和好。'], ['shiguang', '和好要做什麼？我看別人都是一起去吃麵。']] },
          { t: '沒事找事，無聊。', aff: -3, re: [['shiguang', '你看，你的眉毛皺起來了。'], ['shiguang', '這樣就算鬧過了。……那我們現在可以和好了嗎？']] },
          { t: '好啊，你先開始。', aff: 3, re: [['shiguang', '……你今天、今天跟別人說的話，比跟我說的多。'], ['shiguang', '……說完了。我好像是真的有一點在意。這樣算鬧彆扭嗎？']] },
        ] } },
    { say: [['shiguang', '{P}，前幾天你出門的時候說，天黑以前會回來。'], ['shiguang', '你晚了半個時辰。我在門口數路過的人，一共四十三個，都不是你。']],
      opts: [
        { t: '下次晚了，我先叫人回來說。', aff: 3, re: [['shiguang', '好。'], ['shiguang', '……這樣我就知道，第四十四個人會是你。']] },
        { t: '我又不是小孩，不用等我。', aff: -3, re: [['shiguang', '那天數到第四十三個的時候，我的腳就自己走到路口去了。'], ['shiguang', '……下次你晚了，它應該還是會走過去。']] },
        { t: '對不起，讓你等了。', aff: 1, re: [['shiguang', '不用對不起。'], ['shiguang', '……我只是想跟你說，等人的時候，時間會變得很長。']] },
      ],
      love: { say: [['shiguang', '{P}，前幾天你晚了半個時辰才回來。'], ['shiguang', '我在門口數路過的人，一共四十三個，都不是你。……後來我就走到路口去了。我走路還會晃，可是那天走得很快。']] } },
    { say: [['narr', '外頭打雷了。拾光坐在窗邊，每打一聲雷，就在桌上點一下。'], ['shiguang', '{P}，閃電以後，數到三才會打雷。雷在很遠的地方。']],
      opts: [
        { t: '雷有什麼好數的，早點睡。', aff: -3, re: [['shiguang', '……嗯。'], ['shiguang', '我數完這一個就去睡。']] },
        { t: '數到三？我陪你數下一個。', aff: 3, re: [['shiguang', '好。'], ['shiguang', '……一、二、三。你看，雷就來了。我們數得一樣快。']] },
        { t: '你不怕打雷嗎？', aff: 1, re: [['shiguang', '不怕。沙漏裡沒有雷。'], ['shiguang', '我想多聽幾個。']] },
      ],
      love: { say: [['narr', '外頭打雷了。拾光坐在窗邊，每打一聲雷，就在桌上點一下。'], ['shiguang', '{P}，坐我旁邊。閃電以後數到三，雷才會來。你握著我的手數，我們就會數得一樣快。']],
        opts: [
          { t: '你會怕打雷嗎？', aff: 1, re: [['shiguang', '不怕。'], ['shiguang', '……可是你在旁邊，雷聲好像比較小。']] },
          { t: '好，一、二、三。', aff: 3, re: [['shiguang', '……雷來了。'], ['shiguang', '我們數得一樣快。下一個也一起數。']] },
          { t: '雷有什麼好數的，早點睡。', aff: -3, re: [['shiguang', '……嗯。'], ['shiguang', '那你先睡。我再數一個就好。']] },
        ] } },
  ],
};
const Close166 = {
  NAMES: {
    lian: ['阿蓮'], qing: ['蘇嵐'], mo: ['白墨'], miao: ['青苗'], shan: ['鐵山'],
    jiu: ['胡九娘', '九娘'], tie: ['姜鐵兒', '鐵兒'], xuan: ['玄塵'], jinling: ['金鈴'],
    shenyan: ['沈硯'], ruyan: ['柳如煙', '如煙'], aishan: ['艾山'], yan: ['劍無歸'],
    xiefu: ['謝夫'], lubu: ['呂布'], yaoguang: ['瑤光'], baizhi: ['白芷'], moyu: ['墨羽'],
    aniu: ['阿牛'], sunpo: ['孫婆婆'], haire: ['海若'], mohui: ['莫回'], tiangu: ['甜姑'],
    hailao: ['海老大'], zhongwan: ['鍾晚'], guqu: ['顧曲'], hongxiao: ['紅綃'],
    xiaoqi: ['陸小七', '小七'], qiushui: ['秋水'], laohuai: ['槐伯'],
    huiming: ['慧明禪師', '慧明'], xueshou: ['血手廚魔', '血手'], shiguang: ['拾光'],
  },
  LOOP_ONLY: { shiguang: [6], haire: [7] },   // 海若第 8 個話題「以前有一年，你在屋頂上睡著了」也一樣
  // 是戀人、知己或家人，而且有這一組話題（戀人要有戀人版）
  // 戀人、知己或家人（閒聊不加減好感就看這個）
  near(id) { return !!G && (G.partner === id || !!(G.family && G.family[id]) || !!(G.confidant && G.confidant[id])); },
  on(id) {
    const T = CLOSE166[id];
    if (!T || !T.length || !G) return false;
    if (G.partner === id) return T.some((tp) => tp.love);
    return !!((G.family && G.family[id]) || (G.confidant && G.confidant[id]));
  },
  // 這一次要用的話題表（戀人換成 love 版；位置不變，輪替的記號才對得上）
  // v198：話題可以帶 alt（格式跟 CHAT_TOPICS 一樣，第一個 when 成立的蓋掉原本的 say／opts；戀人版寫在 alt 自己的 love，沒寫就照原本的戀人版）
  topics(id) {
    const love = G.partner === id;
    return CLOSE166[id].map((tp) => {
      const a = Close166.alt(tp), t = a ? Object.assign({}, tp, a) : tp;
      return love && t.love ? { cond: t.cond, say: t.love.say, opts: t.love.opts || t.opts } : t;
    });
  },
  alt(tp) {
    for (const a of tp.alt || []) { try { if (a.when()) return a; } catch (e) { Dbg.err(e, 'v198chat'); } }
    return null;
  },
  // 載入時：找出每個話題提到哪些別的夥伴，那些人都加入了才會聊到
  init() {
    for (const id in CLOSE166) {
      for (const tp of CLOSE166[id]) {
        const raw = JSON.stringify([tp.say, tp.opts, tp.love || null]);
        const need = Object.keys(Close166.NAMES).filter((k) => k !== id && Close166.NAMES[k].some((w) => raw.includes(w)));
        if (need.length) { const c0 = tp.cond; tp.cond = () => need.every((m) => G.companions[m]) && (!c0 || c0()); }   // v198：話題自己寫的 cond 也要看
      }
      for (const i of Close166.LOOP_ONLY[id] || []) {
        const tp = CLOSE166[id][i], c0 = tp.cond;
        tp.cond = () => !(G.final && G.final.broken) && (!c0 || c0());
      }
    }
  },
};
Close166.init();
if (typeof window !== 'undefined') window.Close166 = Close166;
