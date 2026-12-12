// ============================================================
//  v56：悟道丹（吃了得到經驗，讓夥伴升級快一點）
//  ・效果：服下的人得到「升一級所需」的經驗（畫面上寫「等級 +1」）；等級到頂的人不能吃
//  ・在夥計卡、夜裡的夥伴卡「生命」那一行的「服丹」打開，跟加生命上限的丹藥放在同一個視窗
//  ・來源（EXP56）：
//      頭目倒下（第一次或喚回再打都算）bossRate 的機會掉一顆
//      踢館：八、十、十一、十二月（季冬或御膳房總管）的對手各一顆；戰鬥系、經營系都算
//      節慶：元宵猜燈謎、重陽登高、臘八各一顆（每一輪各一次）
//      魄商店：50 魄一顆，每一輪最多換 4 顆
//      （一輪全部拿到大約 12 顆；第一版約 17 顆，減了三成）
//  ・經營經驗 ×EXP56.biz（讓不常外出的人也能慢慢升級）
//  ・arena.js、duel.js 結算時看 reward.pill
//  （載入順序：放在 v48gear、v52loot 之後）
// ============================================================
const EXP56 = {
  id: 'wudao',
  bossRate: 0.1,
  shop: { cost: 50, per: 4 },
  duel: { 8: 1, 10: 1, 11: 1, 12: 1 },   // 月份：顆數
  emperor: 1,
  biz: 1.08,                              // 經營經驗的倍率
};

const Exp56 = {
  have() { return (typeof G !== 'undefined' && G && G.potions && G.potions[EXP56.id]) || 0; },
  add(n) { G.potions = G.potions || {}; G.potions[EXP56.id] = (G.potions[EXP56.id] || 0) + n; },
  // 給 n 顆，回傳收穫文字
  give(n) { n = n || 1; Exp56.add(n); return `丹藥「${POTIONS[EXP56.id].name}」×${n}`; },
  full(id) { return State.lv(id) >= State.maxLv(); },
  // 吃一顆：回傳 { n, lv0, lv, sk }；不能吃回傳 null
  use(id) {
    const c = G.companions[id];
    if (!c || Exp56.have() < 1 || Exp56.full(id)) return null;
    const lv0 = State.lv(id), n = State.lvNeed(lv0);
    G.potions[EXP56.id] -= 1;
    State.gainExp(id, n);
    const lv = State.lv(id);
    const sk = typeof Skills !== 'undefined' && Skills.newAt ? Skills.newAt(id, lv0, lv) : [];
    return { n, lv0, lv, sk };
  },
  // 服丹視窗多一段
  section(id) {
    const p = POTIONS[EXP56.id], n = Exp56.have(), full = Exp56.full(id), c = G.companions[id];
    const lv = State.lv(id), pct = full ? 100 : Math.floor(((c && c.exp) || 0) / State.lvNeed(lv) * 100);
    const ic = typeof UI.potionIcon === 'function' ? UI.potionIcon(EXP56.id) : '';
    const badge = typeof Tier !== 'undefined' && Tier.badge ? Tier.badge(Tier.potion(EXP56.id)) : '';   // 這裡不放「↻ 會帶到下一輪」的記號
    return `<h3 class="exp56-h">經驗</h3>
      <p class="pill48-now">等級 <b>Lv ${lv}</b>　${full ? '已經到頂' : `經驗 <b>${pct}%</b>`}</p>
      <div class="shop-list pill48-list"><div class="shop-item potion-item pill48-row ${n ? '' : 'none'}">${ic}<div><b>${p.name}</b>${badge}<small>等級 +1・持有 ${n}</small></div>
        <button class="btn sm" data-act="exp56use" data-id="${id}" ${n > 0 && !full ? '' : 'disabled'}>${full ? '到頂' : '服用'}</button></div></div>`;
  },
};
if (typeof window !== 'undefined') window.Exp56 = Exp56;

// —— 丹藥本身 ——
if (typeof POTIONS !== 'undefined') POTIONS[EXP56.id] = { name: '悟道丹', tier: 3, exp56: true, desc: '一位夥伴的等級 +1' };

// —— 圖示：青玉色丹丸，中間一點金光 ——
(function () {
  if (typeof ICON38 === 'undefined' || typeof Icon51 === 'undefined' || !Icon51.renderSpec) return;
  const { star4, fxGlint, renderSpec } = Icon51;
  const spec = [(P) => {
    P.e(12, 12.8, 7.6, 7.6, 'a');
    P.e(12, 12.8, 5.2, 5.2, 'C', true);
    P.e(12, 12.8, 3.8, 3.8, 'a', true);
    star4(P, 12, 12.8, 3.4, 'y');
    P.d(7.6, 7.8, 'w', 2.2, 2.2);
  }, { a: '#62c8b8' }, fxGlint([[15, 1]], '#fff8c0')];
  ICON38['pot:' + EXP56.id] = { canvas: () => renderSpec(spec, 16) };
})();

// —— 踢館的獎勵 ——
(function () {
  if (typeof CHALLENGERS !== 'undefined') for (const m in EXP56.duel) { const ch = CHALLENGERS[m - 1]; if (ch && ch.reward) ch.reward.pill = EXP56.duel[m]; }
  if (typeof EMPEROR !== 'undefined' && EMPEROR.reward) EMPEROR.reward.pill = EXP56.emperor;
})();

// —— 經營經驗稍微多一點 ——
(function () {
  if (typeof State === 'undefined' || !State.bizXpMul || State.bizXpMul.exp56) return;
  const m0 = State.bizXpMul;
  State.bizXpMul = function () { return m0.apply(this, arguments) * EXP56.biz; };
  State.bizXpMul.exp56 = true;
})();

