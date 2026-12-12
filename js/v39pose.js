// ============================================================
//  v39 戰鬥動作
//  ・夜探、比武的戰鬥畫面裡，每個人出手時手臂和兵器會動：前搖 → 出手（招式特效飛行時維持姿勢）
//  ・普攻看手上兵器的種類（劍、刀、棍、錘、戟、扇、符、珠、針、弓、鏢、拳、鈴、琴）；
//    沒拿兵器時看這個人的老本行（廚子拿菜刀、漁夫拿漁叉……）
//  ・招式：每一招各配一個動作（燕無歸的萬劍歸宗、無名一劍：單手劍指，像在操控飛劍）；
//    沒配到的看招式類型（回復：捧碗、術法：雙掌推出、護體：雙臂交叉、助陣：舉手）
//  ・作法：畫身體時換成「沒有手」的貼圖，手臂、兵器另外一格一格畫上去（跟貼圖同樣 2 倍大小）
//    只動畫面，戰鬥的結果不變；無頭模擬不會跑到這裡
//  （載入順序：… → v39orb → v39dish → v39pose）
// ============================================================
const POSE39 = {
  // 普攻：兵器種類 → 動作
  atk: { '劍': 'sword', '刀': 'blade', '棍': 'staff', '錘': 'hammer', '戟': 'halberd', '扇': 'fan', '符': 'talisman', '珠': 'orb', '針': 'needle', '弓': 'bow', '鏢': 'dart', '拳': 'fist', '鈴': 'bell', '琴': 'qin' },
  // 沒拿兵器時的普攻
  bare: {
    player: 'fist', lian: 'cleaver', qing: 'sword', mo: 'brush', miao: 'palm', shan: 'fist', jiu: 'fan', tie: 'hammer', xuan: 'talisman',
    jinling: 'cleaver', shenyan: 'ruler', ruyan: 'fan', aishan: 'scimitar', yan: 'sword', xiefu: 'fist', lubu: 'halberd', yaoguang: 'orb',
    baizhi: 'needle', moyu: 'bow', aniu: 'fist', sunpo: 'palm', haire: 'palm', mohui: 'mirror', tiangu: 'ladle', hailao: 'fist',
    zhongwan: 'hammer', guqu: 'qin', hongxiao: 'ribbon', xiaoqi: 'dart', qiushui: 'fork', laohuai: 'staff', huiming: 'palm',
    xueshou: 'cleaver', shiguang: 'palm',
  },
  // 招式（依招式特效）→ 動作
  skill: {
    wanjian: 'swordfinger', wuming: 'swordpoint', qinglan: 'swordDance', liuyun: 'swordDance',
    fumo: 'brush', tengman: 'groundPalm', jinzhong: 'brace', bengshan: 'bigPunch', foxflame: 'fanCast', liaoyuan: 'fanCast',
    pojia: 'hammer', kaitian: 'bigHammer', wulei: 'talismanUp', tiangang: 'talismanUp', kuaidao: 'chop', suona: 'ruler',
    jingtang: 'gavel', xuanwu: 'scimitarSpin', zhengqi: 'steamPush', fangtian: 'halberdSweep', yuanmen: 'bow',
    qixing: 'orbUp', xinghe: 'orbUp', yinzhen: 'needleHeal', chuanyun: 'bow', lianzhu: 'bowRapid', tiejian: 'braceShoulder',
    guojian: 'grabThrow', jiangcha: 'cup', chaosheng: 'waveArms', zhaoying: 'mirror', tangshui: 'bowlSweet', zuoyou: 'punchRapid',
    fanjiang: 'waveArms', chenzhong: 'bellRing', huisu: 'prayer', pozhen: 'qin', jianqi: 'dance', feidao: 'throwMany',
    yucha: 'fork', ganlu: 'prayer', xueyin: 'redPalm', pomo: 'splash', herbsoup: 'bowl', campfire: 'bowl', wokfire: 'wok',
    potion: 'drink', snack: 'eat',
  },
  // 沒配到的招式：依類型
  type: { heal: 'offer', mag: 'palm', guard: 'brace', buff: 'rally' },
  C: { steel: '#dfe6ee', steelD: '#9aa6b4', white: '#ffffff', wood: '#8a5a30', woodD: '#5a3420', iron: '#5c626c', ironL: '#8a909a',
    gold: '#e8c050', paper: '#f2dc80', red: '#d03030', ink: '#1a1418', jade: '#9ae0c0', bowl: '#a86a3a', rim: '#f4ecd8', steam: '#e8f0f8' },
};

