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
    const st = Res79.get(x, 'stun', m), ps = Res79.get(x, 'poison', m), wk = Res79.get(x, 'weak', m), out = [];
    if (ps >= 1) out.push(['psn', '毒', '不會中毒', 2]); else if (ps >= 0.5) out.push(['psn', '毒', '不太容易中毒', 0]);
    if (st >= 1) out.push(['stun', '定', '不會被定住', 2]); else if (st >= 0.6) out.push(['stun', '定', '很難被定住', 1]); else if (st >= 0.4) out.push(['stun', '定', '不容易被定住', 1]); else if (st >= 0.2) out.push(['stun', '定', '有時定不住', 0]);
    if (wk >= 1) out.push(['wk', '弱', '不會被弱化', 2]); else if (wk >= 0.4) out.push(['wk', '弱', '不容易被弱化', 1]); else if (wk >= 0.2) out.push(['wk', '弱', '有時不受弱化', 0]);
    return out;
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
  const as0 = R.afterSkill;
  R.afterSkill = function () {
    if (!Res79.on()) return as0.apply(this, arguments);
    const a0 = R.arena;
    R.arena = () => false;
    try { return as0.apply(this, arguments); } finally { R.arena = a0; }
  };
})();

// ---------- 比武同伴：弱化時這一次出手變弱；血條旁的小標記；對手卡上的抗性 ----------
(function () {
  if (typeof Arena === 'undefined' || typeof Explore === 'undefined' || typeof Res65 === 'undefined') return;
  if (Arena.addAct) {
    const aa0 = Arena.addAct;
    Arena.addAct = function (a) {
      if (!(a && a.wk65)) return aa0.apply(this, arguments);
      const k = Res65.WEAK_ATK || 0.8;
      a.atk *= k;
      try { return aa0.apply(this, arguments); } finally { a.atk /= k; a.wk65 = null; }   // 只到這一次出手（戰鼓是乘上去的，除回來不會吃掉）
    };
  }
  if (Explore.drawAdds) {
    const da0 = Explore.drawAdds;
    Explore.drawAdds = function (g, b) {
      const out = da0.apply(this, arguments);
      const r = Explore.run;
      if (r && r.arena && b && b.adds && g) {
        for (const a of b.adds) {
          if (!(a.hp > 0) || !(a.psn65 || a.wk65)) continue;
          const cx = Explore.addX(a), bx = Math.round(cx - 13), by = 166 - 36 - 6;
          try { Res65.draw(g, a, bx + 26 + 3, by - 2); } catch (e) { }
        }
      }
      return out;
    };
  }
  if (Arena.pickUI) {
    const pu0 = Arena.pickUI;
    Arena.pickUI = function () {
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
      } catch (e) { }
      return out;
    };
  }
  // 戰鬥中：主將卡名字旁一個屬性方塊、生命條上面一行「弱／抗」；同伴名字旁屬性方塊和毒／定／弱
  if (Explore.render) {
    const rn0 = Explore.render;
    Explore.render = function () {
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
      } catch (e) { }
      return out;
    };
  }
})();

// ---------- 屬性接到比武的戰鬥上（v56elem 的掛鉤一看到比武就跳過，這裡補上比武的那一份） ----------
(function () {
  if (typeof EL56 === 'undefined' || typeof Explore === 'undefined' || typeof Arena === 'undefined') return;
  const E = Explore;
  // 比武對手的敵人定義蓋上屬性，EL56 查表時認得
  const df0 = Arena.def, pd0 = Arena.pDef;
  if (df0) Arena.def = function (m) { const d = df0.apply(this, arguments); if (d) d.el79 = Res79.el({ main: true }, m); return d; };
  if (pd0) Arena.pDef = function (m, p) { const d = pd0.apply(this, arguments); if (d && p) d.el79 = Res79.el({ key: p.key, spec: p }, m); return d; };
  const arDef = (id) => { const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null; return d && d.arena && d.el79 ? d : null; };
  const me0 = EL56.monEl, rs0 = EL56.res, k0 = EL56.k;
  EL56.monEl = function (id) { const d = arDef(id); return d ? d.el79 : me0.apply(this, arguments); };
  EL56.res = function (id) { const d = arDef(id); return d ? Res79.res(d.el79) : rs0.apply(this, arguments); };
  EL56.k = function (id, el) { const d = arDef(id); if (!d) return k0.apply(this, arguments); const v = Res79.res(d.el79)[el || 'wu']; return v == null ? 1 : v / 100; };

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
  const he0 = E.hitEnemy;
  E.hitEnemy = function (raw, crit, id, o) {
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
  };
  const ha0 = E.hitAdd;
  E.hitAdd = function (x, raw, crit, id, o) {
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
  };
  // 主將打過來：先決定打誰，減傷時看那個人防具的屬性（EL56 的 mitigate 會讀 EL56.inc）
  const eh0 = E.enemyHit;
  E.enemyHit = function () {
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
  };
  // 同伴打過來：v25arena 先算減傷才挑人，所以在算減傷那一刻先替它挑好人（照它原本的挑法），再讓它挑到同一個人
  if (Arena.addAct) {
    const aa0 = Arena.addAct;
    Arena.addAct = function (a) {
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
    };
  }
  // 自動選招：比武也避開被抵抗的招（EL56.replan 一看到比武就不換，這裡借一個不算比武的 r 給它看）
  if (EL56.replan) {
    const rp0 = EL56.replan;
    EL56.replan = function (id, b, r, p) {
      if (!(r && r.arena && b && arDef(b.id))) return rp0.apply(this, arguments);
      const q = Object.create(r); q.arena = false;
      return rp0.call(this, id, b, q, p);
    };
  }
})();
