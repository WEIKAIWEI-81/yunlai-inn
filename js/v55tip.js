// ============================================================
//  v55 說明框：不用瀏覽器內建的 title 小框，全部改成遊戲自己的說明框
//  ・畫面上出現 title 的地方，一律搬到 data-tip（瀏覽器就不會跳內建小框）
//  ・滑鼠停一下就在旁邊跳出說明框；移開、畫面換掉時收起
//  ・手機照舊：點文字跳出、按鈕長按（Tip33）
// ============================================================
const Tip55 = {
  cur: null, timer: 0, poll: 0, DELAY: 260,
  // title → data-tip（沒有 aria-label 的補一個，讀螢幕的程式照樣念得到）
  move(el) {
    const v = el.getAttribute('title');
    if (v == null) return;
    el.removeAttribute('title');
    if (!v.trim()) { el.removeAttribute('data-tip'); return; }
    el.setAttribute('data-tip', v);
    if (!el.hasAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', v);
  },
  sweep(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.hasAttribute('title')) Tip55.move(root);
    root.querySelectorAll('[title]').forEach(Tip55.move);
  },
  box() {
    let d = typeof Tip33 !== 'undefined' ? Tip33.el : Tip55.el;
    if (!d) {
      d = document.createElement('div'); d.id = 'tip33'; d.hidden = true; document.body.appendChild(d);
      if (typeof Tip33 !== 'undefined') Tip33.el = d; else Tip55.el = d;
    }
    return d;
  },
  show(el) {
    const text = el.getAttribute('data-tip');
    if (!text || !el.isConnected) return;
    const d = Tip55.box();
    d.textContent = text; d.hidden = false; d.classList.add('t55');
    const r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    d.style.left = '0px'; d.style.top = '0px';
    const w = d.offsetWidth, h = d.offsetHeight;
    let x = Math.round(r.left + r.width / 2 - w / 2), y = Math.round(r.top - h - 6);
    if (y < 4) y = Math.round(r.bottom + 6);
    if (y + h > vh - 4) y = Math.max(4, vh - h - 4);
    x = Math.max(4, Math.min(vw - w - 4, x));
    d.style.left = x + 'px'; d.style.top = y + 'px';
    if (typeof Tip33 !== 'undefined') clearTimeout(Tip33.timer);
    clearInterval(Tip55.poll);
    // 停著的東西被重畫掉、或滑鼠已經不在上面，就收起來
    Tip55.poll = setInterval(() => { if (!Tip55.cur || !Tip55.cur.isConnected || !Tip55.cur.matches(':hover')) Tip55.hide(); }, 250);
  },
  hide() {
    clearTimeout(Tip55.timer); clearInterval(Tip55.poll);
    Tip55.cur = null;
    const d = typeof Tip33 !== 'undefined' ? Tip33.el : Tip55.el;
    if (d) d.hidden = true;
  },
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  // Tip33 讀 title 的地方也改讀 data-tip
  if (typeof Tip33 !== 'undefined') Tip33.textOf = (el) => el.getAttribute('data-tip') || el.getAttribute('title') || '';
  const start = () => {
    Tip55.sweep(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'attributes') { if (m.target.nodeType === 1 && m.target.hasAttribute('title')) Tip55.move(m.target); continue; }
        for (const n of m.addedNodes) if (n.nodeType === 1) Tip55.sweep(n);
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['title'] });
    // 滑鼠：停一下才跳
    document.addEventListener('mouseover', (e) => {
      if (matchMedia('(pointer: coarse)').matches) return;
      const el = e.target.closest && e.target.closest('[data-tip]');
      if (el === Tip55.cur) return;
      Tip55.hide();
      if (!el) return;
      Tip55.cur = el;
      Tip55.timer = setTimeout(() => { if (Tip55.cur === el) Tip55.show(el); }, Tip55.DELAY);
    }, true);
    document.addEventListener('mousedown', () => Tip55.hide(), true);
    window.addEventListener('scroll', () => Tip55.hide(), true);
    window.addEventListener('blur', () => Tip55.hide());
  };
  if (document.body) start(); else window.addEventListener('DOMContentLoaded', start);
}
