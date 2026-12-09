// ============================================================
//  v35：每一級的桌子
//   一級 雙人×3；二級 雙人×3＋四人×1；三級 雙人×3＋四人×3
//   四級 雙人×4＋四人×4；五級 再加六人長桌×2；六級 再加八人圓桌×2
//   四級起一半在二樓。每一項：[座位, x, y]（二樓的 x 不含 SCENE.F2）
// ============================================================
const TABLE_SETS = {
  1: { f1: [[2, 88, 72], [2, 136, 72], [2, 184, 72]] },
  2: { f1: [[2, 88, 72], [2, 136, 72], [2, 184, 72], [4, 136, 114]] },
  3: { f1: [[2, 88, 72], [2, 136, 72], [2, 184, 72], [4, 88, 114], [4, 136, 114], [4, 184, 114]] },
  4: { f1: [[2, 104, 72], [2, 168, 72], [4, 80, 108], [4, 192, 108]],
       f2: [[2, 150, 90], [2, 210, 90], [4, 130, 138], [4, 230, 138]] },
  5: { f1: [[2, 76, 72], [6, 136, 72], [2, 196, 72], [4, 84, 108], [4, 188, 108]],
       f2: [[2, 120, 92], [6, 180, 92], [2, 240, 92], [4, 140, 138], [4, 220, 138]] },
  6: { f1: [[2, 76, 72], [6, 136, 72], [2, 196, 72], [4, 80, 108], [6, 136, 108], [4, 192, 108]],
       f2: [[8, 135, 94], [8, 225, 94], [2, 100, 140], [4, 152, 140], [4, 208, 140], [2, 260, 140]] },
};

const Table35 = {
  list(lv) {
    const S = TABLE_SETS[Math.max(1, Math.min(6, lv || 1))];
    return [...S.f1.map(([s, x, y]) => ({ seats: s, x, y })), ...(S.f2 || []).map(([s, x, y]) => ({ seats: s, x: x + SCENE.F2, y }))];
  },
  // 六人長桌、八人圓桌的座位（腳底）；雙人、四人桌照舊
  seats(t) {
    const { x, y } = t;
    if (t.seats >= 8) return [{ x: x - 30, y: y + 2 }, { x: x + 30, y: y + 2 }, { x, y: y - 15 }, { x, y: y + 19 },
      { x: x - 19, y: y - 11 }, { x: x + 19, y: y - 11 }, { x: x - 21, y: y + 15 }, { x: x + 21, y: y + 15 }];
    if (t.seats >= 6) return [{ x: x - 26, y: y + 4 }, { x: x + 26, y: y + 4 }, { x: x - 10, y: y - 8 }, { x: x + 10, y: y - 8 },
      { x: x - 10, y: y + 15 }, { x: x + 10, y: y + 15 }];
    return null;
  },
  // 升級畫面用：雙人桌 3、四人桌 1…
  desc(seats) {
    const N = { 2: '雙人桌', 4: '四人桌', 6: '六人長桌', 8: '八人圓桌' };
    return Object.keys(N).map(Number).filter(k => seats.includes(k)).map(k => N[k] + ' ' + seats.filter(x => x === k).length).join('、');
  },
  // 桌椅佔的範圍（夜裡排位置用）：半寬、上緣、下緣
  ext(t) {
    if (t.seats >= 8) return { hw: 34, top: -18, bot: 21 };
    if (t.seats >= 6) return { hw: 30, top: -12, bot: 18 };
    if (t.seats >= 4) return { hw: 23, top: -12, bot: 18 };
    return { hw: 20, top: -7, bot: 11 };
  },
};

// 每一級的座位數、桌子位置都從 TABLE_SETS 來
for (let lv = 1; lv <= 6; lv++) if (INN_LEVELS[lv]) INN_LEVELS[lv].tables = Table35.list(lv).map(t => t.seats);
SCENE.slots = function (lv) { return Table35.list(lv).map(t => ({ x: t.x, y: t.y })); };

