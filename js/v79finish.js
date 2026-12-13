// ============================================================
//  v79：打王、比武的最後一擊
//  ・最後一擊打中之後畫面放慢：顏色褪掉、四周變暗、上下出現黑邊、集中線，
//    鏡頭慢慢往對手身上靠，對手身上聚起一團金光
//  ・慢動作結束：一道劍光把畫面斜斜劈開再合上，畫面重重震幾下、衝擊波散開，對手才倒下
//    （手機有震動功能的話也會震一下）
//  ・倒下之後跳出仙俠風的「擊敗」：墨痕一掃、金字砸下、蓋上「雲來」朱印，底下寫對手的名字
//  ・字還在的時候，劇情對話、戰利品頁、比武結算的對話都先等著；點畫面可以跳過
//  ・學會新招式、成就、小提示不在擊敗的當下跳：打王等戰利品頁收下（Win55），比武等比武後的對話全部說完，
//    一般戰鬥等怪物倒地（至少一秒）、打完接的對話也說完
//  ・無頭模擬、快轉（r.fast）、圖鑑重播都不放
//  ・比武要把對面全部打倒才算贏（v78ko）：主將先倒下時不放，等最後一個人倒下才放，鏡頭對準他
//  ・v82：對手倒下時頭上的台詞原本會被「擊敗」的墨痕和金字蓋住，現在改放到最上層，
//    先在頭上冒出來，「擊敗」跳出來的同時往上浮到字的上面，跟著字一起收掉（Fin79.grab／say）
//  （載入順序：放在最後；load＋250ms 才包，包在 Win55（＋120ms）的外面、v66 重播（＋400ms）的裡面）
// ============================================================
const Fin79 = {
  SLOW: 1.4,      // 慢動作幾秒（現實時間）
  RATE: 0.12,     // 慢動作時畫面時間走多快
  SHAKE: 0.85,    // 劈開＋震動幾秒
  TEXT_AT: 0.3,   // 震動開始後多久跳字
  TEXT: 2.4,      // 字停多久
  cur: null,      // 正在放的收尾（流程用）
  vis: null,      // 正在畫的收尾（畫面用；跳過字之後震動照樣畫完）
  gate: null,     // 字還在時，等著放的對話、戰利品頁
  buf: null,
  lastAdd: null,  // 最後倒下的同伴／小兵 { a, b }

  live(r, b) {
    return !!(r && b && (b.boss || r.arena) && !Explore.headless && !r.fast && typeof document !== 'undefined' && document.body);
  },
  spd() { return typeof G !== 'undefined' && G && G.exSpeed === 2 ? 0.7 : 1; },
  snd(name, delay) { try { if (typeof Sfx !== 'undefined' && Sfx.play) Sfx.play(name, delay); } catch (e) { } },
  clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
  ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); },
  out(x) { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) * (1 - x) * (1 - x); },
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t); },

  // ---------- 流程 ----------
  start(w0, self, args, r, b) {
    // 鏡頭對準最後倒下的人：比武主將先躺下、最後一擊落在同伴身上時（v78ko），對準那位同伴
    const la = Fin79.lastAdd, tg = r.arena && r.down78 && la && la.b === b && la.a ? la.a : b;
    let p = null;
    try { p = Explore.foePos(tg); } catch (e) { p = null; }
    p = p || { x: 240, y: 110 };
    const F = {
      r, b, w0, self, args, t0: performance.now(), slow: Fin79.SLOW * Fin79.spd(),
      fx: Fin79.clamp(Math.round(p.x), 60, 290), fy: Fin79.clamp(Math.round(p.y), 56, 132),
      name: b.name || '', struck: false, timers: [], el: null, box: null,
    };
    Fin79.cur = Fin79.vis = F;
    Explore.slowmo = 0; Explore.hitStop = 0;
    const d = document.createElement('div');
    d.id = 'fin79';
    d.addEventListener('click', () => Fin79.skip());
    d.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    document.body.appendChild(d);
    F.el = d;
    Fin79.snd('x_rumble');
    Fin79.snd('x_rise', Math.max(0, F.slow - 0.42));
    F.timers.push(setTimeout(() => Fin79.strike(F), F.slow * 1000));
    F.safe = setTimeout(() => Fin79.end(F), (F.slow + 8) * 1000);   // 保險：怎樣都會收掉，不會卡住畫面
  },
  // 慢動作結束：劈開、震動、對手倒下
  strike(F) {
    if (F.struck || Fin79.cur !== F) return;
    F.struck = true; F.ts = performance.now();
    F.timers.forEach(clearTimeout); F.timers = [];
    const { r, b } = F;
    if (!(Explore.run === r && r.battle === b && !r.over)) { Fin79.end(F); return; }   // 場面已經換了：原本的收尾不能再跑
    Fin79.gate = Fin79.gate || [];
    try { F.w0.apply(F.self, F.args); } catch (e) { console.error(e); }
    try { Fin79.grab(F); } catch (e) { console.error(e); }   // 倒下時說的話：搬到最上層，不讓「擊敗」蓋住
    Explore.shake = 0;
    Explore.flashT = 0.34; Explore.flashC = '255,248,225';
    try {
      Explore.burst(F.fx, F.fy, 36, ['#ffffff', '#fff0b0', '#ffd060', '#ff9a40'], 130, 0.85);
      Explore.burst(F.fx, F.fy, 14, ['#ffffff', '#e8f4ff'], 200, 0.4);
    } catch (e) { }
    Fin79.snd('x_goldboom');
    Fin79.snd('x_slash');
    try { const ua = navigator.userActivation; if (navigator.vibrate && !(ua && !ua.hasBeenActive)) navigator.vibrate([70, 40, 150]); } catch (e) { }   // 手機震一下（還沒點過畫面時瀏覽器不准震）
    const sw = document.getElementById('stage-wrap');
    if (sw) { sw.classList.remove('shk79'); void sw.offsetWidth; sw.classList.add('shk79'); setTimeout(() => sw.classList.remove('shk79'), 650); }
    F.timers.push(setTimeout(() => Fin79.text(F), Fin79.TEXT_AT * 1000));
  },
  // 跳出「擊敗」
  text(F) {
    if (Fin79.cur !== F || !F.el) return;
    const cv = document.getElementById('scene');
    const R = cv ? cv.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerWidth * 9 / 16 };
    const box = document.createElement('div');
    box.className = 'f79-box';
    box.style.cssText = `left:${R.left}px;top:${R.top}px;width:${R.width}px;height:${R.height}px;--w:${R.width}px`;
    box.innerHTML = Fin79.html(F, R.width);
    F.el.appendChild(box);
    F.box = box;
    Fin79.snd('x_brush');
    Fin79.snd('drum', 0.14);
    Fin79.snd('drum', 0.3);
    Fin79.snd('x_seal', 0.68);
    F.timers.push(setTimeout(() => Fin79.fade(F), Fin79.TEXT * 1000));
  },
  fade(F, quick) {
    if (Fin79.cur !== F || F.fading) return;
    F.fading = true;
    if (F.box) F.box.classList.add(quick ? 'out-q' : 'out');
    if (F.say) F.say.classList.add(quick ? 'out-q' : 'out');
    F.timers.push(setTimeout(() => Fin79.end(F), quick ? 200 : 380));
  },
  end(F) {
    if (Fin79.cur !== F) return;
    if (!F.struck) { Fin79.strike(F); if (Fin79.cur !== F) return; }
    F.timers.forEach(clearTimeout); F.timers = [];
    clearTimeout(F.safe);
    Fin79.cur = null;
    if (F.el) F.el.remove();
    F.el = F.box = F.say = null;
    Fin79.release();
  },
  release() {
    const q = Fin79.gate; Fin79.gate = null;
    if (q) q.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
  },
  // 點畫面：慢動作中就直接劈下去；字出來了就收掉
  skip() {
    const F = Fin79.cur;
    if (!F) return;
    if (!F.struck) return Fin79.strike(F);
    if (F.box) Fin79.fade(F, true);
  },

  // ---------- v82：對手的台詞浮到「擊敗」上面 ----------
  // 頭上的台詞原本畫在戰鬥畫面那一層（#speech-layer），剛好落在墨痕和金字的位置。
  // 劈開之後，對手頭上的台詞（等著冒的、已經冒出來的）都收過來，改由 say 放在收尾的最上層。
  // 劈開的當下收一次，之後每一格畫面（UI.syncSpeech 之前）再收一次，晚到的台詞也不會漏。
  grab(F) {
    const A = Explore.monAnchor;
    if (!A || !F.el || Fin79.cur !== F || Explore.run !== F.r) return;
    let q = null;
    const Q = Explore.speechQ;
    if (Q) for (let i = Q.length - 1; i >= 0; i--) if (Q[i] && Q[i].m === A) { if (!q) q = Q[i]; Q.splice(i, 1); }   // 同一個人說了好幾句：留最後一句
    const S = typeof UI !== 'undefined' && Array.isArray(UI.speech) ? UI.speech : null, k = S ? S.findIndex((s) => s.m === A) : -1;
    if (k >= 0) {
      const s = S[k];
      if (!q && !F.say && performance.now() < s.until) q = { text: s.el.textContent, cls: s.el.className, shown: true };
      s.el.remove(); S.splice(k, 1);
    }
    if (!q || !q.text) return;
    const t = q.shown || typeof Gender === 'undefined' ? q.text : Gender.tx(q.text, 'npc');   // 跟 UI.syncSpeech 一樣經過 Gender.tx
    Fin79.say(F, String(t), /\bmood\b/.test(q.cls || ''));
  },
  say(F, text, mood) {
    if (!F.el) return;
    const cv = document.getElementById('scene');
    const R = cv ? cv.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerWidth * 9 / 16 };
    const W = R.width, H = R.height, A = Explore.monAnchor || {};
    const ax = Number.isFinite(A.x) ? A.x : F.fx, ay = Number.isFinite(A.y) ? A.y : F.fy - 30;
    const fs = Math.max(11, Math.min(17, W / 30));
    const now = performance.now(), riseAt = F.ts + Fin79.TEXT_AT * 1000, RISE = 550;
    let el = F.say;
    const risen = !!el && now > riseAt + RISE;   // 已經浮上去之後又說了一句：留在上面換字就好
    if (!el) { el = document.createElement('div'); F.el.appendChild(el); F.say = el; }
    el.className = 'f79-say' + (mood ? ' mood' : '');
    el.textContent = text;
    el.style.fontSize = fs + 'px';
    el.style.maxWidth = Math.round(Math.min(W * 0.62, fs * 14)) + 'px';
    el.style.left = Math.round(R.left + Fin79.clamp(ax / 320 * W, W * 0.12, W * 0.88)) + 'px';
    // 從頭上冒出來；「擊敗」的墨痕從畫面 25% 開始，浮到 21% 停住（台詞太高就貼著視窗上緣往下放）
    const y0 = R.top + ay / 180 * H, h = el.offsetHeight + 8;
    const y1 = Math.min(y0, Math.max(R.top + H * 0.21, h + 4));
    el.style.top = Math.round(y1) + 'px';
    el.style.setProperty('--dy', (risen ? 0 : Math.round(y0 - y1)) + 'px');
    el.style.setProperty('--wait', (Math.max(0, riseAt - now) / 1000).toFixed(2) + 's');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';   // 換字時重新冒一次
  },

  // ---------- 比武：學會新招式、成就、小提示等對話說完才跳 ----------
  // 打王時 Win55 會收到戰利品頁看完；比武原本沒有收，結算一出來學招的大框就蓋上來。
  // 這裡從比武結算那一刻收著（用 v42fall 的那一套），比武後的對話全部說完（Arena.finish 的最後）才放出來。
  aHeld: false, aSafe: null,
  arenaHold() {
    if (typeof Fall42 === 'undefined' || Fin79.aHeld) return;
    Fall42.hold++; Fin79.aHeld = true;
    Fin79.aSafe = setTimeout(() => Fin79.arenaRelease(), 120000);   // 萬一卡住，兩分鐘後照樣放出來
  },
  arenaRelease() {
    if (!Fin79.aHeld) return;
    Fin79.aHeld = false; clearTimeout(Fin79.aSafe);
    Fall42.hold = Math.max(0, Fall42.hold - 1);
    if (!Fall42.hold) Fall42.release();
  },

  // ---------- 一般戰鬥：怪物倒地、打完接的對話說完，才跳學會新招式、成就、小提示 ----------
  BEAT: 1.0,      // 怪物倒地後至少等幾秒
  nHeld: 0,
  normalHold() {
    if (typeof Fall42 === 'undefined' || Explore.headless || typeof document === 'undefined') return;
    Fall42.hold++; Fin79.nHeld++;
    const t0 = performance.now();
    const tick = () => {
      if (!Fin79.nHeld) return;
      const dt = performance.now() - t0;
      // 對話還開著就再等（萬一卡住，兩分鐘後照樣放出來）
      if (dt < 120000 && (dt < Fin79.BEAT * 1000 || (typeof UI !== 'undefined' && UI.dlg))) { setTimeout(tick, 150); return; }
      Fin79.normalRelease();
    };
    setTimeout(tick, Fin79.BEAT * 1000);
  },
  normalRelease() {
    if (!Fin79.nHeld) return;
    Fin79.nHeld--;
    Fall42.hold = Math.max(0, Fall42.hold - 1);
    if (!Fall42.hold) Fall42.release();
  },

  // ---------- 字 ----------
  html(F, w) {
    const ch = (c, i) => `<span class="f79-c" style="--i:${i}"><i class="o">${c}</i><i class="f">${c}</i></span>`;
    let motes = '';
    for (let i = 0; i < 14; i++) {
      const x = 18 + Math.random() * 64, y = 30 + Math.random() * 40;
      motes += `<i class="f79-m" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--dx:${Math.round((Math.random() * 0.12 - 0.06) * w)}px;--dy:${Math.round((-0.05 - Math.random() * 0.1) * w)}px;animation-delay:${(0.35 + Math.random() * 0.6).toFixed(2)}s"></i>`;
    }
    return `<div class="f79-ink"><svg viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id="f79rough" x="-4%" y="-25%" width="108%" height="150%"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.14" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="16"/></filter>
          <linearGradient id="f79ink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1812"/><stop offset=".45" stop-color="#0b0705"/><stop offset="1" stop-color="#22100b"/></linearGradient>
        </defs>
        <g filter="url(#f79rough)">
          <path fill="url(#f79ink)" d="M10 80 C40 54 92 36 160 33 C262 28 382 31 470 35 C522 37 560 42 590 52 L582 60 L596 69 L578 76 L592 88 L574 94 C540 102 510 106 470 107 C382 111 262 113 160 109 C100 106 52 101 10 80 Z"/>
          <g fill="none" stroke="#0b0705" stroke-linecap="round" opacity=".8">
            <path d="M462 43 L598 39" stroke-width="5"/><path d="M470 57 L606 58" stroke-width="3"/>
            <path d="M466 84 L600 88" stroke-width="4"/><path d="M458 98 L586 103" stroke-width="3"/>
            <path d="M30 70 L4 66" stroke-width="3"/>
          </g>
        </g>
      </svg></div>
      <div class="f79-slash"></div>
      <div class="f79-word">${ch('擊', 0)}${ch('敗', 1)}<span class="f79-seal"><b>雲來</b></span></div>
      ${F.name ? `<div class="f79-name"><span>${Fin79.esc(F.name)}</span></div>` : ''}
      ${motes}`;
  },

  // ---------- 畫面 ----------
  buffer() {
    if (!Fin79.buf) { Fin79.buf = document.createElement('canvas'); Fin79.buf.width = 320; Fin79.buf.height = 180; }
    return Fin79.buf;
  },
  // 集中線：從畫面邊緣尖尖地指向對手，每 70 毫秒換一組
  rays(g, F, a) {
    let s = Math.floor(performance.now() / 70) * 7919 % 233280;
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    g.fillStyle = `rgba(255,255,255,${0.2 * a})`;
    for (let i = 0; i < 36; i++) {
      const an = rnd() * Math.PI * 2, r0 = 62 + rnd() * 46, r1 = 360, w = 1 + rnd() * 2.6;
      const c = Math.cos(an), sn = Math.sin(an);
      g.beginPath();
      g.moveTo(F.fx + c * r0, F.fy + sn * r0);
      g.lineTo(F.fx + c * r1 - sn * w, F.fy + sn * r1 + c * w);
      g.lineTo(F.fx + c * r1 + sn * w, F.fy + sn * r1 - c * w);
      g.closePath(); g.fill();
    }
  },
  // 對手身上聚起的金光：光點往中間收
  gather(g, F, t, a) {
    g.globalCompositeOperation = 'lighter';
    const R = 9 + 3 * Math.sin(t * 9) + 10 * Math.min(1, t / F.slow);
    const gl = g.createRadialGradient(F.fx, F.fy, 0, F.fx, F.fy, R * 2.2);
    gl.addColorStop(0, `rgba(255,240,190,${0.55 * a})`); gl.addColorStop(0.4, `rgba(255,190,80,${0.3 * a})`); gl.addColorStop(1, 'rgba(255,160,40,0)');
    g.fillStyle = gl; g.fillRect(F.fx - R * 2.2, F.fy - R * 2.2, R * 4.4, R * 4.4);
    for (let i = 0; i < 18; i++) {
      const ph = (t * 0.9 + i / 18) % 1, an = i * 2.39996 + Math.floor(t * 0.9 + i / 18) * 1.3, d = 96 * (1 - ph);
      g.fillStyle = i % 3 ? `rgba(255,220,120,${a * ph})` : `rgba(255,255,255,${a * ph})`;
      g.fillRect(Math.round(F.fx + Math.cos(an) * d) - 1, Math.round(F.fy + Math.sin(an) * d * 0.8) - 1, 2, 2);
    }
    g.globalCompositeOperation = 'source-over';
  },
  post(g, F) {
    const W = 320, H = 180, now = performance.now();
    const buf = Fin79.buffer(), bg = buf.getContext('2d');
    bg.imageSmoothingEnabled = false;
    bg.clearRect(0, 0, W, H); bg.drawImage(g.canvas, 0, 0);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
    if (!F.struck) {
      // ——— 慢動作 ———
      const t = (now - F.t0) / 1000, a = Fin79.ease(t / 0.3);
      const z = 1 + 0.1 * Fin79.out(t / F.slow);
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      g.translate(F.fx, F.fy); g.scale(z, z); g.translate(-F.fx, -F.fy);
      g.drawImage(buf, 0, 0);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'saturation';
      g.fillStyle = `rgba(128,128,128,${0.8 * a})`; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = `rgba(12,16,32,${0.24 * a})`; g.fillRect(0, 0, W, H);
      const vg = g.createRadialGradient(F.fx, F.fy, 26, F.fx, F.fy, 250);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.72 * a})`);
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      Fin79.rays(g, F, a);
      Fin79.gather(g, F, t, a);
      const lb = Math.round(16 * a);
      g.fillStyle = '#000'; g.fillRect(0, 0, W, lb); g.fillRect(0, H - lb, W, lb);
    } else {
      // ——— 劈開、震動 ———
      const ts = (now - F.ts) / 1000, u = ts / Fin79.SHAKE;
      if (u >= 1) { g.restore(); Fin79.vis = null; return; }
      const z = 1 + 0.1 * (1 - Fin79.out(u / 0.22));
      const amp = 8 * (1 - u) * (1 - u);
      const sx = amp * Math.sin(ts * Math.PI * 2 * 14), sy = amp * 0.65 * Math.sin(ts * Math.PI * 2 * 19 + 1.3);
      const SP = 9, sp = u < 0.05 ? SP * u / 0.05 : u < 0.18 ? SP : u < 0.45 ? SP * Math.pow(1 - (u - 0.18) / 0.27, 2) : 0;
      const an = -0.4, dx = Math.cos(an), dy = Math.sin(an), nx = -dy, ny = dx, L = 900;
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      g.translate(Math.round(sx), Math.round(sy));
      g.translate(F.fx, F.fy); g.scale(z, z); g.translate(-F.fx, -F.fy);
      if (sp > 0.3) {
        for (const side of [-1, 1]) {
          g.save();
          g.beginPath();
          g.moveTo(F.fx - dx * L, F.fy - dy * L); g.lineTo(F.fx + dx * L, F.fy + dy * L);
          g.lineTo(F.fx + dx * L + nx * L * side, F.fy + dy * L + ny * L * side); g.lineTo(F.fx - dx * L + nx * L * side, F.fy - dy * L + ny * L * side);
          g.closePath(); g.clip();
          g.drawImage(buf, Math.round(dx * sp * side + nx * sp * 0.5 * side), Math.round(dy * sp * side + ny * sp * 0.5 * side));
          g.restore();
        }
      } else g.drawImage(buf, 0, 0);
      // 劍光
      const la = u < 0.5 ? 1 - u / 0.5 : 0;
      if (la > 0) {
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        g.strokeStyle = `rgba(255,214,130,${0.55 * la})`; g.lineWidth = 7 * la + 1;
        g.beginPath(); g.moveTo(F.fx - dx * L, F.fy - dy * L); g.lineTo(F.fx + dx * L, F.fy + dy * L); g.stroke();
        g.strokeStyle = `rgba(255,255,255,${la})`; g.lineWidth = 2.4 * la + 0.6;
        g.beginPath(); g.moveTo(F.fx - dx * L, F.fy - dy * L); g.lineTo(F.fx + dx * L, F.fy + dy * L); g.stroke();
        g.globalCompositeOperation = 'source-over';
      }
      // 衝擊波
      for (const [d0, k] of [[0, 1], [0.12, 0.6]]) {
        const v = (u - d0) / (1 - d0);
        if (v <= 0) continue;
        const rr = 8 + 250 * Fin79.out(v), ra = Math.pow(1 - v, 1.5) * k;
        g.strokeStyle = `rgba(255,242,205,${ra})`; g.lineWidth = 4 * (1 - v) + 0.6;
        g.beginPath(); g.ellipse(F.fx, F.fy, rr, rr * 0.62, 0, 0, Math.PI * 2); g.stroke();
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      const lb = Math.round(16 * (1 - Fin79.out(u / 0.4)));
      if (lb > 0) { g.fillStyle = '#000'; g.fillRect(0, 0, W, lb); g.fillRect(0, H - lb, W, lb); }
    }
    g.restore();
  },

  // ---------- 掛上去 ----------
  install() {
    if (typeof Explore === 'undefined' || Explore.win._fin79) return;
    const E = Explore;
    const w0 = E.win;
    E.win = function () {
      const r = E.run, b = r && r.battle;
      if (Fin79.cur && Fin79.cur.b === b && b) return;   // 已經在收尾了
      if (r && b && !b.boss && !r.arena) Fin79.normalHold();   // 一般戰鬥：通知等怪物倒地再跳
      if (!Fin79.live(r, b)) return w0.apply(this, arguments);
      if (r.arena && typeof ARENA_KO_ALL !== 'undefined' && ARENA_KO_ALL && E.liveAdds(b).length) return w0.apply(this, arguments);   // v78ko：比武要把對面全部打倒，主將先倒下還不算完

      Fin79.start(w0, this, arguments, r, b);
    };
    E.win._fin79 = true;
    // 記下最後倒下的同伴／小兵（比武最後一擊落在同伴身上時，鏡頭要對準他）
    const ad0 = E.addDown;
    if (ad0) E.addDown = function (a) { const r = E.run; Fin79.lastAdd = { a, b: r && r.battle }; return ad0.apply(this, arguments); };
    // 慢動作：畫面時間放慢
    const u0 = E.update;
    E.update = function (dt) {
      const F = Fin79.vis;
      if (F && !F.struck && F === Fin79.cur) { E.slowmo = 0; E.hitStop = 0; dt *= Fin79.RATE; }
      return u0.call(this, dt);
    };
    // 畫完整個戰鬥畫面之後，再整張加工（鏡頭、褪色、劈開、震動）
    const d0 = E.draw;
    E.draw = function (g) {
      const out = d0.apply(this, arguments);
      const F = Fin79.vis;
      if (F && g && g.canvas) { try { Fin79.post(g, F); } catch (e) { Fin79.vis = null; try { g.restore(); } catch (x) { } } }
      const C = Fin79.cur;   // v82：晚到的台詞也搬上來（主迴圈畫完戰鬥畫面才跑 UI.syncSpeech）
      if (C && C.struck) { try { Fin79.grab(C); } catch (e) { } }
      return out;
    };
    Object.keys(d0).forEach((k) => { if (!(k in E.draw)) E.draw[k] = d0[k]; });
    // 字還在的時候，對話、戰利品頁先等著
    const gate = (o, k) => {
      if (!o || typeof o[k] !== 'function') return;
      const f0 = o[k];
      o[k] = function () {
        if (Fin79.gate) { const self = this, a = arguments; Fin79.gate.push(() => f0.apply(self, a)); return; }
        return f0.apply(this, arguments);
      };
    };
    if (typeof UI !== 'undefined') gate(UI, 'dialog');
    if (typeof Win55 !== 'undefined') gate(Win55, 'page');
    // 比武：結算起收著通知，對話說完才放（勁敵的那段對話也說完）
    if (typeof Arena !== 'undefined' && Arena.end && Arena.finish) {
      const ae0 = Arena.end;
      Arena.end = function () {
        const r = E.run;
        if (r && r.arena && !r.over && !E.headless && typeof document !== 'undefined') Fin79.arenaHold();
        return ae0.apply(this, arguments);
      };
      const af0 = Arena.finish;
      Arena.finish = function () {
        if (Fin79.aHeld) {
          const cb = Arena.onDone;
          Arena.onDone = function () { Arena.onDone = null; Fin79.arenaRelease(); if (cb) return cb.apply(this, arguments); };
        }
        return af0.apply(this, arguments);
      };
    }
  },
};

// Win55 在 load＋120ms 才包 Explore.win，這裡排在它後面（包在它外面）；v66 重播在 load＋400ms 才包，會在這一層外面
if (typeof window !== 'undefined') window.addEventListener('load', () => setTimeout(() => Fin79.install(), 250));
