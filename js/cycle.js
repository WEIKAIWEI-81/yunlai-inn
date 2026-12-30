// 用途：周目紀錄、繼承、收集冊；周目登記表 Cycle.onRecord／onApply
// ============================================================
//  雲來客棧 — v14／v15 二周目：繼承、二周目限定內容、收集冊、後悔寶物
//  （載入順序：… → cookbook → cycle → errands → abyss → ui → main）
// ============================================================
// v15：一周目能請到一位傳說夥伴（劍無歸或瑤光，v184 起二選一），但傳說夥伴在一周目不能成為戀人；
//      謝夫、呂布的傳聞要到二周目才聽得到，「茶約」「星願」兩條戀愛任務也是二周目限定。
//      二周目還有兩座新祕境（歸墟海眼、鏡淵）、兩位新夥伴、十二道新菜（見 abyss.js）。
// 結局時記下「通關紀錄」，回到標題可以開始二周目：技能、等級與能力、食材、銀兩、傳聞、菜譜、道具全部自動繼承，
//      任務從頭來過；上一輪拿過的東西會比較好拿（夥伴好感、免名聲門檻、地圖必得）。
// 後悔寶物：每天早上自動留一份回溯點（不含經營手札、壓縮後存在 localStorage），
//           在經營手札上選一天，用寶物回到那天早上。
//           取得：行商偶爾販售後悔藥、踢館獎勵（溯光沙漏）、祕境頭目掉落（二周目新祕境掉太虛回溯鏡）。

const CLEAR_KEY = 'yunlai_inn_clear_v1';
const SNAP_KEY = 'yunlai_inn_snaps_v1';
const NG_RUMORS = ['r_mech', 'r_lubu'];
const NG_AREAS = ['mech', 'hulao', 'guixu', 'jing'];
const C1_LEGENDS = ['yan', 'yaoguang'];          // 一周目也請得到、但不能成為戀人
const AREA_BOSS = { mech: 'colossus', sword: 'swordsoul', star: 'skywolf', hulao: 'halberdsoul' };
const MAP_AREA = { mist: 'sword', snow: 'star', north: 'hulao' };

// ---------------- 後悔寶物 ----------------
const RELICS = {
  pill:   { name: '後悔藥',     icon: '💊', range: 1,   desc: '回到昨天或今天的早上', src: '行商偶爾會賣（每月初四、初八、節慶）；部分祕境頭目' },
  glass:  { name: '溯光沙漏',   icon: '⏳', range: 10,  desc: '回到十天之內任何一天的早上', src: '七月、十一月的踢館獎勵；部分祕境頭目' },
  mirror: { name: '太虛回溯鏡', icon: '🪞', range: 999, desc: '回到經營手札上任何一天的早上', src: '二周目新祕境的頭目' },
};
const RELIC_ORDER = ['pill', 'glass', 'mirror'];
const RELIC_PRICE = 1500, RELIC_SHOP_P = 0.2;
// 祕境頭目第一次被打倒時掉落的後悔寶物（二周目新頭目的寫在 abyss.js）
const BOSS_RELIC = { lavagolem: 'pill', zombieking: 'pill', blackfox: 'glass', swordsoul: 'pill', skywolf: 'pill', xiadragon: 'glass', colossus: 'glass', halberdsoul: 'glass', yandemon: 'pill' };
const ARENA_RELIC = { 7: 'glass', 11: 'glass' };

// ---------------- 二周目的繼承項目（v15：全部自動繼承） ----------------
const INHERIT = [
  { id: 'skills',  name: '技能',       desc: '少掌櫃和每位夥伴學會的技能全部保留，夥伴重新加入就會用' },
  { id: 'growth',  name: '等級與能力', desc: '少掌櫃和夥伴的等級、四項能力全部保留（夥伴重新加入時套用）' },
  { id: 'stock',   name: '食材',       desc: '庫房裡的食材全部帶過來' },
  { id: 'money',   name: '銀兩',       desc: '上一輪的銀兩全部帶過來' },
  { id: 'rumors',  name: '傳聞',       desc: '聽過的祕境傳聞都還記得；任務要從頭來過（地圖、頭目、邀請）' },
  { id: 'recipes', name: '菜譜',       desc: '學會的菜都還記得（熟練度減半）' },
  { id: 'items',   name: '道具與收藏', desc: '職業道具（專屬寶物除外）、藥品、古玩、沒用完的後悔寶物與縮地符' },
  { id: 'bonds',   name: '故人情誼',   desc: '上一輪加入過的夥伴，重新加入時好感 +15；打倒過頭目的傳說祕境免名聲門檻，地圖一定找得到' },
];
const INHERIT_AUTO = '怪物圖鑑的紀錄也會保留。';

