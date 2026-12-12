// ============================================================
//  v28 多周目：
//  1. 上一輪去過的祕境，這一輪一開始就開著（不用再等月份、名聲、地圖、傳聞）
//     ——但樓層要重新走：縮地符只認「這一輪」到過的樓層，沒走到的一樣飛不過去
//  2. 上一輪加入過的踢館勁敵（甜姑、海老大），這一輪踢館打完不論輸贏都會上門
//  3. 數值：讓全蒐集最快能在三周目完成（二、三周目的頭目略為下修，三月的料理踢館略為下修）
//  記錄：G.areaSeen（這一輪去過）、G.areaPrev（以前去過，繼承自 carry.areas）
// ============================================================
const AreaMemo = {
  bossArea: null,
  // 頭目 → 所在祕境（舊存檔沒有 carry.areas 時，用「以前打倒過的頭目」推回去）
  map() {
    if (AreaMemo.bossArea) return AreaMemo.bossArea;
    const m = {};
    if (typeof EX_EVENTS !== 'undefined') for (const k in EX_EVENTS) {
      const b = EX_EVENTS[k] && EX_EVENTS[k].boss; if (!b || !/^boss_/.test(k)) continue;
      const fid = k.slice(5);
      for (const a in DUNGEONS) if ((DUNGEONS[a].floors || []).some(f => f.id === fid)) m[b] = a;
    }
    return (AreaMemo.bossArea = m);
  },
  ng() { return typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng(); },
  prev(id) {
    if (typeof G === 'undefined' || !G || !AreaMemo.ng()) return false;
    if (G.areaPrev && G.areaPrev[id]) return true;
    const C = (typeof Cycle !== 'undefined' && Cycle.carry && Cycle.carry()) || {};
    if ((C.areas || []).includes(id)) return true;
    const M = AreaMemo.map();
    return (C.bosses || []).some(b => M[b] === id);
  },
  // 這一輪能不能直接開：以前去過，而且這個祕境本來就屬於這個周目
  open(id) {
    const a = DUNGEONS[id]; if (!a || a.town) return false;
    const n = typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1;
    if ((a.c3 && n < 3) || (a.ng && n < 2)) return false;
    return AreaMemo.prev(id);
  },
  all() { return [...new Set([...Object.keys((G && G.areaPrev) || {}), ...Object.keys((G && G.areaSeen) || {})])]; },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const u0 = Explore.unlocked;
  Explore.unlocked = function (id) { return AreaMemo.open(id) ? { ok: true, memo: true } : u0.apply(this, arguments); };
  if (typeof Secrets !== 'undefined') {
    const c0 = Secrets.check;
    Secrets.check = function (kind, id) { return kind === 'area' && AreaMemo.open(id) ? { ok: true, memo: true } : c0.apply(this, arguments); };
  }
  const b0 = Explore.begin;
  Explore.begin = function (areaId) {
    const out = b0.apply(this, arguments);
    if (out !== false && G && Explore.run && Explore.run.areaId === areaId && DUNGEONS[areaId] && !DUNGEONS[areaId].town) { G.areaSeen = G.areaSeen || {}; G.areaSeen[areaId] = true; }
    return out;
  };
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry) {
        const C0 = (Cycle.carry && Cycle.carry()) || {}, M = AreaMemo.map();
        r.carry.areas = [...new Set([...(C0.areas || []), ...AreaMemo.all(), ...(r.carry.bosses || []).map(b => M[b]).filter(Boolean)])];
        try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { }
      }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g, rec) {
      const out = ap0.apply(this, arguments);
      if (g) { g.areaPrev = {}; g.areaSeen = {}; for (const id of ((rec && rec.carry && rec.carry.areas) || [])) g.areaPrev[id] = true; }
      return out;
    };
  }
  // 地點說明：提醒樓層要重走
  for (const k in DUNGEONS) {
    const a = DUNGEONS[k]; if (a.town) continue;
    const d = Object.getOwnPropertyDescriptor(a, 'desc'); if (!d) continue;
    const get = d.get ? d.get.bind(a) : () => d.value;
    Object.defineProperty(a, 'desc', { configurable: true, enumerable: true, get() {
      const s = get();
      try { if (typeof G !== 'undefined' && G && AreaMemo.open(k) && !((G.dungeon.reach || {})[k] > 1)) return s + '<br><span class="climate">【舊地重遊】上一輪來過，這一輪直接能去；樓層要重走，縮地符只到得了這一輪走過的樓層。</span>'; } catch (e) { }
      return s;
    } });
  }
})();

