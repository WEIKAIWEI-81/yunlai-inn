// ============================================================
//  v68：把太像的技能拉開（docs/v68-技能整理.md 第七節前五項）
//  ・補師三人各走一條路：
//      白芷：救人（銀針回春、回魂針，不動）
//      阿蓮：藥膳 → 之後三回合全隊每回合回血｜提神藥湯 → 全隊真氣回復三成
//      慧明：甘露齋湯 → 解除全隊異狀並回一點血（可以重複用）｜醍醐灌頂 → 三回合內全隊不陷入異狀、受到的傷害 -15%
//  ・鐵肩硬扛（阿牛）：不再和金鐘罩一樣。敵人蓄力要打單一個人時擋到前面，打向隊友的單體攻擊都由阿牛承受
//  ・驚堂木（柳如煙）：不再定身，改成壓低敵人下一次出手的力道
//  ・蒸汽過載（謝夫）：水屬性、無視防禦（不再破防）
//  ・過肩摔（阿牛）：頭目蓄力時有機會打散蓄的力
//  新的技能種類 type：regen 持續回血｜qi 全隊回氣｜cleanse 解除異狀｜zen 定心｜cover 替隊友擋
//  （載入順序：排在 index.html 最後）
// ============================================================

const SK68 = {
  REGEN_K: 0.35,     // 藥膳：每回合每人回 (基礎 + 廚藝 × 倍率) × 0.35
  REGEN_TURNS: 3,
  CLEANSE_K: 0.3,    // 甘露齋湯：解除異狀時每人回 (基礎 + 廚藝 × 倍率) × 0.3
  ZEN_TURNS: 3,
  TYPES: { regen: 1, qi: 1, cleanse: 1, zen: 1, cover: 1 },
  run() { return typeof Explore !== 'undefined' ? Explore.run : null; },
  alive(r) { return r && r.hp && typeof HP42 !== 'undefined' ? HP42.alive(r) : (r ? r.party.slice() : []); },
  isDown(r, id) { return !!(r && r.hp && typeof HP42 !== 'undefined' && HP42.down(r, id)); },
  raw(id, s) { const c = G.companions[id]; return Math.round((s.base || 0) + ((c && c.attr && c.attr[s.k]) || 0) * (s.mul || 0)); },
  zenOn(b) { return !!(b && b.zen && b.round <= b.zen.until); },
  coverOn(r, b) {
    const cv = b && b.cover;
    if (!cv) return null;
    if (!r.party.includes(cv.by) || SK68.isDown(r, cv.by)) { b.cover = null; return null; }
    return cv;
  },
};

