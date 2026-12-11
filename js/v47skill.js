// ============================================================
//  v47：技能圖示
//  ・每個技能一張方牌：中間是技能自己的圖案，外框顏色看技能的用途
//      戰鬥 朱紅｜經營 藤黃｜採集 松綠｜探索 靛青｜表演 紫藤
//    兼有兩種用途的技能，外框左上、右下各一色
//  ・主動技的四角釘金釘，被動技沒有
//  ・圖案沿用 ItemIcon 的畫法（ICON_T 的圖形、16×16），外框另外畫（共 22×22）
//  （載入順序：放在最後；只改顯示，不動存檔與數值）
// ============================================================
const SKI47 = {
  CAT: {
    fight:   { name: '戰鬥', c: '#bf3b2c', bg: '#f6dcd2' },
    biz:     { name: '經營', c: '#dba72c', bg: '#f8ecc4' },
    gather:  { name: '採集', c: '#4a9455', bg: '#dfeed4' },
    explore: { name: '探索', c: '#3c72b0', bg: '#d8e6f4' },
    show:    { name: '表演', c: '#8d5ab8', bg: '#eadcf4' },
  },
  ORDER: ['fight', 'biz', 'gather', 'explore', 'show'],
  ROLE: { 戰鬥: 'fight', 掌廚: 'biz', 掌櫃: 'biz', 跑堂: 'biz', 採集: 'gather', 田園: 'gather', 表演: 'show', 冒險隊: 'explore' },
  SCHOOL: { fight: 'fight', biz: 'biz', farm: 'gather', show: 'show' },

  // 技能的用途（可能不只一種），第一個是主要用途
  cats(s, id) {
    const fx = s.fx || {}, bz = s.biz || {}, has = (o, ks) => ks.some(k => o[k] != null && o[k] !== false);
    const t = {};
    if (s.kind === 'active' || has(fx, ['ward', 'crit', 'duelDmg', 'duelWard', 'potion', 'potMore', 'snack']) || s.dodgeBonus) t.fight = 1;
    if (['cook', 'waiter', 'desk', 'cleaner'].includes(bz.job) || s.bizExp || s.duelCook || s.intelBonus || s.showBill) t.biz = 1;
    if (bz.job === 'farm' || has(bz, ['farm', 'herbGrow', 'herbYield', 'gather', 'fishy', 'yield', 'honey', 'tea', 'safe', 'teaExtra', 'herbExtra', 'yieldExtra']) || s.farmOddity || has(fx, ['herb', 'stone'])) t.gather = 1;
    if (has(fx, ['ambush', 'moveLess', 'treasure', 'drop', 'money']) || s.delve || s.expMul) t.explore = 1;
    if (s.show || s.showTip) t.show = 1;
    let list = SKI47.ORDER.filter(k => t[k]);
    if (!list.length) list = [s.kind === 'active' ? 'fight' : 'biz'];
    // 主要用途：少掌櫃的技能看「職責」，夥伴的被動技看自己的系別
    let first = s.role && SKI47.ROLE[s.role];
    if (!first && s.kind !== 'active' && id && id !== 'player' && typeof Skills !== 'undefined' && Skills.school) { try { first = SKI47.SCHOOL[Skills.school(id)]; } catch (e) { } }
    if (first && list.includes(first)) list = [first, ...list.filter(k => k !== first)];
    return list.slice(0, 2);
  },
  label(s, id) { return SKI47.cats(s, id).map(k => SKI47.CAT[k].name).join('＋') + '・' + (s.kind === 'active' ? '主動' : '被動'); },

  // 技能 → [圖形, 花樣, 配色 [主, 副, 點綴]]；沒列到的看用途給一個通用圖形
  GLYPH: {
    // —— 少掌櫃自己的 ——
    野炊: ['pot'], 精打細算: ['coin'], 生意經: ['chartup'], 菜刀快斬: ['knife', 0, ['#c8d0d8', '#9a6438', '#e04848']], 掌櫃眼力: ['ingot'],
    猛火快炒: ['fire'], 當家底氣: ['medal'], 百味歸一: ['swirl', 0, ['#e8a040', '#f4d060', '#e04848']], 客似雲來: ['lantern'],
    溪谷烤魚: ['torch'], 見招拆招: ['glove', 0, ['#b88a5a', '#e8c860', '#ffffff']],
    // —— 阿蓮 ——
    家傳刀工: ['knife'], 藥膳: ['pot', 1, ['#7ab85a', '#d8c070', '#f4f0c0']], 林家刀譜: ['book', 0, ['#a8684a', '#e8c860', '#ffffff']], 提神藥湯: ['gourd', 1, ['#8ab060', '#c89a5a', '#e04848']],
    // —— 蘇嵐 ——
    青嵐劍訣: ['sword', 0, ['#8ad0c0', '#3c8a8a', '#e8f8f0']], 警覺: ['lantern'], 流雲劍式: ['sword', 1, ['#c8dcf0', '#5a86c0', '#ffffff']],
    // —— 白墨 ——
    能言善道: ['brush'], 符墨: ['talisman', 0, ['#f0dca0', '#2e2430', '#2e2430']], 文曲星照: ['starglow'], 算盤妙算: ['abacus'],
    // —— 青苗 ——
    草木知音: ['herb'], 藤蔓纏繞: ['cord', 1, ['#58a04a', '#8ad060', '#e8f080']], 春風化雨: ['cloud', 0, ['#b8d8e8', '#5a9ad0', '#ffffff']], 草木長青: ['herb'],
    // —— 鐵山 ——
    金鐘罩: ['bell', 1, ['#e8b840', '#a87820', '#fff4b0']], 腳力: ['boots'], 崩山拳: ['fist', 1, ['#c89a6a', '#8a5a38', '#f4cc48']], 鐵布衫: ['shield', 0, ['#9aa2ac', '#5a6270', '#f4cc48']],
    // —— 胡九娘 ——
    狐火: ['fire', 0, ['#4ad0b0', '#b8f8e0', '#ffffff']], 狐仙之眼: ['fox'], 狐火燎原: ['tail', 1, ['#4ad0b0', '#f0e8d8', '#b8f8e0']], 青丘狐火: ['fire', 0, ['#4ad0b0', '#b8f8e0', '#ffffff']],
    // —— 姜鐵兒 ——
    破甲錘: ['hammer', 0, ['#9aa2ac', '#7a5a3a', '#f4cc48']], 礦脈直覺: ['ore'], 隕鐵開天錘: ['hammer', 1, ['#6a5a9a', '#3a3050', '#c0a0ff']], 開山破甲錘: ['hammer', 0, ['#9aa2ac', '#7a5a3a', '#f4cc48']],
    // —— 玄塵 ——
    五雷正法: ['bolt'], 鎮邪: ['censer'], 天罡雷陣: ['dial', 1, ['#e8d070', '#5a4a8a', '#f4f0a0']], 五雷定身符: ['talisman', 1, ['#f4d060', '#b03020', '#b03020']],
    // —— 金鈴 ——
    天才廚藝: ['ladle'], 金鈴快刀: ['knife', 1, ['#e8c860', '#a87820', '#ffffff']], 御膳真傳: ['crown'], 金鼎刀法: ['knife', 1, ['#e8c860', '#a87820', '#ffffff']],
    // —— 沈硯 ——
    鐵尺鎖拿: ['chain'], 捕快直覺: ['tablet', 1, ['#8a3030', '#e8c860', '#f4e890']], 擒賊擒王: ['flag', 1, ['#b03030', '#e8c860', '#ffffff']], 捕快慧眼: ['tablet', 1, ['#8a3030', '#e8c860', '#f4e890']],
    // —— 柳如煙 ——
    說書引客: ['speech'], 驚堂木: ['block'], 滿堂彩: ['horn'], 驚堂說書: ['block'],
    // —— 艾山 ——
    炭火燒烤: ['stove'], 彎刀旋舞: ['saber', 1, ['#d8c890', '#a8684a', '#e04848']], 駝鈴香料: ['pouch'], 駝鈴烈火炒: ['wok', 1, ['#5a4a4a', '#e8843a', '#f4cc48']],
    // —— 燕無歸 ——
    萬劍歸宗: ['swords'], 劍心通明: ['crystal', 0, ['#b8d8f0', '#7a9ad0', '#ffffff']], 無名一劍: ['sword', 2, ['#e8e8f0', '#2e2430', '#c04040']], 劍氣縱橫: ['swords'],
    // —— 偃師 ——
    精密烹調: ['gear'], 蒸汽過載: ['steamer'], 偃師手記: ['tome'], 偃甲火候: ['gear'],
    // —— 呂布 ——
    人中呂布: ['arm'], 方天畫戟: ['halberd', 1, ['#c8d0d8', '#b03030', '#e8c860']], 天下無雙: ['trophy'], 轅門射戟: ['bow', 1, ['#b03030', '#e8c860', '#ffffff']], 無雙戰意: ['trophy'],
    // —— 瑤光 ——
    七星劍陣: ['star8'], 瑤光護體: ['shield', 0, ['#6a7ad8', '#f4e890', '#ffffff']], 星河倒懸: ['shootstar'], 星輝垂護: ['shield', 0, ['#6a7ad8', '#f4e890', '#ffffff']],
    // —— 白芷 ——
    銀針回春: ['needle'], 妙手仁心: ['pill'], 辨藥: ['flask'], 回魂針: ['soul'], 杏林妙手: ['pill'],
    // —— 墨羽 ——
    穿雲箭: ['bow', 1, ['#6a9a5a', '#c8b070', '#ffffff']], 獵人之眼: ['feather', 0, ['#a8784a', '#e8d8b0', '#ffffff']], 連珠箭雨: ['quiver'], 獵鷹眼力: ['feather', 0, ['#a8784a', '#e8d8b0', '#ffffff']],
    // —— 阿牛 ——
    扛把子: ['bundle'], 鐵肩硬扛: ['shield', 0, ['#a8784a', '#6a4a30', '#f4cc48']], 過肩摔: ['glove'], 鐵肩挑山: ['bundle'],
    // —— 孫婆 ——
    老茶婆: ['teapot'], 薑母茶: ['tea'], 四十年茶經: ['book', 1, ['#5a8a4a', '#e8d890', '#ffffff']], 老茶醒神: ['teapot'],
    // —— 海若 ——
    漁火謠: ['note'], 潮聲: ['wave'], 長明燈: ['lamp'], 潮聲長明: ['wave'],
    // —— 莫回 ——
    鏡花水月: ['moon'], 照影: ['mirror'], 別回頭: ['candle'], 鏡照破綻: ['mirror'],
    // —— 甜姑 ——
    十年糖水: ['cup'], 桂花糖水: ['dango'], 甜言蜜語: ['heart'], 蜜語迎客: ['heart'],
    // —— 海老大 ——
    左右開弓: ['fist', 0, ['#5a86c0', '#3a5a8a', '#e8f0ff']], 翻江倒海: ['swirl'], 定海神樁: ['anchor'], 破浪豪拳: ['fist', 0, ['#5a86c0', '#3a5a8a', '#e8f0ff']],
    // —— 鍾晚 ——
    晨鐘: ['bell'], 光陰回溯: ['clock'], 無始: ['hourglass'], 止水鐘意: ['bell'],
    // —— 顧曲 ——
    霓裳一曲: ['lute'], 破陣樂: ['drum'], 餘音繞樑: ['notes'], 九霄破陣曲: ['drum'],
    // —— 紅綃 ——
    胡旋舞: ['fan', 1, ['#d04848', '#e8c860', '#ffffff']], 劍器舞: ['saber', 1, ['#e8a0a0', '#d04848', '#e8c860']], 一舞傾城: ['hairpin'], 紅袖添香: ['fan', 1, ['#d04848', '#e8c860', '#ffffff']],
    // —— 陸小七 ——
    頂碗: ['dish'], 飛刀: ['dart'], 滿堂喝采: ['popper'], 飛碗雜耍: ['dish'],
    // —— 秋水 ——
    撒網: ['basket'], 漁叉: ['staff', 0, ['#8a6a4a', '#b8c4d2', '#5ab0f0']], 看水色: ['shell'], 撒網尋鮮: ['basket'],
    // —— 槐伯 ——
    嫁接: ['sprout'], 老樹結果: ['peach'], 蜂箱: ['jar', 1, ['#e8b840', '#a87820', '#fff4b0']], 老農識土: ['hoe'],
    // —— 慧明 ——
    以素仿葷: ['cabbage'], 甘露齋湯: ['cup', 1, ['#b8d8c8', '#7a9a8a', '#ffffff']], 一缽千家: ['beads'], 醍醐灌頂: ['sparkle'], 醒神禪湯: ['cup', 1, ['#b8d8c8', '#7a9a8a', '#ffffff']],
    // —— 血手 ——
    血手印: ['fist', 1, ['#c03030', '#7a1818', '#ffb0a0']], 紅麴潑墨: ['inkstone', 1, ['#5a2a2a', '#c03030', '#ff8070']], 血煞護體: ['oni'], 血煞魔焰掌: ['fire', 0, ['#c03030', '#ff8050', '#ffe0a0']],
    // —— 鐵鍋、拾光 ——
    鐵鍋護身: ['wok'], 拾光同行: ['hourglass'],
  },
  FALLBACK: { fight: 'swords', biz: 'abacus', gather: 'herb', explore: 'compass', show: 'note' },
  hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },

  // 中間的圖案（16×16）
  glyph(s, cats) {
    const g = SKI47.GLYPH[s.name] || [], h = SKI47.hash(s.name || '');
    let form = g[0];
    if (!form || !ICON_T[form]) form = SKI47.FALLBACK[cats[0]];
    if (!ICON_T[form]) form = 'box';
    const fixed = typeof ICON_PAL32 !== 'undefined' && (ICON_PAL32[form + ':3'] || ICON_PAL32[form]);
    const BASE = typeof I38 !== 'undefined' ? I38.BASE : {};
    let pal;
    if (g[2] && typeof I38 !== 'undefined') pal = I38.pal(g[2]);
    else if (fixed) pal = Object.assign({}, BASE, fixed);
    else {
      const hue = typeof ICON_HUE !== 'undefined' ? ICON_HUE : ['#c86a5a', '#5a9ad0', '#7ab85a'];
      const a = hue[h % hue.length], b = hue[(h >>> 5) % hue.length];
      pal = typeof I38 !== 'undefined' ? I38.pal([a, b, '#fff4b0']) : Object.assign({}, BASE, { a, A: PX.shade(a, -0.35), b, w: PX.shade(a, 0.6), e: '#ffffff' });
    }
    const P = new MonPix(16);
    ICON_T[form](P, g[1] != null ? g[1] : (fixed && fixed.variant) || (h >>> 3) % 6);
    return P.render(pal);
  },

  // 整張方牌（22×22）
  canvas(s, id) {
    const cats = SKI47.cats(s, id), act = s.kind === 'active';
    const ck = 'ski47:' + s.name + '|' + cats.join('+') + '|' + (act ? 1 : 0);
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const S = 22, c = PX.canvas(S, S), g = c.getContext('2d');
    const A = SKI47.CAT[cats[0]], B = SKI47.CAT[cats[1] || cats[0]], INK = '#2a1c18', GOLD = '#f2d470';
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    // 外框的顏色：兩種用途時，沿著對角線一邊一色
    const side = (x, y) => (x + y < S - 1 ? A : x + y > S - 1 ? B : (x < S / 2 ? A : B));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.min(x, y, S - 1 - x, S - 1 - y);
      const corner = (x === 0 || x === S - 1) && (y === 0 || y === S - 1);
      if (corner) continue;                                   // 四角削掉一格
      const K = side(x, y);
      if (d === 0) px(x, y, INK);                             // 墨線
      else if (d === 1) px(x, y, K.c);                        // 色框（亮）
      else if (d === 2) px(x, y, PX.shade(K.c, -0.28));       // 色框（暗）
      else px(x, y, K.bg);                                    // 牌面
    }
    // 內角補墨點，框才收得住
    for (const [x, y] of [[1, 1], [S - 2, 1], [1, S - 2], [S - 2, S - 2]]) px(x, y, INK);
    // 牌面上緣一道亮邊、下緣一道暗邊（像漆牌的厚度）
    for (let x = 3; x < S - 3; x++) { px(x, 3, PX.shade(side(x, 3).bg, 0.35)); px(x, S - 4, PX.shade(side(x, S - 4).bg, -0.12)); }
    g.drawImage(SKI47.glyph(s, cats), 3, 3);
    // 主動技：四角的金釘
    if (act) for (const [x, y] of [[2, 2], [S - 3, 2], [2, S - 3], [S - 3, S - 3]]) { px(x, y, GOLD); }
    if (act) for (const [x, y] of [[1, 2], [2, 1], [S - 2, 2], [S - 3, 1], [1, S - 3], [2, S - 2], [S - 2, S - 3], [S - 3, S - 2]]) px(x, y, '#a8842c');
    PX.cache.set(ck, c);
    return c;
  },
  url(s, id, scale = 2) {
    const cats = SKI47.cats(s, id), k = 'ski47u:' + s.name + '|' + cats.join('+') + '|' + s.kind + '@' + scale;
    if (PX.urlCache.has(k)) return PX.urlCache.get(k);
    const src = SKI47.canvas(s, id), c = PX.canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    const u = c.toDataURL(); PX.urlCache.set(k, u); return u;
  },
  img(s, id, size = 22, cls = '') {
    if (typeof document === 'undefined' || !s || typeof ICON_T === 'undefined' || typeof MonPix === 'undefined') return '';
    try {
      return `<img class="pxicon ski47 ${cls}" src="${SKI47.url(s, id, size > 30 ? 3 : 2)}" width="${size}" height="${size}" alt="" title="${SKI47.label(s, id)}">`;
    } catch (e) { return ''; }
  },
  // 外框顏色的說明
  legendHTML() {
    return `<div class="ski47-legend">${SKI47.ORDER.map(k => `<span><i style="background:${SKI47.CAT[k].c}"></i>${SKI47.CAT[k].name}</span>`).join('')}<span class="ski47-note">兼有兩種用途的技能，外框一半一色；四角有金釘的是主動技</span></div>`;
  },
  // 依名字找技能（夥伴的清單、少掌櫃的清單都找）
  find(id, name) {
    try { const s = Skills.list(id).find(x => x.name === name); if (s) return s; } catch (e) { }
    if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) if (PLAYER_SKILLS[k].name === name) return PLAYER_SKILLS[k];
    return null;
  },
};

