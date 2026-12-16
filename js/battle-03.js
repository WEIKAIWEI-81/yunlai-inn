// 戰鬥第 3 包：原本的 4 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v30fix、v31levels、v31armor、v31castb

;
// ===== [v30fix.js] v30m 完整測試後的錯誤修正 =====
// ============================================================
//  v30m 修正（完整測試後的錯誤修正）
//  ・魄升級：純旗標的被動（辨藥、草木知音等）升級沒有效果 → 不再給升級按鈕
//  ・經營被動的說明：畫面上的能力是 ×10 顯示（例如口才 800），技能說明卻寫內部數字（+6）→ 說明改成 ×10（+60）
//  ・古玩童「隨身飾品 ×1」：不再抽到比武限定的飾品；一周目只到珍品、二周目到稀世
//  ・菜譜來源：雲霧八珍改成「十二月踢館贏過季冬（天下名樓時是御膳房）」
// ============================================================

// ---------- 魄升級：只有數值型的技能才升得了 ----------
if (typeof Soul !== 'undefined') {
  Soul.scalable = function (s) {
    if (!s) return false;
    if (s.kind === 'active') return true;
    if (s.duelCook || s.bizExp) return true;
    const num = (o) => o && Object.keys(o).some(k => typeof o[k] === 'number' || (o[k] && typeof o[k] === 'object'));
    return num(s.biz) || num(s.fx) || num(s.show);
  };
  const cu0 = Layers.below('Soul.canUp', 'v30fix', Soul);
  Layers.add('Soul.canUp', 'v30fix', function (id, s) {
    if (!Soul.scalable(s)) return { ok: false, why: '固定效果，不能升級' };
    return cu0.apply(this, arguments);
  }, Soul);
  const bt0 = Layers.below('Soul.btn', 'v30fix', Soul);
  Layers.add('Soul.btn', 'v30fix', function (id, s) {
    if (s && !Soul.scalable(s) && typeof G !== 'undefined' && G && Skills.ok(id, s)) return '<small class="sk-max">固定效果</small>';
    return bt0.apply(this, arguments);
  }, Soul);
}

// ---------- 經營被動的說明：能力數字照畫面 ×10 ----------
(function () {
  // 只改說明裡第一段（「；」之前，講能力的那段）的「+數字」，百分比不動
  const fix = (s) => {
    if (!s || !s.biz || !s.biz.attr || !s.desc || s._desc10) return;
    const i = s.desc.indexOf('；'), head = i < 0 ? s.desc : s.desc.slice(0, i), tail = i < 0 ? '' : s.desc.slice(i);
    const h2 = head.replace(/\+(\d+)(?![\d%])/g, (m, n) => '+' + (Number(n) * 10));
    if (h2 !== head) { s.desc = h2 + tail; s._desc10 = true; }
  };
  if (typeof CHAR_SKILLS !== 'undefined') for (const id in CHAR_SKILLS) for (const s of (CHAR_SKILLS[id].skills || [])) fix(s);
  if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) fix(PLAYER_SKILLS[k]);
})();

// ---------- 古玩童的隨身飾品：排除比武限定，階級看周目 ----------
if (typeof Kid !== 'undefined' && typeof TRINKETS !== 'undefined') {
  const kt0 = Layers.below('Kid.trinkets', 'v30fix', Kid);
  Layers.add('Kid.trinkets', 'v30fix', function (only) {
    const L = kt0.apply(this, arguments);
    if (only) return L;
    const c = (typeof G !== 'undefined' && G && G.cycle) || 1;
    const cap = c >= 3 ? 9 : c === 2 ? 4 : 3;
    return L.filter(k => !TRINKETS[k].arenaOnly && (TRINKETS[k].tier || 1) <= cap);
  }, Kid);
}

// ---------- 菜譜來源：十二月的對手已換人 ----------
if (typeof Cookbook !== 'undefined') {
  Cookbook.build();
  const st0 = Layers.below('Cookbook.text', 'v30fix', Cookbook);
  Layers.add('Cookbook.text', 'v30fix', function (rid) {
    const s = Cookbook.src(rid);
    if (s && s.k === 'duel' && s.m === 12) return '12 月踢館贏過季冬（客棧是「天下名樓」時是御膳房）';
    return st0.apply(this, arguments);
  }, Cookbook);
}

;
// ===== [v31levels.js] 各周目等級上限、內容等級上調、建議等級 =====
// ============================================================
//  v31：等級上限 一周目 99／二周目 110／三周目起 120
//  ・二周目的祕境（歸墟海眼、鏡淵）與兩隻頭目（玄溟巨鰲、千悔魘）往上挪 8 級
//  ・三周目的深層、雲海天闕、三周目頭目、碎裂迴廊與四隻終局頭目往上挪 10 級
//  ・越級懲罰：等級高過上限的妖物（深層、天闕、迴廊……）改看「這一層的建議等級」，不再一律看上限
//    （以前三周目的頭目等於要練滿才打得動；現在到了建議等級就不吃虧）
//  ・經驗：99 以後 ×3（v22），110 以後再 ×1.25
//  （載入順序：… → v30final → v30fix → v31levels → …）
// ============================================================
const MAX_LV_C2 = 110;
const MAX_LV_C3B = 120;
const LV31 = { c2: 8, c2boss: 0, c3: 10, exp110: 1.25 };   // c2boss：二周目兩隻頭目不挪（樓層建議等級已經往上，滿級又多了 11 級）
// 終局四頭目各自的建議等級（牠們出現在前面的祕境裡，不能看那一層的建議等級）
const LV31_FIN_REC = { shazuo: 118, shaci: 118, shalai: 119, sisui: 120 };

