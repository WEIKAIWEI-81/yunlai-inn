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
    return Object.keys(DUNGEONS).filter(k => !DUNGEONS[k].town && (R[k] || 0) > 0 && (typeof Explore === 'undefined' || !Explore.unlocked || Explore.unlocked(k).ok));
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
  oddsText(p) { return p >= 0.85 ? '十拿九穩' : p >= 0.65 ? '把握不小' : p >= 0.45 ? '五五之數' : p >= 0.25 ? '有些勉強' : '凶多吉少'; },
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
    const foes = (f.enemies || []).map(e => Array.isArray(e) ? { id: e[0], L: e[1] } : { id: e }).filter(e => ENEMIES[e.id] && !ENEMIES[e.id].boss);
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
    // 體力、經驗
    const cost = Delve.cost(t.area, t.fi) + (res === 'fail' ? 25 : 0), ups = [];
    for (const id of ids) {
      const c = G.companions[id];
      c.stamina = Math.max(0, Math.round(c.stamina - cost));
      if (exp > 0) {
        const lv0 = State.lv(id), u = State.gainExp(id, exp);
        if (u.length) ups.push(`${State.name(id)} Lv ${State.lv(id)}${Skills.newAt(id, lv0, State.lv(id)).map(s => `・習得「${s.name}」`).join('')}`);
      }
      if (res !== 'fail') Aff.add(c, 0.5);
    }
    G.stats.delves = (G.stats.delves || 0) + 1;
    const names = ids.map(id => State.name(id)).join('、');
    const loot = Object.keys(got).map(k => k === '文' ? `${got[k]} 文` : k === '石材' || k === '魄' ? `${k} +${got[k]}` : /^古玩/.test(k) ? k : `${k}×${got[k]}`).join('、');
    const head = { win: '滿載而歸', part: '小有收穫', fail: '鎩羽而歸' }[res];
    const text = `冒險隊（${names}）前往${A.name}・${f.name}：${head}。${res === 'fail' ? '路上吃了虧，大家帶著一身傷回來' : `打退了 ${kills} 群妖物`}${loot ? `，帶回 ${loot}` : '，兩手空空'}${exp ? `；每人經驗 +${exp}` : ''}。${ups.length ? `（升級：${ups.join('、')}）` : ''}`;
    if (typeof Journal !== 'undefined') Journal.add('🗡', text);
    return { res, text };
  },
  // 打烊：把今天的隊伍結算掉（隊伍先留著，等顧店的結算跑完再清）
  resolveAll() {
    Delve.report = [];
    for (const t of Delve.today()) { if (t.done) continue; t.done = true; const o = Delve.resolve(t); if (o) Delve.report.push(o); }
    return Delve.report;
  },
  clear() { if (G && G.teams) { G.teamPrev = G.teams.filter(t => t.day === G.day).map(t => ({ area: t.area, fi: t.fi, ids: [...t.ids] })); G.teams = []; } },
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
        rows.push(`<div class="loc dv-team"><div class="loc-main"><b>第 ${CN_NUM[i + 1]}隊</b><small>${A.name}・第 ${t.fi + 1} 層 ${f.name}（Lv ${f.lv}）</small>
          <div class="dv-heads">${t.ids.map(id => `<span class="dv-head"><img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt="">${U.esc(State.name(id))}</span>`).join('')}</div>
          <div class="sub">${Delve.oddsText(Delve.odds(t.area, t.fi, t.ids))}・今天不顧店，打烊時回來</div></div>
          <div><button class="btn sm" data-act="dvOpen" data-i="${i}">調整</button> <button class="btn sm" data-act="dvCancel" data-i="${i}">召回</button></div></div>`);
      } else if (i === T.length) {
        rows.push(`<div class="loc dv-team empty"><div class="loc-main"><b>第 ${CN_NUM[i + 1]}隊</b><small>還沒出發</small></div><div>${G.teamPrev && G.teamPrev[i] ? `<button class="btn sm" data-act="dvAgain" data-i="${i}">照上次</button> ` : ''}<button class="btn sm primary" data-act="dvOpen" data-i="${i}">編隊</button></div></div>`);
      }
    }
    const maps = (G.tmaps || []).map(m => `<span class="ex-chip sec">🗺 藏寶圖：${DUNGEONS[m.a] ? DUNGEONS[m.a].name : '？？？'}・第 ${m.f + 1} 層</span>`).join('');
    return `<h3 title="白天派 2～${Delve.maxSize()} 人去到過的祕境；收穫比夜裡親自去少${max < 2 ? '' : '。可同時兩隊'}">冒險隊</h3><div class="locs">${rows.join('')}</div>${maps ? `<div class="sec-items">${maps}</div>` : ''}`;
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
    const cands = State.joined().filter(id => id !== 'player' && (D.ids.includes(id) || (cur && cur.ids.includes(id)) || (State.available(id) && !Delve.inTeam(id))));
    const cards = cands.map(id => {
      const c = G.companions[id], on = D.ids.includes(id), tired = c.stamina < DELVE.minSta;
      const sc = Skills.school(id);
      return `<button class="chef-card dv-card ${on ? 'on' : ''}" data-act="dvToggle" data-id="${id}" ${tired && !on ? 'disabled' : ''}><img class="pt" src="${portraitURL(LOOKS[id], 4)}" alt=""><div><b>${U.esc(State.name(id))}</b> <span class="lv">Lv ${State.lv(id)}</span><div class="sub">${SCHOOL_NAME[sc] || ''}${Delve.isHealer(id) ? '・能療傷' : ''}</div><div class="sub ${tired ? 'red' : ''}">體力 ${Math.round(c.stamina)}${tired ? '（太累了）' : ''}・${JOBS[c.job] ? JOBS[c.job].name : ''}</div></div></button>`;
    }).join('');
    const p = D.ids.length >= 2 ? Delve.odds(D.area, D.fi, D.ids) : 0;
    UI.modal(`<h2>🗡 冒險隊${D.slot != null ? '・調整' : '・編隊'}</h2>
      <div class="dv-row"><span>祕境：</span>${areas.map(a => `<button class="fchip ${a === D.area ? 'on' : ''}" data-act="dvArea" data-a="${a}">${DUNGEONS[a].name}</button>`).join('')}</div>
      <div class="dv-row"><span>樓層：</span>${fl.map((x, i) => `<button class="fchip ${i === D.fi ? 'on' : ''}" data-act="dvFloor" data-f="${i}">${i + 1}・${x.name}<small> Lv ${x.lv}</small></button>`).join('')}</div>
      <p class="hint">${f.desc || ''}<br>選 2～${max} 人（少掌櫃要顧店）。每人體力 -${Delve.cost(D.area, D.fi)}；隊伍的等級、戰鬥系人數、有沒有人能療傷、兵器，都會影響成敗。</p>
      <div class="chef-list">${cards || '<p class="hint">沒有可以派出去的夥計</p>'}</div>
      <div class="dv-odds">已選 <b>${D.ids.length}</b>/${max} 人${D.ids.length >= 2 ? `　此行：<b class="${p >= 0.65 ? 'g' : p < 0.45 ? 'red' : ''}">${Delve.oddsText(p)}</b>` : '　（至少兩人）'}</div>`,
    [{ text: '取消' }, { text: '出發', cls: 'primary', keep: true, fn: () => {
      if (D.ids.length < 2) { UI.toast('一隊至少要兩個人', 'bad'); return; }
      if (!Delve.send(D.area, D.fi, D.ids, D.slot)) { UI.toast('這一隊排不出去', 'bad'); return; }
      UI.closeModal(); UI.toast(`冒險隊出發前往${DUNGEONS[D.area].name}！`, 'good'); Delve.draft = null; Delve.refresh();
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
  const av0 = State.available;
  State.available = function (id) { if (Delve.inTeam(id)) return false; return av0.apply(this, arguments); };
  const ds0 = State.dayStart;
  State.dayStart = function () { if (G.teams) G.teams = G.teams.filter(t => t.day === G.day && !t.done); return ds0.apply(this, arguments); };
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
  maps() { if (!G.tmaps) G.tmaps = []; return G.tmaps; },
  // 藏寶圖：指向一層到過（或就在下一層）的祕境
  giveMap() {
    const R = (G.dungeon && G.dungeon.reach) || {}, pool = [];
    for (const a in DUNGEONS) { const A = DUNGEONS[a]; if (A.town) continue; const n = Math.min(A.floors.length, (R[a] || 0) + (a === 'quarry' ? 1 : 0)); for (let f = 0; f < n; f++) if (!Oddity.maps().some(m => m.a === a && m.f === f)) pool.push({ a, f }); }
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
      if (mr) t = `土裡翻出一截竹簡，上頭寫著：「${mr}」`;
      else { const ru = State.makeRumor(); if (ru) t = `鋤頭勾起一片舊菜單，依稀寫著：「${ru.text}」`; }
    }
    if (kind === 'map' || (kind === 'rumor' && !t)) { const m = Oddity.giveMap(); if (m) t = `土裡埋著一只油紙包，裡面是一張${m}`; }
    if (kind === 'curio') t = `鋤頭敲到了硬東西，是一件古玩「${State.addCurio(U.pick(['herbgourd', 'lacquer', 'windchime', 'oldcoin', 'chessjade']))}」`;
    if (kind === 'stone') { const n = U.randInt(4, 8); G.stone += n; t = `田埂下挖出幾塊上好的青石（石材 +${n}）`; }
    if (kind === 'seed') { State.giveSeed('huiguang', 1); t = `菜葉底下藏著一顆會發光的種子（${FARM.seedName.huiguang}×1）`; }
    if (!t) { const n = U.randInt(6, 18) * 10; G.money += n; t = `土裡挖出一只前人埋的錢罐（${n} 文）`; }
    G.stats.oddities = (G.stats.oddities || 0) + 1;
    if (typeof Journal !== 'undefined') Journal.add('🌱', '田園奇遇：' + t);
    return t;
  },
  farmers() { return State.joined().filter(id => State.available(id) && G.companions[id].job === 'farm'); },
};
(function () {
  const h0 = State.harvest;
  State.harvest = function () {
    const out = h0.apply(this, arguments);
    if (out) {
      const p = Math.min(FARM_FIND.cap, FARM_FIND.harvest + FARM_FIND.perFarmer * Oddity.farmers().filter(id => Skills.school(id) === 'farm').length);
      if (Math.random() < p) return `${out}　✦ 奇遇：${Oddity.find()}`;
    }
    return out;
  };
  const a0 = State.advanceDay;
  State.advanceDay = function () {
    const tend = Oddity.farmers().length > 0 && G.farm.some(p => p.crop);
    const out = a0.apply(this, arguments);
    if (tend && Math.random() < FARM_FIND.tend && Array.isArray(out)) out.push(`田園奇遇：${Oddity.find()}。`);
    if (Kid.day() && Array.isArray(out)) out.push(`門口來了個揹著大木箱的孩子。古玩童${KID.name}今天要在客棧住一晚。（夜裡可以拿古玩跟他換東西）`);
    return out;
  };
  // 帶著藏寶圖到了那一層
  if (typeof Explore !== 'undefined') {
    const e0 = Explore.enter;
    Explore.enter = function (fi) {
      const out = e0.apply(this, arguments);
      const r = Explore.run, L = G.tmaps || [];
      const i = r && !r.arena ? L.findIndex(m => m.a === r.areaId && m.f === fi) : -1;
      if (i >= 0) {
        L.splice(i, 1);
        const got = [];
        const cid = AREA_CURIO[r.areaId] ? U.pick(AREA_CURIO[r.areaId]) : null;
        got.push(`古玩「${Explore.gCurio(cid, true)}」`);
        const n = Math.round(U.randInt(60, 120) * lvPow(r.area.floors[fi].lv || 1)); Explore.gMoney(n); got.push(`${n} 文`);
        if (Math.random() < 0.3) got.push(Explore.gTreasureTool());
        Explore.log(`照著藏寶圖上的記號，你們在角落挖出了一只木箱：${got.join('、')}！`, 'loot');
        if (!Explore.headless && Explore.render && !r.over) Explore.render();
      }
      return out;
    };
  }
})();

// ============================================================
//  古玩童
// ============================================================
const KID = {
  id: 'curiokid', name: '阿拾', title: '古玩童', dom: 6,
  bio: '揹著一只比人還高的木箱，走遍各州收舊貨的孩子。沒人知道他幾歲，也沒人見過他長大。跟他換東西，光有銀子不行，還得拿出「有故事的東西」。',
  hello: ['掌櫃的，有沒有「有故事的東西」？我拿好東西跟你換。', '銀子我也收，可光有銀子不行，銀子沒有故事。', '我的箱子裡，什麼都有，就是沒有不講價的東西。', '這一趟我只住一晚。箱子裡有幾樣東西，下回來就沒了。', '你那件古玩，上面有很老很老的手印。我喜歡。'],
  bye: ['成交。它會去一個好地方的。', '嘿嘿，這筆不虧——我是說你不虧。', '好東西要給懂的人。'],
};
Object.assign(LOOKS, { curiokid: { skin: '#f6dcc0', hair: '#3a2a20', style: ['twinbuns', 'headband'], acc: '#c8a040', cloth: '#7a5a9a', clothS: '#5a3e78', accent: '#f0d070', pants: '#3a2a48' } });
// cost：要付的古玩總價值；want：指定的古玩（即期）
const KID_GOODS = {
  warp:    { name: () => `${typeof WARP !== 'undefined' ? WARP.name : '縮地符'} ×2`, cost: 400, stock: 2, cond: () => typeof Warp !== 'undefined', give: () => Warp.give(2) },
  pill:    { name: () => `${POTIONS.pill.name} ×2`, cost: 350, stock: 2, cond: () => !!POTIONS.pill, give: () => { G.potions.pill = (G.potions.pill || 0) + 2; } },
  elixir:  { name: () => `${POTIONS.elixir.name} ×1`, cost: 500, stock: 2, cond: () => !!POTIONS.elixir, give: () => { G.potions.elixir = (G.potions.elixir || 0) + 1; } },
  qi:      { name: () => `${POTIONS.qipill.name} ×3`, cost: 300, stock: 2, cond: () => !!POTIONS.qipill, give: () => { G.potions.qipill = (G.potions.qipill || 0) + 3; } },
  rare:    { name: () => '珍稀食材 ×3', cost: 350, stock: 2, give: () => { const got = []; for (let i = 0; i < 3; i++) { const id = U.pick(State.rareIds().filter(k => !INGREDIENTS[k].xian)); G.stock[id] = (G.stock[id] || 0) + 1; got.push(INGREDIENTS[id].name); } return got.join('、'); } },
  stone:   { name: () => '石材 ×20', cost: 300, stock: 2, give: () => { G.stone += 20; } },
  po:      { name: () => '魄 ×30', cost: 500, stock: 2, cond: () => typeof Soul !== 'undefined', give: () => { G.po = (G.po || 0) + 30; } },
  tmap:    { name: () => '藏寶圖 ×1', cost: 450, stock: 1, cond: () => G.unlocks.explore, give: () => Oddity.giveMap() || (G.money += 300, '（沒有新的藏寶處，折成 300 文）') },
  seed:    { name: () => `${FARM.seedName.huiguang} ×1`, cost: 600, stock: 2, cond: () => typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng(), give: () => State.giveSeed('huiguang', 1) },
  regret:  { name: () => `${RELICS.pill.name} ×1`, cost: 1200, stock: 1, cond: () => typeof Regret !== 'undefined', give: () => Regret.give('pill', 1) },
  tool:    { name: () => '寶物道具 ×1', cost: 1500, stock: 1, cond: () => State.month() >= 4, give: () => State.treasureTool() },
  weapon:  { name: () => `${typeof Tier !== 'undefined' ? Tier.name(3) : '珍品'}兵器 ×1`, cost: 1400, stock: 1, cond: () => typeof Armory !== 'undefined', give: () => `兵器「${Armory.give(Armory.pick(3))}」` },
  trinket: { name: () => '隨身飾品 ×1', cost: 900, stock: 1, cond: () => Kid.trinkets(false).length > 0, give: () => Kid.giveTrinket(U.pick(Kid.trinkets(false))) },
  // —— 即期：只有這一次來訪才有 ——
  s_glass:  { name: () => `${RELICS.glass.name} ×1`, want: 'sundial', timed: true, cond: () => typeof Regret !== 'undefined', give: () => Regret.give('glass', 1) },
  s_weapon: { name: () => `${typeof Tier !== 'undefined' ? Tier.name(4) : '稀世'}兵器 ×1`, want: 'swordtassel', timed: true, cond: () => typeof Armory !== 'undefined' && State.month() >= 6, give: () => `兵器「${Armory.give(Armory.pick(4))}」` },
  s_recipe: { name: () => '古食譜（四階以上）', want: 'oldmenu', timed: true, cond: () => RECIPES.some(r => !G.recipes[r.id] && r.tier >= 4), give: () => { const r = State.learnRandom(5, null, 4); return r ? `學會了「${r.name}」` : null; } },
  s_herb:   { name: () => '千年人參 ×3', want: 'herbgourd', timed: true, give: () => { G.stock.ginseng = (G.stock.ginseng || 0) + 3; } },
  s_po:     { name: () => '魄 ×80', want: 'soulbell', timed: true, cond: () => typeof Soul !== 'undefined', give: () => { G.po = (G.po || 0) + 80; } },
  s_tool:   { name: () => '寶物道具 ×1', want: 'luban', timed: true, give: () => State.treasureTool() },
  s_warp:   { name: () => `${typeof WARP !== 'undefined' ? WARP.name : '縮地符'} ×5`, want: 'windchime', timed: true, cond: () => typeof Warp !== 'undefined', give: () => Warp.give(5) },
  s_map:    { name: () => '藏寶圖 ×2', want: 'chessjade', timed: true, cond: () => G.unlocks.explore, give: () => [Oddity.giveMap(), Oddity.giveMap()].filter(Boolean).join('、') || null },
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
    G.kid = { day: G.day, offers, n: ((G.kid && G.kid.n) || 0) + 1 };
    return offers;
  },
  payable() { return G.curios.map((id, i) => ({ id, i })).filter(x => CURIOS[x.id] && !CURIOS[x.id].unique); },
  sum() { return Kid.pay.reduce((s, i) => s + ((CURIOS[G.curios[i]] || {}).value || 0), 0); },
  trade(i) {
    const o = Kid.offers()[i], d = o && Kid.def(o);
    if (!o || !d || o.left <= 0) return null;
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
      <button class="btn sm primary" data-act="kidOpen">換東西</button></div>`;
  },
  modal(msg) {
    const offers = Kid.offers();
    const rows = offers.map((o, i) => {
      const d = Kid.def(o); if (!d) return '';
      const sold = o.left <= 0, has = d.want ? G.curios.includes(d.want) : true;
      const price = d.want ? `要「<b class="${has ? 'g' : 'red'}">${CURIOS[d.want].name}</b>」` : `古玩價值 <b>${d.cost}</b>`;
      const btn = sold ? '<small>換走了</small>' : d.want ? `<button class="btn sm primary" data-act="kidTrade" data-i="${i}" ${has ? '' : 'disabled'}>交換</button>` : `<button class="btn sm ${Kid.sel === i ? 'primary' : ''}" data-act="kidSel" data-i="${i}">${Kid.sel === i ? '挑古玩中' : '交換'}</button>`;
      return `<div class="shop-item kid-item ${d.timed ? 'timed' : ''} ${sold ? 'sold' : ''}"><div><b>${d.name()}</b>${d.timed ? '<span class="kid-tag">即期</span>' : ''}<small>${price}${d.desc ? `・${d.desc}` : ''}${!d.timed && o.left > 1 ? `・剩 ${o.left}` : ''}</small></div>${btn}</div>`;
    }).join('');
    let payHTML = '';
    if (Kid.sel != null && offers[Kid.sel] && Kid.def(offers[Kid.sel])) {
      const d = Kid.def(offers[Kid.sel]), sum = Kid.sum();
      const list = Kid.payable().map(x => `<button class="fchip ${Kid.pay.includes(x.i) ? 'on' : ''}" data-act="kidPay" data-i="${x.i}">${CURIOS[x.id].name}<small> ${CURIOS[x.id].value}</small></button>`).join('');
      payHTML = `<div class="kid-pay"><b>拿哪幾件古玩換「${d.name()}」？</b><div class="kid-curios">${list || '<small>身上沒有能換的古玩。</small>'}</div>
        <div class="kid-sum">已放上 <b class="${sum >= d.cost ? 'g' : 'red'}">${sum}</b> / ${d.cost}（不找零）　<button class="btn sm primary" data-act="kidTrade" data-i="${Kid.sel}" ${sum >= d.cost ? '' : 'disabled'}>成交</button></div></div>`;
    }
    UI.modal(`<h2>🧸 古玩童・${KID.name}</h2>
      <p class="kid-say"><img class="pt" src="${portraitURL(LOOKS.curiokid, 3)}" alt="">「${msg || U.pick(KID.hello)}」</p>
      <div class="shop-list">${rows}</div>${payHTML}
      <p class="hint">身上的古玩：${G.curios.length ? G.curios.map(id => CURIOS[id] ? CURIOS[id].name : '').filter(Boolean).join('、') : '一件也沒有'}</p>`, [{ text: '改天再說' }], { wide: true, cls: 'kid-modal' });
  },
  act(a, ds) {
    if (!Kid.here()) return;
    if (a === 'kidOpen') { Kid.sel = null; Kid.pay = []; return Kid.modal(); }
    if (a === 'kidSel') { Kid.sel = Kid.sel === +ds.i ? null : +ds.i; Kid.pay = []; return Kid.modal(); }
    if (a === 'kidPay') { const i = +ds.i; Kid.pay = Kid.pay.includes(i) ? Kid.pay.filter(x => x !== i) : [...Kid.pay, i]; return Kid.modal(); }
    if (a === 'kidTrade') {
      const t = Kid.trade(+ds.i);
      if (!t) { UI.toast('還換不了', 'bad'); return Kid.modal(); }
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
  const in0 = Sim.init;
  Sim.init = function () {
    const out = in0.apply(this, arguments);
    this.showBill1 = this.showBill2 = 0;
    for (const w of this.perfs || []) {
      const T = SHOW_TRAIT[w.id]; if (!T) continue;
      const k = (G.decor && G.decor.stage ? SHOW.stageBonus : 1) * (w.fat == null ? 1 : w.fat), up = w.x >= SCENE.F2;
      w.trait = T;
      if (T.bill) { if (up) this.showBill2 += T.bill * k; else this.showBill1 += T.bill * k; }
      if (T.tip) { if (up) this.perfTip2 += T.tip * k; else this.perfTip1 += T.tip * k; }
      if (T.calm) { if (up) this.calm2 = Math.min(SHOW.cap + 0.1, this.calm2 + T.calm * k); else this.calm1 = Math.min(SHOW.cap + 0.1, this.calm1 + T.calm * k); }
      if (T.rich && this.dec) this.dec.rich = (this.dec.rich || 0) + T.rich * k;
      if (T.lodge) for (const l of G.lodgers) l.sat = U.clamp(l.sat + T.lodge * k, 0, 100);
      this.log(`🎭 ${w.name}・${T.act}——「${T.name}」`, 'sys');
    }
    return out;
  };
  const pl0 = Sim.payAndLeave;
  Sim.payAndLeave = function (p) {
    const r0 = this.stats.revenue;
    const out = pl0.apply(this, arguments);
    const k = p && p.upstairs ? this.showBill2 : this.showBill1;
    if (k > 0) { const b = Math.round((this.stats.revenue - r0) * k); if (b > 0) { G.money += b; this.stats.revenue += b; this.stats.showBill = (this.stats.showBill || 0) + b; } }
    return out;
  };
  // 表演台上的動作（畫在人物之後）
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const note = (g, x, y, c) => { px(g, x, y, 1, 3, c); px(g, x - 1, y + 2, 2, 2, c); px(g, x + 1, y, 1, 1, c); };
  const SHOW_ANIM = {
    ruyan(g, e, t) {   // 小桌、驚堂木、摺扇
      px(g, e.x + 6, e.y - 7, 6, 1, '#7a4a20'); px(g, e.x + 7, e.y - 6, 1, 5, '#5a3418'); px(g, e.x + 10, e.y - 6, 1, 5, '#5a3418');
      const c = t % 6, up = c < 4.6;
      px(g, e.x + 8, e.y - (up ? 11 : 9), 3, 2, '#3a2010');
      if (!up) { px(g, e.x + 5, e.y - 10, 1, 1, '#fff0a0'); px(g, e.x + 12, e.y - 10, 1, 1, '#fff0a0'); px(g, e.x + 9, e.y - 12, 1, 1, '#ffffff'); }
      const open = Math.sin(t * 0.8) > 0;
      if (open) { px(g, e.x - 8, e.y - 14, 4, 1, '#f0e8d0'); px(g, e.x - 7, e.y - 13, 3, 1, '#e0d0a8'); px(g, e.x - 6, e.y - 12, 2, 1, '#c8a060'); }
      else px(g, e.x - 6, e.y - 14, 1, 4, '#c8a060');
    },
    hongxiao(g, e, t) {   // 轉起來的紅裙與水袖
      const w = Math.abs(Math.cos(t * 1.4)) * 7 + 3;
      g.globalAlpha = 0.75; px(g, e.x - w, e.y - 5, w * 2, 2, '#e04858'); px(g, e.x - w + 1, e.y - 3, w * 2 - 2, 1, '#a82838'); g.globalAlpha = 1;
      const a = t * 1.4;
      for (let i = 0; i < 5; i++) { const q = a - i * 0.35; px(g, e.x + Math.cos(q) * (8 + i), e.y - 13 + Math.sin(q) * 4, 1, 1, i % 2 ? '#ffd0d8' : '#f06878'); }
      for (let i = 0; i < 5; i++) { const q = a + Math.PI - i * 0.35; px(g, e.x + Math.cos(q) * (8 + i), e.y - 13 + Math.sin(q) * 4, 1, 1, i % 2 ? '#ffd0d8' : '#f06878'); }
    },
    xiaoqi(g, e, t) {   // 拋接三只碗
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.9 + i * 2.1) % (Math.PI * 2), bx = e.x + Math.cos(q) * 7, by = e.y - 24 - Math.abs(Math.sin(q)) * 7;
        px(g, bx - 1, by, 3, 1, '#f4f0e8'); px(g, bx, by + 1, 1, 1, '#b0c8e0');
      }
      if (Math.floor(t) % 5 === 0) { px(g, e.x + 8, e.y - 16, 2, 2, '#ff9020'); px(g, e.x + 9, e.y - 18, 1, 2, '#ffe060'); }
    },
    guqu(g, e, t) {   // 琵琶與飄起的音符
      px(g, e.x + 3, e.y - 10, 3, 4, '#8a5a2a'); px(g, e.x + 4, e.y - 14, 1, 4, '#5a3418'); px(g, e.x + 4, e.y - 9, 1, 2, '#e8d0a0');
      for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i * 0.33) % 1; g.globalAlpha = 1 - q; note(g, e.x + 8 + i * 4 + Math.sin((t + i) * 2) * 2, e.y - 16 - q * 14, ['#9ad8ff', '#ffe890', '#ffffff'][i]); }
      g.globalAlpha = 1;
    },
    haire(g, e, t) {   // 歌聲的波紋
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.35 + i / 3) % 1, r = 4 + q * 14;
        g.globalAlpha = (1 - q) * 0.8; g.strokeStyle = i % 2 ? '#bfe8ff' : '#7ac0f0'; g.lineWidth = 1;
        g.beginPath(); g.ellipse(Math.round(e.x), Math.round(e.y - 16), r, r * 0.45, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      }
      g.globalAlpha = 1;
      px(g, e.x - 7, e.y - 8, 1, 6, '#6a4a2a'); px(g, e.x - 8, e.y - 10, 3, 3, '#ffd070');   // 手邊一盞漁燈
    },
    _(g, e, t) { for (let i = 0; i < 2; i++) { const q = (t * 0.5 + i * 0.5) % 1; g.globalAlpha = 1 - q; note(g, e.x + 7 + i * 4, e.y - 16 - q * 12, '#ffe890'); } g.globalAlpha = 1; },
  };
  const de0 = Sim.drawEntity;
  Sim.drawEntity = function (g, e, min) {
    const out = de0.apply(this, arguments);
    if (e && e.job === 'perform' && e.kind === 'worker') { try { (SHOW_ANIM[e.id] || SHOW_ANIM._)(g, e, e.phase || 0); } catch (err) { } g.globalAlpha = 1; }
    return out;
  };
  // 表演安排的提示：列出每個人的招牌
  const h0 = Stage.hint;
  Stage.hint = function () {
    let h = h0.apply(this, arguments);
    if (!Stage.on()) return h;
    const ps = State.joined().filter(id => Stage.can(id) && SHOW_TRAIT[id]);
    if (ps.length) h += `<div class="show-traits">${ps.map(id => { const T = SHOW_TRAIT[id], on = G.companions[id].job === 'perform'; return `<span class="show-trait ${on ? 'on' : ''}"><b>${U.esc(State.name(id))}・${T.act}</b>「${T.name}」<small>${T.desc}</small></span>`; }).join('')}</div>`;
    return h;
  };
})();

// ============================================================
//  介面掛載
// ============================================================
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  UI.onAct(/^(?:dv|kid)[A-Z]/, function (a, ds, el, next) {
    if (/^dv[A-Z]/.test(a)) return Delve.act(a, ds || {});
    if (/^kid[A-Z]/.test(a)) return Kid.act(a, ds || {});
    return next();
  }, 'v25party.js');
  if (UI.tabExplore) {
    const te0 = UI.tabExplore;
    UI.tabExplore = function () {
      const h = te0.apply(this, arguments), dv = Delve.tabHTML();
      if (!dv) return h;
      const at = h.indexOf('<h3>祕境傳聞');
      return at >= 0 ? h.slice(0, at) + dv + h.slice(at) : h + dv;
    };
  }
  if (UI.renderNight) {
    const rn0 = UI.renderNight;
    UI.renderNight = function () {
      const out = rn0.apply(this, arguments);
      if (Kid.here()) {
        const P = document.querySelector('#panel .night-panel');
        const h = P && [...P.querySelectorAll('h3')].find(x => x.textContent.indexOf('今晚的住客') === 0);
        if (h && !P.querySelector('.lcard.kid')) h.insertAdjacentHTML('beforebegin', `<h3 title="雙數月的初六才來">稀客</h3><div class="llist">${Kid.cardHTML()}</div>`);
      }
      return out;
    };
  }
  // 打烊結算：冒險隊回來
  if (typeof Game !== 'undefined') {
    const eb0 = Game.endBusiness;
    Game.endBusiness = function () {
      Delve.resolveAll();
      try { return eb0.apply(this, arguments); } finally { Delve.clear(); Delve.report = []; }
    };
    const ss0 = UI.showSummary;
    UI.showSummary = function (s, extra, onClose) { return ss0.call(this, s, Delve.reportHTML() + (s && s.showBill ? `<div class="rumor">🎭 說書留客，多賣了 ${s.showBill} 文的小菜。</div>` : '') + (extra || ''), onClose); };
    const rd0 = Game.restDay;
    Game.restDay = function () {
      Delve.resolveAll();
      const m0 = UI.modal, html = Delve.reportHTML();
      if (html) UI.modal = function (h, b, o) { UI.modal = m0; return m0.call(UI, h + html, b, o); };
      try { return rd0.apply(this, arguments); } finally { UI.modal = m0; Delve.clear(); Delve.report = []; }
    };
  }
});
