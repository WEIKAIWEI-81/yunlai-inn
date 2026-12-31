// 介面第 5 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v75join、v81cursor、v100ui

;
// ===== [v75join.js] 新夥伴加入時的介紹卡（v84 開新遊戲時阿蓮、蘇嵐也跳卡，由 main.js 的 newGame 呼叫 `Join7… =====
// 用途：新夥伴加入時的介紹卡（v84 開新遊戲時阿蓮、蘇嵐也跳卡，由 main.js 的 newGame 呼叫 `Join75.starters`）
// ============================================================
//  v75：夥伴加入時跳出介紹卡（跟得到道具一樣的大框）
//  ・「XXX 成為夥伴了！」＋頭像、稱號、品級、系別、職責、簡介
//  ・現在的經營能力、戰鬥能力、生命，和一加入就會的技能
//  ・遊戲進行中才跳；開新局、讀檔、換周目時一起回來的人不跳
//  ・同一個人一輪只跳一次；跟加入時的對話一起出現時，等對話說完才跳
//  ・v241（作者 2026-12-31）：第二輪起幾個人一起上門的，合成一張卡（group），不一個人跳一張
//  ・v84：開場就在店裡的阿蓮、蘇嵐，開場對話說完也各跳一張，教學說完就出現（阿蓮本來就是客棧的廚娘，寫「留下來掌勺了」）
// ============================================================
const Join75 = {
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t == null ? '' : t)) : String(t == null ? '' : t); },
  tx(t) { return typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(String(t || ''), 'narr') : String(t || ''); },
  // 經營能力（面板數字）
  biz(id) {
    const a = State.effAttr(id) || {}, out = [];
    for (const k of ['cook', 'speed', 'charm', 'str', 'art']) if (a[k] != null) out.push([ATTRS[k] || k, Math.round(a[k] * 10)]);
    return out;
  },
  // 戰鬥能力（面板數字）
  fight(id) {
    const out = [];
    try { const e = Martial.eff999(id); for (const k in CB) if (e[k] != null) out.push([CB[k], Math.round(e[k])]); } catch (e) { Dbg.err(e); }
    try { out.push(['生命', typeof HP48 !== 'undefined' ? HP48.max(id) : State.maxSta(id)]); } catch (e) { Dbg.err(e); }
    return out;
  },
  grid(rows) { return `<div class="jn75-grid">${rows.map(([k, v]) => `<span><i>${Join75.esc(k)}</i><b>${v}</b></span>`).join('')}</div>`; },
  skills(id) {
    let L = []; try { L = Skills.learned(id); } catch (e) { Dbg.err(e); }
    if (!L.length) return '<p class="jn75-none">還沒有學會技能</p>';
    return `<div class="jn75-sk">${L.map(s => {
      let im = ''; try { im = typeof SKI47 !== 'undefined' && SKI47.img ? SKI47.img(s, id, 26) : ''; } catch (e) { Dbg.err(e); }
      return `<span title="${Join75.esc(Join75.tx(s.desc))}">${im}<b>${Join75.esc(s.name)}</b><small>${s.kind === 'active' ? '主動' : '被動'}</small></span>`;
    }).join('')}</div>`;
  },
  html(id) {
    return `<div class="jn75">
      <div class="jn75-h">經營能力</div>${Join75.grid(Join75.biz(id))}
      <div class="jn75-h">戰鬥能力</div>${Join75.grid(Join75.fight(id))}
      <div class="jn75-h">一加入就會的技能</div>${Join75.skills(id)}
    </div>`;
  },
  show(id, title, onClose) {
    const d = COMPANIONS[id];
    if (!d || id === 'player' || typeof Fanfare === 'undefined') { if (onClose) onClose(); return; }
    const name = State.name(id);
    let lv = 1; try { lv = State.lv(id); } catch (e) { Dbg.err(e); }
    Fanfare.once(`join75:${id}`, {
      kind: 'mate', who: id, title: title || `${name} 成為夥伴了！`, name, icon: '',
      sub: `${d.title || ''}　Lv ${lv}`, desc: Gender.tx(d.bio || '', 'narr'), mate75: id,
    }, onClose);
  },
  // v241：一起加入的好幾位。每人一格：頭像、名字、等級、系別、經營能力裡最高的兩項；細項到「夥計」頁看
  group(ids) {
    const L = ids.filter((id) => COMPANIONS[id] && G.companions[id]), names = L.map((id) => State.name(id)).join('、');
    const key = 'join75:' + L.join('+'); if (!L.length || Fanfare.seen[Fanfare.key(key)]) return;
    for (const id of L) Fanfare.seen[Fanfare.key('join75:' + id)] = 1;
    Fanfare.once(key, { kind: 'mate', title: '夥伴回來了！', name: names, icon: '', group75: L });
  },
  groupHTML(ids) {
    return `<div class="jn241">${ids.map((id) => {
      const top = Join75.biz(id).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => `<span>${Join75.esc(k)} ${v}</span>`).join('');
      return `<div><img src="${portraitURL(LOOKS[id], 4)}" alt=""><b>${Join75.esc(State.name(id))}</b><small>${Join75.esc(Join75.tx(COMPANIONS[id].title || ''))}</small><span>Lv ${State.lv(id)}</span>${top}</div>`;
    }).join('')}</div>`;
  },
  // v84：開場對話說完，店裡原本就有的阿蓮、蘇嵐也跳卡（作者 2026-12-13）。卡片排進佇列，有對話在跑就等對話說完
  // 二周目以後兩人改成一月初一早上上門（v52return），加入時照一般的卡跳，這裡找不到人就不跳
  starters() {
    if (typeof Fanfare === 'undefined' || !Fanfare.live() || typeof G === 'undefined' || !G || !G.companions) return;
    for (const id of ['lian', 'qing']) if (G.companions[id]) Join75.show(id, id === 'lian' ? `${State.name('lian')} 留下來掌勺了！` : null);
  },
};
if (typeof window !== 'undefined') window.Join75 = Join75;