State.maxLv = function (g) {
  g = g || (typeof G !== 'undefined' ? G : null);
  const c = (g && g.cycle) || 1;
  return c >= 3 ? MAX_LV_C3B : c === 2 ? MAX_LV_C2 : MAX_LV;
};
(function () {
  const ln0 = Layers.below('State.lvNeed', 'v31levels', State);
  Layers.add('State.lvNeed', 'v31levels', function (lv) { const n = ln0.call(State, lv); return lv >= MAX_LV_C2 ? Math.round(n * LV31.exp110) : n; }, State);
})();

// ---------- 內容往上挪 ----------
(function () {
  const pin = (f, d) => { if (f && f.enemies) f.enemies = f.enemies.map(e => Array.isArray(e) ? [e[0], e[1] + d].concat(e.slice(2)) : e); };
  const floor = (f, d) => { if (!f || f._v31) return; f._v31 = true; if (f.lv) f.lv += d; pin(f, d); };
  const foe = (id, d) => { const e = ENEMIES[id]; if (e && !e._v31) { e._v31 = true; e.L += d; } };
  // 二周目
  for (const a of ['guixu', 'jing']) for (const f of ((DUNGEONS[a] && DUNGEONS[a].floors) || [])) if (!f.c3) floor(f, LV31.c2);
  for (const id of ['guiao', 'qianhui']) foe(id, typeof process !== 'undefined' && process.env && process.env.C2B ? +process.env.C2B : LV31.c2boss);
  // 三周目
  if (typeof DEEP !== 'undefined') for (const a in DEEP) floor(DEEP[a], LV31.c3);
  if (typeof YUNQUE !== 'undefined' && YUNQUE) for (const f of YUNQUE.floors) floor(f, LV31.c3);
  for (const id in ENEMIES) if (ENEMIES[id].c3) foe(id, LV31.c3);
  if (typeof FINAL_AREA !== 'undefined') {
    const to = [116, 117, 118, 119, 120];
    FINAL_AREA.floors.forEach((f, i) => { if (f._v31) return; const d = (to[i] || 120) - f.lv; f._v31 = true; f.lv += d; pin(f, LV31.c3); });
  }
  if (typeof FINAL_ENEMIES !== 'undefined') for (const id in FINAL_ENEMIES) {
    const e = FINAL_ENEMIES[id]; if (e._v31) continue; e._v31 = true; e.L += LV31.c3; if (LV31_FIN_REC[id]) e.rec = LV31_FIN_REC[id];
  }
  if (typeof FINAL_ECHO_LV !== 'undefined') for (let i = 0; i < FINAL_ECHO_LV.length; i++) FINAL_ECHO_LV[i] += LV31.c3;
  // 三周目才加入的夥伴：跟著內容往上
  const jl = { zhongwan: 114, guqu: 116 };
  for (const id in jl) if (COMPANIONS[id] && COMPANIONS[id].lv < jl[id]) COMPANIONS[id].lv = jl[id];
  if (COMPANIONS.shiguang && COMPANIONS.shiguang.lv < 116) COMPANIONS.shiguang.lv = 116;
})();

