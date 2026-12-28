// 用途：表演職位、表演系夥伴與表演台
// ============================================================
//  v21：表演型夥伴
//  ・新的經營能力「才藝」、新的職位「表演」（客棧第四級起，可以選一樓或二樓）。最多排幾個人看表演台的等級（v222，SHOW.crew）
//    v160：一座表演台 2 級起才站得下兩個人；兩個人同一層同台時效果不相加，
//    改成雙人的招牌（inn-06 的 Duo160）；站不下的人換到另一層（Stage.fix）
//  ・表演中：同一層樓的客人等菜更有耐心（不容易拍桌走人），一樓的表演也讓排隊的人沉得住氣；
//    表演系技能另有滿意度、小費加成；蓋了「戲台」的話，表演效果再 +25%
//  ・二周目的海若改成表演系（她原本的範圍術法、全隊減傷，和別人重複最多）
//  ・v22：一周目的說書人柳如煙也改成表演系（原本的櫃檯口才和莫回重複）；莫回改回原本的櫃檯幻術師
//  ・三周目新傳說表演夥伴「顧曲」（九霄樂師）：打倒瑤闕深層的九霄鸞鳥後上門；戰鬥時會奏「破陣樂」替全隊加力
//  （載入順序：… → bellkeeper → martial → stage → achieve → ui → main）
// ============================================================

const SHOW = {
  lv: 4,                      // 第幾級起可以表演
  // v222（作者 2026-12-28「可以放兩樓就可以擺兩位，往上升到最高級可以擺四位」）：表演台 1～4 級最多排 2、2、3、4 個人（2 級起一座台子站得下兩個人，見 Stage.cap）。
  //   還沒買台子的只鋪紅毯，四級客棧 1 個人、五級起 2 個人（原本就這樣）
  crew: [0, 2, 2, 3, 4],
  max: (lv) => { if (lv < SHOW.lv) return 0; const n = typeof G !== 'undefined' && G ? DecorLv.of('stage') : 0; return n ? SHOW.crew[n] : lv >= 5 ? 2 : 1; },
  artK: 0.25,                 // 才藝 100 ＝ 耐心 +25%
  cap: 0.5,                   // 一層樓最多 +50%
  stageBonus: 1.25,           // 有蓋戲台（v159 起看表演台的等級，DecorLv.perf()）
  pos1: [{ x: 146, y: 144 }, { x: 160, y: 144 }],
  pos2: [{ x: 1044, y: 128 }, { x: 1058, y: 128 }],
};
ATTRS.art = '才藝';
JOBS.perform = { name: '表演', attr: 'art', stamina: 20, desc: '在表演台上唱曲、變戲法：同一層樓的客人等菜更有耐心，不容易拍桌走人（客棧第四級起・表演系夥伴）' };
JOB_ORDER.splice(JOB_ORDER.indexOf('farm'), 0, 'perform');
SCHOOL_NAME.show = '表演派';

