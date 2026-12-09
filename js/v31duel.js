// ============================================================
//  v31：每月踢館依客棧的情況換人／換劇情
//  ・料理對決（一、二、三、六、八、十一月）看「客棧等級」（含名聲往下一級走了幾成）
//  ・比武（四、五、七、九、十月）看「客棧裡等級最高的五個人的平均等級」，和這個月比武對手的等級比
//  ・落後：low（對手弱一些、獎勵少一些）｜持平：原本的挑戰者｜領先：high（對手強、獎勵多）
//  ・對手資料在 v31cast.js（料理）、v31castb.js（比武）；十二月的季冬／皇上已經依客棧等級分開，不在這裡
//  ・二周目起被別人頂替的月份（v29：蜜三刀、一粒、浪七娘、剔骨娘）不套用
// ============================================================
const DUEL_TIER = {
  cook: { low: 0.82, high: 1.12 },                         // 料理對手實力
  fight: { low: { dL: -5, k: 0.9 }, high: { dL: 5, k: 1.12 } },   // 比武對手：等級差、體力與攻擊倍率
  reward: { low: 0.6, high: 1.5 },                        // 贏了拿到的銀兩、名聲
  // 料理：客棧分數（等級＋往下一級的名聲進度）低於 [0] 算落後、到 [1] 算領先
  inn: { 1: [1.25, 2], 2: [1.5, 2.5], 3: [2, 3], 6: [3, 4], 8: [3.5, 4.5], 11: [4, 5] },
  // 比武：前五人的平均等級 − 這個月的比武等級；≤ low 算落後、≥ high 算領先
  lv: { low: -10, high: 5 },
  name: { low: '客棧還小', high: '名聲在外' },
};
// 等級上限提高了：二、三周目的比武對手也跟著往上
if (typeof ARENA_CYCLE_LV !== 'undefined') { ARENA_CYCLE_LV[2] = 32; ARENA_CYCLE_LV[3] = 46; }

const Duel31 = {
  lock: null,
  cast(m) { return (typeof DUEL_CAST_COOK !== 'undefined' && DUEL_CAST_COOK[m]) || (typeof DUEL_CAST_FIGHT !== 'undefined' && DUEL_CAST_FIGHT[m]) || null; },
  isFight(m) { return typeof DUEL_CAST_FIGHT !== 'undefined' && !!DUEL_CAST_FIGHT[m]; },
  innScore(g) {
    g = g || G;
    const L = g.innLevel || 1, a = INN_LEVELS[L], b = INN_LEVELS[L + 1];
    const lo = (a && a.rep) || 0, hi = b ? b.rep : lo + 1500;
    return L + Math.max(0, Math.min(0.99, ((g.rep || 0) - lo) / Math.max(1, hi - lo)));
  },
  top5() {
    const L = State.joined().map(id => State.lv(id)).sort((a, b) => b - a).slice(0, 5);
    return L.length ? L.reduce((s, x) => s + x, 0) / L.length : 1;
  },
  raw: {},
  // 這個月比武對手原本的等級（不經過分級，免得互相呼叫）
  baseLv(m) {
    const base = Duel31.raw[m] ? Duel31.raw[m]() : null, f = base && base.fight;
    if (!f) return 0;
    const c = typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : (G && G.cycle) || 1;
    return ((typeof ARENA_LV !== 'undefined' && ARENA_LV[m]) || f.L) + ((typeof ARENA_CYCLE_LV !== 'undefined' && ARENA_CYCLE_LV[Math.min(3, c)]) || 0);
  },
  // 'low' | 'high' | null（持平）
  calc(m) {
    if (typeof G === 'undefined' || !G || !Duel31.cast(m)) return null;
    if (Duel31.isFight(m)) {
      if (typeof Arena === 'undefined') return null;
      const d = Duel31.top5() - Duel31.baseLv(m);
      return d <= DUEL_TIER.lv.low ? 'low' : d >= DUEL_TIER.lv.high ? 'high' : null;
    }
    const B = DUEL_TIER.inn[m]; if (!B) return null;
    const s = Duel31.innScore();
    return s < B[0] ? 'low' : s >= B[1] ? 'high' : null;
  },
  // 踢館開始時鎖住（比武途中升級不會換人）
  tier(m) {
    const k = Duel31.lock;
    if (k && k.m === m && typeof G !== 'undefined' && G && k.day === G.day && k.cycle === (G.cycle || 1)) return k.tier;
    return Duel31.calc(m);
  },
  cache: {},
  make(m, t, base) {
    const v = (Duel31.cast(m) || {})[t]; if (!v || !base) return base;
    const key = m + t + (base._sub29 ? 's' : '');
    const c = Duel31.cache[key];
    if (c && c._base === base) return c;
    const o = Object.assign({}, base, v.same ? {} : { name: v.name, title: v.title, look: v.look, team: v.team || null },
      { intro: v.intro, winLine: v.winLine, loseLine: v.loseLine, pre31: v.pre || [], _tier: t, _base: base });
    if (v.same) o.team = base.team;
    if (!o.team) delete o.team;
    if (!Duel31.isFight(m)) o.power = Math.round(base.power * DUEL_TIER.cook[t]);
    if (base.reward) {
      const k = DUEL_TIER.reward[t];
      o.reward = Object.assign({}, base.reward, { money: Math.round((base.reward.money || 0) * k / 10) * 10, rep: Math.round((base.reward.rep || 0) * k) });
    }
    if (base.fight) {
      o.fight = Object.assign({}, base.fight, v.fight || {});
      if (v.fight && v.fight.mi) o.fight.mi = Object.assign({}, base.fight.mi, v.fight.mi);
      if (v.fight && v.fight.talk) o.fight.talk = v.fight.talk;
      else if (v.talk) o.fight.talk = v.talk;
    }
    o.partners31 = v.partners || null;
    Duel31.cache[key] = o;
    return o;
  },
  // 給介面用：這個月的踢館是哪一級
  label(m) { const t = Duel31.tier(m); return t ? DUEL_TIER.name[t] : ''; },
};

