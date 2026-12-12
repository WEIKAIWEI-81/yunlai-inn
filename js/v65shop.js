// ============================================================
//  v65：魄商店的商品，滑鼠停在上面會跳出說明（手機長按）
//  ・說明放在包住按鈕的外框上，換不起、已經換過的灰色按鈕也看得到
// ============================================================
const SHOP65 = {
  // 每樣商品的說明；沒寫的就用藥品或寶物本身的說明
  tip: {
    warp: () => (typeof WARP !== 'undefined' && WARP.desc) || '夜間出門時，直接到這張地圖去過的任何一層。',
    elixir: () => POTIONS.elixir && POTIONS.elixir.desc,
    seed: () => {
      const d = typeof CROPS !== 'undefined' && CROPS.huiguang ? CROPS.huiguang.days : 16;
      return `種在田裡，${d} 天後收成迴光果，能拿來做仙膳。`;
    },
    pill: () => typeof RELICS !== 'undefined' && RELICS.pill ? `${RELICS.pill.desc}。` : '',
    wudao: () => POTIONS.wudao && POTIONS.wudao.desc,
    orb39: () => '捏碎之後，打倒過的祕境頭目會回到原來的地方。',
  },
  text(id) {
    try {
      const f = SHOP65.tip[id];
      const t = f ? f() : (typeof POTIONS !== 'undefined' && POTIONS[id] && POTIONS[id].desc);
      return t ? String(t) : '';
    } catch (e) { return ''; }
  },
  esc(s) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); },
};

(function () {
  if (typeof PoShop === 'undefined' || !PoShop.html || PoShop.html._s65) return;
  const h0 = PoShop.html;
  PoShop.html = function () {
    const h = h0.apply(this, arguments);
    if (typeof h !== 'string') return h;
    // 把每顆換物按鈕包進一個帶說明的外框
    return h.replace(/<button class="btn small po-good"[^>]*data-id="([^"]+)"[^>]*>[\s\S]*?<\/button>/g, (m, id) => {
      const t = SHOP65.text(id);
      return t ? `<span class="po-tw" data-tip="${SHOP65.esc(t)}">${m}</span>` : m;
    });
  };
  PoShop.html._s65 = true;
})();
