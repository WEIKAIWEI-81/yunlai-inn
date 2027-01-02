// 營業第 5 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v100feast、v101cash、v104guest

;
// ===== [v100feast.js] 6 星踢館菜（`FEAST100.ids`：流霞仙宴、歸墟潮宴、輪迴宴、九霄雷宴）：品級 6、難易度 6，不能放進菜… =====
// 用途：6 星踢館菜（`FEAST100.ids`：流霞仙宴、歸墟潮宴、輪迴宴、九霄雷宴）：品級 6、難易度 6，不能放進菜單（包 `UI.toggleMenu`、`Menu42.cell`／`detail`／`show`）、不能當隨身菜（`Dish39.canCook`），挑戰者不端（`Duel.oppDishes` 暫時拿掉），熟練從 60 起算、每端上一次踢館 +10（`Duel.settle`）
// ============================================================
//  v100feast：四道「宴」升成 6 星，專門用來踢館
//  ・流霞仙宴、歸墟潮宴、輪迴宴、九霄雷宴：品級 6 星、難易度 6（掌勺廚藝要 90 才做得好）
//  ・不放進每天的菜單，也不能當隨身菜；菜單頁的格子標「踢館」，詳細卡寫「踢館專用」
//  ・營業時做不到，熟練度從 60 起算（學會時補到 60），每端上一次踢館再 +10，最多 100
//  ・挑戰者不會端這四道菜
//  ・舊存檔：菜單裡已經有的會拿掉；已經學會的熟練度補到 60
// ============================================================
const FEAST100 = {
  ids: ['xiafeast', 'tidefeast', 'samsarafeast', 'wushifeast'],
  tier: 6, diff: 6,
  m0: 60,      // 學會時的熟練度
  gain: 10,    // 每端上一次踢館
};

const Feast100 = {
  is(id) { return FEAST100.ids.includes(id) || !!(typeof RECIPE !== 'undefined' && RECIPE[id] && RECIPE[id].duel100); },
  // 菜單裡拿掉、熟練度補到 60
  fix(g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    if (!g) return;
    if (Array.isArray(g.menu)) g.menu = g.menu.filter(id => !Feast100.is(id));
    if (g.recipes) for (const id of FEAST100.ids) { const r = g.recipes[id]; if (r) r.mastery = Math.max(Number.isFinite(r.mastery) ? r.mastery : 0, FEAST100.m0); }
  },
};
if (typeof window !== 'undefined') window.Feast100 = Feast100;

// —— 菜的資料 ——
(function () {
  if (typeof RECIPE === 'undefined') return;
  for (const id of FEAST100.ids) {
    const r = RECIPE[id]; if (!r) continue;
    r.tier = FEAST100.tier; r.diff = FEAST100.diff; r.duel100 = true;
    if (typeof RECIPE_DIFF !== 'undefined') RECIPE_DIFF[id] = FEAST100.diff;
  }
})();

// —— 學會、讀檔、睡覺到隔天 ——
(function () {
  if (typeof State === 'undefined') return;
  if (State.learn) {
    const l0 = Layers.below('State.learn', 'v100feast', State);
    Layers.add('State.learn', 'v100feast', function (id) {
      const out = l0.apply(this, arguments);
      try { if (Feast100.is(id)) Feast100.fix(); } catch (e) { Dbg.err(e); }
      return out;
    }, State);
  }
  if (State.load) {
    const ld0 = Layers.below('State.load', 'v100feast', State);
    Layers.add('State.load', 'v100feast', function () {
      const out = ld0.apply(this, arguments);
      try { if (out) Feast100.fix(out); } catch (e) { Dbg.err(e); }
      return out;
    }, State);
  }
  if (State.advanceDay) {
    const a0 = Layers.below('State.advanceDay', 'v100feast', State);
    Layers.add('State.advanceDay', 'v100feast', function () { const out = a0.apply(this, arguments); try { Feast100.fix(); } catch (e) { Dbg.err(e); } return out; }, State);
  }
})();

// —— 菜單：不能加進去 ——
(function () {
  if (typeof UI === 'undefined') return;
  if (UI.toggleMenu) {
    const t0 = Layers.below('UI.toggleMenu', 'v100feast', UI);
    Layers.add('UI.toggleMenu', 'v100feast', function (id) {
      if (Feast100.is(id) && !(G.menu || []).includes(id)) { if (UI.toast) UI.toast('這道是踢館用的大菜，不放進每天的菜單', 'bad'); return; }
      return t0.apply(this, arguments);
    }, UI);
  }
})();
// 菜單頁的格子和詳細卡（v42menu 的 Menu42 在 load 之後才裝上去）
(function () {
  if (typeof window === 'undefined') return;
  Boot.onLoad(() => {
    if (typeof Menu42 === 'undefined') return;
    const c0 = Layers.below('Menu42.cell', 'v100feast', Menu42);
    Layers.add('Menu42.cell', 'v100feast', function (id) {
      const h = c0.apply(this, arguments);
      if (!Feast100.is(id) || typeof h !== 'string') return h;
      return h.replace('class="mg42c ', 'class="mg42c duel100 ')
        .replace(/<button class="mg-tg"[^>]*>[^<]*<\/button>/, '<span class="mg-tg mg-duel100" title="踢館專用">踢館</span>')
        .replace(/<span class="mg-price">[\s\S]*?<\/span>/, '<span class="mg-price mg-duel100p">踢館專用</span>');
    }, Menu42);
    const d0 = Layers.below('Menu42.detail', 'v100feast', Menu42);
    Layers.add('Menu42.detail', 'v100feast', function (id) {
      const h = d0.apply(this, arguments);
      if (!Feast100.is(id) || typeof h !== 'string') return h;
      return h.replace(/<div class="md42-price">[\s\S]*?<\/div>/, '<div class="md42-price md42-duel100"><b>踢館專用</b><small>不放進每天的菜單</small></div>');
    }, Menu42);
    const s0 = Layers.below('Menu42.show', 'v100feast', Menu42);
    Layers.add('Menu42.show', 'v100feast', function (id) {
      if (!Feast100.is(id) || !RECIPE[id] || !G.recipes[id]) return s0.apply(this, arguments);
      UI.modal(Menu42.detail(id, false), [{ text: '關閉' }], { cls: 'mg42-modal' });
    }, Menu42);
  });
})();

// —— 隨身菜：不能帶 ——
(function () {
  if (typeof Dish39 === 'undefined' || !Dish39.canCook) return;
  const k0 = Layers.below('Dish39.canCook', 'v100feast', Dish39);
  Layers.add('Dish39.canCook', 'v100feast', function (rid) { return Feast100.is(rid) ? false : k0.apply(this, arguments); }, Dish39);
})();

// —— 踢館：挑戰者不端這四道；我方端上去一次，熟練 +10 ——
(function () {
  if (typeof Duel === 'undefined') return;
  if (Duel.oppDishes) {
    const o0 = Layers.below('Duel.oppDishes', 'v100feast', Duel);
    Layers.add('Duel.oppDishes', 'v100feast', function () {
      const all = RECIPES.slice();
      try {
        for (let i = RECIPES.length - 1; i >= 0; i--) if (Feast100.is(RECIPES[i].id)) RECIPES.splice(i, 1);
        return o0.apply(this, arguments);
      } finally { RECIPES.length = 0; Array.prototype.push.apply(RECIPES, all); }
    }, Duel);
  }
  if (Duel.settle) {
    const st0 = Layers.below('Duel.settle', 'v100feast', Duel);
    Layers.add('Duel.settle', 'v100feast', function () {
      const out = st0.apply(this, arguments);
      try {
        const used = new Set((this.slots || []).map(s => s && s.rid).filter(id => id && Feast100.is(id)));
        for (const id of used) { const r = G.recipes[id]; if (r) r.mastery = Math.min(100, (Number.isFinite(r.mastery) ? r.mastery : 0) + FEAST100.gain); }
      } catch (e) { Dbg.err(e); }
      return out;
    }, Duel);
  }
})();

;
// ===== [v101cash.js] 魄商店「換銀兩」：1 魄換 50 文，不限次數（`PoShop.cash`、`UI.onAct('po101Cash… =====
// 用途：魄商店「換銀兩」：1 魄換 50 文，不限次數（`PoShop.cash`、`UI.onAct('po101Cash')`；搭配 v39bal 的銀兩改回帶一半）
// ============================================================
//  v101：魄商店多一區「換銀兩」，1 魄換 50 文，不限次數（2026-12-14）
//  ・使用者決定多周目銀兩改回只帶一半（v39bal.js 的 BAL39.moneyCarry），魄用不完的時候可以換成錢
//  ・按鈕：換 1、10、100 個魄，或全部換掉；魄不夠的按鈕變灰
//  ・PoShop.cash(n) 做兌換，回傳提示文字；按鈕用 UI.onAct('po101Cash')
// ============================================================
const CASH101 = { rate: 50, steps: [1, 10, 100] };

(function () {
  if (typeof PoShop === 'undefined' || !PoShop.html || PoShop.html._c101) return;
  // 換 n 個魄（'all' = 全部）
  PoShop.cash = function (n) {
    const have = Math.floor(Soul.n());
    const k = n === 'all' ? have : Math.floor(+n);
    if (!(k > 0)) return '沒有魄可以換';
    if (have < k) return `魄不夠（要 ${k}）`;
    const got = k * CASH101.rate;
    G.po -= k;
    G.money = (G.money || 0) + got;
    return `用 ${k.toLocaleString()} 個魄換到 ${got.toLocaleString()} 文`;
  };
  const h0 = Layers.below('PoShop.html', 'v101cash', PoShop);
  Layers.add('PoShop.html', 'v101cash', function () {
    const h = h0.apply(this, arguments);
    if (typeof h !== 'string') return h;
    const have = Math.floor(Soul.n()), R = CASH101.rate;
    const btn = (n, label) => {
      const k = n === 'all' ? have : n;
      return `<button class="btn small po-good po101" data-act="po101Cash" data-n="${n}" ${have < k || !(k > 0) ? 'disabled' : ''}>${label}<small>+${(k * R).toLocaleString()} 文</small></button>`;
    };
    const sec = `<div class="po-sec po101-sec"><h3>💰 換銀兩 <small>1 魄換 ${U.n(R)} 文</small></h3><div class="po-goods">${CASH101.steps.map(n => btn(n, `${n} 魄`)).join('')}${btn('all', '全部')}</div></div>`;
    const at = h.indexOf('<div class="po-sec"><h3>💪');
    return at >= 0 ? h.slice(0, at) + sec + h.slice(at) : h + sec;
  }, PoShop);
  PoShop.html._c101 = true;
})();

