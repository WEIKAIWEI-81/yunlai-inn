// ============================================================
//  v110：祕境裡偶爾遇到「奇袋商」，花 1000 文抽一個袋子
//  ・每次在祕境裡「留在此地探索」有 2% 遇到他（`QD110.P`）；城鎮、頭目地盤、這一步剛好是特別地點時不會遇到
//  ・三種袋子各一個：看起來厲害的袋子＝隨機兵器、看起來堅實的袋子＝隨機防具、看起來穩重的袋子＝隨機飾品
//    三種的品級機率一樣：凡品 60%、良品 30%、珍品 7%、稀世 2.5%、傳說 0.5%（`QD110.TIER`）
//    專屬兵器、專屬道具（sig）、異種裝備（v105 的 e105）、比武專用的不會抽到（`Bag110.pool`）
//  ・一次相遇每種袋子只能抽一次，抽完可以接著抽別種；錢不夠不能抽，扣錢不會扣到負數
//  ・抽了之後跳出奇袋動畫：袋子晃動→慢慢打開→品級顏色的光→道具圖示跳出來；點畫面可以跳過、再點一下關掉
//  ・道具用遊戲原本的 Gear.give／Armor.give 給（存檔、圖示、說明照舊），也記進這一趟的收穫 r.gain
//  ・無頭模擬（Explore.headless）不跳動畫：照樣會遇到，錢有 5000 文以上就抽一個穩重的袋子（`QD110.HL_MIN`），不然直接離開
//  （包 Explore.explore；樣式在 css/v110.css）
// ============================================================
const QD110 = {
  P: 0.02,          // 每次探索遇到的機會
  PRICE: 1000,      // 一個袋子的價錢
  HL_MIN: 5000,     // 無頭模擬：身上至少有這麼多錢才抽
  HL_KIND: 'acc',   // 無頭模擬抽哪一種
  TIER: [[1, 60], [2, 30], [3, 7], [4, 2.5], [5, 0.5]],
  KINDS: ['wpn', 'arm', 'acc'],
  BAG: {
    wpn: { name: '看起來厲害的袋子', feel: '摸起來有刀劍的形狀', what: '兵器' },
    arm: { name: '看起來堅實的袋子', feel: '沉甸甸的，像是護甲', what: '防具' },
    acc: { name: '看起來穩重的袋子', feel: '很輕，裡面的東西小小的', what: '飾品' },
  },
  // 品級的光（凡品白、良品綠、珍品藍、稀世紫、傳說金；顏色跟 tiers.js 的 TIERS 同一個色系，調亮給發光用）
  GLOW: { 1: '#f4f0e6', 2: '#62d870', 3: '#4fa0ff', 4: '#c070ff', 5: '#ffc640' },
  // 抽到之後奇袋商說的話（照品級）
  SAY: {
    1: ['「嗯……袋子說它盡力了。」', '「別看它樸素，用得順手最要緊。」'],
    2: ['「不錯不錯，這袋子跟你有緣。」', '「這個好，拿去不吃虧。」'],
    3: ['「喔？這袋子平常不太理人的。」', '「好東西！我都有點捨不得了。」'],
    4: ['「哎呀，這袋子我背了三年，原來是在等你。」'],
    5: ['「……等等，我是不是賣得太便宜了？」'],
  },
};

