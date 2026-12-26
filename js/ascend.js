// 用途：二樓雅座、仙樓與一二樓切換
// v20：雲來仙樓（客棧六級，二周目起）、二樓雅座的畫面、一二樓切換
//   ・二樓的桌子、客人、店小二都用「x + SCENE.F2」的座標，Sim.draw 切到二樓時平移回畫面
//   ・桌子放不下一樓（第九張起）就擺到二樓；畫面右上角有「⬆ 二樓／⬇ 一樓」按鈕
// v21：客棧第四級起就有二樓，桌子一樓、二樓各半——第四級每樓 4 張、第五級 5 張、第六級 6 張
//   ・廚房與二樓之間有「拉繩吊籃」：廚師把二樓的菜放進吊籃拉上去，也把二樓的空盤拉下來
//   ・跑堂可以指定在二樓待命：從吊籃取菜、送二樓的菜、收二樓的桌子（見 sim.js）

// ---------- 二樓和吊籃（v21） ----------
const F2_FROM = 4;   // 第四級起有二樓
// 吊籃：空盤最多疊幾疊（滿了二樓的人要等）、二樓托盤最多放幾道菜、廚師拉一次幾分鐘、吊籃上下幾分鐘
const LIFT_CAP = 4, LIFT_TRAY = 4, LIFT_PULL = 1.2, LIFT_TRAVEL = 1.5;
// 拉繩吊籃：一樓在廚房左上角、二樓在走廊旁；pick＝取放菜、空盤時人站的位置
SCENE.lift1 = { x: 254, y: 48, pick: { x: 254, y: 66 } };
SCENE.lift2 = { x: 1284, y: 48, pick: { x: 1284, y: 70 } };
SCENE.waiterIdle2 = [{ x: 1262, y: 66 }, { x: 1248, y: 72 }, { x: 1266, y: 80 }, { x: 1236, y: 64 }];
// 每一級的桌位：SCENE.slots(lv) 在 inn-02（Table35）
SCENE.n2F = function (lv) { return SCENE.slots(lv).filter(s => s.x >= SCENE.F2).length; };
// 自動安排：有二樓時，身法第二快的跑堂上樓待命（第五級起、跑堂四人以上再多派一位）
if (typeof State !== 'undefined') State.autoFloors = function () {
  if (typeof G === 'undefined' || !G || !State.has2F()) return 0;
  const ws = State.joined().filter(id => G.companions[id].job === 'waiter' && State.available(id));
  ws.forEach(id => { G.companions[id].floor = 1; });
  if (ws.length < 2 || !State.hasLift()) return 0;
  ws.sort((a, b) => G.companions[b].attr.speed - G.companions[a].attr.speed);
  G.companions[ws[1]].floor = 2;
  if (ws.length >= 4 && G.innLevel >= 5) { G.companions[ws[2]].floor = 2; return 2; }
  return 1;
};
if (typeof State !== 'undefined') State.has2F = function (lv = (typeof G !== 'undefined' && G && G.innLevel)) { return (lv || 0) >= F2_FROM && !!INN_LEVELS[lv]; };
// v35：拉繩吊籃改成裝潢，買了才有；在這之前已經四級以上的存檔直接送一座
if (typeof State !== 'undefined') {
  State.hasLift = function () { return State.has2F() && !!(G.decor && G.decor.lift); };
  const mg35 = Layers.below('State.migrate', 'ascend', State);
  Layers.add('State.migrate', 'ascend', function (g) {
    const out = mg35.apply(this, arguments);
    try { const s = out || g; if (s && !s.v35lift) { if ((s.innLevel || 1) >= F2_FROM && s.decor) s.decor.lift = true; s.v35lift = 1; } } catch (e) { Dbg.err(e); }
    return out;
  }, State);
}
const liftOwned = (opts) => !!(((opts && opts.decor) || (typeof G !== 'undefined' && G && G.decor) || {}).lift);

