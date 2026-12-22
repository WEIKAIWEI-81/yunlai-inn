// 戰鬥第 9 包：原本的 10 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v79res、v78ko、v84mob、v86elite、v88deep、v89drop、v89deep、v90mon、v90boss、v97boss

;
// ===== [v79res.js] 比武對手的抗性和屬性（v84 抗性提示改用 `Res65.partsOf`，跟祕境同一套說法） =====
// ============================================================
//  v79b：比武也看抗性（定身、中毒、弱化）和屬性
//  ・原本比武完全不看抗性和屬性：主將照原本的機率定身、同伴一定定得住；招式不會讓人中毒、弱化；
//    對手一律算「無」屬性。
//  ・抗性：上擂台的人都稍微抗定，免得定身太強；抗不抗毒、抗不抗弱看各人的來歷（ARENA_RES）。
//  ・屬性：每位對手都有屬性（ARENA_EL）。被剋的屬性打他 120%、同屬性 80%，跟一般妖物一樣（人不算頭目）；
//    他打過來的傷害也看我方防具的屬性；兵器與技能同屬性／相剋的加減也照算；自動選招會避開被抵抗的招。
//  ・比武同伴被弱化時，下一次出手的力道也會變弱（v25arena 的同伴出手原本不看弱化）。
//  ・顯示跟頭目一樣只用小方塊：名字旁一個屬性方塊，下面一行「弱／抗」，抗那一組後面接毒／定／弱
//    （只有框線＝抗一點、塗滿＝抗很多、打叉＝完全不受影響），滑鼠停上去才有說明。
//    賽前選人畫面的對手卡、戰鬥中的主將卡和同伴名字旁都有。同伴中毒、弱化時血條旁也有小標記。
//  （載入順序：v56elem、v56ui、v65bal、v25arena 之後）
// ============================================================
// 主將依名字查（v31castb 依隊伍等級換人：五月、九月低等級和高等級是另一位）；同伴依 ARENA_TEAMS 的 key，換人後的同伴依名字（cast）
// 屬性：jin 雷｜mu 木｜shui 水｜huo 火｜tu 土｜xian 仙｜mo 魔
const ARENA_EL = {
  main: {
    醉武公: 'wu',       // 醉拳練了一輩子，靠的是純粹的拳腳功夫
    辣妹子: 'huo',      // 炎嶺火鍋傳人、火鞭
    石燧: 'huo',        // 鐵匠學徒，趁熱打鐵
    祝離: 'huo',        // 炎嶺掌門
    海老大: 'shui',     // 東海船家
    月下狐娘: 'mu',     // 林中狐妖
    翩翩: 'mu',         // 剛化形的蝶妖
    康伏延: 'tu',       // 西域幻戲宗師，流沙幻戲
    血手廚魔: 'mo',     // 魔教護法
  },
  partner: {
    lihanyi: 'wu',      // 厲寒衣：北地刀客，只憑一把刀，不借任何屬性
    jiutong: 'mu',      // 小葫蘆：抱著酒葫蘆的孩子
    masanjiao: 'mu',    // 麻三椒：搧風點火，柴添火旺
    tiemao: 'tu',       // 鐵錨：下盤穩得像沉在海底的錨
    haiyan: 'jin',      // 海燕：在暴風雨裡長大的瞭望手
    huying: 'shui',     // 月影：月光凝成，散開時像水紋
    xuegu: 'jin',       // 血鼓使：鼓聲如雷
    shiqi: 'mo',        // 噬氣使：魔教左使
  },
  cast: {
    石星兒: 'mu',       // 拉風箱送風
    岑竹: 'mu',         // 炎嶺看爐人
    蝶影: 'mu',         // 翩翩的鱗粉幻影
    幻身: 'tu',         // 康伏延的分身，沙子聚成
  },
  WEAK: 120, SAME: 80,
};

const ARENA_RES = {
  // stun：定身沒中的機率｜poison：中毒沒中｜weak：弱化沒中
  main: {
    醉武公: { stun: 0.3, poison: 0.5, weak: 0 },     // 醉步東倒西歪，抓不實；泡了一輩子藥酒，毒只進得去一半
    辣妹子: { stun: 0.2, poison: 0, weak: 0.3 },     // 火氣越打越旺，很難壓住她的力道
    石燧: { stun: 0.2, poison: 0, weak: 0.2 },       // 打鐵練出來的膀子
    祝離: { stun: 0.3, poison: 0, weak: 0.3 },       // 一派掌門，根基紮實
    海老大: { stun: 0.2, poison: 0, weak: 0.4 },     // 在甲板上站了半輩子，浪頭打不垮
    月下狐娘: { stun: 0.25, poison: 0.5, weak: 0 },  // 妖身，毒只進得去一半
    翩翩: { stun: 0.2, poison: 0.5, weak: 0 },       // 也是妖身
    康伏延: { stun: 0.3, poison: 0, weak: 0.2 },     // 身形忽聚忽散，抓不實
    血手廚魔: { stun: 0.25, poison: 1, weak: 0.2 },  // 自己就是練毒掌的，不怕毒；血煞護體護著身子
  },
  partner: {
    lihanyi: { stun: 0.2, poison: 0, weak: 0 },     // 厲寒衣：身法快
    jiutong: { stun: 0.2, poison: 0, weak: 0 },     // 小葫蘆：小孩子，一扭就溜
    masanjiao: { stun: 0.2, poison: 0, weak: 0 },   // 麻三椒
    tiemao: { stun: 0.3, poison: 0, weak: 0.4 },    // 鐵錨：皮粗肉厚、下盤穩
    haiyan: { stun: 0.2, poison: 0, weak: 0 },      // 海燕：身子輕，一掙就掙開
    huying: { stun: 0.2, poison: 1, weak: 0 },      // 月影：月光凝成的影子，沒有血肉可以下毒
    xuegu: { stun: 0.2, poison: 0.5, weak: 0 },     // 血鼓使：魔教中人，身上帶著解藥
    shiqi: { stun: 0.2, poison: 0.5, weak: 0 },     // 噬氣使：同上
  },
  cast: {
    石星兒: { stun: 0.2, poison: 0, weak: 0 },
    岑竹: { stun: 0.2, poison: 0, weak: 0 },
    蝶影: { stun: 0.2, poison: 1, weak: 0 },        // 鱗粉聚成的影子
    幻身: { stun: 0.2, poison: 1, weak: 0 },        // 沙子聚成的分身
  },
  stun: 0.2,   // 表上沒寫的人（比武的人至少都是 0.2：卡上有一個框線的「定」）
};

const Res79 = {
  on() { return typeof Explore !== 'undefined' && !!(Explore.run && Explore.run.arena); },
  // 這個人是誰：同伴 { key, cast }，主將 { main: 名字 }
  who(x, m) {
    if (!x) return null;
    const sp = x.spec || (x.key ? x : null);
    if (sp || x.add) return { key: sp && sp.key, cast: sp && (sp.base31 || null) };
    const mm = m != null ? m : (typeof Arena !== 'undefined' ? Arena.m : null);
    const ch = typeof CHALLENGERS !== 'undefined' && mm ? CHALLENGERS[mm - 1] : null;
    return { main: ch ? ch.name : null };
  },
  pick(T, x, m) {
    const w = Res79.who(x, m); if (!w) return null;
    if (w.main) return T.main[w.main] != null ? T.main[w.main] : null;
    if (w.cast && T.cast[w.cast] != null) return T.cast[w.cast];
    return w.key && T.partner[w.key] != null ? T.partner[w.key] : null;
  },
  tbl(x, m) { return Res79.pick(ARENA_RES, x, m); },
  get(x, k, m) {
    const o = Res79.tbl(x, m);
    if (o && o[k] != null) return o[k];
    return k === 'stun' ? ARENA_RES.stun : 0;
  },
  // 抗性方塊：跟頭目卡（Res65.parts）同一套門檻。[種類, 字, 說明, 0 框線｜1 塗滿｜2 打叉]
  parts(x, m) {
    return Res65.partsOf(Res79.get(x, 'stun', m), Res79.get(x, 'poison', m), Res79.get(x, 'weak', m));   // v84：三級說法跟頭目卡共用
  },
  chips(x, m) {
    const P = Res79.parts(x, m);
    if (!P.length) return '';
    const LV = ['part', '', 'x65'], esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    return P.map(([k, ch, tip, lv]) => `<i class="el56 st65c st65-${k} ${LV[lv]}" data-tip="${esc(tip)}">${ch}</i>`).join('');
  },
  // ---------- 屬性 ----------
  el(x, m) { return Res79.pick(ARENA_EL, x, m) || 'wu'; },
  res(el) {
    const R = {};
    for (const k of EL56.KEYS) R[k] = 100;
    if (el && el !== 'wu') {
      R[el] = ARENA_EL.SAME;
      for (const a in EL56.BEAT) if (EL56.BEAT[a] === el) R[a] = ARENA_EL.WEAK;
    }
    return R;
  },
  ups(el) { return el && el !== 'wu' ? Object.keys(EL56.BEAT).filter((a) => EL56.BEAT[a] === el) : []; },
  esc(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); },
  // 名字旁的屬性方塊（說明跟妖物的一樣）
  elChip(el) {
    const up = Res79.ups(el), N = EL56.NAME;
    const tip = `${N[el]}屬性` + (up.length ? `\n弱：${up.map((k) => N[k]).join('、')}` : '') + (el !== 'wu' ? `\n抗：${N[el]}` : '');
    return `<i class="el56 el-${el}" data-tip="${Res79.esc(tip)}">${N[el]}</i>`;
  },
  // 「弱／抗」一行：抗那一組後面接毒／定／弱
  row(x, m, cls) {
    const el = Res79.el(x, m), up = Res79.ups(el), st = Res79.chips(x, m);
    const ch = (k) => (typeof EL56UI !== 'undefined' ? EL56UI.chip(k) : `<i class="el56 el-${k}">${EL56.NAME[k]}</i>`);
    const dn = (el !== 'wu' ? ch(el) : '') + st;
    if (!up.length && !dn) return '';
    return `<div class="rs56-row ${cls || ''}">${up.length ? `<span class="rs56-g up"><em>弱</em>${up.map(ch).join('')}</span>` : ''}${dn ? `<span class="rs56-g dn"><em>抗</em>${dn}</span>` : ''}</div>`;
  },
  // 同伴只標毒／定／弱（屬性的弱點在名字旁方塊的說明裡，跟一般妖物的同伴一樣）
  stGroup(x, m) { const st = Res79.chips(x, m); return st ? `<span class="rs56-g dn st79">${st}</span>` : ''; },   // 同伴那一格窄，不寫「抗」字
};

(function () {
  if (typeof Res65 === 'undefined') return;
  const R = Res65;
  // 抗性數字：比武時改看 ARENA_RES
  for (const k of ['stun', 'poison', 'weak']) {
    const f0 = R[k];
    R[k] = function (b) { return Res79.on() ? Res79.get(b, k) : f0.apply(this, arguments); };
  }
  // 定身：主將乘上 (1 - 抗定)；同伴照抗定擲一次
  const sk0 = R.stunK, so0 = R.stunOk;
  R.stunK = function (b) { return Res79.on() ? Math.max(0, 1 - Res79.get(b, 'stun')) : sk0.apply(this, arguments); };
  R.stunOk = function (b) { return Res79.on() ? R.roll(Res79.get(b, 'stun')) : so0.apply(this, arguments); };
  // 中毒、弱化：比武也會上身（Res65.afterSkill 原本一看到比武就不做）
  const as0 = Layers.below('Res65.afterSkill', 'v79res', R);
  Layers.add('Res65.afterSkill', 'v79res', function () {
    if (!Res79.on()) return as0.apply(this, arguments);
    const a0 = R.arena;
    R.arena = () => false;
    try { return as0.apply(this, arguments); } finally { R.arena = a0; }
  }, R);
})();

// ---------- 比武同伴：弱化時這一次出手變弱；血條旁的小標記；對手卡上的抗性 ----------
(function () {
  if (typeof Arena === 'undefined' || typeof Explore === 'undefined' || typeof Res65 === 'undefined') return;
  if (Arena.addAct) {
    const aa0 = Layers.below('Arena.addAct', 'v79res', Arena);
    Layers.add('Arena.addAct', 'v79res', function (a) {
      if (!(a && a.wk65)) return aa0.apply(this, arguments);
      const k = Res65.WEAK_ATK || 0.8;
      a.atk *= k;
      try { return aa0.apply(this, arguments); } finally { a.atk /= k; a.wk65 = null; }   // 只到這一次出手（戰鼓是乘上去的，除回來不會吃掉）
    }, Arena);
  }
  if (Explore.drawAdds) {
    const da0 = Layers.below('Explore.drawAdds', 'v79res', Explore);
    Layers.add('Explore.drawAdds', 'v79res', function (g, b) {
      const out = da0.apply(this, arguments);
      const r = Explore.run;
      if (r && r.arena && b && b.adds && g) {
        for (const a of b.adds) {
          if (!(a.hp > 0) || !(a.psn65 || a.wk65)) continue;
          const cx = Explore.addX(a), bx = Math.round(cx - 13), by = 166 - 36 - 6;
          try { Res65.draw(g, a, bx + 26 + 3, by - 2); } catch (e) { Dbg.err(e); }
        }
      }
      return out;
    }, Explore);
  }
  if (Arena.pickUI) {
    const pu0 = Layers.below('Arena.pickUI', 'v79res', Arena);
    Layers.add('Arena.pickUI', 'v79res', function () {
      const out = pu0.apply(this, arguments);
      try {
        const m = Arena.m, seen = {}, list = [null];   // 第一張是主將
        for (const p of Arena.partners(m)) { if (seen[p.key]) continue; seen[p.key] = 1; list.push(p); }
        document.querySelectorAll('.arena-pick .ar-foe').forEach((el, i) => {
          if (i >= list.length || el.querySelector('.ar-res')) return;
          const x = list[i] ? { key: list[i].key, spec: list[i] } : { main: true };
          const lv = el.querySelector('.lv');
          if (lv) lv.insertAdjacentHTML('afterend', Res79.elChip(Res79.el(x, m)));
          const h = Res79.row(x, m, 'ar-res'), box = el.querySelector('.ar-trait');
          if (h && box) box.insertAdjacentHTML('afterend', h);
        });
      } catch (e) { Dbg.err(e); }
      return out;
    }, Arena);
  }
  // 戰鬥中：主將卡名字旁一個屬性方塊、生命條上面一行「弱／抗」；同伴名字旁屬性方塊和毒／定／弱
  if (Explore.render) {
    const rn0 = Layers.below('Explore.render', 'v79res', Explore);
    Layers.add('Explore.render', 'v79res', function () {
      const out = rn0.apply(this, arguments);
      try {
        const r = Explore.run, b = r && r.arena && r.battle;
        if (!b || typeof document === 'undefined') return out;
        document.querySelectorAll('.ex-enemy').forEach((box) => {
          if (!box.querySelector(':scope > .el56')) {
            const lv = box.querySelector(':scope > .lv');
            if (lv) lv.insertAdjacentHTML('afterend', Res79.elChip(Res79.el(b)));
          }
          if (!box.querySelector('.r79')) {
            const h = Res79.row(b, null, 'r79'), hp = box.querySelector(':scope > .ex-hp');
            if (h && hp) hp.insertAdjacentHTML('beforebegin', h);
          }
          box.querySelectorAll('.ex-add').forEach((el, i) => {
            const a = (b.adds || [])[i];
            if (!a || el.querySelector('.el56') || el.classList.contains('down')) return;
            const h = Res79.elChip(Res79.el(a)) + Res79.stGroup(a), sm = el.querySelector('small') || el.querySelector('b');
            if (sm) sm.insertAdjacentHTML('afterend', h);
          });
        });
      } catch (e) { Dbg.err(e); }
      return out;
    }, Explore);
  }
})();

// ---------- 屬性接到比武的戰鬥上（v56elem 的掛鉤一看到比武就跳過，這裡補上比武的那一份） ----------
(function () {
  if (typeof EL56 === 'undefined' || typeof Explore === 'undefined' || typeof Arena === 'undefined') return;
  const E = Explore;
  // 比武對手的敵人定義蓋上屬性，EL56 查表時認得
  const df0 = Layers.below('Arena.def', 'v79res', Arena), pd0 = Layers.below('Arena.pDef', 'v79res', Arena);
  if (df0) Layers.add('Arena.def', 'v79res', function (m) { const d = df0.apply(this, arguments); if (d) d.el79 = Res79.el({ main: true }, m); return d; }, Arena);
  if (pd0) Layers.add('Arena.pDef', 'v79res', function (m, p) { const d = pd0.apply(this, arguments); if (d && p) d.el79 = Res79.el({ key: p.key, spec: p }, m); return d; }, Arena);
  const arDef = (id) => { const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null; return d && d.arena && d.el79 ? d : null; };
  const me0 = Layers.below('EL56.monEl', 'v79res', EL56), rs0 = Layers.below('EL56.res', 'v79res', EL56), k0 = Layers.below('EL56.k', 'v79res', EL56);
  Layers.add('EL56.monEl', 'v79res', function (id) { const d = arDef(id); return d ? d.el79 : me0.apply(this, arguments); }, EL56);
  Layers.add('EL56.res', 'v79res', function (id) { const d = arDef(id); return d ? Res79.res(d.el79) : rs0.apply(this, arguments); }, EL56);
  Layers.add('EL56.k', 'v79res', function (id, el) { const d = arDef(id); if (!d) return k0.apply(this, arguments); const v = Res79.res(d.el79)[el || 'wu']; return v == null ? 1 : v / 100; }, EL56);

  const mark = (k, x, isAdd) => {
    const nt = k <= 0.05 ? '幾乎沒有作用' : k >= 1.15 ? '剋制' : k <= 0.9 ? '被抵抗' : null;
    if (nt && (!isAdd || !EL56.note)) EL56.note = nt;
    if (E.headless) return;
    let t = null, c = null;
    if (k <= 0.05) { t = '無效'; c = '#b8c0d0'; } else if (k >= 1.15) { t = '剋'; c = '#ffb030'; } else if (k <= 0.9) { t = '抗'; c = '#9ab0d8'; }
    if (!t) return;
    if (isAdd) E.floaters.push({ x: E.addX(x) + 10, y: 98, text: t, color: c, t: 0 });
    else if (E.floatEnemy) E.floatEnemy(t, c);
  };
  // 我方打主將、打同伴
  const he0 = Layers.below('Explore.hitEnemy', 'v79res', E);
  Layers.add('Explore.hitEnemy', 'v79res', function (raw, crit, id, o) {
    const r = E.run, b = r && r.battle;
    if (!b || !r.arena) return he0.apply(this, arguments);
    const a = EL56.atkOf(id), kE = EL56.k(b.id, a.el), f = kE * a.syn;
    if (Math.abs(f - 1) < 1e-6) return he0.apply(this, arguments);
    const d0 = b.def;
    b.def = d0 * f;
    let out;
    try { out = he0.call(this, raw * f, crit, id, o); } finally { b.def = d0; }
    if (out >= 0) mark(kE, b, false);
    return out;
  }, E);
  const ha0 = Layers.below('Explore.hitAdd', 'v79res', E);
  Layers.add('Explore.hitAdd', 'v79res', function (x, raw, crit, id, o) {
    const r = E.run;
    if (!x || !r || !r.arena) return ha0.apply(this, arguments);
    const a = EL56.atkOf(id), kE = EL56.k(x.id, a.el), f = kE * a.syn;
    if (Math.abs(f - 1) < 1e-6) return ha0.apply(this, arguments);
    const d0 = x.def;
    x.def = d0 * f;
    let out;
    try { out = ha0.call(this, x, raw * f, crit, id, o); } finally { x.def = d0; }
    mark(kE, x, true);
    return out;
  }, E);
  // 主將打過來：先決定打誰，減傷時看那個人防具的屬性（EL56 的 mitigate 會讀 EL56.inc）
  const eh0 = Layers.below('Explore.enemyHit', 'v79res', E);
  Layers.add('Explore.enemyHit', 'v79res', function () {
    const r = E.run, b = r && r.battle;
    if (!b || !r.arena || !r.party) return eh0.apply(this, arguments);
    const el = Res79.el(b);
    if (el === 'wu') return eh0.apply(this, arguments);
    const H = typeof HP42 !== 'undefined' ? HP42 : null, s = b.sk42 || null;
    let t = s && s.target ? s.target : null, swap = false, p0 = null;
    if (!t && r.hp && H && H.pick) { t = H.pick(r); p0 = H.pick; H.pick = () => t; swap = true; }
    const keep = EL56.inc;
    EL56.inc = t ? { el, t, x: b } : null;
    try { return eh0.apply(this, arguments); } finally { EL56.inc = keep; if (swap) H.pick = p0; }
  }, E);
  // 同伴打過來：v25arena 先算減傷才挑人，所以在算減傷那一刻先替它挑好人（照它原本的挑法），再讓它挑到同一個人
  if (Arena.addAct) {
    const aa0 = Layers.below('Arena.addAct', 'v79res#2', Arena);
    Layers.add('Arena.addAct', 'v79res#2', function (a) {
      const r = E.run, b = r && r.battle;
      const el = a ? Res79.el(a) : 'wu';
      if (!b || !r.arena || el === 'wu' || typeof U === 'undefined') return aa0.apply(this, arguments);
      const mi0 = E.mitigate, pk0 = U.pick;
      let T = null, armed = false;
      E.mitigate = function () {
        if (T == null) {
          const fx = a.afx || {};
          const up = typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party;
          const cast = b.arCast || {}, top = fx.seal ? [...up].sort((x, y) => (cast[y] || 0) - (cast[x] || 0))[0] : null;
          if (top && cast[top]) T = top;
          else {
            T = pk0.call(U, up.length ? up : r.party);
            armed = true;
            U.pick = function (arr) { if (armed && arr && arr.includes && arr.includes(T)) { armed = false; return T; } return pk0.apply(this, arguments); };
          }
        }
        const keep = EL56.inc;
        EL56.inc = T ? { el, t: T, x: a } : null;
        try { return mi0.apply(this, arguments); } finally { EL56.inc = keep; }
      };
      try { return aa0.apply(this, arguments); } finally { E.mitigate = mi0; U.pick = pk0; }
    }, Arena);
  }
  // 自動選招：比武也避開被抵抗的招（EL56.replan 一看到比武就不換，這裡借一個不算比武的 r 給它看）
  if (EL56.replan) {
    const rp0 = Layers.below('EL56.replan', 'v79res', EL56);
    Layers.add('EL56.replan', 'v79res', function (id, b, r, p) {
      if (!(r && r.arena && b && arDef(b.id))) return rp0.apply(this, arguments);
      const q = Object.create(r); q.arena = false;
      return rp0.call(this, id, b, q, p);
    }, EL56);
  }
})();

;
// ===== [v78ko.js] 比武要把對手全部打倒才算贏 =====
// ============================================================
//  v78：比武要把對面全部打倒才算贏
//  ・以前是主將倒下就算贏，同伴不用打。現在主將先倒下的話，比武繼續，要等同伴也全部退下才算贏。
//  ・打頭目不變（頭目倒下，小兵就散了）。
//  ・倒下的主將躺在擂台上：不再出手、不再回血或修甲，也不會再被當成目標；群體攻擊只打還站著的人。
//  ・纏鬥三十回合時，用對面所有人剩下的生命來比。
//  ARENA_KO_ALL = false 可以關掉（測試工具比較新舊規則用）。
// ============================================================
var ARENA_KO_ALL = true;

(function () {
  if (typeof Explore === 'undefined' || typeof Arena === 'undefined') return;
  const E = Explore;
  const on = (r) => ARENA_KO_ALL && r && r.arena;
  const mainOut = (r, b) => on(r) && b && b.hp <= 0;   // 主將已經倒下
  const standing = (b) => E.liveAdds(b);

  // 主將倒下、同伴還站著：記下來，說一句
  function down(r, b) {
    if (r.down78) return;
    r.down78 = true;
    b.hp = 0; b.charging = false; b.stun = false; b.weak = undefined;
    if (b.psn65) b.psn65 = null;
    E.emit('ko', {});
    const names = standing(b).map(a => a.name).join('、');
    E.log(`${b.name}撐不住，退到了擂台邊。${names}還站在場上，比武還沒結束！`, 'good');
  }

  // ---------- 勝負：主將倒下但同伴還在，接著打 ----------
  const w0 = Layers.below('Explore.win', 'v78ko', E);
  Layers.add('Explore.win', 'v78ko', function () {
    const r = E.run, b = r && r.battle;
    if (on(r) && b && !r.over && b.hp <= 0 && standing(b).length) {
      down(r, b);
      if (r.pool <= 0) { r.pool = 0; return E.defeat(); }
      if (E.sync(r)) return E.turnStep();
      E.render();
      return E.beat(() => E.turnStep(), E.pace('add'));
    }
    return w0.apply(this, arguments);
  }, E);
  // 回合結束的中毒：毒倒主將時同伴還在，也是接著打
  if (typeof Res65 !== 'undefined' && Res65.tick) {
    const t0 = Layers.below('Res65.tick', 'v78ko', Res65);
    Layers.add('Res65.tick', 'v78ko', function (b, r) {
      const out = t0.apply(this, arguments);
      if (!on(r) || !b || b.hp > 0) return out;
      if (standing(b).length) { down(r, b); return false; }
      return true;
    }, Res65);
  }

  // ---------- 倒下的主將不再出手 ----------
  const em0 = Layers.below('Explore.enemyMain', 'v78ko', E);
  Layers.add('Explore.enemyMain', 'v78ko', function () {
    const r = E.run, b = r && r.battle;
    if (mainOut(r, b)) { b.actor = null; return false; }
    return em0.apply(this, arguments);
  }, E);
  // 回合結束：倒下的主將不再回血、修甲、越打越凶
  const re0 = Layers.below('Explore.roundEnd', 'v78ko', E);
  Layers.add('Explore.roundEnd', 'v78ko', function () {
    const r = E.run, b = r && r.battle;
    if (!mainOut(r, b)) return re0.apply(this, arguments);
    const mech = b.mech, boss = b.boss;
    b.mech = null; b.boss = false;
    try { return re0.apply(this, arguments); } finally { b.mech = mech; b.boss = boss; }
  }, E);

  // ---------- 目標：只打還站著的人 ----------
  const tg0 = Layers.below('Explore.target', 'v78ko', E);
  Layers.add('Explore.target', 'v78ko', function (b) {
    const r = E.run;
    if (mainOut(r, b)) { const L = standing(b); if (L.length) return L.reduce((x, y) => (y.hp < x.hp ? y : x)); }
    return tg0.apply(this, arguments);
  }, E);
  const am0 = Layers.below('Explore.aimMain', 'v78ko', E);
  Layers.add('Explore.aimMain', 'v78ko', function (plan, b) {
    if (mainOut(E.run, b)) return false;
    return am0.apply(this, arguments);
  }, E);
  // 群體攻擊掃到躺著的主將：不算傷害，戰報裡也不寫他
  const he0 = Layers.below('Explore.hitEnemy', 'v78ko', E);
  Layers.add('Explore.hitEnemy', 'v78ko', function () {
    const r = E.run, b = r && r.battle;
    if (mainOut(r, b)) return 0;
    return he0.apply(this, arguments);
  }, E);
  const md0 = Layers.below('Explore.memberDo', 'v78ko', E);
  Layers.add('Explore.memberDo', 'v78ko', function () {
    const r = E.run, b = r && r.battle;
    if (!mainOut(r, b)) return md0.apply(this, arguments);
    const n0 = r.log.length, nm = b.name;
    const out = md0.apply(this, arguments);
    for (let i = Math.max(0, n0 - 1); i < r.log.length; i++) {
      const L = r.log[i]; if (!L || typeof L.text !== 'string') continue;
      L.text = L.text.split(`${nm} 0、`).join('').split(`、${nm} 0`).join('');
    }
    return out;
  }, E);
  // 同伴全倒時那句「身邊沒有幫手了」，主將已經倒下就不說
  const ad0 = Layers.below('Explore.addDown', 'v78ko', E);
  Layers.add('Explore.addDown', 'v78ko', function () {
    const r = E.run, b = r && r.battle;
    const n0 = r ? r.log.length : 0;
    const out = ad0.apply(this, arguments);
    if (mainOut(r, b) && r.log.length > n0) {
      const L = r.log[r.log.length - 1];
      if (L && /身邊已經沒有幫手了/.test(L.text)) r.log.pop();
    }
    return out;
  }, E);

  // ---------- 纏鬥三十回合：比對面所有人剩下的生命 ----------
  const rd0 = Layers.below('Arena.render', 'v78ko', Arena);
  Layers.add('Arena.render', 'v78ko', function () {
    const r = E.run;
    if (on(r) && !r.battle && !r.over && Arena.b) {
      const b = Arena.b, all = [b, ...(b.adds || [])];
      const left = all.reduce((s, x) => s + Math.max(0, x.hp), 0) / Math.max(1, all.reduce((s, x) => s + x.hpMax, 0));
      const won = left < Math.max(0, r.pool) / r.pool0;
      E.log(`時間到了，街坊們比了比雙方剩下的力氣，${won ? '客棧這邊略勝一籌' : `${b.name}那邊略勝一籌`}。`, 'dim');
      return Arena.end(won);
    }
    return rd0.apply(this, arguments);
  }, Arena);

  // ---------- 畫面：倒下的主將躺在原地 ----------
  const dr0 = Layers.below('Explore.draw', 'v78ko', E);
  Layers.add('Explore.draw', 'v78ko', function (g) {
    const r = E.run;
    if (!(on(r) && r.down78) || !g || typeof getCharSprite !== 'function') return dr0.apply(this, arguments);
    const b = r.battle || Arena.b, d = b && typeof ENEMIES !== 'undefined' ? ENEMIES[b.id] : null, look = d && d.look;
    if (!look) return dr0.apply(this, arguments);
    const imgs = new Set();
    let lie = true;
    const gc0 = getCharSprite, own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage, da0 = E.drawAdds;
    getCharSprite = function (lk) {   // eslint-disable-line no-global-assign
      const spr = gc0.apply(this, arguments);
      if (lie && lk === look && spr) { imgs.add(spr.idle); imgs.add(spr.walk); if (spr.walk2) imgs.add(spr.walk2); }
      return spr;
    };
    // 同伴可能和主將長得一樣（幻身），畫同伴的時候不要動
    E.drawAdds = function () { lie = false; try { return da0.apply(this, arguments); } finally { lie = true; } };
    g.drawImage = function (img) {
      if (lie && imgs.has(img) && arguments.length >= 9) {
        const [, sx, sy, sw, sh, dx, dy, dw, dh] = arguments;
        g.save();
        g.globalAlpha *= 0.75;
        g.translate(Math.round(dx + 6), Math.round(dy + dh));
        g.rotate(-Math.PI / 2);
        di0.call(g, img, sx, sy, sw, sh, 0, 0, dw, dh);
        g.restore();
        return;
      }
      return di0.apply(this, arguments);
    };
    try { return dr0.apply(this, arguments); }
    finally { getCharSprite = gc0; E.drawAdds = da0; if (own) g.drawImage = di0; else delete g.drawImage; }   // eslint-disable-line no-global-assign
  }, E);
})();