const Bag110 = {
  // 這種袋子、這個品級能抽到的東西（id 清單）
  table(kind) { return kind === 'wpn' ? WEAPONS : kind === 'arm' ? ARMORS : TRINKETS; },
  ok(d) { return !!d && !d.unique && !d.only && !d.sig && !d.e105 && !d.arenaOnly; },
  pool(kind, tier) {
    const T = Bag110.table(kind);
    return Object.keys(T).filter(k => T[k].tier === tier && Bag110.ok(T[k]));
  },
  rollTier() { return U.weighted(QD110.TIER); },
  // 抽一件：回傳 { kind, id, tier }。那一階剛好沒有東西時往下找、再往上找
  roll(kind) {
    const t0 = Bag110.rollTier();
    for (const t of [t0, t0 - 1, t0 - 2, t0 - 3, t0 - 4, t0 + 1, t0 + 2, t0 + 3, t0 + 4]) {
      if (t < 1 || t > 5) continue;
      const L = Bag110.pool(kind, t);
      if (L.length) return { kind, id: L[Math.floor(Math.random() * L.length)], tier: t };
    }
    return null;
  },
  // 給道具（照遊戲原本的給法），記進這一趟的收穫
  give(p) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (p.kind === 'wpn') { Gear.give('weapon', p.id, true); if (r && r.gain) { r.gain.gear = r.gain.gear || []; r.gain.gear.push(p.id); } }
    else if (p.kind === 'arm') { Armor.give(p.id, true); if (r && r.gain) { r.gain.armors = r.gain.armors || []; r.gain.armors.push(p.id); } }
    else { Gear.give('trinket', p.id, true); if (r && r.gain) { r.gain.trinkets = r.gain.trinkets || []; r.gain.trinkets.push(p.id); } }
  },
  item(p) { return Bag110.table(p.kind)[p.id]; },
  iconKey(p) { return (p.kind === 'wpn' ? 'w:' : p.kind === 'arm' ? 'a:' : 't:') + p.id; },
  // 付錢、抽、給。錢不夠回傳 null
  buy(kind) {
    if (!QD110.BAG[kind] || !(G.money >= QD110.PRICE)) return null;
    const p = Bag110.roll(kind); if (!p) return null;
    const d = Math.max(-G.money, -QD110.PRICE); G.money += d;
    Bag110.give(p);
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) try { Journal.add('◈', `向奇袋商買了${QD110.BAG[kind].name}（${QD110.PRICE} 文）`); } catch (e) { }
    return p;
  },

  // ---------- 相遇 ----------
  // 這一步能不能遇到（不擲骰）
  can(r) {
    if (!r || r.battle || r.encounter || r.over || r.arena || !r.area || r.area.town) return false;
    const f = Explore.floorDef(); if (!f || !f.enemies || !f.enemies.length || f.lair39) return false;
    if (f.special && f.special[r.nodes + 1]) return false;   // 這一步是特別地點：讓給劇情
    return Explore.staLeft(r) > Explore.exploreCost(f) && Explore.timeLeft() > 0;
  },
  // 這一步照常花時間體力、搜刮，然後遇到奇袋商
  meet(r) {
    const f = Explore.floorDef();
    Explore.spend(Explore.exploreCost(f), r);
    r.nodes++;
    Explore.tick();
    Explore.scavenge(f, 0.55 * Explore.yieldNow());
    r.searched++;
    r.qd110 = { used: {}, n: 0 };
    r.qd110n = (r.qd110n || 0) + 1;
    Explore.log('一個背著一大串布袋的矮胖男人從石頭後面探出頭來。', 'mark');
    if (Explore.headless || typeof document === 'undefined') return Bag110.headless(r);
    return Explore.event(Bag110.def, 'qd110', Explore.ctx());
  },
  headless(r) {
    const k = QD110.HL_KIND;
    if (G.money >= QD110.HL_MIN) {
      const p = Bag110.buy(k);
      if (p) { r.qd110.used[k] = p; r.qd110.n++; Explore.log(`你們向奇袋商買了${QD110.BAG[k].name}，得到「${Bag110.item(p).name}」（${Tier.name(p.tier)}）。`, 'result'); }
    } else Explore.log('奇袋商看你們沒什麼興趣，背起袋子走了。', 'dim');
    Explore.render();
  },
  def: {
    make() {
      const r = Explore.run, st = (r && r.qd110) || { used: {}, n: 0 };
      const first = !st.n;
      const text = first
        ? '他身上掛的袋子叮叮噹噹響個不停。「別緊張，我是做生意的。三個袋子，一個一千文。裡面裝什麼？老實說我也不知道，袋子會自己挑主人。」'
        : '奇袋商把剩下的袋子在你面前晃了晃。「還要再挑一個嗎？」';
      const choices = QD110.KINDS.filter(k => !st.used[k]).map(k => ({
        text: `${QD110.BAG[k].name}<small>${QD110.PRICE} 文・${QD110.BAG[k].feel}</small>`,
        req: () => G.money >= QD110.PRICE, reqText: '銀兩不夠',
        fn: () => Bag110.choose(k),
      }));
      choices.push({ text: first ? '不用了' : '這樣就好', fn: () => '奇袋商聳聳肩，把袋子甩回背上。「有緣再見。」一轉眼就不見了。' });
      return { title: '奇袋商', text, choices };
    },
  },
  choose(kind) {
    const r = Explore.run;
    const p = Bag110.buy(kind);
    if (!p) return '奇袋商搖搖頭。「錢不夠的話，袋子是不會開的。」';
    if (r && r.qd110) { r.qd110.used[kind] = p; r.qd110.n++; if (QD110.KINDS.some(k => !r.qd110.used[k])) r.restAgain = true; }
    const d = Bag110.item(p), say = QD110.SAY[p.tier] || QD110.SAY[1];
    try { Anim110.play(p); } catch (e) { }
    return `袋口一鬆，掉出了「${d.name}」（${Tier.name(p.tier)}${QD110.BAG[kind].what}）。奇袋商探頭看了一眼：${say[Math.floor(Math.random() * say.length)]}`;
  },
};

