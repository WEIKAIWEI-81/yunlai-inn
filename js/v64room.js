// ============================================================
//  v64 客房內景：按住下方客房欄的一間房，遊戲畫面右下角跳出房裡的樣子
//  ・住客在房裡做的事跟時間有關：晚上越晚睡著的人越多；白天喝茶、看書、做自己的事
//  ・家具跟著客棧等級換：一級是破木桌椅和普通木床，越往上越講究
//  ・手機：按住才顯示、放開就收（按著可以滑到別間）；滑鼠：停在房間上就顯示
//  ・順便：遊戲裡的字不能被選取（手機上點著不放也不會跳出選取框）
// ============================================================
const NUM64 = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六'];

// —— 各級客房的樣子 ——
const TIER64 = [null,
  { // 一級 簡陋小店：破木牆、窗紙破洞、草蓆床、歪腳桌
    wall: 'plank', wallC: '#6b4a2f', wallL: '#4f3520', wallH: '#7d5a3a', base: '#3a2416',
    floor: '#85603e', floorL: '#674829',
    wood: '#7a5636', woodD: '#553a22', woodH: '#93693f',
    sheet: '#c9b77d', sheetL: '#a8955c', straw: true,
    quilt: '#77879a', quiltD: '#5a6a7c', qpat: 'patch', qpatC: '#a08a5a', pillow: '#d4c9ae',
    win: 'paper', winF: '#4a3020', bed: 'plain', crude: true, table: 'plain', stool: 'plain', lamp: 'oil', store: 'chest',
    cup: '#b8a888', pot: '#8a5a3a', shoe: '#4a3424', deco: ['crack', 'web', 'bucket'] },
  { // 二級 溫馨食肆：牆板補好了、花被子、小櫃子、盆栽
    wall: 'plank', wallC: '#8a6441', wallL: '#6e4d30', wallH: '#9a7450', base: '#4a3020',
    floor: '#976a45', floorL: '#7a5233',
    wood: '#8a5e38', woodD: '#633f22', woodH: '#a8784a',
    sheet: '#ece2cc', sheetL: '#cfc2a6',
    quilt: '#b65446', quiltD: '#8e3c30', qpat: 'flower', qpatC: '#f2d290', pillow: '#f2e8d2',
    win: 'cross', winF: '#5a3a22', bed: 'plain', table: 'plain', stool: 'plain', lamp: 'oil', store: 'cabinet',
    cup: '#e4dccc', pot: '#7a4a30', shoe: '#4a3424', deco: ['calendar', 'plant'] },
  { // 三級 熱鬧酒家：白粉牆、木樑、蚊帳床、地毯、字畫、紙燈籠
    wall: 'plaster', wallC: '#e4d6b8', wallH: '#d4c4a2', beam: '#6e4226', wains: '#8a5a36', base: '#4a2c18',
    floor: '#a67550', floorL: '#88593a',
    wood: '#8e5a34', woodD: '#643c20', woodH: '#b07a48',
    sheet: '#f0eadc', sheetL: '#d4ccb8',
    quilt: '#4a76a0', quiltD: '#345678', qpat: 'wave', qpatC: '#dfe9f2', pillow: '#f6f0e2',
    win: 'grid', winF: '#6e4226', bed: 'net', table: 'plain', stool: 'plain', lamp: 'lantern', lanternC: '#f0e2c0', store: 'wardrobe',
    rug: '#a8402e', rugB: '#e0b060', cup: '#eef0f2', cupR: '#4a6aa0', pot: '#e8ecf0', potR: '#4a6aa0', shoe: '#3a2a20', deco: ['scroll', 'plant'] },
  { // 四級 大客棧：架子床紅帳、圓桌鼓凳、山水畫、屏風、腳踏
    wall: 'plaster', wallC: '#eee0c4', wallH: '#e0d0b0', beam: '#7a3a22', wains: '#7a3e24', base: '#3e1c10',
    floor: '#aa7650', floorL: '#8a5a38',
    wood: '#7a3a22', woodD: '#55240f', woodH: '#9a5434',
    sheet: '#f4eee2', sheetL: '#d8d0be',
    quilt: '#c44848', quiltD: '#9a3030', qpat: 'border', qpatC: '#e8c060', pillow: '#f8e6c0',
    win: 'grid', winF: '#7a3a22', bed: 'canopy', post: '#6a3020', curtain: '#b0303a', curtainD: '#82202a', trim: '#e8c060',
    table: 'round', stool: 'drum', lamp: 'lantern', lanternC: '#d84030', store: 'wardrobe',
    rug: '#8a3a2a', rugB: '#d8b060', screen: 'hill', cup: '#eef0f2', cupR: '#4a6aa0', pot: '#e8ecf0', potR: '#4a6aa0', shoe: '#7a2020', deco: ['painting', 'footstool'] },
  { // 五級 天下名樓：紅漆金紋、金柱架子床、紅桌巾、玉瓶、宮燈、圓窗
    wall: 'lacquer', wallC: '#8c2a24', wallH: '#a0362e', gold: '#d8a840', wains: '#4a1610', base: '#2a0c08',
    floor: '#b07a50', floorL: '#8a5634', polish: true,
    wood: '#8a2a20', woodD: '#5a1410', woodH: '#b04030',
    sheet: '#fbf3e0', sheetL: '#e0d4b8',
    quilt: '#d84a3a', quiltD: '#a83020', qpat: 'gold', qpatC: '#f0c850', pillow: '#f8d880',
    win: 'round', winF: '#c8982e', bed: 'canopy', post: '#c8982e', curtain: '#a01e2a', curtainD: '#741420', trim: '#f0c850',
    table: 'cloth', cloth: '#b02828', stool: 'drum', lamp: 'palace', store: 'wardrobe',
    rug: '#9a2a2a', rugB: '#e8b848', screen: 'peony', cup: '#f4f0e4', cupR: '#d8a840', pot: '#f4f0e4', potR: '#d8a840', shoe: '#a02020', deco: ['goldart', 'vase', 'footstool'] },
  { // 六級 雲來仙樓：紫牆雲紋、紫帳仙床、香爐、浮在空中的燈、仙鶴屏風
    wall: 'cloud', wallC: '#3a2c5c', wallH: '#54468a', gold: '#e0c060', wains: '#241a3e', base: '#140e24',
    floor: '#5e3e3a', floorL: '#462c28', polish: true,
    wood: '#3e2a52', woodD: '#281a38', woodH: '#5a4478',
    sheet: '#f4f0ff', sheetL: '#d6d0ec',
    quilt: '#e6e0fa', quiltD: '#b8aee0', qpat: 'cloud', qpatC: '#a898d8', pillow: '#d8ccf4',
    win: 'round', winF: '#e0c060', bed: 'canopy', post: '#e0c060', curtain: '#6a4aa8', curtainD: '#4a3080', trim: '#f0d878',
    table: 'round', stool: 'drum', lamp: 'orb', store: 'wardrobe', goldEdge: true,
    rug: '#4a3a7a', rugB: '#e0c060', screen: 'crane', cup: '#f4f4ff', cupR: '#a898d8', pot: '#f4f4ff', potR: '#a898d8', shoe: '#5a3a90', deco: ['cloudart', 'incense', 'footstool', 'motes'] },
];

// —— 住客在房裡做什麼 ——
const ACT64 = {
  scholar: ['read', 'write', 'tea'], wanderer: ['sword', 'tea'], taoist: ['meditate', 'tea'], merchant: ['count', 'tea'],
  lady: ['embroider', 'tea'], official: ['docs', 'tea'], traveler: ['soak', 'tea'], critic: ['taste', 'write'], immortal: ['meditate', 'tea'],
};
const VERB64 = { tea: '在喝茶', read: '在看書', write: '在寫字', sword: '在擦劍', meditate: '在打坐', count: '在打算盤', embroider: '在繡花', docs: '在看公文', soak: '在泡腳', taste: '在嚐點心', pack: '在收拾行李' };

