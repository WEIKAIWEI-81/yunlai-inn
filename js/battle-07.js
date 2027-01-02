// 戰鬥第 7 包：原本的 6 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v42chest、v42fall、v42hp、v42skill、v44rebal、v48hp

;
// ===== [v42chest.js] 怪物圖鑑里程碑與地區寶箱（v84 標題改成「怪物圖鑑進度獎勵」 =====
// ============================================================
//  v42：怪物圖鑑的寶箱
//  ・里程碑：打倒的妖物種類到 5、15、25……85 種，各有一個寶箱（55 種以上是新加的）。
//    這一輪妖物總數還不到的里程碑不顯示（三周目妖物變多才看得到 75、85）。
//  ・祕境收集：一個祕境裡的妖物（含頭目，v160 起也含那一區的異種）全部打倒過，標題旁的寶箱就能打開。
//    內容照那個祕境的等級和特產：銅錢、魄、兩種特產食材、一件古玩。
//  ・寶箱要自己在圖鑑裡點開，不會自動發；可以一次全部打開。
//  ・和原本的圖鑑獎勵一樣，每一輪重新算（圖鑑本身會繼承，所以下一輪一開始就有寶箱可以開）。
//  ・舊存檔：原本已經領過的 5～45 種（G.bestiaryGoals）算已經打開。
//  ・模擬（headless）：一達成就自動打開，數值和以前一樣照領。
//  ・v213（作者 2026-12-26）：夥伴、道具、裝備、菜餚四種圖鑑也有寶箱（ui-07 的 DexGift，key 是 'd:' 開頭），畫面、開箱、通知都共用這裡的
//  （載入順序：… → ui → v42chest → main）
// ============================================================

// 獎勵寫法：['money', n]｜['potion', id, n]｜['warp', n]｜['po', n]｜['rep', n]｜['relic', id, n]｜['tool', id]｜['curio', 可否出珍品]｜['item', id, n]｜['ore', id, n]｜['stone', n]
const BX_MILES = [
  { n: 5,  tier: 'wood',   gifts: [['potion', 'salve', 3], ['money', 300]] },
  { n: 15, tier: 'wood',   gifts: [['money', 800], ['warp', 1]] },
  { n: 25, tier: 'wood',   gifts: [['potion', 'pill', 2], ['po', 10]] },
  { n: 35, tier: 'silver', gifts: [['potion', 'elixir', 1], ['rep', 80], ['po', 20]] },
  { n: 45, tier: 'silver', gifts: [['tool', 'monscroll'], ['money', 1500]] },
  { n: 55, tier: 'gold',   gifts: [['potion', 'elixir', 2], ['relic', 'pill', 1], ['po', 40]] },
  { n: 65, tier: 'gold',   gifts: [['curio', true], ['money', 3000], ['po', 60]] },
  { n: 75, tier: 'gold',   gifts: [['relic', 'glass', 1], ['po', 80]] },
  { n: 85, tier: 'gold',   gifts: [['relic', 'mirror', 1], ['po', 120], ['money', 5000]] },
];
// 祕境寶箱：銅錢＝最深一層的建議等級 ×30（取到百位）、魄＝等級 ÷5、特產＝那個祕境最難撿到的兩種食材各 3 個、古玩一件（等級 60 以上可能是珍品）
const BX_AREA = { money: 30, po: 5, items: 2, itemN: 3, rareLv: 60 };

// 寶箱的像素圖（16×13）：o 外框｜H 蓋子亮面｜L 蓋子｜T 包邊｜K 鎖｜Y 亮金｜B 箱身｜D 箱身暗面｜N 箱內｜G 金幣
const BXC_ROWS = {
  shut: [
    '..oooooooooooo..',
    '.oHHHHHHHHHHHHo.',
    'oLLTLLLLLLLLTLLo',
    'oLLTLLLLLLLLTLLo',
    'oooooooooooooooo',
    'oTTTTTTKKTTTTTTo',
    'oBBTBBKYYKBBTBBo',
    'oBBTBBKYKKBBTBBo',
    'oBBTBBBKKBBBTBBo',
    'oBBTBBBBBBBBTBBo',
    'oDDTDDDDDDDDTDDo',
    'oTTTTTTTTTTTTTTo',
    'oooooooooooooooo',
  ],
  open: [
    '..oooooooooooo..',
    '.oLLLLLLLLLLLLo.',
    'oLLTLLLLLLLLTLLo',
    'oTTTTTTTTTTTTTTo',
    'oNNNNNNNNNNNNNNo',
    'oNGYGNYGGNGYGNNo',
    'oTTTTTTKKTTTTTTo',
    'oBBTBBKYYKBBTBBo',
    'oBBTBBKYKKBBTBBo',
    'oBBTBBBKKBBBTBBo',
    'oDDTDDDDDDDDTDDo',
    'oTTTTTTTTTTTTTTo',
    'oooooooooooooooo',
  ],
};
const BXC_PAL = {
  wood:   { o: '#2e1a0c', H: '#c08a50', L: '#9a6a38', T: '#c8a040', K: '#5a4010', Y: '#f0d878', B: '#7e5028', D: '#5e3a1c', N: '#2a1808', G: '#f0c040' },
  silver: { o: '#1c2232', H: '#8a9ab8', L: '#5a6a8a', T: '#d8e0ec', K: '#4a5468', Y: '#ffffff', B: '#46546e', D: '#323c52', N: '#141824', G: '#e8ecf4' },
  gold:   { o: '#2a0c08', H: '#e0604a', L: '#b83a2a', T: '#f0c040', K: '#7a5010', Y: '#fff0a0', B: '#98261c', D: '#701a14', N: '#2a0a06', G: '#ffd850' },
  jade:   { o: '#0c241e', H: '#5ac0a4', L: '#2e8a74', T: '#e8c050', K: '#6a5010', Y: '#fff0a0', B: '#246e5c', D: '#184e42', N: '#0a1e18', G: '#f0d060' },
};

const Chest42 = {
  _img: {},
  // ---------- 狀態 ----------
  img(tier, open) {
    const k = tier + (open ? ':o' : ':s');
    if (Chest42._img[k]) return Chest42._img[k];
    if (typeof PX === 'undefined' || typeof document === 'undefined') return '';
    return (Chest42._img[k] = PX.fromRows(BXC_ROWS[open ? 'open' : 'shut'], BXC_PAL[tier]).toDataURL());
  },
  got(id) { const e = G && G.bestiary && G.bestiary[id]; return !!(e && e.k > 0); },
  // v215（作者 2026-12-27「圖鑑開啟時有點慢」）：每一種妖物住在哪一區，開一次圖鑑會問幾十遍，每一遍都要把全部妖物算過。
  //   同一次點擊裡算過的先留著，做完就清掉（無頭模擬不留）
  _memo: null,
  memo(k, f) {
    if (typeof document === 'undefined' || Explore.headless) return f();
    let M = Chest42._memo;
    if (!M || M.G !== G) { M = Chest42._memo = { G }; Promise.resolve().then(() => { if (Chest42._memo === M) Chest42._memo = null; }); }
    return k in M ? M[k] : (M[k] = f());
  },
  ids() { return Chest42.memo('ids', Chest42.idsNow); },
  idsNow() {
    const ng = typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng();
    const ngOnlyAreas = ['mech', 'hulao', 'guixu', 'jing'];
    return Bestiary.ids().filter((id) => {
      if (/^echo_/.test(id)) return false;
      if (!ng && ngOnlyAreas.includes(Bestiary.areaOf(id))) return false;
      return true;
    });
  },
  total() { return Chest42.ids().length; },
  miles() { const t = Chest42.total(); return BX_MILES.filter((m) => m.n <= t); },
  // 有寶箱的祕境：照圖鑑的排列順序
  areas() { return Chest42.memo('areas', Chest42.areasNow); },
  areasNow() {
    const groups = {};
    for (const id of Chest42.ids()) { const a = Bestiary.areaOf(id); (groups[a] = groups[a] || []).push(id); }
    const order = [...EX_AREA_ORDER, ...Object.keys(DUNGEONS).filter((k) => !EX_AREA_ORDER.includes(k))];
    return order.filter((a) => DUNGEONS[a] && groups[a] && groups[a].length).map((a) => ({ key: a, ids: groups[a] }));
  },
  areaIds(a) { const x = Chest42.areas().find((v) => v.key === a); return x ? x.ids : []; },
  opened(key) {
    if (!G) return false;
    if (key[0] === 'd') return !!(G.dexChest && G.dexChest[key] != null);
    if (key[0] === 'm') return !!(G.bestiaryGoals && G.bestiaryGoals[+key.slice(1)] != null);
    return !!(G.bxChest && G.bxChest[key.slice(2)] != null);
  },
  // v160（作者 2026-12-20：「狐仙古林 10/12 明明沒有全部打倒，寶箱卻可以打開」）：
  //   圖鑑那一區的數字把一般妖物的異種也算一格（v130），寶箱原本只看一般妖物。改成異種也要打倒過，寶箱才開
  //   areaAll：這一區要打倒的格子（一般妖物、頭目，加上有異種的那幾種各多一格「el:id」）
  //   vNow：剛打倒、還沒記進 Elite86 的異種（v86elite 那一層在這一層外面，打倒的紀錄晚一步才寫）
  vNow: null,
  varGot(id) { return id === Chest42.vNow || (typeof Elite86 !== 'undefined' && Elite86.got(id)); },
  areaAll(a) {
    const L = Chest42.areaIds(a);
    const vars = typeof Elite86 !== 'undefined' ? L.filter((id) => Elite86.isVar(id)) : [];
    return [...L, ...vars.map((id) => 'el:' + id)];
  },
  gotCell(k) { return k.startsWith('el:') ? Chest42.varGot(k.slice(3)) : Chest42.got(k); },
  done(key) {
    if (key[0] === 'd') return DexGift.done(key);
    if (key[0] === 'm') return Bestiary.killed() >= +key.slice(1);
    const L = Chest42.areaAll(key.slice(2));
    return L.length > 0 && L.every((k) => Chest42.gotCell(k));
  },
  ready(key) { return !Chest42.opened(key) && Chest42.done(key); },
  // kind：哪一種圖鑑（DEX128.TABS 的代號），不寫就是怪物
  keys(kind = 'mon') { return kind === 'mon' ? [...Chest42.miles().map((m) => 'm' + m.n), ...Chest42.areas().map((a) => 'a:' + a.key)] : DexGift.keys(kind); },
  readyKeys(kind) { try { return G ? Chest42.keys(kind).filter((k) => Chest42.ready(k)) : []; } catch (e) { return []; } },
  readyAll() { return DEX128.TABS.flatMap(([k]) => Chest42.readyKeys(k)); },
  tier(key) { return key[0] === 'd' ? DexGift.tier(key) : key[0] === 'm' ? (BX_MILES.find((m) => 'm' + m.n === key) || {}).tier || 'wood' : 'jade'; },
  title(key) { return key[0] === 'd' ? DexGift.title(key) : key[0] === 'm' ? `打倒 ${key.slice(1)} 種` : `${DUNGEONS[key.slice(2)].name}・全部打倒`; },   // v130：原本寫「收集」，跟圖鑑亮起來的數字分不清
  // 祕境：還沒遇過裡面任何一種妖物的隱藏祕境，名字和內容都不說
  hidden(key) {
    if (key[0] !== 'a') return false;
    const a = key.slice(2), A = DUNGEONS[a];
    return !!(A && A.secret && !Chest42.areaIds(a).some((id) => Bestiary.get(id)));
  },

  // ---------- 內容 ----------
  gifts(key) {
    if (key[0] === 'd') return DexGift.gifts(key);
    if (key[0] === 'm') return (BX_MILES.find((m) => 'm' + m.n === key) || {}).gifts || [];
    const a = key.slice(2), A = DUNGEONS[a]; if (!A) return [];
    const lv = Math.max(...A.floors.map((f) => f.lv || 1));
    const seen = new Set(), loot = [];
    for (const f of A.floors) for (const l of f.loot || []) if (l.k === 'item' && INGREDIENTS[l.id] && !seen.has(l.id)) { seen.add(l.id); loot.push(l); }
    loot.sort((x, y) => (x.p || 1) - (y.p || 1));
    const out = [['money', Math.max(100, Math.round(lv * BX_AREA.money / 100) * 100)], ['po', Math.max(5, Math.round(lv / BX_AREA.po))]];
    for (const l of loot.slice(0, BX_AREA.items)) out.push(['item', l.id, BX_AREA.itemN]);
    out.push(['curio', lv >= BX_AREA.rareLv]);
    return out;
  },
  label(g) {
    const [k, a, b] = g;
    if (k === 'money') return `${U.n(a)} 文`;
    if (k === 'potion') return `${POTIONS[a].name} ×${b}`;
    if (k === 'warp') return `${typeof WARP !== 'undefined' ? WARP.name : '縮地符'} ×${a}`;
    if (k === 'po') return `魄 ×${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(a) : a}`;
    if (k === 'rep') return `名聲 +${a}`;
    if (k === 'relic') return `${RELICS[a].name} ×${b}`;
    if (k === 'tool') return `道具「${TOOLS[a].name}」`;
    if (k === 'curio') return '古玩 ×1';
    if (k === 'item') return `${INGREDIENTS[a].name} ×${b}`;
    if (k === 'ore') return `${ORE111[a].name} ×${b}`;
    if (k === 'stone') return `石材 ×${a}`;
    return '';
  },
  give(g) {
    const [k, a, b] = g;
    if (k === 'money') { G.money += a; return Chest42.label(g); }
    if (k === 'potion') { G.potions = G.potions || {}; G.potions[a] = (G.potions[a] || 0) + b; return Chest42.label(g); }
    if (k === 'warp') { if (typeof Warp !== 'undefined') Warp.give(a); else G.warp = (G.warp || 0) + a; return Chest42.label(g); }
    if (k === 'po') { if (typeof Soul !== 'undefined') Soul.give(a); else G.po = (G.po || 0) + a; return Chest42.label(g); }
    if (k === 'rep') { G.rep += a; return Chest42.label(g); }
    if (k === 'relic') { if (typeof Regret !== 'undefined') Regret.give(a, b); else { G.relics = G.relics || {}; G.relics[a] = (G.relics[a] || 0) + b; } return Chest42.label(g); }
    if (k === 'tool') { if (!G.tools.includes(a)) State.gainTool(a); return Chest42.label(g); }
    if (k === 'curio') return `古玩「${State.addCurio(null, a)}」`;
    if (k === 'item') { G.stock[a] = (G.stock[a] || 0) + b; return Chest42.label(g); }
    if (k === 'ore') { Forge.give(a, b); return Chest42.label(g); }
    if (k === 'stone') { G.stone = (G.stone || 0) + a; return Chest42.label(g); }
    return '';
  },
  // 打開：記下日期、發獎勵；回傳實際拿到的東西
  grant(key) {
    if (!Chest42.ready(key)) return null;
    if (key[0] === 'd') { G.dexChest = G.dexChest || {}; G.dexChest[key] = G.day; }
    else if (key[0] === 'm') { G.bestiaryGoals = G.bestiaryGoals || {}; G.bestiaryGoals[+key.slice(1)] = G.day; }
    else { G.bxChest = G.bxChest || {}; G.bxChest[key.slice(2)] = G.day; }
    const raw = Chest42.gifts(key), got = raw.map((g) => Chest42.give(g));
    if (typeof Journal !== 'undefined' && Journal.add) try { Journal.add('📖', `打開圖鑑寶箱「${Chest42.title(key)}」：${got.join('、')}`); } catch (e) { Dbg.err(e); }
    return { key, raw, got };
  },

  // ---------- 達成通知 ----------
  notify(keys) {
    const head = typeof Explore !== 'undefined' && Explore.headless;
    if (head || typeof document === 'undefined') { for (const k of keys) Chest42.grant(k); return; }
    for (const k of keys) {
      const t = k[0] === 'm' ? `📖 打倒過 ${k.slice(1)} 種妖物了！怪物圖鑑裡有寶箱可以打開了。` : `📖 ${DUNGEONS[k.slice(2)].name}的妖物全部打倒過了！怪物圖鑑裡有寶箱可以打開了。`;
      try { if (Explore.run) Explore.log(t, 'up'); } catch (e) { Dbg.err(e); }
    }
    if (typeof UI !== 'undefined') UI.toast('📖 怪物圖鑑裡有寶箱可以打開了', 'good');
    Chest42.badge();
  },

  // ---------- 介面：里程碑 ----------
  chestBtn(key, mini) {
    const st = Chest42.opened(key) ? 'done' : Chest42.done(key) ? 'ready' : 'lock';
    const tip = Chest42.hidden(key) ? '？？？' : Chest42.title(key);
    return `<button class="bxc ${st} ${mini ? 'mini' : ''} t-${Chest42.tier(key)}" data-act="bxChest" data-key="${key}" title="${tip}"><img src="${Chest42.img(Chest42.tier(key), st === 'done')}" alt="">${mini ? '' : `<small>${key[0] === 'd' ? DexGift.need(key) : key.slice(1)}</small>`}</button>`;
  },
  trackHTML(kind = 'mon') {
    const mon = kind === 'mon', M = mon ? Chest42.miles() : DexGift.miles(kind); if (!M.length) return '';
    const k = mon ? Bestiary.killed() : Dex128.count(kind).have;
    // 進度條：照寶箱的位置分段算（寶箱平均排開）
    let pos = 0;
    for (let i = 0; i < M.length; i++) {
      if (k >= M[i].n) { pos = i; continue; }
      const prev = i ? M[i - 1].n : 0; pos = i ? i - 1 + (k - prev) / (M[i].n - prev) : 0; break;
    }
    const pct = M.length > 1 ? Math.min(100, (pos / (M.length - 1)) * 100) : (k >= M[0].n ? 100 : 0);
    const ready = Chest42.readyKeys(kind), nm = DEX128.TABS.find((t) => t[0] === kind)[1];
    return `<div class="bxc-track">
      <div class="bxc-head"><b>${nm}圖鑑進度獎勵</b>${ready.length ? `<button class="btn sm" data-act="bxChestAll" data-kind="${kind}">全部打開（${ready.length}）</button>` : ''}</div>
      <div class="bxc-rail"><div class="bxc-line"><i style="width:${pct.toFixed(1)}%"></i></div><div class="bxc-row">${M.map((m) => Chest42.chestBtn(mon ? 'm' + m.n : m.key)).join('')}</div></div>
    </div>`;
  },
  // 點一下沒辦法開的寶箱：在旁邊說明裡面有什麼、怎樣才能開
  infoHTML(key) {
    const hid = Chest42.hidden(key), op = Chest42.opened(key);
    let st;
    if (op) st = '已經打開過了。';
    else if (Chest42.done(key)) st = '可以打開了。';
    else if (key[0] === 'd') st = DexGift.state(key);
    else if (key[0] === 'm') st = `打倒 ${key.slice(1)} 種妖物就能打開。現在 ${Bestiary.killed()} 種。`;
    else if (hid) st = '還沒去過這個地方。';
    else { const L = Chest42.areaAll(key.slice(2)); st = `這裡的妖物（含異種）全部打倒過就能打開。現在 ${L.filter((k) => Chest42.gotCell(k)).length}/${L.length}。`; }
    const L = hid ? [] : Chest42.gifts(key), cu = L.filter((g) => g[0] === 'curio').length;   // 古玩不只一件的話合成一行
    const items = hid ? '<li>？？？</li>' : L.filter((g, i) => g[0] !== 'curio' || L.findIndex((x) => x[0] === 'curio') === i).map((g) => `<li>${g[0] === 'curio' ? `古玩 ×${cu}` : Chest42.label(g)}</li>`).join('');
    return `<div class="bxc-info t-${Chest42.tier(key)}" data-key="${key}"><img src="${Chest42.img(Chest42.tier(key), op)}" alt=""><div><b>${hid ? '？？？' : Chest42.title(key)}</b><p>${st}</p><ul>${items}</ul></div></div>`;
  },
  showInfo(key, btn) {
    const old = document.querySelector('.bxc-info'), same = old && old.dataset.key === key;
    if (old) old.remove();
    if (same) return;
    const anchor = btn.closest('.bxc-track') || btn.closest('.bx-area, .dx128-h, .book-head');
    if (anchor) anchor.insertAdjacentHTML('afterend', Chest42.infoHTML(key));
  },

  // ---------- 開箱 ----------
  open(keys) {
    keys = keys.filter((k) => Chest42.ready(k));
    if (!keys.length) return;
    const mb = document.querySelector('.modal-body'), keep = document.querySelector('.modal-box .bestiary, .modal-box .dx128') && mb ? mb.scrollTop : 0;
    const res = keys.map((k) => Chest42.grant(k)).filter(Boolean);
    try { UI.renderTop(); } catch (e) { Dbg.err(e, 'v42chest'); }   // v152（2026-12-19 使用者回報）：寶箱給的錢、名聲要馬上反映在上方的狀態列
    const list = Chest42.merge(res);
    const many = res.length > 1, MAX = 12;   // v213：新的一輪一開始可能有幾十個，畫面上只畫前面 12 個，拿到的東西照樣全部列出來
    const boxes = res.slice(0, MAX).map((r) => `<div class="bxc-one t-${Chest42.tier(r.key)}"><div class="bxc-stage"><i class="bxc-burst"></i><img class="bxc-box" data-tier="${Chest42.tier(r.key)}" src="${Chest42.img(Chest42.tier(r.key), false)}" alt=""></div>${many ? `<small>${Chest42.title(r.key)}</small>` : ''}</div>`).join('');
    const html = `<div class="bxc-open ${many ? 'many' : ''}">
      <h2>${many ? `打開了 ${res.length} 個寶箱` : Chest42.title(res[0].key)}</h2>
      <div class="bxc-boxes">${boxes}</div>${res.length > MAX ? `<p class="hint">還有 ${res.length - MAX} 個也一起打開了。</p>` : ''}
      <ul class="bxc-got">${list.map((t, i) => `<li style="animation-delay:${(1.05 + Math.min(i * 0.16, 2.4)).toFixed(2)}s">${t}</li>`).join('')}</ul>
    </div>`;
    UI.modal(html, [{ text: '返回圖鑑', fn: () => setTimeout(() => Chest42.back(keep), 0) }], { cls: 'bxc-modal', onClose: null });
    try { if (typeof Sfx !== 'undefined') { Sfx.play('drumroll'); Sfx.play('levelup', 0.9); } } catch (e) { Dbg.err(e); }
    setTimeout(() => {
      document.querySelectorAll('.bxc-open .bxc-box').forEach((im) => { im.src = Chest42.img(im.dataset.tier, true); });
      const o = document.querySelector('.bxc-open'); if (o) o.classList.add('opened');
    }, 900);
    Chest42.badge();
    try { State.saveNow(); } catch (e) { console.error(e); }
  },
  back(keep) {
    if (typeof Dex128 !== 'undefined' && Dex128.tab !== 'mon') Dex128.open(Dex128.tab);   // v213：從哪一頁開的寶箱就回到哪一頁
    else Bestiary.open(Bestiary.sel);   // 從寶箱回到圖鑑：原本點開的那一隻照舊（關掉圖鑑再打開才收起來）
    const mb = document.querySelector('.modal-body'); if (mb) mb.scrollTop = keep || 0;
  },
  // 一次開很多個：同樣的東西加在一起
  merge(res) {
    const sum = {}, order = [], ID = ['potion', 'relic', 'item', 'ore'];
    let u = 0;
    for (const r of res) r.raw.forEach((g, i) => {
      if (g[0] === 'tool' || g[0] === 'curio') { const k = 'x' + (u++); sum[k] = { text: r.got[i] }; order.push(k); return; }   // 道具、古玩：一件一行
      const k = g[0] + ':' + (ID.includes(g[0]) ? g[1] : '');
      if (!sum[k]) { sum[k] = { g: g.slice(), n: 0 }; order.push(k); }
      sum[k].n += ID.includes(g[0]) ? g[2] : g[1];
    });
    return order.map((k) => { const s = sum[k]; if (s.text) return s.text; const g = s.g; if (ID.includes(g[0])) g[2] = s.n; else g[1] = s.n; return Chest42.label(g); });
  },

  // ---------- 圖鑑按鈕上的寶箱數 ----------
  badge() {
    if (typeof document === 'undefined') return;
    const n = Chest42.readyAll().length;
    document.querySelectorAll('[data-act="bestiary"]').forEach((b) => {
      let el = b.querySelector('.bxc-badge');
      if (!n) { if (el) el.remove(); b.dataset.bxc = '0'; return; }
      if (!el) { el = document.createElement('i'); el.className = 'bxc-badge'; b.appendChild(el); }
      el.innerHTML = `<img src="${Chest42.img('wood', false)}" alt="">${n}`;
      el.title = `有 ${n} 個寶箱可以打開`;
      b.dataset.bxc = String(n);
    });
  },
};

