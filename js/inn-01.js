// 營業第 1 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v25ops、v25party、v25cook

;
// ===== [v25ops.js] 排班看板、疲勞與客房小窗 =====
// ============================================================
//  v25 ops：經營介面與手機版
//  ・Fanfare：置中的華麗提示框（學會新招式／新菜／得到兵器、法寶…），會排隊
//  ・Ops：位置安排板（頭像＋姓名＋體力，後點的人擠掉最早排進去的）、客房小窗、
//         住客的任務標示（Ops.markers）、體力越低手腳越慢、工作中的靈光一閃、
//         手機版（訊息疊在遊戲畫面內、夥計位置小圖示列、重要按鈕在上方）、頭像說明
//  （載入順序：… v25battle → v25ops → v25party → …；介面的包裝放在 window load）
// ============================================================

const OPS_JOB_COLOR = { cook: '#c8503a', waiter: '#3a8ac8', desk: '#a87c14', cleaner: '#7a8a5a', farm: '#4a9a4a', perform: '#b05ac8', rest: '#8a8478' };
const OPS_JOB_ATTR = { cook: 'cook', waiter: 'speed', desk: 'charm', cleaner: 'str', farm: 'str', perform: 'art' };
const OPS_ROOMS_PER_PAGE = 4;
const OPS_FAT = { full: 0.6, min: 0.4 };                  // 體力 60% 以上手腳不受影響；往下線性變慢，體力歸零時只剩 40%（−60%）
const OPS_SPARK = { p: 0.1, n: [1, 2] };                   // 工作時 10% 機率靈光一閃：對應能力 +1～2（畫面上是 +10～20）

// ---------- 特別的提示框 ----------
const Fanfare = {
  q: [], cur: null, seen: {}, mute: 0,
  // v150（2026-12-19 使用者要求「青苗劇情還沒結束就跳出成為隊友的通知，通知等劇情後再跳」）：
  //   除了對話框開著，這些時候也先不跳：一整串劇情（UI.dialogChain，早上的劇情、中間的解鎖提示）還沒播完，
  //   還有 waits 登記的條件（ui-06 v140play：劇情演出的人還在走位、畫面暗下來轉場、跟住客的交談還沒結束）。
  //   有人等這張卡關掉才往下走的（onClose）只等對話框和演出，不等整串劇情，免得互相等
  waits: [],
  busy(it) {
    if (typeof UI !== 'undefined' && UI.dlg) return true;
    const soft = !(it && it.onClose);
    if (soft && typeof UI !== 'undefined' && UI.chain > 0 && Date.now() - (UI.chainT || 0) < 600000) return true;
    for (const f of Fanfare.waits) { try { if (f(soft)) return true; } catch (e) { Dbg.err(e, 'Fanfare.waits'); } }
    return false;
  },
  // 劇情演完、跳出來的卡片也都關掉以後才做 fn（夥伴加入時的好感提示用，story-06 的 v46bond）。中途讀了別的存檔就不做
  after(fn) {
    const g = typeof G !== 'undefined' ? G : null;
    const go = () => {
      if (typeof G === 'undefined' || G !== g) return;
      if (Fanfare.dom() && (Fanfare.cur || Fanfare.q.length || Fanfare.busy())) { setTimeout(go, 250); return; }
      try { fn(); } catch (e) { Dbg.err(e, 'Fanfare.after'); }
    };
    setTimeout(go, 0);
  },
  KIND: {
    skill: { label: '習得新招式', icon: '⚔' }, dish: { label: '學會新菜', icon: '🍲' }, brew: { label: '學會新藥方', icon: '⚗' }, gear: { label: '獲得裝備', icon: '🗡' },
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
  key(key) { return `${(typeof G !== 'undefined' && G && (G.cycle || 1)) || 0}:${key}`; },
  once(key, o, onClose) {
    const k = Fanfare.key(key);
    if (Fanfare.seen[k]) { onClose && onClose(); return; }
    Fanfare.seen[k] = 1;
    Fanfare.show(o, onClose);
  },
  // v157：跳過卡片的招式記在 log（{ day, id, name }），打烊的經營總結用它補上白天在事件裡學會的（Main 的 endBusiness）
  log: [],
  skill(id, s) {
    if (!s || !Fanfare.live()) return;
    if (!Fanfare.seen[Fanfare.key(`sk:${id}:${s.name}`)]) { Fanfare.log.push({ day: G.day, id, name: s.name }); if (Fanfare.log.length > 40) Fanfare.log.shift(); }
    const who = typeof State !== 'undefined' && G.companions[id] ? State.name(id) : '';
    Fanfare.once(`sk:${id}:${s.name}`, { kind: 'skill', who: id, title: `${who} 習得新招式`, name: s.name, icon: s.kind === 'active' ? '⚔' : '◆',
      sub: `${s.kind === 'active' ? '主動招式' : '被動心法'}${id === 'player' ? (s.always ? '・學會就有用，不用帶上' : '・到「夥計」頁，在少掌櫃的卡片點「切換技能」帶上') : ''}`, desc: s.desc || '' });   // v149：常駐技能不用帶上
  },
  dish(rid) {
    const r = typeof RECIPE !== 'undefined' && RECIPE[rid];
    if (!r || !Fanfare.live()) return;
    Fanfare.once(`dish:${rid}`, { kind: 'dish', rid, title: '學會新菜', name: r.name,
      sub: `${r.cuisine}・${r.cat}・${'★'.repeat(r.tier)}　售價 ${U.n(r.price)} 文`,
      desc: `${(r.tags || []).join('、')}口味。用料：${Object.keys(r.ing).map(k => INGREDIENTS[k].name + (r.ing[k] > 1 ? '×' + r.ing[k] : '')).join('、')}` });
  },
  // v161（作者 2026-12-20）：配出新藥方也跟學會新菜一樣跳出來（inn-03 的 Brew.tryMix 呼叫）
  brew(id) {
    const p = typeof POTIONS !== 'undefined' && POTIONS[id], f = typeof BREWS !== 'undefined' && BREWS.find(x => x.id === id);
    if (!p || !Fanfare.live()) return;
    const ic = typeof I38 !== 'undefined' && I38.has('pot:' + id) ? I38.img('pot:' + id, 56) : typeof ItemIcon !== 'undefined' ? ItemIcon.img('p:' + id, 56) : '';
    Fanfare.once(`brew:${id}`, { kind: 'brew', title: '學會新藥方', name: p.name, icon: ic || '⚗',
      sub: '以後照著藥方就能配',
      desc: `${p.desc || ''}${f ? `${p.desc ? '<br>' : ''}用料：${Object.keys(f.ing).map(k => Brew.name(k) + (f.ing[k] > 1 ? '×' + f.ing[k] : '')).join('、')}` : ''}` });
  },
  pump() {
    if (Fanfare.cur || !Fanfare.q.length) return;
    // v246：年底已經在看結局頁（或回到標題）了，最後一天晚上來不及跳的卡片就不跳了，免得蓋在上面；有人等著關掉才往下走的照樣往下走
    if (typeof Game !== 'undefined' && (Game.phase === 'ending' || Game.phase === 'title') && !Fanfare.busy()) {
      for (const x of Fanfare.q.splice(0)) { try { x.onClose && x.onClose(); } catch (e) { Dbg.err(e, 'Fanfare.pump'); } }
      return;
    }
    // 對話還在進行就等它說完，免得蓋住台詞（v150：劇情還在演、一整串還沒播完也等，見 busy）
    //   排在前面的卡在等劇情播完時，後面有人等著關掉才往下走的卡（onClose）先跳
    const at = Fanfare.q.findIndex((x) => !Fanfare.busy(x));
    if (at < 0) { Fanfare._t = setTimeout(() => { Fanfare._t = null; Fanfare.pump(); }, 250); return; }
    const it = Fanfare.cur = Fanfare.q.splice(at, 1)[0], o = it.o, K = Fanfare.KIND[o.kind] || Fanfare.KIND.quest;
    let root = document.getElementById('fanfare');
    if (!root) { root = document.createElement('div'); root.id = 'fanfare'; document.body.appendChild(root); root.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest && e.target.closest('.ff-desc [data-tip]')) return; Fanfare.close(); }); }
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
      ${o.desc ? `<div class="ff-desc">${Fanfare.descHTML(esc(o.desc))}</div>` : ''}
      <div class="ff-more">${Fanfare.q.length ? `還有 ${Fanfare.q.length} 則 ▶` : '點一下繼續'}</div></div>`;
    if (typeof Synth !== 'undefined' && Synth.sfx) { try { Synth.sfx(o.kind === 'dish' || o.kind === 'brew' ? 'dish_learn' : 'fanfare'); } catch (e) { Dbg.err(e); } }
    Fanfare.openAt = Date.now();
  },
  // 說明照字面顯示，只留 <br>；裝備效果的小標籤（Gear105.tag 畫的）照原樣畫，滑過去或點一下看說明
  descHTML(t) {
    const keep = [];
    const s = String(t).replace(/<span class="tr130[^"]*" data-tip="[^"]*">[\s\S]*?<\/span>/g, (m) => { keep.push(m); return `\u0001${keep.length - 1}\u0001`; });
    return U.esc(s).replace(/&lt;br\s*\/?&gt;/g, '<br>').replace(/\u0001(\d+)\u0001/g, (m, i) => keep[+i]);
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
        if (LODGER_EVENTS.some(e => e.quest && (!e.types || e.types.includes(l.type)) && !done.includes(e.id) && (!e.cond || e.cond(x)))) why = '好像遇上了什麼事';
      }
    } catch (e) { why = ''; }
    return (Ops._mk[key] = why);
  },
  markName(l) { const w = Ops.lodgerMark(l); return w ? `<b class="lq-name" title="${U.esc(w)}">✦ ${U.esc(l.name)}</b>` : `<b>${U.esc(l.name)}</b>`; },
  // —— 頭像說明（需求 44） ——
  tip(id) {
    if (typeof Roster !== 'undefined' && Roster.tip) { try { const t = Roster.tip(id); if (t) return t; } catch (e) { Dbg.err(e); } }
    const d = COMPANIONS[id]; if (!d) return '';
    const name = id === 'player' ? G.playerName : d.name;
    return `<b>${U.esc(name)}</b>　<small>${U.esc(d.title || '')}</small>${typeof Roster !== 'undefined' && Roster.badge ? Roster.badge(id) : ''}<p>${U.esc(typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(d.bio || '', 'narr') : (d.bio || ''))}</p>${(d.likes || []).length ? `<small>愛吃：${d.likes.join('、')}</small>` : ''}`;
  },
  pt(id, scale, cls) { return `<img class="pt ${cls || ''}" src="${portraitURL(LOOKS[id], scale)}" alt="" data-mate="${id}">`; },
  // v161（作者 2026-12-20）：挑人（排班、採集、冒險隊）時，每個人現在在做什麼：各職位不同的小圖示＋字
  JOB_IC: { cook: 'knife', waiter: 'shoe', desk: 'abacus', cleaner: 'broom', farm: 'hoe', perform: 'note', rest: 'bed' },
  jobTag(id) {
    const c = G.companions[id]; if (!c) return '';
    let j = c.job, txt = JOBS[j] ? JOBS[j].name : '', ic = Ops.JOB_IC[j] ? iconImg(Ops.JOB_IC[j], 14, 'jt161-ic') : '';
    const I = (k) => (typeof I38 !== 'undefined' && I38.has(k) ? I38.img(k, 14, 'jt161-ic') : '');
    if ((G.expeditions || []).some(e => e.who === id)) { j = 'away'; txt = '外出採集'; ic = I('tab:explore'); }
    else if (typeof Delve !== 'undefined' && Delve.inTeam(id)) { j = 'delve'; txt = '冒險隊'; ic = I('kid:weapon3'); }
    const late = typeof Sim !== 'undefined' && Sim.lateOf && ['cook', 'waiter', 'desk', 'cleaner'].includes(j) ? Sim.lateOf(id) : 0;
    return `<span class="jt161 jt-${j}" style="--jc:${OPS_JOB_COLOR[j] || '#8a7a5a'}">${ic}${txt}${late ? `<small>${Ops.lateText(late)}</small>` : ''}</span>`;
  },
  // 挑人卡上的體力：字、橫條、數字（排班、採集、冒險隊共用）
  staHTML(id) { const c = G.companions[id]; return `<span class="pk181-s">體力 ${UI.bar(c.stamina, State.maxSta(id), Ops.staPct(id) < 0.4 ? 'red' : 'green')} <i>${Math.round(c.stamina)}</i></span>`; },
  // v161：睡到中午才下樓的人，幾點上工（Sim.lateOf 回傳一天中的分鐘）
  lateText(t) { return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}上工`; },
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
    if (!id) return `<button class="ops-slot empty" style="--jc:${col}" data-act="opsSlot" data-job="${job}" data-i="${i}"><span class="os-plus">＋</span><small>空位</small></button>`;
    const c = G.companions[id], p = Ops.staPct(id);
    // v161（作者 2026-12-20）：早上還在睡、晚一點才下樓的人，頭像淡掉，寫幾點上工
    const late = ['cook', 'waiter', 'desk', 'cleaner'].includes(job) && typeof Sim !== 'undefined' && Sim.lateOf ? Sim.lateOf(id) : 0;
    return `<button class="ops-slot ${late ? 'late161' : ''}" style="--jc:${col}" data-act="opsSlot" data-job="${job}" data-i="${i}" title="${U.esc(State.name(id))}：體力 ${Math.round(c.stamina)}/${State.maxSta(id)}${Ops.fatigue(id) < 1 ? `（太累，手腳慢 ${Math.round((1 - Ops.fatigue(id)) * 100)}%）` : ''}${late ? `・早上還在睡，${Ops.lateText(late)}` : ''}・點一下換人">
      ${Ops.pt(id, 3)}<b>${U.esc(State.name(id))}</b>${late ? `<small class="late161t">${Ops.lateText(late)}</small>` : ''}${UI.bar(c.stamina, State.maxSta(id), p < 0.4 ? 'red' : 'green')}${Tired115.tag(id)}</button>`;
  },
  boardHTML() {
    const rows = Ops.jobs().map(j => {
      const occ = Ops.occupants(j), n = Math.max(Ops.slotsOf(j), occ.length);
      // v162（作者 2026-12-20「跑堂怎麼設定 1、2 樓？表演那個 12 樓設定方式不好，換一個更好的方式」）：
      //   樓層有差的職位（有送菜升降梯時的跑堂、有二樓時的表演）分成「一樓」「二樓」兩組，每個人卡片下面一顆「▲ 二樓／▼ 一樓」換樓層；
      //   還有空位時兩組各一格「＋」（v222：那一層的表演台已經站滿就不放），從哪一組排進來就站哪一層（Ops.fl162，opsAssign 時套用）。取代 v160 那一排一樓／二樓按鈕
      const two = (j === 'waiter' && State.hasLift()) || (j === 'perform' && State.has2F());
      let cells;
      if (two) {
        const flOf = (id) => (j === 'perform' ? Stage.flOf(id) : (G.companions[id].floor === 2 ? 2 : 1));
        const free = n - occ.length;
        cells = [1, 2].map((f) => {
          const mine = occ.map((id, i) => [id, i]).filter(([id]) => flOf(id) === f);
          const cards = mine.map(([id, i]) => `<span class="ops-fw162">${Ops.slotHTML(j, i, id)}<button class="ops-mv162" data-act="setFloor" data-id="${id}" data-f="${3 - f}" title="改到${f === 1 ? '二' : '一'}樓">${f === 1 ? '▲ 二樓' : '▼ 一樓'}</button></span>`).join('');
          const plus = free > 0 && (j !== 'perform' || mine.length < Stage.cap()) ? Ops.slotHTML(j, occ.length, null).replace('data-act="opsSlot"', `data-act="opsSlot" data-f="${f}"`) : '';
          return `<div class="ops-flg162"><i>${f === 1 ? '一樓' : '二樓'}</i>${cards || plus ? cards + plus : '<small class="ops-none">沒有人</small>'}</div>`;
        }).join('');
      } else cells = Array.from({ length: n }, (_, i) => Ops.slotHTML(j, i, occ[i])).join('');
      return `<div class="ops-row"><span class="ops-job" style="--jc:${OPS_JOB_COLOR[j]}"><b>${JOBS[j].name}</b><small>${occ.length}/${State.jobMax(j) > 9 ? '∞' : State.jobMax(j)}</small></span><div class="ops-slots${two ? ' fl162' : ''}">${cells}</div></div>`;
    }).join('');
    const rest = State.joined().filter(id => State.available(id) && G.companions[id].job === 'rest');
    const away = State.joined().filter(id => !State.available(id)), due = Tired115.dueOn();
    const chip = (id, off) => { const c = G.companions[id]; return `<button class="ops-chip ${off ? 'off' : ''}" data-act="opsMate" data-id="${id}" ${off ? 'disabled' : ''} title="${U.esc(State.name(id))}${off ? '（外出中）' : '：點一下排工作'}">${Ops.pt(id, 2)}<b>${U.esc(State.name(id))}</b>${UI.bar(c.stamina, State.maxSta(id), Ops.staPct(id) < 0.4 ? 'red' : 'green')}</button>`; };
    return `<div class="ops-board">${rows}
      <div class="ops-row rest"><span class="ops-job" style="--jc:${OPS_JOB_COLOR.rest}"><b>休息</b><small>${rest.length}</small></span><div class="ops-slots">${rest.map(id => chip(id)).join('') || '<small class="ops-none">沒有人在休息</small>'}${away.map(id => chip(id, true)).join('')}</div></div>${due.length ? `<p class="hint red">${due.map(id => U.esc(State.name(id))).join('、')}連做了五天以上，今天該休息一天，不然體力會恢復得越來越少。</p>` : ''}</div>`;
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
      return `<button class="chef-card ops-pick ${id === cur ? 'on' : ''}" data-act="opsAssign" data-id="${id}" data-job="${job}" data-rep="${cur || ''}">${Ops.pt(id, 4)}<div class="pk181"><div class="pk181-h"><b>${U.esc(State.name(id))}</b><span class="lv">Lv ${State.lv(id)}</span><span class="pk181-j">${Ops.jobTag(id)}${!['cook', 'waiter', 'desk', 'cleaner'].includes(c.job) && ['cook', 'waiter', 'desk', 'cleaner'].includes(job) && Sim.lateOf(id) ? `<span class="late161t">${Ops.lateText(Sim.lateOf(id))}</span>` : ''}</span></div>
        <div class="sub"><span class="pk181-a">${ATTRS[attr] || ''} <b>${Math.round(val(id) * 10)}</b></span>${Ops.staHTML(id)}${Tired115.tag(id, true)}${Ops.fatigue(id) < 1 ? `<span class="red">手腳慢 ${Math.round((1 - Ops.fatigue(id)) * 100)}%</span>` : ''}</div></div></button>`;
    }).join('');
    const hint = cur ? `現在是${U.esc(State.name(cur))}。` : full ? `名額已滿，會把${U.esc(State.name(occ[0]))}擠去休息。` : '';
    const btns = [{ text: '返回', keep: true, fn: () => Ops.afterAssign() }];
    if (cur) btns.unshift({ text: `讓${State.name(cur)}休息`, keep: true, fn: () => { G.companions[cur].job = 'rest'; Ops.afterAssign(); } });
    UI.modal(`<h2>${JOBS[job].name}・第 ${i + 1} 格</h2><p class="hint">${JOBS[job].desc}。${hint}</p><div class="chef-list pk181-l">${rows || '<p class="hint">沒有能排的人</p>'}</div>`, btns, { wide: true, onClose: Ops.leave });
  },
  // 點一個人：排去哪
  pickJob(id) {
    Ops.fl162 = null;   // v162：從人點進來的不帶樓層
    const c = G.companions[id]; if (!c || !State.available(id)) return;
    const jobs = [...Ops.jobs().filter(j => Ops.canDo(id, j)), 'rest'];
    const rows = jobs.map(j => {
      const occ = j === 'rest' ? [] : Ops.occupants(j), full = j !== 'rest' && c.job !== j && occ.length >= State.jobMax(j), attr = OPS_JOB_ATTR[j];
      return `<button class="chef-card ops-pick ${c.job === j ? 'on' : ''}" data-act="opsAssign" data-id="${id}" data-job="${j}"><span class="ops-dot" style="background:${OPS_JOB_COLOR[j]}"></span><div><b>${JOBS[j].name}</b>
        <div class="sub">${JOBS[j].desc}${attr ? `・<span class="nb183">${ATTRS[attr]} ${Math.round((State.effAttr(id, j)[attr] || 0) * 10)}</span>` : ''}</div>${full ? `<div class="sub red">名額已滿，會把${U.esc(State.name(occ[0]))}擠去休息</div>` : ''}</div></button>`;
    }).join('');
    UI.modal(`<h2>${U.esc(State.name(id))}今天做什麼？</h2><p class="hint">體力 ${Math.round(c.stamina)}/${State.maxSta(id)}${Ops.fatigue(id) < 1 ? `，太累了，手腳會慢 ${Math.round((1 - Ops.fatigue(id)) * 100)}%` : ''}${Tired115.due(id) ? `，已經連做 ${Tired115.run(id)} 天，今天該休息一天了` : ''}。</p><div class="chef-list">${rows}</div>`, [{ text: '返回', keep: true, fn: () => Ops.afterAssign() }], { onClose: Ops.leave });
  },
  assign(id, job, rep) {
    // v162：從「一樓」「二樓」那一組的空位排進來的，先站好那一層再排班（表演台換層的檢查才不會先挪錯人）
    const fl = Ops.fl162 && Ops.fl162.job === job && !rep && G.companions[id] ? Ops.fl162.f : 0, fl0 = G.companions[id] && G.companions[id].floor;
    Ops.fl162 = null;
    if (fl) { G.companions[id].floor = fl; if (job === 'perform' && G.stageFloor !== 3) G.stageFloor = fl; }   // v166：兩層都擺的不改
    const out = Ops.forceJob(id, job, rep || null);
    if (out === false) { if (fl) G.companions[id].floor = fl0; UI.toast('排不進去', 'bad'); return; }
    if (job === 'perform' && out && G.companions[out]) G.companions[id].floor = G.companions[out].floor;   // v160：頂替的人站原本那個人的位置
    if (job === 'perform') Stage.fixNote(id);   // v160：一座台站不下就換層
    if (out) UI.toast(`${State.name(id)}頂上「${JOBS[job].name}」，${State.name(out)}改去休息`);
    Ops.afterAssign();
  },
  leave() { Ops.inModal = false; },   // 按 ×、Esc 或旁邊的暗處把視窗關掉：不再回到「位置安排」
  afterAssign() {
    const back = Ops.inModal;   // 關視窗會把 inModal 設回 false，先記下來
    UI.closeModal();
    if (back) Ops.openBoard();
    if (Game.phase === 'prep') { UI.renderTabBody(); Game.refreshIdle(); UI.renderFeedPrep(); }
    Ops.refresh();
  },
  openBoard() {
    Ops.inModal = true;
    UI.modal(`<h2>位置安排</h2><p class="hint">點格子換人，點休息的人排工作。</p>${Ops.boardHTML()}`,
      [{ text: '自動安排', fn: () => Rest217.open(() => Ops.openBoard()), keep: true }, { text: '完成', cls: 'primary' }], { wide: true, onClose: Ops.leave });
  },

  // —— 自動安排的排序（需求 7）：能力 × 手腳快慢，體力高的優先；太累的先讓他休息 ——
  autoScore(id, attr) { const p = Ops.staPct(id); return (G.companions[id].attr[attr] || 0) * Ops.fatigue(id) * (p < 0.4 ? 0.6 : 1) + p * 12; },
  // 包場那天，廚藝最好的那一位做滿五天也留在廚房（體力太低的除外）；沒有包場回傳 null
  feastCook() {
    if (!Banquet.today()) return null;
    const v = (id) => (G.companions[id].attr.cook || 0) * Ops.fatigue(id);
    return State.joined().filter(id => State.available(id) && Ops.staPct(id) >= 0.25).sort((a, b) => v(b) - v(a))[0] || null;
  },
  autoPool(ids) {
    const R = Rest217.st();   // v217：今天選過誰要休息，就照玩家選的（體力太低的還是一定休息）
    let ok = ids.filter(id => Ops.staPct(id) >= 0.25 && !(R && R.includes(id)));
    if (R) return ok.sort((a, b) => Ops.staPct(b) - Ops.staPct(a));
    // 做滿五天的人先休息；人手不夠開店時，從連做天數少的開始留下來
    const top = Ops.feastCook(), off = (id) => id !== top && Tired115.due(id);
    const due = ok.filter(off).sort((a, b) => Tired115.run(a) - Tired115.run(b) || Ops.staPct(b) - Ops.staPct(a));
    if (due.length) { ok = ok.filter(id => !off(id)); while (due.length && ok.length < Math.max(3, State.staffNeed())) ok.push(due.shift()); }
    return ok.sort((a, b) => Ops.staPct(b) - Ops.staPct(a));
  },

  // —— 研發：點傳聞亮顯需要的食材（需求 4） ——
  rumorHTML() {
    if (!G.rumors.length) return '';
    const sel = UI.rumorSel && G.rumors.some(r => r.rid === UI.rumorSel) ? UI.rumorSel : (UI.rumorSel = null);
    let need = '';
    if (sel && RECIPE[sel]) {
      const ks = Ops.rumorNeed(), lack = ks.filter(k => (G.stock[k] || 0) < 1), unk = Object.keys(RECIPE[sel].ing).length - ks.length;   // v32：只看得到打聽到的那幾樣
      need = `<div class="rumor-need"><span>要用：</span>${ks.map(k => `<span class="rn ${(G.stock[k] || 0) < 1 ? 'lack' : 'ok'}">${ingImg(k, 20)}${INGREDIENTS[k].name}<small>${(G.stock[k] || 0) < 1 ? '不夠' : '有 ' + G.stock[k]}</small></span>`).join('')}${'<span class="rn unk">???</span>'.repeat(Math.max(0, unk))}
        <button class="btn sm" data-act="rumorFill" ${ks.length > lack.length ? '' : 'disabled'}>${lack.length ? '把有的放進鍋裡' : '全部放進鍋裡'}</button>${lack.length ? `<button class="btn sm" data-act="rumorBuy">購買不足的材料</button>` : ''}</div>`;
    }
    // v245：要用的食材和「放進鍋裡」排在點的那一則下面（原本在整份清單的最後，傳聞一多就看不到）
    const li = G.rumors.map(r => `<li class="rumor-li ${sel === r.rid ? 'on' : ''}" data-act="rumorSel" data-id="${r.rid}">${U.esc(typeof Rumor32 !== 'undefined' ? Rumor32.listText(r) : r.text)}</li>${sel === r.rid && need ? `<li class="rn245">${need}</li>` : ''}`).join('');
    return `<h3>聽來的傳聞</h3><ul class="rumors pick">${li}</ul>`;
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
      ${pages > 1 ? `<span class="rm-nav"><button class="rm-btn" data-act="roomPage" data-d="-1" aria-label="上一頁客房" ${Ops.roomPage <= 0 ? 'disabled' : ''}>◀</button><i>${Ops.roomPage + 1}/${pages}</i><button class="rm-btn" data-act="roomPage" data-d="1" aria-label="下一頁客房" ${Ops.roomPage >= pages - 1 ? 'disabled' : ''}>▶</button></span>` : ''}</div>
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
    UI.modal(`<h2>夥計在忙什麼</h2><div class="biz-staff ops-bizlist">${el ? el.innerHTML : ''}</div>`, [{ text: '關閉' }], {});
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
  LQ: '(orientation: landscape) and (max-height: 540px)',   // 手機橫著拿（紀錄條留在遊戲畫面下面，點了往上展開）
  layout() {
    if (typeof document === 'undefined' || !window.matchMedia) return;
    const m = window.matchMedia(Ops.MQ).matches;
    const feed = document.getElementById('feed'), wrap = document.getElementById('stage-wrap'), col = document.getElementById('stage-col');
    if (!feed || !wrap || !col) return;
    document.body.classList.toggle('ops-m', m);
    if (m && feed.parentNode !== wrap) wrap.appendChild(feed);
    else if (!m && feed.parentNode !== col) { col.appendChild(feed); feed.classList.remove('open'); }
    else if (!m && !window.matchMedia(Ops.LQ).matches) feed.classList.remove('open');
    Ops.ensureDom();
  },
};

