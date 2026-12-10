// ============================================================
//  v42：手機的捲動
//   ・彈出視窗、對話、標題／結局畫面、大圖提示開著時，後面的頁面不跟著捲：手指拖動時，
//     如果底下沒有能捲的東西（視窗內文、清單），就不讓整頁捲。不用 overflow:hidden，
//     那樣關掉視窗後頁面會跳回最上面。兩指縮放、拉桿照常。
//   ・直向單欄版面：已經往下捲、分頁列貼在上面時換分頁，新分頁從頭開始看，不會停在中間。
//  （CSS 在 css/v42m.css）
// ============================================================
const Mob42 = {
  portrait() { return typeof matchMedia === 'function' && matchMedia('(max-width: 960px) and (min-height: 541px), (max-width: 960px) and (orientation: portrait)').matches; },
  // 狀態列（瀏海、動態島）的高度
  top() { try { return parseFloat(getComputedStyle(document.body, '::before').height) || 0; } catch (e) { return 0; } },
  covered() {
    const on = (id, cls) => { const el = document.getElementById(id); return !!(el && el.classList.contains(cls || 'show')); };
    const ov = document.getElementById('overlay');
    return on('modal') || on('dialog') || on('fanfare') || !!(ov && ov.classList.contains('show') && ov.querySelector('.title-screen'));
  },
  lock() {
    const want = Mob42.covered(), h = document.documentElement;
    if (want !== h.classList.contains('lock42')) h.classList.toggle('lock42', want);
  },
  // 換分頁之後：分頁列以上捲過頭了，就把面板的開頭帶回畫面最上面
  tabTop() {
    if (!Mob42.portrait()) return;
    const p = document.getElementById('panel'); if (!p) return;
    const y = p.getBoundingClientRect().top - Mob42.top();
    if (y < 0) window.scrollBy(0, y);
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  setInterval(Mob42.lock, 200);
  document.addEventListener('touchmove', (e) => {
    if (!document.documentElement.classList.contains('lock42')) return;
    if (e.touches && e.touches.length > 1) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select')) return;
    for (let el = t; el && el.nodeType === 1 && el !== document.body && el !== document.documentElement; el = el.parentNode) {
      const cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) return;
      if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) return;
    }
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest && e.target.closest('[data-act="tab"]');
    if (t) setTimeout(Mob42.tabTop, 0);
  });
})();
