// 戰鬥第 10 包：原本的 7 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v97var、v97skill、v99quarry、v99hp、v100pot、v100elite、v101boss

;
// ===== [v97var.js] 二三周目舊祕境頭目的新被動（`VAR97.T`）：一周目六隻頭目在二周目、三周目各一種變化，偃甲巨像、畫戟戰魂在三周… =====
// 用途：二三周目舊祕境頭目的新被動（`VAR97.T`）：一周目六隻頭目在二周目、三周目各一種變化，偃甲巨像、畫戟戰魂在三周目一種；可以換屬性（包 `EL56.monEl`）、改抗性（包 `EL56.res`，圖鑑跟著這一輪寫）、術法／刀劍拳腳／群體／單體打中的倍率、單體打在幻影上、被打時濺回或震回、每回合全隊掉血、比較難定住（包 `Res65.stun`）；`mech: 'none'` 會拿掉原本的機制（熔岩甲殼、劍意反震）；開打寫一行【變化名】、出發前的頭目提示和圖鑑在這一輪打過以後寫出樣子（`rec.v97`）；包 `Explore.startBattle/passiveAuras/hitEnemy/roundEnd/mechStatus/bossTipHTML`、`MSK42.row`；比武不算。v99：碰上第幾輪的變化，就把那一輪和之前每一輪的一起記進圖鑑（二周目沒打、三周目才打也會解開二周目那一種），之後輪次的不會先記；圖鑑頁（`Bestiary.detail` 最外面，load 後 650ms 包，期間 `VAR97.dex`）的屬性、抗性只照見過的最後一種寫（`VAR97.known`），還沒碰上這一輪的變化就不會先露出弱點。v100：打倒才算解開，另外記在 `rec.v97k`（包 `Bestiary.kill`，`VAR97.markKill/beaten/beatMax`，同樣連之前每一輪一起記；舊存檔打倒過這隻頭目就照 `rec.v97` 算），圖鑑頁和萬象之卷看它，出發前的頭目提示照舊看見過的 `rec.v97`
// ============================================================
//  v97：二三周目的舊祕境頭目多一個新被動，弱點跟第一次打的時候不一樣（2026-12-13 完整戰鬥平衡）
//  ・一周目的六隻頭目在二周目、三周目各有一種變化；偃甲巨像、畫戟戰魂（二周目才第一次打）在三周目有一種
//  ・變化可以是：換屬性、改抗性、術法或刀劍拳腳比較難打、群體或單體比較難打、反震、每回合讓全隊掉血、比較難定住
//  ・跟殺招（v72）一起算；比武不算
//  ・遊戲裡的文字只寫頭目變成什麼樣子、會做什麼，不寫怎麼打
//  ・圖鑑：這一輪打過以後，招式下面多一行「這一輪」
//  ・v99 圖鑑解鎖（2026-12-14）：
//    在第幾輪碰上，就把那一輪和之前每一輪的變化一起記進圖鑑（二周目沒去打、三周目才打，二周目那一種也一起解開）；
//    之後輪次的變化不會先記（同一輪用聚魄寶珠喚回再打，也只記到這一輪）。
//    圖鑑和其他戰鬥外的畫面只寫見過的樣子：這一輪的變化還沒碰上時，屬性、抗性照見過的最後一種（都沒見過就是原本的樣子），
//    不會在交手之前就把這一輪改了哪些弱點寫出來
//  ・v100 圖鑑解鎖改成要打倒（2026-12-14）：
//    交手時照舊記下見過的變化（rc.v97，出發前的頭目提示用）；打倒以後另外記在 rc.v97k，同樣連之前每一輪的一起記。
//    圖鑑頁的變化說明、屬性、抗性和萬象之卷都看 rc.v97k（舊存檔沒有 rc.v97k 時，打倒過這隻頭目就照 rc.v97 算）
//  （載入順序：放在 v97boss 之後）
// ============================================================
const VAR97 = {
  // c：從第幾輪開始（之後的輪次沿用最後一個）
  // el：換成的屬性｜res：抗性（%，蓋過原本的）｜phys／mag：刀劍拳腳、術法打中的倍率
  // gas：屍毒每回合多積一層，每層讓全隊掉生命上限的幾成；補血、藥膳、解毒的招式會把屍毒整個逼出來（battle-11 的 v186knack），藥品不行
  // pot：藥品回復生命剩幾成（招式補的血不受影響）｜warn：還沒交手過也看得到的一句提醒
  // aoe／single：群體、單體招式打中的倍率｜miss：單體攻擊打在幻影上的機會｜splash：被刀劍拳腳打中時濺回去的比例
  // mback：被術法打中時反震的比例｜dot：每回合結束全隊各掉生命上限的幾成｜stun：抗定身多加多少
  T: {
    lavagolem: [
      { c: 2, name: '岩漿化身', look: '甲殼化成了流動的岩漿，刀劍拳腳打上去，會被濺得一身火。', mech: 'none', splash: 0.22, res: { shui: 165, mu: 60 } },
      { c: 3, name: '熔核暴走', look: '胸口的熔核整個露在外面，熱氣燒得四周的人站不住；潑上去的水，還沒碰到牠就蒸乾了。', dot: 0.03, res: { shui: 90, tu: 120 } },
    ],
    zombieking: [
      { c: 2, name: '屍毒瘴氣', look: '身上一直冒出綠色的屍毒，在旁邊待得越久，吸進去的就越多；藥瓶一打開就被屍氣染黑，藥效只剩三成；打下去的雷，被屍氣一沖就散了。',
        warn: '守墓的老人說，最近從墓裡搬出來的東西，連封好的藥都發黑了。', gas: 0.04, mech: 'none', pot: 0.3, res: { jin: 60 } },
      { c: 3, name: '銅皮屍身', look: '屍身練成了銅皮，刀劍砍上去只留下一道白痕，渾身的屍油亮得發黑。', phys: 0.65, res: { huo: 170 } },
    ],
    blackfox: [
      { c: 2, name: '九尾迷陣', look: '九條尾巴各變出一個幻影，盯著一個人打常常打在幻影上；一次打一大片，幻影就跟著散了。', miss: 0.3, aoe: 1.25, res: { jin: 100 } },
      { c: 3, name: '天狐換形', look: '黑毛褪成了赤紅色，渾身燒著狐火，刀子砍下去，火星四濺。', el: 'huo', res: { shui: 165, mu: 50, jin: 80 } },
    ],
    swordsoul: [
      { c: 2, name: '劍氣絞術', look: '劍意改成纏在身上，術法打過去，會被劍氣絞碎，再順著劍氣打回施術的人；刀劍拳腳反倒不會被震回來。', mech: 'none', mag: 0.6, mback: 0.3 },
      { c: 3, name: '萬劍朝宗', look: '身邊浮著上百把斷劍，不管刀劍還是術法打上去，都會被劍意震回一點。', splash: 0.18, mback: 0.18, res: { huo: 165, wu: 30 } },
    ],
    skywolf: [
      { c: 2, name: '天狼嘯月', look: '每一聲狼嚎都帶著星光，打下去的雷被星光引開；被定住也只要一下子就掙開。', stun: 0.35, res: { jin: 55 } },
      { c: 3, name: '貪狼吞星', look: '張口就把落在身上的光吞了下去，術法打上去像石沉大海，身子也比以前瘦了一圈。', mag: 0.65, phys: 1.15 },
    ],
    xiadragon: [
      { c: 2, name: '化龍逆鱗', look: '鱗片倒豎，渾身纏著雷光，水裡的牠已經不像蛟，比較像一條雷龍。', el: 'jin', res: { tu: 165, jin: 40, mu: 60 } },
      { c: 3, name: '霞霧護體', look: '身邊繞著一層厚厚的霞霧，一大片打過去的招式全被霧吹散；術法打進霧裡也弱了。', aoe: 0.45, mag: 0.8, res: { mu: 165 } },
    ],
    colossus: [
      { c: 3, name: '天工重鑄', look: '全身換成了青石和黃銅重新鑄過，雷打上去一點用也沒有。', el: 'tu', res: { huo: 165, jin: 30, tu: 60 } },
    ],
    halberdsoul: [
      { c: 3, name: '赤兔奔雷', look: '騎著一匹燒著紅光的戰馬，煞氣衝散了打過來的術法；打下去的雷被戟尖引開，連定身也定不久。', mag: 0.7, stun: 0.3, res: { jin: 50 } },
    ],
  },
  potMul(b) { const v = b && b.v97; return v && v.pot ? v.pot : 1; },
  cyc() { return (typeof G !== 'undefined' && G && G.cycle) || 1; },
  // 這一輪的變化（沒有就 null）；圖鑑畫面（dex）只給見過的
  of(id) {
    const L = VAR97.T[id]; if (!L) return null;
    if (VAR97.dex) return VAR97.known(id);
    const c = VAR97.cyc(); let v = null;
    for (const x of L) if (c >= x.c) v = x;
    return v;
  },
  // v99：圖鑑記到第幾輪的變化（舊存檔只記了碰上的那一輪，前面的一起算）
  seenMax(id) {
    const rc = VAR97.rec(id); if (!rc || !rc.v97) return 0;
    let m = 0; for (const k in rc.v97) if (rc.v97[k]) m = Math.max(m, +k || 0);
    return m;
  },
  // v100：打倒過哪幾輪的變化（舊存檔沒有 v97k：打倒過這隻頭目，就照見過的算）
  beatRec(id) {
    const rc = VAR97.rec(id); if (!rc) return null;
    if (rc.v97k) return rc.v97k;
    return rc.k > 0 && rc.v97 ? rc.v97 : null;
  },
  beaten(id, c) { const k = VAR97.beatRec(id); return !!(k && k[c]); },
  beatMax(id) {
    const k = VAR97.beatRec(id); if (!k) return 0;
    let m = 0; for (const c in k) if (k[c]) m = Math.max(m, +c || 0);
    return m;
  },
  // v100：打倒了這一場的變化，連之前每一輪的一起記
  markKill(b) {
    const v = b && b.v97, rc = v && VAR97.rec(b.id); if (!rc) return;
    if (!rc.v97k) rc.v97k = Object.assign({}, VAR97.beatRec(b.id) || {});
    for (const x of VAR97.T[b.id] || []) if (x.c <= v.c) rc.v97k[x.c] = 1;
  },
  // 全部的變化（萬象之卷用）
  all() { const out = []; for (const id in VAR97.T) if (typeof ENEMIES !== 'undefined' && ENEMIES[id]) for (const x of VAR97.T[id]) out.push({ id, c: x.c, name: x.name }); return out; },
  // v99：戰鬥外的畫面用：見過的最後一種，不超過這一輪（都沒見過就 null，照原本的樣子）
  // v100：圖鑑頁改成打倒過的最後一種
  dex: 0,
  known(id) {
    const L = VAR97.T[id]; if (!L) return null;
    const c = VAR97.cyc(), m = VAR97.beatMax(id); let v = null;
    for (const x of L) if (x.c <= c && x.c <= m) v = x;
    return v;
  },
  inArena() { return typeof Explore !== 'undefined' && Explore.run && Explore.run.arena; },
  on(b) { return !!(b && b.boss && !VAR97.inArena() && !(b.d && b.d.arena) && VAR97.of(b.id)); },
  rec(id) { return typeof G !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null; },
  log(t, c) { Explore.log(t, c); },
  // 這一場套上變化：拿掉被取代的舊機制、記進圖鑑
  mark(b) {
    const v = VAR97.of(b.id); if (!v) return;
    b.v97 = v;
    if (v.mech === 'none') { b.mech = null; b.broken = false; }
    // v99：這一輪和之前每一輪的變化一起記（之後輪次的不記）
    const rc = VAR97.rec(b.id); if (rc) { rc.v97 = rc.v97 || {}; for (const x of VAR97.T[b.id] || []) if (x.c <= v.c) rc.v97[x.c] = 1; }
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore, V = VAR97;

  // ---------- 屬性與抗性 ----------
  if (typeof EL56 !== 'undefined') {
    const me0 = Layers.below('EL56.monEl', 'v97var', EL56);
    Layers.add('EL56.monEl', 'v97var', function (id) {
      const v = !V.inArena() && V.of(id);
      if (v && v.el) return v.el;
      return me0.apply(this, arguments);
    }, EL56);
    const rs0 = Layers.below('EL56.res', 'v97var', EL56);
    Layers.add('EL56.res', 'v97var', function (id) {
      const R = rs0.apply(this, arguments);
      const v = !V.inArena() && V.of(id);
      if (v && v.res) for (const k in v.res) R[k] = v.res[k];
      return R;
    }, EL56);
  }
  // 比較難定住
  if (typeof Res65 !== 'undefined' && Res65.stun) {
    const st0 = Layers.below('Res65.stun', 'v97var', Res65);
    Layers.add('Res65.stun', 'v97var', function (b) {
      const s = st0.apply(this, arguments);
      const v = b && b.boss && !V.inArena() && V.of(Res65.key(b));
      return v && v.stun && s < 1 ? Math.min(0.9, s + v.stun) : s;   // v160：完全定不住的頭目照舊定不住
    }, Res65);
  }

  // ---------- 開打：拿掉舊的機制、寫一行變化 ----------
  const sb0 = Layers.below('Explore.startBattle', 'v97var', E);
  Layers.add('Explore.startBattle', 'v97var', function (spec, opts) {
    const out = sb0.apply(this, arguments);
    try {
      const r = E.run, b = r && r.battle;
      if (b && V.on(b) && !b.v97) V.mark(b);
      if (b && b.v97 && !b.v97log && !E.headless) { b.v97log = true; V.log(`【${b.v97.name}】${b.v97.look}`, 'boss'); }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v97var start', e); }
    return out;
  }, E);
  // 無頭模擬時 startBattle 裡就打完了：在第一回合開始前補上（跟上面同一件事，旗標擋重複）
  const pa0 = Layers.below('Explore.passiveAuras', 'v97var', E);
  Layers.add('Explore.passiveAuras', 'v97var', function (b) {
    try {
      if (b && V.on(b) && !b.v97) V.mark(b);
    } catch (e) { Dbg.err(e); }
    return pa0.apply(this, arguments);
  }, E);

  // ---------- 打中頭目 ----------
  const he0 = Layers.below('Explore.hitEnemy', 'v97var', E);
  Layers.add('Explore.hitEnemy', 'v97var', function (raw, crit, id, o = {}) {
    const r = E.run, b = r && r.battle, v = b && b.v97;
    if (!v || r.arena) return he0.apply(this, arguments);
    const K = typeof KILL72 !== 'undefined' ? KILL72.act : null;
    const aoe = !!(K && K.aoe);
    const mag = !!(o.mag || o.qi);
    // 幻影：單體的招式、普攻有機會打在幻影上（反擊、必中不算）
    if (v.miss && !aoe && !o.counter && !o.sure && Math.random() < v.miss) {
      E.floatEnemy('幻', '#c8a8ff');
      if (E.emit) E.emit('dodge', { foe: true });
      E.log(`打中的卻是${b.name}的幻影！`, 'dim');
      return -1;
    }
    let m = 1;
    if (mag && v.mag) m *= v.mag;
    if (!mag && v.phys) m *= v.phys;
    if (aoe && v.aoe) m *= v.aoe;
    if (!aoe && v.single) m *= v.single;
    const dmg = he0.call(this, raw * m, crit, id, o);
    // 濺回去／震回去：打的人掉血
    const back = !(dmg > 0) || o.counter || !id ? 0 : mag ? (v.mback || 0) : (v.splash || 0);
    if (back > 0 && b.hp > 0 && r.pool > 0) {
      const n = E.backDmg(id, dmg * back * E.tactic().taken);
      if (r.hp) r.aim = id;
      r.pool -= n; if (r.hp) r.aim = null;
      E.float(id, '-' + n, mag ? '#c8a0ff' : '#ff8040');
      b.v97back = (b.v97back || 0) + 1;
      if (b.v97back <= 3 || b.v97back % 4 === 0) V.log(mag ? `劍氣把術法震了回去，${State.name(id)}生命 -${n}。` : `${State.name(id)}被${v.c >= 3 && b.id === 'swordsoul' ? '劍意震回來' : '岩漿濺到'}，生命 -${n}。`, 'hurt');
    }
    return dmg;
  }, E);

  // 群體招式打到頭目時，有一部分招式是走 hitEnemy 以外的路（例如殺招破解判定），上面已經用 KILL72.act 判斷

  // ---------- 回合結束：全隊掉血 ----------
  const re0 = Layers.below('Explore.roundEnd', 'v97var', E);
  Layers.add('Explore.roundEnd', 'v97var', function () {
    try {
      const r = E.run, b = r && r.battle, v = b && b.v97;
      if (v && v.gas && !(b.calm186 >= b.round)) b.gas186 = (b.gas186 || 0) + 1;
      const dot = v && (v.gas ? v.gas * (b.gas186 || 0) : v.dot);
      if (dot && b.hp > 0 && !r.over && r.hp && typeof HP42 !== 'undefined') {
        const got = [];
        for (const t of HP42.alive(r)) {
          const n = Math.min(Math.round(E.foeDmg(r.hpMax[t] * dot)), Math.floor(r.hp[t] - 1));
          if (n > 0) { r.aim = t; r.pool -= n; r.aim = null; got.push(`${State.name(t)} -${n}`); E.float(t, '-' + n, b.id === 'zombieking' ? '#80ff60' : '#ff8040'); }
        }
        if (got.length) V.log(`${b.id === 'zombieking' ? '屍毒' : '熱氣'}一陣一陣湧上來，${got.join('、')}。`, 'hurt');
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v97var dot', e); }
    return re0.apply(this, arguments);
  }, E);

  // ---------- 戰鬥畫面上方的狀態列 ----------
  const ms0 = Layers.below('Explore.mechStatus', 'v97var', E);
  if (ms0) Layers.add('Explore.mechStatus', 'v97var', function (b) {
    const h = ms0.apply(this, arguments) || '';
    if (!b || !b.v97) return h;
    return h + `<div class="warn v97">✦ ${U.esc(b.v97.name)}</div>`;
  }, E);

  // ---------- 出發前的頭目提示 ----------
  const bt0 = Layers.below('Explore.bossTipHTML', 'v97var', E);
  if (bt0) Layers.add('Explore.bossTipHTML', 'v97var', function (id) {
    let h = bt0.apply(this, arguments);
    const v = V.of(id); if (!v) return h;
    // 這一輪拿掉了原本的機制（熔岩甲殼、劍意反震），提示裡就不要再寫那一段
    if (v.mech === 'none' && typeof h === 'string') h = h.replace(/<details class="b39-mech">[\s\S]*?<\/details>/, '');
    const rc = V.rec(id), seen = !!(rc && rc.v97 && rc.v97[v.c]);
    const name = (ENEMIES[id] || {}).name || '';
    return h + `<div class="boss-tip v97"><b>✦ 這一輪</b>${seen ? `「${U.esc(v.name)}」${v.look}` : `這一輪的${name}跟以前不太一樣了。${v.warn || ''}`}</div>`;
  }, E);
})();

// 圖鑑：打倒過那一輪的變化以後，招式下面多一行（v100：原本是交手過就寫）
(function () {
  if (typeof Bestiary !== 'undefined' && Bestiary.kill) {
    const bk0 = Layers.below('Bestiary.kill', 'v97var', Bestiary);
    Layers.add('Bestiary.kill', 'v97var', function (b) {
      const out = bk0.apply(this, arguments);
      try { if (b && b.v97 && typeof G !== 'undefined' && G) VAR97.markKill(b); } catch (e) { if (typeof console !== 'undefined') console.warn('v100 variant kill', e); }
      return out;
    }, Bestiary);
  }
  if (typeof MSK42 === 'undefined' || !MSK42.row) return;
  const rw0 = Layers.below('MSK42.row', 'v97var', MSK42);
  Layers.add('MSK42.row', 'v97var', function (id) {
    const h = rw0.apply(this, arguments);
    const L = VAR97.T[id], m = VAR97.beatMax(id);
    if (!L || !m) return h;
    const rows = L.filter(v => v.c <= m).map(v => `<div class="bx-row v97"><b>${['', '一', '二', '三', '四'][v.c] || ''}周目起</b>${U.esc(v.name)}：${v.look}</div>`);
    return h + rows.join('');
  }, MSK42);
})();

// v99：圖鑑頁的屬性、抗性只寫見過的樣子（包在 Bestiary.detail 最外面，load 之後才包，排在 v42aff 等之後）
(function () {
  if (typeof window === 'undefined' || typeof Bestiary === 'undefined') return;
  const install = () => {
    if (!Bestiary.detail || Bestiary.detail._v99) return;
    const bd0 = Layers.below('Bestiary.detail', 'v97var', Bestiary);
    Layers.add('Bestiary.detail', 'v97var', function () {
      VAR97.dex++;
      try { return bd0.apply(this, arguments); } finally { VAR97.dex--; }
    }, Bestiary);
    Bestiary.detail._v99 = true;
  };
  Boot.onLoad(() => setTimeout(install, 650));
})();

;
// ===== [v97skill.js] 夥伴技能平衡，讓強弱的人數接近常態分布（`SK97.SET['夥伴|技能名'] = { 欄位: 新值 }`，欄位可以… =====
// 用途：夥伴技能平衡，讓強弱的人數接近常態分布（`SK97.SET['夥伴|技能名'] = { 欄位: 新值 }`，欄位可以是 `fx69.hot` 這種被動數值的路徑）：倍率改了說明裡的「×N」自動跟著換，其他說明文字寫在 `SK97.TXT`；同時改技能的 desc 和 v75desc 的 `DESC75`；原本的數值留在 `s.sk97`；數字由 docs/戰鬥平衡-工具 的配對矩陣決定，改了什麼寫在 docs/完整戰鬥平衡調整-2026-12-13.md
// ============================================================
//  v97：技能平衡，讓夥伴的強弱分布接近常態（2026-12-13 完整戰鬥平衡）
//  ・用 docs/戰鬥平衡-工具 的配對矩陣（頭目 × 周目，所有夥伴兩兩配對）算每位夥伴的戰力分，
//    最強的幾位調低、最弱的幾位調高，中間的不動
//  ・SET：'夥伴代號|技能名' → { 欄位: 新值 }；欄位可以寫成「fx69.hot」這種路徑（被動的數值）
//  ・倍率（mul、converge）改了，說明裡對應的「×N」自動跟著換
//  ・TXT：其他要換的說明文字 [[舊, 新], ...]，同時改技能的 desc 和 v75desc 的 DESC75 兩欄
//  ・原本的數值留在 s.sk97，方便對照
//  （載入順序：放在 v75desc、v56tune、v69fourth、v70skill 之後）
// ============================================================
const SK97 = {
  SET: {
    // 偏強：倍率調低
    // v101（2026-12-14）：胡九娘再弱一點點（原本 2.05、1.15）
    // 玄塵的五雷正法、天罡雷陣 v101 調成 1.25、0.8，v102 照使用者的意思改回 1.3、0.85（改成對殭屍、鬼魅弱一點，見 v102tune.js）
    // v156（2026-12-19 使用者要求）：五雷正法 1.3→1.4、天罡雷陣 0.85→1.0（對殭屍、鬼魅的加成不動）
    'xuan|五雷正法': { mul: 1.4 },
    'xuan|天罡雷陣': { mul: 1.0 },
    'jiu|狐火': { mul: 1.95 },
    'jiu|狐火燎原': { mul: 1.1 },
    'tie|破甲錘': { mul: 1.35 },
    'tie|隕鐵開天錘': { mul: 1.1 },
    'tie|趁熱打鐵': { 'fx69.hot': 1.07 },
    'mo|符墨': { mul: 2.0 },
    'yan|萬劍歸宗': { mul: 1.7, converge: 2.5 },
    'yan|無名一劍': { mul: 3.0 },
    'miao|藤蔓纏繞': { mul: 1.2 },
    'shenyan|鐵尺鎖拿': { mul: 2.1 },
    // 治療型：回復量加大
    // v151（2026-12-19 作者決定，docs/平衡套用-2026-12-19.md）：夥伴評比墊底的五位（白芷、阿蓮、甜姑、海若、慧明禪師）
    //   和顧曲、謝夫、金鈴，輔助招式的數字再加強，目標是接近平均（金鈴沒有輔助招式，加強兩招刀法）
    'sunpo|薑母茶': { base: 32, mul: 0.85 },
    'sunpo|陳年老茶': { 'fx69.tea.hp': 0.05 },
    'baizhi|銀針回春': { base: 50, mul: 1.4 },
    'baizhi|回魂針': { pct: 0.9 },
    'baizhi|妙手仁心': { 'fx.potion': 1.6 },
    'lian|藥膳': { base: 50, mul: 1.3 },
    'lian|提神藥湯': { amt: 0.42 },
    'tiangu|桂花糖水': { base: 50, mul: 1.4 },
    'tiangu|及時糖水': { 'fx69.sweet.p': 0.9 },
    'haire|潮聲': { base: 45, mul: 1.2 },
    'haire|歸航燈': { 'fx69.lamp.p': 0.9, 'fx69.lamp.pct': 0.5 },
    'huiming|甘露齋湯': { base: 50, mul: 1.2 },
    'huiming|醍醐灌頂': { ward: 0.76 },
    'guqu|破陣樂': { amt: 0.25 },
    'guqu|十面埋伏': { wk69: 0.65 },
    'xiefu|木甲傀儡': { 'fx69.puppet': 0.6 },
    // 中下段：倍率或加成調高
    'hongxiao|劍器舞': { amt: 0.3 },
    // 2026-12-21（作者決定，docs/完整戰鬥平衡報告-2026-12-20.md 第七節）：陸小七、槐伯、金鈴、謝夫、呂布、阿牛的攻擊招式加強
    'xiaoqi|飛刀': { mul: 2.88 },   // 2.3 → 2.88
    'xiaoqi|漫天花雨': { mul: 4.5 },   // 3.6 → 4.5
    'aishan|彎刀旋舞': { mul: 1.9 },
    'laohuai|放蜂': { mul: 2.21 },   // 1.7 → 2.21
    'shan|崩山拳': { mul: 2.6 },
    'qiushui|漁叉': { mul: 2.4 },
    'qiushui|拋網': { mul: 1.25 },
    'jinling|金鈴快刀': { mul: 3.77 },   // v151：2.5 → 2.9；2026-12-21：→ 3.77
    'jinling|庖丁解牛': { mul: 3.64 },   // v151：2.4 → 2.8；2026-12-21：→ 3.64
    'xiefu|蒸汽過載': { mul: 2.88 },   // 2026-12-21：2.3 → 2.88
    'lubu|方天畫戟': { mul: 1.68 },   // 2026-12-21：1.4 → 1.68（battle-08 v56 那一段改成群體 1.4）
    'lubu|轅門射戟': { mul: 4.2 },   // 2026-12-21：3.9 → 4.2（作者定的數字）
    'aniu|過肩摔': { mul: 2.47 },   // 2026-12-21：1.9 → 2.47
    'ruyan|驚堂木': { mul: 1.7 },
  },
  TXT: {
    'tie|趁熱打鐵': [['+12%', '+7%']],
    'baizhi|回魂針': [['五成', '九成']],
    'baizhi|妙手仁心': [['+30%', '+60%']],
    'lian|提神藥湯': [['三成', '四成']],
    'haire|歸航燈': [['四分之一', '一半']],
    'huiming|醍醐灌頂': [['-15%', '-24%']],
    'guqu|破陣樂': [['+18%', '+25%']],
    'guqu|十面埋伏': [['-25%', '-35%']],
    'hongxiao|劍器舞': [['+15%', '+30%']],
    'xiaoqi|漫天花雨': [['每次 ×0.7', '每次 ×0.9']],
  },
  get(o, path) { return path.split('.').reduce((a, k) => (a == null ? a : a[k]), o); },
  put(o, path, v) {
    const ks = path.split('.'), last = ks.pop();
    let a = o;
    for (const k of ks) { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; a = a[k]; }
    a[last] = v;
  },
  // 換掉說明裡第一個等於舊倍率的「×N」
  swap(text, o, n) {
    if (typeof text !== 'string') return text;
    const t = Number.isInteger(n) ? n.toFixed(1) : String(+n.toFixed(2));
    let done = false;
    return text.replace(/×(\d+(?:\.\d+)?)/g, (m, x) => (!done && Math.abs(parseFloat(x) - o) < 1e-9 ? (done = true, '×' + t) : m));
  },
  find(id, name) { return ((typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id] && CHAR_SKILLS[id].skills) || []).find(x => x.name === name); },
  apply() {
    if (typeof CHAR_SKILLS === 'undefined') return 0;
    let n = 0;
    for (const key of new Set([...Object.keys(SK97.SET), ...Object.keys(SK97.TXT)])) {
      const [id, name] = key.split('|');
      const s = SK97.find(id, name);
      if (!s || s.sk97) continue;
      s.sk97 = {};
      const row = typeof DESC75 !== 'undefined' ? DESC75[key] : null;
      const fix = (f) => { if (row) { row[0] = f(row[0]); row[1] = f(row[1]); } if (typeof s.desc === 'string') s.desc = f(s.desc); };
      const set = SK97.SET[key] || {};
      for (const path in set) {
        const o = SK97.get(s, path), v = set[path];
        s.sk97[path] = o;
        SK97.put(s, path, v);
        if ((path === 'mul' || path === 'converge') && typeof o === 'number' && typeof v === 'number') fix(t => SK97.swap(t, o, v));
      }
      for (const [a, b] of (SK97.TXT[key] || [])) fix(t => (typeof t === 'string' ? t.split(a).join(b) : t));
      n++;
    }
    if (typeof Desc75 !== 'undefined' && Desc75.apply) Desc75.apply();
    return n;
  },
};
SK97.apply();
// 有些技能等到 load 才補上，這裡再套一次（已經改過的會跳過），排在 v75desc 的 load 之前
if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(() => { try { SK97.apply(); } catch (e) { console.error(e); } }, 10));

;
// ===== [v99quarry.js] 後山礦坑一周目的建議等級改成 1～40（五層 1、8、19、30、40，`QUARRY99.FLOOR`），妖物跟著… =====
// 用途：後山礦坑一周目的建議等級改成 1～40（五層 1、8、19、30、40，`QUARRY99.FLOOR`），妖物跟著往上（`QUARRY99.MOB`，赤鱗蜥王 `QUARRY99.STORY`），熔岩石魔 Lv40（v103 從 42 改成 40；炎魂 Lv37）、一周目倍率 0.5（`QUARRY99.TUNE`，寫進 `LV97.TUNE`）；二三周目不變：礦坑樓層的 lv 換成 getter（二周目起用以前的一周目等級算），`LV72.map` 對礦坑先用 `QUARRY99.back` 換回以前的一周目等級再換算；圖鑑上的等級跟著重算
// ============================================================
//  v99：後山礦坑的建議等級改成 1～40，熔岩石魔微加強（只動一周目，2026-12-14）
//  ・五層的建議等級：1、8、19、30、40（以前 1、6、15、23、31）
//  ・每層的妖物跟著往上（QUARRY99.MOB），救姜鐵兒那一戰的赤鱗蜥王跟著地底暗河往上（QUARRY99.STORY）
//  ・熔岩石魔 Lv40（以前 37；v99 先調成 42，v103 照使用者的意思改成 40），開場的小兵跟著頭目變成 Lv34；一周目的強弱倍率改成 QUARRY99.TUNE
//  ・炎魂 Lv37（v99 先調成 40，v103 照使用者的意思改成 37）
//  ・二三周目照舊：二三周目的等級是從一周目的等級照比例換算的（v72 的 LV72.map，v97 換過表）。
//    礦坑的換算先把新的一周目等級換回以前的等級（QUARRY99.back）再算，二三周目的樓層、妖物等級一級都沒變
//  ・圖鑑上的等級（最早遇得到的那一層）跟著新的等級重算
//  （載入順序：放在 index.html 最後，v72boss、v97boss 都已經載入）
// ============================================================
const QUARRY99 = {
  FLOOR: { q1: 1, q2: 8, q3: 19, q4: 30, q5: 40 },
  MOB: {
    q1: { rat: 1, bat: 4 },
    q2: { bat: 6, beetle: 13 },
    q3: { lizard: 19, cavelizard: 19, beetle: 19 },   // v126：地脈蜥跟熒光菌妖同級（以前的一周目等級都是 27，二三周目的換算不變）
    q4: { crystalgolem: 30, scorpion: 32, lavalizard: 36, emberling: 37 },   // v103：炎魂 40 → 37
  },
  STORY: { cavelord: 21 },
  BOSS: 40,   // v103：42 → 40
  TUNE: [0.5, 0.5],
  old: {},     // 樓層 id → 以前的一周目建議等級
  inv: [],     // [新的等級, 以前的等級]，照新的等級排好；二三周目換算用
  // 新的一周目等級換回以前的一周目等級（中間照比例內插，超過頭尾就照差距平移）
  back(L) {
    const T = QUARRY99.inv;
    if (!T.length || !Number.isFinite(L)) return L;
    if (L <= T[0][0]) return L - T[0][0] + T[0][1];
    for (let i = 1; i < T.length; i++) {
      const [a, x] = T[i - 1], [b, y] = T[i];
      if (L <= b) return b === a ? y : x + (y - x) * (L - a) / (b - a);
    }
    const [a, x] = T[T.length - 1];
    return x + (L - a);
  },
};

(function () {
  if (typeof DUNGEONS === 'undefined' || typeof ENEMIES === 'undefined' || !DUNGEONS.quarry) return;
  const Q = QUARRY99, A = DUNGEONS.quarry;
  const cyc = () => (typeof LV72 !== 'undefined' ? LV72.cyc() : Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1));
  const pairs = [];

  // ---------- 妖物 ----------
  for (const f of A.floors) {
    const T = f && !f.c3 && Q.MOB[f.id];
    if (!T || f._q99) continue;
    f.enemies = (f.enemies || []).map((e) => {
      const id = Array.isArray(e) ? e[0] : e, d = ENEMIES[id];
      if (!d || d.boss || T[id] == null) return e;
      const L0 = Array.isArray(e) ? e[1] : d.L;
      pairs.push([T[id], L0]);
      return Array.isArray(e) ? [id, T[id]].concat(e.slice(2)) : [id, T[id]];
    });
  }
  for (const id in Q.STORY) if (ENEMIES[id]) { pairs.push([Q.STORY[id], ENEMIES[id].L]); ENEMIES[id].L = Q.STORY[id]; }

  // ---------- 樓層的建議等級 ----------
  // 一周目用新的；二周目以後用以前的一周目等級照 v72 的表換算（不經過下面的 back）
  let map0 = null;
  for (const f of A.floors) {
    if (!f || f.c3 || f._q99 || Q.FLOOR[f.id] == null) continue;
    f._q99 = true;
    const old = f.lv;   // 載入時還沒有存檔，取到的是一周目的等級
    Q.old[f.id] = old;
    Object.defineProperty(f, 'lv', {
      get() { return cyc() < 2 ? Q.FLOOR[f.id] : map0 ? map0.call(LV72, 'quarry', old) : old; },
      set(v) { Q.FLOOR[f.id] = v; },
      enumerable: true, configurable: true,
    });
  }

  // ---------- 二三周目的換算 ----------
  pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  Q.inv = pairs.filter((p, i) => !i || p[0] !== pairs[i - 1][0] || p[1] !== pairs[i - 1][1]);
  if (typeof LV72 !== 'undefined' && LV72.map && !LV72._q99) {
    LV72._q99 = true;
    map0 = Layers.below('LV72.map', 'v99quarry', LV72);
    Layers.add('LV72.map', 'v99quarry', function (area, L, c) {
      const cc = c != null ? c : LV72.cyc();
      if (area === 'quarry' && cc >= 2) return map0.call(this, area, Q.back(L), cc);
      return map0.apply(this, arguments);
    }, LV72);
  }

  // ---------- 頭目 ----------
  if (ENEMIES.lavagolem) ENEMIES.lavagolem.L = Q.BOSS;
  if (typeof LV97 !== 'undefined' && LV97.TUNE && LV97.TUNE.lavagolem) LV97.TUNE.lavagolem[1] = Q.TUNE.slice();

  // ---------- 圖鑑上的等級：一周目祕境裡最早遇得到的那一層 ----------
  const ids = new Set();
  for (const k in Q.MOB) for (const id in Q.MOB[k]) ids.add(id);
  const areas = typeof LV39 !== 'undefined' ? LV39.c1areas : ['quarry'];
  for (const id of ids) {
    let m = Infinity;
    for (const a of areas) for (const f of (DUNGEONS[a] && DUNGEONS[a].floors) || []) {
      if (!f || f.c3) continue;
      for (const e of f.enemies || []) if ((Array.isArray(e) ? e[0] : e) === id) m = Math.min(m, Array.isArray(e) ? e[1] : ENEMIES[id].L);
    }
    if (Number.isFinite(m) && ENEMIES[id] && !ENEMIES[id].c3) ENEMIES[id].L = m;
  }
})();

