// 用途：像素貼圖基礎、角色圖與快取
// ============================================================
//  像素美術：角色生成、圖示、場景繪製（全部以程式繪製）
// ============================================================

const PX = {
  cache: new Map(),
  urlCache: new Map(),

  canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  },
  // v215：畫一張小圖、轉成圖片網址。共用同一張畫布，比每張圖開一張新的快一倍（圖鑑一頁有兩三百張）
  //   draw(g, c) 裡只能把準備好的圖貼上去，不能再呼叫 toURL
  toURL(w, h, draw) {
    const c = PX._uc || (PX._uc = PX.canvas(1, 1)), g = PX._ug || (PX._ug = c.getContext('2d', { willReadFrequently: true }));
    c.width = w; c.height = h;
    g.imageSmoothingEnabled = false;
    draw(g, c);
    return c.toDataURL();
  },

  // 由字串陣列 + 調色盤產生 canvas
  fromRows(rows, pal) {
    const h = rows.length, w = rows[0].length;
    const c = PX.canvas(w, h), g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x];
        if (ch === '.' || ch === ' ' || !pal[ch]) continue;
        // 手跟臉不同顏色的人（look.hand：血手廚魔）：12×18 的全身圖，只有垂手的那兩欄換色
        g.fillStyle = pal.hand && ch === 's' && w === 12 && h === 18 && y > 10 && y < 14 && (x === 2 || x === 9) ? pal.hand : pal[ch];
        g.fillRect(x, y, 1, 1);
      }
    }
    c._rows = rows;   // 頭髮、衣襬飄動時要看字母格才知道哪裡是描邊（art-08 的 Move191.locks）
    return c;
  },
  // 16 欄的人物格（左右各多 2 欄）→ 12 欄的圖。身體往旁邊挪、有格子超出 12 欄時，整張另外留在 _wide，畫身體時用它，邊上的描邊才不會被切掉
  fromWide(rows, pal) {
    const c = PX.fromRows(rows.map(r => r.slice(2, 14)), pal);
    if (rows.some(r => /[^.]/.test(r.slice(0, 2) + r.slice(14)))) c._wide = PX.fromRows(rows, pal);
    return c;
  },

  shade(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const n = parseInt(c, 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.min(255, Math.round(r + amt * (amt > 0 ? (255 - r) : r))));
    g = Math.max(0, Math.min(255, Math.round(g + amt * (amt > 0 ? (255 - g) : g))));
    b = Math.max(0, Math.min(255, Math.round(b + amt * (amt > 0 ? (255 - b) : b))));
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  },
};

// ---------------- 角色 ----------------
// 12 x 18 基礎模板
const CHAR_BASE = [
  '............',
  '............',
  '...oooooo...',
  '..ohhhhhho..',
  '.ohhhhhhhho.',
  '.ohHHhhhhho.',
  '.ohhsssshho.',
  '.ossessesso.',
  '.osmessemso.',
  '..osssssso..',
  '...obccbo...',
  '..oCccccCo..',
  '.osccccccso.',
  '..obbbbbbo..',
  '..oCccccCo..',
  '.ocCccccCco.',
  '..opo..opo..',
  '..ofo..ofo..',
];
const CHAR_LEGS_WALK = ['...opoopo...', '...ofoofo...'];

// [row, col, string]；'.' 不變、'x' 清除
const HAIR_STYLES = {
  short: [],
  long: [
    [6, 0, 'oh........ho'], [7, 0, 'oh........ho'], [8, 0, 'oh........ho'], [9, 0, 'oh........ho'],
    [10, 0, 'oh........ho'], [11, 0, 'oh........ho'], [12, 0, 'ohh......hho'], [13, 0, '.oo......oo.'],
  ],
  bun: [[0, 0, '....oooo....'], [1, 0, '...ohHHho...'], [2, 0, '....hhhh....']],
  twinbuns: [[1, 0, '.oo......oo.'], [2, 0, 'ohho....ohho'], [3, 0, 'oho......oho']],
  ponytail: [
    [3, 9, 'oo.'], [4, 10, 'bo'], [5, 10, 'ho'], [6, 10, 'ho'], [7, 10, 'ho'], [8, 10, 'ho'], [9, 9, '.ho'], [10, 9, '.o.'],
  ],
  topknot: [[0, 0, '.....oo.....'], [1, 0, '....ohho....'], [2, 0, '....hhhh....']],
  hat: [
    [1, 0, '.....oo.....'], [2, 0, '....oaao....'], [3, 0, '..oaaaaaao..'], [4, 0, 'oaaaaaaaaaao'], [5, 0, '.oAAAAAAAAo.'],
  ],
  scholarcap: [[0, 0, '...oooooo...'], [1, 0, '...oaaaao...'], [2, 0, '..oaaaaaao..']],
  bald: [[3, 0, '..osssssso..'], [4, 0, '.osssssssso.'], [5, 0, '.osssssssso.'], [6, 0, '.osssssssso.']],
  foxears: [[0, 0, '..o......o..'], [1, 0, '.oao....oao.'], [2, 0, '.oaaoooooaao'.slice(0, 12)]],
  flower: [[3, 9, 'aa'], [4, 9, 'a']],
  headband: [[5, 0, '.obbbbbbbbo.'], [6, 10, 'bb']],
  beard: [[9, 0, '..ohhhhhho..'], [10, 0, '...ohhhho...']],
  sprout: [[0, 0, '....a..a....'], [1, 0, '.....aa.....']],
};

function buildCharGrid(look, walk) {
  const g = CHAR_BASE.map(r => r.split(''));
  if (walk) { g[16] = CHAR_LEGS_WALK[0].split(''); g[17] = CHAR_LEGS_WALK[1].split(''); }
  const styles = look.style || ['short'];
  for (const s of styles) {
    const patches = HAIR_STYLES[s] || [];
    for (const [row, col, str] of patches) {
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        const x = col + i;
        if (x < 0 || x > 11) continue;
        if (ch === '.') continue;
        g[row][x] = ch === 'x' ? '.' : ch;
      }
    }
  }
  return tintCharOutline(g).map(r => r.join(''));
}

// v25：描邊跟著旁邊的顏色走（頭髮旁是深髮色、衣服旁是深衣色、皮膚旁是深膚色），輪廓比一律黑框柔和；腳底維持深色
function tintCharOutline(g) {
  const H = g.length, W = g[0].length, at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? '.' : g[y][x]);
  const out = g.map(r => r.slice());
  for (let y = 0; y < H - 2; y++) for (let x = 0; x < W; x++) {
    if (g[y][x] !== 'o') continue;
    const nb = [at(x, y + 1), at(x - 1, y), at(x + 1, y), at(x, y - 1)].filter(c => c !== 'o' && c !== '.');
    if (!nb.length) continue;
    const c = nb[0];
    out[y][x] = 'hH'.includes(c) ? 'q' : 'cCb'.includes(c) ? 'k' : 'sSme'.includes(c) ? 'd' : 'aA'.includes(c) ? 'j' : 'o';
  }
  return out;
}

function charPalette(look) {
  const hair = look.hair || '#2b2230';
  const acc = look.acc || PX.shade(hair, 0.3);
  const cloth = look.cloth || '#6a6a6a';
  return {
    o: '#2a1a14', s: look.skin || '#f6d3b3', S: PX.shade(look.skin || '#f6d3b3', -0.15),
    h: hair, H: PX.shade(hair, 0.35), e: '#1a1010', m: '#f09090',
    c: cloth, C: look.clothS || PX.shade(cloth, -0.25), b: look.accent || '#c8a050',
    p: look.pants || '#3a2a20', f: '#2a1a14', a: acc, A: PX.shade(acc, -0.3),
    q: PX.shade(hair, -0.5), k: PX.shade(look.clothS || PX.shade(cloth, -0.25), -0.45), d: PX.shade(look.skin || '#f6d3b3', -0.5), j: PX.shade(acc, -0.55),
  };
}

// 取得角色貼圖 {idle, walk}
function getCharSprite(look) {
  const key = 'ch:' + JSON.stringify(look);
  if (PX.cache.has(key)) return PX.cache.get(key);
  const pal = charPalette(look);
  const spr = {
    idle: PX.fromRows(buildCharGrid(look, false), pal),
    walk: PX.fromRows(buildCharGrid(look, true), pal),
  };
  PX.cache.set(key, spr);
  return spr;
}

// 頭像（放大的角色上半身）
function portraitURL(look, scale = 6, bg = null) {
  const key = 'pt:' + JSON.stringify(look) + scale + bg;
  if (PX.urlCache.has(key)) return PX.urlCache.get(key);
  const spr = getCharSprite(look).idle;
  const c = PX.canvas(14 * scale, 14 * scale), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  g.drawImage(spr, 0, 0, 12, 14, scale, 0, 12 * scale, 14 * scale);
  const url = c.toDataURL();
  PX.urlCache.set(key, url);
  return url;
}

