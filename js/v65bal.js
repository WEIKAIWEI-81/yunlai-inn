// ============================================================
//  v65：戰鬥平衡（照 v63 戰鬥平衡報告，使用者 2026-12-12 決定的版本）
//  ・晚加入的夥伴：少掌櫃已經 75 級以上時才加入的人，至少從 75 級開始
//  ・瑤光護體：全隊減傷 15% → 12.5%
//  ・輔助型夥伴的回血：乘 0.4／0.45 → 0.5
//  ・堅守：提早補血 +10% → +20%
//  ・甘霖散：全隊各補 25 → 40
//  ・殭屍王生命 -8%（v71 再把生命、攻擊各 -3%）；冥河擺渡人生命、攻擊 +15%；終章五位頭目生命、攻擊 +20%
//  ・最挑隊伍的六隻頭目各多一個小弱點（120%）
//  ・敵人的抗定、抗毒（Res65）；抗定在 explore.js 的定身判斷裡用
//    （v84：抗性說法統一成三級「不會被定住／很難定住／有點難定住」，中毒、弱化同樣三級；圖鑑和戰鬥都只寫說法，不寫百分比）
//  ・悟道丹：不再直接升一級，改成固定經驗 +50；魄商店不限次數
// ============================================================
const BAL65 = {
  joinLv: 75,                       // 晚加入的夥伴至少幾級
  yaoWard: 0.875,                   // 瑤光護體：受到的傷害 ×0.875
  supportHeal: 0.5,                 // 輔助型夥伴的回血倍率
  supportHealers: { lian: '藥膳', baizhi: '銀針回春', sunpo: '薑母茶', haire: '潮聲', tiangu: '桂花糖水', huiming: '甘露齋湯' },
  guardHeal: 0.2,                   // 堅守提早補血
  ganlin: 40,                       // 甘霖散每人補多少
  wudaoExp: 50,                     // 悟道丹：固定給多少經驗
  boss: {                           // 頭目的生命、攻擊倍率（乘在原本的數字上）
    lavagolem: { hp: 1.05, atk: 1.05 },     // v71b：熔岩石魔生命、攻擊 +5%（加第四招後太早被打倒；+3% 不夠）
    zombieking: { hp: 0.892, atk: 0.97 },   // v71：再削弱 3%（生命 0.92 → 0.892，攻擊 ×0.97）
    ferrylord: { hp: 1.15, atk: 1.15 },
    shazuo: { hp: 1.2, atk: 1.2 }, shaci: { hp: 1.2, atk: 1.2 }, shalai: { hp: 1.2, atk: 1.2 },
    sisui: { hp: 1.2, atk: 1.2 }, shisuilong: { hp: 1.2, atk: 1.2 },
  },
  // 第二次微調：照「最早穩贏」那一組在 v65 的勝率（30 場）
  // 八成以上的王：攻擊 +5%、生命 +3%；四成以下的王：攻擊 -5%、生命 -3%；中間的不動（燼心地龍 77%、無相鏡主 60%）
  boss2up: ['lavagolem', 'zombieking', 'blackfox', 'colossus', 'swordsoul', 'skywolf', 'halberdsoul', 'xiadragon', 'yandemon', 'guiao', 'qianhui',
    'ferrylord', 'frostfox', 'tianshu', 'skyblade', 'meteorhound', 'wargeneral', 'luanbird', 'deepwhale', 'bellsoul', 'shaci', 'shalai'],
  boss2down: ['shazuo', 'sisui', 'shisuilong'],
  boss2: { up: { hp: 1.03, atk: 1.05 }, down: { hp: 0.97, atk: 0.95 } },
  weak: {                           // 多一個小弱點（%）
    frostfox: { tu: 120 },          // 霜尾狐后：土
    luanbird: { mo: 120 },          // 九霄鸞鳥：魔
    shisuilong: { huo: 120 },       // 蝕歲龍：火
    skyblade: { shui: 120 },        // 天劍遺鋒：水
    ferrylord: { huo: 120 },        // 冥河擺渡人：火
    halberdsoul: { mu: 120 },       // 畫戟戰魂：木
  },
};