// ---------- 掛到既有系統上 ----------
(function () {
  if (typeof State === 'undefined') return;
  // 體力越低手腳越慢（取代原本 <20 / <40 的兩段式）
  State.fatigue = function (id) { return Ops.fatigue(id); };

  // 學會新菜
  const learn0 = Layers.below('State.learn', 'v25ops', State);
  Layers.add('State.learn', 'v25ops', function (rid) {
    const ok = learn0.apply(this, arguments);
    if (ok) Fanfare.dish(rid);
    return ok;
  }, State);

  // 工作中的靈光一閃（需求 41）：掌櫃→口才、跑堂→身法、掌勺→廚藝、雜役／農活→體魄、表演→才藝
  const aw0 = Layers.below('State.applyWork', 'v25ops', State);
  Layers.add('State.applyWork', 'v25ops', function () {
    const jobs = {};
    for (const id of State.joined()) if (State.available(id)) jobs[id] = G.companions[id].job;
    const out = aw0.apply(this, arguments);
    Ops.sparks = [];
    for (const id in jobs) {
      const k = OPS_JOB_ATTR[jobs[id]], c = G.companions[id];
      if (!k || !c || c.attr[k] == null || Math.random() >= OPS_SPARK.p) continue;
      const n = BizGrow.add(id, k, U.randInt(OPS_SPARK.n[0], OPS_SPARK.n[1]));   // v192：越接近上限長越慢
      if (Caps.disp(n) <= 0) continue;
      Ops.sparks.push({ id, k, n, job: jobs[id] });
    }
    BizGrow.flush();
    return out;
  }, State);

  // 學會新招式：所有來源（升級、好感、劇情、探索）最後都會經過 Skills.fresh／playerNew
  if (typeof Skills !== 'undefined') {
    const fr0 = Layers.below('Skills.fresh', 'v25ops', Skills);
    Layers.add('Skills.fresh', 'v25ops', function (id) {
      const first = !G || !G.skSeen || !G.skSeen[id];   // 剛加入的人原本就會的招式不算「新學會」
      const out = fr0.apply(this, arguments);
      if (!first) for (const s of out) Fanfare.skill(id, s);
      return out;
    }, Skills);
    const pn0 = Layers.below('Skills.playerNew', 'v25ops', Skills);
    Layers.add('Skills.playerNew', 'v25ops', function () {
      const first = !G || !G.pskillSeen;
      const out = pn0.apply(this, arguments);
      if (!first) for (const s of out) Fanfare.skill('player', s);
      return out;
    }, Skills);
    const na0 = Layers.below('Skills.newAt', 'v25ops', Skills);
    Layers.add('Skills.newAt', 'v25ops', function (id) {
      const out = na0.apply(this, arguments);
      if (id === 'player') for (const s of out) { Fanfare.skill('player', s); if (G) { G.pskillSeen = G.pskillSeen || {}; for (const k in PLAYER_SKILLS) if (PLAYER_SKILLS[k] === s) G.pskillSeen[k] = true; } }
      return out;
    }, Skills);
  }

  // 探索記錄：還沒加入的隊友名字遮起來（需求 31）
  if (typeof Explore !== 'undefined' && typeof Mask !== 'undefined') {
    const lg0 = Layers.below('Explore.log', 'v25ops', Explore);
    Layers.add('Explore.log', 'v25ops', function (text, cls) { return lg0.call(this, Explore.run && !Explore.run.arena && !/加入了/.test(text) ? Mask.t(text) : text, cls); }, Explore);
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  const inExplore = () => typeof Explore !== 'undefined' && Explore.run && !Explore.run.arena && typeof Mask !== 'undefined';

  UI.onAct(['opsSlot', 'opsMate', 'opsAssign', 'opsStrip', 'roomPage', 'rumorSel', 'rumorFill', 'setJob', 'autoJobs', 'setFloor', 'sendExp', 'buildRoom', 'upgrade'], function (a, ds, el, next) {
    switch (a) {
      case 'opsSlot': Ops.fl162 = ds.f ? { job: ds.job, f: +ds.f === 2 ? 2 : 1 } : null; Ops.pickFor(ds.job, +ds.i); return;   // v162：從哪一層的空位點進來
      case 'opsMate': Ops.pickJob(ds.id); return;
      case 'opsAssign': Ops.assign(ds.id, ds.job, ds.rep); return;
      case 'opsStrip': if (Game.phase === 'prep') Ops.openBoard(); else if (Game.phase === 'business') Ops.bizStaffModal(); return;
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
    if (!UI[fn]) continue;
    Layers.wrap(UI, 'UI', fn, 'v25ops/refresh', (f0) => function () { const out = f0.apply(this, arguments); Ops.refresh(); return out; });
  }
  if (UI.updateBusinessHUD) {
    const h0 = Layers.below('UI.updateBusinessHUD', 'v25ops', UI);
    Layers.add('UI.updateBusinessHUD', 'v25ops', function () { const out = h0.apply(this, arguments); Ops._tick = (Ops._tick || 0) + 1; if (Ops._tick % 10 === 0) Ops.refresh(); return out; }, UI);
  }
  if (typeof Explore !== 'undefined' && Explore.render) {
    const er0 = Layers.below('Explore.render', 'v25ops', Explore);
    Layers.add('Explore.render', 'v25ops', function () { const out = er0.apply(this, arguments); Ops.refresh(); return out; }, Explore);
  }

  // 探索中的事件視窗、選項：遮住還沒加入的隊友名字
  const md0 = Layers.below('UI.modal', 'v25ops', UI);
  Layers.add('UI.modal', 'v25ops', function (html) { const a = [].slice.call(arguments); if (typeof html === 'string' && inExplore() && !/加入了/.test(html)) a[0] = Mask.t(html); return md0.apply(this, a); }, UI);

  // 營業中：有任務相關的住客說話時，氣泡換個樣子；頭上多一顆星
  if (typeof Sim !== 'undefined') {
    if (Sim.speak) {
      const sp0 = Layers.below('Sim.speak', 'v25ops', Sim);
      Layers.add('Sim.speak', 'v25ops', function (m) {
        const n0 = this.speechQ ? this.speechQ.length : 0;
        const out = sp0.apply(this, arguments);
        if (this.speechQ && this.speechQ.length > n0 && m && m.party && m.party.lodger && Ops.lodgerMark(m.party.lodger)) { const q = this.speechQ[this.speechQ.length - 1]; q.cls = (q.cls ? q.cls + ' ' : '') + 'lq'; q.pri = Math.max(q.pri || 1, 2); }
        return out;
      }, Sim);
    }
    if (Sim.drawEntity) {
      const de0 = Layers.below('Sim.drawEntity', 'v25ops', Sim);
      Layers.add('Sim.drawEntity', 'v25ops', function (g, e) {
        const out = de0.apply(this, arguments);
        if (e && e.party && e.party.lodger && (e.alpha == null || e.alpha > 0.3) && Ops.lodgerMark(e.party.lodger)) {
          const x = Math.round(e.x), y = Math.round(e.y - 24 - (Math.floor(performance.now() / 300) % 2));
          g.fillStyle = '#3a2408'; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5);
          g.fillStyle = '#ffd84a'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
        }
        return out;
      }, Sim);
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
    if (!document.body.classList.contains('ops-m') && !(window.matchMedia && window.matchMedia(Ops.LQ).matches)) return;   // v217：橫著拿也可以
    const f = e.target.closest && e.target.closest('#feed');
    if (f && !e.target.closest('[data-act]')) { f.classList.toggle('open'); if (!f.classList.contains('open')) { const lg = f.querySelector('.feed-log'); f.scrollTop = lg ? f.scrollHeight : 0; } }
  });

  Ops.layout();
  const mq = window.matchMedia ? window.matchMedia(Ops.MQ) : null;
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', Ops.layout); else if (mq.addListener) mq.addListener(Ops.layout); }
  window.addEventListener('resize', Ops.layout);
  Ops.refresh();
});

;
// ===== [v25party.js] 白天冒險隊、古玩童、表演者、新種子 =====
// ============================================================
//  v25 party：白天冒險隊、古玩童、表演者的招牌特性、田園新種子與奇遇
//  ・冒險隊（Delve）：外出頁派 2～4 人去「到過的祕境樓層」，當天不顧店，打烊時自動結算
//      G.teams = [{ area, fi, ids, day }]；最多兩隊（第二隊要客棧第三級）；人數上限 2/3/4（客棧 1–2／3–4／5 級起）
//      只在指定的那一層搜刮兩回、打兩場：收穫約是少掌櫃夜裡親自去的一到四成，經驗約一半；不打頭目、不觸發事件、不撿道具
//  ・古玩童（Kid）：雙數月的初六來住一晚，夜裡用古玩跟他換東西；「即期」的好貨要指定的古玩才換得到
//      G.kid = { day, offers: [{ k, left }] }
//  ・新古玩 15 件（CURIOS，v25: true），散在各祕境的搜刮、冒險隊、田園奇遇
//  ・表演者特性（SHOW_TRAIT）＋表演台上各自的動作
//  ・田園：9 種新種子；收成、照料時有極低機率挖到傳聞、藏寶圖（G.tmaps）、古玩……
//  （載入順序：… → v25ops → v25party → v25cook → …）
// ============================================================

// ---------- 新古玩 ----------
Object.assign(CURIOS, {
  luban:       { name: '魯班鎖',     value: 340, v25: true },
  chessjade:   { name: '玉棋子',     value: 300, v25: true },
  windchime:   { name: '青銅風鈴',   value: 260, v25: true },
  lacquer:     { name: '漆器食盒',   value: 420, v25: true },
  swordtassel: { name: '古劍穗',     value: 440, v25: true },
  oldmenu:     { name: '前朝御膳單', value: 480, v25: true },
  foxmask:     { name: '狐面儺具',   value: 500, v25: true },
  sundial:     { name: '日晷殘片',   value: 520, v25: true },
  tideshell:   { name: '潮音螺',     value: 560, v25: true },
  herbgourd:   { name: '藥王葫蘆',   value: 600, v25: true },
  inkpaint:    { name: '殘荷墨寶',   value: 640, v25: true },
  mechbird:    { name: '木鳶機關',   value: 680, v25: true },
  soulbell:    { name: '攝魂鈴',     value: 700, rare: true, v25: true },
  starplate:   { name: '星宿銅盤',   value: 760, rare: true, v25: true },
  coral:       { name: '紅珊瑚枝',   value: 880, rare: true, v25: true },
});
// 各祕境挖得到哪幾件
const AREA_CURIO = {
  quarry: ['luban', 'chessjade'], tomb: ['soulbell', 'oldmenu'], fox: ['foxmask', 'inkpaint'], mech: ['mechbird', 'luban'],
  sword: ['swordtassel', 'windchime'], star: ['starplate', 'sundial'], hulao: ['windchime', 'swordtassel'], xia: ['coral', 'tideshell'],
  guixu: ['tideshell', 'coral'], jing: ['sundial', 'inkpaint'], yunque: ['starplate', 'chessjade'],
};
(function () {
  if (typeof DUNGEONS === 'undefined') return;
  for (const a in AREA_CURIO) {
    const A = DUNGEONS[a]; if (!A || A.town) continue;
    A.floors.forEach((f, i) => {
      if (!f.loot || (A.floors.length > 1 && i === 0)) return;
      const id = AREA_CURIO[a][i % AREA_CURIO[a].length];
      if (!f.loot.some(l => l.k === 'curio' && l.id === id)) f.loot.push({ k: 'curio', id, p: 0.04 });
    });
  }
})();

// ============================================================
//  冒險隊
// ============================================================
const DELVE = {
  minSta: 30,
  size: (lv) => lv >= 5 ? 4 : lv >= 3 ? 3 : 2,
  teams: (lv) => lv >= 3 ? 2 : 1,
  loot: { win: [0.8, 0.55], part: [0.45], fail: [0.2] },   // 搜刮倍率（夜探一晚約 2.7）
  fights: { win: 2, part: 1, fail: 0 },                    // 夜探一晚約 4～5 場
};
const Delve = {
  draft: null, report: [],
  list() { if (!G.teams) G.teams = []; return G.teams; },
  today() { return Delve.list().filter(t => t.day === G.day); },
  inTeam(id) { if (typeof G === 'undefined' || !G || !G.teams) return null; return G.teams.find(t => t.day === G.day && t.ids.includes(id)) || null; },
  maxSize() { return DELVE.size(G.innLevel); },
  maxTeams() { return DELVE.teams(G.innLevel); },
  areas() {
    const R = (G.dungeon && G.dungeon.reach) || {};
    return Object.keys(DUNGEONS).filter(k => !DUNGEONS[k].town && !DUNGEONS[k].hide245 && (R[k] || 0) > 0 && (typeof Explore === 'undefined' || !Explore.unlocked || Explore.unlocked(k).ok));
  },
  floors(area) { const A = DUNGEONS[area], n = Math.min(A.floors.length, (G.dungeon.reach[area] || 0)); return A.floors.slice(0, n); },
  open() { return typeof G !== 'undefined' && G && G.unlocks && G.unlocks.explore && Delve.areas().length > 0; },
  // 能派的人：少掌櫃要顧店不能去；體力太低的不去
  cands(ids = []) { return State.joined().filter(id => id !== 'player' && (ids.includes(id) || (State.available(id) && !Delve.inTeam(id)))); },
  isHealer(id) { return typeof Skills !== 'undefined' && Skills.learned(id).some(s => s.type === 'heal'); },
  // 成功率
  odds(area, fi, ids) {
    const f = DUNGEONS[area].floors[fi]; if (!f || !ids.length) return 0;
    const avg = ids.reduce((s, id) => s + State.lv(id), 0) / ids.length;
    const sc = ids.map(id => Skills.school(id));
    const fight = sc.filter(s => s === 'fight').length;
    let gear = 0;
    if (typeof Martial !== 'undefined') for (const id of ids) { const w = Martial.gearOf(id); gear += (w && w.tier) || 0; if (G.companions[id].acc) gear += 1; }
    let p = 0.5 + (avg - f.lv) * 0.03 + Math.min(0.18, fight * 0.06) + (ids.some(Delve.isHealer) ? 0.08 : 0) + (new Set(sc).size >= 2 ? 0.04 : 0)
      + Math.min(0.1, gear * 0.012) + (ids.length - 2) * 0.04;
    if (ids.some(id => G.companions[id].stamina < 50)) p -= 0.12;
    return U.clamp(p, 0.05, 0.95);
  },
  oddsText(p) { return p >= 0.85 ? '十拿九穩' : p >= 0.65 ? '把握不小' : p >= 0.45 ? '一半一半' : p >= 0.25 ? '有些勉強' : '凶多吉少'; },
  cost(area, fi) { const f = DUNGEONS[area].floors[fi]; return Math.round((f.cost || 10) * 2 + 14); },
  send(area, fi, ids, slot) {
    const L = Delve.list();
    ids = [...new Set(ids)].filter(id => id !== 'player' && G.companions[id]);
    if (ids.length < 2 || ids.length > Delve.maxSize()) return false;
    if (!Delve.areas().includes(area) || fi < 0 || fi >= Delve.floors(area).length) return false;
    const old = slot != null ? Delve.today()[slot] : null;
    if (!old && Delve.today().length >= Delve.maxTeams()) return false;
    for (const id of ids) {
      const t = Delve.inTeam(id);
      if (t && t !== old) return false;
      if (!t && !State.available(id)) return false;
      if (G.companions[id].stamina < DELVE.minSta) return false;
    }
    const team = { area, fi, ids, day: G.day };
    if (old) L[L.indexOf(old)] = team; else L.push(team);
    return true;
  },
  cancel(slot) { const t = Delve.today()[slot]; if (t) G.teams.splice(G.teams.indexOf(t), 1); },
  // 2027-01-02（作者「冒險隊要列出可能取得的物品」）：這一層可能帶回什麼，跟下面 scavenge、resolve 和 Forge.onDelve 給的一樣。
  //   文和魄每一趟都會有，不列；同一樣東西只列一次。回傳 [[圖示, 名字], …]，順序是食材、藥品、礦石和石材、古玩
  mayGet(area, fi) {
    const A = DUNGEONS[area], f = A && A.floors[fi], out = [], had = new Set(); if (!f) return out;
    const add = (ic, nm) => { if (nm && !had.has(nm)) { had.add(nm); out.push([ic, nm]); } }, loot = (k) => (f.loot || []).filter(l => l.k === k);
    const foes = (f.enemies || []).map(e => ENEMIES[Array.isArray(e) ? e[0] : e]).filter(d => d && !d.boss);
    for (const k of [...loot('item').map(l => l.id), ...foes.map(d => d.drop && d.drop[0])]) if (INGREDIENTS[k]) add(ingImg(k, 20), INGREDIENTS[k].name);
    if (loot('rare').length) add(ingImg(State.rareIds()[0], 20), '珍稀食材');
    for (const l of loot('potion')) if (POTIONS[l.id]) add(UI.potionIcon(l.id), POTIONS[l.id].name);
    if (loot('stone').length || foes.some(d => (d.tags || []).some(t => t === 'stone' || t === 'machine'))) add(iconImg('stone', 20), '石材');
    if (Forge.on()) { for (const k of Forge.areaOres(area, f.lv, fi)) add(Forge.icon(k), ORE111[k].name); if (area !== 'quarry') add(Forge.icon(FORGE111.M[1]), '常見礦石'); }
    const cu = loot('curio').map(l => l.id); for (const k of cu) if (CURIOS[k]) add(Kid.icon(k, 20), CURIOS[k].name);
    if (Oddity.has(area, fi)) add('🗺', '藏寶圖的木箱');
    return out;
  },
  mayHTML(area, fi) { const L = Delve.mayGet(area, fi); return L.length ? `<div class="dv-may"><b>可能帶回</b>${L.map(([ic, nm]) => `<span>${ic}${nm}</span>`).join('')}</div>` : ''; },
  // 沒有 Explore.run 的搜刮
  scavenge(f, mul, farmK, got) {
    const add = (k, n) => { got[k] = (got[k] || 0) + n; };
    for (const l of f.loot || []) {
      let p = l.p * (l.k === 'stone' ? Math.min(1, mul * 1.6) : mul);
      if (l.k === 'aff' || l.k === 'rumor' || l.k === 'tool') continue;
      if (l.k === 'curio' || l.k === 'rare') p *= 0.7;
      if (Math.random() >= Math.min(0.95, p)) continue;
      const n = l.n ? U.randInt(l.n[0], l.n[1]) : 1;
      if (l.k === 'stone') { const s = Math.max(1, Math.round(n * Math.max(0.3, Math.min(1, mul)))); G.stone += s; add('石材', s); }
      else if (l.k === 'item' && INGREDIENTS[l.id]) { const k = Math.max(1, Math.round(n * farmK)); G.stock[l.id] = (G.stock[l.id] || 0) + k; add(INGREDIENTS[l.id].name, k); }
      else if (l.k === 'potion' && POTIONS[l.id]) { G.potions[l.id] = (G.potions[l.id] || 0) + n; add(POTIONS[l.id].name, n); }
      else if (l.k === 'money') { const m = Math.max(1, Math.round(n * Math.max(0.3, Math.min(1, mul)))); G.money += m; add('文', m); }
      else if (l.k === 'curio') add(`古玩「${State.addCurio(l.id)}」`, 1);
      else if (l.k === 'rare') { const id = U.pick(State.rareIds()); G.stock[id] = (G.stock[id] || 0) + 1; add(INGREDIENTS[id].name, 1); }
    }
  },
  resolve(t) {
    const A = DUNGEONS[t.area], f = A && A.floors[t.fi];
    const ids = t.ids.filter(id => G.companions[id]);
    if (!f || !ids.length) return null;
    const p = Delve.odds(t.area, t.fi, ids), r = Math.random();
    const res = r < p ? 'win' : r < p + (1 - p) * 0.5 ? 'part' : 'fail';
    const farmK = 1 + 0.15 * ids.filter(id => Skills.school(id) === 'farm').length;
    const got = {};
    for (const m of DELVE.loot[res]) Delve.scavenge(f, m, farmK, got);
    // 路上打的妖物
    let exp = 0, kills = 0;
    const foes = (f.enemies || []).map(e => Array.isArray(e) ? { id: e[0], L: LV193.nat(f, e[0]) || e[1] } : { id: e }).filter(e => ENEMIES[e.id] && !ENEMIES[e.id].boss);
    for (let i = 0; i < DELVE.fights[res] && foes.length; i++) {
      const e = U.pick(foes), d = ENEMIES[e.id], L = e.L || d.L || f.lv, P = lvPow(L);
      exp += Math.round((8 + 5 * P) * EX_NORMAL.exp); kills++;
      if (typeof Bestiary !== 'undefined' && Bestiary.seen) Bestiary.seen(e.id);
      if (d.drop && INGREDIENTS[d.drop[0]] && Math.random() < d.drop[1]) { G.stock[d.drop[0]] = (G.stock[d.drop[0]] || 0) + 1; got[INGREDIENTS[d.drop[0]].name] = (got[INGREDIENTS[d.drop[0]].name] || 0) + 1; }
      if (Math.random() < 0.3) { const n = U.randInt(Math.round(P * 3), Math.round(P * 6)); G.money += n; got['文'] = (got['文'] || 0) + n; }
      if ((d.tags || []).some(t => t === 'stone' || t === 'machine') && Math.random() < 0.5) { const n = U.randInt(2, 4); G.stone += n; got['石材'] = (got['石材'] || 0) + n; }
      if (typeof SOUL !== 'undefined' && G.po != null) { const n = Math.round(U.randInt(SOUL.drop.normal[0], SOUL.drop.normal[1]) * (SOUL.gain || 1)); G.po = (G.po || 0) + n; got['魄'] = (got['魄'] || 0) + n; }
    }
    if (res === 'fail') exp = foes.length ? Math.round((8 + 5 * lvPow(f.lv)) * EX_NORMAL.exp * 0.3) : 0;
    if (res === 'win' && AREA_CURIO[t.area] && Math.random() < 0.06) { const id = U.pick(AREA_CURIO[t.area]); got[`古玩「${State.addCurio(id)}」`] = 1; }
    // v164：帶著藏寶圖指的那一層，沒有被打回來就照圖挖出木箱（鎩羽而歸的話圖還留著）
    const dug = res !== 'fail' ? Oddity.dig(t.area, t.fi, false) : null;
    // 體力、經驗
    const cost = Delve.cost(t.area, t.fi) + (res === 'fail' ? 25 : 0), ups = [], gotE = [];
    for (const id of ids) {
      const c = G.companions[id];
      c.stamina = Math.max(0, Math.round(c.stamina - cost));
      if (exp > 0) {
        const lv0 = State.lv(id), n = Math.max(1, Math.round(exp * monExp(lv0))), u = State.gainExp(id, n); gotE.push(n);   // 照每個人的等級乘（dungeon.js 的 MON_EXP）
        if (u.length) ups.push(`${State.name(id)} Lv ${State.lv(id)}${Skills.newAt(id, lv0, State.lv(id)).map(s => `・習得「${s.name}」`).join('')}`);
      }
      if (res !== 'fail') Aff.add(c, 0.5);
    }
    G.stats.delves = (G.stats.delves || 0) + 1;
    const names = ids.map(id => State.name(id)).join('、');
    const loot = Object.keys(got).map(k => k === '文' ? `${U.n(got[k])} 文` : k === '石材' || k === '魄' ? `${k} +${got[k]}` : /^古玩/.test(k) ? k : `${k}×${got[k]}`).join('、');
    const head = { win: '滿載而歸', part: '小有收穫', fail: '敗下陣來' }[res];
    const text = `冒險隊（${names}）前往${A.name}・${f.name}：${head}。${res === 'fail' ? '路上吃了虧，大家帶著一身傷回來' : `打退了 ${kills} 群妖物`}${loot ? `，帶回 ${loot}` : dug ? '' : '，兩手空空'}${dug ? `，還照著藏寶圖挖出一只木箱：${dug.join('、')}` : ''}${gotE.length ? `；每人經驗 +${Math.min(...gotE) === Math.max(...gotE) ? gotE[0] : Math.min(...gotE) + '～' + Math.max(...gotE)}` : ''}。${ups.length ? `（升級：${ups.join('、')}）` : ''}`;
    if (typeof Journal !== 'undefined') Journal.add('🗡', text);
    return { res, text };
  },
  // 打烊：把今天的隊伍結算掉（隊伍先留著，等顧店的結算跑完再清）
  resolveAll() {
    Delve.report = [];
    for (const t of Delve.today()) { if (t.done) continue; t.done = true; const o = Delve.resolve(t); if (o) Delve.report.push(o); }
    return Delve.report;
  },
  clear() { if (G && G.teams) { G.teamPrev = G.teams.filter(t => t.day === G.day).map(t => ({ area: t.area, fi: t.fi, ids: [...t.ids] })); for (const t of G.teams) for (const id of t.ids) Tired115.worked()[id] = 2; G.teams = []; } },   // 冒險隊那天不算顧店，也不算休息（v115pace）
  reportHTML() { return Delve.report.map(o => `<div class="rumor ${o.res === 'win' ? 'good' : o.res === 'fail' ? 'bad' : ''}">🗡 ${U.esc(o.text)}</div>`).join(''); },
  // ---------- 介面 ----------
  tabHTML() {
    if (!Delve.open()) return '';
    const T = Delve.today(), max = Delve.maxTeams();
    const rows = [];
    for (let i = 0; i < max; i++) {
      const t = T[i];
      if (t) {
        const A = DUNGEONS[t.area], f = A.floors[t.fi];
        rows.push(`<div class="loc dv-team"><div class="loc-main"><b>第 ${CN_NUM[i + 1]}隊</b><small>${A.name}・第 ${t.fi + 1} 層 ${f.name}（Lv ${f.lv}）${Oddity.has(t.area, t.fi) ? '・🗺 帶著藏寶圖' : ''}</small>
          <div class="dv-heads">${t.ids.map(id => `<span class="dv-head"><img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt="">${U.esc(State.name(id))}</span>`).join('')}</div>
          <div class="sub">${Delve.oddsText(Delve.odds(t.area, t.fi, t.ids))}・今天不顧店，打烊時回來</div></div>
          <div><button class="btn sm" data-act="dvOpen" data-i="${i}">調整</button> <button class="btn sm" data-act="dvCancel" data-i="${i}">召回</button></div></div>`);
      } else if (i === T.length) {
        rows.push(`<div class="loc dv-team empty"><div class="loc-main"><b>第 ${CN_NUM[i + 1]}隊</b><small>還沒出發</small></div><div>${G.teamPrev && G.teamPrev[i] ? `<button class="btn sm" data-act="dvAgain" data-i="${i}">照上次</button> ` : ''}<button class="btn sm" data-act="dvOpen" data-i="${i}">編隊</button></div></div>`);
      }
    }
    // v164（作者 2026-12-20「藏寶圖派冒險隊去一直拿不到東西」→「改為冒險隊去挖也可以」）：以前只有夜裡親自走到那一層才挖得到。
    //   現在冒險隊去那一層也會挖（Oddity.dig，失敗回來的不算）。藏寶圖改成自己一個小標題；夜晚的夜間探索卡片也列出來（ui.js renderNight）
    const maps = Oddity.maps().map(m => `<span class="ex-chip sec">🗺 ${DUNGEONS[m.a] ? DUNGEONS[m.a].name : '？？？'}・第 ${m.f + 1} 層</span>`).join('');
    return `<h3 title="白天派 2～${Delve.maxSize()} 人去到過的祕境，收穫比晚上親自去少${max < 2 ? '' : '。可以同時派兩隊'}">冒險隊</h3><div class="locs">${rows.join('')}</div>${maps ? `<h3 class="tmap164">藏寶圖 <small>夜間探索走到那一層，或派冒險隊去，都挖得到</small></h3><div class="sec-items">${maps}</div>` : ''}`;
  },
  openDraft(slot) {
    const t = Delve.today()[slot], areas = Delve.areas();
    Delve.draft = t ? { slot, area: t.area, fi: t.fi, ids: [...t.ids] } : { slot: null, area: areas[0], fi: 0, ids: [] };
    Delve.modal();
  },
  modal() {
    const D = Delve.draft; if (!D) return;
    const areas = Delve.areas();
    if (!areas.includes(D.area)) { D.area = areas[0]; D.fi = 0; }
    const fl = Delve.floors(D.area);
    if (D.fi >= fl.length) D.fi = fl.length - 1;
    const f = fl[D.fi], max = Delve.maxSize();
    const cur = D.slot != null ? Delve.today()[D.slot] : null;
    const all = State.joined().filter(id => id !== 'player' && (D.ids.includes(id) || (cur && cur.ids.includes(id)) || (State.available(id) && !Delve.inTeam(id))));
    const cands = Rest166.ids(all, D.ids, () => Delve.modal());   // v166：「只看休息的」
    const cards = cands.map(id => {
      const c = G.companions[id], on = D.ids.includes(id), tired = c.stamina < DELVE.minSta;
      const sc = Skills.school(id);
      return `<button class="chef-card dv-card ${on ? 'on' : ''}" data-act="dvToggle" data-id="${id}" ${tired && !on ? 'disabled' : ''}><img class="pt" src="${portraitURL(LOOKS[id], 4)}" alt=""><div class="pk181"><div class="pk181-h"><b>${U.esc(State.name(id))}</b><span class="lv">Lv ${State.lv(id)}</span><span class="pk181-j">${Ops.jobTag(id)}</span></div>
        <div class="sub"><span class="pk181-a">${SCHOOL_NAME[sc] || ''}${Delve.isHealer(id) ? '・能療傷' : ''}</span>${Ops.staHTML(id)}${tired ? '<span class="red">太累了</span>' : ''}</div></div></button>`;
    }).join('');
    const p = D.ids.length >= 2 ? Delve.odds(D.area, D.fi, D.ids) : 0;
    UI.modal(`<h2>🗡 冒險隊${D.slot != null ? '・調整' : '・編隊'}</h2>
      <div class="dv-row"><span>祕境：</span>${areas.map(a => `<button class="fchip ${a === D.area ? 'on' : ''}" data-act="dvArea" data-a="${a}">${Oddity.maps().some(m => m.a === a) ? '🗺 ' : ''}${DUNGEONS[a].name}</button>`).join('')}</div>
      <div class="dv-row"><span>樓層：</span>${fl.map((x, i) => `<button class="fchip ${i === D.fi ? 'on' : ''}" data-act="dvFloor" data-f="${i}">${Oddity.has(D.area, i) ? '🗺 ' : ''}${i + 1}・${x.name}<small> Lv ${x.lv}</small></button>`).join('')}</div>
      ${Delve.mayHTML(D.area, D.fi)}
      ${Rest166.chip(all, '<button class="fchip" data-act="dv217">幫我挑</button>')}<div class="chef-list pk181-l">${cards || `<p class="hint">${Rest166.on ? '沒有在休息的夥計' : '沒有可以派出去的夥計'}</p>`}</div>
      <div class="dv-odds">已選 <b>${D.ids.length}</b>/${max} 人${D.ids.length >= 2 ? `　此行：<b class="${p >= 0.65 ? 'g' : p < 0.45 ? 'red' : ''}">${Delve.oddsText(p)}</b>` : ''}</div>`,
    [{ text: '取消' }, { text: D.ids.length < 2 ? '至少選兩人' : '出發', cls: 'primary', disabled: D.ids.length < 2, keep: true, fn: () => {
      if (D.ids.length < 2) { UI.toast('一隊至少要兩個人', 'bad'); return; }
      if (!Delve.send(D.area, D.fi, D.ids, D.slot)) { UI.toast('這一隊排不出去', 'bad'); return; }
      Act180.done('in_pack'); UI.closeModal(); UI.toast(`冒險隊出發前往${DUNGEONS[D.area].name}！`, 'good'); Delve.draft = null; Delve.refresh();
    } }], { wide: true, cls: 'dv-modal' });
  },
  refresh() { if (UI.renderTabBody) UI.renderTabBody(); if (typeof Game !== 'undefined' && Game.refreshIdle) Game.refreshIdle(); if (UI.renderFeedPrep && Game.phase === 'prep') UI.renderFeedPrep(); },
  act(a, ds) {
    const D = Delve.draft;
    if (a === 'dvOpen') return Delve.openDraft(ds.i != null && Delve.today()[+ds.i] ? +ds.i : null);
    if (a === 'dvCancel') { Delve.cancel(+ds.i); return Delve.refresh(); }
    if (a === 'dvAgain') {
      const p = G.teamPrev && G.teamPrev[+ds.i];
      if (!p || !Delve.send(p.area, p.fi, p.ids.filter(id => G.companions[id]))) UI.toast('上次那一隊現在排不出去（有人不在或太累）', 'bad');
      return Delve.refresh();
    }
    if (!D) return;
    if (a === 'dvArea') { D.area = ds.a; D.fi = Delve.floors(D.area).length - 1; }
    if (a === 'dvFloor') D.fi = +ds.f;
    if (a === 'dvToggle') {
      if (D.ids.includes(ds.id)) D.ids = D.ids.filter(x => x !== ds.id);
      else if (D.ids.length >= Delve.maxSize()) UI.toast(`這個規模的客棧，一隊最多 ${Delve.maxSize()} 人`, 'bad');
      else D.ids.push(ds.id);
    }
    Delve.modal();
  },
};
// 在冒險隊裡的人，今天不在客棧
(function () {
  const av0 = Layers.below('State.available', 'v25party', State);
  Layers.add('State.available', 'v25party', function (id) { if (Delve.inTeam(id)) return false; return av0.apply(this, arguments); }, State);
  const ds0 = Layers.below('State.dayStart', 'v25party', State);
  Layers.add('State.dayStart', 'v25party', function () { if (G.teams) G.teams = G.teams.filter(t => t.day === G.day && !t.done); return ds0.apply(this, arguments); }, State);
})();

// ============================================================
//  田園：新種子、奇遇、藏寶圖
// ============================================================
Object.assign(CROPS, {
  radish:    { name: '蘿蔔', seed: 2,  days: 2, yield: [6, 9], item: 'radish',    seasons: [2, 3] },
  bamboo:    { name: '竹筍', seed: 4,  days: 3, yield: [4, 7], item: 'bamboo',    seasons: [0] },
  lotusroot: { name: '蓮藕', seed: 4,  days: 4, yield: [5, 8], item: 'lotusroot', seasons: [1, 2] },
  redbean:   { name: '紅豆', seed: 3,  days: 3, yield: [6, 9], item: 'redbean',   seasons: [1, 2] },
  sesame:    { name: '芝麻', seed: 3,  days: 3, yield: [5, 8], item: 'sesame',    seasons: [1, 2] },
  pepper:    { name: '花椒', seed: 4,  days: 4, yield: [5, 8], item: 'pepper',    seasons: [2, 3] },
  dates:     { name: '棗樹', seed: 6,  days: 5, yield: [5, 8], item: 'dates',     seasons: [2] },
  cumin:     { name: '孜然', seed: 5,  days: 4, yield: [4, 7], item: 'cumin',     seasons: [1] },
  ginseng:   { name: '人參', seed: 60, days: 9, yield: [1, 2], item: 'ginseng',   seasons: [2, 3], needFarmer: true },
});
{ // 迴光果留在最後一列
  const h = CROPS.huiguang; if (h) { delete CROPS.huiguang; CROPS.huiguang = h; }
}
const FARM_FIND = { harvest: 0.03, perFarmer: 0.01, cap: 0.06, tend: 0.008 };
const Oddity = {
  // v159：頭目的巢穴（lair39）不算一層，藏寶圖不會指到那裡；舊存檔指到巢穴的圖改指前一層，前一層已經有圖就收掉
  maps() {
    if (!G.tmaps) G.tmaps = [];
    if (!G.tmaps._v159) {
      const out = [];
      for (const m of G.tmaps) {
        const A = DUNGEONS[m.a]; if (!A) continue;
        let f = m.f; while (f > 0 && A.floors[f] && A.floors[f].lair39) f--;
        if (A.floors[f] && !A.floors[f].lair39 && !out.some(x => x.a === m.a && x.f === f)) out.push({ a: m.a, f });
      }
      G.tmaps = out; Object.defineProperty(G.tmaps, '_v159', { value: true });
    }
    return G.tmaps;
  },
  // 藏寶圖可以指到的層：到過的（後山礦坑多算下一層），不含頭目巢穴
  mapPool() {
    const R = (G.dungeon && G.dungeon.reach) || {}, pool = [];
    for (const a in DUNGEONS) { const A = DUNGEONS[a]; if (A.town || A.hide245) continue; const n = Math.min(A.floors.length, (R[a] || 0) + (a === 'quarry' ? 1 : 0)); for (let f = 0; f < n; f++) if (!A.floors[f].lair39 && !Oddity.maps().some(m => m.a === a && m.f === f)) pool.push({ a, f }); }
    return pool;
  },
  mapLeft() { return Oddity.mapPool().length; },   // v147：還有幾處能給藏寶圖
  giveMap() {
    const pool = Oddity.mapPool();
    if (!pool.length) return null;
    const m = U.pick(pool); Oddity.maps().push(m);
    return `藏寶圖（${DUNGEONS[m.a].name}・第 ${m.f + 1} 層）`;
  },
  // 回傳一句描述
  find() {
    const ng = typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng();
    const kind = U.weighted([['rumor', 3], ['map', 3], ['curio', 3], ['jar', 3], ['stone', 1], ['seed', ng ? 1 : 0]]);
    let t = null;
    if (kind === 'rumor') {
      const mr = typeof Secrets !== 'undefined' ? Secrets.giveRumor('market') : null;
      if (mr) t = `土裡翻出一截竹簡，上面寫著：「${mr}」`;
      else { const ru = State.makeRumor(); if (ru) t = `鋤頭勾起一片舊菜單，還認得出幾個字：「${ru.text}」`; }
    }
    if (kind === 'map' || (kind === 'rumor' && !t)) { const m = Oddity.giveMap(); if (m) t = `土裡埋著一只油紙包，裡面是一張${m}`; }
    if (kind === 'curio') t = `鋤頭噹的一聲敲到了硬東西，是一件古玩「${State.addCurio(U.pick(['herbgourd', 'lacquer', 'windchime', 'oldcoin', 'chessjade']))}」`;
    if (kind === 'stone') { const n = U.randInt(4, 8); G.stone += n; t = `田埂下挖出幾塊上好的青石（石材 +${n}）`; }
    if (kind === 'seed') { State.giveSeed('huiguang', 1); t = `菜葉底下藏著一顆會發光的種子（${FARM.seedName.huiguang}×1）`; }
    if (!t) { const n = U.randInt(6, 18) * 10; G.money += n; t = `土裡挖出一只前人埋的錢罐（${U.n(n)} 文）`; }
    G.stats.oddities = (G.stats.oddities || 0) + 1;
    if (typeof Journal !== 'undefined') Journal.add('🌱', '田園奇遇：' + t);
    return t;
  },
  farmers() { return State.joined().filter(id => State.available(id) && G.companions[id].job === 'farm'); },
  // v164（作者 2026-12-20「改為冒險隊去挖也可以」）：照著藏寶圖挖出木箱，夜裡親自去和冒險隊都用這一個。
  //   那一層沒有圖回傳 null；有的話把圖收掉，回傳挖到的東西（一項一句）。run 是夜探中（東西記進這一趟的收穫）
  has(areaId, fi) { return Oddity.maps().some(m => m.a === areaId && m.f === fi); },
  dig(areaId, fi, run) {
    const L = Oddity.maps(), i = L.findIndex(m => m.a === areaId && m.f === fi);
    if (i < 0) return null;
    L.splice(i, 1);
    const got = [], A = DUNGEONS[areaId];
    const cid = AREA_CURIO[areaId] ? U.pick(AREA_CURIO[areaId]) : null;
    got.push(`古玩「${run ? Explore.gCurio(cid, true) : State.addCurio(cid, true)}」`);
    const n = Math.round(U.randInt(60, 120) * lvPow((A && A.floors[fi] && A.floors[fi].lv) || 1));
    if (run) Explore.gMoney(n); else G.money += n;
    got.push(`${U.n(n)} 文`);
    if (Math.random() < 0.3) got.push(run ? Explore.gTreasureTool() : State.treasureTool());
    return got;
  },
};
(function () {
  const h0 = Layers.below('State.harvest', 'v25party', State);
  Layers.add('State.harvest', 'v25party', function () {
    const out = h0.apply(this, arguments);
    if (out) {
      const p = Math.min(FARM_FIND.cap, FARM_FIND.harvest + FARM_FIND.perFarmer * Oddity.farmers().filter(id => Skills.school(id) === 'farm').length);
      if (Math.random() < p) return `${out}　✦ 奇遇：${Oddity.find()}`;
    }
    return out;
  }, State);
  const a0 = Layers.below('State.advanceDay', 'v25party', State);
  Layers.add('State.advanceDay', 'v25party', function () {
    const tend = Oddity.farmers().length > 0 && G.farm.some(p => p.crop);
    const out = a0.apply(this, arguments);
    if (tend && Math.random() < FARM_FIND.tend && Array.isArray(out)) out.push(`田園奇遇：${Oddity.find()}。`);
    if (Kid.day() && Array.isArray(out)) out.push(`門口來了個揹著大木箱的孩子。古玩童${KID.name}今天要在客棧住一晚。（夜裡可以拿古玩跟他換東西）`);
    return out;
  }, State);
  // 帶著藏寶圖到了那一層
  if (typeof Explore !== 'undefined') {
    const e0 = Layers.below('Explore.enter', 'v25party', Explore);
    Layers.add('Explore.enter', 'v25party', function (fi) {
      const out = e0.apply(this, arguments);
      const r = Explore.run;
      const got = r && !r.arena ? Oddity.dig(r.areaId, fi, true) : null;
      if (got) {
        Explore.log(`照著藏寶圖上的記號，你們在角落挖出了一只木箱：${got.join('、')}！`, 'loot');
        if (!Explore.headless && Explore.render && !r.over) Explore.render();
      }
      return out;
    }, Explore);
  }
})();

// ============================================================
//  古玩童
// ============================================================
const KID = {
  id: 'curiokid', name: '阿拾', title: '古玩童', dom: 6,
  bio: '揹著一只比人還高的木箱，走遍各州收舊貨的孩子。問他幾歲，他不回答，也沒人見他長高過。跟他換東西，光有銀子不行，還得拿出「有故事的東西」。',
  hello: ['掌櫃的，有沒有「有故事的東西」？我拿好東西跟你換。', '銀子我也收，可是光拿銀子來不行，銀子沒有故事。', '我這箱子裡什麼都有，就是沒有不講價的東西。', '這一趟我只住一晚。箱子裡有幾樣東西，下回來就沒了。', '你那件古玩，上面有很老很老的手印。我喜歡。'],
  bye: ['成交。放心，我給它找個好人家。', '嘿嘿，這筆不虧——我是說你不虧。', '好東西也要看是給誰。'],
};
Object.assign(LOOKS, { curiokid: { skin: '#f6dcc0', hair: '#3a2a20', style: ['twinbuns', 'headband'], acc: '#c8a040', cloth: '#7a5a9a', clothS: '#5a3e78', accent: '#f0d070', pants: '#3a2a48' } });
// cost：要付的古玩總價值；money：另外要付的銀兩；want：指定的古玩（即期）
// v147（2026-12-18）：價錢重訂。古玩在當鋪能照價變賣，所以「古玩價值＋另付銀兩」就是這樣東西的總價：
//  ・別處買得到的（縮地符 400、回春丹 140、回氣丹 60、珍稀食材、後悔藥 1500、珍品兵器 4200、珍品飾品 4500）總價壓在市價以下
//  ・魄（1 魄換 50 文）照市價，免得買來再換錢就賺
//  ・飾品只換珍品（以前會抽到 160 文的小飾品，也會抽到夥伴的信物）
const KID_GOODS = {
  warp:    { name: () => `${typeof WARP !== 'undefined' ? WARP.name : '縮地符'} ×2`, cost: 300, money: 400, stock: 2, cond: () => typeof Warp !== 'undefined', give: () => Warp.give(2) },
  pill:    { name: () => `${POTIONS.pill.name} ×2`, cost: 140, money: 100, stock: 2, cond: () => !!POTIONS.pill, give: () => { G.potions.pill = (G.potions.pill || 0) + 2; } },
  elixir:  { name: () => `${POTIONS.elixir.name} ×1`, cost: 400, money: 400, stock: 2, cond: () => !!POTIONS.elixir, give: () => { G.potions.elixir = (G.potions.elixir || 0) + 1; } },
  qi:      { name: () => `${POTIONS.qipill.name} ×3`, cost: 90, money: 60, stock: 2, cond: () => !!POTIONS.qipill, give: () => { G.potions.qipill = (G.potions.qipill || 0) + 3; } },
  rare:    { name: () => '珍稀食材 ×3', cost: 140, money: 100, stock: 2, give: () => { const got = []; for (let i = 0; i < 3; i++) { const id = U.pick(State.rareIds().filter(k => !INGREDIENTS[k].xian && INGREDIENTS[k].price >= 50)); G.stock[id] = (G.stock[id] || 0) + 1; got.push(INGREDIENTS[id].name); } return got.join('、'); } },
  stone:   { name: () => '石材 ×20', cost: 200, money: 100, stock: 2, give: () => { G.stone += 20; } },
  po:      { name: () => '魄 ×30', cost: 500, money: 1000, stock: 2, cond: () => typeof Soul !== 'undefined', give: () => { G.po = (G.po || 0) + 30; } },
  tmap:    { name: () => '藏寶圖 ×1', cost: 450, money: 400, stock: 1, cond: () => G.unlocks.explore && Oddity.mapLeft() > 0, give: () => Oddity.giveMap() || (G.money += 850, '（沒有新的藏寶處，退回 850 文）') },
  seed:    { name: () => `${FARM.seedName.huiguang} ×1`, cost: 600, money: 700, stock: 2, cond: () => typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng(), give: () => State.giveSeed('huiguang', 1) },
  regret:  { name: () => `${RELICS.pill.name} ×1`, cost: 600, money: 700, stock: 1, cond: () => typeof Regret !== 'undefined', give: () => Regret.give('pill', 1) },
  tool:    { name: () => '寶物道具 ×1', cost: 1500, money: 1500, stock: 1, cond: () => State.month() >= 4, give: () => State.treasureTool() },
  weapon:  { name: () => `${typeof Tier !== 'undefined' ? Tier.name(3) : '珍品'}兵器 ×1`, cost: 1400, money: 1700, stock: 1, cond: () => typeof Armory !== 'undefined', give: () => `兵器「${Armory.give(Armory.pick(3))}」` },
  trinket: { name: () => `${typeof Tier !== 'undefined' ? Tier.name(3) : '珍品'}飾品 ×1`, cost: 1200, money: 2000, stock: 1, cond: () => Kid.fineTrinkets().length > 0, give: () => Kid.giveTrinket(U.pick(Kid.fineTrinkets())) },
  doll189: { name: () => `${POTIONS[DOLL189.id].name} ×1`, cost: 900, money: 900, stock: 1, cond: () => false, give: () => Doll189.give(1) },   // v189：不跟其他貨一起抽，offers 裡另外低機率多帶一個
  // —— 即期：只有這一次來訪才有 ——
  s_glass:  { name: () => `${RELICS.glass.name} ×1`, want: 'sundial', money: 1500, timed: true, cond: () => typeof Regret !== 'undefined', give: () => Regret.give('glass', 1) },
  s_weapon: { name: () => `${typeof Tier !== 'undefined' ? Tier.name(4) : '稀世'}兵器 ×1`, want: 'swordtassel', money: 2000, timed: true, cond: () => typeof Armory !== 'undefined' && State.month() >= 6, give: () => `兵器「${Armory.give(Armory.pick(4))}」` },
  s_recipe: { name: () => '古食譜（四階以上）', want: 'oldmenu', money: 1500, timed: true, cond: () => RECIPES.some(r => !G.recipes[r.id] && r.tier >= 4 && Cookbook.ok(r, 'explore')), give: () => { const r = State.learnRandom(5, null, 4); return r ? `學會了「${r.name}」` : null; } },
  s_herb:   { name: () => '千年人參 ×8', want: 'herbgourd', money: 0, timed: true, give: () => { G.stock.ginseng = (G.stock.ginseng || 0) + 8; } },
  s_po:     { name: () => '魄 ×80', want: 'soulbell', money: 3300, timed: true, cond: () => typeof Soul !== 'undefined', give: () => { G.po = (G.po || 0) + 80; } },
  s_tool:   { name: () => '寶物道具 ×1', want: 'luban', money: 1500, timed: true, give: () => State.treasureTool() },
  s_warp:   { name: () => `${typeof WARP !== 'undefined' ? WARP.name : '縮地符'} ×5`, want: 'windchime', money: 1400, timed: true, cond: () => typeof Warp !== 'undefined', give: () => Warp.give(5) },
  s_map:    { name: () => '藏寶圖 ×2', want: 'chessjade', money: 1500, timed: true, cond: () => G.unlocks.explore && Oddity.mapLeft() >= 2, give: () => [Oddity.giveMap(), Oddity.giveMap()].filter(Boolean).join('、') || null },
};
const KID_WANTS = ['starplate', 'coral', 'mechbird', 'foxmask', 'inkpaint', 'tideshell', 'lacquer', 'soulbell'];   // 只在這裡換得到的飾品，各指定一件古玩
const Kid = {
  sel: null, pay: [],
  day(d = G.day) { return State.month(d) % 2 === 0 && State.dom(d) === KID.dom; },
  here() { return typeof G !== 'undefined' && G && Kid.day(); },
  // 飾品（stats 模組的 TRINKETS）：only=true 只列「只有古玩童有」的
  trinkets(only) {
    if (typeof TRINKETS === 'undefined') return [];
    return Object.keys(TRINKETS).filter(k => !!TRINKETS[k].curioOnly === !!only && !TRINKETS[k].unique && !(only && (G.trinkets || []).includes(k)));
  },
  giveTrinket(k) {
    if (!k || typeof TRINKETS === 'undefined' || !TRINKETS[k]) return null;
    if (typeof Gear !== 'undefined' && Gear.give) Gear.give('trinket', k); else (G.trinkets = G.trinkets || []).push(k);
    return `飾品「${TRINKETS[k].name}」`;
  },
  // v147：古玩童換的飾品只挑珍品、手上還沒有的
  fineTrinkets() { if (typeof TRINKETS === 'undefined') return []; return Object.keys(TRINKETS).filter(k => { const T = TRINKETS[k]; return T.tier === 3 && T.price > 0 && !T.unique && !T.curioOnly && !(G.trinkets || []).includes(k); }); },
  wantOf(k, i) { const c = TRINKETS[k].curioOnly; return typeof c === 'string' && CURIOS[c] ? c : KID_WANTS[i % KID_WANTS.length]; },
  def(o) {
    if (o.t) { const T = typeof TRINKETS !== 'undefined' && TRINKETS[o.t]; return T ? { name: () => `飾品「${T.name}」`, desc: T.desc || '', want: o.w, timed: true, give: () => Kid.giveTrinket(o.t) } : null; }
    return KID_GOODS[o.k] || null;
  },
  offers() {
    if (G.kid && G.kid.day === G.day) return G.kid.offers;
    const ok = (k) => { const d = KID_GOODS[k]; try { return !d.cond || d.cond(); } catch (e) { return false; } };
    const base = U.shuffle(Object.keys(KID_GOODS).filter(k => !KID_GOODS[k].timed && ok(k))).slice(0, 6);
    const timed = U.shuffle(Object.keys(KID_GOODS).filter(k => KID_GOODS[k].timed && ok(k)));
    // 手上剛好有的指定古玩優先排一樣，免得永遠對不上
    timed.sort((a, b) => (G.curios.includes(KID_GOODS[b].want) ? 1 : 0) - (G.curios.includes(KID_GOODS[a].want) ? 1 : 0));
    const offers = base.map(k => ({ k, left: KID_GOODS[k].stock || 1 })).concat(timed.slice(0, 2).map(k => ({ k, left: 1 })));
    const ex = U.shuffle(Kid.trinkets(true)).slice(0, 2);
    ex.forEach((t, i) => offers.push({ t, w: Kid.wantOf(t, Object.keys(TRINKETS).indexOf(t) + i), left: 1 }));
    if (Math.random() < DOLL189.kidP) offers.push({ k: 'doll189', left: 1 });   // v189：替劫木偶
    G.kid = { day: G.day, offers, n: ((G.kid && G.kid.n) || 0) + 1 };
    return offers;
  },
  payable() { return G.curios.map((id, i) => ({ id, i })).filter(x => CURIOS[x.id] && !CURIOS[x.id].unique); },
  sum() { return Kid.pay.reduce((s, i) => s + ((CURIOS[G.curios[i]] || {}).value || 0), 0); },
  // v168（作者 2026-12-20）：付款的古玩同一種合成一格，點一下放一件、按「－」拿回一件；加「幫我挑」
  icon(id, px) { return typeof I38 !== 'undefined' && I38.has('c38:' + id) ? I38.img('c38:' + id, px) : typeof ItemIcon !== 'undefined' ? ItemIcon.img('c:' + id, px) : ''; },
  payAdd(id) { const x = Kid.payable().find(x => x.id === id && !Kid.pay.includes(x.i)); if (x) Kid.pay.push(x.i); },
  payDrop(id) { for (let j = Kid.pay.length - 1; j >= 0; j--) if (G.curios[Kid.pay[j]] === id) { Kid.pay.splice(j, 1); return; } },
  // 幫我挑：湊到價錢、多給的越少越好
  //   ・今天別的貨指名要的古玩先留著，真的湊不到才拿
  //   ・古玩童會指名要的那幾種，盡量留最後一件
  //   ・多給一樣多時，從件數多的那幾種拿
  autoPick(cost) {
    const n = {};
    for (const x of Kid.payable()) if (CURIOS[x.id].value > 0) n[x.id] = (n[x.id] || 0) + 1;
    const ids = Object.keys(n);
    if (!(cost > 0) || ids.reduce((s, id) => s + n[id] * CURIOS[id].value, 0) < cost) return false;
    const today = {};
    for (const o of Kid.offers()) { if (o.left <= 0) continue; const d = Kid.def(o); if (d && d.want) today[d.want] = (today[d.want] || 0) + 1; }
    const ever = new Set(KID_WANTS.concat(Object.keys(KID_GOODS).map(k => KID_GOODS[k].want).filter(Boolean)));
    const pen = (id, k) => {
      const over = k - Math.max(0, n[id] - (today[id] || 0));
      return k / n[id] + (over > 0 ? 5000 * over : 0) + (k > 0 && k === n[id] && ever.has(id) ? 150 : 0);
    };
    // 每一種古玩拿幾件（有上限的背包）；超過「價錢＋最貴一件」的組合一定可以少拿一件，不用算
    const cap = cost + Math.max(...ids.map(id => CURIOS[id].value)) - 1, take = [];
    let dp = new Array(cap + 1).fill(Infinity); dp[0] = 0;
    for (const id of ids) {
      const v = CURIOS[id].value, nx = new Array(cap + 1).fill(Infinity), tk = new Array(cap + 1).fill(0);
      for (let s = 0; s <= cap; s++) {
        if (dp[s] === Infinity) continue;
        for (let k = 0; k <= n[id] && s + k * v <= cap; k++) { const p = dp[s] + pen(id, k); if (p < nx[s + k * v]) { nx[s + k * v] = p; tk[s + k * v] = k; } }
      }
      dp = nx; take.push(tk);
    }
    let best = -1, bs = Infinity;
    for (let s = cost; s <= cap; s++) if (s - cost + dp[s] < bs) { bs = s - cost + dp[s]; best = s; }
    if (best < 0) return false;
    Kid.pay = [];
    for (let g = ids.length - 1, s = best; g >= 0; g--) { const k = take[g][s]; for (let c = 0; c < k; c++) Kid.payAdd(ids[g]); s -= k * CURIOS[ids[g]].value; }
    return true;
  },
  payHTML(d) {
    const cnt = {}, on = {}, sum = Kid.sum();
    for (const x of Kid.payable()) cnt[x.id] = (cnt[x.id] || 0) + 1;
    for (const i of Kid.pay) on[G.curios[i]] = (on[G.curios[i]] || 0) + 1;
    const list = Object.keys(cnt).sort((a, b) => CURIOS[a].value - CURIOS[b].value || CURIOS[a].name.localeCompare(CURIOS[b].name)).map(id => {
      const k = on[id] || 0;
      return `<span class="kid-pk168 ${k ? 'on' : ''}"><button class="kid-pk168-add" data-act="kidPay" data-id="${id}" ${k >= cnt[id] ? 'disabled' : ''}>${Kid.icon(id, 20)}<b>${CURIOS[id].name}</b><small>${CURIOS[id].value}</small><i>${k ? `${k}/${cnt[id]}` : `×${cnt[id]}`}</i></button>${k ? `<button class="kid-pk168-del" data-act="kidUnpay" data-id="${id}" title="拿回一件">－</button>` : ''}</span>`;
    }).join('');
    const over = sum > d.cost ? `<small class="kid-over168">多給了 ${sum - d.cost}</small>` : '';
    return `<div class="kid-pay"><div class="kid-pay168-h"><b>拿哪幾件古玩換「${d.name()}」？</b>${list ? '<button class="btn sm" data-act="kidAuto">幫我挑</button>' : ''}</div>
      ${list ? '<small class="kid-tip168">點一下放上一件</small>' : ''}<div class="kid-curios">${list || '<small>身上沒有能換的古玩。</small>'}</div>
      <div class="kid-sum">已放上 <b class="${sum >= d.cost ? 'g' : 'red'}">${sum}</b> / ${d.cost}（不找零）${over}　${Kid.pay.length ? '<button class="btn sm" data-act="kidClear">全部拿回</button>' : ''}<button class="btn sm primary" data-act="kidTrade" data-i="${Kid.sel}" ${sum >= d.cost ? '' : 'disabled'}>成交</button></div></div>`;
  },
  trade(i) {
    const o = Kid.offers()[i], d = o && Kid.def(o);
    if (!o || !d || o.left <= 0) return null;
    if (d.timed && d.cond && !d.cond()) return null;   // v200：今晚已經給不出來了（菜都學會、藏寶處不夠），先不要收東西
    if (d.want) {
      const at = G.curios.indexOf(d.want); if (at < 0) return null;
      G.curios.splice(at, 1);
    } else {
      if (Kid.sum() < d.cost) return null;
      [...Kid.pay].sort((a, b) => b - a).forEach(j => G.curios.splice(j, 1));
    }
    o.left--; Kid.pay = []; Kid.sel = null;
    const r = d.give();
    G.stats.kidTrades = (G.stats.kidTrades || 0) + 1;
    const txt = typeof r === 'string' && r ? r : d.name();
    if (typeof Journal !== 'undefined') Journal.add('🧸', `跟古玩童換到：${txt}`);
    return txt;
  },
  cardHTML() {
    return `<div class="lcard visitor kid"><img class="pt" src="${portraitURL(LOOKS.curiokid, 4)}" alt="">
      <div class="lc-main"><b>${KID.name}</b><small>${KID.title}・只住今晚</small><div class="sub">${KID.bio}</div></div>
      <button class="btn sm" data-act="kidOpen">換東西</button></div>`;
  },
  modal(msg) {
    const offers = Kid.offers();
    const rows = offers.map((o, i) => {
      const d = Kid.def(o); if (!d) return '';
      const sold = o.left <= 0, has = d.want ? G.curios.includes(d.want) : true;
      const price = d.want ? `要「<b class="${has ? 'g' : 'red'}">${CURIOS[d.want].name}</b>」` : `古玩價值 <b>${d.cost}</b>`;
      const btn = sold ? '<small>換走了</small>' : d.want ? `<button class="btn sm" data-act="kidTrade" data-i="${i}" ${has ? '' : 'disabled'}>交換</button>` : `<button class="btn sm ${Kid.sel === i ? 'on' : ''}" data-act="kidSel" data-i="${i}">${Kid.sel === i ? '挑古玩中' : '交換'}</button>`;
      return `<div class="shop-item kid-item ${d.timed ? 'timed' : ''} ${sold ? 'sold' : ''}"><div><b>${d.name()}</b>${d.timed ? '<span class="kid-tag">只限這次</span>' : ''}<small>${price}${d.desc ? `・${d.desc}` : ''}${!d.timed && o.left > 1 ? `・剩 ${o.left}` : ''}</small></div>${btn}</div>`;
    }).join('');
    let payHTML = '';
    if (Kid.sel != null && offers[Kid.sel] && Kid.def(offers[Kid.sel])) payHTML = Kid.payHTML(Kid.def(offers[Kid.sel]));
    // v168：視窗已經開著（挑古玩時一直重畫）就留在原本捲到的位置，阿拾也不換台詞
    const body0 = document.querySelector('.kid-modal .modal-body'), top = body0 ? body0.scrollTop : 0;
    Kid.say = msg || (body0 && Kid.say) || U.pick(KID.hello);
    UI.modal(`<h2>🧸 古玩童・${KID.name}</h2>
      <p class="kid-say"><img class="pt" src="${portraitURL(LOOKS.curiokid, 3)}" alt="">「${Kid.say}」</p>
      <div class="shop-list">${rows}</div>${payHTML}
      ${Kid.ownHTML()}`, [{ text: '改天再說' }], { wide: true, cls: 'kid-modal' });
    const body = document.querySelector('.kid-modal .modal-body');
    if (body && body0) body.scrollTop = top;
  },
  // v161（作者 2026-12-20）：身上的古玩改成圖示＋名稱＋數量，同一件合在一起
  ownHTML() {
    const n = {};
    for (const id of G.curios) if (CURIOS[id]) n[id] = (n[id] || 0) + 1;
    const L = Object.keys(n).map(id => `<span class="kid-own161">${Kid.icon(id, 20)}<b>${CURIOS[id].name}</b>${n[id] > 1 ? `<i>×${n[id]}</i>` : ''}</span>`).join('');
    return `<div class="kid-own161s"><small>身上的古玩（${G.curios.length} 件）</small>${L || '<span class="kid-none161">一件也沒有</span>'}</div>`;
  },
  act(a, ds) {
    if (!Kid.here()) return;
    if (a === 'kidOpen') { Kid.sel = null; Kid.pay = []; return Kid.modal(); }
    if (a === 'kidSel') {
      Kid.sel = Kid.sel === +ds.i ? null : +ds.i; Kid.pay = []; Kid.modal();
      const p = document.querySelector('.kid-modal .kid-pay'); if (p) p.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (a === 'kidPay') { Kid.payAdd(ds.id); return Kid.modal(); }
    if (a === 'kidUnpay') { Kid.payDrop(ds.id); return Kid.modal(); }
    if (a === 'kidClear') { Kid.pay = []; return Kid.modal(); }
    if (a === 'kidAuto') {
      const o = Kid.offers()[Kid.sel], d = o && Kid.def(o);
      if (d && !Kid.autoPick(d.cost)) UI.toast('身上的古玩加起來不夠', 'bad');
      return Kid.modal();
    }
    if (a === 'kidTrade') {
      const t = Kid.trade(+ds.i);
      if (!t) { UI.toast('還換不了', 'bad'); return Kid.modal(); }
      Act180.done('in_goods');
      UI.toast(`換到了：${t}`, 'good');
      if (UI.renderTop) UI.renderTop();
      if (UI.renderNight && Game.phase === 'night') UI.renderNight();
      return Kid.modal(U.pick(KID.bye));
    }
  },
};

// ============================================================
//  表演者的招牌特性與動作
// ============================================================
const SHOW_TRAIT = {
  ruyan:    { name: '欲知後事', act: '說書・拍案', desc: '同一層的客人聽得捨不得走，多點一碟小菜：菜錢 +6%', bill: 0.06 },
  hongxiao: { name: '紅裙如火', act: '胡旋舞', desc: '同一層的客人看得出手大方：小費 +12%', tip: 0.12 },
  xiaoqi:   { name: '碗碗相疊', act: '頂碗・拋接', desc: '看得目不轉睛：同一層等菜、排隊的耐心再 +10%', calm: 0.10 },
  guqu:     { name: '曲高客貴', act: '琵琶', desc: '琵琶聲傳到街上：出手闊綽的客人更常上門', rich: 0.25 },
  haire:    { name: '潮平夜靜', act: '漁歌', desc: '歌聲飄進客房：住客每天心情 +4', lodge: 4 },
};
(function () {
  if (typeof Sim === 'undefined' || typeof Stage === 'undefined') return;
  const in0 = Layers.below('Sim.init', 'v25party', Sim);
  Layers.add('Sim.init', 'v25party', function () {
    const out = in0.apply(this, arguments);
    this.showBill1 = this.showBill2 = 0;
    for (const w of this.perfs || []) {
      const T = SHOW_TRAIT[w.id]; if (!T || w.duo) continue;   // v160：兩個人同台的不用各自的招牌，換成雙人的（下面 Duo160.apply）
      const k = DecorLv.perf() * (w.fat == null ? 1 : w.fat), up = w.x >= SCENE.F2;
      w.trait = T;
      if (T.bill) { if (up) this.showBill2 += T.bill * k; else this.showBill1 += T.bill * k; }
      if (T.tip) { if (up) this.perfTip2 += T.tip * k; else this.perfTip1 += T.tip * k; }
      if (T.calm) { if (up) this.calm2 = Math.min(SHOW.cap + 0.1, this.calm2 + T.calm * k); else this.calm1 = Math.min(SHOW.cap + 0.1, this.calm1 + T.calm * k); }
      if (T.rich && this.dec) this.dec.rich = (this.dec.rich || 0) + T.rich * k;
      if (T.lodge) for (const l of G.lodgers) l.sat = U.clamp(l.sat + T.lodge * k, 0, 100);
      this.log(`🎭 ${w.name}・${T.act}——「${T.name}」`, 'sys');
    }
    Duo160.apply(this);
    return out;
  }, Sim);
  const pl0 = Layers.below('Sim.payAndLeave', 'v25party', Sim);
  Layers.add('Sim.payAndLeave', 'v25party', function (p) {
    const r0 = this.stats.revenue;
    const out = pl0.apply(this, arguments);
    const k = p && p.upstairs ? this.showBill2 : this.showBill1;
    if (k > 0) { const b = Math.round((this.stats.revenue - r0) * k); if (b > 0) { G.money += b; this.stats.revenue += b; this.stats.showBill = (this.stats.showBill || 0) + b; } }
    return out;
  }, Sim);
  // 表演台上的動作（畫在人物之後）
  // v161（作者 2026-12-20：「表演的人動作太快，有點像在抖動；各種表演應該要有不同的表現」）：
  //   原本拿 e.phase 當時間，stage.js 每一格照遊戲分鐘把 phase 往上加（一倍速每秒 +18），人的動作和道具都快了將近二十倍，看起來在抖。
  //   現在一律用現實的秒數（Show157.clock：Life32.now() 加上每個人錯開的 e.phase），人的動作（Life32.drawAct）和這裡的道具用同一個時鐘。
  //   ・柳如煙：搖扇、隔幾秒拍一下醒木；嘴邊一串一串的字一直往外飄，拍醒木時冒一個大大的「！」
  //   ・紅綃：裙子轉開、水袖繞身，花瓣往下飄
  //   ・陸小七：每 10 秒換一套把戲：拋碗、轉盤子（兩根竹竿頂著盤子轉）、丟飛刀（一刀一刀釘上台邊的靶）、頭頂疊碗
  //   ・顧曲：撥弦時琴弦亮一下，單音、連音一顆一顆往上飄
  //   ・海若：歌聲的波紋往外散，漁燈一明一暗，偶爾飄一顆音符
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const note = (g, x, y, c) => { px(g, x, y, 1, 3, c); px(g, x - 1, y + 2, 2, 2, c); px(g, x + 1, y, 1, 1, c); };
  const note2 = (g, x, y, c) => { px(g, x, y, 1, 3, c); px(g, x + 3, y, 1, 3, c); px(g, x, y - 1, 4, 1, c); px(g, x - 1, y + 2, 2, 1, c); px(g, x + 2, y + 2, 2, 1, c); };   // 連音
  // 說書飄出來的字：3×3 的小字形（每一列是三個點的開關），照順序輪
  const GLYPH161 = [[7, 2, 7], [5, 7, 5], [2, 7, 2], [7, 5, 7], [4, 7, 1], [7, 1, 7], [6, 3, 6], [3, 6, 3], [7, 4, 7], [2, 5, 7]];
  const glyph = (g, x, y, k, c) => { const gl = GLYPH161[((k % GLYPH161.length) + GLYPH161.length) % GLYPH161.length]; for (let r = 0; r < 3; r++) for (let b = 0; b < 3; b++) if (gl[r] & (4 >> b)) px(g, x + b, y + r, 1, 1, c); };
  const SHOW_ANIM = {
    ruyan(g, e, t) {   // 小桌、驚堂木、摺扇，嘴邊的字一串一串飄出去
      px(g, e.x + 6, e.y - 7, 6, 1, '#7a4a20'); px(g, e.x + 7, e.y - 6, 1, 5, '#5a3418'); px(g, e.x + 10, e.y - 6, 1, 5, '#5a3418');
      const c = t % 7, hit = c >= 6.2;   // 七秒拍一次醒木
      px(g, e.x + 8, e.y - (hit ? 9 : 11), 3, 2, '#3a2010');
      if (hit) { px(g, e.x + 5, e.y - 10, 1, 1, '#fff0a0'); px(g, e.x + 12, e.y - 10, 1, 1, '#fff0a0'); px(g, e.x + 9, e.y - 12, 1, 1, '#ffffff'); }
      const open = Math.sin(t * 0.9) > 0;
      if (open) { px(g, e.x - 8, e.y - 14, 4, 1, '#f0e8d0'); px(g, e.x - 7, e.y - 13, 3, 1, '#e0d0a8'); px(g, e.x - 6, e.y - 12, 2, 1, '#c8a060'); }
      else px(g, e.x - 6, e.y - 14, 1, 4, '#c8a060');
      // 一個字 0.32 秒，三個字一句、句子之間空一拍；飄 2.6 秒淡掉
      const step = 0.32, life = 2.6, now = Math.floor(t / step);
      for (let j = 0; j <= Math.ceil(life / step); j++) {
        const n = now - j; if (((n % 4) + 4) % 4 === 3) continue;
        const a = t - n * step; if (a < 0 || a > life) continue;
        const q = a / life, x = e.x + 4 + a * 7, y = e.y - 16 - a * 4.5 + Math.sin(a * 2.6 + n) * 1.2;
        g.globalAlpha = q < 0.1 ? q / 0.1 : 1 - (q - 0.1) / 0.9;
        px(g, x - 1, y - 1, 5, 5, 'rgba(60,30,14,0.35)');
        glyph(g, x, y, n * 7 + (n >> 2), '#fff4d8');
      }
      g.globalAlpha = 1;
      const bang = hit ? (c - 6.2) / 1.3 : c < 0.5 ? (c + 0.8) / 1.3 : -1;   // 拍醒木：冒一個「！」
      if (bang >= 0) { g.globalAlpha = 1 - bang; px(g, e.x + 9, e.y - 24 - bang * 4, 2, 4, '#ffe060'); px(g, e.x + 9, e.y - 19 - bang * 4, 2, 1, '#ffe060'); g.globalAlpha = 1; }
    },
    hongxiao(g, e, t) {   // 轉起來的紅裙與水袖，花瓣往下飄
      const w = Math.abs(Math.cos(t * 1.1)) * 7 + 3;
      g.globalAlpha = 0.75; px(g, e.x - w, e.y - 5, w * 2, 2, '#e04858'); px(g, e.x - w + 1, e.y - 3, w * 2 - 2, 1, '#a82838'); g.globalAlpha = 1;
      const a = t * 1.3;
      for (let i = 0; i < 6; i++) { const q = a - i * 0.3; px(g, e.x + Math.cos(q) * (8 + i * 0.8), e.y - 13 + Math.sin(q) * 4 + i * 0.3, 1, 1, i % 2 ? '#ffd0d8' : '#f06878'); }
      for (let i = 0; i < 6; i++) { const q = a + Math.PI - i * 0.3; px(g, e.x + Math.cos(q) * (8 + i * 0.8), e.y - 13 + Math.sin(q) * 4 + i * 0.3, 1, 1, i % 2 ? '#ffd0d8' : '#f06878'); }
      for (let i = 0; i < 4; i++) { const q = (t * 0.3 + i / 4) % 1; g.globalAlpha = 1 - q; px(g, e.x - 10 + i * 6 + Math.sin(t * 1.6 + i) * 2, e.y - 22 + q * 20, 1, 1, i % 2 ? '#ffc0cc' : '#f46c84'); }
      g.globalAlpha = 1;
    },
    xiaoqi(g, e, t) {   // 每 10 秒換一套把戲（人的動作在 inn-06 的 Show157 跟著換）
      const R4 = Show157.xq(t), u = ((t % 10) + 10) % 10;   // 0 拋碗 1 轉盤子 2 飛刀 3 頭頂疊碗
      const bow = e.act && !/^p1(57|61)_/.test(e.act);   // 謝幕的那幾秒：手上的東西先放下，只留台邊的靶
      if (bow && R4 !== 2) return;
      if (R4 === 0) {   // 拋接三只碗
        for (let i = 0; i < 3; i++) {
          const q = (t * 2.2 + i * 2.1) % (Math.PI * 2), bx = e.x + Math.cos(q) * 7, by = e.y - 24 - Math.abs(Math.sin(q)) * 7;
          px(g, bx - 1, by, 3, 1, '#f4f0e8'); px(g, bx, by + 1, 1, 1, '#b0c8e0');
        }
        if (Math.floor(t) % 5 === 0) { px(g, e.x + 8, e.y - 16, 2, 2, '#ff9020'); px(g, e.x + 9, e.y - 18, 1, 2, '#ffe060'); }
      } else if (R4 === 1) {   // 轉盤子：兩手各舉一根竹竿，竿頂的盤子轉個不停
        for (const s of [-1, 1]) {
          const hx = e.x + s * 5, top = e.y - 28 + (s > 0 ? Math.round(Math.sin(t * 3)) : 0), wob = Math.round(Math.sin(t * 2 + s) * 0.6);
          px(g, hx, top + 2, 1, e.y - 12 - top - 2, '#b08850');
          px(g, hx - 3 + wob, top, 7, 1, '#f4f0e8'); px(g, hx - 2 + wob, top + 1, 5, 1, '#c8d8e8');
          px(g, hx - 3 + wob + Math.floor(t * 10 + (s > 0 ? 3 : 0)) % 6, top, 1, 1, '#4a7ac8');   // 盤緣的花紋一圈一圈轉過去
        }
      } else if (R4 === 2) {   // 丟飛刀：台邊立一塊靶，一刀一刀釘上去
        const bx = e.x + 15, by = e.y - 21, T = 1.6, k = (((t % T) + T) % T) / T, n = Math.floor(u / T), stuck = Math.min(5, n);
        px(g, bx, by + 12, 1, 9, '#5a3418');
        px(g, bx - 3, by, 7, 12, '#c8a060'); px(g, bx - 2, by + 1, 5, 10, '#e8d0a0');
        px(g, bx - 1, by + 3, 3, 6, '#c83a2a'); px(g, bx, by + 5, 1, 2, '#f4f0e8');
        const at = (i) => ({ x: bx - 2 + (i % 3), y: by + 1 + i * 2 });
        for (let i = 0; i < stuck; i++) { const p = at(i); px(g, p.x - 3, p.y, 3, 1, '#c8d0d8'); px(g, p.x - 5, p.y, 2, 1, '#6a3a1a'); }
        if (!bow && n < 5 && k > 0.3 && k < 0.6) {   // 飛過去（跟 p161_throw 甩手同一拍）
          const q = (k - 0.3) / 0.3, p = at(n), x0 = e.x + 7, y0 = e.y - 13;
          const kx = x0 + (p.x - 3 - x0) * q, ky = y0 + (p.y - y0) * q - Math.sin(q * Math.PI) * 3;
          px(g, kx, ky, 3, 1, '#e8eef4'); px(g, kx - 2, ky, 2, 1, '#6a3a1a');
        }
      } else {   // 頭頂疊碗：一個一個往上加，身子跟著穩住
        const n = Math.min(5, 1 + Math.floor(u / 1.6)), sw = Math.sin(t * 2.4) * (0.4 + n * 0.25);
        for (let i = 0; i < n; i++) { const bx = e.x - 2 + sw * i * 0.6, by = e.y - 20 - i * 2; px(g, bx, by, 5, 1, '#f4f0e8'); px(g, bx + 1, by + 1, 3, 1, '#b0c8e0'); }
      }
    },
    guqu(g, e, t) {   // 琵琶：撥弦時琴弦亮一下，單音、連音一顆一顆往上飄
      px(g, e.x + 3, e.y - 10, 3, 4, '#8a5a2a'); px(g, e.x + 4, e.y - 14, 1, 4, '#5a3418'); px(g, e.x + 4, e.y - 9, 1, 2, '#e8d0a0');
      const k = (((t % 1.6) + 1.6) % 1.6) / 1.6;   // 跟 p157_pipa 撥弦同一拍
      if (k >= 0.5 && k < 0.66) { px(g, e.x + 3, e.y - 13, 1, 5, '#fff4c0'); px(g, e.x + 5, e.y - 12, 1, 4, '#fff4c0'); }
      for (let i = 0; i < 4; i++) {
        const q = (t * 0.28 + i / 4) % 1, x = e.x + 7 + q * 10 + Math.sin((t * 0.9 + i) * 2) * 2, y = e.y - 15 - q * 16;
        g.globalAlpha = q < 0.1 ? q * 10 : 1 - (q - 0.1) / 0.9;
        (i % 2 ? note2 : note)(g, x, y, ['#9ad8ff', '#ffe890', '#ffffff', '#ffc0e0'][i]);
      }
      g.globalAlpha = 1;
    },
    haire(g, e, t) {   // 歌聲的波紋往外散，漁燈一明一暗，偶爾飄一顆音符
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.25 + i / 3) % 1, r = 4 + q * 14;
        g.globalAlpha = (1 - q) * 0.8;
        Entry201.arc(g, Math.round(e.x), Math.round(e.y - 16), r, r * 0.45, Math.PI * 1.05, Math.PI * 1.95, 0, [[1, i % 2 ? '#bfe8ff' : '#7ac0f0']]);
      }
      g.globalAlpha = 1; Entry201.glow(g, e.x - 7, e.y - 9, 7, '#ffd070', 0.34 + 0.2 * Math.sin(t * 1.5));
      px(g, e.x - 7, e.y - 8, 1, 6, '#6a4a2a'); px(g, e.x - 8, e.y - 10, 3, 3, '#ffd070');   // 手邊一盞漁燈
      const q = (t * 0.2) % 1; if (q < 0.7) { g.globalAlpha = 1 - q / 0.7; note(g, e.x + 6 + q * 8, e.y - 20 - q * 10, '#e8f6ff'); g.globalAlpha = 1; }
    },
    _(g, e, t) { for (let i = 0; i < 2; i++) { const q = (t * 0.3 + i * 0.5) % 1; g.globalAlpha = 1 - q; note(g, e.x + 7 + i * 4, e.y - 16 - q * 12, '#ffe890'); } g.globalAlpha = 1; },
  };
  const de0 = Layers.below('Sim.drawEntity', 'v25party', Sim);
  Layers.add('Sim.drawEntity', 'v25party', function (g, e, min) {
    const out = de0.apply(this, arguments);
    Stage.props(g, e, this);
    return out;
  }, Sim);
  // v161：表演台上的道具和兩人同台的效果。表演的人有招牌動作（v157）時 art-01 的 v32anim 畫完人就 return，到不了上面這一層，
  //   所以 v32anim 畫完招牌動作也會呼叫這裡（原本從 v157 起道具和 v160 的雙人效果都沒畫出來）
  Stage.props = function (g, e, sim) {
    if (!e || e.job !== 'perform' || e.kind !== 'worker') return;
    try { InnSnd.show(e, Show157.clock(e)); (SHOW_ANIM[e.id] || SHOW_ANIM._)(g, e, Show157.clock(e)); if (e.duoL) Duo160.draw(sim || Sim, g, e); } catch (err) { Dbg.err(err); }   // v160：兩個人同台，左邊那位畫完再畫兩人合起來的效果；v161：用現實的秒數
    g.globalAlpha = 1;
  };
  // 表演安排的提示：列出每個人的招牌
  const h0 = Layers.below('Stage.hint', 'v25party', Stage);
  Layers.add('Stage.hint', 'v25party', function () {
    let h = h0.apply(this, arguments);
    if (!Stage.on()) return h;
    const ps = State.joined().filter(id => Stage.can(id) && SHOW_TRAIT[id]);
    if (ps.length) h += `<div class="show-traits">${ps.map(id => { const T = SHOW_TRAIT[id], on = G.companions[id].job === 'perform'; return `<span class="show-trait ${on ? 'on' : ''}"><b>${U.esc(State.name(id))}・${T.act}</b>「${T.name}」<small>${T.desc}</small></span>`; }).join('')}${Duo160.hintHTML()}</div>`;   // v160：同台的兩個人另外列出雙人的招牌
    return h;
  }, Stage);
})();

// ============================================================
//  介面掛載
// ============================================================
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  UI.onAct(/^(?:dv|kid)[A-Z]/, function (a, ds, el, next) {
    if (/^dv[A-Z]/.test(a)) return Delve.act(a, ds || {});
    if (/^kid[A-Z]/.test(a)) return Kid.act(a, ds || {});
    return next();
  }, 'v25party.js');
  if (UI.tabExplore) {
    const te0 = Layers.below('UI.tabExplore', 'v25party', UI);
    Layers.add('UI.tabExplore', 'v25party', function () {
      const h = te0.apply(this, arguments), dv = Delve.tabHTML();
      if (!dv) return h;
      const at = h.indexOf('<h3>傳聞');
      return at >= 0 ? h.slice(0, at) + dv + h.slice(at) : h + dv;
    }, UI);
  }
  if (UI.renderNight) {
    const rn0 = Layers.below('UI.renderNight', 'v25party', UI);
    Layers.add('UI.renderNight', 'v25party', function () {
      const out = rn0.apply(this, arguments);
      if (Kid.here()) {
        const P = document.querySelector('#panel .night-panel');
        const h = P && [...P.querySelectorAll('h3')].find(x => x.textContent.indexOf('今晚的住客') === 0);
        if (h && !P.querySelector('.lcard.kid')) h.insertAdjacentHTML('beforebegin', `<h3 title="雙數月的初六才來">稀客</h3><div class="llist">${Kid.cardHTML()}</div>`);
      }
      return out;
    }, UI);
  }
  // 打烊結算：冒險隊回來
  if (typeof Game !== 'undefined') {
    const eb0 = Layers.below('Game.endBusiness', 'v25party', Game);
    Layers.add('Game.endBusiness', 'v25party', function () {
      Delve.resolveAll();
      try { return eb0.apply(this, arguments); } finally { Delve.clear(); Delve.report = []; }
    }, Game);
    const ss0 = Layers.below('UI.showSummary', 'v25party', UI);
    Layers.add('UI.showSummary', 'v25party', function (s, extra, onClose) { return ss0.call(this, s, Delve.reportHTML() + (s && s.showBill ? `<div class="rumor">🎭 說書留客，多賣了 ${U.n(s.showBill)} 文的小菜。</div>` : '') + (extra || ''), onClose); }, UI);
    const rd0 = Layers.below('Game.restDay', 'v25party', Game);
    Layers.add('Game.restDay', 'v25party', function () {
      Delve.resolveAll();
      const m0 = UI.modal, html = Delve.reportHTML();
      if (html) UI.modal = function (h, b, o) { UI.modal = m0; return m0.call(UI, h + html, b, o); };
      try { return rd0.apply(this, arguments); } finally { UI.modal = m0; Delve.clear(); Delve.report = []; }
    }, Game);
  }
});