;
// ===== [v84mob.js] 一般妖物變強：一周目照等級加生命攻擊（越前期加越多），二周目加三成五，三周目不變 =====
// ============================================================
//  v84：一般妖物變強，主要是一周目
//  ・一周目的一般妖物、精英和同夥：生命、攻擊照妖物的等級乘上倍率，等級越低乘得越多
//    （原本前期的妖物特別弱，第一天晚上不吃藥就打得贏地底暗河的地脈蜥王）
//  ・二周目只加表上加成的三成五；v72 已經另外加強過的祕境（二周目的流霞仙島）不再加
//  ・三周目以後不變（一般戰鬥本來就要打七、八回合）
//  ・頭目、頭目的小兵、比武都不在此列
//  ・跟 v56mob 一樣在 passiveAuras（開打前、排出手順序之前）調整，這時還沒有人出手
//  ・量測紀錄：docs/普通怪物難度調整-2026-12-13.md
// ============================================================
const MOB84 = {
  // [妖物等級, 倍率]，中間照比例內插，超過最後一格就用最後一格
  HP:  [[1, 2.0], [20, 1.75], [40, 1.35], [130, 1.35]],
  ATK: [[1, 1.45], [20, 1.35], [40, 1.12], [130, 1.12]],
  CYC: { 1: 1, 2: 0.35 },   // 各周目用表上加成的幾成（沒寫的周目不加）
  at(T, L) {
    L = Number.isFinite(L) ? L : 1;
    if (L <= T[0][0]) return T[0][1];
    for (let i = 1; i < T.length; i++) if (L <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (L - a) / (b - a); }
    return T[T.length - 1][1];
  },
  share(r) {
    const c = Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1);
    const k = MOB84.CYC[c] ?? 0;
    if (!k) return 0;
    // v72 已經替這個祕境加過生命、攻擊的，不再疊
    if (c >= 2 && typeof LV72 !== 'undefined' && LV72.here(r) && (LV72.BONUS[c] || {})[r.areaId]) return 0;
    return k;
  },
  apply(x, k) {
    if (!x || x._m84 || !(k > 0)) return;
    x._m84 = true;
    const h = 1 + (MOB84.at(MOB84.HP, x.L) - 1) * k, a = 1 + (MOB84.at(MOB84.ATK, x.L) - 1) * k;
    x.hpMax = Math.round(x.hpMax * h); x.hp = Math.round(x.hp * h); x.atk *= a;
  },
};
(function () {
  if (typeof Explore === 'undefined' || !Explore.passiveAuras) return;
  const pa0 = Layers.below('Explore.passiveAuras', 'v84mob', Explore);
  Layers.add('Explore.passiveAuras', 'v84mob', function (b) {
    try {
      const r = Explore.run;
      if (b && !b.boss && r && !r.arena && !(b.d && b.d.arena)) {
        const k = MOB84.share(r);
        MOB84.apply(b, k);
        for (const a of b.adds || []) MOB84.apply(a, k);
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v84mob', e); }
    return pa0.apply(this, arguments);
  }, Explore);
})();

;
// ===== [v86elite.js]  =====
// ============================================================
//  v86：異種（以前的「★精英」）記進怪物圖鑑，很少碰上，但比一般的強
//  ・每個祕境只有兩三種異種（ELITE86.N），各有自己的名字和說明。其他妖物不會變成異種
//  ・劇情裡本來就是首領的妖物（救姜鐵兒的赤鱗蜥王、救玄塵的百屍陣）也算異種（ELITE86.OWN），名字換成仙俠的寫法
//  ・墨羽、蘇嵐事件裡的精英戰，以前打的是三目犬王、玄骨劍將；v157 起換成只在劇情遇到的鐵脊狗王、無名劍意（battle-11 的 v157storyel）
//  ・遇到的機會：一周目 3%；二周目以後照舊 5%、鏡淵 10%（FARM.eliteSpawn）。v100（2026-12-14）：每一輪、每個祕境都改成 10%
//    擲中了但這次的妖物沒有異種時，換成這一層有異種的那一種；這一層都沒有，就當一般的
//  ・強度：隨機遇到的、寶箱跳出來的，在原本精英倍率（EX_ELITE）上面再乘 ELITE86.MUL；劇情精英戰（有 after）照舊
//  ・遇敵畫面的「危險程度」把異種當成高 ELITE86.DANGER 級來看；名字旁邊多一個「異種」小牌子
//  ・戰場上和圖鑑裡的異種，身體外面多一圈紫色妖氣（Explore.enemySprite 換一張描了邊的圖，大小、留白不變）
//  ・異種有自己的樣子：照同類的圖換一套顏色、加一個小特徵（ELITE86.ART，畫法在 FX86；包 MonArt.poseSprite）
//  ・異種戰放自己的戰鬥曲 BGM/異種戰鬥.mp3（包 BGM.scene，只換一般戰鬥那三級）
//  ・圖鑑：異種的卡片接在同類後面，紫色外框；頭目的卡片改成粗金框，四角角飾，四邊鑲古寶石（css/v86.css）
//    遇到一次就記下全部資料。紀錄放在 G.bestiary[妖物].el（赤鱗蜥王、百屍陣用原本那一筆），跟著圖鑑帶到下一輪
//    v100（2026-12-14）：遇到只記下名字和模樣，打倒一次才記下全部資料（跟一般妖物一樣）；萬象之卷的圖鑑也算每一種異種（v85keep）
//    打倒異種也算打倒那種妖物一次。原本的收集數、圖鑑寶箱、萬象之卷都不變
//  ・圖鑑只列這一輪會遇到的妖物：一周目不列偃師地宮、虎牢古關、歸墟海眼、鏡淵（cycle.js 的 NG_AREAS）；
//    三周目才有的，heaven.js 本來就不列
//  ・explore.js 的 Explore.foeName、Explore.dangerLv（v86 加的）在這裡換掉；Explore.ngElite 整個換掉
// ============================================================
const ELITE86 = {
  P1: 0.10,                                            // 一周目遇到異種的機會（二周目以後用 FARM.eliteSpawn）；v100：3% → 10%
  MUL: { hp: 1.3, atk: 1.15, def: 1.1, exp: 1.2 },     // 疊在 EX_ELITE（生命 ×1.8、攻擊 ×1.1、防禦 ×1.1、經驗 ×2.5）上面
  DANGER: 10,                                          // 遇敵畫面判斷危險程度時多算幾級
  COL: ['#b45cff', '#e6c4ff'],                         // 妖氣：貼著身體那一圈、外面淡淡的那一圈
  // 一般妖物的異種：[名字, 圖鑑說明]。每個祕境兩三種
  N: {
    // 後山礦坑（另有赤鱗蜥王）
    rat: ['金齒鼠王', '啃了十幾年礦脈的老鼠王，一口金牙連鐵鎬都咬得斷。'],
    scorpion: ['晶毒蠍后', '晶毒蠍的蠍后，尾刺上的晶毒顏色一直在變。'],
    // 荒山古墓（另有百屍陣）
    wilddog: ['三目犬王', '額頭裂開第三隻眼的野狗，看得見躲起來的魂魄。墓園一帶的野狗都跟著牠跑。'],
    boneknight: ['玄骨劍將', '鎮北將軍手下用劍的副將，骨頭被陵裡的陰氣養得發黑。看見帶劍的人，就要對方拔劍。'],
    // 狐仙古林
    wildfox: ['紫霧菇王', '長得比人還高的迷魂菇，傘下垂著一層紫霧。被紫霧纏上的東西，會一點一點被吸乾。'],
    redfox: ['赤狐夫人', '修了三百年的赤狐，說話輕聲細語，林子裡的狐狸卻沒一隻敢不聽她的。'],
    foxguard: ['白狐衛長', '白狐武士的頭領。玄尾被封印以後，她守著祭壇二十年，一天都沒離開過。'],
    // 偃師地宮
    puppet: ['玄鐵傀儡', '偃師留給自己的貼身護衛，木甲外面又包了一層玄鐵。'],
    gearspider: ['機蛛母', '肚子裡一直在造小機蛛的大機蛛，爬過的地方會掉下一串齒輪。'],
    // 孤峰劍冢
    swordghost: ['劍痴亡魂', '生前一輩子只會練劍的劍客，死了三百年，還是天天在練。'],
    swordcrow: ['寒鐵鴉王', '吞了太多斷劍碎片的老鴉，羽毛摸起來冰冰的，像鐵。'],
    // 摘星台
    jaderabbit: ['月宮兔將', '據說在月宮守過門的兔子，力氣大得能把搗藥杵當棍子掄。'],
    starmoth: ['星砂蛾后', '翅膀上的花紋像一張星圖，一扇就灑下一片星砂。'],
    // 虎牢古關
    warhorse: ['火鬃戰駒', '鬃毛燒成一片火的戰馬，跑起來整座關口都聽得見蹄聲。'],
    banneret: ['帥旗亡魂', '扛主帥大旗的旗手，旗上的字早就看不清了，他還是不肯放手。'],
    // 流霞仙島
    xiacrane: ['千歲仙鶴', '在仙島上活了一千年的老鶴，據說背上載過仙人。'],
    peachspirit: ['蟠桃樹王', '三千年才結一次果的老桃樹精，樹皮上刻著很多人的名字。'],
    xiacarp: ['龍門金鯉', '差一點就跳過龍門的金鯉，頭上已經長出兩根龍鬚。'],
    // 歸墟海眼
    jiaoghost: ['黑珠鮫后', '鮫人的王后。鮫人哭出來的是珍珠，她哭出來的珠子是黑的。'],
    lanternfish: ['冥燈魚王', '頭上的燈比月亮還亮，深海裡的魚都跟著牠的燈游。'],
    // 鏡淵
    mirrorimp: ['千鏡妖', '身上每一塊碎鏡照出來的人，都跟本人有一點不一樣。'],
    regretwisp: ['執念', '放不下的悔念越積越深，最後成了執念。'],
    // 雲海天闕
    thunderroc: ['九天雷鵬', '翅膀一扇就是一道雷的大鵬，飛得比雲海還高。'],
    clockturtle: ['千漏玄龜', '背上馱著好幾座漏壺的老龜，每一座記的時辰都不一樣。'],
  },
  // 本來就是首領、只在事件裡遇到的妖物：整種都算異種（名字換掉，劇情裡的「屍群」這種說法不動）
  OWN: {
    cavelord: ['赤鱗蜥王', '地脈蜥王裡最老的一隻，體型大上一倍，鱗片紅得發黑。地底暗河一帶的蜥蜴都聽牠的。'],
    horde: ['百屍陣', '亂葬崗上成百的殭屍擠成一堵牆，推也推不動，砍也砍不完。'],
  },
  // 異種自己的樣子：照同類的圖換一套顏色（pal，只寫要換的字母），再加一個小特徵（fx，畫法在 FX86）
  //   數字字母 '1''2''3' 是小特徵用的顏色，避開各造型自己的字母。位置寫成身體範圍的比例（0＝最左／最上，1＝最右／最下），妖物都面向左邊
  ART: {
    rat: { pal: { a: '#5a3a26', b: '#2e1c12', w: '#ffd040', e: '#ff2a2a', o: '#1e120c', 1: '#f0c030', 2: '#e03030' }, fx: [['crown', 0.3, 1]] },
    scorpion: { pal: { a: '#7a1e4a', b: '#4a0c2c', c: '#40f0c8', e: '#ffe040', w: '#d8fff4', o: '#1a0610', 1: '#40f0c8' }, fx: [['spikes', 0.3, 0.55, 3, 2.4, 0.35, '1']] },
    wilddog: { pal: { a: '#4a4652', b: '#2a2732', e: '#ffb020', w: '#e8e4dc', o: '#141018', 1: '#d8fff0', 2: '#20f080' }, fx: [['eye3', 0.2, 0.9]] },
    boneknight: { pal: { w: '#4e4860', y: '#a8b4cc', e: '#a8f4ff', k: '#c0d0e8', r: '#3a2a6a', o: '#0c0a14', 1: '#60c8ff', 2: '#e0faff' }, fx: [['flame', 0.47, 3.2, 2.2]] },
    wildfox: { pal: { a: '#7a2a9a', b: '#3a0a50', o: '#14041c', e: '#ff6080', q: '#ff90e0', w: '#f0d8ff' } },
    redfox: { pal: { a: '#a82050', o: '#24040e', e: '#ffd040', w: '#ffd8e4', 1: '#f0c030', 2: '#ff4060', 3: '#fff0a0' }, fx: [['hairpin', 0.24]] },
    foxguard: { pal: { a: '#f8f6ff', o: '#2a1630', e: '#ff3050', w: '#f0c050', 1: '#f0c030', 2: '#e02838' }, fx: [['plume', 0.25, '2']] },
    puppet: { pal: { a: '#4a4e5a', b: '#2a2d36', c: '#c8903a', e: '#ff4a2a', y: '#7a808e', k: '#e0e4ec', o: '#0c0c10', 1: '#d0a040' }, fx: [['horns', 0.5, 2.0, 2.0, '1']] },
    gearspider: { pal: { a: '#3a7a68', b: '#1e463c', c: '#e8c060', e: '#ff3a3a', w: '#c8f0e0', o: '#081410', 1: '#d8a840', 2: '#5a3a10' }, fx: [['gear', 0.62, 0.5, 2.0]] },
    swordghost: { pal: { a: '#b8b0c0', b: '#887c94', h: '#3a2830', r: '#8a2a3a', e: '#ff4848', w: '#f4eef0', o: '#120a0e', 1: '#d02838' }, fx: [['ribbon', 0.6, 1.4, '1']] },
    swordcrow: { pal: { a: '#3e5878', b: '#1e2c42', c: '#a8d0f0', y: '#e4f2ff', w: '#4a5c78', e: '#9ae8ff', o: '#04080e', 1: '#f4fbff', 2: '#7a8ca4' }, fx: [['crest', 0.18, 3, '1']] },
    jaderabbit: { pal: { a: '#fff2d4', b: '#e2c890', p: '#ffb070', e: '#c01838', g: '#e0b040', k: '#a8783a', o: '#4a3420', 1: '#f0c030' }, fx: [['crescent', 0.4, 1.8, '1']] },
    starmoth: { pal: { a: '#2a1c50', b: '#140c30', c: '#ffe8a0', y: '#e4d0ff', e: '#ff80ff', o: '#08041a', 1: '#ffe070' }, fx: [['stars', [[0.18, 0.3], [0.28, 0.45], [0.72, 0.3], [0.82, 0.45], [0.25, 0.62], [0.75, 0.62]]]] },
    warhorse: { pal: { a: '#2c1c1c', b: '#160c0c', r: '#ff6a10', q: '#fff080', e: '#ff3010', k: '#d8a040', o: '#0a0404', w: '#f0b090', 1: '#ff7a18', 2: '#fff070' }, fx: [['flames', 0.17, 0.32, 3]] },
    banneret: { pal: { a: '#3a2a3c', b: '#22161f', c: '#ff4a20', r: '#e0b030', e: '#40e8ff', y: '#b8a090', o: '#0a0608', 1: '#d8a838', 2: '#e02828' }, fx: [['plume', 0.35, '2']] },
    xiacrane: { pal: { a: '#fff0c8', b: '#e0b45c', c: '#ff2a3a', n: '#3a2a48', q: '#a8d8ff', y: '#f0b030', o: '#2a1a20', 1: '#ffd870', 2: '#ff8aa0' }, fx: [['plumes', 0.1, '1']] },
    peachspirit: { pal: { a: '#ff78a8', b: '#5a3420', r: '#e89020', y: '#ffd080', e: '#ffe060', w: '#fff0f4', o: '#280614', 1: '#ffb040', 2: '#50b040', 3: '#fff0c0' }, fx: [['peaches', [[0.28, 0.6], [0.55, 0.3], [0.78, 0.8]]]] },
    xiacarp: { pal: { a: '#ffc828', b: '#e08810', c: '#ff2a3a', y: '#fff09a', o: '#3a1404', 1: '#ffe080' }, fx: [['whiskers', 0.04, 0.42, '1']] },
    jiaoghost: { pal: { a: '#4a6c7c', b: '#2a4454', h: '#08141c', w: '#e4eef4', e: '#d8a8ff', r: '#183a50', o: '#040a10', 1: '#1a1424', 3: '#c8b8e8' }, fx: [['pearls', 0.32, 5]] },
    lanternfish: { pal: { a: '#4a1a2c', b: '#260c16', c: '#7a2a44', e: '#a8ffd8', w: '#c8ffe8', t: '#f4f4ea', o: '#0a0206', 1: '#b84060' }, fx: [['spikes', 0.5, 0.78, 3, 2.2, 0.15, '1']] },
    mirrorimp: { pal: { a: '#9a88c8', c: '#fff0ff', e: '#ff50e0', w: '#e0d0ff', o: '#140c24', 1: '#d8c8ff', 2: '#ffffff' }, fx: [['shards', [[-0.06, 0.18, 2.2], [1.04, 0.55, 1.9], [0.2, 1.0, 1.6]]]] },
    regretwisp: { pal: { a: '#6e3450', b: '#4a1c32', h: '#1a0812', w: '#f4c8d8', e: '#ff2040', r: '#3a0a1a', o: '#0c0408', 1: '#e02040' }, fx: [['threads', [[0.45, 3], [0.62, 4]]]] },
    thunderroc: { pal: { a: '#2c2c5c', b: '#16163c', c: '#e8f4ff', y: '#b0c4ff', e: '#ffffff', w: '#c8a8ff', o: '#06061a', 1: '#ffffff', 2: '#e0c8ff' }, fx: [['bolts', [[0.6, 0.24, 2.4], [0.8, 0.4, 2.0]]]] },
    clockturtle: { pal: { a: '#2a3838', b: '#141e1e', c: '#e8c060', e: '#80ffd0', w: '#ffe8a0', k: '#a87830', o: '#060808', 1: '#a87830', 2: '#e8c060', 3: '#80d8ff' }, fx: [['pots', [[0.3, 3.0], [0.8, 2.6]]]] },
  },
  // 遇到異種時多說的一句（接在「擋住了去路」後面）
  ENC: [
    '牠身上的妖氣比同類濃得多，是修行多年的異種。',
    '附近的妖物全都躲得遠遠的。這是一隻異種。',
    '光是站在那裡，就壓得人喘不過氣。是異種。',
  ],
};

// 小特徵的畫法：P 是妖物的畫布（24 格座標），B 是身體的量尺，f 是動畫格。位置寫成站姿身體範圍的比例（0＝最左／最上，1＝最右／最下）
//   B.top(比例, 從哪個比例開始往下找)：那一欄身體最上面的點；B.at(比例x, 比例y)：身上某一點；B.bot(比例)：那一欄身體最下面的點
//   三個都回傳 [x, y]，已經換算到這個姿勢下的位置（頭往前伸、身體往後仰都跟得上）
const FX86 = {
  // 頭上的小金冠（三個尖、中間一顆紅寶石）
  crown(P, B, f, [fx, s = 1]) {
    const [x, y] = B.top(fx);
    P.r(x - 1.6 * s, y - 1.3 * s, 3.2 * s, 1.3 * s, '1');
    P.t(x - 1.6 * s, y - 1.2 * s, x - 1.1 * s, y - 2.9 * s, x - 0.5 * s, y - 1.2 * s, '1');
    P.t(x - 0.6 * s, y - 1.2 * s, x, y - 3.3 * s, x + 0.6 * s, y - 1.2 * s, '1');
    P.t(x + 0.5 * s, y - 1.2 * s, x + 1.1 * s, y - 2.9 * s, x + 1.6 * s, y - 1.2 * s, '1');
    P.d(x - 0.4, y - 1.0, '2', 0.8, 0.7);
  },
  // 背上一排尖刺（往後斜）
  spikes(P, B, f, [fx0, fx1, n, h, fy0 = 0, L = '1']) {
    for (let i = 0; i < n; i++) {
      const r = n > 1 ? fx0 + (fx1 - fx0) * i / (n - 1) : fx0, [x, y] = B.top(r, fy0), hh = h * (i === Math.floor(n / 2) ? 1.15 : 0.9);
      P.t(x - 0.8, y + 0.6, x + 0.8, y + 0.6, x + 0.5, y - hh, L);
    }
  },
  // 額頭的第三隻眼
  eye3(P, B, f, [fx, dy]) {
    const [x, y0] = B.top(fx), y = y0 + dy;
    P.e(x, y, 0.9, 1.3, 'o', true);
    P.e(x, y, 0.55, 0.95, '1', true);
    P.d(x - 0.25, y - 0.3, '2', 0.55, 0.8);
  },
  // 頭頂的鬼火
  flame(P, B, f, [fx, h, w]) {
    const [x, y] = B.top(fx);
    P.flame(x, y + 0.6, w, h, '2', '1', f);
  },
  // 額頭一撮白毛
  tuft(P, B, f, [fx, L = '1']) {
    const [x, y] = B.top(fx);
    P.l(x - 0.3, y + 0.6, x - 1.0, y - 1.6, L, 0.9).l(x + 0.3, y + 0.5, x + 0.2, y - 1.9, L, 0.9).l(x + 0.8, y + 0.6, x + 1.6, y - 1.2, L, 0.8);
  },
  // 金髮簪＋紅花
  hairpin(P, B, f, [fx]) {
    const [x, y] = B.top(fx);
    P.l(x - 1.4, y + 0.6, x + 2.4, y - 1.6, '1', 0.6);
    P.e(x - 1.2, y - 0.4, 1.1, 1.0, '2');
    P.d(x - 1.4, y - 0.6, '3', 0.6, 0.6);
  },
  // 頭盔上的紅纓（往後飄）
  plume(P, B, f, [fx, L = '2']) {
    const [x, y] = B.top(fx);
    P.l(x, y + 0.3, x + 0.2, y - 1.4, '1', 0.6);
    P.e(x + 0.6, y - 2.0, 1.2, 0.9, L).l(x + 0.6, y - 2.0, x + 2.6, y - 1.1 + f * 0.3, L, 1.0);
  },
  // 兩根短角
  horns(P, B, f, [fx, gap, h, L = '1']) {
    const [x, y] = B.top(fx);
    for (const dx of [-gap / 2, gap / 2]) P.t(x + dx - 0.6, y + 0.6, x + dx + 0.6, y + 0.6, x + dx + 0.5, y - h, L);
  },
  // 背上的大齒輪
  gear(P, B, f, [fx, dy, r]) {
    const [x, y0] = B.top(fx), y = y0 + dy;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + f * 0.2; P.e(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.6, 0.6, '1'); }
    P.e(x, y, r, r, '1');
    P.e(x, y, r * 0.42, r * 0.42, '2', true);
  },
  // 頭帶和往後飄的兩條帶子
  ribbon(P, B, f, [fx, dy, L = '1']) {
    const [x, y0] = B.top(fx), y = y0 + dy;
    P.l(x - 1.4, y, x + 1.4, y, L, 0.8);
    P.l(x + 1.4, y, x + 3.6, y + 0.9 + f * 0.4, L, 0.6).l(x + 1.4, y + 0.3, x + 3.1, y + 2.2 - f * 0.3, L, 0.6);
  },
  // 頭上幾根斷劍似的羽冠
  crest(P, B, f, [fx, n, L = '1']) {
    const [x, y] = B.top(fx);
    for (let i = 0; i < n; i++) { const bx = x + i * 1.1; P.t(bx - 0.6, y + 0.6, bx + 0.6, y + 0.6, bx + 1.3, y - 3.4 + i * 0.5, L).l(bx, y + 0.2, bx + 1.0, y - 2.6 + i * 0.5, '2', 0.3, true); }
  },
  // 額頭的彎月
  crescent(P, B, f, [fx, dy, L = '1']) {
    const [x, y0] = B.top(fx), y = y0 + dy, pts = [];
    for (let a = 110; a <= 250; a += 35) pts.push([x + Math.cos(a * Math.PI / 180) * 1.3, y + Math.sin(a * Math.PI / 180) * 1.3]);
    for (let i = 1; i < pts.length; i++) P.l(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], L, 0.6, true);
  },
  // 翅膀上的星點（只點在身上）
  stars(P, B, f, [list]) {
    list.forEach(([fx, fy], i) => {
      const [x, y] = B.at(fx, fy);
      if (!B.has(x, y)) return;
      const a = (i + f) % 2 ? 0.8 : 1.2;
      P.d(x - 0.4, y - 0.4, '1', 0.8, 0.8).d(x - a, y - 0.2, '1', a * 2, 0.45).d(x - 0.2, y - a, '1', 0.45, a * 2);
    });
  },
  // 鬃毛上的火
  flames(P, B, f, [fx0, fx1, n]) {
    for (let i = 0; i < n; i++) {
      const r = fx0 + (fx1 - fx0) * i / Math.max(1, n - 1), [x, y] = B.top(r);
      P.flame(x, y + 0.8, 1.5, 2.6 + (i % 2) * 0.5, '2', '1', (f + i) % 2);
    }
  },
  // 頭上往後的兩根長冠羽
  plumes(P, B, f, [fx, L = '1']) {
    const [x, y] = B.top(fx);
    P.l(x, y + 0.3, x + 2.2, y - 1.4, L, 0.5).l(x + 2.2, y - 1.4, x + 4.4, y - 1.6 + f * 0.3, L, 0.5);
    P.l(x + 0.4, y + 0.5, x + 2.6, y - 0.4, L, 0.5).l(x + 2.6, y - 0.4, x + 4.6, y - 0.1 + f * 0.3, L, 0.5);
  },
  // 樹冠上的金桃
  peaches(P, B, f, [list]) {
    for (const [fx, dy] of list) {
      const [x, y0] = B.top(fx), y = y0 + dy;
      P.e(x, y, 1.1, 1.0, '1');
      P.d(x - 0.5, y - 0.5, '3', 0.5, 0.5);
      P.e(x + 0.8, y - 0.9, 0.6, 0.35, '2');
    }
  },
  // 嘴邊的兩根龍鬚
  whiskers(P, B, f, [fx, fy, L = '1']) {
    const [x, y] = B.at(fx, fy), w = f * 0.3;
    P.l(x, y, x - 1.8, y - 0.9, L, 0.5).l(x - 1.8, y - 0.9, x - 3.2, y - 0.2 + w, L, 0.5);
    P.l(x, y + 0.6, x - 1.6, y + 1.6, L, 0.5).l(x - 1.6, y + 1.6, x - 2.6, y + 3.0 - w, L, 0.5);
  },
  // 頭上一圈黑珍珠
  pearls(P, B, f, [fx, n]) {
    const [x, y] = B.top(fx);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * i / (n - 1), px = x - Math.cos(a) * 1.9, py = y - 0.3 - Math.sin(a) * 1.1;
      P.e(px, py, 0.6, 0.6, '1');
      P.d(px - 0.3, py - 0.3, '3', 0.4, 0.4);
    }
  },
  // 身邊飄著的小鏡片（可以在身體範圍外面）
  shards(P, B, f, [list]) {
    list.forEach(([fx, fy, s], i) => {
      const [x, y0] = B.at(fx, fy), y = y0 + ((i + f) % 2 ? -0.4 : 0.4);
      P.t(x, y - s, x + s * 0.6, y, x, y + s, '1').t(x, y - s, x - s * 0.6, y, x, y + s, '1');
      P.d(x - 0.2, y - s * 0.4, '2', 0.4, 0.6);
    });
  },
  // 身下垂著的紅線
  threads(P, B, f, [list]) {
    list.forEach(([fx, len], i) => {
      const [x, y0] = B.bot(fx), y = y0 - 0.4, w = (i + f) % 2 ? 0.5 : -0.5;
      P.l(x, y, x + w, y + len * 0.6, '1', 0.5).l(x + w, y + len * 0.6, x - w * 0.6, y + len, '1', 0.5);
    });
  },
  // 翅膀上的閃電
  bolts(P, B, f, [list]) {
    list.forEach(([fx, fy, s], i) => {
      const [x, y] = B.at(fx, fy), L = (i + f) % 2 ? '1' : '2';
      P.l(x + 0.4 * s, y - s, x - 0.3 * s, y - 0.1 * s, L, 0.9, true).l(x - 0.3 * s, y - 0.1 * s, x + 0.3 * s, y + 0.1 * s, L, 0.9, true).l(x + 0.3 * s, y + 0.1 * s, x - 0.4 * s, y + s, L, 0.9, true);
    });
  },
  // 殼上的小漏壺
  pots(P, B, f, [list]) {
    for (const [fx, h] of list) {
      const [x, y] = B.top(fx, 0.25);
      P.r(x - 1.1, y - h, 2.2, h + 0.4, '1');
      P.e(x, y - h, 1.4, 0.6, '2');
      P.d(x - 0.3, y - h + 0.7, '3', 0.6, 1.1);
    }
  },
};

