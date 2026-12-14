// ============================================================
//  v100ui：兵器、防具的屬性方塊
//  ・兵器、防具名字前面加一個屬性方塊（跟戰鬥裡的屬性方塊同一種），能力文字裡不再寫「・火屬性」
//    做法：Armory.icon、Armor.icon（等頁面載完再包）後面多帶一個方塊；畫面出現時把它搬進後面那個名字（<b>）的最前面，
//    找不到名字的地方（只有圖示的格子）就拿掉
//  ・沒有屬性（無）的不加
//  （v56ui.js 的能力文字不再寫屬性，圖示的滑鼠說明寫）
// ============================================================
const UI100 = {
  chip(D, map, x) {
    if (typeof EL56 === 'undefined' || !x) return '';
    const k = x.id || (D && Object.keys(D).find((id) => D[id] === x));
    const el = k && map && map[k];
    if (!el || el === 'wu') return '';
    return `<i class="el56 el-${el} el100g" data-tip="${EL56.NAME[el]}屬性">${EL56.NAME[el]}</i>`;
  },
  // 把方塊搬進名字前面
  place(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.el100g:not([data-p])').forEach((c) => {
      const nx = c.nextElementSibling;
      const b = nx && (nx.matches('b') ? nx : nx.querySelector(':scope > b, :scope > span > b'));
      if (b) { c.setAttribute('data-p', '1'); b.insertBefore(c, b.firstChild); }
      else c.remove();
    });
  },
};

(function () {
  if (typeof Armory !== 'undefined' && Armory.icon) {
    const ic0 = Armory.icon;
    Armory.icon = function (w) {
      const h = ic0.apply(this, arguments);
      try { return typeof h === 'string' ? h + UI100.chip(typeof WEAPONS !== 'undefined' ? WEAPONS : null, typeof EL56 !== 'undefined' ? EL56.WEAPON : null, w) : h; } catch (e) { return h; }
    };
  }
  // 防具：v31armor 等頁面載完才換上圖示（會蓋掉之前包的），所以也等載完再包
  const wrapArmor = () => {
    if (typeof Armor === 'undefined' || !Armor.icon || Armor.icon._u100) return;
    const ia0 = Armor.icon;
    Armor.icon = function (a) {
      const h = ia0.apply(this, arguments);
      try { return typeof h === 'string' ? h + UI100.chip(typeof ARMORS !== 'undefined' ? ARMORS : null, typeof EL56 !== 'undefined' ? EL56.ARMOR : null, a) : h; } catch (e) { return h; }
    };
    Armor.icon._u100 = true;
  };
  if (typeof window !== 'undefined') window.addEventListener('load', wrapArmor); else wrapArmor();
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  // MutationObserver 的回呼在畫面重畫之前就跑，方塊不會先出現在圖示後面再跳過去
  const run = () => { try { UI100.place(document.body); } catch (e) { } };
  const start = () => { run(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