if (typeof window !== 'undefined') Boot.onLoad(function () {
  if (typeof UI === 'undefined' || !UI.onAct || typeof PoShop === 'undefined' || !PoShop.cash) return;
  UI.onAct('po101Cash', function (a, ds) {
    if (!G) return;
    const go = () => {
      const msg = PoShop.cash(ds.n === 'all' ? 'all' : +ds.n);
      if (msg) UI.toast(msg, /不夠|沒有/.test(msg) ? '' : 'good');
      PoShop.open();
      if (UI.renderTop) UI.renderTop();
    };
    const have = Math.floor(Soul.n());
    if (ds.n !== 'all' || !(have > 0)) return go();
    // v203：「全部」一按，練技能要用的魄就一個都不剩，先問一次（不換就回到魄商店）
    UI.modal(`<p>要把 ${have.toLocaleString()} 個魄全部換成 ${(have * CASH101.rate).toLocaleString()} 文嗎？<br>換了就換不回來，練技能也要用到魄。</p>`, [{ text: '取消', fn: () => PoShop.open() }, { text: '全部換掉', cls: 'primary', fn: go }], { noClose: true });
  }, 'v101cash.js');
});

;
// ===== [v104guest.js] 客人類型、台詞、反應和事件：新增鏢師、老人家、賣藝人、軍爺、郎中、山客六類（`GUEST_TYPES104`，各三種… =====
// 用途：客人類型、台詞、反應和事件：新增鏢師、老人家、賣藝人、軍爺、郎中、山客六類（`GUEST_TYPES104`，各三種樣子帶男女和稱呼），每一類加進門、閒聊、等菜、吃完的話和住客開場白；外觀是女性就不說「老夫」這類話（`Guest104.fit`）；客棧等級越高，預算高的類型越常來（`Guest104.richW`，`RICH.k` 0.12，一級店不變）；小店端出四星以上好菜時客人稱讚或納悶、頭上飄「美味！」這類大字，大店只賣小菜時被吐槽（`React104`，大字在 `#yum104` 圖層，樣式 css/v104.css）；照住客類型挑的住客事件十五件（`LODGE104` → `V52Ev.extra`）、交談事件六件（推進 `LODGER_EVENTS`）、照店裡客人挑的營業事件十五件（`BIZ104` → `BUSINESS_EVENTS`）
// ============================================================
//  v104：客人的種類、會說的話、對菜色和店面的反應、依住客類型出現的事件
//  ・新的客人類型 6 種（GUEST_TYPES）：鏢師、老人家、賣藝人、軍爺、郎中、山客（化成人形下山的小妖）
//    各有自己的口味、預算、家鄉菜系，和三種樣子（looks；g 男女、t 住店時的稱呼、n 名單和紀錄上的身分）
//  ・住客的稱呼、住客台詞、房裡在做的事（LODGER_TITLE、LODGER_LINES、ACT64）補上新類型，原本的類型各多兩句
//  ・店裡的對話泡泡（GUEST_LINES_BY_TYPE）每一類都多了進門、閒聊、等菜、吃完的話
//  ・Guest104.fit：照客人外觀的男女拿掉不合的話（女客人不說「俺婆娘」，男客人不說「小女子」）
//  ・Guest104.richW：客棧等級越高，預算高的客人（商賈、千金、官老爺）越常來，預算低的（村童、樵夫）越少來
//  ・React104：客棧三級以下端出四星以上的菜，客人頭上飄出「美味」之類的大字，說「這麼小的店怎麼有這種菜」；
//    四級以上的店，菜單上最好的菜也只有兩星，客人點菜、吃完會吐槽；打烊結算的評語也跟著換
//  ・住客事件 15 件（V52Ev.extra，晚上或早上跳出來，要住著對得上的客人）
//  ・住客交談事件 6 件（LODGER_EVENTS，新類型各一件）
//  ・營業中事件 15 件（BUSINESS_EVENTS，店裡坐著那種客人才會出現）
//  （載入順序：index.html 最後面；sim.js、state.js、v52events.js 會呼叫這裡的 Guest104、React104、V52Ev.extra）
// ============================================================

// ---------- 1. 新的客人類型 ----------
const GUEST_TYPES104 = {
  escort:  { name: '鏢師',   budget: [30, 72], likes: ['香', '醇'], patience: 55, lodge: 0.45, weight: 1.1, minRep: 60,  maxParty: 3, homes: { '鼎嶽': 2, '沙海': 2, '烈陽': 1, '家常': 1 },
             look: { hair: ['#2b2230', '#4a3020'], style: [['topknot', 'headband']], cloth: ['#5a3a2a', '#3a3a4a'], acc: '#b8a070' } },
  elder:   { name: '老人家', budget: [18, 42], likes: ['清', '補'], patience: 90, lodge: 0.15, weight: 1.1, minRep: 0,   maxParty: 2, homes: { '家常': 4, '雲澤': 1, '煙水': 1 },
             look: { hair: ['#c8c4bc', '#e0dcd4'], style: [['bun', 'beard']], cloth: ['#6a5a4a', '#4a5a6a'], acc: '#8a7a5a' } },
  artist:  { name: '賣藝人', budget: [16, 38], likes: ['辣', '甜'], patience: 60, lodge: 0.3,  weight: 0.9, minRep: 0,   homes: { '家常': 2, '赤霞': 2, '烈陽': 1, '南溟': 1 },
             look: { hair: ['#2b2230', '#3b2a22'], style: [['short', 'headband']], cloth: ['#c84a3a', '#3a6a5a'], acc: '#f0c040' } },
  soldier: { name: '軍爺',   budget: [22, 55], likes: ['香', '辣'], patience: 50, lodge: 0.25, weight: 1,   minRep: 80,  homes: { '鼎嶽': 2, '沙海': 2, '蒼嶺': 1, '家常': 1 },
             look: { hair: ['#2b2230'], style: [['cap']], cloth: ['#8a2a2a', '#3a4a6a'], acc: '#2a2a2a' } },
  doctor:  { name: '郎中',   budget: [26, 62], likes: ['補', '清'], patience: 70, lodge: 0.35, weight: 0.9, minRep: 120, homes: { '蒼嶺': 2, '雲澤': 2, '南溟': 1, '家常': 1 },
             look: { hair: ['#2b2230', '#6a6058'], style: [['scholarcap', 'goatee']], cloth: ['#5a7a6a', '#7a6a4a'], acc: '#3a3a3a' } },
  yao:     { name: '山客',   budget: [20, 60], likes: ['鮮', '甜'], patience: 65, lodge: 0.3,  weight: 0.6, minRep: 250, homes: { '蒼嶺': 2, '雲澤': 1, '家常': 1 },
             look: { hair: ['#2b2230', '#8a6a4a'], style: [['hat', 'veil']], cloth: ['#6a7a6a', '#7a6a5a'], acc: '#8a7a5a' } },
};
const GUEST_LOOK104 = {
  escort: [
    { w: 2, g: 'm', hair: ['#2b2230', '#4a3020'], style: [['topknot', 'beard'], ['topknot', 'headband']], skin: ['#d39a72', '#e3b08a'], cloth: ['#5a3a2a', '#3a3a4a', '#6a2a2a'], acc: '#b8a070', fig: { outfit: 'armor', bangs: 'spiky', eye: 'sharp', trait: 'saber' } },          // 鏢頭
    { w: 1.2, g: 'f', hair: ['#2b2230'], style: [['ponytail', 'headband'], ['bun']], cloth: ['#3a4a5a', '#6a2a2a'], acc: '#c83a3a', fig: { outfit: 'wuxia', bangs: 'sideR', eye: 'sharp', trait: 'backsword' } },                                                   // 女鏢師
    { w: 1.2, g: 'm', n: '鏢局學徒', hair: ['#2b2230', '#4a3a28'], style: [['bandana'], ['short', 'headband']], skin: ['#d39a72', '#e3b08a'], cloth: ['#6a5a3a', '#5a5a4a'], acc: '#c8a868', fig: { outfit: 'short', bangs: 'spiky', trait: 'bundle' } },                         // 趟子手
  ],
  elder: [
    { w: 2, g: 'm', hair: ['#c8c4bc', '#e0dcd4'], style: [['topknot', 'beard'], ['bun', 'beard']], cloth: ['#6a5a4a', '#4a5a6a'], acc: '#8a7a5a', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'cane' } },                                           // 老爺爺
    { w: 2, g: 'f', t: '{s}婆婆', hair: ['#c8c4bc', '#e0dcd4'], style: [['kerchief'], ['kerchief', 'bun']], cloth: ['#5a6a7a', '#6a6a5a'], acc: '#c8a868', fig: { outfit: 'elder', bangs: 'soft', eye: 'smile', trait: 'cane' } },                               // 老奶奶
    { w: 1, g: 'm', n: '老漁翁', hair: ['#c8c4bc'], style: [['hat', 'beard']], cloth: ['#5a6a5a', '#6a5a4a'], acc: '#a08050', fig: { outfit: 'elder', bangs: 'part', eye: 'gentle', trait: 'pipe' } },                                                                         // 老漁翁
  ],
  artist: [
    { w: 2, g: 'm', hair: ['#2b2230', '#3b2a22'], style: [['short', 'headband'], ['bandana']], skin: ['#d39a72', '#e3b08a'], cloth: ['#c84a3a', '#3a6a5a'], acc: '#f0c040', fig: { outfit: 'short', bangs: 'spiky', eye: 'bright', trait: 'towel' } },             // 耍把式的
    { w: 2, g: 'f', n: '唱曲的', t: '{s}姑娘', hair: ['#2b2230'], style: [['bun', 'flower'], ['twintails']], cloth: ['#e07090', '#7a5ab0', '#e0a060'], acc: '#f0d060', fig: { outfit: 'dancer', bangs: 'soft', eye: 'bright', trait: 'fan' } },                                // 唱曲的姑娘
    { w: 1, g: 'm', t: '{s}老師傅', hair: ['#c8c4bc', '#9a9490'], style: [['hat', 'beard'], ['topknot', 'goatee']], cloth: ['#5a4a6a', '#6a5a4a'], acc: '#c8a868', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'gourd' } },                       // 老藝人
  ],
  soldier: [
    { w: 2, g: 'm', hair: ['#2b2230'], style: [['cap'], ['hat']], cloth: ['#8a2a2a', '#3a4a6a'], acc: '#2a2a2a', fig: { outfit: 'constable', bangs: 'spiky', eye: 'sharp', trait: 'saber' } },                                                                   // 巡城兵
    { w: 1.5, g: 'm', n: '老兵', hair: ['#6a6058', '#9a9490'], style: [['topknot', 'beard'], ['topknot', 'brows', 'beard']], skin: ['#d39a72', '#c88a5a'], cloth: ['#5a5a4a', '#6a4a3a'], acc: '#8a2a2a', fig: { outfit: 'armor', bangs: 'spiky', eye: 'sharp', trait: 'gourd' } },   // 老兵
    { w: 0.8, g: 'f', n: '校尉', t: '{s}校尉', hair: ['#2b2230'], style: [['ponytail', 'headband']], cloth: ['#8a2a2a', '#3a4a6a'], acc: '#c83a3a', fig: { outfit: 'armor', bangs: 'sideL', eye: 'sharp', trait: 'backsword' } },                                            // 女校尉
  ],
  doctor: [
    { w: 2, g: 'm', hair: ['#2b2230', '#6a6058'], style: [['scholarcap', 'goatee'], ['topknot', 'goatee']], cloth: ['#5a7a6a', '#7a6a4a'], acc: '#3a3a3a', fig: { outfit: 'herb', bangs: 'part', eye: 'gentle', trait: 'medbox' } },                           // 郎中
    { w: 1.5, g: 'f', n: '大夫', hair: ['#2b2230'], style: [['long', 'bun', 'pin'], ['bun']], cloth: ['#e0e8d8', '#a8c8b8'], acc: '#4a8a6a', fig: { outfit: 'herb', bangs: 'soft', eye: 'gentle', trait: 'herbs' } },                                                       // 女大夫
    { w: 1, g: 'm', n: '採藥人', t: '{s}藥師', hair: ['#2b2230', '#4a3a28'], style: [['hat'], ['kerchief']], cloth: ['#6a7a4a', '#5a6a5a'], acc: '#c8a868', fig: { outfit: 'short', bangs: 'neat', trait: 'basket' } },                                                       // 採藥人
  ],
  yao: [
    { w: 2, g: 'm', hair: ['#2b2230', '#8a6a4a'], style: [['hat', 'veil']], cloth: ['#6a7a6a', '#7a6a5a'], acc: '#8a7a5a', fig: { outfit: 'wuxia', bangs: 'swept', eye: 'mystic', eyeCol: '#a07020', trait: 'foxtail' } },                                      // 斗笠客（尾巴藏不住）
    { w: 1.5, g: 'm', t: '小{s}', hair: ['#5a3a28', '#2b2230'], style: [['twinbuns'], ['topknot']], cloth: ['#7a9a6a', '#a08a5a'], acc: '#6a8a4a', fig: { outfit: 'kid', bangs: 'fringe', eye: 'bright', trait: 'leaf' } },                                     // 小孩
    { w: 1.5, g: 'f', t: '{s}姑娘', hair: ['#f0f0f0', '#c8a070', '#2b2230'], style: [['hood']], cloth: ['#8aa07a', '#c8b8d8'], acc: '#5a7a4a', fig: { outfit: 'nature', bangs: 'soft', eye: 'mystic', eyeCol: '#5a8a4a', trait: 'leaf' } },                     // 兜帽姑娘
  ],
};
if (typeof GUEST_TYPES !== 'undefined') for (const k in GUEST_TYPES104) GUEST_TYPES[k] = Object.assign({}, GUEST_TYPES104[k], { looks: GUEST_LOOK104[k] });

