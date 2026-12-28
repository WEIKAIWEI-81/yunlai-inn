// 用途：遊戲節奏：客棧升級多一個「開張滿 N 天」的條件（一周目看 `INN115.day`，二周目起看 `INN115.ng`，`Inn115.ok`；客棧頁那一行寫在 ui.js 的 `UI.tabInn`，這裡包 `UI.onAct('upgrade')`、`UI.showSummary`）；白天做事＋晚上出門的疲勞（v127 起：連著第 3／4／5 天以後 ×0.9／0.75／0.6，`FATIGUE115.k`，包 `State.advanceDay`、`State.applyWork`，只打折睡覺回的體力，早上有提示；存在 `G.tired115`、白天有做事的人 `G.worked115`）；連做五天要休息一天（`FATIGUE115.run`，每人各自算，存在 `G.run115`，`Tired115.run／due／tag`）
// ============================================================
//  v115：遊戲節奏，客棧升級要開張滿幾天、連著幾晚出門會累（2026-12-16）
//  ・客棧升級多一個條件「開張滿 N 天」（INN115.day，照 G.day 算，三月一日是第 0 天）：
//    二級 7 天、三級 20 天、四級 45 天、五級 80 天。二周目起另有一張表（INN115.ng）：4、10、28、53 天，第六級 80 天
//    v222（作者 2026-12-28）：四級晚 5 天、五級晚 10 天，兩張表都加；第六級原本沒有天數，補上。二周目起原本是一周目的一半（4、10、18、28）
//    v228（作者 2026-12-28）：五級 65 → 80 天，四級跟著晚 5 天；二周目起照同樣的天數往後（23 → 28、38 → 53）
//    客棧頁的「需要」那一行和升級按鈕寫在 ui.js 的 UI.tabInn（Inn115.text／ok）；這裡包 UI.onAct('upgrade')（擋住按鈕）、
//    UI.showSummary（打烊後「客棧可以升級了」的提示，天數還不夠時改成說還要等幾天）
//  ・疲勞：同一個人白天在客棧做事、晚上又出門探索，連著幾天下來，睡覺回的體力會變少
//    v127（2026-12-17 使用者要求）：原本只看連著幾晚出門（第 2 晚就開始打折），改成白天有做事而且晚上有出門才算一天，
//    連續第 3 天 ×0.9、第 4 天 ×0.75、第 5 天以後 ×0.6（FATIGUE115.k）；白天沒做事（排休息、公休、外出採集）或晚上沒出門，就重新算。
//    白天排「休息」不再打折（休息那一天本來就會讓次數歸零）
//    包 State.applyWork（打烊時記下白天有做事的人）和 State.advanceDay（算天數、睡一覺回的體力打折、早上的提示）
//    存在 G.tired115 = { 夥伴 id: 連著幾天 }、G.worked115 = { 夥伴 id: 1 }（今天白天有做事，睡覺時算完就清掉），
//    舊存檔沒有這兩個欄位就當作都是 0
//  ・連做五天要休息一天（作者 2026-12-23「每工作五天就必須休息一天，否則體力恢復每天-15%，最多-75%」，FATIGUE115.run）：
//    每個人各自算。白天在客棧做事 +1；排「休息」、公休、暫時離開客棧就從頭算；外出採集和冒險隊不加也不歸零（沒在顧店，可是也沒休息到）
//    第 6 天起睡覺回的體力 -15%、-30%……第 10 天以後 -75%。跟上面那條同時碰到時只算比較重的那一個，不會超過 -75%
//    存在 G.run115 = { 夥伴 id: 連做幾天 }，舊存檔沒有就從 0 開始算；G.worked115 裡 1 是顧店、2 是冒險隊（inn-01 的 Delve.clear 記）
//    排班看板、選人的視窗、夥計卡片會標「連做 N 天」（Tired115.tag），自動安排會先讓做滿五天的人休息（Ops.autoPool）
//  ・模擬工具（docs/全測試工具-2026-12-16/simfull.js）直接改 G.innLevel，升級前要問 Inn115.ok()
// ============================================================
const INN115 = {
  day: { 2: 7, 3: 20, 4: 45, 5: 80 },   // 升到第幾級 → 要開張滿幾天
  ng: { 2: 4, 3: 10, 4: 28, 5: 53, 6: 80 },   // 二周目起比較短（總負責人 2026-12-16：二周目一開始只帶得了一位夥伴二十天，鎮脈釘的王打不過、拿不到客似雲來）
};
const FATIGUE115 = {
  k: [1, 1, 1, 0.9, 0.75, 0.6],   // 連著第幾天白天做事＋晚上出門 → 睡覺回體力的倍率（超過表的長度用最後一個；v127 前是 [1, 1, 0.9, 0.75, 0.6]、只看出門）
  run: { free: 5, step: 0.15, max: 0.75 },   // 連著顧店幾天以內沒事、之後每多一天少回多少、最多少回多少
};