// 吊籃的木架（靜態）；basket：籃子停在這一層時畫出來
function drawLiftFrame(g, x, y0, y1, gold) {
  const P = gold ? '#7a2a1a' : '#4a2c1a';
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x - 7, y0, 15, y1 - y0);
  g.fillStyle = P; g.fillRect(x - 8, y0, 2, y1 - y0); g.fillRect(x + 7, y0, 2, y1 - y0);
  g.fillStyle = '#2a1a10'; g.fillRect(x - 8, y0, 17, 3);
  g.fillStyle = '#b8b0a0'; g.fillRect(x - 2, y0 + 1, 4, 4); g.fillStyle = '#5a5248'; g.fillRect(x - 1, y0 + 2, 2, 2);   // 滑輪
  g.fillStyle = '#d8c8a0'; g.fillRect(x - 1, y0 + 5, 1, y1 - y0 - 7); g.fillRect(x + 4, y0 + 5, 1, y1 - y0 - 3);   // 兩條繩子
  g.fillStyle = '#c8a050'; g.fillRect(x + 3, y1 - 6, 3, 2);   // 繩結
  if (gold) { g.fillStyle = '#e0b048'; g.fillRect(x - 8, y0 + 3, 17, 1); }
}
// 吊籃本體：dy 位移（動畫）、dishes 菜、plates 空盤
function drawLiftBasket(g, x, y, dishes, plates) {
  g.fillStyle = '#2a1a10'; g.fillRect(x - 6, y - 1, 13, 1);
  g.fillStyle = '#8a5a30'; g.fillRect(x - 6, y, 13, 9);
  g.fillStyle = '#a8743c'; g.fillRect(x - 5, y + 1, 11, 2);
  g.fillStyle = '#5a3820'; for (let i = 0; i < 3; i++) g.fillRect(x - 4 + i * 4, y + 3, 1, 6);
  for (let i = 0; i < Math.min(3, dishes); i++) { g.fillStyle = '#f4f0e8'; g.fillRect(x - 5 + i * 4, y - 3, 4, 2); g.fillStyle = ['#c84a2a', '#e0a030', '#5a9a3a'][i]; g.fillRect(x - 4 + i * 4, y - 4, 2, 1); }
  for (let i = 0; i < Math.min(4, plates); i++) { g.fillStyle = i % 2 ? '#d8d0c0' : '#f0ece4'; g.fillRect(x + 1, y - 2 - i * 2, 6, 2); }
}