// 才藝：表演系的人特別高，其他人照口才估一個
const ART_BASE = { haire: 84, mohui: 60, ruyan: 82, tiangu: 38, jiu: 56, yaoguang: 58, sunpo: 40, mo: 34, lubu: 30, guqu: 98, zhongwan: 52 };
const Stage = {
  // v192：加入時的才藝跟其他四項一樣，最多到個人最大值的六成（原本紅綃、陸小七一加入就是滿的）
  artOf(id) {
    const d = COMPANIONS[id]; if (!d) return 20;
    const n = ART_BASE[id] != null ? ART_BASE[id] : Math.round((d.attr.charm || 20) * 0.4 + 8), m = Caps.table(id).art;
    return id !== 'player' && Number.isFinite(m) ? Math.min(n, Math.round(m / 10 * REALM.join)) : n;
  },
  ensure() {
    if (typeof G === 'undefined' || !G || !G.companions) return;
    for (const id in G.companions) { const c = G.companions[id]; if (c && c.attr && c.attr.art == null) c.attr.art = Stage.artOf(id); }
  },
  can(id) { return typeof Skills !== 'undefined' && Skills.school(id) === 'show'; },
  // v159：表演台畫在哪幾層。有人表演就在表演的那一層（兩層都有人就各一座，等級一樣）；沒人表演就在選好的那一層
  floors() {
    if (!DecorLv.of('stage')) return [];
    if (G.stageFloor === 3 && State.has2F()) return [1, 2];   // v166：裝潢頁選了「兩層都擺」
    const fs = [1, 2].filter((f) => Stage.anyOn(f));
    return fs.length ? fs : [G.stageFloor === 2 && State.has2F() ? 2 : 1];
  },
  // Sim.draw 用：這一層要畫的表演台（排序的 y 放在表演的人前面一點，人站在台上會畫在台子上面）
  items(g, v2) {
    if (!(G.innLevel >= SHOW.lv)) return [];
    const n = DecorLv.of('stage'), fs = Stage.floors();
    if (v2) return fs.includes(2) ? [{ y: 117, draw: () => drawShowStage(g, SCENE.F2 + 27, 118, n) }] : [];
    return fs.includes(1) ? [{ y: 133, draw: () => drawShowStage(g, 129, 134, n) }] : [];
  },
  // 裝潢頁：表演台放一樓、二樓，或兩層都擺（v166，作者 2026-12-20「表演台只能升級，無法新增」）。兩層的台子等級一樣，不用另外花錢
  floorPick() {
    const fs = Stage.floors(), two = fs.length > 1;
    const opt = [[1, '一樓'], [2, '二樓'], [3, '兩層都擺']];
    return `<div class="floor-pick dec159-fl"><small>放在</small>${opt.map(([f, t]) => `<button class="btn xs ${(f === 3 ? two : !two && fs[0] === f) ? 'on' : ''}" data-act="stageFloor" data-f="${f}">${t}</button>`).join('')}</div>`;
  },
  on() { return typeof G !== 'undefined' && G && G.innLevel >= SHOW.lv; },
  // ---------- v160（作者 2026-12-20）：一座表演台站幾個人：台子 2 級起兩個人，其他（1 級、沒買台子只鋪紅毯）一個人 ----------
  cap() { return typeof G !== 'undefined' && G && DecorLv.of('stage') >= 2 ? 2 : 1; },
  flOf(id) { const c = G.companions[id]; return c && c.floor === 2 && State.has2F() ? 2 : 1; },
  perfs() { return State.joined().filter((id) => State.available(id) && G.companions[id].job === 'perform' && Stage.can(id)); },
  // 這一層是不是兩個人同台
  duoOn(fl) { return Stage.perfs().filter((id) => Stage.flOf(id) === fl).length >= 2; },
  // 一層站不下的人：換到另一層，另一層也滿了就去休息。keep＝剛排好的那個人，留在原地，換別人。回傳被換的人
  fix(keep) {
    const cap = Stage.cap(), ids = Stage.perfs(), n = { 1: 0, 2: 0 }, moved = [];
    for (const id of keep && ids.includes(keep) ? [keep, ...ids.filter((x) => x !== keep)] : ids) {
      let f = Stage.flOf(id);
      if (n[f] >= cap) {
        const o = f === 1 ? 2 : 1;
        if ((o === 1 || State.has2F()) && n[o] < cap) { G.companions[id].floor = o; f = o; }
        else { G.companions[id].job = 'rest'; moved.push({ id, rest: true }); continue; }
        moved.push({ id, f });
      }
      n[f]++;
    }
    return moved;
  },
  fixNote(keep) {
    for (const m of Stage.fix(keep)) UI.toast(m.rest ? `表演台站不下了，${State.name(m.id)}先去休息` : `表演台一次只站得下${Stage.cap() >= 2 ? '兩' : '一'}個人，${State.name(m.id)}換到${m.f === 2 ? '二' : '一'}樓表演`);
  },
  anyOn(floor) {
    if (!Stage.on()) return false;
    return State.joined().some(id => State.available(id) && G.companions[id].job === 'perform' && ((G.companions[id].floor === 2 && State.has2F()) ? 2 : 1) === floor);
  },
  // 表演系技能的加成
  showOf(id) {
    const o = { calm: 0, sat: 0, tip: 0 };
    if (typeof Skills === 'undefined') return o;
    for (const s of Skills.learned(id)) if (s.show) for (const k in o) o[k] += s.show[k] || 0;
    return o;
  },
  // 一位表演者的效果
  power(id, fat) {
    const a = State.effAttr(id, 'perform').art || 0, sh = Stage.showOf(id);
    const mul = DecorLv.perf() * (fat == null ? 1 : fat);
    return { calm: (a / 100 * SHOW.artK + sh.calm) * mul, sat: sh.sat * mul, tip: sh.tip * mul };
  },
  // 夥計頁的提示
  hint() {
    if (!Stage.on()) return '';
    const ps = State.joined().filter(id => Stage.can(id));
    if (!ps.length) return '';
    const on = ps.filter(id => G.companions[id].job === 'perform');
    if (!on.length) return `<p class="hint">🎭 ${ps.map(id => State.name(id)).join('、')}可以排到「表演」，客人等菜會更有耐心。</p>`;
    // v160：同一層兩個人一起表演時不相加，取比較好的那一位（另有雙人的招牌，inn-06 的 Duo160）
    const f = (fl) => { let c = 0; for (const id of on) if (Stage.flOf(id) === fl) c = Stage.duoOn(fl) ? Math.max(c, Stage.power(id, State.fatigue(id)).calm) : c + Stage.power(id, State.fatigue(id)).calm; return Math.round(Math.min(SHOW.cap, c) * 100); };
    return `<p class="hint">🎭 表演中：一樓客人耐心 +${f(1)}%${State.has2F() ? `・二樓 +${f(2)}%` : ''}${DecorLv.of('stage') ? '（表演台加成）' : ''}。</p>`;
  },
};

// ---------- 職位：名額與資格 ----------
(function () {
  const jm0 = Layers.below('State.jobMax', 'stage', State);
  Layers.add('State.jobMax', 'stage', function (job) { if (job === 'perform') return SHOW.max(G.innLevel); return jm0.apply(this, arguments); }, State);
  const sj0 = Layers.below('State.setJob', 'stage', State);
  Layers.add('State.setJob', 'stage', function (id, job) {
    if (job === 'perform' && !Stage.can(id)) return false;
    const out = sj0.apply(this, arguments);
    if (job === 'perform' && out !== false && typeof document !== 'undefined') Stage.fixNote(id);   // v160：一座台站不下就換層
    return out;
  }, State);
  const ac0 = Layers.below('State.addCompanion', 'stage', State);
  if (ac0) Layers.add('State.addCompanion', 'stage', function (g, id) { const out = ac0.apply(this, arguments); const c = g && g.companions && g.companions[id]; if (c && c.attr && c.attr.art == null) c.attr.art = Stage.artOf(id); return out; }, State);
  // 技能等級：表演加成跟著變強
  if (typeof Soul !== 'undefined') {
    const sc0 = Layers.below('Soul.scale', 'stage', Soul);
    Layers.add('Soul.scale', 'stage', function (s, L) {
      const o = sc0.apply(this, arguments);
      const f = L - 1;
      if (s.show) { o.show = {}; for (const k in s.show) o.show[k] = s.show[k] * (1 + SOUL.pas * f); }
      if (s.type === 'buff' && s.amt) o.amt = s.amt * (1 + 0.1 * f);
      return o;
    }, Soul);
    const gt0 = Layers.below('Soul.gainText', 'stage', Soul);
    Layers.add('Soul.gainText', 'stage', function (s, L) { if (s.type === 'buff') return `加力 +${Math.round(10 * (L - 1))}%`; return gt0.apply(this, arguments); }, Soul);
  }
})();

