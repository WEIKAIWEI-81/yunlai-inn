// 戰鬥第 4 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v37team、v38bal

;
// ===== [v37team.js] 外出組合效果和挑人畫面 =====
// ============================================================
//  v37 team：採集、冒險隊的收穫預估；夥伴喜歡的地點；夜探組合
//  ・採集（LOCATIONS）：能力、體力不夠會少拿；到喜歡／拿手的地方多拿，不喜歡的少拿
//      出發時算好 e.yield（畫面上的「本次收穫量預估」），回來時照這個倍率結算
//  ・冒險隊（Delve）：每個祕境看兩項戰鬥能力（AREA_NEED），隊伍湊不齊就少拿；
//      體力、喜歡／拿手的地方也算進去。出發時算好 t.yield，結算時乘在搜刮倍率上
//  ・夜探組合：帶一位夥伴＝那個人的組合（COMBO_SOLO）；帶兩位＝兩人的組合
//      （COMBO_PAIR 有特別寫的就用那個，沒有的用兩人各兩字合成名稱、效果合起來再強一些）
//      比武踢館不算
//  （載入順序：… → v37brew → v37team）
// ============================================================

const FIT_STAT = { wu: '武力', ling: '靈力', def: '防禦', agi: '矯健', spd: '迅捷', per: '洞察' };
// 祕境：主要、次要看哪兩項戰鬥能力
const AREA_NEED = {
  quarry: ['wu', 'def'], tomb: ['ling', 'def'], fox: ['ling', 'per'], mech: ['wu', 'spd'], sword: ['agi', 'wu'],
  star: ['ling', 'spd'], hulao: ['def', 'wu'], xia: ['per', 'ling'], guixu: ['def', 'ling'], jing: ['per', 'agi'],
};
// 喜歡的地點：'loc:' 白天採集地、'area:' 祕境（冒險隊）；pro 拿手、like 喜歡、dis 不喜歡
const PLACE_FIT = {
  lian:     [['loc:bamboo', 'like', '挖春筍'], ['area:tomb', 'dis', '膽子小']],
  qing:     [['loc:fire', 'like', '愛吃辣'], ['area:sword', 'like', '想看前輩的劍']],
  mo:       [['area:star', 'like', '愛看星象'], ['loc:snow', 'dis', '怕冷']],
  miao:     [['loc:cave', 'like', '靈氣足'], ['loc:fire', 'dis', '草木怕火']],
  shan:     [['loc:north', 'pro', '走過的鏢路']],
  jiu:      [['area:fox', 'pro', '狐族的林子']],
  tie:      [['area:quarry', 'pro', '礦脈直覺'], ['loc:mine', 'pro', '鑄劍世家看礦']],   // v170：西嶺礦場（inn-06 的 Mine170）
  xuan:     [['area:tomb', 'pro', '專門捉殭屍']],
  jinling:  [['loc:snow', 'like', '想拿雪蓮入菜']],
  shenyan:  [['area:tomb', 'like', '查過的案子']],
  ruyan:    [['area:fox', 'like', '狐仙傳說多']],
  aishan:   [['loc:fire', 'like', '不怕熱'], ['loc:isle', 'dis', '暈船']],
  yan:      [['area:sword', 'pro', '自己封的劍冢']],
  xiefu:    [['area:mech', 'pro', '偃師的地宮'], ['loc:creek', 'dis', '怕生鏽']],
  lubu:     [['area:hulao', 'pro', '虎牢關']],
  yaoguang: [['area:star', 'pro', '星宮來的'], ['area:xia', 'like', '仙島']],
  baizhi:   [['loc:mist', 'like', '山上好採藥']],
  moyu:     [['area:fox', 'like', '認得獸跡'], ['loc:mist', 'like', '山路熟']],
  aniu:     [['loc:creek', 'like', '碼頭邊長大']],
  sunpo:    [['loc:mist', 'like', '認得老茶樹'], ['loc:north', 'dis', '腿腳怕遠路']],
  haire:    [['area:guixu', 'pro', '守了三百年'], ['loc:isle', 'like', '海邊']],
  mohui:    [['area:jing', 'pro', '鏡子的另一半']],
  tiangu:   [['loc:bamboo', 'like', '找野蜂蜜']],
  hailao:   [['loc:isle', 'pro', '海上討生活'], ['area:guixu', 'like', '跑過這片海']],
  zhongwan: [['loc:snow', 'like', '高處待慣了']],
  guqu:     [['loc:xia', 'like', '像九霄的雲']],
  hongxiao: [['loc:north', 'like', '跟戲班走過']],
  xiaoqi:   [['area:mech', 'like', '愛拆機關']],
  qiushui:  [['loc:creek', 'pro', '自家的河段']],
  laohuai:  [['loc:bamboo', 'like', '認得每棵樹']],
  huiming:  [['loc:cave', 'like', '清修之地']],
  xueshou:  [['loc:fire', 'like', '紅麴辣椒']],
};
const FIT_K = {
  gather: { pro: 1.35, like: 1.2, dis: 0.8 },        // 採集：一個人去，直接乘
  delve: { pro: 0.15, like: 0.08, dis: -0.1, min: -0.2, max: 0.3 },   // 冒險隊：每人加減，合計有上下限
};

