// 畫面第 3 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v38fx、v38icons

;
// ===== [v38fx.js] 技能特效與出手命中節奏 =====
// ============================================================
//  v38：技能戰鬥動畫與音效
//  ・47 招主動技能各有自己的特效，長 1～3 秒：蓄勢 → 出手／飛行 → 命中 → 餘韻
//  ・傷害數字、頓點、白閃、震動、命中音、倒下的淡出，等招式真正打中時才出現
//    （只延後畫面與聲音，戰鬥的結果在出手當下就算好了，跟以前一樣）
//  ・節奏 ×2 時特效也快一倍；快轉（r.fast）與無頭模擬（Explore.headless）不受影響
//  ・音效：前搖時一段起手音（SFX_VFX），命中、飛出等瞬間由特效本身觸發
//  （載入順序：… → v37team → v38herb → v38bal → v38fx → v38icons）
// ============================================================

(function () {
  if (typeof VFX === 'undefined' || typeof FX === 'undefined' || typeof Explore === 'undefined') return;

  // ---------- 每招一個專屬特效 ----------
  const SKILL_VFX = {
    'player:野炊': 'campfire', 'lian:藥膳': 'herbsoup', 'qing:青嵐劍訣': 'qinglan', 'qing:流雲劍式': 'liuyun',
    'mo:符墨': 'fumo', 'miao:藤蔓纏繞': 'tengman', 'shan:金鐘罩': 'jinzhong', 'shan:崩山拳': 'bengshan',
    'jiu:狐火': 'foxflame', 'jiu:狐火燎原': 'liaoyuan', 'tie:破甲錘': 'pojia', 'tie:隕鐵開天錘': 'kaitian',
    'xuan:五雷正法': 'wulei', 'xuan:天罡雷陣': 'tiangang', 'jinling:金鈴快刀': 'kuaidao', 'shenyan:鐵尺鎖拿': 'suona',
    'ruyan:驚堂木': 'jingtang', 'aishan:彎刀旋舞': 'xuanwu', 'yan:萬劍歸宗': 'wanjian', 'yan:無名一劍': 'wuming',
    'xiefu:蒸汽過載': 'zhengqi', 'lubu:方天畫戟': 'fangtian', 'lubu:轅門射戟': 'yuanmen', 'yaoguang:北斗落星': 'qixing',
    'yaoguang:星河倒懸': 'xinghe', 'baizhi:銀針回春': 'yinzhen', 'moyu:穿雲箭': 'chuanyun', 'moyu:連珠箭雨': 'lianzhu',
    'aniu:鐵肩硬扛': 'tiejian', 'aniu:過肩摔': 'guojian', 'sunpo:薑母茶': 'jiangcha', 'haire:潮聲': 'chaosheng',
    'mohui:照影': 'zhaoying', 'tiangu:桂花糖水': 'tangshui', 'hailao:左右開弓': 'zuoyou', 'hailao:翻江倒海': 'fanjiang',
    'zhongwan:晨鐘': 'chenzhong', 'zhongwan:光陰回溯': 'huisu', 'guqu:破陣樂': 'pozhen', 'hongxiao:劍器舞': 'jianqi',
    'xiaoqi:飛刀': 'feidao', 'qiushui:漁叉': 'yucha', 'huiming:甘露齋湯': 'ganlu', 'xueshou:血手印': 'xueyin',
    'xueshou:紅麴潑墨': 'pomo', 'shiguang:流沙': 'liusha', 'shiguang:昨日重現': 'zuori',
  };
  // 對自己人放的（回復、護體、樂曲）
  const PARTY_FX = new Set(['campfire', 'herbsoup', 'jinzhong', 'yinzhen', 'tiejian', 'jiangcha', 'chaosheng', 'tangshui', 'huisu', 'pozhen', 'jianqi', 'ganlu', 'zuori']);
  const IMP = {}, WIND = {};   // IMP：主要命中落在特效的第幾成（0～1）｜WIND：前搖起手音

  // ---------- 繪圖小工具 ----------
  const seg = FX.seg, lerp = FX.lerp, RING = FX.ring, STAR = FX.star, GLOW = FX.glow, LINE = FX.line;
  const CL = (v) => Math.max(0, Math.min(1, v));
  const OUT = (q) => 1 - (1 - q) * (1 - q), IN = (q) => q * q;
  const GY = 166;   // 地面
  const R = (e, i) => { const v = Math.sin(e.seed * 0.37 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };   // 同一招固定的亂數
  const TG = (e) => e.to[0] || { x: 240, y: 142, h: 48 };
  const LIST = (e) => (e.to.length ? e.to : [TG(e)]);
  const MID = (e) => { const L = LIST(e); return { x: L.reduce((s, t) => s + t.x, 0) / L.length, y: L.reduce((s, t) => s + t.y, 0) / L.length }; };
  const XS = (e) => (e.party.length ? e.party : [e.from]).map(m => m.x);
  const PMID = (e) => { const xs = XS(e); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: e.from.y }; };
  const TOP = (t) => t.y - (t.h || 40) / 2;
  const P = (g, x, y, w, h, c, a = 1) => { g.globalAlpha = CL(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const ELL = (g, x, y, rx, ry, c, a = 1) => FX.disc ? FX.disc(g, x, y, rx, ry, c, CL(a)) : (g.globalAlpha = CL(a), g.fillStyle = c, g.fillRect(Math.round(x - rx), Math.round(y - ry), Math.max(1, Math.round(rx * 2)), Math.max(1, Math.round(ry * 2))));
  const DOME = (g, cx, rx, ry, c, a = 1) => { g.globalAlpha = CL(a); g.fillStyle = c; const H = Math.max(1, Math.round(ry)); for (let dy = 0; dy <= H; dy++) { const k = 1 - (dy * dy) / (H * H + 0.25); if (k <= 0) continue; const w = Math.max(1, Math.round(rx * Math.sqrt(k))); g.fillRect(Math.round(cx) - w, GY - dy, w * 2 + 1, 1); } };
  const ARC = (g, x, y, r, a0, a1, w, c, a = 1) => { if (a <= 0.004 || r < 0.5) return; const n = Math.max(6, Math.min(28, Math.round(Math.abs(a1 - a0) * r * 0.6))); let px = x + Math.cos(a0) * r, py = y + Math.sin(a0) * r; for (let i = 1; i <= n; i++) { const an = a0 + (a1 - a0) * (i / n), nx = x + Math.cos(an) * r, ny = y + Math.sin(an) * r; LINE(g, px, py, nx, ny, w, c, CL(a)); px = nx; py = ny; } };
  const BEAM = (g, x1, y1, x2, y2, w, c, a = 1) => { LINE(g, x1, y1, x2, y2, w, c, 0.45 * CL(a)); LINE(g, x1, y1, x2, y2, Math.max(1, w / 3), '#ffffff', CL(a)); };
  const LIT = (g, fn) => { g.save(); try { g.globalCompositeOperation = 'lighter'; fn(); } finally { g.restore(); } };   // 出錯也要 restore，不然畫布會一直偏移
  const SPR = (g, rows, pal, x, y, s = 1, a = 1, flip = false) => {
    const h = rows.length, w = rows[0].length, ox = Math.round(x - w * s / 2), oy = Math.round(y - h * s / 2);
    g.globalAlpha = CL(a);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = rows[j][flip ? w - 1 - i : i]; if (c === '.') continue; g.fillStyle = pal[c]; g.fillRect(ox + i * s, oy + j * s, s, s); }
  };
  const ONCE = (e, k, fn) => FX.once(e, k, fn);
  const AT = (e, p, at, k, fn) => { if (p >= at) ONCE(e, k, fn); };                        // 到了某個時間點做一次
  const quiet = () => typeof Sfx === 'undefined' || !!(Explore.run && Explore.run.fast);
  const SND = (e, k, name) => ONCE(e, '♪' + k, () => { if (!quiet()) Sfx.play(name); });
  const SAT = (e, p, at, name, k) => { if (p >= at) SND(e, k || name + '@' + at, name); };
  const BURST = (x, y, n, cols, sp, life, gr, sz) => Explore.burst(x, y, n, cols, sp, life, gr, sz);
  const SHAKE = (v) => { Explore.shake = Math.max(Explore.shake || 0, v); };
  const SPK = (x, y, vx, vy, gr, life, c, s = 1) => { if (!Explore.headless) Explore.sparks.push({ x, y, vx, vy, g: gr, t: 0, life, c, s }); };
  const HEAL = (g, e, p, cols, cross) => FX.heal(g, e, CL(p), cols, cross);
  const DARK = (g, a) => { if (a > 0.003) { g.globalAlpha = CL(a); g.fillStyle = '#00000a'; g.fillRect(0, 0, 320, 180); } };   // 先壓暗再畫，招式本身才亮

  // —— 像素小圖 ——
  const TOSS = ['...ooo.....', '..orwro.oo.', '..orrro.oro', '...ooooooo.', '.ooorrroo..', 'oro.orrro..', 'oo..orrro..', '...ooooroo.', '..orro.orro', '.oroo...oo.', '.oo........'], TOSS_R = TOSS[0].split('').map((_, i) => TOSS.map((s) => s[i]).reverse().join(''));   // 被甩出去的人影，和轉九十度的樣子
  const GHOST = (img) => {   // 對手的影子：照牠的外形塗成淺色，只留一點原本的明暗
    if (!img || img.ghost201) return img && img.ghost201;
    const c = document.createElement('canvas'), W = c.width = img.width, H = c.height = img.height, x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const D = x.getImageData(0, 0, W, H), d = D.data; for (let i = 0; i < d.length; i += 4) { const on = d[i + 3] > 200, v = (d[i] + d[i + 1] + d[i + 2]) / 765; d[i] = on ? 156 + v * 160 : 0; d[i + 1] = on ? 96 + v * 230 : 0; d[i + 2] = on ? 84 + v * 210 : 0; d[i + 3] = on ? 255 : 0; }
    x.putImageData(D, 0, 0); c.pad43 = img.pad43; return (img.ghost201 = c);
  };
  const WHO = (t) => { const r = Explore.run, b = r && (r.battle || Explore.lastFoes); return b ? [b, ...(b.adds || [])].find((f) => { const q = Explore.foePos(f); return Math.abs(q.x - t.x) < 1 && Math.abs(q.y - t.y) < 1; }) : null; };   // 站在這個位置的是誰
  const FIST2 = ['.ccoooooooo....', 'cCCoWWWyoyyoyo.', 'cCCoWWyyoyyoyyo', 'cCCoWyyyoyyoyyo', 'cCCoyyyyoyyoyyo', 'cCCoyyoooooyoyo', 'cCCoyoyyyyyooyo', 'cCCooyyyyyyyoo.', 'cCCooddddddoo..', '.ccooooooooo...'];   // 握緊的拳頭（指節朝右）
  const FIST = ['.yyyy...', 'yYYYyy..', 'yyyyyyy.', 'yyyyyyyy', 'yyyyyyy.', '.yyyyy..'];
  const FOX = ['b.......b', 'bb.....bb', 'bBb...bBb', 'bbbbbbbbb', 'bbWbbbWbb', '.bbbbbbb.', '..bbBbb..', '...bbb...'];
  const PALM = ['...r.r....', '.r.r.r.r..', '.r.r.r.r..', '.r.r.r.r..', '.rrrrrrr..', '.rrrrrrr.r', '.rrrrrrrrr', '.rrrrrrrr.', '..rrrrrr..', '..rrrrrr..', '...rrrr...'];
  const NOTE = ['..y..', '..yy.', '..y.y', '..y..', 'yyy..', 'yy...'];

  // —— 道具 ——
  const flame = (g, x, y, h, w, cols, t, a = 1) => {   // 一叢火舌（底部在 y）
    for (let i = -w; i <= w; i++) {
      const hh = Math.max(1, h * (1 - Math.abs(i) / (w + 1)) * (0.7 + 0.3 * Math.sin(t * 24 + i * 1.7)));
      P(g, x + i, y - hh, 1, hh, cols[0], a);
      if (hh > 3) P(g, x + i, y - hh * 0.6, 1, hh * 0.6, cols[1], a);
      if (hh > 5 && Math.abs(i) <= w / 2) P(g, x + i, y - hh * 0.3, 1, hh * 0.3, cols[2], a);
    }
  };
  const pot = (g, x, y, a, body = '#3a3434', rim = '#8a8090', soup = '#e0c060') => {
    ELL(g, x, y + 1, 8, 6, body, a); P(g, x - 8, y - 4, 16, 5, body, a); P(g, x - 9, y - 5, 18, 2, rim, a); P(g, x - 7, y - 4, 14, 1, soup, a);
    P(g, x - 11, y - 3, 2, 2, rim, a); P(g, x + 9, y - 3, 2, 2, rim, a);
  };
  const bowl = (g, x, y, a, soup = '#e0c060') => { P(g, x - 4, y, 8, 1, soup, a); P(g, x - 4, y + 1, 8, 2, '#e8e8f0', a); P(g, x - 3, y + 3, 6, 1, '#c8c8d8', a); P(g, x - 1, y + 4, 2, 1, '#a8a8b8', a); };
  const bellShape = (g, cx, by, w, h, body, hi, rim, a) => Fx201.bell(g, cx, by, w, h, body, hi, rim, a);   // by＝鐘口；v201：畫法在 art-09，兩支檔案共用一份
  const hammerSpr = (g, x, y, an, len, a) => { g.save(); g.translate(x, y); g.rotate(an); g.globalAlpha = CL(a); g.fillStyle = '#7a4a2a'; g.fillRect(0, -1, len, 3); g.fillStyle = '#5a5a66'; g.fillRect(len - 4, -7, 10, 15); g.fillStyle = '#a0a0b0'; g.fillRect(len - 4, -7, 10, 3); g.fillStyle = '#3a3a44'; g.fillRect(len + 4, -7, 2, 15); g.restore(); };
  const halberd = (g, x, y, rot, len, a = 1, shaft = '#5a2a1a') => {
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = CL(a);
    g.fillStyle = shaft; g.fillRect(-len / 2, -1, len, 2); g.fillStyle = '#d8d8e8'; g.fillRect(len / 2, -1, 6, 2); g.fillRect(len / 2 + 6, -0.5, 3, 1);
    g.strokeStyle = '#e8e8f0'; g.lineWidth = 2; g.beginPath(); g.arc(len / 2 - 2, -5, 4, -0.2, Math.PI * 0.9); g.stroke(); g.beginPath(); g.arc(len / 2 - 2, 5, 4, -Math.PI * 0.9, 0.2); g.stroke();
    g.fillStyle = '#ff3020'; g.fillRect(len / 2 - 6, -2, 2, 4); g.restore();
  };
  const swordDown = (g, x, y, a) => { g.globalAlpha = CL(a); g.fillStyle = '#f4ffff'; g.fillRect(x, y - 12, 1, 12); g.fillStyle = '#a0b8c8'; g.fillRect(x + 1, y - 12, 1, 11); g.fillStyle = '#e0b040'; g.fillRect(x - 2, y - 13, 5, 1); g.fillStyle = '#6a3a20'; g.fillRect(x, y - 16, 1, 3); };
  const bolt = (g, x0, y0, x1, y1, w, col, sd) => {   // 一道純像素閃電
    const pts = [[x0, y0]], n = Math.max(3, Math.round((y1 - y0) / 10));
    for (let i = 1; i < n; i++) { const u = i / n; pts.push([lerp(x0, x1, u) + Math.sin(sd * 37 + i * 7.3) * 7, lerp(y0, y1, u)]); }
    pts.push([x1, y1]);
    const fl = Math.floor(sd) % 2 ? 1 : 0.7;
    for (const [lw, c, al] of [[w, col, 0.55], [Math.max(1, w / 3), '#ffffff', 1]]) {
      for (let i = 0; i < pts.length - 1; i++) LINE(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], lw, c, al * fl);
    }
    GLOW(g, x1, y1, w * 2, col, 0.6);
  };
  const gear = (g, x, y, r, rot, body, hi, a = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = CL(a); g.fillStyle = body; for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillRect(-1.5, -r - 2, 3, 3); } g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(0, 0, r * 0.45, 0, Math.PI * 2); g.fill(); g.restore(); };
  const teapot = (g, x, y, rot, a) => { g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = CL(a); g.fillStyle = '#8a4a2a'; g.beginPath(); g.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2); g.fill(); g.fillRect(-2, -7, 4, 2); g.fillStyle = '#b06a3a'; g.fillRect(-5, -3, 4, 2); g.strokeStyle = '#8a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(6, 0); g.lineTo(11, -4); g.stroke(); g.beginPath(); g.arc(-8, 0, 3, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); g.restore(); };
  const mirror = (g, x, y, a, t) => {
    x = Math.round(x); y = Math.round(y);
    ELL(g, x, y, 9, 11, '#5a3c14', a); ELL(g, x, y, 8, 10, '#c89040', a); ELL(g, x, y, 6, 8, '#3c6ea0', a); ELL(g, x, y, 5, 7, '#8cc4e8', a); ELL(g, x - 1, y - 2, 3, 4, '#d8f0ff', a);
    for (let k = 0; k < 8; k++) { const an = k * 0.785 + 0.39; P(g, x + Math.cos(an) * 7.4, y + Math.sin(an) * 9.4, 1, 1, '#fff0b0', a); }   // 鏡框上的乳釘
    const gl = Math.floor(((t * 1.5) % 1) * 12); for (let k = -3; k <= 3; k++) { const gx = x + k + gl - 6, gy = y - k; if (Math.hypot((gx - x) / 5, (gy - y) / 7) < 1) P(g, gx, gy, 2, 1, '#ffffff', a); }
    P(g, x - 1, y + 11, 3, 2, '#c89040', a); P(g, x, y + 13, 1, 2, '#d03a30', a); P(g, x - 1, y + 15, 3, 3, '#d03a30', a);
  };
  const lotus = (g, x, y, o, a) => {
    if (o <= 0) return;
    for (let k = -3; k <= 3; k++) { const an = k * 0.38 * o; g.save(); g.translate(x, y + 4); g.rotate(an); g.globalAlpha = CL(a); g.fillStyle = Math.abs(k) % 2 ? '#ffb0d0' : '#ffd8e8'; g.beginPath(); g.ellipse(0, -7 * (0.6 + 0.4 * o), 3, 7 * (0.6 + 0.4 * o), 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    P(g, x - 8, y + 4, 16, 2, '#4a9a5a', a); P(g, x - 2, y - 1, 4, 3, '#ffe070', a * o);
  };
  const fu = (g, x, y, rot, n, a) => {   // 黃符紙（n＝寫了幾筆）
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = CL(a); g.fillStyle = '#f0d860'; g.fillRect(-4, -8, 8, 16); g.fillStyle = '#c8a830'; g.fillRect(-4, -8, 8, 1); g.fillRect(-4, 7, 8, 1);
    g.fillStyle = '#c01818'; [[-2, -6, 4, 1], [0, -6, 1, 6], [-2, -2, 4, 1], [-3, 1, 6, 1], [0, 1, 1, 5], [-2, 4, 4, 1]].slice(0, n).forEach(([a1, b1, w, h]) => g.fillRect(a1, b1, w, h)); g.restore();
  };
  const bow = (g, x, y, dr, a, col = '#a06a30') => {   // 弓（dr＝拉開多少）
    ARC(g, x - 4, y, 10, -1.1, 1.1, 2, col, a);
    const sx = x - 4 + Math.cos(1.1) * 10, dy = Math.sin(1.1) * 10, px = sx - dr * 7;
    LINE(g, sx, y - dy, px, y, 1, '#e8e8e8', a); LINE(g, px, y, sx, y + dy, 1, '#e8e8e8', a);
    if (dr > 0) { LINE(g, px, y, px + 14, y, 1, '#d8c090', a); P(g, px + 14, y - 1, 2, 3, '#e0e0f0', a); GLOW(g, px + 14, y, 3 + dr * 4, '#ffe8a0', 0.4 * a * dr); }
  };
  const hourglass = (g, x, y, rot, u, a) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = CL(a);
    g.fillStyle = '#8a6a3a'; g.fillRect(-6, -10, 12, 2); g.fillRect(-6, 8, 12, 2);
    g.fillStyle = 'rgba(220,240,255,0.5)'; g.beginPath(); g.moveTo(-5, -8); g.lineTo(5, -8); g.lineTo(1, 0); g.lineTo(5, 8); g.lineTo(-5, 8); g.lineTo(-1, 0); g.closePath(); g.fill();
    g.fillStyle = '#e8c070'; const tp = 6 * (1 - u); g.beginPath(); g.moveTo(-tp * 0.7, -2 - tp); g.lineTo(tp * 0.7, -2 - tp); g.lineTo(0, -1); g.closePath(); g.fill();
    g.fillRect(-0.5, -1, 1, 8); g.fillRect(-4 * u - 1, 8 - 4 * u, 8 * u + 2, 4 * u); g.restore();
  };

  // 登記一招：名稱、長度（秒）、命中落點、前搖音效、畫法
  const def = (k, life, imp, wind, fn) => { VFX[k] = (g, e, p) => fn(g, e, p, imp) || {}; VFX_LIFE[k] = life; IMP[k] = imp; WIND[k] = wind; };

  // ============================================================
  //  回復、護體、樂曲
  // ============================================================
  def('campfire', 1.6, 0.55, 'wu_cook', (g, e, p, imp) => {        // 野炊：生火、架鍋、湯碗分給大家
    const c = e.from, fx = c.x + 13, a = 1 - seg(p, 0.85, 1);
    P(g, fx - 6, GY - 2, 12, 2, '#6a3a1a', a); P(g, fx - 5, GY - 3, 3, 1, '#8a5a2a', a); P(g, fx + 2, GY - 3, 3, 1, '#8a5a2a', a);
    LIT(g, () => flame(g, fx, GY - 2, 4 + 6 * OUT(seg(p, 0, 0.25)), 4, ['#ff6020', '#ffb040', '#fff0a0'], e.t, a));
    SAT(e, p, 0, 'x_campfire');
    if (p >= 0.1) pot(g, fx, lerp(GY - 44, GY - 12, IN(seg(p, 0.1, 0.25))), a);
    AT(e, p, 0.25, 'land', () => BURST(fx, GY - 10, 6, ['#c8b090', '#ffffff'], 30, 0.3));
    if (p > 0.25) FX.steam(g, fx, GY - 18, (e.t * 0.8) % 1, '#ffffff', 3);
    e.party.forEach((m, i) => { const s = seg(p, imp - 0.14 + i * 0.03, imp + i * 0.03); if (s > 0 && s < 1) bowl(g, lerp(fx, m.x, s), lerp(GY - 18, m.y - 26, s) - Math.sin(s * Math.PI) * 18, 1, '#e8c060'); });
    SAT(e, p, imp, 'x_heal_warm');
    if (p >= imp) HEAL(g, e, seg(p, imp, 1), ['#ffc060', '#fff0c0', '#90ff90']);
  });
  def('herbsoup', 1.7, 0.55, 'wu_cook', (g, e, p, imp) => {        // 藥膳：藥材落進陶罐、藥香盤旋
    const c = e.from, x = c.x + 2, y = c.y - 34, a = 1 - seg(p, 0.85, 1);
    pot(g, x, y, Math.min(a, seg(p, 0, 0.12)), '#7a4a2a', '#b07a4a', '#5a8a3a');
    SAT(e, p, 0.05, 'x_herbdrop');
    for (let i = 0; i < 6; i++) {
      const q = seg(p, 0.05 + i * 0.035, 0.2 + i * 0.035); if (q <= 0 || q >= 1) continue;
      const lx = x + (R(e, i) - 0.5) * 24 * (1 - q), ly = lerp(y - 40, y - 4, IN(q));
      P(g, lx, ly, 3, 2, ['#5aa040', '#a06040', '#d8b060'][i % 3], 1); P(g, lx + 1, ly - 1, 1, 1, '#90e070', 1);
    }
    if (p > 0.25 && p < 0.8) for (let i = 0; i < 4; i++) { const b = (e.t * 2 + R(e, i + 9)) % 1; ELL(g, x - 5 + i * 3, y - 5 - b * 6, 1.5, 1.5, '#a0e080', (1 - b) * a); }
    SAT(e, p, 0.28, 'x_bubble');
    const s = seg(p, 0.3, imp);
    if (s > 0 && p < imp + 0.08) for (let k = 0; k < 14; k++) { const u = k / 14, an = u * 9 + e.t * 6, rr = 3 + u * 9; P(g, x + Math.cos(an) * rr, y - 6 - u * 26 * s, 2, 2, k % 2 ? '#c0ff90' : '#ffe080', (1 - u) * 0.9 * a); }
    e.party.forEach(m => { const q = seg(p, imp - 0.1, imp); if (q > 0 && q < 1) GLOW(g, lerp(x, m.x, q), lerp(y - 30, m.y - 20, q), 4, '#a0ff80', 0.8); });
    SAT(e, p, imp, 'x_heal_herb');
    if (p >= imp) HEAL(g, e, seg(p, imp, 1), ['#80ff90', '#e0ffe0', '#ffe080']);
  });
  def('yinzhen', 1.6, 0.4, 'wu_heal', (g, e, p, imp) => {          // 銀針回春：金針排開、射進穴位、經絡亮起
    const c = e.from;
    if (p < 0.22) { const a = seg(p, 0, 0.1); for (let k = 0; k < 7; k++) { const an = -2.4 + k * 0.3, x = c.x + 4 + Math.cos(an) * 12, y = c.y - 14 + Math.sin(an) * 10; LINE(g, x, y, x + Math.cos(an) * 5, y + Math.sin(an) * 5, 1, '#e8f0ff', a); P(g, x + Math.cos(an) * 5, y + Math.sin(an) * 5, 1, 1, '#ffffff', a); } }
    SAT(e, p, 0.18, 'x_needles');
    e.party.forEach((m, i) => [-14, -4, 6].forEach((dy, k) => {
      const q = seg(p, 0.2 + k * 0.03 + i * 0.02, imp); if (q <= 0) return;
      const tx = m.x + (k - 1) * 3, ty = m.y + dy - 4;
      if (q < 1) { const x = lerp(c.x + 4, tx, q), y = lerp(c.y - 20, ty, q) - Math.sin(q * Math.PI) * 10; LINE(g, x - 4, y, x + 2, y, 1, '#e8f0ff', 1); GLOW(g, x, y, 2, '#ffffff', 0.6); }
      else { const r = seg(p, imp, 0.95); GLOW(g, tx, ty, 4 + Math.sin(e.t * 10 + k), '#80ffb0', 0.7 * (1 - r)); P(g, tx, ty - 3, 1, 4, '#e8f0ff', 1 - r); }
    }));
    const l = seg(p, imp, 0.7);
    if (l > 0) e.party.forEach(m => LINE(g, m.x - 3, m.y - 18, m.x - 3, lerp(m.y - 18, m.y + 2, l), 1, '#80ffb0', 0.8 * (1 - seg(p, 0.8, 1))));
    SAT(e, p, imp, 'x_heal_chime');
    if (p >= imp) HEAL(g, e, seg(p, imp, 1), ['#80ffb0', '#ffffff', '#c0f0ff']);
  });
  def('jiangcha', 1.5, 0.5, 'wu_cook', (g, e, p, imp) => {         // 薑母茶：倒茶、薑片、暖香飄向大家
    const c = e.from, px = c.x + 6, py = c.y - 36;
    if (p < 0.6) {
      const pa = Math.min(1, seg(p, 0, 0.08) * 2) * (1 - seg(p, 0.5, 0.6));
      teapot(g, px, py, OUT(seg(p, 0, 0.2)) * 0.7, pa);
      if (p > 0.12 && p < 0.45) { const sx = px + 10, sy = py + 2; for (let y = 0; y < 16; y += 2) P(g, sx + Math.sin(y + e.t * 20) * 0.5, sy + y, 1, 2, '#d89040', pa); bowl(g, sx, sy + 18, pa, '#d89040'); }
    }
    SAT(e, p, 0.1, 'x_pour');
    for (let i = 0; i < 5; i++) { const u = seg(p, 0.15 + i * 0.05, 0.6 + i * 0.05); if (u <= 0 || u >= 1) continue; const x = px + 10 + Math.sin(u * 6 + i) * 10, y = py + 20 - u * 20; P(g, x, y, 3, 3, '#f0d070', 1 - u); P(g, x + 1, y + 1, 1, 1, '#c8a040', 1 - u); }
    e.party.forEach((m, i) => { for (let k = 0; k < 6; k++) { const u = seg(p, 0.3 + k * 0.025 + i * 0.02, imp + k * 0.025); if (u <= 0 || u >= 1) continue; ELL(g, lerp(px + 10, m.x, u) + Math.sin(u * 10 + k) * 4, lerp(py + 16, m.y - 16, u), 3, 2, '#ffc080', 0.6 * (1 - u * 0.5)); } });
    SAT(e, p, imp, 'x_heal_warm');
    if (p >= imp) { e.party.forEach(m => GLOW(g, m.x, m.y, 14 * (1 - seg(p, imp, 1)), '#ff9040', 0.4)); HEAL(g, e, seg(p, imp, 1), ['#ffc060', '#fff0c0', '#ffa040']); }
  });
  def('chaosheng', 1.8, 0.45, 'wu_water', (g, e, p, imp) => {      // 潮聲：歌聲化成音符、一道溫柔的浪捲過大家
    const c = e.from, xs = XS(e), x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30, a = 1 - seg(p, 0.85, 1);
    for (let k = 0; k < 6; k++) { const u = seg(p, k * 0.06, 0.5 + k * 0.06); if (u <= 0 || u >= 1) continue; SPR(g, NOTE, { y: k % 2 ? '#90d8ff' : '#e0f4ff' }, c.x + 6 + u * 20 + Math.sin(u * 8 + k) * 4, c.y - 26 - u * 24, 1, 1 - u); }
    SAT(e, p, 0, 'x_tide');
    [[0.15, imp + 0.05, 14], [0.5, 0.9, 9]].forEach(([s0, s1, H]) => {
      const q = seg(p, s0, s1); if (q <= 0 || q >= 1) return;
      // 地上先漫過一層薄水，一道小浪在前面推，到了盡頭碎成泡沫
      const front = lerp(x0, x1 + 20, q);
      for (let x = x0; x <= front; x += 2) { const yy = GY - 2 - FX.sea(x * 1.8, e.t * 1.6) * 1.6 * Math.sin(q * Math.PI); P(g, x, yy, 2, GY + 2 - yy, '#4aa0e0', 0.42 * a * Math.sin(q * Math.PI)); }
      FX.surf(g, { q: 0.06 + q * 0.9, x: front, H: H * 1.25, dir: 1, gy: GY + 1, L: 40, c: ['#2f7fc4', '#4aa0e0', '#e0f8ff'], a: 0.9 * a, t: e.t, s: s0 * 10, brk: [0.3, 0.68, 0.88] });
    });
    if (p > imp) for (let i = 0; i < 6; i++) { const u = (e.t * 0.9 + R(e, i)) % 1; ELL(g, x0 + 20 + R(e, i + 7) * (x1 - x0 - 40), GY - 4 - u * 34, 1.5, 1.5, '#c0ecff', (1 - u) * a); }
    SAT(e, p, imp, 'x_heal_chime');
    if (p >= imp) HEAL(g, e, seg(p, imp, 1), ['#60d0ff', '#e0f8ff', '#90ffd0']);
  });
  def('tangshui', 1.5, 0.5, 'wu_heal', (g, e, p, imp) => {         // 桂花糖水：桂花飄落、糖露落到每個人身上
    const c = e.from, bx = c.x + 4, by = c.y - 30, a = 1 - seg(p, 0.85, 1), xs = XS(e), lo = Math.min(...xs) - 20, wd = Math.max(...xs) - Math.min(...xs) + 40;
    for (let i = 0; i < 16; i++) { const u = seg(p, R(e, i) * 0.3, R(e, i) * 0.3 + 0.6); if (u <= 0 || u >= 1) continue; P(g, lo + R(e, i + 40) * wd + Math.sin(u * 6 + i) * 6, lerp(60, GY - 4, u), 2, 2, i % 3 ? '#ffb020' : '#ffe070', (1 - seg(u, 0.8, 1)) * a); }
    if (p < 0.6) { const ba = Math.min(1, p * 8) * (1 - seg(p, 0.5, 0.6)); bowl(g, bx, by, ba, '#f0c040'); GLOW(g, bx, by, 8, '#ffd060', 0.4 * ba); FX.steam(g, bx, by - 4, (e.t * 0.7) % 1, '#fff0c0', 2); }
    SAT(e, p, 0, 'x_syrup');
    e.party.forEach((m, i) => { const q = seg(p, 0.3 + i * 0.03, imp); if (q <= 0 || q >= 1) return; const x = lerp(bx, m.x, q), y = lerp(by, m.y - 20, q) - Math.sin(q * Math.PI) * 14; ELL(g, x, y, 2, 3, '#ffd040', 1); P(g, x - 1, y - 2, 1, 1, '#ffffff', 1); });
    SAT(e, p, imp, 'x_heal_chime');
    if (p >= imp) { const r = seg(p, imp, 1); HEAL(g, e, r, ['#ffd060', '#fff8d0', '#ffb040']); e.party.forEach((m, i) => STAR(g, m.x + Math.sin(e.t * 4 + i) * 8, m.y - 20 - r * 10, 2.5, '#fff0a0', 1 - r, 4)); }
  });
  def('ganlu', 1.6, 0.5, 'wu_heal', (g, e, p, imp) => {            // 甘露齋湯：佛光、蓮花綻開、甘露滴下
    const m = PMID(e), lx = m.x, ly = 82, a = 1 - seg(p, 0.85, 1), o = OUT(seg(p, 0, 0.35));
    SAT(e, p, 0, 'x_lotus');
    if (o > 0) { LIT(g, () => { GLOW(g, lx, ly, 28 * o, '#ffe8a0', 0.35 * a); for (let k = 0; k < 12; k++) { const an = k * Math.PI / 6 + e.t * 0.4; LINE(g, lx + Math.cos(an) * 12, ly + Math.sin(an) * 12, lx + Math.cos(an) * 36 * o, ly + Math.sin(an) * 36 * o, 1, '#fff0c0', 0.3 * a); } }); RING(g, lx, ly, 24 * o, 1, '#ffe8a0', 0.6 * a); }
    lotus(g, lx, ly, o, a);
    e.party.forEach((mm, i) => { for (let k = 0; k < 2; k++) { const q = seg(p, 0.3 + k * 0.08 + i * 0.02, imp + k * 0.08); if (q <= 0 || q >= 1) continue; const x = lerp(lx, mm.x, q), y = lerp(ly + 4, mm.y - 20, IN(q)); ELL(g, x, y, 1.5, 2.5, '#c0f0ff', 1); P(g, x - 1, y - 1, 1, 1, '#ffffff', 1); } });
    const r = seg(p, imp, 1);
    if (r > 0) e.party.forEach(mm => RING(g, mm.x, mm.y - 18, 2 + r * 12, 1, '#c0f0ff', 1 - r, 0.4));
    SAT(e, p, imp, 'x_heal_chime');
    if (p >= imp) HEAL(g, e, r, ['#ffe8a0', '#ffffff', '#a0ffc0']);
  });
  def('huisu', 1.8, 0.55, 'wu_clock', (g, e, p, imp) => {          // 光陰回溯：鐘面倒轉、金沙倒流、殘影收回
    const m = PMID(e), cx = m.x, cy = 70, a = Math.min(1, seg(p, 0, 0.15) * 1.5) * (1 - seg(p, 0.8, 1));
    if (a > 0) {
      ELL(g, cx, cy, 22, 22, '#3a2a10', 0.5 * a); RING(g, cx, cy, 22, 2, '#ffd060', a); RING(g, cx, cy, 18, 1, '#ffe8a0', 0.6 * a);
      for (let k = 0; k < 12; k++) { const an = k * Math.PI / 6; P(g, cx + Math.cos(an) * 19 - 1, cy + Math.sin(an) * 19 - 1, 2, 2, '#ffe8a0', a); }
      const rot = -e.t * 8; LINE(g, cx, cy, cx + Math.cos(rot) * 15, cy + Math.sin(rot) * 15, 1.5, '#ffffff', a); LINE(g, cx, cy, cx + Math.cos(rot / 12) * 10, cy + Math.sin(rot / 12) * 10, 2, '#ffd060', a); P(g, cx - 1, cy - 1, 3, 3, '#ffffff', a);
    }
    SAT(e, p, 0, 'x_tickback'); SAT(e, p, 0.3, 'x_rewind');
    const q = seg(p, 0.25, imp + 0.1);
    if (q > 0 && p < 0.8) e.party.forEach((mm, i) => { for (let k = 0; k < 8; k++) { const u = (e.t * 1.4 + R(e, i * 8 + k)) % 1; P(g, mm.x - 10 + R(e, k + i * 5) * 20, lerp(GY, mm.y - 10, u), 1, 2, '#ffd060', (1 - u) * q * a); } });
    const gh = seg(p, 0.3, imp);
    if (gh > 0 && gh < 1) e.party.forEach(mm => { for (let k = 1; k <= 3; k++) ELL(g, mm.x - k * 6 * (1 - gh), mm.y - 4, 6, 14, '#ffe8a0', 0.12 * k * (1 - gh * 0.5)); });
    SAT(e, p, imp, 'x_heal_chime');
    if (p >= imp) HEAL(g, e, seg(p, imp, 1), ['#ffd060', '#fff8d0', '#c0e8ff']);
  });
  def('zuori', 1.6, 0.55, 'wu_sand', (g, e, p, imp) => {           // 昨日重現：金沙升起、剛才的自己倒走回來
    const a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0.05, 'x_rewind');
    e.party.forEach((m, i) => {
      const s = seg(p, 0, imp); RING(g, m.x, GY, 6 + s * 10, 1, '#e8c070', (1 - seg(p, imp, 0.8)) * a, 0.3);
      if (p < imp + 0.2) for (let k = 0; k < 6; k++) { const u = (e.t * 1.2 + R(e, i * 6 + k)) % 1; P(g, m.x - 8 + R(e, k + i) * 16, GY - u * 36, 1, 2, '#ffd060', (1 - u) * s); }
    });
    const q = seg(p, 0.15, imp);
    if (q > 0 && q < 1) e.party.forEach(m => { for (let k = 0; k < 3; k++) ELL(g, m.x + (12 + k * 8) * (1 - q), m.y - 6 - k * 2 * (1 - q), 6, 13, '#ffe8a0', 0.22 * (1 - k * 0.25)); });
    SAT(e, p, imp, 'x_heal_chime');
    if (p >= imp) { const r = seg(p, imp, 1); HEAL(g, e, r, ['#ffd060', '#fff8d0', '#ffffff']); e.party.forEach(m => GLOW(g, m.x, m.y - 4, 14 * (1 - r), '#ffe080', 0.5)); }
  });
  def('jinzhong', 1.6, 0.35, 'wu_bell', (g, e, p, imp) => {        // 金鐘罩：金鐘從天而降罩住大家
    const m = PMID(e), xs = XS(e), w = Math.max(...xs) - Math.min(...xs) + 34, h = Math.max(58, w * 0.72), a = 1 - seg(p, 0.82, 1);
    if (p < imp + 0.05) bellShape(g, m.x, lerp(30, GY + 2, IN(seg(p, 0, imp))), w, h, '#e8b030', '#fff4b0', '#a06a10', 0.95);
    SAT(e, p, imp, 'x_goldbell');
    AT(e, p, imp, 'land', () => { SHAKE(0.3); for (let i = 0; i < 16; i++) SPK(m.x + U.rand(-w / 2, w / 2), GY, U.rand(-30, 30), U.rand(-40, -10), 60, 0.6, i % 2 ? '#d8c090' : '#fff0b0'); });
    const r = seg(p, imp, 1);
    if (r > 0) {
      LIT(g, () => bellShape(g, m.x, GY + 2, w, h, '#ffd060', '#ffffff', '#ffb020', 0.35 * a));
      for (let k = 0; k < 3; k++) { const s = seg(r, k * 0.2, 0.6 + k * 0.2); if (s > 0 && s < 1) RING(g, m.x, GY - h * 0.45, w * 0.5 + s * 30, 2, '#ffe080', (1 - s) * a, 0.7); }
      for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + e.t * 2; STAR(g, m.x + Math.cos(an) * (w / 2 + 2), GY - h * 0.45 + Math.sin(an) * h * 0.5, 2.5, '#fff8d0', 0.9 * a, 4); }
    }
    return { flash: r > 0 && r < 0.05 ? 0.25 : 0 };
  });
  def('tiejian', 1.5, 0.3, 'wu_fist', (g, e, p, imp) => {          // 鐵肩硬扛：沉腰站樁，一面鐵壁擋在大家前面
    const c = e.from, xs = XS(e), fx = Math.max(...xs) + 16, lo = Math.min(...xs), a = 1 - seg(p, 0.85, 1);
    if (p < 0.3) { GLOW(g, c.x, c.y, 12, '#c08040', 0.5 * seg(p, 0, 0.2)); RING(g, c.x, GY, 6 + p * 40, 2, '#c8a070', 1 - p / 0.3, 0.25); }
    const h = 46 * OUT(seg(p, 0.08, imp)), top = GY - h;
    if (h > 1) {
      P(g, fx - 5, top, 10, h, '#5a5a66', 0.9 * a); P(g, fx - 5, top, 2, h, '#a0a0b0', 0.9 * a); P(g, fx + 3, top, 2, h, '#3a3a44', 0.9 * a);
      for (let y = top + 4; y < GY - 2; y += 8) P(g, fx - 1, y, 2, 2, '#d0d0dc', a);
      P(g, fx - 5, top + ((e.t * 1.2) % 1) * h, 10, 3, '#ffffff', 0.35 * a);
    }
    SAT(e, p, imp, 'x_thud');
    AT(e, p, imp, 'land', () => { SHAKE(0.3); for (let i = 0; i < 12; i++) SPK(fx + U.rand(-8, 8), GY - 1, U.rand(-40, 40), U.rand(-70, -20), 220, 0.6, i % 2 ? '#a08050' : '#d8c090', 2); });
    if (p > imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => DOME(g, (lo + fx) / 2, (fx - lo) / 2 + 14, 36, '#c08040', 0.14 * a));
      for (let k = 0; k < 2; k++) { const s = seg(r, k * 0.3, 0.6 + k * 0.3); if (s > 0 && s < 1) RING(g, fx, GY - 24, 10 + s * 20, 1.5, '#ffd090', 1 - s, 1.5); }
    }
  });
  def('pozhen', 1.8, 0.4, 'wu_music', (g, e, p, imp) => {          // 破陣樂：音符如箭、戰鼓震地、軍旗豎起、全隊燃起戰意
    const c = e.from, xs = XS(e), a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0, 'x_war');
    for (let k = 0; k < 10; k++) { const u = seg(p, k * 0.03, 0.4 + k * 0.03); if (u <= 0 || u >= 1) continue; const an = -0.9 + (k % 5) * 0.25; SPR(g, NOTE, { y: k % 2 ? '#ff6040' : '#ffd060' }, c.x + Math.cos(an) * u * 60, c.y - 14 + Math.sin(an) * u * 50, 1, 1 - u); }
    for (let k = 0; k < 3; k++) { const w = seg(p, k * 0.12, k * 0.12 + 0.3); if (w > 0 && w < 1) RING(g, c.x, GY, 6 + w * 50, 2, '#ff8040', (1 - w) * a, 0.25); }
    const fl = OUT(seg(p, 0.1, 0.35));
    if (fl > 0) [Math.min(...xs) - 14, Math.max(...xs) + 14].forEach(x => {
      const h = 40 * fl; P(g, x, GY - h, 1, h, '#6a4a2a', a);
      for (let i = 0; i < 10; i++) P(g, x + 1 + i, GY - h + Math.sin(e.t * 8 + i * 0.6) * 2 * (i / 10), 1, 8, i < 2 ? '#c02020' : '#e03030', a);
      P(g, x + 4, GY - h + 2, 4, 3, '#ffd060', a);
    });
    const r = seg(p, imp, 1);
    if (r > 0) e.party.forEach((m, i) => {
      LIT(g, () => flame(g, m.x, GY, 20 * (1 - r * 0.6), 6, ['#c02010', '#ff6020', '#ffd060'], e.t + i, 0.6 * (1 - r)));
      const y = m.y - 24 - ((e.t * 30) % 16);
      [[-3, 0, 2], [-2, -1, 2], [-1, -2, 1], [0, -1, 2], [1, 0, 2]].forEach(([dx, dy, w]) => P(g, m.x + dx, y + dy, w, 1, '#ffd060', 1 - r));
    });
    AT(e, p, imp, 'up', () => e.party.forEach(m => BURST(m.x, m.y, 8, ['#ff6020', '#ffd060', '#ffffff'], 50, 0.5)));
    SAT(e, p, imp, 'buff');
  });
  def('jianqi', 1.8, 0.4, 'wu_music', (g, e, p, imp) => {          // 劍器舞：紅綢繞成八字、綢尾劍光、花瓣
    const c = e.from, xs = XS(e), cx = (Math.min(...xs) + Math.max(...xs)) / 2, rx = (Math.max(...xs) - Math.min(...xs)) / 2 + 22, a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0, 'x_dance');
    const q = seg(p, 0, imp), wide = seg(p, 0.3, imp + 0.1);
    const path = (u) => { const an = u * Math.PI * 4 + e.t * 3, r0 = lerp(14, rx, wide); return [lerp(c.x, cx, wide) + Math.sin(an) * r0, c.y - 10 - Math.sin(an * 2) * lerp(6, 4, wide) + Math.cos(an) * lerp(0, 10, wide)]; };
    if (p < 0.9) {
      for (let k = 0; k < 28; k++) { const [x, y] = path(k / 28 * Math.max(0.2, q) + e.t * 0.2); P(g, x, y, 2, 2, k % 3 ? '#e02040' : '#ff6080', a * (0.4 + 0.6 * k / 28)); }
      for (let k = 0; k < 4; k++) { const [x, y] = path((e.t * 0.6 + k / 4) % 1); LINE(g, x - 4, y + 2, x + 4, y - 2, 1, '#f0f8ff', a); STAR(g, x + 4, y - 2, 2, '#ffffff', a * (0.5 + 0.5 * Math.sin(e.t * 20 + k)), 4); }
    }
    for (let i = 0; i < 10; i++) { const u = seg(p, 0.2 + R(e, i) * 0.4, 0.7 + R(e, i) * 0.3); if (u <= 0 || u >= 1) continue; P(g, cx - rx + R(e, i + 20) * rx * 2 + Math.sin(u * 7) * 5, lerp(100, GY, u), 2, 1, '#ff90b0', 1 - u); }
    const r = seg(p, imp, 1);
    if (r > 0) e.party.forEach(m => { GLOW(g, m.x, m.y - 4, 14 * (1 - r) + 2, '#ff6080', 0.5 * (1 - r)); STAR(g, m.x + 6, m.y - 20, 3 + r * 4, '#ffe0f0', 1 - r, 4); });
    AT(e, p, imp, 'up', () => e.party.forEach(m => BURST(m.x, m.y, 8, ['#ff6080', '#ffe0f0', '#ffffff'], 50, 0.5)));
    SAT(e, p, imp, 'buff');
  });

  // ============================================================
  //  劍、刀、拳
  // ============================================================
  def('qinglan', 1.3, 0.3, 'wu_blade', (g, e, p, imp) => {         // 青嵐劍訣：殘影衝刺、三道交錯劍風、收劍大十字
    const t = TG(e), c = e.from;
    const d = seg(p, 0, 0.25);
    if (d < 1) for (let j = 0; j < 5; j++) { const y = c.y - 14 + j * 5; LINE(g, c.x + 8 + j * 3, y, lerp(c.x + 8, t.x - 12, OUT(d)), y + (t.y - c.y) * d * 0.3, 1, j % 2 ? '#a0e8ff' : '#ffffff', 0.6 * (1 - d * 0.5)); }
    SAT(e, p, 0.02, 'x_dash');
    [-0.75, 0.6, -0.1].forEach((an, k) => {
      const st = imp + k * 0.11, q = seg(p, st - 0.06, st + 0.2);
      SAT(e, p, st, 'x_slash', 's' + k);
      AT(e, p, st, 'b' + k, () => { BURST(t.x, t.y, 8, ['#c0f0ff', '#ffffff', '#60d0ff'], 60, 0.4); SHAKE(0.1); });
      if (q <= 0 || q >= 1) return;
      const L = 26, w = lerp(-L, L, Math.min(1, q * 2.5)), cs = Math.cos(an), sn = Math.sin(an);
      BEAM(g, t.x - cs * L, t.y - sn * L, t.x + cs * w, t.y + sn * w, 7 * (1 - q) + 1, '#40c8ff', 1 - q);
    });
    const f = seg(p, 0.62, 0.95);
    if (f > 0 && f < 1) { const L = 30 * OUT(Math.min(1, f * 3)); BEAM(g, t.x - L, t.y - L, t.x + L, t.y + L, 5 * (1 - f) + 1, '#60d8ff', 1 - f); BEAM(g, t.x + L, t.y - L, t.x - L, t.y + L, 5 * (1 - f) + 1, '#60d8ff', 1 - f); STAR(g, t.x, t.y, 8 + f * 16, '#ffffff', 1 - f, 4); }
    SAT(e, p, 0.62, 'x_slashBig');
    AT(e, p, 0.62, 'fin', () => { BURST(t.x, t.y, 18, ['#ffffff', '#80e0ff', '#40c0ff'], 90, 0.5); SHAKE(0.25); });
    if (p > imp) for (let i = 0; i < 6; i++) { const u = seg(p, imp + i * 0.04, 1); if (u <= 0 || u >= 1) continue; const an = u * 8 + i; P(g, t.x + Math.cos(an) * (8 + u * 20), t.y + Math.sin(an) * 8 - u * 20, 2, 1, '#80d080', 1 - u); }
    return { flash: p > 0.62 && p < 0.66 ? 0.18 : 0 };
  });
  def('liuyun', 1.6, 0.35, 'wu_blade', (g, e, p, imp) => {         // 流雲劍式：雲氣聚劍、流雲彩帶掃過整排敵人、三道弧光、一刺穿雲
    const list = LIST(e), m = MID(e), c = e.from;
    const x0 = Math.min(...list.map(t => t.x)) - 20, x1 = Math.max(...list.map(t => t.x)) + 26;
    if (p < 0.3) for (let i = 0; i < 5; i++) { const an = e.t * 5 + i * 1.26; ELL(g, c.x + 8 + Math.cos(an) * 10, c.y - 12 + Math.sin(an) * 4, 4, 3, '#e8f8ff', 0.5 * (1 - p / 0.3)); }
    const q = seg(p, 0.12, imp);
    if (q > 0 && p < 0.8) {
      const al = 0.85 * (1 - seg(p, 0.6, 0.8));
      let px = c.x + 8, py = c.y - 10;
      for (let k = 1; k <= 20; k++) {
        const u = k / 20 * q, nx = lerp(c.x + 8, x1, u), ny = lerp(c.y - 10, m.y, u) + Math.sin(u * 10 - e.t * 6) * 8;
        LINE(g, px, py, nx, ny, 4, '#c8ecff', al * 0.65); LINE(g, px, py, nx, ny, 1, '#ffffff', al);
        px = nx; py = ny;
      }
    }
    SAT(e, p, 0.12, 'x_cloud');
    [imp, imp + 0.14, imp + 0.28].forEach((st, k) => {
      SAT(e, p, st, 'x_slash', 'a' + k);
      const s = seg(p, st, st + 0.22); if (s <= 0 || s >= 1) return;
      const R0 = 15 + k * 4, a0 = -2.6 + k * 1.3, a1 = a0 + 4 * OUT(s);
      list.forEach((t, ti) => {
        ARC(g, t.x, t.y, R0, a0, a1, 4, '#80d8ff', 0.5 * (1 - s)); ARC(g, t.x, t.y, R0, a0, a1, 1.5, '#ffffff', 1 - s);
        AT(e, p, st + 0.05, 'p' + k + '_' + ti, () => { BURST(t.x + Math.cos(a1) * R0, t.y + Math.sin(a1) * R0, 6, ['#ffffff', '#c0ecff'], 50, 0.45); SHAKE(0.08); });
      });
    });
    const f = seg(p, 0.75, 0.95);
    if (f > 0 && f < 1) BEAM(g, x0 - 20, m.y + 2, lerp(x0 - 20, x1 + 24, OUT(f)), m.y - 2, 4 * (1 - f) + 1, '#a0e0ff', 1 - f);
    SAT(e, p, 0.75, 'x_slashBig'); AT(e, p, 0.78, 'thr', () => { list.forEach(t => BURST(t.x, t.y, 12, ['#ffffff', '#e0f8ff', '#80d8ff'], 80, 0.6)); SHAKE(0.2); });
    if (p > 0.78) { const u = seg(p, 0.78, 1); list.forEach(t => { for (let i = 0; i < 3; i++) ELL(g, t.x + (i - 1) * 8 + u * 10, t.y - 4 + (i % 2) * 6, 4 * (1 - u) + 1, 2.5 * (1 - u) + 1, '#ffffff', 0.5 * (1 - u)); }); }
  });
  def('kuaidao', 1.2, 0.25, 'wu_blade', (g, e, p, imp) => {        // 金鈴快刀：鈴響、切菜般連剁六刀、橫掃收刀
    const t = TG(e), c = e.from;
    if (p < 0.25) bellShape(g, c.x + 8 + Math.sin(e.t * 40) * 2, c.y - 2, 6, 6, '#f0c040', '#fff4b0', '#a06a10', 1);
    SAT(e, p, 0, 'x_jingle');
    for (let k = 0; k < 6; k++) {
      const st = imp + k * 0.075, q = seg(p, st, st + 0.14), x = t.x - 10 + k * 4;
      AT(e, p, st, 'k' + k, () => { BURST(x, t.y, 5, ['#ffe070', '#ffffff', '#ffb040'], 50, 0.3); SHAKE(0.06); });
      if (q <= 0 || q >= 1) continue;
      const an = k % 2 ? 1.25 : 1.9, L = 16, cs = Math.cos(an), sn = Math.sin(an), v = lerp(-1, 1, Math.min(1, q * 3));
      BEAM(g, x - cs * L, t.y - sn * L, x + cs * L * v, t.y + sn * L * v, 4 * (1 - q) + 1, '#ffd040', 1 - q);
    }
    SAT(e, p, imp, 'spell_knife', 'k0'); SAT(e, p, imp + 0.225, 'spell_knife', 'k1');
    const f = seg(p, 0.75, 0.95);
    if (f > 0 && f < 1) BEAM(g, t.x - 26, t.y + 4, lerp(t.x - 26, t.x + 30, OUT(f)), t.y - 2, 5 * (1 - f) + 1, '#ffc030', 1 - f);
    SAT(e, p, 0.75, 'x_slash', 'fin'); AT(e, p, 0.78, 'fin', () => { BURST(t.x, t.y, 14, ['#ffe070', '#ffffff'], 70, 0.45); SHAKE(0.15); });
  });
  def('suona', 1.4, 0.35, 'wu_blade', (g, e, p, imp) => {          // 鐵尺鎖拿：鐵鏈甩出、鐵尺當頭一擊、鎖住
    const t = TG(e), c = e.from, sx = c.x + 8, sy = c.y - 6, a = 1 - seg(p, 0.85, 1), top = TOP(t);
    const q = seg(p, 0, 0.3), pull = seg(p, 0.6, 0.72), back = pull > 0 && pull < 1 ? Math.sin(pull * Math.PI) * 6 : 0;
    const x2 = lerp(sx, t.x, OUT(q)), y2 = lerp(sy, t.y, OUT(q)) - Math.sin(q * Math.PI) * 10;
    for (let k = 0; k <= 12; k++) { const u = k / 12; P(g, lerp(sx, x2, u) - 1, lerp(sy, y2, u) + Math.sin(u * Math.PI) * (q < 1 ? -6 : 3 * (1 - pull)) - 1, 3, 2, k % 2 ? '#8a8a96' : '#d0d0dc', a); }
    SAT(e, p, 0, 'spell_chain');
    const s = seg(p, 0.22, imp);
    if (s > 0 && p < 0.6) { g.save(); g.translate(t.x - 8, top - 4); g.rotate(lerp(-2.2, 0.5, IN(s))); g.globalAlpha = 1 - seg(p, 0.5, 0.6); g.fillStyle = '#4a4a56'; g.fillRect(0, -2, 22, 4); g.fillStyle = '#a0a0b0'; g.fillRect(0, -2, 22, 1); g.fillStyle = '#e0e0f0'; for (let k = 3; k < 22; k += 4) g.fillRect(k, -2, 1, 2); g.restore(); }
    SAT(e, p, imp, 'x_ruler');
    AT(e, p, imp, 'hit', () => { BURST(t.x, top + 6, 10, ['#ffffff', '#c8c8d8'], 60, 0.35); SHAKE(0.2); });
    const w = seg(p, imp, 0.8);
    if (w > 0) {
      for (let k = 0; k < 3; k++) RING(g, t.x + back, t.y - 6 + k * 7, 12 - w * 3, 2, k % 2 ? '#8a8a96' : '#d0d0dc', a, 0.35);
      if (p > 0.55) { const lx = t.x + 14, ly = t.y - 14; P(g, lx - 3, ly, 7, 6, '#d0b040', a); ARC(g, lx + 0.5, ly, 3, Math.PI, 0, 1.5, '#a0a0b0', a); P(g, lx, ly + 2, 1, 2, '#3a2a10', a); }
    }
    SAT(e, p, 0.55, 'x_lock');
    return { flash: p > imp && p < imp + 0.04 ? 0.15 : 0 };
  });
  def('xuanwu', 2.0, 0.5, 'wu_blade', (g, e, p, imp) => {          // 彎刀旋舞：旋身捲沙、彎刀掃過所有敵人再飛回來
    const c = e.from, list = LIST(e), ys = list.reduce((s, t) => s + t.y, 0) / list.length;
    if (p < 0.35) { const a = 1 - seg(p, 0.25, 0.35); for (let k = 0; k < 3; k++) RING(g, c.x, c.y - 4 - k * 6, 10 + k * 3, 1, '#e8d0a0', a * 0.7, 0.35); for (let i = 0; i < 10; i++) { const an = e.t * 14 + i * 0.63; P(g, c.x + Math.cos(an) * 14, c.y - 6 + Math.sin(an) * 5 - i, 1, 1, '#d8b878', a); } }
    SAT(e, p, 0, 'x_spin');
    const q = seg(p, 0.2, 0.65), back = seg(p, 0.7, 1);
    const x = q < 1 ? lerp(c.x + 10, 330, q) : lerp(330, c.x + 10, OUT(back)), y = q < 1 ? lerp(c.y - 8, ys, Math.min(1, q * 2.5)) : lerp(ys, c.y - 8, back);
    if (p > 0.2 && back < 1) {
      const rot = e.t * 22, a = 1 - seg(back, 0.6, 1), dir = q < 1 ? 1 : -1;
      for (let k = 1; k <= 4; k++) ARC(g, x - dir * k * 8, y, 11, rot - k * 0.5, rot - k * 0.5 + 2.2, 2, '#c0d8ff', 0.25 * a);
      ARC(g, x, y, 11, rot, rot + 2.4, 4, '#e8eef8', a); ARC(g, x, y, 11, rot + Math.PI, rot + Math.PI + 2.4, 4, '#e8eef8', a); ARC(g, x, y, 11, rot, rot + 2.4, 1, '#ffffff', a);
      GLOW(g, x, y, 12, '#c0d8ff', 0.35 * a);
      if (Math.random() < 0.5) SPK(x, y + 6, U.rand(-20, 20), U.rand(-10, 10), 40, 0.5, '#d8b878');
    }
    SAT(e, p, 0.22, 'spell_scimitar'); SAT(e, p, 0.7, 'x_spin', 'back');
    if (q > 0 && q < 1) list.forEach((t, i) => { if (x >= t.x - 6) ONCE(e, 'h' + i, () => { BURST(t.x, t.y, 10, ['#ffffff', '#c8d8ff', '#e8d0a0'], 70, 0.4); SHAKE(0.12); }); });
  });
  def('wanjian', 2.8, 0.5, 'wu_qi', (g, e, p, imp) => {            // 萬劍歸宗：劍氣沖天、天上排滿劍、劍雨、萬劍歸於一處
    const c = e.from, list = LIST(e), m = MID(e);
    DARK(g, 0.5 * seg(p, 0.05, 0.3) * (1 - seg(p, 0.85, 1)));
    if (p < 0.4) { const a = 1 - seg(p, 0.3, 0.4); GLOW(g, c.x, c.y - 6, 10 + p * 30, '#ffe080', 0.5 * a); LINE(g, c.x, c.y - 20, c.x, lerp(c.y - 20, -10, OUT(seg(p, 0.05, 0.25))), 3, '#ffe8a0', 0.8 * a); }
    list.forEach((t, ti) => {
      for (let j = 0; j < 14; j++) {
        const appear = seg(p, 0.15 + j * 0.012, 0.3 + j * 0.012); if (appear <= 0) continue;
        const ox = (R(e, j + ti * 31) - 0.5) * 36, row = j % 3, st = imp - 0.12 + j * 0.022 + ti * 0.03, q = seg(p, st, st + 0.1);
        const x = Math.round(t.x + ox), y = Math.round(lerp(16 + row * 8, t.y + 6 - row * 4, IN(q)));
        const a = q >= 1 ? 1 - seg(p, st + 0.1, st + 0.3) : appear;
        if (q >= 1) ONCE(e, 'w' + ti + '-' + j, () => BURST(x, y, 4, ['#ffffff', '#a0e8ff', '#ffe080'], 45, 0.3));
        if (a <= 0) continue;
        if (q > 0 && q < 1) LINE(g, x, y - 30, x, y - 12, 2, '#80d8ff', 0.4);
        swordDown(g, x, y, a);
      }
    });
    SAT(e, p, 0.15, 'x_shimmer'); SAT(e, p, imp - 0.1, 'spell_qi', 'q1'); SAT(e, p, imp + 0.1, 'spell_qi', 'q2');
    AT(e, p, imp, 'sh', () => SHAKE(0.25));
    const f = seg(p, 0.75, 0.9);
    if (f > 0 && f < 1) for (let k = 0; k < 12; k++) { const an = k * Math.PI / 6, rr = 60 * (1 - f); BEAM(g, m.x + Math.cos(an) * rr, m.y + Math.sin(an) * rr * 0.6, m.x + Math.cos(an) * (rr + 10), m.y + Math.sin(an) * (rr + 10) * 0.6, 3, '#ffe080', 1); }
    const fin = seg(p, 0.88, 1);
    if (fin > 0) { STAR(g, m.x, m.y, 10 + fin * 40, '#ffffff', 1 - fin, 8); RING(g, m.x, m.y, 8 + fin * 50, 3, '#ffe080', 1 - fin); }
    SAT(e, p, 0.86, 'x_converge'); AT(e, p, 0.88, 'fin', () => { SHAKE(0.35); BURST(m.x, m.y, 26, ['#ffffff', '#ffe080', '#80d8ff'], 100, 0.6); });
    return { flash: fin > 0 && fin < 0.12 ? 0.4 : 0 };
  });
  def('wuming', 2.4, 0.58, 'wu_qi', (g, e, p, imp) => {            // 無名一劍：天地一暗、一點劍光、一劍橫斷整個畫面
    const t = TG(e), c = e.from;
    DARK(g, p < 0.3 ? 0.7 * p / 0.3 : 0.7 * (1 - seg(p, 0.7, 0.95)));
    if (p < imp) { const s = Math.sin(e.t * 6) * 0.3 + 0.7; GLOW(g, c.x + 8, c.y - 10, 6 + seg(p, 0, 0.45) * 10 * s, '#ffffff', 0.8); P(g, c.x + 7, c.y - 11, 2, 2, '#ffffff', 1); }
    const m = seg(p, 0.3, imp - 0.05);
    if (m > 0 && m < 1) { const x = lerp(c.x + 10, t.x - 20, OUT(m)); LINE(g, x - 10, t.y, x, t.y, 1, '#e0f0ff', 0.9); GLOW(g, x, t.y, 3, '#ffffff', 0.6); }
    SAT(e, p, 0.3, 'x_hum'); SAT(e, p, imp - 0.4 / 2.4, 'spell_onesword');
    const q = seg(p, imp - 0.05, imp + 0.02);
    if (q > 0) {
      const a = 1 - seg(p, imp + 0.05, 0.9), sep = seg(p, imp + 0.03, 0.8) * 8;
      LINE(g, 0, t.y - sep, 320 * Math.min(1, q * 1.2), t.y - sep, 6 * a + 0.5, '#b0e8ff', 0.5 * a); LINE(g, 0, t.y - sep, 320 * Math.min(1, q * 1.2), t.y - sep, 1.5, '#ffffff', a);
      if (sep > 0) LINE(g, 0, t.y + sep, 320, t.y + sep, 1.5, '#ffffff', a * 0.7);
    }
    AT(e, p, imp, 'cut', () => { BURST(t.x, t.y, 30, ['#ffffff', '#c0f0ff', '#ffe8a0'], 110, 0.8); SHAKE(0.45); });
    SAT(e, p, imp + 0.02, 'x_boomdeep');
    const r = seg(p, imp, 1);
    if (r > 0 && r < 1) { STAR(g, t.x, t.y, 12 + r * 30, '#ffffff', 1 - r, 4); RING(g, t.x, t.y, 6 + r * 40, 2, '#c0f0ff', 1 - r); }
    return { flash: p > imp && p < imp + 0.05 ? 0.55 : 0 };
  });
  def('fangtian', 1.6, 0.4, 'wu_blade', (g, e, p, imp) => {        // 方天畫戟：畫戟舞成紅光、兩道血紅月牙橫掃整排敵陣、月牙劍氣飛出
    const list = LIST(e), m = MID(e), c = e.from;
    const span = Math.max(30, (Math.max(...list.map(t => t.x)) - Math.min(...list.map(t => t.x))) / 2 + 24);
    if (p < 0.35) { const a = 1 - seg(p, 0.28, 0.35); halberd(g, c.x + 4, c.y - 12, e.t * 16, 26, a); GLOW(g, c.x + 4, c.y - 12, 16, '#ff3020', 0.4 * a); }
    SAT(e, p, 0, 'x_spin');
    [imp, imp + 0.15].forEach((st, k) => {
      AT(e, p, st, 'h' + k, () => { list.forEach(t => BURST(t.x, t.y, 12, ['#ff4020', '#ffb060', '#ffffff'], 85, 0.5)); SHAKE(0.32); });
      const q = seg(p, st - 0.05, st + 0.25); if (q <= 0 || q >= 1) return;
      const R0 = span + k * 7, a0 = k ? 0.55 : -2.75, a1 = a0 + (k ? -1 : 1) * 3.5 * OUT(Math.min(1, q * 2)), a = 1 - seg(q, 0.5, 1);
      ARC(g, m.x - 4, m.y + 2, R0, Math.min(a0, a1), Math.max(a0, a1), 7, '#ff2a10', a); ARC(g, m.x - 4, m.y + 2, R0, Math.min(a0, a1), Math.max(a0, a1), 2, '#ffd0a0', a);
      list.forEach(t => { if (q < 0.45) STAR(g, t.x, t.y, 6 * (1 - q / 0.45) + 2, '#ffd0a0', 1 - q / 0.45, 4); });
    });
    SAT(e, p, imp, 'spell_halberd'); SAT(e, p, imp + 0.15, 'x_slashBig');
    const w = seg(p, imp + 0.2, 0.9);
    if (w > 0 && w < 1) { const x = lerp(Math.min(...list.map(t => t.x)), 340, OUT(w)); ARC(g, x - 20, m.y, 26, -1.1, 1.1, 5, '#ff4020', 1 - w); ARC(g, x - 20, m.y, 26, -1.1, 1.1, 1.5, '#ffe0c0', 1 - w); }
  });
  def('bengshan', 1.5, 0.4, 'wu_fist', (g, e, p, imp) => {         // 崩山拳：聚勁、衝拳、地面裂開、碎石噴起
    const t = TG(e), c = e.from;
    if (p < 0.3) { GLOW(g, c.x + 6, c.y - 10, 8 + p * 30, '#ffb040', 0.5); for (let i = 0; i < 5; i++) { const u = (e.t * 1.5 + R(e, i)) % 1; P(g, c.x - 8 + R(e, i + 5) * 22, c.y + 14 - u * 26, 2, 2, '#a08050', 1 - u); } }
    const q = seg(p, 0.25, imp);
    if (q > 0 && q < 1) { const x = lerp(c.x + 10, t.x - 6, IN(q)); for (let j = 0; j < 5; j++) LINE(g, c.x + 6, t.y - 10 + j * 5, x - 6, t.y - 10 + j * 5, 1, '#ffffff', 0.5); GLOW(g, x, t.y, 10, '#ffb040', 0.7); SPR(g, FIST, { y: '#ffd070', Y: '#ffffff' }, x, t.y, 2, 1); }
    SAT(e, p, 0.25, 'x_dash');
    const r = seg(p, imp, 1);
    if (r > 0) {
      STAR(g, t.x, t.y, 10 + r * 30, '#fff0c0', 1 - r * 1.5, 8); RING(g, t.x, t.y, 6 + r * 34, 3, '#ffc060', 1 - r);
      for (let side = -1; side <= 1; side += 2) {
        g.globalAlpha = 1 - seg(r, 0.6, 1); g.strokeStyle = '#3a2010'; g.lineWidth = 2; g.beginPath(); let x = t.x; g.moveTo(x, GY - 1);
        const L = 60 * OUT(Math.min(1, r * 3)); for (let s = 0; s < L; s += 6) { x += side * 6; g.lineTo(x, GY - 1 + (R(e, s + side * 3) - 0.5) * 4); }
        g.stroke(); g.strokeStyle = '#ff9040'; g.lineWidth = 1; g.stroke();
      }
      RING(g, t.x, GY, 8 + r * 50, 2, '#c8a070', 1 - r, 0.25);
    }
    SAT(e, p, imp, 'x_quake');
    AT(e, p, imp, 'rock', () => { SHAKE(0.45); BURST(t.x, t.y, 16, ['#ffffff', '#ffd060', '#ff9040'], 80, 0.45); for (let i = 0; i < 18; i++) SPK(t.x + U.rand(-30, 30), GY - 2, U.rand(-40, 40), U.rand(-140, -60), 320, U.rand(0.6, 1), ['#8a6a40', '#5a4020', '#c8a070'][i % 3], 2); });
    return { flash: r > 0 && r < 0.05 ? 0.25 : 0 };
  });
  def('guojian', 1.5, 0.55, 'wu_fist', (g, e, p, imp) => {         // 過肩摔：衝上前抓住、甩出一道大弧、砸在地上
    const t = TG(e), c = e.from, land = Math.min(312, t.x + 34), H = Math.min(72, t.h || 40);   // v201：頭目很高，原本會甩到畫面外面去
    const d = seg(p, 0, 0.22);
    if (d < 1) for (let j = 0; j < 4; j++) LINE(g, c.x + 10, c.y - 8 + j * 5, lerp(c.x + 10, t.x - 12, d), c.y - 8 + j * 5, 1, '#ffffff', 0.5);
    SAT(e, p, 0.02, 'x_dash');
    if (p > 0.2 && p < 0.4) { const a = 1 - seg(p, 0.35, 0.4); P(g, t.x - 12, t.y - 4, 5, 6, '#ffb070', a); P(g, t.x + 8, t.y - 4, 5, 6, '#ffb070', a); GLOW(g, t.x, t.y, 10, '#ffa060', 0.5 * a); }
    SAT(e, p, 0.22, 'x_grab');
    const q = seg(p, 0.3, imp);
    if (q > 0 && q < 1) {
      const cx = (t.x + land) / 2 - 10, R0 = (land - t.x + 20) / 2, an = lerp(Math.PI, 0, IN(q));
      for (let k = 1; k <= 6; k++) { const ak = lerp(Math.PI, 0, IN(Math.max(0, q - k * 0.05))); ELL(g, cx + Math.cos(ak) * R0, t.y - Math.sin(ak) * H * 0.9, 6, 8, '#ffffff', 0.12 * (7 - k) / 6); }
      const fx = cx + Math.cos(an) * R0, fy = t.y - Math.sin(an) * H * 0.9;
      Fx201.arc(g, cx, t.y, R0, H * 0.9, -Math.PI, -an, 7, '#ffd8a0', 0.75, '#ffffff', true);
      // v201：翻著筋斗飛出去的是這個對手自己（原本只有一團白光）；比武的對手用人影，頭目照原本的白光
      const fo = WHO(t), d = fo && ENEMIES[fo.id], turn = Math.floor(q * 7) % 4; let img = null;
      try { if (d && !d.look && !d.boss) img = GHOST(MonArt.poseSprite(fo.id, Math.round(H / 2), 'hurt', 0)); } catch (err) { Dbg.err(err, 'guojian'); }
      ELL(g, fx, fy, d && d.boss ? 10 : 7, d && d.boss ? 12 : 9, '#fff0e0', d && d.boss ? 0.8 : 0.35); GLOW(g, fx, fy, d && d.boss ? 22 : 14, '#ffffff', 0.4);
      if (d && d.boss) { ELL(g, fx, fy, 6, 8, '#ffffff', 1); for (let k = 0; k < 4; k++) { const ak = turn * 0.8 + k * 1.57; LINE(g, fx + Math.cos(ak) * 12, fy + Math.sin(ak) * 13, fx + Math.cos(ak) * 18, fy + Math.sin(ak) * 19, 2, '#ffd8a0', 0.9); } }
      else if (img) { const w = H; g.save(); try { g.translate(Math.round(fx), Math.round(fy)); g.rotate(turn * Math.PI / 2); g.globalAlpha = 0.9; g.imageSmoothingEnabled = false; g.drawImage(img, ...MonArt.padRect(img, -(w >> 1), -(w >> 1), w, w)); } finally { g.restore(); } }
      else SPR(g, [TOSS, TOSS_R, TOSS.slice().reverse(), TOSS_R.map((s) => s.split('').reverse().join(''))][turn], { o: '#3a2430', r: '#8a5a58', w: '#ffe0c0' }, fx, fy, 2, 1);
    }
    SAT(e, p, 0.3, 'x_throw');
    const r = seg(p, imp, 1);
    if (r > 0) {
      RING(g, land - 10, GY, 6 + r * 46, 3, '#c8a070', 1 - r, 0.25); RING(g, land - 10, GY, 3 + r * 26, 2, '#fff0c0', 1 - r, 0.25); STAR(g, land - 10, GY - 8, 10 + r * 20, '#fff0c0', 1 - r * 1.5, 8);
      for (const s of [-1, 1]) { let x = land - 10, y = GY - 1; for (let k = 0; k < 5 * Math.min(1, r * 5); k++) { const nx = x + s * 6, ny = GY - 1 + (R(e, k * s + 30) - 0.5) * 5; LINE(g, x, y, nx, ny, 2, '#3a2010', 1 - seg(r, 0.6, 1)); LINE(g, x, y - 1, nx, ny - 1, 1, '#ffb060', 1 - seg(r, 0.4, 0.9)); x = nx; y = ny; } }
      for (let k = 0; k < 6; k++) ELL(g, land - 10 + (k - 2.5) * 9 * (0.6 + r), GY - 3 - r * 9 - (k % 2) * 3, 5 * (1 - r) + 2, 4 * (1 - r) + 1, '#a88860', 0.55 * (1 - r));   // 揚起的塵土
    }
    SAT(e, p, imp, 'x_slam');
    AT(e, p, imp, 'slam', () => { SHAKE(0.45); BURST(land - 10, GY - 8, 16, ['#ffffff', '#ffd060', '#c8a070'], 80, 0.5); for (let i = 0; i < 14; i++) SPK(land - 10 + U.rand(-16, 16), GY - 2, U.rand(-60, 60), U.rand(-120, -40), 300, 0.8, i % 2 ? '#8a6a40' : '#c8a070', 2); });
    return { flash: r > 0 && r < 0.04 ? 0.2 : 0 };
  });
  def('zuoyou', 1.5, 0.2, 'wu_fist', (g, e, p, imp) => {           // 左右開弓：兩隻拳頭像船槳一樣輪流打
    const t = TG(e), c = e.from;
    const d = seg(p, 0, imp);
    if (d < 1) for (let j = 0; j < 4; j++) LINE(g, c.x + 10, c.y - 8 + j * 5, lerp(c.x + 10, t.x - 14, d), c.y - 8 + j * 5, 1, '#ffffff', 0.5);
    SAT(e, p, 0, 'x_dash');
    for (let k = 0; k < 6; k++) {
      const st = imp + k * 0.1, left = k % 2 === 0, hx = t.x + (left ? -6 : 6), hy = t.y + (left ? -8 : 4) + (k % 3) * 2;
      AT(e, p, st, 'f' + k, () => { BURST(hx, hy, 8, ['#ffffff', '#ffd060', '#80c8ff'], 60, 0.35); SHAKE(0.1); for (let i = 0; i < 4; i++) SPK(hx, hy, U.rand(-40, 40), U.rand(-60, -20), 200, 0.5, '#80c8ff'); });
      if (k % 2 === 0) SAT(e, p, st, 'swing_fist', 'f' + k);
      const q = seg(p, st - 0.05, st + 0.1); if (q <= 0 || q >= 1) continue;
      const sd = left ? -1 : 1, sw = Math.min(1, q * 2.6);   // v201：拳頭後面拖著划槳似的一道弧，左右交叉
      if (q < 0.7) LIT(g, () => Fx201.arc(g, hx + sd * 4, hy + 2, 25, 17, sd < 0 ? -2.9 : -0.24, sd < 0 ? -2.9 + sw * 2.6 : -0.24 - sw * 2.6, 6 * (1 - q), k % 2 ? '#80c8ff' : '#ffb040', 1 - q, '#ffffff', true));
      if (q < 0.35) SPR(g, FIST2, { o: '#6a3a20', y: '#ffd098', W: '#fff0d8', d: '#d08a58', c: '#2a4a7a', C: '#5a86c0' }, lerp(hx + (left ? -26 : 26), hx, Math.min(1, q * 3)), hy, 1, 1, !left);
      else { STAR(g, hx, hy, 6 + q * 12, '#fff4c0', 1 - q, 8); RING(g, hx, hy, 3 + q * 14, 1.5, '#ffd060', 1 - q); }
    }
    SAT(e, p, imp + 0.5, 'hit_heavy');
    AT(e, p, imp + 0.5, 'fin', () => SHAKE(0.25));
  });
  def('xueyin', 1.4, 0.45, 'wu_fist', (g, e, p, imp) => {          // 血手印：掌心紅霧、巨掌飛去、五指印留在身上
    const t = TG(e), c = e.from;
    if (p < 0.35) { GLOW(g, c.x + 8, c.y - 10, 6 + p * 24, '#ff2020', 0.6); for (let i = 0; i < 5; i++) { const an = e.t * 6 + i * 1.26; ELL(g, c.x + 8 + Math.cos(an) * 10, c.y - 10 + Math.sin(an) * 6 - p * 10, 3, 2, '#c01818', 0.4); } }
    const q = seg(p, 0.3, imp);
    if (q > 0 && q < 1) { const x = lerp(c.x + 10, t.x, IN(q)), y = lerp(c.y - 12, t.y, q), s = Math.round(lerp(1, 4, q)); GLOW(g, x, y, 6 * s, '#ff2020', 0.5); SPR(g, PALM, { r: '#d01818' }, x, y, s, 0.9); }
    SAT(e, p, 0.3, 'x_dash');
    const r = seg(p, imp, 1);
    if (r > 0) { SPR(g, PALM, { r: '#ff2020' }, t.x, t.y, 4, (1 - seg(r, 0.5, 1)) * 0.75); RING(g, t.x, t.y, 6 + r * 34, 3 * (1 - r) + 0.5, '#ff3030', 1 - r); for (let i = 0; i < 6; i++) { const u = (r + i / 6) % 1; ELL(g, t.x - 16 + i * 6, t.y - 10 - u * 20, 4, 3, '#a01010', 0.4 * (1 - r)); } }
    SAT(e, p, imp, 'x_palm');
    AT(e, p, imp, 'slam', () => { SHAKE(0.35); BURST(t.x, t.y, 18, ['#ff2020', '#ff8060', '#ffffff'], 80, 0.5); });
    return { flash: r > 0 && r < 0.05 ? 0.2 : 0 };
  });
  def('pojia', 1.4, 0.35, 'wu_heavy', (g, e, p, imp) => {          // 破甲錘：錘子掄一圈砸下、甲片飛散
    const t = TG(e), top = TOP(t);
    const q = seg(p, 0, imp);
    if (q < 1) { const an = lerp(-2.6, 0.3, IN(q)); hammerSpr(g, t.x - 14, top - 6, an, 22, 1); if (q > 0.6) ARC(g, t.x - 14, top - 6, 22, an - 0.8, an, 3, '#ffffff', 0.4); }
    else if (p < 0.6) hammerSpr(g, t.x - 14, top - 6, 0.3, 22, 1 - seg(p, 0.5, 0.6));
    SAT(e, p, imp, 'x_anvil'); SAT(e, p, imp + 0.05, 'armor_break');
    const r = seg(p, imp, 1);
    if (r > 0) {
      GLOW(g, t.x, t.y, 20 * (1 - r) + 2, '#ffffff', 0.8 * (1 - r)); RING(g, t.x, t.y, 6 + r * 28, 2, '#e0d0b0', 1 - r);
      g.globalAlpha = 1 - seg(r, 0.5, 1); g.strokeStyle = '#fff0c0'; g.lineWidth = 1; g.beginPath();
      for (let k = 0; k < 5; k++) { const an = k * 1.25 + 0.3; g.moveTo(t.x, t.y); g.lineTo(t.x + Math.cos(an) * 10, t.y + Math.sin(an) * 12); g.lineTo(t.x + Math.cos(an + 0.3) * 16, t.y + Math.sin(an + 0.3) * 18); }
      g.stroke();
    }
    AT(e, p, imp, 'sh', () => { SHAKE(0.3); BURST(t.x, t.y, 12, ['#ffffff', '#ffe0a0'], 70, 0.4); for (let i = 0; i < 12; i++) SPK(t.x + U.rand(-6, 6), t.y + U.rand(-8, 8), U.rand(-90, 90), U.rand(-120, -30), 300, U.rand(0.6, 1.0), ['#8a8a96', '#c8c8d8', '#5a5a66'][i % 3], 3); });
    return { flash: r > 0 && r < 0.05 ? 0.2 : 0 };
  });
  def('kaitian', 2.0, 0.55, 'wu_heavy', (g, e, p, imp) => {        // 隕鐵開天錘：舉錘、天開一線、隕鐵巨錘落下砸向全場、天崩地裂
    const list = LIST(e), t = MID(e), c = e.from;
    DARK(g, 0.55 * seg(p, 0.05, 0.35) * (1 - seg(p, 0.6, 0.9)));
    if (p < 0.4) { hammerSpr(g, c.x + 2, c.y - 16, -1.6, 16, 1); GLOW(g, c.x + 2, c.y - 36, 6 + seg(p, 0, 0.35) * 14, '#ffb040', 0.7); }
    // v201：天裂開的那道光上寬下尖，跟著隕鐵一路拉到地上，落地以後合起來（原本是一截方方的光柱，停在半空中不動）
    const s = seg(p, 0.22, 0.42), q = seg(p, 0.4, imp), sa = 1 - seg(p, imp + 0.03, imp + 0.2);
    if (s > 0 && sa > 0) LIT(g, () => {
      const H = Math.round(Math.max(30 + s * 20, q > 0 ? lerp(20, t.y, IN(q)) : 0)), w = (3 + s * 10) * sa;
      for (let y = 0; y < H; y += 2) { const u = 1 - y / H, ww = Math.max(1, Math.round(w * u)), jx = Math.round((R(e, 60 + (y >> 3)) - 0.5) * 6 * Math.min(1, y / 12) * u); P(g, t.x - ww + jx, y, ww * 2 + 1, 2, '#ffb040', 0.4 * sa); P(g, t.x - (ww >> 1) + jx, y, ww + 1, 2, '#ffffff', sa); }
      GLOW(g, t.x, 6, 24 * s, '#ffb040', 0.6 * sa);
    });
    SAT(e, p, 0.22, 'x_skysplit');
    if (q > 0 && q < 1) { const y = lerp(20, t.y, IN(q)); for (let k = 1; k <= 7; k++) GLOW(g, t.x + R(e, k) * 4 - 2, y - k * 8, 8 - k * 0.8, k < 3 ? '#ffd060' : '#ff5020', 0.7); P(g, t.x - 10, y - 8, 20, 15, '#3a3030', 1); P(g, t.x - 10, y - 8, 20, 3, '#ff9040', 1); P(g, t.x - 2, y - 24, 4, 16, '#6a3a1a', 1); GLOW(g, t.x, y, 14, '#ff7020', 0.6);
      // v201：錘頭加大，鐵的明暗、燒紅的底面和裂紋、纏了布條的錘柄，看得出是一把巨錘
      const hx = Math.round(t.x), hy = Math.round(y);
      P(g, hx - 3, hy - 34, 7, 26, '#2a1810', 1); P(g, hx - 2, hy - 34, 5, 26, '#7a4a26', 1); P(g, hx - 2, hy - 34, 1, 26, '#b07840', 1); for (let k = 0; k < 4; k++) P(g, hx - 2, hy - 32 + k * 6, 5, 2, '#c03a28', 1);
      P(g, hx - 18, hy - 11, 37, 21, '#1c1418', 1); P(g, hx - 17, hy - 10, 35, 18, '#4a3e46', 1); P(g, hx - 17, hy - 10, 35, 3, '#a898a4', 1); P(g, hx - 17, hy - 7, 3, 13, '#7c6c78', 1); P(g, hx + 13, hy - 7, 5, 13, '#2c2228', 1); P(g, hx - 12, hy - 10, 2, 18, '#2c2228', 1); P(g, hx + 10, hy - 10, 2, 18, '#2c2228', 1);
      for (const [a, b, w, h] of [[-7, -4, 5, 1], [-3, -3, 1, 4], [-2, 0, 5, 1], [2, 1, 1, 4], [3, -5, 4, 1], [6, -4, 1, 3]]) P(g, hx + a, hy + b, w, h, '#ff9030', 1);
      P(g, hx - 17, hy + 5, 35, 3, '#ff7020', 1); P(g, hx - 14, hy + 7, 29, 2, '#ffe080', 1);
      LIT(g, () => { for (let k = 0; k < 7; k++) P(g, hx - 15 + k * 2, hy + 10 + k, 31 - k * 4, 1, k < 2 ? '#ffd070' : '#ff7020', 0.75 - k * 0.09); }); }
    SAT(e, p, imp - 0.48 / 2.0, 'spell_meteor');
    const r = seg(p, imp, 1);
    if (r > 0) {
      const a = 1 - r;
      GLOW(g, t.x, t.y, 38 * a + 4, '#ff8030', 0.85 * a); RING(g, t.x, t.y, 6 + r * 56, 4 * a + 1, '#ffc060', a); RING(g, t.x, GY, 12 + r * 86, 3, '#ff8040', a, 0.22);
      list.forEach(foe => { if (r < 0.7) RING(g, foe.x, GY, 4 + r * 28, 2, '#ffb040', 1 - r / 0.7, 0.25); });
      for (let side = -1; side <= 1; side += 2) {
        let px = t.x, py = GY - 1;
        for (let k = 0; k < 12; k++) { const nx = px + side * 7, ny = GY - 1 + (R(e, k * side + 40) - 0.5) * 5; LINE(g, px, py, nx, ny, 2, '#ff6020', 1 - seg(r, 0.5, 1)); px = nx; py = ny; }
      }
    }
    SAT(e, p, imp, 'x_quake');
    AT(e, p, imp, 'boom', () => { SHAKE(0.55); list.forEach(foe => BURST(foe.x, foe.y, 14, ['#ff4010', '#ffb040', '#ffffff', '#ffe080'], 100, 0.65)); for (let i = 0; i < 20; i++) SPK(t.x + U.rand(-34, 34), GY - 2, U.rand(-90, 90), U.rand(-170, -70), 320, U.rand(0.7, 1.1), ['#ff6020', '#5a4030', '#ffd060'][i % 3], 2); });
    return { flash: r > 0 && r < 0.05 ? 0.45 : 0 };
  });
  def('zhengqi', 1.8, 0.5, 'wu_steam', (g, e, p, imp) => {         // 蒸汽過載：齒輪越轉越快、過熱、蒸汽炮、齒輪碎片
    const t = TG(e), c = e.from, gx = c.x + 12, gy = c.y - 22;
    const sp = 2 + seg(p, 0, 0.45) * 14, heat = seg(p, 0.25, 0.45);
    if (p < imp + 0.1) {
      const a = 1 - seg(p, imp, imp + 0.1);
      gear(g, gx, gy, 7, e.t * sp, '#8a7a5a', '#c8b080', a); gear(g, gx + 10, gy + 8, 5, -e.t * sp * 1.4, '#7a6a4a', '#b8a070', a);
      if (heat > 0) GLOW(g, c.x + 4, c.y - 10, 8 + heat * 10, '#ff8030', 0.5 * heat * a);
      for (let i = 0; i < 3; i++) { const u = (e.t * (1 + heat * 2) + i / 3) % 1; ELL(g, c.x - 4 + i * 6, c.y - 26 - u * 14, 3 + u * 4, 2 + u * 3, '#f0f0f0', 0.5 * (1 - u) * a); }
    }
    SAT(e, p, 0, 'x_gear'); SAT(e, p, 0.25, 'x_steambuild');
    const q = seg(p, imp - 0.06, imp + 0.25);
    if (q > 0 && q < 1) { const reach = Math.min(1, q * 2.5); for (let k = 0; k < 10; k++) { const u = k / 10 * reach; ELL(g, lerp(c.x + 10, t.x, u), lerp(c.y - 10, t.y, u), 3 + u * 6, 2 + u * 5, '#ffffff', 0.6 * (1 - q)); } }
    SAT(e, p, imp - 0.06, 'x_steamblast');
    const r = seg(p, imp, 1);
    if (r > 0) { for (let k = 0; k < 8; k++) { const an = k * 0.785; ELL(g, t.x + Math.cos(an) * r * 24, t.y + Math.sin(an) * r * 14, 8 * (1 - r) + 2, 6 * (1 - r) + 2, '#ffffff', 0.55 * (1 - r)); } GLOW(g, t.x, t.y, 18 * (1 - r) + 2, '#ffb040', 0.6 * (1 - r)); }
    AT(e, p, imp, 'boom', () => { SHAKE(0.3); BURST(t.x, t.y, 14, ['#ffb040', '#ffe080', '#ffffff'], 80, 0.5); for (let i = 0; i < 8; i++) SPK(t.x, t.y, U.rand(-100, 100), U.rand(-120, -20), 300, U.rand(0.6, 1), i % 2 ? '#8a7a5a' : '#c8b080', 2); });
  });

  // ============================================================
  //  術法、暗器、弓
  // ============================================================
  def('fumo', 1.4, 0.55, 'wu_ink', (g, e, p, imp) => {             // 符墨：提筆寫符、符紙旋著飛去、朱砂印炸開
    const t = TG(e), c = e.from, px = c.x + 6, py = c.y - 30, w = seg(p, 0, 0.3), q = seg(p, 0.3, imp);
    const x = lerp(px, t.x, IN(q)), y = lerp(py, t.y, q) - Math.sin(q * Math.PI) * 16;
    if (p < imp) {
      fu(g, x, y, q * 10, Math.floor(w * 6.5), Math.min(1, p * 10));
      if (w < 1) { const bx = px - 2 + Math.sin(e.t * 30) * 3, by = py - 6 + w * 12; LINE(g, bx, by, bx + 6, by - 10, 2, '#6a3a1a', 1); P(g, bx - 1, by - 1, 2, 3, '#1a1a1a', 1); }
      if (q > 0) GLOW(g, x, y, 8, '#ffe060', 0.5);
    }
    SAT(e, p, 0, 'x_brush'); SAT(e, p, 0.3, 'swing_charm');
    const r = seg(p, imp, 1);
    if (r > 0) {
      const sa = 1 - seg(r, 0.5, 1);
      P(g, t.x - 7, t.y - 7, 14, 14, '#d02020', sa); P(g, t.x - 5, t.y - 5, 10, 10, '#f04040', sa * 0.6); P(g, t.x - 3, t.y - 1, 6, 2, '#ffe0c0', sa); P(g, t.x - 1, t.y - 4, 2, 8, '#ffe0c0', sa);
      RING(g, t.x, t.y, 8 + r * 28, 2, '#ff4040', 1 - r);
      for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + r * 2, d = 10 + r * 22; P(g, t.x + Math.cos(an) * d - 1, t.y + Math.sin(an) * d - 1, 3, 3, '#ffd060', 1 - r); }
    }
    SAT(e, p, imp, 'x_seal');
    AT(e, p, imp, 'b', () => { SHAKE(0.22); BURST(t.x, t.y, 16, ['#ff4040', '#ffd060', '#ffffff'], 80, 0.5); });
    return { flash: r > 0 && r < 0.04 ? 0.2 : 0 };
  });
  def('dingshen', 1.4, 0.45, 'wu_ink', (g, e, p, imp) => {         // 定身符：兩指夾符一彈、貼上額頭、金色符文一圈圈收緊
    const t = TG(e), c = e.from, top = TOP(t), a = 1 - seg(p, 0.85, 1), q = seg(p, 0.15, imp);
    if (p < 0.15) { fu(g, c.x + 8, c.y - 18, 0, 6, seg(p, 0, 0.08)); GLOW(g, c.x + 8, c.y - 18, 6, '#ffe060', 0.5); }
    else if (q < 1) { const x = lerp(c.x + 8, t.x, q), y = lerp(c.y - 18, top + 10, q) - Math.sin(q * Math.PI) * 10; fu(g, x, y, q * 14, 6, 1); GLOW(g, x, y, 5, '#ffe060', 0.4); }
    else fu(g, t.x, top + 10, 0, 6, a);
    SAT(e, p, 0.15, 'swing_charm'); SAT(e, p, imp, 'x_seal'); SAT(e, p, 0.62, 'x_lock');
    const r = seg(p, imp, 0.8);
    if (r > 0) for (let k = 0; k < 3; k++) { const rr = lerp(30, 14, OUT(r)), y = t.y - 10 + k * 10; RING(g, t.x, y, rr, 1.5, '#ffd060', a, 0.3); for (let j = 0; j < 6; j++) { const an = j * 1.047 + e.t * (k % 2 ? 3 : -3); P(g, t.x + Math.cos(an) * rr - 1, y + Math.sin(an) * rr * 0.3 - 1, 2, 2, '#fff0a0', a); } }
    AT(e, p, imp, 'b', () => { SHAKE(0.18); BURST(t.x, top + 10, 12, ['#ffe060', '#ffffff'], 60, 0.4); });
    AT(e, p, 0.62, 'lock', () => BURST(t.x, t.y, 8, ['#ffd060'], 40, 0.4));
  });
  def('tengman', 1.6, 0.42, 'wu_vine', (g, e, p, imp) => {         // 藤蔓纏繞：藤根貼地竄去、四條藤蔓繞著敵人長上來、勒緊開花
    const t = TG(e), c = e.from, H = t.h || 40, a = 1 - seg(p, 0.85, 1);
    if (p < 0.25) { GLOW(g, c.x + 6, c.y - 6, 6 + p * 30, '#60e060', 0.5); for (let i = 0; i < 5; i++) { const u = (e.t * 1.5 + R(e, i)) % 1; P(g, c.x - 6 + R(e, i + 3) * 20, GY - u * 20, 2, 2, '#80e060', 1 - u); } }
    const cr = seg(p, 0.1, 0.3);
    if (cr > 0 && p < 0.5) for (let x = c.x + 10; x < lerp(c.x + 10, t.x, cr); x += 3) P(g, x, GY - 1 - Math.abs(Math.sin(x * 0.3)) * 2, 2, 2, '#3a8a2a', 1 - seg(p, 0.4, 0.5));
    SAT(e, p, 0.1, 'x_rustle');
    const gr = OUT(seg(p, 0.25, imp + 0.1));
    if (gr > 0) for (let v = 0; v < 4; v++) {
      const bx = t.x - 14 + v * 9, top = lerp(GY, TOP(t) - 4, gr);
      for (let y = GY; y > top; y -= 2) { const x = bx + Math.sin((GY - y) * 0.18 + v * 1.6) * (6 + (GY - y) * 0.1); P(g, x, y, 2, 2, v % 2 ? '#3a9a30' : '#2a7a24', a); if ((GY - y) % 10 === 0) P(g, x + (v % 2 ? 2 : -3), y - 1, 2, 1, '#70d050', a); }
    }
    const ti = seg(p, imp, 0.85);
    if (ti > 0) {
      const pulse = 1 - Math.sin(Math.min(1, ti * 3) * Math.PI) * 0.25;
      for (let k = 0; k < 4; k++) RING(g, t.x, t.y - H * 0.35 + k * H * 0.22, H * 0.32 * pulse, 2, k % 2 ? '#3a9a30' : '#5ac040', a, 0.35);
      for (let k = 0; k < 5; k++) { const o = seg(p, imp + 0.05 + k * 0.04, imp + 0.2 + k * 0.04); if (o <= 0) continue; const fx = t.x - 12 + R(e, k + 20) * 24, fy = t.y - H * 0.4 + R(e, k + 30) * H * 0.8; STAR(g, fx, fy, 2 + o * 2, k % 2 ? '#ff80c0' : '#ffe060', a, 5); P(g, fx, fy, 1, 1, '#ffffff', a); }
    }
    SAT(e, p, imp, 'spell_vine');
    AT(e, p, imp, 'b', () => { SHAKE(0.15); BURST(t.x, t.y, 12, ['#70e060', '#c0ff90', '#ffffff'], 60, 0.5); });
  });
  const BLUE = ['#2040c0', '#40a0ff', '#e0f8ff'];
  def('foxflame', 1.4, 0.55, 'wu_fire', (g, e, p, imp) => {        // 狐火：三團狐火繞身、合成一隻火狐撲過去、藍焰炸開
    const t = TG(e), c = e.from, m = seg(p, 0.15, 0.32);
    if (p < 0.32) for (let k = 0; k < 3; k++) { const an = e.t * 8 + k * 2.09, rr = 14 * (1 - m), x = c.x + 4 + Math.cos(an) * rr, y = c.y - 14 + Math.sin(an) * rr * 0.6; LIT(g, () => { flame(g, x, y + 3, 7, 2, BLUE, e.t + k); GLOW(g, x, y, 5, '#60b0ff', 0.6); }); }
    SAT(e, p, 0, 'spell_foxfire'); SAT(e, p, 0.33, 'x_foxcry');
    const q = seg(p, 0.32, imp);
    if (q > 0 && q < 1) {
      const x = lerp(c.x + 4, t.x, OUT(q)), y = lerp(c.y - 14, t.y, q) - Math.sin(q * Math.PI) * 14;
      for (let k = 1; k <= 6; k++) GLOW(g, x - k * 6, y + Math.sin(e.t * 20 + k) * 2, 6 - k * 0.7, '#4090ff', 0.5);
      LIT(g, () => SPR(g, FOX, { b: '#4090ff', B: '#c0e8ff', W: '#ffffff' }, x, y, 2, 0.95));
    }
    const r = seg(p, imp, 1);
    if (r > 0) { LIT(g, () => { GLOW(g, t.x, t.y, 26 * (1 - r) + 3, '#4090ff', 0.8 * (1 - r)); flame(g, t.x, t.y + 14, 30 * (1 - r) + 4, 10, BLUE, e.t); }); RING(g, t.x, t.y, 6 + r * 30, 2, '#80c8ff', 1 - r); }
    SAT(e, p, imp, 'x_boomfire');
    AT(e, p, imp, 'b', () => { SHAKE(0.2); BURST(t.x, t.y, 18, ['#4090ff', '#c0e8ff', '#ffffff'], 80, 0.6); });
  });
  def('liaoyuan', 2.4, 0.48, 'wu_fire', (g, e, p, imp) => {        // 狐火燎原：九團狐火圍成一圈、貼地燒過去、每個敵人腳下竄起火柱
    const c = e.from, list = LIST(e), a = 1 - seg(p, 0.85, 1), o = seg(p, 0, 0.2), x0 = c.x + 10, x1 = 330;
    if (p < 0.32) LIT(g, () => { for (let k = 0; k < 9; k++) { const an = k * 0.698 + e.t * 3; flame(g, c.x + 4 + Math.cos(an) * 24 * o, c.y - 4 + Math.sin(an) * 10 * o, 10, 3, BLUE, e.t + k, 1 - seg(p, 0.26, 0.32)); GLOW(g, c.x + 4 + Math.cos(an) * 24 * o, c.y - 8 + Math.sin(an) * 10 * o, 5, '#60b0ff', 0.5); } });
    SAT(e, p, 0, 'spell_foxfire'); SAT(e, p, 0.28, 'x_firewave');
    const w = seg(p, 0.28, 0.75), front = lerp(x0, x1, w);
    if (w > 0) LIT(g, () => { for (let x = x0; x < front; x += 4) { const age = (front - x) / 80; if (age > 1.4) continue; flame(g, x, GY, 10 * Math.max(0, 1 - age * 0.7) + 2, 2, BLUE, e.t + x * 0.1, a * (1 - Math.min(1, age * 0.6))); } });
    list.forEach((t, i) => {
      const st = lerp(0.28, 0.75, (t.x - x0) / (x1 - x0)), q = seg(p, st, st + 0.35);
      if (q <= 0) return;
      ONCE(e, 'h' + i, () => { BURST(t.x, t.y, 14, ['#4090ff', '#c0e8ff', '#ffffff'], 80, 0.6); SHAKE(0.15); });
      if (q < 1) LIT(g, () => { flame(g, t.x, GY, ((t.h || 40) + 20) * Math.sin(Math.min(1, q * 1.5) * Math.PI * 0.5) * (1 - seg(q, 0.6, 1)), 8, BLUE, e.t + i, 1); GLOW(g, t.x, t.y, 20 * (1 - q), '#4090ff', 0.6); });
    });
    SAT(e, p, imp, 'x_boomfire');
    if (p > imp) for (let i = 0; i < 10; i++) { const u = (e.t * 0.8 + R(e, i)) % 1; P(g, 150 + R(e, i + 10) * 170, GY - u * 60, 1, 2, '#80c8ff', (1 - u) * a); }
  });
  def('wulei', 1.6, 0.4, 'wu_thunder', (g, e, p, imp) => {         // 五雷正法：祭起雷符、烏雲壓頂、五道雷接連劈下
    const t = TG(e), c = e.from, a = 1 - seg(p, 0.85, 1), cl = seg(p, 0.1, 0.35) * a;
    DARK(g, 0.35 * cl);
    if (p < 0.35) { const u = seg(p, 0, 0.3), fy = lerp(c.y - 20, c.y - 40, OUT(u)); fu(g, c.x + 4, fy, 0, 6, 1 - seg(p, 0.28, 0.35)); GLOW(g, c.x + 4, fy, 8, '#ffe060', 0.6); }
    if (cl > 0) for (let k = 0; k < 7; k++) ELL(g, t.x - 36 + k * 12 + Math.sin(e.t * 2 + k) * 2, 18 + (k % 2) * 5, 12, 7, k % 2 ? '#2a2a3a' : '#3a3a4e', 0.9 * cl);
    SAT(e, p, 0.1, 'x_rumble');
    let fl = 0;
    for (let k = 0; k < 5; k++) {
      const st = imp + k * 0.09, q = seg(p, st, st + 0.08);
      SAT(e, p, st, k % 2 ? 'x_zap' : 'spell_thunder', 'z' + k);
      AT(e, p, st, 'b' + k, () => { SHAKE(0.15); BURST(t.x + (k - 2) * 5, t.y + 8, 8, ['#ffffff', '#c0d8ff', '#ffe060'], 70, 0.4); });
      if (q > 0 && q < 1) { LIT(g, () => bolt(g, t.x - 24 + k * 12, 22, t.x + (k - 2) * 4, t.y + 6, 4, '#a0c0ff', e.t * 30 + k)); if (q < 0.3) fl = 0.18; }
    }
    return { flash: fl };
  });
  def('tiangang', 2.6, 0.45, 'wu_thunder', (g, e, p, imp) => {     // 天罡雷陣：敵人腳下鋪開八卦陣、天色一暗、萬雷齊落、最後一道天雷
    const list = LIST(e), a = 1 - seg(p, 0.85, 1), o = OUT(seg(p, 0.05, 0.3));
    DARK(g, 0.5 * seg(p, 0.1, 0.35) * (1 - seg(p, 0.85, 1)));
    list.forEach(t => {
      if (o <= 0) return;
      const rx = 22 * o; RING(g, t.x, GY, rx, 1.5, '#ffe060', a, 0.3); RING(g, t.x, GY, rx * 0.55, 1, '#ffe060', a, 0.3);
      for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + e.t * 1.5, x = t.x + Math.cos(an) * rx * 0.78, y = GY + Math.sin(an) * rx * 0.78 * 0.3; for (let j = 0; j < 3; j++) P(g, x - 2, y - 2 + j * 1.5, (k >> j) & 1 ? 4 : 1, 1, '#fff0b0', a); }
      LIT(g, () => GLOW(g, t.x, GY, rx, '#ffe060', 0.2 * a));
    });
    SAT(e, p, 0.05, 'x_formation');
    list.forEach((t, i) => { for (let k = 0; k < 4; k++) {
      const st = imp + k * 0.09 + i * 0.03, q = seg(p, st, st + 0.07);
      if (k % 2 === 0) SAT(e, p, st, k ? 'x_zap' : 'spell_thunder', 't' + i + k);
      AT(e, p, st, 'b' + i + '-' + k, () => { BURST(t.x, t.y + 6, 6, ['#ffffff', '#c0d8ff'], 60, 0.4); SHAKE(0.12); });
      if (q > 0 && q < 1) LIT(g, () => bolt(g, t.x + (R(e, k + i * 4) - 0.5) * 30, 0, t.x + (R(e, k + i * 4 + 9) - 0.5) * 14, GY - 4, 4, '#a0b8ff', e.t * 30 + k + i));
    } });
    const f = seg(p, 0.86, 1);
    SAT(e, p, 0.86, 'x_bigthunder');
    AT(e, p, 0.86, 'fin', () => { SHAKE(0.4); list.forEach(t => BURST(t.x, t.y, 14, ['#ffffff', '#ffe060', '#a0c0ff'], 90, 0.6)); });
    if (f > 0 && f < 1) list.forEach(t => { LIT(g, () => { LINE(g, t.x, 0, t.x, GY, 10 * (1 - f) + 1, '#c0d8ff', 0.6 * (1 - f)); LINE(g, t.x, 0, t.x, GY, 3 * (1 - f) + 1, '#ffffff', 1 - f); }); RING(g, t.x, GY, 10 + f * 30, 2, '#ffe060', 1 - f, 0.3); });
    return { flash: f > 0 && f < 0.06 ? 0.45 : 0 };
  });
  def('zhangxin', 1.3, 0.45, 'wu_thunder', (g, e, p, imp) => {     // 掌心雷：掌心電光亂竄、雷球打出去、炸成一圈雷網
    const t = TG(e), c = e.from, hx = c.x + 8, hy = c.y - 12;
    if (p < 0.3) LIT(g, () => { GLOW(g, hx, hy, 4 + p * 20, '#a0c0ff', 0.7); for (let k = 0; k < 3; k++) { const an = e.t * 30 + k * 2.1; bolt(g, hx, hy, hx + Math.cos(an) * 10, hy + Math.sin(an) * 10, 1.5, '#c0d8ff', e.t * 40 + k); } });
    SAT(e, p, 0, 'x_zap'); SAT(e, p, 0.28, 'x_zap', 'z2'); SAT(e, p, imp, 'spell_thunder');
    const q = seg(p, 0.28, imp);
    if (q > 0 && q < 1) { const x = lerp(hx, t.x, q), y = lerp(hy, t.y, q); LIT(g, () => { GLOW(g, x, y, 8, '#a0c0ff', 0.8); for (let k = 0; k < 3; k++) { const an = e.t * 40 + k * 2.1; LINE(g, x, y, x + Math.cos(an) * 6, y + Math.sin(an) * 6, 1, '#ffffff', 0.9); } }); P(g, x - 2, y - 2, 4, 4, '#ffffff', 1); }
    const r = seg(p, imp, 1);
    if (r > 0 && r < 0.7) LIT(g, () => { for (let k = 0; k < 6; k++) { const an = k * 1.047 + R(e, k), L = 10 + r * 26; bolt(g, t.x, t.y, t.x + Math.cos(an) * L, t.y + Math.sin(an) * L, 2, '#a0c0ff', e.t * 30 + k); } });
    if (r > 0) RING(g, t.x, t.y, 6 + r * 28, 2, '#c0d8ff', 1 - r);
    AT(e, p, imp, 'b', () => { SHAKE(0.22); BURST(t.x, t.y, 16, ['#ffffff', '#a0c0ff', '#ffe060'], 80, 0.5); });
    return { flash: r > 0 && r < 0.05 ? 0.25 : 0 };
  });
  def('jingtang', 1.5, 0.42, 'wu_ink', (g, e, p, imp) => {         // 驚堂木：巨大的驚堂木懸在頭頂、高高舉起一拍、震波、眼冒金星
    const t = TG(e), top = TOP(t), a = 1 - seg(p, 0.85, 1), up = seg(p, 0, 0.3), dn = seg(p, 0.3, imp);
    const y = dn > 0 ? lerp(top - 34, top - 4, IN(dn)) : lerp(top - 10, top - 34, OUT(up));
    const al = p < imp + 0.15 ? Math.min(1, p * 6) : 1 - seg(p, imp + 0.15, imp + 0.3);
    if (al > 0) { P(g, t.x - 12, y - 6, 24, 9, '#6a2a14', al); P(g, t.x - 12, y - 6, 24, 2, '#a05a30', al); P(g, t.x - 12, y + 1, 24, 2, '#3a1408', al); P(g, t.x - 4, y - 4, 8, 4, '#d8a040', al * 0.6); }
    if (dn > 0.5 && dn < 1) for (let j = 0; j < 3; j++) LINE(g, t.x - 10 + j * 10, y - 14, t.x - 10 + j * 10, y - 8, 1, '#ffffff', 0.6);
    SAT(e, p, 0, 'x_rise'); SAT(e, p, imp, 'spell_gavel');
    AT(e, p, imp, 'b', () => { SHAKE(0.35); BURST(t.x, top, 14, ['#ffffff', '#ffe0a0', '#c08040'], 80, 0.5); });
    const r = seg(p, imp, 1);
    if (r > 0) {
      for (let k = 0; k < 3; k++) { const s = seg(r, k * 0.12, 0.5 + k * 0.12); if (s > 0 && s < 1) RING(g, t.x, top, 8 + s * 44, 2, '#ffe0a0', (1 - s) * a, 0.5); }
      for (let k = 0; k < 3; k++) { const an = e.t * 6 + k * 2.09; STAR(g, t.x + Math.cos(an) * 10, top - 6 + Math.sin(an) * 3, 3, '#ffe060', a * seg(r, 0.1, 0.3), 5); }
    }
    return { flash: r > 0 && r < 0.04 ? 0.3 : 0 };
  });
  def('chenzhong', 1.8, 0.4, 'wu_bell', (g, e, p, imp) => {        // 晨鐘：銅鐘罩在敵人頭上、鐘杵盪過來撞響、聲波一圈圈擴開
    const t = TG(e), top = TOP(t), bx = t.x, by = top - 2, a = 1 - seg(p, 0.82, 1);
    const d = OUT(seg(p, 0, 0.25)), jig = p > imp ? Math.sin(e.t * 60) * 2 * (1 - seg(p, imp, 0.8)) : 0;
    bellShape(g, bx + jig, lerp(by - 40, by, d), 26, 30, '#a07030', '#e0c080', '#6a4818', a * Math.min(1, p * 6));
    const lx = p < imp ? lerp(bx - 44, bx - 14, IN(seg(p, 0.2, imp))) : lerp(bx - 14, bx - 24, seg(p, imp, imp + 0.15)), ly = by - 14, la = 1 - seg(p, 0.7, 0.8);
    if (la > 0) { P(g, lx - 14, ly - 2, 14, 5, '#7a4a2a', la); P(g, lx - 14, ly - 2, 14, 1, '#a06a3a', la); LINE(g, lx - 10, ly - 2, lx - 10, ly - 22, 1, '#c8b090', la); LINE(g, lx - 3, ly - 2, lx - 3, ly - 22, 1, '#c8b090', la); }
    SAT(e, p, imp, 'x_bigbell');
    AT(e, p, imp, 'b', () => { SHAKE(0.3); BURST(bx - 13, ly, 10, ['#ffe0a0', '#ffffff'], 60, 0.4); });
    const r = seg(p, imp, 1);
    if (r > 0) {
      for (let k = 0; k < 4; k++) { const s = seg(r, k * 0.15, 0.5 + k * 0.15); if (s > 0 && s < 1) RING(g, bx, by - 14, 16 + s * 60, 2, '#ffe8a0', (1 - s) * 0.8, 0.6); }
      for (let k = 0; k < 3; k++) { const an = e.t * 6 + k * 2.09; STAR(g, t.x + Math.cos(an) * 12, top + 4 + Math.sin(an) * 3, 3, '#ffe060', a * seg(r, 0.2, 0.4), 5); }
    }
    return { flash: r > 0 && r < 0.04 ? 0.2 : 0 };
  });
  def('qixing', 2.0, 0.55, 'wu_star', (g, e, p, imp) => {          // 北斗落星：天上的北斗七星一顆顆亮起、連成勺子，七顆星接連化成流星斜斜砸在敵人身上
    const t = TG(e), a = 1 - seg(p, 0.85, 1), sp = (t.h || 40) * 0.4;
    DARK(g, 0.35 * seg(p, 0, 0.2) * a);
    // 星斗掛在敵人左上方的天空，流星才有一段斜斜落下的路
    const cx = Math.max(52, Math.min(250, t.x - 92));
    const S = [[-28, -26], [-18, -30], [-8, -28], [0, -22], [2, -10], [16, -8], [18, -20]].map(([dx, dy]) => [cx + dx * 1.2, 14 + (dy + 30) * 1.2]);
    const H = S.map((_, k) => [t.x + (R(e, k) - 0.5) * 16, t.y + (R(e, k + 20) - 0.5) * sp]);   // 每顆流星落點
    const FL = 0.09, ST = (k) => imp - FL + k * 0.035;   // 第一顆剛好在命中那一刻落地
    // 星星：亮起 → 出發前閃一下 → 化成流星飛走，天上只剩一點殘光
    S.forEach(([x, y], k) => {
      const o = seg(p, 0.05 + k * 0.04, 0.12 + k * 0.04); if (o <= 0) return;
      const st = ST(k), fl = seg(p, st - 0.06, st), al = a * (1 - seg(p, st, st + 0.03) * 0.8);
      LIT(g, () => { STAR(g, x, y, 3 + o * 2 + fl * 3 + Math.sin(e.t * 12 + k), '#fff4c0', al, 4); GLOW(g, x, y, 5 + fl * 5, '#ffe080', 0.6 * al); });
    });
    SAT(e, p, 0.05, 'spell_star'); SAT(e, p, 0.33, 'x_shimmer');
    const ln = seg(p, 0.33, 0.48) * 7, la = 0.7 * a * (1 - seg(p, imp, imp + 0.25) * 0.7);
    if (ln > 0) { g.globalAlpha = la; g.strokeStyle = '#ffe8a0'; g.lineWidth = 1; g.beginPath(); g.moveTo(S[0][0], S[0][1]); for (let k = 1; k < 8 && k - 1 < ln; k++) { const A0 = S[k - 1], B0 = S[k % 7 === 0 ? 3 : k], u = Math.min(1, ln - (k - 1)); g.lineTo(lerp(A0[0], B0[0], u), lerp(A0[1], B0[1], u)); } g.stroke(); }
    SAT(e, p, ST(0), 'spell_starfall');
    // 七顆流星
    S.forEach(([x, y], k) => {
      const st = ST(k), q = seg(p, st, st + FL), [hx, hy] = H[k];
      const dx = hx - x, dy = hy - y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      if (k === 2 || k === 5) SAT(e, p, st, 'x_whistle', 'w' + k);
      if (q > 0 && q < 1) {
        const u = q * (0.45 + 0.55 * q);   // 越落越快
        const mx = lerp(x, hx, u), my = lerp(y, hy, u), tl = Math.min(50, d * u + 6);
        LIT(g, () => {
          LINE(g, mx - ux * tl, my - uy * tl, mx, my, 5, '#7080ff', 0.3);
          LINE(g, mx - ux * tl * 0.7, my - uy * tl * 0.7, mx, my, 3, '#ffb860', 0.6);
          LINE(g, mx - ux * tl * 0.4, my - uy * tl * 0.4, mx, my, 2, '#ffffff', 0.9);
          for (let j = 1; j <= 7; j++) { const b = j / 7; GLOW(g, mx - ux * tl * b, my - uy * tl * b, 6.5 - j * 0.7, j < 3 ? '#fff0b0' : j < 5 ? '#ffb860' : '#8890ff', 0.6 * (1 - b)); }
          GLOW(g, mx, my, 10, '#ffe080', 0.9);
          STAR(g, mx, my, 6 + Math.sin(e.t * 30 + k) * 1.5, '#ffffff', 1, 4);
        });
        P(g, mx - 2, my - 2, 4, 4, '#ffffff', 1);
      }
      AT(e, p, st + FL * 0.5, 't' + k, () => {   // 尾巴甩出的火星
        const u = 0.36, sx = lerp(x, hx, u), sy = lerp(y, hy, u);
        for (let i = 0; i < 3; i++) SPK(sx, sy, -ux * 30 + U.rand(-20, 20), -uy * 30 + U.rand(-20, 10), 120, U.rand(0.3, 0.5), ['#ffe0a0', '#ffb860', '#a8b0ff'][i], 1);
      });
      AT(e, p, st + FL, 'h' + k, () => {
        BURST(hx, hy, 10, ['#ffffff', '#ffe080', '#ffb050', '#a8a0ff'], 70, 0.4); SHAKE(0.12);
        for (let i = 0; i < 5; i++) SPK(hx, hy, U.rand(-70, 70), U.rand(-110, -30), 260, U.rand(0.4, 0.7), ['#ffe080', '#ffb050', '#ffffff'][i % 3], 1);
      });
      if (k % 2 === 0) SAT(e, p, st + FL, 'x_thud', 'd' + k);
      const r = seg(p, st + FL, st + FL + 0.12);
      if (r > 0 && r < 1) LIT(g, () => { GLOW(g, hx, hy, 15 * (1 - r) + 2, '#fff4c0', 0.85 * (1 - r)); RING(g, hx, hy, 4 + r * 20, 2, '#ffe8a0', 1 - r); });
    });
    const f = seg(p, 0.85, 1);
    if (f > 0) { STAR(g, t.x, t.y, 10 + f * 30, '#ffffff', 1 - f, 7); RING(g, t.x, t.y, 6 + f * 40, 2, '#ffe080', 1 - f); }
    SAT(e, p, 0.84, 'x_converge'); AT(e, p, 0.85, 'fin', () => { SHAKE(0.3); BURST(t.x, t.y, 20, ['#ffffff', '#ffe080', '#ffb050'], 90, 0.6); });
    return { flash: (f > 0 && f < 0.06 ? 0.3 : 0) || (p >= imp && p < imp + 0.02 ? 0.15 : 0) };
  });
  def('xinghe', 2.8, 0.52, 'wu_star', (g, e, p, imp) => {          // 星河倒懸：天色轉暗、一條銀河斜掛天上、整條倒過來灑落在敵人身上
    const list = LIST(e), a = 1 - seg(p, 0.88, 1), o = seg(p, 0.08, 0.32), tilt = seg(p, 0.32, 0.5);
    DARK(g, 0.55 * seg(p, 0, 0.25) * (1 - seg(p, 0.85, 1)));
    const cx = 170, cy = 36, ang = lerp(-0.14, 0.3, OUT(tilt));
    if (o > 0) LIT(g, () => { for (let k = -6; k <= 6; k++) GLOW(g, cx + Math.cos(ang) * k * 24, cy + Math.sin(ang) * k * 24, 13 - Math.abs(k), '#4858a8', 0.2 * o * a * (1 - seg(p, imp, imp + 0.3))); });
    for (let i = 0; i < 80; i++) {
      const u = R(e, i) * 2 - 1, off = (R(e, i + 99) - 0.5) * 16 * (1 - Math.abs(u) * 0.5);
      let x = cx + Math.cos(ang) * u * 150 - Math.sin(ang) * off, y = cy + Math.sin(ang) * u * 150 + Math.cos(ang) * off;
      const tg = list[i % list.length], st = imp - 0.12 + R(e, i + 7) * 0.3, q = seg(p, st, st + 0.14);
      if (q >= 1) continue;
      if (q > 0) { x = lerp(x, tg.x + (R(e, i + 3) - 0.5) * 22, IN(q)); y = lerp(y, tg.y + (R(e, i + 5) - 0.5) * 18, IN(q)); LINE(g, x, y - 6, x, y, 1, '#c0d8ff', 0.5); }
      const big = i % 7 === 0;
      P(g, x, y, big ? 2 : 1, big ? 2 : 1, i % 3 ? '#e0e8ff' : '#ffe8a0', o * (0.6 + 0.4 * Math.sin(e.t * 9 + i)) * a);
    }
    SAT(e, p, 0.08, 'x_shimmer'); SAT(e, p, imp - 0.12, 'spell_starfall'); SAT(e, p, imp + 0.12, 'spell_starfall', 'sf2');
    list.forEach((t, i) => AT(e, p, imp + i * 0.03, 'h' + i, () => { BURST(t.x, t.y, 12, ['#ffffff', '#c0d8ff', '#ffe8a0'], 70, 0.5); SHAKE(0.2); }));
    const f = seg(p, 0.82, 1);
    if (f > 0) list.forEach(t => { STAR(g, t.x, t.y, 8 + f * 26, '#ffffff', 1 - f, 4); RING(g, t.x, t.y, 6 + f * 34, 2, '#c0d8ff', 1 - f); });
    SAT(e, p, 0.82, 'x_converge'); AT(e, p, 0.82, 'fin', () => SHAKE(0.3));
    return { flash: f > 0 && f < 0.05 ? 0.35 : 0 };
  });
  def('zhaoying', 1.6, 0.5, 'wu_mirror', (g, e, p, imp) => {       // 照影：銅鏡浮起、照出敵人的倒影與破綻、一道鏡光射穿、鏡子碎開
    const t = TG(e), c = e.from, mx = c.x + 30, my = c.y - 40, a = 1 - seg(p, 0.85, 1), o = seg(p, 0, 0.2);
    if (p < imp + 0.15) mirror(g, mx, lerp(c.y - 10, my, OUT(o)), Math.min(o * 2, 1) * (1 - seg(p, imp + 0.05, imp + 0.15)), e.t);
    SAT(e, p, 0, 'x_mirror'); SAT(e, p, 0.25, 'x_lockon'); SAT(e, p, imp - 0.06, 'x_beam'); SAT(e, p, imp + 0.1, 'mirror_break');
    const sh = seg(p, 0.2, 0.45);
    if (sh > 0 && p < imp + 0.1) { ELL(g, t.x, t.y, (t.h || 40) * 0.35, (t.h || 40) * 0.5, '#c0e0ff', 0.18 * sh); for (let k = 0; k < 3; k++) { const wx = t.x + (R(e, k) - 0.5) * 20, wy = t.y + (R(e, k + 5) - 0.5) * 24, rr = 6 - sh * 2; RING(g, wx, wy, rr, 1, '#ff4060', sh * a); LINE(g, wx - rr - 2, wy, wx + rr + 2, wy, 1, '#ff4060', sh * a); LINE(g, wx, wy - rr - 2, wx, wy + rr + 2, 1, '#ff4060', sh * a); } }
    const bm = seg(p, imp - 0.06, imp + 0.12);
    if (bm > 0 && bm < 1) LIT(g, () => { BEAM(g, mx, my, t.x, t.y, 6 * (1 - bm) + 1, '#a0d8ff', 1); STAR(g, mx, my, 5 + bm * 10, '#ffffff', 1 - bm, 8); GLOW(g, t.x, t.y, 16 * (1 - bm) + 4, '#a0d8ff', 0.8); });
    const r = seg(p, imp, 1);
    if (r > 0) { STAR(g, t.x, t.y, 8 + r * 16, '#ffffff', 1 - r, 4); RING(g, t.x, t.y, 5 + r * 26, 2.5 * (1 - r) + 0.5, '#a0d8ff', 1 - r); for (let k = 0; k < 8; k++) { const an = k * 0.785 + 0.3, d = r * 30; g.save(); g.translate(mx + Math.cos(an) * d, my + Math.sin(an) * d + r * r * 20); g.rotate(an + r * 6); g.globalAlpha = 1 - r; g.fillStyle = k % 2 ? '#e0f0ff' : '#a0c0e0'; g.fillRect(-2, -1, 4, 2); g.restore(); } }
    AT(e, p, imp, 'b', () => { SHAKE(0.2); BURST(t.x, t.y, 14, ['#ffffff', '#a0d8ff', '#ff8090'], 70, 0.5); });
  });
  def('chuanyun', 1.4, 0.5, 'wu_bow', (g, e, p, imp) => {          // 毒萃箭：拉滿弓、淬毒箭矢穿過毒霧環、命中爆開紫綠毒煙與毒珠
    const t = TG(e), c = e.from, bx = c.x + 8, by = c.y - 12, mx = (bx + t.x) / 2, my = (by + t.y) / 2 - 6;
    if (p < 0.4) { bow(g, bx, by, seg(p, 0, 0.3), 1 - seg(p, 0.35, 0.4), '#c08040'); GLOW(g, bx + 4, by, 5, '#68e060', 0.65); }
    SAT(e, p, 0, 'x_bowdraw'); SAT(e, p, 0.32, 'swing_bow'); SAT(e, p, imp, 'x_thunk');
    const ca = seg(p, 0.1, 0.3) * (1 - seg(p, 0.6, 0.9));
    if (ca > 0) for (let k = 0; k < 8; k++) { const an = k * 0.785 + e.t; ELL(g, mx + Math.cos(an) * 3, my + Math.sin(an) * 12, 4, 3, k % 2 ? '#78e870' : '#a060e0', 0.65 * ca); }
    const q = seg(p, 0.32, imp), sl = (t.y - by) / Math.max(1, t.x - bx);
    if (q > 0 && q < 1) { const x = lerp(bx, t.x, q), y = lerp(by, t.y, q); LINE(g, bx, by, x, y, 2, '#68e060', 0.45); LINE(g, x - 11, y - sl * 11, x, y, 2, '#d8ffb0', 1); GLOW(g, x, y, 5, '#78e870', 0.7); if (x > mx) ONCE(e, 'cloud', () => BURST(mx, my, 10, ['#78e870', '#a868e8', '#d8ffb0'], 60, 0.5)); }
    const tr = seg(p, imp, 1);
    if (tr > 0) {
      LINE(g, bx, by, t.x, t.y, 1, '#78e870', 0.55 * (1 - tr));
      for (let k = 0; k < 5; k++) ELL(g, t.x + (k - 2) * 5, t.y - 4 + tr * 14, 2, 2, k % 2 ? '#78e870' : '#a868e8', 0.85 * (1 - tr));
      STAR(g, t.x, t.y, 6 + tr * 12, '#d8ffb0', 1 - tr, 4);
    }
    AT(e, p, imp, 'b', () => { SHAKE(0.18); BURST(t.x, t.y, 14, ['#d8ffb0', '#78e870', '#a868e8'], 70, 0.45); });
  });
  def('lianzhu', 2.2, 0.5, 'wu_bow', (g, e, p, imp) => {           // 連珠箭雨：朝天連發五支毒箭、化成翠綠紫毒箭雨落在所有敵人身上
    const c = e.from, list = LIST(e), bx = c.x + 8, by = c.y - 12;
    if (p < 0.4) bow(g, bx, by, 0.5 + 0.5 * Math.sin(e.t * 30), 1 - seg(p, 0.35, 0.4));
    for (let k = 0; k < 5; k++) { const st = 0.04 + k * 0.06, q = seg(p, st, st + 0.15); SAT(e, p, st, 'swing_bow', 'u' + k); if (q > 0 && q < 1) { const y = lerp(by, -10, q), x = bx + 4 + q * 30 + k * 2; LINE(g, x, y + 8, x + 2, y, 1.5, '#d8ffb0', 1); } }
    list.forEach((t, ti) => { for (let j = 0; j < 9; j++) {
      const st = imp - 0.12 + j * 0.03 + ti * 0.02, q = seg(p, st, st + 0.12), x = t.x + (R(e, j + ti * 9) - 0.5) * 34, y = lerp(-6, t.y + 8 - (j % 3) * 4, IN(q));
      if (q >= 1) { ONCE(e, 'r' + ti + '-' + j, () => BURST(x, y, 4, ['#d8ffb0', '#78e870', '#a868e8'], 38, 0.3)); if (p < st + 0.34) { LINE(g, x, y - 5, x - 1, y, 1, '#5a9a48', 1 - seg(p, st + 0.12, st + 0.34)); ELL(g, x, y + 1, 2.5, 1.5, j % 2 ? '#78e870' : '#a868e8', 0.65 * (1 - seg(p, st + 0.12, st + 0.34))); } continue; }
      if (q > 0) { LINE(g, x + 1, y - 8, x, y, 1.5, '#d8ffb0', 1); P(g, x - 1, y, 2, 2, j % 2 ? '#78e870' : '#a868e8', 1); }
    } });
    SAT(e, p, imp - 0.12, 'spell_arrowrain'); SAT(e, p, imp, 'x_thunkmany');
    AT(e, p, imp, 'sh', () => SHAKE(0.2));
  });
  def('yuanmen', 2.4, 0.62, 'wu_bow', (g, e, p, imp) => {          // 轅門射戟：敵後插著一桿畫戟、拉滿強弓、一箭正中戟上小枝、金光炸開
    const t = TG(e), c = e.from, bx = c.x + 8, by = c.y - 14, hx = Math.min(312, t.x + 16), hTop = TOP(t) - 16, ax = hx - 4, ay = hTop + 4;
    const gh = seg(p, 0, 0.2), ha = gh * (p < imp ? 0.8 : 0.8 * (1 - seg(p, imp, imp + 0.2)));
    if (ha > 0) { LIT(g, () => { for (let y = hTop; y < GY; y += 8) GLOW(g, hx, y, 6, '#ff5030', 0.35 * ha); }); halberd(g, hx, (hTop + GY) / 2, -Math.PI / 2, GY - hTop, ha, '#ff8060'); }
    const dr = seg(p, 0.15, 0.45);
    if (p < imp - 0.1) { bow(g, bx, by, dr, 1, '#c03020'); LIT(g, () => GLOW(g, bx, by, 6 + dr * 12, '#ff4020', 0.5 * dr)); if (dr >= 1 && Math.random() < 0.6) SPK(bx + U.rand(-8, 8), by + U.rand(-10, 10), 0, -20, 0, 0.4, '#ffb060'); }
    SAT(e, p, 0.15, 'x_bowdraw'); SAT(e, p, imp - 0.12, 'swing_bow'); SAT(e, p, imp - 0.1, 'x_whistle'); SAT(e, p, imp, 'x_goldboom');
    const q = seg(p, imp - 0.12, imp);
    if (q > 0 && q < 1) { const x = lerp(bx, ax, q), y = lerp(by, ay, q), q2 = Math.max(0, q - 0.25); LIT(g, () => { LINE(g, bx, by, x, y, 1, '#ffd0a0', 0.4); BEAM(g, lerp(bx, ax, q2), lerp(by, ay, q2), x, y, 3, '#ff8030', 1); }); }
    const r = seg(p, imp, 1);
    if (r > 0) {
      LIT(g, () => GLOW(g, ax, ay, 30 * (1 - r) + 3, '#ffd060', 0.8 * (1 - r)));
      STAR(g, ax, ay, 10 + r * 30, '#fff4c0', 1 - r, 8); RING(g, ax, ay, 6 + r * 44, 3 * (1 - r) + 0.5, '#ffd060', 1 - r);
      for (let k = 0; k < 10; k++) { const an = k * 0.628, d = 8 + r * 30; P(g, ax + Math.cos(an) * d, ay + Math.sin(an) * d, 2, 2, '#ffe080', 1 - r); }
      if (r < 0.7) LINE(g, ax - 12, ay + 3, ax, ay, 1.5, '#ffd0a0', 1 - r / 0.7);
    }
    AT(e, p, imp, 'b', () => { SHAKE(0.4); BURST(ax, ay, 24, ['#ffd060', '#ffffff', '#ff8030'], 100, 0.7); BURST(t.x, t.y, 12, ['#ffd060', '#ffffff'], 70, 0.5); });
    return { flash: r > 0 && r < 0.05 ? 0.35 : 0 };
  });
  def('feidao', 1.1, 0.35, 'wu_blade', (g, e, p, imp) => {         // 飛刀：手腕一抖連發三把、旋轉著釘進去
    const t = TG(e), c = e.from;
    for (let k = 0; k < 3; k++) {
      const st = 0.12 + k * 0.08, hit = imp + k * 0.1, q = seg(p, st, hit), ty = t.y - 8 + k * 8, fa = 1 - seg(p, 0.8, 0.9);
      SAT(e, p, st, 'swing_dart', 'd' + k); SAT(e, p, hit, 'x_thunk', 't' + k);
      if (q > 0 && q < 1) { const x = lerp(c.x + 8, t.x - 4, q), y = lerp(c.y - 12, ty, q) - Math.sin(q * Math.PI) * 6; g.save(); g.translate(x, y); g.rotate(e.t * 40 + k); g.globalAlpha = 1; g.fillStyle = '#e8eef8'; g.fillRect(-5, -1, 7, 2); g.fillStyle = '#5a3a20'; g.fillRect(2, -1, 3, 2); g.restore(); LINE(g, x - 8, y, x - 2, y, 1, '#ffffff', 0.4); }
      if (q >= 1 && fa > 0) { P(g, t.x - 10, ty - 1, 7, 2, '#e8eef8', fa); P(g, t.x - 12, ty - 1, 3, 2, '#5a3a20', fa); }
      AT(e, p, hit, 'h' + k, () => { BURST(t.x - 6, ty, 6, ['#ffffff', '#e0e8ff'], 50, 0.3); SHAKE(0.08); });
    }
  });
  def('yucha', 1.3, 0.45, 'wu_water', (g, e, p, imp) => {          // 漁叉：甩出帶繩的漁叉、刺中濺起水花、繩子一扯收回
    const t = TG(e), c = e.from, sx = c.x + 8, sy = c.y - 14, q = seg(p, 0.12, imp), back = seg(p, 0.68, 0.92);
    let hx = t.x - 4, hy = t.y;
    if (q < 1) { hx = lerp(sx, t.x - 4, q); hy = lerp(sy, t.y, q) - Math.sin(q * Math.PI) * 12; }
    else if (back > 0) { hx = lerp(t.x - 4, sx, IN(back)); hy = lerp(t.y, sy, back); }
    if (p >= 0.12 && back < 1) {
      g.globalAlpha = 1; g.strokeStyle = '#c8b080'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + hx) / 2, (sy + hy) / 2 + (q < 1 ? 6 : back > 0 ? 2 : p > 0.55 ? 0 : 4), hx, hy); g.stroke();
      const an = Math.atan2(hy - sy, hx - sx); g.save(); g.translate(hx, hy); g.rotate(back > 0 ? an + Math.PI : an); g.fillStyle = '#7a5a3a'; g.fillRect(-16, -1, 14, 2); g.fillStyle = '#d8e0e8'; g.fillRect(-2, -3, 2, 6); g.fillRect(0, -3, 4, 1); g.fillRect(0, -0.5, 5, 1); g.fillRect(0, 2, 4, 1); g.restore();
    }
    SAT(e, p, 0.12, 'x_throw'); SAT(e, p, imp, 'x_splash'); SAT(e, p, 0.68, 'x_reel');
    AT(e, p, imp, 'b', () => { SHAKE(0.2); for (let i = 0; i < 16; i++) SPK(t.x, t.y, U.rand(-60, 60), U.rand(-120, -30), 280, U.rand(0.5, 0.9), i % 3 ? '#a0d8ff' : '#ffffff', i % 4 ? 1 : 2); });
    const r = seg(p, imp, 0.8);
    if (r > 0 && r < 1) { RING(g, t.x, t.y, 4 + r * 20, 1.5, '#a0d8ff', 1 - r, 0.6); RING(g, t.x, GY, 6 + r * 26, 1, '#a0d8ff', 1 - r, 0.3); }
    AT(e, p, 0.7, 'tug', () => SHAKE(0.12));
  });
  def('fanjiang', 2.4, 0.55, 'wu_water', (g, e, p, imp) => {       // 翻江倒海：一拳砸進地裡、身後掀起巨浪、浪頭蓋過所有敵人
    const c = e.from, list = LIST(e), a = 1 - seg(p, 0.88, 1);
    if (p < 0.2) GLOW(g, c.x + 6, c.y, 8 + p * 40, '#60a0ff', 0.5);
    SAT(e, p, 0.15, 'x_quake'); SAT(e, p, 0.22, 'x_tide'); SAT(e, p, imp, 'x_splash');
    AT(e, p, 0.15, 'pound', () => { SHAKE(0.3); for (let i = 0; i < 12; i++) SPK(c.x + 8 + U.rand(-6, 6), GY - 2, U.rand(-40, 40), U.rand(-120, -40), 300, 0.7, i % 2 ? '#a0d8ff' : '#ffffff', 2); });
    const w = seg(p, 0.2, 0.75), H = 70 * Math.sin(Math.min(1, w * 1.3) * Math.PI * 0.5) * (1 - seg(w, 0.85, 1) * 0.6), front = lerp(c.x - 20, 360, IN(w) * 0.4 + w * 0.6);
    if (w > 0 && w < 1) {
      FX.surf(g, { q: 0.06 + w * 0.62, x: front - 62, H: 56, dir: 1, gy: GY + 3, L: 70, c: ['#2a70c0', '#2a70c0', '#8ad0f8'], a: 0.6 * a, t: e.t, s: 7, brk: [0.9, 1, 1.2] });
      FX.surf(g, { q: 0.06 + w * 0.86, x: front - 6, H: 86, dir: 1, gy: GY + 3, L: 96, c: ['#2a70c0', '#4a98e0', '#e8f8ff'], a, t: e.t, brk: [0.14, 0.5, 0.8] });
      if (Math.random() < 0.7) SPK(front + U.rand(-4, 8), GY - H, U.rand(-20, 60), U.rand(-60, -10), 200, 0.6, '#e0f4ff', 1);
    }
    list.forEach((t, i) => { if (w > 0 && front >= t.x) ONCE(e, 'h' + i, () => { SHAKE(0.25); BURST(t.x, t.y, 16, ['#ffffff', '#a0d8ff', '#4090e0'], 90, 0.6, 120); }); });
    if (p > 0.72) for (let i = 0; i < 14; i++) { const u = seg(p, 0.72 + R(e, i) * 0.1, 1); if (u <= 0 || u >= 1) continue; ELL(g, 150 + R(e, i + 30) * 170, lerp(GY - 50 - R(e, i + 60) * 30, GY, IN(u)), 1.5, 2, '#c0e8ff', 1 - u); }
  });
  def('pomo', 2.2, 0.45, 'wu_ink', (g, e, p, imp) => {             // 紅麴潑墨：大筆一揮、紅麴墨汁潑成弧線灑向所有敵人、紅霧
    const c = e.from, list = LIST(e), sw = seg(p, 0.05, 0.28);
    if (sw > 0 && sw < 1) { const an = lerp(-2.4, 0.4, OUT(sw)), bx = c.x + 4 + Math.cos(an) * 16, by = c.y - 14 + Math.sin(an) * 16; ARC(g, c.x + 4, c.y - 14, 16, -2.4, an, 4, '#c01818', 0.6); LINE(g, c.x + 4, c.y - 14, bx, by, 2, '#6a3a1a', 1); P(g, bx - 2, by - 2, 4, 4, '#c01818', 1); }
    SAT(e, p, 0.05, 'x_brushswing'); SAT(e, p, 0.25, 'x_inkfly'); SAT(e, p, imp, 'x_splat');
    list.forEach((t, ti) => { for (let j = 0; j < 6; j++) {
      const st = 0.25 + j * 0.02 + ti * 0.03, q = seg(p, st, imp + j * 0.02 + ti * 0.03);
      const x = lerp(c.x + 14, t.x + (R(e, j + ti * 6) - 0.5) * 22, q), y = lerp(c.y - 20, t.y + (R(e, j + ti * 6 + 50) - 0.5) * 24, q) - Math.sin(q * Math.PI) * (30 + j * 4);
      if (q > 0 && q < 1) { ELL(g, x, y, 3 - j * 0.2, 2.5, '#c01818', 1); P(g, x - 1, y - 1, 1, 1, '#ff6060', 1); }
      if (q >= 1) { ONCE(e, 's' + ti + '-' + j, () => BURST(x, y, 4, ['#c01818', '#ff4040'], 40, 0.4, 120)); const sa = 1 - seg(p, 0.7, 0.95); ELL(g, x, y, 4 + j % 3, 3, '#a01010', 0.8 * sa); P(g, x + 3, y + 2, 2, 2, '#a01010', 0.8 * sa); P(g, x - 4, y + 1, 1, 3, '#a01010', 0.7 * sa); }
    } });
    AT(e, p, imp, 'sh', () => SHAKE(0.25));
    const mist = seg(p, imp, 1);
    if (mist > 0) list.forEach(t => { for (let k = 0; k < 4; k++) ELL(g, t.x + (k - 1.5) * 10 + mist * 6, t.y - mist * 14 + (k % 2) * 6, 8 + mist * 6, 5 + mist * 3, '#c02020', 0.22 * (1 - mist)); });
  });
  def('liusha', 1.8, 0.5, 'wu_sand', (g, e, p, imp) => {           // 流沙：沙漏懸在敵人頭上翻轉、沙子傾瀉、腳下化成流沙漩渦把敵人陷住
    const t = TG(e), top = TOP(t), hx = t.x, hy = top - 18, a = 1 - seg(p, 0.85, 1), W = (t.h || 40);
    const o = seg(p, 0, 0.15), flip = seg(p, 0.15, 0.3), u = seg(p, 0.3, 0.8);
    if (p < 0.85) { if (flip < 1) hourglass(g, hx, hy, Math.PI * OUT(flip), 1, Math.min(1, o * 2)); else hourglass(g, hx, hy, 0, u, 1 - seg(p, 0.8, 0.85)); }
    if (u > 0 && u < 1) for (let y = hy + 10; y < GY - 2; y += 2) P(g, hx + Math.sin(y + e.t * 30) * 0.5, y, 1, 2, '#e8c070', 0.9);
    SAT(e, p, 0.12, 'x_tickback'); SAT(e, p, 0.3, 'x_sand'); SAT(e, p, imp, 'x_sink');
    const v = seg(p, 0.35, imp + 0.1);
    if (v > 0) {
      for (let k = 0; k < 4; k++) RING(g, t.x, GY, (8 + k * 7) * v, 1.5, k % 2 ? '#c8a050' : '#e8c070', a * 0.9, 0.28);
      for (let i = 0; i < 12; i++) { const an = e.t * (4 - i * 0.15) + i * 0.52, rr = (6 + (i % 4) * 7) * v; P(g, t.x + Math.cos(an) * rr, GY + Math.sin(an) * rr * 0.28, 2, 1, '#f0d890', a); }
    }
    const s = seg(p, imp, 0.85);
    if (s > 0) { const h = W * 0.45 * OUT(s); DOME(g, t.x, W * 0.38, h, '#c8a050', 0.85 * a); DOME(g, t.x, W * 0.3, h * 0.8, '#e0c070', 0.6 * a); }
    AT(e, p, imp, 'b', () => { SHAKE(0.2); BURST(t.x, GY - 6, 14, ['#e8c070', '#c8a050', '#fff0c0'], 60, 0.6, 100); });
  });

  // ============================================================
  //  少掌櫃的招式
  // ============================================================
  def('tieguo', 1.4, 0.3, 'wu_cook', (g, e, p, imp) => {           // 鐵鍋護身：舉起厚實巨鐵鍋擋在大家前面、金鐵交鳴爆出雙層暖金護體罡氣罩
    const c = e.from, xs = XS(e), lo = Math.min(...xs), fx = Math.max(...xs) + 16, a = 1 - seg(p, 0.85, 1), up = OUT(seg(p, 0, imp));
    const wy = lerp(c.y - 6, c.y - 18, up), wx = lerp(c.x + 6, fx, up);
    // 加大厚實黑鐵鍋＋亮銀鍋緣反光
    ELL(g, wx, wy, 9, 20, '#22222a', a); ELL(g, wx - 1, wy, 6.5, 17, '#4a4a58', a);
    ELL(g, wx - 2, wy - 2, 3.5, 12, '#78788a', 0.6 * a);
    P(g, wx - 15, wy - 2, 8, 3, '#7a4420', a);
    P(g, wx + 1, wy - 16 + ((e.t * 1.5) % 1) * 30, 2, 4, '#ffffff', 0.85 * a);
    // v201：鍋緣的亮邊、上下兩隻鍋耳、鍋底一圈圈的打痕
    Fx201.arc(g, wx, wy, 9, 20, -1.45, 1.45, 2, '#8a8a9c', a, null); Fx201.arc(g, wx, wy, 9, 20, -1.1, 0.5, 1, '#e0e0ec', a, null);
    RING(g, wx - 2, wy, 5, 1, '#33333e', 0.8 * a, 2.6);
    for (const s of [-1, 1]) { P(g, wx - 2, wy + s * 22 - 1, 5, 3, '#22222a', a); P(g, wx - 1, wy + s * 22, 3, 1, '#9a9aac', a); }
    SAT(e, p, imp, 'x_wokclang');
    AT(e, p, imp, 'b', () => { SHAKE(0.28); BURST(wx + 2, wy, 18, ['#ffffff', '#ffe078', '#ffa040'], 78, 0.45); });
    const r = seg(p, imp, 1);
    if (r > 0) {
      const ra = 1 - r;
      LIT(g, () => {
        RING(g, wx + 2, wy, 12 + r * 30, 3 * ra + 0.6, '#ffe080', ra, 1.5);
        RING(g, wx + 2, wy, 8 + r * 20, 1.5 * ra + 0.4, '#ffffff', ra, 1.5);
        if (r < 0.5) for (let k = 0; k < 9; k++) { const an = -1.5 + k * 0.375, d0 = 12 + r * 40, d1 = d0 + (k % 2 ? 7 : 13) * (1 - r * 1.6); LINE(g, wx + 2 + Math.cos(an) * d0, wy + Math.sin(an) * d0 * 1.4, wx + 2 + Math.cos(an) * d1, wy + Math.sin(an) * d1 * 1.4, k % 2 ? 1 : 2, k % 2 ? '#ffe080' : '#ffffff', 1 - r * 2); }
        DOME(g, (lo + fx) / 2, (fx - lo) / 2 + 16, 40, '#ffa848', 0.26 * a);
        e.party.forEach(m => {
          GLOW(g, m.x, m.y - 4, 14 * ra + 3, '#ffb850', 0.55);
          RING(g, m.x, GY, 5 + r * 20, 1.8 * ra + 0.4, '#ffe088', ra, 0.25);
        });
      });
    }
    return { flash: r > 0 && r < 0.06 ? 0.2 : 0 };
  });
  def('kaishan', 1.55, 0.5, 'wu_heavy', (g, e, p, imp) => {         // 開山錘：掄錘躍起金芒破空、從天重砸裂地破甲、高聳石筍破土
    const t = TG(e), c = e.from, top = TOP(t), q = seg(p, 0.08, imp);
    const at = (qq) => [lerp(c.x + 6, t.x - 6, qq), lerp(c.y - 10, top - 4, qq) - Math.sin(qq * Math.PI) * 56];
    if (q < 1) {
      const [x, y] = at(q);
      if (q > 0) LIT(g, () => {
        for (let k = 1; k <= 5; k++) { const [gx, gy] = at(Math.max(0, q - k * 0.035)); GLOW(g, gx, gy, 7, '#ffb840', 0.38 * (1 - k * 0.14)); }
      });
      hammerSpr(g, x, y, lerp(-1.6, 1.4, q) + q * 6.28, 16, 1);
    } else if (p < 0.72) hammerSpr(g, t.x - 6, top - 4, 1.4, 16, 1 - seg(p, 0.62, 0.72));
    SAT(e, p, 0.08, 'swing_heavy'); SAT(e, p, imp, 'x_anvil'); SAT(e, p, imp + 0.02, 'x_quake');
    const r = seg(p, imp, 1);
    if (r > 0) {
      const ra = 1 - r;
      LIT(g, () => {
        RING(g, t.x, GY, 10 + r * 72, 3.8 * ra + 0.5, '#ffd070', ra, 0.25);
        RING(g, t.x, GY, 6 + r * 48, 2 * ra + 0.4, '#ffffff', ra, 0.25);
        STAR(g, t.x, top, 14 + r * 30, '#fff0c0', Math.max(0, 1 - r * 1.3), 8);
        // 地面金光裂縫
        for (let i = -2; i <= 2; i++) LINE(g, t.x, GY, t.x + i * 16 * OUT(Math.min(1, r * 2)), GY - 2 + Math.abs(i) * 2, 1.8 * ra + 0.5, '#ffb848', ra);
      });
      // 高聳破土石筍（最高 32px）
      for (let k = -3; k <= 3; k++) {
        if (!k) continue;
        const hh = 32 * Math.sin(Math.min(1, r * 3.2) * Math.PI * 0.5) * (1 - seg(r, 0.6, 1)) * (1 - Math.abs(k) * 0.16);
        const x = t.x + k * 9;
        g.globalAlpha = 1; g.fillStyle = k % 2 ? '#5a4a3c' : '#82705e';
        g.beginPath(); g.moveTo(x - 5, GY); g.lineTo(x, GY - hh); g.lineTo(x + 5, GY); g.fill();
        g.fillStyle = '#d8c098'; g.fillRect(Math.round(x - 1), Math.round(GY - hh), 2, Math.max(2, Math.round(hh * 0.35)));
      }
    }
    AT(e, p, imp, 'b', () => { SHAKE(0.55); BURST(t.x, top, 20, ['#ffffff', '#ffd060', '#ff8830'], 95, 0.52); for (let i = 0; i < 18; i++) SPK(t.x + U.rand(-26, 26), GY - 2, U.rand(-48, 48), U.rand(-155, -65), 320, U.rand(0.6, 1), i % 2 ? '#9a7848' : '#ffd070', 2); });
    return { flash: r > 0 && r < 0.06 ? 0.34 : 0 };
  });
  def('zongheng', 2.0, 0.32, 'wu_qi', (g, e, p, imp) => {          // 劍氣縱橫（升級）：暗幕聚劍意 → 八道橫豎斜掠高速交錯劍氣網 → 壓軸劍意爆裂震盪！
    const c = e.from, list = LIST(e), m = MID(e), x0 = Math.min(...list.map(t => t.x)) - 34, x1 = Math.max(...list.map(t => t.x)) + 34;
    DARK(g, 0.36 * seg(p, 0.04, 0.22) * (1 - seg(p, 0.82, 1)));
    // 蓄劍起勢：青白劍氣光環收束於劍鋒
    if (p < 0.28) {
      const u = seg(p, 0, 0.26);
      LIT(g, () => {
        GLOW(g, c.x + 10, c.y - 12, 8 + u * 24, '#80e0ff', 0.75);
        RING(g, c.x + 10, c.y - 12, Math.max(3, (1 - u) * 28), 1.8, '#c0f4ff', u);
        LINE(g, c.x + 4, c.y - 6, c.x + 22, c.y - 24, 2.4, '#e8faff', 1);
      });
    }
    SAT(e, p, 0, 'x_hum'); SAT(e, p, 0.8, 'x_slashBig');
    // 八道縱橫交錯劍氣（橫、斜掠、豎劈加速連斬，不再只是呆板方格）
    const cuts = [
      [0.24, 'h', -18], [0.31, 'd1', -8], [0.38, 'v', 0], [0.45, 'd2', 6],
      [0.52, 'h', 8], [0.58, 'v', -1], [0.64, 'd1', 10], [0.70, 'v', 1],
    ];
    cuts.forEach(([st, mode, off], k) => {
      const q = seg(p, st, st + 0.2);
      SAT(e, p, st, 'x_slash', 's' + k);
      AT(e, p, st + 0.04, 'h' + k, () => {
        list.forEach(t => BURST(t.x + (mode === 'v' ? off * 10 : 0), t.y + (mode === 'h' ? off : 0), 7, ['#ffffff', '#80e0ff', '#40a8ff'], 62, 0.35));
        SHAKE(0.14);
      });
      if (q <= 0 || q >= 1) return;
      const al = 1 - seg(q, 0.42, 1), gr = OUT(Math.min(1, q * 2.8)), w = 6.5 * (1 - q) + 1.5;
      LIT(g, () => {
        if (mode === 'h') {
          BEAM(g, x0, m.y + off, lerp(x0, x1, gr), m.y + off, w, '#48c8ff', al);
        } else if (mode === 'v') {
          list.forEach(t => { const x = t.x + off * 11, ya = TOP(t) - 22; BEAM(g, x, ya, x, lerp(ya, GY, gr), w, '#48c8ff', al); });
        } else if (mode === 'd1') {
          const sx = x0, sy = m.y - 36 + off, ex = x1, ey = m.y + 30 + off;
          BEAM(g, sx, sy, lerp(sx, ex, gr), lerp(sy, ey, gr), w, '#70e0ff', al);
        } else {
          const sx = x1, sy = m.y - 36 + off, ex = x0, ey = m.y + 30 + off;
          BEAM(g, sx, sy, lerp(sx, ex, gr), lerp(sy, ey, gr), w, '#70e0ff', al);
        }
      });
    });
    // 壓軸劍意爆裂：所有交錯劍痕同時亮起爆開＋十字空間大斬＋地面震波
    const f = seg(p, 0.8, 1);
    if (f > 0) {
      const fa = 1 - f;
      LIT(g, () => {
        list.forEach(t => {
          BEAM(g, t.x - 36 * fa, t.y, t.x + 36 * fa, t.y, 7 * fa + 1, '#a0e8ff', fa);
          BEAM(g, t.x, TOP(t) - 20, t.x, GY, 7 * fa + 1, '#a0e8ff', fa);
          STAR(g, t.x, t.y, 12 + f * 28, '#ffffff', fa, 4);
          RING(g, t.x, GY, 8 + f * 48, 2.8 * fa + 0.5, '#80e0ff', fa, 0.24);
        });
      });
    }
    AT(e, p, 0.8, 'fin', () => { SHAKE(0.45); list.forEach(t => BURST(t.x, t.y, 20, ['#ffffff', '#80e0ff', '#40a0ff'], 95, 0.58)); });
    return { flash: f > 0 && f < 0.08 ? 0.38 : 0 };
  });
  def('baochao', 1.6, 0.5, 'wu_cook', (g, e, p, imp) => {          // 猛火快炒：鐵鍋翻騰爆火、菜料翻飛、一條張口烈焰火龍咆哮撲向敵人並炸開沖天火柱
    const t = TG(e), c = e.from, wx = c.x + 12, wy = c.y - 18, toss = Math.sin(seg(p, 0.05, 0.3) * Math.PI * 2) * 0.55, wa = 1 - seg(p, 0.72, 0.84);
    const FIRE = ['#e02808', '#ff8820', '#fff4a8'];
    if (wa > 0) {
      g.save(); g.translate(wx, wy); g.rotate(toss); g.globalAlpha = wa;
      g.fillStyle = '#262630'; g.beginPath(); g.ellipse(0, 0, 12, 5, 0, 0, Math.PI); g.fill();
      g.fillStyle = '#7a4220'; g.fillRect(-20, -1, 9, 2.5);
      g.restore();
      LIT(g, () => flame(g, wx, wy - 2, 12 + seg(p, 0.08, 0.38) * 16, 8, FIRE, e.t, wa));
    }
    for (let i = 0; i < 8; i++) { const u = seg(p, 0.06 + i * 0.02, 0.36 + i * 0.02); if (u > 0 && u < 1) P(g, wx - 7 + i * 2.2 + u * 6, wy - Math.sin(u * Math.PI) * 28, 2, 2, ['#60d040', '#ff6030', '#ffe070'][i % 3], 1); }
    SAT(e, p, 0.05, 'spell_wok'); SAT(e, p, 0.28, 'spell_fire'); SAT(e, p, imp, 'x_boomfire');
    // 蜿蜒烈焰火龍撲向敵人（有明顯火龍身軀與張口龍頭）
    const q = seg(p, 0.26, imp), out = seg(p, imp, 0.82);
    if (q > 0 && out < 1) LIT(g, () => {
      const da = 1 - out;
      for (let k = 0; k < 18; k++) {
        const u = k / 18; if (u > q) break;
        const lx = lerp(wx + 8, t.x, u), ly = lerp(wy, t.y, u) + Math.sin(u * 11 - e.t * 22) * 6;
        const rad = 4 + u * 7;
        ELL(g, lx, ly, rad, rad * 0.85, u > 0.7 ? '#ff5818' : '#ff9828', 0.55 * da);
        ELL(g, lx, ly, rad * 0.45, rad * 0.4, '#fff4a8', 0.85 * da);
      }
      // 龍首＋龍鬚
      const hx = lerp(wx + 8, t.x, q), hy = lerp(wy, t.y, q) + Math.sin(q * 11 - e.t * 22) * 6;
      ELL(g, hx + 2, hy, 11, 8, '#ff6818', 0.85 * da);
      ELL(g, hx + 4, hy - 1, 6, 4.5, '#fff4a8', da);
      LINE(g, hx + 2, hy - 5, hx - 8, hy - 12, 1.5, '#ffe070', da);
      LINE(g, hx + 2, hy + 5, hx - 8, hy + 11, 1.5, '#ffe070', da);
    });
    const r = seg(p, imp, 1);
    if (r > 0) {
      const ra = 1 - r;
      LIT(g, () => {
        flame(g, t.x, GY, 54 * ra + 6, 14, FIRE, e.t, 1 - seg(r, 0.6, 1));
        GLOW(g, t.x, t.y, 32 * ra + 4, '#ff7820', 0.8 * ra);
        RING(g, t.x, GY, 8 + r * 44, 2.8 * ra + 0.5, '#ffb840', ra, 0.25);
      });
    }
    AT(e, p, imp, 'b', () => { SHAKE(0.36); BURST(t.x, t.y, 26, ['#ff4010', '#ffb030', '#fff4a0', '#ffffff'], 100, 0.65); });
    return { flash: r > 0 && r < 0.06 ? 0.28 : 0 };
  });

  // ============================================================
  //  音效（Sfx.lib）：wu_＝前搖起手音，x_＝特效裡各個瞬間
  // ============================================================
  const addSounds = () => {
    const L = Sfx.lib, nz = Sfx.nz, tone = Sfx.tone, clang = Sfx.clang, modal = Sfx.modal, whoosh = Sfx.whoosh, thump = Sfx.thump, bubble = Sfx.bubble, notes = Sfx.notes;
    const I = () => Synth.inst, hz = (m) => Synth.hz(m);
    const rnd = (a, b) => a + Math.random() * (b - a);
    // —— 起手 ——
    L.wu_blade = (t, d) => { whoosh(d, t, 0.28, 700, 3200, 0.13, 2); nz(d, t + 0.18, 0.04, { f0: 4400, q: 4, v: 0.1, a: 0.002, kind: 'white' }); clang(d, t + 0.22, 2600, 0.32, 0.05, 0.42, [1, 1.5, 2.76]); };          // 拔刀出鞘
    L.wu_qi = (t, d) => { tone(d, t, 0.5, { type: 'hollow', f0: 220, f1: 880, v: 0.095, wet: 0.52, a: 0.3 }); nz(d, t, 0.5, { type: 'highpass', f0: 3000, f1: 6800, v: 0.06, a: 0.3, kind: 'pink' }); };   // 劍氣嗡鳴
    L.wu_fist = (t, d) => { nz(d, t, 0.3, { type: 'lowpass', f0: 280, f1: 860, v: 0.22, a: 0.2, kind: 'pink' }); thump(d, t + 0.25, 92, 48, 0.13, 0.26); };   // 運勁
    L.wu_heavy = (t, d) => { whoosh(d, t, 0.4, 120, 480, 0.25, 0.8); nz(d, t, 0.38, { type: 'lowpass', f0: 260, v: 0.22, a: 0.15, kind: 'brown' }); thump(d, t + 0.05, 72, 38, 0.3, 0.22); };
    L.wu_cook = (t, d) => { clang(d, t, 560, 0.26, 0.08, 0.22, [1, 2.3, 3.7]); nz(d, t + 0.05, 0.42, { type: 'highpass', f0: 3200, v: 0.12, a: 0.04, kind: 'crackle' }); };   // 鍋鏟一敲＋油鍋滋滋
    L.wu_heal = (t, d) => notes(d, t, 'bell', U.pick([[74, 79, 83], [72, 76, 79], [76, 79, 84]]), 0.09, 0.5);
    L.wu_water = (t, d) => { nz(d, t, 0.5, { type: 'lowpass', f0: 380, f1: 1450, v: 0.18, a: 0.24, kind: 'pink' }); for (let i = 0; i < 4; i++) bubble(d, t + 0.08 + i * 0.09, rnd(360, 780), 0.07); };
    L.wu_clock = (t, d) => { for (let i = 0; i < 4; i++) modal(d, t + i * 0.09, [[i % 2 ? 1820 : 1280, 20, 1.1], [i % 2 ? 3900 : 2850, 16, 0.7]], 0.42, 0.24, 0.0035); };
    L.wu_sand = (t, d) => { nz(d, t, 0.5, { type: 'highpass', f0: 2400, f1: 5200, v: 0.24, a: 0.16, kind: 'grain', rate: 0.8 }); nz(d, t, 0.5, { f0: 3200, q: 1.0, v: 0.14, a: 0.18, kind: 'pink' }); };
    L.wu_bell = (t, d) => clang(d, t, 520, 0.65, 0.075, 0.52, [1, 2.0, 2.76, 4.1]);
    L.wu_music = (t, d) => notes(d, t, 'pipa', U.pick([[67, 71, 74], [62, 67, 71], [69, 74, 76]]), 0.07, 0.6);
    L.wu_steam = (t, d) => { for (let i = 0; i < 3; i++) modal(d, t + i * 0.1, [[950 + i * 140, 20, 1], [2600 + i * 220, 18, 0.7]], 0.24, 0.12, 0.003); nz(d, t + 0.1, 0.4, { type: 'highpass', f0: 3600, v: 0.14, a: 0.08, kind: 'white' }); };
    L.wu_ink = (t, d) => { nz(d, t, 0.26, { f0: 1700, q: 1.8, v: 0.22, a: 0.05, kind: 'pink' }); tone(d, t + 0.1, 0.4, { type: 'hollow', f0: 660, f1: 990, v: 0.1, wet: 0.52 }); };
    L.wu_vine = (t, d) => { for (let i = 0; i < 3; i++) modal(d, t + i * 0.07, [[420 + i * 180, 10, 1.1], [1150 + i * 220, 12, 0.7]], 0.28, 0.14, 0.006); nz(d, t, 0.4, { type: 'bandpass', f0: 3000, q: 0.9, v: 0.22, a: 0.14, kind: 'grain' }); };
    L.wu_fire = (t, d) => { nz(d, t, 0.45, { f0: 380, f1: 1600, q: 0.8, v: 0.22, a: 0.26, kind: 'brown', jit: [140, 0.5] }); nz(d, t + 0.08, 0.36, { type: 'highpass', f0: 2600, v: 0.18, a: 0.08, kind: 'crackle' }); };
    L.wu_thunder = (t, d) => { nz(d, t, 0.5, { type: 'lowpass', f0: 180, f1: 580, v: 0.26, a: 0.28, wet: 0.35, kind: 'brown' }); nz(d, t + 0.08, 0.38, { type: 'highpass', f0: 3200, v: 0.2, a: 0.04, kind: 'crackle' }); };
    L.wu_star = (t, d) => U.pick([[91, 95, 98], [88, 91, 95], [93, 96, 91]]).forEach((m, i) => clang(d, t + i * 0.08 * Sfx.rnd.j(0.1), hz(m), 0.52, 0.045, 0.62, [1, 2.0, 3.01]));
    L.wu_bow = (t, d) => { for (let i = 0; i < 5; i++) modal(d, t + i * 0.075, [[320 + i * 35, 14, 1.1], [860 + i * 65, 14, 0.8]], 0.3, 0.12, 0.006); nz(d, t, 0.38, { f0: 950, f1: 1550, q: 2.5, v: 0.14, a: 0.26, kind: 'pink' }); };   // 弓臂木頭嘎吱拉滿
    L.wu_mirror = (t, d) => clang(d, t, 1320, 0.62, 0.06, 0.62, [1, 1.5, 2.75]);
    // —— 回復、樂曲 ——
    L.x_campfire = (t, d) => { nz(d, t, 0.64, { type: 'lowpass', f0: 520, f1: 1100, v: 0.2, a: 0.18, kind: 'brown', jit: [120, 0.45] }); nz(d, t + 0.04, 0.6, { type: 'highpass', f0: 2500, v: 0.22, a: 0.05, kind: 'crackle' }); };   // 真實柴火劈啪
    L.x_heal_warm = (t, d) => { notes(d, t, 'zheng', U.pick([[67, 72, 76, 79], [64, 67, 72, 76], [67, 69, 72, 76]]), 0.08, 0.7); tone(d, t, 0.8, { type: 'hollow', f0: hz(60), v: 0.05, wet: 0.52, a: 0.2 }); };
    L.x_herbdrop = (t, d) => { for (let i = 0; i < 5; i++) { bubble(d, t + i * 0.065, rnd(480, 920), 0.08, 0.25); modal(d, t + i * 0.065, [[1400 + i * 180, 12, 0.7]], 0.1, 0.15, 0.004); } };
    L.x_bubble = (t, d) => { for (let i = 0; i < 8; i++) bubble(d, t + i * 0.055 + Math.random() * 0.02, rnd(280, 960), rnd(0.07, 0.13), 0.2); };
    L.x_heal_herb = (t, d) => { notes(d, t, 'zheng', U.pick([[69, 72, 76, 81], [64, 69, 72, 76], [69, 74, 76, 81]]), 0.08, 0.7); nz(d, t, 0.5, { type: 'highpass', f0: 4600, v: 0.05, a: 0.2, kind: 'grain' }); };
    L.x_needles = (t, d) => { for (let i = 0; i < 3; i++) { whoosh(d, t + i * 0.04, 0.08, 4000, 8200, 0.1, 4); clang(d, t + 0.06 + i * 0.04, 3800 + i * 300, 0.14, 0.04, 0.35); } };
    L.x_heal_chime = (t, d) => notes(d, t, 'bell', U.pick([[72, 76, 79, 84], [69, 74, 76, 81], [67, 72, 76, 79]]), 0.07, 0.6);
    L.x_pour = (t, d) => { nz(d, t, 0.54, { f0: 1350, f1: 680, q: 1.8, v: 0.16, a: 0.04, kind: 'pink', jit: [220, 0.7] }); for (let i = 0; i < 7; i++) bubble(d, t + 0.04 + i * 0.065, rnd(340, 860), 0.07, 0.18); };
    L.x_tide = (t, d) => { nz(d, t, 0.9, { type: 'lowpass', f0: 280, f1: 1550, v: 0.22, a: 0.35, sw: 0.5, wet: 0.32, kind: 'brown' }); nz(d, t + 0.25, 0.6, { type: 'bandpass', f0: 1400, q: 1.0, v: 0.14, a: 0.15, kind: 'pink' }); notes(d, t + 0.1, 'zheng', U.pick([[74, 76, 79, 81], [69, 72, 74, 76], [72, 74, 76, 81]]), 0.12, 0.5); };
    L.x_syrup = (t, d) => { for (let i = 0; i < 4; i++) bubble(d, t + i * 0.1, 460 - i * 45, 0.11, 0.28); nz(d, t, 0.42, { f0: 780, q: 2.2, v: 0.09, a: 0.06, kind: 'pink' }); };
    L.x_lotus = (t, d) => { const k = U.pick([[74, 81], [72, 79], [76, 83]]); I().bell(t, k[0], 1.2, 0.5, d); I().bell(t + 0.15 * Sfx.rnd.j(0.2), k[1], 1, 0.35, d); tone(d, t, 1, { type: 'hollow', f0: hz(55), v: 0.05, wet: 0.6, a: 0.3 }); };
    L.x_tickback = (t, d) => { for (let i = 0; i < 6; i++) modal(d, t + i * 0.05, [[i % 2 ? 1900 : 1380, 22, 1], [3600, 18, 0.55]], 0.22 + i * 0.02, 0.2, 0.003); };
    L.x_rewind = (t, d) => { tone(d, t, 0.6, { type: 'hollow', f0: 1180, f1: 310, v: 0.07, wet: 0.52 }); nz(d, t, 0.6, { f0: 3800, f1: 900, q: 2, v: 0.08, a: 0.28, kind: 'pink' }); };
    L.x_goldbell = (t, d) => { clang(d, t, 330, 1.5, 0.18, 0.58, [1, 2.0, 2.4, 3.9, 5.1]); thump(d, t, 90, 48, 0.3, 0.32); };
    L.x_thud = (t, d) => { thump(d, t, 110, 38, 0.32, 0.52); nz(d, t, 0.22, { type: 'lowpass', f0: 480, v: 0.32, kind: 'brown' }); clang(d, t + 0.02, 400, 0.26, 0.06, 0.12, [1, 2.7]); };
    L.x_war = (t, d) => { I().taiko(t, 0.7, d); I().taiko(t + 0.16, 0.5, d); notes(d, t + 0.05, 'pipa', U.pick([[62, 67, 69, 74], [57, 62, 67, 69], [62, 64, 69, 74]]), 0.07, 0.7); };
    L.x_dance = (t, d) => { whoosh(d, t, 0.3, 800, 2400, 0.11, 1.2); notes(d, t + 0.05, 'dizi', U.pick([[76, 79, 81], [74, 76, 79], [81, 79, 76]]), 0.1, 0.5); };
    // —— 刀劍拳腳 ——
    L.x_dash = (t, d) => whoosh(d, t, 0.19, 480, 2800, 0.28, 1.2);
    L.x_slash = (t, d) => { whoosh(d, t, 0.1, 1500, 6500, 0.2, 2.5); clang(d, t + 0.06, 2400, 0.2, 0.055, 0.32, [1, 1.5, 2.76]); };
    L.x_slashBig = (t, d) => { whoosh(d, t, 0.16, 800, 6000, 0.3, 2); clang(d, t + 0.08, 1900, 0.42, 0.1, 0.48, [1, 1.5, 2.76, 4.1]); };
    L.x_cloud = (t, d) => nz(d, t, 0.52, { f0: 680, f1: 2200, q: 0.85, v: 0.22, a: 0.22, kind: 'pink' });
    L.x_jingle = (t, d) => { for (let i = 0; i < 4; i++) clang(d, t + i * 0.045, 3000 + (i % 2) * 400, 0.26, 0.05, 0.35, [1, 2.4]); };
    L.x_ruler = (t, d) => { clang(d, t, 700, 0.32, 0.14, 0.24, [1, 2.2, 3.4]); thump(d, t, 140, 58, 0.16, 0.42); };
    L.x_lock = (t, d) => { modal(d, t, [[1550, 20, 1.1], [3600, 18, 0.9]], 0.45, 0.14, 0.0035); modal(d, t + 0.08, [[1180, 20, 1.1], [2900, 18, 0.9]], 0.48, 0.16, 0.0035); };
    L.x_spin = (t, d) => { for (let i = 0; i < 4; i++) whoosh(d, t + i * 0.08, 0.1, 600 + i * 200, 2400 + i * 300, 0.13, 1.4); };
    L.x_shimmer = (t, d) => U.pick([[91, 95, 96, 100, 103], [88, 91, 95, 98, 100], [96, 93, 98, 95, 100]]).forEach((m, i) => clang(d, t + i * 0.04 * Sfx.rnd.j(0.12), hz(m), 0.52, 0.032, 0.62, [1, 2.0]));
    L.x_converge = (t, d) => { whoosh(d, t, 0.2, 5800, 750, 0.22, 1.5); clang(d, t + 0.16, 1800, 0.92, 0.16, 0.62, [1, 1.5, 2.76, 4.1]); thump(d, t + 0.16, 90, 32, 0.52, 0.54); };
    L.x_hum = (t, d) => tone(d, t, 0.8, { type: 'hollow', f0: 440, f1: 1760, v: 0.06, wet: 0.55, a: 0.48 });
    L.x_boomdeep = (t, d) => { thump(d, t, 82, 26, 0.92, 0.64); nz(d, t, 0.95, { type: 'lowpass', f0: 820, f1: 72, v: 0.4, a: 0.01, wet: 0.45, kind: 'brown', drive: 'soft' }); };
    L.x_quake = (t, d) => { thump(d, t, 72, 28, 0.62, 0.64); nz(d, t, 0.68, { type: 'lowpass', f0: 320, f1: 95, v: 0.4, a: 0.01, kind: 'brown' }); for (let i = 0; i < 6; i++) modal(d, t + 0.06 + i * 0.065, [[460 + i * 110, 10, 1], [1180 + i * 140, 12, 0.6]], 0.2, 0.18, 0.004); };
    L.x_grab = (t, d) => { nz(d, t, 0.055, { f0: 1200, q: 1.6, v: 0.22, kind: 'pink' }); thump(d, t, 160, 86, 0.08, 0.26); };
    L.x_throw = (t, d) => whoosh(d, t, 0.35, 300, 1600, 0.22, 1);
    L.x_slam = (t, d) => { thump(d, t, 102, 28, 0.52, 0.68); nz(d, t, 0.38, { type: 'lowpass', f0: 620, f1: 140, v: 0.42, a: 0.004, kind: 'brown', drive: 'soft' }); };
    L.x_palm = (t, d) => { thump(d, t, 132, 42, 0.36, 0.62); nz(d, t, 0.26, { type: 'lowpass', f0: 1050, f1: 180, v: 0.34, a: 0.004, kind: 'pink', drive: 'soft' }); tone(d, t, 0.48, { type: 'glottal', f0: 108, f1: 52, v: 0.12, lp: 380, drive: 'soft' }); };
    L.x_anvil = (t, d) => { clang(d, t, 520, 0.55, 0.2, 0.34, [1, 2.3, 3.7, 5.2]); thump(d, t, 120, 38, 0.32, 0.52); };
    L.x_skysplit = (t, d) => { nz(d, t, 0.6, { f0: 3000, f1: 400, q: 1.5, v: 0.2, a: 0.18, wet: 0.42, kind: 'pink' }); tone(d, t, 0.6, { type: 'hollow', f0: 900, f1: 200, v: 0.06, wet: 0.5 }); };
    L.x_gear = (t, d) => { for (let i = 0; i < 6; i++) modal(d, t + i * 0.058, [[1400 + (i % 2) * 350, 22, 1], [3400, 18, 0.7]], 0.2, 0.12, 0.003); clang(d, t, 1100, 0.12, 0.045, 0.1, [1, 2.7]); };
    L.x_steambuild = (t, d) => { nz(d, t, 0.6, { type: 'highpass', f0: 2200, f1: 5800, v: 0.15, a: 0.46, kind: 'white' }); nz(d, t, 0.58, { f0: 850, f1: 1800, q: 2.2, v: 0.12, a: 0.45, kind: 'pink', jit: [160, 0.8] }); };
    L.x_steamblast = (t, d) => { nz(d, t, 0.72, { type: 'highpass', f0: 1700, v: 0.36, a: 0.008, kind: 'white' }); nz(d, t, 0.6, { f0: 980, f1: 420, q: 1.0, v: 0.24, a: 0.01, kind: 'pink' }); thump(d, t, 110, 38, 0.32, 0.46); };
    // —— 術法、弓、水沙 ——
    L.x_brush = (t, d) => { for (let i = 0; i < 3; i++) { nz(d, t + i * 0.1, 0.1, { f0: 2400, f1: 1200, q: 1.2, v: 0.32, a: 0.02, kind: 'grain' }); nz(d, t + i * 0.1, 0.09, { f0: 1900, f1: 900, q: 1.4, v: 0.16, a: 0.02, kind: 'pink' }); } };
    L.x_seal = (t, d) => { thump(d, t, 150, 68, 0.16, 0.42); clang(d, t + 0.02, 880, 0.62, 0.09, 0.52, [1, 2.0, 3.01]); };
    L.x_rustle = (t, d) => nz(d, t, 0.42, { f0: 2600, q: 0.85, v: 0.34, a: 0.08, kind: 'grain', rate: 0.75 });
    L.x_foxcry = (t, d) => {
      const f = 820;
      tone(d, t, 0.28, { type: 'glottal', f0: f, f1: f * 1.38, sw: 0.11, v: 0.15, lp: 2800, wet: 0.5, jit: [0.025, 0.8] });
      nz(d, t, 0.26, { f0: 1500, f1: 2800, q: 2.0, v: 0.18, a: 0.05, kind: 'pink', wet: 0.4 });
    };
    L.x_firewave = (t, d) => { nz(d, t, 1.0, { f0: 320, f1: 1700, q: 0.75, v: 0.32, a: 0.18, sw: 0.58, kind: 'brown', jit: [150, 0.45] }); nz(d, t + 0.06, 0.85, { type: 'highpass', f0: 2400, v: 0.2, a: 0.08, kind: 'crackle' }); thump(d, t, 88, 38, 0.52, 0.34); };
    L.x_boomfire = (t, d) => { L.spell_fire && L.spell_fire(t, d); thump(d, t, 80, 28, 0.42, 0.48); };
    L.x_rumble = (t, d) => nz(d, t, 0.82, { type: 'lowpass', f0: 150, f1: 310, v: 0.3, a: 0.28, wet: 0.35, kind: 'brown' });
    L.x_zap = (t, d) => { nz(d, t, 0.15, { type: 'highpass', f0: 2400, v: 0.44, a: 0.0008, kind: 'crackle', drive: 'fierce' }); nz(d, t, 0.1, { type: 'bandpass', f0: 2100, q: 1.1, v: 0.34, a: 0.001, kind: 'white' }); };
    L.x_formation = (t, d) => { I().gong(t, 0.25, d); tone(d, t, 0.8, { type: 'hollow', f0: 110, f1: 220, v: 0.08, wet: 0.52, a: 0.38 }); };
    L.x_bigthunder = (t, d) => { L.spell_thunder && L.spell_thunder(t, d); thump(d, t + 0.02, 58, 24, 1.05, 0.54); nz(d, t + 0.1, 1.25, { type: 'lowpass', f0: 540, f1: 58, v: 0.34, wet: 0.52, kind: 'brown' }); };
    L.x_rise = (t, d) => whoosh(d, t, 0.4, 200, 960, 0.24, 1);
    L.x_bowdraw = (t, d) => { for (let i = 0; i < 6; i++) modal(d, t + i * 0.075, [[280 + i * 32, 14, 1.1], [760 + i * 55, 14, 0.8]], 0.28, 0.12, 0.006); nz(d, t, 0.45, { f0: 760, f1: 1550, q: 2.5, v: 0.14, a: 0.34, kind: 'pink' }); };
    L.x_thunk = (t, d) => { modal(d, t, [[340, 9, 1.2], [880, 12, 0.9], [1950, 10, 0.5]], 0.32, 0.12, 0.004); thump(d, t, 240, 105, 0.075, 0.3); };
    L.x_thunkmany = (t, d) => { for (let i = 0; i < 6; i++) L.x_thunk(t + i * 0.045 + (i % 3) * 0.008, d); };
    L.x_whistle = (t, d) => { tone(d, t, 0.25, { type: 'hollow', f0: 2400, f1: 1550, v: 0.065, jit: [0.015, 0.8] }); whoosh(d, t, 0.25, 3000, 7200, 0.16, 3); };
    L.x_goldboom = (t, d) => { clang(d, t, 880, 1.05, 0.16, 0.62, [1, 1.5, 2.76, 4.1]); thump(d, t, 90, 28, 0.62, 0.58); nz(d, t, 0.52, { type: 'lowpass', f0: 1400, f1: 180, v: 0.32, a: 0.004, kind: 'brown' }); };
    L.x_mirror = (t, d) => { clang(d, t, 1760, 0.82, 0.055, 0.72, [1, 1.5, 2.65]); clang(d, t + 0.1, 2217, 0.72, 0.04, 0.72, [1, 2.01]); };
    L.x_lockon = (t, d) => { for (let i = 0; i < 3; i++) modal(d, t + i * 0.08, [[1400 + i * 240, 20, 1.1], [3200 + i * 320, 18, 0.75]], 0.34, 0.18, 0.0035); };
    L.x_beam = (t, d) => { tone(d, t, 0.42, { type: 'reed', f0: 560, f1: 1900, v: 0.12, lp: 3200, wet: 0.42, jit: [0.025, 0.9] }); nz(d, t, 0.42, { type: 'bandpass', f0: 2600, f1: 5400, q: 1.4, v: 0.22, a: 0.03, kind: 'white' }); };
    L.x_splash = (t, d) => { nz(d, t, 0.52, { type: 'lowpass', f0: 2400, f1: 380, v: 0.34, a: 0.005, kind: 'pink' }); nz(d, t + 0.04, 0.4, { type: 'highpass', f0: 2800, v: 0.15, a: 0.02, kind: 'grain' }); for (let i = 0; i < 7; i++) bubble(d, t + 0.04 + Math.random() * 0.3, rnd(340, 1150), 0.08); thump(d, t, 138, 56, 0.16, 0.26); };
    L.x_bigbell = (t, d) => { clang(d, t, 196, 2.1, 0.2, 0.62, [0.5, 1, 1.183, 2.0, 2.756, 4.1]); thump(d, t, 82, 38, 0.4, 0.36); };
    L.x_reel = (t, d) => { for (let i = 0; i < 8; i++) modal(d, t + i * 0.035, [[1650, 18, 1.1], [3500, 16, 0.7]], 0.26, 0.12, 0.003); whoosh(d, t, 0.3, 1800, 600, 0.16, 2); };
    L.x_brushswing = (t, d) => whoosh(d, t, 0.3, 380, 1850, 0.28, 1);
    L.x_inkfly = (t, d) => { for (let i = 0; i < 5; i++) bubble(d, t + i * 0.045, rnd(320, 680), 0.08); nz(d, t, 0.24, { f0: 1400, f1: 600, q: 1.5, v: 0.1, a: 0.02, kind: 'pink' }); };
    L.x_splat = (t, d) => { for (let i = 0; i < 5; i++) { nz(d, t + i * 0.045, 0.12, { type: 'lowpass', f0: 1200, f1: 280, v: 0.24, a: 0.003, kind: 'pink' }); bubble(d, t + i * 0.045 + 0.02, rnd(260, 620), 0.08); } thump(d, t, 118, 48, 0.2, 0.32); };
    L.x_sand = (t, d) => { nz(d, t, 0.9, { f0: 3400, q: 0.85, v: 0.28, a: 0.1, kind: 'grain', rate: 0.7 }); nz(d, t, 0.88, { f0: 2100, q: 0.8, v: 0.14, a: 0.12, kind: 'pink' }); };
    L.x_sink = (t, d) => { nz(d, t, 0.72, { type: 'lowpass', f0: 760, f1: 135, v: 0.32, a: 0.05, kind: 'brown' }); nz(d, t, 0.6, { f0: 3200, q: 1.1, v: 0.1, a: 0.06, kind: 'grain' }); thump(d, t, 98, 32, 0.52, 0.42); };
    L.x_wokclang = (t, d) => clang(d, t, 440, 0.82, 0.2, 0.42, [1, 2.3, 3.7, 5.2]);
    Object.assign(Sfx.GAP, { x_thunk: 45, x_slash: 45, x_zap: 45 });
  };

  // ============================================================
  //  掛上每招的特效
  // ============================================================
  Object.entries({ 野炊: 'campfire', 青嵐劍訣: 'qinglan', 鐵鍋護身: 'tieguo', 定身符: 'dingshen', 開山錘: 'kaishan', 掌心雷: 'zhangxin', 劍氣縱橫: 'zongheng', 大火爆炒: 'baochao' }).forEach(([n, k]) => { SKILL_VFX['player:' + n] = k; });
  const fixVfx = (id, s) => { if (!s || !s.name) return; const k = SKILL_VFX[id + ':' + s.name]; if (k && s.vfx !== k) s.vfx = k; };
  try {
    if (typeof CHAR_SKILLS !== 'undefined') for (const id of Object.getOwnPropertyNames(CHAR_SKILLS)) { const d = CHAR_SKILLS[id]; if (d && Array.isArray(d.skills)) d.skills.forEach(s => fixVfx(id, s)); }   // 拾光藏在不可列舉的欄位裡，一樣要掛
    if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) fixVfx('player', PLAYER_SKILLS[k]);
  } catch (err) { Dbg.err(err); }

  // ============================================================
  //  節奏：等招式打中才冒數字、閃白、震動、出命中音
  // ============================================================
  const spd = () => (typeof G !== 'undefined' && G && G.exSpeed === 2 ? 2 : 1);
  const live = (r) => !!(r && !Explore.headless && typeof document !== 'undefined' && !r.fast);
  const HQ = [];                                   // 等著放出來的東西（以特效時間計）
  const H = { on: false, hold: null, e: null, snd: [], last: null };

  const w0 = Layers.below('Explore.windup', 'v38fx', Explore);
  if (w0) Layers.add('Explore.windup', 'v38fx', function (id, plan) { if (plan && plan.skill) fixVfx(id, plan.skill); if (!Explore.headless) Explore._v38sfx(); return w0.apply(this, arguments); }, Explore);

  const c0 = Layers.below('Explore.cast', 'v38fx', Explore);
  Layers.add('Explore.cast', 'v38fx', function (id, s) {
    if (s) fixVfx(id, s);
    const last = Explore.sfx[Explore.sfx.length - 1], out = c0.apply(this, arguments), e = Explore.sfx[Explore.sfx.length - 1];
    if (H.on && !H.e && e && e !== last && IMP[e.k] != null) { e.d = Math.min(e.d, 0.04); H.e = e; H.hold = e.d + IMP[e.k] * e.life; }   // 前搖已經等過了，特效馬上接著放
    return out;
  }, Explore);

  const md0 = Layers.below('Explore.memberDo', 'v38fx', Explore);
  Layers.add('Explore.memberDo', 'v38fx', function (id, plan) {
    const r = Explore.run;
    if (H.on || !(plan && plan.kind === 'skill' && plan.skill && live(r) && r.battle)) return md0.apply(this, arguments);
    fixVfx(id, plan.skill);
    const A = Explore.anim || (Explore.anim = {}), b = r.battle;
    const F0 = Explore.floaters, S0 = Explore.sparks, Q0 = Explore.speechQ || [], sx0 = new Set(Explore.sfx);
    const snap = { eh: A.enemyHit || 0, lu: A.lunge, sh: Explore.shake || 0, hs: Explore.hitStop || 0, ft: Explore.flashT || 0, fc: Explore.flashC, sm: Explore.slowmo || 0, ad: (b.adds || []).map(a => [a, a.hit || 0, a.dieT || 0]) };
    Explore.floaters = []; Explore.sparks = []; Explore.speechQ = [];
    Object.assign(H, { on: true, hold: null, e: null, snd: [], last: null });
    try { return md0.apply(this, arguments); }
    finally {
      H.on = false;
      const nf = Explore.floaters, ns = Explore.sparks, nq = Explore.speechQ, hold = H.hold, snd = H.snd, ce = H.e;
      Explore.floaters = F0; Explore.sparks = S0; Explore.speechQ = Q0;
      H.hold = null; H.e = null; H.snd = [];
      if (hold == null) { F0.push(...nf); S0.push(...ns); Q0.push(...nq); snd.forEach(f => f()); }
      else {
        const holdF = nf.filter(f => f.color !== '#80b0ff');                   // 真氣消耗馬上顯示，其餘等打中
        F0.push(...nf.filter(f => f.color === '#80b0ff'));
        const monQ = nq.filter(q => q.m && q.m === Explore.monAnchor);         // 怪物挨打後的台詞也等打中
        Q0.push(...nq.filter(q => !monQ.includes(q)));
        const A2 = Explore.anim || A, eh = A2.enemyHit || 0, lu = A2.lunge !== snap.lu ? A2.lunge : null;
        A2.enemyHit = snap.eh; if (lu) A2.lunge = snap.lu;
        const now = { sh: Explore.shake || 0, hs: Explore.hitStop || 0, ft: Explore.flashT || 0, fc: Explore.flashC, sm: Explore.slowmo || 0 };
        Explore.shake = snap.sh; Explore.hitStop = snap.hs; Explore.flashT = snap.ft; Explore.flashC = snap.fc; Explore.slowmo = snap.sm;
        const addHit = [], pins = [];
        for (const [a, h0, d0] of snap.ad) { if ((a.hit || 0) !== h0) { addHit.push([a, a.hit]); a.hit = h0; } if ((a.dieT || 0) > d0) pins.push(a); }
        for (const x of Explore.sfx) if (x !== ce && !sx0.has(x)) x.d = (x.d || 0) + hold;   // 會心星之類的一起往後挪
        const item = { r, b, at: hold, pins, fn() {
          Explore.floaters.push(...holdF); Explore.sparks.push(...ns);
          const An = Explore.anim || {};
          An.enemyHit = Math.max(An.enemyHit || 0, eh); if (lu) An.lunge = lu;
          Explore.shake = Math.max(Explore.shake || 0, now.sh); Explore.hitStop = Math.max(Explore.hitStop || 0, now.hs); Explore.slowmo = Math.max(Explore.slowmo || 0, now.sm);
          if (now.ft > (Explore.flashT || 0)) { Explore.flashT = now.ft; Explore.flashC = now.fc; }
          for (const [a, h] of addHit) a.hit = Math.max(a.hit || 0, h);
          if (monQ.length) { if (Explore.monAnchor) Explore.monAnchor.t = performance.now(); (Explore.speechQ = Explore.speechQ || []).push(...monQ); }
          snd.forEach(f => { try { f(); } catch (err) { Dbg.err(err); } });
        } };
        HQ.push(item); H.last = item;
      }
    }
  }, Explore);

  // 招式把敵人打倒時：等特效打中再收尾（勝利、倒下的音效與淡出）
  const ma0 = Layers.below('Explore.memberAct', 'v38fx', Explore);
  Layers.add('Explore.memberAct', 'v38fx', function (id, done) {
    const r = Explore.run; H.last = null;
    const d2 = (ms) => {
      const it = H.last; H.last = null;
      const b = r && r.battle;
      if (!it || !done || !live(r) || !b || !(b.hp <= 0 || r.pool <= 0) || HQ.indexOf(it) < 0) return done && done(ms);
      let ok = false; const go = () => { if (!ok) { ok = true; done(ms); } };
      it.then = () => setTimeout(go, 280 / spd());
      setTimeout(go, it.at * 1000 / spd() + 1500);   // 畫面停住時的保險
    };
    return ma0.call(this, id, d2);
  }, Explore);

  // 新特效的節奏：至少等到主要命中之後
  const p0 = Layers.below('Explore.pace', 'v38fx', Explore);
  Layers.add('Explore.pace', 'v38fx', function (kind, info, plan) {
    const s = plan && plan.skill, k = s && s.vfx;
    if (kind !== 'skill' || !k || IMP[k] == null || typeof BATTLE_PACE === 'undefined') return p0.apply(this, arguments);
    const P = BATTLE_PACE, life = VFX_LIFE[k];
    let ms = Math.max(P.skill, life * 720, (0.04 + IMP[k] * life) * 1000 + 450);
    if (info && info.crit) ms += P.crit;
    if (info && info.ko) ms += P.ko;
    return Math.round(ms / spd());
  }, Explore);

  // 特效時間：節奏 ×2 時快一倍；到點就把壓著的東西放出來
  const u0 = Layers.below('Explore.updateFx', 'v38fx', Explore);
  if (u0) Layers.add('Explore.updateFx', 'v38fx', function (dt) {
    dt *= spd();
    const out = u0.call(this, dt);
    if (HQ.length) {
      const r = Explore.run, due = [];
      for (let i = 0; i < HQ.length; i++) {
        const h = HQ[i];
        if (h.r !== r || !r || r.battle !== h.b && !h.then) { HQ.splice(i--, 1); continue; }
        h.at -= dt;
        if (h.at <= 0) { HQ.splice(i--, 1); due.push(h); }
        else h.pins.forEach(a => { a.dieT = EX_DIE_FADE; });                            // 打中之前，被打倒的小兵還站著
      }
      due.forEach(h => { try { h.fn(); } catch (err) { Dbg.err(err); } if (h.then) h.then(); });
    }
    return out;
  }, Explore);

  // 招式本身會出聲：命中類的音效等打中才響；回復、樂曲、護體的通用音效改由特效負責
  // （v25sfx.js 比這個檔晚載入，所以等它載好再掛）
  const sfxReady = () => {
    if (sfxReady.done || typeof Sfx === 'undefined' || !Sfx.lib || !Sfx.nz || !Sfx.onEmit) return;
    sfxReady.done = true;
    addSounds();
    if (typeof SFX_VFX !== 'undefined') Object.assign(SFX_VFX, WIND);
    const oe = Sfx.onEmit;
    Sfx.onEmit = function (ev, data) {
      if (H.on && H.hold != null && ev !== 'cast' && ev !== 'swing') {
        if (ev === 'heal' || ev === 'buff' || (ev === 'guard' && data && data.skill)) return;
        const self = this, args = arguments; H.snd.push(() => oe.apply(self, args)); return;
      }
      return oe.apply(this, arguments);
    };
  };
  sfxReady();
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('DOMContentLoaded', sfxReady);
  Explore._v38sfx = sfxReady; Explore.fxImp = IMP;
})();

