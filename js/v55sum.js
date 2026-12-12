// ============================================================
//  v55 戰鬥結算的小修
//  ・擊倒、會心、回復、承受、閃避前面放像素小圖示
//  ・「受到的傷害」改成「敵方對我方造成的傷害」，一看就知道是誰打了我們多少
// ============================================================
const Sum55 = {
  PAL: { k: '#2a1a10', w: '#f4ecd8', y: '#e89a20', Y: '#ffe070', W: '#ffffff', g: '#3e9a44', G: '#a8f090', s: '#6a82a8', S: '#c8d8f0', c: '#58b4e0', C: '#c8f0ff' },
  ICON: {
    kills: ['..kkkkk..', '.kwwwwwk.', 'kwwwwwwwk', 'kwkkwkkwk', 'kwkkwkkwk', 'kwwwkwwwk', '.kwwwwwk.', '..kwkwk..', '..kkkkk..'],
    crit: ['....y....', '....y....', '.y.yYy.y.', '..yYYYy..', 'yyYYWYYyy', '..yYYYy..', '.y.yYy.y.', '....y....', '....y....'],
    heal: ['..kkkkk..', '..kgggk..', 'kkkgGgkkk', 'kgggGgggk', 'kgGGGGGgk', 'kgggGgggk', 'kkkgGgkkk', '..kgggk..', '..kkkkk..'],
    hitOn: ['kkkkkkkkk', 'ksssSsssk', 'ksssSsssk', 'ksssSsssk', 'ksssSsssk', '.kssSssk.', '.kssSssk.', '..ksSsk..', '...kkk...'],
    dodge: ['.cccccC..', 'c......C.', '......c..', '.ccccC...', '.........', 'cccccccC.', '.......c.', '..ccc..c.', '.....cc..'],
  },
  url: {},
  img(k) {
    if (typeof document === 'undefined') return '';
    if (!Sum55.url[k]) {
      const rows = Sum55.ICON[k], S = 3, c = document.createElement('canvas'); c.width = 9 * S; c.height = 9 * S;
      const g = c.getContext('2d');
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const p = Sum55.PAL[row[i]]; if (p) { g.fillStyle = p; g.fillRect(i * S, j * S, S, S); } } });
      Sum55.url[k] = c.toDataURL();
    }
    return `<img class="ic55" src="${Sum55.url[k]}" width="13" height="13" alt="">`;
  },
  NAME: { 擊倒: 'kills', 會心: 'crit', 回復: 'heal', 承受: 'hitOn', 閃避: 'dodge' },
};

(function () {
  if (typeof Fall42 === 'undefined' || !Fall42.reportHTML) return;
  const rh0 = Fall42.reportHTML;
  Fall42.reportHTML = function () {
    let h = rh0.apply(this, arguments);
    h = h.replace(/<span>(擊倒|會心|回復|承受|閃避) <b>/g, (m, k) => `<span>${Sum55.img(Sum55.NAME[k])}${k} <b>`);
    h = h.replace('<h3>受到的傷害<small>', '<h3>敵方對我方造成的傷害<small>');
    return h;
  };
})();