// ============================================================
//  壓縮：UTF-8 → LZW（9～16 位元）→ 每 15 位元裝成一個字元（避開代理字元）
// ============================================================
const Pack = {
  zip(str) {
    const bytes = new TextEncoder().encode(str);
    if (!bytes.length) return '';
    const CLEAR = 256, END = 257, FIRST = 258, MAXB = 16, LIMIT = 1 << MAXB;
    let dict = new Map(), next = FIRST, width = 9;
    const out = []; let acc = 0, nb = 0;
    const emit = (code, w) => {
      for (let i = w - 1; i >= 0; i--) {
        acc = (acc << 1) | ((code >> i) & 1); nb++;
        if (nb === 15) { out.push(String.fromCharCode(acc + 32)); acc = 0; nb = 0; }
      }
    };
    let w = bytes[0];
    for (let i = 1; i < bytes.length; i++) {
      const c = bytes[i], key = w * 256 + c, hit = dict.get(key);
      if (hit !== undefined) { w = hit; continue; }
      emit(w, width);
      if (next < LIMIT) { dict.set(key, next++); if (next > (1 << width) && width < MAXB) width++; }
      else { emit(CLEAR, width); dict = new Map(); next = FIRST; width = 9; }
      w = c;
    }
    emit(w, width);
    if (next + 1 > (1 << width) && width < MAXB) width++;   // 解碼端讀結束碼前會先多加一筆字典，寬度跟著它走
    emit(END, width);
    if (nb) out.push(String.fromCharCode((acc << (15 - nb)) + 32));
    return out.join('');
  },
  unzip(s) {
    if (!s) return '';
    const CLEAR = 256, END = 257, FIRST = 258, MAXB = 16, LIMIT = 1 << MAXB;
    let pos = 0, acc = 0, nb = 0;
    const total = s.length * 15;
    let used = 0;
    const read = (w) => {
      let v = 0;
      for (let i = 0; i < w; i++) {
        if (nb === 0) { acc = s.charCodeAt(pos++) - 32; nb = 15; }
        nb--; v = (v << 1) | ((acc >> nb) & 1);
      }
      used += w;
      return v;
    };
    let dict = [], next = FIRST, width = 9, prev = null;
    const out = [];
    const entry = (k) => k < 256 ? [k] : dict[k];
    while (used + width <= total) {
      if (prev !== null && next + 1 > (1 << width) && width < MAXB) width++;
      if (used + width > total) break;
      const k = read(width);
      if (k === END) break;
      if (k === CLEAR) { dict = []; next = FIRST; width = 9; prev = null; continue; }
      let e;
      if (prev === null) { e = entry(k); if (!e) break; }
      else {
        e = k < next ? entry(k) : (k === next ? prev.concat(prev[0]) : null);
        if (!e) break;
        if (next < LIMIT) dict[next++] = prev.concat(e[0]);
      }
      for (const b of e) out.push(b);
      prev = e;
    }
    return new TextDecoder().decode(new Uint8Array(out));
  },
};