;
// ===== [v99hp.js] 一般妖物、異種的生命不再比那一帶的頭目高：帶頭的最多頭目的 `HP99.RN`（一半）、異種和精英最多 `HP99.… =====
// 用途：一般妖物、異種的生命不再比那一帶的頭目高：帶頭的最多頭目的 `HP99.RN`（一半）、異種和精英最多 `HP99.RE`（四分之三），同夥最多四分之一；每一帶照最耐打的那一隻算一個縮放（`HP99.Z` 的 kn、ke，誰比較耐打的順序不變），再加一道上限（劇情精英戰只照這道，不跟著縮）；生命被縮的攻擊乘縮放的 −`HP99.ATK`（0.3）次方；越級懲罰照舊疊上；頭目、小兵、比武不動。包 `Explore.passiveAuras`（load 後 700ms，最外面）；表由 docs/怪物生命-工具/measure.js 產生
// ============================================================
//  v99：一般妖物、異種的生命不再比那一帶的頭目高（2026-12-14）
//  ・以前一般妖物的生命有好幾層加成（v56mob 照等級、v84mob、異種 ×1.8×1.3），頭目的生命卻被 LV97.TUNE 壓低，
//    二三周目幾乎每座祕境都有異種比頭目耐打，一般妖物也常有頭目的六、七成
//  ・現在的規矩：一群妖物的生命加起來不超過那一帶的頭目一隻
//      帶頭的一般妖物最多是頭目的 RN（一半；同夥本來就只有一般妖物的一半，最多兩隻）
//      異種、精英最多是頭目的 RE（四分之三；帶的同夥最多一隻）
//  ・「一帶」是同一座祕境裡，到下一個頭目那一層為止的樓層（三周目深層算在深層頭目那一帶）
//  ・做法：每一帶照最耐打的那一隻算出一個縮放（Z 表的 kn、ke），那一帶的妖物生命都乘上它，
//    原本誰比較耐打還是誰比較耐打；另外再設一道上限（劇情裡的精英戰只照這道上限，不跟著縮）
//  ・生命被縮的妖物，攻擊乘上（縮放）的 -ATK 次方，戰鬥不會因為變短而差太多
//  ・越級懲罰照舊疊上去（上限跟著懲罰放大）
//  ・頭目、頭目的小兵、比武都不動
//  ・Z 表由 docs/怪物生命-工具/measure.js --table 產生。改了妖物或頭目的等級、倍率，要重跑一次換掉這張表
//  ・在 passiveAuras 最外面、其他層都算完之後套上（load 後再包）
// ============================================================
const HP99 = {
  RN: 0.5, RE: 0.75,
  ATK: 0.3,   // 試過 0、0.3、0.5、1；0.3 的掉血、倒下次數跟改之前最接近
  off: false,   // 量測工具關掉縮放用
  // [樓層, 那一帶頭目的生命（三人隊）, 一般妖物的縮放, 異種的縮放]
  Z: {
    1: [
      ['q1 q2 q3 q4 q5', 820, 0.96, 0.64],   // 後山礦坑・熔岩石魔（v117：一周目礦坑的妖物照舊，這一列不換）
      ['g1 g2 g3 g4 g5 g6', 2279, 1, 1],   // 荒山古墓・殭屍王
      ['f1 f2 f3 f4 f5', 1763, 1, 0.56],   // 狐仙古林・玄尾妖狐
      ['j1 j2 j2b j3', 2105, 1, 0.65],   // 孤峰劍冢・無名劍魄
      ['x1 x2 x2b x3', 2706, 1, 0.88],   // 摘星台・天狼星獸
      ['w1 w2 w2b w3', 3648, 1, 0.79],   // 流霞仙島・流霞蛟王
    ],
    2: [
      // 二周目以後：頭目生命照「含變身的總生命」算（兩階段 ×1.47、司歲三階段 ×1.745，measure.js 預設）
      ['q1 q2 q3 q4 q5', 4194, 1, 0.85],   // 後山礦坑・熔岩石魔
      ['g1 g2 g3 g4 g5 g6', 4919, 1, 1],   // 荒山古墓・殭屍王
      ['f1 f2 f3 f4 f5', 3197, 0.98, 0.62],   // 狐仙古林・玄尾妖狐
      ['y1 y2 y2b y3', 5485, 1, 1],   // 偃師地宮・偃甲巨像
      ['j1 j2 j2b j3', 3303, 0.98, 0.62],   // 孤峰劍冢・無名劍魄
      ['x1 x2 x2b x3', 4294, 1, 0.84],   // 摘星台・天狼星獸
      ['h1 h2 h2b h3', 4043, 1, 0.7],   // 虎牢古關・畫戟戰魂
      ['w1 w2 w2b w3', 4511, 1, 0.83],   // 流霞仙島・流霞蛟王
      ['gx1 gx2 gx2b gx3', 5195, 1, 0.72],   // 歸墟海眼・玄溟巨鰲
      ['jy1 jy2 jy2b jy3', 5482, 1, 0.69],   // 鏡淵・千悔魘
    ],
    3: [
      ['q1 q2 q3 q4 q5', 4251, 1, 0.84],   // 後山礦坑・熔岩石魔
      ['q6 q6b q7', 5758, 0.85, 0.55],   // 後山礦坑・燼心地龍
      ['g1 g2 g3 g4 g5 g6', 4698, 1, 0.96],   // 荒山古墓・殭屍王
      ['g7 g7b g8', 7244, 1, 0.69],   // 荒山古墓・冥河擺渡人
      ['f1 f2 f3 f4 f5', 3434, 1, 0.67],   // 狐仙古林・玄尾妖狐
      ['f6 f6b f7', 6880, 0.97, 0.77],   // 狐仙古林・玄霜木后
      ['y1 y2 y2b y3', 5282, 1, 1],   // 偃師地宮・偃甲巨像
      ['y4 y4b y5', 6693, 1, 0.68],   // 偃師地宮・萬機天樞
      ['j1 j2 j2b j3', 3393, 1, 0.63],   // 孤峰劍冢・無名劍魄
      ['j4 j4b j5', 7537, 1, 0.79],   // 孤峰劍冢・天劍遺鋒
      ['x1 x2 x2b x3', 4850, 1, 0.93],   // 摘星台・天狼星獸
      ['x4 x4b x5', 8692, 1, 0.87],   // 摘星台・隕星天狗
      ['h1 h2 h2b h3', 3738, 0.89, 0.63],   // 虎牢古關・畫戟戰魂
      ['h4 h4b h5', 8804, 1, 0.87],   // 虎牢古關・破陣鬼將
      ['w1 w2 w2b w3', 4830, 1, 0.89],   // 流霞仙島・流霞蛟王
      ['w4 w4b w5', 7932, 1, 0.77],   // 流霞仙島・九霄鸞鳥
      ['gx1 gx2 gx2b gx3', 6565, 1, 0.94],   // 歸墟海眼・玄溟巨鰲
      ['gx4 gx4b gx5', 8183, 1, 0.74],   // 歸墟海眼・沉淵古鯨
      ['jy1 jy2 jy2b jy3', 6549, 1, 0.88],   // 鏡淵・千悔魘
      ['jy4 jy4b jy5', 6299, 0.95, 0.62],   // 鏡淵・無相鏡主
      ['yq1 yq2 yq2b yq3', 7751, 1, 0.7],   // 雲海天闕・雷閣舊主
    ],
    fin: [
      ['jl1 jl2 jl3 jl4 jl5', 6519, 0.81, 1],   // 碎裂迴廊・司歲
    ],
  },
  _ix: null,
  // 樓層 id → [頭目生命, kn, ke]，照周目分（四周目以後用三周目的）
  ix() {
    if (HP99._ix) return HP99._ix;
    const ix = {};
    for (const c in HP99.Z) { ix[c] = {}; for (const [fl, B, kn, ke] of HP99.Z[c]) for (const id of fl.split(' ')) ix[c][id] = [B, kn, ke]; }
    return (HP99._ix = ix);
  },
  zone(r) {
    if (!r || r.arena || !r.area || r.area.town) return null;
    const f = r.area.floors && r.area.floors[r.fi]; if (!f) return null;
    const ix = HP99.ix();
    if (r.areaId === 'jie') return ix.fin[f.id] || null;
    const c = Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1);
    return ix[c][f.id] || null;
  },
  // 越級懲罰放大了多少（v31levels 的 Balance.tune 寫在 x.over）
  over(x) { const g = typeof BAL !== 'undefined' && BAL.gap ? BAL.gap.hp : 0; return 1 + (x && x.over > 0 ? g * x.over : 0); },
  fit(x, k, cap) {
    if (!x || x._hp99 || !(x.hpMax > 0)) return;
    x._hp99 = true;
    const m = Math.min(k, (cap * HP99.over(x)) / x.hpMax);
    if (!(m < 0.999)) return;
    x.hpMax = Math.max(1, Math.round(x.hpMax * m));
    x.hp = Math.min(x.hpMax, Math.max(1, Math.round(x.hp * m)));
    x.atk *= Math.pow(m, -HP99.ATK);
    x.hp99 = Math.round(m * 100) / 100;
  },
  apply(b, r) {
    if (HP99.off || !b || b.boss || (b.d && b.d.arena)) return;
    const z = HP99.zone(r); if (!z) return;
    // 表裡的頭目生命是三人隊 ×1.4 時量的；2026-12-21 作者把三人改成 ×1.5，一兩人的上限照舊，三人的上限跟著 ×1.5／1.4
    const B = (z[0] / 1.4) * (r.party && r.party.length > 2 ? 1.5 : 1);
    // 劇情裡的精英戰（救姜鐵兒、玄塵那種，b.after）只照上限，不跟著那一帶縮，原本調好的難度不變
    HP99.fit(b, b.after ? 1 : b.elite ? z[2] : z[1], B * (b.elite ? HP99.RE : HP99.RN));
    for (const a of b.adds || []) HP99.fit(a, z[1], B * HP99.RN * 0.5);
  },
};