// ---------- 2. 住客的稱呼、台詞、房裡在做的事 ----------
if (typeof LODGER_TITLE !== 'undefined') Object.assign(LODGER_TITLE, {
  escort: s => `${s}鏢師`, elder: s => `${s}老伯`, artist: s => `${s}師傅`, soldier: s => `${s}軍爺`, doctor: s => `${s}大夫`, yao: s => `${s}姓客人`,
});
if (typeof LODGER_LINES !== 'undefined') {
  Object.assign(LODGER_LINES, {
    escort: ['這趟鏢走了半個月，今晚總算有床可以睡了。', '掌櫃的，鏢車停在後院，晚上麻煩夥計幫我多看兩眼。', '走鏢的人怕下雨，更怕半路上肚子餓。你們這裡有屋頂又有飯，真是太好了。', '平常趕路，鏢號要喊一整天。今晚不用喊，總算可以讓嗓子休息了。'],
    elder: ['人老了，睡得淺。你們這裡晚上很安靜，我睡得著。', '孩子們都在外地，等他們回來不知道要等到什麼時候，我乾脆自己去看他們。', '粥熬得軟，菜也切得細，我這個老人家吃得慣。謝謝你們這麼費心。', '這條路我年輕的時候走過。那時候鎮上天一黑就什麼都看不見，哪有這麼多燈。'],
    artist: ['我們跑江湖賣藝的，今天睡這個鎮，明天要睡哪裡還不知道呢。', '今天在鎮口翻了二十個跟斗，賞錢剛好夠住一晚。', '掌櫃的，你們店裡要是想熱鬧熱鬧，叫我一聲就行。', '我靠嗓子吃飯，辣的只敢吃一點點。……再吃一口，就一口。'],
    soldier: ['換防路過，明天一早就要歸營。', '營裡的飯，一年到頭都是那幾樣。你們這裡的菜，我回去可以想好幾個月。', '別看我穿著軍服，剛才聞到灶房的味道，我還是很想家。', '掌櫃的，鎮外那條官道最近不太平，進貨的時候找人結伴走。'],
    doctor: ['我到處替人看病，哪裡有人咳嗽，我就往哪裡去。', '你們煮菜，薑和蒜都放得很足。客人都不生病，我要去哪裡賺錢？', '掌櫃的氣色不錯，就是眼睛下面有點青，是不是睡太少了？晚上早點休息。', '藥箱放在床頭就好，我自己拿，不要碰。裡面的東西比我的命還值錢。'],
    yao: ['這裡的床，比我家的乾草堆軟多了。', '人間的燈好亮啊。我是說……這盞燈好亮。', '山上的果子吃膩了，下來換換口味。……我家住山上嘛。對，住山上。', '掌櫃的，你們這裡半夜會有狗叫嗎？……沒有就好，沒有就好。'],
  });
  const more = {
    scholar: ['這裡離京城還有七天的路。七天夠我再背三篇文章。', '考過三次了，這是第四次。第四次總該輪到我了吧？'],
    wanderer: ['我在江湖上走了十年，在哪裡吃過好飯、在哪裡睡過好覺，全都記得。', '我把刀放在枕頭邊，你別多心，只是習慣了。'],
    taoist: ['貧道下山是來歷練的。結果一路走來，只弄清楚了哪一家的包子好吃。', '這間房朝東，天一亮就有太陽照進來，貧道打坐正好。'],
    merchant: ['我打了一整天的算盤，手指頭還在抖。今天晚上誰都不准跟我提帳。', '這一路上住過的客棧，我都記在帳本上。你們這間，我畫了一個圈，下次還要來。'],
    lady: ['我們家的廚子做菜很講究，可是吃起來沒有你們的香。', '我本來帶了丫鬟出門的。她暈船，吐得站不起來，只好留在渡口休息了。', '我第一次自己鋪床，鋪了三次，被角還是歪的。', '剛才夥計問我要不要加辣，我說好。……我以後不會再說好了。', '你們大堂好熱鬧。在家裡吃飯，連筷子碰到碗都會被說。'],
    official: ['出了衙門，就不要一直叫我大人了，叫一聲客官就好。', '本官最怕吃飯吃到一半，有人跑來遞狀子。'],
    critic: ['我給館子打分數，從來沒有給過滿分。今天嘛……先不說。', '菜好不好，要看第二口。你們有幾道菜，第二口比第一口還好吃。'],
    immortal: ['小友，你們客棧的屋樑上住著一窩燕子，已經三年沒有搬家了。', '原來人間的被子曬過太陽，是這個味道啊，真好聞。'],
    traveler: ['我這個包袱，一半是路上要用的，一半是要帶回家的，越走越重。', '明天要過山。掌櫃的，山路好走嗎？'],
  };
  for (const k in more) if (LODGER_LINES[k]) LODGER_LINES[k].push(...more[k]);
}
if (typeof ACT64 !== 'undefined') Object.assign(ACT64, {   // v135：動作名稱見 v64room.js 的 ACTS64
  escort: ['blade', 'wine', 'mend', 'boxing', 'pipe'], elder: ['tea', 'soak', 'nap', 'pipe', 'chess', 'seeds'], artist: ['juggle', 'mirror', 'soak', 'tea', 'flute', 'paint', 'fan'],
  soldier: ['blade', 'wine', 'mend', 'boxing', 'armor'], doctor: ['herbs', 'read', 'tea', 'mortar'], yao: ['snack', 'meditate', 'tea', 'compass', 'hum'],   // v161：每一類多一兩樣
});

