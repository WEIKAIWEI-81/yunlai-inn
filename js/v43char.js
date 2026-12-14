// ============================================================
//  v43：經典遊戲像素風・全角色點陣圖、日常動作與戰鬥動作精緻雕琢
//  ・維持原版 12×18 經典遊戲像素網格（畫面 1× / 2× 整數放大，像素顆粒感 100% 保留！）
//  ・在經典像素格內細緻雕琢：
//    1. 多階色相偏移質感：髮絲高光與陰影、膚色立體微影、衣袍褶皺與布紋質感
//    2. 38 位角色各自專屬的服飾剪裁、瀏海神韻、眼神色澤與招牌配飾
//       （狐尾、背劍、雉雞翎、道符、佛珠、護目鏡、偃甲靈核、陰陽雙色袍、星環、沙漏紋……）
//    3. 動作圖全面升級：行走雙臂擺動＋衣擺髮尾晃動＋33 種夜晚招牌動作同步換上細緻新角色與立體袖臂
//    4. 戰鬥動作強化：前搖蓄勢後傾聚氣／出手前衝跨步／多階質感兵器／角色專屬色系劍氣與招式光軌
//  （載入順序：index.html 中接在 v43mon.js 之後）
// ============================================================

(function () {
  if (typeof PX === 'undefined' || typeof buildCharGrid !== 'function' || typeof charPalette !== 'function') return;

  // ---------- 1. 經典像素色階工具（離散階梯，保持清脆像素感）----------
  const CH43 = {
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    hex(c) {
      if (!c || c[0] !== '#') return [120, 120, 130];
      let s = c.slice(1);
      if (s.length === 3) s = s.split('').map(x => x + x).join('');
      const n = parseInt(s, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },
    rgb(r, g, b) {
      return '#' + [r, g, b].map(v => CH43.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    },
    mix(a, b, t) {
      const A = CH43.hex(a), B = CH43.hex(b);
      t = CH43.clamp(t, 0, 1);
      return CH43.rgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
    },
    // 經典遊戲像素色相偏移：亮偏暖玉、暗偏冷靛
    tone(c, amt) {
      const [r, g, b] = CH43.hex(c);
      if (amt < 0) {
        const t = -amt;
        return CH43.rgb(r * (1 - t * 0.86) + 12 * t, g * (1 - t * 0.80) + 10 * t, b * (1 - t * 0.62) + 26 * t);
      }
      const t = amt;
      return CH43.rgb(r + (254 - r) * t * 0.86, g + (246 - g) * t * 0.82, b + (226 - b) * t * 0.70);
    },
  };

  // ---------- 2. 38 位角色專屬外觀設定（服裝剪裁、瀏海、眼神色、個人特徵、戰鬥光效色）----------
  // outfit: innkeeper | chef | wuxia | scholar | armor | daoist | fox | dancer | smith | mech |
  //         nature | herb | monk | elder | official | pirate | desert | constable | mirror | sea | time | kid
  // bangs:  neat | sideL | sideR | part | spiky | soft | swept | bald | fringe
  // eye:    bright | sharp | gentle | smile | mystic | cool
  const CHAR_SPEC = {
    player:   { outfit: 'innkeeper', bangs: 'neat',   eye: 'bright', eyeCol: '#243048', fx: '#ffe078', trait: 'coin' },
    player_f: { outfit: 'innkeeper', bangs: 'soft',   eye: 'bright', eyeCol: '#382438', fx: '#ffb8c8', trait: 'ribbon' },
    lian:     { outfit: 'chef',      bangs: 'soft',   eye: 'bright', eyeCol: '#4a2818', fx: '#ffb050', trait: 'scarf' },
    qing:     { outfit: 'wuxia',     bangs: 'sideR',  eye: 'sharp',  eyeCol: '#14483a', fx: '#78f0c8', trait: 'swordhilt' },
    mo:       { outfit: 'scholar',   bangs: 'part',   eye: 'gentle', eyeCol: '#222844', fx: '#88b4ff', trait: 'pendant' },
    miao:     { outfit: 'nature',    bangs: 'fringe', eye: 'smile',  eyeCol: '#206020', fx: '#a8f078', trait: 'leaf' },
    shan:     { outfit: 'armor',     bangs: 'spiky',  eye: 'sharp',  eyeCol: '#3a2010', fx: '#f0b050', trait: 'pauldron' },
    jiu:      { outfit: 'fox',       bangs: 'sideL',  eye: 'mystic', eyeCol: '#c02848', fx: '#ff8090', trait: 'foxtail' },
    tie:      { outfit: 'smith',     bangs: 'spiky',  eye: 'bright', eyeCol: '#6a2810', fx: '#ff9838', trait: 'rivets' },
    xuan:     { outfit: 'daoist',    bangs: 'neat',   eye: 'mystic', eyeCol: '#203878', fx: '#ffe870', trait: 'taiji' },
    uncle:    { outfit: 'elder',     bangs: 'part',   eye: 'smile',  eyeCol: '#3a2a1e', fx: '#e0c080', trait: 'scarf' },
    judge:    { outfit: 'official',  bangs: 'bald',   eye: 'sharp',  eyeCol: '#2a1814', fx: '#ffd860', trait: 'badge' },
    jinling:  { outfit: 'chef',      bangs: 'fringe', eye: 'bright', eyeCol: '#5a2210', fx: '#ffd850', trait: 'bells' },
    shenyan:  { outfit: 'constable', bangs: 'sideR',  eye: 'sharp',  eyeCol: '#182038', fx: '#e05050', trait: 'badge' },
    ruyan:    { outfit: 'scholar',   bangs: 'sideL',  eye: 'mystic', eyeCol: '#482468', fx: '#d8a8ff', trait: 'shawl' },
    aishan:   { outfit: 'desert',    bangs: 'neat',   eye: 'bright', eyeCol: '#3a2212', fx: '#f8b848', trait: 'gem' },
    yan:      { outfit: 'daoist',    bangs: 'swept',  eye: 'cool',   eyeCol: '#385890', fx: '#c0e8ff', trait: 'backsword' },
    xiefu:    { outfit: 'mech',      bangs: 'neat',   eye: 'mystic', eyeCol: '#18b8d0', fx: '#60f0ff', trait: 'mechcore' },
    lubu:     { outfit: 'armor',     bangs: 'spiky',  eye: 'sharp',  eyeCol: '#8a1414', fx: '#ff6840', trait: 'general' },
    yaoguang: { outfit: 'daoist',    bangs: 'soft',   eye: 'mystic', eyeCol: '#5844b8', fx: '#d8c4ff', trait: 'starbrooch' },
    baizhi:   { outfit: 'herb',      bangs: 'soft',   eye: 'gentle', eyeCol: '#1e5a44', fx: '#98f0c0', trait: 'pouch' },
    moyu:     { outfit: 'wuxia',     bangs: 'sideR',  eye: 'sharp',  eyeCol: '#2a3a1c', fx: '#b8e080', trait: 'quiver' },
    aniu:     { outfit: 'wuxia',     bangs: 'spiky',  eye: 'bright', eyeCol: '#2a1a10', fx: '#e8b870', trait: 'towel' },
    sunpo:    { outfit: 'elder',     bangs: 'part',   eye: 'smile',  eyeCol: '#3a2230', fx: '#f0d098', trait: 'shawl' },
    haire:    { outfit: 'sea',       bangs: 'soft',   eye: 'mystic', eyeCol: '#186878', fx: '#78f0e8', trait: 'pearl' },
    mohui:    { outfit: 'mirror',    bangs: 'swept',  eye: 'cool',   eyeCol: '#4a5898', fx: '#c8d8ff', trait: 'splitcloth' },
    tiangu:   { outfit: 'chef',      bangs: 'soft',   eye: 'smile',  eyeCol: '#5a2838', fx: '#ffb8d0', trait: 'bow' },
    hailao:   { outfit: 'pirate',    bangs: 'spiky',  eye: 'sharp',  eyeCol: '#1c3050', fx: '#70c4ff', trait: 'earring' },
    zhongwan: { outfit: 'daoist',    bangs: 'fringe', eye: 'gentle', eyeCol: '#6a4414', fx: '#ffe088', trait: 'bellchest' },
    guqu:     { outfit: 'scholar',   bangs: 'swept',  eye: 'gentle', eyeCol: '#203a7a', fx: '#98dcff', trait: 'piparibbon' },
    hongxiao: { outfit: 'dancer',    bangs: 'fringe', eye: 'bright', eyeCol: '#8a1830', fx: '#ff7090', trait: 'shawl' },
    xiaoqi:   { outfit: 'wuxia',     bangs: 'spiky',  eye: 'bright', eyeCol: '#3a2214', fx: '#ffd060', trait: 'scarf' },
    qiushui:  { outfit: 'sea',       bangs: 'sideL',  eye: 'bright', eyeCol: '#184a68', fx: '#80dcff', trait: 'rope' },
    laohuai:  { outfit: 'elder',     bangs: 'part',   eye: 'smile',  eyeCol: '#382a1a', fx: '#b8e078', trait: 'scarf' },
    curiokid: { outfit: 'kid',       bangs: 'fringe', eye: 'bright', eyeCol: '#3a2414', fx: '#ffe080', trait: 'pouch' },
    huiming:  { outfit: 'monk',      bangs: 'bald',   eye: 'smile',  eyeCol: '#3a2818', fx: '#ffe890', trait: 'beads' },
    xueshou:  { outfit: 'demonchef', bangs: 'swept',  eye: 'sharp',  eyeCol: '#a01824', fx: '#ff4858', trait: 'bloodcollar' },
    shiguang: { outfit: 'time',      bangs: 'soft',   eye: 'mystic', eyeCol: '#a07018', fx: '#ffe490', trait: 'hourglass' },
  };

  // 為既有的 LOOKS / PLAYER_LOOKS / FLIP 標記角色代號，並提供指紋反查
  const FP_MAP = new Map();
  function fpKey(lk) {
    if (!lk) return '';
    return [lk.cloth || '', lk.hair || '', lk.acc || '', lk.accent || '', (lk.style || []).join(',')].join('|');
  }
  function tagLooks() {
    if (typeof LOOKS !== 'undefined') {
      for (const id of Object.getOwnPropertyNames(LOOKS)) {
        const lk = LOOKS[id];
        if (!lk || typeof lk !== 'object') continue;
        if (!lk._cid) {
          try { Object.defineProperty(lk, '_cid', { value: id, configurable: true, writable: true, enumerable: false }); } catch (e) { }
        }
        FP_MAP.set(fpKey(lk), id);
      }
    }
    if (typeof PLAYER_LOOKS !== 'undefined') {
      if (PLAYER_LOOKS.m) {
        try { Object.defineProperty(PLAYER_LOOKS.m, '_cid', { value: 'player', configurable: true, writable: true, enumerable: false }); } catch (e) { }
        FP_MAP.set(fpKey(PLAYER_LOOKS.m), 'player');
      }
      if (PLAYER_LOOKS.f) {
        try { Object.defineProperty(PLAYER_LOOKS.f, '_cid', { value: 'player_f', configurable: true, writable: true, enumerable: false }); } catch (e) { }
        FP_MAP.set(fpKey(PLAYER_LOOKS.f), 'player_f');
      }
    }
    if (typeof FLIP !== 'undefined') {
      for (const id in FLIP) {
        for (const g of ['m', 'f']) {
          const lk = FLIP[id] && FLIP[id][g] && FLIP[id][g].look;
          if (lk) {
            try { Object.defineProperty(lk, '_cid', { value: id, configurable: true, writable: true, enumerable: false }); } catch (e) { }
            FP_MAP.set(fpKey(lk), id);
          }
        }
      }
    }
  }
  tagLooks();

  function charIdOf(look) {
    if (!look) return null;
    if (look._cid) return look._cid;
    const fp = fpKey(look);
    if (FP_MAP.has(fp)) return FP_MAP.get(fp);
    // 性別切換後的少掌櫃偵測
    if (typeof PLAYER_LOOKS !== 'undefined' && PLAYER_LOOKS.f && look.cloth === PLAYER_LOOKS.f.cloth && look.hair === PLAYER_LOOKS.f.hair) return 'player_f';
    if (typeof LOOKS !== 'undefined') {
      for (const id of Object.getOwnPropertyNames(LOOKS)) {
        if (LOOKS[id] === look) return id;
      }
    }
    return null;
  }
  function specOf(look, explicitId) {
    // v101：外觀上自己帶了 fig（評審、各種客人），就照它畫
    if (look && look.fig) return Object.assign({ id: 'guest', outfit: 'innkeeper', bangs: 'neat', eye: 'bright', eyeCol: '#241c20', fx: '#ffe088', trait: null }, look.fig);
    const id = explicitId || charIdOf(look);
    if (id && CHAR_SPEC[id]) return { id, ...CHAR_SPEC[id] };
    // 路人／客人：依髮型與布色自動挑出合適的經典剪裁與眼神，一樣細緻有質感！
    const st = (look && look.style) || [];
    const outfit = st.includes('scholarcap') ? 'scholar'
      : st.includes('bald') ? 'monk'
      : st.includes('beard') ? 'elder'
      : st.includes('hat') ? 'wuxia'
      : st.includes('flower') || st.includes('bun') ? 'innkeeper'
      : 'innkeeper';
    return { id: id || 'guest', outfit, bangs: st.includes('bald') ? 'bald' : 'neat', eye: 'bright', eyeCol: '#241c20', fx: '#ffe088', trait: null };
  }

  // ---------- 3. 擴充版經典像素調色盤（4 階布紋、3 階髮絲、眼神色、白襯領、金飾高光）----------
  const origCharPalette = charPalette;
  charPalette = function (look, explicitId) {
    const sp = specOf(look, explicitId);
    const base = origCharPalette(look);
    const hair = look.hair || '#2b2230';
    const cloth = look.cloth || '#6a6a6a';
    const clothS = look.clothS || CH43.tone(cloth, -0.26);
    const accent = look.accent || '#c8a050';
    const acc = look.acc || CH43.tone(hair, 0.30);
    const skin = look.skin || '#f6d3b3';
    const pants = look.pants || '#3a2a20';
    return Object.assign(base, {
      // 髮絲 3 階（H 暖亮光、h 本色、Z 深髮絲影）
      H: CH43.tone(hair, 0.34),
      Z: CH43.tone(hair, -0.26),
      // 皮膚 2 階＋腮紅微調
      S: CH43.tone(skin, -0.14),
      m: CH43.mix(skin, '#ea7878', 0.42),
      // 眼神（e 深瞳、E 角色專屬虹膜亮色、y 眼神小反光點）
      e: CH43.tone(sp.eyeCol || '#1a1010', -0.28),
      E: sp.eyeCol || '#2a2230',
      y: CH43.mix('#ffffff', sp.eyeCol || '#e8f0ff', 0.20),
      // 衣料 4 階（L 亮摺、c 主色、C 中暗、K 深褶）
      L: CH43.tone(cloth, 0.24),
      C: clothS,
      K: CH43.tone(clothS, -0.26),
      // 內襯白領／圍裙／絲紗（w 溫白、W 陰影白）
      w: '#f6f0e4',
      W: '#d4cab8',
      // 裝飾金邊／腰帶／玉飾（b 本色、B 高光、D 深金影）
      b: accent,
      B: CH43.tone(accent, 0.36),
      D: CH43.tone(accent, -0.28),
      // 配件高光（a 本色、A 暗、g 亮點）
      g: CH43.tone(acc, 0.38),
      // 褲與靴（p 本色、P 暗影、f 鞋底、F 鞋亮點）
      P: CH43.tone(pants, -0.25),
      F: CH43.tone(pants, 0.18),
      // 靈氣／金屬銀（v 精鋼亮銀、V 精鋼暗銀、r 緋紅點綴）
      v: '#e8eff6',
      V: '#8e9cac',
      r: '#d83a36',
      // 精準柔化描邊（隨鄰色深調，清晰不糊）
      q: CH43.tone(hair, -0.52),
      k: CH43.tone(clothS, -0.48),
      d: CH43.tone(skin, -0.48),
      j: CH43.tone(acc, -0.54),
      u: '#2a1a14',
      // v101：配飾用的固定色（G 金、Y 暗金、n 葉綠、N 深綠、t 木頭、T 深木頭）
      G: '#f2c84a', Y: '#b8862a', n: '#6ab04a', N: '#3e7a30', t: '#9a6a3a', T: '#5e3c1e',
    });
  };

  // ---------- 4. 12×18 精雕角色點陣生成（服飾紋理＋專屬瀏海眼神＋個人招牌配飾＋動態走路！）----------
  const OUTFIT_BODY = {
    // 每套為 row 10..15（共 6 行 × 12 欄，嚴格對齊原版 12×18 身體座標與手的位置！）
    innkeeper: [
      '...owbBwo...',
      '..oLcwccCo..',
      '.osLcbccCso.',
      '..obBbbBbo..',
      '..oLcwccCo..',
      '.ocLcwccCko.',
    ],
    chef: [
      '...owbbwo...',
      '..oLcwccCo..',
      '.osLcbccCso.',
      '..obBwwBbo..',
      '..oCwwWwCo..',
      '.ocCwwWwCko.',
    ],
    demonchef: [
      '...orrcco...',
      '..oLcrKcCo..',
      '.osLcrKcCso.',
      '..oDrBBrDo..',
      '..oLCrKCCo..',
      '.ocCKrrKCko.',
    ],
    wuxia: [
      '...obccbo...',
      '..oLbcccCo..',
      '.osLcbccCso.',
      '..obBbbBbo..',
      '..oLcKccCo..',
      '.ocLbKbCCko.',
    ],
    scholar: [
      '...owwcwo...',
      '..oLcwwcCo..',
      '.osLcwBcCso.',
      '..oCbbbbCo..',
      '..oLcwBcCo..',
      '.ocLcwccCko.',
    ],
    armor: [
      '..oBLccLBo..',
      '..oLBccBLo..',
      '.osCcbccCso.',
      '..oDBbbBDo..',
      '..oLCccCLo..',
      '.ocCKbbKCko.',
    ],
    daoist: [
      '...owwcwo...',
      '..oLcwBcCo..',
      '.osLcwwcCso.',
      '..oDbBbbDo..',
      '..oLcwccCo..',
      '.oCLcwccCKo.',
    ],
    fox: [
      '...owwwwo...',
      '..oLcwccCo..',
      '.osLcbBcCso.',
      '..obBbbBbo..',
      '..oLcwccCo..',
      '.ocLcBccCko.',
    ],
    dancer: [
      '...obwwbo...',
      '..oLcBccCo..',
      '.osLcbBcCso.',
      '..oBbBBbBo..',
      '..oLcbccCo..',
      '.oBLcbccBKo.',
    ],
    smith: [
      '...oDbbDo...',
      '..oLDDDDCo..',
      '.osLDBDDMso.'.replace('M', 'C'),
      '..obBbbBbo..',
      '..oCDDDDCo..',
      '.ocCDDDDCko.',
    ],
    mech: [
      '...obbbbo...',
      '..oLcaaCCo..',
      '.osLcaagCso.',
      '..oDbaabDo..',
      '..oLCccCCo..',
      '.ocDbccbDko.',
    ],
    nature: [
      '...obwwbo...',
      '..oLcbccCo..',
      '.osLcbBcCso.',
      '..oBbwwbBo..',
      '..oLcwccCo..',
      '.ocLcKccCko.',
    ],
    herb: [
      '...owwcwo...',
      '..oLcwccCo..',
      '.osLcwcbCso.',
      '..oCbbBbCo..',
      '..oLcwccCo..',
      '.ocLcwccCko.',
    ],
    monk: [
      '...osbbso...',
      '..oLbBBbCo..',
      '.osLbccCCso.',
      '..oCbbbbCo..',
      '..oLccCCCo..',
      '.ocLccCCCko.',
    ],
    elder: [
      '...owwwwo...',
      '..oLCwwCCo..',
      '.osLCwBcCso.',
      '..oCbbbbCo..',
      '..oLCccCCo..',
      '.ocLCccCCko.',
    ],
    official: [
      '...owbbwo...',
      '..oLcBBcCo..',
      '.osLcBBcCso.',
      '..oDBBBbDo..',
      '..oLcbccCo..',
      '.ocLcbccCko.',
    ],
    pirate: [
      '...oswwso...',
      '..oLcwwcCo..',
      '.osLBwwBso..'.slice(0, 12).replace('..', '.'),
      '..obBbbBbo..',
      '..oLcwccCo..',
      '.ocLcKccCko.',
    ],
    desert: [
      '...obwwbo...',
      '..oLBccBCo..',
      '.osLcbBcCso.',
      '..oBbBBbBo..',
      '..oLcbccCo..',
      '.ocLBccBCko.',
    ],
    constable: [
      '...obccbo...',
      '..oLbccBCo..',
      '.osLcbccCso.',
      '..obBbbBbo..',
      '..oLcbccCo..',
      '.ocLbccBCko.',
    ],
    mirror: [
      '...owbbco...',
      '..owWbbCCo..',
      '.oswWbBCKso.',
      '..obBbbBbo..',
      '..owWbcCCo..',
      '.owwWbcCCko.',
    ],
    sea: [
      '...oabbbo...',
      '..oLcaacCo..',
      '.osLcaBcCso.',
      '..oCbbbbCo..',
      '..oLcaacCo..',
      '.ocLcaacCko.',
    ],
    time: [
      '...owBBwo...',
      '..oLcBBcCo..',
      '.osLcwBcCso.',
      '..oBbBBbBo..',
      '..oLcwccCo..',
      '.oWLcwccWKo.',
    ],
    kid: [
      '...owbbwo...',
      '..oLcbccCo..',
      '.osLcbBcCso.',
      '..obBbbBbo..',
      '..oLcwccCo..',
      '.ocLcbccCko.',
    ],
  };
  // 確保每行正好 12 字元
  OUTFIT_BODY.pirate[2] = '.osLBwwBCso.';
  // v101：讓後來的檔案加新的衣服剪裁（OUTFIT，每套 6 行 × 12 字）和配飾（TRAIT[名稱] = function (g, walk, put)）
  globalThis.Char43 = { OUTFIT: OUTFIT_BODY, TRAIT: {} };

  // 輔助寫入字元陣列
  function put(g, x, y, ch) {
    if (y >= 0 && y < g.length && x >= 0 && x < 12 && ch !== '.') g[y][x] = ch;
  }

  // 角色專屬瀏海雕琢（row 3..6）
  function applyBangs(g, bangs) {
    if (bangs === 'bald') return;
    // 先給頭頂與髮側增加 3 階立體層次（H 暖亮光、Z 暗髮縷）
    put(g, 3, 4, 'H'); put(g, 4, 4, 'H'); put(g, 7, 4, 'H');
    put(g, 8, 5, 'Z'); put(g, 9, 5, 'Z');
    switch (bangs) {
      case 'sideR':
        put(g, 3, 6, 'h'); put(g, 4, 6, 'h'); put(g, 5, 6, 'h'); put(g, 8, 6, 's'); put(g, 9, 6, 'Z');
        break;
      case 'sideL':
        put(g, 2, 6, 'Z'); put(g, 3, 6, 's'); put(g, 6, 6, 'h'); put(g, 7, 6, 'h'); put(g, 8, 6, 'h');
        break;
      case 'part':
        put(g, 3, 6, 'h'); put(g, 4, 6, 's'); put(g, 7, 6, 's'); put(g, 8, 6, 'h');
        put(g, 5, 5, 'H'); put(g, 6, 5, 'Z');
        break;
      case 'spiky':
        put(g, 3, 5, 'H'); put(g, 5, 5, 'H'); put(g, 7, 5, 'H');
        put(g, 3, 6, 'h'); put(g, 5, 6, 'h'); put(g, 7, 6, 's'); put(g, 8, 6, 'h');
        break;
      case 'swept':
        put(g, 2, 6, 'h'); put(g, 3, 6, 'h'); put(g, 4, 6, 'H'); put(g, 7, 6, 's'); put(g, 8, 6, 'h'); put(g, 9, 6, 'Z');
        break;
      case 'soft':
        put(g, 3, 6, 'h'); put(g, 4, 6, 's'); put(g, 5, 6, 'h'); put(g, 7, 6, 's'); put(g, 8, 6, 'h');
        break;
      case 'fringe':
        put(g, 3, 6, 'h'); put(g, 4, 6, 'H'); put(g, 5, 6, 's'); put(g, 6, 6, 's'); put(g, 7, 6, 'h'); put(g, 8, 6, 'h');
        break;
      default: // neat
        put(g, 3, 6, 'h'); put(g, 8, 6, 'Z');
        break;
    }
  }

  // 角色專屬臉龐與眼神神韻（row 7..9）
  function applyFace(g, eyeStyle) {
    // 臉頰微立體膚色陰影（下巴兩側 S，溫潤有立體感）
    put(g, 3, 9, 'S'); put(g, 8, 9, 'S');
    switch (eyeStyle) {
      case 'sharp':
        // 銳利英氣眼（上深瞳 e、下虹膜 E，不加濃腮紅）
        put(g, 4, 7, 'e'); put(g, 4, 8, 'E');
        put(g, 7, 7, 'e'); put(g, 7, 8, 'E');
        put(g, 3, 8, 's'); put(g, 8, 8, 's');
        break;
      case 'cool':
        // 清冷孤高眼（冰藍／銀灰虹膜）
        put(g, 4, 7, 'e'); put(g, 4, 8, 'E');
        put(g, 7, 7, 'e'); put(g, 7, 8, 'E');
        put(g, 3, 8, 'S'); put(g, 8, 8, 'S');
        break;
      case 'smile':
        // 和藹彎彎笑眼（溫潤親切）
        put(g, 4, 7, 's'); put(g, 4, 8, 'e');
        put(g, 7, 7, 's'); put(g, 7, 8, 'e');
        put(g, 3, 8, 'm'); put(g, 8, 8, 'm');
        break;
      case 'gentle':
        // 溫柔清秀眼
        put(g, 4, 7, 'E'); put(g, 4, 8, 'e');
        put(g, 7, 7, 'E'); put(g, 7, 8, 'e');
        put(g, 3, 8, 'm'); put(g, 8, 8, 'm');
        break;
      case 'mystic':
        // 靈動異彩眼（狐仙／星仙／道士／守燈人／拾光）
        put(g, 4, 7, 'E'); put(g, 4, 8, 'e');
        put(g, 7, 7, 'E'); put(g, 7, 8, 'e');
        put(g, 3, 8, 'm'); put(g, 8, 8, 'm');
        break;
      default: // bright
        put(g, 4, 7, 'e'); put(g, 4, 8, 'E');
        put(g, 7, 7, 'e'); put(g, 7, 8, 'E');
        put(g, 3, 8, 'm'); put(g, 8, 8, 'm');
        break;
    }
  }

  // 角色專屬招牌小配飾（在 12×18 像素內點出靈魂，大輪廓清晰不雜亂！）
  function applyTrait(g, trait, walk) {
    const sw = walk ? 1 : 0;
    switch (trait) {
      case 'foxtail':
        // 胡九娘：右側探出一撮蓬鬆雪白大狐尾！（走路還會輕輕晃動！）
        put(g, 10, 14 - sw, 'a'); put(g, 11, 13 - sw, 'w'); put(g, 11, 14 - sw, 'a'); put(g, 10, 15 - sw, 'g');
        put(g, 2, 1, 'g'); put(g, 9, 1, 'g'); // 狐耳內側粉白毛
        break;
      case 'backsword':
        // 劍無歸：左肩後露出一截冷冽古劍柄＋白玉劍穗！
        put(g, 10, 8, 'v'); put(g, 11, 7, 'B'); put(g, 10, 9, 'b'); put(g, 11, 9 + sw, 'w');
        break;
      case 'swordhilt':
        // 蘇嵐：腰側佩著青嵐劍柄
        put(g, 1, 13, 'B'); put(g, 1, 14, 'v');
        break;
      case 'general':
        // 呂布：頭頂雙道霸氣飛揚紅金雉雞翎＋胸甲金扣！
        put(g, 2, 0 + sw, 'a'); put(g, 3, 1, 'a'); put(g, 9, 0 + (1 - sw), 'a'); put(g, 8, 1, 'a');
        put(g, 5, 1, 'B'); put(g, 6, 1, 'B');
        break;
      case 'taiji':
        // 玄塵：胸口太極道紋＋腰側黃紙道符
        put(g, 5, 11, 'B'); put(g, 6, 11, 'w');
        put(g, 9, 14, 'B'); put(g, 9, 15, 'r');
        break;
      case 'beads':
        // 慧明禪師：胸前成串大木佛珠＋光頭戒疤
        put(g, 4, 10, 'B'); put(g, 5, 11, 'b'); put(g, 6, 11, 'B'); put(g, 7, 10, 'b');
        put(g, 5, 4, 'S'); put(g, 6, 4, 'S');
        break;
      case 'mechcore':
        // 謝夫：胸口發亮青色偃甲靈核＋銅鉚釘
        put(g, 5, 11, 'g'); put(g, 6, 11, 'a'); put(g, 5, 12, 'a'); put(g, 6, 12, 'g');
        break;
      case 'starbrooch':
        // 瑤光：星環流光＋胸口星辰胸針
        put(g, 5, 11, 'B'); put(g, 6, 12, 'g'); put(g, 2, 14 + sw, 'g');
        break;
      case 'hourglass':
        // 拾光：頭頂時砂光點＋胸前發亮沙漏印記
        put(g, 5, 11, 'B'); put(g, 6, 11, 'w'); put(g, 5, 12, 'w'); put(g, 6, 12, 'B');
        break;
      case 'splitcloth':
        // 莫回：腰際半碎銀鏡扣
        put(g, 5, 13, 'v'); put(g, 6, 13, 'V');
        break;
      case 'shawl':
        // 柳如煙／紅綃／孫婆婆：肩側飄逸絲巾披帛
        put(g, 1, 13 + sw, 'b'); put(g, 10, 13 + (1 - sw), 'b');
        break;
      case 'bells':
        // 金鈴：雙馬尾金鈴亮光＋廚袍紅結
        put(g, 1, 4, 'g'); put(g, 10, 4, 'g'); put(g, 5, 13, 'b'); put(g, 6, 13, 'B');
        break;
      case 'bloodcollar':
        // 血手廚魔：暗紅魔教高領＋胸前血紋
        put(g, 4, 10, 'r'); put(g, 7, 10, 'r'); put(g, 5, 11, 'r');
        break;
      case 'quiver':
        // 墨羽：背上探出的白羽箭囊
        put(g, 10, 8, 'w'); put(g, 11, 7, 'w'); put(g, 10, 9, 'b');
        break;
      case 'pearl':
        // 海若：胸口發光深海明珠
        put(g, 5, 11, 'g'); put(g, 6, 11, 'a');
        break;
      case 'earring':
        // 海老大：金耳環＋船長扣
        put(g, 1, 8, 'B'); put(g, 5, 11, 'B');
        break;
      case 'coin':
        // 少掌櫃：腰際招財金銅錢扣＋領口小巾
        put(g, 5, 13, 'B'); put(g, 6, 13, 'b');
        break;
      case 'ribbon':
        // 女少掌櫃：髮側小花結＋腰際絲帶
        put(g, 9, 4, 'B'); put(g, 9, 5, 'b');
        break;
      case 'pendant':
        // 白墨：腰間垂掛青玉佩
        put(g, 8, 14, 'v'); put(g, 8, 15, 'b');
        break;
      case 'bellchest':
        // 鍾晚：胸口金鐘墜飾
        put(g, 5, 11, 'B'); put(g, 6, 11, 'B'); put(g, 5, 12, 'b');
        break;
      case 'piparibbon':
        // 顧曲：額際抹額金光＋肩側流雲飄帶
        put(g, 5, 5, 'B'); put(g, 6, 5, 'B'); put(g, 10, 13 + sw, 'a');
        break;
      case 'towel':
        // 阿牛：肩上搭著擦汗白毛巾
        put(g, 8, 10, 'w'); put(g, 9, 11, 'w'); put(g, 9, 12, 'W');
        break;
      case 'pouch':
        // 白芷／奇珍童：腰間藥囊／百寶袋
        put(g, 8, 14, 'B'); put(g, 9, 14, 'b');
        break;
      case 'rivets':
        // 姜鐵兒：護目鏡反光＋腰間鐵匠鐵環
        put(g, 3, 5, 'g'); put(g, 7, 5, 'g'); put(g, 8, 13, 'v');
        break;
      case 'badge':
        // 沈硯／評審：胸口銀金官章
        put(g, 5, 11, 'B'); put(g, 6, 11, 'v');
        break;
      case 'scarf':
        // 阿蓮／陸小七／長輩：頸間溫馨布巾
        put(g, 4, 10, 'b'); put(g, 5, 10, 'B'); put(g, 6, 10, 'b'); put(g, 7, 10, 'b');
        break;
      case 'bow':
        // 甜姑：圍裙粉紅蝴蝶結
        put(g, 5, 13, 'B'); put(g, 6, 13, 'b');
        break;
      case 'leaf':
        // 青苗：雙髻小花點綴
        put(g, 1, 2, 'b'); put(g, 10, 2, 'b');
        break;
      case 'pauldron':
        // 鐵山：厚實肩帶銅扣
        put(g, 3, 10, 'B'); put(g, 8, 10, 'B');
        break;
      case 'gem':
        // 艾山：纏頭巾寶石高光
        put(g, 5, 4, 'B'); put(g, 6, 4, 'r');
        break;
      case 'rope':
        // 秋水：漁家麻繩腰結
        put(g, 4, 13, 'B'); put(g, 7, 13, 'B');
        break;
      default: {
        // v101：後來的檔案用 Char43.TRAIT 登記的配飾
        const f = Char43.TRAIT[trait];
        if (f) f(g, walk, put);
      }
    }
  }

  // 覆寫 buildCharGrid：保留 12×18 原生尺寸與外輪廓規則，但全面升級為多階質感＋專屬細節＋活潑走路動態！
  const origBuildCharGrid = buildCharGrid;
  buildCharGrid = function (look, walk, explicitId) {
    const sp = specOf(look, explicitId);
    const g = CHAR_BASE.map(r => r.split(''));

    // 1. 套用專屬服飾剪裁與多階布褶紋理（row 10..15）
    const bodyRows = OUTFIT_BODY[sp.outfit] || OUTFIT_BODY.innkeeper;
    for (let i = 0; i < 6; i++) g[10 + i] = bodyRows[i].split('');

    // 2. 套用立體褲腳與靴子（待機 vs 左右交替動態跨步行走！）
    if (walk === 2) {
      // 跨步第二拍：右腳邁前、左腳抬起，右手前擺、左手微後收
      g[16] = '.oopo..oPpo.'.split('');
      g[17] = '..oo...oFfo.'.split('');
      put(g, 10, 11, 'o'); put(g, 9, 11, 's'); put(g, 9, 12, 'C');
      put(g, 2, 12, 'C'); put(g, 2, 13, 's');
      put(g, 10, 15, '.'); put(g, 1, 15, 'o');
    } else if (walk) {
      // 跨步第一拍：左腳邁前、右腳抬起，左手前擺、右手微後收
      g[16] = '..oPpo.opoo.'.split('');
      g[17] = '..oFfo..oo..'.split('');
      put(g, 1, 11, 'o'); put(g, 2, 11, 's'); put(g, 2, 12, 'C');
      put(g, 9, 12, 'C'); put(g, 9, 13, 's');
      put(g, 1, 15, '.'); put(g, 10, 15, 'o');
    } else {
      g[16] = '..oPpo.oPpo.'.split('');
      g[17] = '..oFfo.oFfo.'.split('');
    }

    // 3. 套用角色專屬瀏海與臉龐眼神
    applyBangs(g, sp.bangs);
    applyFace(g, sp.eye);

    // 4. 套用原版所有 HAIR_STYLES 髮型／帽飾（完整相容全部 27 種髮型與配件！）
    const styles = (look && look.style) || ['short'];
    for (const s of styles) {
      const patches = HAIR_STYLES[s] || [];
      for (const [row, col, str] of patches) {
        for (let i = 0; i < str.length; i++) {
          const ch = str[i], x = col + i;
          if (x < 0 || x > 11 || ch === '.') continue;
          g[row][x] = ch === 'x' ? '.' : ch;
        }
      }
    }

    // 4b. 為長髮／馬尾／斗笠／官帽補上細緻 1px 高光紋理（保留原造型但更有立體感！）
    if (styles.includes('hat')) { put(g, 4, 3, 'g'); put(g, 5, 3, 'g'); put(g, 3, 4, 'g'); put(g, 3, 5, 'b'); put(g, 8, 5, 'b'); }
    if (styles.includes('scholarcap')) { put(g, 4, 1, 'g'); put(g, 5, 1, 'g'); }
    if (styles.includes('toque')) { put(g, 4, 1, 'g'); put(g, 5, 2, 'g'); }
    if (styles.includes('bandana') || styles.includes('kerchief')) { put(g, 4, 3, 'g'); put(g, 5, 3, 'g'); }
    if (styles.includes('ponytail') && walk) { put(g, 11, 7, 'h'); put(g, 11, 8, 'o'); }
    if (styles.includes('long') && !styles.includes('split')) {
      put(g, 1, 8, 'H'); put(g, 10, 8, 'Z'); put(g, 1, 11, 'Z'); put(g, 10, 11, 'Z');
    }
    if (styles.includes('eyepatch')) { put(g, 6, 7, 'o'); put(g, 7, 7, 'o'); put(g, 8, 7, 'o'); }

    // 5. 套用每位角色專屬招牌配飾（狐尾、背劍、雉雞翎、道符、佛珠、偃甲核心……）
    applyTrait(g, sp.trait, walk);

    // 6. 依鄰近色柔化描邊（精準延伸至新增的 L/K/Z/B/D/w/W/g/v/V/r/E/P/F 色票！）
    const H = g.length, W = g[0].length, at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? '.' : g[y][x]);
    const out = g.map(r => r.slice());
    for (let y = 0; y < H - 2; y++) for (let x = 0; x < W; x++) {
      if (g[y][x] !== 'o') continue;
      const nb = [at(x, y + 1), at(x - 1, y), at(x + 1, y), at(x, y - 1)].filter(c => c !== 'o' && c !== '.');
      if (!nb.length) continue;
      const c = nb[0];
      out[y][x] = 'hHZ'.includes(c) ? 'q'
        : 'cCLKbBDwWr'.includes(c) ? 'k'
        : 'sSmeEy'.includes(c) ? 'd'
        : 'aAgvV'.includes(c) ? 'j'
        : 'o';
    }
    return out.map(r => r.join(''));
  };

  // 重新掛上 getCharSprite（清快取＋以帶角色 ID 的快取鍵渲染 12×18 經典像素圖）
  const origGetCharSprite = getCharSprite;
  getCharSprite = function (look, explicitId) {
    if (!look) return origGetCharSprite(look);
    const cid = explicitId || charIdOf(look) || '';
    const key = 'ch43:' + cid + ':' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    const pal = charPalette(look, cid || undefined);
    const spr = {
      idle: PX.fromRows(buildCharGrid(look, false, cid || undefined), pal),
      walk: PX.fromRows(buildCharGrid(look, 1, cid || undefined), pal),
      walk2: PX.fromRows(buildCharGrid(look, 2, cid || undefined), pal),
    };
    PX.cache.set(key, spr);
    return spr;
  };

  // ---------- 5. 強化夜晚日常動作（v32anim.js / Life32：無縫承接新服飾與立體袖臂！）----------
  if (typeof Life32 !== 'undefined') {
    // 升級 Life32.spr：保留全部新角色服飾與細節，支援乾淨閉眼與移除垂手讓動作手臂自然接上！
    Life32.spr = function (look, hide, shut, explicitId) {
      const cid = explicitId || charIdOf(look) || '';
      const key = 'l32_43:' + cid + ':' + (hide || '') + ':' + (shut ? '1' : '0') + ':' + JSON.stringify(look);
      if (PX.cache.has(key)) return PX.cache.get(key);
      const rows = buildCharGrid(look, false, cid || undefined).map(r => r.split(''));
      const drop = (c, o) => {
        if (rows[12][c] === 's' || rows[12][c] === 'S') {
          rows[12][c] = 'k';
          if (rows[12][o] === 'd' || rows[12][o] === 'o') rows[12][o] = '.';
          if (rows[11][c] === 'd' || rows[11][c] === 'o') rows[11][c] = 'k';
        }
      };
      if (hide && hide.includes('L')) drop(2, 1);
      if (hide && hide.includes('R')) drop(9, 10);
      if (shut) {
        const isEye = ch => ch === 'e' || ch === 'E' || ch === 'y', cells = [];
        for (const r of [7, 8]) for (const c of [4, 7]) if (isEye(rows[r][c])) cells.push([r, c]);
        if (cells.some(x => x[1] === 4) && cells.some(x => x[1] === 7)) {
          for (const [r, c] of cells) rows[r][c] = 's';
          rows[8][4] = 'd'; rows[8][7] = 'd';
        }
      }
      const c = PX.fromRows(rows.map(r => r.join('')), charPalette(look, cid || undefined));
      PX.cache.set(key, c);
      return c;
    };

    // 升級 Life32.drawAct：嚴格整數對齊＋防頭身分離＋精準腕口立體袖臂！
    const origDrawAct = Life32.drawAct;
    if (origDrawAct) {
      Life32.drawAct = function (g, e, t) {
        const A = e && e.act && Life32.ACTS[e.act];
        if (!A) return false;
        const R = Math.round;
        const k = (((t || 0) % A.P) + A.P) % A.P / A.P;
        const p = Object.assign({ x: 0, y: 0, lx: 0, ly: 0, hx: 0, hy: 0, st: 0, flip: false, shut: false, hide: '' }, A.body ? A.body.call(A, k, t) : null);
        // 必須先取整並防呆，避免浮點數造成像素模糊或頭身分離
        for (const f of ['x', 'y', 'lx', 'ly', 'hx', 'hy', 'st']) p[f] = R(p[f]) || 0;
        if (p.hx < -1) p.hx = -1; else if (p.hx > 1) p.hx = 1;
        if (p.hy < 0) p.hy = 0; else if (p.hy > 1) p.hy = 1;
        if (p.ly < 0) p.ly = 0;
        const ex = R(e.x), ey = R(e.y), cx = ex + p.x, fy = ey + p.y, ux = cx + p.lx, uy = fy + p.ly, hx = ux + p.hx, hy = uy + p.hy;
        const look = e.look, cloth = look.cloth || '#6a6a6a';
        const sleeveBase = look.clothS || CH43.tone(cloth, -0.26);
        const sleeveOut = CH43.tone(sleeveBase, -0.48);
        const cuffCol = look.accent || CH43.tone(cloth, 0.24);
        const putP = (ox, oy) => (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(ox + R(a), oy + R(b), w, h); };
        const d = {
          g, e, t, k, p, look, cx, fy,
          skin: look.skin || '#f6d3b3', cloth, sleeve: sleeveBase, hair: look.hair || '#2b2230',
          f: putP(cx, fy), u: putP(ux, uy), h: putP(hx, hy),
          al(v) { g.globalAlpha = Math.max(0, Math.min(1, v)); },
          ln(c, a0, b0, a1, b1, base) {
            const P = base === 'f' ? d.f : d.u;
            a0 = R(a0); b0 = R(b0); a1 = R(a1); b1 = R(b1);
            const dx = Math.abs(a1 - a0), sx = a0 < a1 ? 1 : -1, dy = -Math.abs(b1 - b0), sy = b0 < b1 ? 1 : -1;
            let err = dx + dy, n = 0;
            for (;;) { P(c, a0, b0); if ((a0 === a1 && b0 === b1) || n++ > 64) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; a0 += sx; } if (e2 <= dx) { err += dx; b0 += sy; } }
          },
          ray(c, a, b, deg, l0, l1, base) {
            const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
            d.ln(c, a + cs * l0, b + sn * l0, a + cs * l1, b + sn * l1, base);
          },
          // 升級立體袖臂：深色描邊＋主袖色＋精準落在倒數第二格的腕口飾（不偏出斜線）
          arm(side, a, b, hand) {
            if (typeof armReach === 'function') [a, b] = armReach(side, a, b);
            a = R(a); b = R(b);
            const sx = side === 'L' ? -4 : 3, sy = -7;
            d.ln(sleeveOut, sx, sy + 1, a, b + 1);
            d.ln(cloth, sx, sy, a, b);
            const dist = Math.max(Math.abs(a - sx), Math.abs(b - sy));
            if (dist >= 2) {
              const wx = R(sx + (a - sx) * (dist - 1) / dist), wy = R(sy + (b - sy) * (dist - 1) / dist);
              d.u(cuffCol, wx, wy);
            }
            d.u(hand || d.skin, a, b);
            return [a, b];
          },
        };
        d.spr0 = getCharSprite(look, e.id).idle;
        g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(cx - 4, ey - 1, 8, 2);
        g.save();
        if (p.flip) { g.translate(cx * 2, 0); g.scale(-1, 1); }
        try {
          if (A.back) A.back(d);
          const spr = Life32.spr(look, p.hide, p.shut, e.id), sx = cx - 6, sy = fy - 18;
          if (p.st) { g.drawImage(spr, 0, 16, 6, 2, sx - p.st, sy + 16, 6, 2); g.drawImage(spr, 6, 16, 6, 2, sx + 6 + p.st, sy + 16, 6, 2); }
          else g.drawImage(spr, 0, 16, 12, 2, sx, sy + 16, 12, 2);
          g.drawImage(spr, 0, 10, 12, 6, sx + p.lx, sy + 10 + p.ly, 12, 6);
          g.drawImage(spr, 0, 0, 12, 10, sx + p.lx + p.hx, sy + p.ly + p.hy, 12, 10);
          if (A.front) A.front.call(A, d);
          // 招牌動作柔和靈光點綴（只保留與動作節拍同步的微光，不再亂疊錯位火花）
          const actName = e.act, fx = (specOf(look, e.id).fx) || '#ffe088';
          if (actName === 'ribbon' || actName === 'foxfire' || actName === 'fu') {
            d.al(0.7);
            d.u('#ffffff', Math.round(Math.cos(k * Math.PI * 2) * 8), -12 + Math.round(Math.sin(k * Math.PI * 2) * 3));
            d.u(fx, Math.round(Math.cos(k * Math.PI * 2 + 1.8) * 9), -9 + Math.round(Math.sin(k * Math.PI * 2 + 1.8) * 3));
            d.al(1);
          }
        } catch (err) { }
        g.restore();
        if (A.top) { try { A.top.call(A, d); } catch (err) { } g.globalAlpha = 1; }
        return true;
      };
    }

    // 強化戰鬥靈氣與飛射特效（經典像素顆粒＋角色專屬光色！）
    Life32.battleFx = function (g, o, x, y, id) {
      if (!o) return;
      const fx = (id && CHAR_SPEC[id] && CHAR_SPEC[id].fx) || '#b8d8ff';
      if (o.glow) {
        g.save(); g.globalAlpha = 0.65 * o.glow; g.fillStyle = fx;
        g.fillRect(x + 2, y + 8, 20, 2); g.fillRect(x, y + 18, 24, 2); g.fillRect(x + 2, y + 28, 20, 2);
        g.fillStyle = '#ffffff';
        g.fillRect(x + 4, y - 2 - Math.round(o.glow * 5), 2, 2);
        g.fillRect(x + 18, y - 4 - Math.round(o.glow * 4), 2, 2);
        g.fillRect(x + 11, y - 6 - Math.round(o.glow * 3), 2, 2);
        g.restore();
      }
      if (o.shot != null && o.shot > 0.2) {
        const p = (o.shot - 0.2) / 0.8, sx = x + 22 + Math.round(p * 150), sy = y + 16;
        g.fillStyle = o.many ? '#ffffff' : fx;
        if (o.many) {
          g.fillRect(sx, sy - 4, 4, 2); g.fillRect(sx - 6, sy, 4, 2); g.fillRect(sx - 2, sy + 4, 4, 2);
          g.fillStyle = fx; g.fillRect(sx - 3, sy - 4, 2, 2); g.fillRect(sx - 9, sy, 2, 2);
        } else {
          g.fillRect(sx - 10, sy, 11, 2); g.fillStyle = '#ffffff'; g.fillRect(sx, sy - 1, 2, 4);
        }
      }
      if (o.shake && typeof Explore !== 'undefined') Explore.shake = Math.max(Explore.shake || 0, 0.2);
    };
  }

  // ---------- 6. 強化戰鬥動作系統（v39pose.js / Pose39：前搖蓄勢＋跨步出手＋立體兵器＋角色專屬招式光軌！）----------
  if (typeof Pose39 !== 'undefined' && typeof P39I !== 'undefined') {
    // 升級 Pose39.body：支持三種戰鬥體態（idle / wind 蓄勢微伏 / act 跨步前衝），並完整承接細緻新服裝！
    Pose39.body = function (look, ph, explicitId) {
      const cid = explicitId || charIdOf(look) || '';
      const mode = ph || 'act';
      const key = 'p39_43:' + cid + ':' + mode + ':' + JSON.stringify(look);
      if (PX.cache.has(key)) return PX.cache.get(key);
      const baseRows = buildCharGrid(look, false, cid || undefined).map(r => r.split(''));
      // 隱藏靜態垂手（改由 Pose39 動態手臂繪製）
      const fix = (c, o) => {
        if (baseRows[12][c] === 's' || baseRows[12][c] === 'S') {
          baseRows[12][c] = 'k';
          if (baseRows[12][o] === 'd' || baseRows[12][o] === 'o') baseRows[12][o] = '.';
          if (baseRows[11][c] === 'd' || baseRows[11][c] === 'o') baseRows[11][c] = 'k';
        }
      };
      fix(2, 1); fix(9, 10);

      // 依戰鬥階段做出真實的身體動態張力（不破壞像素顆粒！）
      let rows = baseRows;
      if (mode === 'wind') {
        // 蓄勢：頭與上身微伏後收（左移 1px 並下壓 1px），雙腳穩紮馬步！
        rows = Array.from({ length: 18 }, () => Array(12).fill('.'));
        for (let y = 0; y < 15; y++) for (let x = 0; x < 12; x++) {
          const ny = Math.min(15, y + 1), nx = Math.max(0, x - (y < 13 ? 1 : 0));
          if (baseRows[y][x] !== '.') rows[ny][nx] = baseRows[y][x];
        }
        rows[16] = '.oPpo..oPpo.'.split('');
        rows[17] = '.oFfo..oFfo.'.split('');
      } else if (mode === 'act') {
        // 出手：上身前傾壓進（右移 1px），前腳踏出、後腳蹬直的帥氣弓步！
        rows = Array.from({ length: 18 }, () => Array(12).fill('.'));
        for (let y = 0; y < 16; y++) for (let x = 0; x < 12; x++) {
          const nx = Math.min(11, x + (y < 14 ? 1 : 0));
          if (baseRows[y][x] !== '.') rows[y][nx] = baseRows[y][x];
        }
        rows[16] = '.oPpo...oPpo'.split('');
        rows[17] = '.oFfo...oFfo'.split('');
      } else if (mode === 'hurt') {
        // 受創：上身後仰 1px
        rows = Array.from({ length: 18 }, () => Array(12).fill('.'));
        for (let y = 0; y < 16; y++) for (let x = 0; x < 12; x++) {
          const nx = Math.max(0, x - (y < 12 ? 1 : 0));
          if (baseRows[y][x] !== '.') rows[y][nx] = baseRows[y][x];
        }
        rows[16] = baseRows[16];
        rows[17] = baseRows[17];
      }

      const c = PX.fromRows(rows.map(r => r.join('')), charPalette(look, cid || undefined));
      PX.cache.set(key, c);
      return c;
    };

    // 升級 P39I 兵器細節（更多層次、金銀高光、紅纓、符火、星芒！）
    const origBlade = P39I.blade;
    P39I.blade = function (d, h, deg, len, broad, col) {
      const C = d.C;
      d.ray(C.woodD, h.x, h.y, deg + 180, 1, 2);          // 劍柄＋劍首
      const pom = d.at(h.x, h.y, deg + 180, 2); d.px(d.accent, pom.x, pom.y);
      d.ray(d.accent, h.x, h.y, deg, 1, 1);               // 護手金飾
      const g1 = d.at(h.x, h.y, deg + 90, 1), g2 = d.at(h.x, h.y, deg - 90, 1);
      d.px(d.accent, g1.x, g1.y); d.px(d.accent, g2.x, g2.y);
      if (broad) d.ray(C.steelD, h.x + Math.cos((deg + 90) * Math.PI / 180), h.y + Math.sin((deg + 90) * Math.PI / 180), deg, 2, len);
      d.ray(col || C.steel, h.x, h.y, deg, 2, len);
      // 刃面中脊亮光＋劍尖雪芒
      const mid = d.at(h.x, h.y, deg, Math.max(3, Math.round(len * 0.6))); d.px(C.white, mid.x, mid.y);
      const t = d.at(h.x, h.y, deg, len); d.px(C.white, t.x, t.y);
      return t;
    };

    P39I.hammerHead = function (d, t, deg) {
      const C = d.C;
      d.px('#22242c', t.x - 2, t.y - 1, 5, 3);
      d.px(C.iron, t.x - 1, t.y - 1, 3, 3);
      d.px(C.ironL, t.x - 1, t.y - 1, 3, 1);
      d.px(d.accent, t.x, t.y, 1, 1); // 錘心金釘
    };

    P39I.halberdHead = function (d, t, deg) {
      const C = d.C;
      d.ray(C.steel, t.x, t.y, deg, 0, 3);
      const tip = d.at(t.x, t.y, deg, 3); d.px(C.white, tip.x, tip.y);
      const p = d.at(t.x, t.y, deg + 90, 1), q = d.at(t.x, t.y, deg - 90, 2);
      d.px(C.steel, p.x, p.y); d.px(C.white, q.x, q.y);
      const q2 = d.at(q.x, q.y, deg, 1); d.px(C.steelD, q2.x, q2.y);
      d.px(C.red, t.x, t.y + 1); d.px('#ff6040', t.x - 1, t.y + 2); // 飄揚雙紅纓
    };

    P39I.paper = function (d, x, y, glow) {
      d.px('#3a2410', x - 1, y - 1, 1, 3);
      d.px(d.C.paper, x, y - 1, 2, 3);
      d.px(d.C.red, x, y, 1, 2);
      if (glow) d.glow(() => { d.px('#fff4b0', x - 1, y - 2, 4, 5); d.px('#ffffff', x, y - 2); }, 0.35 * glow);
    };

    P39I.orb = function (d, x, y, r, col) {
      const cc = col || d.fxCol || '#a8d8ff';
      d.glow(() => d.px(cc, x - r - 1, y - r - 1, r * 2 + 3, r * 2 + 3), 0.25);
      d.glow(() => d.px(cc, x - r, y - r, r * 2 + 1, r * 2 + 1), 0.50);
      d.px(cc, x, y, 1, 1);
      d.px('#ffffff', x, y, 1, 1);
    };

    // 升級 Pose39.ops：為雙臂加上 2 階布袖與護腕＋前搖聚氣靈點＋角色專屬色系劍氣光軌！
    const origOps = Pose39.ops;
    Pose39.ops = function (id, look, st) {
      const ops = [], C = POSE39.C, R = Math.round;
      const sp = specOf(look, id);
      const cloth = look.cloth || '#6a6a6a', hair = look.hair || '#2b2230';
      const sleeve = look.clothS || CH43.tone(cloth, -0.24);
      const sleeveL = CH43.tone(cloth, 0.18);
      const outline = CH43.tone(sleeve, -0.52);
      const cuff = look.accent || CH43.tone(cloth, 0.30);
      const fxCol = sp.fx || '#ffe080';
      const bxOff = st.ph === 'wind' ? -1 : st.ph === 'act' ? 1 : 0;
      const byOff = st.ph === 'wind' ? 1 : 0;
      let layer = 'f', alpha = 1, add = false;

      const d = {
        id, look, k: st.k, ph: st.ph, fxCol,
        skin: look.skin || '#f6d3b3', sleeve, cloth, outline,
        acc: look.acc || CH43.tone(hair, 0.3), accent: look.accent || '#c8a050', C,
        px(c, x, y, w = 1, h = 1) { ops.push({ l: layer, c, x: R(x + bxOff), y: R(y + byOff), w, h, a: alpha, add }); },
        line(c, x0, y0, x1, y1) {
          x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
          const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
          let err = dx + dy, n = 0;
          for (;;) { d.px(c, x0, y0); if ((x0 === x1 && y0 === y1) || n++ > 80) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
        },
        ray(c, x, y, deg, l0, l1) { const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r); d.line(c, x + cs * l0, y + sn * l0, x + cs * l1, y + sn * l1); },
        at(x, y, deg, l) { const r = deg * Math.PI / 180; return { x: x + Math.cos(r) * l, y: y + Math.sin(r) * l }; },
        back(fn) { const l0 = layer; layer = 'b'; try { fn(); } finally { layer = l0; } },
        glow(fn, a = 0.6) { const a0 = alpha, g0 = add; alpha = a; add = true; try { fn(); } finally { alpha = a0; add = g0; } },
        fade(fn, a) { const a0 = alpha; alpha = a; try { fn(); } finally { alpha = a0; } },
        // 立體 2 階袖臂＋腕飾＋深描邊（限制最大臂長 4.2 格，維持Ｑ版自然比例）
        armTo(side, x, y, hide, hand) {
          const sx = side === 'L' ? 3 : 8, sy = 11, MAX = 4.2;
          let dx0 = x - sx, dy0 = y - sy;
          const L0 = Math.hypot(dx0, dy0);
          if (L0 > MAX) { x = sx + dx0 / L0 * MAX; y = sy + dy0 / L0 * MAX; }
          x = R(x); y = R(y);
          const dx = x - sx, dy = y - sy, n = Math.max(1, Math.abs(dx), Math.abs(dy)), pts = [];
          for (let i = 0; i < n; i++) pts.push([R(sx + dx * i / n), R(sy + dy * i / n)]);
          for (const [a, b] of pts) { d.px(outline, a, b + 1); d.px(outline, a + (dx >= 0 ? 1 : -1), b); }
          if (!hide) d.px(outline, x, y + 1);
          for (let i = 0; i < pts.length; i++) {
            const [a, b] = pts[i];
            d.px(i === pts.length - 1 ? cuff : (i === 0 ? sleeveL : sleeve), a, b);
          }
          if (!hide) d.px(hand || d.skin, x, y);
          return { x, y };
        },
        arm(side, deg, reach, hide, hand) { const sx = side === 'L' ? 3 : 8, p = d.at(sx, 11, deg, reach); return d.armTo(side, p.x, p.y, hide, hand); },
        rest(side) { return side === 'L' ? d.armTo('L', 2, 12) : d.armTo('R', 9, 12); },
        trail(r, deg0, deg1, c, a = 0.58) {
          if (Math.abs(deg1 - deg0) < 4) return;
          const tc = c || fxCol;
          d.glow(() => {
            const n = Math.ceil(Math.abs(deg1 - deg0) / 8);
            for (let i = 0; i <= n; i++) {
              const p = d.at(8, 11, deg0 + (deg1 - deg0) * i / n, r);
              d.px(i > n * 0.65 ? '#ffffff' : tc, p.x, p.y);
            }
          }, a);
        },
      };

      // 蓄勢前搖（wind）：角色腳底微光與周身匯聚專屬色系經典像素靈氣點！
      if (st.ph === 'wind') {
        d.back(() => {
          d.glow(() => {
            const q = st.k || 0.5;
            const spread = 6 - Math.round(q * 2);
            d.px(fxCol, 6 - spread, 12 - Math.round(q * 3));
            d.px(fxCol, 6 + spread, 10 + Math.round(q * 2));
            d.px('#ffffff', 6 - Math.round(spread * 0.7), 6 + Math.round(q * 2));
            d.px(fxCol, 2, 17, 8, 1); // 腳底聚氣微光
          }, 0.45 + 0.25 * (st.k || 0.5));
        });
      }

      const M = POSE39_MOTIONS[st.m] || POSE39_MOTIONS.fist;
      try { M(d, st.k, st.ph); } catch (err) { Pose39.lastErr = st.m + ': ' + err.message; }

      // 刀光劍影與武學招式光弧（依兵器與動作自動補上俐落經典遊戲像素刀光、槍芒、拳勁、靈波！）
      const SLASH_M = { sword: 1, blade: 1, scimitar: 1, cleaver: 1, chop: 1, halberdSweep: 1, swordDance: 1, scimitarSpin: 1, staff: 1, hammer: 1, bigHammer: 1, ladle: 1 };
      const THRUST_M = { halberd: 1, fork: 1, ruler: 1, swordfinger: 1, swordpoint: 1, needle: 1, bow: 1, bowRapid: 1, dart: 1, throwMany: 1 };
      const IMPACT_M = { fist: 1, punchRapid: 1, bigPunch: 1, grabThrow: 1, palm: 1, redPalm: 1, groundPalm: 1, steamPush: 1, wok: 1 };
      const ARC_M = { fan: 1, fanCast: 1, ribbon: 1, dance: 1, brush: 1, splash: 1, qin: 1, bell: 1, bellRing: 1, mirror: 1, orb: 1, orbUp: 1, talisman: 1, talismanUp: 1, waveArms: 1 };

      if (st.ph === 'wind' && (st.k || 0) > 0.55 && (SLASH_M[st.m] || THRUST_M[st.m])) {
        // 蓄勢收刀／舉劍時的「十字寒芒星光」！
        d.glow(() => {
          const gx = 13, gy = 4;
          d.px('#ffffff', gx, gy); d.px(fxCol, gx - 1, gy); d.px(fxCol, gx + 1, gy); d.px(fxCol, gx, gy - 1); d.px(fxCol, gx, gy + 1);
        }, 0.85);
      }

      if (st.ph === 'act' && st.k > 0.05 && st.k < 0.85) {
        // 1. 身後動態衝刺速度線
        d.back(() => {
          d.glow(() => {
            d.px(fxCol, -2, 8, 2, 1);
            d.px('#ffffff', -3, 12, 3, 1);
            d.px(fxCol, -1, 15, 2, 1);
          }, 0.65 * (1 - st.k * 0.6));
        });
        // 2. 前方經典像素「刀光劍影」月牙斬弧／突刺破風／拳氣靈波（隨 st.k 漸進掃過，更流暢！）
        const sweepHead = Math.min(1, st.k / 0.45);
        const sweepTail = Math.max(0, (st.k - 0.35) / 0.5);
        const fade = Math.max(0.2, 1 - st.k * 0.8);
        if (SLASH_M[st.m]) {
          d.glow(() => {
            const rad = (st.m === 'halberdSweep' || st.m === 'bigHammer' || st.m === 'swordDance') ? 9.5 : 7.8;
            for (let i = 0; i <= 14; i++) {
              const u = i / 14;
              if (u > sweepHead || u < sweepTail) continue;
              const ang = (-82 + u * 148) * Math.PI / 180;
              const px = 10 + Math.cos(ang) * rad, py = 10 + Math.sin(ang) * rad;
              const pxIn = 10 + Math.cos(ang) * (rad - 1.4), pyIn = 10 + Math.sin(ang) * (rad - 1.4);
              d.px(u > sweepHead - 0.35 ? '#ffffff' : fxCol, px, py);
              d.px(fxCol, pxIn, pyIn);
            }
          }, 0.85 * fade);
        } else if (THRUST_M[st.m]) {
          const reach = Math.round(6 * sweepHead);
          d.glow(() => {
            d.line('#ffffff', 13, 10, 14 + reach, 10);
            d.line(fxCol, 12, 8, 13 + Math.max(1, reach - 1), 8);
            d.line(fxCol, 12, 12, 13 + Math.max(1, reach - 1), 12);
          }, 0.82 * fade);
        } else if (IMPACT_M[st.m]) {
          const push = Math.round(st.k * 3);
          d.glow(() => {
            for (let i = -3; i <= 3; i++) {
              const ox = 15 + push - Math.round(Math.abs(i) * 0.45);
              d.px(Math.abs(i) <= 1 ? '#ffffff' : fxCol, ox, 10 + i);
              d.px(fxCol, ox - 1, 10 + i);
            }
          }, 0.80 * fade);
        } else if (ARC_M[st.m]) {
          d.glow(() => {
            for (let i = 0; i <= 10; i++) {
              const u = i / 10;
              if (u > sweepHead || u < sweepTail) continue;
              const ang = (-60 + u * 120) * Math.PI / 180;
              d.px(i % 2 ? '#ffffff' : fxCol, 11 + Math.cos(ang) * 7.0, 10 + Math.sin(ang) * 6.0);
            }
          }, 0.75 * fade);
        }
      }
      return ops;
    };

    // 讓 _swing 的兵器殘影也帶上角色專屬光色（而非全員統一純白）
    const origSwing = POSE39_MOTIONS._swing;
    if (origSwing) {
      POSE39_MOTIONS._swing = function (d, k, ph, o) {
        const opt = Object.assign({}, o);
        if (!opt.trail && d && d.fxCol) opt.trail = d.fxCol;
        return origSwing.call(this, d, k, ph, opt);
      };
    }

    // 升級 Explore.draw 掛載：在戰鬥繪製時把 st.ph（wind / act）傳給 Pose39.body(look, st.ph, id)！
    if (typeof Explore !== 'undefined' && Explore.draw) {
      const dPrev = Explore.draw;
      Explore.draw = function (g) {
        const r = Explore.run;
        if (!r || Explore.headless || !g || !r.party) return dPrev.apply(this, arguments);
        // 讓 Pose39.body 知道當前每位夥伴的 st.ph（蓄勢後伏／出手弓步）與 id
        const stMap = new Map();
        for (const id of r.party) {
          let st = null;
          try { st = Pose39.state(id); } catch (e) { }
          if (st && LOOKS[id]) stMap.set(LOOKS[id], { id, ph: st.ph });
        }
        const origBody = Pose39.body;
        Pose39.body = function (look, ph, eid) {
          const m = stMap.get(look);
          return origBody.call(this, look, ph || (m && m.ph) || 'act', eid || (m && m.id));
        };
        try { return dPrev.apply(this, arguments); }
        finally { Pose39.body = origBody; }
      };
    }
  }

  // 清空先前緩存的頭像與角色圖，確保全遊戲立即套用全新精雕角色像素！
  PX.cache.clear();
  PX.urlCache.clear();
  Object.assign(globalThis.Char43, { CHAR_SPEC, specOf, charIdOf, tagLooks });   // v101：上面已經建好 Char43（OUTFIT、TRAIT），這裡補上，不要整個換掉
})();
