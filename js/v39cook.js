// ============================================================
//  v39 料理
//  ・菜譜圖鑑上方不再列「開店就會／研發／住客……」的分類統計（等於劇透）
//  ・十四道原有的菜改成用藥材入菜（當歸羊肉湯、醉雞、老火靚湯……），售價跟著調
//  ・配藥也用得到一般食材：回春丹加紅棗、清心丹加茶葉、龍虎丹用蜂蜜做蜜丸、金剛散用米酒送服
//  ・料理踢館多一位副審「藥鋪掌櫃」：想吃藥膳
//  （載入順序：… → v39bal → v39cook → v39shop → …）
// ============================================================

// ---------- 菜譜圖鑑：拿掉上方的來源分類 ----------
Cookbook.summaryHTML = function () { return ''; };

// ---------- 原有的菜改用藥材 ----------
// [id, 新食材, 新售價, 新名字]
const HERB_REWORK39 = [
  ['leicha',         { tea: 1, sesame: 1, rice: 1, bohe: 1 },             30],
  ['braisedbeef',    { beef: 1, wine: 1, gancao: 1 },                     56],
  ['dezhouchicken',  { chicken: 1, sugar: 1, gancao: 1 },                 56],
  ['porkrice',       { rice: 1, pork: 1, gancao: 1 },                     34],
  ['datetea',        { dates: 1, huangqi: 1 },                            28],
  ['muttonsoup',     { lamb: 1, danggui: 1, radish: 1 },                  62, '當歸羊肉湯'],
  ['drunkchicken',   { chicken: 1, wine: 1, danggui: 1 },                 74],
  ['slowsoup',       { pork: 1, lotusroot: 1, dates: 1, huangqi: 1 },     60],
  ['lingzhichicken', { lingzhi: 1, chicken: 1, huangqi: 1 },              180],
  ['eightsoup',      { mushroom: 1, chicken: 1, bamboo: 1, danggui: 1 },  115],
  ['cloudfeast',     { lingzhi: 1, lotus: 1, spring: 1, tianma: 1 },      380],
  ['starriver',      { sugar: 1, honey: 1, spring: 1, qixing: 1 },        290],
  ['shuiyuetea',     { shuiyue: 1, tea: 1, bohe: 1 },                     288],
  ['jadeshroomstew', { jadeshroom: 1, chicken: 1, ginseng: 1, shouwu: 1 }, 480],
];
(function () {
  for (const [id, ing, price, name] of HERB_REWORK39) {
    const r = RECIPE[id]; if (!r) continue;
    if (Object.keys(ing).some(k => !INGREDIENTS[k])) continue;   // 食材 id 對不上就不動
    r.ing = ing; r.price = price; if (name) r.name = name;
  }
  if (typeof Cookbook !== 'undefined' && Cookbook.build) Cookbook.build();
})();

// ---------- 配藥用到食材 ----------
const BREW_REWORK39 = {
  pill:    { huangqi: 1, danggui: 1, dates: 1 },
  qingxin: { bohe: 1, jinyin: 1, tea: 1 },
  longhu:  { danggui: 1, huangqi: 1, honey: 1 },
  jingang: { huangqi: 1, tianma: 1, wine: 1 },
};
(function () {
  if (typeof BREWS === 'undefined') return;
  for (const f of BREWS) if (BREW_REWORK39[f.id] && Object.keys(BREW_REWORK39[f.id]).every(k => INGREDIENTS[k])) f.ing = BREW_REWORK39[f.id];
})();

// ---------- 料理踢館：想吃藥膳的副審 ----------
const isHerbDish = (r) => Object.keys((r && r.ing) || {}).some(k => INGREDIENTS[k] && INGREDIENTS[k].herb);
if (typeof DUEL_JUDGES !== 'undefined') {
  DUEL_JUDGES.herbal = { name: '藥鋪掌櫃', icon: '🍲', pref: '想吃藥膳——用了藥材的菜加分', fn: (x) => isHerbDish(x.r) ? 16 : -4 };
}
