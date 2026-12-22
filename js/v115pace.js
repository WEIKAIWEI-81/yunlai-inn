// 用途：遊戲節奏：客棧升級多一個「開張滿 N 天」的條件（`INN115.day`：二級 7、三級 20、四級 35、五級 55 天，二周目起減半 `INN115.ng`，`Inn115.ok`；包 `UI.tabInn`、`UI.onAct('upgrade')`、`UI.showSummary`）；白天做事＋晚上出門的疲勞（v127 起：連著第 3／4／5 天以後 ×0.9／0.75／0.6，`FATIGUE115.k`，包 `State.advanceDay`、`State.applyWork`，只打折睡覺回的體力，早上有提示；存在 `G.tired115`、白天有做事的人 `G.worked115`）
// ============================================================
//  v115：遊戲節奏，客棧升級要開張滿幾天、連著幾晚出門會累（2026-12-16）
//  ・客棧升級多一個條件「開張滿 N 天」（INN115.day，照 G.day 算，三月一日是第 0 天）：
//    二級 7 天、三級 20 天、四級 35 天、五級 55 天；第六級（二周目起）不另外限制。二周目起天數減半（INN115.ng）
//    包 UI.tabInn（客棧頁的「需要」那一行和升級按鈕）、UI.onAct('upgrade')（擋住按鈕）、
//    UI.showSummary（打烊後「客棧可以升級了」的提示，天數還不夠時改成說還要等幾天）
//  ・疲勞：同一個人白天在客棧做事、晚上又出門探索，連著幾天下來，睡覺回的體力會變少
//    v127（2026-12-17 使用者要求）：原本只看連著幾晚出門（第 2 晚就開始打折），改成白天有做事而且晚上有出門才算一天，
//    連續第 3 天 ×0.9、第 4 天 ×0.75、第 5 天以後 ×0.6（FATIGUE115.k）；白天沒做事（排休息、公休、外出採集）或晚上沒出門，就重新算。
//    白天排「休息」不再打折（休息那一天本來就會讓次數歸零）
//    包 State.applyWork（打烊時記下白天有做事的人）和 State.advanceDay（算天數、睡一覺回的體力打折、早上的提示）
//    存在 G.tired115 = { 夥伴 id: 連著幾天 }、G.worked115 = { 夥伴 id: 1 }（今天白天有做事，睡覺時算完就清掉），
//    舊存檔沒有這兩個欄位就當作都是 0
//  ・模擬工具（docs/全測試工具-2026-12-16/simfull.js）直接改 G.innLevel，升級前要問 Inn115.ok()
// ============================================================
const INN115 = {
  day: { 2: 7, 3: 20, 4: 35, 5: 55 },   // 升到第幾級 → 要開張滿幾天
  ng: 0.5,   // 二周目起天數 ×0.5（總負責人 2026-12-16：二周目一開始只帶得了一位夥伴二十天，鎮脈釘的王打不過、拿不到客似雲來）
};
const FATIGUE115 = {
  k: [1, 1, 1, 0.9, 0.75, 0.6],   // 連著第幾天白天做事＋晚上出門 → 睡覺回體力的倍率（超過表的長度用最後一個；v127 前是 [1, 1, 0.9, 0.75, 0.6]、只看出門）
};

const Inn115 = {
  need(lv) {
    const n = INN115.day[lv]; if (!Number.isFinite(n)) return 0;
    const c = typeof G !== 'undefined' && G && Number.isFinite(G.cycle) ? G.cycle : 1;
    return c >= 2 ? Math.ceil(n * INN115.ng) : n;
  },
  // 開張滿幾天了（三月一日當天算 0）
  opened() { return typeof G !== 'undefined' && G ? (G.day || 0) : 0; },
  left(lv) { return Math.max(0, Inn115.need(lv) - Inn115.opened()); },
  // 下一級的天數條件到了沒（其他條件照原本的）
  ok(lv) { if (lv == null) lv = (G.innLevel || 1) + 1; return Inn115.left(lv) <= 0; },
  text(lv) { const n = Inn115.need(lv), l = Inn115.left(lv); return n ? `開張滿 ${n} 天${l > 0 ? `<span class="red">（還要 ${l} 天）</span>` : ''}` : ''; },
};

const Tired115 = {
  map() { if (!G.tired115 || typeof G.tired115 !== 'object') G.tired115 = {}; return G.tired115; },
  n(id) { const v = Tired115.map()[id]; return Number.isFinite(v) ? v : 0; },
  k(id) { const n = Tired115.n(id), K = FATIGUE115.k; return n <= 0 ? 1 : K[Math.min(n, K.length - 1)]; },
  // v127：今天白天有在客棧做事的人（打烊時記，睡覺算完清掉）
  worked() { if (!G.worked115 || typeof G.worked115 !== 'object') G.worked115 = {}; return G.worked115; },
};

(function () {
  if (typeof UI === 'undefined' || typeof State === 'undefined') return;

  // —— 客棧頁：「需要」那一行加上天數，天數不夠時按鈕不能按 ——
  if (UI.tabInn) {
    const ti0 = Layers.below('UI.tabInn', 'v115pace', UI);
    Layers.add('UI.tabInn', 'v115pace', function () {
      let h = ti0.apply(this, arguments);
      try {
        const nx = State.nextLevel(), lv = (G.innLevel || 1) + 1;
        if (nx && Inn115.need(lv)) {
          h = h.replace(/(<div class="sub">需要：[^<]*(?:<span[^>]*>[^<]*<\/span>)?[^<]*名聲 \d+)(<\/div>)/, `$1、${Inn115.text(lv)}$2`);
          if (!Inn115.ok(lv)) h = h.replace(/(<button class="btn primary" data-act="upgrade")(?![^>]*disabled)/, '$1 disabled');
        }
      } catch (e) { Dbg.err(e); }
      return h;
    }, UI);
  }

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
      let went = [], before = {};
      try {
        const T = Tired115.map();
        went = [...new Set([...(G.exploredTonight || []), ...Object.keys(G.backAt || {})])].filter(id => G.companions[id]);
        const W = Tired115.worked();
        for (const id of Object.keys(G.companions)) T[id] = went.includes(id) && W[id] ? Tired115.n(id) + 1 : 0;   // v127：白天有做事＋晚上有出門才算
        for (const id in T) if (!G.companions[id] || !T[id]) delete T[id];
        G.worked115 = {};
        for (const id of went) if (Tired115.k(id) < 1) before[id] = G.companions[id].stamina;
      } catch (e) { Dbg.err(e); }
      const notes = ad0.apply(this, arguments);
      try {
        const hit = [];
        for (const id in before) {
          const c = G.companions[id], gain = c.stamina - before[id];
          if (gain > 0) c.stamina = before[id] + Math.round(gain * Tired115.k(id));
          hit.push(id);
        }
        if (hit.length && Array.isArray(notes)) {
          const by = {};
          for (const id of hit) (by[Tired115.n(id)] = by[Tired115.n(id)] || []).push(State.name(id));
          const who = Object.keys(by).sort((a, b) => b - a).map(n => `${by[n].join('、')}連著 ${n} 天`).join('，');
          notes.push(`${who}白天做事、晚上又出門探索，累積了疲勞，睡覺只能回復一部分體力。白天休息一天，或晚上不出門，就會恢復正常。`);
        }
      } catch (e) { Dbg.err(e); }
      return notes;
    }, State);
  }
})();
