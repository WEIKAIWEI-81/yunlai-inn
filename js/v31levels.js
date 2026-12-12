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
  const ln0 = State.lvNeed;
  State.lvNeed = function (lv) { const n = ln0.call(State, lv); return lv >= MAX_LV_C2 ? Math.round(n * LV31.exp110) : n; };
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