const Fit = {
  staF(id) {
    const c = G.companions[id]; if (!c) return 1;
    const r = c.stamina / Math.max(1, State.maxSta(id));
    return r >= 0.6 ? 1 : 0.6 + r * 0.667;
  },
  place(id, key) { const x = (PLACE_FIT[id] || []).find(p => p[0] === key); return x ? { kind: x[1], why: x[2] } : null; },
  power(id) { const c = G.companions[id]; return c ? Math.round((c.attr.str + c.attr.speed) / 2 + Gather158.fx().pw) : 0; },   // v158：加上外出頁裝的採集道具
  // —— 採集 ——
  gather(id, locId) {
    const l = LOCATIONS.find(x => x.id === locId), notes = [];
    if (!l || !G.companions[id]) return { pct: 1, notes };
    let p = 1;
    const pw = Fit.power(id);
    if (pw < l.req - 2) { p *= Math.max(0.6, 1 - (l.req - pw) * 0.012); notes.push({ t: '能力不足', bad: true }); }
    const s = Fit.staF(id);
    if (s < 0.99) { p *= s; notes.push({ t: '體力不足', bad: true }); }
    const pl = Fit.place(id, 'loc:' + locId);
    if (pl) { p *= FIT_K.gather[pl.kind]; notes.push({ t: pl.kind === 'dis' ? '不擅長' : '擅長', bad: pl.kind === 'dis' }); }
    { const mo = Mine170.tag(id, l); if (mo) notes.push({ t: mo, bad: false }); }   // v170：礦場的礦石多拿幾塊（「礦石 +1～2」）
    return { pct: Math.round(U.clamp(p, 0.3, 1.6) * 100) / 100, notes };
  },
  // —— 冒險隊 ——
  need(L) { return Math.round(850 * Caps.lvK(L) - 20); },   // 跟著能力的等級曲線（battle-01 的 STAT_RULE）
  needOf(area) { return AREA_NEED[area] || ['wu', 'ling']; },
  st(id, k) { return typeof Martial !== 'undefined' && Martial.eff999 ? Math.round(Martial.eff999(id)[k] || 0) : 0; },
  delve(area, fi, ids) {
    const A = DUNGEONS[area], f = A && A.floors[fi], notes = [];
    ids = (ids || []).filter(id => G.companions[id]);
    if (!f || !ids.length) return { pct: 1, notes, lack: [] };
    const N = Fit.need(f.lv), W = [0.6, 0.4], lack = [];
    let ratio = 0;
    Fit.needOf(area).forEach((k, i) => {
      const v = ids.map(id => Fit.st(id, k));
      const cover = 0.65 * Math.max(...v) + 0.35 * v.reduce((s, x) => s + x, 0) / v.length;
      const q = Math.min(1.2, cover / N);
      if (q < 0.85) lack.push(k);
      ratio += W[i] * q;
    });
    let p = ratio >= 1 ? Math.min(1.1, 1 + (ratio - 1) * 0.5) : Math.max(0.4, 0.4 + 0.6 * ratio);
    for (const k of lack) notes.push({ t: `${FIT_STAT[k]}不足`, bad: true });
    const s = ids.reduce((a, id) => a + Fit.staF(id), 0) / ids.length;
    if (s < 0.99) { p *= s; notes.push({ t: '有人體力不足', bad: true }); }
    let pb = 0;
    for (const id of ids) {
      const pl = Fit.place(id, 'area:' + area); if (!pl) continue;
      pb += FIT_K.delve[pl.kind];
      notes.push({ t: `${State.name(id)}${pl.kind === 'dis' ? '不擅長' : '擅長'}`, bad: pl.kind === 'dis' });
    }
    p *= 1 + U.clamp(pb, FIT_K.delve.min, FIT_K.delve.max);
    return { pct: Math.round(U.clamp(p, 0.3, 1.5) * 100) / 100, notes, lack };
  },
  cls(p) { return p < 0.95 ? 'red' : p > 1.05 ? 'g' : ''; },
  estHTML(y) {
    return `<div class="fit-est"><span>本次收穫量預估：<b class="${Fit.cls(y.pct)}">${Math.round(y.pct * 100)}%</b></span>${y.notes.map(n => `<i class="fit-tag ${n.bad ? 'bad' : 'good'}">${U.esc(n.t)}</i>`).join('')}</div>`;
  },
  // 夥伴卡上的地點標記（列表、內容一覽用）
  placeText(id) {
    return (PLACE_FIT[id] || []).map(([key, kind, why]) => {
      const [t, k] = key.split(':'), nm = t === 'loc' ? ((LOCATIONS.find(l => l.id === k) || {}).name || k) : ((DUNGEONS[k] || {}).name || k);
      return `${kind === 'dis' ? '不擅長' : '擅長'}${t === 'area' ? '（冒險隊）' : '（採集）'}：${nm}`;
    });
  },
};

