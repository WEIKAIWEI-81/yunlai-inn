// ============================================================
//  v32：畫面上的表情符號一律換成像素圖示（圖在 v32icons.js）
//  文字照樣寫表情符號；顯示時才換掉。title 提示裡的表情符號直接拿掉。
// ============================================================
const Emo32 = {
  re: null,
  build() {
    if (Emo32.re || typeof EMOJI_ICON === 'undefined') return Emo32.re;
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const keys = Object.keys(EMOJI_ICON).sort((a, b) => b.length - a.length).map(esc);
    Emo32.re = new RegExp(`(?:${keys.join('|')})[\\uFE0E\\uFE0F]?`, 'gu');
    return Emo32.re;
  },
  has(s) { const re = Emo32.build(); if (!re || !s) return false; re.lastIndex = 0; return re.test(s); },
  strip(s) { const re = Emo32.build(); return re ? s.replace(re, '').replace(/\s{2,}/g, ' ').trim() : s; },
  img(ch) {
    const k = ItemIcon.emojiKey(ch); if (!k) return document.createTextNode(ch);
    const im = document.createElement('img');
    im.className = 'pxicon emo'; im.alt = ch.replace(/[︎️]/g, ''); im.src = ItemIcon.url(k, 2); im.draggable = false;
    return im;
  },
  SKIP: { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CANVAS: 1, OPTION: 1, TITLE: 1 },
  text(node) {
    const s = node.nodeValue, re = Emo32.build();
    if (!s || !re) return;
    re.lastIndex = 0; if (!re.test(s)) return;
    const p = node.parentNode; if (!p || Emo32.SKIP[p.nodeName]) { if (p && p.nodeName === 'OPTION') node.nodeValue = Emo32.strip(s); return; }
    const frag = document.createDocumentFragment();
    let last = 0; re.lastIndex = 0;
    for (const m of s.matchAll(re)) {
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      frag.appendChild(Emo32.img(m[0]));
      last = m.index + m[0].length;
    }
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(frag, node);
  },
  attr(el) {
    for (const a of ['title', 'aria-label', 'placeholder']) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && Emo32.has(v)) el.setAttribute(a, Emo32.strip(v));
    }
  },
  scan(root) {
    if (!root) return;
    if (root.nodeType === 3) return Emo32.text(root);
    if (root.nodeType !== 1 || Emo32.SKIP[root.nodeName]) return;
    Emo32.attr(root);
    if (!Emo32.has(root.textContent) && !root.querySelector('[title],[aria-label],[placeholder]')) return;
    root.querySelectorAll('[title],[aria-label],[placeholder]').forEach(Emo32.attr);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) list.push(n);
    list.forEach(Emo32.text);
  },
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') window.addEventListener('load', () => {
  if (typeof ItemIcon === 'undefined' || !ItemIcon.emojiKey || !Emo32.build()) return;
  Emo32.scan(document.body);
  const mo = new MutationObserver((recs) => {
    for (const r of recs) {
      if (r.type === 'childList') r.addedNodes.forEach(Emo32.scan);
      else if (r.type === 'characterData') Emo32.text(r.target);
      else if (r.type === 'attributes') Emo32.attr(r.target);
    }
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label', 'placeholder'] });
  // 分頁標題
  if (Emo32.has(document.title)) document.title = Emo32.strip(document.title);
});