// ---------- 營業：表演者站上表演台 ----------
(function () {
  if (typeof Sim === 'undefined') return;
  const in0 = Layers.below('Sim.init', 'stage', Sim);
  Layers.add('Sim.init', 'stage', function () {
    Stage.ensure();
    const out = in0.apply(this, arguments);
    this.calm1 = this.calm2 = 0; this.perfSat1 = this.perfSat2 = 0; this.perfTip1 = this.perfTip2 = 0;
    this.stats.calmSaved = 0; this.stats.showSeen = 0;
    this.perfs = [];
    if (!Stage.on()) return out;
    Stage.fix();   // v160：一座台站不下的人先換到另一層（台子 2 級起一層站兩個人）
    const max = SHOW.max(G.innLevel), byFl = { 1: [], 2: [] };
    for (const id of Stage.perfs()) { if (byFl[1].length + byFl[2].length >= max) break; byFl[Stage.flOf(id)].push(id); }
    for (const fl of [1, 2]) {
      const ids = byFl[fl], P = fl === 2 ? SHOW.pos2 : SHOW.pos1, duo = ids.length >= 2;
      const ph = Math.random() * 10;
      ids.forEach((id, i) => {
        // v160：一個人站台子正中央，兩個人一左一右；兩個人一起謝幕（phase0 一樣）
        const home = duo ? P[i % 2] : { x: Math.round((P[0].x + P[1].x) / 2), y: P[0].y };
        const fat = State.fatigue(id), pw = Stage.power(id, fat);
        const w = { kind: 'worker', id, name: State.name(id), job: 'perform', attr: State.effAttr(id, 'perform'), look: LOOKS[id], fat, path: [], task: null, bubble: 'note', bubbleT: 3, carry: [], phase: Math.random() * 10, home: { ...home }, x: home.x, y: home.y, speed: 14, floor: fl, perf: pw, done: 0 };
        if (fl === 2) w.floor = 3;   // 不要被當成二樓的跑堂（只在畫面上用 x 判斷樓層）
        if (duo) { w.duo = ids[1 - i]; w.duoL = i === 0; w.phase0 = ph; }
        this.workers.push(w); this.perfs.push(w);
        // v160：兩個人同台不相加，各項取比較好的那一位（雙人的招牌在 inn-01 的 v25party 加上）
        const k = fl === 2 ? 2 : 1, M = duo ? Math.max : (a, b) => a + b;
        this['calm' + k] = M(this['calm' + k], pw.calm); this['perfSat' + k] = M(this['perfSat' + k], pw.sat); this['perfTip' + k] = M(this['perfTip' + k], pw.tip);
      });
    }
    this.calm1 = Math.min(SHOW.cap, this.calm1); this.calm2 = Math.min(SHOW.cap, this.calm2);
    if (this.perfs.length) this.log(`🎭 ${this.perfs.map(w => w.name).join('、')}登上表演台，客人等菜的時候有好戲看了。`, 'sys');
    return out;
  }, Sim);
  const st0 = Layers.below('Sim.step', 'stage', Sim);
  Layers.add('Sim.step', 'stage', function (dt) {
    const out = st0.apply(this, arguments);
    if (this.perfs && this.perfs.length) { Duo160.tick(this); Show162.tick(this, dt); }   // v162：台下的客人偶爾說一句看表演的話（inn-06 的 v162guest）
    if (this.perfs) for (const w of this.perfs) {
      if (w.bubbleT <= 0 && Math.random() < dt * 0.25) { w.bubble = 'note'; w.bubbleT = 2.5; }
      w.moving = false;   // v161：不再照遊戲分鐘把 phase 往上加（動作、道具會快將近二十倍，看起來在抖）；畫的時候用現實的秒數（Show157.clock）
      if (this.speechOn && Math.random() < dt * 0.1) { if (w.duo) Duo160.say(this, w); else Work147.say(this, w, 'show'); }   // v157：偶爾對客人說一句（各人的說法在 inn-06 的 v157show）；v160：兩個人同台就一搭一唱（Duo160）
    }
    return out;
  }, Sim);
  const pl0 = Layers.below('Sim.payAndLeave', 'stage', Sim);
  Layers.add('Sim.payAndLeave', 'stage', function (p) {
    const out = pl0.apply(this, arguments);
    let seen = false;
    if (this.perfs) for (const w of this.perfs) if ((w.x >= SCENE.F2) === !!p.upstairs) { w.done = (w.done || 0) + 1; seen = true; }   // 表演者的經營經驗
    if (seen) this.stats.showSeen = (this.stats.showSeen || 0) + 1;   // 看過表演的客人（成就「繞樑三日」）
    return out;
  }, Sim);
})();

