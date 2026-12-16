// ============================================================
//  v42c：頂端列精簡
//  ・拿掉「雲來客棧」字樣、各格的說明小字（石材、魄、名聲、客棧、法寶）；季節、天氣是字加圖示
//  ・詳細數字（名聲進度、客棧名稱、季節天氣、距叔父歸來）移到滑鼠移上去／手機長按時的提示
//  ・電腦一行排完；手機兩行
//  （載入順序：… → v42inn → v42top）
// ============================================================

const Top42 = {
  FEST_SHORT: { '上巳踏青': '上巳節' },   // v114：上方列的節日最多三個字
  icon(k, s) { return typeof I38 !== 'undefined' && I38.has && I38.has(k) ? I38.img(k, s || 16, 't42i') : ''; },
  compact() {
    const tb = document.getElementById('topbar');
    if (!tb || !tb.children.length || typeof G === 'undefined' || !G) return;
    tb.classList.add('top42');
    const items = [...tb.querySelectorAll(':scope > .tb-item')];
    const drop = (el, sel) => el.querySelectorAll(sel).forEach(x => x.remove());
    for (const el of items) {
      if (el.classList.contains('tb-bgm') || el.dataset.t42) continue;
      el.dataset.t42 = '1';
      if (el.classList.contains('date')) {
        // 季節・天氣：只留圖示，文字放提示
        const sp = el.querySelector(':scope > span:not(.fest)'), day = el.querySelector('b');
        if (sp) {
          const t = sp.textContent.replace(/\s+/g, ''), m = t.match(/^([春夏秋冬])・(.+)$/);
          el.title = `${day ? day.textContent : ''}・${t}`;
          if (m) {
            let wk = null;
            if (typeof WEATHERS !== 'undefined') for (const k in WEATHERS) if (WEATHERS[k].name === m[2]) wk = k;
            // 季節、天氣都留字，字後面接圖示：「春🌸 晴☀」
            const si = Top42.icon('ss:' + '春夏秋冬'.indexOf(m[1]), 14), wi = wk ? Top42.icon('wx:' + wk, 14) : '';
            sp.innerHTML = `<span class="t42-s">${U.esc(m[1])}${si}</span><span class="t42-s">${U.esc(m[2])}${wi}</span>`;
            sp.className = 't42-wx';
          }
        }
        const f = el.querySelector('.fest');
        if (f) {
          const full = f.textContent.trim();
          el.title += `・${full}`;
          // v114：節日字最多三個（「上巳踏青」太長，手機會把魄擠到下一排）；完整名字留在提示裡。
          // 縮短的節日自己補圖示（v38icons 是照完整名字找圖示的）
          if (full.length > 3) {
            const short = Top42.FEST_SHORT[full] || full.slice(0, 2) + '節';
            let ic = '';
            if (typeof FESTIVALS !== 'undefined') for (const k in FESTIVALS) if (FESTIVALS[k].name === full) ic = Top42.icon('fest:' + k, 14);
            f.innerHTML = `${ic}${U.esc(short)}`;
            f.title = full;
          }
        }
      } else if (el.querySelector('.money')) {
        const m = el.querySelector('.money');
        el.title = `銀兩 ${m.textContent}`;
        m.textContent = m.textContent.replace(/\s*文\s*$/, '');
      } else if (el.classList.contains('rep')) {
        drop(el, ':scope > span:not(.repbar), :scope > small');
      } else if (el.classList.contains('days')) {
        const b = el.querySelector('b');
        el.title = `距叔父歸來還有 ${b ? b.textContent : ''}`;
        const s = el.querySelector('small'); if (s) s.textContent = '餘';
        if (b) b.textContent = b.textContent.replace(/\s+/g, '');
      } else if (el.classList.contains('tb-fabao')) {
        drop(el, ':scope > small');
      } else if (el.classList.contains('tb-po') || el.title.indexOf('石材') === 0) {
        drop(el, ':scope > small');
      } else if (/^客棧/.test(el.textContent.trim())) {
        const lv = el.querySelector('small'), nm = el.querySelector('b');
        el.title = `客棧：${nm ? nm.textContent : ''}${lv ? ' ' + lv.textContent : ''}`;
        el.classList.add('t42-inn');
        el.innerHTML = `${Top42.icon('tab:inn', 16)}<b>${lv ? lv.textContent : ''}</b>`;
      }
    }
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  window.addEventListener('load', () => setTimeout(() => {
    if (typeof UI === 'undefined' || !UI.renderTop || UI.renderTop._t42) return;
    const rt0 = UI.renderTop;
    UI.renderTop = function () { const out = rt0.apply(this, arguments); try { Top42.compact(); } catch (e) { } return out; };
    UI.renderTop._t42 = true;
    try { Top42.compact(); } catch (e) { }
  }, 0));
})();
