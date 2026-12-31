// 用途：特殊結局併入成就、遮名、少提示
// ============================================================
//  v23：成就、遮名、少一點提示
//  ・特殊結局併進成就（年底那一幕照常播，但畫廊只留主結局、客棧評價、好感度結局）
//  ・新增一大批成就，按類別分區
//  ・沒加入過的隊友：任務、結局、成就、菜譜來源裡一律寫「？？？」（哪一輪加入過都算見過）
//  ・沒開始的劇情不顯示；進行中的劇情（主線、支線）只給下一步的隱晦提示
//  （載入順序：… → summit → roster → honors → bgm → ui → main）
// ============================================================

// ---------- 遮名 ----------
const MET_KEY = 'yunlai_inn_met_v1';
const Mask = {
  _met: null, _key: '', _rx: null,
  // v243（作者 2026-12-31：還沒報上名字就已經寫「劍無歸」）
  //  ・fresh：今天加入、加入以前還不知道名字的人（State.addCompanion 記）；邀請是先加入才播台詞，所以要記著
  //  ・anew：第一輪不管這個瀏覽器以前見過誰，都等他自己報名字。圖鑑、畫廊用 seen／asBook，以前見過的照舊認得
  fresh: {}, book: false,
  anew() { return !Mask.book && typeof G !== 'undefined' && !!G && !!G.companions && Cycle.n() === 1 && !(typeof Game !== 'undefined' && Game.phase === 'title'); },
  seen(id) { return Mask.known(id) || !!Mask.met()[id]; },
  asBook(fn) { const b = Mask.book; Mask.book = true; try { return fn(); } finally { Mask.book = b; } },
  // 說到第 d.i 句的時候，這個人還沒報名字、後面才會報（「我叫……」）；自己從頭到尾沒報的傳說來客，看最後那句「……加入了！」
  unsaid(who, d) {
    if (typeof who !== 'string' || who === 'player' || !COMPANIONS[who] || !G || !G.companions) return false;
    const fr = Mask.fresh[who] === G.day;
    if (G.companions[who] ? !fr : Cycle.n() > 1) return false;   // 早就在客棧的、第二輪起的舊識：照平常寫名字
    const nm = COMPANIONS[who].name, L = d.lines, tx = (l) => (Array.isArray(l) && typeof l[1] === 'string' ? l[1] : '');
    const own = new RegExp(`(我叫|我是|在下|奴家|貧道)「?${nm}`);
    let n = L.findIndex((l) => l && l[0] === who && own.test(tx(l)));
    if (n < 0 && fr && LEGENDS[who] && !Mask.SELF_NAMED[who]) n = L.findIndex((l) => tx(l).includes(`${nm}加入了！`));
    return n > d.i && !L.slice(0, d.i + 1).some((l) => tx(l).includes(nm));
  },
  met() {
    if (!Mask._met) { try { Mask._met = JSON.parse(localStorage.getItem(MET_KEY) || '{}') || {}; } catch (e) { Mask._met = {}; } }
    return Mask._met;
  },
  note() {
    if (typeof G === 'undefined' || !G || !G.companions) return;
    const m = Mask.met(); let ch = false;
    for (const id in G.companions) if (!m[id]) { m[id] = 1; ch = true; }
    if (ch) try { localStorage.setItem(MET_KEY, JSON.stringify(m)); } catch (e) { Dbg.err(e); }
  },
  known(id) {
    if (id === 'player') return true;
    if (typeof G !== 'undefined' && G && ((G.companions && G.companions[id]) || (G.left && G.left[id]))) return true;
    if (Mask.faced(id)) return true;
    if (Mask.told(id)) return true;   // v198：劇情裡已經報過名字的，還沒加入也不遮
    if (Pair184.named(id)) return true;   // v184：沒有留下來，走的時候報過名字
    if (Mask.SELF_NAMED[id] && typeof G !== 'undefined' && G && (G.visitors || []).some((v) => v && v.id === id)) return true;   // v164
    return !!Mask.met()[id] && !Mask.anew();
  },
  // v164（作者 2026-12-20「劇情中已經報上名的可以不顯示？？，沒報上名的就都顯示？？」）：
  //   上門投宿的傳說人物，住進來那一幕自己說了名字的（謝夫、呂布「吾乃呂奉先」、鍾晚、顧曲），住下來以後就不遮名。
  //   劍無歸、瑤光、海若、莫回住進來時沒有報名字，到加入以前一律是「？？」：夜晚「來訪的人」的卡片、客房、對話框說話的人都一樣
  //   （莫回在邀請那一幕才說出名字；住進來那一幕的旁白也不再直接叫他們的名字）
  SELF_NAMED: { xiefu: 1, lubu: 1, zhongwan: 1, guqu: 1 },
  // v198：還沒加入、但是劇情裡已經說出名字的人（說書的柳如煙、走方行醫的白芷……）：那一段演過以後，任務卡和提示裡就直接寫名字。
  //   以前任務卡會寫成「說書人？？」，阿蓮的話會變成「？？姑娘把那本工錢簿翻了好幾遍」
  TOLD: { ruyan: ['ruyanStart'], aishan: ['spiceQuest'], baizhi: ['bzQuest'], moyu: ['myRumor'], aniu: ['anMeet', 'j2Start'], sunpo: ['spMeet'], hongxiao: ['j1Start'], xiaoqi: ['j1Plan'], qiushui: ['j2Start'] },
  told(id) { return !!Mask.TOLD[id] && typeof G !== 'undefined' && !!G && !!G.dungeon && Mask.TOLD[id].some((k) => !!Story.f(k)); },
  // 客棧裡的對話框要不要把說話的人遮成「？？」：還沒報上名字的傳說來客（祕境裡照舊全部遮，見 ui.js renderDialog）
  veiled(id) {
    return typeof id === 'string' && typeof LEGENDS !== 'undefined' && !!LEGENDS[id] && !Mask.SELF_NAMED[id]
      && typeof G !== 'undefined' && !!G && !(G.companions && G.companions[id]) && !Mask.known(id);
  },
  // 一個人的名字：還不知道的寫「？？」
  nm(id) { const d = typeof COMPANIONS !== 'undefined' ? COMPANIONS[id] : null; return !d ? String(id) : Mask.known(id) ? d.name : '？？'; },
  // v45：上門踢過館的人已經報過名字了，不管輸贏，之後就不再遮名（金鈴三月；甜姑、海老大、慧明、血手廚魔各自的月份）
  faced(id) {
    if (typeof G === 'undefined' || !G) return false;
    const D = G.duelResults || {};
    if (id === 'jinling') return D[3] != null || (typeof Story !== 'undefined' && Story.f && !!Story.f('m1Duel'));
    const r = typeof RIVALS !== 'undefined' ? RIVALS.find(x => x.id === id) : null;
    if (!r || D[r.m] == null) return false;
    return typeof Rival29 === 'undefined' || !Rival29.n || Rival29.n() >= (r.min || 1);
  },
  t(s) {
    if (typeof s !== 'string' || !s) return s;
    if (typeof G !== 'undefined' && G) Mask.note();
    const hide = Object.keys(COMPANIONS).filter(id => !Mask.known(id)).map(id => COMPANIONS[id].name).filter(Boolean).sort((a, b) => b.length - a.length);
    if (!hide.length) return s;
    const key = hide.join('|');
    if (key !== Mask._key) {
      Mask._key = key;
      const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      Mask._rx = new RegExp(hide.map(n => {
        const tails = Mask.tails(n);
        if (n === '莫回') tails.push('頭');
        return esc(n) + (tails.length ? `(?!${tails.map(esc).join('|')})` : '');
      }).join('|'), 'g');
    }
    return s.replace(Mask._rx, '？？');   // v25：一律兩個問號
  },
  // v136：名字剛好是物品名稱的一部分（秋水劍、莫回頭麵），物品名稱裡的那幾個字不遮
  //   回傳名字後面接的那一段，例如「秋水」→ ['劍']
  tails(n) {
    const out = [];
    const T = [typeof WEAPONS !== 'undefined' && WEAPONS, typeof ARMORS !== 'undefined' && ARMORS, typeof TRINKETS !== 'undefined' && TRINKETS,
      typeof CURIOS !== 'undefined' && CURIOS, typeof TOOLS !== 'undefined' && TOOLS, typeof RECIPE !== 'undefined' && RECIPE, typeof INGREDIENTS !== 'undefined' && INGREDIENTS];
    for (const t of T) {
      if (!t) continue;
      for (const k of Object.getOwnPropertyNames(t)) {
        const nm = t[k] && t[k].name; if (typeof nm !== 'string' || nm === n) continue;
        const i = nm.indexOf(n);
        if (i >= 0 && nm.length > i + n.length && !out.includes(nm.slice(i + n.length))) out.push(nm.slice(i + n.length));
      }
    }
    return out;
  },
};

