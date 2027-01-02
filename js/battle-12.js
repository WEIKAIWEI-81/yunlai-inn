// 雲來客棧｜戰鬥 12（合併檔；由 battle-11.js 滿了以後開的）

// ===== [v245item] 隱藏祕境的東西：八樣食材、八件古玩、八件飾品 =====
// 用途：只有隱藏祕境拿得到。食材在裡面搜得到（一般的行商、商隊不賣），古玩是每一座的結局留下來的，飾品是打倒首領得到的
//  ・圖示在 art-10.js 的 v245hideicon。飾品寫 arenaOnly，商店、冶煉、頭目和異種的掉落都不會挑到；古玩加進 LOOT52_NOCURIO，別的頭目不會掉
Object.assign(INGREDIENTS, {
  fengcha:     { name: '藏鋒茶芽', price: 150, rare: true, xian: true, h245: 'ha' },
  yunrong:     { name: '雲茸',     price: 140, rare: true, xian: true, h245: 'hb' },
  xiyuanou:    { name: '戲園蓮藕', price: 130, rare: true, xian: true, h245: 'hc' },
  yueyagua:    { name: '月牙甜瓜', price: 150, rare: true, xian: true, h245: 'hd' },
  guidengjiao: { name: '鬼燈椒',   price: 160, rare: true, xian: true, h245: 'he' },
  yuegonggui:  { name: '月宮金桂', price: 180, rare: true, xian: true, h245: 'hf' },
  dongcangmi:  { name: '冬藏蜜',   price: 160, rare: true, xian: true, h245: 'hg' },
  chennianrou: { name: '陳年臘肉', price: 170, rare: true, xian: true, h245: 'hh' },
});
Object.assign(CURIOS, {
  h245_qiao: { name: '空劍鞘',         value: 1600, unique: true, desc: '裡面沒有劍，倒出來是幾片炒過頭的茶葉。名牌上寫著「桃溪，孫采薇的男人」。' },
  h245_yuan: { name: '寫了字的風箏',   value: 1600, unique: true, desc: '「青石村，五十六戶，斷糧十二日。」「糧」字有一點，墨色比較新。最下面後來補了三個字，「收到了」。' },
  h245_piao: { name: '三十年的票根',   value: 1700, unique: true, desc: '背面蓋著一個紅印子，寫著「全滿」。' },
  h245_ling: { name: '啞駝鈴',         value: 1700, unique: true, desc: '裡面塞滿了沙子，搖不出聲音。艾山說，它響了二十年，讓它睡。' },
  h245_dang: { name: '一張當票',       value: 1800, unique: true, desc: '當的東西寫著「硯兒」，價錢寫著「再找一天」。兩行都用紅筆劃掉了，最後一筆多拖了一道小尾巴。' },
  h245_jiu:  { name: '搗藥小臼',       value: 1800, unique: true, desc: '只有手掌大，湊近了還聞得到紅豆和桂花的味道。' },
  h245_tao:  { name: '冬眠谷的封條',   value: 1900, unique: true, desc: '半張黃紙，寫著「開春啟封」，蓋著半個太清仙盟的印。旁邊有人用炭補了兩個字，「已啟」。' },
  h245_qian: { name: '舊年號的壓歲錢', value: 1900, unique: true, desc: '用紅線穿著的一枚銅錢，上面的年號早就沒有人用了。有人把它壓在枕頭底下，等一個孩子回來過年。' },
});
['h245_qiao', 'h245_yuan', 'h245_piao', 'h245_ling', 'h245_dang', 'h245_jiu', 'h245_tao', 'h245_qian'].forEach((k, i) => { LOOT52_NOCURIO.push(k); CURIOS[k].h245 = 'h' + 'abcdefgh'[i]; });
const TRINK245 = {
  chasui:       { name: '茶染劍穗',     wu: 90, per: 40, fx105: { crit2: 0.15 }, lore: '用老茶湯染了一千遍的穗子，繫上去以後，拔劍的手會先慢下來，再快起來。' },
  fengxian:     { name: '九股風箏線',   agi: 120, fx105: { dodge: 0.05 }, lore: '九股絲線搓成的一股，當中夾著一截紅頭繩。風再大，也沒有斷過。' },
  banzhui:      { name: '班主扇墜',     ling: 110, fx105: { group: 0.1 }, lore: '班主謝幕的時候，從扇子上解下來的。' },
  shenzhu:      { name: '蜃珠',         ling: 90, def: 60, fx105: { skCut: 0.12 }, lore: '對著光看，裡面有一座城，城門開著。數來數去，都找不到人。' },
  yinchengtuo:  { name: '銀秤砣',       wu: 80, per: 60, fx105: { exec: { hp: 0.3, mul: 1.15 } }, lore: '秤過很多人的名字，現在只拿來壓紙。' },
  yutuchu:      { name: '玉兔杵墜',     ling: 80, hp: 10, fx105: { heal: 0.15 }, lore: '小小一根玉杵，敲在碗邊，聲音很好聽。' },
  xiongnuan:    { name: '熊絨暖手筒',   def: 80, hp: 14, fx105: { regen: 0.02 }, lore: '老熊換毛的時候掉下來的絨毛縫的，手一伸進去就想睡。' },
  niantongling: { name: '年獸銅鈴',     wu: 70, def: 50, fx105: { shield: 0.1 }, lore: '掛在年獸脖子上的鈴鐺。響一聲，就是一年。' },
};
Object.keys(TRINK245).forEach((id, i) => { TRINKETS[id] = Object.assign({ tier: 4, unique: true, arenaOnly: true, h245: 'h' + 'abcdefgh'[i], id }, TRINK245[id]); });

// ===== [v245hideboss] 隱藏祕境的八隻首領：能力、屬性、招式、小兵、台詞、獎勵 =====
// 用途：白眉老猿、萬言紙鳶、千面班主、望海老蜃、稱骨掌櫃、吞月金蟾、眠山老熊、年獸。造型在 art-10.js（BOSS57.T），等級、生命跟著開路那天的隊伍走（下面的 Hide245）
//  ・能力用 Mon245.add 登記（battle-11），頭目才有的幾張表在 BOSS245 裡一起寫：
//    mi 頭目特性的名字和說明（d.mechInfo）、adds 帶的小兵、ab 小兵幫頭目做什麼、move 第二輪起的殺招、ph 第二階段、fury 打太久的那句話、bgm 借哪一首頭目曲、aura 光的顏色、tk 飾品、gift 給的東西
Mon245.add({
  whiteape: { name: '白眉老猿', form: 'ape245', boss: true, mech: 'double', L: 78, tags: ['beast'], el: 'mu', res: { huo: 120, jin: 110, mu: 70 }, hp: 1, atk: 1.2, def: 1.05, voice: ['tanuki'],
    sk: [['枯枝代劍', 0], ['千鞘齊鳴', 1]],
    pal: { o: '#20160f', a: '#8c8274', b: '#665c50', c: '#b4aa98', l: '#7c9c48', h: '#dcb89c', k: '#6c4a30', K: '#5c2c2c', Y: '#e0b448', y: '#c89838', r: '#a83830', g: '#3c6450', e: '#f0c860', w: '#fbf8f0' },
    info: '守著老茶樹的老猿，眉毛長得垂到胸口。炒茶是跟一位劍客學的，劍也是。茶年年都炒過頭，劍倒是一天也沒有生疏。' },
  gloomkite: { name: '萬言紙鳶', form: 'gloomkite245', boss: true, mech: 'evade', L: 78, tags: ['sprite'], el: 'mo', res: { xian: 130, huo: 125, mo: 60 }, hp: 1, atk: 1.2, voice: ['wind'],
    sk: [['斷線倒栽', 0], ['萬言掃雲', 1]], st: 'weak',
    pal: { o: '#0c0c18', a: '#3c3c5c', b: '#28283f', c: '#70708c', d: '#a8a8c0', i: '#565478', t: '#f4f4fc', k: '#8c7c68', y: '#c8a040', r: '#a83c50', g: '#3c6c70', e: '#ff5040', w: '#dcdce8' },
    info: '一百年來沒有人回的狀子，在風眼裡黏成了一隻大風箏。聽到有人出聲，它就翻出一塊空白的紙，推到那個人面前。' },
  facemaster: { name: '千面班主', form: 'facemaster245', boss: true, mech: 'enrage', L: 88, tags: ['ghost'], el: 'shui', res: { jin: 130, tu: 115, shui: 65 }, hp: 1, atk: 1.15, voice: ['mask'],
    sk: [['變臉', 0], ['滿堂彩', 1]], st: 'weak',
    pal: { o: '#1a1014', a: '#4c3470', b: '#33224e', c: '#e8dcc0', h: '#ecc8a8', k: '#2c2430', Y: '#e0b048', y: '#f0c038', r: '#c83838', g: '#2c8c6c', e: '#ffe880', w: '#f8f4ec' },
    info: '水上戲台的班主，臉上疊著十幾張面具。班子裡少了一個演惡霸的，他就自己補上。最後一折要打一場，他一個人兩頭跑，跑破了九雙鞋。' },
  oldclam: { name: '望海老蜃', form: 'oldclam245', boss: true, mech: 'armor', L: 88, tags: ['aquatic', 'sprite'], el: 'shui', res: { jin: 130, tu: 120, shui: 60, huo: 85 }, hp: 1, atk: 1.15, def: 1.1, voice: ['bloop'],
    sk: [['合殼', 0], ['吐樓', 1]],
    pal: { o: '#1c1c2c', a: '#8c7ca0', b: '#665a80', h: '#c0b0c8', k: '#4c4464', K: '#4c2038', r: '#d88098', R: '#f0b0b8', p: '#fff4f8', t: '#ffffff', e: '#ffd890', w: '#f4f4fc', A: '#c8a0c0', B: '#a8a8d0', Y: '#f0c890', g: '#3c7c6c', G: '#70a888' },
    info: '從前這片沙漠是海。海走的那天，牠睡著了。醒來以後，牠把記得的一口一口吐出來，沙上就浮出一座城，城裡有水，有船，也有碼頭。' },
  bonekeeper: { name: '稱骨掌櫃', form: 'bonekeeper245', boss: true, mech: 'reflect', L: 92, tags: ['ghost'], el: 'mo', res: { xian: 130, huo: 115, mo: 55 }, hp: 1, atk: 1.15, voice: ['rattle'],
    sk: [['秤桿點命', 0], ['鬼錢如雨', 1]], st: 'weak',
    pal: { o: '#10141a', a: '#2c5058', b: '#1c363e', c: '#3c3044', h: '#e8e4d0', k: '#7c5838', K: '#20222c', Y: '#e0b850', r: '#c04040', e: '#70ffd0', w: '#ffffff' },
    info: '鬼市當鋪的掌櫃，一桿長秤，一把算盤，專收人記得的事。收進抽屜的，客人自己就忘了。牆上最頂上那一格貼著一張紙條，寫的是「掌櫃的名字」。' },
  moontoad: { name: '吞月金蟾', form: 'moontoad245', boss: true, mech: 'none', L: 92, tags: ['beast', 'sprite'], el: 'xian', res: { mo: 130, mu: 115, xian: 60 }, hp: 1.1, atk: 1.2, voice: ['rumble', 'water'],
    sk: [['長舌捲月', 0], ['撐天蛙鳴', 1]],
    pal: { o: '#2c1c0c', a: '#d89c30', b: '#a06c1c', h: '#f4dca0', k: '#7c4c14', K: '#5c1828', y: '#f8d058', m: '#fff0b0', w: '#fffdf0', r: '#d85868', e: '#ffe078', g: '#3c6c40', G: '#78a850' },
    info: '住在月池裡的金蟾，肚子鼓得跟滿月一樣圓，裡面還透著光。牠替兔子嚐了三千年的苦藥，第一次吃到甜的，就停不下來了。' },
  oldbear: { name: '眠山老熊', form: 'oldbear245', boss: true, mech: 'enrage', L: 102, tags: ['beast'], el: 'tu', res: { mu: 130, huo: 115, tu: 65 }, hp: 1, atk: 1.15, def: 1.05, voice: ['roar'],
    sk: [['一掌裂石', 0], ['搖山一吼', 1]],
    pal: { o: '#1a1210', a: '#6c5040', b: '#4c382c', h: '#b89878', k: '#4c3420', K: '#2c1c1c', g: '#3c6c38', G: '#70a04c', r: '#c05040', e: '#ffd060', p: '#c8e8ff', w: '#f8f4e8' },
    info: '背上長滿青苔、還長了一棵小松樹的老熊，坐著不動就是一座小山。谷裡的靈獸全都睡著了，只有牠二十年沒有閉過眼睛，天天一張床一張床走過去，聽牠們還有沒有氣。' },
  nianbeast: { name: '年獸', form: 'nian245', boss: true, mech: 'double', L: 102, tags: ['beast', 'fire'], el: 'huo', res: { shui: 130, tu: 115, huo: 55 }, hp: 1, atk: 1.15, voice: ['roar', 'fire'],
    sk: [['撞門', 0], ['歲歲年年', 1]],
    pal: { o: '#200c10', a: '#b83430', b: '#7c2028', c: '#ffb040', h: '#f0d0a0', k: '#8c5c20', K: '#3c1820', Y: '#e8b848', y: '#f8c840', r: '#f06830', R: '#8c1c28', e: '#fff080', B: '#a8d0ff', w: '#ffffff' },
    info: '一身紅毛、脖子上掛著銅鈴的大獸，牠走過去，一年就過去了。很久以前有人求牠等一等，牠就繞著村子的廣場走，每次走到村口就回頭，一直走到現在。' },
});