// ---------- 奇袋動畫 ----------
const Anim110 = {
  cur: null,
  // 袋子的配色：厲害（紅布金繩）、堅實（皮革鐵釦）、穩重（藍布玉珠）
  PAL: {
    wpn: { a: '#a8342a', A: '#6a1a14', l: '#d85a48', t: '#f0c850', m: '#ffe9a0' },
    arm: { a: '#86602f', A: '#54391a', l: '#b48650', t: '#9aa2ac', m: '#dfe4ea' },
    acc: { a: '#34557e', A: '#1e324e', l: '#5a7eac', t: '#d0ac60', m: '#7ee0a8' },
  },
  // 24×24 的像素袋子。f：0 綁緊、1 繩子鬆開、2 袋口半開、3 全開
  bagCanvas(kind, f) {
    const S = 24, c = document.createElement('canvas'); c.width = S; c.height = S;
    const g = c.getContext('2d'), P = Anim110.PAL[kind] || Anim110.PAL.acc;
    const M = {};   // 'x,y' → 顏色
    const row = (y, x0, x1, col) => { for (let x = x0; x <= x1; x++) M[x + ',' + y] = col; };
    // 袋身
    const body = [[22, 6, 17], [21, 4, 19], [20, 3, 20], [19, 3, 20], [18, 3, 20], [17, 3, 20], [16, 3, 20], [15, 3, 20], [14, 3, 20], [13, 4, 19], [12, 5, 18], [11, 6, 17]];
    for (const [y, a, b] of body) row(y, a, b, P.a);
    for (const [y, a, b] of body) { M[b + ',' + y] = P.A; M[(b - 1) + ',' + y] = P.A; if (y >= 21) row(y, a, b, P.A); }
    for (let y = 13; y <= 17; y++) M['5,' + y] = P.l;
    M['6,12'] = P.l; M['6,13'] = P.l;
    // 袋口
    const neck = f === 0 ? [[10, 8, 15], [9, 9, 14], [8, 9, 14], [7, 8, 15], [6, 7, 16], [5, 7, 9], [5, 11, 12], [5, 14, 16], [4, 7, 8], [4, 15, 16]]
      : f === 1 ? [[10, 7, 16], [9, 8, 15], [8, 8, 15], [7, 7, 16], [6, 6, 17], [5, 6, 8], [5, 15, 17], [4, 6, 7], [4, 16, 17]]
      : f === 2 ? [[10, 6, 17], [9, 6, 17], [8, 5, 18], [7, 4, 19], [6, 4, 6], [6, 17, 19]]
      : [[10, 5, 18], [9, 4, 19], [8, 3, 20], [7, 2, 5], [7, 18, 21], [6, 2, 3], [6, 20, 21]];
    for (const [y, a, b] of neck) row(y, a, b, P.a);
    for (const [y, a, b] of neck) { M[a + ',' + y] = P.l; }
    if (f >= 2) {   // 袋子裡面
      const inner = f === 2 ? [[8, 7, 16], [9, 8, 15]] : [[8, 5, 18], [9, 6, 17], [10, 8, 15]];
      for (const [y, a, b] of inner) row(y, a, b, '#1a0f08');
    }
    // 繩子
    if (f === 0) { row(9, 8, 15, P.t); M['16,10'] = P.t; M['17,11'] = P.t; M['16,11'] = P.t; }
    else if (f === 1) { row(10, 7, 16, P.t); M['17,11'] = P.t; M['18,12'] = P.t; M['18,13'] = P.t; }
    else { M['19,11'] = P.t; M['20,12'] = P.t; M['20,13'] = P.t; M['21,14'] = P.t; }
    // 袋上的記號
    if (kind === 'wpn') { for (let y = 13; y <= 19; y++) M['12,' + y] = P.m; row(15, 10, 14, P.m); M['12,20'] = P.t; }
    else if (kind === 'arm') { for (const q of ['7,14', '16,14', '7,19', '16,19', '11,16', '12,16']) M[q] = P.m; row(13, 8, 15, P.t); }
    else { M['11,15'] = P.m; M['12,15'] = P.m; M['11,16'] = P.m; M['12,16'] = P.m; M['11,14'] = P.t; M['12,17'] = P.t; M['10,15'] = P.t; M['13,16'] = P.t; }
    // 外框
    const out = {};
    for (const k in M) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (x + dx) + ',' + (y + dy); if (!M[q]) out[q] = 1; } }
    g.fillStyle = '#1c1420'; for (const k in out) { const [x, y] = k.split(',').map(Number); if (x >= 0 && y >= 0 && x < S && y < S) g.fillRect(x, y, 1, 1); }
    for (const k in M) { const [x, y] = k.split(',').map(Number); g.fillStyle = M[k]; g.fillRect(x, y, 1, 1); }
    return c;
  },
  // 時間表（毫秒）：晃動 → 開袋（三格）→ 光 → 道具跳出來
  T: { shake: 0, open1: 1300, open2: 1750, open3: 2200, glow: 2450, item: 2950, done: 3600 },
  snd(n, d) { try { if (typeof Sfx !== 'undefined' && Sfx.play) Sfx.play(n, d); } catch (e) { } },
  play(p) {
    if (typeof document === 'undefined' || (typeof Explore !== 'undefined' && Explore.headless)) return;
    Anim110.close();
    const d = Bag110.item(p), col = QD110.GLOW[p.tier] || QD110.GLOW[1];
    const el = document.createElement('div');
    el.id = 'qd110';
    el.className = 'qd110 k-' + p.kind + ' t' + p.tier;
    el.style.setProperty('--gc', col);
    let icon = '';
    try { icon = `<img class="qd-ic" src="${ItemIcon.url(Bag110.iconKey(p), 4)}" alt="">`; } catch (e) { }
    el.innerHTML = `<div class="qd-stage">
        <div class="qd-rays"></div><div class="qd-glow"></div><div class="qd-beam"></div>
        <div class="qd-item">${icon}</div>
        <div class="qd-bag"></div>
        <div class="qd-spark"></div>
      </div>
      <div class="qd-cap"><span class="tier t${p.tier}">${Tier.name(p.tier)}</span><b>${U.esc ? U.esc(d.name) : d.name}</b><small>${QD110.BAG[p.kind].what}</small></div>
      <div class="qd-tip">點一下畫面跳過</div>`;
    document.body.appendChild(el);
    const frames = [0, 1, 2, 3].map(f => Anim110.bagCanvas(p.kind, f));
    const bag = el.querySelector('.qd-bag');
    const setF = (f) => { bag.innerHTML = ''; frames[f].className = 'qd-bagc'; bag.appendChild(frames[f]); };
    setF(0);
    const C = { el, p, timers: [], stage: 'run' };
    Anim110.cur = C;
    const at = (ms, fn) => C.timers.push(setTimeout(() => { if (Anim110.cur === C) fn(); }, ms));
    el.classList.add('s-shake'); Anim110.snd('drumroll');
    at(Anim110.T.open1, () => { el.classList.remove('s-shake'); el.classList.add('s-open'); setF(1); Anim110.snd('swing_charm'); });
    at(Anim110.T.open2, () => setF(2));
    at(Anim110.T.open3, () => setF(3));
    at(Anim110.T.glow, () => { el.classList.add('s-glow'); Anim110.snd('reveal'); });
    at(Anim110.T.item, () => { el.classList.add('s-item'); Anim110.snd(p.tier >= 5 ? 'levelup' : p.tier >= 3 ? 'fanfare' : 'score_ok'); });
    at(Anim110.T.done, () => Anim110.finish(C));
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (C.stage === 'run') { Anim110.skip(C, setF); return; }
      Anim110.close();
    });
    el.addEventListener('touchmove', (ev) => ev.preventDefault(), { passive: false });
  },
  // 點畫面：直接跳到打開、道具出來的樣子
  skip(C, setF) {
    C.timers.forEach(clearTimeout); C.timers = [];
    setF(3);
    C.el.classList.remove('s-shake');
    C.el.classList.add('s-open', 's-glow', 's-item', 'fast');
    Anim110.snd('reveal');
    Anim110.finish(C);
  },
  finish(C) {
    if (Anim110.cur !== C) return;
    C.stage = 'done';
    C.el.classList.add('s-done');
    const tip = C.el.querySelector('.qd-tip'); if (tip) tip.textContent = '點一下關閉';
  },
  close() {
    const C = Anim110.cur; Anim110.cur = null;
    if (!C) return;
    C.timers.forEach(clearTimeout);
    if (C.el && C.el.parentNode) C.el.parentNode.removeChild(C.el);
  },
};

(function () {
  if (typeof Explore === 'undefined' || !Explore.explore) return;
  const ex0 = Explore.explore;
  Explore.explore = function () {
    const r = Explore.run;
    let hit = false;
    try { hit = Bag110.can(r) && Math.random() < QD110.P; } catch (e) { hit = false; }
    if (!hit) return ex0.apply(this, arguments);
    return Bag110.meet(r);
  };
})();