// ============================================================
//  周目
// ============================================================
const Cycle = {
  n() { return (typeof G !== 'undefined' && G && G.cycle) || 1; },
  ng() { return Cycle.n() >= 2; },
  carry() { return (typeof G !== 'undefined' && G && G.ngCarry) || null; },
  // 上一輪加入過／打倒過
  met(id) { const C = Cycle.carry(); return !!(C && Cycle.ng() && (C.met || []).includes(id)); },
  beat(boss) { const C = Cycle.carry(); return !!(C && Cycle.ng() && (C.bosses || []).includes(boss)); },
  // v184（作者 2026-12-22）：劍無歸、瑤光從第二輪起就能談戀愛（茶約、星願），不用上一輪加入過；其他人照舊看 met
  canLove(id) { return Cycle.met(id) || (Cycle.ng() && C1_LEGENDS.includes(id)); },
  // ---------- 通關紀錄 ----------
  clearRec() { try { const s = localStorage.getItem(CLEAR_KEY); return s ? LV193.fixRec(JSON.parse(s)) : null; } catch (e) { return null; } },
  points(stars, trueEnd) { return 3 + (stars || 1) + (trueEnd ? 2 : 0); },
  // 學會的技能名稱（包含上一輪帶過來的）
  learnedSk(id) {
    const out = new Set();
    if (!G.companions[id]) return [];
    for (const s of Skills.list(id)) if (Skills.ok(id, s)) out.add(s.name);
    for (const n of ((G.skSeen && G.skSeen[id]) || [])) out.add(n);
    const C = Cycle.carry(); if (C && C.comps && C.comps[id]) for (const n of (C.comps[id].sk || [])) out.add(n);
    return [...out];
  },
  recordClear(EV, trueEnd) {
    try {
      const prev = Cycle.clearRec(), C0 = Cycle.carry() || {};
      const comps = JSON.parse(JSON.stringify(C0.comps || {}));   // 這一輪沒請到的夥伴，保留上一輪的紀錄
      for (const id in G.companions) {
        const c = G.companions[id];
        comps[id] = { lv: c.lv, exp: Math.round(c.exp || 0), attr: { ...c.attr }, sk: id === 'player' ? [] : Cycle.learnedSk(id) };
        if (c.hpUp) comps[id].hpUp = c.hpUp;   // v48：吃過的丹藥（戰鬥體力上限）
      }
      const met = [...new Set([...(C0.met || []), ...Object.keys(G.companions).filter(id => id !== 'player'), ...Object.keys(G.left || {})])];
      const bosses = [...new Set([...(C0.bosses || []), ...Object.keys(G.dungeon.bosses || {}).filter(k => G.dungeon.bosses[k])])];
      const psk = [...new Set([...(C0.psk || []), ...Object.keys(PLAYER_SKILLS).filter(k => Skills.pCan(k))])];
      const stock = {}; for (const k in G.stock) if (G.stock[k] > 0 && INGREDIENTS[k]) stock[k] = G.stock[k];
      const rec = {
        v: 2, cycle: Cycle.n(), stars: EV.rank.stars, rank: EV.rank.name, trueEnd: !!trueEnd,
        name: G.playerName, gender: G.gender, points: Cycle.points(EV.rank.stars, trueEnd),
        best: Math.max(EV.rank.stars, (prev && prev.best) || 0), clears: ((prev && prev.clears) || 0) + 1,
        collect: Collect.summary(),
        carry: {
          lv193: 1,   // 等級是上限拉高以後的（battle-11 的 LV193）
          recipes: Object.fromEntries(Object.entries(G.recipes).map(([id, r]) => [id, Math.round(r.mastery || 0)])),
          comps, psk, met, bosses, stock,
          money: Math.round(G.money), tools: G.tools.filter(t => TOOLS[t] && !TOOLS[t].unique),
          potions: { ...(G.potions || {}) }, relics: { ...(G.relics || {}) }, curios: [...(G.curios || [])], warp: G.warp || 0, seeds: { ...(G.seeds || {}) }, po: G.po || 0, skLv: JSON.parse(JSON.stringify(G.skLv || {})),
          rumors: Object.keys(G.mapRumors || {}).filter(k => MAP_RUMORS[k] && !MAP_RUMORS[k].omen && G.mapRumors[k] > 0),   // 各地的怪事（v240）下一輪重新聽
          bestiary: JSON.parse(JSON.stringify(G.bestiary || {})),
        },
      };
      return rec;   // 寫入在下面的 Cycle.recordClear 登記表最後做一次（Cycle.writeClear）
    } catch (e) { console.error('通關紀錄整理失敗：', e); return null; }
  },
  // ---------- 開始二周目：全部自動繼承 ----------
  apply(g, rec) {
    const C = LV193.fixRec(rec).carry || {};   // 等級上限拉高以前的通關紀錄，等級先換算（battle-11 的 LV193）
    const G0 = typeof G !== 'undefined' ? G : null;
    G = g;
    try {
      g.cycle = (rec.cycle || 1) + 1;
      g.inherit = INHERIT.map(o => o.id);
      const comps = JSON.parse(JSON.stringify(C.comps || {}));
      if (!C.comps && C.player) comps.player = { lv: C.player.lv, attr: C.player.attr, sk: [] };   // v14 的舊紀錄
      g.ngCarry = { comps, psk: [...(C.psk || [])], met: [...(C.met || [])], bosses: [...(C.bosses || [])] };
      g.bestiary = JSON.parse(JSON.stringify(C.bestiary || {}));
      for (const id in (C.recipes || {})) if (RECIPE[id]) g.recipes[id] = { mastery: Math.floor(C.recipes[id] / 2), cooked: 0 };
      for (const k in (C.stock || {})) if (INGREDIENTS[k]) g.stock[k] = (g.stock[k] || 0) + C.stock[k];
      g.money += Math.max(0, C.money || 0);
      for (const t of (C.tools || [])) if (TOOLS[t] && !TOOLS[t].unique && !g.tools.includes(t)) State.gainTool(t);
      g.potions = g.potions || {}; for (const k in (C.potions || {})) if (typeof POTIONS === 'undefined' || POTIONS[k]) g.potions[k] = (g.potions[k] || 0) + C.potions[k];
      g.relics = g.relics || {}; for (const k in (C.relics || {})) if (RELICS[k]) g.relics[k] = (g.relics[k] || 0) + C.relics[k];
      if (C.warp > 0) g.warp = (g.warp || 0) + C.warp;   // v17：縮地符
      if (C.seeds) for (const k in C.seeds) if (C.seeds[k] > 0) { g.seeds = g.seeds || {}; g.seeds[k] = (g.seeds[k] || 0) + C.seeds[k]; }   // v19：迴光果種子
      if (C.po > 0) g.po = (g.po || 0) + C.po;   // v20：魄與技能等級
      if (C.skLv) { g.skLv = g.skLv || {}; for (const id in C.skLv) { const m = g.skLv[id] || (g.skLv[id] = {}); for (const n in C.skLv[id]) m[n] = Math.max(m[n] || 1, Math.min(5, C.skLv[id][n] || 1)); } }
      g.curios = [...new Set([...(g.curios || []), ...(C.curios || []).filter(k => typeof CURIOS === 'undefined' || CURIOS[k])])];
      g.mapRumors = g.mapRumors || {}; for (const rid of (C.rumors || [])) if (MAP_RUMORS[rid] && !g.mapRumors[rid]) g.mapRumors[rid] = 1;
      for (const id in g.companions) Cycle.grow(g, id);
    } finally { G = G0 || g; }
    return g;
  },
  // 夥伴（重新）加入時：套上上一輪的等級與能力
  grow(g, id) {
    const k = g.ngCarry && g.ngCarry.comps && g.ngCarry.comps[id], c = g.companions[id];
    if (!k || !c) return;
    const lv = Math.min(State.maxLv ? State.maxLv(g) : MAX_LV, k.lv || 1);
    if (lv > c.lv) { c.lv = lv; c.exp = k.exp || 0; }
    for (const a in c.attr) c.attr[a] = Math.max(c.attr[a], Math.min(100, (k.attr || {})[a] || 0));
    if (k.hpUp) c.hpUp = Math.max(c.hpUp || 0, k.hpUp);
    c.stamina = Math.round(100 + (lvPow(c.lv) - 1) * 5);
  },
  // 二周目開場：繼承了什麼
  summaryHTML(rec) {
    const C = rec.carry || {};
    const nComp = Object.keys(C.comps || {}).filter(id => id !== 'player').length;
    const nSk = Object.values(C.comps || {}).reduce((s, x) => s + ((x.sk || []).length), 0) + (C.psk || []).length;
    const p = (C.comps && C.comps.player) || C.player || {};
    const stockN = Object.values(C.stock || {}).reduce((s, n) => s + n, 0);
    const facts = {
      skills: `技能 ${nSk} 個（少掌櫃與 ${nComp} 位夥伴）`,
      growth: `少掌櫃 Lv ${p.lv || 1}；夥伴 ${nComp} 位的等級與能力`,
      stock: `食材 ${stockN} 份`,
      money: `${(C.money || 0).toLocaleString()} 文`,
      rumors: `傳聞 ${(C.rumors || []).length} 則`,
      recipes: `菜譜 ${Object.keys(C.recipes || {}).length} 道`,
      items: `道具 ${(C.tools || []).length} 件・古玩 ${(C.curios || []).length} 件・後悔寶物 ${Object.values(C.relics || {}).reduce((s, n) => s + n, 0)} 個${C.warp ? `・縮地符 ${C.warp} 張` : ''}`,
      bonds: `加入過的夥伴 ${(C.met || []).length} 位・打倒過的頭目 ${(C.bosses || []).length} 隻`,
    };
    const rows = INHERIT.map(o => `<div class="ih-row on sum"><b>✓ ${o.name}</b><span class="ih-cost">${facts[o.id] || ''}</span><small>${o.desc}</small></div>`).join('');
    return `<h2>第 ${rec.cycle + 1} 周目・繼承</h2>
      <p class="hint">上一輪的評價是「${U.esc(rec.rank)}」${rec.trueEnd ? '，結局是「客似雲來」' : ''}。下面這些會帶進新的一輪；任務、劇情和客棧的規模從頭開始。${INHERIT_AUTO}</p>
      <div class="ih-list">${rows}</div>
      <p class="hint">這一輪，會遇見上一輪沒見過的人和地方。</p>`;
  },
  // ---------- 一周目封鎖二周目傳聞 ----------
  hook() {
    if (typeof Secrets === 'undefined') return;
    const hear0 = Layers.below('Secrets.hear', 'cycle', Secrets);
    Layers.add('Secrets.hear', 'cycle', function (rid) { if (!Cycle.ng() && NG_RUMORS.includes(rid)) return null; return hear0.call(this, rid); }, Secrets);
    const give0 = Layers.below('Secrets.giveRumor', 'cycle', Secrets);
    Layers.add('Secrets.giveRumor', 'cycle', function (src) {
      if (Cycle.ng()) return give0.call(this, src);
      G.mapRumors = G.mapRumors || {};
      const tmp = NG_RUMORS.filter(k => !G.mapRumors[k]);
      tmp.forEach(k => { G.mapRumors[k] = -1; });
      try { return give0.call(this, src); } finally { tmp.forEach(k => { delete G.mapRumors[k]; }); }
    }, Secrets);
    const lock0 = Layers.below('Secrets.lockedHTML', 'cycle', Secrets);
    Layers.add('Secrets.lockedHTML', 'cycle', function (kind, id, floors) {
      const h = lock0.call(this, kind, id, floors);
      const d = Secrets.def(kind, id);
      if (!Cycle.ng() && d && (NG_RUMORS.includes(d.rumor) || d.ng)) return '';   // 作者 2026-12-21：二周目才開放的地方，一周目整張卡片不出現
      return h;
    }, Secrets);
    // 上一輪打倒過頭目的傳說祕境：免名聲門檻；白天外出一定帶回地圖
    for (const a in AREA_BOSS) {
      const d = SECRETS.area[a]; if (!d) continue;
      for (const c of d.conds) {
        if (!/^名聲/.test(c.text)) continue;
        const ok0 = c.ok, t0 = c.text;
        c.ok = () => Cycle.beat(AREA_BOSS[a]) || ok0();
        Object.defineProperty(c, 'text', { configurable: true, get: () => Cycle.beat(AREA_BOSS[a]) ? `${t0}（上一輪打倒過頭目：免）` : t0 });
      }
    }
    const exp0 = Layers.below('Secrets.onExpedition', 'cycle', Secrets);
    Layers.add('Secrets.onExpedition', 'cycle', function (who, loc, power) { return exp0.call(this, who, loc, MAP_AREA[loc.id] && Cycle.beat(AREA_BOSS[MAP_AREA[loc.id]]) ? Infinity : power); }, Secrets);
    // 夥伴（重新）加入：套上上一輪的等級、能力；上一輪的夥伴好感 +15
    const add0 = Layers.below('State.addCompanion', 'cycle', State);
    Layers.add('State.addCompanion', 'cycle', function (g, id) {
      const had = !!g.companions[id];
      add0.call(this, g, id);
      if (had || !g.ngCarry || !g.companions[id]) return;
      Cycle.grow(g, id);
      if (id !== 'player' && (g.ngCarry.met || []).includes(id)) Aff.add(g.companions[id], 15);
    }, State);
    if (typeof Legends !== 'undefined') {
      const talk0 = Layers.below('Legends.talk', 'cycle', Legends);
      Layers.add('Legends.talk', 'cycle', function (id) { const had = !!G.companions[id]; const r = talk0.call(this, id); if (!had && G.companions[id] && Cycle.met(id)) Aff.add(G.companions[id], 15); return r; }, Legends);
    }
    // 技能：上一輪學會的，這一輪一加入就會
    const ok0 = Layers.below('Skills.ok', 'cycle', Skills);
    Layers.add('Skills.ok', 'cycle', function (id, s) { const C = Cycle.carry(); if (C && id !== 'player' && C.comps && C.comps[id] && (C.comps[id].sk || []).includes(s.name) && G.companions[id]) return true; if (C && id === 'player' && s && (C.psk || []).some(k => PLAYER_SKILLS[k] && PLAYER_SKILLS[k].name === s.name)) return true; return ok0.call(this, id, s); }, Skills);   // 2026-12-22：少掌櫃帶過來的招式原本裝得上去、卻出不了手（pCan 認得，ok 不認得）
    const pc0 = Layers.below('Skills.pCan', 'cycle', Skills);
    Layers.add('Skills.pCan', 'cycle', function (k) { const C = Cycle.carry(); if (C && (C.psk || []).includes(k) && PLAYER_SKILLS[k]) return true; return pc0.call(this, k); }, Skills);
    // 二周目限定：謝夫、呂布的支線；傳說夥伴的心意任務（戀愛）
    for (const q of QUESTS) {
      if (q.id === 'l_xiefu' || q.id === 'l_lubu') q.ng = true;
      if (/^h_/.test(q.id)) { q.ng = true; q.heart = true; }
    }
    for (const [evId, cid] of [['h_yan_start', 'yan'], ['h_yao_start', 'yaoguang']]) {
      const ev = STORY_DAYS.find(e => e.id === evId); if (!ev) continue;
      const c0 = ev.cond; ev.cond = () => Cycle.canLove(cid) && c0();
    }
    // 一周目：劍無歸與瑤光只能成為師徒／知己，第二輪起才能成為戀人
    const he0 = Layers.below('Story.heartEvent', 'cycle', Story);
    Layers.add('Story.heartEvent', 'cycle', function (id) {
      if (!C1_LEGENDS.includes(id) || Cycle.canLove(id)) return he0.call(Story, id);
      const R = ROMANCE[id] || {}, nm = State.name(id), tail = ['narr', `（這一輪才剛認識，還沒有機會和${nm}成為戀人。等下周目再見面，完成「${id === 'yan' ? '茶約' : '星願'}」以後，就能聽見${nm}藏在心底的話。）`];
      if (id === 'yan') return { lines: [...R.family.map(l => [...l]), tail], after: () => { G.family = G.family || {}; G.family.yan = true; if (R.gift) R.gift(); }, note: `${R.famTag || '師徒'}【${nm}】` };
      return { lines: [['yaoguang', '{P}，天上的姊姊們說，剛墜到人間的星星，這一世還不能說「喜歡」。'], ['yaoguang', '所以，我們先當最好的朋友，好不好？等下一次見面，我一定先找到你。'], ['narr', `${nm}成了你最信賴的知己。`], tail],
        after: () => { G.confidant = G.confidant || {}; G.confidant[id] = true; }, note: `知己【${nm}】` };
    }, Story);
  },
};