(function () {
  if (typeof Explore === 'undefined' || typeof window === 'undefined') return;
  const hook = () => {
    if (Explore._hp99) return;
    Explore._hp99 = true;
    const pa0 = Layers.below('Explore.passiveAuras', 'v99hp', Explore);
    Layers.add('Explore.passiveAuras', 'v99hp', function (b) {
      const out = pa0.apply(this, arguments);
      try { HP99.apply(b, Explore.run); } catch (e) { if (typeof console !== 'undefined') console.warn('v99hp', e); }
      return out;
    }, Explore);
  };
  // 其他檔案有的在 load 之後才包 passiveAuras：等它們都包完再包，才會排在最外面
  Boot.onLoad(() => setTimeout(hook, 700));
})();

;
// ===== [v100pot.js] 外出用的藥：出發設定的「藥品」五個框＋自動（`Pot100.slots`／`setSlot`，存在 `G.carry… =====
// 用途：外出用的藥：出發設定的「藥品」五個框＋自動（`Pot100.slots`／`setSlot`，存在 `G.carry100`）、「引怪」一行打開異香丹（遇到異種 ×3，包 `Elite86.chance`）、引獸散（遇到妖物 ×1.5，包 `Explore.encRate`），出發時服下（`Pot100.takeOut`）；行軍散、健步丸、神行丹回一位夥伴的體力、夜晚服丹能吃（v102 起也能帶出門，見 v102out.js），藥鋪每天只進幾份（`G.staShop100`）；金創藥、回春丹、還陽散降價（`POT100.price`）；沒帶的藥出門時收進 `G.potStash100`，回來放回
// ============================================================
//  v100：外出用的藥（引怪的藥、體力藥、出門帶藥的上限、藥鋪價格）
//  ・異香丹（稀世）：這一趟遇到異種的機會變成三倍；引獸散（珍品）：這一趟遇到妖物的機會變高
//    在出發設定的「引怪」那一行打開，出發時服下一顆，效果到今晚結束
//    引獸散藥鋪買得到；異香丹在魄商店換（每一輪最多五顆，v102 從三顆改成五顆），夜行貨郎的擔子裡也偶爾有
//  ・行軍散、健步丸、神行丹：回一位夥伴的體力，只能在夜晚的「服丹」吃；探索的道具欄不再出現
//    價錢變貴（95／220／440）、配方改用比較稀有的藥草，藥鋪每天只進幾份（神行丹不一定有）
//  ・出門最多帶五種藥：出發設定的「藥品」是五個框，點框挑藥；最旁邊的「自動」照種類自動挑
//    沒帶的藥這一趟用不到，先收在客棧（G.potStash100），回來就放回去；路上撿到的藥，帶的還不到五種才收進藥囊
//    能帶的是夜探用得到的藥：補生命、真氣、救人的藥和配的藥；比武不算
//  ・藥鋪的金創藥、回春丹、還陽散照原本的價錢；改成藥材變貴，自己配是買的五到七成
//    田園的藥材種子跟著漲；用到藥材的菜，多出來的材料錢 ×1.5 加進售價
//  ・explore.js 的 Explore.encRate（埋伏、探索遇敵的機會）在這裡包上引獸散
//  （載入順序：放在 v48gear、v56exp、v65barter、v86elite 之後）
// ============================================================
const POT100 = {
  scent: 'yixiang', lure: 'yinshou',
  scentMul: 3,                    // 異香丹：遇到異種的機會 ×3
  lureMul: 1.5, lureMax: 0.95,    // 引獸散：遇到妖物的機會 ×1.5，最多 95%
  carry: 5,                       // 出門最多帶幾種藥
  soul: { cost: 40, per: 5 },     // 魄商店：異香丹 40 魄一顆，每一輪最多 5 顆（v102：原本 3 顆）
  // 體力藥：一位夥伴的體力、藥鋪價錢、配方
  sta: {
    xingjun:  { sta: 30,  price: 95,  ing: { gancao: 1, bohe: 1, huangqi: 1 } },
    jianbu:   { sta: 70,  price: 220, ing: { tianma: 1, huangqi: 1, danggui: 1 } },
    shenxing: { sta: 150, price: 440, ing: { shouwu: 1, tianma: 1, qixing: 1 } },
  },
  // 藥鋪每天進的體力藥：[最少, 最多, 有貨的機會]
  stock: { xingjun: [1, 2, 1], jianbu: [1, 1, 0.6], shenxing: [1, 1, 0.3] },
  // 藥鋪價錢：金創藥、回春丹、還陽散照原本的價錢（第一次調整降過價，使用者覺得太便宜，改回來）
  price: {},
  // 藥材價錢：自己配是藥鋪價錢的五到七成（金創藥 29／45、回春丹 73／140、還陽散 184／260、體力藥都是七成）
  herb: { gancao: 18, bohe: 15, aicao: 14, jinyin: 22, danggui: 34, huangqi: 34, shouwu: 75, tianma: 85, qiye: 90, changpu: 75, qixing: 150, longxue: 240 },
  dishAdd: 1.5,   // 用到藥材的菜：多出來的材料錢 ×1.5 加進售價
  // 自動挑藥：先各挑一種（單人補血、全隊補血、救人、真氣、配的藥），還有空位再照順序補
  group: [
    ['xuming', 'pill', 'salve'],
    ['elixir', 'yulu', 'ganlin'],
    ['revive'],
    ['qielixir', 'qidew', 'qipill'],
    ['taiyi', 'jinshen', 'tiangang', 'xuangui', 'lieyang', 'baicao', 'qingxin', 'jingang', 'longhu', 'xingshen', 'hushen', 'dali', 'jiedu'],
  ],
  order: ['elixir', 'revive', 'xuming', 'yulu', 'ganlin', 'pill', 'qielixir', 'qidew', 'salve', 'qipill',
    'taiyi', 'jinshen', 'tiangang', 'xuangui', 'lieyang', 'baicao', 'qingxin', 'jingang', 'longhu', 'xingshen', 'hushen', 'dali', 'jiedu'],
};