// ---------- 一、改技能的資料 ----------
(function () {
  if (typeof CHAR_SKILLS === 'undefined') return;
  const find = (id, name) => { const d = CHAR_SKILLS[id]; return d && d.skills ? d.skills.find(x => x && x.name === name) : null; };
  const set = (id, name, patch, drop) => {
    const s = find(id, name); if (!s) return;
    for (const k of drop || []) delete s[k];
    Object.assign(s, patch);
    s.v68 = true;
  };
  // 阿蓮
  set('lian', '藥膳', {
    type: 'regen', base: 20, k: 'cook', mul: 0.5, once: true, cost: 6,
    desc: '燉一鍋藥膳讓大家慢慢喝，之後三回合，每回合全隊回復生命（每場一次）',
  }, ['one', 'all']);
  set('lian', '提神藥湯', {
    type: 'qi', amt: 0.3, once: true, cost: 3,
    desc: '一碗濃濃的提神藥湯分給大家，全隊真氣回復三成（每場一次）',
  }, ['pct', 'pctFix']);
  // 慧明
  set('huiming', '甘露齋湯', {
    type: 'cleanse', base: 20, k: 'cook', mul: 0.5, cost: 5,
    desc: '一缽清湯，喝下去心就定了。解除全隊的中毒、虛弱、封氣和魅惑，每個人再回復一點生命',
  }, ['one', 'all', 'once']);
  set('huiming', '醍醐灌頂', {
    type: 'zen', ward: 0.85, once: true, cost: 6,
    desc: '一掌拍在背心，讓大家心神清明。之後三回合，全隊不會陷入中毒、虛弱、封氣，受到的傷害 -15%（每場一次）',
  }, ['pct', 'pctFix']);
  // 阿牛
  set('aniu', '鐵肩硬扛', {
    type: 'cover', cut: 0.65, ctr: 0.8, cost: 4,
    desc: '敵人蓄力要打單一個人時自動施放：站到大家前面，打向隊友的單體攻擊都由阿牛接下，阿牛受到的傷害 -35%，並反擊',
  }, ['gW', 'gK', 'gC']);
  set('aniu', '過肩摔', {
    type: 'atk', mul: 1.9, duelMul: 1.4, interrupt: 0.5, cost: 6,
    desc: '攻擊 ×1.9；頭目蓄力時抓住牠摔出去，有機會打散蓄的力；比武時再 ×1.4',
  });
  // 柳如煙
  set('ruyan', '驚堂木', {
    type: 'mag', mul: 1.4, weak: 0.65, cost: 5,
    desc: '術法 ×1.4，一拍驚堂木把敵人嚇一跳，敵人下一次出手的力道 -35%',
  }, ['stun', 'bossStun', 'stunText', 'stunFail']);
  // 謝夫
  set('xiefu', '蒸汽過載', {
    type: 'atk', mul: 2.0, pierce: true, vs: { stone: 1.35 }, cost: 6,
    desc: '攻擊 ×2.0，蒸汽從甲殼縫隙灌進去，無視防禦；對石怪與機關再 ×1.35',
  }, ['broken']);
  if (typeof EL56 !== 'undefined' && EL56.SKILL) EL56.SKILL['蒸汽過載'] = 'shui';
  // 冒險隊的「能療傷」：持續回血、解除異狀也算
  if (typeof Delve !== 'undefined' && Delve.isHealer) {
    const ih0 = Delve.isHealer;
    Delve.isHealer = function (id) { return ih0.apply(this, arguments) || (typeof Skills !== 'undefined' && Skills.learned(id).some(s => s.type === 'regen' || s.type === 'cleanse')); };
  }
})();

// ---------- 二、魄練技能：新種類怎麼變強 ----------
if (typeof Soul !== 'undefined' && Soul.scale) {
  const sc0 = Soul.scale;
  Soul.scale = function (s, L) {
    const o = sc0.apply(this, arguments), f = L - 1;
    if (!s || s.kind !== 'active' || !SK68.TYPES[s.type]) return o;
    const k = 1 + (typeof SOUL !== 'undefined' ? SOUL.heal : 0.12) * f;
    if (s.type === 'regen' || s.type === 'cleanse') { o.base = s.base * k; o.mul = s.mul * k; }
    else if (s.type === 'qi') o.amt = Math.min(0.5, (s.amt || 0.3) + 0.04 * f);
    else if (s.type === 'zen') o.ward = Math.max(0.7, (s.ward || 0.85) - 0.03 * f);
    else if (s.type === 'cover') { o.cut = (s.cut || 0.65) * (1 - (typeof SOUL !== 'undefined' ? SOUL.guard : 0.06) * f); o.ctr = (s.ctr || 0.8) + 0.1 * f; }
    return o;
  };
  if (Soul.gainText) {
    const gt0 = Soul.gainText;
    Soul.gainText = function (s, L) {
      const f = L - 1;
      if (s && s.kind === 'active' && SK68.TYPES[s.type]) {
        if (s.type === 'regen' || s.type === 'cleanse') return `回復 +${Math.round((typeof SOUL !== 'undefined' ? SOUL.heal : 0.12) * f * 100)}%`;
        if (s.type === 'qi') return `回氣 +${Math.round(4 * f)}%`;
        if (s.type === 'zen') return `再少受 ${Math.round(3 * f)}% 傷害`;
        if (s.type === 'cover') return `再少受 ${Math.round((typeof SOUL !== 'undefined' ? SOUL.guard : 0.06) * f * 100)}% 傷害、反擊加強`;
      }
      return gt0.apply(this, arguments);
    };
  }
}

