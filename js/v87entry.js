// ============================================================
//  v87：頭目登場的特別動作，和「強敵襲來」警告
//  ・頭目和異種一出現，先跳「強敵襲來」：一筆墨從左邊刷過去，一道朱紅從右邊刷回來墊在下面；
//    四個字大小不一（強、襲大，敵、來小），照鼓點從不同方向飛進來拼成一幅字，每個字落下時背後濺開一團墨。
//    鑼鈸那一下蓋上朱印、名字寫上朱紅那一筆；停半拍，一道刀光斜斜劃過整幅字，下一拍沿著刀痕裂成兩半往兩邊滑開，
//    後面正在登場的頭目就露出來了（咚、咚、強、敵、襲、來、鏘、……、鏘、轟）。
//    頭目是紅金色，異種是紫色。鼓聲用 WebAudio 照拍子排好，跟畫面對得上（ENTRY87.W 是拍子表、ENTRY87.CH 是字的排法）
//  ・警告快收掉時，頭目開始自己的登場。27 隻各有一套動作和特效（表在 ENTRY87.T），例如：
//    燼心地龍從噴發的岩漿柱裡衝出來、殭屍王一下一下從地底下掙出來、隕星天狗先抓開一道異空間的裂縫再從裡面鑽出來
//  ・頭目現身之前，牠的血條、光暈、戰場變化和小兵都先藏著；現身那一下（閃光、震動）才一起出現，
//    頭目曲也在那一下才開始放，之前還是祕境的曲子
//  ・登場播完才開始第一回合，頭目頭上的第一句台詞也等到那時候才冒出來。點一下畫面可以跳過
//  ・異種：遇敵時（還沒選戰鬥或逃走）先跳紫色警告，牠從一團紫色妖氣裡凝出來；寶箱裡跳出來的、劇情裡的異種戰在開打時跳
//  ・無頭模擬、快轉、比武、圖鑑重播都不放；戰鬥速度調快時整段一起變快
//  ・v109：整段放慢 ×1.2（ENTRY87.B 0.2 → 0.24）；遇到異種時照實際遇到的那一隻判斷要不要放（以前抽到沒有異種的妖物、
//    被 v86 換成異種時不放），對話還開著就等說完再放
//  ・只改畫面和聲音，不動戰鬥。開打那一刻不呼叫 Math.random（v66 錄頭目戰時，那一刻的亂數是戰鬥用的種子亂數）
//  （包 Explore.startBattle、encounter、mon、BGM.scene、Synth.sfx；load 後 300ms 再包 Explore.draw、drawFx、update，
//    排在 v79finish 外面。頭目還沒現身時，畫面那一層暫時把 r.battle 換成只有頭目一隻的遇敵狀態來畫）
// ============================================================

const ENTRY87 = {
  B: 0.24,       // 一個八分音符幾秒（125 BPM；v109 從 0.2 放慢成 ×1.2）
  OV: 0.72,      // 頭目在警告收掉之前多久開始登場（秒；v109 跟著 ×1.2）
  LOOK: 0.12,    // 聲音提早多久排進 WebAudio（秒）
  // 警告的拍子（第幾個八分音符）：boom 開場的鼓、ban 朱紅那一筆、chars 四個字落下、crash 鑼鈸（朱印）、
  // slash 刀光劃過、cut 裂開、len 總長
  W: {
    boss: { boom: [0, 2], ban: 2, chars: [4, 5, 6, 7], crash: 8, slash: 10, cut: 11, len: 13 },
    elite: { boom: [0], ban: 1, chars: [2, 3, 4, 5], crash: 6, slash: 7.5, cut: 8.5, len: 10 },
  },
  WORD: ['強', '敵', '襲', '來'],
  // 四個字：中心位置（框寬、框高的 %）、大小（框寬的幾倍）、從哪裡飛進來（以字的大小為單位）和那時轉幾度、落定後歪幾度
  CH: [
    { x: 28, y: 43, s: 0.21, fx: -0.8, fy: -0.5, fr: -20, r: -5 },
    { x: 42.5, y: 57, s: 0.115, fx: -0.1, fy: 1.2, fr: 16, r: 4 },
    { x: 57.5, y: 42, s: 0.21, fx: 0.8, fy: -0.6, fr: 18, r: 3 },
    { x: 72.5, y: 56, s: 0.13, fx: 1.1, fy: 0.3, fr: -14, r: -4 },
  ],
  CUT: [78, 16],  // 刀痕：左端、右端在框高的幾 %
  ELITE_OV: 0.48, // 異種在警告收掉之前多久開始凝聚（v109 跟著 ×1.2）
  T: {},          // 每隻頭目的登場（下面填）
};

