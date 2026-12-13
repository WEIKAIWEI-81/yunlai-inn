// ============================================================
//  v25 ops：經營介面與手機版
//  ・Fanfare：置中的華麗提示框（學會新招式／新菜／得到兵器、法寶…），會排隊
//  ・Ops：位置安排板（頭像＋姓名＋體力，後點的人擠掉最早排進去的）、客房小窗、
//         住客的任務標示（Ops.markers）、體力越低手腳越慢、工作中的靈光一閃、
//         手機版（訊息疊在遊戲畫面內、夥計位置小圖示列、重要按鈕在上方）、頭像說明
//  （載入順序：… v25battle → v25ops → v25party → …；介面的包裝放在 window load）
// ============================================================

const OPS_JOB_COLOR = { cook: '#c8503a', waiter: '#3a8ac8', desk: '#c8a030', cleaner: '#7a8a5a', farm: '#4a9a4a', perform: '#b05ac8', rest: '#8a8478' };
const OPS_JOB_ATTR = { cook: 'cook', waiter: 'speed', desk: 'charm', cleaner: 'str', farm: 'str', perform: 'art' };
const OPS_ROOMS_PER_PAGE = 4;
const OPS_FAT = { full: 0.6, min: 0.4 };                  // 體力 60% 以上手腳不受影響；往下線性變慢，體力歸零時只剩 40%（−60%）
const OPS_SPARK = { p: 0.1, n: [1, 2] };                   // 工作時 10% 機率靈光一閃：對應能力 +1～2（畫面上是 +10～20）

// ---------- 特別的提示框 ----------
const Fanfare = {
  q: [], cur: null, seen: {}, mute: 0,
  KIND: {
    skill: { label: '習得新招式', icon: '⚔' }, dish: { label: '學會新菜', icon: '🍲' }, gear: { label: '獲得裝備', icon: '🗡' },
    relic: { label: '獲得法寶', icon: '✦' }, quest: { label: '任務', icon: '📜' },
  },
  dom() { return typeof document !== 'undefined' && !(typeof Explore !== 'undefined' && Explore.headless); },
  // 遊戲進行中才跳（標題、讀檔、繼承時不跳）
  live() { return Fanfare.dom() && !Fanfare.mute && typeof G !== 'undefined' && !!G && typeof Game !== 'undefined' && !!Game.phase && Game.phase !== 'title' && Game.phase !== 'ending'; },
  // o：{ kind, title, name, sub, desc, who, icon, rid, key }
  show(o, onClose) {
    if (!Fanfare.dom()) { onClose && onClose(); return; }
    o = Object.assign({ kind: 'quest' }, o || {});
    Fanfare.q.push({ o, onClose });
    if (!Fanfare.cur && !Fanfare._t) Fanfare._t = setTimeout(() => { Fanfare._t = null; Fanfare.pump(); }, 0);
  },
  // 同一件事（同一招、同一道菜）一場遊戲只跳一次
  once(key, o, onClose) {
    const k = `${(typeof G !== 'undefined' && G && (G.cycle || 1)) || 0}:${key}`;
    if (Fanfare.seen[k]) { onClose && onClose(); return; }
    Fanfare.seen[k] = 1;
    Fanfare.show(o, onClose);
  },
  skill(id, s) {
    if (!s || !Fanfare.live()) return;
    const who = typeof State !== 'undefined' && G.companions[id] ? State.name(id) : '';
    Fanfare.once(`sk:${id}:${s.name}`, { kind: 'skill', who: id, title: `${who} 習得新招式`, name: s.name, icon: s.kind === 'active' ? '⚔' : '◆',
      sub: `${s.kind === 'active' ? '主動招式' : '被動心法'}${id === 'player' ? '・到「夥計」頁的少掌櫃卡片按「切換技能」帶上' : ''}`, desc: s.desc || '' });
  },
  dish(rid) {
    const r = typeof RECIPE !== 'undefined' && RECIPE[rid];
    if (!r || !Fanfare.live()) return;
    Fanfare.once(`dish:${rid}`, { kind: 'dish', rid, title: '學會新菜', name: r.name,
      sub: `${r.cuisine}・${r.cat}・${'★'.repeat(r.tier)}　售價 ${r.price} 文`,
      desc: `${(r.tags || []).join('、')}口味。用料：${Object.keys(r.ing).map(k => INGREDIENTS[k].name + (r.ing[k] > 1 ? '×' + r.ing[k] : '')).join('、')}` });
  },
  pump() {
    if (Fanfare.cur || !Fanfare.q.length) return;
    // 對話還在進行就等它說完，免得蓋住台詞
    if (typeof UI !== 'undefined' && UI.dlg) { Fanfare._t = setTimeout(() => { Fanfare._t = null; Fanfare.pump(); }, 250); return; }
    const it = Fanfare.cur = Fanfare.q.shift(), o = it.o, K = Fanfare.KIND[o.kind] || Fanfare.KIND.quest;
    let root = document.getElementById('fanfare');
    if (!root) { root = document.createElement('div'); root.id = 'fanfare'; document.body.appendChild(root); root.addEventListener('click', (e) => { e.stopPropagation(); Fanfare.close(); }); }
    const esc = (t) => (typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(String(t || ''), 'narr') : String(t || ''));
    let icon = o.icon || K.icon;
    if (o.rid && typeof iconImg === 'function') icon = iconImg(o.rid, 56);
    const pt = o.who && typeof LOOKS !== 'undefined' && LOOKS[o.who] && typeof portraitURL === 'function' ? `<img class="ff-pt" src="${portraitURL(LOOKS[o.who], 6)}" alt="">` : '';
    root.className = 'show ff-' + o.kind;
    root.innerHTML = `<div class="ff-rays"></div><div class="ff-card">
      <div class="ff-label">${esc(o.title || K.label)}</div>
      <div class="ff-mid">${pt}<span class="ff-icon">${icon}</span></div>
      <div class="ff-name">${U.esc(esc(o.name))}</div>
      ${o.sub ? `<div class="ff-sub">${U.esc(esc(o.sub))}</div>` : ''}
      ${o.desc ? `<div class="ff-desc">${U.esc(esc(o.desc)).replace(/&lt;br\s*\/?&gt;/g, '<br>')}</div>` : ''}
      <div class="ff-more">${Fanfare.q.length ? `還有 ${Fanfare.q.length} 則 ▶` : '點一下繼續'}</div></div>`;
    if (typeof Synth !== 'undefined' && Synth.sfx) { try { Synth.sfx(o.kind === 'skill' ? 'skill_learn' : o.kind === 'dish' ? 'dish_learn' : 'achv'); } catch (e) { } }
    Fanfare.openAt = Date.now();
  },
  close() {
    const it = Fanfare.cur;
    if (!it || Date.now() - (Fanfare.openAt || 0) < 350) return;   // 剛跳出來的瞬間不吃點擊，免得被上一個動作順手點掉
    Fanfare.cur = null;
    const root = document.getElementById('fanfare');
    if (root) { root.className = ''; root.innerHTML = ''; }
    try { it.onClose && it.onClose(); } finally { Fanfare.pump(); }
  },
};