// ---------- 3. 店裡的對話泡泡：每一類多幾句 ----------
const GUEST_LINES104 = {
  farmer: { arrive: ['砍完柴了，來碗飯！', '俺今天賣了兩擔柴，吃頓好的。'], chatter: ['今年的柴價又跌了。', '俺家那頭牛，這兩天不太肯吃草。'], foodWait: ['俺餓得能吞下一頭牛了。'], star5: ['好吃！下回帶俺婆娘來吃！', '這頓吃得比過年還好！'], star4: ['吃飽了！還能再砍一擔柴。'], star2: ['這還不如俺自己煮的。'] },
  kid: { arrive: ['娘給了我五文錢！'], chatter: ['我長大要當大俠！'], foodWait: ['還沒好嗎？還沒好嗎？'], star5: ['我明天還要來！'], star4: ['好吃～'], star2: ['我不要吃這個！'] },
  scholar: { arrive: ['小二，來壺清茶，再上兩樣小菜。'], chatter: ['聽說這次的考題，跟水利有關。', '吃完這頓回去再背一篇。'], foodWait: ['菜還沒來？那我再背一段。'], star5: ['這一道值得寫進文章裡。'], star4: ['清清爽爽的，很合我的胃口。'], star2: ['吃了這道菜，我一句好詩都寫不出來。'] },
  wanderer: { arrive: ['小二，大碗的！'], chatter: ['前面那座山頭，最近有山賊出沒。', '吃飽了才有力氣趕路。'], foodWait: ['再不上菜，我這把刀都要生鏽了。'], star5: ['痛快！這頓吃得痛快！'], star4: ['這個味道夠重，我喜歡。'], star2: ['這也太淡了，跟喝水一樣。'] },
  taoist: { arrive: ['給貧道來碗素麵，再來一壺茶。', '貧道今天帶了錢，不化緣。'], chatter: ['這間店風水不錯。', '吃飯也是修行。'], foodWait: ['修行講究耐心。……可是貧道餓了。'], star5: ['好！比山上的齋飯好吃一百倍。'], star4: ['口味清淡，貧道吃得慣。'], star2: ['這菜火氣太重，貧道今晚得多打坐。'] },
  merchant: { arrive: ['小二，給我靠窗的位子。'], chatter: ['那批貨要是能早三天到就好了。', '這頓飯記在商號的帳上。'], foodWait: ['晚一刻就少賺一筆，菜快一點！'], star5: ['好！這頓飯值兩倍的價錢。'], star4: ['這錢花得值。'], star2: ['這個價錢吃到這種味道，虧大了。'] },
  lady: { arrive: ['這家店看起來挺乾淨的。', '我想坐裡面一點的位子。'], chatter: ['這道菜擺得真好看。', '回去要跟家裡的人說這家店。'], foodWait: ['菜怎麼還沒好呀？'], star5: ['就剩最後一口了，捨不得吃。'], star4: ['味道很細緻呢。'], star2: ['唔……有點膩。'] },
  official: { arrive: ['給本官找張安靜的桌子。'], chatter: ['這一帶的百姓過得還可以。', '回衙門以前，先吃頓好的。'], foodWait: ['本官還有公務要辦，快一點。'], star5: ['好！回了京，本官要跟同僚說說這家店。'], star4: ['嗯，不錯，不錯。'], star2: ['這樣的手藝還得多練。'] },
  traveler: { arrive: ['掌櫃的，先來碗熱湯。', '總算到了有飯吃的地方。'], chatter: ['下一站還有多遠啊？'], foodWait: ['一天的路都走了，再等一下……也行吧。'], star5: ['這一路上就這頓最好吃！'], star4: ['熱呼呼的，好吃。'], star2: ['早知道就啃乾糧算了。'] },
  immortal: { arrive: ['人間的香氣，隔著雲就聞到了。'], chatter: ['上次吃人間的飯，是哪個朝代的事啊？'], star5: ['這一口，抵得上我十年修行。'], star4: ['不錯，山上可做不出這種味道。'], star2: ['這一趟白下凡了。'] },
  escort: { arrive: ['小二，快！鏢車在外頭等著。', '來三碗飯、一壺酒！'], chatter: ['這趟鏢送完，就能回家住幾天了。', '前面那段山路，晚上別走。'], queueWait: ['排這麼久，鏢車都要被人牽走了。'], foodWait: ['快一點，鏢車不等人！'], star5: ['好！走鏢跑過那麼多地方，頭一回吃到這麼好的。'], star4: ['吃得好飽，夠我再走一百里路。'], star2: ['這種菜，我們鏢局的伙房都做得比你好。'] },
  elder: { arrive: ['慢慢來，我不急。', '有沒有軟一點的菜？'], chatter: ['我年輕的時候，這條街還沒這麼熱鬧。', '老伴以前最愛吃這一味。'], foodWait: ['不急不急，菜好就好。'], star5: ['好啊，好啊，就是這個老味道。'], star4: ['燉得軟，我這口牙也咬得動。'], star2: ['這太硬了，我咬不動啊。'] },
  artist: { arrive: ['今天的賞錢夠吃一頓好的了！', '小二，便宜又大碗的有哪些？'], chatter: ['等一下再去鎮口翻幾個跟斗。', '這頓吃完，晚上還得練嗓子。'], foodWait: ['再不上菜，我就要在這裡翻跟斗了！'], star5: ['好吃！我給你們唱一段！'], star4: ['吃飽了，翻起跟斗來更有力氣！'], star2: ['吃了這個，晚上還怎麼開嗓？'] },
  soldier: { arrive: ['小二，三碗飯，越快越好。', '換防路過，吃完就走。'], chatter: ['營裡的伙夫要是有這手藝就好了。', '聽說邊關又要調人了。'], foodWait: ['軍令在身，我只有半個時辰。'], star5: ['好！這頓我能吃三碗！'], star4: ['又香又飽，吃得過癮！'], star2: ['這比營裡的大鍋飯還差。'] },
  doctor: { arrive: ['給我一碗清淡的。這幾天看診看得沒胃口。'], chatter: ['這道菜有放薑，可以驅寒，很好。', '鎮上這陣子著涼的人不少。'], foodWait: ['等到現在，我三帖藥都開好了。'], star5: ['這一碗下肚，補藥可以省了。'], star4: ['用料很實在，沒有拿假貨騙人。'], star2: ['太油了。天天這麼吃，遲早要來找我看病。'] },
  yao: { arrive: ['這個……是用銅錢付，對吧？', '好香……咳，我是說菜很香。'], chatter: ['人間的筷子真難用。', '這個叫「包子」，我記住了。'], foodWait: ['可以先聞聞嗎？'], star5: ['好吃！我明天還要下山！'], star4: ['人間的菜是這種味道呀。'], star2: ['還是山上的野果好吃。'] },
};
if (typeof GUEST_LINES_BY_TYPE !== 'undefined') for (const k in GUEST_LINES104) {
  const T = GUEST_LINES_BY_TYPE[k] || (GUEST_LINES_BY_TYPE[k] = {});
  for (const key in GUEST_LINES104[k]) T[key] = (T[key] || []).concat(GUEST_LINES104[k][key]);
}

// ---------- 4. 照外觀的男女挑話 ----------
const Guest104 = {
  BAD: { f: /老夫|婆娘|小生|老漢|娶/, m: /小女子|奴家/ },
  GIRL: ['我替書坊抄書，一本十文。抄久了，整本都背得起來。', '我要去州城找姑姑，她在書院裡管藏書樓。', '家書都是我替街坊寫的。這一趟出門，順路幫三戶人家送信。', '貴店的燈真亮。我家書房那一盞，為了省油，都不敢點得太亮。'],   // v245：女書生
  NOT: { 書僮: /趕考|寒窗|考過|考上/, 丫鬟: /丫鬟/ },   // v235：照身分（look.n）也不合的話
  // v104：客棧等級越高，有錢的客人越常來（sim.js 的 pickType、pickLodgeType 乘上這個）
  // 預算平均 50 文的客人不變；比 50 多的越來越常來，比 50 少的越來越少來。一級店完全不變，每升一級差距拉大一些
  RICH: { mid: 50, k: 0.12, lo: 0.3, hi: 4 },
  richW(T) {
    const R = Guest104.RICH, lv = (typeof G !== 'undefined' && G && G.innLevel) || 1;
    if (!T || !T.budget || lv <= 1) return 1;
    const avg = (T.budget[0] + T.budget[1]) / 2;
    return U.clamp(Math.pow(avg / R.mid, R.k * (lv - 1)), R.lo, R.hi);
  },
  // lines：要挑的句子；alt：全部不合時改用的句子（沒有就用原本的）
  fit(lines, look, alt) {
    const bad = look && Guest104.BAD[look.g], no = look && Guest104.NOT[look.n], re = bad && { test: (t) => bad.test(t) || !!(no && no.test(t)) || !!(look.t && /本官|叫我大人/.test(t)) };   // 師爺、捕頭、官夫人（look.t 有自己的稱呼）不說「本官」
    if (!re || !Array.isArray(lines)) return lines;
    const L = lines.filter((t) => !re.test(t));
    if (L.length) return L;
    const A = Array.isArray(alt) ? alt.filter((t) => !re.test(t)) : [];
    return A.length ? A : lines;
  },
};
// 住客提到店裡某一位夥伴的話，那個人在店裡才說（以前白墨、鐵山還沒來，客人就先稱讚「你們那位帳房」）
const LODGER_WHO198 = [[/帳房/, 'mo'], [/擦桌子的大漢/, 'shan'], [/門口那道符/, 'xuan'], [/那位捕快/, 'shenyan'], [/八條尾巴/, 'jiu'], [/端盤子跑好快/, 'qing']];
if (typeof State !== 'undefined') State.lodgerLines = function (l) {
  let L = (typeof LODGER_LINES !== 'undefined' && (LODGER_LINES[l.type] || LODGER_LINES.traveler)) || null;
  if (L) L = L.filter((t) => LODGER_WHO198.every(([re, id]) => !re.test(t) || !!(G.companions && G.companions[id])));
  if (L && (l.events || []).includes('runaway')) L = L.filter((t) => !/一門親事|偷偷跑出來/.test(t));   // 逃婚的事已經跟掌櫃說開了，就不再從頭講一次
  if (l.type === 'scholar' && l.look && l.look.g === 'f') return Guest104.GIRL;   // v245：這裡的女子不能應考
  return L ? Guest104.fit(L, l.look, LODGER_LINES.traveler) : null;
};

