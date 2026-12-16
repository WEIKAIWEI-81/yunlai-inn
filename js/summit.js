// 用途：三周目升級瓶頸、新食材和新菜
// ============================================================
//  v22：三周目的新高度
//  ・等級上限：一、二周目 99；三周目起 110（state.js 的 State.maxLv）。99 以後每一級要的經驗多好幾倍（突破瓶頸）
//  ・深層與雲海天闕的小怪跟著變強，三周目的頭目也稍微調高等級（隊伍能練到 110 了）
//  ・三周目的新奇材四種、新菜八道：六道研發、一道打倒雷閣舊主（敵人 id bellsoul）、一道顧曲入住時教你
//  （載入順序：… → stage → achieve → summit → bgm → ui → main）
// ============================================================

const C3_EXP_K = 3;                 // 99 以後：升一級要的經驗 ×3
const C3_FOE_L = { deep: 10, yunque: 10, boss: 6 };   // 三周目妖物的等級加成（深層小怪、雲海天闕小怪、三周目頭目）

// ---------- 等級：99 以後突破瓶頸 ----------
(function () {
  const ln0 = Layers.below('State.lvNeed', 'summit', State);
  Layers.add('State.lvNeed', 'summit', function (lv) { const n = ln0.call(State, lv); return lv >= MAX_LV ? Math.round(n * C3_EXP_K) : n; }, State);
})();

// ---------- 妖物：深層小怪、雲海天闕、三周目頭目 ----------
(function () {
  if (typeof DEEP !== 'undefined') for (const a in DEEP) {
    const f = DEEP[a];
    if (f && f.enemies && !f._v22) { f.enemies = f.enemies.map(e => Array.isArray(e) ? [e[0], e[1] + C3_FOE_L.deep] : e); f._v22 = true; }
  }
  if (typeof YUNQUE !== 'undefined' && YUNQUE && !YUNQUE._v22) {
    for (const f of YUNQUE.floors) if (f.enemies) f.enemies = f.enemies.map(e => Array.isArray(e) ? [e[0], e[1] + C3_FOE_L.yunque] : e);
    YUNQUE._v22 = true;
  }
  for (const id in ENEMIES) {   // 三周目頭目：直接打（不指定等級），改基本等級；雲海天闕的小怪等級寫在樓層上
    const d = ENEMIES[id];
    if (!d.c3 || d._v22L) continue;
    if (d.boss) d.L += C3_FOE_L.boss; else d.L += C3_FOE_L.yunque;
    d._v22L = true;
  }
})();

