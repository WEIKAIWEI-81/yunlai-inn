// ============================================================
//  v32：每個人的待機動作、戰鬥動作，晚上在大堂的位置與小動作（資料在 v32life.js 的 LIFE）
// ============================================================
// 晚上大堂的位置（場景座標，腳底那一點）
const NIGHT_SPOTS = {
  kitchen: [{ x: 270, y: 88 }, { x: 290, y: 122 }, { x: 270, y: 152 }, { x: 296, y: 154 }],
  counter: [{ x: 226, y: 70 }, { x: 226, y: 118 }, { x: 226, y: 134 }, { x: 226, y: 86 }],
  desk:    [{ x: 66, y: 158 }, { x: 92, y: 158 }, { x: 79, y: 146 }],
  stairs:  [{ x: 30, y: 84 }, { x: 40, y: 90 }, { x: 22, y: 70 }],
  window:  [{ x: 108, y: 56 }, { x: 166, y: 56 }, { x: 136, y: 58 }, { x: 196, y: 57 }],
  door:    [{ x: 46, y: 168 }, { x: 58, y: 174 }, { x: 44, y: 152 }],
  corner:  [{ x: 152, y: 170 }, { x: 118, y: 172 }, { x: 204, y: 170 }, { x: 14, y: 124 }],
};

