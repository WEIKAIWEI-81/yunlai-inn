// ============================================================
//  v48：戰鬥體力和體力分開
//  ・體力（原本那一條）：白天上工、夜裡走路和探索用。上限只看等級（State.maxSta）
//  ・戰鬥體力：戰鬥裡挨打扣的那一條。上限 = 等級的基礎 × (0.8 + 體魄 ÷ 2000) + 裝備 + 丹藥（後兩項在 v48gear.js）
//      體魄 400 剛好等於原本的數字；體魄每多 100，戰鬥體力多 5%
//  ・出門時戰鬥體力是滿的；體力不到六成的人，戰鬥體力跟著變少，最少剩一半
//  ・走路、探索、費力氣的事件只扣體力，不再扣戰鬥體力；歇腳的事件回的也是體力
//  ・回客棧時：體力 = 出門時的體力 − 路上用掉的 − 這一趟受的傷折算的疲勞（少掉的戰鬥體力比例 × 體力上限的四成）
//    全隊倒下被送回來：體力歸零（和以前一樣）
//  ・比武、料理踢館的對打不看當天體力，戰鬥體力一律是滿的（和以前一樣）
//  （載入順序：放在 v42hp 之後；explore.js 的 Explore.spend／staLeft 會呼叫這裡）
// ============================================================
const HP48 = {
  BASE: 0.8,      // 體魄 0 時的倍率
  STEP: 2000,     // 體魄（面板數字）÷ 這個數 = 多出來的倍率
  FULL: 0.6,      // 體力到這個比例，出門時戰鬥體力就是滿的
  LOW: 0.5,       // 體力見底時，戰鬥體力剩這麼多
  WOUND: 0.4,     // 回家時，傷勢折算成疲勞的比例

  // 體魄（面板上的數字）
  str(id) { const c = G.companions[id]; return c && c.attr ? Math.round((c.attr.str || 0) * 10) : 0; },
  k(id) { return HP48.BASE + HP48.str(id) / HP48.STEP; },
  max(id) { return Math.max(1, Math.round(State.maxSta(id) * HP48.k(id))); },
  // 現在出門的話，戰鬥體力有幾成
  ready(id) {
    const c = G.companions[id], p = c ? Math.max(0, c.stamina) / Math.max(1, State.maxSta(id)) : 1;
    return p >= HP48.FULL ? 1 : HP48.LOW + (1 - HP48.LOW) * p / HP48.FULL;
  },
  start(id) { return Math.max(1, Math.round(HP48.max(id) * HP48.ready(id))); },

  // —— 探索途中的體力 ——
  ensure(r) {
    if (!r || r.arena) return;
    if (!r.sta) { r.sta = {}; r.sta0 = {}; }
    for (const id of (r.party || [])) if (r.sta[id] == null) {
      const c = G.companions[id];
      const v = r.start && r.start[id] != null ? r.start[id] : Math.round((c && c.stamina) || 0);
      r.sta[id] = v; r.sta0[id] = v;
    }
  },
  left(r) { HP48.ensure(r); let s = 0; for (const id of (r.party || [])) s += Math.max(0, r.sta[id] || 0); return s; },
  total(r) { let s = 0; for (const id of (r.party || [])) s += State.maxSta(id); return s; },
  // 走路、探索：依各人剩下的體力分攤
  spend(r, n) {
    HP48.ensure(r);
    if (!(n > 0)) return;
    const ids = (r.party || []).filter(id => r.sta[id] > 0), tot = ids.reduce((s, id) => s + r.sta[id], 0);
    if (!ids.length) return;
    if (n >= tot) { for (const id of ids) r.sta[id] = 0; return; }
    for (const id of ids) r.sta[id] -= n * r.sta[id] / tot;
  },
  // 歇腳、吃東西：補給還沒滿的人，依缺的多寡分配；回傳實際補了多少
  rest(r, n, pot) {
    HP48.ensure(r);
    const ids = (r.party || []).filter(id => r.sta[id] < State.maxSta(id) - 0.001);
    const miss = ids.reduce((s, id) => s + (State.maxSta(id) - r.sta[id]), 0);
    if (!ids.length || !(n > 0)) return 0;
    const give = Math.min(n, miss);
    if (pot && !r.staP) r.staP = {};
    for (const id of ids) { const g = give * (State.maxSta(id) - r.sta[id]) / miss; r.sta[id] += g; if (pot) r.staP[id] = (r.staP[id] || 0) + g; }   // pot：藥補的另外記
    return Math.round(give);
  },
  // 探索事件裡的「體力 ±n」
  event(r, n) {
    if (n > 0) return HP48.rest(r, n);
    const keep = Math.max(0, HP48.left(r) - 1);            // 事件不會把體力扣到見底
    HP48.spend(r, Math.min(-n, keep));
  },
  // 回客棧時每個人的體力
  home(r, id, defeat) {
    if (defeat) return 0;
    HP48.ensure(r);
    const m = State.maxSta(id);
    let wound = 0;
    if (r.hp && r.hpMax && r.hpMax[id] > 0) {
      const now = r.down && r.down[id] ? 0 : Math.max(0, r.hp[id] || 0);
      const from = r.hp0 && r.hp0[id] != null ? r.hp0[id] : r.hpMax[id];
      wound = Math.max(0, from - now) / r.hpMax[id];
    }
    // 藥補的體力只抵路上用掉的，不會讓人回來時比出門前還有精神
    let sta = r.sta[id] || 0;
    const from0 = r.sta0 && r.sta0[id] != null ? r.sta0[id] : sta, pg = (r.staP && r.staP[id]) || 0;
    if (pg > 0 && sta > from0) sta -= Math.min(pg, sta - from0);
    return Math.max(0, Math.min(m, Math.round(sta - HP48.WOUND * m * wound)));
  },
  // 探索畫面：全隊剩下的體力
  staHTML(r) {
    const v = Math.max(0, Math.round(HP48.left(r))), m = Math.max(1, HP48.total(r));
    return `<div class="ex-pool sta48-row" title="體力：走路、探索會用掉。全隊合計"><span>體力</span>${UI.bar(v, m, v / m < 0.25 ? 'red' : 'green')}<b>${v}</b><small>/ ${m}</small></div>`;
  },
};