// —— 頭目倒下：有機會掉一顆 ——
(function () {
  if (typeof Armory === 'undefined' || !Armory.drop) return;
  const d0 = Armory.drop;
  Armory.drop = function (b) {
    const out = d0.apply(this, arguments);
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!b || !b.boss || !r || r.arena || Math.random() >= EXP56.bossRate) return out;
    return [out, Exp56.give(1).replace(/×1$/, '')].filter(Boolean).join('、');
  };
  if (typeof Bestiary !== 'undefined' && Bestiary.dropList) {
    const l0 = Bestiary.dropList;
    Bestiary.dropList = function (id) {
      const out = l0.apply(this, arguments);
      if (ENEMIES[id] && ENEMIES[id].boss && !out.some(x => x.k === 'p:' + EXP56.id)) {
        const at = out.findIndex(x => x.k === 'reward');
        out.splice(at < 0 ? out.length : at, 0, { k: 'p:' + EXP56.id, name: POTIONS[EXP56.id].name, rate: Math.round(EXP56.bossRate * 100) + '%' });
      }
      return out;
    };
  }
})();

// —— 魄商店 ——
(function () {
  if (typeof PO_SHOP === 'undefined' || PO_SHOP.goods.some(g => g.id === EXP56.id)) return;
  const at = PO_SHOP.goods.findIndex(g => g.id === 'pill');
  PO_SHOP.goods.splice(at < 0 ? PO_SHOP.goods.length : at, 0, {
    id: EXP56.id, cost: EXP56.shop.cost, per: EXP56.shop.per, name: () => POTIONS[EXP56.id].name,
    get icon() { return typeof I38 !== 'undefined' ? I38.img('pot:' + EXP56.id, 18, 'in38') : ''; },
    give: () => Exp56.add(1),
  });
})();

// —— 節慶（每一輪各一次） ——
(function () {
  if (typeof STORY_DAYS === 'undefined' || typeof State === 'undefined') return;
  const dayOf = (m, dd) => { for (let d = 1; d <= 120; d++) if (State.month(d) === m && State.dom(d) === dd) return d; return null; };
  const got = (n) => ['narr', `得到「悟道丹」×${n}（在夥伴卡上按「服丹」使用）`];
  const FEST = [
    { id: 'exp56_lantern', m: 1, d: 5, n: 1, lines: [
      ['narr', '元宵夜，鎮上的燈會掛滿了燈謎。藥鋪掌櫃在台上擺了頭獎，說誰猜中最後一題就歸誰。'],
      ['narr', '最後一題寫著「千里相逢」，打一個字。台下猜了一圈都不對。'],
      ['player', '千和里疊在一起……是「重」字吧？'],
      ['narr', '掌櫃一拍桌子，把頭獎遞了過來，是一顆用紅紙包著的丹藥。他說這是山上青崖觀託他代賣的悟道丹，練功的人吃了，進境會快一些。'],
    ] },
    { id: 'exp56_climb', m: 9, d: 9, n: 1, lines: [
      ['narr', '重陽這天，客棧的人照習俗上山登高。山頂的青崖觀每年這天都開門，讓登高的人進去歇腳喝茶。'],
      ['narr', '觀裡的老道士看你們身上帶著兵器，問了幾句外出打妖物的事，轉身從丹房拿了一顆丹藥出來。'],
      ['narr', '老道士說：「這是悟道丹。常常跟妖物交手的人，打過的仗都記在身上，吃了它，那些經驗會長得快一點。山下不太平，你們多保重。」'],
    ] },
    { id: 'exp56_laba', m: 12, d: 8, n: 1, lines: [
      ['narr', '臘八一早，青崖觀的小道童挑著擔子下山，給鎮上幾戶人家送臘八粥，客棧也有一罐。'],
      ['narr', '罐子底下壓著一個小紙包，裡面是一顆悟道丹。小道童說，師父交代過，今年在外頭辛苦的人要多送一份。'],
    ] },
  ];
  for (const f of FEST) {
    const D = dayOf(f.m, f.d); if (D == null) continue;
    STORY_DAYS.push({ id: f.id, day: D, until: D, lines: () => [...f.lines, got(f.n)], now: () => Exp56.add(f.n) });
  }
})();

// —— 服丹視窗、按鈕 ——
(function () {
  if (typeof window === 'undefined') return;
  window.addEventListener('load', () => {
    if (typeof Pill48 === 'undefined' || typeof UI === 'undefined') return;
    const any0 = Pill48.any;
    Pill48.any = function () { return any0.apply(this, arguments) || Exp56.have() > 0; };
    const m0 = Pill48.modal;
    Pill48.modal = function (id) {
      const um = UI.modal;
      UI.modal = function (html) {
        UI.modal = um;
        const add = Exp56.section(id);
        html += add;   // 視窗底部不放說明文字
        return um.apply(this, [html, ...[].slice.call(arguments, 1)]);
      };
      try { return m0.apply(this, arguments); } finally { UI.modal = um; }
    };
    const act0 = UI.act;
    UI.act = function (a, ds) {
      if (a === 'exp56use') {
        const res = Exp56.use(ds.id);
        if (res && UI.toast) {
          const nm = State.name(ds.id);
          const sk = res.sk.length ? `，學會「${res.sk.map(s => s.name).join('」「')}」` : '';
          UI.toast(res.lv > res.lv0 ? `${nm}服下「悟道丹」，升到 Lv ${res.lv}${sk}` : `${nm}服下「悟道丹」，經驗 +${res.n}`, 'good');
          try { State.saveNow(); } catch (e) { console.error(e); }
          try { UI.refreshView(); } catch (e) { console.error(e); }
        }
        Pill48.modal(ds.id);
        return;
      }
      return act0.apply(this, arguments);
    };
  });
})();