const BOSS245 = {
  // 打倒首領：名聲、飾品、食材、丹藥（二周目起換好一點的）、魄（heaven 的深層頭目也是這樣給）
  reward: (id) => (x) => {
    const B = BOSS245.T[id], ng = Cycle.ng(), first = !Hide245.won(id);
    x.rep(120); x.potion(ng ? 'elixir' : 'pill', 1); x.item(B.ing, 3);
    const got = [`${INGREDIENTS[B.ing].name} ×3`, `${POTIONS[ng ? 'elixir' : 'pill'].name} ×1`, '名聲 +120'];
    if (!(G.trinkets || []).includes(B.tk) && !State.joined().some((c) => G.companions[c].acc === B.tk)) { Gear.give('trinket', B.tk, true); got.unshift(`飾品「${TRINKETS[B.tk].name}」`); }
    else { x.money(800); got.push('800 文'); }
    const a = Hide245.areaOf(id), r = !Hide245.story(a) && RECIPE[Hide245.DISH[a]];   // 沒有專屬任務的時候，菜譜在這裡給（有任務的在結局給）
    if (r && !G.recipes[r.id]) { State.learn(r.id); got.push(`菜譜「${r.name}」`); }
    Hide245.beat(id, first);
    return [`（獲得${got.join('、')}）`];
  },
  // A 每一輪攻擊的倍率、soft 比較好打穿幾倍（BOSS117.SOFT），2027-01-01 用全戰鬥模擬器調過（隊伍比起點高五級，大約贏一半）
  T: {
    whiteape: { A: { 1: 0.82, 2: 0.82, 3: 1.05, 4: 1.39 }, ing: 'fengcha', tk: 'chasui', song: '白眉老猿', syn: 'swordsoul', aura: '#f0d890', adds: ['teamonkey', 'sheathling'], ab: ['cheer', '折了一根茶枝丟給%s'], sk: '敲鞘喚猴',
      mi: { name: '快枝', tip: '白眉老猿的樹枝快得只看得見影子，每回合會打兩下。' }, fury: '這碗要涼了。快走。',
      move: { name: '千鞘歸一', kind: 'pierce', look: '樹上的鞘一把接一把響了起來。老猿把樹枝收到腰間，膝蓋彎了下去。', desc: '用樹枝使出那位劍客最得意的一劍，護體也擋不住，被刺中的人有一陣子放不出招式。', icon: ['m_onesword', ['#c8a060', '#5c3a1c', '#fff4d0']] },
      ph: { tf: '把鬍子往肩後一甩，從樹上摘下一把劍，拔了出來', line: '他說，不准再拿劍。……他在路上，看不到。', aura: { k: ['blade', 'spark'], c: ['#f0d890', '#5c7c3c', '#ffffff'] } },
      talk: {
        enc: ['來拿劍的，出去。'], start: ['再走一步，就打。', '後面，沒有東西。不准看。', '水還沒開。先打完。'],
        hurt: ['唔。手，很穩。', '這一下，像他。'], rage: ['不准看後面！', '（老猿一拍樹幹，滿樹的鞘都響了）'], low: ['再，擋一下。再一下。', '（牠退到樹根前面，還是不肯讓開）'],
        charge: ['（牠把樹枝橫在膝蓋前面，閉上眼睛）'], stun: ['（手一抖，茶碗掉在地上）'], evade: ['急什麼。'], summon: ['小的們，茶先放下。'],
        die: ['……好。不擋了。'], flee: ['下次，別再來了。'] } },
    gloomkite: { A: { 1: 0.7, 2: 0.7, 3: 1.08, 4: 1.68 }, ing: 'yunrong', tk: 'fengxian', song: '萬言紙鳶', syn: 'qianhui', aura: '#9c98e0', adds: ['papswallow', 'centikite'], ab: ['poison', '沾到了舊紙上的毒墨！'], sk: '收線',
      mi: { name: '無根之風', tip: '萬言紙鳶全是紙做的，刀劍還沒碰到，風就先把它帶開了。' }, fury: '『不等了。』『不等了！』',
      move: { name: '萬言壓身', kind: 'curse', look: '幾百張狀子上的字一個一個亮了起來，開始往你們身上貼。', desc: '一百年沒有人收的狀子全貼到你們身上，被貼到的人有一陣子放不出招式。', icon: ['m_萬言掃雲', ['#a8a0e8', '#6c64a8', '#ffffff']] },
      ph: { tf: '胸口那塊空白裂開了，底下露出一層又一層更舊的紙', line: '『等一下。』『等一下。』『再等一下。』', aura: { k: ['mist', 'wisp', 'shard'], c: ['#9c98e0', '#2c2848', '#f0f0ff'] } },
      talk: {
        enc: ['『是來回話的嗎？』'], start: ['『大人在忙。』', '『放著就好。』', '『求大人開倉。』'],
        hurt: ['（一張紙掉下來，上面寫著「求大人看一眼」）', '（竹骨斷了一根，它拿舊線纏兩圈，又撐了起來）'], rage: ['『呈上去了！』『呈上去了！』', '『小孩子不要吵！』'], low: ['『有沒有人，在看？』'],
        charge: ['（幾百張紙全往後收，收成了細細的一束）'], stun: ['（線纏住了，在半空中轉圈）'], evade: ['（翻了個身，從刀口旁邊飄過去）'], summon: ['（遠處的樹林裡，又飛起來了幾隻）'],
        die: ['（風停了。紙一張一張鬆開來）'], flee: ['『明天再來。』'] } },
    facemaster: { A: { 1: 0.71, 2: 0.71, 3: 1.42, 4: 1.23 }, ing: 'xiyuanou', tk: 'banzhui', song: '千面班主', syn: 'qianhui', aura: '#e0a8ff', adds: ['shadowwu', 'sleeverobe'], ab: ['heal', '替%s補上一張新的臉'], sk: '催場',
      mi: { name: '越唱越急', tip: '戲唱得越久，千面班主的鑼鼓就越急，攻擊力也跟著往上加。' }, fury: '鼓皮要打破了！快，把這一折打完！',
      move: { name: '大軸', kind: 'storm', hits: 6, mul: 0.43, verb: '換上一張臉打了過來', verb2: '又換了一張臉打過來', look: '鑼鼓越敲越快，他手上一次拿起了六張臉。', desc: '一口氣演完六個人的戲，每一張臉都要打上一下。', icon: ['m_manymasks', ['#e0b048', '#4c3470', '#ffffff']] },
      ph: { tf: '把臉上的面具一張一張摘下來，底下還是面具', line: '鑼鼓不准停！後面還有人沒有走！', aura: { k: ['wisp', 'bubble', 'spark'], c: ['#e0a8ff', '#3894cc', '#fff4c0'] } },
      talk: {
        enc: ['客官請坐，好戲這就開場。'], start: ['這一折，叫「惡霸攔江」。', '扮惡霸的那位，回去背他娘了。本班主替他。', '鑼鼓，起！'],
        hurt: ['好！這一下才像打架！', '（臉上裂了一張，他換了下一張）'], rage: ['不夠狠！船夫哪有這樣手軟的！', '（戲台底下的水，跟著鑼鼓一起跳）'], low: ['這張臉……是誰的來著……'],
        charge: ['（他走了一個圓場，站到戲台正中央）'], stun: ['（忘詞了）'], evade: ['這一步，戲裡有的。'], summon: ['跑龍套的，上！'],
        die: ['好。這一折……打完了。'], flee: ['客官慢走，明晚請早。'] } },
    oldclam: { A: { 1: 0.95, 2: 0.95, 3: 0.95, 4: 1.45 }, soft: { 1: 1.9, 2: 1.9, 3: 1.9, 4: 1.5 }, ing: 'yueyagua', tk: 'shenzhu', song: '望海老蜃', syn: 'xiadragon', aura: '#d0b8f0', adds: ['sandfennec', 'glassscorp'], ab: ['heal', '吐了一口霧蓋在%s身上'], sk: '影子市集',
      mi: { name: '千年老殼', tip: '老蜃的殼很厚，刀劍很難打進去。殼被敲開以後，過幾回合又會合起來。', brk: '，殼被撬開了一條縫', re: '%s把殼又合了起來。' }, fury: '天要亮了。……再陪吾坐一會兒。',
      move: { name: '海市重樓', kind: 'ward', rounds: 3, look: '牠張開殼，吐出好長好長的一口氣，城門、城牆一層一層升了起來。', desc: '一座城擋在牠前面，打上去的力道會被吃掉一大半；樓蓋好以後整座壓下來，牠自己也補回一些生命。', icon: ['m_吐樓', ['#d0b0f0', '#9080c0', '#fff4d0']] },
      ph: { tf: '把殼完全打開了，裡面亮著一顆很大的珠子', line: '海走了，船走了。汝等，也要把他們帶走麼？', aura: { k: ['mirage', 'mist', 'bubble'], c: ['#e8c8f0', '#8c7ca0', '#ffe8c0'] } },
      talk: {
        enc: ['渴不渴？喝一口吧。'], start: ['不要吵。吾還沒有睡醒。', '吾記得，這裡的水，有三十丈深。', '留下來。這裡，什麼都有。'],
        hurt: ['殼，裂了一點。不礙事。', '（一陣霧從殼縫裡漏出來，城牆淡了一角）'], rage: ['不准醒！誰都不准醒！', '（整座城晃了一下，又站穩了）'], low: ['霧……快不夠了……'],
        charge: ['（牠深深吸了一口氣，四周的沙都往牠那裡流）'], stun: ['（殼夾到了自己）'], evade: ['汝打中的，是影子。'], summon: ['來客人了。'],
        die: ['……有水的聲音。'], flee: ['不喝水也好。外面，很渴的。'] } },
    bonekeeper: { A: { 1: 0.66, 2: 0.54, 3: 0.92, 4: 0.85 }, ing: 'guidengjiao', tk: 'yinchengtuo', song: '稱骨掌櫃', syn: 'ferrylord', aura: '#70ffd0', adds: ['paperlad', 'hungryghost'], ab: ['cheer', '往%s的秤盤裡添了一錠鬼銀'], sk: '催債',
      mi: { name: '銀貨兩訖', tip: '稱骨掌櫃什麼都要算清楚，被刀劍拳腳打中的時候，會把一部分傷害退回來。', refl: '被他照價退了回來' }, fury: '天快亮了，本號要打烊。各位的帳，一次結清！',
      move: { name: '骨重三錢', kind: 'drain', look: '他把長秤舉過頭頂，秤盤裡浮出你們的影子。', desc: '把全隊放上秤盤，秤走大家的生命力，補到自己身上。', icon: ['m_秤桿點命', ['#c4d0dc', '#70ffd0', '#f0d880']] },
      ph: { tf: '撕掉了身上的長衫，底下是一副用當票糊起來的骨架', line: '忘了有什麼不好！老夫當年，第一個當的就是自己！', aura: { k: ['pages', 'flame', 'mist'], c: ['#70ffd0', '#1c5a56', '#f0d880'] } },
      talk: {
        enc: ['客官要當什麼？名字、樣子，還是最想念的那一個人？'], start: ['當掉了，就不痛了。', '汝的骨頭，三兩七錢。心事，倒有八斤。', '秤桿翹起來，帳就定了。'],
        hurt: ['壞了本號的東西，照價賠。', '（掉了一根肋骨，他撿起來秤了秤，放進抽屜）'], rage: ['老夫是在做好事！', '（牆上幾千個小抽屜一起打開，又一起關上）'], low: ['帳……對不上了……'],
        charge: ['（他撥了一下算盤，聲音停在最後一顆珠子上）'], stun: ['（秤砣掉在自己的腳上）'], evade: ['差一錢，差一錢。'], summon: ['夥計，送客。'],
        die: ['老夫……叫什麼來著……'], flee: ['想清楚了，隨時再來。'] } },
    moontoad: { A: { 1: 1.05, 2: 1.11, 3: 1.16, 4: 0.79 }, ing: 'yuegonggui', tk: 'yutuchu', song: '吞月金蟾', syn: 'skywolf', aura: '#fff0a0', adds: ['herbrabbit', 'osmansprite'], ab: ['heal', '把嘴裡的月光分了一口給%s'], sk: '招月影',
      mi: { name: '滿腹月光', tip: '吞月金蟾的肚子裡都是月光，每隔幾回合就會整個吐出來。' }, fury: '嗝。……裝不下了。全都吐給{你}們！',
      move: { name: '吐月', kind: 'blast', look: '牠的肚子越來越亮，亮得看得見裡面有一個彎彎的影子。', desc: '把肚子裡的月光一口氣吐出來，照到的人之後幾回合身上還會一直發冷。', dot: '月光還冷冷地照在身上', col: '#c8d8ff', icon: ['m_eclipse', ['#fff0a0', '#6c4c14', '#ffffff']] },
      ph: { tf: '的肚子脹得更大了，池子裡的月亮又少了一塊', line: '苦的，吾吃了三千年。甜的，再讓吾吃一口。……嗝。', aura: { k: ['bubble', 'ring', 'spark'], c: ['#fff0a0', '#a06c1c', '#ffffff'] } },
      talk: {
        enc: ['嗝。……還有誰在想誰？'], start: ['聞到了。汝等身上，也有甜的。', '別走，讓吾再吃一口。', '每天早上，都有一碗。今天的，還沒有來。'],
        hurt: ['（打了一個嗝，吐出一小片月光）', '肚子……不要打肚子……'], rage: ['還要！再多一點！', '（池子裡的水整個鼓了起來）'], low: ['好撐……好撐啊……'],
        charge: ['（牠的腮幫子鼓得跟月亮一樣圓）'], stun: ['（舌頭打結了）'], evade: ['（撲通一聲，跳進水裡又冒出來）'], summon: ['兔子，再搗一臼來！'],
        die: ['嗝——！……啊，輕了。'], flee: ['走了也好。甜的，帶回去吧。'] } },
    oldbear: { A: { 1: 0.88, 2: 0.63, 3: 0.95, 4: 0.88 }, ing: 'dongcangmi', tk: 'xiongnuan', song: '眠山老熊', syn: 'lavagolem', aura: '#ffd888', adds: ['sleepbadger', 'dozeshroom'], ab: ['cheer', '翻了個身，把%s吵得更清醒'], sk: '叫來夢遊的',
      mi: { name: '二十年沒有睡', tip: '老熊熬了二十年，脾氣一回合比一回合大，攻擊力也會一直往上加。' }, fury: '（牠兩隻手一起抓住自己的頭，吼得整座山都在掉石頭）',
      move: { name: '搖山', kind: 'blast', look: '牠站了起來，頭頂到了洞頂，石頭開始一顆一顆往下掉。', desc: '整個身體往地上一坐，石頭砸向全隊，被砸到的人之後幾回合還會一直發疼。', dot: '被石頭砸到的地方還在發疼', col: '#d8b070', icon: ['m_slam', ['#c89860', '#4c3420', '#fff0c0']] },
      ph: { tf: '背上的小松樹整棵抖了起來，眼睛紅得像兩塊炭', line: '（牠吼到一半停下來，回頭聽了聽那幾張床，才把剩下的吼完）', aura: { k: ['ember', 'mist', 'spark'], c: ['#ffd888', '#6c4020', '#c8f0a0'] } },
      talk: {
        enc: ['（洞的最裡面亮起兩隻眼睛，紅的）'], start: ['（吼——！）', '（牠的耳朵一直往後轉，在聽那幾張床）', '（牠聞了聞你們，又聞了一次）'],
        hurt: ['（牠退了半步，先回頭看了看後面的床）', '（青苔掉了一塊，牠看都沒看）'], rage: ['（牠一掌拍在地上，睡著的野獸全都跳了一下）'], low: ['（牠的眼皮一直往下掉，又硬撐開來）'],
        charge: ['（牠吸了一口氣，滿地的乾草都往牠那邊跑）'], stun: ['（牠站著睡著了一下子）'], evade: ['（牠晃了一下，剛好沒有打到）'], summon: ['（牠一吼，幾隻閉著眼睛的獾搖搖晃晃地走了過來）'],
        die: ['（牠坐了下來，靠著牆，一隻手還擋在床的前面）'], flee: ['（牠沒有追，又走回第一張床，把耳朵貼了下去）'] } },
    nianbeast: { A: { 1: 1.11, 2: 0.98, 3: 1.69, 4: 1.3 }, ing: 'chennianrou', tk: 'niantongling', song: '年獸', syn: 'wargeneral', aura: '#ffb060', adds: ['crackerling', 'doorgod'], ab: ['cheer', '在%s旁邊放了一串鞭炮'], sk: '叫門',
      mi: { name: '一年兩次', tip: '年獸撞完一次門，馬上又會撞第二次，每回合都會打兩下。' }, fury: '（銅鈴響得很急，天邊已經開始發白）',
      move: { name: '爆竹除舊', kind: 'storm', hits: 6, mul: 0.43, verb: '踩過來的地方炸開了一團火', verb2: '又炸開了一團火', look: '牠用後腳在鹽地上刨了刨，腳底下開始冒火星。', desc: '在廣場上來回狂奔，踩過的地方都會炸開，打在隊伍各處。', icon: ['m_噼啪連響', ['#f05840', '#a02c24', '#fff4c0']] },
      ph: { tf: '全身的紅毛都豎了起來，每一根毛尖上都點著一點火', line: '（銅鈴響了十二下。牠回頭看了看那些關著的門，把頭壓得更低）', aura: { k: ['flame', 'ember', 'spark'], c: ['#ffb060', '#b83430', '#fff0d0'] } },
      talk: {
        enc: ['（叮鈴。鹽地上有個比屋子還高的影子，停了下來）'], start: ['（牠看了看每一扇關著的門，低低地吼了一聲）', '（銅鈴一響，屋簷上的鹽掉了一整排）', '（牠往前走了一步，又停下來，看著你們）'],
        hurt: ['（叮鈴，叮鈴，鈴聲亂了）', '（紅毛落在鹽上，一會兒就化成了火星）'], rage: ['（牠仰起頭一吼，門縫裡的光全滅了，又一盞一盞亮起來）'], low: ['（牠的後腳踩到村口的那條線，又趕緊縮了回來）'],
        charge: ['（牠把頭壓低，頭上那支角對準了你們後面那扇大門）'], stun: ['（一串鞭炮在牠耳朵邊響了，牠整隻跳了起來）'], evade: ['（只留下一個冒煙的腳印）'], summon: ['（叮鈴鈴鈴！）'],
        die: ['（牠趴了下來，把頭擱在門檻前面，看著門縫裡的光）'], flee: ['（牠沒有追過來，又走回去，在每一扇門前面聞了聞）'] } },
  },
};
(function () {
  for (const id in BOSS245.T) {
    const B = BOSS245.T[id], d = ENEMIES[id];
    d.h245 = true; d.mechInfo = B.mi; d.aura = B.aura; d.reward = BOSS245.reward(id);
    BOSS117.A[id] = B.A; if (B.soft) BOSS117.SOFT[id] = B.soft;
    if (!MSKI49.GLYPH[B.sk]) MSKI49.GLYPH[B.sk] = ['m_horde'];   // 每一隻自己的圖案在 art-11 [v246icon]
    BOSS55.T[id] = { start: B.adds.slice(), call: B.adds.slice(), sk: B.sk };
    BOSS55.AB[id] = B.ab;
    TALK55[id] = B.talk; TALK55_FURY[id] = B.fury;
    MOVE113[id] = [B.move]; PH113D[id] = { ph: [B.ph] };
    if (B.move.icon) MSKI49.GLYPH[B.move.name] = [B.move.icon[0], 0, B.move.icon[1]];   // 殺招的圖案（battle-11 登記的時候這八隻還沒加進來）
    BOSS_LOOT[id] = () => [`飾品「${TRINKETS[B.tk].name}」`, `${INGREDIENTS[B.ing].name} ×3`, '名聲 +120'];
    // 兵器、防具、飾品照第幾輪給：第一輪三階，第二輪四階，再往後五階
    LOOT52[id] = { get w() { return Math.min(5, 2 + Math.min(3, Cycle.n())); }, get t() { return Math.min(5, 2 + Math.min(3, Cycle.n())); }, get a() { return Math.min(5, 2 + Math.min(3, Cycle.n())); } };
    // 頭目曲：song 是 BGM 資料夾裡的檔名（2027-01-02 起每一位都有自己的曲子）；程式合成的音樂沒有這八首，借 syn 那位頭目的
    const k = 'b_' + id, s = 'b_' + B.syn;
    BGM_BOSS[id] = BGM_TRACKS[k] = B.song; BGM_RESTART.push(k);
    if (SYN_TRACKS[s]) SYN_TRACKS[k] = SYN_TRACKS[s];
  }
})();

