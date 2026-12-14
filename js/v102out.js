// ============================================================
//  v102：外出和圖鑑的三個改動（2026-12-14）
//  ・體力藥（行軍散、健步丸、神行丹）可以帶出門：算在出門帶的五種藥裡，探索時在道具欄吃，全隊體力回復
//    （包 Pot100.carryable、Bag39.items；吃的方式照 v48gear 的 Bag39.use，夜晚的「服丹」照舊能吃）
//  ・新法寶「不眠心核」：二周目起偃甲巨像第一次倒下時拿到，夜間探索可行動次數 +2（最晚回來的時刻往後一個時辰）
//    （FABAO.bumian；包 State.outEnd、Fabao.give；一周目打倒不給；正在外面時拿到，這一趟就多兩次）
//    v103 改過：原本叫「不歸香爐」、冥河擺渡人給（FABAO.bugui，沒有發佈過），使用者改成偃甲巨像、二周目才給
//    圖示 f38:bumian 用 v51 的畫法另外畫一顆齒輪圈裡的晶核
//  ・圖鑑：還沒遇過的妖物、異種點開，也寫出沒的地方（包 Bestiary.detail）
//    一周目不寫二周目才開的祕境、三周目以前不寫三周目的樓層；祕境裡一隻都沒遇過時只寫「？？？（祕境）」
//  （載入順序：放在 v25balance、v48gear、v86elite、v100pot、v101key 之後）
// ============================================================

// ---------- 體力藥可以帶出門 ----------
(function () {
  if (typeof Pot100 === 'undefined' || typeof POTIONS === 'undefined' || typeof POT100 === 'undefined') return;
  const isSta = (k) => !!(POTIONS[k] && POTIONS[k].sta100);
  const c0 = Pot100.carryable;
  Pot100.carryable = function (k) { return isSta(k) || c0.apply(this, arguments); };
  for (const k in POT100.sta) if (POTIONS[k]) POTIONS[k].desc = `體力 +${POT100.sta[k].sta}（夜晚、外出都能吃）`;
  // v100pot 把體力藥從探索的道具欄拿掉，這裡放回去（沒帶的藥出門時已經收起來，數量是 0，不會出現）
  if (typeof Bag39 !== 'undefined' && Bag39.items) {
    const it0 = Bag39.items;
    Bag39.items = function (r) {
      const L = it0.apply(this, arguments);
      try {
        const rr = r || (typeof Explore !== 'undefined' && Explore.run);
        if (Array.isArray(L) && rr && !rr.arena && G && G.potions) {
          for (const k in POT100.sta) if ((G.potions[k] || 0) > 0 && !L.some(x => x && x.pk === k)) L.push({ k: 'p:' + k, pk: k });
        }
      } catch (e) { if (typeof console !== 'undefined') console.warn('v102out', e); }
      return L;
    };
  }
})();