// ---------------- 圖示 ----------------
const ICON_DEFS = {
  rice:     { rows: ['........', '..wwww..', '.wwwwww.', 'oooooooo', 'obbbbbbo', '.obbbbo.', '..oooo..', '........'], pal: { w: '#f8f4e8', o: '#3a2418', b: '#a0603a' } },
  flour:    { rows: ['...oo...', '..oyyo..', '.oyyyyo.', '.oyyyyo.', 'oyyyyyyo', 'oyybbyyo', 'oyyyyyyo', '.oooooo.'], pal: { y: '#ecdfc0', o: '#6a5030', b: '#b08a50' } },
  veg:      { rows: ['..g..g..', '.gGggGg.', '.gGggGg.', '..gGGg..', '..wwww..', '..wwww..', '...ww...', '........'], pal: { g: '#58b048', G: '#3a8030', w: '#e8f4d8' } },
  tofu:     { rows: ['........', '..oooooo', '.owwwwwo', 'oooooolo', 'owwwwwlo', 'owwwwwlo', 'oooooooo', '........'], pal: { o: '#8a8070', w: '#fbf8ee', l: '#d8d0b8' } },
  egg:      { rows: ['...oo...', '..owwo..', '.owwwwo.', '.owwwlo.', '.owwwlo.', '..owlo..', '...oo...', '........'], pal: { o: '#8a6a4a', w: '#fff4e0', l: '#e8d0b0' } },
  pork:     { rows: ['........', '.oooooo.', 'orrrrrro', 'orwwrrro', 'orrrrwro', 'orrrrrro', '.oooooo.', '........'], pal: { o: '#6a2a2a', r: '#e07070', w: '#fbe0d8' } },
  chicken:  { rows: ['....oo..', '...obbo.', '..obbbbo', '.obbbbo.', '.obbbo..', '.owoo...', 'owo.....', 'oo......'], pal: { o: '#6a3a1a', b: '#e0a050', w: '#f8f0e0' } },
  fish:     { rows: ['........', '........', '.oooo.o.', 'obbbbobo', 'oebbbbbo', 'obbbbobo', '.oooo.o.', '........'], pal: { o: '#2a4a6a', b: '#7ab0d8', e: '#1a1a1a' } },
  shrimp:   { rows: ['..oo....', '.orro...', '..o.ro..', '...orro.', '..orrro.', '.orrro..', '.ooo....', '........'], pal: { o: '#8a3a1a', r: '#f08060' } },
  mushroom: { rows: ['........', '..oooo..', '.obbbbo.', 'obbwbbbo', 'oooooooo', '...ww...', '...ww...', '...oo...'], pal: { o: '#4a2a1a', b: '#a06a3a', w: '#f0e8d0' } },
  bamboo:   { rows: ['...g....', '...yg...', '..yyy...', '..gyyg..', '.gyyyyg.', '.gyyyyg.', '..gggg..', '........'], pal: { g: '#6a9a3a', y: '#e8d890' } },
  chili:    { rows: ['.....g..', '....g...', '...rr...', '..rrR...', '..rR....', '.rr.....', '.r......', '........'], pal: { g: '#3a8a2a', r: '#e03a2a', R: '#a02018' } },
  sugar:    { rows: ['..oooo..', '..owwo..', '.owwwwo.', 'owwwwwwo', 'owwbbwwo', 'owwwwwwo', '.oooooo.', '........'], pal: { o: '#6a6a8a', w: '#f8f8ff', b: '#c0c0e0' } },
  tea:      { rows: ['......g.', '....ggg.', '...gGgg.', '..ggGg..', '.gGgg...', '.gg.....', 'g.......', '........'], pal: { g: '#5a9a4a', G: '#2a6a2a' } },
  wine:     { rows: ['...oo...', '...rr...', '..oyyo..', '.oyyyyo.', 'oyyyyyyo', 'oyyRRyyo', '.oyyyyo.', '..oooo..'], pal: { o: '#4a3020', y: '#c8a060', r: '#c83a2a', R: '#c83a2a' } },
  peach:    { rows: ['....gg..', '...g....', '..pppp..', '.ppppPp.', '.pppPPp.', '.ppppPp.', '..pppp..', '........'], pal: { g: '#4a9a3a', p: '#f8b8b0', P: '#f07070' } },
  honey:    { rows: ['..oooo..', '..obbo..', '.oyyyyo.', 'oyyYyyyo', 'oyYYyyyo', 'oyyyyyyo', '.oooooo.', '........'], pal: { o: '#6a4010', b: '#a07040', y: '#f0b030', Y: '#f8d878' } },
  lingzhi:  { rows: ['........', '.oooooo.', 'orrRRrro', 'orRyyRro', '.oorroo.', '...rr...', '...rr...', '...oo...'], pal: { o: '#4a1a10', r: '#b8502a', R: '#d07040', y: '#f0c060' } },
  lotus:    { rows: ['...w....', '..wpw...', '.wwpww..', 'wwppwww.', '.wwwww..', '..ggg...', '.g.g.g..', '........'], pal: { w: '#f8f8ff', p: '#e8d0f0', g: '#5a9a6a' } },
  osmanthus:{ rows: ['.y...y..', 'yYy.yYy.', '.y.g.y..', '...g....', '.y.g..y.', 'yYyg.yYy', '.y.g..y.', '...g....'], pal: { y: '#f8d040', Y: '#f8f0a0', g: '#5a8a3a' } },
  firepepper:{ rows: ['..y..g..', '.yoy.g..', '..y.rr..', '...rrR..', '..rrR...', '.rrR....', '.rR.....', '........'], pal: { y: '#f8d040', o: '#f88020', g: '#3a8a2a', r: '#ff5020', R: '#c02010' } },
  spring:   { rows: ['...o....', '...bo...', '..obbo..', '.obbwbo.', '.obbbbo.', '.obbbbo.', '..oooo..', '........'], pal: { o: '#2a5a8a', b: '#70c8f0', w: '#e8f8ff' } },
  glutinous:{ rows: ['...oo...', '..owwo..', '.owwwwo.', 'owwwwwwo', 'owwlwwwo', 'owwwwlwo', 'owwwwwwo', '.oooooo.'], pal: { o: '#7a6a5a', w: '#fbf8f0', l: '#d8d0c0' } },
  radish:   { rows: ['..g.g...', '...gg...', '..owwo..', '..owwo..', '..owwo..', '...owo..', '...ow...', '....o...'], pal: { g: '#4a9a3a', o: '#8a8070', w: '#f8f4ec' } },
  lotusroot:{ rows: ['........', '.oooooo.', 'oyyyyyyo', 'oykyykyo', 'oyyyyyyo', 'oykyykyo', '.oooooo.', '........'], pal: { o: '#8a6a4a', y: '#f0e0c8', k: '#a08060' } },
  duck:     { rows: ['...oo...', '..owwo..', '..owewyy', '..owwo..', '.owwwwo.', 'owwwwwwo', '.owwwwo.', '..oooo..'], pal: { o: '#5a5a5a', w: '#f8f8f0', e: '#1a1a1a', y: '#f0a020' } },
  beef:     { rows: ['........', '..ooooo.', '.orrrrro', 'orrwrrro', 'orrrrwro', '.orrrrro', '..ooooo.', '........'], pal: { o: '#4a1a1a', r: '#a83030', w: '#e8b0a0' } },
  lamb:     { rows: ['......ww', '.....wwo', '....obo.', '..obbbo.', '.obbbbo.', 'obbbbo..', 'obbbo...', '.ooo....'], pal: { o: '#5a2a1a', b: '#c06a4a', w: '#f8f0e0' } },
  ham:      { rows: ['........', '.oooo...', 'orrrroo.', 'orwwrrro', 'orrrrrro', '.orrrrro', '..ooooww', '......ww'], pal: { o: '#4a1a10', r: '#b84a3a', w: '#f0e0d0' } },
  crab:     { rows: ['r......r', 'rr....rr', '.rrrrrr.', 'rReerrRr', '.rrrrrr.', 'r.rrrr.r', '.r....r.', '........'], pal: { r: '#e05030', R: '#a02010', e: '#1a1a1a' } },
  pepper:   { rows: ['....g...', '...g....', '..rr.r..', '.rRrrRr.', '.rrrRrr.', '..rRr...', '...r....', '........'], pal: { g: '#3a7a2a', r: '#a83a2a', R: '#6a1a10' } },
  cumin:    { rows: ['........', '...oo...', '..obbo..', '.obbbbo.', 'obyybybo', 'obbybbbo', '.oooooo.', '........'], pal: { o: '#5a3a1a', b: '#a07040', y: '#d8b060' } },
  vinegar:  { rows: ['...oo...', '...rr...', '..okko..', '.okkkko.', 'okkwkkko', 'okkkkkko', '.okkkko.', '..oooo..'], pal: { o: '#2a1a10', r: '#c83a2a', k: '#3a2a20', w: '#8a7060' } },
  sesame:   { rows: ['........', '..k.w.k.', '.w.k.w..', '..w.k.w.', 'oooooooo', 'obbbbbbo', '.oooooo.', '........'], pal: { k: '#2a2a2a', w: '#f0e8d0', o: '#3a2418', b: '#a0603a' } },
  redbean:  { rows: ['........', '..rr.rr.', '.rRrrRr.', '..rr.rr.', '.rr.rr..', 'rRrrRr..', '.rr.rr..', '........'], pal: { r: '#a02a3a', R: '#e06070' } },
  dates:    { rows: ['....g...', '...o....', '..rrrr..', '.rRrrrr.', '.rRrrrr.', '.rrrrrr.', '..rrrr..', '........'], pal: { g: '#5a8a3a', o: '#5a3a1a', r: '#a02020', R: '#e05050' } },
  ginseng:  { rows: ['...gg...', '..g..g..', '...yy...', '..yYYy..', '..yYYy..', '.y.yy.y.', 'y..y.y.y', '..y...y.'], pal: { g: '#3a8a3a', y: '#d8a868', Y: '#f8e0b0' } },
  goldcarp: { rows: ['........', '........', '.oooo.o.', 'oyyYyoyo', 'oeyyyyyo', 'oyyYyoyo', '.oooo.o.', '........'], pal: { o: '#8a5010', y: '#f0b020', Y: '#f8e070', e: '#1a1a1a' } },
  // 資源與道具
  stone:    { rows: ['........', '...ooo..', '..olllo.', '.ollLllo', 'olllllLo', 'olLllllo', '.oooooo.', '........'], pal: { o: '#3a3a3a', l: '#9a9a9a', L: '#d0d0d0' } },
  curio:    { rows: ['..oooo..', '...bb...', '..obbo..', '.obwwbo.', 'obwbbwbo', 'obbwwbbo', '.obbbbo.', '..oooo..'], pal: { o: '#2a2a5a', b: '#5a7ac0', w: '#f0f0f8' } },
  scroll:   { rows: ['oo....oo', 'oyyyyyyo', 'oykkkkyo', 'oyyyyyyo', 'oykkkyyo', 'oyyyyyyo', 'oo....oo', '........'], pal: { o: '#6a3a1a', y: '#f0e0b0', k: '#5a4030' } },
  knife:    { rows: ['.oooo...', 'owwwwo..', 'owwwwo..', 'owwwwo..', '.oooobb.', '.....bb.', '.....bb.', '......b.'], pal: { o: '#3a3a4a', w: '#d8e0e8', b: '#6a3a1a' } },
  shoe:     { rows: ['........', '........', '..ooo...', '..obbo..', '..obbbo.', '.obbbbbo', 'owwwwwwo', '.oooooo.'], pal: { o: '#2a1a10', b: '#3a5a8a', w: '#f0e8d8' } },
  abacus:   { rows: ['oooooooo', 'o.r.r.ro', 'oooooooo', 'or.r.r.o', 'o.r.r.ro', 'or.r.r.o', 'oooooooo', '........'], pal: { o: '#5a3018', r: '#c83a2a' } },
  broom:    { rows: ['.......o', '......o.', '.....o..', '....o...', '..yyy...', '.yyyyy..', 'yyyyyy..', 'y.y.y...'], pal: { o: '#6a4020', y: '#d8b050' } },
  hoe:      { rows: ['.oo.....', 'owwo....', '.owob...', '..o.b...', '.....b..', '......b.', '.......b', '........'], pal: { o: '#3a3a3a', w: '#b0b8c0', b: '#8a5a2a' } },
  bed:      { rows: ['........', 'o.......', 'oww.....', 'owwrrrro', 'orrrrrro', 'oooooooo', 'o......o', '........'], pal: { o: '#5a3018', w: '#f8f8f0', r: '#c84a4a' } },
  moon:     { rows: ['..yyy...', '.yyy....', 'yyy.....', 'yyy.....', 'yyy.....', '.yyy....', '..yyy...', '........'], pal: { y: '#f8e080' } },
  // 狀態泡泡（7×7 / 5×7 精修像素圖示，置中對齊、帶立體高光與陰影）
  heart:    { rows: ['.rr.rr.', 'rRrrrrd', 'rrrrrrd', '.rrrrd.', '..rrd..', '...d...', '.......'], pal: { r: '#e83a5a', R: '#ffc8d4', d: '#a81e38' } },
  angry:    { rows: ['..r.r..', '..d.d..', 'rRd.dRr', '.......', 'rrd.drr', '..d.d..', '..r.r..'], pal: { r: '#e02828', R: '#ff7868', d: '#981818' } },
  dots:     { rows: ['.......', '.......', '.......', '.k.k.k.', '.......', '.......', '.......'], pal: { k: '#4a382c' } },
  question: { rows: ['..bbb..', '.bB..b.', '.....b.', '...bb..', '...b...', '.......', '...d...'], pal: { b: '#3a62c8', B: '#88b8ff', d: '#24408a' } },
  note:     { rows: ['..Yyyy.', '..y..y.', '..y..y.', '..y..y.', '.Yy.Yy.', '.yd.yd.', '.......'], pal: { y: '#e08820', Y: '#ffd868', d: '#9a5010' } },
  coin:     { rows: ['.oooo.', 'oyyyyo', 'oyooyo', 'oyooyo', 'oyyyyo', '.oooo.'], pal: { o: '#8a6010', y: '#f0c040' } },
  star:     { rows: ['...y...', '..yYy..', 'yyYyyyy', '.yyyyy.', '.yd.dy.', 'd.....d', '.......'], pal: { y: '#f0c040', Y: '#fff4a8', d: '#b88218' } },
  zzz:      { rows: ['zzzz...', '..z....', '.z.....', 'dddd...', '....zzz', '.....z.', '....ddd'], pal: { z: '#5a70c8', d: '#36468a' } },
  bang:     { rows: ['..r..', '.rRr.', '.rrd.', '..d..', '.....', '.rRd.', '.....'], pal: { r: '#e03028', R: '#ff9080', d: '#981814' } },
  sweat:    { rows: ['..d..', '.dbd.', 'dbwbd', 'dbbbd', '.ddd.'], pal: { b: '#68b4f8', w: '#ffffff', d: '#285898' } },
};

