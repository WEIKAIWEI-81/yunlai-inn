// ============================================================
//  v111：裝備整理（2026-12-16）
//  ・拿掉太重複的裝備（GEAR111.GONE）：樸刀（凡品、無屬性、只加武力，跟鐵劍、鼠牙匕重複）→ 鐵劍；
//    銅扣護腕（凡品純防禦，比牛皮短甲弱、也被玄骨甲取代）→ 牛皮短甲
//    做法：資料留著但列舉不到（Object.keys／for-in 看不到，舊的直接引用不會壞），商店、掉落、頭目掉落都抽不到；
//    任何地方再發這兩件（舊支線的獎勵、貨郎、當天已經進的貨）都換成保留的那件（包 Armory.give、Armor.give、Gear.give）；
//    讀檔時把持有的、身上裝著的一起換掉（包 State.migrate），通關紀錄也換（Cycle.onApplyRec）
//  ・冶煉才打得出來的新裝備（GEAR111.W／A／T，craft111＋unique）：補上靈力這一邊（靈晶扇、寒玉琴、星紋鈴、九幽魂鈴、
//    靈紋布袍、星紋法衣、靈晶墜）；商店、掉落、頭目、貨郎、古玩童都抽不到（包 Armory.pick、Gear.pick、Armor.pick、Loot52.pool）
//  （載入順序：放在 v105gear 之後；v111forge.js 用到這裡的表）
// ============================================================
const GEAR111 = {
  // 拿掉的 → 換成哪一件
  GONE: { w: { pudao: 'ironsword' }, a: { copperring: 'leather' }, t: {} },
  // ---------- 冶煉才有的新裝備（數值是 999 刻度） ----------
  W: {
    lingshan:  { name: '靈晶扇',   kind: '扇', tier: 2, ling: 100, per: 30,          el: 'xian', icon: ['jadefan', { a: '#9ad8ff' }],
      lore: '扇骨嵌了幾片靈晶，搧起來帶著涼意。' },
    hanyuqin:  { name: '寒玉琴',   kind: '琴', tier: 3, ling: 150, spd: 40,          el: 'shui', icon: null,
      lore: '寒鐵做弦柱、月華銀做琴軫，彈起來像冰塊敲在一起。' },
    xingling:  { name: '星紋鈴',   kind: '鈴', tier: 4, ling: 220, def: 50, hp: 6,   el: 'jin',  icon: ['bronzebell', { a: '#c8c0ff' }],
      lore: '鈴身刻滿星紋，一搖，四周的雜音都靜下來。' },
    jiuyou:    { name: '九幽魂鈴', kind: '鈴', tier: 5, ling: 320, per: 60,          el: 'mo',   icon: ['bronzebell', { a: '#4ae0a0', b: '#1a2a2a' }],
      lore: '幽冥魂玉鑄的鈴，搖起來沒有聲音，妖物卻全都聽得到。' },
  },
  A: {
    lingpao:   { name: '靈紋布袍', tier: 2, def: 70, ling: 40, guard: 0.05, hp: 5,  el: 'mu',
      lore: '布裡織進了靈晶的粉，穿著打坐特別容易靜下心。' },
    xingyi:    { name: '星紋法衣', tier: 4, def: 180, ling: 90, guard: 0.09, hp: 10, el: 'xian',
      lore: '星紋銀抽成細絲繡的法衣，夜裡會微微發亮。' },
  },
  T: {
    lingzhui:  { name: '靈晶墜',   tier: 3, ling: 80, qi: 30,                        icon: ['inkbead', { a: '#9ad8ff' }],
      lore: '一塊磨圓的靈晶，貼著胸口戴，氣息比較順。' },
  },
};

const Gear111 = {
  alias(k, id) { const m = GEAR111.GONE[k]; return m && m[id] ? m[id] : id; },
  gone(k, id) { const m = GEAR111.GONE[k]; return !!(m && m[id]); },
  craftOnly(d) { return !!(d && d.craft111); },
  // 舊存檔：持有的、裝著的、今天店裡的貨都換掉
  fix(g) {
    if (!g || typeof g !== 'object') return;
    const W = GEAR111.GONE.w, A = GEAR111.GONE.a, T = GEAR111.GONE.t;
    const map = (L, m) => Array.isArray(L) ? L.map(x => m[x] || x) : L;
    g.gear = map(g.gear, W);
    g.armors = map(g.armors, A);
    g.trinkets = map(g.trinkets, T);
    for (const id in g.companions || {}) {
      const c = g.companions[id]; if (!c) continue;
      if (c.weapon && W[c.weapon]) c.weapon = W[c.weapon];
      if (c.arm && A[c.arm]) c.arm = A[c.arm];
      if (c.acc && T[c.acc]) c.acc = T[c.acc];
    }
    const s = g.shop39;
    if (s) for (const [kind, m] of [['weapon', W], ['armor', A], ['trinket', T]]) if (Array.isArray(s[kind])) s[kind] = [...new Set(s[kind].map(x => m[x] || x))];
  },
};
if (typeof window !== 'undefined') window.Gear111 = Gear111;