const Pose39 = {
  cur: {}, hold: {},
  now() { return typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000; },
  // ---------- 選動作 ----------
  weaponKind(id) {
    const w = typeof Martial !== 'undefined' && Martial.gearOf ? Martial.gearOf(id) : null;
    return w && w.kind ? w.kind : null;
  },
  atkMotion(id) {
    const k = Pose39.weaponKind(id);
    if (k && POSE39.atk[k]) return POSE39.atk[k];
    if (POSE39.bare[id]) return POSE39.bare[id];
    return typeof Martial !== 'undefined' && Martial.mainStat && Martial.mainStat(id) === 'ling' ? 'palm' : 'fist';
  },
  skillMotion(id, vfx, type) {
    if (vfx && POSE39.skill[vfx]) return POSE39.skill[vfx];
    if (type && POSE39.type[type]) return POSE39.type[type];
    return Pose39.atkMotion(id);
  },
  start(id, ev, data) {
    const skill = ev === 'cast';
    Pose39.cur[id] = { m: skill ? Pose39.skillMotion(id, data.vfx, data.type) : Pose39.atkMotion(id), skill, at: Pose39.now() };
    delete Pose39.hold[id];
  },
  // ---------- 現在是哪個階段 ----------
  state(id) {
    const A = Explore.anim || {}, c = Pose39.cur[id], now = Pose39.now(), h = Pose39.hold[id];
    if (h) {
      const e = h.e;
      if (Explore.sfx && Explore.sfx.includes(e) && e.t < e.d + e.life) {
        if (c) c.acted = true;
        return { m: h.m, ph: 'act', k: Math.max(0, Math.min(1, (e.t - (e.d || 0)) / Math.max(0.05, e.life * 0.9))) };
      }
      delete Pose39.hold[id];
      if (c && c.h === h) c.done = true;
    }
    const lu = !!(A.lunge && A.lunge.id === id);
    if (c && c.done) { if (lu) return { m: c.m, ph: 'act', k: 1 }; delete Pose39.cur[id]; return null; }   // 招式打中後的那一下前衝：停在收招
    if (A.windup && A.windup.id === id && c && !c.acted) {
      c.wound = true; c.windEnd = now;
      return { m: c.m, ph: 'wind', k: Math.max(0, Math.min(1, 1 - A.windup.t / (A.windup.d || 0.3))) };
    }
    if (lu) {
      const m = c && now - c.at < 4 ? c.m : Pose39.atkMotion(id);
      if (c) c.acted = true;
      return { m, ph: 'act', k: Math.max(0, Math.min(1, 1 - A.lunge.t / 0.25)) };
    }
    if (c && c.acted) { delete Pose39.cur[id]; return null; }
    if (c && c.wound && now - c.windEnd < 0.7) return { m: c.m, ph: 'wind', k: 1 };   // 前搖結束、還沒出手：停在蓄勢的最後一格
    if (c && now - c.at > 6) delete Pose39.cur[id];
    return null;
  },
  // ---------- 沒有手的身體 ----------
  body(look) {
    const key = 'p39:' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    const rows = buildCharGrid(look, false).map(r => r.split(''));
    const fix = (c, o) => {
      if (rows[12][c] !== 's') return;
      rows[12][c] = 'k'; if (rows[12][o] === 'd') rows[12][o] = '.'; if (rows[11][c] === 'd') rows[11][c] = 'k';
    };
    fix(2, 1); fix(9, 10);
    const c = PX.fromRows(rows.map(r => r.join('')), charPalette(look));
    PX.cache.set(key, c);
    return c;
  },
  // ---------- 畫法：記下一格一格的像素，分成身體後面（b）和前面（f） ----------
  ops(id, look, st) {
    const ops = [], C = POSE39.C, R = Math.round;
    const cloth = look.cloth || '#6a6a6a', hair = look.hair || '#2b2230';
    let layer = 'f', alpha = 1, add = false;
    const d = {
      id, look, k: st.k, ph: st.ph,
      skin: look.skin || '#f6d3b3', sleeve: look.clothS || PX.shade(cloth, -0.25), cloth, outline: PX.shade(look.clothS || PX.shade(cloth, -0.25), -0.5),
      acc: look.acc || PX.shade(hair, 0.3), accent: look.accent || '#c8a050', C,
      px(c, x, y, w = 1, h = 1) { ops.push({ l: layer, c, x: R(x), y: R(y), w, h, a: alpha, add }); },
      line(c, x0, y0, x1, y1) {
        x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
        const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
        let err = dx + dy, n = 0;
        for (;;) { d.px(c, x0, y0); if ((x0 === x1 && y0 === y1) || n++ > 80) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
      },
      // 從 (x,y) 往 deg 方向畫 l0～l1 那一段
      ray(c, x, y, deg, l0, l1) { const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r); d.line(c, x + cs * l0, y + sn * l0, x + cs * l1, y + sn * l1); },
      at(x, y, deg, l) { const r = deg * Math.PI / 180; return { x: x + Math.cos(r) * l, y: y + Math.sin(r) * l }; },
      back(fn) { const l0 = layer; layer = 'b'; try { fn(); } finally { layer = l0; } },
      glow(fn, a = 0.6) { const a0 = alpha, g0 = add; alpha = a; add = true; try { fn(); } finally { alpha = a0; add = g0; } },
      fade(fn, a) { const a0 = alpha; alpha = a; try { fn(); } finally { alpha = a0; } },
      // 手臂：從肩膀畫到手（限制最大長度 4.2 格，維持Ｑ版比例）；hide 表示手藏在身後
      armTo(side, x, y, hide, hand) {
        const sx = side === 'L' ? 3 : 8, sy = 11, MAX = 4.2;
        let dx0 = x - sx, dy0 = y - sy;
        const L0 = Math.hypot(dx0, dy0);
        if (L0 > MAX) { x = sx + dx0 / L0 * MAX; y = sy + dy0 / L0 * MAX; }
        x = R(x); y = R(y);
        const dx = x - sx, dy = y - sy, n = Math.max(1, Math.abs(dx), Math.abs(dy)), pts = [];
        for (let i = 0; i < n; i++) pts.push([R(sx + dx * i / n), R(sy + dy * i / n)]);
        const ol = d.outline;
        for (const [a, b] of pts) { d.px(ol, a, b + 1); d.px(ol, a + (dx >= 0 ? 1 : -1), b); }   // 深色描邊，手臂疊在衣服上也看得出來
        if (!hide) d.px(ol, x, y + 1);
        for (const [a, b] of pts) d.px(d.sleeve, a, b);
        if (!hide) d.px(hand || d.skin, x, y);
        return { x, y };
      },
      arm(side, deg, reach, hide, hand) { const sx = side === 'L' ? 3 : 8, p = d.at(sx, 11, deg, reach); return d.armTo(side, p.x, p.y, hide, hand); },
      rest(side) { return side === 'L' ? d.armTo('L', 2, 12) : d.armTo('R', 9, 12); },
      // 揮砍的殘影弧線（以肩膀為圓心）
      trail(r, deg0, deg1, c = '#ffffff', a = 0.45) {
        if (Math.abs(deg1 - deg0) < 4) return;
        d.glow(() => { const n = Math.ceil(Math.abs(deg1 - deg0) / 9); for (let i = 0; i <= n; i++) { const p = d.at(8, 11, deg0 + (deg1 - deg0) * i / n, r); d.px(c, p.x, p.y); } }, a);
      },
    };
    const M = POSE39_MOTIONS[st.m] || POSE39_MOTIONS.fist;
    try { M(d, st.k, st.ph); } catch (err) { Pose39.lastErr = st.m + ": " + err.message; }
    return ops;
  },
  paint(g, ops, l, dx, dy, s) {
    const a0 = g.globalAlpha, co = g.globalCompositeOperation;
    for (const o of ops) {
      if (o.l !== l) continue;
      g.globalAlpha = a0 * o.a; g.globalCompositeOperation = o.add ? 'lighter' : co;
      g.fillStyle = o.c; g.fillRect(dx + o.x * s, dy + o.y * s, o.w * s, o.h * s);
    }
    g.globalAlpha = a0; g.globalCompositeOperation = co;
  },
};

// ---------- 小工具 ----------
const P39 = {
  clamp: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, k) => a + (b - a) * k,
  ease: (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)),
  out: (k) => 1 - (1 - k) * (1 - k),
  seg: (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a))),
  // 關鍵格：[[k, v], …] 之間以 smoothstep 平滑緩動內插
  kf(k, keys) {
    for (let i = 1; i < keys.length; i++) if (k <= keys[i][0]) {
      const [k0, v0] = keys[i - 1], [k1, v1] = keys[i];
      const u = k1 > k0 ? P39.clamp((k - k0) / (k1 - k0)) : 1;
      return P39.lerp(v0, v1, u * u * (3 - 2 * u));
    }
    return keys[keys.length - 1][1];
  },
  // 手的位置關鍵格：[[k, x, y], …]
  kp(k, keys) { return { x: P39.kf(k, keys.map(a => [a[0], a[1]])), y: P39.kf(k, keys.map(a => [a[0], a[2]])) }; },
};