// ---------- 經營面的小工具 ----------
const Ops = {
  markers: [],          // fn(l) → 字串（原因）或 true：這位住客跟進行中的主線／支線有關
  roomPage: 0,
  // —— 體力與手腳（需求 16） ——
  staPct(id) { const c = G.companions[id]; return c ? U.clamp(c.stamina / Math.max(1, State.maxSta(id)), 0, 1) : 0; },
  fatigue(id) { const p = Ops.staPct(id); return p >= OPS_FAT.full ? 1 : OPS_FAT.min + (1 - OPS_FAT.min) * (p / OPS_FAT.full); },
  // —— 住客的任務標示（需求 12） ——
  _mk: {},
  lodgerMark(l) {
    if (!l) return '';
    const key = (l.id != null ? l.id : l.name) + ':' + (typeof G !== 'undefined' && G ? G.day : 0) + ':' + (l.talks || 0);
    if (Ops._mk.k !== (G && G.day)) Ops._mk = { k: G && G.day };
    if (key in Ops._mk) return Ops._mk[key];
    let why = '';
    try {
      if (l.quest || l.mark) why = typeof (l.quest || l.mark) === 'string' ? (l.quest || l.mark) : '似乎有話想說';
      for (const fn of Ops.markers) { if (why) break; const r = fn(l); if (r) why = r === true ? '似乎有話想說' : String(r); }
      if (!why && typeof LODGER_EVENTS !== 'undefined') {
        const done = l.events || [], x = State.lodgerCtx(l);
        if (LODGER_EVENTS.some(e => e.quest && (!e.types || e.types.includes(l.type)) && !done.includes(e.id) && (!e.cond || e.cond(x)))) why = '身上似乎帶著一樁事';
      }
    } catch (e) { why = ''; }
    return (Ops._mk[key] = why);
  },
  markName(l) { const w = Ops.lodgerMark(l); return w ? `<b class="lq-name" title="${U.esc(w)}">✦ ${U.esc(l.name)}</b>` : `<b>${U.esc(l.name)}</b>`; },
  // —— 頭像說明（需求 44） ——
  tip(id) {
    if (typeof Roster !== 'undefined' && Roster.tip) { try { const t = Roster.tip(id); if (t) return t; } catch (e) { } }
    const d = COMPANIONS[id]; if (!d) return '';
    const name = id === 'player' ? G.playerName : d.name;
    return `<b>${U.esc(name)}</b>　<small>${U.esc(d.title || '')}</small>${typeof Roster !== 'undefined' && Roster.badge ? Roster.badge(id) : ''}<p>${U.esc(typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(d.bio || '', 'narr') : (d.bio || ''))}</p>${(d.likes || []).length ? `<small>愛吃：${d.likes.join('、')}</small>` : ''}`;
  },
  pt(id, scale, cls) { return `<img class="pt ${cls || ''}" src="${portraitURL(LOOKS[id], scale)}" alt="" data-mate="${id}">`; },
  showTip(el) {
    const id = el && el.dataset.mate; if (!id || !G || !COMPANIONS[id]) return;
    let t = document.getElementById('ops-tip');
    if (!t) { t = document.createElement('div'); t.id = 'ops-tip'; document.body.appendChild(t); }
    t.innerHTML = Ops.tip(id); t.dataset.for = id; t.classList.add('show');
    const r = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    const w = Math.min(300, W - 16); t.style.width = w + 'px';
    let x = r.right + 8; if (x + w > W - 8) x = Math.max(8, r.left - w - 8); if (x < 8 || r.left - w - 8 < 0 && r.right + 8 + w > W - 8) x = Math.max(8, Math.min(W - w - 8, r.left));
    t.style.left = x + 'px';
    const h = t.offsetHeight; let y = x === Math.max(8, Math.min(W - w - 8, r.left)) && (r.right + 8 + w > W - 8) ? r.bottom + 6 : r.top;
    if (y + h > H - 8) y = Math.max(8, H - h - 8);
    t.style.top = y + 'px';
  },
  hideTip() { const t = typeof document !== 'undefined' && document.getElementById('ops-tip'); if (t) t.classList.remove('show'); },

  // —— 位置安排板（需求 8、9） ——
  jobs() {
    return JOB_ORDER.filter(j => j !== 'rest' && JOBS[j] && (j !== 'perform' || (typeof Stage !== 'undefined' && State.jobMax('perform') > 0 && State.joined().some(x => Stage.can(x)))));
  },
  canDo(id, job) { return job !== 'perform' || (typeof Stage !== 'undefined' && Stage.can(id)); },
  occupants(job) { return State.joined().filter(id => State.available(id) && G.companions[id].job === job).sort((a, b) => (G.companions[a].jobAt || 0) - (G.companions[b].jobAt || 0)); },
  slotsOf(job) { const m = State.jobMax(job); return m > 9 ? Math.max(2, Ops.occupants(job).length + 1) : m; },
  stamp(id) { G.jobSeq = (G.jobSeq || 0) + 1; G.companions[id].jobAt = G.jobSeq; },
  // 排進職位；名額滿了就把最早排進去的人擠去休息（replace：指定要換掉的人）。回傳被擠掉的人或 null
  forceJob(id, job, replace) {
    const c = G.companions[id];
    if (!c || !State.available(id) || !JOBS[job] || !Ops.canDo(id, job)) return false;
    if (job === 'rest') { c.job = 'rest'; return null; }
    if (c.job === job) { return null; }
    let out = null;
    const occ = Ops.occupants(job);
    if (replace && occ.includes(replace)) out = replace;
    else if (occ.length >= State.jobMax(job)) out = occ[0];
    if (out) G.companions[out].job = 'rest';
    c.job = job; Ops.stamp(id);
    return out;
  },
  slotHTML(job, i, id) {
    const col = OPS_JOB_COLOR[job] || '#888';
    if (!id) return `<button class="ops-slot empty" style="--jc:${col}" data-act="opsSlot" data-job="${job}" data-i="${i}" title="點一下選人"><span class="os-plus">＋</span><small>空位</small></button>`;
    const c = G.companions[id], p = Ops.staPct(id);
    return `<button class="ops-slot" style="--jc:${col}" data-act="opsSlot" data-job="${job}" data-i="${i}" title="${U.esc(State.name(id))}：體力 ${Math.round(c.stamina)}/${State.maxSta(id)}${Ops.fatigue(id) < 1 ? `（太累，手腳慢 ${Math.round((1 - Ops.fatigue(id)) * 100)}%）` : ''}・點一下換人">
      ${Ops.pt(id, 3)}<b>${U.esc(State.name(id))}</b>${UI.bar(c.stamina, State.maxSta(id), p < 0.4 ? 'red' : 'green')}</button>`;
  },
  boardHTML() {
    const rows = Ops.jobs().map(j => {
      const occ = Ops.occupants(j), n = Math.max(Ops.slotsOf(j), occ.length);
      const cells = Array.from({ length: n }, (_, i) => Ops.slotHTML(j, i, occ[i])).join('');
      return `<div class="ops-row"><span class="ops-job" style="--jc:${OPS_JOB_COLOR[j]}"><b>${JOBS[j].name}</b><small>${occ.length}/${State.jobMax(j) > 9 ? '∞' : State.jobMax(j)}</small></span><div class="ops-slots">${cells}</div></div>`;
    }).join('');
    const rest = State.joined().filter(id => State.available(id) && G.companions[id].job === 'rest');
    const away = State.joined().filter(id => !State.available(id));
    const chip = (id, off) => { const c = G.companions[id]; return `<button class="ops-chip ${off ? 'off' : ''}" data-act="opsMate" data-id="${id}" ${off ? 'disabled' : ''} title="${U.esc(State.name(id))}${off ? '（外出中）' : '：點一下排工作'}">${Ops.pt(id, 2)}<b>${U.esc(State.name(id))}</b>${UI.bar(c.stamina, State.maxSta(id), Ops.staPct(id) < 0.4 ? 'red' : 'green')}</button>`; };
    return `<div class="ops-board">${rows}
      <div class="ops-row rest"><span class="ops-job" style="--jc:${OPS_JOB_COLOR.rest}"><b>休息</b><small>${rest.length}</small></span><div class="ops-slots">${rest.map(id => chip(id)).join('') || '<small class="ops-none">沒有人在休息</small>'}${away.map(id => chip(id, true)).join('')}</div></div></div>`;
  },
  // 點格子：選誰來
  pickFor(job, i) {
    const occ = Ops.occupants(job), cur = occ[i] || null, attr = OPS_JOB_ATTR[job];
    const ids = State.joined().filter(id => State.available(id) && Ops.canDo(id, job));
    const val = (id) => (State.effAttr(id, job)[attr] || 0);
    ids.sort((a, b) => val(b) * Ops.fatigue(b) - val(a) * Ops.fatigue(a));
    const full = occ.length >= State.jobMax(job);
    const rows = ids.map(id => {
      const c = G.companions[id], here = c.job === job;
      return `<button class="chef-card ops-pick ${id === cur ? 'on' : ''}" data-act="opsAssign" data-id="${id}" data-job="${job}" data-rep="${cur || ''}">${Ops.pt(id, 4)}<div><b>${U.esc(State.name(id))}</b> <span class="lv">Lv ${State.lv(id)}</span>
        <div class="sub">${ATTRS[attr] || ''} <b>${Math.round(val(id) * 10)}</b>・目前：${JOBS[c.job].name}${here && id !== cur ? '（已在這個職位）' : ''}</div>
        <div class="sub">體力 ${UI.bar(c.stamina, State.maxSta(id), Ops.staPct(id) < 0.4 ? 'red' : 'green')} ${Math.round(c.stamina)}${Ops.fatigue(id) < 1 ? `<span class="red">　手腳慢 ${Math.round((1 - Ops.fatigue(id)) * 100)}%</span>` : ''}</div></div></button>`;
    }).join('');
    const hint = cur ? `選一個人換下${U.esc(State.name(cur))}。` : full ? `名額已滿：新排進來的人會把最早排進去的${U.esc(State.name(occ[0]))}擠去休息。` : '選一個人排進這個位置。';
    const btns = [{ text: '返回', fn: () => Ops.afterAssign() }];
    if (cur) btns.unshift({ text: `讓${State.name(cur)}休息`, fn: () => { G.companions[cur].job = 'rest'; Ops.afterAssign(); } });
    UI.modal(`<h2>${JOBS[job].name}・第 ${i + 1} 格</h2><p class="hint">${JOBS[job].desc}。${hint}</p><div class="chef-list">${rows || '<p class="hint">沒有能排的人</p>'}</div>`, btns, { wide: true });
  },
  // 點一個人：排去哪
  pickJob(id) {
    const c = G.companions[id]; if (!c || !State.available(id)) return;
    const jobs = [...Ops.jobs().filter(j => Ops.canDo(id, j)), 'rest'];
    const rows = jobs.map(j => {
      const occ = j === 'rest' ? [] : Ops.occupants(j), full = j !== 'rest' && c.job !== j && occ.length >= State.jobMax(j), attr = OPS_JOB_ATTR[j];
      return `<button class="chef-card ops-pick ${c.job === j ? 'on' : ''}" data-act="opsAssign" data-id="${id}" data-job="${j}"><span class="ops-dot" style="background:${OPS_JOB_COLOR[j]}"></span><div><b>${JOBS[j].name}</b>
        <div class="sub">${JOBS[j].desc}${attr ? `・${ATTRS[attr]} ${Math.round((State.effAttr(id, j)[attr] || 0) * 10)}` : ''}</div>${full ? `<div class="sub red">名額已滿：會把${U.esc(State.name(occ[0]))}擠去休息</div>` : ''}</div></button>`;
    }).join('');
    UI.modal(`<h2>${U.esc(State.name(id))}今天做什麼？</h2><p class="hint">體力 ${Math.round(c.stamina)}/${State.maxSta(id)}${Ops.fatigue(id) < 1 ? `，太累了，手腳會慢 ${Math.round((1 - Ops.fatigue(id)) * 100)}%` : ''}。</p><div class="chef-list">${rows}</div>`, [{ text: '返回', fn: () => Ops.afterAssign() }], {});
  },
  assign(id, job, rep) {
    const out = Ops.forceJob(id, job, rep || null);
    if (out === false) { UI.toast('排不進去', 'bad'); return; }
    if (out) UI.toast(`${State.name(id)}頂上「${JOBS[job].name}」，${State.name(out)}改去休息`);
    Ops.afterAssign();
  },
  afterAssign() {
    UI.closeModal();
    if (Ops.inModal) Ops.openBoard();
    if (Game.phase === 'prep') { UI.renderTabBody(); Game.refreshIdle(); UI.renderFeedPrep(); }
    Ops.refresh();
  },
  openBoard() {
    Ops.inModal = true;
    UI.modal(`<h2>位置安排</h2><p class="hint">點格子換人、點休息的人排工作。名額滿了，後排進來的人會擠掉最早排的。</p>${Ops.boardHTML()}`,
      [{ text: '自動安排', fn: () => { UI.autoJobs(); Ops.openBoard(); }, keep: true }, { text: '完成', cls: 'primary' }], { wide: true, onClose: () => { Ops.inModal = false; } });
  },

  // —— 自動安排的排序（需求 7）：能力 × 手腳快慢，體力高的優先；太累的先讓他休息 ——
  autoScore(id, attr) { const p = Ops.staPct(id); return (G.companions[id].attr[attr] || 0) * Ops.fatigue(id) * (p < 0.4 ? 0.6 : 1) + p * 12; },
  autoPool(ids) {
    const ok = ids.filter(id => Ops.staPct(id) >= 0.25);
    return ok.sort((a, b) => Ops.staPct(b) - Ops.staPct(a));
  },

  // —— 研發：點傳聞亮顯需要的食材（需求 4） ——
  rumorHTML() {
    if (!G.rumors.length) return '';
    const sel = UI.rumorSel && G.rumors.some(r => r.rid === UI.rumorSel) ? UI.rumorSel : (UI.rumorSel = null);
    const li = G.rumors.map(r => `<li class="rumor-li ${sel === r.rid ? 'on' : ''}" data-act="rumorSel" data-id="${r.rid}">${U.esc(typeof Rumor32 !== 'undefined' ? Rumor32.listText(r) : r.text)}</li>`).join('');
    let need = '';
    if (sel && RECIPE[sel]) {
      const ks = Ops.rumorNeed(), lack = ks.filter(k => (G.stock[k] || 0) < 1), unk = Object.keys(RECIPE[sel].ing).length - ks.length;   // v32：只看得到打聽到的那幾樣
      need = `<div class="rumor-need"><span>要用：</span>${ks.map(k => `<span class="rn ${(G.stock[k] || 0) < 1 ? 'lack' : 'ok'}">${iconImg(k, 20)}${INGREDIENTS[k].name}<small>${(G.stock[k] || 0) < 1 ? '不夠' : '有 ' + G.stock[k]}</small></span>`).join('')}${'<span class="rn unk">???</span>'.repeat(Math.max(0, unk))}
        <button class="btn sm ${lack.length ? '' : 'primary'}" data-act="rumorFill" ${ks.length > lack.length ? '' : 'disabled'}>${lack.length ? '把有的放進鍋裡' : '全部放進鍋裡'}</button>${lack.length ? `<button class="btn sm" data-act="rumorBuy">購買不足的材料</button>` : ''}</div>`;
    }
    return `<h3>聽來的傳聞</h3><ul class="rumors pick">${li}</ul>${need}`;
  },
  rumorNeed() {
    const r = UI.rumorSel && RECIPE[UI.rumorSel]; if (!r) return [];
    const ru = G.rumors.find(x => x.rid === UI.rumorSel);
    return ru && typeof Rumor32 !== 'undefined' ? Rumor32.known(ru) : Object.keys(r.ing);
  },

  // —— 藥鋪（需求 6）：跟行商一樣的貨架 ——
  potionKeys() {
    const order = typeof POTION_ORDER !== 'undefined' ? POTION_ORDER : [];
    return [...order, ...Object.keys(POTIONS).filter(k => !order.includes(k))].filter(k => POTIONS[k] && POTIONS[k].price);
  },
  potionShopHTML() {
    const rows = Ops.potionKeys().map(k => {
      const p = POTIONS[k], have = (G.potions && G.potions[k]) || 0;
      return `<div class="shop-item potion-item">${UI.potionIcon(k)}<div><b>${p.qi ? '回氣' : p.sta ? '體力' : '傷藥'}・${p.name}</b>${typeof Tier !== 'undefined' && Tier.potionBadge ? Tier.potionBadge(k) : ''}<small>${p.desc}・持有 ${have}</small></div>
        <span class="shop-buys">${[1, 3].map(n => `<button class="btn sm" data-act="buyPotion" data-id="${k}" data-n="${n}" ${G.money < p.price * n ? 'disabled' : ''}>${n > 1 ? `×${n}　` : ''}${p.price * n} 文</button>`).join('')}</span></div>`;
    }).join('');
    return `<h3 title="夜探、比武時，生命或真氣低於設定比例會自動服用">藥鋪</h3><div class="shop-list">${rows}</div>`;
  },

  // —— 客房小窗（需求 38） ——
  roomsHTML() {
    if (!G || !G.rooms) return '';
    const R = G.rooms, n = R.length, pages = Math.max(1, Math.ceil(n / OPS_ROOMS_PER_PAGE));
    Ops.roomPage = U.clamp(Ops.roomPage, 0, pages - 1);
    const from = Ops.roomPage * OPS_ROOMS_PER_PAGE;
    const cell = (r, i) => {
      const no = `<i class="rm-no">${i + 1}</i>`;
      if (typeof r.occ === 'string' && r.occ.startsWith('L:')) {
        const id = r.occ.slice(2), d = COMPANIONS[id];
        const nm = d ? (typeof Mask !== 'undefined' ? Mask.t(d.name) : d.name) : '貴客';
        return `<div class="rm mark" title="一位不尋常的客人">${no}${d && LOOKS[id] ? `<img class="pt" src="${portraitURL(LOOKS[id], 2)}" alt="">` : ''}<span><b class="lq-name">✦ ${U.esc(nm)}</b><small>來訪</small></span></div>`;
      }
      const l = r.occ != null ? G.lodgers.find(x => x.id === r.occ) : null;
      if (l) {
        const mk = Ops.lodgerMark(l);
        return `<div class="rm ${mk ? 'mark' : ''} ${l.checkout ? 'out' : ''}" title="${U.esc(l.name)}・${l.size} 人・心情 ${Math.round(l.sat)}${mk ? '・' + U.esc(mk) : ''}">${no}<img class="pt" src="${portraitURL(l.look, 2)}" alt=""><span>${mk ? `<b class="lq-name">✦ ${U.esc(l.name)}</b>` : `<b>${U.esc(l.name)}</b>`}<small>${l.checkout ? '今天退房' : `還住 ${l.nights} 晚`}${l.talked ? '・聊過' : ''}</small></span></div>`;
      }
      if (r.hold) return `<div class="rm hold">${no}<span><b>已訂下</b><small>留給貴客</small></span></div>`;
      if (r.dirty) return `<div class="rm dirty">${no}<span><b>待打掃</b><small>掃完才能住</small></span></div>`;
      return `<div class="rm free">${no}<span><b>空房</b><small>　</small></span></div>`;
    };
    const st = State.roomStatus();
    return `<div class="rm-head"><b>客房</b><small>住 ${st.occ}/${st.total}${st.dirty ? `・<span class="red">待掃 ${st.dirty}</span>` : ''}</small>
      ${pages > 1 ? `<span class="rm-nav"><button class="rm-btn" data-act="roomPage" data-d="-1" ${Ops.roomPage <= 0 ? 'disabled' : ''}>◀</button><i>${Ops.roomPage + 1}/${pages}</i><button class="rm-btn" data-act="roomPage" data-d="1" ${Ops.roomPage >= pages - 1 ? 'disabled' : ''}>▶</button></span>` : ''}</div>
      <div class="rm-list">${R.slice(from, from + OPS_ROOMS_PER_PAGE).map((r, i) => cell(r, from + i).replace('<div class="rm', `<div data-ri="${from + i}" class="rm`)).join('')}</div>`;
  },
  // —— 手機：疊在遊戲畫面裡的夥計位置小圖示列 ——
  stripHTML() {
    if (!G) return '';
    const biz = Game.phase === 'business' && typeof Sim !== 'undefined' && Sim.workers;
    const ids = State.joined().filter(id => State.available(id) && G.companions[id].job !== 'rest');
    const order = Ops.jobs();
    ids.sort((a, b) => order.indexOf(G.companions[a].job) - order.indexOf(G.companions[b].job));
    const rest = State.joined().filter(id => State.available(id) && G.companions[id].job === 'rest').length;
    const dots = ids.map(id => {
      const c = G.companions[id], w = biz ? Sim.workers.find(x => x.id === id) : null, busy = w && w.task && w.task.type !== 'home';
      return `<span class="st-dot ${busy ? 'busy' : ''} ${Ops.staPct(id) < 0.4 ? 'tired' : ''}" style="--jc:${OPS_JOB_COLOR[c.job] || '#888'}" title="${U.esc(State.name(id))}・${JOBS[c.job].name}"><img src="${portraitURL(LOOKS[id], 2)}" alt=""><i>${JOBS[c.job].name[0]}</i></span>`;
    }).join('');
    return `${dots}${rest ? `<span class="st-rest">休 ${rest}</span>` : ''}${State.staffShort() ? `<span class="st-warn">缺 ${State.staffShort()}</span>` : ''}`;
  },
  bizStaffModal() {
    const el = document.getElementById('biz-staff');
    UI.modal(`<h2>夥計在忙什麼</h2><div class="biz-staff ops-bizlist">${el ? el.innerHTML : ''}</div>`, [{ text: '關閉', cls: 'primary' }], {});
  },
  ensureDom() {
    if (typeof document === 'undefined') return false;
    const wrap = document.getElementById('stage-wrap'); if (!wrap) return false;
    if (!document.getElementById('ops-strip')) { const s = document.createElement('div'); s.id = 'ops-strip'; s.dataset.act = 'opsStrip'; wrap.appendChild(s); }
    if (!document.getElementById('rooms-strip')) { const r = document.createElement('div'); r.id = 'rooms-strip'; wrap.insertAdjacentElement('afterend', r); }
    return true;
  },
  refresh() {
    if (!Ops.ensureDom() || typeof Game === 'undefined') return;
    const ph = Game.phase, on = !!G && (ph === 'prep' || ph === 'business' || ph === 'evening' || ph === 'night');
    const rs = document.getElementById('rooms-strip'), st = document.getElementById('ops-strip');
    const rh = on ? Ops.roomsHTML() : '';
    if (rs._h !== rh) { rs.innerHTML = rh; rs._h = rh; }
    rs.style.display = on ? '' : 'none';
    const sh = on && (ph === 'prep' || ph === 'business') ? Ops.stripHTML() : '';
    if (st._h !== sh) { st.innerHTML = sh; st._h = sh; }
    st.style.display = sh ? '' : 'none';
  },
  // —— 手機版：把訊息欄搬進遊戲畫面 ——
  MQ: '(max-width: 760px) and (orientation: portrait), (max-width: 600px)',
  layout() {
    if (typeof document === 'undefined' || !window.matchMedia) return;
    const m = window.matchMedia(Ops.MQ).matches;
    const feed = document.getElementById('feed'), wrap = document.getElementById('stage-wrap'), col = document.getElementById('stage-col');
    if (!feed || !wrap || !col) return;
    document.body.classList.toggle('ops-m', m);
    if (m && feed.parentNode !== wrap) wrap.appendChild(feed);
    else if (!m && feed.parentNode !== col) { col.appendChild(feed); feed.classList.remove('open'); }
    Ops.ensureDom();
  },
};