// ---------- 掛上去 ----------
(function () {
  if (typeof Bestiary === 'undefined') return;
  // 打倒新的種類：看有沒有寶箱剛好可以開
  const kill0 = Layers.below('Bestiary.kill', 'v42chest', Bestiary);
  Layers.add('Bestiary.kill', 'v42chest', function (b) {
    // v160：第一次打倒某一種異種也算新的一格（異種的紀錄由外面的 v86elite 那一層寫，這裡先用 vNow 當成已經打倒）
    const v = !!(G && b && b.el86 && typeof Elite86 !== 'undefined' && Elite86.isVar(b.id) && !Elite86.got(b.id));
    const first = !!(G && b && ENEMIES[b.id] && (!Chest42.got(b.id) || v));
    const before = first ? new Set(Chest42.readyKeys()) : null;
    const out = kill0.apply(this, arguments);
    if (first) {
      Chest42.vNow = v ? b.id : null;
      try {
        // 模擬：和以前一樣，打倒新的種類時把到了的全部領掉（包括上一輪帶過來、一開始就能開的）
        if (typeof Explore !== 'undefined' && Explore.headless) { for (const k of Chest42.readyKeys()) Chest42.grant(k); return out; }
        const now = Chest42.readyKeys().filter((k) => !before.has(k)); if (now.length) Chest42.notify(now);
      } finally { Chest42.vNow = null; }
    }
    return out;
  }, Bestiary);
  // 圖鑑畫面：上面的里程碑換成寶箱列，每個祕境標題旁放一個寶箱
  Bestiary.html = function () {
    const ids = Bestiary.ids(), total = ids.length;
    const groups = {};
    for (const id of ids) (groups[Bestiary.areaOf(id)] = groups[Bestiary.areaOf(id)] || []).push(id);
    const order = [...EX_AREA_ORDER, ...Object.keys(DUNGEONS).filter((k) => !EX_AREA_ORDER.includes(k)), 'other'].filter((k) => groups[k]);
    const hasChest = new Set(Chest42.areas().map((a) => a.key));
    const secs = order.map((ak) => {
      const list = groups[ak].sort((a, b) => (ENEMIES[a].boss ? 1 : 0) - (ENEMIES[b].boss ? 1 : 0) || ENEMIES[a].L - ENEMIES[b].L);
      const any = list.some((id) => Bestiary.get(id));
      const A = DUNGEONS[ak];
      const nm = !A ? '其他' : (A.secret && !any) ? '？？？（祕境）' : A.name;
      // v130：地區旁邊的數字算亮起來（遇過）的格子，異種的格子也算，跟上面「圖鑑」和「圖鑑」視窗的分頁一致；寶箱照舊要全部打倒
      const els = typeof Elite86 !== 'undefined' ? list.filter((id) => Elite86.isVar(id)) : [];
      const lit = list.filter((id) => !!Bestiary.get(id)).length + els.filter((id) => Elite86.met(id)).length;
      return `<h3 class="bx-area">${nm}<small>${lit}/${list.length + els.length}</small>${hasChest.has(ak) ? Chest42.chestBtn('a:' + ak, true) : ''}</h3><div class="bx-grid">${list.map((id) => Bestiary.card(id)).join('')}</div>`;
    }).join('');
    const n = Bestiary.killed();
    // v130：頁首寫「圖鑑」視窗怪物分頁的同一個數字（Dex128.count），另外寫打倒過幾種（上面的寶箱看這個）；這一輪還遇不到的寫在最下面
    const dc = typeof Dex128 !== 'undefined' ? Dex128.count('mon') : { have: Bestiary.seenCount(), total };
    const shown = total + (typeof Elite86 !== 'undefined' ? Elite86.shown().filter((id) => Elite86.isVar(id)).length : 0);
    const later = Math.max(0, dc.total - shown);
    return `<div class="bestiary">
      <h2>📖 怪物圖鑑</h2>
      <div class="bx-sum">圖鑑 <b>${dc.have}</b>/${dc.total}　${UI.bar(dc.have, dc.total, 'gold')}<small class="bx-sub">打倒過 ${n} 種</small></div>
      ${Chest42.trackHTML()}
      <div id="bx-detail-wrap">${Bestiary.detail(Bestiary.sel)}</div>
      ${secs}
      ${later ? `<p class="hint bx-later">還有 ${later} 種，要到之後的輪迴才遇得到。</p>` : ''}
    </div>`;
  };
  if (typeof UI !== 'undefined' && UI.act) {
    UI.onAct(['bxChest', 'bxChestAll'], function (a, ds, _el, next) {
      ds = ds || {};
      if (a === 'bxChest') {
        const k = ds.key; if (!k) return;
        if (Chest42.ready(k)) return Chest42.open([k]);
        const btn = document.querySelector(`.bxc[data-key="${k}"]`); if (btn) Chest42.showInfo(k, btn);
        return;
      }
      if (a === 'bxChestAll') return Chest42.open(ds.kind === 'all' ? Chest42.readyAll() : Chest42.readyKeys(ds.kind));
      return next();
    }, 'v42chest.js');
  }
  // 圖鑑按鈕重畫之後補上寶箱數
  if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
    let queued = false;
    const run = () => { queued = false; if (document.querySelector('[data-act="bestiary"]:not([data-bxc])')) Chest42.badge(); };
    const start = () => new MutationObserver(() => { if (!queued) { queued = true; setTimeout(run, 30); } }).observe(document.body, { childList: true, subtree: true });
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
})();

;
// ===== [v42fall.js] 全隊倒下的動畫和戰鬥結算統計 =====
// ============================================================
//  v42：戰敗的演出與戰鬥結算
//   ・原本綜合體力一耗盡就直接跳「狼狽而歸」，中間還可能先冒出成就、收集之類的通知。
//   ・現在先演一段戰敗：畫面一閃、隊伍一個個倒地、畫面暗下來、打出「力竭敗退」。
//     演完跳「戰鬥結算」：敵方剩多少體力、每個人打了多少傷害、擊倒、回復、承受、閃避，
//     受到的傷害是誰打的。按「繼續」才照原本的流程回客棧。
//   ・戰敗那一刻起，通知（小提示、支線卡、得到東西的大圖、成就）先收著，
//     等「狼狽而歸」的視窗出來之後才一個個跳。
//   ・戰鬥中的統計記在 r.battle.st42；無頭模擬不記、不演。
//  （載入順序：… → v42note → v42fall，要包在所有 Explore.draw／hitEnemy 外層）
// ============================================================
const Fall42 = {
  hold: 0, held: [], achv: false, noLose: false,
  cur: null,          // 正在演的戰敗：{ t0, r, b, done }
  actor: null,        // 正在出手的隊員
  src: null,          // 正在出手的敵人（名字）
  T: { fall0: 0.12, gap: 0.16, fall: 0.42, dim0: 0.3, dim1: 1.15, banner: 0.95, end: 2.8, skip: 0.6 },
  now() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; },
  live() { return typeof Explore !== 'undefined' && !Explore.headless && typeof document !== 'undefined'; },
  add(o, k, n) { if (!k || !n) return; o[k] = (o[k] || 0) + n; },
  // 這一場的統計
  st(b) {
    if (!b || !Fall42.live()) return null;
    if (!b.st42) {
      const r = Explore.run;
      b.st42 = { pool0: r ? Math.max(0, r.pool) : 0, dealt: {}, kills: {}, crit: {}, heal: {}, healOther: 0, hitOn: {}, dodge: {}, src: {}, potions: 0 };
    }
    return b.st42;
  },
  cur42() { const r = Explore.run; return r && r.battle ? Fall42.st(r.battle) : null; },
  // v247（作者 2027-01-02）：回復記在真的補到血的地方（HP42 的 healOne、healSplit、revive）。原本只記 Explore.heal，每個人有自己的生命以後，吃藥、治療招式、把人救起來都不走那裡，結算頁的「回復」少了一大半
  healed(r, n) {
    const s = r && r.battle ? Fall42.st(r.battle) : null;
    if (!s || !(n > 0)) return;
    if (Fall42.actor) Fall42.add(s.heal, Fall42.actor, n); else s.healOther += n;
  },
  // 隊員挨打：誰、多少、是誰打的（by 沒給就是正在出手的敵人；回合結束才發作的沒有人在出手，算在主要對手頭上）
  hurt(r, id, n, by) {
    const b = r && r.battle, s = b ? Fall42.st(b) : null;
    if (!s || !(n > 0)) return;
    Fall42.add(s.hitOn, id, n);
    Fall42.add(s.src, by || Fall42.src || b.name || '其他', n);
  },

  // ---------- 通知先收著 ----------
  gate(fn, self, args) {
    if (!Fall42.hold) return false;
    Fall42.held.push([fn, self, args]);
    return true;
  },
  release() {
    Fall42.hold = 0; Fall42.wait = false; clearTimeout(Fall42.relT);
    const L = Fall42.held; Fall42.held = [];
    L.forEach(([fn, self, args], i) => setTimeout(() => { try { fn.apply(self, args); } catch (e) { console.error(e); } }, i * 220));
    if (Fall42.achv) { Fall42.achv = false; setTimeout(() => { try { if (typeof Achv !== 'undefined' && Achv.check) Achv.check(); } catch (e) { Dbg.err(e); } }, L.length * 220 + 100); }
  },

  // ---------- 戰敗演出 ----------
  start(r, b, go) {
    Fall42.hold++;
    Fall42.cur = { t0: Fall42.now(), r, b, go, done: false };
    b.fallen42 = true; b.actor = null;
    Explore.anim.lunge = null; Explore.anim.windup = null;
    Explore.shake = Math.max(Explore.shake || 0, 0.6);
    try { Explore.emit('lose', {}); } catch (e) { Dbg.err(e); }
    Explore.log(r.arena ? '腳下一軟，再也撐不住了……' : r.party.length > 1 ? '最後一個人也倒下了……' : '生命見底，再也撐不住了……', 'bad');
    try { Explore.render(); } catch (e) { Dbg.err(e); }
    // 擋住畫面上的按鈕；點一下可以直接看結算
    const blk = document.createElement('div');
    blk.id = 'fall42';
    blk.addEventListener('click', () => { const c = Fall42.cur; if (c && Fall42.now() - c.t0 > Fall42.T.skip) Fall42.next(); });
    document.body.appendChild(blk);
    Fall42.timer = setTimeout(Fall42.next, Fall42.T.end * 1000);
  },
  next() {
    const c = Fall42.cur;
    if (!c || c.done) return;
    c.done = true;
    clearTimeout(Fall42.timer);
    const blk = document.getElementById('fall42'); if (blk) blk.remove();
    // v134：打輸了、對手的生命不到三成，可以重新挑戰（battle-11.js 的 Retry134，不限次數；2026-12-22 起一般妖物、異種也可以）；不挑戰就照原本的流程回客棧
    // v189：輸給一般妖物、異種，身上帶著替劫木偶，可以用一個留在原地（battle-11.js 的 Doll189）
    const again = typeof Retry134 !== 'undefined' && Retry134.can(c.r, c.b);
    const doll = typeof Doll189 !== 'undefined' && Doll189.can(c.r, c.b);
    const btns = [];
    btns.push(again || doll ? { text: '回客棧', fn: () => Fall42.finish() } : { text: '繼續 ▶', cls: 'primary', fn: () => Fall42.finish() });   // v203：回去放左邊，跟其他視窗一樣
    if (doll) btns.push({ text: `用${POTIONS[DOLL189.id].name}`, cls: again ? '' : 'primary', fn: () => Doll189.use() });
    if (again) btns.push({ text: '重新挑戰', cls: 'primary', fn: () => Retry134.setup() });   // v153：先選戰法、自動補血再重來
    const show = () => UI.modal(Fall42.reportHTML(c.r, c.b) + (again ? Retry134.noteHTML(c.b) : '') + (doll ? Doll189.noteHTML() : '') + Lose212.twiceHTML(), btns, { noClose: true, wide: true, cls: 'bt42-box' });
    // v212：同一位首領輸超過五次，先跳一張提醒（ui-07.js 的 Lose212），看完再出結算
    let due = false; try { due = Lose212.due(Lose212.add(c.r, c.b)); } catch (e) { Dbg.err(e, 'v212lose'); }
    if (due) Lose212.show(c.r, c.b, show); else show();
  },
  finish() {
    const c = Fall42.cur; Fall42.cur = null;
    if (!c) return;
    // 收著的通知等「狼狽而歸」（比武是對手的那段話）跳出來之後再放
    Fall42.wait = true;
    clearTimeout(Fall42.relT);
    Fall42.relT = setTimeout(Fall42.release, 4000);   // 萬一什麼都沒跳出來
    Fall42.noLose = true;
    try { c.go(); } catch (e) { console.error(e); } finally { Fall42.noLose = false; }
  },
  // 戰敗之後第一個跳出來的視窗或對話
  shown() {
    if (!Fall42.wait || Fall42.cur) return;
    Fall42.wait = false;
    clearTimeout(Fall42.relT);
    Fall42.relT = setTimeout(Fall42.release, 700);
  },
  // 0～1 的緩動
  ease(t) { t = Math.max(0, Math.min(1, t)); return t * t; },
  prog() { const c = Fall42.cur; return c ? Fall42.now() - c.t0 : 0; },
  // 倒地的角度（0：站著｜1：躺平）
  fallOf(i) {
    const T = Fall42.T, t = Fall42.prog() - (T.fall0 + i * T.gap);
    if (t <= 0) return 0;
    const k = t / T.fall;
    if (k < 1) return Fall42.ease(k);
    const bounce = Math.max(0, 1 - (k - 1) * 3);   // 落地後彈一下
    return 1 - Math.sin(Math.min(1, (k - 1) * 3) * Math.PI) * 0.08 * bounce;
  },
  // 畫在原本的戰鬥畫面上面
  overlay(g, r) {
    const T = Fall42.T, t = Fall42.prog();
    const W = 320, H = 180;
    // 一閃
    if (t < 0.3) { g.fillStyle = `rgba(200,20,20,${0.42 * (1 - t / 0.3)})`; g.fillRect(0, 0, W, H); }
    // 倒地揚起的塵土
    r.party.forEach((id, i) => {
      const land = T.fall0 + i * T.gap + T.fall, dt = t - land;
      if (dt < 0 || dt > 0.5) return;
      const x = Explore.px(i) - 18, y = 166, a = 1 - dt / 0.5;
      g.fillStyle = `rgba(200,190,170,${0.7 * a})`;
      for (let k = 0; k < 6; k++) { const dx = (k - 2.5) * (6 + dt * 30), dy = -dt * 14 * (1 + (k % 2)); g.fillRect(Math.round(x + dx), Math.round(y + dy), 2, 2); }
    });
    // 暗下來
    const dk = Math.max(0, Math.min(1, (t - T.dim0) / (T.dim1 - T.dim0)));
    if (dk > 0) { g.fillStyle = `rgba(18,6,6,${0.55 * dk})`; g.fillRect(0, 0, W, H); }
    // 字幕
    const bt = t - T.banner;
    if (bt > 0) {
      const k = Math.min(1, bt / 0.25), y0 = 70, h = 40;
      const wBand = Math.round(W * k);
      g.fillStyle = 'rgba(12,4,4,0.86)';
      g.fillRect(0, y0, wBand, h);
      g.fillStyle = '#8a1a18';
      g.fillRect(0, y0, wBand, 2); g.fillRect(0, y0 + h - 2, wBand, 2);
      // 墨跡的毛邊
      g.fillStyle = 'rgba(12,4,4,0.86)';
      for (let x = 0; x < wBand; x += 6) { const n = (x * 7919) % 5; g.fillRect(x, y0 - n, 4, n); g.fillRect(x + 2, y0 + h, 3, (x * 104729) % 4); }
      const text = r.arena ? '比武落敗' : '力竭敗退';
      const shown = Math.min(text.length, Math.floor(Math.max(0, bt - 0.15) / 0.09) + 1);
      g.save();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold 22px Cubic11, "Microsoft JhengHei", serif';
      const s = text.slice(0, shown).split('').join(' ');
      const full = text.split('').join(' ');
      const tw = g.measureText(full).width, x0 = W / 2 - tw / 2;
      g.textAlign = 'left';
      g.fillStyle = '#2a0806'; g.fillText(s, x0 + 2, y0 + 19);
      g.fillStyle = '#f0d080'; g.fillText(s, x0, y0 + 17);
      if (bt > 0.6) {
        g.textAlign = 'center';
        g.font = '9px Cubic11, "Microsoft JhengHei", serif';
        g.fillStyle = `rgba(232,200,176,${Math.min(1, (bt - 0.6) / 0.3)})`;
        g.fillText(r.arena ? '這一場輸了' : r.party.length > 1 ? '全員倒下' : '生命耗盡', W / 2, y0 + 33);
      }
      g.restore();
    }
  },

  // ---------- 戰鬥結算 ----------
  reportHTML(r, b) {
    const s = b.st42 || Fall42.st(b) || {};
    const N = (o, id) => Math.round((o || {})[id] || 0);
    const party = r.party.slice();
    const total = party.reduce((a, id) => a + N(s.dealt, id), 0);
    const max = Math.max(1, ...party.map(id => N(s.dealt, id)));
    const esc = (t) => (typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t));
    // 敵方
    const foes = [b, ...(b.adds || [])].filter(x => x && !x.fled);
    const foeRows = foes.map(x => {
      const left = Math.max(0, Math.ceil(x.hp)), pct = x.hpMax ? Math.max(0, Math.min(100, left / x.hpMax * 100)) : 0;
      return `<div class="bt42-foe ${left <= 0 ? 'ko' : ''}"><span class="bt42-fn">${esc(x.name)}${x === b && b.boss ? '<i>頭目</i>' : ''}</span>
        <span class="bt42-hp"><i style="width:${pct.toFixed(1)}%"></i></span><small>${left <= 0 ? '倒下' : `${left} / ${x.hpMax}`}</small></div>`;
    }).join('');
    // 我方
    const memRows = party.map(id => {
      const d = N(s.dealt, id), share = total ? Math.round(d / total * 100) : 0;
      const chips = [['擊倒', N(s.kills, id)], ['會心', N(s.crit, id)], ['回復', N(s.heal, id)], ['承受', N(s.hitOn, id)], ['閃避', N(s.dodge, id)]]
        .filter(([, v]) => v > 0).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('');
      const pic = typeof portraitURL === 'function' && typeof LOOKS !== 'undefined' && LOOKS[id] ? `<img class="pt small" src="${portraitURL(LOOKS[id], 2)}" alt="">` : '';
      return `<div class="bt42-m">${pic}<div class="bt42-mb">
        <div class="bt42-l1"><b>${esc(State.name(id))}</b><span class="bt42-dmg">傷害 <b>${d}</b>${total ? `<small>${share}%</small>` : ''}</span></div>
        <div class="bt42-bar"><i style="width:${(d / max * 100).toFixed(1)}%"></i></div>
        <div class="bt42-chips">${chips || '<span class="dim">沒有出手的紀錄</span>'}</div></div></div>`;
    }).join('');
    // 受到的傷害
    const healAll = Object.values(s.heal || {}).reduce((a, v) => a + v, 0) + (s.healOther || 0);
    const lost = Math.max(0, Math.round((s.pool0 || 0) + healAll - Math.max(0, r.pool)));
    const src = Object.entries(s.src || {}).map(([k, v]) => [k, Math.round(v)]).filter(([, v]) => v > 0);
    const known = src.reduce((a, [, v]) => a + v, 0);
    if (lost - known > 0) src.push(['其他', lost - known]);
    const taken = Math.max(lost, known);   // 最後一擊打穿的部分也算進去
    src.sort((a, c) => c[1] - a[1]);
    const smax = Math.max(1, ...src.map(([, v]) => v));
    const srcRows = src.map(([k, v]) => `<div class="bt42-src"><span>${esc(k)}</span><span class="bt42-bar foe"><i style="width:${(v / smax * 100).toFixed(1)}%"></i></span><b>${v}</b></div>`).join('')
      || '<p class="dim">沒有紀錄</p>';
    const head = [`撐了 ${b.round || 1} 回合`, s.potions ? `用藥 ${s.potions} 次` : '', healAll ? `回復 ${Math.round(healAll)}` : ''].filter(Boolean).join('・');
    return `<h2>戰鬥結算</h2>
      <div class="bt42-res"><b>${r.arena ? '比武落敗' : '敗北'}</b><span>${head}</span></div>
      <h3>敵方</h3><div class="bt42-foes">${foeRows}</div>
      <h3>我方出手<small>共 ${total}</small></h3><div class="bt42-ms">${memRows}</div>
      <h3>受到的傷害<small>共 ${taken}</small></h3><div class="bt42-srcs">${srcRows}</div>`;
  },
};