// ============================================================
//  通關紀錄、下一輪繼承的登記表
//  各功能要把東西帶到下一輪，用這幾個登記，不要再把 recordClear／apply 包一層：
//    Cycle.onRecord(fn)       寫通關紀錄時補上自己的欄位。fn(rec, EV, trueEnd)，rec.carry 一定有。
//    Cycle.onApply(fn)        新的一輪開始時放回去。fn(g, rec)。
//    Cycle.onRecordArgs(fn)   寫紀錄之前改參數。fn(args)，args = [EV, trueEnd]，直接改陣列。
//    Cycle.onApplyRec(fn)     開始新的一輪之前先處理通關紀錄（例如篩掉不繼承的東西）。fn(rec) 回傳新的 rec。
//  onRecord、onApply 照登記順序跑；onRecordArgs、onApplyRec 越晚登記越先跑。
//  每一項自己包 try/catch，一項出錯只跳過那一項。通關紀錄最後只寫一次（Cycle.writeClear）。
// ============================================================
Cycle.recordSteps = []; Cycle.applySteps = []; Cycle.recordArgSteps = []; Cycle.applyRecSteps = [];
// 通關紀錄整理好、也寫進瀏覽器了嗎（recordClear 的回傳值）：寫進去了才可以刪目前的存檔
Cycle.recorded = (rec) => !!rec && rec.saved !== false;
(function () {
  const src = () => { try { const m = String(new Error().stack).split('\n').slice(3, 4).join('').match(/js\/([\w.-]+\.js):(\d+)/); return m ? m[1] + ':' + m[2] : '?'; } catch (e) { return '?'; } };
  Cycle.onRecord = (fn, s) => Cycle.recordSteps.push({ fn, src: s || src() });
  Cycle.onApply = (fn, s) => Cycle.applySteps.push({ fn, src: s || src() });
  Cycle.onRecordArgs = (fn, s) => Cycle.recordArgSteps.push({ fn, src: s || src() });
  Cycle.onApplyRec = (fn, s) => Cycle.applyRecSteps.push({ fn, src: s || src() });
  const run = (list, label, call) => { for (const s of list) { try { call(s.fn); } catch (e) { console.error(`${label}（${s.src}）出錯：`, e); } } };
  // 寫不進去時先刪最舊的後悔藥回溯點再試（年底本來就要清掉）；還是不夠，就把目前的存檔拿開再寫一次
  //   （寫好以後它本來就要刪），真的寫不進去就原封不動放回去
  Cycle.writeClear = function (rec) {
    let s; try { s = JSON.stringify(rec); } catch (e) { console.error(e); return false; }
    const put = () => { try { localStorage.setItem(CLEAR_KEY, s); return true; } catch (e) { return false; } };
    for (let k = 0; k < 60; k++) {
      if (put()) return true;
      if (!Regret.trim()) break;
    }
    try {
      const cur = localStorage.getItem(SAVE_KEY);
      if (cur != null) {
        localStorage.removeItem(SAVE_KEY);
        if (put()) return true;
        localStorage.setItem(SAVE_KEY, cur);
      }
    } catch (e) { console.error(e); }
    console.error('通關紀錄寫不進去：瀏覽器的儲存空間不夠');
    if (typeof UI !== 'undefined' && UI.toast) UI.toast('通關紀錄存不進去，瀏覽器的儲存空間不夠。可以刪掉用不到的手動存檔，空出一些位置。', 'bad');
    return false;
  };
  const recBase = Cycle.recordClear, apBase = Cycle.apply;
  Cycle.recordClear = function (EV, trueEnd) {
    const args = [EV, trueEnd];
    run(Cycle.recordArgSteps.slice().reverse(), '通關紀錄參數', (fn) => fn(args));
    const r = recBase.apply(this, args);
    if (!r || !r.carry) return r;
    run(Cycle.recordSteps, '通關紀錄', (fn) => fn(r, args[0], args[1]));
    r.saved = Cycle.writeClear(r);   // 有沒有真的寫進去：沒寫進去就不能刪目前的存檔（Cycle.recorded）
    return r;
  };
  Cycle.apply = function (g, rec) {
    run(Cycle.applyRecSteps.slice().reverse(), '繼承紀錄', (fn) => { rec = fn(rec); });
    const out = apBase.call(this, g, rec);
    run(Cycle.applySteps, '繼承', (fn) => fn(g, rec));
    return out;
  };
})();

