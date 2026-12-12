// ============================================================
//  v71 外出組合：效果的種類變多（2026-12-13，使用者：「外出組合能力稍微調整讓變化更豐富」）
//  ・原本的效果只有普攻、招式、對某類、對頭目、會心、減傷、療傷、經驗、搜刮、趕路十種，
//    而且光是「普攻 +6%」就有五個人。新增七種：
//      regen 每回合回血｜qi 開戰回氣｜first 第一回合搶先｜pot 頭目戰多一次藥
//      rise 戰後倒下的人站起來時生命比較多｜clean 有時解掉隊友的毒和虛弱｜money 銅錢
//  ・每個人一個人帶時的效果重新分配，盡量貼近身分；戰鬥偏弱的夥伴拿比較實用的效果，
//    最強的幾位（劍無歸、瑤光）的戰鬥加成稍微往下
//  ・特別的兩人組合：改了 8 組、新增 13 組，大多給平常很少上場的夥伴
//  ・沒特別寫的兩人組合照舊：兩人的效果加起來再 ×1.2（COMBO_MIX）
//  （載入順序：… → v37team → … → v45love → … → v70skill → v71combo）
// ============================================================

const CMB71 = {
  CAP: { regen: 0.03, qi: 0.15, clean: 0.5, rise: 0.4, pot: 1 },
  // 一個人帶時的效果（名稱不變）
  SOLO: {
    lian:     { heal: 0.08, regen: 0.01 },
    qing:     { atk: 0.04, crit: 0.02 },
    mo:       { exp: 0.05, boss: 0.02 },
    miao:     { loot: 0.04, regen: 0.015 },
    shan:     { move: 0.07, taken: 0.02 },
    jiu:      { vs: { spirit: 0.06 }, move: 0.04 },
    tie:      { vs: { stone: 0.06 } },
    xuan:     { vs: { undead: 0.06 } },
    jinling:  { crit: 0.03, heal: 0.04 },
    shenyan:  { boss: 0.04 },
    ruyan:    { loot: 0.04, money: 0.15 },
    aishan:   { atk: 0.05, move: 0.04 },
    yan:      { skill: 0.03, exp: 0.03 },
    xiefu:    { taken: 0.05 },
    lubu:     { atk: 0.07 },
    yaoguang: { qi: 0.08 },
    baizhi:   { heal: 0.08, clean: 0.25 },   // v71b：療傷 6% → 8%
    moyu:     { vs: { beast: 0.06 }, loot: 0.03 },
    aniu:     { taken: 0.02, pot: 1 },
    sunpo:    { exp: 0.03, regen: 0.015 },
    haire:    { move: 0.05, first: true },
    mohui:    { taken: 0.04 },
    tiangu:   { qi: 0.08, heal: 0.05 },      // v71b：療傷 3% → 5%
    hailao:   { atk: 0.06 },
    zhongwan: { exp: 0.05 },
    guqu:     { skill: 0.05 },
    hongxiao: { crit: 0.03, atk: 0.02 },
    xiaoqi:   { loot: 0.05, first: true },
    qiushui:  { move: 0.07, loot: 0.03 },
    laohuai:  { taken: 0.03, rise: 0.25 },
    huiming:  { vs: { undead: 0.05 }, clean: 0.2 },
    xueshou:  { atk: 0.06 },
    shiguang: { atk: 0.03, regen: 0.01, exp: 0.03 },
  },
  // 改效果的特別組合（名稱不變）
  PAIR_FX: {
    'lian+baizhi':   { heal: 0.15, regen: 0.025 },
    'sunpo+baizhi':  { heal: 0.12, clean: 0.4, regen: 0.015 },
    'miao+baizhi':   { heal: 0.1, regen: 0.02, loot: 0.1 },
    'jiu+sunpo':     { qi: 0.1, exp: 0.1 },
    'shan+aniu':     { taken: 0.08, pot: 1 },
    'hailao+haire':  { move: 0.15, taken: 0.05, first: true },
    'yan+yaoguang':  { skill: 0.1, boss: 0.04 },
    'miao+laohuai':  { loot: 0.12, regen: 0.02, rise: 0.3 },
  },
  // 新的特別組合
  PAIR_NEW: {
    'aniu+tiangu':     ['碼頭糖水', { pot: 1, qi: 0.1, taken: 0.04 }],
    'sunpo+tiangu':    ['灶邊閒話', { regen: 0.025, qi: 0.1 }],
    'baizhi+huiming':  ['懸壺拈花', { heal: 0.12, clean: 0.45, vs: { undead: 0.08 } }],
    'jiu+xiaoqi':      ['狐火飛刀', { crit: 0.05, first: true, loot: 0.1 }],
    'guqu+ruyan':      ['說唱江湖', { skill: 0.08, money: 0.25 }],
    'hongxiao+ruyan':  ['紅袖說書', { crit: 0.06, money: 0.2 }],
    'qiushui+haire':   ['漁火引路', { move: 0.2, first: true, loot: 0.08 }],
    'aniu+laohuai':    ['扎根扛鼎', { taken: 0.1, rise: 0.35 }],
    'xiefu+mohui':     ['機關鏡影', { taken: 0.12, qi: 0.06 }],
    'jinling+tiangu':  ['甜鹹雙絕', { qi: 0.1, heal: 0.12, crit: 0.03 }],
    'lian+tiangu':     ['糖水藥膳', { regen: 0.025, heal: 0.12 }],
    'moyu+jinling':    ['獵戶灶台', { vs: { beast: 0.12 }, crit: 0.04, loot: 0.08 }],
    'xueshou+jinling': ['正邪雙廚', { atk: 0.1, crit: 0.05 }],
  },
  // 帶著某個效果、還站著的組合成員（給「搶先」「扶起」的台詞用）
  who(r, key) {
    const c = r && r.combo; if (!c) return null;
    const ids = c.ids || [];
    const up = (id) => !(typeof HP42 !== 'undefined' && r.hp && HP42.down(r, id));
    const own = ids.find(id => up(id) && COMBO_SOLO[id] && COMBO_SOLO[id][2] && COMBO_SOLO[id][2][key] != null);
    return own || ids.find(up) || null;
  },
};

