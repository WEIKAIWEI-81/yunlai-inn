// 介面第 3 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v42menu、v43ui、v49warp

;
// ===== [v42menu.js] 菜單頁小格子、選單圖示格 =====
// ============================================================
//  v42c：菜單頁的菜譜改成小格子（跟菜譜圖鑑一樣排）
//  ・每格只放：圖示、菜名、售價、菜系（顏色）與種類、可做幾份；拿手、新鮮用小記號
//  ・點格子打開詳細：圖示、菜名、標籤、售價；品級、難易度、還能做幾份、做過幾次；食材和庫存；掌勺、熟練、怎麼學到的。下面有「加入菜單／移出菜單」
//  ・格子右上角的小鈕直接加入或移出，不用打開詳細
//  （載入順序：… → v42talk → v42menu）
// ============================================================

const Menu42 = {
  cell(id, on) {
    const r = RECIPE[id], n = State.servings(id);
    const cu = CUISINES[r.cuisine], sc = State.bestSpecCook(id), fresh = State.freshOk(id);
    const marks = (sc ? '<i class="mg-spec" title="掌勺的人拿手">★</i>' : '') + (fresh ? '<i class="mg-fresh" title="自家新鮮食材">🌱</i>' : '');
    return `<div class="mg42c ${on ? 'on' : ''} ${n === 0 ? 'none' : ''}" data-act="menu42" data-id="${id}" style="--c:${cu ? cu.color : '#a88858'}" title="${U.esc(r.name)}・${U.esc(r.cuisine)}${U.esc(r.cat)}">
      <button class="mg-tg" data-act="menuToggle" data-id="${id}" title="${on ? '移出菜單' : '加入菜單'}" aria-label="${on ? '移出菜單' : '加入菜單'}">${on ? '✓' : '＋'}</button>
      ${iconImg(id, 28)}<b>${U.esc(r.name)}</b>
      <span class="mg-price">${UI.money(Sim.price(id))}</span>
      <span class="mg-type"><em>${U.esc(r.cuisine)}</em>${U.esc(r.cat)}</span>
      <span class="mg-n ${n === 0 ? 'red' : ''}">可做 ${n}</span>${marks ? `<span class="mg-marks">${marks}</span>` : ''}
    </div>`;
  },
  // 詳細卡：上面是圖示、菜名、標籤和售價；中間四格數字；下面是食材、掌勺、熟練、來源
  detail(id, on) {
    const r = RECIPE[id], rec = G.recipes[id] || {}, n = State.servings(id);
    const cu = CUISINES[r.cuisine], sc = State.bestSpecCook(id), fresh = State.freshOk(id);
    const tier = r.tier || 1, diff = r.diff || r.tier || 1, need = 18 + diff * 12;
    const stars = `<span class="md42-star">${'★'.repeat(tier)}</span><span class="md42-star off">${'★'.repeat(Math.max(0, 5 - tier))}</span>`;
    const dots = `<span class="md42-dot">${'●'.repeat(diff)}</span><span class="md42-dot off">${'●'.repeat(Math.max(0, 5 - diff))}</span>`;
    const keeps = State.keepMap();   // v228：留給晚上的
    const ing = Object.keys(r.ing).map(k => {
      const have = G.stock[k] || 0, keep = keeps[k] || 0, want = r.ing[k], lack = State.free(k) < want, fr = State.freshN(k) >= want;
      const nm = (typeof INGREDIENTS !== 'undefined' && INGREDIENTS[k] && INGREDIENTS[k].name) || (typeof HERBS !== 'undefined' && HERBS[k] && HERBS[k].name) || k;
      return `<li class="${lack ? 'lack' : ''}">${iconImg(k, 24)}<b>${U.esc(nm)}${want > 1 ? `<i>×${want}</i>` : ''}</b><small>${lack && !keep ? '不夠' : '庫存'} ${have}${keep ? `・留 ${keep}` : ''}${fr ? '・🌱' : ''}</small></li>`;
    }).join('');
    const m = Math.floor(rec.mastery || 0);
    const src = typeof Cookbook !== 'undefined' && Cookbook.text ? Cookbook.text(id) : '';
    return `<div class="md42" style="--c:${cu ? cu.color : '#a88858'}">
      <div class="md42-head">
        <div class="md42-ic">${iconImg(id, 48)}</div>
        <div class="md42-name"><b>${U.esc(r.name)}</b>${on ? '<span class="md42-on">今日菜單</span>' : ''}
          <div class="md42-chips">${UI.cuChip(r.cuisine)}${UI.catChip(r.cat)}${r.tags.map(t => UI.tagChip(t)).join('')}</div></div>
        <div class="md42-price"><b>${UI.money(Sim.price(id))}</b>${fresh ? '<small title="用自家剛收成的食材，賣得比較貴">🌱 新鮮食材</small>' : '<small>售價</small>'}</div>
      </div>
      <div class="md42-stats">
        <div><span>品級</span><b>${stars}</b></div>
        <div><span>難易度</span><b>${dots}</b><small>廚藝 ${need} 以上</small></div>
        <div><span>還能做</span><b class="${n === 0 ? 'red' : ''}">${n} 份</b></div>
        <div><span>做過</span><b>${rec.cooked || 0} 次</b></div>
      </div>
      <h4 class="md42-h">食材</h4>
      <ul class="md42-ing">${ing}</ul>
      <div class="md42-two">
        <div><h4 class="md42-h">掌勺</h4><p>${sc ? `<span class="md42-spec">★</span> ${U.esc(State.name(sc.id))}拿手${sc.m >= 2 ? '（菜系和種類都拿手）' : ''}` : '<span class="dim">還沒有人特別拿手</span>'}</p></div>
        <div><h4 class="md42-h">熟練</h4><p class="md42-ms">${UI.bar(m, 100, 'gold')}<small>${m} / 100</small></p></div>
      </div>
      ${src ? `<h4 class="md42-h">怎麼學到的</h4><p class="md42-src">${U.esc(src)}</p>` : ''}
    </div>`;
  },
  show(id) {
    if (!RECIPE[id] || !G.recipes[id]) return;
    const on = G.menu.includes(id);
    const isFull = !on && G.menu.length >= State.level().menu;
    UI.modal(Menu42.detail(id, on), [
      { text: '關閉' },
      { text: on ? '移出菜單' : isFull ? '菜單已滿' : '加入菜單', cls: on ? '' : 'primary', disabled: isFull, fn: () => UI.toggleMenu(id) },
    ], { cls: 'mg42-modal' });
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const install = () => {
    if (typeof UI === 'undefined') return;
    const tm0 = Layers.below('UI.tabMenu', 'v42menu', UI);
    Layers.add('UI.tabMenu', 'v42menu', function () { return tm0.apply(this, arguments).replace('<div class="rgrid">', '<div class="rgrid mg42">'); }, UI);
    UI.onAct('menu42', function (a, ds, _el, next) {
      if (a === 'menu42') return Menu42.show(ds.id);
      return next();
    }, 'v42menu.js');
  };
  Boot.onLoad(() => setTimeout(install, 0));
})();

