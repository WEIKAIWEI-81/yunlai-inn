// 用途：菜譜來源、難易度、研發與傳聞
// ============================================================
//  雲來客棧 — v13 菜譜：120 道菜各自的取得方式、難易度、節慶菜
//  （載入順序：… → chronicle → cookbook → ui → main）
// ============================================================
// 取得方式 k：
//   start 開店就會｜research 研發（自己試做食材組合，聽傳聞有幫助）｜isle 研發（要用流霞仙島的仙材）
//   shop 書肆・行商的菜譜卷｜explore 夜間探索（少數奇遇、古食譜殘卷；聽到材料也可以自己研發）
//   festival 節慶當天｜bond 夥伴的羈絆事件｜duel 踢館獲勝｜story 劇情
//   2027-01-02 作者：對話裡少直接給菜譜，改成多給傳聞，讓大家盡量靠研發學菜；直接拿得到菜譜的只有踢館、購買和一部分特殊事件。
//     原本的 lodger 住客傳授（30 道）和五道普通食材的夜間探索菜併進 research。住客聊家鄉菜、祕境裡大部分的奇遇改成把材料說完整（Cookbook.tell），記在「製作」頁。
//     還會直接給菜譜的：節慶、羈絆、劇情、蘇嵐的信、玄尾妖狐、老槐樹下的紅繩、舊書攤買下殘卷、雷閣的書架、老佟的冊子、阿蓮和金鈴比嚐湯、住店的仙人，還有老人家的拿手菜（一輪一次）
// 踢館（CHALLENGERS）與羈絆（BOND_EVENTS）送的菜，直接從那邊的資料讀出來，不另外列。
const SRC_KIND = {
  start:    { icon: '🏠', name: '開店就會' },
  research: { icon: '🧪', name: '研發' },
  isle:     { icon: '🏝', name: '仙材研發' },
  shop:     { icon: '📚', name: '書肆・行商' },
  explore:  { icon: '🗺', name: '夜間探索或研發' },
  festival: { icon: '🏮', name: '節慶' },
  bond:     { icon: '💞', name: '夥伴羈絆' },
  duel:     { icon: '🏆', name: '踢館' },
  story:    { icon: '📜', name: '劇情' },
};
const SRC_ORDER = ['start', 'research', 'shop', 'explore', 'festival', 'bond', 'duel', 'story', 'isle'];
const RECIPE_SRC_LIST = {
  research: ['eggcustard', 'mapo', 'warmwine', 'ricecake', 'vegbun', 'friedshrimp', 'mushroomskewer', 'spicychicken', 'twicepork',
    'chilipork', 'braised', 'steamfish', 'honeywings', 'saltduck', 'sweetfish', 'jianbing', 'tofubox', 'sweetsourpork', 'fishball',
    'lizhipork', 'huangjiu', 'bamboopork', 'chickensoup', 'fishtofu', 'naan', 'lambskewer', 'cuminbeef', 'peachwine', 'honeypeach',
    // 原本住客直接教的
    'dandan', 'couplesbeef', 'grillfish', 'fishhead', 'chilibeef', 'wonton', 'charsiu', 'slowsoup', 'sugarlotus', 'yangzhou',
    'boiledsilk', 'crabbun', 'dezhouchicken', 'muttonsoup', 'crabcongee', 'leicha', 'westlakefish', 'yanduxian', 'hairytofu', 'yipinguo',
    'beefnoodle', 'beefribs',
    // 原本夜間探索直接學會、材料市場都買得到的
    'datecongee', 'laweimix', 'braisedbeef', 'redwinechicken', 'hambamboo'],
  isle: ['cloudmingtea', 'xiapeachjelly', 'dragondumpling', 'moondewsoup', 'goldeggrice', 'jadeshroomstew'],
  shop: ['pepperchicken', 'donganchicken', 'roastduck', 'honeysesame', 'lotusleaf', 'lionhead', 'dongpo', 'osmoolong', 'springtea',
    'lotuscongee', 'peachcake'],
  explore: ['lingzhichicken', 'moonwine', 'springtofu', 'goldcarpsoup', 'dragongate', 'phoenixlamb', 'peachfeast'],
};
// 節慶菜：那天早上街坊會教你做
const FESTIVAL_RECIPES = {
  // v149（2026-12-19 使用者要求）：元宵節早上先演你和阿蓮到桃溪村的市集買菜：阿婆在攤子前教阿蓮搓湯圓，你在另一頭猜燈謎，
  //   路上人來人往；演完畫面暗下來寫「回到客棧以後」，再接青苗加入（before：排在那一段前面）。阿蓮不在的時候照舊只有一句（line）
  //   v150：市集的燈謎攤猜中頭獎，得到悟道丹（prize，只在演了市集那一段時給；原本 v56exp 另外演的元宵燈會猜謎併進來，見 story-09 的 v149yuanxiao）
  '1-5':  { rid: 'tangyuan',      line: '元宵節。隔壁阿婆端來一碗湯圓，還抓著你的手教了一遍：「搓湯圓要用掌心，不要用指頭。」',
    before: 'join_miao', scene: () => (G.companions.lian ? Fest197.scene('tangyuan') || YUANXIAO149() : null), prize: () => Exp56.add(1) },
  // v196（2026-12-23 使用者要求）：其他六個節日也各有一整段劇情（story-11 的 Fest196）。元宵也一樣；上一輪已經會做的菜，不再寫「學會了」
  //   v197：第二輪開始，每一輪換一種還沒演過的劇情（story-11 的 Fest197）
  //   line 是劇情出錯時才用的一句話
  '3-3':  { rid: 'qingtuan',      scene: () => Fest196.scene('3-3'), prize: () => Fest196.prize('3-3'),
    line: '上巳踏青。孩子們從河邊摘回一大把艾草，阿蓮湊上去聞了聞：「拿來做青團吧！」' },
  '5-5':  { rid: 'zongzi',        scene: () => Fest196.scene('5-5'), prize: () => Fest196.prize('5-5'),
    line: '端午節。鎮上家家戶戶都在包粽子。賣竹葉的大叔塞給你一把粽葉，順便教你怎麼綁繩子。' },
  '7-7':  { rid: 'qiaoguo',       scene: () => Fest196.scene('7-7'), prize: () => Fest196.prize('7-7'),
    line: '七夕。姑娘們在院子裡比巧手，捏出一盤一盤不同花樣的巧果，還硬拉著你也捏了幾個。' },
  '8-10': { rid: 'mooncake',      scene: () => Fest196.scene('8-10'), prize: () => Fest196.prize('8-10'),
    line: '中秋節。老餅鋪的師傅多喝了兩杯，把壓箱底的五仁月餅方子念給你聽。' },
  '9-9':  { rid: 'chongyangcake', before: 'sp_meet', scene: () => Fest196.scene('9-9'), prize: () => Fest196.prize('9-9'),
    line: '重陽節。登高回來的老人家帶了一籠花糕，說是「步步高升」，非要你也學著做。' },
  '12-8': { rid: 'labacongee',    scene: () => Fest196.scene('12-8'), prize: () => Fest196.prize('12-8'),   // 排在 saga_finale 後面（story-11 搬的）
    line: '臘八節。青崖觀的小道童送粥來，說：「師父說，好粥要熬一整夜。」還順手留下了方子。' },
};
// 難易度（1～5）：預設等於星數；下面是做法特別簡單或特別講究的菜
//   影響：營業時掌勺的廚藝不到「18 + 難度 × 12」，出菜品質會下降；熟練度漲得快慢；料理踢館的廚藝要求
const RECIPE_DIFF = {
  datetea: 1, datecongee: 1, huangjiu: 1, bamboosoup: 1, lambskewer: 1,
  peachwine: 2, slowsoup: 2, muttonsoup: 2, crabcongee: 2, cuminbeef: 2, honeywings: 2, homesoup: 2, nuerhong: 2,
  honeypeach: 3, moonwine: 3, springtea: 3, osmoolong: 3, osmcake: 3, roastleg: 3, beefnoodle: 3, braised: 3,
  cloudmingtea: 4, xiapeachjelly: 4, goldeggrice: 4,
  lionhead: 4, boiledsilk: 4, hargow: 4, beggarchicken: 4, westlakefish: 4, dongpo: 4, hundredtofu: 4, roastduck: 4,
  crabbun: 5, dragongate: 5, starriver: 5,
};
const STORY_SRC = {
  hundredbirds: '主線「林家沉冤」：公堂上三道菜都讓老饕叫好',
  roastleg: '支線「沙海駝隊」：艾山加入時',
  pilaf: '支線「沙海駝隊」：艾山加入時',
  xiafeast: '流霞仙島：打倒雲頂瑤池的流霞蛟王',
};