const Life32 = {
  L(id) { return typeof LIFE !== 'undefined' && id ? LIFE[id] || null : null; },
  now() { return typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000; },
  // —— 待機：回傳偏移 ——
  idleOff(style, t) {
    switch (style) {
      case 'bob': return { x: 0, y: Math.floor(t * 1.5) % 2 };
      case 'bounce': { const k = (t * 0.8) % 2.4; return { x: 0, y: k < 0.4 ? -Math.round(Math.sin(k / 0.4 * Math.PI) * 3) : 0 }; }
      case 'sway': return { x: Math.round(Math.sin(t * 1.6)), y: 0 };
      case 'float': return { x: 0, y: -2 + Math.round(Math.sin(t * 2) * 1.5), shadow: true };
      case 'fidget': { const k = Math.floor(t * 2) % 7; return { x: k === 3 ? 1 : k === 5 ? -1 : 0, y: 0 }; }
      case 'nod': { const k = (t * 0.7) % 3; return { x: 0, y: k > 2.6 ? 1 : 0 }; }
      default: { const k = (t * 0.5) % 4; return { x: 0, y: k > 3.7 ? 1 : 0 }; }   // still：偶爾吸一口氣
    }
  },
  // —— 晚上的小動作（畫在人旁邊） ——
  drawAct(g, e, t) {
    const x = Math.round(e.x), y = Math.round(e.y), px = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    const blink = (p) => Math.floor(t * p) % 2 === 0;
    switch (e.act) {
      case 'tea': px('#e8e0d0', 6, -9, 3, 2); px('#7a5a3a', 6, -7, 3, 1); if (blink(2)) px('rgba(255,255,255,.7)', 7, -12 - Math.floor(t * 3) % 3); break;
      case 'wine': px('#8a5a3a', 6, -11, 3, 4); px('#c8a060', 7, -12); if (blink(1)) px('#a03a2a', 9, -9); break;
      case 'eat': px('#f0e8d8', 5, -8, 5, 2); px('#e0b060', 6, -9, 3, 1); if (blink(3)) px('#2a1a10', 8, -12, 1, 3); break;
      case 'read': case 'write': px('#f6f0e0', -2, -9, 5, 3); px('#7a5a3a', 0, -9, 1, 3); if (e.act === 'write' && blink(3)) px('#2a1a10', 2 + Math.floor(t * 2) % 2, -8); break;
      case 'knife': px('#c8c8d0', 6, -9, 4, 1); px('#6a4a2a', 4, -9, 2, 1); if (blink(4)) px('#ffffff', 9, -10); break;
      case 'sword': px('#d0d8e0', -8, -11, 1, 8); px('#8a6a3a', -9, -4, 3, 1); if (blink(2)) px('#ffffff', -8, -11 + Math.floor(t * 4) % 7); break;
      case 'music': { const k = (t * 1.2) % 2; px('#f0e0a0', 4 + Math.round(k * 2), -20 - Math.round(k * 4), 1, 3); px('#f0e0a0', 5 + Math.round(k * 2), -21 - Math.round(k * 4), 2, 1); break; }
      case 'abacus': case 'count': px('#6a4a2a', 5, -8, 6, 3); if (blink(4)) px(e.act === 'count' ? '#f0d050' : '#e8e0d0', 6 + Math.floor(t * 4) % 4, -7); break;
      case 'sew': case 'carve': px(e.act === 'sew' ? '#c8b898' : '#c89a60', 5, -7, 4, 2); if (blink(3)) px('#ffffff', 7 + Math.floor(t * 2) % 2, -9); break;
      case 'meditate': { const r = 6 + Math.floor(t * 2) % 4; g.fillStyle = 'rgba(180,200,255,.35)'; g.fillRect(x - r, y - 1, r * 2, 1); g.fillRect(x - r + 2, y - 3, r * 2 - 4, 1); break; }
      case 'pipe': px('#6a4a2a', 4, -13, 4, 1); if (blink(1)) { const k = Math.floor(t * 2) % 4; px('rgba(220,220,220,.6)', 8 + k, -16 - k * 2, 2, 2); } break;
      case 'dice': { const k = Math.floor(t * 3) % 3; px('#f8f8f0', 6, -6 - (k === 1 ? 2 : 0), 3, 3); px('#c03a2a', 7, -5 - (k === 1 ? 2 : 0)); break; }
      case 'stargaze': if (blink(1)) { px('#fff8c0', 2, -26); px('#fff8c0', 1, -25, 3, 1); } break;
      case 'doze': { const k = (t * 0.8) % 3; g.fillStyle = 'rgba(200,210,255,.8)'; g.fillRect(x + 4 + Math.round(k * 2), y - 22 - Math.round(k * 3), 3, 1); g.fillRect(x + 6 + Math.round(k * 2), y - 21 - Math.round(k * 3), 1, 1); g.fillRect(x + 4 + Math.round(k * 2), y - 20 - Math.round(k * 3), 3, 1); break; }
      case 'stretch': if (Math.floor(t * 0.5) % 4 === 0) { px(e.look && e.look.skin || '#f6d3b3', -5, -20, 2, 3); px(e.look && e.look.skin || '#f6d3b3', 3, -20, 2, 3); } break;
      case 'fan': px('#f0e0c0', 5 + (blink(3) ? 0 : 1), -13, 4, 3); px('#a06040', 6, -10); break;
      case 'herb': px('#8a8a8a', 5, -7, 5, 2); if (blink(2)) px('#7ac050', 6 + Math.floor(t * 3) % 3, -9); break;
      case 'pet': px('#e0a060', 7, -4, 5, 3); px('#e0a060', 11, -6, 2, 2); px('#2a1a10', 12, -6); if (blink(1)) px('#e0a060', 6, -6, 1, 2); break;
    }
  },
  // —— 戰鬥出手：k 從 0 到 1 ——
  lunge(id, k) {
    const st = (Life32.L(id) || {}).battle || 'dash', s = Math.sin(k * Math.PI);
    switch (st) {
      case 'leap': return { st, x: Math.round(s * 20), y: -Math.round(s * 12) };
      case 'flurry': return { st, x: Math.round(s * 14 + Math.sin(k * Math.PI * 6) * 3), y: 0 };
      case 'heavy': return { st, x: Math.round(k < 0.45 ? -k / 0.45 * 4 : Math.sin((k - 0.45) / 0.55 * Math.PI) * 22), y: 0, shake: k > 0.55 && k < 0.7 };
      case 'cast': return { st, x: Math.round(s * 3), y: 0, glow: s };
      case 'shoot': return { st, x: -Math.round(s * 3), y: 0, shot: k };
      case 'throw': return { st, x: Math.round(s * 6), y: 0, shot: k, many: true };
      case 'spin': return { st, x: Math.round(s * 16), y: 0, flip: Math.floor(k * 8) % 2 === 1 };
      default: return { st, x: Math.round(s * 18), y: 0 };
    }
  },
  // 出手時的特效：x,y 是角色左上角（畫成 24×36）
  battleFx(g, o, x, y) {
    if (!o) return;
    if (o.glow) {
      g.save(); g.globalAlpha = 0.5 * o.glow; g.fillStyle = '#b8d8ff';
      g.fillRect(x + 2, y + 6, 20, 1); g.fillRect(x, y + 14, 24, 1); g.fillRect(x + 2, y + 24, 20, 1);
      g.fillRect(x + 4, y - 2 - Math.round(o.glow * 4), 2, 2); g.fillRect(x + 18, y - 4 - Math.round(o.glow * 3), 2, 2);
      g.restore();
    }
    if (o.shot != null && o.shot > 0.2) {
      const p = (o.shot - 0.2) / 0.8, sx = x + 22 + Math.round(p * 150), sy = y + 16;
      g.fillStyle = o.many ? '#e0e8f0' : '#f0e0a0';
      if (o.many) { g.fillRect(sx, sy - 4, 3, 1); g.fillRect(sx - 6, sy, 3, 1); g.fillRect(sx - 2, sy + 4, 3, 1); }
      else { g.fillRect(sx - 8, sy, 9, 1); g.fillRect(sx, sy - 1, 2, 3); }
    }
    if (o.shake && typeof Explore !== 'undefined') Explore.shake = Math.max(Explore.shake || 0, 0.2);
  },
};