;
// ===== [v43ui.js] 設定、市場子分頁、菜卡等介面整理（v83 拿掉存檔匯出匯入 =====
// ============================================================
//  v43：介面整理（依 UI/UX 建議挑合適的做）
//  ・探索：手機上每個人的體力列放在最上面；體力剩三成以下的人加紅框
//  ・採買分成子分頁：食材／藥鋪雜貨／兵器裝備／行商（行商來了有記號），記得上次看的那頁
//  ・彈窗：Esc 或點外面的暗處就能關（有 × 的彈窗才行）
//  ・頂端列多一顆「設定」：音樂來源、音樂音量、音效開關與音量、字型
//    （v84：遊戲中多一顆「回到開始畫面」，能存檔的時候先存進第一格，再重新整理回到開始畫面）
//    （v83：存檔匯出匯入拿掉了，只留雲端存檔，免得玩家改存檔文字裡的數值）
//  ・音效音量和音樂分開（音樂關掉，音效照樣有）
//  ・手機上「開門營業」那一列的高度變了，下面固定的分頁列跟著移，不會疊在一起或留縫
//  ・頂端列可以點的格子看得出來；準備階段點「客棧 Lv」直接到客棧頁
//  ・開門前的提醒直接附「補食材」「自動安排夥計」
//  ・菜單篩選多「可做」「時令」
//  ・請吃飯時，聽說過頭目愛吃的菜會標出來
//  ・存檔：除了每天早上，晚上開始時也存一次（夜探回來不再存）；「繼續遊戲」讀到晚上的存檔就從那天晚上開始
//    晚上這次不留回溯點，後悔寶物照樣回到某一天的早上
//  （載入順序：放在最後）
// ============================================================