// ---------- 5. 小店好菜、大店小菜的反應 ----------
const React104 = {
  SMALL: 3, BIG: 4, HI: 4, LO: 2,
  POP: ['美味！', '好吃！', '絕品！', '香！', '太好吃了！', '人間美味！'],
  // 三級以下的店，吃到四星以上的菜，吃得很滿意
  SMALL_HI: ['這麼小的店，怎麼做得出這種菜？', '這道菜擺到京城的大酒樓，也不丟臉！', '掌櫃的，你們的廚子是從哪裡請來的？', '店小歸小，手藝是真的好。',
    '這種菜我還以為只有大酒樓吃得到。', '你們的廚子是不是走錯地方了？', '這間店我自己知道就好。', '桌子舊舊的，菜倒是好得很，有意思。',
    '這個價錢吃到這個味道，我是不是賺到了？', '早知道這裡有這種菜，我就不去城裡吃了。'],
  SMALL_HI_REVIEW: [(d) => `「這麼小的店，竟然吃得到${d}這種好菜。」`, () => '「這麼好的廚子待在這種小店，太可惜了。」', (d) => `「店面不起眼，${d}卻是一流的。」`,
    () => '「千萬別出名，出了名就排不到位子了。」', (d) => `「為了${d}，再遠的路我也要再來一趟。」`],
  // 三級以下的店，點了四星以上的菜，做得不好
  SMALL_HI_BAD: ['菜名聽起來很厲害，吃起來也還好。', '這種大菜，小店還是做不來吧。', '這麼貴，早知道點碗麵就好。'],
  SMALL_HI_BAD_REVIEW: [(d) => `「${d}名字取得那麼響亮，味道卻很普通。」`, () => '「小店就做小菜吧，大菜還差得遠。」'],
  // 四級以上的店，菜單上最好的菜也只有兩星
  BIG_LO_ORDER: ['這麼大的店，菜單上都是家常菜？', '這麼氣派，連一道拿手大菜都沒有？', '我還以為大客棧會有什麼山珍海味呢。', '樓蓋得這麼高，菜倒是很樸素。'],
  BIG_LO_GOOD: ['好吃是好吃，就是配不上這麼大的店。', '家常菜是不錯。大菜呢？這麼大的店，總有一兩道吧？'],
  BIG_LO_BAD: ['這就像穿著錦袍喝稀飯嘛。', '這種菜路邊小攤也做得出來啊。', '下次去小館子，一樣的味道還便宜。', '排場這麼大，菜這麼普通，可惜了。'],
  BIG_LO_REVIEW: [() => '「店面很氣派，菜就還好而已。」', (d) => `「這麼大的客棧，主打的竟然是${d}。」`, () => '「排場十足，結果翻開菜單，沒幾道像樣的菜。」', () => '「錢都花在蓋房子上了吧？」'],

  lv() { return (typeof G !== 'undefined' && G && G.innLevel) || 1; },
  tier(rid) { const r = typeof RECIPE !== 'undefined' && RECIPE[rid]; return (r && r.tier) || 1; },
  menuTop() { return ((G && G.menu) || []).reduce((m, id) => Math.max(m, RECIPE[id] ? React104.tier(id) : 0), 0); },
  skip(sim, p) { return !sim || sim.bq || !p || !p.T || p.T.critic || p.T.bq; },
  // 點完菜：大店只有小菜時，偶爾吐槽一句
  ordered(sim, p) {
    if (React104.skip(sim, p) || React104.lv() < React104.BIG) return;
    const top = React104.menuTop();
    if (!top || top > React104.LO || Math.random() >= 0.3) return;
    sim.speak(p.members[0], React104.BIG_LO_ORDER, { pri: 1 });
  },
  // 結帳：sim.stats.reviews 最後一筆就是這桌剛寫的評語
  paid(sim, p, stars, avgQ) {
    if (React104.skip(sim, p)) return;
    const served = p.orders.filter((o) => o.state === 'served');
    if (!served.length) return;
    const lv = React104.lv(), m = p.members[0];
    const rv = sim.stats && sim.stats.reviews ? sim.stats.reviews[sim.stats.reviews.length - 1] : null;
    const name = (list) => RECIPE[U.pick(list).rid].name;
    const hi = served.filter((o) => React104.tier(o.rid) >= React104.HI);
    if (lv <= React104.SMALL && hi.length) {
      if (stars >= 4) {
        // 先飄大字，大字消失了才說話（不然泡泡會被大字蓋住）
        if (Math.random() < 0.75 && React104.pop(sim, m)) {
          if (sim.speechQ) sim.speechQ = sim.speechQ.filter((q) => q.m !== m);
          setTimeout(() => { if (sim.parties && sim.parties.includes(p)) sim.speak(m, React104.SMALL_HI, { pri: 2 }); }, 1700);
        } else sim.speak(m, React104.SMALL_HI, { pri: 2 });
        if (rv && Math.random() < 0.6) rv.text = U.pick(React104.SMALL_HI_REVIEW)(name(hi));
      } else if (stars <= 2 && avgQ < 55 && (p.foodWait || 0) <= 30 && Math.random() < 0.5) {
        sim.speak(m, React104.SMALL_HI_BAD, { pri: 2 });
        if (rv) rv.text = U.pick(React104.SMALL_HI_BAD_REVIEW)(name(hi));
      }
      return;
    }
    if (lv >= React104.BIG && served.every((o) => React104.tier(o.rid) <= React104.LO) && React104.menuTop() <= React104.LO && Math.random() < 0.45) {
      sim.speak(m, stars >= 4 ? React104.BIG_LO_GOOD : React104.BIG_LO_BAD, { pri: 2 });
      if (rv && Math.random() < 0.7) rv.text = U.pick(React104.BIG_LO_REVIEW)(name(served));
    }
  },
  // 客人頭上飄出大字（只在看得到那位客人的畫面上出現）；有飄出來回傳 true
  pop(sim, m) {
    if (typeof document === 'undefined' || !sim.speechOn || !m) return false;
    if (typeof View45 !== 'undefined' && View45.out && View45.out()) return false;
    const f2 = typeof SCENE !== 'undefined' && m.x >= SCENE.F2;
    if (f2 !== !!(typeof UI !== 'undefined' && UI.floor2 && State.has2F())) return false;
    const now = performance.now();
    if (now - (React104._t || 0) < 900) return false;
    React104._t = now;
    const wrap = document.getElementById('stage-wrap'), cv = document.getElementById('scene');
    if (!wrap || !cv) return false;
    let layer = document.getElementById('yum104');
    if (!layer) { layer = document.createElement('div'); layer.id = 'yum104'; wrap.appendChild(layer); }
    const W = cv.offsetWidth, H = cv.offsetHeight;
    if (!W || !H) return false;
    Object.assign(layer.style, { left: cv.offsetLeft + 'px', top: cv.offsetTop + 'px', width: W + 'px', height: H + 'px', fontSize: Math.max(10, Math.min(15, W / 34)) + 'px' });
    const el = document.createElement('div');
    el.className = 'yum';
    el.innerHTML = [...U.pick(React104.POP)].map((c, i) => `<span style="animation-delay:${(i * 0.07).toFixed(2)}s">${c}</span>`).join('');
    el.style.left = Math.max(W * 0.12, Math.min(W * 0.88, (m.x - (f2 ? SCENE.F2 : 0)) / 320 * W)) + 'px';
    el.style.top = Math.max(H * 0.12, (m.y - 34) / 180 * H) + 'px';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 2300);
    return true;
  },
};

