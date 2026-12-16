// 用途：白天採集多兩張地圖：望潮灣（二周目起，傳聞 `r_tide` 放進 `NG_RUMORS`）、斷雲天梯（三周目起，傳聞 `r_ladder` 跟天闕傳聞一起聽到，三周目以前卡片不出現）；舊地圖二三周目多的食材 `GATHER92.EXTRA`，在 `State.resolveExpedition`、`UI.tabExplore` 呼叫時暫時接在 loot 後面；`Brew.src`、`NG_ING_SRC`、`C3_ING_SRC` 寫上採集地點；圖示 `lc:tide`、`lc:ladder`；`PLACE_FIT` 加幾位夥伴
// ============================================================
//  v92：白天採集多兩張地圖，後期食材也採得到，舊地圖二三周目多長一些稀有食材
//  ・望潮灣（二周目起）：歸墟海眼、鏡淵的奇材（歸墟玄貝、沉海冰鱈、龍涎香藻、鏡花瓣、水月露）；三周目再多玄鐵海參。
//      傳聞 r_tide 從住客、夜市聽到（一周目聽不到，跟其他二周目傳聞一樣放進 NG_RUMORS），名聲 2600 開放。
//  ・斷雲天梯（三周目起）：三周目奇材（九霄雲耳、雷羽鳳卵、天河星藕）和星河銀魚、瓊花蕊。
//      傳聞 r_ladder 跟天闕的傳聞（r_yunque）一起聽到；要打倒過一隻深層頭目、名聲 3600。三周目以前整張卡片不出現。
//  ・舊的九張採集地圖：二周目起、三周目起各多幾樣稀有食材（GATHER92.EXTRA），
//      地圖越前面（越早開放）機率越低；三周目那一批是深層的地區稀有食材、三周目奇材，地心火鹽在赤焰谷。
//      做法：派遣結算（State.resolveExpedition）和採集頁（UI.tabExplore）呼叫時暫時把這一輪的食材接在 loot 後面，結束換回來。
//  ・食材出處：製作頁、內容一覽用的 Brew.src，和菜譜的「奇材」出處（NG_ING_SRC、C3_ING_SRC）都寫上白天採集的地點。
//  ・兩張新地圖的圖示（ICON38 'lc:tide'、'lc:ladder'），和幾位夥伴喜歡的地方（PLACE_FIT）。
// ============================================================