;
// ===== [v38icons.js] 藥品狀態法寶等補上點陣圖示 =====
// ============================================================
//  v38：原本只有色塊、單字徽章或共用圖示的東西，都補上自己的點陣圖示
//  ・藥品（傷藥／回氣 6 種＋配藥 13 種）、戰鬥狀態、法寶、古玩、擺設、後悔寶物、踢館道具、
//    縮地符、迴光果種子、魄、藏寶圖、祕境寶物、沙漏之外的三粒砂與仙勺、支線的菜、古玩童的貨
//  ・介面：分頁、頂欄的季節／天氣／節日、戰法、出手順序的妖物、解鎖提示、技能鎖、外出地點
//  畫法沿用 ItemIcon（16×16、24 格座標、自動描邊與明暗）；key 都是 ICON38 裡的名字
// ============================================================
const ICON38 = {};
const I38 = {
  BASE: { o: '#1c1420', r: '#e04848', g: '#58b04a', u: '#4a8ce0', y: '#f4cc48', k: '#2e2430', z: '#fbf6ea', p: '#f08ab0', n: '#9a6438', s: '#f6d3b3', m: '#9aa2ac', f: '#f08a34' },
  has(k) { return !!ICON38[k]; },
  // [a 主色, b 副色, e 點綴, 其他字母]
  pal(p) {
    const [a, b, e, x] = p || [], sh = (c, t) => PX.shade(c, t);
    return Object.assign({}, I38.BASE, { a, A: sh(a, -0.35), b: b || sh(a, 0.3), w: sh(a, 0.6), e: e || '#ffffff' }, x || {});
  },
  canvas(k) {
    const D = ICON38[k], ck = 'ii38:' + k;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    let c;
    if (D.canvas) c = D.canvas();
    else {
      const P = new MonPix(16);
      if (typeof D.d === 'string') (ICON_T[D.d] || ICON_T.box)(P, D.v || 0); else D.d(P);
      c = P.render(I38.pal(D.p));
      if (D.fx && typeof document !== 'undefined') D.fx(c.getContext('2d'));
    }
    PX.cache.set(ck, c);
    return c;
  },
  img(k, size = 20, cls = '') {
    if (typeof document === 'undefined' || !ICON38[k] || typeof ItemIcon === 'undefined') return '';
    return `<img class="pxicon ii i38 ${cls}" src="${ItemIcon.url(k, 2)}" width="${size}" height="${size}" alt="">`;
  },
};