// ---------- 上一輪加入過的踢館勁敵：打完就來 ----------
(function () {
  if (typeof Rivals === 'undefined' || !Rivals.check) return;
  const c0 = Rivals.check;
  Rivals.check = function () {
    const fix = [];
    try {
      if (G && G.duelResults && AreaMemo.ng()) {
        const met = ((Cycle.carry && Cycle.carry()) || {}).met || [];
        const all = Cycle.n() >= 3;   // 三周目起：打過就來，不論輸贏
        for (const r of RIVALS) if ((all || met.includes(r.id)) && G.duelResults[r.m] && G.duelResults[r.m] !== 'win' && !G.companions[r.id]) { fix.push([r.m, G.duelResults[r.m]]); G.duelResults[r.m] = 'win'; }
      }
    } catch (e) { }
    const out = c0.apply(this, arguments);
    for (const [m, v] of fix) G.duelResults[m] = v;
    // 三周目起：比武輸了，對手也會留下還沒學過的那道菜
    try {
      if (G && G.duelResults && Cycle.n() >= 3) for (let m = 1; m <= 12; m++) {
        const ch = CHALLENGERS[m - 1], rc = ch && ch.reward && ch.reward.recipe;
        if (rc && G.duelResults[m] === 'lose' && !G.recipes[rc] && State.learn(rc)) {
          if (typeof Journal !== 'undefined') Journal.add('📜', `${ch.name}託人送來「${RECIPE[rc].name}」的做法：「下回練好了再比。」`);
          if (typeof UI !== 'undefined' && UI.toast && !(typeof Explore !== 'undefined' && Explore.headless)) UI.toast(`${ch.name}託人送來菜譜「${RECIPE[rc].name}」`);
        }
      }
    } catch (e) { }
    return out;
  };
})();

// ---------- 數值 ----------
(function () {
  // 每一行用自己的記號：同一隻在兩行都有時，兩次削弱都要算（共用記號的話第二行會被跳過）
  const mul = (id, k, v, tag) => { const e = ENEMIES[id], f = '_v28' + k + tag; if (e && !e[f]) { e[f] = true; e[k] = +(((e[k] || 1) * v).toFixed(3)); } };
  if (typeof C3_BOSSES !== 'undefined') for (const id of C3_BOSSES) { mul(id, 'hp', 0.88, 'a'); mul(id, 'atk', 0.95, 'a'); }
  for (const id of ['wuxiang', 'deepwhale', 'tianshu', 'ferrylord']) { mul(id, 'hp', 0.9, 'b'); mul(id, 'atk', 0.93, 'b'); }
  for (const id of ['guiao', 'qianhui']) { mul(id, 'hp', 0.85, 'c'); mul(id, 'atk', 0.94, 'c'); }
  if (typeof DUEL_POWER !== 'undefined' && !DUEL_POWER._v28) { DUEL_POWER.m[2] *= 0.93; DUEL_POWER._v28 = true; }
})();

// ---------- 未達建議等級：很難突破 ----------
// 以「這一層的建議等級」與敵人等級較高者為準；隊伍平均每低一級，敵人攻擊 +8%、體力 +4%（最多算 16 級）。
// 超過等級上限的部分不算（練滿了就不再吃虧）。
(function () {
  if (typeof BAL === 'undefined' || typeof Balance === 'undefined') return;
  BAL.gap = { from: 0, atk: 0.08, hp: 0.04, max: 16 };
  Balance.tune = function (b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!b || !r || r.arena || b._v25tuned) return;
    b._v25tuned = true;
    const avg = Explore.avgLv(r), Gp = BAL.gap, cap = State.maxLv ? State.maxLv() : 99;
    if (b.boss && (b.L || 0) > cap && !b._v25soft) { b._v25soft = true; b.atk /= BAL.boss.atk; b.hp = Math.round(b.hp / BAL.boss.hp); b.hpMax = Math.round(b.hpMax / BAL.boss.hp); }
    const fl = r.area && r.area.floors && r.area.floors[r.fi];
    const rec = (fl && !r.area.town && fl.lv) || 0;
    let worst = 0;
    for (const x of [b, ...(b.adds || [])]) {
      const ref = Math.min(Math.max(x.L || b.L || 1, rec), cap);
      const g = Math.min(Gp.max, ref - avg - Gp.from);
      if (g <= 0) continue;
      x.atk *= 1 + Gp.atk * g;
      const k = 1 + Gp.hp * g; x.hp = Math.round(x.hp * k); x.hpMax = Math.round(x.hpMax * k);
      x.over = g; worst = Math.max(worst, g);
    }
    if (worst > 0 && !Explore.headless) Explore.log(worst >= 4
      ? `你們比這裡的建議等級低了大約 ${Math.ceil(worst)} 級。${b.name}的等級遠在你們平均之上，這會是一場硬戰。`
      : `你們還差一點才到這裡的建議等級，${b.name}會比平常難纏。`, 'bad');
  };
})();

