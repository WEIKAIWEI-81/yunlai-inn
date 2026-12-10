// ============================================================
//  v42c：菜單頁的菜譜改成小格子（跟菜譜圖鑑一樣排）
//  ・每格只放：圖示、菜名、售價、菜系（顏色）與種類、可做幾份；拿手、新鮮用小記號
//  ・點格子打開詳細：圖示、菜名、標籤、售價；品級、難易度、還能做幾份、做過幾次；食材和庫存；掌勺、熟練、怎麼學到的。下面有「加入菜單／移出菜單」
//  ・格子右上角的小鈕直接加入或移出，不用打開詳細
//  （載入順序：… → v42talk → v42menu）
// ============================================================

const Menu42 = {
  cell(id, on) {
    const r = RECIPE[id], n = State.servings(id);
    const cu = CUISINES[r.cuisine], sc = State.bestSpecCook(id), fresh = State.freshOk(id);
    const marks = (sc ? '<i class="mg-spec" title="有掌勺拿手">★</i>' : '') + (fresh ? '<i class="mg-fresh" title="自家新鮮食材">🌱</i>' : '');
    return `<div class="mg42c ${on ? 'on' : ''} ${n === 0 ? 'none' : ''}" data-act="menu42" data-id="${id}" style="--c:${cu ? cu.color : '#a88858'}" title="${U.esc(r.name)}・${U.esc(r.cuisine)}${U.esc(r.cat)}（點一下看詳細）">
      <button class="mg-tg" data-act="menuToggle" data-id="${id}" title="${on ? '移出菜單' : '加入菜單'}" aria-label="${on ? '移出菜單' : '加入菜單'}">${on ? '✓' : '＋'}</button>
      ${iconImg(id, 28)}<b>${U.esc(r.name)}</b>
      <span class="mg-price">${UI.money(Sim.price(id))}</span>
      <span class="mg-type"><em>${U.esc(r.cuisine)}</em>${U.esc(r.cat)}</span>
      <span class="mg-n ${n === 0 ? 'red' : ''}">可做 ${n}</span>${marks ? `<span class="mg-marks">${marks}</span>` : ''}
    </div>`;
  },
  // 詳細卡：上面是圖示、菜名、標籤和售價；中間四格數字；下面是食材、掌勺、熟練、來源
  detail(id, on) {
    const r = RECIPE[id], rec = G.recipes[id] || {}, n = State.servings(id);
    const cu = CUISINES[r.cuisine], sc = State.bestSpecCook(id), fresh = State.freshOk(id);
    const tier = r.tier || 1, diff = r.diff || r.tier || 1, need = 18 + diff * 12;
    const stars = `<span class="md42-star">${'★'.repeat(tier)}</span><span class="md42-star off">${'★'.repeat(Math.max(0, 5 - tier))}</span>`;
    const dots = `<span class="md42-dot">${'●'.repeat(diff)}</span><span class="md42-dot off">${'●'.repeat(Math.max(0, 5 - diff))}</span>`;
    const ing = Object.keys(r.ing).map(k => {
      const have = G.stock[k] || 0, want = r.ing[k], lack = have < want, fr = State.freshN(k) >= want;
      const nm = (typeof INGREDIENTS !== 'undefined' && INGREDIENTS[k] && INGREDIENTS[k].name) || (typeof HERBS !== 'undefined' && HERBS[k] && HERBS[k].name) || k;
      return `<li class="${lack ? 'lack' : ''}">${iconImg(k, 24)}<b>${U.esc(nm)}${want > 1 ? `<i>×${want}</i>` : ''}</b><small>${lack ? '不夠' : '庫存'} ${have}${fr ? '・🌱' : ''}</small></li>`;
    }).join('');
    const m = Math.floor(rec.mastery || 0);
    const src = typeof Cookbook !== 'undefined' && Cookbook.text ? Cookbook.text(id) : '';
    return `<div class="md42" style="--c:${cu ? cu.color : '#a88858'}">
      <div class="md42-head">
        <div class="md42-ic">${iconImg(id, 48)}</div>
        <div class="md42-name"><b>${U.esc(r.name)}</b>${on ? '<span class="md42-on">今日菜單</span>' : ''}
          <div class="md42-chips">${UI.cuChip(r.cuisine)}${UI.catChip(r.cat)}${r.tags.map(t => UI.tagChip(t)).join('')}</div></div>
        <div class="md42-price"><b>${UI.money(Sim.price(id))}</b>${fresh ? '<small title="用自家剛收成的食材，賣得比較貴">🌱 新鮮食材</small>' : '<small>售價</small>'}</div>
      </div>
      <div class="md42-stats">
        <div><span>品級</span><b>${stars}</b></div>
        <div title="掌勺的人廚藝 ${need} 以上才做得好"><span>難易度</span><b>${dots}</b><small>廚藝 ${need} 以上</small></div>
        <div><span>還能做</span><b class="${n === 0 ? 'red' : ''}">${n} 份</b></div>
        <div><span>做過</span><b>${rec.cooked || 0} 次</b></div>
      </div>
      <h4 class="md42-h">食材</h4>
      <ul class="md42-ing">${ing}</ul>
      <div class="md42-two">
        <div><h4 class="md42-h">掌勺</h4><p>${sc ? `<span class="md42-spec">★</span> ${U.esc(State.name(sc.id))}拿手${sc.m >= 2 ? '（菜系和種類都拿手）' : ''}` : '<span class="dim">還沒有人特別拿手</span>'}</p></div>
        <div><h4 class="md42-h">熟練</h4><p class="md42-ms">${UI.bar(m, 100, 'gold')}<small>${m} / 100</small></p></div>
      </div>
      ${src ? `<h4 class="md42-h">怎麼學到的</h4><p class="md42-src">${U.esc(src)}</p>` : ''}
    </div>`;
  },
  show(id) {
    if (!RECIPE[id] || !G.recipes[id]) return;
    const on = G.menu.includes(id);
    const isFull = !on && G.menu.length >= State.level().menu;
    UI.modal(Menu42.detail(id, on), [
      { text: '關閉' },
      { text: on ? '移出菜單' : isFull ? '菜單已滿' : '加入菜單', cls: on ? '' : 'primary', disabled: isFull, fn: () => UI.toggleMenu(id) },
    ], { cls: 'mg42-modal' });
  },
  full0: null,
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const install = () => {
    if (typeof UI === 'undefined' || !UI.recipeCard || UI.recipeCard._m42) return;
    Menu42.full0 = UI.recipeCard;
    UI.recipeCard = function (id, on) { return Menu42.cell(id, on); };
    UI.recipeCard._m42 = true;
    const tm0 = UI.tabMenu;
    UI.tabMenu = function () { return tm0.apply(this, arguments).replace('<div class="rgrid">', '<div class="rgrid mg42">').replace('title="點一下加入或移出菜單"', 'title="點一道菜看詳細；右上角的按鈕直接加入或移出"'); };
    const act0 = UI.act;
    UI.act = function (a, ds) {
      if (a === 'menu42') return Menu42.show(ds.id);
      return act0.apply(this, arguments);
    };
  };
  window.addEventListener('load', () => setTimeout(install, 0));
})();