// ============================================================
//  掛上去
// ============================================================
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const wrap = (obj, k, mk) => { Layers.wrapAny(obj, k, 'v42fall/wrap', mk); };

  // —— 開打時記下綜合體力 ——
  wrap(E, 'startBattle', (f0) => function () {
    const out = f0.apply(this, arguments);
    const r = E.run; if (r && r.battle) { r.battle.st42 = null; Fall42.st(r.battle); }
    return out;
  });
  // —— 隊員出手 ——
  wrap(E, 'memberDo', (f0) => function (id, plan) {
    const s = Fall42.cur42();
    if (s && plan && plan.kind === 'potion') s.potions++;
    const a0 = Fall42.actor; Fall42.actor = id;
    try { return f0.apply(this, arguments); } finally { Fall42.actor = a0; }
  });
  // —— 打在敵人身上 ——
  wrap(E, 'hitEnemy', (f0) => function (raw, crit, id) {
    const r = E.run, b = r && r.battle, s = b && Fall42.st(b);
    const h0 = b ? b.hp : 0;
    const out = f0.apply(this, arguments);
    if (s && b) {
      const d = h0 - b.hp, who = id || Fall42.actor;
      if (d > 0 && who) { Fall42.add(s.dealt, who, d); if (crit) Fall42.add(s.crit, who, 1); if (h0 > 0 && b.hp <= 0) Fall42.add(s.kills, who, 1); }
    }
    return out;
  });
  wrap(E, 'hitAdd', (f0) => function (a, raw, crit, id) {
    const r = E.run, b = r && r.battle, s = b && Fall42.st(b);
    const h0 = a ? a.hp : 0;
    const out = f0.apply(this, arguments);
    if (s && a) {
      const d = h0 - a.hp, who = id || Fall42.actor;
      if (d > 0 && who) { Fall42.add(s.dealt, who, d); if (crit) Fall42.add(s.crit, who, 1); if (h0 > 0 && a.hp <= 0) Fall42.add(s.kills, who, 1); }
    }
    return out;
  });
  // —— 敵人出手 ——
  wrap(E, 'enemyMain', (f0) => function () {
    const r = E.run, b = r && r.battle, s0 = Fall42.src; Fall42.src = b ? b.name : null;
    try { return f0.apply(this, arguments); } finally { Fall42.src = s0; }
  });
  wrap(E, 'addAttack', (f0) => function (a) {
    const s0 = Fall42.src; Fall42.src = a ? a.name : null;
    try { return f0.apply(this, arguments); } finally { Fall42.src = s0; }
  });
  // —— 誰挨了打（頭上跳出來的數字）——
  // v247：除了真氣（藍色），隊員頭上負的數字都算挨打。原本只認四種顏色，屍毒、熱氣、殺招留下的傷、劍氣震回來的都沒算到
  wrap(E, 'float', (f0) => function (id, text, color) {
    const r = E.run, c = String(color).toLowerCase();
    if (r && r.battle && c !== '#80b0ff' && typeof text === 'string' && text[0] === '-' && r.party.includes(id)) {
      const plain = c === '#ff5050' || c === '#ff7050';   // 敵人直接打過來的
      Fall42.hurt(r, id, parseInt(text.slice(1), 10), c === '#a060e0' ? '身上的異狀' : c === '#ff8080' || (Fall42.actor && !plain) ? '反震回來的傷害' : null);
    }
    return f0.apply(this, arguments);
  });
  wrap(E, 'dodged', (f0) => function (target) {
    const out = f0.apply(this, arguments), s = Fall42.cur42();
    if (s && out) Fall42.add(s.dodge, target, 1);
    return out;
  });
  if (typeof Bag39 !== 'undefined') wrap(Bag39, 'use', (f0) => function () {
    const r = E.run, b = r && r.battle, out = f0.apply(this, arguments);
    if (out && b) { const s = Fall42.st(b); if (s) s.potions++; }
    return out;
  });

  // —— 戰敗：先演、再結算、再回客棧 ——
  wrap(E, 'defeat', (f0) => function () {
    const r = E.run, b = r && r.battle;
    if (!Fall42.live() || !r || !b || r.over) return f0.apply(this, arguments);
    if (b.fallen42 || Fall42.cur) return;   // 已經在演了：排在後面的出手又判一次戰敗，不理它
    const self = this, args = arguments;
    Fall42.st(b);
    Fall42.start(r, b, () => f0.apply(self, args));
  });
  // 演出的時候戰鬥不再往下走（已經排好的出手也取消）
  for (const k of ['turnStep', 'round', 'roundEnd', 'memberAct', 'memberDo', 'enemyMain', 'enemyHit', 'addAttack']) wrap(E, k, (f0) => function () {
    const r = E.run, b = r && r.battle;
    if (b && b.fallen42) return;
    return f0.apply(this, arguments);
  });
  // 原本的戰敗再發一次「輸了」的音效：演出時已經放過了
  wrap(E, 'emit', (f0) => function (ev) {
    if (ev === 'lose' && Fall42.noLose) return;
    return f0.apply(this, arguments);
  });

  // —— 畫面：隊伍倒地、暗下來、字幕 ——
  wrap(E, 'draw', (f0) => function (g) {
    const c = Fall42.cur, r = E.run;
    if (!c || !g || !r || r !== c.r || typeof getCharSprite !== 'function' || typeof LOOKS === 'undefined') return f0.apply(this, arguments);
    const who = new Map();
    r.party.forEach((id, i) => who.set(LOOKS[id], i));
    const map = new Map();
    const gc0 = getCharSprite, own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
    getCharSprite = function (look) {   // eslint-disable-line no-global-assign
      const spr = gc0.apply(this, arguments);
      if (who.has(look) && spr) { map.set(spr.idle, who.get(look)); map.set(spr.walk, who.get(look)); if (spr.walk2) map.set(spr.walk2, who.get(look)); }   // 走路有兩張圖（v43）
      return spr;
    };
    g.drawImage = function (img) {
      if (map.has(img) && arguments.length >= 9) {
        const k = Fall42.fallOf(map.get(img));
        if (k > 0) {
          const [, sx, sy, sw, sh, dx, dy, dw, dh] = arguments;
          g.save();
          g.translate(Math.round(dx), Math.round(dy + dh));
          g.rotate(-k * Math.PI / 2);
          di0.call(g, img, sx, sy, sw, sh, 0, -dh, dw, dh);
          g.restore();
          return;
        }
      }
      return di0.apply(this, arguments);
    };
    try { f0.apply(this, arguments); }
    finally {
      getCharSprite = gc0;   // eslint-disable-line no-global-assign
      if (own) g.drawImage = di0; else delete g.drawImage;
    }
    Fall42.overlay(g, r);
  });

  // ============================================================
  //  通知先收著
  // ============================================================
  if (typeof UI !== 'undefined') for (const k of ['modal', 'dialog']) wrap(UI, k, (f0) => function () { const out = f0.apply(this, arguments); Fall42.shown(); return out; });
  if (typeof UI !== 'undefined' && UI.toast) wrap(UI, 'toast', (f0) => function () { if (Fall42.gate(f0, this, arguments)) return; return f0.apply(this, arguments); });
  if (typeof Note42 !== 'undefined') wrap(Note42, 'show', (f0) => function () { if (Fall42.gate(f0, this, arguments)) return; return f0.apply(this, arguments); });
  if (typeof Fanfare !== 'undefined') wrap(Fanfare, 'show', (f0) => function () { if (Fall42.gate(f0, this, arguments)) return; return f0.apply(this, arguments); });
  if (typeof Achv !== 'undefined') wrap(Achv, 'check', (f0) => function () { if (Fall42.hold) { Fall42.achv = true; return; } return f0.apply(this, arguments); });
})();

;
// ===== [v42hp.js] 每位隊員各自的生命、倒下、復活、用藥 =====
// ============================================================
//  v42c：隊員各自的體力
//  ・原本全隊共用「綜合體力」；現在每個人各有自己的體力條（出門時各自的體力）
//  ・敵人的攻擊打在被挑中的那一個人身上；體力歸零就倒下，這場戰鬥不能出手
//  ・全隊都倒下才算輸、被送回客棧；打贏後倒下的人被扶起來，只剩一點體力
//  ・回復技能、藥品：補在還站著、傷得最重的人身上（總量和以前一樣）
//  ・新的主動技能「type: 'revive'」、新的藥品「還陽散」讓倒下的人站起來；九轉還魂丹也會讓倒下的人站起來
//  ・舊程式還在用 r.pool／r.pool0：改成算出來的值（全隊還站著的人的體力總和）；
//    寫入 r.pool 時：扣血打在 r.aim（剛被敵人挑中的人、或正在出手的人）身上，沒有就按各人剩下的體力分攤；加血就補給受傷的人
//  （載入順序：… → v42menu → v42hp；無頭模擬也要載入）
// ============================================================

const HP42 = {
  RISE: 0.1,          // 打贏後倒下的人被扶起來，戰鬥體力回到一成
  ids(r) { return (r && r.party) || []; },
  ensure(r) {
    if (!r.hp) return;
    for (const id of HP42.ids(r)) if (r.hpMax[id] == null) {   // 半路加入的人
      const m = Math.max(1, Math.round((G.companions[id] && G.companions[id].stamina) || State.maxSta(id)));
      r.hpMax[id] = m; r.hp[id] = m;
    }
  },
  down(r, id) { return !!(r && r.down && r.down[id]); },
  alive(r) { return HP42.ids(r).filter(id => !HP42.down(r, id)); },
  sum(r) { HP42.ensure(r); let s = 0; for (const id of HP42.ids(r)) if (!HP42.down(r, id)) s += Math.max(0, r.hp[id] || 0); return s; },
  sumMax(r) { HP42.ensure(r); let s = 0; for (const id of HP42.ids(r)) s += r.hpMax[id] || 0; return s; },
  ratio(r, id) { return r.hpMax[id] > 0 ? Math.max(0, r.hp[id]) / r.hpMax[id] : 0; },
  // 還站著的人裡，體力比例最低的
  lowest(r) { const a = HP42.alive(r); return a.length ? Math.min(...a.map(id => HP42.ratio(r, id))) : 0; },

  init(r) {
    if (!r || r.hp) return;
    const p = typeof r.pool === 'number' ? r.pool : 0, p0 = r.pool0 || 0;
    const f = p0 > 0 ? Math.max(0, Math.min(1, p / p0)) : 1;
    r.hp = {}; r.hpMax = {}; r.down = {}; r.aim = null;
    for (const id of HP42.ids(r)) {
      // v44：體力上限採角色真實上限 State.maxSta(id)，出發時剩餘體力只影響初始血量，避免低體力進場後血量上限鎖死在 1 補不回來
      const cap = Math.max(1, Math.round(State.maxSta(id)));
      const cur0 = (r.start && r.start[id] != null) ? Math.round(r.start[id]) : cap;
      r.hpMax[id] = cap;
      r.hp[id] = Math.max(1, Math.min(cap, Math.round(cur0 * f)));
    }
    delete r.pool; delete r.pool0;
    Object.defineProperty(r, 'pool', { configurable: true, enumerable: true, get() { return HP42.sum(r); }, set(v) { HP42.set(r, v); } });
    Object.defineProperty(r, 'pool0', { configurable: true, enumerable: true, get() { return HP42.sumMax(r); }, set() { } });
  },
  set(r, v) {
    v = +v; if (!isFinite(v)) return;
    const d = v - HP42.sum(r);
    if (Math.abs(d) < 1e-9) return;
    if (d > 0) return void HP42.healSplit(r, d);
    const t = r.aim;
    if (t && r.hp[t] != null && !HP42.down(r, t)) HP42.hurt(r, t, -d);
    else HP42.hurtSplit(r, -d);
  },
  hurt(r, id, n) {
    if (HP42.down(r, id) || !(n > 0)) return;
    r.hp[id] -= n;
    if (r.hp[id] <= 0.0001) HP42.knock(r, id);
  },
  // v200：反震、濺回來的傷害只算在出手的人身上；他已經倒下就沒有了，不分給別人
  recoil(r, id, n) {
    const t = id || r.aim;
    if (r.hp && t && r.hp[t] != null) HP42.hurt(r, t, n); else r.pool -= n;
  },
  // 沒有特定對象的消耗（走路、陷阱、毒霧）：依各人剩下的體力分攤
  hurtSplit(r, n) {
    const a = HP42.alive(r), tot = a.reduce((s, id) => s + Math.max(0, r.hp[id]), 0);
    if (!a.length || !(n > 0)) return;
    if (n >= tot - 0.0001) { for (const id of a) { r.hp[id] = 0; HP42.knock(r, id, true); } return; }
    for (const id of a) r.hp[id] -= n * Math.max(0, r.hp[id]) / tot;
  },
  // 全隊一起掉血、不跳數字的招式（地心噴發、水壓、鏡面反照、昨日重現、吞下一天）：至少留 1 點；v247：順便記給結算頁，以前都混在「其他」裡
  drain(r, n) {
    const was = r.hp && r.battle ? Object.assign({}, r.hp) : null;
    r.pool = Math.max(1, r.pool - n);
    if (was) for (const id in was) Fall42.hurt(r, id, was[id] - Math.max(0, r.hp[id]), r.battle.name);
  },
  // 回復：補給還站著、有缺的人，依缺的多寡分配；回傳實際補了多少
  healSplit(r, n) {
    let left = n, out = 0;
    for (let k = 0; k < 4 && left > 0.0001; k++) {
      const a = HP42.alive(r).filter(id => r.hp[id] < r.hpMax[id] - 0.0001);
      const miss = a.reduce((s, id) => s + (r.hpMax[id] - r.hp[id]), 0);
      if (!a.length || miss <= 0) break;
      if (left >= miss) { for (const id of a) r.hp[id] = r.hpMax[id]; out += miss; left -= miss; break; }
      for (const id of a) { const g = left * (r.hpMax[id] - r.hp[id]) / miss; r.hp[id] += g; out += g; }
      left = 0;
    }
    return out;
  },
  knock(r, id, quiet) {
    if (HP42.down(r, id)) return;
    r.hp[id] = 0; r.down[id] = true; r.lastKO = id;
    const b = r.battle;
    if (b) { if (b.defend) delete b.defend[id]; if (b.guard === id) b.guard = null; if (b.charm) delete b.charm[id]; }
    if (r.aim === id) r.aim = null;
    if (!quiet && HP42.alive(r).length) {
      (r.koq = r.koq || []).push(id);   // 「誰倒下了」排在這一擊的紀錄後面
      if (Explore.emit) Explore.emit('down', { id });
      Mon207.ko();   // v207：對手看到有人倒下，說一句
    }
  },
  revive(r, id, pct) {
    if (!HP42.down(r, id)) return 0;
    r.down[id] = false;
    r.hp[id] = Math.max(1, Math.round(r.hpMax[id] * pct));
    if (!Explore.headless) { Explore.anim.revive = { id, t: 0.6 }; Explore.float(id, '起', '#ffe080'); }
    if (Explore.emit) Explore.emit('revive', { id });
    Fall42.healed(r, r.hp[id]);
    return Math.round(r.hp[id]);
  },
  // 打贏（或撤出戰鬥）後，倒下的人被扶起來
  rise(r) {
    if (!r || !r.hp) return;
    const ds = HP42.ids(r).filter(id => HP42.down(r, id));
    if (!ds.length || !HP42.alive(r).length) return;
    for (const id of ds) { r.down[id] = false; r.hp[id] = Math.max(1, Math.round(r.hpMax[id] * HP42.RISE)); }
    Explore.log(`${ds.map(id => State.name(id)).join('、')}被扶了起來，還能勉強走路，只是生命所剩不多。`, 'dim');
  },
  pick(r) { const a = HP42.alive(r); return U.pick(a.length ? a : HP42.ids(r)); },
  // 探索畫面上方：每個人一條體力
  barHTML(r) {
    const rows = HP42.ids(r).map(id => {
      const dn = HP42.down(r, id), v = Math.max(0, Math.round(r.hp[id] || 0)), m = r.hpMax[id] || 1, pc = v / m;
      return `<span class="hp42 ${dn ? 'dn' : pc < 0.3 ? 'low' : ''}" title="${U.esc(State.name(id))}：${dn ? '倒下了' : `生命 ${v} / ${m}`}"><img class="pt" src="${portraitURL(LOOKS[id], 2)}" alt="">${dn ? '<b class="dn">倒下</b>' : `${UI.bar(v, m, pc < 0.3 ? 'red' : 'green')}<b>${v}</b>`}</span>`;
    }).join('');
    return `<div class="ex-pool hp42-row"><span>生命</span>${rows}</div>`;
  },
  flush(r) {
    if (!r || !r.koq || !r.koq.length || HP42._fl) return;
    HP42._fl = true;
    const q = r.koq; r.koq = [];
    try { for (const id of q) HP42.log0.call(Explore, `${State.name(id)}倒下了！`, 'bad'); } finally { HP42._fl = false; }
  },
  // 誰倒下了、還能不能救（自動戰鬥用）
  fallen(r) { return HP42.ids(r).filter(id => HP42.down(r, id)); },

  // ---------- 單體、全體回復 ----------
  ONE: 1.3,   // 單體回復技能：補給一個人，量比較多
  ALL: 0.6,   // 全體回復技能：每個人各補這麼多
  // 還站著的人裡傷得最重的（比例最低；一樣低就看缺得多的）
  mostHurt(r) {
    const a = HP42.alive(r); if (!a.length) return null;
    return a.slice().sort((x, y) => (HP42.ratio(r, x) - HP42.ratio(r, y)) || ((r.hpMax[y] - r.hp[y]) - (r.hpMax[x] - r.hp[x])))[0];
  },
  healOne(r, id, n) {
    if (!id || HP42.down(r, id) || !(n > 0)) return 0;
    const g = Math.max(0, Math.min(n, r.hpMax[id] - r.hp[id]));
    r.hp[id] += g;
    Fall42.healed(r, Math.round(g));
    return Math.round(g);
  },
  healEach(r, n) { return HP42.alive(r).map(id => ({ id, n: HP42.healOne(r, id, n) })); },
  healText(got) {
    const g = got.filter(x => x.n > 0);
    return g.length ? g.map(x => `${State.name(x.id)}生命 +${x.n}`).join('、') : '可是大家的生命都是滿的';
  },
  floats(got) { for (const x of got) if (x.n > 0) Explore.float(x.id, '+' + x.n, '#60ff80'); },
  // 回復技能是單體還是全體（技能上有標記就照標記，沒有就看名字，再沒有就當全體）
  KIND: { '野炊': 'all', '藥膳': 'one', '銀針回春': 'one', '薑母茶': 'all', '潮聲': 'all', '桂花糖水': 'one', '光陰回溯': 'all', '甘露齋湯': 'one', '昨日重現': 'all' },
  healKind(s) { return s.one ? 'one' : s.all ? 'all' : HP42.KIND[s.name] || 'all'; },
  isAllPot(p) { return !!(p && p.heal && (p.all || p.heal >= 999)); },
  validTarget(r, t) { return t && r.party.includes(t) && !HP42.down(r, t) ? t : null; },
  // 回復技能出手
  healSkill(id, s, raw, plan) {
    const r = Explore.run, name = State.name(id);
    // 外出組合的「療傷招式 +X%」（v37team 的 Combo）：每個人有各自的生命以後，療傷都走這裡，不經過 Explore.heal
    if (typeof Combo !== 'undefined' && Combo.heal && Combo.fx) { const fx = Combo.fx(r); if (fx && fx.heal) raw = raw * (1 + fx.heal); }
    if (HP42.healKind(s) === 'one') {
      const t = HP42.validTarget(r, plan && plan.target) || HP42.mostHurt(r);
      const n = HP42.healOne(r, t, Math.round(raw * HP42.ONE * Gear211.healK(id, t)));   // v211：杖、針
      if (t) Explore.float(t, '+' + n, '#60ff80');
      Explore.cast(id, s, [t || 'party']);
      Explore.emit('heal', { id });
      Explore.log(t ? `${name}使出「${s.name}」，${State.name(t)}生命 +${n}。` : `${name}使出「${s.name}」。`, 'good');
      return n;
    }
    const got = HP42.alive(r).map(t => ({ id: t, n: HP42.healOne(r, t, Math.round(raw * HP42.ALL * Gear211.healK(id, t))) }));
    HP42.floats(got);
    Explore.cast(id, s, ['party']);
    Explore.emit('heal', { id });
    Explore.log(`${name}使出「${s.name}」，${HP42.healText(got)}。`, 'good');
    // v194（作者 2026-12-23：海若加強）：帶 lift 的回復招式，之後幾回合全隊出手變重（倍率在 Martial.buff 算）
    if (s.lift && r.battle) {
      r.battle.lift194 = { k: s.lift.k, turns: s.lift.turns, until: r.battle.round + s.lift.turns, name: s.name };
      Explore.emit('buff', { id });
      Explore.log('大家的力氣也跟著回來了，出手比剛才重。', 'good');
    }
    return got.reduce((a, x) => a + x.n, 0);
  },
  // 回復藥：單體的給傷得最重的人，全體的分給每個人
  potionHeal(id, k, target, tail) {
    const r = Explore.run, p = POTIONS[k], name = State.name(id);
    const pm = VAR97.potMul(r.battle);   // 屍毒瘴氣會讓藥變質（2026-12-22）
    const amt = p.heal >= 999 ? (pm < 1 ? Math.round(Math.max(...r.party.map(x => r.hpMax[x] || 0)) * pm) : 99999) : Math.round(p.heal * (Explore.fx('potion') || 1) * pm);
    if (pm < 1) tail = `藥沾到屍氣，變質了。${tail || ''}`;
    if (HP42.isAllPot(p)) {
      const got = HP42.healEach(r, amt);
      HP42.floats(got);
      Explore.cast(id, { vfx: 'potion' }, ['party'], true);
      Explore.log(p.heal >= 999 && pm >= 1 ? `${name}拿出「${p.name}」，大家的生命全滿了。${tail}` : `${name}拿出「${p.name}」分給大家，${HP42.healText(got)}。${tail}`, 'good');
      return got.reduce((a, x) => a + x.n, 0);
    }
    const t = HP42.validTarget(r, target) || HP42.mostHurt(r);
    const n = HP42.healOne(r, t, amt);
    if (t) Explore.float(t, '+' + n, '#60ff80');
    Explore.cast(id, { vfx: 'potion' }, [t || 'party'], true);
    Explore.log(t === id ? `${name}趁空檔服下「${p.name}」，生命 +${n}。${tail}` : `${name}把「${p.name}」遞給${State.name(t)}，${State.name(t)}生命 +${n}。${tail}`, 'good');
    return n;
  },
  // 自動戰鬥挑哪一種回復藥：兩個人以上需要補就先用全體的，否則挑剛好夠補傷得最重那個人的單體藥
  pickPotion(r, th) {
    const have = (k) => (G.potions[k] || 0) > 0;
    const keys = (typeof POTION_ORDER !== 'undefined' ? POTION_ORDER : Object.keys(POTIONS)).filter(k => POTIONS[k] && POTIONS[k].heal && POTIONS[k].heal < 999 && have(k));
    const mul = (Explore.fx('potion') || 1) * VAR97.potMul(r.battle), val = (k) => POTIONS[k].heal * mul;
    const ones = keys.filter(k => !POTIONS[k].all).sort((a, b) => val(a) - val(b));
    const alls = keys.filter(k => POTIONS[k].all).sort((a, b) => val(a) - val(b));
    const a = HP42.alive(r), lo = HP42.mostHurt(r);
    if (!lo) return null;
    if (HP42.ratio(r, lo) < 0.15 && have('elixir') && !ones.length && !alls.length) return 'elixir';
    const need = (id) => r.hpMax[id] - r.hp[id];
    const hurt = a.filter(id => HP42.ratio(r, id) < Math.max(th, 0.5));
    // 不太浪費的那一顆：補得不超過缺口太多的裡面挑最大的；全都太大就挑最小的
    // v245：頭目戰有用藥次數的限制，一次要補得夠：補得滿的裡面挑最小的，都補不滿就挑補最多的（原本會先吃掉路上撿到的金創藥）
    const fit = (list, d) => { if (r.battle && r.battle.potLeft != null) return list.find(k => val(k) >= d) || list[list.length - 1]; const ok = list.filter(k => val(k) <= d * 1.3); return ok.length ? ok[ok.length - 1] : list[0]; };
    if (hurt.length >= 2 && alls.length) return fit(alls, hurt.reduce((s, id) => s + need(id), 0) / hurt.length);
    if (ones.length) return fit(ones, need(lo));
    if (alls.length) return fit(alls, need(lo));
    return have('elixir') && HP42.ratio(r, lo) < 0.3 ? 'elixir' : null;
  },
};