// ---------- 兵器、道具 ----------
const P39I = {
  blade(d, h, deg, len, broad, col) {
    const C = d.C;
    d.ray(C.woodD, h.x, h.y, deg + 180, 1, 1);                    // 劍柄
    d.ray(d.accent, h.x, h.y, deg, 1, 1);                          // 護手
    if (broad) d.ray(C.steelD, h.x + Math.cos((deg + 90) * Math.PI / 180), h.y + Math.sin((deg + 90) * Math.PI / 180), deg, 2, len - 1);
    d.ray(col || C.steel, h.x, h.y, deg, 2, len);
    const t = d.at(h.x, h.y, deg, len); d.px(C.white, t.x, t.y);
    return t;
  },
  shaft(d, h, deg, back, front, col) { d.ray(col || d.C.wood, h.x, h.y, deg + 180, 0, back); d.ray(col || d.C.wood, h.x, h.y, deg, 0, front); return d.at(h.x, h.y, deg, front); },
  hammerHead(d, t, deg) { const C = d.C; d.px(C.iron, t.x - 1, t.y - 1, 3, 3); d.px(C.ironL, t.x - 1, t.y - 1, 3, 1); },
  halberdHead(d, t, deg) {
    const C = d.C; d.ray(C.steel, t.x, t.y, deg, 0, 2); const p = d.at(t.x, t.y, deg + 90, 1), q = d.at(t.x, t.y, deg - 90, 2);
    d.px(C.steel, p.x, p.y); d.px(C.steel, q.x, q.y); const q2 = d.at(q.x, q.y, deg, 1); d.px(C.steelD, q2.x, q2.y);
    d.px(C.red, t.x, t.y + 1);                                       // 紅纓
  },
  forkHead(d, t, deg) { const C = d.C; for (const o of [-1, 0, 1]) { const b = d.at(t.x, t.y, deg + 90, o); d.ray(C.steel, b.x, b.y, deg, 0, o ? 1 : 2); } },
  fan(d, h, deg, open, col) {
    if (!open) { d.ray(d.C.woodD, h.x, h.y, deg, 1, 3); return; }
    for (let a = -50; a <= 50; a += 20) d.ray(a === -50 || a === 50 ? d.C.woodD : col || d.accent, h.x, h.y, deg + a, 1, 3);
    for (let a = -40; a <= 40; a += 20) { const p = d.at(h.x, h.y, deg + a, 3); d.px(d.C.white, p.x, p.y); }
  },
  paper(d, x, y, glow) { d.px(d.C.paper, x, y - 1, 2, 3); d.px(d.C.red, x, y, 1, 1); if (glow) d.glow(() => d.px('#fff4b0', x - 1, y - 2, 4, 5), 0.25 * glow); },
  orb(d, x, y, r, col) { d.glow(() => d.px(col || '#a8d8ff', x - r, y - r, r * 2 + 1, r * 2 + 1), 0.35); d.px(col || '#c8e8ff', x, y, 1, 1); d.px('#ffffff', x, y, 1, 1); },
  bow(d, h, pull) {
    const C = d.C;
    for (let dy = -4; dy <= 4; dy++) d.px(C.wood, h.x + Math.round((16 - dy * dy) / 8) - 1, h.y + dy);
    const top = { x: h.x - 1, y: h.y - 4 }, bot = { x: h.x - 1, y: h.y + 4 };
    if (pull) { d.line('#e8e0d0', top.x, top.y, pull.x, pull.y); d.line('#e8e0d0', pull.x, pull.y, bot.x, bot.y); }
    else d.line('#e8e0d0', top.x, top.y, bot.x, bot.y);
  },
  bowl(d, x, y, col, k) {
    const C = d.C; d.px(C.bowl, x - 1, y, 4, 1); d.px(C.bowl, x, y + 1, 2, 1); d.px(col || C.rim, x - 1, y - 1, 4, 1);
    const s = (k || 0) * 6; d.glow(() => { d.px(C.steam, x + Math.round(Math.sin(s) * 1), y - 2 - Math.floor(s % 2)); d.px(C.steam, x + 2 + Math.round(Math.cos(s)), y - 3 - Math.floor((s + 1) % 2)); }, 0.5);
  },
  sparks(d, x, y, k, col, n = 3, spread = 6) { d.glow(() => { for (let i = 0; i < n; i++) { const a = i * 2.4 + k * 5, r = 1 + ((k * 3 + i * 0.37) % 1) * spread; d.px(col, x + Math.cos(a) * r, y + Math.sin(a) * r); } }, 0.7); },
  qin(d, x, y) { const C = d.C; d.px(C.wood, x - 1, y, 3, 3); d.px(C.woodD, x, y + 1); d.line(C.woodD, x + 1, y, x + 4, y - 4); },
};