const Cookbook = {
  map: {},
  build() {
    const M = Cookbook.map = {};
    START_RECIPES.forEach(id => M[id] = { k: 'start' });
    for (const k in RECIPE_SRC_LIST) for (const id of RECIPE_SRC_LIST[k]) M[id] = { k };
    for (const key in FESTIVAL_RECIPES) { const f = FESTIVAL_RECIPES[key]; M[f.rid] = { k: 'festival', fest: key }; }
    CHALLENGERS.forEach((c, i) => { if (c.reward && c.reward.recipe) M[c.reward.recipe] = { k: 'duel', m: i + 1, who: c.name }; });
    for (const id in BOND_EVENTS) (BOND_EVENTS[id] || []).forEach((ev, i) => { if (ev && ev.reward && ev.reward.recipe) M[ev.reward.recipe] = { k: 'bond', id, i }; });
    for (const id in STORY_SRC) M[id] = { k: 'story', t: STORY_SRC[id] };
    for (const r of RECIPES) r.diff = RECIPE_DIFF[r.id] || r.tier;
  },
  src(rid) { return Cookbook.map[rid] || { k: 'research' }; },
  k(rid) { return Cookbook.src(rid).k; },
  ok(r, k) { return Cookbook.k(r.id || r) === k; },
  // 不是固定由劇情、踢館、羈絆、節慶給的菜（可以隨機抽）
  loose(r) { return ['research', 'shop', 'explore'].includes(Cookbook.k(r.id || r)); },
  // 自己試做做得出來的菜；書肆、踢館、節慶、羈絆、劇情的菜要照各自的方式才學得會
  canTry(r) { return ['research', 'isle', 'explore', 'abyss', 'summit'].includes(Cookbook.k(r.id || r)); },   // v15：二周目奇材；v22：三周目奇材
  // 還沒學會，材料也還沒聽完整的
  fresh(r) { if (G.recipes[r.id] || !Cookbook.canTry(r)) return false; const ru = G.rumors.find((x) => x.rid === r.id); return !ru || !Rumor32.full(ru); },
  // 住客聊得出來的家鄉菜（鄉下的家常菜不算）
  home(r) { return Cookbook.ok(r, 'research') && REGIONAL.includes(r.cuisine) && Cookbook.fresh(r); },
  // 有人把材料從頭到尾說了一遍：記成聽完整的傳聞，菜要自己到「製作」頁試做。原本只聽到一半的也補齊
  tell(r) {
    let ru = G.rumors.find((x) => x.rid === r.id);
    if (!ru) G.rumors.push(ru = { rid: r.id });
    ru.known = Object.keys(r.ing); ru.text = Rumor32.say(ru);
    return r;
  },
  memo(name) { return `「${name}」的材料已記在「製作」頁`; },
  text(rid) {
    const s = Cookbook.src(rid), r = RECIPE[rid];
    switch (s.k) {
      case 'start': return '開店就會';
      case 'research': return '研發：自己試做食材組合（聽客人的傳聞會有幫助）';
      case 'isle': return '研發：要用流霞仙島的仙材';
      case 'shop': return '書肆或行商（每月四日、八日、節慶）的菜譜卷';
      case 'explore': return '夜間探索：祕境裡的奇遇；湊齊材料也可以自己研發（二周目：書肆每月一卷古食譜殘卷）';
      case 'festival': { const [m, d] = s.fest.split('-'); return `${FESTIVALS[s.fest].name}（${m} 月 ${d} 日）當天，街坊會教你`; }
      case 'bond': return `${COMPANIONS[s.id] ? COMPANIONS[s.id].name : s.id}好感 ${[30, 60, 90][s.i] || 90} 的羈絆事件`;
      case 'duel': return `${s.m} 月踢館贏過${First245.on(s.m) ? First245.T[s.m].name : s.who}`;
      case 'story': return s.t;
    }
    return '';
  },
  icon(rid) { return SRC_KIND[Cookbook.k(rid)].icon; },
  need(r) { return 18 + (r.diff || r.tier) * 12; },
};
Cookbook.build();