// ---------- 藥品：還陽散；九轉還魂丹也能讓人站起來 ----------
if (typeof POTIONS !== 'undefined') {
  POTIONS.revive = { name: '還陽散', revive: 0.4, price: 260, desc: '讓一位倒下的隊友站起來，生命回到四成' };
  if (POTIONS.elixir) { POTIONS.elixir.reviveAll = true; POTIONS.elixir.all = true; POTIONS.elixir.desc = '全隊生命全滿，倒下的人也會站起來'; }
  // 單體、全體的回復藥
  if (POTIONS.salve) POTIONS.salve.desc = '一位隊友生命 +40';   // v147：2026-12-18 使用者要求 35 → 40
  if (POTIONS.pill) POTIONS.pill.desc = '一位隊友生命 +80';
  Object.assign(POTIONS, {
    xuming: { name: '續命丹',   heal: 180, price: 320, desc: '一位隊友生命 +180' },
    ganlin: { name: '甘霖散',   heal: 25,  price: 90,  all: true, desc: '全隊每人生命 +25' },
    yulu:   { name: '春風玉露', heal: 60,  price: 250, all: true, desc: '全隊每人生命 +60' },
  });
  if (typeof POTION_ORDER !== 'undefined') {
    for (const k of ['xuming', 'ganlin', 'yulu', 'revive']) { const i = POTION_ORDER.indexOf(k); if (i >= 0) POTION_ORDER.splice(i, 1); }
    POTION_ORDER.splice(Math.max(0, POTION_ORDER.indexOf('elixir')), 0, 'xuming', 'ganlin', 'yulu', 'revive');
  }
}

if (typeof POTION_TIER !== 'undefined') Object.assign(POTION_TIER, { revive: 3, xuming: 3, ganlin: 1, yulu: 2 });
// 還陽散的小圖示：紅色藥包、金色繩結
if (typeof ICON38 !== 'undefined' && !ICON38['pot:revive']) ICON38['pot:revive'] = { d: (P) => {
  P.e(12, 17, 7.8, 5, 'a').r(4.2, 11.5, 15.6, 5.5, 'a'); P.t(5, 12, 19, 12, 12, 7.5, 'a');
  P.t(8.5, 7.8, 15.5, 7.8, 12, 3, 'a').t(6.6, 7.6, 10.5, 8, 7.6, 3.2, 'a').t(13.5, 8, 17.4, 7.6, 16.4, 3.2, 'a');
  P.r(7.6, 7.4, 8.8, 1.7, 'e', true); P.e(12, 16, 3.6, 3, 'e'); P.d(10.4, 14.6, 'w', 2.6, 1.4);
}, p: ['#d04038', null, '#f2c440'] };
// 續命丹：金紅色的大丹丸｜甘霖散：藍色藥包、水滴｜春風玉露：青瓷小瓶
if (typeof ICON38 !== 'undefined') {
  if (!ICON38['pot:xuming']) ICON38['pot:xuming'] = { d: (P) => {
    P.e(12, 13.6, 7.4, 7.4, 'e').e(12, 13.6, 6.2, 6.2, 'a'); P.e(12, 13.6, 3.4, 3.4, 'b', true); P.d(8.6, 10, 'w', 2.2, 2.2);
  }, p: ['#e05a2a', '#f8d860', '#8a2a10'] };
  if (!ICON38['pot:ganlin']) ICON38['pot:ganlin'] = { d: (P) => {
    P.e(12, 17, 7.8, 5, 'a').r(4.2, 11.5, 15.6, 5.5, 'a'); P.t(5, 12, 19, 12, 12, 7.5, 'a'); P.r(7.6, 7.4, 8.8, 1.7, 'e', true);
    P.e(12, 16.2, 2.6, 2.6, 'b').t(9.8, 15.4, 14.2, 15.4, 12, 11.6, 'b');
  }, p: ['#4a8ad0', '#e8f6ff', '#f2c440'] };
  if (!ICON38['pot:yulu']) ICON38['pot:yulu'] = { d: (P) => {
    P.e(12, 16.4, 6.6, 5.6, 'a').r(10, 7, 4, 6, 'a'); P.r(9, 5.6, 6, 2.2, 'b'); P.r(10.4, 3, 3.2, 2.8, 'e'); P.d(8.4, 14, 'w', 1.8, 3.4);
  }, p: ['#6ac8a8', '#e8fff4', '#c05040'] };
}

// ---------- 技能：讓倒下的隊友站起來 ----------
if (typeof PLAYER_SKILLS !== 'undefined') {
  // 慧明禪師好感 90 的回禮：一次讓倒下的人站起來，戰鬥體力回到七成
  PLAYER_SKILLS.rouse = { name: '醒神禪湯', kind: 'active', lv: 1, rk: 'aff', mate: 'huiming', req: SKQ.aff('huiming', 90), reqText: '慧明禪師好感 90（禪師把醒神禪湯的方子傳給你）', type: 'revive', pct: 0.7, pctFix: true, once: true, cost: 4, vfx: 'soup', desc: '扶起倒下的隊友，灌一碗醒神禪湯，生命回到七成（每場一次）' };
  if (typeof PLAYER_FREE_AUTO !== 'undefined' && !PLAYER_FREE_AUTO.includes('rouse')) PLAYER_FREE_AUTO.push('rouse');
}
// 回復技能分成單體（補一個人，量多）和全體（每個人都補一些）
{
  const DESC = {
    '野炊': '就地煮一鍋熱湯，全隊回復生命（每場一次）',
    '藥膳': '端一碗藥膳給傷得最重的人，回復大量生命（每場一次）',
    '銀針回春': '用銀針扎進穴道，替一位隊友回復大量生命（每場一次）',
    '薑母茶': '一大壺熱騰騰的薑母茶，全隊回復生命（每場一次）',
    '潮聲': '唱一段潮聲，全隊回復生命（每場一次；才藝越高回得越多）',
    '桂花糖水': '一碗溫熱的桂花糖水，替一位隊友回復生命（每場一次）',
    '光陰回溯': '把大家剛才受的傷倒回一點點，全隊回復生命（每場一次）',
    '甘露齋湯': '一缽清湯，喝下去心就定了。替一位隊友回復生命（每場一次）',
    '昨日重現': '把大家剛才受的傷換回「昨天的樣子」，全隊回復生命（每場一次）',
  };
  const mark = (s) => { if (!s || s.type !== 'heal') return; const k = HP42.healKind(s); s[k === 'one' ? 'one' : 'all'] = true; if (DESC[s.name]) s.desc = DESC[s.name]; };
  HP42.markHeal = mark;
  if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) mark(PLAYER_SKILLS[k]);
  if (typeof CHAR_SKILLS !== 'undefined') for (const id of Object.getOwnPropertyNames(CHAR_SKILLS)) for (const s of (CHAR_SKILLS[id] && CHAR_SKILLS[id].skills) || []) mark(s);   // 拾光的技能是藏起來的鍵
}
if (typeof CHAR_SKILLS !== 'undefined') {
  const add = (id, s) => { const d = CHAR_SKILLS[id]; if (!d || d.skills.some(x => x.name === s.name)) return; d.skills.push(s); d.max = Math.max(d.max || SKILL_MAX, d.skills.length); };
  add('baizhi', { name: '回魂針', kind: 'active', rk: 'aff', req: SKQ.aff('baizhi', 30), reqText: '白芷好感 30', type: 'revive', pct: 0.5, once: true, cost: 5, vfx: 'needleheal', desc: '一針扎在最要緊的穴道上，讓倒下的隊友站起來（每場一次）' });
  add('huiming', { name: '醍醐灌頂', kind: 'active', rk: 'aff', req: SKQ.aff('huiming', 60), reqText: '慧明禪師好感 60', type: 'revive', pct: 0.45, once: true, cost: 5, vfx: 'aura', desc: '一掌拍在背心，讓倒下的隊友醒過來（每場一次）' });
  add('lian', { name: '提神藥湯', kind: 'active', rk: 'aff', req: SKQ.aff('lian', 70), reqText: '阿蓮好感 70', type: 'revive', pct: 0.35, once: true, cost: 5, vfx: 'soup', desc: '一碗濃濃的藥湯，讓倒下的隊友站起來（每場一次）' });
}
// 魄練技能：救人的技能，練得越高，站起來時的體力越多
if (typeof Soul !== 'undefined' && Soul.scale) {
  const sc0 = Layers.below('Soul.scale', 'v42hp', Soul);
  Layers.add('Soul.scale', 'v42hp', function (s, L) { const o = sc0.apply(this, arguments); if (s && s.type === 'revive' && s.pct && !s.pctFix) o.pct = Math.min(0.8, s.pct + 0.07 * (L - 1)); return o; }, Soul);
}

// ---------- 掛進探索、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  // 敵人每次攻擊都會先問「被挑中的人閃不閃得過」：記下來，等一下扣的血就算在他身上
  const dg0 = Layers.below('Explore.dodged', 'v42hp', Explore);
  if (dg0) Layers.add('Explore.dodged', 'v42hp', function (id) { const r = Explore.run; if (r && r.hp) r.aim = id; return dg0.apply(this, arguments); }, Explore);

  // 救人：技能、藥品
  const doRevive = (id, plan) => {
    const r = Explore.run, b = r.battle, name = State.name(id);
    const fallen = HP42.fallen(r);
    if (plan.kind === 'potion') {
      const p = POTIONS[plan.potion];
      G.potions[plan.potion]--;
      b.potionUsed = true;
      if (b.potLeft != null) b.potLeft--;
      if (Explore.emit) Explore.emit('potion', { id, potion: plan.potion });
      const tail = `（剩 ${G.potions[plan.potion]} 個${b.potLeft != null ? `・這場還能再用 ${b.potLeft} 次` : ''}）`;
      const pm = VAR97.potMul(b), bad = pm < 1 ? '藥沾到屍氣，變質了。' : '';   // v200：屍毒瘴氣會讓藥變質，救人的藥也一樣（原本有人倒下時照樣全滿）
      if (p.reviveAll) {
        const got = pm < 1 ? HP42.healEach(r, Math.round(Math.max(...r.party.map(x => r.hpMax[x] || 0)) * pm)) : null;   // 先補還站著的，再把倒下的救起來
        const up = fallen.filter(t => HP42.revive(r, t, pm));
        const n = got ? got.reduce((a, x) => a + x.n, 0) : HP42.healSplit(r, 99999);
        if (Explore.cast) Explore.cast(id, { vfx: 'potion' }, ['party'], true);
        if (got) { HP42.floats(got); Explore.log(`${name}拿出「${p.name}」${up.length ? `，${up.map(State.name).join('、')}站了起來` : ''}，${HP42.healText(got)}。${bad}${tail}`, 'good'); return { crit: false, n }; }
        Explore.log(`${name}拿出「${p.name}」${up.length ? `，${up.map(State.name).join('、')}站了起來` : ''}，大家的生命全滿了。${tail}`, 'good');
        return { crit: false, n };
      }
      const t = plan.target && HP42.down(r, plan.target) ? plan.target : fallen[0];
      const v = t ? HP42.revive(r, t, p.revive * pm) : 0;
      if (Explore.cast) Explore.cast(id, { vfx: 'potion' }, [t || 'party'], true);
      Explore.log(t ? `${name}把「${p.name}」餵給${State.name(t)}，${State.name(t)}站了起來。（生命 ${v}）${bad}${tail}` : `${name}拿出「${p.name}」，可是沒有人需要。${tail}`, 'good');
      return { crit: false };
    }
    const s = plan.skill;
    const qc = Explore.qiCost ? Explore.qiCost(s) : 0;
    if (qc) { Explore.qiAdd(id, -qc, r); Explore.float(id, '-' + qc, '#80b0ff'); }
    if (s.once) b.used[id + ':' + s.name] = true;
    const t = plan.target && HP42.down(r, plan.target) ? plan.target : fallen[0];
    const v = t ? HP42.revive(r, t, s.pct || 0.3) : 0;
    if (Explore.cast) Explore.cast(id, s, [t || 'party']);
    if (Explore.emit) Explore.emit('heal', { id });
    Explore.log(t ? `${name}使出「${s.name}」，${State.name(t)}站了起來！（生命 ${v}）` : `${name}使出「${s.name}」。`, 'good');
    return { crit: false };
  };
  const md0 = Layers.below('Explore.memberDo', 'v42hp', Explore);
  Layers.add('Explore.memberDo', 'v42hp', function (id, plan) {
    const r = Explore.run;
    if (r && r.hp) r.aim = id;   // 出手時被反震、被鏡面照回來的傷害，算在出手的人身上
    try {
      if (r && r.hp && plan && ((plan.kind === 'potion' && POTIONS[plan.potion] && (POTIONS[plan.potion].revive || (POTIONS[plan.potion].reviveAll && HP42.fallen(r).length))) || (plan.kind === 'skill' && plan.skill && plan.skill.type === 'revive'))) return doRevive(id, plan);
      return md0.apply(this, arguments);
    } finally { if (r && r.hp) r.aim = null; }
  }, Explore);

  // 自動戰鬥：有人倒下 → 先用救人的技能，再用還陽散（九轉還魂丹留到全隊都很危險時）
  if (typeof autoPlan === 'function') {
    const ap0 = autoPlan;
    autoPlan = function (id, b, r) {
      if (r && r.hp && b) {
        const fallen = HP42.fallen(r);
        if (fallen.length && b.hp > 0) {
          const all = Skills.actives(id).filter(s => s.type === 'revive' && (!s.once || !b.used[id + ':' + s.name]));
          const qiNow = Explore.qiLeft ? Explore.qiLeft(id, r) : 999;
          const sk = all.find(s => qiNow >= (Explore.qiCost ? Explore.qiCost(s) : 0));
          if (sk) return { kind: 'skill', skill: sk, target: fallen[0] };
          const potOK = !b.potionUsed && (b.potLeft == null || b.potLeft > 0);
          if (potOK && (G.potions.revive || 0) > 0) return { kind: 'potion', potion: 'revive', target: fallen[0] };
          if (potOK && (G.potions.elixir || 0) > 0 && HP42.lowest(r) < 0.35) return { kind: 'potion', potion: 'elixir' };
        }
      }
      let plan = ap0.apply(this, arguments);
      // 回復：單體、全體的技能和藥，挑合適的那一種
      if (r && r.hp && b && plan) {
        const T = typeof TACTICS !== 'undefined' && TACTICS[G.tactic] ? TACTICS[G.tactic] : { heal: 0 };
        const th = Math.max(0.15, Math.min(0.85, (G.healAt || 0.5) + (T.heal || 0))) + (b.charging ? 0.15 : 0);
        const potOK = !b.potionUsed && (b.potLeft == null || b.potLeft > 0);
        const isHealPot = plan.kind === 'potion' && POTIONS[plan.potion] && POTIONS[plan.potion].heal && !POTIONS[plan.potion].qi;
        if (plan.kind === 'skill' && plan.skill && plan.skill.type === 'heal') {
          // 同一個人有兩種回復技能時：兩個人以上需要補就用全體的
          const hs = Skills.actives(id).filter(s => s.type === 'heal' && (!s.once || !b.used[id + ':' + s.name]) && (Explore.qiLeft ? Explore.qiLeft(id, r) >= Explore.qiCost(s) : true));
          const many = HP42.alive(r).filter(t => HP42.ratio(r, t) < Math.max(th, 0.5)).length >= 2;
          const want = hs.find(s => HP42.healKind(s) === (many ? 'all' : 'one'));
          if (want) plan = { kind: 'skill', skill: want };
          if (HP42.healKind(plan.skill) === 'one') plan.target = HP42.mostHurt(r);
        } else if (isHealPot || (potOK && Explore.hpLow(r, th) && (plan.kind === 'attack' || plan.kind === 'defend' || (plan.kind === 'skill' && plan.skill && plan.skill.type !== 'guard' && !plan.skill.stun)))) {
          // v44：頭目戰僅剩最後 1 次用藥機會時，非瀕危（<25%）不浪費在輕傷補血，優先留給救人或關鍵續命
          const saveLast = b.boss && b.potLeft != null && b.potLeft <= 1 && HP42.lowest(r) >= 0.25 && ((G.potions.revive || 0) > 0 || (G.potions.elixir || 0) > 0);
          if (saveLast) {
            if (isHealPot) plan = b.charging ? { kind: 'defend' } : { kind: 'attack' };
          } else {
            // 原本的流程只認得金創藥、回春丹、九轉還魂丹；這裡改成依傷勢挑單體或全體的藥
            const k = potOK ? HP42.pickPotion(r, th) : null;
            if (k) plan = { kind: 'potion', potion: k, target: HP42.isAllPot(POTIONS[k]) ? null : HP42.mostHurt(r) };
          }
        }
      }
      return plan;
    };
  }
  // 下方的道具列：還陽散只在有人倒下時能用；九轉還魂丹有人倒下時一起救
  if (typeof Bag39 !== 'undefined') {
    const why0 = Layers.below('Bag39.why', 'v42hp', Bag39), use0 = Layers.below('Bag39.use', 'v42hp', Bag39);
    Layers.add('Bag39.why', 'v42hp', function (it) {
      const r = Explore.run, p = it && it.pk && POTIONS[it.pk];
      if (r && r.hp && p && p.revive && !r.over && (G.potions[it.pk] || 0) > 0) {
        const b = r.battle;
        if (b && b.potLeft != null && b.potLeft <= 0) return '這場不能再用藥了';
        return HP42.fallen(r).length ? '' : '沒有人倒下';
      }
      // 回復藥：倒下的人補不到，還站著的人都滿了就不用
      if (r && r.hp && p && p.heal && !p.qi && !p.brew && !r.over && (G.potions[it.pk] || 0) > 0 && !(p.reviveAll && HP42.fallen(r).length)) {
        const b = r.battle;
        if (b && b.potLeft != null && b.potLeft <= 0) return '這場不能再用藥了';
        return HP42.alive(r).some(id => r.hp[id] < r.hpMax[id] - 0.5) ? '' : '大家的生命都是滿的';
      }
      return why0.apply(this, arguments);
    }, Bag39);
    Layers.add('Bag39.use', 'v42hp', function (k) {
      const r = Explore.run, p = POTIONS[k];
      if (r && r.hp && p && (p.revive || (p.reviveAll && HP42.fallen(r).length))) {
        if (Bag39.why({ k: 'p:' + k, pk: k })) return false;
        const lead = r.party.find(id => !HP42.down(r, id)) || r.party[0];
        if (!r.battle) {   // 戰鬥外：直接救
          const fake = { potionUsed: false, potLeft: null };
          r.battle = fake;
          try { doRevive(lead, { kind: 'potion', potion: k }); } finally { if (r.battle === fake) r.battle = null; }
        } else doRevive(lead, { kind: 'potion', potion: k });
        if (!Explore.headless) Explore.render();
        return true;
      }
      if (r && r.hp && p && p.heal && !p.qi && !p.brew) {   // 回復藥：單體的給傷得最重的人
        if (Bag39.why({ k: 'p:' + k, pk: k })) return false;
        const b = r.battle, lead = r.party.find(id => !HP42.down(r, id)) || r.party[0];
        G.potions[k]--;
        if (b) { b.potionUsed = true; if (b.potLeft != null) b.potLeft--; }
        if (Explore.emit) Explore.emit('potion', { id: lead, potion: k });
        HP42.potionHeal(lead, k, null, `（剩 ${G.potions[k]} 個${b && b.potLeft != null ? `・這場還能再用 ${b.potLeft} 次` : ''}）`);
        if (!Explore.headless) Explore.render();
        return true;
      }
      return use0.apply(this, arguments);
    }, Bag39);
  }
  // 少掌櫃學會醒神湯時也說一聲
  if (typeof Skills !== 'undefined' && Skills.sweep) {
    const sw0 = Layers.below('Skills.sweep', 'v42hp', Skills);
    Layers.add('Skills.sweep', 'v42hp', function () {
      const out = sw0.apply(this, arguments);
      try {
        if (G && G.skSeen && typeof PLAYER_SKILLS !== 'undefined' && PLAYER_SKILLS.rouse && !G.skSeen.p42rouse && Skills.pCan('rouse')) {
          G.skSeen.p42rouse = true;
          // v157：打烊時 Skills.playerNew 已經寫過（「少掌櫃可以學…」）就不再寫一次；這裡寫了就跳卡片（同一招只跳一次）
          if (!(G.pskillSeen && G.pskillSeen.rouse)) {
            G.pskillSeen = G.pskillSeen || {}; G.pskillSeen.rouse = true;
            out.push({ id: 'player', s: PLAYER_SKILLS.rouse });
            Fanfare.skill('player', PLAYER_SKILLS.rouse);
            if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✨', `${State.name('player')}學會新技能「${PLAYER_SKILLS.rouse.name}」`);
          }
        }
      } catch (e) { Dbg.err(e); }
      return out;
    }, Skills);
  }
  // 「誰倒下了」接在這一擊的紀錄後面
  HP42.log0 = Layers.below('Explore.log', 'v42hp/log', Explore);
  Layers.add('Explore.log', 'v42hp/log', function () { const out = HP42.log0.apply(this, arguments); HP42.flush(Explore.run); return out; }, Explore);
  // 隊員欄：多一條自己的體力
  const ph0 = Layers.below('Explore.partyHTML', 'v42hp', Explore);
  if (ph0) Layers.add('Explore.partyHTML', 'v42hp', function (r) {
    const out = ph0.apply(this, arguments);
    if (!r || !r.hp) return out;
    let i = 0;
    return out.replace(/<div class="sub ex-qi"/g, (m) => {
      const id = r.party[i++]; if (!id) return m;
      const dn = HP42.down(r, id), v = Math.max(0, Math.round(r.hp[id] || 0)), mx = r.hpMax[id] || 1;
      return `<div class="sub hp42-pm ${dn ? 'dn' : v / mx < 0.3 ? 'low' : ''}">生命 ${dn ? '<b class="red">倒下了</b>' : `${UI.bar(v, mx, v / mx < 0.3 ? 'red' : 'green')}<small>${v}/${mx}</small>`}</div>` + m;
    });
  }, Explore);
  // 補血門檻：還站著的人裡，只要有一個人掉到門檻以下就補
  Explore.hpLow = function (r, th) {
    if (!r || !r.hp) return r.pool < r.pool0 * th;
    const a = HP42.alive(r), m = a.reduce((s, id) => s + r.hpMax[id], 0);
    return HP42.lowest(r) < th || (m > 0 && HP42.sum(r) < m * th);   // 倒下的人另外救，不算在補血的門檻裡
  };
  // v44：個人體力條模式下的減傷平衡（修正減員時防禦稀釋、移除舊共用血池的 3 人 1.15 倍懲罰、單體頭目蓄力重擊對個人血條適度調校）
  const mit0 = Layers.below('Explore.mitigate', 'v42hp', Explore);
  if (mit0) {
    Layers.add('Explore.mitigate', 'v42hp', function (dmg, b, tags) {
      const r = Explore.run;
      if (!r || !r.hp || !b) return mit0.apply(this, arguments);
      let out = mit0.apply(this, arguments);
      // 修正舊版「三人同行挨打 ×1.15」係數（個人血條拆分後已各自吃招，不應再額外懲罰）
      if (r.party.length > 2) out /= 1.15;
      // 有人倒下時，防禦分母應看還站著的人數
      const aliveN = Math.max(1, HP42.alive(r).length);
      const nDef = Object.keys(b.defend || {}).length;
      if (aliveN < r.party.length && nDef > 0) {
        const k = G.tactic === 'guard' ? 0.6 : 0.45;
        const oldF = Math.max(0.1, 1 - k * nDef / r.party.length);
        const newF = Math.max(0.1, 1 - k * Math.min(nDef, aliveN) / aliveN);
        out *= newF / oldF;
      }
      // 頭目單體蓄力重擊原本按全隊血池設計，改為個人血條後調校為 0.78 倍，讓有防禦／高血量的非鐵鍋流派也能撐住反打
      // （重擊打出去之前「蓄力中」就已經關掉了，所以看的是這一下是不是重擊，不是 b.charging）
      if (b.boss && b.heavy42 && !(b.sk42 && b.sk42.aoe)) out *= (typeof MSK42 !== 'undefined' && MSK42.BOSS_ONE) || 0.78;
      return out;
    }, Explore);
  }
  // 記下現在這一下是不是蓄力重擊，給上面的減傷看
  const eh0 = Layers.below('Explore.enemyHit', 'v42hp', Explore);
  if (eh0) {
    Layers.add('Explore.enemyHit', 'v42hp', function (heavy) {
      const r = Explore.run, b = r && r.battle;
      if (!b) return eh0.apply(this, arguments);
      const keep = b.heavy42;
      b.heavy42 = !!heavy;
      try { return eh0.apply(this, arguments); } finally { b.heavy42 = keep; }
    }, Explore);
  }
})();