// ============================================================
//  收集冊：二周目 120 天內可以全部完成
// ============================================================
const BOSS_IDS = ['lavagolem', 'zombieking', 'blackfox', 'colossus', 'swordsoul', 'skywolf', 'halberdsoul', 'xiadragon', 'yandemon'];
const SIDE_FULL = {
  s1: () => G.dungeon.flags.qingChoice === 'stay' && (Story.bonds('qing') >= 2 || (typeof R52 !== 'undefined' && R52.joined52('qing'))),
  s4: () => !!G.companions.aishan,
  s5: () => !!(G.dungeon.flags.moExamDone || G.dungeon.flags.moExam === 'stay'),
};
const Collect = {
  sides() { return QUESTS.filter(q => q.kind === 'side' && !q.heart); },
  sideDone(q) { if (!q.started()) return false; if (SIDE_FULL[q.id]) return SIDE_FULL[q.id](); if (q.full) return q.full(); return !!q.result(); },
  items() {
    const comp = Object.keys(COMPANIONS).filter(id => id !== 'player');
    const mains = QUESTS.filter(q => q.kind === 'main');
    const sides = Collect.sides();
    const enemyIds = Object.keys(ENEMIES);
    const B = G.bestiary || {};
    return [
      { key: 'comp', name: '夥伴', have: comp.filter(id => G.companions[id]).length, total: comp.length },
      { key: 'main', name: '主線圓滿', have: mains.filter(q => q.result() === 'best').length, total: mains.length },
      { key: 'side', name: '支線', have: sides.filter(q => Collect.sideDone(q)).length, total: sides.length },
      { key: 'recipe', name: '菜譜', have: Object.keys(G.recipes).filter(id => RECIPE[id]).length, total: RECIPES.length },
      { key: 'beast', name: '怪物圖鑑', have: enemyIds.filter(k => B[k] && B[k].k > 0).length, total: enemyIds.length },
      { key: 'boss', name: '祕境頭目', have: BOSS_IDS.filter(k => G.dungeon.bosses[k]).length, total: BOSS_IDS.length },
    ];
  },
  done() { return Collect.items().every(i => i.have >= i.total); },
  summary() { const o = {}; for (const i of Collect.items()) o[i.key] = [i.have, i.total]; return o; },
  html() {
    const it = Collect.items(), all = it.every(i => i.have >= i.total);
    return `<details class="collect" ${all ? 'open' : ''}><summary>📚 收集冊 ${all ? '・<b>全收集達成！</b>' : `・${it.filter(i => i.have >= i.total).length}/${it.length} 項完成`}${Cycle.ng() ? `<span class="ng-tag">第 ${Cycle.n()} 周目</span>` : ''}</summary>
      <div class="col-grid">${it.map(i => `<div class="col-item ${i.have >= i.total ? 'ok' : ''}"><b>${i.name}</b><span>${i.have}/${i.total}</span><i style="width:${Math.round(i.have / i.total * 100)}%"></i></div>`).join('')}</div>
      <p class="hint">${Cycle.ng() ? '這一輪可以收集齊全。' : '有些人和地方，要到下一輪才會出現。'}</p></details>`;
  },
};