// 座位
if (typeof Sim !== 'undefined') {
  const sp0 = Sim.seatPos;
  Sim.seatPos = function (t, k) { const S = Table35.seats(t); return S ? S[Math.min(k, S.length - 1)] : sp0.call(this, t, k); };
  // 有六人、八人桌的時候，偶爾來一大群人
  const sp1 = Sim.spawnParty;
  Sim.spawnParty = function (type, size, opts = {}) {
    if (!size && !opts.lodger && (opts.intent || 'dine') === 'dine' && Array.isArray(this.tables)) {
      const big = Math.max(0, ...this.tables.map(t => t.seats));
      const r = Math.random();
      if (big >= 8 && r < 0.04) size = U.randInt(7, 8);
      else if (big >= 6 && r < 0.12) size = U.randInt(4, 6);
    }
    return sp1.call(this, type, size, opts);
  };
}

// 畫：六人長桌、八人圓桌（雙人、四人桌用原本的畫法）
if (typeof drawTable === 'function') {
  const dt0 = drawTable;
  drawTable = function (g, t) {
    if (!(t.seats >= 6)) return dt0(g, t);
    const { x, y, dirty } = t, lv = SCENE.lux || 1, red = lv >= 5;
    const S = Table35.seats(t);
    g.fillStyle = 'rgba(30,12,4,0.2)';
    if (t.seats >= 8) { g.fillRect(x - 18, y + 9, 36, 3); g.fillRect(x - 14, y + 12, 28, 1); }
    else { g.fillRect(x - 19, y + 7, 38, 3); g.fillRect(x - 17, y + 10, 34, 1); }
    g.fillStyle = red ? '#6a2a1a' : '#5a3820';
    for (const s of S) g.fillRect(s.x - 3, s.y - 2, 6, 4);   // 凳子
    if (t.seats >= 8) {
      const R = [11, 14, 16, 17, 18, 19, 19, 19, 19, 19, 18, 17, 16, 14, 11];
      innRows(g, x, y - 9, R, '#2a1a10');
      innRows(g, x, y - 8, R.slice(1, -1).map(v => v - 1), lv >= 6 ? '#2a6a6a' : '#b02a26');
      innRows(g, x, y - 7, [11, 13, 14, 15, 15, 15, 14, 13, 11], lv >= 6 ? '#3a8a84' : '#c83a30');
      g.fillStyle = '#e0b048'; g.fillRect(x - 18, y + 5, 36, 1);
      g.fillStyle = lv >= 6 ? '#1e4a50' : '#8a1a18'; g.fillRect(x - 17, y + 6, 34, 2);
      g.fillStyle = '#3a2418'; g.fillRect(x - 10, y + 8, 2, 3); g.fillRect(x + 8, y + 8, 2, 3);
      if (lv >= 6) { g.fillStyle = '#9ad8c8'; g.fillRect(x - 5, y - 3, 10, 1); g.fillRect(x - 4, y - 4, 4, 1); g.fillRect(x + 1, y - 5, 4, 1); g.fillRect(x - 6, y - 2, 1, 1); }
    } else {
      const w = 40;
      g.fillStyle = '#3a2418'; g.fillRect(x - w / 2, y - 6, w, 12);
      g.fillStyle = '#8a5e3c'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 9);
      g.fillStyle = '#a0704a'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 2);
      g.fillStyle = '#6e4a2e'; g.fillRect(x - w / 2 + 1, y + 3, w - 2, 1);
      g.fillStyle = '#3a2418'; g.fillRect(x - w / 2 + 1, y + 6, 2, 3); g.fillRect(x + w / 2 - 3, y + 6, 2, 3); g.fillRect(x - 1, y + 6, 2, 3);
      if (lv >= 4) {
        g.fillStyle = red ? '#b02a26' : '#f0e8d8'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 8);
        g.fillStyle = red ? '#8a1a18' : '#d8ccb4'; g.fillRect(x - w / 2 + 1, y + 3, w - 2, 3);
        g.fillStyle = red ? '#c83a30' : '#a8483a'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 2);
        if (red) { g.fillStyle = '#e0b048'; g.fillRect(x - w / 2 + 1, y + 3, w - 2, 1); g.fillRect(x - 2, y - 3, 4, 4); }
        else { g.fillStyle = '#a8483a'; g.fillRect(x - 2, y - 5, 4, 11); }
      }
    }
    if (dirty) {
      g.fillStyle = '#e8e0d0'; g.fillRect(x - 8, y - 3, 4, 3); g.fillRect(x + 3, y - 2, 4, 3); g.fillRect(x - 2, y + 1, 4, 2);
    }
  };
}