if (typeof POTIONS !== 'undefined') {
  POTIONS[POT100.scent] = { name: '異香丹', tier: 4, night100: 'scent', desc: '這一趟遇到異種的機會大很多' };
  POTIONS[POT100.lure] = { name: '引獸散', tier: 3, night100: 'lure', price: 260, desc: '這一趟更容易遇到妖物' };
  // 體力藥：改成一位夥伴，夜晚服用
  for (const k in POT100.sta) if (POTIONS[k]) { const s = POT100.sta[k]; Object.assign(POTIONS[k], { sta: s.sta, sta100: true, price: s.price, desc: `一位夥伴的體力 +${s.sta}（夜晚服用）` }); }
  for (const k in POT100.price) if (POTIONS[k]) POTIONS[k].price = POT100.price[k];
}
if (typeof BREWS !== 'undefined') for (const b of BREWS) if (POT100.sta[b.id]) b.ing = Object.assign({}, POT100.sta[b.id].ing);
// 藥材變貴；田園的藥材種子照同樣的倍數漲；用到藥材的菜跟著漲價，免得藥膳賠錢
(function () {
  if (typeof INGREDIENTS === 'undefined') return;
  const old = {};
  for (const k in POT100.herb) if (INGREDIENTS[k] && Number.isFinite(INGREDIENTS[k].price)) { old[k] = INGREDIENTS[k].price; INGREDIENTS[k].price = POT100.herb[k]; }
  if (typeof CROPS !== 'undefined') for (const c of Object.values(CROPS)) if (c.herb && old[c.item]) c.seed = Math.max(1, Math.round(c.seed * POT100.herb[c.item] / old[c.item]));
  if (typeof RECIPES !== 'undefined') for (const r of RECIPES) {
    if (!r.ing || !Number.isFinite(r.price)) continue;
    let d = 0; for (const k in r.ing) if (old[k] != null) d += (POT100.herb[k] - old[k]) * r.ing[k];
    if (d > 0) r.price = Math.round(r.price + d * POT100.dishAdd);
  }
  if (typeof Cookbook !== 'undefined' && Cookbook.build) try { Cookbook.build(); } catch (e) { Dbg.err(e); }
})();