// —— 採集：出發時記下預估，回來照這個倍率結算 ——
(function () {
  const se0 = Layers.below('State.sendExpedition', 'v37team', State);
  Layers.add('State.sendExpedition', 'v37team', function (who, locId) {
    const y = Fit.gather(who, locId);
    const ok = se0.apply(this, arguments);
    if (ok) { const e = G.expeditions[G.expeditions.length - 1]; if (e && e.who === who) e.yield = y.pct; }
    return ok;
  }, State);
  // 數量：借 gather 加成乘上去；機率：直接調那一趟的掉落表
  const bv0 = Layers.below('Skills.bizVal', 'v37team', Skills);
  Layers.add('Skills.bizVal', 'v37team', function (id, key) {
    const v = bv0.apply(this, arguments);
    return Fit.gctx && key === 'gather' && id === Fit.gctx.who ? (1 + v) * Fit.gctx.f - 1 : v;
  }, Skills);
  const re0 = Layers.below('State.resolveExpedition', 'v37team', State);
  Layers.add('State.resolveExpedition', 'v37team', function (e) {
    const loc = LOCATIONS.find(l => l.id === (e && e.loc));
    const f = e && e.yield != null ? e.yield : (loc && e ? Fit.gather(e.who, e.loc).pct : 1);
    if (!loc || Math.abs(f - 1) < 0.01) return re0.apply(this, arguments);
    const keep = loc.loot, pm = f, cm = Math.pow(f, 0.7);   // 機率、數量都調一些，合起來約等於預估
    loc.loot = keep.map(l => [l[0], l[1], l[2], Math.min(1, l[3] * pm)]);
    Fit.gctx = { who: e.who, f: cm };
    try { return re0.apply(this, arguments); } finally { loc.loot = keep; Fit.gctx = null; }
  }, State);
})();