// ---------- 畫面：表演台 ----------
// v159：表演台分三級（DecorLv.of('stage')）。1 級木台紅布；2 級加台階、雕花和燈籠；3 級再搭綵樓，台上鋪紅毯
function drawShowStage(g, x0, y0, n) {
  n = n || 1;
  const F = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  F('rgba(20,8,4,0.22)', x0 - 1, y0 + 16, 50, 2);   // 台底影子
  if (n >= 3) {   // 綵樓：朱紅木柱、飛簷翹角橫楣、中央金紋小匾、雙拱彩綢
    // 兩根朱漆圓柱與柱礎
    F('#4a120e', x0 - 2, y0 - 19, 3, 34); F('#4a120e', x0 + 47, y0 - 19, 3, 34);
    F('#8e221a', x0 - 2, y0 - 19, 2, 33); F('#8e221a', x0 + 47, y0 - 19, 2, 33);
    F('#c44634', x0 - 2, y0 - 18, 1, 31); F('#c44634', x0 + 47, y0 - 18, 1, 31);
    F('#3a2418', x0 - 3, y0 + 13, 5, 3); F('#3a2418', x0 + 46, y0 + 13, 5, 3);
    y0 += 5;   // v201：屋頂降低，後面那排桌子的客人才不會整個頭被屋頂蓋住（畫完屋頂再加回來）
    // 飛簷翹角黛瓦頂
    F('#2a202c', x0 - 6, y0 - 29, 60, 2); F('#46384a', x0 - 5, y0 - 29, 58, 1);
    F('#2a202c', x0 - 8, y0 - 30, 3, 1); F('#2a202c', x0 + 53, y0 - 30, 3, 1);   // 兩端翹角
    F('#e0b048', x0 - 8, y0 - 31, 2, 1); F('#e0b048', x0 + 54, y0 - 31, 2, 1);   // 翹角金尖
    F('#e0b048', x0 - 4, y0 - 28, 56, 1);
    // 橫楣＋中央小匾
    F('#5c1610', x0 - 4, y0 - 27, 56, 4); F('#8c2218', x0 - 3, y0 - 26, 54, 2);
    F('#e0b048', x0 - 4, y0 - 24, 56, 1);
    for (let x = x0 + 2; x < x0 + 46; x += 8) F('#e0b048', x, y0 - 26, 2, 1);
    F('#2c1610', x0 + 18, y0 - 27, 12, 4); F('#e0b048', x0 + 19, y0 - 26, 10, 2); F('#9c241c', x0 + 20, y0 - 26, 8, 2); F('#ffe080', x0 + 22, y0 - 26, 4, 1);
    // 雙拱紅綢＋高光＋三處金流蘇
    for (let k = 0; k <= 48; k++) {
      const y = y0 - 23 + Math.round(Math.sin(Math.PI * (k % 24) / 24) * 4);
      F('#9e202c', x0 + k, y + 1, 1, 2); F('#d83648', x0 + k, y, 1, 2); F('#f47888', x0 + k, y, 1, 1);
    }
    F('#f0c040', x0 + 23, y0 - 22, 2, 5); F('#c83428', x0 + 23, y0 - 18, 2, 1);
    F('#f0c040', x0, y0 - 22, 1, 6); F('#f0c040', x0 + 47, y0 - 22, 1, 6);
    y0 -= 5;
  }
  if (n >= 2) {   // 兩階立體木台階
    F('#3a2010', x0 + 13, y0 + 16, 22, 4);
    F('#7c4c24', x0 + 14, y0 + 16, 20, 1); F('#5c3618', x0 + 14, y0 + 17, 20, 1);
    F('#925c2e', x0 + 15, y0 + 18, 18, 1); F('#4a2a12', x0 + 15, y0 + 19, 18, 1);
  }
  // 台座外框與台面木板（橫向木沿高光＋自然木紋）
  F('#3a2010', x0 - 1, y0 - 1, 50, 17);
  F('#5a3418', x0, y0 + 12, 48, 4);
  F('#9e6e32', x0, y0, 48, 12);
  F('#be8c46', x0, y0, 48, 2);                           // 台面後緣受光
  g.fillStyle = '#8a5c28'; for (let y = y0 + 3; y < y0 + 12; y += 3) g.fillRect(x0, y, 48, 1);   // 橫向木板縫
  g.fillStyle = '#b07e3c'; for (let x = x0 + 4; x < x0 + 46; x += 12) g.fillRect(x, y0 + 1, 4, 1);
  if (n >= 3) {   // 紅錦地毯（滾邊＋四角金飾＋金花）
    F('#741816', x0 + 3, y0 + 2, 42, 9); F('#b62c26', x0 + 4, y0 + 3, 40, 7); F('#cf3c32', x0 + 5, y0 + 4, 38, 5);
    F('#e0b048', x0 + 4, y0 + 3, 2, 1); F('#e0b048', x0 + 42, y0 + 3, 2, 1); F('#e0b048', x0 + 4, y0 + 9, 2, 1); F('#e0b048', x0 + 42, y0 + 9, 2, 1);
    g.fillStyle = '#e8bc54'; for (let x = x0 + 9; x < x0 + 40; x += 6) g.fillRect(x, y0 + 6, 2, 1);
  }
  // 台前紅布帷幔（帶垂褶陰影與金邊）
  F('#94201c', x0 + 1, y0 + 12, 46, 4);
  F('#be2e26', x0 + 2, y0 + 12, 44, 3);
  g.fillStyle = '#7e1a18'; for (let x = x0 + 8; x < x0 + 44; x += 8) g.fillRect(x, y0 + 12, 1, 3);   // 帷幔褶皺
  g.fillStyle = '#e8bc54'; for (let x = x0 + 4; x < x0 + 45; x += 8) g.fillRect(x, y0 + 13, 2, 1);
  if (n >= 2) {   // 台前金色回紋底邊
    g.fillStyle = '#e0b048'; for (let x = x0 + 2; x < x0 + 46; x += 4) g.fillRect(x, y0 + 15, 2, 1);
  }
  if (n < 3) {    // 燈籠柱（1 級深木柱＋小紅燈籠；2 級朱漆柱＋金頂大燈籠與紅穗）
    const h = n >= 2 ? 30 : 25, t = y0 - h + 16;
    const pc = n >= 2 ? '#7a1c16' : '#3a2210', ph = n >= 2 ? '#b03c2c' : '#5e3a20';
    F(pc, x0 - 2, t, 3, h); F(pc, x0 + 47, t, 3, h);
    F(ph, x0 - 2, t, 1, h); F(ph, x0 + 47, t, 1, h);
    F('#2a180c', x0 - 3, y0 + 14, 5, 2); F('#2a180c', x0 + 46, y0 + 14, 5, 2);   // 柱腳座
    const lw = n >= 2 ? 6 : 4, ly = t - (n >= 2 ? 4 : 3);
    for (const lx of [x0 - 1, x0 + 48]) {
      Lamp201.add(lx, ly + (lw >> 1), 'sm');   // 入夜才有的燈暈
      F('#e0b048', lx - lw / 2, ly - 1, lw, 1);
      F('#b8241e', lx - lw / 2, ly, lw, lw);
      F('#e84836', lx - lw / 2 + 1, ly + 1, lw - 2, lw - 2);
      F('#ffe080', lx - 1, ly + 1, 2, Math.max(1, lw - 3));
      F('#e0b048', lx - lw / 2, ly + lw, lw, 1);
      if (n >= 2) { F('#c83428', lx, ly + lw + 1, 1, 2); }
    }
  } else {        // 3 級：柱上宮燈（暖暈＋金框＋紅穗）
    for (const lx of [x0 - 1, x0 + 48]) {
      Lamp201.add(lx, y0 - 8, 'sm');
      F('#e0b048', lx - 3, y0 - 12, 7, 1); F('#9c1818', lx - 2, y0 - 11, 5, 6);
      F('#e84a3a', lx - 1, y0 - 10, 3, 4); F('#ffe488', lx, y0 - 9, 1, 2);
      F('#e0b048', lx - 3, y0 - 11, 1, 6); F('#e0b048', lx + 3, y0 - 11, 1, 6);
      F('#e0b048', lx - 3, y0 - 5, 7, 1); F('#c83a2a', lx, y0 - 4, 1, 3);
    }
  }
}
// 沒買表演台：表演的人站在一塊古風紅毯上
function drawShowMat(g, x0, y0) {
  g.fillStyle = 'rgba(20,8,4,0.22)'; g.fillRect(x0 + 1, y0 + 9, 42, 2);
  g.fillStyle = '#6e1816'; g.fillRect(x0, y0, 42, 9);
  g.fillStyle = '#a82c26'; g.fillRect(x0 + 1, y0 + 1, 40, 7);
  g.fillStyle = '#c43a30'; g.fillRect(x0 + 2, y0 + 2, 38, 5);
  g.fillStyle = '#e0b048';
  g.fillRect(x0 + 2, y0 + 2, 2, 1); g.fillRect(x0 + 38, y0 + 2, 2, 1);
  g.fillRect(x0 + 2, y0 + 6, 2, 1); g.fillRect(x0 + 38, y0 + 6, 2, 1);
  for (let x = x0 + 7; x < x0 + 36; x += 6) g.fillRect(x, y0 + 4, 2, 1);
  // 左右流蘇
  g.fillStyle = '#d8a642';
  for (let y = y0 + 1; y < y0 + 8; y += 2) { g.fillRect(x0 - 1, y, 1, 1); g.fillRect(x0 + 42, y, 1, 1); }
}
(function () {
  if (typeof drawInnBackground === 'function') {
    const b0 = drawInnBackground;
    // v159：買了表演台才有台子（照等級畫），沒買只鋪一塊紅毯讓表演的人站
    //   台子本身跟桌子、人一起排前後（Stage.items，Sim.draw 呼叫），綵樓才不會被後面的桌子蓋住
    drawInnBackground = function (g, opts) { const out = b0.apply(this, arguments); if ((opts.level || 1) >= SHOW.lv && !Stage.floors().includes(1) && Stage.anyOn(1)) drawShowMat(g, 131, 138); return out; };
  }
  if (typeof drawInnUpstairs === 'function') {
    const u0 = drawInnUpstairs;
    drawInnUpstairs = function (g, opts) { const out = u0.apply(this, arguments); if (!Stage.floors().includes(2) && Stage.anyOn(2)) drawShowMat(g, 29, 122); return out; };
  }
})();