// —— 節慶當天早上：街坊教做節慶菜 ——
for (const key in FESTIVAL_RECIPES) {
  const f = FESTIVAL_RECIPES[key], [m, dd] = key.split('-').map(Number);
  let D = null;
  for (let d = 1; d <= 120; d++) if (State.month(d) === m && State.dom(d) === dd) { D = d; break; }
  if (D == null) continue;
  let sc = false;   // 這一次演的是不是那一段劇情（scene），不是只有一句
  const def = { id: 'fest_rcp_' + f.rid, day: D, until: D, cond: () => !G.recipes[f.rid] || !!(f.scene && f.scene()),
    lines: () => { const s = f.scene && f.scene(); sc = !!s; return [...(s || [['narr', f.line]]), ...(G.recipes[f.rid] ? [] : [['narr', `學會了節慶菜「${RECIPE[f.rid].name}」！（${RECIPE[f.rid].cuisine}・${RECIPE[f.rid].cat}・${'★'.repeat(RECIPE[f.rid].tier)}）`]])]; },
    // v150：演了那一段劇情才有劇情裡的獎品（prize，例如元宵燈謎的悟道丹）；記一筆旗標，原本另外演的那一段（v56exp 的元宵燈謎）就不再演
    //   v196：Fest196.played 記今天演過，下一段劇情開頭才知道要寫「回到客棧以後」
    now: () => { if (sc) { Fest196.played = 'fest_rcp_' + f.rid + ':' + G.day; Fest197.done(f.rid); } if (sc && f.prize) { f.prize(); G.dungeon.flags['festPrize_' + f.rid] = true; } },
    // 2026-12-18：學會移到對話演完以後（after）。原本在 now（對話開始前）就學會，「學會新菜」的通知比街坊教你的對話先跳出來
    after: () => { if (!G.recipes[f.rid]) State.learn(f.rid); } };
  const at = f.before ? STORY_DAYS.findIndex(e => e.id === f.before) : -1;   // v149：同一天早上要先演的，插在那一段前面
  if (at >= 0) STORY_DAYS.splice(at, 0, def); else STORY_DAYS.push(def);
}