// ---------- 動作 ----------
// 每個動作 (d, k, ph)：ph = 'wind' 前搖（k 0→1）、'act' 出手／招式（k 0→1）
// 所有手臂目標皆維持在肩膀 L(3,11) / R(8,11) 半徑 ≤4.2 格的Ｑ版自然比例內
const POSE39_MOTIONS = {
  // —— 揮砍類：舉到肩右上方 → 往前劈 → 收到右下 ——
  _swing(d, k, ph, o) {
    const W = [[0, 9, 12], [1, 10, 7]], WA = [[0, 90], [1, -85]];
    const A = o.keys || [[0, 10, 7], [0.3, 12, 10], [0.55, 11, 13], [1, 11, 12]], AA = o.ang || [[0, -85], [0.3, -5], [0.55, 40], [1, 30]];
    const at = (q) => (ph === 'wind' ? { h: P39.kp(q, W), a: P39.kf(q, WA) } : { h: P39.kp(q, A), a: P39.kf(q, AA) });
    const kk = ph === 'wind' ? P39.ease(k) : k, cur = at(kk);
    d.armTo('L', ph === 'wind' ? 2 : 1, 12);
    const h = d.armTo('R', cur.h.x, cur.h.y);
    o.draw(h, cur.a);
    if (ph === 'act' && k > 0.03 && k < 0.75) {   // 殘影：前一小段時間的刀尖位置
      const tips = [];
      for (let q = Math.max(0, k - 0.3); q < k; q += 0.025) { const p = at(q); tips.push(d.at(p.h.x, p.h.y, p.a, o.len)); }
      d.glow(() => tips.forEach((t, i) => d.fade(() => d.px(o.trail || '#ffffff', t.x, t.y), 0.25 + 0.6 * i / tips.length)), 0.7 * (1 - k));
    }
  },
  sword(d, k, ph) { POSE39_MOTIONS._swing(d, k, ph, { len: 7, draw: (h, a) => P39I.blade(d, h, a, 7) }); },
  blade(d, k, ph) { POSE39_MOTIONS._swing(d, k, ph, { len: 6, draw: (h, a) => P39I.blade(d, h, a, 6, true) }); },
  scimitar(d, k, ph) { POSE39_MOTIONS._swing(d, k, ph, { len: 5, draw: (h, a) => { const t = P39I.blade(d, h, a, 5, true); d.px(d.C.steel, t.x, t.y + 1); } }); },
  staff(d, k, ph) { POSE39_MOTIONS._swing(d, k, ph, { len: 8, draw: (h, a) => P39I.shaft(d, h, a, 2, 8, d.C.wood) }); },
  hammer(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 6, keys: [[0, 10, 7], [0.35, 12, 10], [0.6, 12, 13], [1, 12, 12]], ang: [[0, -80], [0.35, 0], [0.6, 60], [1, 55]],
      draw: (h, a) => { const t = P39I.shaft(d, h, a, 0, 5, d.C.woodD); P39I.hammerHead(d, t, a); } });
    if (ph === 'act' && k > 0.55 && k < 0.85) d.glow(() => { d.px('#e0d0b0', 14, 16); d.px('#e0d0b0', 17, 15); d.px('#e0d0b0', 19, 16); }, 0.8);
  },
  bigHammer(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 7, keys: [[0, 10, 7], [0.35, 10, 7], [0.6, 12, 13], [1, 12, 12]], ang: [[0, -80], [0.35, -92], [0.6, 60], [1, 55]],
      draw: (h, a) => { const t = P39I.shaft(d, h, a, 0, 6, d.C.woodD); P39I.hammerHead(d, t, a); if (ph === 'act' && k < 0.4) P39I.sparks(d, t.x, t.y, k, '#ffb040', 4, 3); } });
    if (ph === 'act' && k > 0.58) d.glow(() => { for (let i = 0; i < 5; i++) d.px('#ffd070', 12 + i * 2, 17 - (i % 2)); }, 0.9 * (1 - k));
  },
  cleaver(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 3, keys: [[0, 10, 8], [0.3, 12, 11], [0.5, 10, 8], [0.75, 12, 11], [1, 11, 11]], ang: [[0, -70], [0.3, 20], [0.5, -60], [0.75, 20], [1, 10]],
      draw: (h, a) => { d.ray(d.C.woodD, h.x, h.y, a + 180, 1, 1); const p = d.at(h.x, h.y, a, 1), q = d.at(h.x, h.y, a, 3); d.line(d.C.steel, p.x, p.y, q.x, q.y); d.line(d.C.steelD, p.x, p.y + 1, q.x, q.y + 1); } });
  },
  chop(d, k, ph) { return POSE39_MOTIONS.cleaver(d, ph === 'wind' ? k : (k * 2) % 1, ph); },
  ladle(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 4, draw: (h, a) => { const t = d.at(h.x, h.y, a, 3); d.line(d.C.wood, h.x, h.y, t.x, t.y); d.px(d.C.ironL, t.x, t.y, 2, 2); } });
  },
  ruler(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', 10, 12) : d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 11]]), P39.kf(k, [[0, 12], [0.3, 10], [1, 10]]));
    const t = P39I.shaft(d, h, 0, 1, ph === 'wind' ? 3 : 5, d.C.iron); d.px(d.C.ironL, t.x, t.y);
    if (ph === 'act' && k > 0.3) d.glow(() => d.line('#c0c8d0', t.x + 1, t.y, t.x + 1 + Math.round(6 * P39.seg(k, 0.3, 0.8)), t.y + 1), 0.6);
  },
  // —— 戟：雙手自然握桿，往後收 → 往前刺 ——
  halberd(d, k, ph) {
    const hx = ph === 'wind' ? P39.lerp(10, 9, k) : P39.kf(k, [[0, 9], [0.3, 12], [1, 11]]), hy = ph === 'wind' ? 12 : P39.kf(k, [[0, 12], [0.3, 11], [1, 11]]);
    const lx = ph === 'wind' ? P39.lerp(6, 5, k) : P39.kf(k, [[0, 5], [0.3, 7], [1, 6]]);
    const h = d.armTo('R', hx, hy); d.armTo('L', lx, hy);
    const t = P39I.shaft(d, h, 0, 6, ph === 'wind' ? 7 : 9, d.C.woodD); P39I.halberdHead(d, t, 0);
    if (ph === 'act' && k < 0.5) d.glow(() => d.line('#ffffff', t.x - 9, t.y - 1, t.x - 3, t.y - 1), 0.45);
  },
  halberdSweep(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 11, trail: '#ffe0a0', keys: [[0, 10, 7], [0.35, 12, 10], [0.6, 11, 13], [1, 11, 12]], ang: [[0, -95], [0.35, 0], [0.6, 50], [1, 40]],
      draw: (h, a) => { const t = P39I.shaft(d, h, a, 3, 10, d.C.woodD); P39I.halberdHead(d, t, a); } });
  },
  fork(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)) : d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 11]]), P39.kf(k, [[0, 8], [0.3, 10], [1, 10]]));
    const a = ph === 'wind' ? P39.lerp(0, -30, k) : P39.kf(k, [[0, -30], [0.3, 0]]);
    const t = P39I.shaft(d, h, a, 3, 8, d.C.wood); P39I.forkHead(d, t, a);
    if (ph === 'act' && k > 0.2 && k < 0.7) d.glow(() => { d.px('#a8e0ff', t.x + 2, t.y - 1); d.px('#a8e0ff', t.x + 1, t.y + 2); }, 0.8);
  },
  // —— 扇 ——
  fan(d, k, ph) {
    d.armTo('L', ph === 'wind' ? 2 : 1, 12);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)); P39I.fan(d, h, -80, false); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.45, 12], [1, 11]]), P39.kf(k, [[0, 8], [0.45, 10], [1, 11]]));
    P39I.fan(d, h, P39.kf(k, [[0, -80], [0.45, 0], [1, 10]]), true);
    if (k > 0.3 && k < 0.85) d.glow(() => { for (let i = 0; i < 3; i++) d.px('#e8f4ff', h.x + 4 + i * 2 + Math.round(k * 6), h.y - 1 + i); }, 0.6);
  },
  fanCast(d, k, ph) {
    // 胡九娘：一手把扇子舉在身側偏上，一手往前推出狐火
    const L = d.armTo('L', 1, 8); P39I.fan(d, L, -120, true);
    const f = Math.floor(k * 20) % 2 ? '#ffb050' : '#ff7030';
    if (ph === 'wind') { const h = d.armTo('R', 10, 11); d.glow(() => d.px(f, h.x + 1, h.y - 1), 0.4 + 0.5 * k); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 12]]), P39.kf(k, [[0, 11], [0.3, 10], [1, 10]]));
    d.glow(() => { d.px(f, h.x + 1, h.y - 1, 2, 2); d.px('#ffe0a0', h.x + 1, h.y - 1); }, 0.9);
  },
  // —— 符 ——
  talisman(d, k, ph) {
    d.armTo('L', 6, 11); d.px(d.skin, 6, 10);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 9, k)); P39I.paper(d, h.x + 1, h.y - 1, k); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 12]]), P39.kf(k, [[0, 9], [0.3, 10], [1, 10]]));
    if (k < 0.45) P39I.paper(d, h.x + 1, h.y - 1, 1);
    else { const s = P39.seg(k, 0.45, 1); d.fade(() => P39I.paper(d, h.x + 2 + s * 10, h.y - 1 - s * 2, 1), 1 - s); }
  },
  talismanUp(d, k, ph) {
    d.armTo('L', 6, 11); d.px(d.skin, 6, 10);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 7, P39.ease(k))); P39I.paper(d, h.x, h.y - 2, k); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.25, 12], [1, 11]]), P39.kf(k, [[0, 7], [0.25, 8], [1, 8]]));
    P39I.paper(d, h.x + 1, h.y - 2, 1);
    if (Math.floor(k * 14) % 2 === 0) d.glow(() => { d.line('#fff8a0', h.x + 2, h.y - 4, h.x + 4, h.y - 7); d.line('#fff8a0', h.x + 4, h.y - 7, h.x + 3, h.y - 9); d.px('#ffffff', h.x + 3, h.y - 3); }, 0.95);
  },
  // —— 珠 ——
  orb(d, k, ph) {
    if (ph === 'wind') { d.armTo('R', 8, 12); d.armTo('L', 4, 12); P39I.orb(d, 6, 11, k > 0.5 ? 1 : 0, '#c8e0ff'); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 8], [0.3, 12], [1, 12]]), P39.kf(k, [[0, 12], [0.3, 10], [1, 10]]));
    d.armTo('L', 1, 12);
    P39I.orb(d, h.x + 1, h.y - 1, k < 0.6 ? 2 : 1, '#c8e0ff');
  },
  orbUp(d, k, ph) {
    // 瑤光：雙手往兩邊輕揚（自然短臂比例），星珠升到頭頂上
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('R', P39.lerp(9, 11, q), P39.lerp(12, 8, q)); d.armTo('L', P39.lerp(2, 0, q), P39.lerp(12, 8, q));
    const oy = P39.lerp(11, -1, q);
    P39I.orb(d, 5, oy, ph === 'wind' ? 1 : 2, '#d8d0ff');
    if (ph === 'act') P39I.sparks(d, 5, oy, k, '#fff0a0', 5, 6);
  },
  // —— 針 ——
  needle(d, k, ph) {
    d.armTo('L', ph === 'wind' ? 2 : 1, 12);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)); d.px(d.C.steel, h.x, h.y - 1); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 12]]), P39.kf(k, [[0, 8], [0.3, 10], [1, 10]]));
    if (k > 0.2) { const s = P39.seg(k, 0.2, 1); d.glow(() => { for (const o of [-1, 0, 1]) d.ray('#e8f0ff', h.x + 2 + s * 12, h.y + o * 2, 0, 0, 1); }, 1 - s * 0.6); }
  },
  needleHeal(d, k, ph) {
    d.armTo('L', 2, 12);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)); d.px(d.C.steel, h.x, h.y - 1); return; }
    const h = d.armTo('R', 10, P39.kf(k, [[0, 8], [0.3, 7], [1, 7]]));
    const s = P39.seg(k, 0.2, 1);
    d.glow(() => { for (const o of [0, 1, 2]) d.px(o === 1 ? '#a8ffc8' : '#e8f0ff', h.x - s * 10 - o * 2, h.y - 3 - s * 3 + o); }, 0.9 * (1 - s * 0.5));
  },
  // —— 弓：前手持弓，後手拉弦 ——
  bow(d, k, ph) {
    const h = d.armTo('R', 12, 11);
    const drawn = ph === 'wind' || k < 0.08;
    const pull = ph === 'wind' ? d.armTo('L', P39.lerp(7, 4, P39.ease(k)), 11) : drawn ? d.armTo('L', 4, 11) : d.armTo('L', 1, 10);
    P39I.bow(d, h, drawn ? pull : null);
    if (drawn) { d.line(d.C.wood, pull.x + 1, pull.y, h.x + 3, h.y); d.px(d.C.steel, h.x + 4, h.y); }
  },
  bowRapid(d, k, ph) {
    if (ph === 'wind') return POSE39_MOTIONS.bow(d, k, ph);
    const c = (k * 4) % 1;
    return POSE39_MOTIONS.bow(d, c < 0.55 ? c / 0.55 : 0.5, c < 0.55 ? 'wind' : 'act');
  },
  // —— 飛鏢、飛刀 ——
  dart(d, k, ph) { POSE39_MOTIONS._throw(d, k, ph, 1); },
  throwMany(d, k, ph) { POSE39_MOTIONS._throw(d, k, ph, 3); },
  _throw(d, k, ph, n) {
    d.armTo('L', 1, 12);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 7, P39.ease(k))); d.px(d.C.steel, h.x + 1, h.y - 1); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 11]]), P39.kf(k, [[0, 7], [0.3, 10], [1, 11]]));
    if (k > 0.25 && k < 0.9) { const s = P39.seg(k, 0.25, 0.9); for (let i = 0; i < n; i++) d.ray(d.C.steel, h.x + 2 + s * 12, h.y - (n > 1 ? (i - 1) * 2 : 0), 0, 0, 1); }
  },
  // —— 拳 ——
  fist(d, k, ph) {
    if (ph === 'wind') { d.armTo('R', 9, 12); d.armTo('L', 6, 11); return; }
    const q = P39.kf(k, [[0, 0], [0.3, 1], [1, 0.75]]), h = d.armTo('R', P39.lerp(9, 12, q), P39.lerp(12, 11, q));
    d.px(d.skin, h.x + 1, h.y); d.armTo('L', 5, 11);
    if (k > 0.15 && k < 0.6) d.glow(() => { d.px('#ffffff', h.x - 2, h.y - 1); d.px('#ffffff', h.x - 3, h.y + 1); }, 0.5);
  },
  punchRapid(d, k, ph) {
    // 海老大：左右開弓，兩手自然比例輪流打出
    if (ph === 'wind') return POSE39_MOTIONS.fist(d, k, ph);
    const i = Math.floor(k * 4), e = Math.sin(((k * 4) % 1) * Math.PI), right = i % 2 === 0;
    const a = d.armTo('R', right ? P39.lerp(9, 12, e) : 9, right ? 11 : 12), b = d.armTo('L', right ? 5 : P39.lerp(5, 7, e), right ? 11 : 12);
    const f = right ? a : b; d.px(d.skin, f.x + 1, f.y);
    d.glow(() => d.px('#ffffff', f.x - 2, f.y), 0.6 * e);
  },
  bigPunch(d, k, ph) {
    if (ph === 'wind') { d.armTo('R', P39.lerp(9, 7, k), 12); d.armTo('L', P39.lerp(2, 7, k), P39.lerp(12, 11, k)); return; }
    const q = P39.out(P39.seg(k, 0, 0.3)), h = d.armTo('R', P39.lerp(7, 12, q), P39.lerp(12, 11, q));
    d.px(d.skin, h.x + 1, h.y, 1, 2); d.px(d.skin, h.x, h.y + 1); d.armTo('L', 2, 11);
    if (k > 0.25) { const s = P39.seg(k, 0.25, 1); d.glow(() => { const r = 1 + s * 5; for (let a = -60; a <= 60; a += 30) { const p = d.at(h.x + 2, h.y, a, r); d.px('#ffe0a0', p.x, p.y); } }, 0.8 * (1 - s)); }
  },
  grabThrow(d, k, ph) {
    const rx = ph === 'wind' ? P39.lerp(9, 12, k) : P39.kf(k, [[0, 12], [0.4, 10], [1, 10]]);
    const ry = ph === 'wind' ? P39.lerp(12, 10, k) : P39.kf(k, [[0, 10], [0.4, 7], [1, 7]]);
    const lx = ph === 'wind' ? P39.lerp(5, 7, k) : P39.kf(k, [[0, 7], [0.4, 5], [1, 5]]);
    const ly = ph === 'wind' ? P39.lerp(12, 10, k) : P39.kf(k, [[0, 10], [0.4, 8], [1, 8]]);
    d.armTo('R', rx, ry); d.armTo('L', lx, ly);
    if (ph === 'act' && k > 0.35) { const s = P39.seg(k, 0.35, 0.9); d.glow(() => { for (let i = 0; i <= 8; i++) { const a = -40 - i * 18; if (i / 8 > s) break; const p = d.at(5.5, 6, a, 8); d.px('#ffe8c0', p.x, p.y); } }, 0.6); }
    if (ph === 'act' && k > 0.8) d.glow(() => { d.px('#e0d0b0', -1, 17); d.px('#e0d0b0', -3, 16); d.px('#e0d0b0', 1, 16); }, 0.8);
  },
  // —— 鈴、琴、鏡 ——
  bell(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)) : d.armTo('R', 11, 8);
    const sw = ph === 'act' ? Math.round(Math.sin(k * 40)) : 0;
    d.px(d.C.gold, h.x + sw, h.y + 1, 2, 2); d.px('#a07020', h.x + sw, h.y + 3, 2, 1);
    if (ph === 'act') POSE39_MOTIONS._rings(d, h.x + 1, h.y + 2, k, '#ffe8a0');
  },
  bellRing(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 7, k)) : d.armTo('R', 10, 7);
    const sw = ph === 'act' ? Math.round(Math.sin(k * 30) * 1.2) : 0;
    d.px(d.C.gold, h.x + sw, h.y - 4, 3, 3); d.px('#a07020', h.x + sw, h.y - 1, 3, 1); d.px(d.C.gold, h.x + 1 + sw, h.y - 5);
    if (ph === 'act') POSE39_MOTIONS._rings(d, h.x + 1, h.y - 3, k, '#ffe8a0');
  },
  _rings(d, x, y, k, col) { d.glow(() => { for (let i = 0; i < 2; i++) { const r = 2 + ((k * 2 + i * 0.5) % 1) * 8; for (let a = -75; a <= 75; a += 25) { const p = d.at(x, y, a, r); d.px(col, p.x, p.y); } } }, 0.65); },
  qin(d, k, ph) {
    P39I.qin(d, 7, 12);
    d.armTo('L', 6, 9);
    const st = ph === 'act' ? Math.round(Math.sin(k * 36) * 1.1) : 0;
    d.armTo('R', 8, 12 + st);
    if (ph === 'act') d.glow(() => { for (let i = 0; i < 3; i++) { const s = (k * 2 + i / 3) % 1; d.px('#ffe8a0', 11 + s * 10, 9 - s * 4 + i); } }, 0.85);
  },
  mirror(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)) : d.armTo('R', 12, 9);
    d.px('#8a6a3a', h.x, h.y - 2, 3, 3); d.px('#e0ecf8', h.x + 1, h.y - 1);
    if (ph === 'act') d.glow(() => { const l = Math.round(4 + k * 10); d.line('#e0f0ff', h.x + 3, h.y - 1, h.x + 3 + l, h.y - 1 - Math.round(l / 6)); d.line('#e0f0ff', h.x + 3, h.y, h.x + 3 + l, h.y + Math.round(l / 5)); }, 0.55);
  },
  // —— 劍指：燕無歸（另一手負在身後） ——
  swordfinger(d, k, ph) { POSE39_MOTIONS._finger(d, k, ph, [[0, 10, 8], [0.15, 11, 8], [0.5, 12, 10], [0.75, 11, 8], [1, 12, 9]]); },
  swordpoint(d, k, ph) { POSE39_MOTIONS._finger(d, k, ph, [[0, 10, 8], [0.15, 12, 9], [0.72, 12, 9], [0.85, 12, 10], [1, 12, 10]]); },
  _finger(d, k, ph, keys) {
    let h, dir;
    if (ph === 'wind') { const q = P39.ease(k); h = d.armTo('R', P39.lerp(9, 10, q), P39.lerp(12, 8, q)); dir = -90; }
    else {
      const p = P39.kp(k, keys), tr = k > 0.15 && k < 0.7 ? Math.round(Math.sin(k * 36) * 0.6) : 0;
      h = d.armTo('R', p.x, p.y + tr);
      dir = Math.atan2(h.y - 11, Math.max(1, h.x - 8)) * 180 / Math.PI;
    }
    const f1 = d.at(h.x, h.y, dir, 1), tip = d.at(h.x, h.y, dir, 2), dk = PX.shade(d.skin, -0.45);
    const side = d.at(0, 0, dir + 90, 1);
    d.px(dk, f1.x + side.x, f1.y + side.y); d.px(dk, tip.x + side.x, tip.y + side.y);
    d.px(d.skin, f1.x, f1.y); d.px(d.skin, tip.x, tip.y);
    const pulse = 0.5 + 0.5 * Math.sin((ph === 'wind' ? k : k * 3) * Math.PI * 2);
    d.glow(() => { const e = d.at(tip.x, tip.y, dir, 1); d.px('#dff4ff', e.x, e.y); d.px('#9fd8ff', e.x - 1, e.y); d.px('#9fd8ff', e.x + 1, e.y); d.px('#9fd8ff', e.x, e.y - 1); d.px('#9fd8ff', e.x, e.y + 1); }, ph === 'wind' ? 0.25 + 0.6 * k : 0.55 + 0.45 * pulse);
    if (ph === 'act' && k > 0.08 && k < 0.95) d.glow(() => d.ray('#9fd8ff', tip.x, tip.y, dir, 2, 10), 0.25 + 0.15 * pulse);
  },
  // —— 蘇嵐：劍招連轉 ——
  swordDance(d, k, ph) {
    d.armTo('L', 6, 11); d.px(d.skin, 6, 10);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 8, P39.ease(k))); P39I.blade(d, h, -90, 7); return; }
    POSE39_MOTIONS._swing(d, k, ph, { len: 7, trail: '#c8f0e0', keys: [[0, 10, 7], [0.2, 12, 10], [0.4, 10, 8], [0.6, 12, 12], [0.8, 11, 8], [1, 12, 10]], ang: [[0, -90], [0.2, 0], [0.4, -70], [0.6, 30], [0.8, -50], [1, 0]],
      draw: (h, a) => P39I.blade(d, h, a, 7) });
  },
  dance(d, k, ph) {
    const s = ph === 'wind' ? P39.ease(k) * 0.25 : k * 2, a = (Math.sin(s * Math.PI * 2) + 1) / 2;
    const R = d.armTo('R', P39.lerp(12, 10, a), P39.lerp(11, 8, a)), L = d.armTo('L', P39.lerp(1, -1, 1 - a), P39.lerp(8, 11, a));
    d.glow(() => { for (let i = 1; i <= 5; i++) { d.px(d.accent, R.x + i, R.y + Math.round(Math.sin(s * 9 + i) * 1.5)); d.px(d.acc, L.x - i, L.y + Math.round(Math.cos(s * 9 + i) * 1.5)); } }, 0.9);
  },
  ribbon(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)) : d.armTo('R', P39.kf(k, [[0, 10], [0.45, 12], [1, 11]]), P39.kf(k, [[0, 8], [0.45, 10], [1, 11]]));
    d.glow(() => { for (let i = 1; i <= 7; i++) d.px(d.accent, h.x + i, h.y + Math.round(Math.sin(k * 12 + i * 0.9) * 2)); }, 0.9);
  },
  scimitarSpin(d, k, ph) {
    if (ph === 'wind') return POSE39_MOTIONS.scimitar(d, k, ph);
    const R = d.armTo('R', 12, 10), L = d.armTo('L', -1, 10);
    P39I.blade(d, R, 0, 4, true); P39I.blade(d, L, 180, 4, true);
    d.glow(() => { for (let a = 0; a < 360; a += 30) { const p = d.at(5.5, 11, a + k * 720, 10); d.px('#ffffff', p.x, p.y * 0.4 + 6.6); } }, 0.35);
  },
  gavel(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 7, P39.ease(k))) : d.armTo('R', P39.kf(k, [[0, 10], [0.2, 11], [1, 11]]), P39.kf(k, [[0, 7], [0.2, 13], [1, 13]]));
    d.px(d.C.woodD, h.x - 1, h.y - 1, 3, 2);
    if (ph === 'act' && k > 0.18) { const s = P39.seg(k, 0.18, 1); d.glow(() => { const r = 2 + s * 4; for (const a of [-160, -120, -60, -20]) { const p = d.at(h.x, h.y, a, r); d.px('#fff0c0', p.x, p.y); } }, 0.9 * (1 - s)); }
  },
  brush(d, k, ph) {
    d.armTo('L', 1, 12);
    const pen = (h) => { d.line(d.C.wood, h.x, h.y, h.x + 1, h.y - 2); d.px(d.C.ink, h.x + 1, h.y - 3); };
    if (ph === 'wind') { pen(d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k))); return; }
    const P = (q) => P39.kp(q, [[0, 10, 8], [0.25, 12, 9], [0.5, 10, 11], [0.75, 12, 12], [1, 11, 13]]);
    const p = P(k); pen(d.armTo('R', p.x, p.y));
    for (let q = 0; q < k; q += 0.06) { const o = P(q); d.px(d.C.ink, o.x + 2, o.y - 3); }
  },
  groundPalm(d, k, ph) {
    const rx = ph === 'wind' ? P39.lerp(9, 10, k) : 11, ry = ph === 'wind' ? P39.lerp(12, 11, k) : 13;
    const lx = ph === 'wind' ? P39.lerp(4, 5, k) : 6;
    d.armTo('R', rx, ry); d.armTo('L', lx, ry);
    if (ph === 'act') for (let i = 0; i < 3; i++) { const hgt = Math.round(P39.seg(k, i * 0.15, 0.6 + i * 0.1) * 3); for (let j = 0; j < hgt; j++) d.px(j === hgt - 1 ? '#a0e070' : '#4a9a3a', 14 + i * 3, 17 - j); }
  },
  palm(d, k, ph) {
    if (ph === 'wind') { d.armTo('R', 8, 12); d.armTo('L', 4, 12); P39I.orb(d, 6, 11, k > 0.5 ? 1 : 0, '#c8e0ff'); return; }
    const q = P39.out(P39.seg(k, 0, 0.3)), h = d.armTo('R', P39.lerp(8, 12, q), P39.lerp(12, 10, q));
    d.armTo('L', P39.lerp(4, 7, q), 12);
    d.glow(() => d.px('#c8e0ff', h.x + 1, h.y, 1, 3), 0.75 * (1 - P39.seg(k, 0.6, 1)));
  },
  redPalm(d, k, ph) {
    if (ph === 'wind') { d.armTo('R', 9, 12); d.armTo('L', 2, 11); d.glow(() => d.px('#ff4040', 9, 12, 2, 2), 0.5 * k); return; }
    const q = P39.out(P39.seg(k, 0, 0.3)), h = d.armTo('R', P39.lerp(9, 12, q), P39.lerp(12, 11, q));
    d.armTo('L', 1, 11);
    d.px('#c02020', h.x, h.y - 1, 2, 3); d.glow(() => d.px('#ff5050', h.x - 1, h.y - 2, 4, 5), 0.55 * (1 - P39.seg(k, 0.5, 1)));
  },
  splash(d, k, ph) {
    d.armTo('L', 1, 12);
    if (ph === 'wind') { d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 13, k)); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.4, 12], [1, 11]]), P39.kf(k, [[0, 13], [0.4, 8], [1, 9]]));
    if (k > 0.25) { const s = P39.seg(k, 0.25, 1); for (let i = 0; i < 4; i++) d.px(i % 2 ? '#c02030' : '#e04050', h.x + 2 + s * (6 + i * 3), h.y - 3 + i * 2 + s * s * 4); }
  },
  steamPush(d, k, ph) {
    if (ph === 'wind') { d.armTo('R', 8, 12); d.armTo('L', 4, 12); d.glow(() => d.px('#d0d8e0', 6, 10 - Math.round(k * 3)), 0.5); return; }
    const q = P39.out(P39.seg(k, 0, 0.3)), h = d.armTo('R', P39.lerp(8, 12, q), P39.lerp(12, 10, q)); d.armTo('L', P39.lerp(4, 7, q), 12);
    d.glow(() => { for (let i = 0; i < 4; i++) { const s = (k * 1.5 + i * 0.25) % 1; d.px('#d8e0e8', h.x + 2 + s * 10, h.y - 1 + i - s * 3, 2, 2); } }, 0.5);
  },
  wok(d, k, ph) {
    const toss = ph === 'act' ? Math.abs(Math.sin(k * Math.PI * 2)) : 0;
    const h = d.armTo('R', 11, 12 - Math.round(toss * 2)); d.armTo('L', 1, 12);
    d.px('#3a3a42', h.x, h.y - 1, 4, 1); d.px('#3a3a42', h.x + 1, h.y, 2, 1);
    if (ph === 'act') d.glow(() => { d.px(Math.floor(k * 20) % 2 ? '#ffb040' : '#ff6020', h.x + 1, h.y - 2 - Math.round(toss * 2), 2, 1); d.px('#ffe080', h.x + 2, h.y - 3 - Math.round(toss * 3)); }, 0.9);
  },
  // —— 護體、助陣 ——
  brace(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('R', P39.lerp(9, 5, q), P39.lerp(12, 12, q)); d.armTo('L', P39.lerp(2, 6, q), P39.lerp(12, 12, q));
    if (ph === 'act') { const a = 0.55 + 0.35 * Math.sin(k * 20); d.glow(() => { d.px('#ffe070', -1, 3, 1, 14); d.px('#ffe070', 12, 3, 1, 14); d.px('#ffe070', 0, 1, 12, 1); }, a); }
  },
  braceShoulder(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('R', P39.lerp(9, 10, q), P39.lerp(12, 10, q)); d.armTo('L', P39.lerp(2, 6, q), P39.lerp(12, 11, q));
    if (ph === 'act') d.glow(() => { d.px('#d8c8a0', 11, 8, 1, 5); d.px('#d8c8a0', 12, 9, 1, 3); }, 0.6);
  },
  rally(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = d.armTo('R', ph === 'wind' ? P39.lerp(9, 10, P39.ease(k)) : 10, ph === 'wind' ? P39.lerp(12, 7, P39.ease(k)) : 7);
    if (ph === 'act') P39I.sparks(d, h.x, h.y - 2, k, '#fff0a0', 3, 3);
  },
  waveArms(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) * 0.5 : 0.5 + 0.5 * Math.abs(Math.sin(k * Math.PI * 1.5));
    const R = d.armTo('R', P39.lerp(10, 12, q), P39.lerp(12, 9, q)), L = d.armTo('L', P39.lerp(1, -1, q), P39.lerp(12, 9, q));
    if (ph === 'act') d.glow(() => { d.px('#a8dcff', R.x + 1, R.y - 1); d.px('#a8dcff', L.x - 1, L.y - 1); }, 0.8);
    if (ph === 'act') d.glow(() => { for (let i = 0; i < 7; i++) { const x = -3 + i * 3 + Math.round(k * 6) % 3; d.px('#80c8ff', x, 16 - Math.round(Math.abs(Math.sin(k * 8 + i)) * 2)); } }, 0.75);
  },
  prayer(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('R', P39.lerp(9, 6, q), P39.lerp(12, 11, q)); d.armTo('L', P39.lerp(2, 5, q), P39.lerp(12, 11, q));
    d.px(d.skin, 5, 10, 2, 1);
    if (ph === 'act') d.glow(() => { for (let a = 0; a < 360; a += 30) { const r = a * Math.PI / 180; d.px('#fff4c0', 5.5 + Math.cos(r + k * 3) * 4, 0 + Math.sin(r + k * 3) * 1); } }, 0.6);
  },
  offer(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1, x = P39.lerp(8, 10, q), y = P39.lerp(12, 10, q);
    d.armTo('R', x + 2, y); d.armTo('L', x - 3, y + 1);
    P39I.orb(d, x, y - 1, 1, '#a8f0b0');
    if (ph === 'act') P39I.sparks(d, x, y - 2, k, '#d0ffd8', 3, 4);
  },
  bowl(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1, x = P39.lerp(8, 10, q), y = P39.lerp(12, 10, q);
    d.armTo('R', x + 2, y); d.armTo('L', x - 3, y + 1);
    P39I.bowl(d, x, y - 1, null, ph === 'act' ? k : 0);
  },
  bowlSweet(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1, x = P39.lerp(8, 10, q), y = P39.lerp(12, 10, q);
    d.armTo('R', x + 2, y); d.armTo('L', x - 3, y + 1);
    P39I.bowl(d, x, y - 1, '#f8c8d8', ph === 'act' ? k : 0);
  },
  cup(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1, h = d.armTo('R', P39.lerp(9, 11, q), P39.lerp(12, 10, q));
    d.armTo('L', P39.lerp(2, 6, q), 12);
    d.px('#e8e0d0', h.x, h.y - 2, 2, 2); d.px('#c88a40', h.x, h.y - 2, 2, 1);
    if (ph === 'act') d.glow(() => { const s = k * 6; d.px(d.C.steam, h.x + Math.round(Math.sin(s)), h.y - 3 - Math.floor(s % 2)); }, 0.5);
  },
  drink(d, k, ph) {
    // 拿葫蘆平滑舉到嘴邊啜飲
    const q = ph === 'wind' ? P39.ease(k) : P39.kf(k, [[0, 0], [0.28, 1], [0.78, 1], [1, 0]]);
    const h = d.armTo('R', P39.lerp(9, 8, q), P39.lerp(12, 9, q)); d.armTo('L', 2, 12);
    d.px('#c87a30', h.x - 1, h.y - 2, 2, 2); d.px('#e8a050', h.x - 1 - (q > 0.7 ? 1 : 0), h.y - 3);
  },
  eat(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : P39.kf(k, [[0, 0], [0.28, 1], [0.55, 0.5], [0.78, 1], [1, 0]]);
    const h = d.armTo('R', P39.lerp(9, 8, q), P39.lerp(12, 9, q)); d.armTo('L', 2, 12);
    d.px('#f0e0b0', h.x - 1, h.y - 1, 2, 1);
  },
};