// ---------- 主線的隱晦提示 ----------
const MAIN_VEIL = {
  m1: [
    '有人看上了這塊招牌。',
    '到了三月，會有人來店裡比手藝。',
    '阿蓮的身世，藏在她最寶貝的東西裡。',
    '帳本不會說謊。金家做過的事，總會有人記在帳上。',
    '宮裡的灶房，也許留著當年的紀錄。',
    '到了十月，所有的事都要在公堂上說清楚。',
  ],
  m2: [
    '最近鎮上不太平，官府的人也許會來。',
    '古墓裡有人守著，好像是為了一件很久以前的事。',
    '墓裡好像困著什麼人。',
    '將軍好像還有話，一直沒能寄出去。',
    '古墓的最深處，還有人睡得不安穩。',
    // v214（作者 2026-12-26 回報這一步只寫「該四處打聽打聽了」）：沈硯來拜託以前、以後
    () => (Story.f('m2Ask') != null ? '帶沈硯走一趟荒山古墓，到將軍陵墓裡面找那五個樵夫。' : '殭屍王倒下了，可是那五個樵夫還是沒有下落。沈硯還在找他們。'),
  ],
  m3: [
    '林子裡的狐狸，最近常往鎮上跑。',
    // v220（作者 2026-12-27）：舊事提前到古林開放那天說，步驟順序跟著換
    () => (typeof Secrets !== 'undefined' && Secrets.heard('r_fox') ? '鎮北林子裡的石燈籠就要亮了。名聲要夠響，才進得去。' : '小狐狸都跑去赤焰谷叼火鳳椒，要帶回來點燈。派人去那裡採集的時候，可以順便打聽一下。'),
    '她好像有心事，這陣子多陪陪她。',
    '進古林的時候帶上九娘，一路上多找一找。',
    '玄尾就關在古林最裡面的青丘祭壇底下。九娘說，去的時候要帶上她。',
  ],
};
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(MAIN_VEIL);
(function () {
  const t0 = Layers.below('Veil.text', 'honors', Veil);
  Layers.add('Veil.text', 'honors', function (q, s) {
    if (q.kind === 'main') { const v = MAIN_VEIL[q.id] && MAIN_VEIL[q.id][q.steps.indexOf(s)]; return Mask.t((typeof v === 'function' ? v() : v) || Veil.NONE); }
    return Mask.t(t0.call(Veil, q, s));
  }, Veil);
})();

