// ============================================================
//  v49：縮地符的選單
//  ・「出發設定」的縮地符那一行只放一個空白框
//  ・按空白框，跳出這張地圖去過的樓層，每一層是一張「背景圖＋樓層名」的牌，點下去就設定好
//  ・設定之後，空白框換成那一層的背景圖和樓層名；再按一次可以改，或選「不用縮地符」變回空白框
//  ・能不能去照舊由 Warp.check 判斷，去不了的牌是暗的，底下寫原因
//  （載入順序：放在 v33party、v39dish 之後；只改選單，不動規則與存檔）
// ============================================================

const Warp49 = {
  _th: new Map(),
  // 這一層的背景縮圖
  thumb(fid) {
    if (Warp49._th.has(fid)) return Warp49._th.get(fid);
    let u = '';
    try {
      const src = Explore.bgFor(fid).c, c = PX.canvas(160, 90), g = c.getContext('2d');
      g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, 160, 90);
      u = c.toDataURL();
    } catch (e) { u = ''; }
    Warp49._th.set(fid, u);
    return u;
  },
  bgStyle(fid) { const u = Warp49.thumb(fid); return u ? `style="background-image:url(${u})"` : ''; },
  label(i, f) { return `<span class="w49-t"><small>第 ${i + 1} 層</small><b>${U.esc(f.name)}</b></span>`; },
  party() { const S = Explore.sel || {}; return ['player', ...(S.ids || [])]; },

  // 「出發設定」裡的那一行
  rowHTML(areaId, warpTo) {
    const a = DUNGEONS[areaId], f = warpTo ? a.floors[warpTo] : null;
    const slot = f
      ? `<button class="w49-slot set" data-act="warp49pick" ${Warp49.bgStyle(f.id)} title="直達第 ${warpTo + 1} 層（按一下可以改）">${Warp49.label(warpTo, f)}</button>`
      : '<button class="w49-slot" data-act="warp49pick" title="選要直達的樓層" aria-label="選要直達的樓層"></button>';
    return `<div class="p33-row w49-row"><span class="p33-k" ${Warp.n() ? '' : 'title="行商、妖物掉落、踢館與包場的獎品可以拿到"'}>${WARP.name}<small>×${Warp.n()}</small></span><span class="p33-v">${slot}</span></div>`;
  },

  // 選樓層的畫面
  pickHTML(areaId) {
    const a = DUNGEONS[areaId], party = Warp49.party(), cur = (Explore.sel && Explore.sel.warp) || 0;
    const cards = Warp.floors(areaId).map(i => {
      const f = a.floors[i], c = Warp.check(areaId, i, party);
      return `<div class="w49-cell"><button class="w49-card ${cur === i ? 'on' : ''}" data-act="warp49set" data-v="${i}" ${Warp49.bgStyle(f.id)} ${c.ok ? '' : 'disabled'}>${Warp49.label(i, f)}</button>${c.ok ? '' : `<small class="w49-why">${U.esc(c.why || '現在去不了')}</small>`}</div>`;
    }).join('');
    return `<h2>${WARP.name}要直達哪一層？</h2><p class="hint">持有 ${Warp.n()} 張，出發時用掉一張。</p>
      <div class="w49-grid"><div class="w49-cell"><button class="w49-card w49-none ${cur ? '' : 'on'}" data-act="warp49set" data-v="0"><span class="w49-t"><small>從第 1 層走</small><b>不用${WARP.name}</b></span></button></div>${cards}</div>`;
  },
  open() {
    const S = Explore.sel; if (!S || !S.area) return;
    UI.modal(Warp49.pickHTML(S.area), [{ text: '返回', fn: () => Explore.openMates(S.area) }], { wide: true, cls: 'w49-modal' });
  },
  set(v) {
    const S = Explore.sel; if (!S || !S.area) return;
    const i = +v || 0;
    S.warp = i && Warp.check(S.area, i, Warp49.party()).ok ? i : 0;
    Explore.openMates(S.area);
  },
};

(function () {
  if (typeof UI === 'undefined' || !UI.act) return;
  UI.onAct(['warp49pick', 'warp49set'], function (a, ds, _el, next) {
    if (a === 'warp49pick') { Warp49.open(); return; }
    if (a === 'warp49set') { Warp49.set((ds || {}).v); return; }
    return next();
  }, 'v49warp.js');
})();