// ---------- 越級懲罰：看建議等級 ----------
(function () {
  if (typeof BAL === 'undefined' || typeof Balance === 'undefined') return;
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
      const L = x.L || b.L || 1, d = x.d || b.d || {};
      // 指定了建議等級的（終局頭目）看自己的；二周目起看這一層的建議等級；一周目維持舊規則（妖物等級與建議等級取高，最多算到上限）
      const want = d.rec ? d.rec : (cap > MAX_LV && rec) ? rec : Math.max(L, rec);
      const ref = Math.min(want, cap);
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

// ---------- 成就：練到 Lv120 ----------
if (typeof ACHVS !== 'undefined' && typeof ACHV !== 'undefined' && !ACHV.lv120) {
  const a = { id: 'lv120', icon: '☄', name: '超凡入聖', desc: '一位夥伴練到 Lv120（三周目起）', cat: 'explore', secret: () => true,
    test: () => Math.max(...State.joined().map(id => State.lv(id))) >= 120 };
  const at = ACHVS.findIndex(x => x.id === 'lv110');
  if (at >= 0) ACHVS.splice(at + 1, 0, a); else ACHVS.push(a);
  ACHV.lv120 = a;
  if (ACHV.lv110) ACHV.lv110.desc = '一位夥伴練到 Lv110（二周目起）';
}

;
// ===== [v31armor.js] 防具系統，防禦、全隊減傷、防具鋪 =====
// ============================================================
//  v31：防具（每人一件，和兵器、飾品分開）
//  ・以前混在飾品裡的防禦裝備（銅指環→銅扣護腕、軟蝟甲片、護心鏡、玄龜甲）搬到防具；舊存檔自動搬
//  ・防具除了「防禦」，還有「減傷」：出戰的人防具減傷取平均，所有落在隊伍身上的傷害照比例減少
//    （以前防禦只換算成每一下少幾點，幾乎沒有感覺）
//  ・市集多一個防具鋪；夜探掉落、頭目第一次倒下有機會掉；珍品以上帶到下一輪
//  （載入順序：… → v30fix → v31levels → v31armor → …）
// ============================================================
const ARMOR_MOVED = ['copperring', 'softarmor', 'heartmirror', 'tortoise'];
const ARMORS = {
  // 凡品：防具鋪
  copperring: { name: '銅扣護腕', tier: 1, def: 40, guard: 0.03, price: 220 },
  leather:    { name: '牛皮短甲', tier: 1, def: 60, guard: 0.04, price: 320 },
  // 良品：防具鋪（三月起）
  softarmor:  { name: '軟蝟甲',   tier: 2, def: 100, guard: 0.05, price: 1200 },
  chainmail:  { name: '鎖子甲',   tier: 2, def: 130, agi: -10, guard: 0.06, price: 1600 },
  // 珍品：防具鋪（五月起）、夜探、一周目的頭目
  heartmirror:{ name: '護心鏡',   tier: 3, def: 170, guard: 0.07, price: 6000 },
  scalemail:  { name: '魚鱗甲',   tier: 3, def: 200, agi: -20, guard: 0.08 },
  cloudrobe:  { name: '流雲道袍', tier: 3, def: 120, ling: 60, guard: 0.07 },
  // 稀世：二周目的祕境、深層
  tortoise:   { name: '玄龜甲',   tier: 4, order: 'last', def: 280, guard: 0.10, note: '後手' },
  coldiron:   { name: '寒鐵重鎧', tier: 4, def: 320, spd: -40, guard: 0.10 },
  silkguard:  { name: '天蠶衣',   tier: 4, def: 220, agi: 60, guard: 0.09 },
  // 傳說：三周目的頭目
  jadeshroud: { name: '金縷玉衣', tier: 5, def: 360, ling: 80, guard: 0.12 },
  mingwang:   { name: '不動明王甲', tier: 5, def: 440, agi: -40, guard: 0.13 },
};
for (const k in ARMORS) ARMORS[k].id = k;
const ARMOR_DROP = { normal: 0.01, elite: 0.07, boss: 0.45 };
const ARMOR_SHOP = { 1: 1, 2: 3, 3: 5 };   // 階級 → 防具鋪幾月起有賣

// 搬出飾品
for (const k of ARMOR_MOVED) if (typeof TRINKETS !== 'undefined') delete TRINKETS[k];

const Armor = {
  list() { G.armors = G.armors || []; return G.armors; },
  owned(t) { return Armor.list().filter(x => x === t).length; },
  used(t, except) { return State.joined().filter(id => id !== except && G.companions[id].arm === t).length; },
  free(t, except) { return Armor.owned(t) - Armor.used(t, except); },
  of(id) { const c = typeof G !== 'undefined' && G && G.companions[id]; return (c && c.arm && ARMORS[c.arm]) || null; },
  equip(id, t) { const c = G.companions[id]; if (!c || !ARMORS[t] || Armor.free(t, id) <= 0) return false; c.arm = t; return true; },
  unequip(id) { const c = G.companions[id]; if (c) delete c.arm; },
  icon(t) { return `<span class="wpn-ic acc wt${t.tier}">${t.order === 'last' ? '後' : '甲'}</span>`; },
  statText(t) {
    const p = Object.keys(CB).filter(k => t[k]).map(k => `${CB[k]} ${t[k] > 0 ? '+' : ''}${t[k]}`);
    p.push(`減傷 ${Math.round(t.guard * 100)}%`);
    if (t.order) p.push('每回合最後出手');
    return p.join('・');
  },
  // 出戰的人防具減傷的平均（隊伍共用一條體力）
  guard(r) {
    const p = (r && r.party) || [];
    if (!p.length) return 0;
    return p.reduce((s, id) => { const a = Armor.of(id); return s + ((a && a.guard) || 0); }, 0) / p.length;
  },
  give(id, quiet) {
    const d = ARMORS[id]; if (!d) return null;
    Armor.list().push(id);
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('🛡', `得到防具「${d.name}」`);
    if (!quiet && d.tier >= 3 && typeof Gear !== 'undefined') Gear.news.push({ kind: 'gear', icon: '🛡', title: '得到防具', name: d.name, sub: Tier.name(d.tier), desc: Armor.statText(d) });
    return d.name;
  },
  pick(tier) { const L = Object.values(ARMORS).filter(t => t.tier === tier); return L.length ? U.pick(L).id : null; },
  shopList() { const m = State.month(); return Object.keys(ARMORS).filter(t => { const d = ARMORS[t]; return d.price && m >= (ARMOR_SHOP[d.tier] || 99); }); },
  buy(t) {
    const d = ARMORS[t];
    if (!d || !Armor.shopList().includes(t) || G.money < d.price) return false;
    G.money -= d.price; Armor.give(t, true); return true;
  },
  drop(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || r.arena || !b || typeof Armory === 'undefined') return null;
    const first = b.boss && !G.dungeon.bosses[b.id];
    let t = null;
    if (first) { if (Math.random() < ARMOR_DROP.boss) t = Armor.pick(Armory.bossTier(b.id)); }
    else if (Math.random() < (b.elite ? ARMOR_DROP.elite : ARMOR_DROP.normal)) t = Armor.pick(Armory.tierFor(b.L || 1));
    if (!t) return null;
    Armor.give(t, !first);
    r.gain.armors = r.gain.armors || []; r.gain.armors.push(t);
    return `防具「${ARMORS[t].name}」（${Tier.name(ARMORS[t].tier)}）`;
  },
  // 舊存檔：飾品欄裡的防禦裝備搬過來，戴著的也換到防具欄
  fix(g) {
    if (!g || g._arm31) return;
    g._arm31 = true;
    g.armors = g.armors || [];
    g.trinkets = g.trinkets || [];
    const keep = [];
    for (const t of g.trinkets) (ARMOR_MOVED.includes(t) ? g.armors : keep).push(t);
    g.trinkets = keep;
    for (const id in g.companions || {}) { const c = g.companions[id]; if (c && ARMOR_MOVED.includes(c.acc)) { if (!c.arm) c.arm = c.acc; delete c.acc; } }
  },
};

// ---------- 能力、出手順序、受到的傷害 ----------
(function () {
  const e0 = Layers.below('Martial.eff999', 'v31armor', Martial);
  Layers.add('Martial.eff999', 'v31armor', function (id) { const o = e0.apply(this, arguments), a = Armor.of(id); if (a) for (const k in CB) o[k] += a[k] || 0; return o; }, Martial);
  const gv0 = Layers.below('Martial.gearVal', 'v31armor', Martial);
  Layers.add('Martial.gearVal', 'v31armor', function (id, w, k) { const a = Armor.of(id); return gv0.apply(this, arguments) + ((a && a[k]) || 0); }, Martial);
  if (typeof Gear !== 'undefined') {
    const o0 = Layers.below('Gear.order', 'v31armor', Gear);
    Layers.add('Gear.order', 'v31armor', function (id) { const v = o0.apply(this, arguments); if (v) return v; const a = Armor.of(id); return (a && a.order) || null; }, Gear);
    const gv1 = Layers.below('Gear.give', 'v31armor', Gear);
    Layers.add('Gear.give', 'v31armor', function (kind, id, quiet) { if (kind === 'armor' || (ARMORS[id] && !TRINKETS[id] && kind !== 'weapon')) return Armor.give(id, quiet); return gv1.apply(this, arguments); }, Gear);
  }
  if (typeof Explore !== 'undefined') {
    const m0 = Layers.below('Explore.mitigate', 'v31armor', Explore);
    Layers.add('Explore.mitigate', 'v31armor', function (dmg, b, tags) { const out = m0.apply(this, arguments); return out * (1 - Armor.guard(Explore.run)); }, Explore);
  }
  if (typeof Armory !== 'undefined') {
    const d0 = Layers.below('Armory.drop', 'v31armor', Armory);
    Layers.add('Armory.drop', 'v31armor', function (b) { const a = Armor.drop(b); const w = d0.apply(this, arguments); return [w, a].filter(Boolean).join('、') || null; }, Armory);
  }
  const mg0 = Layers.below('State.migrate', 'v31armor', State);
  Layers.add('State.migrate', 'v31armor', function (g) { const out = mg0.apply(this, arguments); try { Armor.fix(out || g); } catch (e) { } return out; }, State);
  const ng0 = Layers.below('State.newGame', 'v31armor', State);
  Layers.add('State.newGame', 'v31armor', function () { const g = ng0.apply(this, arguments); if (g) { g.armors = g.armors || []; g._arm31 = true; } return g; }, State);
  // 繼承：珍品以上
  if (typeof Cycle !== 'undefined') {
    Cycle.onRecord(function (r) {
      if (r && r.carry) { r.carry.armors = (G.armors || []).filter(t => ARMORS[t] && ARMORS[t].tier >= INHERIT_TIER); }
    }, 'v31armor.js');
    Cycle.onApply(function (g, rec) {
      if (g) {
        const c = (rec && rec.carry) || {};
        // 舊的通關紀錄：防具還混在飾品裡
        const old = (c.trinkets || []).filter(t => ARMOR_MOVED.includes(t));
        g.armors = (c.armors || []).concat(old).filter(t => ARMORS[t] && ARMORS[t].tier >= INHERIT_TIER);
        g.trinkets = (g.trinkets || []).filter(t => !ARMOR_MOVED.includes(t));
        g._arm31 = true;
      }
    }, 'v31armor.js');
  }
  if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'items'); if (it && !/防具/.test(it.desc)) it.desc = it.desc.replace('飾品', '飾品、防具'); }
})();