(function () {
  // —— 小工具 ——
  const def = (k, d, p, fx, v) => { ICON38[k] = { d, p, fx, v }; };
  const T = (n) => n;   // 直接用 ItemIcon 的現成圖形
  const glint = (pts, big, col) => (g) => { g.fillStyle = col || '#fff8c0'; for (const [x, y] of pts) { g.fillRect(x, y, 1, 1); if (big) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } };
  // 已經畫上去的像素裡，符合條件的換成另一個字母
  const recolor = (P, L, test, ns) => { const S = P.S, k = P.k; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const q = P.g[y * S + x]; if (q && test((x + 0.5) / k, (y + 0.5) / k, q)) P.g[y * S + x] = { L, ns: !!ns }; } return P; };
  const pill = (P, cy = 13, r = 7.5) => { P.e(12, cy, r, r, 'a'); P.d(12 - r * 0.58, cy - r * 0.62, 'w', 2.6, 2.6); return P; };
  // 紙包的藥散：a＝藥粉顏色
  const pack = (P) => {
    P.e(12, 17, 7.8, 5, 'z').r(4.2, 11.5, 15.6, 5.5, 'z');
    P.t(5, 12, 19, 12, 12, 7.5, 'z');
    P.t(8.5, 7.8, 15.5, 7.8, 12, 3, 'z').t(6.6, 7.6, 10.5, 8, 7.6, 3.2, 'z').t(13.5, 8, 17.4, 7.6, 16.4, 3.2, 'z');
    P.r(7.6, 7.4, 8.8, 1.7, 'e', true);
    P.e(12, 16, 4.6, 3.4, 'a');
    return P;
  };
  const sheet = (P) => P.r(3.2, 4.6, 17.6, 14.8, 'a');
  const vial = (P) => { P.r(8, 7, 8, 13.4, 'a'); P.e(12, 20, 4, 1.7, 'a'); P.r(8.7, 12.4, 6.6, 8.2, 'b'); P.e(12, 20.2, 3.3, 1.2, 'b'); P.r(9, 3.4, 6, 3.8, 'n'); P.d(8.6, 8.2, 'w', 1.2, 3.6); return P; };
  const cloud = (P, y, L) => { P.e(8, y, 4.8, 3.6, L).e(14.5, y - 1.2, 5.6, 4.6, L).e(12, y + 1.6, 8.6, 3, L); return P; };

  // ---------- 藥品 ----------
  def('pot:salve', (P) => { P.e(12, 16.5, 7.6, 5.4, 'a').r(4.4, 11, 15.2, 5.6, 'a'); P.r(5.4, 7.4, 13.2, 3.8, 'b'); P.r(10, 4.4, 4, 3, 'b'); P.r(8.4, 12, 7.2, 5.6, 'e'); P.d(11, 13, 'z', 2, 3.6); }, ['#eadfc4', '#8a5a30', '#d04030']);
  def('pot:pill', (P) => { P.e(7, 16.6, 5, 5, 'a'); P.e(17, 16.6, 6.6, 6.6, '.').e(17, 16.6, 5, 5, 'a'); P.e(12, 8, 6.6, 6.6, '.').e(12, 8, 5, 5, 'a'); P.d(4.8, 14, 'w', 2, 2).d(14.8, 14, 'w', 2, 2).d(9.8, 5.4, 'w', 2, 2); }, ['#f0b030']);
  def('pot:elixir', (P) => { pill(P, 12.6, 8); P.e(12.6, 13, 4.8, 4.8, 'b', true).e(12.6, 13, 3, 3, 'a', true).d(12.4, 12, 'e', 2.4, 2.4); }, ['#9a6ae0', '#e0ccff', '#fff4b0'], glint([[1, 2], [14, 1], [14, 14]], false, '#f4e8ff'));
  def('pot:qipill', (P) => { pill(P, 13, 7.5); P.e(14, 15.6, 3.6, 1.9, 'b', true).e(10.4, 16.2, 2.4, 1.5, 'b', true).e(16.6, 11.2, 1.8, 1.2, 'b', true); }, ['#4aa0e0', '#e8f6ff']);
  def('pot:qidew', (P) => { P.e(12, 20.6, 9.4, 2, 'b'); P.e(12, 14.4, 6.2, 6.2, 'a').t(6.1, 13, 17.9, 13, 12, 2.4, 'a'); P.d(8.4, 11.6, 'w', 2, 4.2); }, ['#70d0e8', '#58b04a']);
  def('pot:qielixir', (P) => { P.e(12, 16.6, 7, 5.4, 'a').r(9.4, 7, 5.2, 6, 'a'); P.r(8.2, 5.6, 7.6, 2.4, 'b'); P.r(10, 2.2, 4, 3.4, 'e'); P.d(7.8, 14, 'w', 2, 3.6); }, ['#58d0b8', '#2a8a78', '#d04040'], glint([[14, 2]], false));
  def('pot:jiedu', (P) => { pack(P); P.d(10.4, 15, 'w', 3.2, 1.5); }, ['#58b060']);
  def('pot:qingxin', (P) => { pill(P, 13, 7.5); P.e(12.6, 14.4, 3.8, 2.2, 'b', true).l(12.6, 14.4, 15.4, 12.2, 'w', 0.8, true); }, ['#a6e4b8', '#3e9a5a']);
  def('pot:dali', (P) => { pack(P); P.d(11, 14.6, 'w', 2, 2); }, ['#e8742c']);
  def('pot:longhu', (P) => { pill(P, 13, 7.6); recolor(P, 'b', (x, y) => x + 2.6 * Math.sin((y - 13) / 2.6) > 12.4); P.d(8.4, 9, 'w', 2, 2).d(14.8, 15, 'A', 2, 2); }, ['#e04838', '#f2c440']);
  def('pot:lieyang', (P) => { P.flame(12, 11, 11, 10.5, 'y', 'e'); pill(P, 15.6, 6.6); }, ['#e03a28', null, '#ff9a30', { y: '#ffe070' }]);
  def('pot:tiangang', (P) => { pill(P, 13, 7.6); P.l(12, 8.2, 12, 17.8, 'e', 1.5, true).l(7.2, 13, 16.8, 13, 'e', 1.5, true).d(11.2, 12.2, 'z', 1.5, 1.5); }, ['#f0c040', null, '#d03030'], glint([[1, 2], [14, 14]], false));
  def('pot:hushen', (P) => { pack(P); P.d(10.6, 14.4, 'w', 2.8, 1.4).d(11.4, 15.6, 'w', 1.4, 1.4); }, ['#4a7ad0']);
  def('pot:jingang', (P) => { pack(P); P.t(12, 13, 14.4, 16, 9.6, 16, 'w', true).t(9.6, 16, 14.4, 16, 12, 18.6, 'w', true); }, ['#8a9ab0']);
  def('pot:xuangui', (P) => {
    pill(P, 13, 7.8);
    const H = [[12, 9.4], [15.2, 11.2], [15.2, 14.8], [12, 16.6], [8.8, 14.8], [8.8, 11.2]];
    for (let i = 0; i < 6; i++) { const [x1, y1] = H[i], [x2, y2] = H[(i + 1) % 6]; P.l(x1, y1, x2, y2, 'b', 0.9, true); P.l(x1, y1, 12 + (x1 - 12) * 2.1, 13 + (y1 - 13) * 2.1, 'b', 0.9, true); }
  }, ['#2a7a70', '#a8ecd6']);
  def('pot:jinshen', (P) => { P.l(2.6, 3.4, 5.6, 6.4, 'e', 1.4).l(21.4, 3.4, 18.4, 6.4, 'e', 1.4).l(2.6, 21.6, 5.6, 18.6, 'e', 1.4).l(21.4, 21.6, 18.4, 18.6, 'e', 1.4); pill(P, 13, 7.2); P.e(12, 13.6, 3.2, 3.2, 'b', true).d(11.4, 12.6, 'e', 1.4, 1.4); }, ['#f4c040', '#c88a20', '#fff0a0'], glint([[14, 1], [1, 1]], false, '#fffbe0'));
  def('pot:xingshen', (P) => { pill(P, 13, 7.6); P.l(13.6, 7.6, 10.2, 13, 'e', 1.5, true).l(10.2, 13, 14, 13, 'e', 1.5, true).l(14, 13, 10.6, 18.4, 'e', 1.5, true); }, ['#ecd442', null, '#e05a20']);
  def('pot:baicao', (P) => { pill(P, 15.4, 6.8); P.l(12, 9, 12, 3.6, 'b', 1.3).e(7.8, 6.4, 3.2, 1.7, 'b').e(16.2, 6.4, 3.2, 1.7, 'b').l(8.5, 7, 11.4, 9.2, 'b', 1).l(15.5, 7, 12.6, 9.2, 'b', 1); }, ['#eef6e2', '#4aa048']);
  def('pot:taiyi', (P) => { pill(P, 11.6, 7.2); P.e(6.6, 19, 4.2, 2.6, 'z').e(12, 20, 4.8, 2.6, 'z').e(17.4, 19, 4.2, 2.6, 'z'); P.d(12.6, 12.6, 'e', 2, 2); }, ['#f2a830', null, '#fff2b0', { z: '#f4f8ff' }], glint([[1, 3], [14, 2], [15, 9]], true, '#fff8c8'));
  // v48：增加戰鬥體力上限的丹藥
  def('pot:zhuanggu', (P) => { pill(P, 13, 7.6); P.e(10.4, 11.8, 2.1, 2.1, 'e', true).e(13.8, 11.8, 2.1, 2.1, 'e', true).t(8.4, 12.6, 15.8, 12.6, 12.1, 17, 'e', true); }, ['#b8763c', null, '#fff0d0']);
  def('pot:peiyuan', (P) => { pill(P, 13, 7.6); P.e(10.4, 11.8, 2.1, 2.1, 'e', true).e(13.8, 11.8, 2.1, 2.1, 'e', true).t(8.4, 12.6, 15.8, 12.6, 12.1, 17, 'e', true); }, ['#c8503c', null, '#ffe6c8']);
  def('pot:xisui', (P) => { pill(P, 13, 7.6); P.e(10.4, 11.8, 2.1, 2.1, 'e', true).e(13.8, 11.8, 2.1, 2.1, 'e', true).t(8.4, 12.6, 15.8, 12.6, 12.1, 17, 'e', true); }, ['#e0b848', null, '#c03028'], glint([[1, 2], [14, 3]], false));
  // v48：探索時回復體力的藥
  def('pot:xingjun', (P) => { pack(P); P.d(9.6, 14.2, 'w', 1.6, 3).d(12.6, 14.2, 'w', 1.6, 3); }, ['#6a9a3c']);
  def('pot:jianbu', (P) => { pill(P, 13, 7.6); P.d(9, 11.6, 'b', 2, 4, true).d(13, 11.6, 'b', 2, 4, true).d(9, 15, 'b', 3.4, 1.4, true).d(13, 15, 'b', 3.4, 1.4, true); }, ['#7ab84a', '#f4ffe0']);
  def('pot:shenxing', (P) => { pill(P, 13, 7.6); P.l(7.4, 11, 13, 11, 'b', 1.2, true).l(9, 13.4, 16, 13.4, 'b', 1.2, true).l(7.4, 15.8, 13, 15.8, 'b', 1.2, true); }, ['#3ea08a', '#e0fff4']);
  def('pot:unk', (P) => { pill(P, 13, 7.6); P.l(9.6, 10.4, 11.4, 8.8, 'z', 1.5, true).l(11.4, 8.8, 13.8, 9.4, 'z', 1.5, true).l(13.8, 9.4, 14, 11.4, 'z', 1.5, true).l(14, 11.4, 12, 13.2, 'z', 1.5, true).d(11.4, 13.2, 'z', 1.5, 2).d(11.4, 16.4, 'z', 1.5, 1.5); }, ['#a8a090']);

  // ---------- 戰鬥狀態 ----------
  def('st:poison', (P) => { P.e(12, 15, 6.8, 6.6, 'a').t(5.6, 13.4, 18.4, 13.4, 12, 3, 'a'); P.d(8.6, 13.6, 'k', 2.4, 2.4).d(13.6, 13.6, 'k', 2.4, 2.4).d(11, 17.6, 'k', 2, 1.4); P.e(19.6, 5.6, 2.4, 2.4, 'b').e(4.8, 6.6, 1.7, 1.7, 'b'); }, ['#62c048', '#b0e890']);
  def('st:weak', (P) => { P.r(9.2, 2.4, 5.6, 10, 'a').t(3.4, 11.4, 20.6, 11.4, 12, 21.4, 'a'); P.d(10.4, 4, 'w', 1.6, 6); P.e(19.6, 4, 1.8, 2.4, 'b').e(4.4, 5, 1.5, 2, 'b'); }, ['#9a6ad0', '#8ac8f0']);
  def('st:seal', (P) => { P.r(7, 2.4, 10, 19.4, 'a'); P.l(8.4, 5.4, 15.6, 12.6, 'e', 1.6, true).l(15.6, 5.4, 8.4, 12.6, 'e', 1.6, true); P.r(9.6, 15.4, 4.8, 4, 'e', true); P.d(11, 16.6, 'a', 2, 1.6); }, ['#f0d060', null, '#d03030']);
  const star4 = (P, x, y, r, L) => P.t(x, y - r, x + r * 0.42, y, x - r * 0.42, y, L).t(x, y + r, x + r * 0.42, y, x - r * 0.42, y, L).t(x - r, y, x, y - r * 0.42, x, y + r * 0.42, L).t(x + r, y, x, y - r * 0.42, x, y + r * 0.42, L);
  def('st:stun', (P) => { P.e(12, 19, 10, 3.6, 'b').e(12, 19, 7.2, 1.8, '.'); star4(P, 6.4, 7, 5.6, 'a'); star4(P, 17.6, 9.6, 4.8, 'a'); }, ['#f4cc40', '#f0a030']);

  // ---------- 法寶、後悔寶物、踢館道具、縮地符…… ----------
  def('f38:xugeng', T('censer'), ['#c08a40', '#e8c070', '#ff7a30'], glint([[14, 2]], false));
  def('f38:wangyan', T('cup'), ['#eef2f6', '#6a94d0', '#a8d0a0'], glint([[14, 2]], false));
  def('f38:guiyun', (P) => { P.r(2.4, 18.6, 18.4, 2.6, 'b'); P.e(11, 15.4, 8.6, 4.6, 'a'); P.e(19, 14.8, 3.4, 3.8, 'a'); P.e(20.4, 11, 2.4, 2.4, 'b').e(19, 10.2, 1.2, 1.2, 'a', true); P.e(8.4, 12.2, 4.6, 1.6, 'k'); P.d(9.6, 15.6, 'b', 2.2, 1.4).d(13.4, 16.4, 'b', 2.2, 1.4).d(11.6, 17.4, 'b', 1.4, 1.2); }, ['#dce6ff', '#7a98e0', '#fff4b0'], glint([[1, 3], [14, 1]], true, '#fff4b0'));
  def('r38:pill', T('pill'), ['#a03048', '#3a1828', '#f0d070'], glint([[14, 2]], false, '#ffd0e0'));
  def('r38:glass', T('hourglass'), ['#e8c050', '#70d8f0', '#ffffff'], glint([[14, 2]], false));
  def('r38:mirror', T('mirror'), ['#c8c0e8', '#8a70c8', '#f0e8ff'], glint([[14, 2]], true, '#f4ecff'));
  def('k38:spice', T('pouch'), ['#c84030', '#f0c050', '#f6e0b0']);
  def('k38:plate', (P) => { P.e(12, 13, 10, 8, 'z'); P.e(12, 13, 7, 5.4, 'b', true).e(12, 13, 5.6, 4.2, 'z', true); P.d(11, 12, 'b', 2, 2).d(6.4, 8.6, 'b', 1.5, 1.5).d(16.8, 16.4, 'b', 1.5, 1.5); }, ['#f4f6fa', '#3a6ac8'], null);
  def('k38:tonic', T('teapot'), ['#8ab878', '#e8e0c8', '#ffffff']);
  // v245：改口味的道具，一件一個樣子
  def('k38:honey', (P) => { P.e(12, 15.4, 7, 6, 'a').r(7.4, 7.6, 9.2, 2.6, 'a'); P.e(12, 7.4, 6.6, 2.6, 'b'); P.l(9, 4.6, 15, 4.6, 'b', 1.6); P.r(8.4, 13, 7.2, 4.6, 'e', true); P.d(10, 14.4, 'b', 1.4, 1.4).d(12.8, 15.2, 'b', 1.4, 1.4).d(7.6, 11.6, 'w', 1.4, 2.4); }, ['#eaa020', '#c8502a', '#fff0b8']);
  def('k38:broth', (P) => { P.e(12, 15.6, 9, 5.4, 'a'); P.e(12, 11.4, 9, 3.2, 'a').e(12, 11.4, 7, 2, 'e', true); P.r(1.8, 12, 2.6, 2, 'a').r(19.6, 12, 2.6, 2, 'a'); P.l(8.6, 7, 9.4, 3.6, 'b', 1, true).l(12.4, 7, 13.2, 3, 'b', 1, true).l(16, 7, 16.8, 3.8, 'b', 1, true); }, ['#8a5a3c', '#f4f0e0', '#f2c860']);
  def('k38:sesame', (P) => { P.e(12, 16, 5.6, 5.4, 'a').r(9.8, 6, 4.4, 6, 'a'); P.r(9, 3.4, 6, 2.8, 'b'); P.r(8.4, 13.6, 7.2, 4.2, 'e', true); P.d(10, 15, 'b', 1.2, 1.6).d(12.6, 14.6, 'b', 1.2, 1.6).d(8.6, 11.8, 'w', 1.2, 2.2); }, ['#7a3a18', '#d8a040', '#f8e8c0']);
  def('k38:herbs', (P) => { P.r(5, 9.6, 14, 10.6, 'a').t(5, 9.6, 12, 4.4, 19, 9.6, 'a'); P.l(5.4, 14.6, 18.6, 14.6, 'b', 1.2, true).l(12, 5.6, 12, 20, 'b', 1.2, true); P.e(12, 14.6, 1.8, 1.8, 'b', true); P.e(16.6, 5.4, 2.6, 1.6, 'e').e(19.4, 7.6, 2.4, 1.5, 'e'); }, ['#d8b888', '#b8402c', '#5a9a4a']);
  def('k38:mint', (P) => { P.e(12, 15.8, 5.8, 5.4, 'a').r(10, 6.4, 4, 5.4, 'a').r(9.2, 4.2, 5.6, 2.6, 'b'); P.e(10.4, 15.6, 2.8, 1.8, 'e', true).e(14, 17, 2.6, 1.6, 'e', true); P.e(17.6, 6, 3, 1.8, 'e').e(6.6, 7.2, 2.8, 1.7, 'e'); }, ['#c8f0e0', '#b08a50', '#3aa868']);
  def('k38:wine', (P) => { P.e(12, 15, 7.2, 6.2, 'a').r(9, 6.6, 6, 3.4, 'a'); P.t(6.6, 8.6, 17.4, 8.6, 12, 2.4, 'b').r(7.4, 7.6, 9.2, 1.6, 'b'); P.t(12, 11, 16, 15, 8, 15, 'b', true).t(8, 15, 16, 15, 12, 19, 'b', true); P.d(11.2, 14, 'e', 1.8, 2.2); }, ['#6a4a34', '#c83a2c', '#ffe8b0']);
  def('k38:curd', (P) => { P.e(12, 15.4, 8.6, 5.2, 'b'); P.e(12, 11.8, 8.6, 3.6, 'a').e(12, 11, 6.4, 2.6, 'a', true); P.d(8.6, 9.6, 'e', 2, 2).d(12.6, 8.4, 'e', 2.2, 2.2).d(14.4, 11, 'e', 1.8, 1.8); P.d(6, 15.6, 'w', 2, 1.2); }, ['#fff6e2', '#5a90c8', '#f0c45a']);
  def('k38:tofuskin', (P) => { P.e(8, 15.4, 5.4, 4.4, 'a').e(15.6, 15.8, 5.6, 4.2, 'a').e(12, 9.8, 5.6, 4, 'a'); P.e(8, 15.4, 2.6, 2, 'b', true).e(15.6, 15.8, 2.8, 2, 'b', true).e(12, 9.8, 2.8, 1.8, 'b', true); P.e(18.4, 7.4, 2.8, 1.7, 'e').e(5.2, 8.4, 2.4, 1.5, 'e'); }, ['#f0d088', '#c89448', '#6ab050']);
  def('k38:sauce', (P) => { P.r(3.4, 9, 17.2, 11, 'a').r(5, 10.6, 6.2, 3.6, 'b', true).r(12.8, 10.6, 6.2, 3.6, 'e', true).r(5, 15.2, 6.2, 3.4, 'z', true).r(12.8, 15.2, 6.2, 3.4, 'k', true); P.r(6, 5, 12, 4, 'a').r(8, 6.4, 8, 2.6, '.'); }, ['#a8683a', '#d8442c', '#e8b838']);
  def('warp38', (P) => { P.r(7.4, 2.4, 9.2, 19.4, 'a'); P.e(12, 11, 3.2, 3.2, 'e', true).e(12, 11, 1.8, 1.8, 'a', true).d(11.4, 10.4, 'e', 1.4, 1.4); P.l(9.4, 15.6, 14.6, 15.6, 'e', 1, true).l(12, 14, 12, 19.6, 'e', 1, true).l(9.4, 5.4, 14.6, 5.4, 'e', 1, true); }, ['#f2d36b', null, '#b02a20']);
  def('seed38', (P) => { P.dots(['.......ll.......', '...ll.lggG......', '..lgGlggG.......', '...gGgGG........', '....GgG.........', '.....gG.........', '....hnnN........', '...hnnqnN.......', '...nnnqnN.hnN...', '...nnnnNNhnnnN..', '...NnnNNqnnqnN..', '....NNN.qnnqnN..', '.........NnnN...', '..........NN....'], 0, 1); }, ['#b8ec70', null, null, { l: '#b8ec70', g: '#5cb04c', G: '#2c7438', h: '#f0c888', n: '#c88c48', N: '#8a5424', q: '#5c3414' }]);   // 種子：三顆種子，其中一顆發了芽
  def('po38', T('soul'), ['#8ac4f0', '#e8f6ff', '#ffffff']);
  def('tmap38', (P) => { sheet(P); P.e(3.2, 12, 1.8, 7.4, 'b').e(20.8, 12, 1.8, 7.4, 'b'); P.d(5.6, 15.6, 'n', 1.4, 1.4).d(8.2, 14.2, 'n', 1.4, 1.4).d(10.8, 12.8, 'n', 1.4, 1.4); P.l(13.6, 7.8, 18.4, 12.6, 'e', 1.6, true).l(18.4, 7.8, 13.6, 12.6, 'e', 1.6, true); }, ['#e8d0a0', '#c8a870', '#d83030']);
  // 沙漏之外：三粒砂＋仙勺
  def('key38:k1', vial, ['#e4f2fa', '#e8a040'], glint([[13, 3]], false));
  def('key38:k2', vial, ['#e4f2fa', '#e8ecf4'], glint([[13, 3]], false));
  def('key38:k3', vial, ['#e4f2fa', '#7ac8f0'], glint([[13, 3]], false));
  def('key38:k4', T('ladle'), ['#f0c850', '#fff0b0', '#ffffff'], glint([[1, 2], [14, 1]], true, '#fff8c8'));
  // 祕境寶物（劇情旗標）
  def('sec:mapMech', (P) => { sheet(P); P.e(12, 12, 4.4, 4.4, 'z', true).e(12, 12, 2.4, 2.4, 'a', true); P.d(11.2, 5.8, 'z', 1.5, 1.5).d(11.2, 16.8, 'z', 1.5, 1.5).d(5.8, 11.2, 'z', 1.5, 1.5).d(16.8, 11.2, 'z', 1.5, 1.5); }, ['#4a78c0']);
  def('sec:mapSword', (P) => { sheet(P); P.t(13, 19.6, 21, 19.6, 21, 11, '.'); P.l(6.6, 16.4, 15, 8, 'k', 1.3, true).l(6, 12.8, 9.6, 16.4, 'k', 1, true); }, ['#c8b898']);
  def('sec:mapStar', (P) => { sheet(P); P.l(6.4, 15, 10, 9.6, 'z', 0.7, true).l(10, 9.6, 15, 12.4, 'z', 0.7, true).l(15, 12.4, 17.6, 7.4, 'z', 0.7, true); P.d(5.6, 14.4, 'y', 1.6, 1.6).d(9.4, 8.8, 'y', 1.6, 1.6).d(14.4, 11.6, 'y', 1.6, 1.6).d(17, 6.6, 'y', 1.6, 1.6); }, ['#2a3a78']);
  def('sec:mapHulao', (P) => { sheet(P); P.r(7.6, 9, 8.8, 7.4, 'n', true); P.d(10.6, 12, 'k', 2.8, 4.4); P.l(6.6, 8.6, 17.4, 8.6, 'e', 1.4, true); }, ['#e0c890', null, '#c03028']);
  def('sec:mapIsle', (P) => { sheet(P); P.l(5, 15.6, 7.6, 14, 'u', 1, true).l(7.6, 14, 10, 15.6, 'u', 1, true).l(10, 15.6, 12.6, 14, 'u', 1, true); P.e(15.4, 10, 3.6, 2.2, 'g', true); P.d(14.6, 7, 'n', 1.4, 2); }, ['#d8bc88']);
  def('sec:mapXia', (P) => { sheet(P); P.l(5, 15.6, 7.6, 14, 'u', 1, true).l(7.6, 14, 10, 15.6, 'u', 1, true); P.e(15, 11, 3.6, 2.4, 'g', true); P.e(15, 8, 2.4, 1.6, 'e', true); }, ['#e8c0a8', null, '#e07a90']);
  def('sec:mechCore', (P) => { P.r(10.4, 1.6, 3.2, 4, 'a').r(10.4, 18.4, 3.2, 4, 'a').r(1.6, 10.4, 4, 3.2, 'a').r(18.4, 10.4, 4, 3.2, 'a'); P.l(5, 5, 19, 19, 'a', 3).l(19, 5, 5, 19, 'a', 3); P.e(12, 12, 7.4, 7.4, 'a'); P.e(12, 12, 3.8, 3.8, 'e', true).d(11, 11, 'z', 1.5, 1.5); }, ['#b88a48', null, '#5ae0f0'], glint([[14, 2]], false));
  def('sec:swordRelic', T('broken'), ['#c8d0dc', '#8a6a48', '#e0e8f0']);
  def('sec:starStone', T('crystal'), ['#8ab0f0', '#e0ecff', '#fff4a0'], glint([[1, 3], [14, 2], [13, 13]], true, '#ffffff'));
  def('sec:halberd', T('halberd'), ['#d8dce4', '#c03030', '#f0c040'], glint([[14, 2]], false));

  // ---------- 古玩（29 件） ----------
  const CUR = {
    oldcoin: ['coin', '#b89a50', '#6a6a30', '#d8c070'], sword: ['broken', '#a88a70', '#6a4028', '#c05030'], jadepend: ['pendant', '#6ad0a0', '#d04040', '#e8fff0'],
    statue: ['statue', '#aaa69e', '#7a766e', '#d8c070'], bronze: ['mirror', '#c09048', '#6aa088', '#f0e0b0'], inkstone: ['inkstone', '#4a4e5a', '#24242e', '#8a9aa8'],
    hairpin: ['hairpin', '#f0c050', '#e05050', '#70c0ff'], scrollart: ['scroll', '#efe2c0', '#8a4a2a', '#c03030'], vase: ['vase', '#f4f6fa', '#3a6ac8', '#3a6ac8'],
    foxjade: ['tail', '#f2f6ea', '#e08a40', '#d04040'], pearl: ['orb', '#e8eeff', '#c0a050', '#ffffff'], crystal: ['crystal', '#c8a8ff', '#8a6ad8', '#ffffff'],
    meteor: ['ore', '#5a5e70', '#9aa0c0', '#ff8a40'], tiger: ['tally', '#c0a040', '#7a6020', '#e8d080'], luban: ['lock', '#c89a5a', '#8a5a30', '#e8c890'],
    chessjade: ['gostone', '#eef4ea', '#2a2a30', '#9ad0b0'], windchime: ['bell', '#7aa88a', '#c0a050', '#e0f0e0'], lacquer: ['box', '#b02a2a', '#1c1c22', '#e8b840'],
    swordtassel: ['cord', '#d04040', '#e8b840', '#f6e0a0'], oldmenu: ['paper', '#e8d6a0', '#a03030', '#7a5a30'], foxmask: ['mask', '#f6f2ea', '#d04040', '#f0c040'],
    sundial: ['dial', '#b0a890', '#5a5040', '#e8dcc0'], tideshell: ['shell', '#f8d8c8', '#e09a8a', '#ffffff'], herbgourd: ['gourd', '#d8a040', '#c04040', '#6ab060'],
    inkpaint: ['picture', '#f2ead8', '#2a2a30', '#e090a0'], mechbird: ['bird', '#c08a50', '#8a5a30', '#5ad0ff'], soulbell: ['bell', '#7a5aa8', '#c0a050', '#c080ff'],
    starplate: ['disc', '#b88a40', '#3a3a70', '#fff0a0'], coral: ['coral', '#e04a4a', '#f08a80', '#ffd0c8'],
  };
  for (const k in CUR) { const [f, a, b, e] = CUR[k]; def('c38:' + k, f, [a, b, e], ['pearl', 'crystal', 'meteor', 'soulbell', 'starplate'].includes(k) ? glint([[14, 2]], false) : null); }

  // ---------- 客棧擺設（16 樣） ----------
  // 直式招牌：木框、底板、三個字
  const vsign = (P, L) => { P.r(6.4, 1.6, 11.2, 20.8, 'a'); P.r(8.2, 3.4, 7.6, 17.2, 'b'); for (const y of [4.6, 10.2, 15.8]) P.d(9.4, y, L, 5, 1).d(11.2, y + 1, L, 1.4, 2.6).d(9.4, y + 3.4, L, 5, 1); return P; };
  def('dec:sign', (P) => { vsign(P, 'z'); }, ['#a86c3c', '#5a3418', null, { z: '#f4e4c0' }]);
  // 洗碗台（v217 補上，原本裝潢清單裡只有它沒有圖示）：木槽裝水、槽裡一疊碗、旁邊掛一條布
  def('dec:sink', (P) => { P.dots(['......wwww......', '.....wbbbbW.....', '......wwwwW.....', '.....wwwwwwW....', '.....wbbbbbW....', '.w....WWWWW..w..', '..wbbwbbbbwbbb..', '.hhhhhhhhhhhhhn.', '.hnnnnnnnnnnnnN.', '.nNNNNNNNNNNNNN.', '.hnnnnnnnnnnnnN.', '..NNNNNNNNNNNN..', '..nN........nN..', '..nN........nN..'], 0, 1); }, ['#ffffff', null, null, { w: '#ffffff', b: '#6cc4f0', W: '#c8d4e4', h: '#dca868', n: '#a8743c', N: '#643c1c' }]);
  // 出菜盤（v245）：木托盤上兩個碗、一隻杓子
  def('dec:tray', (P) => { P.r(2.4, 12.4, 19.2, 6.6, 'a'); P.r(3.6, 11, 16.8, 3, 'b'); P.r(1.4, 13.6, 2.4, 3, 'A').r(20.2, 13.6, 2.4, 3, 'A'); P.e(8.4, 9.6, 4.2, 2.6, 'z').e(15.8, 9.6, 4.2, 2.6, 'z'); P.e(8.4, 8.4, 3, 1.4, 'e').e(15.8, 8.4, 3, 1.4, 'g'); }, ['#a86c3c', '#c8905a', '#d06a3a', { z: '#eef2f6', A: '#7a4c2a', g: '#6aa04a' }]);
  def('dec:goldsign', (P) => { vsign(P, 'y'); P.d(4.4, 18, 'e', 1.6, 4).d(18, 18, 'e', 1.6, 4); }, ['#e8b840', '#1e1a24', '#d03030', { y: '#f8d860' }], glint([[1, 3], [14, 2]], true, '#fff8c8'));
  def('dec:plant', (P) => { P.r(6.4, 16.4, 11.2, 5.4, 'b'); P.r(5.4, 15.6, 13.2, 1.8, 'b'); P.l(12, 16, 10.4, 10.4, 'n', 1.8).l(10.6, 11.6, 15.6, 9, 'n', 1.2); P.e(9, 8.6, 5.4, 3.4, 'a').e(16.4, 7.4, 4.6, 3, 'a').e(12.4, 5, 4, 2.6, 'a'); }, ['#4a9a4a', '#5a6a8a']);
  def('dec:lantern', (P) => { P.dots(['.......nn.......', '......nnnn......', '......YyyY......', '....hrrrrrrR....', '...hrrYeeYrrR...', '..hrrYeeeeYrrR..', '..hrrYeeeeYrrR..', '..hrrYeeeeYrrR..', '..rrrYeeeeYrRR..', '...rrrYeeYrRR...', '....RrrrrrRR....', '......YyyY......', '.......yy.......', '......y.Yy......'], 0, 1); }, ['#7c4c24', null, null, { n: '#7c4c24', Y: '#c8861c', y: '#ffd858', h: '#ff8c6c', r: '#e8402c', R: '#a82018', e: '#fff8c8' }]);   // 宮燈：紅紗大圓燈，下面垂著金色的穗子
  def('dec:stonelamp', (P) => { P.d(10.6, 1.6, 'a', 2.8, 2); P.t(4.6, 8.6, 19.4, 8.6, 12, 3.4, 'a'); P.r(7.6, 8.6, 8.8, 5.6, 'a'); P.d(9.8, 9.8, 'e', 4.4, 3.2); P.r(10.4, 14.2, 3.2, 4.6, 'a'); P.r(7.4, 18.6, 9.2, 3.2, 'a'); }, ['#a8a49a', null, '#ffc850']);
  def('dec:stonelion', (P) => {   // v201 重畫：捲毛、張嘴、頸上繫紅綢掛鈴鐺，跟門前擺的那對一樣
    P.dots(['................', '.....AhAhAh.....', '...AhaAaaAahA...', '..AhAhhhhhhAhA..', '..haAhhhhhhAah..', '.AhAhkkhhkkhAhA.', '.haAhkkhhkkhAah.', '.AhAhhhaahhhAhA.', '.haAhkkkkkkhAah.', '..AhAkzrrzkAhA..', '..haAkrrrrkAah..', '...RRRRyyRRRR...', '..ahhhaeyahhha..', '..ahhaaayaaaha..', '.AAAAAAAAAAAAAA.']);
  }, ['#b6b1a2', null, '#fff0b0', { A: '#7c776a', h: '#dcd8ca', k: '#3a342c', r: '#c03a30', R: '#d23a2c', y: '#e8b84a', z: '#ffffff' }]);
  def('dec:painting', (P) => { P.r(5.6, 3, 12.8, 18, 'z'); P.r(4, 2, 16, 1.8, 'n').r(4, 20.4, 16, 1.8, 'n'); P.t(6.6, 17.4, 10.6, 8.4, 14.6, 17.4, 'a', true).t(11, 17.4, 14.6, 11, 17.6, 17.4, 'b', true); P.d(14.6, 6, 'e', 2, 2); }, ['#4a7a6a', '#6a9ac0', '#d04040']);
  def('dec:screen', (P) => { P.r(2.6, 4, 5.6, 16, 'a').r(9.2, 4, 5.6, 16, 'a').r(15.8, 4, 5.6, 16, 'a'); P.r(3.6, 5.4, 3.6, 13, 'z', true).r(10.2, 5.4, 3.6, 13, 'z', true).r(16.8, 5.4, 3.6, 13, 'z', true); P.d(4.4, 8, 'e', 1.6, 1.6).d(11, 12, 'e', 1.6, 1.6).d(17.6, 9, 'e', 1.6, 1.6).d(11.4, 7, 'g', 1.4, 1.4).d(4.6, 14, 'g', 1.4, 1.4); }, ['#8a3a2a', null, '#f08ab0']);
  def('dec:study', (P) => { P.r(2.6, 13.6, 18.8, 3, 'a'); P.r(4, 16.4, 2.4, 5.4, 'A').r(17.6, 16.4, 2.4, 5.4, 'A'); P.r(4.6, 7.4, 3.4, 6.2, 'e').r(8, 8.6, 3, 5, 'g').r(11, 6.6, 3.2, 7, 'u'); P.r(15, 10, 6, 3.6, 'b'); P.d(15.8, 10.6, 'k', 1, 1).d(17.6, 10.6, 'k', 1, 1).d(19.4, 10.6, 'k', 1, 1); }, ['#8a5a30', '#c89a5a', '#c04040']);
  def('dec:shrine', (P) => { P.t(2.4, 8.4, 21.6, 8.4, 12, 2.4, 'b'); P.r(4.6, 8.4, 14.8, 12.6, 'a'); P.r(7.6, 10.4, 8.8, 8.6, 'k'); P.e(12, 15, 2.6, 3.6, 'y'); P.d(11.2, 11.4, 'y', 1.6, 1.6); P.r(3.4, 20.4, 17.2, 2, 'b'); }, ['#7a3a22', '#c03028']);
  def('dec:storyteller', (P) => { P.r(2.4, 12.6, 19.2, 3.4, 'a'); P.r(4, 15.6, 2.6, 6.2, 'A').r(17.4, 15.6, 2.6, 6.2, 'A'); P.r(5, 9.6, 4.6, 3, 'b'); P.t(12, 12.4, 13, 5, 21.4, 7.6, 'z').t(12, 12.4, 21.4, 7.6, 20, 12, 'z'); P.l(12, 12.4, 17, 6.4, 'n', 0.6, true).l(12, 12.4, 20.6, 9.6, 'n', 0.6, true); }, ['#a0603a', '#5a3018']);
  def('dec:vip', (P) => { P.r(3, 3, 18, 2.4, 'b'); P.r(3.6, 5.4, 16.8, 16.4, 'k'); P.t(3.6, 5.4, 11, 5.4, 3.6, 18, 'a').t(13, 5.4, 20.4, 5.4, 20.4, 18, 'a'); P.e(12, 16.6, 4, 1.6, 'n'); P.r(11.2, 17.4, 1.6, 4, 'n'); P.d(11, 9, 'y', 2, 2.4); }, ['#c03040', '#e8b840']);
  def('dec:rockery', (P) => { P.e(12, 20.4, 10, 2.6, 'u'); P.e(8.4, 13, 4.6, 7.4, 'a').e(15.4, 14.6, 4.4, 5.8, 'a').e(11.4, 6.6, 3.2, 3.4, 'a'); P.d(7.4, 11, 'k', 2, 2).d(15, 13.6, 'k', 1.6, 2).d(9.4, 16, 'k', 1.4, 1.4); P.e(19.4, 7.6, 2.6, 2, 'g').l(19, 9, 18.4, 13, 'n', 0.9); }, ['#9aa0a8', null, '#ffffff', { u: '#6ab0e0' }]);
  def('dec:lift', (P) => { P.dots(['.hhhhhhhhhhhhhn.', '.nNNNNNkkNNNNNN.', '.nN...kssk...nN.', '.nN....ss....nN.', '.nN....ss....nN.', '.nN...s..s...nN.', '.nN..s....s..nN.', '.nN..wgwrgw..nN.', '.nN.bbbbbbbB.nN.', '.nN.bBbBbBbB.nN.', '.nN.BbBbBbBB.nN.', '.nN..BBBBBB..nN.', '.nN..........nN.', '.nN..........nN.'], 0, 1); }, ['#dca868', null, null, { h: '#dca868', n: '#a8743c', N: '#643c1c', k: '#3c2818', s: '#d8c490', w: '#fff8e8', g: '#7cc450', r: '#e85040', b: '#d49c4c', B: '#8c5c24' }]);   // 拉繩吊籃：木架子、滑輪、繩子吊著一籃菜
  def('dec:stage', (P) => { P.t(1.4, 8, 22.6, 8, 12, 2.4, 'b'); P.r(3.6, 8, 2.4, 12, 'b').r(18, 8, 2.4, 12, 'b'); P.r(6, 8.6, 12, 4, 'a').t(6, 12.4, 9.6, 12.4, 6, 18, 'a').t(14.4, 12.4, 18, 12.4, 18, 18, 'a'); P.r(1.8, 19.6, 20.4, 2.6, 'n'); }, ['#d04040', '#7a2a1a']);
  def('dec:hotspring', (P) => { P.e(12, 16.4, 9.4, 4.6, 'u'); P.e(3.4, 15, 2.6, 2.4, 'm').e(20.6, 15.8, 2.6, 2.4, 'm').e(12, 20.6, 3.2, 1.8, 'm'); P.d(8, 14.6, 'w', 2.6, 1).d(13, 16.4, 'w', 3, 1); }, ['#6ab8e0', null, '#ffffff', { u: '#70c4e8', w: '#d8f2ff' }],
    (g) => { g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y] of [[5, 1], [4, 2], [5, 3], [4, 4], [5, 5], [8, 0], [9, 1], [8, 2], [9, 3], [8, 4], [9, 5], [11, 2], [12, 3], [11, 4], [12, 5]]) g.fillRect(x, y, 1, 1); });

  // ---------- 介面：分頁、戰法、解鎖、技能鎖 ----------
  def('tab:menu', (P) => { P.l(13.6, 2.4, 20.4, 10.4, 'n', 1.2).l(16, 2, 21.8, 9.4, 'n', 1.2); P.e(12, 12.4, 8.2, 4.2, 'z'); P.e(12, 14.6, 9.4, 6.4, 'a'); P.r(0, 0, 24, 13.4, '.'); P.e(12, 12.6, 8.4, 3.6, 'z'); P.l(13.6, 2.4, 18, 7.6, 'n', 1.2).l(16, 2, 19.6, 6.6, 'n', 1.2); P.r(9, 19.6, 6, 2.2, 'a'); P.d(8, 15.4, 'e', 8, 1.2); }, ['#c84838', null, '#f0c040']);
  def('tab:market', T('basket'), ['#c8964a', '#e04848', '#58b04a']);
  def('tab:staff', T('people'), ['#4a7ac8', '#e8c8a0', '#c04040']);
  def('tab:farm', T('sprout'), ['#58b04a', '#9a6438', '#a8e070']);
  def('tab:explore', (P) => { P.t(0.8, 20.6, 9, 5.6, 17.2, 20.6, 'a').t(8.4, 20.6, 16.4, 8.6, 23.4, 20.6, 'b'); P.t(7.2, 8.8, 9, 5.6, 10.8, 8.8, 'z', true); P.t(15, 11.2, 16.4, 8.6, 17.8, 11.2, 'z', true); P.d(18.4, 2.6, 'y', 3, 3); }, ['#5a9a5a', '#4a7aa8']);
  def('tab:research', T('stove'), ['#b8603a', '#5a3020', '#ffb030']);
  def('tab:inn', T('house'), ['#c04030', '#e8d8b8', '#f0c040']);
  def('tab:story', T('book'), ['#6a4ab0', '#f0e0c0', '#f0c040']);
  def('tac:balanced', (P) => { P.e(12, 12, 9.2, 9.2, 'z'); recolor(P, 'k', (x, y) => { const up = (x - 12) ** 2 + (y - 7.4) ** 2 < 4.6 ** 2, dn = (x - 12) ** 2 + (y - 16.6) ** 2 < 4.6 ** 2; return dn || (x > 12 && !up); }, true); P.e(12, 7.4, 1.6, 1.6, 'k', true).e(12, 16.6, 1.6, 1.6, 'z', true); }, ['#e8e0d0'], null);
  def('tac:assault', T('swords'), ['#e8eef6', '#e0a030', '#e04020', { A: '#7a3020' }]);
  def('tac:guard', T('shield'), ['#4a7ac0', '#e8b840', '#ffffff']);
  def('tac:break', T('bolt'), ['#f0d040', '#e07020', '#ffffff']);
  def('ul:main', T('scroll'), ['#e8d6a8', '#b02a20', '#f0c040']);
  def('ul:side', T('tome'), ['#4a7ac8', '#f0e0c0', '#f0c040']);
  def('ul:map', T('map'), ['#d8c090', '#6a4aa0', '#d03030']);
  def('ul:new', T('sparkle'), ['#f4cc48', '#fff4b0', '#ffffff']);
  def('ui:lock', T('lock'), ['#a0a4ac', '#6a6e78', '#e8b840']);

  // ---------- 頂欄：季節、天氣、節日 ----------
  def('ss:0', (P) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; P.e(12 + 5.6 * Math.cos(a), 12 + 5.6 * Math.sin(a), 3.8, 3.8, 'a'); } P.e(12, 12, 2.6, 2.6, 'b', true); P.d(11.4, 11.4, 'e', 1.4, 1.4); }, ['#f4a0c0', '#f0d050', '#e05a80']);
  def('ss:1', (P) => { P.e(12, 19.4, 10, 3, 'b'); P.e(12, 10.4, 3.2, 6.6, 'a').e(7, 13, 3.2, 4.8, 'a').e(17, 13, 3.2, 4.8, 'a'); P.d(11.4, 6.4, 'w', 1.4, 3); }, ['#f590b0', '#4aa050']);
  def('ss:2', (P) => { P.t(12, 1.6, 7.4, 12, 16.6, 12, 'a').t(2.4, 7.4, 12, 12.4, 8, 17.4, 'a').t(21.6, 7.4, 12, 12.4, 16, 17.4, 'a').t(12, 8.4, 6.4, 17, 17.6, 17, 'a'); P.l(12, 14, 12, 22.4, 'b', 1.3); P.l(12, 5, 12, 15, 'A', 0.6, true); }, ['#e8602c', '#8a4a20']);
  def('ss:3', (P) => { P.l(12, 2, 12, 22, 'a', 1.6).l(3.4, 7, 20.6, 17, 'a', 1.6).l(3.4, 17, 20.6, 7, 'a', 1.6); P.l(9.6, 3.4, 12, 5.6, 'a', 1.2).l(14.4, 3.4, 12, 5.6, 'a', 1.2).l(9.6, 20.6, 12, 18.4, 'a', 1.2).l(14.4, 20.6, 12, 18.4, 'a', 1.2); P.e(12, 12, 2.2, 2.2, 'w'); }, ['#a8d4ff']);
  def('wx:sunny', (P) => { P.dots(['.......yy.......', '.......yy.......', '..y..........y..', '...y..yyyy..y...', '.....ywwyyy.....', '....ywwyyyyf....', '.yy.ywyyyyyf.yy.', '.yy.yyyyyyff.yy.', '....yyyyyyff....', '.....yyyfff.....', '...y..ffff..Y...', '..y..........Y..', '.......YY.......', '.......YY.......'], 0, 1); }, ['#f8c838', null, null, { y: '#f8c838', w: '#fff4b0', f: '#f0a028', Y: '#e09020' }]);   // 太陽：八道光芒縮在框裡，不會碰到畫布的邊
  // v201：雲重畫（原本像一顆馬鈴薯）；雨、雪直接點上去，不描黑邊
  const CLOUD = ['......www.......', '....wwwwwa......', '..wwwwwwwwa.w...', '.wwwwwwwwaawwa..', 'wwwwwwwwaaawwaa.', 'wwaaawwaaaaaaaab', 'aaaaaaaaaaaabbbb', '.bbbbbbbbbbbbbb.'];
  const px = (pts) => (g) => { for (const [x, y, c, w, h] of pts) { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); } };
  def('wx:cloudy', (P) => { P.dots(CLOUD.map((s) => '.' + s.slice(0, 14)), 0, 4); }, ['#d4dce6', '#9aa8ba', null, { w: '#ffffff' }]);
  def('wx:rain', (P) => { P.dots(CLOUD.map((s) => '.' + s.slice(0, 14)), 0, 1); }, ['#a8b4c4', '#6e7e94', null, { w: '#d4dce6' }], px([[4, 10, 1], [8, 10, 1], [12, 10, 1], [6, 13, 1], [10, 13, 1]].flatMap(([x, y]) => [[x, y, '#8cc8ff', 1, 2], [x - 1, y + 2, '#4a8ce0', 1, 1]])));
  def('wx:snow', (P) => { P.dots(CLOUD.map((s) => '.' + s.slice(0, 14)), 0, 1); }, ['#c8d2de', '#94a4b8', null, { w: '#f4f8fc' }], px([[3, 11], [8, 12], [13, 11], [5, 14], [11, 14]].flatMap(([x, y]) => [[x - 1, y, '#a8d0f4', 3, 1], [x, y - 1, '#a8d0f4', 1, 3], [x, y, '#ffffff']])));
  def('fest:1-5', (P) => { P.dots(['.nnnnnnnnnnnnnN.', '....N......N....', '....N......N....', '...YyyY....N....', '..hrrrrR..YyY...', '.hrryyrrRHggggG.', '.hryeeyrRgyeeyG.', '.rryeeyrRgyeeyG.', '.rryeeyrRgyeeyG.', '.rrryyrrRGggggG.', '..rrrrrR..YyY...', '...YyyY....y....', '....yy.....g....', '....rr.....g....'], 0, 1); }, ['#9c6430', null, null, { n: '#9c6430', N: '#64401f', Y: '#c8861c', y: '#ffe070', h: '#ff8c70', r: '#ec4434', R: '#a82820', H: '#ffd080', g: '#f8a038', G: '#c06820', e: '#fff8c8' }]);   // 元宵：竹竿上掛著一紅一黃兩盞花燈
  def('fest:3-3', (P) => { P.t(12, 2, 4, 10, 20, 10, 'a').t(4, 10, 20, 10, 12, 17.4, 'a'); P.l(12, 2.6, 12, 16.6, 'b', 0.7, true).l(4.6, 10, 19.4, 10, 'b', 0.7, true); P.l(12, 17.4, 13.6, 20, 'e', 1).l(13.6, 20, 12, 22.6, 'e', 1); P.d(14, 19.4, 'e', 1.6, 1.4); }, ['#5ab0e0', '#e8f4ff', '#e04848']);
  def('fest:5-5', (P) => { P.t(12, 2.6, 2.8, 20.6, 21.2, 20.6, 'a'); P.l(12, 2.6, 8.6, 20.6, 'b', 0.8, true).l(12, 2.6, 15.6, 20.6, 'b', 0.8, true); P.l(5.4, 15, 18.6, 15, 'e', 1.4, true); }, ['#5aa048', '#3a7a30', '#e8d6a0']);
  def('fest:7-7', (P) => { P.e(12, 20.4, 10.4, 6.6, 'a').e(12, 21.4, 7.4, 4.2, '.').r(0, 20.4, 24, 4, '.'); star4(P, 5.6, 6, 4.4, 'b'); star4(P, 18.4, 6, 4.4, 'e'); P.d(11, 10, 'z', 2, 2); }, ['#c8a0e0', '#f590b0', '#80b8f0']);
  def('fest:8-10', (P) => { P.e(12, 12.4, 9.6, 9.4, 'a'); P.e(12, 12.4, 6.6, 6.4, 'b', true); P.e(12, 12.4, 3.4, 3.2, 'a', true); P.d(11, 11.4, 'A', 2, 2); }, ['#d8984a', '#ecbc6c']);
  def('fest:9-9', (P) => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; P.l(12, 12, 12 + 8.6 * Math.cos(a), 12 + 8.6 * Math.sin(a), 'a', 2.6); } P.e(12, 12, 3.2, 3.2, 'b'); }, ['#f4c430', '#e07a20']);
  def('fest:12-8', (P) => { P.e(12, 13.4, 9.6, 7.4, 'b'); P.r(0, 0, 24, 12.6, '.'); P.e(12, 12.6, 9, 2.8, 'a'); P.d(8.6, 11.6, 'e', 1.6, 1.6).d(13, 12.4, 'e', 1.6, 1.6).d(15.6, 11.2, 'n', 1.6, 1.6).d(10.6, 13, 'y', 1.4, 1.4); P.r(9, 20, 6, 2, 'b'); P.l(8, 3, 7.4, 8, 'z', 1, true).l(13, 2, 12.4, 8, 'z', 1, true); }, ['#ead8b4', '#c04a3a', '#8a2a2a']);

  // ---------- 古玩童的貨、外出地點 ----------
  def('kid:rare', T('basket'), ['#b8884a', '#d04848', '#f0c040']);
  def('kid:tool', T('tools'), ['#a0a8b4', '#9a6438', '#f0c040']);
  def('kid:weapon3', T('sword'), ['#7fd0b0', '#d8b060', '#ff5a5a'], null, 1);
  def('kid:weapon4', T('sword'), ['#c0a0f4', '#f2d070', '#5ad0ff'], glint([[14, 2]], false), 1);
  def('kid:trinket', T('pendant'), ['#6ad0a0', '#e8b840', '#ffffff']);
  def('kid:recipe', T('tome'), ['#a03a2a', '#f0e0c0', '#f0c040']);
  // 夜裡的祕境
  def('ar:market', T('cart'), ['#c08a50', '#e04848', '#f0c040']);
  def('ar:river', T('wave'), ['#4a9ae0', '#c8ecff', '#ffffff']);
  def('ar:quarry', T('ore'), ['#9a9488', '#c8c0b0', '#f0c040']);
  def('ar:tomb', (P) => { P.e(12, 7.6, 5.6, 3.8, 'a').r(6.4, 7.6, 11.2, 12, 'a'); P.r(3.4, 19, 17.2, 3, 'b'); P.l(9.6, 10.6, 14.4, 10.6, 'k', 0.9, true).l(12, 9, 12, 16, 'k', 0.9, true); P.e(4.4, 17.4, 2, 1.6, 'g').e(19.6, 17.6, 2, 1.4, 'g'); }, ['#9a9aa4', '#6a6a72']);
  def('ar:fox', T('fox'), ['#f0a050', '#fff4e0', '#e04848']);
  def('ar:mech', T('gear'), ['#b88a48', '#6a5030', '#5ad0ff']);
  def('ar:sword', T('swords'), ['#c8d0dc', '#8a6a48', '#6ad0ff']);
  def('ar:star', T('star8'), ['#f4cc48', '#fff4b0', '#ffffff'], glint([[1, 2], [14, 13]], false));
  def('ar:hulao', T('tower'), ['#a87a50', '#c03028', '#f0c040']);
  def('ar:xia', T('island'), ['#f0a0b0', '#58b04a', '#fff0a0']);
  def('ar:guixu', T('swirl'), ['#2a5aa8', '#7ac0f0', '#ffffff']);
  def('ar:jing', T('mirror'), ['#c8d4e8', '#6a7ab0', '#ffffff'], glint([[14, 2]], false));
  // 白天的採集地
  def('lc:bamboo', (P) => { for (const [x, h] of [[6, 2], [12, 4.4], [17.6, 1.6]]) { P.r(x - 1.6, h, 3.2, 21 - h, 'a'); for (let y = h + 4; y < 20; y += 5) P.r(x - 2, y, 4, 1, 'A'); } P.e(9.4, 6, 2.6, 1.2, 'b').e(15, 9, 2.6, 1.2, 'b').e(20.6, 5, 2.4, 1.1, 'b'); }, ['#6ab04a', '#3e8a3a']);
  def('lc:creek', (P) => { P.dots(['.....gggsbbs....', '...llggsbbBsgg..', '..lggggsbwBsggG.', '..ggmgsbbBsggGg.', '.lgmMgsbbBsgggG.', '.ggggggsbwbsggG.', '.gGggggsbbbBsgG.', '.gggGgggsbbBsgG.', '.ggggmgsbwbBsGG.', '.gGgmMsbbbBsggG.', '..gggsbbwBBsgG..', '..GGgsbbbBsgGG..', '...GGsbbBsGGG...', '.....GGGGGG.....'], 0, 1); }, ['#84c058', null, null, { g: '#84c058', s: '#e4cc94', b: '#58b4ec', l: '#b4e070', B: '#3478c0', w: '#dcf4ff', G: '#4c8c3c', m: '#b4b8bc', M: '#74808c' }]);   // 溪邊：從上面看的一條小溪，兩邊是沙岸、草地和石頭
  def('lc:mist', T('fog'), ['#b8c4cc', '#e0e8ee', '#ffffff']);
  def('lc:fire', T('volcano'), ['#8a5a48', '#ff7a30', '#ffe070']);
  def('lc:snow', (P) => { P.t(0.8, 20.6, 9, 4.6, 17.2, 20.6, 'a').t(8.4, 20.6, 16.4, 7.6, 23.4, 20.6, 'a'); P.t(6.4, 9.4, 9, 4.6, 11.6, 9.4, 'z').t(14.4, 11.4, 16.4, 7.6, 18.4, 11.4, 'z'); P.d(3, 4, 'z', 1.4, 1.4).d(20, 3, 'z', 1.4, 1.4); }, ['#7a8ab0', null, null, { z: '#ffffff' }]);
  def('lc:cave', (P) => { P.e(12, 14, 10.4, 9.6, 'a'); P.r(0, 20.6, 24, 4, '.'); P.e(12, 16.4, 5, 6.4, 'k'); P.r(6, 20.6, 12, 2, '.'); P.d(5, 9, 'b', 2, 2).d(17, 7.6, 'b', 2, 2); P.d(11, 17, 'e', 2, 2); }, ['#8a7a68', '#a89a88', '#7ae0f0']);
  def('lc:north', T('flag'), ['#c03028', '#8a6438', '#f0c040']);
  def('lc:isle', T('island'), ['#e8d090', '#58b04a', '#4a8ce0']);
  def('lc:xia', T('peach'), ['#f8a8b8', '#58b04a', '#ffffff']);
  // 支線的「請吃一道菜」：照菜名猜盤子的樣子、照第一樣食材上色
  const QD_COL = { tofu: '#f4efe0', rice: '#f6f2e8', wine: '#f0dca0', tea: '#a8c868', fish: '#d0d8e0', pork: '#e8a090', chicken: '#f0d0a0', veg: '#78c050', mushroom: '#a87a50', egg: '#f8d860', peach: '#f8a8b0', osmanthus: '#f0c040', honey: '#f0b040', lotus: '#f0c0c8', shrimp: '#f08a60', duck: '#c87a48', beef: '#a8503a', lamb: '#c8806a', crab: '#e8603a', redbean: '#a04040', dates: '#b03a2a', ginseng: '#e8c890', bamboo: '#d8d890', flour: '#f4ecd8', glutinous: '#f8f4ec', sugar: '#fff0f0' };
  I38.qdCat = (name) => /粥|羹|湯/.test(name) ? '湯羹' : /酒|茶|飲/.test(name) ? '茶酒' : /飯|麵/.test(name) ? '飯麵' : /糕|餅|團|包|餃|酥|點/.test(name) ? '點心' : /燉|蒸|煲/.test(name) ? '蒸燉' : /烤|燒|串/.test(name) ? '燒烤' : /甜|蜜|糖/.test(name) ? '甜品' : '炒菜';
  I38.qd = (key) => {
    if (typeof QUEST_DISHES === 'undefined' || !QUEST_DISHES[key]) return null;
    const k = 'qd:' + key;
    if (!ICON38[k]) {
      const d = QUEST_DISHES[key], cat = I38.qdCat(d.name), first = Object.keys(d.ing || {})[0];
      ICON38[k] = { canvas: () => {
        const col = QD_COL[first] || ['#e8a060', '#d0c060', '#a0c060', '#e07a7a'][d.name.length % 4];
        return PX.fromRows(DISH_ROWS[cat] || DISH_ROWS['炒菜'], { f: col, F: PX.shade(col, -0.25), o: cat === '燒烤' ? '#6a4020' : '#3a2418', b: cat === '湯羹' ? '#5a7ab0' : cat === '蒸燉' ? '#8a4a2a' : '#a0603a', w: '#f8f4ec', s: '#c8d0d8', y: '#f0c040' });
      } };
    }
    return k;
  };

  // 接上 ItemIcon：ICON38 裡有的 key 用這裡的畫法
  if (typeof ItemIcon !== 'undefined') {
    const c0 = Layers.below('ItemIcon.canvas', 'v38icons', ItemIcon);
    Layers.add('ItemIcon.canvas', 'v38icons', function (key) { return ICON38[key] ? I38.canvas(key) : c0.apply(this, arguments); }, ItemIcon);
  }
})();

