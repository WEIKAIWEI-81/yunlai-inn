// ============================================================
//  v102：技能倍率和隱藏頭目的調整（2026-12-14，使用者看完鑰匙版完整測試後的決定）
//  ・劍無歸：萬劍歸宗、無名一劍的倍率各 +0.05（萬劍歸宗「只剩一個敵人時」的倍率也 +0.05）
//  ・玄塵：五雷正法、天罡雷陣的倍率改回 v97 的 1.3、0.85（寫在 v97skill.js），對殭屍、對鬼魅的加成各 -0.1
//  ・蘇嵐：青嵐劍訣從「必定會心」改成一半機會會心（crit: 0.5；explore.js、skills.js 認得數字）
//  ・完整測試裡沒上場過的戰鬥系夥伴，攻擊招式的倍率各 +0.1：
//    海老大、墨羽、鐵山、沈硯、血手廚魔、瑤光、鍾晚（鍾晚的報平安是補血，不算）
//  ・三周目的十一隻隱藏頭目：生命、攻擊、防禦再 ×1.3225（v103 先從 1.05 改成 1.15，量過以後再 ×1.15）
//    破陣鬼將、沉淵古鯨只再 ×1.1（×1.265）；九霄鸞鳥維持 ×1.15，生命和攻擊再降 3%（×1.1155）
//    生命、攻擊乘進 LV97.TUNE 第三輪那一格，防禦開打時乘（BOSS102.mul）
//  ・倍率改了，說明裡對應的「×N」跟著換（用 SK97.swap）；別的說明文字寫在 TXT
//  ・原本的數值留在 s.sk102，方便對照
//  （載入順序：放在 v97skill、v97boss、v101boss 之後）
// ============================================================
const SK102 = {
  // 加多少：'夥伴代號|技能名' → { 欄位: 加的量 }
  ADD: {
    'yan|萬劍歸宗': { mul: 0.05, converge: 0.05 },
    'yan|無名一劍': { mul: 0.05 },
    'xuan|五雷正法': { 'vs.undead': -0.1, 'vs.ghost': -0.1 },   // v112：鬼魅精怪拆開，玄塵只剋鬼魅（以前是 vs.spirit）
    'xuan|天罡雷陣': { 'vs.undead': -0.1, 'vs.ghost': -0.1 },
    'hailao|左右開弓': { mul: 0.1 },
    'hailao|翻江倒海': { mul: 0.1 },
    'moyu|毒萃箭': { mul: 0.1 },
    'moyu|連珠箭雨': { mul: 0.1 },
    'shan|崩山拳': { mul: 0.1 },
    'shenyan|鐵尺鎖拿': { mul: 0.1 },
    'xueshou|血手印': { mul: 0.1 },
    'xueshou|紅麴潑墨': { mul: 0.1 },
    'yaoguang|北斗落星': { mul: 0.1 },
    'yaoguang|星河倒懸': { mul: 0.1 },
    'zhongwan|晨鐘': { mul: 0.1 },
  },
  // 直接設成這個值
  SET: {
    'qing|青嵐劍訣': { crit: 0.5 },
  },
  // 其他要換的說明文字 [[舊, 新], ...]
  TXT: {
    'xuan|五雷正法': [['對殭屍再 ×1.6、對鬼魅再 ×1.3', '對殭屍再 ×1.5、對鬼魅再 ×1.2']],
    'xuan|天罡雷陣': [['對殭屍再 ×1.5、對鬼魅再 ×1.25', '對殭屍再 ×1.4、對鬼魅再 ×1.15']],
    'qing|青嵐劍訣': [['必定命中、必定會心', '必定命中，常常打出會心']],
  },
  r3(v) { return Math.round(v * 1000) / 1000; },
  apply() {
    if (typeof CHAR_SKILLS === 'undefined' || typeof SK97 === 'undefined') return 0;
    let n = 0;
    for (const key of new Set([...Object.keys(SK102.ADD), ...Object.keys(SK102.SET), ...Object.keys(SK102.TXT)])) {
      const [id, name] = key.split('|');
      const s = SK97.find(id, name);
      if (!s || s.sk102) continue;
      s.sk102 = {};
      const row = typeof DESC75 !== 'undefined' ? DESC75[key] : null;
      const fix = (f) => { if (row) { row[0] = f(row[0]); row[1] = f(row[1]); } if (typeof s.desc === 'string') s.desc = f(s.desc); };
      const change = (path, v) => {
        const o = SK97.get(s, path);
        s.sk102[path] = o;
        SK97.put(s, path, v);
        if ((path === 'mul' || path === 'converge') && typeof o === 'number' && typeof v === 'number') fix(t => SK97.swap(t, o, v));
      };
      const add = SK102.ADD[key] || {};
      for (const path in add) { const o = SK97.get(s, path); if (typeof o === 'number') change(path, SK102.r3(o + add[path])); }
      const set = SK102.SET[key] || {};
      for (const path in set) change(path, set[path]);
      for (const [a, b] of (SK102.TXT[key] || [])) fix(t => (typeof t === 'string' ? t.split(a).join(b) : t));
      n++;
    }
    if (typeof Desc75 !== 'undefined' && Desc75.apply) Desc75.apply();
    return n;
  },
};
SK102.apply();
// SK97 在 load 之後 10ms 會替晚補上的技能再套一次，這裡排在它後面（已經改過的會跳過）
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => { try { SK102.apply(); } catch (e) { console.error(e); } }, 30));