// ---------- 三周目的奇材（人間買不到，只在深層與雲海天闕找得到） ----------
Object.assign(INGREDIENTS, {
  dixinsalt:  { name: '地心火鹽', price: 240, rare: true, xian: true, c3: true },
  starroot:   { name: '天河星藕', price: 250, rare: true, xian: true, c3: true },
  cloudear:   { name: '九霄雲耳', price: 230, rare: true, xian: true, c3: true },
  thunderegg: { name: '雷羽鳳卵', price: 270, rare: true, xian: true, c3: true },
});
Object.assign(ICON_DEFS, {
  dixinsalt:  { rows: ICON_DEFS.sugar.rows, pal: { o: '#6a1a08', w: '#ffd8a0', b: '#ff6a30' } },
  starroot:   { rows: ICON_DEFS.lotusroot.rows, pal: { o: '#3a3a7a', y: '#e8ecff', k: '#8a90e0' } },
  cloudear:   { rows: ICON_DEFS.mushroom.rows, pal: { o: '#5a6a8a', b: '#e8f0ff', w: '#ffffff' } },
  thunderegg: { rows: ICON_DEFS.egg.rows, pal: { o: '#4a3a8a', w: '#fff0a0', l: '#a0b0ff' } },
});
const C3_ING_SRC = {
  dixinsalt: '後山礦坑・地心熔爐、虎牢古關・萬骨古陣；燼心地龍',   // v101：「深層」改叫原本的頭目地盤，這裡改寫祕境名
  starroot: '摘星台・天河斷岸、流霞仙島・九霄瑤闕；隕星天狗',
  cloudear: '狐仙古林・千狐雪境；雲海天闕・雲階千級；天闕守衛',
  thunderegg: '雲海天闕・九霄雷閣、望更樓；雷翼鵬',
};
(function () {
  const add = (floor, list) => { if (floor && floor.loot && !floor._v22i) { floor.loot.unshift(...list); floor._v22i = true; } };
  const it = (id, p) => ({ k: 'item', id, p, n: [1, 1] });
  if (typeof DEEP !== 'undefined') {
    add(DEEP.quarry, [it('dixinsalt', 0.35)]);
    add(DEEP.hulao, [it('dixinsalt', 0.2)]);
    add(DEEP.star, [it('starroot', 0.35)]);
    add(DEEP.xia, [it('starroot', 0.2)]);
    add(DEEP.fox, [it('cloudear', 0.25)]);
  }
  if (typeof YUNQUE !== 'undefined' && YUNQUE) {
    const F = id => YUNQUE.floors.find(f => f.id === id);
    add(F('yq1'), [it('cloudear', 0.3)]);
    add(F('yq2'), [it('thunderegg', 0.3)]);
    add(F('yq3'), [it('thunderegg', 0.2), it('cloudear', 0.15)]);
  }
  if (ENEMIES.skyguard && !ENEMIES.skyguard.drop) ENEMIES.skyguard.drop = ['cloudear', 0.12];
  if (ENEMIES.thunderroc) ENEMIES.thunderroc.drop = ['thunderegg', 0.12];   // 霞鳥金蛋改在九霄雷閣的寶箱裡找
  // 頭目多給一點
  const bonus = (id, ing, n) => {
    const B = ENEMIES[id]; if (!B || !B.reward || B._v22r) return;
    const r0 = B.reward;
    B.reward = function (x) {
      const out = r0.apply(this, arguments);
      if (x && x.item) x.item(ing, n); else if (typeof G !== 'undefined' && G) G.stock[ing] = (G.stock[ing] || 0) + n;
      if (Array.isArray(out)) { const i = out.findIndex(l => typeof l === 'string' && /^（名聲/.test(l)); if (i >= 0) out[i] = out[i].replace(/(・底層頭目|）$)/, `、${INGREDIENTS[ing].name} ×${n}$1`); }
      return out;
    };
    B._v22r = true;
    if (typeof BOSS_LOOT !== 'undefined' && BOSS_LOOT[id]) { const l0 = BOSS_LOOT[id]; BOSS_LOOT[id] = () => { const a = l0(); a.splice(Math.min(1, a.length), 0, `${INGREDIENTS[ing].name} ×${n}`); return a; }; }
  };
  bonus('emberwyrm', 'dixinsalt', 2);
  bonus('meteorhound', 'starroot', 2);
})();

