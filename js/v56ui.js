// ============================================================
//  v56：屬性的畫面
//  ・戰鬥的敵人卡：名字旁邊一個屬性小方塊，多一行「弱／抗」（v100：一般妖物也有，原本只有頭目）
//    （滑過去或點一下看各屬性的抗性）
//  ・妖物圖鑑：遇過的妖物多一行屬性與各屬性的抗性
//    （v84：圖鑑每格直接寫傷害百分比，例如「水 140%」「火 60%」，不寫弱／抗；戰鬥中不寫數字）
//  ・技能圖示右下角一個屬性色點；技能說明寫出屬性
//  ・兵器、防具的屬性：v100 起不寫在能力文字裡，改成名字前面一個屬性方塊（v100ui.js），圖示的滑鼠說明寫出屬性
// ============================================================
const EL56UI = {
  COL: { jin: '#e8c838', mu: '#58b048', shui: '#4a90e0', huo: '#e85030', tu: '#b08040', xian: '#bfeef4', mo: '#9050c0', wu: '#a8a8a8' },
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t); },
  chip(el, cls = '') { return `<i class="el56 el-${el} ${cls}">${EL56.NAME[el]}</i>`; },
  // 某個屬性打這隻妖物算「弱／抗／無效」（不寫數字）；頭目「全部略有抵抗」那一層不算抗，只標特別抗的
  kind(id, k, R) {
    R = R || EL56.res(id);
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null, o = EL56.RES[id] || (d && d.echo && EL56.RES[d.echo]);
    const base = Math.min(100, (o && o.base) || 100);
    return R[k] === 0 ? 'zero' : R[k] > 100 ? 'up' : R[k] < base ? 'dn' : '';
  },
  resText(id) {
    const R = EL56.res(id), L = { up: [], dn: [], zero: [] };
    for (const k of EL56.KEYS) { const t = EL56UI.kind(id, k, R); if (t) L[t].push(EL56.NAME[k]); }
    return [L.up.length ? '弱：' + L.up.join('、') : '', L.dn.length ? '抗：' + L.dn.join('、') : '', L.zero.length ? '無效：' + L.zero.join('、') : ''].filter(Boolean).join('\n');
  },
  tipOf(id) { const t = EL56UI.resText(id); return `${EL56.NAME[EL56.monEl(id)]}屬性${t ? '\n' + t : ''}`; },
  // 敵人名字旁邊的小方塊（帶說明）
  monChip(id) { return `<i class="el56 el-${EL56.monEl(id)}" data-tip="${EL56UI.esc(EL56UI.tipOf(id))}">${EL56.NAME[EL56.monEl(id)]}</i>`; },
  // 頭目卡的「弱／抗」
  weakRow(id) {
    const R = EL56.res(id), G = { up: [], dn: [], zero: [] };
    for (const k of EL56.KEYS) { const t = EL56UI.kind(id, k, R); if (t) G[t].push(k); }
    if (!G.up.length && !G.dn.length && !G.zero.length) return '';
    const part = (lab, L, cls) => (L.length ? `<span class="rs56-g ${cls}"><em>${lab}</em>${L.map((k) => EL56UI.chip(k)).join('')}</span>` : '');
    return `<div class="rs56-row">${part('弱', G.up, 'up')}${part('抗', G.dn, 'dn')}${part('無效', G.zero, 'zero')}</div>`;
  },
  // 圖鑑：八個屬性的抗性
  // v84：每格直接寫這個屬性打牠的傷害百分比（例如 水 140%、火 60%，無效是 0%），不寫弱／抗。顏色照弱、抗分。戰鬥中仍然只有弱／抗
  grid(id) {
    const R = EL56.res(id);
    const cells = EL56.KEYS.map((k) => {
      const t = EL56UI.kind(id, k, R), v = Math.round(Number.isFinite(R[k]) ? R[k] : 100);
      return `<span class="rs56 ${t}">${EL56UI.chip(k)}<b class="rs84p">${v}%</b></span>`;
    }).join('');
    return `<div class="bx-row rs56-bx"><b>屬性</b>${EL56UI.chip(EL56.monEl(id), 'big')}<div class="rs56-grid">${cells}</div></div>`;
  },
  // 敵人卡加上屬性
  decorate() {
    if (typeof document === 'undefined') return;
    const r = Explore.run; if (!r || r.arena) return;
    const b = r.battle, en = !b && r.encounter ? r.encounter : null;
    const mainId = b ? b.id : en ? en.spec.id : null;
    if (!mainId) return;
    const adds = b ? (b.adds || []) : en ? (en.spec.adds || []) : [];
    document.querySelectorAll('.ex-enemy').forEach((box) => {
      if (!box.querySelector(':scope > .el56')) {
        const lv = box.querySelector(':scope > .lv');
        if (lv) lv.insertAdjacentHTML('afterend', EL56UI.monChip(mainId));
      }
      // 「火焰」類妖物本身就是火屬性：名字旁已經有火的屬性方塊，就不再多一個「火」的標籤
      if (EL56.monEl(mainId) === 'huo' && typeof TAG_NAMES !== 'undefined') box.querySelectorAll(':scope > .chip').forEach((c) => { if (c.textContent === TAG_NAMES.fire) c.remove(); });
      if (ENEMIES[mainId] && !box.querySelector('.rs56-row')) {   // v100：一般妖物也顯示
        const row = EL56UI.weakRow(mainId);
        if (row) { const hp = box.querySelector(':scope > .ex-hp'); if (hp) hp.insertAdjacentHTML('beforebegin', row); else { const ad = box.querySelector('.ex-adds, .sub'); if (ad) ad.insertAdjacentHTML('beforebegin', row); else box.insertAdjacentHTML('beforeend', row); } }
      }
      box.querySelectorAll('.ex-adds').forEach((wrap) => {
        [...wrap.querySelectorAll(':scope > .ex-add')].forEach((el, i) => {
          const a = adds[i]; if (!a || el.querySelector('.el56')) return;
          const sm = el.querySelector('small');
          if (sm) sm.insertAdjacentHTML('afterend', EL56UI.monChip(a.id)); else el.insertAdjacentHTML('beforeend', EL56UI.monChip(a.id));
        });
      });
    });
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  // —— 戰鬥畫面 ——
  const rn0 = Explore.render;
  Explore.render = function () {
    const out = rn0.apply(this, arguments);
    try { EL56UI.decorate(); } catch (e) { }
    return out;
  };
  // —— 妖物圖鑑 ——
  if (typeof Bestiary !== 'undefined' && Bestiary.detail) {
    const bd0 = Bestiary.detail;
    Bestiary.detail = function (id) {
      const h = bd0.apply(this, arguments);
      try {
        if (!id || typeof h !== 'string' || !Bestiary.get(id) || !ENEMIES[id]) return h;
        const at = '<div class="bx-row"><b>出沒</b>';
        return h.includes(at) ? h.replace(at, EL56UI.grid(id) + at) : h;
      } catch (e) { return h; }
    };
  }
  // —— 技能圖示：右下角一個屬性色點；說明寫出屬性 ——
  if (typeof SKI47 !== 'undefined') {
    const cv0 = SKI47.canvas;
    SKI47.canvas = function (s) {
      const src = cv0.apply(this, arguments);
      const el = EL56.skillEl(s);
      if (!el || typeof document === 'undefined') return src;
      try {
        const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
        const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0);
        const w = c.width, h = c.height;
        g.fillStyle = '#1a1018'; g.fillRect(w - 5, h - 5, 5, 5);
        g.fillStyle = EL56UI.COL[el]; g.fillRect(w - 4, h - 4, 3, 3);
        return c;
      } catch (e) { return src; }
    };
    // 技能的簡易說明：技能說明的第一句（去掉升級加成那段）
    SKI47.brief = function (s) {
      if (!s) return '';
      let d = typeof s.desc === 'function' ? s.desc() : s.desc;
      d = String(d || '').replace(/<[^>]*>/g, '').replace(/〔[^〕]*〕/g, '').trim();
      d = d.split('；')[0].replace(/[。，、：]$/, '');
      if (d.length > 38) { const cut = Math.max(d.lastIndexOf('，', 38), d.lastIndexOf('、', 38)); d = cut > 12 ? d.slice(0, cut) : d.slice(0, 38) + '…'; }
      return d;
    };
    SKI47.tip = function (s, id, extra) {
      const b = SKI47.brief(s);
      return `${s.name}（${SKI47.label(s, id)}）${extra || ''}${b ? '\n' + b : ''}`;
    };
    const im0 = SKI47.img;
    SKI47.img = function (s, id) {
      const h = im0.apply(this, arguments);
      if (!h || !s) return h;
      return h.replace(/ title="[^"]*"/, ` title="${EL56UI.esc(SKI47.tip(s, id))}"`);
    };
    const lb0 = SKI47.label;
    SKI47.label = function (s) {
      const t = lb0.apply(this, arguments);
      const el = EL56.skillEl(s);
      return el ? `${t}・${EL56.NAME[el]}屬性` : t;
    };
  }
  // —— 兵器、防具 ——
  if (typeof Armory !== 'undefined' && Armory.statText) {
    const st0 = Armory.statText;
    Armory.statText = function (w) {
      const t = st0.apply(this, arguments);
      const k = w && (w.id || Object.keys(WEAPONS).find((x) => WEAPONS[x] === w));
      const el = k && EL56.WEAPON[k];
      return el && el !== 'wu' && EL56UI.gearText ? `${t}${t ? '・' : ''}${EL56.NAME[el]}屬性` : t;   // v100：平常不寫（名字前面有屬性方塊）
    };
  }
  // 兵器、防具的小圖示：滑鼠移上去看名稱、能力和屬性
  const iconTip = (h, name, txt) => (typeof h === 'string' && !/ title=/.test(h) ? h.replace(/^<(\w+)/, `<$1 title="${EL56UI.esc(name + (txt ? '\n' + txt : ''))}"`) : h);
  const elTxt = (el) => (el && el !== 'wu' ? `・${EL56.NAME[el]}屬性` : '');
  const keyOf = (D, x) => x && (x.id || (D && Object.keys(D).find((k) => D[k] === x)));
  if (typeof Armory !== 'undefined' && Armory.icon) {
    const ic0 = Armory.icon;
    Armory.icon = function (w) { const h = ic0.apply(this, arguments); try { return w && w.name ? iconTip(h, w.name, Armory.statText(w) + elTxt(EL56.WEAPON[keyOf(WEAPONS, w)])) : h; } catch (e) { return h; } };
  }
  if (typeof Armor !== 'undefined' && Armor.icon) {
    const ia0 = Armor.icon;
    Armor.icon = function (a) { const h = ia0.apply(this, arguments); try { return a && a.name ? iconTip(h, a.name, (Armor.statText ? Armor.statText(a) : '') + elTxt(EL56.ARMOR[keyOf(typeof ARMORS !== 'undefined' ? ARMORS : null, a)])) : h; } catch (e) { return h; } };
  }
  if (typeof Armor !== 'undefined' && Armor.statText) {
    const sa0 = Armor.statText;
    Armor.statText = function (a) {
      const t = sa0.apply(this, arguments);
      const k = a && (a.id || (typeof ARMORS !== 'undefined' && Object.keys(ARMORS).find((x) => ARMORS[x] === a)));
      const el = k && EL56.ARMOR[k];
      return el && el !== 'wu' && EL56UI.gearText ? `${t}${t ? '・' : ''}${EL56.NAME[el]}屬性` : t;   // v100：平常不寫
    };
  }
})();