// ============================================================
//  掛上去
// ============================================================
(function () {
  if (typeof Explore === 'undefined') return;
  // 前搖：記下這一下要做哪個動作
  const em0 = Explore.emit;
  Explore.emit = function (ev, data) {
    try {
      if (!Explore.headless && data && data.id && Explore.run && Explore.run.party && Explore.run.party.includes(data.id) && (ev === 'swing' || (ev === 'cast' && data.pre))) Pose39.start(data.id, ev, data);
    } catch (e) { }
    return em0 ? em0.apply(this, arguments) : undefined;
  };
  // 招式特效：特效飛行的這段時間維持出招的姿勢
  const c0 = Explore.cast;
  Explore.cast = function (id, s) {
    const last = Explore.sfx ? Explore.sfx[Explore.sfx.length - 1] : null;
    const out = c0.apply(this, arguments);
    try {
      const r = Explore.run;
      if (!Explore.headless && r && r.party && r.party.includes(id) && Explore.sfx) {
        const e = Explore.sfx[Explore.sfx.length - 1], v = s && s.vfx, c = Pose39.cur[id];
        if (e && e !== last) {
          let m = null;
          if (v === 'potion' || v === 'snack') m = POSE39.skill[v];
          else if (c && c.skill && !c.h) m = c.m;
          if (m) { const h = { e, m }; Pose39.hold[id] = h; if (c && c.skill && c.m === m) { c.h = h; c.acted = true; } }
        }
      }
    } catch (err) { }
    return out;
  };
  // 畫身體時換成沒有手的貼圖，畫完身體馬上補上手臂與兵器
  const d0 = Explore.draw;
  if (!d0) return;
  Explore.draw = function (g) {
    const r = Explore.run;
    if (!r || Explore.headless || !g || !r.party || typeof getCharSprite !== 'function' || typeof LOOKS === 'undefined' || typeof buildCharGrid !== 'function') return d0.apply(this, arguments);
    const P = new Map();
    for (const id of r.party) { let st = null; try { st = Pose39.state(id); } catch (e) { } if (st && LOOKS[id]) P.set(LOOKS[id], { id, st }); }
    if (!P.size) return d0.apply(this, arguments);
    const gc0 = getCharSprite, used = new Set(), own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
    let pend = null;
    const gcs = function (look) {
      const p = P.get(look);
      if (p && !used.has(look)) { used.add(look); try { const c = Pose39.body(look); pend = { c, p, look }; return { idle: c, walk: c }; } catch (e) { } }
      return gc0.apply(this, arguments);
    };
    g.drawImage = function (img) {
      if (pend && img === pend.c && arguments.length >= 9) {
        const q = pend; pend = null;
        const dx = arguments[5], dy = arguments[6], s = arguments[7] / 12;
        let ops = [];
        try { ops = Pose39.ops(q.p.id, q.look, q.p.st); } catch (e) { }
        const plain = g.globalCompositeOperation === 'source-over';
        if (plain) Pose39.paint(g, ops, 'b', dx, dy, s);
        const out = di0.apply(this, arguments);
        if (plain) Pose39.paint(g, ops, 'f', dx, dy, s);
        return out;
      }
      return di0.apply(this, arguments);
    };
    getCharSprite = gcs;   // eslint-disable-line no-global-assign
    try { return d0.apply(this, arguments); }
    finally {
      getCharSprite = gc0;   // eslint-disable-line no-global-assign
      if (own) g.drawImage = di0; else delete g.drawImage;
    }
  };
})();