// ---------- 裝備視窗：多一個「防具」分頁 ----------
if (typeof Gear !== 'undefined') {
  const gm0 = Layers.below('Gear.modal', 'v31armor', Gear);
  Layers.add('Gear.modal', 'v31armor', function (id, tab) {
    const t = tab || Gear.tab || 'weapon';
    if (t !== 'armor') {
      // 原本的視窗，分頁列加上「防具」
      const m0 = UI.modal;
      UI.modal = function (html) { arguments[0] = String(html).replace('data-tab="trinket">◈ 飾品</button>', `data-tab="trinket">◈ 飾品</button><button class="fchip" data-act="gearTab" data-id="${id}" data-tab="armor">🛡 防具</button>`); return m0.apply(UI, arguments); };
      try { return gm0.call(this, id, t); } finally { UI.modal = m0; }
    }
    Gear.tab = 'armor';
    const c = G.companions[id]; if (!c) return;
    const kinds = [...new Set(Armor.list())].filter(k => ARMORS[k]).sort((a, b) => ARMORS[b].tier - ARMORS[a].tier);
    const rows = kinds.map(k => {
      const d = ARMORS[k], fr = Armor.free(k, id), on = c.arm === k, others = Armor.used(k, id);
      return `<div class="wpn-row ${on ? 'on' : ''}">${Armor.icon(d)}<div class="wr-main"><b>${d.name}</b>${Tier.badge(d.tier, d.tier >= INHERIT_TIER)}<small>${Armor.statText(d)}・持有 ${Armor.owned(k)}${others ? `（別人在用 ${others}）` : ''}</small></div>${on ? `<button class="btn sm" data-act="armOff" data-id="${id}">卸下</button>` : `<button class="btn sm" data-act="armSet" data-id="${id}" data-t="${k}" ${fr > 0 ? '' : 'disabled'}>裝備</button>`}</div>`;
    }).join('') || '<p class="hint">還沒有防具</p>';
    UI.modal(`<h2>⚔ ${U.esc(State.name(id))}的裝備</h2>
      <div class="hint gear-head">${Martial.html(id)}防具加防禦，也能減少隊伍受到的傷害。</div>
      ${Caps.capHTML(id)}
      <div class="fchips gear-tabs"><button class="fchip" data-act="gearTab" data-id="${id}" data-tab="weapon">⚔ 兵器</button><button class="fchip" data-act="gearTab" data-id="${id}" data-tab="trinket">◈ 飾品</button><button class="fchip on" data-act="gearTab" data-id="${id}" data-tab="armor">🛡 防具</button></div>
      <div class="wpn-list">${rows}</div>`, [{ text: '關閉' }], { cls: 'wpn-modal' });
  }, Gear);
}