const Pot100 = {
  have(k) { return (typeof G !== 'undefined' && G && G.potions && G.potions[k]) || 0; },
  night() { return typeof Game !== 'undefined' && Game.phase === 'night'; },
  key() { return `${(G && G.cycle) || 1}:${G ? G.day : 0}`; },
  // 今晚吃過哪一種
  on(kind) { const t = G && G.tonight100; return !!(t && t.key === Pot100.key() && t[kind]); },
  staKeys() { return Object.keys(POT100.sta).filter(k => POTIONS[k]); },
  nightKeys() { return [POT100.scent, POT100.lure]; },
  any() { return Pot100.staKeys().some(k => Pot100.have(k) > 0); },
  icon(k, s) { return typeof I38 !== 'undefined' && I38.img ? I38.img('pot:' + k, s || 22, 'in38') : (typeof UI !== 'undefined' && UI.potionIcon ? UI.potionIcon(k) : ''); },

  // —— 體力藥：一位夥伴 ——
  useSta(id, k) {
    const c = G.companions[id], p = POTIONS[k];
    if (!c || !p || !p.sta || !Pot100.night() || Pot100.have(k) < 1) return 0;
    const add = Math.min(p.sta, State.maxSta(id) - c.stamina);
    if (!(add > 0.5)) return 0;
    G.potions[k] -= 1;
    State.restore(id, add);
    return Math.round(add);
  },
  // —— 今晚的藥（出發時服下） ——
  useNight(k) {
    const p = POTIONS[k], kind = p && p.night100;
    if (!kind || Pot100.have(k) < 1 || Pot100.on(kind)) return false;
    G.potions[k] -= 1;
    const t = G.tonight100 && G.tonight100.key === Pot100.key() ? G.tonight100 : (G.tonight100 = { key: Pot100.key() });
    t[kind] = 1;
    return true;
  },

  // —— 服丹視窗多一段「體力」 ——
  row(k, btn) {
    const p = POTIONS[k], n = Pot100.have(k);
    const ic = typeof UI.potionIcon === 'function' ? UI.potionIcon(k) : '';
    const badge = typeof Tier !== 'undefined' && Tier.badge ? Tier.badge(Tier.potion(k)) : '';
    return `<div class="shop-item potion-item pill48-row ${n ? '' : 'none'}">${ic}<div><b>${p.name}</b>${badge}<small>體力 +${p.sta}・持有 ${n}</small></div>${btn}</div>`;
  },
  section(id) {
    const c = G.companions[id], night = Pot100.night();
    const mx = State.maxSta(id), now = Math.round(c.stamina), full = c.stamina >= mx - 0.5;
    const sta = Pot100.staKeys().filter(k => Pot100.have(k) > 0);
    if (!sta.length) return '';
    return `<h3 class="exp56-h">體力</h3><p class="pill48-now">體力 <b>${now}</b> / ${mx}${night ? '' : '　<small>晚上才能服用</small>'}</p>
      <div class="shop-list pill48-list">${sta.map(k => Pot100.row(k, `<button class="btn sm" data-act="sta100" data-id="${id}" data-k="${k}" ${night && !full ? '' : 'disabled'}>${full ? '已滿' : '服用'}</button>`)).join('')}</div>`;
  },

  // —— 出門帶的藥 ——
  // 夜探用得到的藥（補生命、真氣、救人、配的藥）
  carryable(k) {
    const p = POTIONS[k];
    return !!(p && !p.hpUp && !p.sta && !p.exp56 && !p.night100 && (p.heal || p.qi || p.revive || p.reviveAll || p.brew || p.qd170 || p.doll189));   // v170：奇袋鈴也能帶；v189：替劫木偶也要佔一格
  },
  owned() {
    const all = new Set([...POT100.order, ...Object.keys((G && G.potions) || {})]);
    return [...all].filter(k => Pot100.carryable(k) && Pot100.have(k) > 0);
  },
  autoPick() {
    const own = Pot100.owned().filter(k => !POTIONS[k].noAuto), out = [];   // v170：奇袋鈴這種要自己放進框的不自動挑
    for (const g of POT100.group) { const k = g.find(x => own.includes(x)); if (k && out.length < POT100.carry) out.push(k); }
    for (const k of [...POT100.order, ...own]) if (out.length < POT100.carry && own.includes(k) && !out.includes(k)) out.push(k);
    return out;
  },
  cfg() {
    if (!G.carry100 || typeof G.carry100 !== 'object' || !Array.isArray(G.carry100.pick)) G.carry100 = { auto: true, pick: [] };
    if (!G.carry100.use || typeof G.carry100.use !== 'object') G.carry100.use = {};
    return G.carry100;
  },
  // 五個框：每一格放哪一種（null 是空格）
  slots() {
    const c = Pot100.cfg(), out = [];
    const src = c.auto ? Pot100.autoPick() : c.pick;
    const seen = new Set();
    for (let i = 0; i < POT100.carry; i++) {
      const k = src[i];
      if (k && Pot100.carryable(k) && Pot100.have(k) > 0 && !seen.has(k)) { out.push(k); seen.add(k); } else out.push(null);
    }
    return out;
  },
  // 這次要帶的藥
  picks() { return Pot100.slots().filter(Boolean); },
  // 第 i 格換成 k（k 已經在別格就對調；k 是空字串就清空）
  setSlot(i, k) {
    const c = Pot100.cfg(), s = Pot100.slots();
    i = Math.max(0, Math.min(POT100.carry - 1, +i || 0));
    if (k && !(Pot100.carryable(k) && Pot100.have(k) > 0)) return false;
    const j = k ? s.indexOf(k) : -1;
    if (j >= 0 && j !== i) s[j] = s[i];
    s[i] = k || null;
    c.pick = s; c.auto = false;
    return true;
  },
  setAuto() { const c = Pot100.cfg(); c.auto = true; c.pick = []; },
  // 出門：沒帶的藥先收起來
  stash() {
    Pot100.unstash();
    const keep = new Set(Pot100.picks()), st = {};
    for (const k of Pot100.owned()) if (!keep.has(k)) { st[k] = G.potions[k]; G.potions[k] = 0; }
    G.potStash100 = st;
    G.carryNow100 = [...keep];
  },
  // 回來：放回去
  unstash(g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    if (!g) return;
    const st = g.potStash100;
    if (st && typeof st === 'object') { g.potions = g.potions || {}; for (const k in st) { const n = Number(st[k]); if (Number.isFinite(n) && n > 0) g.potions[k] = (g.potions[k] || 0) + n; } }
    g.potStash100 = null; g.carryNow100 = null;
  },
  // 路上撿到的藥：帶的還不到五種才收進藥囊，不然先收著
  pickUp(k) {
    const cur = G.carryNow100;
    if (!Array.isArray(cur) || !Pot100.carryable(k) || cur.includes(k)) return true;
    if (cur.length < POT100.carry) { cur.push(k); return true; }
    return false;
  },

  // —— 引怪的藥：出發設定裡打開，出發時服下 ——
  useOn(k) { const u = Pot100.cfg().use; return !!u[k] && Pot100.have(k) > 0; },
  toggleUse(k) { const u = Pot100.cfg().use; if (Pot100.have(k) < 1) { u[k] = false; return; } u[k] = !u[k]; },
  // 出發時：打開的那幾種各吃一顆（今晚已經有效的不再吃）。回傳吃掉的，出不了門時要還回去
  takeOut() {
    const got = [];
    for (const k of Pot100.nightKeys()) {
      const kind = POTIONS[k] && POTIONS[k].night100;
      if (Pot100.useOn(k) && !Pot100.on(kind) && Pot100.useNight(k)) got.push(k);
    }
    return got;
  },
  giveBack(got) {
    for (const k of got || []) {
      G.potions[k] = (G.potions[k] || 0) + 1;
      const t = G.tonight100; if (t && t.key === Pot100.key()) delete t[POTIONS[k].night100];
    }
  },

  // —— 出發設定的兩行 ——
  slotsHTML() {
    const s = Pot100.slots(), auto = Pot100.cfg().auto, any = Pot100.owned().length > 0;
    const cells = s.map((k, i) => k
      ? `<button class="pc100-slot set" data-act="pot100pick" data-i="${i}" title="${U.esc(POTIONS[k].name + '：' + (POTIONS[k].desc || ''))}">${Pot100.icon(k, 22)}<i>${G.potions[k]}</i></button>`
      : `<button class="pc100-slot" data-act="pot100pick" data-i="${i}" ${any ? '' : 'disabled'} title="${any ? '選一種藥' : '可到「採買」的藥鋪購買'}" aria-label="選一種藥">＋</button>`).join('');
    return `<div class="p33-row pc100-row"><span class="p33-k">藥品</span><span class="p33-v pc100-v">${cells}<button class="fchip pc100-auto ${auto ? 'on' : ''}" data-act="pot100auto" title="照種類自動挑">自動</button></span></div>`;
  },
  lureHTML() {
    const ks = Pot100.nightKeys().filter(k => POTIONS[k]);
    const b = ks.map(k => {
      const n = Pot100.have(k), kind = POTIONS[k].night100, done = Pot100.on(kind), on = done || Pot100.useOn(k);
      const tip = done ? '今晚已經服過' : n ? `出發時服下一顆：${POTIONS[k].desc}` : '沒有';
      return `<button class="fchip pc100-lure ${on ? 'on' : ''}" data-act="lure100" data-k="${k}" ${n || done ? '' : 'disabled'} ${done ? 'data-done="1"' : ''} title="${U.esc(tip)}">${Pot100.icon(k, 16)}${POTIONS[k].name}<small>${done ? '今晚有效' : '×' + n}</small></button>`;
    }).join('');
    return `<div class="p33-row pc100-row"><span class="p33-k">引怪</span><span class="p33-v pc100-v">${b}</span></div>`;
  },
  // 選藥的畫面
  pickHTML(i) {
    const s = Pot100.slots(), cur = s[i];
    const own = Pot100.owned();
    const ord = [...POT100.order, ...own].filter((k, j, a) => own.includes(k) && a.indexOf(k) === j);
    const badge = (k) => (typeof Tier !== 'undefined' && Tier.badge && Tier.potion ? Tier.badge(Tier.potion(k)) : '');
    const opt = (k) => {
      const at = s.indexOf(k);
      return `<button class="pc100-opt ${k === cur ? 'on' : ''}" data-act="pot100set" data-i="${i}" data-k="${k}">${Pot100.icon(k, 24)}<span><b>${POTIONS[k].name}</b>${badge(k)}<small>${U.esc(POTIONS[k].desc || '')}・×${G.potions[k]}${at >= 0 && at !== i ? `・在第 ${at + 1} 格` : ''}</small></span></button>`;
    };
    return `<h2>第 ${+i + 1} 格帶什麼藥？</h2><p class="hint">一種藥只放一格，選了別格的藥會跟這一格對調。</p>
      <div class="pc100-grid"><button class="pc100-opt pc100-none ${cur ? '' : 'on'}" data-act="pot100set" data-i="${i}" data-k=""><span><b>空著</b></span></button>${ord.map(opt).join('')}</div>`;
  },
  openPick(i) {
    const S = Explore.sel; if (!S || !S.area) return;
    UI.modal(Pot100.pickHTML(i), [{ text: '返回', fn: () => Explore.openMates(S.area) }], { wide: true, cls: 'pc100-modal' });
  },

  // —— 藥鋪每天進的體力藥 ——
  staStock() {
    const k = Pot100.key();
    if (!G.staShop100 || G.staShop100.key !== k) {
      const n = {};
      for (const id in POT100.stock) { const [a, b, p] = POT100.stock[id]; n[id] = Math.random() < p ? a + Math.floor(Math.random() * (b - a + 1)) : 0; }
      G.staShop100 = { key: k, n };
    }
    return G.staShop100.n;
  },
};
if (typeof window !== 'undefined') window.Pot100 = Pot100;

// —— 圖示 ——
(function () {
  if (typeof ICON38 === 'undefined' || typeof Icon51 === 'undefined' || !Icon51.renderSpec) return;
  const { star4, fxGlint, renderSpec } = Icon51;
  // 異香丹：紫色丹丸，冒出兩縷香煙
  const scent = [(P) => {
    P.e(12, 15, 7, 7, 'a');
    P.e(12, 15, 4.6, 4.6, 'b', true);
    star4(P, 12, 15, 3, 'y');
    P.l(9, 7.4, 7.6, 3, 'c', 1.2, true).l(13.6, 7, 15.4, 2.4, 'c', 1.2, true);
    P.d(8, 10.6, 'w', 2, 2);
  }, { a: '#8a4cc8', b: '#c08ae8', c: '#e6d2f6' }, fxGlint([[16, 9]], '#f6e8ff')];
  // 引獸散：束口紙包，撒出一點腥香的粉
  const lure = [(P) => {
    P.t(6, 9, 18, 9, 12, 3.4, 'a');
    P.e(12, 15, 7.4, 6.4, 'a');
    P.r(8, 8.4, 8, 1.8, 'r');
    P.e(12, 15.4, 2.6, 2.2, 'b', true).d(9.4, 12.4, 'b', 1.6, 1.4).d(14.6, 12.4, 'b', 1.6, 1.4);
    P.d(19.4, 19.6, 'c', 1.6, 1.4).d(21, 17.6, 'c', 1.2, 1.2);
  }, { a: '#d2b07a', b: '#8a4a2a', c: '#e8c060' }];
  ICON38['pot:' + POT100.scent] = { canvas: () => renderSpec(scent, 16) };
  ICON38['pot:' + POT100.lure] = { canvas: () => renderSpec(lure, 16) };
})();

// —— 異香丹、引獸散的效果 ——
(function () {
  if (typeof Elite86 !== 'undefined' && Elite86.chance) {
    const c0 = Layers.below('Elite86.chance', 'v100pot', Elite86);
    Layers.add('Elite86.chance', 'v100pot', function () {
      const p = c0.apply(this, arguments);
      return Pot100.on('scent') ? Math.min(0.9, p * POT100.scentMul) : p;
    }, Elite86);
  }
  if (typeof Explore !== 'undefined' && Explore.encRate) {
    const e0 = Layers.below('Explore.encRate', 'v100pot', Explore);
    Layers.add('Explore.encRate', 'v100pot', function (p) {
      const v = e0.apply(this, arguments);
      return Pot100.on('lure') ? Math.min(POT100.lureMax, v * POT100.lureMul) : v;
    }, Explore);
  }
})();

