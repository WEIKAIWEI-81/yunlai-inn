// ============================================================
//  v43：介面整理（依 UI/UX 建議挑合適的做）
//  ・探索：手機上每個人的體力列放在最上面；體力剩三成以下的人加紅框
//  ・採買分成子分頁：食材／藥鋪雜貨／兵器裝備／行商（行商來了有記號），記得上次看的那頁
//  ・彈窗：Esc 或點外面的暗處就能關（有 × 的彈窗才行）
//  ・頂端列多一顆「設定」：音樂來源、音樂音量、音效開關與音量、字型、存檔匯出匯入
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
  sfxVol: null, font: 'px',
  load() {
    try { const s = JSON.parse(localStorage.getItem(Set43.KEY) || 'null'); if (s) { if (typeof s.sfxVol === 'number') Set43.sfxVol = Math.max(0, Math.min(1, s.sfxVol)); if (s.font === 'clear') Set43.font = 'clear'; } } catch (e) { }
  },
  save() { try { localStorage.setItem(Set43.KEY, JSON.stringify({ sfxVol: Set43.sfxVol, font: Set43.font })); } catch (e) { } },
  // 音效音量：沒調過就跟音樂一樣（維持原本的聽感）
  sfxV() { return Set43.sfxVol != null ? Set43.sfxVol : (typeof BGM !== 'undefined' ? BGM.vol : 0.5); },
  sfxLevel() { return typeof Sfx !== 'undefined' && Sfx.on ? Set43.sfxV() * Set43.sfxV() : 0; },
  applyFont() { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('font43', Set43.font === 'clear'); },

  // ---------- 設定視窗 ----------
  html() {
    const m = typeof BGM !== 'undefined' ? BGM.mode() : 'off';
    const mv = Math.round((typeof BGM !== 'undefined' ? BGM.vol : 0.5) * 100), sv = Math.round(Set43.sfxV() * 100);
    const on = typeof Sfx !== 'undefined' && Sfx.on;
    const seg = (act, list, cur) => `<span class="s43-seg">${list.map(([v, t]) => `<button class="btn sm ${cur === v ? 'primary' : ''}" data-act="${act}" data-v="${v}">${t}</button>`).join('')}</span>`;
    return `<div class="s43">
      <h3>音樂</h3>
      <div class="s43-row"><span>播放</span>${seg('s43music', [['off', '關閉'], ['mp3', 'MP3'], ['syn', '程式合成']], m)}</div>
      <div class="s43-row"><span>音量</span><input type="range" min="0" max="100" step="1" value="${mv}" data-s43="music" aria-label="音樂音量"><b class="s43-v">${mv}</b></div>
      <h3>音效</h3>
      <div class="s43-row"><span>播放</span>${seg('s43sfx', [['off', '關閉'], ['on', '開啟']], on ? 'on' : 'off')}</div>
      <div class="s43-row"><span>音量</span><input type="range" min="0" max="100" step="1" value="${sv}" data-s43="sfx" aria-label="音效音量"><b class="s43-v">${sv}</b></div>
      <h3>字型</h3>
      <div class="s43-row"><span>文字</span>${seg('s43font', [['px', '像素字'], ['clear', '清晰字']], Set43.font)}</div>
      <p class="hint">清晰字比較好讀長段文字；畫面裡的小字不受影響。</p>
      <h3>存檔</h3>
      <div class="s43-row"><span>備份</span><span class="s43-seg"><button class="btn sm" data-act="s43export">匯出存檔</button><button class="btn sm" data-act="s43import">匯入存檔</button></span></div>
      <p class="hint">換手機、換瀏覽器，或從 Safari 搬到主畫面版時，先在舊的地方匯出，再到新的地方匯入。</p>
    </div>`;
  },
  open() { UI.modal(Set43.html(), [{ text: '關閉', cls: 'primary' }], { cls: 's43-modal' }); },
  refresh() { const b = document.querySelector('#modal .s43'); if (b) b.outerHTML = Set43.html(); },

  setMusic(next) {
    if (typeof BGM === 'undefined') return;
    const syn0 = !!BGM.preferSyn;
    if (next === 'off') BGM.muted = true;
    else { BGM.muted = false; if (BGM.vol < 0.05) BGM.vol = 0.5; BGM.preferSyn = next === 'syn'; }
    for (const k in BGM.audio) BGM.audio[k].muted = BGM.muted;
    BGM.unlock();
    if (syn0 !== !!BGM.preferSyn && BGM.cur) BGM.play(BGM.cur);
    else { const a = BGM.cur && BGM.audio[BGM.cur]; if (a && !a.paused) BGM.fadeTo(a, BGM.level()); }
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

  // ---------- 存檔匯出／匯入 ----------
  keys() { const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^yunlai_/.test(k)) out.push(k); } return out.sort(); },
  b64e(s) { const b = new TextEncoder().encode(s); let t = ''; for (let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(t); },
  b64d(s) { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return new TextDecoder().decode(b); },
  pack() {
    // 只匯出已經存好的檔（每天早上、晚上各存一次），不在這裡另外存：白天中途存會多出一個回溯點
    const keys = {}; for (const k of Set43.keys()) keys[k] = localStorage.getItem(k);
    return 'YUNLAI1:' + Set43.b64e(JSON.stringify({ game: 'yunlai', v: 1, t: Date.now(), keys }));
  },
  unpack(code) {
    code = String(code || '').trim();
    if (code[0] === '{') { const o = JSON.parse(code); return o.keys ? o : null; }
    const m = code.replace(/\s+/g, '').match(/^YUNLAI1:(.+)$/);
    if (!m) return null;
    const o = JSON.parse(Set43.b64d(m[1]));
    return o && o.game === 'yunlai' && o.keys ? o : null;
  },
  exportBox() {
    const code = Set43.pack(), has = !!localStorage.getItem('yunlai_inn_save_v1');
    UI.modal(`<h3>匯出存檔</h3>
      ${has ? '' : '<p class="red">目前沒有遊戲進度，匯出的只有設定和收藏。</p>'}
      <p>把下面這串文字複製起來（或下載成檔案），到新的地方按「匯入存檔」貼上。</p>
      <textarea class="s43-code" readonly rows="5">${code}</textarea>`,
      [{ text: '複製', keep: true, fn: () => Set43.copy(code) }, { text: '下載檔案', keep: true, fn: () => Set43.download(code) }, { text: '關閉', cls: 'primary' }], { cls: 's43-modal' });
    setTimeout(() => { const t = document.querySelector('#modal .s43-code'); if (t) { t.focus(); t.select(); } }, 30);
  },
  copy(code) {
    const done = () => UI.toast('已複製存檔文字');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, () => Set43.copyOld());
    else Set43.copyOld();
  },
  copyOld() { const t = document.querySelector('#modal .s43-code'); if (t) { t.focus(); t.select(); try { document.execCommand('copy'); UI.toast('已複製存檔文字'); } catch (e) { UI.toast('請長按文字框，全選後複製', 'bad'); } } },
  download(code) {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    const name = `雲來客棧存檔-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.txt`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  },
  importBox() {
    UI.modal(`<h3>匯入存檔</h3>
      <p>貼上匯出的存檔文字，或選擇下載的存檔檔案。</p>
      <textarea class="s43-code" rows="5" placeholder="YUNLAI1:……"></textarea>
      <p><label class="btn sm s43-file">選擇檔案<input type="file" accept=".txt,.json,text/plain,application/json" hidden></label></p>
      <p class="red">匯入後，這裡目前的進度會被換掉。</p>`,
      [{ text: '取消' }, { text: '匯入', cls: 'primary', keep: true, fn: () => Set43.tryImport() }], { cls: 's43-modal' });
    setTimeout(() => {
      const f = document.querySelector('#modal .s43-file input'); if (!f) return;
      f.addEventListener('change', () => { const file = f.files && f.files[0]; if (!file) return; file.text().then(t => { const ta = document.querySelector('#modal .s43-code'); if (ta) ta.value = t.trim(); }); });
    }, 30);
  },
  tryImport() {
    const ta = document.querySelector('#modal .s43-code');
    let o = null; try { o = Set43.unpack(ta && ta.value); } catch (e) { o = null; }
    if (!o) { UI.toast('看不懂這串存檔文字，請確認有完整複製', 'bad'); return; }
    const save = o.keys.yunlai_inn_save_v1;
    let info = '';
    try { const s = save && JSON.parse(save); if (s) info = `${s.innName || ''}${s.day != null ? `・第 ${s.day} 天` : ''}`; } catch (e) { }
    const when = o.t ? new Date(o.t).toLocaleString() : '';
    UI.modal(`<h3>確定要匯入嗎？</h3><p>這份存檔${when ? `匯出於 ${U.esc(when)}` : ''}${info ? `（${U.esc(info)}）` : ''}。</p><p class="red">這裡目前的進度、收藏和設定都會被換成這份存檔，原本的無法復原。</p>`,
      [{ text: '取消' }, { text: '換成這份存檔', cls: 'primary', fn: () => Set43.apply(o) }], { cls: 's43-modal' });
  },
  apply(o) {
    for (const k of Set43.keys()) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(o.keys)) if (/^yunlai_/.test(k) && typeof v === 'string') localStorage.setItem(k, v);
    // 重新整理之前，遊戲別再把舊的進度寫回去（遊玩時間每秒都會存一次）
    const si = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (/^yunlai_/.test(String(k))) return; return si.call(this, k, v); };
    location.reload();
  },
};

