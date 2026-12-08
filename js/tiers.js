// ============================================================
//  v21：道具的稀有階級——凡品・良品・珍品・稀世・傳說
//  ・職業道具、藥品、古玩、後悔寶物、縮地符、迴光果種子都有階級
//  ・周目繼承：「珍品」以上才會帶到下一輪（專屬寶物跟著劇情走，下一輪重新取得）
//  ・魄（含技能等級）與縮地符一定會繼承，在繼承畫面各自列一行
//  （載入順序：… → heaven → rivals → tiers → bellkeeper → achieve → ui → main）
// ============================================================

const TIERS = [null,
  { n: 1, name: '凡品', color: '#8a8478' },
  { n: 2, name: '良品', color: '#3f8a46' },
  { n: 3, name: '珍品', color: '#2f6fc0' },
  { n: 4, name: '稀世', color: '#8a3fc0' },
  { n: 5, name: '傳說', color: '#c8861a' },
];
const INHERIT_TIER = 3;   // 珍品以上會繼承
const POTION_TIER = { salve: 1, pill: 2, elixir: 4 };
const RELIC_TIER = { pill: 3, glass: 4, mirror: 5 };
const WARP_TIER = 3, SEED_TIER = 4;

const Tier = {
  tool(t) {
    const d = TOOLS[t]; if (!d) return 1;
    if (d.tier) return d.tier;
    if (d.unique) return 5;
    if (d.treasure || !d.price) return 4;
    return d.price > 1000 ? 3 : d.price > 500 ? 2 : 1;
  },
  potion(k) { return (POTIONS[k] && POTIONS[k].tier) || POTION_TIER[k] || 2; },
  curio(k) {
    const c = CURIOS[k]; if (!c) return 1;
    if (c.tier) return c.tier;
    if (c.unique) return 5;
    if (c.rare) return 4;
    return c.value > 450 ? 3 : c.value > 200 ? 2 : 1;
  },
  relic(k) { return RELIC_TIER[k] || 3; },
  // 會不會帶到下一輪
  keepTool(t) { return !!TOOLS[t] && !TOOLS[t].unique && Tier.tool(t) >= INHERIT_TIER; },
  keepPotion(k) { return Tier.potion(k) >= INHERIT_TIER; },
  keepCurio(k) { return !!CURIOS[k] && !CURIOS[k].unique && Tier.curio(k) >= INHERIT_TIER; },
  name(n) { return (TIERS[n] || TIERS[1]).name; },
  // 名稱前的小徽章；keep：附上「↻ 會繼承」
  badge(n, keep) {
    const T = TIERS[n] || TIERS[1];
    return `<span class="tier t${T.n}" title="${T.name}${n >= INHERIT_TIER ? '：珍品以上會帶到下一輪' : '：下一輪不會繼承'}">${T.name}</span>${keep ? '<span class="tier-keep" title="周目繼承時會帶到下一輪">↻</span>' : ''}`;
  },
  toolBadge(t) { return Tier.badge(Tier.tool(t), Tier.keepTool(t)); },
  potionBadge(k) { return Tier.badge(Tier.potion(k), Tier.keepPotion(k)); },
  curioBadge(k) { return Tier.badge(Tier.curio(k), Tier.keepCurio(k)); },
  // 繼承前後的統計（繼承畫面、客棧分頁用）
  split(carry) {
    const C = carry || {};
    const tools = (C.tools || []).filter(t => TOOLS[t]);
    return { keep: tools.filter(Tier.keepTool), drop: tools.filter(t => !Tier.keepTool(t)) };
  },
  // 依階級把記錄裡的道具篩掉（舊版通關紀錄也會篩）
  filterCarry(C) {
    if (!C) return C;
    C.tools = (C.tools || []).filter(Tier.keepTool);
    const pots = {}; for (const k in (C.potions || {})) if (C.potions[k] > 0 && Tier.keepPotion(k)) pots[k] = C.potions[k];
    C.potions = pots;
    C.curios = (C.curios || []).filter(Tier.keepCurio);
    return C;
  },
  // 現在持有、下一輪會帶走的東西
  keptNow() {
    if (typeof G === 'undefined' || !G) return null;
    const tools = (G.tools || []).filter(Tier.keepTool);
    const pots = Object.keys(G.potions || {}).filter(k => G.potions[k] > 0 && Tier.keepPotion(k)).map(k => `${POTIONS[k].name}×${G.potions[k]}`);
    const cur = (G.curios || []).filter(Tier.keepCurio);
    const rel = Object.keys(G.relics || {}).filter(k => G.relics[k] > 0).map(k => `${RELICS[k].name}×${G.relics[k]}`);
    return { tools, pots, cur, rel, warp: G.warp || 0, po: G.po || 0, seeds: Object.values(G.seeds || {}).reduce((s, n) => s + n, 0) };
  },
  keptHTML() {
    const k = Tier.keptNow(); if (!k) return '';
    const parts = [];
    if (k.tools.length) parts.push(`職業道具 ${k.tools.length} 件`);
    if (k.pots.length) parts.push(k.pots.join('、'));
    if (k.cur.length) parts.push(`古玩 ${k.cur.length} 件`);
    if (k.rel.length) parts.push(k.rel.join('、'));
    if (k.warp) parts.push(`縮地符 ×${k.warp}`);
    if (k.seeds) parts.push(`迴光果種子 ×${k.seeds}`);
    parts.push(`魄 ${k.po}（與技能等級）`);
    return `<p class="hint tier-hint">↻ 現在通關的話，會帶到下一輪：${parts.join('・')}。<br>道具分五個階級：${[1, 2, 3, 4, 5].map(n => Tier.badge(n)).join(' ')}；<b>珍品以上</b>才會繼承，專屬寶物跟著劇情走，下一輪重新取得。</p>`;
  },
};

