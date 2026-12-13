// ============================================================
//  v42：怪物圖鑑的寶箱
//  ・里程碑：打倒的妖物種類到 5、15、25……85 種，各有一個寶箱（55 種以上是新加的）。
//    這一輪妖物總數還不到的里程碑不顯示（三周目妖物變多才看得到 75、85）。
//  ・祕境收集：一個祕境裡的妖物（含頭目）全部打倒過，標題旁的寶箱就能打開。
//    內容照那個祕境的等級和特產：銅錢、魄、兩種特產食材、一件古玩。
//  ・寶箱要自己在圖鑑裡點開，不會自動發；可以一次全部打開。
//  ・和原本的圖鑑獎勵一樣，每一輪重新算（圖鑑本身會繼承，所以下一輪一開始就有寶箱可以開）。
//  ・舊存檔：原本已經領過的 5～45 種（G.bestiaryGoals）算已經打開。
//  ・模擬（headless）：一達成就自動打開，數值和以前一樣照領。
//  （載入順序：… → ui → v42chest → main）
// ============================================================

// 獎勵寫法：['money', n]｜['potion', id, n]｜['warp', n]｜['po', n]｜['rep', n]｜['relic', id, n]｜['tool', id]｜['curio', 可否出珍品]｜['item', id, n]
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
  ids() {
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
  areas() {
    const groups = {};
    for (const id of Chest42.ids()) { const a = Bestiary.areaOf(id); (groups[a] = groups[a] || []).push(id); }
    const order = [...EX_AREA_ORDER, ...Object.keys(DUNGEONS).filter((k) => !EX_AREA_ORDER.includes(k))];
    return order.filter((a) => DUNGEONS[a] && groups[a] && groups[a].length).map((a) => ({ key: a, ids: groups[a] }));
  },
  areaIds(a) { const x = Chest42.areas().find((v) => v.key === a); return x ? x.ids : []; },
  opened(key) {
    if (!G) return false;
    if (key[0] === 'm') return !!(G.bestiaryGoals && G.bestiaryGoals[+key.slice(1)] != null);
    return !!(G.bxChest && G.bxChest[key.slice(2)] != null);
  },
  done(key) {
    if (key[0] === 'm') return Bestiary.killed() >= +key.slice(1);
    const L = Chest42.areaIds(key.slice(2));
    return L.length > 0 && L.every((id) => Chest42.got(id));
  },
  ready(key) { return !Chest42.opened(key) && Chest42.done(key); },
  keys() { return [...Chest42.miles().map((m) => 'm' + m.n), ...Chest42.areas().map((a) => 'a:' + a.key)]; },
  readyKeys() { try { return G ? Chest42.keys().filter((k) => Chest42.ready(k)) : []; } catch (e) { return []; } },
  tier(key) { return key[0] === 'm' ? (BX_MILES.find((m) => 'm' + m.n === key) || {}).tier || 'wood' : 'jade'; },
  title(key) { return key[0] === 'm' ? `收集 ${key.slice(1)} 種` : `${DUNGEONS[key.slice(2)].name}・全部收集`; },
  // 祕境：還沒遇過裡面任何一種妖物的隱藏祕境，名字和內容都不說
  hidden(key) {
    if (key[0] === 'm') return false;
    const a = key.slice(2), A = DUNGEONS[a];
    return !!(A && A.secret && !Chest42.areaIds(a).some((id) => Bestiary.get(id)));
  },

  // ---------- 內容 ----------
  gifts(key) {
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
    if (k === 'money') return `${a} 文`;
    if (k === 'potion') return `${POTIONS[a].name} ×${b}`;
    if (k === 'warp') return `${typeof WARP !== 'undefined' ? WARP.name : '縮地符'} ×${a}`;
    if (k === 'po') return `魄 ×${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(a) : a}`;
    if (k === 'rep') return `名聲 +${a}`;
    if (k === 'relic') return `${RELICS[a].name} ×${b}`;
    if (k === 'tool') return `道具「${TOOLS[a].name}」`;
    if (k === 'curio') return '古玩 ×1';
    if (k === 'item') return `${INGREDIENTS[a].name} ×${b}`;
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
    return '';
  },
  // 打開：記下日期、發獎勵；回傳實際拿到的東西
  grant(key) {
    if (!Chest42.ready(key)) return null;
    if (key[0] === 'm') { G.bestiaryGoals = G.bestiaryGoals || {}; G.bestiaryGoals[+key.slice(1)] = G.day; }
    else { G.bxChest = G.bxChest || {}; G.bxChest[key.slice(2)] = G.day; }
    const raw = Chest42.gifts(key), got = raw.map((g) => Chest42.give(g));
    if (typeof Journal !== 'undefined' && Journal.add) try { Journal.add('📖', `打開圖鑑寶箱「${Chest42.title(key)}」：${got.join('、')}`); } catch (e) { }
    return { key, raw, got };
  },

  // ---------- 達成通知 ----------
  notify(keys) {
    const head = typeof Explore !== 'undefined' && Explore.headless;
    if (head || typeof document === 'undefined') { for (const k of keys) Chest42.grant(k); return; }
    for (const k of keys) {
      const t = k[0] === 'm' ? `📖 圖鑑收集 ${k.slice(1)} 種！怪物圖鑑裡有寶箱可以打開了。` : `📖 ${DUNGEONS[k.slice(2)].name}的妖物全部收集到了！怪物圖鑑裡有寶箱可以打開了。`;
      try { if (Explore.run) Explore.log(t, 'up'); } catch (e) { }
    }
    if (typeof UI !== 'undefined') UI.toast('📖 怪物圖鑑裡有寶箱可以打開了', 'good');
    Chest42.badge();
  },

  // ---------- 介面：里程碑 ----------
  chestBtn(key, mini) {
    const st = Chest42.opened(key) ? 'done' : Chest42.done(key) ? 'ready' : 'lock';
    const tip = Chest42.hidden(key) ? '？？？' : Chest42.title(key);
    return `<button class="bxc ${st} ${mini ? 'mini' : ''} t-${Chest42.tier(key)}" data-act="bxChest" data-key="${key}" title="${tip}"><img src="${Chest42.img(Chest42.tier(key), st === 'done')}" alt="">${mini ? '' : `<small>${key.slice(1)}</small>`}</button>`;
  },
  trackHTML() {
    const M = Chest42.miles(); if (!M.length) return '';
    const k = Bestiary.killed();
    // 進度條：照寶箱的位置分段算（寶箱平均排開）
    let pos = 0;
    for (let i = 0; i < M.length; i++) {
      if (k >= M[i].n) { pos = i; continue; }
      const prev = i ? M[i - 1].n : 0; pos = i ? i - 1 + (k - prev) / (M[i].n - prev) : 0; break;
    }
    const pct = M.length > 1 ? Math.min(100, (pos / (M.length - 1)) * 100) : (k >= M[0].n ? 100 : 0);
    const ready = Chest42.readyKeys();
    return `<div class="bxc-track">
      <div class="bxc-head"><b>收集寶箱</b><small>打倒的妖物種類到了，就能打開寶箱。一個祕境的妖物全部打倒過，標題旁的寶箱也能打開。</small>${ready.length ? `<button class="btn sm primary" data-act="bxChestAll">全部打開（${ready.length}）</button>` : ''}</div>
      <div class="bxc-rail"><div class="bxc-line"><i style="width:${pct.toFixed(1)}%"></i></div><div class="bxc-row">${M.map((m) => Chest42.chestBtn('m' + m.n)).join('')}</div></div>
    </div>`;
  },
  // 點一下沒辦法開的寶箱：在旁邊說明裡面有什麼、怎樣才能開
  infoHTML(key) {
    const hid = Chest42.hidden(key), op = Chest42.opened(key);
    let st;
    if (op) st = '已經打開過了。';
    else if (Chest42.done(key)) st = '可以打開了。';
    else if (key[0] === 'm') st = `打倒 ${key.slice(1)} 種妖物就能打開。現在 ${Bestiary.killed()} 種。`;
    else if (hid) st = '還沒去過這個地方。';
    else { const L = Chest42.areaIds(key.slice(2)); st = `這裡的妖物全部打倒過就能打開。現在 ${L.filter((id) => Chest42.got(id)).length}/${L.length}。`; }
    const items = hid ? '<li>？？？</li>' : Chest42.gifts(key).map((g) => `<li>${Chest42.label(g)}</li>`).join('');
    return `<div class="bxc-info t-${Chest42.tier(key)}" data-key="${key}"><img src="${Chest42.img(Chest42.tier(key), op)}" alt=""><div><b>${hid ? '？？？' : Chest42.title(key)}</b><p>${st}</p><ul>${items}</ul></div></div>`;
  },
  showInfo(key, btn) {
    const old = document.querySelector('.bxc-info'), same = old && old.dataset.key === key;
    if (old) old.remove();
    if (same) return;
    const anchor = btn.closest('.bxc-track') || btn.closest('.bx-area');
    if (anchor) anchor.insertAdjacentHTML('afterend', Chest42.infoHTML(key));
  },

  // ---------- 開箱 ----------
  open(keys) {
    keys = keys.filter((k) => Chest42.ready(k));
    if (!keys.length) return;
    const mb = document.querySelector('.modal-body'), keep = document.querySelector('.modal-box .bestiary') && mb ? mb.scrollTop : 0;
    const res = keys.map((k) => Chest42.grant(k)).filter(Boolean);
    const list = Chest42.merge(res);
    const many = res.length > 1;
    const boxes = res.map((r) => `<div class="bxc-one t-${Chest42.tier(r.key)}"><div class="bxc-stage"><i class="bxc-burst"></i><img class="bxc-box" data-tier="${Chest42.tier(r.key)}" src="${Chest42.img(Chest42.tier(r.key), false)}" alt=""></div>${many ? `<small>${Chest42.title(r.key)}</small>` : ''}</div>`).join('');
    const html = `<div class="bxc-open ${many ? 'many' : ''}">
      <h2>${many ? `打開了 ${res.length} 個寶箱` : Chest42.title(res[0].key)}</h2>
      <div class="bxc-boxes">${boxes}</div>
      <ul class="bxc-got">${list.map((t, i) => `<li style="animation-delay:${(1.05 + i * 0.16).toFixed(2)}s">${t}</li>`).join('')}</ul>
    </div>`;
    UI.modal(html, [{ text: '返回圖鑑', cls: 'primary', fn: () => setTimeout(() => Chest42.back(keep), 0) }], { cls: 'bxc-modal', onClose: null });
    try { if (typeof Sfx !== 'undefined') { Sfx.play('drumroll'); Sfx.play('levelup', 0.9); } } catch (e) { }
    setTimeout(() => {
      document.querySelectorAll('.bxc-open .bxc-box').forEach((im) => { im.src = Chest42.img(im.dataset.tier, true); });
      const o = document.querySelector('.bxc-open'); if (o) o.classList.add('opened');
    }, 900);
    Chest42.badge();
    try { State.saveNow(); } catch (e) { console.error(e); }
  },
  back(keep) {
    Bestiary.open();
    const mb = document.querySelector('.modal-body'); if (mb) mb.scrollTop = keep || 0;
  },
  // 一次開很多個：同樣的東西加在一起
  merge(res) {
    const sum = {}, order = [], ID = ['potion', 'relic', 'item'];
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
    const n = Chest42.readyKeys().length;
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
  const kill0 = Bestiary.kill;
  Bestiary.kill = function (b) {
    const first = !!(G && b && ENEMIES[b.id] && !Chest42.got(b.id));
    const before = first ? new Set(Chest42.readyKeys()) : null;
    const out = kill0.apply(this, arguments);
    if (first) {
      // 模擬：和以前一樣，打倒新的種類時把到了的全部領掉（包括上一輪帶過來、一開始就能開的）
      if (typeof Explore !== 'undefined' && Explore.headless) { for (const k of Chest42.readyKeys()) Chest42.grant(k); return out; }
      const now = Chest42.readyKeys().filter((k) => !before.has(k)); if (now.length) Chest42.notify(now);
    }
    return out;
  };
  // 原本的「到了就自動發」改成寶箱
  Bestiary.checkGoals = function () { };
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
      const got = list.filter((id) => (Bestiary.get(id) || {}).k > 0).length;
      return `<h3 class="bx-area">${nm}<small>${got}/${list.length}</small>${hasChest.has(ak) ? Chest42.chestBtn('a:' + ak, true) : ''}</h3><div class="bx-grid">${list.map((id) => Bestiary.card(id)).join('')}</div>`;
    }).join('');
    const n = Bestiary.killed();
    return `<div class="bestiary">
      <h2>📖 怪物圖鑑</h2>
      <div class="bx-sum">遭遇 <b>${Bestiary.seenCount()}</b>／${total}・擊敗 <b>${n}</b>／${total}　${UI.bar(n, total, 'gold')}</div>
      ${Chest42.trackHTML()}
      <div id="bx-detail-wrap">${Bestiary.detail(Bestiary.sel)}</div>
      ${secs}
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
      if (a === 'bxChestAll') return Chest42.open(Chest42.readyKeys());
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
