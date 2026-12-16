// 用途：藥鋪每一格改成上面名字和說明、下面持有／價錢／「購買」（換掉 `Ops.potionShopHTML`），按購買跳出 －／＋ 選份數的視窗，超過今天剩的份數或銀兩不夠會寫原因（`Shop103`，買的時候照樣走 `buyPotion`）；圖鑑一律不寫等級（包 `Bestiary.detail`）。樣式在 css/v103.css（另外夥伴卡夠寬時技能排成一欄四列）
// ============================================================
//  v103：藥鋪的版面和買幾份的視窗、圖鑑不寫等級（2026-12-14）
//  ・藥鋪每一格：上面是名字、品級、說明，下面一列是持有（體力藥加今天剩幾份）、價錢和一個「購買」鈕
//    （換掉 Ops.potionShopHTML；擺哪些藥照 Ops.potionKeys，v100pot 拿掉今天沒進貨的體力藥那一段照舊）
//  ・按「購買」跳出視窗，用 －／＋ 選份數；想買的超過藥鋪今天剩的份數、或銀兩不夠時，下面寫出原因
//    （買的時候照樣走 buyPotion 這個動作，v100pot 扣體力藥存貨那一段照舊）
//  ・圖鑑一律不寫等級：出沒的地方後面的「Lv」、紀錄裡的「遇過最高 Lv」都拿掉（等級每一輪會變）
//  ・夥伴卡的技能：卡片夠寬、技能在右邊一欄時排成一欄四列，名字寫得完整；窄的時候照舊兩欄（css/v103.css）
//  （載入順序：放在 v25ops、v100pot、v102out 之後）
// ============================================================
const Shop103 = {
  id: null,
  n: 1,
  note: '',
  MAX: 99,
  kind(k) {
    const p = POTIONS[k] || {};
    if (typeof POT100 !== 'undefined' && POT100.lure === k) return '夜探';
    return p.qi ? '回氣' : (p.sta || p.sta100) ? '體力' : '傷藥';
  },
  // 藥鋪今天還有幾份（體力藥每天只進幾份；其他的不限）
  stock(k) {
    const p = POTIONS[k];
    if (p && p.sta100 && typeof Pot100 !== 'undefined' && Pot100.staStock) return Math.max(0, Pot100.staStock()[k] || 0);
    return Infinity;
  },
  have(k) { return (G.potions && G.potions[k]) || 0; },
  money() { return Math.max(0, Math.floor(G.money || 0)); },
  // 最多能買幾份，和擋住的原因
  cap(k) {
    const p = POTIONS[k], st = Shop103.stock(k), af = p && p.price > 0 ? Math.floor(Shop103.money() / p.price) : 0;
    if (st <= af && st <= Shop103.MAX) return { n: st, why: st > 0 ? `藥鋪今天只剩 ${st} 份。` : '藥鋪今天賣完了。' };
    if (af <= Shop103.MAX) return { n: af, why: af > 0 ? `銀兩只夠買 ${af} 份。` : '銀兩不夠。' };
    return { n: Shop103.MAX, why: `一次最多買 ${Shop103.MAX} 份。` };
  },
  cardHTML(k) {
    const p = POTIONS[k], st = Shop103.stock(k);
    const badge = typeof Tier !== 'undefined' && Tier.potionBadge ? Tier.potionBadge(k) : '';
    const left = `持有 ${Shop103.have(k)}${Number.isFinite(st) ? `・今天剩 ${st} 份` : ''}`;
    const can = st > 0;      // 銀兩不夠也能按，視窗裡會寫原因
    return `<div class="shop-item potion-item p103">${UI.potionIcon(k)}<div class="p103-main">
      <div class="p103-top"><b>${Shop103.kind(k)}・${U.esc(p.name)}</b>${badge}</div>
      <small class="p103-desc">${p.desc || ''}</small>
      <div class="p103-foot"><span class="p103-have">${left}</span><span class="p103-price">${p.price} 文</span><button class="btn sm p103-buy" data-act="shop103" data-id="${k}" ${can ? '' : 'disabled'}>購買</button></div>
    </div></div>`;
  },
  html() {
    const rows = Ops.potionKeys().filter((k) => POTIONS[k] && POTIONS[k].price).map(Shop103.cardHTML).join('');
    return `<h3 title="夜探、比武時，生命或真氣低於設定比例會自動服用">藥鋪</h3><div class="shop-list p103-list">${rows}</div>`;
  },
  // ---------- 買幾份的視窗 ----------
  bodyHTML() {
    const k = Shop103.id, p = POTIONS[k], c = Shop103.cap(k);
    Shop103.n = Math.max(1, Math.min(Shop103.n, Math.max(1, c.n)));
    const n = Shop103.n, cost = p.price * n, st = Shop103.stock(k), ok = c.n >= 1;
    const note = !ok ? c.why : Shop103.note;
    return `<div class="b49-head">${UI.potionIcon(k)}<div><b>${U.esc(p.name)}</b><small>${p.desc || ''}・持有 ${Shop103.have(k)}${Number.isFinite(st) ? `・今天剩 ${st} 份` : ''}</small></div></div>
      <div class="b49-step"><span>買幾份</span><button class="btn b49-pm" data-act="shop103n" data-d="-1" ${n <= 1 ? 'disabled' : ''} aria-label="少一份">－</button><b class="b49-n">${n}</b><button class="btn b49-pm" data-act="shop103n" data-d="1" ${ok ? '' : 'disabled'} aria-label="多一份">＋</button></div>
      ${note ? `<p class="b49-note bad p103-note">${note}</p>` : ''}
      <p class="b49-sum ${ok ? '' : 'bad'}">合計 <b>${cost}</b> 文<small>持有 ${Shop103.money()} 文</small></p>
      <button class="btn primary b49-go" data-act="shop103go" ${ok ? '' : 'disabled'}>${ok ? `買 ${n} 份` : '買不了'}</button>`;
  },
  open(k) {
    if (!POTIONS[k] || !POTIONS[k].price) return;
    Shop103.id = k; Shop103.n = 1; Shop103.note = '';
    UI.modal(`<h2>購買</h2><div class="b49 p103-pop">${Shop103.bodyHTML()}</div>`, [{ text: '返回' }], { cls: 'b49-modal' });
  },
  redraw() {
    const el = typeof document !== 'undefined' && document.querySelector('#modal .p103-pop');
    if (el) el.innerHTML = Shop103.bodyHTML(); else Shop103.open(Shop103.id);
  },
  step(d) {
    const c = Shop103.cap(Shop103.id), want = Shop103.n + (+d || 0);
    Shop103.note = '';
    if (want > c.n) Shop103.note = c.why;      // 超過能買的份數：不加，寫出原因
    Shop103.n = Math.max(1, Math.min(want, Math.max(1, c.n)));
    Shop103.redraw();
  },
  go() {
    const k = Shop103.id, n = Shop103.n, c = Shop103.cap(k);
    if (!k || n < 1 || n > c.n) { Shop103.note = c.why; Shop103.redraw(); return; }
    UI.closeModal();
    UI.act('buyPotion', { id: k, n: String(n) }, null);
  },
};