// —— 體力藥不再出現在探索的道具欄 ——
(function () {
  if (typeof Bag39 === 'undefined' || !Bag39.items) return;
  const it0 = Layers.below('Bag39.items', 'v100pot', Bag39);
  Layers.add('Bag39.items', 'v100pot', function () {
    const L = it0.apply(this, arguments);
    return Array.isArray(L) ? L.filter(x => !(x && x.pk && POTIONS[x.pk] && POTIONS[x.pk].sta100)) : L;
  }, Bag39);
})();

// —— 魄商店、夜行貨郎 ——
(function () {
  if (typeof PO_SHOP !== 'undefined' && !PO_SHOP.goods.some(g => g.id === POT100.scent)) {
    const at = PO_SHOP.goods.findIndex(g => g.id === 'wudao');
    PO_SHOP.goods.splice(at < 0 ? PO_SHOP.goods.length : at + 1, 0, {
      id: POT100.scent, cost: POT100.soul.cost, per: POT100.soul.per, name: () => POTIONS[POT100.scent].name,
      get icon() { return typeof I38 !== 'undefined' ? I38.img('pot:' + POT100.scent, 18, 'in38') : ''; },
      give: () => { G.potions = G.potions || {}; G.potions[POT100.scent] = (G.potions[POT100.scent] || 0) + 1; },
    });
  }
  if (typeof BARTER65 !== 'undefined') {
    if (!BARTER65.pots.some(x => x[0] === POT100.scent)) BARTER65.pots.push([POT100.scent, 1, 1], [POT100.lure, 1, 2]);
    if (!BARTER65.keep.includes(POT100.scent)) BARTER65.keep.push(POT100.scent);
  }
})();

// —— 藥鋪：分類字、體力藥每天的存貨 ——
(function () {
  if (typeof Ops === 'undefined' || !Ops.potionShopHTML) return;
  if (Ops.potionKeys) {
    const k0 = Layers.below('Ops.potionKeys', 'v100pot', Ops);
    Layers.add('Ops.potionKeys', 'v100pot', function () {
      const L = k0.apply(this, arguments);
      if (!Array.isArray(L) || typeof G === 'undefined' || !G) return L;
      const st = Pot100.staStock();
      return L.filter(k => !(POTIONS[k] && POTIONS[k].sta100) || (st[k] || 0) > 0);   // 今天沒進貨的體力藥不擺出來
    }, Ops);
  }
  const h0 = Layers.below('Ops.potionShopHTML', 'v100pot', Ops);
  Layers.add('Ops.potionShopHTML', 'v100pot', function () {
    let out = h0.apply(this, arguments);
    if (typeof out !== 'string') return out;
    out = out.replace(`傷藥・${POTIONS[POT100.lure].name}`, `夜探・${POTIONS[POT100.lure].name}`);
    try {
      const st = Pot100.staStock();
      for (const k of Pot100.staKeys()) {
        const n = st[k] || 0; if (n <= 0) continue;
        out = out.replace(`${POTIONS[k].desc}・持有`, `${POTIONS[k].desc}・今天剩 ${n} 份・持有`);
        if (n < 3) out = out.replace(`data-act="buyPotion" data-id="${k}" data-n="3"`, `data-act="buyPotion" data-id="${k}" data-n="3" disabled`);
      }
    } catch (e) { Dbg.err(e); }
    return out;
  }, Ops);
})();

// —— 出門帶藥、引怪的藥 ——
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const b0 = Layers.below('Explore.begin', 'v100pot', E);
  Layers.add('Explore.begin', 'v100pot', function () {
    let ok = false, ate = [];
    try { if (typeof G !== 'undefined' && G && G.potions) { Pot100.stash(); ok = true; ate = Pot100.takeOut(); } } catch (e) { if (typeof console !== 'undefined') console.warn('v100pot', e); }
    let out, r = null;
    try { out = b0.apply(this, arguments); r = E.run; }
    finally {
      if (ok && (!r || r.arena)) { Pot100.giveBack(ate); Pot100.unstash(); }   // 沒出得了門：藥還回去
      else if (ok && r.over) Pot100.unstash();                                // 第一層就被打倒：帶的藥放回去
    }
    return out;
  }, E);
  const f0 = Layers.below('Explore.finish', 'v100pot', E);
  Layers.add('Explore.finish', 'v100pot', function () {
    try { return f0.apply(this, arguments); }
    finally { try { Pot100.unstash(); } catch (e) { if (typeof console !== 'undefined') console.warn('v100pot', e); } }
  }, E);
  if (E.gPotion) {
    const g0 = Layers.below('Explore.gPotion', 'v100pot', E);
    Layers.add('Explore.gPotion', 'v100pot', function (k, n) {
      if (typeof G === 'undefined' || !G || Pot100.pickUp(k)) return g0.apply(this, arguments);
      const before = G.potions[k] || 0;
      const out = g0.apply(this, arguments);
      const got = (G.potions[k] || 0) - before;
      if (got > 0) { G.potions[k] = before; G.potStash100 = G.potStash100 || {}; G.potStash100[k] = (G.potStash100[k] || 0) + got; }
      return out;
    }, E);
  }
  // 睡覺到隔天：如果還有收著的藥（中途關掉遊戲之類），一定放回去
  if (typeof State !== 'undefined' && State.advanceDay) {
    const a0 = Layers.below('State.advanceDay', 'v100pot', State);
    Layers.add('State.advanceDay', 'v100pot', function () { try { if (G && G.potStash100 && !(E.run && !E.run.over)) Pot100.unstash(); } catch (e) { Dbg.err(e); } return a0.apply(this, arguments); }, State);
  }
  if (typeof State !== 'undefined' && State.load) {
    const l0 = Layers.below('State.load', 'v100pot', State);
    Layers.add('State.load', 'v100pot', function () {
      const out = l0.apply(this, arguments);
      try { if (out && out.potStash100) Pot100.unstash(out); } catch (e) { Dbg.err(e); }   // 外出途中不會存檔：讀到收著的藥就是沒放回去的
      return out;
    }, State);
  }
  // 出發設定的摘要：藥品寫帶幾種，打開的引怪藥也寫上
  if (typeof P33 !== 'undefined' && P33.sumText) {
    const s0 = Layers.below('P33.sumText', 'v100pot', P33);
    Layers.add('P33.sumText', 'v100pot', function () {
      const out = s0.apply(this, arguments);
      try {
        const lure = Pot100.nightKeys().filter(k => Pot100.useOn(k) && !Pot100.on(POTIONS[k].night100)).map(k => POTIONS[k].name);
        return out.replace(/藥品 \d+( 種)?/, `藥品 ${Pot100.picks().length} 種${lure.length ? '・' + lure.join('・') : ''}`);
      } catch (e) { return out; }
    }, P33);
  }
})();

// —— 視窗、按鈕（等別的檔案都包好） ——
(function () {
  if (typeof window === 'undefined') return;
  Boot.onLoad(() => {
    if (typeof UI === 'undefined') return;
    if (typeof Pill48 !== 'undefined') {
      const any0 = Layers.below('Pill48.any', 'v100pot', Pill48);
      Layers.add('Pill48.any', 'v100pot', function () { return any0.apply(this, arguments) || Pot100.any(); }, Pill48);
      const m0 = Layers.below('Pill48.modal', 'v100pot', Pill48);
      Layers.add('Pill48.modal', 'v100pot', function (id) {
        const um = UI.modal;
        UI.modal = function (html) {
          UI.modal = um;
          return um.apply(this, [html + Pot100.section(id), ...[].slice.call(arguments, 1)]);
        };
        try { return m0.apply(this, arguments); } finally { UI.modal = um; }
      }, Pill48);
    }
    if (typeof Explore !== 'undefined' && Explore.openMates) {
      const om0 = Layers.below('Explore.openMates', 'v100pot', Explore);
      Layers.add('Explore.openMates', 'v100pot', function () {
        const um = UI.modal;
        UI.modal = function (html) {
          UI.modal = um;
          const h = typeof html === 'string' ? html.replace(/<div class="p33-row"><span class="p33-k">藥品<\/span>[\s\S]*?<\/span><\/div>/,
            () => Pot100.slotsHTML() + Pot100.lureHTML()) : html;
          return um.apply(this, [h, ...[].slice.call(arguments, 1)]);
        };
        try { return om0.apply(this, arguments); } finally { UI.modal = um; }
      }, Explore);
    }
    const save = () => { try { State.saveNow(); } catch (e) { console.error(e); } try { UI.refreshView(); } catch (e) { console.error(e); } };
    const back = () => { if (Explore.sel && Explore.sel.area) Explore.openMates(Explore.sel.area); };
    UI.onAct(['sta100', 'pot100pick', 'pot100set', 'pot100auto', 'lure100', 'buyPotion'], function (a, ds, el, next) {
      if (a === 'sta100') {
        const n = Pot100.useSta(ds.id, ds.k);
        if (n > 0) { if (UI.toast) UI.toast(`${State.name(ds.id)}服下「${POTIONS[ds.k].name}」，體力 +${n}`, 'good'); save(); }
        Pill48.modal(ds.id);
        return;
      }
      if (a === 'pot100pick') { Pot100.openPick(+ds.i || 0); return; }
      if (a === 'pot100set') { Pot100.setSlot(+ds.i || 0, ds.k || ''); back(); return; }
      if (a === 'pot100auto') { Pot100.setAuto(); back(); return; }
      if (a === 'lure100') { if (!ds.done) Pot100.toggleUse(ds.k); back(); return; }
      // 藥鋪的體力藥：每天只進幾份
      if (a === 'buyPotion' && POTIONS[ds.id] && POTIONS[ds.id].sta100) {
        const st = Pot100.staStock(), n = +ds.n || 1;
        if ((st[ds.id] || 0) < n) { if (UI.toast) UI.toast('今天進的貨不夠了', 'bad'); return; }
        const before = Pot100.have(ds.id);
        const out = next();
        const got = Pot100.have(ds.id) - before;
        if (got > 0) st[ds.id] = Math.max(0, (st[ds.id] || 0) - got);
        try { if (Game.phase === 'night') UI.renderNight(); else UI.renderTabBody(); } catch (e) { Dbg.err(e); }
        return out;
      }
      return next();
    }, 'v100pot.js');
  });
})();