// ---------- 畫面：倒下的人躺在地上、每個人頭上一條小體力條（只在瀏覽器） ----------
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  Boot.onLoad(() => setTimeout(() => {
    if (typeof Explore === 'undefined' || !Explore.draw || Explore.draw._hp42) return;
    // 倒下的人不擺招式姿勢
    if (typeof Pose39 !== 'undefined' && Pose39.state) { const st0 = Layers.below('Pose39.state', 'v42hp', Pose39); Layers.add('Pose39.state', 'v42hp', function (id) { const r = Explore.run; if (r && r.hp && HP42.down(r, id)) return null; return st0.apply(this, arguments); }, Pose39); }
    // 全隊倒下的演出：先倒下的人已經躺著，只演最後倒下的那一個
    const fall = typeof Fall42 !== 'undefined' && Fall42.cur !== undefined ? Fall42 : null;
    if (fall && fall.fallOf) {
      const fo0 = fall.fallOf;
      fall.fallOf = function (i) {
        const c = fall.cur, r = c && c.r;
        if (r && r.hp && r.party.length > 1 && r.lastKO && r.party[i] !== r.lastKO) return 0;
        return fo0.apply(this, arguments);
      };
    }
    const d0 = Layers.below('Explore.draw', 'v42hp', Explore);
    Layers.add('Explore.draw', 'v42hp', function (g) {
      const r = Explore.run;
      if (!r || !r.hp || !g || typeof getCharSprite !== 'function' || typeof LOOKS === 'undefined') return d0.apply(this, arguments);
      const h148 = Explore._hpHold148 && Explore._hpHold148.r === r && r.battle === Explore._hpHold148.b ? Explore._hpHold148 : null;
      const hpVis = (h148 && h148.hp) || r.hp, dnVis = (h148 && h148.down) || r.down;
      const inFall = !!(fall && fall.cur);
      const dn = r.party.filter(id => !!(dnVis && dnVis[id])).filter(id => !(inFall && (id === r.lastKO || r.party.length < 2)));
      let out;
      if (dn.length) {
        const who = new Set(dn.map(id => LOOKS[id])), imgs = new Set();
        const gc0 = getCharSprite, own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
        getCharSprite = function (look) {   // eslint-disable-line no-global-assign
          const spr = gc0.apply(this, arguments);
          if (who.has(look) && spr) { imgs.add(spr.idle); imgs.add(spr.walk); if (spr.walk2) imgs.add(spr.walk2); }   // 走路有兩張圖（v43）
          return spr;
        };
        g.drawImage = function (img) {
          if (imgs.has(img) && arguments.length >= 9) {
            const [, sx, sy, sw, sh, dx, dy, dw, dh] = arguments;
            g.save();
            g.globalAlpha *= 0.8;
            g.translate(Math.round(dx - 6), Math.round(dy + dh));   // 躺在自己原本站的位置：頭朝左
            g.rotate(-Math.PI / 2);
            di0.call(g, img, sx, sy, sw, sh, 0, 0, dw, dh);
            g.restore();
            return;
          }
          return di0.apply(this, arguments);
        };
        try { out = d0.apply(this, arguments); }
        finally { getCharSprite = gc0; if (own) g.drawImage = di0; else delete g.drawImage; }   // eslint-disable-line no-global-assign
      } else out = d0.apply(this, arguments);
      // 頭上的小體力條
      if (!inFall && r.fi >= 0) { g.save(); try {   // 出發對話時還沒有人站在畫面上，不畫頭上的體力條
        const sx = g.canvas && g.canvas.width ? g.canvas.width / 320 : 1;
        g.setTransform(sx, 0, 0, sx, 0, 0);
        r.party.forEach((id, i) => {
          if (dnVis && dnVis[id]) return;
          const x = Explore.px(i) + 2, y = 124;
          const pc = Math.max(0, Math.min(1, (hpVis[id] || 0) / (r.hpMax[id] || 1)));
          g.fillStyle = '#1a1010'; g.fillRect(x, y, 20, 3);
          g.fillStyle = '#3a2020'; g.fillRect(x + 1, y + 1, 18, 1);
          if (pc > 0) { g.fillStyle = pc < 0.3 ? '#e04040' : '#60c050'; g.fillRect(x + 1, y + 1, Math.max(1, Math.round(18 * pc)), 1); }
        });
      } catch (e) { Dbg.err(e); } finally { g.restore(); } }
      return out;
    }, Explore);
    Explore.draw._hp42 = true;
  }, 0));
})();

;
// ===== [v42skill.js] 妖物的單體和群體招式、傷害分配 =====
// ============================================================
//  v42c：妖物的招式（單體／群體）
//  ・每種妖物都有自己的招式：單體招打一個人、力道比較重；群體招掃過全隊每一個還站著的人，每人吃得比較輕
//  ・一般妖物、小兵：第二回合起偶爾使出招式（不會連著兩次）
//  ・頭目：兩招，一招單體、一招群體；每次蓄力輪流用其中一招，蓄力時就說出要用哪一招
//  ・群體招：每個人各自判定閃避；紀錄合成一行（誰扣了多少、誰閃開了）
//  ・圖鑑：打倒之後記下招式（單體／群體）
//  （載入順序：… → v42hp → v42skill；無頭模擬也要載入）
// ============================================================

const MSK42 = {
  // 倍率：單體招（一般妖物、小兵）｜群體招每人（一般妖物、小兵）｜頭目蓄力的群體招每人（乘在蓄力重擊上）
  // v44 平衡：拆分個人體力條後，頭目群體招改為 0.40（全隊約 1.2× 總傷），避免非鐵鍋流派被一回合秒殺
  ONE: 1.3, AOE: 0.55, BOSS_AOE: 0.40,
  // 頭目蓄力的單體重擊倍率（v42hp 的 mitigate 讀這個）｜鐵鍋護身擋下後剩的傷害 [一般, 堅守]
  BOSS_ONE: 0.78, GUARD: [0.45, 0.4],
  // v153（2026-12-19 使用者要求）：個別招式的傷害倍率，乘在上面的倍率上（熔岩石魔的熔岩重拳 -20%）
  SKMUL: { 熔岩重拳: 0.8 },
  // 頭目被定住的機會（乘在原本的機會上）｜被定住之後幾回合內定不住
  STUN: 1, STUN_IMM: 2,
  P_MOB: 0.2, P_ELITE: 0.3, P_ADD: 0.15,
  // [招式名, 1＝群體]；頭目兩招
  T: {
    rat: [['碎石啃咬', 0]], bat: [['血翼亂舞', 1]], beetle: [['甲殼衝撞', 0]], lizard: [['菌絲纏咬', 0]], cavelizard: [['地脈撕咬', 0]],
    cavelord: [['甩尾橫掃', 1]], crystalgolem: [['晶石崩落', 1]], scorpion: [['毒鉤穿刺', 0]], lavalizard: [['噴吐火焰', 1]],
    emberling: [['爆燃', 1]], wisp: [['冷光侵體', 0]], wilddog: [['撲咬咽喉', 0]], vine: [['藤蔓纏身', 0]],
    owl: [['俯衝啄擊', 0]], zombie: [['屍爪撕扯', 0]], ghostfire: [['鬼火四散', 1]], skeleton: [['骨刃劈砍', 0]],
    ghoul: [['腐牙撕咬', 0]], wraith: [['怨念哀號', 1]], horde: [['屍潮湧上', 1]], tombguard: [['石斧橫劈', 1]],
    boneknight: [['白骨連斬', 0]], zgeneral: [['屍將重拳', 0]], tanuki: [['幻形偷襲', 0]], wildfox: [['迷魂孢子', 0]],
    bamboospirit: [['竹葉飛刃', 1]], mist: [['迷霧侵蝕', 1]], foxfire: [['狐火焚身', 0]], redfox: [['赤焰狐尾', 1]],
    foxguard: [['妖爪突襲', 0]], phantom: [['幻影分身', 1]], cograt: [['齒輪啃咬', 0]], puppet: [['偃甲劈砍', 0]],
    mechbird: [['木羽連射', 1]], swordwisp: [['劍氣穿心', 0]], swordghost: [['殘劍亂舞', 1]], swordslave: [['斷劍直刺', 0]],
    starfox: [['星光爪', 0]], jaderabbit: [['月杵搗擊', 0]], meteorgolem: [['隕石砸地', 1]], oldsoldier: [['亡兵長槍', 0]],
    warhorse: [['鐵蹄踐踏', 1]], banneret: [['戰旗橫掃', 1]], xiacrab: [['巨螯夾擊', 0]], xiacrane: [['鶴唳長空', 1]],
    peachspirit: [['桃枝鞭笞', 0]], xiafox: [['霞尾橫掃', 1]], xiawisp: [['霞光灼燒', 0]], jadegolem: [['玉拳崩山', 1]],
    wreckbone: [['鏽錨猛砸', 0]], jiaoghost: [['鮫歌惑心', 1]], swirljelly: [['觸鬚電擊', 0]], lanternfish: [['深淵巨口', 0]],
    mirrorimp: [['碎鏡飛散', 1]], shadowblade: [['影刃', 0]], regretwisp: [['悔恨低語', 1]], echopuppet: [['回音震波', 1]],
    cloudspirit: [['雷雲壓頂', 1]], thunderroc: [['雷爪', 0]], skyguard: [['天戟突刺', 0]], chimepuppet: [['鐘聲震盪', 1]],
    gearspider: [['千足穿刺', 0]], swordcrow: [['寒羽如刀', 1]], starmoth: [['星砂飛揚', 1]], wardrum: [['戰鼓震天', 1]],
    xiacarp: [['躍瀑衝撞', 0]], deepeel: [['吞舟一咬', 0]], maskshade: [['千面舞', 1]], clockturtle: [['玄甲撞擊', 0]],
    // 頭目
    lavagolem: [['熔岩重拳', 0], ['岩漿噴發', 1]], zombieking: [['王屍爪', 0], ['屍氣瀰漫', 1]],
    blackfox: [['玄尾穿心', 0], ['九尾狐火', 1]], colossus: [['巨像重錘', 0], ['機關橫掃', 1]],
    swordsoul: [['無名一劍', 0], ['萬劍歸宗', 1]], skywolf: [['天狼噬', 0], ['星嚎', 1]],
    halberdsoul: [['方天一戟', 0], ['橫掃千軍', 1]], xiadragon: [['蛟牙', 0], ['霞潮翻湧', 1]],
    yandemon: [['心魔一劍', 0], ['劍心亂舞', 1]], guiao: [['巨鰲咬合', 0], ['玄溟巨浪', 1]],
    qianhui: [['悔之刺', 0], ['千悔夢魘', 1]], emberwyrm: [['燼心龍爪', 0], ['地龍吐息', 1]],
    ferrylord: [['渡魂槳', 0], ['冥河倒灌', 1]], frostfox: [['冰枝穿刺', 0], ['霜雪漫天', 1]],
    tianshu: [['天樞光柱', 0], ['萬機齊發', 1]], skyblade: [['遺鋒一擊', 0], ['天劍旋斬', 1]],
    meteorhound: [['天狗吞月', 0], ['隕星墜', 1]], wargeneral: [['破陣一刀', 0], ['鬼兵衝陣', 1]],
    luanbird: [['鸞喙', 0], ['九霄焚羽', 1]], deepwhale: [['巨鯨撞擊', 0], ['深淵水壓', 1]],
    wuxiang: [['無相一指', 0], ['萬象鏡光', 1]], bellsoul: [['鐘杵', 0], ['無始鐘鳴', 1]],
    shazuo: [['昨日之拳', 0], ['流砂倒捲', 1]], shaci: [['此刻一擊', 0], ['凝時砂暴', 1]],
    shalai: [['來日荊棘', 0], ['砂丘崩塌', 1]], sisui: [['歲月一刻', 0], ['光陰逆流', 1]],
  },
  // 表上沒有的妖物：依出手的樣子給一招
  WIDE: { slam: 1, wave: 1, sweep: 1, tail: 1, breath: 1 },
  FALL: { slam: '重擊', wave: '浪潮', sweep: '橫掃', tail: '甩尾', breath: '吐息', bite: '撕咬', claw: '利爪', sting: '穿刺', spit: '噴吐', spell: '妖術', slash: '劈砍', peck: '啄擊', rush: '衝撞', vine: '纏繞', sword: '劍擊', beam: '光束' },

  // 比武的對手（照名字）：[單打的一招, 掃到所有人的一招]；隊員只用第一招。傷害和範圍跟原本套用的一樣，只是名字換成人會用的
  HUMAN: {
    醉武公: [['醉拳連打', 0], ['酒葫蘆橫掃', 1]], 厲寒衣: [['一刀斷雪', 0]], 小葫蘆: [['酒葫蘆砸腳', 0]],
    辣妹子: [['火鍋杓重敲', 0], ['紅油四濺', 1]], 麻三椒: [['大扇一拍', 0]],
    石燧: [['大錘落砧', 0], ['火星四濺', 1]], 石星兒: [['風箱猛撞', 0]],
    祝離: [['九節鞭直刺', 0], ['火鞭橫掃', 1]], 岑竹: [['燒火棍直戳', 0]],
    海老大: [['船槳重劈', 0], ['船槳橫掃', 1]], 鐵錨: [['鐵錨砸地', 0]], 海燕: [['凌空一踢', 0]],
    月下狐娘: [['月下一掌', 0], ['狐尾橫掃', 1]], 月影: [['月影一掌', 0]],
    翩翩: [['蝶翅急刺', 0], ['鱗粉漫天', 1]], 蝶影: [['蝶影急刺', 0]],
    康伏延: [['彎刀急斬', 0], ['流沙捲地', 1]], 幻身: [['幻身一斬', 0]],
    程鐵衣: [['槍桿直搗', 0], ['鐵槍橫掃', 1]], 卜叔: [['鼓槌重敲', 0]], 宋三針: [['銀針封穴', 0]],
    血手廚魔: [['血手一抓', 0], ['剔骨刀橫掃', 1]], 血鼓使: [['鼓槌重敲', 0]], 噬氣使: [['噬氣一指', 0]],
  },

  // 這隻妖物的招式：[{ name, aoe }]（殘影用本尊的招）
  of(x) {
    if (!x || !x.id) return null;
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[x.id] : null;
    if (!d) return null;   // 比武的對手（人）沒有妖物招式
    const id = d.echo || x.id;
    let t = MSK42.T[id] || (d.arena ? MSK42.HUMAN[String(d.name || '').replace(/・?[甲乙丙]$/, '')] : null);
    if (!t && d.arena) t = d.boss ? [['全力一擊', 0], ['橫掃', 1]] : [['快攻', 0]];
    if (!t) {
      const M = typeof MFX39 !== 'undefined' ? MFX39 : null;
      const f = M ? (M.form && M.form[d.spr]) || ((M.tagOrder || []).map(k => (d.tags || []).includes(k) ? M.tag[k] : null).find(Boolean)) || 'claw' : 'claw';
      const wide = !!MSK42.WIDE[f], nm = MSK42.FALL[f] || '猛擊';
      t = d.boss ? [[nm === '重擊' ? '猛擊' : nm, 0], [wide ? nm : '橫掃', 1]] : [[nm, wide ? 1 : 0]];
    }
    return t.map(([name, aoe]) => ({ name, aoe: !!aoe }));
  },
  mk(s, boss) {
    if (!s) return null;
    const k = MSK42.SKMUL[s.name] ?? 1;   // v153
    return { name: s.name, aoe: s.aoe, verb: `使出「${s.name}」`, mul: (s.aoe ? (boss ? MSK42.BOSS_AOE : MSK42.AOE) : (boss ? 1 : MSK42.ONE)) * k };
  },
  // 群體招：輪流打每一個還站著的人，紀錄合成一行
  sweep(x, sk, call, guardTail) {
    const r = Explore.run;
    const ids = typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party.slice();
    sk.res = [];
    const buf = MSK42.buf = [];
    let landed = false, out;
    try {
      ids.forEach((id, j) => {
        if (!(r.pool > 0) || r.over || (x && !(x.hp > 0))) return;   // 出招的妖物被反擊打倒，後面的人就不再挨打
        sk.target = id; sk.j = j;
        const o = call(j);
        if (o !== false) { landed = true; out = o; }
      });
    } finally { MSK42.buf = null; }
    const parts = sk.res.map(e => e.dodge ? `${State.name(e.id)}閃開了` : `${State.name(e.id)}生命 -${e.dmg}`);
    { const li = sk.res.map(e => !e.dodge).lastIndexOf(true); if (landed && li >= 0) parts[li] += guardTail(); }   // 減傷的字跟在最後一個挨打的人後面
    if (parts.length) Explore.log(`${x.name}${sk.verb}打向全隊，${parts.join('、')}。`, landed ? 'hurt' : 'good');
    for (const [t, c] of buf) (MSK42.lg0 || Explore.log).call(Explore, t, c);   // 外層的掛鉤當時已經看過這些字了
    return landed ? out : false;
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const run = () => Explore.run;
  const tail = (b) => () => b.guard ? `（${b.guardName || '護體'}擋下大半）` : Object.keys(b.defend || {}).length ? '（防禦減傷）' : '';
  Explore.skillOf = function (b) { return b && b.boss ? MSK42.plan(b) : null; };

  // 群體招打下去的時候，其他紀錄（中毒、反擊、誰倒下）排在合成的那一行後面
  const lg0 = MSK42.lg0 = Layers.below('Explore.log', 'v42skill', Explore);
  Layers.add('Explore.log', 'v42skill', function (text, cls) { if (MSK42.buf) { MSK42.buf.push([text, cls]); return; } return lg0.apply(this, arguments); }, Explore);

  // 主將這一下：要不要使出招式
  const em0 = Layers.below('Explore.enemyMain', 'v42skill', Explore);
  Layers.add('Explore.enemyMain', 'v42skill', function () {
    const r = run(), b = r && r.battle;
    if (!b || b.sk42 || !MSK42.of(b)) return em0.apply(this, arguments);
    let sk = null;
    if (b.boss) { if (b.charging && !b.stun) sk = MSK42.mk(MSK42.plan(b), true); }
    else if (!b.stun && (b.round || 1) >= 2 && !b.sk42cd && Math.random() < (b.elite ? MSK42.P_ELITE : MSK42.P_MOB)) sk = MSK42.mk(MSK42.of(b)[0], false);
    if (!b.boss) b.sk42cd = sk ? 1 : 0;   // 不會連著兩回合都用招
    b.sk42 = sk;
    try { return em0.apply(this, arguments); }
    finally { b.sk42 = null; if (!b.charging) b.sk42plan = null; }
  }, Explore);
  const eh0 = Layers.below('Explore.enemyHit', 'v42skill', Explore);
  Layers.add('Explore.enemyHit', 'v42skill', function (heavy, mul, i) {
    const r = run(), b = r && r.battle, sk = b && b.sk42;
    if (!sk || sk.busy) return eh0.apply(this, arguments);
    sk.busy = true;
    try {
      if (!sk.aoe) return eh0.apply(this, arguments);
      return MSK42.sweep(b, sk, (j) => eh0.call(this, heavy, mul, j), tail(b));
    } finally { sk.busy = false; sk.res = null; sk.target = null; }
  }, Explore);
  // 小兵：偶爾也用招
  const aa0 = Layers.below('Explore.addAttack', 'v42skill', Explore);
  Layers.add('Explore.addAttack', 'v42skill', function (a) {
    const r = run(), b = r && r.battle;
    if (!b || !a || a.stun || a.sk42 || !MSK42.of(a)) return aa0.apply(this, arguments);
    const use = (b.round || 1) >= 2 && !a.sk42cd && Math.random() < MSK42.P_ADD;
    a.sk42cd = use ? 1 : 0;
    if (!use) return aa0.apply(this, arguments);
    const sk = a.sk42 = MSK42.mk(MSK42.of(a)[0], false);
    try {
      if (!sk.aoe) return aa0.apply(this, arguments);
      // v200：群體招對每個人各叫一次原本的 addAttack，所以要不要改幫頭目在這裡只問一次，弱化也等整招打完才算用掉
      try {
        if (BOSS55.act(a, b)) return;
        return MSK42.sweep(a, sk, () => aa0.call(this, a), tail(b));
      } finally { Res65.spent(a); }
    } finally { a.sk42 = null; }
  }, Explore);
})();