// —— 冒險隊：出發時記下預估，結算時乘在搜刮倍率上 ——
(function () {
  if (typeof Delve === 'undefined') return;
  const sd0 = Layers.below('Delve.send', 'v37team', Delve);
  Layers.add('Delve.send', 'v37team', function (area, fi, ids) {
    const ok = sd0.apply(this, arguments);
    if (ok) { const t = Delve.list().find(x => x.day === G.day && x.area === area && x.fi === fi && x.ids.length && x.ids.every(id => ids.includes(id))); if (t) t.yield = Fit.delve(area, fi, t.ids).pct; }
    return ok;
  }, Delve);
  const rs0 = Layers.below('Delve.resolve', 'v37team', Delve);
  Layers.add('Delve.resolve', 'v37team', function (t) {
    Fit.dctx = t && t.yield != null ? t.yield : (t ? Fit.delve(t.area, t.fi, t.ids).pct : 1);
    try { return rs0.apply(this, arguments); } finally { Fit.dctx = null; }
  }, Delve);
  const sc0 = Layers.below('Delve.scavenge', 'v37team', Delve);
  Layers.add('Delve.scavenge', 'v37team', function (f, mul, farmK, got) { return sc0.call(this, f, mul * (Fit.dctx || 1), farmK, got); }, Delve);
  // 隊伍列：成敗後面加收穫預估
  const tb0 = Layers.below('Delve.tabHTML', 'v37team', Delve);
  Layers.add('Delve.tabHTML', 'v37team', function () {
    let h = tb0.apply(this, arguments); if (!h) return h;
    for (const t of Delve.today()) {
      const p = t.yield != null ? t.yield : Fit.delve(t.area, t.fi, t.ids).pct;
      h = h.replace('・今天不顧店，打烊時回來</div>', `・收穫預估 <b class="${Fit.cls(p)}">${Math.round(p * 100)}%</b>・今天不顧店，打烊時回來<!--fit--></div>`);
    }
    return h.replace(/<!--fit-->/g, '');
  }, Delve);
  // 編隊視窗：這裡看哪兩項能力、每人的數值、收穫預估
  const md0 = Layers.below('Delve.modal', 'v37team', Delve);
  Layers.add('Delve.modal', 'v37team', function () {
    const out = md0.apply(this, arguments);
    const D = Delve.draft;
    if (!D || typeof document === 'undefined') return out;
    const f = DUNGEONS[D.area] && DUNGEONS[D.area].floors[D.fi]; if (!f) return out;
    const need = Fit.needOf(D.area), N = Fit.need(f.lv);
    const odds = document.querySelector('#modal .dv-odds');
    if (odds) {
      const y = D.ids.length >= 2 ? Fit.delve(D.area, D.fi, D.ids) : null;
      // v183：「這裡要看什麼」排在挑人的上面（原本在最底下，挑完了才看到）；收穫預估跟著已選人數
      const row = document.querySelector('#modal .rest166') || odds, need183 = `<div class="fit-need">這裡要看：${need.map(k => `<b>${FIT_STAT[k]}</b>`).join('、')}</div>`;
      row.insertAdjacentHTML('beforebegin', need183);
      if (y) odds.insertAdjacentHTML('beforeend', Fit.estHTML(y));
    }
    document.querySelectorAll('#modal .dv-card[data-id]').forEach(el => {
      const id = el.dataset.id, box = el.querySelector('div'); if (!box || !G.companions[id]) return;
      const pl = Fit.place(id, 'area:' + D.area);
      box.insertAdjacentHTML('beforeend', `<div class="sub fit-st">${need.map(k => { const v = Fit.st(id, k); return `<span class="${v < N * 0.85 ? 'red' : v >= N ? 'g' : ''}">${FIT_STAT[k]} ${v}</span>`; }).join('・')}${pl ? `<i class="fit-tag ${pl.kind === 'dis' ? 'bad' : 'good'}">${pl.kind === 'dis' ? '不擅長' : '擅長'}</i>` : ''}</div>`);
    });
    return out;
  }, Delve);
})();