// ---------- 敵人的三種異常：定身、中毒、弱化 ----------
// 抗性是「這一下沒中」的機率（0～1）
// ・定身：頭目原本的定身機率再乘上 (1 - 抗定)；一般妖物、小兵原本一定定得住，現在照抗定擲一次
// ・中毒：之後三回合，每回合結束時扣一次血（看出招的人的力道），不看防禦
// ・弱化：到敵人下一次出手為止，攻擊 ×0.8、防禦 ×0.6
// ・比武（踢館）不用這三種抗性，也不會中毒、弱化
const Res65 = {
  STUN: {
    lavagolem: 0.3, zombieking: 0, blackfox: 0.2, swordsoul: 0.2, skywolf: 0.15, xiadragon: 0.25,
    colossus: 0.4, halberdsoul: 0.3, yandemon: 0.3, guiao: 0.4, qianhui: 0.25,
    emberwyrm: 0.4, ferrylord: 0.2, frostfox: 0.35, tianshu: 0.5, skyblade: 0.35, meteorhound: 0.35,
    wargeneral: 0.3, luanbird: 0.35, deepwhale: 0.45, wuxiang: 0.4, bellsoul: 0.4,
    shazuo: 0.5, shaci: 0.5, shalai: 0.5, sisui: 0.6, shisuilong: 0.55,
  },
  STUN_TAG: { stone: 0.3 },               // 一般妖物：岩石類比較定不住
  STUN_BOSS: 0.3,                         // 表上沒有的頭目
  POISON_TAG: { undead: 1, stone: 1, spirit: 1, fire: 0.5 },
  POISON_BOSS: 1, POISON_BOSS_BEAST: 0.5, // 頭目大多不會中毒，野獸類的頭目一半（身上是石頭、屍身的照樣不會中毒）
  POISON: { shisuilong: 1 },              // 個別頭目的抗毒
  WEAK: {},                               // 個別頭目的抗弱（沒寫的照抗定 ×0.8）
  WEAK_K: 0.8,
  WEAK_ATK: 0.8, WEAK_DEF: 0.6,           // 弱化時的攻擊、防禦
  PSN_N: 3,                               // 中毒幾回合
  PSN_BOSS_CAP: 0.02,                     // 頭目每回合最多扣生命上限的 2%
  idOf(b) { return b && (b.id || (b.d && b.d.id)); },
  def(b) { const id = Res65.idOf(b); return (typeof ENEMIES !== 'undefined' && id && ENEMIES[id]) || (b && b.d) || (typeof FINAL_ENEMIES !== 'undefined' && id && FINAL_ENEMIES[id]) || null; },
  tags(b) { const d = Res65.def(b); return (b && b.tags) || (d && d.tags) || []; },
  isBoss(b) { const d = Res65.def(b); return !!((b && b.boss) || (d && d.boss)); },
  arena() { return typeof Explore !== 'undefined' && Explore.run && Explore.run.arena; },
  key(b) { const d = Res65.def(b); return (d && d.echo) || Res65.idOf(b); },
  stun(b) {
    const d = Res65.def(b);
    if (d && d.res65 && d.res65.stun != null) return d.res65.stun;
    if (Res65.isBoss(b)) { const k = Res65.key(b); return Res65.STUN[k] != null ? Res65.STUN[k] : Res65.STUN_BOSS; }
    let r = 0; for (const t of Res65.tags(b)) r = Math.max(r, Res65.STUN_TAG[t] || 0);
    return r;
  },
  poison(b) {
    const d = Res65.def(b);
    if (d && d.res65 && d.res65.poison != null) return d.res65.poison;
    const T = Res65.tags(b);
    if (Res65.isBoss(b)) {
      const k = Res65.key(b); if (Res65.POISON[k] != null) return Res65.POISON[k];
      return T.includes('beast') && !T.includes('stone') && !T.includes('undead') ? Res65.POISON_BOSS_BEAST : Res65.POISON_BOSS;
    }
    let r = 0; for (const t of T) r = Math.max(r, Res65.POISON_TAG[t] || 0);
    return r;
  },
  weak(b) {
    const d = Res65.def(b);
    if (d && d.res65 && d.res65.weak != null) return d.res65.weak;
    if (!Res65.isBoss(b)) return 0;
    const k = Res65.key(b);
    return Res65.WEAK[k] != null ? Res65.WEAK[k] : Math.round(Res65.stun(b) * Res65.WEAK_K * 100) / 100;
  },
  roll(r) { return r <= 0 || (r < 1 && Math.random() >= r); },
  // 頭目：原本的定身機率要乘的倍率
  stunK(b) { return Res65.arena() ? 1 : Math.max(0, 1 - Res65.stun(b)); },
  // 一般妖物、小兵：這一下定不定得住
  stunOk(b) { return Res65.arena() || Res65.roll(Res65.stun(b)); },
  // 弱化中的攻擊、防禦倍率；小兵出手時順便把弱化用掉
  atkK(x, use) { const w = x && x.wk65; if (w && use) x.wk65 = null; return w ? Res65.WEAK_ATK : 1; },
  defK(x) { return x && x.wk65 ? Res65.WEAK_DEF : 1; },
  spent(b) { if (b) b.wk65 = null; },
  // 招式打中後：中毒、弱化
  afterSkill(s, list, id) {
    if (!s || !(s.psn65 || s.wk65) || Res65.arena() || typeof Explore === 'undefined') return;
    const r = Explore.run; if (!r || !r.battle) return;
    const got = { psn: [], wk: [], psnNo: [], wkNo: [] };
    for (const x of list) {
      if (!x || !(x.hp > 0)) continue;
      if (s.psn65) {
        if (Res65.roll(Res65.poison(x))) {
          const base = id && G.companions[id] ? (s.type === 'mag' ? Explore.mag(id) : Explore.atk(id)) : 0;
          let n = Math.max(1, Math.round(base * (s.psn65.k || 0.25)));
          if (Res65.isBoss(x) && x.hpMax) n = Math.min(n, Math.max(1, Math.round(x.hpMax * Res65.PSN_BOSS_CAP)));
          x.psn65 = { n: Math.max(n, (x.psn65 && x.psn65.left > 0 ? x.psn65.n : 0)), left: s.psn65.rounds || Res65.PSN_N };
          got.psn.push(x.name); Res65.float(x, '中毒', '#80e060');
        } else got.psnNo.push(x.name);
      }
      if (s.wk65) {
        if (Res65.roll(Res65.weak(x))) { x.wk65 = true; got.wk.push(x.name); Res65.float(x, '弱化', '#c090ff'); }
        else got.wkNo.push(x.name);
      }
    }
    const j = (a) => a.join('、');
    if (got.psn.length) Explore.log(`${j(got.psn)}中毒了。`, 'good');
    if (got.psnNo.length && !got.psn.length) Explore.log(`${j(got.psnNo)}沒有中毒。`, 'dim');
    if (got.wk.length) Explore.log(`${j(got.wk)}被弱化了，下一次出手和防備都會變弱。`, 'good');
    if (got.wkNo.length && !got.wk.length) Explore.log(`${j(got.wkNo)}沒有被弱化。`, 'dim');
  },
  float(x, text, color) {
    if (typeof Explore === 'undefined' || Explore.headless) return;
    const b = Explore.run && Explore.run.battle;
    try {
      if (x === b) Explore.floatEnemy(text, color);
      else if (Explore.addX) Explore.floaters.push({ x: Explore.addX(x), y: 100, text, color, t: 0 });
    } catch (e) { }
  },
  // 回合結束：毒發。主將被毒倒了回傳 true
  tick(b, r) {
    if (!b) return false;
    for (const x of [b, ...(b.adds || [])]) {
      const p = x.psn65;
      if (!p || !(x.hp > 0) || x.fled) { if (p && !(x.hp > 0)) x.psn65 = null; continue; }
      const n = Math.min(x.hp, p.n);
      x.hp -= n; p.left--;
      if (x === b) Explore.floatEnemy('-' + n, '#80e060');
      else Res65.float(x, '-' + n, '#80e060');
      Explore.log(`${x.name}毒性發作，失去 ${n} 點生命${p.left > 0 ? '' : '，毒退了'}。`, 'good');
      if (p.left <= 0) x.psn65 = null;
      if (x !== b && x.hp <= 0) Explore.addDown(x);
    }
    return b.hp <= 0;
  },
  // 血條旁的小標記：綠色毒滴＝中毒，紫色箭頭＝弱化
  draw(g, x, px, py) {
    if (!x || !(x.hp > 0)) return;
    let ox = px;
    if (x.psn65) {
      g.fillStyle = '#1a1010'; g.fillRect(ox + 1, py - 1, 3, 1); g.fillRect(ox, py, 5, 5);
      g.fillStyle = '#58c040'; g.fillRect(ox + 2, py - 1, 1, 1); g.fillRect(ox + 1, py, 3, 4);
      g.fillStyle = '#b8f090'; g.fillRect(ox + 1, py + 1, 1, 1);
      ox += 7;
    }
    if (x.wk65) {
      g.fillStyle = '#1a1010'; g.fillRect(ox, py - 1, 5, 6);
      g.fillStyle = '#b080f0'; g.fillRect(ox + 2, py, 1, 3); g.fillRect(ox + 1, py + 2, 3, 1); g.fillRect(ox + 2, py + 3, 1, 1);
    }
  },
  // v84：抗性分三級（作者 2026-12-13）。圖鑑和戰鬥都只寫說法，不寫百分比
  //   2 完全不受影響（方塊打叉）｜1 很難（塗滿）｜0 有點難（框線）｜-1 沒有抗性
  TXT: { stun: ['有點難定住', '很難定住', '不會被定住'], poison: ['有點難中毒', '很難中毒', '不會中毒'], weak: ['有點難弱化', '很難弱化', '不會被弱化'] },
  tier(r) { return r >= 1 ? 2 : r >= 0.4 ? 1 : r > 0 ? 0 : -1; },
  // [種類, 方塊的字, 說法, 級別, 抗性]，照定身、中毒、弱化排
  partsOf(st, ps, wk) {
    const out = [];
    for (const [k, cls, ch, r] of [['stun', 'stun', '定', st], ['poison', 'psn', '毒', ps], ['weak', 'wk', '弱', wk]]) {
      const t = Res65.tier(r);
      if (t >= 0) out.push([cls, ch, Res65.TXT[k][t], t, r]);
    }
    return out;
  },
  of(id) {
    const d = Res65.def({ id }); if (!d) return null;
    const x = { id, boss: !!d.boss, d, tags: d.tags || [] };
    return [Res65.stun(x), Res65.poison(x), Res65.weak(x)];
  },
  // 圖鑑上的描述（純文字）
  resText(id) { const v = Res65.of(id); return v ? Res65.partsOf(...v).map(p => p[2]).join('，') : ''; },
  // 圖鑑：方塊和說法（不寫百分比，百分比只寫在屬性那一列）
  resHTML(id) {
    const v = Res65.of(id); if (!v) return '';
    const LV = ['part', '', 'x65'];
    return Res65.partsOf(...v).map(([k, ch, t, lv]) => `<span class="res84"><i class="el56 st65c st65-${k} ${LV[lv]}">${ch}</i>${t}</span>`).join('');
  },
};
// 舊名稱
Res65.stunText = Res65.resText;