// 菜餚類別圖示（f 為食物顏色）
const DISH_ROWS = {
  '飯麵': ['........', '.ffffff.', 'ofFfffFo', 'oooooooo', 'obbbbbbo', '.obbbbo.', '..oooo..', '........'],
  '湯羹': ['.s...s..', '..s...s.', '.oooooo.', 'offFfffo', 'obbbbbbo', '.obbbbo.', '..oooo..', '........'],
  '炒菜': ['........', '...fF...', '..fffF..', '.fFffff.', 'owwwwwwo', '.oooooo.', '........', '........'],
  '點心': ['........', '.ff..ff.', 'fFff.fFf', 'ffff.fff', 'oooooooo', 'obbbbbbo', '.oooooo.', '........'],
  '茶酒': ['..s.....', '...s....', '.oooooo.', '.offFfo.', '.offffoo', '..offo.o', '..oooo..', '........'],
  '蒸燉': ['...oo...', '.oooooo.', 'offFfffo', 'oooooooo', 'obbbbbbo', 'obbbbbbo', '.obbbbo.', '..oooo..'],
  '燒烤': ['.......o', '......o.', '....fFo.', '...fFf..', '..fFf...', '.fFf....', '.o......', 'o.......'],
  '甜品': ['........', '..f..f..', '.fFffFf.', 'oooooooo', 'owwwwwwo', '.owwwwo.', '..oooo..', '........'],
};

function iconCanvas(key) {
  const ck = 'ic:' + key;
  if (PX.cache.has(ck)) return PX.cache.get(ck);
  let c;
  if (ICON_DEFS[key]) {
    c = PX.fromRows(ICON_DEFS[key].rows, ICON_DEFS[key].pal);
  } else if (RECIPE[key]) {
    const r = RECIPE[key];
    c = PX.fromRows(DISH_ROWS[r.cat] || DISH_ROWS['炒菜'], {
      f: r.color, F: PX.shade(r.color, -0.25), o: r.cat === '燒烤' ? '#6a4020' : '#3a2418',
      b: r.cat === '湯羹' ? '#5a7ab0' : r.cat === '蒸燉' ? '#8a4a2a' : '#a0603a',
      w: '#f8f4ec', s: '#c8d0d8', y: '#f0c040',
    });
    if (r.cuisine === '仙膳') {   // 仙膳：金色光點
      const g = c.getContext('2d');
      g.fillStyle = '#ffe060';
      g.fillRect(0, 0, 1, 1); g.fillRect(7, 1, 1, 1); g.fillRect(6, 7, 1, 1);
    }
  } else {
    c = PX.canvas(8, 8);
  }
  PX.cache.set(ck, c);
  return c;
}