const GATHER92 = {
  // 新地圖從第幾周目起
  NEW: { tide: 2, ladder: 3 },
  // 舊地圖每一輪多的食材：{ 地圖: { 周目: [[食材, 最少, 最多, 機率]] } }（三周目也拿得到二周目那一批）
  EXTRA: {
    bamboo: { 2: [['ginseng', 1, 1, 0.05], ['lingzhi', 1, 1, 0.08]], 3: [['jianshun', 1, 1, 0.04]] },
    creek:  { 2: [['goldcarp', 1, 2, 0.12], ['shuiyue', 1, 1, 0.04]], 3: [['wanglian', 1, 1, 0.04]] },
    mist:   { 2: [['ginseng', 1, 1, 0.12], ['cloudtea', 1, 1, 0.08]], 3: [['tiangongmi', 1, 1, 0.05], ['cloudear', 1, 1, 0.05]] },
    fire:   { 2: [['xiaegg', 1, 1, 0.08]], 3: [['yanshier', 1, 1, 0.07], ['dixinsalt', 1, 1, 0.06]] },
    snow:   { 2: [['jinghua', 1, 1, 0.08], ['moondew', 1, 1, 0.08]], 3: [['shuangli', 1, 1, 0.07]] },
    isle:   { 2: [['guibei', 1, 1, 0.1], ['dragonkelp', 1, 1, 0.1], ['dragonshrimp', 1, 1, 0.1]], 3: [['tieshen', 1, 1, 0.08]] },
    north:  { 2: [['ginseng', 1, 1, 0.12], ['shouwu', 1, 2, 0.12]], 3: [['kaixuan', 1, 1, 0.08]] },
    cave:   { 2: [['huiguang', 1, 1, 0.08], ['jadeshroom', 1, 1, 0.1]], 3: [['baiguo', 1, 1, 0.08]] },
    xia:    { 2: [['huiguang', 1, 1, 0.1], ['dragonkelp', 1, 1, 0.1]], 3: [['qionghua', 1, 1, 0.1], ['starroot', 1, 1, 0.08]] },
    tide:   { 3: [['tieshen', 1, 1, 0.12]] },
  },
  CN: { 2: '二周目起', 3: '三周目起' },
  cyc() {
    if (typeof Heaven !== 'undefined' && Heaven.n) return Heaven.n();
    if (typeof Cycle !== 'undefined' && Cycle.n) return Cycle.n();
    return (typeof G !== 'undefined' && G && G.cycle) || 1;
  },
  // 這一輪這張地圖多出來的食材（同一樣食材只放一次）
  extra(id, n = GATHER92.cyc()) {
    const E = GATHER92.EXTRA[id], out = [];
    if (!E) return out;
    for (const c of [2, 3]) if (n >= c) for (const x of (E[c] || [])) if (!out.some(y => y[0] === x[0])) out.push(x);
    return out;
  },
  // 暫時把這一輪的食材接在 loot 後面，fn 跑完換回來
  withLoot(locs, fn) {
    const keep = [];
    try {
      for (const l of locs) {
        if (!l || !Array.isArray(l.loot)) continue;
        const x = GATHER92.extra(l.id).filter(e => INGREDIENTS[e[0]] && !l.loot.some(y => y[0] === e[0]));
        if (!x.length) continue;
        keep.push([l, l.loot]);
        l.loot = l.loot.concat(x);
      }
      return fn();
    } finally { for (const [l, v] of keep) l.loot = v; }
  },
  // 某樣食材白天在哪裡採得到：[[地圖名, 從第幾周目起]]（一周目就有的寫 1）
  where(k) {
    const out = [];
    const add = (name, c, ex) => { const o = out.find(x => x[0] === name); if (!o) out.push([name, c, ex]); else if (c < o[1]) { o[1] = c; o[2] = ex; } };
    for (const l of LOCATIONS) {
      const c0 = GATHER92.NEW[l.id] || 1;
      if ((l.loot || []).some(x => x[0] === k)) add(l.name, c0, 0);
      const E = GATHER92.EXTRA[l.id];
      if (E) for (const c of [2, 3]) if ((E[c] || []).some(x => x[0] === k)) add(l.name, Math.max(c0, c), 1);
    }
    // 同一輪開始的，主要產地（地圖本來就有的）排前面
    return out.sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => [x[0], x[1]]);
  },
  // 天闕的傳聞聽過了，天梯的傳聞也算聽過（同一個道士說的）
  sync() {
    if (typeof G === 'undefined' || !G || GATHER92.cyc() < 3 || typeof Secrets === 'undefined') return;
    G.mapRumors = G.mapRumors || {};
    if (Secrets.heard('r_yunque') && !Secrets.heard('r_ladder')) G.mapRumors.r_ladder = G.day || 1;
  },
};

// ---------------- 兩張新地圖 ----------------
LOCATIONS.push(
  { id: 'tide', name: '望潮灣', days: 3, req: 70, month: 1, secret: true,
    desc: '東海邊的海灣。大潮會把歸墟那邊的貝殼、海藻和冰冷的魚沖上岸，退潮以後，灘上的水窪亮得像鏡子。',
    loot: [['guibei', 1, 2, 0.4], ['icecod', 1, 2, 0.4], ['dragonkelp', 1, 2, 0.35], ['jinghua', 1, 1, 0.25], ['shuiyue', 1, 1, 0.25], ['crab', 2, 4, 0.8], ['shrimp', 2, 3, 0.6]],
    tools: ['jadesteamer', 'dustpearl'], toolChance: 0.12 },
  { id: 'ladder', name: '斷雲天梯', days: 4, req: 80, month: 1, secret: true,
    desc: '雪頂峰後面的石階，一路通進雲裡，走到一半就斷了。雲裡長著白木耳，天河的水從更高的地方落下來，打雷的晚上有鳥在雲上築巢。',
    loot: [['cloudear', 1, 2, 0.4], ['thunderegg', 1, 1, 0.3], ['starroot', 1, 2, 0.3], ['yinyu', 1, 2, 0.2], ['qionghua', 1, 1, 0.12], ['moondew', 1, 1, 0.2], ['spring', 1, 3, 0.5]],
    tools: ['cloudboots', 'jadefan', 'incense'], toolChance: 0.12 },
);

