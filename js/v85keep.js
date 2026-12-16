// ============================================================
//  v85：支線做完一次就保留、萬象之卷改看怪物圖鑑、最終主線改成年底拾光求救後下一輪才開始（作者 2026-12-13）
//  ・支線保留：照收集冊的標準做完的支線（林家沉冤、古墓夜哭、狐仙舊約要最好的結局，蘇嵐要留下……），
//      年底寫進通關紀錄，之後每一輪都算完成，任務卡顯示當時的結果。沒做成的（花期已過、離開……）不保留，下一輪還能再做。
//      二周目的繼承畫面多一列「支線」。
//      這些支線自己的劇情事件不再發生（KEEP85.ev）；它們的結果旗標放回去（KEEP85.flags），
//      所以看這些旗標的夥伴招式（林家刀譜、流雲劍式、文曲星照……）和別條支線的開頭照舊成立；
//      專屬道具（隕鐵菜刀、食仙玉箸）也放回去。
//      支線裡帶夥伴加入的那一段（KEEP85.join）：夥伴不在、v52return 也不會帶他回來時，照舊發生。
//      其他帶夥伴加入的支線（柳如煙、艾山、劍無歸……）本來就由 v52return 接手，不另外處理。
//      主線（四條）照舊每一輪重來。
//  ・萬象之卷：拿掉「祕境頭目」「隱藏頭目」兩項，改成怪物圖鑑一項：
//      一般妖物打倒 BX85_NEED 次（圖鑑上的「弱點解析」完成；v91 起 5 次，v100 起 3 次），頭目打倒 1 次；樓層裡不會一直出現的妖物（只在特別場合遇到）打倒 1 次。
//      v100（2026-12-14）：每一種異種（v86，一般妖物的異種）打倒 1 次、頭目在二三周目的每一種變化（v97，VAR97.beaten）打倒 1 次也算進來。
//      圖鑑跨輪保留，所以打倒過一次的頭目一直算數（劍心魔也是）。
//      收集冊的「祕境頭目」也改成打倒過就算（以前要同一輪打完）。
//  ・最終主線「沙漏之外」：
//      收齊萬象之卷的隔天早上只有慶祝視窗（Final.ready 不再直接開始最終主線）
//      v107（2026-12-16）：萬象之卷只是成就（萬象歸一），不再開最終主線。改成年底拿到主結局「客似雲來」（Saga.route().kind === 'good'）
//        而且客棧是六級（雲來仙樓，G.innLevel >= 6）的那一輪：Keep85.finalReady()。已經在最終主線裡的存檔（有 G.final）照舊
//      → 那一輪年底結算，結局對話的最後，一個看不清臉的人（拾光）跳出來說「救救我」，G.final.stage = 'call'
//      → 下一輪一月初一：開場對話播完後一段短提示，任務卡上出現最終主線（營業時還不會有殘影，迴廊也還沒開）
//      → 同一輪三月初一：那個聲音再出現（stage 'echo'），接下來照原本的鋪陳：殘影 → 海若上門 → 步千山 → 碎裂迴廊
//  存檔：G.side85 { ids: { 支線: 結果 }, flags: { 支線: { 旗標: 值 } }, tools: { 支線: [道具] }, given }（跟著通關紀錄 carry.side85 帶到下一輪）
//        G.c85 { cele: 慶祝視窗那天 }（只在這一輪）
//  （載入順序：放在 index.html 最後面；beginDay、ending 在 load 時才包）
// ============================================================