// ---------- 採買分頁 ----------
const Mk43 = {
  sub: 'food',
  GROUPS: [['food', '食材'], ['shop', '藥鋪・雜貨'], ['gear', '兵器・裝備'], ['trader', '行商']],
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
    const tabs = Mk43.GROUPS.filter(([k]) => k !== 'trader' || tr).map(([k, t]) => `<button class="btn sm ${Mk43.sub === k ? 'primary' : ''}" data-act="mk43" data-v="${k}">${t}${k === 'trader' ? '<span class="badge">!</span>' : ''}</button>`).join('');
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
  ro: null, el: null,
  set() {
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
  if (typeof Sfx !== 'undefined') {
    Sfx.ready = function () {
      if (!Sfx.on || typeof Synth === 'undefined' || !Synth.ok() || Set43.sfxLevel() <= 0) return false;
      if (typeof BGM !== 'undefined' && (!BGM.unlocked || BGM.hidden)) return false;
      if (!Synth.init()) return false;
      Synth.resume();
      if (!Sfx.bus) {
        const C = Synth.ctx;
        const lim = C.createDynamicsCompressor();
        lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.12;
        lim.connect(Synth.sfxBus);
        Sfx.bus = C.createGain(); Sfx.bus.gain.value = 0.85; Sfx.bus.connect(lim);
      }
      return true;
    };
  }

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
    const rt0 = UI.renderTop;
    if (rt0) UI.renderTop = function () {
      const out = rt0.apply(this, arguments);
      try {
        mount();
        const inn = document.querySelector('#topbar .t42-inn');
        if (inn) { if (typeof Game !== 'undefined' && Game.phase === 'prep') { inn.dataset.act = 'tab'; inn.dataset.tab = 'inn'; } else { delete inn.dataset.act; delete inn.dataset.tab; } }
      } catch (e) { }
      return out;
    };

    // 採買子分頁
    const tm0 = UI.tabMarket;
    if (tm0) UI.tabMarket = function () { const html = tm0.apply(this, arguments); try { return Mk43.wrap(html); } catch (e) { return html; } };

    // 菜單篩選：可做、時令
    const likes = () => [...SEASON_LIKES[State.season()], ...(State.festival() ? State.festival().likes : [])];
    const okF = (id, f) => f === '可做' ? State.servings(id) > 0 : f === '時令' ? RECIPE[id].tags.some(t => likes().includes(t)) : true;
    const tmenu0 = UI.tabMenu, rc0 = UI.recipeCard;
    if (tmenu0) UI.tabMenu = function () {
      const f = UI.cuFilter, special = f === '可做' || f === '時令';
      let html;
      if (special) {
        const rc = UI.recipeCard;
        UI.cuFilter = ''; UI.recipeCard = function (id) { return okF(id, f) ? rc.apply(this, arguments) : ''; };
        try { html = tmenu0.apply(this, arguments); } finally { UI.cuFilter = f; UI.recipeCard = rc; }
        html = html.replace('class="fchip on" data-act="cuFilter" data-cu=""', 'class="fchip" data-act="cuFilter" data-cu=""');
      } else html = tmenu0.apply(this, arguments);
      const all = Object.keys(G.recipes), nOk = all.filter(id => okF(id, '可做')).length, nSe = all.filter(id => okF(id, '時令')).length;
      const add = `<button class="fchip ok43 ${f === '可做' ? 'on' : ''}" data-act="cuFilter" data-cu="可做">可做<small>${nOk}</small></button><button class="fchip ok43 ${f === '時令' ? 'on' : ''}" data-act="cuFilter" data-cu="時令">時令<small>${nSe}</small></button>`;
      return html.replace(/(<button class="fchip spec[^>]*>[^<]*<\/button>)/, '$1' + add);
    };

    // 開門前的提醒：直接附上補救的按鈕
    if (typeof Game !== 'undefined' && Game.openBusiness) {
      const ob0 = Game.openBusiness;
      Game.openBusiness = function () {
        const c0 = UI.confirm;
        UI.confirm = function (text, yes, yesText) {
          UI.confirm = c0;
          const fixes = [];
          const empty = G.menu.filter(id => State.servings(id) === 0);
          if (empty.length && UI.restock && State.restockPlan) {
            const cost = State.restockPlan(5).cost;
            if (cost > 0) fixes.push({ text: `補食材（${cost} 文）`, fn: () => { UI.restock(5); setTimeout(() => Game.openBusiness(), 0); } });
          }
          if ((!State.jobCount('cook') || !State.jobCount('desk')) && UI.autoJobs) fixes.push({ text: '自動安排夥計', fn: () => { UI.autoJobs(); UI.renderTabBody && UI.renderTabBody(); setTimeout(() => Game.openBusiness(), 0); } });
          if (!fixes.length) return c0.apply(this, arguments);
          UI.modal(`<p>${text}</p>`, [{ text: '取消' }, ...fixes, { text: yesText || '確定', cls: 'primary', fn: yes }]);
        };
        try { return ob0.apply(this, arguments); } finally { UI.confirm = c0; }
      };
    }

    // 請吃飯：聽說過頭目愛吃的菜，標出來
    const nt0 = UI.nightTreat;
    if (nt0) UI.nightTreat = function () {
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
      } catch (e) { }
      return out;
    };

    // 動作
    const act0 = UI.act;
    UI.act = function (a, ds) {
      switch (a) {
        case 'set43': return Set43.open();
        case 's43music': Set43.setMusic(ds.v); return Set43.refresh();
        case 's43sfx': Set43.setSfx(ds.v === 'on'); return Set43.refresh();
        case 's43font': Set43.font = ds.v === 'clear' ? 'clear' : 'px'; Set43.save(); Set43.applyFont(); return Set43.refresh();
        case 's43export': return Set43.exportBox();
        case 's43import': return Set43.importBox();
        case 'mk43': Mk43.sub = ds.v || 'food'; return UI.renderTabBody();
      }
      return act0.apply(this, arguments);
    };

    // 探索畫面
    if (typeof Explore !== 'undefined' && Explore.render) {
      const er0 = Explore.render;
      Explore.render = function () { const out = er0.apply(this, arguments); try { Ex43.after(); } catch (e) { } return out; };
    }

    // 晚上存檔：每天第一次進入晚上時存（夜探回來也會經過這裡，不再重存）
    if (typeof Game !== 'undefined' && Game.toNight && typeof State !== 'undefined') {
      const tn0 = Game.toNight;
      Game.toNight = function () {
        try {
          if (G && G.day != null && G._nsv !== G.day && !(typeof Explore !== 'undefined' && Explore.run)) {
            G._nsv = G.day; G.savedPhase = 'night';
            localStorage.setItem(SAVE_KEY, JSON.stringify(G));   // 不經過 State.save：不留回溯點
          }
        } catch (e) { }
        if (G) delete G.savedPhase;
        return tn0.apply(this, arguments);
      };
      const sv0 = State.save;
      State.save = function () { if (typeof G !== 'undefined' && G) delete G.savedPhase; return sv0.apply(this, arguments); };
      const cg0 = Game.continueGame;
      if (cg0) Game.continueGame = function () {
        const out = cg0.apply(this, arguments);
        try {
          if (G && G.savedPhase === 'night') {
            delete G.savedPhase;
            Game.toNight();
            UI.renderTop();
          }
        } catch (e) { console.error(e); }
        return out;
      };
    }

    // 手機固定列
    const panel = document.getElementById('panel');
    if (panel && typeof MutationObserver !== 'undefined') new MutationObserver(() => { Stick43.watch(); Stick43.set(); }).observe(panel, { childList: true, subtree: true });
    Stick43.watch();
    window.addEventListener('resize', () => Stick43.set());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Stick43.set());
    setInterval(() => { if (document.body.classList.contains('ops-m') && !document.hidden) Stick43.set(); }, 1500);   // 保險：系統字放大、換行時也跟上
  };
  window.addEventListener('load', () => setTimeout(install, 30));
})();