const Inn115 = {
  need(lv) {
    const c = typeof G !== 'undefined' && G && Number.isFinite(G.cycle) ? G.cycle : 1;
    const n = (c >= 2 ? INN115.ng : INN115.day)[lv];
    return Number.isFinite(n) ? n : 0;
  },
  // 開張滿幾天了（三月一日當天算 0）
  opened() { return typeof G !== 'undefined' && G ? (G.day || 0) : 0; },
  left(lv) { return Math.max(0, Inn115.need(lv) - Inn115.opened()); },
  // 下一級的天數條件到了沒（其他條件照原本的）
  ok(lv) { if (lv == null) lv = (G.innLevel || 1) + 1; return Inn115.left(lv) <= 0; },
  text(lv) { const n = Inn115.need(lv), l = Inn115.left(lv); return n ? `開張滿 ${n} 天${l > 0 ? `<span class="red nb183">（還要 ${l} 天）</span>` : ''}` : ''; },
};

const Tired115 = {
  map() { if (!G.tired115 || typeof G.tired115 !== 'object') G.tired115 = {}; return G.tired115; },
  n(id) { const v = Tired115.map()[id]; return Number.isFinite(v) ? v : 0; },
  k(id) { const n = Tired115.n(id), K = FATIGUE115.k; return n <= 0 ? 1 : K[Math.min(n, K.length - 1)]; },
  // 連著顧店幾天（算到昨天）；due：做滿了，今天該休息；cut：睡覺少回多少（0～0.75）
  runs() { if (!G.run115 || typeof G.run115 !== 'object') G.run115 = {}; return G.run115; },
  run(id) { const v = Tired115.runs()[id]; return Number.isFinite(v) ? v : 0; },
  due(id) { return Tired115.run(id) >= FATIGUE115.run.free; },
  cut(id) { const R = FATIGUE115.run; return Math.min(R.max, Math.max(0, Tired115.run(id) - R.free) * R.step); },
  // 睡覺回的體力實際剩幾成：兩條只算比較重的那一個
  keep(id) { return Math.min(Tired115.k(id), 1 - Tired115.cut(id)); },
  // 今天還排著工作、可是該休息的人
  dueOn() { return State.joined().filter(id => State.available(id) && G.companions[id].job !== 'rest' && Tired115.due(id)); },
  // 「連做 N 天」的小標籤；all：還沒做滿的也標出來
  tag(id, all) {
    const n = Tired115.run(id), due = Tired115.due(id);
    return n > 0 && (due || all) ? `<small class="run115${due ? ' due' : ''}">連做 ${n} 天</small>` : '';
  },
  // v127：今天白天有在客棧做事的人（打烊時記，睡覺算完清掉；1 顧店、2 冒險隊）
  worked() { if (!G.worked115 || typeof G.worked115 !== 'object') G.worked115 = {}; return G.worked115; },
};