const Elite86 = {
  pend: null, drawEl: null,
  cache: typeof WeakMap !== 'undefined' ? new WeakMap() : null, urls: {},
  // 一般妖物的異種／整種都是異種的劇情妖物
  isVar(id) { return !!(ELITE86.N[id] && typeof ENEMIES !== 'undefined' && ENEMIES[id] && !ENEMIES[id].boss && !ENEMIES[id].arena); },
  isOwn(id) { return !!(ELITE86.OWN[id] && typeof ENEMIES !== 'undefined' && ENEMIES[id]); },
  has(id) { return Elite86.isVar(id) || Elite86.isOwn(id); },
  // 圖鑑卡片用的 id：一般妖物的異種加上 el:，劇情妖物用原本的
  key(id) { return Elite86.isVar(id) ? 'el:' + id : id; },
  name(id) { const n = ELITE86.N[id] || ELITE86.OWN[id]; return n ? n[0] : (ENEMIES[id] ? ENEMIES[id].name : String(id)); },
  info(id) { const n = ELITE86.N[id] || ELITE86.OWN[id]; return n ? n[1] : ''; },
  ng() { return !!(typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng()); },
  // 紀錄：一般妖物的異種放在 G.bestiary[id].el；劇情妖物用 G.bestiary[id]
  get(id) {
    const e = typeof G !== 'undefined' && G && G.bestiary && G.bestiary[id];
    if (!e) return null;
    return Elite86.isOwn(id) ? e : (e.el || null);
  },
  rec(id) {
    const b = Bestiary.rec(id);
    if (Elite86.isOwn(id)) { b.s = 1; return b; }
    return b.el || (b.el = { s: 1, k: 0, d: {} });
  },
  // 遇到了：第一次遇到記下名字和模樣（v100：全部資料要打倒才記）
  seen(id) {
    if (typeof G === 'undefined' || !G || !Elite86.has(id) || typeof Bestiary === 'undefined') return false;
    const e = Elite86.rec(id);
    if (e.m != null) return false;
    e.m = G.day;
    if (typeof Explore !== 'undefined' && Explore.log && !(e.k > 0)) Explore.log(`📖 怪物圖鑑記下了異種「${Elite86.name(id)}」的模樣。`, 'up');
    return true;
  },
  // 這一輪圖鑑裡看得到的異種（同類不在這一輪的圖鑑裡，就不列）
  shown() {
    const ids = typeof Bestiary !== 'undefined' ? Bestiary.ids() : [];
    return ids.filter((id) => Elite86.has(id));
  },
  met(id) { const e = Elite86.get(id); return !!(e && (e.m != null || e.k > 0)); },
  seenCount() { return Elite86.shown().filter((id) => Elite86.met(id)).length; },
  // v100：打倒過的異種（圖鑑收了幾種）
  got(id) { const e = Elite86.get(id); return !!(e && e.k > 0); },
  gotCount() { return Elite86.shown().filter((id) => Elite86.got(id)).length; },
  // 一般妖物的異種被打倒：記次數、等級、掉落物（打倒同類的那一筆由 Bestiary.kill 自己記）
  kill(b, drops) {
    const e = Elite86.rec(b.id);
    if (e.m == null) e.m = G.day;
    e.k = (e.k || 0) + 1;
    e.lv = Math.max(e.lv || 0, b.L || 0);
    e.d = e.d || {};
    for (const k of drops || []) e.d[k] = (e.d[k] || 0) + 1;
    if (e.k === 1) {
      e.f = G.day;
      if (typeof Explore !== 'undefined' && Explore.log) Explore.log(`📖 怪物圖鑑新增異種「${Elite86.name(b.id)}」（已收集 ${Elite86.gotCount()}／${Elite86.shown().length} 種）`, 'up');
    }
  },
  // 這一場是不是異種（遇敵、開打、剛打倒的那一下都算）
  cur() {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r) return null;
    if (r.battle) return r.battle.el86 ? r.battle.id : null;
    if (r.encounter) return r.encounter.opts && r.encounter.opts.el86 ? r.encounter.spec.id : null;
    const lf = Explore.lastFoes;
    return lf && lf.el86 ? lf.id : null;
  },
  // 一周目 3%；二周目以後照 v19 的機會
  chance(r) {
    if (!Elite86.ng()) return ELITE86.P1;
    const sp = typeof FARM !== 'undefined' && FARM.eliteSpawn;
    return sp ? (r.areaId === 'jing' ? sp.jing : sp.ng) : 0.05;
  },
  // 這一層有異種的妖物，挑一種（等級照這一層的寫法）
  floorPick() {
    const f = typeof Explore !== 'undefined' && Explore.floorDef ? Explore.floorDef() : null;
    const L = ((f && f.enemies) || []).map((e) => (Array.isArray(e) ? { id: e[0], L: e[1] } : { id: e })).filter((m) => Elite86.isVar(m.id));
    return L.length ? Object.assign({}, U.pick(L)) : null;
  },

  // ---------- 妖氣外框 ----------
  // 描一圈紫色的邊：貼著身體一格、外面兩格淡淡的。大小、留白（pad43）都跟原圖一樣，別的檔案照寬度認妖物不會認錯
  aura(src) {
    if (!src || !src.width || typeof document === 'undefined') return src;
    const C = Elite86.cache;
    if (C && C.has(src)) return C.get(src);
    const W = src.width, H = src.height;
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const s = mk(), sg = s.getContext('2d'), c = mk(), g = c.getContext('2d');
    sg.imageSmoothingEnabled = false; g.imageSmoothingEnabled = false;
    sg.drawImage(src, 0, 0);
    sg.globalCompositeOperation = 'source-in';
    sg.fillStyle = ELITE86.COL[1]; sg.fillRect(0, 0, W, H);
    g.globalAlpha = 0.38;
    for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) g.drawImage(s, dx, dy);
    sg.fillStyle = ELITE86.COL[0]; sg.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(s, dx, dy);
    g.drawImage(src, 0, 0);
    for (const k of Object.keys(src)) { try { c[k] = src[k]; } catch (e) { Dbg.err(e); } }
    if (src.pad43 != null) c.pad43 = src.pad43;
    if (C) C.set(src, c);
    return c;
  },
  // ---------- 異種自己的圖 ----------
  // 身體的量尺。Q 是站姿的格子，P 是這個姿勢的格子（站姿時同一個）；格子四邊有留白 m
  //   位置先在站姿上找，再拿那一點附近的一小塊去這個姿勢的身體上比對，找出它移到哪裡（出招時頭往前伸、蓄力時往後仰）
  box(Q, P) {
    P = P || Q;
    const S = Q.S, k = Q.k, m = (S - 24 * k) / 2, gq = Q.g, gp = P.g;
    let x0 = S, x1 = -1, y0 = S, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (gq[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const U = (p) => (p - m) / k, R = (u) => Math.round(u * k + m);
    const B = { x0: U(x0), y0: U(y0), w: U(x1 + 1) - U(x0), h: U(y1 + 1) - U(y0) };
    B.X = (fx) => B.x0 + fx * B.w;
    B.Y = (fy) => B.y0 + fy * B.h;
    const on = (g, x, y) => x >= 0 && y >= 0 && x < S && y < S && !!g[y * S + x];
    const memo = {};
    const map = (ux, uy) => {
      if (P === Q) return [ux, uy];
      const cx = R(ux), cy = R(uy), key = cx + ',' + cy;
      if (memo[key]) return memo[key];
      const W = Math.max(6, Math.round(6 * k)), D = Math.max(6, Math.round(8 * k));
      let best = -1, bx = 0, by = 0;
      for (let dy = -D; dy <= D; dy++) for (let dx = -D; dx <= D; dx++) {
        let sc = 0;
        for (let y = cy - W; y <= cy + W; y++) for (let x = cx - W; x <= cx + W; x++) if (on(gq, x, y) === on(gp, x + dx, y + dy)) sc++;
        sc -= (Math.abs(dx) + Math.abs(dy)) * 0.01;   // 一樣好的時候選移得少的
        if (sc > best) { best = sc; bx = dx; by = dy; }
      }
      return (memo[key] = [ux + bx / k, uy + by / k]);
    };
    // 那一欄身體最上面（從 fy0 那個高度開始往下找，避開翹起來的尾巴）
    B.top = (fx, fy0 = 0) => {
      const ux = B.X(fx), x = R(ux);
      let uy = B.Y(fy0);
      if (x >= 0 && x < S) for (let y = Math.max(0, R(B.Y(fy0))); y < S; y++) if (gq[y * S + x]) { uy = U(y); break; }
      return map(ux, uy);
    };
    B.at = (fx, fy) => map(B.X(fx), B.Y(fy));
    B.bot = (fx) => {
      const ux = B.X(fx), x = R(ux);
      let uy = B.y0 + B.h;
      if (x >= 0 && x < S) for (let y = S - 1; y >= 0; y--) if (gq[y * S + x]) { uy = U(y + 1); break; }
      return map(ux, uy);
    };
    B.has = (ux, uy) => on(gp, Math.floor(ux * k + m), Math.floor(uy * k + m));
    return B;
  },
  feat(P, id, f) {
    const A = ELITE86.ART[id];
    if (!A || !A.fx) return;
    // 不是站姿的時候，另外畫一份站姿的格子來量位置（出招、蓄力時舉起的兵器不會被當成頭）
    let Q = P;
    if (P._pose && P._pose !== 'idle' && typeof MON_DRAW !== 'undefined' && typeof MonPix !== 'undefined') {
      const fn = MON_DRAW[MonArt.formOf(id)], size = Math.round(P.k * 24), m = (P.S - size) / 2;
      if (fn) {
        Q = new MonPix(size);
        Q.S = P.S; Q.g = new Array(Q.S * Q.S).fill(null);
        const put0 = MonPix.prototype.put;
        Q.put = function (x, y, L, ns) { return put0.call(this, x + m, y + m, L, ns); };
        Q.setPose('idle', f);
        fn(Q, f, ENEMIES[id]);
      }
    }
    const B = Elite86.box(Q, P);
    if (!B) return;
    // 這些妖物的姿勢都是自己重畫的，位置已經換算好，畫的時候先關掉 v43 的整體變形，不然會再歪一次
    const pose0 = P._pose;
    P._pose = 'idle';
    try {
      for (const x of A.fx) { const fn = FX86[x[0]]; if (fn) fn(P, B, f || 0, x.slice(1)); }
    } finally { P._pose = pose0; }
  },
  // 畫一張異種的圖：暫時把同類換成異種的顏色、加上小特徵，畫完換回來（同類那張快取也放回去）
  art(ps0, id, size, pose, frame) {
    size = size || 24; pose = pose || 'idle'; frame = frame || 0;
    const key = 'el86:' + id + ':' + size + ':' + pose + ':' + frame;
    if (PX.cache.has(key)) return PX.cache.get(key);
    const A = ELITE86.ART[id], d0 = ENEMIES[id];
    const form = MonArt.formOf(id), nkey = 'en43c:' + id + ':' + form + ':' + size + ':' + pose + ':' + frame;
    const DET = MonArt.DETAIL43;
    const hadC = PX.cache.has(nkey), oldC = hadC ? PX.cache.get(nkey) : null;
    const hadD = !!DET && Object.prototype.hasOwnProperty.call(DET, form), oldD = hadD ? DET[form] : undefined;
    let c;
    try {
      ENEMIES[id] = Object.assign({}, d0, { pal: Object.assign({}, d0.pal, A.pal), el86: true });
      if (DET) DET[form] = function (P, f) {
        if (oldD) oldD.apply(this, arguments);
        try { Elite86.feat(P, id, f); } catch (e) { if (typeof console !== 'undefined') console.warn('v86elite art', e); }
      };
      PX.cache.delete(nkey);
      c = ps0.call(MonArt, id, size, pose, frame);
    } finally {
      ENEMIES[id] = d0;
      if (DET) { if (hadD) DET[form] = oldD; else delete DET[form]; }
      if (hadC) PX.cache.set(nkey, oldC); else PX.cache.delete(nkey);
    }
    PX.cache.set(key, c);
    return c;
  },
  // 圖鑑用的圖：跟 Bestiary.sprite 一樣裁成正方形，只是先描好邊（還沒遇過的剪影不描邊，描了邊的剪影會糊成一團）
  sprite(id, scale, dark) {
    const key = id + ':' + scale + (dark ? ':d' : '');
    if (Elite86.urls[key]) return Elite86.urls[key];
    const size = Explore.foeW ? Math.max(24, Explore.foeW(id) / 2) : 24;
    let src;
    Elite86.drawEl = id;
    try { src = typeof MonArt !== 'undefined' ? MonArt.sprite(id, size, 0) : Explore.enemySprite(id); } finally { Elite86.drawEl = null; }
    const pad = src.pad43;
    if (!dark) src = Elite86.aura(src);
    let sx = 0, sy = 0, sw = src.width;
    if (pad) {
      const W = src.width, d = src.getContext('2d').getImageData(0, 0, W, W).data, base = W - 2 * pad;
      let x0 = W, x1 = -1, y0 = W, y1 = -1;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= 0) { sw = Math.min(W, Math.max(base, x1 - x0 + 1, y1 - y0 + 1)); sx = Math.max(0, Math.min(W - sw, Math.round((x0 + x1 + 1 - sw) / 2))); sy = Math.max(0, Math.min(W - sw, Math.round((y0 + y1 + 1 - sw) / 2))); }
    }
    const k = Math.max(1, Math.round(16 * scale / sw));
    const c = PX.canvas(sw * k, sw * k), g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(src, sx, sy, sw, sw, 0, 0, c.width, c.height);
    if (dark) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3a2450'; g.fillRect(0, 0, c.width, c.height); }
    return (Elite86.urls[key] = c.toDataURL());
  },

  // ---------- 圖鑑 ----------
  card(id) {
    const e = Elite86.get(id), met = Elite86.met(id), key = Elite86.key(id), st = !met ? 'unk' : e.k > 0 ? 'got' : 'seen';
    return `<button class="bx-card bx86c ${st} ${Bestiary.sel === key ? 'on' : ''}" data-act="bxPick" data-id="${key}">
      <img src="${Elite86.sprite(id, 3, !met)}" alt=""><b>${met ? Elite86.name(id) : '？？？'}</b><small>${st === 'unk' ? '未遭遇' : st === 'got' ? `×${e.k}` : '未擊敗'}</small></button>`;
  },
  dropList(id) {
    const d = ENEMIES[id], out = [];
    const ng = Elite86.ng();
    // v89：隨機遇到的異種掉食材的機會乘 EX_ELITE_DROP；只在劇情裡出現的（ELITE86.OWN）照原本的機會，也不掉另外那一樣
    const own = !!ELITE86.OWN[id], km = own || typeof EX_ELITE_DROP === 'undefined' ? 1 : EX_ELITE_DROP;
    const ing = (d.drop ? [d.drop] : []).concat(!own && Array.isArray(d.drops) ? d.drops : []);
    for (const x of ing) if (x && INGREDIENTS[x[0]] && !out.some(o => o.k === 'i:' + x[0])) out.push({ k: 'i:' + x[0], name: INGREDIENTS[x[0]].name + '（食材）', rate: Bestiary.ingRateText(id, x, km) });   // v90：照等級算
    out.push({ k: 'money', name: '銅錢', rate: '必掉' });
    if ((d.tags || []).some(t => t === 'stone' || t === 'machine')) out.push({ k: 'stone', name: '石材', rate: '50%' });   // v112：機關也掉石材
    if (typeof POTIONS !== 'undefined') {
      if (POTIONS.salve) out.push({ k: 'p:salve', name: POTIONS.salve.name, rate: '40%' });
      if (POTIONS.qipill) out.push({ k: 'p:qipill', name: POTIONS.qipill.name, rate: ng ? '8%' : '15%' });
      if (ng && POTIONS.qidew) out.push({ k: 'p:qidew', name: POTIONS.qidew.name, rate: '8%' });
    }
    if (typeof WARP !== 'undefined') out.push({ k: 'warp', name: WARP.name, rate: `${Math.round(WARP.drop.elite * 100)}%` });
    if (typeof FARM !== 'undefined' && ng) out.push({ k: 'seed', name: FARM.seedName.huiguang, rate: `${Math.round(FARM.seedDrop.elite * 100)}%（鏡淵 ${Math.round(FARM.seedDrop.jing * 100)}%）` });
    return out;
  },
  // 遇過就全部列出來；拿到過的才標數量
  dropsHTML(id, e) {
    const d = (e && e.d) || {};
    const cell = (x) => {
      const got = d[x.k];
      let ic = '', name = x.name;
      try { const r = Bestiary.dropIcon(x); ic = r.ic; name = r.name; } catch (er) { Dbg.err(er); }
      return `<li class="got"><span class="bxd-ic">${ic}</span><span class="bxd-n">${name}${x.rate ? `<small>${x.rate}</small>` : ''}${got ? `<i>×${got}</i>` : ''}</span></li>`;
    };
    return `<div class="bxd-w"><ul class="bxd-l">${Elite86.dropList(id).map(cell).join('')}</ul></div>`;
  },
  detail(id) {
    const e = Elite86.get(id), d = ENEMIES[id];
    if (!Elite86.met(id)) return `<div class="bx-detail bx86d"><img class="bx-big" src="${Elite86.sprite(id, 5, true)}" alt=""><div><h3>？？？<span class="bx86-tag">異種</span></h3><p class="hint">還沒遇過這種異種。</p></div></div>`;
    // v100：異種的等級照樓層等級（這一輪的）
    const flv = (w) => { const f = typeof Elite100 !== 'undefined' && DUNGEONS[w.area] ? (DUNGEONS[w.area].floors || []).find((x) => x && x.id === w.floor) : null; return f && Number.isFinite(f.lv) ? f.lv : w.lv; };
    const where = Bestiary.where(id).map((w) => `${w.name}<small>Lv ${Elite86.isVar(id) ? flv(w) : w.lv}</small>`).join('、') || '？？？';
    const kin = Elite86.isVar(id) ? `<div class="bx-row"><b>同類</b><button class="bx86-link" data-act="bxPick" data-id="${id}">${Bestiary.get(id) ? d.name : '？？？'}</button></div>` : '';
    let el = '', res = '', msk = '';
    try { if (typeof EL56UI !== 'undefined' && EL56UI.grid) el = EL56UI.grid(id); } catch (er) { Dbg.err(er); }
    try { const w0 = Bestiary.where(id)[0], t = Res65.resHTML(id, Elite86.isVar(id), w0 ? (Elite86.isVar(id) ? flv(w0) : w0.lv) : undefined); if (t) res = `<div class="bx-row res65"><b>抗性</b><span class="res84s">${t}</span></div>`; } catch (er) { Dbg.err(er); }   // v160：異種頁寫異種版本的抗性（等級照出沒的樓層）
    try { msk = (typeof Elite100 !== 'undefined' && Elite100.row(id)) || (typeof MSK42 !== 'undefined' && MSK42.row ? MSK42.row(id) : ''); } catch (er) { Dbg.err(er); }   // v100：異種寫自己的招式
    const mirror = d.mirror ? `<div class="bx-mech"><b>特性【鏡壁】</b>群體攻擊對牠沒有作用。</div>` : '';
    // v100：還沒打倒過，只記名字、模樣和出沒的地方
    if (!(e.k > 0)) return `<div class="bx-detail bx86d"><img class="bx-big bx86b" src="${Elite86.sprite(id, 5)}" alt=""><div>
      <h3>${Elite86.name(id)}<span class="bx86-tag">異種</span></h3>
      <div class="bx-tags">${Bestiary.tagChips(id)}</div>
      ${kin}<div class="bx-row"><b>出沒</b>${where}</div>${mirror}
      <p class="hint">還沒打倒過。打倒之後才會記下習性與掉落物。</p></div></div>`;
    const tips = [];
    if ((d.def || 1) >= 1.3) tips.push('外殼堅硬');
    if ((d.atk || 1) >= 1.1) tips.push('攻擊兇猛');
    if ((d.hp || 1) >= 1.2) tips.push('特別耐打');
    const date = (n) => (n != null && typeof State !== 'undefined' && State.dateStr ? State.dateStr(n) : '？');
    const rec = `${e.k > 0 ? `打倒 ${e.k} 次・遇過最高 Lv ${e.lv || d.L}` : '還沒打倒過'}・初次遭遇：${date(e.m != null ? e.m : e.f)}`;
    return `<div class="bx-detail bx86d"><img class="bx-big bx86b" src="${Elite86.sprite(id, 5)}" alt=""><div>
      <h3>${Elite86.name(id)}<span class="bx86-tag">異種</span></h3>
      <div class="bx-tags">${Bestiary.tagChips(id)}</div>
      <p>${Elite86.info(id)}</p>
      ${kin}${el}${res}
      <div class="bx-row"><b>出沒</b>${where}</div>
      <div class="bx-row"><b>紀錄</b>${rec}</div>
      ${mirror}${msk}
      ${tips.length ? `<div class="bx-row"><b>習性</b>${tips.join('；')}</div>` : ''}
      <div class="bx-row bxd"><b>掉落</b>${Elite86.dropsHTML(id, e)}</div>
    </div></div>`;
  },
  // 一般妖物那一頁：遇過牠的異種，就多一行連過去
  kinRow(id) {
    if (!Elite86.isVar(id) || !Elite86.met(id)) return '';
    const e = Elite86.get(id);
    return `<div class="bx-row"><b>異種</b><button class="bx86-link" data-act="bxPick" data-id="el:${id}">${Elite86.name(id)}</button>${e.k ? `<small>打倒 ${e.k} 次</small>` : ''}</div>`;
  },
  // 圖鑑整頁：異種的卡片接在同類的卡片後面；上面的總數多一段「異種」
  inject(h) {
    for (const id of Elite86.shown()) {
      if (!Elite86.isVar(id)) continue;
      // 只找圖鑑格子裡的卡片（詳細資料裡「同類」那一行的連結也帶 data-id，不能插在那裡）
      const m = new RegExp(`<button class="bx-card[^>]*data-id="${id}"[^>]*>[\\s\\S]*?</button>`).exec(h);
      if (!m) continue;
      const end = m.index + m[0].length;
      h = h.slice(0, end) + Elite86.card(id) + h.slice(end);
    }
    // v130：頁首原本另外插一段「異種 x／y」，手機上會換到第二行；現在異種算在頁首「圖鑑」的數字裡，不另外寫
    return h;
  },
  // 遇敵、戰鬥畫面：名字旁邊的「異種」小牌子
  decorate() {
    if (typeof document === 'undefined' || Explore.headless) return;
    const r = Explore.run;
    if (!r || !(r.battle ? r.battle.el86 : r.encounter && r.encounter.opts && r.encounter.opts.el86)) return;
    const box = document.querySelector('.ex-enemy');
    if (!box || box.querySelector('.bx86-chip')) return;
    const b = box.querySelector(':scope > b');
    if (b) b.insertAdjacentHTML('afterend', '<span class="bx86-chip">異種</span>');
  },
};

// 劇情妖物換成仙俠的名字（圖鑑、戰鬥都用這個）
(function () {
  if (typeof ENEMIES === 'undefined') return;
  for (const id in ELITE86.OWN) {
    if (!ENEMIES[id]) continue;
    ENEMIES[id].name = ELITE86.OWN[id][0];
    if (typeof BESTIARY_INFO !== 'undefined') BESTIARY_INFO[id] = ELITE86.OWN[id][1];
  }
})();