// ---------- 三、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;

  // 出手：新種類的技能
  const md0 = Explore.memberDo;
  Explore.memberDo = function (id, plan) {
    const s = plan && plan.kind === 'skill' ? plan.skill : null;
    if (!s || !SK68.TYPES[s.type]) return md0.apply(this, arguments);
    const r = Explore.run, b = r.battle, name = State.name(id);
    const qc = Explore.qiCost ? Explore.qiCost(s) : 0;
    if (qc) { Explore.qiAdd(id, -qc, r); Explore.float(id, '-' + qc, '#80b0ff'); }
    if (s.once) b.used[id + ':' + s.name] = true;
    Explore.cast(id, s, ['party']);
    if (s.type === 'regen') {
      const n = Math.max(1, Math.round(SK68.raw(id, s) * SK68.REGEN_K));
      b.regen = { n, left: SK68.REGEN_TURNS, name: s.name };
      Explore.emit('heal', { id });
      Explore.log(`${name}使出「${s.name}」，之後三回合大家會慢慢回復生命。`, 'good');
    } else if (s.type === 'qi') {
      let tot = 0;
      for (const t of SK68.alive(r)) {
        const q = Explore.qiAdd(t, Math.round(Explore.qiMax(t, r) * (s.amt || 0.3)), r);
        if (q > 0) { tot += q; Explore.float(t, '+' + q, '#80c0ff'); }
      }
      Explore.emit('heal', { id });
      Explore.log(tot > 0 ? `${name}使出「${s.name}」，全隊真氣回復 ${tot}。` : `${name}使出「${s.name}」，可是大家的真氣都是滿的。`, 'good');
    } else if (s.type === 'cleanse') {
      const had = (typeof Brew !== 'undefined' && Brew.hasAny(b, ['poison', 'weak', 'seal'])) || Object.keys(b.charm || {}).length > 0;
      if (typeof Brew !== 'undefined') Brew.cure(b, ['poison', 'weak', 'seal']);
      b.charm = {};
      const n = Math.max(1, Math.round(SK68.raw(id, s) * SK68.CLEANSE_K));
      let healTxt = '';
      if (r.hp && typeof HP42 !== 'undefined') { const got = HP42.healEach(r, n); HP42.floats(got); if (got.some(x => x.n > 0)) healTxt = HP42.healText(got); }
      else { const g = Explore.heal(n * r.party.length); if (g > 0) healTxt = `大家的生命回復 ${g}`; }
      Explore.emit('heal', { id });
      Explore.log(`${name}使出「${s.name}」，${had ? '大家身上的異狀都解除了' : '大家的心定了下來'}${healTxt ? `，${healTxt}` : ''}。`, 'good');
    } else if (s.type === 'zen') {
      b.zen = { until: b.round + SK68.ZEN_TURNS - 1, ward: s.ward || 0.85, name: s.name };
      Explore.emit('buff', { id });
      Explore.log(`${name}使出「${s.name}」，大家心神清明。之後三回合不會陷入異狀，受到的傷害 -${Math.round((1 - b.zen.ward) * 100)}%。`, 'good');
    } else if (s.type === 'cover') {
      b.cover = { by: id, cut: s.cut || 0.65, ctr: s.ctr || 0.8, name: s.name };
      Explore.emit('guard', { id, skill: true });
      Explore.log(`${name}使出「${s.name}」，站到大家前面，接下來打向隊友的攻擊都由${name}接下！`, 'good');
    }
    return { crit: false };
  };

  // 替隊友擋：撐到阿牛自己下一次出手為止
  const ma0 = Explore.memberAct;
  if (ma0) Explore.memberAct = function (id) {
    const b = Explore.run && Explore.run.battle;
    if (b && b.cover && b.cover.by === id) b.cover = null;
    return ma0.apply(this, arguments);
  };
  // 擋的時候：單體攻擊改打阿牛、傷害打折（群體招照常打每個人）
  const covered = (fn) => {
    const r = Explore.run, b = r && r.battle, cv = r && r.hp ? SK68.coverOn(r, b) : null;
    if (!cv || typeof HP42 === 'undefined') return { v: fn(), cv: null };
    const sweeping = () => typeof MSK42 !== 'undefined' && !!MSK42.buf;
    const m0 = Explore.mitigate, p0 = HP42.pick;
    Explore.mitigate = function () { const v = m0.apply(this, arguments); return sweeping() ? v : v * cv.cut; };
    HP42.pick = function () { return sweeping() ? p0.apply(this, arguments) : cv.by; };
    try { return { v: fn(), cv }; } finally { Explore.mitigate = m0; HP42.pick = p0; }
  };
  const eh0 = Explore.enemyHit;
  if (eh0) Explore.enemyHit = function (heavy, mul, i) {
    const r = Explore.run, b = r && r.battle;
    if (!b || (b.sk42 && b.sk42.aoe)) return eh0.apply(this, arguments);
    const args = arguments, self = this;
    const o = covered(() => eh0.apply(self, args));
    if (o.cv && o.v !== false && !i && b.hp > 0 && !r.over && !SK68.isDown(r, o.cv.by)) {
      const cd = Explore.hitEnemy(Explore.atk(o.cv.by) * o.cv.ctr, false, o.cv.by, { counter: true });
      if (cd >= 0) { Explore.floatEnemy(cd + '', '#ffe080'); Explore.log(`${State.name(o.cv.by)}頂住這一下，借力反擊，造成 ${cd} 點傷害！`, 'skill'); }
    }
    return o.v;
  };
  const aa0 = Explore.addAttack;
  if (aa0) Explore.addAttack = function () { const args = arguments, self = this; return covered(() => aa0.apply(self, args)).v; };

  // 定心：受到的傷害打折
  const mi0 = Explore.mitigate;
  if (mi0) Explore.mitigate = function (dmg, b) {
    const v = mi0.apply(this, arguments);
    return SK68.zenOn(b) ? v * b.zen.ward : v;
  };
  // 定心：不會陷入異狀
  if (typeof Brew !== 'undefined' && Brew.inflict) {
    const in0 = Brew.inflict;
    Brew.inflict = function (src, elite, r, b) { if (SK68.zenOn(b)) return; return in0.apply(this, arguments); };
  }

  // 藥膳：每回合結束時回血
  const re0 = Explore.roundEnd;
  Explore.roundEnd = function () {
    const r = Explore.run, b = r && r.battle;
    if (b && !r.over && b.regen && b.regen.left > 0 && b.hp > 0) {
      b.regen.left--;
      const nm = b.regen.name;
      if (r.hp && typeof HP42 !== 'undefined') {
        const got = HP42.healEach(r, b.regen.n);
        HP42.floats(got);
        if (got.some(x => x.n > 0)) Explore.log(`「${nm}」的藥力慢慢發散，${HP42.healText(got)}。`, 'good');
      } else {
        const g = Explore.heal(b.regen.n * r.party.length);
        if (g > 0) Explore.log(`「${nm}」的藥力慢慢發散，大家的生命回復 ${g}。`, 'good');
      }
      if (b.regen.left <= 0) b.regen = null;
    }
    return re0.apply(this, arguments);
  };

  // 戰鬥畫面：還在作用的效果
  const ph0 = Explore.partyHTML;
  if (ph0) Explore.partyHTML = function (r) {
    const h = ph0.apply(this, arguments), b = r && r.battle;
    if (!b || r.over) return h;
    const parts = [];
    if (b.regen && b.regen.left > 0) parts.push(`${b.regen.name}（剩 ${b.regen.left} 回合）`);
    if (SK68.zenOn(b)) parts.push(`${b.zen.name}（剩 ${b.zen.until - b.round + 1} 回合）`);
    const cv = r.hp ? SK68.coverOn(r, b) : null;
    if (cv) parts.push(`${State.name(cv.by)}擋在前面`);
    return parts.length ? h + `<div class="ex-st ex-st68">${parts.join('・')}</div>` : h;
  };
})();