// ---------- 菜譜來源：還沒學會的菜只說是哪一類 ----------
(function () {
  const t0 = Layers.below('Cookbook.text', 'honors', Cookbook);
  Layers.add('Cookbook.text', 'honors', function (rid) {
    if (typeof G !== 'undefined' && G && G.recipes && !G.recipes[rid]) {
      const k = Cookbook.k(rid);
      return (SRC_KIND[k] && SRC_KIND[k].name) || '？？？';
    }
    return Mask.t(t0.call(Cookbook, rid));
  }, Cookbook);
})();

// ---------- 特殊結局 → 成就 ----------
const ACHV_CATS = [
  { id: 'biz', name: '經營' }, { id: 'cook', name: '料理' }, { id: 'explore', name: '探索' },
  { id: 'mate', name: '夥伴' }, { id: 'collect', name: '收集' }, { id: 'cycle', name: '輪迴' },
  { id: 'end', name: '年底' }, { id: 'boss', name: '頭目' }, { id: 'fun', name: '趣味' },
];
(function () {
  const cat0 = { collect: 'collect', collect2: 'collect', hidden: 'explore', bell: 'explore', zhongwan: 'mate', heart_zw: 'mate', rekindle: 'mate',
    master: 'mate', guqu: 'mate', heart_gq: 'mate', calm: 'biz', body: 'mate', gallery: 'collect' };
  for (const a of ACHVS) a.cat = cat0[a.id] || 'fun';
  // 特殊結局：年底達成時記進成就
  for (const e of ENDINGS.filter(x => x.cat === 'special')) {
    const old = ACHV[e.id];
    if (old && e.id !== 'master') { const t0 = old.test; old.test = () => !!Endings.got(e.id) || t0(); continue; }
    const id = old ? 'end_' + e.id : e.id;
    const a = { id, icon: e.icon, name: e.name, desc: e.desc, cat: 'end', secret: () => true, test: () => !!Endings.got(e.id) };
    ACHVS.push(a); ACHV[id] = a;
  }
})();