// ---------- 夥伴卡、探索隊伍卡：技能條目前面的 ⚔／◆ 換成方牌 ----------
(function () {
  if (typeof Skills === 'undefined' || !Skills.html) return;
  const install = () => {
    if (Skills._ski47) return; Skills._ski47 = true;
    const h0 = Skills.html;
    Skills.html = function (id, compact) {
      const out = h0.apply(this, arguments);
      if (typeof out !== 'string' || typeof document === 'undefined') return out;
      return out.replace(/(<div class="sk [^"]*">)<b>(?:⚔|◆)\s?([^<]+)<\/b>/g, (m, head, name) => {
        const s = SKI47.find(id, name.trim());
        return s ? `${head}${SKI47.img(s, id, 22)}<b>${name}</b>` : m;
      });
    };
    // 習得新招式的畫面：大張的方牌
    if (typeof Fanfare !== 'undefined' && Fanfare.show) {
      const f0 = Fanfare.show;
      Fanfare.show = function (o) {
        try {
          if (o && o.kind === 'skill' && o.name && (!o.icon || o.icon === '⚔' || o.icon === '◆')) {
            const s = SKI47.find(o.who || 'player', o.name);
            const im = s && SKI47.img(s, o.who || 'player', 66, 'ski47-big');
            if (im) o.icon = im;
          }
        } catch (e) { }
        return f0.apply(this, arguments);
      };
    }
  };
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(install, 120));
  else install();
})();