function iconURL(key, scale = 3) {
  const k = key + '@' + scale;
  if (PX.urlCache.has(k)) return PX.urlCache.get(k);
  const src = iconCanvas(key);
  const url = PX.toURL(src.width * scale, src.height * scale, (g, c) => g.drawImage(src, 0, 0, c.width, c.height));
  PX.urlCache.set(k, url);
  return url;
}

function iconImg(key, size = 24, cls = '') {
  return `<img class="pxicon ${cls}" src="${iconURL(key, 4)}" width="${size}" height="${size}" alt="">`;
}
// 食材的圖。茶葉和「清茶」這道菜的代號都是 tea，直接用 iconImg('tea') 拿到的是一杯茶，所以畫食材的地方都走這裡（v246）
const ingImg = (key, size, cls) => iconImg(RECIPE[key] && INGREDIENTS[key] ? 'ing:' + key : key, size, cls);

// ---------------- 迷你像素字型（數字）----------------
const MINI_FONT = {
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'],
  '+': ['000', '010', '111', '010', '000'], '-': ['000', '000', '111', '000', '000'],
  ':': ['0', '1', '0', '1', '0'], ' ': ['0', '0', '0', '0', '0'],
};
function drawMiniText(g, text, x, y, color, outline = '#1a1010') {
  const draw = (ox, oy, col) => {
    g.fillStyle = col;
    let cx = x + ox;
    for (const ch of String(text)) {
      const gl = MINI_FONT[ch];
      if (!gl) { cx += 4; continue; }
      for (let r = 0; r < 5; r++) for (let c = 0; c < gl[r].length; c++) {
        if (gl[r][c] === '1') g.fillRect(cx + c, y + oy + r, 1, 1);
      }
      cx += gl[0].length + 1;
    }
  };
  if (outline) { draw(-1, 0, outline); draw(1, 0, outline); draw(0, -1, outline); draw(0, 1, outline); }
  draw(0, 0, color);
}
function miniTextWidth(text) {
  let w = 0;
  for (const ch of String(text)) w += (MINI_FONT[ch] ? MINI_FONT[ch][0].length : 3) + 1;
  return w - 1;
}

// ---------------- 場景 ----------------
// v42：畫面上的小動畫（走路、吃飯、灶火、雨雪、蒸氣）用現實時間計秒。
//   原本跟著營業的遊戲時間跑，1 倍速就是每秒 6 分鐘，換格換得太快，看起來像在抖。
const ANIM = { t: 0 };

const SCENE = {
  W: 320, H: 180,
  door: { x: 30, y: 176 },
  spawn: { x: 30, y: 192 },
  queue: [{ x: 14, y: 156 }, { x: 14, y: 140 }, { x: 14, y: 124 }, { x: 14, y: 108 }],
  stairs: { x: 22, y: 50 },
  stairsFoot: { x: 24, y: 84 },
  deskPos: { x: 79, y: 154 },
  deskFront: { x: 79, y: 172 },
  counterX: 239,
  passSlots: [{ x: 239, y: 66 }, { x: 239, y: 82 }, { x: 239, y: 98 }, { x: 239, y: 114 }, { x: 239, y: 130 }],
  // v245：出菜口的數目跟著裝潢「出菜盤」變（5～10 個），n 個平均排在櫃台上；5 個時跟 passSlots 一樣
  passAt(i, n) { const k = n || 5, gap = k <= 5 ? 16 : Math.min(14, 88 / (k - 1)); return { x: 239, y: Math.round(98 + (i - (k - 1) / 2) * gap) }; },
  pickup: { x: 228, y: 98 },
  stoves: [{ x: 300, y: 62 }, { x: 300, y: 96 }, { x: 300, y: 130 }],
  cookPos: [{ x: 284, y: 70 }, { x: 284, y: 104 }, { x: 284, y: 138 }],
  waiterIdle: [{ x: 224, y: 146 }, { x: 210, y: 150 }, { x: 224, y: 160 }, { x: 210, y: 164 }, { x: 224, y: 132 }, { x: 196, y: 156 }, { x: 194, y: 145 }],   // v216：六級可以排 7 個跑堂，補上第 7 個位置（原本和第一個人疊在一起）
  cleanerIdle: [{ x: 196, y: 166 }, { x: 170, y: 166 }, { x: 150, y: 168 }, { x: 130, y: 168 }],   // v216：六級可以排 4 個雜役
  tableSlots: [
    { x: 88, y: 72 }, { x: 136, y: 72 }, { x: 184, y: 72 },
    { x: 88, y: 112 }, { x: 136, y: 112 }, { x: 184, y: 112 },
    { x: 136, y: 148 }, { x: 184, y: 148 },
    // v20：第九張起放在二樓（二樓座標＝x + F2；畫面切到二樓時再減回來）
    { x: 1110, y: 88 }, { x: 1180, y: 88 }, { x: 1110, y: 138 }, { x: 1180, y: 138 }, { x: 1250, y: 88 }, { x: 1250, y: 138 },
  ],
  lanes: [92, 132, 168],
  F2: 1000,
  stairsTop2: { x: 1036, y: 70 },   // 走上樓梯後，出現在二樓的位置
  lanes2: [70, 114, 160],
};

function sceneSkyColor(min) {
  // 依時間變化的窗外天色
  const h = min / 60;
  if (h < 6) return '#2a2a5a';
  if (h < 8) return '#f0b880';
  if (h < 17) return '#a8d8f0';
  if (h < 19) return '#f09860';
  return '#2a2a5a';
}

// v16：客棧內觀隨等級升級——一級簡陋、二級添了護牆板和門墊、三級有紅柱和地毯、
//      四級「大客棧」蓋了二樓迴廊（雅間、欄杆、樓上走動的住客）、五級「天下名樓」金漆紅柱、宮燈、圓桌紅桌巾。
const INN_LOOK = [null,
  { floor: '#a0704a', line: '#8a5e3c', dot: '#b07e56' },
  { floor: '#a0704a', line: '#8a5e3c', dot: '#b07e56' },
  { floor: '#a87650', line: '#8e603e', dot: '#bc8a60' },
  { floor: '#aa7650', line: '#8a5a38', dot: '#c08c60' },
  { floor: '#b07a50', line: '#8a5634', dot: '#d8a868' },
];
function innRows(g, cx, cy, rows, color) { g.fillStyle = color; rows.forEach((hw, i) => { if (hw > 0) g.fillRect(cx - hw, cy + i, hw * 2, 1); }); }

// v155（2026-12-19 使用者要求「背景的階梯處繪製得更像階梯」）：大堂左上的一段樓梯（從 y0 往下，Hs 是每一級的高度，由上往下）
//   每一級分成踏面（亮）、踏面前緣（更亮的一條）、立面（正對畫面、暗）和立面下緣的陰影；越往上越暗（base＝最下面那級算第幾級）
//   越往上越窄、越扁（看起來是往裡面走、往上爬），左邊是靠牆的側板，右邊一級一根欄杆柱加扶手，跟著一起斜進去
//   in0＝最下面那級兩邊各縮進幾格；foot＝最下面加一根樓梯柱；gold＝五級客棧，中間鋪紅毯、扶手紅漆描金
const STAIR_TREAD = ['#9c6c46', '#946642', '#8c603e', '#845a3a', '#7c5436', '#744e32', '#6a482e', '#60422a', '#563a24'];
const STAIR_NOSE = ['#b88452', '#b07e4e', '#a8784a', '#a07246', '#986c42', '#8e663e', '#84603a', '#7a5836', '#6e5030'];
const STAIR_RISER = ['#5e3c22', '#583820', '#52341e', '#4c301c', '#462c1a', '#402818', '#3a2416', '#342014', '#2e1c12'];
function drawInnStairs(g, y0, Hs, base, gold, foot, in0) {
  const n = Hs.length, RC = gold ? '#8a2a1e' : '#4a2c1a';
  let y = y0;
  for (let i = 0; i < n; i++) {
    const H = Hs[i], T = H - 3, up = n - 1 - i, d = Math.min(8, base + up);
    const ins = (in0 || 0) + Math.floor(up / 2), X = 6 + ins, W = 30 - ins * 2, R = X + W;
    g.fillStyle = STAIR_TREAD[d]; g.fillRect(X, y, W, T - 1);
    g.fillStyle = STAIR_NOSE[d]; g.fillRect(X, y + T - 1, W, 1);
    g.fillStyle = STAIR_RISER[d]; g.fillRect(X, y + T, W, 2);
    g.fillStyle = '#2a1a10'; g.fillRect(X, y + T + 2, W, 1);
    if (T > 2) { g.fillStyle = 'rgba(42,26,16,0.35)'; g.fillRect(X + 7 + (i % 2) * 7, y + 1, 1, T - 2); g.fillRect(R - 8 - (i % 2) * 5, y + 1, 1, T - 2); }   // 踏板的接縫
    if (gold) {   // 紅毯
      const cx = X + (W >> 1), cw = 14;
      g.fillStyle = d > 5 ? '#6a1e16' : '#922a1e'; g.fillRect(cx - cw / 2, y, cw, T - 1);
      g.fillStyle = '#c04a34'; g.fillRect(cx - cw / 2, y + T - 1, cw, 1);
      g.fillStyle = '#5a1610'; g.fillRect(cx - cw / 2, y + T, cw, 2);
      g.fillStyle = '#e0b048'; g.fillRect(cx - cw / 2, y, 1, T); g.fillRect(cx + cw / 2 - 1, y, 1, T);
    }
    // 左邊靠牆的側板（越往上越寬，台階縮進去）
    g.fillStyle = '#3a2418'; g.fillRect(3, y, X - 3, H);
    g.fillStyle = '#5a3820'; g.fillRect(X - 1, y, 1, H);
    // 右邊：側板、欄杆柱、扶手
    g.fillStyle = '#2a1a10'; g.fillRect(R, y, 1, H);
    g.fillStyle = gold ? '#b8402e' : '#7a5032'; g.fillRect(R + 1, y + 1, 1, T);
    g.fillStyle = RC; g.fillRect(R + 2, y - 1, 2, H + 1);
    g.fillStyle = gold ? '#e0b048' : '#6a4228'; g.fillRect(R + 2, y - 1, 1, H + 1);
    y += H;
  }
  if (foot) {   // 最下面的樓梯柱和柱頭
    const R = 6 + 30 - (in0 || 0);
    g.fillStyle = RC; g.fillRect(R, y - 6, 6, 9);
    g.fillStyle = gold ? '#e0b048' : '#8a5e3c'; g.fillRect(R - 1, y - 8, 8, 2);
    g.fillStyle = gold ? '#f0d070' : '#a87448'; g.fillRect(R, y - 6, 1, 9);
    g.fillStyle = '#2a1a10'; g.fillRect(R, y + 3, 6, 1);
  }
  g.fillStyle = 'rgba(30,16,8,0.28)'; g.fillRect(6 + (in0 || 0), y, 30 - (in0 || 0) * 2, 2);   // 最下面那級在地板上的影子
}