const Set43 = {
  KEY: 'yunlai_set43',
  sfxVol: null, font: 'px', seen: true, fast: false,   // seen：前幾輪演過的劇情自動跳過（ui-06 的 Seen197）；fast：每天開店就快轉（作者 2026-12-26，sim.js 的 init）
  load() {
    try { const s = JSON.parse(localStorage.getItem(Set43.KEY) || 'null'); if (s) { if (typeof s.sfxVol === 'number') Set43.sfxVol = Math.max(0, Math.min(1, s.sfxVol)); if (s.font === 'clear') Set43.font = 'clear'; if (s.seen === false) Set43.seen = false; if (s.fast === true) Set43.fast = true; } } catch (e) { Dbg.err(e); }
  },
  save() { try { localStorage.setItem(Set43.KEY, JSON.stringify({ sfxVol: Set43.sfxVol, font: Set43.font, seen: Set43.seen, fast: Set43.fast })); } catch (e) { Dbg.err(e); } },
  // 音效音量：沒調過就跟音樂一樣（維持原本的聽感）
  sfxV() { return Set43.sfxVol != null ? Set43.sfxVol : (typeof BGM !== 'undefined' ? BGM.vol : 0.5); },
  sfxLevel() { return typeof Sfx !== 'undefined' && Sfx.on ? Set43.sfxV() * Set43.sfxV() : 0; },
  applyFont() { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('font43', Set43.font === 'clear'); },

  // ---------- 設定視窗 ----------
  html() {
    const m = typeof BGM !== 'undefined' ? BGM.mode() : 'off';
    const mv = Math.round((typeof BGM !== 'undefined' ? BGM.vol : 0.5) * 100), sv = Math.round(Set43.sfxV() * 100);
    const on = typeof Sfx !== 'undefined' && Sfx.on;
    const seg = (act, list, cur) => `<span class="s43-seg">${list.map(([v, t]) => `<button class="btn sm ${cur === v ? 'on' : ''}" aria-pressed="${cur === v}" data-act="${act}" data-v="${v}">${t}</button>`).join('')}</span>`;
    return `<div class="s43">
      <h2>設定</h2>
      <h3>音樂</h3>
      <div class="s43-row"><span>播放</span>${seg('s43music', [['off', '關'], ['mp3', 'MP3'], ['syn', '程式合成']], m)}</div>
      <div class="s43-row"><span>音量</span><input type="range" min="0" max="100" step="1" value="${mv}" data-s43="music" aria-label="音樂音量"><b class="s43-v">${mv}</b></div>
      <h3>音效</h3>
      <div class="s43-row"><span>播放</span>${seg('s43sfx', [['off', '關'], ['on', '開']], on ? 'on' : 'off')}</div>
      <div class="s43-row"><span>音量</span><input type="range" min="0" max="100" step="1" value="${sv}" data-s43="sfx" aria-label="音效音量"><b class="s43-v">${sv}</b></div>
      <h3>字型</h3>
      <div class="s43-row"><span>文字</span>${seg('s43font', [['px', '像素字'], ['clear', '清晰字']], Set43.font)}</div>
      <h3>營業</h3>
      <div class="s43-row"><span>快轉</span>${seg('s43fast', [['off', '只管當天'], ['on', '每天自動']], Set43.fast ? 'on' : 'off')}</div>
      ${Seen197.shown() ? `<h3>劇情</h3>
      <div class="s43-row"><span>演過的</span>${seg('s43seen', [['on', '自動跳過'], ['off', '再演一次']], Set43.seen ? 'on' : 'off')}</div>
      <p class="hint">跳過支線和節日，該拿的東西照樣拿得到。主線不會跳過。</p>` : ''}
      ${typeof IOS29 !== 'undefined' && IOS29.canFs && IOS29.canFs() ? `<h3>畫面</h3>
      <div class="s43-row"><span>大小</span>${seg('s43fs', [['off', '一般'], ['on', '全螢幕']], IOS29.fsOn() ? 'on' : 'off')}</div>` : ''}
      ${Game.phase && Game.phase !== 'title' ? '<h3>說明</h3><div class="s43-row"><button class="btn sm" data-act="s43howto">遊戲說明</button></div>' : ''}
    </div>`;
  },
  open() {
    const btns = [{ text: '關閉' }];
    if (typeof Game !== 'undefined' && Game.phase && Game.phase !== 'title') btns.unshift({ text: '回到開始畫面', cls: 's84-home', fn: () => Set43.home() });   // v84：遊戲中才有
    UI.modal(Set43.html(), btns, { cls: 's43-modal' });
  },
  // v84：回到開始畫面。開店前、晚上能存檔的時候先存進第一格；其他時候從上一次自動存檔接著玩
  home() {
    const why = typeof Slot63 !== 'undefined' && Slot63.why ? Slot63.why() : '現在不能存檔。';
    const txt = !why ? '<p>現在的進度會先存進第一格（自動存檔），之後點「繼續遊戲」就能接著玩。</p>'
      : `<p>${why}</p><p class="red">回到開始畫面以後，會從上一次自動存檔的地方接著玩，這之後的進度會不見。</p>`;
    UI.modal(`<h2>要回到開始畫面嗎？</h2>${txt}`, [{ text: '取消', fn: () => Set43.open() }, { text: '回到開始畫面', cls: 'primary', fn: () => Set43.goHome(!why) }], { cls: 's43-modal' });
  },
  goHome(save) {
    if (save && typeof Slot63 !== 'undefined' && Slot63.pack) { try { Slot63.pack(''); } catch (e) { console.error(e); } }
    // v208：這裡不用擋寫入（存檔就是現在這一份）。重新整理失敗的話可以留下來接著玩
    State.leave(() => location.reload(), { text: '正在回到開始畫面……', back: '留在這裡接著玩' });
  },
  refresh() { const b = document.querySelector('#modal .s43'); if (b) b.outerHTML = Set43.html(); },

  setMusic(next) {
    if (typeof BGM === 'undefined') return;
    if (next === 'off') BGM.muted = true;
    else { BGM.muted = false; if (BGM.vol < 0.05) BGM.vol = 0.5; BGM.preferSyn = next === 'syn'; }
    for (const k in BGM.audio) BGM.audio[k].muted = BGM.muted;
    BGM.unlock();
    if (BGM.cur) BGM.play(BGM.cur);   // 換成靜音就真的停下；換回來在點擊當下就開始放
    if (typeof Synth !== 'undefined') Synth.vol();
    BGM.save(); BGM.paint();
  },
  setSfx(on) {
    if (typeof Sfx === 'undefined') return;
    if (typeof BGM !== 'undefined' && BGM.unlock) BGM.unlock();
    Sfx.setOn(on);
    if (on && Set43.sfxV() < 0.05) { Set43.sfxVol = 0.5; Set43.save(); }
    if (typeof Synth !== 'undefined') Synth.vol();
  },
};

