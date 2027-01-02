// 用途：介面本體：上方列、分頁、營業、夜晚、對話框、彈窗；按鈕登記表 UI.onAct
// ============================================================
//  介面：上方資訊列、準備階段分頁、營業 HUD、夜晚、對話框、彈窗
// ============================================================

const $ = (s) => document.querySelector(s);

const UI = {
  tab: 'menu',
  potSel: [],
  lastResearch: '',

  init() {
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (!el || el.disabled || !el.dataset.act) return;   // data-act="" 是刻意不接（例如對話框有選項時點框本身）
      if (!e.isTrusted && UI.under(el)) return;
      e.preventDefault();
      if (el.dataset.why && el.getAttribute('aria-disabled') === 'true') { UI.toast(el.dataset.why, 'bad'); UI.nope(el); return; }   // v203：現在不能按，說原因。v246：按鈕自己也晃兩下
      const bad = UI.bad246; UI.act(el.dataset.act, el.dataset, el);
      if (UI.bad246 !== bad) UI.nope(el);   // v246：按了才發現不行（菜單滿了、人數不夠）的，按鈕也晃兩下
    });
    // 打鐵的「敲」：手指一按下就算，不等 click（v234，inn-06 的 Hand234）
    document.addEventListener('pointerdown', (e) => Hand234.tap(e));
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (Hand234.key(e)) return;
        if (Keys203.one(e)) return;
        if (UI.dlg && !UI.dlg.choices) { e.preventDefault(); UI.dialogNext(); }
      }
    });
  },

  // ---------- 小工具 ----------
  // v246：把一段只播一次的小動畫（CSS 的 class）重新播一次
  again(el, cls) { if (!el || !el.classList) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); },
  // v246：按了不行，按鈕晃兩下。還差銀兩、石材、魄的（UI.lack），頂端列那個數字也變紅晃一下。bad246 是跳過幾次紅色的通知
  bad246: 0,
  nope(el) {
    UI.again(el, 'nope246');
    for (const k of (el.dataset.lack || '').split(' ')) if (k) UI.again(document.querySelector(`#topbar [data-g246="${k}"] :is(.money, b)`), 'poor246');
  },
  // v246：準備和夜晚的時候，銀兩、石材、魄變多變少，頂端列那個數字跳一下，下面飄出「+120」「−45」。讀檔、換一天、營業和外出的時候不跳
  top246: null,
  topDiff() {
    const key = G ? [G.cycle, G.day, Game.phase, !!Explore.run].join() : '', was = UI.top246, now = { key, money: G ? Math.floor(G.money) : 0, stone: G ? G.stone : 0, po: G ? G.po || 0 : 0 };
    UI.top246 = now;
    if (!was || !key || was.key !== key || Explore.run || !['prep', 'night'].includes(Game.phase)) return;
    for (const k of ['money', 'stone', 'po']) {
      const d = now[k] - was[k], el = d && document.querySelector(`#topbar [data-g246="${k}"]`); if (!el) continue;
      const r = el.getBoundingClientRect(); if (!r.width) continue;
      const f = document.createElement('i'); f.className = `gain246 ${d > 0 ? 'up' : 'down'}`; f.textContent = `${d > 0 ? '+' : '−'}${U.n(Math.abs(d))}`;
      f.style.left = `${Math.round(r.left + r.width / 2)}px`; f.style.top = `${Math.round(r.bottom - 2)}px`;
      document.body.appendChild(f); setTimeout(() => f.remove(), 1100);
      const n = el.querySelector('.money, b'); if (n) { n.classList.remove('up246', 'down246'); UI.again(n, d > 0 ? 'up246' : 'down246'); }   // 放在數字上：這一格的 class 不能動，手機的排列順序認的是它
    }
  },
  // v245：這顆按鈕現在被對話框、開袋子的卡片蓋住了。滑鼠和手指本來就點不到，報讀軟體、語音操作這類「直接按某一顆」的才會走到這裡
  under(el) { const top = document.querySelector('#qd110, #dialog.show'); return !!top && !top.contains(el) && !el.closest('#modal'); },
  // v203：現在不能按、但按了要說原因的按鈕（樣子跟灰色按鈕一樣）。t 是原因，空字串就是可以按。
  //   不能用 disabled，瀏覽器不會把點擊送過來；用法：<button data-act="…" ${UI.why(原因)}>
  why(t) { return t ? `aria-disabled="true" data-why="${U.esc(t)}"` : ''; },
  // v246：要花銀兩、石材、魄，或要有多少名聲的按鈕。不夠的時候按了說還差多少，都夠就是空字串。用法：<button data-act="…" ${UI.lack({ money: 300, stone: 5 })}>
  lack(need) {
    const text = { money: (n) => `${n} 文`, stone: (n) => `石材 ${n}`, rep: (n) => `名聲 ${n}`, po: (n) => `${n} 個魄` };
    const L = Object.keys(text).filter((k) => need[k] > (G[k] || 0));
    return L.length ? `${UI.why(`還差 ${L.map((k) => text[k](U.n(Math.ceil(need[k] - (G[k] || 0))))).join('、')}`)} data-lack="${L.join(' ')}"` : '';
  },
  tagChip(t, hl = false) { return `<span class="tag ${hl ? 'hl' : ''}" style="--c:${TAG_COLORS[t]}">${t}</span>`; },
  cuChip(cu, hl = false) { const c = CUISINES[cu]; return c ? `<span class="cu ${hl ? 'hl' : ''}" style="--c:${c.color}" title="${c.region}・${c.desc}">${cu}</span>` : ''; },
  catChip(cat, hl = false) { return `<span class="cat ${hl ? 'hl' : ''}">${cat}</span>`; },
  specChips(id) { const sp = State.specOf(id); return sp.cu.map(c => UI.cuChip(c)).join('') + sp.cat.map(c => UI.catChip(c)).join(''); },
  deskCharm() {
    const id = State.joined().find(i => State.available(i) && G.companions[i].job === 'desk');
    return id ? State.effAttr(id, 'desk').charm : 0;
  },
  toolIcon(t, size) { return TOOLS[t] ? ItemIcon.img('tool:' + t, size || 24) : ''; },
  hearts(aff, x) {
    // x：滿心之後累積的情誼（Aff.add 記在 affx）；沒傳就從夥伴資料裡找
    if (x == null && aff >= 100 && typeof G !== 'undefined' && G && G.companions) { x = 0; for (const k in G.companions) { const c = G.companions[k]; if (c.aff === aff && c.affx > x) x = c.affx; } }
    x = x || 0;
    const n = Math.floor(aff / 20), half = aff % 20 >= 10, gold = aff >= 100 ? Math.min(5, Math.floor(x / Aff.step)) : 0;
    let s = '';
    // 心用向量圖畫：iPhone 會把「♥」字元畫成彩色表情符號，顏色全部一樣
    const H = cls => `<i class="h${cls}"><svg viewBox="0 0 16 15" aria-hidden="true"><path d="M8 14.2 1.9 8.1C-.1 6.1.3 2.9 2.6 1.6 4.4.6 6.6 1.1 8 2.9 9.4 1.1 11.6.6 13.4 1.6c2.3 1.3 2.7 4.5.7 6.5z"/></svg></i>`;
    for (let i = 0; i < 5; i++) s += i < gold ? H(' gold') : i < n ? H(' full') : (i === n && half ? H(' half') : H(''));
    const num = aff >= 100 && x >= 1 ? `100<em>+${Math.floor(x)}</em>` : Math.floor(aff);
    return `<span class="hearts" title="好感 ${Math.round(aff)}${x >= 1 ? '（情誼 +' + Math.floor(x) + '）' : ''}">${s}<b class="hn">${num}</b></span>`;
  },
  bar(v, max, cls = '') { return `<span class="bar ${cls}"><i style="width:${U.clamp(v / max * 100, 0, 100)}%"></i></span>`; },
  money(n) { return `<span class="money">${Math.round(n).toLocaleString()} 文</span>`; },
  // v147：收成時挖到奇遇（傳聞、藏寶圖、古玩……）就跳一個框，按了才關；沒有奇遇照舊用小提示（以前奇遇也擠在小提示裡，一下就不見了）
  harvestNote(list) {
    const SEP = '　✦ 奇遇：', crops = [], odd = [];
    for (const t of list) { const i = String(t).indexOf(SEP); if (i < 0) crops.push(t); else { crops.push(t.slice(0, i)); odd.push(t.slice(i + SEP.length)); } }
    // v161（作者 2026-12-20）：收成改成圖示＋名稱＋數量（同一種合在一起），奇遇裡的東西也帶圖示
    const sum = {}, order = [];
    for (const t of crops) { const m = String(t).match(/^(.+?)×(\d+)$/), k = m ? m[1] : String(t); if (!(k in sum)) { sum[k] = 0; order.push(k); } sum[k] += m ? +m[2] : 0; }
    const chips = order.map(k => `<span class="hv161">${UI.nameIcon(k, 24)}<b>${U.esc(k)}</b>${sum[k] ? `<i>×${sum[k]}</i>` : ''}</span>`).join('');
    if (odd.length) Act180.say('in_dig', 1, 0.35);   // v209：鏟子碰到東西
    if (!odd.length) { UI.toast(`收成：<span class="hv161s sm">${order.map(k => `<span class="hv161">${UI.nameIcon(k, 16)}${U.esc(k)}${sum[k] ? `×${sum[k]}` : ''}</span>`).join('')}</span>`, 'good'); return; }
    UI.modal(`<h2>收成</h2><div class="hv161s">${chips}</div>${odd.map(t => `<div class="note147"><b>✦ 奇遇</b>${UI.iconText(t)}</div>`).join('')}`, [{ text: '知道了' }]);
  },
  // v161：照名字找圖示（食材、藥材、古玩、藥品、種子、道具）；找不到回傳空字串
  nameIcon(name, size = 18) {
    const M = UI._nm161 || (UI._nm161 = (() => {
      const m = {}, add = (o, kind) => { if (o) for (const k in o) if (o[k] && o[k].name && !m[o[k].name]) m[o[k].name] = [kind, k]; };
      add(INGREDIENTS, 'i'); if (typeof HERBS !== 'undefined') add(HERBS, 'i');
      if (typeof CURIOS !== 'undefined') add(CURIOS, 'c');
      if (typeof POTIONS !== 'undefined') add(POTIONS, 'p');
      add(TOOLS, 't');
      if (typeof FARM !== 'undefined' && FARM.seedName) for (const k in FARM.seedName) if (!m[FARM.seedName[k]]) m[FARM.seedName[k]] = ['s', k];
      if (typeof LOC_MAPS !== 'undefined') for (const k in LOC_MAPS) for (const x of LOC_MAPS[k]) m[x.name] = ['m', x.flag];   // 採集帶回的祕境線索
      for (const k in ORE111) if (!m[ORE111[k].name]) m[ORE111[k].name] = ['o', k];   // v170：礦石（西嶺礦場採集帶回的，inn-06 的 Mine170）
      if (!m['石材']) m['石材'] = ['st', 'stone'];
      return m;
    })());
    const e = M[String(name).trim()]; if (!e) return '';
    const [kind, k] = e, has = (x) => typeof I38 !== 'undefined' && I38.has(x), II = (x) => (typeof ItemIcon !== 'undefined' ? ItemIcon.img(x, size, 'ic161') : '');
    if (kind === 'i') return ingImg(k, size, 'ic161');
    if (kind === 'c') return has('c38:' + k) ? I38.img('c38:' + k, size, 'ic161') : II('c:' + k);
    if (kind === 'p') return has('pot:' + k) ? I38.img('pot:' + k, size, 'ic161') : II('p:' + k);
    if (kind === 't') return UI.toolIcon(k, size).replace('class="pxicon', 'class="pxicon ic161');
    if (kind === 's') return has('seed38') ? I38.img('seed38', size, 'ic161') : '';
    if (kind === 'm') return has('sec:' + k) ? I38.img('sec:' + k, size, 'ic161') : has('tmap38') ? I38.img('tmap38', size, 'ic161') : '';
    if (kind === 'o') return typeof Icon51 !== 'undefined' && Icon51.ORE && Icon51.ORE[k] ? II('ore:' + k) : '';   // v170
    if (kind === 'st') return iconImg('stone', size, 'ic161');
    return '';
  },
  // v161：一句話（照字面跳脫）裡提到的東西前面加上圖示：「名稱」、名稱×數量、藏寶圖、石材、銅錢
  iconText(t, size = 18) {
    const has = (x) => typeof I38 !== 'undefined' && I38.has(x);
    let s = U.esc(String(t == null ? '' : t));
    s = s.replace(/「([^「」]{1,12})」/g, (m, n) => { const ic = UI.nameIcon(n, size); return ic ? `「${ic}${n}」` : m; });
    s = s.replace(/(^|[：、（，\s])([^：、（，\s×「」]{1,10})×(\d+)/g, (m, a, n, q) => { const ic = UI.nameIcon(n, size); return ic ? `${a}${ic}${n}×${q}` : m; });
    if (has('tmap38')) s = s.replace(/藏寶圖/g, `${I38.img('tmap38', size, 'ic161')}藏寶圖`);
    s = s.replace(/石材 \+/g, `${iconImg('stone', size, 'ic161')}石材 +`);
    s = s.replace(/（([\d,]+) 文）/g, `（${iconImg('coin', size, 'ic161')}$1 文）`);
    return s;
  },
  // v147：祕境裡搜刮到的傳聞（list：[[標題, 內容, 記在哪裡], ...]）
  rumorNote(title, list) {
    UI.modal(`<h2>${U.esc(title)}</h2>${list.map(([h, t, w]) => `<div class="note147"><b>${U.esc(h)}</b>「${U.esc(t)}」<small>（${U.esc(w)}）</small></div>`).join('')}`, [{ text: '知道了' }]);
  },
  toast(msg, cls = '') {
    if (cls === 'bad') UI.bad246++;
    // v203：同一句話又跳一次，就留原本那一則、重新計時；最多同時留五則；長的句子多停一下，看得完
    const box = $('#toasts'), L = [...(box.children || [])].filter((x) => !x.classList.contains('out') && !x.classList.contains('skip143'));
    const old = L.find((x) => x._msg === msg);
    if (old) { clearTimeout(old._t1); clearTimeout(old._t2); old.remove(); }
    else if (L.length >= 5) L[0].remove();
    const d = document.createElement('div');
    d.className = 'toast ' + cls; d.innerHTML = msg; d._msg = msg;
    box.appendChild(d);
    const ms = Math.min(6000, 2600 + Math.max(0, (d.textContent || '').length - 16) * 80);
    d._t1 = setTimeout(() => d.classList.add('out'), ms);
    d._t2 = setTimeout(() => d.remove(), ms + 600);
    UI.toastFit();
  },
  // v246：視窗開著時，提示排在視窗下面（extra.css 的 [v203ui]）。短的視窗按鈕比較高，會剛好被蓋住，這時候往上移到那一排按鈕的上面
  toastFit() {
    const box = $('#toasts'), bar = document.querySelector('#modal.show .modal-btns');
    if (!box || !box.style || !box.getBoundingClientRect) return;
    box.style.bottom = '';
    if (!bar || !bar.getBoundingClientRect || !box.children.length) return;
    const t = box.getBoundingClientRect(), b = bar.getBoundingClientRect();
    if (b.height && t.bottom > b.top && t.top < b.bottom) box.style.bottom = Math.round(window.innerHeight - b.top + 6) + 'px';
  },

  // ---------- 彈窗 ----------
  modal(html, buttons = [], opts = {}) {
    const root = $('#modal');
    // v163：opts.choices（事件的選項）一個選項一行、前面編號、花費放右邊（ui-06 的 Choice163）
    const ch = !!opts.choices;
    Keep203.save(root);   // v203：同一個視窗重畫，留在原本捲到的位置
    const btns = buttons.map((b, i) => `<button class="btn ${ch ? 'ch163 ' : ''}${b.cls || ''}" data-act="modalBtn" data-i="${i}" ${b.disabled ? 'disabled' : ''}>${ch ? Choice163.html(b.text, i) : b.text}</button>`).join('');
    // v217：下面只有一顆「關閉」、右上角又有 ×：手機橫著拿的時候畫面很矮，把下面那一條收起來（xo217，樣式在 extra.css 的 [v217ui]）
    const only = buttons.length === 1 && !opts.noClose && !buttons[0].fn && !/primary/.test(buttons[0].cls || '');
    root.innerHTML = `<div class="modal-back"><div class="modal-box ${opts.wide ? 'wide' : ''} ${ch ? 'ev163' : ''} ${only ? 'xo217' : ''} ${opts.cls || ''}" role="dialog" aria-modal="true">
      ${opts.noClose ? '' : '<button class="modal-x" data-act="modalClose" aria-label="關閉">×</button>'}
      <div class="modal-body">${html}</div>
      ${btns ? `<div class="modal-btns${ch ? ' ch163-list' : ''}">${btns}</div>` : ''}
    </div></div>`;
    // v183：視窗打開時，鍵盤的焦點跟著進視窗（原本留在後面的按鈕上，按 Enter 會按到看不見的東西），關掉再還回去
    const box = root.querySelector('.modal-box'), ae = document.activeElement;
    if (!root.classList.contains('show')) { UI.modalFrom = ae && ae !== document.body ? ae : null; UI.modalSig = Keys203.sig(UI.modalFrom); }
    UI.modalAt = Date.now();
    root.classList.add('show');
    UI.toastFit(); setTimeout(UI.toastFit, 200);   // 視窗彈出來的動畫演完，位置才是準的
    Keep203.put(root);
    if (box && box.focus) { box.tabIndex = -1; box.focus({ preventScroll: true }); }
    UI.modalButtons = buttons;
    UI.modalOnClose = opts.onClose || null;
  },
  closeModal() {
    const root = $('#modal');
    Keep203.save(root);
    root.classList.remove('show');
    root.innerHTML = '';
    const from = UI.modalFrom; UI.modalFrom = null;
    if (from && from.isConnected && from.focus) from.focus({ preventScroll: true });
    else if (from) Keys203.focus(UI.modalSig);   // v203：後面的面板重畫過，焦點還給同一顆按鈕
    const cb = UI.modalOnClose; UI.modalOnClose = null;
    cb && cb();
    Today246.refresh();   // v246：在視窗裡做完的事（開寶箱、配裝）從左下角拿掉
  },
  confirm(text, yes, yesText = '確定') {
    UI.modal(`<p>${text}</p>`, [{ text: '取消' }, { text: yesText, cls: 'primary', fn: yes }]);
  },

  // ---------- 對話框 ----------
  dialog(lines, onDone) {
    UI.dlg = { lines, i: 0, onDone };
    StoryBgm.open(UI.dlg);   // v221：感人、煽情、緊張的劇情一開場就換曲子（audio-03）
    Cg233.open(UI.dlg);   // v233：這一場有 CG 就先載圖（ui-07）
    Bq248.load(UI.dlg);   // v248：包場任務卡的圖也先載（ui-08）
    $('#dialog').classList.add('show');
    UI.renderDialog();
  },
  speaker(who) {
    if (who === 'narr') return { name: '', look: null };
    if (typeof who === 'object') return who;
    if (who === 'uncle') return { name: '雲伯', look: LOOKS.uncle };
    if (who === 'player') return { name: G.playerName, look: LOOKS.player };
    if (COMPANIONS[who]) return { name: COMPANIONS[who].name, look: LOOKS[who] };
    if (typeof NPCS !== 'undefined' && NPCS[who]) return NPCS[who];
    return { name: who, look: null };
  },
  renderDialog() {
    const d = UI.dlg;
    Act180.line(d);   // v209：旁白寫到敲門、狗叫、鐘聲……就放那個聲音（audio-03）
    const [who, raw, choices] = d.lines[d.i];
    let sp = UI.speaker(who);
    const mask = typeof Mask !== 'undefined' && typeof Explore !== 'undefined' && Explore.run && !Explore.run.arena && !/加入了/.test(raw);   // v25：探索中還沒加入的隊友一律遮名
    if (mask && typeof who === 'string' && COMPANIONS[who] && !Mask.known(who)) sp = { name: '？？', look: sp.look };
    else if (!mask && typeof Mask !== 'undefined' && Mask.veiled && (Mask.veiled(who) || Mask.unsaid(who, d))) sp = { name: '？？', look: sp.look };   // v164：客棧裡還沒報上名字的傳說來客；v243：這一段後面才自己報名字的也一樣
    const text = (mask || (who === 'narr' && /^【/.test(raw)) ? (t) => Mask.t(t) : (t) => t)(   /* v243：客棧裡的「【支線・…】」也遮還不知道的名字 */U.esc(typeof Gender !== 'undefined' ? Gender.tx(raw, typeof who === 'string' ? who : 'npc') : raw.replace(/\{P\}/g, G ? G.playerName : '')));
    d.choices = choices || null;
    // v139：選項有 off（不能選的原因）就照樣列出來，按鈕不能按，下面寫原因
    // v163：選項跟事件彈窗同一種排法（ui-06 的 Choice163）
    const ch = choices ? `<div class="dlg-choices">${choices.map((c, i) => `<button class="btn ch163${c.off ? ' off' : ''}" data-act="dlgChoice" data-i="${i}"${c.off ? ' disabled' : ''}>${Choice163.html(typeof Gender !== 'undefined' ? Gender.tx(c.text, 'player') : c.text, i, c.off ? U.esc(c.off) : '')}</button>`).join('')}</div>` : '';
    // v143：沒有選項的那一句，右上角有「跳過劇情」（ui-06.js 的 Skip143）
    const mon = !sp.look && sp.mon ? Bestiary.sprite(sp.mon, 7) : '';   // v220：頭目開口（說話的人寫 { name, mon: 頭目代號 }）
    const bq = choices && Bq248.of(d.lines[d.i]);   // v248：包場委託有節慶的圖就畫成任務卡（ui-08）
    $('#dialog').innerHTML = bq ? Bq248.html(bq, ch) : `<div class="dlg-box ${sp.look || mon ? '' : 'narr'}" data-act="${choices ? '' : 'dlgNext'}">
      ${choices ? '' : '<button class="dlg-skip" data-act="dlgSkip">跳過劇情 »</button>'}
      ${sp.look ? `<img class="dlg-pt" src="${portraitURL(sp.look, 7)}" alt="">` : mon ? `<img class="dlg-pt mon" src="${mon}" alt="">` : ''}
      <div class="dlg-main">
        ${sp.name ? `<div class="dlg-name">${U.esc(sp.name)}</div>` : ''}
        <div class="dlg-text">${text}</div>
        ${ch}
        ${choices ? '' : '<div class="dlg-more">▼</div>'}
      </div>
    </div>`;
    Cg233.line(d);   // v233：演到哪一句換上 CG、哪一句變特效
  },
  dialogNext() {
    const d = UI.dlg;
    if (!d) return;
    d.i++;
    if (d.i >= d.lines.length) {
      UI.dlg = null;
      $('#dialog').classList.remove('show');
      $('#dialog').innerHTML = '';
      StoryBgm.close();   // v221
      d.onDone && d.onDone();
    } else UI.renderDialog();
  },
  // 依序播放多段對話
  //   v150：播的時候 UI.chain 加一、播完減一（UI.chainT 是最後一段開始的時間）。Fanfare 看到還沒播完，加入夥伴這類卡片就等整串播完才跳
  dialogChain(list, onDone) {
    UI.chain = (UI.chain || 0) + 1;
    let ended = false;
    const next = (i) => {
      UI.chainT = Date.now();
      if (i >= list.length) {
        if (!ended) { ended = true; UI.chain = Math.max(0, UI.chain - 1); }
        return onDone && onDone();
      }
      const ev = list[i];
      if (ev.unlock) return UI.unlockPopup(ev.unlock, () => next(i + 1));
      if (Skip143.BIG.has(ev.id)) Skip143.halt();   // v247
      UI.dialog(ev.lines, () => { ev.after && ev.after(); next(i + 1); });
    };
    next(0);
  },
  // v200：劇情還沒整串演完（兩段中間的走位、轉場、解鎖提示也算）。這時候不能自動存檔，也不能插進別的對話
  telling() {
    if (UI.dlg || (UI.chain > 0 && Date.now() - (UI.chainT || 0) < 600000)) return true;
    return !!(typeof Play140 !== 'undefined' && Play140.busy && Play140.busy());
  },
  // —— 劇情／祕境解鎖提示 ——
  //   v126：kind 'func' 是新功能（例如姜鐵兒加入後的「冶煉」），提示寫在 u.tip
  unlockPopup(list, cb) {
    if (typeof Skip143 !== 'undefined' && Skip143.on) { Skip143.unlock(list); if (cb) cb(); return; }   // v143：跳過劇情時不跳視窗，收進跳完的通知
    const ic = { main: '主', side: '支', map: '境', fabao: '寶' };
    const rows = list.map(u => `<div class="unlock-row ${u.kind}"><span class="ul-ic">${ic[u.kind] || '新'}</span><b>${u.text}</b></div>`).join('');
    const tips = [];
    // 在哪裡看任務、從哪裡去祕境：第一次解鎖的時候說一次就好
    const once = (k) => { const s = G.tip235 || (G.tip235 = {}); if (s[k] || Cycle.n() > 1) return false; return (s[k] = 1); };
    if (list.some(u => u.kind !== 'map' && u.kind !== 'func' && u.kind !== 'fabao') && once('quest')) tips.push('早上可以在「劇情」頁看進度。');
    if (list.some(u => u.kind === 'map') && once('map')) tips.push('新的祕境可以從「夜間探索」或「外出」頁去。');
    for (const u of list) if (u.tip && !tips.includes(u.tip)) tips.push(u.tip);   // v127：祕境、採集地也可以帶一句
    Act180.say('ui_unlock', 1, 0.15);
    UI.modal(`<div class="unlock-box"><h2>解鎖！</h2>${rows}${tips.length ? `<p class="hint">${tips.join('<br>')}</p>` : ''}</div>`, [{ text: '知道了' }], { onClose: cb, noClose: true });
  },
  checkUnlocks(cb) { const un = Story.unlockNotes(); if (un.length) UI.unlockPopup(un, cb); else if (cb) cb(); },

  // ---------- 動作分派 ----------
  // v36：長說明收進「？」——畫面上只留一行，按 ？ 跳出完整說明
  HELP: {},
  helpLine(k, short, title, full) { UI.HELP[k] = { title, full }; return `<p class="hint help-line"><span>${short}</span><button class="help-q" data-act="helpQ" data-k="${k}" aria-label="說明" title="說明">？</button></p>`; },
  act(a, ds, el) {
    switch (a) {
      case 'helpQ': { const h = UI.HELP[ds.k]; if (h) { const body = `<h2>${h.title}</h2><div class="help-body">${h.full}</div>`; UI.modal(typeof Mask !== 'undefined' ? Mask.t(body) : body, [{ text: '關閉' }], { cls: 'help-modal' }); } break; }
      case 'modalBtn': { const b = UI.modalButtons[+ds.i]; const keep = b.keep; if (!keep) UI.closeModal(); b.fn && b.fn(); break; }
      case 'modalClose': UI.closeModal(); break;
      case 'dlgNext': UI.dialogNext(); break;
      case 'dlgChoice': { const d = UI.dlg, c = d && d.choices && d.choices[+ds.i]; if (!c || c.off) break; d.choices = null; const more = c.fn && c.fn(); if (Array.isArray(more) && more.length) d.lines.splice(d.i + 1, 0, ...more); UI.renderTop(); UI.dialogNext(); break; }
      case 'tab': {
        if (!Story.unlocked(ds.tab)) { UI.toast(`🔒 ${Story.TAB_UNLOCK[ds.tab] || '還沒開放'}`); break; }
        UI.tab = ds.tab; const S = Story.st(); delete S.newTab[ds.tab]; if (ds.tab === 'story') S.news = 0;
        UI.renderPrep(); break;
      }
      // 菜單
      case 'menuToggle': UI.toggleMenu(ds.id); break;
      case 'cuFilter': UI.cuFilter = ds.cu || ''; UI.renderTabBody(); break;
      case 'mktUsed': UI.mktUsed = !UI.mktUsed; UI.renderTabBody(); break;
      // 採買
      case 'buy': if (State.buy(ds.id, +ds.n)) { UI.renderTop(); UI.renderTabBody(); } else UI.toast('銀兩不足！', 'bad'); break;
      case 'buyScroll': UI.buyScroll(ds.id, +ds.price, ds.src); break;
      case 'buyRare': UI.buyRare(ds.id); break;
      case 'buyRelic': if (Regret.buy()) { UI.toast('買下了一顆後悔藥', 'good'); UI.renderTop(); UI.renderTabBody(); } break;
      case 'buyWarp': if (Warp.buy()) { UI.toast(`買下了一張${WARP.name}（持有 ${Warp.n()}）`, 'good'); UI.renderTop(); UI.renderTabBody(); } else UI.toast('銀兩不足！', 'bad'); break;
      case 'buyTool': UI.buyTool(ds.id); break;
      // 夥計
      // setJob（排班）由 v25ops.js 的 UI.onAct 處理：名額滿了會擠掉最早排的人
      case 'setFloor': if (G.companions[ds.id]) { const f = +ds.f === 2 ? 2 : 1; G.companions[ds.id].floor = f; if (G.companions[ds.id].job === 'perform') { if (G.stageFloor !== 3) G.stageFloor = f; Stage.fixNote(ds.id); } } if (Ops.inModal) Ops.openBoard(); UI.renderTabBody(); Game.refreshIdle(); break;   // v21：跑堂在幾樓待命；v159：表演的人換樓層，表演台跟著搬；v160：一座台站不下就把另一個人換層，看板開著就重畫
      case 'autoJobs': Rest217.open(); break;   // v217：先選今天誰要休息
      case 'equipJob': UI.equipModal(ds.job); break;
      case 'equip': if (!State.equip(ds.t)) UI.toast('道具欄已滿，先卸下一件吧', 'bad'); UI.equipModal(TOOLS[ds.t].job); UI.renderTabBody(); break;
      case 'unequip': State.unequip(ds.t); UI.equipModal(TOOLS[ds.t].job); UI.renderTabBody(); break;
      // 田園
      case 'plant': if (State.plant(+ds.i, ds.crop)) { UI.renderTop(); UI.renderTabBody(); } else UI.toast('銀兩不足', 'bad'); break;
      case 'harvest': { const r = State.harvest(+ds.i); if (r) UI.harvestNote([r]); UI.renderTabBody(); UI.renderTabs(); break; }
      case 'harvestAll': { const got = []; G.farm.forEach((p, i) => { const r = State.harvest(i); if (r) got.push(r); }); if (got.length) UI.harvestNote(got); else UI.toast('沒有可收成的作物'); UI.renderTabBody(); UI.renderTabs(); break; }
      // 外出
      case 'explore': UI.chooseExplorer(ds.loc); break;
      case 'sendExp': if (!State.sendExpedition(ds.who, ds.loc)) break; Gather217.note(ds.who, ds.loc); UI.closeModal(); UI.toast(`${State.name(ds.who)}出發前往${LOCATIONS.find(l => l.id === ds.loc).name}！`, 'good'); UI.renderTabBody(); Game.refreshIdle(); break;
      // 研發
      case 'potAdd': if (UI.potSel.length < 4 && !UI.potSel.includes(ds.id)) UI.potSel.push(ds.id); UI.renderTabBody(); break;
      case 'potDel': UI.potSel = UI.potSel.filter(x => x !== ds.id); UI.renderTabBody(); break;
      case 'research': UI.doResearch(); break;
      case 'bookSrc': { const r = RECIPE[ds.id]; if (!r) break; const k = !!G.recipes[r.id]; UI.toast(`${k ? `「${r.name}」` : '「？？？」'}${r.cuisine}・${r.cat}・${'★'.repeat(r.tier)}・難易度 ${r.diff || r.tier}｜${Cookbook.icon(r.id)} ${Cookbook.text(r.id)}`, k ? 'good' : ''); break; }
      // 客棧
      case 'upgrade': UI.upgradeInn(); break;
      case 'buyDecor': UI.buyDecor(ds.id); break;
      case 'buildRoom': if (State.buildRoom()) { Act180.done('in_build'); UI.toast('加蓋了一間客房！', 'good'); UI.renderTop(); UI.renderTabBody(); UI.renderFeedPrep(); } break;
      case 'sellCurio': { const id = G.curios[+ds.i]; const v = State.sellCurio(+ds.i); if (v) UI.toast(`「${CURIOS[id].name}」賣得 ${U.n(v)} 文`, 'good'); UI.renderTop(); UI.renderTabBody(); break; }
      case 'restart': UI.confirm('確定要放棄目前的進度嗎？<br>第一格的自動存檔會刪掉，沒辦法復原。第二到第五格的存檔不會動。', () => { State.clearSave(); State.leave(() => location.reload(), { text: '正在重新開始……' }); }, '放棄進度'); break;
      // 營業
      case 'open': Game.openBusiness(); break;
      case 'restDay': UI.confirm('今天要公休嗎？<br>夥計全部休息，恢復體力，好感也會增加一點，不過今天沒有收入。', () => Game.restDay(), '公休'); break;
      case 'speed': Sim.speed = +ds.v; UI.renderBusiness(); break;
      // 夜晚
      case 'chat': if (G.chattedToday[ds.id]) { UI.toast(`今天已經跟${State.name(ds.id)}聊過了`); break; } UI.nightChat(ds.id); break;   // v159：每位夥伴一晚聊一次
      case 'treat': UI.nightTreat(ds.id); break;
      case 'treatDish': UI.doTreat(ds.id, ds.rid); break;
      case 'train': UI.nightTrain(ds.id); break;
      case 'trainAttr': UI.doTrain(ds.id, ds.attr); break;
      case 'pskills': UI._pskBack = ds.back === 'mates' && Explore.sel ? () => Explore.openMates(Explore.sel.area) : null; UI.playerSkills(); break;
      case 'pskillSet': if (Skills.setPlayer(ds.id, ds.slot)) { UI.toast(`少掌櫃${ds.slot === 'free' ? '在自選格' : ''}帶上了「${PLAYER_SKILLS[ds.id].name}」`, 'good'); UI.playerSkills(); if (UI._pskBack) UI.renderTop(); else UI.refreshView(); } break;
      case 'outing': Explore.openAreas(); break;
      case 'ex': Explore.act(ds.op, ds); break;
      case 'lodgerTalk': UI.talkLodger(+ds.id); break;
      case 'visitorTalk': UI.talkVisitor(ds.id); break;
      case 'buyPotion': UI.buyPotion(ds.id, +ds.n); break;
      case 'sleep': Sleep203.ask(); break;   // v203：今晚什麼都還沒做，先問一次
      // 踢館
      case 'duelChef': Duel.pickChef(ds.id); break;
      case 'duelDish': Duel.pickDish(ds.id); break;
      case 'duelSlot': Duel.pickSlot(ds.i); break;
      case 'duelNext': Duel.next(); break;
      case 'duelSkip': Duel.skipShow(); break;
      case 'duelFinal': Duel.finalNext(); break;
      case 'arena': Arena.act(ds.op, ds); break;
      // 標題
      case 'newGame': Game.askName(); break;
      case 'continue': Cloud54.gate(() => Game.continueGame(), true); break;   // v205：雲端可能有比較新的進度，先比對完
      case 'howto': UI.showHowTo(); break;
      case 'startNamed': { const gd = UI._gender === 'f' ? 'f' : 'm', nm = ($('#name-input').value || '').replace(/[<>&]/g, '').trim() || DEFAULT_NAME[gd]; if (Game._ng) Game.askInherit(nm, gd); else Game.newGame(nm, gd); break; }
      case 'pickGender': {
        const gd = ds.g === 'f' ? 'f' : 'm', inp = $('#name-input');
        if (inp && (!inp.value.trim() || inp.value.trim() === DEFAULT_NAME[UI._gender === 'f' ? 'f' : 'm'])) inp.value = DEFAULT_NAME[gd];
        UI._gender = gd;
        document.querySelectorAll('.gpick').forEach(el => el.classList.toggle('on', el.dataset.g === gd));
        break;
      }
      case 'bestiary': if (typeof Dex128 !== 'undefined') Dex128.open(); else Bestiary.open(null); break;   // v128：圖鑑視窗（上次看的分頁）
      case 'journal': Journal.open(); break;
      case 'bxPick': Bestiary.pick(ds.id); break;
      case 'toTitle': location.reload(); break;
      case 'rewind': Regret.ask(+ds.d); break;
      case 'ngGame': Game.askName(true); break;
      case 'gallery': Endings.open(); break;
      case 'endReplay': Endings.replay(ds.id); break;
    }
  },

  // ---------- 上方資訊列 ----------
  renderTop() {
    if (!G) { $('#topbar').innerHTML = ''; return; }
    const fest = State.festival();
    const next = State.nextRepTitle();
    const prevV = [...REP_TITLES].reverse().find(([v]) => G.rep >= v)[0];
    const pct = next ? (G.rep - prevV) / (next[0] - prevV) * 100 : 100;
    const w = WEATHERS[G.weather];
    $('#topbar').innerHTML = `
      <div class="logo">雲來客棧</div>
      <div class="tb-item date"><b>${State.dateStr()}</b><span>${SEASONS[State.season()]}・${w.name}</span>${fest ? `<span class="fest">${fest.name}</span>` : ''}</div>
      <div class="tb-item" data-g246="money">${iconImg('coin', 18)} ${UI.money(G.money)}</div>
      <div class="tb-item" data-g246="stone" title="石材：升級客棧用">${iconImg('stone', 18)} <b>${U.n(G.stone)}</b><small>石材</small></div>
      <div class="tb-item tb-po" data-g246="po" data-act="poShop" title="魄：用來練技能。點一下看其他用途"><span class="po-ic">魄</span> <b>${(G.po || 0).toLocaleString()}</b><small>魄</small></div>
      <div class="tb-item rep" title="名聲 ${G.rep}${next ? `／下一階「${next[1]}」需 ${next[0]}` : ''}">
        <span>名聲</span><b>${State.repTitle()}</b>
        <span class="repbar"><i style="width:${pct}%"></i></span><small>${G.rep}${next ? '/' + next[0] : ''}</small>
      </div>
      <div class="tb-item"><span>客棧</span><b>${State.level().name}</b><small>Lv${G.innLevel}</small></div>
      <div class="tb-item days"><small>距叔父歸來</small><b>${TOTAL_DAYS - G.day} 天</b></div>`;
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => UI.topDiff());   // 外面幾層排好以後再量位置
  },

  // ---------- 準備階段 ----------
  renderPrep() {
    $('#panel').innerHTML = `
      <div class="tabs" id="tabs"></div>
      <div class="tab-body" id="tab-body"></div>
      <div class="actions">
        <button class="btn" data-act="restDay">今日公休</button>${Daily217.btnHTML()}
        <button class="btn big primary" data-act="open">開門營業 ▶</button>
      </div>`;
    UI.renderTabs();
    UI.renderTabBody();
    UI.renderFeedPrep();
  },
  renderTabs() {
    const tabs = [['menu', '菜單'], ['market', '採買'], ['staff', '夥計'], ['farm', '田園'], ['explore', '外出'], ['research', '製作'], ['inn', '客棧'], ['story', '劇情']];
    if (!Story.unlocked(UI.tab)) UI.tab = 'menu';
    const S = Story.st();
    const badge = {
      farm: G.farm.filter(p => p.crop && p.progress >= CROPS[p.crop].days).length,
      market: G.market && G.market.merchant ? '商' : 0,
      research: G.rumors.length + ((G.brewRumors && G.brewRumors.length) || 0),
      story: S.news ? '!' : 0,
    };
    for (const k in S.newTab) if (S.newTab[k]) badge[k] = '新';
    const el = $('#tabs'); if (!el) return;
    el.innerHTML = tabs.map(([k, n]) => {
      const lock = !Story.unlocked(k);
      return `<button class="tab ${UI.tab === k ? 'on' : ''} ${lock ? 'locked' : ''}" data-act="tab" data-tab="${k}" ${lock ? `title="${Story.TAB_UNLOCK[k]}"` : ''}>${lock ? '🔒' : ''}${n}${!lock && badge[k] ? `<i class="badge">${badge[k]}</i>` : ''}</button>`;
    }).join('');
  },
  renderTabBody() {
    const el = $('#tab-body'); if (!el) return;
    const st = el.scrollTop;
    const fn = { menu: UI.tabMenu, market: UI.tabMarket, staff: UI.tabStaff, farm: UI.tabFarm, explore: UI.tabExplore, research: UI.tabResearch, inn: UI.tabInn, story: UI.tabStory }[UI.tab];
    el.innerHTML = fn.call(UI);
    el.scrollTop = st;
    Today246.refresh();
  },

  // 「本月踢館」後面的強弱（以前只有 renderPrep 會補，換菜單、買材料重畫這一塊就不見了，等級也變回表上的數字）
  duelTier() {
    const m = State.month(), t = m <= 11 ? Duel31.tier(m) : null;
    return t ? ` <small class="${t === 'high' ? 'red' : 'g'}">${t === 'high' ? '強敵・獎勵多' : '弱敵・獎勵少'}</small>` : '';
  },

  renderFeedPrep() {
    const est = State.estimateParties();
    const lv = State.level();
    const likes = [...SEASON_LIKES[State.season()], ...(State.festival() ? State.festival().likes : [])];
    const warn = [];
    if (!State.jobCount('cook')) warn.push('⚠ 沒有人掌勺！');
    if (!G.menu.length) warn.push('⚠ 菜單是空的！');
    const idle = State.idleStove(); if (idle) warn.push('⚠ ' + idle);   // v245
    const noBuy = G.menu.map(id => ({ id, no: State.noBuy(id) })).filter(x => x.no.length);   // 市集和行商今天都沒賣的，自動買也買不到
    const empty = G.menu.filter(id => State.servings(id) === 0 && !noBuy.some(x => x.id === id)).map(id => RECIPE[id].name);
    if (empty.length) warn.push(`⚠ 食材不足${MenuBuy128.auto().on ? '，開門時會自動買' : ''}：${empty.join('、')}`);
    if (noBuy.length) warn.push(`⚠ 今天買不到材料，換一道菜吧：${noBuy.map(x => `${RECIPE[x.id].name}（缺${x.no.map(k => INGREDIENTS[k].name).join('、')}）`).join('、')}`);
    if (State.isDuelDay()) warn.push(typeof Arena !== 'undefined' && Arena.is() ? '⚔ 今天好像會有人來踢館……聽說是來比武的，留幾個能打的在家吧（外出採集的夥伴不能上場）。' : '⚔ 今天好像會有人來踢館……');
    const eve = ArenaEve.text(); if (eve) warn.push('⚔ ' + eve);   // 明天比武
    if (typeof Hearts !== 'undefined' && (Hearts.yaoToday || Hearts.duelToday).call(Hearts)) warn.push('✦ 天璇今天會在開店前上門比試料理（星願・瑤光）');
    if (typeof Banquet !== 'undefined') warn.push(...Banquet.prepNotes());
    if (Word162.cut()) warn.push(`⚠ 昨天有 ${Word162.n()} 桌客人沒吃到就走了，街坊傳了些閒話，今天上門的客人會少一點。`);   // v162
    const dueDuel = G.duelDays[State.month()];
    const rs = State.roomStatus();
    const leaving = G.lodgers.filter(l => l.checkout).length;
    if (!State.jobCount('desk') && rs.free + leaving) warn.push('⚠ 櫃檯沒人，今天不能接待投宿的客人。');
    if (State.staffShort()) warn.push(`⚠ 人手不足：「${lv.name}」至少要 ${State.staffNeed()} 個人顧店（掌勺、跑堂、櫃檯、雜役，目前 ${State.staffNow()} 人）`);
    // 第一輪、還沒打開過菜單分析的人：前一天評價低就提一次，打開過就不再出現
    const last = G.history[G.history.length - 1];
    if (Cycle.n() === 1 && !G.menu164seen && last && last.day === G.day - 1 && last.avg != null && last.avg < 3) warn.push(`💡 昨天平均只有 ${last.avg.toFixed(1)} 星。「菜單」右上角的「菜單分析」看得出差在哪裡。`);
    if (rs.dirty && !State.jobCount('cleaner')) warn.push(`⚠ 有 ${rs.dirty} 間客房待打掃。沒有雜役的時候，要等跑堂有空才會去掃。`);
    $('#feed').innerHTML = `<div class="prep-info">
      <div class="pi246${Today246.h >= 226 ? ' two' : ''}"><span><i>時令口味：</i>${[...new Set(likes)].map(t => UI.tagChip(t)).join('')}</span><span><i>本月踢館：</i>${G.duelResults[State.month()] ? `${G.duelResults[State.month()] === 'win' ? '已勝 ✓' : G.duelResults[State.month()] === 'draw' ? '平手' : '已敗 ✗'}` : `${CN_DAY[dueDuel]}前後・${typeof Arena !== 'undefined' && Arena.is() ? `<b class="red">⚔ 戰鬥系</b>（對手 Lv ${Arena.lv(State.month())}）` : (Duel.isEmperor(State.month()) ? '<b>🍳 經營系</b>（聽說有京城來的貴客……）' : '<b>🍳 經營系</b>')}${UI.duelTier()}`}</span></div>${Cycle.n() === 1 && !Object.keys(G.duelResults).length ? '\n      <div class="duel203">每個月會有人上門踢館，經營系比料理，戰鬥系比武。贏了有獎金，名聲也會上升。</div>' : ''}
      ${warn.map(w => `<div class="warn">${w}</div>`).join('')}
    </div>${Today246.html()}`;   // v246：今天可以做的事（ui-08）
  },

  // —— 菜單 ——
  tabMenu() {
    const lv = State.level();
    const allKnown = Object.keys(G.recipes).sort((a, b) => RECIPE[a].tier - RECIPE[b].tier || RECIPE[a].price - RECIPE[b].price);
    const f = UI.cuFilter || '';
    const known = f === '拿手' ? allKnown.filter(id => State.bestSpecCook(id)) : f ? allKnown.filter(id => RECIPE[id].cuisine === f || RECIPE[id].cat === f) : allKnown;
    const slots = G.menu.map(id => {
      const r = RECIPE[id], n = State.servings(id);
      return `<div class="mslot" data-act="menuToggle" data-id="${id}">${iconImg(id, 28)}<div><b>${r.name}</b><small class="${n === 0 ? 'red' : ''}">可做 ${n} 份</small></div><span class="x">×</span></div>`;
    }).join('') + Array(Math.max(0, lv.menu - G.menu.length)).fill('<div class="mslot empty">空位</div>').join('');
    const cards = known.map(id => UI.recipeCard(id, G.menu.includes(id))).join('');
    const cnt = (k) => allKnown.filter(id => RECIPE[id].cuisine === k).length;
    const chips = `<button class="fchip ${!f ? 'on' : ''}" data-act="cuFilter" data-cu="">全部</button>`
      + `<button class="fchip spec ${f === '拿手' ? 'on' : ''}" data-act="cuFilter" data-cu="拿手">★ 掌勺拿手</button>`
      + CUISINE_ORDER.filter(k => cnt(k)).map(k => `<button class="fchip ${f === k ? 'on' : ''}" data-act="cuFilter" data-cu="${k}" style="--c:${CUISINES[k].color}">${k}<small>${cnt(k)}</small></button>`).join('')
      + '<span class="fsep"></span>' + DISH_CATS.filter(c => allKnown.some(id => RECIPE[id].cat === c)).map(c => `<button class="fchip cat ${f === c ? 'on' : ''}" data-act="cuFilter" data-cu="${c}">${c}</button>`).join('');
    const cooks = State.joined().filter(id => State.available(id) && G.companions[id].job === 'cook');
    const specLine = cooks.length ? cooks.map(id => `<b>${U.esc(State.name(id))}</b> ${UI.specChips(id)}`).join('　') : '<span class="red">目前沒有人掌勺</span>';
    // v164（作者 2026-12-20「按鈕排整齊、新增菜單分析，放在今日菜單右上」）：「購買不足的材料」「菜單分析」放在標題列右邊；
    //   菜單的格子一樣寬（css/extra.css 的 v164 段），分析畫面在 ui-06.js 的 Menu164
    const mbtn = `${G.menu.length && typeof MenuBuy128 !== 'undefined' ? '<button class="btn sm" data-act="menuBuy128">購買不足的材料</button>' : ''}${Keep228.btn()}<button class="btn sm" data-act="menu164">菜單分析</button>`;
    return `<h3 class="mh164">今日菜單 <small>${G.menu.length}/${lv.menu}</small><span class="mh164-b">${mbtn}</span></h3>
      <div class="mslots">${slots}</div>
      ${MenuBuy128.auto().on ? `<p class="hint">開門時會自動買材料，每道${MenuBuy128.autoText()}。</p>` : ''}
      <div class="spec-line">掌勺拿手：${specLine}</div>
      <h3>已會的菜譜 <small>${allKnown.length}/${RECIPES.length}</small></h3>
      <div class="fchips">${chips}</div>
      <div class="rgrid">${cards || '<p class="hint">這個分類還沒有會做的菜</p>'}</div>`;
  },
  recipeCard(id, on) { return Menu42.cell(id, on); },   // 菜單的小格子（js/ui-03.js）
  toggleMenu(id) {
    const i = G.menu.indexOf(id);
    if (i >= 0) G.menu.splice(i, 1);
    else {
      if (G.menu.length >= State.level().menu) { UI.toast('菜單已滿，先移除一道菜吧', 'bad'); return; }
      G.menu.push(id);
    }
    UI.renderTabBody(); UI.renderFeedPrep();
  },

  // —— 採買 ——
  tabMarket() {
    const m = G.market, keeps = State.keepMap();   // v228：留給晚上的
    const usedOf = (id) => G.menu.some(rid => RECIPE[rid].ing[id]);
    const pickOf = (id) => Mk152.uses(id).length > 0;   // v152：「選菜譜看用料」挑的菜用得到的食材，排最前面、亮起來
    let ids = Object.keys(m.prices).sort((a, b) => (pickOf(b) - pickOf(a)) || (usedOf(b) - usedOf(a)));
    if (UI.mktUsed) ids = ids.filter(id => usedOf(id) || pickOf(id));
    const rows = ids.map(id => {
      const p = m.prices[id], base = INGREDIENTS[id].price;
      const trend = p > base * 1.08 ? '<i class="up">▲</i>' : p < base * 0.92 ? '<i class="down">▼</i>' : '';
      const used = usedOf(id), pk = Mk152.uses(id);
      return `<tr class="${used ? 'used' : ''}${pk.length ? ' pick152' : ''}"><td>${ingImg(id, 22)} ${INGREDIENTS[id].name}${pk.length ? `<small class="pk152">${pk.map(r => RECIPE[r].name + Mk152.boss(r)).join('、')}</small>` : ''}</td><td>${U.n(p)} 文${trend}</td><td class="stock">${G.stock[id] || 0}${keeps[id] ? `<small class="kp228-t">留 ${keeps[id]}</small>` : ''}</td>
        <td class="buy">${[1, 5, 10].map(n => `<button class="btn sm" data-act="buy" data-id="${id}" data-n="${n}" ${UI.lack({ money: p * n })}>+${n}</button>`).join('')}</td></tr>`;
    }).join('');
    // v128：一鍵備料搬到菜單頁的「購買不足的材料」（ui-06.js v128buy）
    let html = `<div class="fchips"><button class="fchip ${UI.mktUsed ? 'on' : ''}" data-act="mktUsed">只看今日菜單用料</button>${Keep228.chip()}${Mk152.chips()}</div>
      <table class="market"><thead><tr><th>食材</th><th>今日價</th><th>庫存</th><th>購買</th></tr></thead><tbody>${rows}</tbody></table>`;
    html += Ops.potionShopHTML();   // v25：藥鋪跟行商一樣的貨架
    const shopTools = (m.toolShop || []).filter(t => !G.tools.includes(t));
    if (shopTools.length) html += `<h3>雜貨鋪・職業道具</h3><div class="shop-list">${shopTools.map(t => UI.toolItem(t)).join('')}</div>`;
    html += Gather158.shopHTML();   // v158：採集用品攤（外出頁裝的道具）
    if (m.shopScrolls && m.shopScrolls.length) {
      html += `<h3>書肆・菜譜</h3><div class="shop-list">${m.shopScrolls.filter(s => !G.recipes[s.rid]).map(s => UI.scrollItem(s, 'shop')).join('') || '<p class="hint">本月的菜譜都買過了</p>'}</div>`;
    }
    if (m.merchant) {
      html += `<h3 class="merchant">行商來了！<small>難得的貨，錯過要等下次</small></h3><div class="shop-list">`;
      for (const id in m.rare) {
        const it = m.rare[id];
        html += `<div class="shop-item">${iconImg(id, 28)}<div><b>${INGREDIENTS[id].name}</b><small>剩 ${it.qty} 份・庫存 ${G.stock[id] || 0}</small></div>
          <button class="btn sm" data-act="buyRare" data-id="${id}" ${it.qty <= 0 ? 'disabled' : UI.lack({ money: it.price })}>${U.n(it.price)} 文</button></div>`;
      }
      if (m.relic && m.relic.qty > 0 && typeof RELICS !== 'undefined') { const R = RELICS[m.relic.id]; html += `<div class="shop-item relic-item"><span class="relic-ico">${R.icon}</span><div><b>後悔寶物・${R.name}</b><small>${R.desc}・持有 ${Regret.count(m.relic.id)}</small></div><button class="btn sm" data-act="buyRelic" ${UI.lack({ money: m.relic.price })}>${U.n(m.relic.price)} 文</button></div>`; }
      if (m.warp && typeof WARP !== 'undefined') html += `<div class="shop-item"><span class="relic-ico" style="background:#f2d36b;color:#a3221c;font:700 15px/28px serif;width:28px;height:28px;text-align:center;border-radius:3px">符</span><div><b>探索道具・${WARP.name}</b><small>${WARP.short}・剩 ${m.warp.qty} 張・持有 ${Warp.n()} 張</small></div><button class="btn sm" data-act="buyWarp" ${m.warp.qty <= 0 ? 'disabled' : UI.lack({ money: m.warp.price })}>${U.n(m.warp.price)} 文</button></div>`;   // v17
      html += Summon170.marketHTML(m);   // v170：奇袋鈴（偶爾才有）
      html += Doll189.marketHTML(m);   // v189：替劫木偶（偶爾才有）
      m.scrolls.filter(s => !G.recipes[s.rid]).forEach(s => html += UI.scrollItem(s, 'merchant'));
      m.tools.filter(t => !G.tools.includes(t)).forEach(t => html += UI.toolItem(t));
      html += Gather158.merchantHTML(m);   // v160：良品的採集道具
      html += '</div>';
    } else {
    }
    return html;
  },
  scrollItem(s, src) {
    const r = RECIPE[s.rid];
    return `<div class="shop-item">${iconImg(s.rid, 28)}<div><b>${s.old ? '古食譜殘卷' : '菜譜'}・${r.name}</b><small>${r.cuisine}・${r.cat}・${r.tags.join('')}・${'★'.repeat(r.tier)}・售價 ${r.price}</small></div>
      <button class="btn sm" data-act="buyScroll" data-id="${s.rid}" data-price="${s.price}" data-src="${src}" ${UI.lack({ money: s.price })}>${U.n(s.price)} 文</button></div>`;
  },
  toolItem(t) {
    const d = TOOLS[t];
    return `<div class="shop-item">${UI.toolIcon(t, 28)}<div><b>${JOBS[d.job].name}・${d.name}</b>${Tier.toolBadge(t)}<small>${d.desc}</small></div>
      <button class="btn sm" data-act="buyTool" data-id="${t}" ${UI.lack({ money: d.price })}>${U.n(d.price)} 文</button></div>`;
  },
  restock(n) {
    const { plan, cost, skip } = State.restockPlan(n);
    const no = skip.length ? `「${skip.map((x) => RECIPE[x.rid].name).join('」「')}」缺的材料今天買不到，先不補。` : '';
    if (!cost) { UI.toast(no || '食材已經足夠了', no ? 'bad' : undefined); return; }
    if (G.money < cost) { UI.toast(`還差 ${U.n(Math.ceil(cost - G.money))} 文`, 'bad'); return; }
    for (const k in plan) State.buy(k, plan[k]);
    Act180.done('in_goods');
    UI.toast(`備料完成，花費 ${U.n(cost)} 文${no ? `。${no}` : ''}`, 'good');
    UI.renderTop(); UI.renderTabBody(); UI.renderFeedPrep();
  },
  buyScroll(rid, price) {
    if (G.money < price) return;
    G.money -= price;
    State.learn(rid);
    UI.toast(`學會了新菜「${RECIPE[rid].name}」！`, 'good');
    UI.renderTop(); UI.renderTabBody();
  },
  buyRare(id) {
    const it = G.market.rare[id];
    if (!it || it.qty <= 0 || G.money < it.price) return;
    G.money -= it.price; it.qty--;
    G.stock[id] = (G.stock[id] || 0) + 1;
    UI.renderTop(); UI.renderTabBody();
  },
  buyTool(t) {
    if (G.money < TOOLS[t].price || G.tools.includes(t)) return;
    G.money -= TOOLS[t].price; State.gainTool(t);
    UI.toast(`買下了「${TOOLS[t].name}」！${State.isEquipped(t) ? '已自動裝備。' : `道具欄已滿，可到「${TOOLS[t].job === 'gather' ? '外出' : '夥計'}」頁更換。`}`, 'good');
    UI.renderTop(); UI.renderTabBody();
  },

  // —— 夥計 ——
  tabStaff() {
    const counts = `<span class="${State.staffShort() ? 'red' : 'g'}">顧店人手 ${State.staffNow()}/${State.staffNeed()}${State.staffShort() ? `（少 ${State.staffShort()} 人）` : ''}</span>`;   // v16
    const cards = State.joined().map(id => {
      const c = G.companions[id], def = COMPANIONS[id];
      const exp = G.expeditions.find(e => e.who === id);
      const jb = TOOL_JOBS.includes(c.job) ? State.jobTools(c.job).attr : {};
      const attrs = Object.keys(ATTRS).map(k => `<div class="attr"><span>${ATTRS[k]}</span>${UI.bar(c.attr[k] + (jb[k] || 0), 100)}<b title="個人上限 ${Caps.of(id, k)}${BizGrow.tip(id, k) ? '・' + BizGrow.tip(id, k) : ''}">${Caps.disp(c.attr[k])}${jb[k] ? `<small class="g">+${Caps.disp(jb[k])}</small>` : ''}</b></div>`).join('');
      const jobs = exp ? `<div class="away">外出中：${LOCATIONS.find(l => l.id === exp.loc).name}（還要 ${exp.daysLeft} 天）${State.canRecall(exp) ? ` <button class="btn sm" data-act="recallExp" data-who="${id}">取消</button>` : ''}</div>`
        : `<div class="jobs">${JOB_ORDER.filter(j => j !== 'perform' || (Stage.can(id) && State.jobMax('perform') > 0)).map(j => {
          const full = j !== 'rest' && c.job !== j && State.jobCount(j) >= State.jobMax(j);
          return `<button class="job ${c.job === j ? 'on' : ''} ${full ? 'full' : ''}" data-act="setJob" data-id="${id}" data-job="${j}" title="${JOBS[j].desc}${full ? '（名額已滿，會擠掉最早排進去的人）' : ''}">${JOBS[j].name}</button>`;
        }).join('')}</div>${(c.job === 'waiter' && State.hasLift()) || (c.job === 'perform' && State.has2F()) ? `<div class="floor-pick"><small>${c.job === 'perform' ? '表演' : '待命'}</small>${[1, 2].map(f => `<button class="job ${(c.floor === 2 ? 2 : 1) === f ? 'on' : ''}" data-act="setFloor" data-id="${id}" data-f="${f}" title="${c.job === 'perform' ? (f === 2 ? '在二樓的表演台表演：二樓客人更有耐心' : '在一樓的表演台表演：一樓客人和排隊的人更有耐心') : f === 2 ? '在二樓待命：從拉繩吊籃取菜、送二樓的菜、收二樓的桌子' : '在一樓待命：從出菜口端菜'}">${f === 2 ? '二樓' : '一樓'}</button>`).join('')}</div>` : ''}`;
      return Card32.staff(id, attrs, jobs);   // v32：三欄版面
    }).join('');
    const equipRows = TOOL_JOBS.map(j => {
      const list = G.equip[j], n = State.slots(j);
      const owned = G.tools.filter(t => TOOLS[t].job === j).length;
      const cells = Array.from({ length: n }, (_, i) => {
        const t = list[i];
        return t ? `<span class="eslot full tb${Tier.tool(t)}" title="【${Tier.name(Tier.tool(t))}】${TOOLS[t].name}：${TOOLS[t].desc}">${UI.toolIcon(t, 20)}<small>${TOOLS[t].name}</small></span>` : '<span class="eslot">空</span>';
      }).join('');
      const staffed = State.jobCount(j) > 0;
      return `<button class="erow ${staffed ? '' : 'idle'}" data-act="equipJob" data-job="${j}">
        <span class="ejob">${iconImg(TOOL_ICON[j], 20)}<b>${JOBS[j].name}</b><small>${owned} 件</small>${staffed ? '' : '<em class="red">無人，不生效</em>'}</span>
        <span class="eslots">${cells}</span></button>`;   // v166：「無人，不生效」放到職位名稱底下，五個格子才排得開
    }).join('');
    const up2 = State.hasLift() ? State.joined().filter(id => G.companions[id].job === 'waiter' && G.companions[id].floor === 2).length : -1;   // v21
    const f2hint = up2 < 0 || up2 ? ''
      : `<p class="hint red">二樓沒有跑堂待命，菜得從樓梯端上去。${State.jobCount('waiter') ? '點跑堂卡片下面的「▲ 二樓」可以派人上樓。' : ''}</p>`;   // v162：說清楚怎麼派人上二樓
    return `<div class="staff-top"><span>${counts}</span>${Wear217.btnHTML()}<button class="btn sm" data-act="autoJobs">自動安排</button></div>
      ${Ops.boardHTML()}
      ${f2hint}${typeof Stage !== 'undefined' && /表演中/.test(Stage.hint()) ? Stage.hint() : ''}
      <h3 title="裝上的道具，做這份工作的人都有效">職業道具</h3>
      <div class="equip">${equipRows}</div>
      <h3>夥計詳細</h3>
      ${Jump183.html()}
      <div class="clist">${cards}</div>`;
  },
  equipModal(job) {
    const owned = G.tools.filter(t => TOOLS[t].job === job);
    const list = G.equip[job], n = State.slots(job);
    const b = State.jobTools(job);
    const sum = [];
    for (const k in b.attr) sum.push(`${ATTRS[k]} +${b.attr[k] * 10}`);
    if (b.speed) sum.push(`烹飪速度 +${Math.round(b.speed * 100)}%`);
    if (b.quality) sum.push(`品質 +${b.quality}`);
    for (const k in b.cat) sum.push(`${k}時間 -${Math.round(b.cat[k] * 100)}%`);
    if (b.tagBonus) sum.push(`口味對味 +${Math.round(b.tagBonus * 100)}%`);
    if (b.carry) sum.push(`一次多端 ${b.carry} 道菜`);
    if (b.tip) sum.push(`小費 +${Math.round(b.tip * 100)}%`);
    if (b.patience) sum.push(`客人耐心 +${Math.round(b.patience * 100)}%`);
    if (b.roomPrice) sum.push(`房價 +${Math.round(b.roomPrice * 100)}%`);
    if (b.lodge) sum.push(`投宿客 +${Math.round(b.lodge * 100)}%`);
    if (b.sat) sum.push(`滿意度 +${b.sat}`);
    if (b.lodgeSat) sum.push(`住客滿意 +${b.lodgeSat}`);
    if (b.clean) sum.push(`收桌速度 +${Math.round(b.clean * 100)}%`);
    if (b.room) sum.push(`打掃客房速度 +${Math.round(b.room * 100)}%`);
    if (b.grow) sum.push(`作物成長 +${Math.round(b.grow * 100)}%`);
    if (b.yield) sum.push(`收成 +${b.yield}`);
    const rows = owned.map(t => {
      const d = TOOLS[t], on = list.includes(t);
      return `<div class="shop-item ${on ? 'using' : ''}">${UI.toolIcon(t, 28)}<div><b>${d.name}</b>${Tier.toolBadge(t)}${d.treasure ? '<span class="spec-badge">寶物</span>' : ''}${d.unique ? '<span class="spec-badge">專屬</span>' : ''}<small>${d.desc}</small></div>
        ${on ? `<button class="btn sm" data-act="unequip" data-t="${t}">卸下</button>` : `<button class="btn sm" data-act="equip" data-t="${t}" ${UI.why(list.length >= n ? '格子滿了，先卸下一件' : '')}>裝備</button>`}</div>`;
    }).join('');
    UI.modal(`<h2>${JOBS[job].name}的道具 <small>${list.length}/${n} 格</small></h2>
      ${owned.length ? `<p class="sub">目前加成：${sum.length ? sum.join('・') : '無'}${State.jobCount(job) ? '' : '<span class="red">（現在沒人做這份工作，不會生效）</span>'}</p>` : ''}
      <div class="shop-list">${rows || '<p class="hint">還沒有這個職位的道具</p>'}</div>`, [owned.length ? { text: '完成', cls: 'primary' } : { text: '關閉' }], { wide: true });
  },
  autoJobs() {
    const ids = State.joined().filter(id => State.available(id));
    ids.forEach(id => G.companions[id].job = 'rest');
    const pool = Ops.autoPool(ids);   // v25：太累的人先休息
    const take = (job, attr, n) => {
      pool.sort((a, b) => Ops.autoScore(b, attr) - Ops.autoScore(a, attr));   // v25：能力相近時，體力高的優先
      for (let i = 0; i < n && pool.length; i++) { const id = pool.shift(); G.companions[id].job = job; Ops.stamp(id); }
    };
    const lv = State.level();
    take('cook', 'cook', Math.min(lv.stoves, Math.max(1, Math.ceil(pool.length / 3))));
    take('waiter', 'speed', Math.min(3, Math.max(1, Math.floor(pool.length / 2))));
    take('desk', 'charm', 1);
    const farmerIdx = pool.findIndex(id => COMPANIONS[id].farmer);
    if (farmerIdx >= 0 && G.farm.some(p => p.crop)) { const fid = pool.splice(farmerIdx, 1)[0]; G.companions[fid].job = 'farm'; Ops.stamp(fid); }
    take('cleaner', 'str', Math.min(1, pool.length));
    if (pool.length) take('waiter', 'speed', Math.min(pool.length, State.jobMax('waiter') - State.jobCount('waiter')));
    // v16：人手還不夠，再補跑堂和雜役
    while (pool.length && State.staffShort()) { const j = State.jobCount('waiter') < State.jobMax('waiter') ? 'waiter' : State.jobCount('cleaner') < State.jobMax('cleaner') ? 'cleaner' : null; if (!j) break; take(j, j === 'waiter' ? 'speed' : 'str', 1); }
    Rest217.tune(pool);   // v217：排完再兩兩對調看看，把人換到更適合的位置
    State.autoFloors();   // v21：有二樓時，派一位跑堂上樓待命
    UI.toast(State.jobCount('cook') ? '已經照能力和體力排好工作了' : '大家都太累了，先安排休息');
    UI.renderTabBody(); Game.refreshIdle(); UI.renderFeedPrep();
  },

  // —— 田園 ——
  tabFarm() {
    const s = State.season();
    const hasFarmerSkill = State.joined().some(id => COMPANIONS[id].farmer), hasHerbalist = !!G.companions.baizhi;   // v37：稀有藥材要白芷
    const ng = typeof Cycle !== 'undefined' && Cycle.ng();
    const shown = Object.keys(CROPS).filter(k => !CROPS[k].ng || ng);
    const seedTxt = (c, k) => c.seedItem ? `${FARM.seedName[c.seedItem]}（有 ${State.seeds(c.seedItem)}）` : State.seeds(k) > 0 ? `${FARM.seedName[k]}（有 ${State.seeds(k)}）` : `${U.n(c.seed)}文`;   // v136：撿到的野生種子先用
    const plots = G.farm.map((p, i) => {
      if (!p.crop) {
        const opts = shown.filter(k => CROPS[k].seasons.includes(s) && (!CROPS[k].needFarmer || hasFarmerSkill) && (!CROPS[k].needHerbalist || hasHerbalist) && (!CROPS[k].seedItem || State.seeds(CROPS[k].seedItem) > 0));
        return `<div class="plot empty"><div class="plot-soil"></div><div class="plot-opts">${opts.map(k => `<button class="btn sm" data-act="plant" data-i="${i}" data-crop="${k}" ${G.money < CROPS[k].seed && !(State.seeds(k) > 0 && !CROPS[k].seedItem) ? 'disabled' : ''}>${ingImg(CROPS[k].item, 16)}${CROPS[k].name} ${seedTxt(CROPS[k], k)}</button>`).join('') || '<small>這個季節沒有可種的作物</small>'}</div></div>`;
      }
      const crop = CROPS[p.crop], ready = p.progress >= crop.days;
      return `<div class="plot ${ready ? 'ready' : ''}"><div class="plot-crop">${ingImg(crop.item, 32)}</div>
        <div><b>${crop.name}</b><div>${UI.bar(p.progress, crop.days, 'green')} ${Math.floor(p.progress)}/${crop.days} 天</div>
        ${ready ? `<button class="btn sm" data-act="harvest" data-i="${i}">收成</button>` : ''}</div></div>`;
    }).join('');
    const legendRows = (keys) => keys.map(k => {
      const c = CROPS[k];
      const note = [c.needFarmer ? '有青苗才能種' : '', c.needHerbalist ? '有白芷才能種' : '', c.seedItem ? '打異種會掉種子，魄商店也有' : '', c.slow ? '農活加成只算一半' : '', c.fixed ? '收成沒有加成' : ''].filter(Boolean).join('・');
      // v183：備註放在名稱底下、手上的種子只寫有幾顆，手機上六欄才不會超出右邊
      return `<tr class="${c.seasons.includes(s) ? '' : 'dim'}"><td>${ingImg(c.item, 18)} <span class="crop183">${c.name}${note ? `<small>${note}</small>` : ''}</span></td><td>${c.seedItem ? FARM.seedName[c.seedItem] : c.seed + ' 文'}${!c.seedItem && State.seeds(k) > 0 ? `<small class="farm-wild" title="${FARM.seedName[k]}">有 ${State.seeds(k)} 顆</small>` : ''}</td><td>${c.days} 天</td><td>${c.yield[0]}~${c.yield[1]}</td><td>${c.seasons.length === 4 ? '四季' : c.seasons.map(i => SEASONS[i]).join('')}</td></tr>`;
    }).join('');
    const legend = legendRows(shown.filter(k => !CROPS[k].herb)), herbLegend = legendRows(shown.filter(k => CROPS[k].herb));
    const fresh = Object.keys(G.fresh || {}).filter(k => State.freshN(k) > 0 && INGREDIENTS[k]);
    const freshHTML = fresh.length ? fresh.map(k => `<span class="fresh-chip">${ingImg(k, 16)}${INGREDIENTS[k].name}×${State.freshN(k)}<small>還新鮮 ${State.freshLeft(k)} 天</small></span>`).join('') : '<small>現在沒有</small>';
    return `<div class="staff-top farm181"><span>後院田地 ${G.farm.length} 塊（升級客棧可增加）${ng ? `・${FARM.seedName.huiguang} ${State.seeds('huiguang')} 顆` : ''}</span><button class="btn sm" data-act="harvestAll">全部收成</button><button class="btn sm" data-act="farmQuick" data-tip="照菜單、季節和庫存，把空田種滿">快速種植</button></div>
      ${UI.helpLine('farm', `🌱 收成 ${FARM.freshDays} 天內的食材算「新鮮」，做菜有加成`, '🌱 自家栽種',
        `<p>用新鮮食材做的菜賣得更好，料理踢館也加分（菜單上標 🌱 的菜）。</p><p>靈芝、月桂、火鳳椒、雪蓮這類稀有食材，青苗加入以後就能自己種。</p>`)}
      <div class="fresh-row"><b>新鮮食材</b>${freshHTML}</div>
      <div class="plots">${plots}</div>
      <h3>作物一覽</h3>
      <table class="market small crop181"><thead><tr><th>作物</th><th>種子</th><th>天數</th><th>收成</th><th>季節</th></tr></thead><tbody>${legend}</tbody></table>
      ${herbLegend ? `<h3>藥材一覽</h3>
      <table class="market small crop181"><thead><tr><th>藥材</th><th>種子</th><th>天數</th><th>收成</th><th>季節</th></tr></thead><tbody>${herbLegend}</tbody></table>` : ''}`;
  },

  // —— 外出 ——
  tabExplore() {
    const m = State.month();
    Mine170.sync();   // v170：姜鐵兒在客棧，西嶺礦場就看得到（inn-06 的 Mine170）
    const list = Secrets.fold(LOCATIONS.map(l => {
      if (l.secret && !Secrets.check('loc', l.id).ok) return Secrets.lockedHTML('loc', l.id);
      const locked = !l.secret && (m < l.month || (l.repReq && G.rep < l.repReq));
      const loot = l.loot.map(([id]) => (Mine170.oreOf(id) ? Forge.icon(Mine170.oreOf(id)) : ingImg(id, 18))).join('') + (l.tools ? `<span class="tool-hint">＋道具</span>` : '');   // v170：礦石用冶煉的圖示
      const busy = G.expeditions.filter(e => e.loc === l.id).map(e => State.name(e.who));
      return `<div class="loc ${locked ? 'locked' : ''}">
        <div class="loc-main"><b>${l.name}</b><small>${l.days} 天・建議能力 ${l.req}${Gather158.locTag(l.id)}</small><div class="desc">${l.desc}</div><div class="loot">${loot}</div></div>
        <div>${locked ? `<small>${l.repReq ? `名聲 ${U.n(l.repReq)} 解鎖` : `${CN_NUM[l.month]}月開放`}</small>` : busy.length ? `<small>${busy.join('、')}探索中</small>` : `<button class="btn sm" data-act="explore" data-loc="${l.id}">派遣</button>${Gather217.btnHTML(l.id)}`}</div>
      </div>`;
    }));
    const active = G.expeditions.map(e => `<li><span>${U.esc(State.name(e.who))}</span><i>→</i><span>${LOCATIONS.find(l => l.id === e.loc).name}</span><small>剩 ${e.daysLeft} 天</small>${State.canRecall(e) ? `<button class="btn sm" data-act="recallExp" data-who="${e.who}">取消</button>` : ''}</li>`).join('');
    const items = Secrets.items();
    return `${Gather158.panelHTML()}
      ${active ? `<div class="active-exp"><b>外出中</b><ul>${active}</ul></div>` : ''}
      <div class="locs">${list}</div>
      ${Rumor162.html()}
      ${items.length ? `<h3>祕境寶物</h3><div class="sec-items">${items.map(n => `<span class="ex-chip sec">${n}</span>`).join('')}</div>` : ''}`;
  },
  chooseExplorer(locId) {
    const l = LOCATIONS.find(x => x.id === locId);
    const ids = State.joined().filter(id => id !== 'player' && State.available(id));   // v157：少掌櫃不派去採集（battle-04 的 v37team 換掉的版本也一樣）
    const rows = ids.map(id => {
      const c = G.companions[id], pw = Math.round((c.attr.str + c.attr.speed) / 2);
      return `<button class="chef-card" data-act="sendExp" data-who="${id}" data-loc="${locId}"><img class="pt" src="${portraitURL(LOOKS[id], 4)}"><div><b>${U.esc(State.name(id))}</b><div class="sub ${pw < l.req ? 'red' : 'g'}">能力 ${pw}${pw < l.req ? '（有風險）' : ''}</div><div class="sub">體力 ${Math.round(c.stamina)}・目前 ${Ops.jobTag(id)}</div></div></button>`;
    }).join('');
    UI.modal(`<h2>派誰去${l.name}？</h2><p class="hint">${l.desc}（需要 ${l.days} 天）</p><div class="chef-list">${rows || '沒有可派遣的夥計'}</div>`, [], { wide: true });
  },

  // —— 研發 ——
  tabResearch() {
    const owned = Object.keys(INGREDIENTS).filter(k => (G.stock[k] || 0) > 0);
    const pot = [0, 1, 2, 3].map(i => {
      const id = UI.potSel[i];
      return id ? `<div class="pot-slot full" data-act="potDel" data-id="${id}">${ingImg(id, 32)}<small>${INGREDIENTS[id].name}</small></div>` : '<div class="pot-slot">＋</div>';
    }).join('');
    const need = Ops.rumorNeed();   // v25：點了傳聞，需要的食材亮起來；沒有的也列出來標「不夠」
    owned.sort((a, b) => need.includes(b) - need.includes(a));
    const pick = need.filter(k => !owned.includes(k)).map(k => `<span class="ingbtn lack">${ingImg(k, 24)}<small>${INGREDIENTS[k].name}<br><b>不夠</b></small></span>`).join('')
      + owned.map(k => `<button class="ingbtn ${UI.potSel.includes(k) ? 'on' : ''} ${need.includes(k) ? 'need' : ''}" data-act="${UI.potSel.includes(k) ? 'potDel' : 'potAdd'}" data-id="${k}">${ingImg(k, 24)}<small>${INGREDIENTS[k].name}<br>${G.stock[k]}</small></button>`).join('');
    const rumors = Ops.rumorHTML();
    return `<div class="pot203"><div class="pot"><div class="pot-slots">${pot}</div><button class="btn" data-act="research" ${UI.why(UI.potSel.length ? '' : '先挑材料放進鍋子')}>試做！</button></div>
      ${UI.lastResearch ? `<div class="research-res">${UI.lastResearch}</div>` : ''}</div>
      ${rumors}
      <div class="ingpick">${pick || '<small>沒有食材，先去採買吧。</small>'}</div>
      <div class="rs128-end"></div>`;   // v128：菜譜圖鑑搬到「圖鑑」視窗的菜餚分頁（UI.dishBookHTML）；這個空的 div 是製藥頁接藥方清單的位置
  },
  // v128：菜餚圖鑑（原本在研發頁最下面），「圖鑑」視窗的菜餚分頁用。熟練度練滿的菜加金框（跟 v49ui 一樣的 Ms49）
  dishBookHTML() {
    const book = CUISINE_ORDER.map(cu => {
      const list = RECIPES.filter(r => r.cuisine === cu).sort((a, b) => a.tier - b.tier);   // v245：星級低的排前面
      const kn = list.filter(r => G.recipes[r.id]).length;
      const cells = list.map(r => {
        const k = !!G.recipes[r.id];
        const how = Cookbook.text(r.id), dif = r.diff || r.tier;
        return `<div class="book ${k ? '' : 'unk'}" data-act="bookSrc" data-id="${r.id}" title="${k ? r.name + '（' + r.cat + '・難易度 ' + dif + '）：' + Object.keys(r.ing).map(x => INGREDIENTS[x].name).join('+') : '還沒學會・' + r.cat + '・難易度 ' + dif + '｜取得方式：' + how}">${k ? Pic215.slot('dish:' + r.id, () => iconImg(r.id, 24)) : '<span class="q">？</span>'}<small>${k ? r.name : '？？？'}</small><i>${'★'.repeat(r.tier)}</i><b class="bsrc">${Cookbook.icon(r.id)}</b></div>`;
      }).join('');
      return `<div class="book-cu"><div class="book-head">${UI.cuChip(cu)}<small>${CUISINES[cu].region}・${kn}/${list.length}</small>${Chest42.chestBtn(DexGift.boxOf('dish', cu), true)}</div><div class="bookgrid">${cells}</div></div>`;
    }).join('');
    const h = `<h3 title="點一道菜看取得方式">菜譜 <small>${Object.keys(G.recipes).filter(id => RECIPE[id]).length}/${RECIPES.length}</small></h3>
      ${book}`;
    if (typeof Ms49 === 'undefined' || !Ms49.full) return h;
    return h.replace(/(<div class="book " data-act="bookSrc" data-id="([^"]+)"[^>]*>)(<span class="pic215[^>]*><\/span>)/g,
      (m, head, id, img) => Ms49.full(id) ? `${head}<span class="ms49f" title="熟練度已滿">${img}</span>` : m);
  },
  doResearch() {
    const res = State.research(UI.potSel);
    // v228：用掉了材料的才演（ui-07.js 的 Cook228）；不夠、配法放錯頁的只寫在鍋子下面
    const used = !/^(食材不足|藥材不夠|藥爐是空的|這幾樣)/.test(res.msg), show = used ? Cook228.plan(res, UI.potSel, UI.makeSub === 'brew') : null;
    if (!/^(食材不足|藥材不夠)/.test(res.msg)) Journal.add('🧪', `研發：${UI.potSel.map((k) => INGREDIENTS[k].name).join('＋')} → ${res.msg}`);   // v200：手札記得試過哪些配法
    UI.lastResearch = (res.ok ? `<b class="g">✦ ${res.msg}</b>` : res.msg);
    UI.potSel = UI.potSel.filter(k => (G.stock[k] || 0) > 0);
    UI.renderTabBody(); UI.renderTabs();
    if (show) Cook228.show(show); else if (!/^(食材不足|藥材不夠)/.test(res.msg)) Act180.done('in_cookfail');
  },

  // —— 客棧 ——
  tabInn() {
    const lv = State.level();
    const nx = State.nextLevel();   // v20：第六級要二周目（v166 起已是這一輪最高級時不再寫擴建說明）
    const n2F = (L) => SCENE.n2F ? SCENE.n2F(INN_LEVELS.indexOf(L)) : 0;
    // v166（作者 2026-12-20「用圖示＋文字整理，把多餘的字刪掉」）：這一級有什麼排成圖示格子；升級那一格只列會變的；
    //   已經是這一輪最高級時不再寫三周目的擴建說明
    const tbl = (L) => typeof Table35 !== 'undefined' ? Table35.desc(L.tables) : '桌 ' + L.tables.length;
    const deco = (L) => L === INN_LEVELS[4] ? '二樓迴廊' : L === INN_LEVELS[5] ? '金漆宮燈、紅桌巾圓桌、二樓雅座' : L === INN_LEVELS[6] ? '雲紋藻井、紫金宮燈、二樓整層雅座' : '';
    const KV = [['scroll', '菜單', 'menu'], ['bed', '客房', 'rooms'], ['stove166', '灶台', 'stoves'], ['hoe', '田地', 'plots'], ['coin', '房價', 'roomPrice'], ['staff166', '人手', 'staff']];
    const cell = (ic, k, v, cls) => `<div class="inn166-c ${cls || ''}">${iconImg(ic, 20)}<small>${k}</small><b>${v}</b></div>`;
    const tblCell = (L, ch) => `<div class="inn166-c wide ${ch ? 'ch' : ''}">${iconImg('table166', 20)}<b>${tbl(L).split('、').join('　')}</b>${n2F(L) ? `<small>二樓 ${n2F(L)} 張</small>` : ''}</div>`;
    const grid = (L) => `<div class="inn166">${tblCell(L)}${KV.map(([ic, k, f]) => cell(ic, k, f === 'rooms' ? G.rooms.length : L[f])).join('')}${cell('stone', '石材', G.stone)}${deco(L) ? `<div class="inn166-c wide">${iconImg('lamp166', 20)}<b>${deco(L)}</b></div>` : ''}</div>`;
    const diff = (L, P) => {
      const out = [];
      if (tbl(L) !== tbl(P) || n2F(L) !== n2F(P)) out.push(tblCell(L, true));
      const more = (f) => f === 'rooms' ? G.roomsExtra || 0 : 0;   // v217：加蓋的客房也算，才跟上面的間數一樣
      for (const [ic, k, f] of KV) if (L[f] !== P[f]) out.push(cell(ic, k, `${P[f] + more(f)}<i>→</i>${L[f] + more(f)}`, 'ch'));
      if ([3, 5, 6].includes(INN_LEVELS.indexOf(L))) out.push(cell('knife', '道具欄', INN_LEVELS.indexOf(L) === 6 ? '掌勺以外 +1' : '+1', 'ch'));
      if (deco(L)) out.push(`<div class="inn166-c wide ch">${iconImg('lamp166', 20)}<b>${deco(L)}</b></div>`);
      return `<div class="inn166 up">${out.join('')}</div>`;
    };
    const cost = (money, stone) => `${money ? `<span class="${G.money < money ? 'red' : ''}">${money.toLocaleString()} 文</span>` : ''}${money && stone ? '＋' : ''}${stone ? `<span class="${G.stone < stone ? 'red' : ''}">石材 ${stone}</span>` : ''}`;
    // 開張滿幾天（v115pace 的 Inn115）也是升級的條件，直接寫在同一行：2026-12-23 作者回報「條件已滿但不能升級，沒顯示在這裡」，
    //   原本是 v115pace 事後用取代塞進來的，v166 改版面以後對不上，字就不見了、按鈕還是擋著
    const nLv = G.innLevel + 1, dayTxt = nx ? Inn115.text(nLv) : '';
    const up = nx ? `<div class="upgrade inn166u">
        <div><b>升級為「${nx.name}」</b>${diff(nx, lv)}<div class="sub">需要：${cost(nx.cost, nx.stone)}、<span class="${G.rep < nx.rep ? 'red' : ''}">名聲 ${U.n(nx.rep)}${G.rep < nx.rep ? `<span class="nb183">（目前 ${U.n(G.rep)}）</span>` : ''}</span>${dayTxt ? `、${dayTxt}` : ''}</div></div>
        <button class="btn" data-act="upgrade" ${UI.lack({ money: nx.cost, stone: nx.stone, rep: nx.rep }) || UI.why(Inn115.ok(nLv) ? '' : '開張的天數還不夠')}>升級</button></div>` : '';
    // v159：可以升級的裝潢寫第幾級和下一級；表演台另外選放在幾樓
    //   v183：還能買、能升級的排前面，等級不夠的接著，已經擺好的放最後（原本買過的擋在前面，要往下捲很久）
    const decRank = (d) => { const n = DecorLv.of(d.id); return n && !DecorLv.next(d.id) ? 2 : DecorLv.lack(d.id).length ? 1 : 0; };
    const decor = DECORS.slice().sort((a, b) => decRank(a) - decRank(b)).map(d => {
      const n = DecorLv.of(d.id), mx = DecorLv.top(d.id), nx = n ? DecorLv.next(d.id) : d, cur = DecorLv.cur(d.id) || d;   // v166：最多幾級照客棧等級（六級多一級）
      const lack = DecorLv.lack(d.id);   // v222：升級也有條件（客棧幾級、名聲多少）
      const tag = mx > 1 ? `<i class="dec159-lv">${n ? `${n}/${Math.max(mx, n)} 級` : `共 ${mx} 級`}</i>` : '';
      const fl = d.id === 'stage' && n && State.has2F() ? Stage.floorPick() : '';
      // v166（作者 2026-12-20「排整齊」）：名稱和等級一行、說明在下，價錢和按鈕固定在卡片最底下一行
      const foot = !nx ? '<span class="g">已擺設</span>'
        : `<span class="dec166-cost">${cost(nx.cost, nx.stone)}</span><button class="btn sm" data-act="buyDecor" data-id="${d.id}" ${lack.length ? UI.why(lack[0].why) : UI.lack({ money: nx.cost, stone: nx.stone })}>${n ? '升級' : '購買'}</button>`;
      return `<div class="shop-item dec166 ${n && !nx ? 'owned' : ''}"><div class="dec166-m"><div class="dec166-h"><b>${d.name}</b>${tag}</div>`
        + `<small>${cur.desc}</small>${n && nx ? `<small class="dec166-nx">下一級：${nx.desc}</small>` : ''}${lack.length ? `<small class="red">需${lack.map(x => x.text).join('、')}</small>` : ''}${fl}</div>`
        + `<div class="dec166-f">${foot}</div></div>`;
    }).join('');
    const rs = State.roomStatus();
    const rb = ROOM_BUILDS[G.roomsExtra];
    const roomCells = G.rooms.map((r, i) => {
      if (typeof r.occ === 'string' && r.occ.startsWith('L:')) { const lid = r.occ.slice(2); return `<div class="room occ">${iconImg('bed', 20)}<small>${i + 1} 號房</small><b>${U.esc(COMPANIONS[lid] ? COMPANIONS[lid].name : '貴客')}</b><small>傳說來客・入住中</small></div>`; }
      const l = r.occ ? G.lodgers.find(x => x.id === r.occ) : null;
      return `<div class="room ${l ? 'occ' : r.dirty ? 'dirty' : ''}">${iconImg('bed', 20)}<small>${i + 1} 號房</small><b>${l ? U.esc(l.name) : r.dirty ? '待打掃' : '空房'}</b>${l ? `<small>${l.checkout ? '今天退房' : `還住 ${l.nights} 晚`}</small>` : ''}</div>`;
    }).join('');
    const build = rb ? `<div class="upgrade"><div><b>加蓋客房</b><div class="sub">需要：${cost(rb.cost, rb.stone)}・<span class="${G.innLevel < rb.lv ? 'red' : ''}">客棧 Lv${rb.lv}</span></div></div>
        <button class="btn" data-act="buildRoom" ${G.innLevel < rb.lv ? UI.why(`客棧要先升到 Lv${rb.lv}`) : UI.lack({ money: rb.cost, stone: rb.stone })}>加蓋</button></div>` : '';
    const tools = TOOL_JOBS.map(j => {
      const own = G.tools.filter(t => TOOLS[t].job === j);
      if (!own.length) return '';
      return `<li><b>${JOBS[j].name}</b>：${own.map(t => `<span class="${State.isEquipped(t) ? 'g' : 'dim'}" title="${TOOLS[t].desc}">${Tier.toolBadge(t)}${TOOLS[t].name}${State.isEquipped(t) ? '' : '（未裝）'}</span>`).join('、')}</li>`;
    }).join('');
    const curios = G.curios.length ? G.curios.map((k, i) => `<div class="shop-item">${iconImg('curio', 24)}<div><b>${CURIOS[k].name}</b>${Tier.curioBadge(k)}<small>當鋪收購價 ${U.n(CURIOS[k].value)} 文</small></div>
        <button class="btn sm" data-act="sellCurio" data-i="${i}">變賣</button></div>`).join('') : '<p class="hint">還沒有古玩</p>';
    const cnt = n => n ? ` <small>${n} 件</small>` : '';
    const st = G.stats;
    return `<h3>${lv.name} <small>Lv${G.innLevel}</small></h3>
      ${grid(lv)}
      ${up}
      <h3>客房 <small>${rs.total} 間・住客 ${rs.occ}・待打掃 ${rs.dirty}</small></h3>
      <div class="rooms">${roomCells}</div>
      ${build}
      <h3>裝潢</h3><div class="shop-list">${decor}</div>
      <h3>道具${cnt(G.tools.length)}</h3>${tools ? `<ul class="tools">${tools}</ul>` : '<p class="hint">還沒有道具</p>'}
      <h3>古玩${cnt(G.curios.length)}</h3><div class="shop-list">${curios}</div>
      <h3>經營紀錄</h3>
      <div class="stats">${UI.nb([`接待 ${st.served.toLocaleString()} 桌`, `總營收 ${st.revenue.toLocaleString()} 文`, `單日最高 ${st.bestDay.toLocaleString()} 文`])}<br>
        ${UI.nb([`踢館 ${Duel.record(st)}`, `研發新菜 ${st.discovered} 道`, `住宿 ${st.lodgers.toLocaleString()} 人次`, `退房 ${st.checkouts || 0} 組`])}<br>
        ${UI.nb([`夜間外出 ${st.outings || 0} 次`, `尋得寶物 ${st.treasures || 0} 件`])}</div>
      <button class="btn sm danger" data-act="restart">放棄進度、重新開始</button>`;
  },
  upgradeInn() {
    const nx = State.nextLevel();
    if (!nx || G.money < nx.cost || G.rep < nx.rep || G.stone < (nx.stone || 0)) return;
    G.money -= nx.cost;
    G.stone -= nx.stone || 0;
    G.innLevel++;
    while (G.farm.length < nx.plots) G.farm.push({ crop: null, progress: 0 });
    State.syncRooms();
    Act180.done('in_upgrade');
    UI.toast(`客棧升級為「${nx.name}」！${[3, 5].includes(G.innLevel) ? '每個職位的道具欄 +1。' : ''}${DISH_SLOTS206.includes(G.innLevel) ? '食盒多一格，出門可以多帶一道菜。' : ''}店面變大了，顧店至少要 ${nx.staff} 個人（跑堂最多 ${nx.waiter} 人、雜役最多 ${nx.cleaner} 人）。`, 'good');
    UI.renderTop(); UI.renderTabBody(); UI.renderFeedPrep(); Game.refreshIdle();
    // v157（2026-12-19 使用者回報：升到四級，「表演」按下升級就能用，解鎖提示卻等到打烊才跳）：升級完馬上看一次（二樓、表演、仙樓這類）
    UI.checkUnlocks(() => { UI.renderTop(); UI.renderTabBody(); });
  },
  buyDecor(id) {
    const d = DECOR[id], n = DecorLv.of(id), nx = n ? DecorLv.next(id) : d;   // v159：買過的、可以升級的就升一級
    if (!d || !nx || G.money < nx.cost || DecorLv.lack(id).length || G.stone < (nx.stone || 0)) return;   // v166：客棧六級才有的那一級；v222：其他級也有條件
    G.money -= nx.cost; G.stone -= nx.stone || 0; G.decor[id] = d.up ? n + 1 : true;
    Act180.done('in_set');
    UI.toast(n ? `「${d.name}」升到第 ${n + 1} 級` : `擺上了「${d.name}」`, 'good');
    UI.renderTop(); UI.renderTabBody();
  },

  // ---------- 營業 ----------
  renderBusiness() {
    const sp = [[1, '1×'], [2, '2×'], [4, '4×'], [30, '快轉']].map(([v, t]) => `<button class="btn sm ${!Hold203.paused && (v > 4 ? Sim.speed > 4 : Sim.speed === v) ? 'on' : ''}" data-act="speed" data-v="${v}">${t}</button>`).join('');   // v32：四個按鈕同一種用法
    $('#panel').innerHTML = `
      <div class="biz">
        <div class="biz-time"><span id="biz-clock">08:00</span><span class="daybar"><i id="biz-daybar"></i></span></div>
        <div class="biz-speed">速度 <button class="btn sm ${Hold203.paused ? 'on' : ''}" data-act="hold203" aria-pressed="${Hold203.paused}">暫停</button>${sp}</div>
        <div class="biz-stats" id="biz-stats"></div>
        <h3 class="biz-staff-h">夥計</h3><div id="biz-staff" class="biz-staff"></div>
        <h3>菜單存量</h3><div id="biz-menu" class="biz-menu"></div>
      </div>`;
    if (!UI.feedBuilt) {
      $('#feed').innerHTML = '<div class="feed-log" id="feed-log"></div>';
      UI.feedBuilt = true;
      Sim.logs.forEach(l => UI.onSimLog(l));
    }
    UI.updateBusinessHUD();
  },
  updateBusinessHUD() {
    if (!Sim.active && !Sim.finished) return;
    const clock = $('#biz-clock'); if (!clock) return;
    clock.textContent = Sim.timeStr();
    UI.hudTick = (UI.hudTick || 0) + 1;
    if (UI.hudTick % 6 === 0) {   // v203：數字沒有變就不重畫。整列重畫會把滑鼠正按著的「設定」「存檔」換掉，按了沒反應，鍵盤的焦點也會掉
      const k = [G.money, G.stone, G.po, G.rep, G.innLevel, G.day, Fabao.list().length].join();
      if (k !== UI.topKey203) { UI.topKey203 = k; UI.renderTop(); }
    }
    const pct = U.clamp((Sim.t - OPEN_MIN) / (CLOSE_MIN - OPEN_MIN) * 100, 0, 100);
    $('#biz-daybar').style.width = pct + '%';
    const s = Sim.stats;
    const rd = Math.round(s.repDelta);
    $('#biz-stats').innerHTML = `
      <div><small>接待</small><b>${s.served}</b><small>桌</small></div>
      <div><small>流失</small><b class="${s.lost + s.turned ? 'red' : ''}">${s.lost + s.turned}</b><small>桌</small></div>
      <div><small>營收</small><b>${(s.revenue + s.tips + s.lodging + s.lodgeTips).toLocaleString()}</b><small>文</small></div>
      <div><small>入住</small><b>${s.lodgeIn}</b><small>組</small></div>
      <div><small>名聲</small><b class="${rd >= 0 ? 'g' : 'red'}">${rd >= 0 ? '+' : ''}${rd}</b></div>
      <div><small>排隊</small><b>${Sim.queue.length}</b><small>桌</small></div>${Dish163.statHTML(Sim)}`;   // v163：碗盤
    $('#biz-staff').innerHTML = Sim.workers.map(w => {
      let st = '待命';
      if (w.late) return `<div class="bw late159"><img src="${portraitURL(w.look, 3)}" alt="" data-mate="${w.id}"><b>${U.esc(w.name)}</b><small>${JOBS[w.job].name}</small><span>還在睡・${Sim.timeStr(w.late)} 下樓</span></div>`;   // v159
      if (w.task) {
        if (w.task.type === 'cook') st = `烹煮「${RECIPE[w.task.order.rid].name}」`;
        else if (w.task.type === 'hold') st = '出菜口滿了！';
        else if (w.task.type === 'pickup') st = '取菜中';
        else if (w.task.type === 'deliver') st = '送菜中';
        else if (w.task.type === 'clean') st = '擦桌子';
        else if (w.task.type === 'wash') st = '洗碗';   // v163
        else if (w.task.type === 'greet163') st = '到門口招呼';   // v163
        else if (w.task.type === 'room') st = '打掃客房';
        else if (w.task.type === 'home') st = '歸位';
      } else if (w.job === 'desk') st = Sim.queue.length ? '招呼排隊客人' : '顧櫃檯';
      const sp = w.task && w.task.type === 'cook' && State.specMatch(w.id, w.task.order.rid) ? '<i class="spec-star">★</i>' : '';
      st = sp + st;
      return `<div class="bw"><img src="${portraitURL(w.look, 3)}" alt="" data-mate="${w.id}"><b>${U.esc(w.name)}</b><small>${JOBS[w.job].name}</small><span>${st}</span></div>`;
    }).join('') || '<small class="red">沒有夥計在店裡工作！</small>';
    $('#biz-menu').innerHTML = Sim.menu.map(id => { const n = State.servings(id); return `<div class="bm ${n === 0 ? 'out' : ''}">${iconImg(id, 20)}<span>${RECIPE[id].name}</span><b>${n === 0 ? '賣完' : n}</b></div>`; }).join('');
  },
  onSimLog(l) {
    const el = $('#feed-log'); if (!el) return;
    const box = $('#feed'), low = box.scrollHeight - box.scrollTop - box.clientHeight < 40;   // v217：會捲的是外框 #feed，原本捲錯對象，電腦和橫著拿的手機一直停在最早那幾行；往上翻舊紀錄的時候不拉回來
    const d = document.createElement('div');
    d.className = 'fl ' + l.cls;
    d.innerHTML = `<i>${Sim.timeStr(l.t)}</i> ${UI.nu(l.msg)}`;
    el.appendChild(d);
    while (el.children.length > 60) el.firstChild.remove();
    if (low) box.scrollTop = box.scrollHeight;
  },
  showBusinessEvent(ev, done) {
    const ctxChoices = ev.choices.map((c) => {
      const ok = !c.req || c.req();
      return { text: c.text + (ok ? '' : `<small>（${c.reqText}）</small>`), disabled: !ok, cls: ok ? '' : 'dim', fn: () => { const r = c.fn(); UI.renderTop(); UI.modal(`<h2>${ev.title}</h2><p>${r}</p>`, [{ text: '繼續營業', cls: 'primary', fn: () => done(r) }], { noClose: true }); } };
    });
    Act180.say('event');
    UI.modal(`<h2>⚡ ${ev.title}</h2><p>${ev.text}</p>`, ctxChoices, { noClose: true, choices: true });   // v163：選項直排
  },

  // ---------- 打烊結算 ----------
  showSummary(s, extra, onClose) {
    Act180.say('in_total', 1, 1.2);   // v209：上完門板，算盤撥幾下、把錢倒進櫃子
    const total = s.revenue + s.tips + s.lodging + s.lodgeTips + (s.eventMoney || 0) - (s.oopsLoss147 || 0);   // v149：扣掉夥計搞砸賠的錢
    // v161（作者 2026-12-20）：沒吃到就走的客人（Sim.lostRev 記的）也算進星等分布、平均評價和評語，評語才公正；名聲照原本算，不受影響
    const LR = s.lostRev || [], { st, n: allN, avg } = State.dayStars(s);
    const stars = [5, 4, 3, 2, 1].map(n => `<div class="srow"><span>${'★'.repeat(n)}</span>${UI.bar(st[n], Math.max(1, allN), 'gold')}<b>${st[n]}</b></div>`).join('');
    const top = Object.entries(s.dishCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => `<span class="topdish">${iconImg(id, 20)}${RECIPE[id].name}×${n}</span>`).join('');
    const nLow = !LR.length ? 0 : s.reviews.length ? U.clamp(Math.round(3 * LR.length / Math.max(1, allN)), 1, 2) : Math.min(3, LR.length);
    const pick = [...U.shuffle([...s.reviews]).slice(0, 3 - nLow), ...U.shuffle([...LR]).slice(0, nLow)];
    const reviews = pick.map(r => `<li class="${r.lost ? 'rv161-lost' : ''}"><b>${r.who}</b> <span class="stars">${'★'.repeat(r.stars)}</span><span class="stars off161">${'★'.repeat(5 - r.stars)}</span> ${U.esc(r.text)}</li>`).join('');
    const events = s.events.map(e => `<li><b>${e.title}</b>：${e.result}</li>`).join('');
    // v161：店裡的情形一項一行，前面是小標題
    const oops = Work147.summary(s).replace(/^<br>💥 夥計搞砸：/, '');
    const shop = [
      ['🛏', '住宿', UI.nb([`入住 ${s.lodgeIn} 組`, `退房 ${s.checkouts.length} 組${s.checkouts.length ? `（平均 ${s.avgLodgeStars.toFixed(1)} ★）` : ''}`, s.lodgeTips ? `住客小費 ${U.n(s.lodgeTips)} 文` : '', s.lodgeTurned ? `<span class="red">客房不夠，走了 ${s.lodgeTurned} 組</span>` : '', s.lodgeNoDesk ? `<span class="red">櫃檯沒人，走了 ${s.lodgeNoDesk} 組</span>` : '', s.roomsCleaned ? `打掃客房 ${s.roomsCleaned} 間` : ''])],
      ['🍜', '廚房', UI.nb([`拿手菜出餐 ${s.specCooked} 道`, `客人吃到家鄉菜 ${s.homeTaste} 次`, s.freshDishes ? `🌱 自家新鮮菜 ${s.freshDishes} 道（多賺 ${U.n(s.freshBonus)} 文）` : ''])],
      s.liftUp || s.liftDown ? ['🧺', '吊籃', `送上二樓 ${s.liftUp} 道菜・收下 ${s.liftDown} 疊空盤`] : null,
      s.teaFee ? ['🍵', '茶位', `二樓雅座茶位錢 ${U.n(s.teaFee)} 文`] : null,
      s.showSeen ? ['🎭', '表演', `${s.showSeen} 組客人邊吃邊看戲${s.calmSaved ? `，其中 ${s.calmSaved} 組本來等到想走，看了表演才留下來` : ''}`] : null,
      Dish163.sumLine(s),   // v163：洗碗
      oops ? ['💥', '搞砸', oops] : null,
    ].filter(Boolean).map(([ic, h, t]) => `<div class="sum161-row"><span class="sum161-k">${ic} ${h}</span><span>${t}</span></div>`).join('');
    UI.modal(`<div class="summary sum161">
      <h2>打烊結算・${State.dateStr()}</h2>
      <div class="sum-grid">
        <div><small>接待</small><b>${s.served}</b><small>桌（共 ${s.guests} 人）</small></div>
        <div><small>流失</small><b class="${s.lost + s.turned ? 'red' : ''}">${s.lost + s.turned}</b><small>桌</small></div>
        <div><small>菜錢</small><b>${s.revenue.toLocaleString()}</b><small>文</small></div>
        <div><small>小費</small><b>${s.tips.toLocaleString()}</b><small>文</small></div>
        <div><small>住宿</small><b>${(s.lodging + s.lodgeTips).toLocaleString()}</b><small>文（入住 ${s.lodgeIn} 組）</small></div>
        <div><small>名聲</small><b class="${s.repDelta >= 0 ? 'g' : 'red'}">${s.repDelta >= 0 ? '+' : ''}${s.repDelta}</b><small>→ ${State.repTitle()}</small></div>
      </div>
      <div class="sum-total">今日進帳 ${UI.money(total)}　平均評價 ${allN ? avg.toFixed(s.banquet ? 2 : 1) : '-'} ★</div>
      ${s.lost + s.turned ? `<div class="sum-lost">流失原因：${UI.nb([['排隊太久', s.lostQ], ['等菜太久', s.lostF], ['沒有合意（或吃得起）的菜', s.lostM], ['菜賣完了', s.lostS], ['客滿掉頭', s.turned]].filter(x => x[1]).map(x => `${x[0]} ${x[1]} 桌`))}${s.word162 ? '<br>沒吃到就走的客人會在街上說閒話，明天上門的客人會少一些。' : ''}</div>` : ''}
      <h3 class="sum161-h">店裡</h3><div class="sum-lodge sum161-rows">${shop}</div>
      <h3 class="sum161-h">客人評價</h3>
      <div class="sum-cols"><div class="stars-dist">${stars}${LR.length ? `<small class="sum161-note">其中 ${LR.length} 桌沒吃到就走了</small>` : ''}</div><div>${top ? `<div class="sub">暢銷菜</div>${top}` : ''}</div></div>
      ${reviews ? `<ul class="reviews">${reviews}</ul>` : ''}
      ${events ? `<h3 class="sum161-h">今日大事</h3><ul class="reviews">${events}</ul>` : ''}
      ${UI.sumGroups(extra)}
    </div>`, [{ text: UI.nightText(), cls: 'primary', fn: onClose }], { noClose: true, wide: true });
  },
  // v247：結算頁、公休頁最下面那顆。十二月初十按下去就是結局，沒有晚上
  nightText() { return G.day >= TOTAL_DAYS - 1 ? '等叔父回來 ▶' : '進入夜晚 ▶'; },
  // v161（作者 2026-12-20）：結算下面那一串（名聲、冒險隊、經驗和升級、傳聞……）照種類分段，各有小標題
  sumGroups(extra) {
    if (!extra) return '';
    if (typeof document === 'undefined' || !document.createElement) return extra;
    const box = document.createElement('div'); box.innerHTML = extra;
    const out = { inn: [], team: [], mate: [], rumor: [], etc: [] };
    for (const el of [...box.childNodes]) {
      if (el.nodeType === 3) { if (el.textContent.trim()) out.etc.push(U.esc(el.textContent)); continue; }
      if (el.nodeType !== 1) continue;
      const t = (el.textContent || '').trim();
      const k = el.dataset.k || (/^🗡/.test(t) ? 'team' : /^(📈|⬆|✨)/.test(t) ? 'mate' : /^(💬|💊)/.test(t) ? 'rumor' : /^(🎉|📉|🏮|🎭)/.test(t) ? 'inn' : 'etc');
      out[k].push(el.outerHTML);
    }
    return [['inn', '客棧'], ['team', '冒險隊'], ['mate', '夥計'], ['rumor', '聽到的傳聞'], ['etc', '其他']]
      .filter(([k]) => out[k].length).map(([k, n]) => `<h3 class="sum161-h">${n}</h3><div class="sum161-g g-${k}">${out[k].join('')}</div>`).join('');
  },

  // ---------- 夜晚 ----------
  renderNight() {
    const ap = '●'.repeat(G.nightAP) + '○'.repeat(Math.max(0, (State.apMax ? State.apMax() : NIGHT_AP) - G.nightAP));
    const cards = State.joined().map(id => {
      const c = G.companions[id], def = COMPANIONS[id];
      const away = !State.available(id);
      const isP = id === 'player';
      return Card32.night(id);   // v32
    }).join('');
    const outN = State.outSlots(), canOut = !G.outedTonight && outN >= 1;   // v20：外出不用行動點，最晚 02:00 回來
    const outing = `<div class="outing-bar">${iconImg('moon', 28)}<div class="ob-t"><b>夜間探索</b><small>${State.hm(State.outEnd ? State.outEnd() : NIGHT_OUT_END)} 前回來</small>${canOut ? `<span class="ob-n">可行動 <b>${outN}</b> 次</span>` : ''}${Oddity.maps().length ? `<small class="ob-map164">🗺 藏寶圖：${Oddity.maps().map(m => `${DUNGEONS[m.a] ? DUNGEONS[m.a].name : '？？？'}第 ${m.f + 1} 層`).join('、')}</small>` : ''}</div>
      <div class="outing-btns"><button class="btn" data-act="journal">📜 手札</button><button class="btn" data-act="bestiary">📖 圖鑑</button><button class="btn primary" data-act="outing" ${UI.why(canOut ? '' : G.outedTonight ? '今晚已經出過門了，明天晚上再去吧' : '太晚了，明天晚上早一點再出門吧')}>${G.outedTonight ? '今晚已外出' : canOut ? '出門 ▶' : '太晚了'}</button></div></div>`;
    const lodgers = G.lodgers.map(l => {
      const T = GUEST_TYPES[l.type];
      const mk = Ops.lodgerMark(l);
      // v67：名字和按鈕一行，其餘資料在下面分段換行（卡片窄的時候不會一兩個字一行）
      return `<div class="lcard lc67 ${mk ? 'marked' : ''}">
        <img class="pt" src="${portraitURL(l.look, 4)}" alt="">
        <div class="lc-name">${Ops.markName(l)}<small>${(l.look && l.look.n) || (T ? T.name : '')}</small></div>
        <button class="btn sm" data-act="lodgerTalk" data-id="${l.id}" ${UI.why(l.talked ? '今晚已經聊過了' : State.apOK() ? '' : State.apWhy())}>${l.talked ? '聊過了' : '交談'}</button>
        <div class="lc-info">
          <span class="lc-u">${l.size} 人・${l.room + 1} 號房・${l.nights > 0 ? `還住 ${l.nights} 晚` : '明早退房'}</span>
          <span class="lc-u">家鄉菜 ${UI.cuChip(l.home)}</span>
          <span class="lc-u">心情 ${UI.bar(l.sat, 100, l.sat < 40 ? 'red' : 'green')}</span>
          ${typeof Hint64 !== 'undefined' ? Hint64.html(l) : ''}
        </div>
      </div>`;
    }).join('');
    const visitors = (G.visitors || []).filter(v => !G.companions[v.id]).map(v => {
      const def = COMPANIONS[v.id], L = LEGENDS[v.id];
      // v164：還沒報上名字的來客寫「？？」，簡介和稱號裡的名字也遮起來（Mask.known；跟客房、對話框一致）
      const mt = (t) => typeof Mask !== 'undefined' ? Mask.t(t) : t;
      return `<div class="lcard visitor marked">
        <img class="pt" src="${portraitURL(LOOKS[v.id], 4)}" alt="">
        <div class="lc-main"><b class="lq-name">✦ ${U.esc(typeof Mask !== 'undefined' ? Mask.nm(v.id) : def.name)}</b>${typeof Sex33 !== 'undefined' ? Sex33.tag(v.id) : ''}<small>${mt(def.title)}・${v.recall ? "不知道為什麼來到這裡" : v.rival ? "踢館輸了，今晚上門" : "神祕的住客"}</small><div class="sub">${mt(UI.shortBio(def.bio))}</div></div>
        ${typeof Legends !== 'undefined' && Legends.settled && !Legends.settled(v.id) ? `<button class="btn sm" disabled>${Pair184.waiting(v.id) ? '再等一等' : '剛住下來'}</button>` : `<button class="btn sm" data-act="visitorTalk" data-id="${v.id}" ${UI.why(State.apOK() ? '' : State.apWhy())}>交談</button>`}
      </div>`;
    }).join('');
    // v183：做完一件事重畫夜晚的面板時，留在原本捲到的地方（電腦和橫放的手機是面板自己在捲，原本每次都跳回最上面）
    const np0 = document.querySelector('#panel .night-panel'), keep = np0 && UI.nightDay === G.day ? np0.scrollTop : 0;
    UI.nightDay = G.day;
    if (keep) {
      const put = () => { const np = document.querySelector('#panel .night-panel'); if (np) np.scrollTop = keep; return np ? np.scrollTop : 0; };
      Promise.resolve().then(() => { if (UI.nightTop) { UI.nightTop = false; return; } const at = put(); if (at < keep) setTimeout(() => { const np = document.querySelector('#panel .night-panel'); if (np && np.scrollTop === at) put(); }, 60); });
    }
    $('#panel').innerHTML = `<div class="night-panel">
      <h3>夜晚・${State.dateStr()} <span class="ap">🕘 ${State.hm(State.nightNow())}　行動點 ${ap}</span></h3>
      ${State.nightOver() ? `<p class="hint red">${State.apWhy()}</p>` : G.day < 3 && Cycle.n() === 1 ? '<p class="hint">行動點是今晚還能在客棧裡做事的次數。忙完了就點「就寢」。</p>' : ''}
      ${Due245.html()}
      ${outing}
      ${Jump183.html(true)}
      ${visitors ? `<h3>來訪的人</h3><div class="llist">${visitors}</div>` : ''}
      <h3>今晚的住客 <small>${G.lodgers.length ? G.lodgers.length + ' 組' : '沒有住客'}</small></h3>
      ${lodgers ? `<div class="llist">${lodgers}</div>` : '<p class="hint">今晚客房空著</p>'}
      <h3>夥計</h3>
      <div class="clist">${cards}</div>
      ${Ops.potionShopHTML()}
      <div class="actions"><button class="btn big${canOut ? '' : ' primary'}" data-act="sleep">就寢，迎接新的一天 ▶</button></div>
    </div>`;
    UI.feedBuilt = false;
    if (!$('#modal').classList.contains('show') && !$('#dialog').classList.contains('show')) UI.checkUnlocks();
    const came = UI.visitNote().map(n => `<div>${U.esc(n)}來訪，在等你過去談談。</div>`);
    if (G.day === TOTAL_DAYS - 2) came.unshift('<div>叔父明天晚上就到家了。還有話想跟誰說，就趁今晚。</div>');   // v247：放在第一行，手機收起來的時候只看得到那一行
    $('#feed').innerHTML = `<div class="prep-info">${came.join('') || '<div>夜深了，客棧裡只剩下燈籠的微光。</div>'}<div>目前持有 ${UI.money(G.money)}・石材 ${U.n(G.stone)}・住客 ${G.lodgers.length} 組${G.curios.length ? `・古玩 ${G.curios.length} 件` : ''}</div></div>`;
  },
  // 需要做選擇的夜間事件（外出、住客）
  choiceEvent(ev, sp, done) {
    return Talk159.play(ev, () => done && done(), { sp: sp && sp.look ? sp : null });   // v159：改用對話框一句一句演（ui-06.js）
  },
  // v147（2026-12-18 使用者要求「來訪的人的簡介精簡一點」）：只留第一句；第一句還是太長，就留到第一個逗號
  // 作者 2026-12-21（「甜姑來訪但客棧沒有跳出提示」）：今晚還能交談的來訪的人。傳回名字（夜晚的紀錄欄每人寫一行）；
  //   每位來訪的人第一次出現的那一晚另外跳一次通知（G.visitTold 記他是哪一天來的；有對話或視窗開著就等下一次重畫）
  visitNote() {
    const names = [];
    try {
      const told = G.visitTold = G.visitTold || {};
      const busy = $('#modal').classList.contains('show') || $('#dialog').classList.contains('show');
      for (const v of (G.visitors || [])) {
        if (!v || G.companions[v.id] || !COMPANIONS[v.id] || !Legends.settled(v.id) || Visit107.talked('vis:' + v.id)) continue;
        const nm = Mask.nm(v.id);
        names.push(nm);
        const since = Number.isFinite(v.since) ? v.since : 0;
        if (busy || told[v.id] === since) continue;
        told[v.id] = since;
        UI.toast(`${nm}今晚來訪（夜晚的「來訪的人」）`, 'good');
      }
    } catch (e) { Dbg.err(e, 'visitNote'); }
    return names;
  },
  shortBio(t) {
    const s = String(t || ''), m = /^[^。！？]*[。！？]/.exec(s), one = m ? m[0] : s;
    if (one.length <= 42) return one;
    const k = one.indexOf('，');
    return k > 6 && k <= 36 ? one.slice(0, k) + '。' : one;
  },
  // —— 與住客交談 ——
  talkLodger(id) {
    const l = G.lodgers.find(x => x.id === id);
    if (!l || !State.apOK() || l.talked) return;
    UI.spendAP();
    const res = State.lodgerTalk(l);
    UI.renderTop();
    // v149：整次交談（對話、選項、選完的話）都在客房小窗裡演，全部結束少掌櫃才下樓（ui-06 的 Play140.roomBegin／roomEnd）
    Play140.roomBegin();
    const end = () => { Play140.roomEnd(); UI.renderNight(); };
    UI.dialog(res.lines, () => res.event ? UI.choiceEvent(res.event, res.event.who, end) : end());
  },
  talkVisitor(id) {
    if (!State.apOK() || G.companions[id]) return;
    if (typeof Legends !== 'undefined' && Legends.settled && !Legends.settled(id)) return UI.toast(Pair184.waiting(id) ? '對方還有事情要想，過兩天再來聊吧' : '對方剛住下來，明天晚上再來聊吧');
    UI.spendAP();
    const lines = Legends.talk(id);
    const joined = !!G.companions[id];
    UI.renderTop();
    Play140.roomBegin();   // v149：在客房演完才下樓
    UI.dialog(Seen197.s(lines, 'visit:' + id), () => { Play140.roomEnd(); if (joined) UI.toast(`${COMPANIONS[id].name}加入了雲來客棧！`, 'good'); UI.renderNight(); });
  },
  buyPotion(k, n) {
    const p = POTIONS[k];
    if (!p || !p.price || G.money < p.price * n) return UI.toast('銀兩不足！', 'bad');
    G.money -= p.price * n;
    G.potions[k] = (G.potions[k] || 0) + n;
    UI.toast(`買了${p.name} ×${n}`, 'good');
    UI.renderTop(); if (Game.phase === 'night') UI.renderNight(); else UI.renderTabBody();
  },
  potionIcon(k) { return `<span class="potion-ic ${k}"></span>`; },
  spendAP() { G.nightAP = Math.max(0, G.nightAP - 1); State.spendNight(Fabao.talkMin()); },   // 說話花的時間看法寶（battle-02 的 Fabao）
  addAff(id, n) {
    const c = G.companions[id];
    Aff.add(c, n);
  },
  checkBond(id, after) {
    const c = G.companions[id];
    const th = [30, 60, 90, 100][c.bonds];   // v103：心意事件從好感 95 改成 100
    if (th == null || c.aff < th || !BOND_EVENTS[id] || Grief245.on(id)) return after();
    if (id === 'qing' && c.bonds >= 1 && (!Story.f('qingChoice') || !Story.dayAfter('qingChoiceDay'))) return after(); // 蘇嵐：師兄上門、送劍穗，都等三月初十的去留有了結果（v138：而且是隔天以後）
    if (c.bonds === 3) {
      // v136：有專屬支線的夥伴（會告白的、家人型的都一樣），支線還沒走完時心意事件先不發生（話到嘴邊又嚥回去，只演一次；不會先變成知己）。
      //   支線走完以後，夜裡閒聊再演心意事件（MateQuest.confess），那時才成為戀人、知己或家人，學到對方教的招式
      if (typeof MateQuest !== 'undefined' && MateQuest.holdNow && MateQuest.holdNow(id)) {
        if (G.mqHold && G.mqHold[id]) return after();
        G.mqHold = G.mqHold || {}; G.mqHold[id] = true;
        return UI.dialog(MateQuest.holdLines(id), () => { UI.renderTop(); after(); });
      }
      if (G.mqHold) delete G.mqHold[id];
      const hv = Story.heartEvent(id);
      c.bonds++;
      if (!hv) return after();
      return UI.dialog(hv.lines, () => { hv.after && hv.after(); UI.renderTop(); after(); });
    }
    if (MateQuest.bondMissing(id).length) return after();   // v202：旁邊還有別人要開口的，等那個人回店裡再演
    const ev = BOND_EVENTS[id][c.bonds];
    c.bonds++;
    c.bondDay = G.day;   // v138：記下這一天（story-10 的後話用它隔開）
    // v159：這一次要交出專屬兵器的，劇情後面接上拿出兵器的那幾句（story-09 的 BondGear159），演完才給
    UI.dialog(Seen197.s((typeof Order35 !== 'undefined' ? Order35.lines(ev) : ev.lines).concat(BondGear159.lines(id, c.bonds)), 'bond:' + id + ':' + c.bonds), () => {
      const rw = ev.reward || {};
      const got = [];
      { const gw = BondGear159.give(id, c.bonds); if (gw) got.push(`專屬兵器「${gw}」`); }
      if (rw.attr) { const d = Caps.gainAttr(id, rw.attr[0], rw.attr[1]); if (d > 0) got.push(`${State.name(id)}的${ATTRS[rw.attr[0]]} +${Caps.disp(d)}`); }   // v159：到上限就不寫
      if (rw.recipe && State.learn(rw.recipe)) got.push(`學會「${RECIPE[rw.recipe].name}」`);
      if (rw.items) for (const k in rw.items) { G.stock[k] = (G.stock[k] || 0) + rw.items[k]; got.push(`${INGREDIENTS[k].name}×${rw.items[k]}`); }
      if (rw.tool && State.gainTool(rw.tool)) got.push(`道具「${TOOLS[rw.tool].name}」`);
      if (rw.spec) { c.specExtra = c.specExtra || []; if (!c.specExtra.includes(rw.spec)) { c.specExtra.push(rw.spec); got.push(`拿手菜系 +${rw.spec}`); } }
      if (rw.rep) { G.rep += rw.rep; got.push(`名聲 +${rw.rep}`); }
      if (rw.flag) Story.set(rw.flag, G.day);   // 記下這一天，隔天以後還有一場（蘇嵐的師兄）
      UI.toast(`羈絆事件【${State.name(id)} ${'♥'.repeat(c.bonds)}】${got.length ? '：' + got.join('、') : ''}`, 'good');
      UI.renderTop();
      after();
    });
  },
  nightChat(id) {
    if (!State.apOK()) return;
    if (typeof Chat32 !== 'undefined' && !(id === 'qing' && Story.qingHesitate()) && Chat32.run(id)) return;   // v32：三選一
    UI.spendAP();
    const first = !G.chattedToday[id];
    G.chattedToday[id] = true;
    const gain = first ? 3 : 1;
    UI.addAff(id, gain);
    if (id === 'qing' && Story.qingHesitate()) {
      return UI.dialog(Seen197.s(Story.qingTalkLines(), 'qingtalk'), () => { UI.toast(`蘇嵐的好感 +${gain}`, 'good'); UI.checkBond(id, () => UI.renderNight()); });
    }
    const line = U.pick(COMPANIONS[id].chat);
    UI.dialog([[id, line], ['narr', `${COMPANIONS[id].name}的好感 +${gain}${first ? '' : '（今天已經聊過了）'}`]], () => UI.checkBond(id, () => UI.renderNight()));
  },
  nightTreat(id) {
    const def = COMPANIONS[id];
    const cook = Object.keys(G.recipes).filter(rid => State.canMake(rid));
    cook.sort((a, b) => {
      const sa = RECIPE[a].tags.filter(t => def.likes.includes(t)).length, sb = RECIPE[b].tags.filter(t => def.likes.includes(t)).length;
      return sb - sa || RECIPE[b].tier - RECIPE[a].tier;
    });
    const list = cook.map(rid => {
      const r = RECIPE[rid];
      const m = r.tags.filter(t => def.likes.includes(t)).length;
      return `<button class="duel-dish ${m ? 'match' : ''}" data-act="treatDish" data-id="${id}" data-rid="${rid}">${iconImg(rid, 28)}<div class="dn"><b>${r.name}</b><div>${r.tags.map(t => UI.tagChip(t, def.likes.includes(t))).join('')}</div></div><div class="ds">${'★'.repeat(r.tier)}</div></button>`;
    }).join('');
    UI.modal(`<h2>請${def.name}吃什麼？</h2><p class="hint">${def.name}愛吃：${def.likes.map(t => UI.tagChip(t)).join('')}。會消耗食材。</p><div class="duel-dishes">${list || '沒有食材可以做菜……'}</div>`, [{ text: '返回' }], { wide: true });
  },
  doTreat(id, rid) {
    if (!State.apOK() || !State.canMake(rid)) return;
    UI.closeModal();
    UI.spendAP();
    State.consume(rid);
    const def = COMPANIONS[id], r = RECIPE[rid];
    const m = r.tags.filter(t => def.likes.includes(t)).length;
    const gain = 3 + m * 4 + r.tier * 2;
    UI.addAff(id, gain);
    const react = m >= 2 ? `哇！${r.name}！這是我最喜歡的！` : m === 1 ? `${r.name}……好好吃！謝謝你。` : `${r.name}啊，謝謝招待。`;
    UI.dialog([[id, react], ['narr', `${def.name}的好感 +${gain}`]], () => UI.checkBond(id, () => UI.renderNight()));
  },
  nightTrain(id) {
    const c = G.companions[id];
    // v159：已經到上限的那一項不能再練；v192：這一輪還有心得可以練的例外
    const btns = Object.keys(ATTRS).map(k => { const full = BizGrow.full(id, k), top = full && !BizGrow.room(id, k); return `<button class="chef-card${top ? ' off' : ''}" data-act="trainAttr" data-id="${id}" data-attr="${k}"${top ? ' disabled' : ''}><div><b>${ATTRS[k]}</b><div class="sub">${full ? `已到上限 ${Caps.of(id, k)}・${BizGrow.tip(id, k)}` : `目前 ${Caps.disp(c.attr[k])}・上限 ${Caps.of(id, k)}`}</div></div></button>`; }).join('');
    UI.modal(`<h2>${id === 'player' ? '自修' : '與' + COMPANIONS[id].name + '切磋'}：要練哪一項？</h2><p class="hint">經驗 +${Math.round(15 + State.pw(id) * 3)}・體力 -12</p><div class="chef-list">${btns}</div>`, [{ text: '返回' }], {});
  },
  doTrain(id, attr) {
    const c = G.companions[id];
    if (!State.apOK() || c.stamina < 12) return;
    UI.closeModal();
    UI.spendAP();
    const full = BizGrow.full(id, attr), n = BizGrow.add(id, attr, U.randInt(2, 3));   // v159：實際加上去的量，到上限就是 0；v192：越接近上限長越慢
    if (full && BizGrow.heart(id, attr)) UI.toast(BizGrow.say(id, attr), 'good');
    c.stamina = Math.max(0, c.stamina - 12);
    if (id !== 'player') UI.addAff(id, 1);
    const xp = Math.round(15 + State.pw(id) * 3), lv0 = State.lv(id);
    const ups = State.gainExp(id, xp);
    const nsk = Skills.newAt(id, lv0, State.lv(id));
    UI.toast(`${State.name(id)}${n > 0 ? `的${ATTRS[attr]} +${Caps.disp(n)}・` : '：'}經驗 +${xp}${ups.length ? `・升到 Lv ${State.lv(id)}！` : ''}${nsk.length ? `・習得技能「${nsk.map(x => x.name).join('、')}」！` : ''}`, 'good');
    if (id !== 'player') UI.checkBond(id, () => UI.renderNight()); else UI.renderNight();
  },

  // ---------- 客人頭上的對話氣泡（v7）----------
  speech: [],
  syncSpeech() {
    const wrap = $('#stage-wrap'), cv = $('#scene');
    if (!wrap || !cv) return;
    let layer = $('#speech-layer');
    if (!layer) { layer = document.createElement('div'); layer.id = 'speech-layer'; wrap.appendChild(layer); }
    const mode = Game.phase === 'business' && Sim.speechQ ? 'biz' : Game.phase === 'explore' && typeof Explore !== 'undefined' && Explore.run ? 'ex' : null;
    if (mode !== UI._speechMode) { UI.speech.forEach(s => s.el.remove()); UI.speech = []; UI._speechMode = mode; }
    if (!mode) {
      if (Sim.speechQ) Sim.speechQ.length = 0;
      if (typeof Explore !== 'undefined' && Explore.speechQ) Explore.speechQ.length = 0;
      layer.style.display = 'none';
      return;
    }
    const Q = mode === 'biz' ? Sim.speechQ : (Explore.speechQ = Explore.speechQ || []);
    if (!Q.length && !UI.speech.length) return;   // 沒有人在說話：這一格不用量畫面
    const gx = (t) => (typeof Gender !== 'undefined' ? Gender.tx(t, 'npc') : t);
    layer.style.display = '';
    const W = cv.offsetWidth, H = cv.offsetHeight;
    layer.style.left = cv.offsetLeft + 'px'; layer.style.top = cv.offsetTop + 'px';
    layer.style.width = W + 'px'; layer.style.height = H + 'px';
    layer.style.fontSize = Math.max(10, Math.min(15, W / 34)) + 'px';
    const now = performance.now();
    while (Q.length) {
      const q = Q.shift(), stay = (q.pri >= 2 ? 3200 : 2600) + Math.max(0, Math.min(24, q.text.length - 14)) * 70;   // v207：字多的句子多留一會兒
      const same = UI.speech.find(s => s.m === q.m);
      if (same) { same.szW = 0; same.el.textContent = gx(q.text); same.until = now + stay; same.pri = q.pri; same.el.className = 'say' + (q.pri >= 2 ? ' big' : '') + (q.cls ? ' ' + q.cls : ''); continue; }
      if (UI.speech.length >= 4) {
        const low = UI.speech.filter(s => s.pri < q.pri).sort((a, b) => a.until - b.until)[0];
        if (!low) continue;
        low.el.remove(); UI.speech.splice(UI.speech.indexOf(low), 1);
      }
      const el = document.createElement('div');
      el.className = 'say' + (q.pri >= 2 ? ' big' : '') + (q.cls ? ' ' + q.cls : '');
      el.textContent = gx(q.text);
      layer.appendChild(el);
      UI.speech.push({ m: q.m, el, until: now + stay, pri: q.pri });
    }
    // v203：好幾個人同時說話，泡泡往上讓開，不疊在一起；營業時真的放不下，閒聊的那一句先藏著，等有位置再出來。也不蓋住右上角切換樓層的那排按鈕
    UI.speech.sort((a, b) => (b.pri || 0) - (a.pri || 0));   // 重要的先排位置
    const put = [], fs = UI.speech.length ? document.getElementById('view45') : null, fr = fs && fs.getClientRects().length ? fs.getBoundingClientRect() : null, lr = fr && layer.getBoundingClientRect();
    const bar = fr && { l: fr.left - lr.left - 2, r: fr.right - lr.left + 2, b: fr.bottom - lr.top + 3 };
    // v213（作者 2026-12-26）：客人、夥計頭上的符號（菜、驚嘆號、汗、音符……）也要讓開，說的話不蓋在上面。大小照 art-05 的 Sim.drawBubble：菜 20 格高、其他 10 格高，底邊在頭頂上 20 格
    const icH = (e) => (e.bubble ? (String(e.bubble).startsWith('dish:') ? 20 : 10) : 0), ics = [];
    if (mode === 'biz') for (const e of [...Sim.parties.flatMap(p => p.members), ...(Sim.workers || []), Sim.desk]) {
      const h = e ? icH(e) : 0;
      if (!h || (e.alpha != null && e.alpha <= 0.3) || (e.x >= SCENE.F2) !== !!(UI.floor2 && State.has2F())) continue;
      const X = e.x - (e.x >= SCENE.F2 ? SCENE.F2 : 0), T = Math.max(2, e.y - 20 - h);
      ics.push({ m: e, l: (X - h / 2 - 3) / 320 * W, r: (X + h / 2 + 3) / 320 * W, t: (T - 1) / 180 * H, b: (T + h + 1) / 180 * H });
    }
    UI.speech = UI.speech.filter(s => {
      const m = s.m;
      const gone = m.mon ? now - (m.t || 0) > 1600 : ((m.alpha != null && m.alpha <= 0.05) || (m.kind === 'worker' ? !(Sim.workers || []).includes(m) : !Sim.parties.includes(m.party)));   // v147：夥伴也會說話
      if (now > s.until || gone) { s.el.remove(); return false; }
      const f2 = !m.mon && m.x >= SCENE.F2;   // v20：二樓的人只在畫面切到二樓時冒泡泡
      s.el.style.display = f2 === !!(UI.floor2 && State.has2F()) ? '' : 'none';
      // v172（2026-12-21 品質審查）：靠畫面左右邊的人說話，泡泡會被畫面邊緣切掉一半（原本只夾在畫面寬度的一到九成，沒算泡泡自己的寬度）。
      //   改成照泡泡實際的寬、高夾在畫面裡；泡泡被推開時，底下的小尖角還是指著說話的人（--tail）
      const raw = (m.x - (f2 ? SCENE.F2 : 0)) / 320 * W;
      if (s.szW !== W && s.el.style.display !== 'none') { s.bw = s.el.offsetWidth || 0; s.bh = s.el.offsetHeight || 0; s.szW = s.bw ? W : 0; }   // 寬高只在換了字、畫面大小變了時量，不必每一格都量
      const bw = s.bw || 0, bh = s.bh || 0, hw = Math.min(W / 2, bw / 2 + 4);
      const x = Math.max(hw, Math.min(W - hw, raw));
      const top = bar && x + bw / 2 > bar.l && x - bw / 2 < bar.r ? Math.max(4, bar.b) : 4;
      let y = Math.max(bh + top, (m.y - (m.mon ? 0 : m.bubble ? 23 + icH(m) : 21)) / 180 * H);
      if (bw && s.el.style.display !== 'none') {
        const y0 = y, hit = (v) => put.find((p) => x - bw / 2 < p.r + 3 && x + bw / 2 > p.l - 3 && v - bh < p.b + 3 && v > p.t - 9);
        const hitI = (v) => ics.find((p) => p.m !== m && x - bw / 2 < p.r && x + bw / 2 > p.l && v - bh < p.b && v > p.t - 7);
        for (let k = 0, p; k < 8 && (p = hit(y) || hitI(y)); k++) y = p.t - 9;   // 9：上面那個泡泡的小尖角
        if (y - bh < top) y = y0;   // 上面沒有位置了，就留在原地
        s.dy = s.dy == null ? y - y0 : s.dy + ((y - y0) - s.dy) * 0.3;         // 慢慢讓開，不要一跳一跳的（v213：剛冒出來的那一格直接放到讓開的位置）
        s.off = mode === 'biz' && !(s.pri >= 2) && hit(y) ? now : s.off && now - s.off < 400 ? s.off : 0;
        s.el.style.visibility = s.off ? 'hidden' : '';
        if (!s.off) put.push({ l: x - bw / 2, r: x + bw / 2, t: y - bh, b: y });
        y = y0 + s.dy;
        // v213：上面沒有位置、還是蓋到符號的，那個符號先不畫，這句話說完就回來（sim.js 的 draw 看 icOff）
        if (!s.off) for (const p of ics) if (x - bw / 2 < p.r - 2 && x + bw / 2 > p.l + 2 && y - bh < p.b - 1 && y + 6 > p.t + 1) p.m.icOff = now;
      }
      const tail = Math.max(-(bw / 2 - 10), Math.min(bw / 2 - 10, raw - x));
      s.el.style.setProperty('--tail', (Number.isFinite(tail) ? Math.round(tail) : 0) + 'px');
      s.el.style.left = x + 'px'; s.el.style.top = y + 'px';
      s.el.classList.toggle('fade', s.until - now < 350);
      return true;
    });
  },

  // 依目前階段重畫畫面
  refreshView() {
    if (Game.phase === 'night') UI.renderNight();
    else if (Game.phase === 'prep') UI.renderPrep();
    else if (Game.phase === 'explore' && Explore.openAreas && !Explore.run) Explore.openAreas();
    UI.renderTop();
  },

  // ---------- 劇情分頁 ----------
  relTag(id) {
    if (!G || id === 'player') return '';
    if (G.partner === id) return '<span class="rel love">戀人</span>';
    if (G.family && G.family[id]) return `<span class="rel fam">${(ROMANCE[id] && ROMANCE[id].famTag) || '家人'}</span>`;
    if (G.confidant && G.confidant[id]) return '<span class="rel conf">知己</span>';
    return '';
  },
  tabStory() {
    const card = (q) => {
      const st = Story.questState(q);
      const cast = q.cast.map(id => `<img class="pt qcast ${G.companions[id] ? '' : 'unk'}" src="${portraitURL(LOOKS[id], 3)}" alt="" title="${G.companions[id] ? COMPANIONS[id].name : '？？？'}">`).join('');
      if (st === 'locked') return '';
      const res = q.result();
      const label = st === 'done' ? resultName(q, res) : st === 'fail' ? '未竟' : '進行中';
      // v139：錯過的步驟（Story.missed）打叉，不給提示
      const steps = typeof Veil !== 'undefined' && Veil.on(q) ? Veil.stepsHTML(q, st) : q.steps.filter(s => !s.show || s.show()).map(s => {
        const d = s.done(), m = !d && Story.missed(q, s);
        return `<li class="${d ? 'ok' : m ? 'miss' : ''}"><i>${d ? '✓' : m ? '✗' : '○'}</i>${Story.stepText(s)}${!d && !m && s.hint ? `<small>${Gender.tx(s.hint)}</small>` : ''}</li>`;
      }).join('');
      const info = q.info ? q.info() : '';
      return `<div class="quest ${q.kind} ${st}">
        <div class="q-head">${cast}<div class="q-title"><b>${q.name}</b><span class="q-st ${st} ${resultCls(q, res)}">${label}</span>${q.reward && q.kind !== 'side' ? `<small>獎勵：${q.reward}</small>` : ''}</div></div>
        <div class="sub">${Gender.tx(q.desc)}</div>
        ${info ? `<div class="q-info">${info}</div>` : ''}
        <ul class="q-steps">${steps}</ul>
        ${st === 'done' && q.endText && q.endText[res] ? `<div class="q-end">${Gender.tx(q.endText[res])}</div>` : ''}
      </div>`;
    };
    const rels = State.joined().filter(id => id !== 'player').map(id => {
      const c = G.companions[id];
      const stage = c.bonds >= 4 ? (UI.relTag(id) || '<span class="rel conf">知己</span>') : `<small>羈絆 ${Math.min(3, c.bonds)}/3</small>`;
      return `<div class="relrow"><img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt=""><b>${COMPANIONS[id].name}</b>${typeof Sex33 !== 'undefined' ? Sex33.tag(id) : ''}${UI.hearts(c.aff, c.affx || 0)}${stage}</div>`;
    }).join('');
    const left = Object.keys(G.left || {}).map(id => `<div class="relrow gone"><img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt=""><b>${COMPANIONS[id].name}</b><small>已離開客棧</small></div>`).join('');
    return `<div class="bx-entry"><button class="btn" data-act="bestiary">📖 圖鑑</button><small>已收集 ${typeof Dex128 !== 'undefined' ? Dex128.sum().have : 0}/${typeof Dex128 !== 'undefined' ? Dex128.sum().total : 0}</small><button class="btn" data-act="journal">📜 經營手札</button><small>這一輪做過的所有選擇${typeof Regret !== 'undefined' ? `・後悔寶物 ${RELIC_ORDER.map(id => `${RELICS[id].icon}×${Regret.count(id)}`).join(' ')}` : ''}</small>${typeof Endings !== 'undefined' ? `<button class="btn" data-act="gallery">🎞 結局畫廊</button><small>已解鎖 ${Endings.count()}/${Endings.total()} 種結局・好感 ${END_HEART_AFF} 以上的夥伴會有專屬結局</small>` : ''}</div>
      ${typeof Collect2 !== 'undefined' ? Collect2.html() : ''}
      <h3>主線</h3>${QUESTS.filter(q => q.kind === 'main').map(card).join('')}${UI.moreQuests('main')}
      <h3>支線</h3>${QUESTS.filter(q => q.kind === 'side').map(card).join('')}${UI.moreQuests('side')}
      <h3>感情線 <small>${G.partner ? `戀人：${COMPANIONS[G.partner].name}` : ''}</small></h3>
      <div class="rels">${rels}${left}</div>${typeof Love32 !== 'undefined' ? Love32.pairsHTML() : ''}`;
  },

  // v217：一串「名字 數字 單位」，換行只會換在「・」後面，不會把數字和單位拆開
  nb(L) { return L.filter(Boolean).map((t, i, a) => `<span class="nb183">${t}${i < a.length - 1 ? '・' : ''}</span>`).join('<wbr>'); },
  // v246：一段寫好的字（營業紀錄、手札）：數字和單位、名字和 ×幾個 黏在一起，換行的時候不會拆成「112」「文」兩行。回傳已經跳脫過的 HTML
  nu(t) {
    return String(t).split(/([^\s，。、：；（）「」『』・！？…～→＋]{0,8}×\d[\d,]*|(?:Lv\s|第\s)?[+−-]?\d[\d,.:]*(?:\s?[%％]|\s?[文個天次人級層份桌組晚位道塊張星種件條月](?:起開放)?)?)/).map((x, i) => (i % 2 && x.length > 1 ? `<span class="nb183">${U.esc(x)}</span>` : U.esc(x))).join('');
  },
  // v23：還沒開始的劇情只顯示數量
  moreQuests(kind) {
    // v123：三周目才有的支線（q.c3）在三周目以前不算
    const c3 = typeof Heaven !== 'undefined' ? Heaven.n() >= 3 : (G.cycle || 1) >= 3;
    const n = QUESTS.filter(q => q.kind === kind && (c3 || !q.c3) && Story.questState(q) === 'locked').length;
    return n ? `<p class="q-more">另外 ${n} 段故事還沒開始……</p>` : '';
  },

  // ---------- 說明 ----------
  // back：從設定視窗打開的，看完回到設定
  showHowTo(back) {
    UI.modal(`<div class="howto">
      <h2>遊戲說明</h2>
      <p>叔父出遠門一年，把「雲來客棧」交給了你。在他十二月初十回來以前，讓客棧名揚天下吧！</p>
      <h3>一天</h3>
      <ul>
        <li><b>早上</b>：排菜單、採買、排夥計、種田、外出採集、研發新菜、升級客棧。</li>
        <li><b>營業</b>：客人上門，夥計自動做菜上菜。</li>
        <li><b>夜晚</b>：和夥伴、住客聊天，或出門夜探祕境。忙完了就點「就寢」，直接到隔天早上。</li>
        <li>每個人連做五天就要休息一天，不然睡覺恢復的體力會越來越少。</li>
        <li>每天早上和晚上會自動存檔。想另外留一份，就點右上角的「存檔」。</li>
      </ul>
      <h3>夥伴</h3>
      <ul>
        <li>夥伴分四系：<b>經營系</b>顧店、<b>表演系</b>上台、<b>戰鬥系</b>夜探、<b>作物系</b>種田採集。</li>
        <li>品級分<b>布衣、英才、豪傑、傳說</b>。</li>
        <li>好感越高，越能聽到他們的故事。</li>
      </ul>
      <h3>劇情</h3>
      <ul>
        <li>主線會影響年底的結局，支線會帶來夥伴、寶物和菜譜。</li>
        <li>多和客人、夥伴聊天，留意傳聞。</li>
      </ul>
      <h3>夜探</h3>
      <ul>
        <li>戰鬥自動進行，打到一半也能換戰法。</li>
        <li>出門的人當晚只會回復一些體力。</li>
        <li>打不過就先回客棧，練一練、換好裝備再去。</li>
      </ul>
      <h3>結局與成就</h3>
      <p>一年後叔父回來，結局要看你這一年經營得怎麼樣。看過的結局和成就都記在「結局畫廊」。</p>
    </div>`, [{ text: '關閉' }], { wide: true, onClose: back });
  },
};