(function () {
  if (typeof Ops !== 'undefined' && Ops.potionShopHTML && typeof POTIONS !== 'undefined') {
    Ops.potionShopHTML = function () { return Shop103.html(); };
  }
  if (typeof UI !== 'undefined' && UI.onAct) {
    UI.onAct(['shop103', 'shop103n', 'shop103go'], function (a, ds, _el, next) {
      if (a === 'shop103') { Shop103.open(ds.id); return; }
      if (a === 'shop103n') { Shop103.step(ds.d); return; }
      if (a === 'shop103go') { Shop103.go(); return; }
      return next();
    }, 'v103ui.js');
  }

  // ---------- 圖鑑不寫等級 ----------
  if (typeof Bestiary !== 'undefined' && Bestiary.detail) {
    const d0 = Layers.below('Bestiary.detail', 'v103ui', Bestiary);
    Layers.add('Bestiary.detail', 'v103ui', function () {
      const h = d0.apply(this, arguments);
      if (typeof h !== 'string') return h;
      // 同一個地方有兩種等級的（例如同一層出現兩次），拿掉等級以後只留一個
      return h.replace(/<small>Lv \d+<\/small>/g, '').replace(/・遇過最高 Lv \d+/g, '')
        .replace(/(<div class="bx-row"><b>出沒<\/b>)([\s\S]*?)(<\/div>)/, (m, a, body, z) => a + [...new Set(body.split('、'))].join('、') + z);
    }, Bestiary);
  }
})();