// ---------- 會讓敵人中毒、弱化的招式 ----------
const SKILL65 = {
  moyu: {
    '穿雲箭': { rename: '毒萃箭', psn65: { k: 0.4 }, desc: '攻擊 ×2.4，對野獸再 ×1.4；箭頭淬了毒，中箭的敵人會中毒' },
    '連珠箭雨': { mul: 1.3, psn65: { k: 0.25 }, desc: '攻擊 ×1.3，毒箭落向所有敵人，必定命中，中箭的會中毒' },
  },
  hailao: {
    '翻江倒海': { mul: 1.5, wk65: true, desc: '一拳掀起浪頭掃過全場：攻擊 ×1.5，敵人被浪打得站不穩（弱化）；對野獸再 ×1.25、對精靈水妖再 ×1.2' },
  },
  xueshou: {
    '血手印': { psn65: { k: 0.4 }, desc: '一掌按下去，五指印是紅的：攻擊 ×2.3，必定命中；掌上帶毒，被打中的敵人會中毒' },
    '紅麴潑墨': { mul: 1.4, wk65: true, desc: '掌風潑出一片紅霧：攻擊 ×1.4，打中所有敵人，敵人看不清楚（弱化）' },
  },
  yaoguang: {
    '星河倒懸': { wk65: true },   // 2026-12-13 使用者調整：倍率不變（×1.5），打中的敵人弱化一回合
  },
  shenyan: {
    '鐵尺鎖拿': { wk65: true, desc: '攻擊 ×2.2，對野獸殭屍再 ×1.3；鐵尺鎖住敵人手腕（弱化）；比武時鎖住對手手腕，下一招力道 -35%' },
  },
};
// 改名的招式：舊名 → 新名（舊存檔裡練過的等級、看過的招式跟著搬過去）
const RENAME65 = { moyu: { '穿雲箭': '毒萃箭' }, yaoguang: { '七星劍陣': '北斗落星' } };   // 瑤光的七星劍陣改成北斗落星，legends.js 直接用新名字