(function () {
  if (typeof Fanfare === 'undefined' || typeof State === 'undefined') return;
  Fanfare.KIND.mate = { label: '新夥伴', icon: '' };
  // 卡片畫好以後，補上品級標籤、能力和技能
  const pump0 = Layers.below('Fanfare.pump', 'v75join', Fanfare);
  Layers.add('Fanfare.pump', 'v75join', function () {
    const out = pump0.apply(this, arguments);
    try {
      const it = Fanfare.cur, id = it && it.o && it.o.mate75, grp = it && it.o && it.o.group75;
      const card = (id || grp) && document.querySelector('#fanfare .ff-card');
      if (card && grp) { if (!card.querySelector('.jn241')) card.querySelector('.ff-mid').outerHTML = Join75.groupHTML(grp); return out; }
      if (card && !card.querySelector('.jn75')) {
        const sub = card.querySelector('.ff-sub');
        if (sub && typeof Roster !== 'undefined' && Roster.badge) sub.insertAdjacentHTML('afterend', Roster.badge(id));
        const more = card.querySelector('.ff-more');
        if (more) more.insertAdjacentHTML('beforebegin', Join75.html(id)); else card.insertAdjacentHTML('beforeend', Join75.html(id));
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('join75', e); }
    return out;
  }, Fanfare);
  // 加入的那一刻：先把人加進去，等這一輪的事情都算完（技能、能力、繼承）再跳
  let batch = null;
  const install = () => {
    if (State.addCompanion._jn75) return;
    const add0 = Layers.below('State.addCompanion', 'v75join', State);
    Layers.add('State.addCompanion', 'v75join', function (g, id) {
      const had = !!(g && g.companions && g.companions[id]);
      const out = add0.apply(this, arguments);
      try {
        if (!had && g && typeof G !== 'undefined' && g === G && id !== 'player' && G.companions[id] && Fanfare.live()) {
          if (!batch) { batch = []; setTimeout(() => { const L = batch.filter((x) => G && G.companions[x]); batch = null; if (L.length > 1 && Cycle.n() >= 2) Join75.group(L); else L.forEach((x) => Join75.show(x)); }, 0); }
          batch.push(id);
        }
      } catch (e) { Dbg.err(e); }
      return out;
    }, State);
    State.addCompanion._jn75 = true;
  };
  install();   // 跳卡排在 setTimeout 之後，其他檔案包在裡面或外面都一樣
})();

;
// ===== [v81cursor.js] 古風劍形游標 =====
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
      try { fix(sh.cssRules); done.add(sh); } catch (e) { Dbg.err(e); }
    }
  };
  const C81 = { MAP, sweep };
  window.C81 = C81;
  sweep();

  // 之後才插進 <head> 的 <style>／<link> 也換
  // 沒有瀏覽器的環境（無頭測試）到這裡為止，不要丟錯誤讓同一支檔案後面的段落跟著停掉
  if (typeof MutationObserver === 'undefined') return;
  new MutationObserver((list) => {
    for (const m of list) for (const n of m.addedNodes) {
      if (n.nodeName === 'LINK') n.addEventListener('load', sweep, { once: true });
      if (n.nodeName === 'STYLE' || n.nodeName === 'LINK') sweep();
    }
  }).observe(document.head, { childList: true });
  Boot.onLoad(sweep);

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