// ---------- 6. 住客事件（晚上或早上跳出來；要住著對得上的客人，見 V52Ev.fireLodge） ----------
// make(l)：l 是對得上的那組住客；回傳 { title, text, choices }，choices 的 fn 回傳結果文字
const LODGE104 = (() => {
  const X = (l) => State.lodgerCtx(l);
  const tx = (t, who) => (typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(t, who || 'npc') : t);
  const ev = (title, text, choices) => ({ title, text: tx(text), choices: choices.map((c) => Object.assign({}, c, { text: tx(c.text, 'player'), fn: () => tx(c.fn()) })) });
  const cost = (n) => ({ req: () => G.money >= n, reqText: '銀兩不足' });
  return [
    { key: 'x104_lamp', who: [{ t: ['scholar'] }], make: (l) => { const x = X(l), n = l.name; return ev('添燈油',
      `夜深了，${n}的房裡還亮著燈。沒多久，${n}拿著燈下樓：「掌櫃的，燈油快燒完了，能不能再添一點？我這篇文章就差結尾了。」`, [
        Object.assign({ text: '添滿一盞燈油（-5 文）', fn: () => { x.money(-5); x.sat(12); x.later(U.randInt(5, 9), { rep: 6, text: `${n}寄來一封信，說那篇文章被老師誇獎了。信的最後畫了一間小客棧，樓上有一扇窗塗成黃色，就是那天晚上借住的房間。（名聲 +6）` }); return `${n}捧著燈上樓，走兩步就回頭說一聲謝謝。那盞燈一直亮到四更。`; } }, cost(5)),
        { text: '勸對方早點睡', fn: () => { x.sat(4); return `${n}揉揉眼睛：「也對，睡飽了腦子才清楚。」沒多久，樓上的燈就熄了。`; } },
      ]); } },
    { key: 'x104_wound', who: [{ t: ['wanderer'] }], make: (l) => { const x = X(l), n = l.name; return ev('樓梯上的血',
      `半夜，你看見樓梯口有幾滴血，一路滴到${n}的房門口。門沒有關好，${n}正咬著布條的一頭，自己替手臂包紮。`, [
        { text: '拿金創藥和熱水上去', fn: () => { x.sat(15); x.later(Math.max(1, l.nights || 1), { money: 80, text: `${n}退房時，在櫃檯多放了 80 文：「那天晚上的藥錢。」` }); return `${n}把布條從嘴裡拿下來，伸手接了過去：「多謝。路上遇到幾個不長眼的，小傷而已，不礙事。」`; } },
        { text: '當作沒看見', fn: () => '你把樓梯上的血擦乾淨，回房睡了。' },
      ]); } },
    { key: 'x104_altar', who: [{ t: ['taoist'] }], make: (l) => { const x = X(l), n = l.name; return ev('後院的香案',
      `${n}在後院擺了一張小香案，點上香，說要替客棧「看一看」。雞舍裡的雞全被吵醒了，咕咕叫個不停。`, [
        { text: '讓道長看完', fn: () => { x.rep(3); x.sat(8); return `${n}捏著手訣繞院子走了三圈，才收了手：「很乾淨。沒有陰氣，也沒有妖氣，只有雞。」說完就把跑出來的雞一隻一隻抱回雞舍。隔天鎮上都在傳，連道長都說這間客棧很乾淨。（名聲 +3）`; } },
        { text: '請道長明天白天再看', fn: () => { x.sat(2); return `${n}看看雞舍：「也好。雞要睡覺，貧道也要睡覺。」`; } },
      ]); } },
    { key: 'x104_ledger', who: [{ t: ['merchant'] }], make: (l) => { const x = X(l), n = l.name; return ev('對不上的帳',
      `${n}抱著帳本來到櫃檯，頭髮抓得亂蓬蓬的：「掌櫃的，這趟貨款我算了三遍，三遍都差十二兩銀子。你也是做生意的，能不能幫我看一下？」`, [
        { text: '一起一筆一筆對', fn: () => { x.money(60); x.sat(15); return `你們一筆一筆從頭開始對，對到快最後了，才發現有一筆貨款記了兩次。${n}拍了一下自己的額頭，硬是塞給你 60 文。`; } },
        { text: '說自己看不懂大買賣的帳', fn: () => `${n}嘆了口氣，抱著帳本回房了。房裡的算盤聲響到半夜。` },
      ]); } },
    { key: 'x104_hairpin', am: true, who: [{ t: ['lady'] }], make: (l) => { const x = X(l), n = l.name; return ev('不見的髮簪',
      `一大早，${n}披著頭髮在走廊上來回地找，連花瓶都倒過來看了：「我的髮簪不見了！那是我娘留給我的！」`, [
        { text: '叫夥計們一起找', fn: () => { x.money(40); x.sat(15); return `大家把客房和後院都翻遍了，最後在井邊的石縫裡找到。${n}緊緊握著髮簪，蹲在井邊哭了一場，後來硬是塞給你 40 文。`; } },
        { text: '請對方再想想放在哪裡', fn: () => { x.sat(6); return `${n}站在原地想了想，忽然臉紅了，回房從枕頭底下摸出了髮簪：「我昨晚怕弄丟……特地藏起來的。」`; } },
      ]); } },
    { key: 'x104_petition', who: [{ t: ['official'], f: (l) => !(l.look && l.look.t) }], make: (l) => { const x = X(l), n = l.name; return ev('半夜的狀子',
      `半夜有人敲門。是鎮上的一個漢子，聽說${n}住在這裡，帶著狀子一路跑來，說什麼都要親手交給大人。`, [
        { text: '請對方明天到衙門去', fn: () => { x.rep(4); x.sat(6); return `漢子在門口站到燈籠都燒完了才走。隔天一早，${n}跟你說：「掌櫃的做得對。那件事本官會去查。」（名聲 +4）`; } },
        { text: '上樓叫醒大人', fn: () => { x.rep(8); x.sat(-6); return `${n}披著外衣下樓，就著櫃檯的燈把狀子從頭看到尾，摺好收進袖子裡：「這件事本官管了。」（名聲 +8）`; } },
      ]); } },
    { key: 'x104_map', who: [{ t: ['traveler'] }], make: (l) => { const x = X(l), n = l.name; return ev('自己畫的地圖',
      `${n}攤開一張歪歪扭扭的地圖，橫著看，又倒過來看：「掌櫃的，我明天要去的地方，是往東還是往西？這張圖是我自己畫的，現在連我自己都看不懂了。」`, [
        { text: '照鎮外的路重畫一張', fn: () => { x.sat(12); return `你把鎮外的路一條一條畫出來。${n}用手指順著圖走了兩遍：「原來我前天一直在繞圈子啊！」`; } },
        { text: '請對方明早去問挑夫', fn: () => { x.sat(3); return `${n}應了一聲，把那張歪地圖照樣摺好，收進懷裡。`; } },
      ]); } },
    { key: 'x104_sauce', who: [{ t: ['critic'] }], make: (l) => { const x = X(l), n = l.name; return ev('半夜的灶房',
      `半夜灶房裡有聲音。你提著燈過去看，原來是${n}掀開醬缸的蓋子，正一缸一缸湊上去聞。`, [
        { text: '問對方在做什麼', fn: () => { x.rep(6); return `${n}被抓到了也不緊張：「要知道一間店好不好，聞它的醬就知道了。你們的醬，做得很用心。」說完蓋好缸，回房睡了。（名聲 +6）`; } },
        { text: '舀一碗明天的高湯請對方嚐', fn: () => { x.sat(15); x.rep(3); return `${n}喝了一小口，含在嘴裡慢慢嚐：「明天早上的第一碗，記得留給我。」（名聲 +3）`; } },
      ]); } },
    { key: 'x104_peach', who: [{ t: ['immortal'] }], make: (l) => { const x = X(l), n = l.name; return ev('半夜開的桃花',
      `${n}站在後院的桃樹下，掌心貼著樹幹。{季:白天還光禿禿的那根枝條，忽然|不是開花的時節，枝頭卻|不是開花的時節，枝頭卻|不是開花的時節，枝頭卻}一個接一個冒出花苞。`, [
        { text: '走過去打招呼', fn: () => { const id = x.randRare(); x.item(id, 1); return `${n}拍拍樹幹：「你們把它照顧得很好，它都知道。」說完從袖子裡拿出一份${INGREDIENTS[id].name}遞給你。`; } },
        { text: '不去打擾', fn: () => { x.sat(5); return '花苞在月光下開了一朵，又合上了。第二天早上，樹下落著幾片花瓣。'; } },
      ]); } },
    { key: 'x104_watch', who: [{ t: ['escort'] }], make: (l) => { const x = X(l), n = l.name; return ev('守在鏢車旁',
      `夜裡起了風。${n}抱著刀，靠著後院的鏢車坐下，衣領豎得高高的，看樣子要守一整夜。`, [
        Object.assign({ text: '泡一壺熱茶送過去（-5 文）', fn: () => { x.money(-5); x.sat(12); x.later(Math.max(1, l.nights || 1), { money: 50, text: `${n}出發前多付了 50 文：「那天晚上的熱茶，謝謝你了。」` }); return `${n}接過茶，先用杯子暖了暖手，才慢慢喝。後院的燈亮了一整夜。`; } }, cost(5)),
        { text: '回房休息', fn: () => '後院的燈亮了一整夜。天亮的時候，鏢車上的箱子一個都沒少。' },
      ]); } },
    { key: 'x104_portrait', who: [{ t: ['elder'] }], make: (l) => { const x = X(l), n = l.name; return ev('舊畫像',
      `${n}拿出一張畫，摺痕都磨白了，畫的是一間客棧的門口：「我年輕的時候，跟老伴在這附近住過一晚，也不知道是不是這裡。」`, [
        { text: '一起對著門口比一比', fn: () => { x.sat(20); return `招牌的位置對得上，門口的台階也差不多。${n}舉著畫，往後退了幾步比對，最後笑著把畫收了起來：「就當作是這裡吧。」`; } },
        { text: '倒杯熱茶，陪對方聊聊', fn: () => { x.sat(12); return `${n}說起年輕時候的事，說完一件又想起一件。茶續了兩回，才扶著樓梯回房。`; } },
      ]); } },
    { key: 'x104_yard', who: [{ t: ['artist'] }], make: (l) => { const x = X(l), n = l.name; return ev('借門口表演',
      `${n}來問你：「掌櫃的，明天能不能借門口那塊空地演一場？我們不跟您要錢，看熱鬧的人愛給多少就給多少。」`, [
        { text: '答應', fn: () => { x.buff('guests', 0.08, 1); x.sat(10); return `${n}一拍大腿：「太好了！明天一早我就去敲鑼！看完表演的人肚子餓了，正好進您店裡吃飯。」`; } },
        { text: '婉拒', fn: () => `「不要緊，」${n}把鑼揹到背上，「鎮口那邊也很寬敞。」` },
      ]); } },
    { key: 'x104_dream', who: [{ t: ['soldier'] }], make: (l) => { const x = X(l), n = l.name; return ev('半夜的喊聲',
      `半夜，${n}的房裡傳來一聲大喊，接著就沒有聲音了。你上樓敲門，${n}來開門的時候滿頭大汗，衣領都濕了：「沒事……我夢到以前在邊關的事。」`, [
        Object.assign({ text: '煮一碗安神湯（-5 文）', fn: () => { x.money(-5); x.sat(15); return `${n}捧著碗，喝得一滴都不剩：「已經好多年沒有人半夜替我煮東西了。」`; } }, cost(5)),
        { text: '陪對方說說話', fn: () => { x.sat(10); return `${n}說起邊關的風沙會往脖子裡灌，又說起一起當兵的朋友，哪一個會打呼，哪一個會唱曲。說到天快亮，才回去睡。`; } },
      ]); } },
    { key: 'x104_house', who: [{ t: ['doctor'] }], make: (l) => { const x = X(l), n = l.name; return ev('半夜出診',
      `半夜，門板被拍得砰砰響。是鎮上的一位大嫂，跑得鞋子都掉了一隻：「我家孩子發燒，燒得一直說胡話！聽說你們這裡住著一位大夫？」`, [
        { text: '上樓叫醒大夫', fn: () => { x.rep(8); x.sat(-3); return `${n}提起藥箱就跟著去了，外衣是邊走邊穿的。天快亮才回來，倒了一碗茶一口氣喝完：「孩子的燒退了。」（名聲 +8）`; } },
        { text: '請大嫂去找鎮上的郎中', fn: () => '大嫂道了聲謝，掉頭又往街上跑。' },
      ]); } },
    { key: 'x104_roof', who: [{ t: ['yao'] }], make: (l) => { const x = X(l), n = l.name; return ev('屋頂上的影子',
      `你半夜起來喝水，看到${n}坐在屋頂上看月亮。月光把影子照在院子裡，影子後面多了一條毛茸茸的尾巴。`, [
        { text: '當作沒看見', fn: () => { x.sat(12); x.item('mushroom', 3); return '你回房睡了。第二天一早，櫃檯上多了一包香菇，用大葉子包得方方正正，上面還帶著露水。（香菇 ×3）'; } },
        { text: '小聲打個招呼', fn: () => { x.sat(4); return `${n}嚇了一跳，差點從屋頂上滑下來，尾巴一下子就不見了：「你、你看錯了！」`; } },
      ]); } },
  ];
})();
if (typeof V52Ev !== 'undefined') {
  const cat = V52Ev.byCat['住客'] || (V52Ev.byCat['住客'] = []);
  for (const e of LODGE104) { const o = Object.assign({ cat: '住客', am: false }, e); V52Ev.extra.push(o); cat.push(o); }
}

