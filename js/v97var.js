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
  // aoe／single：群體、單體招式打中的倍率｜miss：單體攻擊打在幻影上的機會｜splash：被刀劍拳腳打中時濺回去的比例
  // mback：被術法打中時反震的比例｜dot：每回合結束全隊各掉生命上限的幾成｜stun：抗定身多加多少
  T: {
    lavagolem: [
      { c: 2, name: '岩漿化身', look: '甲殼化成了流動的岩漿，刀劍拳腳打上去，會被濺得一身火。', mech: 'none', splash: 0.22, res: { shui: 165, mu: 60 } },
      { c: 3, name: '熔核暴走', look: '胸口的熔核整個露在外面，熱氣燒得四周的人站不住；潑上去的水，還沒碰到牠就蒸乾了。', dot: 0.03, res: { shui: 90, tu: 120 } },
    ],
    zombieking: [
      { c: 2, name: '屍毒瘴氣', look: '身上一直冒出綠色的屍毒，站在旁邊的人每一口呼吸都在掉血；打下去的雷，被屍氣一沖就散了。', dot: 0.025, res: { jin: 60 } },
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
    const me0 = EL56.monEl;
    EL56.monEl = function (id) {
      const v = !V.inArena() && V.of(id);
      if (v && v.el) return v.el;
      return me0.apply(this, arguments);
    };
    const rs0 = EL56.res;
    EL56.res = function (id) {
      const R = rs0.apply(this, arguments);
      const v = !V.inArena() && V.of(id);
      if (v && v.res) for (const k in v.res) R[k] = v.res[k];
      return R;
    };
  }
  // 比較難定住
  if (typeof Res65 !== 'undefined' && Res65.stun) {
    const st0 = Res65.stun;
    Res65.stun = function (b) {
      const s = st0.apply(this, arguments);
      const v = b && b.boss && !V.inArena() && V.of(Res65.key(b));
      return v && v.stun ? Math.min(0.9, s + v.stun) : s;
    };
  }

  // ---------- 開打：拿掉舊的機制、寫一行變化 ----------
  const sb0 = E.startBattle;
  E.startBattle = function (spec, opts) {
    const out = sb0.apply(this, arguments);
    try {
      const r = E.run, b = r && r.battle;
      if (b && V.on(b) && !b.v97) V.mark(b);
      if (b && b.v97 && !b.v97log && !E.headless) { b.v97log = true; V.log(`【${b.v97.name}】${b.v97.look}`, 'boss'); }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v97var start', e); }
    return out;
  };
  // 無頭模擬時 startBattle 裡就打完了：在第一回合開始前補上（跟上面同一件事，旗標擋重複）
  const pa0 = E.passiveAuras;
  E.passiveAuras = function (b) {
    try {
      if (b && V.on(b) && !b.v97) V.mark(b);
    } catch (e) { }
    return pa0.apply(this, arguments);
  };

  // ---------- 打中頭目 ----------
  const he0 = E.hitEnemy;
  E.hitEnemy = function (raw, crit, id, o = {}) {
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
      const n = Math.max(1, Math.round(dmg * back * E.tactic().taken));
      if (r.hp) r.aim = id;
      r.pool -= n; if (r.hp) r.aim = null;
      E.float(id, '-' + n, mag ? '#c8a0ff' : '#ff8040');
      b.v97back = (b.v97back || 0) + 1;
      if (b.v97back <= 3 || b.v97back % 4 === 0) V.log(mag ? `劍氣把術法震了回去，${State.name(id)}生命 -${n}。` : `${State.name(id)}被${v.c >= 3 && b.id === 'swordsoul' ? '劍意震回來' : '岩漿濺到'}，生命 -${n}。`, 'hurt');
    }
    return dmg;
  };

  // 群體招式打到頭目時，有一部分招式是走 hitEnemy 以外的路（例如殺招破解判定），上面已經用 KILL72.act 判斷

  // ---------- 回合結束：全隊掉血 ----------
  const re0 = E.roundEnd;
  E.roundEnd = function () {
    try {
      const r = E.run, b = r && r.battle, v = b && b.v97;
      if (v && v.dot && b.hp > 0 && !r.over && r.hp && typeof HP42 !== 'undefined') {
        const got = [];
        for (const t of HP42.alive(r)) {
          const n = Math.min(Math.round(r.hpMax[t] * v.dot), Math.floor(r.hp[t] - 1));
          if (n > 0) { r.aim = t; r.pool -= n; r.aim = null; got.push(`${State.name(t)} -${n}`); E.float(t, '-' + n, b.id === 'zombieking' ? '#80ff60' : '#ff8040'); }
        }
        if (got.length) V.log(`${b.id === 'zombieking' ? '屍毒' : '熱氣'}一陣一陣湧上來，${got.join('、')}。`, 'hurt');
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v97var dot', e); }
    return re0.apply(this, arguments);
  };

  // ---------- 戰鬥畫面上方的狀態列 ----------
  const ms0 = E.mechStatus;
  if (ms0) E.mechStatus = function (b) {
    const h = ms0.apply(this, arguments) || '';
    if (!b || !b.v97) return h;
    return h + `<div class="warn v97">✦ ${U.esc(b.v97.name)}</div>`;
  };

  // ---------- 出發前的頭目提示 ----------
  const bt0 = E.bossTipHTML;
  if (bt0) E.bossTipHTML = function (id) {
    let h = bt0.apply(this, arguments);
    const v = V.of(id); if (!v) return h;
    // 這一輪拿掉了原本的機制（熔岩甲殼、劍意反震），提示裡就不要再寫那一段
    if (v.mech === 'none' && typeof h === 'string') h = h.replace(/<details class="b39-mech">[\s\S]*?<\/details>/, '');
    const rc = V.rec(id), seen = !!(rc && rc.v97 && rc.v97[v.c]);
    const name = (ENEMIES[id] || {}).name || '';
    return h + `<div class="boss-tip v97"><b>✦ 這一輪</b>${seen ? `「${U.esc(v.name)}」${v.look}` : `這一輪的${name}跟以前不太一樣了。`}</div>`;
  };
})();

// 圖鑑：打倒過那一輪的變化以後，招式下面多一行（v100：原本是交手過就寫）
(function () {
  if (typeof Bestiary !== 'undefined' && Bestiary.kill) {
    const bk0 = Bestiary.kill;
    Bestiary.kill = function (b) {
      const out = bk0.apply(this, arguments);
      try { if (b && b.v97 && typeof G !== 'undefined' && G) VAR97.markKill(b); } catch (e) { if (typeof console !== 'undefined') console.warn('v100 variant kill', e); }
      return out;
    };
  }
  if (typeof MSK42 === 'undefined' || !MSK42.row) return;
  const rw0 = MSK42.row;
  MSK42.row = function (id) {
    const h = rw0.apply(this, arguments);
    const L = VAR97.T[id], m = VAR97.beatMax(id);
    if (!L || !m) return h;
    const rows = L.filter(v => v.c <= m).map(v => `<div class="bx-row v97"><b>${['', '一', '二', '三', '四'][v.c] || ''}周目起</b>${U.esc(v.name)}：${v.look}</div>`);
    return h + rows.join('');
  };
})();

// v99：圖鑑頁的屬性、抗性只寫見過的樣子（包在 Bestiary.detail 最外面，load 之後才包，排在 v42aff 等之後）
(function () {
  if (typeof window === 'undefined' || typeof Bestiary === 'undefined') return;
  const install = () => {
    if (!Bestiary.detail || Bestiary.detail._v99) return;
    const bd0 = Bestiary.detail;
    Bestiary.detail = function () {
      VAR97.dex++;
      try { return bd0.apply(this, arguments); } finally { VAR97.dex--; }
    };
    Bestiary.detail._v99 = true;
  };
  window.addEventListener('load', () => setTimeout(install, 650));
})();