const Room64 = {
  W: 104, H: 66,
  el: null, cv: null, g: null, ri: -1, mode: '', raf: 0, last: -1, hoverT: 0, _h: '', _c: '',

  // ---------- 畫面元件 ----------
  ensure() {
    if (typeof document === 'undefined') return false;
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return false;
    if (!Room64.el || !Room64.el.isConnected) {
      const d = document.createElement('div');
      d.id = 'room64';
      d.innerHTML = '<div class="r64-h"></div><canvas width="104" height="66"></canvas><div class="r64-c"></div>';
      wrap.appendChild(d);
      Room64.el = d; Room64.cv = d.querySelector('canvas'); Room64.g = Room64.cv.getContext('2d');
      Room64.g.imageSmoothingEnabled = false;
      Room64._h = Room64._c = '';
    }
    return true;
  },
  place() {
    const sc = document.getElementById('scene'), el = Room64.el;
    if (!sc || !el) return;
    const L = sc.offsetLeft, T = sc.offsetTop, W = sc.offsetWidth, H = sc.offsetHeight;
    const w = Math.round(W * 0.36), m = Math.max(2, Math.round(W * 0.012));
    el.style.width = w + 'px';
    el.style.fontSize = Math.max(10, Math.min(15, Math.round(w * 0.075))) + 'px';
    el.style.left = (L + W - w - m) + 'px';
    el.style.top = Math.max(T + m, T + H - el.offsetHeight - m) + 'px';
  },
  show(ri, mode) {
    if (typeof G === 'undefined' || !G || !G.rooms || !G.rooms[ri] || !Room64.ensure()) return;
    const was = !!Room64.mode;
    Room64.ri = ri; Room64.mode = mode; Room64.last = -1;
    if (!was) { Room64.el.classList.remove('on'); void Room64.el.offsetWidth; }
    Room64.el.classList.add('on');
    Room64.draw(Room64.now());
    Room64.place();
    document.querySelectorAll('.rm.r64on').forEach(x => x.classList.remove('r64on'));
    const c = document.querySelector(`#rooms-strip .rm[data-ri="${ri}"]`);
    if (c) c.classList.add('r64on');
    if (mode === 'touch' && typeof Tip33 !== 'undefined') Tip33.hide();
    if (!Room64.raf) Room64.raf = requestAnimationFrame(Room64.tick);
  },
  hide() {
    clearTimeout(Room64.hoverT);
    Room64.mode = ''; Room64.ri = -1;
    if (Room64.raf) { cancelAnimationFrame(Room64.raf); Room64.raf = 0; }
    if (Room64.el) Room64.el.classList.remove('on');
    document.querySelectorAll('.rm.r64on').forEach(x => x.classList.remove('r64on'));
  },
  now() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; },
  tick() {
    Room64.raf = 0;
    if (!Room64.mode) return;
    const strip = document.getElementById('rooms-strip');
    if (!strip || !strip.offsetParent || !G) return Room64.hide();
    if (Room64.mode === 'hover' && !document.querySelector('#rooms-strip .rm[data-ri]:hover')) return Room64.hide();
    const t = Room64.now(), f = Math.floor(t * 10);
    if (f !== Room64.last) { Room64.last = f; Room64.draw(t); if (f % 5 === 0) Room64.place(); }
    Room64.raf = requestAnimationFrame(Room64.tick);
  },

  // ---------- 現在幾點、天氣 ----------
  env() {
    const ph = typeof Game !== 'undefined' ? Game.phase : '';
    let min = 21 * 60;
    if (ph === 'night') min = typeof State !== 'undefined' && State.nightNow ? State.nightNow() : 21 * 60;
    else if (ph === 'evening') min = 20 * 60 + 30;
    else if (ph === 'business') min = typeof Sim !== 'undefined' && Sim.t ? Sim.t : 12 * 60;
    else if (ph === 'prep') min = 7 * 60;
    const hh = ((min % 1440) + 1440) % 1440;
    return { ph, min, night: hh >= 19 * 60 || hh < 5 * 60 + 30, sky: typeof sceneSkyColor === 'function' ? sceneSkyColor(hh) : '#2a2a5a', weather: G.weather || '', lv: Math.max(1, Math.min(6, G.innLevel || 1)) };
  },
  hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return n >>> 0; },

  // ---------- 房裡現在的情形：誰在、在做什麼 ----------
  plan(ri, E) {
    const r = G.rooms[ri], P = { state: 'free', people: [], cap: '空房', bundle: false };
    if (!r) return P;
    if (typeof r.occ === 'string' && r.occ.startsWith('L:')) {   // 傳說人物來訪
      const id = r.occ.slice(2), d = typeof COMPANIONS !== 'undefined' ? COMPANIONS[id] : null, look = typeof LOOKS !== 'undefined' ? LOOKS[id] : null;
      const nm = d ? (typeof Mask !== 'undefined' ? Mask.t(d.name) : d.name) : '貴客';
      P.state = 'lodger';
      const asleep = E.ph === 'night' && E.min >= 23 * 60 + 30;
      if (look) P.people.push(asleep ? { look, pose: 'bed' } : { look, pose: 'B', act: 'tea' });
      P.cap = `✦ ${nm}${asleep ? '睡著了' : VERB64.tea}`;
      return P;
    }
    const l = r.occ != null && G.lodgers ? G.lodgers.find(x => x.id === r.occ) : null;
    if (!l) {
      if (r.hold) { P.state = 'hold'; P.cap = '已訂下，留給貴客'; }
      else if (r.dirty) { P.state = 'dirty'; P.cap = '還沒打掃'; }
      return P;
    }
    P.state = 'lodger';
    const nm = l.name || '住客';
    const looks = (l.looks && l.looks.length ? l.looks : [l.look]).filter(Boolean);
    const n = Math.max(1, Math.min(3, l.size || looks.length || 1));
    const lk = (i) => looks[i % looks.length] || l.look;
    // 營業時間下樓吃飯、出門的住客
    if (E.ph === 'business' && typeof Sim !== 'undefined' && Array.isArray(Sim.parties) && Sim.parties.some(p => p && p.lodger && (p.lodger === l || p.lodger.id === l.id))) {
      P.bundle = true; P.cap = `${nm}下樓去了`; return P;
    }
    const h = Room64.hash((l.id || 1) * 131 + (G.day || 0) * 17);
    const bed = 22 * 60 + (h % 7) * 18 + (l.type === 'traveler' ? -30 : l.type === 'scholar' || l.type === 'critic' ? 25 : 0);
    let asleep = false;
    if (E.ph === 'night') asleep = E.min >= bed;
    else if (E.ph === 'prep') asleep = h % 4 === 0 && !l.checkout;   // 還在賴床
    else if (E.ph === 'business') asleep = h % 9 === 0;              // 午睡
    if (asleep) {
      for (let i = 0; i < n; i++) P.people.push({ look: lk(i), pose: i < 2 ? 'bed' : 'mat' });
      P.cap = n > 1 ? `${nm}他們都睡了` : `${nm}睡著了`;
      return P;
    }
    const pool = ACT64[l.type] || ['tea'];
    let act = pool[(h >>> 3) % pool.length];
    if (l.checkout && E.ph === 'prep') act = 'pack';
    const chat = n >= 2 && act !== 'pack' && (h >>> 6) % 2 === 0;
    if (chat) {
      P.people.push({ look: lk(0), pose: 'B', act: 'tea', talk: 0 }, { look: lk(1), pose: 'R', act: 'tea', talk: 1 });
      if (n > 2) P.people.push({ look: lk(2), pose: 'bed' });
      P.cap = `${nm}和同伴在聊天`;
      return P;
    }
    const seat = act === 'meditate' ? 'C' : act === 'sword' || act === 'soak' ? 'R' : 'B';
    P.people.push({ look: lk(0), pose: seat, act, aura: l.type === 'immortal' ? '#ffe8a0' : '#a8d8ff' });
    let slept = false, inBed = 0, seatFree = seat === 'R' ? 'B' : 'L';
    for (let i = 1; i < n; i++) {
      if (i === 1 && (h >>> 9) % 2 === 0 && seat !== 'C') { P.people.push({ look: lk(i), pose: seatFree, act: 'tea' }); seatFree = ''; }
      else if (inBed < 2) { P.people.push({ look: lk(i), pose: 'bed' }); inBed++; slept = true; }
      else if (seat !== 'C') P.people.push({ look: lk(i), pose: 'mat' });
      else if (seatFree) { P.people.push({ look: lk(i), pose: seatFree, act: 'tea' }); seatFree = ''; }
    }
    P.cap = `${nm}${VERB64[act] || VERB64.tea}${slept ? '，同伴先睡了' : ''}`;
    return P;
  },

  // ---------- 畫 ----------
  draw(t) {
    const g = Room64.g;
    if (!g || !G) return;
    const E = Room64.env(), T = TIER64[E.lv] || TIER64[1], ri = Room64.ri;
    const PL = Room64.plan(ri, E);
    const head = `雲來${NUM64[ri] || (ri + 1)}號房`;
    if (head !== Room64._h) { Room64.el.querySelector('.r64-h').textContent = head; Room64._h = head; }
    if (PL.cap !== Room64._c) { Room64.el.querySelector('.r64-c').textContent = PL.cap; Room64._c = PL.cap; }
    g.clearRect(0, 0, Room64.W, Room64.H);
    try { Room64.paint(g, T, E, PL, t, Room64.hash(ri * 977 + 13)); } catch (e) { }
  },
  paint(g, T, E, PL, t, seed) {
    const D = Draw64, W = Room64.W, H = Room64.H;
    const sleepers = PL.people.filter(p => p.pose === 'bed');
    const mat = PL.people.find(p => p.pose === 'mat');
    const B = PL.people.find(p => p.pose === 'B'), L = PL.people.find(p => p.pose === 'L'), Rr = PL.people.find(p => p.pose === 'R'), C = PL.people.find(p => p.pose === 'C');
    const awake = PL.people.some(p => p.pose !== 'bed' && p.pose !== 'mat');
    const lit = E.night && awake;
    PL.night = E.night;
    // 牆、窗、牆上的東西
    D.wall(g, T);
    D.win(g, T, E, t);
    D.wallDeco(g, T, t);
    D.lamp(g, T, t, lit, 'hang');
    // 地板、地毯、櫃子
    D.floor(g, T);
    if (T.rug) D.rug(g, T);
    D.store(g, T);
    // 床
    D.bed(g, T, PL.state, sleepers, t);
    // 桌子：坐在桌子後面的人先畫，再畫桌子蓋住下半身
    if (B) D.sitBehind(g, B, t);
    D.table(g, T);
    D.tableTop(g, T, PL, B, t, lit);
    // 凳子和坐在凳子上的人
    D.stool(g, T, 44, 46);
    D.stool(g, T, 81, 46);
    if (L) D.sitStool(g, T, L, 44, 46, t);
    if (Rr) D.sitStool(g, T, Rr, 81, 46, t);
    if (C) D.meditate(g, C, t);
    if (mat) D.mat(g, T, mat, t);
    // 前景擺設
    D.frontDeco(g, T, t);
    // 光線：晚上暗下來，有人醒著就點燈
    if (E.night) {
      g.fillStyle = lit ? 'rgba(18,16,48,0.30)' : 'rgba(10,10,36,0.44)';
      g.fillRect(0, 0, W, H);
      if (!lit) { g.fillStyle = 'rgba(200,215,255,0.10)'; g.beginPath(); g.moveTo(40, 16); g.lineTo(56, 16); g.lineTo(72, 52); g.lineTo(52, 52); g.closePath(); g.fill(); }
      else D.glow(g, T, t);
    } else {
      g.fillStyle = 'rgba(255,248,220,0.09)'; g.beginPath(); g.moveTo(40, 16); g.lineTo(56, 16); g.lineTo(74, 54); g.lineTo(52, 54); g.closePath(); g.fill();
    }
    D.lamp(g, T, t, lit, 'flame');
    // 最上層：打呼、說話泡泡、熱氣、亮點
    sleepers.forEach((p, i) => D.zz(g, sleepers.length === 1 ? 16 : i ? 22 : 11, 18, t + i * 0.7));
    if (mat) D.zz(g, 67, 47, t + 1.3);
    PL.people.forEach(p => { if (p.talk != null && Math.floor(t / 1.8) % 2 === p.talk) D.bubble(g, p.pose === 'B' ? 66 : 77, p.pose === 'B' ? 20 : 30, t); });
    if (T.deco.includes('motes')) D.motes(g, t);
  },
};