(function () {
  if (typeof UI === 'undefined' || typeof State === 'undefined') return;

  // —— 升級按鈕：天數不夠就擋下來 ——
  if (UI.onAct) UI.onAct('upgrade', function (a, ds, el, next) {
    const lv = (G.innLevel || 1) + 1;
    if (State.nextLevel() && !Inn115.ok(lv)) { if (UI.toast) UI.toast(`客棧開張滿 ${Inn115.need(lv)} 天才能擴建，還要 ${Inn115.left(lv)} 天。`, 'bad'); return; }
    return next();
  }, 'v115pace.js');

  // —— 打烊後的提示：錢和名聲夠了、天數還不夠 ——
  if (UI.showSummary) {
    const ss0 = Layers.below('UI.showSummary', 'v115pace', UI);
    Layers.add('UI.showSummary', 'v115pace', function (s, extra) {
      try {
        const lv = (G.innLevel || 1) + 1, nx = INN_LEVELS[lv];
        if (typeof extra === 'string' && nx && !Inn115.ok(lv) && extra.includes('🏮 客棧可以升級為')) {
          const args = [...arguments];
          args[1] = extra.replace(/<div class="rumor good">🏮 客棧可以升級為「[^」]*」了！到「客棧」頁看看。<\/div>/, `<div class="rumor">🏮 升級成「${nx.name}」的錢和名聲都夠了，客棧開張滿 ${Inn115.need(lv)} 天就能擴建（還要 ${Inn115.left(lv)} 天）。</div>`);
          return ss0.apply(this, args);
        }
      } catch (e) { Dbg.err(e); }
      return ss0.apply(this, arguments);
    }, UI);
  }

  // —— 打烊：記下今天白天有在客棧做事的人（v127；排「休息」的、外出採集的不算，公休那天不會打烊，也不算） ——
  if (State.applyWork) {
    const aw0 = Layers.below('State.applyWork', 'v115pace', State);
    Layers.add('State.applyWork', 'v115pace', function () {
      try {
        const W = Tired115.worked();
        for (const id of State.joined()) { const c = G.companions[id]; if (c && c.job && c.job !== 'rest' && State.available(id)) W[id] = 1; }
      } catch (e) { Dbg.err(e); }
      return aw0.apply(this, arguments);
    }, State);
  }

  // —— 睡一覺：先算誰連著幾天白天做事又晚上出門，睡完把回的體力打折，早上說一聲 ——
  if (State.advanceDay) {
    const ad0 = Layers.below('State.advanceDay', 'v115pace', State);
    Layers.add('State.advanceDay', 'v115pace', function () {
      let went = [], before = {}, off = {};
      try {
        const T = Tired115.map();
        went = [...new Set([...(G.exploredTonight || []), ...Object.keys(G.backAt || {})])].filter(id => G.companions[id]);
        const W = Tired115.worked();
        for (const id of Object.keys(G.companions)) T[id] = went.includes(id) && W[id] === 1 ? Tired115.n(id) + 1 : 0;   // v127：白天有做事＋晚上有出門才算
        for (const id in T) if (!G.companions[id] || !T[id]) delete T[id];
        // 連著顧店幾天：外出採集、冒險隊維持原本的天數，其他沒做事的從頭算
        const R = Tired115.runs();
        for (const id of Object.keys(G.companions)) {
          off[id] = W[id] === 2 || (G.expeditions || []).some(e => e.who === id);
          if (W[id] === 1) R[id] = Tired115.run(id) + 1; else if (!off[id]) delete R[id];
        }
        for (const id in R) if (!G.companions[id]) delete R[id];
        G.worked115 = {};
        for (const id of Object.keys(G.companions)) if (Tired115.keep(id) < 1) before[id] = G.companions[id].stamina;
      } catch (e) { Dbg.err(e); }
      const notes = ad0.apply(this, arguments);
      try {
        const hit = [];
        for (const id in before) {
          const c = G.companions[id], gain = c.stamina - before[id];
          if (gain > 0) c.stamina = before[id] + Math.round(gain * Tired115.keep(id));
          if (!Tired115.due(id)) hit.push(id);   // 做滿五天的人在下面那句一起說，不要說兩次
        }
        if (hit.length && Array.isArray(notes)) {
          const by = {};
          for (const id of hit) (by[Tired115.n(id)] = by[Tired115.n(id)] || []).push(State.name(id));
          const who = Object.keys(by).sort((a, b) => b - a).map(n => `${by[n].join('、')}連著 ${n} 天`).join('，');
          notes.push(`${who}白天做事、晚上又出門探索，累積了疲勞，睡覺只能回復一部分體力。白天休息一天，或晚上不出門，就會恢復正常。`);
        }
        // 做滿五天、今天還在客棧的人：早上提醒一聲
        const due = Object.keys(G.companions).filter(id => Tired115.due(id) && !off[id]);
        if (due.length && Array.isArray(notes)) {
          const by = {};
          for (const id of due) { const k = `${Tired115.run(id)}|${Math.round((1 - Tired115.keep(id)) * 100)}`; (by[k] = by[k] || []).push(State.name(id)); }
          const who = Object.keys(by).sort((a, b) => parseInt(a, 10) - parseInt(b, 10)).map(k => {
            const [n, cut] = k.split('|');
            return `${by[k].join('、')}已經連做 ${n} 天${+cut ? `（昨晚體力少恢復 ${cut}%）` : ''}`;
          }).join('，');
          notes.push(`${who}，今天該休息一天了，不然體力會恢復得越來越少。`);
        }
      } catch (e) { Dbg.err(e); }
      return notes;
    }, State);
  }
})();