// ---------- 7. 住客交談事件（新類型各一件；第一次交談時比較容易遇到） ----------
if (typeof LODGER_EVENTS !== 'undefined') LODGER_EVENTS.push(
  { id: 'escorthelp', types: ['escort'], weight: 3, make: (x) => ({
    title: '借一個人手', text: `${x.l.name}放下空碗說：「掌櫃的，明天這趟鏢少一個人手，能不能借你們一位力氣大的夥計走半天？工錢 80 文。」`,
    choices: [
      { text: '讓力氣大的夥計去一趟', fn: () => { x.sat(10); x.later(2, { money: 80, text: `去幫${x.l.name}走鏢的夥計昨天傍晚回來了，弄得一身灰，把 80 文工錢交給了你，還說鏢師請客，吃了一頓有酒有肉的。` }); return `${x.l.name}抱拳說：「多謝！明天天一亮就出發，傍晚一定把人平平安安送回來。」`; } },
      { text: '店裡人手也不夠', fn: () => `${x.l.name}點點頭：「明白，那我再去鎮上問問。」` },
    ] }) },
  { id: 'elderrecipe', types: ['elder'], weight: 3, cond: (x) => !x.G.flags.elderDish, make: (x) => ({   // 2027-01-02：住客裡只剩這一件會直接教會一道菜，一輪一次
    title: '以前的拿手菜', text: `${x.l.name}說：「我年輕的時候在家裡掌勺，有一道菜，現在的年輕人都不太會做了。你想不想學？」`,
    choices: [
      { text: '請對方教', fn: () => {
        // 從各地的家鄉菜裡挑，先挑對方家鄉的
        const ok = (q) => !G.recipes[q.id] && q.tier <= 3 && Cookbook.ok(q, 'research') && REGIONAL.includes(q.cuisine);
        const pool = RECIPES.filter((q) => ok(q) && q.cuisine === x.l.home), any = RECIPES.filter(ok);
        const q = pool.length ? U.pick(pool) : any.length ? U.pick(any) : null;
        if (q) { State.learn(q.id); G.flags.elderDish = true; }
        const r = q && q.name;
        x.sat(10); if (r) return `${x.l.name}拿筷子當鍋鏟，一邊比劃一邊教，你在旁邊一個字一個字記下來。（學會「${r}」）`; return `${x.l.name}說到一半，你順口接了下一步，才發現這道菜你早就會了。兩個人都笑了起來。`; } },
      { text: '陪對方聊聊以前的事', fn: () => { x.sat(15); return `${x.l.name}說起以前的日子，越說越有精神，茶放涼了也沒空喝。`; } },
    ] }) },
  { id: 'artiststay', types: ['artist'], weight: 3, make: (x) => ({
    title: '用表演抵房錢', text: `${x.l.name}把錢袋翻過來給你看，裡頭只剩下幾個銅板：「掌櫃的，這幾天沒什麼人看表演。我想再多住一晚，可是錢不夠，用一場表演抵房錢行不行？」`,
    choices: [
      { text: '讓對方多住一晚，明天在門口表演', fn: () => { x.l.nights = (x.l.nights || 0) + 1; x.buff('guests', 0.06, 1); x.sat(12); return `${x.l.name}高興得當場在走廊上翻了個跟斗：「明天我就在門口演一整個下午，一定幫你多招幾桌客人！」`; } },
      { text: '房錢不能少', fn: () => { x.sat(-4); return `「我明白，做生意不容易。」${x.l.name}把銅板一個一個放回錢袋裡。`; } },
    ] }) },
  { id: 'soldiernews', types: ['soldier'], weight: 3, make: (x) => ({
    title: '巡邏聽來的消息', text: `${x.l.name}湊過來壓低聲音說：「掌櫃的，我們巡邏的時候聽到一些消息，你要不要聽？」`,
    choices: [
      { text: '請對方說說', fn: () => {
        const mr = typeof Secrets !== 'undefined' && Secrets.giveRumor ? Secrets.giveRumor('lodger') : null;
        if (mr) return `${x.l.name}說：${mr}（祕境傳聞已記在「外出」頁）`;
        const om = Omen240.hear();   // v240：各地頭目騷動的傳聞（inn-06）
        if (om) return `${x.l.name}說：${om.text}（傳聞已記在「外出」頁）`;
        const ru = State.makeRumor ? State.makeRumor() : null;
        if (ru) return `${x.l.name}說，營裡的伙夫常講一件事：「${ru.text}」（傳聞已記在「製作」頁）`;
        x.sat(6); return `${x.l.name}想了半天，不好意思地抓抓頭：「${Omen240.busy() ? '都是那幾件事，掌櫃的你八成都聽過了。' : '其實最近挺太平的，沒什麼好說的。'}」`;
      } },
      { text: '不打聽軍中的事', fn: () => { x.sat(4); return `${x.l.name}豎起大拇指：「掌櫃的懂規矩。」`; } },
    ] }) },
  { id: 'doctorpulse', types: ['doctor'], weight: 3, make: (x) => ({
    title: '把個脈', text: `${x.l.name}看著你的黑眼圈說：「掌櫃的，你最近是不是都沒睡好？手伸出來，我看看。」`,
    choices: [
      { text: '讓大夫把脈（-30 文藥錢）', req: () => x.G.money >= 30, reqText: '銀兩不足', fn: () => { x.money(-30); const c = G.companions.player; c.stamina = U.clamp(Math.round(c.stamina + 20), 0, State.maxSta('player')); return `${x.l.name}替你把了脈，開了一帖藥要你睡前喝。藥苦得舌頭發麻，不過喝完以後，肩膀真的不痠了。（體力 +20）`; } },
      { text: '笑著說自己身體很好', fn: () => `${x.l.name}把脈枕收回藥箱裡：「年輕人都這麼說，等到不舒服了才來找我。」` },
    ] }) },
  { id: 'yaogift', types: ['yao'], weight: 3, make: (x) => ({
    title: '葉子包的謝禮', text: `${x.l.name}紅著臉，遞過來一個用大葉子包好的東西：「這、這是謝禮。我們那裡都是這樣送的。」`,
    choices: [
      { text: '收下', fn: () => { const id = x.randRare(); x.item(id, 1); return `打開一看是一份${INGREDIENTS[id].name}，上面還沾著露水。`; } },
      { text: '問對方家住哪裡', fn: () => { x.sat(4); return `${x.l.name}往窗外指了一下，又趕緊把手縮回來：「山、山上。很高的山上。」話還沒說完，人已經跑回房間了。`; } },
    ] }) },
);

