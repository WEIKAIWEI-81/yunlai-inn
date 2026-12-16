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
    const L = KEY101.locks(r.areaId).find(x => x.fi > r.fi && !KEY101.has(r.areaId, x.layer) && ids.includes(x.carrier));
    return L ? L.carrier : null;
  },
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
  const ds0 = Explore.deeperState;
  Explore.deeperState = function (r) {
    const d = ds0.apply(this, arguments);
    try {
      const rr = r || Explore.run, L = d && d.ok && rr && !rr.arena ? KEY101.blocks(rr.areaId, rr.fi + 1) : null;
      if (L) return Object.assign({}, d, { ok: false, why: KEY101.WHY[L.layer], key101: L.layer });
    } catch (e) { warn(e); }
    return d;
  };

  // ---------- 縮地符：一樣要有鑰匙 ----------
  if (typeof Warp !== 'undefined' && Warp.check) {
    const wc0 = Warp.check;
    Warp.check = function (areaId, fi) {
      const out = wc0.apply(this, arguments);
      try { const L = out && out.ok ? KEY101.blocks(areaId, fi) : null; if (L) return { ok: false, why: KEY101.WHY[L.layer] }; } catch (e) { warn(e); }
      return out;
    };
  }

  // ---------- 還沒拿到鑰匙：每一場有 25% 是帶鑰匙的異種（v102） ----------
  // 原本（v101）是沒抽中異種時再抽一次讓機會加倍，但同一層有兩種異種時，帶鑰匙的那種只分到一半，
  // 量起來每場大約一成。v102 改成先決定這一場是不是牠：25% 是牠；另外 75% 照原本的機會遇異種，但不會是牠。
  if (Explore.ngElite && Explore.encounter) {
    const ng0 = Explore.ngElite;
    Explore.ngElite = function () {
      const o = ng0.apply(this, arguments);
      try {
        const r = Explore.run, cid = KEY101.want(r);
        if (!cid || typeof Elite86 === 'undefined') return o;
        return Object.assign({}, o, { k101: cid, k101on: Math.random() < KEY101.P });
      } catch (e) { warn(e); }
      return o;
    };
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
    const enc0 = Explore.encounter;
    Explore.encounter = function (spec, opts, loot) {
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
    };
  }

  // ---------- 打倒帶鑰匙的異種：拿到鑰匙 ----------
  if (typeof Bestiary !== 'undefined' && Bestiary.kill) {
    const k0 = Bestiary.kill;
    Bestiary.kill = function (b) {
      const out = k0.apply(this, arguments);
      try {
        const r = Explore.run;
        if (b && b.el86 && r && !r.arena && typeof Elite86 !== 'undefined' && Elite86.isVar(b.id)) {
          const L = KEY101.locks(r.areaId).find(x => x.carrier === b.id && !KEY101.has(r.areaId, x.layer));
          if (L) KEY101.give(r.areaId, L, b);
        }
      } catch (e) { warn(e); }
      return out;
    };
  }

  // ---------- 圖鑑：帶鑰匙的異種 ----------
  if (typeof Elite86 !== 'undefined') {
    const c0 = Elite86.card;
    Elite86.card = function (id) {
      const h = c0.apply(this, arguments);
      if (typeof h !== 'string' || !KEY101.isCarrier(id)) return h;
      const at = h.lastIndexOf('</button>');
      return at >= 0 ? h.slice(0, at) + `<i class="k101">${KEY101.icon(18)}</i>` + h.slice(at) : h;
    };
    const dt0 = Elite86.detail;
    Elite86.detail = function (id) {
      const h = dt0.apply(this, arguments);
      if (typeof h !== 'string' || !KEY101.isCarrier(id)) return h;
      const at = h.indexOf('</h3>');
      return at >= 0 ? h.slice(0, at + 5) + `<p class="k101-tip">${KEY101.icon(16)}${KEY101.TIP}</p>` + h.slice(at + 5) : h;
    };
    const dl0 = Elite86.dropList;
    Elite86.dropList = function (id) {
      const out = dl0.apply(this, arguments);
      if (Array.isArray(out) && KEY101.isCarrier(id) && !out.some(x => x && x.k === 'key101')) out.unshift({ k: 'key101', name: '鑰匙', rate: '' });
      return out;
    };
  }
  if (typeof Bestiary !== 'undefined' && Bestiary.dropIcon) {
    const di0 = Bestiary.dropIcon;
    Bestiary.dropIcon = function (x) {
      if (x && x.k === 'key101') return { ic: KEY101.icon(16), name: x.name };
      return di0.apply(this, arguments);
    };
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
      const sm0 = Cycle.summaryHTML;
      Cycle.summaryHTML = function (rec) {
        const h = sm0.apply(this, arguments), n = KEY101.count(rec);
        if (typeof h !== 'string' || !n) return h;
        const row = `<div class="ih-row on sum"><b>🗝 鑰匙</b><span class="ih-cost">深層、底層的鑰匙 ${n} 把</span><small>之後每一輪都不用再找</small></div>`;
        return h.replace(/(<div class="ih-list">[\s\S]*?)(<\/div>\s*<p class="hint">這一輪)/, `$1${row}$2`);
      };
    }
  }
})();