// ============================================================
//  夜探組合
// ============================================================
// [組合名稱, 合成用的兩個字, 效果]
const COMBO_SOLO = {
  lian:     ['藥膳廚娘', '操刀', { heal: 0.09 }],
  qing:     ['青嵐劍修', '御劍', { atk: 0.06 }],
  mo:       ['十年寒窗', '揮毫', { exp: 0.06 }],
  miao:     ['山野精靈', '回春', { loot: 0.07 }],
  shan:     ['老鏢頭',   '走鏢', { move: 0.09 }],
  jiu:      ['狐仙引路', '狐火', { vs: { spirit: 0.06 } }],
  tie:      ['鑄劍世家', '鑄劍', { vs: { stone: 0.06 } }],
  xuan:     ['捉妖道士', '伏魔', { vs: { undead: 0.06 } }],
  jinling:  ['天才廚娘', '掌勺', { crit: 0.03 }],
  shenyan:  ['縣衙捕快', '緝兇', { boss: 0.04 }],
  ruyan:    ['走南闖北', '說書', { loot: 0.06 }],
  aishan:   ['駝隊刀客', '駝鈴', { atk: 0.05 }],
  yan:      ['白髮劍仙', '萬劍', { skill: 0.06 }],
  xiefu:    ['偃甲之軀', '偃甲', { taken: 0.04 }],
  lubu:     ['飛將',     '無雙', { atk: 0.07 }],
  yaoguang: ['北斗謫仙', '摘星', { skill: 0.05 }],
  baizhi:   ['遊方女醫', '懸壺', { heal: 0.09 }],
  moyu:     ['山中獵戶', '穿雲', { vs: { beast: 0.06 } }],
  aniu:     ['碼頭挑夫', '扛鼎', { taken: 0.03 }],
  sunpo:    ['四十年見識', '煮茶', { exp: 0.05 }],
  haire:    ['引路明燈', '點燈', { move: 0.09 }],
  mohui:    ['鏡中客',   '照影', { taken: 0.04 }],
  tiangu:   ['糖水老闆娘', '熬糖', { heal: 0.07 }],
  hailao:   ['破浪船老大', '破浪', { atk: 0.06 }],
  zhongwan: ['天闕更夫', '鳴鐘', { exp: 0.05 }],
  guqu:     ['九霄樂師', '撥弦', { skill: 0.05 }],
  hongxiao: ['江湖舞娘', '舞袖', { crit: 0.03 }],
  xiaoqi:   ['眼明手快', '飛刀', { loot: 0.07 }],
  qiushui:  ['看水識路', '撒網', { move: 0.07 }],
  laohuai:  ['老樹盤根', '栽桃', { taken: 0.03 }],
  huiming:  ['超度亡魂', '拈花', { vs: { undead: 0.05 } }],
  xueshou:  ['魔教御廚', '潑墨', { atk: 0.06 }],
  shiguang: ['拾回時光', '拾光', { exp: 0.06 }],
};
// 特別的兩人組合（順序不拘）
const COMBO_PAIR = {
  'qing+xuan':       ['御劍伏魔', { vs: { spirit: 0.15, undead: 0.15 } }],
  'qing+yan':        ['劍道傳承', { atk: 0.12, skill: 0.12 }],
  'qing+shan':       ['仗劍走鏢', { atk: 0.12, move: 0.2 }],
  'shan+moyu':       ['鏢路獵影', { move: 0.2, vs: { beast: 0.12 } }],
  'shan+aniu':       ['力拔山河', { taken: 0.1 }],
  'lian+jinling':    ['御廚雙刀', { crit: 0.08, heal: 0.15 }],
  'jinling+aishan':  ['炭火快刀', { atk: 0.1, crit: 0.06 }],
  'lian+baizhi':     ['藥食同源', { heal: 0.25 }],
  'jiu+sunpo':       ['月下茶話', { heal: 0.15, exp: 0.1 }],
  'sunpo+baizhi':    ['薑茶銀針', { heal: 0.25 }],
  'miao+baizhi':     ['百草同心', { heal: 0.18, loot: 0.12 }],
  'miao+laohuai':    ['春風桃李', { loot: 0.15, heal: 0.15 }],
  'ruyan+xiaoqi':    ['江湖賣藝', { loot: 0.2 }],
  'hongxiao+xiaoqi': ['火樹銀花', { crit: 0.08, atk: 0.06 }],
  'guqu+hongxiao':   ['霓裳羽衣', { skill: 0.1, crit: 0.06 }],
  'aishan+hongxiao': ['大漠紅衣', { atk: 0.12, crit: 0.06 }],
  'moyu+qiushui':    ['山水相依', { vs: { beast: 0.12 }, move: 0.15, taken: 0.05 }],
  'yan+yaoguang':    ['劍落星河', { skill: 0.12, boss: 0.06 }],
  'yan+lubu':        ['劍戟爭鋒', { atk: 0.1, skill: 0.1 }],
  'lubu+hailao':     ['萬夫莫敵', { atk: 0.15 }],
  'mo+shenyan':      ['秉筆斷案', { boss: 0.08, exp: 0.1 }],
  'mo+yaoguang':     ['星夜讀書', { exp: 0.15 }],
  'shenyan+ruyan':   ['追根究柢', { loot: 0.12, boss: 0.08 }],
  'xuan+shenyan':    ['古墓懸案', { vs: { undead: 0.15 }, boss: 0.06 }],
  'xuan+huiming':    ['佛道同心', { vs: { undead: 0.2, spirit: 0.1 } }],
  'xueshou+huiming': ['正邪同灶', { atk: 0.08, taken: 0.08 }],
  'tie+xuan':        ['鎮脈雙璧', { vs: { stone: 0.12, undead: 0.12 } }],
  'tie+miao':        ['金木相生', { vs: { stone: 0.12 }, loot: 0.12 }],
  'tie+xiefu':       ['偃甲神兵', { vs: { stone: 0.2 } }],
  'hailao+haire':    ['海上明燈', { move: 0.2, taken: 0.06 }],
  'hailao+qiushui':  ['江海同舟', { loot: 0.12, vs: { fire: 0.15 } }],
  'haire+mohui':     ['前塵如鏡', { taken: 0.1, exp: 0.1 }],
  'haire+zhongwan':  ['長明晨鐘', { exp: 0.12, move: 0.15 }],
  'haire+shiguang':  ['沙漏之外', { exp: 0.12, taken: 0.08 }],
};
const COMBO_MIX = 1.2;   // 沒特別寫的兩人組合：兩人的效果合起來再乘這個