// —— 研發只做得出「研發」類的菜；其他菜會提示要去哪裡學 ——
State.research = function (ids) {
  for (const id of ids) if ((G.stock[id] || 0) < 1) return { ok: false, msg: '食材不足。' };
  ids.forEach(id => G.stock[id]--);
  const set = [...new Set(ids)].sort().join(',');
  const match = RECIPES.find(r => Object.keys(r.ing).sort().join(',') === set);
  if (match) {
    if (G.recipes[match.id]) return { ok: false, known: true, msg: `做出了「${match.name}」，不過這道菜你早就會了。` };
    if (!Cookbook.canTry(match)) return { ok: false, msg: `味道很像某道名菜，可是好像還少了一點訣竅……（這道${match.cuisine}的${match.cat}，要靠「${Cookbook.text(match.id)}」才學得會）` };
    State.learn(match.id);
    return { ok: true, rid: match.id, msg: `成功研發出新菜「${match.name}」（${match.cuisine}）！` };
  }
  const chosen = new Set(ids);
  const unknown = RECIPES.filter(r => !G.recipes[r.id] && Cookbook.canTry(r));
  if (unknown.find(r => [...chosen].every(k => r.ing[k]))) return { ok: false, msg: '味道不錯，但總覺得還少了一味……' };
  if (unknown.find(r => Object.keys(r.ing).every(k => chosen.has(k)))) return { ok: false, msg: '味道太雜了，也許該少放一兩樣東西。' };
  return { ok: false, msg: U.pick(['一鍋黑漆漆的……這是什麼？', '阿蓮默默把這盤菜倒掉了。', '連後院的狗都不吃。', '味道……很有創意。']) };
};
// 傳聞只講研發得出來的菜
State.makeRumor = function () {
  const m = State.month();
  const maxT = m >= 8 ? 5 : m >= 5 ? 4 : 3;
  const unknown = RECIPES.filter(r => !G.recipes[r.id] && r.tier <= maxT && (Cookbook.ok(r, 'research') || Cookbook.ok(r, 'isle') || Cookbook.ok(r, 'explore')) && !G.rumors.some(x => x.rid === r.id));
  if (!unknown.length) return null;
  const r = U.pick(unknown);
  const names = Object.keys(r.ing).map(k => INGREDIENTS[k].name);
  const texts = [
    `聽說把${names.join('、')}放在一起料理，味道特別好。`,
    `一位老饕說：「${names.join('配')}，那才叫人間美味！」`,
    `${CUISINES[r.cuisine].region}有道菜用了${names.join('和')}，名叫「${r.name}」。`,
  ];
  const rumor = { rid: r.id, text: U.pick(texts) };
  G.rumors.push(rumor);
  return rumor;
};
// 少數直接給菜譜的奇遇：只從「夜間探索」類抽
State.learnRandom = function (maxTier, cuisine, minTier = 1) {
  const pool = RECIPES.filter(r => !G.recipes[r.id] && Cookbook.ok(r, 'explore') && r.tier <= maxTier && r.tier >= minTier && (!cuisine || r.cuisine === cuisine || (cuisine === '仙膳' && r.xian)));   // v25：改分到各地菜系的仙材菜（r.xian），指名要仙膳時也抽得到
  if (!pool.length) return null;
  const top = Math.max(...pool.map(r => r.tier));   // v14：先給還沒學會的最高星菜（打倒玄尾妖狐必得蟠桃仙宴），全收集才排得出計畫
  const r = U.pick(pool.filter(r => r.tier === top));
  State.learn(r.id);
  return r;
};
// 祕境裡看到、聽到一道菜要放什麼：先講「夜間探索」的菜，都講過了才講其他研發得出來的。記成傳聞，回傳那道菜
State.tellRandom = function (maxTier, cuisine, minTier = 1) {
  const pool = (k) => RECIPES.filter(r => Cookbook.ok(r, k) && Cookbook.fresh(r) && r.tier <= maxTier && r.tier >= minTier && (!cuisine || r.cuisine === cuisine || (cuisine === '仙膳' && r.xian)));
  const ex = pool('explore'), L = ex.length ? ex : pool('research');
  return L.length ? Cookbook.tell(U.pick(L)) : null;
};
// 劇情裡隨機送的方子：不拿固定獎勵的菜
(function () {
  const base = Layers.below('Story.learnRandom', 'cookbook', Story);
  Layers.add('Story.learnRandom', 'cookbook', function (filter) { return base.call(Story, (rid) => Cookbook.loose(rid) && filter(rid)); }, Story);
})();
// 書肆、行商：只賣「書肆・行商」類的菜譜卷
(function () {
  const base = Layers.below('State.rollMarket', 'cookbook', State);
  Layers.add('State.rollMarket', 'cookbook', function () {
    base.apply(State, arguments);
    const m = G.market; if (!m) return;
    const mon = State.month();
    const pool = RECIPES.filter(r => !G.recipes[r.id] && Cookbook.ok(r, 'shop'));
    // 書肆：每月輪替三卷；六月以前只賣三星以下
    const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, mon * 131);
    m.shopScrolls = pool.filter(r => r.tier <= (mon >= 6 ? 4 : 3)).sort((a, b) => hash(a.id) - hash(b.id)).slice(0, 3).map(r => ({ rid: r.id, price: 120 + r.price * 3 }));
    // 行商：偶爾帶一兩卷珍本（三星以上）
    m.scrolls = [];
    if (m.merchant) {
      const rare = pool.filter(r => r.tier >= 3 && r.tier <= (mon >= 6 ? 4 : 3) && !m.shopScrolls.some(s => s.rid === r.id));
      U.shuffle(rare).slice(0, mon >= 6 ? 2 : 1).forEach(r => m.scrolls.push({ rid: r.id, price: 80 + r.tier * r.tier * 60 }));
    }
  }, State);
})();