MAP_RUMORS.r_tide = { month: 2, src: ['lodger', 'market'], text: '漁人說，東海邊有一處「望潮灣」。每到大潮，海水會從很遠的地方帶東西過來，有黑得發亮的貝殼，有冰一樣冷的魚，還有香得像龍涎的海藻。退潮以後，灘上的水窪亮得像鏡子。' };
MAP_RUMORS.r_ladder = { month: 1, c3: true, src: [], text: '雲遊的道士還說，他當年是從雪頂峰後面的「斷雲天梯」爬上雲海的。石階走到一半就斷在雲裡，雲裡長著白色的木耳，天河的水從更高的地方落下來。' };
if (typeof NG_RUMORS !== 'undefined' && !NG_RUMORS.includes('r_tide')) NG_RUMORS.push('r_tide');
SECRETS.loc.tide = { rumor: 'r_tide', ng: true, conds: [{ text: '名聲 2600', ok: () => G.rep >= 2600 }] };
SECRETS.loc.ladder = { rumor: 'r_ladder', c3: true, conds: [
  { text: '打倒任何一隻底層頭目', ok: () => typeof Heaven !== 'undefined' && Heaven.deepBeaten() >= 1 },
  { text: '名聲 3600', ok: () => G.rep >= 3600 },
] };