;
// ===== [v25cook.js] 踢館道具、打聽情報、晏七味挑戰 =====
// ============================================================
//  v25：料理（cook 模組）
//  ・需求 11：仙膳太多 → 45 道裡的 33 道改分到各地菜系（r.xian = true 記著它是「仙材入菜」），仙膳只留 12 道
//  ・需求 14：下一周目，學會的菜和熟練度全部照舊（原本熟練度減半）
//  ・需求 15／45：料理踢館改版（評審團、開胃／主菜／壓軸、忌口、主題食材、招牌菜與弱項、臨場道具——規則本體在 duel.js）
//      這裡放：跟住客打聽情報、行商賣臨場道具、周目繼承、準備畫面的情報列、客棧評價的門檻
//  ・需求 23：二周目起多一位料理對手「七味行者・晏七味」（四月初二先來吃一頓，十月初二上門踢館；不算每月踢館）
//  （載入順序：… honors → v25stats → v25battle → v25ops → v25party → v25cook → …）
// ============================================================

// ---------- 需求 11：仙膳改分 ----------
const XIAN_MOVE = {
  // 原本的仙膳（data.js）
  peachwine: '雲澤', peachcake: '南溟', lingzhichicken: '蒼嶺', lotussoup: '沙海', moonwine: '煙水', phoenixshrimp: '烈陽',
  honeypeach: '煙水', springtofu: '煙水', ginsengchicken: '鼎嶽', goldcarpsoup: '雲澤', dragongate: '鼎嶽', phoenixlamb: '沙海',
  lotuscongee: '蒼嶺', hundredbirds: '蒼嶺',
  // 流霞仙島
  dragondumpling: '南溟', goldeggrice: '蓬海', jadeshroomstew: '蒼嶺',
  // 二周目奇材
  guibeisoup: '蓬海', icecodsteam: '南溟', kelpdumpling: '鼎嶽', jinghuacake: '煙水', shuiyuetea: '雲澤', huiguangwine: '赤霞',
  tidefeast: '蓬海', pearlball: '赤霞', lampcongee: '蓬海', mirrornoodle: '家常',
  // 三周目奇材
  emberlamb: '沙海', starrootcake: '雲澤', cloudearsoup: '蒼嶺', thundercustard: '赤霞', starearstir: '鼎嶽', thunderrice: '赤霞',
};
for (const id in XIAN_MOVE) { const r = RECIPE[id]; if (r && r.cuisine === '仙膳' && CUISINES[XIAN_MOVE[id]]) { r.cuisine = XIAN_MOVE[id]; r.xian = true; } }
// 是不是仙家的菜（仙膳，或用仙材做的各地菜）
const isXian = (r) => !!r && (r.cuisine === '仙膳' || !!r.xian);