// ---------- 採買分頁 ----------
const Mk43 = {
  sub: 'food',
  GROUPS: [['food', '食材・藥材'], ['shop', '藥鋪・雜貨'], ['gear', '兵器・裝備'], ['trader', '行商']],   // 2026-12-17 使用者要求：食材改成食材・藥材，跟另外兩顆一樣長
  groupOf(h) {
    const t = h.textContent || '';
    if (/行商/.test(t)) return 'trader';
    if (/鐵匠|兵器|飾品|防具|護具|甲/.test(t)) return 'gear';
    if (/食材|菜市|廚具|灶/.test(t)) return 'food';
    return 'shop';
  },
  split(html) {
    const tp = document.createElement('template'); tp.innerHTML = html;
    const G4 = { food: [], shop: [], gear: [], trader: [] }; let cur = 'food';
    for (const el of [...tp.content.childNodes]) {
      if (el.nodeType === 1 && el.tagName === 'H3') cur = Mk43.groupOf(el);
      G4[cur].push(el);
    }
    return G4;
  },
  wrap(html) {
    if (typeof document === 'undefined') return html;
    const G4 = Mk43.split(html), has = (k) => G4[k].some(n => n.nodeType === 1);
    if (!has(Mk43.sub)) Mk43.sub = 'food';
    const tr = has('trader');
    const tabs = Mk43.GROUPS.filter(([k]) => k !== 'trader' || tr).map(([k, t]) => `<button class="btn sm ${Mk43.sub === k ? 'on' : ''}" data-act="mk43" data-v="${k}">${t}${k === 'trader' ? '<span class="badge">!</span>' : ''}</button>`).join('');
    const box = document.createElement('div'); G4[Mk43.sub].forEach(n => box.appendChild(n));
    return `<div class="make-sub mk43">${tabs}</div>${box.innerHTML}`;
  },
};