// ---------- 二樓雅座 ----------
function drawInnUpstairs(g, opts) {
  const { level, decor = {}, min = 600, season = 0, weather } = opts;
  const lv = Math.max(4, level || 4), gold = lv >= 5, xian = lv >= 6;
  const plain = (level || 4) < F2_FROM;   // v213：四級以前樓上只有客房，沒有雅座（只有劇情會演到這裡）
  const night = min > 18 * 60 || min < 6 * 60;
  SCENE.lux = Math.min(6, lv);
  const T = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
  // 地板（二樓用比較亮的檜木）
  g.fillStyle = xian ? '#c08a5a' : '#b88456'; g.fillRect(0, 40, 320, 140);
  for (let y = 40; y < 180; y += 8) {
    g.fillStyle = xian ? '#9a6a40' : '#946640'; g.fillRect(0, y, 320, 1);
    const off = ((y / 8) % 2) * 20;
    for (let x = off; x < 320; x += 40) g.fillRect(x, y, 1, 8);
  }
  g.fillStyle = xian ? '#d8a470' : '#c89462';
  for (let y = 46; y < 180; y += 16) for (let x = 12; x < 320; x += 44) g.fillRect(x, y, 8, 1);
  // 地毯：五級紅毯金邊、六級換成雲紋青毯
  if (gold) {
    const rx = 82, ry = 60, rw = 196, rh = 104;
    g.fillStyle = xian ? '#1e4a50' : '#7a1a18'; g.fillRect(rx, ry, rw, rh);
    g.fillStyle = xian ? '#2a6a6a' : '#a82a26'; g.fillRect(rx + 2, ry + 2, rw - 4, rh - 4);
    g.fillStyle = '#e0b048';
    g.fillRect(rx + 4, ry + 4, rw - 8, 1); g.fillRect(rx + 4, ry + rh - 5, rw - 8, 1); g.fillRect(rx + 4, ry + 4, 1, rh - 8); g.fillRect(rx + rw - 5, ry + 4, 1, rh - 8);
    for (let x = rx + 10; x < rx + rw - 8; x += 12) { g.fillRect(x, ry + 7, 2, 1); g.fillRect(x, ry + rh - 8, 2, 1); }
    if (xian) {   // 雲紋
      g.fillStyle = '#9ad8c8';
      for (const [cx, cy] of [[rx + 14, ry + 14], [rx + rw - 22, ry + 14], [rx + 14, ry + rh - 18], [rx + rw - 22, ry + rh - 18], [rx + rw / 2 - 4, ry + rh / 2 - 2]]) {
        g.fillRect(cx, cy + 2, 8, 1); g.fillRect(cx + 1, cy + 1, 3, 1); g.fillRect(cx + 4, cy, 3, 1); g.fillRect(cx + 7, cy + 1, 1, 1); g.fillRect(cx, cy + 1, 1, 1);
      }
    }
  } else if (!plain) {
    g.fillStyle = '#7a4a2a'; g.fillRect(90, 66, 180, 96);
    g.fillStyle = '#8e5a36'; g.fillRect(92, 68, 176, 92);
    g.fillStyle = '#c8a060'; g.fillRect(94, 70, 172, 1); g.fillRect(94, 157, 172, 1);
  }

  // 後牆
  g.fillStyle = gold ? '#6a2018' : '#6a4228'; g.fillRect(0, 0, 320, 40);
  g.fillStyle = gold ? '#7a2a1e' : '#7a5032'; for (let x = 0; x < 320; x += 12) g.fillRect(x, 0, 6, 36);
  g.fillStyle = '#3a2418'; g.fillRect(0, 36, 320, 4);
  g.fillStyle = gold ? '#e0b048' : '#4a2c1a'; g.fillRect(0, 0, 320, 2);
  if (xian) { g.fillStyle = '#7ac8b8'; for (let x = 4; x < 320; x += 16) { g.fillRect(x, 3, 6, 1); g.fillRect(x + 2, 2, 2, 1); } }   // 雲紋橫楣
  // 窗：六級看得到窗外的雲海
  const sky = sceneSkyColor(min);
  const win = (wx) => {
    g.fillStyle = '#2a1a10'; g.fillRect(wx - 2, 6, 36, 26);
    g.fillStyle = sky; g.fillRect(wx, 8, 32, 22);
    if (weather === 'rain') { g.fillStyle = '#7a8aa0'; g.fillRect(wx, 8, 32, 22); g.fillStyle = '#c0d0e0'; for (let i = 0; i < 6; i++) g.fillRect(wx + ((i * 5 + Math.floor(ANIM.t * 10)) % 32), 8 + ((i * 7 + Math.floor(ANIM.t * 16)) % 20), 1, 2); }
    else if (weather === 'snow') { g.fillStyle = '#c8d0e0'; g.fillRect(wx, 8, 32, 22); g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) g.fillRect(wx + ((i * 4 + Math.floor(ANIM.t * 2)) % 32), 8 + ((i * 6 + Math.floor(ANIM.t * 4)) % 20), 1, 1); }
    else if (night) {
      g.fillStyle = '#1c2448'; g.fillRect(wx, 24, 32, 6); g.fillStyle = '#283460'; g.fillRect(wx + 4, 22, 11, 3); g.fillRect(wx + 19, 23, 10, 2);
      g.fillStyle = '#f8f0c0'; g.fillRect(wx + 24, 11, 3, 3); g.fillStyle = sky; g.fillRect(wx + 26, 11, 1, 2);
      g.fillStyle = '#d8e0ff'; g.fillRect(wx + 6, 12, 1, 1); g.fillRect(wx + 15, 10, 1, 1);
    } else {
      g.fillStyle = season === 3 ? '#c8d6e4' : '#8cb2c2';
      g.fillRect(wx + 2, 22, 12, 4); g.fillRect(wx + 5, 20, 6, 2); g.fillRect(wx + 17, 23, 13, 3); g.fillRect(wx + 21, 21, 6, 2);
      const cLo = season === 0 ? '#c87292' : season === 2 ? '#b86228' : season === 3 ? '#7c94a8' : '#3a7a42';
      const cHi = season === 0 ? '#f6b8cc' : season === 2 ? '#ea9c3c' : season === 3 ? '#eef6fc' : '#6eb45c';
      g.fillStyle = cLo; g.fillRect(wx + 1, 25, 10, 5); g.fillRect(wx + 20, 26, 11, 4);
      g.fillStyle = cHi; g.fillRect(wx + 2, 24, 7, 3); g.fillRect(wx + 22, 25, 7, 2);
    }
    if (xian) {   // 雲海
      const dx = Math.floor(T * 2) % 32;
      g.fillStyle = night ? 'rgba(200,210,240,0.55)' : 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 3; i++) { const cx = wx + ((i * 13 + dx) % 32); g.fillRect(cx, 23 + (i % 2), Math.min(9, wx + 32 - cx), 2); }
    }
    g.fillStyle = gold ? '#8a2a1e' : '#3a2418'; g.fillRect(wx + 15, 8, 2, 22); g.fillRect(wx, 18, 32, 2);
    if (gold) { g.fillStyle = '#e0b048'; g.fillRect(wx - 2, 6, 36, 1); g.fillRect(wx - 2, 31, 36, 1); }
  };
  for (const wx of [92, 168, 241]) win(wx);   // v201：最右邊那扇往左移，不被吊籃的架子蓋到
  // 字畫、匾額
  if (decor.painting) {
    g.fillStyle = '#3a2418'; g.fillRect(132, 6, 22, 28);
    g.fillStyle = '#f0e8d0'; g.fillRect(133, 8, 20, 24);
    g.fillStyle = '#2a2a2a'; for (let y = 11; y < 29; y += 4) g.fillRect(140, y, 6, 2);
    g.fillStyle = '#c83a2a'; g.fillRect(148, 27, 2, 2);
  }
  g.drawImage(Pic201('yazuo' + (xian ? 6 : gold ? 5 : plain ? 3 : 4), 32, 16, (R, c) => Glyph201.plaque(c, 15.5, 0, plain ? '客房' : '雅座', { bg: xian ? '#1a4a4c' : gold ? '#7a1a18' : '#3a2010' })), 204, 11);   // 「雅座」匾（v201：真的字）

  // 樓梯口（左上，往下走回一樓）
  g.fillStyle = '#2a1a10'; g.fillRect(4, 40, 36, 38);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#6a4228' : '#7a5032'; g.fillRect(6, 42 + i * 6, 32 - i * 2, 5); g.fillStyle = '#1a100a'; g.fillRect(6, 47 + i * 6, 32 - i * 2, 1); }
  const RC = gold ? '#8a2a1e' : '#4a2c1a';
  g.fillStyle = RC; g.fillRect(40, 40, 3, 40); g.fillRect(2, 78, 41, 3); g.fillRect(2, 40, 2, 40);
  if (gold) { g.fillStyle = '#e0b048'; g.fillRect(40, 40, 1, 40); g.fillRect(2, 78, 41, 1); g.fillRect(40, 77, 4, 4); }
  // 往客房的走廊（右側）
  // v201：原本是一扇比人高兩倍半的門，改成沿著右牆的兩間客房，門的高度跟人配得上
  g.drawImage(Pic201('rooms2' + (gold ? 1 : 0) + (night ? 1 : 0), 24, 72, (R) => {
    const fr = gold ? ['#3a0e0a', '#8a2a1e', '#b8402e'] : ['#2a180e', '#5a3820', '#7a5032'];
    R('#3a2418', 0, 0, 24, 72); R(fr[1], 1, 0, 23, 2); R(fr[2], 1, 0, 23, 1);
    for (const y of [2, 37]) {
      R(fr[1], 1, y, 22, 34); R(fr[2], 1, y, 22, 1); R(fr[0], 2, y + 5, 20, 28);
      R(gold ? '#e0b048' : '#c8a050', 7, y + 1, 10, 3); R('#3a2010', 8, y + 2, 8, 1); R(gold ? '#ffe08a' : '#f0d890', 9, y + 2, 2, 1); R(gold ? '#ffe08a' : '#f0d890', 13, y + 2, 2, 1);   // 門牌
      R(night ? '#f8d890' : '#efe4c8', 3, y + 6, 18, 17); if (night) { R('#ffeab0', 5, y + 11, 5, 9); R('#ffeab0', 14, y + 11, 5, 9); } else R('#fbf4e2', 3, y + 6, 18, 2);
      for (const x of [6, 9, 15, 18]) R(fr[1], x, y + 6, 1, 17); for (let k = 9; k < 23; k += 4) R(fr[1], 3, y + k, 18, 1);
      R(fr[1], 3, y + 23, 18, 10); R(fr[2], 3, y + 23, 18, 1); R(fr[0], 5, y + 25, 6, 6); R(fr[1], 6, y + 26, 4, 4); R(fr[0], 13, y + 25, 6, 6); R(fr[1], 14, y + 26, 4, 4);   // 門板
      R(fr[0], 11, y + 5, 2, 28); R(gold ? '#e0b048' : '#c8a050', 10, y + 18, 1, 3); R(gold ? '#e0b048' : '#c8a050', 13, y + 18, 1, 3);   // 門縫、門環
    }
    R('#2a180e', 0, 71, 24, 1);
  }), 296, 41);
  // 雅座之間的屏風
  const screen = (sx, sy) => {
    g.fillStyle = '#2a1a10'; g.fillRect(sx - 1, sy, 1, 24); g.fillRect(sx + 6, sy, 1, 24);
    g.fillStyle = xian ? '#e8f4f0' : '#f0e8d0'; g.fillRect(sx, sy, 6, 22);
    g.fillStyle = xian ? '#5ab8a0' : '#e07090'; g.fillRect(sx + 1, sy + 4, 3, 3);
    g.fillStyle = '#5a9a5a'; g.fillRect(sx + 2, sy + 10, 3, 7);
    if (gold) { g.fillStyle = '#e0b048'; g.fillRect(sx - 1, sy - 1, 8, 1); }
  };
  // 只在兩張雅座之間立屏風
  const L = Math.min(INN_LEVELS.length - 1, lv), seatsOf = INN_LEVELS[L].tables;
  const up = SCENE.slots(L).map((s, i) => ({ x: s.x - SCENE.F2, y: s.y, seats: seatsOf[i] })).filter(t => t.x >= 0);
  const ext = (t) => typeof Table35 !== 'undefined' ? Table35.ext(t) : { hw: t.seats >= 4 ? 23 : 20 };
  if (!plain) for (const a of up) {
    const b = up.filter(t => t.y === a.y && t.x > a.x).sort((p, q) => p.x - q.x)[0];
    if (!b) continue;
    const l = a.x + ext(a).hw, r = b.x - ext(b).hw;
    if (r - l >= 12) screen(Math.round((l + r) / 2) - 3, a.y - 12);
  }
  // 盆景：v159 改到 Sim.draw 照前後順序畫（Plant159）
  // v21：拉繩吊籃（二樓這一頭）
  if (liftOwned(opts)) {
    drawLiftFrame(g, SCENE.lift2.x - SCENE.F2, 18, 62, gold);
    if (!opts.live) drawLiftBasket(g, SCENE.lift2.x - SCENE.F2, 52, 0, 0);
  }
  // 欄杆（前緣，望得見樓下的大堂）
  g.fillStyle = 'rgba(30,18,10,0.35)'; g.fillRect(44, 174, 276, 6);
  g.fillStyle = RC; g.fillRect(44, 170, 276, 2);
  for (let x = 46; x < 320; x += 6) g.fillRect(x, 172, 1, 8);
  if (gold) { g.fillStyle = '#e0b048'; g.fillRect(44, 170, 276, 1); for (let x = 50; x < 320; x += 18) g.fillRect(x, 174, 2, 2); }
  // 梁上的燈
  const glow = min > 17 * 60 || min < 7 * 60;
  for (const lx of [70, 160, 237]) {   // v201：燈繩讓開窗戶
    g.fillStyle = '#3a2418'; g.fillRect(lx, 0, 1, 42);
    if (glow) Lamp201.add(lx, 46, xian ? 'jade' : 'big', 22);
    if (xian) {   // 琉璃燈
      g.fillStyle = '#e0b048'; g.fillRect(lx - 4, 41, 9, 1); g.fillRect(lx - 4, 51, 9, 1);
      g.fillStyle = '#3a9a8a'; g.fillRect(lx - 3, 42, 7, 9);
      g.fillStyle = '#a8f0e0'; g.fillRect(lx - 1, 43, 3, 7);
      g.fillStyle = '#5ab8a0'; g.fillRect(lx, 52, 1, 4);
    } else if (gold) {
      g.fillStyle = '#e0b048'; g.fillRect(lx - 4, 41, 9, 1); g.fillRect(lx - 4, 51, 9, 1);
      g.fillStyle = '#a81a1a'; g.fillRect(lx - 3, 42, 7, 9);
      g.fillStyle = '#e84a3a'; g.fillRect(lx - 1, 43, 3, 7);
      g.fillStyle = '#c83a2a'; g.fillRect(lx, 52, 1, 4);
    } else {
      g.fillStyle = '#c82a2a'; g.fillRect(lx - 3, 42, 7, 8);
      g.fillStyle = '#e84a3a'; g.fillRect(lx - 2, 43, 5, 6);
      g.fillStyle = '#f0c040'; g.fillRect(lx - 3, 41, 7, 1); g.fillRect(lx - 3, 50, 7, 1);
    }
  }
  if (xian) {   // 仙氣：飄在空中的光點
    for (let i = 0; i < 8; i++) {
      const px = (i * 41 + Math.floor(T * 6) + i * i * 7) % 320, py = 50 + ((i * 29 + Math.floor(T * 3)) % 110);
      g.fillStyle = i % 2 ? 'rgba(200,255,240,0.7)' : 'rgba(255,240,180,0.6)'; g.fillRect(px, py, 1, 1);
    }
  }
}