;
// ===== [v100elite.js] 異種的特別招式（`ELITE100.SK`，包 `MSK42.of`／`mk`／`sweep` 和 `Explore… =====
// 用途：異種的特別招式（`ELITE100.SK`，包 `MSK42.of`／`mk`／`sweep` 和 `Explore.enemyHit`、`hitEnemy`）：中毒、虛弱、封氣、吸血、守勢、越打越兇、叫同類、回復；隨機遇到的異種等級照樓層等級（load 後包 `Explore.lvSpec`），強度跟著等級差走（`ELITE100.CURVE`，在 `passiveAuras` 裡套）。v151（2026-12-19）：`ELITE100.GAP` 異種最多比原生的同種高幾級（帥旗亡魂 5）；三周目新樓層沒有異種的妖物往下挪到有異種的那一種那一帶（`Elite100.c3low`）
// ============================================================
//  v100：異種的特別招式、等級和強度
//  ・每一種異種都有一招自己的招式（ELITE100.SK），代替同類原本的招式；出手的機會照 MSK42.P_ELITE
//    打中之後的效果：中毒、虛弱、封氣（用 v37brew 的狀態）、吸血、擺出守勢（一時很難打傷）、越打越兇、
//    叫同類來幫忙（一場一次）、回復生命
//  ・隨機遇到的異種（寶箱跳出來的也算），等級照這一層的樓層等級（ELITE100.LV_UP 可以往上加）；
//    同一層的一般妖物照舊。劇情精英戰、赤鱗蜥王和百屍陣的等級不變
//    v112（2026-12-16）：異種等級改成「這一層的樓層等級和這一層一般妖物（照周目調整後）的最高等級，取高的那個，再 +LV_UP」，
//    所以不會比同一帶的一般妖物低，地區越深越高，二三周目跟著一般妖物一起往上。
//    劇情精英戰（墨羽、蘇嵐、姜鐵兒、玄塵事件，赤鱗蜥王、百屍陣）也至少拉到這一層一般妖物的最高等級（不加 LV_UP、不乘強度倍率）
//  ・強度跟著等級差走：出門的人平均等級比異種低，牠就更強；高出越多，牠就越弱（ELITE100.CURVE，中間照線性）
//  ・圖鑑：打倒過的異種，「招式」那一行寫自己的招式
//  （載入順序：放在 v42skill、v49mskill、v86elite、v90mon 之後；等級在 load 後再包 Explore.lvSpec，排在最外面）
// ============================================================
const ELITE100 = {
  // [招式名, 1＝群體, 效果, 叫來的同類]
  SK: {
    rat: ['金牙碎鐵', 0, 'weak'],
    scorpion: ['七色晶毒', 0, 'poison'],
    wilddog: ['三目攝魂', 0, 'seal'],
    boneknight: ['陰骨劍氣', 1, 'weak'],
    wildfox: ['紫霧吸元', 0, 'drain'],
    redfox: ['群狐聽令', 1, 'call'],
    foxguard: ['守壇不退', 0, 'shell'],
    puppet: ['玄鐵披身', 0, 'shell'],
    gearspider: ['吐出小蛛', 0, 'call'],
    swordghost: ['劍痴一劍', 0, 'rage'],
    swordcrow: ['寒鐵羽雨', 1, 'seal'],
    jaderabbit: ['搗藥回春', 0, 'mend'],
    starmoth: ['星砂迷眼', 1, 'weak'],
    warhorse: ['烈火奔蹄', 1, 'rage'],
    banneret: ['帥旗召兵', 0, 'call', 'oldsoldier'],
    xiacrane: ['千年吐納', 1, 'mend'],
    peachspirit: ['盤根吸髓', 0, 'drain'],
    xiacarp: ['鯉躍龍門', 0, 'rage'],
    jiaoghost: ['黑珠悲歌', 1, 'seal'],
    lanternfish: ['冥燈引魚', 0, 'call'],
    mirrorimp: ['千鏡照形', 1, 'weak'],
    regretwisp: ['執念噬心', 0, 'drain'],
    thunderroc: ['九天雷擊', 1, 'seal'],
    clockturtle: ['漏壺倒流', 0, 'mend'],
    oreghoul: ['礦石護體', 0, 'shell'],
    firesteed: ['冥火拉魂', 0, 'drain'],
    icegolem: ['凝冰為甲', 0, 'shell'],
    gearvine: ['鐵藤絞刺', 0, 'poison'],
    swordbamboo: ['萬刃齊落', 1, 'weak'],
    starbones: ['星圖封脈', 1, 'seal'],
    beaconfire: ['狼煙招兵', 1, 'call'],
    hazenewt: ['斷尾重生', 0, 'mend'],
    bloodcoral: ['血枝吸髓', 0, 'drain'],
    shadowhound: ['噬影', 0, 'seal'],
    cavelord: ['呼喚蜥群', 1, 'call', 'cavelizard'],   // v126：叫來地脈蜥（v119 起 lizard 是熒光菌妖，那時暫改成「甩尾震洞」叫菇）
    horde: ['屍牆', 1, 'shell', 'zombie'],
  },
  DRAIN: 0.6,          // 吸血：打掉的生命有幾成回到自己身上
  SHELL: 0.5,          // 守勢：受到的傷害 ×0.5
  SHELL_T: 1,          // 守勢維持到第幾回合之後（這一回合＋下一回合）
  RAGE: 1.15, RAGE_MAX: 3,   // 越打越兇：每次攻擊 ×1.15，最多三次
  MEND: 0.12,          // 回復：最大生命的幾成
  CALL_LV: 4,          // 叫來的同類比自己低幾級
  LV_UP: 1,            // 異種等級 = 牠出現的那幾層的平均等級 + LV_UP（v147：一種異種在同一座祕境只有一個等級，見 Elite100.base；2 → 1）
  // 等級差（出門的人平均等級 − 異種等級）→ 強度倍率（生命、攻擊都乘）
  // 2026-12-14 用 19 種異種、3 份模擬存檔量過（滿體力、挑最好的兩人加少掌櫃）：
  // 低 10 級約一成、低 5 級約兩成、同級約五成、高 5 級約八成、高 10 級約九成五
  CURVE: [[-15, 1], [-10, 1], [-5, 1.26], [0, 1.36], [5, 1.36], [10, 1.17], [15, 1.05], [20, 1]],
  // v151（2026-12-19 作者決定）：這幾種異種最多只比原生的同種高幾級（{ 妖物: 級數 }，比的是牠出現的樓層裡等級最低的那一層的原生妖物，見 Elite100.natLv）
  //   帥旗亡魂身上有虎牢古關深層的鑰匙，以前比烽火台的旗手亡魂高：二周目 7 級（99 對 92）、三周目 19 級（125 對 106），改成都高 5 級
  GAP: { banneret: 5 },
};

const Elite100 = {
  sk(id) { const s = ELITE100.SK[id]; return s ? { name: s[0], aoe: !!s[1], kind: s[2], kin: s[3] || id } : null; },
  // 這隻有沒有自己的招式：異種出手（隨機遇到的、寶箱、劇情精英戰），或本身就是異種的赤鱗蜥王、百屍陣
  owns(x) {
    if (!x || x.boss || x.add || !ELITE100.SK[x.id]) return false;
    return !!(x.el86 || (typeof Elite86 !== 'undefined' && Elite86.isOwn && Elite86.isOwn(x.id)));
  },
  // 異種的等級（v147：同一種異種在同一座祕境不管哪一層遇到都一樣，2026-12-18 使用者要求）
  //   牠出現的那幾層，每一層取「建議等級」和「這一層原生的同種妖物等級」比較高的那個，平均後 +LV_UP；
  //   兩邊都是這一輪、這一趟的等級（建議等級已經照周目換過，原生妖物經過 lvSpec，世界變化兩邊都加）
  //   帶鑰匙的異種為了出現補進樓層的那一筆（v103tomb 的 TOMB103.added）不算原生的等級
  //   原生的同種妖物在下面 lvSpec 那一層壓到「異種等級 − 1」
  //   找不到牠出現在哪一層（劇情地圖等）時，照舊用這一層的等級
  //   2026-12-21 修正（docs/完整戰鬥平衡報告-2026-12-20.md 第九節）：以前快取沒分周目，周目的等級調整又加了兩次，
  //   二周目的異種比建議等級高 3～24 級、三周目高 17～57 級
  lv(r, id) {
    const B = id && r && r.areaId ? Elite100.base(r.areaId, id, r) : null;
    if (B) {
      let L = Math.max(1, B);
      const g = ELITE100.GAP[id];   // v151
      if (Number.isFinite(g)) { const n = Elite100.natLv(r, id); if (n) L = Math.max(1, Math.min(L, n + g)); }
      return L;
    }
    const f = typeof Explore !== 'undefined' && Explore.floorDef ? Explore.floorDef() : null;
    const L = f && Number(f.lv);
    if (!(Number.isFinite(L) && L > 0)) return null;
    return Math.max(1, Math.round(Math.max(L, Elite100.floorMax(f)) + ELITE100.LV_UP));
  },
  // v147：這種異種在這座祕境、這一輪、這一趟的等級；樓層接上、拿掉、換周目、世界變化不同時重算
  //   r 是這一趟的祕境時，原生妖物照每一層經過 lvSpec 算（跟遇到時一樣）；不是時用資料表上的等級
  base(a, id, r) {
    const A = DUNGEONS[a];
    if (!A || A.town || !Array.isArray(A.floors)) return null;
    const added = TOMB103.added || [], F = [];
    const run = r && r === Explore.run && r.areaId === a && r.area === A && !r.arena ? r : null;
    const w = run ? Elite100.world(run) : 0, cyc = (typeof G !== 'undefined' && G && G.cycle) || 1;
    const C = Elite100._base || (Elite100._base = {}), key = [a, id, cyc, w, A.floors.length, added.length, run ? 'run' : 'raw'].join('/');
    if (key in C) return C[key];
    A.floors.forEach((f, i) => {
      if (!f || !Array.isArray(f.enemies)) return;
      const es = f.enemies.filter((e) => (Array.isArray(e) ? e[0] : e) === id);
      if (!es.length) return;
      const art = added.includes(a + '/' + f.id + '/' + id);
      const nat = art ? 0 : run ? Elite100.natAt(run, i, es) : Math.max.apply(null, es.map((e) => (Array.isArray(e) ? Number(e[1]) : ENEMIES[id] && ENEMIES[id].L) || 0));
      F.push(Math.max((Number(f.lv) || 0) + w, nat));
    });
    return (C[key] = F.length ? Math.round(F.reduce((x, y) => x + y, 0) / F.length) + ELITE100.LV_UP : null);
  },
  // 2026-12-21：這一趟的世界變化讓妖物多幾級（art-01 v26world，lvSpec 最裡面那一層）
  world(r) {
    try { const c = r && !r.arena && typeof World !== 'undefined' ? World.at(r.areaId) : null; return (c && Number(c.lv)) || 0; }
    catch (e) { Dbg.err(e, 'v147world'); return 0; }
  },
  // 2026-12-21：第 i 層原生的這種妖物在這一趟的等級（經過 lvSpec，還沒壓到「異種 − 1」），好幾筆取最高
  natAt(r, i, es) {
    const fi = r.fi, lead = Elite100.lead, calc = Elite100.calc;
    let mx = 0;
    Elite100.calc = true; Elite100.lead = false;
    try {
      r.fi = i;
      for (const e of es) {
        const id = Array.isArray(e) ? e[0] : e;
        const m = Explore.lvSpec(Array.isArray(e) ? { id, L: e[1] } : { id }), L = Number(m && m.L);
        if (Number.isFinite(L) && L > mx) mx = L;
      }
    } catch (e) { Dbg.err(e, 'v147nat'); }
    finally { r.fi = fi; Elite100.calc = calc; Elite100.lead = lead; }
    return mx;
  },
  // v151（2026-12-19 作者決定）：三周目才有的新樓層（f.c3，「？？？」那幾層），沒有異種的妖物往下挪，
  //   挪的級數跟同一層有異種的那一種被壓到「異種 − 1」時挪的一樣，同一層的妖物都在同一帶（原本誰高誰低不變）
  //   雲海天闕另外處理（battle-09 v97boss 的 LV97.YQ_PLAIN）
  c3low(m) {
    const r = typeof Explore !== 'undefined' ? Explore.run : null;
    if (!m || Elite100.calc || !r || r.arena || r.areaId === 'yunque' || !r.area || !Array.isArray(r.area.floors)) return m;
    const f = r.area.floors[r.fi];
    if (!f || !f.c3 || !Array.isArray(f.enemies)) return m;
    const d = Elite100.c3shift(r, f);
    return d > 0 ? Object.assign({}, m, { L: Math.max(1, (Number(m.L) || ENEMIES[m.id].L || 1) - d) }) : m;
  },
  // v151：這一層有異種的妖物，原生的被往下壓了幾級（好幾種就取最多的）
  c3shift(r, f) {
    const lead = Elite100.lead, calc = Elite100.calc;
    let d = 0;
    try {
      for (const e of f.enemies) {
        const id = Array.isArray(e) ? e[0] : e;
        if (!ENEMIES[id] || ENEMIES[id].boss || !Elite86.isVar(id)) continue;
        Elite100.calc = true; Elite100.lead = false;
        const m = Explore.lvSpec(Array.isArray(e) ? { id, L: e[1] } : { id });
        Elite100.calc = calc; Elite100.lead = lead;
        const V = Elite100.lv(r, id), L = Number(m && m.L) || 0;
        if (V && L >= V) d = Math.max(d, L - (V - 1));
      }
    } catch (er) { Dbg.err(er, 'v151c3'); }
    finally { Elite100.calc = calc; Elite100.lead = lead; }
    return d;
  },
  // v151：原生的同種妖物在這一趟的等級。牠出現的每一層各自照那一層算（經過 lvSpec，還沒壓到「異種 − 1」），
  //   取最低的那一層，也就是玩家最早遇到牠的地方；帶鑰匙補進去的那一筆不算。r 不是這一趟的祕境時不算
  natLv(r, id) {
    const a = r && r.areaId, F = r && r.area && Array.isArray(r.area.floors) ? r.area.floors : null;
    if (!F || r !== Explore.run) return null;
    const added = TOMB103.added || [], fi = r.fi, lead = Elite100.lead, calc = Elite100.calc;
    let lo = null;
    Elite100.calc = true; Elite100.lead = false;
    try {
      F.forEach((f, i) => {
        if (!f || !Array.isArray(f.enemies) || added.includes(a + '/' + f.id + '/' + id)) return;
        for (const e of f.enemies) {
          if ((Array.isArray(e) ? e[0] : e) !== id) continue;
          r.fi = i;
          const m = Explore.lvSpec(Array.isArray(e) ? { id, L: e[1] } : { id }), L = Number(m && m.L);
          if (Number.isFinite(L) && L > 0) lo = lo == null ? L : Math.min(lo, L);
        }
      });
    } catch (e) { Dbg.err(e, 'v151gap'); lo = null; }
    finally { r.fi = fi; Elite100.calc = calc; Elite100.lead = lead; }
    return lo;
  },
  // v112：這一層一般妖物（不算頭目）照周目、季節調整之後的最高等級；不擲骰，重播時也一樣
  floorMax(f) {
    if (!f || !Array.isArray(f.enemies) || typeof Explore === 'undefined' || !Explore.lvSpec) return 0;
    const lead = Elite100.lead; Elite100.lead = false;   // 別讓 lvSpec 把這幾隻當成帶頭的異種
    let mx = 0;
    try {
      for (const e of f.enemies) {
        const id = Array.isArray(e) ? e[0] : e, d = ENEMIES[id];
        if (!d || d.boss || d.arena) continue;
        let m = Array.isArray(e) ? { id, L: e[1] } : { id };
        try { m = Explore.lvSpec(m) || m; } catch (er) { Dbg.err(er); }
        const v = Number(m.L) || d.L || 0;
        if (v > mx) mx = v;
      }
    } finally { Elite100.lead = lead; }
    return mx;
  },
  // v112：劇情精英戰的等級至少到這一層一般妖物的最高等級
  story(b) { return !!(b && b.el86 && b.after && !b.boss && !b.add); },
  // 等級差的強度倍率
  mul(dl) {
    const C = ELITE100.CURVE;
    if (!C || !C.length) return 1;
    if (dl <= C[0][0]) return C[0][1];
    for (let i = 1; i < C.length; i++) if (dl <= C[i][0]) { const [x0, y0] = C[i - 1], [x1, y1] = C[i]; return y0 + (y1 - y0) * (dl - x0) / (x1 - x0); }
    return C[C.length - 1][1];
  },
  avgLv(r) {
    const ids = (r && r.party) || [];
    return ids.length ? ids.reduce((s, id) => s + State.lv(id), 0) / ids.length : 1;
  },
  // 隨機遇到、寶箱跳出來的異種（劇情精英戰、本身就是異種的不算）
  wild(b) { return !!(b && b.el86 && !b.boss && !b.after && typeof Elite86 !== 'undefined' && Elite86.isVar(b.id)); },
  // 開打前：等級對到這一層、強度跟著等級差
  setup(b, r) {
    if (!r || r.arena || b._e100) return;
    if (!Elite100.wild(b) && Elite100.story(b)) {   // v112：劇情精英戰只拉等級
      b._e100 = true;
      const f = Explore.floorDef ? Explore.floorDef() : null, L = Elite100.floorMax(f);
      if (L > (b.L || 0)) Elite100.relv(b, L);
      return;
    }
    if (!Elite100.wild(b)) return;
    b._e100 = true;
    const L = Elite100.lv(r, b.id);
    if (L && L !== b.L) Elite100.relv(b, L);
    const m = Elite100.mul(Elite100.avgLv(r) - b.L);
    if (m !== 1) { b.hpMax = Math.max(1, Math.round(b.hpMax * m)); b.hp = Math.max(1, Math.round(b.hp * m)); b.atk *= m; }
    b.m100 = m;
    if (typeof G !== 'undefined' && G && typeof Elite86 !== 'undefined') { const e = Elite86.rec(b.id); e.lv = Math.max(e.lv || 0, b.L || 0); }
  },
  // 換等級：生命、攻擊、防禦、經驗照等級的比例換算
  relv(b, L) {
    const P0 = lvPow(b.L), P1 = lvPow(L);
    const kh = (20 + 12 * P1) / (20 + 12 * P0), ka = (4 + 2.2 * P1) / (4 + 2.2 * P0), kd = P0 > 0 ? P1 / P0 : 1, ke = (8 + 5 * P1) / (8 + 5 * P0);
    b.hpMax = Math.max(1, Math.round(b.hpMax * kh)); b.hp = Math.max(1, Math.round(b.hp * kh));
    b.atk *= ka; b.def *= kd; b.exp = Math.round(b.exp * ke);
    b.L = L;
  },
  // 招式打完之後的效果：hits = [{ id, dmg }]（閃開的人不在裡面）
  after(b, sk, hits) {
    const r = Explore.run;
    if (!r || !b || !(b.hp > 0) || r.over) return;
    const kind = sk.kind100, dmg = hits.reduce((s, e) => s + (e.dmg || 0), 0);
    if (kind === 'poison' || kind === 'weak' || kind === 'seal') {
      if (r.brew && r.brew.immune) return;
      const st = typeof BREW_STATUS !== 'undefined' && BREW_STATUS[kind];
      if (!st) return;
      b.mst = b.mst || {};
      for (const e of hits) {
        if (!e.id || (r.down && r.down[e.id])) continue;
        const m = b.mst[e.id] = b.mst[e.id] || {}, fresh = !(m[kind] > 0);
        m[kind] = st.turns;
        if (fresh) Explore.log(`${State.name(e.id)}${st.hit}`, 'hurt');
      }
      return;
    }
    if (kind === 'drain') {
      const n = Math.min(b.hpMax - b.hp, Math.round(dmg * ELITE100.DRAIN));
      if (n > 0) { b.hp += n; Elite100.float('+' + n); Explore.log(`${b.name}吸走了一口元氣，生命回復 ${n}。`, 'hurt'); }
      return;
    }
    if (kind === 'mend') {
      const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * ELITE100.MEND));
      if (n > 0) { b.hp += n; Elite100.float('+' + n); Explore.log(`${b.name}的傷勢好了一些，生命回復 ${n}。`, 'hurt'); }
      return;
    }
    if (kind === 'shell') {
      const fresh = !(b.shell100 >= (b.round || 1));
      b.shell100 = (b.round || 1) + ELITE100.SHELL_T;
      if (fresh) Explore.log(`${b.name}擺出守勢，一時很難打傷。`, 'boss');
      return;
    }
    if (kind === 'rage') {
      if ((b.rage100 || 0) >= ELITE100.RAGE_MAX) return;
      b.rage100 = (b.rage100 || 0) + 1; b.atk *= ELITE100.RAGE;
      Explore.log(`${b.name}越打越兇了！`, 'boss');
      return;
    }
    if (kind === 'call') {
      if (b.call100 || Explore.liveAdds(b).length >= 2 || !ENEMIES[sk.kin100] || typeof EX_ADD === 'undefined') return;
      b.call100 = true;
      const used = new Set(Explore.liveAdds(b).map(x => x.slot)), slot = [0, 1, 2].find(i => !used.has(i));
      const a = Explore.mkFoe({ id: sk.kin100, L: Math.max(1, (b.L || 1) - ELITE100.CALL_LV) }, EX_ADD, slot == null ? b.adds.length : slot);
      const same = b.adds.filter(x => x.d && x.d.name === a.d.name).length;
      if (same) a.name = a.d.name + '・' + ('甲乙丙丁戊'[same] || '');
      a.call100 = true;
      b.adds.push(a);
      if (Explore.emit) Explore.emit('bossIn', { summon: true });
      Explore.log(`${b.name}叫來了${a.name}！`, 'boss');
      if (typeof Bestiary !== 'undefined' && Bestiary.seen) Bestiary.seen(a.id);
    }
  },
  float(t) { try { if (Explore.floatEnemy) Explore.floatEnemy(t, '#7ce070'); } catch (e) { Dbg.err(e); } },
  // 圖鑑的「招式」一行
  row(id) {
    const s = Elite100.sk(id); if (!s) return '';
    const img = typeof MSKI49 !== 'undefined' && MSKI49.img ? MSKI49.img(s, id, 22) : '';
    return `<div class="bx-row mski49-row"><b>招式</b><span class="mski49-list"><span class="mski49-it">${img}${s.name}<small>（${s.aoe ? '群體' : '單體'}）</small></span></span></div>`;
  },
};
if (typeof window !== 'undefined') window.Elite100 = Elite100;