// ---------- 三周目的隱藏頭目再強一點 ----------
const BOSS102 = {
  UP: 1.3225,   // v103：原本 1.05 → 1.15 → 再 ×1.15（使用者決定）
  // 個別頭目另外的倍率（使用者決定）：×1.15 時破陣鬼將勝率 83%、沉淵古鯨 88%，只再 ×1.1；九霄鸞鳥 40%，維持 1.15，生命和攻擊再降 3%
  EACH: {
    wargeneral: { hp: 1.265, atk: 1.265, def: 1.265 },
    deepwhale: { hp: 1.265, atk: 1.265, def: 1.265 },
    luanbird: { hp: 1.1155, atk: 1.1155, def: 1.15 },
  },
  mul(id, k) { const e = BOSS102.EACH[id]; return e && Number.isFinite(e[k]) ? e[k] : BOSS102.UP; },
  LIST: ['emberwyrm', 'ferrylord', 'frostfox', 'tianshu', 'skyblade', 'meteorhound', 'wargeneral', 'luanbird', 'deepwhale', 'wuxiang', 'bellsoul'],
  on(id) { return BOSS102.LIST.includes(id); },
};
(function () {
  if (typeof LV97 === 'undefined' || !LV97.TUNE) return;
  // 生命、攻擊：乘進 TUNE 第三輪那一格（第四輪以後也用這一格）
  for (const id of BOSS102.LIST) {
    const T = LV97.TUNE[id] || (LV97.TUNE[id] = {});
    const v = T[3] || [1, 1];
    T[3] = [SK102.r3(v[0] * BOSS102.mul(id, 'hp')), SK102.r3(v[1] * BOSS102.mul(id, 'atk'))];
  }
  // 防禦：開打時乘（每場只乘一次，比武不算）
  if (typeof Explore === 'undefined' || !Explore.passiveAuras) return;
  const pa0 = Explore.passiveAuras;
  Explore.passiveAuras = function (b) {
    try {
      const r = Explore.run;
      if (b && b.boss && !b._d102 && BOSS102.on(b.id) && r && !r.arena && !(b.d && b.d.arena)) {
        b._d102 = true;
        if (Number.isFinite(b.def)) b.def *= BOSS102.mul(b.id, 'def');
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v102tune', e); }
    return pa0.apply(this, arguments);
  };
})();