// ---------- 法寶「不眠心核」（v103：原本叫不歸香爐、冥河擺渡人給；改成二周目起偃甲巨像給） ----------
(function () {
  if (typeof FABAO === 'undefined' || typeof Fabao === 'undefined') return;
  if (!FABAO.bumian) FABAO.bumian = {
    name: '不眠心核', icon: '核', boss: 'colossus', effect: '夜間探索可行動次數 +2',
    desc: '藏在偃甲巨像胸口最深處的一顆小心核，一直嗡嗡地轉，從來沒停過。帶在身上，人也跟著睡不著，走到半夜還是很有精神。',
  };
  // 二周目起才給：那時夥伴多了，晚上就算不休息，早上也有人顧店（使用者 2026-12-14 決定）
  const cyc = () => (typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : ((typeof G !== 'undefined' && G && G.cycle) || 1));
  // 最晚回來的時刻往後 60 分鐘（每次行動 30 分鐘，等於多兩次）
  if (typeof State !== 'undefined' && State.outEnd) {
    const oe0 = State.outEnd;
    State.outEnd = function () { const v = oe0.apply(this, arguments); return Fabao.has('bumian') ? v + 60 : v; };
  }
  const give0 = Fabao.give;
  Fabao.give = function (k) {
    if (k === 'bumian' && cyc() < 2) return false;      // 一周目打倒偃甲巨像不給（v25balance 的 sync、Explore.win 都經過這裡）
    const out = give0.apply(this, arguments);
    try {
      // 正在外面時拿到：這一趟就多兩次
      const r = typeof Explore !== 'undefined' && Explore.run;
      if (out && k === 'bumian' && r && !r.arena && !r.over && Number.isFinite(r.maxSlots)) {
        r.maxSlots += 2;
        if (!Explore.headless && Explore.render) Explore.render();
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v102out', e); }
    return out;
  };
  // 圖示：銅色齒輪圈裡一顆發青光的晶核（v51 的 24×24 畫法）
  if (typeof ICON38 !== 'undefined' && !ICON38['f38:bumian']) {
    if (typeof Icon51 !== 'undefined' && Icon51.renderSpec) {
      const spec = [(P) => {
        P.r(10.4, 1.4, 3.2, 3, 'a').r(10.4, 19.6, 3.2, 3, 'a').r(1.4, 10.4, 3, 3.2, 'a').r(19.6, 10.4, 3, 3.2, 'a');
        P.r(4, 4, 3, 3, 'a').r(17, 4, 3, 3, 'a').r(4, 17, 3, 3, 'a').r(17, 17, 3, 3, 'a');
        P.e(12, 12, 8.8, 8.8, 'a');
        P.e(12, 12, 6.2, 6.2, 'b');
        P.t(12, 5.6, 7.6, 12, 16.4, 12, 'c').t(7.6, 12, 16.4, 12, 12, 18.4, 'C');
        P.l(11.2, 7.6, 9.2, 11, 'w', 1).l(13.2, 13.4, 14.4, 12.2, 'e', 1);
      }, { a: '#b8863a', b: '#3a2a20' }, Icon51.fxGlint([[18, 3], [5, 19]], '#c8fbff')];
      ICON38['f38:bumian'] = { canvas: () => Icon51.renderSpec(spec, 16) };
    } else if (ICON38['f38:xugeng']) ICON38['f38:bumian'] = ICON38['f38:xugeng'];
  }
})();

// ---------- 圖鑑：還沒遇過的也寫出沒地點 ----------
const Where102 = {
  cyc() { return typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : ((typeof G !== 'undefined' && G && G.cycle) || 1); },
  // 這座祕境有沒有遇過任何一隻（跟圖鑑分區標題「？？？（祕境）」的判斷一樣）
  metArea(a) { return Bestiary.ids().some(id => Bestiary.areaOf(id) === a && Bestiary.get(id)); },
  // el：異種
  rows(id, el) {
    const c = Where102.cyc(), out = [], seen = new Set();
    for (const w of Bestiary.where(id) || []) {
      const A = w && typeof DUNGEONS !== 'undefined' ? DUNGEONS[w.area] : null;
      if (!A) continue;
      if (c < 2 && typeof NG_AREAS !== 'undefined' && NG_AREAS.includes(w.area)) continue;
      const f = (A.floors || []).find(x => x && x.id === w.floor);
      if (f && f.c3 && c < 3) continue;
      const hide = A.secret && !Where102.metArea(w.area);
      const txt = hide ? '？？？（祕境）' : w.name;   // v103：圖鑑不寫等級
      if (seen.has(txt)) continue;
      seen.add(txt);
      out.push(txt);
    }
    return out;
  },
};
(function () {
  if (typeof Bestiary === 'undefined' || !Bestiary.detail) return;
  const d0 = Bestiary.detail;
  Bestiary.detail = function (id) {
    const h = d0.apply(this, arguments);
    try {
      if (typeof h !== 'string' || !id || h.indexOf('<b>出沒</b>') >= 0) return h;
      const el = typeof id === 'string' && id.indexOf('el:') === 0, key = el ? id.slice(3) : id;
      const E = typeof Elite86 !== 'undefined' ? Elite86 : null;
      if (el ? (E && E.met(key)) : Bestiary.get(key)) return h;
      const rows = Where102.rows(key, el);
      if (!rows.length) return h;
      const row = `<div class="bx-row"><b>出沒</b>${rows.join('、')}</div>`;
      return h.replace(/<p class="hint">還沒遇過這種(?:妖物|異種)。/, m => row + m);
    } catch (e) { if (typeof console !== 'undefined') console.warn('v102out', e); return h; }
  };
})();