if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  UI.onAct(['armSet', 'armOff', 'buyArmor'], function (a, ds, _el, next) {
    if (a === 'armSet' || a === 'armOff') {
      if (a === 'armSet') { if (!Armor.equip(ds.id, ds.t)) UI.toast('這件防具沒有空的了', 'bad'); else UI.toast(`${State.name(ds.id)}穿上了「${ARMORS[ds.t].name}」`, 'good'); }
      else Armor.unequip(ds.id);
      Gear.modal(ds.id, 'armor');
      if (Game.phase === 'night' && UI.renderNight) UI.renderNight(); else if (UI.renderTabBody) UI.renderTabBody();
      return;
    }
    if (a === 'buyArmor') {
      if (Armor.buy(ds.id)) { UI.toast(`買下了「${ARMORS[ds.id].name}」，到夥計卡上的裝備鈕穿上`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    return next();
  }, 'v31armor.js');
  if (UI.tabMarket) {
    const tm0 = Layers.below('UI.tabMarket', 'v31armor', UI);
    Layers.add('UI.tabMarket', 'v31armor', function () {
      const h = tm0.apply(this, arguments);
      const rows = Armor.shopList().map(t => {
        const d = ARMORS[t];
        return `<div class="shop-item">${Armor.icon(d)}<div><b>防具・${d.name}</b>${Tier.badge(d.tier)}<small>${Armor.statText(d)}${Armor.owned(t) ? `・持有 ${Armor.owned(t)}` : ''}</small></div><button class="btn sm" data-act="buyArmor" data-id="${t}" ${G.money >= d.price ? '' : 'disabled'}>${d.price} 文</button></div>`;
      }).join('');
      return h + `<h3 title="每人可穿一件">防具鋪</h3><div class="shop-list">${rows}</div>`;
    }, UI);
  }
});

// ---------- 圖示（v26 的道具圖示；v26art 比這裡晚載入，等頁面載完再接） ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof ItemIcon === 'undefined') return;
  const sp0 = Layers.below('ItemIcon.spec', 'v31armor', ItemIcon);
  Layers.add('ItemIcon.spec', 'v31armor', function (key) {
    const [k, id] = String(key).split(':');
    if (k === 'a' && ARMORS[id]) { const n = ARMORS[id].name; return { form: /鏡/.test(n) ? 'mirror' : /袍|衣/.test(n) ? 'cloth' : /護腕/.test(n) ? 'fist' : 'plate', tier: ARMORS[id].tier || 1, seed: id }; }
    return sp0.apply(this, arguments);
  }, ItemIcon);
  Armor.icon = function (t) { return ItemIcon.img('a:' + t.id, 28, `wt${t.tier}`); };
});