// ---------- 一、資料 ----------
(function () {
  if (typeof COMBO_SOLO === 'undefined') return;
  for (const id in CMB71.SOLO) if (COMBO_SOLO[id]) COMBO_SOLO[id][2] = CMB71.SOLO[id];
  for (const k in CMB71.PAIR_FX) { const p = COMBO_PAIR[k] || COMBO_PAIR[k.split('+').reverse().join('+')]; if (p) p[1] = CMB71.PAIR_FX[k]; }
  for (const k in CMB71.PAIR_NEW) COMBO_PAIR[k] = CMB71.PAIR_NEW[k];

  // 合併：搶先是有或沒有；藥品最多多一次，不乘 1.2；回血、回氣等有上限
  Combo.merge = function (list, k = 1) {
    const o = {};
    for (const fx of list) for (const x in fx || {}) {
      if (x === 'vs') { o.vs = o.vs || {}; for (const t in fx.vs) o.vs[t] = (o.vs[t] || 0) + fx.vs[t]; }
      else if (x === 'first') { if (fx.first) o.first = true; }
      else if (x === 'pot') o.pot = (o.pot || 0) + fx.pot;
      else o[x] = (o[x] || 0) + fx[x];
    }
    const r = (v) => Math.round(v * k * 1000) / 1000;
    for (const x in o) {
      if (x === 'vs') { for (const t in o.vs) o.vs[t] = r(o.vs[t]); }
      else if (x === 'first') continue;
      else if (x === 'pot') o.pot = Math.min(CMB71.CAP.pot, Math.round(o.pot));
      else o[x] = r(o[x]);
      if (CMB71.CAP[x] != null && x !== 'pot') o[x] = Math.min(CMB71.CAP[x], o[x]);
    }
    return o;
  };

  // 文字：舊的十種照舊，新的接在後面
  const tx0 = Combo.text;
  Combo.text = function (fx) {
    const p = (v) => Math.round(v * 100) + '%', out = [];
    const base = tx0.call(this, fx);
    if (base) out.push(base);
    if (fx.first) out.push('第一回合搶先出手');
    if (fx.regen) out.push(`每回合回血 ${p(fx.regen)}`);
    if (fx.qi) out.push(`開戰回復真氣 ${p(fx.qi)}`);
    if (fx.pot) out.push(`頭目戰藥品 +${fx.pot} 次`);
    if (fx.rise) out.push(`戰後倒下的人回到 ${p(fx.rise)} 生命`);
    if (fx.clean) out.push('有時解掉隊友的毒和虛弱');
    if (fx.money) out.push(`銅錢 +${p(fx.money)}`);
    return out.join('・');
  };
})();