(function () {
  // 拿手仙膳的人（九娘、謝夫、瑤光…）做「仙材入菜」的菜一樣拿手
  const sm0 = Layers.below('State.specMatch', 'v25cook', State);
  Layers.add('State.specMatch', 'v25cook', function (id, rid) {
    const v = sm0.apply(this, arguments), r = RECIPE[rid];
    if (r && r.xian && State.specOf(id).cu.includes('仙膳')) return Math.min(2, v + 1);
    return v;
  }, State);
  // 天璇要的「仙肴」：仙材入菜的也算
  if (typeof TIANXUAN !== 'undefined') {
    const d0 = TIANXUAN.demand;
    TIANXUAN.demand = () => Object.assign(d0(), { special: (r, chef, cook) => !isXian(r) ? { mul: 0.6, note: '不是仙肴' } : chef === 'yaoguang' && cook > 90 ? { mul: 1.8, note: '星宮的手藝' } : { mul: 1, note: '' } });
  }
  // 成就「仙廚」「餐霞飲露」：仙材入菜的也算
  if (typeof ACHV !== 'undefined') {
    const n = () => RECIPES.filter(r => G.recipes[r.id] && isXian(r)).length;
    if (ACHV.xian1) { ACHV.xian1.test = () => n() >= 1; ACHV.xian1.desc = '學會第一道仙膳（或用仙材做的菜）'; }
    if (ACHV.xian10) { ACHV.xian10.test = () => n() >= 10; ACHV.xian10.desc = '學會 10 道仙膳（用仙材做的菜也算）'; }
  }
})();