// ---------- 拿掉重複的裝備 ----------
(function () {
  const hide = (T, id) => { if (T && T[id]) { T[id].gone111 = true; Object.defineProperty(T, id, { value: T[id], enumerable: false, configurable: true, writable: true }); } };
  for (const id in GEAR111.GONE.w) hide(typeof WEAPONS !== 'undefined' ? WEAPONS : null, id);
  for (const id in GEAR111.GONE.a) hide(typeof ARMORS !== 'undefined' ? ARMORS : null, id);
  for (const id in GEAR111.GONE.t) hide(typeof TRINKETS !== 'undefined' ? TRINKETS : null, id);
  if (typeof WEAPON_SHOP !== 'undefined') for (const t in WEAPON_SHOP) WEAPON_SHOP[t] = WEAPON_SHOP[t].filter(id => !Gear111.gone('w', id));

  // 再發到手上時換成保留的那件
  if (typeof Armory !== 'undefined' && Armory.give) {
    const g0 = Armory.give;
    Armory.give = function (w) { const a = [].slice.call(arguments); a[0] = Gear111.alias('w', w); return g0.apply(this, a); };
  }
  if (typeof Armor !== 'undefined' && Armor.give) {
    const g0 = Armor.give;
    Armor.give = function (id) { const a = [].slice.call(arguments); a[0] = Gear111.alias('a', id); return g0.apply(this, a); };
  }
  if (typeof Gear !== 'undefined' && Gear.give) {
    const g0 = Gear.give;
    Gear.give = function (kind, id) {
      const a = [].slice.call(arguments);
      a[1] = kind === 'weapon' ? Gear111.alias('w', id) : kind === 'armor' ? Gear111.alias('a', id) : (typeof ARMORS !== 'undefined' && ARMORS[id] && !TRINKETS[id]) ? Gear111.alias('a', id) : Gear111.alias('t', id);
      return g0.apply(this, a);
    };
  }
  // 讀檔
  if (typeof State !== 'undefined' && State.migrate) {
    const mg0 = State.migrate;
    State.migrate = function (g) { const out = mg0.apply(this, arguments); try { Gear111.fix(out || g); } catch (e) { if (typeof console !== 'undefined') console.warn('v111gear', e); } return out; };
  }
  // 通關紀錄
  if (typeof Cycle !== 'undefined' && Cycle.onApplyRec) {
    Cycle.onApplyRec(function (rec) {
      const c = rec && rec.carry;
      if (c) { const W = GEAR111.GONE.w, A = GEAR111.GONE.a; if (Array.isArray(c.gear)) c.gear = c.gear.map(x => W[x] || x); if (Array.isArray(c.armors)) c.armors = c.armors.map(x => A[x] || x); }
      return rec;
    }, 'v111gear.js');
  }
})();

// ---------- 冶煉才有的新裝備 ----------
(function () {
  if (typeof WEAPONS === 'undefined' || typeof TRINKETS === 'undefined') return;
  const put = (T, k, src) => {
    if (!T) return;
    for (const id in src) {
      const d = Object.assign({}, src[id], { id, unique: true, craft111: true });
      delete d.icon;
      T[id] = d;
      if (typeof EL56 !== 'undefined' && d.el) { if (k === 'w' && EL56.WEAPON) EL56.WEAPON[id] = d.el; if (k === 'a' && EL56.ARMOR) EL56.ARMOR[id] = d.el; }
    }
  };
  put(WEAPONS, 'w', GEAR111.W);
  put(typeof ARMORS !== 'undefined' ? ARMORS : null, 'a', GEAR111.A);
  put(TRINKETS, 't', GEAR111.T);
  // 圖示：借舊圖換顏色（沒有寫的照種類自動畫）
  if (typeof Icon51 !== 'undefined' && Icon51.WEAP && Icon51.TRINK) {
    const cl = (T, base, pal) => { const s = T[base]; return s ? [s[0], Object.assign({}, s[1] || {}, pal)].concat(s.slice(2)) : null; };
    for (const id in GEAR111.W) { const ic = GEAR111.W[id].icon; if (ic) { const s = cl(Icon51.WEAP, ic[0], ic[1]); if (s) Icon51.WEAP[id] = s; } }
    for (const id in GEAR111.T) { const ic = GEAR111.T[id].icon; if (ic) { const s = cl(Icon51.TRINK, ic[0], ic[1]); if (s) Icon51.TRINK[id] = s; } }
  }
  // 隨機抽裝備的地方都跳過（只能冶煉）
  const repick = (T, tier, ok) => { const L = Object.values(T).filter(d => d.tier === tier && !d.e105 && !d.craft111 && ok(d)); return L.length ? U.pick(L).id : null; };
  const wrapPick = (obj, T, ok) => {
    if (!obj || !obj.pick || !T) return;
    const p0 = obj.pick;
    obj.pick = function (tier) { const id = p0.apply(this, arguments); return id && T[id] && T[id].craft111 ? repick(T, tier, ok) : id; };
  };
  wrapPick(typeof Armory !== 'undefined' ? Armory : null, WEAPONS, d => !d.only && !d.arenaOnly);
  wrapPick(typeof Gear !== 'undefined' ? Gear : null, TRINKETS, d => !d.only && !d.arenaOnly && !d.sig && !d.curioOnly);
  wrapPick(typeof Armor !== 'undefined' ? Armor : null, typeof ARMORS !== 'undefined' ? ARMORS : null, () => true);
  if (typeof Loot52 !== 'undefined' && Loot52.pool) {
    const p0 = Loot52.pool;
    Loot52.pool = function () { const L = p0.apply(this, arguments); return Array.isArray(L) ? L.filter(d => !(d && d.craft111)) : L; };
  }
})();