;
// ===== [v44rebal.js] 角色平衡、冒險隊專長、主角親傳技能 =====
// ============================================================
//  v44：全角色定位平衡、冒險隊專長系統、全夥伴好感 90 主角親傳技能欄、
//       出門體力與菜單防呆提示
//  （載入順序：排在 index.html 最後，接在 v42skill / v43ui 之後）
// ============================================================

(function () {
  // ==========================================================
  //  一、全角色定位與技能強化（涵蓋掌廚/跑堂/掌櫃/採集/田園/冒險隊/戰鬥/表演/特殊）
  // ==========================================================
  function patchSkill(id, name, patch) {
    const d = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id];
    if (!d || !Array.isArray(d.skills)) return;
    const s = d.skills.find(x => x && x.name === name);
    if (s) Object.assign(s, patch);
  }

  // 1. 掌廚 & 踢館定位強化
  patchSkill('xueshou', '血煞護體', {
    biz: { job: 'cook', attr: { cook: 7 } },
    duelCook: { n: 12, cat: '炒菜' },
    desc: '掌勺時廚藝 +70；料理踢館做炒菜時評分 +12；全隊受到的傷害 -8%、比武時受到的傷害再 -10%',
  });
  patchSkill('tiangu', '甜言蜜語', {
    duelCook: { n: 14, cat: '甜品' },
    desc: '跑堂時口才 +100；料理踢館做甜品時評分 +14',
  });

  // 2. 跑堂 & 清掃 & 田園奇遇強化
  patchSkill('xiaoqi', '頂碗', {
    biz: { job: 'waiter', attr: { speed: 6 } },
    desc: '在台上頂碗、吞火，讓同一層的客人更有耐心；改派跑堂時身法 +60，端著盤子也走得很穩',
  });
  patchSkill('aniu', '扛把子', {
    biz: { job: 'cleaner', attr: { str: 6 }, gather: 0.3, mineOre: 1 },   // v170：mineOre＝在西嶺礦場採集時每種礦石 +1（inn-06 的 Mine170）
    delve: { loot: 0.25 },
    desc: '清掃時體魄 +60；外出採集帶回的食材 +30%，在西嶺礦場採集時每種礦石 +1；隨冒險隊出征時全隊搜刮 +25%',
  });
  patchSkill('laohuai', '老樹結果', {
    farmOddity: 0.04,
    delve: { loot: 0.15 },
    desc: '每次收成 +1；懂得看土，田園奇遇的機率大幅提升；隨冒險隊出征時搜刮 +15%',
  });
  patchSkill('qiushui', '撒網', {
    delve: { loot: 0.20 },
    desc: '外出採集帶回食材 +15%（魚蝦蟹再 +50%）；隨冒險隊出征時搜刮 +20%',
  });
  patchSkill('mo', '文曲星照', {
    intelBonus: true,
    desc: '站櫃檯時口才再 +60、全店經營經驗再 +8%；白墨顧櫃檯時，每月自動多探聽一層踢館情報',
  });

  // 3. 冒險隊 (Delve) 專屬隊長定位
  patchSkill('shan', '腳力', {
    delve: { odds: 0.12, costMul: 0.80 },
    desc: '移動消耗體力 -15%；老鏢師帶隊：冒險隊成功率 +12%、隊伍體力消耗 -20%',
  });
  patchSkill('shenyan', '捕快直覺', {
    delve: { odds: 0.08, curio: 0.08, moneyMul: 1.4 },
    desc: '遭到埋伏的機率減半、戰利品銅錢 ×1.5；帶隊巡山：冒險隊成功率 +8%、銅錢 ×1.4、找到古玩的機率提升',
  });
  patchSkill('hailao', '定海神樁', {
    delve: { odds: 0.08, loot: 0.30 },
    desc: '移動消耗體力 -12%、全隊會心率 +8%、比武時受到的傷害 -10%；船老大領航：冒險隊成功率 +8%、搜刮 +30%',
  });
  patchSkill('moyu', '獵人之眼', {
    delve: { odds: 0.08, loot: 0.25, expMul: 1.2 },
    desc: '打倒妖物後更容易掉食材、遭到埋伏的機率 -40%；山林開路：冒險隊成功率 +8%、搜刮 +25%、經驗 +20%',
  });
  patchSkill('tie', '礦脈直覺', {
    delve: { loot: 0.20, curio: 0.05 },
    desc: '挖到的石材 ×1.5，在西嶺礦場採集時每種礦石 +1～2；尋礦老手：冒險隊搜刮 +20%、找到古玩的機率提升',   // v170：礦場的礦石（biz.mineOre 寫在 skills.js）
  });

  // 4. 各類型戰鬥專攻差異化（破甲/必中/對海淵/對機關/表演增傷）
  patchSkill('tie', '破甲錘', {
    vs: { stone: 1.35, machine: 1.15 },   // v112：岩石、機關拆開
    desc: '攻擊 ×1.4，擊碎敵人的防禦；對岩石再 ×1.35、對機關再 ×1.15',
  });
  patchSkill('tie', '隕鐵開天錘', {
    vs: { stone: 1.35, machine: 1.15 },
    desc: '攻擊 ×1.9，擊碎敵人的防禦；對岩石再 ×1.35、對機關再 ×1.15',
  });
  patchSkill('xiefu', '蒸汽過載', {
    vs: { machine: 1.35, stone: 1.15 },   // v112：謝夫最懂機關
    desc: '攻擊 ×1.8，擊碎敵人的防禦；對機關再 ×1.35、對岩石再 ×1.15',
  });
  patchSkill('hailao', '左右開弓', {
    vs: { beast: 1.3, sprite: 1.2 },
    desc: '雙拳像划槳一樣停不下來：攻擊 ×2.0，必定命中；對野獸再 ×1.3、對精怪再 ×1.2',
  });
  patchSkill('hailao', '翻江倒海', {
    vs: { beast: 1.25, sprite: 1.2 },
    desc: '一拳掀起浪頭掃過全場：攻擊 ×1.35；對野獸再 ×1.25、對精怪再 ×1.2',
  });
  patchSkill('jiu', '狐火', {
    pierce: true,
    desc: '青丘真火，無視敵人的防禦：術法 ×2.4',
  });
  patchSkill('qing', '青嵐劍訣', {
    sure: true,
    desc: '攻擊 ×1.7，必定命中、必定會心（專門對付閃避率高的妖物）',
  });
  patchSkill('hongxiao', '劍器舞', {
    amt: 0.15,   // 出手加成看的是 amt（原本寫成 buff: 1.15，沒有被讀到）
    desc: '紅袖一甩，大家都來了精神：這場戰鬥全隊的傷害 +15%（每場一次）',
  });

  // ==========================================================
  //  二、冒險隊 (Delve) 與白墨情報、田園奇遇掛鉤
  // ==========================================================
  if (typeof Delve !== 'undefined') {
    const delveSum = (ids) => {
      const acc = { odds: 0, loot: 0, curio: 0, costMul: 1, moneyMul: 1, expMul: 1 };
      const all = [...ids, 'player']; // 主角被動也能支援冒險隊指揮！
      for (const id of all) {
        if (!G || !G.companions || !G.companions[id]) continue;
        for (const s of Skills.learned(id)) {
          if (!s.delve) continue;
          if (s.delve.odds) acc.odds += s.delve.odds;
          if (s.delve.loot) acc.loot += s.delve.loot;
          if (s.delve.curio) acc.curio += s.delve.curio;
          if (s.delve.costMul) acc.costMul = Math.min(acc.costMul, s.delve.costMul);
          if (s.delve.moneyMul) acc.moneyMul = Math.max(acc.moneyMul, s.delve.moneyMul);
          if (s.delve.expMul) acc.expMul = Math.max(acc.expMul, s.delve.expMul);
        }
      }
      return acc;
    };
    Delve.skillBonus = delveSum;

    const od0 = Layers.below('Delve.odds', 'v44rebal', Delve);
    Layers.add('Delve.odds', 'v44rebal', function (area, fi, ids) {
      const p0 = od0.apply(this, arguments);
      const b = delveSum(ids || []);
      return U.clamp(p0 + b.odds, 0.05, 0.98);
    }, Delve);

    const co0 = Layers.below('Delve.cost', 'v44rebal', Delve);
    Layers.add('Delve.cost', 'v44rebal', function (area, fi, ids) {
      const c = co0.call(this, area, fi);
      if (!ids || !ids.length) return c;
      return c - Math.round(c * (1 - delveSum(ids).costMul));   // v200：跟下面結算時退回體力的算法一樣，視窗寫的才不會差 1
    }, Delve);

    const rv0 = Layers.below('Delve.resolve', 'v44rebal', Delve);
    Layers.add('Delve.resolve', 'v44rebal', function (t) {
      const out = rv0.apply(this, arguments);
      if (!out || !t || !t.ids) return out;
      const b = delveSum(t.ids);
      const A = DUNGEONS[t.area], f = A && A.floors[t.fi];
      if (!f) return out;
      const extras = [];
      if (out.res !== 'fail' && b.loot > 0) {
        const extraGot = {};
        Delve.scavenge(f, Math.min(0.6, b.loot), 1, extraGot);
        const ks = Object.keys(extraGot);
        if (ks.length) extras.push('專長加碼：' + ks.map(k => k === '文' ? `${U.n(extraGot[k])} 文` : `${k}×${extraGot[k]}`).join('、'));
      }
      if (out.res === 'win' && b.curio > 0 && typeof AREA_CURIO !== 'undefined' && AREA_CURIO[t.area] && Math.random() < b.curio) {
        const cid = U.pick(AREA_CURIO[t.area]);
        extras.push(`順手找到古玩「${State.addCurio(cid)}」`);
      }
      if (out.res !== 'fail' && b.moneyMul > 1) {
        const bonusM = Math.round(U.randInt(40, 90) * lvPow(f.lv || 1) * (b.moneyMul - 1));
        if (bonusM > 0) { G.money += bonusM; extras.push(`額外賞金 ${U.n(bonusM)} 文`); }
      }
      if (out.res !== 'fail' && b.expMul > 1) {
        const bonusE = Math.round((8 + 5 * lvPow(f.lv || 1)) * 0.4 * (b.expMul - 1)), got = t.ids.filter((id) => G.companions[id]).map((id) => { const n = Math.round(bonusE * monExp(State.lv(id))); State.gainExp(id, n); return n; });   // 照每個人的等級乘（dungeon.js 的 MON_EXP）
        if (bonusE > 0 && got.length) { const a = Math.min(...got), z = Math.max(...got); extras.push(`額外經驗 +${a === z ? a : a + '～' + z}`); }
      }
      if (b.costMul < 1) {
        const refund = Math.round(co0.call(Delve, t.area, t.fi) * (1 - b.costMul));
        for (const id of t.ids) if (G.companions[id]) G.companions[id].stamina = Math.min(State.maxSta(id), G.companions[id].stamina + refund);
      }
      if (extras.length) out.text += `（${extras.join('；')}）`;
      return out;
    }, Delve);
  }

  // 白墨顧櫃檯時自動加一層踢館情報
  if (typeof Duel !== 'undefined' && Duel.intel) {
    const in0 = Layers.below('Duel.intel', 'v44rebal', Duel);
    Layers.add('Duel.intel', 'v44rebal', function () {
      let lv = in0.apply(this, arguments);
      if (G && G.companions) {
        const hasMoIntel = G.companions.mo && G.companions.mo.job === 'desk' && Skills.learned('mo').some(s => s.intelBonus);
        const hasPlayerIntel = Skills.learned('player').some(s => s.intelBonus);
        if (hasMoIntel || hasPlayerIntel) lv = Math.min(2, lv + 1);
      }
      return lv;
    }, Duel);
  }

  // ==========================================================
  //  三、主角技能欄大改版：每位夥伴好感 90 皆可學習 1 個專屬技能（32 位 + 拾光）
  // ==========================================================
  if (typeof PLAYER_SKILLS !== 'undefined') {
    const aff90 = (id) => SKQ.aff(id, 90);
    // 少掌櫃自學技能用的小工具
    const P44 = globalThis.P44 = {
      // 條件達成過一次就記住（踢館紀錄每年重算、事件旗標跨周目會清掉）
      latch(flag, test) {
        if (typeof G === 'undefined' || !G || !G.dungeon || !G.dungeon.flags) return false;
        if (G.dungeon.flags[flag]) return true;
        let ok = false; try { ok = !!test(); } catch (e) { ok = false; }
        if (ok) G.dungeon.flags[flag] = true;
        return ok;
      },
      duelWins() { if (typeof G === 'undefined' || !G || !G.duelResults) return 0; let n = 0; for (let m = 1; m <= 12; m++) if (G.duelResults[m] === 'win') n++; return n; },
      taughtN() { let n = 0; if (!G) return n; for (const k in PLAYER_SKILLS) { const s = PLAYER_SKILLS[k]; if (s && s.mate && !s.self) { try { if (Skills.pCan(k)) n++; } catch (e) { Dbg.err(e); } } } return n; },
      feastMul() { let n = 0; try { n = P44.taughtN(); } catch (e) { Dbg.err(e); } return Math.round((2 + 0.02 * n) * 100) / 100; },
    };
    // 全部 38 招（2 天生 + 3 自學 + 32 夥伴好感 90 + 1 隱藏夥伴拾光好感 90）
    const ALL_PSK = {
      // —— 天生基礎技能（Lv1 預設持有） ——
      camp:        { name: '野炊', kind: 'active', lv: 1, role: '特殊', type: 'heal', base: 14, k: 'cook', mul: 0.3, once: true, all: true, vfx: 'soup', desc: '就地煮一鍋熱湯，全隊回復生命（每場一次）' },
      biz:         { name: '生意經', kind: 'passive', lv: 1, role: '掌櫃', bizExp: { self: 0.5, all: 0.1 }, desc: '自己的經營經驗 +50%、全店 +10%' },

      // —— 少掌櫃自己的八招（不必靠誰教）——
      // 設計：倍率比親傳技能低一點，各有一個親傳技能沒有的用處；最後一招隨學到的親傳技能變強
      // 2026-12-30（作者：倍率不要差太多）：單體 1.2～2.35 → 2.0～2.2，群體 1.45（只剩一個敵人時 2.15～2.2）；戀人版在 story-06 LOVE_SKILL
      // 2027-01-02（作者：有奇效的單體技能倍率低一點，菜刀快斬 1.6～1.8）：當天先把帶奇效的九招都乘 0.85，作者再說「強勢的改就好，不太強勢的恢復」，用模擬器量過以後只留血煞魔焰掌 1.85（算上奇效抵得上普通招式 3 倍）和作者點名的菜刀快斬 1.7，其他七招恢復
      // 升級五招：Lv15、30、60、90、110（三主動、兩被動）；v149（2026-12-19 使用者要求）菜刀快斬從 10 級改成 15 級
      p_knife:     { name: '菜刀快斬', kind: 'active', lv: 15, role: '戰鬥', self: true, src: '升級', type: 'atk', mul: 1.7, interrupt: 0.5, cost: 6, vfx: 'slash',
        desc: '切菜練出來的快刀：攻擊 ×1.7；頭目蓄力時出刀，有機會把牠蓄的力打散' },
      p_eye:       { name: '掌櫃眼力', kind: 'passive', lv: 30, role: '特殊', self: true, src: '升級',
        fx: { crit: 0.06, money: 1.2 },
        desc: '櫃檯站久了，看人看貨都準：全隊會心率 +6%、戰利品銅錢 ×1.2' },
      p_fry:       { name: '猛火快炒', kind: 'active', lv: 60, role: '戰鬥', self: true, src: '升級', type: 'mag', mul: 2.0, cost: 5, vfx: 'wokfire',
        desc: '灶上的大火搬到陣前：術法 ×2.0，耗的真氣比別的招式少' },
      p_calm:      { name: '當家底氣', kind: 'passive', lv: 90, role: '冒險隊', self: true, src: '升級',
        fx: { potMore: 1 },
        desc: '當家久了，再亂也穩得住：每場戰鬥可以多用 1 次藥品' },
      p_feast:     { name: '百味歸一', kind: 'active', lv: 110, role: '戰鬥', self: true, src: '升級', type: 'mag', cost: 8, vfx: 'wokfire',
        get mul() { return P44.feastMul(); },
        get desc() { return `把學來的本事融成一招：術法 ×2.0，每學會一招夥伴親傳的技能再 +0.02（現在 ×${P44.feastMul().toFixed(2)}）`; } },
      // 主線「雲來舊事」讀到雲來子的手札
      p_plaque:    { name: '客似雲來', kind: 'passive', lv: 1, role: '掌櫃', self: true, src: '主線',
        req: () => P44.latch('pskPlaque', () => typeof Story !== 'undefined' && !!Story.f('sgCellar')), reqText: '主線「雲來舊事」途中',
        biz: { job: 'desk', attr: { charm: 4 } }, bizExp: { all: 0.08 },
        desc: '雲來子手札裡寫的待客之道：站櫃檯時口才 +40；全店經營經驗 +8%' },
      // 探索：狐林溪谷遇見隱士
      p_grill:     { name: '溪谷烤魚', kind: 'active', lv: 1, role: '特殊', self: true, src: '探索', type: 'heal', one: true, base: 26, k: 'cook', mul: 0.4, cost: 6, vfx: 'soup',
        req: () => P44.latch('pskGrill', () => !!(G.dungeon && G.dungeon.flags && G.dungeon.flags.ev_f_hermit)), reqText: '探索時遇見一位會烤魚的老人',
        desc: '照隱士的手法烤一條魚，讓一名隊友回復生命（一場可以用好幾次）' },
      // 事件：踢館贏三場（比武、料理都算）
      p_read:      { name: '見招拆招', kind: 'active', lv: 1, role: '戰鬥', self: true, src: '踢館', type: 'atk', mul: 2.0, sure: true, weak: 0.7, cost: 7, vfx: 'slash',
        req: () => P44.latch('pskRead', () => P44.duelWins() >= 3), reqText: '踢館贏 3 場',
        desc: '跟上門踢館的人過招學來的：攻擊 ×2.0，必定命中，敵人下一次出手的力道 -30%' },

      // —— 32 位夥伴好感 90 親傳技能（與角色定位緊密相扣） ——
      wokguard:    { name: '鐵鍋護身', kind: 'active', lv: 1, rk: 'aff', mate: 'lian', role: '戰鬥', type: 'guard', gW: [0.7, 0.65], gP: 0.5, cost: 4, vfx: 'wok',   // v101：減傷 40%/45% → 30%/35%，反擊改成一半的機會
        req: aff90('lian'), reqText: '阿蓮好感 90（阿蓮教你拿大鐵鍋擋招）',
        desc: '敵人蓄力時舉起大鐵鍋護在身前：受到的傷害 -30%（堅守 -35%），有時還能趁勢反擊' },
      qinglan:     { name: '青嵐劍訣', kind: 'active', lv: 1, rk: 'aff', mate: 'qing', role: '戰鬥', type: 'atk', mul: 2.0, crit: true, sure: true, cost: 7, vfx: 'slash',
        req: () => !!(G.dungeon.flags.qingSkill || aff90('qing')()), reqText: '蘇嵐好感 90（或蘇嵐離店時留下劍訣）',
        desc: '蘇嵐親授的清風劍路：攻擊 ×2.0，必定命中、必定會心' },
      thrift:      { name: '算盤妙算', kind: 'passive', lv: 1, rk: 'aff', mate: 'mo', role: '掌櫃',
        req: aff90('mo'), reqText: '白墨好感 90（白墨教你讀書人記帳的方法）',
        biz: { job: 'desk', attr: { charm: 8 } }, bizExp: { all: 0.12 }, intelBonus: true,
        desc: '站櫃檯時口才 +80；全店經營經驗 +12%；每月自動多探聽一層踢館情報' },
      ps_miao:     { name: '草木長青', kind: 'passive', lv: 1, rk: 'aff', mate: 'miao', role: '田園',
        req: aff90('miao'), reqText: '青苗好感 90（青苗教你怎麼聽草木說話）',
        biz: { farm: 0.25 }, fx: { herb: true }, farmOddity: 0.02,
        desc: '田園作物成長 +25%、奇遇機率提升；夜間探索採集的食材變多' },
      iron:        { name: '鐵布衫', kind: 'passive', lv: 1, rk: 'aff', mate: 'shan', role: '冒險隊',
        req: aff90('shan'), reqText: '鐵山好感 90（老鏢師教你走鏢人的硬功夫）',
        fx: { ward: { all: 0.9 } }, delve: { odds: 0.08, costMul: 0.85 },
        desc: '全隊受到的傷害 -10%；冒險隊成功率 +8%、體力消耗 -15%' },
      ps_jiu:      { name: '青丘狐火', kind: 'active', lv: 1, rk: 'aff', mate: 'jiu', role: '戰鬥', type: 'mag', mul: 2.2, pierce: true, cost: 8, vfx: 'foxfire',
        req: aff90('jiu'), reqText: '胡九娘好感 90（九娘教你用青丘真火）',
        desc: '點起一簇青色狐火，能燒穿硬甲：術法 ×2.2，無視敵人的防禦' },
      // v130（2026-12-17 使用者要求）：原本是開山破甲錘（單體物理、擊碎防禦，跟血手廚魔教的血煞魔焰掌重複），換成冶煉的本事；id 不變，舊存檔學會的照舊算學會
      hammer:      { name: '姜家鍛法', kind: 'passive', lv: 1, rk: 'aff', mate: 'tie', role: '特殊', forge: 6, always: true,   // v149：always＝學會就有用，不能放進技能格（Skills.isAlways）
        // 遊戲裡的條件是姜鐵兒的心意事件（好感 100，story-06 的 Teach45 換掉 req 和 reqText）；aff90 只留給改版前的舊存檔，括號裡那句是那一晚的旁白
        req: aff90('tie'), reqText: '姜鐵兒的心意事件（鐵兒把家傳的打鐵手法教給了你）',
        desc: '姜家傳下來的打鐵手法。少掌櫃當冶煉師時，成功率 +6%；一錘一錘打的時候，絕活換成「姜家鍛法」。' },
      charm:       { name: '五雷定身符', kind: 'active', lv: 1, rk: 'aff', mate: 'xuan', role: '戰鬥', type: 'mag', mul: 2.0, vs: { undead: 1.25, ghost: 1.25 }, stun: true, stunP: 0.5, bossStun: 0.3, stunText: '被五雷符定在原地', stunFail: '震開了符咒', cost: 11, vfx: 'talisman',
        req: aff90('xuan'), reqText: '玄塵好感 90（小道士教你畫鎮邪定身符）',
        desc: '術法 ×2.0（對殭屍鬼魅再 ×1.25），有機會讓敵人下回合無法行動' },
      ps_jinling:  { name: '金鼎刀法', kind: 'passive', lv: 1, rk: 'aff', mate: 'jinling', role: '掌廚',
        req: aff90('jinling'), reqText: '金鈴好感 90（金鈴把自己的刀工全部教給你）',
        biz: { job: 'cook', attr: { cook: 8, speed: 4 } }, duelCook: { n: 12 },
        desc: '掌勺時廚藝 +80、身法 +40；料理踢館掌勺評分 +12' },
      fortune:     { name: '捕快慧眼', kind: 'passive', lv: 1, rk: 'aff', mate: 'shenyan', role: '特殊',
        req: aff90('shenyan'), reqText: '沈硯好感 90（沈硯教你查案看人的本事）',
        fx: { money: 1.4, treasure: 1.25, ambush: 0.5 }, delve: { curio: 0.05 },
        desc: '戰利品銅錢 ×1.4、找到寶物的機率 ×1.25、遭到埋伏的機率減半；冒險隊找到古玩的機率提升' },
      ps_ruyan:    { name: '驚堂說書', kind: 'passive', lv: 1, rk: 'aff', mate: 'ruyan', role: '表演',
        req: aff90('ruyan'), reqText: '柳如煙好感 90（如煙教你說書留客的方法）',
        biz: { job: 'desk', attr: { charm: 7 } }, bizExp: { all: 0.08 }, showBill: 0.05,
        desc: '站櫃檯時口才 +70；全店經營經驗 +8%；營業時菜錢額外 +5%' },
      wokfire:     { name: '駝鈴烈火炒', kind: 'active', lv: 1, rk: 'aff', mate: 'aishan', role: '戰鬥', type: 'mag', mul: 1.45, converge: 2.2, convTxt: '熱油全潑在同一個敵人身上', aoe: true, cost: 8, vfx: 'wokfire',
        req: aff90('aishan'), reqText: '艾山好感 90（艾山教你大漠猛火翻鍋的手法）',
        desc: '熱油大火掃過全場：術法 ×1.45，打中所有敵人；只剩一個敵人時 ×2.2' },
      yansword:    { name: '劍氣縱橫', kind: 'active', lv: 1, rk: 'aff', mate: 'yan', role: '戰鬥', type: 'atk', mul: 1.45, converge: 2.15, aoe: true, qi: true, cost: 8, vfx: 'swords',
        req: () => !!(aff90('yan')() || (G.family && G.family.yan)), reqText: '劍無歸好感 90（或拜劍無歸為師）',
        desc: '劍無歸親傳的劍氣：攻擊 ×1.45，掃過所有敵人（單敵時 ×2.15）；必定命中，不會被反震' },
      ps_xiefu:    { name: '偃甲火候', kind: 'passive', lv: 1, rk: 'aff', mate: 'xiefu', role: '掌廚',
        req: aff90('xiefu'), reqText: '謝夫好感 90（謝夫把機關控火的秘訣刻進玉簡給你）',
        biz: { job: 'cook', attr: { cook: 10, speed: 6 } }, delve: { loot: 0.20 },
        desc: '掌勺時廚藝 +100、身法 +60；冒險隊搜刮與礦產收穫 +20%' },
      ring:        { name: '無雙戰意', kind: 'passive', lv: 1, rk: 'aff', mate: 'lubu', role: '跑堂',
        req: aff90('lubu'), reqText: '呂布好感 90（溫侯看你順眼，把他的戰意和步法傳給你）',
        biz: { job: 'waiter', attr: { speed: 9 } }, fx: { duelDmg: 1.18, crit: 0.08 },
        desc: '跑堂時身法 +90；比武時全隊傷害 +18%；全隊會心率 +8%' },
      ps_yaoguang: { name: '星輝垂護', kind: 'passive', lv: 1, rk: 'aff', mate: 'yaoguang', role: '戰鬥',
        req: aff90('yaoguang'), reqText: '瑤光好感 90（瑤光用星光替你護身）',
        fx: { ward: { all: 0.88 } }, expMul: 1.15,
        desc: '全隊受到的傷害 -12%；夜間探索得到的經驗 +15%' },
      ps_baizhi:   { name: '杏林妙手', kind: 'passive', lv: 1, rk: 'aff', mate: 'baizhi', role: '田園',
        req: aff90('baizhi'), reqText: '白芷好感 90（白芷教你認草煉藥的功夫）',
        fx: { potion: 1.35, snack: 8 }, biz: { herbGrow: 0.30 },
        desc: '藥品回復量 +35%、每場戰鬥後全隊回復 4% 生命；田園藥材成長 +30%' },
      sharp:       { name: '獵鷹眼力', kind: 'passive', lv: 1, rk: 'aff', mate: 'moyu', role: '採集',
        req: aff90('moyu'), reqText: '墨羽好感 90（墨羽教你怎麼認腳印、看破綻）',
        fx: { crit: 0.14 }, biz: { gather: 0.20 }, delve: { loot: 0.20 },
        desc: '全隊會心率 +14%；外出採集和冒險隊帶回的食材 +20%' },
      walker:      { name: '鐵肩挑山', kind: 'passive', lv: 1, rk: 'aff', mate: 'aniu', role: '採集',
        req: aff90('aniu'), reqText: '阿牛好感 90（阿牛教你怎麼挑擔走山路比較省力）',
        fx: { moveLess: 0.85 }, biz: { job: 'cleaner', attr: { str: 6 }, gather: 0.25 }, delve: { loot: 0.20 },
        desc: '移動消耗體力 -15%；清掃時體魄 +60；外出採集帶回的食材 +25%、冒險隊搜刮 +20%' },
      ps_sunpo:    { name: '老茶醒神', kind: 'passive', lv: 1, rk: 'aff', mate: 'sunpo', role: '田園',
        req: aff90('sunpo'), reqText: '孫婆婆好感 90（婆婆把四十年的炒茶功夫教給你）',
        biz: { teaExtra: 1, herbExtra: 1 }, bizExp: { all: 0.10 }, duelCook: { n: 15, cat: '茶酒' },
        desc: '田園茶葉和藥材每次收成 +1；料理踢館做茶酒時評分 +15；全店經營經驗 +10%' },
      ps_haire:    { name: '潮聲長明', kind: 'active', lv: 1, rk: 'aff', mate: 'haire', role: '表演', type: 'heal', base: 26, k: 'charm', mul: 0.45, once: true, all: true, vfx: 'wave',
        req: aff90('haire'), reqText: '海若好感 90（海若教你一段安神的漁歌）',
        desc: '唱一段東海的漁歌，讓大家忘了傷痛和疲累：全隊回復大量生命（每場一次）' },
      ps_mohui:    { name: '鏡照破綻', kind: 'active', lv: 1, rk: 'aff', mate: 'mohui', role: '戰鬥', type: 'mag', mul: 2.15, sure: true, pierce: true, cost: 7, vfx: 'mirror',
        req: aff90('mohui'), reqText: '莫回好感 90（莫回教你從鏡子裡看出真假）',
        desc: '照出對手的破綻：術法 ×2.15，必定命中，無視敵人的防禦' },
      ps_tiangu:   { name: '蜜語迎客', kind: 'passive', lv: 1, rk: 'aff', mate: 'tiangu', role: '跑堂',
        req: aff90('tiangu'), reqText: '甜姑好感 90（甜姑教你怎麼逗客人開心）',
        biz: { job: 'waiter', attr: { charm: 8, speed: 5 } }, duelCook: { n: 12, cat: '甜品' },
        desc: '跑堂時口才 +80、身法 +50；料理踢館做甜品時評分 +12' },
      ps_hailao:   { name: '破浪豪拳', kind: 'active', lv: 1, rk: 'aff', mate: 'hailao', role: '戰鬥', type: 'atk', mul: 2.1, sure: true, vs: { beast: 1.35, sprite: 1.2 }, cost: 7, vfx: 'fist',
        req: aff90('hailao'), reqText: '海老大好感 90（船老大教你站穩馬步、打出重拳的方法）',
        desc: '一記破浪重拳打在要害上：攻擊 ×2.1，必定命中（對野獸再 ×1.35、精靈水妖再 ×1.2）' },
      ps_zhongwan: { name: '止水鐘意', kind: 'active', lv: 1, rk: 'aff', mate: 'zhongwan', role: '戰鬥', type: 'mag', mul: 2.0, stun: true, stunP: 0.8, bossStun: 0.85, stunText: '被鐘聲震住身形', stunFail: '硬扛住了鐘聲', cost: 10, vfx: 'bell',
        req: aff90('zhongwan'), reqText: '鍾晚好感 90（鍾晚教你敲出讓時間停住的一聲鐘）',
        desc: '鐘聲的餘韻把敵人定住：術法 ×2.0，敵人常常下回合無法行動（對頭目也容易生效）' },
      ps_guqu:     { name: '九霄破陣曲', kind: 'active', lv: 1, rk: 'aff', mate: 'guqu', role: '表演', type: 'buff', amt: 0.20, once: true, cost: 5, vfx: 'aura',
        req: aff90('guqu'), reqText: '顧曲好感 90（顧曲教你用曲子鼓舞大家）',
        desc: '琴聲激昂，像千軍萬馬在跑：這場戰鬥全隊的傷害 +20%（每場一次）' },
      ps_hongxiao: { name: '紅袖添香', kind: 'passive', lv: 1, rk: 'aff', mate: 'hongxiao', role: '表演',
        req: aff90('hongxiao'), reqText: '紅綃好感 90（紅綃教你登台帶動氣氛的訣竅）',
        showTip: 0.10, fx: { crit: 0.08 },
        desc: '營業時全店小費 +10%；全隊會心率 +8%' },
      ps_xiaoqi:   { name: '飛碗雜耍', kind: 'passive', lv: 1, rk: 'aff', mate: 'xiaoqi', role: '跑堂',
        req: aff90('xiaoqi'), reqText: '陸小七好感 90（小七教你閃身接盤的靈巧步法）',
        biz: { job: 'waiter', attr: { speed: 7 } }, fx: { moveLess: 0.90 }, dodgeBonus: 0.06,
        desc: '跑堂時身法 +70；全隊戰鬥閃避率 +6%；移動消耗體力 -10%' },
      ps_qiushui:  { name: '撒網尋鮮', kind: 'passive', lv: 1, rk: 'aff', mate: 'qiushui', role: '採集',
        req: aff90('qiushui'), reqText: '秋水好感 90（秋水教你看水色、撒漁網的方法）',
        biz: { fishy: 0.4, safe: 1 }, delve: { loot: 0.20 },
        desc: '外出採集的魚蝦蟹 +40%，不會受傷；冒險隊搜刮 +20%' },
      ps_laohuai:  { name: '老農識土', kind: 'passive', lv: 1, rk: 'aff', mate: 'laohuai', role: '田園',
        req: aff90('laohuai'), reqText: '槐伯好感 90（槐伯把幾十年種田看土的經驗教給你）',
        biz: { yieldExtra: 1 }, farmOddity: 0.04,
        desc: '田園每次收成 +1；田園奇遇的機率加倍（更容易翻出古玩和藏寶圖）' },
      rouse:       { name: '醒神禪湯', kind: 'active', lv: 1, rk: 'aff', mate: 'huiming', role: '戰鬥', type: 'revive', pct: 0.7, pctFix: true, once: true, cost: 4, vfx: 'soup',
        req: aff90('huiming'), reqText: '慧明禪師好感 90（禪師把醒神禪湯的方子傳給你）',
        desc: '扶起倒下的隊友，灌一碗醒神禪湯，生命回到七成（每場一次）' },
      thunder:     { name: '血煞魔焰掌', kind: 'active', lv: 1, rk: 'aff', mate: 'xueshou', role: '戰鬥', type: 'atk', mul: 1.85, broken: true, duelMul: 1.25, cost: 8, vfx: 'crimson',
        req: aff90('xueshou'), reqText: '血手廚魔好感 90（廚魔看你火候夠了，教你一記赤焰掌）',
        desc: '手掌帶著紅麴的烈焰，震碎護甲：攻擊 ×1.85，擊碎敵人的防禦（比武時再 ×1.25）' },
      ps_shiguang: { name: '拾光同行', kind: 'passive', lv: 1, rk: 'aff', mate: 'shiguang', role: '特殊', hidden: true,
        req: aff90('shiguang'), reqText: '拾光好感 90（沙漏之外的默契）',
        fx: { ward: { all: 0.90 } }, duelCook: { n: 10 }, bizExp: { all: 0.15 },
        desc: '全隊受到的傷害 -10%；料理踢館掌勺評分 +10；全店經營經驗 +15%' },
    };

    // 這一版以前的存檔：當時照舊規則已經學會的技能繼續能用（新開的遊戲不適用）
    const OLD44 = {
      wokguard: (g, lv) => lv >= 16, walker: (g, lv) => lv >= 16, thrift: (g, lv) => lv >= 27, sharp: (g, lv) => lv >= 32,
      iron: (g, lv) => lv >= 42, thunder: (g, lv) => lv >= 47, fortune: (g, lv) => lv >= 53, wokfire: (g, lv) => lv >= 68,
      charm: (g, lv) => lv >= 22 && !!(g.companions.xuan && g.companions.xuan.bonds >= 1),
      hammer: (g, lv) => lv >= 27 && !!(g.companions.tie && g.companions.tie.bonds >= 1),
      qinglan: (g) => !!((g.dungeon && g.dungeon.flags && g.dungeon.flags.qingSkill) || (g.companions.qing && g.companions.qing.bonds >= 3)),
      ring: () => { try { return Skills.arenaWins() >= 1; } catch (e) { return false; } },
    };
    const keep44 = (k) => {
      if (typeof G === 'undefined' || !G || !G.companions || !G.companions.player) return false;
      if (!G.v44) {
        const lv = G.companions.player.lv || 1, L = [];
        for (const o in OLD44) { try { if (OLD44[o](G, lv)) L.push(o); } catch (e) { Dbg.err(e); } }
        G.pskKeep = L; G.v44 = 1;
      }
      return !!(G.pskKeep && G.pskKeep.includes(k));
    };
    if (typeof State !== 'undefined' && State.newGame) {
      const ng44 = Layers.below('State.newGame', 'v44rebal', State);
      Layers.add('State.newGame', 'v44rebal', function () { const g = ng44.apply(this, arguments); if (g) g.v44 = 1; return g; }, State);
    }
    for (const k in ALL_PSK) {
      if (OLD44[k] && ALL_PSK[k].req) { const rq = ALL_PSK[k].req; ALL_PSK[k].req = () => keep44(k) || !!rq(); }
      PLAYER_SKILLS[k] = ALL_PSK[k];
      if (typeof HP42 !== 'undefined' && HP42.markHeal) HP42.markHeal(PLAYER_SKILLS[k]);
    }
    if (typeof PLAYER_FREE_AUTO !== 'undefined') {
      PLAYER_FREE_AUTO.length = 0;
      PLAYER_FREE_AUTO.push('rouse', 'iron', 'ps_yaoguang', 'wokguard', 'p_calm', 'sharp', 'ps_baizhi', 'p_eye', 'walker', 'fortune', 'thrift', 'ring', 'ps_jinling', 'p_feast', 'p_fry', 'p_knife', 'p_read', 'p_grill', 'p_plaque');
    }
  }

  // 讓主角新被動效果真實掛鉤到各系統（閃避、探索經驗、田園奇遇、營業菜錢/小費、採集、收成）
  if (typeof Explore !== 'undefined') {
    if (Explore.dodgeOf) {
      const dg0 = Layers.below('Explore.dodgeOf', 'v44rebal', Explore);
      Layers.add('Explore.dodgeOf', 'v44rebal', function () {
        let v = dg0.apply(this, arguments);
        if (G && G.companions && G.companions.player) {
          for (const s of Skills.learned('player')) if (s.dodgeBonus) v += s.dodgeBonus;
        }
        return v;
      }, Explore);
    }
    if (Explore.giveExp) {
      const ge0 = Layers.below('Explore.giveExp', 'v44rebal', Explore);
      Layers.add('Explore.giveExp', 'v44rebal', function (n) {
        const a = [].slice.call(arguments);
        if (n > 0 && G && G.companions && G.companions.player) {
          let mul = 1;
          for (const s of Skills.learned('player')) if (s.expMul) mul = Math.max(mul, s.expMul);
          if (mul > 1) a[0] = Math.round(n * mul);
        }
        return ge0.apply(this, a);
      }, Explore);
    }
  }

  if (typeof Sim !== 'undefined' && Sim.init) {
    const si0 = Layers.below('Sim.init', 'v44rebal', Sim);
    Layers.add('Sim.init', 'v44rebal', function () {
      const out = si0.apply(this, arguments);
      if (G && G.companions && G.companions.player) {
        for (const s of Skills.learned('player')) {
          if (s.showBill) { this.showBill1 = (this.showBill1 || 0) + s.showBill; this.showBill2 = (this.showBill2 || 0) + s.showBill; }
          if (s.showTip) { this.perfTip1 = (this.perfTip1 || 0) + s.showTip; this.perfTip2 = (this.perfTip2 || 0) + s.showTip; }
        }
      }
      return out;
    }, Sim);
  }

  // 田園收成：支援主角與槐伯的額外收成與奇遇機率
  if (typeof State !== 'undefined' && State.harvest) {
    const hv0 = Layers.below('State.harvest', 'v44rebal', State);
    Layers.add('State.harvest', 'v44rebal', function (idx) {
      const plot = G && G.farm && G.farm[idx];
      const crop = plot && plot.crop && CROPS[plot.crop];
      const out = hv0.apply(this, arguments);
      if (!out || !crop) return out;
      let extra = 0;
      for (const s of Skills.learned('player')) {
        if (s.biz && s.biz.yieldExtra) extra += s.biz.yieldExtra;
        if (s.biz && s.biz.teaExtra && crop.item === 'tea') extra += s.biz.teaExtra;
        if (s.biz && s.biz.herbExtra && crop.herb) extra += s.biz.herbExtra;
      }
      if (extra > 0 && crop.item) {
        G.stock[crop.item] = (G.stock[crop.item] || 0) + extra;
      }
      // 額外田園奇遇判定（槐伯 / 主角老農識土 / 草木長青）
      if (typeof Oddity !== 'undefined' && Oddity.find && !String(out).includes('奇遇')) {
        let pOdd = 0;
        for (const id of State.joined()) {
          if (!State.available(id)) continue;
          for (const s of Skills.learned(id)) if (s.farmOddity) pOdd += s.farmOddity;
        }
        if (pOdd > 0 && Math.random() < Math.min(0.18, pOdd)) {
          return `${out}　✦ 奇遇：${Oddity.find()}`;
        }
      }
      return out;
    }, State);
  }

  // 好感跨過 90 時自動檢查並通知主角習得該夥伴的親傳技能
  if (typeof Skills !== 'undefined' && Skills.sweep) {
    const sw0 = Layers.below('Skills.sweep', 'v44rebal', Skills);
    Layers.add('Skills.sweep', 'v44rebal', function () {
      const out = sw0.apply(this, arguments);
      try {
        if (G && typeof PLAYER_SKILLS !== 'undefined') {
          const first44 = !G.pskillSeen;   // 舊存檔第一次進來：已經會的不必再通知一輪
          G.pskillSeen = G.pskillSeen || {};
          for (const k in PLAYER_SKILLS) {
            if (k === 'camp' || k === 'biz') continue;
            if (Skills.pCan(k) && !G.pskillSeen[k]) {
              G.pskillSeen[k] = true;
              if (first44) continue;
              const s = PLAYER_SKILLS[k];
              out.push({ id: 'player', s });
              Fanfare.skill('player', s);   // v157：總結寫了就跳卡片
              if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) {
                const who = s.mate && COMPANIONS[s.mate] ? `（${COMPANIONS[s.mate].name}親傳）` : '';
                Journal.add('✨', `${State.name('player')}領悟新技能「${s.name}」${who}`);
              }
            }
          }
        }
      } catch (e) { Dbg.err(e); }
      return out;
    }, Skills);
  }

  // ==========================================================
  //  四、防呆提示與介面升級（33 招主角技能欄 + 低體力警示 + 單灶台快手菜提示）
  // ==========================================================
  if (typeof Explore !== 'undefined') {
    // 非無頭模式下，主角體力歸零時阻止誤入祕境
    const bg0 = Layers.below('Explore.begin', 'v44rebal', Explore);
    Layers.add('Explore.begin', 'v44rebal', function (areaId, mates, to) {
      if (!Explore.headless && G && G.companions && G.companions.player && G.companions.player.stamina <= 0) {
        if (typeof UI !== 'undefined' && UI.toast) UI.toast('少掌櫃的體力已經用完，先休息一晚再出門。', 'bad');
        return false;
      }
      return bg0.apply(this, arguments);
    }, Explore);
  }

  if (typeof window !== 'undefined') Boot.onLoad(() => setTimeout(() => {
    if (typeof UI === 'undefined') return;

    // 1. 升級主角技能欄 UI（支援分類篩選 + 顯示全部夥伴好感 90 學習進度 + 頭像 + 定位標籤）
    UI._pskTab = UI._pskTab || 'learned';
    UI.playerSkills = function () {
      const eq = Skills.playerEquip();
      let tab = UI._pskTab || 'learned';
      if (tab === 'all' || tab === 'locked') tab = 'learned';
      const slotName = (k) => eq[0] === k ? '主動格' : eq[1] === k ? '被動格' : eq[2] === k ? '自選格' : '';
      const allKeys = Object.keys(PLAYER_SKILLS).filter(k => {
        const s = PLAYER_SKILLS[k];
        if (!s) return false;
        // v75：只列已經練成的招式，還沒練成的（自己練的、夥伴傳授的）都不顯示
        return Skills.pCan(k);
      });
      const learnedCount = allKeys.filter(k => Skills.pCan(k)).length;
      // v149：學會就有用的技能（Skills.isAlways）不放進格子，下面另外列一排
      const always = allKeys.filter(k => Skills.isAlways(k));
      const shown = allKeys.filter(k => {
        const s = PLAYER_SKILLS[k], can = Skills.pCan(k);
        if (Skills.isAlways(k)) return false;
        if (tab === 'learned') return can;
        if (tab === 'active') return can && s.kind === 'active';
        if (tab === 'passive') return can && s.kind === 'passive';
        return true;
      });

      const card = (k) => {
        const s = PLAYER_SKILLS[k], on = eq.includes(k), can = Skills.pCan(k);
        const mate = s.mate && COMPANIONS[s.mate] ? COMPANIONS[s.mate] : null;
        const mc = s.mate && G.companions ? G.companions[s.mate] : null;
        const pic = s.mate && typeof LOOKS !== 'undefined' && LOOKS[s.mate] && typeof portraitURL === 'function'
          ? `<img class="pt small" src="${portraitURL(LOOKS[s.mate], 2)}" alt="">` : '';
        const affNote = !can && mate
          ? (mc ? `${mate.name}的心意事件（好感 ${Math.floor(mc.aff || 0)}/100）` : `先認識${mate.name}，再等到對方的心意事件`)
          : (!can ? Skills.reqText(s) : '');
        const kindBtn = can && eq[s.kind === 'active' ? 0 : 1] !== k ? `<button class="job" data-act="pskillSet" data-id="${k}">放進${s.kind === 'active' ? '主動' : '被動'}格</button>` : '';
        const freeBtn = can && eq[0] !== k && eq[1] !== k && eq[2] !== k ? `<button class="job" data-act="pskillSet" data-id="${k}" data-slot="free">放進自選格</button>` : '';
        const roleTag = s.role ? `<span class="chip psk44-role">${s.role}</span>` : '';
        const mateTag = mate ? `<span class="psk44-mate">${mate.name}親傳</span>${typeof Love45 !== 'undefined' && s.love45 && Love45.on(s) ? '<span class="psk44-mate psk45-love">戀人</span>' : ''}` : `<span class="psk44-mate">${s.self ? (s.src || '自學') : '天生'}</span>`;
        return `<div class="chef-card pskill psk44-card ${on ? 'on' : ''} ${can ? '' : 'lock'}">
          ${pic}<div><b>${typeof SKI47 !== 'undefined' ? SKI47.img(s, 'player', 28, 'ski47-card') : (s.kind === 'active' ? '⚔' : '◆')} ${s.name}</b>${roleTag}${mateTag}${can && typeof Soul !== 'undefined' ? Soul.badge('player', s) : ''}${on ? `<span class="chip g">${slotName(k)}</span>` : can ? '' : '<span class="chip">🔒</span>'}
          <div class="sub">${s.desc}</div>${affNote ? `<div class="sub red">需要：${affNote}</div>` : ''}<div class="psk-btns">${kindBtn}${freeBtn}${can && typeof Soul !== 'undefined' ? Soul.btn('player', s) : ''}</div></div></div>`;
      };

      // v149：學會就有用的技能：沒有「放進格子」的按鈕，標成「常駐」
      const alwaysCard = (k) => {
        const s = PLAYER_SKILLS[k], mate = s.mate && COMPANIONS[s.mate] ? COMPANIONS[s.mate] : null;
        const pic = s.mate && typeof LOOKS !== 'undefined' && LOOKS[s.mate] && typeof portraitURL === 'function' ? `<img class="pt small" src="${portraitURL(LOOKS[s.mate], 2)}" alt="">` : '';
        const mateTag = mate ? `<span class="psk44-mate">${mate.name}親傳</span>${typeof Love45 !== 'undefined' && s.love45 && Love45.on(s) ? '<span class="psk44-mate psk45-love">戀人</span>' : ''}` : `<span class="psk44-mate">${s.self ? (s.src || '自學') : '天生'}</span>`;
        return `<div class="chef-card pskill psk44-card psk149-always">
          ${pic}<div><b>${typeof SKI47 !== 'undefined' ? SKI47.img(s, 'player', 28, 'ski47-card') : '◆'} ${s.name}</b>${s.role ? `<span class="chip psk44-role">${s.role}</span>` : ''}${mateTag}<span class="chip psk149-on">常駐</span>
          <div class="sub">${s.desc}</div></div></div>`;
      };
      const alwaysHTML = always.length && tab !== 'active'
        ? `<h3 class="psk149-h">學會就有用 <small>不用放進技能格</small></h3><div class="chef-list psk44-grid">${always.map(alwaysCard).join('')}</div>` : '';
      const slot = (k, label) => `<div class="psk-slot"><small>${label}</small><b>${k && PLAYER_SKILLS[k] ? (typeof SKI47 !== 'undefined' ? SKI47.img(PLAYER_SKILLS[k], 'player', 22) + ' ' : '') + PLAYER_SKILLS[k].name : '（空）'}</b></div>`;
      const tabs = [
        ['learned', `已學會（${learnedCount}）`],
        ['active', '主動技'],
        ['passive', '被動技'],
      ].map(([id, label]) => `<button class="fchip ${tab === id ? 'on' : ''}" data-act="pskTab44" data-tab="${id}">${label}</button>`).join('');

      UI.modal(`<h2>少掌櫃的技能 <small>已領悟 ${learnedCount} 招</small></h2>
        <div class="psk-slots">${slot(eq[0], '主動格')}${slot(eq[1], '被動格')}${slot(eq[2], '自選格')}</div>
        ${typeof SKI47 !== 'undefined' ? SKI47.legendHTML() : ''}<div class="psk44-tabs">${tabs}</div>
        <div class="chef-list psk44-grid">${shown.length ? shown.map(card).join('') : '<p class="hint">這個分類暫時沒有技能。</p>'}</div>${alwaysHTML}`,
        UI._pskBack ? [{ text: UI._pskBack.label || '返回出門準備', cls: 'primary', fn: UI._pskBack }] : [{ text: '關閉' }], { wide: true, cls: 'psk44-modal' });
    };

    UI.onAct('pskTab44', function (a, ds, _el, next) {
      if (a === 'pskTab44') { UI._pskTab = (ds && ds.tab) || 'learned'; UI.playerSkills(); return; }
      return next();
    }, 'v44rebal.js');

    // 2. 出門準備介面：主角低體力醒目警示（防止 1 HP 陷阱）
    if (typeof Explore !== 'undefined' && Explore.openMates) {
      const om0 = Layers.below('Explore.openMates', 'v44rebal', Explore);
      Layers.add('Explore.openMates', 'v44rebal', function () {
        const m0 = UI.modal;
        UI.modal = function (html) {
          const args = [].slice.call(arguments);
          try {
            const p = G && G.companions && G.companions.player;
            if (p && typeof html === 'string') {
              const max = State.maxSta('player') || 100, pct = p.stamina / max;
              if (pct < 0.35) {
                const warn = p.stamina <= 0
                  ? '<div class="warn44 bad">少掌櫃的體力已經用完，今晚不能出門。先休息一晚再去。</div>'
                  : `<div class="warn44">少掌櫃的體力偏低（${Math.round(p.stamina)}/${Math.round(max)}），出門後記得先吃隨身菜或補藥。</div>`;
                args[0] = html.includes('</h2>') ? html.replace('</h2>', () => '</h2>' + warn) : warn + html;   // v217：寫在標題下面，原本在最上面，會被右上角的 × 蓋住
              }
            }
          } catch (e) { Dbg.err(e); }
          return m0.apply(UI, args);
        };
        try { return om0.apply(this, arguments); } finally { UI.modal = m0; }
      }, Explore);
    }

    // 2b. 探索畫面：這一層還剩什麼，用文字寫在「留在此地探索」上面（畫布左上角的小圖示照舊）
    if (typeof Explore !== 'undefined' && Explore.render) {
      const rd44 = Layers.below('Explore.render', 'v44rebal', Explore);
      Layers.add('Explore.render', 'v44rebal', function () {
        const out = rd44.apply(this, arguments);
        try {
          const r = Explore.run, f = r && !r.over && r.fi >= 0 && Explore.floorDef(r);
          const P = document.querySelector('#panel .ex-panel');
          if (f && P && !r.battle && !r.encounter && !r.area.town && !f.lair39 && f.nodes && !P.querySelector('.ex44-left')) {
            const btn = P.querySelector('.ex-btn[data-op="explore"]'), box = btn && btn.closest('.ex-acts');
            if (box) {
              const left = Math.max(0, f.nodes - r.nodes);
              const sp = f.special ? Object.keys(f.special).map(Number).some(k => k > r.nodes) : false;
              const y = Explore.yieldNow(r), lv = y >= 0.8 ? 4 : y >= 0.55 ? 3 : y >= 0.35 ? 2 : y >= 0.2 ? 1 : 0;
              const el = document.createElement('div'); el.className = 'ex44-left';
              el.innerHTML = `<span class="e44-a ${left ? 'on' : ''}">${left ? `還有 <b>${left}</b> 處沒探過` : Path109.lost(r) ? '還沒找到路' : '這一層都探過了'}</span>`
                + (sp ? '<span class="e44-sp">有特別的地點</span>' : '')
                + `<span class="e44-y y${lv}">資源<b>${Explore.yieldText(y)}</b></span>`;
              box.insertBefore(el, box.firstChild);   // 放在按鈕那一組裡：手機版按鈕會被排到最上面，這行跟著走
            }
          }
        } catch (e) { Dbg.err(e); }
        return out;
      }, Explore);
    }

    // 3. NG+ Lv1-2 菜單防呆提示（避免開局放 40 分鐘五星菜導致客人跑光）
    if (UI.tabMenu) {
      const tm0 = Layers.below('UI.tabMenu', 'v44rebal', UI);
      Layers.add('UI.tabMenu', 'v44rebal', function () {
        let h = tm0.apply(this, arguments);
        try {
          if (G && G.innLevel <= 2 && (G.menu || []).some(id => RECIPE[id] && (RECIPE[id].time || 15) >= 28)) {
            h = '<div class="warn44 tip">客棧的灶台還不多，菜單上有很花時間的大菜，客人容易等不及。可以搭配幾道快手菜。</div>' + h;
          }
        } catch (e) { Dbg.err(e); }
        return h;
      }, UI);
    }
  }, 20));
})();