function drawInnBackground(g, opts) {
  const { level, decor, min, season, weather, stoveFire } = opts;
  const lv = Math.max(1, Math.min(5, level || 1)), L = INN_LOOK[lv];
  const twoF = lv >= 4, gold = lv >= 5, night = min > 18 * 60 || min < 6 * 60;
  SCENE.lux = lv;   // 桌子、燈籠跟著換樣式
  // 地板
  g.fillStyle = L.floor;
  g.fillRect(0, 40, 320, 140);
  for (let y = 40; y < 180; y += 8) {
    g.fillStyle = L.line;
    g.fillRect(0, y, 320, 1);
    const off = ((y / 8) % 2) * 16;
    for (let x = off; x < 320; x += 32) g.fillRect(x, y, 1, 8);
  }
  for (let y = 40, row = 0; y < 180; y += 8, row++) {   // v25：每塊木板深淺略有不同、板縫下緣一道暗線
    const off = (row % 2) * 16;
    for (let x = off - 32, i = 0; x < 320; x += 32, i++) {
      const h = ((row * 73 + i * 151) % 7);
      if (h < 2) { g.fillStyle = 'rgba(255,236,196,0.07)'; g.fillRect(x + 1, y + 1, 31, 7); }
      else if (h > 4) { g.fillStyle = 'rgba(50,24,6,0.08)'; g.fillRect(x + 1, y + 1, 31, 7); }
    }
    g.fillStyle = 'rgba(255,240,210,0.06)'; g.fillRect(0, y + 1, 320, 1);
  }
  g.fillStyle = L.dot;
  for (let y = 44; y < 180; y += 16) for (let x = 6; x < 320; x += 40) g.fillRect(x, y, 6, 1);
  if (lv === 1) { g.fillStyle = '#7a5434'; g.fillRect(150, 124, 14, 6); g.fillStyle = '#5a3a20'; g.fillRect(151, 125, 1, 1); g.fillRect(162, 128, 1, 1); }   // 補過的地板
  // 地毯（三級起）
  if (lv >= 3) {
    const rx = 64, ry = 54, rw = 148, rh = 108;
    g.fillStyle = gold ? '#7a1a18' : lv >= 4 ? '#7a2a22' : '#6a3a2a'; g.fillRect(rx, ry, rw, rh);
    g.fillStyle = gold ? '#a82a26' : lv >= 4 ? '#963a2e' : '#8a4a34'; g.fillRect(rx + 2, ry + 2, rw - 4, rh - 4);
    g.fillStyle = lv >= 4 ? '#e0b048' : '#b8905a';
    g.fillRect(rx + 4, ry + 4, rw - 8, 1); g.fillRect(rx + 4, ry + rh - 5, rw - 8, 1); g.fillRect(rx + 4, ry + 4, 1, rh - 8); g.fillRect(rx + rw - 5, ry + 4, 1, rh - 8);
    if (lv >= 4) for (let x = rx + 10; x < rx + rw - 8; x += 12) { g.fillRect(x, ry + 7, 2, 1); g.fillRect(x, ry + rh - 8, 2, 1); }
    if (gold) {
      g.fillRect(rx + 7, ry + 7, rw - 14, 1); g.fillRect(rx + 7, ry + rh - 8, rw - 14, 1);
      for (const [cx, cy] of [[rx + 10, ry + 10], [rx + rw - 12, ry + 10], [rx + 10, ry + rh - 12], [rx + rw - 12, ry + rh - 12]]) { g.fillRect(cx, cy, 3, 3); g.fillStyle = '#a82a26'; g.fillRect(cx + 1, cy + 1, 1, 1); g.fillStyle = '#e0b048'; }
    }
  }
  // 門口：二級起有門墊、五級鋪紅毯
  if (gold) { g.fillStyle = '#a82a26'; g.fillRect(20, 118, 22, 62); g.fillStyle = '#e0b048'; g.fillRect(20, 118, 1, 62); g.fillRect(41, 118, 1, 62); }
  else if (lv >= 2) { g.fillStyle = '#6a7a4a'; g.fillRect(20, 168, 22, 8); g.fillStyle = '#8a9a5a'; g.fillRect(21, 169, 20, 1); }

  // 後牆
  g.fillStyle = '#6a4228'; g.fillRect(0, 0, 320, 40);
  g.fillStyle = '#7a5032'; for (let x = 0; x < 320; x += 12) g.fillRect(x, 0, 6, 36);
  g.fillStyle = '#86583a'; for (let x = 0; x < 320; x += 12) g.fillRect(x, 3, 1, 33);   // v25：壁板的受光邊
  g.fillStyle = 'rgba(20,8,4,0.22)'; g.fillRect(0, 3, 320, 5); g.fillStyle = 'rgba(20,8,4,0.12)'; g.fillRect(0, 8, 320, 4);
  g.fillStyle = '#3a2418'; g.fillRect(0, 36, 320, 4);
  g.fillStyle = '#4a2c1a'; g.fillRect(0, 0, 320, 3);
  if (lv === 1) Inn201.web(g);   // 牆角的蜘蛛網（v201：art-09）
  if (lv >= 2 && !twoF) { g.fillStyle = '#8a5e3c'; g.fillRect(0, 28, 236, 8); g.fillStyle = '#5a3820'; g.fillRect(0, 28, 236, 1); for (let x = 8; x < 236; x += 24) g.fillRect(x, 29, 1, 7); }   // 護牆板

  const sky = sceneSkyColor(min);
  const drawWin = (wx, wy, wh) => {
    g.fillStyle = '#3a2418'; g.fillRect(wx - 1, wy - 1, 30, wh + 2);
    g.fillStyle = sky; g.fillRect(wx, wy, 28, wh);
    if (weather === 'rain') {
      g.fillStyle = '#7a8aa0'; g.fillRect(wx, wy, 28, wh);
      g.fillStyle = '#c0d0e0';
      for (let i = 0; i < 6; i++) { const rx = wx + ((i * 5 + Math.floor(ANIM.t * 10)) % 28); const ry = wy + ((i * 7 + Math.floor(ANIM.t * 16)) % (wh - 2)); g.fillRect(rx, ry, 1, 2); }
    } else if (weather === 'snow') {
      g.fillStyle = '#c8d0e0'; g.fillRect(wx, wy, 28, wh);
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 7; i++) { const rx = wx + ((i * 4 + Math.floor(ANIM.t * 2)) % 28); const ry = wy + ((i * 6 + Math.floor(ANIM.t * 4)) % (wh - 1)); g.fillRect(rx, ry, 1, 1); }
    } else if (min > 17 * 60 + 30 || min < 6 * 60) {
      // 夜景：遠山剪影、彎月與星光
      g.fillStyle = '#1c2448'; g.fillRect(wx, wy + wh - 5, 28, 5);
      g.fillStyle = '#28325e'; g.fillRect(wx + 3, wy + wh - 7, 10, 3); g.fillRect(wx + 16, wy + wh - 6, 9, 2);
      g.fillStyle = '#f8f0c0'; g.fillRect(wx + 20, wy + 3, 3, 3); g.fillStyle = sky; g.fillRect(wx + 22, wy + 3, 1, 2);
      g.fillStyle = '#e0e6ff'; g.fillRect(wx + 5, wy + 4, 1, 1); g.fillRect(wx + 11, wy + 2, 1, 1);
    } else {
      // 日景：淡青遠山＋季節仙樹冠（春桃、夏翠、秋楓、冬雪松）
      g.fillStyle = season === 3 ? '#c8d6e4' : '#8cb2c2';
      g.fillRect(wx + 1, wy + wh - 7, 12, 3); g.fillRect(wx + 4, wy + wh - 9, 6, 2);
      g.fillRect(wx + 14, wy + wh - 6, 13, 3); g.fillRect(wx + 18, wy + wh - 8, 6, 2);
      const cLo = season === 0 ? '#c87292' : season === 2 ? '#b86228' : season === 3 ? '#7c94a8' : '#3a7a42';
      const cHi = season === 0 ? '#f6b8cc' : season === 2 ? '#ea9c3c' : season === 3 ? '#eef6fc' : '#6eb45c';
      g.fillStyle = cLo; g.fillRect(wx + 1, wy + wh - 5, 9, 5); g.fillRect(wx + 16, wy + wh - 4, 10, 4);
      g.fillStyle = cHi; g.fillRect(wx + 2, wy + wh - 6, 6, 3); g.fillRect(wx + 18, wy + wh - 5, 7, 2);
      if (season === 0) { g.fillStyle = '#ffe8f0'; g.fillRect(wx + 4, wy + wh - 6, 2, 1); g.fillRect(wx + 20, wy + wh - 5, 2, 1); }
    }
    g.fillStyle = '#3a2418'; g.fillRect(wx + 13, wy, 2, wh); g.fillRect(wx, wy + (wh >> 1), 28, 2);
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(wx, wy, 13, 1); g.fillRect(wx + 15, wy, 13, 1); g.fillRect(wx, wy, 1, wh >> 1); g.fillRect(wx + 15, wy, 1, wh >> 1);   // v25：玻璃反光
    g.fillStyle = '#9a6a44'; g.fillRect(wx - 2, wy + wh + 1, 32, 2); g.fillStyle = '#2a1a10'; g.fillRect(wx - 2, wy + wh + 3, 32, 1);   // 窗台
  };

  if (!twoF) {
    // —— 一到三級：單層的後牆 ——
    for (const wx of [96, 160]) drawWin(wx, 8, 20);
    if (decor.goldsign) { g.fillStyle = '#2a1a10'; g.fillRect(132, 1, 24, 6); g.fillStyle = '#f0c040'; g.fillRect(133, 2, 22, 4); }
    if (decor.painting) {
      g.fillStyle = '#3a2418'; g.fillRect(60, 6, 18, 26);
      g.fillStyle = '#f0e8d0'; g.fillRect(61, 8, 16, 22);
      g.fillStyle = '#6a8a7a'; g.fillRect(63, 20, 5, 6); g.fillRect(66, 16, 6, 10); g.fillRect(70, 22, 5, 4);
      g.fillStyle = '#c83a2a'; g.fillRect(73, 10, 2, 2);
    }
    if (lv >= 3) {   // 紅漆柱子和橫樑
      g.fillStyle = '#7a2018'; g.fillRect(0, 0, 236, 3);
      for (const px of [42, 230]) { g.fillStyle = '#8a2a1e'; g.fillRect(px, 0, 4, 44); g.fillStyle = '#b8402e'; g.fillRect(px, 0, 1, 44); g.fillStyle = '#4a1a10'; g.fillRect(px - 1, 42, 6, 3); }
    }
  } else {
    // —— 四、五級：二樓迴廊（剖面）——
    const W2 = 236;
    g.fillStyle = gold ? '#6a2018' : '#5a3820'; g.fillRect(0, 0, W2, 24);
    g.fillStyle = gold ? '#7a2a1e' : '#6a4228'; for (let x = 0; x < W2; x += 10) g.fillRect(x, 0, 5, 24);
    if (gold) { g.fillStyle = '#e0b048'; g.fillRect(0, 0, W2, 1); g.fillRect(0, 2, W2, 1); }
    // 雅間的格子門（夜裡透出燈光）
    const door = (dx) => {
      g.fillStyle = '#2a1a10'; g.fillRect(dx - 1, 1, 16, 15);
      g.fillStyle = night ? '#f8d890' : '#efe4c8'; g.fillRect(dx, 2, 14, 13);
      g.fillStyle = gold ? '#8a2a1e' : '#5a3820';
      g.fillRect(dx + 6, 2, 2, 13); for (let y = 5; y < 15; y += 4) g.fillRect(dx, y, 14, 1); g.fillRect(dx + 3, 2, 1, 13); g.fillRect(dx + 10, 2, 1, 13);
      g.fillStyle = gold ? '#e0b048' : '#c8a050'; g.fillRect(dx + 4, 0, 6, 2);   // 門牌
    };
    door(48); door(66);
    door(192); door(210);   // v159：戲台改成表演台（stage.js 的 drawShowStage），牆上不再掛紅幕
    InnWin43(g, opts);   // 窗戶、字畫（art-04）。v201：要先畫好才畫樓上的客人，不然經過窗前的人頭會被窗戶蓋掉
    // 樓上的客人（住客在走廊上走動、雅間的客人）
    drawUpstairs(g, Math.min(7, (opts.lodgers || 0) + (opts.busy ? (gold ? 3 : 2) : 0)), gold);
    // 欄杆
    const RC = gold ? '#8a2a1e' : '#4a2c1a';
    g.fillStyle = RC; g.fillRect(40, 15, W2 - 40, 2);
    for (let x = 41; x < W2; x += 5) g.fillRect(x, 17, 1, 6);
    g.fillRect(40, 22, W2 - 40, 2);
    if (gold) { g.fillStyle = '#e0b048'; g.fillRect(40, 15, W2 - 40, 1); for (let x = 43; x < W2; x += 10) g.fillRect(x, 19, 2, 2); }
    // 樓板（橫樑）
    g.fillStyle = '#2a1a10'; g.fillRect(0, 24, W2, 2);
    g.fillStyle = gold ? '#8a2a1e' : '#5a3820'; g.fillRect(0, 26, W2, 4);
    if (gold) { g.fillStyle = '#e0b048'; g.fillRect(0, 26, W2, 1); g.fillRect(0, 29, W2, 1); for (let x = 6; x < W2; x += 14) g.fillRect(x, 27, 2, 2); }
    // 樓下的牆（在迴廊的陰影裡）
    g.fillStyle = '#4a2c1a'; g.fillRect(0, 30, W2, 6);
    g.fillStyle = '#3a2214'; g.fillRect(0, 30, W2, 1);
    // 撐住迴廊的柱子
    for (const px of [40, 126, 230]) {
      g.fillStyle = gold ? '#8a2a1e' : '#4a2c1a'; g.fillRect(px, 0, 4, 44);
      g.fillStyle = gold ? '#c0442e' : '#6a4228'; g.fillRect(px, 0, 1, 44);
      if (gold) { g.fillStyle = '#e0b048'; g.fillRect(px - 1, 24, 6, 2); g.fillRect(px - 1, 41, 6, 3); }
      else { g.fillStyle = '#2a1a10'; g.fillRect(px - 1, 42, 6, 2); }
    }
    if (decor.goldsign) Inn201.goldSign(g, DecorLv.lvOf(decor.goldsign, 'goldsign'));   // 金字招牌掛在迴廊欄杆前面
  }

  // 樓梯（左上）；四級起一路接上二樓；v155：一級一級畫出踏面和立面（drawInnStairs）
  if (twoF) {
    drawInnStairs(g, 16, [5, 6, 6, 7], 5, gold, false, 3);
    g.fillStyle = gold ? '#8a2a1e' : '#4a2c1a'; g.fillRect(2, 14, 2, 26); g.fillRect(2, 14, 38, 2);
  } else {
    // 一到三級：樓梯通進後牆上的樓梯口，上面兩級在暗處
    g.fillStyle = '#1e140c'; g.fillRect(3, 19, 37, 21);
    drawInnStairs(g, 27, [6, 7], 5, gold, false, 3);
    g.fillStyle = 'rgba(20,12,6,0.45)'; g.fillRect(3, 19, 37, 10);
    g.fillStyle = lv >= 3 ? '#8a2a1e' : '#4a2c1a'; g.fillRect(1, 16, 41, 3); g.fillRect(1, 16, 2, 24); g.fillRect(40, 16, 2, 24);
    g.fillStyle = lv >= 3 ? '#b8402e' : '#6a4228'; g.fillRect(1, 16, 41, 1);
  }
  drawInnStairs(g, 40, [6, 7, 7, 7, 8], 0, gold, true, 0);

  // 候客長凳（左牆）
  Inn201.bench(g, lv);

  // 門口（下方）
  g.fillStyle = '#3a2418'; g.fillRect(16, 176, 30, 4);
  g.fillStyle = '#c8a050'; g.fillRect(18, 177, 26, 1);

  // 廚房地板（四級起鋪了青磚）
  g.fillStyle = '#7a7068'; g.fillRect(244, 40, 76, 140);
  if (twoF) { g.fillStyle = '#6e6a66'; for (let y = 40; y < 180; y += 10) for (let x = 244 + ((y / 10) % 2) * 10; x < 320; x += 20) g.fillRect(x, y, 10, 10); }
  g.fillStyle = '#6a6058';
  for (let y = 40; y < 180; y += 10) g.fillRect(244, y, 76, 1);
  for (let x = 244; x < 320; x += 10) g.fillRect(x, 40, 1, 140);

  // 灶台
  const stoves = INN_LEVELS[lv].stoves;
  for (let i = 0; i < 3; i++) {
    const s = SCENE.stoves[i];
    if (i >= stoves) { Inn201.coldStove(g, s.x, s.y); continue; }   // 還沒開的灶
    Inn201.stove(g, s.x, s.y, lv);
    if (stoveFire && stoveFire[i]) {
      const f = Math.floor(ANIM.t * 6 + i) % 2;
      g.fillStyle = '#f08020'; g.fillRect(s.x - 3, s.y + 7 - f, 8, 4 + f);
      g.fillStyle = '#f8d040'; g.fillRect(s.x - 1, s.y + 8, 4, 3);
    }
  }
  // 廚房架子
  g.fillStyle = '#5a3820'; g.fillRect(250, 4, 64, 30);
  g.fillStyle = '#3a2418'; g.fillRect(250, 14, 64, 1); g.fillRect(250, 24, 64, 1);
  const jars = ['#c8a060', '#8a5030', '#e0d8c8', '#6a8a5a', '#a03a2a'];
  for (let i = 0; i < 9; i++) { g.fillStyle = jars[i % 5]; g.fillRect(253 + i * 7, 8 + (i % 2), 4, 6 - (i % 2)); }
  for (let i = 0; i < 7; i++) { g.fillStyle = jars[(i + 2) % 5]; g.fillRect(254 + i * 9, 18, 5, 6); }
  if (lv >= 3) for (let i = 0; i < 4; i++) { g.fillStyle = gold ? '#c88040' : '#8a8a8a'; g.fillRect(255 + i * 15, 27, 8, 5); g.fillStyle = '#3a2418'; g.fillRect(258 + i * 15, 26, 2, 1); }   // 掛著的銅鍋

  // 出菜櫃台（直立）；二級起掛上門簾
  const tray = DecorLv.lvOf(decor.tray, 'tray');
  Inn201.pass(g, lv, 5 + (tray ? DecorLv.at('tray', tray).plates : 0));
  if (lv >= 2) { g.fillStyle = gold ? '#a82a26' : '#2a4a7a'; g.fillRect(233, 40, 12, 8); g.fillStyle = gold ? '#e0b048' : '#e8e0d0'; g.fillRect(238, 42, 2, 4); g.fillStyle = '#1a1a1a'; g.fillRect(236, 47, 1, 1); g.fillRect(241, 47, 1, 1); }

  // 櫃檯（前台）、屏風：v160 改成跟桌子、人一起照前後順序畫（Sim.draw 的 drawInnCounter、drawInnScreen），站在後面的人會被擋住
  // 盆景：v159 改成跟桌子、人一起照前後順序畫（Sim.draw 的 Plant159），不畫在地板上
  // 說書台、雅座包廂、帳房書架、祖師爺神龕：v201 改成在牆根的陰影之後畫（art-04 的 polishInnFloor 叫 Inn201.decor）
  // v25：牆腳、櫃台投在地上的陰影；白天窗外的光斜斜落在地板上；入夜後整間店是燈籠的暖色
  g.fillStyle = 'rgba(20,8,4,0.2)'; g.fillRect(40, 40, 194, 2); g.fillStyle = 'rgba(20,8,4,0.1)'; g.fillRect(40, 42, 194, 2);
  g.fillStyle = 'rgba(20,8,4,0.16)'; g.fillRect(230, 52, 4, 100); g.fillRect(62, 170, 36, 2);
  const hh = min / 60;
  if (!night && weather !== 'rain' && weather !== 'snow' && hh >= 7 && hh < 17.5) {
    const lean = Math.round((hh - 12) * 3);
    for (const wx of twoF ? [94, 158] : [96, 160]) for (let i = 0; i < 12; i++) {
      g.fillStyle = `rgba(255,244,200,${(0.085 * (1 - i / 12)).toFixed(3)})`;
      g.fillRect(wx - 2 + Math.round(lean * i / 12) - i, 44 + i * 4, 32 + i * 2, 4);
    }
  }
  if (night) { g.fillStyle = 'rgba(255,170,70,0.05)'; g.fillRect(0, 40, 236, 140); }
}

