// 戰鬥第 11 包：原本的 14 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v101key、v102tune、v102out、v103tomb、v105gear、v108skill、v109path、v110bag、v111gear、v112race、v113phase、v114bal、v116who、v117tune

;
// ===== [v101key.js] 深層（原本的頭目地盤）、底層（三周目隱藏頭目）要鑰匙：在指定的異種身上（`KEY101.CARRIER`），沒拿到前… =====
// 用途：深層（原本的頭目地盤）、底層（三周目隱藏頭目）要鑰匙：在指定的異種身上（`KEY101.CARRIER`），沒拿到前在牠的樓層每一場 25% 是牠（v102，`KEY101.P`），拿過就一直有效、帶到下一輪（`G.keys101`、`Cycle.onRecord`／`onApply`）；包 `Explore.deeperState`、`Warp.check`、`ngElite`、`encounter`、`Bestiary.kill`，圖鑑帶鑰匙的異種加鑰匙圖案和說明
// ============================================================
//  v101：祕境的深層、底層要鑰匙才進得去（2026-12-14）
//  ・叫法：每座祕境原本的頭目地盤叫「深層」，三周目隱藏頭目那一層叫「底層」
//  ・深層的鑰匙在前面樓層最強的那一種異種身上；底層的鑰匙在深層和底層之間那一種異種身上（KEY101.CARRIER）
//    雲海天闕只有底層（雷閣舊主），鑰匙在前面樓層最強的異種身上
//  ・別的異種不帶鑰匙。打倒帶鑰匙的異種就拿到，之後每一輪都有效，不用再找（使用者 2026-12-14 決定）
//  ・還沒拿到鑰匙時，在牠出沒的樓層每一場有 25% 是牠（v102，KEY101.P；原本是加倍，同一層有兩種異種時只到一成左右）；拿到以後回到原本的機會
//  ・沒有鑰匙：往下走（Explore.deeperState）、縮地符（Warp.check）都過不去
//  ・圖鑑：帶鑰匙的異種卡右上角有一把鑰匙，詳細頁寫「這隻異種身上好像有通往某處的鑰匙......」，掉落多一格「鑰匙」
//  ・不封：城鎮、碎裂迴廊（最終主線）
//  ・記在 G.keys101 = { 祕境: { c: 第幾輪, d: 那一天 }（深層）, '祕境:b': 同上（底層） }；年底寫進通關紀錄（Cycle.onRecord），新的一輪放回去（Cycle.onApply）
//  ・舊存檔第一次讀到時，這一輪已經走進那一層的直接給鑰匙；繼承畫面多一列「鑰匙」
// ============================================================
const KEY101 = {
  // 帶鑰匙的異種（本體的 id）：d 深層、b 底層
  // 深層照「前面樓層出現時的等級 × 生命 × 攻擊」挑最強的；月宮兔將和星砂蛾后、九天雷鵬和千漏玄龜差很少
  CARRIER: {
    quarry: { d: 'scorpion', b: 'oreghoul' },
    tomb: { d: 'boneknight', b: 'firesteed' },
    fox: { d: 'foxguard', b: 'icegolem' },
    mech: { d: 'puppet', b: 'gearvine' },
    sword: { d: 'swordghost', b: 'swordbamboo' },
    star: { d: 'jaderabbit', b: 'starbones' },
    hulao: { d: 'banneret', b: 'beaconfire' },
    xia: { d: 'xiacarp', b: 'hazenewt' },
    guixu: { d: 'lanternfish', b: 'bloodcoral' },
    jing: { d: 'regretwisp', b: 'shadowhound' },
    yunque: { b: 'thunderroc' },
  },
  LAYER: { d: '深層', b: '底層' },
  WHY: {
    d: '通往深層的路被封住了。這一帶好像有哪隻異種身上帶著鑰匙。',
    b: '通往底層的路被封住了。這一帶好像有哪隻異種身上帶著鑰匙。',
  },
  P: 0.25,   // v102：還沒拿到鑰匙時，每一場遇到帶鑰匙異種的機會（異香丹不影響這個數字）
  TIP: '這隻異種身上好像有通往某處的鑰匙……',
  skip: ['jie'],
  bossOf(f) { return (f && f.lair39) || (typeof Warp !== 'undefined' && Warp.bossOf ? Warp.bossOf(f) : null); },
  // 這座祕境現在有哪幾道鎖：[{ layer, fi, carrier }]（三周目接上底層以後才有底層那一道）
  locks(areaId) {
    const A = typeof DUNGEONS !== 'undefined' && DUNGEONS[areaId], C = KEY101.CARRIER[areaId];
    if (!A || A.town || !C || KEY101.skip.includes(areaId) || !Array.isArray(A.floors)) return [];
    const out = [];
    A.floors.forEach((f, i) => {
      const boss = KEY101.bossOf(f);
      if (!boss || !ENEMIES[boss]) return;
      // 2026-12-16：最終主線的頭目（fin，例如倒影城的砂衛・此刻）不算鎖，否則鎖會往前移到帶鑰匙異種出不來的樓層
      if (ENEMIES[boss].fin) return;
      const layer = ENEMIES[boss].c3 ? 'b' : 'd';
      if (C[layer] && !out.some(x => x.layer === layer)) out.push({ layer, fi: i, carrier: C[layer] });
    });
    return out;
  },
  k(areaId, layer) { return layer === 'b' ? areaId + ':b' : areaId; },
  st() {
    if (!G.keys101 || typeof G.keys101 !== 'object') {
      G.keys101 = {};
      const reach = (G.dungeon && G.dungeon.reach) || {};
      for (const a in DUNGEONS) for (const L of KEY101.locks(a)) if ((reach[a] || 0) > L.fi) G.keys101[KEY101.k(a, L.layer)] = KEY101.stamp();
    }
    return G.keys101;
  },
  has(areaId, layer) { return !!KEY101.st()[KEY101.k(areaId, layer)]; },
  stamp() { return { c: typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : (G.cycle || 1), d: G.day || 0 }; },
  count(rec) { const k = rec && rec.carry && rec.carry.keys101; return k && typeof k === 'object' ? Object.keys(k).length : 0; },
  // 要進第 fi 層（從 0 算）會被哪一道鎖擋住（沒有就回傳 null）
  blocks(areaId, fi) { return KEY101.locks(areaId).find(L => L.fi === fi && !KEY101.has(areaId, L.layer)) || null; },
  isCarrier(id) { return Object.values(KEY101.CARRIER).some(c => c.d === id || c.b === id); },
  // 這一層還沒拿到鑰匙、帶鑰匙的那種異種會出現的話，回傳牠的 id
  want(r) {
    if (!r || r.arena || !r.area || r.area.town) return null;
    const f = r.area.floors && r.area.floors[r.fi];
    const ids = ((f && f.enemies) || []).map(e => Array.isArray(e) ? e[0] : (e && e.id) || e);
    const hid = KEY101.hide(r);
    const L = KEY101.locks(r.areaId).find(x => x.fi > r.fi && !KEY101.has(r.areaId, x.layer) && ids.includes(x.carrier) && !hid.includes(x.carrier));
    return L ? L.carrier : null;
  },
  // v192seal（作者 2026-12-23「這句話一定要出現在打異種前」）：走到王前房間、演過「被擋住的入口」那一段（Path109.sealLines）以前，
  //   帶鑰匙的異種不會出現，在牠出沒的別層也一樣。回傳這座祕境現在先不出現的異種
  hide(r) {
    if (!r || r.arena || !r.area || r.area.town) return [];
    return KEY101.locks(r.areaId).filter(L => !KEY101.has(r.areaId, L.layer) && !Path109.found(r.area.floors[L.fi])).map(L => L.carrier);
  },
  // 樓層的妖物名單拿掉先不出現的異種（箱子裡跳出來的異種用；全部都拿掉就照原本的）
  foes(r, list) { const hid = KEY101.hide(r), L = list.filter(e => !hid.includes(Array.isArray(e) ? e[0] : e)); return L.length ? L : list; },
  give(areaId, L, b) {
    if (KEY101.has(areaId, L.layer)) return false;
    KEY101.st()[KEY101.k(areaId, L.layer)] = KEY101.stamp();
    const A = DUNGEONS[areaId], where = A.name + KEY101.LAYER[L.layer];
    const nm = (b && b.name) || (typeof Elite86 !== 'undefined' ? Elite86.name(b.id) : '異種');
    if (typeof Explore !== 'undefined' && Explore.log) Explore.log(`🗝 ${nm}身上掉下一把鑰匙，通往${where}的路打開了。`, 'good');
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (r && r.gain && Array.isArray(r.gain.other)) r.gain.other.push(`鑰匙（${A.name}・${KEY101.LAYER[L.layer]}）`);
    return true;
  },
  // 像素鑰匙（金色，深色描邊）
  PIX: ['.oooo.......', 'ollggo......', 'og..gooooooo', 'og..gggggggo', 'oggggooogogo', '.oooo..ogogo', '........o.o.'],
  COL: { o: '#5a3a10', g: '#e8b838', l: '#fff0a0' },
  icon(px) {
    const W = 12, H = KEY101.PIX.length, w = px || 14, h = Math.round(w * H / W);
    let rects = '';
    KEY101.PIX.forEach((row, y) => [...row].forEach((ch, x) => { if (KEY101.COL[ch]) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${KEY101.COL[ch]}"/>`; }));
    return `<svg class="k101-ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${w}" height="${h}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  },
};

(function () {
  if (typeof Explore === 'undefined' || typeof DUNGEONS === 'undefined') return;
  const warn = (e) => { if (typeof console !== 'undefined') console.warn('v101key', e); };

  // ---------- 往下走：深層、底層要有鑰匙 ----------
  const ds0 = Layers.below('Explore.deeperState', 'v101key', Explore);
  Layers.add('Explore.deeperState', 'v101key', function (r) {
    const d = ds0.apply(this, arguments);
    try {
      const rr = r || Explore.run, L = d && d.ok && rr && !rr.arena ? KEY101.blocks(rr.areaId, rr.fi + 1) : null;
      if (L) return Object.assign({}, d, { ok: false, why: KEY101.WHY[L.layer], key101: L.layer });
    } catch (e) { warn(e); }
    return d;
  }, Explore);

  // ---------- 縮地符：一樣要有鑰匙 ----------
  if (typeof Warp !== 'undefined' && Warp.check) {
    const wc0 = Layers.below('Warp.check', 'v101key', Warp);
    Layers.add('Warp.check', 'v101key', function (areaId, fi) {
      const out = wc0.apply(this, arguments);
      try { const L = out && out.ok ? KEY101.blocks(areaId, fi) : null; if (L) return { ok: false, why: KEY101.WHY[L.layer] }; } catch (e) { warn(e); }
      return out;
    }, Warp);
  }

  // ---------- 還沒拿到鑰匙：每一場有 25% 是帶鑰匙的異種（v102） ----------
  // 原本（v101）是沒抽中異種時再抽一次讓機會加倍，但同一層有兩種異種時，帶鑰匙的那種只分到一半，
  // 量起來每場大約一成。v102 改成先決定這一場是不是牠：25% 是牠；另外 75% 照原本的機會遇異種，但不會是牠。
  if (Explore.ngElite && Explore.encounter) {
    const ng0 = Layers.below('Explore.ngElite', 'v101key', Explore);
    Layers.add('Explore.ngElite', 'v101key', function () {
      const o = ng0.apply(this, arguments);
      try {
        const r = Explore.run, cid = KEY101.want(r);
        if (typeof Elite86 === 'undefined') return o;
        if (!cid) { const h = KEY101.hide(r).find(specOf); return h ? Object.assign({}, o, { k101: h, k101on: false }) : o; }   // v192：先不出現，換成別的異種或一般妖物
        return Object.assign({}, o, { k101: cid, k101on: Math.random() < KEY101.P });
      } catch (e) { warn(e); }
      return o;
    }, Explore);
    // 這一層寫的帶鑰匙異種（等級照這一層的寫法）
    const specOf = (cid) => {
      const f = Explore.floorDef ? Explore.floorDef() : null;
      const e = ((f && f.enemies) || []).find(x => (Array.isArray(x) ? x[0] : (x && x.id) || x) === cid);
      return e ? (Array.isArray(e) ? { id: e[0], L: e[1] } : { id: cid }) : null;
    };
    // 這一層別的異種（不挑 cid）
    const otherPick = (cid) => {
      const f = Explore.floorDef ? Explore.floorDef() : null;
      const L = ((f && f.enemies) || []).map(x => (Array.isArray(x) ? { id: x[0], L: x[1] } : { id: x }))
        .filter(m => m.id !== cid && Elite86.isVar(m.id));
      return L.length ? Object.assign({}, U.pick(L)) : null;
    };
    const enc0 = Layers.below('Explore.encounter', 'v101key', Explore);
    Layers.add('Explore.encounter', 'v101key', function (spec, opts, loot) {
      if (!opts || !opts.k101) return enc0.apply(this, arguments);
      const cid = opts.k101, on = !!opts.k101on;
      let o = Object.assign({}, opts);
      delete o.k101; delete o.k101on;
      try {
        if (on) {
          const pick = specOf(cid);
          if (pick) return enc0.call(this, pick, Object.assign(o, { elite: true, el86: true }), loot);
        } else if (o.el86) {
          // 這一場照原本的機會是異種：換成這一層別的異種，沒有就當一般妖物
          const id = typeof spec === 'string' ? spec : spec && spec.id;
          if (id === cid || !Elite86.isVar(id)) {
            const alt = otherPick(cid);
            if (alt) spec = alt;
            else { delete o.el86; delete o.elite; }
          }
        }
      } catch (e) { warn(e); }
      return enc0.call(this, spec, o, loot);
    }, Explore);
  }

  // ---------- 打倒帶鑰匙的異種：拿到鑰匙 ----------
  if (typeof Bestiary !== 'undefined' && Bestiary.kill) {
    const k0 = Layers.below('Bestiary.kill', 'v101key', Bestiary);
    Layers.add('Bestiary.kill', 'v101key', function (b) {
      const out = k0.apply(this, arguments);
      try {
        const r = Explore.run;
        if (b && b.el86 && r && !r.arena && typeof Elite86 !== 'undefined' && Elite86.isVar(b.id)) {
          const L = KEY101.locks(r.areaId).find(x => x.carrier === b.id && !KEY101.has(r.areaId, x.layer));
          if (L) KEY101.give(r.areaId, L, b);
        }
      } catch (e) { warn(e); }
      return out;
    }, Bestiary);
  }

  // ---------- 圖鑑：帶鑰匙的異種 ----------
  if (typeof Elite86 !== 'undefined') {
    const c0 = Layers.below('Elite86.card', 'v101key', Elite86);
    Layers.add('Elite86.card', 'v101key', function (id) {
      const h = c0.apply(this, arguments);
      if (typeof h !== 'string' || !KEY101.isCarrier(id)) return h;
      const at = h.lastIndexOf('</button>');
      return at >= 0 ? h.slice(0, at) + `<i class="k101">${KEY101.icon(18)}</i>` + h.slice(at) : h;
    }, Elite86);
    const dt0 = Layers.below('Elite86.detail', 'v101key', Elite86);
    Layers.add('Elite86.detail', 'v101key', function (id) {
      const h = dt0.apply(this, arguments);
      if (typeof h !== 'string' || !KEY101.isCarrier(id)) return h;
      const at = h.indexOf('</h3>');
      return at >= 0 ? h.slice(0, at + 5) + `<p class="k101-tip">${KEY101.icon(16)}${KEY101.TIP}</p>` + h.slice(at + 5) : h;
    }, Elite86);
    const dl0 = Layers.below('Elite86.dropList', 'v101key', Elite86);
    Layers.add('Elite86.dropList', 'v101key', function (id) {
      const out = dl0.apply(this, arguments);
      if (Array.isArray(out) && KEY101.isCarrier(id) && !out.some(x => x && x.k === 'key101')) out.unshift({ k: 'key101', name: '鑰匙', rate: '' });
      return out;
    }, Elite86);
  }
  if (typeof Bestiary !== 'undefined' && Bestiary.dropIcon) {
    const di0 = Layers.below('Bestiary.dropIcon', 'v101key', Bestiary);
    Layers.add('Bestiary.dropIcon', 'v101key', function (x) {
      if (x && x.k === 'key101') return { ic: KEY101.icon(16), name: x.name };
      return di0.apply(this, arguments);
    }, Bestiary);
  }

  // ---------- 鑰匙帶到下一輪 ----------
  if (typeof Cycle !== 'undefined' && Cycle.onRecord && Cycle.onApply) {
    Cycle.onRecord(function (r) {
      if (!r || !r.carry || typeof G === 'undefined' || !G) return;
      r.carry.keys101 = JSON.parse(JSON.stringify(KEY101.st()));
    }, 'v101key.js');
    Cycle.onApply(function (g, rec) {
      const k = rec && rec.carry && rec.carry.keys101;
      g.keys101 = k && typeof k === 'object' ? JSON.parse(JSON.stringify(k)) : {};
    }, 'v101key.js');
    // 繼承畫面：多一列「鑰匙」
    if (typeof Cycle.summaryHTML === 'function') {
      const sm0 = Layers.below('Cycle.summaryHTML', 'v101key', Cycle);
      Layers.add('Cycle.summaryHTML', 'v101key', function (rec) {
        const h = sm0.apply(this, arguments), n = KEY101.count(rec);
        if (typeof h !== 'string' || !n) return h;
        const row = `<div class="ih-row on sum"><b>🗝 鑰匙</b><span class="ih-cost">深層、底層的鑰匙 ${n} 把</span><small>之後每一輪都不用再找</small></div>`;
        return h.replace(/(<div class="ih-list">[\s\S]*?)(<\/div>\s*<p class="hint">這一輪)/, `$1${row}$2`);
      }, Cycle);
    }
  }
})();

;
// ===== [v102tune.js] 三周目十一隻隱藏頭目的生命、攻擊、防禦 ×1.3225（`BOSS102.UP`、個別的在 `BOSS102.EACH`） =====
// 用途：三周目的十一隻隱藏頭目再強一點（2026-12-14，使用者看完鑰匙版完整測試後的決定）
// ============================================================
//  ・生命、攻擊、防禦再 ×1.3225（v103 先從 1.05 改成 1.15，量過以後再 ×1.15）
//    破陣鬼將、沉淵古鯨只再 ×1.1（×1.265）；九霄鸞鳥維持 ×1.15，生命和攻擊再降 3%（×1.1155）
//    生命、攻擊乘進 LV97.TUNE 第三輪那一格，防禦開打時乘（BOSS102.mul）
//  ・這一段以前還有 SK102：在 SK97 之後把幾個人的倍率再加減 0.05～0.15。2026-12-30 併進 battle-10 的 SK97.SET，夥伴的倍率只有那一張表
//  （載入順序：放在 v97boss、v101boss 之後）
// ============================================================

// ---------- 三周目的隱藏頭目再強一點 ----------
const BOSS102 = {
  UP: 1.3225,   // v103：原本 1.05 → 1.15 → 再 ×1.15（使用者決定）
  // 個別頭目另外的倍率（使用者決定）：×1.15 時破陣鬼將勝率 83%、沉淵古鯨 88%，只再 ×1.1；九霄鸞鳥 40%，維持 1.15，生命和攻擊再降 3%
  EACH: {
    wargeneral: { hp: 1.265, atk: 1.265, def: 1.265 },
    deepwhale: { hp: 1.265, atk: 1.265, def: 1.265 },
    luanbird: { hp: 1.1155, atk: 1.1155, def: 1.15 },
  },
  mul(id, k) { const e = BOSS102.EACH[id]; return e && Number.isFinite(e[k]) ? e[k] : BOSS102.UP; },
  LIST: ['emberwyrm', 'ferrylord', 'frostfox', 'tianshu', 'skyblade', 'meteorhound', 'wargeneral', 'luanbird', 'deepwhale', 'wuxiang', 'bellsoul'],
  on(id) { return BOSS102.LIST.includes(id); },
};
(function () {
  if (typeof LV97 === 'undefined' || !LV97.TUNE) return;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  // 生命、攻擊：乘進 TUNE 第三輪那一格（第四輪以後也用這一格）
  for (const id of BOSS102.LIST) {
    const T = LV97.TUNE[id] || (LV97.TUNE[id] = {});
    const v = T[3] || [1, 1];
    T[3] = [r3(v[0] * BOSS102.mul(id, 'hp')), r3(v[1] * BOSS102.mul(id, 'atk'))];
  }
  // 防禦：開打時乘（每場只乘一次，比武不算）
  if (typeof Explore === 'undefined' || !Explore.passiveAuras) return;
  const pa0 = Layers.below('Explore.passiveAuras', 'v102tune', Explore);
  Layers.add('Explore.passiveAuras', 'v102tune', function (b) {
    try {
      const r = Explore.run;
      if (b && b.boss && !b._d102 && BOSS102.on(b.id) && r && !r.arena && !(b.d && b.d.arena)) {
        b._d102 = true;
        if (Number.isFinite(b.def)) b.def *= BOSS102.mul(b.id, 'def');
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v102tune', e); }
    return pa0.apply(this, arguments);
  }, Explore);
})();

;
// ===== [v102out.js] 體力藥可以帶出門（包 `Pot100.carryable`、`Bag39.items`） =====
// ============================================================
//  v102：外出和圖鑑的三個改動（2026-12-14）
//  ・體力藥（行軍散、健步丸、神行丹）可以帶出門：算在出門帶的五種藥裡，探索時在道具欄吃，全隊體力回復
//    （包 Pot100.carryable、Bag39.items；吃的方式照 v48gear 的 Bag39.use，夜晚的「服丹」照舊能吃）
//  ・新法寶「不眠心核」：二周目起偃甲巨像第一次倒下時拿到，夜間探索可行動次數 +2（最晚回來的時刻往後一個時辰）
//    （FABAO.bumian；包 State.outEnd、Fabao.give；一周目打倒不給；正在外面時拿到，這一趟就多兩次）
//    v103 改過：原本叫「不歸香爐」、冥河擺渡人給（FABAO.bugui，沒有發佈過），使用者改成偃甲巨像、二周目才給
//    圖示 f38:bumian 用 v51 的畫法另外畫一顆齒輪圈裡的晶核
//  ・圖鑑：還沒遇過的妖物、異種點開，也寫出沒的地方（包 Bestiary.detail）
//    一周目不寫二周目才開的祕境、三周目以前不寫三周目的樓層；祕境裡一隻都沒遇過時只寫「？？？（祕境）」
//  （載入順序：放在 v25balance、v48gear、v86elite、v100pot、v101key 之後）
// ============================================================

// ---------- 體力藥可以帶出門 ----------
(function () {
  if (typeof Pot100 === 'undefined' || typeof POTIONS === 'undefined' || typeof POT100 === 'undefined') return;
  const isSta = (k) => !!(POTIONS[k] && POTIONS[k].sta100);
  const c0 = Layers.below('Pot100.carryable', 'v102out', Pot100);
  Layers.add('Pot100.carryable', 'v102out', function (k) { return isSta(k) || c0.apply(this, arguments); }, Pot100);
  for (const k in POT100.sta) if (POTIONS[k]) POTIONS[k].desc = `體力 +${POT100.sta[k].sta}（夜晚、外出都能吃）`;
  // v100pot 把體力藥從探索的道具欄拿掉，這裡放回去（沒帶的藥出門時已經收起來，數量是 0，不會出現）
  if (typeof Bag39 !== 'undefined' && Bag39.items) {
    const it0 = Layers.below('Bag39.items', 'v102out', Bag39);
    Layers.add('Bag39.items', 'v102out', function (r) {
      const L = it0.apply(this, arguments);
      try {
        const rr = r || (typeof Explore !== 'undefined' && Explore.run);
        if (Array.isArray(L) && rr && !rr.arena && G && G.potions) {
          for (const k in POT100.sta) if ((G.potions[k] || 0) > 0 && !L.some(x => x && x.pk === k)) L.push({ k: 'p:' + k, pk: k });
        }
      } catch (e) { if (typeof console !== 'undefined') console.warn('v102out', e); }
      return L;
    }, Bag39);
  }
})();

// ---------- 法寶「不眠心核」（v103：原本叫不歸香爐、冥河擺渡人給；改成二周目起偃甲巨像給） ----------
(function () {
  if (typeof FABAO === 'undefined' || typeof Fabao === 'undefined') return;
  if (!FABAO.bumian) FABAO.bumian = {
    name: '不眠心核', icon: '核', boss: 'colossus', effect: '夜間探索可行動次數 +2',
    desc: '藏在偃甲巨像胸口最深處的一顆小心核，一直嗡嗡地轉，從來沒有停過。把它帶在身上，人也會跟著睡不著，走到半夜還是很有精神。',
  };
  // 二周目起才給：那時夥伴多了，晚上就算不休息，早上也有人顧店（使用者 2026-12-14 決定）
  const cyc = () => (typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : ((typeof G !== 'undefined' && G && G.cycle) || 1));
  // 最晚回來的時刻往後 60 分鐘（每次行動 30 分鐘，等於多兩次）
  if (typeof State !== 'undefined' && State.outEnd) {
    const oe0 = Layers.below('State.outEnd', 'v102out', State);
    Layers.add('State.outEnd', 'v102out', function () { const v = oe0.apply(this, arguments); return Fabao.has('bumian') ? v + 60 : v; }, State);
  }
  const give0 = Layers.below('Fabao.give', 'v102out', Fabao);
  Layers.add('Fabao.give', 'v102out', function (k) {
    if (k === 'bumian' && cyc() < 2) return false;      // 一周目打倒偃甲巨像不給（v25balance 的 sync、Explore.win 都經過這裡）
    const out = give0.apply(this, arguments);
    try {
      // 正在外面時拿到：這一趟就多兩次
      const r = typeof Explore !== 'undefined' && Explore.run;
      if (out && k === 'bumian' && r && !r.arena && !r.over && Number.isFinite(r.maxSlots)) {
        r.maxSlots += 2;
        if (!Explore.headless && Explore.render) Explore.render();
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v102out', e); }
    return out;
  }, Fabao);
  // 圖示：銅色齒輪圈裡一顆發青光的晶核（v51 的 24×24 畫法）
  if (typeof ICON38 !== 'undefined' && !ICON38['f38:bumian']) {
    if (typeof Icon51 !== 'undefined' && Icon51.renderSpec) {
      const spec = [(P) => {
        P.r(10.4, 1.4, 3.2, 3, 'a').r(10.4, 19.6, 3.2, 3, 'a').r(1.4, 10.4, 3, 3.2, 'a').r(19.6, 10.4, 3, 3.2, 'a');
        P.r(4, 4, 3, 3, 'a').r(17, 4, 3, 3, 'a').r(4, 17, 3, 3, 'a').r(17, 17, 3, 3, 'a');
        P.e(12, 12, 8.8, 8.8, 'a');
        P.e(12, 12, 6.2, 6.2, 'b');
        P.t(12, 5.6, 7.6, 12, 16.4, 12, 'c').t(7.6, 12, 16.4, 12, 12, 18.4, 'C');
        P.l(11.2, 7.6, 9.2, 11, 'w', 1).l(13.2, 13.4, 14.4, 12.2, 'e', 1);
      }, { a: '#b8863a', b: '#3a2a20' }, Icon51.fxGlint([[18, 3], [5, 19]], '#c8fbff')];
      ICON38['f38:bumian'] = { canvas: () => Icon51.renderSpec(spec, 16) };
    } else if (ICON38['f38:xugeng']) ICON38['f38:bumian'] = ICON38['f38:xugeng'];
  }
})();

// ---------- 圖鑑：還沒遇過的也寫出沒地點 ----------
const Where102 = {
  cyc() { return typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : ((typeof G !== 'undefined' && G && G.cycle) || 1); },
  // 這座祕境有沒有遇過任何一隻（跟圖鑑分區標題「？？？（祕境）」的判斷一樣）
  metArea(a) { return Bestiary.ids().some(id => Bestiary.areaOf(id) === a && Bestiary.get(id)); },
  // el：異種
  rows(id, el) {
    const c = Where102.cyc(), out = [], seen = new Set();
    for (const w of Bestiary.where(id) || []) {
      const A = w && typeof DUNGEONS !== 'undefined' ? DUNGEONS[w.area] : null;
      if (!A) continue;
      if (c < 2 && typeof NG_AREAS !== 'undefined' && NG_AREAS.includes(w.area)) continue;
      const f = (A.floors || []).find(x => x && x.id === w.floor);
      if (f && f.c3 && c < 3) continue;
      const hide = A.secret && !Where102.metArea(w.area);
      const txt = hide ? '？？？（祕境）' : w.name;   // v103：圖鑑不寫等級
      if (seen.has(txt)) continue;
      seen.add(txt);
      out.push(txt);
    }
    return out;
  },
};
(function () {
  if (typeof Bestiary === 'undefined' || !Bestiary.detail) return;
  const d0 = Layers.below('Bestiary.detail', 'v102out', Bestiary);
  Layers.add('Bestiary.detail', 'v102out', function (id) {
    const h = d0.apply(this, arguments);
    try {
      if (typeof h !== 'string' || !id || h.indexOf('<b>出沒</b>') >= 0) return h;
      const el = typeof id === 'string' && id.indexOf('el:') === 0, key = el ? id.slice(3) : id;
      const E = typeof Elite86 !== 'undefined' ? Elite86 : null;
      if (el ? (E && E.met(key)) : Bestiary.get(key)) return h;
      const rows = Where102.rows(key, el);
      if (!rows.length) return h;
      const row = `<div class="bx-row"><b>出沒</b>${rows.join('、')}</div>`;
      return h.replace(/<p class="hint">還沒遇過這種(?:妖物|異種)。/, m => row + m);
    } catch (e) { if (typeof console !== 'undefined') console.warn('v102out', e); return h; }
  }, Bestiary);
})();

;
// ===== [v103tomb.js] 荒山古墓拿掉白骨精兵、屍煞犬，十種妖物照樓層平均排開（`TOMB103.FLOORS`，一周目 18～52） =====
// ============================================================
//  v103：荒山古墓重新排妖物，帶鑰匙的異種在頭目前兩張圖都會出現（2026-12-14）
//  ・荒山古墓拿掉白骨精兵、屍煞犬，剩下十種妖物照樓層平均排開（TOMB103.FLOORS）：
//    每一層兩種新的，再加上一層的第二種；等級從 18 平均往上到 52（一周目，二三周目照 v72 的表換算）
//    樓層的建議等級不動（18、25、32、40、48，殭屍王那一層 58）
//  ・白骨精兵、屍煞犬還留在 ENEMIES 裡，但改成列舉不到（不進圖鑑、萬象之卷也不算）：
//    白骨精兵的身體還借給三周目的忘川骨卒、望星枯骨畫圖（v88deep、v90mon 用 ENEMIES[ref88]），不能刪；
//    冥河擺渡人召喚的屍煞犬換成噬魂野犬（BOSS55.T.ferrylord.call）
//  ・帶鑰匙的異種（KEY101.CARRIER）在鎖住的那一層前面兩張圖都會出現：少的那一張補上牠，
//    等級照那一張圖原本最強的妖物（異種的等級本來就照樓層算）。三周目的底層要等 Heaven.sync 接上才補
//  （熔岩石魔 Lv40、炎魂 Lv37 改在 v99quarry.js，殭屍王 Lv60 改在 v38bal.js）
//  （載入順序：放在 v55boss、v72boss、v88deep、v89deep、v90mon、v101key 之後）
// ============================================================
const TOMB103 = {
  // 樓層 id → [妖物, 一周目等級]
  FLOORS: {
    g1: [['wisp', 18], ['wilddog', 22]],
    g2: [['vine', 25], ['owl', 29], ['wilddog', 25]],
    g3: [['zombie', 32], ['ghostfire', 36], ['owl', 32]],
    g4: [['wraith', 40], ['boneknight', 44], ['ghostfire', 40]],
    g5: [['tombguard', 48], ['zgeneral', 52], ['boneknight', 48]],
  },
  GONE: ['skeleton', 'ghoul'],
  CALL: { ferrylord: { from: 'ghoul', to: 'wilddog' } },
  added: [],   // 補上帶鑰匙異種的紀錄：'祕境/樓層 id/妖物'
};

(function () {
  if (typeof DUNGEONS === 'undefined' || typeof ENEMIES === 'undefined') return;
  const T = TOMB103, warn = (e) => { if (typeof console !== 'undefined') console.warn('v103tomb', e); };
  const idOf = (e) => (Array.isArray(e) ? e[0] : (e && e.id) || e);

  // ---------- 一、荒山古墓的妖物 ----------
  try {
    const A = DUNGEONS.tomb;
    for (const f of (A && A.floors) || []) {
      if (!f || f.c3 || !T.FLOORS[f.id] || f._t103) continue;
      f._t103 = true;
      f.enemies = T.FLOORS[f.id].map((e) => e.slice());
    }
  } catch (e) { warn(e); }

  // ---------- 二、拿掉的兩種：留著給別的妖物借身體，但列舉不到 ----------
  for (const id of T.GONE) {
    if (!Object.prototype.hasOwnProperty.call(ENEMIES, id)) continue;
    try { Object.defineProperty(ENEMIES, id, { value: ENEMIES[id], enumerable: false, configurable: true, writable: true }); } catch (e) { warn(e); }
  }
  if (typeof BOSS55 !== 'undefined' && BOSS55.T) {
    for (const b in T.CALL) {
      const t = BOSS55.T[b], c = T.CALL[b];
      if (!t) continue;
      for (const k of ['start', 'call']) if (Array.isArray(t[k])) t[k] = t[k].map((x) => (x === c.from ? c.to : x));
    }
  }

  // ---------- 三、帶鑰匙的異種：鎖住的那一層前面兩張圖都要有牠 ----------
  // KEY101.locks 會經過 Warp.bossOf，Warp 的函式又會先叫 Heaven.sync：用 busy 擋住繞回來的那一次
  let busy = false;
  T.ensure = function () {
    if (typeof KEY101 === 'undefined' || busy) return 0;
    busy = true;
    try { return T._ensure(); } finally { busy = false; }
  };
  T._ensure = function () {
    let n = 0;
    for (const a in KEY101.CARRIER) {
      const A = DUNGEONS[a];
      if (!A || !Array.isArray(A.floors)) continue;
      for (const L of KEY101.locks(a)) {
        for (const fi of [L.fi - 2, L.fi - 1]) {
          const f = A.floors[fi];
          if (!f || !Array.isArray(f.enemies) || !f.enemies.length || KEY101.bossOf(f)) continue;
          if (f.enemies.some((e) => idOf(e) === L.carrier)) continue;
          const lvs = f.enemies.map((e) => (Array.isArray(e) ? e[1] : ENEMIES[idOf(e)] && ENEMIES[idOf(e)].L)).filter(Number.isFinite);
          const lv = lvs.length ? Math.max.apply(null, lvs) : (Number.isFinite(f.lv) ? f.lv : (ENEMIES[L.carrier] && ENEMIES[L.carrier].L) || 1);
          f.enemies = f.enemies.concat([[L.carrier, lv]]);
          T.added.push(a + '/' + f.id + '/' + L.carrier);
          n++;
        }
      }
    }
    if (n && typeof Bestiary !== 'undefined') Bestiary._where = null;
    return n;
  };
  try { T.ensure(); } catch (e) { warn(e); }
  if (typeof Heaven !== 'undefined' && Heaven.sync) {
    // 三周目的樓層接上（或拿掉）的時候才需要再補一次
    const hs0 = Layers.below('Heaven.sync', 'v103tomb', Heaven);
    let last = null;
    Layers.add('Heaven.sync', 'v103tomb', function () {
      const out = hs0.apply(this, arguments);
      if (Heaven.on !== last && !busy) { last = Heaven.on; try { T.ensure(); } catch (e) { warn(e); } }
      return out;
    }, Heaven);
  }
  if (typeof Bestiary !== 'undefined') Bestiary._where = null;
})();

;
// ===== [v105gear.js] 異種掉落的功能裝備：兵器 7、防具 8、飾品 16（`GEAR105.W`／`A`／`T`，`unique`＋`e1… =====
// 用途：異種掉落的功能裝備：兵器 7、防具 8、飾品 16（`GEAR105.W`／`A`／`T`，`unique`＋`e105`，每件有 `fx105` 效果和 `note105` 說明），隨機遇到的異種（帶鑰匙的也算）各掉一件、打贏 20%（`GEAR105.DROP`，劇情精英戰、比武、重播不掉）；鐵匠鋪、飾品攤、防具鋪、頭目掉落都抽不到（包 `Armory.pick`、`Gear.pick`、`Armor.pick`、`Loot52.pool`）；效果只在祕境戰鬥算（`Gear105.on`），掛在 `Explore.memberDo`／`hitEnemy`／`hitAdd`／`enemyHit`／`addAttack`／`enemyMain`／`dodged`／`mitigate`／`round`／`roundEnd`／`memberAct`／`qiCost`、`HP42.pick`／`hurt`／`healOne`、`Gear.order`；圖鑑異種掉落多一行（包 `Elite86.dropList`、`Bestiary.dropIcon`、`Bestiary.kill`），圖示借舊圖換色（`Icon51`）
// ============================================================
//  v105：異種身上掉的功能裝備（兵器 7、防具 8、飾品 16，2026-12-14）
//  ・每一件除了能力，還有一個會改變打法的效果（fx105），說明文字放在 note105
//    例如普通攻擊吸血、不會中毒、被魅惑馬上清醒、開戰張開護甲、倒下自己站起來、打散頭目蓄力
//  ・掉落：隨機遇到的異種（寶箱跳出來的、帶鑰匙的也算），每一種異種固定掉一件，打贏 GEAR105.DROP（20%）
//    v111：帶傳說裝備的五種異種，傳說那件改成 GEAR105.DROP_LEG（5%），另外多帶一件稀世裝備（second: true，GEAR105.DROP 20%），
//    兩件各擲各的，可以一次拿到兩件（GEAR105.FROM2）
//    v111：兵器偏武力，龍鬚棍改成龍鬚拂塵、冥火戟改成冥火鈴（靈力）；新的效果 spell（招式的傷害提高，在 dmgK 算）
//    劇情裡的精英戰（有 after 的）、赤鱗蜥王和百屍陣不掉；比武、頭目戰重播也不掉
//    沒有分到裝備的異種：萬刃竹王、星袍骨王、狼煙火魁（31 件分給 34 種異種，前期的掉低階、後期的掉高階）
//  ・這些裝備只從異種身上掉：不進鐵匠鋪、飾品攤、防具鋪、每日進貨、夜行貨郎、古玩童，頭目的掉落表也不抽（e105＋unique）
//  ・效果只在祕境的戰鬥裡算，比武不算（能力照加）。珍品以上一樣帶到下一輪
//  ・圖鑑：異種的掉落清單多一行這件裝備；圖示借舊的兵器、飾品圖換顏色（Icon51）
//  ・接法（都在這支檔案載入時包，排在 v66replay 的種子亂數外層之內）：
//    Explore.memberDo／hitEnemy／hitAdd：出手的加成和打中後的效果
//    Explore.enemyHit／addAttack／enemyMain／dodged／mitigate、HP42.pick／hurt／healOne：挨打這一邊
//    Explore.round／roundEnd／memberAct：開戰、回合開始和結束、解除異狀
//    Explore.qiCost、Gear.order：耗氣、開戰先手
//    Armory.drop、Elite86.dropList、Bestiary.kill／dropIcon：掉落和圖鑑
//  （載入順序：放在最後面，要在 v25stats、v31armor、v42hp、v42skill、v56elem、v65bal、v68skill、v86elite 之後）
// ============================================================
const GEAR105 = {
  DROP: 0.2,   // 打贏帶這件裝備的異種時，掉下來的機會
  DROP_LEG: 0.05,   // v111：傳說裝備的機會（稀世那件照 DROP，各擲各的）
  SLOT: { w: '兵器', a: '防具', t: '飾品' },
  // ---------- 兵器（數值是 999 刻度） ----------
  W: {
    shuya:    { name: '鼠牙匕',   kind: '刀', tier: 1, wu: 50, spd: 20,          el: 'tu',  from: 'rat',
      fx105: { pierce: true },
      note105: '普通攻擊無視敵人的防禦', lore: '用金齒鼠王的門牙磨成的短刀，連礦石都切得開。' },
    chijian:  { name: '劍痴遺劍', kind: '劍', tier: 2, wu: 85, agi: 15,          el: 'mo',  from: 'swordghost',
      fx105: { streak: { step: 0.1, max: 5 } },
      note105: '連續用普通攻擊，一下會比一下重（最多 +50%）', lore: '劍痴亡魂拿著這把劍練了三百年，劍越揮越順手。' },
    zhunu:    { name: '機蛛絲弩', kind: '弓', tier: 3, wu: 120, agi: 40,         el: 'jin', from: 'gearspider',
      fx105: { stun: { p: 0.25, boss: 0.3, txt: '被鋼絲纏住了' } },
      note105: '普通攻擊有機會把對手纏住一回合（頭目很難纏住）', lore: '用機蛛母肚子裡的機關改成的弩，射出去的箭後面拖著一條鋼絲。' },
    longxu:   { name: '龍鬚拂塵', kind: '扇', tier: 3, ling: 140, def: 30, hp: 5, el: 'shui', from: 'xiacarp',   // v111：龍鬚棍 → 靈力
      fx105: { exec: { hp: 0.3, mul: 1.4 } },
      note105: '對生命不到三成的對手，傷害 ×1.4', lore: '用龍門金鯉頭上的兩根龍鬚紮成的拂塵，一甩就會帶起一層水氣。' },
    rongmai:  { name: '熔脈重錘', kind: '錘', tier: 4, wu: 190, def: 40, agi: -20, hp: 8, el: 'huo', from: 'oreghoul',
      fx105: { shatter: { p: 0.3, boss: 0.15 } },
      note105: '普通攻擊有機會打碎對手的防禦', lore: '用礦脈屍王斗笠上的礦石熔成的錘子，錘頭摸起來還會燙手。' },
    minghuo:  { name: '冥火鈴',   kind: '鈴', tier: 4, ling: 190, spd: 30,       el: 'mo',  from: 'firesteed',   // v111：冥火戟 → 靈力
      fx105: { spell: 0.15, hitQi: 0.04 },
      note105: '招式的傷害 +15%；挨打時回一點真氣', lore: '把幽冥角駒的黑角掏空做成的鈴，一搖，鈴口就會冒出綠色的火。' },
    jiuxiaoji:{ name: '九霄雷戟', kind: '戟', tier: 5, wu: 250, spd: 60, hp: 8,  el: 'jin', from: 'thunderroc',
      fx105: { splash: { mul: 0.6, all: true, sure: true, txt: '引下的天雷也打中了' }, stun: { p: 0.12, boss: 0.3, txt: '被天雷電得動不了' } },
      note105: '普通攻擊會引下天雷，其他敵人也會被打到（六成傷害），偶爾會把對手電得動不了（頭目很難電住）', lore: '用九天雷鵬的翎骨打成的戟，一揮就會引下天雷。' },
    // v111：帶傳說裝備的異種多帶一件稀世（second）
    leiling:  { name: '雷翎符',   kind: '符', tier: 4, ling: 230, per: 40,       el: 'jin', from: 'thunderroc', second: true,
      fx105: { spell: 0.2 },
      note105: '招式的傷害 +20%', lore: '把九天雷鵬掉下來的小翎毛夾在符紙裡，畫出來的符都帶著雷聲。' },
    shanhu:   { name: '赤珊瑚鈴', kind: '鈴', tier: 4, ling: 210, def: 40, hp: 6, el: 'shui', from: 'bloodcoral', second: true,
      fx105: { drain: 0.06 },
      note105: '自己打出的傷害，有一小部分會替傷得最重的隊友回復生命', lore: '把血珊瑚旁邊長出來的小枝掏空做成的鈴，搖起來像潮水的聲音。' },
  },
  // ---------- 防具 ----------
  A: {
    xuangu:   { name: '玄骨甲',   tier: 1, def: 45, guard: 0.03, hp: 4,  el: 'mo',  from: 'boneknight',
      fx105: { immune: ['poison'] },
      note105: '不會中毒', lore: '用玄骨劍將的肋骨串成的甲。陰氣太重了，連毒氣都近不了身。' },
    huwei:    { name: '狐衛銀甲', tier: 2, def: 100, guard: 0.05, hp: 8, el: 'mo',  from: 'foxguard',
      fx105: { taunt: { w: 2.5, cut: 0.15 } },
      note105: '容易被妖物盯上；自己受到的傷害 -15%', lore: '白狐衛長守壇時穿的銀甲。穿上它往前面一站，妖物就只會盯著穿甲的人。' },
    tieyu:    { name: '鐵羽衣',   tier: 2, def: 85, guard: 0.05, hp: 5,  el: 'jin', from: 'swordcrow',
      fx105: { thorns: 0.2 },
      note105: '被打中時，會把兩成的傷害還給出手的妖物', lore: '用寒鐵鴉王的羽毛縫成的外衣，每一片羽毛都利得會割手。' },
    xuantie:  { name: '玄鐵披甲', tier: 3, def: 150, guard: 0.07, hp: 10, el: 'jin', from: 'puppet',
      fx105: { shield: 0.2 },
      note105: '開戰時會張開一層護甲，先擋下等於自己生命兩成的傷害', lore: '從玄鐵傀儡身上拆下來的玄鐵片，裡面的機關還會自己動。' },
    pantao:   { name: '蟠桃木甲', tier: 3, def: 110, ling: 40, guard: 0.06, hp: 8, el: 'mu', from: 'peachspirit',
      fx105: { immune: ['weak'], healUp: 0.3 },
      note105: '不會虛弱，受到的回復 +30%', lore: '用蟠桃樹王的樹皮做的甲，穿久了，身上會有桃子的香味。' },
    bingjia:  { name: '萬年冰甲', tier: 4, def: 260, spd: -30, guard: 0.09, hp: 16, el: 'shui', from: 'icegolem',
      fx105: { heavyCut: 0.35 },
      note105: '受到蓄力後的重擊時，傷害 -35%', lore: '用萬年冰像身上敲下來的冰做成的甲，怎麼烤都不會融化。' },
    qianjing: { name: '千鏡衣',   tier: 4, def: 190, agi: 50, guard: 0.08, hp: 9, el: 'wu', from: 'mirrorimp',
      fx105: { aoeCut: 0.3, dodgeCtr: 0.8 },
      note105: '受到群體招式時傷害 -30%；閃開攻擊時，鏡影會反擊', lore: '用千鏡妖身上的碎鏡縫成的衣服，每一塊鏡子照出來的人都不太一樣。' },
    qianlou:  { name: '千漏龜甲', tier: 5, def: 340, guard: 0.11, hp: 15, el: 'tu', from: 'clockturtle',
      fx105: { revive: 0.3 },
      note105: '倒下後，下一回合開始時自己站起來，回復三成生命（每場一次）', lore: '用千漏玄龜背上的龜殼做成的甲，上面漏壺裡的時間會倒流一次。' },
    kelou:    { name: '刻漏道袍', tier: 4, def: 170, ling: 70, guard: 0.08, hp: 9, el: 'tu', from: 'clockturtle', second: true,   // v111
      fx105: { immune: ['seal'], healUp: 0.2 },
      note105: '不會被封氣，受到的回復 +20%', lore: '把千漏玄龜脫下的舊殼磨成粉，織進布裡做成的道袍。穿在身上，連心跳都會慢下來。' },
  },
  // ---------- 飾品 ----------
  T: {
    xiewei:   { name: '蠍尾晶墜', tier: 1, per: 20,                from: 'scorpion',
      fx105: { psn: { p: 0.3, k: 0.2 } },
      note105: '普通攻擊有機會讓對手中毒', lore: '晶毒蠍后的尾刺，上面的晶毒還沒有退乾淨。' },
    sanmu:    { name: '三目石',   tier: 1, per: 25,                from: 'wilddog',
      fx105: { sure: true },
      note105: '攻擊不會被閃開', lore: '三目犬王額頭上那隻眼睛變成的石頭。帶在身上，什麼都看得清清楚楚。' },
    baimei:   { name: '紫霧菌絲', tier: 2, wu: 30,                 from: 'wildfox',
      fx105: { steal: 0.15 },
      note105: '普通攻擊打出的傷害，有一成五會變成自己的生命', lore: '紫霧菇王傘底下的菌絲，一沾到血就會往傷口裡面鑽。' },
    chihu:    { name: '赤狐香囊', tier: 2, ling: 30, agi: 20,      from: 'redfox',
      fx105: { immune: ['charm'] },
      note105: '被魅惑時馬上清醒過來', lore: '赤狐夫人隨身帶的香囊，湊近聞一下，腦子就會清醒過來。' },
    daoyao:   { name: '搗藥玉杵', tier: 2, def: 30, hp: 4,         from: 'jaderabbit',
      fx105: { regen: 0.02 },   // v125：0.04 → 0.02（裝備評測比同品高太多）
      note105: '每回合結束時，回復自己生命的 2%', lore: '月宮兔將搗藥用的小玉杵，掛在身上會慢慢散出藥香。' },
    xingsha:  { name: '星砂囊',   tier: 3, per: 50,                from: 'starmoth',
      fx105: { weak: { p: 0.35 } },
      note105: '普通攻擊有機會讓對手弱化', lore: '星砂蛾后翅膀上的星砂，撒出去會讓人睜不開眼睛。' },
    helin:    { name: '仙鶴翎',   tier: 3, agi: 50,                from: 'xiacrane',
      fx105: { lastStand: true },
      note105: '受到會讓自己倒下的攻擊時，留下一口氣（每場一次）', lore: '千歲仙鶴的一根長翎，據說能替人擋一次劫。' },
    huozong:  { name: '火鬃鈴',   tier: 3, spd: 60,                from: 'warhorse',
      fx105: { opener: 1.5 },
      note105: '開戰第一回合搶先出手，這一回合傷害 ×1.5', lore: '火鬃戰駒脖子上的銅鈴。鈴聲一響，就是要衝鋒了。' },
    canshuai: { name: '殘帥令',   tier: 3, wu: 40, per: 20,        from: 'banneret',
      fx105: { mark: 0.10 },   // v125：0.15 → 0.10（裝備評測比同品高太多）
      note105: '普通攻擊打中的對手會露出破綻，全隊打牠的傷害 +10%，到自己下一次出手為止', lore: '帥旗亡魂放在懷裡的令牌，上面的字到現在還看得清楚。' },
    jiaolei:  { name: '鮫淚黑珠', tier: 4, ling: 70, qi: 30,       from: 'jiaoghost',
      fx105: { immune: ['seal'], hitQi: 0.05 },
      note105: '不會被封氣，挨打時回一點真氣', lore: '黑珠鮫后哭出來的黑珍珠，握在手裡，心就會靜下來。' },
    mingdeng: { name: '冥燈墜',   tier: 4, per: 70,                from: 'lanternfish',
      fx105: { charge: { mul: 1.3, p: 0.35 } },
      note105: '對正在蓄力的對手傷害 +30%，普通攻擊有機會打散牠蓄起的力量', lore: '冥燈魚王頭上的那盞燈。對手偷偷蓄力的時候，拿它一照就看得出來。' },
    zhinian:  { name: '執念心結', tier: 4, wu: 50, ling: 50,       from: 'regretwisp',
      fx105: { desperate: { hp: 0.3, mul: 1.5 } },
      note105: '生命不到三成時，傷害 ×1.5', lore: '執念打成的結。人越是撐不下去，就越不肯放手。' },
    tiexin:   { name: '鐵心齒輪', tier: 4, qi: 40, spd: 40,        from: 'gearvine',
      fx105: { qiCut: 0.3 },
      note105: '招式耗的真氣 -30%', lore: '鐵心藤王藤心裡的那顆齒輪。它一轉，人的氣息也會跟著順起來。' },
    shiying:  { name: '噬影牙',   tier: 5, wu: 90, per: 80,        from: 'shadowhound',
      fx105: { double: { p: 0.3, mul: 0.8, crit: true, txt: '又追咬了一口' } },
      note105: '普通攻擊有機會再追咬一下（八成傷害），會心時一定追咬', lore: '影噬犬王的犬牙，一咬住就不會鬆口。' },
    xueshan:  { name: '血珊瑚枝', tier: 5, ling: 80, def: 40, hp: 6, from: 'bloodcoral',
      fx105: { drain: 0.1 },
      note105: '自己打出的傷害，有一成會替傷得最重的隊友回復生命', lore: '千年血珊瑚的一截枝條，它吸進去的血會流到身邊的人身上。' },
    danxia:   { name: '丹霞火珠', tier: 5, def: 50, agi: 50, qiRegen: 6, from: 'hazenewt',
      fx105: { immune: ['poison', 'weak', 'seal', 'charm'] },
      note105: '不會中毒、虛弱、封氣，被魅惑時馬上清醒過來', lore: '丹霞火蠑王斷尾重生時留下的火珠，什麼邪氣都燒得掉。' },
    // v111：帶傳說裝備的異種多帶一件稀世（second）
    youying:  { name: '幽影香',   tier: 4, ling: 70, agi: 40,          from: 'shadowhound', second: true,
      fx105: { opener: 1.3 },
      note105: '開戰第一回合搶先出手，這一回合傷害 ×1.3', lore: '在影噬犬王的窩裡撿到的一截黑香，點起來以後，煙會貼著地面走。' },
    huorong:  { name: '火蠑護符', tier: 4, ling: 60, qi: 40,           from: 'hazenewt', second: true,
      fx105: { immune: ['poison', 'weak'], qiCut: 0.15 },
      note105: '不會中毒、虛弱；招式耗的真氣 -15%', lore: '用丹霞火蠑褪下的皮剪成的護符，摸起來一直都是熱的。' },
  },
  // 圖示：借舊圖示換顏色 [舊的 id, 換的顏色]
  ICON: {
    w: {
      shuya: ['pudao', { a: '#f0d070' }], chijian: ['hanguang', { a: '#b0a0d0', b: '#5a4a8a' }], zhunu: ['ironbow', { a: '#8a96a8' }],
      longxu: ['jadefan', { a: '#e0a830' }], rongmai: ['xuanhammer', { a: '#c8501e' }], minghuo: ['bronzebell', { a: '#3ac070' }], jiuxiaoji: ['guanhong', { a: '#ffe060' }],
      leiling: ['jiuxiao', { a: '#ffe060' }], shanhu: ['bronzebell', { a: '#e05050' }],
    },
    t: {
      xiewei: ['eagleeye', { a: '#9a50d0' }], sanmu: ['icesoul', { a: '#5ab08a' }], baimei: ['swallow', { a: '#e8e8f0' }], chihu: ['redcord', { a: '#f08040' }],
      daoyao: ['jadepei', { a: '#d8ecf8' }], xingsha: ['inkbead', { a: '#8a70d0' }], helin: ['phoenix', { a: '#f0f0f0' }], huozong: ['windbell', { a: '#e86a2a' }],
      canshuai: ['vanguard', { a: '#7a3a8a' }], jiaolei: ['icesoul', { a: '#2a3040' }], mingdeng: ['icesoul', { a: '#f0e060' }], zhinian: ['redcord', { a: '#b02a6a' }],
      tiexin: ['warlord', { a: '#a08a50' }], shiying: ['wolffang', { w: '#6a5a7a' }], xueshan: ['jadepei', { a: '#d02a3a' }], danxia: ['icesoul', { a: '#ff7a30' }],
      youying: ['inkbead', { a: '#3a3040' }], huorong: ['redcord', { a: '#ff6a30' }],
    },
  },
  // v130b（2026-12-17 使用者要求）：每一種效果的名字、像素圖示、說明。裝備說明裡不再寫長句，改成「圖示＋名字」的小標籤（Gear105.chips），
  //   說明放在小標籤的提示裡（滑鼠移上去、手機點一下）。異種裝備、冶煉出來的裝備都用這張表，同一種效果長得一樣。
  //   ic：[ICON_T 的圖形, 樣式, [主色, 副色, 亮色]]（16×16 像素圖，畫法跟技能方牌一樣）；d(值, 整件的 fx105)：說明，數字照實際的值寫
  //   原本的 note105 留著當資料說明，畫面上不再顯示。immHeal／immQi 是「不會中毒」那類效果冶煉強化後的變化（inn-06 的 Forge.boost），併在 immune 的小標籤裡
  FX: {
    steal:     { name: '飲血', ic: ['m_fang', 0, ['#d83040', '#7a1820', '#ffc8c8']], d: (v) => `普通攻擊打出的傷害，有${Gear105.cheng(v)}會變成自己的生命` },
    drain:     { name: '渡血', ic: ['hearts', 0, ['#e05070', '#902840', '#ffd0dc']], d: (v) => `自己打出的傷害，有${Gear105.cheng(v)}會替傷得最重的隊友回復生命` },
    regen:     { name: '回春', ic: ['sprout', 0, ['#58b04a', '#2e6a2a', '#e8f8b0']], d: (v) => `每回合結束時，回復自己生命的 ${Gear105.pc(v)}` },
    revive:    { name: '回生', ic: ['hourglass', 0, ['#d8b060', '#6a4a20', '#fff0c0']], d: (v) => `倒下後，下一回合開始時自己站起來，回復${Gear105.cheng(v)}生命（每場一次）` },
    lastStand: { name: '護命', ic: ['heart', 0, ['#f07090', '#a03050', '#fff0f4']], d: (v) => `受到會讓自己倒下的攻擊時，${typeof v === 'number' ? `撐住並留下${Gear105.cheng(v)}生命` : '留下一口氣'}（每場一次）` },
    shield:    { name: '護身', ic: ['shield', 0, ['#8ab0d8', '#3a5a8a', '#f0f8ff']], d: (v) => `開戰時會張開一層護甲，先擋下等於自己生命${Gear105.cheng(v)}的傷害` },
    heavyCut:  { name: '磐石', ic: ['block', 0, ['#a89880', '#5a4a3a', '#f0e8d8']], d: (v) => `受到蓄力後的重擊時，傷害 -${Gear105.pc(v)}` },
    aoeCut:    { name: '避鋒', ic: ['sk_parry', 0, ['#a0c8e8', '#4a6a90', '#ffffff']], d: (v) => `受到群體招式時，傷害 -${Gear105.pc(v)}` },
    taunt:     { name: '誘敵', ic: ['flag', 0, ['#e05a40', '#7a2a1a', '#ffe0a0']], d: (v) => `容易被妖物盯上；自己受到的傷害 -${Gear105.pc(v.cut)}` },
    thorns:    { name: '反刺', ic: ['m_sandthorn', 0, ['#9aa2ac', '#4a525c', '#f0f4f8']], d: (v) => `被打中時，會把${Gear105.cheng(v)}的傷害還給出手的妖物` },
    dodgeCtr:  { name: '閃擊', ic: ['sk74_mirrors', 0, ['#b8d0e8', '#5a7090', '#ffffff']], d: () => '閃開攻擊時，會跟著反擊一下' },
    immune:    { name: (v) => Gear105.immKind(v)[0], ic: (v) => Gear105.immKind(v)[1], d: (v, fx) => Gear105.immText(v, fx) },
    immHeal:   { hide: true }, immQi: { hide: true },
    healUp:    { name: '潤體', ic: ['bottle', 0, ['#f08ab0', '#a04870', '#fff0f8']], d: (v) => `受到的回復 +${Gear105.pc(v)}` },
    hitQi:     { name: '納氣', ic: ['swirl', 0, ['#5a9ad0', '#2a4a80', '#e0f0ff']], d: () => '挨打時回一點真氣' },
    qiCut:     { name: '調息', ic: ['cloud', 0, ['#b8d8e8', '#5a8ab0', '#ffffff']], d: (v) => `招式耗的真氣 -${Gear105.pc(v)}` },
    spell:     { name: '靈威', ic: ['star8', 0, ['#a878e8', '#5a3a98', '#f8f0ff']], d: (v) => `招式的傷害 +${Gear105.pc(v)}` },
    opener:    { name: '先機', ic: ['bolt', 0, ['#f4cc48', '#a87a18', '#fff8c0']], d: (v) => `開戰第一回合搶先出手，這一回合傷害 ×${v}` },
    streak:    { name: '劍意', ic: ['swords', 0, ['#68c8b8', '#2e7a78', '#e8fff8']], d: (v) => `連續用普通攻擊，一下會比一下重（最多 +${Gear105.pc(v.step * v.max)}）` },
    desperate: { name: '背水', ic: ['anger', 0, ['#e04848', '#802020', '#ffd0c0']], d: (v) => `生命不到${Gear105.cheng(v.hp)}時，傷害 ×${v.mul}` },
    exec:      { name: '斷命', ic: ['m_cleave', 0, ['#b84050', '#5a1a24', '#ffd8d8']], d: (v) => `對生命不到${Gear105.cheng(v.hp)}的對手，傷害 ×${v.mul}` },
    mark:      { name: '看破', ic: ['m_eye', 0, ['#f0be38', '#8a6418', '#fff8d0']], d: (v) => `普通攻擊打中的對手會露出破綻，全隊打牠的傷害 +${Gear105.pc(v)}，到自己下一次出手為止` },
    charge:    { name: '破勢', ic: ['sk_alert', 0, ['#f0e060', '#8a7a20', '#ffffff']], d: (v) => `對正在蓄力的對手傷害 +${Gear105.pc(v.mul - 1)}，普通攻擊有機會打散牠蓄起的力量` },
    sure:      { name: '必中', ic: ['dart', 0, ['#e05050', '#f0f0f0', '#ffe060']], d: (v) => `攻擊不會被閃開${v && v.mark ? `，打中的對手會露出一點破綻（全隊打牠的傷害 +${Gear105.pc(v.mark)}）` : ''}` },
    pierce:    { name: '透甲', ic: ['m_swordpierce', 0, ['#c8d0d8', '#5a626c', '#ffffff']], d: () => '普通攻擊無視敵人的防禦' },
    shatter:   { name: '碎甲', ic: ['sk_splithammer', 0, ['#c8501e', '#6a2a10', '#ffd8a0']], d: (v) => `普通攻擊有機會打碎對手的防禦${v.boss < v.p ? '（頭目比較難打碎）' : ''}` },
    stun:      { name: '定身', ic: ['chain', 0, ['#9aa6b4', '#4e5868', '#e8f0ff']], d: () => '普通攻擊有機會讓對手一回合動不了（頭目很難定住）' },
    psn:       { name: '淬毒', ic: ['m_sting', 0, ['#9a50d0', '#4a2070', '#e8c8ff']], d: () => '普通攻擊有機會讓對手中毒' },
    weak:      { name: '亂心', ic: ['dizzy', 0, ['#c070d0', '#6a3080', '#f8e0ff']], d: () => '普通攻擊有機會讓對手弱化' },
    double:    { name: '追擊', ic: ['m_xclaw', 0, ['#8a70c8', '#3a2a6a', '#f0e8ff']], d: (v) => `普通攻擊有機會再追擊一下（${Gear105.cheng(v.mul)}傷害）${v.crit ? '，會心時一定追擊' : ''}` },
    splash:    { name: '餘波', ic: ['wave', 0, ['#4a9ae0', '#1a4a80', '#d8f0ff']], d: (v) => `普通攻擊的餘波會打到${v.all ? '其他敵人' : '另一個敵人'}（${Gear105.cheng(v.mul)}傷害）` },
  },
  // v211：同一種效果有兩件時，哪一件比較強（數字的直接比，不用寫）
  RANK: {
    streak: (v) => v.step * v.max, exec: (v) => v.mul, charge: (v) => v.mul, desperate: (v) => v.mul * v.hp, stun: (v) => v.p, shatter: (v) => v.p, psn: (v) => v.p * v.k, weak: (v) => v.p,
    double: (v) => v.p * v.mul, splash: (v) => v.mul * (v.all ? 2 : 1), taunt: (v) => v.cut, sure: (v) => v.mark || 0.0001, lastStand: () => 0.0001, drunk: (v) => v[0] + v[1],
  },
  IMM: { poison: '中毒', weak: '虛弱', seal: '被封氣' },
  FROM: {},   // 異種 id → { k, id, d }（下面填）
  FROM2: {},  // v111：帶傳說裝備的異種多帶的那件稀世（second: true）
};

const Gear105 = {
  q: [], thq: [], ctq: [], att: null, forced: null, act: null,
  // ---------- 查表 ----------
  on(r) {
    r = r || (typeof Explore !== 'undefined' ? Explore.run : null);
    const b = r && r.battle;
    return !!(b && !r.arena && !(b.d && b.d.arena));
  },
  def(k, id) { return k === 'w' ? WEAPONS[id] : k === 't' ? TRINKETS[id] : (typeof ARMORS !== 'undefined' ? ARMORS[id] : null); },
  // 這個人身上三件裝備的效果合起來；src 記每一種效果是哪一件給的（寫紀錄用）
  // v211：同一種效果兩件都有，只取比較強的那一件；外出的菜搭出來的效果（Mix211.fx）也併進來，沒有 src
  fx(id) {
    const c = typeof G !== 'undefined' && G && G.companions && G.companions[id];
    if (!c) return null;
    const L = [c.weapon && WEAPONS[c.weapon], c.arm && typeof ARMORS !== 'undefined' && ARMORS[c.arm], c.acc && TRINKETS[c.acc]];
    const eat = Mix211.fx(); if (eat) L.push({ name: '', fx105: eat });
    let o = null;
    for (const d of L) {
      if (!d || !d.fx105) continue;
      o = o || { src: {} };
      for (const k in d.fx105) {
        const v = d.fx105[k];
        if (k === 'immune') o.immune = [...new Set([...(o.immune || []), ...v])];
        else if (o[k] !== undefined && Gear105.rank(k, o[k]) >= Gear105.rank(k, v)) continue;
        else o[k] = v;
        o.src[k] = d.name;
      }
    }
    return o;
  },
  // 同一種效果比大小：數字直接比，物件看 GEAR105.RANK
  rank(k, v) { const f = GEAR105.RANK[k]; return typeof v === 'number' ? v : f && v && typeof v === 'object' ? f(v) : v ? 0.0001 : 0; },
  anyone(r, k) { const K = [].concat(k); return !!(r && r.party && r.party.some(id => { const f = Gear105.fx(id); return f && K.some(x => f[x]); })); },
  ratio(r, id) { return r && r.hp && r.hpMax && r.hpMax[id] > 0 ? Math.max(0, r.hp[id]) / r.hpMax[id] : 1; },
  alive(x) { return !!(x && x.hp > 0 && !x.fled); },
  down(r, id) { return !!(r && r.down && r.down[id]); },
  say(t, c) { Gear105.q.push([t, c || 'good']); },
  // 每場只寫第一次（之後只飄數字）；回傳這次有沒有寫
  once(b, k, t, c) { if (!b) return false; b.lg105 = b.lg105 || {}; if (b.lg105[k]) return false; b.lg105[k] = true; Gear105.say(t, c); return true; },
  flush() {
    if (!Gear105.q.length || typeof Explore === 'undefined') return;
    const L = Gear105.q; Gear105.q = [];
    for (const [t, c] of L) Explore.log(t, c);
  },
  callout(id, t) { try { if (Explore.callout) Explore.callout(id, t, 'passive'); } catch (e) { Dbg.err(e); } },
  floatAdd(a, text, color) {   // 小兵頭上的字（不用亂數，無頭和瀏覽器取亂數的次數才一樣）
    if (Explore.headless || !a) return;
    try { Explore.floaters.push({ x: Explore.addX(a), y: 112, text, color, t: 0 }); } catch (e) { Dbg.err(e); }
  },
  floatFoe(x, text, color) { const b = Explore.run && Explore.run.battle; if (x === b) Explore.floatEnemy(text, color); else Gear105.floatAdd(x, text, color); },

  // ---------- v130b：效果的小標籤（圖示＋名字，說明在提示裡） ----------
  pc(v) { return `${Math.round(v * 100)}%`; },
  cheng(v) { const n = Math.round(v * 10); return Math.abs(v * 10 - n) < 1e-6 && n >= 1 && n <= 9 ? `${'一二三四五六七八九'[n - 1]}成` : Gear105.pc(v); },
  // 不會中毒那一類：照擋得住的異狀取名字和圖示
  immKind(v) {
    const a = (v || []).some(k => k === 'poison' || k === 'weak'), b = (v || []).some(k => k === 'charm' || k === 'seal');
    return a && b ? ['萬邪不侵', ['sk_goldbell', 0, ['#f0be38', '#a8741c', '#fff8c0']]]
      : a ? ['百毒不侵', ['pill', 0, ['#58c060', '#2a6a30', '#f0fff0']]]
      : ['定心', ['sk_stillbell', 0, ['#c0a0e8', '#6a4a98', '#ffffff']]];
  },
  immText(v, fx) {
    const L = (v || []).filter(k => k !== 'charm').map(k => GEAR105.IMM[k] || k), ch = (v || []).includes('charm');
    let t = `${L.length ? `不會${L.join('、')}` : ''}${ch ? `${L.length ? '，' : ''}被魅惑時馬上清醒過來` : ''}`;
    if (fx && fx.immHeal) t += `；擋下中毒、虛弱的時候，回復 ${Gear105.pc(fx.immHeal)} 生命`;
    if (fx && fx.immQi) t += '；擋下封氣、魅惑的時候，回一點真氣';
    return t;
  },
  // 16×16 像素圖示（ICON_T 的圖形換顏色）；沒有畫布的環境（無頭測試）回傳空字串
  icon(spec) {
    if (typeof document === 'undefined' || !spec || typeof ICON_T === 'undefined' || typeof MonPix === 'undefined' || typeof PX === 'undefined' || !ICON_T[spec[0]]) return '';
    try {
      const k = 'fx130:' + JSON.stringify(spec);
      let u = PX.urlCache.get(k);
      if (!u) {
        const P = new MonPix(16);
        ICON_T[spec[0]](P, spec[1] || 0);
        const src = P.render(typeof I38 !== 'undefined' ? I38.pal(spec[2]) : { a: spec[2][0], b: spec[2][1], e: spec[2][2] });
        const c = PX.canvas(32, 32), g = c.getContext('2d');
        g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, 32, 32);
        u = c.toDataURL(); PX.urlCache.set(k, u);
      }
      return `<img class="pxicon tr130-ic" src="${u}" width="16" height="16" alt="">`;
    } catch (e) { return ''; }
  },
  esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); },
  // 一個小標籤：up 是冶煉強化後的字（「強」或變化的名字），字的顏色換一種
  tag(spec, name, tip, up) {
    return `<span class="tr130${up ? ' up' : ''}" data-tip="${Gear105.esc(tip || '')}">${Gear105.icon(spec)}${name}${up ? `・${up}` : ''}</span>`;
  },
  fxName(k, v) { const F = GEAR105.FX[k]; return !F ? k : typeof F.name === 'function' ? F.name(v) : F.name; },
  fxTag(k, v, fx, up) {
    const F = GEAR105.FX[k]; if (!F || F.hide) return '';
    const ic = typeof F.ic === 'function' ? F.ic(v) : F.ic;
    return Gear105.tag(ic, Gear105.fxName(k, v), `${F.d(v, fx || {})}${up ? '；冶煉強化過' : ''}`, up);
  },
  // 小標籤換成純文字「名字（說明）」，一個一行：給只能放文字的地方用（戰利品頁、圖鑑滑過去的說明框是用 textContent 畫的）
  plain(s) {
    const un = (t) => String(t).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    return String(s || '').replace(/・?<span class="tr130[^"]*" data-tip="([^"]*)">([\s\S]*?)<\/span>/g, (m, tip, inner) => `\n${un(inner.replace(/<[^>]*>/g, ''))}（${un(tip)}）`)
      .replace(/<[^>]*>/g, '').replace(/^\n/, '');
  },
  // 一件裝備的所有小標籤：fx105 的每一種效果＋冶煉另外加的（tag130，例如換過屬性）；都沒有就照舊寫 note105
  chips(d) {
    if (!d) return '';
    const fx = d.fx105, up = d.up105 || {};
    const t = (fx ? Object.keys(fx).map(k => Gear105.fxTag(k, fx[k], fx, up[k])).join('') : '') + (d.tag130 || '');
    const q = d.q234 && typeof FORGE130 !== 'undefined' ? `<span class="tr130 q234 q${d.q234}" data-tip="${FORGE130.Q_SAY[d.q234]}">${FORGE130.Q_N[d.q234]}</span>` : '';   // v234：冶煉的做工
    return q + (t || d.note105 || '');
  },

  // ---------- 出手這一邊 ----------
  // 打出去之前的倍率（x：打的是誰；normal：這一下是不是普通攻擊本身）
  dmgK(r, b, x, id, f, normal, crit) {
    let k = 1;
    if (normal && f.streak) k *= 1 + f.streak.step * Math.min(f.streak.max, (b.st105 && b.st105[id]) || 0);
    if (f.exec && x && x.hpMax > 0 && x.hp / x.hpMax < f.exec.hp) k *= f.exec.mul;
    if (f.charge && x === b && b.boss && b.charging) k *= f.charge.mul;
    if (f.opener && b.round === 1) k *= f.opener;
    if (f.round1 && b.round === 1) k *= f.round1;   // v211
    if (f.drunk) k *= U.rand(f.drunk[0], f.drunk[1]);
    if (f.desperate && Gear105.ratio(r, id) < f.desperate.hp) k *= f.desperate.mul;
    if (f.spell && Gear105.act && Gear105.act.id === id && Gear105.act.kind === 'skill') k *= 1 + f.spell;   // v111：招式的傷害
    // v211：利刃、漫捲、穿楊、漸強、鎮惡、清道、雪恨
    if (f.crit2 && crit) k *= (1.6 + f.crit2) / 1.6;
    if (f.group && Gear105.act && Gear105.act.id === id && Gear105.act.skill && Gear105.act.skill.aoe) k *= 1 + f.group;
    if (f.snipe && x && x.hpMax > 0 && x.hp / x.hpMax >= f.snipe.hp) k *= f.snipe.mul;
    if (f.rise) k *= 1 + f.rise.step * Math.max(0, Math.min(f.rise.max, (b.round || 1) - 1));
    if (f.vsBoss && x === b && b.boss) k *= 1 + f.vsBoss;
    if (f.vsMob && !(x === b && b.boss)) k *= 1 + f.vsMob;
    if (f.avenge) k *= 1 + f.avenge * r.party.filter(t => Gear105.down(r, t)).length;
    return k;
  },
  markK(x) { return x && x.mk105 && x.mk105.v ? 1 + x.mk105.v : 1; },
  // 打中之後另外補一下（追咬、掃到旁邊、天雷）：不再算普通攻擊的效果
  strike(x, id, mul, extra) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !Gear105.alive(x)) return null;
    const o = Object.assign({ e105: true }, extra || {});
    const raw = Explore.hitAtk(id) * mul;   // v211：靠術法的人照術法算
    if (x === b) return Explore.hitEnemy(raw, false, id, o);
    const d = Explore.hitAdd(x, raw, false, id, o);
    if (x.hp <= 0) Explore.addDown(x);
    return d;
  },
  stun(r, b, x, id, S) {
    if (!Gear105.alive(x) || x.stun) return;
    if (Explore.stunImmune(x)) return;
    const R = typeof Res65 !== 'undefined' ? Res65 : null;
    if (x !== b) {
      if (Math.random() < S.p && (!R || R.stunOk(x))) { x.stun = true; Explore.log(`${x.name}${S.txt}！`, 'good'); Explore.emit('stun', { add: true }); }
      return;
    }
    if (b.boss) {
      const p = S.p * S.boss * ((typeof MSK42 !== 'undefined' && MSK42.STUN) || 1) * (R ? R.stunK(b) : 1);
      if (Math.random() < p) { b.stun = true; b.stunImm = Infinity; Explore.log(`${b.name}${S.txt}！`, 'good'); Explore.mon(b.id, 'stun'); Explore.emit('stun', {}); }
      return;
    }
    if (Math.random() < S.p && (!R || R.stunOk(b))) { b.stun = true; if (Explore.stunWary(b)) b.stunImm = Infinity; Explore.log(`${b.name}${S.txt}！`, 'good'); Explore.emit('stun', {}); }
  },
  // 一位隊員出完手：普通攻擊打中後的效果、吸血、血珊瑚
  post(r, b, id, f, plan, A, info) {
    if (f.streak) { b.st105 = b.st105 || {}; b.st105[id] = plan.kind === 'attack' ? Math.min(f.streak.max, (b.st105[id] || 0) + 1) : 0; }
    if (r.over || r.battle !== b) return;
    const nm = State.name(id), R = typeof Res65 !== 'undefined' ? Res65 : null;
    A.done = true;
    if (plan.kind === 'attack' && A.hits.length && b.hp > 0) {
      const x = (A.hits.find(h => h.normal) || A.hits[0]).x;
      if (f.psn && R && Gear105.alive(x) && Math.random() < f.psn.p) R.afterSkill({ type: 'atk', psn65: { k: f.psn.k } }, [x], id);
      if (f.weak && R && Gear105.alive(x) && Math.random() < f.weak.p) R.afterSkill({ type: 'atk', wk65: true }, [x], id);
      if (f.stun) Gear105.stun(r, b, x, id, f.stun);
      if (f.shatter && x === b && Gear105.alive(b) && !b.broken && Math.random() < (b.boss ? f.shatter.boss : f.shatter.p)) {
        b.broken = true; b.brokenAt = b.round;
        Explore.emit('break', {});
        const brk = b.d && b.d.mechInfo && b.d.mechInfo.brk ? b.d.mechInfo.brk : b.mech === 'armor' ? '，熔岩甲殼被敲碎了' : b.mech === 'plate' ? '，銅甲被拆了下來' : `，${b.name}的防禦被打碎了`;
        Explore.log(`${nm}的${f.src.shatter}一錘下去${brk}！`, 'good');
      }
      if (f.charge && f.charge.p && x === b && b.boss && b.charging && Gear105.alive(b) && Math.random() < f.charge.p) {
        b.charging = false;
        Explore.log(`${nm}一擊打散了${b.name}蓄起的力量！`, 'good');
        Gear105.callout(id, f.src.charge);
      }
      const mk105 = f.mark || (f.sure && f.sure.mark);   // v130b：必中・看準（冶煉強化後的變化）也會打出破綻
      if (mk105 && Gear105.alive(x)) {
        const fresh = !x.mk105log;
        x.mk105 = { v: mk105, by: id }; x.mk105log = true;
        if (fresh) Explore.log(`${x.name}被${nm}打出了破綻。`, 'good');
      }
      if (f.double && Gear105.alive(x) && ((f.double.crit && info.crit) || Math.random() < f.double.p)) {
        const d = Gear105.strike(x, id, f.double.mul);
        if (d != null) Explore.log(d < 0 ? `${nm}${f.double.txt}，被${x.name}閃開了。` : `${nm}${f.double.txt}，造成 ${d} 點傷害。`, d < 0 ? 'dim' : 'skill');
      }
      if (f.splash) {
        const foes = [b, ...Explore.liveAdds(b)].filter(y => y !== x && Gear105.alive(y) && !Explore.mirror(y));
        if (foes.length) {
          let tg = foes;
          if (!f.splash.all) tg = [foes.includes(b) ? b : foes.reduce((p, q) => (q.hp < p.hp ? q : p))];
          const parts = [];
          for (const y of tg) { const d = Gear105.strike(y, id, f.splash.mul, f.splash.sure ? { sure: true } : null); if (d != null) parts.push(d < 0 ? `${y.name}閃開了` : `${y.name} ${d}`); }
          if (parts.length) Explore.log(`${nm}${f.splash.txt}，${parts.join('、')}${parts.some(p => /\d$/.test(p)) ? ' 點傷害' : ''}。`, 'skill');
        }
      }
    }
    // v211：打倒對手回一點生命
    if (f.reap && A.hits.some(h => h.x.hp <= 0) && r.hp && !Gear105.down(r, id)) {
      const n = HP42.healOne(r, id, Math.max(1, Math.round(r.hpMax[id] * f.reap)));
      if (n > 0) { Explore.float(id, '+' + n, '#60ff80'); Gear105.once(b, 'reap:' + id, `${nm}的${f.src.reap}晃了一下，生命 +${n}。`); }
    }
    if (f.steal && plan.kind === 'attack' && A.hits.length && r.hp && typeof HP42 !== 'undefined' && !Gear105.down(r, id)) {
      const tot = A.hits.filter(h => h.normal).reduce((s, h) => s + h.dmg, 0);
      const n = tot > 0 ? HP42.healOne(r, id, Math.round(tot * f.steal)) : 0;
      if (n > 0) { Explore.float(id, '+' + n, '#60ff80'); Gear105.once(b, 'steal:' + id, f.src.steal ? `${nm}的${f.src.steal}亮了一下，從傷口吸回 ${n} 點生命。` : `${nm}越打越有精神，生命 +${n}。`); }
    }
    if (f.drain && r.hp && typeof HP42 !== 'undefined') {
      const tot = A.hits.reduce((s, h) => s + h.dmg, 0), t = HP42.mostHurt(r);
      const n = t && tot > 0 ? HP42.healOne(r, t, Math.round(tot * f.drain)) : 0;
      if (n > 0) { Explore.float(t, '+' + n, '#60ff80'); Gear105.once(b, 'drain:' + id, `${nm}的${f.src.drain}把打出去的力氣化成血氣，替${t === id ? '自己' : State.name(t)}回復 ${n} 點生命。`); }
    }
  },

  // ---------- 挨打這一邊 ----------
  // 這一下會打到誰（敵人出手時、扣血之前才問得到）
  victim(r, b) {
    const x = Gear105.att, sk = x && x.sk42;
    if (sk && sk.target) return sk.target;
    if (typeof MSK42 !== 'undefined' && MSK42.buf) return null;
    const cv = typeof SK68 !== 'undefined' && SK68.coverOn ? SK68.coverOn(r, b) : null;
    if (cv) return cv.by;
    if (Explore.aim) return Explore.aim;   // v188：挨打的人已經挑好了
    if (!Gear105.forced) Gear105.forced = HP42.pick(r);
    return Gear105.forced;
  },
  cutK(r, b, t) {
    const f = Gear105.fx(t); if (!f) return 1;
    const x = Gear105.att;
    let k = 1;
    if (f.taunt) k *= 1 - f.taunt.cut;
    if (f.heavyCut && x === b && b.heavy42) k *= 1 - f.heavyCut;
    if (f.aoeCut && x && x.sk42 && x.sk42.aoe) k *= 1 - f.aoeCut;
    // v211：照破（妖物的招式）、格擋（有機會架開）
    if (f.skCut && x && x.sk42) k *= 1 - f.skCut;
    if (f.parry && Math.random() < f.parry.p) {
      k *= 1 - f.parry.cut;
      Explore.float(t, '架開', '#ffe0a0');
      Gear105.once(b, 'parry:' + t, `${State.name(t)}用${f.src.parry}架住這一下，卸掉了大半力道。`, 'dim');
    }
    return k;
  },
  // v211：燈護（全隊受到的傷害少一點，只算還站著的人裡最高的那一盞）
  wardK(r) { let m = 0; for (const id of r.party) { if (Gear105.down(r, id)) continue; const f = Gear105.fx(id); if (f && f.ward > m) m = f.ward; } return 1 - m; },
  CUTS: ['taunt', 'heavyCut', 'aoeCut', 'skCut', 'parry'],
  // 扣血那一刻：護甲、留一口氣、反彈、回氣。回傳真的要扣的量
  onHurt(r, id, n) {
    const b = r.battle, f = Gear105.fx(id);
    if (!f || !b) return n;
    const nm = State.name(id);
    if (f.shield && b.sh105 && b.sh105[id] > 0) {
      const a = Math.min(b.sh105[id], n);
      b.sh105[id] -= a; n -= a;
      if (a >= 1 && b.sh105[id] < 1) Gear105.say(f.src.shield ? `${nm}的${f.src.shield}擋下最後 ${Math.round(a)} 點傷害，護甲碎了。` : `${nm}悶哼一聲，剛才吃飽的那股力氣用完了。`, 'dim');
      else if (a >= 1) { Gear105.once(b, 'sh:' + id, f.src.shield ? `${nm}的${f.src.shield}擋下了 ${Math.round(a)} 點傷害。` : `${nm}吃飽了站得穩，少受了 ${Math.round(a)} 點傷害。`, 'dim'); Explore.float(id, '擋' + Math.round(a), '#c0d0e0'); }
    }
    if (f.lastStand && n > 0 && n >= r.hp[id] - 0.0001 && r.hp[id] >= 1 && !(b.ls105 && b.ls105[id])) {
      (b.ls105 = b.ls105 || {})[id] = true;
      // v130b：冶煉強化後（續脈）lastStand 是數字：撐住後留下這麼多生命，不是只剩一口氣
      const keep = typeof f.lastStand === 'number' && r.hpMax ? Math.max(1, Math.round(r.hpMax[id] * f.lastStand)) : 1;
      n = Math.max(0, r.hp[id] - keep);
      Gear105.say(keep > 1 ? `${nm}的${f.src.lastStand}擋了一下，${nm}穩住了氣息！` : `${nm}的${f.src.lastStand}擋了一下，${nm}咬牙撐住，留下一口氣！`);
      Gear105.callout(id, f.src.lastStand);
    }
    if (Gear105.att && n > 0) {
      if (f.thorns) Gear105.thq.push([Gear105.att, id, n, f]);
      if (f.hitQi && Explore.qiAdd) {
        const q = Explore.qiAdd(id, Math.max(2, Math.round(Explore.qiMax(id, r) * f.hitQi)), r);
        if (q > 0) Explore.float(id, '+' + q, '#80c0ff');
      }
    }
    return n;
  },
  // 敵人一次出手結束：反彈、閃開後的反擊、解除異狀
  afterFoe(r) {
    const b = r && r.battle;
    const th = Gear105.thq, ct = Gear105.ctq;
    Gear105.thq = []; Gear105.ctq = [];
    if (!b || r.over) return;
    for (const [x, id, n, f] of th) {
      if (!Gear105.alive(x)) continue;
      const d = Math.max(1, Math.round(n * f.thorns));
      x.hp = Math.max(0, x.hp - d);
      Gear105.floatFoe(x, d + '', '#d8d8ff');
      Gear105.once(b, 'th:' + id, f.src.thorns ? `${State.name(id)}的${f.src.thorns}割傷了${x.name}，造成 ${d} 點傷害。` : `${State.name(id)}硬挨了這一下，${x.name}自己也被震得發麻，受到 ${d} 點傷害。`, 'skill');
      if (x !== b && x.hp <= 0) Explore.addDown(x);
    }
    for (const [x, id, f] of ct) {
      if (!Gear105.alive(x) || Gear105.down(r, id) || !(r.pool > 0)) continue;
      const raw = Explore.hitAtk(id) * f.dodgeCtr;
      const d = x === b ? Explore.hitEnemy(raw, false, id, { counter: true }) : Explore.hitAdd(x, raw, false, id, {});
      if (d >= 0) Explore.log(f.src.dodgeCtr ? `${State.name(id)}閃開之後，${f.src.dodgeCtr}${f.src.dodgeCtr === '千鏡衣' ? '裡的鏡影' : ''}跟著反擊，對${x.name}造成 ${d} 點傷害。` : `${State.name(id)}一閃身，順勢反打一下，對${x.name}造成 ${d} 點傷害。`, 'skill');
      if (x !== b && x.hp <= 0) Explore.addDown(x);
    }
    Gear105.purge(r);
  },
  // 身上帶著免疫的人：中了異狀、被魅惑，馬上解掉
  purge(r) {
    const b = r && r.battle;
    if (!b || !Gear105.on(r)) return;
    for (const id of r.party) {
      if (Gear105.down(r, id)) continue;
      const f = Gear105.fx(id);
      if (!f || !f.immune) continue;
      const nm = State.name(id), src = f.src.immune, m = b.mst && b.mst[id];
      if (m) {
        const gone = f.immune.filter(k => k !== 'charm' && m[k] > 0);
        if (gone.length) {
          for (const k of gone) delete m[k];
          if (!Object.keys(m).length) delete b.mst[id];
          const nmOf = (k) => (typeof BREW_STATUS !== 'undefined' && BREW_STATUS[k] ? BREW_STATUS[k].name : k);
          Gear105.say(`${nm}的${src}一亮，身上的${gone.map(nmOf).join('、')}馬上解掉了。`);
          // v130b：冶煉強化後的變化（毒療、靜心）：擋下的時候回血、回氣
          if (f.immHeal && gone.some(k => k === 'poison' || k === 'weak')) Gear105.immBack(r, id, 'hp', f.immHeal);
          if (f.immQi && gone.includes('seal')) Gear105.immBack(r, id, 'qi', f.immQi);
        }
      }
      if (f.immune.includes('charm') && b.charm && b.charm[id]) {
        delete b.charm[id];
        Gear105.say(`${nm}的${src}一亮，${nm}馬上清醒過來。`);
        if (f.immQi) Gear105.immBack(r, id, 'qi', f.immQi);
      }
    }
  },
  // v130b：毒療、靜心（擋下異狀時回一點生命或真氣）
  immBack(r, id, k, v) {
    try {
      if (k === 'hp' && typeof HP42 !== 'undefined' && r.hpMax) {
        const n = HP42.healOne(r, id, Math.max(1, Math.round(r.hpMax[id] * v)));
        if (n > 0) Explore.float(id, '+' + n, '#60ff80');
      } else if (k === 'qi' && Explore.qiAdd) Explore.qiAdd(id, Math.max(2, Math.round(Explore.qiMax(id, r) * v)), r);
    } catch (e) { Dbg.err(e); }
  },
  // 回合開始：開戰的護甲、倒下的人自己站起來
  roundStart(r, b) {
    if (!b._i105) {
      b._i105 = true;
      Mix211.start(r, b);
      for (const id of r.party) {
        const f = Gear105.fx(id);
        if (!f || !f.shield || !r.hpMax || Gear105.down(r, id)) continue;
        (b.sh105 = b.sh105 || {})[id] = Math.round(r.hpMax[id] * f.shield);
        if (!f.src.shield) continue;   // 吃飽了墊底，不用說
        Gear105.say(`${State.name(id)}的${f.src.shield}喀喀作響，張開了一層護甲。`, 'dim');
        Gear105.callout(id, f.src.shield);
      }
    }
    if (typeof HP42 === 'undefined' || !r.hp) return;
    for (const id of r.party) {
      if (!Gear105.down(r, id)) continue;
      const f = Gear105.fx(id);
      if (!f || !f.revive || (b.rv105 && b.rv105[id]) || !HP42.alive(r).length) continue;
      (b.rv105 = b.rv105 || {})[id] = true;
      const v = HP42.revive(r, id, f.revive);
      if (v) { Gear105.say(`${State.name(id)}的${f.src.revive}讓時間倒流了一下，${State.name(id)}又站了起來！（生命 ${v}）`); Gear105.callout(id, f.src.revive); }
    }
  },
  // 回合結束：慢慢回血
  roundEnd(r, b) {
    if (typeof HP42 === 'undefined' || !r.hp) return;
    for (const id of r.party) {
      if (Gear105.down(r, id)) continue;
      const f = Gear105.fx(id);
      if (!f) continue;
      // v211：每回合回一點真氣（琴、菜）；中毒、虛弱在回合結束時退掉（菜）
      if (f.qiRound && Explore.qiAdd) { const q = Explore.qiAdd(id, Math.max(2, Math.round(Explore.qiMax(id, r) * f.qiRound)), r); if (q > 0) Explore.float(id, '+' + q, '#80c0ff'); }
      if (f.shake) {
        const m = b.mst && b.mst[id], gone = m ? ['poison', 'weak'].filter((k) => m[k] > 0) : [];
        if (gone.length) { for (const k of gone) delete m[k]; if (!Object.keys(m).length) delete b.mst[id]; Gear105.say(`${State.name(id)}出了一身汗，身上的${gone.map((k) => (BREW_STATUS[k] ? BREW_STATUS[k].name : k)).join('、')}退掉了。`); }
      }
      if (!f.regen) continue;
      const n = HP42.healOne(r, id, Math.max(1, Math.round(r.hpMax[id] * f.regen)));
      if (n > 0) { Explore.float(id, '+' + n, '#60ff80'); Gear105.once(b, 'rg:' + id, f.src.regen ? `${State.name(id)}的${f.src.regen}散出藥香，生命 +${n}。` : `${State.name(id)}緩過一口氣，生命 +${n}。`); }
    }
  },

  // ---------- 掉落 ----------
  drop(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || r.arena || !b || b.boss || !b.el86 || b.after || (b.d && b.d.arena)) return null;
    if (typeof RP66 !== 'undefined' && RP66.real) return null;
    // v111：傳說那件 DROP_LEG、其他 DROP；帶傳說的異種另外那件稀世照 DROP，各擲各的
    const L = [GEAR105.FROM[b.id], GEAR105.FROM2[b.id]].filter(Boolean), out = [];
    for (const s of L) {
      if (!(Math.random() < Gear105.rate(s) * Explore.dropK(b))) continue;
      Gear105.give(s.k, s.id);
      const g = r.gain = r.gain || {};
      if (s.k === 'w') (g.gear = g.gear || []).push(s.id);
      else if (s.k === 't') (g.trinkets = g.trinkets || []).push(s.id);
      else (g.armors = g.armors || []).push(s.id);
      (b._g105 = b._g105 || []).push(`g105:${s.k}:${s.id}`);
      out.push(`${GEAR105.SLOT[s.k]}「${s.d.name}」（${Tier.name(s.d.tier)}）`);
    }
    return out.length ? out.join('、') : null;
  },
  rate(s) { return s && s.d && s.d.tier >= 5 ? GEAR105.DROP_LEG : GEAR105.DROP; },
  // 這件異種裝備以前拿到過沒有：看圖鑑的紀錄（跟著周目走），再看現在手上（冶煉過的 id「原本~編號」也算）
  had(k, id) {
    try {
      if (Dex128.st().gear[`${k}:${id}`]) return true;
      return ((k === 'w' ? G.gear : k === 'a' ? G.armors : G.trinkets) || []).some(x => String(x).split('~')[0] === id);
    } catch (e) { Dbg.err(e, 'v105gear'); return false; }
  },
  // 視窗只在第一次拿到時跳（作者 2026-12-25），之後照樣收進倉庫，戰利品頁也看得到
  give(k, id) {
    const d = Gear105.def(k, id); if (!d) return null;
    const had = Gear105.had(k, id);
    try { Dex128.st().gear[`${k}:${id}`] = 1; } catch (e) { Dbg.err(e, 'v105gear'); }
    if (k === 'w') Armory.give(id);
    else if (k === 'a') Armor.give(id, true);
    else { Gear.list().push(id); if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('◈', `得到飾品「${d.name}」`); }
    const st = k === 'w' ? Armory.statText(d) : k === 'a' ? Armor.statText(d) : Gear.statText(d);
    if (!had && Gear.news) Gear.news.push({ kind: 'gear', icon: k === 'w' ? '⚔' : k === 'a' ? '🛡' : '◈', title: `得到${GEAR105.SLOT[k]}`, name: d.name, sub: `${Tier.name(d.tier)}・${GEAR105.SLOT[k]}${d.kind ? `・${d.kind}` : ''}`, desc: st });
    return d.name;
  },
};
if (typeof window !== 'undefined') window.Gear105 = Gear105;

// ---------- 放進兵器、防具、飾品的表 ----------
(function () {
  if (typeof WEAPONS === 'undefined' || typeof TRINKETS === 'undefined') return;
  const put = (T, k, src) => {
    if (!T) return;
    for (const id in src) {
      const d = Object.assign({}, src[id], { id, unique: true, e105: true });
      T[id] = d;
      (d.second ? GEAR105.FROM2 : GEAR105.FROM)[d.from] = { k, id, d };
      if (typeof EL56 !== 'undefined' && d.el) { if (k === 'w' && EL56.WEAPON) EL56.WEAPON[id] = d.el; if (k === 'a' && EL56.ARMOR) EL56.ARMOR[id] = d.el; }
    }
  };
  put(WEAPONS, 'w', GEAR105.W);
  put(typeof ARMORS !== 'undefined' ? ARMORS : null, 'a', GEAR105.A);
  put(TRINKETS, 't', GEAR105.T);

  // 圖示：已有專屬圖示者保留，其餘借舊圖換顏色
  if (typeof Icon51 !== 'undefined' && Icon51.WEAP && Icon51.TRINK) {
    const cl = (T, base, pal) => { const s = T[base]; return s ? [s[0], Object.assign({}, s[1] || {}, pal)].concat(s.slice(2)) : null; };
    for (const id in GEAR105.ICON.w) { if (Icon51.WEAP[id]) continue; const [base, pal] = GEAR105.ICON.w[id]; const s = cl(Icon51.WEAP, base, pal); if (s) Icon51.WEAP[id] = s; }
    for (const id in GEAR105.ICON.t) { if (Icon51.TRINK[id]) continue; const [base, pal] = GEAR105.ICON.t[id]; const s = cl(Icon51.TRINK, base, pal); if (s) Icon51.TRINK[id] = s; }
  }

  // 只從異種身上掉：隨機抽兵器、飾品、防具的地方都跳過
  const skip = (T, id) => !!(id && T && T[id] && T[id].e105);
  const repick = (T, tier, ok) => { const L = Object.values(T).filter(d => d.tier === tier && !d.e105 && ok(d)); return L.length ? U.pick(L).id : null; };
  if (typeof Armory !== 'undefined' && Armory.pick) {
    const p0 = Layers.below('Armory.pick', 'v105gear', Armory);
    Layers.add('Armory.pick', 'v105gear', function (tier) { const id = p0.apply(this, arguments); return skip(WEAPONS, id) ? repick(WEAPONS, tier, d => !d.only && !d.arenaOnly) : id; }, Armory);
  }
  if (typeof Gear !== 'undefined' && Gear.pick) {
    const p0 = Layers.below('Gear.pick', 'v105gear', Gear);
    Layers.add('Gear.pick', 'v105gear', function (tier) { const id = p0.apply(this, arguments); return skip(TRINKETS, id) ? repick(TRINKETS, tier, d => !d.only && !d.arenaOnly && !d.sig && !d.curioOnly) : id; }, Gear);
  }
  if (typeof Armor !== 'undefined' && Armor.pick) {
    const p0 = Layers.below('Armor.pick', 'v105gear', Armor);
    Layers.add('Armor.pick', 'v105gear', function (tier) { const id = p0.apply(this, arguments); return skip(ARMORS, id) ? repick(ARMORS, tier, () => true) : id; }, Armor);
  }
  if (typeof Loot52 !== 'undefined' && Loot52.pool) {
    const p0 = Layers.below('Loot52.pool', 'v105gear', Loot52);
    Layers.add('Loot52.pool', 'v105gear', function () { const L = p0.apply(this, arguments); return Array.isArray(L) ? L.filter(d => !(d && d.e105)) : L; }, Loot52);
  }

  // 說明文字：能力後面接效果（v130b：改成圖示＋名字的小標籤，說明在提示裡，Gear105.chips）
  const note = (obj) => {
    if (!obj || !obj.statText) return;
    Layers.wrapAny(obj, 'statText', 'v105gear/note', (s0) => function (d) { const s = s0.apply(this, arguments), t = Gear105.chips(d); return t ? [s, t].filter(Boolean).join('・') : s; });
  };
  note(typeof Armory !== 'undefined' ? Armory : null);
  note(typeof Gear !== 'undefined' ? Gear : null);
  note(typeof Armor !== 'undefined' ? Armor : null);
})();

// ---------- 戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore, S = Gear105;
  const warn = (e) => { if (typeof console !== 'undefined') console.warn('v105gear', e); };

  // 出手：記下這個人這次打中了誰、打了多少，出完手再算效果
  const md0 = Layers.below('Explore.memberDo', 'v105gear', E);
  Layers.add('Explore.memberDo', 'v105gear', function (id, plan) {
    const r = E.run, b = r && r.battle;
    if (!S.on(r) || !plan) return md0.apply(this, arguments);
    const keep = S.act, A = S.act = { id, kind: plan.kind, skill: plan.skill || null, hits: [] };
    let info;
    try { info = md0.apply(this, arguments); }
    finally { S.act = keep; }
    const f = S.fx(id);
    if (f && r.battle === b) {
      const aim = r.aim;
      S.act = A; r.aim = id;   // 補的那幾下被反震，算在出手的人身上
      try { S.post(r, b, id, f, plan, A, info || {}); } catch (e) { warn(e); }
      finally { S.act = keep; r.aim = aim; }
    }
    S.flush();
    return info;
  }, E);
  const hit = (h0, isAdd) => function () {
    const args = Array.prototype.slice.call(arguments);
    const r = E.run, b = r && r.battle;
    const x = isAdd ? args[0] : b, id = isAdd ? args[3] : args[2];
    if (!S.on(r) || !id || !r.party.includes(id)) return h0.apply(this, args);
    const oi = isAdd ? 4 : 3;
    let o = args[oi] || {};
    const A = S.act && S.act.id === id ? S.act : null;
    const plain = !o.counter && !o.e105;
    const normal = !!(A && A.kind === 'attack' && plain && !A.done && !A.hits.length);
    const f = S.fx(id);
    let k = 1;
    try {
      if (f && plain) k *= S.dmgK(r, b, x, id, f, normal, isAdd ? args[2] : args[1]);
      if (!o.counter) k *= S.markK(x);
      if (f && normal && f.pierce) o = Object.assign({}, o, isAdd ? { broken: true } : { pierce: true });
      if (f && f.sure && !o.counter && !isAdd) o = Object.assign({}, o, { sure: true });
    } catch (e) { warn(e); }
    if (isAdd) args[1] = args[1] * k; else args[0] = args[0] * k;
    args[oi] = o;
    const d = h0.apply(this, args);
    if (A && typeof d === 'number' && d >= 0 && !o.counter) A.hits.push({ x, dmg: d, normal });
    return d;
  };
  Layers.wrap(E, 'Explore', 'hitEnemy', 'v105gear/hit', (f) => hit(f, false));
  Layers.wrap(E, 'Explore', 'hitAdd', 'v105gear/hit', (f) => hit(f, true));

  // 敵人出手：記下是誰在打，扣血時才知道要反彈給誰
  const foe = (f0) => function () {
    const r = E.run, b = r && r.battle;
    if (!S.on(r)) return f0.apply(this, arguments);
    const x = f0 === aa0 ? arguments[0] : b;
    const keepA = S.att, keepF = S.forced;
    S.att = x; S.forced = null;
    let out;
    try { out = f0.apply(this, arguments); }
    finally { S.att = keepA; S.forced = keepF; }
    if (!keepA) { try { S.afterFoe(r); } catch (e) { warn(e); } S.flush(); }
    return out;
  };
  const eh0 = Layers.below('Explore.enemyHit', 'v105gear/foe', E), aa0 = Layers.below('Explore.addAttack', 'v105gear/foe', E);
  Layers.add('Explore.enemyHit', 'v105gear/foe', foe(eh0), E);
  Layers.add('Explore.addAttack', 'v105gear/foe', foe(aa0), E);
  const em0 = Layers.below('Explore.enemyMain', 'v105gear', E);
  Layers.add('Explore.enemyMain', 'v105gear', function () {
    const out = em0.apply(this, arguments);
    try { const r = E.run; if (S.on(r)) S.purge(r); } catch (e) { warn(e); }
    S.flush();
    return out;
  }, E);
  // 閃開：鏡影反擊排在這一下後面
  const dg0 = Layers.below('Explore.dodged', 'v105gear', E);
  if (dg0) Layers.add('Explore.dodged', 'v105gear', function (id) {
    const out = dg0.apply(this, arguments);
    try { if (out && S.att && S.on()) { const f = S.fx(id); if (f && f.dodgeCtr) S.ctq.push([S.att, id, f]); } } catch (e) { warn(e); }
    return out;
  }, E);
  // 減傷：打到身上有這類防具的人才算
  const mi0 = Layers.below('Explore.mitigate', 'v105gear', E);
  Layers.add('Explore.mitigate', 'v105gear', function (dmg, b) {
    const out = mi0.apply(this, arguments);
    try {
      const r = E.run;
      if (!S.att || !S.on(r) || !r.hp || typeof HP42 === 'undefined') return out;
      const w = S.wardK(r);
      if (!S.anyone(r, S.CUTS)) return out * w;
      const t = S.victim(r, b);
      return (t ? out * S.cutK(r, b, t) : out) * w;
    } catch (e) { warn(e); return out; }
  }, E);
  if (typeof HP42 !== 'undefined') {
    // 挑誰挨打：先挑好的就用先挑好的；穿狐衛銀甲的人比較常被挑中
    const pk0 = Layers.below('HP42.pick', 'v105gear', HP42);
    Layers.add('HP42.pick', 'v105gear', function (r) {
      if (S.forced && r === E.run) {
        const t = S.forced; S.forced = null;
        if (r.party.includes(t) && !HP42.down(r, t)) return t;
      }
      try {
        if (S.on(r) && r.hp) {
          const a = HP42.alive(r);
          const w = a.map(id => { const f = S.fx(id); return [id, f && f.taunt ? f.taunt.w : 1]; });
          if (w.length && w.some(e => e[1] !== 1)) return U.weighted(w);
        }
      } catch (e) { warn(e); }
      return pk0.apply(this, arguments);
    }, HP42);
    const hu0 = Layers.below('HP42.hurt', 'v105gear', HP42);
    Layers.add('HP42.hurt', 'v105gear', function (r, id, n) {
      try { if (n > 0 && S.on(r) && r.hp && !HP42.down(r, id)) n = S.onHurt(r, id, n); } catch (e) { warn(e); }
      return hu0.call(this, r, id, n);
    }, HP42);
    const ho0 = Layers.below('HP42.healOne', 'v105gear', HP42);
    Layers.add('HP42.healOne', 'v105gear', function (r, id, n) {
      try { if (n > 0 && S.on(r)) { const f = S.fx(id); if (f && f.healUp) n = n * (1 + f.healUp); } } catch (e) { warn(e); }
      return ho0.call(this, r, id, n);
    }, HP42);
  }
  // 回合開始、出手前、回合結束
  const ro0 = Layers.below('Explore.round', 'v105gear', E);
  Layers.add('Explore.round', 'v105gear', function () {
    const r = E.run, b = r && r.battle;
    if (S.on(r) && b && !r.over) { try { S.roundStart(r, b); } catch (e) { warn(e); } S.flush(); }
    return ro0.apply(this, arguments);
  }, E);
  const ma0 = Layers.below('Explore.memberAct', 'v105gear', E);
  Layers.add('Explore.memberAct', 'v105gear', function (id) {
    const r = E.run, b = r && r.battle;
    if (S.on(r) && b) {
      try {
        for (const x of [b, ...(b.adds || [])]) if (x && x.mk105 && x.mk105.by === id) delete x.mk105;
        S.purge(r);
      } catch (e) { warn(e); }
      S.flush();
    }
    return ma0.apply(this, arguments);
  }, E);
  const re0 = Layers.below('Explore.roundEnd', 'v105gear', E);
  Layers.add('Explore.roundEnd', 'v105gear', function () {
    const r = E.run, b = r && r.battle;
    if (S.on(r) && b && !r.over) { try { S.purge(r); S.roundEnd(r, b); } catch (e) { warn(e); } S.flush(); }
    return re0.apply(this, arguments);
  }, E);
  // 耗氣
  const qc0 = Layers.below('Explore.qiCost', 'v105gear', E);
  if (qc0) Layers.add('Explore.qiCost', 'v105gear', function (s) {
    const v = qc0.apply(this, arguments);
    try {
      const r = E.run, b = r && r.battle;
      if (v > 0 && S.on(r) && b.actor) { const f = S.fx(b.actor); if (f && f.qiCut) return Math.max(1, Math.round(v * (1 - f.qiCut))); }
    } catch (e) { warn(e); }
    return v;
  }, E);
  // 開戰第一回合搶先出手
  if (typeof Gear !== 'undefined' && Gear.order) {
    const go0 = Layers.below('Gear.order', 'v105gear', Gear);
    Layers.add('Gear.order', 'v105gear', function (id) {
      const v = go0.apply(this, arguments);
      try { const r = E.run, b = r && r.battle; if (b && b.round === 1 && S.on(r)) { const f = S.fx(id); if (f && (f.opener || f.first)) return 'first'; } } catch (e) { warn(e); }
      return v;
    }, Gear);
  }
})();

// ---------- 掉落和圖鑑 ----------
(function () {
  if (typeof Armory !== 'undefined' && Armory.drop) {
    const d0 = Layers.below('Armory.drop', 'v105gear', Armory);
    Layers.add('Armory.drop', 'v105gear', function (b) {
      const out = d0.apply(this, arguments);
      let x = null;
      try { x = Gear105.drop(b); } catch (e) { if (typeof console !== 'undefined') console.warn('v105gear', e); }
      return [out, x].filter(Boolean).join('、') || null;
    }, Armory);
  }
  if (typeof Bestiary !== 'undefined') {
    if (Bestiary.kill) {
      const k0 = Layers.below('Bestiary.kill', 'v105gear', Bestiary);
      Layers.add('Bestiary.kill', 'v105gear', function (b, dk) { if (b && b._g105 && Array.isArray(dk)) for (const x of [].concat(b._g105)) if (!dk.includes(x)) dk.push(x); return k0.apply(this, arguments); }, Bestiary);
    }
    if (Bestiary.dropIcon) {
      const di0 = Layers.below('Bestiary.dropIcon', 'v105gear', Bestiary);
      Layers.add('Bestiary.dropIcon', 'v105gear', function (x) {
        const m = x && typeof x.k === 'string' && x.k.match(/^g105:([wat]):(.+)$/);
        if (m && typeof ItemIcon !== 'undefined' && ItemIcon.img) return { ic: ItemIcon.img(`${m[1]}:${m[2]}`, 16, 'in38'), name: x.name };
        return di0.apply(this, arguments);
      }, Bestiary);
    }
  }
  if (typeof Elite86 !== 'undefined' && Elite86.dropList) {
    const dl0 = Layers.below('Elite86.dropList', 'v105gear', Elite86);
    Layers.add('Elite86.dropList', 'v105gear', function (id) {
      const out = dl0.apply(this, arguments);
      try {
        for (const s of [GEAR105.FROM[id], GEAR105.FROM2[id]]) if (s && Array.isArray(out)) out.push({ k: `g105:${s.k}:${s.id}`, name: `${s.d.name}（${GEAR105.SLOT[s.k]}）`, rate: `${Math.round(Gear105.rate(s) * 100)}%` });
      } catch (e) { Dbg.err(e); }
      return out;
    }, Elite86);
  }
})();

;
// ===== [v108skill.js] 條件不需要本人在場的 8 招夥伴招式（鎮邪、礦脈直覺、狐火燎原、擒賊擒王、獵人之眼、偃師手記、驚堂木、鐵肩硬扛），條… =====
// 用途：條件不需要本人在場的 8 招夥伴招式（鎮邪、礦脈直覺、狐火燎原、擒賊擒王、獵人之眼、偃師手記、驚堂木、鐵肩硬扛），條件到了以後要晚上找本人聊（閒聊鈕亮 ✦）、演完 `SK108` 的劇情才學會（`G.sk108`、`Sk108.play`；包招式的 `req`／`reqText`、`MateQuest.mark`、`UI.nightChat`，load 後 130ms）
// ============================================================
//  v108：靠「某個地方的事件」學會的夥伴招式，改成在那位夥伴自己的事件裡學會
//  ・原本這幾招只看條件（找到將軍家書、打倒某個頭目、圖鑑打倒幾種妖物…），條件在夥伴加入之前就達成的話，
//    夥伴一加入就會，玩家看不出是怎麼學的
//  ・現在條件達成、夥伴也在客棧時，晚上「閒聊」鈕會亮 ✦；去找他聊，演一小段他自己說明的劇情，演完才跳「習得新招式」
//  ・條件本身不變（SK108 表：夥伴｜招式 → 台詞）；學會的記在 G.sk108['夥伴|招式'] = 那一天
//  ・舊存檔：已經學會過的（G.skSeen 裡有）照樣算學會；前幾輪學會、跟著周目帶過來的（cycle.js 的 carry）也照舊
//  ・一天只演一段（跟 v108phase.js 的 Seg108 一起算）；有別的特別事件（支線、羈絆事件…）時先演那些
//  （載入順序：放在 v108phase.js 後面；req 在載入時包一次、load 後再包一次，排在 load 後 130ms）
// ============================================================
const SK108 = {
  'xuan|鎮邪': {
    tip: '找到將軍家書之後，玄塵有話想說',
    lines: [
      ['narr', '玄塵把你們從古墓帶回來的那封將軍家書借去，在燈下看到天色發白。'],
      ['xuan', '這封信上的念頭重得很。寫信的人一心惦記著家裡，墓裡那些東西碰到它，都會往後退。'],
      ['xuan', '貧道照著那股念頭，改了一道護身的符！以後碰上殭屍跟鬼魅，大家身上帶一張，挨打的時候會輕一些。'],
      ['player', '{妳|你}在將軍的家書上畫符？'],
      ['xuan', '沒有沒有！信原封不動，貧道是照著它的意思畫在黃紙上的！在將軍的信上亂畫，師父知道了會打人的。'],
    ] },
  'tie|礦脈直覺': {
    tip: '拿到天外隕鐵之後，姜鐵兒有話想說',
    lines: [
      ['narr', '姜鐵兒蹲在後院，拿{季:炭筆在地上|炭筆在地上|炭筆在地上|樹枝在雪地上}畫礦坑的岩層，畫得滿地都是，旁邊的人都沒有地方下腳。'],
      ['tie', '少掌櫃！礦坑裡那塊天外隕鐵，我想通了一件事！'],
      ['tie', '它卡在水晶石窟那裡，不是碰巧。石頭跟鐵都有紋路，順著紋路往下找，就知道好料在哪一層。'],
      ['tie', '你看，紋路在這裡轉了個彎，鎬子就要往這裡下。底下一定有好料！'],
      ['player', '聽起來跟挑西瓜差不多。'],
      ['tie', '哪有差不多！西瓜用敲的，石頭要用看的！'],
    ] },
  'jiu|狐火燎原': {
    tip: '青丘祭壇的事了結之後，胡九娘有話想說',
    lines: [
      ['narr', '夜深了，胡九娘坐在屋頂上，指尖點著一朵青色的火，把她身邊照得一片青。'],
      ['jiu', '玄尾放的那種狐火，奴家也會，小時候就是牠教的。那時候牠老是跑在前面，跑遠了還會停下來等奴家。'],
      ['jiu', '好幾百年沒有放過了，昨晚試了一下，居然沒忘。以後要是碰上成群的妖物，就交給奴家。'],
      ['player', '屋頂是木頭搭的，妳小心一點。'],
      ['jiu', '放心，奴家的火想燒誰才燒誰。……這火在奴家手上，總比在牠手上好。'],
    ] },
  'shenyan|擒賊擒王': {
    tip: '古墓的事了結之後，沈硯有話想說',
    lines: [
      ['narr', '沈硯坐在櫃檯邊，拿布擦著那塊舊捕快腰牌。'],
      ['shenyan', '古墓那個殭屍王倒下以後，有件事我想了好幾天。'],
      ['shenyan', '以前在縣衙抓人，最怕一窩人圍上來。可是只要先把跟在旁邊的放倒，帶頭的就慌了，下手也沒有那麼狠了。'],
      ['shenyan', '殭屍王身邊也跟著一堆手下，我想是一樣的道理。以後再碰上帶著手下的大傢伙，我們先收拾旁邊的，再對付牠。'],
      ['player', '聽起來是{妳|你}的老本行。'],
      ['shenyan', '本來就是。'],
    ] },
  'moyu|獵人之眼': {
    tip: '怪物圖鑑記了不少妖物，墨羽有話想說',
    lines: [
      ['narr', '墨羽在看客棧那本怪物圖鑑。他翻一頁就停下來，過了一盞茶的工夫才翻下一頁。'],
      ['moyu', '這本冊子記得很仔細。牠們怎麼走、躲在哪裡、從哪一邊撲過來，都寫在上面。'],
      ['moyu', '在山上打獵也是這樣。要先認得獵物，才知道箭往哪裡射，肉從哪裡下刀。'],
      ['moyu', '這些我都記下來了。以後出門，我先替大家看。'],
      ['player', '好，有你走在前面，我們可以少挨幾爪子。'],
    ] },
  'xiefu|偃師手記': {
    tip: '客棧學會了不少新菜，謝夫有話想說',
    lines: [
      ['narr', '深夜，灶房裡沒有點燈。謝夫胸口的心核一閃一閃的，照得鍋底忽明忽暗。'],
      ['xiefu', '少掌櫃。謝夫在核對心核裡的菜譜。'],
      ['xiefu', '主人留下的手記，缺了很多頁。客棧這些日子學會的新菜，剛好，補上了其中好幾頁。'],
      ['xiefu', '補好的手記，謝夫，已經重新刻進心核了。以後掌勺，就照這一份做。'],
      ['player', '所以，是我們客棧幫你主人把手記寫完了？'],
      ['xiefu', '更正。是一起寫完的。謝夫，這樣記錄。'],
    ] },
  'ruyan|驚堂木': {
    tip: '夜裡帶回來的奇聞多了，柳如煙有話想說',
    lines: [
      ['narr', '柳如煙咬著筆桿，把你們夜裡帶回來的奇聞，一段一段抄進小本子裡。'],
      ['ruyan', '少掌櫃，這幾段太好用了。昨天我在台上說古墓那一段，醒木一拍，前排的客人整個跳起來，嘻。'],
      ['ruyan', '我在想，嚇得住客人，說不定也嚇得住山裡那些東西。'],
      ['player', '妳要對妖怪說書？'],
      ['ruyan', '說書嘛，就是要人停下來聽。妖怪只要愣住那麼一下，就夠你們動手了吧？'],
    ] },
  'aniu|鐵肩硬扛': {
    tip: '客棧熱鬧起來以後，阿牛有話想說',
    lines: [
      ['narr', '客棧一天比一天熱鬧，大堂裡擠得轉不開身。打烊以後，阿牛一個人把桌子一張一張扛回原位。'],
      ['aniu', '少掌櫃，客人一多，什麼人都有。今天有兩個醉漢打起來，板凳差點砸到阿蓮姊！'],
      ['aniu', '俺就站到阿蓮姊前面，讓板凳砸俺背上。一點都不痛！'],
      ['aniu', '以後出門也一樣，有什麼東西打過來，俺先站過去擋。俺皮厚！'],
      ['player', '皮厚也會痛，別硬撐。'],
      ['aniu', '嘿嘿，俺知道啦。'],
    ] },
};

const Sk108 = {
  key(id, name) { return id + '|' + name; },
  // 學會了沒（劇情演過、舊存檔早就會、前幾輪帶過來的在 cycle.js 另外算）
  got(id, name) {
    if (typeof G === 'undefined' || !G) return true;
    if (G.sk108 && G.sk108[Sk108.key(id, name)] != null) return true;
    if (G.skSeen && Array.isArray(G.skSeen[id]) && G.skSeen[id].includes(name)) return true;
    return false;
  },
  skill(id, name) { const cs = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id]; return cs ? cs.skills.find(s => s.name === name) : null; },
  // 招式的條件外面再包一層：條件到了，還要演過那位夥伴的事件
  wrap() {
    for (const k in SK108) {
      const [id, name] = k.split('|'), s = Sk108.skill(id, name);
      if (!s || typeof s.req !== 'function' || s.req._k108) continue;
      const r0 = s.req;
      const r1 = function () { return !!r0.apply(this, arguments) && Sk108.got(id, name); };
      r1._k108 = true; r1.base = r0;
      s.req = r1;
      // 學會條件的說明後面補一句：之後要找本人聊聊
      const t0 = s.reqText;
      s.reqText = function () {
        const t = typeof t0 === 'function' ? t0.apply(this, arguments) : t0;
        const nm = typeof State !== 'undefined' && typeof G !== 'undefined' && G ? State.name(id) : (COMPANIONS[id] || {}).name || '';
        return t ? `${t}，之後找${nm}聊聊` : t;
      };
    }
  },
  // 條件到了、還沒演：今晚可以演
  pending(id) {
    if (typeof G === 'undefined' || !G || !G.companions[id] || id === 'player') return null;
    for (const k in SK108) {
      const [cid, name] = k.split('|'); if (cid !== id || Sk108.got(id, name)) continue;
      const s = Sk108.skill(id, name); if (!s || !s.req || !s.req.base) continue;
      let ok = false; try { ok = State.lv(id) >= (s.lv || 1) && !!s.req.base(id); } catch (e) { ok = false; }
      if (ok && (!SK108[k].when || SK108[k].when())) return k;   // v243：when 是最早哪一天可以演
    }
    return null;
  },
  play(id, after) {
    const k = Sk108.pending(id); if (!k) return after && after();
    const L = SK108[k].lines.map(l => [...l]);
    if (typeof Seg108 !== 'undefined') Seg108.mark(id);
    UI.dialog(Seen197.s(L, 'sk:' + k), () => {
      G.sk108 = G.sk108 || {}; G.sk108[k] = G.day;
      // 演完才跳「習得新招式」（Skills.fresh 會記下來並跳卡片）
      try { if (typeof Skills !== 'undefined' && Skills.fresh) Skills.fresh(id); } catch (e) { Dbg.err(e); }
      UI.renderTop();
      after && after();
    });
  },
  install() {
    if (Sk108._on || typeof MateQuest === 'undefined' || typeof UI === 'undefined') return;
    Sk108._on = true;
    Sk108.wrap();
    const mk0 = Layers.below('MateQuest.mark', 'v108skill', MateQuest);
    Layers.add('MateQuest.mark', 'v108skill', function (id) {
      const out = mk0.apply(this, arguments);
      if (out) return out;
      try {
        if (!G || !G.companions[id] || id === 'player' || !State.available(id)) return out;
        if (typeof Seg108 !== 'undefined' && Seg108.today(id)) return out;
        if (Sk108.pending(id)) return 'sk108';
      } catch (e) { Dbg.err(e); }
      return out;
    }, MateQuest);
    MateQuest.MARK_TIP.sk108 = '今晚有話想對你說';
    const nc0 = Layers.below('UI.nightChat', 'v108skill', UI);
    Layers.add('UI.nightChat', 'v108skill', function (id) {
      if (State.apOK() && G.companions[id] && MateQuest.mark(id) === 'sk108') {
        UI.spendAP();
        const first = !G.chattedToday[id];
        G.chattedToday[id] = true;
        UI.addAff(id, first ? 3 : 1);
        UI.renderTop();
        return Sk108.play(id, () => UI.renderNight());
      }
      return nc0.apply(this, arguments);
    }, UI);
  },
};
if (typeof window !== 'undefined') window.Sk108 = Sk108;
Sk108.wrap();
if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(() => Sk108.install(), 130));

;
// ===== [v109path.js] 祕境找路：每一層往下的路要先在上一層探索找到（前 3 次找不到、第 4 次起才有機會、第 9 次一定找到，打輸那一次不算… =====
// 用途：祕境找路：每一層往下的路要先在上一層探索找到（同一層前 3 次一定找不到，第 4～8 次 30、35、40、45、50%，第 9 次一定找到，`PATH109.MIN`／`P`／`STEP`／`MAX`；那一次探索遇到的戰鬥打輸了就不算，v127，記在 `G.path109`、帶到下一輪）；還沒找到時往下的按鈕寫「還沒找到前往下層的道路。」、名字「？？？」；找到時帶出門的夥伴說一句下一層的樣子（`PATH109.FEAT` 每層特徵 × `PATH109.MATE` 每人說法，王房的上一層走進去就自動找到路，照那張圖擋住路的東西說 `PATH109.SEAL`／`SPOT`，鑰匙已經先拿到時少掌櫃說 `PATH109.PLAYER.key`），說完跳特別通知（Fanfare `map109`）；打倒帶鑰匙的異種等戰鬥、對話、戰利品頁結束後跳特別通知（`key109`，包 `KEY101.give`）；荒山古墓拿掉中元封印（`TOMB109`）；新增 43 則祕境環境傳聞、重寫 5 則（`RUMOR109`、`RUMOR109_FIX`）。包 `Explore.deeperState/explore/enter`、`Secrets.giveRumor`。v87entry 同時修了第一次遇到異種有時沒有「強敵襲來」（改照實際遇到的那一隻判斷、對話開著就等說完），節拍放慢 ×1.2。樣式在 css/v109.css
// ============================================================
//  v109：祕境找路——每一層都要先在上一層探索、找到往下的路，才能往下走（2026-12-16）
//  ・每一層往下的路一開始都是鎖住的。在那一層按「留在此地探索」一次，就有 30% 找到往下的路；
//    同一層探了 4 次還沒找到，第 5 次一定找到（PATH109.P、PATH109.MAX）。找到的路之後每一輪都記得
//  ・v127（2026-12-17 使用者要求）：機會改成第一次 30%，每沒找到一次多 5%（35、40、45%），第 5 次一定找到（PATH109.STEP）。
//    那一次探索遇到妖物、事件，要等戰鬥和事件都結束才擲；打輸了（這一趟倒下回客棧）那一次不算，留到下一次（Path109.tryAt）。
//  ・v225、v227（作者 2026-12-28「至少探索3次之後才可以搜索到」，同一天再給了每一次的機會）：同一層前 3 次一定找不到，
//    第 4 次 30%、第 5 次 35%、第 6 次 40%、第 7 次 45%、第 8 次 50%，第 9 次一定找到（PATH109.MIN、P、STEP、MAX）。
//    菜和裝備加的機會要到第 4 次才有用。次數跨夜累計。
//    支線還擋著路的時候（QGATE109）探索也算進前 3 次裡，支線一辦完，下一次探索就有機會找到，不用從頭再探三次
//    體力或時間不夠、按鈕寫「夜已深」時，還沒找到的那一層照樣寫「？？？」（以前會露出名字）。
//    往王房那一層的鑰匙在找到路以前就先拿到了：找到時少掌櫃多說一句「之前從○○身上拿到的鑰匙好像可以用」（PATH109.PLAYER.key），通知也照著改
//  ・還沒找到時，往下的按鈕寫「還沒找到前往下層的道路。」，要去的那一層名字是「？？？」
//  ・先後：先要找到路，再看原本的條件（v101 鑰匙、封印、等級、體力）；三周目深層還沒開（v73 的傳聞＋王房頭目）時不找路
//  ・找到時：帶出門的夥伴先說一句這一層下面長什麼樣（每位夥伴自己的說法 × 每一層的特徵，PATH109.FEAT／MATE），
//    兩位夥伴時第二位接一句，只有一位夥伴時少掌櫃接，一個人出門時是旁白＋少掌櫃；
//    下面是要鑰匙的那一層（深層、底層）時，改說被擋住的那一段（PATH109.SEAL）
//  ・v192seal（作者 2026-12-23）：王房的上一層不用探索，走進去、夥伴的同行對話說完就自動找到路（Path109.arrive）。
//    台詞照那張圖擋著路的東西寫：一位夥伴發現入口、一位試了打不開（MATE 第五、六欄，每人照自己的口氣；SPOT 是跟那個地方有關的人），
//    少掌櫃說去找附近的怪物。鑰匙先拿到了就說鑰匙在發亮，對話和通知按掉以後那張圖才散開（art-08 的 Far180.ready）。
//    這一段一定在打異種之前（作者 2026-12-23）：演過以前走進來不會遇到埋伏、按探索會先演這一段，帶鑰匙的異種在別層也不出現（KEY101.hide）。
//    支線在這一層的那一步還沒做完（QGATE109 的 q4、g5）時一樣看得到路，有鑰匙也先不能往下走（PATH109.QWHY）
//  ・對話說完跳特別通知（Fanfare 的 map109）：「找到○○的地圖了，可以前往下一層樓了。」
//  ・打倒帶鑰匙的異種：除了原本那行文字，戰鬥、對話、戰利品頁都結束以後再跳特別通知（Fanfare 的 key109）
//  ・荒山古墓：殭屍王那一層不再等七月中元過後，也不用封印石門那段事件，拿到鑰匙就能進去（TOMB109）
//  ・祕境傳聞：舊的幾則補上地方的氣氛，每個祕境另外多兩三則跟環境有關的傳聞（RUMOR109，去過或打聽到那個祕境以後才會聽到，
//    不會每次都搶在菜譜傳聞前面）
//  ・存檔：G.path109 = { f: { 樓層 id: { c 第幾輪, d 那一天 } }, t: { 樓層 id: 這一層探了幾次 } }
//    舊存檔第一次讀到時：這一輪到過的樓層、打倒過的頭目那一層以前、上一輪去過的祕境的頭目那一層以前，都當成已經找到
//    年底寫進通關紀錄（Cycle.onRecord，carry.path109），新的一輪放回去（Cycle.onApply）
//  ・無頭模擬：照樣擲骰、照樣鎖，不跳對話和通知，只寫一行紀錄
//  ・v118（2026-12-16 使用者追加）：支線要在這一層做的那一步還沒做完，往下的路就找不到（已經找到的路也先擋著，
//    畫面照樣寫「還沒找到前往下層的道路。」）。只擋後山礦坑（天外隕鐵）和荒山古墓（古墓夜哭），狐仙古林不擋（使用者決定）。
//    條件表在 QGATE109；這一輪已經走到更深、支線做完或保留下來（v85keep）、頭目已經打倒、那一步現在不會發生時都不擋
//  （包 Explore.deeperState、explore、enter、Secrets.giveRumor、KEY101.give；放在 v73deep、v101key、v103tomb 後面）
// ============================================================

const PATH109 = {
  MIN: 4,          // v225、v227：同一層第幾次探索才開始有機會找到（以前都是 0）
  P: 0.3,          // 第 MIN 次找到往下的路的機會
  STEP: 0.05,      // v127：每沒找到一次，下一次的機會多這麼多（第 4～8 次 30、35、40、45、50%）
  MAX: 9,          // 同一層第幾次探索一定找到
  WHY: '還沒找到往下一層的路。',
  // v245：找過幾次以後換的說法 [至少幾次, 句子]；WHYQ 是支線還等在這一層、路暫時不會出現
  WHYN: [[6, '還沒找到路，不過應該就在這附近了。'], [3, '還沒找到路，不過地上有人走過的痕跡。']],
  WHYQ: '還沒找到路。這一層好像還有別的動靜。',
  QWHY: '「{Q}」在這一層還沒辦完。',   // v192：王房的路找到了、鑰匙也有了，支線在這一層的那一步還沒做完（QGATE109）
  HIDE: '？？？',
  SKIP: ['jie'],   // 碎裂迴廊（最終主線）有自己的砂牆
  // 每一層（要去的那一層）的特徵：[路, 看到、聽到的]
  FEAT: {
    // 後山礦坑
    q2: ['一條鋪著鐵軌、一路往下的舊坑道', '裡面還停著一輛礦車，頂上的木樑看起來不太牢。'],
    q3: ['一條通往地下河的石縫', '裡面好暗，只聽得到水流的聲音。'],
    q4: ['一道透出紫光的岩縫', '從縫裡看進去，整面石壁都在發亮。'],
    q5: ['一條越走越熱的斜坡', '底下紅通通的，熱氣一陣一陣往上冒。'],
    q6: ['熔岩退開以後露出來的一條石縫', '底下有東西在跳，撲通撲通的，跟心跳一樣。'],
    q6b: ['一條從熔爐旁邊岔出去的岩廊', '牆上長滿了紅色的晶石，摸起來溫溫的。'],
    q7: ['一條通往熔爐正中央的窄路', '越往裡面走，火燒的聲音就越大，連說話都要用喊的。'],
    // 荒山古墓
    g2: ['一條穿過墓園、通往老樹林的小路', '樹枝把月光全都遮住了，裡面黑漆漆的。'],
    g3: ['一條往墓園深處去的石板路', '兩邊的墳一座比一座高，石塔下面還有鬼火在飄。'],
    g4: ['一條通往亂葬崗的土坡路', '那邊的月亮紅得不對勁，烏鴉叫個不停。'],
    g5: ['一條往地底下去的墓道', '兩邊站著石人和石馬，火把照過去也看不到盡頭。'],
    g6: ['墓道盡頭的一扇大石門', '門縫裡透出綠色的火光。'],
    g7: ['壓在棺材底下的一段石階', '底下有水聲，還有一點青色的燈光。'],
    g7b: ['一片沿著地下河往下游去的河灘', '越走河面就越寬，岸邊開滿了白色的蓮花。'],
    g8: ['河灘盡頭的一座木棧橋', '那麼大的一條河，居然連一點水聲都聽不到。'],
    // 狐仙古林
    f2: ['一條鑽進竹林裡的小路', '裡面的白霧好濃，每一根竹子看起來都一樣。'],
    f3: ['一條往溪谷下去的石階', '谷底飄著好多藍色的火，一團一團的。'],
    f4: ['一條往山坡上去的小徑', '那邊的月亮大得嚇人，地上開滿了白色的花。'],
    f5: ['一條通到懸崖上面的石階', '上面掛滿了紅繩和燈籠，鈴鐺一直響個不停。'],
    f6: ['一條從祭壇後面通出去的雪白小路', '小路的另一頭在下雪，雪地上全都是狐狸的腳印。'],
    f6b: ['一條往雪林深處去的小路', '前面好像有一座結冰的湖，亮得像鏡子。'],
    f7: ['雪林盡頭的一片空地', '雪下得好大，地上卻連一個腳印也沒有。'],
    // 偃師地宮
    y2: ['一扇會自己轉開的銅門', '門後面的齒輪聲好大，聽起來像是整座大殿都在轉。'],
    y2b: ['一條往下走的鐵梯', '底下有水聲，還有東西被水推著，咚咚咚地響。'],
    y3: ['水車後面的一條窄廊', '裡面看得到爐火的光，還聽得到敲敲打打的聲音。'],
    y4: ['藏在工坊地板底下的一個入口', '底下全都是咬在一起的齒輪，轟隆轟隆地轉個不停。'],
    y4b: ['機巢角落裡的一條小通道', '那邊飄來花香，還聽得到嗡嗡嗡的聲音。'],
    y5: ['一條所有齒輪都朝著它轉的路', '最裡面有一座圓台，上面空空的，不知道是給誰站的。'],
    // 孤峰劍冢
    j1b: ['一條往兩座山峰中間去的山路', '那邊的風好大，還有很多鐵片互相碰來碰去的聲音。'],
    j2: ['一條通到大坑旁邊的山路', '坑裡插滿了劍，霧裡一直聽得到劍鳴聲。'],
    j2b: ['一條往半山腰繞下去的小路', '那邊有一潭水，藍藍的，看起來很冷。'],
    j3: ['一條往山頂去的陡坡', '上面是一整片雲海，崖邊還插著一把比人還高的劍。'],
    j4: ['劍心崖上的一道裂縫', '下面深得看不到底，還有好多斷劍浮在半空中。'],
    j4b: ['崖壁上裂開的一道山谷', '山谷裡長滿了竹子，葉子尖得會割傷人。'],
    j5: ['一條往深淵最底下的路', '底下的斷劍全都劍尖朝上，風一吹就嗡嗡地響。'],
    // 摘星台
    x1b: ['階梯最上面的一扇大門', '門後面好像是一座大殿，屋頂破了，星光整片照在地上。'],
    x2: ['一段往下通到湖邊的台階', '湖裡的星星比天上的還多。'],
    x2b: ['一條貼著崖壁往上繞的白玉棧道', '棧道下面沒有地，只有一條銀河在流。'],
    x3: ['棧道盡頭的一段長石階', '最上面有一座圓台，台上有一座好大的渾天儀在轉。'],
    x4: ['從摘星台頂上一路往天上去的石階', '石階一直通到天上，上面好像有河水的聲音。'],
    x4b: ['一片沿著天河往上游去的淺灘', '水只淹到腳踝，還有銀色的小魚在腳邊游來游去。'],
    x5: ['天河斷掉的那一頭', '河水流到那裡，就變成星光往下掉。'],
    // 虎牢古關
    h2: ['一條往烽火台去的坡道', '上面的火燒得好旺，把整片荒原照得通紅。'],
    h2b: ['一道通往甕城的城門洞', '裡面四面都是牆，牆頭上還架著弩。'],
    h3: ['甕城後面一條通往城樓的馬道', '樓上傳來呼呼的風聲，聽起來是有人在舞戟。'],
    h4: ['白門樓後門外的一條古道', '外面是一片古戰場，很遠的地方有一面破鼓在響。'],
    h4b: ['古陣後面一條留著車輪印的路', '那邊有一整排倉房，地窖的門還封著。'],
    h5: ['一條通往古陣正中央的路', '正中間搭著一頂元帥的大帳，四周連一點風都沒有。'],
    // 流霞仙島
    w2: ['一條往雲上桃林去的小路', '花瓣一直往下掉，香得不得了。'],
    w2b: ['桃林盡頭的一段石階', '前面有一道金紅色的瀑布，是從雲上面掉下來的。'],
    w3: ['瀑布旁邊一路往上的石階', '最上面有一座白玉亭子，旁邊的池水映著月亮。'],
    w4: ['瑤池倒影裡的一條路', '踩著水裡的倒影往上走，居然真的走得進去。'],
    w4b: ['瑤闕後面的一道花門', '門裡種滿了好大的白花，還有幾隻玉做的鶴。'],
    w5: ['一條通往正殿的白玉長廊', '大殿的屋頂開了一個圓圓的口，光從那裡照下來。'],
    // 歸墟海眼
    gx2: ['一條順著倒流的海水往上走的路', '頭頂上倒掛著一座宮殿，珊瑚燈一盞一盞亮著。'],
    gx2b: ['一條穿過巨大鯨骨的通道', '鯨魚的肋骨一根一根彎在頭頂上，骨縫裡還在發光。'],
    gx3: ['鯨骨盡頭往燈塔去的石階', '海水在那裡轉成了一個好大的漩渦。'],
    gx4: ['一條跟著漩渦往下沉的水道', '底下的水又黑又重，好像有一隻大眼睛在看這邊。'],
    gx4b: ['海眼底下裂開的一道海溝', '海溝底下黑漆漆的，連燈光都照不進去。'],
    gx5: ['海溝最深處的一道裂口', '那裡的水完全不動，有東西在很遠的地方呼吸。'],
    // 鏡淵
    jy2: ['長廊盡頭的一面大鏡子', '鏡子後面是一座倒過來的小鎮。'],
    jy2b: ['倒影城盡頭的一條巷子', '巷子的另一頭有鑼鼓聲，好像有人在唱戲。'],
    jy3: ['戲台後面的一道裂縫', '裡面什麼都沒有，只有一面裂開的大鏡子。'],
    jy4: ['巨鏡後面的一片白光', '那邊白茫茫的，連自己的影子都看不到。'],
    jy4b: ['一條通往白色樹林的小路', '那裡的樹是白的，連果子也是白的。'],
    jy5: ['白樹林盡頭的一片空地', '四周白得看不到邊，站久了會忘記自己長什麼樣子。'],
    // 雲海天闕
    yq2: ['雲階上面的一座樓閣', '樓裡的每根柱子都纏著閃電，雷聲轟隆隆的。'],
    yq2b: ['雷閣後面的一條長廊', '裡面掛滿了滴水計時的漏壺，滴答滴答響個不停。'],
    yq3: ['長廊盡頭的一座高樓', '樓裡一盞燈都沒有點，只聽得到風聲。'],
  },
  // 王房（要鑰匙的那一層）：上一張圖被什麼東西擋著，照畫面寫（art-08.js 的 Far180.FAR）。鍵是王房的樓層
  // w 擋路的東西叫什麼、k 哪一種（hard 推得到的、mist 霧和雲、flow 一直流的、odd 說不出來的怪東西，對到 MATE 第六欄）、d 看到什麼、s 後面好像有什麼
  SEAL: {
    q5: { w: '水晶', k: 'hard', d: '洞口被落石和好大一塊水晶堵住了', s: '石縫裡透出火光，後面應該有個入口。' },
    q7: { w: '岩漿', k: 'flow', d: '岩廊盡頭的岩漿一直從上面流下來，把整個洞口都蓋住了', s: '後面一直傳來火燒的聲音，應該還有路。' },
    g6: { w: '石門', k: 'hard', d: '前面那扇大石門被鐵鍊拴住了，上面還貼了一張符', s: '門縫裡透出一點綠光，後面應該還有路。' },
    g8: { w: '霧', k: 'mist', d: '河面上全是霧，往對岸的路被一排青燈攔住了', s: '對岸好像有一座牌坊的影子。' },
    f5: { w: '霧', k: 'mist', d: '祠堂後面的山坡被霧和一圈狐火圍住了', s: '霧裡看得到幾級石階，是往上走的。' },
    f7: { w: '冰牆', k: 'hard', d: '湖對面有一整排冰牆擋著路', s: '冰裡面有藍色的火光，後面看起來是一間屋子。' },
    y3: { w: '閘門', k: 'hard', d: '水車旁邊有一道青銅閘門，中間卡著一顆齒輪', s: '門後面傳來爐火的聲音，應該是通的。' },
    y5: { w: '蜂蠟', k: 'hard', d: '牆上有一道六角形的門，被蜂蠟整個封死了', s: '蜂蠟後面透出藍光，裡面有東西在轉。' },
    j3: { w: '風雪', k: 'mist', d: '往山頂的路被一個風雪捲成的大漩渦擋住了，外圍還有飛劍繞著轉', s: '後面好像立著什麼很高的東西。' },
    j5: { w: '竹子', k: 'hard', d: '這邊的竹子一根擠著一根，密到人都走不過去', s: '竹子的縫隙裡有冷風往外吹，後面應該是空的。' },
    x3: { w: '星雲', k: 'mist', d: '石階最上面被一大片星雲蓋住了', s: '上面應該還有一座平台。' },
    x5: { w: '星光', k: 'flow', d: '前面的星光像瀑布一樣從天上掉下來，把路擋住了', s: '後面好像有什麼東西浮在半空中。' },
    h3: { w: '鐵閘', k: 'hard', d: '北門的鐵閘放下來了，上面還掛著一把大銅鎖', s: '門洞後面黑漆漆的，應該通得出去。' },
    h5: { w: '紅霧', k: 'mist', d: '糧倉中間有一團紅色的霧，前面還有好幾支長戟交叉擋著', s: '霧裡好像立著一面大鼓。' },
    w3: { w: '瀑布', k: 'flow', d: '瀑布上有一圈發光的法陣，把後面的洞口擋住了', s: '水後面看得到亭子的一角。' },
    w5: { w: '雲海', k: 'mist', d: '往上的路全都被雲海蓋住了，中間還有一圈金色的法陣', s: '雲上面好像有一座宮殿的影子。' },
    gx3: { w: '漩渦', k: 'flow', d: '鯨骨盡頭有一面水牆一直在轉，把出口堵住了', s: '水牆後面看得到燈光。' },
    gx5: { w: '那隻眼睛', k: 'odd', d: '岩壁上有一隻好大的眼睛，閉得緊緊的', s: '眼皮底下透出一點光，後面看起來很深。' },
    jy3: { w: '紅幕', k: 'odd', d: '戲台中間那面大鏡子被紅幕遮住了，上面還貼著一張符', s: '紅幕後面應該還有地方。' },
    jy5: { w: '那片白', k: 'odd', d: '樹林盡頭有一塊地方，白得什麼都沒有，像一張還沒畫過的紙', s: '靠近一點看，裡面有一點山的影子。' },
    yq3: { w: '雷雲', k: 'mist', d: '長廊外面全都是正在打雷的雲，走不出去', s: '雲裡面看得到一座高樓。' },
  },
  SEAL0: { w: '石門', k: 'hard', d: '前面有一道很大的石門，門上掛著鎖', s: '門後面應該還有路。' },
  // 跟這個地方特別有關的夥伴，試著打開的那一句另外寫（'王房:夥伴'）；有帶他就由他說
  SPOT: {
    'q5:tie': '水晶很脆，平常我敲一下就碎了！這一塊我敲了二十幾下，碎的是我的錘柄！我爹說過，敲不碎的石頭，裡面一定有東西。',
    'q5:miao': '水晶平常很愛講話的，這一塊都不講。吶，它的嘴巴閉得好緊，一定是有人跟它說「不准說」。',
    'q5:hailao': '放屁！水晶哪有這麼硬的！你看老子這把鐵鉤，撬過鯨魚骨頭都沒事，現在彎了！',
    'g6:xuan': '這張符不是貧道這一派的。最後一筆往裡面勾，是怕裡面的東西出來……貧、貧道不撕！你們也不准撕！',
    'g6:shenyan': '鐵鍊從外面拴的，扣了四道，符也貼在外面。防的是裡面的東西。我拆不掉。',
    'g8:qiushui': '我撐了這麼多年的船，沒有看過青燈攔河。我把燈舉高，它們也跟著舉高。',
    'g8:huiming': '阿彌陀佛，這些青燈是來守河的。貧僧念了一段經給它們聽，它們聽完，排得更整齊了。',
    'f5:jiu': '這是狐火結的陣，奴家認得。這裡的主人沒有點頭，連奴家也進不去。',
    'h3:shan': '俺以前的鏢局也裝過這種鐵閘，俺一隻手就抬得起來。這一道，俺兩隻手、兩隻腳都用上了，它連吱一聲都沒有。',
    'h5:lubu': '這是煞氣，打過硬仗的地方才有！吾叫那些長戟讓開，它們一支都不動！好兵！可惜不是吾的兵！',
    'y5:xiefu': '這些蜂蠟，是銅蜂封的。謝夫，刮了一下，刮不掉。牠們上工，很認真。謝夫，沒有意見。',
    'y5:tiangu': '好多蜂蠟喔！我刮到指甲都痛了，連一點點都刮不下來！哼，我還是第一次遇到這麼小氣的蜜蜂。',
    'j5:miao': '竹子說，它們不是故意要擋路的。吶，有人叫它們擠在一起，它們的腳都踩到別人的腳了。',
    'j5:yan': '竹葉利得跟劍一樣。砍掉一根，馬上又長出一根。我教徒弟，要是有這麼快就好了。',
    'x5:yaoguang': '這些星星本來不住在這裡的。{C}，它們掉得好快，都來不及跟我說話。',
    'gx3:hailao': '漩渦老子見多了，沒有一個會乖乖停在原地轉的！這一個，底下一定是讓人拿鐵鍊拴住了！',
    'gx3:qiushui': '河裡的漩渦會自己移走。這一個，從我們來到現在，一步也沒有走。',
    'gx5:haire': '我守燈的時候，它就在這裡了。{C}，三百年，我沒有看過它睜開。',
    'jy3:ruyan': '這種幕要到壓軸才會拉開。我剛剛去掀了一下，掀不動，另一頭有人扯著呢。噗，是誰這麼怕被人看呀？',
    'jy3:hongxiao': '戲台上的幕，我掀過幾百次了。哼，就只有這一塊，敢跟姑奶奶拔河。',
    'jy5:mo': '在下想在上面題幾個字，墨水一沾上去就不見了，連落款都沒有給在下留。',
    'w3:guqu': '我以前常來這裡練指法，那時候水上沒有這一圈法陣。水聲被它壓低了半個音。',
    'w5:guqu': '以前我走過來，這片雲會自己讓路。今天它沒有認出我。',
    'yq3:zhongwan': '我以前每天晚上都從這裡走過去，閉著眼睛也會走。{C}，現在睜著眼睛，也看不到路。',
  },
  FEAT0: ['一條往下的路', ''],
  // 每位夥伴：[稱呼, 變成知己或戀人以後還是用這個稱呼, 發現的說法, 接話, 到王前房間發現被擋住, 試了打不開（照 SEAL 的 k 挑一句）]
  // {C} 稱呼。前兩欄台詞：{W} 路、{S} 看到聽到的；後兩欄：{D} 看到什麼、{S} 後面好像有什麼（{S!} 句尾換成驚嘆號）、{W} 擋路的東西
  MATE: {
    lian: ['少掌櫃', false,
      ['{C}，快來！阿蓮發現{W}！{S}', '{C}，這邊、這邊！這裡有{W}。{S}阿蓮不敢走前面，可是又好想去看看喔。', '{C}，你看那裡……是{W}吧？{S}'],
      ['阿蓮跟在{C}後面就好。你走慢一點喔。', '那阿蓮先把乾糧包好。進去了還不知道要待多久呢。', '嗯！阿蓮也一起去。'],
      ['{C}，你看那邊……{D}。{S}', '阿蓮剛剛差點走過頭了！{C}，你看，{D}。{S}'],
      { hard: '阿蓮往前推、往後拉，還試過往旁邊滑。{C}，{W}三種都不是。',
        mist: '阿蓮往{W}裡面走，一邊走一邊數，數到二十，又走回{C}旁邊了。阿蓮沒有數錯喔。',
        flow: '阿蓮蹲在旁邊等它停，把飯糰都吃完了，{W}還是沒有停。{C}，你那邊還有沒有飯糰？',
        odd: '阿蓮對著{W}說了「打擾了」，站在那裡等。等到腳都痠了，也沒有人說「請進」。' }],
    qing: ['{P}', true,
      ['{C}，這邊有{W}！{S}我先走前面，你跟緊一點！', '找到了！是{W}。{S}哼哼，這就是劍修的直覺！', '{C}，你過來看，這裡有{W}。{S}……我才沒有在發抖。'],
      ['走吧走吧，我的劍等不及了！', '我在後面守著。要是有東西撲過來，我一劍就解決牠！', '好，既然都找到了，哪有不走的道理！'],
      ['{C}，你快來看！{D}！{S!}', '等一下，先別走！{D}。{S}我就說這裡還有路吧！'],
      { hard: '我拿劍鞘敲，用腳踢，還退後十步衝過去撞！{W}沒事。誰來扶我一下。',
        mist: '我衝進去兩次，被{W}推出來兩次！……好啦，三次。{C}，你不要幫我數！',
        flow: '我跟{W}比誰先停下來，我輸了！它又不用換氣，這樣不公平！',
        odd: '推也推不動，砍也砍不破，我只好瞪著{W}，看誰先輸！剛才那個不算，是有灰塵！' }],
    mo: ['少掌櫃', false,
      ['{C}，在下找到{W}了。{S}請等一下，在下先記下來。', '有了！這裡有{W}。{S}跟在下在書上看到的不太一樣。', '{C}，請看這邊，有{W}。{S}不要緊，在下的腿雖然有點軟，還是走得動的。'],
      ['在下先把路線畫下來，這樣回去的時候才不會迷路。', '書上寫得再清楚，也比不上自己親眼看一次。在下這就跟上。', '請帶路，在下跟著走就是了。'],
      ['{C}，請看那邊，{D}。{S}在下應該沒有眼花吧？', '在下剛才畫路線圖，畫到這裡的時候，發現少了一塊。{C}，{D}。{S}'],
      { hard: '{W}這個樣子，書上叫做「封禁」。怎麼解，寫在下冊。在下當年只買得起上冊。',
        mist: '在下走在{W}裡，想到一句好詩，急著出來寫。出來一看，還是剛才進去的地方，詩也忘了。',
        flow: '在下在數{W}隔多久停一次。數到七百多，{C}叫了在下一聲，只好從頭再來。到現在還沒有停過。',
        odd: '在下把讀過的書都想了一遍，沒有一本寫過{W}。也好，在下回去自己寫一本。' }],
    miao: ['少掌櫃', false,
      ['{C}，吶，這裡有{W}！{S}', '吶吶，青苗趴在地上聽了一下，就找到{W}了！{S}', '{C}，青苗發現{W}了！{S}我們去看看好不好？'],
      ['青苗要拉著{C}的衣角走喔，你不可以把我甩掉。', '吶，前面也會有花草嗎？青苗想跟它們說說話。', '好！青苗不怕！……只有一點點怕。'],
      ['{C}，吶，你看！{D}耶。{S}', '吶，青苗找到一個奇怪的地方。{D}。{S}'],
      { hard: '吶，青苗去搔{W}的癢，搔了好多下，它都沒有笑。它是真的動不了耶。',
        mist: '青苗把手伸進{W}裡，它又把手還給青苗。吶，它說它不收。',
        flow: '青苗請{W}等一下，它說好，說完就跑掉了。吶，後面來的不認識青苗，又要重講一次！',
        odd: '青苗問{W}要不要喝水，它不講話。吶，不喝水又不講話，它到底是什麼呀？' }],
    shan: ['小掌櫃', false,
      ['{C}，這邊有{W}！{S}俺先過去探一探路。', '俺找到{W}了。{S}', '{C}快看，這裡有{W}！{S}俺走前面。'],
      ['俺走前面，{C}跟在俺後面就好。', '好，大家把手上的傢伙拿穩了。', '有啥好怕的，走！'],
      ['{C}，過來看！{D}！{S!}', '俺走鏢走慣了，哪裡藏著路，俺看一眼就曉得。{C}你看，{D}。{S}'],
      { hard: '俺用肩膀頂，頂到聽見「喀」的一聲。是俺的骨頭，{W}沒有響。',
        mist: '俺在{W}裡頭繞了三圈，出來還是這裡。走鏢要是走成這樣，是要退人家錢的。',
        flow: '俺看它一眼，喝一口酒，想等個空檔。{W}沒有停，酒先沒有了。{C}，下回多帶一壺。',
        odd: '俺拳頭都舉起來了，又放下。{W}看不出是誰家的東西，打壞了，俺賠不起。' }],
    jiu: ['小掌櫃', false,
      ['{C}，奴家聞到了，這裡有{W}。{S}', '這裡有{W}。{S}{C}，跟緊奴家。', '哎呀，這裡藏著{W}。{S}這種地方，奴家最喜歡了。'],
      ['怕什麼，有奴家在。', '走吧，奴家替{C}看著後面。', '那邊的味道不太對，你們可別亂碰東西。'],
      ['{C}，別走那麼快。{D}，你沒看見嗎？{S}', '呵，奴家的鼻子可不會錯，這裡有古怪。{D}。{S}'],
      { hard: '呵，封了一層還不夠，又疊了七層。把{W}封成這樣的人，膽子一定很小。',
        mist: '奴家放了一朵狐火進{W}探路。它繞了一圈就跑回來，躲在奴家袖子裡，怎麼哄都不肯出來。',
        flow: '奴家活了五百年，別的不敢說，等是很會等的。{W}這個樣子，奴家等得起，你們等不起。',
        odd: '奴家對{W}笑了一下，它連看都不看。哼，沒有眼光。' }],
    tie: ['少掌櫃', false,
      ['{C}，這邊有{W}！{S}', '找到了！這裡有{W}。{S}我爹說過，越難找的地方，越挖得到好礦！', '{C}，你過來看，有{W}。{S}'],
      ['走吧！我把錘子拿在手上了。', '我先敲敲旁邊，聽聽看牢不牢。', '好，我跟上。'],
      ['{C}，你看這裡！{D}！{S!}', '咦，這裡跟別的地方不太一樣。你看，{D}。{S}'],
      { hard: '我掄起錘子用力敲下去，{W}沒有事，我從手指頭一路麻到牙齒！等、等一下，我再敲一次！',
        mist: '我對著{W}揮了一錘，什麼都沒打到，自己轉了兩圈！{C}，哪一邊是前面？',
        flow: '我爹說，爐子裡的火沒有人搧，就會小下去。{W}從頭到尾都一樣大，後面一定有人在搧！',
        odd: '我敲了{W}一下，一點聲音都沒有！敲得出聲音的東西我都不怕，這個我不要再敲了！' }],
    xuan: ['少掌櫃', false,
      ['{C}，貧道找到{W}了。{S}先、先等貧道唸完一段咒，我們再走。', '{C}，這裡、這裡！有{W}！{S}', '貧道的符紙一直在抖……{C}，前面有{W}。{S}'],
      ['貧道、貧道走在{C}後面就好。', '貧道先多畫幾張護身符，大家一人帶一張。', '師父說過，該走的路是躲不掉的。咳，我們走吧。'],
      ['{C}，貧道的符紙一直往那邊飄。你看，{D}。{S}', '無、無量天尊……{C}，{D}。{S}'],
      { hard: '貧道認得{W}上這種封印！師父教過怎麼解，就在、就在貧道打瞌睡的那一天……',
        mist: '貧道掐指一算，{W}裡頭要走左邊！……又回來了。那就是右邊！{C}，你先不要笑。',
        flow: '師父說，吐納要綿綿不斷。貧道練到現在，還是要換氣。{W}練得比貧道好。',
        odd: '貧道的汗毛全都豎起來了！{W}沒有過來，貧道先過來了。{C}，讓貧道站在你後面。' }],
    jinling: ['{P}', true,
      ['{C}，這邊有{W}。{S}你看我做什麼，我才沒有想要先進去。', '找到了！這裡有{W}。{S}哼，我的眼睛很好吧。', '{C}，你過來看，有{W}。{S}'],
      ['走就走，誰怕誰。', '這樣鞋子會弄髒的……算了，走吧。', '{C}走前面，我、我在後面幫你看著。'],
      ['{C}，你看那邊，{D}。{S}哼，還好有我在看路。', '喂，{C}，你走過頭了啦！你看，{D}。{S}'],
      { hard: '我說要出五兩銀子，叫{W}讓開，它居然不收！我從來沒有遇過這種事。',
        mist: '{W}居然推我！長這麼大，連我爹都沒有推過我！{C}，你去幫我罵它！',
        flow: '{W}到底還要多久，才輪到我們過去啊？我從小到大沒有排過隊！',
        odd: '不准叫我去碰{W}！我已經碰過了，沒有用！手帕給我，快點！' }],
    shenyan: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}附近我都看過了，沒有埋伏。', '找到路了，是{W}。{S}我走前面。', '{C}，過來這邊，有{W}。{S}'],
      ['我走最後面。要是有動靜，我會先喊。', '路線我記下來了，回去的時候不會走錯。', '好。大家把燈拿穩。'],
      ['{C}，來看這裡。{D}。{S}', '我繞了一圈，只有這裡不對勁。{D}。{S}'],
      { hard: '地上的腳印，走到{W}前面就停了，再轉回去。來過的人不少，沒有一個進得去。',
        mist: '我在{W}外面放了一枚銅錢，進去直走一百步，腳邊又有一枚銅錢。同一枚。',
        flow: '我把水袋綁在繩子上，放進{W}裡。拉回來，只剩下繩子。水袋記我帳上。',
        odd: '{W}我看不懂。看不懂的先當證物，誰都不准碰。{C}，手。' }],
    ruyan: ['少掌櫃', false,
      ['{C}！這裡有{W}。{S}嘻，這一段我一定要寫進書裡。', '找到了，是{W}。{S}說書說到這裡，就該拍一下醒木了。', '{C}你看，這裡有{W}。{S}'],
      ['走吧，下一回要開講了。', '等等，我先記幾筆，等一下再寫。', '好，我跟緊一點，錯過好戲就虧大了。'],
      ['{C}，快看！{D}！{S}這一段我要記下來。', '要是在說書，說到這裡就要停下來賣個關子……{D}。{S}'],
      { hard: '說到這裡，通常會有一位白鬍子老人家走出來，告訴我們{W}怎麼開。我們再等一下好了。',
        mist: '{W}後頭有影子，偏偏看不清楚。嘻，這招叫吊胃口，我就是靠這招吃飯的。',
        flow: '我打著拍子等{W}停，一整折戲都打完了，它還在唱。這麼長的段子，它都不用喝水呀？',
        odd: '{W}這一段要是我編的，客人會說我亂寫。{C}，回去你要幫我作證，是真的有。' }],
    aishan: ['少掌櫃', false,
      ['{C}，這裡有{W}！{S}', '找到了！這裡有{W}。{S}哈哈！跟在沙漠裡找到水源一樣！', '{C}快來，這裡有{W}。{S}'],
      ['走吧！我們駝隊的人，怎麼會怕走遠路！', '水袋都裝滿了，我們走！', '好，我會記住回來的方向。'],
      ['{C}快來！{D}！{S!}', '在沙漠裡，越是沒有路的地方，越要多看一眼。{C}，{D}。{S}'],
      { hard: '我放了一塊饢在{W}前面，請它讓路！它不吃！哈哈，那塊我自己吃掉了。',
        mist: '{W}跟沙暴一樣，會把人吐出來！我們那邊說，被沙暴吐出來三次的人，要請大家喝茶！我還差一次！',
        flow: '在沙漠裡碰到流沙，要躺平，再滾出來！{W}這個我看過了，躺平會死！',
        odd: '母親說，沙海裡什麼都有。{W}就沒有！{C}，我回去要寫信告訴她，寫三張！' }],
    yan: ['{小子|丫頭}', true,
      ['{C}，這邊有{W}。{S}', '有路了，是{W}。{S}', '……這裡有{W}。{S}跟上。'],
      ['走吧。', '我走最後面。', '別離我太遠。'],
      ['{C}，過來這邊。{D}。{S}', '站住，先別往前走。{D}。{S}'],
      { hard: '劍不是拿來開路的。……我試過了，{W}沒有事。',
        mist: '一劍下去，{W}分成兩邊，又合起來了。收劍。再砍下去，累的是我。',
        flow: '砍{W}沒有用，根不在這裡。先燒水，茶喝完了再找。',
        odd: '不要拿劍指著{W}。它沒有惡意，也沒有要讓路。' }],
    xiefu: ['少掌櫃', true,
      ['{C}，謝夫發現{W}。{S}', '報告。發現{W}。{S}謝夫建議，繼續前進。', '{C}，這裡有{W}。{S}謝夫判斷，可以通行。'],
      ['謝夫跟上。', '路線，記錄完畢。', '收到。謝夫走在{C}旁邊。'],
      ['報告{C}。{D}。{S}', '{C}，謝夫發現異常。{D}。{S}'],
      { hard: '謝夫，推了。{W}，沒有動。謝夫腳下的地，動了。',
        mist: '謝夫，走進{W}。眼睛，看不到。耳朵，聽不到。左腳，踩到右腳。請求，扶一下。',
        flow: '謝夫計算，{W}停下來，需要的時間。答案，太長。謝夫的手指，不夠用。',
        odd: '{W}，不在記錄裡。新增。名稱，不明。用途，不明。態度，不好。' }],
    lubu: ['少掌櫃', false,
      ['{C}！吾找到{W}了！{S}', '哈哈！是{W}！{S}讓吾先過去！', '{C}快看，有{W}！{S}這點小路難不倒吾！'],
      ['有吾在，什麼都不用怕！', '走！吾的戟早就等不及了！', '哼，前面就算有千軍萬馬，吾也照樣闖過去！'],
      ['{C}，快看！{D}！{S!}', '哈哈！這點把戲瞞不過吾！{D}！{S!}'],
      { hard: '吾一戟刺過去，{W}沒事，吾的手麻了！{C}，替吾拿一下戟。小聲一點，別讓赤兔知道！',
        mist: '吾在{W}裡殺了個七進七出！出來才想到，裡面一個人都沒有！',
        flow: '{W}這個氣勢，比十萬大軍還足！吾喜歡！可是它不肯讓路，吾又不喜歡了！',
        odd: '吾報上名號，{W}一點反應都沒有！{C}，汝來報報看，就說是呂奉先的少掌櫃！' }],
    yaoguang: ['{P}', true,
      ['{C}，你看，這裡有{W}。{S}', '{C}，這裡有{W}。{S}我們一起過去，好不好？', '找到了，是{W}。{S}'],
      ['嗯，我跟著{C}。', '{C}，拉著我的袖子走，就不會走散了。', '好，我們走吧。'],
      ['{C}，你看。{D}。{S}', '{C}，我好像看到了什麼。{D}。{S}'],
      { hard: '我把額頭貼在{W}上面，它好冰喔。{C}，它有沒有毯子呀？',
        mist: '我在{W}裡面亮了一下，想給你們帶路。{C}，有看到嗎？沒有呀？那裡面好厚喔。',
        flow: '我問{W}要不要停下來吃飯，它說下次。{C}，它每次都說下次。',
        odd: '{C}，這個我認識！啊，認錯了。天上有一個，長得跟{W}好像喔。' }],
    baizhi: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}進去之前，大家先喝口水。', '找到了，是{W}。{S}', '{C}，過來這邊，有{W}。{S}剛進去的時候，先不要大口吸氣。'],
      ['我把藥箱揹好了，走吧。', '要是受了傷，馬上跟我說。逞強的人我不治。', '進去以後走慢一點，跌倒最容易傷到筋骨。'],
      ['{C}，先停一下。{D}。{S}', '先別過去，這裡的氣味不太對。{C}，你看，{D}。{S}'],
      { hard: '我替{W}敲過了，裡外都是實的。病在別的地方，藥下在這裡沒有用。',
        mist: '走進{W}會頭暈，出來的都先坐下，含一顆梅子。{C}，含著，不准咬。',
        flow: '血止不住的時候，光按著傷口沒有用，要往上面找。{W}也是一樣。',
        odd: '我想替{W}把脈，找不到哪裡是手腕。這個我不會看。' }],
    moyu: ['少掌櫃', false,
      ['……{C}，這裡有{W}。{S}', '這邊有{W}。{S}我先去看看。', '……找到了，是{W}。{S}'],
      ['……我跟上。', '我走前面。', '……嗯。'],
      ['……{C}，你看那邊。{D}。{S}', '……這裡不太對勁。{D}。{S}'],
      { hard: '{W}前面沒有爪印。野獸不走這裡，牠們有別的路。',
        mist: '箭射進{W}，從後面飛回來了。……{C}，頭低一點。',
        flow: '{W}不喘氣。打獵遇到這種，要繞路。',
        odd: '……我拉開弓，{W}沒有躲。不躲的，我不射。' }],
    aniu: ['少掌櫃', true,
      ['{C}！俺找到{W}了！{S}', '{C}，這邊有{W}！{S}俺的腿有點軟，不過俺會跟著去的。', '{C}快看，這裡有{W}。{S}'],
      ['俺跟著{C}走。', '重的東西都給俺扛！', '俺、俺不怕！走吧！'],
      ['{C}、{C}！{D}！{S!}', '{C}，俺是不是找到什麼了？{D}。{S}'],
      { hard: '俺推到臉都紅了，{W}動都不動。{C}，俺今天只吃了六碗，要是吃八碗……還是不行吧。',
        mist: '俺在{W}裡頭走，頭一直撞到東西，俺就一直說對不起，說了十一次。',
        flow: '俺伸手去擋{W}，想讓你們先過。手還在！袖子不見了。俺娘會罵俺的。',
        odd: '俺、俺對{W}鞠了一個躬，它沒有還禮。俺是不是鞠得不夠低？' }],
    sunpo: ['孩子', true,
      ['{C}，你來看，這裡有{W}。{S}婆婆這把老骨頭還走得動，一起去吧。', '哎喲，這裡有{W}呢。{S}', '{C}，這邊有{W}。{S}'],
      ['走吧，婆婆在後面慢慢跟。', '老婆子活了這把年紀，什麼路沒走過。', '你們年輕人走前面，後面有婆婆看著。'],
      ['{C}，你來看看。{D}。{S}', '哎喲，還好婆婆走得慢，才沒有錯過。你看，{D}。{S}'],
      { hard: '婆婆的拐杖敲下去，{W}一聲都沒有，是拐杖在喊疼。哎喲，這根跟了婆婆三十年嘍。',
        mist: '婆婆的眼睛本來就不好，走進{W}裡，跟平常也差不多，就是走不到對面去嘍。',
        flow: '哎喲，灶上的水壺忘了拿，就是這個樣子。{C}，{W}這是誰家忘了關火？',
        odd: '{W}啊，婆婆活到這把年紀，沒有看過。你猜婆婆怎麼辦？婆婆假裝沒看到。' }],
    haire: ['{P}', true,
      ['{C}，這裡有{W}。{S}', '{C}，找到了，是{W}。{S}我先過去看一眼。', '這裡有{W}。{S}{C}，我們走吧。'],
      ['我走在{C}旁邊。', '走吧，我會看著後面。', '嗯，我記得回來的路。'],
      ['{C}，來看這裡。{D}。{S}', '{C}，我看到路了。{D}。{S}'],
      { hard: '{W}推起來，跟海底的門一樣重。裡面的人推不開，外面的人也推不開。',
        mist: '起霧的時候，船會停在原地等燈。{C}，我把燈舉高了，{W}還是沒有退。',
        flow: '我數過{W}，一千兩百下，每一下都一樣長。{C}，它不會累。',
        odd: '我叫了{W}，它沒有回答。沒關係，我等過更久的。' }],
    mohui: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}', '{W}。{S}', '{C}，找到了，是{W}。{S}'],
      ['走吧。', '我走最後面。', '……好。'],
      ['{C}，來看這裡。{D}。{S}', '{C}，往前看。{D}。{S}'],
      { hard: '我拿鏡子照了照{W}。鏡子裡，它也是關著的。',
        mist: '我叫人往前走，{W}叫人回頭。大家比較聽它的。',
        flow: '{W}照在鏡子裡，也沒有停。……我本來以為會的。',
        odd: '我不照了。{W}會照回來。' }],
    tiangu: ['少掌櫃', true,
      ['{C}，這邊有{W}耶！{S}', '找到了！這裡有{W}。{S}{C}，你走前面嘛。', '{C}快看，這裡有{W}。{S}'],
      ['那我帶幾塊糖在身上，餓了可以吃。', '{C}，你走慢一點嘛。', '好嘛，我會跟上的。'],
      ['{C}、{C}，你看你看！{D}耶！{S}', '嘻嘻，被我找到了！{D}。{S}'],
      { hard: '{W}比放了三天的麥芽糖還硬！你問我怎麼知道？我、我才沒有舔喔！……好啦，舔了一下嘛。',
        mist: '我以為{W}跟豆花一樣軟，就一頭鑽進去！豆花才不會把人彈出來啦！',
        flow: '我等到肚子都餓了，{W}還沒有停耶。它是不是都沒有點心可以吃呀？好可憐喔。',
        odd: '{W}好奇怪喔，{C}先碰。你真的碰喔？那我也要碰！嗯，沒有用耶。' }],
    hailao: ['少掌櫃', false,
      ['{C}，這邊有{W}！{S}', '找到了，是{W}。{S}跑船的人看路，從來不會看錯。', '{C}，過來看，這裡有{W}。{S}'],
      ['走！老子打頭陣。', '再大的浪老子都闖過，這點路算什麼！', '大家跟緊了，走散了老子可不等人！'],
      ['{C}，過來！{D}！{S!}', '老子看水路很準，看路也一樣準！{D}。{S!}'],
      { hard: '老子踹了三腳！{W}沒事，老子的靴子開口笑了！哈哈哈！它比老子的船還結實！',
        mist: '這{W}老子閉著眼睛都走得出去！……放屁！怎麼又是你們！',
        flow: '老子倒了三碗酒進{W}，請它行個方便！兔崽子！酒喝了，路不讓！',
        odd: '老子掌舵三十年，什麼鬼東西沒見過！……{W}真的沒見過。{C}，你走前面。' }],
    zhongwan: ['少掌櫃', false,
      ['{C}，這邊有{W}。{S}', '找到了，是{W}。{S}我把時辰記下來了。', '{C}，這裡有{W}。{S}'],
      ['好，我替大家看著時辰。', '走吧，天還沒有亮，來得及。', '我跟在後面。'],
      ['{C}，那邊有東西。{D}。{S}', '我巡夜巡慣了，看到奇怪的地方會多看一眼。{C}，{D}。{S}'],
      { hard: '我把燈放在{W}前面，讓裡面的人知道有人來了。{C}，明天再來，它會開嗎？',
        mist: '燈照進{W}裡，光走到一半就不走了。我也是。',
        flow: '我以前敲更，敲完一下會停一停。{C}，是不是沒有人告訴{W}，它可以停了？',
        odd: '{C}，{W}在人間叫什麼？你也不知道。那我記住了。' }],
    guqu: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}', '找到了，是{W}。{S}那裡面的回音很長，要拖兩拍才會散掉。', '{C}，那邊有{W}。{S}'],
      ['走吧，我把琴背好了。', '我跟在後面。', '好。'],
      ['{C}，請等一下。{D}。{S}', '這裡的回音，比別的地方慢了半拍。{D}。{S}'],
      { hard: '我敲了敲{W}，聲音悶在裡面，出不來。它是不是也想唱歌？',
        mist: '我對著{W}彈了一句，它沒有還給我。那一句，我還滿喜歡的。',
        flow: '我彈完一整首，等{W}跟我一起收尾。它沒有收，我只好再彈一遍。',
        odd: '宮、商、角、徵、羽，我都彈給{W}聽過了。它沒有喜歡的。' }],
    hongxiao: ['少掌櫃', false,
      ['{C}，這邊有{W}。{S}你走在前面吧。', '找到了，是{W}。{S}', '{C}，你看那邊，有{W}。{S}'],
      ['走吧，我跟著。', '你走前面，我在後面。', '跳舞的人腳最穩，我不會脫隊的。'],
      ['{C}，你看那邊。{D}。{S}', '喂，別一直看我，看前面啦。{D}。{S}'],
      { hard: '推{W}？想得美，會斷指甲的。……看什麼？已經斷了。',
        mist: '我把水袖甩進{W}裡，想捲住個什麼。袖子自己回來了。哼，連個接的人都沒有。',
        flow: '我算準拍子，腳伸出去，又收回來。看什麼？我在暖身。{W}等一下再說。',
        odd: '我才不是怕{W}。它先來的，先來後到，懂不懂？' }],
    xiaoqi: ['少掌櫃', true,
      ['{C}！這裡有{W}！{S}', '找到了！這裡有{W}。{S}小七先翻過去看看！', '{C}快看，這裡有{W}。{S}'],
      ['走吧走吧！', '小七跟著{C}。', '好，小七先把繩子準備好。'],
      ['鏘鏘！{C}你看！{D}！{S!}', '{C}，小七發現好東西了！{D}。{S}'],
      { hard: '鏘鏘！小七變了一把鑰匙出來！{W}不收。好啦，那是用蘿蔔刻的。',
        mist: '小七往{W}裡丟了三顆彩球，回來四顆！這、這個不是小七變的喔！',
        flow: '小七在{W}旁邊翻了十個跟斗，想讓它停下來看！它一眼都沒有看！小七頭好暈。',
        odd: '小七對著{W}做鬼臉，做到第三個，它沒有笑，小七自己先笑了！' }],
    qiushui: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}', '找到了，是{W}。{S}', '{C}，過來看，這裡有{W}。{S}'],
      ['走吧，我跟著。', '我記下回來的方向了。', '好。'],
      ['{C}，你看。{D}。{S}', '……{C}，先別過去。{D}。{S}'],
      { hard: '水閘到了時辰就會開。我等過了，{W}不是水閘。',
        mist: '河上的霧，天一亮就散了。這裡的{W}，不認得天亮。',
        flow: '我爹說，水再急，也會留一條路給魚。{W}沒有留。',
        odd: '……不像水，也不像魚。{W}，我不會看。' }],
    laohuai: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}', '找到了，是{W}。{S}老頭子的眼睛還沒有花。', '{C}，過來看，這裡有{W}。{S}'],
      ['走吧，老頭子慢慢跟上去。', '你們年輕人走前面。', '好。'],
      ['{C}，你過來看看。{D}。{S}', '老頭子走得慢，看東西倒是看得仔細。{D}。{S}'],
      { hard: '老頭子敲過了，敲過了，{W}裡頭是實心的。樹要是長成這樣，連蟲都不敢咬。',
        mist: '好，好，不急。老頭子在{W}裡走了三趟，撿到一根拐杖，是老頭子自己的。',
        flow: '水車轉累了，也會歇一歇。{W}不歇，看得老頭子的腰都痠了。',
        odd: '老頭子拍了拍{W}，聽不出是活的還是枯的。你這孩子，別老站在它前面。' }],
    huiming: ['施主', true,
      ['阿彌陀佛。{C}，這裡有{W}。{S}', '{C}，貧僧找到{W}了。{S}', '{C}請看，這裡有{W}。{S}'],
      ['阿彌陀佛，貧僧這就跟上。', '貧僧走在後面，替大家念一段經。', '走吧。'],
      ['阿彌陀佛。{C}請看，{D}。{S}', '{C}，貧僧看到一處不尋常的地方。{D}。{S}'],
      { hard: '貧僧推了推{W}。阿彌陀佛，它比貧僧還有定力。',
        mist: '貧僧走進{W}裡，心想，放下執著，自然就出得去。善哉，果然出來了，從原來的地方。',
        flow: '貧僧念了一段經，請{W}歇一歇。它沒有歇，貧僧的嗓子先歇了。',
        odd: '阿彌陀佛，貧僧跟{W}打了招呼，它不回答。大概是在守戒，今天不說話。' }],
    xueshou: ['{小子|丫頭}', true,
      ['{C}，本座找到{W}了。{S}', '哼，這裡有{W}。{S}', '{C}，過來看，是{W}。{S}'],
      ['走吧，本座可沒空等你們。', '哼，本座走前面。', '……嗯。'],
      ['{C}，眼睛放亮一點。{D}。{S}', '哼，這點東西也想瞞過本座？{D}。{S}'],
      { hard: '本座砍了三刀，{W}連皮都沒有破。哼，這塊本座不要，筋太多。',
        mist: '本座的刀切得開牛骨，切不開{W}。笑什麼，你來切。',
        flow: '本座拿筷子伸進{W}裡試了一下。筷子沒了。意思是，你們的手不准伸。',
        odd: '哼，{W}不是客人，也不是食材。本座不知道怎麼招呼。' }],
    shiguang: ['{P}', true,
      ['{C}，這裡有{W}。{S}', '{C}，找到了，是{W}。{S}', '這裡有{W}。{S}我們走吧，{C}。'],
      ['我跟著{C}。', '走吧。', '嗯。'],
      ['{C}，來看這裡。{D}。{S}', '{C}，等一下。{D}。{S}'],
      { hard: '我推著{W}，看沙漏掉了四十粒沙。{C}，它跟剛才一模一樣。',
        mist: '{W}不會自己散。{C}，我吹過了。',
        flow: '我數到三百，{W}還在數。{C}，你們說話吧，我想聽別的聲音。',
        odd: '我沒有見過{W}。{C}，我很少說這句話。' }],
  },
  // 沒寫到的夥伴
  MATE0: ['少掌櫃', false,
    ['{C}，這裡有{W}。{S}', '找到了！這裡有{W}。{S}', '{C}快來看，這裡有{W}。{S}'],
    ['走吧，我跟上。', '好，大家小心腳下。', '嗯，一起去。'],
    ['{C}，你看，{D}。{S}', '{C}，過來這邊。{D}。{S}'],
    { hard: '我推過了，{W}動都不動，手倒是紅了。',
      mist: '我走進{W}，一抬頭，又看見你們了。',
      flow: '我在旁邊等到腳痠，{W}還是沒有停。',
      odd: '我喊了{W}兩聲，它不理我。' }],
  // 少掌櫃接話、一個人出門
  PLAYER: {
    reply: ['好，大家小心一點，我們往那邊走。', '找得好！大家準備好了，我們就過去。', '嗯，先把這條路記下來。'],
    door: ['這附近還有妖物躲著，牠們身上說不定有線索，我們找找看吧。', '看來硬闖是過不去了。附近還有妖物躲著，說不定牠們身上會有線索，我們找找看。', '先別急。附近不是有妖物躲著嗎？牠們身上應該會有一點線索，去找找看吧。'],
    solo: ['你在附近仔細找了一圈，發現了{W}。{S}', '找到了。等我準備好了再過去。'],
    soloDoor: ['你在附近看了一圈，發現{D}。{S}', '你把想得到的方法都試了一遍，{W}還是不讓你過去。', '附近還有妖物躲著，去找找看牠們身上有沒有線索好了。'],
    // v127：往王房的路，鑰匙已經先拿到了（{K}：帶鑰匙的那隻異種）
    key: '等一下，之前從{K}身上拿到的那把鑰匙在發亮。……說不定可以打開這裡，我試試看。',
  },
  LOG: ['你們找到了往下的路，下一層是「{N}」。', '你們找到了通往「{N}」的路，可是被{W}封住了。', '你們找到了通往「{N}」的路。路被{W}封住了，不過之前從{K}身上拿到的鑰匙，好像可以打開它。'],
};

// v118：支線擋路。鍵是「要離開的那一層」，值回傳 true 表示還要擋（支線還在這一層等著）
//   q2 廢棄礦坑→地底暗河：先看到礦工工簿｜q3 地底暗河→水晶石窟：先救出姜鐵兒｜q4 水晶石窟→熔岩深淵：先拿到天外隕鐵
//   g1 墓園入口→陰森幽林：先聽守墓人講古｜g4 亂葬崗→將軍陵墓：先救出玄塵｜g5 將軍陵墓→將軍墳堂：先找到將軍家書
const QGATE109 = {
  q2: { q: 's2', boss: 'lavagolem', need: () => !Path109.fl('tieHint') && !G.companions.tie },
  q3: { q: 's2', boss: 'lavagolem', need: () => !G.companions.tie && !Path109.r52('tie') },   // 第二輪起走到這一層就會遇到她（R52.dueAt），不用再擋。v153：R52.blocked 要的是夥伴代號（原本傳事件代號 q_tie，永遠不成立）
  q4: { q: 's2', boss: 'lavagolem', need: () => !!G.companions.tie && !Path109.fl('meteorTaken') },
  g1: { q: 'm2', boss: 'zombieking', need: () => !Path109.fl('keeperTold') },
  g4: { q: 'm2', boss: 'zombieking', need: () => !G.companions.xuan && !Path109.r52('xuan') },   // v153：同上（原本傳 g_xuan）
  g5: { q: 'm2', boss: 'zombieking', need: () => !Path109.fl('generalLetter') },
};
const Path109 = {
  q: [], busy: false,
  warn(e) { if (typeof console !== 'undefined') console.warn('v109path', e); },
  cyc() { return typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : ((typeof G !== 'undefined' && G && G.cycle) || 1); },
  stamp() { return { c: Path109.cyc(), d: (G && G.day) || 0 }; },
  // ---------- 存檔 ----------
  st() {
    if (typeof G === 'undefined' || !G) return { f: {}, t: {} };
    // 古墓的封印已經拿掉：舊旗標直接設好，還在看這個旗標的程式（例如電腦玩家的「破封印」）才不會一直等
    if (G.dungeon && G.dungeon.flags && !G.dungeon.flags.tombGate) G.dungeon.flags.tombGate = true;
    const P = G.path109;
    if (!P || typeof P !== 'object') { G.path109 = { f: {}, t: {} }; try { Path109.migrate(); } catch (e) { Path109.warn(e); } return G.path109; }
    if (!P.f || typeof P.f !== 'object') P.f = {};
    if (!P.t || typeof P.t !== 'object') P.t = {};
    return P;
  },
  // 舊存檔：到過的、打倒過頭目的、上一輪去過的，都當成已經找到
  migrate() {
    const P = G.path109, s = Path109.stamp();
    if (typeof Heaven !== 'undefined' && Heaven.sync) { try { Heaven.sync(); } catch (e) { Dbg.err(e); } }
    const reach = (G.dungeon && G.dungeon.reach) || {}, beat = Object.assign({}, (G.dungeon && G.dungeon.bosses) || {});
    const C = (typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng() && Cycle.carry && Cycle.carry()) || {};
    for (const b of C.bosses || []) beat[b] = true;
    const prevArea = (a) => !!((G.areaPrev && G.areaPrev[a]) || (C.areas || []).includes(a));
    const bossOf = (f) => (typeof KEY101 !== 'undefined' ? KEY101.bossOf(f) : (typeof Warp !== 'undefined' ? Warp.bossOf(f) : null));
    for (const a in DUNGEONS) {
      const A = DUNGEONS[a];
      if (!A || A.town || !Array.isArray(A.floors) || PATH109.SKIP.includes(a)) continue;
      let upto = Math.min(A.floors.length, reach[a] || 0) - 1;
      A.floors.forEach((f, i) => {
        const b = bossOf(f);
        if (b && beat[b]) upto = Math.max(upto, i);
      });
      if (prevArea(a)) { const i = A.floors.findIndex((f) => !!bossOf(f)); if (i > upto) upto = i; }
      for (let i = 1; i <= upto && i < A.floors.length; i++) if (A.floors[i] && A.floors[i].id) P.f[A.floors[i].id] = s;
    }
  },
  found(f) { return !!(f && f.id && Path109.st().f[f.id]); },
  mark(f) { if (f && f.id && !Path109.found(f)) { Path109.st().f[f.id] = Path109.stamp(); return true; } return false; },
  // 這一趟要不要管：城鎮、比武、重播、最終主線都不管
  on(r) { return !!(r && !r.arena && !r.rp66 && r.area && !r.area.town && !r.area.fin && !PATH109.SKIP.includes(r.areaId)); },
  // 三周目深層還沒開（v73）：不找路，照 v73 的說法
  v73lock(r, next) {
    return typeof DEEP73 !== 'undefined' && typeof DEEP !== 'undefined' && DEEP[r.areaId] === next && !DEEP73.open(r.areaId);
  },
  next(r) { return r && r.area && r.area.floors ? r.area.floors[r.fi + 1] : null; },
  // v227：這一層往下的路還沒找到（跟往下的按鈕看同一個結果）。3 處都探過、路還沒找到時，那一行寫「還沒找到路」
  lost(r) { return !!(r && (Explore.deeperState(r) || {}).p109); },
  // v118：支線擋路（QGATE109）
  fl(k) { return !!(G.dungeon && G.dungeon.flags && G.dungeon.flags[k]); },
  r52(id) { try { return typeof R52 !== 'undefined' && R52.on() && R52.blocked(id); } catch (e) { return false; } },
  quest(r) {
    try {
      const f = r && r.area && r.area.floors && r.area.floors[r.fi], Q = f && QGATE109[f.id];
      if (!Q || !Path109.next(r) || typeof G === 'undefined' || !G) return false;
      if ((((G.dungeon && G.dungeon.reach) || {})[r.areaId] || 0) >= r.fi + 2) return false;   // 這一輪已經走到更深
      if (typeof Story !== 'undefined' && Story.boss && Story.boss(Q.boss)) return false;           // 頭目打倒過（喚回頭目）
      if (typeof Keep85 !== 'undefined' && Keep85.has && Keep85.has(Q.q)) return false;              // 支線保留下來了
      const q = typeof QUEST !== 'undefined' && QUEST[Q.q];
      if (!q || (q.started && !q.started())) return false;                                          // 支線還沒開始
      if (typeof Story !== 'undefined' && Story.questState && Story.questState(q) !== 'active') return false;
      return !!Q.need();
    } catch (e) { Path109.warn(e); return false; }
  },
  // ---------- 找路 ----------
  // v127：同一層第 n 次探索找到路的機會
  chance(n) { return n < PATH109.MIN ? 0 : n >= PATH109.MAX ? 1 : Math.min(1, PATH109.P + PATH109.STEP * (n - PATH109.MIN) + Mix211.val('path', 0) + Gear211.out('path')); },
  // v192seal：下一層是王房的話，回傳擋住路的東西（PATH109.SEAL）
  seal(next) {
    if (!next) return null;
    if (PATH109.SEAL[next.id]) return PATH109.SEAL[next.id];
    const a = Explore.run && Explore.run.areaId;
    return a && KEY101.locks(a).some((L) => DUNGEONS[a].floors[L.fi].id === next.id) ? PATH109.SEAL0 : null;
  },
  // v192seal：走進王房的上一層，不用探索，夥伴的同行對話說完就找到路
  arrive(r, fi) { if (Path109.first(r, fi)) Path109.tryAt(r, fi, true); },
  // 第 fi 層是王房的上一層，而且「被擋住的入口」那一段還沒演過
  first(r, fi) {
    if (!Path109.on(r) || !r.area.floors[fi]) return false;
    const next = r.area.floors[fi + 1], rf = Object.assign(Object.create(r), { fi });
    return !!(Path109.seal(next) && !Path109.found(next) && !Path109.v73lock(rf, next));
  },
  // v127：探索那一下先不擲，等這一次遇到的戰鬥、事件都結束（Path109.step 裡的 'roll'）；打輸了就不算
  tryAt(r, fi, arrive) {
    if (Explore.headless || typeof document === 'undefined') {
      // 無頭模擬的戰鬥、事件當場就跑完了：倒下回客棧的那一次不算
      if ((r.over && r.defeat) || r.battle || r.encounter || r.pendingFight) return false;
      return Path109.roll(r, fi);
    }
    Path109.q.push({ kind: 'roll', r, fi, arrive: !!arrive, t0: Date.now() });
    Path109.pump();
    return true;
  },
  roll(r, fi) {
    if (!Number.isFinite(fi)) fi = r.fi;
    const rf = r.fi === fi ? r : Object.assign(Object.create(r), { fi });   // 擲的那一刻已經換了層（很少見）：照探索的那一層算
    const f = r.area.floors[fi], next = Path109.next(rf);
    const seal = Path109.seal(next);   // v192：王前房間一定找得到，支線沒做完也先看得到路（往下走另外擋，見 deeperState）
    if (!f || !next || Path109.found(next) || Path109.v73lock(rf, next)) return false;
    const T = Path109.st().t, n = (T[f.id] || 0) + 1;
    if (!seal && Path109.quest(rf)) { if (n < PATH109.MIN) T[f.id] = n; return false; }   // v225：支線擋著路的時候探索，也算進至少要探的那幾次
    if (!seal && (Explore.mineRats(r) || Math.random() >= Path109.chance(n))) { T[f.id] = n; return false; }   // 第一趟礦坑還沒打過：找不到往下的路
    delete T[f.id];
    Path109.mark(next);
    let lock = null, key = null;
    try {
      if (typeof KEY101 !== 'undefined') {
        lock = KEY101.blocks(r.areaId, fi + 1);
        // v127：往王房的鎖，鑰匙已經先拿到了：記下是從哪一隻身上拿到的
        const L0 = lock ? null : KEY101.locks(r.areaId).find(L => L.fi === fi + 1 && KEY101.has(r.areaId, L.layer));
        if (L0) key = typeof Elite86 !== 'undefined' && Elite86.name ? Elite86.name(L0.carrier) : (ENEMIES[L0.carrier] ? ENEMIES[L0.carrier].name : '異種');
      }
    } catch (e) { lock = null; key = null; }
    // 鑰匙先拿到了：畫面還擋著（還沒演散開，G.far180）就照擋著的樣子說；早就開了就跟一般的路一樣
    const open = !!key && !(G.far180 && G.far180[f.id]);
    const it = { kind: 'map', r, fi, next, seal: open ? null : seal, door: !!lock, key: open ? null : key, t0: Date.now() };
    if (Explore.headless || typeof document === 'undefined') { Path109.logFind(it); return true; }
    Path109.q.push(it);
    Path109.pump();
    return true;
  },
  name(next) { return (next && next.name) || ''; },
  fill(t, o) {
    return String(t || '').replace(/\{C\}/g, o.C || '少掌櫃').replace(/\{W\}/g, o.W || '').replace(/\{S\}/g, o.S || '').replace(/\{S!\}/g, String(o.S || '').replace(/。$/, '！')).replace(/\{D\}/g, o.D || '').replace(/\{N\}/g, o.N || '').replace(/\{K\}/g, o.K || '');
  },
  logFind(it) {
    if (it.logged) return;
    it.logged = true;
    const o = { N: Path109.name(it.next), W: it.seal ? it.seal.w : '', K: it.key || '' };
    try { Explore.log(Path109.fill(PATH109.LOG[it.door ? 1 : it.key ? 2 : 0], o), 'good'); } catch (e) { Dbg.err(e); }
  },
  mateDef(id) { return PATH109.MATE[id] || PATH109.MATE0; },
  call(id) {
    const M = Path109.mateDef(id);
    const close = typeof G !== 'undefined' && G && (G.partner === id || (G.confidant && G.confidant[id]));
    if (close && !M[1] && /掌櫃/.test(M[0])) return '{P}';
    return M[0];
  },
  // 找到時的對話
  lines(it) {
    const r = it.r, next = it.next, F = PATH109.FEAT[next.id] || PATH109.FEAT0;
    const mates = (r.mates || []).filter((id) => G.companions[id]);
    if (it.seal) return Path109.sealLines(it, mates);
    const base = { W: F[0], S: Explore.skyText(next.id, F[1]), N: Path109.name(next) };
    if (!mates.length) return [['narr', Path109.fill(PATH109.PLAYER.solo[0], base)], ['player', Path109.fill(PATH109.PLAYER.solo[1], base)]];
    const a = U.pick(mates), b = mates.filter((x) => x !== a)[0] || null;
    const say = (id, k) => [id, Path109.fill(U.pick(Path109.mateDef(id)[k]), Object.assign({}, base, { C: Path109.call(id) }))];
    return [say(a, 2), b ? say(b, 3) : ['player', U.pick(PATH109.PLAYER.reply)]];
  },
  // v192seal：王前房間。一位夥伴發現被擋住的入口，另一位（只有一位就同一位）試了打不開，少掌櫃說去找附近的怪物；鑰匙已經有了就直接試試看
  sealLines(it, mates) {
    const E = it.seal, P = PATH109.PLAYER, base = { W: E.w, S: E.s, D: E.d, K: it.key || '' };
    const keyLine = ['player', Path109.fill(P.key, base)];
    if (!mates.length) return it.key ? [['narr', Path109.fill(P.soloDoor[0], base)], keyLine] : P.soloDoor.map((t, i) => [i < 2 ? 'narr' : 'player', Path109.fill(t, base)]);
    const spot = (id) => PATH109.SPOT[it.next.id + ':' + id];
    const sp = mates.find((id) => spot(id) && !Talk245.said('門' + id, spot(id))) , dr = sp ? null : Talk245.door(mates, E.k);   // v245：說過的先不說（story-12 的 Talk245）
    const b = sp || dr.id, a = U.pick(mates.length > 1 ? mates.filter((x) => x !== b) : mates);
    const say = (id, t) => [id, Path109.fill(t, Object.assign({}, base, { C: Path109.call(id) }, id === 'xiefu' ? { S: E.s.replace('好像', '可能') } : null))];
    const L = [say(a, U.pick(Path109.mateDef(a)[4]))];
    if (it.key) L.push(keyLine);
    else L.push(say(b, sp ? Talk245.fresh('門' + b, [spot(b)]) : dr.t), ['player', Talk245.fresh('答', P.door.concat(Talk245.ASK))]);
    return L;
  },
  // ---------- 特別通知 ----------
  // v147：重畫成摺成三折的地圖（中間那一折背光）：綠的是山林、藍的是河、紅點是路，終點打一個叉（以前的圖看不出是地圖）
  MAPIC: ['ooooooooo.......oooooooo', 'offfffffoooooooooffffffo', 'offfffffowwgggggoffffffo', 'oflllfffogwwggggoflllffo', 'olllllffogwwggggolllllfo', 'oflllfffoggwwgggoflllffo',
    'offfffffoggwwgggoffffffo', 'offfffffogggwwggoffffffo', 'offffffforggwwggoffffffo', 'offfrfrfoggwwgrgoffffffo', 'ofrfffffoggwwgggorfffffo', 'offfffffogggwwggofrfffro',
    'offfffffoggggwwgoffrfrfo', 'ofllffffoggggwwgofffrffo', 'olllllffogggggwwoffrfrfo', 'ollllllfogggggwwofrfffro', 'oooooooooggggggwoooooooo', '........ooooooooo.......'],
  MAPCOL: { o: '#4a2e0c', f: '#f4e2b0', g: '#d9bf86', l: '#6aa84f', w: '#3f86c8', r: '#c8302a' },
  mapIcon(px) {
    const R = Path109.MAPIC, W = R[0].length, H = R.length, w = px || 56, h = Math.round(w * H / W);
    let s = '';
    R.forEach((row, y) => [...row].forEach((ch, x) => { if (Path109.MAPCOL[ch]) s += `<rect x="${x}" y="${y}" width="1" height="1" fill="${Path109.MAPCOL[ch]}"/>`; }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${w}" height="${h}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
  },
  fanfare(it) {
    if (typeof Fanfare === 'undefined' || !Fanfare.show) return;
    if (it.kind === 'key') {
      Fanfare.show({ kind: 'key109', title: '得到鑰匙', icon: typeof KEY101 !== 'undefined' ? KEY101.icon(56) : '', name: it.name, sub: it.sub });
      return;
    }
    const n = Path109.name(it.next);
    Fanfare.show({ kind: 'map109', title: '找到新的道路', icon: Path109.mapIcon(56), name: `找到${n}的地圖了`,
      sub: it.door ? `找到往下的路了，可是被${it.seal ? it.seal.w : '石門'}封住了。` : it.key ? '之前拿到的鑰匙好像可以用，可以前往下一層樓了。' : '可以前往下一層樓了。' });
  },
  // ---------- 等畫面空下來 ----------
  calm() {
    if (typeof UI !== 'undefined' && UI.dlg) return false;
    const m = typeof document !== 'undefined' && document.getElementById ? document.getElementById('modal') : null;
    if (m && m.classList && m.classList.contains('show')) return false;
    if (typeof Fanfare !== 'undefined' && Fanfare.cur) return false;
    if (typeof Fall42 !== 'undefined' && (Fall42.hold || Fall42.cur)) return false;
    if (typeof Entry87 !== 'undefined' && (Entry87.cur || Entry87.pre)) return false;
    if (typeof Win55 !== 'undefined' && Win55.cur) return false;
    if (Far180.busy()) return false;   // v180：正在走進王房
    if (typeof Fin79 !== 'undefined' && Fin79.cur) return false;
    return true;
  },
  idleRun(r) { return !!(r && Explore.run === r && !r.over && !r.battle && !r.encounter && !r.pendingFight && !r.wait52); },
  pump() {
    if (Path109._t) return;
    Path109._t = setTimeout(() => { Path109._t = null; Path109.step(); }, 300);
  },
  step() {
    if (Path109.busy || !Path109.q.length) return;
    const it = Path109.q[0], r = it.r, late = Date.now() - it.t0 > 180000;
    // v127：探索那一次的找路，等戰鬥、事件結束再擲；這一趟倒下回客棧就不算
    if (it.kind === 'roll') {
      if (r && !r.over && Explore.run === r) {
        if (!(Path109.idleRun(r) && Path109.calm())) return Path109.pump();
        // v192：走進來那一下，這一層還有要先跳的事件（Arrive123），讓它先演完
        if (it.arrive && Arrive123.due(r) && Date.now() - (it.t1 = it.t1 || Date.now()) < 3000) return Path109.pump();
      }
      Path109.q.shift();
      if (it.arrive) {   // v192：人已經不在那一層就算了，下次走到再演；還在的話馬上接著演
        try { if (r && !r.over && Explore.run === r && r.fi === it.fi && Path109.roll(r, it.fi)) return Path109.step(); } catch (e) { Path109.warn(e); }
        if (Path109.q.length) Path109.pump();
        return;
      }
      try { if (r && !(r.over && r.defeat) && (Explore.run === r || r.over)) Path109.roll(r, it.fi); } catch (e) { Path109.warn(e); }
      if (Path109.q.length) Path109.pump();
      return;
    }
    const runOK = it.kind === 'map' ? Path109.idleRun(r) && r.fi === it.fi : !(Explore.run && Explore.run.battle);
    const gone = it.kind === 'map' && (!r || Explore.run !== r || r.over || r.fi !== it.fi);
    if (!late && !gone && !(runOK && Path109.calm())) return Path109.pump();
    if (gone && !late && !Path109.calm()) return Path109.pump();
    Path109.q.shift();
    Path109.busy = true;
    const done = () => { Path109.busy = false; if (Path109.q.length) Path109.pump(); };
    try {
      if (it.kind === 'map') {
        Path109.logFind(it);
        const show = () => { Path109.fanfare(it); try { if (Explore.run === r && !r.over) Explore.render(); } catch (e) { Dbg.err(e); } done(); };
        if (!gone && !late && typeof UI !== 'undefined' && UI.dialog) UI.dialog(Path109.lines(it), show);
        else show();
      } else { Path109.fanfare(it); done(); }
    } catch (e) { Path109.warn(e); done(); }
  },
};

// ---------- 荒山古墓：殭屍王那一層拿到鑰匙就能進去 ----------
const TOMB109 = {
  OLD: /陵墓石門的封印要等七月中元過後（八月起）才會鬆動。?/,
  NEW: '墳堂的石門鎖著，鑰匙在古墓裡一隻很兇的妖物身上。',
  XUAN: '墳堂前那道石門鎖得死死的。聽說鑰匙在古墓裡一隻很兇的妖物身上。',
};

// ---------- 祕境傳聞：每個祕境多幾則跟環境有關的 ----------
// area：哪一個祕境（去過或能去以後才聽得到）；after：要先聽過哪一則（三周目深層）
const RUMOR109 = {
  r109_q1: { area: 'quarry', text: '石場的老石匠說，後山礦坑以前一天可以挖出三車好石頭。後來坑道裡的燈不知道為什麼，一盞接著一盞自己熄掉，礦工從此就不肯再下去了。' },
  r109_q2: { area: 'quarry', text: '有個挑夫發誓說，他親眼看過廢棄礦坑裡的礦車自己在鐵軌上跑，轟隆隆地一路往地底下滾，他一袋菸都抽完了，聲音才停下來。' },
  r109_q3: { area: 'quarry', text: '礦坑底下有一條暗河，河邊長著會發藍光的蘑菇。以前的礦工下工的時候，會順手摘一把帶回家當燈用，可以省下一個晚上的燈油。' },
  r109_g1: { area: 'tomb', text: '荒山古墓的霧一年到頭都不會散，鎮上的人都繞路走。聽說霧特別濃的晚上，墓園那邊會傳來哭聲，聽起來像是在喊人回家。' },
  r109_g2: { area: 'tomb', text: '老人家說，前朝的鎮北將軍就葬在荒山，陪葬的石人和石馬一路排到墳堂門口，排場很大。可是將軍死的時候，寫給家裡的信還沒有寄出去。' },
  r109_g3: { area: 'tomb', text: '有個貨郎半夜抄近路，從亂葬崗旁邊走過去。他說那裡的月亮是紅色的，烏鴉整夜都不睡，全蹲在樹上看著他走。從那以後，他寧可多走十里路。' },
  r109_f1: { area: 'fox', text: '採桂花的姑娘說，狐仙古林裡的石燈籠會自己亮起來，人往前走幾步，就會亮一盞，跟著燈走就不會迷路。只是千萬別回頭，因為後面的燈全都熄掉了。' },
  r109_f2: { area: 'fox', text: '迷霧竹林的霧很濃，連自己的手都看不見，每一根竹子又長得一樣。有個獵戶在裡面繞了一整夜，每走一段就在竹子上砍一刀做記號，天亮以後一看，刀痕全都在同一根竹子上。' },
  r109_f3: { area: 'fox', text: '有人在月下狐冢看過一群狐狸，牠們圍著一座小墳坐著，好像在守靈一樣。看到有人來也不跑，只是全部一起轉過頭來看你。' },
  r109_y1: { area: 'mech', text: '修鐘的師傅說，在偃師地宮的迴廊裡，每踩一步，腳下的石板就會往下陷半寸。踩對了沒事，要是踩錯了，頭頂上就會有東西掉下來。' },
  r109_y2: { area: 'mech', text: '有個膽子很大的少年偷偷溜進過偃師地宮。他說裡面的銅人分成兩排，站得整整齊齊的，好像還在等主人回來吃飯。' },
  r109_y3: { area: 'mech', text: '聽說偃師地宮底下引了一條暗河，用來推動一座很大的水車。後山的井水到了半夜會自己晃動，鎮上的人都說，那就是水車在轉。' },
  r109_j1: { area: 'sword', text: '跑江湖的劍客有一句老話，說劍斷了就送上孤峰。劍冢山道的兩旁插著很多劍，都是主人再也拿不起來的。' },
  r109_j2: { area: 'sword', text: '萬劍坑的白霧裡常常傳出劍鳴聲。砍柴的樵夫說，那是坑裡的劍在吵架，吵誰才是天下第一。' },
  r109_j3: { area: 'sword', text: '孤峰的半山腰有一座洗劍池，池水藍藍的，冷得像冰。以前上山埋劍的人，都會先蹲在池邊，把劍仔細洗乾淨、擦乾了，才捨得埋下去。' },
  r109_j4: { area: 'sword', text: '打鐵的師傅說，孤峰上有一座鐵索橋，是很久以前一群鐵匠拉起來的。他們把自己打壞的劍全都掛在上面，說是給後面過橋的人當鈴鐺聽。' },
  r109_x1: { area: 'star', text: '看星象的老先生說，摘星台下面的星墜湖，是被流星砸出來的。他數過，湖裡的星星比天上的多了幾顆，因為那幾顆掉下去以後，就回不去了。' },
  r109_x2: { area: 'star', text: '在雪頂峰採藥的人說，天氣好的晚上，看得到一條白玉棧道貼著崖壁往上繞。走在上面往腳下一看，底下流的居然是銀河。' },
  r109_x3: { area: 'star', text: '摘星台的頂上有一座渾天儀，從來沒有停過。聽說要是哪一天它停了，天上就會少一顆星。' },
  r109_x4: { area: 'star', text: '刻印章的老先生說，摘星台底下有一座記星星的大殿，牆上有幾千個小抽屜。以前的星官每看到一顆新的星星，就寫一張紙條放進去，寫到頭髮都白了。' },
  r109_h1: { area: 'hulao', text: '虎牢古關的烽火台上，一千年前點的火到現在都還沒有熄。北原的牧馬人晚上去放馬，連燈籠都不用提，因為整片荒原都被火照成紅色了。' },
  r109_h2: { area: 'hulao', text: '虎牢古關的甕城，當年困住過一整個營的兵。有個老兵說，牆上的弩到現在都還架著，箭也都還在弦上，一枝都沒有射出去。' },
  r109_h3: { area: 'hulao', text: '有人在古關殘道上撿到過一截斷掉的戰旗。旗子的顏色早就褪光了，可是風一吹，還是會嗚嗚地響。' },
  r109_w1: { area: 'xia', text: '跑船的人說，流霞仙島的晚霞到了半夜都還不會散，連浪花都是桃紅色的。船靠了岸，光著腳踩下去，沙子都還是暖的。' },
  r109_w2: { area: 'xia', text: '流霞仙島有一片長在雲上面的蟠桃林，桃花一年四季都不會謝。聽說要是在林子裡睡一覺，醒來就會忘記自己幾歲。' },
  r109_w3: { area: 'xia', text: '流霞仙島最高的地方有一座瑤池，池邊的仙芝會發光。漁夫晚上在海上認方向，找的就是島頂上的那一點光。' },
  r109_gx1: { area: 'guixu', text: '老漁夫說，歸墟海眼的外面全是被漩渦拖進去的船，一艘疊著一艘。其中有些船，船艙裡的燈到現在都還亮著。' },
  r109_gx2: { area: 'guixu', text: '有個採珍珠的人在海眼附近潛下去，看到海水是往上流的，頭頂上還倒掛著一座宮殿。他嚇得珍珠也不要了，浮上來就跑，從此再也沒有去過那片海。' },
  r109_gx3: { area: 'guixu', gone: 'haire', text: '聽說海眼燈塔的燈，幾百年來都沒有熄過，可是沒有人知道是誰在添油。' },
  r109_jy1: { area: 'jing', text: '雲遊的僧人說，鏡淵的長廊兩邊掛滿了碎掉的鏡子，每走一步，鏡子裡就會多一個自己。他走到一半就不敢再走了，因為他怕會認不出來，哪一個才是真的自己。' },
  r109_jy2: { area: 'jing', text: '鏡淵裡有一座倒過來的小鎮，屋頂朝下，街道朝上。去過的人說，那個鎮上也有一家客棧，招牌看起來很眼熟。' },
  r109_jy3: { area: 'jing', text: '鏡淵深處有一座戲台，台上的人影一直重複演著同一齣戲。去聽過的人都說，台上唸的那些話，就是自己當年沒有說出口的話。' },
  r109_yq1: { area: 'yunque', c3: true, text: '雲遊的道士說，雲海天闕的白玉階梯，每一級的旁邊都有一盞燈，可是一盞都沒有點。他本來想點一盞來照路，又怕這些燈是有人特地留著等人的，就不敢碰了。' },
  r109_yq2: { area: 'yunque', c3: true, text: '雲海天闕的雷閣裡擺著一盤沒有下完的棋。聽說下棋的兩個人，一個已經走了，另一個還在等對方回來。' },
  r109_yq3: { area: 'yunque', c3: true, gone: 'zhongwan', text: '雲海天闕有一條長廊，裡面掛滿了滴水計時的漏壺。大部分的漏壺早就乾了，只有幾只還在滴水，好像每天晚上都有人去添水，也不知道是誰。' },
  r109_dq: { area: 'quarry', c3: true, after: 'r_deep_quarry', text: '老礦工說，地心熔爐旁邊有一條岩廊，長滿了紅色的晶石，晶石裡面看得到岩漿在流。他摸過一塊，溫溫的，跟放在懷裡的饅頭差不多。' },
  r109_dg: { area: 'tomb', c3: true, after: 'r_deep_tomb', text: '抬棺材的腳夫說，黃泉渡口的下游有一片河灘，那裡照不到太陽，白色的蓮花卻一年到頭都開著。' },
  r109_df: { area: 'fox', c3: true, after: 'r_deep_fox', text: '獵戶說，千狐雪境裡有一座結冰的湖，冰面亮得可以當鏡子照。每年一到冬天，狐狸就會一隻接著一隻往那邊去過冬。' },
  r109_dy: { area: 'mech', c3: true, after: 'r_deep_mech', text: '修鐘的師傅說，天樞機巢的角落裡種著一片花，偃師做了一窩銅蜂幫忙照顧。偃師已經走了幾百年，那些銅蜂到現在還在釀蜜。' },
  r109_dj: { area: 'sword', c3: true, after: 'r_deep_sword', text: '有個斷了劍的劍客說，斷劍天淵的崖壁上有一道山谷，裡面長滿了竹子，葉子一碰就會割到手。那裡的竹筍，都是緊靠著斷劍長出來的。' },
  r109_dx: { area: 'star', c3: true, after: 'r_deep_star', text: '看星象的老先生說，天河斷岸的上游有一片淺灘，水裡有銀色的小魚在游，亮得跟天上的星星一樣。他低著頭看魚看了一整夜，連星星都忘了看。' },
  r109_dh: { area: 'hulao', c3: true, after: 'r_deep_hulao', text: '牧馬人說，萬骨古陣後面有一座糧倉，地窖裡埋著一整排酒罈，泥封上寫著「凱旋再開」。到現在，一罈都還沒有開過。' },
  r109_dw: { area: 'xia', c3: true, after: 'r_deep_xia', text: '跑船的人說，九霄瑤闕的後苑種滿了瓊花，一朵就有碗口那麼大。苑子裡已經沒有人了，只剩下幾隻玉鶴在照顧那些花。' },
  r109_dgx: { area: 'guixu', c3: true, after: 'r_deep_guixu', text: '老漁夫說，海眼之底再往下，還有一道海溝，那裡的水很重，連光都會往下沉。岩壁上趴著的全是海參，黑得發亮。' },
  r109_djy: { area: 'jing', c3: true, after: 'r_deep_jing', text: '雲遊的僧人說，無鏡之境裡有一片白色的樹林，那裡的樹沒有影子，果子掉到地上也沒有聲音。' },
};
// 舊的幾則補上地方的氣氛（只換文字，條件不動）
const RUMOR109_FIX = {
  r_fox: '赤焰谷的採椒人說，最近小狐狸又成群往谷裡鑽，叼了火鳳椒就往鎮北的林子跑。老人家說，那是去點石燈籠的。到了五月，林子裡那條小徑兩旁的燈籠會一盞一盞亮起來，走到盡頭就是狐仙的「青丘祭壇」。不過狐仙只放有名氣的人進去。',
  r_mech: '後山礦坑的老礦工說，從水晶石窟再往裡面走，夜裡聽得到齒輪轉動的聲音。三百年前有一位偃師在山腹裡蓋了一座地宮，他做的機關人會自己炒菜，灶裡的火到現在都還沒有熄。',
  // v161（作者 2026-12-20）：多一段白髮劍仙的傳說（補世界觀，不是劇情；劍無歸三百年前上孤峰封劍冢）
  r_sword: '雲霧嶺最深處有一座孤峰，山道兩旁插滿了生鏽的古劍，大家都叫它「孤峰劍冢」。上山砍柴的樵夫說，起大風的晚上，整座山都聽得到劍鳴。老一輩的人還說，三百年前有一位劍仙走上孤峰，就再也沒有下來過。起霧的晚上，有人看過崖頂站著一個白頭髮的人，有的說他在等誰，有的說他在看守什麼東西。聽說還有人在雲霧嶺撿過一張殘圖，上面畫著山路。',
  r_lubu: '北邊的「北原古道」上，常有人看見一匹赤紅色的野馬，遠遠看過去，就像一團火在跑。古道盡頭是座廢棄的古關，牧馬人說，關裡夜夜有人在練戟。還有人在古道上撿過一張舊圖，畫的是關裡的路。',
  // v164（作者 2026-12-20「星宮謫仙的劇情跟白髮劍仙一樣，要透過劇情來充足世界觀」）：多一段星宮和北斗的傳說（補世界觀，不是劇情；不提星願會講的事）
  r_star: '前些日子有一顆流星落在雪頂峰後面，雲霧散開以後，露出了一座「摘星台」。白玉台階一路通到天上，兩旁的石燈籠裡燒的是星光。老一輩的人說，北斗七星各有一位星君，住在天上的星宮，摘星台就是星宮通到人間的台階。看星象的老先生還說，從流星落下來的那一晚開始，北斗斗柄最後面那一顆星就一下亮一下暗，有幾個晚上整顆都看不見。山上的採藥人說，在雪地裡偶爾會撿到舊紙，上面畫著星星。',
};
const RUMOR109_P = 0.5;   // 環境傳聞只有一半的機會排進來，免得菜譜傳聞一直聽不到

(function () {
  if (typeof Explore === 'undefined' || typeof DUNGEONS === 'undefined') return;
  const E = Explore, warn = Path109.warn;

  // ---------- 往下走：先要找到路 ----------
  const ds0 = Layers.below('Explore.deeperState', 'v109path', E);
  Layers.add('Explore.deeperState', 'v109path', function (r) {
    const d = ds0.apply(this, arguments);
    try {
      const rr = r || E.run;
      if (!d || !d.next || !Path109.on(rr)) return d;
      const next = Path109.next(rr);
      if (!next || Path109.v73lock(rr, next)) return d;
      if (Path109.found(next)) {
        if (!Path109.quest(rr)) return d;
        if (Path109.seal(next)) return d.ok ? Object.assign({}, d, { ok: false, why: PATH109.QWHY.replace('{Q}', QUEST[QGATE109[rr.area.floors[rr.fi].id].q].name) }) : d;   // v192：路已經看到了，照樣寫名字
      }
      const nx = Object.create(next);
      Object.defineProperty(nx, 'name', { value: PATH109.HIDE, enumerable: true });
      // v127：夜已深也要把還沒找到的那一層藏起來（以前直接回傳，按鈕上會露出名字）
      if (d.why === '夜已深，該回去了') return Object.assign({}, d, { ok: false, next: nx, p109: true });
      const n = Path109.st().t[rr.area.floors[rr.fi].id] || 0, by = PATH109.WHYN.find((x) => n >= x[0]);
      return Object.assign({}, d, { ok: false, why: Path109.quest(rr) ? (n ? PATH109.WHYQ : PATH109.WHY) : by ? by[1] : PATH109.WHY, next: nx, p109: true });
    } catch (e) { warn(e); }
    return d;
  }, E);

  // ---------- 走進某一層：那一層的路當然已經找到（縮地符、舊存檔都一致） ----------
  const en0 = Layers.below('Explore.enter', 'v109path', E);
  Layers.add('Explore.enter', 'v109path', function (fi) {
    const r = E.run;
    try { if (Path109.on(r) && fi >= 1 && r.area.floors[fi]) Path109.mark(r.area.floors[fi]); } catch (e) { warn(e); }
    const out = en0.apply(this, arguments);
    try { if (Path109.on(r) && E.run === r && r.area.floors[fi]) Path109.arrive(r, fi); } catch (e) { warn(e); }   // v192：王前房間，走進來就找到路
    return out;
  }, E);

  // ---------- 探索：每一次都有機會找到往下的路 ----------
  const ex0 = Layers.below('Explore.explore', 'v109path', E);
  Layers.add('Explore.explore', 'v109path', function () {
    const r = E.run, n0 = r ? r.slots : 0, fi0 = r ? r.fi : -1;   // v227：看時辰有沒有往前走（找到支線的東西時 nodes 會退一格，那一次就沒算到）
    // v192：王前房間那一段還沒演，按探索就先演（這一下不探索、不扣體力），演過才會遇到妖物
    try {
      if (Path109.idleRun(r) && Path109.first(r, fi0)) {
        if (!Path109.q.some((x) => x.arrive && x.r === r && x.fi === fi0)) Path109.arrive(r, fi0);
        if (!E.headless) { Path109.step(); return; }
      }
    } catch (e) { warn(e); }
    const out = ex0.apply(this, arguments);
    try { if (Path109.on(r) && r.slots > n0 && r.fi === fi0 && E.run === r) Path109.tryAt(r, fi0); } catch (e) { warn(e); }   // v127：等戰鬥、事件結束再擲
    return out;
  }, E);

  // ---------- 打倒帶鑰匙的異種：特別通知 ----------
  if (typeof KEY101 !== 'undefined' && KEY101.give) {
    const kg0 = Layers.below('KEY101.give', 'v109path', KEY101);
    Layers.add('KEY101.give', 'v109path', function (areaId, L, b) {
      const got = kg0.apply(this, arguments);
      try {
        if (got && !Explore.headless && typeof document !== 'undefined' && !(typeof RP66 !== 'undefined' && RP66.real)) {
          const A = DUNGEONS[areaId], f = A && A.floors && A.floors[L.fi];
          Path109.q.push({ kind: 'key', t0: Date.now(), name: `${A.name}・${KEY101.LAYER[L.layer]}的鑰匙`, sub: `通往${f && f.name ? f.name : KEY101.LAYER[L.layer]}的門可以打開了。` });
          Path109.pump();
          Far180.got(areaId, L);   // v180：上一張圖擋著王房的東西，等這則通知按掉再散開
        }
      } catch (e) { warn(e); }
      return got;
    }, KEY101);
  }

  // ---------- 特別通知的樣子 ----------
  if (typeof Fanfare !== 'undefined' && Fanfare.KIND) {
    Fanfare.KIND.map109 = { label: '找到新的道路', icon: '' };
    Fanfare.KIND.key109 = { label: '得到鑰匙', icon: '' };
  }

  // ---------- 帶到下一輪 ----------
  if (typeof Cycle !== 'undefined' && Cycle.onRecord && Cycle.onApply) {
    Cycle.onRecord(function (r) {
      if (!r || !r.carry || typeof G === 'undefined' || !G) return;
      r.carry.path109 = { f: JSON.parse(JSON.stringify(Path109.st().f)) };
    }, 'v109path.js');
    Cycle.onApply(function (g, rec) {
      const p = rec && rec.carry && rec.carry.path109;
      // 舊的通關紀錄沒有這一欄：先不放，讀到時照舊存檔的方式補（看上一輪去過的祕境、打倒的頭目）
      if (p && p.f && typeof p.f === 'object') g.path109 = { f: JSON.parse(JSON.stringify(p.f)), t: {} };
      else delete g.path109;
    }, 'v109path.js');
  }

  // ---------- 荒山古墓：拿掉七月中元的封印 ----------
  try {
    const A = DUNGEONS.tomb;
    for (const f of (A && A.floors) || []) if (f && f.gate === 'tombGate') { delete f.gate; delete f.gateText; }
    if (typeof EX_EVENTS !== 'undefined' && EX_EVENTS.g_gate) EX_EVENTS.g_gate.cond = () => false;
    const q = typeof QUESTS !== 'undefined' ? QUESTS.find((x) => x && x.id === 'm2') : null;
    const st = q && (q.steps || []).find((s) => s && /殭屍王/.test(s.text || ''));
    if (st) {
      // v39bag 把 hint 換成 getter（後面接帶什麼菜），所以只換掉中元那一段，後面接的照舊
      const d = Object.getOwnPropertyDescriptor(st, 'hint');
      const base = d && d.get ? d.get : (() => (d ? d.value : ''));
      Object.defineProperty(st, 'hint', { configurable: true, enumerable: true, get() {
        const h = String(base.call(this) || '');
        return h.replace(TOMB109.OLD, TOMB109.NEW);
      } });
    }
    const H = typeof HINT100_SCENE !== 'undefined' && HINT100_SCENE['m2:4'];
    if (H && Array.isArray(H.lines)) for (const l of H.lines) if (l && /中元/.test(l[1] || '')) l[1] = TOMB109.XUAN;
  } catch (e) { warn(e); }

  // ---------- 祕境傳聞 ----------
  if (typeof MAP_RUMORS !== 'undefined') {
    for (const k in RUMOR109_FIX) if (MAP_RUMORS[k]) MAP_RUMORS[k].text = RUMOR109_FIX[k];
    for (const k in RUMOR109) if (!MAP_RUMORS[k]) MAP_RUMORS[k] = Object.assign({ month: 1, src: ['lodger', 'market'] }, RUMOR109[k]);
  }
  Path109.known = function (a) {
    if (typeof G === 'undefined' || !G) return false;
    if (((G.dungeon && G.dungeon.reach) || {})[a] > 0 || (G.areaSeen || {})[a] || (G.areaPrev || {})[a]) return true;
    try { const u = E.unlocked(a); return !!(u && u.ok); } catch (e) { return false; }
  };
  Path109.rumorOK = function (k) {
    const R = RUMOR109[k];
    if (!R || !DUNGEONS[R.area]) return false;
    if (R.gone && G.companions[R.gone]) return false;   // v235：那個人已經住進客棧，大家都知道是誰了
    if (R.c3 && !(typeof DEEP73 !== 'undefined' ? DEEP73.c3() : (typeof Heaven !== 'undefined' && Heaven.n() >= 3))) return false;
    // v123：深層的傳聞（after: r_deep_*）拿掉了，改成知道那一座的深層（祕境深入調查回報過，或以前聽過傳聞）
    if (R.after && !(typeof DEEP73 !== 'undefined' ? DEEP73.heard(R.area) : (typeof Secrets !== 'undefined' && Secrets.heard(R.after)))) return false;
    return Path109.known(R.area);
  };
  if (typeof Secrets !== 'undefined' && Secrets.giveRumor) {
    const gr0 = Layers.below('Secrets.giveRumor', 'v109path', Secrets);
    Layers.add('Secrets.giveRumor', 'v109path', function (src) {
      if (typeof G === 'undefined' || !G) return gr0.apply(this, arguments);
      G.mapRumors = G.mapRumors || {};
      const all = Math.random() >= RUMOR109_P;
      const tmp = Object.keys(RUMOR109).filter((k) => !G.mapRumors[k] && (all || !Path109.rumorOK(k)));
      tmp.forEach((k) => { G.mapRumors[k] = -1; });
      try { return gr0.apply(this, arguments); } finally { tmp.forEach((k) => { delete G.mapRumors[k]; }); }
    }, Secrets);
  }
})();

;
// ===== [v110bag.js] 祕境裡的奇袋商：每次探索 2% 遇到（`QD110.P`，包 `Explore.explore`，城鎮、頭目地盤、特… =====
// 用途：祕境裡的奇袋商：每次探索 2% 遇到（`QD110.P`，包 `Explore.explore`，城鎮、頭目地盤、特別地點不出現），1000 文抽一個袋子，厲害＝兵器、堅實＝防具、穩重＝飾品，品級 60／30／7／2.5／0.5%（`QD110.TIER`，專屬、sig、e105、比武專用、冶煉專用抽不到，`Bag110.pool`），一次相遇每種一個；走 `Explore.event`，抽了跳奇袋動畫（`Anim110`，點畫面跳過），道具用 `Gear.give`／`Armor.give` 給；無頭模擬不跳動畫，5000 文以上抽穩重的袋子。樣式在 css/v110.css
// ============================================================
//  v110：祕境裡偶爾遇到「奇袋商」，花 1000 文抽一個袋子
//  ・每次在祕境裡「留在此地探索」有 2% 遇到他（`QD110.P`）；城鎮、頭目地盤、這一步剛好是特別地點時不會遇到
//  ・三種袋子各一個：看起來厲害的袋子＝隨機兵器、看起來堅實的袋子＝隨機防具、看起來穩重的袋子＝隨機飾品
//    三種的品級機率一樣：凡品 60%、良品 30%、珍品 7%、稀世 2.5%、傳說 0.5%（`QD110.TIER`）
//    專屬兵器、專屬道具（sig）、異種裝備（v105 的 e105）、比武專用的不會抽到（`Bag110.pool`）
//  ・一次相遇每種袋子只能抽一次，抽完可以接著抽別種；錢不夠不能抽，扣錢不會扣到負數
//  ・抽了之後跳出奇袋動畫：袋子晃動→慢慢打開→品級顏色的光→道具圖示跳出來；點畫面可以跳過、再點一下關掉
//  ・道具用遊戲原本的 Gear.give／Armor.give 給（存檔、圖示、說明照舊），也記進這一趟的收穫 r.gain
//  ・無頭模擬（Explore.headless）不跳動畫：照樣會遇到，錢有 5000 文以上就抽一個穩重的袋子（`QD110.HL_MIN`），不然直接離開
//  ・v170：會不會出現的地點判斷拆成 `Bag110.place`，開一次相遇拆成 `Bag110.start`；奇袋鈴（[v170summon]）也用這兩個
//  （包 Explore.explore；樣式在 css/v110.css）
// ============================================================
const QD110 = {
  P: 0.02,          // 每次探索遇到的機會
  PRICE: 1000,      // 一個袋子的價錢
  HL_MIN: 5000,     // 無頭模擬：身上至少有這麼多錢才抽
  HL_KIND: 'acc',   // 無頭模擬抽哪一種
  TIER: [[1, 60], [2, 30], [3, 7], [4, 2.5], [5, 0.5]],
  KINDS: ['wpn', 'arm', 'acc'],
  BAG: {
    wpn: { name: '看起來厲害的袋子', feel: '摸起來有刀劍的形狀', what: '兵器' },
    arm: { name: '看起來堅實的袋子', feel: '沉甸甸的，像是護甲', what: '防具' },
    acc: { name: '看起來穩重的袋子', feel: '很輕，裡面的東西小小的', what: '飾品' },
  },
  // 品級的光（凡品白、良品綠、珍品藍、稀世紫、傳說金；顏色跟 tiers.js 的 TIERS 同一個色系，調亮給發光用）
  GLOW: { 1: '#f4f0e6', 2: '#62d870', 3: '#4fa0ff', 4: '#c070ff', 5: '#ffc640' },
  // 抽到之後奇袋商說的話（照品級）
  SAY: {
    1: ['「嗯……袋子說它盡力了。」', '「別看它樸素，用得順手最要緊。」'],
    2: ['「不錯不錯，這袋子跟你有緣。」', '「這個好，拿去不吃虧。」'],
    3: ['「喔？這袋子平常不太理人的。」', '「好東西！我都有點捨不得了。」'],
    4: ['「哎呀，這袋子我背了三年，原來它是在等你。」'],
    5: ['「等等，我是不是賣得太便宜了？」'],
  },
};

const Bag110 = {
  // 這種袋子、這個品級能抽到的東西（id 清單）
  table(kind) { return kind === 'wpn' ? WEAPONS : kind === 'arm' ? ARMORS : TRINKETS; },
  ok(d) { return !!d && !d.unique && !d.only && !d.sig && !d.e105 && !d.arenaOnly; },
  pool(kind, tier) {
    const T = Bag110.table(kind);
    return Object.keys(T).filter(k => T[k].tier === tier && Bag110.ok(T[k]));
  },
  rollTier() { return U.weighted(QD110.TIER); },
  // 抽一件：回傳 { kind, id, tier }。那一階剛好沒有東西時往下找、再往上找
  roll(kind) {
    const t0 = Bag110.rollTier();
    for (const t of [t0, t0 - 1, t0 - 2, t0 - 3, t0 - 4, t0 + 1, t0 + 2, t0 + 3, t0 + 4]) {
      if (t < 1 || t > 5) continue;
      const L = Bag110.pool(kind, t);
      if (L.length) return { kind, id: L[Math.floor(Math.random() * L.length)], tier: t };
    }
    return null;
  },
  // 給道具（照遊戲原本的給法），記進這一趟的收穫
  give(p) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (p.kind === 'wpn') { Gear.give('weapon', p.id, true); if (r && r.gain) { r.gain.gear = r.gain.gear || []; r.gain.gear.push(p.id); } }
    else if (p.kind === 'arm') { Armor.give(p.id, true); if (r && r.gain) { r.gain.armors = r.gain.armors || []; r.gain.armors.push(p.id); } }
    else { Gear.give('trinket', p.id, true); if (r && r.gain) { r.gain.trinkets = r.gain.trinkets || []; r.gain.trinkets.push(p.id); } }
  },
  item(p) { return Bag110.table(p.kind)[p.id]; },
  iconKey(p) { return (p.kind === 'wpn' ? 'w:' : p.kind === 'arm' ? 'a:' : 't:') + p.id; },
  // 付錢、抽、給。錢不夠回傳 null
  buy(kind) {
    if (!QD110.BAG[kind] || !(G.money >= QD110.PRICE)) return null;
    const p = Bag110.roll(kind); if (!p) return null;
    const d = Math.max(-G.money, -QD110.PRICE); G.money += d;
    Bag110.give(p);
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) try { Journal.add('◈', `向奇袋商買了${QD110.BAG[kind].name}（${U.n(QD110.PRICE)} 文）`); } catch (e) { Dbg.err(e); }
    return p;
  },

  // ---------- 相遇 ----------
  // 這個地方奇袋商會不會出現：城鎮、比武、頭目地盤、沒有妖物的樓層不會（v170 的奇袋鈴也照這個）
  place(r) {
    if (!r || r.over || r.arena || !r.area || r.area.town) return false;
    const f = Explore.floorDef(); return !!(f && f.enemies && f.enemies.length && !f.lair39);
  },
  // 這一步能不能遇到（不擲骰）
  can(r) {
    if (!r || r.battle || r.encounter || r.qd245 || !Bag110.place(r)) return false;   // v245：同一趟只會自己遇到一次（搖奇袋鈴叫來的不算）
    const f = Explore.floorDef();
    if (f.special && f.special[r.nodes + 1]) return false;   // 這一步是特別地點：讓給劇情
    if (Explore.huntDue(f)) return false;   // v215：支線要找的東西這一次一定會出現
    return Explore.staLeft(r) > Explore.exploreCost(f) && Explore.timeLeft() > 0;
  },
  // 這一步照常花時間體力、搜刮，然後遇到奇袋商
  meet(r) {
    const f = Explore.floorDef();
    r.qd245 = true;
    Explore.spend(Explore.exploreCost(f), r);
    r.nodes++;
    Explore.tick();
    Explore.huntDue(f, true);   // v215：這一次也算進找東西的次數
    Explore.scavenge(f, 0.55 * Explore.yieldNow());
    r.searched++;
    Explore.log('一個背著一大串布袋的矮胖男人從石頭後面探出頭來。', 'mark');
    return Bag110.start(r);
  },
  // 奇袋商出現以後：開一次新的相遇（每種袋子各一個）。平常遇到、v170 搖奇袋鈴叫來的都走這裡
  //  say：第一句換成別的話（v170 用），沒給就照平常的開場
  start(r, say) {
    r.qd110 = { used: {}, n: 0 };
    r.qd110n = (r.qd110n || 0) + 1;
    if (Explore.headless || typeof document === 'undefined') return Bag110.headless(r);
    r.seen.qd110 = true; G.dungeon.seen = G.dungeon.seen || {}; G.dungeon.seen.qd110 = true;
    if (say) Explore.log(`✦ 奇袋商：${say}`, 'event');
    return Bag110.open(say);
  },
  // v159（作者 2026-12-20：袋子改成不同顏色、有圖示和說明；袋子打開以前不要用文字說抽到什麼）
  //  ・挑袋子的畫面：三張袋子卡（袋子的畫、裝的是兵器／防具／飾品、摸起來的感覺、價錢）
  //  ・挑了以後先關掉畫面放開袋動畫，點掉動畫才寫抽到什麼、奇袋商說的話，再問要不要挑下一個
  open(msg) {
    const r = Explore.run, st = (r && r.qd110) || { used: {}, n: 0 };
    if (r) r.qd110on = true;   // v170：正在跟奇袋商交易（這時不能再搖奇袋鈴）
    const first = !st.n;
    const say = msg || (first
      ? '他身上掛滿了袋子，一動就叮叮噹噹地響。「別緊張別緊張，我是做生意的。這裡有三個袋子，一個一千文。裡面裝什麼？老實說我也不知道，袋子會自己挑主人。」'
      : '奇袋商把剩下的袋子在你面前晃了晃。「還要再挑一個嗎？」');
    if (!msg) Explore.log(`✦ 奇袋商：${say}`, 'event');
    Explore.render();
    const left = QD110.KINDS.filter((k) => !st.used[k]);
    const card = (k) => {
      const B = QD110.BAG[k];
      let img = ''; try { img = `<img class="qd159-ic" src="${Anim110.bagCanvas(k, 0).toDataURL()}" alt="">`; } catch (e) { Dbg.err(e, 'qd159'); }
      return `${img}<span class="qd159-tx"><b>${B.name}</b><i class="qd159-k">${B.what}</i><small>${B.feel}</small><em>${U.n(QD110.PRICE)} 文</em></span>`;
    };
    const btns = left.map((k) => ({ text: card(k), cls: 'qd159-bag k-' + k, disabled: !(G.money >= QD110.PRICE), fn: () => Bag110.pick(k) }));
    btns.push({ text: first ? '不用了' : left.length ? '這樣就好' : '繼續', cls: left.length ? '' : 'primary', fn: () => Bag110.leave(!left.length) });
    const poor = left.length && !(G.money >= QD110.PRICE) ? '<p class="qd159-poor">身上的錢不夠一千文。</p>' : '';
    UI.modal(`<div class="qd159"><h2>✦ 奇袋商</h2><p>${say}</p>${poor}</div>`, btns, { noClose: true, cls: 'qd159-box' });
  },
  pick(kind) {
    const r = Explore.run;
    const p = Bag110.buy(kind);
    if (!p) return Bag110.open('奇袋商把袋口捏緊。「錢不夠的話，袋子是不肯開的。」');
    if (r && r.qd110) { r.qd110.used[kind] = p; r.qd110.n++; }
    UI.renderTop(); Explore.render();
    const res = Bag110.result(p);
    const after = () => { Explore.log(res, 'result'); Bag110.open(res + (QD110.KINDS.some((k) => !r.qd110.used[k]) ? '<br>「還要再挑一個嗎？」' : '')); };
    try { Anim110.play(p, after); } catch (e) { Dbg.err(e, 'qd159'); after(); }
  },
  result(p) {
    const d = Bag110.item(p), say = QD110.SAY[p.tier] || QD110.SAY[1];
    return `袋口一鬆，裡面掉出了「${d.name}」（${Tier.name(p.tier)}${QD110.BAG[p.kind].what}）。奇袋商伸長脖子看了一眼：${say[Math.floor(Math.random() * say.length)]}`;
  },
  leave(done) {
    if (!done) Explore.log('奇袋商聳聳肩，把袋子甩回背上。「有緣再見。」一轉眼就不見了。', 'result');
    const r = Explore.run;
    if (r) r.qd110on = false;
    if (r && r.pool <= 0) return Explore.finish(true);
    Explore.render();
  },
  headless(r) {
    const k = QD110.HL_KIND;
    if (G.money >= QD110.HL_MIN) {
      const p = Bag110.buy(k);
      if (p) { r.qd110.used[k] = p; r.qd110.n++; Explore.log(`你們向奇袋商買了${QD110.BAG[k].name}，得到「${Bag110.item(p).name}」（${Tier.name(p.tier)}）。`, 'result'); }
    } else Explore.log('奇袋商看你們沒什麼興趣，背起袋子走了。', 'dim');
    Explore.render();
  },
};

// ---------- 奇袋動畫 ----------
const Anim110 = {
  cur: null,
  // 袋子的配色：厲害（紅布金繩）、堅實（皮革鐵釦）、穩重（藍布玉珠）
  PAL: {
    wpn: { a: '#a8342a', A: '#6a1a14', l: '#d85a48', t: '#f0c850', m: '#ffe9a0' },
    arm: { a: '#86602f', A: '#54391a', l: '#b48650', t: '#9aa2ac', m: '#dfe4ea' },
    acc: { a: '#34557e', A: '#1e324e', l: '#5a7eac', t: '#d0ac60', m: '#7ee0a8' },
  },
  // 24×24 的像素袋子。f：0 綁緊、1 繩子鬆開、2 袋口半開、3 全開
  bagCanvas(kind, f) {
    const S = 24, c = document.createElement('canvas'); c.width = S; c.height = S;
    const g = c.getContext('2d'), P = Anim110.PAL[kind] || Anim110.PAL.acc;
    const M = {};   // 'x,y' → 顏色
    const row = (y, x0, x1, col) => { for (let x = x0; x <= x1; x++) M[x + ',' + y] = col; };
    // 袋身
    const body = [[22, 6, 17], [21, 4, 19], [20, 3, 20], [19, 3, 20], [18, 3, 20], [17, 3, 20], [16, 3, 20], [15, 3, 20], [14, 3, 20], [13, 4, 19], [12, 5, 18], [11, 6, 17]];
    for (const [y, a, b] of body) row(y, a, b, P.a);
    for (const [y, a, b] of body) { M[b + ',' + y] = P.A; M[(b - 1) + ',' + y] = P.A; if (y >= 21) row(y, a, b, P.A); }
    for (let y = 13; y <= 17; y++) M['5,' + y] = P.l;
    M['6,12'] = P.l; M['6,13'] = P.l;
    // 袋口
    const neck = f === 0 ? [[10, 8, 15], [9, 9, 14], [8, 9, 14], [7, 8, 15], [6, 7, 16], [5, 7, 9], [5, 11, 12], [5, 14, 16], [4, 7, 8], [4, 15, 16]]
      : f === 1 ? [[10, 7, 16], [9, 8, 15], [8, 8, 15], [7, 7, 16], [6, 6, 17], [5, 6, 8], [5, 15, 17], [4, 6, 7], [4, 16, 17]]
      : f === 2 ? [[10, 6, 17], [9, 6, 17], [8, 5, 18], [7, 4, 19], [6, 4, 6], [6, 17, 19]]
      : [[10, 5, 18], [9, 4, 19], [8, 3, 20], [7, 2, 5], [7, 18, 21], [6, 2, 3], [6, 20, 21]];
    for (const [y, a, b] of neck) row(y, a, b, P.a);
    for (const [y, a, b] of neck) { M[a + ',' + y] = P.l; }
    if (f >= 2) {   // 袋子裡面
      const inner = f === 2 ? [[8, 7, 16], [9, 8, 15]] : [[8, 5, 18], [9, 6, 17], [10, 8, 15]];
      for (const [y, a, b] of inner) row(y, a, b, '#1a0f08');
    }
    // 繩子
    if (f === 0) { row(9, 8, 15, P.t); M['16,10'] = P.t; M['17,11'] = P.t; M['16,11'] = P.t; }
    else if (f === 1) { row(10, 7, 16, P.t); M['17,11'] = P.t; M['18,12'] = P.t; M['18,13'] = P.t; }
    else { M['19,11'] = P.t; M['20,12'] = P.t; M['20,13'] = P.t; M['21,14'] = P.t; }
    // 袋上的記號
    if (kind === 'wpn') { for (let y = 13; y <= 19; y++) M['12,' + y] = P.m; row(15, 10, 14, P.m); M['12,20'] = P.t; }
    else if (kind === 'arm') { for (const q of ['7,14', '16,14', '7,19', '16,19', '11,16', '12,16']) M[q] = P.m; row(13, 8, 15, P.t); }
    else { M['11,15'] = P.m; M['12,15'] = P.m; M['11,16'] = P.m; M['12,16'] = P.m; M['11,14'] = P.t; M['12,17'] = P.t; M['10,15'] = P.t; M['13,16'] = P.t; }
    // 外框
    const out = {};
    for (const k in M) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (x + dx) + ',' + (y + dy); if (!M[q]) out[q] = 1; } }
    g.fillStyle = '#1c1420'; for (const k in out) { const [x, y] = k.split(',').map(Number); if (x >= 0 && y >= 0 && x < S && y < S) g.fillRect(x, y, 1, 1); }
    for (const k in M) { const [x, y] = k.split(',').map(Number); g.fillStyle = M[k]; g.fillRect(x, y, 1, 1); }
    return c;
  },
  // 時間表（毫秒）：晃動 → 開袋（三格）→ 光 → 道具跳出來
  T: { shake: 0, open1: 1300, open2: 1750, open3: 2200, glow: 2450, item: 2950, done: 3600 },
  snd(n, d) { try { if (typeof Sfx !== 'undefined' && Sfx.play) Sfx.play(n, d); } catch (e) { Dbg.err(e); } },
  play(p, onEnd) {
    if (typeof document === 'undefined' || (typeof Explore !== 'undefined' && Explore.headless)) return onEnd && onEnd();
    Anim110.close();
    const d = Bag110.item(p), col = QD110.GLOW[p.tier] || QD110.GLOW[1];
    const el = document.createElement('div');
    el.id = 'qd110';
    el.className = 'qd110 k-' + p.kind + ' t' + p.tier;
    el.style.setProperty('--gc', col);
    let icon = '';
    try { icon = `<img class="qd-ic" src="${ItemIcon.url(Bag110.iconKey(p), 4)}" alt="">`; } catch (e) { Dbg.err(e); }
    el.innerHTML = `<div class="qd-stage">
        <div class="qd-rays"></div><div class="qd-glow"></div><div class="qd-beam"></div>
        <div class="qd-item">${icon}</div>
        <div class="qd-bag"></div>
        <div class="qd-spark"></div>
      </div>
      <div class="qd-cap"><span class="tier t${p.tier}">${Tier.name(p.tier)}</span><b>${U.esc ? U.esc(d.name) : d.name}</b><small>${QD110.BAG[p.kind].what}</small></div>
      <div class="qd-tip">點一下畫面跳過</div>`;
    document.body.appendChild(el);
    const frames = [0, 1, 2, 3].map(f => Anim110.bagCanvas(p.kind, f));
    const bag = el.querySelector('.qd-bag');
    const setF = (f) => { bag.innerHTML = ''; frames[f].className = 'qd-bagc'; bag.appendChild(frames[f]); };
    setF(0);
    const C = { el, p, timers: [], stage: 'run', onEnd: onEnd || null };   // v159：點掉動畫以後才接下一步（Bag110.pick）
    Anim110.cur = C;
    const at = (ms, fn) => C.timers.push(setTimeout(() => { if (Anim110.cur === C) fn(); }, ms));
    el.classList.add('s-shake'); Anim110.snd('drumroll');
    at(Anim110.T.open1, () => { el.classList.remove('s-shake'); el.classList.add('s-open'); setF(1); Anim110.snd('swing_charm'); });
    at(Anim110.T.open2, () => setF(2));
    at(Anim110.T.open3, () => setF(3));
    at(Anim110.T.glow, () => { el.classList.add('s-glow'); Anim110.snd('reveal'); });
    at(Anim110.T.item, () => { el.classList.add('s-item'); Anim110.snd(p.tier >= 5 ? 'levelup' : p.tier >= 3 ? 'fanfare' : 'score_ok'); });
    at(Anim110.T.done, () => Anim110.finish(C));
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (C.stage === 'run') { Anim110.skip(C, setF); return; }
      Anim110.close();
    });
    el.addEventListener('touchmove', (ev) => ev.preventDefault(), { passive: false });
  },
  // 點畫面：直接跳到打開、道具出來的樣子
  skip(C, setF) {
    C.timers.forEach(clearTimeout); C.timers = [];
    setF(3);
    C.el.classList.remove('s-shake');
    C.el.classList.add('s-open', 's-glow', 's-item', 'fast');
    Anim110.snd('reveal');
    Anim110.finish(C);
  },
  finish(C) {
    if (Anim110.cur !== C) return;
    C.stage = 'done';
    C.el.classList.add('s-done');
    const tip = C.el.querySelector('.qd-tip'); if (tip) tip.textContent = '點一下關閉';
  },
  close() {
    const C = Anim110.cur; Anim110.cur = null;
    if (!C) return;
    C.timers.forEach(clearTimeout);
    if (C.el && C.el.parentNode) C.el.parentNode.removeChild(C.el);
    if (C.onEnd) { const f = C.onEnd; C.onEnd = null; try { f(); } catch (e) { Dbg.err(e, 'Anim110.close'); } }
  },
};

(function () {
  if (typeof Explore === 'undefined' || !Explore.explore) return;
  const ex0 = Layers.below('Explore.explore', 'v110bag', Explore);
  Layers.add('Explore.explore', 'v110bag', function () {
    const r = Explore.run;
    let hit = false;
    try { hit = Bag110.can(r) && Math.random() < QD110.P; } catch (e) { hit = false; }
    if (!hit) return ex0.apply(this, arguments);
    return Bag110.meet(r);
  }, Explore);
})();

;
// ===== [v111gear.js] 裝備整理：拿掉重複的樸刀（→鐵劍）、銅扣護腕（→牛皮短甲），資料留著但列舉不到，再發到手上和讀檔時換成保留的（`GE… =====
// 用途：裝備整理：拿掉重複的樸刀（→鐵劍）、銅扣護腕（→牛皮短甲），資料留著但列舉不到，再發到手上和讀檔時換成保留的（`GEAR111.GONE`、`Gear111.fix`，包 `Armory.give`、`Armor.give`、`Gear.give`、`State.migrate`、`Cycle.onApplyRec`）；冶煉才有的七件靈力裝備（`GEAR111.W/A/T`，`craft111`＋`unique`，包 `Armory.pick`、`Gear.pick`、`Armor.pick`、`Loot52.pool` 不讓它們被抽到）。v105gear 同批改：帶傳說裝備的五種異種傳說 5%（`DROP_LEG`）、另帶一件稀世 20%（`FROM2`），龍鬚拂塵、冥火鈴改成靈力，新效果 `spell`
// ============================================================
//  v111：裝備整理（2026-12-16）
//  ・拿掉太重複的裝備（GEAR111.GONE）：樸刀（凡品、無屬性、只加武力，跟鐵劍、鼠牙匕重複）→ 鐵劍；
//    銅扣護腕（凡品純防禦，比牛皮短甲弱、也被玄骨甲取代）→ 牛皮短甲
//    做法：資料留著但列舉不到（Object.keys／for-in 看不到，舊的直接引用不會壞），商店、掉落、頭目掉落都抽不到；
//    任何地方再發這兩件（舊支線的獎勵、貨郎、當天已經進的貨）都換成保留的那件（包 Armory.give、Armor.give、Gear.give）；
//    讀檔時把持有的、身上裝著的一起換掉（包 State.migrate），通關紀錄也換（Cycle.onApplyRec）
//  ・冶煉才打得出來的新裝備（GEAR111.W／A／T，craft111＋unique）：補上靈力這一邊（靈晶扇、寒玉琴、驚雷鈴、九幽魂鈴、
//    靈紋布袍、星紋法衣、靈晶墜）；商店、掉落、頭目、貨郎、古玩童都抽不到（包 Armory.pick、Gear.pick、Armor.pick、Loot52.pool）
//  （載入順序：放在 v105gear 之後；v111forge.js 用到這裡的表）
// ============================================================
const GEAR111 = {
  // 拿掉的 → 換成哪一件
  GONE: { w: { pudao: 'ironsword' }, a: { copperring: 'leather' }, t: {} },
  // ---------- 冶煉才有的新裝備（數值是 999 刻度） ----------
  W: {
    lingshan:  { name: '靈晶扇',   kind: '扇', tier: 2, ling: 100, per: 30,          el: 'xian', icon: ['jadefan', { a: '#9ad8ff' }],
      lore: '扇骨上嵌著幾片靈晶，搧起來會飄出細細的靈光。' },
    hanyuqin:  { name: '寒玉琴',   kind: '琴', tier: 3, ling: 150, spd: 40,          el: 'shui', icon: null,
      lore: '弦柱是寒魄鐵做的，轉弦的琴軫是月魄銀做的，手指一撥到弦就覺得涼。' },
    xingling:  { name: '驚雷鈴',   kind: '鈴', tier: 4, ling: 220, def: 50, hp: 6,   el: 'jin',  icon: ['bronzebell', { a: '#c8c0ff' }],
      lore: '鈴身上刻滿了雷紋，每搖一下，遠處就會跟著響起一聲悶雷。' },
    jiuyou:    { name: '九幽魂鈴', kind: '鈴', tier: 5, ling: 320, per: 60,          el: 'mo',   icon: ['bronzebell', { a: '#4ae0a0', b: '#1a2a2a' }],
      lore: '用幽冥魂玉鑄成的鈴，搖起來人聽不到聲音，妖物卻全都聽得到。' },
  },
  A: {
    lingpao:   { name: '靈紋布袍', tier: 2, def: 70, ling: 40, guard: 0.05, hp: 5,  el: 'mu',
      lore: '布裡織進了靈晶磨成的粉，穿著打坐特別容易靜下心來。' },
    xingyi:    { name: '星紋法衣', tier: 4, def: 180, ling: 90, guard: 0.09, hp: 10, el: 'xian',
      lore: '用星河秘銀抽成的細絲繡出來的法衣，到了夜裡會微微發亮。' },
  },
  T: {
    lingzhui:  { name: '靈晶墜',   tier: 3, ling: 80, qi: 30,                        icon: ['inkbead', { a: '#9ad8ff' }],
      lore: '一塊磨圓的靈晶，貼著胸口戴，呼吸吐納會順很多。' },
  },
};

const Gear111 = {
  alias(k, id) { const m = GEAR111.GONE[k]; return m && m[id] ? m[id] : id; },
  gone(k, id) { const m = GEAR111.GONE[k]; return !!(m && m[id]); },
  // 舊存檔：持有的、裝著的、今天店裡的貨都換掉
  fix(g) {
    if (!g || typeof g !== 'object') return;
    const W = GEAR111.GONE.w, A = GEAR111.GONE.a, T = GEAR111.GONE.t;
    const map = (L, m) => Array.isArray(L) ? L.map(x => m[x] || x) : L;
    g.gear = map(g.gear, W);
    g.armors = map(g.armors, A);
    g.trinkets = map(g.trinkets, T);
    for (const id in g.companions || {}) {
      const c = g.companions[id]; if (!c) continue;
      if (c.weapon && W[c.weapon]) c.weapon = W[c.weapon];
      if (c.arm && A[c.arm]) c.arm = A[c.arm];
      if (c.acc && T[c.acc]) c.acc = T[c.acc];
    }
    const s = g.shop39;
    if (s) for (const [kind, m] of [['weapon', W], ['armor', A], ['trinket', T]]) if (Array.isArray(s[kind])) s[kind] = [...new Set(s[kind].map(x => m[x] || x))];
  },
};
if (typeof window !== 'undefined') window.Gear111 = Gear111;

// ---------- 拿掉重複的裝備 ----------
(function () {
  const hide = (T, id) => { if (T && T[id]) { T[id].gone111 = true; Object.defineProperty(T, id, { value: T[id], enumerable: false, configurable: true, writable: true }); } };
  for (const id in GEAR111.GONE.w) hide(typeof WEAPONS !== 'undefined' ? WEAPONS : null, id);
  for (const id in GEAR111.GONE.a) hide(typeof ARMORS !== 'undefined' ? ARMORS : null, id);
  for (const id in GEAR111.GONE.t) hide(typeof TRINKETS !== 'undefined' ? TRINKETS : null, id);

  // 再發到手上時換成保留的那件
  if (typeof Armory !== 'undefined' && Armory.give) {
    const g0 = Layers.below('Armory.give', 'v111gear', Armory);
    Layers.add('Armory.give', 'v111gear', function (w) { const a = [].slice.call(arguments); a[0] = Gear111.alias('w', w); return g0.apply(this, a); }, Armory);
  }
  if (typeof Armor !== 'undefined' && Armor.give) {
    const g0 = Layers.below('Armor.give', 'v111gear', Armor);
    Layers.add('Armor.give', 'v111gear', function (id) { const a = [].slice.call(arguments); a[0] = Gear111.alias('a', id); return g0.apply(this, a); }, Armor);
  }
  if (typeof Gear !== 'undefined' && Gear.give) {
    const g0 = Layers.below('Gear.give', 'v111gear', Gear);
    Layers.add('Gear.give', 'v111gear', function (kind, id) {
      const a = [].slice.call(arguments);
      a[1] = kind === 'weapon' ? Gear111.alias('w', id) : kind === 'armor' ? Gear111.alias('a', id) : (typeof ARMORS !== 'undefined' && ARMORS[id] && !TRINKETS[id]) ? Gear111.alias('a', id) : Gear111.alias('t', id);
      return g0.apply(this, a);
    }, Gear);
  }
  // 讀檔
  if (typeof State !== 'undefined' && State.migrate) {
    const mg0 = Layers.below('State.migrate', 'v111gear', State);
    Layers.add('State.migrate', 'v111gear', function (g) { const out = mg0.apply(this, arguments); try { Gear111.fix(out || g); } catch (e) { if (typeof console !== 'undefined') console.warn('v111gear', e); } return out; }, State);
  }
  // 通關紀錄
  if (typeof Cycle !== 'undefined' && Cycle.onApplyRec) {
    Cycle.onApplyRec(function (rec) {
      const c = rec && rec.carry;
      if (c) { const W = GEAR111.GONE.w, A = GEAR111.GONE.a; if (Array.isArray(c.gear)) c.gear = c.gear.map(x => W[x] || x); if (Array.isArray(c.armors)) c.armors = c.armors.map(x => A[x] || x); }
      return rec;
    }, 'v111gear.js');
  }
})();

// ---------- 冶煉才有的新裝備 ----------
(function () {
  if (typeof WEAPONS === 'undefined' || typeof TRINKETS === 'undefined') return;
  const put = (T, k, src) => {
    if (!T) return;
    for (const id in src) {
      const d = Object.assign({}, src[id], { id, unique: true, craft111: true });
      delete d.icon;
      T[id] = d;
      if (typeof EL56 !== 'undefined' && d.el) { if (k === 'w' && EL56.WEAPON) EL56.WEAPON[id] = d.el; if (k === 'a' && EL56.ARMOR) EL56.ARMOR[id] = d.el; }
    }
  };
  put(WEAPONS, 'w', GEAR111.W);
  put(typeof ARMORS !== 'undefined' ? ARMORS : null, 'a', GEAR111.A);
  put(TRINKETS, 't', GEAR111.T);
  // 圖示：已有專屬圖示者保留，其餘借舊圖換顏色（沒有寫的照種類自動畫）
  if (typeof Icon51 !== 'undefined' && Icon51.WEAP && Icon51.TRINK) {
    const cl = (T, base, pal) => { const s = T[base]; return s ? [s[0], Object.assign({}, s[1] || {}, pal)].concat(s.slice(2)) : null; };
    for (const id in GEAR111.W) { if (Icon51.WEAP[id]) continue; const ic = GEAR111.W[id].icon; if (ic) { const s = cl(Icon51.WEAP, ic[0], ic[1]); if (s) Icon51.WEAP[id] = s; } }
    for (const id in GEAR111.T) { if (Icon51.TRINK[id]) continue; const ic = GEAR111.T[id].icon; if (ic) { const s = cl(Icon51.TRINK, ic[0], ic[1]); if (s) Icon51.TRINK[id] = s; } }
  }
  // 隨機抽裝備的地方都跳過（只能冶煉）
  const repick = (T, tier, ok) => { const L = Object.values(T).filter(d => d.tier === tier && !d.e105 && !d.craft111 && ok(d)); return L.length ? U.pick(L).id : null; };
  const wrapPick = (obj, T, ok) => {
    if (!obj || !obj.pick || !T) return;
    Layers.wrapAny(obj, 'pick', 'v111gear/pick', (p0) => function (tier) { const id = p0.apply(this, arguments); return id && T[id] && T[id].craft111 ? repick(T, tier, ok) : id; });
  };
  wrapPick(typeof Armory !== 'undefined' ? Armory : null, WEAPONS, d => !d.only && !d.arenaOnly);
  wrapPick(typeof Gear !== 'undefined' ? Gear : null, TRINKETS, d => !d.only && !d.arenaOnly && !d.sig && !d.curioOnly);
  wrapPick(typeof Armor !== 'undefined' ? Armor : null, typeof ARMORS !== 'undefined' ? ARMORS : null, () => true);
  if (typeof Loot52 !== 'undefined' && Loot52.pool) {
    const p0 = Layers.below('Loot52.pool', 'v111gear', Loot52);
    Layers.add('Loot52.pool', 'v111gear', function () { const L = p0.apply(this, arguments); return Array.isArray(L) ? L.filter(d => !(d && d.craft111)) : L; }, Loot52);
  }
})();

;
// ===== [v112race.js] 妖物種族重新分類：鬼魅（ghost）、精怪（sprite）、岩石（stone）、機關（machine）拆開，每一種妖… =====
// 用途：妖物種族重新分類：鬼魅（ghost）、精怪（sprite）、岩石（stone）、機關（machine）拆開，每一種妖物的種族在 `RACE112.TAG`（載入時覆寫 ENEMIES／FINAL_ENEMIES／DEEP88.M 的 tags）；技能的種族加成和被動減傷 `SK112.VS`／`SK112.WARD`（說明裡「對○○再 ×N」照新的 vs 重寫）、外出組合 `SK112.COMBO`；舊鍵 spirit／stone 照 `RACE112.LEGACY_VS` 自動換；精怪抗毒 0.5（`RACE112.NO_POISON` 例外）。load 後 60ms 再套一次（排在 SK97、Desc75、SK102 後面）。異種等級改成「樓層等級和該層一般妖物最高等級取高的 +2」在 v100elite.js
// ============================================================
//  v112：妖物種族重新分類（2026-12-16，使用者需求 系統 11～13）
//  ・「鬼魅・精怪」拆成鬼魅（ghost：幽魂、魂魄、執念）和精怪（sprite：成精的鳥獸草木、山精水怪、器物成精）
//    「岩石・機關」拆成岩石（stone：石像、礦物）和機關（machine：偃甲、傀儡、齒輪）
//    舊的 spirit 不再出現在妖物身上；stone 留給岩石（石材掉落照舊看 stone，機關也一樣掉石材）
//  ・每一種妖物（一般、異種、頭目、二三周目、最終主線）的種族寫在 RACE112.TAG，載入時直接覆寫 ENEMIES／FINAL_ENEMIES 的 tags
//    （頭目也重新歸類：熔岩石魔只算岩石和火焰、隕星天狗是鬼魅、玄霜木后（v119 以前是霜尾狐后）是草木、雷閣舊主是雷獸……）
//  ・技能的種族加成（SK112.VS，鍵是「夥伴代號|技能名」，整個 vs 換掉）：
//    種族拆開以後跟著改（玄塵只剋亡者和鬼魅、姜鐵兒對岩石 1.35 對機關 1.15……），
//    另外給戰力偏弱的戰鬥夥伴合身分的種族克制（秋水、艾山、金鈴、槐伯、陸小七、柳如煙、鍾晚、墨羽、鐵山、謝夫）
//    說明文字裡「對○○再 ×N」那一段照新的 vs 重寫（DESC75、DESC75_LOVE、技能本身的 desc）
//  ・別的檔案還寫著舊 spirit／stone 的地方（外出組合、慧明的被動、舊的探索職能、支線任務、抗性表、畫面和聲音的表）在這裡換成新的
//  ・圖鑑、戰鬥畫面的種族名稱（TAG_NAME、TAG_NAMES）加上新的四種；舊的 spirit 名稱留著，舊資料顯示得出來
//  （載入順序：放在 v97skill、v75desc 之後；技能在 load 後 60ms 再套一次，排在 SK97／Desc75 後面）
// ============================================================
const RACE112 = {
  // v119（2026-12-16）：火焰族拿掉、新增水棲（aquatic：魚、蟹、鰻、蛟、龜鰲、鯨、貝）
  //   'fire' 只剩外觀標記，排在種族後面，給畫面和聲音看（身上的火光、噴火的出手樣子、吼聲）；
  //   它不是種族：不顯示、沒有技能剋它、也不再抗毒。用 RACE112.races(tags) 取只有種族的部分
  NAME: { beast: '野獸', aquatic: '水棲', stone: '岩石', machine: '機關', ghost: '鬼魅', sprite: '精怪', undead: '殭屍・亡者', plant: '草木' },
  SHORT: { beast: '野獸', aquatic: '水棲', stone: '岩石', machine: '機關', ghost: '鬼魅', sprite: '精怪', undead: '殭屍', plant: '草木' },   // 技能說明用
  ORDER: ['beast', 'aquatic', 'undead', 'ghost', 'sprite', 'stone', 'machine', 'plant'],
  races(tags) { return (Array.isArray(tags) ? tags : []).filter(t => t !== 'fire'); },
  // 每一種妖物的種族（第一個是主要的；技能加成照妖物身上的順序找第一個對得上的；'fire' 是外觀標記，一定放最後）
  TAG: {
    // 後山礦坑
    rat: ['beast'], bat: ['beast'], beetle: ['beast', 'stone'], lizard: ['plant'], cavelizard: ['beast'], cavelord: ['beast'], crystalgolem: ['stone'],
    scorpion: ['beast'], lavalizard: ['beast', 'fire'], emberling: ['sprite', 'fire'], lavagolem: ['stone', 'fire'],
    // 荒山古墓
    wisp: ['ghost'], wilddog: ['beast'], vine: ['plant'], owl: ['beast', 'sprite'], zombie: ['undead'], ghostfire: ['ghost'],
    skeleton: ['undead'], ghoul: ['undead', 'beast'], wraith: ['ghost'], horde: ['undead'], tombguard: ['stone'],
    boneknight: ['undead'], zgeneral: ['undead'], zombieking: ['undead'],
    // 狐仙古林
    tanuki: ['beast', 'sprite'], wildfox: ['plant'], bamboospirit: ['plant', 'sprite'], mist: ['sprite'], foxfire: ['sprite', 'fire'],
    redfox: ['beast', 'sprite'], foxguard: ['sprite'], phantom: ['sprite'], blackfox: ['sprite'],
    // 偃師地宮
    cograt: ['machine'], puppet: ['machine'], mechbird: ['machine'], gearspider: ['machine'], colossus: ['machine'],
    // 孤峰劍冢
    swordwisp: ['ghost'], swordghost: ['ghost'], swordslave: ['undead'], swordcrow: ['beast', 'sprite'], swordsoul: ['ghost'],
    // 摘星台
    starfox: ['sprite', 'beast'], jaderabbit: ['beast', 'sprite'], meteorgolem: ['stone', 'fire'], starmoth: ['sprite', 'beast'], skywolf: ['beast', 'sprite'],
    // 虎牢古關
    oldsoldier: ['undead'], warhorse: ['undead', 'beast'], banneret: ['undead', 'ghost'], wardrum: ['undead'], halberdsoul: ['ghost'],
    // 流霞仙島
    xiacrab: ['aquatic', 'stone'], xiacrane: ['beast', 'sprite'], peachspirit: ['plant', 'sprite'], xiafox: ['sprite', 'beast'], xiawisp: ['sprite'],
    jadegolem: ['stone'], xiacarp: ['aquatic', 'sprite'], xiadragon: ['aquatic', 'sprite'],
    // 劍心崖
    yandemon: ['ghost'],
    // 歸墟海眼
    wreckbone: ['undead'], jiaoghost: ['ghost'], swirljelly: ['aquatic'], lanternfish: ['aquatic'], deepeel: ['aquatic'], guiao: ['aquatic', 'stone'],
    // 鏡淵
    mirrorimp: ['sprite'], shadowblade: ['ghost'], regretwisp: ['ghost'], echopuppet: ['machine'], maskshade: ['ghost'], qianhui: ['ghost'],
    // 雲海天闕
    cloudspirit: ['sprite'], thunderroc: ['beast'], skyguard: ['stone'], chimepuppet: ['machine'], clockturtle: ['machine', 'stone'],
    // 三周目的隱藏頭目
    emberwyrm: ['beast', 'fire'], ferrylord: ['ghost', 'undead'], frostfox: ['plant', 'sprite'], tianshu: ['machine'], skyblade: ['ghost'],
    meteorhound: ['ghost'], wargeneral: ['undead'], luanbird: ['beast', 'fire'], deepwhale: ['aquatic', 'sprite'], wuxiang: ['ghost'],
    bellsoul: ['beast', 'sprite'],
    // 三周目深層（v88deep、v90mon）
    veindrake: ['plant', 'fire'], magmacolossus: ['stone', 'fire'], soullamp: ['ghost', 'undead'], letheguard: ['undead'],
    snowfox: ['plant'], frostmoth: ['beast'], armillspider: ['machine'], goldkite: ['machine'], abysssword: ['ghost'],
    ninesword: ['sprite'], starcarp: ['aquatic', 'sprite'], starsteed: ['machine'], ghostarmor: ['undead'], bonedrum: ['undead'],
    jadecrane: ['aquatic', 'sprite'], jadeblossom: ['plant', 'sprite'], abyssjiao: ['aquatic', 'sprite'], abysscrab: ['aquatic', 'stone'],
    mirrormask: ['ghost'], shardwraith: ['sprite'], oreghoul: ['undead', 'fire'], firesteed: ['undead', 'fire'], icegolem: ['stone'],
    gearvine: ['plant', 'machine'], swordbamboo: ['plant', 'sprite'], starbones: ['undead'], beaconfire: ['sprite', 'fire'],
    hazenewt: ['beast', 'fire'], bloodcoral: ['plant', 'sprite'], shadowhound: ['beast'],
    // 最終主線
    shazuo: ['stone', 'sprite'], shaci: ['stone', 'sprite'], shalai: ['stone', 'sprite'], sisui: ['sprite'], shisuilong: ['beast', 'sprite'],
  },
  // 舊的標籤 → 新的（表上沒寫到的妖物、舊資料用）
  LEGACY: { spirit: ['ghost'] },
  // 舊的技能加成鍵 → 新的（表上沒寫到的技能、外出組合用；值照原本的）
  LEGACY_VS: { spirit: ['ghost', 'sprite'], stone: ['stone', 'machine'] },
  norm(tags) {
    if (!Array.isArray(tags)) return tags;
    const out = [];
    for (const t of tags) for (const n of (RACE112.LEGACY[t] || [t])) if (!out.includes(n)) out.push(n);
    return out;
  },
  retag() {
    let n = 0;
    const put = (T, id) => { if (T && T[id] && !T[id].arena) { T[id].tags = RACE112.TAG[id].slice(); n++; } };
    for (const id in RACE112.TAG) {
      if (typeof ENEMIES !== 'undefined') put(ENEMIES, id);
      if (typeof FINAL_ENEMIES !== 'undefined') put(FINAL_ENEMIES, id);
      // 三周目深層妖物的資料表（ENEMIES 由它產生）
      if (typeof DEEP88 !== 'undefined' && DEEP88.M && DEEP88.M[id] && Array.isArray(DEEP88.M[id].tags)) DEEP88.M[id].tags = RACE112.TAG[id].slice();
    }
    if (typeof ENEMIES !== 'undefined') for (const id of RACE112.NO_POISON) {
      const d = ENEMIES[id]; if (!d || (d.res65 && d.res65.poison != null)) continue;
      d.res65 = Object.assign({}, d.res65 || {}, { poison: 1 });
    }
    // 表上沒寫到的（後來加的妖物）：舊標籤照 LEGACY 換
    const fix = (T) => {
      if (!T) return;
      for (const id of Object.getOwnPropertyNames(T)) {
        const d = T[id];
        if (!d || d.arena || !Array.isArray(d.tags) || RACE112.TAG[id]) continue;
        if (d.tags.includes('spirit')) { d.tags = RACE112.norm(d.tags); RACE112.missed.push(id); }
        const fi = d.tags.indexOf('fire');
        if (fi >= 0 && fi < d.tags.length - 1) { d.tags = d.tags.filter(t => t !== 'fire'); if (!d.tags.length) d.tags.push('sprite'); d.tags.push('fire'); }
      }
    };
    if (typeof ENEMIES !== 'undefined') fix(ENEMIES);
    if (typeof FINAL_ENEMIES !== 'undefined') fix(FINAL_ENEMIES);
    return n;
  },
  // 沒有血肉的精怪（霧、幻影、光、雲、鏡子、劍）照舊不會中毒
  NO_POISON: ['mist', 'phantom', 'xiawisp', 'cloudspirit', 'mirrorimp', 'shardwraith', 'ninesword'],
  SPRITE_POISON: 0.5,   // 精怪的抗毒（v65bal 的 POISON_TAG；以前鬼魅精怪是 1）
  missed: [],
};

// ---------- 技能的種族加成 ----------
const SK112 = {
  // '夥伴代號|技能名' → 新的 vs（整個換掉）；player 是少掌櫃，role:代號 是舊的探索職能（EX_ROLES）
  VS: {
    // 系統 11：種族拆開以後跟著改
    'mo|符墨': { undead: 1.5, ghost: 1.5 },
    'xuan|五雷正法': { undead: 1.3, ghost: 1.1 },
    'xuan|天罡雷陣': { undead: 1.25, ghost: 1.1 },
    'tie|破甲錘': { stone: 1.35, machine: 1.15 },
    'tie|隕鐵開天錘': { stone: 1.35, machine: 1.15 },
    'hailao|左右開弓': { aquatic: 1.3, sprite: 1.2 },
    'hailao|翻江倒海': { aquatic: 1.25, sprite: 1.2 },
    'player|開山破甲錘': { stone: 1.35, machine: 1.15 },
    'player|五雷定身符': { undead: 1.25, ghost: 1.25 },
    'player|破浪豪拳': { aquatic: 1.35, sprite: 1.2 },
    'player|掌心雷': { undead: 1.5, ghost: 1.5 },
    'role:mo|符墨': { undead: 1.5, ghost: 1.5 },
    'role:xuan|五雷正法': { undead: 2, ghost: 2 },
    // 系統 12：戰力偏弱的戰鬥夥伴，照身分給種族克制
    'xiefu|蒸汽過載': { machine: 1.35, stone: 1.15 },        // 改造過的蒸汽機關，最懂機關的縫在哪裡
    'qiushui|漁叉': { aquatic: 1.2, sprite: 1.25 },          // 漁家女，叉魚也叉水裡的精怪
    'qiushui|拋網': { sprite: 1.15, aquatic: 1.15 },
    'aishan|彎刀旋舞': { beast: 1.2 },                        // 走沙漠商道，跟狼群交手慣了
    'jinling|庖丁解牛': { beast: 1.3 },                       // 廚子順著筋骨下刀
    'laohuai|放蜂': { plant: 1.35 },                          // 種了一輩子樹，知道草木的要害；蜂也專叮花木
    'xiaoqi|飛刀': { machine: 1.3 },                          // 開鎖撬機關的老手，刀專找機括的縫
    'xiaoqi|漫天花雨': { machine: 1.2 },
    'ruyan|驚堂木': { ghost: 1.2 },                           // 驚堂木一拍，鬼也嚇一跳
    'zhongwan|晨鐘': { ghost: 1.2 },                          // 晨鐘破曉，遊魂散去
    'moyu|連珠箭雨': { beast: 1.2 },                          // 山中獵戶
    'shan|崩山拳': { stone: 1.2 },                            // 拳頭硬得能崩山
  },
  // 被動的「受到○○的傷害 -N%」
  WARD: {
    'xuan|鎮邪': { undead: 0.8, ghost: 0.8 },
    'huiming|一缽千家': { undead: 0.85, ghost: 0.85 },
  },
  // 外出組合（v37team 的 COMBO_SOLO／COMBO_PAIR，v71combo 的 CMB71 跟它共用同一份）
  COMBO: {
    'solo:jiu': { sprite: 0.06 },
    'solo:tie': { stone: 0.06, machine: 0.04 },
    'pair:qing+xuan': { ghost: 0.15, undead: 0.15 },
    'pair:xuan+huiming': { undead: 0.2, ghost: 0.1 },
    'pair:tie+xuan': { stone: 0.12, undead: 0.12 },
    'pair:tie+miao': { stone: 0.12 },
    'pair:tie+xiefu': { machine: 0.2, stone: 0.1 },
    'pair:hailao+qiushui': { aquatic: 0.15 },   // 江海同舟：以前是對火焰，v119 改成對水棲
  },
  num(v) { return Number.isInteger(v) ? v.toFixed(1) : String(+v.toFixed(2)); },
  // vs → 「對野獸再 ×1.3、對精怪再 ×1.2」；數值一樣的併在一起：「對殭屍、鬼魅再 ×1.5」
  text(vs) {
    const ks = Object.keys(vs || {}).filter(k => vs[k] > 1);
    if (!ks.length) return '';
    const o = RACE112.ORDER;
    ks.sort((a, b) => vs[b] - vs[a] || o.indexOf(a) - o.indexOf(b));
    const groups = [];
    for (const k of ks) { const g = groups.find(x => Math.abs(x.v - vs[k]) < 1e-9); if (g) g.k.push(k); else groups.push({ v: vs[k], k: [k] }); }
    return groups.map(g => `對${g.k.map(k => RACE112.SHORT[k] || k).join('、')}再 ×${SK112.num(g.v)}`).join('、');
  },
  wardText(w) {
    const ks = Object.keys(w || {}).filter(k => k !== 'all' && w[k] < 1);
    if (!ks.length) return '';
    const v = w[ks[0]];
    return `受到${ks.map(k => RACE112.SHORT[k] === '殭屍' ? '亡者' : (RACE112.SHORT[k] || k)).join('、')}的傷害 -${Math.round((1 - v) * 100)}%`;
  },
  // 把說明裡「對○○再 ×N」那一段換成新的；沒有的話接在攻擊倍率後面
  RE: /對[^，。；]*?再 ?×\d+(?:\.\d+)?(?:、對[^，。；]*?再 ?×\d+(?:\.\d+)?)*/,
  rewrite(t, vs) {
    if (typeof t !== 'string' || !t) return t;
    const nt = SK112.text(vs);
    if (SK112.RE.test(t)) return t.replace(SK112.RE, nt);
    if (!nt) return t;
    const m = /每次 ×\d+(?:\.\d+)?/.exec(t) || /只剩一個敵人時 ×\d+(?:\.\d+)?/.exec(t) || /(?:攻擊|術法) ×\d+(?:\.\d+)?/.exec(t);
    if (!m) return t.replace(/。?$/, (x) => '，' + nt + x);
    const at = m.index + m[0].length;
    return t.slice(0, at) + '，' + nt + t.slice(at);
  },
  rewriteWard(t, w) {
    if (typeof t !== 'string' || !t) return t;
    const nt = SK112.wardText(w);
    return nt ? t.replace(/受到[^，。；]*?的傷害 -\d+%/, nt) : t;
  },
  // 改一招技能的說明：DESC75 那一列、戀人版、技能本身的 desc
  fixDesc(id, s, f) {
    if (!s) return;
    const key = id + '|' + s.name;
    if (typeof DESC75 !== 'undefined' && DESC75[key]) { const row = DESC75[key]; const d = Object.getOwnPropertyDescriptor(row, 1); if (!d || d.writable) row[1] = f(row[1]); }
    if (id === 'player' && typeof DESC75_LOVE !== 'undefined' && DESC75_LOVE[s.name]) DESC75_LOVE[s.name] = f(DESC75_LOVE[s.name]);
    const d = Object.getOwnPropertyDescriptor(s, 'desc');
    if (d && (d.writable || d.set)) { try { s.desc = f(s.desc); } catch (e) { Dbg.err(e); } }
  },
  find(key) {
    const [who, name] = key.split('|');
    if (who === 'player') {
      if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) if (PLAYER_SKILLS[k] && PLAYER_SKILLS[k].name === name) return [who, PLAYER_SKILLS[k]];
      const C = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS.player;
      const s = C && (C.skills || []).find(x => x.name === name);
      return s ? [who, s] : null;
    }
    if (who.indexOf('role:') === 0) {
      const R = typeof EX_ROLES !== 'undefined' && EX_ROLES[who.slice(5)];
      return R && R.skill && R.skill.name === name ? [who, R.skill] : null;
    }
    const C = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[who];
    const s = C && (C.skills || []).find(x => x.name === name);
    return s ? [who, s] : null;
  },
  same(a, b) { const ka = Object.keys(a || {}), kb = Object.keys(b || {}); return ka.length === kb.length && ka.every(k => a[k] === b[k]); },
  apply() {
    let n = 0;
    for (const key in SK112.VS) {
      const hit = SK112.find(key); if (!hit) continue;
      const [who, s] = hit, vs = SK112.VS[key];
      if (s.sk112 === undefined) s.sk112 = s.vs ? Object.assign({}, s.vs) : null;   // 原本的數值
      if (!SK112.same(s.vs, vs)) s.vs = Object.assign({}, vs);
      SK112.fixDesc(who, s, t => SK112.rewrite(t, s.vs));
      n++;
    }
    for (const key in SK112.WARD) {
      const hit = SK112.find(key); if (!hit) continue;
      const [who, s] = hit;
      s.fx = s.fx || {};
      if (s.sk112w === undefined) s.sk112w = s.fx.ward ? Object.assign({}, s.fx.ward) : null;
      s.fx.ward = Object.assign({}, SK112.WARD[key]);
      SK112.fixDesc(who, s, t => SK112.rewriteWard(t, s.fx.ward));
      n++;
    }
    SK112.legacy();
    SK112.combo();
    // 戀人版的說明是 Desc75 套的時候記下來的，改了 DESC75_LOVE 要再套一次（DESC75 那一列已經改好，套完一樣）
    if (typeof Desc75 !== 'undefined' && Desc75.apply) { try { Desc75.apply(); } catch (e) { Dbg.err(e); } }
    return n;
  },
  // 沒列在表上、還寫著舊鍵的技能：spirit → 鬼魅和精怪、stone → 岩石和機關（數值照原本）
  conv(o) {
    if (!o || typeof o !== 'object') return false;
    let ch = false;
    for (const old in RACE112.LEGACY_VS) {
      if (o[old] == null || (old === 'stone' && o.machine != null)) continue;
      const v = o[old];
      if (old === 'spirit') delete o.spirit;
      for (const k of RACE112.LEGACY_VS[old]) if (o[k] == null) o[k] = v;
      ch = true;
    }
    return ch;
  },
  legacy() {
    const each = (who, s) => {
      if (!s || SK112.VS[who + '|' + s.name] || SK112.WARD[who + '|' + s.name]) return;   // 表上有寫的不再自動換
      if (s.vs && SK112.conv(s.vs)) { SK112.fixDesc(who, s, t => SK112.rewrite(t, s.vs)); SK112.missed.push(who + '|' + s.name); }
      if (s.fx && s.fx.ward && s.fx.ward.spirit != null) { SK112.conv(s.fx.ward); SK112.fixDesc(who, s, t => SK112.rewriteWard(t, s.fx.ward)); SK112.missed.push(who + '|' + s.name); }
    };
    if (typeof CHAR_SKILLS !== 'undefined') for (const id in CHAR_SKILLS) for (const s of (CHAR_SKILLS[id] && CHAR_SKILLS[id].skills) || []) each(id, s);
    if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) each('player', PLAYER_SKILLS[k]);
    if (typeof EX_ROLES !== 'undefined') for (const id in EX_ROLES) if (EX_ROLES[id]) each('role:' + id, EX_ROLES[id].skill);
  },
  combo() {
    if (typeof COMBO_SOLO !== 'undefined') for (const id in COMBO_SOLO) {
      const fx = COMBO_SOLO[id] && COMBO_SOLO[id][2]; if (!fx || !fx.vs) continue;
      const set = SK112.COMBO['solo:' + id];
      if (set) fx.vs = Object.assign({}, set); else SK112.conv(fx.vs);
    }
    if (typeof COMBO_PAIR !== 'undefined') for (const k in COMBO_PAIR) {
      const fx = COMBO_PAIR[k] && COMBO_PAIR[k][1]; if (!fx || !fx.vs) continue;
      const set = SK112.COMBO['pair:' + k] || SK112.COMBO['pair:' + k.split('+').reverse().join('+')];
      if (set) fx.vs = Object.assign({}, set); else SK112.conv(fx.vs);
    }
    if (typeof CMB71 !== 'undefined') for (const T of [CMB71.SOLO, CMB71.PAIR_FX, CMB71.PAIR_NEW]) for (const k in T || {}) {
      const fx = Array.isArray(T[k]) ? T[k][1] : T[k];
      if (fx && fx.vs) SK112.conv(fx.vs);
    }
  },
  missed: [],
};

// ---------- 其他用到種族的表 ----------
const Race112 = {
  tables() {
    // 名稱
    if (typeof TAG_NAME !== 'undefined') Object.assign(TAG_NAME, RACE112.NAME);
    if (typeof TAG_NAMES !== 'undefined') Object.assign(TAG_NAMES, { ghost: '鬼魅', sprite: '精怪', machine: '機關', stone: '岩石' });
    // 夥伴支線「打倒○○」：玄塵的符只對鬼魅有用
    if (typeof MQ27_TAG !== 'undefined') Object.assign(MQ27_TAG, { ghost: '鬼魅', sprite: '精怪', stone: '岩石', machine: '機關' });
    if (typeof MQ27_TASKS !== 'undefined') for (const id in MQ27_TASKS) for (const i in MQ27_TASKS[id]) {
      const t = MQ27_TASKS[id][i];
      if (t && t.tag === 'spirit') t.tag = 'ghost';
    }
    // 抗性：機關跟岩石一樣不容易定住；鬼魅（沒有肉身）、機關不會中毒（跟以前一樣）；
    // 精怪是成精的鳥獸草木，有血有肉，改成一半（以前跟鬼魅一起算完全不會中毒）
    if (typeof Res65 !== 'undefined') {
      if (Res65.STUN_TAG) Res65.STUN_TAG.machine = Res65.STUN_TAG.stone;
      if (Res65.POISON_TAG) { const P = Res65.POISON_TAG; P.ghost = P.spirit; P.sprite = RACE112.SPRITE_POISON; P.machine = P.stone; delete P.fire; }
    }
    // 妖物出手的樣子、聲音、技能圖示的配色
    if (typeof MFX39 !== 'undefined' && MFX39.tag) {
      Object.assign(MFX39.tag, { ghost: MFX39.tag.spirit, sprite: MFX39.tag.spirit, machine: MFX39.tag.stone, aquatic: MFX39.tag.beast });
      Race112.order(MFX39, 'tagOrder');
    }
    if (typeof MSKI49 !== 'undefined' && MSKI49.TAG) {
      Object.assign(MSKI49.TAG, { ghost: MSKI49.TAG.spirit, sprite: ['#9ad8a0', '#b8a0f0', '#ffffff'], machine: ['#c8a870', '#8a7a64', '#f4cc48'], aquatic: ['#6ac8f0', '#3a8ac8', '#e8f8ff'] });
      Race112.order(MSKI49, 'TAG_ORDER');
    }
    if (typeof VOICE41 !== 'undefined' && Array.isArray(VOICE41.tag) && !VOICE41.tag.some(x => x[0] === 'ghost')) {
      const T = VOICE41.tag, i = T.findIndex(x => x[0] === 'spirit');
      const add = [['machine', 'rumble'], ['ghost', 'wail'], ['sprite', 'wail'], ['aquatic', 'bark']];
      if (i >= 0) T.splice(i, 0, ...add); else T.push(...add);
    }
  },
  // 照舊表的順序，在 stone 後面插 machine、在 spirit 的位置放 ghost、sprite
  order(o, k) {
    const A = o[k]; if (!Array.isArray(A) || A.includes('ghost')) return;
    const out = [];
    for (const t of A) {
      if (t === 'spirit') out.push('ghost', 'sprite');
      else if (t === 'beast') out.push('aquatic', 'beast');
      else { out.push(t); if (t === 'stone') out.push('machine'); }
    }
    o[k] = out;
  },
};

(function () {
  try { RACE112.retag(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112race retag', e); }
  try { Race112.tables(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112race tables', e); }
  try { SK112.apply(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112race skills', e); }
  // 有些檔案等到 load 才補技能和妖物；SK97（10ms）、Desc75（20ms）之後再套一次
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(() => {
    try { RACE112.retag(); Race112.tables(); SK112.apply(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112race', e); }
  }, 60));
})();

;
// ===== [v113phase.js] 頭目變身：二周目起所有頭目有第二階段、司歲和蝕歲龍有三階段 =====
// ============================================================
//  v113：頭目變身階段（2026-12-16）
//  ・二周目起，所有頭目（一周目祕境頭目的加強版、二三周目新祕境的頭目、三周目隱藏王、最終主線的砂衛）
//    都有第二階段；司歲、蝕歲龍有三階段。一周目打的頭目維持一階段，比武不套用
//  ・生命掉到三成以下就變身（2026-12-16 使用者追加）：生命上限、攻擊 ×1.1（以上一階段為準，第三階段是原本的 1.21 倍），
//    生命回到新上限的七成；司歲、蝕歲龍第二階段再掉到三成時變第三階段，回到五成（PH113.CUT／HEAL）。
//    一下打穿門檻（甚至歸零）時，多出來的傷害被變身吃掉。PH113.REFILL = true 時改成「歸零才變身、生命補滿」
//    變身時身上的定身、中毒、蓄力、正在蓄的變身殺招都散掉；v72 的殺招照舊（歸零才變身的模式會一起散掉）
//  ・變身演出（瀏覽器才有，約 5 秒，點畫面跳過）：鏡頭拉近頭目、畫面下方打出頭目的一句話（v118 起不再冒對話氣泡）、爆氣加憤怒吼叫、血條像充值一樣亮著往上充、
//    鏡頭拉回、浮出「第二階段」；演出期間攔下 Explore.beat／later，戰鬥停住（畫面在 v113fx.js）
//  ・第二階段起身上一直散發鬥氣（每隻頭目各自的顏色和粒子，例如九霄鸞鳥全身燃起火焰）
//  ・第三階段（司歲、蝕歲龍）換一套造型：司歲每個型態各有一張圖（art-12 的 [v248sisui]），蝕歲龍改色、加上新的部件（FX113.form3，在 v113fx.js）
//  ・v121（2026-12-16 使用者追加）：三周目起（PH113.HARD），進第二階段時頭目身上凝起護體罡氣：
//    原本抵抗的屬性再少吃 5%、抗定身／中毒／弱化 +5%（P.rs，用在 v56elem 的 hitEnemy 和 Res65），一直到打完；
//    變身那一回合加上之後兩回合，受到的傷害 ×0.6（P.guard，在 PH113.pre；破甲、無視防禦的招式不算）。
//    頭目的防禦是用減法算的，三周目大多只有每一下的一到兩成，所以不直接加防禦值
//  ・每個新階段有一個新的殺招（MOVE113），用法跟 v72 的殺招一樣：蓄勢、照常出手、蓄滿停手、打出來；
//    做到破解的條件就被破解，之後兩回合受到的傷害 +10%。遊戲裡的文字只寫頭目在做什麼，不寫怎麼破解
//  ・殺招的方牌圖示（紫框金釘，跟 v74 的殺招方牌分開）放在圖鑑、出發前的頭目提示、戰鬥中的蓄勢提示
//  ・接點：v72boss.js 的 hitEnemy／enemyMain／memberDo 那一層直接呼叫 PH113（變身判定在最裡面幾層，外面的層看到的是變身後的生命）；
//    毒發（Res65.tick）、反傷類的飾品（v105 在敵人出手之後扣血）、萬一漏掉時的 Explore.win 也各補一層
//  ・亂數：戰鬥邏輯只用 Math.random（重播時是種子亂數）；畫面用固定的雜湊，不碰 Math.random
//  （載入順序：放在 v105gear 之後；Explore.win 的保險在 load 後 900ms 才包，在 v66 重播外面）
// ============================================================

const PH113 = {
  UP: 1.1,            // 每進一階段：生命上限、攻擊 ×1.1（以上一階段為準）
  // 2026-12-16 使用者追加：生命掉到三成以下變身，回到七成（第三階段回到五成）
  CUT: { 2: [0.3], 3: [0.3, 0.3] },    // 生命掉到上限的幾成時變身（照總階段數；第 i 個是第 i 階段結束的門檻）
  HEAL: { 2: [0.7], 3: [0.7, 0.5] },   // 變身後生命回到「新上限」的幾成（第 i 個是變成第 i+1 階段時）
  REFILL: false,      // true：改成歸零才變身、生命補滿（HEAL 不用）
  FIRST: 1,           // 變身之後，第幾次出手開始蓄新的殺招（0＝變身後第一次出手就開始）
  EVERY: 4,           // 殺招打出或被破解之後，隔幾次出手再蓄一次
  VULN: 1.1, VULN_N: 2,
  HARD: 3,            // v121：第幾周目起，第二階段多一層護體罡氣
  RES_UP: 0.05,       // 原本的抗性再加多少（屬性抵抗少吃 5%；抗定身、中毒、弱化 +5%）
  GUARD: 0.6, GUARD_N: 2,   // 護體：受到的傷害 ×0.6（破甲、無視防禦的不算），變身那一回合加上之後兩回合
  CINE: 3.4,          // 變身演出的時間軸長度（秒，v113fx 的時間軸照這個寫），演出期間戰鬥停住，點畫面可以跳過
  SLOW: 1.5,          // v118：演出放慢幾倍（實際播 CINE × SLOW 秒）
  THREE: { sisui: 1, shisuilong: 1 },
  fx: null,           // 正在播的變身演出 { b, n, t0, dur, r0, r1, line, q: 攔下來的下一步 }
  act: null,
  cyc() { return (typeof G !== 'undefined' && G && G.cycle) || 1; },
  now() { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); },
  // 這一場的頭目有沒有變身
  eligible(b, r) {
    if (!b || !b.boss || !r || r.arena || (b.d && b.d.arena)) return false;
    return PH113.cyc() >= 2 || !!PH113.THREE[b.id];
  },
  st(b, r) {
    if (b && b.ph113) return b.ph113;
    if (!PH113.eligible(b, r)) return null;
    return (b.ph113 = { n: 1, max: PH113.THREE[b.id] ? 3 : 2, cd: 0, cur: null, vuln: 0, dot: null, imm0: 0 });
  },
  can(b, r) { const P = PH113.st(b, r); return !!(P && P.n < P.max); },
  cut(b) { const P = b.ph113; return PH113.REFILL ? 0 : ((PH113.CUT[P.max] || [])[P.n - 1] || 0); },
  healTo(b) { const P = b.ph113; return PH113.REFILL ? 1 : ((PH113.HEAL[P.max] || [])[P.n - 1] || 0.7); },
  // 這一下之後該不該變身
  need(b, r) { const P = PH113.st(b, r); return !!(P && P.n < P.max && b.hp <= b.hpMax * PH113.cut(b)); },
  move(b) { const P = b && b.ph113; if (!P || P.n < 2) return null; const L = MOVE113[b.id]; return L ? L[P.n - 2] || null : null; },
  rec(id) { return typeof Bestiary !== 'undefined' && Bestiary.rec && typeof G !== 'undefined' && G ? Bestiary.rec(id) : null; },
  log(t, c) { Explore.log(t, c); },
  // 演出進行到時間軸的第幾秒（已經照 SLOW 放慢）
  el(F) { return (PH113.now() - F.t0) / 1000 / PH113.SLOW; },
  // 憤怒吼叫（audio-03 的 v118roar 段；靜音、無頭不出聲）
  roar(b, dl) { try { if (!Explore.headless && typeof Roar118 !== 'undefined') Roar118.play(b, dl || 0); } catch (e) { Dbg.err(e); } },
  snd(name) { try { if (!Explore.headless && typeof Sfx !== 'undefined' && Sfx.play) Sfx.play(name); } catch (e) { Dbg.err(e); } },

  // ---------- 變身 ----------
  shift(b, r) {
    if (!b || !r || r.over || r.battle !== b || !PH113.need(b, r)) return false;
    const P = b.ph113, T = PH113.cut(b), HL = PH113.healTo(b), old = b.hpMax;
    // 正在蓄的變身殺招散掉；v72 的殺招只有在歸零才變身的模式下散掉
    if (PH113.REFILL && b.k72 && b.k72.cur && typeof KILL72 !== 'undefined') KILL72.end(b);
    if (P.cur) PH113.end(b, true);
    P.n++;
    b.hpMax = Math.round(old * PH113.UP);
    b.hp = Math.max(1, Math.round(b.hpMax * HL));   // 一下打穿門檻（甚至歸零）也一樣回到這裡
    b.atk *= PH113.UP;
    b.charging = false; b.stun = false; b.stunTried = false; b.weak = undefined;
    if (b.stunImm === Infinity) b.stunImm = 0;   // 剛被定住、還沒停手就變身：那次定身沒了，不留冷卻（跟 KILL72.tryStart 一樣）
    b.psn65 = null; b.wk65 = null; b.dot69 = null;
    b.saidLow = b.saidHurt = false;
    P.cd = PH113.FIRST; P.vuln = 0;
    const D = PH113D[b.id] || PH113D._default, ph = P.n, A = (D.ph && D.ph[ph - 2]) || {};
    if (ph === 2 && PH113.cyc() >= PH113.HARD) { P.rs = PH113.RES_UP; P.guard = (b.round || 1) + PH113.GUARD_N; }
    const rc = PH113.rec(b.id); if (rc) rc.ph113 = Math.max(rc.ph113 || 1, ph);
    Explore.shake = Math.max(Explore.shake || 0, 0.9);
    if (Explore.emit) Explore.emit('charge', {});
    PH113.log(`【變身】${b.name}${A.tf || '的氣息突然變了，又站了起來'}！`, 'boss');
    const nar = !!(A.line && A.line[0] === '（');   // 括號裡的是旁白，不是台詞
    if (A.line) PH113.log(nar ? `${b.name}${A.line.slice(1, -1).replace(/^牠/, '')}。` : `${b.name}：「${A.line}」`, nar ? 'boss' : 'talk');
    PH113.log(`${b.name}爆出一股鬥氣，生命回到了${PH113.REFILL ? '全滿' : '零一二三四五六七八九十'[Math.round(HL * 10)] + '成'}，進入第${'一二三四'[ph - 1]}階段，出手也更重了。`, 'boss');
    if (ph === 2 && P.guard) PH113.log(`${b.name}周身凝起一層護體罡氣，接下來兩回合防禦大幅提高，抗性也比之前更強。`, 'boss');
    if (!Explore.headless && typeof document !== 'undefined' && !(Explore.sync && Explore.sync(r))) PH113.cine(b, ph, Math.min(T, 1) * old / b.hpMax, HL, nar ? '' : A.line);
    else if (!Explore.headless && typeof document !== 'undefined') { PH113.snd('boss_in'); PH113.roar(b); }
    return true;
  },
  // 演出：開始、結束（攔下來的下一步放出去）；點畫面跳過
  cine(b, n, r0, r1, line) {
    if (PH113.fx) PH113.release();
    const F = PH113.fx = { b, n, t0: PH113.now(), dur: PH113.CINE, r0: Math.max(0, r0), r1, line, q: [] };
    // 台詞只在畫面下方打字幕（v113fx 的 cineFx），不再冒對話氣泡
    const k = PH113.SLOW * 1000, burst = (typeof FX113 !== 'undefined' && FX113.BURST) || 1.15;
    PH113.snd('enemy_charge');
    // 光往身上聚的時候先低吼，爆氣那一下吼出來
    setTimeout(() => { if (PH113.fx === F) PH113.roar(b); }, Math.max(0, burst * k - 380));
    setTimeout(() => { if (PH113.fx === F) PH113.snd('boss_in'); }, burst * k);
    F.timer = setTimeout(() => { if (PH113.fx === F) PH113.release(); }, PH113.CINE * k);
    if (!PH113._skip && typeof window !== 'undefined' && window.addEventListener) {
      PH113._skip = true;
      window.addEventListener('pointerdown', (e) => { const F2 = PH113.fx; if (F2 && e && e.target && e.target.tagName === 'CANVAS' && PH113.now() - F2.t0 > 250) PH113.release(); }, true);
    }
  },
  release() {
    const F = PH113.fx; if (!F) return;
    PH113.fx = null;
    if (F.timer) clearTimeout(F.timer);
    for (const x of F.q) { try { x.f.call(Explore, x.fn, 0); } catch (e) { if (typeof console !== 'undefined') console.warn('v113 release', e); } }
    try { Explore.render(); } catch (e) { Dbg.err(e); }
    return true;
  },

  // ---------- 殺招 ----------
  start(b, r, m) {
    const P = b.ph113;
    P.cur = { left: m.rounds || 2, held: 0, dealt: 0, mag: 0, magDmg: 0, phys: 0, aoe: 0, lastAct: null };
    P.imm0 = Number.isFinite(b.stunImm) ? b.stunImm : 0; b.stunImm = 9999;
    b.charging = false; b.stun = false; b.sk42plan = null;
    const rc = PH113.rec(b.id); if (rc) { rc.ph113k = rc.ph113k || {}; rc.ph113k[P.n] = 1; }
    Explore.shake = Math.max(Explore.shake || 0, 0.5);
    Explore.mon(b.id, 'charge'); if (Explore.emit) Explore.emit('charge', {});
    PH113.log(`【殺招】${b.name}開始蓄勢，準備使出「${m.name}」！${m.look}`, 'boss');
  },
  end(b, quiet) {
    const P = b.ph113; if (!P) return;
    P.cur = null; b.stunImm = P.imm0 || 0; b.charging = false; P.cd = PH113.EVERY;
  },
  broke(b, r, m, quiet) {
    const P = b.ph113;
    if (!quiet) PH113.log(`殺招「${m.name}」被破解了！${b.name}亂了陣腳，露出了破綻。`, 'good');
    P.vuln = b.round + PH113.VULN_N;
    const rc = PH113.rec(b.id); if (rc) { rc.ph113b = rc.ph113b || {}; rc.ph113b[P.n] = 1; }
    PH113.end(b);
    if (!quiet && typeof PXFX148 !== 'undefined' && PXFX148.broke) PXFX148.broke(b);
    if (Explore.emit) Explore.emit('stun', {});
  },
  check(b, r) {
    const P = b && b.ph113, c = P && P.cur, m = PH113.move(b);
    if (!c || !m || !(b.hp > 0)) return;
    const K = KIND113[m.kind];
    if (K && K.check && K.check(b, r, c, m)) PH113.broke(b, r, m);
  },
  // v121：護體罡氣過了兩回合就散掉
  unguard(b) {
    const P = b && b.ph113;
    if (!P || !P.guard || !(b.round > P.guard)) return;
    P.guard = 0;
    PH113.log(`${b.name}身上的護體罡氣散了。`, 'good');
  },
  // 打中頭目之前：回傳倍率（-1 沒打到）
  pre(b, r, o, id) {
    const P = PH113.st(b, r); if (!P) return 1;
    let k = 1;
    if (P.vuln && b.round <= P.vuln) k *= PH113.VULN;
    if (P.guard) { PH113.unguard(b); if (P.guard && !(b.broken || (o && (o.broken || o.pierce)))) k *= PH113.GUARD; }
    const c = P.cur, m = c && PH113.move(b), K = m && KIND113[m.kind];
    if (K && K.pre) k *= K.pre(b, r, c, m, o || {});
    return k;
  },
  post(b, r, dmg, o, id) {
    const P = b && b.ph113, c = P && P.cur;
    if (!c || !(dmg > 0)) return;
    o = o || {};
    const mag = !!(o.mag || o.qi);
    c.dealt += dmg;
    if (mag) { c.mag++; c.magDmg += dmg; } else c.phys += dmg;
    const A = typeof KILL72 !== 'undefined' ? KILL72.act : null;
    if (A && A.aoe && c.lastAct !== A) { c.lastAct = A; c.aoe++; }
    if (b.hp > 0) PH113.check(b, r);
  },
  // 頭目的回合（v72 的 enemyMain 那一層先問這裡）：undefined＝照舊，true／false＝這一手做完了（是不是重擊）
  turn(b, r) {
    const P = PH113.st(b, r);
    if (P && P.guard) PH113.unguard(b);
    if (!P || P.n < 2 || r.over || !(b.hp > 0)) return undefined;
    if (b.k72 && b.k72.cur) return undefined;   // v72 的殺招正在蓄
    const m = PH113.move(b); if (!m) return undefined;
    if (!P.cur) {
      if (b.charging || b.stun) return undefined;   // 平常的重擊還沒打出、被定住的這一手照舊
      if (P.cd > 0) { P.cd--; return undefined; }
      PH113.start(b, r, m);
    }
    PH113.check(b, r);
    const c = P.cur; if (!c) return undefined;
    b.stun = false; b.charging = false;
    if (c.left > 0) {
      c.left--; c.held++;
      PH113.log(c.left ? `${b.name}還在蓄勢，再蓄 ${c.left} 次就要使出「${m.name}」！` : `${b.name}的「${m.name}」蓄滿了，下一次出手就會打出來！`, 'boss');
      if (!c.left) { b.charging = true; b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b); return false; }
      b.hit56 = [];
      const n = b.mech === 'double' ? 2 : 1;
      for (let i = 0; i < n && r.pool > 0 && b.hp > 0; i++) Explore.enemyHit(false, n > 1 ? 0.7 : 1, i);
      b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b);
      return false;
    }
    PH113.end(b);
    Explore.shake = Math.max(Explore.shake || 0, 0.7);
    const K = KIND113[m.kind];
    if (typeof PXFX148 !== 'undefined' && PXFX148.fire) PXFX148.fire(b, m, K && K.pick ? K.pick(r) : null);   // 只打一個人的：畫面對準那個人
    try { if (K && K.release) K.release(b, r, c, m); }
    finally { b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b); }
    return true;
  },
  // 頭目對隊伍出手（借 v72 的寫法）
  strike(b, o) {
    if (typeof KILL72 !== 'undefined' && KILL72.strike) return KILL72.strike(b, o);
    const s0 = b.sk42; b.sk42 = { name: o.name, aoe: !!o.aoe, verb: o.verb || `使出殺招「${o.name}」`, mul: o.mul, target: o.target || null };
    try { return Explore.enemyHit(true, 1, 0); } finally { b.sk42 = s0; }
  },
  alive(r) { return typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party.slice(); },
  heal(b, k) {
    if (!(b.hp > 0)) return 0;   // v200：殺招打出去時被護體反擊打倒了，就不再補血（跟偃甲巨像一樣）
    const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * k));
    if (n > 0) { b.hp += n; Explore.floatEnemy('+' + n, '#60ff80'); }
    return Math.max(0, n);
  },
  seal(b, ids, n) {
    b.mst = b.mst || {};
    const got = [];
    for (const t of ids) { const r = Explore.run; if (r && r.down && r.down[t]) continue; const s = b.mst[t] = b.mst[t] || {}; s.seal = Math.max(s.seal || 0, n); got.push(State.name(t)); }
    return got;
  },
};

// ---------- 殺招的種類（同一類的名字、樣子各頭目不同） ----------
// check：破解了沒｜pre：蓄勢時打中頭目的倍率｜release：打出來｜want：自動戰鬥蓄勢時優先用的招式
const KIND113 = {
  // 群體重擊，之後幾回合持續掉血
  blast: {
    check: (b, r, c) => c.dealt >= b.hpMax * 0.2,
    release(b, r, c, m) {
      PH113.strike(b, { name: m.name, aoe: true, mul: m.mul || 0.95 });
      b.ph113.dot = { n: 3, k: 0.03 * (b.sk117 || 1), text: m.dot || '傷口', col: m.col || '#ff8040' };   // b.sk117：BOSS117.SK 的招式傷害倍率
    },
    want: (s) => (s.type === 'atk' || s.type === 'mag') && Math.max(s.mul || 0, s.converge || 0) >= 1.6,   // 補血的招式也有 mul，不能只看倍率
  },
  // 刺向攻擊最高的人，護體擋不住，被刺中的人放不出招式
  pierce: {
    check: (b, r, c) => c.mag >= 3,
    pick(r) { return PH113.alive(r).slice().sort((x, y) => (Explore.atk(y) || 0) - (Explore.atk(x) || 0))[0] || null; },
    release(b, r, c, m) {
      const t = KIND113.pierce.pick(r); if (!t) return;
      PH113.strike(b, { name: m.name, aoe: false, mul: m.mul || 2.2, target: t, noGuard: true });
      if (r.pool > 0) { const got = PH113.seal(b, [t], 2); if (got.length) PH113.log(`${got.join('、')}的經脈被封住，放不出招式！`, 'hurt'); }
    },
    want: (s) => s.type === 'mag' || !!s.qi,
  },
  // 打出來時連打好幾下；那時候有人在防禦或護體，只打得出兩下
  storm: {
    release(b, r, c, m) {
      const ok = !!b.guard || Object.keys(b.defend || {}).length > 0;
      const n = ok ? 2 : (m.hits || 5);
      if (ok) PH113.log(`${b.name}的「${m.name}」被擋下了大半，只打出了兩下。`, 'good');
      else PH113.log(`【殺招】「${m.name}」！`, 'boss');
      for (let i = 0; i < n && r.pool > 0 && b.hp > 0; i++) PH113.strike(b, { name: m.name, verb: i ? (m.verb2 || '又打了一下') : (m.verb || `使出殺招「${m.name}」`), aoe: false, mul: m.mul || 0.5 });
      if (ok) PH113.broke(b, r, m, true);
    },
  },
  // 蓄勢時護住全身（傷害減半），打出來時打向全隊並補一些生命
  ward: {
    pre: () => 0.5,
    check: (b, r, c) => c.aoe >= 2,
    release(b, r, c, m) {
      PH113.strike(b, { name: m.name, aoe: true, mul: m.mul || 0.85 });
      const n = PH113.heal(b, 0.1);
      if (n) PH113.log(`${b.name}趁勢回復了生命（+${n}）。`, 'boss');
    },
    want: (s) => !!s.aoe,
  },
  // 群體攻擊，吸走生氣補自己
  drain: {
    check: (b, r, c) => c.phys >= b.hpMax * 0.15,
    release(b, r, c, m) {
      PH113.strike(b, { name: m.name, aoe: true, mul: m.mul || 0.8 });
      const n = PH113.heal(b, 0.08);
      if (n) PH113.log(`${b.name}把吸來的生命力吞了下去（生命 +${n}）。`, 'boss');
    },
    want: (s) => s.type === 'atk' && !s.qi && (s.mul || 0) > 0,
  },
  // 群體攻擊，再封住兩個人的招式
  curse: {
    check: (b, r, c) => c.magDmg >= b.hpMax * 0.12,
    release(b, r, c, m) {
      PH113.strike(b, { name: m.name, aoe: true, mul: m.mul || 0.7 });
      if (!(r.pool > 0)) return;
      const up = PH113.alive(r).slice();
      for (let i = up.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [up[i], up[j]] = [up[j], up[i]]; }   // Fisher–Yates
      const got = PH113.seal(b, up.slice(0, 2), 2);
      if (got.length) PH113.log(`${got.join('、')}被纏住了，一時放不出招式！`, 'hurt');
    },
    want: (s) => s.type === 'mag' || !!s.qi,
  },
};

// ---------- 每隻頭目各階段的殺招 ----------
// look：開始蓄勢時看得到的樣子｜desc：圖鑑上的描述（不寫破解方法）｜icon：[圖形, 配色]｜dot：持續傷害寫成什麼
const MOVE113 = {
  lavagolem: [{ name: '熔岩怒濤', kind: 'blast', look: '腳下的地面越來越燙，岩漿從裂縫裡冒了出來。', desc: '岩漿從地底湧出來，淹向全隊，沾到的人之後還會被燒好幾回合。', dot: '岩漿還黏在身上', col: '#ff8040', icon: ['volcano', 'ember'] }],
  zombieking: [{ name: '屍王號令', kind: 'drain', look: '頭上的王冠發出綠光，屍氣一圈一圈往外擴散。', desc: '屍氣漫過全隊，吸走大家的生命力，補到自己身上。', icon: ['crown', ['#9ad08a', '#2e5a28', '#f4cc48']] }],
  blackfox: [{ name: '玄尾狐火', kind: 'curse', look: '九條尾巴各點起一團紫火，在身邊圍成了一圈。', desc: '狐火燒向全隊，被燒到的人有一陣子放不出招式。', icon: ['m_ninefire', 'shade'] }],
  colossus: [{ name: '千機連弩', kind: 'storm', hits: 6, mul: 0.45, verb: '胸口射出一排弩箭', verb2: '又射出一排弩箭', look: '胸口的機關打開，露出一整排弩箭。', desc: '一口氣射出好幾排弩箭，打在隊伍各處。', icon: ['m_mechvolley', 'brass'] }],
  swordsoul: [{ name: '萬劍誅心', kind: 'pierce', look: '斷劍在它身後排成一圈，劍尖都對準了同一個人。', desc: '所有斷劍一起刺向最能打的那個人，護體也擋不住，被刺中的人有一陣子放不出招式。', icon: ['m_myriadswords', 'steel'] }],
  skywolf: [{ name: '天狼嘯月', kind: 'storm', hits: 5, mul: 0.5, verb: '踩著星光撲了上來', verb2: '又撲咬了一口', look: '仰頭長嚎，星光聚到了爪子上。', desc: '踩著星光在隊伍裡來回撲咬好幾下。', icon: ['m_starhowl', 'moon'] }],
  halberdsoul: [{ name: '方天裂地', kind: 'blast', look: '畫戟拖在地上，劃出一道燒得通紅的弧線。', desc: '一戟劈開地面，裂縫裡的戰火燒向全隊，之後還會燒好幾回合。', dot: '戰火還在身上燒著', col: '#ff6040', icon: ['m_skyhalberd', 'blood'] }],
  xiadragon: [{ name: '霞光覆海', kind: 'ward', rounds: 3, look: '霞光化成一層水幕，把全身包了起來。', desc: '水幕包住全身，打上去的力道會被吃掉一大半；蓄滿之後掀起大浪打向全隊，自己也補回一些生命。', icon: ['m_xiawave', 'water'] }],
  yandemon: [{ name: '心魔劍獄', kind: 'pierce', look: '黑色的劍氣在它身後排成一圈。', desc: '黑色劍氣刺向最能打的那個人，護體也擋不住，被刺中的人有一陣子放不出招式。', icon: ['m_demonswords', 'shade'] }],
  guiao: [{ name: '玄甲歸墟', kind: 'ward', rounds: 3, look: '縮進殼裡，殼上的紋路一條一條亮了起來。', desc: '縮進殼裡，打上去的力道會被吃掉一大半；紋路全亮之後撞向全隊，自己也補回一些生命。', icon: ['m_turtleshell', 'deep'] }],
  qianhui: [{ name: '千悔纏心', kind: 'curse', look: '一張張哭泣的臉繞著它轉，越轉越快。', desc: '把後悔的念頭塞進全隊心裡，被纏上的人有一陣子放不出招式。', icon: ['m_regretspike', 'shade'] }],
  emberwyrm: [{ name: '燼心焚城', kind: 'blast', look: '胸口的熔核越來越亮，熱得四周的景物看起來都在晃。', desc: '熔核炸開，火浪掃過全隊，之後還會燒好幾回合。', dot: '火還在身上燒著', col: '#ff7030', icon: ['m_dragonbreath', 'ember'] }],
  ferrylord: [{ name: '冥河引渡', kind: 'drain', look: '船槳在地上一攪，黑色的河水就漫了上來，淹過大家的腳背。', desc: '冥河的水漫過全隊，吸走大家的生命力，補到自己身上。', icon: ['m_styxwave', 'ghost'] }],
  frostfox: [{ name: '霜華千枝', kind: 'storm', hits: 6, mul: 0.42, verb: '射出一陣冰晶', verb2: '又射出一陣冰晶', look: '枝頭的冰晶全部豎了起來，對準了你們。', desc: '冰晶像下雨一樣射下來，打在隊伍各處。', icon: ['m_icefeather', 'ice'] }],
  tianshu: [{ name: '天樞轉輪', kind: 'ward', rounds: 3, look: '星盤繞著它飛快轉動，擋在身前。', desc: '星盤繞著身體轉，打上去的力道會被吃掉一大半；轉滿之後放出雷光打向全隊，自己也會修好一些。', icon: ['gear', 'thunder'] }],
  skyblade: [{ name: '天劍斷空', kind: 'pierce', look: '劍光越來越亮，劍尖慢慢轉過去，指向了其中一個人。', desc: '一劍斬向最能打的那個人，護體也擋不住，被斬中的人有一陣子放不出招式。', icon: ['m_relicsword', 'gold'] }],
  meteorhound: [{ name: '隕星連墜', kind: 'storm', hits: 5, mul: 0.5, verb: '召來一顆流星', verb2: '又召來一顆流星', look: '天上亮起了好幾顆流星，一顆接一顆往這裡落下來。', desc: '流星接連砸下來，打在隊伍各處。', icon: ['m_starfall', 'star'] }],
  wargeneral: [{ name: '鬼將點兵', kind: 'blast', look: '戰鼓越敲越急，陰兵在它身後列好了陣。', desc: '陰兵一起衝過來撞向全隊，被撞到的人之後好幾回合都會被鬼氣纏著。', dot: '鬼氣纏在身上', col: '#c060ff', icon: ['m_ghostcharge', 'blood'] }],
  luanbird: [{ name: '鸞火焚天', kind: 'blast', look: '火焰在翅膀上越聚越多，整片天都被映紅了。', desc: '張開火翼掃過全隊，被燒到的人之後還會燒好幾回合。', dot: '鸞火還在身上燒著', col: '#ffa030', icon: ['m_fireplume', 'ember'] }],
  deepwhale: [{ name: '沉淵怒潮', kind: 'drain', look: '張開大口，把四周的海水往肚子裡吸。', desc: '把全隊捲進漩渦，吸走大家的生命力，補到自己身上。', icon: ['m_pressure', 'deep'] }],
  wuxiang: [{ name: '無相鏡獄', kind: 'curse', look: '四周升起一面面鏡子，把你們團團圍住。', desc: '鏡光照向全隊，被照到的人有一陣子放不出招式。', icon: ['mirror', 'ice'] }],
  bellsoul: [{ name: '雷霆萬鈞', kind: 'blast', look: '雷雲在頭頂越積越厚，雷聲一聲比一聲近。', desc: '落雷劈向全隊，被劈中的人之後幾回合身上還會一直發麻作痛。', dot: '雷勁還在身上竄', col: '#fff080', icon: ['m_thunderdrums', 'thunder'] }],
  shazuo: [{ name: '昨日重現', kind: 'ward', rounds: 3, look: '砂一層一層堆回身上，把剛才的傷都蓋住了。', desc: '砂堆滿全身，打上去的力道會被吃掉一大半；堆滿之後整座砂身壓向全隊，自己也補回一些生命。', icon: ['m_sandwhirl', 'sand'] }],
  shaci: [{ name: '此刻凝滯', kind: 'curse', look: '半空中的砂粒排成一圈，圈子越收越小。', desc: '把全隊定在這一刻，被定住的人有一陣子放不出招式。', icon: ['hourglass', 'sand'] }],
  shalai: [{ name: '來日無多', kind: 'storm', hits: 6, mul: 0.45, verb: '刺出一根砂刺', verb2: '又刺出一根砂刺', look: '砂丘上的砂刺越長越高，尖端都對著你們。', desc: '砂刺接連刺出，打在隊伍各處。', icon: ['m_sandthorn', 'sand'] }],
  sisui: [
    { name: '歲簿勾銷', kind: 'pierce', look: '歲簿上浮出一個名字，筆尖朝那個名字落了下去。', desc: '在歲簿上勾掉最能打的那個人的名字，這一筆連護體也擋不住，被勾到的人有一陣子放不出招式。', icon: ['book', 'gold'] },
    { name: '光陰倒懸', kind: 'blast', mul: 1.05, look: '四周的時光倒著流，連影子都往回走。', desc: '把全隊捲進倒流的時光，之後幾回合身上的傷還會一直裂開。', dot: '傷口在時光倒流裡一直裂開', col: '#a0f0ff', icon: ['loop', ['#a0f0ff', '#4a3a8a', '#ffffff']] },
  ],
  shisuilong: [
    { name: '吞年', kind: 'drain', look: '張開大口，把四周的時光往肚子裡吸。', desc: '吞掉全隊的一段時光，吸走大家的生命力，補到自己身上。', icon: ['m_dayeater', ['#ffd068', '#5a2a88', '#fff8e0']] },
    { name: '蝕盡萬古', kind: 'blast', mul: 1.05, look: '身後的那輪黑日越來越大，四周的光慢慢被它吃掉。', desc: '黑日炸開，光陰的碎片砸向全隊，之後幾回合身上還會一直發痛。', dot: '黑日的餘燼還在身上燒著', col: '#ff5030', icon: ['m_eclipse', ['#ff5030', '#200818', '#ffd0a0']] },
  ],
};

// ---------- 變身的樣子：log 裡的描述、台詞、鬥氣 ----------
// ph[0]＝第二階段、ph[1]＝第三階段｜tf：變身時的樣子（接在名字後面）｜line：台詞｜aura：鬥氣 { k: 粒子種類, c: [主色, 暗色, 亮色] }
const PH113D = {
  _default: { ph: [{ tf: '的氣息突然變了，又站了起來', aura: { k: ['mist', 'spark'], c: ['#e0c0ff', '#6040a0', '#ffffff'] } }] },
  lavagolem: { ph: [{ tf: '身上的岩殼一塊塊裂開，底下的岩漿翻滾著湧了出來', line: '殼裂了？……好。裡面的比外面燙。', aura: { k: ['flame', 'ember'], c: ['#ff7a30', '#c02810', '#ffe080'] } }] },
  zombieking: { ph: [{ tf: '頭上的王冠裂開，綠色的屍氣從盔甲的縫裡衝了出來', line: '甲裂了不要緊。本將軍還站著，北疆就還在！', aura: { k: ['wisp', 'mist', 'ring'], c: ['#7ae858', '#2a6824', '#e4ffb8'] } }] },
  blackfox: { ph: [{ tf: '九條尾巴同時點起紫色的狐火，身形拉長了一截', line: '好，好得很。已經很多年沒有人能逼本座動真格的了。', aura: { k: ['wisp', 'flame'], c: ['#b070ff', '#5a2a98', '#f0d8ff'] } }] },
  colossus: { ph: [{ tf: '胸口的銅板彈開，裡面的機關轉得飛快，白煙一直往外噴', line: '損毀過半。解除……全部禁制。', aura: { k: ['steam', 'spark', 'ring'], c: ['#f2ece0', '#c88c38', '#fff4b8'] } }] },
  swordsoul: { ph: [{ tf: '散落一地的斷劍飛了起來，一把一把插在它身後', line: '劍斷了，劍意還在。再來！', aura: { k: ['blade', 'spark'], c: ['#b8e4ff', '#587cb0', '#ffffff'] } }] },
  skywolf: { ph: [{ tf: '身上的毛全都豎了起來，亮著星光，兩隻眼睛像寒星一樣發亮', line: '嗷嗚——！', aura: { k: ['spark', 'wisp', 'flame'], c: ['#98c4ff', '#4252a8', '#ffffff'] } }] },
  halberdsoul: { ph: [{ tf: '身上的戰甲燃起暗紅色的戰火，畫戟上的紅纓整條燒了起來', line: '好！痛快！好久沒有人陪吾這樣打一場了！吾還站著，再來！', aura: { k: ['flame', 'ember'], c: ['#ff5030', '#801810', '#ffd080'] } }] },
  xiadragon: { ph: [{ tf: '鱗片亮起七彩霞光，海水捲上來繞著牠轉', line: '不退了。就算淹了整座島，本王也要把汝等沖下去！', aura: { k: ['bubble', 'mist', 'spark'], c: ['#ff98c8', '#3894cc', '#fff4ff'] } }] },
  yandemon: { ph: [{ tf: '背後竄出黑色的劍氣，一道一道排成了劍獄', line: '沒想到{你}心裡的劍，比我想的還硬。也好，那我就親手把它折斷。', aura: { k: ['blade', 'flame'], c: ['#ff3858', '#480c20', '#ffd0d8'] } }] },
  guiao: { ph: [{ tf: '殼上的古紋亮了起來，四周的海水開始倒著流', line: '嗚——嗡——！', aura: { k: ['bubble', 'ring', 'mist'], c: ['#5cb4ff', '#184080', '#dcffff'] } }] },
  qianhui: { ph: [{ tf: '身邊浮出一張又一張的臉，有的在哭，有的在笑', line: '好痛……挨了這一下，吾又要後悔幾百年。汝等也都來嚐一嚐。', aura: { k: ['wisp', 'mist', 'spark'], c: ['#c888ff', '#44206a', '#ffffff'] } }] },
  emberwyrm: { ph: [{ tf: '胸口的熔核整個亮了起來，岩漿順著鱗片往下流', line: '吼——！！', aura: { k: ['flame', 'ember'], c: ['#ff6020', '#901008', '#ffe060'] } }] },
  ferrylord: { ph: [{ tf: '斗笠底下冒出青色的鬼火，冥河水從船底漫了出來', line: '老朽撐了幾千年的船，頭一回有人上了船還不肯坐下。……坐吧，這一趟不收錢。', aura: { k: ['wisp', 'mist', 'ring'], c: ['#68ffd0', '#1c5a56', '#e8fff8'] } }] },
  frostfox: { ph: [{ tf: '她睜開眼睛，眼裡亮起青白色的光，枝條上的冰稜一根根長長，四周下起了大雪', line: '竟敢折本宮的枝！都別走了，全留下來陪本宮看雪。', aura: { k: ['frost', 'snow', 'spark'], c: ['#9ce8ff', '#3a78c8', '#ffffff'] } }] },
  tianshu: { ph: [{ tf: '身邊的星盤越轉越快，雷光在齒輪之間亂竄', line: '推演有誤……重新推演。這一次不會再錯。', aura: { k: ['bolt', 'ring', 'spark'], c: ['#88d0ff', '#3858a8', '#fff4b8'] } }] },
  skyblade: { ph: [{ tf: '劍身上的鏽一片片剝落，露出底下雪亮的劍光', line: '吾這一劍，已經等很久了。', aura: { k: ['blade', 'spark', 'ring'], c: ['#ffe888', '#b88428', '#ffffff'] } }] },
  meteorhound: { ph: [{ tf: '身後拖出一條長長的火尾，每走一步就落下一串火星', line: '嗷——嗚嗚——！', aura: { k: ['flame', 'ember', 'spark'], c: ['#ffb840', '#7a2898', '#fff6c8'] } }] },
  wargeneral: { ph: [{ tf: '四面八方響起戰鼓聲，鬼火從盔甲的縫裡燒了出來', line: '旗還沒倒！旗在，陣就在！弟兄們，跟本將再衝一次！', aura: { k: ['flame', 'ember', 'mist'], c: ['#ff4030', '#501010', '#ffb880'] } }] },
  luanbird: { ph: [{ tf: '全身的羽毛一根接一根燒了起來，翅膀一張，整隻都變成了一團火', line: '（牠的叫聲忽然拔高，整片晚霞跟著燒了起來）', aura: { k: ['flame', 'ember', 'flame'], c: ['#ffa030', '#e03010', '#fff8c0'] } }] },
  deepwhale: { ph: [{ tf: '背上的噴口噴出一道道水柱，四周的水越壓越重', line: '嗚————嗡！', aura: { k: ['bubble', 'ring', 'mist'], c: ['#4898e8', '#142c58', '#d0f4ff'] } }] },
  wuxiang: { ph: [{ tf: '身上的鏡面一塊塊翻轉，照出好幾個不一樣的你們', line: '汝等看到的吾，是哪一個？……都不是。', aura: { k: ['shard', 'ring', 'spark'], c: ['#d8ecff', '#6a78c4', '#ffffff'] } }] },
  bellsoul: { ph: [{ tf: '頭頂的雷雲壓得更低，雷光順著身體不停往下竄', line: '（牠退到門口，用整個身子擋住那扇門，背上的雷鼓一面接一面自己響了起來）', aura: { k: ['bolt', 'spark', 'ring'], c: ['#ffec68', '#5070ff', '#ffffff'] } }] },
  shazuo: { ph: [{ tf: '身上的砂一層層剝落，又一層層堆回去，好像把剛才挨的每一下都重演了一遍', line: '昨日之傷，本衛記得一清二楚。同樣的一下，本衛不會再挨第二次。', aura: { k: ['rewind', 'sand', 'spark'], c: ['#f4c450', '#c83e22', '#fff6d0'] } }] },
  shaci: { ph: [{ tf: '四周的砂粒停在半空，連風都不動了', line: '停下。此刻，不准走。', aura: { k: ['stasis', 'spark'], c: ['#8cd4ff', '#3a5e98', '#fff4c4'] } }] },
  shalai: { ph: [{ tf: '腳下的砂丘不停往上長，長出一根根砂刺', line: '來日方長……可惜，汝等沒有來日了。', aura: { k: ['mirage', 'sand', 'spark'], c: ['#ffe078', '#b87a28', '#ffffff'] } }] },
  sisui: { ph: [
    { tf: '腰間的歲簿散了開來，一頁一頁飛到身邊繞著轉', line: '汝等妨礙當值，都妨礙到這個地步了，本靈只好認真了。', aura: { k: ['ring'], c: ['#ffe070', '#a87428', '#fffce8'] } },
    { tf: '杖頭的更漏燈碎了，身上的砂倒著往上流，整個形體換了樣子', line: '那就不照規矩了。這一次是本靈自己要攔汝等。', aura: { k: ['ring'], c: ['#7ff0ff', '#483498', '#ffffff'] } },
  ] },
  shisuilong: { ph: [
    { tf: '盤著的身體一圈圈收緊，背後碎掉的沙漏流出金色的砂', line: '（牠打了一個嗝，吐出半張春聯，看了看，又把它吃了回去）', aura: { k: ['sand', 'flame', 'ring'], c: ['#ffd060', '#6a2e98', '#fff8d8'] } },
    { tf: '鱗片一片片轉黑，背脊長出骨刺，身後升起一輪被吃掉一半的太陽', line: '（牠張開嘴，連自己的影子也吞了進去）', aura: { k: ['flame', 'ember', 'ring'], c: ['#ff4a28', '#38081c', '#ffe0a0'] } },
  ] },
};

// ---------- 戰鬥接點 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore, P = PH113;
  const warn = (e) => { if (typeof console !== 'undefined') console.warn('v113', e); };

  // 擊倒的那一下：還能變身時，不放「擊倒」的頓點和慢動作
  const im0 = Layers.below('Explore.impact', 'v113phase', E);
  if (im0) Layers.add('Explore.impact', 'v113phase', function (o) {
    try {
      const r = E.run, b = r && r.battle;
      if (o && o.ko && b && b.boss && b.hp <= 0 && P.can(b, r)) arguments[0] = Object.assign({}, o, { ko: false });
    } catch (e) { warn(e); }
    return im0.apply(this, arguments);
  }, E);

  // 毒發把頭目毒倒：變身
  if (typeof Res65 !== 'undefined' && Res65.tick) {
    const tk0 = Layers.below('Res65.tick', 'v113phase', Res65);
    Layers.add('Res65.tick', 'v113phase', function (b, r) {
      const out = tk0.apply(this, arguments);
      if (b && b.boss && P.shift(b, r)) return false;   // 毒到門檻以下也變身（變身後一定還站著）
      return out;
    }, Res65);
  }

  // 敵人出手之後（v105 的反傷飾品在這之後扣血）：頭目被反傷打倒也變身
  for (const k of ['enemyMain', 'addAttack']) {
    Layers.wrap(E, 'Explore', k, 'v113phase/shift', (f0) => function () {
      const out = f0.apply(this, arguments);
      try { const r = E.run, b = r && r.battle; if (b && b.boss) P.shift(b, r); } catch (e) { warn(e); }
      return out;
    });
  }

  // 回合結束：殺招留下的持續傷害
  const re0 = Layers.below('Explore.roundEnd', 'v113phase', E);
  Layers.add('Explore.roundEnd', 'v113phase', function () {
    const r = E.run, b = r && r.battle;
    try {
      const d = b && b.ph113 && b.ph113.dot;
      if (d && d.n > 0 && b.hp > 0 && !r.over && r.hp && typeof HP42 !== 'undefined') {
        d.n--;
        const got = [];
        for (const t of HP42.alive(r)) {
          const n = Math.min(Math.round(E.foeDmg(r.hpMax[t] * d.k)), Math.floor(r.hp[t] - 1));
          if (n > 0) { r.aim = t; r.pool -= n; r.aim = null; got.push(`${State.name(t)}生命 -${n}`); E.float(t, '-' + n, d.col || '#ff8040'); }
        }
        if (got.length) P.log(`${d.text}，${got.join('、')}。`, 'hurt');
        if (d.n <= 0) b.ph113.dot = null;
      }
    } catch (e) { warn(e); }
    return re0.apply(this, arguments);
  }, E);

  // 變身演出：演出期間戰鬥的下一步先攔下來，演出完（或點畫面跳過）才放出去
  const gate = () => !!(P.fx && !E.headless && E.run && !(E.sync && E.sync(E.run)));
  const bt0 = Layers.below('Explore.beat', 'v113phase', E);
  if (bt0) Layers.add('Explore.beat', 'v113phase', function (fn, ms) {
    if (gate()) { P.fx.q.push({ f: bt0, fn }); return; }
    return bt0.call(this, fn, ms);
  }, E);
  const lt0 = Layers.below('Explore.later', 'v113phase', E);
  if (lt0) Layers.add('Explore.later', 'v113phase', function (fn, ms) {
    if (gate()) { P.fx.q.push({ f: lt0, fn }); return; }
    return lt0.call(this, fn, ms);
  }, E);

  // 「正在蓄力」那一行寫殺招名字
  const so0 = Layers.below('Explore.skillOf', 'v113phase', E);
  if (so0) Layers.add('Explore.skillOf', 'v113phase', function (b) {
    const c = b && b.ph113 && b.ph113.cur, m = PH113.move(b);
    if (c && m && !c.left) return { name: m.name, aoe: m.kind !== 'pierce' && m.kind !== 'storm' };
    return so0.apply(this, arguments);
  }, E);

  // 戰鬥畫面的狀態列：第幾階段、蓄勢中
  const ms0 = Layers.below('Explore.mechStatus', 'v113phase', E);
  if (ms0) Layers.add('Explore.mechStatus', 'v113phase', function (b) {
    let h = ms0.apply(this, arguments) || '';
    try {
      const Q = b && b.ph113;
      if (Q && Q.n >= 2) h += `<div class="ph113-tag">第${'一二三四'[Q.n - 1]}階段</div>`;
      const c = Q && Q.cur, m = PH113.move(b);
      if (c && m && c.left > 0) h += `<div class="warn k72 ph113">${PHI113.img(b.id, Q.n, 22, 'ki74-warn')}殺招「${U.esc(m.name)}」蓄勢中，還要再蓄 ${c.left} 次</div>`;
    } catch (e) { warn(e); }
    return h;
  }, E);

  // 出發前的頭目提示：這一輪會變身（看過才寫殺招）
  const tp0 = Layers.below('Explore.bossTipHTML', 'v113phase', E);
  if (tp0) Layers.add('Explore.bossTipHTML', 'v113phase', function (id) {
    let h = tp0.apply(this, arguments) || '';
    try {
      const d = ENEMIES[id];
      if (!d || !d.boss || d.arena || !(P.cyc() >= 2 || P.THREE[id])) return h;
      const rc = typeof G !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
      const seen = rc && rc.ph113k ? Object.keys(rc.ph113k).map(Number).filter(n => MOVE113[id] && MOVE113[id][n - 2]) : [];
      const n = P.THREE[id] ? '兩次' : '一次';
      h += `<div class="boss-tip k72 ph113"><b>⚠ 變身</b>${seen.length
        ? `被逼急了會變身${n}，換上新的殺招：` + seen.map(k => `${PHI113.img(id, k, 22, 'ki74-tip')}「${U.esc(MOVE113[id][k - 2].name)}」`).join('')
        : `這一輪的${U.esc(d.name)}被逼急了會換一副樣子。`}</div>`;
    } catch (e) { warn(e); }
    return h;
  }, E);

  // 自動戰鬥：蓄勢時優先做破解的動作（跟 v72 一樣看戰法）
  if (typeof autoPlan === 'function') {
    const ap0 = autoPlan;
    autoPlan = function (id, b, r) {   // eslint-disable-line no-global-assign
      const plan = ap0.apply(this, arguments);
      try {
        const c = b && b.ph113 && b.ph113.cur, m = PH113.move(b), K = m && KIND113[m.kind];
        if (!c || !K || !K.want || !plan || r.over) return plan;
        if (plan.kind !== 'attack' && !(plan.kind === 'skill' && plan.skill && plan.skill.type !== 'heal')) return plan;
        if (typeof Brew !== 'undefined' && Brew.stOf) { const s = Brew.stOf(b, id); if (s && s.seal > 0) return plan; }
        if (plan.kind === 'skill' && K.want(plan.skill)) return plan;
        c.roll = c.roll || {};
        const R = typeof KILL72 !== 'undefined' ? KILL72.ROLL : { break: 1, balanced: 0.5, guard: 0.5, assault: 0 };
        if (c.roll[id] == null || c.roll[id].n !== c.held) c.roll[id] = { n: c.held, go: Math.random() < (R[G.tactic] != null ? R[G.tactic] : 0.5) };
        if (!c.roll[id].go) return plan;
        const qi = E.qiLeft ? E.qiLeft(id, r) : 999;
        const L = Skills.actives(id).filter(s => s && K.want(s) && qi >= (E.qiCost ? E.qiCost(s) : 0));
        if (!L.length) return plan;
        L.sort((x, y) => (y.mul || 0) - (x.mul || 0));
        return { kind: 'skill', skill: L[0] };
      } catch (e) { warn(e); return plan; }
    };
  }

  // 保險：萬一有哪條路讓頭目歸零後直接叫了 win，先變身再接著打（load 後 900ms，包在 v66 重播外面）
  const installWin = () => {
    const w0 = Layers.below('Explore.win', 'v113phase', E);
    if (!w0 || w0._ph113) return;
    Layers.add('Explore.win', 'v113phase', function () {
      try {
        const r = E.run, b = r && r.battle;
        if (b && b.boss && b.hp <= 0 && !r.over && P.can(b, r) && P.shift(b, r)) {
          if (typeof console !== 'undefined') console.warn('v113：頭目在 win 才變身', b.id);
          E.render();
          E.beat(() => E.turnStep(), E.pace ? E.pace('enemy') : 600);
          return;
        }
      } catch (e) { warn(e); }
      return w0.apply(this, arguments);
    }, E);
    Object.keys(w0).forEach((k) => { if (!(k in E.win)) E.win[k] = w0[k]; });
    E.win._ph113 = true;
  };
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(installWin, 900));
})();

// ---------- 圖示：殺招方牌（紫框、金釘） ----------
(function () {
  if (typeof MSKI49 === 'undefined' || !MSKI49.GLYPH) return;
  for (const id in MOVE113) for (const m of MOVE113[id]) if (m.icon && !MSKI49.GLYPH[m.name]) MSKI49.GLYPH[m.name] = [m.icon[0], 0, m.icon[1]];
})();
const PHI113 = {
  canvas(id, n) {
    const m = MOVE113[id] && MOVE113[id][n - 2];
    if (!m || typeof MSKI49 === 'undefined' || typeof PX === 'undefined') return null;
    const ck = 'phi113:' + id + ':' + n;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const S = 22, c = PX.canvas(S, S), g = c.getContext('2d');
    const INK = '#120a1a', RIM = '#a060f0', BG = '#24123a', GOLD = '#f2d470', DG = '#a8842c';
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.min(x, y, S - 1 - x, S - 1 - y);
      if ((x === 0 || x === S - 1) && (y === 0 || y === S - 1)) continue;
      px(x, y, d === 0 ? INK : d === 1 ? RIM : d === 2 ? PX.shade(RIM, -0.45) : BG);
    }
    for (let x = 3; x < S - 3; x++) { px(x, 3, PX.shade(BG, 0.22)); px(x, S - 4, PX.shade(BG, -0.3)); }
    g.drawImage(MSKI49.glyph({ name: m.name, aoe: m.kind !== 'pierce' && m.kind !== 'storm' }, id), 3, 3);
    for (const [x, y] of [[2, 2], [S - 3, 2], [2, S - 3], [S - 3, S - 3], [10, 1], [11, 1], [10, S - 2], [11, S - 2], [1, 10], [1, 11], [S - 2, 10], [S - 2, 11]]) px(x, y, GOLD);
    for (const [x, y] of [[1, 2], [2, 1], [S - 2, 2], [S - 3, 1], [1, S - 3], [2, S - 2], [S - 2, S - 3], [S - 3, S - 2]]) px(x, y, DG);
    // 第三階段的殺招：四邊中間多一顆紫釘
    if (n >= 3) for (const [x, y] of [[6, 1], [15, 1], [6, S - 2], [15, S - 2]]) px(x, y, '#e0b0ff');
    PX.cache.set(ck, c);
    return c;
  },
  url(id, n, scale = 2) {
    const k = 'phi113u:' + id + ':' + n + '@' + scale;
    if (PX.urlCache && PX.urlCache.has(k)) return PX.urlCache.get(k);
    const src = PHI113.canvas(id, n); if (!src) return '';
    const c = PX.canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    const u = c.toDataURL(); if (PX.urlCache) PX.urlCache.set(k, u); return u;
  },
  img(id, n, size = 22, cls = '') {
    if (typeof document === 'undefined') return '';
    const m = MOVE113[id] && MOVE113[id][n - 2]; if (!m) return '';
    try { const u = PHI113.url(id, n, size > 30 ? 3 : 2); return u ? `<img class="pxicon ki74 ph113i ${cls}" src="${u}" width="${size}" height="${size}" alt="" title="殺招「${m.name}」">` : ''; } catch (e) { return ''; }
  },
};

// 圖鑑：招式那一行下面加上變身後的殺招（看過才有）
(function () {
  if (typeof MSK42 === 'undefined' || !MSK42.row) return;
  const rw0 = Layers.below('MSK42.row', 'v113phase', MSK42);
  Layers.add('MSK42.row', 'v113phase', function (id) {
    let h = rw0.apply(this, arguments) || '';
    try {
      const rc = typeof G !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
      if (!rc || !rc.ph113k || !MOVE113[id]) return h;
      for (const k of Object.keys(rc.ph113k).map(Number).sort()) {
        const m = MOVE113[id][k - 2]; if (!m) continue;
        h += `<div class="bx-row k72 ph113"><b>殺招</b>${PHI113.img(id, k, 22, 'ki74-row')}${U.esc(m.name)}<small>（第${'一二三四'[k - 1]}階段${rc.ph113b && rc.ph113b[k] ? '・破解過' : ''}）</small>：${m.desc}</div>`;
      }
    } catch (e) { Dbg.err(e); }
    return h;
  }, MSK42);
})();

;
// ===== [v114bal.js] 姜鐵兒加入等級 Lv27 → Lv20 =====
// ============================================================
//  v114：姜鐵兒加入等級、一周目前兩次比武踢館變簡單一點（2026-12-16；料理踢館的部分 v245 併進 duel.js 的 DUEL_POWER）
//  ・姜鐵兒加入時的等級 Lv27 → Lv20（COMPANIONS.tie.lv；已經加入的人不變）
//  ・一周目的比武：第一次（四月，醉武公）、第二次（五月，辣妹子＋麻三椒）對手的生命、攻擊各 ×0.92
//    （改 ARENA_TUNE[4]、[5] 最上層的 hp／atk；二、三周目各自有 c2／c3，不受影響）
//  ・改完要重跑 docs/v75-比武工具 的比武勝率
// ============================================================
const BAL114 = {
  tieLv: 20,
  arena: { 4: 0.92, 5: 0.92 },          // 一周目比武：月份 → 生命、攻擊倍率
};

(function () {
  // —— 姜鐵兒加入等級 ——
  const tie = () => { if (typeof COMPANIONS !== 'undefined' && COMPANIONS.tie) COMPANIONS.tie.lv = BAL114.tieLv; };
  tie();
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(tie, 60));

  // —— 一周目比武：四月、五月 ——
  if (typeof ARENA_TUNE !== 'undefined' && !ARENA_TUNE._v114) {
    ARENA_TUNE._v114 = true;
    for (const m in BAL114.arena) {
      const T = ARENA_TUNE[m]; if (!T) continue;
      const k = BAL114.arena[m];
      T.hp = +((Number.isFinite(T.hp) ? T.hp : 1) * k).toFixed(3);
      T.atk = +((Number.isFinite(T.atk) ? T.atk : 1) * k).toFixed(3);
    }
  }
})();

;
// ===== [v116who.js] 夜探事件用類型判斷同行（懂靈物、懂學問、會打鐵）卻點名某位夥伴時，把選項和結果的名字換成實際跟來的那一位（`WHO1… =====
// 用途：夜探事件用類型判斷同行（懂靈物、懂學問、會打鐵）卻點名某位夥伴時，把選項和結果的名字換成實際跟來的那一位（`WHO116` 事件表、`FIX116` 換人後要改的句子、`Who116`；包 8 個 `EX_EVENTS[事件].make`）。同批 B3 劇情邏輯檢查改了 v25saga、v100hint、v25quests、v76bond、v37team、v35order 的台詞
// ============================================================
//  v116：夜探事件點名的夥伴，換成實際跟來的那一位（2026-12-16 劇情問題 9：不合邏輯的句子）
//  ・有些夜探事件用「類型」判斷有沒有人會（x.has('spirit') 懂靈物、'scholar' 懂學問、'smith' 會打鐵），
//    文字卻寫死某一位夥伴（「讓胡九娘帶路」「讓白墨仔細端詳」「讓姜鐵兒動手」）。
//    同類型還有別人（瑤光、海若、白芷、謝夫……），帶的是別人時，選項和結果卻說胡九娘、白墨做了事，可是他們根本沒來。
//  ・做法：事件產生時看隊伍裡有沒有被點名的人；沒有的話，換成隊伍裡同類型的第一位（選項文字和結果都換）。
//    機制（誰能選、拿到什麼）完全不變。
//  ・WHO116：事件 → [[類型, 文字裡被點名的夥伴, 文字裡寫的名字], …]；FIX116：換成某人時另外要改的句子（自稱、代名詞）
//  ・包 EX_EVENTS[事件].make（載入時包一層，用 old.apply 回傳原本的物件）
// ============================================================
const WHO116 = {
  q_meteor: [['smith', ['tie'], '姜鐵兒']],
  g_redrope: [['spirit', ['jiu'], '胡九娘']],
  g_stele: [['scholar', ['mo'], '白墨']],
  g_gate: [['scholar', ['mo'], '白墨'], ['spirit', ['jiu'], '胡九娘']],
  f_wedding: [['spirit', ['jiu'], '胡九娘']],
  f_maze: [['spirit', ['jiu'], '胡九娘']],
  y_blueprint: [['scholar', ['mo', 'ruyan'], '白墨或柳如煙']],
  y_gearlock: [['smith', ['tie'], '姜鐵兒']],
};
// 換人之後，原本只適合被點名那位的句子
const FIX116 = {
  xiefu: [['「天外隕鐵！真的有！」', '「確認。天外隕鐵，一塊。」'], ['「這種鎖我爹做過！」', '「這種鎖，主人以前做過。」'], ['急得鑿子都拿反了', '胸口的青光閃個不停'], ['她用布包了一層又一層', '用布包了一層又一層']],
  mohui: [['回送了她一枚', '回送了{她|他}一枚']],
  guqu: [['回送了她一枚', '回送了他一枚']],
  any: [['「這種小把戲，五百年前就見過了。」', '「這種小把戲我見過。」']],
};
const Who116 = {
  // 這一趟隊伍裡誰有這個類型（照隊伍順序）
  holder(tag) {
    try {
      const P = typeof Explore !== 'undefined' && Explore.party ? Explore.party() : [];
      return P.find(id => id !== 'player' && EX_ROLES[id] && (EX_ROLES[id].tags || []).includes(tag)) || null;
    } catch (e) { return null; }
  },
  inParty(id) { try { return typeof Explore !== 'undefined' && Explore.party().includes(id); } catch (e) { return false; } },
  name(id) { try { return typeof State !== 'undefined' && State.name ? State.name(id) : COMPANIONS[id].name; } catch (e) { return id; } },
  // 這一次事件要怎麼換：[[原本的名字, 換成的名字, 換成誰], …]
  plan(key) {
    const out = [];
    for (const [tag, named, label] of WHO116[key] || []) {
      const here = named.filter(id => Who116.inParty(id));
      if (here.length) {   // 2026-12-25：一次點名好幾位的（白墨或柳如煙），只寫跟來的那一位
        if (here.length < named.length) out.push([label, here.map(Who116.name).join('、'), here[0]]);
        continue;
      }
      const h = Who116.holder(tag);
      if (h && !named.includes(h)) out.push([label, Who116.name(h), h]);
    }
    return out;
  },
  swap(s, plan) {
    if (typeof s !== 'string' || !plan.length) return s;
    for (const [from, to, h] of plan) {
      if (!s.includes(from)) continue;
      s = s.split(from).join(to);
      for (const [a, b] of (FIX116[h] || []).concat(FIX116.any)) s = s.split(a).join(b);
    }
    return s;
  },
};
(function () {
  if (typeof EX_EVENTS === 'undefined') return;
  for (const key in WHO116) {
    const ev = EX_EVENTS[key];
    if (!ev || typeof ev.make !== 'function') continue;
    const old = ev.make;
    ev.make = function () {
      const o = old.apply(this, arguments);
      try {
        const plan = Who116.plan(key);
        if (!plan.length || !o || !Array.isArray(o.choices)) return o;
        for (const c of o.choices) {
          if (!c) continue;
          c.text = Who116.swap(c.text, plan);
          if (typeof c.fn === 'function') {
            const f0 = c.fn;
            c.fn = function () { return Who116.swap(f0.apply(this, arguments), plan); };
          }
        }
      } catch (e) { Dbg.err(e); }
      return o;
    };
  }
})();

;
// ===== [v117tune.js] 2026-12-16 戰鬥平衡（目標：每隻頭目在祕境建議等級勝率 40～70%）：`BOSS117.K` 每隻頭目 … =====
// 用途：2026-12-16 戰鬥平衡（目標：每隻頭目在祕境建議等級勝率 40～70%）：`BOSS117.K` 每隻頭目 × 周目的生命、攻擊、防禦倍率（開打時乘，疊在 LV97.TUNE／BOSS101／BOSS102 和 v113 變身之後，比武不算）；`ELITE117.STORY` 劇情精英戰的等級上限（百屍陣一周目 28，包 `Elite100.setup`）；`ELITE117.K` 帶鑰匙異種的生命、攻擊倍率。包 `Explore.passiveAuras`。同批 v99hp 的 `HP99.Z` 照 measure.js 換表（一周目後山礦坑那一列保留舊值）。量測方法和每隻頭目的勝率在 `docs/分工-2026-12-16/片段-K平衡.md`，工具在 `docs/分工-2026-12-16/測試/K平衡/`。v151（2026-12-19）：`BOSS117.A`／`K` 照 docs/平衡套用-2026-12-19.md 重調，`ELITE117.WILD` 隨機遇到的異種另外乘的生命、攻擊。2026-12-21：新增 `ENC117` 隨機遇到的一般妖物、異種倍率（只乘 `b.enc` 的戰鬥，explore.js startBattle 標的；乘在 v99hp 之後）
// ============================================================
//  v117：2026-12-16 大批修改之後的頭目強度重調（K 組，戰鬥平衡）
//  ・頭目變身（v113，二周目起第二階段、司歲和蝕歲龍三階段）、異種等級（v112）、冶煉裝備（v111）、
//    種族加成（v112race）合併之後，用無頭戰鬥重新量每隻頭目在祕境建議等級的勝率，
//    調到強隊（那個時點拿得到的夥伴、技能、裝備含冶煉、藥）在建議等級大約四成到七成
//  ・BOSS117.K：{ 頭目: { 輪: 倍率 } }，輪是 State.tier()（1、2、3；4 是打倒過司歲、等級上限 200 級的四周目起，沒寫 4 的照 3）
//    倍率乘在開打時的生命、攻擊、防禦上（每場只乘一次），疊在 LV97.TUNE、BOSS101、BOSS102 之後；
//    也可以寫成 { hp, atk, def } 分開給
//  ・變身每一階段 +10%（PH113.UP）照使用者的決定不動
//  ・比武、重播以外的頭目戰都算；比武不受影響
//  ・v121（2026-12-16 使用者決定）：所有頭目的生命再 ×1.5（BOSS117.HP）；攻擊另外照量測調（BOSS117.A，{ 頭目: { 輪: 倍率 } }）：
//    強隊在建議等級打 40 場，一場都沒贏就攻擊 ×0.9、打贏時隊伍平均還剩一半以上的生命就 ×1.1，重打到兩個都不成立
//    （工具 docs/分工-2026-12-16/測試/K平衡/m121.js，結果寫在 docs 的報告）
//  ・量測方法、改前改後的勝率在 docs/分工-2026-12-16/片段-K平衡.md
//  （載入順序：放在 v113phase、v114bal 之後，包 Explore.passiveAuras，排在最外面）
// ============================================================
// 2026-12-22 作者重訂勝率：建議等級四到七成、高 5 級五到八成、高 10 級七到九成五（藥最多 5 次）。K 的生命和 A 全部重量過，FIN3 也重調；下面每一行的舊註解寫的是更早的版本
//   改前改後和勝率表在 docs/戰鬥平衡與戰力排名-2026-12-22.md
// 2026-12-23 作者要求全部重新平衡：建議等級四到七成、高 5 級多 3～5%、高 10 級多 5～10%（藥 4～5），挨一下最多七成（HIT_MAX）。K 的生命、A、FIN3（現在是 [生命, 攻擊]）全部重量，docs/戰鬥全面重新平衡-2026-12-23.md
// 2026-12-23 作者「五項一起調」：首領一位一位夥伴量過以後重調，偃甲巨像、石魔的甲改薄，二十二隻的抗性重排（battle-08 的 EL56.RES、battle-10 的 VAR97.T），
//   K 的生命、A 跟著重找（隨便配、最好的戰法大約四成，好隊伍四到七成多）。工具是 docs/全戰鬥模擬器-2026-12-17/首領逐隊-2026-12-23/tune.js，改前改後在 docs/首領五項一起調-2026-12-23.md
// v188（作者 2026-12-22）：防禦改成按比例減傷以後，大家少受一成多的傷害，A（攻擊）全部重量過，生命不動；ENC117 也重量過。改前改後在 docs/防禦按比例減傷-2026-12-22.md
// 2026-12-26（作者 decisions 第 166 條）：46b 的裝備讓大家變強，四輪的頭目生命和攻擊一起乘 1.03／1.06／1.13／1.18，建議等級的勝率回到四到七成。
//   原本就不好打的幾場不加或少加（二周目殭屍王、劍心魔、三周目雷閣舊主、砂衛・昨日、砂衛・此刻不加）。ENC117 的異種乘 1／1.04／1.2／1.28，一般妖物乘 1／1／1.18／1.25。
//   倍率、工具和改前改後在 docs/全戰鬥模擬器-2026-12-17/敵人倍率-2026-12-26/
// 2026-12-30（作者 decisions 第 236 條）：招式倍率拉近以後，24 場頭目的生命和攻擊一起再乘 0.92～1.12，建議等級全部回到四到七成。
//   ENC117 的異種前三輪調了 16 格、第四輪整批乘 0.94，一般妖物第四輪整批乘 0.91。每一格乘多少、改前改後的勝率在 docs/完整戰鬥報告-2026-12-30.md
// 2026-12-31 作者決定：「王的血量不可以等級低的反而血量高」。四輪 68 場的生命照等級從小排到大（50 級 1356、100 級約 4500、150 級約 6560、200 級 11600，跨輪也不會顛倒），
//   K 的 hp 照這條線重算，A（攻擊）重找到建議等級四到七成；打太久的幾隻另外寫在 SOFT。蝕歲龍的吞歲咬得輕一點（battle-08 DEVOUR53.bite 1.35 → 1.0）。
//   以後要改某一隻的 K.hp，先看它前後等級的頭目生命是多少，不要又顛倒。改前改後在 docs/頭目血量照等級-2026-12-31.md
// 2026-12-31（作者 decisions 第 244、245 條）：條件改成招式 3 級、不算丹藥、料理和冶煉。首領 40～70%、異種 50～80%、一般妖物 85～95%、比武 40～70%，高 5 級 +5%、高 10 級 +10%。
//   第二輪起首領只降 A（第三輪殭屍王改 SOFT）、ENC117 的 EL／FIN／MOB／GRP、OVER117、ARENA_TUNE 都重調，K 沒有動。上面寫的勝率目標是以前的
//   改前改後和勝率表在 docs/戰鬥平衡測試-2026-12-31.md。招式 4～5 級、吃過丹藥的隊伍勝率會更高，是作者知道的
const BOSS117 = {
  // 頭目 × 輪的倍率（2026-12-16 量測：強隊在建議等級打 60 場，內插到勝率約五成五，見片段檔）
  // 第二版：v113 變身改成生命三成時變身、回到新上限七成之後，二周目以後全部重量重調
  K: {
    bellsoul: { 3: { hp: 0.5958, atk: 0.63, def: 0.63 }, 4: { hp: 0.6763, atk: 0.63, def: 0.63 } },   // 雷閣舊主
    blackfox: { 1: { hp: 1.0084, atk: 0.87, def: 0.87 }, 2: { hp: 0.9748, atk: 0.73, def: 0.73 }, 3: { hp: 0.7884, atk: 0.59, def: 0.59 }, 4: { hp: 0.8432, atk: 0.59, def: 0.59 } },   // 玄尾妖狐
    colossus: { 2: { hp: 0.8617, atk: 1.1, def: 1.1 }, 3: { hp: 0.6986, atk: 0.79, def: 0.79 }, 4: { hp: 0.7531, atk: 0.79, def: 0.79 } },   // 偃甲巨像
    deepwhale: { 3: { hp: 0.5347, atk: 0.51, def: 0.51 }, 4: { hp: 0.5993, atk: 0.51, def: 0.51 } },   // 沉淵古鯨
    emberwyrm: { 3: { hp: 0.6788, atk: 0.59, def: 0.59 }, 4: { hp: 0.7438, atk: 0.59, def: 0.59 } },   // 燼心地龍
    ferrylord: { 3: { hp: 0.4642, atk: 0.48, def: 0.48 }, 4: { hp: 0.5101, atk: 0.48, def: 0.48 } },   // 冥河擺渡人
    frostfox: { 3: { hp: 0.5184, atk: 0.52, def: 0.52 }, 4: { hp: 0.5696, atk: 0.52, def: 0.52 } },   // 玄霜木后
    guiao: { 2: { hp: 0.7884, atk: 0.75, def: 0.75 }, 3: { hp: 0.649, atk: 0.71, def: 0.71 }, 4: { hp: 0.7169, atk: 0.71, def: 0.71 } },   // 玄溟巨鰲
    halberdsoul: { 2: { hp: 0.8236, atk: 0.74, def: 0.74 }, 3: { hp: 1.119, atk: 0.87, def: 0.87 }, 4: { hp: 1.2216, atk: 0.87, def: 0.87 } },   // 畫戟戰魂
    lavagolem: { 1: { hp: 1.347, atk: 1.3, def: 0.8 }, 2: { hp: 1.0015, atk: 0.96, def: 0.96 }, 3: { hp: 0.9268, atk: 0.86, def: 0.86 }, 4: { hp: 0.9304, atk: 0.86, def: 0.86 } },   // 熔岩石魔
    luanbird: { 3: { hp: 0.5248, atk: 0.6, def: 0.6 }, 4: { hp: 0.5841, atk: 0.6, def: 0.6 } },   // 九霄鸞鳥
    meteorhound: { 3: { hp: 0.5711, atk: 0.71, def: 0.71 }, 4: { hp: 0.6333, atk: 0.71, def: 0.71 } },   // 隕星天狗
    qianhui: { 2: { hp: 0.8361, atk: 0.75, def: 0.75 }, 3: { hp: 0.7204, atk: 0.72, def: 0.72 }, 4: { hp: 0.8028, atk: 0.72, def: 0.72 } },   // 千悔魘
    shaci: { 3: { hp: 1.4532, atk: 0.81, def: 0.81 }, 4: { hp: 1.0787, atk: 0.81, def: 0.81 } },   // 砂衛・此刻
    shalai: { 3: { hp: 0.6589, atk: 0.72, def: 0.72 }, 4: { hp: 0.8457, atk: 0.72, def: 0.72 } },   // 砂衛・來日
    shazuo: { 3: { hp: 0.8162, atk: 0.62, def: 0.62 }, 4: { hp: 0.8225, atk: 0.62, def: 0.62 } },   // 砂衛・昨日
    shisuilong: { 3: { hp: 0.322, atk: 0.58, def: 0.58 }, 4: { hp: 1.048, atk: 0.58, def: 0.58 } },   // 蝕歲龍
    sisui: { 3: { hp: 0.6214, atk: 0.46, def: 0.46 }, 4: { hp: 0.8804, atk: 0.46, def: 0.46 } },   // 司歲
    skyblade: { 3: { hp: 0.6197, atk: 0.7, def: 0.7 }, 4: { hp: 0.6847, atk: 0.7, def: 0.7 } },   // 天劍遺鋒
    skywolf: { 1: { hp: 0.8533, atk: 1.01, def: 1.01 }, 2: { hp: 0.9135, atk: 0.89, def: 0.89 }, 3: { hp: 0.926, atk: 0.95, def: 0.95 }, 4: { hp: 1.0076, atk: 0.95, def: 0.95 } },   // 天狼星獸
    swordsoul: { 1: { hp: 1.1314, atk: 1.04, def: 1.04 }, 2: { hp: 1.2665, atk: 0.96, def: 0.96 }, 3: { hp: 1.1116, atk: 0.8, def: 0.8 }, 4: { hp: 1.2018, atk: 0.8, def: 0.8 } },   // 無名劍魄
    tianshu: { 3: { hp: 0.6685, atk: 0.68, def: 0.68 }, 4: { hp: 0.7356, atk: 0.68, def: 0.68 } },   // 萬機天樞
    wargeneral: { 3: { hp: 0.4428, atk: 0.55, def: 0.55 }, 4: { hp: 0.4928, atk: 0.55, def: 0.55 } },   // 破陣鬼將
    wuxiang: { 3: { hp: 0.6776, atk: 0.59, def: 0.59 }, 4: { hp: 0.7622, atk: 0.59, def: 0.59 } },   // 無相鏡主
    xiadragon: { 1: { hp: 0.8047, atk: 0.99, def: 0.99 }, 2: { hp: 1.1083, atk: 1.11, def: 1.11 }, 3: { hp: 0.9166, atk: 0.92, def: 0.92 }, 4: { hp: 1.0037, atk: 0.92, def: 0.92 } },   // 流霞蛟王
    yandemon: { 2: { hp: 0.8904, atk: 0.8, def: 0.8 } },   // 劍心魔
    zombieking: { 1: { hp: 1.0926, atk: 1.41, def: 1.41 }, 2: { hp: 1.0965, atk: 0.9, def: 0.9 }, 3: { hp: 0.8772, atk: 0.9, def: 0.9 }, 4: { hp: 0.9355, atk: 0.9, def: 0.9 } },   // 殭屍王
  },
  HP: 1.5,   // v121：所有頭目的生命再乘這個
  // v121：攻擊倍率（m121.js 量測：強隊在建議等級全輸 ×0.9、打贏剩一半以上的生命 ×1.1）
  // v122（2026-12-16 使用者決定）：強隊勝率不到五成的再降 5～10%（全輸降 10%，越接近五成降越少），見 docs/頭目調整與戰力排名-2026-12-16.md
  // v124（2026-12-16 使用者決定）：照 v122 第三次重跑（r122c）的強隊勝率再調：兩成以下 ×0.9、兩成到四成 ×0.95、八成以上 ×1.05
  // v125（2026-12-17 使用者決定）：照 v124 同一隊重量（r124s）的勝率，同一個規則再調一次（docs/頭目調整與戰力排名-2026-12-16.md 第九節）
  // v129（2026-12-17 使用者決定）：用全戰鬥模擬器照電腦玩家存檔重量（docs/全戰鬥模擬器-2026-12-17/tools/balance.js）：強隊在建議等級每輪打 10 場，
  //   贏 4 場以下降攻擊、7 場以上升攻擊（方向反過來時幅度減半，起始 0.2），5～6 場合格；玄溟巨鰲三周目、蝕歲龍降到兩成還打不贏，先不動（docs/頭目攻擊平衡-2026-12-17.md）
  // v151（2026-12-19 作者決定套用 docs/戰鬥平衡評估-2026-12-19.md）：照 12-19 重錄的隊伍、等級、存檔（攻略播放器 tools/wr.js）
  //   同一個規則找五到六成：不到四成的 7 格降、超過七成的 16 格升（熔岩石魔一周目 ×2.5），玄溟巨鰲二、三周目另外連生命一起調（上面的 K）。
  //   劍心魔、偃甲巨像（二周目）照祕境建議等級（95、96）找五到六成（以前是照錄到的 103、100 級量，建議等級打不贏）。
  //   改前改後的勝率在 docs/平衡套用-2026-12-19.md
  // v165bal（2026-12-20 新能力規則 v165 之後全部重調）：同樣的隊伍、等級、戰法，改用新規則電腦玩家的存檔（docs/v63-戰鬥工具/snapV2），
  //   出戰的人實戰照存檔裡練最多的人、藥補滿、好感至少 95（攻略播放器 tools/wr.js 的 STD=1 MAINW=1）。
  //   贏的平均回合比舊規則少兩成以上的先加生命（上面 K 標 v165bal 的），再照同一個規則找攻擊到四成五～六成五，40 場確認在四到七成。
  //   改前改後的勝率在 docs/戰鬥平衡重測-v165-2026-12-20.md
  //   作者 2026-12-20 決定先用這一版（照基準調完的，不用「調一半」）
  A: {
    bellsoul: { 3: 1.01, 4: 1.072 },   // 雷閣舊主
    blackfox: { 1: 1.402, 2: 1.045, 3: 1.816, 4: 1.531 },   // 玄尾妖狐
    colossus: { 2: 0.682, 3: 0.767, 4: 1.181 },   // 偃甲巨像
    deepwhale: { 3: 1.08, 4: 1.519 },   // 沉淵古鯨
    emberwyrm: { 3: 1.397, 4: 1.117 },   // 燼心地龍
    ferrylord: { 3: 1.759, 4: 2.08 },   // 冥河擺渡人
    frostfox: { 3: 2.304, 4: 1.479 },   // 玄霜木后
    guiao: { 2: 0.695, 3: 0.865, 4: 0.835 },   // 玄溟巨鰲
    halberdsoul: { 2: 1.441, 3: 0.624, 4: 0.698 },   // 畫戟戰魂
    lavagolem: { 1: 1.467, 2: 0.962, 3: 0.632, 4: 1.05 },   // 熔岩石魔
    luanbird: { 3: 1.963, 4: 1.144 },   // 九霄鸞鳥
    meteorhound: { 3: 1.822, 4: 1.662 },   // 隕星天狗
    qianhui: { 2: 1.675, 3: 1.423, 4: 1.788 },   // 千悔魘
    shaci: { 3: 1.036, 4: 1.3 },   // 砂衛・此刻
    shalai: { 3: 1.518, 4: 1.308 },   // 砂衛・來日
    shazuo: { 3: 0.791, 4: 1.333 },   // 砂衛・昨日
    shisuilong: { 3: 1.18, 4: 0.815 },   // 蝕歲龍
    sisui: { 3: 1.963, 4: 1.488 },   // 司歲
    skyblade: { 3: 0.878, 4: 1.289 },   // 天劍遺鋒
    skywolf: { 1: 1.18, 2: 1.477, 3: 1.404, 4: 1.282 },   // 天狼星獸
    swordsoul: { 1: 0.952, 2: 0.739, 3: 0.665, 4: 0.526 },   // 無名劍魄
    tianshu: { 3: 1.154, 4: 1.347 },   // 萬機天樞
    wargeneral: { 3: 1.338, 4: 1.064 },   // 破陣鬼將
    wuxiang: { 3: 0.773, 4: 1.203 },   // 無相鏡主
    xiadragon: { 1: 1.277, 2: 0.756, 3: 1.339, 4: 0.803 },   // 流霞蛟王
    yandemon: { 2: 1.671 },   // 劍心魔
    zombieking: { 1: 0.6, 2: 0.33, 3: 0.77, 4: 0.793 },   // 殭屍王
  },
  at(T, c) { return T ? T[c] ?? (c === 4 ? T[3] : undefined) : undefined; },   // 表上第 c 輪那一格，沒有第 4 格就照第 3 格
  atkK(id, c) { const v = BOSS117.at(BOSS117.A[id], c); return Number.isFinite(v) ? v : 1; },
  // 2026-12-21 作者（試玩 44l 後）：「普攻這樣就可以，技能傷害再減少5%」：招式傷害另外乘的倍率（{ 頭目: { 輪: 倍率 } }），普通攻擊不乘。
  //   開打時記在 b.sk117，explore.js enemyHit 有招式（b.sk42，包括殺招）時乘在攻擊上；殺招留下的持續燒傷也一起乘（MOVE113 blast）
  SK: { lavagolem: { 1: 0.95 } },
  // 熔岩甲殼的厚度（{ 頭目: { 輪: [甲殼完好時刀劍拳腳剩幾成, 敲碎甲殼的那一下剩幾成, 碎了幾回合後長回來] } }；沒寫的照 explore.js 的 EX_SHELL）。
  //   作者 2026-12-23「2人打才510生命，3~4回合就被打死了，確定有平衡?」：一周目的甲殼原本太厚（剩三成），敲得碎的姜鐵兒場場贏、不到 5 回合打完，
  //   刀劍拳腳的隊伍一場都贏不了。甲殼改薄、敲碎的那一下先被甲殼吃掉一些、長回來得快，生命和攻擊跟著重量（docs/熔岩石魔-2026-12-23.md）
  // 作者 2026-12-23「五項一起調」：三、四周目的石魔照一周目的厚度；偃甲巨像的銅甲（只有第一格）從四成改成七成。
  //   原本選破招等於傷害多一倍，隨便配都贏九成；甲改薄以後哪種戰法都打得動，生命跟著加（docs/首領五項一起調-2026-12-23.md）
  SHELL: {
    lavagolem: { 1: [0.7, 0.4, 1], 3: [0.7, 0.4, 1] },
    colossus: { 2: [0.7], 3: [0.7], 4: [0.7] },
  },
  // 三個人一起打時另外乘的 [生命, 攻擊]（疊在 explore.js 三人同行的生命 ×1.5 上面）。一周目客棧 Lv3 以後才帶得了兩位夥伴，兩人和三人都會遇到石魔，要分開量
  TRIO: { lavagolem: { 1: [1.15, 1.27] } },
  // v242：比較好打穿的頭目，受到的傷害乘多少（{ 頭目: { 輪: 倍率 } }）。生命改成照等級排以後，會閃、有甲、會補血的這幾隻打太久，用這個把回合數拉回來
  SOFT: {
    blackfox: { 2: 1.3, 4: 1.15 },   // 玄尾妖狐
    colossus: { 2: 1.2, 3: 1.2 },   // 偃甲巨像
    lavagolem: { 2: 1.5, 3: 1.15 },   // 熔岩石魔
    qianhui: { 4: 1.25 },   // 千悔魘
    shaci: { 3: 1.2, 4: 1.35 },   // 砂衛・此刻
    shisuilong: { 4: 2 },   // 蝕歲龍
    tianshu: { 3: 1.2, 4: 1.55 },   // 萬機天樞
    xiadragon: { 2: 1.15 },   // 流霞蛟王
    zombieking: { 3: 1.2, 4: 1 },   // 殭屍王
  },
  skK(id, c) { const v = BOSS117.at(BOSS117.SK[id], c); return Number.isFinite(v) ? v : 1; },
  // v179（作者 2026-12-22）：最終主線最快提早到第三輪，上面的數值是照第四輪年底的隊伍調的。第三輪的生命、攻擊再乘這個，打倒過司歲以後照舊
  //   量法：第三輪第 80 天的存檔、原本那一隊，見 docs/最終主線分兩輪-2026-12-22.md
  //   2026-12-26：原本看 G.cycle === 3，拖到第四輪還沒打倒司歲的人，砂衛・此刻生命多五成。改看 State.tier()（司歲倒下以前都算第三輪）
  FIN3: { shaci: [0.658, 1.063], shazuo: [0.899, 1.044], shalai: [1.131, 0.978], sisui: [1.112, 0.764] },
  fin3(id, key) { return key !== 'def' && typeof G !== 'undefined' && G && State.tier() === 3 && (BOSS117.FIN3[id] || [])[key === 'atk' ? 1 : 0] || 1; },
  // 這隻頭目在這一輪、這一項（hp／atk／def）的倍率
  mul(id, c, key) {
    const e = BOSS117.at(BOSS117.K[id], c), f = BOSS117.fin3(id, key);
    if (Number.isFinite(e)) return e * f;
    if (e && Number.isFinite(e[key])) return e[key] * f;
    return f;
  },
  cyc() { return State.tier(); },
};

// ---------- 異種、劇情精英戰 ----------
//  ・STORY：劇情精英戰（v112 會拉到這一層一般妖物的最高等級）最高只拉到這個等級（{ 妖物: { 輪: 等級 } }），
//    救玄塵的百屍陣在一周目回到差不多該救的時候打得贏
//  ・K：帶鑰匙的異種在某一輪的生命、攻擊倍率（{ 妖物: { 輪: 倍率 } }），不讓鑰匙卡住進度
const ELITE117 = {
  STORY: { horde: { 1: 28 } },   // 百屍陣：一周目最高 Lv28（v112 會拉到 43）
  K: { scorpion: { 1: 0.75 }, xiacarp: { 1: 0.92 }, icegolem: { 3: 0.8 } },
  // v151（2026-12-19 作者決定，docs/平衡套用-2026-12-19.md）：隨機遇到的異種另外乘的生命、攻擊（{ 妖物: { 輪: { hp, atk } } }），劇情精英戰不算
  WILD: {
    wilddog: { 1: { hp: 0.73 }, 2: { hp: 0.73 }, 3: { hp: 0.73 } },   // 三目犬王：生命降到噬魂野犬的 2.5 倍左右（以前 3.4 倍）
    warhorse: { 2: { hp: 0.7 }, 3: { hp: 0.7 } },                       // 火鬃戰駒
    banneret: { 2: { hp: 0.7 }, 3: { hp: 0.7 } },                       // 帥旗亡魂（等級另外見 battle-10 的 ELITE100.GAP）
    thunderroc: { 3: { hp: 0.8 } },                                     // 九天雷鵬（雲海天闕底層的鑰匙）
    swordbamboo: { 3: { hp: 0.8 } },                                    // 萬刃竹王
    hazenewt: { 3: { hp: 0.8 } },                                       // 丹霞火蠑王
    // v170（2026-12-21 作者：「熔岩石像鑰匙的異種蠍子，傷害微下降8%左右」）：晶毒蠍后（後山礦坑深層的鑰匙）攻擊 ×0.92，生命不動
    scorpion: { 1: { atk: 0.92 }, 2: { atk: 0.92 }, 3: { atk: 0.92 } },
  },




  cap(id, c) { const v = BOSS117.at(ELITE117.STORY[id], c); return Number.isFinite(v) ? v : null; },
  mul(id, c) { const v = BOSS117.at(ELITE117.K[id], c); return Number.isFinite(v) ? v : 1; },
  wild(id, c, key) { const e = BOSS117.at(ELITE117.WILD[id], c); return e && Number.isFinite(e[key]) ? e[key] : 1; },
};
// 2026-12-21 作者決定（docs/完整戰鬥平衡報告-2026-12-20.md 第三、四節）：祕境裡隨機遇到的戰鬥另外乘的生命、攻擊（{ 妖物: { 輪: 倍率 } }，輪是 BOSS117.cyc()）
//   MOB：一般妖物，帶頭的和同夥都乘（目標：建議等級、滿狀態、藥最多用一次時勝率 85～95%，作者 2026-12-31）
//   EL：異種，疊在上面 WILD 之後（目標：建議等級、滿狀態、藥用二到四次時勝率 50～80%，作者 2026-12-31）
//   照全戰鬥模擬器量的方式乘：在 v99hp 的生命縮放（HP99）之後，開打時乘一次；頭目和小兵、劇情戰、寶箱、比武不乘，打到一半叫來的同類不乘
//   同一批也修了異種等級的錯（battle-10 Elite100.base），二、三周目的異種倍率是修好以後量的
//   2026-12-23 作者要求全部重新平衡（docs/戰鬥全面重新平衡-2026-12-23.md）：每一格改成 [生命, 攻擊] 分開寫，打快一點、挨打輕一點。一般妖物兩隻 80～95%、一隻 90～99%、三隻 70～90%（藥 0～1）；異種 50～80%（藥 2～4）
//   GRP：照隊伍人數（2、3）和對手隻數（1、2、3）再乘；ADD：同夥比帶頭的多乘多少
const ENC117 = {
  MOB: {
    abysscrab: { 3: [0.932, 1.463], 4: [1.147, 1.621] },   // 礁背玄蟹
    abyssjiao: { 3: [0.951, 1.534], 4: [0.947, 1.842] },   // 淵鱗螭
    abysssword: { 3: [1.008, 1.571], 4: [1.071, 1.587] },   // 天淵劍魄
    armillspider: { 3: [0.94, 1.457], 4: [1.27, 1.446] },   // 璇璣蛛
    bamboospirit: { 1: [1.098, 1.838], 2: [1.044, 1.504], 3: [1.576, 1.334], 4: [1.953, 1.403] },   // 竹精
    banneret: { 1: [0.871, 1.431], 2: [0.888, 1.641], 3: [1.511, 1.747], 4: [1.926, 1.487] },   // 旗手亡魂
    bat: { 1: [0.726, 2.179], 2: [1.482, 1.829], 3: [1.428, 1.768], 4: [1.719, 1.428] },   // 幽翼血蝠
    beaconfire: { 3: [0.922, 1.512], 4: [0.983, 1.365] },   // 烽火靈
    beetle: { 1: [0.677, 1.545], 2: [1.357, 1.749], 3: [1.379, 1.741], 4: [1.945, 1.563] },   // 玄甲石蠱
    bloodcoral: { 3: [0.964, 1.618], 4: [0.951, 1.921] },   // 血珊瑚樹
    bonedrum: { 3: [0.927, 1.675], 4: [0.99, 1.426] },   // 攝魂骨鼓
    boneknight: { 1: [1.27, 1.626], 2: [1.173, 1.518], 3: [1.504, 1.854], 4: [1.575, 1.671] },   // 白骨將
    cavelizard: { 1: [0.923, 1.459], 2: [1.237, 1.838], 3: [1.379, 1.755], 4: [1.644, 1.772] },   // 地脈蜥
    chimepuppet: { 3: [0.983, 1.516], 4: [0.996, 1.366] },   // 鐘韻傀儡
    clockturtle: { 3: [1.084, 1.703], 4: [1.333, 1.7] },   // 負漏玄龜
    cloudspirit: { 3: [1.186, 1.7], 4: [1.114, 1.904] },   // 雲靈
    cograt: { 1: [1.2, 2.349], 2: [1.199, 1.727], 3: [1.339, 1.795], 4: [1.602, 1.848] },   // 機關鼠
    crystalgolem: { 1: [0.994, 1.556], 2: [1.243, 2.086], 3: [1.228, 1.749], 4: [1.755, 1.545] },   // 晶石傀儡
    deepeel: { 2: [0.926, 1.44], 3: [1.186, 1.703], 4: [1.323, 1.646] },   // 吞舟海鰻
    echopuppet: { 2: [0.824, 1.649], 3: [0.66, 1.484], 4: [1.157, 1.46] },   // 回聲傀儡
    emberling: { 1: [1.027, 1.522], 2: [1.012, 1.777], 3: [1.333, 1.572], 4: [1.601, 1.461] },   // 炎魂
    firesteed: { 3: [1.012, 1.496], 4: [1.076, 1.416] },   // 引魂火駒
    foxfire: { 1: [1.244, 1.779], 2: [1, 1.485], 3: [1.674, 1.565], 4: [1.979, 1.434] },   // 狐火
    foxguard: { 1: [1.534, 2.041], 2: [1.099, 1.531], 3: [1.878, 1.652], 4: [2.56, 1.554] },   // 妖狐衛
    frostmoth: { 3: [1.026, 1.61], 4: [1.045, 1.888] },   // 凝霜蛾
    gearspider: { 1: [1.62, 2.319], 2: [1.13, 1.397], 3: [1.314, 1.629], 4: [1.571, 1.828] },   // 千足機蛛
    gearvine: { 3: [1.02, 1.283], 4: [1.211, 1.326] },   // 纏機藤妖
    ghostarmor: { 3: [0.944, 1.672], 4: [1.072, 1.629] },   // 鬼甲陣卒
    ghostfire: { 1: [0.94, 1.518], 2: [1.024, 1.725], 3: [1.255, 1.803], 4: [1.491, 1.61] },   // 鬼火
    goldkite: { 3: [0.96, 1.391], 4: [1.11, 1.483] },   // 金翎機鳶
    hazenewt: { 3: [0.973, 1.573], 4: [0.981, 1.472] },   // 赤霞火蠑
    icegolem: { 3: [0.958, 1.769], 4: [1.007, 2.024] },   // 玄冰石像
    jadeblossom: { 3: [0.905, 1.328], 4: [1.052, 1.324] },   // 瓊花樹靈
    jadecrane: { 3: [0.96, 1.325], 4: [0.948, 1.528] },   // 瑤池玉蚌
    jadegolem: { 1: [0.832, 1.404], 2: [1.026, 1.689], 3: [1.204, 1.608], 4: [1.64, 1.631] },   // 玉髓靈像
    jaderabbit: { 1: [1.309, 1.466], 2: [1.17, 1.688], 3: [1.415, 1.582], 4: [1.65, 2.114] },   // 玉兔精
    jiaoghost: { 2: [0.873, 1.981], 3: [1.247, 2.093], 4: [1.141, 2.048] },   // 鮫人怨靈
    lanternfish: { 2: [0.885, 1.674], 3: [1.3, 1.926], 4: [1.331, 2.105] },   // 深淵燈魚
    lavalizard: { 1: [1.041, 1.509], 2: [1.1, 1.775], 3: [1.388, 1.572], 4: [1.661, 1.458] },   // 赤焰螭
    letheguard: { 3: [1.041, 1.982], 4: [0.985, 2.035] },   // 忘川骨卒
    lizard: { 1: [0.923, 1.481], 2: [1.338, 2.019], 3: [1.328, 1.818], 4: [1.596, 1.737] },   // 熒光菌妖
    magmacolossus: { 3: [1.084, 1.394], 4: [1.5, 1.334] },   // 熔晶巨像
    maskshade: { 2: [0.897, 1.627], 3: [0.914, 1.894], 4: [1.066, 1.695] },   // 無面伶影
    mechbird: { 1: [1.303, 1.817], 2: [0.966, 1.266], 3: [1.207, 1.337], 4: [1.393, 1.349] },   // 機關木鳶
    meteorgolem: { 1: [0.907, 1.469], 2: [0.975, 1.492], 3: [1.256, 1.619], 4: [1.346, 1.553] },   // 隕石傀儡
    mirrorimp: { 2: [0.884, 1.563], 3: [0.926, 1.608], 4: [1.195, 1.666] },   // 碎鏡妖
    mirrormask: { 3: [1.073, 1.56], 4: [1.139, 1.51] },   // 照影伶
    mist: { 1: [1.052, 1.716], 2: [0.979, 1.92], 3: [1.526, 1.914], 4: [1.743, 1.818] },   // 霧妖
    ninesword: { 3: [1.024, 1.334], 4: [1.114, 1.443] },   // 九鋒劍靈
    oldsoldier: { 1: [1.106, 1.485], 2: [1.138, 1.777], 3: [1.754, 1.877], 4: [2.37, 1.702] },   // 古戰場亡兵
    oreghoul: { 3: [1.204, 1.562], 4: [1.515, 1.515] },   // 熔骨礦屍
    owl: { 1: [0.876, 1.411], 2: [1.117, 1.576], 3: [1.356, 1.821], 4: [1.589, 1.654] },   // 幽瞳梟
    peachspirit: { 1: [1.067, 1.235], 2: [1.056, 1.552], 3: [1.41, 1.428], 4: [1.55, 1.541] },   // 蟠桃樹精
    phantom: { 1: [1.065, 1.592], 2: [1.027, 1.354], 3: [1.459, 1.399], 4: [1.514, 1.29] },   // 幻影
    puppet: { 1: [1.355, 2.119], 2: [1.086, 1.62], 3: [1.356, 1.699], 4: [1.583, 1.92] },   // 偃甲傀儡
    rat: { 1: [0.845, 2.286], 2: [1.544, 2.063], 3: [1.507, 1.887], 4: [1.856, 1.67] },   // 噬石靈鼠
    redfox: { 1: [1.434, 1.912], 2: [0.938, 1.471], 3: [1.576, 1.307], 4: [1.887, 1.438] },   // 赤狐妖
    regretwisp: { 2: [0.948, 1.784], 3: [1.272, 1.918], 4: [1.301, 1.665] },   // 悔念
    scorpion: { 1: [0.938, 1.32], 2: [1.245, 1.62], 3: [1.362, 1.636], 4: [1.742, 1.538] },   // 晶毒蠍
    shadowblade: { 2: [0.921, 1.592], 3: [1.34, 1.876], 4: [1.274, 1.865] },   // 影武者
    shadowhound: { 3: [1.086, 1.43], 4: [1.217, 1.431] },   // 尋影犬
    shardwraith: { 3: [0.962, 1.385], 4: [1.193, 1.285] },   // 裂鏡魅
    skyguard: { 3: [1.134, 1.55], 4: [1.202, 1.911] },   // 天闕守衛
    snowfox: { 3: [1.006, 1.131], 4: [1.041, 1.17] },   // 寒髓雪蓮
    soullamp: { 3: [1.133, 1.704], 4: [1.096, 1.707] },   // 渡魂燈姬
    starbones: { 3: [1.012, 1.678], 4: [1.021, 1.559] },   // 望星枯骨
    starcarp: { 3: [0.933, 1.602], 4: [0.888, 1.793] },   // 天河星鯉
    starfox: { 1: [1.208, 1.427], 2: [1.146, 1.472], 3: [1.389, 1.515], 4: [1.754, 1.887] },   // 星狐
    starmoth: { 1: [1.131, 1.386], 2: [1.085, 1.718], 3: [1.416, 1.762], 4: [1.421, 1.738] },   // 星砂蛾
    starsteed: { 3: [0.954, 1.356], 4: [1.009, 1.485] },   // 觀星銅儀
    swirljelly: { 2: [0.883, 1.733], 3: [1.244, 1.903], 4: [1.231, 1.928] },   // 漩渦水母
    swordbamboo: { 3: [1.004, 1.173], 4: [0.982, 1.243] },   // 劍竹精
    swordcrow: { 1: [1.376, 1.259], 2: [1.083, 1.558], 3: [1.671, 1.584], 4: [2.02, 1.492] },   // 斷劍寒鴉
    swordghost: { 1: [1.189, 1.685], 2: [1.056, 1.76], 3: [1.754, 1.772], 4: [2.114, 1.485] },   // 劍客亡魂
    swordslave: { 1: [1.207, 1.434], 2: [1.182, 1.533], 3: [1.979, 1.714], 4: [2.333, 1.552] },   // 劍奴
    swordwisp: { 1: [1.275, 1.863], 2: [1.213, 1.735], 3: [1.536, 1.719], 4: [2.411, 1.622] },   // 劍魂
    tanuki: { 1: [0.959, 1.826], 2: [1.294, 1.486], 3: [1.609, 1.37], 4: [2.404, 1.464] },   // 化形狸
    thunderroc: { 3: [1.197, 1.506], 4: [1.282, 1.656] },   // 雷翼鵬
    tombguard: { 1: [1.127, 1.518], 2: [1.034, 1.559], 3: [1.176, 1.638], 4: [1.563, 1.643] },   // 陵墓石衛
    veindrake: { 3: [1.175, 1.309], 4: [1.177, 1.365] },   // 地心火蓮
    vine: { 1: [0.865, 1.81], 2: [1.243, 1.527], 3: [1.4, 1.566], 4: [1.613, 1.463] },   // 纏魂藤
    wardrum: { 1: [0.821, 1.372], 2: [1.129, 1.54], 3: [1.69, 1.511], 4: [2.162, 1.408] },   // 催陣鼓魂
    warhorse: { 1: [0.852, 1.397], 2: [0.901, 1.534], 3: [1.826, 1.536], 4: [2.052, 1.337] },   // 赤色戰馬魂
    wilddog: { 1: [0.884, 1.931], 2: [1.379, 1.554], 3: [1.416, 1.519], 4: [1.694, 1.646] },   // 噬魂野犬
    wildfox: { 1: [0.969, 1.902], 2: [1.136, 1.501], 3: [1.591, 1.438], 4: [2.18, 1.49] },   // 迷魂菇
    wisp: { 1: [0.845, 1.679], 2: [1.356, 1.892], 3: [1.489, 2.234], 4: [1.703, 1.945] },   // 遊魂燈
    wraith: { 1: [1.022, 1.868], 2: [1.004, 1.766], 3: [1.248, 1.812], 4: [1.469, 1.635] },   // 怨靈
    wreckbone: { 2: [1.059, 2.22], 3: [1.439, 2.547], 4: [1.402, 2.694] },   // 沉船骸兵
    xiacarp: { 1: [0.925, 1.541], 2: [1.008, 1.596], 3: [1.367, 1.919], 4: [1.53, 2.116] },   // 躍瀑金鯉
    xiacrab: { 1: [1.045, 1.848], 2: [0.969, 1.647], 3: [1.295, 2.035], 4: [1.724, 2.624] },   // 霞殼蟹
    xiacrane: { 1: [1.053, 1.466], 2: [1.128, 1.33], 3: [1.412, 1.459], 4: [1.529, 1.799] },   // 流霞仙鶴
    xiafox: { 1: [0.939, 1.271], 2: [0.989, 1.262], 3: [1.317, 1.382], 4: [1.62, 1.685] },   // 霞尾靈狐
    xiawisp: { 1: [0.836, 1.265], 2: [1.048, 1.467], 3: [1.408, 1.593], 4: [1.735, 1.793] },   // 霞光精魄
    zgeneral: { 1: [1.281, 1.704], 2: [1.106, 1.614], 3: [1.382, 1.797], 4: [1.604, 1.702] },   // 殭屍將
    zombie: { 1: [1.053, 1.4], 2: [1.24, 1.839], 3: [1.468, 2.027], 4: [1.617, 1.965] },   // 行屍
  },

  EL: {
    banneret: { 1: [0.6, 0.85], 2: [1.248, 0.89], 3: [2.425, 0.932], 4: [3.038, 0.885] },   // 帥旗亡魂
    beaconfire: { 3: [0.876, 1.031], 4: [1.049, 0.891] },   // 狼煙火魁
    bloodcoral: { 3: [1.218, 0.969], 4: [1.591, 0.958] },   // 千年血珊瑚
    boneknight: { 1: [0.57, 1.06], 2: [0.811, 0.904], 3: [1.529, 0.939], 4: [1.951, 0.855] },   // 玄骨劍將
    clockturtle: { 3: [0.926, 0.943], 4: [1.258, 0.944] },   // 千漏玄龜
    firesteed: { 3: [1.372, 0.855], 4: [1.719, 0.799] },   // 幽冥角駒
    foxguard: { 1: [1.205, 0.964], 2: [1.315, 0.73], 3: [1.991, 0.807], 4: [2.858, 0.785] },   // 白狐衛長
    gearspider: { 1: [0.78, 1.22], 2: [1.018, 0.8], 3: [1.823, 0.835], 4: [2.331, 0.839] },   // 機蛛母
    gearvine: { 3: [1.392, 0.714], 4: [1.891, 0.661] },   // 鐵心藤王
    hazenewt: { 3: [0.852, 0.945], 4: [1.049, 0.839] },   // 丹霞火蠑王
    icegolem: { 3: [0.896, 1.414], 4: [1.201, 1.299] },   // 萬年冰像
    jaderabbit: { 1: [0.92, 0.86], 2: [1.049, 0.791], 3: [1.488, 0.861], 4: [1.958, 0.847] },   // 月宮兔將
    jiaoghost: { 2: [0.702, 1.043], 3: [0.834, 1.304], 4: [1.156, 1.086] },   // 黑珠鮫后
    lanternfish: { 2: [1.125, 0.907], 3: [1.537, 1.124], 4: [1.916, 1.032] },   // 冥燈魚王
    mirrorimp: { 2: [0.75, 0.919], 3: [0.737, 1.105], 4: [1.148, 1.049] },   // 千鏡妖
    oreghoul: { 3: [1.18, 0.826], 4: [1.789, 0.749] },   // 礦脈屍王
    peachspirit: { 1: [1.03, 0.64], 2: [1.395, 0.769], 3: [2.136, 0.813], 4: [2.843, 0.727] },   // 蟠桃樹王
    puppet: { 1: [0.67, 1.28], 2: [0.61, 0.893], 3: [1.276, 0.909], 4: [1.835, 0.877] },   // 玄鐵傀儡
    rat: { 1: [0.81, 1.24], 2: [1.166, 1.166], 3: [2.029, 0.948], 4: [2.974, 0.832] },   // 金齒鼠王
    redfox: { 1: [1.45, 0.96], 2: [1.237, 0.801], 3: [2.366, 0.865], 4: [2.783, 0.8] },   // 赤狐夫人
    regretwisp: { 2: [1.157, 0.855], 3: [1.483, 1], 4: [1.957, 0.924] },   // 執念
    scorpion: { 1: [1.01, 1.02], 2: [1.122, 0.886], 3: [2.078, 0.838], 4: [2.979, 0.753] },   // 晶毒蠍后
    shadowhound: { 3: [1.669, 0.761], 4: [1.898, 0.743] },   // 影噬犬王
    starbones: { 3: [0.717, 1.058], 4: [0.861, 0.897] },   // 星袍骨王
    starmoth: { 1: [0.92, 0.91], 2: [1.177, 0.961], 3: [1.647, 1.086], 4: [1.797, 1] },   // 星砂蛾后
    swordbamboo: { 3: [1.001, 0.834], 4: [1.248, 0.77] },   // 萬刃竹王
    swordcrow: { 1: [1.24, 0.75], 2: [1.187, 0.782], 3: [1.8, 0.836], 4: [2.29, 0.778] },   // 寒鐵鴉王
    swordghost: { 1: [1.52, 0.64], 2: [1.788, 0.596], 3: [2.935, 0.627], 4: [3.971, 0.596] },   // 劍痴亡魂
    thunderroc: { 3: [1.142, 1.014], 4: [1.026, 0.991] },   // 九天雷鵬
    warhorse: { 1: [0.58, 0.82], 2: [1.322, 0.748], 3: [2.537, 0.799], 4: [2.871, 0.722] },   // 火鬃戰駒
    wilddog: { 1: [0.68, 1.23], 2: [1.187, 0.957], 3: [1.944, 0.926], 4: [2.632, 0.789] },   // 三目犬王
    wildfox: { 1: [1.11, 0.89], 2: [1.309, 0.782], 3: [2.49, 0.737], 4: [3.625, 0.677] },   // 紫霧菇王
    xiacarp: { 1: [1.14, 0.67], 2: [1.558, 0.719], 3: [2.406, 0.802], 4: [2.965, 0.723] },   // 龍門金鯉
    xiacrane: { 1: [0.83, 0.74], 2: [1.189, 0.713], 3: [1.457, 0.96], 4: [1.782, 0.913] },   // 千歲仙鶴
  },
  // 碎裂迴廊裡的異種（作者 2026-12-23：小怪改成隨機異種）：等級都拉到迴廊那一層，跟在老家遇到時差很多，另外寫一張，代替上面的 EL
  //   2026-12-26（作者）：跟 EL 一樣，第三輪乘 1.2、第四輪乘 1.28（46b 的裝備以後勝率到九成多，乘完大約 68%、62%）
  FIN: {
    banneret: { 3: [1.26, 1.295], 4: [1.639, 1.168] },   // 帥旗亡魂
    beaconfire: { 3: [1.118, 1.067], 4: [1.128, 0.955] },   // 狼煙火魁
    bloodcoral: { 3: [1.306, 1.079], 4: [1.613, 1.12] },   // 千年血珊瑚
    boneknight: { 3: [1.091, 1.264], 4: [1.258, 1.087] },   // 玄骨劍將
    clockturtle: { 3: [0.922, 1.181], 4: [1.312, 1.11] },   // 千漏玄龜
    firesteed: { 3: [1.36, 0.998], 4: [1.679, 0.897] },   // 幽冥角駒
    foxguard: { 3: [1.032, 1.184], 4: [1.37, 1.071] },   // 白狐衛長
    gearspider: { 3: [1.372, 1.115], 4: [1.734, 1.038] },   // 機蛛母
    gearvine: { 3: [1.476, 0.813], 4: [1.666, 0.771] },   // 鐵心藤王
    hazenewt: { 3: [1.056, 1.056], 4: [1.121, 0.982] },   // 丹霞火蠑王
    icegolem: { 3: [0.859, 1.532], 4: [1.102, 1.586] },   // 萬年冰像
    jaderabbit: { 3: [1.087, 1.114], 4: [1.413, 1.005] },   // 月宮兔將
    jiaoghost: { 3: [0.888, 1.332], 4: [0.899, 1.267] },   // 黑珠鮫后
    lanternfish: { 3: [1.353, 1.188], 4: [1.616, 1.21] },   // 冥燈魚王
    mirrorimp: { 3: [0.702, 1.227], 4: [0.957, 1.15] },   // 千鏡妖
    oreghoul: { 3: [0.911, 1.018], 4: [1.401, 0.91] },   // 礦脈屍王
    peachspirit: { 3: [1.529, 1.005], 4: [1.901, 0.907] },   // 蟠桃樹王
    puppet: { 3: [0.988, 1.208], 4: [1.32, 1.088] },   // 玄鐵傀儡
    rat: { 3: [1.443, 1.155], 4: [1.859, 1.092] },   // 金齒鼠王
    redfox: { 3: [1.205, 1.189], 4: [1.293, 1.076] },   // 赤狐夫人
    regretwisp: { 3: [1.344, 1.196], 4: [1.577, 1.105] },   // 執念
    scorpion: { 3: [1.418, 1.142], 4: [1.798, 1.014] },   // 晶毒蠍后
    shadowhound: { 3: [1.354, 0.97], 4: [1.513, 0.895] },   // 影噬犬王
    starbones: { 3: [0.864, 1.092], 4: [0.941, 0.949] },   // 星袍骨王
    starmoth: { 3: [1.101, 1.374], 4: [1.193, 1.226] },   // 星砂蛾后
    swordbamboo: { 3: [1.14, 0.977], 4: [1.255, 0.902] },   // 萬刃竹王
    swordcrow: { 3: [0.927, 1.195], 4: [1.039, 1.057] },   // 寒鐵鴉王
    swordghost: { 3: [1.509, 0.945], 4: [1.795, 0.893] },   // 劍痴亡魂
    thunderroc: { 3: [0.91, 1.208], 4: [0.958, 1.112] },   // 九天雷鵬
    warhorse: { 3: [1.423, 1.122], 4: [1.472, 1.004] },   // 火鬃戰駒
    wilddog: { 3: [1.475, 1.108], 4: [1.702, 1.005] },   // 三目犬王
    wildfox: { 3: [1.389, 1.033], 4: [1.748, 0.908] },   // 紫霧菇王
    xiacarp: { 3: [1.526, 1.024], 4: [1.788, 0.998] },   // 龍門金鯉
    xiacrane: { 3: [1.05, 1.137], 4: [1.217, 1.126] },   // 千歲仙鶴
  },
  // 每一格可以寫一個數字（生命、攻擊一起乘），也可以寫 [生命, 攻擊] 分開乘。key：'hp' 或 'atk'
  mul(kind, id, c, key) { let v = BOSS117.at((ENC117[kind] || {})[id], c); if (Array.isArray(v)) v = v[key === 'atk' ? 1 : 0]; return Number.isFinite(v) ? v : 1; },
  // 幾隻一起來時每一隻再乘多少，[一隻, 兩隻, 三隻]，分兩人隊和三人隊（2026-12-22 作者：一、兩、三隻的勝率只能差十分左右，落單的兇一點、成群的弱一點）
  GRP: { 2: { hp: [1.588, 1.2, 0.947], atk: [1.588, 1.18, 0.928] }, 3: { hp: [1.858, 1.24, 0.961], atk: [1.726, 1.26, 0.942] } },
  // 同夥（不是帶頭的那隻）再乘多少：人多的隊伍讓同夥多分擔一點攻擊，難度才不會全壓在帶頭那隻的一下重擊上
  ADD: { 2: { hp: 0.9, atk: 1.6 }, 3: { hp: 1, atk: 2 } },
  add(np, key) { const v = (ENC117.ADD[np > 2 ? 3 : 2] || {})[key]; return Number.isFinite(v) ? v : 1; },
  grp(nf, np, key) { const v = ((ENC117.GRP[np > 2 ? 3 : 2] || {})[key] || [])[Math.max(1, Math.min(3, nf)) - 1]; return Number.isFinite(v) ? v : 1; },
};
// 隊伍平均比異種、頭目自己的等級高的時候，每高一級多幾成（最多算 max 級；一般妖物反過來，每高一級弱一點）。
// 2026-12-31 作者：不管打誰，多練五級 +5%、十級 +10%（mob、one 兩列是這次加的）
// 2026-12-22 作者：多練五級、十級，異種勝率只加 5、10%，頭目、比武只加 3～5、5～10%。再往上練就不再跟著變強
const OVER117 = {
  max: 10, el: { 1: [0, 0.026], 2: [0, 0.011], 3: [0, 0.008], 4: [0, 0.0055] }, boss: { 1: [0, 0.024], 2: [0, 0.015], 3: [0, 0.008], 4: [0, 0.004] },   // 每高一級 [生命, 攻擊] 多幾成，照第幾輪
  ar: { 1: [0, 0.012], 2: [0, 0.0075], 3: [0, 0.0045], 4: [0, 0] },   // 比武：看出戰的人平均比對手高幾級
  mob: { 1: [-0.003, -0.003], 2: [-0.008, -0.008], 3: [-0.008, -0.008], 4: [-0.008, -0.008] },   // 一般妖物：隊伍比那一層高幾級，每高一級弱幾成（負的），練高以後才會明顯好打
  // 有幾隻照上面那一列，高 5 級、高 10 級會差太多（隊伍剛好在那個等級換裝備、學新招），另外寫（{ 對手: { 輪: [生命, 攻擊] } }，比武是 ar 加月份）
  one: {
    skywolf: { 1: [0, 0.008] },   // 天狼星獸
    zombieking: { 1: [0.022, 0.037] },   // 殭屍王
    lavagolem: { 1: [0, 0.019], 2: [0, 0.008], 4: [0, 0.008] },   // 熔岩石魔
    yandemon: { 2: [0, 0.008] },   // 劍心魔
    xiadragon: { 2: [0, 0.028] },   // 流霞蛟王
    colossus: { 2: [0, 0.033] },   // 偃甲巨像
    frostfox: { 3: [0, 0.022] },   // 玄霜木后
    starmoth: { 1: [0, 0.012] },   // 星砂蛾后
    xiacarp: { 1: [0, 0.006] },   // 龍門金鯉
    redfox: { 1: [0, 0.033] },   // 赤狐夫人
    boneknight: { 1: [0, 0.055] },   // 玄骨劍將
    jiaoghost: { 2: [0, 0.008] },   // 黑珠鮫后
    swordcrow: { 2: [0, 0.005] },   // 寒鐵鴉王
    ar7: { 1: [0, 0.028] },   // 七月的海老大
  },
  arK(party, L) { const T = (OVER117.one['ar' + Arena.m] || {})[BOSS117.cyc()] || BOSS117.at(OVER117.ar, BOSS117.cyc()), n = Math.max(0, Math.min(OVER117.max, party.reduce((s, id) => s + State.lv(id), 0) / Math.max(1, party.length) - L)); return [1 + T[0] * n, 1 + T[1] * n]; },
  // 這一隻要乘的 [生命, 攻擊]
  k(b, r) {
    const wild = !b.boss && !b.el86, fl = wild && Explore.floorDef ? Explore.floorDef() : null, T = !wild && (OVER117.one[b.id] || {})[BOSS117.cyc()] || BOSS117.at(b.boss ? OVER117.boss : b.el86 ? OVER117.el : OVER117.mob, BOSS117.cyc()), n = T ? Math.max(0, Math.min(OVER117.max, Explore.avgLv(r) - Math.max(b.L || 1, (fl && fl.lv) || 0))) : 0;
    return n > 0 ? [1 + T[0] * n, 1 + T[1] * n] : [1, 1];
  },
};
(function () {
  if (typeof Elite100 === 'undefined' || !Elite100.setup) return;
  const st0 = Layers.below('Elite100.setup', 'v117tune', Elite100);
  Layers.add('Elite100.setup', 'v117tune', function (b, r) {
    try {
      if (b && r && !r.arena && !b._e100 && Elite100.story(b) && !Elite100.wild(b)) {
        const cap = ELITE117.cap(b.id, BOSS117.cyc());
        if (cap != null) {
          b._e100 = true;
          const f = Explore.floorDef ? Explore.floorDef() : null;
          const L = Math.min(Elite100.floorMax(f), cap);
          if (L > (b.L || 0)) Elite100.relv(b, L);
          return;
        }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v117tune story', e); }
    return st0.apply(this, arguments);
  }, Elite100);
})();

(function () {
  if (typeof Explore === 'undefined' || !Explore.passiveAuras) return;
  const pa0 = Layers.below('Explore.passiveAuras', 'v117tune', Explore);
  Layers.add('Explore.passiveAuras', 'v117tune', function (b) {
    try {
      const r = Explore.run;
      if (b && b.boss && !b._k117 && r && !r.arena && !(b.d && b.d.arena)) {
        b._k117 = true;
        const c = BOSS117.cyc();
        const ov = OVER117.k(b, r), kh = (b.d && b.d.h245 ? Hide245.hpK(b, r) : BOSS117.mul(b.id, c, 'hp') * BOSS117.HP) * ov[0], ka = BOSS117.mul(b.id, c, 'atk') * BOSS117.atkK(b.id, c) * ov[1], kd = BOSS117.mul(b.id, c, 'def');
        if (kh !== 1) { b.hp = Math.round(b.hp * kh); b.hpMax = Math.round(b.hpMax * kh); }
        if (ka !== 1 && Number.isFinite(b.atk)) b.atk *= ka;
        if (kd !== 1 && Number.isFinite(b.def)) b.def *= kd;
        const ks = BOSS117.skK(b.id, c), sh = BOSS117.at(BOSS117.SHELL[b.id], c);
        if (sh) b.shell = sh;
        const sf = BOSS117.at(BOSS117.SOFT[b.id], c); if (sf) b.soft242 = sf;
        const t3 = r.party.length > 2 ? BOSS117.at(BOSS117.TRIO[b.id], c) : null;
        if (t3) { b.hp = Math.round(b.hp * t3[0]); b.hpMax = Math.round(b.hpMax * t3[0]); b.atk *= t3[1]; }
        if (ks !== 1) b.sk117 = ks;   // 招式傷害倍率（上面 BOSS117.SK）
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v117tune', e); }
    const out = pa0.apply(this, arguments);
    // 帶鑰匙的異種：裡面幾層（v86 標上異種、v100 換等級）做完以後再乘
    try {
      const r = Explore.run;
      if (b && b.el86 && !b.boss && !b._e117 && r && !r.arena) {
        b._e117 = true;
        const c = BOSS117.cyc(), k = ELITE117.mul(b.id, c), w = Elite100.wild(b);
        const kh = k * (w ? ELITE117.wild(b.id, c, 'hp') : 1), ka = k * (w ? ELITE117.wild(b.id, c, 'atk') : 1);
        if (kh !== 1) { b.hpMax = Math.max(1, Math.round(b.hpMax * kh)); b.hp = Math.max(1, Math.round(b.hp * kh)); }
        if (ka !== 1) b.atk *= ka;
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v117tune elite', e); }
    // 2026-12-21：隨機遇到的戰鬥另外乘（ENC117）。先做 v99hp 的生命縮放（做過的那一隻 v99hp 會跳過），倍率才不會被那一帶的生命上限吃掉
    try {
      const r = Explore.run;
      if (b && b.enc && !b.boss && !b._m117 && r && !r.arena) {
        b._m117 = true;
        if (Explore._hp99) HP99.apply(b, r);
        const c = BOSS117.cyc();
        const nf = 1 + (b.adds || []).length, np = (r.party || []).length, ov = OVER117.k(b, r);
        for (const x of [b, ...(b.adds || [])]) {
          if (!x || x.boss) continue;
          const T = !x.el86 ? 'MOB' : r.area && r.area.fin && ENC117.FIN[x.id] ? 'FIN' : 'EL';
          const gk = (key) => ENC117.mul(T, x.id, c, key) * (b.el86 ? 1 : ENC117.grp(nf, np, key) * (x === b ? 1 : ENC117.add(np, key)));   // 異種帶同夥的不照成群的規矩（EL 那張表就是連同夥一起量的）
          const kh = gk('hp') * ov[0], ka = gk('atk') * ov[1];
          if (kh !== 1) { x.hpMax = Math.max(1, Math.round(x.hpMax * kh)); x.hp = Math.max(1, Math.round(x.hp * kh)); }
          if (ka !== 1 && Number.isFinite(x.atk)) x.atk *= ka;
        }
      }
    } catch (e) { Dbg.err(e, 'v117mob'); }
    return out;
  }, Explore);
})();

// ===== [v132pity] 異種的保底：同一種妖物打倒 5 隻以上，下一次在牠出沒的樓層遇怪一定是牠的異種，打倒異種後重新算 =====
// 用途：2026-12-17 使用者要求「在地圖上已經打死異種的原型 5 隻以上，下一次遇怪必定遇到對應的異種，打死後重置次數」。
//  ・G.elite132 { 妖物id: 打倒幾隻 }：在祕境打倒有異種的一般妖物（不是異種的那一隻）就 +1；打倒牠的異種歸零（包 Bestiary.kill；比武、重播不算）
//  ・遇怪時（Explore.ngElite 擲完以後）這一層出沒的妖物裡有累積到 PITY132.N 隻的，這一場一定是牠的異種（好幾種都到了就挑最多的那種）；
//    包 Explore.encounter 換成那一隻（等級照這一層的寫法），這一場不再擲帶鑰匙異種的 25%（v101key）。不在牠出沒的樓層就照平常遇怪
//  ・逃走、打輸沒有打倒，次數不歸零，下一次在牠的樓層遇怪還是牠
//  ・舊存檔沒有 G.elite132，用到時從 0 開始；新的一輪是新的存檔，從 0 開始（不帶過去）
//  ・無頭模擬（sim63 等）也會走這裡，異種會遇得比較多，戰鬥報告要重跑
const PITY132 = { N: 5 };
const Pity132 = {
  g() {
    if (typeof G === 'undefined' || !G) return null;
    if (!G.elite132 || typeof G.elite132 !== 'object') G.elite132 = {};
    return G.elite132;
  },
  live(r) { return !!(r && !r.arena && !(r.area && r.area.town) && !(typeof RP66 !== 'undefined' && RP66.real)); },
  // 這一層出沒的妖物（等級照這一層的寫法）
  floorList() {
    const f = typeof Explore !== 'undefined' && Explore.floorDef ? Explore.floorDef() : null;
    return ((f && f.enemies) || []).map(x => (Array.isArray(x) ? { id: x[0], L: x[1] } : { id: (x && x.id) || x }));
  },
  // 這一層有沒有到保底的：回傳 { id, L } 或 null
  due(r) {
    const M = Pity132.g();
    if (!M || !Pity132.live(r) || typeof Elite86 === 'undefined' || (r.area && r.area.fin)) return null;   // 碎裂迴廊每一場都是隨機的異種
    let best = null;
    const hid = KEY101.hide(r);   // v192：帶鑰匙的異種還不能出現時先不算保底，次數留著
    for (const m of Pity132.floorList()) if (Elite86.isVar(m.id) && !hid.includes(m.id) && (M[m.id] || 0) >= PITY132.N && (!best || M[m.id] > M[best.id])) best = m;
    return best;
  },
};
if (typeof window !== 'undefined') window.Pity132 = Pity132;

(function () {
  if (typeof Explore === 'undefined' || typeof Bestiary === 'undefined' || !Explore.ngElite || !Explore.encounter || !Bestiary.kill) return;
  const warn = (e) => { if (typeof console !== 'undefined') console.warn('v132pity', e); };
  // 遇怪：擲完平常的異種以後，到保底的這一場記下是哪一種
  const ng0 = Layers.below('Explore.ngElite', 'v132pity', Explore);
  Layers.add('Explore.ngElite', 'v132pity', function () {
    const o = ng0.apply(this, arguments);
    try { const m = Pity132.due(Explore.run); if (m) return Object.assign({}, o, { p132: m.id }); } catch (e) { warn(e); }
    return o;
  }, Explore);
  // 換成那一種的異種
  const enc0 = Layers.below('Explore.encounter', 'v132pity', Explore);
  Layers.add('Explore.encounter', 'v132pity', function (spec, opts, loot) {
    if (!opts || !opts.p132) return enc0.apply(this, arguments);
    const o = Object.assign({}, opts), id = o.p132;
    delete o.p132;
    try {
      const m = Pity132.floorList().find(x => x.id === id);
      if (m) {
        delete o.k101; delete o.k101on;
        return enc0.call(this, Object.assign({}, m), Object.assign(o, { elite: true, el86: true }), loot);
      }
    } catch (e) { warn(e); }
    return enc0.call(this, spec, o, loot);
  }, Explore);
  // 打倒：一般的那一隻 +1，異種歸零
  const k0 = Layers.below('Bestiary.kill', 'v132pity', Bestiary);
  Layers.add('Bestiary.kill', 'v132pity', function (b) {
    const out = k0.apply(this, arguments);
    try {
      const M = Pity132.g();
      if (b && M && Pity132.live(Explore.run) && typeof Elite86 !== 'undefined' && Elite86.isVar(b.id)) {
        if (b.el86) M[b.id] = 0;
        else M[b.id] = (M[b.id] || 0) + 1;
      }
    } catch (e) { warn(e); }
    return out;
  }, Bestiary);
})();

// ===== [v134retry] 打輸了、對手的生命不到三成：戰鬥結算多一個「重新挑戰」，回到開打前的樣子原地再打，次數不限 =====
// 用途：2026-12-17 使用者要求「打王輸了、王的血量低於 1/4，看戰報時可以選重新挑戰，恢復到挑戰前的狀態（藥品等），然後原地挑戰一次；不挑戰就回客棧」。
//   2026-12-21 作者：「只要王的血量低於30%，戰敗後可以無限連續戰鬥」：門檻 1/4 → 0.3，重新挑戰的那一場再輸、王還不到三成，可以再重來，次數不限
//   2026-12-22 作者：一般妖物、異種也可以，只要場上所有敵人的生命平均不到三成（倒下的算 0，逃走的不算）；頭目照舊只看頭目自己
//  ・Explore.startBattle 的 v134retry 層（在 v66replay 裡面，v100bgm 和其他層外面）：開打前記下 G（日誌除外）、
//    這一趟外出的狀態 Explore.run（地圖、戰鬥、紀錄除外）、這一場的 spec 和 opts
//  ・戰敗演完的「戰鬥結算」（battle-07.js 的 Fall42.next）問 Retry134.can：對手的生命（Retry134.left）不到 RETRY134_HP、
//    不是比武、不是重播，就多一個「重新挑戰」，原本的「繼續」改叫「回客棧」（照原本的流程回去）
//  ・按重新挑戰（Retry134.go）：G 和外出狀態換回開打前（藥品、生命、體力、真氣、這一趟撿到的東西、經驗都回到那時候），
//    外出日誌照舊（多寫一行），戰敗時收著的通知丟掉，然後用同樣的 spec、opts 再開打。
//    重來的那一場開打時又記一份（就是換回來的開打前的樣子），所以再輸、王還不到三成時可以再重來（2026-12-21 起不限次數；以前只能一次）
//  ・無頭模擬不演戰敗、不跳結算，也不記開打前的樣子，所以戰鬥工具的結果不受影響
//  ・v153（2026-12-19 使用者要求「當選擇跟王重來時，可以調整戰法以及自動補血的設定」）：按重新挑戰先開一個小視窗（Retry134.setup），
//    選戰法和自動補血（預設是現在的設定），按「開始挑戰」才重來；G 換回開打前以後，再套上這裡選的兩項
const RETRY134_HP = 0.3;   // 2026-12-21 作者：1/4 → 30%
const Retry134 = {
  snap: null,
  pick: null,     // v153：重新挑戰前選的戰法、自動補血
  SKIP: { area: 1, battle: 1, encounter: 1, log: 1 },
  clone(v) {
    if (typeof structuredClone === 'function') return structuredClone(v);
    return JSON.parse(JSON.stringify(v));
  },
  // 外出狀態的複本：只複製一般的值（getter 是算出來的、函式和畫面元素不複製）
  runCopy(r) {
    const o = {};
    for (const k of Object.keys(r)) {
      if (Retry134.SKIP[k]) continue;
      const ds = Object.getOwnPropertyDescriptor(r, k);
      if (!ds || ds.get || ds.set || typeof ds.value === 'function') continue;
      o[k] = ds.value;
    }
    try { return Retry134.clone(o); } catch (e) { Dbg.err(e); }
    const out = {};
    for (const k in o) { try { out[k] = Retry134.clone(o[k]); } catch (e) { Dbg.err(e); } }
    return out;
  },
  take(spec, opts) {
    Retry134.snap = null;
    const r = Explore.run;
    if (!r || r.arena || r.rp66 || r.over || Explore.headless || typeof document === 'undefined' || typeof G === 'undefined' || !G) return;
    const id = typeof spec === 'string' ? spec : Array.isArray(spec) ? spec[0] : spec && spec.id;
    const d = id && typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null;
    if (!d || d.arena) return;
    const g = Object.assign({}, G); delete g.journal;
    let sp = spec; try { sp = JSON.parse(JSON.stringify(spec)); } catch (e) { Dbg.err(e); }
    Retry134.snap = { r, id, name: d.name, g: JSON.stringify(g), run: Retry134.runCopy(r), keys: Object.keys(r), spec: sp, opts: Object.assign({}, opts || {}), used: false };   // used：按過重新挑戰（防連點）；2026-12-21 起重來的那一場也能再重來
  },
  can(r, b) {
    const s = Retry134.snap;
    if (!s || s.used || !r || !b || s.r !== r || Explore.run !== r || r.arena || r.rp66 || r.over) return false;
    const k = Retry134.left(b);
    return k > 0 && k < RETRY134_HP;
  },
  // 對手還剩幾成生命：頭目看自己，一般妖物、異種看全部的平均
  left(b) {
    const L = (b.boss ? [b] : [b, ...(b.adds || []).filter((a) => a && !a.fled)]).filter((x) => Number(x.hpMax) > 0);
    return L.length ? L.reduce((s, x) => s + Math.max(0, Number(x.hp) || 0) / x.hpMax, 0) / L.length : 0;
  },
  noteHTML(b) {
    const nm = !b.boss && b.adds && b.adds.length ? '牠們' : U.esc(b.name);
    return `<p class="hint">${nm}已經傷得很重了。重新挑戰的話，大家會回到開打前的樣子，用掉的藥也會補回來。</p>`;
  },
  // v153：重新挑戰前選戰法、自動補血
  setup() {
    const s = Retry134.snap;
    if (!s || s.used) return;
    Retry134.pick = { tactic: TACTICS[G.tactic] ? G.tactic : 'balanced', healAt: HEAL_AT_OPTS.includes(G.healAt) ? G.healAt : 0.5 };
    UI.modal(Retry134.setupHTML(), [{ text: '回客棧', fn: () => { Retry134.pick = null; Fall42.finish(); } }, { text: '開始挑戰', cls: 'primary', fn: () => Retry134.go() }], { noClose: true, cls: 'r134-box' });
  },
  setupHTML() {
    const P = Retry134.pick, nm = U.esc(Retry134.snap ? Retry134.snap.name : '');
    const heal = HEAL_AT_OPTS.map((v) => `<button class="fchip ${P.healAt === v ? 'on' : ''}" data-act="r134set" data-k="healAt" data-v="${v}" title="有人的生命低於 ${Math.round(v * 100)}% 時自動補血">${Math.round(v * 100)}%</button>`).join('');
    return `<h2>重新挑戰${nm}</h2>
      <div class="p33-rows r134-set">
        ${P33.tacRow(P.tactic, () => 'data-act="r134set" data-k="tactic"')}
        <div class="p33-row"><span class="p33-k">自動補血</span><span class="p33-v p33-ops">${heal}</span></div>
      </div>`;
  },
  go() {
    const s = Retry134.snap, r = Explore.run;
    if (!s || s.used || !r || s.r !== r) return;
    s.used = true;
    UI.closeModal();
    // 戰敗演出收掉；收著的通知是輸掉那一場的，不放了
    if (typeof Fall42 !== 'undefined') {
      clearTimeout(Fall42.timer); clearTimeout(Fall42.relT);
      Object.assign(Fall42, { cur: null, hold: 0, held: [], wait: false, achv: false, noLose: false });
      const blk = document.getElementById('fall42'); if (blk) blk.remove();
    }
    // G 換回開打前（同一個物件，日誌照舊）
    const g = JSON.parse(s.g);
    for (const k of Object.keys(G)) if (k !== 'journal' && !(k in g)) delete G[k];
    for (const k of Object.keys(g)) if (k !== 'journal') G[k] = g[k];
    // v153：重新挑戰前選的戰法、自動補血（G 換回開打前以後才套上）
    const P = Retry134.pick; Retry134.pick = null;
    if (P) { if (TACTICS[P.tactic]) G.tactic = P.tactic; if (HEAL_AT_OPTS.includes(P.healAt)) G.healAt = P.healAt; }
    // 外出狀態換回開打前：開打後才多出來的欄位拿掉，其他照複本蓋回去
    for (const k of Object.keys(r)) {
      if (Retry134.SKIP[k] || s.keys.includes(k)) continue;
      const ds = Object.getOwnPropertyDescriptor(r, k);
      if (ds && (ds.get || ds.set)) continue;
      delete r[k];
    }
    Object.assign(r, Retry134.clone(s.run));
    r.battle = null; r.encounter = null; r.over = false;
    try { if (typeof RP66 !== 'undefined') { RP66.clearFx(); RP66.syncG(); } } catch (e) { Dbg.err(e); }
    Explore.anim.enemyIn = 1;
    Explore.log(`大家重新整頓好，再一次向${s.name}挑戰！`, 'boss');
    if (P) Explore.log(`戰法「${TACTICS[G.tactic].name}」，生命低於 ${Math.round(G.healAt * 100)}% 自動補血。`, 'dim');
    try { if (typeof Journal !== 'undefined' && Journal.exLine) Journal.exLine(`↺ 重新挑戰${s.name}`); } catch (e) { Dbg.err(e); }
    try { UI.renderTop(); } catch (e) { Dbg.err(e); }
    Explore.startBattle(s.spec, Object.assign({}, s.opts));   // 開打時 v134retry 層又記一份，再輸還可以重來
  },
};
(function () {
  if (typeof Explore === 'undefined' || typeof Layers === 'undefined') return;
  const sb0 = Layers.below('Explore.startBattle', 'v134retry', Explore);
  Layers.add('Explore.startBattle', 'v134retry', function (spec, opts) {
    try { Retry134.take(spec, opts); } catch (e) { Retry134.snap = null; if (typeof console !== 'undefined') console.warn('v134retry', e); }
    const out = sb0.apply(this, arguments), s = Retry134.snap, b = Explore.run && Explore.run.battle;
    if (s && b && b.el86) s.name = b.name;   // 異種有自己的名字
    return out;
  }, Explore);
})();
// v153：重新挑戰的小視窗裡點戰法、自動補血
UI.onAct('r134set', function (a, ds, el) {
  const P = Retry134.pick;
  if (!P) return;
  if (ds.k === 'tactic' && TACTICS[ds.v]) P.tactic = ds.v;
  if (ds.k === 'healAt' && HEAL_AT_OPTS.includes(+ds.v)) P.healAt = +ds.v;
  const box = el && el.closest('.r134-set');
  if (!box) return;
  box.querySelectorAll('[data-act="r134set"]').forEach((b) => b.classList.toggle('on', b.dataset.k === 'tactic' ? b.dataset.v === P.tactic : +b.dataset.v === P.healAt));
  const d = box.querySelector('.ex-tac-desc'); if (d) d.textContent = TACTICS[P.tactic].desc;
}, 'v134retry');

// ===== [v157storyel] 劇情裡的異種：救墨羽的鐵脊狗王、蘇嵐在劍冢遇到的無名劍意 =====
// 用途：2026-12-19 使用者要求「救墨羽的劇情 4/2 才開始，那時隊伍已經很強，只打三目犬王不合理；改成只在劇情遇到的異種（像赤鱗蜥王），後面類似的也一樣」
//  ・兩隻都是新的妖物（ENEMIES），整種都算異種（ELITE86.OWN），平常的樓層不會出現；圖鑑多兩格
//  ・鐵脊狗王：folk.js 的「樹上的獵戶」那一戰。等級照舊至少 樓層等級＋2，另外至少到出門隊伍的平均等級＋2（StoryEl157.lv），打到一半會叫野狗來幫忙
//  ・無名劍意：dungeon.js 的「劍冢」那一戰（Lv42 不變，以前打的是玄骨劍將）。打贏的處理在 explore.js 的 EX_AFTER.qing_sword；
//    它身上沒有鑰匙，古墓深層的鑰匙只在玄骨劍將身上（作者 2027-01-02，原本打贏會另外給一把）
//  ・各個對照表（名字、說明、出沒、招式、屬性、種族、叫聲、大小、異種的小特徵）都在這裡補上
const StoryEl157 = {
  // 劇情異種的等級：至少 min，也至少到這一趟隊伍的平均等級 +2
  lv(min) {
    const r = Explore.run, avg = r && r.party && r.party.length ? Elite100.avgLv(r) : 0;
    return Math.min(State.maxLv(), Math.max(min, Math.round(avg) + 2));
  },
  E: {
    packlord: { name: '鐵脊狗王', spr: 'dog', L: 18, tags: ['beast'], hp: 1.4, atk: 1.1, pal: { o: '#160c08', a: '#5a4a44', b: '#2e2420', e: '#ff3020', w: '#e8dcc8', 1: '#b8bcc4' } },
    swordwill: { name: '無名劍意', spr: 'ghost', L: 42, tags: ['ghost'], atk: 1.1, pal: { o: '#0a0e16', h: '#28344c', w: '#eef4ff', e: '#9ae0ff', r: '#4a6a9a', a: '#d0dcf0', b: '#a0b4d0', 1: '#c8f0ff', 2: '#ffffff' } },
  },
};
Object.assign(ENEMIES, StoryEl157.E);
Object.assign(ELITE86.OWN, {
  packlord: ['鐵脊狗王', '山腳下那群野狗的頭子，背上的鬃毛一根一根豎著，硬得會扎手。牠帶著狗群咬死了村裡的羊，還把獵戶困在樹上好幾天。'],
  swordwill: ['無名劍意', '荒山古墓的亂石堆裡插滿了斷劍，時間久了，就養出了一股劍意。沒有人知道是哪一位前輩留下來的。它不認人，只認出劍的那隻手。'],
});
Object.assign(ELITE86.ART, {
  packlord: { fx: [['spikes', 0.35, 0.75, 4, 2.6, 0, '1']] },
  swordwill: { fx: [['flame', 0.5, 3, 2.2], ['shards', [[0.08, 0.35, 2.4], [0.92, 0.3, 2.4], [0.88, 0.72, 2]]]] },   // 身邊飄著幾片斷劍
});
Object.assign(BESTIARY_INFO, {
  packlord: '那群野狗的頭子，比一般的野狗大上一圈。',
  swordwill: '亂石堆裡的一股劍意，看不見人，只聽得到一句「拔劍」。',
});
Object.assign(BESTIARY_WHERE, { packlord: ['g1', 'g2'], swordwill: ['g4', 'g5'] });
Object.assign(MSK42.T, { packlord: [['撲倒撕咬', 0]], swordwill: [['劍氣縱橫', 1]] });
Object.assign(ELITE100.SK, { packlord: ['仰天長嚎', 1, 'call', 'wilddog'], swordwill: ['一劍問心', 0, 'seal'] });
Object.assign(EL56.MON, { packlord: 'mu', swordwill: 'jin' });
Object.assign(RACE112.TAG, { packlord: ['beast'], swordwill: ['ghost'] });
Object.assign(VOICE41.id, { packlord: 'bark', swordwill: 'wail' });
Object.assign(VOICE41.sub, { packlord: 'big', swordwill: 'blade' });
SIZE58.byId = Object.assign(SIZE58.byId || {}, { packlord: 72, swordwill: 70 });
if (typeof window !== 'undefined') window.StoryEl157 = StoryEl157;

// ===== [v160res] 一般妖物各自的定身、中毒、弱化抗性；幾隻王、異種、妖物完全不受某一種 =====
// 用途：作者 2026-12-20 第 4、5 項。抗性表 [抗定, 抗毒, 抗弱]，數字是那一種狀態沒中的機率（0～1），讀的地方在 battle-08 v65bal 的 Res65.own
// - 一般妖物每一隻照名字、種類、來歷寫自己的抗性，一隻一行理由。強度大致跟原本一樣，
//   定身多半 0～0.2，岩石、機關 0.3 上下，又大又重的再高一點；中毒照種類（亡者、鬼、岩石、機關不會中毒，精怪一半），
//   野獸、草木、水族多半只有一點；弱化原本全是 0，現在練過武、守著命令的有一點，大多數還是 0
// - 異種（一般妖物的異種，和整種都是異種的赤鱗蜥王、百屍陣、鐵脊狗王、無名劍意）照舊再多一些抗定（Res65.varStun）
// - 第 5 項，完全不受某一種（寫 1）的有這幾隻
//   王有四隻：劍心魔不會被定住，燼心地龍不會中毒，畫戟戰魂和破陣鬼將不會被弱化
//   異種四隻（VAR160，打到異種版本才用）：執念不會被定住，丹霞火蠑王不會中毒，玄鐵傀儡和帥旗亡魂不會被弱化
//   妖物六隻：漩渦水母、負漏玄龜不會被定住，晶毒蠍、迷魂菇不會中毒，陵墓石衛、回聲傀儡不會被弱化（牠們的異種也一樣）
// - 熔岩石魔、殭屍王、玄尾妖狐沒動（一周目早期的王，作者說殭屍王之後再測）。靠定身破解機制的王（巨鰲、千悔魘、天樞……）不給完全定不住，
//   劇情裡一定要打的異種（赤鱗蜥王、百屍陣、鐵脊狗王、無名劍意）也不給完全不受
// - 王只寫要改的那一種，其他寫 null（照 battle-08 原本的頭目表）。霧妖這類 RACE112.NO_POISON 照舊不會中毒
Object.assign(Res65.MOB160, {
  // —— 後山採石場、水晶石窟、熔岩深淵 ——
  rat: [0, 0.2, 0],             // 什麼都啃的石場老鼠，吃慣了髒東西，稍微不怕毒
  bat: [0, 0, 0],               // 普通的蝙蝠，什麼都不抗
  beetle: [0.3, 1, 0.1],        // 背殼硬得像石頭；蠱本來就是養毒的蟲，不會中毒
  lizard: [0.1, 0.3, 0],        // 菌絲一纏一大片，切斷一截還會動；菌傘會分解一點毒
  cavelizard: [0, 0.1, 0],      // 吃河魚的普通蜥蜴
  cavelord: [0, 0.2, 0.1],      // 蜥王（整種異種，抗定另外加）；鱗片紅得發黑，活得夠久，有一點底子
  crystalgolem: [0.3, 1, 0.2],  // 晶石長出手腳，沒有血肉，也沒有力氣可以洩
  scorpion: [0, 1, 0],          // 尾刺上就是晶毒，自己的毒都不怕了，別的毒也不怕
  lavalizard: [0.1, 0.3, 0],    // 在熔岩裡游泳，毒進去一部分就被體內的火燒掉
  emberling: [0.15, 0.5, 0],     // 一團火焰精魂，抓不太住；精怪，毒只進得去一半
  // —— 墓園、古墓 ——
  wisp: [0.1, 1, 0],           // 飄來飄去的亡魂，定身符不容易貼上
  wilddog: [0, 0.1, 0],         // 餓急了什麼都吃的野狗
  vine: [0.1, 0.3, 0],         // 吸了陰氣的老藤，砍斷一截還在纏
  owl: [0, 0.5, 0],             // 貓頭鷹妖，精怪，毒只進得去一半
  zombie: [0.1, 1, 0.2],        // 死人不會中毒，也不知道痛，力氣不太會洩
  ghostfire: [0.15, 1, 0],       // 墳頭上飄忽的火，抓不太住
  skeleton: [0.1, 1, 0.2],      // 骨頭裡還記得生前的操練，架式不容易亂
  ghoul: [0, 1, 0],             // 吃腐肉屍變的狗，不會中毒
  wraith: [0.1, 1, 0.1],       // 怨氣不散的亡魂，困在原地也不肯低頭
  horde: [0, 1, 0],             // 百屍陣（整種異種，抗定另外加；劇情要打，不再加別的）
  tombguard: [0.3, 1, 1],       // 石人靠陵裡的封印驅動，力氣是封印給的，不會被弱化
  boneknight: [0.1, 1, 0.2],    // 將軍的副將，死後還穿著骨甲擺架式
  zgeneral: [0.15, 1, 0.2],      // 身經百戰的猛將，屍變後力氣大，不容易定住也不容易洩力
  // —— 狐仙古林、青丘 ——
  tanuki: [0, 0.5, 0],          // 愛惡作劇的狸貓精，精怪，毒只進得去一半
  wildfox: [0.1, 1, 0],         // 自己就是毒菇，不會中毒；菇群擠成一片，有一點難定住
  bamboospirit: [0.1, 0.5, 0.1], // 竹子有韌性，壓彎了還會彈回來
  mist: [0.3, 1, 0],            // 白霧凝成的，抓不住也毒不到
  foxfire: [0.15, 0.5, 0],       // 飄在溪谷上的狐火，抓不太住
  redfox: [0, 0.5, 0.1],        // 修行百年的赤狐，心神比一般狐狸穩
  foxguard: [0.1, 0.5, 0.2],    // 守祭壇的白狐武士，練過武，招路不容易被看穿
  phantom: [0.15, 1, 0],        // 幻術變出來的影子，定不太住也毒不到
  // —— 偃師地宮 ——
  cograt: [0.3, 1, 0.1],        // 掃地的機關鼠，齒輪做的，不會中毒
  puppet: [0.3, 1, 0.2],        // 木甲護衛，只照最後一道命令動，力氣不會洩
  mechbird: [0.15, 1, 0.1],      // 竹片做的木鳶，比別的機關輕，比較容易定住
  gearspider: [0.3, 1, 0.1],    // 檢修水車的機關蜘蛛，八條腿抓得很牢
  // —— 孤峰劍冢 ——
  swordwisp: [0.15, 1, 0.1],     // 劍意化成的光點，抓不太住
  swordghost: [0.1, 1, 0.3],    // 至死都在等對手的劍客，劍意不散，招路很難被看穿
  swordslave: [0.1, 1, 0.1],    // 被劍意牽著走的白骨
  swordcrow: [0, 0.5, 0],       // 寒鴉，精怪，毒只進得去一半
  // —— 摘星台 ——
  starfox: [0, 0.5, 0],         // 追流星的狐狸，精怪，毒只進得去一半
  jaderabbit: [0, 0.5, 0],      // 月宮跑下來的兔子，精怪，毒只進得去一半
  meteorgolem: [0.35, 1, 0.2],  // 天外隕石化成的傀儡，比一般石像更沉
  starmoth: [0, 0.5, 0],        // 追星光的大蛾，精怪，毒只進得去一半
  // —— 虎牢古關 ——
  oldsoldier: [0.1, 1, 0.2],    // 守了千年城門的亡兵，站崗站慣了
  warhorse: [0.1, 1, 0],       // 失去主人的戰馬，跑起來不容易攔住
  banneret: [0.1, 1, 0.3],      // 至死不肯放下軍旗的旗手，手很難鬆開
  wardrum: [0.15, 1, 0.1],       // 只剩一面鼓和一雙手，鼓聲一直催
  // —— 流霞仙島、雲頂瑤池 ——
  xiacrab: [0.3, 1, 0.1],       // 殼硬的螃蟹，夾子一合就不放
  xiacrane: [0, 0.5, 0],        // 守島的仙鶴，精怪，毒只進得去一半
  peachspirit: [0.15, 0.5, 0.1], // 老桃樹的根扎得很深，不容易定住
  xiafox: [0, 0.5, 0],          // 偷乾糧的靈狐，精怪，毒只進得去一半
  xiawisp: [0.15, 1, 0],         // 晚霞凝成的精魄，抓不太住，毒不到
  jadegolem: [0.3, 1, 0.2],     // 天上掉下來的玉石像，沒有血肉
  xiacarp: [0.1, 0.5, 0.1],     // 逆著瀑布往上跳的金鯉，一股勁不肯停
  // —— 歸墟 ——
  wreckbone: [0.1, 1, 0.1],     // 泡在海裡的水手骨頭，還握著船槳不放
  jiaoghost: [0.1, 1, 0],      // 只剩哭聲的鮫人，飄忽不定
  swirljelly: [1, 0.2, 0],      // 海眼漩渦的碎片，一直在轉，停下來就散了，所以定不住
  lanternfish: [0, 0.2, 0],     // 深海的魚，什麼都吞過，稍微不怕毒
  deepeel: [0.15, 0.2, 0.1],     // 身子長得能繞迴廊一圈，定住一段，別段還在動
  // —— 鏡淵 ——
  mirrorimp: [0.1, 1, 0],       // 鏡子碎片飛出來的小妖，不會中毒
  shadowblade: [0.1, 1, 0.2],  // 學會拿刀的倒影，招式跟你一樣，不容易看穿
  regretwisp: [0.1, 1, 0],     // 說不出口的後悔變成的霧
  echopuppet: [0.3, 1, 1],      // 力氣是打它的人給的，它只是原封不動還回去，所以弱化不了
  maskshade: [0.1, 1, 0.1],    // 戲台上的影子，演誰像誰
  // —— 三周目的天闕、熔爐、黃泉、雪庭、天淵……——
  cloudspirit: [0.15, 1, 0],     // 軟軟涼涼的雲，抓不太住，毒不到
  thunderroc: [0.1, 0.2, 0.1],  // 在雷雲裡築巢的大鵬，身子壯
  skyguard: [0.35, 1, 0.3],     // 守天闕大門的石像，盔甲曬了幾千年，很難撼動
  chimepuppet: [0.3, 1, 0.1],   // 掃地擦窗的傀儡，照著從前的習慣一直做
  clockturtle: [1, 1, 0.2],     // 替天闕記日子的老龜，一步一滴從來沒停過，定不住
  veindrake: [0.1, 0.3, 0],    // 根扎在火脈上的紅蓮，毒進去一部分就被地火燒掉
  magmacolossus: [0.4, 1, 0.2], // 岩漿冷了又熱長出來的巨像，又大又重
  soullamp: [0.1, 1, 0.1],     // 提燈等人的女鬼，等了很久，心思很定
  letheguard: [0.1, 1, 0.2],   // 纏著鐵鍊巡渡口的骨頭兵
  snowfox: [0.1, 0.3, 0],       // 吸寒氣長大的雪蓮，冷得毒也走得慢
  frostmoth: [0, 0.2, 0],       // 翅膀像冰片的大蛾，有一點不怕毒
  armillspider: [0.3, 1, 0.1],  // 背著渾天儀的機關蜘蛛，每隻腳都對著一顆星
  goldkite: [0.15, 1, 0.1],      // 金箔和機簧做的鳶，比較輕
  abysssword: [0.15, 1, 0.3],    // 練劍練到忘了自己是誰的劍客，劍招很難被看穿
  ninesword: [0.15, 1, 0.1],    // 九把劍纏在一起，說不清哪一把才是本體，很難全部定住
  starcarp: [0.1, 0.5, 0],      // 天河游下來的鯉魚，精怪，毒只進得去一半
  starsteed: [0.35, 1, 0.1],    // 觀星台的銅渾天儀，沒人轉也會自己轉
  ghostarmor: [0.15, 1, 0.3],    // 古陣裡的陰兵，排著陣，甲裡沒有身體
  bonedrum: [0.15, 1, 0.1],      // 骨頭拼成的戰鼓，鼓聲一響就停不下來
  jadecrane: [0.3, 0.5, 0.1],   // 大玉蚌，殼一合就很難撬動
  jadeblossom: [0.15, 0.5, 0],   // 開滿瓊花的老樹，根深
  abyssjiao: [0.1, 0.5, 0.1],   // 海眼最深處的螭，游起來沒有聲音
  abysscrab: [0.35, 1, 0.1],    // 殼硬得像礁石的老蟹
  mirrormask: [0.1, 1, 0.1],   // 臉是一面鏡子的戲子
  shardwraith: [0.15, 1, 0],     // 碎鏡拼回來的魅，碎片一散就抓不住
  oreghoul: [0.15, 1, 0.1],      // 骨頭被岩漿泡成礦石的礦屍，很沉
  firesteed: [0.1, 1, 0],      // 拉空車的火駒，一直在跑
  icegolem: [0.35, 1, 0.2],     // 冰封了幾百年的石像，冰裡的石頭更硬
  gearvine: [0.3, 1, 0.1],      // 把齒輪當骨頭的藤妖，跟機關一樣不會中毒
  swordbamboo: [0.1, 0.5, 0.1], // 斷劍旁長出來的竹子，有竹子的韌性
  starbones: [0.1, 1, 0.1],     // 仰頭看星星的老術士骨頭
  beaconfire: [0.15, 0.5, 0.1],  // 燒了幾百年都沒熄的烽火
  hazenewt: [0.1, 0.3, 0],      // 火蠑螈，毒進去一部分就被身上的熱燒掉
  bloodcoral: [0.15, 0.5, 0.1], // 長在海溝底下的珊瑚樹，根扎在石頭上
  shadowhound: [0.1, 0.1, 0],   // 找影子的白狗，嗅覺靈，一直在動
  // —— 劇情裡的整種異種 ——
  packlord: [0, 0.1, 0.1],      // 野狗的頭子（抗定另外加；劇情要打，只多一點）
  swordwill: [0, 1, 0.2],       // 一股劍意，看不見人，毒不到（抗定另外加）
  // —— 王：只寫完全不受的那一種 ——
  yandemon: [1, null, null],    // 劍心魔：劍無歸的心魔，出劍連一點猶豫都沒有，定身的法術定不住它（它的機制不靠定身破解）
  emberwyrm: [null, 1, null],   // 燼心地龍：後山所有的火都從牠的心跳流出來，毒還沒進身體就被燒乾了
  halberdsoul: [null, null, 1], // 畫戟戰魂：越打越狂，力氣只會越來越大，弱化不了
  wargeneral: [null, null, 1],  // 破陣鬼將：最後一個沒聽到鳴金收兵的將軍，到現在還在衝鋒，弱化不了
});
// 異種：同一個 id 打到異種版本時另外用的（只寫跟一般版本不同的那一種）
Object.assign(Res65.VAR160, {
  regretwisp: { stun: 1 },      // 執念：放不下的悔念越積越深，怎麼定都定不住
  hazenewt: { poison: 1 },      // 丹霞火蠑王：背上的晚霞紅得像要滴下來，毒一沾上就被燒乾
  puppet: { weak: 1 },          // 玄鐵傀儡：木甲外面又包一層玄鐵，力氣不會洩
  banneret: { weak: 1 },        // 帥旗亡魂：扛主帥大旗的旗手，旗在人在，手絕對不鬆
});

;
// ===== [v166heart] 紅綃的情焰舞：一紅一粉兩道火焰，物理一段、術法一段；好感加情誼 90 起每 10 點強一階，220 時最高 ×2.6 =====
// 用途：作者 2026-12-20「旋袖改成一招靠好感度決定攻擊的招術：火屬性，基礎倍率 1.5，好感度越高攻擊越高，讓她變成戀愛型少女的感覺」；
//   同一天改名「情焰舞」，再改成「好感 90 以上後每 10 好感度加一些，到 220 時剛好最高」「攻擊兩次，物理一次、術法一次，特效是一紅一粉兩道火焰」
//  ・招式本身寫在 battle-08 SK69 的 add('hongxiao', …)；這裡把 mul 換成會跟著好感變的值
//  ・好感算 aff 加 affx（好感滿 100 以後多出來的情誼，Aff.add 記的；220 是滿心再加 120，也就是三顆金心）：
//    90 以下 ×2.0；90 起每滿 10 點加一階，220 是第 13 階，等於 Heart166.TOP。每階加 (TOP − 2.0) ÷ 13，現在是 +0.046
//  ・2026-12-21 作者決定（docs/完整戰鬥平衡報告-2026-12-20.md 第七節）：最高階固定 ×3（以前跟著所有夥伴最強的單體攻擊招，是呂布轅門射戟的 ×3.9，
//    好感 220 時紅綃排第一；呂布轅門射戟改成 4.2 以後也不再連動）
//  ・2026-12-30：1.5～3 改成 2.0～2.6（作者：各人的倍率不要差太多，見 battle-10 的 SK97）
//  ・倍率是兩段加起來的總和（跟多段招式一樣）：Explore.memberDo 的 v166heart 層把這招拆成兩次出手，
//    第一段照武力算的物理攻擊、紅色火焰；第二段照靈力算的術法攻擊、粉色火焰，各打一半。第二段不再扣真氣、不再喊招式名稱，
//    打同一個目標（目標倒了就換下一個），主將倒下就不打第二段
//  ・這一層排在重播紀錄（v66replay/wrap）裡面、其他層外面（battle-11 比那些層晚載入，表要跟登記先後一致）：
//    屬性、裝備的追加效果、被動觸發每一段各算一次，等於真的出手兩次；重播只記一次出手
//  ・魄升級（Soul.scale）是在出招時照 mul 乘上去的，所以升級以後下限、上限一起變大
//  ・在第二次羈絆事件（好感 60）學會（story-08 BOND76），學會時是 ×2.0；說明照目前的好感寫出倍率。特效在 art-08 [v166flame]
const Heart166 = {
  NAME: '情焰舞', FROM: 90, STEP: 10, FULL: 220, BASE: 2, TOP: 2.6,
  top() { return Heart166.TOP; },
  max(base) { return Math.round(Math.max(base, Heart166.top()) * 100) / 100; },
  // 紅綃對主角的好感加情誼
  love() {
    const c = typeof G !== 'undefined' && G && G.companions ? G.companions.hongxiao : null;
    return c ? (c.aff || 0) + (c.affx || 0) : 0;
  },
  // 第幾階：FROM 以下 0，之後每滿 STEP 加一，FULL 封頂
  step() {
    const n = (Heart166.FULL - Heart166.FROM) / Heart166.STEP;
    return Math.max(0, Math.min(n, Math.floor((Heart166.love() - Heart166.FROM) / Heart166.STEP)));
  },
  mul(base) {
    const n = (Heart166.FULL - Heart166.FROM) / Heart166.STEP;
    return Math.round((base + (Heart166.max(base) - base) * Heart166.step() / n) * 100) / 100;
  },
};
(function () {
  const d = CHAR_SKILLS.hongxiao, s = d && (d.skills || []).find((x) => x && x.name === Heart166.NAME);
  if (!s) return;
  let base = s.mul || Heart166.BASE;
  Object.defineProperty(s, 'mul', { get() { return Heart166.mul(base); }, set(v) { if (Number.isFinite(v)) base = v; }, enumerable: true, configurable: true });
  Object.defineProperty(s, 'desc', { get() { return `紅袖燃起一紅一粉兩道火焰，打向一個敵人兩次（物理一次、術法一次）：火屬性攻擊 ×${s.mul}。紅綃對你的心意越深，火燒得越旺（最高 ×${Heart166.max(base)}）`; }, set() { }, enumerable: true, configurable: true });
  s.dual166 = true;
  EL56.SKILL[Heart166.NAME] = 'huo';
  DESC75['hongxiao|' + Heart166.NAME] = ['一紅一粉兩道火焰隨著心意越燒越旺', `打向一個敵人兩次，物理一次、術法一次，都是火屬性。紅綃對你的好感越高，打得就越重，好感滿了以後的情誼也算進去（最高 ×${Heart166.top()}）`];

  // 出手：拆成物理、術法兩段（這一層在重播紀錄裡面、其他層外面，裡面的屬性、裝備、被動每一段各算一次）
  const E = Explore;
  const md0 = Layers.below('Explore.memberDo', 'v166heart', E);
  Layers.add('Explore.memberDo', 'v166heart', function (id, plan) {
    const k = plan && plan.kind === 'skill' ? plan.skill : null;
    const r = E.run, b = r && r.battle;
    if (!k || !k.dual166 || !b) return md0.apply(this, arguments);
    const half = (k.mul || Heart166.BASE) / 2;
    const one = Object.assign({}, k, { type: 'atk', mul: half, vfx: 'qingyan166r' });
    const info = md0.call(this, id, Object.assign({}, plan, { skill: one })) || {};
    if (r.over || !(b.hp > 0)) return info;
    // 第二段：不扣真氣、不喊招式名稱，紀錄改寫成「第二道火焰」
    const two = Object.assign({}, k, { type: 'mag', mul: half, vfx: 'qingyan166p', qi: 0, once: false });
    const name = State.name(id), lg = E.log, co = E.callout;
    let info2 = null;
    E.callout = function () {};
    E.log = function (text) {
      if (typeof text === 'string' && text.indexOf('使出「' + Heart166.NAME + '」') >= 0) {
        const m = text.match(new RegExp('對(.+?)使出「' + Heart166.NAME + '」'));
        arguments[0] = text.replace(new RegExp('^' + name + '(對.+?)?使出「' + Heart166.NAME + '」'), `${name}的第二道火焰${m ? '燒向' + m[1] : '跟著燒過去'}`);
      }
      return lg.apply(this, arguments);
    };
    try { info2 = md0.call(this, id, Object.assign({}, plan, { skill: two })); }
    finally { E.log = lg; E.callout = co; }
    if (info2) { info.ko = !!(info.ko || info2.ko); info.crit = !!(info.crit || info2.crit); }
    return info;
  }, E);
})();
if (typeof window !== 'undefined') window.Heart166 = Heart166;

;
// ===== [v170summon] 奇袋鈴：祕境裡搖響就叫出奇袋商；魄商店 50 魄不限次數，行商、夜行貨郎偶爾帶（2500 文） =====
// ============================================================
//  v170（2026-12-21 作者：「魄商店新增奇貨商召喚的道具，可以無限購買，玩家可以自行召喚奇貨商（藥品，祕境中使用）。
//        一個 50 魄。偶爾的行商、換貨郎也會有，價格等同 50 魄（2500 文）」）
//  ・新的藥品「奇袋鈴」（POTIONS.qidailing，稀世，旗標 `qd170`）：出發設定的「藥品」框可以放（battle-10 的 Pot100.carryable），
//    「自動」不挑它（`noAuto`，Pot100.autoPick）
//  ・祕境裡點道具欄的奇袋鈴「搖鈴」：扣一個，奇袋商馬上出現，跟平常遇到的一樣挑袋子（Bag110.start，每種袋子各一個）；不花時間、體力
//    城鎮、比武、頭目地盤、沒有妖物的樓層（Bag110.place，跟平常奇袋商不出現的地方一樣）、戰鬥中、
//    正在跟奇袋商交易（r.qd110on）時不能用：按鈕變灰、寫原因，不扣道具（Summon170.why）
//    道具欄怎麼列、怎麼用寫在 ui-02.js 的 v39bag（Bag39.items／why／use／open 直接改，呼叫這裡）
//  ・魄商店：50 魄一個，不限次數（PO_SHOP.goods，per: 0）；滑鼠停在上面的說明在 ui-04.js 的 SHOP65.tip
//  ・行商：來的那天 25% 帶一個，2500 文（state.js 的 State.rollMarket 呼叫 merchantPick，存在 G.market.qd170；
//    ui.js 的 UI.tabMarket 呼叫 marketHTML；按鈕 buyQd170）
//  ・夜行貨郎：每一擔 12% 多帶一個，值 2500 文（inn-04.js 的 Barter65.roll 呼叫 barterPick；Barter65.value 讀 POTIONS 的 worth）；
//    「幫我挑」不會把手上的奇袋鈴拿去換（BARTER65.keep）
//  ・無頭模擬（Explore.headless）：搖鈴照樣叫出奇袋商，走 Bag110.headless（錢夠就抽一個穩重的袋子）
//  ・存檔：數量在 G.potions，行商的貨在 G.market.qd170（舊存檔沒有＝沒帶），不用另外補預設值
// ============================================================
const SUMMON170 = {
  id: 'qidailing',
  worth: 2500,       // 行商、夜行貨郎的價錢（等於 50 魄）
  soul: 50,          // 魄商店：一個幾魄（不限次數）
  merchantP: 0.25,   // 行商來的那天帶一個的機會
  barterP: 0.12,     // 夜行貨郎每一擔多帶一個的機會
  SAY: '他喘著氣，把袋子往地上一放。「鈴一響，我就知道有生意上門了。老規矩，三個袋子，一個一千文。裡面裝什麼別問我，袋子會自己挑主人。」',
};
if (!POTIONS[SUMMON170.id]) POTIONS[SUMMON170.id] = {
  name: '奇袋鈴', tier: 4, qd170: true, noAuto: true, worth: SUMMON170.worth,
  desc: '在祕境裡搖響，奇袋商就會循著鈴聲找來。',
};

const Summon170 = {
  have() { return (G && G.potions && G.potions[SUMMON170.id]) || 0; },
  give(n) { G.potions = G.potions || {}; G.potions[SUMMON170.id] = (G.potions[SUMMON170.id] || 0) + (n || 1); },
  // 不能搖鈴的原因（空字串＝可以）。數量在 Bag39.why 先看過
  why(r) {
    r = r || Explore.run;
    if (!r || r.over) return '不在外面';
    if (r.arena) return '這裡不能用';
    if (r.battle || r.encounter) return '打完再用';
    if (r.qd110on || Anim110.cur) return '奇袋商已經在這裡了';
    if (!r.area || r.area.town) return '城鎮裡叫不來';
    const f = Explore.floorDef(r);
    if (f && f.lair39) return '頭目的地盤裡叫不來';
    if (!Bag110.place(r)) return '這裡叫不來';
    return '';
  },
  // 搖鈴：扣一個，奇袋商出現（不花時間、體力）
  use(k) {
    const r = Explore.run, id = k || SUMMON170.id;
    if (!r || Summon170.why(r) || !((G.potions[id] || 0) > 0)) return false;
    G.potions[id]--;
    r.qd170n = (r.qd170n || 0) + 1;
    Anim110.snd('swing_bell');
    Explore.log(`你搖響了「${POTIONS[id].name}」，清脆的鈴聲在四周迴盪開來。（剩 ${G.potions[id]} 個）`, 'good');
    Explore.log('沒過多久，一個背著一大串布袋的矮胖男人循著鈴聲小跑過來。', 'mark');
    Bag110.start(r, SUMMON170.SAY);
    return true;
  },

  // —— 行商（市集頁，每月 4、8 日和節慶） ——
  merchantPick() { return Math.random() < SUMMON170.merchantP ? { qty: 1, price: SUMMON170.worth } : null; },
  marketHTML(m) {
    const x = m && m.qd170; if (!x) return '';
    const id = SUMMON170.id, p = POTIONS[id], sold = !(x.qty > 0);
    return `<div class="shop-item">${UI.potionIcon(id)}<div><b>探索道具・${p.name}</b>${Tier.potionBadge(id)}<small>${p.desc}・持有 ${Summon170.have()}</small></div><button class="btn sm" data-act="buyQd170" ${sold ? 'disabled' : UI.lack({ money: x.price })}>${sold ? '已售出' : `${x.price.toLocaleString()} 文`}</button></div>`;
  },
  buyMarket() {
    const x = G.market && G.market.qd170;
    if (!x || !(x.qty > 0) || !(G.money >= x.price)) return false;
    G.money -= x.price; x.qty--;
    Summon170.give(1);
    return true;
  },

  // —— 夜行貨郎：每一擔偶爾多一個（R 是那一擔的種子亂數，每台瀏覽器結果一樣） ——
  barterPick(R) { return R() < SUMMON170.barterP ? { k: 'p', id: SUMMON170.id, n: 1 } : null; },
};
if (typeof window !== 'undefined') window.Summon170 = Summon170;

// —— 圖示：金色小鈴，繫一圈紅繩，頂上一個繩圈 ——
(function () {
  const { renderSpec, fxGlint } = Icon51;
  const spec = [(P) => {
    P.l(9.6, 4.6, 12, 1.8, 'b', 1.4).l(12, 1.8, 14.4, 4.6, 'b', 1.4);
    P.e(12, 9.8, 5.6, 5.2, 'a');
    P.t(6.4, 9.8, 17.6, 9.8, 20, 17.4, 'a').t(6.4, 9.8, 20, 17.4, 4, 17.4, 'a');
    P.r(3.4, 16.6, 17.2, 2.2, 'A');
    P.r(5.6, 12.4, 12.8, 1.6, 'b');
    P.e(12, 20.4, 2.2, 2, 'k');
    P.l(9.2, 7.8, 7.6, 14.8, 'h', 1.2, true);
  }, { a: '#e2aa3a', b: '#b8382c' }, fxGlint([[13, 2], [2, 6]], '#fff6c8')];
  ICON38['pot:' + SUMMON170.id] = { canvas: () => renderSpec(spec, 16) };
})();

// —— 魄商店（異香丹後面）、夜行貨郎「幫我挑」不拿 ——
(function () {
  if (!PO_SHOP.goods.some(g => g.id === SUMMON170.id)) {
    const at = PO_SHOP.goods.findIndex(g => g.id === POT100.scent);
    PO_SHOP.goods.splice(at < 0 ? PO_SHOP.goods.length : at + 1, 0, {
      id: SUMMON170.id, cost: SUMMON170.soul, per: 0, name: () => POTIONS[SUMMON170.id].name,
      get icon() { return I38.img('pot:' + SUMMON170.id, 18, 'in38'); },
      give: () => Summon170.give(1),
    });
  }
  if (!BARTER65.keep.includes(SUMMON170.id)) BARTER65.keep.push(SUMMON170.id);
})();

// —— 行商的按鈕 ——
UI.onAct('buyQd170', function () {
  if (Summon170.buyMarket()) {
    UI.toast(`向行商買下了「${POTIONS[SUMMON170.id].name}」（持有 ${Summon170.have()}）`, 'good');
    UI.renderTop(); UI.renderTabBody();
  } else UI.toast('銀兩不足！', 'bad');
}, 'v170summon');

;
// ===== [v186knack] 不擅長打架的夥伴，對上某一隻頭目的時候有奇效 =====
// 用途：`KNACK186[頭目][夥伴]`：這位夥伴的招式會打亂這隻頭目的特性（作者 2026-12-22：不是每個人都會打，但是偶爾要有奇效）
//  ・on 哪些招式算、want 自動戰鬥什麼時候該出這一招、go 做什麼（回傳要寫進戰鬥紀錄的一句）、say 開打時說的一句話
//  ・殘影（echo_）跟本尊一樣算；比武不算
//  ・屍毒瘴氣（二周目殭屍王）：屍毒越積越多，藥品又變質，要靠補血的招式把屍毒逼出來。所有會補血的人都可以，不分是誰（數字在 VAR97.T 的 gas、pot）
//  ・b.calm186：特性停到第幾回合｜b.open186：{ to, k } 到第幾回合為止，全隊打牠的傷害乘多少
const KNACK186 = {
  zombieking: {
    baizhi: { on: ['銀針回春'], when: (b) => !!Knack186.gas(b), go: (b) => { b.calm186 = b.round + 1; return '銀針封住了大家的穴道，屍毒暫時滲不進來。'; }, say: '屍氣別多吸。藥瓶都收起來，一打開就壞了。我用針。' },
  },
  ferrylord: {
    huiming: { on: ['甘露齋湯', '醍醐灌頂'], want: (b) => !(b.calm186 >= b.round), go: (b) => { b.calm186 = b.round + 1; return '禪師低聲念起經文，河上的亡魂停下來聽，飄向青燈的少了一大半。'; },
      say: '這條河上，還有這麼多人沒有過去。貧僧送他們一程。' },
  },
  frostfox: {
    miao: { on: ['藤蔓纏繞'], go: (b) => { if (!(b.clones > 0) && b.calm186 >= b.round) return ''; b.clones = 0; b.calm186 = b.round + 1; return '藤蔓鑽進雪地，纏住冰樹底下猛地一拔，冰樹嘩啦啦全倒了！'; },
      say: '那幾棵樹沒有根，是硬插在雪裡的。青苗拔得動。' },
  },
  guiao: {
    qiushui: { on: ['漁叉', '拋網'], go: (b) => { if (!b.swirl) return ''; b.swirl = Math.max(0, b.swirl - 2); return '這一下正好打在水流交會的地方，漩渦慢了下來。'; },
      say: '看水色，漩渦的邊上有一條縫。交給我。' },
  },
  deepwhale: {
    haire: { on: ['潮聲'], want: (b) => (b.press || 0) >= 3, go: (b) => { if (!b.press) return ''; b.press = 0; b.calm186 = b.round + 1; b.open186 = { to: b.round + 4, k: 1.5 }; return '古鯨停了下來，跟著哼了一聲。四周的潮水一層一層往後退，繃緊的厚皮也鬆了下來。'; },
      say: '這個聲音，我以前在燈塔上聽過。牠是在跟著我的歌唱。' },
  },
  qianhui: {
    tiangu: { on: ['桂花糖水'], want: (b) => b.round % 4 === 0 && !(b.calm186 >= b.round), go: (b) => { b.calm186 = b.round + 3 - (b.round + 3) % 4; for (const k in b.charm) delete b.charm[k]; b.open186 = { to: b.round + 2, k: 1.3 }; return '桂花的香味飄過鏡面，鏡子裡的人抽了抽鼻子，一個個回過神來。'; },
      say: '一直看別人後悔的事，看得我嘴巴都發苦了。來，先喝一口甜的！' },
  },
  wargeneral: {
    ruyan: { on: ['驚堂木'], go: (b) => { if (!b.drum) return ''; b.drum = Math.max(0, b.drum - 3); return '醒木拍在兩聲鼓點中間，鬼將的戰鼓整個亂了拍子。'; },
      say: '打鼓的最怕旁邊有人搶拍子。這個我會。' },
  },
  shalai: {
    aishan: { on: ['彎刀旋舞'], go: (b) => { if (!b.sog) return ''; b.sog = 0; b.calm186 = b.round; b.open186 = { to: b.round + 1, k: 1.3 }; return '彎刀順著風向一掃，堆起來的砂就全散了。'; },
      say: '沙海的砂丘，順著風推才推得動！這個我從小就會！' },
  },
};
const Knack186 = {
  of(b, id) {
    if (!b || !b.boss || (b.d && b.d.arena)) return null;
    const x = KNACK186[String(b.id).replace(/^echo_/, '')], k = x && x[id];
    return k && (!k.when || k.when(b)) ? k : null;
  },
  gas(b) { const v = b && b.v97; return v && v.gas ? v.gas : 0; },
  heals: { heal: 1, regen: 1, cleanse: 1 },
  // 自動戰鬥：現在該不該換成這一招（救人、補血優先；封氣、真氣不夠、次數用完就不換）
  plan(id, b, r, plan) {
    if (!b || !r || r.over || !plan || b.hp <= 0) return plan;
    const k = Knack186.of(b, id), gas = Knack186.gas(b) && (b.gas186 || 0) >= 3;   // 屍毒積了三層就該逼出來
    if (!gas && !(k && k.want && k.want(b))) return plan;
    const s = plan.kind === 'skill' ? plan.skill : null, p = plan.kind === 'potion' ? POTIONS[plan.potion] : null;
    if ((s && ['revive', 'heal'].includes(s.type)) || (p && (p.revive || p.reviveAll))) return plan;
    const m = Brew.stOf(b, id); if (m && m.seal > 0) return plan;
    const t = Skills.actives(id).find(a => (gas ? Knack186.heals[a.type] : k.on.includes(a.name)) && !(a.once && b.used[id + ':' + a.name]) && Explore.qiLeft(id, r) >= Explore.qiCost(a));
    return t ? { kind: 'skill', skill: t } : plan;
  },
  start(r) {
    const b = r && r.battle; if (!b || b.say186) return;
    b.say186 = true;
    for (const id of r.party) { const k = Knack186.of(b, id); if (k && k.say && Skills.actives(id).some(s => k.on.includes(s.name))) Explore.log(`${State.name(id)}：「${k.say}」`, 'good'); }
  },
};
{
  const md0 = Layers.below('Explore.memberDo', 'v186knack', Explore);
  Layers.add('Explore.memberDo', 'v186knack', function (id, plan) {
    const r = Explore.run, b = r && r.battle;
    if (b) Knack186.start(r);
    const out = md0.apply(this, arguments);
    if (b && b.gas186 && plan && plan.kind === 'skill' && plan.skill && Knack186.heals[plan.skill.type]) { b.gas186 = 0; Explore.log('大家身上的屍毒都被逼了出來，終於喘得過氣了。', 'good'); }
    const k = b && r.battle === b && b.hp > 0 && plan && plan.kind === 'skill' && plan.skill && Knack186.of(b, id);
    if (k && k.on.includes(plan.skill.name)) { const t = k.go(b, r, id); if (t) Explore.log(t, 'skill'); }
    return out;
  }, Explore);
  const he0 = Layers.below('Explore.hitEnemy', 'v186knack', Explore);
  Layers.add('Explore.hitEnemy', 'v186knack', function (raw, ...rest) {
    const b = Explore.run && Explore.run.battle, o = b && b.open186;
    return he0.call(this, o && b.round <= o.to ? raw * o.k : raw, ...rest);
  }, Explore);
  const ap0 = autoPlan;
  autoPlan = function (id, b, r) {   // eslint-disable-line no-global-assign
    return Knack186.plan(id, b, r, ap0.apply(this, arguments));
  };
}

// ===== [v189doll] 替劫木偶：輸給一般妖物、異種時用掉一個，留在原地繼續走 =====
// 用途：2026-12-22 作者：「行商、古頑童、換貨商可以低機率換到珍品：替身娃（看有沒有更好的名字），當跟普通怪物/異種怪物戰鬥失敗時，
//   消耗一個，可以體力減半/生命恢復3成留在原地」「要消耗藥品格」
//  ・藥品（POTIONS.tijie，珍品，旗標 `doll189`）：要放進出發設定的「藥品」格帶出門才有用，佔一格，「自動」不挑它（noAuto）
//  ・輸了以後的戰鬥結算（battle-07 的 Fall42.next）多一個按鈕：用掉一個，這一場當作沒打贏（沒有經驗和戰利品），
//    每個人剩下的體力減半（DOLL189.sta），全員站起來、生命是上限的三成（DOLL189.hp），留在原地，撿到的東西都還在。頭目、比武不能用
//  ・來源：行商（來的那天，G.market.dl189）、古玩童（KID_GOODS.doll189，offers 另外抽）、夜行貨郎（每一擔另外抽），機會都在 DOLL189
//  ・存檔：數量在 G.potions；行商的貨舊存檔沒有＝沒帶，不用補預設值
const DOLL189 = {
  id: 'tijie',
  worth: 1800,        // 行商、夜行貨郎的價錢
  merchantP: 0.12,    // 行商來的那天帶一個的機會
  barterP: 0.08,      // 夜行貨郎每一擔多帶一個的機會
  kidP: 0.25,         // 古玩童來的那天多帶一個的機會（兩個月才來一次）
  sta: 0.5,           // 用了以後，剩下的體力乘這個
  hp: 0.3,            // 用了以後，生命是上限的幾成
};
POTIONS[DOLL189.id] = {
  name: '替劫木偶', tier: 3, doll189: true, noAuto: true, worth: DOLL189.worth,
  desc: '放進藥品格帶出門。輸給妖物時會替大家擋下一劫，體力剩一半，人留在原地。對頭目無效',
};
const Doll189 = {
  have() { return (G && G.potions && G.potions[DOLL189.id]) || 0; },
  give(n) { G.potions = G.potions || {}; G.potions[DOLL189.id] = (G.potions[DOLL189.id] || 0) + (n || 1); },
  // 沒帶的藥出門時已經收起來（數量是 0），所以有數量就是帶在身上
  can(r, b) { return !!(r && b && Explore.run === r && !r.arena && !r.rp66 && !r.over && !b.boss && r.hp && Doll189.have() > 0); },
  noteHTML() { return `<p class="hint">身上還有「${POTIONS[DOLL189.id].name}」（${Doll189.have()} 個）。用掉一個，大家可以留在原地，不過體力會少一半。</p>`; },
  use() {
    const c = Fall42.cur;
    if (!c || !Doll189.can(c.r, c.b)) return;
    const r = c.r, b = c.b, nm = POTIONS[DOLL189.id].name;
    Fall42.cur = null;
    G.potions[DOLL189.id]--;
    HP48.ensure(r);
    for (const id of r.party) {
      r.sta[id] = Math.max(0, (r.sta[id] || 0) * DOLL189.sta);
      r.down[id] = false;
      r.hp[id] = Math.max(1, Math.round(r.hpMax[id] * DOLL189.hp));
    }
    r.koq = []; r.aim = null;
    r.battle = null; r.encounter = null;
    Explore.lastFoes = null;
    Explore.emit('revive', { id: r.party[0] });
    Explore.log(`${b.name}正要撲上來，懷裡的「${nm}」忽然自己跳了出去，喀的一聲裂成兩半。`, 'mark');
    Explore.log(`等大家醒過來，${b.adds && b.adds.length ? '那群妖物' : b.name}已經走遠了。你們扶著彼此站起來，體力只剩一半。（剩 ${Doll189.have()} 個）`, 'good');
    if (typeof Journal !== 'undefined' && Journal.exLine) Journal.exLine(`◇ 輸給${b.name}，用掉一個${nm}，留在原地`);
    UI.renderTop();
    Explore.render();
    Fall42.release();   // 打鬥中收著的通知放出來
  },

  // —— 行商（市集頁） ——
  merchantPick() { return Math.random() < DOLL189.merchantP ? { qty: 1, price: DOLL189.worth } : null; },
  marketHTML(m) {
    const x = m && m.dl189; if (!x) return '';
    const id = DOLL189.id, p = POTIONS[id], sold = !(x.qty > 0);
    return `<div class="shop-item">${UI.potionIcon(id)}<div><b>探索道具・${p.name}</b>${Tier.potionBadge(id)}<small>${p.desc}・持有 ${Doll189.have()}</small></div><button class="btn sm" data-act="buyDoll189" ${sold ? 'disabled' : UI.lack({ money: x.price })}>${sold ? '已售出' : `${x.price.toLocaleString()} 文`}</button></div>`;
  },
  buyMarket() {
    const x = G.market && G.market.dl189;
    if (!x || !(x.qty > 0) || !(G.money >= x.price)) return false;
    G.money -= x.price; x.qty--;
    Doll189.give(1);
    return true;
  },
  // —— 夜行貨郎（R 是那一擔的種子亂數） ——
  barterPick(R) { return R() < DOLL189.barterP ? { k: 'p', id: DOLL189.id, n: 1 } : null; },
};
if (typeof window !== 'undefined') window.Doll189 = Doll189;
BARTER65.keep.push(DOLL189.id);   // 「幫我挑」不拿它去換
UI.onAct('buyDoll189', function () {
  if (Doll189.buyMarket()) {
    UI.toast(`向行商買下了「${POTIONS[DOLL189.id].name}」（持有 ${Doll189.have()}）`, 'good');
    UI.renderTop(); UI.renderTabBody();
  } else UI.toast('銀兩不足！', 'bad');
}, 'v189doll');
// —— 圖示：圓頭小木偶，胸口貼一張紅字符 ——
(function () {
  const { renderSpec, fxGlint } = Icon51;
  const spec = [(P) => {
    P.l(8, 12, 3.8, 15.6, 'a', 2.2).l(16, 12, 20.2, 15.6, 'a', 2.2);
    P.l(10, 17, 8.8, 21.6, 'A', 2.6).l(14, 17, 15.2, 21.6, 'A', 2.6);
    P.r(8, 10, 8, 8.4, 'a');
    P.e(12, 6.2, 4.8, 4.6, 'a');
    P.r(9.4, 5.6, 1.4, 1.8, 'k').r(13.2, 5.6, 1.4, 1.8, 'k');
    P.r(10, 11.2, 4, 6, 'p').r(11.4, 12, 1.2, 4.4, 'b');
  }, { a: '#c89a5c', b: '#c02a22', p: '#f4e6b0' }, fxGlint([[4, 2]], '#fff2d0')];
  ICON38['pot:' + DOLL189.id] = { canvas: () => renderSpec(spec, 16) };
})();

// ===== [v193levels] 每一輪每一層的建議等級、妖物和頭目的等級；舊存檔的等級換算 =====
// 用途：作者 2026-12-23「等級上限拉高成跟怪物一樣，讓各樓層參考等級更有意義」：等級上限一周目 100、二周目 140、三周目 180、打倒過司歲的四周目起 200（state.js 的 MAX_LVS、State.tier）。
//   樓層、妖物、頭目的等級全部看這一張表（`LV193.FLOOR`、`LV193.BOSS`），前面各段（heaven、isle、v27、v38、v39bal、v88、v89、v99quarry……）寫的等級只剩下「同一層誰高誰低」有用，要改等級只改這裡
//  ・FLOOR：{ 樓層 id: [一周目, 二周目, 三周目, 四周目起] }。0 是那一輪去不了（畫面用得到時拿下一格）
//  ・等級上限 200 級的四周目起，沒有寫第四格的照三周目那一格換算：122～180 對到 168～200（LV193.up4）
//  ・後山礦坑（每一輪的第一隻頭目）：深淵是該輪等級上限 −50，落後的夥伴才有地方練、帶得進去（作者 2026-12-26）
//  ・碎裂迴廊：三周目 170～180、四周目起 190～200，隨機遇到的異種就是那一層的等級（作者 2026-12-26）
//  ・孤峰劍冢、摘星台：以前兩座同等級，打完一座另一座就太簡單。改成劍冢在前、摘星台在後（傳聞、名聲門檻也是這個順序），
//    夾在狐仙古林和流霞仙島中間，間隔差不多一樣大（作者 2026-12-29）
//  ・妖物：同一層最強的那幾種等於建議等級，其他照原本的高低少 1～3 級（LV193.LOW）
//  ・頭目：等於牠那一層的建議等級（BOSS 寫樓層 id）；砂衛出現在前面的祕境，自己寫等級
//  ・異種：battle-10 的 Elite100.base（牠出現的那幾層的平均 +1）
//  ・季節、天氣讓妖物多幾級、少幾級照舊（art-01 的 World），但不會超過這一輪的等級上限
//  ・進樓層的門檻是建議等級 −8（State.floorNeed）
const LV193 = {
  FLOOR: {
    q1: [1, 78, 118, 138], q2: [8, 81, 121, 141], q3: [20, 84, 124, 144], q4: [34, 87, 127, 147], q5: [50, 90, 130, 150], q6: [0, 0, 150], q6b: [0, 0, 154], q7: [0, 0, 158],
    g1: [18, 86, 124], g2: [25, 90, 128], g3: [32, 94, 132], g4: [40, 98, 135], g5: [48, 103, 139], g6: [58, 108, 143], g7: [0, 0, 152], g7b: [0, 0, 156], g8: [0, 0, 160],
    f1: [36, 90, 126], f2: [43, 95, 131], f3: [50, 101, 136], f4: [57, 107, 141], f5: [64, 112, 146], f6: [0, 0, 152], f6b: [0, 0, 156], f7: [0, 0, 160],
    y1: [40, 94, 130], y2: [47, 101, 137], y2b: [54, 108, 143], y3: [60, 115, 149], y4: [0, 0, 154], y4b: [0, 0, 158], y5: [0, 0, 162],
    j1: [60, 98, 132], j1b: [63, 102, 136], j2: [66, 106, 140], j2b: [70, 112, 146], j3: [75, 118, 151], j4: [0, 0, 156], j4b: [0, 0, 160], j5: [0, 0, 164],
    x1: [68, 103, 136], x1b: [71, 107, 140], x2: [75, 111, 144], x2b: [80, 117, 150], x3: [86, 123, 155], x4: [0, 0, 158], x4b: [0, 0, 162], x5: [0, 0, 166],
    h1: [70, 104, 138], h2: [78, 111, 145], h2b: [87, 118, 151], h3: [96, 125, 157], h4: [0, 0, 160], h4b: [0, 0, 164], h5: [0, 0, 168],
    w1: [74, 107, 140], w2: [82, 114, 147], w2b: [90, 121, 153], w3: [98, 128, 159], w4: [0, 0, 160], w4b: [0, 0, 164], w5: [0, 0, 168],
    gx1: [0, 112, 144], gx2: [0, 120, 151], gx2b: [0, 127, 158], gx3: [0, 134, 164], gx4: [0, 0, 166], gx4b: [0, 0, 169], gx5: [0, 0, 172],
    jy1: [0, 118, 148], jy2: [0, 126, 155], jy2b: [0, 133, 161], jy3: [0, 140, 167], jy4: [0, 0, 169], jy4b: [0, 0, 172], jy5: [0, 0, 175],
    yq1: [0, 0, 168], yq2: [0, 0, 171], yq2b: [0, 0, 174], yq3: [0, 0, 176],
    jl1: [0, 0, 170, 190], jl2: [0, 0, 172, 192], jl3: [0, 0, 175, 195], jl4: [0, 0, 178, 198], jl5: [0, 0, 180, 200],
  },
  BOSS: {
    lavagolem: 'q5', zombieking: 'g6', blackfox: 'f5', colossus: 'y3', swordsoul: 'j3', skywolf: 'x3', halberdsoul: 'h3', xiadragon: 'w3', guiao: 'gx3', qianhui: 'jy3', yandemon: 'j3',
    emberwyrm: 'q7', ferrylord: 'g8', frostfox: 'f7', tianshu: 'y5', skyblade: 'j5', meteorhound: 'x5', wargeneral: 'h5', luanbird: 'w5', deepwhale: 'gx5', wuxiang: 'jy5', bellsoul: 'yq3',
    shazuo: 172, shaci: 174, shalai: 176, sisui: 'jl5', shisuilong: 'jl5',
  },
  // 劇情裡才遇得到、那一層平常沒有的妖物：比那一層的建議等級高幾級（百屍陣在一周目另外有上限，見 ELITE117.STORY）
  STORY: { cavelord: 2, swordwill: 2, horde: -4 },
  KEEP: { packlord: 1 },   // 鐵脊狗王自己照隊伍算（StoryEl157.lv）
  LOW: 3,
  // 二、三周目才加入的夥伴，剛加入時的等級
  JOIN: { haire: 122, mohui: 126, zhongwan: 168, guqu: 162, shiguang: 176 },
  off: {},   // 樓層 id → 妖物 → 比建議等級低幾級

  cyc() { return State.tier(); },
  UP4: [122, 180, 168, 200],   // 三周目的最低、最高級 → 等級上限 200 級那幾輪的最低、最高級
  up4(L) { const [a, b, x, y] = LV193.UP4; return Math.round(x + (L - a) * (y - x) / (b - a)); },
  // 這一層在第 c 輪的建議等級；那一輪去不了就拿第一個去得了的
  rec(fid, c) {
    const T = LV193.FLOOR[fid], n = c || LV193.cyc();
    if (T && n >= 4) return T[3] || LV193.up4(T[2]);
    return T ? T[n - 1] || T.find((x) => x > 0) : null;
  },
  // 頭目在第 c 輪的等級
  boss(id, c) { const v = LV193.BOSS[id]; return typeof v === 'string' ? LV193.rec(v, c) : !Number.isFinite(v) ? null : (c || LV193.cyc()) >= 4 ? LV193.up4(v) : v; },
  // 這一層遇到的妖物是幾級（不含季節、天氣）
  nat(f, id, c) {
    const R = f ? LV193.rec(f.id, c) : null; if (R == null) return null;
    const o = LV193.off[f.id] || {};
    return Math.max(1, R + (o[id] ?? LV193.STORY[id] ?? 0));
  },
  // 現在站的這一層（比武、村子不算）
  here(r) {
    const f = r && !r.arena && r.area && !r.area.town && Array.isArray(r.area.floors) ? r.area.floors[r.fi] : null;
    return f && LV193.FLOOR[f.id] ? f : null;
  },

  // ---------- 舊存檔 ----------
  // 等級上限拉高以前（99、110、120）的等級換成現在的：99 以下不動，99～110 對到 99～140，110～120 對到 140～180
  conv(L) {
    if (!(L > 99)) return L;
    return Math.min(MAX_LVS[2], Math.round(L <= 110 ? 99 + (L - 99) * 41 / 11 : 140 + (L - 110) * 4));
  },
  convAll(T) { for (const id in T || {}) { const c = T[id]; if (c && c.lv > 99) { c.lv = LV193.conv(c.lv); c.exp = 0; } } return T; },
  // 進行中的存檔、通關紀錄各換一次（lv193 記號）
  fixG(g) {
    if (!g || g.lv193) return g;
    g.lv193 = 1;
    if ((g.cycle || 1) >= 2) {
      LV193.convAll(g.companions);
      if (g.ngCarry && g.ngCarry.comps) LV193.convAll(g.ngCarry.comps);
      const P = g.pair184;   // 二選一離開的那位，等級記在自己的包袱裡
      for (const k in P || {}) if (P[k] && P[k].bag) LV193.convAll({ x: P[k].bag });
    }
    for (const id in g.companions || {}) { const c = g.companions[id]; if (c.exp > 0) c.exp = Math.min(c.exp, State.lvNeed(c.lv) - 1); }   // 升級要的經驗變少了，多的不補升
    LV193.fixDex(g.bestiary);
    return g;
  },
  fixRec(rec) {
    const C = rec && rec.carry;
    if (C && !C.lv193) { C.lv193 = 1; LV193.convAll(C.comps); if (C.player) LV193.convAll({ x: C.player }); LV193.fixDex(C.bestiary); }
    return rec;
  },
  // 圖鑑「遇過最高」：以前的頭目有到 200 級的
  fixDex(B) { for (const id in B || {}) if (B[id] && B[id].lv > MAX_LVS[2]) B[id].lv = MAX_LVS[2]; },
};
if (typeof window !== 'undefined') window.LV193 = LV193;

(function () {
  const floors = [];
  for (const a in DUNGEONS) if (!DUNGEONS[a].town) floors.push(...(DUNGEONS[a].floors || []));
  for (const a in DEEP) floors.push(DEEP[a], Dish39.DEEPL[a]);
  for (const a in DEEP89.A) floors.push(DEEP89.A[a].f);
  floors.push(...YUNQUE.floors, ...FINAL_AREA.floors);
  const low = {};   // 妖物 → 第一次遇得到的等級（圖鑑排序用）
  for (const f of new Set(floors)) {
    if (!f || !LV193.FLOOR[f.id]) continue;
    // 同一層誰高誰低照原本寫的，差距縮到 LOW 級以內
    const es = (f.enemies || []).map((e) => (Array.isArray(e) ? e : [e, ENEMIES[e] && ENEMIES[e].L]));
    const top = Math.max(...es.map((e) => Number(e[1]) || 1)), o = LV193.off[f.id] = {};
    for (const [id, L] of es) o[id] = Math.max(o[id] ?? -LV193.LOW, -Math.min(LV193.LOW, Math.round((top - (Number(L) || 1)) / 2)));
    Object.defineProperty(f, 'lv', { get() { return LV193.rec(f.id); }, set() {}, enumerable: true, configurable: true });
    const c0 = LV193.FLOOR[f.id].findIndex((x) => x > 0) + 1;
    f.enemies = es.map((e) => [e[0], LV193.nat(f, e[0], c0)].concat(e.slice(2)));
    for (const [id, L] of f.enemies) if (ENEMIES[id] && !ENEMIES[id].boss) low[id] = Math.min(low[id] ?? 999, L);
  }
  for (const id in low) ENEMIES[id].L = low[id];
  // 頭目的等級跟著周目變
  for (const id in LV193.BOSS) for (const d of [ENEMIES[id], FINAL_ENEMIES[id]]) if (d) Object.defineProperty(d, 'L', { get() { return LV193.boss(id); }, set() {}, enumerable: true, configurable: true });
  for (const id in LV193.JOIN) if (COMPANIONS[id]) Object.defineProperty(COMPANIONS[id], 'lv', { get() { return LV193.cyc() >= 4 ? LV193.up4(LV193.JOIN[id]) : LV193.JOIN[id]; }, set() {}, enumerable: true, configurable: true });

  // 遇到的妖物（帶頭的、同夥、劇情引發的）照這一層的等級；裡面那一層（v26world）加的是季節、天氣
  const lv0 = Layers.below('Explore.lvSpec', 'v193levels', Explore);
  Layers.add('Explore.lvSpec', 'v193levels', function (m) {
    m = lv0.call(this, Array.isArray(m) ? { id: m[0], L: m[1] } : m);
    const r = Explore.run, f = LV193.here(r), d = m && ENEMIES[m.id];
    if (!f || !d || d.boss || LV193.KEEP[m.id]) return m;
    return Object.assign({}, m, { L: U.clamp(LV193.nat(f, m.id) + Elite100.world(r), 1, State.maxLv()) });
  }, Explore);

  const mg0 = Layers.below('State.migrate', 'v193levels', State);
  Layers.add('State.migrate', 'v193levels', function (g) { const out = mg0.apply(this, arguments); try { LV193.fixG(out || g); } catch (e) { Dbg.err(e, 'v193'); } return out; }, State);
  Bestiary._where = null;
})();

// ===== [v206dish] 隨身菜多幾種用法：坐下來吃、加料、拿菜引開妖物、聞香來的客人 =====
// 用途：作者 2026-12-24「把各種菜餚帶出到秘境的功能做得更多元有趣」
//  ・食盒（一次帶好幾道）、吃掉的效果寫在 battle-06 的 v39dish，挑菜的畫面在 ui-02 的 v39bag
//  ・Camp206 坐下來吃：花 30 分鐘，回的生命比較多、補一點體力；可以把這一趟撿到的食材加進去，多一種小效果。合口味的夥伴會說話、好感和真氣上升
//  ・Guest206 坐下來吃的時候，香味有時會引來客人。見過幾次記在 G.guest206，第一次有選項，第三次道別送禮；一趟最多來一位
//  ・Feed206 隨機遇到妖物時，可以端一道菜出來。愛吃的：吃完就走，這次探索的收穫照拿；會吃但不愛的、異種：只分心，你們先動手；不吃東西的：不理你
//    牠愛吃什麼記在圖鑑（G.bestiary[id].fd206），跟著圖鑑帶到下一輪
//  ・客人的劇情、夥伴的台詞都是助手寫的小段子，沒有牽動主線和支線
const TASTE206 = {
  // 夥伴：hit 這道菜合口味、sit 坐下來吃（不合口味也會說）
  lian: { hit: ['呀，是阿蓮最愛吃的！阿蓮再添半碗喔。', '好吃呀！{C}也趁熱吃，涼了就不香了。'], sit: ['碗阿蓮都數過了，一個都沒少喔。', '阿蓮顧著火，{C}先吃。要是放到冷掉，阿蓮會生氣喔。'] },
  qing: { hit: ['夠味！{C}，再給我一碗！', '好吃！看什麼，我平常吃飯也是這麼快。'], sit: ['你們吃，我坐外面這一側，有動靜我會先看到。', '劍先放旁邊。……好啦，放在手碰得到的地方。'] },
  mo: { hit: ['妙。在下剛想到這個味道，{C}就端出來了。', '好吃。在下……在下可以再盛半碗嗎？'], sit: ['從前趕路，在下都是啃乾餅。今日這頓是熱的，在下就不客氣了。', '在下來生火。{C}，火摺子在哪一邊？'] },
  miao: { hit: ['吶吶，這個青苗喜歡！青苗要吃兩份！', '好香喔。旁邊的草都在問，這是什麼呀？'], sit: ['吶，青苗留了一口給螞蟻。螞蟻說，牠們有三十幾隻，一口不夠。', '青苗坐在{C}旁邊！這裡比較暖。'] },
  shan: { hit: ['嘿，這個對俺的胃口！一碗不夠。', '香！俺走鏢那些年，要是也吃得到這個就好了。'], sit: ['俺走鏢的時候，每天走到腿都快斷了，就盼著這一頓。', '{C}多吃兩口，等一下還有很長的路要走。'] },
  jiu: { hit: ['哎呀，{C}真會挑。這個奴家喜歡。', '活了五百年，奴家還是最愛吃這一口熱的。'], sit: ['急什麼，沒人跟你搶。好啦，你碗裡那塊是奴家夾走的。', '生火交給奴家，吹一口氣就點著了。'] },
  tie: { hit: ['好吃！嘿嘿，吃完連錘子都變輕了。', '我還要！打鐵的哪個不是大胃口啊！'], sit: ['爐子架好了！火候我來看，誰都別動！', '等一下，碗底燙！先拿布墊著。'] },
  xuan: { hit: ['無量天尊！不是貧道貪嘴，是這筷子它自己停不下來！', '師父說吃飯七分飽就好。貧道明天再聽師父的。'], sit: ['貧道在四周貼了符，大家可以放心吃。……應該可以。', '貧、貧道坐中間好了，中間比較暖。'] },
  jinling: { hit: ['哼，還可以嘛。再給我一點。', '味道是對的。不准笑！我吃得快是怕它涼掉！'], sit: ['地上這麼髒，怎麼坐？算了，你把布鋪好。', '火太大了啦！熱菜要用小火，這還要我教嗎？'] },
  shenyan: { hit: ['嗯，合我的口味。你們吃你們的，不用等我。', '這個好，吃完這頓，後半夜就不會睏了。'], sit: ['我坐這邊，看得到路口。你們先吃。', '吃完把火滅乾淨，別留下痕跡。'] },
  ruyan: { hit: ['這一口下去，我連詞都忘了。好吃！', '噗，我說了這麼多年書，能堵住我這張嘴的菜可沒幾道。'], sit: ['圍著火，又有飯吃，不講一段怎麼行？我講短的，就一段。', '書裡的大俠從來不用吃飯，我一直覺得奇怪。他們都不餓的嗎？'] },
  aishan: { hit: ['對，就是這個味道！天天吃我都不膩！', '好香！要是有烤饢，我能配三張！'], sit: ['駝隊過夜也是這樣，大家圍一圈，鍋放中間。', '在沙漠裡誰找到水，第一口就歸誰。今天給{C}先吃！'] },
  yan: { hit: ['……不錯。', '還有沒有？再來一點。'], sit: ['坐。吃完再走。', '我不餓。……拿來吧。'] },
  xiefu: { hit: ['謝夫比對過了。這道，好吃。', '謝夫申請，再一份。'], sit: ['火候，剛好。謝夫看著，不會焦。', '大家一起吃，比較慢。謝夫不覺得，是浪費時間。'] },
  lubu: { hit: ['哈哈！痛快！再來三碗！', '好！這才是給猛將吃的東西！'], sit: ['吾來分！一人一份，誰都不准少！吾的這份大一點，理所當然！', '坐著吃飯，吾還真有點不習慣。平常都是站著端菜。'] },
  yaoguang: { hit: ['{C}，這個還有嗎？我想再吃一碗，好不好？', '好好吃。{C}，這麼遠的路，謝謝你把它帶出來。'], sit: ['大家擠在一起吃，這裡就沒有那麼暗了。', '{C}，你也吃，不要只看著我。'] },
  baizhi: { hit: ['這道好，吃了身子會暖，我要多盛一碗。', '味道可以。你們也別挑食，碗裡的要吃完。'], sit: ['慢慢嚼，嚼爛了再吞。胃痛可別來找我。', '先洗手再拿筷子。水在這邊。'] },
  moyu: { hit: ['……好吃。', '……再一碗。'], sit: ['火，我來顧。', '吃吧。周圍我看過了。'] },
  aniu: { hit: ['俺愛吃這個！等一下的東西都給俺扛！', '好吃！俺可以把盤子也舔乾淨嗎？'], sit: ['俺揹得最多，吃得也最多，剛剛好嘛！', '俺把石頭搬來當椅子了，大家坐。'] },
  sunpo: { hit: ['哎喲，這味道好，婆婆就愛這一口。', '好吃，好吃。{C}，你也多吃一點。'], sit: ['來來來，都坐下。飯要坐著吃才會長肉。', '婆婆帶了熱茶，一人一杯，急什麼。'] },
  haire: { hit: ['{C}，這個味道我會記得。', '好吃。我還想再吃一口。'], sit: ['火光很暖。跟燈塔上的燈不一樣。', '以前我都是一個人吃。{C}，這樣比較好。'] },
  mohui: { hit: ['……好吃。', '這個味道我以前沒有嚐過。'], sit: ['飯是熱的。要是在鏡子裡看，就看不出來。', '……我坐這裡就好。'] },
  tiangu: { hit: ['嘻嘻，好好吃喔！{C}最好了。', '這個我可以吃一整鍋耶！'], sit: ['吃完飯要吃甜的嘛，我帶了糖，一人一顆。', '在外面也有熱的吃，嘻嘻，賺到了耶。'] },
  hailao: { hit: ['好！這才叫下飯！', '哈，對老子的胃口！船上的伙食要是有這個，沒人肯下船。'], sit: ['在船上吃飯全靠搶，手慢的只能舔盤子！這裡不用，來，吃！', '老子看過了，這塊地夠平，坐！'] },
  zhongwan: { hit: ['好吃。夜裡也有熱的東西可以吃。', '這個我喜歡。我會慢慢吃。'], sit: ['更夫吃宵夜都是站著吃。原來坐著吃這麼舒服。', '{C}先吃吧，時辰我看著。'] },
  guqu: { hit: ['好吃。好吃到想彈一段。', '這道菜從頭到尾都很順，像一首沒有彈錯的曲子。'], sit: ['柴火聲好聽，劈啪劈啪，還會自己換拍子。', '我彈一小段吧，給大家下飯。'] },
  hongxiao: { hit: ['好吧，這個我可以多吃兩口。', '好吃！先說好，胖了算你的。'], sit: ['你坐過來一點，風都從你那邊吹進來。', '裙子不能沾到地。你的外衣借我墊一下。'] },
  xiaoqi: { hit: ['鏘鏘！一眨眼就變不見了！變到小七肚子裡了！', '好吃！小七要吃三碗，然後翻三個跟斗！'], sit: ['小七來變個戲法：火來！咦？{C}，火摺子借小七一下。', '一邊吃一邊看小七丟盤子，好不好？……好啦，先吃完再丟。'] },
  qiushui: { hit: ['好吃。在船上，我都是一邊撐篙一邊吃。', '這個我喜歡。{C}，謝謝。'], sit: ['我撿了些乾柴，夠燒到吃完。', '在船上吃飯，碗會晃。這裡不會，我的手還是抓得很緊。'] },
  laohuai: { hit: ['好，好。這個老頭子吃得下兩碗。', '這味道好。人老了就念著這一口。'], sit: ['不急，慢慢吃。山又不會跑。', '果子收完的那天，大家也是這樣圍著吃。'] },
  huiming: { hit: ['阿彌陀佛。這道菜貧僧很喜歡。', '善哉。做這道菜的人，是下了功夫的。'], sit: ['吃飯之前先謝過種米的人。', '等一下碗給貧僧洗，{C}放著就好。'],
    meat: ['諸位慢用，貧僧帶了素包子。', '阿彌陀佛，這道貧僧就不吃了。火貧僧來顧。'] },
  xueshou: { hit: ['哼，還行。再切一塊來。', '火候過得去。本座說過得去，就是很好。'], sit: ['火生得這麼小，要熱到明天嗎？讓開，本座來。', '哼，本座坐這裡，是因為這裡沒有風。'] },
  shiguang: { hit: ['{C}，這個好吃。我記下來了。', '好吃。可以再給我一點嗎？'], sit: ['大家一起吃，一頓飯很快就吃完了。', '火快熄了，我去撿柴。'] },
};
// 坐下來吃的開場：看菜的種類
const CAMP_OPEN206 = {
  xian: '蓋子一掀開，靈氣就帶著香味往外湧，連旁邊的石頭都亮了起來。',
  herb: '藥香散開來，大家還沒動筷子，手腳就先暖了起來。',
  tea: '水滾了，壺蓋自己跳了兩下，茶香就從底下鑽了出來。',
  wine: '酒一溫熱，香味就藏不住了，大家一個一個都往爐子邊擠了過來。',
  spicy: '菜剛熱好，就有人被辣味嗆得打了個噴嚏。',
  soup: '湯在爐子上咕嘟咕嘟地滾，大家捧著空碗圍了一圈。',
  rare: '菜一端出來，正在說話的人都停了下來，全都伸長脖子看。',
  meat: '油花滋滋地響，肉香飄出去好遠。',
  sea: '熱氣裡帶著一股鮮味，不知道是誰的肚子先叫了一聲。',
  sweet: '甜香一飄開來，就有人先偷偷舔了一下手指。',
  staple: '一人一份，碗底還很燙，大家只好兩隻手換來換去地捧著。',
  veg: '沒有什麼油煙，熱一下就跟剛出鍋的時候一樣。',
};
const CAMP_ALONE206 = ['爐子上的水滾了，你才發現自己一直在發呆。', '你把筷子擺成兩雙，想了想，又收起來一雙。', '四周靜得很，只有火在說話。你回了它一句，它劈啪了兩聲。', '你說了一聲「開動」，四周沒有人應。你又小聲說了一次。', '你把最好吃的那一口留到最後。反正今天也沒有人會來搶。', '你一邊吃，一邊數爐子裡的火星，數到第九顆就忘了吃。'];

// 妖物愛吃的種類，和端給牠以後的樣子。沒寫的照種族（岩石、機關不吃東西，其他都會吃一點）；會吃東西的都愛珍饈和仙膳
const FEED_LOVE206 = {
  rat: ['staple,sweet', '老鼠叼起最大的一塊就跑，一路掉著渣。'],
  bat: ['meat', '血蝠倒掛著把肉一口一口吃乾淨，翅膀一裹就睡著了。'],
  beetle: ['sweet', '甲蟲把甜點滾成一顆球，推著推著就走遠了。'],
  lizard: ['soup,sea,herb', '菌絲纏上那道菜，吸得一滴不剩，整把傘亮了起來，就不理你們了。'],
  cavelizard: ['sea', '蜥蜴一口全吞了，肚子鼓鼓的，慢吞吞爬回暗河裡去。'],
  scorpion: ['spicy', '毒蠍舉著尾巴繞了兩圈，鉗子一夾，把菜拖進石縫裡去了。'],
  crystalgolem: ['tea', '晶石傀儡把茶從頭上澆下去，晶石亮了一圈，站著不動了。'],
  lavalizard: ['spicy', '赤焰螭吃得鼻孔冒火，打了個嗝，鑽回岩漿裡去。'],
  emberling: ['wine', '炎魂撲在酒上，呼的一聲燒得老高，燒完就飄走了。'],
  wisp: ['sweet,staple', '遊魂燈圍著熱菜轉了好幾圈，燈火變成了暖黃色，搖搖晃晃地飄遠了。'],
  wilddog: ['meat', '野犬叼起肉就跑，跑了一段路，又回頭對你們搖了搖尾巴。'],
  vine: ['soup,herb', '老藤的根鬚伸進碗裡，吸飽以後就讓開路，縮回樹底下去了。'],
  owl: ['meat,sea', '幽瞳梟叼走最大的一塊，飛到高處，背對著你們吃。'],
  zombie: ['staple', '行屍緊緊捧著那碗飯，動也不動，生前大概餓了很久。'],
  ghostfire: ['soup,tea,herb', '鬼火靠近熱氣，藍色的火苗慢慢變成黃色，然後就飄走了。'],
  wraith: ['sweet', '怨靈看著那道甜食，慢慢不哭了，身影也越來越淡，最後看不見了。'],
  boneknight: ['meat,wine', '白骨將把盤子擺正，規規矩矩地坐下來吃。吃完朝你們抱了抱拳，讓開了路。'],
  tombguard: ['wine', '你們照祭祀的規矩把酒灑在地上，石衛往旁邊讓了一步。'],
  zgeneral: ['meat', '殭屍將一把抓起肉，蹲在墓碑邊啃了起來，頭都不抬。'],
  tanuki: ['meat,sweet,wine,spicy', '狸貓精笑瞇瞇地接過去，朝你們拱拱手，一轉身就不見了。'],
  wildfox: ['soup', '菇群把湯吸得一滴不剩，一個個鼓得圓圓的，連氣味都忘了放。'],
  bamboospirit: ['tea', '竹精捧著茶聞了又聞，滿身竹葉沙沙響，讓出一條路來。'],
  mist: ['tea,soup,herb', '霧妖把熱氣一口一口吸進去。霧淡了，前面的路也看得見了。'],
  foxfire: ['meat,soup', '狐火繞著菜轉了一圈，把香味全吸光了，胖了一點才飄走。'],
  redfox: ['meat,soup', '赤狐妖舔了舔嘴角，尾巴一甩，端著菜走了，連碗都沒有還。'],
  foxguard: ['wine', '妖狐衛左右看了看，確定沒有人在看，抱起酒就躲到石頭後面。'],
  phantom: ['staple,soup,veg', '幻影變成你們的樣子，學著你們吃飯，吃著吃著模樣就散了。'],
  cograt: ['staple,sweet', '機關鼠把渣子一粒一粒掃乾淨，掃完就走了，沒有再看你們。'],
  puppet: ['tea', '木甲護衛接過茶盤，端得穩穩的，轉身送去不知道哪一間屋子。'],
  mechbird: ['staple', '木鳶叼起一塊，拍著木翅膀照老路飛走，大概是要送回鳥巢。'],
  gearspider: ['soup,wine', '湯水順著縫流進齒輪裡，千足機蛛卡了兩下，停在原地不動了。'],
  swordwisp: ['wine', '劍魂沾了一點酒，劍鳴聲越來越小，沉回土裡去了。'],
  swordghost: ['wine', '劍客的亡魂喝完一杯，把空杯倒扣在地上，抱拳走了。'],
  swordslave: ['staple,meat,veg', '劍奴放下手上的鏽劍，捧起碗一粒一粒地吃，吃到碗底都光了。'],
  swordcrow: ['meat,sea', '寒鴉啄走一大塊，丟下一根羽毛就飛了。'],
  starfox: ['sweet', '星狐先把一塊甜點藏好，再回來叼第二塊，忙得沒空理你們。'],
  jaderabbit: ['veg,sweet,herb', '玉兔精抱著菜蹲到一旁，三兩口吃完，又回去搗藥了。'],
  meteorgolem: ['soup', '隕石傀儡把熱湯倒在胸口，冒出一陣白煙，坐下來不動了。'],
  starmoth: ['sweet', '星砂蛾停在糖上，翅膀一張一合，再也不肯飛起來。'],
  oldsoldier: ['staple,meat,spicy,veg', '亡兵捧著碗站得筆直，一口一口吃完，就把刀收回鞘裡。'],
  warhorse: ['veg,staple', '戰馬低頭把菜吃完，用鼻子頂了頂你的手，踏著步子走了。'],
  banneret: ['wine', '旗手把旗插在地上，自己喝了一口，又往地上灑了一口，扛起旗走了。'],
  wardrum: ['meat,wine', '鼓魂聞著香味停了下來，咚咚敲了兩下收兵的鼓點。'],
  xiacrab: ['staple,veg', '霞殼蟹用鉗子一小塊一小塊夾著吃，吃完就橫著走開了。'],
  xiacrane: ['sea', '仙鶴叼起來仰頭吞下，拍拍翅膀，飛過水面去了。'],
  peachspirit: ['wine', '蟠桃樹精的枝條捲起酒壺，喝得花都開了。'],
  xiafox: ['sweet,meat', '靈狐的尾巴亮了一下，叼起菜鑽進桃林裡。'],
  xiacarp: ['staple', '金鯉探出水面，把飯粒一顆一顆吃光，轉身跳上了瀑布。'],
  xiawisp: ['tea', '精魄在熱氣裡打了個滾，顏色變深了一點，又飄回霞光裡。'],
  jadegolem: ['tea', '玉像雙手接過茶，擺在自己面前，坐回原來的位子。'],
  wreckbone: ['wine', '骸兵抱著酒壺哼起跑船的歌，搖搖晃晃走回船艙裡。'],
  jiaoghost: ['sweet', '鮫人的怨靈嚐了一口，眼淚變成珍珠掉進碗裡，轉身就游走了。'],
  swirljelly: ['soup,tea', '水母把湯捲進身體裡，整隻變成了湯的顏色，慢慢漂走了。'],
  lanternfish: ['sea,meat', '燈魚一口吞掉，頭上的燈閃了兩下，沉回黑暗裡。'],
  deepeel: ['meat,sea', '海鰻張嘴一吸，連盤底的汁都沒剩。牠打了個嗝，游走了。'],
  mirrorimp: ['sweet', '每一塊碎片裡都照出一份甜點，碎鏡妖數了又數，忘了要攔你們。'],
  shadowblade: ['staple,soup', '影武者蹲下來，你們夾一筷子，它也夾一筷子，一口都不搶。'],
  regretwisp: ['soup,staple,herb', '悔念繞著熱氣停了下來，裡面有個聲音說了一聲對不起。'],
  maskshade: ['wine', '無面伶影沒有嘴，把酒往臉上一潑，甩著水袖下場了。'],
  echopuppet: ['tea,sweet', '回聲傀儡把「慢用」兩個字學了十幾遍，端著盤子走了。'],
  veindrake: ['spicy', '火蓮用花瓣把那道辣菜包起來，劈啪響了幾聲，吐出一口煙。'],
  magmacolossus: ['meat,spicy', '巨像把菜按在發燙的胸口上，烤得焦香，就坐在那裡聞。'],
  soullamp: ['tea', '燈姬把燈放下，喝完那杯茶，才又提起燈走遠。'],
  letheguard: ['soup', '骨卒喝了湯，下巴喀噠喀噠地動，想說什麼又想不起來，走開了。'],
  snowfox: ['wine,spicy', '熱氣薰過去，雪蓮旁邊的雪化了一圈，花苞軟軟地垂了下來。'],
  frostmoth: ['sweet', '凝霜蛾撲在糖上，翅膀上的霜都化了。'],
  armillspider: ['sweet', '璇璣蛛把甜點一塊塊排成星星的樣子，排好以後就不動了。'],
  goldkite: ['meat', '機鳶把那塊肉當成獵物，抓起來往高處飛走了。'],
  abysssword: ['wine', '劍魄的劍尖沾了沾酒，在地上寫了一個「謝」字。'],
  ninesword: ['tea,wine', '九把劍圍著杯子轉了一圈，一把一把收了起來。'],
  starcarp: ['sweet,staple', '星鯉一口吞下去，尾巴一甩，濺了你們一身星光。'],
  starsteed: ['soup', '銅儀對著圓圓的湯碗轉了半圈，把它當成月亮，專心看了起來。'],
  ghostarmor: ['staple', '鬼甲裡沒有人，飯卻一口一口少了。吃完以後它靠著牆坐了下來。'],
  bonedrum: ['wine', '骨鼓把酒全喝了進去，再敲就只剩下噗噗的聲音。'],
  jadecrane: ['soup,tea', '玉蚌張開殼，喝得一滴不剩，啪地又合上了。'],
  jadeblossom: ['tea', '樹靈把茶澆在自己根上，落了你們一肩的花。'],
  abyssjiao: ['sea,meat', '淵鱗螭叼起來就往深處游，尾巴一掃，把路也讓了出來。'],
  abysscrab: ['staple,sea', '玄蟹把盤子頂到背上，連菜帶盤一起搬走了。'],
  mirrormask: ['sweet', '照影伶對著那盤點心唱了半段，唱完人就不見了。'],
  shardwraith: ['soup', '裂鏡魅照了照湯面，看見自己是完整的，就不肯再抬頭了。'],
  cloudspirit: ['tea,soup,herb', '雲靈吸飽了熱氣，變成一小片雨雲飄走了。'],
  thunderroc: ['meat,spicy', '雷翼鵬一爪把整盤抓走，翅膀一拍，遠處響了一聲雷。'],
  skyguard: ['wine', '天闕守衛收下那壺酒，看了看四周，轉過身去裝作沒看見你們。'],
  clockturtle: ['veg,staple,herb', '玄龜嚼得很慢，等到整盤嚼完，牠早就忘了要攔你們。'],
  chimepuppet: ['soup', '鐘韻傀儡敲了一下碗，聽著碗發出來的聲音，站著不動了。'],
};

// 聞香來的客人。look：路人的樣子（同一個人每次都長一樣；ghost 是鬼魂，沒有影子）；spr：妖物的圖、w 大小；self：主角自己的樣子（鏡淵的倒影）
//   where 在哪些祕境（沒寫是哪裡都會來）、like 會被哪幾種菜引來（沒寫是什麼菜都來）
//   prop 手上或背上的東西（Camp206.prop）
//   pot 停在鍋子上面多高（沒寫就是走到爐子旁邊）；shy 第一次先站在遠處，選完才靠過來
//   first 第一次（有選項）、again 第二次、last 第三次（道別，送比較好的東西）、after 之後（沒寫就不會再來）
//   台詞：n 旁白、g 客人、p 主角。fn 給東西，回傳要寫在旁白裡的字
const GUESTS206 = [
  { id: 'mouse', name: '缺耳的灰鼠', spr: 'rat', w: 24, where: ['quarry', 'tomb', 'fox', 'sword', 'star', 'hulao'], like: ['staple', 'sweet', 'veg'],
    first: { l: [['n', '爐子旁邊的石縫裡，探出一顆灰色的小腦袋，左邊的耳朵缺了一角。'], ['n', '牠盯著你們的碗，兩隻前腳搓個不停。']],
      c: [
        ['撥一小口給牠', [['n', '灰鼠先把兩邊臉頰塞得滿滿的，才肯嚼。吃完牠鑽回石縫，窸窸窣窣翻了一陣，又鑽出來，在你腳邊放下一樣東西。']], (R) => R.curio()],
        ['假裝沒看見', [['n', '灰鼠等了等，見沒有牠的份，自己把地上的飯粒撿光，抬頭瞧了瞧你才走。地上比掃過還乾淨。']], null]] },
    again: [[['n', '石縫裡又探出那顆缺了一角耳朵的腦袋。這回牠不搓前腳了，直接走到你的碗旁邊坐下。'], ['n', '吃完，牠鼓著臉頰挪過來，從嘴裡吐出一樣東西推到你面前。']], (R) => R.coin(1)],
    last: [[['n', '灰鼠今天沒有先看碗。牠咬住你的衣角，往牆角拖了兩步。'], ['n', '牆角的石板底下，藏著牠這些日子攢下來的東西，排得整整齊齊。'], ['n', '牠從裡面挑出最大的一樣，推到你手邊，又把石板蓋了回去。']], (R) => R.treasure()],
    after: [[['n', '灰鼠帶著兩隻更小的灰鼠來了，三隻排成一排，一起搓著前腳。'], ['n', '小的兩隻吃得滿臉都是。臨走時，三隻合力把一樣東西推到你腳邊。']], (R) => R.stone(1)] },
  { id: 'cook', name: '老佟', prop: 'wok', look: { skin: '#e3b08a', hair: '#3a2a24', style: ['bandana', 'beard'], acc: '#c83a2a', cloth: '#7a4a2a', clothS: '#5a3420', accent: '#e8dcc0', pants: '#3a2a24', fig: { outfit: 'short', bangs: 'spiky', eye: 'smile', eyeCol: '#2a1810', trait: 'towel' } }, where: ['quarry', 'tomb', 'fox', 'sword', 'star', 'hulao', 'xia'], like: ['rare', 'xian', 'spicy', 'meat', 'soup', 'sea', 'wine', 'herb'],
    first: { l: [['n', '暗處先傳來哐啷哐啷的聲音，是鍋鏟碰著鐵鍋。接著走出一個人，背上扣著一口大鐵鍋。'], ['g', '我聞著味道走了兩里路。別誤會，我不討飯！只想問這道菜怎麼做的。'], ['g', '我姓佟，人家叫我老佟。沒別的本事，到處走到處學做菜，走了一輩子。']],
      c: [
        ['請他坐下來一起吃', [['n', '老佟吃得很慢，每嚼一口就閉上眼睛，像是要把味道記下來。'], ['g', '好吃。我不會白吃你們的，我說一件路上聽來的事給你們聽。']], (R) => R.rumor()],
        ['把做法說給他聽', [['n', '老佟掏出一本油膩膩的小冊子，舔舔筆尖，一個字一個字記下來。'], ['g', '記好了。你肯教我，我也不會小氣，這包你拿去。']], (R) => R.spice(3)]] },
    again: [[['n', '哐啷哐啷，老佟背著鐵鍋，又從暗處冒了出來。'], ['g', '又是你們啊。你們那道菜我前幾天試著做了一回，鹹了，灌了一肚子水。手藝這種事急不來。'], ['n', '他把鐵鍋放下來當椅子坐，從懷裡摸出一包東西塞給你。']], (R) => R.spice(3)],
    last: [[['g', '我要往南邊去了，聽說那邊有人會用竹筒蒸魚。'], ['g', '這本冊子裡有一道菜，我一直想找個人接著做。找來找去就是你們了。'], ['n', '老佟撕下一頁給你，背起鐵鍋，哐啷哐啷地走遠了。']], (R) => R.recipe()] },
  { id: 'courier', name: '趕夜路的信差', prop: 'bag', look: { skin: '#f0c8a0', hair: '#2b2230', style: ['short', 'headband'], acc: '#c83a2a', cloth: '#3a6a8a', clothS: '#28506a', accent: '#e8dcc0', pants: '#3a3a40', fig: { outfit: 'wuxia', bangs: 'spiky', eye: 'bright', eyeCol: '#2a1810', trait: 'scarf' } }, where: ['quarry', 'tomb', 'fox', 'sword', 'star', 'hulao'], like: ['tea', 'staple', 'veg', 'soup'],
    first: { l: [['n', '一個年輕人背著信袋，摸著黑急急忙忙趕路，看到火光，腳步慢了下來。'], ['g', '借個火！我送信抄近路，走到一半燈油燒完了。']],
      c: [
        ['讓他坐下來吃一點', [['n', '信差三兩口就吃完了，連碗底都刮得乾乾淨淨。'], ['g', '熱的吃起來就是不一樣！我不白吃，這一帶的近路我說給你們聽。']], (R) => R.sta(30)],
        ['分他一點燈油', [['n', '信差把燈點好，提起來照了照你們每個人的臉，說他記住了。'], ['g', '下次有你們客棧的信，我一定第一個送。']], (R) => R.rep(6)]] },
    again: [[['g', '我就知道是你們！這一帶還有誰煮東西會這麼香。'], ['g', '今天這封信，地址寫「老槐樹底下那一家」。這附近的老槐樹有七棵！我已經敲錯六家的門了。'], ['n', '大家幫他算了算，只剩一棵還沒去過。信差抹抹嘴，順便告訴你們一條近路，又跑了。']], (R) => R.sta(30)],
    last: [[['g', '我升上去了！以後可以騎馬走大路，不用再鑽山路了。'], ['g', '這幾張符是我以前趕急件用的，現在有馬騎，用不到了，送給你們。'], ['n', '他把符紙放在你手裡，背起信袋。這一次他是慢慢走的。']], (R) => R.warp(2)] },
  { id: 'doctor', name: '唐大夫', prop: 'box', look: { ghost: true, skin: '#d8dcd4', hair: '#e0dcd4', style: ['topknot', 'goatee'], acc: '#4a6a6a', cloth: '#8a9a9a', clothS: '#64757a', accent: '#d8d0b8', pants: '#4a5258', fig: { outfit: 'scholar', bangs: 'part', eye: 'gentle', eyeCol: '#28303a', trait: 'herbs' } }, where: ['tomb', 'fox', 'hulao', 'guixu'], like: ['herb'],
    first: { l: [['n', '一個穿長衫的老人站在火光邊上。火照得到他的衣角，卻照不出影子。'], ['g', '老夫姓唐，生前是個大夫。如今嘛，就剩這鼻子還靈。'], ['g', '沒想到在這種地方也聞得到藥膳，真是難得。']],
      c: [
        ['盛一碗給他', [['n', '唐大夫捧著碗，把鼻子湊到碗口上。熱氣從他身上穿了過去。'], ['g', '好，好。雖然喝不到，聞一聞也夠了。這包藥你們帶著吧。']], (R) => R.potion(1)],
        ['問他藥材該什麼時候下鍋', [['g', '水滾第二次，把火轉小再放。問得好！當年我那幾個徒弟，沒一個問過。'], ['n', '他從火候講到藥渣，越講越起勁。等你們想起來要添炭，爐火都快熄了。']], (R) => R.exp(1)]] },
    again: [[['n', '唐大夫已經坐在爐子旁邊等了。'], ['g', '這次的火候對了，比上次好。'], ['n', '他帶你們認了幾樣長在附近的草藥。']], (R) => R.herb(3)],
    last: [[['g', '老夫當年去給人看病，遇上大雪，半路就倒下了，藥都還在箱子裡。'], ['g', '那個病人早就不在了。這些藥，還是給用得到的人吧。'], ['n', '唐大夫打開藥箱，把最後幾包藥一包一包擺在爐子邊。你們再抬頭，人已經不見了。']], (R) => R.potion(3)] },
  { id: 'soldier', name: '守夜的老兵', prop: 'spear', look: { ghost: true, skin: '#c8bcb0', hair: '#9a9490', style: ['topknot', 'brows', 'beard'], acc: '#8a2a2a', cloth: '#5a5a4a', clothS: '#40403a', accent: '#a08a58', pants: '#3a3a38', fig: { outfit: 'armor', bangs: 'spiky', eye: 'sharp', eyeCol: '#28303a' } }, where: ['tomb', 'hulao'], like: ['staple', 'meat', 'wine', 'soup', 'spicy'],
    first: { l: [['n', '一個披著舊甲的老兵拄著長槍走過來，盔甲上結著一層薄霜。'], ['g', '什麼人在這裡生火？喔，在吃飯啊。那沒關係。'], ['g', '我這一班守了好久。你們來的路上，有沒有看到來換班的人？']],
      c: [
        ['盛一碗給他', [['n', '老兵把槍靠在牆上，兩隻手捧著碗，捧到盔甲上的霜都化了才開口。'], ['g', '還是燙的呢。……上一次吃到熱飯，是出征的前一天。']], (R) => R.stone(1.5)],
        ['告訴他沒看見', [['g', '沒看見啊。那就是還沒輪到我換班。'], ['g', '你們慢慢吃，這一帶我替你們看著。']], (R) => R.ward()]] },
    again: [[['n', '老兵聽見碗筷聲就過來了，這次自己帶了碗。'], ['g', '你們誰守前半夜，誰守後半夜？……沒有排？這怎麼行！'], ['n', '他替你們排了一張班表，連誰先打水都寫上了。大家照著歇了一會兒。']], (R) => R.sta(30)],
    last: [[['n', '老兵今天沒有拿槍。他站在爐子旁邊看著你，像是在等你開口。'], ['p', '換班了。您辛苦了，剩下的交給我們。'], ['n', '老兵伸手把頭盔扶正，挺直了腰，朝你行了一個軍禮。'], ['g', '那……那我就回去睡了。'], ['n', '他走了幾步就看不見了。地上留著一樣擦得很亮的舊東西。']], (R) => R.curio(true)] },
  { id: 'foxkit', name: '紅尾小狐狸', spr: 'redfox', w: 30, shy: true, where: ['fox', 'star', 'xia'], like: ['meat', 'soup', 'sea', 'spicy'],
    first: { l: [['n', '暗處亮起一對眼睛。一隻小狐狸探出頭來，後面拖著一條火紅的尾巴。'], ['n', '牠往前走兩步又退一步，鼻子動個不停。']],
      c: [
        ['撕一塊放在地上，往後退開', [['n', '小狐狸叼了就跑，躲到石頭後面吃。吃完牠又探出頭，把一樣東西推到你們看得到的地方。']], (R) => R.item('chicken', 2)],
        ['拿著碗等牠自己過來', [['n', '小狐狸歪著頭，前腳伸出來又縮回去。到底還是走過來，就著你的手吃完，還舔了一下你的手指。'], ['n', '牠跑出去叫了兩聲，有一條路上的草自己讓開了。']], (R) => R.luck()]] },
    again: [[['n', '小狐狸叼著一片大葉子來，葉子上放著幾顆果子。'], ['n', '牠把葉子推到你面前，才去看你的碗。']], (R) => R.item('peach', 2)],
    last: [[['n', '小狐狸後面跟著一隻大狐狸。大狐狸在遠處坐下，沒有靠近，只朝你們低了低頭。'], ['n', '小狐狸用尾巴蹭了一下你的手背，轉身跑了回去。兩條紅尾巴一前一後，走遠了。'], ['n', '牠剛才坐過的地方，留著一樣東西。']], (R) => R.treasure()],
    after: [[['n', '遠處有一條紅尾巴晃了一下。你們留了一點菜在石頭上。'], ['n', '走的時候回頭看，菜已經沒了，石頭上放著幾枚銅錢。']], (R) => R.coin(1)] },
  { id: 'doll', name: '歪頭的木偶', spr: 'puppet', w: 34, where: ['mech'], like: null,
    first: { l: [['n', '齒輪聲停了一下。一具歪著頭的小木偶站在爐子旁邊，手裡捧著一個空托盤。'], ['n', '它看看托盤，看看你們的碗，又看看托盤。']],
      c: [
        ['把吃完的碗放到托盤上', [['n', '木偶把碗端走，過了一會兒又端回來，洗得乾乾淨淨，還照大小排成了一排。托盤底下多了一樣東西。']], (R) => R.stone(1.5)],
        ['盛一碗熱的放上去', [['n', '木偶端著碗在原地轉了一圈，又轉了一圈，沒找到該送的人。最後它把碗放回你面前，退了一步，彎下腰。'], ['n', '那碗飯經過它的手，反而更熱了。']], (R) => R.heal(0.12)]] },
    again: [[['n', '木偶早就把位子擺好了，連地都擦過了。你們吃飯的時候，它就站在旁邊，誰的碗空了就往前走一步。'], ['n', '它走路一頓一頓的。你們替它把卡在胸口的一根木籤拔出來，它轉了轉脖子，喀的一聲，頭沒那麼歪了。']], (R) => R.sta(30)],
    last: [[['n', '木偶把托盤放在你手上，自己空著手看著你。'], ['n', '你盛了一碗熱的放上去，端到它面前。'], ['n', '木偶站了很久，後來才學著你們的樣子，坐了下來。'], ['n', '走的時候，它從身上拆下一樣用不著的東西，放進你的手心。']], (R) => R.tool()],
    after: [[['n', '木偶坐在老地方，面前擺著一個空碗。你們替它盛滿，它點了點頭。'], ['n', '走遠了回頭看，它還坐在那裡，聞著那碗飯的熱氣。']], (R) => R.stone(1)] },
  { id: 'crow', name: '叼亮片的烏鴉', spr: 'swordcrow', w: 30, pot: 20, where: ['sword', 'star', 'hulao'], like: ['meat', 'sea', 'spicy', 'rare', 'staple'],
    first: { l: [['n', '一隻黑得發亮的烏鴉落在你們的鍋蓋上，換了換腳站穩了，也不怕人。'], ['n', '牠用嘴啄了兩下鍋蓋，叮叮兩聲，好像在敲門。']],
      c: [
        ['夾一塊給牠', [['n', '烏鴉一口吞下，飛走了。你們正要收拾，牠又飛回來，丟下幾枚亮晶晶的東西。']], (R) => R.coin(1.3)],
        ['掀開鍋蓋讓牠自己挑', [['n', '烏鴉挑了最大的一塊，又挑了第二大的一塊，最後把你的筷子也叼走了。'], ['n', '過了一會兒，筷子從天上掉了回來，上面還多套了一樣東西。']], (R) => R.curio()]] },
    again: [[['n', '烏鴉把一枚銅錢排在你面前，又排了一枚，然後抬頭看你。'], ['n', '看樣子牠是來買東西的。']], (R) => R.coin(1.3)],
    last: [[['n', '烏鴉帶你們走到一處斷牆後面。那裡有一個鳥窩，窩裡沒有蛋，全是亮的東西。'], ['n', '牠把窩裡的東西一樣一樣扒開，叼出壓在最底下的那一樣，放在你手上，翅膀一拍，飛得老高。']], (R) => R.treasure()],
    after: [[['n', '烏鴉停在高處叫了三聲，朝旁邊歪了歪頭。'], ['n', '你們往那邊找，石縫裡真的卡著東西。']], (R) => R.stone(1.3)] },
  { id: 'crab', name: '揹破碗的寄居蟹', spr: 'xiacrab', w: 26, where: ['guixu', 'xia'], like: null,
    first: { l: [['n', '沙子裡鑽出一隻寄居蟹，揹的不是海螺，是半個破碗。'], ['n', '牠走到你們的碗旁邊比了比大小，走開兩步，又回來比了一次。']],
      c: [
        ['送牠一個小碗', [['n', '寄居蟹在新碗裡轉了三圈，把自己塞好，朝你們揮了揮鉗子。'], ['n', '舊的那半個碗，牠留給了你們。']], (R) => R.curio()],
        ['撥一點飯菜給牠', [['n', '寄居蟹夾起菜，先在水裡洗一洗，再放進嘴裡。'], ['n', '吃完，牠挖開沙子，推了一樣東西出來。']], (R) => R.item('shrimp', 3)]] },
    again: [[['n', '寄居蟹又來了，碗裡還裝著一點水。牠把水倒掉，把碗擺在地上，自己站到旁邊等。'], ['n', '原來牠是來裝飯的。裝滿以後，牠在沙上畫了圖，你們照著挖到了東西。']], (R) => R.coin(1.3)],
    last: [[['n', '這次來了一整排寄居蟹，有揹茶杯的，有揹酒盅的。揹碗的那隻走在最前面，爬上了你的手背。'], ['n', '牠把鉗子裡夾著的東西放在你手心，又拿鉗子碰了碰你的指頭，才爬走。']], (R) => R.treasure()],
    after: [[['n', '沙地上留著一排小小的腳印。順著走過去，就是你們上次吃飯的地方。'], ['n', '揹碗的寄居蟹已經在那裡等了。']], (R) => R.item('crab', 2)] },
  { id: 'mirror', name: '倒影', self: true, where: ['jing'], like: null,
    first: { l: [['n', '你一抬頭，對面也有一個爐子。爐子後面坐著你自己，手裡端著一樣的碗。'], ['n', '你夾菜，倒影也夾菜。倒影的筷子比你的先動了那麼一下。']],
      c: [
        ['把碗往前推一點', [['n', '對面的碗也推了過來。兩個碗在鏡面上碰了一下，叮的一聲，碗裡的菜換了一邊。'], ['n', '味道一樣，只是比剛才更熱。']], (R) => R.heal(0.12)],
        ['問倒影好不好吃', [['g', '……好吃。'], ['n', '倒影說話的時候，你沒有張嘴。']], (R) => R.exp(1)]] },
    again: [[['n', '對面的爐子也點起來了。這次倒影先夾，等你發覺，自己的筷子已經跟著伸出去了。'], ['g', '你昨天沒有好好吃飯。'], ['n', '你想了想，好像真的是這樣。你把碗裡的飯吃得一粒都不剩。']], (R) => R.sta(30)],
    last: [[['n', '對面的爐子沒有點。倒影坐在那裡，把手放在鏡面上。'], ['g', '這裡只有你們會坐下來吃飯。'], ['g', '以後也要記得吃。你吃了，我就飽了。'], ['n', '鏡面起了一圈水紋。你攤開手，手心裡多了一樣東西。']], (R) => R.treasure()],
    after: [[['n', '對面的爐子又點起來了。你們一人一口，誰也沒有說話。']], (R) => R.qi(0.3)] },
  { id: 'miner', name: '老薛', prop: 'lamp', look: { skin: '#b88058', hair: '#a8a49c', style: ['kerchief', 'beard'], acc: '#5a6a7a', cloth: '#6a5a48', clothS: '#4e4234', accent: '#c8a868', pants: '#3a332c', fig: { outfit: 'short', bangs: 'neat', eye: 'smile', eyeCol: '#2a1810', trait: 'towel' } }, where: ['quarry'], like: ['spicy', 'meat', 'wine', 'staple', 'soup', 'tea'],
    first: { l: [['n', '那頭晃過來一盞油燈。提燈的是個老礦工，臉上的煤灰比鬍子還多。'], ['g', '這坑裡怎麼會有飯菜香？我還以為是自己餓昏頭了。'], ['g', '我姓薛，在這裡看守坑口的器具，一個晚上要走三趟。']],
      c: [
        ['添一碗給他', [['n', '老薛蹲在爐子邊，呼嚕呼嚕吃得滿頭是汗。'], ['g', '吃飽真舒服！來，我告訴你們哪一面牆敲得動。']], (R) => R.stone(2)],
        ['問他這一帶要小心什麼', [['g', '那些東西怕吵。你走路踩重一點，牠們就先躲開了。'], ['n', '老薛踩了幾步給你們看，整條坑道都是回音。']], (R) => R.ward()]] },
    again: [[['g', '今晚走第二趟就聞到香味，我就拐過來了。第三趟我再走快一點。'], ['g', '我以前有個徒弟，總把肉留到最後，去提個水回來，就被老鼠叼走了！'], ['n', '老薛自己說完自己笑，笑得手裡的油燈直晃。走的時候又指了一面牆給你們。']], (R) => R.stone(2)],
    last: [[['g', '上頭說坑口要換人看了，叫我回家抱孫子。'], ['g', '這包東西跟了我二十年，家裡用不著，你們拿去。'], ['n', '老薛把布包塞給你，提著燈一路哼著歌走遠了。']], (R) => R.stone(4) + '、' + R.tool()] },
  { id: 'rabbit', name: '搗藥的小白兔', spr: 'jaderabbit', w: 28, where: ['star', 'xia', 'yunque'], like: ['veg', 'sweet', 'tea', 'herb', 'xian', 'staple'],
    first: { l: [['n', '一隻小白兔抱著一根比自己還高的木杵過來了，走一步停一下。'], ['n', '牠把木杵靠在你們的鍋子旁邊，坐下來喘氣。']],
      c: [
        ['盛一點給牠', [['n', '小白兔吃得臉頰鼓鼓的。吃完牠站起來，拿木杵在你的空碗裡咚咚咚搗了幾下，碗裡多了一點藥。']], (R) => R.potion(1)],
        ['替牠搬木杵', [['n', '木杵看著不大，兩隻手才抬得動。小白兔在前面帶路，走幾步就回頭看你們有沒有跟上。'], ['n', '放好以後，牠從石頭後面抱出一把花，塞進你懷裡。']], (R) => R.item('osmanthus', 1)]] },
    again: [[['n', '小白兔來借火，把一鍋藥放在你們的爐子上一起煮。'], ['n', '藥滾了以後，牠分了你們一包，自己靠著鍋子睡著了。']], (R) => R.potion(1)],
    last: [[['n', '小白兔帶來一個很小的石臼，放在你面前，又指了指天上。'], ['n', '月亮正好升到頭頂。牠把藥倒進石臼裡，搗了整整一百下，一下都沒有少。'], ['n', '搗好的藥裝了好幾包，牠用兩隻前腳捧著，交到你手上。']], (R) => R.potion(3)],
    after: [[['n', '小白兔今天沒有帶木杵。牠兩手空空坐在爐子邊，吃完就靠著你睡著了。'], ['n', '你們怕吵醒牠，也跟著歇了一會兒。']], (R) => R.sta(30)] },
  { id: 'cloud', name: '迷路的小雲', spr: 'cloudspirit', w: 30, pot: 26, where: ['yunque'], like: null,
    first: { l: [['n', '一小團雲飄到爐子上面，被熱氣一托，往上彈了一下又飄回來。'], ['n', '彈上去，飄回來再彈上去，牠自己來來回回玩了七八次。']],
      c: [
        ['多添一塊炭', [['n', '熱氣旺了起來，小雲彈得老高，落下來的時候下了幾滴雨，剛好落在你們的空杯子裡。']], (R) => R.item('spring', 1)],
        ['拿碗蓋把熱氣蓋住', [['n', '小雲等了一會兒，整團趴在碗蓋上，不肯走了。大家輪流靠著牠歇了一下，軟軟的。']], (R) => R.sta(30)]] },
    again: [[['n', '小雲早就等在爐子旁邊了。鍋蓋一掀開，牠就一頭鑽進熱氣裡，再出來的時候大了一圈。'], ['n', '牠飄到前面替你們開路，走到哪裡，哪裡的霧就散開。']], (R) => R.luck()],
    last: [[['n', '小雲今天是跟著一大片雲來的。大片的雲停在遠處等牠。'], ['n', '小雲繞著你們轉了一圈，在你手心裡放下一樣東西，朝那一大片雲飄了過去。']], (R) => R.treasure()],
    after: [[['n', '天上有一小團雲，你們走到哪裡，牠跟到哪裡。吃飯的時候，牠沉下來替你們擋住了風。']], (R) => R.heal(0.12)] },
];

// —— 給客人的回禮、收下的東西：都照這一層的等級算，不會太多 ——
const Reward206 = {
  lv() { const f = Explore.floorDef(); return (f && f.lv) || 1; },
  coin(k) { const n = Math.round((30 + Reward206.lv() * 1.6) * k * U.rand(0.85, 1.15)); Explore.gMoney(n); return `${U.n(n)} 文`; },
  stone(k) { const n = Math.max(2, Math.round((3 + Reward206.lv() / 30) * k)); Explore.gStone(n); return `石材 +${n}`; },
  item(id, n) { Explore.gItem(id, n); return `${INGREDIENTS[id].name} ×${n}`; },
  spice(n) { return Reward206.item(U.pick(['chili', 'pepper', 'cumin', 'sesame', 'sugar', 'vinegar']), n); },
  herb(n) { return Reward206.item(U.pick(['gancao', 'bohe', 'aicao', 'jinyin', 'danggui', 'huangqi', 'shouwu', 'tianma']), n); },
  potion(n) { const k = Reward206.lv() < 40 ? 'salve' : 'pill'; Explore.gPotion(k, n); return `${POTIONS[k].name} ×${n}`; },
  curio(rare) { return `古玩「${Explore.gCurio(null, !!rare)}」`; },
  treasure() { return Explore.ctx().treasure(); },
  tool() { return Explore.gTreasureTool(); },
  recipe() { const nm = Explore.gRecipe(4, null, 3); return nm ? `學會『${nm}』` : Reward206.coin(3); },
  rumor() { const t = Explore.ctx().rumor(); return t ? `聽到一則傳聞：${t}` : Reward206.coin(1); },
  warp(n) { Warp.give(n); const g = Explore.run.gain; g.warp = (g.warp || 0) + n; return `${WARP.name} ×${n}`; },
  exp(k) { const n = Math.round((8 + 5 * lvPow(Reward206.lv())) * k); Explore.giveExp(n); return `經驗 +${n}`; },
  rep(n) { G.rep += n; return `名聲 +${n}`; },
  sta(n) { const g = HP48.rest(Explore.run, n); return g ? `體力 +${g}` : Reward206.qi(0.3); },   // 本來就是滿的：換成真氣
  heal(p) { const r = Explore.run, n = Explore.heal(Math.round(r.pool0 * p)); return n ? `生命 +${n}` : Reward206.qi(0.3); },
  qi(p) { const r = Explore.run; for (const id of r.party) Explore.qiAdd(id, Math.round(Explore.qiMax(id, r) * p), r); return '真氣回復'; },
  luck() { const b = Explore.run.buffs; b.luck = Math.max(b.luck || 1, 1.3); return '搜刮收穫上升'; },
  ward() { const b = Explore.run.buffs; b.ward = Math.min(b.ward || 1, 0.88); return '隊伍受到的傷害下降'; },
};

const Guest206 = {
  P: 0.55,   // 有客人聞得到這道菜的香味時，來的機會（一趟最多一位）
  st() { return G.guest206 || (G.guest206 = {}); },
  n(id) { return Guest206.st()[id] || 0; },
  // 這裡、這道菜，會引來誰
  pool(r, rid) {
    if (!r || r.area.town || r.guest206) return [];
    const cls = Dish39.cls(rid);
    return GUESTS206.filter((v) => (!v.where || v.where.includes(r.areaId)) && (!v.like || v.like.includes(cls)) && (Guest206.n(v.id) < 3 || v.after));
  },
  roll(r, rid) {
    const L = Guest206.pool(r, rid);
    if (!L.length || Math.random() >= Guest206.P) return null;
    return U.weighted(L.map((v) => [v, Guest206.n(v.id) < 3 ? 3 : 1]));   // 還有故事沒說完的先來
  },
  // 說話的人
  who(v) {
    if (v.self) return { name: v.name, look: LOOKS.player, noact: true };   // 倒影由 Camp206 畫
    return v.look ? { name: v.name, look: v.look } : 'narr';
  },
  lines(v, L) { const g = Guest206.who(v); return L.map(([w, t]) => [w === 'g' ? g : w === 'p' ? 'player' : 'narr', t]); },
  // 演一段；done 之後回到探索
  play(v, done) {
    const S = Guest206.st(), n = Guest206.n(v.id), r = Explore.run;
    r.guest206 = v.id; S[v.id] = n + 1;
    const give = (fn) => { let t = ''; if (fn) { t = fn(Reward206); Explore.log(`${v.name}：${t}。`, 'loot'); UI.renderTop(); } return t ? [['narr', `（${t}）`]] : []; };
    if (n || !v.shy) Camp206.come();
    if (n === 0) {
      const L = Guest206.lines(v, v.first.l), last = L[L.length - 1];
      last.push(v.first.c.map(([text, l, fn]) => ({ text, fn: () => { Camp206.come(); return Guest206.lines(v, l).concat(give(fn)); } })));
      return Explore.say(L, done);
    }
    const [l, fn] = n === 1 ? v.again : n === 2 ? v.last : v.after;
    const L = Guest206.lines(v, l).concat(give(fn));
    Explore.say(n > 2 ? Talk159.quiet(L) : L, done);
  },
};

// ---------- 坐下來吃 ----------
const Camp206 = {
  STA: 8,        // 補的體力：每個人 STA，再加菜的等級 ×STA_T
  STA_T: 4,
  AFF: 2, QI: 0.2,   // 合口味的夥伴：好感、真氣（同一趟每人一次）
  MEAT: ['wine', 'kaixuan', 'dragonshrimp', 'guibei', 'icecod', 'yinyu', 'tieshen'],   // 肉、河鮮以外，慧明也不吃的
  show: null,    // 畫面上的爐子：{ r, fi, rid, al, off, guest }
  why(r) {
    if (!r || r.over || r.battle || r.encounter) return '現在不行';
    if (Dish39.lairBoss()) return '這裡不能久留';
    return Explore.timeLeft(r) > 0 ? '' : '夜已深';
  },
  // 這一趟撿到、可以拿來加料的食材
  adds(r) { const g = (r && r.gain && r.gain.items) || {}; return Object.keys(g).filter((k) => g[k] > 0 && (G.stock[k] || 0) > 0 && INGREDIENTS[k]); },
  open(rid) {
    const r = Explore.run; if (Camp206.why(r) || !Dish39.box(r).includes(rid)) return;
    const L = Camp206.adds(r); if (!L.length) return Camp206.start(rid);
    // v211：加的料跟菜不同類，會搭出另一種效果；沒試過的不說
    const tile = (k) => { const p = Mix211.pair(Dish39.fxKey(rid), Dish39.ingFx(k)), ok = Mix211.known(p); return `<button class="b39-tile" data-act="camp206" data-id="${rid}" data-k="${k}">${typeof iconImg === 'function' ? iconImg(k, 32) : ''}<span class="b39-tst">${ok ? Mix211.tag(p) : ''}</span><i>${INGREDIENTS[k].name}</i><small>${!p ? '效果更強' : ok ? MIX211[Mix211.id(p)].name : '沒試過'}</small></button>`; };
    UI.modal(`<h2>『${Dish39.name(rid)}』要加點料嗎？</h2><div class="b39-grid c206">${L.map(tile).join('')}</div>`,
      [{ text: '返回' }, { text: '不加，直接吃', cls: 'primary', fn: () => setTimeout(() => Camp206.start(rid), 0) }], { cls: 'd39-modal' });
  },
  // 這位夥伴吃不吃這道菜、合不合口味：'hit'、'sit'、'meat'（慧明不吃葷、不喝酒）
  taste(id, rid) {
    const c = COMPANIONS[id], r = RECIPE[rid]; if (!c || !r) return 'sit';
    if (TASTE206[id] && TASTE206[id].meat && (/酒|釀/.test(r.name) || Object.keys(r.ing).some((k) => Camp206.MEAT.includes(k) || ING39.meat.includes(k) || ING39.sea.includes(k)))) return 'meat';
    return (c.likes || []).some((t) => (r.tags || []).includes(t)) ? 'hit' : 'sit';
  },
  say(id, kind, rid) {
    const T = TASTE206[id], L = T && T[kind]; if (!L) return null;
    return Talk245.sip(rid, Talk245.fresh('吃' + id, Talk245.suit(rid, L.concat(Talk245.meal(id, kind))))).split('{C}').join(Path109.call(id));
  },
  // 邊走邊吃：合口味的夥伴說一句（只寫在紀錄裡）
  murmur(r, rid) {
    const L = r.mates.filter((id) => Camp206.taste(id, rid) === 'hit'); if (!L.length) return;
    const id = U.pick(L), t = Camp206.say(id, 'hit', rid); if (t) Explore.log(`${State.name(id)}：「${t}」`, 'dim');
  },
  start(rid, add) {
    const r = Explore.run; if (Camp206.why(r) || !Dish39.box(r).includes(rid)) return false;
    if (add && !Camp206.adds(r).includes(add)) add = null;
    if (add) { G.stock[add]--; r.gain.items[add]--; if (!r.gain.items[add]) delete r.gain.items[add]; }
    Explore.tick();
    Dish39.eat(rid, { camp: true, add });
    const tier = (RECIPE[rid] && RECIPE[rid].tier) || 1, sta = HP48.rest(r, Camp206.STA * r.party.length + Camp206.STA_T * tier);
    if (sta) Explore.log(`坐了一會兒，體力 +${sta}。`, 'good');
    // 合口味的夥伴
    const like = r.mates.filter((id) => Camp206.taste(id, rid) === 'hit'), T = r.taste206 || (r.taste206 = {}), happy = like.filter((id) => !T[id]);
    for (const id of happy) { T[id] = 1; Aff.add(G.companions[id], Camp206.AFF); Explore.qiAdd(id, Math.round(Explore.qiMax(id, r) * Camp206.QI), r); }
    if (happy.length) Explore.log(`這道菜很合${happy.map((id) => State.name(id)).join('、')}的口味。`, 'good');
    const hid = Hide245.camp(r, rid);   // v245：在這裡煮對了東西，隱藏祕境的路就開了（battle-12）
    if (Explore.headless) { if (hid) hid(); return true; }
    // 台詞：開場、最多兩位夥伴（合口味的先說）、客人
    //   v245：同一趟第二次坐下來就不再說開場
    const L = r.camp245 ? [] : [['narr', `${r.mates.length ? '你們' : '你'}找了塊平整的地方坐下，把小炭爐架起來。${Talk245.open(Dish39.cls(rid), rid)}`]];
    r.camp245 = true;
    const rest = Camp206.mix(r.mates.filter((id) => !like.includes(id)));
    for (const id of Camp206.mix(like).concat(rest).slice(0, 2)) { const t = Camp206.say(id, Camp206.taste(id, rid), rid); if (t) L.push([id, t]); }
    if (!r.mates.length) L.push(['narr', Talk245.sip(rid, Talk245.fresh('獨', Talk245.suit(rid, CAMP_ALONE206.filter((t) => !r.area.town || !/四周/.test(t)))))]);   // 夜市裡不說「四周靜得很」
    const v = hid ? null : Guest206.roll(r, rid);
    const S = Camp206.show = { r, fi: r.fi, rid, al: 0, off: false, guest: null, no: r.party.map((id) => id !== 'player' && Camp206.taste(id, rid) === 'meat') };
    const fin = () => { S.off = true; if (Explore.run === r && !r.over) Explore.render(); };
    Act180.meal(() => !S.off && Explore.run === r && !r.over);
    Explore.render();
    Explore.say(Talk159.quiet(L), () => {
      if (hid && Explore.run === r && !r.over) { fin(); return hid(); }
      if (!v || Explore.run !== r || r.over) return fin();
      if (v.self) { S.self = 0; S.fire2 = Guest206.n(v.id) !== 2; }   // 倒影：對面多一個爐子和一個你（最後一次爐子沒有點）
      if (v.spr) S.guest = { id: v.id, spr: v.spr, w: v.w, al: 0, x: 312, tx: 232, up: 0, pot: v.pot || 0 };   // 從右邊走進來，先停在遠一點的地方
      if (v.prop && !(v.id === 'soldier' && Guest206.n(v.id) === 2)) S.prop = { k: v.prop, name: v.name };   // 老兵最後一次沒有拿槍
      Guest206.play(v, fin);
    });
    return true;
  },
  mix(L) { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  // 動物客人走到爐子旁邊（或停到鍋子上面）；吃完從右邊離開
  come() { const S = Camp206.show, v = S && S.guest; if (v) { v.tx = Camp206.X(S.r) + (v.pot ? 0 : 14 + v.w / 2); v.tup = v.pot; } },
  X(r) { return Math.min(178, Explore.px(r.party.length - 1) + 52); },
  // ---------- 畫面：隊伍坐著（explore.js 畫隊伍的地方叫）。身子往下 6 格、腿收成盤坐，手上捧著碗，輪流湊到嘴邊 ----------
  sitK(r) { const S = Camp206.show; return S && S.r === r && !r.battle && !r.encounter ? Math.round(S.al * 6) : 0; },
  low(g, img, x, y, k) {   // 身子壓低、腿收起來：坐著吃和蹲下去都用這個
    g.save();
    try { g.beginPath(); g.rect(x - 40, 0, 104, 166); g.clip(); g.drawImage(img, 0, 0, 12, 18, x, y + k, 24, 36); } finally { g.restore(); }
    if (k < 5) return;
    g.drawImage(img, 0, 15, 12, 2, x - 3, 161, 30, 5);   // 盤著的腿
    if (!Explore.shadeless()) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x + 1, 165, 22, 1); }
  },
  sit(g, img, x, y, k, i, t) {
    Camp206.low(g, img, x, y, k);
    if (k < 5 || Camp206.show.no[i]) return;   // 不吃這道菜的人手上沒有碗
    const b = (t * 0.32 + i * 0.37) % 1, up = b < 0.3 ? Math.round(Math.sin(b / 0.3 * Math.PI) * 4) : 0, bx = x + 9, by = 159 - up;   // 碗
    g.fillStyle = '#2a2028'; g.fillRect(bx - 1, by, 10, 2); g.fillRect(bx, by + 2, 8, 2); g.fillRect(bx + 1, by + 4, 6, 1);
    g.fillStyle = '#f0ead8'; g.fillRect(bx, by, 8, 2); g.fillRect(bx + 1, by + 2, 6, 2);
    g.fillStyle = '#c8bca0'; g.fillRect(bx + 5, by + 2, 2, 2); g.fillStyle = '#c87840'; g.fillRect(bx + 1, by, 6, 1);
  },
  // 路人的東西（人是 Act159 畫的，面向左；這一層在他後面，所以都露在身體兩側）
  prop(g, k, x, y, t) {
    const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    if (k === 'wok') {   // 背上的大鐵鍋
      R('#16141a', 14, 10, 14, 18); R('#16141a', 12, 13, 18, 12); R('#3a3840', 14, 12, 13, 14); R('#3a3840', 13, 14, 16, 10); R('#5c5a66', 24, 14, 3, 9); R('#7e7c8a', 26, 15, 1, 5); R('#16141a', 28, 17, 3, 4);
    } else if (k === 'spear') {   // 長槍
      R('#2a1c12', -5, -8, 3, 44); R('#7a5636', -4, -8, 1, 44); R('#5a626c', -6, -18, 5, 10); R('#c8d2dc', -5, -19, 3, 10); R('#f0f6fa', -5, -17, 1, 7); R('#b03028', -6, -8, 5, 4);
    } else if (k === 'box') {   // 腳邊的藥箱
      R('#22140c', 24, 21, 14, 14); R('#7a4a28', 25, 23, 12, 11); R('#a06a3c', 25, 23, 12, 2); R('#22140c', 28, 18, 6, 3); R('#22140c', 25, 28, 12, 1); R('#e8c860', 30, 26, 2, 2); R('#e8c860', 30, 30, 2, 2);
    } else if (k === 'bag') {   // 信袋
      R('#2a1c10', 18, 17, 11, 11); R('#b08850', 19, 18, 9, 9); R('#d0aa70', 19, 18, 9, 3); R('#f4ead0', 21, 15, 5, 3); R('#b03028', 22, 16, 2, 1);
    } else if (k === 'lamp') {   // 提燈
      g.save(); g.globalCompositeOperation = 'lighter'; Env201.halo(g, x - 4, y + 24, 26, 4, '#ffb050', (0.07 + 0.015 * Math.sin(t * 5)) * g.globalAlpha); g.restore();
      R('#2a1c12', -5, 14, 8, 1); R('#2a1c12', -5, 15, 1, 4); R('#2a2018', -8, 18, 7, 11); R('#ffce6a', -7, 20, 5, 7); R('#fff2c0', -5, 22, 2, 4);
    }
  },
  // 寄居蟹背上的半個破碗
  bowl(g, x, y, al) {
    const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    g.save(); g.globalAlpha = al;
    R('#2a2430', -4, 0, 10, 2); R('#2a2430', -7, 2, 16, 3); R('#2a2430', -8, 5, 18, 5);
    R('#e8ecf0', -4, 1, 9, 2); R('#e8ecf0', -6, 3, 14, 3); R('#cfd6de', -7, 6, 16, 3); R('#4a78b0', -7, 6, 16, 1); R('#4a78b0', -3, 3, 2, 1); R('#4a78b0', 2, 3, 2, 1); R('#fff', -4, 2, 3, 1);
    R('#2a2430', 5, 1, 2, 3); R('#2a2430', 4, 4, 1, 3); R('#2a2430', 7, 3, 2, 2);   // 缺口和裂痕
    g.restore();
  },
  // 泥爐和鍋子
  stove(g, x, y, rid, t) {
    const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    R('rgba(0,0,0,0.35)', -11, 0, 22, 3);
    R('#3a2018', -8, -10, 16, 11); R('#8a4c30', -7, -9, 14, 9); R('#b06a44', -7, -9, 3, 9); R('#6a3622', 4, -9, 3, 9);
    R('#2a1008', -4, -6, 8, 5);
    const f = 2 + Math.round(Math.abs(Math.sin(t * 9)) * 2); R('#ff7a28', -3, -1 - f, 6, f); R('#ffd060', -1, -1 - Math.max(1, f - 1), 3, Math.max(1, f - 1));
    // 鍋
    R('#241c20', -9, -16, 18, 6); R('#4a4048', -8, -16, 16, 5); R('#6e6470', -8, -16, 16, 1); R('#241c20', -11, -15, 2, 2); R('#241c20', 9, -15, 2, 2);
    Feed206.dish(g, rid, x, y - 15, 14);
  },
  // ---------- 畫面：小炭爐、鍋子、熱氣、暖光；動物客人站在右邊 ----------
  draw(g, dt) {
    const S = Camp206.show, r = Explore.run; if (!S) return;
    if (r !== S.r || r.fi !== S.fi || r.battle || r.encounter || r.over) { Camp206.show = null; return; }
    S.al = Math.max(0, Math.min(1, S.al + (S.off ? -dt * 1.6 : dt * 3)));
    if (S.off && S.al <= 0 && !(S.guest && S.guest.al > 0)) { Camp206.show = null; return; }
    const t = Explore.t || 0, x = Camp206.X(r), y = 164;
    g.save();
    try {
      g.save(); g.globalCompositeOperation = 'lighter';
      Env201.halo(g, x, y - 8, 58, 6, '#ff9a40', (0.045 + 0.01 * Math.sin(t * 7) * Math.sin(t * 3.1)) * S.al);
      g.restore();
      g.globalAlpha = S.al;
      Camp206.stove(g, x, y, S.rid, t);
      // 熱氣
      for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; g.globalAlpha = S.al * 0.5 * Math.sin(k * Math.PI); g.fillStyle = '#fff6e8'; g.fillRect(Math.round(x - 4 + i * 4 + Math.sin(t * 2 + i * 2 + k * 5) * 2), Math.round(y - 26 - k * 16), 2, 3); }
      if (S.self !== undefined) {   // 鏡淵的倒影：左右相反，比這一邊快一點點
        S.self = Math.max(0, Math.min(1, S.self + (S.off ? -dt * 1.6 : dt * 1.2)));
        const px = Explore.px(0), i0 = r.party.indexOf('player');
        g.save();
        try {
          g.globalAlpha = 0.72 * S.self; g.translate(px + 24 + 262, 0); g.scale(-1, 1);
          Camp206.sit(g, getCharSprite(LOOKS.player).idle, px, 130, 6, i0, t + 0.35);
          if (S.fire2) Camp206.stove(g, px + 52, y, S.rid, t);
        } finally { g.restore(); }
        g.globalAlpha = S.al;
      }
      const pa = S.prop && Act159.list.find((a) => a.name === S.prop.name);
      if (pa) { g.globalAlpha = Math.max(0, Math.min(1, pa.al)); Camp206.prop(g, S.prop.k, Math.round(pa.x), Math.round(pa.y), t); }
      const v = S.guest;
      if (v) {
        if (S.off) { v.tx = 340; v.tup = 0; }
        v.al = Math.max(0, Math.min(1, v.al + (S.off && v.x > 268 ? -dt * 2 : dt * 2)));
        const d = v.tx - v.x, st = Math.min(Math.abs(d), (S.off ? 96 : 64) * dt); v.x += Math.sign(d) * st;
        v.up += Math.max(-60 * dt, Math.min(60 * dt, (v.tup || 0) - v.up));
        g.globalAlpha = 1;
        Feed206.beast(g, v.spr, v.w, v.x, v.al, (Math.abs(d) > 1 ? (Math.floor(t * 8) % 2 ? -2 : 0) : Math.sin(t * 2.4) > 0.86 ? 1 : 0) - Math.round(v.up), d > 1);
        if (v.id === 'crab') Camp206.bowl(g, Math.round(v.x), 143, v.al);
      }
    } finally { g.restore(); }
  },
};

// ---------- 端菜給妖物 ----------
const Feed206 = {
  EAT: ['beast', 'aquatic', 'undead', 'ghost', 'sprite', 'plant'],   // 會吃東西的種族；岩石、機關不吃
  sc: null,   // 吃完離開的那一幕：{ r, fi, id, rid, w, t }
  // 牠對這道菜：2 愛吃、1 會吃、0 不理
  taste(id, rid) {
    const cls = Dish39.cls(rid), T = FEED_LOVE206[id];
    if (T && T[0].split(',').includes(cls)) return 2;
    if (!RACE112.races(ENEMIES[id].tags).some((k) => Feed206.EAT.includes(k))) return 0;
    return cls === 'xian' || cls === 'rare' ? 2 : 1;
  },
  rec(id) { const e = Bestiary.rec(id); return e.fd206 || (e.fd206 = {}); },
  known(id, rid) { const e = Bestiary.get(id), m = e && e.fd206; return m ? m[Dish39.cls(rid)] : undefined; },
  // 圖鑑「愛吃」：試過、牠愛吃的
  loves(id) { const e = Bestiary.get(id), m = e && e.fd206; return m ? Object.keys(m).filter((k) => m[k] === 2 && DISH_CLS39[k]).map((k) => DISH_CLS39[k].name) : []; },
  // 能不能端菜：隨機遇到的才行（頭目、劇情、第一次進礦坑的那一場都不行）
  can(r) { const e = r && r.encounter; return !!(e && e.loot && !r.arena && !ENEMIES[e.spec.id].boss && !Explore.mineRats(r) && Dish39.box(r).length); },
  btnHTML(r) { return Feed206.can(r) ? '<button class="btn ex-btn" data-act="feed206"><b>🍲 端一道菜出來</b><small>看牠吃不吃</small></button>' : ''; },
  sniff(r) {
    if (!Feed206.can(r)) return;
    const s = r.encounter.spec; if (Dish39.box(r).some((rid) => Feed206.taste(s.id, rid) === 2)) Explore.log(`${Explore.foeName(s.id, r.encounter.opts)}沒有馬上撲過來，一直盯著你們的食盒。`, 'mark');
  },
  open() {
    const r = Explore.run; if (!Feed206.can(r)) return;
    const s = r.encounter.spec, W = ['試過了，牠不吃', '試過了，牠會吃', '牠愛吃'];
    const tile = (rid) => { const k = Feed206.known(s.id, rid); return `<button class="b39-tile ${k === 0 ? 'off' : ''}" data-act="feed206go" data-id="${rid}">${Bag39.dishImg(rid, 32)}<i>${Dish39.name(rid)}</i><small>${DISH_CLS39[Dish39.cls(rid)].name}${k === undefined ? '' : `<br>${W[k]}`}</small></button>`; };
    UI.modal(`<h2>要端哪一道菜給${Explore.foeName(s.id, r.encounter.opts)}？</h2><div class="b39-grid c206">${Dish39.box(r).map(tile).join('')}</div>`, [{ text: '返回' }], { cls: 'd39-modal' });
  },
  go(rid) {
    const r = Explore.run; if (!Feed206.can(r) || !Dish39.box(r).includes(rid)) return false;
    const e = r.encounter, id = e.spec.id, d = ENEMIES[id], nm = Explore.foeName(id, e.opts), k = Feed206.taste(id, rid), more = (e.spec.adds || []).length, el = !!(e.opts && e.opts.elite);
    Feed206.rec(id)[Dish39.cls(rid)] = k;
    if (k === 0) {
      Explore.log(`你們把『${Dish39.name(rid)}』擺在地上。${nm}看都不看一眼，還是擋在路中間。你們只好把菜收回來。`, 'dim');
      if (!Explore.headless) Explore.render();
      return 0;
    }
    Dish39.take(r, rid);
    Explore.log(`你們把『${Dish39.name(rid)}』擺在地上，退開幾步。`, 'mark');
    if (k === 2 && !el) {
      r.encounter = null;
      const T = FEED_LOVE206[id], own = T && T[0].split(',').includes(Dish39.cls(rid));
      Explore.log((own ? T[1] : `${nm}聞到香味就走不動了，把整盤菜吃得乾乾淨淨，心滿意足地走掉了。`) + (more > 1 ? '其他幾隻也跟著散了。' : more ? '另一隻也跟著走了。' : ''), 'good');
      Feed206.sc = { r, fi: r.fi, id, rid, w: Explore.foeW(id, false), t: 0 };
      if (e.loot) { Explore.scavenge(e.loot.f, e.loot.mul); r.searched++; }
      const got = []; Explore.ingDrop(d, got, [], 2, false, e.spec.L);
      if (got.length) Explore.log(`牠待過的地方留下了${got.join('、')}。`, 'loot');
      if (!Explore.headless) Explore.render();
      return 2;
    }
    // 分心：你們先動手
    r.encounter = null;
    const cls = Dish39.cls(rid);
    Explore.log(el ? `${nm}低頭吃了起來，眼睛卻一直沒有離開你們。` : `${nm}低下頭吃了起來。你們趁機先動手！`, 'good');
    Explore.startBattle(e.spec, Object.assign({}, e.opts, { loot: e.loot, fromEnc: true, fed206: { rid, cls, love: k === 2 } }));
    return 1;
  },
  // startBattle 裡叫的：第一次輪到牠們時還在吃；喝了酒的出手輕一些、被辣到的先受點傷
  start(b, o) {
    for (const x of [b, ...(b.adds || [])]) { x.stun = true; x.eat206 = o.rid; }
    if (o.cls === 'wine' || o.love) for (const x of [b, ...(b.adds || [])]) x.atk *= 0.9;
    if (o.cls === 'spicy') { b.hp = Math.round(b.hp * 0.9); Explore.log(`${b.name}被辣得直甩頭。`, 'good'); }
    else if (o.cls === 'wine') Explore.log(`${b.name}喝得搖搖晃晃。`, 'good');
  },
  busy(x) { x.eat206 = null; return U.pick([`${x.name}還埋著頭吃，沒空理你們。`, `${x.name}捨不得放下嘴邊的菜，慢了一步。`, `${x.name}滿嘴都是菜，來不及出手。`]); },
  // ---------- 畫面 ----------
  _d: {},
  dish(g, rid, cx, by, s) {
    if (Feed206._d[rid] === undefined) { let c = null; try { c = iconCanvas(rid) || null; } catch (e) { Dbg.err(e, 'Feed206.dish'); } Feed206._d[rid] = c; }
    const c = Feed206._d[rid]; if (c) g.drawImage(c, 0, 0, c.width, c.height, Math.round(cx - s / 2), Math.round(by - s), s, s);
  },
  beast(g, id, w, cx, al, dn, flip) {
    const spr = Explore.enemySprite(id, w / 2); if (!spr) return;
    const fly = Explore.hover(id) ? 6 : 0, x = Math.round(cx - w / 2), y = 166 - w - fly + dn, q = MonArt.padRect ? MonArt.padRect(spr, x, y, w, w) : [x, y, w, w];
    const a0 = g.globalAlpha; g.globalAlpha = Math.max(0, Math.min(1, al));
    if (!Explore.shadeless()) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(Math.round(cx - w * 0.35), 164, Math.round(w * 0.7), 3); }
    g.save();
    try { if (flip) { g.translate(Math.round(cx) * 2, 0); g.scale(-1, 1); } g.drawImage(spr, 0, 0, spr.width, spr.height, q[0], q[1], q[2], q[3]); } finally { g.restore(); }   // 往右走的時候轉過身
    g.globalAlpha = a0;
  },
  draw(g, dt) {
    const r = Explore.run, b = r && r.battle;
    if (b && b.eat206 && b.round <= 1) { g.save(); try { Feed206.dish(g, b.eat206, 206, 166, 14); } finally { g.restore(); } }
    const S = Feed206.sc; if (!S) return;
    if (r !== S.r || r.fi !== S.fi || r.battle || r.encounter || r.over) { Feed206.sc = null; return; }
    S.t += dt;
    const go = Math.max(0, S.t - 1.7), al = 1 - go / 0.9; if (al <= 0) { Feed206.sc = null; return; }
    g.save();
    try {
      if (S.t < 1.5) Feed206.dish(g, S.rid, 212, 166, 14);
      Feed206.beast(g, S.id, S.w, 240 - (S.t < 1.7 ? 4 : 0) + go * 46, al, S.t < 1.7 ? (Math.floor(S.t * 5) % 2 ? 2 : 0) : Math.floor(S.t * 8) % 2 ? -2 : 0, S.t >= 1.7);
    } finally { g.restore(); }
  },
};
if (typeof window !== 'undefined') Object.assign(window, { Camp206, Guest206, Feed206, GUESTS206, Reward206 });

(function () {
  let last = 0;
  const dr0 = Layers.below('Explore.draw', 'v206dish', Explore);
  Layers.add('Explore.draw', 'v206dish', function (g) {
    const out = dr0.apply(this, arguments);
    if (Camp206.show || Feed206.sc || (Explore.run && Explore.run.battle && Explore.run.battle.eat206)) {
      const now = performance.now(), dt = Math.min(0.05, Math.max(0, (now - (last || now)) / 1000)); last = now;
      try { Camp206.draw(g, dt); Feed206.draw(g, dt); } catch (e) { Dbg.err(e, 'v206dish'); }
    } else last = 0;
    return out;
  }, Explore);
})();
UI.onAct(['camp206', 'feed206', 'feed206go'], function (a, ds) {
  if (a === 'feed206') return Feed206.open();
  UI.closeModal();
  setTimeout(() => (a === 'camp206' ? Camp206.start(ds.id, ds.k) : Feed206.go(ds.id)), 0);
}, 'battle-11.js');

// ===== [v207mon] 怪物、首領、比武對手的泡泡多幾種感覺 =====
// 用途：2026-12-25 作者「顧客的對話氣泡跟怪物的對話氣泡等可以多加幾種不同的感覺」
//  ・TALK207：每一種一般妖物都有自己的句子（以前七十幾種只會冒「吱吱」「💢」）。有兇的、膽小的、貪吃的、守規矩的、可憐的、好笑的；不會說話的寫動作
//  ・新的時機：ko 打倒一位夥伴、again 遇過很多次的同一種（圖鑑打倒 AGAIN207 隻以上）
//  ・vs：某位夥伴在隊伍裡時，遇到牠會多看一眼（狐狸見胡九娘、亡魂見玄塵這類）
//  ・頭目、擂台對手：每個時機多一兩句，加上 ko。頭目倒下的那一句跟劇情有關，不加
//  ・泡泡的樣子：（）裡的動作用虛線框 act，膽小、快散掉的用小聲 soft（extra.css）
//  ・用到的地方：bestiary.js 的 Bestiary.line、battle-08 的 v55talk、arena.js 的 Arena.line、explore.js 的 Explore.mon、battle-07 的 HP42.knock
const TALK207 = {
  // ---------- 後山礦坑 ----------
  rat: { enc: ['（叼著半根蘿蔔，愣在路中間）', '吱！吱吱！（把乾糧往身後藏）', '（一雙小眼睛盯著你們的包袱）'], hurt: ['吱——！（蘿蔔掉了）'], low: ['（縮成一團，還抱著偷來的那塊餅）'], die: ['吱……（爪子鬆開，滾出一顆花生）'], flee: ['吱！（跟在你們後面，撿掉下來的餅屑）'], again: ['吱？……（一看是你們，掉頭就跑，結果撞到了牆）'] },
  bat: { enc: ['（整排倒掛著，一起睜開眼睛）', '吱——！（全都朝火把撲過來）', '（用翅膀包著臉，從縫裡偷看你們）'], hurt: ['（在空中打了個滾）'], low: ['（飛得歪來歪去，撞上岩壁）'], die: ['（啪噠，掉在你們腳邊）'], flee: ['（又倒掛回去，打了個呵欠）'] },
  beetle: { enc: ['（縮進殼裡裝成石頭）', '喀喀喀！（低頭頂過來）', '（背殼擦著岩壁，擦出一串火星）'], hurt: ['喀？（回頭看看自己的殼）'], low: ['（殼上裂了一道縫，趕緊拿土去糊）'], die: ['（整隻翻了過來，六隻腳朝天）'], flee: ['（等你們走遠，才伸出頭來）'] },
  lizard: { enc: ['（菌傘一亮一暗，周圍也跟著亮了一圈）', '噗。（噴出一口螢光粉）', '（菌絲裡纏著一條魚，魚還在動）'], hurt: ['噗、噗、噗！'], low: ['（身上的光越來越暗）'], die: ['（菌傘塌了，纏住的那條魚跳回水裡）'], flee: ['（慢慢把光收了起來）'] },
  cavelizard: { enc: ['（嘴角還露著半條魚尾巴）', '嘶……（擋在魚窩前面）', '（趴著曬螢光，瞇著一隻眼看你們）'], hurt: ['嘶！（尾巴甩起一片水花）'], low: ['（往水邊退，尾巴拖在地上）'], die: ['（肚皮朝上，漂走了）'], flee: ['嘶。（又趴回去了）'] },
  cavelord: { enc: ['（牠一抬頭，整條暗河的蜥蜴都不動了）', '嘶……（用舌頭舔了舔缺了角的老牙）'], start: ['（尾巴往岩石上一拍，石頭就裂了）'], hurt: ['（鱗片掉了兩片，牠低頭聞了聞）'], low: ['（喘著氣，還是不肯讓開）'], die: ['（牠趴了下去，暗河兩岸的蜥蜴都退進水裡）'], flee: ['（牠從鼻子裡噴了一口氣）'], ko: ['（牠抬起一隻腳，踩住倒下那人的影子）'] },
  crystalgolem: { enc: ['叮。……叮叮。', '（每走一步就叮一聲，走到你們面前停住）', '（胸口的晶石照出你們每個人的臉）'], hurt: ['叮！（掉了一小塊，彎腰撿起來裝回去）'], low: ['叮……叮……（連叮叮聲都走調了）'], die: ['（嘩啦啦碎了一地，每一塊都還在發亮）'], flee: ['叮。（揮了揮沒有手指的手）'], again: ['叮叮！（把上次掉過的那一塊摀得緊緊的）'] },
  scorpion: { enc: ['（尾巴舉得高高的，晃了晃）', '喀嚓、喀嚓。（兩隻鉗子一開一合）', '（從石縫裡倒著爬出來）'], hurt: ['（尾刺滴下一滴紫色的毒）'], low: ['（尾巴垂了下來，差點螫到自己）'], die: ['（蜷成一團，不動了）'], flee: ['喀嚓！（夾走你們掉的一根線頭）'], ko: ['（繞著倒下的人轉了一圈，尾巴收了起來）'] },
  lavalizard: { enc: ['（從岩漿裡冒出頭，吐了一個火泡泡）', '（甩了甩身上的岩漿，濺了一地）', '嘶呼——（噴出一口火，照得你們的影子亂晃）'], hurt: ['（打了個嗝，冒出一股黑煙）'], low: ['（鱗片一片一片暗下去）'], die: ['（沉回岩漿裡，冒了三個泡）'], flee: ['（在岩漿裡翻了個身，繼續泡）'], charge: ['（肚子鼓起來，紅得發亮）'] },
  emberling: { enc: ['來嘛，靠近一點，很暖的。', '柴……你們身上有柴嗎？', '（火苗竄高，照得整面岩壁通紅）'], hurt: ['噼啪！', '別吹！別吹我！'], low: ['要、要滅了……給我一片葉子燒也好……'], die: ['（只剩下一點火星，跳了兩下就滅了）'], flee: ['你們走了，就更冷了……'], again: ['又是你們，上回那陣風吹得我好冷。'], evade: ['我是火耶，怎麼打得到呀？'] },
  magmacolossus: { enc: ['（每走一步，地上就留下一個發紅的腳印）', '咕嘟……咕嘟……（胸口那團火滾個不停）'], hurt: ['（裂開的地方流出岩漿，又自己糊上了）'], low: ['（外殼冷掉變黑，腳抬不起來了）'], die: ['（站著不動，變成了一塊石頭）'], flee: ['咕嘟。'], charge: ['（胸口那團火燒成了白色）'] },
  veindrake: { enc: ['（花瓣一片一片打開，熱氣撲到臉上）', '（根在岩漿底下動了動）'], hurt: ['（掉了一片花瓣，落地就燒成灰）'], low: ['（花瓣一片一片收攏，把花心包起來）'], die: ['（花謝了，剩一顆燙手的蓮子）'], flee: ['（花瓣合了起來）'] },
  oreghoul: { enc: ['下工了嗎？……還沒敲鑼啊。', '（手裡的燈籠照過來，晃了晃）', '讓一讓，這車礦還沒推完。'], hurt: ['坑頂又掉石頭了？'], low: ['燈油……快沒了……'], die: ['收工了……總算收工了。'], flee: ['往上走就是出口。替我跟家裡說一聲。'], ko: ['石頭又壓到人了！快來人啊！'] },
  hazenewt: { enc: ['（爬過的石頭上冒著白煙）', '（尾巴一甩，甩出一片晚霞的顏色）'], hurt: ['（背上的霞光閃了兩下）'], low: ['（趴在石頭上，肚子一起一伏）'], die: ['（化成一縷紅霞散了）'], flee: ['（繼續趴著曬背）'] },
  // ---------- 荒山古墓 ----------
  wisp: { enc: ['你們的燈借我照一下好不好？', '這條路我走過三百遍了，還是走不出去。', '（繞著火把飛了兩圈）'], hurt: ['好凶……'], low: ['別、別吹熄我……'], die: ['啊……那邊，有光。'], flee: ['等等我……你們走太快了。'], again: ['我認得你們的燈。'], vs: { xuan: { enc: ['道長，可以請你帶路嗎？'] }, huiming: { enc: ['大師……唸一段經給我聽好不好？'] } } },
  wilddog: { enc: ['嗚——（瘦得肋骨一根一根數得出來）', '（盯著你們包袱裡的肉）', '汪！汪汪！（四隻腳都在抖，就是不肯退）'], hurt: ['嗷！'], low: ['（夾著尾巴，眼睛還盯著那個包袱）'], die: ['嗚……（把一塊石頭當成空碗，舔了兩下）'], flee: ['（跟了十幾步，坐下來看你們走遠）'], ko: ['（聞了聞倒下的人，叼走了一個饅頭）'] },
  packlord: { enc: ['（滿山的狗叫聲一下子全停了）', '（背上那排鬃毛一根一根豎起來）'], start: ['（牠低吼一聲，草叢裡亮起好多雙眼睛）'], hurt: ['（舔了舔傷口，又往前踏了一步）'], low: ['（瘸了一條腿，還是擋在狗群前面）'], die: ['（牠倒下去，狗群嗚嗚叫著散了）'], flee: ['（牠沒有追，只是一直看著你們走）'], ko: ['（仰頭嚎了一長聲，四面八方都有狗回應）'] },
  vine: { enc: ['（腳踝上多了一圈涼涼的東西）', '（地上的藤往火光這邊爬了一寸）', '來……坐下……歇一會兒……'], hurt: ['沙！（縮回去一截）'], low: ['（斷掉的地方流著汁，慢慢往土裡鑽）'], die: ['（鬆開了。藤底下長著一圈香菇）'], flee: ['再坐……一會兒嘛……'] },
  owl: { enc: ['咕。你後面那個是誰？', '（頭轉了整整一圈，又轉回來）', '咕咕，你們是今晚第三批了。'], hurt: ['咕！我的羽毛！'], low: ['咕……我下次不出聲了……'], die: ['（從枝頭上直直掉了下來）'], flee: ['咕——小心腳下。（你們腳下什麼也沒有）'], evade: ['咕咕，我在你後面。'], again: ['咕，又是你們。這次不嚇你們了，直接打。'] },
  zombie: { enc: ['（一跳一跳地跳到你們面前）', '呃……幾更了？', '（兩隻手直直伸著，袖子掉了半截）'], hurt: ['呃啊？（掉了一條手臂，撿起來夾在腋下）'], low: ['（跳不動了，改用爬的）'], die: ['（往後一倒，剛好倒回棺材裡）'], flee: ['（跳著跳著，跳錯了方向）'], vs: { xuan: { enc: ['（看見道長手裡的符，往後連跳三步）'] } } },
  horde: { enc: ['（前面的被後面的推著走，後面的還在推）', '擠……別擠……', '（幾百雙腳一起踏在地上）'], hurt: ['（倒了一排，後面又補上一排）'], low: ['（一層疊一層，壓垮了自己人）'], die: ['（像牆一樣的屍群塌了，亂葬崗總算安靜了）'], flee: ['（一整群一起轉過身，看著你們）'], ko: ['又……一個……來……一起擠……'] },
  ghostfire: { enc: ['（藍火湊過來，在你臉前停住）', '嘻，摸摸看呀，一點都不燙。', '（一朵變兩朵，兩朵變四朵）'], hurt: ['（噗的一聲，矮了一截）'], low: ['（縮得只剩一顆豆子那麼大）'], die: ['（化成一縷青煙，不見了）'], flee: ['嘻嘻，下次記得摸摸看。'] },
  wraith: { enc: ['你看見我的家了嗎？門口有棵棗樹的那家。', '（用指甲在石碑上劃了一道又一道）', '輪到我說話了嗎？……沒有人聽過我說。'], hurt: ['你們也不肯聽……'], low: ['我不喊冤了……我想回家……'], die: ['……謝謝。家裡的棗子應該熟了。'], flee: ['又走了，每個人都走了。'], ko: ['留下來陪我……好不好……'], vs: { huiming: { enc: ['大師，你唸經的時候，唸過我的名字嗎？'] } } },
  tombguard: { enc: ['（石頭做的眼珠往下轉，盯住了你們）', '來者止步。拜祭請走左邊。', '守陵。……第幾年了？'], start: ['擅入者，逐。'], hurt: ['（肩膀掉了一塊，站的姿勢還是沒變）'], low: ['職責……尚未……交接……'], die: ['（倒下來的時候，臉還是朝著外面）'], flee: ['不送。'] },
  boneknight: { enc: ['站住！口令！', '將軍歇下了，有話跟末將說。'], hurt: ['這副骨頭，比活著的時候還硬！'], low: ['刀斷了……還有拳頭！'], die: ['替末將……看著陵門……'], flee: ['算你們識相。'], ko: ['下一個！', '抬走！別躺在陵前！'], again: ['又是你們？末將的骨頭才剛接好！'] },
  zgeneral: { enc: ['吼——！（一掌拍裂了石碑）', '糧草……糧草到了沒有？'], hurt: ['不痛。早就不會痛了。'], low: ['弟兄們……先走……'], die: ['……雪停了啊。'], flee: ['回來……點名……還沒點完……'], ko: ['吼！（把倒下的人往旁邊拖了兩步，不讓後面的踩到）'] },
  skeleton: { enc: ['（下巴掉了，撿起來裝上，才想到要嚇人）', '（喀啦）喂，誰拿了我的左手？'], hurt: ['（數了數肋骨，發現少了一根）'], low: ['（只剩上半身，還在往前爬）'], flee: ['（揮了揮骨頭手，小指飛了出去）'] },
  swordwill: { enc: ['拔劍。', '（風裡有拔劍的聲音，四周卻沒有人）'], start: ['出手吧。不必留力。'], hurt: ['好。'], low: ['還沒……看夠……'], die: ['（插在亂石裡的斷劍，一柄一柄倒了下去）'], flee: ['劍都還沒拔，走什麼？'], ko: ['下一位。'] },
  // ---------- 狐仙古林 ----------
  tanuki: { enc: ['站住！此樹是我栽……下一句是什麼來著？', '（變成一個老婆婆，尾巴還露在裙子外面）', '客官，仙桃一顆十兩！……五兩？'], hurt: ['我的肚子！不能打肚子！'], low: ['我投降！我變成板凳給你坐行不行？'], die: ['（變成一片葉子，飄走了）'], flee: ['膽小鬼膽小鬼！……呼，走了走了。'], evade: ['嘿嘿，那是我變的樹樁！'], stun: ['哎？哎？腳黏住了！'], ko: ['咦，真的倒了？喂，你沒事吧？'], again: ['怎麼又是你們！我換個地方行了吧！'] },
  wildfox: { enc: ['（一整片紫色的菇，一起把傘轉過來）', '（甜甜的氣味飄過來，一條路看成了兩條）'], hurt: ['噗！（噴出一團紫色的粉）'], low: ['（菇傘的邊捲了起來）'], die: ['（菇倒了一片，底下滾出一隻雞腿）'], flee: ['（甜甜的氣味慢慢淡了）'] },
  bamboospirit: { enc: ['走這邊會踩到筍，走那邊。……算了，你們已經踩到了。', '（竹葉沙沙響，一根竹竿橫在路上）'], hurt: ['痛！這一節我長了三年耶！'], low: ['好了好了，我讓你們過就是了……'], die: ['（彎下去，又慢慢彈直了）'], flee: ['路上小心，別再踩到筍了。'], again: ['我認得你們的腳印。上次那棵筍沒有活下來。'], stun: ['（卡在兩根竹子中間）'] },
  mist: { enc: ['這邊，這邊，往這邊走……', '你剛才走過的路，已經不在了。', '（伸手不見五指，有人在你耳邊笑了一聲）'], hurt: ['打霧做什麼呀……'], low: ['太陽……不要出來……'], die: ['（霧散了，路就在腳邊）'], flee: ['走吧走吧，反正你們還會繞回來。'], evade: ['你打到的是霧喔。'], ko: ['睡吧，躺在霧裡很軟的。'] },
  foxfire: { enc: ['（藍火排成一列，照出一條路）', '（一朵火飄過來，嗅了嗅你們的袖子）'], hurt: ['（火苗往旁邊一歪）'], low: ['（一亮一暗，好像在叫同伴）'], die: ['（熄了。溪谷裡有一段路暗了下來）'], flee: ['（替你們照亮了一小段回去的路）'], vs: { jiu: { enc: ['（火苗低了下來，朝胡九娘拜了兩拜）'] } } },
  redfox: { enc: ['天色晚了，來我家坐坐嘛。……別問我家在哪。', '這位客官好面善，我們是不是在哪裡見過？', '嘴上說不怕，手怎麼握得這麼緊呀？'], hurt: ['哎呀，真不懂憐香惜玉。'], low: ['人家不玩了……'], die: ['嗚……早知道就去騙別人了……'], flee: ['路滑，慢點走呀～'], evade: ['我在這裡呢～', '往哪裡打呀？'], charge: ['看著我的眼睛。'], stun: ['我的、我的尾巴！'], ko: ['哎呀，睡得真香。', '倒了一個。接下來誰來陪我？'], again: ['唷，又來啦？上次我還沒哄夠你們呢。'], vs: { jiu: { enc: ['九、九娘姑姑？！……姪女什麼都沒做！', '姑姑怎麼跟人類走在一起？'] } } },
  foxguard: { enc: ['報上名來。', '（長刀一橫，月光從刀尖滑下去）'], start: ['奉令守山。得罪了。'], hurt: ['不退。'], low: ['還沒到……換班的時候。'], die: ['山門……交給下一個……'], flee: ['離開就好。別再來了。'], ko: ['還有誰。'], evade: ['慢了。'], vs: { jiu: { enc: ['……九娘大人。請別讓屬下為難。'] } } },
  phantom: { enc: ['（一個跟你一模一樣的人，對著你笑）', '變成你最怕的好了……掌櫃的，帳算錯囉！'], hurt: ['哎，我的臉花了。'], low: ['別看……別看我原來的樣子……'], die: ['（地上只剩下一撮狐狸毛）'], flee: ['你今晚會夢到我的。'], evade: ['猜猜看，我是左邊的還是右邊的？'], ko: ['他看見什麼了，怎麼嚇成這樣？'] },
  snowfox: { enc: ['（花瓣上的冰晶叮叮響）', '（周圍的雪都被吸進花心裡）'], hurt: ['（掉下一片冰，邊緣跟刀一樣利）'], low: ['（花心結了一層霜）'], die: ['（碎成一地冰花）'], flee: ['（又靜靜地開在那裡）'] },
  frostmoth: { enc: ['（翅膀一搧，你們的睫毛上就結了霜）', '（繞著你們呼出來的白氣打轉）'], hurt: ['（翅膀裂了一條細縫）'], low: ['（飛得越來越低）'], die: ['（落在雪地上，化掉了）'], flee: ['（在你們頭頂繞了一圈，灑下一點霜）'] },
  icegolem: { enc: ['（冰殼喀啦喀啦往下掉，臉上還是在笑）', '香……客？'], hurt: ['（笑臉上多了一道裂痕）'], low: ['廟……還在嗎……'], die: ['（倒下去，臉朝著狐仙廟）'], flee: ['慢……走……'], ko: ['（想扶倒下的人，力氣太大，反而扶得更歪）'] },
  shadowhound: { enc: ['（繞著你們的影子嗅個不停）', '（低頭看看腳下，沒有影子，又抬起頭來）'], hurt: ['嗚！（鬆開了咬住的影子）'], low: ['（趴在你的影子上，不肯走）'], die: ['（倒下去的時候，地上多了一個淡淡的影子）'], flee: ['（追著影子跑了幾步，一轉彎又追丟了）'], ko: ['（咬住倒下那人的影子，拚命甩頭）'] },
  // ---------- 偃師地宮 ----------
  cograt: { enc: ['嗡——這裡要掃地。請抬腳。', '灰塵。灰塵。灰塵。（繞著你們的鞋子轉）', '（小掃把對準了你們）'], hurt: ['掃具損壞。繼續清掃。'], low: ['還剩……半條走廊……沒掃……'], die: ['今日清掃……完成。'], flee: ['離開前請擦鞋底。'], ko: ['發現大型垃圾一件。'], again: ['又是這幾雙鞋。髒汙程度：相同。'], vs: { xiefu: { enc: ['這一位很乾淨。……其他的不行。'] } } },
  puppet: { enc: ['口令。……錯誤。口令。……錯誤。', '（頭喀的一聲轉了半圈，對準你們）'], hurt: ['左臂脫落。改用右臂。'], low: ['命令……是什麼……再查一遍……'], die: ['驅逐……失敗。明日……再試。'], flee: ['入侵者已退。回到原位。'], ko: ['已驅逐一名。還有數名。'], stun: ['關節卡死。請上油。'], vs: { xiefu: { enc: ['你也是偃甲。……為什麼站在那一邊？'] } } },
  mechbird: { enc: ['（發條聲在頭頂轉了一圈）', '嘎吱——嘎吱——（該上油了）', '（丟下一顆螺絲，正好砸中額頭）'], hurt: ['（一片竹片飛了出去）'], low: ['（翅膀一邊快一邊慢，原地打轉）'], die: ['（發條走完了，掉在地上不動）'], flee: ['（在門口繞了三圈，飛回去報告）'], evade: ['嘎吱！（往上竄了三尺）'] },
  gearspider: { enc: ['零件。……不是我們的。拆。', '（八把小鉗子一起張開）', '（盯上了你們的釦子）'], hurt: ['少了一隻腳。還剩七隻。'], low: ['找不到……合用的零件……'], die: ['（散成一地零件，每一件都排得整整齊齊）'], flee: ['（在後面撿你們掉的東西）'], ko: ['拆解……這個沒有螺絲。'], vs: { xiefu: { enc: ['發現好零件。很多好零件。'] } } },
  gearvine: { enc: ['（齒輪轉一格，藤就爬近一步）', '喀……沙……喀……沙……'], hurt: ['（掉了一個齒輪，趕緊用葉子去撈）'], low: ['（齒輪轉不動了，根還在找縫隙鑽）'], die: ['（齒輪一個一個從藤上掉下來）'], flee: ['（慢慢爬回牆縫裡去了）'] },
  armillspider: { enc: ['（背上的渾天儀轉一格，牠就跟著挪一步）', '推算……今日有客。凶。'], hurt: ['星位偏了半度。'], low: ['軌道……對不上了……'], die: ['（渾天儀停在今晚的星圖上）'], flee: ['推算沒有錯。你們果然會走。'], evade: ['這一招，早就推算過了。'] },
  goldkite: { enc: ['（嗡——翅膀一張開，整個房間都是金光）', '（飄帶從你們頭頂掃過去，叮的一聲）'], hurt: ['（飄下來一片金箔）'], low: ['（飄帶纏住了自己的翅膀）'], die: ['（一頭栽下來，發條還在嗡嗡響）'], flee: ['（回到樑上，收好飄帶）'], evade: ['（一個翻身，金光晃得人睜不開眼）'] },
  // ---------- 孤峰劍冢 ----------
  swordwisp: { enc: ['錚——', '（光點繞著你們的劍飛，好像在聞味道）'], hurt: ['錚！'], low: ['（嗡嗡聲細得快要聽不見了）'], die: ['（落在一柄舊劍的劍尖上，不見了）'], flee: ['錚……'], vs: { yan: { enc: ['（所有光點都停了下來，劍尖一起朝下）'] } } },
  swordghost: { enc: ['報上師門。……沒有師門也行。', '我等了這麼久，可別讓我失望。'], start: ['請。'], hurt: ['對，就是這樣。再來。'], low: ['原來我的劍，就慢在這裡……'], die: ['值了。……謝閣下賜教。'], flee: ['……又要等下一個人了。'], ko: ['承讓。', '劍不錯，人先歇歇吧。'], evade: ['你的腳步動得太早了。'], again: ['你們又來了。今天讓我先出劍。'], vs: { yan: { enc: ['這頭白髮……是當年封山的那位！請再賜我一劍！'] }, qing: { enc: ['青嵐劍派的步法？好，我正想領教。'] } } },
  swordslave: { enc: ['（鏽劍舉了起來，手骨一點都不抖）', '不是……我要……出劍……是劍要。'], hurt: ['（劍掉了，手自己爬過去撿）'], low: ['放開……讓我……放開……'], die: ['（手指總算一根一根鬆開了）'], flee: ['快……走……趁它……沒發現……'], ko: ['對不……住……'] },
  swordcrow: { enc: ['嘎！我的！都是我的！', '（張開翅膀，護在一窩碎劍片前面）', '（盯著你們腰間那把劍的穗子）'], hurt: ['嘎——！（羽毛和劍片一起飛了起來）'], low: ['嘎……窩……我的窩……'], die: ['（倒在窩邊，嘴裡還叼著一截劍穗）'], flee: ['嘎！嘎嘎嘎！（一路追著你們罵了半座山）'], again: ['嘎？！（把最亮的那片藏到屁股底下）'] },
  abysssword: { enc: ['你認得我是誰嗎？……不認得啊。', '（背後的斷劍一柄一柄轉過來）'], start: ['先打。打完也許就想起來了。'], hurt: ['這一劍，我好像教過別人。'], low: ['師父……叫我什麼來著……'], die: ['想起來了……原來我叫這個名字。'], flee: ['慢走。……我剛才要做什麼？'], ko: ['（從倒下的人手邊拿起劍，看了看，又放了回去）'] },
  ninesword: { enc: ['（九把劍繞著圈，誰也不讓誰）', '我先。……不，我先。……都別吵！'], hurt: ['第三把，你怎麼沒擋？'], low: ['只剩四把了……數一數，再數一數……'], die: ['（九把劍散落一地，沒有一把肯挨著另一把）'], flee: ['他們走了。……都怪第七把。'], ko: ['算我的！……明明是我砍倒的！'] },
  swordbamboo: { enc: ['（葉子一轉，全是劍光）', '錚錚。（風都停了，它還在響）'], hurt: ['（葉子掉下來，一片一片插進石頭裡）'], low: ['（竹節裂開，露出半截舊劍）'], die: ['（倒下去，壓平了一片雪）'], flee: ['錚。'] },
  // ---------- 摘星台 ----------
  starfox: { enc: ['（追著一顆流星跑過來，一頭撞上你們）', '嗷？（尾巴上的星星掉了一顆，趕緊踩住）'], hurt: ['嗷嗚！（星光灑了一地）'], low: ['（抱著自己的尾巴，不讓你們碰）'], die: ['（化成一道光，追流星去了）'], flee: ['（尾巴搖了搖，又抬頭看天）'], evade: ['（輕輕一跳，踩著星光躲開了）'], vs: { yaoguang: { enc: ['（聞了聞瑤光的袖子，尾巴搖個不停。……想起正事，又露出牙齒）'] } } },
  jaderabbit: { enc: ['你們有沒有看到我的藥杵？……你手上那個是不是！', '噓！我是偷跑出來的，別大聲！'], hurt: ['好痛！兔子也會生氣的喔！'], low: ['我、我眼睛本來就是紅的！沒有哭！'], die: ['（耳朵垂下來，抱著藥杵睡著了）'], flee: ['等一下，把月餅留下！'], stun: ['（耳朵打結了）'], ko: ['啊……我是不是敲太大力了？', '不、不關我的事！是他自己躺下的！'], again: ['又是你們！上次弄壞的藥還沒賠我！'], evade: ['蹦！'] },
  meteorgolem: { enc: ['（身上的星火燒得滋滋響）', '……落……地。……痛。'], hurt: ['（掉下來的碎塊又往天上飄）'], low: ['（星火熄了一半，露出黑漆漆的石頭）'], die: ['（燒完了，變成一塊普通的石頭）'], flee: ['……想……回……天上……'], ko: ['……我……太……重……嗎……'] },
  starmoth: { enc: ['（一身都是星粉，抖一抖就迷了你們的眼）', '（把你們的燈當成了星星）'], hurt: ['（星粉撒了一大把）'], low: ['（翅膀上的星粉掉得差不多了）'], die: ['（落在燈旁邊，身上的粉還在發亮）'], flee: ['（朝天上飛去，飛到一半又折回來）'], ko: ['（停在倒下的人鼻尖上）'] },
  starsteed: { enc: ['（銅環轉了起來，嗡——）', '（停在一格刻度上，指著你們）'], hurt: ['噹！（銅環凹了一塊）'], low: ['（銅環轉得一頓一頓的）'], die: ['（轉完最後一圈，停下來指著北邊）'], flee: ['（慢慢轉回原來的刻度）'] },
  starbones: { enc: ['第一千零三顆……別說話，我會數錯。', '（仰著臉，手指在空中點了點）'], hurt: ['啊！我數到哪裡了？'], low: ['天……要亮了……還差幾顆……'], die: ['都在……一顆也沒少……'], flee: ['走路輕一點。從頭再數，第一顆……'], ko: ['最吵的那個睡著了。很好。'], vs: { yaoguang: { enc: ['第七顆……第七顆怎麼站在地上？'] } } },
  starcarp: { enc: ['（尾巴一擺，灑了一串星星）', '（在半空中吐了個泡泡，泡泡裡有月亮）'], hurt: ['（鱗片上的星星滅了一顆）'], low: ['（張著嘴，慢慢往下沉）'], die: ['（化成一條發亮的水痕）'], flee: ['（繞著你們游了一圈才走）'] },
  // ---------- 虎牢古關 ----------
  oldsoldier: { enc: ['來者何人？……是敵是友？', '伍長，城外又有人來了。', '（頭盔歪著，槍握得筆直）'], hurt: ['還站得住！'], low: ['水……城裡還有水嗎……'], die: ['換……換班了……'], flee: ['敵軍退了！……退了嗎？'], ko: ['拿下一個！', '別踩他，抬到城牆下去。'], again: ['又來攻城了！快去敲鑼！'], vs: { lubu: { enc: ['那柄畫戟……是溫侯！溫侯回來了！', '溫侯，小的還守著門呢！'], die: ['溫侯……小的把門守住了……'] } } },
  warhorse: { enc: ['（前蹄刨著地，火星四濺）', '（背上的馬鞍是空的，一直在晃）', '嘶——！'], hurt: ['（用兩條後腿站起來，鬃毛上的火燒得更旺）'], low: ['（跪下一條前腿，又撐起來）'], die: ['（臥了下去，頭枕在一副舊韁繩上）'], flee: ['（追到關門口就停了，回頭望著城裡）'], vs: { lubu: { enc: ['（看見呂布，長長叫了一聲，前蹄踏了兩下）'] } } },
  banneret: { enc: ['看旗！……你們怎麼都不看旗？', '這面旗底下，沒有一個逃兵！'], hurt: ['旗杆斷了，我就是旗杆！'], low: ['風……再來一陣風……'], die: ['（倒下前把旗插進了石縫裡）'], flee: ['（把旗搖了三下）'], ko: ['好！擂鼓助威！'], again: ['又是你們！認得這面旗吧？'], vs: { lubu: { enc: ['呂字旗！快，把呂字旗升起來！'] } } },
  wardrum: { enc: ['咚。', '咚、咚、咚。（握著鼓槌的手朝你們點了點）'], start: ['咚咚咚咚咚——！'], hurt: ['咚？（鼓皮又破了一塊）'], low: ['咚……咚……'], die: ['（鼓槌掉在地上，滾了兩圈）'], flee: ['咚、咚。（收兵的鼓點）'], ko: ['咚！咚咚！'], stun: ['（鼓槌舉在半空中，敲不下去）'] },
  ghostarmor: { enc: ['（空空的頭盔裡，兩點綠火轉了過來）', '（一副鐵甲走過來，裡面是空的）'], hurt: ['（胸甲凹進去，匡啷一聲）'], low: ['（掉了一隻臂甲，還是繼續走）'], die: ['（整副鐵甲散在地上，裡面真的什麼都沒有）'], flee: ['（綠火晃了晃，回到隊伍裡去了）'], ko: ['（把倒下的人的頭盔戴在自己頭上試了試）'] },
  bonedrum: { enc: ['（鼓面上那張臉睜開了眼）', '聽。……地底下也在聽。'], hurt: ['別打臉！'], low: ['沒聲音了……怎麼沒聲音了……'], die: ['（鼓面上的臉閉上了眼）'], flee: ['（悶悶地響了一聲）'], ko: ['好聽。再倒一個。'] },
  beaconfire: { enc: ['有敵情！有敵情！', '（火焰竄上半天高，睜著兩隻眼睛）'], hurt: ['狼煙！快點狼煙！'], low: ['下一座烽火台……看見了沒有……'], die: ['……平安。（最後一縷煙直直地往上升）'], flee: ['敵情解除！解除！'], ko: ['傷兵一名！傷兵一名！'], again: ['又有敵情！還是同一批人！'] },
  // ---------- 流霞仙島 ----------
  xiacrab: { enc: ['（橫著走過來，擋在路正中間）', '喀嚓！（夾斷了一根樹枝給你們看）', '（吐了一串粉紅色的泡泡）'], hurt: ['（鉗子舉得更高了）'], low: ['（往沙裡鑽，只剩兩隻眼睛在外面）'], die: ['（六腳朝天，鉗子還夾著沙）'], flee: ['（橫著追了你們一段路）'], ko: ['（從倒下的人身上爬過去，留下兩排腳印）'] },
  xiacrane: { enc: ['鞋底擦乾淨了再上島。', '（單腳站著，把你們從頭看到腳）'], hurt: ['我的羽毛！三十年才換一次！'], low: ['別碰……那窩蛋。'], flee: ['慢走，不送。'], evade: ['粗手粗腳的。'], ko: ['倒下也別壓到花。'], again: ['又是你們。上回掉的那根羽毛還我。'] },
  peachspirit: { enc: ['一顆！兩顆！……少了一顆！是不是你們摘的！', '（樹枝全護到了桃子前面）'], start: ['先把手伸出來，我看看有沒有桃毛！'], low: ['熟的那顆……給你們……其他的別碰……'], flee: ['口袋翻出來再走！'], ko: ['躺在樹下，正好當肥料！……開玩笑的。'], again: ['又來了！我就曉得你們嘴饞！'], evade: ['沒打中！桃子也沒掉！'] },
  xiafox: { enc: ['我聞到三塊餅、一隻雞腿，還有一顆……梅子？', '你們走你們的，我跟我的，不礙事～'], hurt: ['不給就不給嘛，幹嘛打人！'], low: ['我還你們半塊餅行不行……'], evade: ['嘻，撲空了！'], ko: ['趁現在！（翻起了倒下那人的包袱）'], again: ['嘻嘻，我記得你們的飯糰，梅子口味的！'], vs: { jiu: { enc: ['咦，這位姊姊身上也有狐狸味耶？'] } } },
  xiawisp: { enc: ['（霞光聚成一團，在池面上滾）', '（停在你掌心上方，又跳開了）'], hurt: ['（顏色淡了一層）'], low: ['（縮得只剩一滴露水那麼大）'], die: ['（在你的手心留下一滴涼涼的月露）'], flee: ['（飄回池邊去了）'], evade: ['（散開來，又聚在一起）'] },
  jadegolem: { enc: ['仙芝……不賣。', '（玉做的手擋在那株仙芝前面）'], hurt: ['（身上裂了一道縫，裡面透出光來）'], low: ['仙芝……沒事吧……'], die: ['（倒下去的時候，特地避開了仙芝）'], flee: ['（低頭數了數仙芝，一株都沒少）'], ko: ['擋路。……挪開。'] },
  xiacarp: { enc: ['（啪！從水裡跳起來，撞上了你們）', '（掉下來又跳，跳了又掉下來）'], hurt: ['啪啪啪！'], low: ['（躺在石頭上，嘴一張一合）'], die: ['（翻了個身，順著瀑布漂走了）'], flee: ['（不理你們，繼續跳）'], again: ['（這次比上次多跳了三尺高）'] },
  jadecrane: { enc: ['（殼開了一條縫，一道珠光射了出來）', '（咕嘟，吐了一個泡泡）'], hurt: ['（啪的一聲合上了殼）'], low: ['（珠光忽明忽暗）'], die: ['（殼慢慢張開，珠子滾到你們腳邊）'], flee: ['（殼合了起來，縫裡還看得到一點光）'], ko: ['（合上殼，夾住了倒下那人的衣角）'] },
  jadeblossom: { enc: ['（花瓣一片片落下來，叮、叮、叮）', '開這一樹花要三百年。踩壞了拿什麼賠？'], hurt: ['（落了一陣花雨）'], low: ['花……快掉光了……'], die: ['（枝頭只剩一朵，還開著）'], flee: ['撿一片花瓣走吧。只准一片。'] },
  cloudspirit: { enc: ['噗～（軟軟地貼到臉上）', '你們有沒有帶吃的？讓我聞聞飯香就好。', '（變成一碗飯的樣子）'], hurt: ['噗！（凹下去，又彈回來）'], low: ['（變成了烏雲，滴了兩滴水）'], flee: ['噗……（變成揮手的樣子）'], evade: ['（從中間分成兩半，讓你打了個空）'], ko: ['（蓋在倒下的人身上，當被子）'] },
  thunderroc: { enc: ['（翅膀一抖，頭頂就劈下一道雷）', '（擋在巢前面，喉嚨裡滾著雷）'], hurt: ['唳——！'], low: ['（把蛋往翅膀底下撥了撥）'], die: ['（落了下來，把一大片雲都壓低了）'], flee: ['（盯著你們退出雷雲，才收起翅膀）'], charge: ['（全身的羽毛都立了起來，滋滋響）'] },
  skyguard: { enc: ['來意？……登記。', '（金漆剝落的臉，一點表情也沒有）'], start: ['還沒準備好的，不得登樓。'], hurt: ['力道還可以。'], low: ['還差……一點……'], flee: ['準備好了再來。'], ko: ['這一位，還沒準備好。', '一位不合格。'], again: ['又來了。比上回長進。'] },
  chimepuppet: { enc: ['叮噹。剛擦過的地，請不要踩。', '（拿著抹布走過來，身上的鈴鐺一路響）'], hurt: ['叮！（掉了一顆鈴鐺）'], low: ['還有……七扇窗……沒擦……'], die: ['叮……噹。（抹布疊得整整齊齊）'], flee: ['叮噹。客人慢走。'], ko: ['叮噹。這裡需要拖地。'], stun: ['（鈴鐺響個不停，腳卻不動）'] },
  clockturtle: { enc: ['滴。……你們比我算的慢了一刻。', '滴……答……（花了好一會兒才抬起頭）'], hurt: ['急……什麼……'], low: ['水……快漏完了……'], die: ['滴。（最後一滴水落了下去）'], flee: ['慢走……我也……慢走……'], evade: ['（縮進殼裡，漏壺裡的水一滴也沒灑）'], ko: ['睡……一會兒……我替你記著時辰……'] },
  // ---------- 歸墟海眼 ----------
  wreckbone: { enc: ['划啊！再划！就快到岸了！', '（握著半截船槳，一直對著空氣划）'], hurt: ['觸礁了！'], low: ['船長……看得到燈嗎……'], die: ['靠岸了……'], flee: ['帶我走……我還會划船……'], ko: ['有人落水！'], vs: { haire: { enc: ['是燈塔的姑娘！弟兄們，看得到燈了！'], die: ['燈……好亮。謝謝姑娘。'] }, hailao: { enc: ['這位老大，船上還缺不缺人手？'] } } },
  jiaoghost: { enc: ['嗚……嗚……（哭聲從水裡傳上來）', '你有沒有看到我的珍珠？……我哭不出來了。'], hurt: ['嗚——'], low: ['唱給我聽……唱什麼都好……'], die: ['（一顆小小的珍珠，沉到了沙裡）'], flee: ['嗚……連你們也走了……'], ko: ['別睡……這裡的水會把人蓋起來……'], vs: { haire: { enc: ['守燈的姊姊……燈還亮著嗎？'] } } },
  swirljelly: { enc: ['（傘蓋一張一收，水跟著打轉）', '（觸鬚飄過來，碰到的地方麻麻的）'], hurt: ['（軟綿綿地凹了進去）'], low: ['（轉得越來越慢）'], die: ['（化成一灘水）'], flee: ['（順著水流漂走了）'], ko: ['（繞著倒下的人轉圈圈）'] },
  lanternfish: { enc: ['（一盞暖暖的燈，後面是一排尖牙）', '來呀，來燈下說話。'], hurt: ['（燈閃了閃）'], low: ['（燈暗下去，你們才看清楚牠的樣子）'], die: ['（燈熄了）'], flee: ['路很黑喔……真的不要燈嗎？'], ko: ['第一個。', '（燈照在倒下的人臉上）'] },
  deepeel: { enc: ['（牆動了。那不是牆）', '（身子繞了長廊一圈，頭才出現）'], hurt: ['（水猛地一震）'], low: ['（身子一節一節鬆開）'], die: ['（長廊兩頭同時安靜了）'], flee: ['（尾巴還沒過完，你們已經走遠了）'], ko: ['（用舌頭舔了舔牙縫）'], charge: ['（身子一圈一圈收緊）'] },
  abyssjiao: { enc: ['（一點聲音都沒有，牠已經在旁邊了）', '……別動。'], hurt: ['（頭後面那圈鰭一下子張開）'], low: ['（往更深的地方退）'], die: ['（沉下去了，連個泡泡都沒冒）'], flee: ['……走吧。我會看著。'], evade: ['……後面。'], ko: ['……噓。'] },
  abysscrab: { enc: ['（你們剛才坐的那塊石頭站了起來）', '背上……輕了。誰起來了？'], hurt: ['（掉了一枝珊瑚）'], low: ['（縮回去，又想假裝成石頭）'], die: ['（這回真的不動了）'], flee: ['（蹲回原地，跟石頭一模一樣）'], ko: ['坐……坐著多好。'], again: ['（這回你們認出牠來了，牠有點不好意思）'] },
  bloodcoral: { enc: ['（一條魚游進去，就沒有再游出來）', '（枝枒朝你們這邊彎了彎）'], hurt: ['（斷枝流出紅色的水）'], low: ['（枝枒鬆開，放走了一群小魚）'], die: ['（整棵珊瑚都褪成了白色）'], flee: ['（枝枒慢慢張開，又在等下一條魚）'] },
  // ---------- 鏡淵 ----------
  mirrorimp: { enc: ['「如果那時候……」嘻，學得像不像？', '你剛才說什麼？「你剛才說什麼？」', '（拿碎鏡片照你的臉，笑得打滾）'], hurt: ['「哎喲！」……這句不是學的。'], low: ['「不要打了」……「不要打了」……'], die: ['「往前走吧。」……咦，這句是誰說的？'], flee: ['「我才沒有怕呢！」嘻嘻，你心裡是這樣說的。'], evade: ['「打中了！」……才沒有。'], ko: ['「我沒事……」他剛剛是這樣說的耶。'], vs: { mohui: { enc: ['咦，{妳|你}不是鏡子裡的人嗎？怎麼跑到外面去了？'] } } },
  shadowblade: { enc: ['（它跟你同時舉起了兵器）', '（你往左它也往左，只慢了半拍）'], hurt: ['（它低頭看傷口的樣子，跟你受傷的時候一樣）'], low: ['（它的動作跟不上你了）'], flee: ['（它學你轉身，學到一半停住了）'], ko: ['（它也做了一個倒下的樣子，又站起來）'] },
  regretwisp: { enc: ['對不起……我應該早一點說的……', '（霧裡有人在哭，哭得很小聲）', '那封信……寄出去就好了……'], hurt: ['都是我不好……'], low: ['說出來……就可以了嗎？'], die: ['……對不起。（這次有人聽到了）'], flee: ['走吧，趁還來得及……'], ko: ['對不起、對不起……我不是故意的……'] },
  echopuppet: { enc: ['來者何人……何人……人……', '（你咳了一聲，它也咳了一聲）'], hurt: ['痛……痛……痛……'], low: ['聲音……剩一點……點……'], die: ['（最後一聲回音，過了很久才停）'], flee: ['慢走……走……走……'], ko: ['倒了……倒了……了……'] },
  maskshade: { enc: ['（鑼鼓一響，它就在台上繞了一圈）', '客官想看誰的戲？……就演你吧。'], hurt: ['（面具歪了，趕緊扶正）'], low: ['這一齣……詞忘了……'], die: ['（朝台下鞠了一躬，面具落在地上）'], flee: ['戲還沒唱完呢。'], ko: ['好！倒得好！這才叫身段！'], evade: ['（水袖一甩，人已經到了台子另一頭）'], vs: { hongxiao: { enc: ['這位姑娘上過台吧？來，跟我對一段。'] } } },
  mirrormask: { enc: ['（你看見自己的臉，正對著你笑）', '這張臉我喜歡，借我用兩天。'], hurt: ['（鏡子裂了，照出好幾張你的臉）'], low: ['我的臉……我原來長什麼樣子？'], die: ['（鏡子朝著天花板，裡面一個人也沒有）'], flee: ['你的臉忘了拿喔。'], ko: ['他睡著的臉，我也有了。'] },
  shardwraith: { enc: ['（碎片中間那隻眼睛，眨了一下）', '（滿地的碎鏡片一起立了起來）'], hurt: ['（碎成更多片，眼睛也變得更多了）'], low: ['（有一片怎麼拼都拼不回去）'], die: ['（眼睛閉上了，只剩一地碎鏡片）'], flee: ['（每一片鏡子裡，你們都走遠了）'], ko: ['（把倒下的人照了又照）'] },
  // ---------- 黃泉渡口 ----------
  soullamp: { enc: ['迷路了嗎？跟著燈走就好。', '（燈籠往左邊照了照。左邊是河）', '這位客官，你的影子掉在後面了。'], hurt: ['別打翻了燈油。'], low: ['燈暗了……誰來替我點一下……'], die: ['原來迷路的是我……'], flee: ['不跟來嗎？……那就下回吧。下回一定。'], ko: ['我替他照路。', '來，這邊走，別怕。'], vs: { xuan: { enc: ['道長的符好刺眼，收起來好不好？'] } } },
  letheguard: { enc: ['過河憑證。……沒有？', '（鐵鍊拖在地上，一路滴著水）'], hurt: ['（鍊子響了一陣）'], low: ['我巡了……幾圈了……'], die: ['（斗笠落在河面上，漂走了）'], flee: ['活人。放行。'], ko: ['這個人先登記。', '（把鐵鍊的一頭放在倒下的人手邊）'], again: ['又是活人。你們走錯路走上癮了？'] },
  firesteed: { enc: ['（停在你們面前，車門自己開了）', '（鼻孔噴出兩道藍火）'], hurt: ['嘶！（車輪掉了一個，還是繼續跑）'], low: ['（低著頭，拉不動車了）'], die: ['（車停了。車上什麼也沒有）'], flee: ['（空車叩隆叩隆，又往河邊去了）'], ko: ['（跪下前腿，等倒下的人上車）'] },
};
// 頭目：每個時機多幾句（倒下那一句跟劇情有關，不加）
const BOSS207 = {
  lavagolem: { hurt: ['吾睡得正沉。'], rage: ['吵！'], low: ['火……別熄……'], charge: ['站穩了，小蟲。'], stun: ['怪哉，腳底怎麼生了根。'], evade: ['吾不過翻了個身。'], ko: ['倒了就好。安靜多了。', '塵歸塵。'] },
  zombieking: { hurt: ['好刀法！在本將軍帳下，汝可以帶一隊兵。'], low: ['雪停了沒有……'], charge: ['長槍在前，弓手在後！'], stun: ['誰……綁住了本將軍的腿？'], evade: ['當年北疆的箭，可比這快。'], ko: ['抬下去，好生安葬。', '戰場之上，死者不分敵我。'] },
  blackfox: { enc: ['這腳步聲……又是人類。'], hurt: ['嘖，弄髒了本座的尾巴。'], low: ['五百年……竟栽在這種地方……'], charge: ['跪下。'], stun: ['這是什麼把戲！'], evade: ['眼睛睜大些，人類。'], ko: ['倒了一個。', '人類的骨頭，還是這麼脆。'] },
  colossus: { hurt: ['胸甲凹陷兩寸。不影響運轉。'], low: ['警示。警示。警示。'], charge: ['請退後。……退後也沒有用。'], stun: ['第七齒輪夾入異物。'], evade: ['落點已算出。'], ko: ['入侵者減一。', '記錄：倒下一名。'] },
  swordsoul: { hurt: ['汝的劍沒有偏。'], rage: ['吾等這一劍，等了三百年。'], low: ['劍尖低了。是吾的劍。'], charge: ['接得住麼？'], stun: ['劍停了。'], evade: ['這一劍，吾看見了。'], ko: ['劍在人在。他的劍掉了。', '扶好他的劍。'] },
  skywolf: { hurt: ['這點力氣，只夠替吾抓癢。'], rage: ['今夜的星光全歸吾一個！'], low: ['（牠用爪子撥了撥地上的星石碎屑）'], charge: ['抬頭看。那顆星掉下來了。'], stun: ['地上的重量……真討厭。'], evade: ['凡人的眼睛，追不上星星。'], ko: ['（牠低頭聞了聞倒下的人，走開了）', '地上的東西，都很容易壞。'] },
  xiadragon: { hurt: ['池水都被汝等攪渾了！'], rage: ['霞光、潮水、風，都給本王過來！'], low: ['本王的鱗……怎麼暗了……'], charge: ['憋住氣。'], stun: ['誰拉住了本王的尾巴？'], evade: ['本王就是水，汝打水做什麼？'], ko: ['沖上岸去吧。', '岸上的東西，泡一下就壞了。'] },
  halberdsoul: { enc: ['有腳步聲！是來將麼？'], hurt: ['對！就是這個力道！'], rage: ['酒來！打得這麼痛快，該喝一大碗！'], low: ['痛快……再撐一回合！'], charge: ['退到城樓下也躲不掉！'], stun: ['是誰使詐！'], evade: ['腰馬沒坐穩！再來！'], ko: ['起來！這才打了幾回合！', '躺著別動，看吾打完！'] },
  yandemon: { hurt: ['這一劍{你}猶豫了。'], rage: ['{你}以為下了山，就算放下了？'], low: ['{你}身後……怎麼站了這麼多人……'], charge: ['{你}還記得這一招吧。'], stun: ['……是{你}的手拉住了我？'], evade: ['{你}自己的劍，也想騙{你}自己？'], ko: [() => (Mon207.fell('yan') ? '起來。三百年都撐過來了。' : '{你}帶來的人倒了。'), '早就說了，劍客不該有同伴。'] },
  guiao: { hurt: ['殼上的藤壺，掉了一片。'], rage: ['吾累了。都別動。'], low: ['讓吾……換一邊扛……'], charge: ['吾要伸腳了。'], stun: ['脖子……縮不回來了。'], evade: ['縮進殼裡就好。'], ko: ['海底很涼，好睡。', '沉下去的，吾會接著。'] },
  qianhui: { hurt: ['如果剛才往左邊躲……'], rage: ['重來！這一次不算！'], low: ['第幾次了……這是第幾次了……'], charge: ['讓吾替汝倒回那一天。'], stun: ['指針……不走了？'], evade: ['上一次，吾就是在這裡挨打的。'], ko: ['汝也開始後悔了。', '如果沒帶他來就好了，是不是？'] },
  emberwyrm: { hurt: ['吾的鱗片底下，全是火。'], rage: ['聽見了麼？整座山都在跳。'], low: ['別碰……吾的心……'], charge: ['山要咳嗽了。'], stun: ['火堵在喉嚨裡了……'], evade: ['岩漿沒有骨頭，打不斷的。'], ko: ['熔爐裡又添了一塊柴。', '涼得真快。'] },
  ferrylord: { hurt: ['客官，船漏水了，坐好。'], rage: ['今日這條河，客滿也要開船！'], low: ['老朽的船……也有靠不了岸的時候……'], charge: ['風浪大，客官抓穩。'], stun: ['水草……纏住船底了。'], evade: ['客官，那是老朽的倒影。'], ko: ['這位客官先上船了。', '一位。還坐得下幾位。'] },
  frostfox: { hurt: ['本宮的樹枝，斷了一根。'], rage: ['下雪了。再下大一點。'], low: ['樹底下……好像又有狐狸來了……'], charge: ['冷麼？馬上就不冷了。'], stun: ['樹根凍得太深了。'], evade: ['汝打中的是雪。'], ko: ['有一個留下來了。', '睡吧。本宮替汝蓋雪。'] },
  tianshu: { hurt: ['第三百六十齒崩落。'], rage: ['推演結果：不可放行。'], low: ['主人說，做完這件就回來……'], charge: ['請勿眨眼。'], stun: ['推演錯誤。推演錯誤。'], evade: ['這一招，圖譜第九卷裡有寫。'], ko: ['外客減一。推演修正。', '已倒下。不列入計算。'] },
  skyblade: { hurt: ['（換了一隻手握劍）'], rage: ['……劍還沒斷。'], low: ['劍……還剩一寸。'], charge: ['（滿天的劍一齊停住了）'], stun: ['……'], evade: ['（劍還在原地，人影已經不見了）'], ko: ['（一柄斷劍飛過來，插在倒下的人身旁）', '……可惜。'] },
  meteorhound: { hurt: ['（牠咬住自己的尾巴轉了一圈，更生氣了）'], rage: ['（牠把兩隻前爪搭在天河邊上，毛全炸開了）'], low: ['（牠把最後幾顆碎星攏到肚子底下）'], stun: ['（一顆星星卡在牙縫裡，牠拚命甩頭）'], evade: ['（牠追著自己吐出來的火星跑開了）'], ko: ['（牠湊過去聞了聞，發現不是流星，就走了）', '嗷！（尾巴搖得更快了）'] },
  wargeneral: { hurt: ['箭傷，刀傷，不差這一處！'], rage: ['號角呢？為何沒有人吹號！'], low: ['左翼……左翼還有人麼……'], charge: ['聽本將號令，三、二、一！'], stun: ['軍令……傳不出去？'], evade: ['想打中本將，還早十年！'], ko: ['敵將已倒！中軍，推進！', '打得有骨氣，把名字記下來。'] },
  luanbird: { hurt: ['（掉下來的火羽，落地還在燒）'], rage: ['（牠叫了三聲，一聲比一聲高，雲都燒紅了）'], low: ['（牠回頭理了理翅膀，天色暗了一下）'], charge: ['（牠把晨光和晚霞都收進翅膀底下）'], stun: ['（天停在黃昏，太陽不動了）'], evade: ['（火光一晃，枝頭上又站著一隻新的）'], ko: ['（牠用翅膀替倒下的人遮了遮太陽）', '（一片火羽，落在那人的胸口上）'] },
  deepwhale: { hurt: ['（牠翻了半個身，海底晃了一陣）'], rage: ['……吵。'], low: ['好久……沒有看過天了……'], charge: ['（牠張開了嘴，海水一直往裡面流）'], stun: ['……咦。'], evade: ['（你們打中的，只是牠背上的一塊礁石）'], ko: ['……睡吧。', '（牠的聲音低低的，跟哄孩子一樣）'] },
  wuxiang: { hurt: ['汝打自己也這麼用力麼？'], rage: ['鏡子碎一面，就多一百個汝。'], low: ['哪一張……是吾的臉……'], charge: ['來，照一照。'], stun: ['誰在鏡子外面，按住了吾？'], evade: ['左右是反的，汝打錯邊了。'], ko: ['他的臉吾收下了。', '鏡子裡的汝可沒有倒。'] },
  bellsoul: { hurt: ['（牠舔了舔前爪，瞪著你們）'], rage: ['（牠在門前走過來走過去，每踏一步就落一道雷）'], low: ['（牠回頭看了一眼樓上，沒有人下來）'], charge: ['（牠深吸一口氣，屋簷下的風鈴全停了）', '（雷光從鼓面一路爬到牠的角上）'], stun: ['（鼓面嗡嗡響，牠摀住了耳朵）'], evade: ['（一道閃電劃過去，牠已經蹲在屋樑上）'], ko: ['（牠把倒下的人往樓梯口推了推）', '（牠哼了一聲，尾巴掃了掃地）'] },
  shazuo: { hurt: ['這個痛，本衛記得。'], low: ['連昨日也……留不住麼……'], charge: ['倒回去，再倒回去。'], stun: ['昨日沒有這一刻。'], evade: ['汝昨日也是這樣揮的。'], ko: ['昨日他也倒在這裡。', '跟昨日一樣。'] },
  shaci: { hurt: ['一瞬而已。'], low: ['下一刻……別來……'], charge: ['定。'], stun: ['……這就是「停」。'], evade: ['慢。'], ko: ['停住了。很好。', '此刻少了一個。'] },
  shalai: { hurt: ['不要緊。日子還長。'], rage: ['怎麼……一轉眼就少了這麼多砂？'], low: ['原來……日子也有用完的一天……'], charge: ['一粒、一粒、再一粒……好了。', '等著，山要塌下來了。'], stun: ['正好歇一歇。'], evade: ['別急著打嘛。'], ko: ['躺一會兒，不急著起來。', '讓他先歇著。'] },
  sisui: { hurt: ['這個傷，本靈會記在冊上。'], rage: ['規矩就是規矩！'], low: ['沙漏還剩……一指深……'], charge: ['肅靜。時辰已到。'], stun: ['值冊上……沒有這一項。'], evade: ['汝晚了半息。'], ko: ['一名。記上。', '他的時辰到了。'] },
  shisuilong: { hurt: ['（牠抖了抖身子，掉下來幾張舊曆紙）'], low: ['（牠抱著沙漏，慢慢把頭埋了進去）'], charge: ['（鱗片一片一片立起來，每一片上都寫著一個日子）'], stun: ['（牠打了個呵欠，嘴合不上了）'], evade: ['（牠翻過一頁，你們的這一招就不在了）'], ko: ['（牠嗅了嗅倒下的人，翻了翻他的日子，沒有吃）', '（牠伸出舌頭，捲走了一粒砂）'] },
};
// 頭目對某位夥伴另外那一套，也各多一兩句
const BOSS207_VS = {
  blackfox: { jiu: { evade: ['汝的爪子從小就慢半拍。'], stun: ['妹妹……這一招是汝教他們的？'], ko: [() => (Mon207.fell('jiu') ? '妹妹，躺著別動。' : '汝帶來的人倒了。不扶麼？')] } },
  swordsoul: { qing: { charge: ['看好了。守門那小子，第一次就沒接住。'], evade: ['汝這一步，跟他一樣急。'] } },
  skywolf: { mo: { hurt: ['書上可沒寫這一招吧。'], ko: ['讀再多書也擋不住吾的爪子。'] } },
};
// 擂台對手（battle-03 的 DUEL_CAST_FIGHT：月份 × 低／高等級）
const ARENA207 = {
  4: {
    low: { enc: ['地平不平？平就好，老夫站不穩。'], hurt: ['哎喲，酒葫蘆可別打破！'], low: ['慢、慢著……老夫先打個嗝。'], charge: ['老夫這一倒，可是往你們那邊倒喔！'], stun: ['這地怎麼是歪的？'], evade: ['哎，老夫只是沒站穩。', '嗝，往左？往右？老夫自己也不曉得。'], ko: ['哎呀，下手重了。灌一口酒就醒了。', '酒量跟拳腳都得天天練。'] },
    high: { enc: ['葫蘆空了，拳頭可還有勁。請！'], hurt: ['這一拳，有三十年老酒的勁道！'], low: ['老夫三天沒喝，等的就是這一刻！'], charge: ['老夫清醒的時候可不多，看好了！'], stun: ['嘖，偏偏在這時候。'], evade: ['老夫的醉步，沒醉也走得出來！'], ko: ['扶他到旁邊歇著，老夫還沒盡興！', '躺下一個了。老夫先替他留一杯。'] },
  },
  5: {
    low: { enc: ['我、我叫石燧！打鐵的！得罪了！'], hurt: ['這一下比師父敲我的頭還重！'], low: ['鐵要燒到發白才算數……還沒、還沒完！'], charge: ['站開一點，火星會燙人！'], stun: ['手、手動不了！星兒，快潑水！'], evade: ['呼，好險。'], ko: ['啊！對不起！有沒有怎樣？', '師父說，打完要扶人家起來。'] },
    high: { enc: ['炎嶺的規矩，客人先出手。請。'], hurt: ['有幾分火候。'], low: ['好多年沒燒得這麼旺了。'], charge: ['退到門邊去，免得燒到桌椅。'], stun: ['哦？敢綁我的鞭子。'], evade: ['看火苗，別看人。'], ko: ['帶下去上藥。藥錢算炎嶺的。', '倒了一個。'] },
  },
  7: {
    low: { enc: ['站穩了沒？船上可沒人等你站穩！'], hurt: ['這拳有鹽味！好！'], low: ['老子暈船都沒這麼暈過！'], charge: ['抓好欄杆！……哦，岸上沒有欄杆。'], stun: ['誰把老子當錨拋啦！'], evade: ['浪來了要會閃，懂不懂！'], ko: ['喂，醒醒！老子還沒請你喝酒！', '落水一個！撈起來拍拍背！'] },
    high: { enc: ['把帆降了！今天哪裡都不去，就打這一場！'], hurt: ['哈！骨頭都響了！'], low: ['船還沒沉！再來！'], charge: ['老子這一腳，甲板都踩得裂！'], stun: ['嘿，討債的都沒綁得這麼牢！'], evade: ['老子是吃浪花長大的！'], ko: ['別起來，躺著看老子打！', '抬到陰涼的地方去，別曬著！'] },
  },
  9: {
    low: { enc: ['先說好，不准拔翅膀！'], hurt: ['嗚，這對翅膀是新長的耶……'], low: ['我、我頭好暈……是誰在轉？'], charge: ['一閃一閃，好看吧？看久一點。'], stun: ['哎呀呀，線、線纏住了！'], ko: ['咦，睡著了？我的鱗粉灑太多了嗎？', '贏了一個！攤子有希望了！'] },
    high: { enc: ['請坐穩。這一齣沒有替身。'], hurt: ['這一下把在下的頭巾都打歪了。'], low: ['香快燒完了……'], charge: ['下一齣，請諸位入戲。'], stun: ['機關卡住了。見笑。'], ko: ['這位客官入戲太深了。', '一位離席。戲接著演。'] },
  },
  10: {
    low: { enc: ['站好。站歪的，本座不打。'], hurt: ['有練過。'], low: ['本座的鍋還在灶上……'], charge: ['閉眼。一下就好。……意思是，不會痛太久。'], stun: ['鬆手。本座數到三。'], evade: ['本座切菜的時候，手躲得比這還快。'], ko: ['抬去廚房。……意思是，灶邊暖和。', '沒死。本座看過火候了。'] },
    high: { enc: ['上回那一掌，本座回去想了四十九天。'], hurt: ['這火候對了。'], low: ['四十九天……沒有白練。'], charge: ['這一掌本座只打給看得起的人。'], stun: ['哼，連本座的手腕都敢扣。'], evade: ['刀工沒練到家，打不著本座。'], ko: ['站起來。本座等你一盞茶。', '倒得不難看。'] },
  },
};
const Mon207 = {
  AGAIN: 12, AGAINP: 0.3, STARTP: 0.4, KOP: 0.75, TALKP: 0.72,
  SOFT: { wisp: 1, wraith: 1, regretwisp: 1, jiaoghost: 1, swordslave: 1, clockturtle: 1, echopuppet: 1, soullamp: 1, starbones: 1 },
  // 一般妖物：先看有沒有跟這位夥伴、這是第幾次遇到有關的話；回傳句子陣列或 null
  pick(id, ev) {
    const T = MONSTER_TALK[id];
    if (!T) return null;
    if (T.vs && Explore.run && !Explore.run.arena) {
      const k = Object.keys(T.vs).find((c) => Explore.inParty(c));
      if (k && T.vs[k][ev] && Math.random() < 0.6) return T.vs[k][ev];
    }
    const B = Bestiary.get(id);
    if (ev === 'enc' && T.again && B && (B.k || 0) >= Mon207.AGAIN && Math.random() < Mon207.AGAINP) return T.again;
    return T[ev] || null;
  },
  // 不會說話的妖物（遇敵時全是動作）：有一部分機會照舊只叫一聲（bestiary.js 的 MONSTER_MOOD）
  wild(id) {
    const T = MONSTER_TALK[id];
    if (!T || ENEMIES[id].boss) return false;
    if (T.wild207 == null) T.wild207 = (T.enc || []).every((t) => /^[（吱喀嘎嗷汪嘶咕噗叮咚錚嗚]/.test(t) && !/）.*[\u4e00-\u9fff]{4}/.test(t)) ? 1 : 0;
    return !!T.wild207;
  },
  fell(id) { const r = Explore.run; return !!(r && r.lastKO === id); },
  // 說到倒下的那一位：照他是男是女
  who(t) { const r = Explore.run; return r && Sex33.of(r.lastKO) === 'f' ? t.replace(/他(?!們|人)/g, '她') : t; },
  // 泡泡的樣子
  cls(id, text) {
    if (/^（[^（）]*）$/.test(text || '')) return ' act';
    return Mon207.SOFT[id] ? ' soft' : '';
  },
  // 打倒一位夥伴
  ko() {
    const b = Explore.run && Explore.run.battle;
    if (b && b.hp > 0 && !(b.stunnedNow || b.stun)) Explore.mon(b.id, 'ko');
  },
};
(function () {
  const add = (T, S) => { for (const ev in S) if (ev !== 'vs') T[ev] = (T[ev] || []).concat(S[ev]); };
  for (const id in TALK207) {
    if (!ENEMIES[id]) { Dbg.err(new Error('沒有這種妖物：' + id), 'v207mon'); continue; }
    const T = MONSTER_TALK[id] || (MONSTER_TALK[id] = {});
    add(T, TALK207[id]);
    if (TALK207[id].vs) T.vs = Object.assign({}, T.vs, TALK207[id].vs);
  }
  for (const id in BOSS207) if (TALK55[id]) add(TALK55[id], BOSS207[id]);
  for (const id in BOSS207_VS) for (const c in BOSS207_VS[id]) add(TALK55[id].vs[c], BOSS207_VS[id][c]);
  for (const m in ARENA207) for (const k in ARENA207[m]) {
    const v = (DUEL_CAST_FIGHT[m] || {})[k], T = v && ((v.fight && v.fight.talk) || v.talk);
    if (T) for (const ev in ARENA207[m][k]) (T[ev] || (T[ev] = [])).push(...ARENA207[m][k][ev]);   // 同一份陣列直接加，已經拿去用的踢館資料也跟著有
  }
  TALK55_P.ko = 0.7;
  Object.assign(MONSTER_TALK_P, { start: [Mon207.STARTP, 0], hurt: [0.75, 0.5], stun: [0.8, 0.9], evade: [0.5, 0.6], ko: [Mon207.KOP, 0] });
})();
if (typeof window !== 'undefined') window.Mon207 = Mon207;

// ===== [v211mix] 外出的菜：兩樣不同類的東西吃在一起，變成另一種效果 =====
// 用途：2026-12-25 作者「不同類型的東西吃了不一定是疊加狀態，而是有不同的驚喜或效果……避免又增加攻擊又減傷」
//  ・只有一道菜：照舊是那一類的效果。同一類的吃兩份（兩道菜，或菜加料）：效果更足
//  ・不同類的：原本兩種效果都不算，換成 PAIR211 裡的那一種（66 種搭法、26 種效果）。沒有一種是攻擊和減傷一起給的
//  ・加了料就跟料搭；沒加料就跟上一道菜搭。第三道跟第二道搭
//  ・打頭目時一樣只剩一半（DISH_BOSS206）；數字分兩級，兩樣裡有一樣是功夫菜就算第二級
//  ・沒吃過的搭法不說會變成什麼，吃過就記在 G.eat211（帶到下一輪），挑菜的視窗可以翻「吃過的搭配」
//  ・戰鬥裡的效果：MIX211.fx 併進每個人的 Gear105.fx（跟裝備的效果同一套，同一種只取比較強的，不會加在一起）
//    其他的：MIX211.v 由 Mix211.val 查，用在 explore.js 的 win／addDown／ingDrop／mitigate／exploreCost、battle-06 的 v39dish、Path109.chance
const MIX_ORDER211 = ['atk', 'crit', 'brave', 'ward', 'move', 'potion', 'calm', 'exp', 'treasure', 'dodge', 'aff', 'luck'];
// t：說明；ic：小圖示（ICON_T）；fx(級, 打幾折)：戰鬥效果；v：[小, 大]，沒有效果時是 1 或 0
const MIX211 = {
  chase:  { name: '追打', t: '普通攻擊有機會再補一下', ic: ['m_xclaw', 0, ['#8a70c8', '#3a2a6a', '#f0e8ff']], fx: (i, h) => ({ double: { p: [0.18, 0.3][i] * h, mul: 0.6, txt: '順手又補了一下' } }) },
  drunk:  { name: '醉拳', t: '出手忽輕忽重', ic: ['gourd', 0, ['#c88a48', '#6a4020', '#ffe8b0']], fx: (i, h) => ({ drunk: [0.7, 1.3 + [0.18, 0.34][i] * h] }) },
  thorn:  { name: '硬碰硬', t: '挨打的時候，對手也會跟著受傷', ic: ['m_sandthorn', 0, ['#9aa2ac', '#4a525c', '#f0f4f8']], fx: (i, h) => ({ thorns: [0.12, 0.22][i] * h }) },
  burst:  { name: '一鼓作氣', t: '每場戰鬥的第一回合，出手特別重', ic: ['drum', 0, ['#d84838', '#7a2018', '#ffe0a0']], fx: (i, h) => ({ round1: 1 + [0.25, 0.45][i] * h }) },
  steal:  { name: '補進身子', t: '普通攻擊打中的時候，會回復一點生命', ic: ['m_fang', 0, ['#d83040', '#7a1820', '#ffc8c8']], fx: (i, h) => ({ steal: [0.08, 0.15][i] * h }) },
  qiround:{ name: '順氣', t: '戰鬥的時候，每回合會回復一點真氣', ic: ['swirl', 0, ['#5a9ad0', '#2a4a80', '#e0f0ff']], fx: (i, h) => ({ qiRound: [0.03, 0.05][i] * h }) },
  exec:   { name: '看準要害', t: '對手快倒下的時候，出手會更重', ic: ['m_cleave', 0, ['#b84050', '#5a1a24', '#ffd8d8']], fx: (i, h) => ({ exec: { hp: 0.3, mul: 1 + [0.2, 0.35][i] * h } }) },
  counter:{ name: '滑不留手', t: '閃開攻擊的時候，會跟著反打一下', ic: ['sk74_mirrors', 0, ['#b8d0e8', '#5a7090', '#ffffff']], fx: (i, h) => ({ dodgeCtr: [0.5, 0.8][i] * h }) },
  sweat:  { name: '一身輕', t: '中毒、虛弱很快就會好', ic: ['cloud', 0, ['#b8e0d0', '#4a8a78', '#ffffff']], fx: () => ({ shake: true }) },
  desperate: { name: '豁出去', t: '自己快倒下的時候，出手會更重', ic: ['anger', 0, ['#e04848', '#802020', '#ffd0c0']], fx: (i, h) => ({ desperate: { hp: 0.35, mul: 1 + [0.25, 0.45][i] * h } }) },
  qicut:  { name: '心靜', t: '使出招式的時候，耗的真氣會變少', ic: ['moon', 0, ['#b8c8f0', '#5a6aa0', '#ffffff']], fx: (i, h) => ({ qiCut: [0.12, 0.22][i] * h }) },
  shield: { name: '肚子有底', t: '每場戰鬥開始的時候，會先擋掉一點傷害', ic: ['shield', 0, ['#8ab0d8', '#3a5a8a', '#f0f8ff']], fx: (i, h) => ({ shield: [0.06, 0.12][i] * h }) },
  heavy:  { name: '沉得住氣', t: '受到蓄力後的重擊時，傷害會下降', ic: ['block', 0, ['#a89880', '#5a4a3a', '#f0e8d8']], fx: (i, h) => ({ heavyCut: [0.2, 0.36][i] * h }) },
  regen:  { name: '慢慢養好', t: '戰鬥的時候，每回合會回復一點生命', ic: ['sprout', 0, ['#58b04a', '#2e6a2a', '#e8f8b0']], fx: (i, h) => ({ regen: [0.01, 0.018][i] * h }) },
  first:  { name: '耳聰目明', t: '會搶先出手，也不容易被偷襲', ic: ['bolt', 0, ['#f4cc48', '#a87a18', '#fff8c0']], v: [0.5, 0.3], fx: () => ({ first: true }) },
  mood:   { name: '滋味難說', t: '每場戰鬥的效果都不一樣', ic: ['dizzy', 0, ['#c070d0', '#6a3080', '#f8e0ff']], L: ['chase', 'burst', 'thorn', 'steal', 'qicut', 'regen', 'exec'] },
  full:   { name: '吃撐了', t: '受到的傷害會下降，可是走路比較費力', ic: ['rice', 0, ['#f0ead8', '#8a6a4a', '#ffffff']], v: [0.9, 0.82], walk: 1.2 },
  after:  { name: '身子暖', t: '每打贏一場，全隊會回復一些生命', ic: ['heart', 0, ['#f07090', '#a03050', '#fff0f4']], v: [0.04, 0.08] },
  rest:   { name: '細水長流', t: '每走到新的一層，全隊會回復一些生命', ic: ['wave', 0, ['#4a9ae0', '#1a4a80', '#d8f0ff']], v: [0.04, 0.08] },
  light:  { name: '腳步輕', t: '探索比較不花體力', ic: ['feather', 0, ['#c8e0f0', '#6a8aa0', '#ffffff']], v: [0.75, 0.55] },
  path:   { name: '眼睛亮', t: '更容易找到往下的路', ic: ['m_eye', 0, ['#f0be38', '#8a6418', '#fff8d0']], v: [0.1, 0.2] },
  greed:  { name: '財氣', t: '打贏以後拿到的錢會變多', ic: ['moneybag', 0, ['#e0a840', '#7a4a18', '#fff0a0']], v: [1.4, 1.8] },
  dress:  { name: '一點不浪費', t: '更容易從妖物身上拿到食材', ic: ['basket', 0, ['#c09050', '#6a4420', '#ffe8b0']], v: [1.3, 1.6] },
  warm:   { name: '有說有笑', t: '打贏以後，夥伴的好感會上升', ic: ['smile', 0, ['#f4c848', '#a07020', '#fff8d0']], v: [3, 5] },
  teach:  { name: '互相提點', t: '等級最低的人會得到更多經驗', ic: ['book', 0, ['#7a4ab0', '#3a2060', '#f4ecff']], v: [0.3, 0.6] },
  dud:    { name: '藥性沖掉了', t: '會多回復一些生命，沒有別的效果', ic: ['wilt', 0, ['#90a070', '#4a5a38', '#e0e8c8']], v: [0.08, 0.14] },
};
// 誰配誰：[效果, 吃下去的感覺]（鍵照 MIX_ORDER211 的先後）
const PAIR211 = {
  'atk+crit': ['chase', '肉裡帶著一股辣味，大家越吃越有精神，筷子都停不下來。'],
  'atk+brave': ['drunk', '大家大口吃肉、大口喝酒，站起來的時候，每個人的腳步都有點晃。'],
  'atk+ward': ['thorn', '肉吃完了，湯也喝得一滴都不剩，全身上下都覺得結實了不少。'],
  'atk+move': ['burst', '有飯有肉，大家吃得飽飽的，都想趕快找個對手活動一下。'],
  'atk+potion': ['steal', '肉的香味蓋過了藥味，吃下去的東西全都補進了身子裡。'],
  'atk+calm': ['qiround', '吃完肉再喝一口茶，嘴裡就不膩了，氣也跟著順了。'],
  'atk+exp': ['exec', '仙膳蓋過了肉的腥味，大家吃完眼睛都變得很利，一看就知道對手的要害在哪裡。'],
  'atk+treasure': ['greed', '這一頓花了不少錢，大家都說今晚一定要把它賺回來。'],
  'atk+dodge': ['counter', '有魚有肉，吃得飽，身體又不覺得重，腳步特別靈活。'],
  'atk+aff': ['warm', '吃完肉還有甜的可以吃，大家的話都多了起來。'],
  'atk+luck': ['dress', '有葷有素，搭配得剛剛好。這一頓還沒吃完，就有人在想下一頓要煮什麼了。'],
  'crit+brave': ['drunk', '辣菜配酒，越吃越熱，每個人的臉都紅得跟燈籠一樣。'],
  'crit+ward': ['sweat', '大家被辣得直冒汗，再喝一碗熱湯，身上的濁氣就跟著汗一起出來了。'],
  'crit+move': ['burst', '這道菜太辣，每個人都多吃了一碗飯，肚子裡像有一團火在燒。'],
  'crit+potion': ['desperate', '藥膳本來就苦，再加上辣，吃得大家眼淚直流。連這個都吃得下去，還有什麼好怕的。'],
  'crit+calm': ['qicut', '大家剛剛還辣得一直張嘴哈氣，一口茶喝下去，心就靜了下來。'],
  'crit+exp': ['exec', '辣味一衝上來，仙膳的靈氣也跟著衝到腦門，整個人都清醒了。'],
  'crit+treasure': ['path', '上等的好料加了辣，吃完眼睛一下子就亮了，連暗的地方都看得很清楚。'],
  'crit+dodge': ['chase', '魚蝦很鮮，辣椒很香，大家搶著吃，手一個比一個快。'],
  'crit+aff': ['mood', '又甜又辣的，大家都沒有嚐過這種味道。'],
  'crit+luck': ['sweat', '青菜拌辣椒，吃得滿頭都是汗，身體反而輕鬆了。'],
  'brave+ward': ['after', '喝了酒再喝熱湯，全身從肚子一路暖到手指頭。'],
  'brave+move': ['full', '酒喝夠了，飯也吃飽了。大家摸著肚子站起來，誰都走不快。'],
  'brave+potion': ['dud', '酒喝到一半，才有人想起來，吃藥膳的時候不能喝酒。這下子，藥性全被沖掉了。'],
  'brave+calm': ['first', '剛有一點醉，又被濃茶壓了下去。人是清醒的，膽子也還很大。'],
  'brave+exp': ['path', '大家喝到半醉的時候，好像看到一個白鬍子老人朝前面指了指。再仔細一看，那裡根本沒有人。'],
  'brave+treasure': ['greed', '好酒好菜擺了一地，吃完以後，每個人都覺得今晚會發財。'],
  'brave+dodge': ['counter', '吃了魚又喝了酒，腳步東倒西歪的，別人反而碰不到。'],
  'brave+aff': ['warm', '喝了酒又吃了甜的，平常不好意思說的話，今晚都說出來了。'],
  'brave+luck': ['mood', '青菜配酒，肚子填不飽，很快就醉了。每個人醉的樣子都不一樣。'],
  'ward+move': ['shield', '用熱湯泡飯，呼嚕呼嚕吃了兩大碗，肚子裡很踏實。'],
  'ward+potion': ['after', '藥膳配熱湯，吃下去以後，連手腳都暖了起來。'],
  'ward+calm': ['qiround', '喝了湯又喝茶，一肚子都是水，不過氣倒是很順。'],
  'ward+exp': ['shield', '仙膳跟著湯一起喝下去，身上好像多了一層東西在保護自己。'],
  'ward+treasure': ['after', '這一鍋湯放了很多好料，喝完過了好一陣子，身上都還是熱的。'],
  'ward+dodge': ['heavy', '魚湯熬得又濃又白，喝下去以後，心也跟著定了下來。'],
  'ward+aff': ['after', '先喝湯，再吃甜的，吃完全身都暖洋洋的。'],
  'ward+luck': ['sweat', '清湯配青菜，吃得很清爽，身體一點負擔都沒有。'],
  'move+potion': ['rest', '藥膳拌在飯裡一起吃，補得比較慢，不過可以撐很久。'],
  'move+calm': ['light', '吃飽以後喝口茶，坐著休息一下，大家的腿都不痠了。'],
  'move+exp': ['light', '仙膳配飯，吃完以後，身體輕得好像要飄起來。'],
  'move+treasure': ['path', '珍饈配飯，吃完精神很好，連看東西都看得比平常遠。'],
  'move+dodge': ['light', '魚蝦配飯，吃起來不油膩，走起路來也很輕快。'],
  'move+aff': ['rest', '吃完飯還有甜的，大家都不急著走，慢慢吃、慢慢休息。'],
  'move+luck': ['dress', '青菜配白飯，簡單吃飽，走到哪裡都有力氣彎腰撿東西。'],
  'potion+calm': ['qicut', '藥膳配茶，兩樣都很苦，不過喝完以後，氣順了，心也靜了。'],
  'potion+exp': ['sweat', '藥膳和仙膳一起吃下去，身上的濁氣都散掉了。'],
  'potion+treasure': ['rest', '名貴的食材跟藥燉在一起，慢慢地補進身體裡。'],
  'potion+dodge': ['regen', '魚蝦的鮮味蓋過了藥味，吃著吃著，傷口就不痛了。'],
  'potion+aff': ['regen', '先吃苦的，再吃甜的。藥膳吃完了，嘴裡還是甜的。'],
  'potion+luck': ['regen', '藥膳配青菜，吃得清清淡淡的，身體自己會慢慢養好。'],
  'calm+exp': ['qiround', '仙膳配茶，喝完以後，丹田裡好像有一股泉水，一直往上冒。'],
  'calm+treasure': ['path', '好茶配好菜，吃完心就靜下來了，連遠處的風從哪個方向吹來，都聽得出來。'],
  'calm+dodge': ['first', '魚蝦配清茶，吃完連耳朵都變靈了，很遠的地方有動靜，也聽得一清二楚。'],
  'calm+aff': ['warm', '喝茶配甜點，大家聊起了小時候的事。'],
  'calm+luck': ['qicut', '青菜配茶，吃得好像在廟裡吃齋一樣，心也跟著靜了。'],
  'exp+treasure': ['path', '仙膳配珍饈，吃完以後，看什麼都清清楚楚的。'],
  'exp+dodge': ['first', '仙膳配魚蝦，吃完身體變輕了，手腳動得比腦子還快。'],
  'exp+aff': ['teach', '大家吃得很開心，把自己練功的訣竅都說出來了。'],
  'exp+luck': ['dress', '仙膳配青菜，吃完鼻子變得很靈，哪裡有能吃的東西，一聞就知道。'],
  'treasure+dodge': ['greed', '山珍海味都有了，好像在過年。既然是過年，就應該要有紅包。'],
  'treasure+aff': ['mood', '每一口的味道都不一樣，吃得大家心裡七上八下的。'],
  'treasure+luck': ['dress', '把好料切碎了炒青菜，大家吃到盤子裡一點都不剩。'],
  'dodge+aff': ['mood', '魚居然配甜點。大家你看我、我看你，最後還是吃完了。'],
  'dodge+luck': ['light', '魚蝦配青菜，吃完肚子不會太撐，正好可以走路。'],
  'aff+luck': ['warm', '要先把青菜吃完才有甜的可以吃，大家都搶著把盤子清空。'],
};
const Mix211 = {
  // 兩種效果湊成一組的代號；同一類沒有
  pair(a, b) { const i = MIX_ORDER211.indexOf(a), j = MIX_ORDER211.indexOf(b); return i < 0 || j < 0 || i === j ? null : i < j ? `${a}+${b}` : `${b}+${a}`; },
  id(p) { return PAIR211[p] ? PAIR211[p][0] : null; },
  // 吃過的搭法
  book() { return (G.eat211 = G.eat211 || {}); },
  known(p) { return !!(p && G.eat211 && G.eat211[p]); },
  // 現在身上的那一種（沒有是 null）。滋味難說：打鬥時換成這一場抽到的
  cur(r = Explore.run) {
    const e = r && r.dishEaten39; if (!e || !e.mix) return null;
    const id = Mix211.id(e.mix), b = r.battle;
    return id === 'mood' && b && b.mood211 ? b.mood211 : id;
  },
  is(id, r = Explore.run) { return !!r && !r.arena && Mix211.cur(r) === id; },
  lv(r) { return r.dishEaten39.mbig ? 1 : 0; },
  half(r) { return r.battle && r.battle.boss ? DISH_BOSS206 : 1; },
  // 不是戰鬥的那幾種：現在的數字（none：沒有效果時的值）
  val(id, none, r = Explore.run) {
    if (!Mix211.is(id, r)) return none;
    return none + (MIX211[id].v[Mix211.lv(r)] - none) * Mix211.half(r);
  },
  // 戰鬥效果：併進 Gear105.fx
  fx(r = Explore.run) {
    const id = r && !r.arena && r.battle ? Mix211.cur(r) : null, M = id && MIX211[id];
    return M && M.fx ? M.fx(Mix211.lv(r), Mix211.half(r)) : null;
  },
  text(p) { const M = MIX211[Mix211.id(p)]; return M ? `${M.name}：${M.t}` : ''; },
  // ---------- 吃下去、打贏、走到新的一層 ----------
  eaten(r, e) {
    const id = Mix211.id(e.mix), M = MIX211[id], fresh = !Mix211.known(e.mix);
    Mix211.book()[e.mix] = 1;
    Explore.log(`${PAIR211[e.mix][1]}（${M.name}：${M.t}）`, 'mark');
    if (id === 'dud') { const n = Explore.heal(Math.round(r.pool0 * M.v[e.mbig ? 1 : 0])); if (n) Explore.log(`全隊生命 +${n}。`, 'good'); }
    if (!Explore.headless && fresh) UI.toast(`${Mix211.icon(e.mix)}吃出了新的搭配「${M.name}」`, 'good');
  },
  start(r, b) {
    const e = r.dishEaten39; if (!e || !e.mix || Mix211.id(e.mix) !== 'mood') return;
    b.mood211 = U.pick(MIX211.mood.L);
    Explore.log(`肚子裡的東西翻了一下，這一場的效果是「${MIX211[b.mood211].name}」。`, 'dim');
  },
  win(r, b) {
    if (r.arena || !r.dishEaten39) return;
    if (Mix211.is('after', r)) { const n = Explore.heal(Math.round(r.pool0 * Mix211.val('after', 0, r))); if (n > 0) Explore.log(`身上還留著一股暖意，全隊生命 +${n}。`, 'good'); }
    if (Mix211.is('warm', r) && r.mates.length && (r.warm211 || 0) < Mix211.val('warm', 0, r)) {
      r.warm211 = (r.warm211 || 0) + 1;
      const id = U.pick(r.mates); Aff.add(G.companions[id], 1);
      Explore.log(`${State.name(id)}收起兵器，接著剛才吃飯時的話題說了下去。（好感 +1）`, 'good');
    }
  },
  floor(r) {
    if (!r || r.over || r.battle || !Mix211.is('rest', r)) return;
    const S = r.rest211 || (r.rest211 = {}), k = r.fi; if (S[k]) return;
    S[k] = 1;
    const n = Explore.heal(Math.round(r.pool0 * Mix211.val('rest', 0, r))); if (n > 0) Explore.log(`剛才那一頓的後勁上來了，全隊生命 +${n}。`, 'good');
  },
  // 互相提點：等級最低的那一位多拿一份（指定給誰的經驗不算）
  teach(n, ids, give) {
    const r = Explore.run; if (ids || !(n > 0) || !Mix211.is('teach', r) || r.party.length < 2) return;
    const id = r.party.reduce((a, c) => (State.lv(c) < State.lv(a) ? c : a));
    const m = Math.round(n * MIX211.teach.v[Mix211.lv(r)]); if (m < 1) return;
    if (!r.teach211) { r.teach211 = 1; Explore.log(`大家一人一句，把剛才那一場怎麼打的說給${State.name(id)}聽。`, 'dim'); }
    give(m, [id]);
  },
  // ---------- 畫面 ----------
  icon(p, size = 14) { const M = MIX211[Mix211.id(p)], s = M ? Gear105.icon(M.ic) : ''; return s ? s.replace('width="16" height="16"', `width="${size}" height="${size}"`) : ''; },
  tag(p, named) { const M = MIX211[Mix211.id(p)]; return M ? `<span class="b39-st" title="${M.name}">${Mix211.icon(p)}${named ? `<i>${M.name}</i>` : ''}</span>` : ''; },
  // 這道菜現在吃下去會怎樣（還沒吃過的搭法不說）
  hint(rid, r = Explore.run) {
    const e = r && r.dishEaten39; if (!e) return '';
    const k = Dish39.fxKey(rid), p = Mix211.pair(k, e.k), nm = Dish39.name(e.rid);
    if (!p) return `跟剛才的『${nm}』是同一類，效果會更強`;
    return Mix211.known(p) ? `剛才吃過『${nm}』，搭起來是「${Mix211.text(p)}」` : `剛才吃過『${nm}』，搭起來會怎樣，要吃了才知道`;
  },
  // 食盒裡照順序吃，兩道兩道搭起來的樣子
  boxHTML(L) {
    const out = [];
    for (let i = 1; i < L.length; i++) {
      const p = Mix211.pair(Dish39.fxKey(L[i - 1]), Dish39.fxKey(L[i]));
      out.push(!p ? '同一類，效果會更強' : Mix211.known(p) ? `${Mix211.tag(p, true)}` : '沒試過的搭配');
    }
    return out.length ? `<small class="m211-box">照順序吃：${out.join('、')}</small>` : '';
  },
  clsName(fx) { for (const k in DISH_CLS39) if (DISH_CLS39[k].fx === fx) return DISH_CLS39[k].name; return ''; },
  bookHTML() {
    const L = Object.keys(PAIR211).filter(Mix211.known), n = Object.keys(PAIR211).length;
    const row = (p) => { const [a, b] = p.split('+'); return `<li>${Mix211.icon(p, 20)}<div><b>${MIX211[Mix211.id(p)].name}</b><small>${Mix211.clsName(a)}＋${Mix211.clsName(b)}</small><span>${MIX211[Mix211.id(p)].t}</span></div></li>`; };
    return `<h2>吃過的搭配 <small>${L.length}/${n}</small></h2>${L.length ? `<ul class="m211-l">${L.map(row).join('')}</ul>` : '<p>還沒有。外出的時候吃兩道不同的菜，或是在菜裡加點料，試試看。</p>'}`;
  },
};
if (typeof window !== 'undefined') Object.assign(window, { MIX211, PAIR211, Mix211 });
Cycle.onRecord(function (r) { if (r && r.carry) r.carry.eat211 = Object.assign({}, G.eat211); }, 'v211mix');
Cycle.onApply(function (g, rec) { if (g) g.eat211 = Object.assign({}, rec && rec.carry && rec.carry.eat211); }, 'v211mix');
;
// ===== [v211gear] 兵器種類、誰會用哪一種、每種兵器的特性，新兵器、防具、飾品 =====
// 用途：每位夥伴只能拿自己會用的種類（WIELD211）；同一種兵器有同一個特性（KIND211.fx，品階越高越強）；新增 10 種兵器和一批新裝備（GEAR211）
// ============================================================
//  v211（2026-12-25 使用者要求）：裝備的屬性和能力重新想過，同樣的東西不要那麼多
//  ・誰會用什麼：WIELD211（作者 2026-12-25 看過整張表，照這樣定；沒寫的人和少掌櫃什麼都能用）。專屬兵器只有本人能用，不看種類。判斷在 Armory.fits（martial.js）
//  ・特性寫成 fx105 那種特殊效果，小標籤、冶煉強化、同效果取強的都照 v105gear 的作法
//    兵器：KIND211[種類].fx(品階)；防具：ARM211[種類].fx(品階)。異種裝備自己有能力，不另外給
//    稀世、傳說和專屬兵器另外多一樣（PLUS211、GEAR211 裡的 fx）
//  ・新的特殊效果（NEWFX211）：會心、格擋、招式、回復、探索這幾類，掛的地方見 Gear211 和各檔的 v211 註解
//    帶在身上就整隊有份的（walk、coin、food、path、xp、rest）由 Gear211.out 查，隊伍裡取最高的一件
//  ・取得：店裡進貨、隨機掉落、頭目掉落、鍛造圖紙，都比較容易挑到客棧裡有人會用的種類（Gear211.weight）
//  ・舊存檔：手上的兵器不會用的，放回倉庫，另外補一把同品階會用的，隔天早上跳一次說明（Gear211.fix）
//  ・圖示在 art-09 的 [v211icon]，出手動作在 art-04 的 POSE39，聲音在 audio-02 的 SFX_KIND
// ============================================================
const WIELD211 = {
  lian: ['刀', '扇'], qing: ['劍'], mo: ['筆', '扇'], miao: ['杖', '鈴'], shan: ['拳', '槍'], jiu: ['扇', '珠'], tie: ['錘'], xuan: ['符', '拂塵'],
  jinling: ['刀', '鈴'], shenyan: ['劍', '弓'], ruyan: ['扇', '筆'], aishan: ['刀', '鞭'], yan: ['劍'], xiefu: ['弩', '拳'], lubu: ['戟', '槍'], yaoguang: ['珠', '鏡'],
  baizhi: ['針', '杖'], moyu: ['弓', '弩'], aniu: ['棍', '錘'], sunpo: ['杖'], haire: ['燈', '鈴'], mohui: ['鏡'], tiangu: ['扇', '杖'], hailao: ['拳', '棍'],
  zhongwan: ['鈴', '燈'], guqu: ['琴'], hongxiao: ['鞭', '劍'], xiaoqi: ['鏢'], qiushui: ['槍'], laohuai: ['棍', '杖'], huiming: ['杖', '珠'], xueshou: ['刀', '拳'],
};
const at211 = (L) => (t) => L[Math.max(1, Math.min(5, t)) - 1];
// 種類的順序就是清單上的順序；fx(t) 是這種兵器在品階 t 的特性
const KIND211 = {
  '劍': { fx: (t) => ({ streak: { step: at211([0.03, 0.04, 0.05, 0.06, 0.07])(t), max: 5 } }) },
  '刀': { fx: (t) => ({ crit2: at211([0.1, 0.15, 0.2, 0.25, 0.3])(t) }) },
  '槍': { fx: (t) => ({ splash: { mul: at211([0.15, 0.2, 0.25, 0.3, 0.35])(t), txt: '的槍還沒收回來，順手又刺中一個' } }) },
  '戟': { fx: (t) => ({ splash: { mul: at211([0.1, 0.12, 0.15, 0.18, 0.22])(t), all: true, txt: '一戟掃過去' } }) },
  '棍': { fx: (t) => ({ parry: { p: at211([0.08, 0.1, 0.12, 0.14, 0.16])(t), cut: 0.5 } }) },
  '錘': { fx: (t) => ({ shatter: { p: at211([0.1, 0.12, 0.15, 0.18, 0.22])(t), boss: at211([0.05, 0.06, 0.08, 0.09, 0.11])(t) } }) },
  '鞭': { fx: (t) => ({ weak: { p: at211([0.12, 0.15, 0.18, 0.22, 0.26])(t) } }) },
  '拳': { fx: (t) => ({ double: { p: at211([0.1, 0.12, 0.15, 0.18, 0.22])(t), mul: 0.5, txt: '又補上一拳' } }) },
  '弓': { fx: (t) => ({ snipe: { hp: 0.7, mul: at211([1.06, 1.08, 1.1, 1.12, 1.15])(t) } }) },
  '弩': { fx: () => ({ pierce: true }) },
  '鏢': { fx: (t) => ({ psn: { p: at211([0.15, 0.18, 0.2, 0.25, 0.3])(t), k: at211([0.1, 0.1, 0.12, 0.15, 0.18])(t) } }) },
  '尺': { fx: () => ({ stun: { p: 0.12, boss: 0.3, txt: '被鐵尺鎖住了手腳' } }) },
  '符': { fx: (t) => ({ spell: at211([0.03, 0.04, 0.05, 0.07, 0.09])(t) }) },
  '扇': { fx: (t) => ({ group: at211([0.05, 0.06, 0.08, 0.1, 0.12])(t) }) },
  '筆': { fx: (t) => ({ mark: at211([0.03, 0.04, 0.05, 0.06, 0.08])(t) }) },
  '珠': { fx: (t) => ({ winQi: at211([0.08, 0.1, 0.12, 0.15, 0.2])(t) }) },
  '琴': { fx: (t) => ({ qiRound: at211([0.02, 0.02, 0.03, 0.03, 0.04])(t) }) },
  '鈴': { fx: (t) => ({ hitQi: at211([0.02, 0.02, 0.03, 0.03, 0.04])(t) }) },
  '拂塵': { fx: (t) => ({ qiCut: at211([0.05, 0.06, 0.08, 0.1, 0.12])(t) }) },
  '杖': { fx: (t) => ({ heal: at211([0.06, 0.08, 0.1, 0.13, 0.16])(t) }) },
  '針': { fx: (t) => ({ rescue: at211([0.1, 0.12, 0.15, 0.2, 0.25])(t) }) },
  '燈': { fx: (t) => ({ ward: at211([0.02, 0.02, 0.03, 0.04, 0.05])(t) }) },
  '鏡': { fx: (t) => ({ skCut: at211([0.08, 0.1, 0.12, 0.15, 0.18])(t) }) },
  '算盤': { fx: () => ({ coin: 0.3 }) },
};
// 防具分四種：重鎧擋重擊、輕甲好閃、法袍好回復、披風擋群體招式
const ARM211 = {
  '重鎧': { fx: (t) => ({ heavyCut: at211([0.06, 0.08, 0.1, 0.13, 0.16])(t) }) },
  '輕甲': { fx: (t) => ({ dodge: at211([0.01, 0.02, 0.02, 0.03, 0.04])(t) }) },
  '法袍': { fx: (t) => ({ healUp: at211([0.06, 0.08, 0.1, 0.13, 0.16])(t) }) },
  '披風': { fx: (t) => ({ aoeCut: at211([0.06, 0.08, 0.1, 0.13, 0.16])(t) }) },
};

// ---------- 原本就有的裝備：換種類、換數值、多一樣能力 ----------
const PLUS211 = {
  kind: { songfeng: '拂塵', longxu: '拂塵', zhunu: '弩', tiechi: '尺', zhenyuan: '槍', tiesuan: '算盤' },
  // 弓改看洞察（準頭），不再跟鏢、扇一樣是矯健
  stat: { huntbow: { agi: 0, per: 30 }, ironbow: { agi: 0, per: 40 }, fengling: { agi: 0, per: 100 }, lingxiao: { agi: 0, per: 140 }, hunyuan: { qi: 60 } },
  armor: {
    leather: '輕甲', softarmor: '輕甲', silkguard: '輕甲', pantao: '輕甲', huwei: '輕甲',
    chainmail: '重鎧', heartmirror: '重鎧', scalemail: '重鎧', tortoise: '重鎧', coldiron: '重鎧', mingwang: '重鎧', xuangu: '重鎧', xuantie: '重鎧', bingjia: '重鎧', qianlou: '重鎧',
    lingpao: '法袍', cloudrobe: '法袍', xingyi: '法袍', jadeshroud: '法袍', kelou: '法袍',
    tieyu: '披風', qianjing: '披風',
  },
  w: {
    hanguang: { weak: { p: 0.15 } }, taie: { vsBoss: 0.08 }, zhenhai: { shield: 0.1 }, zhenyue: { stun: { p: 0.1, boss: 0.3, txt: '被震得站不穩' } },
    fengling: { exec: { hp: 0.25, mul: 1.15 } }, lingxiao: { sure: true }, jiuxiao: { charge: { mul: 1.15, p: 0.1 } },
    xingling: { healUp: 0.15 }, jiuyou: { drain: 0.05 }, hunyuan: { rise: { step: 0.03, max: 5 } },
    // 專屬兵器
    wuming: { sure: true }, guanhong: { pierce: true }, xuanji: { sure: true }, jiaowei: { weak: { p: 0.25 } }, qinglan: { dodge: 0.04 }, songfeng: { thorns: 0.1 },
    jiuwei: { weak: { p: 0.3 } }, bailian: { heavyCut: 0.15 }, chuanyun: { sure: true }, zhenlang: { heavyCut: 0.2 }, lianwen: { food: 0.25 },
    zhenyuan: { taunt: { w: 1.8, cut: 0.1 } }, xuanhu: { immune: ['poison'] },
  },
  // 晚鐘槌打出來的是鐘聲，不是碎甲
  own: { wanzhong: { stun: { p: 0.12, boss: 0.3, txt: '被鐘聲震住了' }, hitQi: 0.03 } },
  a: {
    softarmor: { thorns: 0.06 }, heartmirror: { shield: 0.06 },
    tortoise: { taunt: { w: 1.6, cut: 0.08 } }, coldiron: { thorns: 0.08 }, silkguard: { immune: ['poison'] }, xingyi: { qiCut: 0.08 },
    jadeshroud: { regen: 0.02 }, mingwang: { immune: ['charm', 'seal'] },
  },
  t: {
    jadepei: { winQi: 0.05 }, eagleeye: { crit2: 0.1 }, lightboots: { walk: 0.08 }, swallow: { dodgeCtr: 0.3 },
    wolffang: { exec: { hp: 0.25, mul: 1.12 } }, cloudstep: { path: 0.04 }, lingzhui: { spell: 0.05 },
    icesoul: { qiRound: 0.02 }, phoenix: { revive: 0.15 }, taixu: { spell: 0.08 }, heaveneye: { sure: true }, noshadow: { dodge: 0.04 }, warlord: { exec: { hp: 0.3, mul: 1.2 } },
  },
};

// ---------- 新裝備（數值是 999 刻度；p 是價錢，沒寫就照品階） ----------
const GEAR211 = {
  PRICE: { w: { 1: 140, 2: 690, 3: 4200, 4: 14000 }, a: { 1: 280, 2: 1300, 3: 6000, 4: 18000 }, t: { 1: 180, 2: 720, 3: 4500, 4: 15000 } },
  W: {
    // 劍
    chixia:     { name: '赤霞劍', kind: '劍', tier: 3, wu: 140, per: 50, el: 'huo', lore: '劍身映著一層紅光，傍晚拿出來最好看。' },
    jinghong:   { name: '奔雷劍', kind: '劍', tier: 4, wu: 205, spd: 90, el: 'jin', fx: { dodge: 0.03 }, lore: '輕得像沒拿東西。一揮出去先看到光，過一會兒才聽到聲音。' },
    // 刀
    liuyedao:   { name: '殺魚刀', kind: '刀', tier: 1, wu: 50, per: 20, el: 'shui', lore: '碼頭魚販用的刀，刀身細長，沖一沖水就乾淨了。' },
    yanling:    { name: '雁翎刀', kind: '刀', tier: 2, wu: 95, per: 40, el: 'wu', lore: '刀尖往上翹一點，像大雁翅膀上的長羽。' },
    zhanma:     { name: '斬馬刀', kind: '刀', tier: 3, wu: 155, per: 45, el: 'wu', lore: '刀柄跟刀身一樣長，要兩隻手才揮得動。' },
    minghong:   { name: '鳴雷刀', kind: '刀', tier: 4, wu: 215, per: 85, el: 'jin', fx: { opener: 1.15 }, lore: '出鞘的時候會響一聲，像遠遠打了個雷。' },
    yinxue:     { name: '飲血刀', kind: '刀', tier: 4, wu: 225, per: 60, el: 'mo', fx: { steal: 0.08 }, lore: '刀上有一道紅痕，怎麼擦都擦不掉。' },
    longque:    { name: '朱雀刀', kind: '刀', tier: 5, wu: 290, per: 110, el: 'huo', fx: { exec: { hp: 0.25, mul: 1.2 } }, lore: '刀環上鑄著一隻朱雀，嘴裡叼著環，搖一搖會響。' },
    // 槍
    baila:      { name: '白蠟槍', kind: '槍', tier: 1, wu: 50, spd: 20, el: 'wu', lore: '白蠟木削的槍桿，壓得彎，也彈得回來。' },
    hongying:   { name: '紅纓槍', kind: '槍', tier: 2, wu: 95, spd: 40, el: 'wu', lore: '槍頭下面綁著一撮紅纓，血就不會順著槍桿流到手上。' },
    fenshui:    { name: '分水槍', kind: '槍', tier: 3, wu: 145, spd: 55, el: 'shui', lore: '漁家用來趕大魚的長槍，刺進水裡沒有聲音。' },
    liquan:     { name: '瀝泉槍', kind: '槍', tier: 4, wu: 210, spd: 90, el: 'shui', fx: { pierce: true }, lore: '傳說是從一口泉水裡拿出來的，那口泉一直有一條大蟒蛇守著。' },
    huojian:    { name: '火尖槍', kind: '槍', tier: 5, wu: 295, spd: 120, el: 'huo', fx: { opener: 1.25 }, lore: '槍尖燒著一團火，下雨天也不會滅。' },
    // 戟
    huagan:     { name: '畫桿戟', kind: '戟', tier: 3, wu: 160, def: 40, el: 'wu', lore: '桿子上畫滿花紋，擺在架上像裝飾，拿起來才知道有多重。' },
    hutou:      { name: '煞虎戟', kind: '戟', tier: 4, wu: 225, def: 60, el: 'mo', fx: { vsMob: 0.1 }, lore: '戟頭鑄成虎頭的樣子，月牙刃從虎口裡伸出來。晚上看，虎眼是紅的。' },
    // 棍
    zaomu:      { name: '燒火棍', kind: '棍', tier: 1, wu: 45, def: 30, hp: 4, el: 'huo', lore: '灶邊撥柴火用的棍子，一頭燒得黑黑的，打起來倒是很結實。' },
    qimei:      { name: '齊眉棍', kind: '棍', tier: 2, wu: 85, def: 60, hp: 6, el: 'wu', lore: '棍子豎起來剛好到眉毛，這個長度用起來最順手。' },
    panlong:    { name: '撼山棍', kind: '棍', tier: 3, wu: 135, def: 85, hp: 8, el: 'tu', lore: '兩頭包著銅，重得像一塊山石。往地上一敲，桌上的碗都會跳起來。' },
    qingtian:   { name: '擎天棍', kind: '棍', tier: 5, wu: 290, def: 120, hp: 14, el: 'tu', fx: { heavyCut: 0.2 }, lore: '從山上一根石柱裡鑿出來的，聽說那座山後來矮了一截。' },
    // 錘
    datie:      { name: '打鐵錘', kind: '錘', tier: 1, wu: 70, agi: -15, el: 'wu', lore: '打鐵鋪裡最常見的錘子，打鐵、打妖怪都行。' },
    zhenlei:    { name: '擂鼓甕金錘', kind: '錘', tier: 4, wu: 270, agi: -35, el: 'wu', fx: { stun: { p: 0.08, boss: 0.25, txt: '被錘聲震住了' } }, lore: '兩個錘頭都有甕那麼大，碰在一起像擂鼓一樣響。' },
    // 弓
    zhuyue:     { name: '噬月弓', kind: '弓', tier: 3, wu: 145, per: 50, el: 'mo', lore: '弓身漆黑，彎得像缺了一大塊的月亮。晚上拿出去，附近的狗都會叫。' },
    // 弩
    shounu:     { name: '手弩', kind: '弩', tier: 1, wu: 50, spd: 25, el: 'wu', lore: '巴掌大的小弩，藏在袖子裡，別人看不出來。' },
    liannu:     { name: '連珠火弩', kind: '弩', tier: 2, wu: 90, spd: 35, el: 'huo', lore: '一次裝十支短箭，箭頭都沾了火油。扣住不放，就會一支接一支射出去。' },
    shenbi:     { name: '神臂弩', kind: '弩', tier: 3, wu: 150, spd: 30, el: 'wu', lore: '要用腳踩著弩身才拉得開，射出去能穿過兩層門板。' },
    fuyuan:     { name: '神木弩', kind: '弩', tier: 4, wu: 215, spd: 80, el: 'mu', fx: { snipe: { hp: 0.7, mul: 1.1 } }, lore: '弩身是一截千年神木，射得特別遠。對面還沒看到你，箭就到了。' },
    wanji:      { name: '天雷機弩', kind: '弩', tier: 5, wu: 295, spd: 110, el: 'jin', fx: { double: { p: 0.2, mul: 0.5, txt: '的機弩又響了一聲，補上一箭' } }, lore: '機括有上百個零件，每次拆開再裝回去，總會多出一個。' },
    // 鞭
    mabian:     { name: '馬鞭', kind: '鞭', tier: 1, wu: 45, agi: 30, el: 'wu', lore: '趕車用的鞭子，甩得夠響，馬就乖。' },
    shepi:      { name: '沙蛇鞭', kind: '鞭', tier: 2, wu: 85, agi: 45, el: 'tu', lore: '用沙漠裡的蛇皮編的，摸起來粗粗的，像沾了沙子。' },
    jiujie:     { name: '九節鞭', kind: '鞭', tier: 3, wu: 140, agi: 50, per: 20, el: 'wu', lore: '九節鐵鍊接成的鞭子，沒練過的人會先打到自己。' },
    huoshe:     { name: '火蛇鞭', kind: '鞭', tier: 4, wu: 205, agi: 80, el: 'huo', fx: { psn: { p: 0.18, k: 0.12 } }, lore: '揮出去的時候，像一條火蛇在空中扭來扭去。' },
    chanlong:   { name: '燭龍鞭', kind: '鞭', tier: 5, wu: 285, agi: 130, el: 'huo', fx: { steal: 0.08 }, lore: '聽說是用燭龍的鬍鬚編的。半夜拿出來，四周亮得像白天。' },
    // 拳
    chanshou:   { name: '纏手布', kind: '拳', tier: 1, wu: 50, hp: 4, el: 'wu', lore: '一捲粗布條，在手上纏緊了，打起來才不會破皮。' },
    lieshi:     { name: '裂石拳套', kind: '拳', tier: 3, wu: 150, hp: 8, el: 'tu', lore: '套在手上打石頭，碎的是石頭。' },
    chiyan:     { name: '赤炎拳套', kind: '拳', tier: 4, wu: 220, hp: 10, el: 'huo', fx: { desperate: { hp: 0.35, mul: 1.2 } }, lore: '拳頭握緊了會發燙，冬天可以拿來暖手。' },
    fumo:       { name: '修羅拳套', kind: '拳', tier: 5, wu: 300, hp: 16, el: 'mo', fx: { immune: ['charm', 'seal'] }, lore: '戴上去以後就不知道害怕，拳頭會自己找地方打。' },
    // 鏢
    feihuang:   { name: '飛蝗石', kind: '鏢', tier: 1, wu: 45, agi: 30, el: 'tu', lore: '河邊撿的圓石頭，手感好的才留著。' },
    liuyebiao:  { name: '電光鏢', kind: '鏢', tier: 2, wu: 80, agi: 55, el: 'jin', lore: '薄薄的一片，一隻手可以抓五六支，丟出去只看得到一道白光。' },
    tougu:      { name: '透骨釘', kind: '鏢', tier: 4, wu: 190, agi: 110, el: 'wu', fx: { exec: { hp: 0.25, mul: 1.15 } }, lore: '細得像針。剛打中的時候不痛，過一會兒才痛起來。' },
    mantian:    { name: '漫天星', kind: '鏢', tier: 5, wu: 270, agi: 170, el: 'xian', fx: { splash: { mul: 0.2, all: true, txt: '撒出去的飛鏢也打中了旁邊的敵人' } }, lore: '一把撒出去，夜裡看就像滿天的星星。' },
    // 符
    xuanbing:   { name: '玄冰符', kind: '符', tier: 3, ling: 155, def: 20, el: 'shui', lore: '紙上結著一層薄霜，放在懷裡，肚子會涼涼的。' },
    lihuo:      { name: '離火符', kind: '符', tier: 4, ling: 235, per: 30, el: 'huo', fx: { rise: { step: 0.02, max: 5 } }, lore: '硃砂裡摻了火油，收的時候要離爐灶遠一點。' },
    wuyue:      { name: '五嶽真形符', kind: '符', tier: 5, ling: 320, def: 40, el: 'tu', fx: { shield: 0.12 }, lore: '上面畫著五座山。明明是一張紙，卻重得要用兩隻手拿。' },
    // 扇
    zhugu:      { name: '水墨扇', kind: '扇', tier: 1, ling: 50, agi: 25, el: 'shui', lore: '街上賣的摺扇，扇面用水墨畫了一條小河，搧起來好像真的比較涼。' },
    tiegu:      { name: '鐵骨扇', kind: '扇', tier: 2, ling: 90, agi: 40, el: 'wu', lore: '扇骨換成了鐵條，合起來能當短棍敲人。' },
    liuhuo:     { name: '狂沙扇', kind: '扇', tier: 4, ling: 230, agi: 75, el: 'tu', fx: { vsMob: 0.1 }, lore: '搧一下就颳起一陣沙，對面的人連眼睛都睜不開。' },
    shanhe:     { name: '滄海扇', kind: '扇', tier: 5, ling: 305, agi: 90, el: 'shui', fx: { aoeCut: 0.15 }, lore: '扇面畫著一整片大海，看久了會覺得浪在動。' },
    // 鈴
    quchong:    { name: '葫蘆鈴', kind: '鈴', tier: 2, ling: 95, def: 35, el: 'mu', lore: '用曬乾的小葫蘆做成的鈴，掛在藥田邊，蟲子一聽到就走。' },
    zhenhun:    { name: '鎮魂鈴', kind: '鈴', tier: 3, ling: 150, def: 50, el: 'xian', lore: '守夜的人用的鈴，害怕的時候搖一下，心就定了。' },
    // 琴
    jiuliu:     { name: '舊柳琴', kind: '琴', tier: 1, ling: 50, spd: 15, el: 'wu', lore: '當鋪角落裡的舊琴，少了一根弦軸，拿筷子頂著也能彈。' },
    wutong:     { name: '七弦琴', kind: '琴', tier: 2, ling: 100, spd: 30, el: 'wu', lore: '規規矩矩的七弦琴，放得越久，聲音越好。' },
    lvqi:       { name: '綠綺琴', kind: '琴', tier: 4, ling: 230, spd: 70, el: 'mu', fx: { healUp: 0.15 }, lore: '上了綠漆的琴，弦一響，旁邊的草都跟著動。' },
    haozhong:   { name: '春雷琴', kind: '琴', tier: 5, ling: 300, spd: 90, el: 'jin', fx: { rise: { step: 0.03, max: 5 } }, lore: '聲音大得像春天打雷，彈起來隔壁鎮都聽得見。' },
    // 珠
    munian:     { name: '火石珠', kind: '珠', tier: 1, ling: 50, qi: 10, el: 'huo', lore: '打火石磨成的珠子，兩顆敲一下會冒火星。' },
    hupo:       { name: '岩心珠', kind: '珠', tier: 2, ling: 95, qi: 20, el: 'tu', lore: '從山岩最裡面挖出來的石珠，看得見一層一層的紋路。' },
    dingfeng:   { name: '血玉珠', kind: '珠', tier: 3, ling: 150, qi: 30, el: 'mo', lore: '暗紅色的玉珠，握久了會發熱，好像有心跳。' },
    bishui:     { name: '明月珠', kind: '珠', tier: 4, ling: 225, qi: 45, el: 'wu', fx: { aoeCut: 0.12 }, lore: '晚上會自己發光，放在桌上就不用點燈了。' },
    // 筆
    langhao:    { name: '焦木筆', kind: '筆', tier: 1, ling: 50, per: 25, el: 'jin', lore: '筆桿是用被雷劈過的樹枝削成的，下雨天寫字會劈啪響。' },
    zihao:      { name: '水紋筆', kind: '筆', tier: 2, ling: 95, per: 40, el: 'shui', lore: '筆桿刻著一圈一圈的水紋，沾一次墨可以寫很久。' },
    dianjing:   { name: '點睛筆', kind: '筆', tier: 3, ling: 150, per: 60, el: 'wu', lore: '拿來畫龍的時候，千萬別點上眼睛，點了牠會飛走。' },
    panguan:    { name: '謫仙筆', kind: '筆', tier: 4, ling: 225, per: 100, el: 'xian', fx: { exec: { hp: 0.25, mul: 1.2 } }, lore: '聽說是一位仙人喝醉了忘在酒館的，寫出來的字會自己飄起來。' },
    chunqiu:    { name: '春秋筆', kind: '筆', tier: 5, ling: 310, per: 130, el: 'wu', fx: { charge: { mul: 1.25, p: 0.2 } }, lore: '寫下去的字擦不掉，落筆之前要想清楚。' },
    // 杖
    tengzhang:  { name: '藤杖', kind: '杖', tier: 1, ling: 45, hp: 5, el: 'mu', lore: '老藤彎成的手杖，爬山、趕雞都用得到。' },
    taomu:      { name: '仙桃杖', kind: '杖', tier: 2, ling: 90, hp: 8, el: 'xian', lore: '杖頭雕成一顆仙桃，跟年畫裡壽星拿的那根一樣。' },
    jiuzhu:     { name: '九節竹杖', kind: '杖', tier: 3, ling: 145, hp: 10, el: 'mu', lore: '剛好九節，多一節少一節都不算。' },
    pangen:     { name: '息壤杖', kind: '杖', tier: 4, ling: 215, hp: 16, el: 'tu', fx: { regen: 0.02 }, lore: '杖頭包著一團會自己長大的息壤，隔幾天就要削一削。' },
    jiuhuan:    { name: '九環錫杖', kind: '杖', tier: 5, ling: 300, hp: 22, el: 'xian', fx: { immune: ['poison', 'weak'] }, lore: '杖頭掛著九個環，走一步響一聲，山路上的蛇都先躲開。' },
    // 拂塵
    zongmao:    { name: '棕毛拂塵', kind: '拂塵', tier: 1, ling: 50, def: 15, el: 'wu', lore: '用棕毛綁的，平常拿來趕蒼蠅。' },
    zhuwei:     { name: '麈尾拂塵', kind: '拂塵', tier: 2, ling: 95, def: 25, el: 'wu', lore: '鹿尾巴的毛做的，甩起來很順。' },
    qingyu:     { name: '黃石拂塵', kind: '拂塵', tier: 3, ling: 150, def: 40, el: 'tu', lore: '柄是一整塊黃石磨的，夏天握著特別舒服。' },
    yunzhan:    { name: '祥雲拂塵', kind: '拂塵', tier: 4, ling: 225, def: 50, el: 'xian', fx: { aoeCut: 0.12 }, lore: '塵尾散開的時候，像一朵雲。' },
    taiqing:    { name: '五雷拂塵', kind: '拂塵', tier: 5, ling: 315, def: 70, el: 'jin', fx: { regen: 0.02 }, lore: '塵尾雪白，甩起來會帶出一串細細的電光。' },
    // 針
    yinzhen:    { name: '銀針', kind: '針', tier: 1, ling: 45, per: 25, el: 'wu', lore: '看病用的銀針，變黑了就是有毒。' },
    meihua:     { name: '梅花針', kind: '針', tier: 2, ling: 90, per: 45, el: 'wu', lore: '五根綁成一束，扎下去會留下一朵梅花印。' },
    fengwei:    { name: '勾魂針', kind: '針', tier: 3, ling: 140, per: 70, el: 'mo', lore: '針尾彎了一個小鉤，扎進去就不容易掉。' },
    bingpo:     { name: '冰魄針', kind: '針', tier: 4, ling: 220, per: 110, el: 'shui', fx: { weak: { p: 0.2 } }, lore: '冰做的針，扎完就化了，找都找不到。' },
    dujie:      { name: '回春神針', kind: '針', tier: 5, ling: 300, per: 150, el: 'mu', fx: { lastStand: true }, lore: '聽說曾經把人從鬼門關前面拉回來，一共拉過三次。' },
    // 燈
    zhudeng:    { name: '竹燈籠', kind: '燈', tier: 1, ling: 45, def: 30, el: 'huo', lore: '用竹片和紙糊成的燈籠，風大的時候要用手擋著。' },
    youzhi:     { name: '鬼火燈', kind: '燈', tier: 2, ling: 90, def: 40, el: 'mo', lore: '裡面的火是綠色的，不用添油，也吹不熄。晚上沒人敢靠過來。' },
    changming:  { name: '長明燈', kind: '燈', tier: 3, ling: 145, def: 60, el: 'huo', lore: '添一次油可以點一整年，守燈的人輕鬆很多。' },
    yinhun:     { name: '引魂燈', kind: '燈', tier: 4, ling: 215, def: 90, el: 'mo', fx: { reap: 0.06 }, lore: '燈光是青色的。提著走夜路，後面總有腳步聲跟著。' },
    wannian:    { name: '龍宮燈', kind: '燈', tier: 5, ling: 300, def: 120, el: 'shui', fx: { revive: 0.2 }, lore: '龍宮裡點的燈，沉到海底也不會熄。' },
    // 鏡
    tongjing:   { name: '鬧鬼銅鏡', kind: '鏡', tier: 1, ling: 50, spd: 15, el: 'mo', lore: '當鋪便宜賣的舊鏡子。半夜拿來照，後面好像多了一個人。' },
    linghua:    { name: '菱花鏡', kind: '鏡', tier: 2, ling: 95, spd: 35, el: 'wu', lore: '背面刻著菱花，擦亮了，連頭髮絲都看得清楚。' },
    zhaoyao:    { name: '照妖鏡', kind: '鏡', tier: 3, ling: 150, spd: 40, el: 'xian', lore: '妖怪一照就藏不住尾巴，人照起來倒是跟平常一樣。' },
    shuiyue:    { name: '水月鏡', kind: '鏡', tier: 4, ling: 225, spd: 85, el: 'shui', fx: { dodge: 0.03 }, lore: '鏡面像一層水，手指一碰就起波紋。' },
    kunlun:     { name: '陰司孽鏡', kind: '鏡', tier: 5, ling: 310, spd: 120, el: 'mo', fx: { thorns: 0.12 }, lore: '聽說是陰間照罪人的那面鏡子，做過什麼事都藏不住。' },
  },
  A: {
    jinzhuang:  { name: '粗布勁裝', kind: '輕甲', tier: 1, def: 40, agi: 20, guard: 0.03, hp: 3, el: 'wu', p: 240, lore: '袖口綁緊的粗布衣，動起來不礙手。' },
    tengjia:    { name: '藤甲', kind: '重鎧', tier: 1, def: 65, agi: -10, guard: 0.04, hp: 6, el: 'mu', p: 330, lore: '藤條泡了油編成的甲，怕火，千萬別靠近爐灶。' },
    mianpao:    { name: '棉布道袍', kind: '法袍', tier: 1, ling: 20, def: 35, guard: 0.03, hp: 3, el: 'wu', p: 260, lore: '洗得發白的道袍，口袋多，放符紙剛好。' },
    yexing:     { name: '夜行披風', kind: '披風', tier: 2, def: 70, spd: 30, guard: 0.05, hp: 5, el: 'wu', lore: '黑布縫的披風，晚上往牆邊一站，誰也看不到。' },
    baicao:     { name: '百草藥袍', kind: '法袍', tier: 3, ling: 50, def: 110, guard: 0.07, hp: 10, el: 'mu', lore: '染布的水是用草藥煮的，穿著有股藥味，蚊子不敢靠近。' },
    chitong:    { name: '赤銅鎧', kind: '重鎧', tier: 3, def: 210, spd: -20, guard: 0.08, hp: 13, el: 'huo', lore: '打得發紅的銅甲，在太陽下站久了會燙。' },
    yunbao:     { name: '雲豹皮甲', kind: '輕甲', tier: 3, def: 140, agi: 40, guard: 0.07, hp: 8, el: 'wu', lore: '用一整張雲豹皮縫的，每一件的花紋都不一樣。' },
    yayu:       { name: '鴉羽披風', kind: '披風', tier: 3, def: 130, spd: 45, guard: 0.07, hp: 8, el: 'wu', lore: '用幾百根烏鴉羽毛縫成的，抖一抖還會掉毛。' },
    huohuan:    { name: '火浣披風', kind: '披風', tier: 4, def: 190, spd: 60, guard: 0.09, hp: 11, el: 'huo', fx: { skCut: 0.1 }, lore: '髒了就丟進火裡燒一燒，拿出來就乾淨了。' },
    leiwen:     { name: '雷紋戰甲', kind: '重鎧', tier: 4, def: 270, guard: 0.10, hp: 16, el: 'jin', fx: { shield: 0.12 }, lore: '甲片上有被雷劈過的紋路，摸起來會麻一下。' },
    suyue:      { name: '素月仙衣', kind: '法袍', tier: 4, ling: 100, def: 170, guard: 0.09, hp: 10, el: 'xian', fx: { hitQi: 0.03 }, lore: '拿到月光底下看，整件衣服找不到一條縫線。' },
    jiaoxiao:   { name: '鮫綃披風', kind: '披風', tier: 5, def: 300, spd: 90, guard: 0.12, hp: 14, el: 'shui', fx: { skCut: 0.12 }, lore: '鮫人織的紗，下水不會濕，曬太陽不會褪色。' },
    jiuli:      { name: '九黎戰鎧', kind: '重鎧', tier: 5, wu: 80, def: 380, guard: 0.12, hp: 20, el: 'mo', fx: { desperate: { hp: 0.35, mul: 1.2 } }, lore: '不知道傳了多少代，上面每一道刀痕，都有人記得是誰砍的。' },
    tianluo:    { name: '天羅軟甲', kind: '輕甲', tier: 5, def: 320, agi: 90, guard: 0.12, hp: 14, el: 'jin', fx: { dodgeCtr: 0.5 }, lore: '像網子一樣的細軟甲，捲起來可以塞進袖子裡。' },
  },
  T: {
    // 帶著走山路、找東西的
    caoxie:     { name: '草鞋', tier: 1, spd: 20, fx: { walk: 0.06 }, p: 120, lore: '走山路的人都穿這個，一雙穿不過三個月。' },
    zhulou:     { name: '小竹簍', tier: 1, agi: 15, fx: { food: 0.12 }, p: 150, lore: '背在背後的竹簍，看到什麼能吃的就往裡面丟。' },
    tongqian:   { name: '銅錢串', tier: 1, per: 15, fx: { coin: 0.12 }, p: 170, lore: '一串舊銅錢。老人家說錢會去找錢。' },
    luopan:     { name: '小羅盤', tier: 2, per: 40, fx: { path: 0.05 }, lore: '指針有點歪，不過歪的方向都一樣。' },
    shuinang:   { name: '行軍水囊', tier: 2, def: 40, hp: 4, fx: { rest: 0.02 }, lore: '牛皮縫的水囊，打完一架，大家輪流喝一口。' },
    jiushu:     { name: '線裝舊書', tier: 3, ling: 60, fx: { xp: 0.06 }, lore: '書邊寫滿了字，都是前一個主人吃過的虧。' },
    xunbao:     { name: '尋寶圖殘卷', tier: 3, per: 60, fx: { food: 0.25 }, lore: '缺了一半的圖，剩下那半畫的全是野菜長在哪裡。' },
    jinchan:    { name: '三足金蟾', tier: 4, per: 90, hp: 6, fx: { coin: 0.35 }, lore: '嘴裡含著一枚銅錢，睡一覺起來，有時候會變成兩枚。' },
    sinan:      { name: '司南玉佩', tier: 5, per: 80, spd: 100, fx: { walk: 0.15, path: 0.08 }, lore: '玉雕的小勺子，放在哪裡都會自己轉向南邊。' },
    // 打架用的
    niujiao:    { name: '牛角號', tier: 2, wu: 45, fx: { rise: { step: 0.02, max: 5 } }, lore: '吹一聲，後面的人就知道該往前衝。' },
    liulizhu:   { name: '琉璃珠', tier: 2, ling: 45, fx: { skCut: 0.08 }, lore: '對著光看是七彩的，小孩子都想要。' },
    yaonang:    { name: '繡花藥囊', tier: 3, ling: 60, hp: 5, fx: { heal: 0.1 }, lore: '囊裡分了十二格，每一格的藥味都不一樣。' },
    quanshao:   { name: '獵犬哨', tier: 3, wu: 70, spd: 30, fx: { vsMob: 0.08 }, lore: '吹出來的聲音人聽不見，狗跟妖怪都聽得見。' },
    yuanyang:   { name: '鴛鴦佩', tier: 3, def: 60, agi: 30, hp: 5, fx: { avenge: 0.12 }, lore: '本來是一對的玉佩，現在只剩一半。' },
    longlin:    { name: '龍鱗護符', tier: 4, wu: 100, def: 40, fx: { vsBoss: 0.08 }, lore: '一片巴掌大的鱗，對著太陽舉起來看，也不會透光。' },
    zhanqi:     { name: '百戰旗穗', tier: 4, wu: 80, spd: 40, fx: { reap: 0.05 }, lore: '從戰旗上剪下來的一截穗子，打贏一場就多打一個結。' },
    guanxing:   { name: '觀星墜', tier: 4, ling: 110, per: 30, fx: { spell: 0.08 }, lore: '墜子裡的亮點會動，跟天上的星星走得一樣快。' },
    xuanyuan:   { name: '軒轅指環', tier: 5, wu: 150, per: 60, fx: { crit2: 0.2 }, lore: '沉甸甸的一枚銅環，戴上去手就不抖了。' },
    kunlunyu:   { name: '崑崙暖玉', tier: 5, ling: 130, def: 40, hp: 12, fx: { ward: 0.04 }, lore: '握著會慢慢變暖，下雪天大家都想靠過來。' },
  },
};

// ---------- 新的特殊效果：小標籤（名字、圖示、說明） ----------
const NEWFX211 = {
  crit2:   { name: '利刃', ic: ['sk_cleaverslash', 0, ['#c8d0d8', '#5a626c', '#ff8060']], d: (v) => `會心一擊的傷害再 +${Gear105.pc(v)}` },
  parry:   { name: '格擋', ic: ['sk_carrypole', 0, ['#a87848', '#5a3a20', '#ffe0a0']], d: (v) => `挨打時有機會架開攻擊，那一下的傷害 -${Gear105.pc(v.cut)}` },
  snipe:   { name: '穿楊', ic: ['sk_hawkeye', 0, ['#58a868', '#2a5a38', '#f0ffd8']], d: (v) => `對生命還有${Gear105.cheng(v.hp)}以上的對手，傷害 ×${v.mul}` },
  group:   { name: '漫捲', ic: ['m_sandwhirl', 0, ['#88c0e8', '#3a6a98', '#ffffff']], d: (v) => `群體招式的傷害 +${Gear105.pc(v)}` },
  heal:    { name: '妙手', ic: ['sk_healneedle', 0, ['#68c088', '#2a6a48', '#f0fff0']], d: (v) => `自己使出的回復招式，效果 +${Gear105.pc(v)}` },
  rescue:  { name: '急救', ic: ['sk_apricotpill', 0, ['#f0a058', '#a05a20', '#fff0d8']], d: (v) => `替生命不到四成的人回復時，效果 +${Gear105.pc(v)}` },
  ward:    { name: '燈護', ic: ['lantern', 0, ['#f0b048', '#a05a18', '#fff8c8']], d: (v) => `全隊受到的傷害 -${Gear105.pc(v)}` },
  skCut:   { name: '照破', ic: ['sk_mirrorbreak', 0, ['#a8c8e8', '#4a6a90', '#ffffff']], d: (v) => `受到妖物的招式時，傷害 -${Gear105.pc(v)}` },
  dodge:   { name: '輕身', ic: ['feather', 0, ['#b8e0f0', '#5a90a8', '#ffffff']], d: () => '更容易閃開攻擊' },
  winQi:   { name: '聚靈', ic: ['orb', 0, ['#88a8f0', '#3a50a0', '#f0f4ff']], d: (v) => `打贏一場以後，回復自己真氣的 ${Gear105.pc(v)}` },
  qiRound: { name: '餘韻', ic: ['notes', 0, ['#c090e0', '#6a4090', '#fff0ff']], d: (v) => `每回合結束時，回復自己真氣的 ${Gear105.pc(v)}` },
  rise:    { name: '漸強', ic: ['horn', 0, ['#e0a050', '#8a5a20', '#fff0c0']], d: (v) => `打得越久，出手越重（最多 +${Gear105.pc(v.step * v.max)}）` },
  vsBoss:  { name: '鎮惡', ic: ['crown', 0, ['#f0c040', '#a07818', '#ff6048']], d: (v) => `對頭目的傷害 +${Gear105.pc(v)}` },
  vsMob:   { name: '清道', ic: ['broom', 0, ['#c89858', '#6a4a28', '#ffe8b0']], d: (v) => `對頭目以外的妖物，傷害 +${Gear105.pc(v)}` },
  avenge:  { name: '雪恨', ic: ['broken', 0, ['#d05060', '#6a2030', '#ffd0d0']], d: (v) => `每有一位隊友倒下，傷害 +${Gear105.pc(v)}` },
  reap:    { name: '收魂', ic: ['soul', 0, ['#60c8b0', '#2a6a60', '#e8fff8']], d: (v) => `打倒對手時，回復自己生命的 ${Gear105.pc(v)}` },
  walk:    { name: '健步', ic: ['boots', 0, ['#a07040', '#5a3a20', '#ffe0b0']], d: (v) => `帶著它探索，全隊少花 ${Gear105.pc(v)} 體力` },
  coin:    { name: '招財', ic: ['moneybag', 0, ['#d8a840', '#8a6418', '#fff0a0']], d: (v) => `打贏時撿到的銀兩 +${Gear105.pc(v)}` },
  food:    { name: '搜羅', ic: ['basket', 0, ['#c09050', '#6a4a24', '#90d060']], d: (v) => `更容易撿到食材和藥材（+${Gear105.pc(v)}）` },
  path:    { name: '認路', ic: ['compass', 0, ['#c8a050', '#6a5024', '#f04838']], d: () => '更容易找到往下的路' },
  xp:      { name: '心得', ic: ['book', 0, ['#6888c0', '#34508a', '#fff8e0']], d: (v) => `全隊得到的經驗 +${Gear105.pc(v)}` },
  rest:    { name: '喘息', ic: ['teapot', 0, ['#a87050', '#5a3828', '#ffe8d0']], d: (v) => `打贏一場以後，全隊生命 +${Gear105.pc(v)}` },
};
Object.assign(GEAR105.FX, NEWFX211);
Object.assign(GEAR105.RANK, { parry: (v) => v.p * v.cut, snipe: (v) => v.mul - 1, rise: (v) => v.step * v.max });

const Gear211 = {
  // ---------- 誰會用什麼 ----------
  kinds(id) { return id === 'player' ? null : WIELD211[id] || null; },   // null＝什麼都能用
  can(id, kind) { const L = Gear211.kinds(id); return !L || L.includes(kind); },
  fits(id, w) { const d = WEAPONS[w]; return !!d && (d.only ? d.only.includes(id) : Gear211.can(id, d.kind)); },
  // 客棧裡會用這一種的人（少掌櫃什麼都會，不列）
  users(kind) { return State.joined().filter(id => id !== 'player' && WIELD211[id] && WIELD211[id].includes(kind)); },
  // 店裡、圖紙、裝備視窗的一句：只寫已經在客棧的人
  usersText(d) {
    if (!d || !d.kind || d.only || !KIND211[d.kind]) return '';
    const L = Gear211.users(d.kind).map(id => U.esc(State.name(id)));
    return L.length ? `會用的人：${L.join('、')}` : '客棧裡還沒有人會用這種兵器（少掌櫃可以用）';
  },
  usersHTML(d) { const t = Gear211.usersText(d); return t ? `<small class="k211-who">${t}</small>` : ''; },
  // 隨機挑兵器時的比重：有人會用的種類比較容易出現
  weight(d) { return d && d.kind && KIND211[d.kind] && Gear211.users(d.kind).length ? 4 : 1; },
  pickW(L) { return L.length ? U.weighted(L.map(d => [d.id, Gear211.weight(d)])) : null; },

  // ---------- 帶在身上整隊有份的（探索、銀兩、經驗）：隊伍裡最高的那一件 ----------
  out(k, r = typeof Explore !== 'undefined' ? Explore.run : null) {
    if (!r || r.arena || !r.party) return 0;
    let m = 0;
    for (const id of r.party) { const f = Gear105.fx(id); if (f && f[k] > m) m = f[k]; }
    return m;
  },
  // 打贏一場以後（explore.js 的 win）
  win(r) {
    if (!r || r.arena || !r.party) return;
    for (const id of r.party) {
      if (Gear105.down(r, id)) continue;
      const f = Gear105.fx(id);
      if (f && f.winQi && Explore.qiAdd) { const q = Explore.qiAdd(id, Math.max(2, Math.round(Explore.qiMax(id, r) * f.winQi)), r); if (q > 0) Explore.float(id, '+' + q, '#80c0ff'); }
    }
    const k = Gear211.out('rest', r);
    if (k > 0) { const n = Explore.heal(Math.round(r.pool0 * k)); if (n > 0) Explore.log(`大家坐下來喘了口氣，全隊生命 +${n}。`, 'good'); }
  },
  // 自己使出的回復招式（battle-07 的 healSkill）：t 是要補的人，沒給就只看使出的人
  healK(id, t) {
    const r = Explore.run; if (!r || !Gear105.on(r)) return 1;
    const f = Gear105.fx(id); if (!f) return 1;
    return (1 + (f.heal || 0)) * (t && f.rescue && Gear105.ratio(r, t) < 0.4 ? 1 + f.rescue : 1);
  },
  // 閃避（explore 的 dodgeOf）
  dodge(id) { const r = Explore.run; if (!r || !Gear105.on(r)) return 0; const f = Gear105.fx(id); return (f && f.dodge) || 0; },

  // ---------- 舊存檔 ----------
  // 不會用的兵器放回倉庫，另外補一把同品階會用的（沒有同品階的就往下找）。每個存檔只做一次；之後少數漏網的（例如換周目）只放下來不補
  spare(id, t) {
    const L = Object.values(WEAPONS).filter(d => !d.only && !d.unique && !d.arenaOnly && Gear211.can(id, d.kind) && d.tier <= t);
    const sum = (d) => Object.keys(CB).reduce((s, k) => s + (d[k] || 0), 0);
    L.sort((a, b) => b.tier - a.tier || sum(b) - sum(a) || (a.id < b.id ? -1 : 1));
    return L.length ? L[0] : null;
  },
  fix(g) {
    if (!g || typeof g !== 'object' || !g.companions) return;
    const first = !g.wield211, list = [];
    for (const id in g.companions) {
      const c = g.companions[id], d = c && c.weapon && WEAPONS[c.weapon];
      if (!d || Gear211.fits(id, c.weapon)) continue;
      delete c.weapon;
      const s = first ? Gear211.spare(id, d.tier) : null;
      if (s) { (g.gear = g.gear || []).push(s.id); c.weapon = s.id; }
      list.push([id, d.name, s ? s.name : '']);
    }
    g.wield211 = 1;
    if (first && list.length) g.wieldNote211 = list;
  },
  // 早上說一次換了什麼
  note() {
    const L = G && G.wieldNote211; if (!Array.isArray(L) || !L.length) return;
    delete G.wieldNote211;
    if (typeof Explore !== 'undefined' && Explore.headless) return;
    Gear.news.push({ kind: 'gear', icon: '⚔', title: '大家換上了順手的兵器', name: '兵器分了種類', sub: '原本拿的兵器都收在庫房裡',
      desc: L.map(([id, a, b]) => `${State.name(id)}：${a}${b ? `→${b}` : '收起來了'}`).join('、') });
  },
};
if (typeof window !== 'undefined') Object.assign(window, { WIELD211, KIND211, ARM211, GEAR211, Gear211 });

// ---------- 放進兵器、防具、飾品的表 ----------
(function () {
  const put = (T, k, src, map) => {
    for (const id in src) {
      const { fx, p, el, ...rest } = src[id], d = Object.assign(rest, { id });
      const price = p || GEAR211.PRICE[k][d.tier];
      if (price) d.price = price;
      if (fx) d.fx105 = Object.assign({}, fx);
      T[id] = d;
      if (map && el) map[id] = el;
    }
  };
  put(WEAPONS, 'w', GEAR211.W, EL56.WEAPON);
  put(ARMORS, 'a', GEAR211.A, EL56.ARMOR);
  put(TRINKETS, 't', GEAR211.T, null);
  // 原本就有的：種類、數值
  for (const id in PLUS211.kind) if (WEAPONS[id]) WEAPONS[id].kind = PLUS211.kind[id];
  for (const id in PLUS211.stat) { const d = WEAPONS[id], s = PLUS211.stat[id]; if (d) for (const k in s) { if (s[k]) d[k] = s[k]; else delete d[k]; } }
  for (const id in PLUS211.armor) if (ARMORS[id]) ARMORS[id].kind = PLUS211.armor[id];
  // 種類的特性＋各自多的一樣；異種裝備的能力不動
  const trait = (T, K, plus, own) => {
    for (const id in T) {
      const d = T[id]; if (!d || d.e105) continue;
      const k = own && own[id] ? own[id] : K && K[d.kind] ? K[d.kind].fx(d.tier) : null;
      if (k || plus[id] || d.fx105) d.fx105 = Object.assign({}, k, d.fx105, plus[id]);
    }
  };
  trait(WEAPONS, KIND211, PLUS211.w, PLUS211.own);
  trait(ARMORS, ARM211, PLUS211.a);
  trait(TRINKETS, null, PLUS211.t);
})();

// ---------- 舊存檔、早上的說明 ----------
Layers.wrap(State, 'State', 'migrate', 'v211gear', (f0) => function (g) { const out = f0.apply(this, arguments); try { Gear211.fix(out || g); } catch (e) { Dbg.err(e, 'v211gear'); } return out; });
Layers.wrap(State, 'State', 'newGame', 'v211gear', (f0) => function () { const g = f0.apply(this, arguments); if (g) g.wield211 = 1; return g; });
Layers.wrap(State, 'State', 'dayStart', 'v211gear', (f0) => function () { const out = f0.apply(this, arguments); try { Gear211.note(); } catch (e) { Dbg.err(e, 'v211gear'); } return out; });

// ===== [v245mon] 新妖物的統一登記：一隻妖物的名字、圖鑑、屬性、招式、聲音、掉落、異種、愛吃的菜、說的話寫在同一個地方 =====
// 用途：作者 2027-01-01 的新地圖（鐵索寒橋、司星廢殿、八張隱藏祕境）一次多了很多妖物，以前一隻要改十幾張表，改成 Mon245.add 一次寫進去
//  ・欄位：name 名字、form 造型（MON_DRAW）、size 戰場大小、L 參考等級、tags 種族（RACE112）、hp／atk／def 倍率、el 屬性（EL56）、res 特別的抗性、pal 顏色、drop 食材、rare 稀有食材、
//    info 圖鑑、st 附帶狀態（ENEMY_STATUS）、sk 招式 [[名, 0 單體／1 群體]]、voice [聲音, 細分]（VOICE41）、mob [抗定, 抗毒, 抗弱]、
//    el86 異種 { n 名字, i 圖鑑, art 樣子（ELITE86.ART）, sk 招式（ELITE100.SK）}、food 愛吃的 [種類, 句子]、talk 說的話（TALK207）、enc／ench 遭遇和異種的倍率（ENC117）
//  ・沒寫的欄位照遊戲原本的預設
const Mon245 = {
  ids: [],
  add(M) {
    SIZE58.byId = SIZE58.byId || {};
    for (const id in M) {
      const a = M[id], e = ENEMIES[id] || (ENEMIES[id] = { name: a.name, spr: a.spr || 'dog', L: a.L || 60 });
      Mon245.ids.push(id);
      for (const k of ['hp', 'atk', 'def', 'pal', 'drop', 'boss', 'mech']) if (a[k] !== undefined) e[k] = a[k];
      e.tags = a.tags.slice(); e.m245 = true;
      if (a.rare) e.drops = (e.drops || []).concat([a.rare]);
      if (a.form) MON_FORM[id] = a.form;
      if (a.size) SIZE58.byId[id] = a.size;
      if (a.info) BESTIARY_INFO[id] = a.info;
      if (a.st) ENEMY_STATUS[id] = a.st;
      if (a.sk) MSK42.T[id] = a.sk;
      if (a.el) EL56.MON[id] = a.el;
      if (a.res) EL56.RES[id] = a.res;
      if (a.voice) { VOICE41.id[id] = a.voice[0]; if (a.voice[1]) VOICE41.sub[id] = a.voice[1]; }
      RACE112.TAG[id] = a.tags.slice();
      if (a.mob) Res65.MOB160[id] = a.mob;
      if (a.food) FEED_LOVE206[id] = a.food;
      if (a.talk) TALK207[id] = a.talk;
      if (a.enc) ENC117.MOB[id] = a.enc;
      if (a.el86) { ELITE86.N[id] = [a.el86.n, a.el86.i]; ELITE86.ART[id] = a.el86.art; ELITE100.SK[id] = a.el86.sk; if (a.ench) ENC117.EL[id] = a.ench; }
    }
    if (typeof Bestiary !== 'undefined') Bestiary._where = null;
  },
};

// 孤峰劍冢「鐵索寒橋」、摘星台「司星廢殿」的新妖物（名字、顏色、等級在 battle-05 的新妖物那一段，造型在 art-10）
Mon245.add({
  irongoat: { tags: ['beast'], el: 'jin', sk: [['鐵角衝撞', 0]], voice: ['neigh', 'small'], mob: [0.15, 0, 0.1], rare: ['ginseng', 0.03],
    enc: { 1: [1.18, 1.58], 2: [1, 1.27], 3: [1.37, 1.65], 4: [1.62, 1.65] }, ench: { 1: [1.16, 1.03], 2: [1.11, 0.77], 3: [1.73, 0.98], 4: [2.16, 0.9] },
    food: ['veg,staple', '岩羊低頭把菜吃得乾乾淨淨，連盤子也舔了兩口，踢踢踏踏地走回山壁上去了。'],
    el86: { n: '踏鐵羊王', i: '領頭的老岩羊，兩支角繞了兩圈半，走到哪裡，鐵索就響到哪裡。整座橋的羊都跟在牠後面過。',
      art: { pal: { a: '#6a5a50', b: '#443832', c: '#2c2422', y: '#e0b050', k: '#8a5c24', e: '#ff5030', A: '#8a7868', w: '#f0e0c0', 1: '#e0b050', 2: '#c83828' }, fx: [['spikes', 0.62, 0.9, 3, 1.9, 0, '1']] }, sk: ['踏斷鐵索', 1, 'rage'] },
    talk: { enc: ['（站在橋中間，一步也不讓）', '咩——（低下頭，用角敲了敲鐵索）', '（嘴裡還嚼著一塊鐵鏽，抬起頭來瞪你們）'], start: ['（蹄子在木板上刨了兩下）'], hurt: ['咩！（甩了甩頭，又站穩了）', '（角上掉下來一片鐵屑）'], low: ['（往後退了一步，木板吱呀一聲）'], die: ['（膝蓋一軟，跪在橋上睡著了）'], flee: ['（從鐵索上一路跑回山壁去了）'], ko: ['（從你們身上跨過去，繼續走牠的橋）'], evade: ['（腳一滑，又自己站了起來）'], again: ['咩。（又是你們）'] } },
  lampdoll: { tags: ['machine'], el: 'xian', sk: [['星燈一照', 1]], voice: ['gear', 'small'], mob: [0.25, 1, 0.1], rare: ['moondew', 0.03],
    enc: { 1: [1.08, 1.34], 2: [0.99, 1.26], 3: [1.26, 1.39], 4: [1.51, 1.42] }, ench: { 1: [1, 0.77], 2: [1.14, 0.81], 3: [1.6, 0.85], 4: [2.05, 0.81] },
    el86: { n: '守燈老偶', i: '最早做出來的那一尊星偶，袍子洗得發白，提的燈也比別人的大。殿裡每一顆星星的名字，牠都還記得。',
      art: { pal: { a: '#8a86b0', b: '#5c5884', y: '#f0d890', e: '#80f0ff', w: '#e8ffff', h: '#b8a088', c: '#6a4a48', 1: '#f0d890', 2: '#80f0ff' }, fx: [['crown', 0.6, 1]] }, sk: ['滿殿燈明', 1, 'weak'] },
    talk: { enc: ['來者何人？星星不外借。', '（提起燈，照了照你們的臉）', '第三格，第十七排。……少了一張。是你們拿的？'], start: ['請把星星放回去。'], hurt: ['（手臂掉了一截，自己撿起來裝回去）', '燈不能熄。'], low: ['還有……六百三十二盞……沒有點……'], die: ['（燈慢慢暗了，它坐下來，像是在等天亮）'], flee: ['（提著燈，往抽屜後面走掉了）'], ko: ['太暗了，才會跌倒。（放了一盞燈在旁邊）'], evade: ['（照了照牆壁，沒有人）'], again: ['（翻了翻小冊子）你們登記過了。'] } },
});

// ===== [v245hidemon] 八張隱藏祕境的妖物 =====
// 用途：每座兩種，樣子在 art-10.js。等級跟著開路那天的隊伍走（battle-12.js 的 Hide245），這裡的 L 只是還沒開過時的參考
Mon245.add({
  // —— 春　藏鋒茶谷 ——
  teamonkey: { name: '採茶猴', spr: 'monkey', form: 'teamonkey245', L: 60, tags: ['beast'], el: 'mu', hp: 1.0, atk: 1.02, sk: [['一把茶籽', 1]], voice: ['tanuki'], mob: [0.1, 0, 0.1], drop: ['tea', 0.3], rare: ['fengcha', 0.05],
    enc: { 1: [1.21, 1.21], 2: [1.21, 1.21], 3: [1.31, 1.31], 4: [1.5, 1.5] }, ench: { 1: [0.83, 0.7], 2: [0.83, 0.7], 3: [0.94, 0.88], 4: [0.98, 0.96] },
    pal: { o: '#24140e', a: '#8a5a38', b: '#6a4028', h: '#f0c8a0', k: '#a87838', K: '#5c3a1c', y: '#e0b868', g: '#4c8a3c', G: '#8cc458', e: '#3a1c10', r: '#c8483c', w: '#ffffff' },
    info: '藏鋒茶谷裡採茶的猴子，一隻一簍，天亮以前就上山。茶葉是替老猿採的，少一片都不行，所以看到生人靠近茶樹就會急。',
    food: ['sweet,staple', '茶猴接過去聞了一下，轉身塞進背簍裡，又覺得不對，拿出來吃了。'],
    el86: { n: '領簍猴', i: '資格最老的採茶猴，簍子比身體還大。哪一棵茶樹幾時發芽，全谷只有牠記得。', art: { pal: { a: '#c8b8a0', b: '#9c8a74', h: '#f8dcc0', k: '#8c3c34', K: '#4c1c1c', y: '#e8c060', e: '#e04028', 1: '#e8c060', 2: '#c83828' }, fx: [['ribbon', 0.4, 2.8, '1']] }, sk: ['呼簍引伴', 1, 'call', 'teamonkey'] },
    talk: { enc: ['吱！（把背簍往身後藏）', '（蹲在茶樹上，數你們有幾個人）', '（手裡的茶葉掉了一片，趕緊撿起來）'], start: ['吱吱吱！'], hurt: ['吱——（抱著簍子滾了一圈）', '（先看簍子，再看自己）'], low: ['（把簍子抱得更緊了）'], die: ['（抱著簍子，坐在地上不動了）'], flee: ['（一路撒著茶葉跑了）'], ko: ['（把你們掉的東西，整整齊齊擺在路邊）'], evade: ['吱？（抓了抓頭）'], again: ['（豎起兩根手指，像是說第二次了）'] } },
  sheathling: { name: '鞘精', spr: 'ghost', form: 'sheathling245', L: 62, tags: ['sprite'], el: 'jin', hp: 0.95, atk: 1.06, def: 1.1, sk: [['空鞘出鋒', 0]], voice: ['blade', 'small'], mob: [0.1, 0.3, 0.1], rare: ['fengcha', 0.04],
    enc: { 1: [1.33, 1.33], 2: [1.33, 1.33], 3: [1.49, 1.49], 4: [1.74, 1.74] }, ench: { 1: [0.9, 0.81], 2: [0.9, 0.81], 3: [1, 1], 4: [1.04, 1.08] },
    pal: { o: '#1a1014', a: '#6c3038', b: '#48202a', A: '#b06458', k: '#8a5a34', K: '#4c342c', y: '#e0b048', r: '#c83c34', e: '#a0ecff', w: '#ffffff' },
    info: '劍客把劍掛在樹上就走了，過了很多年，劍鏽光了，鞘還在。裡面空空的，它總覺得少了什麼。',
    food: ['wine,tea', '鞘精把酒倒進自己肚子裡，晃了兩下，聽了聽聲音，滿意地跳走了。'],
    el86: { n: '雙鋒鞘', i: '原本裝著一對劍的大鞘，兩把劍給了兩個徒弟，兩個徒弟後來打了一架。', art: { pal: { a: '#2c4c6c', b: '#1c3048', A: '#6c9cc0', y: '#f0d070', r: '#50c0d0', e: '#ffe060', 1: '#f0d070', 2: '#50c0d0' }, fx: [['crest', 0.4, 2, '1']] }, sk: ['封劍', 0, 'seal'] },
    talk: { enc: ['劍呢？你有沒有看到我的劍？', '（拔了一下，裡面什麼也沒有）', '你那一把，借我裝一下。'], start: ['進來，進來就不會傷人了。'], hurt: ['（裡面空空地響了一聲）', '哎，漆掉了。'], low: ['空的……一直都是空的……'], die: ['（倒在地上，滾到一把舊劍旁邊）'], flee: ['不是我的劍，不是我的……'], ko: ['（在你們的劍上量了量，搖搖頭）'], evade: ['（砍到一棵茶樹，趕緊道歉）'], again: ['你有沒有看到我的劍？……我問過了嗎？'] } },
  // —— 春　紙鳶雲原 ——
  papswallow: { name: '紙燕', spr: 'bird', form: 'papswallow245', L: 60, tags: ['sprite'], el: 'mu', hp: 0.92, atk: 1.04, sk: [['迴風掠', 0]], voice: ['wind'], mob: [0.05, 1, 0.1], rare: ['yunrong', 0.05],
    enc: { 1: [1.24, 1.24], 2: [1.24, 1.24], 3: [1.41, 1.41], 4: [1.69, 1.69] }, ench: { 1: [0.79, 0.63], 2: [0.79, 0.63], 3: [0.88, 0.78], 4: [0.95, 0.91] },
    pal: { o: '#20242c', a: '#3c5c9c', b: '#2c4478', h: '#f4ecdc', k: '#c8a468', y: '#f0c048', r: '#d8483c', e: '#ffffff', w: '#ffffff' },
    info: '荒年的時候，有人把求救的話寫在燕子風箏上，剪斷線放到天上去。燕子飛得最遠，也最找不到路回來。',
    food: ['sweet,tea', '紙燕繞著盤子飛了三圈，叼走最上面的一塊，飛得比剛才高了一點。'],
    el86: { n: '雙飛燕', i: '兩隻燕子糊在同一根竹骨上，是一對新人放的。線斷的那天，兩個人還站在坡上看。', art: { pal: { a: '#b03c48', b: '#7c2838', h: '#fff0e0', y: '#ffd860', r: '#40a0a0', k: '#e0c080', e: '#fff0a0', 1: '#ffd860', 2: '#ff8090' }, fx: [['threads', [[0.5, 4], [0.67, 3.6]]]] }, sk: ['齊飛斷雲', 1, 'rage'] },
    talk: { enc: ['（尾巴上寫著一個名字，已經看不清了）', '（忽高忽低，像有人還牽著它）', '（翅膀破了一個洞，風吹過去會響）'], start: ['（颼地一聲俯衝下來）'], hurt: ['（紙裂開的聲音）', '（翻了一個跟斗，又飄起來）'], low: ['（只剩一邊翅膀還在拍）'], die: ['（輕輕落在草地上，翻了過來）'], flee: ['（跟著一陣風走了）'], ko: ['（停在你們身上，很輕）'], evade: ['（被風吹偏了）'], again: ['（繞了一圈，好像認得你們）'] } },
  centikite: { name: '蜈蚣鳶', spr: 'snake', form: 'centikite245', L: 62, tags: ['sprite'], el: 'huo', hp: 1.05, atk: 1.02, sk: [['百節翻身', 1]], voice: ['drum'], mob: [0.15, 1, 0.1], rare: ['yunrong', 0.05],
    enc: { 1: [1.26, 1.26], 2: [1.26, 1.26], 3: [1.4, 1.4], 4: [1.55, 1.55] }, ench: { 1: [0.77, 0.59], 2: [0.77, 0.59], 3: [0.83, 0.7], 4: [0.88, 0.77] },
    pal: { o: '#241418', a: '#c84438', b: '#8c2c30', h: '#f8e8c0', k: '#d8b878', y: '#f0c048', g: '#3c9c70', r: '#e8403c', e: '#ffe860', w: '#ffffff' },
    info: '一整個村子合力糊的大風箏，一家一節，節節相連。放上天那年豐收，線也是那年斷的。',
    food: ['meat,spicy', '一節一節排著隊來吃，吃完的那一節先轉過頭去，等後面的跟上。'],
    el86: { n: '百家鳶', i: '一百戶人家一起糊的，每一節上都寫著一家的姓。有幾戶的人早就搬走了，姓還留在上面。', art: { pal: { a: '#3c6cb0', b: '#284c88', h: '#fff4d0', y: '#f8d860', g: '#e06848', r: '#ff8040', e: '#ffffff', 1: '#f8d860', 2: '#ff8040' }, fx: [['horns', 0.22, 2.4, 2.8, '2']] }, sk: ['節節相護', 1, 'shell', 'papswallow'] },
    talk: { enc: ['（從雲裡探出一個大頭，後面的身體還沒出來）', '（一節一節地轉過來看你們）', '（每一節的羽毛都在抖）'], start: ['（鑼鼓似的響了一陣）'], hurt: ['（中間有一節歪了，前後兩節去扶它）', '（竹骨喀的一聲）'], low: ['（頭還在往前飛，尾巴已經拖在地上了）'], die: ['（一節一節地躺下來）'], flee: ['（頭先跑了，身體過了好一會兒才走完）'], ko: ['（在你們上面繞成一個圈）'], evade: ['（自己跟自己打了一個結）'], again: ['（最後一節先認出你們，往前傳）'] } },
  // —— 夏　水榭戲園 ——
  shadowwu: { name: '皮影武生', spr: 'ghost', form: 'shadowwu245', L: 60, tags: ['sprite'], el: 'wu', hp: 1.0, atk: 1.06, sk: [['連環花槍', 0]], voice: ['shout', 'soft'], mob: [0.1, 1, 0.1], rare: ['xiyuanou', 0.05],
    enc: { 1: [1.25, 1.25], 2: [1.25, 1.25], 3: [1.45, 1.45], 4: [1.71, 1.71] }, ench: { 1: [0.78, 0.61], 2: [0.78, 0.61], 3: [0.91, 0.83], 4: [0.96, 0.91] },
    pal: { o: '#1c1014', a: '#b8402c', b: '#803028', h: '#f0c888', k: '#a88050', K: '#3c2420', y: '#f0b840', g: '#2c8c70', r: '#d84838', e: '#ffffff', w: '#fff4d8' },
    info: '牛皮剪出來的武生，燈一亮就活了，只會打戲裡的那一套。後面拿竹棍的人走了很久，它還在演。',
    food: ['wine,meat', '武生端起碗，仰頭一飲而盡，才想起來戲裡的酒杯一向是空的。'],
    el86: { n: '長靠老生', i: '扮過最多將軍的那一張皮影，邊緣都磨亮了。別人一開場就打，它要先報家門。', art: { pal: { a: '#2c5c8c', b: '#1c3c60', y: '#f8e0a0', g: '#c84838', r: '#f0f0f0', K: '#d8d8d8', 1: '#f8e0a0', 2: '#50a0e0' }, fx: [['plume', 0.46, '2']] }, sk: ['殺四門', 1, 'rage'] },
    talk: { enc: ['來將通名！', '（側著身子走過來，只有一片薄）', '呔！此路是我開——下一句是什麼？'], start: ['看槍！'], hurt: ['哇呀呀呀——', '（胳膊的線斷了一根，還在比劃）'], low: ['這一段……原本是我贏的……'], die: ['（直挺挺地倒下，是戲裡的那種倒法）'], flee: ['且戰且走，且戰且走……'], ko: ['（亮了一個相，等人叫好）'], evade: ['（刺到了布景）'], again: ['來將……啊，通過了。'] } },
  sleeverobe: { name: '水袖衣', spr: 'ghost', form: 'sleeverobe245', L: 62, tags: ['sprite'], el: 'shui', hp: 0.98, atk: 1.02, st: 'weak', sk: [['水袖纏身', 0]], voice: ['wail', 'soft'], mob: [0.05, 0.6, 0.1], rare: ['xiyuanou', 0.05],
    enc: { 1: [1.32, 1.32], 2: [1.32, 1.32], 3: [1.72, 1.72], 4: [1.82, 1.82] }, ench: { 1: [0.84, 0.71], 2: [0.84, 0.71], 3: [0.97, 0.94], 4: [0.96, 0.93] },
    pal: { o: '#2a1426', a: '#e07898', b: '#a8486c', K: '#4c1c34', w: '#fbf0f4', y: '#f0c860', r: '#d84058', g: '#60c0c8', e: '#fff0a0' },
    info: '掛在後台的青衣戲服，穿它的人唱到一半沒有回來。燈一暗，它就自己從衣架上下來，把剩下的半齣唱完。',
    food: ['tea,sweet', '袖子捲起茶杯，往領口裡倒，茶從底下流出來，它還是欠了欠身道謝。'],
    el86: { n: '鳳冠正旦', i: '壓箱底的那一件，繡了三年，只上過一次台。那天底下坐滿了人，它記得每一張臉。', art: { pal: { a: '#c8342c', b: '#8c2028', K: '#3c1014', w: '#fff4d8', y: '#ffd860', g: '#4c80d0', e: '#ffffff', 1: '#ffd860', 2: '#ff80a0' }, fx: [['hairpin', 0.38]] }, sk: ['一折驚夢', 1, 'seal'] },
    talk: { enc: ['（袖子往前一送，像是請你們入座）', '（沒有人的領口裡，傳出半句唱詞）', '（在鏡子前面轉了一圈）'], start: ['（水袖一抖，鑼鼓就響了）'], hurt: ['（斷了一根繡線）', '（袖子掩在臉的位置上）'], low: ['（聲音細得快聽不見了，還在唱）'], die: ['（疊得好好的，落在地上）'], flee: ['（碎步退場）'], ko: ['（用袖子替你們蓋上）'], evade: ['（袖子捲到了柱子）'], again: ['（行了一個禮，從頭再唱）'] } },
  // —— 夏　蜃樓綠洲 ——
  sandfennec: { name: '流沙狐', spr: 'dog', form: 'sandfennec245', L: 60, tags: ['beast'], el: 'tu', hp: 0.95, atk: 1.05, sk: [['揚沙迷眼', 1]], st: 'weak', voice: ['fox'], mob: [0.05, 0.2, 0.1], drop: ['cumin', 0.3], rare: ['yueyagua', 0.05],
    enc: { 1: [1.24, 1.24], 2: [1.24, 1.24], 3: [1.52, 1.52], 4: [1.68, 1.68] }, ench: { 1: [0.84, 0.71], 2: [0.84, 0.71], 3: [0.99, 0.98], 4: [1.03, 1.07] },
    pal: { o: '#2c1a10', a: '#e0b070', b: '#b88448', h: '#fbe8c8', k: '#8c6034', y: '#f4d090', r: '#e08878', e: '#402010', w: '#ffffff' },
    info: '沙堆裡冒出來的狐狸，抓住尾巴，手裡就只剩一把沙。耳朵很大，聽得見很遠的駝鈴。',
    food: ['meat,spicy', '流沙狐把肉叼進沙裡埋好，埋完又忘了埋在哪，急得直轉圈。'],
    el86: { n: '金砂耳廓狐', i: '跟著商隊走了一輩子的狐狸，認得每一種駝鈴。它在等的那一種，很久沒有響過了。', art: { pal: { a: '#f0c040', b: '#c08c20', h: '#fff4d0', y: '#fff0a0', r: '#f06050', e: '#2060a0', k: '#8c5c20', 1: '#fff0a0', 2: '#40b0d0' }, fx: [['crown', 0.36, 1]] }, sk: ['流沙陷足', 0, 'seal'] },
    talk: { enc: ['（兩隻大耳朵先從沙裡冒出來）', '（豎著耳朵，聽你們身上有沒有鈴鐺）', '嗚？（歪著頭）'], start: ['（尾巴一掃，滿天都是沙）'], hurt: ['（散成一堆沙，又聚回來）', '嗚！'], low: ['（聚回來的時候，少了半條尾巴）'], die: ['（變成一小堆沙，還有一點暖）'], flee: ['（往沙裡一鑽，不見了）'], ko: ['（在你們身上打了個噴嚏）'], evade: ['（撲進沙裡，找不到自己的腳）'], again: ['（聽見腳步聲就認出來了）'] } },
  glassscorp: { name: '琉璃蠍', spr: 'scorpion', form: 'glassscorp245', L: 62, tags: ['stone'], el: 'huo', hp: 0.98, atk: 1.04, def: 1.15, sk: [['燙手的尾針', 0]], voice: ['scorp'], mob: [0.15, 1, 0.15], rare: ['yueyagua', 0.04],
    enc: { 1: [1.2, 1.2], 2: [1.2, 1.2], 3: [1.49, 1.49], 4: [1.61, 1.61] }, ench: { 1: [0.77, 0.59], 2: [0.77, 0.59], 3: [0.92, 0.85], 4: [0.94, 0.88] },
    pal: { o: '#0c2a34', a: '#5cc0c0', b: '#2c8490', r: '#f07040', e: '#ffd060', w: '#f0ffff' },
    info: '地底的熱把沙子燒化了，涼下來就成了這個樣子。對著光看，肚子裡還包著一顆很久以前的星星影子。',
    food: ['spicy,soup', '琉璃蠍把湯喝進去，從外面看得清清楚楚，湯在肚子裡轉了一圈。'],
    el86: { n: '七彩琉璃蠍', i: '沙子裡混了礦，燒出七種顏色。蜃樓裡的商人出過高價，沒有人敢去拿。', art: { pal: { a: '#c070d0', b: '#7c4898', r: '#40d0a0', e: '#fff080', w: '#ffffff', 1: '#fff080', 2: '#60e0f0' }, fx: [['shards', [[-0.06, 0.18, 2.2], [1.04, 0.55, 1.9], [0.2, 1, 1.6]]]] }, sk: ['碎璃成雨', 1, 'rage'] },
    talk: { enc: ['（爬過去的地方，沙子滋滋地響）', '（陽光穿過去，在地上照出一隻彩色的蠍子）', '（尾巴尖上那一滴還是紅的）'], start: ['（兩隻鉗子敲出很好聽的聲音）'], hurt: ['（叮的一聲，多了一條裂縫）', '（掉了一小片，在地上發亮）'], low: ['（裂縫從頭走到尾）'], die: ['（碎了一地，每一片都映著天）'], flee: ['（貼著地，一閃一閃地走遠了）'], ko: ['（在你們旁邊磨它的鉗子）'], evade: ['（針扎進沙裡，燒出一顆小玻璃珠）'], again: ['（叮，叮，像是打招呼）'] } },
  // —— 秋　中元鬼市 ——
  paperlad: { name: '提燈紙人', spr: 'ghost', form: 'paperlad245', L: 60, tags: ['ghost'], el: 'mo', hp: 0.95, atk: 1.02, st: 'weak', sk: [['引路燈', 1]], voice: ['wail', 'flag'], mob: [0.05, 1, 0.1], rare: ['guidengjiao', 0.05],
    enc: { 1: [1.42, 1.42], 2: [1.3, 1.3], 3: [1.62, 1.62], 4: [1.62, 1.62] }, ench: { 1: [0.88, 0.78], 2: [0.84, 0.71], 3: [0.96, 0.93], 4: [1, 1] },
    pal: { o: '#18141c', a: '#f0ece0', b: '#c0bcc0', h: '#fbf6ec', k: '#4c5c70', K: '#20242c', y: '#e8c860', r: '#d84848', g: '#3c8c6c', e: '#a8f8d8', w: '#ffffff' },
    info: '中元節燒給先人的紙人，到了這邊還在做事，提著燈帶客人逛市集。臉上的紅暈是糊的人隨手點的，一邊高一邊低。',
    food: ['sweet,staple', '紙人不敢沾到湯，用兩根手指夾起一塊，舉得遠遠地吃。'],
    el86: { n: '紙管家', i: '跟著最後一件大衣一起燒過來的管家，手裡有一本帳，誰家今年沒有燒東西來，他都記著。', art: { pal: { a: '#5c6c9c', b: '#3c4870', h: '#fff8ec', y: '#f0d070', r: '#f05858', g: '#c8a040', e: '#ffe080', 1: '#f0d070', 2: '#a8f8d8' }, fx: [['ribbon', 0.6, 3.6, '1']] }, sk: ['點卯', 1, 'call', 'paperlad'] },
    talk: { enc: ['客官是來逛的，還是來找人的？', '（燈照過來，照不出你們的影子才滿意，照出來了）', '活的？今年來得早啊。'], start: ['這邊請，這邊請。'], hurt: ['（破了一個角，趕緊用手按住）', '別沾水，別沾水。'], low: ['燈……燈不能滅……'], die: ['（變成一張薄薄的紙，飄到地上）'], flee: ['客官慢逛，小的先走。'], ko: ['（把燈放在你們頭旁邊）'], evade: ['（一陣風把它吹偏了）'], again: ['又是活的那幾位。'] } },
  hungryghost: { name: '餓鬼食客', spr: 'zombie', form: 'hungryghost245', L: 62, tags: ['ghost'], el: 'mo', hp: 1.1, atk: 1.04, sk: [['張口一吞', 0]], voice: ['groan'], mob: [0.1, 0.3, 0.1], rare: ['guidengjiao', 0.05],
    enc: { 1: [1.39, 1.39], 2: [1.2, 1.2], 3: [1.5, 1.5], 4: [1.65, 1.65] }, ench: { 1: [0.89, 0.8], 2: [0.84, 0.7], 3: [0.98, 0.96], 4: [1.02, 1.05] },
    pal: { o: '#14181c', a: '#7c9c8c', b: '#54746c', h: '#a8c4ac', k: '#6c4c3c', y: '#e8dcc0', r: '#a83c48', e: '#f8e070', w: '#f4f4e8', g: '#4c5c60' },
    info: '肚子大得像鼓，喉嚨細得像針，什麼都想吃，什麼都嚥不下去。鬼市的攤子他一攤一攤地坐，碗永遠是滿的。',
    food: ['soup,staple', '他捧著碗，一小口一小口地喝。這一口嚥下去了。他把碗舉到燈底下，照了又照。'],
    el86: { n: '大肚鬼王', i: '坐在最大那口鍋旁邊的老客人。鬼市開多久，他就餓了多久，旁邊的碗疊得比人還高。', art: { pal: { a: '#9c6c8c', b: '#6c4464', h: '#d0a0b8', y: '#f8e8c8', r: '#e04848', k: '#4c3038', e: '#60f0c0', 1: '#f0d060', 2: '#60f0c0' }, fx: [['horns', 0.47, 5.2, 3, '1']] }, sk: ['吸盡五味', 0, 'drain'] },
    talk: { enc: ['餓……好餓……', '（捧著空碗，走過來聞你們）', '你們身上，有飯的味道。'], start: ['分我一口。'], hurt: ['（肚子咕嚕了一聲）', '（碗沒有放下來）'], low: ['一口就好……一口就好……'], die: ['（抱著碗坐下來，打了一個嗝）'], flee: ['（跑去排隊了）'], ko: ['（看了看你們，還是沒有下口）'], evade: ['（咬到自己的碗）'], again: ['剛才那一口……還有嗎？'] } },
  // —— 秋　桂月蟾宮 ——
  herbrabbit: { name: '搗藥兔', spr: 'rabbit', form: 'herbrabbit245', L: 60, tags: ['beast'], el: 'xian', hp: 1.0, atk: 1.02, sk: [['一杵千鈞', 0]], voice: ['rabbit'], mob: [0.1, 0.5, 0.1], rare: ['yuegonggui', 0.05],
    enc: { 1: [1.4, 1.4], 2: [1.14, 1.14], 3: [1.43, 1.43], 4: [1.71, 1.71] }, ench: { 1: [0.76, 0.57], 2: [0.67, 0.44], 3: [0.8, 0.64], 4: [0.85, 0.72] },
    pal: { o: '#2c3048', a: '#f4f6fa', b: '#c0cce0', h: '#ffffff', k: '#b88c50', y: '#f0d070', r: '#f0a0b0', e: '#d83850', g: '#80c8a8', w: '#ffffff' },
    info: '月宮裡搗藥的兔子，一個月要交三十臼。最近月亮缺了一塊，臼裡的藥怎麼搗都是灰的。',
    food: ['veg,sweet', '搗藥兔把菜放進臼裡搗了兩下，嚐一口，點點頭，又加了一點桂花。'],
    el86: { n: '掌臼玉兔', i: '管著三十個臼的老兔子，耳朵被杵震得一邊長一邊短。藥方子都在牠腦袋裡，從來沒寫下來過。', art: { pal: { a: '#f8e8b8', b: '#d8b870', h: '#fff8e0', k: '#4c8c80', y: '#ffffff', r: '#f08060', e: '#3060c0', 1: '#e08c18', 2: '#a0e8e0' }, fx: [['crescent', 0.46, 6.4, '1']] }, sk: ['回春搗藥', 1, 'mend'] },
    talk: { enc: ['（把杵扛在肩上，踩了踩腳）', '還差十一臼，不要擋路。', '（耳朵轉過來對著你們）'], start: ['（杵一落地，石板跳了一下）'], hurt: ['（耳朵垂下來一邊）', '藥會灑出來！'], low: ['今天……交不了差了……'], die: ['（抱著杵，縮成一團）'], flee: ['（一跳就是三級台階）'], ko: ['（往你們嘴裡塞了一點苦苦的粉）'], evade: ['（把地磚搗出一個坑，看了看左右）'], again: ['你們也算一臼，好不好？'] } },
  osmansprite: { name: '桂花精', spr: 'ghost', form: 'osmansprite245', L: 62, tags: ['plant'], el: 'mu', hp: 0.95, atk: 1.03, st: 'weak', sk: [['滿身花雨', 1]], voice: ['shimmer'], mob: [0.05, 0.5, 0.1], drop: ['osmanthus', 0.12], rare: ['yuegonggui', 0.05],
    enc: { 1: [1.33, 1.33], 2: [1.2, 1.2], 3: [1.44, 1.44], 4: [1.52, 1.52] }, ench: { 1: [0.79, 0.62], 2: [0.76, 0.58], 3: [0.89, 0.79], 4: [0.85, 0.73] },
    pal: { o: '#2c2014', a: '#f4c440', b: '#c88c24', h: '#fbe4c0', k: '#7c5434', g: '#4c8c48', G: '#88bc5c', y: '#fff0a0', r: '#f08860', e: '#4c2c14', w: '#ffffff' },
    info: '月桂樹上落下來的花，積得久了，就長出手腳。跑起來香得很遠，想躲也躲不掉。',
    food: ['wine,sweet', '桂花精掉了兩朵花在杯子裡，自己喝了一半，剩下的一半推還給你們。'],
    el86: { n: '丹桂夫人', i: '開紅花的那一棵月桂，八百年才落一次花。她不喜歡別人叫她老樹。', art: { pal: { a: '#f07038', b: '#b04420', h: '#fff0dc', k: '#5c3428', g: '#2c6c5c', G: '#60a888', y: '#ffd890', e: '#8c1c28', 1: '#ffd890', 2: '#ff9060' }, fx: [['hairpin', 0.24]] }, sk: ['醉倒花前', 1, 'seal'] },
    talk: { enc: ['（還沒看到人，先聞到香）', '掃地的又來了？我還沒落完呢。', '（從枝頭跳下來，落了一地的花）'], start: ['（轉了一圈，花像下雨一樣）'], hurt: ['哎呀，花掉了。', '（趕緊把花撿回頭上）'], low: ['再掉就禿了……'], die: ['（散成一堆花，香得人直打噴嚏）'], flee: ['（邊跑邊掉，後面一條香香的路）'], ko: ['（在你們頭上插了一朵）'], evade: ['（撒了自己一身）'], again: ['又是你們，身上還有我的味道。'] } },
  // —— 冬　冬眠谷 ——
  sleepbadger: { name: '夢遊獾', spr: 'dog', form: 'sleepbadger245', L: 60, tags: ['beast'], el: 'tu', hp: 1.05, atk: 1.0, sk: [['夢裡一拳', 0]], voice: ['bark', 'growl'], mob: [0.15, 0, 0.1], drop: ['radish', 0.3], rare: ['dongcangmi', 0.05],
    enc: { 1: [0.94, 0.94], 2: [1.24, 1.24], 3: [1.43, 1.43], 4: [1.89, 1.89] }, ench: { 1: [0.67, 0.45], 2: [0.79, 0.62], 3: [0.85, 0.72], 4: [1, 1] },
    pal: { o: '#1a1614', a: '#6c5c50', b: '#4a3e38', h: '#f0e8dc', k: '#2c2422', y: '#e8c060', r: '#c8485c', g: '#4c78b0', G: '#88b0dc', e: '#c8ecff', w: '#ffffff' },
    info: '睡著了還到處走，眼睛閉著，路卻一步也沒有走錯。夢裡牠在挖洞，所以碰到什麼都當成土。',
    food: ['soup,staple', '夢遊獾閉著眼睛喝完了，咂咂嘴，說了一句夢話，又往前走。'],
    el86: { n: '掘山老獾', i: '整座冬眠谷的窩都是牠年輕時候挖的。現在牠只在夢裡挖，挖得比以前還快。', art: { pal: { a: '#9c8c70', b: '#6c5c48', h: '#fff4e0', k: '#3c2c24', g: '#a83848', G: '#e07078', e: '#ffe890', 1: '#ffe890', 2: '#80c0f0' }, fx: [['stars', [[0.42, 0.17], [0.6, 0.07]]]] }, sk: ['翻山掘土', 1, 'shell', 'dozeshroom'] },
    talk: { enc: ['呼……（閉著眼睛走過來）', '……再挖……就到了……', '（撞到你們，轉了個彎，又撞回來）'], start: ['呼嚕……'], hurt: ['嗯……娘……', '（翻了個身，站著翻的）'], low: ['（鼻子上的泡泡越吹越小）'], die: ['（倒下去，打呼的聲音更大了）'], flee: ['（走錯方向了，就這樣走掉）'], ko: ['（把你們當枕頭靠了一下）'], evade: ['（一拳打在石頭上，沒有醒）'], again: ['……又……是你們……呼……'] } },
  dozeshroom: { name: '瞌睡菇', spr: 'ghost', form: 'dozeshroom245', L: 62, tags: ['plant'], el: 'mu', hp: 1.0, atk: 1.0, st: 'weak', sk: [['睡眠孢子', 1]], voice: ['creak'], mob: [0.05, 1, 0.1], drop: ['mushroom', 0.3], rare: ['dongcangmi', 0.04],
    enc: { 1: [0.84, 0.84], 2: [1.24, 1.24], 3: [1.39, 1.39], 4: [1.65, 1.65] }, ench: { 1: [0.66, 0.43], 2: [0.78, 0.61], 3: [0.86, 0.74], 4: [0.88, 0.77] },
    pal: { o: '#241a2c', a: '#a878b8', b: '#744c88', h: '#f8ecd8', k: '#d8c0a0', y: '#f8e0a0', r: '#f0a0a8', e: '#3c2448', w: '#fffaf0', g: '#88b060' },
    info: '長在睡著的動物旁邊，牠們打一聲呼，它就撒一把粉。那些動物睡得那麼沉，它也有一份。',
    food: ['herb,tea', '瞌睡菇喝了一口，眼睛睜開了一下子，看了看四周，又睡著了。'],
    el86: { n: '千年睏菇', i: '傘上一圈一圈的花紋，是它打過的呵欠。看久了的人，會跟著睏。', art: { pal: { a: '#4c70a8', b: '#30487c', h: '#fff4e4', k: '#c0b0a8', y: '#c0f0ff', r: '#f0b0c0', e: '#1c2c54', 1: '#f0e080', 2: '#c0f0ff' }, fx: [['stars', [[0.18, 0.3], [0.28, 0.45], [0.72, 0.3], [0.82, 0.45], [0.25, 0.62], [0.75, 0.62]]]] }, sk: ['一夢到春', 1, 'seal'] },
    talk: { enc: ['（打了一個好大的呵欠）', '噓……', '（眼皮抬了一半，又掉下去）'], start: ['（抖了抖傘，落下一層粉）'], hurt: ['唔……', '（傘歪到一邊）'], low: ['好睏……'], die: ['（縮進土裡，只露出一點點傘）'], flee: ['（一邊打瞌睡一邊挪走了）'], ko: ['（把傘挪過來，替你們擋住光）'], evade: ['（撒到自己，更睏了）'], again: ['……還沒睡啊？'] } },
  // —— 冬　歲除鹽村 ——
  crackerling: { name: '爆竹童子', spr: 'ghost', form: 'crackerling245', L: 60, tags: ['fire'], el: 'huo', hp: 0.9, atk: 1.08, sk: [['噼啪連響', 1]], voice: ['flame'], mob: [0.05, 0.5, 0.1], rare: ['chennianrou', 0.05],
    enc: { 1: [1.09, 1.09], 2: [1.14, 1.14], 3: [1.5, 1.5], 4: [1.75, 1.75] }, ench: { 1: [0.74, 0.55], 2: [0.79, 0.63], 3: [0.94, 0.89], 4: [1.01, 1.02] },
    pal: { o: '#28100c', a: '#d83c30', b: '#98241f', h: '#fbd8b0', k: '#6c4c30', y: '#f8c840', r: '#f07830', e: '#fff0a0', w: '#ffffff', g: '#e0e8f8' },
    info: '村子裡買了一百串爆竹，年沒有過成，一串也沒有點。放久了，它們自己等得不耐煩。',
    food: ['spicy,meat', '爆竹童子吃得太急，頭頂的引線冒了煙，趕緊抓一把鹽按住。'],
    el86: { n: '千響童子', i: '最長的那一串，從村口一直掛到廣場。它一直在等一個人來點第一響。', art: { pal: { a: '#e8a020', b: '#a86810', h: '#fff0d0', y: '#ffffff', r: '#ff4030', e: '#ff5030', 1: '#ff5030', 2: '#ffe060' }, fx: [['flame', 0.47, 3.2, 2.2]] }, sk: ['滿地開花', 1, 'rage'] },
    talk: { enc: ['過年了嗎？過年了嗎？', '（頭上的引線自己扭來扭去）', '你有火嗎？借一下！'], start: ['噼啪！'], hurt: ['（少了一節，蹦得更高）', '啪！'], low: ['（引線只剩一點點）'], die: ['（最後響了一聲，很清脆）'], flee: ['不玩了，還沒到時候。'], ko: ['（捂著耳朵看你們）'], evade: ['（在鹽地上炸了一個洞）'], again: ['過年了嗎？……還沒啊。'] } },
  doorgod: { name: '紙門神', spr: 'ghost', form: 'doorgod245', L: 62, tags: ['sprite'], el: 'jin', hp: 1.08, atk: 1.02, def: 1.1, sk: [['橫戟攔門', 0]], voice: ['shout', 'armor'], mob: [0.2, 1, 0.15], rare: ['chennianrou', 0.04],
    enc: { 1: [1.07, 1.07], 2: [1.09, 1.09], 3: [1.4, 1.4], 4: [1.77, 1.77] }, ench: { 1: [0.69, 0.47], 2: [0.75, 0.56], 3: [0.83, 0.68], 4: [0.94, 0.88] },
    pal: { o: '#1c1418', a: '#3c70a0', b: '#28507c', h: '#f0c090', k: '#8c6c50', K: '#201a20', y: '#f0c450', r: '#d04038', g: '#3c9870', e: '#ffffff', w: '#f8ecd4' },
    info: '貼在門上的那一位，臉都褪色了，看不清楚來的是誰，就誰都不給過。門裡的人還在等，他就站在鹽地上，守過一夜又一夜。',
    food: ['wine,meat', '門神雙手接過，往門裡看了一眼，先替屋裡的人留了一份，才自己吃。'],
    el86: { n: '秉燭門神', i: '祠堂大門上的那一張，左手拿戟，右手一直舉著燭。燭是畫的，半夜裡看過去，真的有光。', art: { pal: { a: '#a83038', b: '#741c28', h: '#f8d0a8', y: '#ffe080', g: '#3c60a0', r: '#40a080', e: '#ffd060', 1: '#ffe080', 2: '#ff8040' }, fx: [['plumes', 0.5, '1']] }, sk: ['一夫當關', 1, 'shell', 'crackerling'] },
    talk: { enc: ['站住。這一家不開門。', '（從門板上走下來，背後還黏著漿糊）', '夜裡行走，非奸即盜。報上名來。'], start: ['喝！'], hurt: ['（撕了一道口子，用手抹平）', '休想過去！'], low: ['門……還沒有關好……'], die: ['（退回門板上，變成一張舊畫）'], flee: ['先回門上去。'], ko: ['（把你們拖到門外，把門帶上）'], evade: ['（戟砍進門框裡，拔了半天）'], again: ['又來了？門還是不開。'] } },
});