// —— 像素小工具 ——
const Draw64 = (() => {
  const P = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const sh = (c, a) => PX.shade(c, a);
  const sprCache = new Map();
  const sprOf = (look, bare) => {
    if (!look) return null;
    if (!bare) return getCharSprite(look).idle;
    const key = JSON.stringify(look);
    const ROOM_HATS101 = ['hat', 'scholarcap', 'cap', 'wusha', 'hood', 'veil'];   // v101：新的帽子在房裡也摘下來
    if (!sprCache.has(key)) sprCache.set(key, getCharSprite(Object.assign({}, look, { style: (look.style || ['short']).filter(s => !ROOM_HATS101.includes(s)) })).idle);
    return sprCache.get(key);
  };
  const skinOf = (look) => look.skin || '#f6d3b3';
  const bobOf = (t, ph) => (Math.floor(t * 0.7 + ph * 3) % 5 === 0 ? 1 : 0);
  const shut = (g, look, x0, y0) => {   // 閉眼：蓋住眼睛，畫兩道眼線
    const s = skinOf(look), lash = sh(s, -0.55);
    P(g, s, x0 + 3, y0 + 7, 6, 2);
    P(g, lash, x0 + 3, y0 + 8, 2, 1); P(g, lash, x0 + 7, y0 + 8, 2, 1);
  };
  const steam = (g, x, y, t) => {
    for (let i = 0; i < 2; i++) {
      const p = (t * 0.7 + i * 0.5) % 1;
      g.globalAlpha = 0.75 * (1 - p);
      P(g, '#ffffff', x + Math.round(Math.sin((t + i) * 3) * 0.8), y - 1 - Math.round(p * 6));
    }
    g.globalAlpha = 1;
  };

  const D = {
    wall(g, T) {
      const W = 104;
      P(g, T.wallC, 0, 0, W, 20);
      if (T.wall === 'plank') {
        for (let x = 3; x < W; x += 7) P(g, T.wallL, x, 0, 1, 19);
        for (let i = 0; i < 10; i++) P(g, T.wallH, (i * 37 + 5) % 100 + 1, (i * 23 + 3) % 15 + 2, 2, 1);
        if (T.crude) {   // 一級：牆上一道裂縫
          const c = '#2a1a10';
          [[33, 2], [34, 3], [34, 4], [33, 5], [33, 6], [34, 7], [35, 8], [35, 9], [36, 10]].forEach(([x, y]) => P(g, c, x, y));
        }
      } else if (T.wall === 'plaster') {
        for (let i = 0; i < 46; i++) P(g, T.wallH, (i * 53) % W, (i * 29) % 12 + 2);
        P(g, T.beam, 0, 0, W, 2);
        P(g, T.beam, 0, 0, 2, 20); P(g, T.beam, W - 2, 0, 2, 20);
        P(g, T.wains, 0, 13, W, 6); P(g, sh(T.wains, 0.2), 0, 13, W, 1);
        for (let x = 6; x < W - 4; x += 10) P(g, sh(T.wains, -0.25), x, 14, 1, 4);
      } else if (T.wall === 'lacquer') {
        for (let y = 3, r = 0; y < 12; y += 4, r++) for (let x = (r % 2) * 4; x < W; x += 8) { P(g, T.gold, x + 1, y); P(g, T.gold, x, y + 1); P(g, T.gold, x + 2, y + 1); P(g, T.gold, x + 1, y + 2); }
        P(g, T.gold, 0, 1, W, 1);
        P(g, T.wains, 0, 13, W, 6); P(g, T.gold, 0, 13, W, 1);
        for (let x = 4; x < W; x += 12) { P(g, sh(T.wains, 0.18), x, 15, 8, 3); P(g, T.gold, x + 3, 16, 2, 1); }
      } else if (T.wall === 'cloud') {
        [[4, 4], [22, 9], [62, 3], [70, 9], [86, 5], [12, 11], [94, 10]].forEach(([x, y]) => {
          P(g, T.wallH, x + 1, y, 2, 1); P(g, T.wallH, x, y + 1, 1, 1); P(g, T.wallH, x + 3, y + 1, 2, 1); P(g, T.wallH, x + 1, y + 2, 4, 1);
        });
        P(g, T.gold, 0, 1, W, 1);
        P(g, T.wains, 0, 13, W, 6); P(g, T.gold, 0, 13, W, 1); P(g, T.gold, 0, 18, W, 1);
      }
      P(g, T.base, 0, 19, W, 1);
    },
    sky(g, x, y, w, h, E, t) {
      P(g, E.sky, x, y, w, h);
      if (E.night) {
        const mx = x + w - 6, my = y + 2;
        P(g, '#fff3c4', mx + 1, my, 2, 1); P(g, '#fff3c4', mx, my + 1, 4, 2); P(g, '#fff3c4', mx + 1, my + 3, 2, 1);
        [[2, 2], [6, 6], [4, 9], [9, 3], [12, 9]].forEach(([a, b], i) => { if ((Math.floor(t * 1.3) + i) % 3) P(g, '#ffffff', x + a, y + b); });
      } else if (E.weather !== 'rain' && E.weather !== 'snow') {
        const cx = x + Math.round((t * 1.2) % (w + 10)) - 7;
        g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(cx, y + 4, 6, 1); g.fillRect(cx + 1, y + 3, 3, 1);
      }
      if (E.weather === 'rain') {
        g.fillStyle = 'rgba(190,210,240,0.85)';
        for (let i = 0; i < 7; i++) { const a = (i * 7 + Math.floor(t * 18)) % (h + 2); g.fillRect(x + (i * 5) % w, y + a - 2, 1, 2); }
      } else if (E.weather === 'snow') {
        g.fillStyle = '#ffffff';
        for (let i = 0; i < 7; i++) { const a = (i * 5 + t * 3) % (h + 1); g.fillRect(x + ((i * 5 + Math.round(Math.sin(t + i) * 1.2)) % w + w) % w, y + Math.floor(a), 1, 1); }
      }
    },
    win(g, T, E, t) {
      if (T.win === 'round') {
        const cx = 48, cy = 9, r = 7;
        for (let yy = -r - 1; yy <= r + 1; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) {
          const d = Math.hypot(xx, yy);
          if (d <= r + 1.2 && d > r - 0.4) P(g, T.winF, cx + xx, cy + yy);
        }
        g.save(); g.beginPath(); g.arc(cx + 0.5, cy + 0.5, r - 0.4, 0, Math.PI * 2); g.clip();
        D.sky(g, cx - r, cy - r, 2 * r + 1, 2 * r + 1, E, t);
        P(g, T.winF, cx - r, cy + 2, 2 * r + 1, 1); P(g, T.winF, cx - 2, cy - r, 1, 2 * r + 1); P(g, T.winF, cx + 3, cy - r, 1, r + 3);
        g.restore();
        P(g, sh(T.winF, 0.15), cx - 9, cy + r + 2, 19, 1);
        return;
      }
      const x = 40, y = 3, w = 16, h = 12;
      P(g, T.winF, x - 1, y - 1, w + 2, h + 2);
      if (T.win === 'paper') {   // 一級：窗紙破了幾個洞，從洞裡看得到外面
        P(g, '#cdbf9d', x, y, w, h);
        P(g, '#bcae8a', x + 2, y + 7, 3, 2); P(g, '#bcae8a', x + 12, y + 1, 2, 2);
        g.save(); g.beginPath(); g.rect(x + 9, y + 1, 4, 3); g.rect(x + 10, y + 4, 2, 1); g.rect(x + 2, y + 9, 3, 2); g.clip();
        D.sky(g, x, y, w, h, E, t); g.restore();
        P(g, '#e6dcc0', x + 8, y + 1, 1, 3); P(g, '#e6dcc0', x + 13, y + 2, 1, 2); P(g, '#e6dcc0', x + 5, y + 9, 1, 1);
        P(g, T.winF, x + 7, y, 1, h); P(g, T.winF, x, y + 5, w, 1);
      } else {
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); D.sky(g, x, y, w, h, E, t); g.restore();
        if (T.win === 'cross') { P(g, T.winF, x + 7, y, 1, h); P(g, T.winF, x, y + 5, w, 1); }
        else { for (let i = 3; i < w; i += 4) P(g, T.winF, x + i, y, 1, h); for (let j = 3; j < h; j += 4) P(g, T.winF, x, y + j, w, 1); }
      }
      P(g, sh(T.winF, 0.18), x - 2, y + h + 1, w + 4, 1);
    },
    wallDeco(g, T, t) {
      const d = T.deco;
      if (d.includes('web')) {   // 角落的蜘蛛網
        g.globalAlpha = 0.7;
        for (let i = 0; i < 7; i++) P(g, '#b8b0a0', 103 - i, i);
        P(g, '#b8b0a0', 97, 0, 7, 1); P(g, '#b8b0a0', 103, 0, 1, 7);
        P(g, '#b8b0a0', 99, 2, 3, 1); P(g, '#b8b0a0', 101, 2, 1, 3);
        g.globalAlpha = 1;
        const sy = 6 + Math.round(Math.sin(t * 1.5) * 1.5);
        P(g, '#d0c8b8', 99, 3, 1, sy - 3); P(g, '#2a2020', 99, sy, 1, 1);
      }
      if (d.includes('calendar')) {
        P(g, '#3a3a3a', 66, 3); P(g, '#c83a2a', 64, 4, 6, 8); P(g, '#f4ead0', 65, 6, 4, 5);
        P(g, '#2a2a2a', 66, 7, 2, 1); P(g, '#2a2a2a', 66, 9, 2, 1);
      }
      if (d.includes('scroll')) {
        P(g, '#3a2a20', 68, 0, 1, 2); P(g, '#5a3a20', 64, 2, 9, 1);
        P(g, '#f2ecdc', 65, 3, 7, 12); P(g, '#8aa0b0', 65, 3, 7, 1);
        P(g, '#202020', 67, 5, 3, 1); P(g, '#202020', 68, 6, 1, 3); P(g, '#202020', 67, 10, 3, 1); P(g, '#202020', 68, 11, 1, 2);
        P(g, '#5a3a20', 64, 15, 9, 1);
      }
      if (d.includes('painting')) {
        P(g, '#5a2a18', 59, 3, 17, 10); P(g, '#efe6cc', 60, 4, 15, 8);
        P(g, '#6a8a7a', 61, 8, 4, 3); P(g, '#5a7a6a', 63, 6, 3, 5); P(g, '#7a9a8a', 67, 7, 5, 4); P(g, '#4a6a5a', 69, 5, 2, 6);
        P(g, '#d04030', 72, 5); P(g, '#9ab8c8', 60, 11, 15, 1);
      }
      if (d.includes('goldart')) {
        P(g, '#d8a840', 59, 3, 17, 10); P(g, '#2a0c08', 60, 4, 15, 8);
        P(g, '#e05070', 63, 6, 3, 3); P(g, '#f490b0', 64, 7); P(g, '#e05070', 69, 7, 2, 2); P(g, '#f490b0', 70, 7);
        P(g, '#4a8a4a', 62, 9, 11, 1); P(g, '#4a8a4a', 66, 8, 1, 2);
      }
      if (d.includes('cloudart')) {
        P(g, '#e0c060', 60, 3, 15, 10); P(g, '#1a1430', 61, 4, 13, 8);
        P(g, '#f4f0d0', 66, 5, 3, 3); P(g, '#f4f0d0', 65, 6, 5, 1);
        P(g, '#8070c0', 62, 9, 11, 1); P(g, '#8070c0', 64, 10, 6, 1);
      }
    },
    floor(g, T) {
      P(g, T.floor, 0, 20, 104, 46);
      for (let y = 20, r = 0; y < 66; y += 6, r++) {
        P(g, T.floorL, 0, y, 104, 1);
        for (let x = (r % 2) * 13; x < 104; x += 26) P(g, T.floorL, x, y, 1, 6);
        for (let x = (r % 2) * 13 - 26, i = 0; x < 104; x += 26, i++) {
          const k = (r * 7 + i * 13) % 5;
          if (k === 0) { g.fillStyle = 'rgba(255,236,200,0.08)'; g.fillRect(x + 1, y + 1, 25, 5); }
          else if (k === 3) { g.fillStyle = 'rgba(40,20,0,0.10)'; g.fillRect(x + 1, y + 1, 25, 5); }
        }
      }
      if (T.crude) { P(g, sh(T.floor, -0.3), 76, 57, 12, 1); P(g, sh(T.floor, 0.12), 76, 56, 12, 1); }   // 一塊翹起來的地板
      if (T.polish) { g.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 5; i++) g.fillRect(8 + i * 20, 28 + ((i * 11) % 28), 8, 1); }
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 20, 104, 2);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, 0, 2, 66); g.fillRect(102, 0, 2, 66);
    },
    rug(g, T) {
      P(g, T.rugB, 38, 43, 50, 19); P(g, T.rug, 39, 44, 48, 17);
      P(g, T.rugB, 41, 46, 44, 1); P(g, T.rugB, 41, 58, 44, 1); P(g, T.rugB, 41, 46, 1, 13); P(g, T.rugB, 84, 46, 1, 13);
      P(g, T.rugB, 61, 51, 4, 3); P(g, T.rugB, 62, 50, 2, 5);
    },
    store(g, T) {
      if (T.store === 'chest') {
        P(g, T.woodD, 88, 22, 14, 10); P(g, T.wood, 88, 22, 14, 8); P(g, T.woodH, 88, 22, 14, 1);
        P(g, '#4a4a4a', 88, 25, 14, 1); P(g, '#4a4a4a', 91, 22, 1, 8); P(g, '#4a4a4a', 98, 22, 1, 8);
        P(g, '#c8a040', 94, 25, 2, 2);
      } else if (T.store === 'cabinet') {
        P(g, '#c8b890', 92, 6, 3, 3); P(g, '#a89870', 92, 6, 3, 1);
        P(g, T.woodD, 89, 9, 13, 23); P(g, T.wood, 90, 10, 11, 20); P(g, T.woodH, 89, 9, 13, 1);
        P(g, T.woodD, 95, 11, 1, 18); P(g, '#c8a040', 94, 20); P(g, '#c8a040', 96, 20);
      } else {
        const gold = T.gold || '#d8b048';
        P(g, T.woodD, 88, 3, 14, 29); P(g, T.wood, 89, 4, 12, 26); P(g, T.woodH, 87, 3, 16, 1);
        P(g, T.woodD, 94, 5, 1, 24);
        P(g, sh(T.wood, 0.1), 90, 6, 3, 9); P(g, sh(T.wood, 0.1), 96, 6, 3, 9); P(g, sh(T.wood, -0.1), 90, 17, 3, 10); P(g, sh(T.wood, -0.1), 96, 17, 3, 10);
        P(g, gold, 93, 15, 1, 3); P(g, gold, 95, 15, 1, 3);
        if (T.gold) { P(g, gold, 88, 3, 14, 1); P(g, gold, 88, 30, 14, 1); }
        P(g, T.woodD, 89, 32, 2, 1); P(g, T.woodD, 99, 32, 2, 1);
      }
    },
    // —— 床：床頭、床板、枕頭、睡著的人、被子、床架、帳子 ——
    bed(g, T, state, sleepers, t) {
      const x = 3, w = 28;
      if (T.bed === 'canopy') { P(g, T.post, x, 2, 1, 20); P(g, T.post, x + w - 1, 2, 1, 20); }
      // 床頭板
      P(g, T.woodD, x, 11, w, 11); P(g, T.wood, x + 1, 12, w - 2, 9); P(g, T.woodH, x, 11, w, 1);
      if (T.crude) { for (let xx = x + 7; xx < x + w - 1; xx += 7) P(g, T.woodD, xx, 12, 1, 9); P(g, '#2a1a10', x + 3, 14); P(g, '#2a1a10', x + w - 4, 14); }
      else { P(g, sh(T.wood, -0.18), x + 4, 13, w - 8, 6); P(g, sh(T.wood, 0.1), x + 5, 14, w - 10, 4); if (T.gold || T.goldEdge) P(g, T.trim, x + 12, 15, 4, 2); }
      // 床板、床單
      P(g, T.sheetL, x + 1, 21, w - 2, 24); P(g, T.sheet, x + 2, 21, w - 4, 23);
      if (T.straw) for (let yy = 23; yy < 44; yy += 3) P(g, T.sheetL, x + 2, yy, w - 4, 1);
      const pil = (px, pw) => { P(g, T.pillow, px, 22, pw, 4); P(g, sh(T.pillow, -0.18), px, 25, pw, 1); P(g, sh(T.pillow, 0.15), px + 1, 22, pw - 2, 1); };
      const n = sleepers.length;
      if (state === 'dirty') {
        P(g, T.pillow, 14, 23, 9, 3); P(g, sh(T.pillow, -0.18), 14, 25, 9, 1);
        P(g, T.quilt, 7, 27, 17, 5); P(g, T.quilt, 4, 31, 24, 8); P(g, T.quilt, 9, 38, 17, 5);
        P(g, T.quiltD, 4, 38, 8, 1); P(g, T.quiltD, 12, 33, 9, 1); P(g, sh(T.quilt, 0.2), 9, 29, 6, 1); P(g, sh(T.quilt, 0.2), 15, 35, 7, 1);
        P(g, T.sheetL, 6, 43, 10, 1);
      } else if (n) {
        if (n === 1) pil(9, 15); else { pil(5, 11); pil(18, 11); }
        const cxs = n === 1 ? [16] : [11, 22];
        sleepers.forEach((p, i) => {
          const s = sprOf(p.look, true); if (!s) return;
          const x0 = cxs[i] - 6, y0 = 19;
          g.drawImage(s, 0, 0, 12, 10, x0, y0, 12, 10);
          shut(g, p.look, x0, y0);
        });
        // 被子
        const br = Math.floor(t * 0.6) % 2;
        P(g, T.quiltD, 4, 30, 26, 15); P(g, T.quilt, 4, 30, 26, 13);
        D.qpat(g, T, 4, 30, 26, 13);
        cxs.forEach(cx => { g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(cx - 4, 32 - br, 8, 9 + br); g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(cx - 5, 33, 1, 8); g.fillRect(cx + 4, 33, 1, 8); });
        P(g, T.sheet, 4, 28, 26, 2); P(g, T.sheetL, 4, 29, 26, 1);
      } else {   // 空房：枕頭擺正、被子疊在床尾
        pil(9, 15);
        P(g, T.quiltD, 6, 36, 22, 8); P(g, T.quilt, 6, 36, 22, 6);
        D.qpat(g, T, 6, 36, 22, 6);
        P(g, T.quiltD, 6, 39, 22, 1); P(g, sh(T.quilt, 0.18), 6, 36, 22, 1);
      }
      // 床框正面
      P(g, T.woodD, x, 45, w, 4); P(g, T.wood, x, 45, w, 1);
      if (T.gold || T.goldEdge) P(g, T.trim, x, 47, w, 1);
      P(g, T.woodD, x, 49, 2, 2); P(g, T.woodD, x + w - 2, 49, 2, 2);
      // 帳子
      if (T.bed === 'net') {
        P(g, T.wood, x - 1, 2, w + 2, 1);
        g.fillStyle = 'rgba(244,246,255,0.18)'; g.fillRect(x, 3, w, 42);
        g.fillStyle = 'rgba(244,246,255,0.38)'; g.fillRect(x, 3, 3, 42); g.fillRect(x + w - 3, 3, 3, 42); g.fillRect(x, 3, w, 2);
      } else if (T.bed === 'canopy') {
        P(g, T.post, x - 1, 1, w + 2, 2);
        P(g, T.curtain, x, 3, w, 3); P(g, T.curtainD, x, 5, w, 1);
        for (let xx = x; xx < x + w; xx += 2) P(g, T.trim, xx, 6);
        const side = (sx, dir) => {
          for (let yy = 6; yy < 44; yy++) {
            const ww = yy < 24 ? 4 : yy < 26 ? 2 : yy < 40 ? 3 : 4;
            const px = dir > 0 ? sx : sx - ww + 1;
            P(g, T.curtain, px, yy, ww, 1); P(g, T.curtainD, dir > 0 ? px + ww - 1 : px, yy, 1, 1);
          }
          P(g, T.trim, dir > 0 ? sx : sx - 2, 24, 3, 2);
        };
        side(x, 1); side(x + w - 1, -1);
        P(g, T.post, x, 3, 1, 46); P(g, T.post, x + w - 1, 3, 1, 46);
      }
      // 腳踏、鞋子
      if (T.deco.includes('footstool')) { P(g, T.woodD, 5, 51, 24, 3); P(g, T.wood, 5, 51, 24, 1); if (T.gold || T.goldEdge) P(g, T.trim, 5, 53, 24, 1); }
      if (n) {
        const fy = T.deco.includes('footstool') ? 51 : 52;
        (n === 1 ? [13] : [8, 19]).forEach(sx => { P(g, T.shoe, sx, fy, 2, 1); P(g, T.shoe, sx + 3, fy, 2, 1); });
      } else if (state === 'dirty') { P(g, T.pillow, 15, 55, 7, 3); P(g, sh(T.pillow, -0.18), 15, 57, 7, 1); P(g, '#e8e0d0', 33, 56, 3, 2); }
    },
    qpat(g, T, x, y, w, h) {
      const c = T.qpatC;
      if (T.qpat === 'patch') { P(g, c, x + 6, y + 6, 6, 4); P(g, sh(c, -0.3), x + 6, y + 6); P(g, sh(c, -0.3), x + 11, y + 9); P(g, sh(c, -0.3), x + 6, y + 9); P(g, sh(c, -0.3), x + 11, y + 6); }
      else if (T.qpat === 'flower') { for (let yy = y + 2, r = 0; yy < y + h - 1; yy += 4, r++) for (let xx = x + 2 + (r % 2) * 3; xx < x + w - 1; xx += 6) { P(g, c, xx, yy); P(g, sh(c, -0.25), xx + 1, yy + 1); } }
      else if (T.qpat === 'wave') { for (let yy = y + 3; yy < y + h - 1; yy += 5) for (let xx = x; xx < x + w; xx++) if ((xx + (yy >> 1)) % 4 < 2) P(g, c, xx, yy + ((xx >> 1) % 2)); }
      else if (T.qpat === 'border' || T.qpat === 'gold') {
        P(g, c, x, y + 1, w, 1); P(g, c, x, y + h - 2, w, 1);
        if (T.qpat === 'gold') for (let yy = y + 4; yy < y + h - 3; yy += 3) for (let xx = x + 3 + (yy % 2) * 2; xx < x + w - 2; xx += 5) P(g, c, xx, yy);
        else { P(g, c, x + Math.floor(w / 2) - 1, y + Math.floor(h / 2), 3, 1); P(g, c, x + Math.floor(w / 2), y + Math.floor(h / 2) - 1, 1, 3); }
      } else if (T.qpat === 'cloud') {
        for (let yy = y + 2, r = 0; yy < y + h - 2; yy += 5, r++) for (let xx = x + 2 + (r % 2) * 5; xx < x + w - 4; xx += 10) { P(g, c, xx + 1, yy, 2, 1); P(g, c, xx, yy + 1, 1, 1); P(g, c, xx + 3, yy + 1, 2, 1); P(g, c, xx + 1, yy + 2, 3, 1); }
      }
    },
    // —— 坐在桌子後面（下半身被桌子擋住） ——
    sitBehind(g, p, t) {
      const s = sprOf(p.look); if (!s) return;
      const y0 = 21 + bobOf(t, 0);
      g.drawImage(s, 0, 0, 12, 14, 56, y0, 12, 14);
      if (p.act === 'read' || p.act === 'docs' || p.act === 'write') P(g, sh(skinOf(p.look), -0.05), 59, y0 + 8, 6, 1);   // 低頭看著桌面
    },
    table(g, T) {
      const x = 50, y = 34, w = 25;
      if (T.table === 'cloth') {
        P(g, T.woodD, x + 1, 44, 2, 4); P(g, T.woodD, x + w - 3, 44, 2, 4);
        P(g, T.cloth, x - 1, y, w + 2, 6); P(g, sh(T.cloth, -0.2), x - 1, y + 6, w + 2, 4); P(g, T.trim, x - 1, y + 9, w + 2, 1);
        P(g, sh(T.cloth, 0.15), x - 1, y, w + 2, 1);
        for (let xx = x + 1; xx < x + w; xx += 4) P(g, T.trim, xx, y + 10);
        return;
      }
      if (T.table === 'round') {
        P(g, T.woodD, x + 2, y + 7, 2, 7); P(g, T.woodD, x + w - 4, y + 7, 2, 7); P(g, T.woodD, x + 11, y + 7, 3, 7);
        P(g, T.woodD, x + 2, y, w - 4, 8); P(g, T.woodD, x, y + 2, w, 4);
        P(g, T.wood, x + 2, y, w - 4, 6); P(g, T.wood, x, y + 1, w, 4); P(g, T.woodH, x + 3, y, w - 6, 1);
        if (T.goldEdge || T.gold) { P(g, T.trim, x, y + 5, w, 1); P(g, T.trim, x + 2, y + 7, w - 4, 1); }
        return;
      }
      P(g, T.woodD, x, y, w, 7); P(g, T.wood, x, y, w, 6); P(g, T.woodH, x, y, w, 1);
      P(g, sh(T.wood, -0.12), x + 3, y + 2, 8, 1); P(g, sh(T.wood, -0.12), x + 14, y + 4, 7, 1);
      P(g, T.woodD, x, y + 6, w, 2);
      P(g, T.woodD, x + 1, y + 8, 2, 6);
      if (T.crude) { P(g, T.woodD, x + w - 3, y + 8, 2, 5); P(g, '#d8ccb0', x + w - 4, y + 13, 4, 1); }   // 一隻桌腳短了一截，墊著一塊摺起來的紙
      else P(g, T.woodD, x + w - 3, y + 8, 2, 6);
    },
    cup(g, T, x, y) { P(g, T.cup, x, y, 2, 2); if (T.cupR) P(g, T.cupR, x, y, 2, 1); else P(g, sh(T.cup, -0.25), x, y, 2, 1); },
    teapot(g, T, x, y) {
      P(g, T.pot, x, y, 4, 3); P(g, sh(T.pot, 0.18), x + 1, y, 2, 1); P(g, sh(T.pot, -0.3), x + 1, y - 1, 2, 1);
      P(g, T.pot, x + 4, y + 1); P(g, T.pot, x - 1, y + 1);
      if (T.potR) P(g, T.potR, x, y + 2, 4, 1);
    },
    // —— 桌上的東西：茶壺、杯子、手上在做的事 ——
    tableTop(g, T, PL, B, t, lit) {
      const st = PL.state;
      if (st === 'dirty') {
        P(g, T.cup, 57, 37, 2, 1); P(g, sh(T.cup, -0.2), 59, 37);
        g.fillStyle = 'rgba(110,70,30,0.45)'; g.fillRect(55, 38, 5, 1);
        P(g, '#d8b070', 64, 36); P(g, '#d8b070', 66, 38); P(g, '#d8b070', 62, 38);
        P(g, T.cup, 69, 35, 2, 2);
        return;
      }
      if (T.lamp === 'oil') { P(g, '#5a4a3a', 51, 33, 3, 1); P(g, '#7a6a5a', 52, 32); }
      D.teapot(g, T, 69, 34);
      if (st === 'hold') { P(g, '#c83a2a', 58, 35, 6, 3); P(g, '#f0d070', 60, 36, 2, 1); return; }
      if (PL.bundle) { const cl = '#5a7a5a'; P(g, cl, 57, 33, 8, 4); P(g, sh(cl, -0.25), 57, 36, 8, 1); P(g, sh(cl, -0.3), 60, 31, 2, 2); return; }
      if (!B) { D.cup(g, T, 61, 36); D.cup(g, T, 64, 36); return; }
      const cx = 62, y0 = 21, sk = skinOf(B.look), k = (t * 0.25) % 1;
      switch (B.act) {
        case 'read': {
          P(g, '#f4ecd8', cx - 5, 35, 10, 3); P(g, '#d8ccb0', cx - 5, 37, 10, 1); P(g, '#8a6a4a', cx, 35, 1, 3);
          P(g, '#a09880', cx - 4, 35, 3, 1); P(g, '#a09880', cx - 4, 36, 2, 1); P(g, '#a09880', cx + 2, 35, 3, 1); P(g, '#a09880', cx + 2, 36, 2, 1);
          P(g, sk, cx - 6, 36); P(g, sk, cx + 5, 36);
          const f = (t * 0.3) % 1; if (f < 0.14) P(g, '#ffffff', Math.round(cx + 4 - f / 0.14 * 8), 34, 1, 2);
          D.cup(g, T, 66, 37);
          break;
        }
        case 'write': {
          P(g, '#f6f0e2', cx - 6, 35, 9, 4); P(g, '#2a2a30', cx - 5, 36, 2, 1); P(g, '#2a2a30', cx - 2, 36, 1, 2); P(g, '#2a2a30', cx - 5, 38, 3, 1);
          P(g, '#2a2a30', cx + 5, 35, 3, 2); P(g, '#4a4a58', cx + 6, 35);
          const bx = cx + 1 + Math.round(Math.sin(t * 5) * 1.5);
          P(g, '#6a4a2a', bx, 32, 1, 3); P(g, '#1a1a1a', bx, 35); P(g, sk, bx + 1, 33); P(g, sk, cx - 6, 36);
          break;
        }
        case 'count': {
          P(g, '#6a4020', cx - 6, 35, 12, 4); P(g, '#2e1c0c', cx - 5, 36, 10, 2);
          for (let i = 0; i < 5; i++) { const up = (Math.floor(t * 4) + i * 3) % 5 === 0; P(g, '#d8b060', cx - 5 + i * 2, up ? 36 : 37); }
          P(g, sk, cx - 2 + (Math.floor(t * 4) % 4), 35); P(g, sk, cx - 7, 37);
          P(g, '#e8c850', cx + 8, 37, 2, 1); P(g, '#e8c850', cx + 9, 36); P(g, '#c8a030', cx + 8, 38, 3, 1);
          break;
        }
        case 'embroider': {
          const ring = '#a07040';
          P(g, ring, cx - 2, 35, 6, 1); P(g, ring, cx - 2, 39, 6, 1); P(g, ring, cx - 3, 36, 1, 3); P(g, ring, cx + 4, 36, 1, 3);
          P(g, '#f6efe2', cx - 2, 36, 6, 3); P(g, '#e04060', cx, 37); P(g, '#e04060', cx + 1, 36); P(g, '#e04060', cx + 1, 37); P(g, '#4a9a5a', cx + 2, 38);
          const ny = 32 + Math.round((Math.sin(t * 4) + 1) * 1.5);
          P(g, '#e8e8f0', cx + 3, ny, 1, 2); P(g, '#e04060', cx + 3, ny + 2); P(g, sk, cx + 4, ny + 1); P(g, sk, cx - 4, 37);
          break;
        }
        case 'docs': {
          P(g, '#e8d8b0', cx - 6, 35, 12, 3); P(g, '#7a4a2a', cx - 7, 34, 1, 5); P(g, '#7a4a2a', cx + 6, 34, 1, 5);
          for (let i = 0; i < 4; i++) P(g, '#3a3030', cx - 5 + i * 2, 35, 1, 2);
          P(g, '#c03020', cx + 3, 36, 2, 2); P(g, sk, cx - 8, 36); P(g, sk, cx + 7, 36);
          break;
        }
        case 'taste': {
          P(g, '#f2f2ee', cx - 7, 36, 4, 2); P(g, '#f2f2ee', cx - 2, 37, 4, 2); P(g, '#f2f2ee', cx + 3, 36, 4, 2);
          P(g, '#e0a040', cx - 6, 36, 2, 1); P(g, '#80b050', cx - 1, 37, 2, 1); P(g, '#d05040', cx + 4, 36, 2, 1);
          const kk = (t / 3) % 1, up = kk > 0.5 && kk < 0.75, hx = up ? cx + 2 : cx + 4, hy = up ? y0 + 9 : 34;
          P(g, '#8a5a2a', hx - 1, hy - 1, 1, 3); P(g, '#8a5a2a', hx, hy - 1, 1, 3); P(g, sk, hx + 1, hy + 1);
          P(g, '#f0e8d0', cx + 8, 37, 3, 2); P(g, sk, cx - 6, 35);
          break;
        }
        case 'pack': {
          const cl = '#5a7a5a';
          P(g, cl, cx - 5, 33, 9, 4); P(g, sh(cl, -0.25), cx - 5, 36, 9, 1); P(g, sh(cl, 0.2), cx - 4, 33, 7, 1);
          P(g, sh(cl, -0.3), cx - 1, 31, 2, 2); P(g, sh(cl, -0.1), cx - 3, 31); P(g, sh(cl, -0.1), cx + 2, 31);
          const a = Math.floor(t * 3) % 2; P(g, sk, cx - 2 + a, 32); P(g, sk, cx + 1 - a, 32);
          break;
        }
        default: {   // 喝茶：每隔一陣子端起來喝一口
          const lift = k > 0.62 && k < 0.86;
          if (lift) { D.cup(g, T, cx + 1, y0 + 10); P(g, sk, cx + 2, y0 + 12); }
          else { D.cup(g, T, cx + 3, 35); P(g, sk, cx + 2, 36); if (lit || !PL.night) steam(g, cx + 4, 35, t); }
          P(g, sk, cx - 4, 35);
          D.cup(g, T, 72, 38);
        }
      }
    },
    stool(g, T, cx, sy) {
      if (T.stool === 'drum') {
        P(g, T.woodD, cx - 4, sy, 8, 6); P(g, T.wood, cx - 4, sy, 8, 2); P(g, T.woodH, cx - 3, sy, 6, 1);
        P(g, T.trim || T.woodH, cx - 4, sy + 3, 8, 1); P(g, sh(T.woodD, -0.2), cx - 4, sy + 5, 8, 1);
        return;
      }
      P(g, T.wood, cx - 4, sy, 8, 2); P(g, T.woodH, cx - 4, sy, 8, 1); P(g, T.woodD, cx - 4, sy + 2, 8, 1);
      P(g, T.woodD, cx - 3, sy + 3, 1, 3); P(g, T.woodD, cx + 2, sy + 3, 1, T.crude ? 2 : 3);
    },
    // —— 坐在凳子上 ——
    sitStool(g, T, p, cx, sy, t) {
      const s = sprOf(p.look); if (!s) return;
      const b = bobOf(t, cx), y0 = sy - 15 + b, sk = skinOf(p.look);
      g.drawImage(s, 0, 0, 12, 16, cx - 6, y0, 12, 16);
      if (p.act !== 'soak') g.drawImage(s, 0, 16, 12, 2, cx - 6, sy + 3, 12, 2);
      if (p.act === 'sword') {
        const by = sy - 4;
        P(g, '#c8d0d8', cx - 8, by, 12, 1); P(g, '#eef2f6', cx - 8, by - 1, 1, 1);
        P(g, '#c8a040', cx + 4, by - 1, 1, 3); P(g, '#6a3a1a', cx + 5, by, 3, 1);
        P(g, '#ffffff', cx - 8 + (Math.floor(t * 8) % 12), by);
        P(g, '#e8e0d0', cx - 6 + Math.round((Math.sin(t * 3) + 1) * 3), by - 1, 2, 1);
        P(g, sk, cx + 5, by - 1);
      } else if (p.act === 'soak') {
        P(g, '#7a5030', cx - 5, sy + 1, 10, 5); P(g, '#5a3a20', cx - 5, sy + 5, 10, 1); P(g, '#4a4a4a', cx - 5, sy + 3, 10, 1);
        P(g, '#7ab0d8', cx - 4, sy + 1, 8, 1);
        steam(g, cx - 2, sy + 1, t); steam(g, cx + 2, sy + 1, t + 0.4);
        P(g, sk, cx - 4, sy - 2); P(g, sk, cx + 3, sy - 2);
      } else {   // 端著茶杯
        const k = (t * 0.22 + (cx % 7) * 0.13) % 1, lift = k > 0.6 && k < 0.84;
        if (lift) { D.cup(g, T, cx + 1, y0 + 10); P(g, sk, cx + 2, y0 + 12); }
        else { D.cup(g, T, cx + 3, sy - 3); P(g, sk, cx + 2, sy - 2); }
      }
    },
    // —— 盤腿打坐 ——
    meditate(g, p, t) {
      const s = sprOf(p.look); if (!s) return;
      const cx = 64, sk = skinOf(p.look), pants = p.look.pants || '#3a2a20';
      P(g, '#7a5a30', cx - 7, 55, 14, 3); P(g, '#9a7440', cx - 6, 54, 12, 2);
      const a = 0.18 + 0.12 * Math.sin(t * 2), col = p.aura || '#a8d8ff';
      g.globalAlpha = a;
      for (let i = 0; i < 28; i++) { const an = i / 28 * Math.PI * 2; P(g, col, Math.round(cx + Math.cos(an) * 10), Math.round(46 + Math.sin(an) * 9)); }
      g.globalAlpha = 1;
      const y0 = 40;
      g.drawImage(s, 0, 0, 12, 14, cx - 6, y0, 12, 14);
      shut(g, p.look, cx - 6, y0);
      P(g, pants, cx - 6, 53, 12, 2); P(g, sh(pants, -0.25), cx - 6, 55, 12, 1);
      P(g, '#2a1a14', cx - 6, 54); P(g, '#2a1a14', cx + 5, 54);
      P(g, sk, cx - 1, y0 + 11, 2, 1);
    },
    // —— 打地鋪（第三個人） ——
    mat(g, T, p, t) {
      P(g, T.straw ? T.sheet : T.sheetL, 58, 50, 18, 13); P(g, sh(T.straw ? T.sheet : T.sheetL, -0.2), 58, 62, 18, 1);
      P(g, T.pillow, 62, 51, 10, 3);
      const s = sprOf(p.look, true);
      if (s) { g.drawImage(s, 0, 0, 12, 10, 61, 48, 12, 10); shut(g, p.look, 61, 48); }
      P(g, T.quiltD, 59, 57, 16, 6); P(g, T.quilt, 59, 57, 16, 5); P(g, T.sheet, 59, 57, 16, 1);
    },
    frontDeco(g, T, t) {
      const d = T.deco;
      if (d.includes('bucket')) {
        P(g, '#4a4a4a', 6, 51, 1, 2); P(g, '#4a4a4a', 12, 51, 1, 2); P(g, '#4a4a4a', 7, 50, 5, 1);
        P(g, '#5a3a22', 6, 53, 7, 1); P(g, '#7a5636', 6, 54, 7, 6); P(g, '#6a90b0', 7, 54, 5, 1);
        P(g, '#4a4a4a', 6, 55, 7, 1); P(g, '#4a4a4a', 6, 58, 7, 1);
      }
      if (d.includes('plant')) {
        P(g, '#4a8a40', 92, 47, 2, 6); P(g, '#5aa04a', 94, 45, 2, 8); P(g, '#4a8a40', 96, 48, 2, 5); P(g, '#6ab858', 93, 49); P(g, '#6ab858', 97, 50);
        P(g, '#b86a48', 90, 53, 9, 1); P(g, '#a0583a', 91, 54, 7, 5); P(g, '#7a4028', 91, 58, 7, 1);
      }
      if (T.screen) {
        const F = T.woodD, pc = T.screen === 'peony' ? '#a02828' : '#efe4c8';
        for (let i = 0; i < 3; i++) { const px = 87 + i * 5; P(g, F, px, 37, 6, 25); P(g, pc, px + 1, 38, 4, 22); if (T.gold || T.goldEdge) P(g, T.trim, px, 37, 6, 1); }
        P(g, F, 88, 62, 2, 2); P(g, F, 99, 62, 2, 2);
        if (T.screen === 'hill') { P(g, '#7a9a8a', 88, 52, 4, 8); P(g, '#5a7a6a', 90, 48, 4, 12); P(g, '#7a9a8a', 95, 50, 5, 10); P(g, '#4a6a5a', 97, 46, 3, 14); P(g, '#d04030', 99, 41); P(g, '#9ab8c8', 88, 59, 13, 1); }
        else if (T.screen === 'peony') { P(g, '#f0c850', 89, 44, 2, 2); P(g, '#f0c850', 94, 50, 2, 2); P(g, '#f0c850', 99, 42, 2, 2); P(g, '#e8a0b0', 90, 45); P(g, '#e8a0b0', 95, 51); P(g, '#4a8a4a', 88, 55, 13, 1); }
        else if (T.screen === 'crane') {
          const fl = Math.floor(t * 1.2) % 2;
          P(g, '#ffffff', 92, 46, 4, 3); P(g, '#202020', 95 - fl, 47, 1, 1); P(g, '#202020', 96, 43, 1, 3); P(g, '#ffffff', 96, 42); P(g, '#e02020', 96, 41);
          P(g, '#202020', 93, 49, 1, 4); P(g, '#202020', 94, 49, 1, 4); P(g, '#8070c0', 88, 56, 13, 1); P(g, '#8070c0', 90, 54, 5, 1);
        }
      }
      if (d.includes('vase')) {
        P(g, '#5a3a20', 8, 46, 1, 5); P(g, '#f0a0b0', 7, 46); P(g, '#f0a0b0', 9, 47); P(g, '#f0a0b0', 8, 45);
        P(g, '#5ab898', 6, 51, 5, 1); P(g, '#3a9a7a', 7, 52, 3, 2); P(g, '#3a9a7a', 6, 54, 5, 7); P(g, '#7ad8b8', 7, 55, 1, 4); P(g, '#2a6a5a', 6, 61, 5, 1);
      }
      if (d.includes('incense')) {
        P(g, '#c8a050', 8, 54); P(g, '#a8844a', 6, 55, 5, 2); P(g, '#8a6a3a', 5, 57, 7, 4); P(g, '#c8a050', 5, 58, 7, 1);
        P(g, '#6a4a2a', 5, 61, 1, 2); P(g, '#6a4a2a', 11, 61, 1, 2); P(g, '#6a4a2a', 8, 61, 1, 2);
        for (let i = 0; i < 6; i++) { const p = (t * 0.35 + i / 6) % 1; g.globalAlpha = (1 - p) * 0.6; P(g, '#d8d0f0', 8 + Math.round(Math.sin(p * 6 + t) * 2), 53 - Math.round(p * 18)); }
        g.globalAlpha = 1;
      }
    },
    // —— 燈：hang＝燈身（點燈前）、flame＝燈火（畫在暗色上面才亮） ——
    lamp(g, T, t, lit, part) {
      const L = T.lamp;
      if (L === 'oil') {
        if (part === 'flame' && lit) { const f = Math.floor(t * 6) % 3 === 0 ? 1 : 0; P(g, '#ffb030', 52, 30 + f, 1, 2 - f); P(g, '#fff0a0', 52, 31); }
        return;
      }
      if (L === 'orb') {
        const dy = Math.round(Math.sin(t * 1.6) * 1.5);
        if (part === 'flame') { g.globalAlpha = lit ? 1 : 0.55; P(g, '#fff6d0', 79, 4 + dy, 3, 3); P(g, '#ffffff', 80, 5 + dy); g.globalAlpha = 1; }
        return;
      }
      if (part === 'hang') {
        if (L === 'palace') {
          P(g, '#3a2a20', 80, 0, 1, 2);
          P(g, '#c02020', 77, 2, 7, 7); P(g, '#f0c850', 77, 2, 7, 1); P(g, '#f0c850', 77, 8, 7, 1); P(g, '#f0c850', 77, 2, 1, 7); P(g, '#f0c850', 83, 2, 1, 7);
          P(g, '#f0c850', 78, 9, 1, 3); P(g, '#f0c850', 82, 9, 1, 3);
        } else {
          const c = T.lanternC || '#f0e2c0';
          P(g, '#3a2a20', 80, 0, 1, 2);
          P(g, c, 78, 2, 5, 6); P(g, c, 77, 3, 7, 4); P(g, sh(c, -0.2), 77, 5, 7, 1);
          P(g, '#3a2a20', 78, 2, 5, 1); P(g, '#3a2a20', 78, 7, 5, 1); P(g, T.trim || '#d84030', 80, 8, 1, 2);
        }
      } else if (part === 'flame' && lit) {
        if (L === 'palace') { P(g, '#ffd870', 78, 3, 5, 5); P(g, '#fff4c0', 79, 4, 3, 3); P(g, '#f0c850', 77, 2, 7, 1); P(g, '#f0c850', 77, 8, 7, 1); }
        else { P(g, sh(T.lanternC || '#f0e2c0', 0.35), 78, 3, 5, 4); P(g, '#fff4c8', 79, 4, 3, 2); }
      }
    },
    glow(g, T, t) {
      const [lx, ly] = T.lamp === 'oil' ? [52, 31] : [80, 5];
      const f = 1 + Math.sin(t * 7) * 0.03;
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(lx, ly, 1, lx, ly, 46 * f);
      gr.addColorStop(0, T.lamp === 'orb' ? 'rgba(230,220,255,0.34)' : 'rgba(255,190,100,0.34)');
      gr.addColorStop(1, 'rgba(255,190,100,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 104, 66);
      g.restore();
    },
    zz(g, x, y, t) {
      const p = (t * 0.45) % 1, c = '#e8ecff';
      g.globalAlpha = Math.max(0, 1 - p * 1.1);
      const a = Math.round(x + 4 + p * 4), b = Math.round(y - p * 8);
      P(g, c, a, b, 4, 1); P(g, c, a + 2, b + 1); P(g, c, a + 1, b + 2); P(g, c, a, b + 3, 4, 1);
      g.globalAlpha = 1;
    },
    bubble(g, x, y, t) {   // x,y：泡泡尾巴的尖端
      const k = '#2a1a14';
      P(g, k, x - 4, y - 8, 10, 7); P(g, '#ffffff', x - 3, y - 7, 8, 5); P(g, k, x, y - 1, 1, 1); P(g, '#ffffff', x, y - 2);
      const n = Math.floor(t * 3) % 4;
      for (let i = 0; i < 3; i++) if (i < n) P(g, k, x - 2 + i * 2, y - 5);
    },
    motes(g, t) {
      for (let i = 0; i < 7; i++) {
        const x = Math.round((i * 17 + t * 3) % 100) + 2, y = 8 + Math.round((i * 23 + t * 2) % 50);
        g.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3 + i);
        P(g, i % 2 ? '#fff4c0' : '#d8ccff', x, y);
      }
      g.globalAlpha = 1;
    },
  };
  return D;
})();