// ---------- 掛上去 ----------
(function () {
  if (typeof Explore === 'undefined' || typeof ENEMIES === 'undefined') return;
  const E = Explore;

  // 隨機遇敵：一周目也會遇到異種；這次的妖物有沒有異種，在 encounter 裡再看
  E.ngElite = function () {
    const r = E.run;
    if (!r || r.arena || (r.area && r.area.town)) return {};
    return Math.random() < Elite86.chance(r) ? { elite: true, el86: true } : {};
  };

  const fn0 = Layers.below('Explore.foeName', 'v86elite', E);
  Layers.add('Explore.foeName', 'v86elite', function (id, opts) {
    if (opts && opts.el86 && Elite86.isVar(id)) return Elite86.name(id);
    return fn0.apply(this, arguments);
  }, E);
  const dl0 = Layers.below('Explore.dangerLv', 'v86elite', E);
  Layers.add('Explore.dangerLv', 'v86elite', function (en, L) {
    const v = dl0.apply(this, arguments);
    return en && en.opts && en.opts.el86 ? v + ELITE86.DANGER : v;
  }, E);

  // 遇敵：這次的妖物沒有異種，就換成這一層有異種的那一種；這一層都沒有，就當一般的
  const enc0 = Layers.below('Explore.encounter', 'v86elite', E);
  Layers.add('Explore.encounter', 'v86elite', function (spec, opts, loot) {
    let id = typeof spec === 'string' ? spec : spec && spec.id;
    let o = opts || {};
    if (o.el86 && !Elite86.isVar(id)) {
      const alt = Elite86.floorPick();
      if (alt) { spec = alt; id = alt.id; }
      else { o = Object.assign({}, o); delete o.el86; delete o.elite; }
    }
    if (!o.el86) return enc0.call(this, spec, o, loot);
    const out = enc0.call(this, spec, o, loot);
    if (!E.headless && E.run && E.run.encounter && E.run.encounter.opts === o) { E.log(U.pick(ELITE86.ENC), 'fight'); Elite86.seen(id); E.render(); }
    else Elite86.seen(id);
    return out;
  }, E);

  // 開打：有異種的妖物以精英身分出手，就是異種（寶箱跳出來的、劇情精英戰都算）
  const sb0 = Layers.below('Explore.startBattle', 'v86elite', E);
  Layers.add('Explore.startBattle', 'v86elite', function (spec, opts) {
    const id = typeof spec === 'string' ? spec : Array.isArray(spec) ? spec[0] : spec && spec.id;
    let o = opts || {};
    const arena = !!(E.run && E.run.arena);
    if (o.elite && !arena && Elite86.has(id)) { if (!o.el86) o = Object.assign({}, o, { el86: true }); }
    else if (o.el86) { o = Object.assign({}, o); delete o.el86; }
    // 隨機遇到的、寶箱跳出來的才加強；劇情精英戰、本來就是首領的劇情妖物照舊
    Elite86.pend = o.el86 ? { id, mul: !o.after && Elite86.isVar(id) } : null;
    if (o.el86) Elite86.seen(id);
    // v147：開打前就把等級換好，戰鬥紀錄寫的等級才跟右邊顯示的一樣（以前寶箱跳出來的異種先照樓層寫的等級記，開打後才換）
    if (o.el86 && !arena && E.run && ENEMIES[id] && !ENEMIES[id].boss) {
      const s0 = typeof spec === 'string' ? { id: spec } : Array.isArray(spec) ? { id: spec[0], L: spec[1] } : Object.assign({}, spec);
      const L0 = Number(s0.L) || ENEMIES[id].L || 1;
      const L = !o.after && Elite86.isVar(id) ? Elite100.lv(E.run, id) : o.after ? Math.max(L0, Elite100.floorMax(E.floorDef ? E.floorDef() : null)) : L0;
      if (L && L !== L0) { s0.L = L; spec = s0; }
    }
    try { return sb0.call(this, spec, o); } finally { Elite86.pend = null; }
  }, E);

  // 開打前（startBattle 裡，排出手順序之前）：標上異種、加強
  const pa0 = Layers.below('Explore.passiveAuras', 'v86elite', E);
  if (pa0) Layers.add('Explore.passiveAuras', 'v86elite', function (b) {
    try {
      const P = Elite86.pend;
      if (b && !b.boss && P && b.id === P.id && !b._e86) {
        b._e86 = true; b.el86 = true; Elite86.pend = null;
        if (P.mul) {
          const M = ELITE86.MUL;
          b.hpMax = Math.round(b.hpMax * M.hp); b.hp = Math.round(b.hp * M.hp);
          b.atk *= M.atk; b.def *= M.def; b.exp = Math.round(b.exp * M.exp);
        }
        if (typeof G !== 'undefined' && G) { const e = Elite86.rec(b.id); e.lv = Math.max(e.lv || 0, b.L || 0); }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v86elite', e); }
    return pa0.apply(this, arguments);
  }, E);

  // 異種自己的圖：Elite86.drawEl 是這一隻的時候，畫異種的配色和小特徵（MonArt.poseSprite 是戰場、圖鑑共用的那一層）
  if (typeof MonArt !== 'undefined' && MonArt.poseSprite) {
    const ps0 = Layers.below('MonArt.poseSprite', 'v86elite', MonArt);
    Layers.add('MonArt.poseSprite', 'v86elite', function (id, size, pose, frame) {
      if (Elite86.drawEl === id && ELITE86.ART[id] && ENEMIES[id] && typeof PX !== 'undefined' && PX.cache) {
        try { return Elite86.art(ps0, id, size, pose, frame); } catch (e) { if (typeof console !== 'undefined') console.warn('v86elite art', e); }
      }
      return ps0.apply(this, arguments);
    }, MonArt);
  }

  // 戰場上的異種：換成異種自己的圖，再描一圈紫色妖氣（同夥比較小，大小對不上就不換）
  const es0 = Layers.below('Explore.enemySprite', 'v86elite', E);
  if (es0) Layers.add('Explore.enemySprite', 'v86elite', function (id, size) {
    let el = false;
    try { el = typeof document !== 'undefined' && Elite86.cur() === id && !!E.foeW && Math.abs((size || 24) - E.foeW(id, true) / 2) <= 0.6; } catch (e) { el = false; }
    if (!el) return es0.apply(this, arguments);
    let c;
    Elite86.drawEl = id;
    try { c = es0.apply(this, arguments); } finally { Elite86.drawEl = null; }
    try { return c ? Elite86.aura(c) : c; } catch (e) { return c; }
  }, E);

  const rn0 = Layers.below('Explore.render', 'v86elite', E);
  Layers.add('Explore.render', 'v86elite', function () {
    const out = rn0.apply(this, arguments);
    try { Elite86.decorate(); } catch (e) { Dbg.err(e); }
    return out;
  }, E);
})();

// ---------- 圖鑑 ----------
(function () {
  if (typeof Bestiary === 'undefined') return;
  // 只列這一輪會遇到的妖物：一周目不列二周目才開的祕境
  const ids0 = Layers.below('Bestiary.ids', 'v86elite', Bestiary);
  Layers.add('Bestiary.ids', 'v86elite', function () {
    const out = ids0.apply(this, arguments);
    if (Elite86.ng() || typeof NG_AREAS === 'undefined') return out;
    return out.filter((id) => !NG_AREAS.includes(Bestiary.areaOf(id)));
  }, Bestiary);
  const k0 = Layers.below('Bestiary.kill', 'v86elite', Bestiary);
  Layers.add('Bestiary.kill', 'v86elite', function (b, drops) {
    const out = k0.apply(this, arguments);
    try { if (b && b.el86 && typeof G !== 'undefined' && G && Elite86.isVar(b.id)) Elite86.kill(b, drops); } catch (e) { if (typeof console !== 'undefined') console.warn('v86elite', e); }
    return out;
  }, Bestiary);
  const c0 = Layers.below('Bestiary.card', 'v86elite', Bestiary);
  Layers.add('Bestiary.card', 'v86elite', function (id) {
    if (Elite86.isOwn(id)) return Elite86.card(id);
    return c0.apply(this, arguments);
  }, Bestiary);
  const h0 = Layers.below('Bestiary.html', 'v86elite', Bestiary);
  Layers.add('Bestiary.html', 'v86elite', function () {
    const h = h0.apply(this, arguments);
    try { return typeof h === 'string' ? Elite86.inject(h) : h; } catch (e) { return h; }
  }, Bestiary);
  const d0 = Layers.below('Bestiary.detail', 'v86elite', Bestiary);
  Layers.add('Bestiary.detail', 'v86elite', function (id) {
    if (typeof id === 'string' && id.indexOf('el:') === 0) return Elite86.detail(id.slice(3));
    if (Elite86.isOwn(id)) return Elite86.detail(id);
    const h = d0.apply(this, arguments);
    try {
      const row = typeof h === 'string' && id ? Elite86.kinRow(id) : '';
      if (!row) return h;
      const m = h.match(/<div class="bx-row"><b>出沒<\/b>[\s\S]*?<\/div>/);
      return m ? h.replace(m[0], m[0] + row) : h;
    } catch (e) { return h; }
  }, Bestiary);
})();

// ---------- 異種的戰鬥曲 ----------
// 所有異種戰（隨機遇到、寶箱跳出來、事件裡的赤鱗蜥王、百屍陣、三目犬王、玄骨劍將）都放 BGM/異種戰鬥.mp3
// 頭目戰、比武擂台、對話指定的曲子不動；MIDI（程式合成）模式或找不到檔案時，照舊放一般戰鬥曲
(function () {
  if (typeof BGM === 'undefined' || !BGM.scene || typeof BGM_TRACKS === 'undefined') return;
  BGM_TRACKS.elite86 = '異種戰鬥';
  if (typeof BGM_RESTART !== 'undefined' && BGM_RESTART.indexOf('elite86') < 0) BGM_RESTART.push('elite86');
  if (typeof SYN_TRACKS !== 'undefined' && !SYN_TRACKS.elite86 && SYN_TRACKS.battle) SYN_TRACKS.elite86 = SYN_TRACKS.battle;
  const sc0 = Layers.below('BGM.scene', 'v86elite', BGM);
  Layers.add('BGM.scene', 'v86elite', function () {
    const s = sc0.apply(this, arguments);
    try {
      if (s !== 'battle' && s !== 'battle2' && s !== 'battle3') return s;   // 只換一般戰鬥那三級
      const r = typeof Explore !== 'undefined' ? Explore.run : null, b = r && r.battle;
      if (!b || r.over || r.arena || b.boss || !b.el86) return s;
      return 'elite86';
    } catch (e) { return s; }
  }, BGM);
})();

;
// ===== [v88deep.js] 三周目深層十層換上新妖物：每層兩種、一共二十種（`DEEP88.M`，層的分配在 `DEEP88.FLOOR`），等… =====
// 用途：三周目深層十層換上新妖物：每層兩種、一共二十種（`DEEP88.M`，層的分配在 `DEEP88.FLOOR`），等級比原本那層最高的再高 2～4 級（`DEEP88.LV`），生命、攻擊也高一些；借舊妖物的身形（`ref`）換顏色，再用掛在 `MonArt.DETAIL43[身形]` 的疊圖畫上自己的特徵（姿勢不同時照身體重心挪動），身形照代號分樣子的（植物、骷髏、石像……）畫身體時交給 `ref` 那一隻；資料接進 ENEMIES（`c3`、`deep88`）、C3_ENEMIES、BESTIARY_INFO、SIZE58.byId、EL56.MON、MSK42.T
// ============================================================
//  v88：三周目深層樓層（打贏原本的尾王才通得過、隱藏王前面那十層）換成新的妖物
//  ・十層各換成兩種新妖物，一共二十種（DEEP88.M）。等級比原本那一層最高的妖物再高 2～4 級，
//    生命、攻擊也比原本的深層妖物高一些（數值寫在每一隻的 hp／atk／def）
//  ・每一隻都有自己的名字、圖鑑說明、屬性、招式和掉落；只在三周目出現，三周目以前圖鑑看不到
//  ・外觀：借原本某種妖物的身形（ref），換一套顏色，再疊上自己的特徵（角、晶刺、光環、飄帶、浮劍……）。
//    疊圖掛在 MonArt.DETAIL43[身形] 上，只畫這二十隻；攻擊、受傷姿勢時照身體重心的位移一起挪
//  ・舊的深層妖物還留在牠們原本的樓層，只是不再出現在深層
//  ・數值改動寫在 docs/三周目深層妖物-2026-12-13.md
// ============================================================
const DEEP88 = {
  // 新妖物的等級：原本那一層最高等級＋這個數（第一種、第二種）
  LV: [2, 4],
  // 體型：原本身形的大小再乘這個數
  SIZE: 1.1,
  // 每層換上的妖物（照順序）
  FLOOR: {
    quarry: ['veindrake', 'magmacolossus'], tomb: ['soullamp', 'letheguard'], fox: ['snowfox', 'frostmoth'],
    mech: ['armillspider', 'goldkite'], sword: ['abysssword', 'ninesword'], star: ['starcarp', 'starsteed'],
    hulao: ['ghostarmor', 'bonedrum'], xia: ['jadecrane', 'jadeblossom'], guixu: ['abyssjiao', 'abysscrab'], jing: ['mirrormask', 'shardwraith'],
  },
  // ref：借誰的身形（body：v119 起改用自己的身形，只借 ref 的速度和等級）；voice：叫聲；el：屬性；sk：招式 [名字, 1＝群體]；art：疊在身上的特徵（座標是 24 格的設計座標）
  M: {
    // ---------- 地心熔爐 ----------
    veindrake: {   // v119：原本是焚脈龍蜥，改成草木（自己的身形 body，不借參照的身體）
      ref: 'lavalizard', body: 'plant', voice: 'creak', name: '地心火蓮', tags: ['plant', 'fire'], hp: 1.2, atk: 1.15, def: 1.05, drop: ['firepepper', 0.15], el: 'huo', sk: ['紅蓮焚脈', 1],
      info: '長在熔爐岩漿裡的紅蓮，根扎在地底的火脈上。花心燒著一團地火，花瓣一張開，四周就熱得站不住。',
      pal: { o: '#1a0604', a: '#ff5a30', b: '#a01a10', k: '#3a1a14', e: '#fff7a0', w: '#ffd080', q: '#ffb030', y: '#ffd040', m: '#2a0a04', g: '#6a1a10', n: '#ff7a20', v: '#ff9a40' },
    },
    magmacolossus: {
      ref: 'crystalgolem', name: '熔晶巨像', tags: ['stone', 'fire'], hp: 1.3, atk: 1.05, def: 1.4, el: 'tu', sk: ['熔晶崩擊', 1],
      info: '熔爐裡的岩漿冷了又熱、熱了又冷，最後自己站了起來。胸口那團火從來沒有熄過。',
      pal: { o: '#140806', a: '#4a3030', b: '#2a1818', A: '#5a3a34', c: '#ff7a30', e: '#fff0a0', w: '#ffc080', 1: '#ffb040', 2: '#ff5a1a', 3: '#fff0b0' },
      art(p, f) {
        p.t(8.5, 8.5, 10.7, 8.5, 9.3, 3.6, '2'); p.t(11.2, 7.2, 13.6, 7.2, 12.3, 1.6, '1'); p.t(14, 7.6, 16.2, 7.6, 15.6, 3.4, '2');
        p.t(18, 11.2, 20.2, 11.2, 19.8, 6.6, '2'); p.t(19.8, 12.4, 21.8, 12.4, 22, 8.4, '1');
        p.e(15.5, 15.6, 2.1, 2, '2', true); p.e(15.5, 15.6, 1.1, 1.1, '3', true);
        p.l(11, 17.5, 12.6, 20.5, '2', 0.6, true); p.l(18, 18, 19.5, 21, '2', 0.6, true); p.l(5, 15, 5.8, 18, '2', 0.5, true);
        p.e(4.6, 20.2, 1.5, 1.2, '1', true);
        p.d(10 + f, 23.2, '2');
      },
    },
    // ---------- 黃泉渡口 ----------
    soullamp: {
      ref: 'wraith', own: true, name: '渡魂燈姬', tags: ['undead', 'spirit'], hp: 1.15, atk: 1.15, def: 1, drop: ['ginseng', 0.12], el: 'mo', sk: ['引魂燈火', 0],
      info: '提著燈在黃泉渡口等人的女鬼。她說燈是替迷路的人點的，可是跟著燈走的人都沒有回來。',
      pal: { o: '#0a0c08', h: '#1c1a14', w: '#f4f0d8', e: '#40ffb0', r: '#3a6a50', a: '#d8d4b0', b: '#a8a080', 1: '#ffd860', 2: '#6a4a28', 3: '#9affd0', 4: '#c03030' },
      art(p, f) {
        p.back(() => { p.c(13.5, 4, 17.5, 8, 16.5, 15, 1.3, 'b'); });
        p.r(9.4, 2.6, 4.6, 0.9, 'w'); p.d(11.5, 1.8, '4');
        p.l(6.6, 13, 3.6, 7, '2', 0.8);
        p.l(3.6, 7, 3.6, 8.4, '2', 0.4);
        p.e(3.6, 10.2, 1.6, 1.9, '1', true); p.r(2.3, 8.2, 2.6, 0.6, '2'); p.r(2.3, 11.9, 2.6, 0.6, '2');
        p.l(3.6, 12.6, 3.6, 14.2, '4', 0.5);
        p.e(19, 6 + f * 0.6, 0.8, 1.2, '3', true); p.e(20, 12 - f * 0.6, 0.7, 1, '3', true); p.e(5, 18 + f * 0.6, 0.8, 1.1, '3', true);
      },
    },
    letheguard: {
      ref: 'skeleton', own: true, name: '忘川骨卒', tags: ['undead'], hp: 1.2, atk: 1.1, def: 1.15, el: 'shui', sk: ['忘川鎖魂', 0],
      info: '戴著斗笠的骨頭兵，在渡口來回巡著。身上纏的鐵鍊是從忘川裡撈上來的，還在滴水。',
      pal: { o: '#060c0c', w: '#a8c8c0', e: '#40ffd0', k: '#2a3a3a', y: '#d0d8e0', r: '#1a3a3a', g: '#2a6a5a', j: '#3a2a1a', 1: '#6a5a30', 2: '#9a8a50', 3: '#6af0d0', 4: '#4a5a5a' },
      art(p, f) {
        p.back(() => { p.e(12, 22.6, 5, 0.9, '3', true); });
        p.t(6.6, 6.4, 16.4, 6.4, 11.5, 2.2, '1'); p.l(6.6, 6.4, 16.4, 6.4, '2', 0.6);
        for (let i = 0; i <= 5; i++) p.e(10 + i, 10 + i * 1.2, 0.5, 0.5, '4');
        p.d(16.2, 17.4 + f, '3');
      },
    },
    // ---------- 千狐雪境 ----------
    snowfox: {   // v119：原本是雪魄靈狐
      ref: 'wildfox', body: 'plant', name: '寒髓雪蓮', tags: ['plant'], hp: 1.15, atk: 1.2, def: 1, drop: ['osmanthus', 0.15], el: 'mu', sk: ['冰瓣飛旋', 1],
      info: '雪庭裡吸著寒氣長大的雪蓮，花瓣結成一片片冰晶，邊緣薄得像刀。',
      pal: { o: '#0e2238', a: '#e8f6ff', b: '#8ab8e8', k: '#5a8ab8', e: '#40c8ff', w: '#ffffff', q: '#a8e8ff', y: '#c8f0ff', m: '#1a2a48', g: '#4a7aa8', n: '#2a4a78', v: '#d0f4ff' },
    },
    frostmoth: {
      ref: 'starmoth', name: '凝霜蛾', tags: ['beast'], hp: 1.15, atk: 1.1, def: 1.05, drop: ['lingzhi', 0.1], el: 'shui', sk: ['凝霜鱗粉', 1],
      info: '翅膀像冰片一樣透明的大蛾子。牠一搧翅膀，空中就落下細細的霜。',
      pal: { o: '#0a1828', a: '#a8d8f8', b: '#6898c8', c: '#ffffff', e: '#0a1828', w: '#ffffff', y: '#e0f4ff', 1: '#c8f0ff', 2: '#60c8ff' },
      art(p, f) {
        p.t(-0.4, 5.2, 1.6, 6.6, -1.6, 2.4, '1'); p.t(22.4, 6.6, 24.4, 5.2, 25.6, 2.4, '1');
        p.t(4.2, 17, 6.2, 17.6, 3, 20.6, '1'); p.t(17.8, 17.6, 19.8, 17, 21, 20.6, '1');
        p.e(4.8, 8.2, 1.5, 1.2, '2', true); p.e(19.2, 8.2, 1.5, 1.2, '2', true);
        p.e(8, 1.8, 0.8, 0.8, '1', true); p.e(15.6, 2.4, 0.8, 0.8, '1', true);
        p.d(9, 21 + f, '2'); p.d(14, 22 - f, 'w'); p.d(12, 20 + f, '2'); p.d(16.5, 21, '2');
      },
    },
    // ---------- 天樞機巢 ----------
    armillspider: {
      ref: 'gearspider', name: '璇璣蛛', tags: ['stone'], hp: 1.2, atk: 1.1, def: 1.3, el: 'tu', sk: ['璇璣絲網', 1],
      info: '背上架著一座渾天儀的機關蜘蛛。據說是偃師照著星圖做的，每一隻腳都對著一顆星。',
      pal: { o: '#141008', a: '#b89040', b: '#7a5a22', c: '#ffe8a0', e: '#40ffe0', w: '#fff0c0', 1: '#e8c860', 2: '#60ffe0', 3: '#fff8d0' },
      art(p, f) {
        p.ring(15, 8.2, 5.6, 1.8, '1', 0.6); p.ring(15, 8.2, 5.2, 1.6, '1', 0.5, false, 0.6);
        p.l(15, 4.6, 15, 10.4, '1', 0.5);
        p.e(15, 8.2, 1.3, 1.3, '2', true); p.d(15, 8.2, '3');
        p.d(10 + f * 2, 6.4, '3');
        [[1, 22], [9, 22], [18, 22], [23, 22]].forEach(([x, y]) => p.d(x, y, '2'));
      },
    },
    goldkite: {
      ref: 'mechbird', name: '金翎機鳶', tags: ['stone'], hp: 1.15, atk: 1.15, def: 1.1, el: 'jin', sk: ['金翎飛刃', 1],
      info: '用金箔和機簧做成的大鳶，翅膀一張就嗡嗡作響。尾巴上拖著兩條很長的飄帶。',
      pal: { o: '#1a1206', a: '#e0b850', b: '#9a7020', c: '#fff0b0', e: '#40e0ff', w: '#fff8e0', y: '#fff8e0', 1: '#ffe080', 2: '#40e0ff', 3: '#8a6420' },
      art(p, f) {
        p.back(() => { p.c(20, 14, 25, 16 + f, 28, 21, 0.9, '1'); p.c(20, 15, 24, 19 - f, 25, 24, 0.8, '2'); });
        p.e(12.5, 13, 1.9, 1.9, '3'); p.e(12.5, 13, 0.8, 0.8, '2', true);
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + f * 0.5; p.d(12.5 + Math.cos(a) * 2.3, 13 + Math.sin(a) * 2.3, '3'); }
        p.l(7, 9.4, 5.6, 6.4, '1', 0.6); p.l(8.2, 9.4, 8.6, 6.6, '2', 0.6);
        p.d(7.2, 10.2, '2');
      },
    },
    // ---------- 斷劍天淵 ----------
    abysssword: {
      ref: 'shadowblade', name: '天淵劍魄', tags: ['spirit'], hp: 1.15, atk: 1.25, def: 1, drop: ['ginseng', 0.12], el: 'wu', sk: ['天淵一劍', 0],
      info: '在天淵裡練劍練到忘了自己是誰的劍客。背後浮著幾把斷劍，都是打輸他的人留下的。',
      pal: { o: '#06081a', a: '#2a3058', b: '#161a34', c: '#a0c0ff', e: '#c8e8ff', y: '#5a6aa8', w: '#ffffff', 1: '#d8ecff', 2: '#7aa8ff', 3: '#ffe080' },
      art(p, f) {
        p.back(() => {
          [-118, -96, -74, -52].forEach((deg, i) => {
            const a = deg * Math.PI / 180, cx = 16, cy = 14 + ((i + f) % 2) * 0.5, c = Math.cos(a), s = Math.sin(a);
            p.l(cx + c * 4.6, cy + s * 4.6, cx + c * 12, cy + s * 12, '1', 0.9);
            p.l(cx + c * 4.4 - s * 1.2, cy + s * 4.4 + c * 1.2, cx + c * 4.4 + s * 1.2, cy + s * 4.4 - c * 1.2, '3', 0.6);
            p.l(cx + c * 2.6, cy + s * 2.6, cx + c * 4.2, cy + s * 4.2, '2', 0.6);
          });
          p.c(17, 10, 21, 8, 24, 11 + f, 1, 'y');
        });
        p.d(2, 5, '1');
      },
    },
    ninesword: {
      ref: 'swordwisp', name: '九鋒劍靈', tags: ['spirit'], hp: 1.1, atk: 1.2, def: 1.05, el: 'jin', sk: ['九劍穿雲', 1],
      info: '九把劍纏在一起變成的劍靈。誰也說不清哪一把才是本體。',
      pal: { o: '#0a1420', a: '#c8e0ff', b: '#7a9ad8', c: '#ffe080', e: '#0a1420', w: '#ffffff', 1: '#e8f4ff', 2: '#80c8ff', 3: '#ffd060' },
      art(p, f) {
        p.back(() => {
          p.ring(12.5, 10, 4.6, 4.6, '2', 0.4, true);
          for (let i = 0; i < 8; i++) {
            const a = (i * 45 + 22.5 + f * 8) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
            p.l(12.5 + c * 5.4, 10 + s * 5.4, 12.5 + c * 9.6, 10 + s * 9.6, '1', 0.7);
            p.l(12.5 + c * 5.4 - s * 0.9, 10 + s * 5.4 + c * 0.9, 12.5 + c * 5.4 + s * 0.9, 10 + s * 5.4 - c * 0.9, '3', 0.5);
          }
        });
      },
    },
    // ---------- 天河斷岸 ----------
    starcarp: {
      ref: 'xiacarp', name: '天河星鯉', tags: ['beast'], hp: 1.25, atk: 1.1, def: 1.05, drop: ['osmanthus', 0.15], el: 'shui', sk: ['星河倒灌', 1],
      info: '從天河游下來的鯉魚，身上的斑點是星星。牠游過的地方會留下一條發亮的水痕。',
      pal: { o: '#060a20', a: '#2a3a90', b: '#1a2468', c: '#80e0ff', e: '#fff080', w: '#c8d8ff', y: '#a0f0ff', m: '#0a0a20', n: '#8070e0', v: '#c8b8ff', 1: '#ffffff', 2: '#ffe8a0', 3: '#a0f0ff' },
      art(p, f) {
        p.back(() => { p.c(22, 12, 26, 10, 28, 6 + f, 1.1, 'c'); p.c(22, 16, 27, 18, 29, 21 - f, 1.1, 'c'); });
        [[8, 12, '1'], [11, 13, '2'], [14, 12, '1'], [17, 14, '2'], [12, 15, '1'], [19, 12, '1']].forEach(([x, y, c]) => p.d(x, y, c));
        p.c(4, 14, 1, 16, 0, 19, 0.5, '3'); p.c(5, 14.5, 3, 18, 4, 20.5, 0.5, '3');
        p.d(28, 6 + f, '1'); p.d(29, 21 - f, '1');
      },
    },
    starsteed: {   // v119：原本是踏星天駒
      ref: 'warhorse', body: 'armill', voice: 'gear', name: '觀星銅儀', tags: ['machine'], hp: 1.3, atk: 1.15, def: 1, drop: ['lingzhi', 0.1], el: 'xian', sk: ['星環橫掃', 0],
      info: '古時候觀星台留下的渾天儀，沒有人轉它也會自己轉。幾道星環一起轉起來，掃到的東西都會被打飛。',
      pal: { o: '#140c04', a: '#c89a48', b: '#6a4818', k: '#4a9a8a', e: '#fffbe0', w: '#ffe8a0', q: '#8ac8ff', m: '#0a0a20', y: '#ffd870', n: '#3a5a9a', c: '#c8e8ff' },
    },
    // ---------- 萬骨古陣 ----------
    ghostarmor: {
      ref: 'tombguard', own: true, name: '鬼甲陣卒', tags: ['undead'], hp: 1.25, atk: 1.1, def: 1.3, el: 'mo', sk: ['鬼甲斬', 0],
      info: '萬骨古陣裡穿著鐵甲的陰兵，盔頂燒著綠色的鬼火。甲裡面早就沒有身體了。',
      pal: { o: '#060a08', a: '#3a4040', b: '#22282a', c: '#5a6a6a', e: '#60ff90', y: '#2a5a3a', r: '#2a6a4a', w: '#a8c0b0', 1: '#60ff90', 2: '#2a8a5a', 3: '#8a9a9a' },
      art(p, f) {
        p.back(() => {
          p.e(12, 22.6, 4.6, 0.8, '2', true);
          p.e(12, 2.6, 1.6, 1.1, '1', true);
          p.t(10.6, 2.8, 12, 2.8, 10.8 + f * 0.4, -0.6, '1', true); p.t(11.4, 2.6, 13, 2.6, 12.4, -1.8 + f * 0.4, '1', true); p.t(12.4, 2.8, 13.6, 2.8, 14 - f * 0.4, 0, '1', true);
          p.d(12.3, 1.4, '2');
        });
        p.t(7.6, 9.6, 10, 9.6, 7, 7, '3'); p.t(14.6, 9.6, 17, 9.6, 17.6, 7, '3');
      },
    },
    bonedrum: {
      ref: 'wardrum', name: '攝魂骨鼓', tags: ['undead'], hp: 1.4, atk: 1.05, def: 1.1, el: 'mo', sk: ['攝魂鼓聲', 1],
      info: '用古陣裡的骨頭拼成的戰鼓，鼓面上長出了一張臉。鼓聲一響，地底下的骨頭都跟著動。',
      pal: { o: '#0a0806', a: '#d8ccb0', b: '#5a4a3a', c: '#7a2a2a', w: '#e8e0c8', e: '#60ff90', h: '#e8e0c8', r: '#3a3028', y: '#4a3a2a', 1: '#f0e8d0', 2: '#60ff90', 3: '#2a201a' },
      art(p, f) {
        p.e(12.5, 12.8, 2.5, 2.2, '1'); p.d(11.4, 12.3, '2'); p.d(13.4, 12.3, '2'); p.r(11.4, 13.8, 2.2, 0.6, '3');
        p.t(8, 9, 9.2, 9, 8.6, 6, '1'); p.t(12, 9, 13.2, 9, 12.6, 5.4, '1'); p.t(16, 9, 17.2, 9, 16.6, 6, '1');
        p.e(10.5, 4.4 + f * 0.6, 0.8, 1.2, '2', true); p.e(15, 3.4 - f * 0.6, 0.8, 1.2, '2', true);
        p.l(9, 17, 9, 19, '1', 0.5); p.l(16, 17, 16, 19.4, '1', 0.5);
      },
    },
    // ---------- 九霄瑤闕 ----------
    jadecrane: {   // v119：原本是瑤池玉鶴
      ref: 'xiacrane', body: 'clam', voice: 'bloop', name: '瑤池玉蚌', tags: ['aquatic', 'sprite'], hp: 1.2, atk: 1.15, def: 1.05, drop: ['dragonshrimp', 0.12], el: 'xian', sk: ['明珠映光', 1],
      info: '瑤池底下長了幾百年的大玉蚌。殼一開一合，裡面那顆明珠會放出刺眼的光。',
      pal: { o: '#0a2a24', a: '#b8eadc', b: '#5a9a8a', p: '#ffc8d8', q: '#fff8e0', e: '#1a3a4a', w: '#f4fffa', m: '#2a1a20', g: '#2e6a5e', k: '#ff8a7a', v: '#ff9ab8', u: '#fff0c0', y: '#f0a030' },
    },
    jadeblossom: {
      ref: 'peachspirit', name: '瓊花樹靈', tags: ['plant'], hp: 1.3, atk: 1.05, def: 1.2, drop: ['xiapeach', 0.12], el: 'mu', sk: ['瓊花亂墜', 1],
      info: '瑤闕裡開滿白色瓊花的老樹。花瓣落下來會變成小小的玉片。',
      pal: { o: '#2a3a38', a: '#d4f0e2', b: '#8a9a98', e: '#60ffd0', w: '#ffffff', r: '#60c8a0', m: '#1a2a28', y: '#b8f0d8', 1: '#ffffff', 2: '#80f0c8', 3: '#ffe8a0' },
      art(p, f) {
        p.back(() => { p.l(10, 23, 6, 24, 'b', 0.8); p.l(14, 23, 19, 24.2, 'b', 0.8); });
        [6, 9, 16, 19].forEach((x, i) => { p.l(x, 11, x, 14 + (i % 2), '2', 0.4); p.e(x, 14.8 + (i % 2), 0.9, 1.1, '1', true); });
        [[8, 6], [13, 4], [17, 8], [11, 9]].forEach(([x, y]) => p.d(x, y, '3'));
        p.d(2, 6 + f, '1'); p.d(22, 9 - f, '1'); p.d(21, 3, '2'); p.d(3, 12 + f, '2');
      },
    },
    // ---------- 海眼之底 ----------
    abyssjiao: {
      ref: 'deepeel', name: '淵鱗螭', tags: ['beast'], hp: 1.25, atk: 1.2, def: 1.05, drop: ['dragonkelp', 0.12], el: 'shui', sk: ['淵鱗絞殺', 0],
      info: '住在海眼最深處的螭，頭後面張著一圈鰭。牠游起來沒有聲音，等看見的時候，牠已經在身邊了。',
      pal: { o: '#020608', a: '#183038', b: '#0a1a20', c: '#ffd060', e: '#ffe060', w: '#a8e8e0', m: '#2a0810', n: '#3a8a8a', 1: '#60e0d0', 2: '#ffe080', 3: '#a8fff0' },
      art(p, f) {
        p.back(() => {
          [[10, 3], [12, 3.6], [13.6, 5.6], [14.2, 8.4]].forEach(([x, y]) => p.l(8.5, 8, x, y, '1', 0.7));
          p.c(10, 3, 13, 3.8, 14.2, 8.4, 0.6, '1');
        });
        p.c(2, 9, 0, 11, 1, 14 + f, 0.4, '3'); p.c(3, 9.6, 2, 13, 4, 15 - f, 0.4, '3');
        p.t(11, 8.4, 13, 9.4, 13.4, 6.4, '1'); p.t(14.4, 10.4, 16.4, 11.8, 17.6, 8.8, '1'); p.t(17.6, 13.2, 19.4, 14.8, 21.2, 12.2, '1');
      },
    },
    abysscrab: {
      ref: 'xiacrab', name: '礁背玄蟹', tags: ['beast', 'stone'], hp: 1.25, atk: 1.1, def: 1.4, drop: ['guibei', 0.12], el: 'tu', sk: ['碎礁巨鉗', 0],
      info: '背上長滿珊瑚的老螃蟹，殼硬得像礁石。有人以為牠是石頭，坐上去歇腳，就再也沒有站起來。',
      pal: { o: '#04080e', a: '#1a3a5a', A: '#22486a', b: '#0e2236', c: '#60f0e0', e: '#ffe060', w: '#c8f0ff', m: '#2a0a10', 1: '#e85a6a', 2: '#60f0e0', 3: '#8aa0b0' },
      art(p, f) {
        p.l(13.5, 13.6, 13, 9.6, '1', 0.8); p.l(13.1, 10.6, 11.8, 8.8, '1', 0.6); p.l(13.3, 11, 14.8, 9, '1', 0.6);
        p.l(16.5, 13.6, 17.4, 10.6, '1', 0.7); p.l(17.2, 11.2, 18.6, 10, '1', 0.5);
        p.t(5, 14.6, 6.6, 14.6, 5, 12.4, '3'); p.t(19, 14, 20.6, 14, 21.6, 11.8, '3');
        p.e(1.2, 9.6, 2.8, 2.2, 'A'); p.t(-1.6, 8.2, 1, 8.6, -2.6, 5.2 + f * 0.4, 'a');
        p.d(9, 15.6, '2'); p.d(13, 16.6, '2'); p.d(17, 15.6, '2');
      },
    },
    // ---------- 無鏡之境 ----------
    mirrormask: {
      ref: 'maskshade', name: '照影伶', tags: ['spirit'], hp: 1.2, atk: 1.2, def: 1.1, drop: ['jinghua', 0.12], el: 'wu', sk: ['照影換面', 0],
      info: '臉是一面鏡子的戲子。站在他面前，會看到自己的臉在對自己笑。',
      pal: { o: '#0a0a14', r: '#c8c8e0', c: '#5a4a8a', a: '#e8eef8', e: '#8080b0', b: '#2a2440', w: '#ffffff', h: '#a090e0', 1: '#d8e4ff', 2: '#ffffff', 3: '#7a6ab8' },
      art(p, f) {
        p.e(11.5, 5, 2.4, 2.6, '1'); p.l(10.4, 4, 11.4, 3.2, '2', 0.4, true); p.l(12, 6.5, 13, 5.7, '2', 0.4, true);
        p.back(() => { p.c(5, 12.5, 1, 15, 2, 20 + f, 1, 'w'); });
        [[4, 4 + f * 0.5], [19.5, 7 - f * 0.5], [20.5, 15 + f * 0.5]].forEach(([x, y]) => { p.e(x, y, 1.3, 1.5, '3'); p.d(x - 0.5, y - 0.3, 'o'); p.d(x + 0.5, y - 0.3, 'o'); });
      },
    },
    shardwraith: {
      ref: 'mirrorimp', name: '裂鏡魅', tags: ['spirit'], hp: 1.2, atk: 1.15, def: 1.15, drop: ['shuiyue', 0.12], el: 'mo', sk: ['裂鏡千刃', 1],
      info: '無鏡之境裡碎掉的鏡子，碎片自己拼了回來，中間多了一隻眼睛。',
      pal: { o: '#08060e', a: '#3a3450', c: '#c8b8ff', e: '#a890ff', w: '#e8e0ff', 1: '#ffffff', 2: '#d040ff', 3: '#e8d8ff' },
      art(p, f) {
        p.l(9, 7, 12.5, 10.5, '1', 0.4, true); p.l(12.5, 10.5, 10, 14, '1', 0.4, true); p.l(12.5, 10.5, 17, 9, '1', 0.4, true); p.l(12.5, 10.5, 15, 14.5, '1', 0.4, true);
        p.e(12.5, 10.5, 1.7, 1.2, '2', true); p.d(12.5, 10.5, 'o');
        const u = f * 0.5;
        p.t(3, 6 - u, 5, 7 - u, 3.5, 9 - u, '3'); p.t(21, 5 + u, 22.5, 8 + u, 20, 7.5 + u, '3'); p.t(2, 15 + u, 4, 13.5 + u, 4, 16.5 + u, '3'); p.t(21.5, 14 - u, 23, 16.5 - u, 20.5, 16 - u, '3');
      },
    },
  },

  // ---------- 畫圖 ----------
  // 身體所有格子的重心（格子座標）
  cen(P) {
    let sx = 0, sy = 0, n = 0;
    const S = P.S, g = P.g;
    for (let i = 0; i < g.length; i++) if (g[i]) { sx += i % S; sy += (i / S) | 0; n++; }
    return n ? [sx / n, sy / n] : [0, 0];
  },
  // 站好不動時的重心（同一隻、同大小、同一格動畫只算一次）
  idle: new Map(),
  idleCen(P, form, f, d, id) {
    const key = id + ':' + P.S + ':' + f;
    if (DEEP88.idle.has(key)) return DEEP88.idle.get(key);
    const size = Math.round(P.k * 24), m = Math.round((P.S - size) / 2);
    const Q = new MonPix(size);
    Q.S = P.S; Q.g = new Array(Q.S * Q.S).fill(null);
    const put0 = MonPix.prototype.put;
    Q.put = function (x, y, L, ns) { return put0.call(this, x + m, y + m, L, ns); };
    Q.setPose('idle', f);
    MON_DRAW[form](Q, f, d);
    const c = DEEP88.cen(Q);
    DEEP88.idle.set(key, c);
    return c;
  },
  // 畫筆：座標加上位移；back() 裡畫的東西只填空格，會在身體後面
  pen(P, ox, oy) {
    const m = Math.round((P.S - P.k * 24) / 2);
    const p = {
      e: (x, y, rx, ry, L, ns) => P.e(x + ox, y + oy, rx, ry, L, ns),
      r: (x, y, w, h, L, ns) => P.r(x + ox, y + oy, w, h, L, ns),
      l: (x1, y1, x2, y2, L, t, ns) => P.l(x1 + ox, y1 + oy, x2 + ox, y2 + oy, L, t, ns),
      t: (x1, y1, x2, y2, x3, y3, L, ns) => P.t(x1 + ox, y1 + oy, x2 + ox, y2 + oy, x3 + ox, y3 + oy, L, ns),
      d: (x, y, L) => P.r(x + ox - 0.5, y + oy - 0.5, 1, 1, L, true),
      c: (x0, y0, cx, cy, x1, y1, t, L, ns) => P.curve(x0 + ox, y0 + oy, cx + ox, cy + oy, x1 + ox, y1 + oy, t, L, ns),
      // rot：整個環轉幾度（弧度）
      ring(cx, cy, rx, ry, L, t, ns, rot = 0) {
        const n = 24, cr = Math.cos(rot), sr = Math.sin(rot);
        const at = (a) => { const x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * cr - y * sr, cy + x * sr + y * cr]; };
        for (let i = 0; i < n; i++) {
          const [x0, y0] = at(i / n * Math.PI * 2), [x1, y1] = at((i + 1) / n * Math.PI * 2);
          p.l(x0, y0, x1, y1, L, t, ns);
        }
      },
      back(fn) {
        const own = P.put;
        P.put = function (x, y, L, ns) { if (P.at(x + m, y + m)) return; return own.call(this, x, y, L, ns); };
        try { fn(); } finally { P.put = own; }
      },
    };
    return p;
  },
  hooked: {},
  // 掛在某種身形的細節疊圖上：只畫 DEEP88 的妖物，其他照舊
  hook(form) {
    const D = MonArt.DETAIL43;
    if (!D || DEEP88.hooked[form]) return;
    const prev = D[form];
    DEEP88.hooked[form] = true;
    // 有些身形照妖物代號畫不同的樣子（例如植物分藤、竹、桃樹）：畫身體時交給參照的那一隻，顏色照舊用自己的
    const draw0 = MON_DRAW[form];
    if (draw0) MON_DRAW[form] = function (P, f, d) {
      if (d && d.deep88 && !d.own88 && ENEMIES[d.ref88]) { const a = Array.prototype.slice.call(arguments); a[2] = ENEMIES[d.ref88]; return draw0.apply(this, a); }
      return draw0.apply(this, arguments);
    };
    D[form] = function (P, f, id, d) {
      const A = DEEP88.M[id];
      const pose = P._pose || 'idle';
      const c1 = A && pose !== 'idle' ? DEEP88.cen(P) : null;
      const r = prev ? prev.apply(this, arguments) : undefined;
      if (!A || !A.art) return r;
      let ox = 0, oy = 0;
      if (c1) {
        const c0 = DEEP88.idleCen(P, form, f, d, id);
        ox = (c1[0] - c0[0]) / P.k; oy = (c1[1] - c0[1]) / P.k;
      }
      P._pose = 'idle';
      try { A.art(DEEP88.pen(P, ox, oy), f || 0); } finally { P._pose = pose; }
      return r;
    };
  },
};