// ---------- 新成就 ----------
(function () {
  const S = (k) => (G.stats && G.stats[k]) || 0;
  const mates = () => State.joined().filter(id => id !== 'player');
  const learned = (f) => RECIPES.filter(r => G.recipes[r.id] && f(r)).length;
  const maxLv = () => Math.max(...State.joined().map(id => State.lv(id)));
  const aff100 = () => mates().filter(id => G.companions[id].aff >= 100).length;
  const school = (sc) => Object.keys(CHAR_SKILLS).filter(id => id !== 'player' && COMPANIONS[id] && CHAR_SKILLS[id].school === sc);
  const allIn = (L) => L.length > 0 && L.every(id => G.companions[id]);
  const add = (cat, list) => list.forEach(([id, icon, name, desc, test, secret]) => {
    if (ACHV[id]) return;
    const a = { id, icon, name, desc, cat, test }; if (secret) a.secret = () => true;
    ACHVS.push(a); ACHV[id] = a;
  });
  add('biz', [
    ['served300', '🍚', '開張大吉', '累計出菜 300 道', () => S('served') >= 300],
    ['served1500', '🥢', '門庭若市', '累計出菜 1,500 道', () => S('served') >= 1500],
    ['served3000', '🏮', '川流不息', '累計出菜 3,000 道', () => S('served') >= 3000],
    ['rev100k', '🪙', '小有積蓄', '累計營業收入 100,000 文', () => S('revenue') >= 100000],
    ['rev300k', '💴', '日進斗金', '累計營業收入 300,000 文', () => S('revenue') >= 300000],
    ['bestday', '📈', '生意興隆', '單日營業收入 5,000 文', () => S('bestDay') >= 5000],
    ['money100k', '💰', '腰纏萬貫', '同時持有 100,000 文', () => G.money >= 100000],
    ['inn3', '🏠', '小有規模', '客棧升到第三級', () => G.innLevel >= 3],
    ['inn5', '🏯', '煙水名樓', '客棧升到第五級', () => G.innLevel >= 5],
    ['rep1000', '📣', '小有名氣', '名聲 1,500', () => G.rep >= 1500]   /* v245：跟客棧評價的二星一樣 */,
    ['rep5000', '🌟', '名滿天下', '名聲 8,000', () => G.rep >= 8000]   /* v245：跟「天下第一」一樣 */,
    ['lodger50', '🛏', '賓至如歸', '累計 50 位住客入住', () => S('lodgers') >= 50],
    ['banquet1', '🎊', '包場', '包場成功一次', () => S('banquets') >= 1],
    ['banquet5', '🎉', '席開百桌', '包場成功五次', () => S('banquets') >= 5],
    ['calm100', '😊', '笑臉迎人', '表演讓 100 組快要走掉的客人留下來', () => S('calmSaved') >= 100],
    ['show100', '🎶', '開鑼', '累計 100 組客人看過表演', () => S('showSeen') >= 100],
  ]);
  add('cook', [
    ['rcp30', '📗', '初窺門徑', '學會 30 道菜', () => Object.keys(G.recipes).length >= 30],
    ['rcp60', '📘', '登堂入室', '學會 60 道菜', () => Object.keys(G.recipes).length >= 60],
    ['rcp100', '📕', '食譜大全', '學會 100 道菜', () => Object.keys(G.recipes).length >= 100],
    ['xian1', '🍑', '仙廚', '學會第一道仙膳', () => learned(r => r.cuisine === '仙膳') >= 1],
    ['xian10', '☁', '餐霞飲露', '學會 10 道仙膳', () => learned(r => r.cuisine === '仙膳') >= 10],
    ['tier5', '👑', '御廚', '學會 10 道五星菜', () => learned(r => r.tier >= 5) >= 10],
    ['duel1', '🥇', '首戰告捷', '贏下一場踢館', () => S('duelsWon') >= 1],
    ['duel6', '🏆', '守住招牌', '贏下六場踢館', () => S('duelsWon') >= 6],
    ['duellost', '🥀', '勝敗乃兵家常事', '輸掉一場踢館', () => S('duelsLost') >= 1, true],
  ]);
  add('explore', [
    ['out10', '🌙', '夜遊', '夜裡出門 10 次', () => S('outings') >= 10],
    ['out100', '🔦', '夜行人', '夜裡出門 100 次', () => S('outings') >= 100],
    ['kill100', '⚔', '初試鋒芒', '打倒 100 隻妖物', () => S('kills') >= 100],
    ['kill1000', '🗡', '斬妖除魔', '打倒 1,000 隻妖物', () => S('kills') >= 1000],
    ['beast30', '📖', '博物', '怪物圖鑑收集 30 種', () => typeof Bestiary !== 'undefined' && Bestiary.killed() >= 30],
    ['boss5', '👺', '降魔', '打倒 5 隻祕境頭目', () => Object.keys(G.dungeon.bosses || {}).length >= 5],
    ['treasure10', '💎', '尋寶人', '打開 10 個寶物', () => S('treasures') >= 10],
    ['warp10', '🧭', '縮地成寸', '用縮地符 10 次', () => S('warps') >= 10],
    ['lv50', '⭐', '小成', '一位夥伴練到 Lv50', () => maxLv() >= 50],
    ['lv99', '🌠', '大成', `一位夥伴練到 Lv${MAX_LVS[0]}`, () => maxLv() >= MAX_LVS[0]],
    ['lv110', '✴', '登峰造極', `一位夥伴練到 Lv${MAX_LVS[1]}`, () => maxLv() >= MAX_LVS[1], true],
  ]);
  add('mate', [
    ['mates10', '👥', '高朋滿座', '客棧裡有 10 位夥伴', () => mates().length >= 10],
    ['mates20', '🎎', '濟濟一堂', '客棧裡有 20 位夥伴', () => mates().length >= 20],
    ['met30', '🀄', '天下英雄', '結識 30 位夥伴（哪一輪都算）', () => Object.keys(COMPANIONS).filter(id => id !== 'player' && Mask.met()[id]).length >= 30],
    ['schools', '🧩', '四系齊聚', '經營、表演、戰鬥、作物四系都有人', () => ['biz', 'show', 'fight', 'farm'].every(sc => mates().some(id => Skills.school(id) === sc))],
    ['farmall', '🌾', '田園牧歌', '作物系的夥伴全部到齊', () => allIn(school('farm'))],
    ['showall', '🎭', '笙歌鼎沸', '表演系的夥伴全部到齊', () => allIn(school('show'))],
    ['legend3', '🐉', '群英薈萃', '三位「傳說」夥伴同時在客棧', () => mates().filter(id => MATE_RARITY[id] === 'legend').length >= 3],
    ['partner', '💕', '執子之手', '和一位夥伴成為戀人', () => !!G.partner],
    ['family', '🏡', '一家人', '和一位夥伴成為家人', () => !!(G.family && Object.keys(G.family).length)],
    ['aff100', '🤝', '肝膽相照', '一位夥伴好感 100', () => aff100() >= 1],
    ['aff100x5', '💞', '知己滿堂', '五位夥伴好感 100', () => aff100() >= 5],
    ['bond10', '🔗', '羈絆', '十位夥伴的羈絆事件全部看完', () => mates().filter(id => (G.companions[id].bonds || 0) >= 3).length >= 10],
    ['skill5', '📿', '小有所成', '一個技能用魄練到 Lv5', () => typeof Soul !== 'undefined' && mates().some(id => Skills.list(id).some(s => Soul.lv(id, s.name) >= SOUL.max))],
  ]);
  add('cycle', [
    ['cycle2', '🔁', '再來一年', '開始第二周目', () => Cycle.n() >= 2],
    ['cycle3', '♾', '三生三世', '開始第三周目', () => Cycle.n() >= 3, true],
  ]);
  add('fun', [
    ['harvest20', '🥬', '自給自足', '收成 20 次', () => S('harvests') >= 20],
    ['harvest100', '🌽', '五穀豐登', '收成 100 次', () => S('harvests') >= 100],
    ['honey10', '🍯', '甜甜蜜蜜', '庫房裡有 10 罐蜂蜜', () => (G.stock.honey || 0) >= 10, true],
    ['po100', '🔮', '魄滿', '手上有 100 個魄', () => (G.po || 0) >= 100],
    ['rewind', '⏳', '後悔藥', '用了一次後悔寶物', () => S('rewinds') >= 1, true],
  ]);
  // 畫廊：只剩主結局、評價、好感度結局
  const gal = ACHV.gallery;
  if (gal) { gal.desc = '結局畫廊解鎖 30 個結局'; gal.test = () => Endings.count() >= 30; }
})();