// ---------- 按鈕動作登記表 ----------
// 新功能要接 data-act 按鈕時，呼叫 UI.onAct(名稱, 處理函式)，不要再把 UI.act 包一層。
//   名稱：一個字串、字串陣列、正規表示式，或 null（每個動作都經過，例如點擊音效）。
//   處理函式收到 (a, ds, el, next)。不是自己要處理的情況就 return next()，交給比較早登記的那一個；
//   要先做事再交下去、或交下去之後再補做事，都可以。next(新名稱, 新ds) 可以換成別的動作再往下傳。
// 越晚登記的越先拿到；全部都不處理時才跑上面 UI 物件裡 act() 的 switch（UI.actBase）。
// 除錯：UI.whoHandles('名稱') 列出會經過哪些登記（由外到內）。
UI.actBase = UI.act;
UI.acts = [];
UI.onAct = function (names, fn, src) {
  let test = null;
  if (typeof names === 'string') test = (a) => a === names;
  else if (Array.isArray(names)) { const set = new Set(names); test = (a) => set.has(a); }
  else if (names instanceof RegExp) test = (a) => names.test(a);
  if (!src) { try { const m = String(new Error().stack).split('\n').slice(2, 3).join('').match(/js\/([\w.-]+\.js):(\d+)/); if (m) src = m[1] + ':' + m[2]; } catch (e) { Dbg.err(e); } }
  UI.acts.push({ names, test, fn, src: src || '?' });
};
// v200：連按兩下的第二下。第一下讓對話、視窗換了內容（或關掉），同一點就換成別的按鈕，第二下不算
//   （原本劇情最後一句多按一下，會把底下今日菜單的菜點掉；選項會被誤選；換裝備會穿成隔壁那件）
//   同一顆按鈕照常可以連點（翻對話、加減數量）。一直連按就一直不算，停 0.35 秒再按才算。用鍵盤按的（detail 是 0）不管
UI.tap = null;
UI.tapOf = function (e) {
  const el = e.target.closest('[data-act]'), m = document.getElementById('modal'), D = el ? el.dataset : null;
  return {
    t: e.timeStamp, x: e.clientX, y: e.clientY,
    view: [UI.dlg, UI.dlg ? UI.dlg.i : -1, m && m.classList.contains('show') ? UI.modalButtons : null, typeof Fanfare !== 'undefined' && Fanfare.cur || null],
    key: D ? Object.keys(D).filter((k) => k !== 'tip' && k !== 'why' && k !== 'lack').map((k) => D[k]).join('|') + (D.act === 'modalBtn' ? el.textContent : '') : e.target.tagName + '#' + e.target.id + '.' + e.target.className,
  };
};
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('click', (e) => {
  if (!e.detail || !e.target || !e.target.closest) return;
  const P = UI.tap, T = UI.tapOf(e);
  if (P && T.t - P.t < 350 && Math.abs(T.x - P.x) < 24 && Math.abs(T.y - P.y) < 24 && P.key !== T.key && T.view.some((v, i) => v !== P.view[i])) {
    P.t = T.t; UI.tapCut = true; e.preventDefault(); e.stopImmediatePropagation(); return;
  }
  UI.tap = T;
}, true);
// 買完馬上換成下一件（或下一級）的按鈕：連按兩下時，第二下不要把下一件也買了。el 有值才是真的有人按
UI.ONCE = ['buyScroll', 'buyTool', 'buyOnly', 'buyDecor', 'buildRoom', 'upgrade', 'skUp', 'forge130Up', 'forge111Go', 'forge131Go', 'forge234Go', 'buyWeapon', 'buyTrinket', 'buyArmor'];
UI.onceT = -1e9;
UI.act = function (a, ds, el) {
  if (el && UI.ONCE.includes(a)) {
    const e = typeof window !== 'undefined' ? window.event : null, t = e && e.timeStamp > 0 ? e.timeStamp : performance.now();   // 用按下去的時間：手機重畫慢，第二下會晚一點才輪到
    if (t - UI.onceT < 350) return;
    UI.onceT = t;
  }
  const list = UI.acts, self = this;
  let i = list.length;
  const next = function (a2, ds2, el2) {
    if (arguments.length) { a = a2; if (ds2 !== undefined) ds = ds2; if (el2 !== undefined) el = el2; }
    while (--i >= 0) { const h = list[i]; if (!h.test || h.test(a)) return h.fn.call(self, a, ds, el, next); }
    return UI.actBase.call(self, a, ds, el);
  };
  return next();
};
UI.whoHandles = function (a) {
  const out = UI.acts.filter(h => !h.test || h.test(a)).reverse().map(h => h.src + (h.test ? '' : '（每個動作）'));
  out.push('ui.js UI.actBase');
  return out;
};
