// ============================================================
//  v103：荒山古墓重新排妖物，帶鑰匙的異種在頭目前兩張圖都會出現（2026-12-14）
//  ・荒山古墓拿掉白骨精兵、屍煞犬，剩下十種妖物照樓層平均排開（TOMB103.FLOORS）：
//    每一層兩種新的，再加上一層的第二種；等級從 18 平均往上到 52（一周目，二三周目照 v72 的表換算）
//    樓層的建議等級不動（18、25、32、40、48，殭屍王那一層 58）
//  ・白骨精兵、屍煞犬還留在 ENEMIES 裡，但改成列舉不到（不進圖鑑、萬象之卷也不算）：
//    白骨精兵的身體還借給三周目的忘川骨卒、望星枯骨畫圖（v88deep、v90mon 用 ENEMIES[ref88]），不能刪；
//    冥河擺渡人召喚的屍煞犬換成噬魂野犬（BOSS55.T.ferrylord.call）
//  ・帶鑰匙的異種（KEY101.CARRIER）在鎖住的那一層前面兩張圖都會出現：少的那一張補上牠，
//    等級照那一張圖原本最強的妖物（異種的等級本來就照樓層算）。三周目的底層要等 Heaven.sync 接上才補
//  （熔岩石魔 Lv40、炎魂 Lv37 改在 v99quarry.js，殭屍王 Lv60 改在 v38bal.js）
//  （載入順序：放在 v55boss、v72boss、v88deep、v89deep、v90mon、v101key 之後）
// ============================================================
const TOMB103 = {
  // 樓層 id → [妖物, 一周目等級]
  FLOORS: {
    g1: [['wisp', 18], ['wilddog', 22]],
    g2: [['vine', 25], ['owl', 29], ['wilddog', 25]],
    g3: [['zombie', 32], ['ghostfire', 36], ['owl', 32]],
    g4: [['wraith', 40], ['boneknight', 44], ['ghostfire', 40]],
    g5: [['tombguard', 48], ['zgeneral', 52], ['boneknight', 48]],
  },
  GONE: ['skeleton', 'ghoul'],
  CALL: { ferrylord: { from: 'ghoul', to: 'wilddog' } },
  added: [],   // 補上帶鑰匙異種的紀錄：'祕境/樓層 id/妖物'
};

(function () {
  if (typeof DUNGEONS === 'undefined' || typeof ENEMIES === 'undefined') return;
  const T = TOMB103, warn = (e) => { if (typeof console !== 'undefined') console.warn('v103tomb', e); };
  const idOf = (e) => (Array.isArray(e) ? e[0] : (e && e.id) || e);

  // ---------- 一、荒山古墓的妖物 ----------
  try {
    const A = DUNGEONS.tomb;
    for (const f of (A && A.floors) || []) {
      if (!f || f.c3 || !T.FLOORS[f.id] || f._t103) continue;
      f._t103 = true;
      f.enemies = T.FLOORS[f.id].map((e) => e.slice());
    }
  } catch (e) { warn(e); }

  // ---------- 二、拿掉的兩種：留著給別的妖物借身體，但列舉不到 ----------
  for (const id of T.GONE) {
    if (!Object.prototype.hasOwnProperty.call(ENEMIES, id)) continue;
    try { Object.defineProperty(ENEMIES, id, { value: ENEMIES[id], enumerable: false, configurable: true, writable: true }); } catch (e) { warn(e); }
  }
  if (typeof BOSS55 !== 'undefined' && BOSS55.T) {
    for (const b in T.CALL) {
      const t = BOSS55.T[b], c = T.CALL[b];
      if (!t) continue;
      for (const k of ['start', 'call']) if (Array.isArray(t[k])) t[k] = t[k].map((x) => (x === c.from ? c.to : x));
    }
  }

  // ---------- 三、帶鑰匙的異種：鎖住的那一層前面兩張圖都要有牠 ----------
  // KEY101.locks 會經過 Warp.bossOf，Warp 的函式又會先叫 Heaven.sync：用 busy 擋住繞回來的那一次
  let busy = false;
  T.ensure = function () {
    if (typeof KEY101 === 'undefined' || busy) return 0;
    busy = true;
    try { return T._ensure(); } finally { busy = false; }
  };
  T._ensure = function () {
    let n = 0;
    for (const a in KEY101.CARRIER) {
      const A = DUNGEONS[a];
      if (!A || !Array.isArray(A.floors)) continue;
      for (const L of KEY101.locks(a)) {
        for (const fi of [L.fi - 2, L.fi - 1]) {
          const f = A.floors[fi];
          if (!f || !Array.isArray(f.enemies) || !f.enemies.length || KEY101.bossOf(f)) continue;
          if (f.enemies.some((e) => idOf(e) === L.carrier)) continue;
          const lvs = f.enemies.map((e) => (Array.isArray(e) ? e[1] : ENEMIES[idOf(e)] && ENEMIES[idOf(e)].L)).filter(Number.isFinite);
          const lv = lvs.length ? Math.max.apply(null, lvs) : (Number.isFinite(f.lv) ? f.lv : (ENEMIES[L.carrier] && ENEMIES[L.carrier].L) || 1);
          f.enemies = f.enemies.concat([[L.carrier, lv]]);
          T.added.push(a + '/' + f.id + '/' + L.carrier);
          n++;
        }
      }
    }
    if (n && typeof Bestiary !== 'undefined') Bestiary._where = null;
    return n;
  };
  try { T.ensure(); } catch (e) { warn(e); }
  if (typeof Heaven !== 'undefined' && Heaven.sync) {
    // 三周目的樓層接上（或拿掉）的時候才需要再補一次
    const hs0 = Heaven.sync;
    let last = null;
    Heaven.sync = function () {
      const out = hs0.apply(this, arguments);
      if (Heaven.on !== last && !busy) { last = Heaven.on; try { T.ensure(); } catch (e) { warn(e); } }
      return out;
    };
  }
  if (typeof Bestiary !== 'undefined') Bestiary._where = null;
})();
