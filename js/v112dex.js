// ============================================================
//  v112：怪物圖鑑的過濾器（2026-12-16，使用者需求 系統 14）
//  ・圖鑑上方多一排排的小按鈕：種類（一般／異種／頭目）、種族（v112race.js 的八種）、地區、進度（未遭遇／未擊敗／已擊敗）
//    同一排只能選一個，再按一次取消；幾排一起選就是「都要符合」。「全部顯示」一次清掉
//  ・只在畫面上把不符合的卡片藏起來（不重畫整個圖鑑），地區裡一張都不剩的整段一起藏；上面寫「符合 N 種」
//  ・還沒遇過的妖物不知道種族，選了種族就不列出來（免得先洩漏）；異種卡片照同類的種族、地區
//  ・選的條件記在記憶體（Dex112.f），關掉再打開圖鑑還在；重新整理頁面就清掉，不寫進存檔
//  ・按鈕用 UI.onAct('dex112')；包 Bestiary.html 加上過濾列、包 Bestiary.open 打開後套用。樣式在 css/v112.css
// ============================================================
const Dex112 = {
  f: { kind: '', tag: '', area: '', st: '' },
  KIND: [['norm', '一般'], ['el', '異種'], ['boss', '頭目']],
  ST: [['unk', '未遭遇'], ['seen', '未擊敗'], ['got', '已擊敗']],
  tags() { return (typeof RACE112 !== 'undefined' ? RACE112.ORDER : ['beast', 'stone', 'machine', 'ghost', 'sprite', 'undead', 'plant', 'fire']); },
  tagName(t) { const N = typeof RACE112 !== 'undefined' ? RACE112.SHORT : (typeof TAG_NAME !== 'undefined' ? TAG_NAME : {}); return N[t] || t; },
  // 一張卡片的資料
  info(btn) {
    const raw = btn.getAttribute('data-id') || '';
    const id = raw.indexOf('el:') === 0 ? raw.slice(3) : raw;
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null;
    if (!d) return null;
    const el = btn.classList.contains('bx86c');
    const st = btn.classList.contains('got') ? 'got' : btn.classList.contains('seen') ? 'seen' : 'unk';
    let area = 'other';
    try { area = Bestiary.areaOf(id); } catch (e) { }
    return { id, kind: el ? 'el' : d.boss ? 'boss' : 'norm', st, tags: d.tags || [], area };
  },
  match(x) {
    const f = Dex112.f;
    if (f.kind && x.kind !== f.kind) return false;
    if (f.st && x.st !== f.st) return false;
    if (f.area && x.area !== f.area) return false;
    if (f.tag && (x.st === 'unk' || !x.tags.includes(f.tag))) return false;
    return true;
  },
  any() { const f = Dex112.f; return !!(f.kind || f.tag || f.area || f.st); },
  btn(k, v, label) { return `<button class="dx112-b${Dex112.f[k] === v ? ' on' : ''}" data-act="dex112" data-k="${k}" data-v="${v}">${label}</button>`; },
  // 過濾列（圖鑑整頁的 HTML 裡用）
  bar(h) {
    // 這一頁有哪些地區：照圖鑑分段的順序
    const areas = [];
    try {
      const ids = Bestiary.ids();
      const seen = new Set(ids.map(id => Bestiary.areaOf(id)));
      const order = [...(typeof EX_AREA_ORDER !== 'undefined' ? EX_AREA_ORDER : []), ...Object.keys(DUNGEONS), 'other'];
      for (const ak of order) if (seen.has(ak) && !areas.some(a => a[0] === ak)) {
        const A = DUNGEONS[ak], any = ids.some(id => Bestiary.areaOf(id) === ak && Bestiary.get(id));
        areas.push([ak, !A ? '其他' : (A.secret && !any) ? '？？？' : A.name]);
      }
    } catch (e) { }
    const row = (k, name, list) => `<div class="dx112-r"><b>${name}</b><div class="dx112-l">${list.map(([v, t]) => Dex112.btn(k, v, t)).join('')}</div></div>`;
    return `<div class="dx112" id="dx112">
      ${row('kind', '種類', Dex112.KIND)}
      ${row('tag', '種族', Dex112.tags().map(t => [t, Dex112.tagName(t)]))}
      ${row('area', '地區', areas)}
      ${row('st', '進度', Dex112.ST)}
      <div class="dx112-foot"><span class="dx112-n" id="dx112-n"></span><button class="dx112-clear" data-act="dex112" data-k="clear" data-v="">全部顯示</button></div>
    </div>`;
  },
  // 套用：藏起不符合的卡片和空掉的地區段落
  apply(root) {
    if (typeof document === 'undefined') return;
    root = root || document.querySelector('.modal-box .bestiary') || document.querySelector('.bestiary');
    if (!root) return;
    const on = Dex112.any();
    let n = 0;
    root.querySelectorAll('.bx-grid').forEach(grid => {
      let vis = 0;
      grid.querySelectorAll('.bx-card').forEach(btn => {
        const x = Dex112.info(btn);
        const ok = !on || !x || Dex112.match(x);
        btn.classList.toggle('dx112-hide', !ok);
        if (ok) { vis++; n++; }
      });
      grid.classList.toggle('dx112-hide', !vis);
      const h = grid.previousElementSibling;
      if (h && h.classList.contains('bx-area')) h.classList.toggle('dx112-hide', !vis);
    });
    root.querySelectorAll('.dx112-b').forEach(b => b.classList.toggle('on', Dex112.f[b.getAttribute('data-k')] === b.getAttribute('data-v')));
    const cnt = root.querySelector('#dx112-n');
    if (cnt) cnt.textContent = on ? (n ? `符合 ${n} 種` : '沒有符合的妖物') : '';
    const clr = root.querySelector('.dx112-clear');
    if (clr) clr.disabled = !on;
  },
  pick(k, v) {
    if (k === 'clear') Dex112.f = { kind: '', tag: '', area: '', st: '' };
    else if (k in Dex112.f) Dex112.f[k] = Dex112.f[k] === v ? '' : v;
    Dex112.apply();
  },
};

(function () {
  if (typeof Bestiary === 'undefined') return;
  // 圖鑑整頁：在上面的總數後面插過濾列
  const h0 = Bestiary.html;
  Bestiary.html = function () {
    const h = h0.apply(this, arguments);
    if (typeof h !== 'string') return h;
    try {
      const i = h.indexOf('<div id="bx-detail-wrap">');
      return i >= 0 ? h.slice(0, i) + Dex112.bar() + h.slice(i) : h;
    } catch (e) { return h; }
  };
  const o0 = Bestiary.open;
  Bestiary.open = function () {
    const out = o0.apply(this, arguments);
    try { Dex112.apply(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112dex', e); }
    return out;
  };
  if (typeof UI !== 'undefined' && UI.onAct) UI.onAct('dex112', function (a, ds) {
    Dex112.pick(ds.k, ds.v || '');
  }, 'v112dex.js');
})();