// ---------- 結局畫廊：拿掉特殊結局、鎖住的不給提示、沒見過的人不露名 ----------
(function () {
  const sp = END_CATS.findIndex(c => c.id === 'special');
  if (sp >= 0) END_CATS.splice(sp, 1);
  const heartCat = END_CATS.find(c => c.id === 'heart');
  if (heartCat) heartCat.sub = '年底時和夥伴的一幕';
  const gal = () => ENDINGS.filter(e => e.cat !== 'special');
  Endings.count = function () { const g = Endings.load().got; return gal().filter(e => g[e.id]).length; };
  Endings.total = function () { return gal().length; };
  const l0 = Layers.below('Endings.label', 'honors', Endings);
  Layers.add('Endings.label', 'honors', function (e) { return e.cat === 'special' ? `成就・${e.name}` : l0.call(this, e); }, Endings);
  const c0 = Layers.below('Endings.card', 'honors', Endings);
  Layers.add('Endings.card', 'honors', function (e, g) {
    if (g[e.id]) return Mask.t(c0.call(this, e, g));
    const known = !e.cid || Mask.known(e.cid);
    const pt = e.cid && known && LOOKS[e.cid] ? `<img class="pt small" src="${portraitURL(LOOKS[e.cid], 3)}" alt="">` : `<span class="eg-icon">${e.cid ? '？' : e.icon}</span>`;
    return `<div class="eg-card off">${pt}<div><b>${e.cid && known ? `${COMPANIONS[e.cid].name}・？？？` : '？？？'}</b><small>尚未解鎖</small></div></div>`;
  }, Endings);
  Endings.html = function () { return Mask.asBook(() => Endings.html243()); };
  Endings.html243 = function () {
    // v203：結局和成就分成兩頁（原本成就排在前面，手機上要捲十幾個畫面才看得到結局）
    const g = Endings.load().got, ac = Endings.tab203 === 'ac';
    const seg = [['end', '結局', Endings.count(), Endings.total()], ['ac', '成就', Achv.count(), ACHVS.length]]
      .map(([k, t, n, m]) => `<button class="btn sm ${(k === 'ac') === ac ? 'on' : ''}" data-act="gal203" data-v="${k}" aria-pressed="${(k === 'ac') === ac}">${t} <small>${n}/${m}</small></button>`).join('');
    const head = `<h2>🎞 結局畫廊</h2><div class="make-sub gal203">${seg}</div>`;
    if (ac) return head + Achv.html();
    return `${head}
      ${END_CATS.map(c => { const L = ENDINGS.filter(e => e.cat === c.id); return `<div class="eg-sec"><h3>${c.name} <small>${L.filter(e => g[e.id]).length}/${L.length}・${c.sub}</small></h3><div class="eg-grid">${L.map(e => Endings.card(e, g)).join('')}</div></div>`; }).join('')}`;
  };
  // 成就：分區
  Achv.html = function () {
    const g = Achv.load().got;
    const card = (a) => {
      const r = g[a.id], sec = !r && a.secret && a.secret();
      // v35：還沒達成的只露名稱（隱藏成就連名稱也不露），其餘一律？？？
      return `<div class="ac-card ${r ? 'on' : 'off'}"><span class="ac-icon">${r ? a.icon : '？'}</span><div><b>${r || !sec ? a.name : '？？？'}</b><small>${r ? Mask.t(a.desc) : '？？？'}</small>${r ? `<i>第 ${r.cy} 周目達成</i>` : ''}</div></div>`;
    };
    const secs = ACHV_CATS.map(c => { const L = ACHVS.filter(a => a.cat === c.id); if (!L.length) return ''; return `<h4>${c.name} <small>${L.filter(a => g[a.id]).length}/${L.length}</small></h4><div class="ac-grid">${L.map(card).join('')}</div>`; }).join('');
    return `<div class="eg-sec achv"><h3>🏅 成就 <small>${Achv.count()}/${ACHVS.length}</small></h3>${secs}</div>`;
  };
})();