// ============================================================
//  後悔寶物與回溯點
// ============================================================
const Regret = {
  st: null,
  count(id) { return (G.relics && G.relics[id]) || 0; },
  give(id, n = 1) {
    G.relics = G.relics || {};
    G.relics[id] = (G.relics[id] || 0) + n;
    if (typeof Journal !== 'undefined') Journal.add(RELICS[id].icon, `得到後悔寶物「${RELICS[id].name}」×${n}`);
    return `${RELICS[id].icon}「${RELICS[id].name}」×${n}`;
  },
  load() {
    if (Regret.st && Regret.st.run === G.runId) return Regret.st;
    let st = null;
    try { st = JSON.parse(localStorage.getItem(SNAP_KEY) || 'null'); } catch (e) { st = null; }
    if (!st || st.run !== G.runId) st = { run: G.runId, days: {} };
    return (Regret.st = st);
  },
  // 回溯點最少留 10 天；超過 10 天時，要替明天的主存檔留出空位，不夠就從最舊的刪起
  persist(st) {
    for (let k = 0; k < 130; k++) {
      let ok = false;
      try { localStorage.setItem(SNAP_KEY, JSON.stringify(st)); ok = true; } catch (e) { Dbg.err(e); }
      const ds = Object.keys(st.days).map(Number).sort((a, b) => a - b);
      if (ok && (ds.length <= 10 || Regret.room())) return true;
      if (ds.length <= 10) return false;
      let freed = 0;
      const need = ok ? Regret.need() : 1;
      while (ds.length > 10 && freed < need) { const d = ds.shift(); freed += ((st.days[d] && st.days[d].z) || '').length + 1; delete st.days[d]; }
    }
    return false;
  },
  PROBE: 'inn_probe',   // 試寫用的暫存（不用 yunlai_ 開頭：不會被上傳）
  need() { let n = 0; try { n = (localStorage.getItem(SAVE_KEY) || '').length; } catch (e) { Dbg.err(e); } return Math.max(120000, n * 2 + 60000); },
  // 還有沒有空位：試寫一塊比主存檔大一倍的暫存，寫得進去才算夠
  room() {
    // v210：明顯還有位置就不試寫（每天寫一大塊再刪掉，iPhone 的存檔檔案會越長越大）。每家瀏覽器至少有 5 MB，一個字最多兩個位元組
    try { let n = Regret.need(); for (const k of Store210.keys()) n += k.length + (localStorage.getItem(k) || '').length; if (n * 2 < 4500000) return true; } catch (e) { Dbg.err(e); }
    try { localStorage.setItem(Regret.PROBE, 'x'.repeat(Regret.need())); localStorage.removeItem(Regret.PROBE); return true; }
    catch (e) { try { localStorage.removeItem(Regret.PROBE); } catch (x) { Dbg.err(x); } return false; }
  },
  // 主存檔寫不進去時騰位置：刪掉最舊的四分之一回溯點（至少一天）。沒有可刪的就回傳 false
  trim() {
    let raw = null, st = null;
    try { raw = localStorage.getItem(SNAP_KEY); } catch (e) { return false; }
    if (!raw) return false;
    try { st = JSON.parse(raw); } catch (e) { st = null; }
    Regret.st = null;
    const ds = st && st.days ? Object.keys(st.days).map(Number).sort((a, b) => a - b) : [];
    if (ds.length <= 1) { try { localStorage.removeItem(SNAP_KEY); } catch (e) { Dbg.err(e); } return true; }
    for (const d of ds.slice(0, Math.max(1, Math.ceil(ds.length / 4)))) delete st.days[d];
    try { localStorage.setItem(SNAP_KEY, JSON.stringify(st)); } catch (e) { try { localStorage.removeItem(SNAP_KEY); } catch (x) { Dbg.err(x); } }
    return true;
  },
  // 每天早上存檔時，順手留一份回溯點（不含經營手札）
  snap() {
    if (!G || G.day == null) return;
    if (!G.runId) G.runId = Regret.newId();
    const st = Regret.load();
    for (const k of Object.keys(st.days)) if (+k > G.day) delete st.days[k];   // 回溯後，原本的「未來」作廢
    const g = Object.assign({}, G); delete g.journal;
    const jl = (G.journal && G.journal.days && G.journal.days[G.day]) ? G.journal.days[G.day].length : 0;
    st.days[G.day] = { z: Pack.zip(JSON.stringify(g)), jl };
    Regret.persist(st);
  },
  has(d) { const st = Regret.load(); return !!st.days[d]; },
  newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },
  clear() { try { localStorage.removeItem(SNAP_KEY); } catch (e) { Dbg.err(e); } Regret.st = null; },
  // 能回到第 d 天嗎？回傳要用的寶物（優先用便宜的）
  which(d) {
    if (d > G.day || d < 0 || !Regret.has(d)) return null;
    const back = G.day - d;
    return RELIC_ORDER.find(id => Regret.count(id) > 0 && back <= RELICS[id].range) || null;
  },
  canUseNow() { return typeof Game !== 'undefined' && (Game.phase === 'prep' || Game.phase === 'night') && !(typeof Explore !== 'undefined' && Explore.run); },
  barHTML() {
    if (!RELIC_ORDER.some(id => Regret.count(id) > 0)) return '';   // 一件都沒有就不佔位置
    const n = RELIC_ORDER.map(id => `<span class="relic ${Regret.count(id) ? '' : 'none'}" title="${RELICS[id].desc}｜${RELICS[id].src}">${RELICS[id].icon} ${RELICS[id].name} ×${Regret.count(id)}</span>`).join('');
    return `<div class="relic-bar">${n}<small>可以回到下面某一天的早上${Regret.canUseNow() ? '' : '（營業、探索中不能用）'}。</small></div>`;
  },
  dayBtn(d) {
    if (!Regret.canUseNow() || d > G.day) return '';
    const id = Regret.which(d);
    if (!id) return '';
    return `<button class="btn small rewind" data-act="rewind" data-d="${d}" title="用${RELICS[id].name}回到這天早上">${RELICS[id].icon} 回到這天</button>`;
  },
  ask(d) {
    const id = Regret.which(d);
    if (!id) { UI.toast('沒有能回到那天的後悔寶物', 'bad'); return; }
    const R = RELICS[id];
    UI.confirm(`要用 ${R.icon}「${R.name}」回到第 ${d + 1} 天（${State.dateStr(d)}）的早上嗎？<br><small>之後發生的事都會消失，經營手札後面的頁也會撕掉。${R.name}會用掉一個。</small>`, () => Regret.go(d, id), '回到那天');
  },
  go(d, id) {
    const st = Regret.load(), sn = st.days[d];
    if (!sn) { UI.toast('那天的回溯點不見了', 'bad'); return false; }
    let g;
    try { g = JSON.parse(Pack.unzip(sn.z)); } catch (e) { UI.toast('回溯點損壞了', 'bad'); return false; }
    const J = G.journal || { days: {} };
    for (const k of Object.keys(J.days)) if (+k > d) delete J.days[k];
    if (J.days[d]) J.days[d].length = Math.min(J.days[d].length, sn.jl);
    const from = G.day;
    g.journal = J;
    g.relics = g.relics || {};
    g.relics[id] = Math.max(0, (g.relics[id] || 0) - 1);
    g.stats = g.stats || {};
    g.stats.rewinds = ((G.stats && G.stats.rewinds) || 0) + 1;
    g.runId = G.runId;
    (J.days[d] = J.days[d] || []).push({ i: RELICS[id].icon, t: `用了「${RELICS[id].name}」，從第 ${from + 1} 天回到了這一天的早上` });
    G = g;
    // 回溯點可能是遊戲更新以前留的：跟讀檔走同一條路，補上新欄位、換算等級（存不進去的時候只能直接換算）
    if (State.save()) G = State.load() || G; else State.migrate(G);
    if (typeof Gender !== 'undefined') Gender.apply(G);
    if (typeof Game !== 'undefined' && Game.afterRewind) Game.afterRewind(from, d, id);
    return true;
  },
};