// 支線保留：ev＝不再發生的劇情事件；join＝帶夥伴加入的事件（夥伴不在、也不會自己回來才發生）；
//          flags＝放回去的結果旗標；tools＝放回去的專屬道具（年底身上有才放）
const KEEP85 = {
  m1:  { ev: ['m1_start', 'm1_duel', 'm1_file', 'm1_trial'], join: { m1_join: 'jinling' }, flags: ['m1Start', 'm1Duel', 'm1Ledger', 'm1File', 'm1Trial', 'm1Result'] },
  m2:  { join: { m2_start: 'shenyan' }, flags: ['m2Start', 'keeperTold', 'generalLetter', 'letterRead'] },
  m3:  { ev: ['m3_truth'], join: { m3_start: 'jiu' }, flags: ['m3Start', 'm3Truth', 'foxGraveJiu', 'foxJiu'] },
  s1:  { ev: ['qing_mono', 'qing_decide', 's1_letter'], flags: ['qingMono', 'qingTalk', 'qingChoice'] },
  s2:  { flags: ['tieHint', 'meteorTaken'], tools: ['meteorknife'] },
  s5:  { ev: ['s5_exam', 's5_back'], flags: ['moExam', 'moExamDone'] },
  s10: { ev: ['er_shan_letter', 'er_shan_bout'], flags: ['shanLetter', 'shanBout'] },
  s11: { ev: ['er_miao_start', 'er_miao_bloom'], flags: ['miaoQuest', 'miaoWater', 'miaoBloom'] },
  s12: { ev: ['er_jl_start', 'er_jl_feast'], flags: ['jlFeast', 'jlFeastDone'] },
  s13: { ev: ['er_an_letter', 'er_an_mom0', 'er_an_mom1'], flags: ['anLetter', 'anMom'] },
  s14: { ev: ['er_sp_hang'], flags: ['spSign', 'spSignHung'] },
  s15: { ev: ['er_my_wolfback'], flags: ['myWolf', 'myWolfBack'] },
  s16: { ev: ['er_sx_letter', 'er_sx_visit'], flags: ['sxExam', 'sxDone'], tools: ['jadechop'] },
};
// 沒做成的結果：收集冊照舊算「有結果」，但不保留，下一輪還能再做一次
const KEEP85_FAIL = ['fail', '離開', '離開・收到來信', '駝隊已離開', '花期已過', '沒能辦成', '大娘沒能來', '沒有通過'];
const BX85_NEED = typeof BX_WEAK !== 'undefined' ? BX_WEAK.need : 3;   // 一般妖物打倒幾次算摸清弱點（跟著 bestiary.js 的 BX_WEAK.need；v91 5 次，v100 3 次）