// v160（作者 2026-12-20：「向屏風、植栽、櫃台等，如果人物站在後面，要有前景效果把人遮住」）：
//   櫃檯和屏風從 drawInnBackground 搬出來，Sim.draw 把它們跟桌子、人一起照腳的位置排前後（櫃檯 y 170、屏風 y 106）。
//   腳在後面的人先畫，櫃檯、屏風蓋在他身上；走到前面的人後畫，擋住櫃檯、屏風。
//   櫃檯加高到腰（y 149 起），站在櫃檯後面的人（掌櫃、帳房）下半身被擋住；腳踩得到的範圍（Path42.fixed1）不變。
//   入夜時大堂的暖色（drawInnBackground 最後那一層）在這裡補上，顏色跟原本一樣
const INN_NIGHT_TINT = 'rgba(255,170,70,0.05)';
function innNight(min) { return min > 18 * 60 || min < 6 * 60; }
function drawInnCounter(g, level, min) {
  const lv = Math.max(1, Math.min(5, level || 1)), gold = lv >= 5;
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R(gold ? '#6a2a1a' : '#5a3820', 62, 153, 36, 17);                    // 前面的板子
  R(gold ? '#9a4a2a' : '#8a5e3c', 61, 149, 38, 4);                     // 檯面
  R(gold ? '#c06a3a' : '#a8764e', 61, 149, 38, 1);                     // 檯面靠外的亮邊
  R('rgba(20,8,4,0.35)', 62, 153, 36, 1);                              // 檯面下的陰影
  R(gold ? '#52200f' : '#4a2c18', 74, 155, 1, 12); R(gold ? '#52200f' : '#4a2c18', 86, 155, 1, 12);   // 板子分成三格
  R(gold ? '#f0c040' : '#c8a050', 66, 160, 28, 1);                     // 金線
  R('#3a2418', 62, 168, 36, 2);                                        // 踢腳板
  R('#3a2418', 84, 146, 6, 4);                                         // 算盤
  R('#c83a2a', 85, 147, 1, 1); R('#c83a2a', 87, 147, 1, 1);
  if (lv >= 4) { R('#e0d8c8', 66, 146, 6, 3); R('#4a7ac8', 67, 147, 4, 1); }   // 青花瓷瓶
  if (innNight(min)) { R(INN_NIGHT_TINT, 61, 149, 38, 21); R(INN_NIGHT_TINT, 84, 146, 6, 3); if (lv >= 4) R(INN_NIGHT_TINT, 66, 146, 6, 3); }
}
function drawInnScreen(g, min) {
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R('rgba(20,8,4,0.22)', 43, 105, 16, 2);                         // 屏風接地投影
  R('#321c10', 44, 79, 14, 27);                                   // 紅木雕框
  R('#6a3c20', 45, 80, 12, 24);
  R('#c89c44', 44, 83, 1, 2); R('#c89c44', 57, 83, 1, 2);         // 鎏金包角銅葉
  R('#c89c44', 44, 98, 1, 2); R('#c89c44', 57, 98, 1, 2);
  R('#f4ecd6', 46, 81, 10, 22);                                   // 宣紙屏心
  R('#e6dac0', 46, 81, 10, 2);
  // 屏心淡青遠山與一枝紅梅
  R('#8ea8a0', 46, 97, 5, 6); R('#76928c', 50, 95, 6, 8);
  R('#4a2c1c', 47, 94, 2, 4); R('#4a2c1c', 48, 90, 4, 1); R('#4a2c1c', 51, 87, 3, 1);
  R('#d84a68', 48, 88, 2, 2); R('#f49ab0', 48, 88, 1, 1);
  R('#d84a68', 52, 85, 2, 2); R('#f49ab0', 52, 85, 1, 1);
  R('#e05c78', 53, 89, 2, 1); R('#c83a2a', 54, 82, 1, 2);         // 朱紅印章
  R('#321c10', 44, 104, 2, 2); R('#321c10', 56, 104, 2, 2);       // 屏座木腳
  if (innNight(min)) { R(INN_NIGHT_TINT, 44, 79, 14, 25); R(INN_NIGHT_TINT, 44, 104, 2, 2); R(INN_NIGHT_TINT, 56, 104, 2, 2); }
}