// ---------- 把 CHALLENGERS 的那幾格換成「看情況」的 ----------
(function () {
  if (typeof CHALLENGERS === 'undefined') return;
  for (let m = 1; m <= 11; m++) {
    if (!Duel31.cast(m)) continue;
    const i = m - 1, d = Object.getOwnPropertyDescriptor(CHALLENGERS, i);
    if (!d) continue;
    const get0 = d.get ? d.get : () => d.value;
    Duel31.raw[m] = () => get0.call(CHALLENGERS);
    Object.defineProperty(CHALLENGERS, i, { configurable: true, enumerable: true, set() { },
      get() {
        const base = get0.call(CHALLENGERS);
        if (!base || base._sub29) return base;
        const t = Duel31.tier(m);
        return t ? Duel31.make(m, t, base) : base;
      } });
  }
})();

// ---------- 踢館開始：鎖住級別、上門前的劇情 ----------
if (typeof Duel !== 'undefined') {
  const st0 = Duel.start;
  Duel.start = function (onDone, sp) {
    const m = State.month();
    const emperor = !sp && m === 12;
    if (sp || emperor) return st0.apply(this, arguments);
    Duel31.lock = { m, day: G.day, cycle: G.cycle || 1, tier: Duel31.calc(m) };
    const ch = CHALLENGERS[m - 1], pre = (ch && ch.pre31) || [];
    if (!pre.length) return st0.apply(this, arguments);
    const dg0 = UI.dialog;
    let once = false;
    UI.dialog = function (lines) {
      if (!once) { once = true; UI.dialog = dg0; arguments[0] = [...pre, ...lines]; }
      return dg0.apply(UI, arguments);
    };
    try { return st0.apply(this, arguments); } finally { UI.dialog = dg0; }
  };
}

// ---------- 比武：等級、強度、同伴換人 ----------
if (typeof Arena !== 'undefined') {
  Duel31._lv0 = Arena.lv;
  Arena.lv = function (m = Arena.m) {
    const t = Duel31.isFight(m) ? Duel31.tier(m) : null, ch = CHALLENGERS[m - 1];
    const base = Duel31._lv0.call(this, m);
    return t && ch && ch._tier ? Math.max(1, base + DUEL_TIER.fight[t].dL) : base;
  };
  const tu0 = Arena.tune;
  Arena.tune = function (m = Arena.m) {
    const T = tu0.apply(this, arguments), ch = CHALLENGERS[m - 1];
    const t = ch && ch._tier;
    if (!t || !Duel31.isFight(m)) return T;
    const k = DUEL_TIER.fight[t].k;
    return Object.assign({}, T, { hp: (T.hp || 1) * k, atk: (T.atk || 1) * k });
  };
  const pa0 = Arena.partners;
  Arena.partners = function (m = Arena.m) {
    const out = pa0.apply(this, arguments), ch = CHALLENGERS[m - 1], P = ch && ch.partners31;
    if (!P) return out;
    return out.map(p => {
      const o = P[p.key]; if (!o) return p;
      const suf = /[甲乙丙]$/.test(p.name || '') && (ARENA_TEAMS[m] || []).some(x => x.key === p.key && (x.n || 1) > 1) ? p.name.slice(-1) : '';
      return Object.assign({}, p, o, { name: (o.name || p.name.replace(/[甲乙丙]$/, '')) + suf, base31: o.name || null });
    });
  };
}

// ---------- 介面：準備畫面「本月踢館」那一行 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined' || !UI.renderPrep) return;
  const rp0 = UI.renderPrep;
  UI.renderPrep = function () {
    const out = rp0.apply(this, arguments);
    try {
      const m = State.month();
      if (m <= 11 && !G.duelResults[m] && typeof document !== 'undefined') {
        const row = [...document.querySelectorAll('#feed .prep-info > div')].find(d => /本月踢館：/.test(d.textContent));
        if (row) {
          // 比武對手的等級以實際上場的為準
          if (typeof Arena !== 'undefined' && Arena.is(m)) row.innerHTML = row.innerHTML.replace(/對手 Lv \d+/, `對手 Lv ${Arena.lv(m)}`);
          const t = Duel31.tier(m);
          if (t) row.insertAdjacentHTML('beforeend', ` <small class="${t === 'high' ? 'red' : 'g'}">（${t === 'high' ? (Duel31.isFight(m) ? '夥伴們名頭響亮' : '客棧名聲在外') + '，上門的對手來頭不小；贏了獎勵較多' : (Duel31.isFight(m) ? '夥伴們還嫩' : '客棧還小') + '，上門的對手也還不成氣候；獎勵較少'}）</small>`);
        }
      }
    } catch (e) { }
    return out;
  };
});
