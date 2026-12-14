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
  // 難易度的點：6 顆的時候不再補空點（原本 '○'.repeat(5 - 6) 會出錯）
  if (typeof Cookbook !== 'undefined' && Cookbook.diffDots) {
    Cookbook.diffDots = function (r) { const d = r.diff || r.tier; return '●'.repeat(d) + '○'.repeat(Math.max(0, 5 - d)); };
  }
})();

// —— 學會、讀檔、睡覺到隔天 ——
(function () {
  if (typeof State === 'undefined') return;
  if (State.learn) {
    const l0 = State.learn;
    State.learn = function (id) {
      const out = l0.apply(this, arguments);
      try { if (Feast100.is(id)) Feast100.fix(); } catch (e) { }
      return out;
    };
  }
  if (State.load) {
    const ld0 = State.load;
    State.load = function () {
      const out = ld0.apply(this, arguments);
      try { if (out) Feast100.fix(out); } catch (e) { }
      return out;
    };
  }
  if (State.advanceDay) {
    const a0 = State.advanceDay;
    State.advanceDay = function () { const out = a0.apply(this, arguments); try { Feast100.fix(); } catch (e) { } return out; };
  }
})();

// —— 菜單：不能加進去 ——
(function () {
  if (typeof UI === 'undefined') return;
  if (UI.toggleMenu) {
    const t0 = UI.toggleMenu;
    UI.toggleMenu = function (id) {
      if (Feast100.is(id) && !(G.menu || []).includes(id)) { if (UI.toast) UI.toast('這道是踢館用的大菜，不放進每天的菜單', 'bad'); return; }
      return t0.apply(this, arguments);
    };
  }
})();
// 菜單頁的格子和詳細卡（v42menu 的 Menu42 在 load 之後才裝上去）
(function () {
  if (typeof window === 'undefined') return;
  window.addEventListener('load', () => {
    if (typeof Menu42 === 'undefined') return;
    const c0 = Menu42.cell;
    Menu42.cell = function (id) {
      const h = c0.apply(this, arguments);
      if (!Feast100.is(id) || typeof h !== 'string') return h;
      return h.replace('class="mg42c ', 'class="mg42c duel100 ')
        .replace(/<button class="mg-tg"[^>]*>[^<]*<\/button>/, '<span class="mg-tg mg-duel100" title="踢館專用">踢館</span>')
        .replace(/<span class="mg-price">[\s\S]*?<\/span>/, '<span class="mg-price mg-duel100p">踢館專用</span>');
    };
    const d0 = Menu42.detail;
    Menu42.detail = function (id) {
      const h = d0.apply(this, arguments);
      if (!Feast100.is(id) || typeof h !== 'string') return h;
      return h.replace(/<div class="md42-price">[\s\S]*?<\/div>/, '<div class="md42-price md42-duel100"><b>踢館專用</b><small>不放進每天的菜單</small></div>');
    };
    const s0 = Menu42.show;
    Menu42.show = function (id) {
      if (!Feast100.is(id) || !RECIPE[id] || !G.recipes[id]) return s0.apply(this, arguments);
      UI.modal(Menu42.detail(id, false), [{ text: '關閉' }], { cls: 'mg42-modal' });
    };
  });
})();

// —— 隨身菜：不能帶 ——
(function () {
  if (typeof Dish39 === 'undefined' || !Dish39.canCook) return;
  const k0 = Dish39.canCook;
  Dish39.canCook = function (rid) { return Feast100.is(rid) ? false : k0.apply(this, arguments); };
})();

// —— 踢館：挑戰者不端這四道；我方端上去一次，熟練 +10 ——
(function () {
  if (typeof Duel === 'undefined') return;
  if (Duel.oppDishes) {
    const o0 = Duel.oppDishes;
    Duel.oppDishes = function () {
      const all = RECIPES.slice();
      try {
        for (let i = RECIPES.length - 1; i >= 0; i--) if (Feast100.is(RECIPES[i].id)) RECIPES.splice(i, 1);
        return o0.apply(this, arguments);
      } finally { RECIPES.length = 0; Array.prototype.push.apply(RECIPES, all); }
    };
  }
  if (Duel.settle) {
    const st0 = Duel.settle;
    Duel.settle = function () {
      const out = st0.apply(this, arguments);
      try {
        const used = new Set((this.slots || []).map(s => s && s.rid).filter(id => id && Feast100.is(id)));
        for (const id of used) { const r = G.recipes[id]; if (r) r.mastery = Math.min(100, (Number.isFinite(r.mastery) ? r.mastery : 0) + FEAST100.gain); }
      } catch (e) { }
      return out;
    };
  }
})();