(function () {
  // —— 晚加入的夥伴 ——
  if (typeof State !== 'undefined' && State.addCompanion) {
    const add0 = State.addCompanion;
    State.addCompanion = function (g, id) {
      const had = !!(g && g.companions && g.companions[id]);
      const out = add0.apply(this, arguments);
      try {
        const c = g && g.companions && g.companions[id], p = g && g.companions && g.companions.player;
        if (!had && c && id !== 'player' && p && (p.lv || 1) >= BAL65.joinLv && (c.lv || 1) < BAL65.joinLv) {
          const G0 = G;
          if (G0 !== g) G = g;   // 新一輪開始時，存檔可能還沒換成 G
          try {
            let guard = 0;
            while ((c.lv || 1) < BAL65.joinLv && guard++ < 200) {
              const need = State.lvNeed(c.lv || 1) - (c.exp || 0);
              if (!State.gainExp(id, Math.max(1, need)).length && (c.lv || 1) < BAL65.joinLv) break;
            }
            c.exp = 0;
            c.stamina = State.maxSta ? State.maxSta(id) : c.stamina;
          } finally { if (G0 !== g) G = G0; }
        }
      } catch (e) { }
      return out;
    };
  }

  // —— 夥伴技能 ——
  const eachSkill = (id, fn) => {
    if (typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id]) for (const s of CHAR_SKILLS[id].skills || []) fn(s);
    if (typeof EX_ROLES !== 'undefined' && EX_ROLES[id] && EX_ROLES[id].skill) fn(EX_ROLES[id].skill);
  };
  eachSkill('yaoguang', (s) => {
    if (s.name !== '瑤光護體' || s.bal65) return;
    s.bal65 = true;
    if (s.fx && s.fx.ward) s.fx.ward.all = BAL65.yaoWard;
    if (typeof s.desc === 'string') s.desc = s.desc.replace(/-15%/, `-${Math.round((1 - BAL65.yaoWard) * 1000) / 10}%`);
  });
  for (const id in BAL65.supportHealers) eachSkill(id, (s) => {
    if (s.name !== BAL65.supportHealers[id] || s.type !== 'heal' || s.bal65) return;
    s.bal65 = s.mul; s.mul = Math.max(s.mul || 0, BAL65.supportHeal);
  });

  for (const id in SKILL65) for (const nm in SKILL65[id]) eachSkill(id, (s) => {
    if (s.name !== nm || s.sk65) return;
    const o = SKILL65[id][nm]; s.sk65 = true;
    if (o.mul != null && s.mul != null) s.mul = o.mul;
    if (o.psn65) s.psn65 = o.psn65;
    if (o.wk65) s.wk65 = o.wk65;
    if (o.desc && s.kind) s.desc = o.desc;
    if (o.rename) s.name = o.rename;   // 特效在 v38fx 載入時已經掛在招式上，改名不影響
  });
  // 改名後，用名字查的表也接上新名字
  for (const id in RENAME65) for (const a in RENAME65[id]) {
    const b = RENAME65[id][a];
    if (typeof EL56 !== 'undefined' && EL56.SKILL && EL56.SKILL[a] && !EL56.SKILL[b]) EL56.SKILL[b] = EL56.SKILL[a];
    if (typeof SKI47 !== 'undefined' && SKI47.GLYPH && SKI47.GLYPH[a] && !SKI47.GLYPH[b]) SKI47.GLYPH[b] = SKI47.GLYPH[a];
  }
  // 舊存檔：練過的等級、看過的招式改成新名字
  const migrate = (g) => {
    if (!g) return;
    for (const id in RENAME65) for (const a in RENAME65[id]) {
      const b = RENAME65[id][a];
      const L = g.skLv && g.skLv[id];
      if (L && L[a] != null) { L[b] = Math.max(L[b] || 0, L[a]); delete L[a]; }
      const S = g.skSeen && g.skSeen[id];
      if (Array.isArray(S) && S.includes(a)) { g.skSeen[id] = [...new Set(S.map(n => n === a ? b : n))]; }
    }
  };
  if (typeof State !== 'undefined' && State.load) {
    const ld0 = State.load;
    State.load = function () { const g = ld0.apply(this, arguments); try { migrate(g); } catch (e) { } return g; };
  }
  if (typeof Cycle !== 'undefined' && Cycle.carry) {
    const cr0 = Cycle.carry;
    Cycle.carry = function () {
      const C = cr0.apply(this, arguments);
      try {
        if (C && C.comps) for (const id in RENAME65) if (C.comps[id] && Array.isArray(C.comps[id].sk)) C.comps[id].sk = C.comps[id].sk.map(n => RENAME65[id][n] || n);
        if (C && C.skLv) migrate({ skLv: C.skLv });
      } catch (e) { }
      return C;
    };
  }
  try { if (typeof G !== 'undefined' && G) migrate(G); } catch (e) { }

  // —— 戰法、藥 ——
  if (typeof TACTICS !== 'undefined' && TACTICS.guard) TACTICS.guard.heal = BAL65.guardHeal;
  if (typeof POTIONS !== 'undefined' && POTIONS.ganlin) { POTIONS.ganlin.heal = BAL65.ganlin; POTIONS.ganlin.desc = `全隊每人生命 +${BAL65.ganlin}`; }

  // —— 悟道丹：固定經驗 ——
  if (typeof Exp56 !== 'undefined' && typeof EXP56 !== 'undefined') {
    const E = BAL65.wudaoExp;
    Exp56.use = function (id) {
      const c = G.companions[id];
      if (!c || Exp56.have() < 1 || Exp56.full(id)) return null;
      const lv0 = State.lv(id);
      G.potions[EXP56.id] -= 1;
      State.gainExp(id, E);
      const lv = State.lv(id);
      const sk = typeof Skills !== 'undefined' && Skills.newAt ? Skills.newAt(id, lv0, lv) : [];
      return { n: E, lv0, lv, sk };
    };
    const sec0 = Exp56.section;
    Exp56.section = function () { const h = sec0.apply(this, arguments); return typeof h === 'string' ? h.replace('等級 +1・持有', `經驗 +${E}・持有`) : h; };
    if (typeof POTIONS !== 'undefined' && POTIONS[EXP56.id]) POTIONS[EXP56.id].desc = `一位夥伴的經驗 +${E}`;
    // 魄商店：不限次數
    if (EXP56.shop) EXP56.shop.per = 0;
    if (typeof PO_SHOP !== 'undefined') for (const g of PO_SHOP.goods) if (g.id === EXP56.id) g.per = 0;
  }

  // —— 頭目 ——
  const tune = (e, m) => {
    if (!e || e._bal65) return; e._bal65 = true;
    if (m.hp) e.hp = Math.round((e.hp || 1) * m.hp * 1000) / 1000;
    if (m.atk) e.atk = Math.round((e.atk || 1) * m.atk * 1000) / 1000;
  };
  // 兩張表的倍率相乘，每隻王只乘一次
  const mul = {};
  for (const id in BAL65.boss) mul[id] = Object.assign({ hp: 1, atk: 1 }, BAL65.boss[id]);
  for (const [L, k] of [[BAL65.boss2up, 'up'], [BAL65.boss2down, 'down']]) for (const id of L) {
    const m = mul[id] || (mul[id] = { hp: 1, atk: 1 }), d = BAL65.boss2[k];
    m.hp *= d.hp; m.atk *= d.atk;
  }
  for (const id in mul) {
    const m = mul[id];
    if (typeof FINAL_ENEMIES !== 'undefined' && FINAL_ENEMIES[id]) tune(FINAL_ENEMIES[id], m);
    if (typeof ENEMIES !== 'undefined' && ENEMIES[id]) tune(ENEMIES[id], m);
  }
  if (typeof EL56 !== 'undefined' && EL56.RES) for (const id in BAL65.weak) EL56.RES[id] = Object.assign(EL56.RES[id] || {}, BAL65.weak[id]);

  // —— 圖鑑：定身、中毒、弱化的難易 ——
  if (typeof Bestiary !== 'undefined' && Bestiary.detail) {
    const bd0 = Bestiary.detail;
    Bestiary.detail = function (id) {
      const h = bd0.apply(this, arguments);
      try {
        const t = Res65.resHTML(id);
        if (!t || typeof h !== 'string' || !Bestiary.get(id)) return h;
        const at = '<div class="bx-row"><b>出沒</b>';
        return h.includes(at) ? h.replace(at, `<div class="bx-row res65"><b>抗性</b><span class="res84s">${t}</span></div>` + at) : h;
      } catch (e) { return h; }
    };
  }
})();