// ---------- 接到畫面上 ----------
if (typeof window !== 'undefined') Boot.onLoad(function () {
  if (typeof document === 'undefined' || typeof ItemIcon === 'undefined') return;
  const H = (k, s, c) => I38.img(k, s, c);
  const frag = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };
  const EMO = /^[\u{1F000}-\u{1FFFF}☀-➿⬀-⯿️‍]+\s*/u;
  // 拿掉開頭的表情符號（還是文字，或已經被換成 img.emo）
  const dropLead = (el) => {
    const n = el.firstChild; if (!n) return;
    if (n.nodeType === 1 && n.matches('img.emo')) { n.remove(); const t = el.firstChild; if (t && t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/^\s+/, ''); }
    else if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(EMO, '');
  };
  const pre = (el, html) => { if (html) el.insertBefore(frag(html), el.firstChild); };
  const txt = (el) => (el.textContent || '').trim();
  const altOf = (el) => { const i = el.querySelector('img.emo'); return (i && i.alt) || txt(el); };
  const by = (obj, f) => { const m = {}; for (const k in obj) m[f(obj[k], k)] = k; return m; };

  // —— 藥品 ——
  const potKey = (k) => ICON38['pot:' + k] ? 'pot:' + k : 'pot:unk';
  if (typeof UI !== 'undefined' && UI.potionIcon) {
    const pi0 = Layers.below('UI.potionIcon', 'v38icons', UI);
    Layers.add('UI.potionIcon', 'v38icons', function (k) { return H(potKey(k), 24, 'pot38') || pi0.apply(this, arguments); }, UI);
  }
  const PNAME = () => (I38._pn = I38._pn || by(POTIONS, (p) => p.name));
  const potRe = () => (I38._pr = I38._pr || new RegExp(`(${Object.keys(PNAME()).sort((a, b) => b.length - a.length).join('|')})(?=×)`, 'g'));
  const potText = (el) => { el.innerHTML = el.innerHTML.replace(potRe(), (m) => H(potKey(PNAME()[m]), 16, 'in38') + m); };

  // —— 戰鬥狀態 ——
  if (typeof Brew !== 'undefined' && Brew.stLine && typeof BREW_STATUS !== 'undefined') {
    const sl0 = Layers.below('Brew.stLine', 'v38icons', Brew);
    Layers.add('Brew.stLine', 'v38icons', function () {
      let h = sl0.apply(this, arguments);
      if (h) for (const k in BREW_STATUS) h = h.split(` ${BREW_STATUS[k].name}（`).join(` ${H('st:' + k, 16, 'in38')}${BREW_STATUS[k].name}（`);
      return h;
    }, Brew);
  }

  // —— 出手順序：妖物換成小圖 ——
  if (typeof Explore !== 'undefined' && Explore.orderHTML) {
    const oh0 = Layers.below('Explore.orderHTML', 'v38icons', Explore);
    Layers.add('Explore.orderHTML', 'v38icons', function (b) {
      const h = oh0.apply(this, arguments);
      if (!h || !b || !b.order || typeof Bestiary === 'undefined' || !Bestiary.sprite) return h;
      const foes = b.order.filter((u) => !u.id);
      let i = 0;
      return h.replace(/(<span class="eo foe[^>]*>)([^<]*)(<\/span>)/g, (m, a, t, c) => {
        const u = foes[i++], x = u && u.x, id = x && (x.id || (x.d && x.d.id));
        if (!id || !ENEMIES[id]) return m;
        try { return `${a}<img class="eo38" src="${Bestiary.sprite(id, 1)}" alt="${t}">${c}`; } catch (e) { return m; }
      });
    }, Explore);
  }

  // —— 得到東西時跳出的大圖 ——
  if (typeof Fanfare !== 'undefined' && Fanfare.show) {
    const s0 = Layers.below('Fanfare.show', 'v38icons', Fanfare);
    const big = (o) => {
      if (!o || !o.name || (typeof o.icon === 'string' && o.icon.charAt(0) === '<')) return null;
      if (typeof FABAO !== 'undefined') for (const k in FABAO) if (FABAO[k].name === o.name) return H('f38:' + k, 56, 'ff38');
      if (typeof RELICS !== 'undefined') for (const k in RELICS) if (RELICS[k].name === o.name) return H('r38:' + k, 56, 'ff38');
      if (o.kind === 'gear') {
        if (typeof WEAPONS !== 'undefined') for (const k in WEAPONS) if (WEAPONS[k].name === o.name) return ItemIcon.img('w:' + k, 56, 'ff38');
        if (typeof TRINKETS !== 'undefined') for (const k in TRINKETS) if (TRINKETS[k].name === o.name) return ItemIcon.img('t:' + k, 56, 'ff38');
      }
      return null;
    };
    Layers.add('Fanfare.show', 'v38icons', function (o) { try { const ic = big(o); if (ic) arguments[0] = Object.assign({}, o, { icon: ic }); } catch (e) { Dbg.err(e); } return s0.apply(this, arguments); }, Fanfare);
  }

  // —— 其他：畫面一更新就補上圖示 ——
  const R = [];
  const rule = (sel, fn) => R.push([sel, fn]);
  rule('span.potion-ic', (el) => { const k = [...el.classList].find((c) => c !== 'potion-ic'); el.replaceWith(frag(H(potKey(k), 24, 'pot38'))); });
  rule('button[data-op="tactic"], button[data-act="r134set"][data-k="tactic"]', (el) => pre(el, ICON38['tac:' + el.dataset.v] ? H('tac:' + el.dataset.v, 16, 'in38') : ''));
  rule('.fb-ic, .fb-chip i', (el) => {
    const t = txt(el); let k = null;
    if (typeof FABAO !== 'undefined') for (const x in FABAO) if (FABAO[x].icon === t) k = x;
    if (k) { el.innerHTML = H('f38:' + k, el.classList.contains('fb-ic') ? 28 : 16); el.classList.add('i38w'); }
  });
  rule('.relic-ico', (el) => {
    const t = altOf(el); let k = null;
    if (t === '符') k = 'warp38';
    else if (typeof RELICS !== 'undefined') for (const x in RELICS) if (RELICS[x].icon === t) k = 'r38:' + x;
    if (k) { el.removeAttribute('style'); el.innerHTML = H(k, 28); el.classList.add('i38w'); }
  });
  rule('.kit-ico', (el) => { const t = altOf(el); if (typeof DUEL_KIT !== 'undefined') for (const x in DUEL_KIT) if (DUEL_KIT[x].icon.replace(/️/g, '') === t.replace(/️/g, '')) { el.innerHTML = H('k38:' + x, 28); el.classList.add('i38w'); } });
  rule('.po-ic', (el) => { el.innerHTML = H('po38', 18); el.classList.add('i38w'); });
  rule('.ul-ic', (el) => { const k = { '主': 'ul:main', '支': 'ul:side', '境': 'ul:map' }[txt(el)] || 'ul:new'; el.innerHTML = H(k, 24); el.classList.add('i38w'); });
  rule('.c32-lock', (el) => { el.innerHTML = H('ui:lock', 14); el.classList.add('i38w'); });
  rule('.fin-key', (el) => {
    const L = [...el.parentNode.querySelectorAll('.fin-key')], e = typeof FINAL_KEYS !== 'undefined' && FINAL_KEYS[L.indexOf(el)];
    if (e) { dropLead(el); pre(el, H('key38:' + e.k, 16, 'in38')); }
  });
  rule('.sec-items .ex-chip', (el) => {
    const t = txt(el);
    if (t.includes('藏寶圖')) { dropLead(el); pre(el, H('tmap38', 16, 'in38')); return; }
    if (!I38._sec) { I38._sec = {}; for (const [f, n] of [['mapMech', '偃師機關圖'], ['mapSword', '劍冢殘圖'], ['mapStar', '星圖'], ['mapHulao', '虎牢關圖'], ['mapIsle', '舊海圖'], ['mapXia', '流霞海圖'], ['mechCore', '偃甲心核'], ['swordRelic', '無名斷劍'], ['starStone', '瑤光星石'], ['halberd', '方天畫戟']]) I38._sec[n] = 'sec:' + f; }
    if (I38._sec[t]) pre(el, H(I38._sec[t], 16, 'in38'));
  });
  rule('.ex-add small', (el) => { if (txt(el) === '定身') pre(el, H('st:stun', 14, 'in38')); });
  rule('#tabs .tab[data-tab]', (el) => { if (!el.classList.contains('locked') && ICON38['tab:' + el.dataset.tab]) pre(el, H('tab:' + el.dataset.tab, 16, 'tab38')); });
  rule('.tb-item.date span', (el) => {
    const t = txt(el);
    if (el.classList.contains('fest')) {
      if (typeof FESTIVALS !== 'undefined') for (const k in FESTIVALS) if (FESTIVALS[k].name === t && ICON38['fest:' + k]) pre(el, H('fest:' + k, 14, 'in38'));
      return;
    }
    const m = t.match(/^([春夏秋冬])・(.+)$/); if (!m) return;
    let wk = null; if (typeof WEATHERS !== 'undefined') for (const k in WEATHERS) if (WEATHERS[k].name === m[2]) wk = k;
    el.innerHTML = `${H('ss:' + '春夏秋冬'.indexOf(m[1]), 14, 'in38')}${m[1]}・${wk && ICON38['wx:' + wk] ? H('wx:' + wk, 14, 'in38') : ''}${m[2]}`;
  });
  rule('.q-steps small', (el) => {
    const m = txt(el).match(/^要準備：請吃「(.+?)」/); if (!m || typeof QUEST_DISHES === 'undefined') return;
    const key = Object.keys(QUEST_DISHES).find((k) => QUEST_DISHES[k].name === m[1]), ik = key && I38.qd(key);
    if (ik) el.innerHTML = el.innerHTML.replace('要準備：', '要準備：' + H(ik, 16, 'in38'));
  });
  // 古玩童：貨品一列一個圖示（付款用的古玩，v168 起在 Kid.payHTML 自己帶圖）
  const KID_IC = { doll189: 'pot:tijie', warp: 'warp38', s_warp: 'warp38', pill: 'pot:pill', elixir: 'pot:elixir', qi: 'pot:qipill', rare: 'kid:rare', po: 'po38', s_po: 'po38', tmap: 'tmap38', s_map: 'tmap38', seed: 'seed38', regret: 'r38:pill', s_glass: 'r38:glass', tool: 'kid:tool', s_tool: 'kid:tool', weapon: 'kid:weapon3', s_weapon: 'kid:weapon4', trinket: 'kid:trinket', s_recipe: 'kid:recipe' };
  rule('.kid-modal .shop-list', (el) => {
    if (typeof Kid === 'undefined' || !Kid.offers) return;
    const offers = Kid.offers().filter((o) => Kid.def(o)), rows = el.querySelectorAll('.kid-item');
    rows.forEach((row, i) => {
      const o = offers[i]; if (!o) return;
      const h = o.t ? ItemIcon.img('t:' + o.t, 24) : o.k === 'stone' ? iconImg('stone', 24) : o.k === 's_herb' ? iconImg('ginseng', 24) : KID_IC[o.k] ? H(KID_IC[o.k], 24) : '';
      pre(row, h);
    });
  });
  // 客棧頁：古玩、擺設
  rule('.shop-item', (el) => {
    const sell = el.querySelector('button[data-act="sellCurio"]');
    if (sell) {
      const id = G.curios[+sell.dataset.i], img = el.querySelector(':scope > img.pxicon');
      if (id && ICON38['c38:' + id]) { if (img) img.replaceWith(frag(H('c38:' + id, 24))); else pre(el, H('c38:' + id, 24)); }
      return;
    }
    if (typeof DECORS === 'undefined') return;
    const buy = el.querySelector('button[data-act="buyDecor"]');
    let id = buy && buy.dataset.id;
    if (!id && el.classList.contains('owned')) { const b = el.querySelector(':scope > div > b, .dec166-h > b'), d = b && DECORS.find((x) => x.name === txt(b)); id = d && d.id; }
    if (id && ICON38['dec:' + id]) pre(el, H('dec:' + id, 24, 'dec38'));
  });
  // 圖鑑的掉落物
  rule('.bx-detail li.ok', (el) => {
    if (typeof Bestiary === 'undefined' || !Bestiary.sel || !ENEMIES[Bestiary.sel]) return;
    const t = txt(el), x = Bestiary.dropList(Bestiary.sel).find((d) => t.startsWith(d.name));
    if (!x) return;
    const k = x.k, h = k.startsWith('i:') ? ingImg(k.slice(2), 16, 'in38') : k === 'money' ? iconImg('coin', 16, 'in38') : k === 'stone' ? iconImg('stone', 16, 'in38') : k.startsWith('p:') ? H(potKey(k.slice(2)), 16, 'in38') : k === 'warp' ? H('warp38', 16, 'in38') : k === 'seed' ? H('seed38', 16, 'in38') : '';
    pre(el, h);
  });
  // 魄商店：換物
  rule('button.po-good', (el) => { const k = { warp: 'warp38', elixir: 'pot:elixir', seed: 'seed38', pill: 'r38:pill' }[el.dataset.id]; if (k) { dropLead(el); pre(el, H(k, 18, 'in38')); } });
  // 出發設定：隨身藥品、縮地符
  rule('.p33-row', (el) => {
    const k = el.querySelector('.p33-k'), v = el.querySelector('.p33-v'); if (!k) return;
    if (txt(k) === '藥品' && v) potText(v);
    else if (typeof WARP !== 'undefined' && txt(k).startsWith(WARP.name)) pre(k, H('warp38', 16, 'in38'));
  });
  rule('.ex-pp-row.sub', (el) => { if (txt(el).startsWith('隨身藥品：')) potText(el); });
  // 外出：祕境與採集地
  rule('button.spot[data-op="area"]', (el) => { const k = 'ar:' + el.dataset.id, img = el.querySelector(':scope > img.pxicon'); if (img && ICON38[k]) img.replaceWith(frag(H(k, 32))); });
  rule('.loc', (el) => {
    const b = el.querySelector('[data-loc]'), main = el.querySelector(':scope > .loc-main'); if (!main) return;
    let id = b && b.dataset.loc;
    if (!id && typeof LOCATIONS !== 'undefined') { const nm = main.querySelector('b'), l = nm && LOCATIONS.find((x) => x.name === txt(nm)); id = l && l.id; }
    if (id && ICON38['lc:' + id]) pre(el, H('lc:' + id, 32, 'loc38'));
  });

  const ALL = R.map((r) => r[0]).join(',');
  const run = (el) => { if (el.__i38) return; el.__i38 = 1; for (const [s, fn] of R) if (el.matches(s)) { try { fn(el); } catch (e) { if (typeof console !== 'undefined') console.warn('v38icons', s, e); } return; } };
  const scan = (root) => {
    if (!root || root.nodeType !== 1 || root.tagName === 'IMG') return;
    if (root.matches(ALL)) run(root);
    root.querySelectorAll(ALL).forEach(run);
  };
  const mo = new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.isConnected) scan(n); });
  mo.observe(document.body, { childList: true, subtree: true });
  scan(document.body);
});