// ---------- 小工具 ----------
const K87 = {
  cl: (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  seg: (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))),
  ease(x) { x = K87.cl(x); return x * x * (3 - 2 * x); },
  out(x) { x = K87.cl(x); return 1 - (1 - x) * (1 - x) * (1 - x); },
  inn(x) { x = K87.cl(x); return x * x; },
  back(x) { x = K87.cl(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  rr: (a, b) => a + Math.random() * (b - a),
  pick: (a) => a[Math.floor(Math.random() * a.length)],
  // 同一個種子每一格畫面都得到同一串數字（裂縫、劍的位置不會亂跳）
  sr(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  // 吼叫：這段時間換成出手的姿勢
  pz: (t, at, d = 0.35) => (t >= at && t < at + d ? 'atk' : null),
};

// ============================================================
//  流程
// ============================================================
const Entry87 = {
  cur: null,      // 正在放的登場
  pre: null,      // 開打（或遇敵）的那一刻，還不知道要不要放
  raw: false,     // 自己在畫的時候，不要再攔
  parts: [],      // 粒子
  timer: null,
  mon0: null,
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t).replace(/[<>&"]/g, ''); },
  now() { return performance.now(); },
  rate() { return typeof G !== 'undefined' && G && G.exSpeed === 2 ? 1 / 0.72 : 1; },
  live(r) {
    return !!(r && typeof Explore !== 'undefined' && !Explore.headless && !r.fast && !r.arena && !r.rp66 && !r.over
      && typeof document !== 'undefined' && document.body
      && !(typeof RP66 !== 'undefined' && RP66.mode === 'play')
      && !(typeof Fin79 !== 'undefined' && Fin79.cur));
  },
  isBoss(id) { const d = typeof ENEMIES !== 'undefined' && ENEMIES[id]; return !!(d && d.boss && !d.arena && !d.look); },
  idOf(spec) { return typeof spec === 'string' ? spec : Array.isArray(spec) ? spec[0] : spec && spec.id; },
  shake(v) { Explore.shake = Math.max(Explore.shake || 0, v); },
  flash(C, c, a, d) { if (C) C.fl.push({ e: C.e, d: d || 0.3, c, a }); },
  once(C, key, t, at) { if (t >= at && !C.once[key]) { C.once[key] = true; return true; } return false; },

  // 開始（開打或遇敵那一刻呼叫；這裡不能用 Math.random）
  begin(o) {
    if (Entry87.cur) Entry87.finish(Entry87.cur, true);   // 上一段還沒播完：直接收掉（不放現身特效，這裡可能在種子亂數裡）
    const boss = o.kind === 'boss', id = o.id;
    const T = boss ? (ENTRY87.T[id] || ENTRY87.T._default) : ENTRY87.T._elite;
    const W = ENTRY87.W[boss ? 'boss' : 'elite'], B = ENTRY87.B, wl = W.len * B;
    const e0 = boss ? wl - ENTRY87.OV : wl - ENTRY87.ELITE_OV;   // 登場的第 0 秒落在整段的哪裡
    const C = Object.assign({
      kind: o.kind, boss, id, T, W, wl, e0, e: 0, te: -e0, t0: Entry87.now(), rate: Entry87.rate(),
      cues: [], fl: [], once: {}, mons: [], held: [], hitDone: false, shown: false, done: false,
      music: !(boss && o.b), S: { show: false }, B: null,
    }, o);
    C.end = Math.max(wl, e0 + T.dur);
    C.size = boss && typeof BOSS57 !== 'undefined' ? BOSS57.get(id).s : Explore.foeW(id, true) / 2;
    C.fake = o.b ? { spec: { id, L: o.b.L, adds: [] }, opts: { elite: !!o.b.elite, el86: !!o.b.el86 }, loot: null, fake87: true } : null;
    // 聲音：警告的鼓，再接頭目自己的
    const q = (e, f) => C.cues.push({ e, f });
    W.boom.forEach((n) => q(n * B, boss ? 'w87_boom' : 'w87_eboom'));
    q(0, boss ? 'w87_drone' : 'w87_edrone');
    W.chars.forEach((n, i) => { q(n * B, 'w87_c' + (i + 1)); q(n * B, () => Entry87.shake(ENTRY87.CH[i].s > 0.16 ? 0.22 : 0.12)); });
    q(W.crash * B, boss ? 'w87_crash' : 'w87_ecrash'); q(W.crash * B, () => Entry87.shake(0.35));
    q(W.slash * B, boss ? 'w87_slash' : 'w87_eslash'); q(W.slash * B, () => { if (Entry87.cur === C) Entry87.flash(C, '255,255,255', 0.2, 0.12); });
    q(W.cut * B, boss ? 'w87_cut' : 'w87_ecut'); q(W.cut * B, () => Entry87.cutFx(C));
    (T.snd || []).forEach(([t, n]) => q(e0 + t, n));
    if (T.roar != null) q(e0 + T.roar, 'voice');
    C.cues.sort((a, b) => a.e - b.e);
    C.beats = [...W.boom, ...W.chars, W.crash, W.cut].map((n) => n * B);
    C.big = [W.crash * B, W.cut * B];
    Explore.anim.enemyIn = 0;
    Entry87.cur = C;
    Entry87.parts.length = 0;
    try { Entry87.dom(C); } catch (e) { console.warn('v87entry', e); }
    C.safe = setTimeout(() => Entry87.finish(C), (C.end / C.rate + 8) * 1000);   // 保險：怎樣都會收掉，不會卡住戰鬥
    if (!Entry87.timer) Entry87.timer = setInterval(Entry87.tick, 25);
    setTimeout(Entry87.tick, 0);
    return C;
  },
  // 每 25 毫秒：排聲音、到點換階段
  tick() {
    const C = Entry87.cur;
    if (!C) { clearInterval(Entry87.timer); Entry87.timer = null; return; }
    const r = Explore.run;
    if (!r || r !== C.r || r.over || (C.b && r.battle !== C.b) || (!C.b && C.enc && r.encounter !== C.enc)) return Entry87.finish(C, true);
    C.e = (Entry87.now() - C.t0) / 1000 * C.rate; C.te = C.e - C.e0;
    for (const q of C.cues) {
      if (q.done || q.e > C.e + ENTRY87.LOOK) continue;
      q.done = true;
      if (C.e - q.e > 0.25) continue;   // 分頁在背景、晚了很多：不補放
      const dl = Math.max(0, (q.e - C.e) / C.rate);
      try {
        if (typeof q.f === 'function') { if (dl > 0.03) setTimeout(q.f, dl * 1000); else q.f(); }
        else if (q.f === 'voice') { if (typeof Voice41 !== 'undefined' && Voice41.say) Voice41.say(C.b || C.id, 'cry', dl); }
        else if (typeof Sfx !== 'undefined' && Sfx.play) Sfx.play(q.f, dl);
      } catch (e) { }
    }
    if (!C.hitDone && C.te >= C.T.hit) Entry87.hit(C);
    if (C.e >= C.end) Entry87.finish(C);
  },
  // 現身的那一下：換回真正的戰鬥畫面（血條、光暈、小兵、戰場變化），頭目曲開始
  hit(C) {
    if (C.hitDone) return;
    C.hitDone = true; C.shown = true;
    if (C.boss && C.b) { C.music = true; try { if (typeof BGM !== 'undefined' && BGM.update) BGM.update(); } catch (e) { } }
    Entry87.shake(C.T.shake != null ? C.T.shake : 0.45);
    Entry87.flash(C, C.T.flash || '255,255,255', C.T.flashA != null ? C.T.flashA : 0.55, 0.38);
    try {
      const B = C.B || Entry87.geo(C);
      if (C.T.onHit) C.T.onHit(C, B);
      // 小兵、同夥從煙裡冒出來
      const b = C.b, r = C.r;
      if (b && b.adds && b.adds.length && Explore.foePos) for (const a of b.adds) { const p = Explore.foePos(a); if (p) P87.puff(p.x, p.y + (p.h || 40) * 0.3, C.boss); }
      else if (!b && C.enc && C.enc.spec && C.enc.spec.adds) C.enc.spec.adds.forEach((m, i) => { const w = Explore.addW(m.id, false); P87.puff(Explore.addX({ slot: i }), Explore.addFoot(false) - w * 0.25, false); });
      void r;
    } catch (e) { }
  },
  // 收尾：拿掉警告、放出等著的台詞和第一回合
  finish(C, abort) {
    if (!C || C.done) return;
    C.done = true;
    if (Entry87.cur === C) Entry87.cur = null;
    clearTimeout(C.safe);
    if (!abort && !C.hitDone) Entry87.hit(C);   // 點畫面跳過：直接現身
    C.shown = true; C.music = true;
    if (C.el) { const el = C.el; C.el = null; if (C.box) C.box.classList.add('out'); setTimeout(() => el.remove(), 200); }
    try { if (typeof BGM !== 'undefined' && BGM.update) BGM.update(); } catch (e) { }
    const r = Explore.run;
    const same = !!(r && r === C.r && !r.over && (!C.b || r.battle === C.b) && (C.b || !C.enc || r.encounter === C.enc));
    // 頭上的第一句台詞（叫聲在現身時叫過了，這裡不再叫一次）
    const mons = C.mons; C.mons = [];
    if (same && mons.length) {
      const V = typeof Voice41 !== 'undefined' ? Voice41 : null, say0 = V && V.say;
      if (V) V.say = function () { return false; };
      try { for (const m of mons) { try { Entry87.mon0.apply(m[0], m[1]); } catch (e) { } } }
      finally { if (V) V.say = say0; }
    }
    // 第一回合
    const held = C.held; C.held = [];
    if (same) for (const [fn, ms] of held) setTimeout(fn, Math.max(0, ms || 0));
  },
  skip() { const C = Entry87.cur; if (C) Entry87.finish(C); },
  // 決定不放（例如異種被換回一般妖物）：把攔下來的東西照原樣放出去
  flushPre(P, held) {
    for (const m of P.mons) { try { Entry87.mon0.apply(m[0], m[1]); } catch (e) { } }
    for (const [fn, ms] of held || []) setTimeout(fn, Math.max(0, ms || 0));
  },

  // ---------- 位置 ----------
  // 跟 explore.js 畫敵人的算法一樣：貼圖（不含留白）的方框，加上頭目的受擊中心和嘴
  geo(C) {
    const d = ENEMIES[C.id] || {}, t = Explore.t || 0;
    const flyS = ['bat', 'wisp', 'ghost', 'bird'].includes(d.spr);
    let w, cx, ft, hx, hy, mouth = null, fly = flyS;
    if (C.boss && typeof BOSS57 !== 'undefined') {
      const L = BOSS57.get(C.id); w = L.w; cx = L.x; ft = L.foot; fly = flyS && !L.ground;
      hx = L.cx; hy = L.cy; mouth = L.mouth;
    } else { w = Explore.foeW(C.id, true); cx = 240; ft = 166; }
    const off = fly ? 10 + Math.round(Math.sin(t * 3) * 3) : 0;
    ft -= off;
    if (hx == null) { hx = cx; hy = ft - w / 2; } else hy -= off;
    const vx = (Math.max(cx - w / 2, 6) + Math.min(cx + w / 2, 314)) / 2;   // 畫面裡看得到的那一塊的中間（大型的頭目有一半在畫面外）
    return { x: cx - w / 2, y: ft - w, w, h: w, cx, ft, top: ft - w, cy: ft - w / 2, hx, hy, vx, mouth };
  },

  // ---------- 警告（HTML，蓋在戰鬥畫面上） ----------
  // 一筆墨從左刷到右，朱紅一筆從右刷回來墊在下面；四個字從不同方向飛進來，落下時背後濺開一團墨；
  // 鑼鈸那一下蓋朱印、寫上名字；刀光斜斜劃過，下一拍整幅字沿刀痕裂成兩半滑開。
  // 要裂成兩半，所以同一幅字放兩份（.w87-half.a 上半、.b 下半，各用 clip-path 切）；刀光劃過之前只看得到 .a 的整張。
  // 這裡不能用 Math.random（開打那一刻），墨跡用頭目 id 當種子
  n87: 0,
  dom(C) {
    const cv = document.getElementById('scene');
    const R = cv ? cv.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerWidth * 9 / 16 };
    const el = document.createElement('div');
    el.id = 'w87';
    el.addEventListener('click', (ev) => { ev.stopPropagation(); Entry87.skip(); });
    el.addEventListener('touchmove', (ev) => ev.preventDefault(), { passive: false });
    const box = document.createElement('div');
    box.className = 'w87-box' + (C.boss ? '' : ' el');
    const W = C.W, L = W.len, b = ENTRY87.B / C.rate, s = (n) => (Math.max(0, n) * b).toFixed(3) + 's';
    // 刀痕：從左邊往右上斜。--ba 角度、--bl 長度；--k 刀光劃過時兩半先錯開一點，--s 裂開後滑多遠（上半往右上，下半反過來）
    const [y1, y2] = ENTRY87.CUT, Wd = R.width, Hd = R.height;
    const lx = Wd, ly = (y2 - y1) / 100 * Hd, ln = Math.hypot(lx, ly) || 1, ux = lx / ln, uy = ly / ln, nx = uy, ny = -ux;
    const px = (v) => v.toFixed(1) + 'px';
    const mv = (k, a, c) => `--${k}x:${px((ux * a + nx * c) * Wd)};--${k}y:${px((uy * a + ny * c) * Wd)};`;
    box.style.cssText = `left:${R.left}px;top:${R.top}px;width:${Wd}px;height:${Hd}px;--w:${Wd}px;` +
      `--y1:${y1}%;--y2:${y2}%;--ba:${Math.atan2(ly, lx).toFixed(4)}rad;--bl:${px(ln)};` + mv('k', 0, 0.0025) + mv('s', 0.07, 0.03);
    let sd = 7;
    for (const ch of String(C.id || '')) sd = (Math.imul(sd, 31) + ch.charCodeAt(0)) >>> 0;
    const CH = ENTRY87.CH, n = ++Entry87.n87;
    const ink = Entry87.brush(sd, { h: 76, hair: 10, gap: 9 }), ban = Entry87.brush(sd + 7, { h: 58, hair: 6, gap: 4 });
    const sp = ENTRY87.WORD.map((c, i) => {
      const o = CH[i], z = (o.s * 1.6).toFixed(3);
      return `<div class="w87-sp" style="left:${o.x}%;top:${o.y}%;width:calc(var(--w) * ${z});height:calc(var(--w) * ${z});animation:w87splat ${s(0.9)} cubic-bezier(.2,1.3,.4,1) ${s(W.chars[i])} both">${Entry87.splat(sd + i * 101)}</div>`;
    }).join('');
    // 字在落下那一拍剛好砸到（飛的動畫 40% 的地方），所以提早一點出發
    const chars = ENTRY87.WORD.map((c, i) => {
      const o = CH[i];
      return `<span class="w87-c" style="left:${o.x}%;top:${o.y}%;font-size:calc(var(--w) * ${o.s});--fx:${o.fx}em;--fy:${o.fy}em;--fr:${o.fr}deg;--r:${o.r}deg;` +
        `animation:w87fly ${s(1.2)} cubic-bezier(.35,.6,.4,1) ${s(W.chars[i] - 0.48)} both"><i class="o">${c}</i><i class="f">${c}</i></span>`;
    }).join('');
    const nm = Entry87.esc(C.name || '');
    const jolt = W.chars.map((t, i) => `w87jolt${CH[i].s > 0.16 ? 'L' : 'S'} ${s(0.9)} ease-out ${s(t)}`).concat(`w87bang ${s(2.2)} ease-out ${s(W.crash)}`).join(',');
    const art = (k) => `<div class="w87-art" style="animation:${jolt}">` +
      `<div class="w87-ink" style="animation:w87wipeL ${s(1.7)} cubic-bezier(.3,.8,.3,1) 0s both">${ink.replace(/MID/g, `w87m${n}${k}a`)}</div>` +
      `<div class="w87-ban" style="animation:w87wipeR ${s(1.5)} cubic-bezier(.3,.8,.3,1) ${s(W.ban)} both">${ban.replace(/MID/g, `w87m${n}${k}b`)}</div>` +
      sp + chars +
      `<div class="w87-seal" style="animation:w87seal ${s(1.1)} cubic-bezier(.3,.7,.4,1) ${s(W.crash - 0.44)} both"><b>${C.boss ? '頭目' : '異種'}</b></div>` +
      (nm ? `<div class="w87-name"><span style="animation:w87name ${s(2)} cubic-bezier(.2,.9,.3,1) ${s(W.crash + 0.3)} both">${nm}</span></div>` : '') +
      `<div class="w87-shine" style="animation:w87shine ${s(2.5)} ease-out ${s(W.crash)} both"></div>` +
      `</div>`;
    const sw = W.slash, cu = W.cut, out = `${s(L - cu)} cubic-bezier(.15,.7,.3,1) ${s(cu)} forwards`;
    const half = (k) => `<div class="w87-half ${k ? 'b' : 'a'}" style="animation:${k ? 'w87on' : 'w87clip'} 1ms linear ${s(sw)} both, ` +
      `w87crack${k ? 'B' : 'A'} ${s(0.5)} ease-out ${s(sw + 0.4)} forwards, w87split${k ? 'B' : 'A'} ${out}">${art(k)}</div>`;
    box.innerHTML = half(0) + half(1) +
      `<div class="w87-blade" style="animation:w87blade ${s(0.45)} cubic-bezier(.4,0,.6,1) ${s(sw)} both, w87bladeX ${s(1.4)} ease-out ${s(cu)} forwards"></div>` +
      `<div class="w87-tip" style="animation:w87tip ${s(0.5)} cubic-bezier(.4,0,.6,1) ${s(sw)} both"></div>` +
      `<div class="w87-flash" style="animation:w87flash ${s(1.6)} ease-out ${s(W.crash)} both, w87flashS ${s(0.8)} ease-out ${s(sw)}, w87flash ${s(1.6)} ease-out ${s(cu)} forwards"></div>`;
    el.appendChild(box);
    document.body.appendChild(el);
    C.el = el; C.box = box;
  },
  // 一筆墨的 SVG（畫在 1000×200 裡，拉伸到放的地方）：左邊起筆圓鈍，越往右越細，收筆散成幾道飛白。
  // o.h 筆的半寬、o.hair 收筆的毛數、o.gap 筆裡面透光的縫。MID 是遮罩的 id，放進去之前換掉
  brush(seed, o) {
    const R = K87.sr(seed), f = (v) => v.toFixed(1), N = 36, x0 = 26, x1 = 900, top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const k = i / N, x = x0 + (x1 - x0) * k;
      const th = Math.min(1, 0.62 + k * 9) * (k > 0.62 ? 1 - (k - 0.62) * 1.25 : 1);
      const h = o.h * th, wv = Math.sin(k * 4.4 + (seed % 7)) * 5;
      top.push(`${f(x)} ${f(100 - h + wv + (R() - 0.5) * 8)}`);
      bot.push(`${f(x)} ${f(100 + h + wv * 0.5 + (R() - 0.5) * 8)}`);
    }
    const d = `M${top.join('L')}L${f(x1 + 34)} ${f(100 + (R() - 0.5) * 24)}L${bot.slice().reverse().join('L')}Q${x0 - 36} ${f(100 + (R() - 0.5) * 12)} ${top[0]}Z`;
    const ht = o.h * 0.53, line = (xa, ya, xb, yb, w, bend) =>
      `<path d="M${f(xa)} ${f(ya)}Q${f((xa + xb) / 2)} ${f((ya + yb) / 2 + bend)} ${f(xb)} ${f(yb)}" stroke-width="${f(w)}"/>`;
    let hair = '', gap = '', tex = '';
    for (let j = 0; j < o.hair; j++) {
      const y = 100 + ((j + 0.5) / o.hair - 0.5) * 2.2 * ht + (R() - 0.5) * 6;
      hair += line(600 + R() * 220, y, 930 + R() * 66, y + (R() - 0.5) * 12, 2 + R() * 7, (R() - 0.5) * 8);
    }
    for (let j = 0; j < o.gap; j++) {
      const xa = 420 + R() * 380, y = 100 + (R() - 0.5) * 1.5 * o.h;
      gap += line(xa, y, Math.min(1000, xa + 90 + R() * 240), y + (R() - 0.5) * 6, 1.5 + R() * 4, 0);
    }
    // 筆毛的痕跡：深色細紋為主，幾道淡的
    for (let j = 0; j < 16; j++) {
      const y = 100 + (R() - 0.5) * 1.7 * o.h, xa = 30 + R() * 260;
      tex += line(xa, y, xa + 260 + R() * 560, y + (R() - 0.5) * 8, 0.8 + R() * 2.6, (R() - 0.5) * 6).replace('/>', ` class="${j % 4 ? 'd' : 'l'}" stroke-opacity="${(0.25 + R() * 0.5).toFixed(2)}"/>`);
    }
    return `<svg viewBox="0 0 1000 200" preserveAspectRatio="none"><defs><mask id="MID" maskUnits="userSpaceOnUse" x="-60" y="-60" width="1120" height="320">` +
      `<rect x="-60" y="-60" width="1120" height="320" fill="#fff"/><g stroke="#000" stroke-linecap="round" fill="none">${gap}</g></mask></defs>` +
      `<g mask="url(#MID)"><path class="b" d="${d}"/><g class="h" fill="none" stroke-linecap="round">${hair}</g><g class="t" fill="none" stroke-linecap="round">${tex}</g></g></svg>`;
  },
  // 一團濺開的墨（畫在 -100～100 裡）：中間一塊不規則的墨，往外噴幾根尖刺和一些墨點
  splat(seed) {
    const R = K87.sr(seed), f = (v) => v.toFixed(1), M = 16, P = [];
    for (let i = 0; i < M; i++) {
      const a = (i + R() * 0.4) / M * 6.2832, r = 40 + R() * 16 + (R() < 0.3 ? 12 : 0);
      P.push([Math.cos(a) * r, Math.sin(a) * r * 0.9]);
    }
    const mid = (p, q) => `${f((p[0] + q[0]) / 2)} ${f((p[1] + q[1]) / 2)}`;
    let d = `M${mid(P[M - 1], P[0])}`;
    for (let i = 0; i < M; i++) d += `Q${f(P[i][0])} ${f(P[i][1])} ${mid(P[i], P[(i + 1) % M])}`;
    d += 'Z';
    for (let i = 0; i < 7; i++) {
      const a = R() * 6.2832, w = 0.07 + R() * 0.07, r0 = 42, r1 = 66 + R() * 30;
      d += `M${f(Math.cos(a - w) * r0)} ${f(Math.sin(a - w) * r0)}L${f(Math.cos(a) * r1)} ${f(Math.sin(a) * r1)}L${f(Math.cos(a + w) * r0)} ${f(Math.sin(a + w) * r0)}Z`;
    }
    let dots = '';
    for (let i = 0; i < 12; i++) {
      const a = R() * 6.2832, r = 60 + R() * 36;
      dots += `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r * 0.9)}" r="${f(1.5 + R() * 5)}"/>`;
    }
    return `<svg viewBox="-100 -100 200 200"><path d="${d}"/>${dots}</svg>`;
  },
  // 裂開那一下：戰鬥畫面沿著刀痕噴出火花、閃一下、震一下
  cutFx(C) {
    if (Entry87.cur !== C) return;
    Entry87.shake(0.5);
    Entry87.flash(C, C.boss ? '255,244,220' : '236,216,255', 0.4, 0.32);
    const [a, b] = ENTRY87.CUT, y0 = a * 1.8, dy = (b - a) * 1.8, ln = Math.hypot(320, dy), tx = 320 / ln, ty = dy / ln;
    const cols = C.boss ? ['#fff6dc', '#ffd36a', '#ff9a3a'] : ['#ffffff', '#e0c0ff', '#b46cff'];
    for (let i = 0; i < 46; i++) {
      const k = Math.random(), sd = Math.random() < 0.5 ? 1 : -1, v = 40 + Math.random() * 130, al = (Math.random() - 0.3) * 170;
      Entry87.add({ k: 'streak', x: 320 * k, y: y0 + dy * k, vx: tx * al + ty * sd * v, vy: ty * al - tx * sd * v, drag: 3, life: 0.3 + Math.random() * 0.35, c: K87.pick(cols), s: 1, len: 0.04, add: true });
    }
  },

  // ---------- 戰鬥畫面上的加工（畫完整張之後，螢幕座標） ----------
  over(g, C) {
    const e = C.e, wl = C.wl;
    g.save();
    try {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // 暗下來，警告收掉後慢慢亮回來
      const dk = 0.42 * K87.ease(e / 0.18) * (1 - K87.ease((e - (wl - 0.3)) / 0.6));
      if (dk > 0.01) { g.fillStyle = `rgba(6,2,4,${dk.toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
      // 四周跟著鼓點閃
      let v = 0;
      for (const p of C.beats) if (e >= p) v = Math.max(v, Math.exp(-(e - p) * 6) * (C.big.includes(p) ? 1.35 : 1));
      if (e > wl) v *= Math.max(0, 1 - (e - wl) / 0.3);
      if (v > 0.02) {
        const col = C.boss ? '255,36,20' : '170,70,255';
        const gr = g.createRadialGradient(160, 90, 46, 160, 90, 196);
        gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${Math.min(0.78, 0.52 * v).toFixed(3)})`);
        g.fillStyle = gr; g.fillRect(0, 0, 320, 180);
      }
      // 頭目自己的畫面效果（變暗、褪色、反白……）
      if (C.T.scr && C.te > -0.6) { try { C.T.scr(g, C, C.te, C.B || Entry87.geo(C)); } catch (er) { } }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // 閃光
      for (const f of C.fl) {
        const k = (e - f.e) / (f.d / C.rate * C.rate);
        if (k >= 0 && k < 1) { g.fillStyle = `rgba(${f.c},${(f.a * (1 - k) * (1 - k)).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
      }
      C.fl = C.fl.filter((f) => e - f.e < f.d);
    } finally { g.restore(); }
  },

  // ---------- 畫頭目本身（攔下 explore.js 畫這張貼圖的那一下） ----------
  sil: new WeakMap(),
  silhouette(img, col) {
    let m = Entry87.sil.get(img);
    if (!m) { m = new Map(); Entry87.sil.set(img, m); }
    let c = m.get(col);
    if (!c) {
      c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
      if (m.size > 24) m.clear();
      m.set(col, c);
    }
    return c;
  },
  // 吼叫的姿勢：照 v43mon 的規則，讓 enemySprite 以為頭目正在出手
  poseImg(C, size, pose) {
    const r = Explore.run, b = C.b, es = Entry87.es0;
    if (!r || !b || !es) return null;
    const A = Explore.anim, rb = r.battle, kl = A.enemyLunge, kh = A.enemyHit, kc = b.charging;
    r.battle = b;
    if (pose === 'atk') A.enemyLunge = 0.2; else if (pose === 'wind') b.charging = true; else if (pose === 'hurt') A.enemyHit = 0.2;
    try { return es.call(Explore, C.id, size); } catch (e) { return null; }
    finally { r.battle = rb; A.enemyLunge = kl; A.enemyHit = kh; b.charging = kc; }
  },
  paint(g, di0, a, C, tg) {
    const S = C.S || { show: true }, B = C.B || Entry87.geo(C);
    Entry87.raw = true;
    try {
      if (C.T.back && C.te > -0.6) { try { C.T.back(g, C, C.te, B); } catch (e) { } }
      Entry87.drawParts(g, true);
      if (!S.show) return;
      let img = a[0];
      if (S.pose) { const p = Entry87.poseImg(C, tg.size, S.pose); if (p) img = p; }
      const dx = a[5], dy = a[6], dw = a[7], dh = a[8], iw = img.width, ih = img.height;
      const blit = (src) => {
        if (S.tiles) {
          const { cols, rows, f } = S.tiles;
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
            const o = f(j * cols + i) || {}; if (o.a === 0) continue;
            const sx0 = Math.round(i * iw / cols), sx1 = Math.round((i + 1) * iw / cols), sy0 = Math.round(j * ih / rows), sy1 = Math.round((j + 1) * ih / rows);
            const ga = g.globalAlpha; g.globalAlpha = ga * (o.a == null ? 1 : o.a);
            di0.call(g, src, sx0, sy0, sx1 - sx0, sy1 - sy0, dx + sx0 * dw / iw + (o.dx || 0), dy + sy0 * dh / ih + (o.dy || 0), (sx1 - sx0) * dw / iw, (sy1 - sy0) * dh / ih);
            g.globalAlpha = ga;
          }
        } else if (S.slices) {
          const { n, off } = S.slices;
          for (let j = 0; j < n; j++) {
            const sy0 = Math.round(j * ih / n), sy1 = Math.round((j + 1) * ih / n);
            di0.call(g, src, 0, sy0, iw, sy1 - sy0, dx + (off(j) || 0), dy + sy0 * dh / ih, dw, (sy1 - sy0) * dh / ih);
          }
        } else di0.call(g, src, 0, 0, iw, ih, dx, dy, dw, dh);
      };
      g.save();
      try {
        if (S.clip) { g.beginPath(); S.clip(g, B); g.clip(); }
        const ax = B.cx, ay = B.ft, sx = S.sx == null ? 1 : S.sx, sy = S.sy == null ? sx : S.sy;
        g.translate(ax + (S.dx || 0), ay + (S.dy || 0)); g.scale(sx, sy); g.translate(-ax, -ay);
        const A0 = g.globalAlpha * (S.a == null ? 1 : S.a);
        if (S.ghosts) for (const gh of S.ghosts) {
          if (!(gh.a > 0)) continue;
          g.globalAlpha = A0 * gh.a; g.translate(gh.dx || 0, gh.dy || 0);
          blit(gh.tint ? Entry87.silhouette(img, gh.tint) : img);
          g.translate(-(gh.dx || 0), -(gh.dy || 0));
        }
        g.globalAlpha = A0;
        blit(img);
        if (S.tint && S.tint[1] > 0.01) { g.globalAlpha = A0 * Math.min(1, S.tint[1]); blit(Entry87.silhouette(img, S.tint[0])); }
      } finally { g.restore(); }
    } finally { Entry87.raw = false; }
  },

  // ---------- 粒子 ----------
  add(o) { if (Entry87.parts.length < 420) Entry87.parts.push(Object.assign({ k: 'px', t: 0, vx: 0, vy: 0, g: 0, life: 1, s: 1, a: 1, c: '#fff', back: false, drag: 0 }, o)); },
  stepParts(dt) {
    const P = Entry87.parts;
    for (const p of P) {
      const d = dt * (p.tf ? p.tf() : 1);
      p.t += d;
      if (p.fn) p.fn(p, d);
      if (p.drag) { const k = Math.max(0, 1 - p.drag * d); p.vx *= k; p.vy *= k; }
      p.vy += p.g * d; p.x += p.vx * d; p.y += p.vy * d;
      if (p.floor != null && p.y > p.floor) { p.y = p.floor; p.vy *= -0.25; p.vx *= 0.5; }
    }
    if (P.length) Entry87.parts = P.filter((p) => p.t < p.life);
  },
  drawParts(g, back) {
    const P = Entry87.parts;
    if (!P.length) return;
    g.save();
    try { for (const p of P) if (!!p.back === back && p.t >= 0) Entry87.drawPart(g, p); }
    finally { g.restore(); }
  },
  drawPart(g, p) {
    const k = p.t / p.life;
    let a = p.a * (p.hold != null ? (k < p.hold ? 1 : 1 - (k - p.hold) / (1 - p.hold)) : 1 - k);
    if (p.fin) a *= K87.cl(p.t / p.fin);
    if (a <= 0.01) return;
    g.globalAlpha = Math.min(1, a);
    g.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
    const x = Math.round(p.x), y = Math.round(p.y);
    switch (p.k) {
      case 'px': g.fillStyle = p.c; g.fillRect(x, y, p.s, p.s); break;
      case 'spark': g.fillStyle = p.c; g.fillRect(x - p.s, y, p.s * 2 + 1, 1); g.fillRect(x, y - p.s, 1, p.s * 2 + 1); break;
      case 'smoke': { const r = p.s * (1 + k * (p.grow == null ? 1.5 : p.grow)); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, r, 0, 6.2832); g.fill(); break; }
      case 'ring': { const rr = p.r0 + (p.r1 - p.r0) * K87.out(k); g.strokeStyle = p.c; g.lineWidth = p.lw || Math.max(0.6, 2.6 * (1 - k)); g.beginPath(); g.ellipse(p.x, p.y, rr, rr * (p.ry == null ? 0.35 : p.ry), 0, 0, 6.2832); g.stroke(); break; }
      case 'streak': { g.strokeStyle = p.c; g.lineWidth = p.s || 1; const L = p.len == null ? 0.05 : p.len; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * L, p.y - p.vy * L); g.stroke(); break; }
      case 'paper': { const w = Math.abs(Math.cos(p.t * (p.spin || 8) + (p.ph || 0))) * 4 + 1; g.fillStyle = p.c; g.fillRect(Math.round(p.x - w / 2), y - 2, Math.round(w), 5); g.fillStyle = '#b83224'; g.fillRect(Math.round(p.x - w / 2), y - 2, Math.round(w), 1); break; }
      case 'shard': { const an = p.t * (p.spin || 9) + (p.ph || 0), s = p.s; g.fillStyle = p.c; g.beginPath(); g.moveTo(p.x + Math.cos(an) * s, p.y + Math.sin(an) * s); g.lineTo(p.x + Math.cos(an + 2.3) * s * 0.6, p.y + Math.sin(an + 2.3) * s * 0.6); g.lineTo(p.x + Math.cos(an + 4) * s * 0.75, p.y + Math.sin(an + 4) * s * 0.75); g.closePath(); g.fill(); break; }
      case 'glow': { const r = Math.max(1, p.s * (1 + k * (p.grow || 0))); const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, `rgba(${p.c},1)`); gr.addColorStop(1, `rgba(${p.c},0)`); g.fillStyle = gr; g.fillRect(p.x - r, p.y - r, r * 2, r * 2); break; }
      case 'bub': g.strokeStyle = p.c; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 6.2832); g.stroke(); break;
      case 'chunk': g.fillStyle = p.c2 || '#000'; g.fillRect(x, y, p.s + 1, p.s + 1); g.fillStyle = p.c; g.fillRect(x, y, p.s, p.s); break;
      case 'feather': { const w = Math.round(Math.sin(p.t * 5 + (p.ph || 0)) * 2); g.fillStyle = p.c; g.fillRect(x + w, y, 1, 5); g.fillRect(x + w - 1, y + 1, 3, 3); break; }
      case 'fire': { const r = p.s * (1 - k * 0.6); g.fillStyle = k < 0.25 ? '#fff4b8' : k < 0.6 ? p.c : (p.c2 || '#a02010'); const q = Math.max(1, Math.round(r * 2)); g.fillRect(Math.round(p.x - r), Math.round(p.y - r), q, q); break; }
      case 'soldier': {   // 亡兵的影子：頭、身體、兩條腿、一根長槍
        const st = Math.floor(p.t * 8) % 2; g.fillStyle = p.c;
        g.fillRect(x + 1, y - 13, 3, 3); g.fillRect(x, y - 10, 5, 6); g.fillRect(x + (st ? 0 : 1), y - 4, 1, 4); g.fillRect(x + (st ? 4 : 3), y - 4, 1, 4);
        g.fillRect(x - 2, y - 18, 1, 14); break;
      }
    }
  },
};

// ============================================================
//  特效畫法（頭目的腳本用）
// ============================================================
const P87 = {
  n(rate, dt, fn) { let c = rate * dt; while (c >= 1) { fn(); c--; } if (Math.random() < c) fn(); },
  burst(x, y, n, cols, sp, life, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const an = Math.random() * 6.2832, v = sp * (0.35 + Math.random() * 0.65);
      Entry87.add(Object.assign({ k: 'px', x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v * (o.ry == null ? 0.7 : o.ry) - (o.up || 0), life: life * (0.6 + Math.random() * 0.5), c: K87.pick(cols), s: o.s || 2, add: o.add == null ? true : o.add, drag: o.drag == null ? 1.5 : o.drag, g: o.g || 0 }, o.p || {}));
    }
  },
  dirt(x, y, n, spread, cols) {
    for (let i = 0; i < n; i++) Entry87.add({ k: 'chunk', x: x + (Math.random() - 0.5) * spread * 2, y: y - 2, vx: (Math.random() - 0.5) * 100, vy: -60 - Math.random() * 100, g: 330, life: 1.0, c: K87.pick(cols || ['#6a4a2a', '#4a3220', '#8a6a40']), c2: '#1c1208', s: 2 + (Math.random() * 2 | 0), floor: y + 2, hold: 0.7 });
  },
  ring(x, y, r1, c, life, ry, lw) { Entry87.add({ k: 'ring', x, y, r0: 4, r1, c, life: life || 0.6, ry: ry == null ? 0.35 : ry, a: 0.9, lw }); },
  puff(x, y, big) {
    for (let i = 0; i < (big ? 12 : 8); i++) Entry87.add({ k: 'smoke', x: x + K87.rr(-8, 8), y: y + K87.rr(-4, 4), vx: K87.rr(-20, 20), vy: K87.rr(-24, -4), drag: 2, life: K87.rr(0.45, 0.8), s: K87.rr(3, 6), c: K87.pick(['#d8d0c8', '#a8a098', '#e8e0d8']), a: 0.55 });
    P87.ring(x, y + 6, 18, 'rgba(230,220,210,0.8)', 0.4, 0.3);
  },
  // 地上的裂縫（往四周爬，縱向壓扁像貼著地）
  cracks(g, x, y, n, len, seed, col, k, a, w) {
    if (k <= 0 || a <= 0.01) return;
    const rnd = K87.sr(seed);
    g.save();
    try {
      g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = w || 1; g.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        let px = x, py = y, an = rnd() * 6.2832;
        const L = len * (0.55 + 0.45 * rnd()) * k, sg = 5;
        g.beginPath(); g.moveTo(px, py);
        for (let s = 0; s < sg; s++) { an += (rnd() - 0.5) * 1.0; px += Math.cos(an) * L / sg; py += Math.sin(an) * L / sg * 0.28; g.lineTo(Math.round(px), Math.round(py)); }
        g.stroke();
      }
    } finally { g.restore(); }
  },
  glowCracks(g, x, y, n, len, seed, col, k, a) {
    P87.cracks(g, x, y, n, len, seed, '#1a0a04', k, a, 3);
    g.save(); try { g.globalCompositeOperation = 'lighter'; P87.cracks(g, x, y, n, len, seed, col, k, a * 0.5, 3); P87.cracks(g, x, y, n, len, seed, '#fff0b0', k, a, 1); } finally { g.restore(); }
  },
  pool(g, cx, y, rx, ry, c0, c1, a) {
    if (rx < 1 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a; g.translate(cx, y); g.scale(1, Math.max(0.05, ry / rx));
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, c0); gr.addColorStop(0.62, c1); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 6.2832); g.fill();
    } finally { g.restore(); }
  },
  glow(g, x, y, r, col, a) {
    if (r < 1 || a <= 0.01) return;
    g.save();
    try {
      g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    } finally { g.restore(); }
  },
  beam(g, x, w, y0, y1, col, a) {
    if (w < 0.5 || a <= 0.01) return;
    g.save();
    try {
      g.globalCompositeOperation = 'lighter';
      const gr = g.createLinearGradient(x - w, 0, x + w, 0);
      gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.5, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(x - w, y0, w * 2, y1 - y0);
      g.fillStyle = `rgba(255,255,255,${a * 0.7})`; g.fillRect(Math.round(x - Math.max(0.5, w * 0.12)), y0, Math.max(1, Math.round(w * 0.24)), y1 - y0);
    } finally { g.restore(); }
  },
  bolt(g, x0, y0, x1, y1, seed, col, w, a) {
    if (a <= 0.01) return;
    const rnd = K87.sr(seed), n = 10, pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? (rnd() - 0.5) * 18 : 0; pts.push([x0 + (x1 - x0) * k + j, y0 + (y1 - y0) * k]); }
    g.save();
    try {
      g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
      for (const [lw, al, c] of [[w * 4, 0.25, col], [w * 2, 0.5, col], [Math.max(1, w * 0.7), 1, '255,255,255']]) {
        g.strokeStyle = `rgba(${c},${al * a})`; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
      }
      // 分岔
      const b = pts[4]; if (b) { g.strokeStyle = `rgba(${col},${0.6 * a})`; g.lineWidth = 1; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + 14, b[1] + 16); g.lineTo(b[0] + 10, b[1] + 28); g.stroke(); }
    } finally { g.restore(); }
  },
  lens(g, cx, cy, h, w) {   // 眼睛形狀（裂縫、異空間）
    g.moveTo(cx, cy - h / 2); g.quadraticCurveTo(cx + w, cy, cx, cy + h / 2); g.quadraticCurveTo(cx - w, cy, cx, cy - h / 2);
  },
  rift(g, cx, cy, h, w, a, t) {
    if (w < 0.6 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a;
      g.beginPath(); P87.lens(g, cx, cy, h, w);
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, h / 2);
      gr.addColorStop(0, '#2a0a48'); gr.addColorStop(0.6, '#0c0418'); gr.addColorStop(1, '#000000');
      g.fillStyle = gr; g.fill();
      g.save();
      try {
        g.clip();
        const rnd = K87.sr(31);
        for (let i = 0; i < 26; i++) {
          const sx = cx + (rnd() - 0.5) * w * 1.1, sy = cy + (rnd() - 0.5) * h, tw = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7);
          g.fillStyle = i % 4 ? `rgba(220,200,255,${0.9 * tw})` : `rgba(255,240,180,${tw})`;
          g.fillRect(Math.round(sx), Math.round(sy), 1, 1);
        }
        // 往裡面捲的星雲
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) { const an = t * (1.5 + i * 0.4) + i * 2.1; P87.glow(g, cx + Math.cos(an) * w * 0.2, cy + Math.sin(an) * h * 0.18, h * 0.22, i % 2 ? '150,70,255' : '90,40,200', 0.35); }
      } finally { g.restore(); }
      g.globalCompositeOperation = 'lighter';
      g.beginPath(); P87.lens(g, cx, cy, h, w);
      g.strokeStyle = 'rgba(190,110,255,0.75)'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = 'rgba(255,240,255,0.95)'; g.lineWidth = 1; g.stroke();
    } finally { g.restore(); }
  },
  dial(g, cx, cy, r, n, rot, col, a, hand) {
    if (r < 2 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1;
      g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.stroke();
      g.beginPath(); g.arc(cx, cy, r * 0.86, 0, 6.2832); g.stroke();
      for (let i = 0; i < n; i++) { const an = rot + i / n * 6.2832; g.fillRect(Math.round(cx + Math.cos(an) * r * 0.93) - 1, Math.round(cy + Math.sin(an) * r * 0.93) - 1, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
      if (hand != null) { g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(hand) * r * 0.75, cy + Math.sin(hand) * r * 0.75); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(hand * 0.08) * r * 0.5, cy + Math.sin(hand * 0.08) * r * 0.5); g.stroke(); }
    } finally { g.restore(); }
  },
  gear(g, cx, cy, r, teeth, rot, col, a) {
    if (a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a; g.fillStyle = col;
      g.beginPath();
      for (let i = 0; i < teeth * 4; i++) { const an = rot + i / (teeth * 4) * 6.2832, rr = (i % 4 < 2) ? r : r * 0.8; const x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.closePath(); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(cx, cy, r * 0.35, 0, 6.2832); g.fill();
    } finally { g.restore(); }
  },
  // 劍：劍尖在 (x, y)，ang 是劍尖指的方向
  sword(g, x, y, len, ang, a, wd) {
    if (a <= 0.01) return;
    const bx = -Math.cos(ang), by = -Math.sin(ang), nx = -by, ny = bx, w = wd || 1;
    const hx = x + bx * len, hy = y + by * len;
    g.save();
    try {
      g.globalAlpha *= a; g.lineCap = 'butt';
      g.strokeStyle = '#5a6878'; g.lineWidth = w * 2 + 1; g.beginPath(); g.moveTo(x, y); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = '#dce6f2'; g.lineWidth = w * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, w * 0.6); g.beginPath(); g.moveTo(x + nx * w * 0.5, y + ny * w * 0.5); g.lineTo(hx + nx * w * 0.5, hy + ny * w * 0.5); g.stroke();
      g.strokeStyle = '#c8a040'; g.lineWidth = Math.max(2, w * 1.6); g.beginPath(); g.moveTo(hx - nx * (3 + w * 3), hy - ny * (3 + w * 3)); g.lineTo(hx + nx * (3 + w * 3), hy + ny * (3 + w * 3)); g.stroke();
      g.strokeStyle = '#4a3020'; g.lineWidth = Math.max(2, w * 1.4); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + bx * (4 + w * 4), hy + by * (4 + w * 4)); g.stroke();
    } finally { g.restore(); }
  },
  hourglass(g, cx, cy, h, rot, col, a) {
    if (a <= 0.01) return;
    const w = h * 0.42;
    g.save();
    try {
      g.globalAlpha *= a; g.translate(cx, cy); g.rotate(rot);
      g.fillStyle = 'rgba(255,230,160,0.18)'; g.strokeStyle = col; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(-w, -h / 2); g.lineTo(w, -h / 2); g.lineTo(2, 0); g.lineTo(w, h / 2); g.lineTo(-w, h / 2); g.lineTo(-2, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = col; g.fillRect(-w - 4, -h / 2 - 3, w * 2 + 8, 3); g.fillRect(-w - 4, h / 2, w * 2 + 8, 3);
      g.fillStyle = 'rgba(255,214,120,0.85)'; g.beginPath(); g.moveTo(-w * 0.6, h / 2 - 1); g.lineTo(w * 0.6, h / 2 - 1); g.lineTo(0, h * 0.18); g.closePath(); g.fill();
      g.fillRect(-0.5, -2, 1, h / 2);
    } finally { g.restore(); }
  },
  dune(g, cx, ft, w, h, a) {
    if (h < 1 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a;
      const gr = g.createLinearGradient(0, ft - h, 0, ft);
      gr.addColorStop(0, '#f2d79a'); gr.addColorStop(0.5, '#d8b070'); gr.addColorStop(1, '#a07a44');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(cx - w / 2, ft + 2); g.bezierCurveTo(cx - w * 0.28, ft - h * 0.15, cx - w * 0.2, ft - h, cx, ft - h); g.bezierCurveTo(cx + w * 0.2, ft - h, cx + w * 0.28, ft - h * 0.15, cx + w / 2, ft + 2); g.closePath(); g.fill();
      g.globalAlpha *= 0.35; g.fillStyle = '#6a4a20';
      g.beginPath(); g.moveTo(cx, ft - h); g.bezierCurveTo(cx + w * 0.2, ft - h, cx + w * 0.28, ft - h * 0.15, cx + w / 2, ft + 2); g.lineTo(cx + w * 0.08, ft + 2); g.closePath(); g.fill();
    } finally { g.restore(); }
  },
  vortex(g, cx, cy, r, rot, col, a, arms, ry) {
    if (r < 2 || a <= 0.01) return;
    g.save();
    try {
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.lineCap = 'round';
      for (let k = 0; k < arms; k++) {
        g.beginPath();
        for (let i = 0; i <= 22; i++) { const u = i / 22, an = rot + k / arms * 6.2832 + u * 4.2, rr = r * (1 - u * 0.92); const x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr * (ry || 0.4); i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.globalAlpha = a * 0.8; g.lineWidth = 2; g.stroke();
      }
    } finally { g.restore(); }
  },
  water(g, x0, y, col, a, t) {
    if (y >= 181 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a;
      g.fillStyle = `rgba(${col},0.55)`;
      g.beginPath(); g.moveTo(x0, 182);
      for (let x = x0; x <= 330; x += 4) g.lineTo(x, y + Math.sin(x * 0.15 + t * 7) * 1.6);
      g.lineTo(330, 182); g.closePath(); g.fill();
      g.fillStyle = 'rgba(235,250,255,0.85)';
      for (let x = x0; x <= 330; x += 2) g.fillRect(x, Math.round(y + Math.sin(x * 0.15 + t * 7) * 1.6) - 1, 2, 1);
    } finally { g.restore(); }
  },
  geyser(g, x, base, top, w, a) {
    if (base - top < 1 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a;
      g.fillStyle = '#8a1a08'; g.fillRect(Math.round(x - w / 2 - 1), Math.round(top), Math.round(w + 2), Math.round(base - top));
      g.globalCompositeOperation = 'lighter';
      const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      gr.addColorStop(0, 'rgba(255,90,20,0.9)'); gr.addColorStop(0.5, 'rgba(255,240,160,1)'); gr.addColorStop(1, 'rgba(255,90,20,0.9)');
      g.fillStyle = gr; g.fillRect(Math.round(x - w / 2), Math.round(top), Math.round(w), Math.round(base - top));
      P87.glow(g, x, top + 2, w * 1.4, '255,170,60', 0.8);
      P87.glow(g, x, base - 4, w * 2.2, '255,110,30', 0.6);
    } finally { g.restore(); }
  },
  foxfire(g, x, y, s, a) {
    if (a <= 0.01) return;
    P87.glow(g, x, y, s * 3.2, '120,90,255', 0.55 * a);
    g.save();
    try {
      g.globalAlpha *= a; const fl = Math.sin(performance.now() / 50 + x) > 0 ? 1 : 0;
      g.fillStyle = '#5a40e0'; g.fillRect(Math.round(x - s), Math.round(y - s), Math.round(s * 2), Math.round(s * 2));
      g.fillStyle = '#b8a8ff'; g.fillRect(Math.round(x - s / 2), Math.round(y - s - 2 - fl), Math.max(1, Math.round(s)), Math.round(s * 2));
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
    } finally { g.restore(); }
  },
  star(g, x, y, s, a) {
    if (a <= 0.01) return;
    P87.glow(g, x, y, s * 4, '190,210,255', 0.8 * a);
    g.save();
    try {
      g.globalAlpha *= a; g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffffff';
      g.fillRect(Math.round(x - s * 2), Math.round(y), Math.round(s * 4), 1); g.fillRect(Math.round(x), Math.round(y - s * 2), 1, Math.round(s * 4));
      g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    } finally { g.restore(); }
  },
  // 殘片從四周往一點飛（頭目把東西吸進來）
  inflow(x, y, n, cols, d0, life, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const an = Math.random() * 6.2832, d = d0 * (0.7 + Math.random() * 0.5), L = life * (0.8 + Math.random() * 0.3);
      Entry87.add(Object.assign({ k: o.k || 'px', x: x + Math.cos(an) * d, y: y + Math.sin(an) * d * (o.ry || 0.6), vx: -Math.cos(an) * d / L, vy: -Math.sin(an) * d * (o.ry || 0.6) / L, life: L, c: K87.pick(cols), s: o.s || 2, add: o.add == null ? true : o.add, hold: 0.8, len: o.len }, o.p || {}));
    }
  },
};

// ============================================================
//  每隻頭目的登場
//  t：登場開始後幾秒（第 0 秒時警告還在，ENTRY87.OV 秒後警告收掉）
//  dur 總長、hit 現身那一下（換回真正的戰鬥畫面、頭目曲開始）、roar 吼叫的那一下（叫聲）
//  move(C, t, B) 回傳這一格頭目怎麼畫：show 顯示、dx/dy 位移、sx/sy 縮放（以腳底為中心）、a 透明度、
//    tint [顏色, 濃度] 整隻蓋一層顏色、clip 只畫某個範圍、pose 姿勢、ghosts 殘影、slices 橫條、tiles 碎片
//  back 畫在頭目後面、front 畫在頭目前面、scr 整個畫面的效果、tick 每一格產生粒子、onHit 現身那一下
// ============================================================
(function () {
  const T = ENTRY87.T, K = K87, add = (o) => Entry87.add(o), seg = K.seg;
  const riseClip = (y) => (g) => g.rect(-80, -80, 480, y + 80);

  // —— 熔岩石魔：地面裂開、湧出一灘岩漿，石魔從岩漿裡升起來，兩拳一砸 ——
  T.lavagolem = {
    dur: 2.4, hit: 1.7, roar: 1.75, shake: 0.6, flash: '255,170,80', flashA: 0.45,
    snd: [[0, 'x_rumble'], [0.55, 'x_firewave'], [1.0, 'x_bubble'], [1.7, 'x_slam'], [1.72, 'x_boomfire']],
    move(C, t, B) {
      const k = K.ease(seg(t, 0.9, 1.7));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h * 0.95, clip: riseClip(B.ft + 1), dx: k < 1 ? Math.round(Math.sin(t * 50)) : 0, tint: ['#ff6a1a', 0.8 * (1 - seg(t, 1.0, 1.75))], pose: K.pz(t, 1.75) };
    },
    back(g, C, t, B) {
      const f = 1 - seg(t, 1.8, 2.4);
      P87.glowCracks(g, B.cx, B.ft, 8, B.w * 0.8, 11, '#ff8a20', K.out(seg(t, 0, 0.7)), f);
      const kp = K.out(seg(t, 0.55, 0.95));
      P87.pool(g, B.cx, B.ft, B.w * 0.5 * kp, 8 * kp + 1, '#fff2a0', '#ff5a10', 0.95 * f);
    },
    tick(C, t, dt, B) {
      if (t > 0.55 && t < 1.9) P87.n(14, dt, () => add({ k: 'px', x: B.cx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.ft - 1, vx: K.rr(-8, 8), vy: -K.rr(14, 34), g: 70, life: 0.6, c: K.pick(['#ffe070', '#ff8020']), s: 2, add: true }));
      if (t > 0.95 && t < 1.8) { const k = K.ease(seg(t, 0.9, 1.7)), top = B.top + (1 - k) * B.h * 0.95; P87.n(18, dt, () => add({ k: 'px', x: B.cx + K.rr(-B.w * 0.3, B.w * 0.3), y: K.rr(top + 4, B.ft - 4), vy: K.rr(10, 30), g: 160, life: 0.5, c: K.pick(['#ffb040', '#ff6010']), s: 1, add: true, floor: B.ft })); }
      if (Entry87.once(C, 'boom', t, 1.7)) { P87.burst(B.cx, B.ft - 6, 46, ['#fff0a0', '#ffb040', '#ff6010'], 150, 0.9, { up: 60, g: 140 }); P87.dirt(B.cx, B.ft, 16, B.w * 0.35, ['#3a2a24', '#5a3a2a', '#ff7a20']); P87.ring(B.cx, B.ft, B.w * 0.8, 'rgba(255,170,80,0.9)', 0.55); }
    },
  };

  // —— 殭屍王：地面裂開冒出屍氣，一下一下從地底掙出來，最後一下衝出地面 ——
  T.zombieking = {
    dur: 2.3, hit: 1.62, roar: 1.66, shake: 0.55, flash: '170,230,150', flashA: 0.35,
    snd: [[0, 'x_rumble'], [0.45, 'x_quake'], [0.8, 'x_thud'], [1.05, 'x_thud'], [1.3, 'x_thud'], [1.55, 'x_slam']],
    move(C, t, B) {
      if (t < 0.8) return { show: false };
      const st = [[0.8, 0.95, 0.28], [1.05, 1.2, 0.52], [1.3, 1.45, 0.72], [1.5, 1.62, 1]];
      let k = 0, pv = 0;
      for (const [a, b, v] of st) { if (t < a) break; k = pv + (v - pv) * K.out(seg(t, a, b)); pv = v; }
      const pop = t >= 1.5 ? -Math.sin(seg(t, 1.55, 1.85) * Math.PI) * 5 : 0;
      return { show: true, dy: (1 - k) * B.h * 0.98 + pop, clip: riseClip(B.ft + 1), dx: k < 1 ? Math.round(Math.sin(t * 60) * 1.5) : 0, tint: ['#14301a', 0.65 * (1 - seg(t, 1.3, 2.0))], pose: K.pz(t, 1.66) };
    },
    back(g, C, t, B) {
      const kc = K.out(seg(t, 0, 0.6)), f = 1 - seg(t, 1.8, 2.3);
      P87.cracks(g, B.cx, B.ft, 7, B.w * 0.65, 23, '#1a1008', kc, f, 2);
      g.save(); try { g.globalCompositeOperation = 'lighter'; P87.cracks(g, B.cx, B.ft, 7, B.w * 0.65, 23, '#4a8a3a', kc, f * 0.6, 1); } finally { g.restore(); }
      if (t > 0.6) P87.pool(g, B.cx, B.ft, B.w * 0.38 * K.out(seg(t, 0.6, 0.9)), 5, '#0a0604', '#2a1c10', 0.9 * f);
    },
    tick(C, t, dt, B) {
      if (t > 0.1 && t < 1.9) P87.n(10, dt, () => add({ k: 'smoke', x: B.cx + K.rr(-B.w * 0.35, B.w * 0.35), y: B.ft - 2, vx: K.rr(-4, 4), vy: -K.rr(6, 18), life: 1.4, s: K.rr(3, 6), c: '#5aa050', a: 0.3, back: true }));
      for (const [key, at] of [['a', 0.8], ['b', 1.05], ['c', 1.3], ['d', 1.5]]) if (Entry87.once(C, key, t, at)) { Entry87.shake(at > 1.4 ? 0.45 : 0.2); P87.dirt(B.cx, B.ft, at > 1.4 ? 26 : 10, B.w * 0.4); }
      if (Entry87.once(C, 'ring', t, 1.62)) P87.ring(B.cx, B.ft, B.w * 0.75, 'rgba(160,230,140,0.8)', 0.55);
    },
  };

  // —— 玄尾妖狐：九團狐火繞著轉、越收越緊，收成一團之後黑狐從火裡現形 ——
  T.blackfox = {
    dur: 2.2, hit: 1.5, roar: 1.55, shake: 0.35, flash: '150,120,255', flashA: 0.45,
    snd: [[0, 'spell_foxfire'], [0.6, 'x_foxcry'], [1.34, 'x_converge']],
    move(C, t, B) {
      const k = seg(t, 1.05, 1.5);
      if (k <= 0) return { show: false };
      const s = 0.55 + 0.45 * K.back(k);
      return { show: true, a: K.ease(k * 1.5), sx: s, sy: s, tint: ['#120820', 1 - seg(t, 1.3, 1.95)], pose: K.pz(t, 1.55) };
    },
    front(g, C, t, B) {
      const f = 1 - seg(t, 1.0, 1.4);
      if (f <= 0) return;
      const rad = B.w * (0.52 - 0.44 * K.inn(seg(t, 0.15, 1.3)));
      for (let i = 0; i < 9; i++) {
        const an = i / 9 * 6.2832 + t * (2 + t * 2.5);
        P87.foxfire(g, B.hx + Math.cos(an) * rad, B.hy + Math.sin(an) * rad * 0.45, 3.2 + Math.sin(t * 12 + i) * 0.6, f * seg(t, i * 0.05, i * 0.05 + 0.25));
      }
    },
    onHit(C, B) { P87.burst(B.hx, B.hy, 34, ['#8a6aff', '#c8b8ff', '#5030c0', '#ffffff'], 110, 0.7); P87.ring(B.hx, B.hy, B.w * 0.75, 'rgba(176,160,255,0.9)', 0.6, 0.5); },
  };

  // —— 偃甲巨像：背後的齒輪轉起來，身體一層一層從兩邊滑進來卡上，眼睛一亮、噴出蒸氣 ——
  T.colossus = {
    dur: 2.3, hit: 1.62, roar: 1.64, shake: 0.6, flash: '255,230,170', flashA: 0.4,
    snd: [[0, 'x_gear'], [0.57, 'x_anvil'], [0.83, 'x_lock'], [1.09, 'x_lock'], [1.35, 'x_anvil'], [1.45, 'x_steamblast'], [1.62, 'x_slam']],
    move(C, t, B) {
      if (t < 0.35) return { show: false };
      const n = 6;
      return {
        show: true,
        slices: { n, off: (j) => { const idx = n - 1 - j, t0 = 0.35 + idx * 0.13, k = K.out(seg(t, t0, t0 + 0.22)); return k >= 1 ? 0 : (1 - k) * (j % 2 ? -1 : 1) * 70; } },
        tint: ['#fff4c8', t > 1.45 ? 0.65 * (1 - seg(t, 1.45, 1.75)) : 0], pose: K.pz(t, 1.64),
      };
    },
    back(g, C, t, B) {
      const a = seg(t, 0, 0.3) * (1 - seg(t, 1.6, 2.2));
      P87.gear(g, B.hx - B.w * 0.2, B.hy - B.h * 0.12, B.w * 0.32, 12, t * 1.6, '#a07838', a * 0.55);
      P87.gear(g, B.hx + B.w * 0.24, B.hy + B.h * 0.14, B.w * 0.22, 9, -t * 2.3, '#7a5a2a', a * 0.55);
    },
    tick(C, t, dt, B) {
      for (let j = 0; j < 6; j++) if (Entry87.once(C, 's' + j, t, 0.35 + j * 0.13 + 0.22)) { const y = B.y + B.h * (1 - (j + 0.5) / 6); P87.burst(B.cx + (j % 2 ? -1 : 1) * B.w * 0.22, y, 8, ['#fff0b0', '#ffc860', '#ffffff'], 70, 0.35, { s: 1 }); Entry87.shake(0.12); }
      if (Entry87.once(C, 'steam', t, 1.45)) for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) add({ k: 'smoke', x: B.cx + sd * B.w * 0.2, y: B.ft - 8, vx: sd * K.rr(40, 90), vy: -K.rr(5, 25), drag: 2.2, life: K.rr(0.6, 1.0), s: K.rr(3, 5), c: '#f0f0f0', a: 0.6 });
      if (Entry87.once(C, 'eye', t, 1.45)) add({ k: 'glow', x: B.hx, y: B.top + B.h * 0.3, s: 14, c: '255,250,210', life: 0.35, add: true });
    },
  };

  // —— 無名劍魄：劍從天上一把把插進地裡，再一起拔起來往中間飛，聚成劍魄 ——
  T.swordsoul = {
    dur: 2.2, hit: 1.5, roar: 1.6, shake: 0.4, flash: '230,240,255', flashA: 0.6,
    snd: [[0.12, 'x_thunk'], [0.3, 'x_thunk'], [0.48, 'x_thunkmany'], [0.95, 'x_whistle'], [1.34, 'x_converge']],
    front(g, C, t, B) {
      const rnd = K.sr(77);
      for (let i = 0; i < 10; i++) {
        const x0 = B.cx + (rnd() - 0.5) * B.w * 1.7, land = 0.1 + i * 0.06 + rnd() * 0.05, ang = Math.PI / 2 + (rnd() - 0.5) * 0.5, len = 13 + rnd() * 8, yg = B.ft - 1 - rnd() * 7;
        if (t < land - 0.16) continue;
        if (t < land) { const k = K.inn(seg(t, land - 0.16, land)); P87.sword(g, x0 - Math.cos(ang) * (1 - k) * 160, yg - Math.sin(ang) * (1 - k) * 160, len, ang, 1); }
        else if (t < 0.95) P87.sword(g, x0, yg, len, ang, 1);
        else {
          const k = K.inn(seg(t, 0.95 + i * 0.02, 1.35)), x = x0 + (B.hx - x0) * k, y = yg + (B.hy - yg) * k;
          const a2 = Math.atan2(B.hy - yg, B.hx - x0), ab = ang + (a2 - ang) * seg(t, 0.95, 1.05);
          P87.sword(g, x, y, len, ab, 1 - seg(t, 1.3, 1.4));
        }
      }
    },
    move(C, t, B) {
      const k = seg(t, 1.35, 1.6);
      if (k <= 0) return { show: false };
      const s = 1.15 - 0.15 * K.out(k);
      return { show: true, a: K.ease(k * 1.6), sx: s, sy: s, tint: ['#ffffff', 1 - seg(t, 1.45, 2.0)], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) {
      const rnd = K.sr(77);
      for (let i = 0; i < 10; i++) { const x0 = B.cx + (rnd() - 0.5) * B.w * 1.7, land = 0.1 + i * 0.06 + rnd() * 0.05; rnd(); rnd(); const yg = B.ft - 1 - rnd() * 7; if (Entry87.once(C, 'l' + i, t, land)) P87.burst(x0, yg, 5, ['#ffffff', '#c8d8ff'], 50, 0.3, { s: 1 }); }
    },
    onHit(C, B) { for (let i = 0; i < 14; i++) { const an = i / 14 * 6.2832; add({ k: 'streak', x: B.hx, y: B.hy, vx: Math.cos(an) * 260, vy: Math.sin(an) * 170, life: 0.3, c: '#e8f0ff', s: 1, len: 0.06, add: true }); } P87.ring(B.hx, B.hy, B.w * 0.8, 'rgba(220,235,255,0.9)', 0.5, 0.55); },
  };

  // —— 天狼星獸：天上一顆星越來越亮，拖著尾巴砸下來，天狼在星光裡站起來長嘯 ——
  T.skywolf = {
    dur: 2.2, hit: 1.2, roar: 1.5, shake: 0.7, flash: '200,220,255', flashA: 0.7,
    snd: [[0, 'x_shimmer'], [0.6, 'x_whistle'], [1.2, 'x_boomdeep'], [1.5, 'x_shimmer']],
    front(g, C, t, B) {
      const sx0 = Math.min(310, B.hx + 70), sy0 = 14, ex = B.hx, ey = B.ft - 14;
      if (t < 0.6) P87.star(g, sx0, sy0, 1.5 + t * 4 + Math.sin(t * 30) * 0.5, seg(t, 0, 0.3));
      else if (t < 1.2) {
        const k = K.inn(seg(t, 0.6, 1.2)), x = sx0 + (ex - sx0) * k, y = sy0 + (ey - sy0) * k;
        g.save();
        try {
          g.globalCompositeOperation = 'lighter';
          const tx = x - (ex - sx0) * 0.3, ty = y - (ey - sy0) * 0.3, gr = g.createLinearGradient(tx, ty, x, y);
          gr.addColorStop(0, 'rgba(160,190,255,0)'); gr.addColorStop(1, 'rgba(220,235,255,0.95)');
          g.strokeStyle = gr; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
          g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo((tx + x) / 2, (ty + y) / 2); g.lineTo(x, y); g.stroke();
        } finally { g.restore(); }
        P87.star(g, x, y, 5, 1);
      }
    },
    move(C, t, B) {
      if (t < 1.2) return { show: false };
      const k = seg(t, 1.2, 1.5), sq = Math.sin(k * Math.PI) * 0.16 * (1 - k);
      return { show: true, sx: 1 + sq, sy: 1 - sq, tint: ['#ffffff', 1 - seg(t, 1.2, 1.7)], pose: K.pz(t, 1.5, 0.45) };
    },
    tick(C, t, dt, B) {
      if (t > 0.6 && t < 1.2) { const k = K.inn(seg(t, 0.6, 1.2)), sx0 = Math.min(310, B.hx + 70); P87.n(40, dt, () => add({ k: 'px', x: sx0 + (B.hx - sx0) * k + K.rr(-2, 2), y: 14 + (B.ft - 28) * k + K.rr(-2, 2), vx: K.rr(-10, 10), vy: K.rr(-10, 10), life: 0.5, c: K.pick(['#ffffff', '#c8d8ff', '#88a8ff']), s: 1, add: true })); }
      if (t > 1.5 && t < 2.1) P87.n(16, dt, () => add({ k: 'spark', x: B.hx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.hy + K.rr(-B.h * 0.3, B.h * 0.3), vy: -K.rr(8, 20), life: 0.6, c: '#dde8ff', s: 1, add: true }));
    },
    onHit(C, B) { P87.burst(B.hx, B.ft - 10, 50, ['#ffffff', '#c8d8ff', '#88a8ff'], 170, 0.8, { up: 30 }); P87.ring(B.hx, B.ft - 4, B.w, 'rgba(200,220,255,0.95)', 0.6); P87.dirt(B.hx, B.ft, 14, B.w * 0.3, ['#3a3a4a', '#5a5a6a']); add({ k: 'glow', x: B.hx, y: B.ft - 12, s: B.w * 0.6, c: '180,200,255', life: 0.5, add: true }); },
  };

  // —— 畫戟戰魂：戰鼓擂起來、塵沙往後颳，戰魂從右邊衝進來拖著殘影，長戟往地上一頓 ——
  T.halberdsoul = {
    dur: 2.2, hit: 1.1, roar: 1.12, shake: 0.65, flash: '255,180,140', flashA: 0.35,
    snd: [[0, 'drumroll'], [0.72, 'x_dash'], [1.1, 'x_slam'], [1.3, 'x_war']],
    move(C, t, B) {
      if (t < 0.7) return { show: false };
      const k = K.out(seg(t, 0.7, 1.1));
      return { show: true, dx: (1 - k) * 170, ghosts: k < 1 ? [1, 2, 3].map((j) => ({ dx: j * 16 * (1 - k * 0.6), a: 0.38 - j * 0.1, tint: '#ff3020' })) : null, tint: ['#ff4020', 0.5 * (1 - seg(t, 1.1, 1.6))], pose: K.pz(t, 1.12, 0.4) };
    },
    tick(C, t, dt, B) {
      if (t < 1.1) P87.n(26, dt, () => add({ k: 'streak', x: 330, y: K.rr(30, 170), vx: -K.rr(260, 380), vy: K.rr(-10, 10), life: 1.2, c: K.pick(['#c8a878', '#a88858', '#e0c8a0']), s: 1, len: 0.05, a: 0.6 }));
      if (t > 1.1 && t < 2.0) P87.n(20, dt, () => add({ k: 'fire', x: B.cx + K.rr(-B.w * 0.3, B.w * 0.3), y: B.ft - K.rr(0, 10), vy: -K.rr(20, 50), life: 0.6, s: 1.5, c: '#ff5030', c2: '#801010', add: true }));
    },
    onHit(C, B) { for (const sd of [-1, 1]) for (let i = 0; i < 10; i++) add({ k: 'smoke', x: B.cx + sd * 6, y: B.ft - 3, vx: sd * K.rr(50, 130), vy: -K.rr(0, 20), drag: 2.5, life: K.rr(0.5, 0.9), s: K.rr(3, 5), c: '#b89a70', a: 0.55 }); P87.ring(B.cx, B.ft, B.w * 0.9, 'rgba(255,190,140,0.85)', 0.5); P87.dirt(B.cx, B.ft, 12, B.w * 0.25); },
  };

  // —— 流霞蛟王：潮水漲上來，蛟王破水而出，水花沖天，潮水再退下去 ——
  const lvXia = (t, B) => { const hi = B.ft - 26; return 182 - (182 - hi) * K.out(seg(t, 0, 0.6)) + (182 - hi) * K.ease(seg(t, 1.55, 2.3)); };
  T.xiadragon = {
    dur: 2.3, hit: 1.5, roar: 1.55, shake: 0.45, flash: '200,240,255', flashA: 0.4,
    snd: [[0, 'x_tide'], [0.6, 'x_splash'], [1.5, 'x_splash']],
    move(C, t, B) {
      const k = K.out(seg(t, 0.6, 1.5));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h, clip: riseClip(lvXia(t, B) + 1), tint: ['#a8ecff', 0.6 * (1 - seg(t, 1.2, 1.9))], pose: K.pz(t, 1.55) };
    },
    front(g, C, t, B) { P87.water(g, B.x - 16, lvXia(t, B), '90,190,235', 1, t); },
    tick(C, t, dt, B) {
      if (Entry87.once(C, 'col', t, 0.6)) for (let i = 0; i < 40; i++) add({ k: 'px', x: B.cx + K.rr(-10, 10), y: lvXia(t, B), vx: K.rr(-40, 40), vy: -K.rr(80, 200), g: 300, life: 1.0, c: K.pick(['#ffffff', '#c8f0ff', '#78c8f0']), s: 2, a: 0.9 });
      if (t > 0.6 && t < 1.6) { const k = K.out(seg(t, 0.6, 1.5)), top = B.top + (1 - k) * B.h; P87.n(22, dt, () => add({ k: 'px', x: B.cx + K.rr(-B.w * 0.35, B.w * 0.35), y: K.rr(top, lvXia(t, B)), vy: K.rr(20, 60), g: 200, life: 0.5, c: K.pick(['#e0f8ff', '#88d0f0']), s: 1, a: 0.85 })); }
      if (Entry87.once(C, 'crown', t, 1.5)) { for (let i = 0; i < 50; i++) add({ k: 'px', x: B.cx + K.rr(-B.w * 0.4, B.w * 0.4), y: lvXia(t, B), vx: K.rr(-90, 90), vy: -K.rr(60, 170), g: 320, life: 1.0, c: K.pick(['#ffffff', '#c8f0ff', '#78c8f0']), s: 2, a: 0.9 }); for (let i = 0; i < 8; i++) add({ k: 'smoke', x: B.cx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.hy, vx: K.rr(-20, 20), vy: -K.rr(4, 12), life: 1.4, s: K.rr(6, 10), c: '#e8f4ff', a: 0.35 }); }
    },
  };

  // —— 劍心魔：畫面褪成黑白，一道劍光從右劈到左、整個畫面反白一下，心魔已經站在那裡，殘影往中間收 ——
  T.yandemon = {
    dur: 1.9, hit: 0.95, roar: 1.3, shake: 0.4, flash: '255,255,255', flashA: 0.8,
    snd: [[0.2, 'x_hum'], [0.8, 'x_slash'], [0.95, 'x_mirror'], [1.3, 'x_slashBig']],
    scr(g, C, t, B) {
      const d = seg(t, 0, 0.7) * (1 - seg(t, 1.0, 1.6));
      if (d > 0.01) { g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${(0.85 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
      if (t >= 0.82 && t < 0.94) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 320, 180); }
      g.globalCompositeOperation = 'source-over';
    },
    front(g, C, t, B) {
      g.save();
      try {
        g.globalCompositeOperation = 'lighter';
        if (t > 0.1 && t < 0.8 && Math.sin(t * 40) > 0.2) { g.fillStyle = `rgba(255,255,255,${0.7 * seg(t, 0.1, 0.4)})`; g.fillRect(Math.round(B.cx), Math.round(B.top + 6), 1, Math.round(B.h - 10)); }
        if (t >= 0.78 && t < 1.1) {
          const k = K.out(seg(t, 0.78, 0.88)), f = 1 - seg(t, 0.92, 1.1), y = Math.round(B.hy - 4), x1 = 330 - 345 * k;
          g.fillStyle = `rgba(200,220,255,${0.5 * f})`; g.fillRect(x1, y - 3, 330 - x1, 7);
          g.fillStyle = `rgba(255,255,255,${f})`; g.fillRect(x1, y - 1, 330 - x1, 2);
        }
      } finally { g.restore(); }
    },
    move(C, t, B) {
      if (t < 0.95) return { show: false };
      const k = K.out(seg(t, 0.95, 1.3));
      return { show: true, ghosts: k < 1 ? [-64, -32, 32, 64].map((o) => ({ dx: o * (1 - k), a: 0.42 * (1 - k), tint: '#ffffff' })) : null, tint: ['#ffffff', 1 - seg(t, 0.95, 1.4)], pose: K.pz(t, 1.3) };
    },
  };

  // —— 玄溟巨鰲：海面捲起一個大漩渦，巨鰲馱著整片海從漩渦底下浮上來，浪往兩邊炸開 ——
  T.guiao = {
    dur: 2.6, hit: 1.8, roar: 1.85, shake: 0.85, flash: '190,240,255', flashA: 0.35,
    snd: [[0, 'x_rumble'], [0.5, 'x_tide'], [0.95, 'x_boomdeep'], [1.8, 'x_splash'], [1.82, 'x_boomdeep']],
    back(g, C, t, B) {
      const a = seg(t, 0, 0.4) * (1 - seg(t, 1.9, 2.5)), r = B.w * 0.62 * K.out(seg(t, 0, 0.9));
      P87.pool(g, B.hx, B.ft - 4, r, r * 0.26, 'rgba(4,20,30,0.95)', 'rgba(20,70,90,0.7)', a);
      P87.vortex(g, B.hx, B.ft - 4, r, -t * 4, 'rgba(140,220,240,0.7)', a, 4, 0.26);
    },
    move(C, t, B) {
      const k = K.ease(seg(t, 0.9, 1.8));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h * 0.85, clip: riseClip(B.ft + 1), dx: k < 1 ? Math.round(Math.sin(t * 9)) : 0, tint: ['#082838', 0.7 * (1 - seg(t, 1.3, 2.1))], pose: K.pz(t, 1.85, 0.45) };
    },
    tick(C, t, dt, B) {
      if (t > 0.9 && t < 1.8) {
        Entry87.shake(0.12);
        P87.n(30, dt, () => add({ k: 'px', x: B.hx + K.rr(-B.w * 0.45, B.w * 0.45), y: B.ft - K.rr(0, 3), vx: K.rr(-30, 30), vy: -K.rr(10, 40), g: 120, life: 0.5, c: K.pick(['#ffffff', '#d0f4ff']), s: 2, a: 0.9 }));
        const k = K.ease(seg(t, 0.9, 1.8)), top = B.top + (1 - k) * B.h * 0.85;
        P87.n(26, dt, () => add({ k: 'px', x: B.hx + K.rr(-B.w * 0.4, B.w * 0.4), y: K.rr(top + 6, B.ft - 6), vy: K.rr(30, 70), g: 180, life: 0.45, c: K.pick(['#c8f0ff', '#78c0e0']), s: 1, a: 0.8 }));
      }
    },
    onHit(C, B) { for (const sd of [-1, 1]) for (let i = 0; i < 34; i++) add({ k: 'px', x: B.hx + sd * B.w * 0.3, y: B.ft - 6, vx: sd * K.rr(40, 180), vy: -K.rr(60, 190), g: 300, life: 1.1, c: K.pick(['#ffffff', '#c8f0ff', '#68b8e0']), s: 2, a: 0.9 }); P87.ring(B.hx, B.ft - 4, B.w * 1.1, 'rgba(200,240,255,0.9)', 0.7, 0.3); },
  };

  // —— 千悔魘：時針倒著狂轉，畫面泛黃像舊時光，碎片倒著飛回來拼成它，鏡光一閃 ——
  T.qianhui = {
    dur: 2.2, hit: 1.5, roar: 1.6, shake: 0.35, flash: '255,240,220', flashA: 0.5,
    snd: [[0, 'x_tickback'], [0.4, 'x_rewind'], [0.8, 'x_shimmer'], [1.5, 'x_mirror']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.5) * (1 - seg(t, 1.5, 2.1));
      if (d > 0.01) { g.globalCompositeOperation = 'color'; g.fillStyle = `rgba(160,120,70,${(0.55 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); g.globalCompositeOperation = 'source-over'; }
    },
    back(g, C, t, B) { P87.dial(g, B.hx, B.hy, B.w * 0.46, 12, 0, '#f0dca0', seg(t, 0, 0.3) * (1 - seg(t, 1.4, 1.8)) * 0.8, -t * 14); },
    move(C, t, B) {
      if (t < 0.75) return { show: false };
      return {
        show: true,
        tiles: { cols: 4, rows: 5, f: (i) => { const rnd = K.sr(i * 97 + 13), ox = (rnd() - 0.5) * 260, oy = (rnd() - 0.5) * 170, d0 = 0.75 + rnd() * 0.3, k = K.out(seg(t, d0, d0 + 0.45)); return { dx: ox * (1 - k), dy: oy * (1 - k), a: seg(t, d0 - 0.05, d0 + 0.1) }; } },
        tint: ['#fff6e0', 0.6 * (1 - seg(t, 1.3, 1.8))], pose: K.pz(t, 1.6),
      };
    },
    onHit(C, B) { for (let i = 0; i < 22; i++) { const an = Math.random() * 6.2832, v = K.rr(40, 120); add({ k: 'shard', x: B.hx, y: B.hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7, life: 0.7, s: K.rr(2, 4), c: K.pick(['#ffffff', '#e8e0ff', '#c8c0e8']), ph: an, add: true }); } P87.ring(B.hx, B.hy, B.w * 0.8, 'rgba(255,245,225,0.9)', 0.55, 0.6); },
  };

  // —— 燼心地龍：大地狂震，岩漿河翻滾，三道岩漿柱噴上天，地龍從中間那一道衝出來，張嘴噴火 ——
  const GEY = [[-0.34, 0.66], [0.04, 0.92], [0.3, 0.78]];
  T.emberwyrm = {
    dur: 2.5, hit: 1.3, roar: 1.6, shake: 0.95, flash: '255,160,60', flashA: 0.6,
    snd: [[0, 'x_quake'], [0.55, 'x_rumble'], [0.68, 'x_firewave'], [0.9, 'x_boomfire'], [1.3, 'x_boomdeep'], [1.32, 'x_boomfire'], [1.62, 'x_firewave']],
    back(g, C, t, B) {
      const a = seg(t, 0, 0.5) * (1 - seg(t, 1.8, 2.5));
      P87.glow(g, B.hx, B.ft, B.w * 0.9, '255,110,30', 0.5 * a * (0.8 + 0.2 * Math.sin(t * 20)));
      P87.glowCracks(g, B.hx, B.ft + 2, 9, B.w * 0.9, 51, '#ff9a30', K.out(seg(t, 0, 0.6)), a);
    },
    front(g, C, t, B) {
      for (const [f, t0] of GEY) {
        const x = B.hx + f * B.w, up = K.out(seg(t, t0, t0 + 0.18)), dn = seg(t, t0 + 0.5, t0 + 1.0), h = (B.ft - 4) * up * (1 - dn * 0.92);
        if (h > 1) P87.geyser(g, x, B.ft + 2, B.ft - h, 8 + 3 * Math.sin(t * 22 + f * 9), 1 - dn * 0.7);
      }
    },
    move(C, t, B) {
      if (t < 1.0) return { show: false };
      const k = seg(t, 1.0, 1.32);
      return { show: true, dy: (1 - K.back(k)) * B.h * 0.9, clip: riseClip(B.ft + 1), tint: ['#ff8a20', 0.85 * (1 - seg(t, 1.0, 1.6))], pose: t >= 1.6 && t < 2.0 ? 'atk' : null };
    },
    tick(C, t, dt, B) {
      if (t < 1.0) { Entry87.shake(0.16); P87.n(16, dt, () => add({ k: 'fire', x: B.hx + K.rr(-B.w * 0.5, B.w * 0.5), y: B.ft - 2, vx: K.rr(-10, 10), vy: -K.rr(30, 80), g: 120, life: 0.6, s: 1.5, c: '#ff8020', add: true })); }
      for (const [f, t0] of GEY) if (Entry87.once(C, 'g' + f, t, t0)) { const x = B.hx + f * B.w; for (let i = 0; i < 18; i++) add({ k: 'fire', x, y: 20, vx: K.rr(-60, 60), vy: K.rr(-30, 40), g: 260, life: 1.0, s: 2, c: '#ff9030', floor: B.ft, add: true }); }
      if (Entry87.once(C, 'out', t, 1.3)) { for (let i = 0; i < 48; i++) add({ k: 'chunk', x: B.hx + K.rr(-B.w * 0.35, B.w * 0.35), y: B.ft - K.rr(4, B.h * 0.5), vx: K.rr(-150, 150), vy: -K.rr(80, 230), g: 340, life: 1.2, s: 2 + (Math.random() * 2 | 0), c: K.pick(['#ffb040', '#ff6a10', '#ffe080']), c2: '#5a1004', floor: B.ft + 3, hold: 0.6 }); P87.ring(B.hx, B.ft, B.w * 1.1, 'rgba(255,170,80,0.9)', 0.6, 0.3); }
      if (t > 1.6 && t < 2.0 && B.mouth) P87.n(70, dt, () => add({ k: 'fire', x: B.mouth[0], y: B.mouth[1] + K.rr(-3, 3), vx: -K.rr(110, 200), vy: K.rr(-25, 25), life: 0.45, s: K.rr(1.5, 3), c: '#ff9a30', add: true }));
    },
  };

  // —— 冥河擺渡人：河霧從右邊漫進來，喪鐘一響，一盞燈從霧裡晃過來，擺渡人跟著滑出來 ——
  T.ferrylord = {
    dur: 2.3, hit: 1.5, roar: 1.6, shake: 0.25, flash: '160,255,220', flashA: 0.3,
    snd: [[0, 'x_bigbell'], [0.6, 'x_hum'], [1.5, 'x_bigbell']],
    front(g, C, t, B) {
      const a = seg(t, 0.35, 0.6) * (1 - seg(t, 1.35, 1.6));
      if (a <= 0) return;
      const k = K.out(seg(t, 0.4, 1.4)), x = 340 + (B.x + B.w * 0.25 - 340) * k, y = B.y + B.h * 0.36 + Math.sin(t * 3) * 3;
      P87.glow(g, x, y, 16, '200,255,170', 0.6 * a);
      g.save(); try { g.globalAlpha *= a; g.fillStyle = '#2a2018'; g.fillRect(Math.round(x) - 1, Math.round(y) - 9, 1, 5); g.fillStyle = '#e8ffb0'; g.fillRect(Math.round(x) - 2, Math.round(y) - 4, 5, 6); g.fillStyle = '#fffff0'; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 3); } finally { g.restore(); }
    },
    move(C, t, B) {
      const k = K.out(seg(t, 0.8, 1.5));
      if (k <= 0) return { show: false };
      return { show: true, dx: (1 - k) * 90, dy: Math.sin(t * 3) * 1.5, a: K.ease(k * 1.3), tint: ['#0c2a2a', 1 - seg(t, 1.0, 1.8)], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) {
      if (t < 1.5) P87.n(9, dt, () => add({ k: 'smoke', x: 330 + K.rr(0, 20), y: K.rr(70, 172), vx: -K.rr(40, 80), vy: K.rr(-3, 3), life: 4, s: K.rr(8, 14), grow: 0.6, c: K.pick(['#6a8a88', '#4a6a6a', '#88a8a0']), a: 0.22, fin: 0.5 }));
    },
    onHit(C, B) { P87.ring(B.hx, B.ft - 6, B.w * 0.9, 'rgba(150,255,210,0.8)', 0.7, 0.35); P87.ring(B.hx, B.ft - 6, B.w * 0.6, 'rgba(150,255,210,0.6)', 0.5, 0.35); P87.burst(B.hx, B.hy, 20, ['#a0ffd8', '#60c8a8'], 60, 0.9, { s: 1 }); },
  };

  // —— 霜尾狐后：風雪颳進來、畫面邊緣結霜，雪花捲成漩渦，狐后在雪裡現身，冰晶炸開 ——
  T.frostfox = {
    dur: 2.3, hit: 1.5, roar: 1.55, shake: 0.3, flash: '230,250,255', flashA: 0.65,
    snd: [[0, 'x_cloud'], [0.5, 'x_cloud'], [0.75, 'x_shimmer'], [1.2, 'x_shimmer'], [1.5, 'x_mirror']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.6) * (1 - seg(t, 1.6, 2.3));
      if (d <= 0.01) return;
      const gr = g.createRadialGradient(160, 90, 70, 160, 90, 190);
      gr.addColorStop(0, 'rgba(220,245,255,0)'); gr.addColorStop(1, `rgba(220,245,255,${(0.5 * d).toFixed(3)})`);
      g.fillStyle = gr; g.fillRect(0, 0, 320, 180);
    },
    move(C, t, B) {
      const k = seg(t, 1.0, 1.5);
      if (k <= 0) return { show: false };
      const s = 0.85 + 0.15 * K.out(k);
      return { show: true, a: K.ease(k * 1.4), sx: s, sy: s, tint: ['#eaffff', 1 - seg(t, 1.25, 1.9)], pose: K.pz(t, 1.55) };
    },
    tick(C, t, dt, B) {
      if (t < 1.5) P87.n(70, dt, () => add({ k: 'streak', x: K.rr(0, 360), y: K.rr(-10, 150), vx: -K.rr(170, 260), vy: K.rr(40, 80), life: 1.4, c: '#ffffff', s: 1, len: 0.03, a: 0.8 }));
      if (t > 0.7 && t < 1.4) P87.n(40, dt, () => { const an = Math.random() * 6.2832, d = B.w * K.rr(0.5, 0.9); add({ k: 'px', x: B.hx + Math.cos(an) * d, y: B.hy + Math.sin(an) * d * 0.5, life: 0.45, s: 1, c: '#ffffff', add: true, fn(p, dd) { const dx = B.hx - p.x, dy = B.hy - p.y; p.x += (dx * 3 - dy * 4) * dd; p.y += (dy * 3 + dx * 2) * dd; } }); });
    },
    onHit(C, B) { for (let i = 0; i < 28; i++) { const an = Math.random() * 6.2832, v = K.rr(50, 140); add({ k: 'shard', x: B.hx, y: B.hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7, life: 0.8, s: K.rr(2, 4), c: K.pick(['#ffffff', '#c8f0ff', '#88d8ff']), ph: an, add: true }); } P87.ring(B.hx, B.hy, B.w * 0.85, 'rgba(220,250,255,0.9)', 0.6, 0.5); },
  };

  // —— 萬機天樞：一道光柱照下來，幾圈星軌在四周展開，天樞順著光柱慢慢降下來，燈一盞一盞亮起 ——
  T.tianshu = {
    dur: 2.3, hit: 1.5, roar: 1.6, shake: 0.45, flash: '255,240,190', flashA: 0.4,
    snd: [[0, 'x_hum'], [0.35, 'x_gear'], [0.9, 'x_lockon'], [1.5, 'x_anvil']],
    back(g, C, t, B) {
      const a = seg(t, 0, 0.3) * (1 - seg(t, 1.5, 2.0));
      P87.beam(g, B.hx, B.w * 0.32 * (1 - 0.6 * seg(t, 0.7, 1.5)), 0, B.ft, '255,230,160', 0.5 * a);
      const ex = K.out(seg(t, 0, 0.8));
      [0.36, 0.5, 0.64].forEach((f, i) => {
        const r = B.w * f * ex;
        g.save(); try { g.globalAlpha *= 0.6 * a; g.strokeStyle = '#e8c870'; g.lineWidth = 1; g.beginPath(); g.ellipse(B.hx, B.hy, r, r * 0.34, 0, 0, 6.2832); g.stroke(); const an = t * (1.5 - i * 0.4) * (i % 2 ? -1 : 1); g.fillStyle = '#fff4c0'; g.fillRect(Math.round(B.hx + Math.cos(an) * r) - 1, Math.round(B.hy + Math.sin(an) * r * 0.34) - 1, 3, 3); } finally { g.restore(); }
      });
    },
    move(C, t, B) {
      const k = K.out(seg(t, 0.7, 1.5));
      if (k <= 0) return { show: false };
      return { show: true, dy: -(1 - k) * (B.ft + 10), tint: ['#fff0c0', 0.5 * (1 - seg(t, 1.4, 1.9))], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) { if (t > 1.5 && t < 2.1) P87.n(18, dt, () => add({ k: 'spark', x: B.hx + K.rr(-B.w * 0.35, B.w * 0.35), y: B.hy + K.rr(-B.h * 0.35, B.h * 0.3), life: 0.3, c: '#fff4c0', s: 1, add: true })); },
    onHit(C, B) { P87.ring(B.hx, B.ft, B.w * 0.8, 'rgba(255,230,160,0.9)', 0.5); P87.dirt(B.hx, B.ft, 10, B.w * 0.3, ['#5a4a3a', '#7a6a50']); },
  };

  // —— 天劍遺鋒：一把巨劍從天上落下插進地裡，天下斷劍的碎片從四面八方飛來，聚成一道沒有臉的人影 ——
  T.skyblade = {
    dur: 2.3, hit: 1.5, roar: 1.6, shake: 0.45, flash: '220,240,255', flashA: 0.5,
    snd: [[0.6, 'x_whistle'], [0.9, 'x_boomdeep'], [0.92, 'x_thunk'], [1.1, 'x_thunkmany'], [1.5, 'x_shimmer']],
    front(g, C, t, B) {
      if (t < 0.6 || t > 1.75) return;
      const len = B.h * 0.8, tipY = B.ft - 2, k = K.inn(seg(t, 0.6, 0.9));
      P87.sword(g, B.hx, -20 + (tipY + 20) * k, len, Math.PI / 2, 1 - seg(t, 1.45, 1.75), 3);
    },
    move(C, t, B) {
      const k = seg(t, 1.4, 1.65);
      if (k <= 0) return { show: false };
      return { show: true, a: K.ease(k * 1.5), tint: ['#e0f0ff', 1 - seg(t, 1.5, 2.1)], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) {
      if (Entry87.once(C, 'plant', t, 0.9)) { Entry87.shake(0.5); P87.dirt(B.hx, B.ft, 18, B.w * 0.2, ['#5a5a6a', '#7a7a88', '#3a3a48']); P87.ring(B.hx, B.ft, B.w, 'rgba(220,235,255,0.9)', 0.5); Entry87.flash(C, '220,235,255', 0.35, 0.25); }
      if (t > 0.9 && t < 1.5) P87.n(36, dt, () => { const sd = Math.random() < 0.5 ? -1 : 1, x0 = sd < 0 ? -6 : 326, y0 = K.rr(10, 170), L = 0.4; add({ k: 'streak', x: x0, y: y0, vx: (B.hx - x0) / L, vy: (B.hy - y0) / L, life: L, c: K.pick(['#e8f0ff', '#a8b8d0', '#ffffff']), s: 1, len: 0.04, add: true, hold: 0.85 }); });
    },
    onHit(C, B) { P87.burst(B.hx, B.hy, 30, ['#ffffff', '#c8d8f0'], 120, 0.6, { s: 1 }); },
  };

  // —— 隕星天狗：爪子在半空抓出三道痕，中間那道被撕開成一道異空間的裂縫，天狗從裂縫裡鑽出來，裂縫再合上 ——
  const riftW = (t, B) => B.w * 0.8 * K.out(seg(t, 0.5, 0.9)) * (1 - K.ease(seg(t, 1.45, 1.85)));
  T.meteorhound = {
    dur: 2.4, hit: 1.4, roar: 1.6, shake: 0.65, flash: '210,170,255', flashA: 0.45,
    snd: [[0.1, 'x_slash'], [0.25, 'x_slash'], [0.4, 'x_slashBig'], [0.55, 'x_skysplit'], [1.4, 'x_boomdeep'], [1.42, 'x_shimmer']],
    back(g, C, t, B) { const w = riftW(t, B); if (w > 0.6) P87.rift(g, B.vx, B.hy, B.h * 0.95, w, 1, t); },
    front(g, C, t, B) {
      if (t > 0.75) return;
      g.save();
      try {
        g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        [[-10, 0.1], [0, 0.25], [10, 0.4]].forEach(([ox, t0], i) => {
          if (t < t0) return;
          const k = K.out(seg(t, t0, t0 + 0.07)), f = i === 1 ? 1 - seg(t, 0.55, 0.75) : 1 - seg(t, 0.45, 0.75), h = B.h * 0.42;
          const x0 = B.vx + ox + 14, y0 = B.hy - h, x1 = B.vx + ox - 14, y1 = B.hy + h;
          const xe = x0 + (x1 - x0) * k, ye = y0 + (y1 - y0) * k;
          g.strokeStyle = `rgba(190,120,255,${0.6 * f})`; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke();
          g.strokeStyle = `rgba(255,245,255,${f})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke();
        });
      } finally { g.restore(); }
    },
    move(C, t, B) {
      if (t < 0.9) return { show: false };
      const k = K.out(seg(t, 0.9, 1.4)), s = 0.5 + 0.5 * k;
      return { show: true, dx: (1 - k) * 30, sx: s, sy: s, a: K.ease(k * 2), clip: t < 1.4 ? (g) => P87.lens(g, B.vx, B.hy, B.h * 0.95, riftW(t, B)) : null, tint: ['#2a0a40', 0.8 * (1 - seg(t, 1.1, 1.7))], pose: K.pz(t, 1.6, 0.45) };
    },
    tick(C, t, dt, B) { const w = riftW(t, B); if (w > 4) P87.n(24, dt, () => add({ k: 'px', x: B.vx + K.rr(-w * 0.3, w * 0.3), y: B.hy + K.rr(-B.h * 0.4, B.h * 0.4), vx: -K.rr(10, 60), vy: K.rr(-10, 10), life: 0.6, s: 1, c: K.pick(['#e0c8ff', '#ffffff', '#a070ff']), add: true })); },
    onHit(C, B) { P87.burst(B.vx, B.hy, 44, ['#ffffff', '#e0c8ff', '#a070ff', '#fff0b0'], 150, 0.8); P87.ring(B.vx, B.hy, B.w * 0.9, 'rgba(200,150,255,0.9)', 0.55, 0.6); },
  };

  // —— 破陣鬼將：戰鼓擂響，一柱黑煙沖天，一列亡兵的影子從地上走過，鬼將從黑煙裡跨出來，黑煙往四周炸散 ——
  T.wargeneral = {
    dur: 2.3, hit: 1.5, roar: 1.52, shake: 0.6, flash: '255,120,90', flashA: 0.3,
    snd: [[0, 'drumroll'], [0.5, 'x_war'], [0.9, 'x_formation'], [1.5, 'x_slam']],
    move(C, t, B) {
      const k = seg(t, 0.9, 1.5);
      if (k <= 0) return { show: false };
      return { show: true, a: K.ease(k * 1.3), dx: (1 - K.out(k)) * 14, tint: ['#000000', 1 - seg(t, 1.0, 1.75)], pose: K.pz(t, 1.52, 0.4) };
    },
    tick(C, t, dt, B) {
      if (t > 0.05 && t < 1.5) P87.n(34, dt, () => add({ k: 'smoke', x: B.cx + K.rr(-B.w * 0.18, B.w * 0.18), y: B.ft - K.rr(0, 6), vx: K.rr(-6, 6), vy: -K.rr(40, 70), life: K.rr(1.2, 1.8), s: K.rr(5, 9), grow: 0.8, c: K.pick(['#0c0808', '#1c1414', '#2a1a1a']), a: 0.75, back: true }));
      if (t < 1.25) for (let i = 0; i < 7; i++) if (Entry87.once(C, 'w' + i, t, i * 0.17)) add({ k: 'soldier', x: 330, y: 168 - (i % 2) * 3, vx: -K.rr(110, 135), life: 3.2, c: '#100808', a: 0.45, hold: 0.85 });
    },
    onHit(C, B) { for (let i = 0; i < 26; i++) { const an = Math.random() * 6.2832, v = K.rr(40, 120); add({ k: 'smoke', x: B.cx, y: B.cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6, drag: 2, life: K.rr(0.6, 1.0), s: K.rr(5, 8), c: '#1a1212', a: 0.6 }); } P87.ring(B.cx, B.ft, B.w * 0.9, 'rgba(255,130,100,0.8)', 0.5); },
  };

  // —— 九霄鸞鳥：天色在白天和黃昏之間閃，火羽飄落，一團火球從天邊落下炸開，鸞鳥展翅現身 ——
  T.luanbird = {
    dur: 2.3, hit: 1.2, roar: 1.5, shake: 0.5, flash: '255,210,140', flashA: 0.65,
    snd: [[0, 'x_shimmer'], [0.7, 'x_firewave'], [1.2, 'x_boomfire'], [1.22, 'x_boomdeep']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.3) * (1 - seg(t, 1.2, 1.8));
      if (d > 0.01) { g.fillStyle = `rgba(255,${Math.sin(t * 9) > 0 ? '150,60' : '230,170'},${(0.16 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
    },
    front(g, C, t, B) {
      if (t < 0.7 || t >= 1.2) return;
      const k = K.inn(seg(t, 0.7, 1.2)), x = 330 + (B.hx - 330) * k, y = -10 + (B.hy + 10) * k;
      P87.glow(g, x, y, 22, '255,170,60', 0.9); P87.glow(g, x, y, 9, '255,250,210', 1);
    },
    move(C, t, B) {
      if (t < 1.2) return { show: false };
      const k = seg(t, 1.2, 1.5), s = 0.5 + 0.5 * K.back(k);
      return { show: true, sx: s, sy: s, a: K.ease(k * 2), tint: ['#fff0c0', 1 - seg(t, 1.2, 1.8)], pose: K.pz(t, 1.5) };
    },
    tick(C, t, dt, B) {
      if (t < 1.3) P87.n(10, dt, () => add({ k: 'feather', x: K.rr(150, 330), y: -4, vx: -K.rr(6, 18), vy: K.rr(14, 30), life: 3, c: K.pick(['#ff9a30', '#ffd060', '#ff5a20']), ph: Math.random() * 6, a: 0.9 }));
      if (t > 0.7 && t < 1.2) { const k = K.inn(seg(t, 0.7, 1.2)); P87.n(60, dt, () => add({ k: 'fire', x: 330 + (B.hx - 330) * k + K.rr(-3, 3), y: -10 + (B.hy + 10) * k + K.rr(-3, 3), vx: K.rr(-10, 30), vy: K.rr(-30, 0), life: 0.5, s: K.rr(1.5, 3), c: '#ff9a30', add: true })); }
    },
    onHit(C, B) { for (let i = 0; i < 40; i++) { const an = Math.random() * 6.2832, v = K.rr(60, 170); add({ k: 'fire', x: B.hx, y: B.hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7, drag: 1.5, life: 0.7, s: K.rr(1.5, 3), c: '#ff9a30', add: true }); } for (let i = 0; i < 14; i++) add({ k: 'feather', x: B.hx + K.rr(-20, 20), y: B.hy + K.rr(-10, 10), vx: K.rr(-60, 60), vy: K.rr(-40, 10), g: 40, drag: 1, life: 2, c: K.pick(['#ff9a30', '#ffd060']), ph: Math.random() * 6 }); P87.ring(B.hx, B.hy, B.w * 0.9, 'rgba(255,200,120,0.9)', 0.55, 0.55); },
  };

  // —— 沉淵古鯨：四周沉進深海的藍，大群氣泡往上竄，古鯨從最底下慢慢浮上來，鯨歌一圈圈擴散 ——
  T.deepwhale = {
    dur: 2.7, hit: 1.9, roar: 1.95, shake: 0.7, flash: '170,220,255', flashA: 0.3,
    snd: [[0, 'x_sink'], [0.6, 'x_rumble'], [1.0, 'x_bubble'], [1.4, 'x_bubble'], [1.9, 'x_boomdeep']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.6) * (1 - seg(t, 1.9, 2.6));
      if (d > 0.01) { g.fillStyle = `rgba(4,24,70,${(0.42 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
    },
    move(C, t, B) {
      const k = K.ease(seg(t, 0.9, 1.9));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h, clip: riseClip(182), tint: ['#06204a', 0.85 * (1 - seg(t, 1.3, 2.2))], pose: K.pz(t, 1.95, 0.5) };
    },
    tick(C, t, dt, B) {
      if (t < 2.1) P87.n(40, dt, () => add({ k: 'bub', x: K.rr(0, 330), y: 184, vx: K.rr(-4, 4), vy: -K.rr(40, 110), life: 2, s: K.rr(1, 2.5), c: K.pick(['#c8e8ff', '#88c0f0', '#ffffff']), a: 0.7, fn(p, dd) { p.x += Math.sin(p.t * 6 + p.s * 3) * 10 * dd; } }));
      if (t > 0.9 && t < 1.9) Entry87.shake(0.1);
      if (Entry87.once(C, 'song2', t, 2.15)) P87.ring(B.hx, B.hy, 170, 'rgba(160,220,255,0.7)', 1.0, 0.45, 1.5);
    },
    onHit(C, B) { P87.ring(B.hx, B.hy, 160, 'rgba(180,230,255,0.9)', 0.9, 0.45, 2); P87.burst(B.hx, B.hy, 30, ['#c8e8ff', '#ffffff'], 120, 0.8, { p: { k: 'bub', add: false } }); },
  };

  // —— 無相鏡主：立起一面大鏡子，鏡子裡照出你們，倒影慢慢變成它的樣子，鏡子碎掉，它走了出來 ——
  const MIR = { buf: null };
  const mirRect = (B) => { const mw = Math.round(B.w * 0.62), mh = Math.round(B.h * 0.9); return { x: Math.round(B.hx - mw / 2), y: Math.round(B.ft - mh - 2), w: mw, h: mh }; };
  T.wuxiang = {
    dur: 2.2, hit: 1.4, roar: 1.6, shake: 0.45, flash: '240,240,255', flashA: 0.55,
    snd: [[0, 'x_mirror'], [0.6, 'x_shimmer'], [1.4, 'mirror_break']],
    back(g, C, t, B) {
      if (t >= 1.4) return;
      const m = mirRect(B), a = seg(t, 0, 0.35);
      g.save();
      try {
        g.globalAlpha *= a;
        const gr = g.createLinearGradient(m.x, m.y, m.x + m.w, m.y + m.h);
        gr.addColorStop(0, '#2a3048'); gr.addColorStop(0.5, '#6a7898'); gr.addColorStop(1, '#1a2034');
        g.fillStyle = gr; g.fillRect(m.x, m.y, m.w, m.h);
        // 倒影：把畫好的隊伍那一塊左右翻過來放進鏡子
        const ra = 1 - seg(t, 0.95, 1.3);
        if (ra > 0.01 && t > 0.3) {
          const r = Explore.run, n = r ? r.party.length : 1, sx = Math.max(0, Explore.px(0) - 6), sw = Math.min(320 - sx, 30 * n + 20), sy = 112, sh = 58;
          if (!MIR.buf) { MIR.buf = document.createElement('canvas'); MIR.buf.width = 160; MIR.buf.height = 60; }
          const bg = MIR.buf.getContext('2d'); bg.clearRect(0, 0, 160, 60); bg.drawImage(g.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
          const dw = m.w - 4, dh = Math.min(m.h - 4, sh * dw / sw);
          g.save();
          try { g.beginPath(); g.rect(m.x + 2, m.y + 2, m.w - 4, m.h - 4); g.clip(); g.globalAlpha *= 0.8 * ra * seg(t, 0.3, 0.6); g.translate(m.x + 2 + dw, m.y + m.h - 2 - dh); g.scale(-1, 1); g.drawImage(MIR.buf, 0, 0, sw, sh, 0, 0, dw, dh); } finally { g.restore(); }
        }
        g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,0.18)';
        const sh2 = ((t * 0.8) % 1.4) - 0.2; g.beginPath(); g.moveTo(m.x + m.w * sh2, m.y); g.lineTo(m.x + m.w * (sh2 + 0.18), m.y); g.lineTo(m.x + m.w * (sh2 - 0.12), m.y + m.h); g.lineTo(m.x + m.w * (sh2 - 0.3), m.y + m.h); g.closePath(); g.fill();
        g.globalCompositeOperation = 'source-over';
        g.strokeStyle = '#dce4f8'; g.lineWidth = 2; g.strokeRect(m.x - 1, m.y - 1, m.w + 2, m.h + 2);
        g.strokeStyle = '#7a84a0'; g.lineWidth = 1; g.strokeRect(m.x - 3, m.y - 3, m.w + 6, m.h + 6);
      } finally { g.restore(); }
    },
    move(C, t, B) {
      if (t < 0.95) return { show: false };
      const m = mirRect(B);
      return { show: true, a: K.ease(seg(t, 0.95, 1.3)), clip: t < 1.4 ? (g) => g.rect(m.x + 2, m.y + 2, m.w - 4, m.h - 4) : null, tint: ['#d8e0ff', 0.7 * (1 - seg(t, 1.3, 1.8))], pose: K.pz(t, 1.6) };
    },
    onHit(C, B) { const m = mirRect(B); for (let i = 0; i < 36; i++) { const x = m.x + Math.random() * m.w, y = m.y + Math.random() * m.h, an = Math.atan2(y - B.hy, x - B.hx), v = K.rr(40, 140); add({ k: 'shard', x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 30, g: 200, life: 0.9, s: K.rr(2, 4), c: K.pick(['#ffffff', '#c8d0f0', '#8a98c0']), ph: an }); } P87.ring(B.hx, B.hy, B.w * 0.8, 'rgba(235,240,255,0.9)', 0.5, 0.6); },
  };

  // —— 雷閣舊主：烏雲壓下來，雷劈了兩道在附近，第三道最大的正正劈中，雷獸在電光裡現身 ——
  const BOLT = [[0.5, -46, 3], [0.8, 34, 7], [1.1, 0, 11]];
  T.bellsoul = {
    dur: 2.2, hit: 1.1, roar: 1.4, shake: 0.75, flash: '255,255,220', flashA: 0.85,
    snd: [[0, 'x_rumble'], [0.5, 'spell_thunder'], [0.8, 'x_zap'], [1.1, 'x_bigthunder']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.5) * (1 - seg(t, 1.3, 2.0));
      if (d <= 0.01) return;
      const gr = g.createLinearGradient(0, 0, 0, 120);
      gr.addColorStop(0, `rgba(14,14,30,${(0.7 * d).toFixed(3)})`); gr.addColorStop(1, 'rgba(14,14,30,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 320, 120);
      g.fillStyle = `rgba(30,30,48,${(0.6 * d).toFixed(3)})`;
      for (let i = 0; i < 7; i++) { const x = ((i * 53 + t * 18) % 380) - 30; g.beginPath(); g.ellipse(x, 8 + (i % 3) * 5, 30, 9, 0, 0, 6.2832); g.fill(); }
    },
    front(g, C, t, B) {
      for (const [t0, ox, sd] of BOLT) if (t >= t0 && t < t0 + 0.14) P87.bolt(g, B.hx + ox + 10, 0, B.hx + ox, B.ft - 2, sd + Math.floor(t * 30), '255,240,150', t0 > 1 ? 3 : 2, 1 - seg(t, t0, t0 + 0.14));
    },
    move(C, t, B) {
      if (t < 1.1) return { show: false };
      return { show: true, dx: t < 1.3 ? Math.round(Math.sin(t * 90) * 1.5) : 0, tint: ['#ffffff', 1 - seg(t, 1.1, 1.6)], pose: K.pz(t, 1.4) };
    },
    tick(C, t, dt, B) {
      for (const [t0, ox] of BOLT.slice(0, 2)) if (Entry87.once(C, 'b' + t0, t, t0)) { Entry87.flash(C, '255,255,230', 0.45, 0.18); Entry87.shake(0.25); P87.burst(B.hx + ox, B.ft - 2, 14, ['#ffffff', '#fff0a0'], 90, 0.4, { s: 1, up: 30 }); }
      if (t > 1.1 && t < 2.1) P87.n(22, dt, () => add({ k: 'spark', x: B.hx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.hy + K.rr(-B.h * 0.35, B.h * 0.35), life: 0.15, c: K.pick(['#fff8c0', '#c8e0ff']), s: 2, add: true }));
    },
    onHit(C, B) { P87.burst(B.hx, B.ft - 4, 40, ['#ffffff', '#fff0a0', '#a8c8ff'], 160, 0.6, { up: 40 }); P87.ring(B.hx, B.ft, B.w, 'rgba(255,245,180,0.9)', 0.5); P87.dirt(B.hx, B.ft, 12, B.w * 0.3, ['#3a3a48', '#5a5a68']); },
  };

  // —— 砂衛・昨日：砂子倒著往上飛，倒走的日晷浮在半空，身體從腳開始一層一層往上堆回去 ——
  T.shazuo = {
    dur: 2.3, hit: 1.5, roar: 1.7, shake: 0.35, flash: '255,240,200', flashA: 0.4,
    snd: [[0, 'x_sand'], [0.3, 'x_rewind'], [0.9, 'x_sand'], [1.5, 'x_seal']],
    back(g, C, t, B) {
      const a = seg(t, 0, 0.3) * (1 - seg(t, 1.4, 1.8));
      P87.dial(g, B.hx, B.hy - B.h * 0.08, B.w * 0.42, 12, -t * 0.6, '#f0d890', 0.7 * a, -t * 6);
    },
    move(C, t, B) {
      if (t < 0.55) return { show: false };
      const k = K.ease(seg(t, 0.55, 1.5));
      return { show: true, clip: (g) => g.rect(-80, B.ft + 2 - k * (B.h + 6), 480, 400), tint: ['#fff0b0', 0.5 * (1 - seg(t, 1.3, 1.9))], pose: K.pz(t, 1.7) };
    },
    front(g, C, t, B) {
      if (t < 0.55 || t > 1.5) return;
      const k = K.ease(seg(t, 0.55, 1.5)), y = Math.round(B.ft + 2 - k * (B.h + 6));
      g.save(); try { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,230,150,0.75)'; g.fillRect(Math.round(B.x + B.w * 0.15), y, Math.round(B.w * 0.7), 2); } finally { g.restore(); }
    },
    tick(C, t, dt, B) { if (t < 1.5) P87.n(46, dt, () => add({ k: 'px', x: B.cx + K.rr(-B.w * 0.45, B.w * 0.45), y: B.ft - K.rr(0, 4), vx: K.rr(-4, 4), vy: -K.rr(40, 90), life: K.rr(0.6, 1.1), s: 1, c: K.pick(['#f0d890', '#d8b060', '#fff0c0']), add: true, back: Math.random() < 0.5 })); },
    onHit(C, B) { P87.burst(B.cx, B.cy, 34, ['#f0d890', '#fff0c0', '#c8a050'], 110, 0.7, { s: 1 }); P87.ring(B.cx, B.ft, B.w * 0.8, 'rgba(255,230,160,0.85)', 0.5); },
  };

  // —— 砂衛・此刻：時間停下來，畫面褪色，落下的砂粒停在半空，鐘擺慢慢停住；下一刻它已經站在那裡 ——
  T.shaci = {
    dur: 2.1, hit: 1.0, roar: 1.3, shake: 0.45, flash: '255,255,255', flashA: 0.85,
    snd: [[0.1, 'w87_tick'], [0.45, 'w87_tick'], [0.8, 'w87_tick'], [1.0, 'x_seal'], [1.02, 'x_goldboom']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.4) * (1 - seg(t, 1.0, 1.5));
      if (d > 0.01) { g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${(0.9 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); g.globalCompositeOperation = 'source-over'; }
    },
    front(g, C, t, B) {
      const a = seg(t, 0, 0.25) * (1 - seg(t, 1.0, 1.15));
      if (a <= 0.01) return;
      const px = B.hx, py = B.top + 6, L = B.h * 0.55, an = Math.PI / 2 + 0.5 * Math.sin(t * 7) * (1 - K.ease(seg(t, 0.5, 0.95)));
      const bx = px + Math.cos(an) * L, by = py + Math.sin(an) * L;
      g.save(); try { g.globalAlpha *= a; g.strokeStyle = '#e8d090'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(bx, by); g.stroke(); g.fillStyle = '#f8e0a0'; g.beginPath(); g.arc(bx, by, 4, 0, 6.2832); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(bx) - 1, Math.round(by) - 2, 2, 2); } finally { g.restore(); }
    },
    move(C, t, B) {
      if (t < 1.0) return { show: false };
      return { show: true, tint: ['#ffffff', 0.9 * (1 - seg(t, 1.0, 1.35))], pose: K.pz(t, 1.3) };
    },
    tick(C, t, dt, B) {
      if (t < 0.3) P87.n(60, dt, () => add({ k: 'px', x: K.rr(0, 320), y: K.rr(-10, 60), vy: K.rr(60, 110), life: 3, s: 1, c: K.pick(['#f0d890', '#d8b060']), a: 0.85, tf: () => (C.te > 0.3 && C.te < 1.0 ? 0 : 1) }));
    },
    onHit(C, B) { P87.ring(B.hx, B.hy, B.w * 0.9, 'rgba(255,250,230,0.95)', 0.45, 0.6); P87.burst(B.hx, B.hy, 24, ['#ffffff', '#f0d890'], 120, 0.5, { s: 1 }); },
  };

  // —— 砂衛・來日：一座砂丘越堆越高，砂丘一垮，它從砂裡站起來 ——
  const duneH = (t, B) => B.h * 0.78 * K.ease(seg(t, 0, 1.0)) * (1 - K.ease(seg(t, 1.05, 1.55)));
  T.shalai = {
    dur: 2.3, hit: 1.5, roar: 1.7, shake: 0.4, flash: '255,230,180', flashA: 0.4,
    snd: [[0, 'x_sand'], [0.5, 'x_sand'], [1.05, 'x_sink'], [1.5, 'x_seal']],
    front(g, C, t, B) { P87.dune(g, B.cx, B.ft, B.w * (1.0 + 0.5 * seg(t, 1.05, 1.55)), duneH(t, B), 1 - seg(t, 1.4, 1.6)); },
    move(C, t, B) {
      const k = seg(t, 1.0, 1.45);
      if (k <= 0) return { show: false };
      return { show: true, a: K.ease(k * 1.4), dy: (1 - K.out(k)) * 14, tint: ['#e8c890', 0.6 * (1 - seg(t, 1.3, 1.9))], pose: K.pz(t, 1.7) };
    },
    tick(C, t, dt, B) {
      const h = duneH(t, B);
      if (h > 6 && t < 1.5) P87.n(30, dt, () => { const sd = Math.random() < 0.5 ? -1 : 1; add({ k: 'px', x: B.cx + sd * K.rr(1, 6), y: B.ft - h + 2, vx: sd * K.rr(20, 40), vy: K.rr(20, 40), life: 0.8, s: 1, c: K.pick(['#f2d79a', '#c8a060']), floor: B.ft }); });
    },
    onHit(C, B) { for (const sd of [-1, 1]) for (let i = 0; i < 20; i++) add({ k: 'px', x: B.cx + sd * B.w * 0.2, y: B.ft - K.rr(2, 20), vx: sd * K.rr(40, 140), vy: -K.rr(20, 90), g: 220, life: 0.9, s: 2, c: K.pick(['#f2d79a', '#d8b070', '#a07a44']) }); P87.ring(B.cx, B.ft, B.w * 0.9, 'rgba(255,225,170,0.85)', 0.5); },
  };

  // —— 司歲：一座大沙漏浮出來翻了個面，金色的光柱照下來，司歲在光裡現身，長杖往地上一頓，時輪擴散 ——
  T.sisui = {
    dur: 2.3, hit: 1.4, roar: 1.6, shake: 0.5, flash: '255,235,170', flashA: 0.5,
    snd: [[0, 'x_hum'], [0.3, 'x_sand'], [0.9, 'x_rise'], [1.4, 'x_bigbell'], [1.42, 'x_thud']],
    back(g, C, t, B) {
      P87.hourglass(g, B.hx, B.hy, B.h * 0.8, Math.PI * K.ease(seg(t, 0.25, 0.85)), '#f0d890', seg(t, 0, 0.25) * (1 - seg(t, 0.95, 1.3)));
      P87.beam(g, B.hx, B.w * 0.3, 0, B.ft, '255,220,140', 0.55 * seg(t, 0.85, 1.0) * (1 - seg(t, 1.4, 1.9)));
    },
    front(g, C, t, B) { if (t > 1.4) { const k = K.out(seg(t, 1.4, 2.1)); P87.dial(g, B.hx, B.hy, B.w * 0.3 + 130 * k, 24, t, '#ffe8a0', 1 - k, null); } },
    move(C, t, B) {
      const k = seg(t, 0.95, 1.4);
      if (k <= 0) return { show: false };
      return { show: true, a: K.ease(k * 1.4), tint: ['#ffe48a', 1 - seg(t, 1.2, 1.8)], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) { if (t > 0.85 && t < 1.4) P87.n(30, dt, () => add({ k: 'px', x: B.hx + K.rr(-B.w * 0.25, B.w * 0.25), y: K.rr(0, 40), vy: K.rr(80, 140), life: 1.0, s: 1, c: K.pick(['#ffe8a0', '#fff8d8']), add: true, floor: B.ft })); },
    onHit(C, B) { P87.ring(B.hx, B.ft, B.w * 0.9, 'rgba(255,230,160,0.9)', 0.5); P87.burst(B.hx, B.ft - 4, 20, ['#ffe8a0', '#ffffff'], 90, 0.6, { s: 1, up: 20 }); },
  };

  // —— 蝕歲龍：一頁頁曆紙捲成旋風，砂從碎沙漏裡漏下來，蝕歲龍從底下抬起頭來，曆紙往四面炸開 ——
  T.shisuilong = {
    dur: 2.6, hit: 1.7, roar: 1.95, shake: 0.75, flash: '255,230,170', flashA: 0.45,
    snd: [[0, 'x_rustle'], [0.5, 'x_rustle'], [0.9, 'x_rumble'], [1.7, 'x_boomdeep'], [1.72, 'x_sand']],
    move(C, t, B) {
      const k = K.ease(seg(t, 0.9, 1.7));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h * 0.9, clip: riseClip(B.ft + 1), tint: ['#6a5a30', 0.7 * (1 - seg(t, 1.3, 2.0))], pose: K.pz(t, 1.95, 0.45) };
    },
    tick(C, t, dt, B) {
      if (t < 1.7) P87.n(44, dt, () => { const hy = K.rr(0, 1); add({ k: 'paper', x: B.hx, y: B.ft, life: 2.4, c: '#f4ecd8', spin: K.rr(5, 10), ph: Math.random() * 6, an: Math.random() * 6.2832, rad: B.w * (0.08 + 0.42 * hy) * K.rr(0.8, 1.1), hy, fn(p, dd) {
        if (p.free) return;
        if (C.te >= 1.7) { p.free = true; const v = K.rr(90, 200); p.vx = Math.cos(p.an) * v; p.vy = Math.sin(p.an) * v * 0.5 - 40; p.g = 60; p.t = Math.max(p.t, p.life - 1.0); return; }
        p.an += dd * (7 - p.hy * 3); p.x = B.hx + Math.cos(p.an) * p.rad; p.y = B.ft - 6 - p.hy * B.h * 0.85 - p.t * 6 + Math.sin(p.an) * p.rad * 0.22; p.back = Math.sin(p.an) < 0;
      } }); });
      if (t > 0.9 && t < 1.7) Entry87.shake(0.1);
    },
    onHit(C, B) { P87.ring(B.hx, B.ft, B.w * 1.1, 'rgba(255,230,170,0.85)', 0.6, 0.3); P87.dirt(B.hx, B.ft, 18, B.w * 0.35, ['#c8a860', '#8a7040', '#f0d890']); },
  };

  // —— 沒有寫到的頭目：黑煙聚起來，從煙裡現身 ——
  T._default = {
    dur: 2.0, hit: 1.2, roar: 1.25, shake: 0.45, flash: '255,230,200', flashA: 0.45,
    snd: [[0, 'x_rumble'], [0.8, 'x_converge']],
    move(C, t, B) { const k = seg(t, 0.7, 1.2); if (k <= 0) return { show: false }; return { show: true, a: K.ease(k * 1.4), tint: ['#000000', 1 - seg(t, 0.9, 1.6)], pose: K.pz(t, 1.25) }; },
    tick(C, t, dt, B) { if (t < 1.2) P87.n(30, dt, () => { const an = Math.random() * 6.2832, d = B.w * K.rr(0.5, 0.9); add({ k: 'smoke', x: B.hx + Math.cos(an) * d, y: B.hy + Math.sin(an) * d * 0.5, vx: -Math.cos(an) * d * 1.6, vy: -Math.sin(an) * d * 0.8, life: 0.6, s: K.rr(4, 7), c: '#1a1218', a: 0.55 }); }); },
    onHit(C, B) { P87.ring(B.hx, B.ft, B.w * 0.8, 'rgba(255,220,190,0.85)', 0.5); },
  };

  // —— 異種：一團紫色妖氣往中間捲，凝成一個暗紫的影子，再慢慢顯出原色，妖氣炸開 ——
  T._elite = {
    dur: 1.2, hit: 0.6, roar: 0.62, shake: 0.3, flash: '200,130,255', flashA: 0.35,
    snd: [[0, 'x_hum'], [0.45, 'x_converge']],
    back(g, C, t, B) { const a = seg(t, 0, 0.2) * (1 - seg(t, 0.6, 1.0)); P87.vortex(g, B.cx, B.cy, B.w * (0.8 - 0.45 * seg(t, 0, 0.6)), t * 7, 'rgba(190,110,255,0.8)', 0.7 * a, 4, 0.5); },
    move(C, t, B) { const k = seg(t, 0.25, 0.65); if (k <= 0) return { show: false }; const s = 0.8 + 0.2 * K.back(k); return { show: true, a: K.ease(k * 1.3), sx: s, sy: s, tint: ['#5a1aa0', 1 - seg(t, 0.55, 1.1)] }; },
    tick(C, t, dt, B) { if (t < 0.6) P87.n(50, dt, () => { const an = Math.random() * 6.2832, d = B.w * K.rr(0.6, 1.1), L = 0.4; add({ k: 'px', x: B.cx + Math.cos(an) * d, y: B.cy + Math.sin(an) * d * 0.6, vx: -Math.cos(an) * d / L, vy: -Math.sin(an) * d * 0.6 / L, life: L, c: K.pick(['#b45cff', '#e6c4ff', '#6a20b0']), s: 2, add: true, hold: 0.8 }); }); },
    onHit(C, B) { P87.burst(B.cx, B.cy, 30, ['#b45cff', '#e6c4ff', '#ffffff'], 120, 0.6); P87.ring(B.cx, B.cy, B.w * 0.8, 'rgba(200,140,255,0.9)', 0.5, 0.5); },
  };
})();

// ============================================================
//  聲音
// ============================================================
(function () {
  if (typeof Sfx === 'undefined' || !Sfx.lib || typeof Synth === 'undefined') return;
  const L = Sfx.lib, S = Sfx, I = () => Synth.inst;
  L.w87_boom = (t, d) => { I().taiko(t, 1.15, d); S.thump(d, t, 74, 30, 0.75, 0.62); S.nz(d, t, 0.55, { type: 'lowpass', f0: 260, f1: 70, v: 0.26, a: 0.006, kind: 'brown' }); };
  L.w87_eboom = (t, d) => { L.w87_boom(t, d); S.tone(d, t, 0.9, { type: 'hollow', f0: 233, f1: 220, v: 0.05, wet: 0.6, a: 0.05 }); };
  L.w87_drone = (t, d) => { S.tone(d, t, 2.9, { type: 'rasp', f0: 46, f1: 55, v: 0.1, lp: 300, a: 0.3, drive: 'soft' }); S.tone(d, t, 2.9, { type: 'reed', f0: 69, f1: 82, v: 0.045, lp: 420, a: 0.45 }); };
  L.w87_edrone = (t, d) => { S.tone(d, t, 2.2, { type: 'rasp', f0: 52, f1: 49, v: 0.09, lp: 300, a: 0.25, drive: 'soft' }); S.tone(d, t, 2.2, { type: 'hollow', f0: 311, f1: 294, v: 0.03, wet: 0.6, a: 0.4 }); };
  [392, 440, 523, 587].forEach((f, i) => {
    L['w87_c' + (i + 1)] = (t, d) => { I().taiko(t, 0.95 + i * 0.06, d); S.thump(d, t, 128, 48, 0.26, 0.44); S.clang(d, t, f, 0.42, 0.1, 0.3, [1, 2.4, 3.9]); };
  });
  L.w87_crash = (t, d) => { const i = I(); i.gong(t, 1.05, d); i.cymbal(t, 1.1, d); i.taiko(t, 1.25, d); S.thump(d, t, 62, 24, 1.1, 0.72); S.nz(d, t, 0.9, { type: 'lowpass', f0: 1800, f1: 120, v: 0.3, a: 0.004, kind: 'brown' }); };
  L.w87_ecrash = (t, d) => { L.w87_crash(t, d); [1397, 1568, 1865, 2093].forEach((f, k) => S.clang(d, t + 0.05 + k * 0.05, f, 0.6, 0.035, 0.62, [1, 2.0])); };
  // 刀光劃過：破空聲＋拖長的劍鳴
  L.w87_slash = (t, d) => { S.whoosh(d, t, 0.1, 2200, 8200, 0.3, 2.6); S.nz(d, t + 0.03, 0.04, { f0: 6400, q: 3.2, v: 0.15, a: 0.001, kind: 'white' }); S.clang(d, t + 0.04, 2960, 1.1, 0.11, 0.55, [1, 1.5, 2.76, 4.1]); };
  L.w87_eslash = (t, d) => { L.w87_slash(t, d); S.tone(d, t + 0.04, 0.8, { type: 'hollow', f0: 1245, f1: 1175, v: 0.035, wet: 0.7, a: 0.02 }); };
  // 裂開：大鼓＋低沉的一聲裂響，碎片往兩邊散的風聲
  L.w87_cut = (t, d) => { I().taiko(t, 1.3, d); S.thump(d, t, 66, 24, 0.9, 0.7); S.nz(d, t, 0.5, { type: 'lowpass', f0: 2600, f1: 160, v: 0.28, a: 0.002, kind: 'brown' }); S.whoosh(d, t + 0.02, 0.42, 2600, 260, 0.2, 1.1); S.clang(d, t, 1480, 0.5, 0.07, 0.4, [1, 2.76]); };
  L.w87_ecut = (t, d) => { L.w87_cut(t, d); [1865, 1568, 1397].forEach((f, k) => S.clang(d, t + 0.04 + k * 0.05, f, 0.5, 0.03, 0.6, [1, 2.0])); };
  L.w87_tick = (t, d) => { I().wood(t, 1, d, true); S.clang(d, t, 2400, 0.12, 0.05, 0.2, [1, 2.7]); };
  Object.assign(Sfx.GAP, { w87_boom: 120, w87_crash: 400, w87_ecrash: 400, w87_slash: 300, w87_eslash: 300, w87_cut: 300, w87_ecut: 300 });
})();

// ============================================================
//  掛上去
// ============================================================
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;

  // 頭目第一句台詞、叫聲：登場播完才放
  const mn0 = E.mon;
  Entry87.mon0 = mn0;
  E.mon = function (id, ev) {
    const P = Entry87.pre, C = Entry87.cur;
    const hold = (P && (P.id === id || P.any)) ? P : (C && !C.done && C.id === id ? C : null);
    if (hold && (ev === 'start' || ev === 'enc')) { hold.mons.push([this, arguments]); return; }
    return mn0.apply(this, arguments);
  };

  // 開打：頭目、寶箱裡跳出來的異種
  const sb0 = E.startBattle;
  E.startBattle = function (spec, opts) {
    const r = E.run, id = Entry87.idOf(spec), o = opts || {};
    const boss = Entry87.isBoss(id);
    const elite = !boss && !!o.elite && !o.fromEnc;   // v86 會把這種當成異種（寶箱、劇情裡的異種戰）
    if (!(boss || elite) || !Entry87.live(r) || Entry87.pre) return sb0.apply(this, arguments);
    const P = Entry87.pre = { id, mons: [] }, held = [];
    const lt0 = E.later;
    E.later = function (fn, ms) { held.push([fn, ms]); };   // 第一回合先收著
    let out;
    try { out = sb0.apply(this, arguments); }
    finally { E.later = lt0; if (Entry87.pre === P) Entry87.pre = null; }
    const b = r.battle;
    const go = !!(b && b.id === id && E.run === r && !r.over && (boss ? b.boss : b.el86));
    if (!go) { Entry87.flushPre(P, held); return out; }
    Entry87.begin({ kind: boss ? 'boss' : 'elite', r, b, id, held, mons: P.mons, name: boss ? (b.d && b.d.name) || b.name : b.name });
    return out;
  };

  // 遇敵：異種
  // v109：抽到的妖物本身沒有異種時，v86 會在裡面換成這一層有異種的那一種，所以進去之前不能用原本的 id 判斷
  //       （以前這種情況就不放警告，剛到新的一層、只有部分妖物有異種時特別常見）。改成出來以後照實際遇到的那一隻判斷；
  //       那時候如果對話還開著（同行對話、提示小劇情），等對話說完再放，免得警告被蓋在對話底下
  const enc0 = E.encounter;
  E.encounter = function (spec, opts, loot) {
    const r = E.run, o = opts || {};
    const want = !!o.el86 && Entry87.live(r) && !Entry87.pre;
    if (!want) return enc0.apply(this, arguments);
    const P = Entry87.pre = { id: Entry87.idOf(spec), any: true, mons: [] };
    let out;
    try { out = enc0.apply(this, arguments); }
    finally { if (Entry87.pre === P) Entry87.pre = null; }
    const en = r.encounter, id = en && en.spec && en.spec.id;
    const ok = () => !!(en && id && en.opts && en.opts.el86 && E.run === r && r.encounter === en && !r.over
      && (typeof Elite86 === 'undefined' || !Elite86.has || Elite86.has(id)));
    if (!ok()) { Entry87.flushPre(P, []); return out; }
    const go = () => Entry87.begin({ kind: 'elite', r, b: null, enc: en, id, held: [], mons: P.mons, name: E.foeName(id, en.opts) });
    if (typeof UI !== 'undefined' && UI.dlg) {
      const t0 = Entry87.now();
      const wait = () => {
        if (!ok()) return Entry87.flushPre(P, []);
        if (UI.dlg && Entry87.now() - t0 < 60000) return setTimeout(wait, 150);
        if (Entry87.cur || !Entry87.live(r)) return Entry87.flushPre(P, []);
        go();
      };
      setTimeout(wait, 150);
      return out;
    }
    go();
    return out;
  };

  // 遇敵、頭目戰的提示音：警告自己有鼓，這時候不響
  if (typeof Synth !== 'undefined' && Synth.sfx) {
    const sx0 = Synth.sfx;
    Synth.sfx = function (name) {
      if ((name === 'boss' || name === 'encounter') && (Entry87.pre || Entry87.cur)) return;
      return sx0.apply(this, arguments);
    };
  }

  // 頭目曲：現身那一下才開始，之前照舊放祕境的曲子
  if (typeof BGM !== 'undefined' && BGM.scene) {
    const sc0 = BGM.scene;
    BGM.scene = function () {
      const s = sc0.apply(this, arguments);
      const C = Entry87.cur;
      if (!C || C.music || !C.boss || !(s === 'boss' || s === 'finalboss' || /^b_/.test(String(s)))) return s;
      const r = E.run;
      if (!r) return s;
      const a = (typeof BGM_AREA_ALIAS !== 'undefined' && BGM_AREA_ALIAS[r.areaId]) || r.areaId;
      return typeof BGM_TRACKS !== 'undefined' && BGM_TRACKS[a] ? a : s;
    };
  }

  // 畫面：等其他模組都包好了再包（load 後 300ms，在 v79finish 外面）
  const install = () => {
    if (E.draw._e87) return;
    const d0 = E.draw;
    E.draw = function (g) {
      const C = Entry87.cur, r = E.run;
      if (!C || !g || !r || r !== C.r) return d0.apply(this, arguments);
      C.e = (Entry87.now() - C.t0) / 1000 * C.rate; C.te = C.e - C.e0;
      const B = C.B = Entry87.geo(C);
      let S;
      try { S = C.te >= C.T.dur ? { show: true } : C.te >= 0 && C.T.move ? (C.T.move(C, C.te, B) || { show: true }) : { show: false }; }
      catch (er) { S = { show: true }; }
      C.S = S;
      const swap = !!(C.fake && !C.shown && r.battle === C.b);
      const rb = r.battle, re = r.encounter, da0 = E.drawAdds, es0 = E.enemySprite;
      const L57 = C.boss && typeof BOSS57 !== 'undefined' ? BOSS57._c[C.id] : null, ns0 = L57 ? L57.noShadow : undefined;
      const fxs = typeof BOSS57 !== 'undefined' && BOSS57.fx ? BOSS57.fx : null, fx0 = fxs && fxs[C.id];
      const own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
      const tag = new Map();
      if (swap) { r.battle = null; r.encounter = C.fake; }
      if (L57 && !C.shown) L57.noShadow = true;
      if (!C.boss && !C.hitDone) E.drawAdds = function () { };   // 同夥等現身那一下才出來
      Entry87.es0 = es0;
      E.enemySprite = function (id, size) { const c = es0.apply(this, arguments); if (c) tag.set(c, { id, size }); return c; };
      if (fx0 && !C.shown) fxs[C.id] = function (g2) {
        const S2 = C.S || {};
        if (!S2.show) return;
        g2.save();
        try { if (S2.clip) { g2.beginPath(); S2.clip(g2, C.B); g2.clip(); } g2.globalAlpha *= S2.a == null ? 1 : S2.a; g2.translate(S2.dx || 0, S2.dy || 0); return fx0.apply(this, arguments); }
        finally { g2.restore(); }
      };
      g.drawImage = function (img) {
        if (!Entry87.raw && arguments.length >= 9) {
          const tg = tag.get(img);
          if (tg && tg.id === C.id && Math.abs((tg.size || 0) - C.size) < 0.6) return Entry87.paint(g, di0, arguments, C, tg);
        }
        return di0.apply(this, arguments);
      };
      let out;
      try { out = d0.apply(this, arguments); }
      finally {
        if (swap) { r.battle = rb; r.encounter = re; }
        if (L57) L57.noShadow = ns0;
        E.drawAdds = da0; E.enemySprite = es0;
        if (fx0) fxs[C.id] = fx0;
        if (own) g.drawImage = di0; else delete g.drawImage;
      }
      try { Entry87.over(g, C); } catch (er) { }
      return out;
    };
    Object.keys(d0).forEach((k) => { if (!(k in E.draw)) E.draw[k] = d0[k]; });
    E.draw._e87 = true;
    // 頭目前面的特效、粒子（在招式特效那一層，跟著畫面一起震）
    const f0 = E.drawFx;
    E.drawFx = function (g) {
      const out = f0 ? f0.apply(this, arguments) : undefined;
      const C = Entry87.cur, r = E.run;
      if (g && r && (C ? r === C.r : Entry87.parts.length)) {
        Entry87.raw = true;
        try { if (C && C.T.front && C.te > -0.6) { try { C.T.front(g, C, C.te, C.B || Entry87.geo(C)); } catch (er) { } } Entry87.drawParts(g, false); }
        finally { Entry87.raw = false; }
      }
      return out;
    };
    // 粒子往前走、頭目的腳本產生粒子
    const u0 = E.update;
    E.update = function (dt) {
      const out = u0.apply(this, arguments);
      try {
        const C = Entry87.cur, r = E.run, d = Math.min(0.05, dt || 0) * (C ? C.rate : Entry87.rate());
        if (!r) Entry87.parts.length = 0;
        else {
          if (C && r === C.r && C.T.tick) { C.e = (Entry87.now() - C.t0) / 1000 * C.rate; C.te = C.e - C.e0; if (C.te > -0.6) C.T.tick(C, C.te, d, C.B || Entry87.geo(C)); }
          Entry87.stepParts(d);
        }
      } catch (er) { }
      return out;
    };
  };
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(install, 300));
})();