// ---------- 探索：手機上的體力列 ----------
const Ex43 = {
  after() {
    const r = typeof Explore !== 'undefined' && Explore.run;
    const p = document.querySelector('#panel .ex-panel');
    if (!r || !p || !r.hp || typeof HP42 === 'undefined' || p.querySelector(':scope > .ex-pool')) return;
    p.insertAdjacentHTML('afterbegin', HP42.barHTML(r));
  },
};

// ---------- 手機：固定在上面的兩列，照實際高度排 ----------
const Stick43 = {
  ro: null, el: null, stg: '0px', tb: '0px', tst: '',   // stg、tb：上次設的 --stg144、--tb145（CSS 沒設時本來就當 0）
  set() {
    // v144：手機直拿時遊戲畫面固定在上方（css/extra.css 的 v144），面板裡固定的那幾列要排在它下面：
    //   --stg144＝畫面上緣留的距離＋遊戲畫面（含下面的訊息）＋外框和底色 8 點；畫面沒有固定（電腦版、橫拿、標題）時是 0
    // v145：最上面的狀態列也固定（css/extra.css 的 v145）：--tb145＝狀態列上面留的 2 點＋狀態列的高度，
    //   遊戲畫面排在它下面 8 點（金邊、底色、遊戲畫面的外框），所以畫面上緣留的距離是 --tb145＋8；狀態列沒有固定時兩個都照原本
    const sw = document.getElementById('stage-wrap'), tb = document.getElementById('topbar');
    const pinned = (e) => !!e && document.body.classList.contains('ops-m') && typeof getComputedStyle === 'function' && getComputedStyle(e).position === 'sticky';
    const tv = pinned(tb) ? Math.round(tb.getBoundingClientRect().height) + 2 : 0;
    if (Stick43.tb !== tv + 'px') { Stick43.tb = tv + 'px'; document.body.style.setProperty('--tb145', Stick43.tb); }
    if (sw) {
      const v = pinned(sw) ? Math.round(sw.getBoundingClientRect().height) + (tv ? tv + 8 : 4) + 8 + 'px' : '0px';
      if (Stick43.stg !== v) { Stick43.stg = v; document.body.style.setProperty('--stg144', v); }
    }
    // 小通知（#toasts）放在客棧畫面的正中間：--tst217＝左邊那一欄的中線，--tsw217＝那一欄的寬度（extra.css 的 [v217ui]）。
    //   量 #stage-col，不量 #stage-wrap：劇情縮放的時候（Fit190）畫面帶著 transform，量到的是半路上的位置
    const sc = document.getElementById('stage-col'), sr = sc && sc.getBoundingClientRect();
    if (sr && sr.width && document.body.style.setProperty) {   // 無頭工具的假網頁沒有 setProperty
      const x = Math.round(sr.left + sr.width / 2) + 'px', w = Math.round(sr.width) + 'px';
      if (Stick43.tst !== x + w) { Stick43.tst = x + w; document.body.style.setProperty('--tst217', x); document.body.style.setProperty('--tsw217', w); }
    }
    const el = Stick43.el; if (!el || !el.isConnected) return;
    const h = Math.round(el.getBoundingClientRect().height);
    if (h > 0) document.body.style.setProperty(el.closest('.night-panel') ? '--act43n' : '--act43', h + 'px');
  },
  watch() {
    const el = document.querySelector('#panel > .actions, #panel .night-panel > .actions');
    if (el === Stick43.el) return;
    if (Stick43.ro) Stick43.ro.disconnect();
    Stick43.el = el;
    if (!el) return;
    if (typeof ResizeObserver !== 'undefined') { Stick43.ro = new ResizeObserver(() => Stick43.set()); Stick43.ro.observe(el); }
    Stick43.set();
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  Set43.load();

  // 音效：和音樂音量分開
  const vol0 = typeof Synth !== 'undefined' && Synth.vol;
  if (vol0) Synth.vol = function () {
    vol0.apply(this, arguments);
    if (!Synth.ctx || !Synth.sfxBus) return;
    const L = Set43.sfxLevel();
    Synth.sfxBus.gain.setTargetAtTime(Math.min(1, L * 1.1 + (L > 0 ? 0.05 : 0)), Synth.ctx.currentTime, 0.05);
  };

  // Esc、點外面暗處：關掉有 × 的彈窗
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const root = document.getElementById('modal');
    if (root && root.classList.contains('show') && root.querySelector('.modal-x')) { e.preventDefault(); UI.closeModal(); }
  });
  let downOnBack = false;
  document.addEventListener('pointerdown', (e) => { downOnBack = !!(e.target && e.target.classList && e.target.classList.contains('modal-back')); }, true);
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!downOnBack || !t || !t.classList || !t.classList.contains('modal-back')) return;
    downOnBack = false;
    const root = document.getElementById('modal');
    if (root && root.contains(t) && root.querySelector('.modal-x')) UI.closeModal();
  });

  // 設定視窗的拉桿
  document.addEventListener('input', (e) => {
    const t = e.target; if (!t || !t.dataset || !t.dataset.s43) return;
    const v = Math.max(0, Math.min(100, +t.value || 0)) / 100;
    const out = t.parentElement && t.parentElement.querySelector('.s43-v'); if (out) out.textContent = Math.round(v * 100);
    // 還沒調過音效音量的，先固定成現在聽到的大小：原本跟著音樂走，把音樂拉到 0 連音效、環境音都會不見
    if (t.dataset.s43 === 'music' && Set43.sfxVol == null) { Set43.sfxVol = BGM.vol; Set43.save(); }
    if (t.dataset.s43 === 'music' && typeof BGM !== 'undefined') { BGM.unlock(); BGM.setVol(v); if (v === 0) BGM.muted = true; BGM.save(); BGM.paint(); }
    if (t.dataset.s43 === 'sfx') { Set43.sfxVol = v; Set43.save(); if (typeof Synth !== 'undefined') Synth.vol(); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target; if (!t || !t.dataset || !t.dataset.s43) return;
    if (t.dataset.s43 === 'sfx' && typeof Sfx !== 'undefined' && Sfx.on) { if (typeof BGM !== 'undefined') BGM.unlock(); Sfx.play('buff'); }
    Set43.refresh();
  });

  const install = () => {
    if (typeof UI === 'undefined' || UI._v43ui) return;
    UI._v43ui = true;
    Set43.applyFont();

    // 頂端的「設定」鈕：跟音樂、音效鈕放在一起
    const mount = () => {
      if (typeof BGM === 'undefined' || !BGM.ui || !BGM.ui.w || BGM.ui.w.querySelector('.set43-btn')) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sfx-btn set43-btn'; b.textContent = '設定'; b.setAttribute('aria-label', '設定');
      b.addEventListener('click', (e) => { e.stopPropagation(); if (BGM.unlock) BGM.unlock(); Set43.open(); });
      BGM.ui.w.appendChild(b);
    };
    mount(); setTimeout(mount, 500);

    // 頂端列：準備階段點「客棧 Lv」到客棧頁
    const rt0 = Layers.below('UI.renderTop', 'v43ui', UI);
    if (rt0) Layers.add('UI.renderTop', 'v43ui', function () {
      const out = rt0.apply(this, arguments);
      try {
        mount();
        const inn = document.querySelector('#topbar .t42-inn');
        if (inn) { if (typeof Game !== 'undefined' && Game.phase === 'prep') { inn.dataset.act = 'tab'; inn.dataset.tab = 'inn'; } else { delete inn.dataset.act; delete inn.dataset.tab; } }
      } catch (e) { Dbg.err(e); }
      return out;
    }, UI);

    // 採買子分頁
    const tm0 = Layers.below('UI.tabMarket', 'v43ui', UI);
    if (tm0) Layers.add('UI.tabMarket', 'v43ui', function () { const html = tm0.apply(this, arguments); try { return Mk43.wrap(html); } catch (e) { return html; } }, UI);

    // （菜單的「可做／時令」篩選已經移到 v44b.js 的篩選選單 Mf44，這裡原本那段刪掉了）

    // 開門前的提醒：直接附上補救的按鈕
    if (typeof Game !== 'undefined' && Game.openBusiness) {
      const ob0 = Layers.below('Game.openBusiness', 'v43ui', Game);
      Layers.add('Game.openBusiness', 'v43ui', function () {
        const c0 = UI.confirm;
        UI.confirm = function (text, yes, yesText) {
          UI.confirm = c0;
          const fixes = [];
          const empty = G.menu.filter(id => State.servings(id) === 0);
          const few = Open203.short();
          if ((empty.length || few) && UI.restock && State.restockPlan) {
            // v203：錢不夠每道補五份就少補幾份；連一份都買不起，按鈕變灰並寫原因（以前按了只會回到同一個視窗）
            let n = 5, cost = State.restockPlan(5).cost;
            while (n > 1 && cost > G.money) cost = State.restockPlan(--n).cost;
            if (cost > G.money) fixes.push({ text: `補食材（要 ${cost.toLocaleString()} 文，錢不夠）`, disabled: true });
            else if (cost > 0) fixes.push({ text: `補食材（${cost.toLocaleString()} 文）`, fn: () => { UI.restock(n); Open203.day = G.day; setTimeout(() => Game.openBusiness(), 0); } });
          }
          // v203：派得動的人夠才附「自動安排夥計」；沒人掌勺又全都太累，換成「今日公休」（以前按了自動安排還是沒人，又回到同一個視窗）
          const cook = State.jobCount('cook'), can = Open203.staff();
          if ((!cook || !State.jobCount('desk')) && UI.autoJobs && can >= (cook ? 3 : 1)) fixes.push({ text: '自動安排夥計', fn: () => { UI.autoJobs(); UI.renderTabBody && UI.renderTabBody(); setTimeout(() => Game.openBusiness(), 0); } });
          else if (!cook) fixes.unshift({ text: '今日公休', fn: () => setTimeout(() => UI.act('restDay', {}), 0) });
          // 包場的菜單不合要求：附「去改菜單」，放在最前面
          const bq = Banquet.today();
          if (bq && Banquet.reqCheck(bq).some(r => !r.ok)) fixes.unshift({ text: '去改菜單', fn: () => { UI.tab = 'menu'; UI.renderPrep(); } });
          if (!fixes.length) return c0.apply(this, arguments);
          // v203：紅色放在補救的按鈕上，「照樣開門」用一般的樣子（位置都不變）。v217：有辦法補救就一律這樣，原本只缺一兩道菜的時候紅色還是在「照樣開門」
          const fix = fixes.find(f => !f.disabled);
          if (fix) fix.cls = 'primary';
          UI.modal(`<p>${text}</p>`, [{ text: '取消' }, ...fixes, { text: yesText || '確定', cls: fix ? '' : 'primary', fn: yes }]);
        };
        try { return ob0.apply(this, arguments); } finally { UI.confirm = c0; }
      }, Game);
    }

    // 請吃飯：聽說過頭目愛吃的菜，標出來
    const nt0 = Layers.below('UI.nightTreat', 'v43ui', UI);
    if (nt0) Layers.add('UI.nightTreat', 'v43ui', function () {
      const out = nt0.apply(this, arguments);
      try {
        if (typeof Dish39 === 'undefined' || !Dish39.favMap) return out;
        const M = Dish39.favMap();
        document.querySelectorAll('#modal [data-act="treatDish"]').forEach(b => {
          const ids = M[b.dataset.rid]; if (!ids || !ids.length || b.querySelector('.fav43')) return;
          const nm = ids.map(i => ENEMIES[i] ? ENEMIES[i].name : '').filter(Boolean).join('、');
          const dn = b.querySelector('.dn') || b;
          dn.insertAdjacentHTML('beforeend', `<span class="fav43" title="聽說${U.esc(nm)}愛吃這道">${U.esc(nm)}愛吃</span>`);
        });
      } catch (e) { Dbg.err(e); }
      return out;
    }, UI);

    // 動作
    UI.onAct(['set43', 's43music', 's43sfx', 's43font', 's43seen', 's43fast', 's43fs', 'mk43'], function (a, ds, _el, next) {
      switch (a) {
        case 'set43': return Set43.open();
        case 's43music': Set43.setMusic(ds.v); return Set43.refresh();
        case 's43sfx': Set43.setSfx(ds.v === 'on'); return Set43.refresh();
        case 's43font': Set43.font = ds.v === 'clear' ? 'clear' : 'px'; Set43.save(); Set43.applyFont(); return Set43.refresh();
        case 's43seen': Set43.seen = ds.v === 'on'; Set43.save(); return Set43.refresh();   // v197
        case 's43fast': Set43.fast = ds.v === 'on'; Set43.save(); return Set43.refresh();
        case 's43fs': if (IOS29.fsOn() !== (ds.v === 'on')) IOS29.fsToggle(); return;   // 切換好以後 fullscreenchange 會重畫
        case 'mk43': Mk43.sub = ds.v || 'food'; return UI.renderTabBody();
      }
      return next();
    }, 'v43ui.js');
    // v183：全螢幕打開或關掉以後（也可能是按 Esc、手勢離開的），設定裡的按鈕跟著換
    for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => Set43.refresh());

    // 探索畫面
    if (typeof Explore !== 'undefined' && Explore.render) {
      const er0 = Layers.below('Explore.render', 'v43ui', Explore);
      Layers.add('Explore.render', 'v43ui', function () { const out = er0.apply(this, arguments); try { Ex43.after(); } catch (e) { Dbg.err(e); } return out; }, Explore);
    }

    // 晚上存檔：每天第一次進入晚上時存（夜探回來也會經過這裡，不再重存）
    if (typeof Game !== 'undefined' && Game.toNight && typeof State !== 'undefined') {
      const tn0 = Layers.below('Game.toNight', 'v43ui', Game);
      Layers.add('Game.toNight', 'v43ui', function () {
        try {
          if (G && G.day != null && G._nsv !== G.day && !(typeof Explore !== 'undefined' && Explore.run)) {
            G._nsv = G.day; G.savedPhase = 'night';
            // 不經過 State.save：不留回溯點。空間不夠的處理和雲端上傳照樣要做
            if (State.write(G) && typeof Cloud54 !== 'undefined' && Cloud54.poke) Cloud54.poke();
          }
        } catch (e) { Dbg.err(e); }
        if (G) delete G.savedPhase;
        return tn0.apply(this, arguments);
      }, Game);
      const sv0 = Layers.below('State.save', 'v43ui', State);
      Layers.add('State.save', 'v43ui', function () { if (typeof G !== 'undefined' && G) delete G.savedPhase; return sv0.apply(this, arguments); }, State);
      const cg0 = Layers.below('Game.continueGame', 'v43ui', Game);
      if (cg0) Layers.add('Game.continueGame', 'v43ui', function () {
        const out = cg0.apply(this, arguments);
        try {
          if (G && G.savedPhase === 'night') {
            delete G.savedPhase;
            Game.toNight();
            UI.renderTop();
          }
        } catch (e) { console.error(e); }
        return out;
      }, Game);
    }

    // 手機固定列
    const panel = document.getElementById('panel');
    if (panel && typeof MutationObserver !== 'undefined') new MutationObserver(() => { Stick43.watch(); Stick43.set(); }).observe(panel, { childList: true, subtree: true });
    Stick43.watch();
    // v144、v145：遊戲畫面、狀態列的高度變了（訊息多一行、夥計列出現、節日標籤讓狀態列多一行）也跟上
    if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(() => Stick43.set()); ['stage-wrap', 'topbar'].forEach(id => { const e = document.getElementById(id); if (e) ro.observe(e); }); }
    window.addEventListener('resize', () => Stick43.set());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Stick43.set());
    setInterval(() => { if (document.body.classList.contains('ops-m') && !document.hidden) Stick43.set(); }, 1500);   // 保險：系統字放大、換行時也跟上
  };
  Boot.onLoad(() => setTimeout(install, 30));
})();