// ---------- 一樓：四級起廚房角落的拉繩吊籃（v21）----------
(function () {
  if (typeof drawInnBackground !== 'function') return;
  const base = drawInnBackground;
  drawInnBackground = function (g, opts) {
    base(g, opts);
    if ((opts.level || 1) < F2_FROM || !liftOwned(opts)) return;
    drawLiftFrame(g, SCENE.lift1.x, 0, 62, (opts.level || 1) >= 5);
    if (!opts.live) drawLiftBasket(g, SCENE.lift1.x, 52, 0, 0);
  };
})();

// ---------- 一樓：六級「雲來仙樓」的裝飾（蓋在五級的金漆內觀上）----------
(function () {
  if (typeof drawInnBackground !== 'function') return;
  const base = drawInnBackground;
  drawInnBackground = function (g, opts) {
    base(g, opts);
    if ((opts.level || 1) < 6) return;
    SCENE.lux = 6;
    const T = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
    // 迴廊頂的雲紋
    g.fillStyle = '#9ad8c8';
    for (let x = 4; x < 232; x += 14) { g.fillRect(x, 4, 6, 1); g.fillRect(x + 2, 3, 2, 1); }
    // 柱子鑲玉
    for (const px of [40, 126, 230]) { g.fillStyle = '#3a9a8a'; g.fillRect(px, 8, 4, 3); g.fillRect(px, 34, 4, 3); g.fillStyle = '#a8f0e0'; g.fillRect(px + 1, 9, 1, 1); g.fillRect(px + 1, 35, 1, 1); }
    // 地毯四角的雲
    g.fillStyle = '#9ad8c8';
    for (const [cx, cy] of [[70, 60], [198, 60], [70, 152], [198, 152]]) { g.fillRect(cx, cy + 2, 8, 1); g.fillRect(cx + 1, cy + 1, 3, 1); g.fillRect(cx + 4, cy, 3, 1); }
    // 門口的一對香爐
    for (const hx of [10, 46]) {
      g.fillStyle = '#5a4a3a'; g.fillRect(hx, 166, 6, 6);
      g.fillStyle = '#c8a050'; g.fillRect(hx - 1, 165, 8, 2);
      const s = Math.floor(T * 2 + hx) % 4;
      g.fillStyle = 'rgba(230,230,240,0.6)'; g.fillRect(hx + 2 + (s % 2), 161 - s, 1, 2); g.fillRect(hx + 3 - (s % 2), 157 - s, 1, 2);
    }
    // 樓梯口掛上「仙樓」的牌子
    g.drawImage(Pic201('xianlou', 32, 16, (R, c) => Glyph201.plaque(c, 15.5, 0, '仙樓', { bg: '#1a4a4c' })), 5, 0);   // v201：真的字
  };
})();

// ---------- 畫面上的「二樓」按鈕 ----------
const Floor2 = {
  // 二樓目前有幾組客人
  guests() {
    // v157（2026-12-19 使用者回報：白天排菜時二樓分頁也亮「1」）：只算營業中；打烊後 Sim.parties 還留著昨天最後幾組客人
    if (typeof Sim === 'undefined' || !Sim.active || !Sim.parties) return 0;
    return Sim.parties.filter(p => p.members && p.members.some(m => m.x >= SCENE.F2)).length;
  },
};
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  UI.floor2 = false;
});