// ---------- 掛上去 ----------
(function () {
  if (typeof Sim === 'undefined' || !Sim.drawEntity) return;
  const de0 = Sim.drawEntity;
  Sim.drawEntity = function (g, e, min) {
    const L = Life32.L(e.id);
    if (!L || e.moving || (e.carry && e.carry.length) || e.party || (e.alpha != null && e.alpha < 1) || typeof getCharSprite !== 'function') return de0.apply(this, arguments);
    const t = Life32.now() + (e.phase || 0);
    const o = Life32.idleOff(L.idle, t);
    const spr = getCharSprite(e.look);
    g.fillStyle = o.shadow ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.25)';
    g.fillRect(Math.round(e.x - 4), Math.round(e.y - 1), 8, 2);
    if (e.flip) { g.save(); g.translate(Math.round(e.x + o.x) * 2, 0); g.scale(-1, 1); }
    g.drawImage(spr.idle, Math.round(e.x + o.x - 6), Math.round(e.y - 18 + o.y));
    if (e.flip) g.restore();
    if (e.act) Life32.drawAct(g, e, t);
  };
})();

if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof Game === 'undefined' || !Game.refreshIdle) return;
  // 夜晚：各就各位；睡著的人回房間
  const ri0 = Game.refreshIdle;
  Game.refreshIdle = function () {
    const out = ri0.apply(this, arguments);
    try {
      if (this.phase === 'night' && G && typeof LIFE !== 'undefined') {
        const used = {}, list = [];
        const sl = SCENE.slots ? SCENE.slots(G.innLevel) : SCENE.tableSlots;
        const tables = State.level().tables.map((seats, i) => ({ x: sl[i].x, y: sl[i].y, seats })).filter(t => t.x < SCENE.F2);
        let ti = 0, si = 0;
        for (const id of State.joined()) {
          if (!State.available(id)) continue;
          if (id !== 'player' && typeof Life !== 'undefined' && Life.asleep(id)) continue;
          const L = LIFE[id] || { spot: 'table', act: id === 'player' ? 'abacus' : null };
          let pos = null;
          const spots = NIGHT_SPOTS[L.spot];
          if (spots) { const n = used[L.spot] || 0; if (n < spots.length) { pos = spots[n]; used[L.spot] = n + 1; } }
          if (!pos && tables.length) {
            const tb = tables[ti]; pos = Sim.seatPos(tb, si); si++;
            if (si >= Math.min(tb.seats, 2)) { si = 0; ti = (ti + 1) % tables.length; }
          }
          if (pos) list.push({ id, look: LOOKS[id], x: pos.x, y: pos.y, moving: false, phase: Math.random() * 10, act: L.act });
        }
        this.idleWorkers = list;
      } else if (Array.isArray(this.idleWorkers)) {
        // 白天待命的人也帶上 id（才有自己的待機動作）
        const byLook = new Map(State.joined().map(id => [LOOKS[id], id]));
        for (const e of this.idleWorkers) if (!e.id && byLook.has(e.look)) e.id = byLook.get(e.look);
      }
    } catch (e) { }
    return out;
  };
  // 夜裡每做一件事就重新排一次（有人去睡了）
  if (typeof UI !== 'undefined' && UI.renderNight) {
    const rn0 = UI.renderNight;
    UI.renderNight = function () { const out = rn0.apply(this, arguments); try { if (Game.phase === 'night') Game.refreshIdle(); } catch (e) { } return out; };
  }
});