;
// ===== [v31castb.js] 比武強弱兩版的對手資料 =====
// ============================================================
//  v31：踢館依隊伍平均等級換人／換劇情（比武的月份）
//  low：隊伍等級還低；high：隊伍等級已經很高。中間維持原本的挑戰者。
//  招式特性（mech）與同伴的本事不變，只換人、換台詞。
// ============================================================
const DUEL_CAST_FIGHT = {
  // ---------- 四月：醉武公（同一個人，來意不同） ----------
  4: {
    low: { same: true,
      pre: [['narr', '醉武公晃進前院，酒葫蘆還是滿的。他瞇著眼把你們從頭打量到腳，搖著頭嗤笑一聲：「江湖上都在誇雲來客棧很能打，老夫特地繞路來瞧瞧。依我看哪，誇得太早了些。」'],
        ['narr', '他拔開葫蘆塞子灌了一大口，打著酒嗝說：「來都來了，老夫就陪你們活動活動筋骨。」'],
        ['player', '前輩，別人是不是誇得太早，我們打過一場就知道了。']],
      intro: '嗝……就這幾位？也好，老夫今天只喝了半壺，陪你們鬆鬆筋骨。',
      winLine: '嗝……是老夫看走眼了！這張方子拿去，算老夫賠你們一個不是。',
      loseLine: '腳底下還是虛的。練好了再來，老夫的葫蘆等著。',
      talk: {
        enc: ['嗝……老夫讓你們三招，誰先來？', '半壺酒的力氣，夠了夠了。'],
        hurt: ['咦？這一下倒有點意思。', '嗝……酒氣都被打散了。'], low: ['好小子……老夫把剩下的半壺也喝了！'],
        charge: ['醉臥沙場——站穩了！'], stun: ['嗝？誰把老夫的腳拴住了……'], die: ['不打了不打了，老夫認栽，喝酒去！'],
      } },
    high: { same: true,
      pre: [['narr', '醉武公今天居然走得筆直，一進門兩眼亮得嚇人。雲來客棧能打的名聲早就傳遍江湖，他把空葫蘆往門邊一掛，爽朗地捲起袖子。'],
        ['narr', '「老夫年紀大了，再不來過過招，怕再過幾年就真打不動囉！今兒個老夫戒了三天酒、一滴沒沾，你們有多少真本事，全都使出來吧！」']],
      intro: '老夫三天沒沾一滴酒，就等今天這一壺三十年的老窖。你們的名聲老夫聽夠了！今天，讓老夫醉得值得！',
      winLine: '痛快……老夫這一身醉拳，總算遇上了接得住的人！這張方子你們收下，老夫心服口服。',
      loseLine: '名聲是好名聲，可惜還差一口氣。這口氣練足了，老夫再陪你們喝。',
      talk: {
        enc: ['這一壺下肚，老夫可就收不住手了！', '來！讓老夫看看傳言是真是假！'],
        hurt: ['好！就是要這樣的拳頭！', '哈，酒醒了三分！'], low: ['老夫多少年沒被逼到這一步了……痛快！'],
        charge: ['醉臥沙場——這一招，老夫用全力！'], stun: ['好手段……老夫的醉步，竟被定住了。'], die: ['夠了，夠了……這一壺，喝得值！'],
      } },
  },

  // ---------- 五月：換人（原本是辣妹子） ----------
  5: {
    low: { name: '石燧', title: '鐵匠學徒',
      look: { skin: '#d8a070', hair: '#2a1e18', style: ['short', 'headband'], acc: '#c86a2a', cloth: '#6a4a30', clothS: '#4a3220', accent: '#f08a30', pants: '#2a2420' },
      pre: [['narr', '一個背著鐵錘的少年在門口站了半天，才鼓起勇氣跨進前院。跟在他身後的小姑娘扛著一只風箱。'],
        ['narr', '他是鄰鎮鐵匠鋪的學徒。師父說，要贏一場真正的比武，才准他出師。'],
        ['narr', '少年的耳朵都紅了，手上還是把鐵錘握得很緊。他先鞠了一個躬，才大聲說：「請、請各位指教！」']],
      intro: '在下石燧，鄰鎮鐵匠鋪的學徒！挑太強的是送死，挑太弱的師父不認。聽說諸位也才剛起步，正好，請指教！',
      winLine: '……輸了，師父說得對，我的火候還差得遠。這張方子是師娘給的彩頭，說輸了就得交出去。',
      loseLine: '贏了……我真的能出師了！失禮，承讓承讓。',
      fight: { aura: '#ff8a30',
        mi: { name: '趁熱打鐵', tip: '鐵錘越打越熱，每過一回合，攻擊力都會再提高。' },
        talk: {
          enc: ['鐵要趁熱打——請指教！', '星兒，風箱拉起來！'],
          hurt: ['嘶——比被火星燙到還疼！'], low: ['不行……火還不夠旺！'],
          charge: ['看我這一錘——開爐！'], stun: ['放開！錘子要涼了！'], die: ['我認輸……錘子燙得拿不住了。'],
        } },
      partners: {
        masanjiao: { name: '石星兒', title: '拉風箱的妹妹',
          look: { skin: '#f0c8a0', hair: '#3a2418', style: ['sidebraid', 'kerchief'], acc: '#f0a040', cloth: '#8a5a3a', clothS: '#6a4028', accent: '#ffd070', pants: '#3a2a22' },
          tip: '每隔一陣就對著哥哥的背猛拉幾下風箱。她不倒，哥哥的火只會越燒越旺。',
          enter: '石星兒：「哥，風箱拉滿了，別讓火熄了！」', down: '石星兒抱著風箱蹲在地上：「……拉不動了。」' },
      } },
    high: { name: '祝離', title: '炎嶺掌門',
      look: { skin: '#eec4a4', hair: '#e0dcd8', style: ['bun', 'pin'], acc: '#e04020', cloth: '#5a1a14', clothS: '#3a100c', accent: '#f0a030', pants: '#2a1a18' },
      pre: [['narr', '前院來了一位白髮婦人，腰間纏著一條九節火鞭，鞭梢還冒著細細的青煙。她抬手一甩，石板上立時留下一道焦痕。'],
        ['narr', '「本該來的是我那不成器的徒弟辣妹子，可那丫頭聽見你們的名號就怕了，躲回炎嶺關起門苦練去了。」她眼神銳利，聲音冷冷的，「徒弟不敢來，做師父的自然得親自來看看，究竟是誰把她嚇跑的！」']],
      intro: '炎嶺的人可以輸，不能不敢。徒兒不敢來，師父就得來。炎嶺掌門祝離，請！',
      winLine: '那丫頭沒看錯人。這張方子是炎嶺傳了三代的老方子，輸給你們，炎嶺不丟人。',
      loseLine: '名號是真的，火候還欠三分。我回去跟那丫頭說，明年讓她自己來。',
      fight: { aura: '#ff3a1a',
        mi: { name: '九節燎原', tip: '火鞭越燒越旺，每過一回合，攻擊力都會再提高。' },
        talk: {
          enc: ['炎嶺的火燒了三百年，今天燒給你們看。', '徒兒打不過的人，我來看看是什麼模樣。'],
          hurt: ['好手勁，難怪那丫頭不敢來。'], low: ['火候到了……這一鞭，收不住了。'],
          charge: ['九節燎原——起！'], stun: ['困得住鞭子，困不住火。'], die: ['夠了。炎嶺認輸，輸得不冤。'],
        } },
      partners: {
        masanjiao: { name: '岑竹', title: '炎嶺看爐人',
          look: { skin: '#c8906a', hair: '#8a8478', style: ['kerchief', 'beard'], acc: '#3a5a3a', cloth: '#4a5a3a', clothS: '#34422a', accent: '#c8a060', pants: '#2a2a20' },
          tip: '在炎嶺看了一輩子爐火的老人。他不倒，每隔一陣就往掌門背後吹一口氣，火只會越燒越旺。',
          enter: '岑竹：「掌門放手打，老頭子替妳看著火。」', down: '岑竹的竹筒裂了一道縫：「……火，看不住了。」' },
      } },
  },

  // ---------- 七月：海老大（同一個人，來意不同） ----------
  7: {
    low: { same: true,
      pre: [['narr', '破浪號靠岸補給，海老大帶著船上的弟兄上山買山貨，回程順路經過客棧。他探頭往院裡瞧了一眼，突然笑得直拍大腿。'],
        ['narr', '「哈哈哈！就這幾根豆芽菜也敢稱『能打』？老子船上隨便拉個划槳的都比你們結實！反正山貨買齊了，老子不介意陪你們玩一場再下山！」']],
      intro: '就這幾個瘦猴也敢說能打？別怕，老子今天只用五成力，陪你們玩玩！',
      winLine: '好傢伙！瘦歸瘦，拳頭倒是硬的，這張方子算老子輸給你們的！',
      loseLine: '哈哈哈，旱鴨子還得多喝幾年水！下回破浪號靠岸，老子再來瞧瞧你們長進沒有。',
      talk: {
        enc: ['來來來，老子先讓你們三拳！', '別緊張，點到為止，點到為止！'],
        hurt: ['喲？有兩下子嘛！'], low: ['好傢伙……老子要使出八成力了！'],
        charge: ['看好了——翻江倒海！'], stun: ['喂喂，這繩子比纜繩還緊！'], die: ['服了！走，老子請你們喝酒！'],
      } },
    high: { same: true,
      pre: [['narr', '半個月前，客棧收到一封戰帖。帖子上的字寫得歪七扭八，落款是「破浪號」。'],
        ['narr', '今天一早，海老大準時到了。他的拳頭上纏著浸過海水的麻繩，一句玩笑也沒有開。'],
        ['narr', '他身後的弟兄站成一排，沒有人說笑。海老大只說了一句：「帖子是我親手寫的，今天我是認真來的。」']],
      intro: '東海的碼頭上人人都在說你們的名號，說得老子耳朵發癢！戰帖是老子親手寫的，今天不打個痛快，老子不回船！',
      winLine: '輸得乾淨，輸得痛快！這張方子是老子輸給你們的，不是送的。',
      loseLine: '名號響是響，可浪頭比你們想的還高！練好了，到東海來找老子。',
      talk: {
        enc: ['破浪號的弟兄們，拿出真本事！', '老子等這一架，等了半個月！'],
        hurt: ['好！這一拳夠勁！'], low: ['好……好！老子好久沒打得這麼過癮了！'],
        charge: ['翻江倒海——這一記，用上全身的力氣！'], stun: ['可惡，綁得比錨鏈還緊！'], die: ['服了！這一回，老子心服口服！'],
      } },
  },

  // ---------- 九月：換人（原本是月下狐娘；同伴仍是主將的幻影） ----------
  9: {
    low: { name: '翩翩', title: '剛化形的蝶妖',
      look: { skin: '#f6dcc8', hair: '#1a2a5a', style: ['twintails', 'plume'], acc: '#f8d040', cloth: '#3a5ad0', clothS: '#2a3aa0', accent: '#f8d040', pants: '#1a2a4a' },
      pre: [['narr', '一隻藍翅大蝶停在客棧的招牌上。牠把翅膀一合，落到地上就變成了一個小姑娘。'],
        ['narr', '妖市有個規矩，剛化形的小妖要先贏一場人間的比武，才可以在市裡擺攤。'],
        ['narr', '小姑娘的翅膀還沒有完全收好，在背後一抖一抖的。她仰起臉，一本正經地拍了拍胸口：「我挑了好久，才挑中這間看起來最好贏的客棧，你們可不許賴帳喔！」'],
        ['player', '……妳說這間客棧看起來最好贏？那妳可能要再多看兩眼。']],
      intro: '狐姊姊說，雲來客棧的人還嫩，正好給我練手——啊，這句不該說出來的。我是翩翩，請多指教！',
      winLine: '狐姊姊騙人，你們一點都不嫩……這張方子本來是我擺攤要用的，給你們。',
      loseLine: '我贏了，可以在妖市擺攤了！你們也要好好修行喔，我說真的。',
      fight: { aura: '#4a8aff',
        mi: { name: '鱗粉迷蹤', tip: '翅膀一搧就灑出鱗粉幻影，攻擊常常會被閃開。蓄力後的重擊會魅惑隊員，被魅惑的人下一回合不能行動。' },
        talk: {
          enc: ['妖市的規矩，我一定要贏！', '看我的翅膀——小心眼花喔！'],
          hurt: ['好痛！翅膀上的粉掉了！'], low: ['不、不能輸……攤子還沒擺呢！'], evade: ['打到的是鱗粉喔～', '我在這邊！'],
          charge: ['看著我的眼睛——不要眨喔。'], stun: ['翅膀、翅膀被黏住了！'], die: ['不打了……我回去再修行一百年。'],
        } },
      partners: {
        huying: { name: '蝶影', title: '翩翩的鱗粉幻影',
          look: { skin: '#e8e8f8', hair: '#8a9ae0', style: ['twintails', 'plume'], acc: '#f0f0a0', cloth: '#a0b0f0', clothS: '#7080d0', accent: '#fff0b0', pants: '#5a6a9a' },
          tip: '鱗粉裡飛著三個她，只有一個是真的。',
          enter: '翩翩：「嘿嘿，三個都是我喔！」', down: '一道蝶影化成鱗粉，飄落了。' },
      } },
    high: { name: '康伏延', title: '西域幻戲宗師',
      look: { skin: '#c8966e', hair: '#1a1014', style: ['turban', 'long'], acc: '#6a2a8a', cloth: '#d08a2a', clothS: '#a0661a', accent: '#6a2a8a', pants: '#3a2a4a' },
      pre: [['narr', '一夜之間，鎮口搭起了一頂駝毛帳篷，帳前的銅香爐冒著一縷縷紫煙。帳簾掀開，一名來自玉門關外的幻戲師慢慢走出來，袖口裡飄出幾隻紙蝶。'],
        ['narr', '他微微躬身，眼底帶著幾分玩味：「進京獻藝之前，總得先見識見識中原的能人。關外三十年沒有人見過康某失手，希望今天在中原也能盡興。」']],
      intro: '在下康伏延，三十年來沒有一雙眼睛看穿過我的戲法。聽說諸位在祕境深處見過的妖物，比我演過的戲還多。那麼，請看。',
      winLine: '三十年來，頭一回有人看穿了我。這張方子是沿途一位廚子拿來換一場戲的，如今換給你們。',
      loseLine: '名聲是真的，眼睛還不夠利。等諸位看得穿了，我在京城留一個座位。',
      fight: { aura: '#c060d0',
        mi: { name: '流沙幻戲', tip: '身形忽聚忽散，攻擊常常會被閃開。蓄力後的重擊會魅惑隊員，被魅惑的人下一回合不能行動。' },
        talk: {
          enc: ['香已點上，戲已開場。', '諸位莫眨眼——眨一下，就看錯了。'],
          hurt: ['好眼力。'], low: ['……竟被看穿了三分。'], evade: ['諸位打中的，是一縷煙。', '在這裡。……不，在那裡。'],
          charge: ['請看著我的眼睛。'], stun: ['戲法被人拆穿的時候，最難看。'], die: ['戲散了。在下謝幕。'],
        } },
      partners: {
        huying: { name: '幻身', title: '康伏延的分身',
          look: { skin: '#e0d0e8', hair: '#7a6a90', style: ['turban', 'long'], acc: '#b090d0', cloth: '#c8b0d8', clothS: '#a090b8', accent: '#e8d8ff', pants: '#7a6a90' },
          tip: '紫煙裡站著三個他，只有一個是真的。',
          enter: '康伏延：「三位都是我。請挑一位。」', down: '一道分身化成紫煙，散了。' },
      } },
  },

  // ---------- 十月：血手廚魔（同一個人，來意不同） ----------
  10: {
    low: { same: true,
      pre: [['narr', '血手廚魔是到鎮上來採買的。兩位使者跟在他身後，一人扛著一簍紅麴。'],
        ['narr', '路過客棧門口的時候，他看了你們一眼，停下了腳步。兩位使者默默地把簍子放下。'],
        ['narr', '他看了看院子裡的人，沉著聲音說：「紅麴晚點再買。先讓本座試試這幾位的身手。」']],
      intro: '聽說這裡的人很能打。看起來，只是聽說。本座給你們一炷香，讓「聽說」變成真的。',
      winLine: '……本座看錯了，這不是聽說。這張方子拿去，本座的紅麴還得趕在天黑前送回總壇。',
      loseLine: '一炷香到了。本座說過會留你們一口氣，本座說話算話。',
      talk: {
        enc: ['放心，本座會留你們一口氣。', '紅麴放久了會受潮。速戰速決。'],
        hurt: ['……還行。'], low: ['……本座這一炷香，算短了。'],
        charge: ['血手印——！'], stun: ['區區藤蔓，本座的竹簍都編得比這密。'], die: ['罷了。本座還要趕路。'],
      } },
    high: { same: true,
      pre: [['narr', '雲來客棧的名號傳進了魔教總壇。據說血手廚魔聽完以後一句話也沒說，就閉關了四十九天。'],
        ['narr', '今天他出關了，第一步就踏進客棧的前院。跟在他身後的兩位使者連大氣都不敢喘。'],
        ['narr', '他的圍裙洗得一塵不染，雙手卻紅得像剛從染缸裡撈出來。他盯著你們，聲音低得像悶雷：「本座閉關四十九天，就是為了今天。」']],
      intro: '總壇都在傳，天下最能打的人，在一間客棧裡端盤子。本座閉關四十九天就為了今天。本座說「全力以赴」，就是字面上的意思。',
      winLine: '……閉關四十九天，還是輸了。好，這張方子拿去，本座要好好想一想，你們的拳頭裡放了什麼。',
      loseLine: '名聲太大，底子太薄。本座說「回去練」，也是字面上的意思。',
      talk: {
        enc: ['本座的罡氣，這回練足了四十九天的火候。', '來吧。本座今天不留手。'],
        hurt: ['……好。這一下，本座記住了。'], low: ['本座……竟被逼到這一步。再來！'],
        charge: ['血手印——十成！'], stun: ['困得住本座一時，困不住本座一世。'], die: ['哈……哈哈，痛快！比出師那天還痛快。'],
      } },
  },
};
