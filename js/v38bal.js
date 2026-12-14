// ============================================================
//  v38 平衡：部分妖物與頭目調強
//  ・熔岩石魔：夜探組合、魄、配藥加進來之後，一周目大約第 20 天就打得贏；調回第 30 天左右
//  ・殭屍王：八月才打得到，那時隊伍早就遠超過牠的等級；天狼星獸太多組隊伍都能輕鬆打贏
//  ・狐仙古林（六月才開）、孤峰劍冢與摘星台的前兩層（名聲夠了才開）：開的時候怪都太弱
//  模擬器可以用 globalThis.__BAL 蓋掉（{ mul, lv, floorUp }）
// ============================================================
const BAL38 = {
  // 頭目／妖物：體力、攻擊倍率
  mul: { lavagolem: { hp: 1.25, atk: 1.1 }, blackfox: { hp: 1.1, atk: 1.05 } },
  // 頭目等級
  lv: { zombieking: 60, skywolf: 72 },   // v103：殭屍王 64 → 60（使用者決定）
  // 祕境樓層的等級往上調（數字＝每一層加幾級；陣列＝逐層）
  floorUp: { fox: 8, sword: [8, 8, 0], star: [8, 8, 0] },
};
(function () {
  const B = (typeof globalThis !== 'undefined' && globalThis.__BAL) ? Object.assign({}, BAL38, globalThis.__BAL) : BAL38;
  for (const id in B.mul) {
    const e = ENEMIES[id], m = B.mul[id]; if (!e) continue;
    if (m.hp) e.hp = +((e.hp || 1) * m.hp).toFixed(3);
    if (m.atk) e.atk = +((e.atk || 1) * m.atk).toFixed(3);
  }
  for (const id in B.lv) if (ENEMIES[id]) ENEMIES[id].L = B.lv[id];
  for (const a in B.floorUp) {
    const d = DUNGEONS[a]; if (!d) continue;
    d.floors.forEach((f, i) => {
      const k = Array.isArray(B.floorUp[a]) ? (B.floorUp[a][i] || 0) : B.floorUp[a];
      if (!k || f._lv38) return;
      f._lv38 = f.lv; f.lv += k;
      f.enemies = (f.enemies || []).map(e => Array.isArray(e) ? [e[0], e[1] + k].concat(e.slice(2)) : (ENEMIES[e] ? [e, ENEMIES[e].L + k] : e));
    });
  }
})();