// 存檔時順手留回溯點（遊戲只在每天早上存檔一次）
(function () {
  const save0 = Layers.below('State.save', 'cycle', State);
  Layers.add('State.save', 'cycle', function () { const ok = save0.call(this); try { Regret.snap(); } catch (e) { Dbg.err(e); } return ok; }, State);
  const ng0 = Layers.below('State.newGame', 'cycle', State);
  Layers.add('State.newGame', 'cycle', function (name) { const g = ng0.call(this, name); g.runId = Regret.newId(); g.cycle = 1; g.relics = {}; return g; }, State);   // v15：開局不送後悔藥
  const load0 = Layers.below('State.load', 'cycle', State);
  Layers.add('State.load', 'cycle', function () { const g = load0.call(this); if (g) { if (!g.runId) g.runId = Regret.newId(); g.cycle = g.cycle || 1; g.relics = g.relics || {}; } return g; }, State);
})();
Cycle.hook();

// 二周目：三月起，書肆每月多擺一卷「古食譜殘卷」（還沒學會的夜間探索菜，先給最高星），全收集才排得出計畫
(function () {
  const base = Layers.below('State.rollMarket', 'cycle', State);
  Layers.add('State.rollMarket', 'cycle', function () {
    base.apply(State, arguments);
    const m = G.market, mon = State.month();
    if (!m) return;
    // v15：行商偶爾帶一顆後悔藥
    if (m.merchant && Math.random() < RELIC_SHOP_P) m.relic = { id: 'pill', price: RELIC_PRICE, qty: 1 };
    if (!Cycle.ng() || mon < 3) return;
    G.oldScroll = G.oldScroll || {};
    if (!(mon in G.oldScroll)) {
      const pool = RECIPES.filter(r => !G.recipes[r.id] && typeof Cookbook !== 'undefined' && Cookbook.ok(r, 'explore'));
      const top = pool.length ? Math.max(...pool.map(r => r.tier)) : 0;
      const tops = pool.filter(r => r.tier === top);
      G.oldScroll[mon] = tops.length ? tops[mon % tops.length].id : null;
    }
    const rid = G.oldScroll[mon];
    if (!rid || G.recipes[rid]) return;
    m.shopScrolls = m.shopScrolls || [];
    if (!m.shopScrolls.some(s => s.rid === rid)) m.shopScrolls.push({ rid, price: 800 + RECIPE[rid].tier * 400, old: true });
  }, State);
})();
Regret.buy = function () {
  const it = G.market && G.market.relic;
  if (!it || it.qty <= 0 || G.money < it.price) return false;
  G.money -= it.price; it.qty--;
  Regret.give(it.id, 1);
  return true;
};