// ===== [v245hide] 隱藏祕境：每一輪隨機開兩座，藏在原本的祕境裡，過了季節就合起來 =====
// 用途：作者 2027-01-01「在四季新增一個機制：隱藏祕境」。八座的地圖、妖物、首領、開啟的方法和時間都在這裡；說的話在 story-12.js 的 TALE245，支線也在那裡
//  ・四季各兩座。第一輪只開秋、冬各一座；第二輪起四季隨機挑兩季，一季一座，還沒打倒過首領的先來（Hide245.draw）
//  ・開啟有兩種（way）：
//    map  住客或採集的人說起 → 派人到 gather 那個地方採集，帶回一樣東西 → 帶著它到 hf 那一層找 3～5 次，路就開了
//    camp 住客說起 → 隔兩天，知道怎麼做的夥伴（mate，寫好幾位的挑第一位在的）說要煮什麼 → 帶著他到 hf 那一層坐下來煮，裡面的妖物出來開門。都不在客棧的話，誰去煮都可以
//  ・名聲：照季節，REP 那麼多才找得到路、煮了才有人來開門（作者 2027-01-01「隱藏秘境也新增合理名聲限制」）。開了的不會再關上
//  ・main 這一座的故事是誰的（台詞在 TALE245，可以寫好幾位），辦完那幾位夥伴的好感 +8；ng 第二輪起才開
//  ・專屬任務（作者 2027-01-01「沒有完成對應角色的專屬事件，不會觸發祕境的專屬任務，就只是一個祕境」）：
//    main 的人都在客棧、每一位的專屬支線都做完了（MateQuest.done，上一輪做完的也算），才有任務卡和那一段故事（Hide245.tied → st.tale）
//    不然就是單純的祕境：聽傳聞、找路、走進去、打首領，說的話用 TALE245 的 plain，中間不擋路，也沒有任務卡、古玩、好感
//    先聽了傳聞、甚至路都開了才做完支線的，首領還沒打倒、離關門還夠久（線索拿過的八天，沒有的十二天），就從頭接上那段故事（Hide245.begin）
//  ・鹽村要歸墟開放了才找得到；到了 LATE 那一天還不行，就換成同一季的另一座（Hide245.swap）
//  ・開了以後，站在 hf 那一層，面板上會有「進入隱藏祕境：○○」；出門選地點的時候，也會排在原本那座祕境下面，可以直接去
//  ・三層：第一層、第二層（路被擋住，隔天在客棧想出辦法，再來一次才過得去）、首領
//  ・等級：開路那天，少掌櫃和另外三位最高的人平均幾級，就記下來不再變。第一層 +1、第二層 +5、首領 +10（首領可以超過這一輪的等級上限，一般妖物不行）
//  ・首領的生命照 BOSS117 那條「等級 → 生命」的線（HP），攻擊的倍率在 BOSS117.A
//  ・存檔 G.hide245 = { c 第幾輪, pick 這一輪的兩座, st: { 哪一座: { hear, tale 專屬任務開始, got, map, tip, n, need, open, lv, came, mid, inn, pass, pre, beat, end } 都是哪一天 }, won 打倒過的, alone 打倒過可是還沒看過故事的 }；won、alone 帶到下一輪
const HIDE245 = {
  SEASON: [
    { name: '春天', hear: SD(1, 3),  from: SD(2, 1),  to: SD(3, 10) },
    { name: '夏天', hear: SD(3, 4),  from: SD(4, 1),  to: SD(6, 10) },
    { name: '秋天', hear: SD(6, 1),  from: SD(7, 1),  to: SD(9, 10) },
    { name: '冬天', hear: SD(9, 1),  from: SD(10, 1), to: SD(12, 7) },
  ],
  // 還沒開過的時候圖鑑、模擬器用的參考等級：[第一輪, 第二輪, 第三輪, 第四輪起]，照季節
  LV: [[45, 88, 128, 155], [60, 102, 143, 170], [62, 114, 156, 184], [82, 126, 168, 194]],
  UP: [1, 5, 10],
  // 名聲要多少，裡面的人才肯開門：照季節
  REP: [900, 1800, 2700, 3800],
  // 首領的生命：等級 → 三個人一起打的時候有多少（docs/頭目血量照等級-2026-12-31.md 那條線，兩個人去是三分之二）
  HP: [[40, 1000], [50, 1700], [58, 2760], [64, 3120], [75, 3640], [86, 4090], [98, 4480], [108, 4760], [112, 4900], [118, 5160], [125, 5520], [134, 5890], [143, 6250], [150, 6560], [160, 7010], [168, 7420], [176, 7930], [180, 8250], [186, 8750], [200, 11600], [212, 13200]],
  A: {
    ha: { s: 0, song: '藏鋒茶谷', main: 'sunpo', host: 'river',  hf: 'river', way: 'map',  gather: ['mist'],   boss: 'whiteape',   ing: 'fengcha',     curio: 'h245_qiao' },
    hb: { s: 0, song: '紙鳶雲原', main: 'mo', host: 'tomb',   hf: 'g2',    way: 'map',  gather: ['bamboo'], boss: 'gloomkite',  ing: 'yunrong',     curio: 'h245_yuan' },
    hc: { s: 1, song: '水榭戲園', main: 'ruyan', host: 'river',  hf: 'river', way: 'map',  gather: ['creek'],  boss: 'facemaster', ing: 'xiyuanou',    curio: 'h245_piao' },
    hd: { s: 1, song: '蜃樓綠洲', main: 'aishan', host: 'quarry', hf: 'q4',    way: 'camp', mate: ['aishan'], dish: (r) => r.cuisine === '沙海' || !!r.ing.cumin, foe: 'sandfennec', boss: 'oldclam', ing: 'yueyagua', curio: 'h245_ling' },
    he: { s: 2, song: '中元鬼市', main: ['shenyan', 'moyu'], ng: true, host: 'tomb',   hf: 'g3',    way: 'map',  gather: ['creek'],  boss: 'bonekeeper', ing: 'guidengjiao', curio: 'h245_dang' },
    hf: { s: 2, song: '桂月蟾宮', main: 'tiangu', host: 'fox',    hf: 'f3',    way: 'camp', mate: ['tiangu'], dish: (r) => !!r.ing.osmanthus || !!r.ing.yuegonggui || /桂|月餅/.test(r.name), foe: 'herbrabbit', boss: 'moontoad', ing: 'yuegonggui', curio: 'h245_jiu' },
    hg: { s: 3, song: '冬眠谷', main: 'huiming', host: 'quarry', hf: 'q3',    way: 'map',  gather: ['snow'],   boss: 'oldbear',    ing: 'dongcangmi',  curio: 'h245_tao' },
    hh: { s: 3, song: '歲除鹽村', main: 'xueshou', ng: true, host: 'guixu', hf: 'gx1', way: 'camp', mate: ['xueshou'], dish: (r) => (r.tags || []).includes('辣'), foe: 'crackerling', boss: 'nianbeast', ing: 'chennianrou', curio: 'h245_qian' },
  },
};
Object.assign(DUNGEONS, {
  ha: { name: '藏鋒茶谷', icon: 'fengcha', gain: '藏鋒茶芽', desc: '沿著桃溪往上走，過了蘆葦蕩才看得見的山谷。滿山的茶樹，枝頭掛的全是劍鞘。', floors: [
    { id: 'ha1', name: '掛鞘茶坡', cost: 20, nodes: 3, desc: '一排一排的茶樹沿著山坡往上長，每一棵都掛著兩三把劍鞘。風一吹，鞘碰著鞘，叩叩地響。',
      loot: [{ k: 'item', id: 'tea', p: 0.6, n: [2, 4] }, { k: 'item', id: 'fengcha', p: 0.18, n: [1, 1] }, { k: 'item', id: 'spring', p: 0.25, n: [1, 2] }, { k: 'money', p: 0.25, n: [60, 160] }],
      enemies: [['teamonkey', 60], ['sheathling', 59]] },
    { id: 'ha2', name: '炒茶草寮', cost: 24, nodes: 3, ambush: 0.12, desc: '幾間茅草屋圍著一口大鍋，鍋裡的茶葉還是溫的。牆上釘著一本很厚的簿子，翻得邊角都捲起來了。',
      loot: [{ k: 'item', id: 'fengcha', p: 0.3, n: [1, 2] }, { k: 'item', id: 'honey', p: 0.25, n: [1, 1] }, { k: 'curio', id: 'swordtassel', p: 0.12 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
      enemies: [['teamonkey', 60], ['sheathling', 60]] },
    { id: 'ha3', name: '千鞘老茶樹', cost: 28, nodes: 2, desc: '山谷的最裡面只有一棵茶樹，樹幹要好幾個人才抱得住。掛在上面的劍太多了，每一根樹枝都彎著。',
      loot: [{ k: 'item', id: 'fengcha', p: 0.45, n: [1, 2] }, { k: 'curio', id: 'sword', p: 0.15 }, { k: 'tool', p: 0.08 }],
      enemies: [['teamonkey', 60], ['sheathling', 59]] },
  ] },
  hb: { name: '紙鳶雲原', icon: 'yunrong', gain: '雲茸', desc: '陰森幽林的樹梢上面，有一片踩得住人的雲。寫給官府、沒有人收的風箏，全都飛到那裡去了。', floors: [
    { id: 'hb1', name: '放鳶草坡', cost: 20, nodes: 3, desc: '草長得到膝蓋，坡下面就是雲。幾百隻舊風箏在頭上飄著，底下卻一個放風箏的人都沒有。',
      loot: [{ k: 'item', id: 'yunrong', p: 0.18, n: [1, 1] }, { k: 'item', id: 'bamboo', p: 0.5, n: [2, 3] }, { k: 'item', id: 'egg', p: 0.35, n: [2, 3] }, { k: 'money', p: 0.25, n: [60, 160] }],
      enemies: [['papswallow', 60], ['centikite', 59]] },
    { id: 'hb2', name: '斷線樹林', cost: 24, nodes: 3, ambush: 0.12, desc: '枯樹從雲裡長出來，枝枝節節都纏著斷掉的線。每一隻掛住的風箏上都有字。',
      loot: [{ k: 'item', id: 'yunrong', p: 0.3, n: [1, 2] }, { k: 'item', id: 'mushroom', p: 0.4, n: [2, 3] }, { k: 'curio', id: 'hairpin', p: 0.12 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
      enemies: [['papswallow', 60], ['centikite', 60]] },
    { id: 'hb3', name: '風眼', cost: 28, nodes: 2, desc: '四周的風繞成一圈高高的牆，中間立著一架比房子還大的線輪。所有斷掉的線，都往那裡去。',
      loot: [{ k: 'item', id: 'yunrong', p: 0.45, n: [1, 2] }, { k: 'curio', id: 'jade', p: 0.12 }, { k: 'tool', p: 0.08 }],
      enemies: [['papswallow', 60], ['centikite', 59]] },
  ] },
  hc: { name: '水榭戲園', icon: 'xiyuanou', gain: '戲園蓮藕', desc: '夏天夜裡，桃溪上游會飄來鑼鼓聲。順著聲音划過去，水面上亮著一整座戲園。', floors: [
    { id: 'hc1', name: '荷塘曲橋', cost: 22, nodes: 3, desc: '九曲橋彎彎繞繞地架在荷塘上，兩邊的燈籠寫著「客滿」。一路上沒有遇到人，腳步聲倒是很多。',
      loot: [{ k: 'item', id: 'xiyuanou', p: 0.18, n: [1, 1] }, { k: 'item', id: 'lotus', p: 0.35, n: [1, 2] }, { k: 'item', id: 'fish', p: 0.5, n: [2, 3] }, { k: 'money', p: 0.25, n: [80, 200] }],
      enemies: [['shadowwu', 70], ['sleeverobe', 69]] },
    { id: 'hc2', name: '後台衣箱', cost: 26, nodes: 3, ambush: 0.12, desc: '木箱一只疊著一只，戲服掛得滿滿的。妝台上的胭脂還沒有蓋起來，鏡子裡照得到你們，也照得到別人。',
      loot: [{ k: 'item', id: 'xiyuanou', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'hairpin', p: 0.2 }, { k: 'item', id: 'wine', p: 0.3, n: [1, 2] }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
      enemies: [['shadowwu', 70], ['sleeverobe', 70]] },
    { id: 'hc3', name: '水上戲台', cost: 30, nodes: 2, desc: '戲台搭在水中央，台口的布幔拉開了一半。底下一排一排的長凳坐著影子，全都看著台上。',
      loot: [{ k: 'item', id: 'xiyuanou', p: 0.45, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.08 }],
      enemies: [['shadowwu', 70], ['sleeverobe', 69]] },
  ] },
  hd: { name: '蜃樓綠洲', icon: 'yueyagua', gain: '月牙甜瓜', desc: '水晶石窟的石壁後面是一片沙漠。外面是晚上，那裡卻是大白天，遠遠的地方還有一座城。', floors: [
    { id: 'hd1', name: '流金沙丘', cost: 22, nodes: 3, desc: '沙子自己一直在流，你們踩過的腳印，一轉頭就不見了。駝鈴聲就在前面，走過去，又在後面。',
      loot: [{ k: 'item', id: 'yueyagua', p: 0.18, n: [1, 1] }, { k: 'item', id: 'cumin', p: 0.5, n: [2, 3] }, { k: 'item', id: 'dates', p: 0.3, n: [1, 2] }, { k: 'money', p: 0.25, n: [80, 200] }],
      enemies: [['sandfennec', 70], ['glassscorp', 69]] },
    { id: 'hd2', name: '月牙泉市', cost: 26, nodes: 3, ambush: 0.12, desc: '一彎泉水旁邊擺滿了攤子，賣瓜的、賣毯子的、彈琴的，看到人就招手。每個人都說，明天就要回家了。',
      loot: [{ k: 'item', id: 'yueyagua', p: 0.3, n: [1, 2] }, { k: 'item', id: 'lamb', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'crystal', p: 0.15 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
      enemies: [['sandfennec', 70], ['glassscorp', 70]] },
    { id: 'hd3', name: '蜃樓城門', cost: 30, nodes: 2, desc: '整座城浮在一層霧上面，近得伸手就摸得到。從城門裡吹出來的風，是鹹的。',
      loot: [{ k: 'item', id: 'yueyagua', p: 0.45, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.08 }, { k: 'tool', p: 0.08 }],
      enemies: [['sandfennec', 70], ['glassscorp', 69]] },
  ] },
  he: { name: '中元鬼市', icon: 'guidengjiao', gain: '鬼燈椒', desc: '墓園後牆的另一邊，七月起每天晚上都有人擺攤。買東西的和賣東西的，腳都不沾地。', floors: [
    { id: 'he1', name: '紙燈長街', cost: 22, nodes: 3, desc: '一條很長的街，兩邊掛的紙燈籠透著青光。擠來擠去全是客人，講價錢的聲音從街頭吵到街尾，地上一個影子也沒有。',
      loot: [{ k: 'item', id: 'guidengjiao', p: 0.18, n: [1, 1] }, { k: 'item', id: 'chili', p: 0.5, n: [2, 3] }, { k: 'curio', id: 'coin', p: 0.25 }, { k: 'money', p: 0.25, n: [80, 200] }],
      enemies: [['paperlad', 72], ['hungryghost', 71]] },
    { id: 'he2', name: '鬼市食攤', cost: 26, nodes: 3, ambush: 0.12, desc: '幾十個攤子一個挨著一個，鍋子咕嘟咕嘟地滾，白煙往上冒，湯卻是冰的。客人一碗接著一碗，越吃越餓。',
      loot: [{ k: 'item', id: 'guidengjiao', p: 0.3, n: [1, 2] }, { k: 'item', id: 'mushroom', p: 0.3, n: [1, 3] }, { k: 'curio', id: 'soulbell', p: 0.1 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
      enemies: [['paperlad', 72], ['hungryghost', 72]] },
    { id: 'he3', name: '秤命當鋪', cost: 30, nodes: 2, desc: '櫃檯比人還高，後面整面牆都是小抽屜，一格一格貼著名字。櫃檯上擺著一桿大秤。',
      loot: [{ k: 'item', id: 'guidengjiao', p: 0.45, n: [1, 2] }, { k: 'curio', p: 0.2 }, { k: 'tool', p: 0.08 }],
      enemies: [['paperlad', 72], ['hungryghost', 71]] },
  ] },
  hf: { name: '桂月蟾宮', icon: 'yuegonggui', gain: '月宮金桂', desc: '狐火溪谷的水裡映著一個月亮。踩得準的話，可以從那裡走上去。', floors: [
    { id: 'hf1', name: '月桂長階', cost: 22, nodes: 3, desc: '白石階梯一級一級往天上去，兩旁的桂花開得正好。回頭看，溪谷已經小得像一個碗。',
      loot: [{ k: 'item', id: 'yuegonggui', p: 0.18, n: [1, 1] }, { k: 'item', id: 'osmanthus', p: 0.35, n: [1, 2] }, { k: 'item', id: 'honey', p: 0.3, n: [1, 2] }, { k: 'money', p: 0.25, n: [80, 200] }],
      enemies: [['herbrabbit', 72], ['osmansprite', 71]] },
    { id: 'hf2', name: '搗藥玉庭', cost: 26, nodes: 3, ambush: 0.12, desc: '院子裡排著三十個玉臼，一半有兔子在搗，一半空著。藥香很濃，可是每一臼的藥都是灰的。',
      loot: [{ k: 'item', id: 'yuegonggui', p: 0.3, n: [1, 2] }, { k: 'item', id: 'lingzhi', p: 0.2, n: [1, 1] }, { k: 'item', id: 'danggui', p: 0.35, n: [1, 2] }, { k: 'potion', id: 'pill', p: 0.15, n: [1, 1] }],
      enemies: [['herbrabbit', 72], ['osmansprite', 72]] },
    { id: 'hf3', name: '吞月池', cost: 30, nodes: 2, desc: '一池很平靜的水，水裡的月亮被咬掉了一大口。池子中間鼓起來一大塊，正在一上一下地呼吸。',
      loot: [{ k: 'item', id: 'yuegonggui', p: 0.45, n: [1, 2] }, { k: 'curio', id: 'jade', p: 0.15 }, { k: 'tool', p: 0.08 }],
      enemies: [['herbrabbit', 72], ['osmansprite', 71]] },
  ] },
  hg: { name: '冬眠谷', icon: 'dongcangmi', gain: '冬藏蜜', desc: '地底暗河的岩壁上有一道縫，冬天水退了才露得出來，裡面吹出暖暖的風，還有打呼的聲音。', floors: [
    { id: 'hg1', name: '暖苔石穴', cost: 24, nodes: 3, desc: '石頭上長滿厚厚的青苔，摸起來是溫的。打呼聲一響，整座山洞就跟著鼓一下。',
      loot: [{ k: 'item', id: 'dongcangmi', p: 0.18, n: [1, 1] }, { k: 'item', id: 'mushroom', p: 0.5, n: [2, 3] }, { k: 'item', id: 'honey', p: 0.3, n: [1, 2] }, { k: 'money', p: 0.25, n: [100, 240] }],
      enemies: [['sleepbadger', 84], ['dozeshroom', 83]] },
    { id: 'hg2', name: '百獸眠床', cost: 28, nodes: 3, ambush: 0.12, desc: '鹿、狐狸、兔子、蛇，各睡各的床，被子是樹葉和羽毛。每張床的旁邊都放著一個木缽。',
      loot: [{ k: 'item', id: 'dongcangmi', p: 0.3, n: [1, 2] }, { k: 'item', id: 'ginseng', p: 0.15, n: [1, 1] }, { k: 'item', id: 'dates', p: 0.3, n: [1, 3] }, { k: 'potion', id: 'pill', p: 0.15, n: [1, 1] }],
      enemies: [['sleepbadger', 84], ['dozeshroom', 84]] },
    { id: 'hg3', name: '熊王暖窩', cost: 32, nodes: 2, desc: '乾草堆得比人還高，一次也沒有躺過。地上踩出一圈一圈的腳印，最裡面那座小山，眼睛是睜著的。',
      loot: [{ k: 'item', id: 'dongcangmi', p: 0.45, n: [1, 2] }, { k: 'item', id: 'lingzhi', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.08 }],
      enemies: [['sleepbadger', 84], ['dozeshroom', 83]] },
  ] },
  hh: { name: '歲除鹽村', icon: 'chennianrou', gain: '陳年臘肉', desc: '沉船墳場的船底下有一條乾掉的河道，通往歸墟的另一頭。那裡的海早就乾了，地上白白的全是鹽，家家戶戶的門都關著。', floors: [
    { id: 'hh1', name: '封門鹽巷', cost: 24, nodes: 3, desc: '風把鹽吹得比窗戶還高，只挖出一條窄窄的巷子。每扇門後面都有人的聲音，你一敲，就安靜了。',
      loot: [{ k: 'item', id: 'chennianrou', p: 0.18, n: [1, 1] }, { k: 'item', id: 'glutinous', p: 0.5, n: [2, 3] }, { k: 'item', id: 'ham', p: 0.3, n: [1, 1] }, { k: 'money', p: 0.25, n: [100, 240] }],
      enemies: [['crackerling', 84], ['doorgod', 83]] },
    { id: 'hh2', name: '歲貨祠堂', cost: 28, nodes: 3, ambush: 0.12, desc: '臘肉掛滿了樑，春聯一捲一捲靠在牆邊，還沒有拆。供桌上排著一副一副的碗筷，用紅布包得好好的。',
      loot: [{ k: 'item', id: 'chennianrou', p: 0.3, n: [1, 2] }, { k: 'item', id: 'wine', p: 0.35, n: [1, 2] }, { k: 'curio', id: 'coin', p: 0.25 }, { k: 'potion', id: 'pill', p: 0.15, n: [1, 1] }],
      enemies: [['crackerling', 84], ['doorgod', 84]] },
    { id: 'hh3', name: '無年廣場', cost: 32, nodes: 2, desc: '村子的中央，大鼓、燈籠、長桌都擺好了，上面蓋著厚厚的鹽。有個比屋子還高的影子沿著邊上走，走到村口就掉頭。',
      loot: [{ k: 'item', id: 'chennianrou', p: 0.45, n: [1, 2] }, { k: 'curio', p: 0.2 }, { k: 'tool', p: 0.08 }],
      enemies: [['crackerling', 84], ['doorgod', 83]] },
  ] },
});

const Hide245 = {
  all: false,   // 圖片、模擬器、測試用：八座都當成開著（Hide245.test()）
  ids: Object.keys(HIDE245.A),
  BUSY: [],
  s() {
    const c = Cycle.n(), S = G.hide245;
    if (S && S.c === c) return S;
    const won = (S && S.won) || [], alone = (S && S.alone) || [];
    G.hide245 = { c, pick: [], st: {}, won, alone };
    G.hide245.pick = Hide245.draw(c, won, alone);
    Hide245.ids.forEach(Hide245.redraw);
    return G.hide245;
  },
  st(id) { const S = Hide245.s(); return S.st[id] || (S.st[id] = {}); },
  redraw(id) { if (Explore.bg) for (const f of DUNGEONS[id].floors) delete Explore.bg[f.id]; },
  // 這一輪開哪兩座。舊存檔讀到一半的，離關門不到二十天的季節不挑；只剩一季來得及就兩座都在那一季
  // 故事還沒看過、主角的專屬支線也都做完了的先來，再來是沒打倒過的、打倒過可是還沒看過故事的（alone），最後才是全部看過的
  draw(c, won, alone = []) {
    const mix = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const ss = mix(c === 1 ? [2, 3] : [0, 1, 2, 3]).filter((k) => G.day <= HIDE245.SEASON[k].to - 20).slice(0, 2), out = [];
    const take = (k) => {
      const L = mix(Hide245.ids.filter((id) => HIDE245.A[id].s === k && !out.includes(id) && !(c === 1 && HIDE245.A[id].ng))), F = L.filter((id) => !won.includes(id)), N = L.filter((id) => alone.includes(id));
      const S = [...F, ...N].filter((id) => Hide245.mains(id).every((m) => MateQuest.done(m)));
      if (L.length) out.push((S.length ? S : F.length ? F : N.length ? N : L)[0]);
    };
    ss.forEach(take);
    if (ss.length === 1) take(ss[0]);
    return out.sort((a, b) => HIDE245.A[a].s - HIDE245.A[b].s);
  },
  // 這一座的主角（可以不只一位）；still 是已經在客棧的那幾位
  mains(id) { return [].concat(HIDE245.A[id].main); },
  still(id) { return Hide245.mains(id).filter((m) => G.companions[m]); },
  // ---------- 專屬任務 ----------
  // 主角都在客棧、專屬支線也都做完了
  tied(id) { return !!G && Hide245.mains(id).every((m) => G.companions[m] && MateQuest.done(m)); },
  // 這一輪的這一座，有沒有專屬任務
  story(id) { return !!G && Hide245.on(id) && !!Hide245.st(id).tale; },
  // 聽過傳聞以後才做完支線：從頭接上。路先合起來，照故事再開一次；拿過的線索留著（had），不用再去找
  begin(id) {
    const t = Hide245.st(id), had = !!t.map, was = !!t.open;
    for (const k of ['map', 'who', 'try', 'tip', 'mate', 'n', 'need', 'open', 'came', 'mid', 'midW', 'inn', 'pass', 'pre']) delete t[k];
    Object.assign(t, { hear: G.day, tale: G.day }, had ? { had: 1 } : {}, was ? { was: 1 } : {});
    delete G.dungeon.flags['h245gate_' + id];
    for (const k of ['item', 'map', 'tip', 'warn']) delete Story.st().seen[`h245_${id}_${k}`];   // 單純祕境的時候演過的簡短版本，照故事再演一次
    Bestiary._where = null;
  },
  // 有的地方要先開放才到得了。還沒有人說起以前才看，說過就不再管
  READY: { hh: () => !!Explore.unlocked('guixu').ok },
  LATE: { hh: SD(11, 1) },   // 到這一天還不行，就換成同一季的另一座
  ready(id) { const f = Hide245.READY[id]; return !f || !!f(); },
  swap() {
    const P = Hide245.s().pick;
    P.forEach((id, i) => {
      if (!Hide245.LATE[id] || Hide245.st(id).hear || G.day < Hide245.LATE[id] || Hide245.ready(id)) return;
      const o = Hide245.ids.find((k) => k !== id && HIDE245.A[k].s === HIDE245.A[id].s && !P.includes(k));
      if (o) P[i] = o;
    });
    return P;
  },
  on(id) { return !!(G && Hide245.s().pick.includes(id)); },
  win(id) { return HIDE245.SEASON[HIDE245.A[id].s]; },
  inSeason(id) { const W = Hide245.win(id); return G.day >= W.from && G.day <= W.to; },
  // 現在進得去嗎
  isOpen(id) { return Hide245.all || (Hide245.on(id) && !!Hide245.st(id).open && Hide245.inSeason(id)); },
  won(id) { const a = HIDE245.A[id] ? id : Hide245.areaOf(id); return !!G && (Hide245.s().won || []).includes(a); },
  areaOf(boss) { return Hide245.ids.find((a) => HIDE245.A[a].boss === boss); },
  // 圖鑑、收集冊看不看得到：這一輪開過，或以前打倒過、遇過
  known(id) {
    if (Hide245.all) return true;
    if (!G) return false;
    if (Hide245.won(id) || (Hide245.on(id) && (Hide245.st(id).open || Hide245.st(id).was))) return true;
    const B = G.bestiary || {};
    return DUNGEONS[id].floors[0].enemies.some((e) => B[e[0]]) || !!B[HIDE245.A[id].boss];
  },
  foes(id) { return [...DUNGEONS[id].floors[0].enemies.map((e) => e[0]), HIDE245.A[id].boss]; },
  // 這隻妖物現在該不該列出來（隱藏祕境以外的都列）
  foeOk(mid) { const d = ENEMIES[mid]; if (!d || !Hide245.mine(mid)) return true; return Hide245.known(Hide245.mob[mid] || Hide245.areaOf(mid)); },
  mob: {},   // 妖物 → 哪一座
  mine(mid) { return !!(Hide245.mob[mid] || (ENEMIES[mid] && ENEMIES[mid].h245)); },
  // 食材、古玩、飾品（寫了 h245 的）在圖鑑看不看得到
  itemOk(d) { return !(d && d.h245) || Hide245.known(d.h245); },
  // 出門選地點的時候，排在 host 下面的那幾座（開著的才有）
  under(host) { return Hide245.all ? [] : Hide245.s().pick.filter((id) => HIDE245.A[id].host === host && Hide245.isOpen(id)); },
  // ---------- 等級 ----------
  base() {
    const L = State.joined().filter((id) => id !== 'player').map((id) => State.lv(id)).sort((a, b) => b - a).slice(0, 3);
    L.push(State.lv('player'));
    return Math.round(L.reduce((s, x) => s + x, 0) / L.length);
  },
  lv(id, fi) {
    const t = G && G.hide245 && G.hide245.c === Cycle.n() && G.hide245.st[id], c = Math.min(4, LV193.cyc());
    return ((t && t.lv) || HIDE245.LV[HIDE245.A[id].s][c - 1]) + HIDE245.UP[fi];
  },
  // 首領的生命要乘多少，才會落在那條線上（battle-11 的 v117tune 用）
  hpK(b, r) {
    const T = HIDE245.HP, L = b.L;
    let i = T.findIndex((x) => x[0] >= L); if (i < 1) i = i < 0 ? T.length - 1 : 1;
    const [a, x] = T[i - 1], [c, y] = T[i], v = x + (y - x) * (L - a) / (c - a);
    return Math.max(600, v) * (r.party.length > 2 ? 1 : 2 / 3) * ((b.d && b.d.hp) || 1) / Math.max(1, b.hpMax);
  },

  // ---------- 打聽 ----------
  // 說的話：有專屬任務的用 TALE245，沒有的用裡面的 plain（沒寫的照原本的）。voice 是還沒有人說起以前，照現在的樣子猜
  tale(id) { return Hide245.story(id) ? TALE245[id] : Hide245.bare(id); },
  bare(id) { const T = TALE245[id]; return T.bare || (T.bare = Object.assign({}, T, T.plain)); },
  voice(id) { return Hide245.tied(id) ? TALE245[id] : Hide245.bare(id); },
  // 夜裡住客要說的那一座
  next() {
    if (!Story.unlocked('explore')) return null;
    return Hide245.swap().find((id) => !Hide245.st(id).hear && Hide245.ready(id) && G.day >= Hide245.win(id).hear && G.day <= Hide245.win(id).to - 12) || null;
  },
  odds() { return Hide245.next() ? 3 : 0; },
  heard(id) { const t = Hide245.st(id); t.hear = G.day; if (Hide245.tied(id)) t.tale = G.day; Secrets.hear('r245_' + id); },
  tell(sp) {
    const id = Hide245.next(); if (!id) return null;
    Hide245.heard(id);
    return [[sp, U.pick(Omen240.OPEN)], ...Hide245.tale(id).hear.map((t) => [sp, t]), ['narr', '（傳聞已記在「外出」頁）']];
  },
  // 派人採集回來：聽到傳聞，或帶回那樣東西（legends.js 的 Secrets.onExpedition）
  gather(who, loc, power) {
    const out = [];
    for (const id of Hide245.s().pick) {
      const H = HIDE245.A[id], t = Hide245.st(id);
      if (H.way !== 'map' || !H.gather.includes(loc.id) || t.map || t.open) continue;
      if (!t.hear) { if (Hide245.next() === id && Math.random() < 0.6) { Hide245.heard(id); out.push(`傳聞「${Hide245.tale(id).rumor.brief}」`); } continue; }
      if (G.day <= t.hear || G.day > Hide245.win(id).to - 5) continue;
      if (!t.try && Math.random() < 0.35) { t.try = 1; continue; }   // 第二趟一定帶得回來
      t.map = G.day; t.who = who;
      G.story.news = (G.story.news || 0) + 1;
      out.push(`祕境線索「${Hide245.tale(id).item}」`);
    }
    return out;
  },
  items() { return Hide245.s().pick.filter((id) => Hide245.st(id).map && !(Hide245.st(id).end || (Hide245.st(id).beat && !Hide245.story(id)) || G.day > Hide245.win(id).to)).map((id) => Hide245.tale(id).item); },
  // 名聲還差多少（夠了就是 0）；need 是任務卡和傳聞上寫的那一句
  short(id) { const t = Hide245.st(id); return t.open || Hide245.all ? 0 : Math.max(0, HIDE245.REP[HIDE245.A[id].s] - Math.floor(G.rep || 0)); },
  need(id) { return G && Hide245.on(id) && Hide245.short(id) ? `（名聲 ${HIDE245.REP[HIDE245.A[id].s]} 以後才進得去，現在 ${Math.floor(G.rep || 0)}）` : ''; },
  // 外出頁的傳聞後面寫的：沒有專屬任務的沒有任務卡，接下來要去哪裡寫在這裡（TALE245 的 todo）
  note(id) {
    if (!G || !Hide245.on(id)) return '';
    const t = Hide245.st(id), T = TALE245[id].todo;
    if (Hide245.story(id) || !t.hear || t.beat || G.day > Hide245.win(id).to) return Hide245.need(id);
    return t.open ? '（路已經開了）' : `（${T[t.map || t.tip ? 1 : 0]}）${Hide245.need(id)}`;
  },
  // 知道要煮什麼的夥伴：說過要一起去的那一位（st.mate）；還沒有人說的，挑第一位現在在客棧的。都不在就是 null，誰去煮都可以
  cook(id) {
    if (!Hide245.story(id)) return null;   // 沒有專屬任務：誰去煮都可以
    const t = Hide245.st(id), L = [].concat(HIDE245.A[id].mate || []).filter((m) => G.companions[m]);
    if (t.mate) return L.includes(t.mate) ? t.mate : null;
    return L.find((m) => State.available(m)) || L[0] || null;
  },

  // ---------- 找路 ----------
  // explore.js 的 Explore.explore：回傳這一次搜索要演的那一段，沒有就是 null
  search(r, f) {
    if (r.area.hide245) return Hide245.inside(r, r.areaId);
    if (r.arena || !G) return null;
    for (const id of Hide245.s().pick) {
      const H = HIDE245.A[id], t = Hide245.st(id);
      if (H.way !== 'map' || H.hf !== f.id || !t.map || t.open) continue;
      if (!Hide245.inSeason(id)) { if (!r.wait245 && G.day < Hide245.win(id).from) { r.wait245 = 1; Explore.log(Hide245.tale(id).early, 'mark'); } continue; }
      if (Hide245.short(id)) { if (!r.low245) { r.low245 = 1; Explore.log(Hide245.tale(id).low, 'mark'); } continue; }   // 名聲不夠：聽得到人，找不到路，也不算找過
      t.need = t.need || U.randInt(3, 5); t.n = (t.n || 0) + 1;
      if (t.n >= t.need) return () => Hide245.open(r, id);
      const T = Hide245.tale(id).trace; Explore.log(T[Math.min(t.n, T.length) - 1], 'mark');
    }
    return null;
  },
  // 在這一層坐下來煮東西（battle-11 的 Camp206.start）：對了就回傳開門的那一段
  camp(r, rid) {
    const f = Explore.floorDef(), d = RECIPE[rid];
    for (const id of Hide245.s().pick) {
      const H = HIDE245.A[id], t = Hide245.st(id);
      if (H.way !== 'camp' || H.hf !== f.id || !t.tip || t.open || !Hide245.inSeason(id)) continue;
      const m = Hide245.cook(id);
      if (m && !r.party.includes(m)) { Explore.log(`${State.name(m)}說過要一起來。下次找${State.name(m)}一起煮吧。`, 'mark'); continue; }
      if (!d || !H.dish(d)) { Explore.log(Hide245.tale(id).wrong, 'mark'); continue; }
      if (Hide245.short(id)) { Explore.log(Hide245.tale(id).low, 'mark'); continue; }
      return () => { r.showFoe = H.foe; if (Explore.anim) Explore.anim.enemyIn = 1; Explore.render(); Hide245.open(r, id); };
    }
    return null;
  },
  open(r, id) {
    const t = Hide245.st(id);
    t.open = G.day; t.lv = Hide245.base();
    if (!Hide245.story(id)) G.dungeon.flags['h245gate_' + id] = true;   // 沒有專屬任務：第二層不擋路
    Bestiary._where = null;
    G.story.news = (G.story.news || 0) + 1;
    return Hide245.say(Hide245.tale(id).open, r, () => {
      r.showFoe = null;
      Explore.log(`路開了！從這裡可以走進「${DUNGEONS[id].name}」。`, 'good');
      Explore.emit('find', {});
      Explore.render();
    });
  },
  // 現在站的這一層開著哪幾座
  doors(r, f) { return !r || r.arena || r.area.hide245 ? [] : Hide245.s().pick.filter((id) => HIDE245.A[id].hf === f.id && Hide245.isOpen(id)); },
  btn(r, f) {
    return Hide245.doors(r, f).map((id) => {
      const w = Hide245.why(r, id), c = Explore.moveCost(DUNGEONS[id].floors[0], r);
      return `<button class="btn ex-btn h245" data-act="hide245" data-id="${id}" ${w ? 'disabled' : ''}><b>${iconImg(DUNGEONS[id].icon, 20)}進入隱藏祕境：${DUNGEONS[id].name}</b><small>30 分鐘・體力 -${c}<br>建議 Lv ${DUNGEONS[id].floors[0].lv}${w ? `・<span class="red">${w}</span>` : ''}</small></button>`;
    }).join('');
  },
  why(r, id) {
    const c = Explore.moveCost(DUNGEONS[id].floors[0], r);
    return Explore.timeLeft(r) <= 0 ? '夜已深，該回去了' : Explore.staLeft(r) <= c ? '體力不足' : '';
  },
  enterFrom(id) {
    const r = Explore.run; if (!r || r.battle || r.encounter || r.over || !Hide245.isOpen(id) || Hide245.why(r, id)) return;
    Explore.tick();
    Object.assign(r, { areaId: id, area: DUNGEONS[id], floorSt: {}, fi: -1, came: null, nodes: 0, searched: 0 });
    Explore.enter(0);
  },

  // ---------- 裡面 ----------
  quiet(r, fi) { const t = Hide245.st(r.areaId); return fi !== 1 || !!(t.inn && !t.pass); },   // 走進來要演劇情的時候，不會有埋伏
  // 走進一層（explore.js 的 Explore.enter 最後面）
  arrive(r, fi) {
    const id = r.areaId, t = Hide245.st(id), T = Hide245.tale(id);
    if (r.battle || r.encounter || r.over) return;
    if (fi === 0 && !t.came) { t.came = G.day; return Hide245.say(T.come, r, () => Explore.render()); }
    if (fi === 1 && t.inn && !t.pass) return Hide245.through(r, id);
    if (fi === 2 && !G.dungeon.bosses[HIDE245.A[id].boss]) return Hide245.meetBoss(r, id);
  },
  inside(r, id) {
    const t = Hide245.st(id);
    if (r.fi === 1 && t.inn && !t.pass) return () => Hide245.through(r, id);
    if (r.fi === 1 && !t.mid && r.nodes >= 2 && Hide245.story(id)) return () => { t.mid = G.day; t.midW = r.party.slice(); return Hide245.say(Hide245.tale(id).mid, r, () => Explore.render()); };
    if (r.fi === 2 && !G.dungeon.bosses[HIDE245.A[id].boss]) return () => Hide245.meetBoss(r, id);
    return null;
  },
  through(r, id) {
    Hide245.st(id).pass = G.day;
    G.dungeon.flags['h245gate_' + id] = true;
    return Hide245.say(Hide245.tale(id).pass, r, () => Explore.render());
  },
  meetBoss(r, id) {
    const t = Hide245.st(id), B = HIDE245.A[id].boss, ev = 'boss_' + id + '3', go = () => { if (Explore.run === r && !r.over) Explore.event(EX_EVENTS[ev], ev, Explore.ctx()); };
    if (t.pre) return go();
    t.pre = G.day; r.showFoe = B;
    if (Explore.anim) Explore.anim.enemyIn = 1;
    Explore.render();
    return Hide245.say(Hide245.tale(id).pre, r, go);
  },
  beat(boss) {
    const id = Hide245.areaOf(boss), S = Hide245.s(), seen = S.won.includes(id) && !(S.alone || []).includes(id);
    Hide245.st(id).beat = G.day; Hide245.st(id).with = Explore.run ? Explore.run.party.slice() : [];
    if (!S.won.includes(id)) S.won.push(id);
    S.alone = (S.alone || []).filter((k) => k !== id);
    if (!Hide245.story(id) && !seen) S.alone.push(id);   // 還沒看過故事：以後的輪次還抽得到
    Hide245.redraw(id);   // 桂月蟾宮的月亮圓回來
    G.story.news = (G.story.news || 0) + 1;
  },
  // 首領倒下以後接著演的（story-07 的 v52saga，跟鎮脈釘的場景同一個地方）
  afterScene(boss) { const id = Hide245.areaOf(boss); if (typeof Act159 !== 'undefined') { if (id === 'hf') Act159.bite = true; if (id === 'hc') Act159.seat = true; } return id ? Hide245.lines(Hide245.tale(id).win, Explore.run) : null; },

  // ---------- 台詞 ----------
  // who：'@' 是同行的第一位（沒有人同行就是少掌櫃）；寫成陣列的，挑第一位在場的；夥伴不在場的那幾句不演
  // 第三格（可以寫好幾個，都要對）：need 在場、no 不在場（祕境裡看有沒有同行，客棧裡看有沒有這個人）、
  //   home 是客棧的人、none 還不是、went 那一趟有同行、stay 是客棧的人可是那一趟沒有同行。went 是那一趟的隊伍（祕境裡就是現在的隊伍）
  // 名字前面加 '!' 的一定會演：沒有同行也當成自己跟來（人中途離開客棧的，用 TALE245.stand 撐完）。{M:夥伴} 換成他的名字
  lines(L, r, went) {
    const list = typeof L === 'function' ? L(r) : L, out = [];
    const nm = (s) => String(s).replace(/\{M:(\w+)\}/g, (_, id) => (G.companions[id] ? State.name(id).replace(/^慧明禪師$/, '慧明') : TALE245.stand(id).name));
    const here = (w) => w === 'player' || w === 'narr' || (r ? r.party.includes(w) : !!G.companions[w]);
    const home = (w) => !!G.companions[w], gone = (w) => (r ? r.party : went || []).includes(w);
    const ok = { need: here, no: (w) => !here(w), home, none: (w) => !home(w), went: gone, stay: (w) => home(w) && !gone(w) };
    for (let l of list || []) {
      if (typeof l === 'function') l = l(r);
      if (!l) continue;
      let [w, t, x] = l;
      const ks = x ? Object.keys(ok).filter((k) => x[k]) : [];
      if (ks.length) { if (!ks.every((k) => [].concat(x[k]).every(ok[k]))) continue; x = null; }
      const sure = typeof w === 'string' && w[0] === '!';
      if (sure) { w = w.slice(1); if (!home(w)) w = TALE245.stand(w); }
      if (w === '@') w = r ? r.mate || 'player' : 'player';
      if (Array.isArray(w)) { w = w.find(here); if (!w) continue; }
      if (!sure && typeof w === 'string' && COMPANIONS[w] && !here(w)) continue;
      if (typeof w === 'string' && TALE245.NPC[w]) w = TALE245.NPC[w];
      out.push(x ? [w, nm(t), x] : [w, nm(t)]);
    }
    return out;
  },
  say(L, r, done) { return Explore.say(Hide245.lines(L, r), () => { if (Explore.run === r && !r.over) done(); }); },

  // 辦完以後，那位夥伴夜裡閒聊先聊一次這件事（inn-02 的 Chat32.run）；說的話在 story-12 的 HIDECHAT245
  topic(who) {
    // 後續那一場演完才聊的（after 的 chat，沈硯和墨羽）
    const id = G && Hide245.s().pick.find((a) => { const t = Hide245.st(a), A = TALE245[a].after, d = A && A.chat ? t.aft : t.end; return Hide245.mains(a).includes(who) && d && !(t.chat && t.chat[who]) && G.day > d; }), T = id && HIDECHAT245[who];
    if (!T) return null;
    const t = Hide245.st(id); t.chat = Object.assign({}, t.chat, { [who]: G.day });
    return T;
  },

  // 結局：古玩、名聲、銀兩，第一次辦完再學一道菜（菜在 inn-06 的 v245dish）
  DISH: { ha: 'fengchashrimp', hb: 'yunrongtofu', hc: 'qikonglotus', hd: 'shahaimelon', he: 'guidengchicken', hf: 'yueguiyuanzi', hg: 'dongcangduck', hh: 'suichurice' },
  gift(id) {
    const H = HIDE245.A[id], has = (G.curios || []).includes(H.curio) || (G.hide245.cur || []).includes(H.curio), r = RECIPE[Hide245.DISH[id]];
    const L = [has ? '' : `古玩「${CURIOS[H.curio].name}」`, `${INGREDIENTS[H.ing].name} ×3`, '名聲 +150', r && !G.recipes[r.id] ? `菜譜「${r.name}」` : ''].filter(Boolean);
    return [['narr', `（獲得${L.join('、')}${Hide245.still(id).length ? `，${Hide245.still(id).map((m) => State.name(m)).join('、')}好感 +8` : ''}）`]];
  },
  finish(id) {
    const H = HIDE245.A[id], S = Hide245.s(), cur = S.cur || (S.cur = []), r = RECIPE[Hide245.DISH[id]];
    Hide245.st(id).end = G.day;
    Hide245.still(id).forEach((m) => Story.aff(m, 8));
    if (!cur.includes(H.curio) && !(G.curios || []).includes(H.curio)) { State.addCurio(H.curio); cur.push(H.curio); }
    G.stock[H.ing] = (G.stock[H.ing] || 0) + 3;
    G.rep += 150;
    if (r && !G.recipes[r.id]) State.learn(r.id);
  },

  test(on = true) { Hide245.all = on; if (typeof Bestiary !== 'undefined') Bestiary._where = null; return Hide245.ids; },
};
if (typeof window !== 'undefined') Object.assign(window, { HIDE245, Hide245, BOSS245 });

// ---------- 樓層、等級、首領的事件 ----------
(function () {
  for (const id of Hide245.ids) {
    const A = DUNGEONS[id], H = HIDE245.A[id];
    A.hide245 = true; A.host = H.host;
    for (const e of A.floors[0].enemies) Hide245.mob[e[0]] = id;
    A.floors.forEach((f, i) => {
      f.free245 = true;
      if (f.ambush == null) f.ambush = 0;
      if (!f.special) f.special = {};
      const o = LV193.off[f.id] = {};
      for (const [m, L] of f.enemies) o[m] = L - f.enemies[0][1] - (i === 2 ? 4 : 0);   // 首領那一層的妖物、小兵比首領低四級
      Object.defineProperty(LV193.FLOOR, f.id, { get() { const L = Hide245.lv(id, i); return [L, L, L, L]; }, enumerable: true, configurable: true });
      Object.defineProperty(f, 'lv', { get() { return Hide245.lv(id, i); }, set() {}, enumerable: true, configurable: true });
    });
    A.floors[1].gate = 'h245gate_' + id; A.floors[1].gateText = TALE245[id].gate;
    A.floors[2].special[1] = 'boss_' + id + '3';
    EX_EVENTS['boss_' + id + '3'] = { boss: H.boss, cond: (x) => !x.boss(H.boss), make: bossEvent(H.boss, TALE245[id].bossText) };
    LV193.BOSS[H.boss] = id + '3';
    if (Dex128.bossAchv) Dex128.bossAchv(H.boss);
    Object.defineProperty(ENEMIES[H.boss], 'L', { get() { return Hide245.lv(id, 2); }, set() {}, enumerable: true, configurable: true });
    const R = MAP_RUMORS['r245_' + id] = { month: 1, src: [], h245: id };
    for (const k of ['brief', 'full', 'text']) Object.defineProperty(R, k, { get() { return Hide245.tale(id).rumor[k] + (k === 'text' ? Hide245.note(id) : ''); }, set() {}, enumerable: true, configurable: true });
    RUMOR162.PLACE['r245_' + id] = H.host;
    KEY101.skip.push(id); PATH109.SKIP.push(id);
    BGM_TRACKS[id] = H.song; SYN_TRACKS[id] = SYN_TRACKS[BGM_AREA_ALIAS[H.host] || H.host];   // 祕境曲：song 是 BGM 資料夾裡的檔名；程式合成的音樂借外面那座祕境的
    BGM_TIER[id] = 2;
  }
  GenderText.add(MAP_RUMORS);
  Bestiary._where = null;
  UI.onAct('hide245', (a, ds) => Hide245.enterFrom(ds.id), 'battle-12.js');
  Cycle.onRecord((r) => { if (r && r.carry && G && G.hide245 && (G.hide245.won || []).length) { r.carry.hide245 = G.hide245.won.slice(); r.carry.hide245a = (G.hide245.alone || []).slice(); } }, 'v245hide');
  Cycle.onApply((g, rec) => { const w = rec && rec.carry && rec.carry.hide245; if (g && w) g.hide245 = { c: 0, pick: [], st: {}, won: w.slice(), alone: (rec.carry.hide245a || []).slice() }; }, 'v245hide');
})();