;
// ===== [v48hp.js] 戰鬥生命和體力分開，回家算疲勞 =====
// ============================================================
//  v48：戰鬥體力和體力分開
//  ・體力（原本那一條）：白天上工、夜裡走路和探索用。上限只看等級（State.maxSta）
//  ・戰鬥體力：戰鬥裡挨打扣的那一條。上限 = 等級的基礎 × (0.8 + 體魄 ÷ 2000) + 裝備 + 丹藥（後兩項在 v48gear.js）
//      體魄 400 剛好等於原本的數字；體魄每多 100，戰鬥體力多 5%
//  ・出門時戰鬥體力是滿的；體力不到六成的人，戰鬥體力跟著變少，最少剩一半
//  ・走路、探索、費力氣的事件只扣體力，不再扣戰鬥體力；歇腳的事件回的也是體力
//  ・回客棧時：體力 = 出門時的體力 − 路上用掉的 − 這一趟受的傷折算的疲勞（少掉的戰鬥體力比例 × 體力上限的四成）
//    全隊倒下被送回來：體力歸零（和以前一樣）
//  ・比武、料理踢館的對打不看當天體力，戰鬥體力一律是滿的（和以前一樣）
//  （載入順序：放在 v42hp 之後；explore.js 的 Explore.spend／staLeft 會呼叫這裡）
// ============================================================
const HP48 = {
  BASE: 0.8,      // 體魄 0 時的倍率
  STEP: 2000,     // 體魄（面板數字）÷ 這個數 = 多出來的倍率
  FULL: 0.6,      // 體力到這個比例，出門時戰鬥體力就是滿的
  LOW: 0.5,       // 體力見底時，戰鬥體力剩這麼多
  WOUND: 0.4,     // 回家時，傷勢折算成疲勞的比例

  // 體魄（面板上的數字）
  str(id) { const c = G.companions[id]; return c && c.attr ? Math.round((c.attr.str || 0) * 10) : 0; },
  k(id) { return HP48.BASE + HP48.str(id) / HP48.STEP; },
  // 現在出門的話，戰鬥體力有幾成
  ready(id) {
    const c = G.companions[id], p = c ? Math.max(0, c.stamina) / Math.max(1, State.maxSta(id)) : 1;
    return p >= HP48.FULL ? 1 : HP48.LOW + (1 - HP48.LOW) * p / HP48.FULL;
  },
  start(id) { return Math.max(1, Math.round(HP48.max(id) * HP48.ready(id))); },

  // —— 探索途中的體力 ——
  ensure(r) {
    if (!r || r.arena) return;
    if (!r.sta) { r.sta = {}; r.sta0 = {}; }
    for (const id of (r.party || [])) if (r.sta[id] == null) {
      const c = G.companions[id];
      const v = r.start && r.start[id] != null ? r.start[id] : Math.round((c && c.stamina) || 0);
      r.sta[id] = v; r.sta0[id] = v;
    }
  },
  left(r) { HP48.ensure(r); let s = 0; for (const id of (r.party || [])) s += Math.max(0, r.sta[id] || 0); return s; },
  total(r) { let s = 0; for (const id of (r.party || [])) s += State.maxSta(id); return s; },
  // 走路、探索：依各人剩下的體力分攤
  spend(r, n) {
    HP48.ensure(r);
    if (!(n > 0)) return;
    const ids = (r.party || []).filter(id => r.sta[id] > 0), tot = ids.reduce((s, id) => s + r.sta[id], 0);
    if (!ids.length) return;
    if (n >= tot) { for (const id of ids) r.sta[id] = 0; return; }
    for (const id of ids) r.sta[id] -= n * r.sta[id] / tot;
  },
  // 歇腳、吃東西：補給還沒滿的人，依缺的多寡分配；回傳實際補了多少
  rest(r, n, pot) {
    HP48.ensure(r);
    const ids = (r.party || []).filter(id => r.sta[id] < State.maxSta(id) - 0.001);
    const miss = ids.reduce((s, id) => s + (State.maxSta(id) - r.sta[id]), 0);
    if (!ids.length || !(n > 0)) return 0;
    const give = Math.min(n, miss);
    if (pot && !r.staP) r.staP = {};
    for (const id of ids) { const g = give * (State.maxSta(id) - r.sta[id]) / miss; r.sta[id] += g; if (pot) r.staP[id] = (r.staP[id] || 0) + g; }   // pot：藥補的另外記
    return Math.round(give);
  },
  // 探索事件裡的「體力 ±n」
  event(r, n) {
    if (n > 0) return HP48.rest(r, n);
    const keep = Math.max(0, HP48.left(r) - 1);            // 事件不會把體力扣到見底
    HP48.spend(r, Math.min(-n, keep));
  },
  // 回客棧時每個人的體力
  home(r, id, defeat) {
    if (defeat) return 0;
    HP48.ensure(r);
    const m = State.maxSta(id);
    let wound = 0;
    if (r.hp && r.hpMax && r.hpMax[id] > 0) {
      const now = r.down && r.down[id] ? 0 : Math.max(0, r.hp[id] || 0);
      const from = r.hp0 && r.hp0[id] != null ? r.hp0[id] : r.hpMax[id];
      wound = Math.max(0, from - now) / r.hpMax[id];
    }
    // 藥補的體力只抵路上用掉的，不會讓人回來時比出門前還有精神
    let sta = r.sta[id] || 0;
    const from0 = r.sta0 && r.sta0[id] != null ? r.sta0[id] : sta, pg = (r.staP && r.staP[id]) || 0;
    if (pg > 0 && sta > from0) sta -= Math.min(pg, sta - from0);
    return Math.max(0, Math.min(m, Math.round(sta - HP48.WOUND * m * wound)));
  },
  // 探索畫面：全隊剩下的體力
  staHTML(r) {
    const v = Math.max(0, Math.round(HP48.left(r))), m = Math.max(1, HP48.total(r));
    return `<div class="ex-pool sta48-row" title="體力：走路、探索會用掉。全隊合計"><span>體力</span>${UI.bar(v, m, v / m < 0.25 ? 'red' : 'green')}<b>${v}</b><small>/ ${m}</small></div>`;
  },
};