// ---------- 四、自動戰鬥：什麼時候用新種類的技能 ----------
if (typeof autoPlan === 'function') {
  const ap0 = autoPlan;
  const thOf = (b) => {
    const T = typeof TACTICS !== 'undefined' && TACTICS[G.tactic] ? TACTICS[G.tactic] : { heal: 0 };
    return Math.max(0.15, Math.min(0.85, (G.healAt || 0.5) + (T.heal || 0))) + (b.charging ? 0.15 : 0);
  };
  const lowest = (r) => r.hp && typeof HP42 !== 'undefined' ? HP42.lowest(r) : r.pool / Math.max(1, r.pool0);
  const hard = (b, r) => !!(b.boss || b.elite || r.arena || (Explore.liveAdds && Explore.liveAdds(b).length >= 2));
  const statusFoe = (b) => typeof ENEMY_STATUS !== 'undefined' && [b, ...(b.adds || [])].some(x => x && x.hp > 0 && ENEMY_STATUS[x.id]);
  const needCleanse = (b, r) => {
    if (Object.keys(b.charm || {}).some(t => !SK68.isDown(r, t))) return true;
    if (!b.mst) return false;
    let poison = 0;
    for (const t of SK68.alive(r)) { const m = b.mst[t]; if (!m) continue; if (m.seal > 0 || m.weak > 0) return true; poison += m.poison || 0; }
    return poison >= 2;
  };
  const wantZen = (b, r) => (b.boss || b.elite || r.arena) ? (b.round <= 2 || b.charging) : (statusFoe(b) && b.round <= 3);
  const wantRegen = (b, r) => (hard(b, r) && (lowest(r) < 0.85 || b.charging)) || (Explore.hpLow && Explore.hpLow(r, thOf(b) + 0.1));
  const wantQi = (b, r) => {
    const a = SK68.alive(r); if (!a.length) return false;
    const rt = a.map(t => Explore.qiLeft(t, r) / Math.max(1, Explore.qiMax(t, r)));
    const low = rt.filter(x => x < 0.35).length, avg = rt.reduce((s, x) => s + x, 0) / rt.length;
    return low >= 2 || (hard(b, r) && low >= 1 && avg < 0.5);
  };
  autoPlan = function (id, b, r) {
    const plan = ap0.apply(this, arguments);
    if (!b || !r || r.over || !plan) return plan;
    if (typeof Brew !== 'undefined') { const m = Brew.stOf(b, id); if (m && m.seal > 0) return plan; }   // 封氣：放不出招式
    const qiNow = Explore.qiLeft ? Explore.qiLeft(id, r) : 999;
    const mine = Skills.actives(id).filter(s => SK68.TYPES[s.type] && (!s.once || !b.used[id + ':' + s.name]) && qiNow >= (Explore.qiCost ? Explore.qiCost(s) : 0));
    if (!mine.length) return plan;
    const pick = (t) => mine.find(s => s.type === t);
    const P = plan.kind === 'potion' ? POTIONS[plan.potion] : null;
    // 有技能可用，就不吞解藥、回氣藥
    if (P && P.cure && pick('cleanse')) return { kind: 'skill', skill: pick('cleanse') };
    if (P && P.qi && !P.heal && pick('qi')) return { kind: 'skill', skill: pick('qi') };
    // 救人、補血優先
    const busy = (plan.kind === 'skill' && plan.skill && (plan.skill.type === 'revive' || plan.skill.type === 'heal')) || (P && (P.revive || P.reviveAll || (P.heal && !P.qi)));
    if (busy) return plan;
    // 敵人蓄力要打單一個人：擋到前面
    const cv = pick('cover');
    if (cv && b.charging && b.hp > 0) { const nx = Explore.skillOf ? Explore.skillOf(b) : null; if (!(nx && nx.aoe)) return { kind: 'skill', skill: cv }; }
    if (cv && G.tactic === 'guard' && b.boss && !b.cover) return { kind: 'skill', skill: cv };
    // 蓄力時原本要護體、定身、打斷、削弱的，照舊
    if (b.charging && plan.kind === 'skill' && plan.skill && (plan.skill.type === 'guard' || plan.skill.stun || plan.skill.interrupt || plan.skill.weak)) return plan;
    if (pick('cleanse') && needCleanse(b, r)) return { kind: 'skill', skill: pick('cleanse') };
    if (pick('zen') && !SK68.zenOn(b) && wantZen(b, r)) return { kind: 'skill', skill: pick('zen') };
    if (pick('regen') && !(b.regen && b.regen.left > 0) && wantRegen(b, r)) return { kind: 'skill', skill: pick('regen') };
    if (pick('qi') && wantQi(b, r)) return { kind: 'skill', skill: pick('qi') };
    return plan;
  };
}
