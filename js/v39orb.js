// ============================================================
//  v39 聚魄寶珠（魄的去處・換物）
//  ・用 100 個魄換一顆；在「魄的去處」裡捏碎，打倒過的祕境頭目都會回到原來的地方
//  ・重現的頭目打倒之後照常掉戰利品、魄、經驗；第一次打倒時的劇情獎賞、必掉的裝備、法寶不會再給
//  ・不會重現的：燕無歸心結裡的劍心魔、最終主線的砂之頭目與碎歲（跟劇情綁在一起）
//  （載入順序：… → v39ui → v39orb）
// ============================================================
const ORB39 = {
  cost: 100,
  name: '聚魄寶珠',
  icon: '🔮',
  skip: ['yandemon', 'shazuo', 'shaci', 'shalai', 'sisui'],
};

const Orb39 = {
  _ids: null,
  // 會重現的頭目：有固定頭目事件的那些
  ids() {
    if (Orb39._ids) return Orb39._ids;
    const out = [];
    for (const k in EX_EVENTS) { const e = EX_EVENTS[k]; if (e && e.boss && ENEMIES[e.boss] && !ORB39.skip.includes(e.boss) && !out.includes(e.boss)) out.push(e.boss); }
    return (Orb39._ids = out);
  },
  st() { G.dungeon.revived = G.dungeon.revived || {}; return G.dungeon.revived; },
  on(id) { return !!(typeof G !== 'undefined' && G && G.dungeon && G.dungeon.revived && G.dungeon.revived[id]); },
  n() { return (G && G.orb39) || 0; },
  give(n = 1) { G.orb39 = Orb39.n() + n; },
  beaten() { return Orb39.ids().filter(id => G.dungeon && G.dungeon.bosses[id]); },
  targets() { return Orb39.beaten().filter(id => !Orb39.on(id)); },
  live() { return Orb39.ids().filter(id => Orb39.on(id)); },
  // 頭目在哪個祕境
  where(id) {
    if (typeof DUNGEONS === 'undefined') return '';
    for (const ak in DUNGEONS) for (const f of DUNGEONS[ak].floors || []) for (const ev of Object.values(f.special || {})) if (EX_EVENTS[ev] && EX_EVENTS[ev].boss === id) return DUNGEONS[ak].name || '';
    return '';
  },
  use() {
    if (!Orb39.n()) return { ok: false, msg: `沒有${ORB39.name}` };
    const L = Orb39.targets();
    if (!L.length) return { ok: false, msg: '沒有可以喚回的頭目' };
    G.orb39--;
    const s = Orb39.st(); L.forEach(id => { s[id] = true; });
    return { ok: true, msg: `寶珠碎成一陣青煙，散進了夜色裡——${L.map(id => ENEMIES[id].name).join('、')}又回到了祕境深處。` };
  },
  html() {
    if (!G || (!Orb39.n() && !Orb39.live().length)) return '';
    const T = Orb39.targets(), live = Orb39.live();
    const list = live.length ? `<p class="hint">還在祕境裡的：${live.map(id => { const w = Orb39.where(id); return `${ENEMIES[id].name}${w ? `（${w}）` : ''}`; }).join('、')}</p>` : '';
    return `<div class="po-sec"><h3>${ORB39.icon} ${ORB39.name} <small>持有 ${Orb39.n()} 顆</small></h3><p class="hint">捏碎之後，打倒過的祕境頭目會回到原來的地方。</p>${list}<button class="btn small" data-act="orbUse39" ${Orb39.n() && T.length ? '' : 'disabled'}>使用</button></div>`;
  },
};

(function () {
  if (typeof PO_SHOP !== 'undefined') {
    PO_SHOP.goods.push({ id: 'orb39', cost: ORB39.cost, name: () => ORB39.name, icon: ORB39.icon, ok: () => typeof G !== 'undefined' && G && G.dungeon && Orb39.beaten().length > 0, give: () => Orb39.give(1) });
  }
  if (typeof EX_EVENTS === 'undefined' || typeof Explore === 'undefined') return;
  // 頭目事件：重現的頭目也會出來
  for (const k in EX_EVENTS) {
    const e = EX_EVENTS[k];
    if (!e || !e.boss || ORB39.skip.includes(e.boss)) continue;
    const c0 = e.cond, id = e.boss;
    e.cond = function (x) { return (c0 ? c0.apply(this, arguments) : true) || Orb39.on(id); };
  }
  // 重現的頭目被打倒：不再給第一次的劇情獎賞
  const w0 = Explore.win;
  Explore.win = function () {
    const r = Explore.run, b = r && r.battle;
    if (!b || !b.boss || r.arena || !Orb39.on(b.id) || !G.dungeon.bosses[b.id]) return w0.apply(this, arguments);
    const d = ENEMIES[b.id], rw = d.reward;
    delete G.dungeon.revived[b.id];
    d.reward = null;
    try { return w0.apply(this, arguments); } finally { d.reward = rw; }
  };
})();

if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined' || typeof PoShop === 'undefined') return;
  const h0 = PoShop.html;
  PoShop.html = function () {
    const h = h0.apply(this, arguments), x = Orb39.html(), mk = '<div class="po-sec"><h3>💪';
    if (!x) return h;
    const i = h.indexOf(mk);
    return i >= 0 ? h.slice(0, i) + x + h.slice(i) : h + x;
  };
  const act0 = UI.act;
  UI.act = function (a) {
    if (a === 'orbUse39') {
      const r = Orb39.use();
      UI.toast(r.msg, r.ok ? 'good' : '');
      PoShop.open();
      if (UI.renderTop) UI.renderTop();
      return;
    }
    return act0.apply(this, arguments);
  };
});