// ============================================================
//  表演系：二周目的海若、一周目的柳如煙（v22：莫回改回原本的櫃檯幻術師）
// ============================================================
Object.assign(COMPANIONS.haire.attr, { art: ART_BASE.haire });
Object.assign(COMPANIONS.ruyan.attr, { art: ART_BASE.ruyan });
COMPANIONS.haire.bio += '她在燈塔上唱漁歌的時候，風浪再大，船上的人都會安靜下來聽。到了客棧，她往表演台上一站，大堂也跟著安靜了。';
COMPANIONS.ruyan.bio += '她也會站上表演台說書。說到最緊張的地方，醒木一拍，滿堂的客人都忘了夾菜，跑堂的端著菜也忘了要上。';
Object.assign(EX_ROLES, {
  haire: { skill: { name: '潮聲', type: 'heal', base: 20, k: 'art', mul: 0.4, once: true, desc: '唱一段潮聲，回復生命（每場一次）' }, passive: '', tags: ['spirit'] },
});
const RUYAN_GAVEL = CHAR_SKILLS.ruyan.skills.find(s => s.name === '驚堂木');
Object.assign(CHAR_SKILLS, {
  haire: { school: 'show', skills: [
    { name: '漁火謠', kind: 'passive', lv: 1, show: { calm: 0.1 }, desc: '在表演台上唱東海的漁歌：同一層樓的客人等菜更有耐心' },
    { name: '潮聲', kind: 'active', rk: 'aff', req: SKQ.aff('haire', 30), reqText: '海若好感 30（願意在夜路上為大家唱歌）', type: 'heal', base: 20, k: 'art', mul: 0.4, once: true, vfx: 'tea', desc: '唱一段潮聲，回復生命（每場一次；看才藝）' },
    { name: '長明燈', kind: 'passive', rk: 'aff', req: SKQ.bond('haire', 2), reqText: '海若好感 60 的羈絆事件（燈塔的燈）', show: { calm: 0.06, sat: 3 }, fx: { snack: 8 }, desc: '表演台上點起長明燈：客人更有耐心、滿意度 +3；每場戰鬥後回復全隊生命的 4%' },
  ] },
  ruyan: { school: 'show', skills: [
    { name: '說書引客', kind: 'passive', lv: 1, show: { calm: 0.1 }, desc: '在表演台上說一段江湖奇聞：同一層樓的客人等菜更有耐心' },
    RUYAN_GAVEL,
    { name: '滿堂彩', kind: 'passive', rk: 'aff', req: SKQ.aff('ruyan', 70), reqText: '柳如煙好感 70', show: { calm: 0.06, sat: 3, tip: 0.05 }, bizExp: { all: 0.08 }, desc: '說到精彩處滿堂喝采：客人更有耐心、滿意度 +3、小費 +5%；全店經營經驗 +8%' },
  ] },
});

