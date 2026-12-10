// ============================================================
//  v42c：好感上升放慢
//  ・外出、夜裡的閒聊與請客、各種劇情與任務事件、比賽獲勝……加好感的數值一律乘 0.6（四捨五入；小數照乘）
//  ・不變的：每天上工的一點點、公休日 +1、二周目的故人情誼 +15、扣好感
//  ・畫面上寫著「好感 +N」的地方跟著改成實際加的數字（改過的數字後面帶一個看不見的記號，不會被改第二次）
//  ・甜姑、海老大用傳說夥伴的「來訪」機制加入，原本好感一律設成 40；改回和一般夥伴一樣
//  （載入順序：… → v42night → v42aff）
// ============================================================

const Aff42 = {
  K: 0.6,
  raw: 0,              // >0 時照原數值加（每天上工、公休、故人情誼）
  MARK: '⁠',      // 改過的數字後面的記號（看不見、不換行）
  amt(n) {
    if (!(n > 0)) return n;
    return Number.isInteger(n) ? Math.round(n * Aff42.K) : Math.round(n * Aff42.K * 100) / 100;
  },
  RE: /(好感\s?\+\s?)(\d+)(?![\d⁠.])/g,
  txt(s) {
    if (typeof s !== 'string' || s.indexOf('好感') < 0) return s;
    return s.replace(Aff42.RE, (m, pre, num, off) => {
      if (/重新加入|故人/.test(s.slice(Math.max(0, off - 12), off))) return m;   // 二周目的故人情誼不變
      return pre + Aff42.amt(+num) + Aff42.MARK;
    });
  },
  // 包一個函式：執行期間加的好感照原數值
  rawWrap(obj, key) {
    if (!obj || typeof obj[key] !== 'function' || obj[key]._a42) return;
    const f0 = obj[key];
    obj[key] = function () { Aff42.raw++; try { return f0.apply(this, arguments); } finally { Aff42.raw--; } };
    obj[key]._a42 = true;
  },
};

if (typeof Aff !== 'undefined') {
  const add0 = Aff.add;
  Aff.add = function (c, n) {
    if (n > 0 && !Aff42.raw) n = Aff42.amt(n);
    return add0.call(this, c, n);
  };
}
if (typeof State !== 'undefined') { Aff42.rawWrap(State, 'applyWork'); }

(function () {
  if (typeof window === 'undefined') return;
  const install = () => {
    if (typeof Game !== 'undefined') Aff42.rawWrap(Game, 'restDay');
    if (typeof State !== 'undefined') Aff42.rawWrap(State, 'addCompanion');   // 二周目重新加入的故人情誼
    // 甜姑、海老大：加入時的好感和一般夥伴一樣（傳說夥伴照舊 40）
    if (typeof Legends !== 'undefined' && Legends.talk && !Legends.talk._a42) {
      const t0 = Legends.talk;
      Legends.talk = function (id) {
        const L = typeof LEGENDS !== 'undefined' ? LEGENDS[id] : null;
        const fresh = !!(L && L.rival && G && !G.companions[id] && typeof Story !== 'undefined' && Story.join);
        let base = null, j0 = null;
        if (fresh) {
          j0 = Story.join;
          Story.join = function (jid) { const out = j0.apply(this, arguments); if (jid === id && base == null && G.companions[id]) base = G.companions[id].aff; return out; };
        }
        Aff42.raw++;
        try { return t0.apply(this, arguments); }
        finally {
          Aff42.raw--;
          if (j0) Story.join = j0;
          const c = fresh && base != null ? G.companions[id] : null;
          if (c) c.aff = Math.max(0, Math.min(100, base + (c.aff - 40)));
        }
      };
      Legends.talk._a42 = true;
    }
    // 畫面上的「好感 +N」
    if (typeof UI !== 'undefined') {
      const t0 = UI.toast;
      UI.toast = function (msg) { arguments[0] = Aff42.txt(msg); return t0.apply(this, arguments); };
      const m0 = UI.modal;
      UI.modal = function (html) { arguments[0] = Aff42.txt(html); return m0.apply(this, arguments); };
      const rd0 = UI.renderDialog;
      UI.renderDialog = function () {
        try {
          const d = UI.dlg, l = d && d.lines && d.lines[d.i];
          if (Array.isArray(l) && typeof l[1] === 'string') {
            const t = Aff42.txt(l[1]);
            if (t !== l[1]) { const c = l.slice(); for (const k of Object.keys(l)) if (isNaN(+k)) c[k] = l[k]; c[1] = t; d.lines[d.i] = c; }
          }
        } catch (e) { }
        return rd0.apply(this, arguments);
      };
    }
    if (typeof Explore !== 'undefined' && Explore.log) {
      const l0 = Explore.log;
      Explore.log = function (text) { arguments[0] = Aff42.txt(text); return l0.apply(this, arguments); };
    }
    if (typeof Note42 !== 'undefined' && Note42.show) {
      const n0 = Note42.show;
      Note42.show = function (o) { if (o && o.sub) o.sub = Aff42.txt(o.sub); return n0.apply(this, arguments); };
    }
    // 怪物圖鑑點開頭目時直接換 innerHTML，不經過彈窗（例：劍心魔的「燕無歸好感 +8」）
    if (typeof Bestiary !== 'undefined' && Bestiary.detail) {
      const bd0 = Bestiary.detail;
      Bestiary.detail = function () { const h = bd0.apply(this, arguments); return typeof h === 'string' ? Aff42.txt(h) : h; };
    }
  };
  window.addEventListener('load', () => setTimeout(install, 0));
})();
