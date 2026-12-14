// ============================================================
//  v97：技能平衡，讓夥伴的強弱分布接近常態（2026-12-13 完整戰鬥平衡）
//  ・用 docs/戰鬥平衡-工具 的配對矩陣（頭目 × 周目，所有夥伴兩兩配對）算每位夥伴的戰力分，
//    最強的幾位調低、最弱的幾位調高，中間的不動
//  ・SET：'夥伴代號|技能名' → { 欄位: 新值 }；欄位可以寫成「fx69.hot」這種路徑（被動的數值）
//  ・倍率（mul、converge）改了，說明裡對應的「×N」自動跟著換
//  ・TXT：其他要換的說明文字 [[舊, 新], ...]，同時改技能的 desc 和 v75desc 的 DESC75 兩欄
//  ・原本的數值留在 s.sk97，方便對照
//  （載入順序：放在 v75desc、v56tune、v69fourth、v70skill 之後）
// ============================================================
const SK97 = {
  SET: {
    // 偏強：倍率調低
    // v101（2026-12-14）：胡九娘再弱一點點（原本 2.05、1.15）
    // 玄塵的五雷正法、天罡雷陣 v101 調成 1.25、0.8，v102 照使用者的意思改回 1.3、0.85（改成對殭屍、鬼魅弱一點，見 v102tune.js）
    'xuan|五雷正法': { mul: 1.3 },
    'xuan|天罡雷陣': { mul: 0.85 },
    'jiu|狐火': { mul: 1.95 },
    'jiu|狐火燎原': { mul: 1.1 },
    'tie|破甲錘': { mul: 1.35 },
    'tie|隕鐵開天錘': { mul: 1.1 },
    'tie|趁熱打鐵': { 'fx69.hot': 1.07 },
    'mo|符墨': { mul: 2.0 },
    'yan|萬劍歸宗': { mul: 1.7, converge: 2.5 },
    'yan|無名一劍': { mul: 3.0 },
    'miao|藤蔓纏繞': { mul: 1.2 },
    'shenyan|鐵尺鎖拿': { mul: 2.1 },
    // 治療型：回復量加大
    'sunpo|薑母茶': { base: 32, mul: 0.85 },
    'sunpo|陳年老茶': { 'fx69.tea.hp': 0.05 },
    'baizhi|銀針回春': { base: 34, mul: 0.9 },
    'baizhi|回魂針': { pct: 0.6 },
    'lian|藥膳': { base: 30, mul: 0.8 },
    'tiangu|桂花糖水': { base: 30, mul: 0.9 },
    'tiangu|及時糖水': { 'fx69.sweet.p': 0.65 },
    'haire|潮聲': { base: 30, mul: 0.8 },
    'haire|歸航燈': { 'fx69.lamp.p': 0.7 },
    'huiming|甘露齋湯': { base: 30, mul: 0.8 },
    'huiming|醍醐灌頂': { ward: 0.8 },
    // 中下段：倍率或加成調高
    'hongxiao|劍器舞': { amt: 0.3 },
    'hongxiao|旋袖': { amt: 0.3 },
    'xiaoqi|飛刀': { mul: 2.3 },
    'xiaoqi|漫天花雨': { mul: 3.6 },
    'aishan|彎刀旋舞': { mul: 1.9 },
    'laohuai|放蜂': { mul: 1.7 },
    'shan|崩山拳': { mul: 2.6 },
    'qiushui|漁叉': { mul: 2.4 },
    'qiushui|拋網': { mul: 1.25 },
    'jinling|金鈴快刀': { mul: 2.5 },
    'jinling|庖丁解牛': { mul: 2.4 },
    'xiefu|蒸汽過載': { mul: 2.3 },
    'ruyan|驚堂木': { mul: 1.7 },
  },
  TXT: {
    'tie|趁熱打鐵': [['+12%', '+7%']],
    'baizhi|回魂針': [['五成', '六成']],
    'huiming|醍醐灌頂': [['-15%', '-20%']],
    'hongxiao|劍器舞': [['+15%', '+30%']],
    'hongxiao|旋袖': [['+15%', '+30%']],
    'xiaoqi|漫天花雨': [['每次 ×0.7', '每次 ×0.9']],
  },
  get(o, path) { return path.split('.').reduce((a, k) => (a == null ? a : a[k]), o); },
  put(o, path, v) {
    const ks = path.split('.'), last = ks.pop();
    let a = o;
    for (const k of ks) { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; a = a[k]; }
    a[last] = v;
  },
  // 換掉說明裡第一個等於舊倍率的「×N」
  swap(text, o, n) {
    if (typeof text !== 'string') return text;
    const t = Number.isInteger(n) ? n.toFixed(1) : String(+n.toFixed(2));
    let done = false;
    return text.replace(/×(\d+(?:\.\d+)?)/g, (m, x) => (!done && Math.abs(parseFloat(x) - o) < 1e-9 ? (done = true, '×' + t) : m));
  },
  find(id, name) { return ((typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id] && CHAR_SKILLS[id].skills) || []).find(x => x.name === name); },
  apply() {
    if (typeof CHAR_SKILLS === 'undefined') return 0;
    let n = 0;
    for (const key of new Set([...Object.keys(SK97.SET), ...Object.keys(SK97.TXT)])) {
      const [id, name] = key.split('|');
      const s = SK97.find(id, name);
      if (!s || s.sk97) continue;
      s.sk97 = {};
      const row = typeof DESC75 !== 'undefined' ? DESC75[key] : null;
      const fix = (f) => { if (row) { row[0] = f(row[0]); row[1] = f(row[1]); } if (typeof s.desc === 'string') s.desc = f(s.desc); };
      const set = SK97.SET[key] || {};
      for (const path in set) {
        const o = SK97.get(s, path), v = set[path];
        s.sk97[path] = o;
        SK97.put(s, path, v);
        if ((path === 'mul' || path === 'converge') && typeof o === 'number' && typeof v === 'number') fix(t => SK97.swap(t, o, v));
      }
      for (const [a, b] of (SK97.TXT[key] || [])) fix(t => (typeof t === 'string' ? t.split(a).join(b) : t));
      n++;
    }
    if (typeof Desc75 !== 'undefined' && Desc75.apply) Desc75.apply();
    return n;
  },
};
SK97.apply();
// 有些技能等到 load 才補上，這裡再套一次（已經改過的會跳過），排在 v75desc 的 load 之前
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => { try { SK97.apply(); } catch (e) { console.error(e); } }, 10));