// ---------- 介面掛鉤（ui.js 在這支檔案之後載入） ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  // 白天各分頁、提示訊息、夜探的地點清單：沒加入過的隊友一律「？？？」
  const rb0 = Layers.below('UI.renderTabBody', 'honors', UI);
  Layers.add('UI.renderTabBody', 'honors', function () {
    const out = rb0.apply(this, arguments);
    const el = typeof document !== 'undefined' && document.getElementById('tab-body');
    if (el) { const h = el.innerHTML, m = Mask.t(h); if (m !== h) { const st = el.scrollTop; el.innerHTML = m; el.scrollTop = st; } }
    return out;
  }, UI);
  const to0 = Layers.below('UI.toast', 'honors', UI);
  Layers.add('UI.toast', 'honors', function (msg) { return to0.apply(this, [Mask.t(msg), ...[].slice.call(arguments, 1)]); }, UI);
  const md0 = Layers.below('UI.modal', 'honors', UI);
  Layers.add('UI.modal', 'honors', function (html) { const a = [].slice.call(arguments); if (typeof html === 'string' && /^<h2>(今晚去哪裡|帶誰去)/.test(html)) a[0] = Mask.t(html); return md0.apply(this, a); }, UI);
  const up0 = Layers.below('UI.unlockPopup', 'honors', UI);
  Layers.add('UI.unlockPopup', 'honors', function (list, cb) { return up0.call(this, list.map(u => ({ ...u, text: Mask.t(u.text) })), cb); }, UI);
  if (typeof Collect !== 'undefined' && Collect.html) { const ch0 = Layers.below('Collect.html', 'honors', Collect); Layers.add('Collect.html', 'honors', function () { return Mask.t(ch0.apply(this, arguments)); }, Collect); }
});