// 二樓迴廊上的人影（身體被欄杆擋住，只看得到頭和肩膀）
function drawUpstairs(g, n, gold) {
  if (n <= 0) return;
  if (Stage140.S.hush && !Stage140.S.hush.back) return;   // v233：獨處的劇情，樓上走動的客人也先藏起來
  const T = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
  const spots = [58, 106, 176, 204, 84, 150, 218];
  const cols = [['#3a2a1a', '#c84a3a'], ['#1a1a2a', '#4a7ac8'], ['#5a3a1a', '#6aa84a'], ['#2a1a10', '#e0c050'], ['#3a2a2a', '#a060c0'], ['#1a1a1a', '#e08040'], ['#4a3a2a', '#40a0a0']];
  for (let i = 0; i < n; i++) {
    const x = Math.round(Math.max(48, Math.min(226, spots[i % spots.length] + Math.sin(T * 0.22 + i * 1.7) * 9)));
    const bob = Math.floor(T * 1.5 + i * 0.7) % 2;
    const [hair, cloth] = cols[i % cols.length];
    // v201：補上衣領、頭髮和眼睛；臉朝著正在走的方向
    const y = 6 - bob, dir = Math.cos(T * 0.22 + i * 1.7) >= 0 ? 1 : -1;
    g.fillStyle = '#2a1a14'; g.fillRect(x - 4, 13, 9, 10); g.fillRect(x - 3, y - 1, 7, 8);
    g.fillStyle = cloth; g.fillRect(x - 3, 13, 7, 10);
    g.fillStyle = '#f0e8d8'; g.fillRect(x - 1, 13, 3, 1); g.fillRect(x, 14, 1, 1);
    g.fillStyle = '#f0c8a0'; g.fillRect(x - 2, y + 2, 5, 5);
    g.fillStyle = hair; g.fillRect(x - 3, y, 7, 2); g.fillRect(dir > 0 ? x - 3 : x + 3, y + 2, 1, 4); g.fillRect(dir > 0 ? x - 2 : x + 2, y + 2, 1, 1); g.fillRect(x - 1, y - 1, 3, 1);
    g.fillStyle = '#2a1a14'; g.fillRect(x - 1 + (dir > 0 ? 1 : 0), y + 4, 1, 1); g.fillRect(x + 1 + (dir > 0 ? 1 : 0), y + 4, 1, 1);
    if (gold && i % 3 === 0) { g.fillStyle = '#e0b048'; g.fillRect(x + 1, y - 2, 2, 1); }   // 頭上的金簪
  }
}

