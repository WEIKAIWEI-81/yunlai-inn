// ============================================================
//  v55：站著待命的動作重做
//  以前的 sway / fidget 會把整張人物圖左右挪一格，放大後看起來像人在抖。
//  現在改成頭、身體、腳分開畫：腳永遠踩在原地，
//  呼吸時上半身下沉一格、眨眼、眼珠往左右看、點頭、踮腳、小跳。
// ============================================================
const Idle55 = {
  // 眼睛的位置（12×18 格子）：第 7、8 列，第 4、7 欄
  EYE_ROWS: [7, 8], EYE_COLS: [4, 7],
  // 依角色與眼睛狀態做一張貼圖：open 原樣、shut 閉眼、L / R 眼珠往左 / 右
  spr(look, id, eye) {
    const base = getCharSprite(look, id).idle;
    if (!eye || eye === 'open' || typeof buildCharGrid !== 'function' || typeof PX === 'undefined') return base;
    const key = 'i55:' + (id || '') + ':' + eye + ':' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    let out = base;
    try {
      const rows = buildCharGrid(look, false, id || undefined).map(r => r.split(''));
      const isEye = ch => ch === 'e' || ch === 'E' || ch === 'y';
      const cells = [];
      for (const r of this.EYE_ROWS) for (const c of this.EYE_COLS) if (rows[r] && isEye(rows[r][c])) cells.push([r, c, rows[r][c]]);
      // 兩隻眼睛都找得到才動（戴面具、瀏海蓋住的就維持原樣）
      if (cells.some(x => x[2] && x[1] === 4) && cells.some(x => x[2] && x[1] === 7)) {
        if (eye === 'shut') {
          for (const [r, c] of cells) rows[r][c] = 's';
          for (const c of this.EYE_COLS) rows[8][c] = 'd';
        } else {
          const dx = eye === 'L' ? -1 : 1;
          for (const [r, c] of cells) rows[r][c] = 's';
          for (const [r, c, ch] of cells) rows[r][c + dx] = ch;
        }
        out = PX.fromRows(rows.map(r => r.join('')), charPalette(look, id || undefined));
      }
    } catch (err) { out = base; }
    PX.cache.set(key, out);
    return out;
  },
  // 每個人用自己的種子錯開節奏
  seed(e) { if (e._s55 == null) e._s55 = (e.phase != null ? e.phase : Math.random() * 10) * 7.31 % 1; return e._s55; },
  blink(t, s, every) {
    const P = every + s * 1.6, k = (t + s * 11) % P;
    if (k < 0.13) return true;
    return s > 0.6 && k > 0.3 && k < 0.42;   // 有些人會連眨兩下
  },
  // 回傳姿勢：y 整個人（含腳）上下；ly 上半身；hy 頭；eye；tap 抬哪隻腳；shadow 影子淡一點
  pose(style, t, s) {
    const o = { y: 0, ly: 0, hy: 0, eye: 'open', tap: '', shadow: false };
    const breath = (P, on = 0.55, off = 0.88) => { const k = ((t + s * P) % P) / P; return k >= on && k < off ? 1 : 0; };
    const glance = (P, len) => { const k = (t + s * 17) % P; if (k < len) return 'L'; if (k > P / 2 && k < P / 2 + len) return 'R'; return ''; };
    switch (style) {
      case 'bob':     // 手腳勤快的人：呼吸快一點
        o.ly = breath(1.8, 0.5, 1);
        break;
      case 'bounce': {  // 坐不住：每隔一會兒原地小跳一下
        o.ly = breath(2.6);
        const k = (t + s * 5) % 2.8;
        if (k < 0.36) { o.y = -Math.round(Math.sin(k / 0.36 * Math.PI) * 3); o.ly = 0; }
        else if (k < 0.46) o.ly = 1;                       // 落地時膝蓋一沉
        break;
      }
      case 'sway': {    // 悠哉：慢慢左右看，隨著節拍點一下頭
        o.ly = breath(3.0);
        o.eye = glance(7.2, 1.6) || 'open';
        const k = (t + s * 3) % 2.4;
        if (k < 0.3) o.hy = 1;
        break;
      }
      case 'fidget': {  // 閒不住：東張西望、腳尖點地
        o.ly = breath(2.4);
        o.eye = glance(3.4, 0.9) || 'open';
        const k = (t + s * 9) % 3.6;
        if (k < 0.16 || (k > 0.34 && k < 0.5)) o.tap = s > 0.5 ? 'R' : 'L';
        if (k > 2.2 && k < 2.34) o.y = -1;                // 踮一下腳
        break;
      }
      case 'nod': {     // 穩重：慢慢點頭
        o.ly = breath(3.2);
        const k = (t + s * 4) % 3.6;
        if (k > 2.9 && k < 3.4) { o.hy = 1; if (s > 0.4) o.eye = 'shut'; }
        break;
      }
      case 'float': {   // 不是凡人：整個人輕飄飄地上下
        o.y = -2 + Math.round(Math.sin((t + s * 6) * 2) * 1.5);
        o.shadow = true;
        break;
      }
      default:          // still：站得很穩，只有呼吸，偶爾瞄一眼
        o.ly = breath(4.0);
        o.eye = glance(11, 1.3) || 'open';
    }
    if (o.eye === 'open' && this.blink(t, s, style === 'nod' ? 4.6 : 3.4)) o.eye = 'shut';
    return o;
  },
  // 畫出來：腳（第 16–17 列）、身體（10–15）、頭（0–9）分開畫（永遠不讓頭身或身腳出現空隙）
  draw(g, e, style, t) {
    if (!e || !e.look || typeof getCharSprite !== 'function') return false;
    const s = this.seed(e), p = this.pose(style, t, s);
    const spr = this.spr(e.look, e.id, p.eye);
    const R = Math.round, x0 = R(e.x), y0 = R(e.y);
    const ly = Math.max(0, Math.min(1, R(p.ly) || 0));
    // 呼吸下沉與點頭同時發生時，總下沉最多 1px，避免頭陷進胸口
    const hy = Math.max(0, Math.min(1 - ly, R(p.hy) || 0));
    const sx = x0 - 6, sy = y0 - 18 + (R(p.y) || 0);
    g.fillStyle = p.shadow ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.25)';
    g.fillRect(x0 - 4, y0 - 1, 8, 2);
    if (e.flip) { g.save(); g.translate(x0 * 2, 0); g.scale(-1, 1); }
    if (p.tap) {
      const L = p.tap === 'L' ? 1 : 0, Rr = p.tap === 'R' ? 1 : 0;
      g.drawImage(spr, 0, 16, 6, 2, sx, sy + 16 - L, 6, 2);
      g.drawImage(spr, 6, 16, 6, 2, sx + 6, sy + 16 - Rr, 6, 2);
    } else g.drawImage(spr, 0, 16, 12, 2, sx, sy + 16, 12, 2);
    g.drawImage(spr, 0, 10, 12, 6, sx, sy + 10 + ly, 12, 6);
    g.drawImage(spr, 0, 0, 12, 10, sx, sy + ly + hy, 12, 10);
    if (e.flip) g.restore();
    return true;
  },
};

// 掛上：Life32 的待命畫法改用這裡
if (typeof Life32 !== 'undefined') {
  Life32.drawIdle = function (g, e, style, t) { try { return Idle55.draw(g, e, style, t); } catch (err) { return false; } };
}