const Keep85 = {
  st() { return (typeof G !== 'undefined' && G && G.side85) || null; },
  has(id) { const s = Keep85.st(); return !!(s && s.ids && s.ids[id] != null); },
  res(id) { const s = Keep85.st(); return s && s.ids ? s.ids[id] : null; },
  sides() { return QUESTS.filter(q => q.kind === 'side' && !q.heart); },
  // v52return 會不會把這位夥伴帶回來（自己上門、夜探、照劇情，而且還沒錯過）
  r52brings(id) {
    try { return !!(typeof R52 !== 'undefined' && R52.on() && R52.planned(id) && !R52.lost(id)); } catch (e) { return false; }
  },
  // 支線的劇情事件：保留下來的支線不再發生；帶夥伴加入的那一段，夥伴不在、也不會自己回來才發生
  wrapEvents() {
    const byId = {};
    for (const d of STORY_DAYS) byId[d.id] = d;
    for (const sid in KEEP85) {
      const K = KEEP85[sid], list = [...(K.ev || []).map(id => [id, null]), ...Object.entries(K.join || {})];
      for (const [id, mate] of list) {
        const def = byId[id];
        if (!def || def._k85) continue;
        def._k85 = true;
        const c0 = def.cond;
        def.cond = function () {
          if (Keep85.has(sid) && (!mate || G.companions[mate] || Keep85.r52brings(mate))) return false;
          return c0 ? c0.apply(this, arguments) : true;
        };
      }
    }
  },
  // 任務卡：保留下來的支線一開始就是完成的，結果照當時的
  wrapQuests() {
    for (const q of Keep85.sides()) {
      if (q._k85) continue;
      q._k85 = true;
      const s0 = q.started, r0 = q.result;
      q.started = function () { return Keep85.has(q.id) || s0.apply(this, arguments); };
      q.result = function () { return Keep85.has(q.id) ? Keep85.res(q.id) : r0.apply(this, arguments); };
      for (const s of q.steps || []) {
        if (typeof s.done !== 'function') continue;
        const d0 = s.done;
        s.done = function () { return Keep85.has(q.id) || d0.apply(this, arguments); };
      }
    }
  },
  // 新的一輪：保留下來的支線不要再跳「劇情已解鎖」「步驟完成」的通知；專屬道具放回去
  prep() {
    const s = Keep85.st();
    if (!s || s.given) return;
    s.given = G.day;
    try {
      const S = Story.st(); S.qOpen = S.qOpen || {}; S.done = S.done || {};
      for (const q of Keep85.sides()) {
        if (!Keep85.has(q.id)) continue;
        if (S.qOpen[q.id] == null) S.qOpen[q.id] = G.day;
        (q.steps || []).forEach((st, i) => { S.done[q.id + ':' + i] = true; });
      }
    } catch (e) { }
    for (const id in s.tools || {}) for (const t of s.tools[id]) { try { State.gainTool(t); } catch (e) { } }
  },
  // ---------- 怪物圖鑑 ----------
  // 樓層裡會一直出現的妖物（夜探遇得到、打得到好幾次的）
  // 三周目的深層和雲海天闕要等 Heaven.sync 才接進 DUNGEONS，這裡直接算進去，每一輪的標準才會一樣
  farmable() {
    const S = new Set(), add = (fl) => { for (const f of (fl || [])) for (const e of ((f && f.enemies) || [])) S.add(Array.isArray(e) ? e[0] : e); };
    for (const a in DUNGEONS) add(DUNGEONS[a].floors);
    if (typeof DEEP !== 'undefined') add(Object.values(DEEP));
    if (typeof YUNQUE !== 'undefined' && YUNQUE) add(YUNQUE.floors);
    return S;
  },
  need(id, farm) { return (ENEMIES[id].boss || !farm.has(id)) ? 1 : BX85_NEED; },
  // v100：圖鑑一項要收的每一格：妖物、異種、頭目的每一種變化（got：收了沒有）
  beastList() {
    const B = G.bestiary || {}, ids = Object.keys(ENEMIES), farm = Keep85.farmable(), out = [];
    for (const id of ids) out.push({ kind: 'mon', id, name: ENEMIES[id].name, got: ((B[id] && B[id].k) || 0) >= Keep85.need(id, farm) });
    if (typeof Elite86 !== 'undefined') for (const id of ids) if (Elite86.isVar(id)) { const e = Elite86.get(id); out.push({ kind: 'elite', id, name: Elite86.name(id), got: !!(e && e.k > 0) }); }
    if (typeof VAR97 !== 'undefined' && VAR97.all) for (const v of VAR97.all()) out.push({ kind: 'var', id: v.id, c: v.c, name: ENEMIES[v.id].name + '・' + v.name, got: VAR97.beaten(v.id, v.c) });
    return out;
  },
  beast() {
    const L = Keep85.beastList();
    return { have: L.filter(x => x.got).length, total: L.length };
  },
  // 頭目打倒過沒有（圖鑑跨輪保留）
  beaten(id) { const e = G.bestiary && G.bestiary[id]; return !!((e && e.k > 0) || (G.dungeon && G.dungeon.bosses && G.dungeon.bosses[id])); },
  // ---------- 最終主線 ----------
  // 年底結算：一個看不清臉的人（拾光）跳出來求救
  callLines() {
    const V = { name: '？？？', look: (typeof LOOKS !== 'undefined' && LOOKS[FINAL_MATE]) || null };
    return [
      ['narr', '大家都睡了以後，你回到大堂，想把櫃檯上的燈吹熄。'],
      ['narr', '燈影裡，櫃檯後面站著一個人。看不清他的臉，只看得到一雙很亮的眼睛。'],
      [V, '……你聽得到我嗎……'],
      [V, '……救救我……'],
      ['narr', '你才眨了一下眼，櫃檯後面就沒有人了，只剩那盞燈還在晃。'],
      ['player', '……是我太累了嗎？'],
    ];
  },
  // 下一輪一月初一：最終主線出現在任務卡上
  unlockLines() {
    return [
      ['narr', '一月初一。你剛掛好招牌，耳邊好像有人輕輕說了一句話。'],
      ['narr', '回頭一看，門口只有風。'],
      ['narr', `【最終主線「${FINAL_NAME}」】「劇情」分頁的主線多了一張任務卡。`],
    ];
  },
  // 三月初一：那個聲音又來了（接原本的求救那一段）
  voiceLines() {
    const L = Final.voiceLines().map(l => l.slice());
    if (L[0] && L[0][0] === 'narr') L[0] = ['narr', '三月初一。你正要開門，那個聲音又來了，這一次聽得清清楚楚。'];
    return L;
  },
  // v107：最終主線的開啟條件：這一輪年底拿到「客似雲來」，而且客棧是六級
  FINAL_INN: 6,
  finalReady() {
    try { return !!(typeof G !== 'undefined' && G && !G.final && (G.innLevel || 0) >= Keep85.FINAL_INN && typeof Saga !== 'undefined' && Saga.route().kind === 'good'); }
    catch (e) { return false; }
  },
  callStage() { return !!(typeof G !== 'undefined' && G && G.final && G.final.stage === 'call' && !G.final.done && !G.final.broken); },
  // 等開場的對話、視窗都結束（回到準備畫面）再播，跟 Final.joinWhenFree 一樣
  whenFree(lines) {
    if (typeof document === 'undefined' || typeof UI === 'undefined' || !UI.dialog) return;
    const busy = () => document.querySelector('#dialog.show') || document.querySelector('#modal.show') || document.querySelector('#overlay.show') || (typeof Game !== 'undefined' && Game.phase !== 'prep');
    let n = 0;
    const tick = () => {
      if (busy()) { if (++n < 1200) setTimeout(tick, 300); return; }
      UI.dialog(lines, () => { try { UI.renderTop(); if (UI.renderPrep) UI.renderPrep(); } catch (e) { } });
    };
    setTimeout(tick, 300);
  },
};