// ---------- 需求 14：周目繼承——菜譜與熟練度照舊；臨場道具也帶走 ----------
(function () {
  if (typeof Cycle === 'undefined') return;
  if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'recipes'); if (it) it.desc = '學會的菜和熟練度全部照舊'; }
  Cycle.onRecord(function (r) {
    if (r && r.carry) { r.carry.duelKit = { ...(G.duelKit || {}) }; }
  }, 'v25cook.js');
  Cycle.onApply(function (g, rec) { const C = (rec && rec.carry) || {};
    if (g) {
      for (const id in (C.recipes || {})) if (RECIPE[id] && g.recipes[id]) g.recipes[id].mastery = Math.max(g.recipes[id].mastery || 0, Math.min(100, C.recipes[id] || 0));
      if (C.duelKit) { g.duelKit = g.duelKit || {}; for (const k in C.duelKit) if (DUEL_KIT[k] && C.duelKit[k] > 0) g.duelKit[k] = (g.duelKit[k] || 0) + C.duelKit[k]; }
    }
  }, 'v25cook.js');
})();

// ============================================================
//  打聽情報、臨場道具的來源
// ============================================================
// v133：傳聞不說挑戰者的名字，只說是什麼樣的人（照 CHALLENGERS 當下那一位的 name 查；強弱兩版、二周目的替補都要有一列）
//   句子是「聽說這個月要上門踢館的，是○○。」；十二月另外寫在 Kitchen.learn（聖上、季冬都不說）；查不到的照最後的通用說法
const DUEL_RUMOR133 = {
  '麥穗兒': '鎮口新開那家滷肉攤的攤主',
  '王麻子': '街邊擺攤的那個人，附近幾條街的攤子都得讓他三分',
  '霍長庚': '州城一家大酒樓的主廚，專程跑這一趟',
  '甜姑': '渡口那家糖水鋪的老闆娘',
  '蜜三刀': '挑著擔子到處畫糖畫的手藝人',
  '金鈴': '縣城那家大酒樓老闆的女兒',
  '慧明禪師': '一位到處雲遊的和尚，素齋做得很好',
  '阮三娘': '一位在荷塘上賣船菜的女船家，荷花一開就順著水下來',
  '一粒': '一個下山來找師父的小和尚',
  '御膳房總管': '京城來的人，說話細聲細氣，聽說是在宮裡當差的',
  '邵遠舟': '一位老廚子，自己的酒樓一年前被大火燒掉了',
  '天廚子': '一位出了名的廚子，人家都說那手藝排得上天下第二',
  '卓青禾': '山上一個廚門的老掌門，已經二十年沒下過山了',
};
// v175：住客開口提起踢館的第一句。first＝這個月頭一次有人說；second＝已經聽過一位住客說了，這一位是另一個人，自己從頭講
const DUEL_OPEN175 = {
  first: ['對了掌櫃的，我在路上聽到一件事，跟你們客棧有關。', '掌櫃的，有件事我得跟你說一聲。', '說到這個，我來的路上聽人提起你們客棧。'],
  second: ['掌櫃的，我前幾天在別的地方吃飯，聽鄰桌的人聊到你們客棧。', '對了掌櫃的，有個消息不知道你聽過沒有。', '掌櫃的，我在渡口等船的時候，聽到一件跟你們有關的事。'],
};
// 比武前一天早上傳來的消息（2026-12-31）：鍵是當下那一位的 name（強弱兩版、二周目的替補都要有一列）。
//   跟料理踢館一樣只說是什麼樣的人，不說名字，也不說招式。同一個人強弱兩版來意不同的，分成 low／mid／high
const ARENA_EVE = {
  '醉武公': '鎮上的人說，有位老人家背著酒葫蘆到處問客棧怎麼走，說明天要來找人過招。',
  '石燧': '鎮上的人說，鄰鎮鐵匠鋪有個小學徒，明天要來客棧找人比武，因為師父說贏過一場才能出師。',
  '辣妹子': '鎮上的人說，有個從炎嶺來的姑娘，手裡拿著一條鞭子，說明天要來客棧找人比武。',
  '祝離': '鎮上的人說，有位從炎嶺來的白髮婦人在打聽客棧，說徒弟不敢來，明天她自己來比。',
  '海老大': {
    low: '渡口的人說，有艘東海來的大船靠岸了，船老大明天要帶弟兄上山買山貨，會經過客棧。聽說他一看到有人練武，就要找人比一場。',
    mid: '渡口的人說，有艘東海來的大船靠岸了，船老大一下船就問哪裡有人能打，說明天要來客棧比武。',
    high: '渡口的人說，有艘東海來的大船靠岸了。船老大半個月前寄過戰帖給客棧，明天就要來比武。',
  },
  '浪七娘': '渡口的人說，有艘東海來的船靠岸了。船主是位女子，一下船就問客棧在哪裡，說明天要來比武。',
  '翩翩': '鎮上的人說，這幾天有個小姑娘一家一家店看過去，看到客棧的時候特別高興，說明天要來找人比武。',
  '月下狐娘': '打更的人說，昨天半夜有個走路沒有聲音的女子跟他問路。她問的是客棧在哪裡，還說明天要來比武。',
  '康伏延': '剛到鎮上的客商說，有個西域來的戲法師傅正往這邊走，一路都在問客棧裡誰最能打，明天就要來比武。',
  '血手廚魔': {
    low: '鎮上的人說，魔教有人明天要來採買，會經過客棧門口。帶頭的那一位看到能打的人，一定要停下來比一場。',
    mid: '鎮上的人說，有個圍裙雪白、兩隻手通紅的人在打聽客棧，說明天要帶人來比武。',
    high: '剛到鎮上的客商說，魔教有位護法閉關了四十九天，明天出關，頭一件事就是來客棧比武。',
  },
  '程鐵衣': {
    low: '鎮上的人說，有三個老兵坐著舊馬車往這邊來，一路上看到有人練武就停下來比一場，明天會經過客棧。',
    mid: '鎮上的人說，有位從雁門退下來的老校尉在打聽客棧，說入冬以前要找幾個能打的人，明天就來比武。',
    high: '剛到鎮上的客商說，有位老校尉從雁門騎了二十天的馬，就是要看看客棧的人是不是真的那麼能打，明天就到。',
  },
  '剔骨娘': '鎮上的人說，有位滿頭白髮的年輕女子在打聽客棧，說明天要來帶一個人回去，誰擋著她，她就跟誰動手。',
};
const ArenaEve = {
  // 明天有人上門比武的話，回傳今天要說的話；沒有就是空的。聽到消息那天就把這個月的對手定下來，明天來的才會是同一位（跟 Kitchen.learn 一樣）
  text() {
    const d = G.day + 1, m = State.month(d);
    if (d >= TOTAL_DAYS || !State.isDuelDay(d) || !Arena.is(m)) return '';
    Duel31.fix(m);
    const e = ARENA_EVE[CHALLENGERS[m - 1].name], n = '一二三'[Math.min(3, Arena.size(m)) - 1];
    const who = typeof e === 'string' ? e : e ? e[Duel31.tier(m) || 'mid'] : '鎮上的人說，明天有人要來客棧比武。';
    return `${who}這一場是${n}對${n}，能打的人明天要留在客棧。`;
  },
};
const Kitchen = {
  // 這個月的料理踢館還沒比、也還沒過期嗎
  upcoming(m = State.month()) {
    if (!G || G.duelResults[m] || (typeof Arena !== 'undefined' && Arena.is(m))) return false;
    return State.dom() <= G.duelDays[m];
  },
  emperor(m) { return Duel.isEmperor ? Duel.isEmperor(m) : m === 12 && G.innLevel >= EMPEROR.minInn; },   // v133：跟 Duel.start 用同一個判斷
  // 這個月的題目（還沒出就先出好；御膳房的題目存在 emp）
  peek(m = State.month()) {
    G.duelDemand = G.duelDemand || {};
    if (Kitchen.emperor(m)) return Duel.empDemand();
    return Duel.extendDemand(G.duelDemand[m] || (G.duelDemand[m] = Duel.makeDemand(m)), m);
  },
  // v133：十二月聖上、季冬兩邊的題目不一樣。打聽到的是另一邊的話（G.duelIntelWho[12] 對不上），當作沒打聽過；舊存檔沒有這一欄，照原本的算
  level(m = State.month()) {
    const lv = (G.duelIntel && G.duelIntel[m]) || 0;
    const who = m === 12 && G.duelIntelWho && G.duelIntelWho[12];
    return who && who !== (Kitchen.emperor(12) ? 'emp' : 'base') ? 0 : lv;
  },
  // 打聽到一層：回傳對話用的句子
  learn(m = State.month()) {
    // v133：傳聞說了是誰，就把這個月的對手定下來（之後客棧升級、名聲變高也不換人）。
    //       十二月不定下來：傳聞不說是誰、也不說主審是誰，打聽到的是哪一邊記在 G.duelIntelWho[12]
    if (m !== 12 && typeof Duel31 !== 'undefined' && Duel31.fix) Duel31.fix(m);
    const dm = Kitchen.peek(m), emp = Kitchen.emperor(m), ch = emp ? EMPEROR : CHALLENGERS[m - 1];
    G.duelIntel = G.duelIntel || {};
    let lv = Kitchen.level(m);
    if (m === 12) { G.duelIntelWho = G.duelIntelWho || {}; G.duelIntelWho[12] = emp ? 'emp' : 'base'; }
    const L = [], first = lv < 1, P = ['頭一道', '第二道', '壓軸那道'];
    L.open = U.pick(first ? DUEL_OPEN175.first : DUEL_OPEN175.second);   // v175：開場白，第一位和第二位住客各說各的
    if (lv < 1) {
      lv = 1;
      // v133：只說是什麼樣的人，不說名字（DUEL_RUMOR133）
      const R = DUEL_RUMOR133[ch.name];
      if (m === 12) {
        L.push('聽說這個月要上門踢館的人來頭不小。到底是誰，鎮上傳了好幾種說法，也不知道哪個才是真的。');
        if (emp) L.push('只有一件事，每個人都講得一樣。評菜的那位嘴很刁，不夠五星的菜，連筷子都不會拿起來。');   // v247（作者 2027-01-02）：不說是誰，只先讓人知道要準備五星的菜
      } else L.push(R ? `聽說這個月要上門踢館的，是${R}。` : '聽說這個月有人要上門踢館，是什麼人還打聽不出來。');
      const MJ = m !== 12 && !ch.judge && typeof MAIN_JUDGE133 !== 'undefined' && MAIN_JUDGE133[dm.mj];
      if (MJ) L.push(`這回的主審，請的是${MJ.who}。`);
      if (dm.side.length) L.push(`評審席上除了主審，還請了${dm.side.map(s => Duel.sideName(s)).join('和')}。${dm.side.map(s => `${Duel.sideName(s)}嘛，${Duel.sidePref(s)}。`).join('')}`);
      if (dm.taboo) L.push(`主審最近不碰「${dm.taboo}」的東西。`);
      if (dm.feat) L.push(`還聽說，這回的主題食材是${INGREDIENTS[dm.feat].name}。`);
      if (dm.exam) L.push(dm.exam.k === 'knot' ? `偏偏這兩樣撞在一起，賣${INGREDIENTS[dm.feat].name}的老闆聽了，都替你們頭痛。` : `聽說主審還出了一道考題，${Duel.examText(dm.exam, dm)}。街口已經有人在下注，賭你們做不做得出來。`);   // v245
      if (!dm.side.length && !dm.taboo && !dm.feat && !dm.exam) lv = 2;
    } else lv = 2;
    // v175（作者 2026-12-21）：第二位住客不知道前一位說過什麼，要從「有人要來踢館」講起，不能像接著前一個人的話說下去。
    //   同一位住客一口氣說完兩層的時候（first），才用「對方那邊」「主審想吃的」接下去
    if (lv >= 2) {
      const taste = dm.tags.map(t => TASTE_WORDS[t]).join('、');
      const want = dm.want ? `開胃是${CAT_WORDS[dm.want[0]]}，主菜是${CAT_WORDS[dm.want[1]]}，壓軸是${CAT_WORDS[dm.want[2]]}。口味要${taste}的。` : `多半是${CAT_WORDS[dm.cat]}，要${taste}的。`;
      if (first) L.push(`對方那邊，${P[dm.sig]}是招牌菜，不要硬碰；${P[dm.weak]}倒是很普通。`, `主審想吃的，${want}`);
      else L.push(`聽說這個月有人要上你們這裡踢館。那個人會端三道菜出來，${P[dm.sig]}是招牌菜，不要硬碰；${P[dm.weak]}倒是很普通。`, `到時候會有一位主審來評菜。我聽到的是，${dm.want ? `那位主審開胃想吃${CAT_WORDS[dm.want[0]]}，主菜想吃${CAT_WORDS[dm.want[1]]}，壓軸想要${CAT_WORDS[dm.want[2]]}。口味要${taste}的。` : `那位主審多半想吃${CAT_WORDS[dm.cat]}，要${taste}的。`}`);
    }
    G.duelIntel[m] = lv;
    return L;
  },
  // 準備畫面的情報列
  intelHTML(m = State.month()) {
    if (!Kitchen.upcoming(m)) return '';
    const lv = Kitchen.level(m);
    if (!lv) return '';   // v32：沒打聽到就不顯示
    const dm = Kitchen.peek(m);
    const bits = [];
    if (Kitchen.emperor(m)) bits.push('主審只吃<b>五星</b>的菜');   // v247：跟傳聞說的一樣
    for (const s of dm.side) bits.push(`${Duel.sideFace ? Duel.sideFace(s.id) : DUEL_JUDGES[s.id].icon}<b>${Duel.sideName(s)}</b>：${U.esc(Duel.sidePref(s))}`);
    if (dm.taboo) bits.push(`🚫 主審忌口「${dm.taboo}」`);
    if (dm.feat) bits.push(`🥇 主題食材 <b>${INGREDIENTS[dm.feat].name}</b>`);
    if (dm.exam) bits.push(`📜 考題：<b>${U.esc(Duel.examText(dm.exam, dm))}</b>`);
    if (lv >= 2) bits.push(`主審想吃 <b>${dm.want ? dm.want.join('、') : dm.cat}</b>・${dm.tags.map(t => UI.tagChip(t)).join('')}`, `對手的招牌菜：第 ${dm.sig + 1} 道・弱項：第 ${dm.weak + 1} 道`);
    return `<div class="duel-intel">🍳 料理踢館的情報（${lv >= 2 ? '打聽清楚了' : '還能再打聽'}）：${bits.map(b => `<span>${b}</span>`).join('')}</div>`;
  },
  // 行商帶的臨場道具
  roll() {
    const m = G.market; if (!m || !m.merchant) return;
    const ng = (G.cycle || 1) >= 2;
    if (!ng && State.month() < 3) return;
    m.kit = {};
    // v245：賣三種。這個月（已經比完就看下個月）有考題的話，解得開的那一件一定帶著
    const mon = State.month(), nx = Kitchen.upcoming(mon) ? mon : mon + 1;
    const dm = nx <= 12 && !(typeof Arena !== 'undefined' && Arena.is(nx)) ? Kitchen.peek(nx) : null, k0 = dm && dm.exam ? Duel.examKit(dm.exam, dm.taboo) : null;
    U.shuffle([...(k0 ? [k0] : []), ...U.shuffle(DUEL_KIT_ORDER.filter(k => k !== k0)).slice(0, k0 ? 2 : 3)]).forEach(k => { m.kit[k] = ng ? 2 : 1; });
  },
  buy(k) {
    const m = G.market, d = DUEL_KIT[k];
    if (!m || !m.kit || !(m.kit[k] > 0) || !d || G.money < d.price) return false;
    G.money -= d.price; m.kit[k]--; Duel.giveKit(k, 1);
    return true;
  },
  shopHTML() {
    const m = G.market; if (!m || !m.merchant || !m.kit) return '';
    const rows = DUEL_KIT_ORDER.filter(k => m.kit[k] != null).map(k => {
      const d = DUEL_KIT[k];
      return `<div class="shop-item"><span class="kit-ico">${Duel.kitIcon(k, 28)}</span><div><b>${d.name}</b><small>${d.desc}</small><small class="k245-n">剩 ${m.kit[k]} 件，手上有 ${Duel.kitN(k)} 件</small></div><button class="btn sm" data-act="buyKit" data-id="${k}" ${m.kit[k] <= 0 ? 'disabled' : UI.lack({ money: d.price })}>${U.n(d.price)} 文</button></div>`;
    }).join('');
    return rows ? `<h3 class="merchant">行商・踢館用的臨場道具<small>料理踢館時，每道菜可以用一件</small></h3><div class="shop-list k245">${rows}</div>` : '';
  },
};

