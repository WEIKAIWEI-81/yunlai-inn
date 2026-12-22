// 用途：手機「到最下面」懸浮按鈕（Bot114）；買藥（buyPotion）後把整頁和夜晚面板的捲動位置放回去（Keep114）。同批 v42top.js 上方列節日最多三個字（`Top42.FEST_SHORT`），v29ios.js 拿掉主畫面開啟時 body 的 safe-area padding（之前跟 v42m 重複讓了一次，手機上方多一排空白）
// ============================================================
//  v114：手機「到最下面」懸浮按鈕、買藥後停在原位（2026-12-16）
//  ・手機直向多一顆「到最下面」的按鈕，跟「回到最上面」（v44b）同一組樣式，疊在它下面；
//    已經捲到底、頁面不夠長、或有視窗蓋住時不出現（晚上買藥要拉過很長的夥伴列表，按一下就到藥鋪）
//  ・買藥（buyPotion，包括藥鋪「購買」視窗按下去的）之後，夜晚面板會整個重畫，
//    電腦版的夜晚面板是自己捲動的框，重畫後捲動位置歸零，就跳回最上面。
//    現在買之前記下整頁和面板的捲動位置，重畫後放回去（手機、電腦都一樣）
//  （CSS 在 css/v114.css）
// ============================================================
const Bot114 = {
  el: null, at: 0,
  mobile() { return typeof Mob42 !== 'undefined' ? Mob42.portrait() : (typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches); },
  left() {
    const de = document.documentElement, y = window.scrollY || de.scrollTop || 0;
    const h = Math.max(de.scrollHeight, document.body ? document.body.scrollHeight : 0);
    return h - (y + (window.innerHeight || de.clientHeight || 0));
  },
  sync() {
    const b = Bot114.el; if (!b) return;
    const covered = typeof Mob42 !== 'undefined' && Mob42.covered();
    const on = Bot114.mobile() && !covered && Bot114.left() > 260 && Date.now() - Bot114.at < 2400;   // v183：跟「回到最上面」一樣，捲動時才出現
    b.classList.toggle('show', on);
    document.body.classList.toggle('b114', on);
  },
  go() {
    const de = document.documentElement, H = () => Math.max(de.scrollHeight, document.body.scrollHeight);
    try { window.scrollTo({ top: H(), behavior: 'smooth' }); } catch (e) { window.scrollTo(0, H()); }
    // 不支援平滑捲動的瀏覽器，過一下還沒到底就直接跳下去
    setTimeout(() => { if (Bot114.left() > 4) window.scrollTo(0, H()); Bot114.sync(); }, 650);
  },
  install() {
    if (Bot114.el || !document.body) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'bot114'; b.setAttribute('aria-label', '到最下面'); b.innerHTML = '<i></i>';
    b.addEventListener('click', Bot114.go);
    document.body.appendChild(b); Bot114.el = b;
    window.addEventListener('scroll', () => { Bot114.at = Date.now(); Bot114.sync(); }, { passive: true });
    window.addEventListener('resize', Bot114.sync);
    setInterval(Bot114.sync, 500);
    Bot114.sync();
  },
};

// 重畫前後保留捲動位置
const Keep114 = {
  save() {
    const q = (s) => document.querySelector(s);
    const np = q('#panel .night-panel'), tb = q('#tab-body');
    return { y: window.scrollY || document.documentElement.scrollTop || 0, np: np ? np.scrollTop : 0, tb: tb ? tb.scrollTop : 0 };
  },
  put(k) {
    const np = document.querySelector('#panel .night-panel'), tb = document.querySelector('#tab-body');
    if (np && k.np && Math.abs(np.scrollTop - k.np) > 1) np.scrollTop = k.np;
    if (tb && k.tb && Math.abs(tb.scrollTop - k.tb) > 1) tb.scrollTop = k.tb;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    if (Math.abs(y - k.y) > 1) window.scrollTo(0, k.y);
  },
  restore(k) {
    if (!k) return;
    Keep114.put(k);
    // 圖示、字型晚一點才排好的，再放一次
    try { requestAnimationFrame(() => Keep114.put(k)); } catch (e) { Dbg.err(e); }
    setTimeout(() => Keep114.put(k), 80);
  },
};
if (typeof window !== 'undefined') { window.Bot114 = Bot114; window.Keep114 = Keep114; }

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (typeof UI !== 'undefined' && UI.onAct) {
    UI.onAct('buyPotion', function (a, ds, el, next) {
      let k = null;
      try { k = Keep114.save(); } catch (e) { Dbg.err(e); }
      try { return next(); } finally { try { Keep114.restore(k); } catch (e) { Dbg.err(e); } }
    }, 'v114ui.js');
  }
  const start = () => { try { Bot114.install(); } catch (e) { Dbg.err(e); } };
  if (document.readyState === 'complete') start(); else Boot.onLoad(start);
})();