// ---------- 8. 營業中事件：店裡坐著那種客人才會出現 ----------
const BIZ104 = (() => {
  const seated = (t, f) => () => typeof Sim !== 'undefined' && Sim.parties && Sim.parties.some((p) => p.table && ['toSeat', 'ordering', 'waitFood', 'eating'].includes(p.state) && t.includes(p.type) && (!f || f(p)));
  const male = (p) => !(p.members[0].look && p.members[0].look.g === 'f');
  const female = (p) => !(p.members[0].look && p.members[0].look.g === 'm');
  const herbs = ['gancao', 'jinyin', 'aicao', 'bohe', 'danggui', 'huangqi'];
  return [
    { id: 'b104_veg', cond: seated(['farmer']), make: (ctx) => ({ title: '吃不完的青菜',
      text: '一位鄉下來的客人吃完飯，指指門外的擔子，說家裡種的青菜吃不完，挑了一擔來，想便宜賣給你。',
      choices: [
        { text: '買下（-10 文）', req: () => ctx.G.money >= 10, reqText: '銀兩不足', fn: () => { ctx.money(-10); G.stock.veg = (G.stock.veg || 0) + 6; return '那位客人把青菜一把一把放進灶房，排得整整齊齊，還說下次再挑蘿蔔來。（青菜 ×6）'; } },
        { text: '店裡的菜夠用了', fn: () => '那位客人說不要緊，挑起擔子往市集去了。' },
      ] }) },
    { id: 'b104_kid', cond: seated(['kid']), make: (ctx) => ({ title: '打翻的湯',
      text: '一個村童踮著腳去拿桌上的湯，「咚」的一聲，整碗湯打翻在地上。孩子站在湯裡，嚇得快哭出來了。',
      choices: [
        { text: '再送一碗，不收錢（-10 文）', fn: () => { ctx.money(-10); ctx.rep(3); return '湯一端來，孩子眼淚還掛著就先笑了。一起來的大人連聲道謝，走之前又多買了兩個包子。（名聲 +3）'; } },
        { text: '叫夥計來收拾', fn: () => '夥計把地擦乾淨。孩子低著頭，小聲說了一句「對不起」。' },
      ] }) },
    { id: 'b104_poem', cond: seated(['scholar']), make: (ctx) => ({ title: '牆上的詩',
      text: '一位書生吃到一半，忽然詩興大發，跟夥計借了毛筆就要往牆上題詩。',
      choices: [
        { text: '讓對方寫', fn: () => { ctx.rep(4); return '書生刷刷刷寫了四句，字很漂亮。其他客人端著碗圍過來看，還有人跟著唸，唸錯了一個字，惹得大家都笑了。（名聲 +4）'; } },
        { text: '遞上一張紙', fn: () => { ctx.rep(2); return '書生看看牆，又看看紙，不好意思地說：「也對，牆是掌櫃的。」寫完以後，就把那首詩送給了你。（名聲 +2）'; } },
      ] }) },
    { id: 'b104_sword', cond: seated(['wanderer']), make: (ctx) => ({ title: '押在櫃檯的刀',
      text: '一位俠客吃完飯往腰上一摸，才發現錢袋不見了：「我的錢袋被人扒走了。這把刀先押在你這裡，三天之內我回來贖。」',
      choices: [
        { text: '收下刀，讓對方先走（-35 文）', fn: () => { ctx.money(-35); G.pending.push(Math.random() < 0.8 ? { day: G.day + 3, money: 100, text: '押刀的俠客回來了，付了 100 文把刀贖回去：「多的算是利息。」' } : { day: G.day + 3, text: '押在櫃檯的那把刀，過了約好的日子，還是沒有人來贖。' }); return '俠客把刀橫放在櫃檯上，抱拳說：「三天後見。」'; } },
        { text: '這頓算小店請客（-35 文）', fn: () => { ctx.money(-35); ctx.rep(5); return '俠客沒有推辭，把刀插回腰間：「這份情我記下了。」（名聲 +5）'; } },
      ] }) },
    { id: 'b104_table', cond: seated(['taoist']), make: (ctx) => ({ title: '擺歪的桌子',
      text: '一位道士吃到一半，放下筷子，拿著羅盤繞著店裡走了一圈，說靠門那張桌子擺得太斜，坐在那裡的人會吃不下飯。',
      choices: [
        { text: '照道士說的挪一挪', fn: () => { ctx.allSat(4); return '夥計把桌子挪了半尺。說也奇怪，坐在那裡的客人真的又多添了一碗飯。（在座客人滿意度 +4）'; } },
        { text: '說桌子一直都是這樣擺', fn: () => '道士看看桌子，又看看自己的板凳：「也是，說不定是貧道自己坐歪了。」說完就坐回去繼續吃麵。' },
      ] }) },
    { id: 'b104_note', cond: seated(['merchant']), make: (ctx) => ({ title: '找不開的銀票',
      text: '一位商賈拿出一張大額銀票付帳。你把錢匣子翻到底，也湊不出那麼多零錢可以找。',
      choices: [
        { text: '叫夥計跑一趟錢莊換零錢', fn: () => { ctx.money(20); return '夥計跑了一趟錢莊，滿頭大汗地回來。商賈多給了 20 文跑腿錢。'; } },
        { text: '請對方下次來再一起算', fn: () => { ctx.rep(3); return '商賈哈哈一笑，把銀票收回懷裡：「好！那我下次帶朋友一起來。」（名聲 +3）'; } },
      ] }) },
    { id: 'b104_maid', cond: seated(['lady'], (p) => p.size >= 2 && female(p)), make: (ctx) => ({ title: '試菜的丫鬟',
      text: '一位千金身邊跟著一個丫鬟，每道菜都堅持要先替小姐嚐一口。小姐餓得一直盯著丫鬟的筷子看。',
      choices: [
        { text: '另外給丫鬟送一份（-15 文）', fn: () => { ctx.money(-15); ctx.rep(3); return '丫鬟紅著臉吃自己那一份，小姐總算可以動筷子了。吃到後來，兩個人還搶起同一塊肉，笑成一團。（名聲 +3）'; } },
        { text: '不插手', fn: () => '丫鬟一道一道嚐完，菜都涼了一半。小姐用筷子戳了戳盤子，嘆了一口氣。' },
      ] }) },
    { id: 'b104_seen', cond: seated(['official'], (p) => !(p.members[0].look && p.members[0].look.t)), make: (ctx) => ({ title: '被認出來的大人',
      text: '有客人認出了來吃飯的官老爺，一桌傳一桌，店裡一下子安靜下來，大家說話都不敢大聲。',
      choices: [
        { text: '照平常一樣招呼', fn: () => { ctx.rep(4); return '你照樣喊菜名、添茶水，跟平常一樣。官老爺對你點點頭：「這樣就好。」沒多久，隔壁桌又划起拳來，店裡也跟著熱鬧起來了。（名聲 +4）'; } },
        { text: '多送兩道小菜', fn: () => { ctx.rep(1); return '官老爺看看多出來的兩碟小菜，還是照價付了錢：「本官不白吃。」（名聲 +1）'; } },
      ] }) },
    { id: 'b104_mule', cond: seated(['traveler']), make: (ctx) => ({ title: '啃白菜的騾子',
      text: '一位旅人把騾子拴在門口，騾子把隔壁攤子的白菜啃掉了半筐。攤主拿著一顆啃剩的菜心，氣沖沖地找上門來。',
      choices: [
        { text: '替旅人賠白菜錢（-20 文）', fn: () => { ctx.money(-20); ctx.rep(4); return '攤主收了錢，氣也消了，還順手把那顆菜心餵給了騾子。旅人一直跟你道謝，說回程還要來住。（名聲 +4）'; } },
        { text: '請兩邊自己談', fn: () => '旅人一邊道歉，一邊賠了錢。等回到桌上，飯都涼了。' },
      ] }) },
    { id: 'b104_choke', cond: seated(['elder']), make: (ctx) => ({ title: '噎住的老人家',
      text: '一位老人家吃得太急，噎住了，拚命拍著胸口，臉漲得發紫，說不出話來。',
      choices: [
        { text: '讓力氣大的夥計幫忙', req: () => ctx.bestFloor('str') >= 35, reqText: '需要在場夥計體魄 ≥ 350', fn: () => { const w = ctx.bestFloorWorker('str'); ctx.rep(6); return `${w}從後面抱住老人家，用力往上一頂，一顆丸子就吐了出來，滾到隔壁桌底下。站起來看的客人這才鬆了一口氣。（名聲 +6）`; } },
        { text: '趕快端一碗溫水', fn: () => '老人家一口一口把水喝下去，總算順了氣，又拿起了筷子：「沒事，沒事。」' },
      ] }) },
    { id: 'b104_wrist', cond: seated(['escort'], (p) => p.size >= 2), make: (ctx) => ({ title: '掰手腕',
      text: '兩個鏢師吃飽了，把碗推到一邊，就在桌上掰起手腕來。客人越圍越多，已經有人掏出銅錢要下注了。',
      choices: [
        { text: '請兩位到後院比', fn: () => { ctx.allSat(2); return '兩個人到後院比了三次，一勝一負一平，最後勾著肩膀回來喝酒。（在座客人滿意度 +2）'; } },
        { text: '讓店裡力氣最大的夥計上場', req: () => ctx.bestFloor('str') >= 50, reqText: '需要在場夥計體魄 ≥ 500', fn: () => { const w = ctx.bestFloorWorker('str'); ctx.money(40); ctx.rep(3); return `${w}跟兩個鏢師各比了一次，兩次都贏。鏢師們輸得心服口服，又多點了一罈酒。（+40 文、名聲 +3）`; } },
        { text: '不管', fn: () => { ctx.allSat(-3); return '桌子被拍得砰砰響，一盤花生都被震翻了，灑了一地。（在座客人滿意度 -3）'; } },
      ] }) },
    { id: 'b104_sing', cond: seated(['artist']), make: (ctx) => ({ title: '唱一段抵麵錢',
      text: '一位賣藝人吃完飯，問能不能在店裡唱一段曲子，抵這一碗麵的錢。',
      choices: [
        { text: '請對方唱（-8 文）', fn: () => { ctx.money(-8); ctx.allSat(5); return '賣藝人清了清嗓子，唱了一段家鄉小調，全店的客人都聽得忘了吃飯。唱完以後，還有人往那只空麵碗裡丟銅錢。（在座客人滿意度 +5）'; } },
        { text: '婉拒', fn: () => '賣藝人解開一個小布包，把麵錢一枚一枚數給了夥計。' },
      ] }) },
    { id: 'b104_letter', cond: seated(['soldier'], male), make: (ctx) => ({ title: '軍爺的家書',
      text: '一位軍爺吃著吃著，從懷裡拿出一封信。看完摺起來，又打開來看，碗裡的麵都糊成一團了。',
      choices: [
        { text: '送上一碗熱湯（-8 文）', fn: () => { ctx.money(-8); ctx.rep(3); return '軍爺兩手捧著碗，低聲道了謝：「是家裡寄來的信。我娘說家裡都好，叫我不要掛念，還問我什麼時候可以回去。」（名聲 +3）'; } },
        { text: '不去打擾', fn: () => '軍爺把信照原來的摺痕摺好，收回懷裡，幾口就把那碗麵吃完了。' },
      ] }) },
    { id: 'b104_herbs', cond: seated(['doctor']), make: (ctx) => ({ title: '用藥材抵帳',
      text: '一位郎中吃完飯，才想起身上沒帶現錢，問你能不能用一包自己採的藥材抵帳。',
      choices: [
        { text: '收下藥材（-30 文）', fn: () => {
          ctx.money(-30);
          const k = U.pick(herbs);
          if (typeof Brew !== 'undefined' && Brew.give && typeof HERBS !== 'undefined' && HERBS[k]) { Brew.give(k, 3); return `紙包一打開，是曬得很乾的${HERBS[k].name}，一小把一小把，捆得整整齊齊。（${HERBS[k].name} ×3）`; }
          G.stock.mushroom = (G.stock.mushroom || 0) + 3; return '紙包一打開，是曬乾的香菇。（香菇 ×3）';
        } },
        { text: '照價收錢', fn: () => '郎中把身上的口袋全翻了一遍，總算湊齊了飯錢，最後還翻出半包甘草。' },
      ] }) },
    { id: 'b104_leaf', cond: seated(['yao']), make: (ctx) => ({ title: '變成樹葉的銅錢',
      text: '夥計用衣服兜著一堆東西跑過來：「掌櫃的，角落那桌客人付的錢，一眨眼全變成樹葉了！」那位客人低著頭，假裝在喝茶。',
      choices: [
        { text: '過去小聲提醒', fn: () => { ctx.money(-20); G.stock.mushroom = (G.stock.mushroom || 0) + 3; return '客人的臉一下子紅到耳根，從袖子裡摸出一包香菇，往桌上一放就跑出去了。（-20 文、香菇 ×3）'; } },
        { text: '就當小店請客（-20 文）', fn: () => { ctx.money(-20); ctx.rep(3); return '客人從茶杯後面偷偷看了你一眼。本來都已經走到門口了，又折回來，對你深深鞠了個躬。（名聲 +3）'; } },
      ] }) },
  ];
})();
if (typeof BUSINESS_EVENTS !== 'undefined') {
  const base = BUSINESS_EVENTS.filter((e) => !e.v52 && !e.v104);
  const w = base.length ? Math.round(base.reduce((s, e) => s + (e.weight || 1), 0) / base.length * 60) / 100 : 1;   // 原本營業事件平均權重的六成（跟 v52 的客人事件一樣）
  for (const e of BIZ104) if (!BUSINESS_EVENTS.some((b) => b.id === e.id)) BUSINESS_EVENTS.push(Object.assign({ weight: w, v104: true }, e));
}