// ---------- 擂台的名聲跨周目累計 ----------
(function () {
  if (typeof Skills === 'undefined' || !Skills.arenaWins) return;
  const aw0 = Skills.arenaWins;
  Skills.arenaNow = function () { return aw0.call(Skills); };
  // 前幾輪累計的勝場記在 G.arenaWinsPrev（G.arenaPrev 是 v25arena 記「上一場的出賽名單」用的陣列，不能共用）
  const prevWins = () => {
    if (!G) return 0;
    if (typeof G.arenaPrev === 'number' || typeof G.arenaPrev === 'string') { const n = parseInt(G.arenaPrev, 10); if (!(G.arenaWinsPrev > 0)) G.arenaWinsPrev = n > 0 ? n : 0; G.arenaPrev = []; }   // 舊存檔
    return G.arenaWinsPrev > 0 ? G.arenaWinsPrev : 0;
  };
  Skills.arenaWins = function () { return aw0.call(Skills) + prevWins(); };
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry) { r.carry.arenaWins = Skills.arenaWins(); try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { } }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g, rec) {
      const out = ap0.apply(this, arguments);
      if (g) { const n = parseInt(rec && rec.carry && rec.carry.arenaWins, 10); g.arenaWinsPrev = n > 0 ? n : 0; g.arenaPrev = []; }
      return out;
    };
  }
})();

// ---------- 多周目：料理踢館輸了，沒學過的那道菜也拿得到 ----------
// 二周目：惜敗（對手九成二以上）就給；三周目起：輸了也給。
(function () {
  if (typeof Duel === 'undefined' || !Duel.settle) return;
  const s0 = Duel.settle;
  Duel.settle = function () {
    const res = s0.apply(this, arguments);
    try {
      const rw = this.ch && this.ch.reward, n = Cycle.n ? Cycle.n() : 1;
      if (res && !res.won && !this.sp && rw && rw.recipe && !G.recipes[rw.recipe] && (n >= 3 || (n >= 2 && res.close)) && State.learn(rw.recipe)) {
        const nm = RECIPE[rw.recipe].name;
        res.pity = nm;
        if (typeof Journal !== 'undefined') Journal.add('📜', `${this.ch.name}臨走留下了「${nm}」的做法：「下回練好了再比。」`);
      }
    } catch (e) { }
    return res;
  };
  const f0 = Duel.finish;
  Duel.finish = function () {
    const d0 = typeof UI !== 'undefined' && UI.dialog, self = this;
    if (d0) UI.dialog = function (lines, cb) {
      UI.dialog = d0;
      const res = self.result;
      if (res && res.pity && Array.isArray(lines)) lines.push(['narr', `${self.ch.name}臨走之前把一張方子壓在碗底，說：「等你們練好了，下回再比。」學會了菜譜「${res.pity}」。`]);
      return d0.call(UI, lines, cb);
    };
    try { return f0.apply(this, arguments); } finally { if (d0 && UI.dialog !== d0) UI.dialog = d0; }
  };
})();

// ---------- 多周目：上一輪相處過的蘇嵐，比較容易留下 ----------
(function () {
  if (typeof Story === 'undefined' || !Story.qingDecide) return;
  const q0 = Story.qingDecide;
  Story.qingDecide = function () {
    const c = G.companions.qing; let back = null;
    try { if (AreaMemo.ng() && c && Story.f('qingTalk') === 'stay' && c.aff >= 35 && c.aff < QING_STAY_AFF) { back = c.aff; c.aff = QING_STAY_AFF; } } catch (e) { }
    const out = q0.apply(this, arguments);
    if (back != null && c) c.aff = Math.max(back, c.aff - (QING_STAY_AFF - back));
    return out;
  };
})();

// ---------- 三周目的比武、雷羽鳳卵 ----------
(function () {
  if (typeof ARENA_TUNE !== 'undefined' && !ARENA_TUNE._v28) {
    ARENA_TUNE._v28 = true;
    for (const m in ARENA_TUNE) { const T = ARENA_TUNE[m]; if (T && T.c3) { T.c3 = Object.assign({}, T.c3, { atk: +(T.c3.atk * 0.88).toFixed(3), hp: +((T.c3.hp || 1) * 0.92).toFixed(3) }); } }
  }
  if (ENEMIES.thunderroc && ENEMIES.thunderroc.drop && ENEMIES.thunderroc.drop[0] === 'thunderegg') ENEMIES.thunderroc.drop = ['thunderegg', 0.3];
})();