(function () {
  // ---------- 傳聞 ----------
  if (typeof Secrets !== 'undefined') {
    const hear0 = Layers.below('Secrets.hear', 'v92gather', Secrets);
    Layers.add('Secrets.hear', 'v92gather', function (rid) {
      const t = hear0.apply(this, arguments);
      if (rid === 'r_yunque' && t && GATHER92.cyc() >= 3 && !Secrets.heard('r_ladder')) {
        const t2 = hear0.call(this, 'r_ladder');
        if (t2) return t + t2;
      }
      return t;
    }, Secrets);
    const give0 = Layers.below('Secrets.giveRumor', 'v92gather', Secrets);
    Layers.add('Secrets.giveRumor', 'v92gather', function (src) {
      const before = Secrets.heard('r_ladder');
      const t = give0.apply(this, arguments);
      if (!before && Secrets.heard('r_ladder') && MAP_RUMORS.r_yunque && t === MAP_RUMORS.r_yunque.text) return t + MAP_RUMORS.r_ladder.text;
      return t;
    }, Secrets);
    // 三周目以前，斷雲天梯整張卡片不出現
    const lock0 = Layers.below('Secrets.lockedHTML', 'v92gather', Secrets);
    Layers.add('Secrets.lockedHTML', 'v92gather', function (kind, id) {
      if (kind === 'loc' && GATHER92.NEW[id] >= 3 && GATHER92.cyc() < 3) return '';
      return lock0.apply(this, arguments);
    }, Secrets);
  }

  // ---------- 派遣結算：這一輪的食材一起算 ----------
  const re0 = Layers.below('State.resolveExpedition', 'v92gather', State);
  Layers.add('State.resolveExpedition', 'v92gather', function (e) {
    const loc = LOCATIONS.find(l => l.id === (e && e.loc));
    if (!loc) return re0.apply(this, arguments);
    const self = this, args = arguments;
    return GATHER92.withLoot([loc], () => re0.apply(self, args));
  }, State);

  // ---------- 採集頁：圖示列出這一輪採得到的食材 ----------
  if (typeof UI !== 'undefined' && UI.tabExplore) {
    const te0 = Layers.below('UI.tabExplore', 'v92gather', UI);
    Layers.add('UI.tabExplore', 'v92gather', function () {
      GATHER92.sync();
      const self = this, args = arguments;
      return GATHER92.withLoot(LOCATIONS, () => te0.apply(self, args));
    }, UI);
  }

  // ---------- 食材出處 ----------
  if (typeof Brew !== 'undefined' && Brew.src) {
    const src0 = Layers.below('Brew.src', 'v92gather', Brew);
    Layers.add('Brew.src', 'v92gather', function (k) {
      // 原本的寫法會把新地圖當成一開始就有，先拿掉，下面照周目另外寫
      const idx = [];
      LOCATIONS.forEach((l, i) => { if (GATHER92.NEW[l.id]) idx.push([i, l]); });
      let out;
      try {
        for (let j = idx.length - 1; j >= 0; j--) LOCATIONS.splice(idx[j][0], 1);
        out = src0.apply(this, arguments);
      } finally { for (const [i, l] of idx) LOCATIONS.splice(i, 0, l); }
      const w = GATHER92.where(k), parts = [];
      for (const c of [2, 3]) { const ns = w.filter(x => x[1] === c).map(x => x[0]); if (ns.length) parts.push(`採集（${GATHER92.CN[c]}）：${ns.join('、')}`); }
      return [out, ...parts].filter(Boolean).join('；');
    }, Brew);
  }
  // 菜譜的「奇材」出處
  for (const M of [typeof NG_ING_SRC !== 'undefined' ? NG_ING_SRC : null, typeof C3_ING_SRC !== 'undefined' ? C3_ING_SRC : null]) {
    if (!M) continue;
    for (const k in M) {
      const ns = GATHER92.where(k).map(x => x[0]);
      if (ns.length && !String(M[k]).includes('白天採集')) M[k] += `；白天採集・${ns.join('、')}`;
    }
  }

  // ---------- 喜歡的地方 ----------
  if (typeof PLACE_FIT !== 'undefined') {
    const add = (id, row) => { const L = PLACE_FIT[id] || (PLACE_FIT[id] = []); if (!L.some(x => x[0] === row[0])) L.push(row); };
    add('haire', ['loc:tide', 'pro', '認得歸墟漂來的東西']);
    add('hailao', ['loc:tide', 'like', '看得懂潮水']);
    add('yaoguang', ['loc:ladder', 'like', '走過雲上的路']);
    add('guqu', ['loc:ladder', 'like', '離九霄近']);
    add('zhongwan', ['loc:ladder', 'like', '高處待慣了']);
  }

  // ---------- 圖示 ----------
  if (typeof ICON38 !== 'undefined') {
    // 望潮灣：月亮、海浪、灘上的貝殼
    ICON38['lc:tide'] = { d: (P) => {
      P.e(16.6, 7.2, 4, 4, 'y'); P.e(18.6, 6, 3.4, 3.4, '.');
      P.r(0, 12.6, 24, 7, 'a'); P.e(5, 12.8, 5.4, 2.4, 'a'); P.e(16, 13.2, 6, 2.2, 'a');
      P.d(2, 11, 'z', 4, 1).d(12, 11.6, 'z', 3, 1).d(19, 12, 'z', 3, 1).d(7, 15.4, 'b', 3, 1).d(14.6, 16.6, 'b', 4, 1);
      P.d(16, 14.6, 'y', 2, 1).d(16.6, 17.4, 'y', 1, 1);
      P.r(0, 19.6, 24, 4.4, 's'); P.e(6.4, 21, 2.6, 1.9, 'p'); P.d(5.4, 20.6, 'z', 1, 1); P.e(17.6, 21.4, 1.6, 1.2, 'k');
    }, p: ['#3a78c8', '#68a8e8', null, { y: '#f4e08a', z: '#ffffff', s: '#e8d49a', p: '#f0a0b0', k: '#2e2430' }] };
    // 斷雲天梯：一級一級往上的石階，斷在雲裡，雲邊打雷
    ICON38['lc:ladder'] = { d: (P) => {
      for (let i = 0; i < 4; i++) { const x = 1.4 + i * 3.6, top = 19.6 - i * 3.4; P.r(x, top, 3.8, 22.6 - top, 'a'); P.d(x + 0.2, top, 'w', 3.4, 1); P.d(x + 3, top + 1.4, 'A', 0.8, 22.6 - top - 1.4); }
      P.t(15.8, 9.4, 19.4, 9.4, 15.8, 13.4, 'a');
      P.e(13.2, 8.4, 4.4, 3, 'z').e(18.4, 7.2, 4.6, 3.6, 'z').e(16.4, 10, 7, 2.2, 'z');
      P.l(20.6, 11, 19, 14.2, 'y', 1.2).l(19, 14.2, 21.4, 14.2, 'y', 1.2).l(21.4, 14.2, 19.8, 18.6, 'y', 1.2);
      P.d(4, 4.4, 'z', 1, 1).d(8.4, 2.8, 'z', 1, 1);
    }, p: ['#8c8e9e', null, null, { z: '#f2f4ff', y: '#f8de58' }] };
  }
})();