// ---------- 掛到既有系統上 ----------
(function () {
  if (typeof State === 'undefined') return;
  // 體力越低手腳越慢（取代原本 <20 / <40 的兩段式）
  State.fatigue = function (id) { return Ops.fatigue(id); };

  // 學會新菜
  const learn0 = State.learn;
  State.learn = function (rid) {
    const ok = learn0.apply(this, arguments);
    if (ok) Fanfare.dish(rid);
    return ok;
  };

  // 工作中的靈光一閃（需求 41）：掌櫃→口才、跑堂→身法、掌勺→廚藝、雜役／農活→體魄、表演→才藝
  const aw0 = State.applyWork;
  State.applyWork = function () {
    const jobs = {};
    for (const id of State.joined()) if (State.available(id)) jobs[id] = G.companions[id].job;
    const out = aw0.apply(this, arguments);
    Ops.sparks = [];
    for (const id in jobs) {
      const k = OPS_JOB_ATTR[jobs[id]], c = G.companions[id];
      if (!k || !c || c.attr[k] == null || Math.random() >= OPS_SPARK.p) continue;
      const cap = typeof Caps !== 'undefined' ? Caps.attrMax(id, k) : 100;
      const n = Math.min(U.randInt(OPS_SPARK.n[0], OPS_SPARK.n[1]), Math.floor(cap - c.attr[k]));
      if (n <= 0) continue;
      c.attr[k] = Math.min(cap, c.attr[k] + n);
      Ops.sparks.push({ id, k, n, job: jobs[id] });
    }
    if (Ops.sparks.length && Fanfare.dom() && typeof UI !== 'undefined' && UI.toast) {
      const list = Ops.sparks;
      setTimeout(() => { for (const s of list) UI.toast(`✦ ${State.name(s.id)}${JOBS[s.job].name}時靈光一閃：${ATTRS[s.k]} +${s.n * 10}`, 'good'); }, 400);
    }
    return out;
  };

  // 學會新招式：所有來源（升級、好感、劇情、探索）最後都會經過 Skills.fresh／playerNew
  if (typeof Skills !== 'undefined') {
    const fr0 = Skills.fresh;
    Skills.fresh = function (id) {
      const first = !G || !G.skSeen || !G.skSeen[id];   // 剛加入的人原本就會的招式不算「新學會」
      const out = fr0.apply(this, arguments);
      if (!first) for (const s of out) Fanfare.skill(id, s);
      return out;
    };
    const pn0 = Skills.playerNew;
    Skills.playerNew = function () {
      const first = !G || !G.pskillSeen;
      const out = pn0.apply(this, arguments);
      if (!first) for (const s of out) Fanfare.skill('player', s);
      return out;
    };
    const na0 = Skills.newAt;
    Skills.newAt = function (id) {
      const out = na0.apply(this, arguments);
      if (id === 'player') for (const s of out) { Fanfare.skill('player', s); if (G) { G.pskillSeen = G.pskillSeen || {}; for (const k in PLAYER_SKILLS) if (PLAYER_SKILLS[k] === s) G.pskillSeen[k] = true; } }
      return out;
    };
  }

  // 探索記錄：還沒加入的隊友名字遮起來（需求 31）
  if (typeof Explore !== 'undefined' && typeof Mask !== 'undefined') {
    const lg0 = Explore.log;
    Explore.log = function (text, cls) { return lg0.call(this, Explore.run && !Explore.run.arena && !/加入了/.test(text) ? Mask.t(text) : text, cls); };
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  const inExplore = () => typeof Explore !== 'undefined' && Explore.run && !Explore.run.arena && typeof Mask !== 'undefined';

  UI.onAct(['opsSlot', 'opsMate', 'opsAssign', 'opsStrip', 'opsBoard', 'roomPage', 'rumorSel', 'rumorFill', 'setJob', 'autoJobs', 'setFloor', 'sendExp', 'buildRoom', 'upgrade'], function (a, ds, el, next) {
    switch (a) {
      case 'opsSlot': Ops.pickFor(ds.job, +ds.i); return;
      case 'opsMate': Ops.pickJob(ds.id); return;
      case 'opsAssign': Ops.assign(ds.id, ds.job, ds.rep); return;
      case 'opsStrip': if (Game.phase === 'prep') Ops.openBoard(); else if (Game.phase === 'business') Ops.bizStaffModal(); return;
      case 'opsBoard': Ops.openBoard(); return;
      case 'roomPage': Ops.roomPage += +ds.d; Ops.refresh(); return;
      case 'rumorSel': UI.rumorSel = UI.rumorSel === ds.id ? null : ds.id; UI.renderTabBody(); return;
      case 'rumorFill': {
        const ks = Ops.rumorNeed().filter(k => (G.stock[k] || 0) > 0).slice(0, 4);
        if (ks.length) { UI.potSel = ks; UI.renderTabBody(); }
        return;
      }
      case 'setJob': {   // 名額滿了不再擋：後排的人擠掉最早排的
        const out = Ops.forceJob(ds.id, ds.job);
        if (out === false) UI.toast('排不進去', 'bad');
        else if (out) UI.toast(`${State.name(ds.id)}頂上「${JOBS[ds.job].name}」，${State.name(out)}改去休息`);
        UI.renderTabBody(); Game.refreshIdle(); UI.renderFeedPrep(); Ops.refresh();
        return;
      }
    }
    const out = next();
    if (a === 'autoJobs' || a === 'setFloor' || a === 'sendExp' || a === 'buildRoom' || a === 'upgrade') Ops.refresh();
    return out;
  }, 'v25ops.js');

  // 階段切換時更新客房小窗與小圖示列
  for (const fn of ['renderPrep', 'renderNight', 'renderBusiness', 'renderFeedPrep']) {
    const f0 = UI[fn]; if (!f0) continue;
    UI[fn] = function () { const out = f0.apply(this, arguments); Ops.refresh(); return out; };
  }
  if (UI.updateBusinessHUD) {
    const h0 = UI.updateBusinessHUD;
    UI.updateBusinessHUD = function () { const out = h0.apply(this, arguments); Ops._tick = (Ops._tick || 0) + 1; if (Ops._tick % 10 === 0) Ops.refresh(); return out; };
  }
  if (typeof Explore !== 'undefined' && Explore.render) {
    const er0 = Explore.render;
    Explore.render = function () { const out = er0.apply(this, arguments); Ops.refresh(); return out; };
  }

  // 探索中的事件視窗、選項：遮住還沒加入的隊友名字
  const md0 = UI.modal;
  UI.modal = function (html) { const a = [].slice.call(arguments); if (typeof html === 'string' && inExplore() && !/加入了/.test(html)) a[0] = Mask.t(html); return md0.apply(this, a); };

  // 營業中：有任務相關的住客說話時，氣泡換個樣子；頭上多一顆星
  if (typeof Sim !== 'undefined') {
    if (Sim.speak) {
      const sp0 = Sim.speak;
      Sim.speak = function (m) {
        const n0 = this.speechQ ? this.speechQ.length : 0;
        const out = sp0.apply(this, arguments);
        if (this.speechQ && this.speechQ.length > n0 && m && m.party && m.party.lodger && Ops.lodgerMark(m.party.lodger)) { const q = this.speechQ[this.speechQ.length - 1]; q.cls = (q.cls ? q.cls + ' ' : '') + 'lq'; q.pri = Math.max(q.pri || 1, 2); }
        return out;
      };
    }
    if (Sim.drawEntity) {
      const de0 = Sim.drawEntity;
      Sim.drawEntity = function (g, e) {
        const out = de0.apply(this, arguments);
        if (e && e.party && e.party.lodger && (e.alpha == null || e.alpha > 0.3) && Ops.lodgerMark(e.party.lodger)) {
          const x = Math.round(e.x), y = Math.round(e.y - 24 - (Math.floor(performance.now() / 300) % 2));
          g.fillStyle = '#3a2408'; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5);
          g.fillStyle = '#ffd84a'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
        }
        return out;
      };
    }
  }

  // 頭像說明：滑鼠移上去；手機點一下（再點別處收起）
  document.addEventListener('mouseover', (e) => { const el = e.target.closest && e.target.closest('[data-mate]'); if (el) Ops.showTip(el); });
  document.addEventListener('mouseout', (e) => { const el = e.target.closest && e.target.closest('[data-mate]'); if (el) Ops.hideTip(); });
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-mate]');
    if (el && !el.closest('[data-act]')) { const t = document.getElementById('ops-tip'); if (t && t.classList.contains('show') && t.dataset.for === el.dataset.mate && Ops._tipClick) { Ops.hideTip(); Ops._tipClick = false; } else { Ops.showTip(el); Ops._tipClick = true; } }
    else { Ops.hideTip(); Ops._tipClick = false; }
  }, true);
  document.addEventListener('scroll', () => Ops.hideTip(), true);

  // 手機：點疊在畫面上的訊息欄可以展開／收起
  document.addEventListener('click', (e) => {
    if (!document.body.classList.contains('ops-m')) return;
    const f = e.target.closest && e.target.closest('#feed');
    if (f && !e.target.closest('[data-act]')) { f.classList.toggle('open'); if (!f.classList.contains('open')) { const lg = f.querySelector('.feed-log'); f.scrollTop = lg ? f.scrollHeight : 0; } }
  });

  Ops.layout();
  const mq = window.matchMedia ? window.matchMedia(Ops.MQ) : null;
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', Ops.layout); else if (mq.addListener) mq.addListener(Ops.layout); }
  window.addEventListener('resize', Ops.layout);
  Ops.refresh();
});