;
// ===== [v100ui.js] 兵器、防具名字前面的屬性方塊（包 `Armory.icon`、`Armor.icon`，MutationObserv… =====
// 用途：兵器、防具名字前面的屬性方塊（包 `Armory.icon`、`Armor.icon`，MutationObserver 把方塊搬進名字前面）；能力文字不再寫屬性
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
      const b = nx && (nx.matches('b') ? nx : nx.querySelector(':scope > b, :scope > span > b, :scope > .fg111-top > b'));   // fg111-top：冶煉頁的圖紙卡
      if (b) { c.setAttribute('data-p', '1'); b.insertBefore(c, b.firstChild); }
      else c.remove();
    });
  },
};

(function () {
  if (typeof Armory !== 'undefined' && Armory.icon) {
    const ic0 = Layers.below('Armory.icon', 'v100ui', Armory);
    Layers.add('Armory.icon', 'v100ui', function (w) {
      const h = ic0.apply(this, arguments);
      try { return typeof h === 'string' ? h + UI100.chip(typeof WEAPONS !== 'undefined' ? WEAPONS : null, typeof EL56 !== 'undefined' ? EL56.WEAPON : null, w) : h; } catch (e) { return h; }
    }, Armory);
  }
  // 防具：等頁面載完再包，方塊才會在最外面
  const wrapArmor = () => {
    if (typeof Armor === 'undefined' || !Armor.icon || Armor.icon._u100) return;
    const ia0 = Layers.below('Armor.icon', 'v100ui', Armor);
    Layers.add('Armor.icon', 'v100ui', function (a) {
      const h = ia0.apply(this, arguments);
      try { return typeof h === 'string' ? h + UI100.chip(typeof ARMORS !== 'undefined' ? ARMORS : null, typeof EL56 !== 'undefined' ? EL56.ARMOR : null, a) : h; } catch (e) { return h; }
    }, Armor);
    Armor.icon._u100 = true;
  };
  if (typeof window !== 'undefined') Boot.onLoad(wrapArmor); else wrapArmor();
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  // MutationObserver 的回呼在畫面重畫之前就跑，方塊不會先出現在圖示後面再跳過去
  const run = () => { try { UI100.place(document.body); } catch (e) { Dbg.err(e); } };
  const start = () => { run(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