// ============================================================
//  三周目傳說表演夥伴：顧曲（九霄樂師）
// ============================================================
Object.assign(LOOKS, {
  guqu: { skin: '#f6e2d0', hair: '#1e1a2a', style: ['long'], acc: '#7ad0f0', cloth: '#3a4a8a', clothS: '#283468', accent: '#f0d070', pants: '#1e2448' },
});
Object.assign(COMPANIONS, {
  guqu: {
    name: '顧曲', title: '九霄樂師', lv: 108, c3: true, attr: { cook: 30, speed: 64, charm: 76, str: 40, art: 98 }, cb: { wu: 30, ling: 64, def: 38, agi: 66 },
    salary: 240, likes: ['甜', '清'], spec: { cu: ['仙膳'], cat: ['甜品'] },
    bio: '九霄瑤闕的樂師，懷裡抱著一把斷了一根弦的琵琶。三百年來，他每天傍晚都要替九霄鸞鳥彈同一首曲子，天色才會停在黃昏。鸞鳥倒下之後，天上第一次沒有晚霞，他也第一次可以彈自己想彈的曲子。',
    chat: ['同一首曲子彈了三百年，手指都記住了。現在要慢慢教它們彈別的。', '碗筷叮叮噹噹的，跑堂的喊「上菜」，客人呼嚕呼嚕喝湯。這麼好聽的合奏，天上是聽不到的。', '有一根弦斷了好些日子。少了它，有些音彈不出來，曲子只好繞過去。繞著繞著，倒是繞出新的來了。', '少掌櫃，你打算盤的拍子很穩。要不要來打鼓？', '以前誰彈錯一個音，我一定會回頭看。在這裡彈錯了，客人照樣拍手。'],
  },
});
COMPANION_ORDER.push('guqu');
C3_MATES.push('guqu');
ART_BASE.guqu = 98;
Object.assign(OUTING_TALK, {
  guqu: ['夜裡的風有泥土的味道，天上的風沒有。', '別怕，我彈一段。妖物聽了會忘記自己要做什麼。', '走慢一點。大家的腳步，快要踩成同一個拍子了。'],
});
Object.assign(EX_ROLES, {
  guqu: { skill: { name: '破陣樂', type: 'buff', amt: 0.18, cost: 8, once: true, desc: '這場戰鬥全隊出手 +18%（每場一次）' }, passive: '', tags: ['spirit'] },
});
Object.assign(CHAR_SKILLS, {
  guqu: { school: 'show', skills: [
    { name: '霓裳一曲', kind: 'passive', lv: 1, show: { calm: 0.16, sat: 3, tip: 0.05 }, desc: '在表演台上彈一曲霓裳：客人非常有耐心、滿意度 +3、小費 +5%' },
    { name: '破陣樂', kind: 'active', rk: 'aff', req: SKQ.aff('guqu', 50), reqText: '顧曲好感 50（願意為你們彈戰曲）', type: 'buff', amt: 0.18, cost: 8, once: true, vfx: 'aura', desc: '琵琶聲像千軍萬馬：這場戰鬥全隊出手 +18%（每場一次）' },
    { name: '餘音繞樑', kind: 'passive', rk: 'aff', req: SKQ.bond('guqu', 3), reqText: '顧曲好感 90 的羈絆事件（第一首新曲）', show: { calm: 0.1, sat: 2 }, fx: { crit: 0.08 }, desc: '曲子停了，客人還捨不得走：更有耐心、滿意度 +2；全隊會心率 +8%' },
  ] },
});
Object.assign(BOND_EVENTS, {
  guqu: [
    { lines: [['narr', '打烊以後，大堂裡傳來琵琶聲，彈兩句停一停，又從頭再彈一遍。那個調子，你從來沒有聽過。'], ['guqu', '……啊，吵到你了？'], ['player', '沒有。你彈的是什麼曲子？'],
      ['guqu', '還沒有名字。三百年來我只彈過一首曲子，現在想寫一首新的，手指不聽話，彈著彈著又變回舊的那一首。'], ['guqu', '你今天在櫃檯哼了一段小調，我偷偷記下來了。……可以借我用嗎？'],
      ['player', '拿去用吧。我自己都不記得哼了什麼。'],
      ['narr', '那天晚上，琵琶聲響到很晚。你隨口哼的那幾句小調，被他拆開又拉長，成了一支曲子的開頭。']], reward: { attr: ['art', 3] } },
    { lines: [['narr', '夜裡，顧曲一個人坐在屋頂上，{季:|||身邊的雪掃開了一塊，}琵琶放在膝上，眼睛還望著西邊的天空。'], ['guqu', '昨天的晚霞是橙色的，今天傍晚是紫色的。人間的晚霞，每天都不一樣呢。'], ['guqu', '在天上，晚霞是我彈出來的。同一首曲子，同一片顏色，三百年都沒有換過。'],
      ['guqu', '那時候，我以為那就是最好看的黃昏了。……人間的黃昏，明天會是什麼顏色，連我也猜不到。'], ['player', '那明天傍晚，我們再一起上來看。'],
      ['narr', '顧曲笑了，隨手撥了一下琵琶，撥錯了一個音，他也沒有重彈。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '打烊以後，顧曲把大家叫到大堂，抱著琵琶坐上了表演台。'], ['guqu', '新曲子寫好了，是我三百年來寫的第一首。'], ['guqu', '曲名叫「雲來」，開頭是少掌櫃在櫃檯隨口哼的小調。灶台的火聲、跑堂的腳步聲、客人的笑聲，你們每一個人都在裡面。'],
      ['narr', '琵琶聲一響，大家都豎起耳朵，想聽聽自己在哪一段。彈到中間，所有人都笑了，那一段分明是灶房在剁菜。'], ['narr', '住店的客人也下樓來聽。後來商道上的客人一個傳一個，大家都知道「雲來客棧有一首自己的曲子」。']], reward: { rep: 200 } },
  ],
});
Object.assign(ROMANCE, {
  guqu: {
    ask: [['narr', '打烊以後，顧曲坐在大堂裡，琵琶放在膝上，弦調了又調，就是不彈。'], ['guqu', '少掌櫃，在天上的三百年，我的曲子都是彈給天看的，沒有人真的在聽。'], ['player', '現在不一樣了，大堂裡每天都有人在聽。'], ['guqu', '這些日子，我每寫好一首新曲子，就想彈給一個人聽。每一次想到的，都是同一個人。'], ['guqu', '……往後我只為你彈，好嗎？']],
    yes: [['guqu', '……那以後我彈的每一首曲子，都是彈給你聽的。'], ['narr', '他彈了一首很短的曲子，還沒有曲名。他說取名字不急，等你們一起看過很多個黃昏以後再取。']],
    no: [['guqu', '……沒關係。知音很難找，能遇到你這一位，我已經很高興了。'], ['guqu', '琵琶我還是照樣在客棧彈。寫了新的曲子，你還是第一個聽的人。']],
  },
});
Object.assign(EPILOGUES, {
  guqu: '往後每天傍晚，表演台上應該都會有琵琶聲。聽過顧曲彈「雲來」的人，在半路上哼起那個調子，說不定哼著哼著，就又走回客棧來了。',
});
Object.assign(EPI_TIERS, {
  guqu: { low: '也許哪天傍晚，表演台上會只剩一把斷了一根弦的琵琶。那天的晚霞大概會紅得特別久，好像有人在很高的地方，把一首曲子慢慢彈完了。',
    mid: '顧曲應該還是會每天傍晚在表演台上彈琵琶。他說在人間彈錯了，客人會笑，那個笑聲比天上的掌聲好聽。',
    love: '顧曲說他不回九霄了。他還有很多新曲子想寫，每寫好一首，就要第一個彈給你聽。往後歲末的雪夜，他大概都會彈一遍「雲來」，最後再偷偷加上一小段只有你聽得懂的。' },
});
if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, {
  guqu: { market: '叫賣聲、笑聲，還有鍋鏟敲鍋邊的聲音，全都混在一起。這才叫合奏。', river: '水聲的拍子比我還穩。在天上，我沒有聽過河水的聲音。',
    quarry: '敲石頭跟敲鐘很像。只是在這裡敲一下，另一頭會有人跟著敲一下。', tomb: '他們生前也聽過曲子吧。……我替他們彈一段。',
    fox: '狐仙笑的時候，三聲是連在一起的。很難學。', mech: '齒輪轉動的聲音，一拍都不差。……太準了，反而不好聽。',
    sword: '劍鳴也是一種曲子，只是響一聲就完了。', star: '星星不會唱歌。可是看著它們，曲子就自己來了。',
    hulao: '這裡的風裡還有戰鼓的聲音。都一千年了，還沒有停。', xia: '……瑤闕的晚霞，終於散了。我沒有回頭看。',
    guixu: '海眼的聲音很低，很低。我的琵琶彈不出這麼低的音。', jing: '鏡子裡的我，還在彈那首舊曲子。……我已經不彈了喔。',
    yunque: '雲海上一點聲音也沒有。曲子剛彈完，手還按在弦上的時候，也是這麼安靜。' },
});
Object.assign(HEART_ENDINGS, {
  guqu: { name: '知音',
    lines: [['narr', '十二月初十的夜裡，表演台上只點著一盞燈。顧曲抱著琵琶，等你打烊。'], ['guqu', '少掌櫃，這一年我寫了二十七首新曲子。'],
      ['guqu', '每一首都是在這間客棧裡寫的。有下雨的，有摔盤子的，有客人吵架的，還有一首從頭到尾都在剁菜。'], ['narr', '他彈起了「雲來」。大堂裡已經沒有客人了，琵琶聲聽起來比平常還要清楚。'],
      ['guqu', '天上的人聽我彈了三百年，沒有一個人聽懂。'], ['guqu', '你才聽了不到一年，就聽懂了。']],
    love: [['narr', '曲子彈完了。顧曲沒有把琵琶收起來，而是往前一遞，放進你懷裡。'], ['guqu', '第二十八首，我想跟你一起寫。'],
      ['player', '可是我不會彈琵琶啊。'], ['guqu', '不會也沒關係。你只要在旁邊說說話、笑一笑，曲子就會自己來了。'],
      ['player', '那就不要等了，今天晚上就開始吧。'], ['narr', '那一夜，表演台上的燈一直亮著。琵琶偶爾彈走了調，接著就傳出兩個人的笑聲。']] },
});
(function () {
  const H = HEART_ENDINGS.guqu;
  const e = { id: 'h_guqu', cat: 'heart', cid: 'guqu', name: H.name, icon: '♥', desc: '',
    hint: `三周目：${COMPANIONS.guqu.name}（打倒瑤闕底層的九霄鸞鳥後上門）在客棧，好感 ${END_HEART_AFF} 以上迎來年底`,
    cond: () => !!(G.companions.guqu && G.companions.guqu.aff >= END_HEART_AFF),
    lines: (r) => [...H.lines, ...(r && r.love && H.love ? H.love : []), ...(r && r.fam && H.fam ? H.fam : [])].map(l => [...l]) };
  ENDINGS.push(e); ENDING[e.id] = e;
})();
Object.assign(LEGENDS, {
  guqu: { arrive: 1, need: () => G.innLevel >= SHOW.lv, needText: '客棧升到第四級「大客棧」（有地方擺表演台）',
    intro: [['narr', '一早，客棧門口響起一陣清亮的琵琶聲。晨光裡站著一位青衣人，懷裡抱著琵琶，琴面上少了一根弦。'],
      ['guqu', '早。請問，打倒九霄鸞鳥的人，住在這裡嗎？'], ['player', '……是我們。你是？'],
      ['guqu', '我是瑤闕的樂師，顧曲。這三百年來，每天傍晚替那隻鸞鳥彈同一首曲子，彈了十萬多遍。連弦都聽膩了，前天自己繃斷了一根。'], ['guqu', '鸞鳥倒下的那天，天上頭一回沒有晚霞。那首曲子我不用再彈了。……抱著琵琶，倒不知道該彈什麼。'],
      ['guqu', '聽說人間的客棧，每天都很吵。可以讓我住幾天，聽一聽嗎？'], ['narr', '九霄樂師顧曲住了下來。等他住上一兩天，晚上再去和他談談。']],
    yes: [['guqu', '這幾天客棧的聲音，我全記下來了。'], ['guqu', '早上卸門板的聲音，中午叫菜的聲音，還有晚上打烊的時候，大家說的那句「明天見」……'],
      ['guqu', '我想把這些聲音寫成曲子。讓我留下來吧。你們忙不過來的時候，我就在表演台上彈一段，客人聽著曲子，等菜就不會那麼急了。'], ['narr', '九霄樂師顧曲加入了！']],
    no: [['guqu', '這裡很好聽。可是客棧太小了，連擺一張表演台的地方都沒有。'], ['guqu', '等這裡變成「大客棧」，有個地方讓我坐下來彈琵琶，我就留下來。']] },
});
const Muse = {
  due() {
    if (typeof G === 'undefined' || !G || G.companions.guqu || !(G.dungeon && G.dungeon.bosses.luanbird)) return false;
    if (typeof Heaven !== 'undefined' && Heaven.n() < 3) return false;
    if (!G.story.arrive || G.story.arrive.guqu == null) Legends.schedule('guqu');
    return G.day >= G.story.arrive.guqu;
  },
};
STORY_DAYS.push({ id: 'legend_guqu',
  cond: () => Muse.due() && (Legends.roomOf('guqu') >= 0 || Legends.freeRoom() >= 0 || Legends.leavingRoom() >= 0),
  lines: () => LEGENDS.guqu.intro.map(l => [...l]),
  now: () => {
    G.visitors = G.visitors || [];
    if (!Legends.visiting('guqu')) G.visitors.push({ id: 'guqu', since: G.day });
    if (Legends.roomOf('guqu') >= 0) return;
    const i = Legends.freeRoom();
    if (i >= 0) { G.rooms[i].occ = 'L:guqu'; G.rooms[i].dirty = false; return; }
    const j = Legends.leavingRoom();
    if (j >= 0) G.rooms[j].hold = 'L:guqu';
  } });
