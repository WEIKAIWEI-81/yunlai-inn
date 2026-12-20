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
  //   客棧裡說話的人要在店裡；都不行的話退回以前的做法（lines、alt 只看有沒有加入）
  voices(key, party) {
    const S = HINT100_SCENE[key]; if (!S) return [];
    const ok = (L) => Array.isArray(L) && L.length;
    let V = [S.lines, S.alt, ...(S.more || [])].filter(L => ok(L) && Hint100.cast(L, party, !party));
    if (!V.length && !party) V = [S.lines, S.alt].filter(L => ok(L) && Hint100.cast(L, party));
    return V.map(Hint100.fill);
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
      const V = Hint100.voices(k, party), L = V[0] || null;
      if (!L && party && HINT100_SCENE[k]) continue;   // 祕境裡說話的人沒跟來：留到早上在客棧演
      H[k] = 1;
      items.push({ k, q, V, L: L || Hint100.lines(q.name, Veil.text(q, q.steps[j])) });
    }
    // v162：排好以後，同一個人連著說的（或連著兩段都是少掌櫃心裡想的）接成一段對話，中間一句「某某又想起一件事」
    let last;
    for (const it of Hint100.order(items, prev, party)) {
      const S1 = Hint100.log('q:' + it.q.id, it.L), m = Hint100.main(S1) || 'player';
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
            if (q && s && !MateQuest.done(id)) return UI.dialog(Hint100.quiet(Hint100.log('mq:' + id, Hint100.scene('mq:' + id + ':' + n, Hint100.lines(q.title, Hint39.next(id, n, s))))), go);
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
            if (s) { const h = (typeof HINT39_ENS !== 'undefined' && HINT39_ENS[k + '.' + n]) || Hint39.strip(s.hint); const L = Hint100.scene('ens:' + k + ':' + n, h ? Hint100.lines(e.name, h) : null); if (L) return UI.dialog(Hint100.quiet(Hint100.log('ens:' + k, L)), go); }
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

  // 沈硯（好感 90）：弟弟已經找到、安葬了；娘也可能已經搬來
  const sy = cp('shenyan', 2);
  const syH = '弟弟是在這附近的山裡不見的。';
  if (has(sy, syH)) first('shenyan', 2, [
    { when: () => mq('shenyan') >= 4, lines: swap(sy, syH, '弟弟葬在這附近的山上，娘也搬來鎮上了。我哪裡都不想去。') },
    { when: () => boss('zombieking') && flag('letterRead'), lines: swap(sy, syH, '弟弟葬在這附近的山上。所以我不想離這裡太遠。') },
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
    let L = xu;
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
      if (th != null && c.aff >= th && typeof BOND_EVENTS !== 'undefined' && BOND_EVENTS[id] && BOND_EVENTS[id][c.bonds] && s && sa > th) return 'bond';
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
  const extra = ['tie', '礦坑裡撿回來的那把祖傳鍛鎚，我爹也是戴著這副護腕掄的。'];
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
      if (G.companions[id] || !COMPANIONS[id] || typeof R52_STORY === 'undefined' || !R52_STORY[id]) continue;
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
    if (G.companions.lian) L.push(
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
    if (c.aff < MateQuest.gateAff(id)) return MateQuest.phase(id) === 2 ? '第二段要等你們交情再深一些（好感 70）' : '要等你們再熟一些';
    // v138：間隔改成 2 天；條件都齊了的話，對方會說要準備一下
    if (!MateQuest.gapOK(id)) { const t = MateQuest.gapLeft(id) <= 1 ? '明天' : '後天'; return MateQuest.stepOK(id) ? `都準備好了，對方說要再想一下，${t}晚上再找對方聊聊` : `上一段剛說完，${t}晚上以後再找對方聊聊`; }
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
      const steps = head('第一段', n >= sp) + p1 + (p2 ? head('第二段', fin) + (n < sp ? '<li class="dim"><i>・</i>第一段走完、交情再深一些才會開始</li>' : p2) : '');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head">${pt}<div class="q-title"><b>${U.esc(q.title)}</b><span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : n < sp ? '第一段' : '第二段'}</span><small>${U.esc(State.name(id))}</small></div></div>
        <ul class="q-steps">${steps}</ul>${Seg108.relHTML(id)}${fin ? `<div class="q-end"><button class="btn sm" data-act="mqStory" data-id="${id}">📖 讀${U.esc(State.name(id))}的身世</button></div>` : ''}</div>`;
    }).join('');
    const nDone = ids.filter((id) => MateQuest.done(id)).length;
    return `<h3>夥伴的專屬支線 <small>${nDone}/${ids.length}・好感 40 開始第一段，第一段走完、好感 70 開始第二段；夜裡找夥伴閒聊。走完之前，對方的心裡話不會說出口</small></h3>${cards}`;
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
  Order35.bond('aishan', 2, [{ when: () => typeof R52 !== 'undefined' && R52.joined52 && R52.joined52('aishan') && !(G.dungeon.flags.spiceQuest), lines: [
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
  // 跳出事件：先記旗標，再開視窗；按下去以後跑 after（例如解鎖提示），最後 next
  play(r, e, next) {
    const done = () => { if (next) next(); };
    try { e.now(); } catch (err) { console.error(err); }
    Explore.log(`✦ ${e.title}：${e.log || e.text}`, 'event');
    if (!Arrive123.ui()) return done();
    const sp = r.mate ? UI.speaker(r.mate) : null;
    const pt = sp && sp.look ? `<img class="ev-pt" src="${portraitURL(sp.look, 5)}" alt="">` : '';
    const gx = (t) => (typeof Gender !== 'undefined' ? Gender.tx(t, 'narr') : t);
    try { Explore.render(); } catch (err) { Dbg.err(err); }
    // 畫面更新時跳出來的「習得新招式」這類卡片先讓它們播完，免得蓋在事件上面
    const t0 = Date.now();
    const open = () => {
      if (typeof Fanfare !== 'undefined' && (Fanfare.cur || Fanfare.q.length) && Date.now() - t0 < 120000) return setTimeout(open, 200);
      if (Explore.run !== r || r.over) return done();   // 等的時候已經回客棧了（旗標已經記了，解鎖提示晚上會跳）
      UI.modal(`<div class="ev-wrap">${pt}<div><h2>✦ ${gx(e.title)}</h2><p>${gx(e.text)}</p></div></div>`, [{ text: gx(e.btn || '繼續'), cls: 'primary', fn: () => {
        const fin = () => { try { UI.renderTop(); if (Explore.run === r && !r.over) Explore.render(); } catch (err) { Dbg.err(err); } done(); };
        if (e.after) { try { return e.after(fin); } catch (err) { console.error(err); } }
        fin();
      } }], { noClose: true });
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
    text: '這個礦道好像有人最近走過的痕跡，應該可以找到往下走的線索。',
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
      ['lieyao', '我也是聽人說的。有人說，祕境的更深處還盤踞著更強的魔物，比守在最深那一層的頭目還要強。'],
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
      ['lieyao', '那些路不是最近才有的，本來就在那裡，只是一直被壓著。壓住路口的，就是守在最深那一層的頭目。'],
      ['lieyao', '牠們守在那裡，等於是替底下的東西看門。只要打倒那一層的頭目，往下的路就會開。'],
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
  { k: 'delve', text: '「冒險隊」已解鎖！', tip: '可以在「外出」分頁派夥伴去去過的祕境。', tab: 'explore', on: () => typeof Delve !== 'undefined' && Delve.open() },
  { k: 'delve2', text: '冒險隊可以多派一隊了！', tab: 'explore', on: () => typeof Delve !== 'undefined' && Delve.open() && Delve.maxTeams() >= 2 },
  { k: 'mates2', text: '夜間探索可以帶兩位夥伴了！', on: () => Story.unlocked('explore') && Explore.maxMates() >= 2 },
  { k: 'warp', text: '「縮地符」可以用了！', tip: '出門時可以直接走到去過的樓層。', on: () => typeof Warp !== 'undefined' && Object.keys(DUNGEONS).some(a => Warp.floors(a).length > 0) },
  { k: 'f2', text: '「二樓雅座」蓋好了！', tip: '店面畫面可以切換到二樓。', on: () => !!(State.has2F && State.has2F()) },
  { k: 'stage', text: '「表演」職位開放了！', tip: '會表演的夥伴可以排去表演。', on: () => typeof Stage !== 'undefined' && Stage.on() && State.joined().some(id => Stage.can(id)) },
  { k: 'orb', text: '「聚魄寶珠」可以買了！', tip: '在「魄」的商店，可以把打倒過的頭目喚回來再打一次。', on: () => typeof Orb39 !== 'undefined' && Orb39.beaten().length > 0 },
  { k: 'body', text: '「突破上限」已解鎖！', tip: '在「魄」的商店。', on: () => typeof PoShop !== 'undefined' && PoShop.breakIds().length > 0 },   // v156：少掌櫃有三招練到 Lv5 也算
  { k: 'huiguang', text: '新作物「迴光果」可以種了！', on: () => typeof Cycle !== 'undefined' && Cycle.ng() && Story.unlocked('farm') },
  { k: 'skyinn', text: '客棧可以擴建成「雲來仙樓」了！', on: () => typeof Cycle !== 'undefined' && Cycle.n && Cycle.n() >= 3 && (G.innLevel || 1) >= 5 },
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
    lose: ['沙海的口味，這裡的人還吃不慣。沒關係，駝隊走到哪裡，就學哪裡的做法。', '香料放多了。母親以前說，香料是用來陪菜的，不是用來搶菜的。我今天忘了。'],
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
    win: ['老婆子煮了一輩子的茶，自己做的菜端上評審席，還是頭一回。乖孫們，今天辛苦了，先坐下來喝口茶。', '這道{D}，老婆子年輕的時候在茶館裡天天做。四十年沒做了，手還記得。'],
    lose: ['輸一場有什麼要緊。老婆子年輕的時候，茶館對面開了家新店，客人跑了一大半，後來不也都回來了。', '老婆子的口味老了，現在的人不愛吃這麼淡的。沒關係，下回老婆子多放一撮鹽。'],
  },
  haire: {
    win: '我在燈塔上一個人吃了三百年的飯。今天第一次有人吃了我做的菜，還說好吃。',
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
    win: '評審說好吃……那這道{D}，我可以記下來，帶回天闕給仙人們嚐嚐嗎？',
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
      ['guqu', '我聽到了。鍾晚心裡的更聲，比天闕上的還快。']],
    lose: [['zhongwan', '輸了……我本來想把今天的菜記下來，帶回天闕的。'],
      ['guqu', '那就帶下一次贏的菜回去。仙人等了三百年，不差這幾天。']],
  },
};

// 少掌櫃的最後一句（有夥伴一起掌勺／三道都自己做；close＝只差一點輸掉）
const COOK_ME133 = {
  win: ['贏了！今晚灶房加菜，掌勺的人先吃。', '雲來客棧的招牌，這個月又保住了。', '大家辛苦了。……說真的，評審舉筷子的時候，我的心跳得好快。'],
  winSolo: ['三道菜都是我一個人做的……贏是贏了，手也快斷了。', '一個人掌三道菜的勺，總算撐過去了。'],
  lose: ['今天是我們輸了。晚上把剩下的菜熱一熱，大家一起吃，邊吃邊想哪裡要改。', '輸了就是輸了。下個月上門的人，可不會等我們準備好。'],
  loseSolo: ['一個人做三道菜，果然顧不過來……下次得找人幫忙。'],
  close: ['只差一點點。……下次那一點點，我們一定補回來。', '差這麼一點，比輸很多還不甘心。'],
  closeSolo: ['只差一點……要是有人幫我顧一道菜，說不定就贏了。'],
};

const CookTalk133 = {
  pair(a, b) { return COOK_PAIR133[a + '+' + b] || COOK_PAIR133[b + '+' + a] || null; },
  one(x) { return Array.isArray(x) ? U.pick(x) : x; },
  call(id) { try { return typeof Path109 !== 'undefined' && Path109.call ? Path109.call(id) : '少掌櫃'; } catch (e) { return '少掌櫃'; } },
  // slots：Duel.slots（三道菜各自的 { rid, chef }）；回傳 UI.dialog 用的台詞
  lines(slots, won, close) {
    const k = won ? 'win' : 'lose';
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
      const s = COOK_SOLO133[id];
      out.push([id, s ? fill(id, CookTalk133.one(s[k])) : (won ? '呼……總算沒給客棧丟臉。' : '……下次一定贏回來。')]);
    }
    if (chefs.includes('player')) {
      const key = (won ? 'win' : close ? 'close' : 'lose') + (mates.length ? '' : 'Solo');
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
    'xia.3': [['jinling', '{P}，你看這個顏色。我一直想做一道菜，顏色要跟這個瀑布一樣。'], ['player', '那就做啊，你一定做得出來。'], ['jinling', '哼，做是做得出來。只是……做好以後，我只想端給你一個人吃。'], ['jinling', '你、你不准笑！這道菜不會放進菜單的！']],
    'tomb.4': [['jinling', '烏鴉叫得好難聽。{P}，你走慢一點。'], ['jinling', '我不是怕！我只是在想，埋在這裡的人走的時候，大概都沒有人在旁邊。'], ['jinling', '……以後不管發生什麼事，你都要在我旁邊。這是金鼎樓少東家的命令。'], ['player', '好，我記住了。']],
  },
  shenyan: {
    'star.3': [['shenyan', '{P}，把手給我。'], ['player', '又是為了安全？'], ['shenyan', '……上次是為了安全。'], ['shenyan', '這次不是。']],
    'hulao.3': [['shenyan', '四面都是牆，只有一個出口，牆頭還架著弩。'], ['narr', '沈硯沒有多說什麼，只是一直走在你和牆頭中間。'], ['player', '你這樣走，弩不就都對著你了？'], ['shenyan', '嗯。查案的時候，我習慣站在最危險的地方。現在多了一個要護的人，就更不能換位子了。']],
  },
  ruyan: {
    'jing.3': [['ruyan', '上次我說，這個戲台我不想多看。'], ['ruyan', '台上的人一直在演沒說出口的話。……{P}，我不想變成他們。'], ['ruyan', '所以我現在就說。這一折，我想跟你一起說到最後。'], ['player', '那我就一直坐在台下聽。'], ['ruyan', '不行，你要上台。這一折是兩個人的戲。']],
    'hulao.4': [['ruyan', '白門樓這一段，說書的人都不愛講，因為結局太難收了。'], ['player', '那你會怎麼收？'], ['ruyan', '以前我會把扇子一收，說一句「下回分解」就走。'], ['ruyan', '現在我不想再這樣收了。{P}，我們的故事不要下回分解，就這樣一直往下說。']],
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
    'tomb.2': [['baizhi', '{P}，手伸出來，我替你把一下脈。'], ['player', '現在？在這種地方？'], ['baizhi', '有東西在看我們，你的心跳很快，我要確認一下。'], ['baizhi', '……嗯，跳得很快。不過應該不是因為害怕吧？'], ['player', '你明明知道答案。'], ['baizhi', '我是大夫，大夫就是要問清楚。']],
    'quarry.3': [['baizhi', '這裡的濕氣很重，回去以後你要喝兩碗薑湯。'], ['player', '上次不是只要一碗嗎？'], ['baizhi', '上次是上次。現在不一樣了，你的身體我要多管一點。'], ['baizhi', '……我看過太多人硬撐，最後撐不住。你要是哪裡不舒服，一定要第一個跟我說。']],
  },
  moyu: {
    'tomb.2': [['moyu', '……我走後面。'], ['player', '你平常都走前面帶路的。'], ['moyu', '前面的路我記得。後面……我想看著你。'], ['moyu', '有什麼東西想從後面靠近你，得先過我這一關。']],
    'fox.4': [['moyu', '我爹說，山裡的狼一輩子只認一個伴。'], ['moyu', '伴走了，牠也不會再去找別的。'], ['player', '你怎麼突然說這個？'], ['moyu', '……沒什麼。我只是想讓你知道，我也是這樣。']],
  },
  haire: {
    'guixu.4': [['haire', '守燈名冊上記的，都是沒有回家的人。'], ['haire', '我今天在冊子最後面多寫了一個名字。{P}，是你的名字。'], ['player', '我還好好地站在這裡啊。'], ['haire', '我知道。所以我寫在另一邊。那一邊記的，是我想陪著一起回家的人，只有你一個。']],
    'guixu.3': [['haire', '這條迴廊我走了三百年，每一步都是一個人走的。'], ['haire', '以前我會數肋骨，數到第三十六對，就到燈塔了。'], ['haire', '今天我忘了數。{P}，因為我一直在聽你的腳步聲。']],
  },
  mohui: {
    'jing.4': [['mohui', '「如果那時候……」這句話，我聽了九百九十九次。'], ['mohui', '以前我以為，只要倒回去，就能把事情做對。'], ['mohui', '現在我知道了。{P}，我不想倒回去，因為我不想錯過跟你一起往前走的任何一天。'], ['player', '那我們就一直往前走。'], ['mohui', '嗯。往前走。']],
    'jing.1': [['mohui', '鏡子裡那些你，又在跟你招手了。'], ['narr', '莫回往前一步，擋在你和鏡子中間。'], ['mohui', '不要看他們。他們想要你回頭。'], ['mohui', '{P}，你只要看著我就好。我是往前走的那一面。']],
  },
  zhongwan: {
    'star.3': [['zhongwan', '腳下的河流得很慢，比漏壺滴水還慢。'], ['narr', '鍾晚從腰間解下小銅鈴，輕輕搖了一下。'], ['zhongwan', '我報更報了很久，一直都是報給睡著的人聽。'], ['zhongwan', '{P}，這一聲是報給你聽的。意思是，現在這個時辰，我很高興。']],
    'hulao.2': [['zhongwan', '這把火燒了一千年，一直沒有人來跟它說可以熄了。'], ['zhongwan', '{P}，以前的我跟它很像。'], ['player', '那現在呢？'], ['zhongwan', '現在我每天晚上報更，都知道報完要回哪裡。回客棧，回你那裡。']],
  },
  guqu: {
    'xia.3': [['guqu', '以前我在這裡練新的指法，因為瀑布聲很大，彈錯了也沒有人聽見。'], ['narr', '顧曲抱起琵琶，撥了一下那根接回去的第四根弦。'], ['guqu', '這一段我還沒有彈給任何人聽過。{P}，你要是聽到我彈錯了，不准笑。'], ['player', '瀑布這麼大聲，我聽得到嗎？'], ['guqu', '……所以我才在這裡彈。等我練好了，再回客棧彈給你一個人聽。']],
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
// - 村口：打更的老周（傳聞）、土地公廟（好感）、半夜的茶棚（茶葉、名聲）
// - 碼頭：夜船的魚（魚蝦；秋水同行可以挑魚）、卸貨（銅錢；阿牛同行扛得多）、老船夫（傳聞）
// - 都是一般事件，權重跟夜市原本的事件差不多，每次外出同一個只會遇到一次
(function () {
  if (typeof EX_EVENTS === 'undefined') return;
  const pay = (x, n) => x.G.money >= n;
  const heard = (x, pre, none) => { const t = x.rumor(); return t ? `${pre}「${t}」` : none; };
  Object.assign(EX_EVENTS, {
    // ---------- 桃溪村口 ----------
    v141_watch: { floors: ['mk_gate'], weight: 2, make: (x) => ({
      title: '打更的老周', text: '「天乾物燥，小心火燭——」打更的老周提著燈籠，從牌坊底下走過來。他看見你們，就在界碑上坐下來歇腳。',
      choices: [
        { text: '請他喝碗茶（-5 文）', req: () => pay(x, 5), reqText: '銀兩不足',
          fn: () => { x.money(-5); return heard(x, '老周一口氣把茶喝光，說起前幾天一個過路的廚子在茶棚裡講的菜：', '老周一口氣把茶喝光，說了一大堆村裡的閒話，誰家的狗又追了誰家的雞。'); } },
        { text: '打聲招呼就走', fn: () => '老周點點頭，又敲著梆子往村裡去了。' },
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
          fn: () => { x.money(40); x.affTo('aniu', 3); return '阿牛一肩扛兩袋，走得比挑夫還快。卸完了，船老大看著他直搖頭：「小兄弟，你這力氣不來碼頭真是可惜了。」阿牛摸摸頭，笑得很開心。（40 文）'; } },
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
    ['lian', '{P}，今天晚上客人一定很多，菜要多買一點！阿蓮去挑菜，你自己去逛一逛吧。'],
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
    [old, '好！頭獎歸你了。這是山上青崖觀的道長託我當彩頭的悟道丹，聽說練功的人吃了，進境會快一些。'],
    ['narr', '老先生把紅紙包遞給你，旁邊看熱鬧的人一起拍手叫好。'],
    ['narr', '得到「悟道丹」×1（在夥伴卡上按「服丹」使用）'],
    [sch, '我在這裡站了一早上，一題都沒猜中……頭獎就這樣被開客棧的拿走了。'],
    ['narr', '你把紅紙包收進懷裡，回到糯米粉攤前，阿蓮剛好搓完最後一顆。竹篩裡的湯圓排得整整齊齊，每一顆都一樣大。'],
    [po, '學得真快。方子我寫給妳，回去照著做就行了。元宵節吃湯圓，一整年都會團團圓圓的。'],
    ['narr', '阿婆把寫著方子的紙條塞進阿蓮手裡。'],
    ['lian', '謝謝阿婆！{P}，我們回去吧，今天晚上客棧就賣湯圓！'],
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
    after(next) { Explore.say(Tie152.core(false), next); },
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
//  ・公休那天客棧沒開門，留到下一個營業日打烊後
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
        const evs = Eve155.rest() ? [] : Story.tonight();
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
    ['lubu', '貫虹戟。吾換了那麼多地方，只有它一直跟著吾。'],
    ['lubu', '以前它替吾打天下。往後吾拿它守著這間客棧，守著這裡的人。'],
  ] },
  guqu: { at: 2, w: 'jiaowei', lines: [
    ['narr', '顧曲從琴囊裡拿出另一把琵琶，琴尾有一段燒焦的痕跡。'],
    ['guqu', '這一把叫焦尾，平常我捨不得拿出來彈。可是破陣樂要彈得夠響，鎮上買的那一把壓不住。'],
    ['guqu', '以後你們帶我去的時候，我就背這一把。'],
  ] },
  zhongwan: { at: 2, w: 'wanzhong', lines: [
    ['narr', '鍾晚把銅鈴收好，又從背後解下一根短木槌，槌頭磨得發亮。'],
    ['zhongwan', '這是天闕鐘樓的鐘槌。黃昏的鐘，我用它敲了一萬次。下來的時候，我只帶了它跟這枚鈴。'],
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