(function () {
  if (typeof QUESTS === 'undefined' || typeof Collect === 'undefined') return;

  // ---------- 支線保留 ----------
  Keep85.wrapEvents();
  Keep85.wrapQuests();
  const sd0 = Collect.sideDone;
  Collect.sideDone = function (q) { if (q && Keep85.has(q.id)) return true; return sd0.apply(this, arguments); };

  if (typeof Cycle !== 'undefined' && Cycle.onRecord) {
    // 年底：這一輪做完的支線加進保留名單（以前保留的照舊）
    Cycle.onRecord(function (r) {
      if (!r || !r.carry || typeof G === 'undefined' || !G) return;
      const prev = G.side85 || {};
      const out = { ids: { ...(prev.ids || {}) }, flags: JSON.parse(JSON.stringify(prev.flags || {})), tools: JSON.parse(JSON.stringify(prev.tools || {})) };
      const fl = (G.dungeon && G.dungeon.flags) || {};
      for (const q of Keep85.sides()) {
        if (out.ids[q.id] != null) continue;
        let ok = false, res = null;
        try { ok = sd0.call(Collect, q); } catch (e) { }
        if (!ok) continue;
        try { res = q.result(); } catch (e) { }
        if (KEEP85_FAIL.includes(res)) continue;
        out.ids[q.id] = res == null || res === true ? '完成' : res;
        const K = KEEP85[q.id];
        if (K && K.flags) { const f = {}; for (const k of K.flags) if (fl[k] != null) f[k] = fl[k]; out.flags[q.id] = f; }
        if (K && K.tools) { const t = K.tools.filter(x => (G.tools || []).includes(x)); if (t.length) out.tools[q.id] = t; }
      }
      r.carry.side85 = out;
    }, 'v85keep.js');
    // 繼承畫面：多一列「支線」
    if (typeof Cycle.summaryHTML === 'function') {
      const sm0 = Cycle.summaryHTML;
      Cycle.summaryHTML = function (rec) {
        const h = sm0.apply(this, arguments), s = rec && rec.carry && rec.carry.side85, n = s && s.ids ? Object.keys(s.ids).length : 0;
        if (typeof h !== 'string' || !n) return h;
        const row = `<div class="ih-row on sum"><b>✓ 支線</b><span class="ih-cost">做完的支線 ${n} 條</span><small>之後每一輪都算完成，劇情不會再發生一次</small></div>`;
        return h.replace(/(<div class="ih-list">[\s\S]*?)(<\/div>\s*<p class="hint">這一輪)/, `$1${row}$2`);
      };
    }
    // 新的一輪：保留名單和結果旗標放回去（道具等第一天早上再放，那時才有裝備欄）
    Cycle.onApply(function (g, rec) {
      const s = rec && rec.carry && rec.carry.side85;
      if (!g || !s) return;
      g.side85 = { ids: { ...(s.ids || {}) }, flags: JSON.parse(JSON.stringify(s.flags || {})), tools: JSON.parse(JSON.stringify(s.tools || {})) };
      const fl = g.dungeon && g.dungeon.flags;
      if (fl) for (const id in g.side85.flags) for (const k in g.side85.flags[id]) if (fl[k] == null) fl[k] = g.side85.flags[id][k];
    }, 'v85keep.js');
  }

  // ---------- 萬象之卷：怪物圖鑑一項取代兩項頭目 ----------
  if (typeof Collect2 !== 'undefined') {
    Collect2.items = function () {
      if (typeof Heaven !== 'undefined') Heaven.sync();
      const comp = Object.keys(COMPANIONS).filter(id => id !== 'player');
      const mains = QUESTS.filter(q => q.kind === 'main');
      const sides = Keep85.sides();
      const bx = Keep85.beast();
      return [
        { key: 'comp', name: '夥伴', have: comp.filter(id => G.companions[id]).length, total: comp.length },
        { key: 'main', name: '主線圓滿', have: mains.filter(q => q.result() === 'best').length, total: mains.length },
        { key: 'side', name: '支線', have: sides.filter(q => Collect.sideDone(q)).length, total: sides.length },
        { key: 'recipe', name: '菜譜', have: Object.keys(G.recipes).filter(id => RECIPE[id]).length, total: RECIPES.length },
        { key: 'beast', name: '怪物圖鑑', have: bx.have, total: bx.total },
      ];
    };
    const h0 = Collect2.html;
    Collect2.html = function () {
      const h = h0.apply(this, arguments);
      return typeof h === 'string' ? h.replace('<p class="hint">收集冊之後的第二本冊子。</p>', '<p class="hint">收集冊之後的第二本冊子。圖鑑要摸清每種妖物的弱點；異種、頭目和頭目的變化，打倒過一次就算。</p>') : h;
    };
  }
  // 收集冊的頭目：打倒過就算
  const ci0 = Collect.items;
  Collect.items = function () {
    const out = ci0.apply(this, arguments);
    const b = Array.isArray(out) ? out.find(i => i.key === 'boss') : null;
    if (b && typeof BOSS_IDS !== 'undefined') {
      const c3 = typeof C3_BOSSES !== 'undefined' ? C3_BOSSES : [];
      const L = [...new Set(BOSS_IDS)].filter(k => !c3.includes(k));
      b.have = L.filter(Keep85.beaten).length; b.total = L.length;
    }
    return out;
  };

  // ---------- 最終主線 ----------
  if (typeof Final === 'undefined') return;
  Final.ready = () => false;   // 收齊之後不再隔天就開始：年底拾光求救，下一輪才開始（下面的 beginDay、ending）
  const hn0 = Final.haunt;
  Final.haunt = function () { if (Keep85.callStage()) return false; return hn0.apply(this, arguments); };
  const ce0 = Final.celebrateHTML;
  Final.celebrateHTML = function () { const h = ce0.apply(this, arguments); return typeof h === 'string' ? h.replace('菜譜、圖鑑、頭目，', '菜譜、圖鑑，') : h; };

  const install = () => {
    if (Keep85._on || typeof Game === 'undefined' || !Game || typeof Game.beginDay !== 'function' || typeof Game.ending !== 'function') return;
    Keep85._on = true;
    Keep85.wrapEvents();   // 載入時才加進來的事件

    // 任務卡：等待中的那一段只看得到第一步
    const fs0 = Final.steps;
    Final.steps = function () {
      const L = fs0.apply(this, arguments);
      if (!Keep85.callStage() || !Array.isArray(L) || !L.length) return L;
      return L.map((s, i) => i === 0 ? { ...s, t: '年底聽到的求救聲', d: false, h: '照常營業吧。那個聲音也許還會再出現。', vis: true } : { ...s, t: '？？？', d: false, h: '', vis: false });
    };

    // 每天早上：萬象之卷收齊的慶祝視窗；最終主線等待中的一月初一、三月初一
    const bd0 = Game.beginDay;
    Game.beginDay = function () {
      const self = this, a = arguments, go = () => bd0.apply(self, a);
      try {
        if (typeof G !== 'undefined' && G) {
          Keep85.prep();
          if (!G.final && !(G.c85 && G.c85.cele != null) && typeof Collect2 !== 'undefined' && Collect2.done()) {
            G.c85 = { cele: G.day };
            if (typeof UI !== 'undefined' && UI.modal) return UI.modal(Final.celebrateHTML(), [{ text: '確定', cls: 'primary', fn: go }], { noClose: true });
          }
          const F = G.final;
          if (Keep85.callStage()) {
            if (F.carried && !F.told) { F.told = true; F.day = G.day; const out = go(); Keep85.whenFree(Keep85.unlockLines()); return out; }
            if (G.day >= SD(3, 1)) {
              F.stage = 'echo'; F.day = G.day; F.seen = false; F.told = true;
              Final.gh.next = 10;
              Final.sync();
              return UI.dialog(Keep85.voiceLines(), go);
            }
          }
        }
      } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      return go();
    };

    // 年底結算：拿到客似雲來、客棧六級的這一輪（v107 以前是收齊萬象之卷），結局對話的最後拾光跳出來求救；最終主線記成「等待中」帶到下一輪
    const ge0 = Game.ending;
    Game.ending = function () {
      let add = null;
      try {
        if (Keep85.finalReady()) {
          G.final = { stage: 'call', day: G.day, keys: {}, clues: {}, q: [] };   // 通關紀錄在 ending 裡面寫，要先放好
          add = Keep85.callLines();
        }
      } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      if (!add || typeof UI === 'undefined' || typeof UI.dialog !== 'function') return ge0.apply(this, arguments);
      const d0 = UI.dialog;
      UI.dialog = function (lines, cb) { UI.dialog = d0; return d0.call(this, [...(lines || []), ...add], cb); };
      try { return ge0.apply(this, arguments); }
      finally { if (UI.dialog !== d0) UI.dialog = d0; }
    };
  };
  // 要包在 v30final、v52saga 的 beginDay 外面（它們在 load 時才包），所以也等 load
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', install);
  else install();
})();