(function () {
  const B = ENEMIES.luanbird;
  if (B && B.reward) {
    const r0 = B.reward;
    B.reward = function () {
      const out = r0.apply(this, arguments);
      if (typeof Legends !== 'undefined' && G && !G.companions.guqu) Legends.schedule('guqu');
      if (Array.isArray(out)) out.splice(Math.max(0, out.length - 1), 0, '圓口旁邊站著一個人影，抱著琵琶，朝你們深深鞠了一躬。');
      return out;
    };
  } else if (B) {
    B.reward = function () { if (typeof Legends !== 'undefined' && G && !G.companions.guqu) Legends.schedule('guqu'); return ['圓口旁邊站著一個人影，抱著琵琶，朝你們深深鞠了一躬。']; };
  }
  if (typeof BOSS_LOOT !== 'undefined') { const l0 = BOSS_LOOT.luanbird; BOSS_LOOT.luanbird = () => [...(l0 ? l0() : []), '隔天早上：九霄樂師上門']; }
  const t0 = Layers.below('Legends.talk', 'stage', Legends);
  Layers.add('Legends.talk', 'stage', function (id) { const had = !!G.companions[id]; const out = t0.call(Legends, id); if (id === 'guqu' && !had && G.companions.guqu) { G.companions.guqu.aff = Math.max(G.companions.guqu.aff, 45); if (G.innLevel >= SHOW.lv && State.jobCount('perform') < State.jobMax('perform')) G.companions.guqu.job = 'perform'; } return out; }, Legends);
})();
QUESTS.push({
  id: 'c3_gq', kind: 'side', name: '九霄樂師・顧曲', cast: [], c3: true, reward: '三周目傳說表演夥伴「顧曲」',
  teaser: '（三周目限定）瑤闕的黃昏，是有人彈出來的。',
  desc: '流霞仙島的深處，有一座永遠停在黃昏的瑤闕。每天傍晚，那裡都會響起同一首琵琶曲。',
  started: () => ((typeof Heaven === 'undefined' || Heaven.n() >= 3) && ((G.dungeon.reach || {}).xia || 0) >= 3) || !!G.companions.guqu,
  result: () => G.companions.guqu ? '加入' : null,
  steps: [
    { text: '打倒「瑤闕」底層的九霄鸞鳥', done: () => Story.boss('luanbird') || !!G.companions.guqu, hint: '三周目：夜間祕境「流霞仙島」第 6 層「瑤闕正殿」' },
    { text: '等待樂師上門', done: () => Legends.visiting('guqu') || !!G.companions.guqu, hint: '打倒鸞鳥的隔天早上；客棧要有空房' },
    { text: '邀請顧曲加入', done: () => !!G.companions.guqu, hint: '晚上找他交談；客棧要升到第四級「大客棧」' },
  ],
});
QUEST.c3_gq = QUESTS[QUESTS.length - 1];
if (typeof SIDE_VEIL !== 'undefined') Object.assign(SIDE_VEIL, {
  c3_gq: ['瑤闕的黃昏一直不肯過去，琵琶聲是從最裡面的正殿傳出來的。', '等瑤闕的曲子停了，隔天早上客棧門口會響起琵琶聲。', '客棧要有一個讓他坐下來彈琵琶的地方，他才肯留下來。'],
});
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(LEGENDS, ROMANCE, BOND_EVENTS);

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  if (UI.renderTop) { const rt0 = Layers.below('UI.renderTop', 'stage', UI); Layers.add('UI.renderTop', 'stage', function () { Stage.ensure(); return rt0.apply(this, arguments); }, UI); }
  // 一鍵排班：表演系的人有空位就去表演（不會讓顧店人手變少）
  if (UI.autoJobs) {
    const aj0 = Layers.below('UI.autoJobs', 'stage', UI);
    Layers.add('UI.autoJobs', 'stage', function () {
      const out = aj0.apply(this, arguments);
      if (Stage.on()) for (const id of State.joined()) {
        if (!Stage.can(id) || !State.available(id) || G.companions[id].job === 'perform' || (G.companions[id].job === 'rest' && Rest217.no(id))) continue;   // 做滿五天、太累、玩家選了要休息的人不拉去表演
        if (State.jobCount('perform') >= State.jobMax('perform')) break;
        // v200：原本的崗位會空掉的話（柳如煙常常先被排去櫃檯），從休息的人裡挑一位補上；補不到就不拉這個人
        const j0 = G.companions[id].job, empty = () => STAFF_JOBS.includes(j0) && !State.jobCount(j0);
        let sub = null; G.companions[id].job = 'perform';
        if (empty()) {
          const at = JOBS[j0].attr;
          sub = State.joined().filter(x => State.available(x) && G.companions[x].job === 'rest' && !Rest217.no(x) && !Stage.can(x))
            .sort((a, b) => Ops.autoScore(b, at) - Ops.autoScore(a, at))[0] || null;
          if (sub) { G.companions[sub].job = j0; Ops.stamp(sub); }
        }
        if (State.staffShort() || empty()) { G.companions[id].job = j0; if (sub) G.companions[sub].job = 'rest'; }
      }
      if (Stage.on()) Stage.fix();   // v160：一座台站不下的人換到另一層
      if (UI.renderTabBody) UI.renderTabBody();
      return out;
    }, UI);
  }
});