// 御膳房的題目：資料的部分存起來（才打聽得到、回溯重打也是同一題），暗示與特殊規則每次從 EMPEROR.demand() 拿
Duel.empDemand = function () {
  G.duelDemand = G.duelDemand || {};
  const base = EMPEROR.demand();
  const K = G.duelDemand.emp || (G.duelDemand.emp = (({ tags, cat, side, taboo, feat, exam, sig, weak, lead }) => ({ tags, cat, side, taboo, feat, exam, sig, weak, lead }))(Duel.extendDemand(base, 12)));
  if (K.lead == null) K.lead = typeof Judge133 !== 'undefined' ? Judge133.pickLead() : 0;   // v133：舊存檔補上御膳房總管掌勺第幾道
  if (K.exam === undefined) K.exam = null;   // v245：已經出好的題目不再加考題
  return Object.assign(base, K);
};
(function () {
  const s0 = Layers.below('Duel.setup', 'v25cook', Duel);
  Layers.add('Duel.setup', 'v25cook', function () {
    if (this.emperor && !this.sp) {
      this.dm = this.fullDemand(Duel.empDemand());
      this.slots = [{}, {}, {}]; this.cur = 0; this.opp = this.oppDishes();
      return;
    }
    return s0.apply(this, arguments);
  }, Duel);
  // 每月的料理踢館贏了：評審送一件臨場道具
  const st0 = Layers.below('Duel.settle', 'v25cook', Duel);
  Layers.add('Duel.settle', 'v25cook', function () {
    const res = st0.apply(this, arguments);
    if (res && res.won && !this.sp) res.got.push(Duel.giveKit(U.pick(DUEL_KIT_ORDER), 1));
    return res;
  }, Duel);
  // 行商進貨
  const rm0 = Layers.below('State.rollMarket', 'v25cook', State);
  Layers.add('State.rollMarket', 'v25cook', function () { const out = rm0.apply(this, arguments); Kitchen.roll(); return out; }, State);
  // 晚上跟住客聊天：這個月的料理踢館還沒比，有機會打聽到評審團與對手的事
  const lt0 = Layers.below('State.lodgerTalk', 'v25cook', State);
  Layers.add('State.lodgerTalk', 'v25cook', function (l) {
    const out = lt0.apply(this, arguments);
    try {
      if (out && !out.event && !out.omen && Kitchen.upcoming() && Kitchen.level() < 2 && Math.random() < KITCHEN_INTEL_P) {
        const sp = { name: l.name, look: l.look };
        const L = Kitchen.learn();
        out.lines.push([sp, L.open], ...L.map(t => [sp, t]), ['narr', '（打聽到料理踢館的情報，記在準備畫面上了）']);
      }
    } catch (e) { Dbg.err(e); }
    return out;
  }, State);
})();
const KITCHEN_INTEL_P = 0.4;