const Combo = {
  kind: null, heal: false,
  key(a, b) { const o = Object.keys(COMPANIONS); return o.indexOf(a) <= o.indexOf(b) ? `${a}+${b}` : `${b}+${a}`; },
  pair(a, b) { return COMBO_PAIR[`${a}+${b}`] || COMBO_PAIR[`${b}+${a}`] || null; },
  merge(list, k = 1) {
    const o = {};
    for (const fx of list) for (const x in fx) {
      if (x === 'vs') { o.vs = o.vs || {}; for (const t in fx.vs) o.vs[t] = (o.vs[t] || 0) + fx.vs[t]; }
      else o[x] = (o[x] || 0) + fx[x];
    }
    const r = (v) => Math.round(v * k * 100) / 100;
    for (const x in o) if (x === 'vs') { for (const t in o.vs) o.vs[t] = r(o.vs[t]); } else o[x] = r(o[x]);
    return o;
  },
  // 帶的夥伴 → { name, fx, ids, special }
  of(mates) {
    const ids = (mates || []).filter(id => id !== 'player' && COMBO_SOLO[id]);
    if (!ids.length) return null;
    if (ids.length === 1) { const s = COMBO_SOLO[ids[0]]; return { name: s[0], fx: Combo.merge([s[2]]), ids }; }
    const [a, b] = Combo.key(ids[0], ids[1]).split('+');
    const sp = Combo.pair(a, b);
    if (sp) return { name: sp[0], fx: Combo.merge([sp[1]]), ids: [a, b], special: true };
    return { name: COMBO_SOLO[a][1] + COMBO_SOLO[b][1], fx: Combo.merge([COMBO_SOLO[a][2], COMBO_SOLO[b][2]], COMBO_MIX), ids: [a, b] };
  },
  text(fx) {
    const p = (v) => Math.round(v * 100) + '%', out = [];
    if (fx.atk) out.push(`普攻 +${p(fx.atk)}`);
    if (fx.skill) out.push(`招式 +${p(fx.skill)}`);
    for (const t in (fx.vs || {})) out.push(`對${(typeof TAG_NAME !== 'undefined' && TAG_NAME[t]) || t} +${p(fx.vs[t])}`);
    if (fx.boss) out.push(`對頭目 +${p(fx.boss)}`);
    if (fx.crit) out.push(`會心率 +${p(fx.crit)}`);
    if (fx.taken) out.push(`受到的傷害 -${p(fx.taken)}`);
    if (fx.heal) out.push(`療傷招式 +${p(fx.heal)}`);
    if (fx.exp) out.push(`經驗 +${p(fx.exp)}`);
    if (fx.loot) out.push(`搜刮收穫 +${p(fx.loot)}`);
    if (fx.move) out.push(`趕路體力 -${p(fx.move)}`);
    return out.join('・');
  },
  line(c) { return c ? `<div class="cmb-line"><b>組合「${U.esc(c.name)}」</b><span>${Combo.text(c.fx)}</span></div>` : ''; },
  fx(r) { r = r || (typeof Explore !== 'undefined' && Explore.run); return r && !r.arena && r.combo ? r.combo.fx : null; },
  // 打一個目標的倍率：普攻／招式、對哪一類、對頭目
  mul(tags, boss) {
    const fx = Combo.fx(); if (!fx) return 1;
    let m = 1;
    if (Combo.kind === 'attack' && fx.atk) m += fx.atk;
    if (Combo.kind === 'skill' && fx.skill) m += fx.skill;
    if (fx.vs && tags) { let v = 0; for (const t of tags) if (fx.vs[t]) v = Math.max(v, fx.vs[t]); m += v; }
    if (boss && fx.boss) m += fx.boss;
    return m;
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const bg0 = Layers.below('Explore.begin', 'v37team', E);
  Layers.add('Explore.begin', 'v37team', function (areaId, mates) {
    let ms = Array.isArray(mates) ? mates : mates && mates !== 'player' ? [mates] : [];
    ms = [...new Set(ms)].filter(id => id !== 'player' && G.companions[id]).slice(0, E.maxMates());
    const ok = bg0.apply(this, arguments);
    const r = E.run;
    if (ok && r && !r.arena) {
      r.combo = Combo.of(ms);
      if (r.combo) {
        const i = r.log.findIndex(l => /^夜深了/.test(l.text || ''));
        r.log.splice(i >= 0 ? i + 1 : r.log.length, 0, { text: `組合「${r.combo.name}」：${Combo.text(r.combo.fx)}`, cls: 'good' });
        // v154：沒有出發對話時，上面的 begin 已經先畫好第一層，那時還沒有組合；補畫一次，組合那一格和這行記錄一開始就在，不會等第一個動作才冒出來
        if (!E.headless && r.fi >= 0 && typeof document !== 'undefined' && document.querySelector('#panel .ex-panel')) E.render();
      }
    }
    return ok;
  }, E);
  const md0 = Layers.below('Explore.memberDo', 'v37team', E);
  Layers.add('Explore.memberDo', 'v37team', function (id, plan) {
    const k0 = Combo.kind, h0 = Combo.heal;
    Combo.kind = plan ? plan.kind : null;
    Combo.heal = !!(plan && plan.kind === 'skill' && plan.skill && plan.skill.type === 'heal');
    try { return md0.apply(this, arguments); } finally { Combo.kind = k0; Combo.heal = h0; }
  }, E);
  const he0 = Layers.below('Explore.hitEnemy', 'v37team', E);
  Layers.add('Explore.hitEnemy', 'v37team', function (raw, crit, id, o) {
    const b = E.run && E.run.battle;
    return he0.call(this, raw * Combo.mul(b ? (ENEMIES[b.id] || {}).tags : null, b && b.boss), crit, id, o);
  }, E);
  const ha0 = Layers.below('Explore.hitAdd', 'v37team', E);
  Layers.add('Explore.hitAdd', 'v37team', function (a, raw, crit, id, o) { return ha0.call(this, a, raw * Combo.mul(a && a.tags, false), crit, id, o); }, E);
  const mi0 = Layers.below('Explore.mitigate', 'v37team', E);
  Layers.add('Explore.mitigate', 'v37team', function () { const out = mi0.apply(this, arguments), fx = Combo.fx(); return fx && fx.taken ? out * (1 - fx.taken) : out; }, E);
  const f0 = Layers.below('Explore.fx', 'v37team', E);
  Layers.add('Explore.fx', 'v37team', function (key, r = E.run) { const v = f0.call(this, key, r), fx = Combo.fx(r); return key === 'crit' && fx && fx.crit ? (v || 0) + fx.crit : v; }, E);
  const hl0 = Layers.below('Explore.heal', 'v37team', E);
  Layers.add('Explore.heal', 'v37team', function (n) { const fx = Combo.fx(); if (Combo.heal && fx && fx.heal) n = Math.round(n * (1 + fx.heal)); return hl0.call(this, n); }, E);
  const gx0 = Layers.below('Explore.giveExp', 'v37team', E);
  Layers.add('Explore.giveExp', 'v37team', function (n, ids) { const fx = Combo.fx(); if (fx && fx.exp && n > 0) n = n * (1 + fx.exp); return gx0.call(this, n, ids); }, E);
  const sv0 = Layers.below('Explore.scavenge', 'v37team', E);
  Layers.add('Explore.scavenge', 'v37team', function (f, mul) { const fx = Combo.fx(); return sv0.call(this, f, fx && fx.loot ? (mul || 1) * (1 + fx.loot) : mul); }, E);
  const mc0 = Layers.below('Explore.moveCost', 'v37team', E);
  Layers.add('Explore.moveCost', 'v37team', function (f, r = E.run) { const v = mc0.apply(this, arguments), fx = Combo.fx(r); return fx && fx.move ? Math.round(v * (1 - fx.move)) : v; }, E);
  const pp0 = Layers.below('Explore.partyHTML', 'v37team', E);
  // v162（作者 2026-12-20）：隊伍卡排成兩欄一樣大（css/extra.css 的 v162）；隊伍是單數人時，組合放進空出來的那一格（cell162），雙數人時接在下面一整行
  Layers.add('Explore.partyHTML', 'v37team', function (r) {
    const h = pp0.apply(this, arguments);
    if (!(r && !r.arena && r.combo)) return h;
    const L = Combo.line(r.combo), odd = ((r.party && r.party.length) || 0) % 2 === 1;
    return h + (odd ? L.replace('class="cmb-line"', 'class="cmb-line cell162"') : L);
  }, E);
})();