// ---------- 戰鬥中的敵人卡：中毒、定身、弱化的抗性，放在「抗」屬性那一組的後面 ----------
// 一個字的小方塊：完全不受影響的打叉，抗得多的塗滿顏色，只抗一部分的只有框線；滑鼠停上去有圖鑑那樣的說明
// 屬性「無效」的也併進「抗」那一組，方塊上打叉
Res65.parts = function (id) { const v = Res65.of(id); return v ? Res65.partsOf(...v) : []; };
(function () {
  if (typeof Explore === 'undefined' || typeof document === 'undefined' || !Explore.render) return;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const LV = ['part', '', 'x65'];
  const rn0 = Explore.render;
  Explore.render = function () {
    const out = rn0.apply(this, arguments);
    try {
      const r = Explore.run; if (!r || r.arena) return out;
      const b = r.battle, en = !b && r.encounter ? r.encounter : null;
      const id = b ? b.id : en && en.spec ? en.spec.id : null;
      if (!id) return out;
      const P = Res65.parts(id);
      const chips = P.map(([k, ch, tip, lv]) => `<i class="el56 st65c st65-${k} ${LV[lv]}" data-tip="${esc(tip)}">${ch}</i>`).join('');
      document.querySelectorAll('.ex-enemy').forEach((box) => {
        let row = box.querySelector('.rs56-row');
        if (row && row.classList.contains('r65')) return;
        if (!row) {
          if (!P.length) return;
          const hp = box.querySelector(':scope > .ex-hp'); if (!hp) return;
          hp.insertAdjacentHTML('beforebegin', '<div class="rs56-row"></div>');
          row = box.querySelector('.rs56-row');
        }
        row.classList.add('r65');
        // 屬性「無效」：方塊打叉，搬進「抗」那一組
        let dn = row.querySelector('.rs56-g.dn');
        const zero = row.querySelector('.rs56-g.zero');
        if (zero) {
          const zs = [...zero.querySelectorAll('.el56')];
          zs.forEach((c) => { c.classList.add('x65'); c.setAttribute('data-tip', `${c.textContent}屬性的攻擊對它無效`); });
          if (dn) { zs.forEach((c) => dn.appendChild(c)); zero.remove(); }
          else { zero.classList.remove('zero'); zero.classList.add('dn'); const em = zero.querySelector('em'); if (em) em.textContent = '抗'; dn = zero; }
        }
        if (!chips) return;
        if (dn) dn.insertAdjacentHTML('beforeend', chips);
        else row.insertAdjacentHTML('beforeend', `<span class="rs56-g dn"><em>抗</em>${chips}</span>`);
      });
    } catch (e) { }
    return out;
  };
})();