// ============================================================
//  需求 23：二周目起的新料理對手——七味行者・晏七味（不加入；特別的挑戰者，不算每月踢館）
//  四月初二先來吃一頓，約好十月初二上門；輸了他會在鎮上多留五天再來，直到年底
// ============================================================
if (!TOOLS.qiweigourd) TOOLS.qiweigourd = { name: '第八只葫蘆', job: 'cook', price: 9999, unique: true, tagBonus: 0.5, quality: 6, desc: '口味對味加成 +50%、品質 +6（晏七味寄放在這裡的，還是空的）' };
const QIWEI = {
  id: 'qiwei', name: '晏七味', title: '七味行者', power: 215, panel: true,
  look: { skin: '#e3b08a', hair: '#3a3a44', style: ['topknot', 'beard'], acc: '#c8a050', cloth: '#5a7a6a', clothS: '#3a5a4a', accent: '#e0c070', pants: '#3a3a30' },
  team: ['晏七味', '葫蘆童子・阿酸', '葫蘆童子・阿辛'],
  intro: '半年前那碗飯的帳，今天來算。七只葫蘆，七種味道，我都揹來了。你們這半年進步了多少，端上來讓我看看。',
  narr: '七味行者・晏七味前來踢館！雙方各出三道菜。他只認「味有層次」的菜。',
  winLine: '……酸甜苦辣鹹鮮香，我揹了三十年。今天這三道菜，我數不出有幾種味道。',
  loseLine: '味道是有了，層次還不夠。我在鎮上多住幾天，五天後再來。',
  demand: () => ({ tags: U.shuffle([...TAGS]).slice(0, 2), cat: U.pick(DUEL_CATS),
    hint: ['我在九州走了三十年，什麼味道沒有嚐過？一道菜要是只有一種味道，我吃一口就膩。', '一盤菜裡有三種味道，誰也不壓過誰，那才叫功夫。'],
    special: (r) => r.tags.length >= 3 ? { mul: 1.15, note: '味有層次' } : r.tags.length <= 1 ? { mul: 0.85, note: '味道單薄' } : { mul: 1, note: '' } }),
  reward: { money: 2000, rep: 150, tool: 'qiweigourd', kit: { spice: 3 } },
};
QIWEI.judge = { name: '晏七味', look: QIWEI.look };   // v100：題目和評分都是晏七味自己，說話的人寫成他
const Wanderer = {
  MEET: SD(4, 2), DUEL: SD(10, 2), RETRY: 5,
  f(k) { return G.dungeon && G.dungeon.flags && G.dungeon.flags[k]; },
  on() { return (G.cycle || 1) >= 2; },
  // 今天開店前會上門嗎
  today() { return Wanderer.on() && !!Wanderer.f('qwMeet') && !Wanderer.f('qwWon') && G.day >= (Wanderer.f('qwNext') || Wanderer.DUEL) && G.day < TOTAL_DAYS; },
  duel(next) { Duel.start(next, QIWEI); },
  finish(won) {
    const D = Duel, sp = QIWEI;
    for (const id of new Set((D.slots || []).map(s => s.chef))) {
      const c = G.companions[id]; if (!c) continue;
      c.attr.cook = Math.min(100, c.attr.cook + (won ? 2 : 1));
      if (won && id !== 'player') Aff.add(c, 5);
    }
    D.sp = null;
    D.result = { won, repDelta: won ? sp.reward.rep : 0, special: true };
    const lines = [[{ name: sp.name, look: sp.look }, won ? sp.winLine : sp.loseLine], ['narr', `（總分 ${D.sumMine} : ${D.sumTheirs}）`]];
    if (won) {
      G.dungeon.flags.qwWon = G.day;
      G.money += sp.reward.money; G.rep += sp.reward.rep;
      const got = [`${U.n(sp.reward.money)} 文`, `名聲 +${sp.reward.rep}`];
      if (State.gainTool(sp.reward.tool)) got.push(`道具「${TOOLS[sp.reward.tool].name}」`);
      for (const k in sp.reward.kit) got.push(Duel.giveKit(k, sp.reward.kit[k]));
      lines.push(
        [{ name: sp.name, look: sp.look }, '我師弟叫天廚子，逢人就說自己天下第二，第一的位子要留給師兄。這傻子，他師兄早就不做菜了，只剩一張嘴會嚐。'],
        [{ name: sp.name, look: sp.look }, '這第八只葫蘆是空的，我本來要用它裝第八味。我找了三十年都沒有找到。今天輸給你們，我才知道自己還差得遠。'],
        [{ name: sp.name, look: sp.look }, '這只空葫蘆先掛在你們灶房門口。等我找到第八味，再回來拿。要是有人問起，就說是晏七味寄放在這裡的。'],
        ['narr', `晏七味把第八只葫蘆掛在灶房門口，背起剩下的七只，往北邊走了。（獲得：${got.join('、')}）`]);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('🍶', `贏了七味行者・晏七味 ${D.sumMine}:${D.sumTheirs}`);
    } else {
      G.dungeon.flags.qwNext = G.day + Wanderer.RETRY;
      lines.push(['narr', D.close ? '只差一點。晏七味臨走前又看了看你們的灶台：「火候到了，差的是搭配。」（五天後他會再來）' : '晏七味放下筷子，背起葫蘆回鎮上的客店去了。（五天後他會再來）']);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('🍶', `輸給七味行者・晏七味 ${D.sumMine}:${D.sumTheirs}`);
    }
    UI.closeModal();
    UI.dialog(lines, () => { UI.renderTop(); const cb = D.onDone; D.onDone = null; cb && cb(); });
  },
};
STORY_DAYS.push({
  id: 'v25_qiwei_meet', day: Wanderer.MEET, cond: () => Wanderer.on(),
  lines: () => {
    const q = { name: QIWEI.name, look: QIWEI.look };
    return [
      ['narr', '一大早，客棧還沒開門，門口的台階上已經坐了個中年人。他身上揹著八只葫蘆，一動就碰得叮咚響。'],
      [q, '掌櫃的，隨便來碗飯。……等等，別隨便。把你們店裡最平常的那一碗端來給我。'],
      ['narr', '他扒一口就停一下，像在數裡頭有幾種味道。吃完以後，他從其中七只葫蘆裡各倒了一點東西在空碗裡，推到你面前。'],
      [q, '酸、甜、苦、辣、鹹、鮮、香。我叫晏七味，在外面走了三十年，身上就揹著這七樣東西。第八只葫蘆是空的，因為我還沒找到可以裝進去的第八味。'],
      [q, '你們這碗飯味道是對的，就是做得太老實了。十月初二我再來，到時候你們拿出最拿手的三道菜，來換我這第八只葫蘆。'],
      ['player', '好，那就約十月初二。我們會把灶火燒旺了等你來。'],
      ['narr', '他留下一小包香料當作飯錢，背起葫蘆就走了。（獲得「秘製香料」×1）'],
      ['narr', '空碗裡那七樣東西混在一處，湊近了聞，味道竟然很順，一點也不嗆。'],
    ];
  },
  now: () => { G.dungeon.flags.qwMeet = G.day; Duel.giveKit('spice', 1); },
});
(function () {
  // 特別挑戰的結算：晏七味走自己的；其他照舊（天璇）
  const fs0 = Layers.below('Duel.finishSpecial', 'v25cook', Duel);
  Layers.add('Duel.finishSpecial', 'v25cook', function (won) { if (this.sp === QIWEI) return Wanderer.finish(won); return fs0 ? fs0.apply(this, arguments) : undefined; }, Duel);
  // 開店前的特別挑戰：天璇之後接晏七味
  if (typeof Hearts !== 'undefined') {
    if (!Hearts.yaoToday) Hearts.yaoToday = Hearts.duelToday;   // 只看天璇（準備畫面的提醒用）
    const dt0 = Layers.below('Hearts.duelToday', 'v25cook', Hearts), d0 = Layers.below('Hearts.duel', 'v25cook', Hearts);
    Layers.add('Hearts.duelToday', 'v25cook', function () { return dt0.apply(this, arguments) || Wanderer.today(); }, Hearts);
    Layers.add('Hearts.duel', 'v25cook', function (next) {
      const after = Wanderer.today() ? () => Wanderer.duel(next) : next;
      if (dt0.apply(Hearts)) return d0.call(Hearts, after);
      after();
    }, Hearts);
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  UI.onAct(['duelKit', 'buyKit'], function (a, ds, el, next) {
    if (a === 'duelKit') { Duel.pickKit(ds.i); return; }
    if (a === 'buyKit') {
      if (Kitchen.buy(ds.id)) { UI.toast(`買下了「${DUEL_KIT[ds.id].name}」，料理踢館排菜時可以用`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    return next();
  }, 'v25cook.js');
  if (UI.tabMarket) { const tm0 = Layers.below('UI.tabMarket', 'v25cook', UI); Layers.add('UI.tabMarket', 'v25cook', function () { return tm0.apply(this, arguments) + Kitchen.shopHTML(); }, UI); }
  if (UI.renderFeedPrep) {
    const rf0 = Layers.below('UI.renderFeedPrep', 'v25cook', UI);
    Layers.add('UI.renderFeedPrep', 'v25cook', function () {
      const out = rf0.apply(this, arguments);
      try {
        const box = document.querySelector('#feed .prep-info'); if (!box) return out;
        let h = Kitchen.intelHTML();
        if (Wanderer.today()) h += '<div class="warn">🍶 七味行者・晏七味今天會在開店前上門比試料理。</div>';
        else if (Wanderer.on() && Wanderer.f('qwMeet') && !Wanderer.f('qwWon') && G.day < TOTAL_DAYS) h += `<div class="duel-intel none">🍶 晏七味約好${State.dateStr(Wanderer.f('qwNext') || Wanderer.DUEL)}上門。他只認「味有層次」（三種口味以上）的菜。</div>`;
        if (h) box.insertAdjacentHTML('beforeend', h);
      } catch (e) { Dbg.err(e); }
      return out;
    }, UI);
  }
});