// ---------- 周目繼承：只帶珍品以上；魄與縮地符各自一行 ----------
(function () {
  if (typeof INHERIT === 'undefined') return;
  const it = INHERIT.find(o => o.id === 'items');
  if (it) { it.name = '珍品以上的道具'; it.desc = '珍品、稀世、傳說階級的職業道具、藥品、古玩（專屬寶物跟著劇情走，下一輪重新取得），沒用完的後悔寶物與迴光果種子；凡品、良品不帶走'; }
  const at = INHERIT.findIndex(o => o.id === 'items');
  INHERIT.splice(at + 1, 0,
    { id: 'po', name: '魄與技能等級', desc: '沒用完的魄全部帶走，練過的技能等級（Lv1～5）也保留' },
    { id: 'warp', name: '縮地符', desc: '沒用完的縮地符全部帶走' });
  if (typeof Cycle === 'undefined') return;
  // 寫通關紀錄時先篩一次
  const rec0 = Cycle.recordClear;
  if (rec0) Cycle.recordClear = function () {
    const r = rec0.apply(this, arguments);
    if (r && r.carry) { Tier.filterCarry(r.carry); try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { } }
    return r;
  };
  // 開始新的一輪時再篩一次（v20 以前留下的紀錄也照新規則）
  const ap0 = Cycle.apply;
  Cycle.apply = function (g, rec) {
    if (rec && rec.carry) { rec = JSON.parse(JSON.stringify(rec)); Tier.filterCarry(rec.carry); }
    return ap0.call(this, g, rec);
  };
  const sum0 = Cycle.summaryHTML;
  Cycle.summaryHTML = function (rec) {
    const C = (rec && rec.carry) ? Tier.filterCarry(JSON.parse(JSON.stringify(rec.carry))) : {};
    let h = sum0.call(this, Object.assign({}, rec, { carry: C }));
    const nItems = `道具 ${(C.tools || []).length} 件・藥品 ${Object.values(C.potions || {}).reduce((s, n) => s + n, 0)} 個・古玩 ${(C.curios || []).length} 件・後悔寶物 ${Object.values(C.relics || {}).reduce((s, n) => s + n, 0)} 個`;
    const facts = { po: `魄 ${C.po || 0}・練過的技能 ${Object.values(C.skLv || {}).reduce((s, m) => s + Object.values(m).filter(v => v > 1).length, 0)} 個`, warp: `縮地符 ${C.warp || 0} 張` };
    h = h.replace(/(<b>✓ 珍品以上的道具<\/b><span class="ih-cost">)[^<]*(<\/span>)/, `$1${nItems}$2`);
    for (const id of ['po', 'warp']) {
      const o = INHERIT.find(x => x.id === id);
      h = h.replace(`<b>✓ ${o.name}</b><span class="ih-cost"></span>`, `<b>✓ ${o.name}</b><span class="ih-cost">${facts[id]}</span>`);
    }
    return h;
  };
})();