(function () {
  if (typeof HP42 === 'undefined') return;
  // 出門、開打：每個人的戰鬥體力
  HP42.init = function (r) {
    if (!r || r.hp) return;
    const p = typeof r.pool === 'number' ? r.pool : 0, p0 = r.pool0 || 0;
    const f = p0 > 0 ? Math.max(0, Math.min(1, p / p0)) : 1;
    r.hp = {}; r.hpMax = {}; r.hp0 = {}; r.down = {}; r.aim = null;
    for (const id of HP42.ids(r)) {
      const cap = HP48.max(id);
      r.hpMax[id] = cap;
      r.hp[id] = Math.max(1, Math.min(cap, Math.round((r.arena ? cap : HP48.start(id)) * f)));
      r.hp0[id] = r.hp[id];
    }
    HP48.ensure(r);
    delete r.pool; delete r.pool0;
    Object.defineProperty(r, 'pool', { configurable: true, enumerable: true, get() { return HP42.sum(r); }, set(v) { HP42.set(r, v); } });
    Object.defineProperty(r, 'pool0', { configurable: true, enumerable: true, get() { return HP42.sumMax(r); }, set() { } });
  };
  // 半路加入的人
  HP42.ensure = function (r) {
    if (!r.hp) return;
    for (const id of HP42.ids(r)) if (r.hpMax[id] == null) {
      const cap = HP48.max(id);
      r.hpMax[id] = cap; r.hp[id] = r.arena ? cap : HP48.start(id);
      if (r.hp0) r.hp0[id] = r.hp[id];
    }
  };
  // 探索畫面上方：戰鬥體力一人一條，下面一條全隊的體力
  const bar0 = Layers.below('HP42.barHTML', 'v48hp', HP42);
  Layers.add('HP42.barHTML', 'v48hp', function (r) {
    let out = bar0.apply(this, arguments);
    if (typeof out !== 'string') return out;
    out = out.replace(/<span>(?:戰鬥體力|體力)<\/span>/, '<span>生命</span>').replace(/：(?:戰鬥體力|體力) (\d+ \/ \d+)/g, '：生命 $1');
    return r && !r.arena ? out + HP48.staHTML(r) : out;
  }, HP42);
})();