(function () {
  // ---------- 妖物資料 ----------
  for (const id in DEEP88.M) {
    if (ENEMIES[id]) { console.warn('v88：妖物代號重複', id); continue; }
    const A = DEEP88.M[id], R = ENEMIES[A.ref];
    if (!R) { console.warn('v88：找不到身形', A.ref); continue; }
    // v119：有 body 的用自己的身形（草木、渾天儀、蚌），不借參照那一隻的身體
    const form = A.body || MonArt.formOf(A.ref);
    A.form = form;
    ENEMIES[id] = {
      name: A.name, spr: R.spr, L: R.L, tags: A.tags.slice(), c3: true, deep88: true, ref88: A.ref, own88: !!(A.body || A.own), _v31: true,
      hp: A.hp, atk: A.atk, def: A.def, pal: Object.assign({}, R.pal || {}, A.pal),
    };
    if (A.drop && INGREDIENTS[A.drop[0]]) ENEMIES[id].drop = A.drop.slice();
    MON_FORM[id] = form;
    if (typeof C3_ENEMIES !== 'undefined' && !C3_ENEMIES.includes(id)) C3_ENEMIES.push(id);
    if (typeof BESTIARY_INFO !== 'undefined') BESTIARY_INFO[id] = A.info;
    if (typeof SIZE58 !== 'undefined') {
      SIZE58.byId = SIZE58.byId || {};
      const base = (A.body ? SIZE58[form] : SIZE58.byId[A.ref] || SIZE58[form]) || 48;
      SIZE58.byId[id] = Math.round(base * DEEP88.SIZE / 2) * 2;
    }
    if (typeof EL56 !== 'undefined' && EL56.MON) EL56.MON[id] = A.el;
    if (typeof MSK42 !== 'undefined' && MSK42.T) MSK42.T[id] = [A.sk.slice()];
    if (typeof VOICE41 !== 'undefined' && VOICE41.id && (A.voice || VOICE41.id[A.ref])) VOICE41.id[id] = A.voice || VOICE41.id[A.ref];
    if (!A.body) DEEP88.hook(form);   // 自己有身形的（v119）沒有疊圖，不用掛
  }

  // ---------- 深層樓層換上新妖物 ----------
  // 原本的等級已經被 v31levels 往上挪過（三周目 +LV31.c3），這裡照挪過的等級再往上加
  if (typeof DEEP !== 'undefined') {
    for (const a in DEEP88.FLOOR) {
      const F = DEEP[a];
      if (!F || !F.enemies || F._d88) continue;
      const lvs = F.enemies.map(e => Array.isArray(e) ? e[1] : (ENEMIES[e] ? ENEMIES[e].L : 0));
      const top = Math.max.apply(null, lvs);
      const list = DEEP88.FLOOR[a].filter(id => ENEMIES[id] && ENEMIES[id].deep88);
      if (!list.length) continue;
      F._d88 = true;
      F.enemies = list.map((id, i) => {
        const L = top + (DEEP88.LV[i] ?? DEEP88.LV[DEEP88.LV.length - 1]);
        ENEMIES[id].L = L;
        return [id, L];
      });
    }
  }
  if (typeof Bestiary !== 'undefined') Bestiary._where = null;
})();

;
// ===== [v89drop.js] 一般妖物掉食材：原本沒有掉落的一般妖物照出沒的地方補上一樣食材（`DROP89.MAIN`，只補沒有 `drop` … =====
// 用途：一般妖物掉食材：原本沒有掉落的一般妖物照出沒的地方補上一樣食材（`DROP89.MAIN`，只補沒有 `drop` 的、頭目不動），一二周目的一般妖物另外有 2～3% 掉一點稀有食材（`DROP89.RARE`，放在 `drops`）；劇情裡才出現的（`ELITE86.OWN`）不加
// ============================================================
//  v89：一般妖物掉食材（2026-12-13，說明見 docs/祕境食材與深層新樓層-2026-12-13.md）
//  ・本來不掉食材的一般妖物，補上牠那一帶找得到的食材（DROP89.MAIN，寫進 ENEMIES[id].drop）
//  ・一、二周目祕境的一般妖物，另外有一點點機會掉那一帶的稀有食材（DROP89.RARE，寫進 ENEMIES[id].drops）
//  ・隨機遇到的異種：掉食材的機會乘 EX_ELITE_DROP（explore.js 的 Explore.ingDrop）
//  ・劇情裡的異種戰（墨羽、蘇嵐、姜鐵兒、玄塵的事件，赤鱗蜥王、百屍陣）照舊只掉原本那一樣，不擲另外的稀有食材
//  ・三周目深層的新妖物，另外會掉那一帶才有的稀有食材（寫在 v89deep.js）
//  ・圖鑑的掉落格子跟著列出來（bestiary.js、v86elite.js 的 dropList）
// ============================================================
const DROP89 = {
  // 本來不掉食材的妖物：[食材, 機率]
  MAIN: {
    // 後山礦坑
    bat: ['mushroom', 0.2], beetle: ['aicao', 0.2], crystalgolem: ['spring', 0.08], scorpion: ['firepepper', 0.12], emberling: ['chili', 0.25],
    // 荒山古墓
    wisp: ['aicao', 0.2], wilddog: ['mushroom', 0.2], owl: ['huangqi', 0.15], zombie: ['glutinous', 0.25], ghostfire: ['shouwu', 0.1],
    skeleton: ['wine', 0.2], ghoul: ['qiye', 0.1], wraith: ['dates', 0.2], tombguard: ['longxue', 0.04], boneknight: ['ham', 0.15], zgeneral: ['ginseng', 0.06],
    // 狐仙古林
    wildfox: ['chicken', 0.2], mist: ['bohe', 0.2], foxfire: ['osmanthus', 0.06], redfox: ['duck', 0.2], foxguard: ['wine', 0.2], phantom: ['tianma', 0.1],
    // 偃師地宮
    cograt: ['sesame', 0.2], puppet: ['tea', 0.2], mechbird: ['redbean', 0.2], gearspider: ['danggui', 0.12],
    // 孤峰劍冢
    swordwisp: ['tea', 0.2], swordghost: ['wine', 0.2], swordslave: ['huangqi', 0.15], swordcrow: ['shouwu', 0.1],
    // 摘星台
    starfox: ['lotus', 0.08], meteorgolem: ['spring', 0.1],
    // 虎牢古關
    oldsoldier: ['rice', 0.25], warhorse: ['cumin', 0.2], banneret: ['danggui', 0.15], wardrum: ['huangqi', 0.15],
    // 流霞仙島、歸墟海眼、鏡淵
    xiafox: ['peach', 0.25], wreckbone: ['icecod', 0.1], shadowblade: ['jinghua', 0.1],
    // 三周目深層（v88 的新妖物裡本來不掉的）
    magmacolossus: ['dixinsalt', 0.08], letheguard: ['lingzhi', 0.1], armillspider: ['longxue', 0.08], goldkite: ['honey', 0.15],
    ninesword: ['ginseng', 0.1], ghostarmor: ['dixinsalt', 0.08], bonedrum: ['longxue', 0.08],
  },
  // 另外一點點機會掉的稀有食材：[食材, 機率]
  RARE: {
    // 後山礦坑
    rat: ['honey', 0.03], bat: ['spring', 0.03], beetle: ['changpu', 0.03], lizard: ['spring', 0.03], cavelizard: ['spring', 0.03],
    crystalgolem: ['qixing', 0.03], scorpion: ['qixing', 0.03], lavalizard: ['longxue', 0.02], emberling: ['firepepper', 0.03],
    // 荒山古墓
    wisp: ['lingzhi', 0.03], wilddog: ['shouwu', 0.03], vine: ['lingzhi', 0.03], owl: ['honey', 0.03], zombie: ['shouwu', 0.03],
    skeleton: ['ginseng', 0.02], ghoul: ['ginseng', 0.02], wraith: ['qiye', 0.03], boneknight: ['ginseng', 0.03], zgeneral: ['longxue', 0.02],
    // 狐仙古林
    tanuki: ['honey', 0.03], wildfox: ['osmanthus', 0.03], bamboospirit: ['spring', 0.03], mist: ['spring', 0.03],
    redfox: ['goldcarp', 0.03], foxguard: ['ginseng', 0.03], phantom: ['lingzhi', 0.03],
    // 偃師地宮
    cograt: ['spring', 0.03], puppet: ['longxue', 0.02], mechbird: ['spring', 0.03], gearspider: ['longxue', 0.03],
    // 孤峰劍冢
    swordwisp: ['tianma', 0.03], swordghost: ['ginseng', 0.02], swordslave: ['shouwu', 0.03], swordcrow: ['qixing', 0.03],
    // 摘星台
    starfox: ['spring', 0.03], jaderabbit: ['lingzhi', 0.03], meteorgolem: ['qixing', 0.03], starmoth: ['lotus', 0.03],
    // 虎牢古關
    oldsoldier: ['longxue', 0.02], warhorse: ['ginseng', 0.02], banneret: ['longxue', 0.02], wardrum: ['longxue', 0.03],
    // 流霞仙島
    xiafox: ['cloudtea', 0.03],
  },
};

(function () {
  if (typeof ENEMIES === 'undefined' || typeof INGREDIENTS === 'undefined') return;
  const ok = (x) => Array.isArray(x) && INGREDIENTS[x[0]] && Number.isFinite(x[1]);
  for (const id in DROP89.MAIN) {
    const e = ENEMIES[id], x = DROP89.MAIN[id];
    if (!e || e.boss || e.drop || !ok(x)) continue;
    e.drop = x.slice();
  }
  for (const id in DROP89.RARE) {
    const e = ENEMIES[id], x = DROP89.RARE[id];
    if (!e || e.boss || !ok(x)) continue;
    e.drops = Array.isArray(e.drops) ? e.drops : [];
    if (!e.drops.some(d => d[0] === x[0]) && !(e.drop && e.drop[0] === x[0])) e.drops.push(x.slice());
  }
})();