// ---------- 掛上去 ----------
(function () {
  if (typeof Explore === 'undefined' || typeof MSK42 === 'undefined') return;
  const E = Explore;

  // 招式：異種用自己的那一招
  const of0 = Layers.below('MSK42.of', 'v100elite', MSK42);
  Layers.add('MSK42.of', 'v100elite', function (x) {
    if (Elite100.owns(x)) { const s = Elite100.sk(x.id); return [{ name: s.name, aoe: s.aoe, kind100: s.kind, kin100: s.kin }]; }
    return of0.apply(this, arguments);
  }, MSK42);
  const mk0 = Layers.below('MSK42.mk', 'v100elite', MSK42);
  Layers.add('MSK42.mk', 'v100elite', function (s) {
    const out = mk0.apply(this, arguments);
    if (out && s && s.kind100) { out.kind100 = s.kind100; out.kin100 = s.kin100; }
    return out;
  }, MSK42);
  // 群體招：打完一輪再看誰挨打
  const sw0 = Layers.below('MSK42.sweep', 'v100elite', MSK42);
  Layers.add('MSK42.sweep', 'v100elite', function (x, sk) {
    const out = sw0.apply(this, arguments);
    try {
      if (sk && sk.kind100 && x && x.hp > 0) {
        const hits = (sk.res || []).filter(e => !e.dodge).map(e => ({ id: e.id, dmg: e.dmg || 0 }));
        if (hits.length) Elite100.after(x, sk, hits);
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v100elite', e); }
    return out;
  }, MSK42);
  // 單體招
  const eh0 = Layers.below('Explore.enemyHit', 'v100elite', E);
  Layers.add('Explore.enemyHit', 'v100elite', function () {
    const r = E.run, b = r && r.battle, sk = b && b.sk42;
    if (!sk || !sk.kind100 || sk.aoe) return eh0.apply(this, arguments);
    const p0 = r.pool;
    const out = eh0.apply(this, arguments);
    try {
      const d = p0 - r.pool, t = E.anim && E.anim.hurt && E.anim.hurt.id;
      if (out !== false && d > 0 && b.hp > 0) Elite100.after(b, sk, [{ id: t && r.party.includes(t) ? t : null, dmg: d }]);
    } catch (e) { if (typeof console !== 'undefined') console.warn('v100elite', e); }
    return out;
  }, E);
  // 守勢：受到的傷害減半
  const he0 = Layers.below('Explore.hitEnemy', 'v100elite', E);
  Layers.add('Explore.hitEnemy', 'v100elite', function (raw) {
    const r = E.run, b = r && r.battle;
    if (b && b.shell100 >= (b.round || 1) && Number.isFinite(raw) && raw > 0) {
      const args = [].slice.call(arguments); args[0] = raw * ELITE100.SHELL;
      return he0.apply(this, args);
    }
    return he0.apply(this, arguments);
  }, E);

  // 開打前：等級、強度（v86 標上異種之後）
  const pa0 = Layers.below('Explore.passiveAuras', 'v100elite', E);
  if (pa0) Layers.add('Explore.passiveAuras', 'v100elite', function (b) {
    const out = pa0.apply(this, arguments);
    try { Elite100.setup(b, E.run); } catch (e) { if (typeof console !== 'undefined') console.warn('v100elite', e); }
    return out;
  }, E);

  // 遇敵：帶頭的異種照樓層等級（遇敵畫面、紀錄上的等級就對了）
  const enc0 = Layers.below('Explore.encounter', 'v100elite', E);
  Layers.add('Explore.encounter', 'v100elite', function (spec, opts) {
    Elite100.lead = !!(opts && opts.el86);
    try { return enc0.apply(this, arguments); } finally { Elite100.lead = false; }
  }, E);
  const hookLv = () => {
    if (E._lv100) return;
    E._lv100 = true;
    const lv0 = Layers.below('Explore.lvSpec', 'v100elite', E);
    Layers.add('Explore.lvSpec', 'v100elite', function (m) {
      m = lv0.apply(this, arguments);
      if (!m || !ENEMIES[m.id] || ENEMIES[m.id].boss || typeof Elite86 === 'undefined') return m;
      if (!Elite86.isVar(m.id)) return Elite100.c3low(m);   // v151：三周目新樓層沒有異種的妖物
      if (!Elite100.lead) {
        // v147：原生的同種妖物比異種至少低 1 級
        if (Elite100.calc || !E.run || E.run.arena) return m;
        const V = Elite100.lv(E.run, m.id), L0 = Number(m.L) || ENEMIES[m.id].L || 1;
        return V && L0 >= V ? Object.assign({}, m, { L: Math.max(1, V - 1) }) : m;
      }
      Elite100.lead = false;   // 只有帶頭的那一隻
      const L = Elite100.lv(E.run, m.id);
      return L ? Object.assign({}, m, { L }) : m;
    }, E);
  };
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(hookLv, 800));
  else hookLv();
})();

;
// ===== [v101boss.js] 完整測試裡第一天勝率就九成以上的頭目，生命、攻擊、防禦 ×1.1 =====
// ============================================================
//  v101：勝率太高的頭目調強、殭屍王調弱一點（2026-12-14，依 docs/完整測試報告-2026-12-14.md）
//  ・完整測試裡「進得去的第一天勝率就九成以上」的頭目：生命、攻擊、防禦 ×1.1
//    （頭目 × 輪；第三輪那一格也管第四輪以後和最終主線，跟 v97boss 的 TUNE 一樣）
//  ・蝕歲龍這次沒量到，但牠一定要比司歲強，所以跟著司歲一起 ×1.1
//  ・殭屍王：一周目生命、攻擊、防禦 ×0.95；二、三周目不調（也不套上面的 ×1.1）
//  ・生命、攻擊直接乘進 LV97.TUNE；防禦在開打時乘（包 Explore.passiveAuras，每場只乘一次）
//  ・比武不受影響
//  （載入順序：放在 v97boss 之後）
// ============================================================
const BOSS101 = {
  UP: 1.1,
  // 第一天勝率就九成以上的頭目（鍵是 LV97.cyc()：1、2、3）
  LIST: {
    1: ['skywolf'],
    2: ['colossus', 'skywolf', 'yandemon', 'guiao', 'qianhui', 'halberdsoul'],
    3: ['colossus', 'blackfox', 'swordsoul', 'skywolf', 'guiao', 'xiadragon', 'qianhui',
      'frostfox', 'tianshu', 'skyblade', 'meteorhound', 'luanbird', 'deepwhale', 'wargeneral', 'wuxiang', 'bellsoul', 'ferrylord',
      'shazuo', 'shaci', 'shalai', 'sisui', 'shisuilong'],
  },
  // 調弱：{ 頭目: { 輪: 倍率 } }
  DOWN: { zombieking: { 1: 0.95 } },
  // 這隻頭目在這一輪的倍率（生命、攻擊、防禦都用這個）
  k(id, c) {
    const up = (BOSS101.LIST[c] || []).includes(id) ? BOSS101.UP : 1;
    const dn = (BOSS101.DOWN[id] || {})[c];
    return up * (Number.isFinite(dn) ? dn : 1);
  },
};

(function () {
  if (typeof LV97 === 'undefined' || !LV97.TUNE) return;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  // ---------- 生命、攻擊：乘進 TUNE ----------
  const ids = new Set([...Object.values(BOSS101.LIST).flat(), ...Object.keys(BOSS101.DOWN)]);
  for (const id of ids) {
    for (const c of [1, 2, 3]) {
      const k = BOSS101.k(id, c);
      if (k === 1) continue;
      const T = LV97.TUNE[id] || (LV97.TUNE[id] = {});
      const v = T[c] || [1, 1];
      T[c] = [r3(v[0] * k), r3(v[1] * k)];
    }
  }
  // ---------- 防禦：開打時乘 ----------
  if (typeof Explore === 'undefined' || !Explore.passiveAuras) return;
  const pa0 = Layers.below('Explore.passiveAuras', 'v101boss', Explore);
  Layers.add('Explore.passiveAuras', 'v101boss', function (b) {
    try {
      const r = Explore.run;
      if (b && b.boss && !b._d101 && r && !r.arena && !(b.d && b.d.arena)) {
        b._d101 = true;
        const k = BOSS101.k(b.id, LV97.cyc());
        if (k !== 1 && Number.isFinite(b.def)) b.def *= k;
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v101boss', e); }
    return pa0.apply(this, arguments);
  }, Explore);
})();