;
// ===== [v49warp.js] 縮地符樓層選單 =====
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
  // 這一層的背景縮圖（換季會換樣子的樓層，一季存一張）
  thumb(fid) {
    const k = Explore.SEASONAL[fid] ? fid + '@' + Village141.season() : fid;
    if (Warp49._th.has(k)) return Warp49._th.get(k);
    let u = '';
    try {
      const src = Explore.bgFor(fid, true).c, c = PX.canvas(160, 90), g = c.getContext('2d');
      g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, 160, 90);
      u = c.toDataURL();
    } catch (e) { u = ''; }
    Warp49._th.set(k, u);
    return u;
  },
  bgStyle(fid) { const u = Warp49.thumb(fid); return u ? `style="background-image:url(${u})"` : ''; },
  label(i, f) { return `<span class="w49-t"><small>第 ${i + 1} 層</small><b>${U.esc(f.name)}</b></span>`; },
  party() { const S = Explore.sel || {}; return ['player', ...(S.ids || [])]; },

  // 「出發設定」裡的那一行
  rowHTML(areaId, warpTo) {
    const a = DUNGEONS[areaId], f = warpTo ? a.floors[warpTo] : null;
    const slot = f
      ? `<button class="w49-slot set" data-act="warp49pick" ${Warp49.bgStyle(f.id)} title="直達第 ${warpTo + 1} 層（點一下可以改）">${Warp49.label(warpTo, f)}</button>`
      : '<button class="w49-slot" data-act="warp49pick" title="選要直達的樓層" aria-label="選要直達的樓層"></button>';
    return `<div class="p33-row w49-row"><span class="p33-k" ${Warp.n() ? '' : 'title="行商有賣，打妖物、踢館和包場也可能拿到"'}>${WARP.name}<small>×${Warp.n()}</small></span><span class="p33-v">${slot}</span></div>`;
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
