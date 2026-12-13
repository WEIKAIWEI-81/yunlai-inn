// v81 古風游標：把各樣式表裡的 cursor 關鍵字換成 css/v81cursor.css 的劍形游標變數
// 觸控裝置上那些變數就是原本的關鍵字，所以看起來跟以前一樣
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const MAP = {
    pointer: 'var(--c81-ptr)',
    default: 'var(--c81-def)',
    'not-allowed': 'var(--c81-no)',
    help: 'var(--c81-help)',
    'zoom-in': 'var(--c81-ptr)',
  };
  const done = new WeakSet();
  const fix = (rules) => {
    for (const r of rules) {
      const st = r.style;
      if (st && st.cursor) {
        const to = MAP[st.cursor.trim()];
        if (to) st.setProperty('cursor', to, st.getPropertyPriority('cursor'));
      }
      if (r.cssRules) fix(r.cssRules);
    }
  };
  const sweep = () => {
    for (const sh of document.styleSheets) {
      if (done.has(sh)) continue;
      try { fix(sh.cssRules); done.add(sh); } catch (e) { }
    }
  };
  const C81 = { MAP, sweep };
  window.C81 = C81;
  sweep();

  // 之後才插進 <head> 的 <style>／<link> 也換
  new MutationObserver((list) => {
    for (const m of list) for (const n of m.addedNodes) {
      if (n.nodeName === 'LINK') n.addEventListener('load', sweep, { once: true });
      if (n.nodeName === 'STYLE' || n.nodeName === 'LINK') sweep();
    }
  }).observe(document.head, { childList: true });
  window.addEventListener('load', sweep);

  // 畫布上能點的人：游標移上去就換成可點的金劍
  const hot = (cv, ev) => {
    const V = window.View45;
    if (!V || !V.out || !V.out() || !V.hit || !V.hit.length) return false;
    const b = cv.getBoundingClientRect();
    const x = (ev.clientX - b.left) / b.width * 320, y = (ev.clientY - b.top) / b.height * 180;
    return V.hit.some(h => Math.abs(h.x - x) <= 9 && Math.abs(y - (h.y - 9)) <= 13);
  };
  const hook = () => {
    const cv = document.getElementById('scene');
    if (!cv || cv._c81) return;
    cv._c81 = true;
    cv.addEventListener('pointermove', (ev) => {
      if (ev.pointerType && ev.pointerType !== 'mouse') return;
      cv.classList.toggle('c81-hot', hot(cv, ev));
    });
    cv.addEventListener('pointerleave', () => cv.classList.remove('c81-hot'));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