(function () {
  if (typeof HP42 === 'undefined') return;
  // 出門、開打：每個人的戰鬥體力
  HP42.init = function (r) {
    if (!r || r.hp) return;
    const p = typeof r.pool === 'number' ? r.pool : 0, p0 = r.pool0 || 0;
    const f = p0 > 0 ? Math.max(0, Math.min(1, p / p0)) : 1;
    r.hp = {}; r.hpMax = {}; r.hp0 = {}; r.down = {}; r.aim = null;
    for (const id of HP42.ids(r)) {
      const cap = HP48.max(id);
      r.hpMax[id] = cap;
      r.hp[id] = Math.max(1, Math.min(cap, Math.round((r.arena ? cap : HP48.start(id)) * f)));
      r.hp0[id] = r.hp[id];
    }
    HP48.ensure(r);
    delete r.pool; delete r.pool0;
    Object.defineProperty(r, 'pool', { configurable: true, enumerable: true, get() { return HP42.sum(r); }, set(v) { HP42.set(r, v); } });
    Object.defineProperty(r, 'pool0', { configurable: true, enumerable: true, get() { return HP42.sumMax(r); }, set() { } });
  };
  // 半路加入的人
  HP42.ensure = function (r) {
    if (!r.hp) return;
    for (const id of HP42.ids(r)) if (r.hpMax[id] == null) {
      const cap = HP48.max(id);
      r.hpMax[id] = cap; r.hp[id] = r.arena ? cap : HP48.start(id);
      if (r.hp0) r.hp0[id] = r.hp[id];
    }
  };
  // 探索畫面上方：戰鬥體力一人一條，下面一條全隊的體力
  const bar0 = HP42.barHTML;
  HP42.barHTML = function (r) {
    let out = bar0.apply(this, arguments);
    if (typeof out !== 'string') return out;
    out = out.replace(/<span>(?:戰鬥體力|體力)<\/span>/, '<span>生命</span>').replace(/：(?:戰鬥體力|體力) (\d+ \/ \d+)/g, '：生命 $1');
    return r && !r.arena ? out + HP48.staHTML(r) : out;
  };
})();
