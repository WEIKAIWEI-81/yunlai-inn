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
  tortoise:   { name: '玄龜甲',   tier: 4, order: 'last', def: 280, guard: 0.10, note: '絕對後手' },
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
    if (t.order) p.push('絕對後手（每回合最後一個出手）');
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
  const e0 = Martial.eff999;
  Martial.eff999 = function (id) { const o = e0.apply(this, arguments), a = Armor.of(id); if (a) for (const k in CB) o[k] += a[k] || 0; return o; };
  const gv0 = Martial.gearVal;
  Martial.gearVal = function (id, w, k) { const a = Armor.of(id); return gv0.apply(this, arguments) + ((a && a[k]) || 0); };
  if (typeof Gear !== 'undefined') {
    const o0 = Gear.order;
    Gear.order = function (id) { const v = o0.apply(this, arguments); if (v) return v; const a = Armor.of(id); return (a && a.order) || null; };
    const gv1 = Gear.give;
    Gear.give = function (kind, id, quiet) { if (kind === 'armor' || (ARMORS[id] && !TRINKETS[id] && kind !== 'weapon')) return Armor.give(id, quiet); return gv1.apply(this, arguments); };
  }
  if (typeof Explore !== 'undefined') {
    const m0 = Explore.mitigate;
    Explore.mitigate = function (dmg, b, tags) { const out = m0.apply(this, arguments); return out * (1 - Armor.guard(Explore.run)); };
  }
  if (typeof Armory !== 'undefined') {
    const d0 = Armory.drop;
    Armory.drop = function (b) { const a = Armor.drop(b); const w = d0.apply(this, arguments); return [w, a].filter(Boolean).join('、') || null; };
  }
  const mg0 = State.migrate;
  State.migrate = function (g) { const out = mg0.apply(this, arguments); try { Armor.fix(out || g); } catch (e) { } return out; };
  const ng0 = State.newGame;
  State.newGame = function () { const g = ng0.apply(this, arguments); if (g) { g.armors = g.armors || []; g._arm31 = true; } return g; };
  // 繼承：珍品以上
  if (typeof Cycle !== 'undefined') {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry) { r.carry.armors = (G.armors || []).filter(t => ARMORS[t] && ARMORS[t].tier >= INHERIT_TIER); try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { } }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g, rec) {
      const out = ap0.apply(this, arguments);
      if (g) {
        const c = (rec && rec.carry) || {};
        // 舊的通關紀錄：防具還混在飾品裡
        const old = (c.trinkets || []).filter(t => ARMOR_MOVED.includes(t));
        g.armors = (c.armors || []).concat(old).filter(t => ARMORS[t] && ARMORS[t].tier >= INHERIT_TIER);
        g.trinkets = (g.trinkets || []).filter(t => !ARMOR_MOVED.includes(t));
        g._arm31 = true;
      }
      return out;
    };
  }
  if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'items'); if (it && !/防具/.test(it.desc)) it.desc = it.desc.replace('飾品', '飾品、防具'); }
})();

// ---------- 裝備視窗：多一個「防具」分頁 ----------
if (typeof Gear !== 'undefined') {
  const gm0 = Gear.modal;
  Gear.modal = function (id, tab) {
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
    }).join('') || '<p class="hint">還沒有防具。市集的防具鋪買得到；夜探打倒妖物、頭目也會掉。</p>';
    UI.modal(`<h2>⚔ ${U.esc(State.name(id))}的裝備</h2>
      <div class="hint gear-head">${Martial.html(id)}防具加的是防禦，還能減少隊伍受到的傷害（出戰的人取平均）。</div>
      ${Caps.capHTML(id)}
      <div class="fchips gear-tabs"><button class="fchip" data-act="gearTab" data-id="${id}" data-tab="weapon">⚔ 兵器</button><button class="fchip" data-act="gearTab" data-id="${id}" data-tab="trinket">◈ 飾品</button><button class="fchip on" data-act="gearTab" data-id="${id}" data-tab="armor">🛡 防具</button></div>
      <div class="wpn-list">${rows}</div>`, [{ text: '關閉' }], { cls: 'wpn-modal' });
  };
}

if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  const act0 = UI.act;
  UI.act = function (a, ds) {
    if (a === 'armSet' || a === 'armOff') {
      if (a === 'armSet') { if (!Armor.equip(ds.id, ds.t)) UI.toast('這件防具沒有空的了', 'bad'); else UI.toast(`${State.name(ds.id)}穿上了「${ARMORS[ds.t].name}」`, 'good'); }
      else Armor.unequip(ds.id);
      Gear.modal(ds.id, 'armor');
      if (Game.phase === 'night' && UI.renderNight) UI.renderNight(); else if (UI.renderTabBody) UI.renderTabBody();
      return;
    }
    if (a === 'buyArmor') {
      if (Armor.buy(ds.id)) { UI.toast(`買下了「${ARMORS[ds.id].name}」——到夥計卡上的裝備鈕穿上`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    return act0.apply(this, arguments);
  };
  if (UI.tabMarket) {
    const tm0 = UI.tabMarket;
    UI.tabMarket = function () {
      const h = tm0.apply(this, arguments);
      const rows = Armor.shopList().map(t => {
        const d = ARMORS[t];
        return `<div class="shop-item">${Armor.icon(d)}<div><b>防具・${d.name}</b>${Tier.badge(d.tier)}<small>${Armor.statText(d)}${Armor.owned(t) ? `・持有 ${Armor.owned(t)}` : ''}</small></div><button class="btn sm" data-act="buyArmor" data-id="${t}" ${G.money >= d.price ? '' : 'disabled'}>${d.price} 文</button></div>`;
      }).join('');
      return h + `<h3>防具鋪<small>每個人可以穿一件：加防禦，出戰的人的減傷取平均</small></h3><div class="shop-list">${rows}</div>`;
    };
  }
});

// ---------- 圖示（v26 的道具圖示；v26art 比這裡晚載入，等頁面載完再接） ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof ItemIcon === 'undefined') return;
  const sp0 = ItemIcon.spec;
  ItemIcon.spec = function (key) {
    const [k, id] = String(key).split(':');
    if (k === 'a' && ARMORS[id]) { const n = ARMORS[id].name; return { form: /鏡/.test(n) ? 'mirror' : /袍|衣/.test(n) ? 'cloth' : /護腕/.test(n) ? 'fist' : 'plate', tier: ARMORS[id].tier || 1, seed: id }; }
    return sp0.apply(this, arguments);
  };
  Armor.icon = function (t) { return ItemIcon.img('a:' + t.id, 28, `wt${t.tier}`); };
});