;
// ===== [v89deep.js] 三周目深層頭目前面多一層：十座祕境的深層和頭目地盤中間各接一層（`DEEP89.A[祕境].f`，包 `Heaven… =====
// 用途：三周目深層頭目前面多一層：十座祕境的深層和頭目地盤中間各接一層（`DEEP89.A[祕境].f`，包 `Heaven.sync`，接在 v39dish 的地盤之前），妖物是深層那兩種（等級由 v90mon 照隱藏王重排，另外多一種 v90 的新妖物）；每層有那一帶才有的稀有食材（`DEEP89.ING`，十種，`rare`＋`xian`＋`c3`，人間買不到）、一個只在那裡發生的事件（`e89_*`）和十層共用的「深處的灶」；六道新菜放進 `C3_RECIPES`（收集冊不算、萬象之卷算）；名字沒聽過傳聞時是「？？？」（照 `DEEP73`）；舊存檔到過的層數往後挪一層（`G.f89`）；同行對話 `Travel52.floorKey` 對新樓層回 null；食材、菜的圖示畫在 `Icon51.ING`、`DishIcon.SPECS`
// ============================================================
//  v89：三周目隱藏王前面再多一層（2026-12-13，說明見 docs/祕境食材與深層新樓層-2026-12-13.md）
//  ・十座祕境的深層和深層頭目的地盤中間，各接上一層新樓層（DEEP89.A[祕境].f，三周目才接上）：
//    熔脈晶廊、忘川河灘、冰鏡狐湖、百工蜂巢、劍竹幽谷、銀漢淺灘、烽燧糧倉、瓊花苑、沉鐵海溝、素影林
//  ・每層有那一帶才找得到的稀有食材（DEEP89.ING，十種，人間買不到），也撿得到三周目的奇材和二周目的仙材
//  ・妖物是那座深層的兩種新妖物（v88），另外加一種 v90 的新妖物（v90mon.js）。等級由 v90mon.js 照隱藏王重排，不會比隱藏王高；
//    牠們另外有一點點機會掉那一帶的稀有食材（深層那層也會掉）
//  ・每層一個只在那裡發生的事件（每一輪一次），十層共用一個「深處的灶」
//  ・六道新菜（研發，用到全部十種食材，其中四道各用兩種），算在萬象之卷，不算收集冊（跟三周目其他新菜一樣，放進 C3_RECIPES）
//  ・沒聽過深層傳聞時，名字和介紹是「？？？」（跟 v73 的深層一樣）
//  ・舊存檔：這一輪已經走到深層頭目地盤的，到過的層數 +1（只做一次，記在 G.f89）
//  ・背景在 v89bg.js；食材、菜的圖示畫在這裡（Icon51.ING、DishIcon.SPECS）
// ============================================================
const DEEP89 = {
  // ---------- 十種地區稀有食材 ----------
  ING: {
    yanshier:   { name: '焰心石耳', price: 260 },
    wanglian:   { name: '忘川蓮子', price: 270 },
    shuangli:   { name: '霜華雪梨', price: 260 },
    tiangongmi: { name: '天工蜂蜜', price: 280 },
    jianshun:   { name: '劍脊玉筍', price: 270 },
    yinyu:      { name: '星河銀魚', price: 290 },
    kaixuan:    { name: '凱旋古釀', price: 300 },
    qionghua:   { name: '瓊花蕊',   price: 290 },
    tieshen:    { name: '玄鐵海參', price: 320 },
    baiguo:     { name: '無相白果', price: 320 },
  },
  // 妖物另外掉那一帶稀有食材的機會
  MON_DROP: 0.04,
  // 新樓層的妖物等級：先照深層那一層再加幾級，載入 v90mon.js 以後會照隱藏王的等級重排；走路的體力比深層多一點；建議等級跟深層一樣
  LV: 3, FLV: 0, COST: 2,
  // ---------- 十座祕境 ----------
  // ing：那一帶的稀有食材｜ev：只在那一層發生的事件｜f：樓層（等級、妖物在載入時照深層那一層算）
  A: {
    quarry: { ing: 'yanshier', ev: 'e89_q', f: { id: 'q6b', name: '熔脈晶廊', nodes: 3,
      desc: '熔爐旁邊岔出一條很長的岩廊，牆上長滿紅色的晶石，晶石裡有岩漿在慢慢流。石縫裡冒出一叢一叢火紅的石耳，摸起來是溫的。',
      loot: [{ k: 'item', id: 'yanshier', p: 0.3, n: [1, 2] }, { k: 'item', id: 'dixinsalt', p: 0.25, n: [1, 1] }, { k: 'item', id: 'firepepper', p: 0.3, n: [1, 2] }, { k: 'stone', p: 0.4, n: [8, 14] }, { k: 'curio', id: 'crystal', p: 0.15 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    tomb: { ing: 'wanglian', ev: 'e89_g', f: { id: 'g7b', name: '忘川河灘', nodes: 3,
      desc: '渡口下游，地下河變得又寬又慢，河灘上開滿了白色的蓮花。這裡照不到太陽，蓮花卻一年到頭都開著。',
      loot: [{ k: 'item', id: 'wanglian', p: 0.3, n: [1, 2] }, { k: 'item', id: 'ginseng', p: 0.25, n: [1, 1] }, { k: 'item', id: 'lingzhi', p: 0.2, n: [1, 1] }, { k: 'item', id: 'moondew', p: 0.15, n: [1, 1] }, { k: 'money', p: 0.3, n: [200, 400] }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    fox: { ing: 'shuangli', ev: 'e89_f', f: { id: 'f6b', name: '冰鏡狐湖', nodes: 3,
      desc: '雪林裡有一座結冰的湖，冰面亮得像一面鏡子。湖邊長著幾棵雪梨樹，梨子外面結了一層霜，狐狸每年冬天都來這裡過冬。',
      loot: [{ k: 'item', id: 'shuangli', p: 0.3, n: [1, 2] }, { k: 'item', id: 'cloudear', p: 0.25, n: [1, 1] }, { k: 'item', id: 'osmanthus', p: 0.3, n: [1, 2] }, { k: 'item', id: 'lotus', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    mech: { ing: 'tiangongmi', ev: 'e89_y', f: { id: 'y4b', name: '百工蜂巢', nodes: 3,
      desc: '機巢的一角，偃師種了一片花，又做了一窩銅蜂替他照顧。人走了好幾百年，花還開著，銅蜂也還在一格一格地釀蜜。',
      loot: [{ k: 'item', id: 'tiangongmi', p: 0.3, n: [1, 2] }, { k: 'item', id: 'honey', p: 0.3, n: [1, 2] }, { k: 'stone', p: 0.4, n: [8, 14] }, { k: 'tool', p: 0.16 }, { k: 'curio', id: 'inkstone', p: 0.15 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    sword: { ing: 'jianshun', ev: 'e89_j', f: { id: 'j4b', name: '劍竹幽谷', nodes: 3,
      desc: '天淵的崖壁上裂開一道山谷，谷裡長滿了竹子，竹葉尖得像劍。竹子是從斷劍旁邊長出來的，剛冒頭的筍硬得像鐵，煮過以後卻又脆又甜。',
      loot: [{ k: 'item', id: 'jianshun', p: 0.3, n: [1, 2] }, { k: 'item', id: 'ginseng', p: 0.2, n: [1, 1] }, { k: 'item', id: 'tea', p: 0.4, n: [1, 2] }, { k: 'curio', id: 'scrollart', p: 0.2 }, { k: 'tool', p: 0.14 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    star: { ing: 'yinyu', ev: 'e89_x', f: { id: 'x4b', name: '銀漢淺灘', nodes: 3,
      desc: '天河在斷岸上游分出一片淺灘，河水只淹到腳踝。水裡游著一群一群銀色的小魚，鱗片一閃一閃，跟天上的星星一樣亮。',
      loot: [{ k: 'item', id: 'yinyu', p: 0.3, n: [1, 2] }, { k: 'item', id: 'starroot', p: 0.25, n: [1, 1] }, { k: 'item', id: 'spring', p: 0.3, n: [1, 2] }, { k: 'item', id: 'osmanthus', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    hulao: { ing: 'kaixuan', ev: 'e89_h', f: { id: 'h4b', name: '烽燧糧倉', nodes: 3,
      desc: '古陣後面是當年大軍的糧倉，糧食早就爛光了，只有地窖裡還埋著一排酒罈。罈口的泥封上寫著四個字：「凱旋再開」。',
      loot: [{ k: 'item', id: 'kaixuan', p: 0.3, n: [1, 1] }, { k: 'item', id: 'dixinsalt', p: 0.2, n: [1, 1] }, { k: 'item', id: 'rice', p: 0.5, n: [2, 4] }, { k: 'money', p: 0.4, n: [250, 450] }, { k: 'curio', id: 'tiger', p: 0.15 }, { k: 'tool', p: 0.14 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }] } },
    xia: { ing: 'qionghua', ev: 'e89_w', f: { id: 'w4b', name: '瓊花苑', nodes: 3,
      desc: '瑤闕的後苑種滿了瓊花，一朵花有碗口那麼大，花蕊是淡淡的金色。仙人以前拿它入菜，現在苑子裡只剩幾隻玉鶴在打理。',
      loot: [{ k: 'item', id: 'qionghua', p: 0.3, n: [1, 2] }, { k: 'item', id: 'xiapeach', p: 0.25, n: [1, 1] }, { k: 'item', id: 'moondew', p: 0.2, n: [1, 1] }, { k: 'item', id: 'starroot', p: 0.15, n: [1, 1] }, { k: 'item', id: 'jadeshroom', p: 0.15, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }] } },
    guixu: { ing: 'tieshen', ev: 'e89_gx', f: { id: 'gx4b', name: '沉鐵海溝', nodes: 3,
      desc: '海眼底下裂開一道海溝，溝底的水重得連光都沉了下去。岩壁上趴著一種黑得發亮的海參，摸起來硬得像鐵塊。',
      loot: [{ k: 'item', id: 'tieshen', p: 0.3, n: [1, 2] }, { k: 'item', id: 'guibei', p: 0.25, n: [1, 1] }, { k: 'item', id: 'dragonkelp', p: 0.2, n: [1, 1] }, { k: 'item', id: 'icecod', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }] } },
    jing: { ing: 'baiguo', ev: 'e89_jy', f: { id: 'jy4b', name: '素影林', nodes: 3,
      desc: '白茫茫的地上長出一片白色的樹林，樹沒有影子，樹上結的果子也是白的。果子掉在地上沒有聲音，撿起來卻沉甸甸的。',
      loot: [{ k: 'item', id: 'baiguo', p: 0.3, n: [1, 2] }, { k: 'item', id: 'huiguang', p: 0.25, n: [1, 1] }, { k: 'item', id: 'shuiyue', p: 0.2, n: [1, 1] }, { k: 'item', id: 'jinghua', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }] } },
  },
  // 背景的粒子（v45amb 的樓層設定）
  AMB: { q6b: { ash: 1 }, g7b: { mistLow: 1, water: 1 }, f6b: { snowy: 1, sky: 1 } },   // 其他層照祕境原本的設定
  FID: {},       // 樓層 id → 祕境
  on: {},        // 祕境 → 這一層現在有沒有接上
  // 名字：沒聽過深層傳聞時是「？？？」（跟 v73 一樣）
  shown(a) { return typeof DEEP73 === 'undefined' || DEEP73.heard(a) || DEEP73.open(a); },
  ingName(a) { const k = DEEP89.A[a] && DEEP89.A[a].ing; return k && INGREDIENTS[k] ? INGREDIENTS[k].name : ''; },
  // 接上／拿掉新樓層：放在深層後面、深層頭目的地盤前面
  sync() {
    if (typeof DEEP === 'undefined') return;
    let moved = false;
    for (const a in DEEP89.A) {
      const fl = DUNGEONS[a] && DUNGEONS[a].floors; if (!fl) continue;
      const F = DEEP89.A[a].f, di = fl.indexOf(DEEP[a]), i = fl.indexOf(F);
      if (di >= 0 && i < 0) { fl.splice(di + 1, 0, F); moved = true; }
      else if (di < 0 && i >= 0) { fl.splice(i, 1); moved = true; }
    }
    if (moved && typeof Bestiary !== 'undefined') Bestiary._where = null;
    DEEP89.fixSave();
  },
  // 舊存檔：這一輪已經走到深層頭目地盤的，到過的層數往後挪一層（只做一次）
  fixSave() {
    if (typeof G === 'undefined' || !G || !G.dungeon || G.f89) return;
    if (typeof Heaven !== 'undefined' && !Heaven.want()) return;
    const R = G.dungeon.reach || {};
    for (const a in DEEP89.A) {
      const fl = DUNGEONS[a] && DUNGEONS[a].floors; if (!fl) continue;
      const di = fl.indexOf(DEEP[a]); if (di < 0 || fl[di + 1] !== DEEP89.A[a].f) continue;
      if ((R[a] || 0) > di + 1) R[a] += 1;
      for (const t of [...(G.teams || []), ...(G.teamPrev || [])]) if (t && t.area === a && t.fi > di) t.fi += 1;
    }
    G.f89 = 1;
  },
};

// ---------- 食材 ----------
(function () {
  for (const k in DEEP89.ING) if (!INGREDIENTS[k]) INGREDIENTS[k] = Object.assign({ rare: true, xian: true, c3: true }, DEEP89.ING[k]);
  // 舊的 8×8 小圖（保底；平常顯示 v51 的 16×16）
  if (typeof ICON_DEFS !== 'undefined') {
    const def = (k, base, pal) => { if (!ICON_DEFS[k] && ICON_DEFS[base]) ICON_DEFS[k] = { rows: ICON_DEFS[base].rows, pal }; };
    def('yanshier', 'mushroom', { o: '#5a1408', b: '#c83a1c', w: '#ffb060' });
    def('wanglian', 'redbean', { r: '#5a8a6a', R: '#f0f0e0' });
    def('shuangli', 'peach', { g: '#6a9a5a', p: '#eef2dc', P: '#c8d8b8' });
    def('tiangongmi', 'honey', { o: '#5a3a10', b: '#a87830', y: '#f0b030', Y: '#ffe090' });
    def('jianshun', 'bamboo', { g: '#5a8a6a', y: '#e0f0e0' });
    def('yinyu', 'fish', { o: '#2a3a6a', b: '#c8d8f4', e: '#1a1a2a' });
    def('kaixuan', 'wine', { o: '#4a2a14', y: '#a87848', r: '#c83a2a', R: '#c83a2a' });
    def('qionghua', 'osmanthus', { y: '#f8f4ea', Y: '#f0d070', g: '#6a9a5a' });
    def('tieshen', 'chili', { g: '#3a4a5a', r: '#2c3038', R: '#14161c' });
    def('baiguo', 'dates', { g: '#a8b0a0', o: '#6a6458', r: '#e8e2d0', R: '#fffaf0' });
  }
  // 出處（菜譜圖鑑「研發」那一行會寫）
  if (typeof C3_ING_SRC !== 'undefined') for (const a in DEEP89.A) {
    const A = DEEP89.A[a], mons = (typeof DEEP88 !== 'undefined' && DEEP88.FLOOR[a] ? DEEP88.FLOOR[a] : []).map(id => ENEMIES[id] && ENEMIES[id].name).filter(Boolean);
    C3_ING_SRC[A.ing] = `${(DUNGEONS[a] && DUNGEONS[a].name) || ''}・${A.f.name}${mons.length ? '；' + mons.join('、') : ''}`;
  }
})();

// ---------- 六道新菜（研發） ----------
const C3_RECIPES89 = [
  // 四道用了兩種稀有食材（要走兩座祕境），兩道只用一種
  R('kaixuanchicken', '焰耳醉雞',     '仙膳', '蒸燉', { kaixuan: 1, yanshier: 1, chicken: 1 }, 480, 30, ['醇', '鮮', '辣'], 5, '#f0d8a8'),
  R('wangliansoup',   '霜梨蓮子羹',   '仙膳', '湯羹', { shuangli: 1, wanglian: 1, sugar: 1 }, 420, 25, ['甜', '清', '補'], 5, '#f4ecd8'),
  R('qionghuacake',   '瓊花蜜糕',     '仙膳', '點心', { qionghua: 1, tiangongmi: 1, glutinous: 1 }, 460, 25, ['甜', '香'], 5, '#fff0d0'),
  R('tieshenstew',    '玉筍燒海參',   '仙膳', '蒸燉', { tieshen: 1, jianshun: 1, ham: 1 }, 520, 30, ['鮮', '補', '醇'], 5, '#3a3440'),
  R('yinyuegg',       '銀魚炒蛋',     '仙膳', '炒菜', { yinyu: 1, egg: 1 }, 380, 15, ['鮮', '香'], 4, '#f0e8b0'),
  R('baiguocongee',   '無相白果粥',   '仙膳', '飯麵', { baiguo: 1, rice: 1 }, 360, 20, ['清', '補'], 4, '#f4f2ea'),
];
(function () {
  for (const r of C3_RECIPES89) {
    if (RECIPE[r.id]) continue;
    RECIPES.push(r); RECIPE[r.id] = r;
    if (typeof C3_RECIPES !== 'undefined' && !C3_RECIPES.some(x => x.id === r.id)) C3_RECIPES.push(r);   // 收集冊不算、萬象之卷算
  }
  if (typeof RECIPE_SRC_LIST !== 'undefined') {
    RECIPE_SRC_LIST.summit = RECIPE_SRC_LIST.summit || [];
    for (const r of C3_RECIPES89) if (!RECIPE_SRC_LIST.summit.includes(r.id)) RECIPE_SRC_LIST.summit.push(r.id);
  }
  if (typeof RECIPE_DIFF !== 'undefined') Object.assign(RECIPE_DIFF, { kaixuanchicken: 5, wangliansoup: 4, qionghuacake: 5, tieshenstew: 5, yinyuegg: 4, baiguocongee: 4 });
  if (typeof Cookbook !== 'undefined' && Cookbook.build) Cookbook.build();
})();

// ---------- 新樓層 ----------
(function () {
  if (typeof DEEP === 'undefined') return;
  for (const a in DEEP89.A) {
    const A = DEEP89.A[a], D = DEEP[a], F = A.f;
    if (!D) continue;
    DEEP89.FID[F.id] = a;
    // 等級、體力照深層那一層再往上（深層的等級已經被 v22、v31、v88 挪過，這裡直接接著算）
    F.lv = (D.lv || 100) + DEEP89.FLV;
    F.cost = (D.cost || 30) + DEEP89.COST;
    F.c3 = true; F._v22 = true; F._v31 = true; F._d88 = true; F._v22i = true;
    F.enemies = (D.enemies || []).map(e => Array.isArray(e) ? [e[0], e[1] + DEEP89.LV] : e);
    F.special = { 2: A.ev };
    // 名字和介紹：沒聽過深層傳聞時看不到
    const B = { name: F.name, desc: F.desc };
    Object.defineProperty(F, 'name', { get() { return DEEP89.shown(a) ? B.name : (typeof DEEP73 !== 'undefined' ? DEEP73.NAME_HIDDEN : B.name); }, set(v) { B.name = v; }, enumerable: true, configurable: true });
    Object.defineProperty(F, 'desc', { get() { return DEEP89.shown(a) ? B.desc : (typeof DEEP73 !== 'undefined' ? DEEP73.DESC_HIDDEN : B.desc); }, set(v) { B.desc = v; }, enumerable: true, configurable: true });
    DEEP89.A[a].realName = B.name;
    // 深層那兩種妖物：另外一點點機會掉這一帶的稀有食材
    for (const id of (typeof DEEP88 !== 'undefined' && DEEP88.FLOOR[a]) || []) {
      const e = ENEMIES[id]; if (!e) continue;
      e.drops = Array.isArray(e.drops) ? e.drops : [];
      if (!e.drops.some(d => d[0] === A.ing)) e.drops.push([A.ing, DEEP89.MON_DROP]);
    }
  }
  if (typeof Amb45 !== 'undefined' && Amb45.FLOOR) Object.assign(Amb45.FLOOR, DEEP89.AMB);
})();

// ---------- 事件 ----------
(function () {
  const IN = (k) => (INGREDIENTS[k] ? INGREDIENTS[k].name : k);
  const po = (n) => (typeof Soul !== 'undefined' ? Soul.give(n) : 0);
  Object.assign(EX_EVENTS, {
    e89_q: { once: true, make: (x) => ({
      title: '燒黑的鐵盒', text: '晶廊的轉角卡著一個燒黑的小鐵盒，盒蓋上刻的名字已經看不清了。打開來，裡面的飯早就燒成了炭，底下壓著一張摺好的紙，畫著往晶廊深處走的路，路的盡頭畫了一叢石耳。',
      choices: [
        { text: '照著紙上的路走', fn: () => { x.item('yanshier', 3); x.exp(150); return `紙上的路畫得很仔細，哪裡有裂縫、哪裡要彎腰都標了出來。走到盡頭，岩縫裡果然長著一大叢石耳。（${IN('yanshier')} ×3、經驗 +150）`; } },
        { text: '把鐵盒收好帶回去', fn: () => { x.rep(80); x.exp(100); return '你把鐵盒用布包好，放進行囊。回去以後問問後山的老礦工，說不定還有人記得這個人。（名聲 +80、經驗 +100）'; } },
      ] }) },
    e89_g: { once: true, make: (x) => ({
      title: '蓮花裡的畫面', text: '河灘上有一朵蓮花開得特別大，花心裡映著一段畫面：一個老婆婆坐在門檻上剝蓮子，一邊剝一邊往路口看，像在等誰回家。畫面一遍一遍地重複，旁邊的蓮蓬已經熟了，沉甸甸地垂著。',
      choices: [
        { text: '摘下蓮蓬', fn: () => { x.item('wanglian', 3); return `你把蓮蓬摘了下來，花心裡的畫面跟著淡掉了。剝開來，每一顆蓮子都是溫的。（${IN('wanglian')} ×3）`; } },
        { text: '等畫面播完再走', fn: () => { x.aff(3); x.exp(120); return '大家在河灘上站了很久。最後路口真的走來一個人，老婆婆站起來迎了上去，畫面就停在那裡。回去的路上，誰都沒有說話。（同行夥伴好感 +3、經驗 +120）'; } },
      ] }) },
    e89_f: { once: true, make: (x) => ({
      title: '冰裡的小狐狸', text: '湖邊的冰裡凍著一隻小狐狸，只有鼻子露在外面，還在一下一下地喘氣。幾隻大狐狸遠遠地蹲在旁邊，不敢靠近，也不肯走。',
      choices: [
        { text: '小心把冰鑿開（體魄 ≥ 650）', req: () => x.attr('str') >= 65, reqText: '需要體魄 ≥ 650 的人同行', fn: () => { x.item('shuangli', 4); x.rep(60); return `你們一點一點把冰鑿開，把小狐狸抱了出來。大狐狸圍上來舔了舔牠，其中一隻跑開，叼回來一串結著霜的雪梨，放在你腳邊。（${IN('shuangli')} ×4、名聲 +60）`; } },
        { text: '生一堆火，把冰烤化', fn: () => { x.item('shuangli', 2); x.stamina(-10); return `火烤了很久，冰才化開一角，小狐狸自己掙了出來，一溜煙跑回狐群裡。湖邊的雪梨樹下落了幾顆梨，你撿了起來。（${IN('shuangli')} ×2、體力 -10）`; } },
      ] }) },
    e89_y: { once: true, make: (x) => ({
      title: '卡住的蜂后', text: '蜂房正中間有一隻銅做的大蜂后，翅膀卡在兩個齒輪中間動不了。牠一停下來，四周的銅蜂只會繞著飛，誰也不回巢釀蜜。',
      choices: [
        { text: '看準空檔把翅膀撥出來（身法 ≥ 650）', req: () => x.attr('speed') >= 65, reqText: '需要身法 ≥ 650 的人同行', fn: () => { x.item('tiangongmi', 4); x.exp(150); return `你們看準齒輪轉開的那一下，把卡住的翅膀撥了出來。蜂后抖了抖翅膀，整座蜂房又嗡嗡地動了起來，銅蜂一隻接一隻回巢，還分了你們滿滿一罐蜜。（${IN('tiangongmi')} ×4、經驗 +150）`; } },
        { text: '趁銅蜂不在，取一點蜜就走', fn: () => { x.item('tiangongmi', 2); return `你們從最邊上的蜂格取了一點蜜，銅蜂繞著你們飛了兩圈，沒有追上來。（${IN('tiangongmi')} ×2）`; } },
      ] }) },
    e89_j: { once: true, make: (x) => ({
      title: '竹根裡的斷劍', text: '山谷中間有一叢特別粗的竹子，竹根纏著一柄斷劍，劍身已經跟竹根長在一起了。四周的竹筍全都朝著那柄劍長。',
      choices: [
        { text: '把斷劍拔出來', fn: () => { x.exp(120); const t = x.treasure(); return `你握住劍柄用力一拔，竹根鬆開了。整片竹林嘩地響了一聲，像是有人鬆了一口氣。劍身底下壓著${t}。（經驗 +120）`; } },
        { text: '不動那柄劍，在旁邊挖幾根筍', fn: () => { x.item('jianshun', 3); return `你沒有動那柄劍，只在旁邊挖了幾根筍。筍殼一剝開，筍肉白得像玉。（${IN('jianshun')} ×3）`; } },
      ] }) },
    e89_x: { once: true, make: (x) => ({
      title: '掉進水裡的星星', text: '淺灘裡掉了一顆小星星，一閃一閃地沉在水底。銀魚圍著它打轉，好像把它當成了月亮。',
      choices: [
        { text: '把星星撈起來，丟回天上', fn: () => { x.exp(150); const n = po(20); return `星星離開水面的時候還在滴水。你用力往上一丟，它慢慢飛回天河，在一個空著的地方亮了起來。（經驗 +150${n ? `、魄 +${n}` : ''}）`; } },
        { text: '趁銀魚圍著星星，撈幾條魚', fn: () => { x.item('yinyu', 3); return `銀魚的眼睛都盯著星星，你們一撈就是一網。（${IN('yinyu')} ×3）`; } },
      ] }) },
    e89_h: { once: true, make: (x) => ({
      title: '凱旋再開', text: '地窖裡排著幾十罈酒，每一罈的泥封上都寫著同樣四個字：「凱旋再開」。最前面那一罈的封泥裂了一道縫，聞得到很淡的酒香。',
      choices: [
        { text: '打開裂了的那一罈', fn: () => { x.item('kaixuan', 2); x.stamina(20); return `封泥一揭開，酒香一下子飄滿了整個地窖。放了這麼多年，酒不但沒壞，反而又醇又厚。大家各喝了一小口，身子都暖了起來。（${IN('kaixuan')} ×2、體力 +20）`; } },
        { text: '把裂縫重新封好', fn: () => { x.rep(100); x.exp(120); return '你找來一點濕泥，把裂縫仔細抹平。這些酒是要等仗打完了才開的，就讓它們再等一等。（名聲 +100、經驗 +120）'; } },
      ] }) },
    e89_w: { once: true, make: (x) => ({
      title: '玉鶴的花盆', text: '苑子角落有一隻老玉鶴，嘴裡叼著一個裂開的花盆，盆裡的瓊花快要枯了。牠看見你們沒有飛走，只是把花盆往你們這邊推了推。',
      choices: [
        { text: '幫牠把花種回土裡', fn: () => { x.item('qionghua', 2); x.aff(3); return `你們找了一塊曬得到光的地方，把瓊花連根種下，又澆了點水。老玉鶴低頭看了很久，叼來兩朵剛開的瓊花送給你們。（${IN('qionghua')} ×2、同行夥伴好感 +3）`; } },
        { text: '種好花，再跟牠討幾朵（口才 ≥ 700）', req: () => x.attr('charm') >= 70, reqText: '需要口才 ≥ 700 的人同行', fn: () => { x.item('qionghua', 4); x.aff(3); return `種好花以後，你蹲下來跟老玉鶴說，這花帶回去能做成點心，給客棧的客人嚐嚐。牠歪著頭聽完，領你們走到苑子深處，那裡的瓊花開得正好。（${IN('qionghua')} ×4、同行夥伴好感 +3）`; } },
      ] }) },
    e89_gx: { once: true, make: (x) => ({
      title: '溝底的鐵錨', text: '海溝底下卡著一支巨大的鐵錨，錨鏈往上伸，一直伸到看不見的地方。錨爪底下壓著一個生了鏽的鐵箱，四周趴滿了黑亮的海參。',
      choices: [
        { text: '把鐵錨抬起來（體魄 ≥ 700）', req: () => x.attr('str') >= 70, reqText: '需要體魄 ≥ 700 的人同行', fn: () => { x.money(2500); x.exp(150); const c = x.curio(null, true); return `你們一起扛住錨爪，慢慢把它抬了起來。鐵箱裡是一整箱泡過海水的銅錢，還有一件古玩「${c}」。（2500 文、經驗 +150）`; } },
        { text: '撿錨爪旁邊的海參', fn: () => { x.item('tieshen', 3); return `海參黑得發亮，抓在手裡硬得像鐵塊，要泡過水才會軟下來。（${IN('tieshen')} ×3）`; } },
      ] }) },
    e89_jy: { once: true, make: (x) => ({
      title: '兩只茶杯', text: '白樹林中間有一張石桌，桌上擺著一把茶壺和兩只茶杯，一只倒滿了茶，一只空著。茶還冒著熱氣，四周卻看不到半個人。',
      choices: [
        { text: '坐下來喝那杯茶', fn: () => { x.stamina(30); x.exp(100); x.item('baiguo', 1); return `茶的味道很淡，喝下去卻覺得整個人都輕了。放下杯子的時候，桌上多了一顆白果。（體力 +30、經驗 +100、${IN('baiguo')} ×1）`; } },
        { text: '把空著的那只杯子倒滿', fn: () => { x.item('baiguo', 3); const n = po(20); return `你提起茶壺，把空杯倒滿。茶剛倒滿，林子裡的白果就落了一地，好像有人終於等到了想等的人。（${IN('baiguo')} ×3${n ? `、魄 +${n}` : ''}）`; } },
      ] }) },
    // 十層共用
    e89_hearth: { floors: Object.values(DEEP89.A).map(A => A.f.id), weight: 5, make: (x) => {
      const a = DEEP89.FID[x.floor && x.floor.id], ing = a ? DEEP89.A[a].ing : null;
      return {
        title: '深處的灶', text: '岩壁下有一座用石頭疊起來的小灶，灶裡還有沒燒完的柴，旁邊倒扣著一口鐵鍋。看得出來很久以前，有人在這麼深的地方煮過飯。',
        choices: [
          { text: '生火煮點熱的', fn: () => { x.stamina(30); x.aff(2); return '火一升起來，大家都圍了過來。熱湯下肚，連說話的聲音都大了起來。（體力 +30、同行夥伴好感 +2）'; } },
          { text: '翻翻鐵鍋底下', fn: () => {
            if (ing) { x.item(ing, 2); return `鍋底下壓著一個油紙包，裡面是曬乾的${IN(ing)}，還沒有壞。（${IN(ing)} ×2）`; }
            const t = x.treasure(); return `鍋底下壓著一個油紙包，裡面是${t}。`;
          } },
        ],
      };
    } },
  });
})();

// ---------- 接進遊戲 ----------
(function () {
  // 三周目：深層、地盤接上以後，再把新樓層插在兩層中間
  if (typeof Heaven !== 'undefined' && Heaven.sync) {
    const hs0 = Layers.below('Heaven.sync', 'v89deep', Heaven);
    Layers.add('Heaven.sync', 'v89deep', function () { const w = hs0.apply(this, arguments); try { DEEP89.sync(); } catch (e) { console.warn('v89：接新樓層失敗', e); } return w; }, Heaven);
    try { Heaven.sync(); } catch (e) { Dbg.err(e); }
  }
  // 新遊戲不用轉舊存檔
  if (typeof State !== 'undefined' && State.newGame) {
    const ng0 = Layers.below('State.newGame', 'v89deep', State);
    Layers.add('State.newGame', 'v89deep', function () { const g = ng0.apply(this, arguments); if (g && typeof g === 'object') g.f89 = 1; return g; }, State);
  }
  // 同行對話：新樓層沒有初次同行的台詞
  if (typeof Travel52 !== 'undefined' && Travel52.floorKey) {
    const fk0 = Layers.below('Travel52.floorKey', 'v89deep', Travel52);
    Layers.add('Travel52.floorKey', 'v89deep', function (areaId, fi) {
      const A = DUNGEONS[areaId], f = A && A.floors && A.floors[fi];
      if (f && DEEP89.FID[f.id]) return null;
      return fk0.apply(this, arguments);
    }, Travel52);
  }
  // 圖鑑的出沒地點會把樓層名字存起來：新樓層的名字照現在的樣子重新填
  if (typeof Bestiary !== 'undefined' && Bestiary.where) {
    const wh0 = Layers.below('Bestiary.where', 'v89deep', Bestiary);
    Layers.add('Bestiary.where', 'v89deep', function () {
      const L = wh0.apply(this, arguments) || [];
      return L.map(w => {
        const a = w && DEEP89.FID[w.floor];
        return a ? Object.assign({}, w, { name: DEEP89.A[a].f.name }) : w;
      });
    }, Bestiary);
  }
})();

// ---------- 圖示：十種食材（16×16，跟 v51 同一套畫法） ----------
(function () {
  if (typeof Icon51 === 'undefined' || !Icon51.ING) return;
  const { poly, leaf, drop, fxGlint } = Icon51;
  Object.assign(Icon51.ING, {
    yanshier: [(P) => {
      // 焰心石耳：一片一片捲起來的暗紅石耳，葉脈裡透著火光
      P.e(8.6, 13.4, 6.2, 5.4, 'a').e(15.6, 11.2, 5.6, 5, 'a').e(12.4, 17, 6.8, 3.8, 'b');
      P.e(9, 13, 3.4, 2.6, 'f', true).e(15.2, 10.8, 2.8, 2.2, 'f', true);
      P.l(5.6, 14.6, 11.6, 11.4, 'y', 0.8, true).l(12.6, 10.4, 17.8, 12.8, 'y', 0.8, true).l(9, 17.6, 16.4, 16.8, 'f', 0.7, true);
      P.d(7.2, 10.6, 'w', 1.4, 1.4);
    }, { a: '#a8301c', b: '#6a1a10' }, fxGlint([[13, 2], [3, 6]], '#ffd070')],
    wanglian: [(P) => {
      // 忘川蓮子：青白的蓮蓬，蓮子一顆一顆冒出頭；旁邊滾著兩顆剝好的
      P.l(12, 14, 13.6, 22, 'G', 1.6);
      P.e(12, 10.4, 8, 5.4, 'a').e(12, 9.6, 7, 4, 'b', true);
      for (const [x, y] of [[8.4, 9.4], [11, 8.4], [13.8, 8.6], [16.2, 9.8], [9.8, 11], [12.6, 10.6], [15, 11.4]]) P.e(x, y, 1.2, 1.1, 'w', true);
      P.e(6, 19.2, 1.9, 1.6, 'w').e(18, 19.6, 1.9, 1.6, 'w');
      P.d(5.4, 18.6, 'W', 0.8, 0.8).d(17.4, 19, 'W', 0.8, 0.8);
    }, { a: '#6aa890', b: '#3e7a64' }, fxGlint([[14, 2]], '#e8fff4')],
    shuangli: [(P) => {
      // 霜華雪梨：淡黃白的梨子，外面一層細霜，梗上一片葉子
      P.e(12, 15.8, 6.6, 6, 'a').e(12, 9.8, 4.2, 4.6, 'a');
      P.l(12, 5.8, 12.8, 2.4, 'n', 1.2);
      leaf(P, 12.8, 4, 17.8, 2.6, 1.6, 'g');
      P.d(8.4, 10.4, 'w', 1.6, 2.2).d(9.4, 15, 'w', 1.2, 1.2).d(14.8, 17.6, 'c', 1, 1).d(15.6, 12.6, 'c', 1, 1).d(10.6, 19.2, 'w', 1, 1);
      P.e(14.6, 18.4, 2.6, 2, 'A', true);
    }, { a: '#e8f0d4' }, fxGlint([[2, 3], [13, 12]], '#ffffff', true)],
    tiangongmi: [(P) => {
      // 天工蜂蜜：銅罐子，罐口嵌著小齒輪，金色的蜜從罐邊流下來
      P.e(12, 15, 7.2, 6.4, 'a');
      P.r(8.4, 6.4, 7.2, 3, 'b');
      P.e(12, 6.2, 4.6, 1.8, 'n');
      poly(P, [[12, 11], [15, 12.6], [15, 15.8], [12, 17.4], [9, 15.8], [9, 12.6]], 'y');
      poly(P, [[12, 12.4], [13.6, 13.3], [13.6, 15.1], [12, 16], [10.4, 15.1], [10.4, 13.3]], 'Y', true);
      for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; P.d(12 + Math.cos(t) * 2.6 - 0.4, 6.2 + Math.sin(t) * 1.2 - 0.4, 'k', 0.8, 0.8); }
      drop(P, 17.8, 19.4, 1.3, 'y');
      P.d(7, 12.4, 'w', 1.2, 2);
    }, { a: '#c8902c', b: '#8a5a1a' }, fxGlint([[19, 4]], '#fff4b0')],
    jianshun: [(P) => {
      // 劍脊玉筍：尖尖的筍，筍殼青白，中間一道像劍脊的亮線
      P.t(6.6, 21, 17.4, 21, 12.6, 2.2, 'a');
      P.t(6.6, 21, 12.2, 21, 8.8, 9.6, 'b');
      P.t(12, 21, 17.4, 21, 15.6, 10.4, 'b');
      P.l(12.5, 4, 12.3, 19.6, 'w', 0.8, true);
      P.r(6, 20.4, 12, 1.8, 'n');
      P.d(10.8, 7.6, 'w', 1, 1);
    }, { a: '#d8ecdc', b: '#6a9a84' }, fxGlint([[12, 1]], '#ffffff', true)],
    yinyu: [(P) => {
      // 星河銀魚：細長的銀魚，身上有幾點星光
      P.e(10.6, 12.2, 7.6, 3.2, 'a');
      P.t(17.4, 12.2, 22.6, 8.2, 22.4, 16, 'b');
      P.t(9, 9.4, 13, 9.4, 12, 7.2, 'b');
      P.l(4.4, 13.6, 16, 13.4, 'b', 0.6, true);
      P.d(5.6, 11.2, 'k', 1.2, 1.2);
      P.d(9.6, 11.4, 'e', 0.9, 0.9).d(12.6, 12, 'e', 0.9, 0.9).d(15, 11.2, 'e', 0.9, 0.9);
      P.e(8, 19, 3.4, 1.4, 'a').t(11, 19, 13, 17.6, 13, 20.4, 'b');
    }, { a: '#c8d8f4', b: '#6a7ec8' }, fxGlint([[2, 3], [13, 2]], '#fff4b0', true)],
    kaixuan: [(P) => {
      // 凱旋古釀：泥封的老酒罈，罈身貼著紅紙
      P.e(12, 15.2, 7.4, 6.4, 'a');
      P.r(8.6, 6.8, 6.8, 3, 'b');
      P.e(12, 6.4, 4.6, 2, 'n');
      P.r(9.6, 11.2, 4.8, 6.2, 'r');
      P.l(11, 12.6, 13, 12.6, 'y', 0.6, true).l(12, 12.6, 12, 16, 'y', 0.6, true).l(11, 15, 13, 15, 'y', 0.6, true);
      P.d(6.6, 12.4, 'h', 1.2, 2.6);
    }, { a: '#8a5a34', b: '#6a4024' }, fxGlint([[15, 3]], '#ffe8b0')],
    qionghua: [(P) => {
      // 瓊花蕊：八片白花瓣，中間一團淡金色的花蕊
      for (let i = 0; i < 8; i++) {
        const t = i * Math.PI / 4, x = 12 + Math.cos(t) * 5.4, y = 12 + Math.sin(t) * 5.4;
        P.e(x, y, 2.6, 2.6, i % 2 ? 'W' : 'a');
      }
      P.e(12, 12, 3.2, 3.2, 'y').e(12, 12, 1.6, 1.6, 'Y', true);
      P.d(10.6, 10.6, 'e', 1, 1).d(13.4, 13, 'e', 0.8, 0.8);
    }, { a: '#f8f6ee', W: '#e4dcc8' }, fxGlint([[3, 3], [13, 13]], '#fff8c0')],
    tieshen: [(P) => {
      // 玄鐵海參：黑亮的長條，背上一排疙瘩，亮面像打磨過的鐵
      P.l(5, 17, 19.4, 8.6, 'a', 6.2);
      for (const [x, y] of [[6.6, 13.2], [9.4, 11.6], [12.2, 10], [15, 8.4], [17.6, 6.8]]) P.e(x, y, 1.2, 1.1, 'b');
      P.l(6.4, 16, 17.6, 9.4, 'm', 0.8, true);
      P.e(4.6, 17.6, 1.6, 1.4, 'k', true);
    }, { a: '#2c3038', b: '#5a6474' }, fxGlint([[18, 5]], '#e8f0ff')],
    baiguo: [(P) => {
      // 無相白果：兩顆白果，上面一片銀白的扇形葉子
      P.e(8.6, 15, 4.4, 5.4, 'a').e(15.6, 14, 4.2, 5.2, 'a');
      P.l(8.6, 10, 8.6, 20, 'W', 0.6, true).l(15.6, 9.2, 15.6, 18.8, 'W', 0.6, true);
      P.d(6.6, 12.4, 'w', 1, 1.6).d(13.8, 11.4, 'w', 1, 1.6);
      P.t(12, 8.4, 17, 2, 20.6, 6.2, 'm');
      P.l(12, 8.4, 9.6, 4.2, 'm', 0.8);
    }, { a: '#f4f0e2', W: '#c8c2b0' }, fxGlint([[3, 3]], '#ffffff', true)],
  });
})();

// ---------- 圖示：六道新菜（v50 同一套器皿畫法） ----------
(function () {
  if (typeof DishIcon === 'undefined' || !DishIcon.SPECS) return;
  const glint = (pts, col) => (g) => { g.fillStyle = col; for (const [x, y] of pts) g.fillRect(x, y, 1, 1); };
  const steam = (g) => { g.fillStyle = 'rgba(255,255,255,0.78)'; for (const x of [5, 10]) { g.fillRect(x, 1, 1, 1); g.fillRect(x + 1, 2, 1, 1); g.fillRect(x, 3, 1, 1); } };
  Object.assign(DishIcon.SPECS, {
    // 霜梨蓮子羹：青瓷碗，白蓮子、淡黃的梨塊和紅棗
    wangliansoup: ['congee', { v: '#a8d0bc', u: '#e4f4ec', a: '#f6eedc' }, (P) => {
      P.d(8, 11, 'w', 1.6, 1.4).d(11.4, 10.2, 'w', 1.6, 1.4).d(14.6, 11.2, 'w', 1.6, 1.4).d(9.8, 12.4, 'Y', 1.8, 1.2).d(13, 12.6, 'Y', 1.8, 1.2).d(12.6, 9.4, 'r', 1.2, 1);
    }, steam],
    // 銀魚炒蛋：金黃的炒蛋裡夾著一條條銀魚
    yinyuegg: ['omelet', { v: '#c8b898', u: '#8a7858', a: '#f4d050', b: '#c8d8f4' }, (P) => {
      P.l(8, 10.4, 11.4, 9.8, 'b', 0.8, true).l(12.6, 11.6, 16, 11, 'b', 0.8, true).l(9.4, 12.4, 12, 12.6, 'b', 0.8, true);
    }, glint([[14, 2]], '#fff4b0')],
    // 焰耳醉雞：切好的醉雞淋著酒汁，旁邊幾片暗紅的石耳
    kaixuanchicken: ['slicedMeat', { v: '#8a5a34', u: '#d8b888', a: '#f8e8c4', b: '#fff4d8' }, (P) => {
      P.d(15.4, 8.4, 'R', 1.6, 1.4).d(8.8, 9.4, 'R', 1.4, 1.2).d(14.6, 12, 'R', 1.4, 1.1).d(12.4, 12.6, 'y', 2, 0.8);
    }, glint([[13, 2], [4, 3]], '#ffd070')],
    // 瓊花蜜糕：花形的白糕，淋了一圈金色的蜜
    qionghuacake: ['flowerPastry', { v: '#c8c0dc', u: '#f4f0fc', a: '#fff6e4', c: '#f0c860' }, (P) => {
      P.l(7.6, 9.6, 10.4, 12.4, 'y', 0.7, true).l(13.6, 12.4, 16.4, 9.6, 'y', 0.7, true).d(12, 13.4, 'Y', 1.2, 0.8);
    }, glint([[2, 2], [14, 1]], '#fff8c0')],
    // 玉筍燒海參：黑砂鍋，黑亮的海參、白玉似的筍塊和火腿
    tieshenstew: ['clayPot', { v: '#3a3440', u: '#8a8094', a: '#5a5664', b: '#e8f0ff' }, (P) => {
      P.l(8, 11, 12, 9.6, 'k', 1.4, true).t(12.6, 11.8, 15, 11.8, 13.6, 8.8, 'w').d(15.6, 11.6, 'k', 1.6, 1).d(10, 12, 'P', 1.6, 1);
    }, steam],
    // 無相白果粥：白瓷碗，白粥上幾顆淡黃的白果
    baiguocongee: ['congee', { v: '#f4f2ea', u: '#c8c4d4', a: '#faf6ec' }, (P) => {
      P.e(8.6, 10.8, 1.6, 1.2, 'y').e(12, 10, 1.6, 1.2, 'y').e(15, 11, 1.6, 1.2, 'y').d(10.6, 12, 'g', 1, 0.8);
    }, steam],
  });
})();

;
// ===== [v90mon.js] 三周目深層一帶的新妖物和異種：十座祕境的新樓層各多一種那座祕境從來沒有的類型（`MON90.M`，借別種的身形，疊圖… =====
// 用途：三周目深層一帶的新妖物和異種：十座祕境的新樓層各多一種那座祕境從來沒有的類型（`MON90.M`，借別種的身形，疊圖掛在 `DEEP88` 上），每種都有異種（`ELITE86.N`／`ART`）；深層和新樓層的妖物等級照隱藏王往下排（`MON90.LV`、`MON90.relevel`），不比隱藏王高
// ============================================================
//  v90：三周目深層一帶的新妖物和異種，等級壓在隱藏王之下（2026-12-13，說明見 docs/祕境食材與深層新樓層-2026-12-13.md）
//  ・十座祕境的新樓層（v89 的深層和頭目地盤中間那一層）各多一種一般妖物（MON90.M），
//    挑那座祕境從來沒有的類型（野獸、岩石・機關、鬼魅、殭屍、草木、火焰），身形也是那座祕境沒有的
//  ・每一種新妖物都有自己的異種（ELITE86.N／ART，畫法照 v86），在新樓層擲中異種時會遇到
//  ・外觀照 v88 的做法：借別種妖物的身形、換一套顏色、再疊上自己的特徵（掛在 DEEP88 的疊圖上）
//  ・掉落：一樣那一帶的食材，再加一點點機會掉那一帶的稀有食材（v89）
//  ・等級：深層、新樓層的妖物（v88 的兩種和這裡的新妖物）都比那座祕境的隱藏王低（MON90.LV）
// ============================================================
const MON90 = {
  // 等級：隱藏王的等級減這個數。deep＝深層那一層的兩種（v88），floor＝新樓層的兩種（v88），neo＝新樓層的新妖物
  LV: { deep: [7, 5], floor: [4, 3], neo: 2 },
  // 每座祕境的新妖物
  AREA: {
    quarry: 'oreghoul', tomb: 'firesteed', fox: 'icegolem', mech: 'gearvine', sword: 'swordbamboo',
    star: 'starbones', hulao: 'beaconfire', xia: 'hazenewt', guixu: 'bloodcoral', jing: 'shadowhound',
  },
  // ref：借誰的身形；el：屬性；sk：招式 [名字, 1＝群體]；art：疊在身上的特徵（24 格的設計座標，妖物面向左邊）
  //   疊圖的顏色用 '5'～'8'，避開身形自己的字母和異種小特徵用的 '1'～'3'
  M: {
    // ---------- 後山礦坑：殭屍（礦坑裡從來沒有殭屍） ----------
    oreghoul: {
      ref: 'zombie', own: true, name: '熔骨礦屍', tags: ['undead', 'fire'], hp: 1.25, atk: 1.12, def: 1.15, el: 'tu', sk: ['熔礦重擊', 0],
      drop: ['rice', 0.25], ing: 'yanshier',
      info: '死在礦坑深處的礦工，骨頭被岩漿泡成了礦石。頭上那盞礦燈還亮著，一直往熔爐那邊走。',
      pal: { o: '#140c08', h: '#4a3a26', s: '#8a7a64', t: '#3e3226', e: '#ffb040', r: '#5a4a38', R: '#3e3226', b: '#1e1610', q: '#5a4a38', 5: '#ffe08a', 6: '#ff7a1a', 7: '#ffb040' },
      art(p, f) {
        p.r(7.6, 3.6, 6.4, 0.9, '7');                            // 礦工頭盔的邊
        p.e(7.6, 4.2, 1.1, 1.1, '5'); p.d(6.6, 4.2, '5');          // 礦燈
        if (f) p.d(5.6, 4, '5');
        p.t(14, 9.6, 16.2, 9.6, 15.6, 6.2, '6'); p.t(15.6, 10.2, 17.4, 10.2, 17.4, 7.4, '7');   // 肩上的礦石
        p.l(9, 11, 10.4, 14.2, '6', 0.5, true); p.l(10.4, 14.2, 9.6, 16.4, '6', 0.5, true);     // 身上的岩漿裂縫
        p.l(12.4, 12, 13.2, 15.6, '6', 0.5, true);
      },
    },
    // ---------- 荒山古墓：火焰（古墓一帶從來沒有火屬的妖物） ----------
    firesteed: {
      ref: 'warhorse', name: '引魂火駒', tags: ['fire', 'undead'], hp: 1.2, atk: 1.15, def: 1.05, el: 'mo', sk: ['冥火奔踏', 1],
      drop: ['dates', 0.2], ing: 'wanglian',
      info: '拉著空車在河灘上來回跑的馬，全身燒著藍色的火。牠停在誰面前，誰就會想上車。',
      pal: { o: '#08080e', a: '#2a2438', b: '#16121e', e: '#7ae0ff', w: '#5a5070', m: '#0a0a14', k: '#6a8ab0', j: '#2a2a3a', r: '#40a8ff', q: '#d8f4ff', 5: '#3ab0ff', 6: '#c8f0ff', 7: '#1a5aa0' },
      art(p, f) {
        [[6, 2.6], [8.2, 3.2], [10.4, 2.8], [12.6, 2.2]].forEach(([x, h], i) => {   // 脖子上一排藍火鬃
          const hh = h + ((i + f) % 2) * 0.6;
          p.t(x - 1, 6.2, x + 1, 6.2, x + 0.8, 6.2 - hh, '5'); p.t(x - 0.3, 6.2, x + 0.5, 6.2, x + 0.7, 6.8 - hh, '6', true);
        });
        p.t(20.4, 9, 23, 9, 23.4, 4.2 - f * 0.4, '5'); p.t(21.4, 9, 22.6, 9, 23, 5.6, '6', true);   // 尾巴的火
        for (const x of [4.6, 8.2, 15.6, 19]) p.e(x, 23.2, 1.3, 0.6, '7', true);                    // 蹄下的冷火
      },
    },
    // ---------- 狐仙古林：岩石（狐林從來沒有石像類的妖物） ----------
    icegolem: {
      ref: 'jadegolem', name: '玄冰石像', tags: ['stone'], hp: 1.3, atk: 1.05, def: 1.4, el: 'shui', sk: ['寒冰重拳', 0],
      drop: ['lotus', 0.08], ing: 'shuangli',
      info: '狐仙廟前的石像，被冰封了幾百年。冰裡的石頭不知道什麼時候開始會動，臉上還留著當年刻的笑。',
      pal: { o: '#0a1a2a', a: '#c8e4f4', b: '#7aa8c8', c: '#ffffff', e: '#40d8ff', w: '#ffffff', 5: '#ffffff', 6: '#a8e0ff', 7: '#5a8ab0' },
      art(p, f) {
        p.t(8.6, 6.2, 10.8, 6.2, 9.2, 3, '7'); p.t(13.2, 6.2, 15.4, 6.2, 14.8, 3, '7');         // 石雕的狐耳
        p.t(9.2, 6, 10.2, 6, 9.4, 4.2, '6', true); p.t(13.8, 6, 14.8, 6, 14.6, 4.2, '6', true);
        p.e(12, 5.6, 3.2, 0.9, '5', true);                                                      // 頭頂的雪
        for (const [x, h] of [[3.6, 2.6], [5.4, 1.8], [18.8, 2.2], [20.6, 2.8], [10, 1.6], [14, 1.8]]) p.t(x - 0.6, 15.8, x + 0.6, 15.8, x, 15.8 + h, '6');   // 冰柱
        if (f) p.d(21.6, 9.4, '5');
      },
    },
    // ---------- 偃師地宮：草木（地宮從來只有機關） ----------
    gearvine: {
      ref: 'vine', name: '纏機藤妖', tags: ['plant'], hp: 1.2, atk: 1.12, def: 1.1, el: 'mu', sk: ['齒藤纏絞', 0],
      drop: ['honey', 0.15], ing: 'tiangongmi',
      info: '偃師花園裡的藤，長進了機關的縫隙，把齒輪當成自己的骨頭。轉一圈，就往前爬一步。',
      pal: { o: '#0a140a', a: '#4a7a4a', b: '#8a6a3a', e: '#ffb040', w: '#f0e0c0', r: '#c87a3a', m: '#3a1a0a', y: '#ffd8a0', 5: '#e8c060', 6: '#8a5a20', 7: '#fff0b0' },
      art(p, f) {
        const gear = (x, y, r) => {
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + f * 0.25; p.e(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.5, 0.5, '5'); }
          p.e(x, y, r * 0.8, r * 0.8, '5'); p.e(x, y, r * 0.35, r * 0.35, '6', true);
        };
        gear(14, 3.8, 1.6);                // 花心裡的齒輪
        gear(3.4, 10.6, 1.1); gear(20.8, 10, 1.1);   // 藤尖的小齒輪
        p.d(10.4, 14, '7'); p.d(13.8, 17, '7'); p.d(11.6, 20, '7');   // 銅鉚釘
      },
    },
    // ---------- 孤峰劍冢：草木（劍冢從來沒有草木類的妖物） ----------
    swordbamboo: {
      ref: 'bamboospirit', name: '劍竹精', tags: ['plant'], hp: 1.15, atk: 1.18, def: 1.05, el: 'mu', sk: ['竹葉飛刃', 1],
      drop: ['bamboo', 0.25], ing: 'jianshun',
      info: '從斷劍旁邊長出來的竹子成了精，每一片葉子都像劍一樣利。風一吹，整片竹林都在響。',
      pal: { o: '#08140e', a: '#a8d0b8', b: '#5a8a70', e: '#40ffd0', w: '#ffffff', r: '#3a6a5a', m: '#0a2a20', y: '#d8f0e0', 5: '#eef4f8', 6: '#9aa8b8', 7: '#ffffff' },
      art(p, f) {
        // 頭上三片劍葉
        p.t(11, 3.4, 12.2, 3.4, 8.4, -0.2 + f * 0.3, '5'); p.t(12, 3, 13.2, 3, 12.8, -1.4, '5'); p.t(13, 3.4, 14.2, 3.4, 16.8, 0 - f * 0.3, '5');
        p.l(11.4, 3, 9.4, 0.6, '6', 0.3, true); p.l(14, 3, 15.8, 0.8, '6', 0.3, true);
        // 手臂伸出來的劍葉
        p.l(6.4, 11, 2.4, 9, '5', 0.7); p.l(17.8, 11, 21.8, 9.4, '5', 0.7);
        // 竹節
        p.r(10.2, 8.4, 4.8, 0.6, '7', true); p.r(10.2, 15, 4.8, 0.6, '7', true);
      },
    },
    // ---------- 摘星台：殭屍（摘星台從來沒有亡者） ----------
    starbones: {
      ref: 'skeleton', own: true, name: '望星枯骨', tags: ['undead'], hp: 1.15, atk: 1.15, def: 1.05, el: 'mo', sk: ['墜星咒', 1],
      drop: ['osmanthus', 0.08], ing: 'yinyu',
      info: '在摘星台上看了一輩子星星的老術士，死了以後骨頭還仰著頭，嘴裡一直念著星星的名字。',
      pal: { o: '#0e0e1a', w: '#d8d4e8', e: '#80c8ff', k: '#4a4a6a', y: '#c8d0f0', r: '#2a2a5a', g: '#d8c060', j: '#5a4a3a', 5: '#22264e', 6: '#ffe680', 7: '#a8c8ff' },
      art(p, f) {
        p.back(() => { p.r(9, 7, 7.4, 12.4, '5'); p.t(9, 19.4, 16.4, 19.4, 17.4, 21.6, '5'); });   // 背後的星袍
        for (const [x, y] of [[15.6, 9.4], [15.2, 13.2], [16.2, 16.6], [9.6, 18.4]]) p.d(x, y, '6');
        p.ring(4.2, 1.8, 1.6, 0.9, '7', 0.4, true, f * 0.3);                                         // 杖頂的星環
        p.d(4.2, 1.8, '6');
      },
    },
    // ---------- 虎牢古關：火焰（古關從來沒有火屬的妖物） ----------
    beaconfire: {
      ref: 'emberling', name: '烽燧火靈', tags: ['fire', 'spirit'], hp: 1.15, atk: 1.18, def: 1, el: 'huo', sk: ['狼煙焚野', 1],
      drop: ['cumin', 0.2], ing: 'kaixuan',
      info: '烽燧台上的火燒了幾百年都沒熄，自己長出了眼睛。有人靠近，牠就燒得更旺，像在報信。',
      pal: { o: '#2a0800', a: '#ff5a1a', c: '#ffd040', e: '#2a0a00', w: '#ffffff', 5: '#8a6a50', 6: '#5a4436', 7: '#b8b0a8', 8: '#ffd060' },
      art(p, f) {
        p.r(6, 20, 12, 2.6, '5'); p.r(6, 22.4, 12, 0.6, '6');                       // 烽燧台的磚
        p.l(9, 20, 9, 22.4, '6', 0.4, true); p.l(13, 20, 13, 22.4, '6', 0.4, true); p.l(16, 20, 16, 22.4, '6', 0.4, true);
        p.c(14, 2, 16 + f, -0.6, 13.4, -2.4, 0.6, '7'); p.c(10, 1.6, 8 - f, -0.8, 10.4, -2.6, 0.5, '7');   // 往上飄的狼煙
        p.d(18.4, 6 + f, '8'); p.d(5.4, 9 - f, '8');
      },
    },
    // ---------- 流霞仙島：火焰（仙島從來沒有火屬的妖物） ----------
    hazenewt: {
      ref: 'lavalizard', name: '赤霞火蠑', tags: ['fire', 'beast'], hp: 1.2, atk: 1.12, def: 1.1, el: 'huo', sk: ['霞火吐息', 1],
      drop: ['xiapeach', 0.08], ing: 'qionghua',
      info: '在霞光裡出生的火蠑螈，背上的花紋像一片一片的晚霞。牠爬過的石頭會燙上好幾天。',
      pal: { o: '#2a0614', a: '#e8506a', b: '#a02a4a', e: '#fff4a0', w: '#ffe0e8', m: '#4a0a1a', r: '#ff9a40', k: '#ffe8d0', q: '#ffd0a0', 5: '#ffb070', 6: '#ffe8a0', 7: '#ff9ab0' },
      art(p, f) {
        // 頭後面的鰓（一邊三根，尖端發亮）
        [[5.4, 12.6, 4.6, 9.8], [6.6, 12.6, 6.8, 9.6], [7.8, 13, 9, 10.4]].forEach(([x0, y0, x1, y1], i) => {
          const w = (i + f) % 2 ? 0.3 : 0; p.l(x0, y0, x1 + w, y1, '5', 0.7); p.d(x1 + w, y1, '6');
        });
        // 背上的雲紋
        p.ring(11.6, 13.4, 1.4, 0.7, '7', 0.4, true); p.ring(15.2, 13.6, 1.2, 0.6, '7', 0.4, true); p.ring(18.4, 13.8, 1, 0.5, '7', 0.4, true);
      },
    },
    // ---------- 歸墟海眼：草木（海眼從來沒有草木類的妖物） ----------
    bloodcoral: {
      ref: 'peachspirit', name: '血珊瑚樹', tags: ['plant'], hp: 1.3, atk: 1.08, def: 1.3, el: 'shui', sk: ['珊瑚棘刺', 0],
      drop: ['dragonkelp', 0.08], ing: 'tieshen',
      info: '海溝底下長了幾百年的紅珊瑚，長得像一棵樹。枝枒會慢慢收攏，把游過去的魚夾住。',
      pal: { o: '#2a0610', a: '#e8405a', b: '#a8304a', e: '#80fff0', w: '#ffd8e0', r: '#ff8090', m: '#2a0a14', y: '#ffc0c8', 5: '#ff6a7a', 6: '#ffd0d8', 7: '#c8f4ff' },
      art(p, f) {
        // 樹冠伸出來的珊瑚枝
        const fork = (x0, y0, x1, y1, s) => { p.l(x0, y0, x1, y1, '5', 0.7); p.l(x1, y1, x1 - s, y1 - 1.2, '5', 0.5); p.l(x1, y1, x1 + s * 0.4, y1 - 1.6, '5', 0.5); p.d(x1 - s, y1 - 1.2, '6'); };
        fork(6.4, 6, 3.8, 3.6, 1); fork(17.4, 5.4, 20.2, 3, -1); fork(11.6, 1.6, 11.2, -0.4, 0.8);
        // 往上冒的泡泡
        p.ring(20.6, 0.6 - f * 0.4, 0.7, 0.7, '7', 0.35, true); p.ring(19.2, 7.6 - f * 0.4, 0.5, 0.5, '7', 0.3, true); p.ring(3.4, 8.4, 0.5, 0.5, '7', 0.3, true);
      },
    },
    // ---------- 鏡淵：野獸（鏡淵從來沒有野獸） ----------
    shadowhound: {
      ref: 'wilddog', name: '尋影犬', tags: ['beast'], hp: 1.15, atk: 1.18, def: 1.05, el: 'wu', sk: ['撲影撕咬', 0],
      drop: ['jinghua', 0.08], ing: 'baiguo',
      info: '在白樹林裡到處嗅的白狗，地上看不到牠的影子。牠一直在找自己的影子，看見別人的也想咬回去。',
      pal: { o: '#2a2a3a', a: '#f0f0f4', b: '#b8b8c8', e: '#8080ff', w: '#ffffff', m: '#3a3a5a', 5: '#4a4a62', 6: '#6a6a88', 7: '#e0e0ff' },
      art(p, f) {
        // 尾巴後面拖著一縷影子
        p.c(21.6, 4.6, 23.6 + f * 0.4, 2.4, 22.8, -0.4, 0.7, '5'); p.c(20.8, 5.4, 23.4, 5.6 - f * 0.4, 24, 3.4, 0.5, '6');
        // 鼻子前面嗅到的影子碎片
        p.d(0.4, 7.4 - f * 0.4, '6'); p.d(-0.4, 6.2, '5');
        p.d(3.6, 6.4, '7');
      },
    },
  },
  // 異種：[名字, 圖鑑說明]，樣子照 v86 的畫法（換顏色＋小特徵）
  ELITE: {
    oreghoul: ['礦脈屍王', '頭盔上鑲滿了礦石，身上的礦石比別的礦屍多一倍。後山礦坑最深的那條礦脈，聽說就是牠挖出來的。',
      { pal: { s: '#6a5a48', 1: '#f0c030', 2: '#e03030', 6: '#ffc040' }, fx: [['crown', 0.42, 1]] }],
    firesteed: ['幽冥角駒', '頭上長出一對黑角，身上的火從藍色燒成了綠色。牠拉的車上，從來沒有空位。',
      { pal: { a: '#1a2a24', b: '#0e1814', e: '#a0ff60', r: '#40e080', q: '#e0ffd0', 5: '#40e080', 6: '#e0ffc0', 7: '#1a6a40', 1: '#d8d0b8' }, fx: [['horns', 0.16, 1.8, 2.6, '1']] }],
    icegolem: ['萬年冰像', '冰封得最久的一尊石像，身上的冰柱比人還長，冷得連狐狸都不敢靠近。',
      { pal: { a: '#e8f8ff', b: '#9ac8e8', e: '#ff4080', 1: '#c8f0ff' }, fx: [['spikes', 0.25, 0.75, 4, 2.6, 0, '1']] }],
    gearvine: ['鐵心藤王', '藤心裡長出一顆鐵齒輪，整座花園的藤都跟著它轉。',
      { pal: { a: '#2a5a3a', 5: '#c8a040', 1: '#d8a840', 2: '#5a3a10' }, fx: [['gear', 0.3, 0.6, 2.0]] }],
    swordbamboo: ['萬刃竹王', '劍竹幽谷裡最老的竹子，頭上的葉子已經跟真劍沒有兩樣。',
      { pal: { a: '#e0f4e8', b: '#7aa890', 1: '#ffffff', 2: '#8a98a8' }, fx: [['crest', 0.45, 3, '1']] }],
    starbones: ['星袍骨王', '穿著繡滿星圖的長袍。摘星台的老術士裡，牠生前的官最大。',
      { pal: { 5: '#3a1a6a', r: '#4a2a7a', 6: '#fff0a0', 1: '#ffe070' }, fx: [['stars', [[0.25, 0.3], [0.7, 0.35], [0.3, 0.6], [0.65, 0.7]]]] }],
    beaconfire: ['狼煙火魁', '最高那座烽燧的火，燒出了兩根黑角。牠一燒起來，整條關口都看得到煙。',
      { pal: { a: '#c82a10', c: '#ffe080', 1: '#2a1a1a' }, fx: [['horns', 0.5, 3, 2.6, '1']] }],
    hazenewt: ['丹霞火蠑王', '頭上長了一排金色的冠，背上的晚霞紅得像要滴下來。',
      { pal: { a: '#d02848', b: '#801434', 1: '#ffd040', 2: '#fff4c0' }, fx: [['crest', 0.12, 3, '1']] }],
    bloodcoral: ['千年血珊瑚', '長了一千年的血珊瑚，枝枒上掛著一圈珍珠，都是被牠夾住的東西留下來的。',
      { pal: { a: '#c01838', b: '#801028', 1: '#fff0f8', 3: '#ffffff' }, fx: [['pearls', 0.5, 5]] }],
    shadowhound: ['影噬犬王', '背上插著幾片碎鏡，每一片都映著一個被牠咬下來的影子。素影林裡的白狗都跟著牠跑。',
      { pal: { a: '#d8d8e8', e: '#6040ff', 1: '#d8d0ff', 2: '#ffffff' }, fx: [['shards', [[0.42, 0.3, 1.8], [0.62, 0.28, 1.6], [0.8, 0.32, 1.4]]]] }],
  },
  boss(a) { const f = typeof Dish39 !== 'undefined' && Dish39.DEEPL && Dish39.DEEPL[a]; const id = f && f.lair39; return id && ENEMIES[id] ? ENEMIES[id] : null; },
};

(function () {
  if (typeof ENEMIES === 'undefined' || typeof DEEP88 === 'undefined' || typeof MonArt === 'undefined') return;
  // ---------- 新妖物 ----------
  for (const id in MON90.M) {
    if (ENEMIES[id]) { console.warn('v90：妖物代號重複', id); continue; }
    const A = MON90.M[id], R = ENEMIES[A.ref];
    if (!R) { console.warn('v90：找不到身形', A.ref); continue; }
    const form = MonArt.formOf(A.ref);
    A.form = form;
    DEEP88.M[id] = A;   // 疊圖照 v88 的掛法畫
    ENEMIES[id] = {
      name: A.name, spr: R.spr, L: R.L, tags: A.tags.slice(), c3: true, deep88: true, ref88: A.ref, _v31: true, v90: true,
      hp: A.hp, atk: A.atk, def: A.def, pal: Object.assign({}, R.pal || {}, A.pal),
    };
    if (A.drop && INGREDIENTS[A.drop[0]]) ENEMIES[id].drop = A.drop.slice();
    if (A.ing && INGREDIENTS[A.ing]) ENEMIES[id].drops = [[A.ing, typeof DEEP89 !== 'undefined' ? DEEP89.MON_DROP : 0.04]];
    MON_FORM[id] = form;
    if (typeof C3_ENEMIES !== 'undefined' && !C3_ENEMIES.includes(id)) C3_ENEMIES.push(id);
    if (typeof BESTIARY_INFO !== 'undefined') BESTIARY_INFO[id] = A.info;
    if (typeof SIZE58 !== 'undefined') {
      SIZE58.byId = SIZE58.byId || {};
      const base = SIZE58.byId[A.ref] || SIZE58[form] || 48;
      SIZE58.byId[id] = Math.round(base * DEEP88.SIZE / 2) * 2;
    }
    if (typeof EL56 !== 'undefined' && EL56.MON) EL56.MON[id] = A.el;
    if (typeof MSK42 !== 'undefined' && MSK42.T) MSK42.T[id] = [A.sk.slice()];
    if (typeof VOICE41 !== 'undefined' && VOICE41.id && VOICE41.id[A.ref]) VOICE41.id[id] = VOICE41.id[A.ref];
    DEEP88.hook(form);
    // 異種
    const E = MON90.ELITE[id];
    if (E && typeof ELITE86 !== 'undefined') { ELITE86.N[id] = [E[0], E[1]]; ELITE86.ART[id] = E[2]; }
  }

  // ---------- 等級：深層一帶的妖物都比隱藏王低 ----------
  MON90.relevel = function () {
    if (typeof DEEP === 'undefined' || typeof DEEP89 === 'undefined') return;
    const LV = MON90.LV;
    for (const a in MON90.AREA) {
      const B = MON90.boss(a), D = DEEP[a], F = DEEP89.A[a] && DEEP89.A[a].f;
      if (!B || !D || !F) continue;
      const top = B.L;
      const old = (D.enemies || []).filter(e => Array.isArray(e) && ENEMIES[e[0]] && ENEMIES[e[0]].deep88 && !ENEMIES[e[0]].v90);
      D.enemies = old.map((e, i) => [e[0], top - (LV.deep[i] ?? LV.deep[LV.deep.length - 1])]);
      for (const e of D.enemies) ENEMIES[e[0]].L = e[1];
      const neo = MON90.AREA[a];
      F.enemies = D.enemies.map((e, i) => [e[0], top - (LV.floor[i] ?? LV.floor[LV.floor.length - 1])]);
      if (ENEMIES[neo]) { F.enemies.push([neo, top - LV.neo]); ENEMIES[neo].L = top - LV.neo; }
    }
    if (typeof Bestiary !== 'undefined') Bestiary._where = null;
  };
  MON90.relevel();

  // 食材的出處加上新妖物的名字
  if (typeof C3_ING_SRC !== 'undefined' && typeof DEEP89 !== 'undefined') for (const a in DEEP89.A) {
    const A = DEEP89.A[a], neo = ENEMIES[MON90.AREA[a]];
    if (neo && C3_ING_SRC[A.ing] && !C3_ING_SRC[A.ing].includes(neo.name)) C3_ING_SRC[A.ing] += '、' + neo.name;
  }
})();

;
// ===== [v90boss.js] 蝕歲龍比司歲強：讀檔時把 `FINAL_ENEMIES.shisuilong` 的等級、生命、攻擊、防禦、定身抗性照… =====
// 用途：蝕歲龍比司歲強：讀檔時把 `FINAL_ENEMIES.shisuilong` 的等級、生命、攻擊、防禦、定身抗性照司歲往上調一次（`BOSS90`，`_v90` 記號）
// ============================================================
//  v90：蝕歲龍要比司歲強（2026-12-13，說明見 docs/祕境食材與深層新樓層-2026-12-13.md）
//  ・蝕歲龍是第一次假結局之後，取代司歲守在沙漏上的頭目。以前牠沒吃到 v31 的三周目加級，
//    等級（186）反而比司歲（190）低
//  ・等級改成司歲 +6；生命、攻擊、防禦都比司歲高一點；定身抗性也比司歲高
//  ・只改數字，招式、特性（devour）、弱點不動
// ============================================================
const BOSS90 = {
  LV: 6,                                    // 比司歲高幾級
  MUL: { hp: 1.12, atk: 1.06, def: 1.1 },   // 跟司歲比的倍數（只往上調，原本已經比較高的照舊）
  STUN: 0.03,                               // 定身抗性比司歲高多少（v158：0.05 → 0.03，司歲 72%、蝕歲龍 75%）
};

(function () {
  if (typeof FINAL_ENEMIES === 'undefined') return;
  const S = FINAL_ENEMIES.sisui, D = FINAL_ENEMIES.shisuilong;
  if (!S || !D || D._v90) return;
  D._v90 = true;
  const n = (x) => (Number.isFinite(x) ? x : 1);
  D.L = Math.max(D.L, S.L + BOSS90.LV);
  D.hp = Math.max(n(D.hp), n(S.hp) * BOSS90.MUL.hp);
  D.atk = Math.max(n(D.atk), n(S.atk) * BOSS90.MUL.atk);
  D.def = Math.max(n(D.def), n(S.def) * BOSS90.MUL.def);
  if (Number.isFinite(S.rec)) D.rec = Math.max(n(D.rec), S.rec);
  // 進了 ENEMIES 的是同一個物件（v52boss 的 V52Boss.sync），不用另外改
  if (typeof Res65 !== 'undefined' && Res65.STUN) {
    const s = Res65.STUN.sisui ?? Res65.STUN_BOSS ?? 0.3;
    Res65.STUN.shisuilong = Math.max(Res65.STUN.shisuilong ?? 0, Math.min(0.9, s + BOSS90.STUN));
  }
})();

;
// ===== [v97boss.js] 二三周目的頭目和祕境等級重排（完整戰鬥平衡 2026-12-13，說明見 docs/完整戰鬥平衡調整-2026-12… =====
// 用途：二三周目的頭目和祕境等級重排（完整戰鬥平衡 2026-12-13，說明見 docs/完整戰鬥平衡調整-2026-12-13.md）：一周目八座祕境在二周目的妖物等級改成 76～100、頭目那一層建議等級 90～100（2026-12-18 從 86～110、100～107 往下挪：二周目熔岩石魔 Lv94 起，玄溟巨鰲 118、千悔魘 130），三周目改成 96～113、頭目那一層比同一座祕境隱藏王那一層低 2 級（直接改 `LV72.AREA`／`LV72.BOSS`，`LV72.BONUS`、`LV72.BOSSB` 清空）；歸墟海眼、鏡淵上面幾層和玄溟巨鰲、千悔魘在三周目往上（`LV97.C3UP`，樓層 lv 改成 getter、包 `Explore.lvSpec`）；頭目等級一定不低於同一座祕境的妖物：雲海天闕的妖物往下挪到比雷閣舊主低（`LV97.yq`，挪了幾級記在樓層的 `_y97`，開打時用 `LV97.yqFix` 把生命、攻擊、防禦、經驗補回原本的強度），司歲、蝕歲龍高過碎裂迴廊最深處的回聲（`LV97.FIN`）、劍心魔 Lv105；三周目十隻隱藏王的開場小兵和召喚改成深層到頭目地盤之間新增的妖物（`LV97.ADDS` 寫進 `BOSS55.T`）；`LV97.TUNE[頭目][周目] = [生命, 攻擊]` 是頭目強弱的最後一層倍率（三周目以後都用 3），在 `Explore.passiveAuras` 套上，數字由 docs/戰鬥平衡-工具 的勝率模擬決定。v151（2026-12-19）：雲海天闕沒有異種的妖物不再補回挪下來的強度（`LV97.YQ_PLAIN`）
// ============================================================
//  v97：二三周目的頭目和祕境等級重排、頭目等級不低於同一個祕境的妖物、三周目隱藏王改帶深層新妖物、頭目強弱的最後一層倍率
//  （2026-12-13 完整戰鬥平衡，說明見 docs/完整戰鬥平衡調整-2026-12-13.md）
//  ・二周目：一周目八座祕境的妖物等級改成 76～100，頭目那一層的建議等級 90～100（2026-12-18 往下挪；原本 86～110、100～107，再以前最低只有 66）
//  ・三周目：同八座祕境改成 96～113，頭目那一層的建議等級比同一座祕境的隱藏王那一層低 2 級
//    （以前古墓、狐林這些祕境上面幾層的建議等級到 122，反而比後面的隱藏王還高）
//  ・歸墟海眼、鏡淵在三周目：上面幾層的建議等級、妖物、玄溟巨鰲、千悔魘一起往上，同樣排在隱藏王之前
//  ・頭目的等級：那一層建議等級 +4，不超過那一輪的等級上限，也一定不低於同一座祕境的妖物
//    雲海天闕的妖物原本比雷閣舊主高，往下挪到比雷閣舊主低（強度照舊，見 YQ）；司歲、蝕歲龍比碎裂迴廊最深處的回聲高
//  ・三周目十隻隱藏王身邊的小兵和召喚，改成深層到頭目地盤之間新增的妖物（v88、v90）
//  ・TUNE：每隻頭目在每一輪的生命、攻擊倍率，用戰鬥模擬調到「建議等級 ±5 級裡勝率四成以上」（docs/戰鬥平衡-工具）
//  （載入順序：放在 v72boss、v90mon、v90boss 之後，直接改它們的表）
// ============================================================
const LV97 = {
  // 二、三周目，一周目祕境的妖物等級範圍（一周目的等級照比例對應到這個範圍，樓層的建議等級也一樣）
  //   2026-12-18：二周目整排往下（作者決定）：熔岩石魔從一周目流霞蛟王（Lv96）往下接 Lv94，之後每座祕境的頭目接著往上，
  //   二周目最強的千悔魘 Lv130；每座祕境的妖物、樓層建議等級跟著那座祕境的頭目一起往下挪（頭目仍是頭目那一層 +4）。三周目不變
  AREA: {
    quarry: { 2: [76, 93], 3: [96, 110] },    // 二周目 -10（原本 86～103）
    tomb:   { 2: [79, 92], 3: [98, 108] },    // -9（原本 88～101）
    fox:    { 2: [81, 94], 3: [98, 108] },    // -8（原本 89～102）
    mech:   { 2: [83, 96], 3: [100, 110] },   // -7（原本 90～103）
    sword:  { 2: [87, 98], 3: [102, 111] },   // -6（原本 93～104）
    star:   { 2: [87, 98], 3: [102, 111] },   // -6（原本 93～104）
    hulao:  { 2: [88, 100], 3: [103, 113] },  // -6（原本 94～106）
    xia:    { 2: [88, 100], 3: [104, 113] },  // -7（原本 95～107；頭目那一層 100，蛟王 104）
  },
  // 頭目的等級（那一層的建議等級 +4，不超過等級上限；二周目的玄溟巨鰲、千悔魘是超過上限的強敵）
  BOSS: {
    lavagolem: { 2: 94, 3: 112 }, zombieking: { 2: 96, 3: 112 }, blackfox: { 2: 98, 3: 112 }, colossus: { 2: 100, 3: 114 },
    swordsoul: { 2: 102, 3: 115 }, skywolf: { 2: 102, 3: 115 }, halberdsoul: { 2: 104, 3: 117 }, xiadragon: { 2: 104, 3: 117 },
    guiao: { 2: 118, 3: 148 }, qianhui: { 2: 130, 3: 162 },   // 二周目原本 136、154（沒寫在表上，用妖物本身的等級）
  },
  // 三周目：歸墟海眼、鏡淵上面幾層（不含深層）的建議等級和妖物等級往上挪幾級
  C3UP: { guixu: 12, jing: 8 },
  // 二周目：歸墟海眼、鏡淵上面幾層的妖物往下挪幾級，跟著頭目一起降（2026-12-18：玄溟巨鰲 136 → 118、千悔魘 154 → 130）
  //   妖物變成 80～106、86～113，還是比自己的頭目低；樓層的建議等級（84～108）不動
  C2DN: { guixu: -18, jing: -24 },
  // 劍心魔（二周目「茶約」）：不低於洗劍池那一層的妖物
  YAN: 105,
  // 雲海天闕的妖物：比雷閣舊主至少低這麼多級
  YQ_GAP: 2,
  // 碎裂迴廊最深處的兩隻頭目
  FIN: { sisui: 198, shisuilong: 200 },
  // 三周目隱藏王：開場帶的兩隻、召喚時從裡面挑
  ADDS: {
    emberwyrm: { start: ['veindrake', 'magmacolossus'], call: ['oreghoul', 'veindrake'] },
    ferrylord: { start: ['soullamp', 'letheguard'], call: ['firesteed', 'soullamp'] },
    frostfox: { start: ['snowfox', 'frostmoth'], call: ['icegolem', 'snowfox'] },
    tianshu: { start: ['armillspider', 'goldkite'], call: ['gearvine', 'armillspider'] },
    skyblade: { start: ['abysssword', 'ninesword'], call: ['swordbamboo', 'abysssword'] },
    meteorhound: { start: ['starcarp', 'starsteed'], call: ['starbones', 'starsteed'] },
    wargeneral: { start: ['ghostarmor', 'bonedrum'], call: ['beaconfire', 'ghostarmor'] },
    luanbird: { start: ['jadecrane', 'jadeblossom'], call: ['hazenewt', 'jadecrane'] },
    deepwhale: { start: ['abyssjiao', 'abysscrab'], call: ['bloodcoral', 'abyssjiao'] },
    wuxiang: { start: ['mirrormask', 'shardwraith'], call: ['shadowhound', 'mirrormask'] },
  },
  // 每隻頭目在每一輪的 [生命, 攻擊] 倍率（3 = 三周目以後，也包括最終主線）
  TUNE: {
    bellsoul: { 3: [0.9, 0.9] },
    blackfox: { 3: [1.15, 1.15] },
    colossus: { 2: [0.75, 0.75], 3: [0.95, 0.95] },
    deepwhale: { 3: [1.1, 1.1] },
    emberwyrm: { 3: [0.9, 0.9] },
    ferrylord: { 3: [0.9, 0.9] },
    frostfox: { 3: [0.9, 0.9] },
    guiao: { 2: [0.85, 0.85], 3: [1.05, 1.05] },
    halberdsoul: { 2: [1.1, 1.1], 3: [0.9, 0.9] },
    lavagolem: { 1: [0.55, 0.55], 2: [0.85, 0.85], 3: [0.9, 0.9] },
    luanbird: { 3: [1.1, 1.1] },
    meteorhound: { 3: [0.85, 0.85] },
    qianhui: { 2: [0.8, 0.8], 3: [0.95, 0.95] },
    shaci: { 3: [0.6, 0.6] },
    shalai: { 3: [0.75, 0.75] },
    shazuo: { 3: [0.8, 0.8] },
    shisuilong: { 3: [0.6, 0.6] },
    sisui: { 3: [0.8, 0.8] },
    skyblade: { 3: [0.85, 0.85] },
    skywolf: { 2: [0.9, 0.9], 3: [0.9, 0.9] },
    swordsoul: { 2: [0.85, 0.85], 3: [0.9, 0.9] },
    tianshu: { 3: [0.9, 0.9] },
    wargeneral: { 3: [1.15, 1.15] },
    wuxiang: { 3: [1.05, 1.05] },
    xiadragon: { 1: [1.25, 1.25], 2: [0.9, 0.9] },
    yandemon: { 2: [0.75, 0.75] },
    zombieking: { 1: [1.15, 1.15], 2: [1.1, 1.1], 3: [1.4, 1.4] },
  },
  cyc() { return Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1); },
  // 天闕妖物往下挪了幾級（強度要補回來）
  yqShift: 0,
};

(function () {
  if (typeof Explore === 'undefined' || typeof ENEMIES === 'undefined') return;
  const E = Explore;

  // ---------- 一、二三周目的等級表換掉 v72 的 ----------
  if (typeof LV72 !== 'undefined') {
    for (const a in LV97.AREA) if (LV72.AREA[a]) Object.assign(LV72.AREA[a], LV97.AREA[a]);
    for (const id in LV97.BOSS) LV72.BOSS[id] = Object.assign({}, LV97.BOSS[id]);
    // 等級不再被上限切掉，不用再換成生命、攻擊加成（頭目的強弱改由 TUNE 決定）
    LV72.BONUS = {}; LV72.BOSSB = {};
  }
  if (ENEMIES.yandemon && ENEMIES.yandemon.L < LV97.YAN) ENEMIES.yandemon.L = LV97.YAN;

  // ---------- 二、歸墟海眼、鏡淵在三周目往上 ----------
  const up = (a) => (LV97.cyc() >= 3 ? LV97.C3UP[a] || 0 : 0);
  for (const a in LV97.C3UP) {
    const A = DUNGEONS[a]; if (!A || !A.floors) continue;
    for (const f of A.floors) {
      if (!f || f.c3 || f._lv97) continue;
      let base = f.lv; f._lv97 = true;
      Object.defineProperty(f, 'lv', { get() { return base + up(a); }, set(v) { base = v; }, enumerable: true, configurable: true });
    }
  }
  // 妖物挪幾級：三周目往上（C3UP），二周目往下（C2DN，樓層的建議等級不動）
  const mob = (a) => (LV97.cyc() >= 3 ? LV97.C3UP[a] || 0 : LV97.cyc() === 2 ? LV97.C2DN[a] || 0 : 0);
  const lv0 = Layers.below('Explore.lvSpec', 'v97boss', E);
  Layers.add('Explore.lvSpec', 'v97boss', function (m) {
    m = lv0.apply(this, arguments);
    const r = E.run;
    if (!m || !r || r.arena || !(LV97.C3UP[r.areaId] || LV97.C2DN[r.areaId]) || !ENEMIES[m.id] || ENEMIES[m.id].boss) return m;
    const f = r.area && r.area.floors && r.area.floors[r.fi];
    if ((f && f.c3) || !mob(r.areaId)) return m;
    return Object.assign({}, m, { L: Math.max(1, (m.L || ENEMIES[m.id].L || 1) + mob(r.areaId)) });
  }, E);

  // ---------- 三、雲海天闕的妖物低於雷閣舊主 ----------
  const P = (L) => lvPow(L);
  LV97.yq = function () {
    if (typeof YUNQUE === 'undefined' || !YUNQUE || !YUNQUE.floors || !ENEMIES.bellsoul) return;
    const top = ENEMIES.bellsoul.L - LV97.YQ_GAP;
    let max = 0;
    for (const f of YUNQUE.floors) if (f && !f._y97) for (const e of f.enemies || []) if (Array.isArray(e)) max = Math.max(max, e[1]);
    const d = Math.max(LV97.yqShift, max - top);
    if (!(d > 0)) return;
    LV97.yqShift = d;
    for (const f of YUNQUE.floors) {
      if (!f || f._y97) continue;
      f._y97 = d;   // 這一層挪了幾級
      if (f.enemies) f.enemies = f.enemies.map(e => Array.isArray(e) ? [e[0], e[1] - d].concat(e.slice(2)) : e);
    }
  };
  LV97.yq();
  if (typeof Heaven !== 'undefined' && Heaven.sync) {
    const hs0 = Layers.below('Heaven.sync', 'v97boss', Heaven);
    Layers.add('Heaven.sync', 'v97boss', function () { const out = hs0.apply(this, arguments); try { LV97.yq(); } catch (e) { Dbg.err(e); } return out; }, Heaven);
  }
  // 挪下來的等級把生命、攻擊、防禦、經驗補回原本的樣子
  // v151（2026-12-19 作者決定）：沒有異種的妖物（雲靈、天闕守衛、鐘韻傀儡）不再補，強度照畫面上的等級，
  //   等於往下拉 24 級，跟三周目新樓層沒有異種的妖物往下拉的級數差不多（battle-10 的 Elite100.c3low）；
  //   有異種的那幾種和異種照舊補。LV97.YQ_PLAIN 設成 true 就回到以前全部都補
  LV97.YQ_PLAIN = false;
  LV97.yqFix = function (x, d) {
    if (!x || x._y97 || !(d > 0) || x.boss) return;
    if (!LV97.YQ_PLAIN && typeof Elite86 !== 'undefined' && Elite86.isVar && !Elite86.isVar(x.id)) return;
    x._y97 = true;
    const L = x.L || 1, p0 = P(L), p1 = P(L + d);
    const kh = (20 + 12 * p1) / (20 + 12 * p0), ka = (4 + 2.2 * p1) / (4 + 2.2 * p0), kd = p1 / p0, ke = (8 + 5 * p1) / (8 + 5 * p0);
    x.hpMax = Math.round(x.hpMax * kh); x.hp = Math.round(x.hp * kh); x.atk *= ka; x.def *= kd; if (x.exp) x.exp = Math.round(x.exp * ke);
  };

  // ---------- 四、司歲、蝕歲龍 ----------
  if (typeof FINAL_ENEMIES !== 'undefined') {
    for (const id in LV97.FIN) { const d = FINAL_ENEMIES[id]; if (d && d.L < LV97.FIN[id]) d.L = LV97.FIN[id]; }
  }

  // ---------- 五、三周目隱藏王的小兵 ----------
  if (typeof BOSS55 !== 'undefined') {
    for (const id in LV97.ADDS) {
      const T = BOSS55.T[id], N = LV97.ADDS[id];
      if (!T || !N.start.every(k => ENEMIES[k]) || !N.call.every(k => ENEMIES[k])) continue;
      T.start = N.start.slice(); T.call = N.call.slice();
    }
  }

  // ---------- 六、頭目的最後一層倍率；天闕妖物補強度 ----------
  const pa0 = Layers.below('Explore.passiveAuras', 'v97boss', E);
  Layers.add('Explore.passiveAuras', 'v97boss', function (b) {
    try {
      const r = E.run;
      if (b && r && !r.arena && !(b.d && b.d.arena)) {
        if (b.boss && !b._t97) {
          b._t97 = true;
          const k = (LV97.TUNE[b.id] || {})[LV97.cyc()];
          if (k) { b.hp = Math.round(b.hp * k[0]); b.hpMax = Math.round(b.hpMax * k[0]); b.atk *= k[1]; }
        }
        const f = r.areaId === 'yunque' && r.area && r.area.floors && r.area.floors[r.fi];
        if (f && f._y97 > 0 && !b.boss) { LV97.yqFix(b, f._y97); for (const a of b.adds || []) LV97.yqFix(a, f._y97); }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v97boss', e); }
    return pa0.apply(this, arguments);
  }, E);
})();

// 載入完（v39floors 等在 load 時才接上的樓層）再挪一次天闕
if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(function () { try { LV97.yq && LV97.yq(); } catch (e) { Dbg.err(e); } });