// v15：踢館獎勵（七月比武、十一月料理）送溯光沙漏
for (const m in ARENA_RELIC) if (CHALLENGERS[m - 1] && CHALLENGERS[m - 1].reward) CHALLENGERS[m - 1].reward.relic = ARENA_RELIC[m];
// v15：祕境頭目第一次被打倒時掉落後悔寶物
for (const k in BOSS_RELIC) {
  const d = ENEMIES[k]; if (!d || !d.reward) continue;
  const r0 = d.reward, id = BOSS_RELIC[k];
  d.reward = function (x) { const L = r0.call(this, x) || []; const t = Regret.give(id, 1); return [...L, `（頭目留下了一件奇物：${t}）`]; };
  if (typeof BOSS_LOOT !== 'undefined' && BOSS_LOOT[k]) { const l0 = BOSS_LOOT[k]; BOSS_LOOT[k] = () => [...l0(), `${RELICS[id].icon} ${RELICS[id].name}`]; }
}

// 後悔寶物的說明（第一次拿到之後的早上）、二周目的開場
STORY_DAYS.push(
  { id: 'relic_intro', eve: true, cond: () => RELIC_ORDER.some(id => Regret.count(id) > 0),
    lines: () => [
      ['narr', '夜裡，你把那件奇物擺在櫃檯上，湊到燈下看。它摸起來冰冰涼涼的，摸久了，耳邊響起昨天的聲音，昨天大堂裡說過的話，你又聽了一遍。'],
      ['narr', '你想起帳本的最後一頁有一行字，不是叔父的筆跡，墨色也舊得多：「有些東西能讓人回到前幾天的早上。我用過一次，後來把它賣了。」'],
      ['narr', '（後悔寶物：在「劇情」頁的經營手札裡使用，可以回到之前的某一天。）'],
    ] },
  { id: 'ng_intro', day: 0, cond: () => Cycle.ng(),
    lines: () => [
      ['narr', '你推開客棧大門，門軸吱呀一聲，連這個聲音聽起來都很耳熟。'],
      ['narr', '你往腰間一摸，錢袋還是沉甸甸的。'],
      ['player', '（怪了，這一幕我是不是在哪裡見過？）'],
      ['narr', `（第 ${Cycle.n()} 周目。上一輪學會的本事和攢下來的家當都帶過來了，任務要從頭再做一次。）`],
    ] },
);