// ---------- 三周目的八道新菜 ----------
const C3_RECIPES = [
  // 研發（要用三周目的奇材）
  R('emberlamb',      '火鹽烤羊排',   '仙膳', '燒烤', { dixinsalt: 1, lamb: 1 }, 380, 30, ['香', '辣'], 5, '#c8502a'),
  R('starrootcake',   '星藕桂花糕',   '仙膳', '甜品', { starroot: 1, osmanthus: 1, glutinous: 1 }, 360, 25, ['甜', '香'], 4, '#f0e8ff'),
  R('cloudearsoup',   '雲耳豆腐羹',   '仙膳', '湯羹', { cloudear: 1, spring: 1, tofu: 1 }, 340, 20, ['清', '鮮'], 4, '#f4f8ff'),
  R('thundercustard', '鳳卵雷蒸蛋',   '仙膳', '蒸燉', { thunderegg: 1, shrimp: 1 }, 380, 30, ['鮮', '香'], 5, '#ffe070'),
  R('starearstir',    '星藕炒雲耳',   '仙膳', '炒菜', { starroot: 1, cloudear: 1 }, 400, 20, ['清', '鮮', '補'], 5, '#e0e8f8'),
  R('thunderrice',    '火鹽鳳卵飯',   '仙膳', '飯麵', { dixinsalt: 1, thunderegg: 1, rice: 1 }, 420, 30, ['香', '鮮', '補'], 5, '#ffc860'),
  // 頭目、夥伴
  R('wushifeast',     '九霄雷宴',       '仙膳', '蒸燉', { dixinsalt: 1, starroot: 1, cloudear: 1, thunderegg: 1 }, 1000, 90, ['鮮', '香', '補', '醇'], 5, '#ffe8b0'),
  R('nichangsoup',    '霓裳羽衣羹',   '仙膳', '湯羹', { cloudear: 1, starroot: 1, moondew: 1, xiapeach: 1 }, 820, 60, ['甜', '清', '補'], 5, '#ffd0f0'),
];
C3_RECIPES.forEach(r => { if (!RECIPE[r.id]) { RECIPES.push(r); RECIPE[r.id] = r; } });
SRC_KIND.summit = { icon: '☁️', name: '奇材研發（三周目）' };
if (!SRC_ORDER.includes('summit')) SRC_ORDER.push('summit');
RECIPE_SRC_LIST.summit = ['emberlamb', 'starrootcake', 'cloudearsoup', 'thundercustard', 'starearstir', 'thunderrice'];
Object.assign(STORY_SRC, {
  wushifeast: '三周目・雲海天闕：打倒望更樓的雷閣舊主',
  nichangsoup: '三周目：九霄樂師顧曲加入時，照著他在天上彈過的曲子教你做',
});
Object.assign(RECIPE_DIFF, { starrootcake: 4, cloudearsoup: 4, emberlamb: 4, thundercustard: 5, starearstir: 5, thunderrice: 5, wushifeast: 5, nichangsoup: 5 });
(function () {
  const t0 = Layers.below('Cookbook.text', 'summit', Cookbook);
  Layers.add('Cookbook.text', 'summit', function (rid) {
    const c3 = Object.keys((RECIPE[rid] || {}).ing || {}).filter(k => C3_ING_SRC[k]);
    const tail = c3.length ? `｜奇材：${c3.map(k => `${INGREDIENTS[k].name}（${C3_ING_SRC[k]}）`).join('、')}` : '';
    if (Cookbook.k(rid) === 'summit') return '研發：要用三周目底層、雲海天闕的奇材' + tail;
    const t = t0.call(Cookbook, rid);
    return (C3_RECIPES.some(r => r.id === rid) && !/三周目/.test(t) ? `${t}（三周目）` : t) + tail;
  }, Cookbook);
})();
Cookbook.build();

// 打倒雷閣舊主（bellsoul）：學會「九霄雷宴」
(function () {
  const B = ENEMIES.bellsoul;
  if (!B || !B.reward) return;
  const r0 = B.reward;
  B.reward = function () {
    const out = r0.apply(this, arguments);
    if (typeof G !== 'undefined' && G && !G.recipes.wushifeast) {
      State.learn('wushifeast');
      if (Array.isArray(out)) out.splice(Math.max(0, out.length - 1), 0, '雷閣角落的櫃子裡留著一張泛黃的菜單，是仙人搬走時忘了帶走的，上面寫著四樣只有雲上才找得到的東西。學會了「九霄雷宴」！');
    }
    return out;
  };
  if (typeof BOSS_LOOT !== 'undefined' && BOSS_LOOT.bellsoul) { const l0 = BOSS_LOOT.bellsoul; BOSS_LOOT.bellsoul = () => { const a = l0(); a.splice(Math.max(0, a.length - 1), 0, '菜譜「九霄雷宴」'); return a; }; }
})();
// 顧曲加入：學會「霓裳羽衣羹」
(function () {
  const t0 = Layers.below('Legends.talk', 'summit', Legends);
  Layers.add('Legends.talk', 'summit', function (id) {
    const had = !!(G.companions || {})[id];
    const out = t0.call(Legends, id);
    if (id === 'guqu' && !had && G.companions.guqu && !G.recipes.nichangsoup) {
      State.learn('nichangsoup');
      if (Array.isArray(out)) out.push(['guqu', '天上有一首曲子叫「霓裳羽衣」。我聽了三百年，一直覺得它應該是甜的。'], ['narr', '顧曲照著曲子的段落，一段一段教你下料。學會了「霓裳羽衣羹」！']);
    }
    return out;
  }, Legends);
})();
// 收集冊維持二周目的範圍：三周目的新菜移到萬象之卷
(function () {
  const ci0 = Layers.below('Collect.items', 'summit', Collect);
  Layers.add('Collect.items', 'summit', function () {
    const out = ci0.call(this);
    const rc = out.find(i => i.key === 'recipe');
    if (rc) { rc.total -= C3_RECIPES.length; rc.have -= C3_RECIPES.filter(r => G.recipes[r.id]).length; }
    return out;
  }, Collect);
})();