// —— 畫面：採集派人、夜探挑人 ——
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  UI.chooseExplorer = function (locId) {
    const l = LOCATIONS.find(x => x.id === locId);
    const all = State.joined().filter(id => id !== 'player' && State.available(id));   // v157：少掌櫃要顧店，不派去採集
    const ids = Rest166.ids(all, [], () => UI.chooseExplorer(locId));   // v166：「只看休息的」
    const est = {}; for (const id of ids) est[id] = Fit.gather(id, locId);
    ids.sort((a, b) => est[b].pct - est[a].pct);
    const rows = ids.map(id => {
      const c = G.companions[id], pw = Fit.power(id);
      return `<button class="chef-card" data-act="sendExp" data-who="${id}" data-loc="${locId}"><img class="pt" src="${portraitURL(LOOKS[id], 4)}"><div><b>${U.esc(State.name(id))}</b><div class="sub ${pw < l.req ? 'red' : 'g'}">能力 ${pw}${pw < l.req ? '（有風險）' : ''}</div><div class="sub">體力 ${Math.round(c.stamina)}・目前 ${Ops.jobTag(id)}</div>${Fit.estHTML(est[id])}</div></button>`;
    }).join('');
    UI.modal(`<h2>派誰去${l.name}？</h2><p class="hint">${l.desc}（需要 ${l.days} 天）</p>${Rest166.chip(all)}<div class="chef-list">${rows || (Rest166.on ? '沒有在休息的夥計' : '沒有可派遣的夥計')}</div>`, [], { wide: true });
  };
  if (typeof Explore === 'undefined') return;
  const om0 = Layers.below('Explore.openMates', 'v37team', Explore);
  Layers.add('Explore.openMates', 'v37team', function (areaId) {
    const out = om0.apply(this, arguments);
    if (typeof document === 'undefined') return out;
    const sel = (Explore.sel && Explore.sel.ids) || [];
    const team = document.querySelector('#modal .p33-team');
    if (team) team.insertAdjacentHTML('beforeend', Combo.line(Combo.of(sel)) || '<div class="cmb-line none">帶夥伴同行會有組合效果</div>');   // 放進隊伍列裡（隊伍列會黏在上面）
    document.querySelectorAll('#modal .p33-card[data-who]').forEach(el => {
      const s = COMBO_SOLO[el.dataset.who], box = el.querySelector('.p33-info');
      if (s && box) box.insertAdjacentHTML('beforeend', `<span class="cmb-tag">◇ ${U.esc(s[0])}・${Combo.text(Combo.merge([s[2]]))}</span>`);
    });
    return out;
  }, Explore);
});

