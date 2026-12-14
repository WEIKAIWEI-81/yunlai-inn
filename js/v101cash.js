// ============================================================
//  v101：魄商店多一區「換銀兩」，1 魄換 50 文，不限次數（2026-12-14）
//  ・使用者決定多周目銀兩改回只帶一半（v39bal.js 的 BAL39.moneyCarry），魄用不完的時候可以換成錢
//  ・按鈕：換 1、10、100 個魄，或全部換掉；魄不夠的按鈕變灰
//  ・PoShop.cash(n) 做兌換，回傳提示文字；按鈕用 UI.onAct('po101Cash')
// ============================================================
const CASH101 = { rate: 50, steps: [1, 10, 100] };

(function () {
  if (typeof PoShop === 'undefined' || !PoShop.html || PoShop.html._c101) return;
  // 換 n 個魄（'all' = 全部）
  PoShop.cash = function (n) {
    const have = Math.floor(Soul.n());
    const k = n === 'all' ? have : Math.floor(+n);
    if (!(k > 0)) return '沒有魄可以換';
    if (have < k) return `魄不夠（要 ${k}）`;
    const got = k * CASH101.rate;
    G.po -= k;
    G.money = (G.money || 0) + got;
    return `用 ${k.toLocaleString()} 個魄換到 ${got.toLocaleString()} 文`;
  };
  const h0 = PoShop.html;
  PoShop.html = function () {
    const h = h0.apply(this, arguments);
    if (typeof h !== 'string') return h;
    const have = Math.floor(Soul.n()), R = CASH101.rate;
    const btn = (n, label) => {
      const k = n === 'all' ? have : n;
      return `<button class="btn small po-good po101" data-act="po101Cash" data-n="${n}" ${have < k || !(k > 0) ? 'disabled' : ''}>${label}<small>+${(k * R).toLocaleString()} 文</small></button>`;
    };
    const sec = `<div class="po-sec po101-sec"><h3>💰 換銀兩 <small>1 魄換 ${R} 文</small></h3><div class="po-goods">${CASH101.steps.map(n => btn(n, `${n} 魄`)).join('')}${btn('all', '全部')}</div></div>`;
    const at = h.indexOf('<div class="po-sec"><h3>💪');
    return at >= 0 ? h.slice(0, at) + sec + h.slice(at) : h + sec;
  };
  PoShop.html._c101 = true;
})();

if (typeof window !== 'undefined') window.addEventListener('load', function () {
  if (typeof UI === 'undefined' || !UI.onAct || typeof PoShop === 'undefined' || !PoShop.cash) return;
  UI.onAct('po101Cash', function (a, ds) {
    if (!G) return;
    const msg = PoShop.cash(ds.n === 'all' ? 'all' : +ds.n);
    if (msg) UI.toast(msg, /不夠|沒有/.test(msg) ? '' : 'good');
    PoShop.open();
    if (UI.renderTop) UI.renderTop();
  }, 'v101cash.js');
});