// ---------- 二、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined' || typeof Combo === 'undefined') return;
  const E = Explore;

  // 頭目戰多一次藥、銅錢
  const f0 = E.fx;
  E.fx = function (key, r = E.run) {
    const v = f0.call(this, key, r);
    if (key !== 'potMore' && key !== 'money') return v;
    const fx = Combo.fx(r);
    if (!fx) return v;
    if (key === 'potMore' && fx.pot) return (v || 0) + fx.pot;
    if (key === 'money' && fx.money) return (v || 1) * (1 + fx.money);
    return v;
  };

  // 搶先、扶起：接在 v70 的同一套上（隊上有人的技能已經有，就取比較好的）
  if (typeof SK70 !== 'undefined') {
    const pt0 = SK70.party;
    SK70.party = function (r, key) {
      const v = pt0.apply(this, arguments);
      if (key !== 'first' && key !== 'rise') return v;
      const fx = Combo.fx(r);
      if (!fx || !fx[key]) return v;
      if (key === 'first' && v) return v;
      if (key === 'rise' && v && v.v >= fx.rise) return v;
      const id = CMB71.who(r, key);
      return id ? { id, v: key === 'first' ? true : fx.rise, combo: true } : v;
    };
  }

  // 開戰回復真氣
  const pa0 = E.passiveAuras;
  if (pa0) E.passiveAuras = function (b) {
    const out = pa0.apply(this, arguments);
    try {
      const r = E.run, fx = Combo.fx(r);
      if (fx && fx.qi && E.qiAdd && E.qiMax) {
        const ids = typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party;
        for (const id of ids) { const n = Math.round(E.qiMax(id, r) * fx.qi); if (n > 0) E.qiAdd(id, n, r); }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v71 qi', e); }
    return out;
  };

  // 每回合結束：回血、解毒
  const re0 = E.roundEnd;
  if (re0) E.roundEnd = function () {
    const r = E.run, b = r && r.battle;
    try {
      const fx = Combo.fx(r);
      if (fx && b && !r.over && b.hp > 0 && typeof HP42 !== 'undefined' && r.hp) {
        if (fx.regen) {
          const got = HP42.alive(r).map(t => ({ id: t, n: HP42.healOne(r, t, Math.max(1, Math.round((r.hpMax[t] || 0) * fx.regen))) }));
          HP42.floats(got);
          if (!b.regen71 && got.some(g => g.n > 0)) { b.regen71 = true; E.log(`組合「${r.combo.name}」：大家每回合都回一點生命。`, 'good'); }
        }
        if (fx.clean && b.mst && Math.random() < fx.clean) {
          const t = HP42.alive(r).find(t => b.mst[t] && (b.mst[t].poison > 0 || b.mst[t].weak > 0));
          if (t) { b.mst[t].poison = 0; b.mst[t].weak = 0; E.log(`組合「${r.combo.name}」：${State.name(t)}身上的毒和虛弱退了。`, 'good'); }
        }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v71 round', e); }
    return re0.apply(this, arguments);
  };
})();