;
// ===== [v38bal.js] 個別頭目加強、幾個祕境樓層等級上調（殭屍王 Lv60，v103 從 64 改成 60） =====
// ============================================================
//  v38 平衡：部分妖物與頭目調強
//  ・熔岩石魔：夜探組合、魄、配藥加進來之後，一周目大約第 20 天就打得贏；調回第 30 天左右
//  ・殭屍王：八月才打得到，那時隊伍早就遠超過牠的等級；天狼星獸太多組隊伍都能輕鬆打贏
//  ・狐仙古林（五月才開）、孤峰劍冢與摘星台的前兩層（名聲夠了才開）：開的時候怪都太弱
//  模擬器可以用 globalThis.__BAL 蓋掉（{ mul, lv, floorUp }）
// ============================================================
const BAL38 = {
  // 頭目／妖物：體力、攻擊倍率
  mul: { lavagolem: { hp: 1.25, atk: 1.1 }, blackfox: { hp: 1.1, atk: 1.05 } },
  // 頭目等級
  lv: { zombieking: 60, skywolf: 72 },   // v103：殭屍王 64 → 60（使用者決定）
  // 祕境樓層的等級往上調（數字＝每一層加幾級；陣列＝逐層）
  floorUp: { fox: 8, sword: [8, 8, 0], star: [8, 8, 0] },
};
(function () {
  const B = (typeof globalThis !== 'undefined' && globalThis.__BAL) ? Object.assign({}, BAL38, globalThis.__BAL) : BAL38;
  for (const id in B.mul) {
    const e = ENEMIES[id], m = B.mul[id]; if (!e) continue;
    if (m.hp) e.hp = +((e.hp || 1) * m.hp).toFixed(3);
    if (m.atk) e.atk = +((e.atk || 1) * m.atk).toFixed(3);
  }
  for (const id in B.lv) if (ENEMIES[id]) ENEMIES[id].L = B.lv[id];
  for (const a in B.floorUp) {
    const d = DUNGEONS[a]; if (!d) continue;
    d.floors.forEach((f, i) => {
      const k = Array.isArray(B.floorUp[a]) ? (B.floorUp[a][i] || 0) : B.floorUp[a];
      if (!k || f._lv38) return;
      f._lv38 = f.lv; f.lv += k;
      f.enemies = (f.enemies || []).map(e => Array.isArray(e) ? [e[0], e[1] + k].concat(e.slice(2)) : (ENEMIES[e] ? [e, ENEMIES[e].L + k] : e));
    });
  }
})();