// —— 按住、滑過、放開 ——
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const R = Room64;
  const sel = '#rooms-strip .rm[data-ri]';
  const cellAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest ? el.closest(sel) : null; };
  let press = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const c = e.target.closest && e.target.closest(sel);
    if (!c) return;
    const ri = +c.dataset.ri;
    if (press) clearTimeout(press.t);
    press = { x: e.clientX, y: e.clientY, id: e.pointerId, t: setTimeout(() => { press = null; R.show(ri, 'touch'); }, 260) };
  }, true);
  document.addEventListener('pointermove', (e) => {
    if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) { clearTimeout(press.t); press = null; }
    if (R.mode === 'touch') { const c = cellAt(e.clientX, e.clientY); if (c && +c.dataset.ri !== R.ri) R.show(+c.dataset.ri, 'touch'); }
  }, true);
  const end = () => { if (press) { clearTimeout(press.t); press = null; } if (R.mode === 'touch') R.hide(); };
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
  document.addEventListener('touchmove', (e) => { if (R.mode === 'touch') e.preventDefault(); }, { passive: false, capture: true });
  document.addEventListener('mouseover', (e) => {
    if (matchMedia('(pointer: coarse)').matches) return;
    const c = e.target.closest && e.target.closest(sel);
    clearTimeout(R.hoverT);
    if (!c) { if (R.mode === 'hover') R.hide(); return; }
    const ri = +c.dataset.ri;
    if (R.mode === 'hover') { if (ri !== R.ri) R.show(ri, 'hover'); return; }
    R.hoverT = setTimeout(() => R.show(ri, 'hover'), 120);
  }, true);
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('#rooms-strip .rm')) e.preventDefault(); }, true);

  // 遊戲裡的字不能被選取（輸入框除外）
  const typing = (n) => { const el = n && n.nodeType === 3 ? n.parentElement : n; return !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')); };
  document.addEventListener('selectstart', (e) => { if (!typing(e.target)) e.preventDefault(); }, true);
}