function drawLanterns(g, decor, min) {
  const lv = SCENE.lux || 1;
  // v159：紅燈籠分三級：一對、一整排、一整排再拉一條小燈串
  const ln = DecorLv.lvOf(decor.lantern, 'lantern');
  // v201：四級起讓開柱子、雅座的門、說書台和站在窗邊的人；三級的小燈串（art-08）用同一排位置
  const xs = lv >= 4 ? (ln >= 2 ? [66, 93, 120, 199, 225] : ln === 1 ? [66, 120, 199] : [120]) : ln >= 2 ? [44, 84, 128, 192, 230] : ln === 1 ? [84, 128, 192] : [128];
  const glow = min > 17 * 60 || min < 7 * 60;
  const top = lv >= 4 ? 30 : 0;   // 四級起掛在二樓的樓板下
  for (const x of xs) {
    g.fillStyle = '#3a2418'; g.fillRect(x, top, 1, 34 - top);
    if (glow) Lamp201.add(x, 38, 'big', 22);   // v201：光等整間店變暗以後才畫（art-09 的 Lamp201）
    if (lv >= 5) {   // 宮燈
      g.fillStyle = '#e0b048'; g.fillRect(x - 4, 33, 9, 1); g.fillRect(x - 4, 43, 9, 1);
      g.fillStyle = '#a81a1a'; g.fillRect(x - 3, 34, 7, 9);
      g.fillStyle = '#e84a3a'; g.fillRect(x - 1, 35, 3, 7);
      g.fillStyle = '#e0b048'; g.fillRect(x - 4, 34, 1, 9); g.fillRect(x + 4, 34, 1, 9);
      g.fillStyle = '#c83a2a'; g.fillRect(x - 3, 44, 1, 4); g.fillRect(x, 44, 1, 5); g.fillRect(x + 3, 44, 1, 4);
    } else {
      g.fillStyle = '#c82a2a'; g.fillRect(x - 3, 34, 7, 8);
      g.fillStyle = '#e84a3a'; g.fillRect(x - 2, 35, 5, 6);
      g.fillStyle = '#f0c040'; g.fillRect(x - 3, 33, 7, 1); g.fillRect(x - 3, 42, 7, 1);
      g.fillStyle = '#f0c040'; g.fillRect(x, 43, 1, 3);
    }
  }
  if (ln >= 3) drawLanternString159(g, xs, top, glow, lv, !!decor.goldsign);
}

function drawTable(g, t, noStools) {
  const { x, y, seats, dirty } = t;
  const lv = SCENE.lux || 1;
  const w = seats >= 4 ? 26 : 20;
  g.fillStyle = 'rgba(30,12,4,0.2)'; g.fillRect(x - w / 2 + 1, y + 7, w - 2, 3); g.fillRect(x - w / 2 + 3, y + 10, w - 6, 1);   // v25：桌子的影子
  // 凳子（Sim.draw 會照前後分開畫，直接叫 drawTable 還是連凳子一起畫）
  if (!noStools) {
    Inn201.stool(g, x - w / 2 - 9, y + 2, lv); Inn201.stool(g, x + w / 2 + 3, y + 2, lv);
    if (seats >= 4) { Inn201.stool(g, x - 3, y - 11, lv); Inn201.stool(g, x - 3, y + 12, lv); }
  }
  if (lv >= 5 && seats >= 4) {
    // 天下名樓：大圓桌、紅桌巾、金邊
    const R = [8, 11, 12, 13, 13, 13, 13, 13, 12, 11, 8];
    innRows(g, x, y - 6, R, '#2a1a10');
    innRows(g, x, y - 5, R.slice(1, -1).map(v => v - 1), '#b02a26');
    innRows(g, x, y - 4, [8, 9, 9, 9, 9, 8, 6], '#c83a30');
    g.fillStyle = '#e0b048'; g.fillRect(x - 12, y + 3, 24, 1);
    g.fillStyle = '#8a1a18'; g.fillRect(x - 11, y + 4, 22, 2);
    g.fillStyle = '#3a2418'; g.fillRect(x - 6, y + 6, 2, 3); g.fillRect(x + 4, y + 6, 2, 3);
  } else {
    // 桌面
    g.fillStyle = '#3a2418'; g.fillRect(x - w / 2, y - 6, w, 12);
    g.fillStyle = '#8a5e3c'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 9);
    g.fillStyle = '#a0704a'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 2);
    g.fillStyle = '#b88a5e'; g.fillRect(x - w / 2 + 2, y - 5, w - 6, 1); g.fillStyle = '#6e4a2e'; g.fillRect(x - w / 2 + 1, y + 3, w - 2, 1);   // v25：桌緣高光與厚度
    g.fillStyle = '#3a2418'; g.fillRect(x - w / 2 + 1, y + 6, 2, 3); g.fillRect(x + w / 2 - 3, y + 6, 2, 3);
    if (lv >= 4) {   // 大客棧起鋪上桌巾
      g.fillStyle = '#f0e8d8'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 8);
      g.fillStyle = '#d8ccb4'; g.fillRect(x - w / 2 + 1, y + 3, w - 2, 3);
      g.fillStyle = lv >= 5 ? '#c83a30' : '#a8483a'; g.fillRect(x - 2, y - 5, 4, 11);
      if (lv >= 5) { g.fillStyle = '#e0b048'; g.fillRect(x - w / 2 + 1, y + 5, w - 2, 1); }
    }
  }
  if (dirty) {
    g.fillStyle = '#e8e0d0'; g.fillRect(x - 6, y - 3, 4, 3); g.fillRect(x + 2, y - 2, 4, 3);
    g.fillStyle = '#6a4a2a'; g.fillRect(x - 5, y - 2, 2, 1); g.fillRect(x + 3, y - 1, 2, 1);
    g.fillStyle = '#5a3a20'; g.fillRect(x - 1, y + 1, 3, 1);
  }
}

// 室內燈光（傍晚與夜晚漸暗）
function drawAmbient(g, min) {
  const h = min / 60;
  let a = 0;
  if (h >= 18) a = Math.min(0.28, (h - 18) * 0.14);
  if (h < 7.5) a = 0.2;
  if (a > 0) { g.fillStyle = `rgba(30,20,60,${a})`; g.fillRect(0, 0, 320, 180); }
  Lamp201.flush(g, min);   // v201：變暗以後才畫燈籠的光
}
