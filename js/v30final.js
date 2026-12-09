// ============================================================
//  v30：最終主線「萬劫歸一」＋最終祕境「萬劫迴廊」——打破輪迴
//  ・全蒐集（萬象之卷收齊）之後的隔天早上開啟；沒打完就整條帶到下一輪（鑰匙、線索都留著）
//  ・萬劫迴廊五層，每一層往下都要一把鑰匙：
//      燼之鑰（熔岩深淵的黑鍋）→ 空之鑰（倒影城的麻雀）→ 歸之鑰（青丘祭壇的那碗麵）
//    迴廊裡的小怪是以前打倒過的每一隻祕境頭目（含隱藏頭目）的「殘影」
//      → 還願鑰（十二月初九，料理對決贏過雲中食仙的獎品）
//    三隻新的隱藏頭目要先在迴廊裡找到線索才會現身，所以整條主線散在一整年裡，最後一夜是十二月初九
//  ・打倒盡頭的「無終劫主」→ 終章劇情 → 完整的總結報告 → 回到主畫面
//    之後不再有「下一周目」：通關紀錄與存檔清掉，主畫面留下「輪迴已破」和終章紀錄
//  （載入順序：… → v30lovers → v30looks → v30final → …）
// ============================================================
const FINAL_KEY = 'yunlai_inn_final_v1';
const FINAL_ROUNDS = '一千零九十四';
const FINAL_KEYS = [
  { k: 'k1', name: '燼之鑰', from: '熔岩深淵的千年背鍋' },
  { k: 'k2', name: '空之鑰', from: '倒影城的羅雀真君' },
  { k: 'k3', name: '歸之鑰', from: '青丘祭壇的等門麵' },
  { k: 'k4', name: '還願鑰', from: '十二月初九料理對決贏過雲中食仙' },
];

const FINAL_AREA = { name: '萬劫迴廊', icon: 'cloudtea', fin: true, gain: '魄、寶物；小怪全是以前打倒過的頭目殘影',
  desc: '無始鐘樓的後面有一道門。門後是一條看不到盡頭的長廊，每一輪的日子，都收在裡面。每往下一層，都要一把鑰匙。', floors: [
  { id: 'jl1', name: '初劫・開張之日', lv: 108, cost: 40, nodes: 3, ambush: 0.2, gate: 'jieKey1', gateText: '一扇燒得焦黑的門擋住了去路（需要「燼之鑰」）',
    desc: '長廊兩側是一扇又一扇的門，每一扇門後都是同一個早晨：一月初一，雲來客棧開張。你推開哪一扇，裡面的自己都正要掛上招牌。',
    loot: [{ k: 'money', p: 0.4, n: [300, 600] }, { k: 'item', id: 'cloudtea', p: 0.3, n: [1, 2] }, { k: 'item', id: 'huiguang', p: 0.25, n: [1, 1] }, { k: 'potion', id: 'pill', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }],
    enemies: [['regretwisp', 178], ['echopuppet', 180], ['cloudspirit', 180]], special: { 2: 'jl_doors' } },
  { id: 'jl2', name: '千劫・不散之席', lv: 109, cost: 42, nodes: 3, ambush: 0.25, gate: 'jieKey2', gateText: '一扇沒有門環、推不動的門（需要「空之鑰」）',
    desc: '長廊中段擺著一張沒有盡頭的長桌，每一輪來過客棧的客人都坐在這裡，菜一道一道上，沒有人離席，也沒有人吃完。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 1] }, { k: 'item', id: 'xiaegg', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'scrollart', p: 0.2 }, { k: 'potion', id: 'elixir', p: 0.06, n: [1, 1] }, { k: 'tool', p: 0.14 }],
    enemies: [['shadowblade', 180], ['skyguard', 182], ['chimepuppet', 182]], special: { 2: 'jl_table' } },
  { id: 'jl3', name: '萬卷・無字帳房', lv: 110, cost: 44, nodes: 3, ambush: 0.25, gate: 'jieKey3', gateText: '一扇貼著封條的門，封條上寫著「未歸」（需要「歸之鑰」）',
    desc: '一間看不到屋頂的帳房，帳簿從地上一直堆到黑暗裡。每一輪一本，書脊上沒有字，只有一道刀刻的痕。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 1] }, { k: 'curio', id: 'scrollart', p: 0.25 }, { k: 'money', p: 0.35, n: [400, 800] }, { k: 'potion', id: 'pill', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.14 }],
    enemies: [['echopuppet', 182], ['chimepuppet', 183], ['skyguard', 183]], special: { 2: 'jl_ledger' } },
  { id: 'jl4', name: '空劫・無人之棧', lv: 110, cost: 46, nodes: 3, ambush: 0.2, gate: 'jieKey4', gateText: '最後一扇門上掛著一把老鎖，鎖孔的形狀像一把湯勺（需要「還願鑰」）',
    desc: '一間和雲來客棧一模一樣的屋子，桌椅、櫃檯、灶台都在，只是一個人也沒有。灶是冷的，可是每一張桌子都擦得很乾淨。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 2] }, { k: 'item', id: 'cloudtea', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.08 }, { k: 'potion', id: 'elixir', p: 0.08, n: [1, 1] }, { k: 'tool', p: 0.15 }],
    enemies: [['skyguard', 184], ['shadowblade', 184], ['regretwisp', 184]], special: { 2: 'jl_room' } },
  { id: 'jl5', name: '萬劫・無終之門', lv: 110, cost: 48, nodes: 3, desc: '長廊的盡頭是一扇沒有門板的門，門楣上掛著「天道帳房」。門框上刻滿了「正」字，一筆一輪。門裡有兩個人：一個在撥算盤，一個坐在旁邊，手裡握著一把刻刀。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.08, n: [1, 1] }, { k: 'tool', p: 0.15 }],
    enemies: [['skyguard', 185], ['chimepuppet', 185], ['echopuppet', 185]], special: { 1: 'boss_jl5' } },
] };

// 三隻新的隱藏頭目：人每一輪都會忘，鍋碗瓢盆不會——記得那幾輪的「東西」成了精，把鑰匙叼走了
const FINAL_HIDDEN = [
  { id: 'heiguo', key: 'k1', area: 'quarry', floor: 'q5', clue: 'c1', ev: 'boss_fin1' },
  { id: 'luoque', key: 'k2', area: 'jing', floor: 'jy2', clue: 'c2', ev: 'boss_fin2' },
  { id: 'dengmian', key: 'k3', area: 'fox', floor: 'f5', clue: 'c3', ev: 'boss_fin3' },
];
const finKey = (x, k, lines) => { if (G.final) { G.final.keys = G.final.keys || {}; G.final.keys[k] = true; (G.final.q = G.final.q || []).push(k); } Final.flags(); x.rep(150); const po = typeof Soul !== 'undefined' ? Soul.give(30) : 0; return [...lines, `（獲得「${FINAL_KEYS.find(e => e.k === k).name}」。名聲 +150${po ? `、魄 +${po}` : ''}）`]; };
const FINAL_ENEMIES = {
  heiguo: { name: '千年背鍋・黑無常鍋', spr: 'golem', L: 172, tags: ['stone', 'spirit'], boss: true, fin: true, mech: 'blame', hp: 2.0, atk: 1.1,
    pal: { o: '#060608', a: '#34343c', b: '#18181c', c: '#ff7a20', e: '#ffe060', w: '#f0f0f0', r: '#c83020', y: '#8a5a30' },
    reward: (x) => finKey(x, 'k1', ['鍋「噹」的一聲坐在地上，喘得鍋蓋一掀一掀。「不背了！老子不背了！」',
      '「一千零九十四輪以前，雲來客棧燒過一次，三月，燒成白地。人人都說是灶上那口鍋惹的禍。我背了。背了一千年，背成了精。」',
      '「可是那天晚上是誰燉著湯跑去後院餵雞，我記得清清楚楚——雲、掌、櫃。你叔父。」',
      '「你這幾輪沒失過火？廢話。因為他後來每一輪年初都偷偷回來看一眼灶火。人看不見他，鍋看得見。」',
      '你叔父每年都出門遠行，一年才回來一次。——那麼，每一輪年初回來看灶火的，是誰？',
      '「鑰匙在我鍋底黏了一千年，拿去。見到他替我帶句話：鍋，我不背了。」']) },
  luoque: { name: '門可羅雀・羅雀真君', spr: 'bird', L: 174, tags: ['beast', 'spirit'], boss: true, fin: true, mech: 'sparrow', hp: 2.0, atk: 1.1,
    pal: { o: '#1a1008', a: '#9a6a3a', b: '#4a2c14', w: '#f4e6cc', y: '#e8a820', e: '#101010', c: '#c83030', h: '#f0e0b0' },
    reward: (x) => finKey(x, 'k2', ['麻雀被打得滿地滾，頭上的「今日休業」木牌也掉了。「好好好，不住了不住了！本座搬家！」',
      '「這間是你某一輪的店。那一輪你做的菜太難吃——別瞪，是真的難吃——七月就摘了招牌，揹著包袱走了。」',
      '「你走了以後，有個老頭天天來，蹲在門框邊拿小刀刻字。一筆一筆，刻『正』字。本座替他數過，刻到屋樑上了。他比本座還閒。」',
      '「長什麼樣？就你們大堂掛的那幅畫像上那個。你叔父。」',
      '一直在數輪數的人，是叔父。',
      '「喏，他掉的鑰匙，本座拿來墊窩了。有點味道，別介意。」']) },
  dengmian: { name: '等門麵・不歸', spr: 'plant', L: 176, tags: ['spirit'], boss: true, fin: true, mech: 'soggy', hp: 2.05, atk: 1.12,
    pal: { o: '#101420', a: '#e8eef4', b: '#4a6a9a', y: '#e8d090', w: '#fff6d8', c: '#f0a020', e: '#202028', r: '#8a4a20', h: '#60a040' },
    reward: (x) => finKey(x, 'k3', ['碗安靜了下來，兩根筷子規規矩矩地擱回碗沿。',
      '「第一年，九月十七。你上青丘補封印，出門前說：『很快回來，麵先下著。』」',
      '「你叔父把我下好，擱在灶上溫著。溫到半夜，來的是報喪的人。」',
      '「他沒把我倒掉。他端著我上了山，把你背下來；又端著我上了雲海，跪在那口鐘前面：『拿我的明天去換。』」',
      '「『你的明天，只夠換他一年。』『那就一年一年換。』」',
      '「鐘響了。一月初一，你在客棧裡醒過來，什麼都不記得。我坨在這裡，等人來吃。」',
      '第一年的你，沒有活過九月。',
      '「……別吃，真的坨了。鑰匙在碗底。還有，下次說『很快回來』，就真的要回來。」']) },
  jiezhu: { name: '無終劫主', spr: 'ghost', L: 180, tags: ['spirit'], boss: true, fin: true, mech: 'samsara', hp: 2.2, atk: 1.12,
    pal: { o: '#06040c', h: '#2a2040', w: '#f0e8ff', e: '#ffd060', r: '#6a3a20', a: '#5a4a8a', b: '#3a2e60', y: '#c8a050' },
    reward: (x) => {
      x.flag('jieBroken', true); x.rep(500);
      if (G.final) G.final.done = true;
      return ['帳房先生扶正了帽子，算盤上一顆珠子也沒少。「驗過了，是真本事，不是賴帳的。那麼結帳：借' + FINAL_ROUNDS + '年，還' + FINAL_ROUNDS + '年。誰還？」',
        '叔父站了起來。「我。」「閣下的陽壽已全數抵作利息，餘額為零。還不出，押品收回。」它轉過頭來看你。',
        '「等一下。」你把懷裡的東西放到桌上——那本一頁不缺的萬象之卷。',
        '「借的是『年』，還的也是『年』。這裡有' + FINAL_ROUNDS + '年：每一輪進門的客人、留下來的夥伴、做過的菜、走過的路，全記在上面。這些年不是空轉的，是好好過完的。」',
        '帳房先生一頁一頁地翻。翻到夥伴那一頁，它數了數人頭；翻到菜譜那一頁，它嚥了一下口水。「少一頁，這帳就不平。」它翻到最後一頁，停了很久。「……一頁不缺。」',
        '它在借據上蓋了一個章：「兩訖」。「押品解除。利息恕不退還——雲某付掉的那些年，本帳房不找零。」叔父：「奸商。」',
        '「另外，」它收起算盤，頂著你的臉，有點不好意思，「方便的話，給個五星好評。本帳房一千年沒有客人結過帳了。」',
        '（名聲 +500。輪迴，到此為止。）'];
    } },
};
const FINAL_INFO = {
  heiguo: '一口長了腿的黑鍋。一千多輪以前客棧失火，人人都說是鍋的錯，它背了一千年黑鍋，背成了精。最大的心願是把自己燒白。',
  luoque: '一隻圓得像饅頭的麻雀，頭頂「今日休業」的木牌。哪裡的店沒有客人，牠就住在哪裡的門口——「門可羅雀」說的就是牠。',
  dengmian: '第一年九月十七那天晚上下的一碗陽春麵。等的人沒有回來，它就一直溫著，等了一千零九十四年，坨成了一座小山。',
  jiezhu: '天道帳房的帳房先生，專管「借來的時間」。押品長什麼樣，它就長什麼樣，說是方便對帳。只認帳，不認人。',
};
const FINAL_TALK = {
  heiguo: { enc: ['燒白了沒？……還是黑的！'], start: ['又來一個要我背的？', '這一鍋，你們自己背！'], hurt: ['敲什麼敲！會凹的！'], low: ['不是我……真的不是我……'], charge: ['甩——鍋——！'], die: ['不背了！老子不背了！'] },
  luoque: { enc: ['本店休業。永久的。'], start: ['沒客人的店，都是本座的地盤！', '啾。'], hurt: ['羽毛！本座的羽毛！'], low: ['你們店……該不會客滿吧？'], charge: ['一哄——而散！'], die: ['搬家！本座搬家！'] },
  dengmian: { enc: ['外送。遲到一千零九十四年，不好意思。'], start: ['收件人是你嗎？', '趁熱……啊，已經不熱了。'], hurt: ['別攪！會更坨！'], low: ['他說很快回來的……'], charge: ['糊你一臉。'], die: ['……總算，送到了。'] },
  jiezhu: { enc: ['續借，還是結帳？'], start: ['結帳請先驗資。本帳房只收現的。', '請勿毆打帳房——算了，請便，也會記在帳上。'], hurt: ['這一下，記你一筆。'], low: ['……本帳房從業一千年，頭一回遇到真要結帳的。'], charge: ['重來——'], die: ['兩訖。歡迎再……不，請不要再來。'] },
};
// 迴廊裡的小怪：以前打倒過的每一隻祕境頭目（含隱藏頭目）留在帳上的「殘影」——不是頭目，沒有特性與獎勵
const FINAL_ECHO_TALK = { enc: ['……又是你？', '我不是已經被你打倒過了嗎。', '帳房說，被你打過的都要來這裡排班。'], start: ['這次可以輕一點嗎。', '同一招不會輸兩次——大概。'], hurt: ['跟上次一樣痛！'], low: ['果然……又是這個結局……'], charge: ['至少讓我放完這一招！'], die: ['下班了。', '這一筆，也請幫我劃掉。'] };
const FINAL_ECHO_LV = [178, 180, 182, 184, 186], FINAL_ECHO_SPLIT = [4, 4, 5, 5, 4];

// 頭目特性
if (typeof BOSS_MECH !== 'undefined') Object.assign(BOSS_MECH, {
  blame: {
    name: '甩鍋',
    tip: '你們打在它身上的傷害，有三成會記在「黑鍋」上；每三回合它把整口黑鍋甩回來，全隊一起背（上限是隊伍體力的四成）。被定身的那一回合甩不出去，黑鍋直接清空；破防技能打中會把鍋敲出一個洞，累積的黑鍋漏掉一半。第三、六、九回合前留好定身，或者那一回合全員防禦。',
    hit: (b, dmg, o) => {
      if (o.broken && b.pot) { b.pot = Math.round(b.pot / 2); Explore.log('鍋底被敲出一個洞——累積的黑鍋漏掉了一半！', 'good'); }
      b.pot = (b.pot || 0) + Math.round(dmg * 0.3);
      return dmg;
    },
    end: (b, stunned) => {
      if (b.round % 3 !== 0) return;
      const r = Explore.run;
      if (stunned) { b.pot = 0; Explore.log(`${b.name}被定住了——這口鍋沒甩出去，白背了。`, 'good'); return; }
      const dmg = Math.max(1, Math.min(Math.round(r.pool0 * 0.4), Math.round((b.pot || 0) * 0.5)));
      b.pot = 0; r.pool = Math.max(1, r.pool - dmg);
      Explore.log(`「這一鍋，你們自己背！」黑鍋整口甩了回來，綜合體力 -${dmg}。`, 'hurt');
    },
    st: (b) => `🍳 黑鍋 ${b.pot || 0}・第 ${Math.ceil(b.round / 3) * 3} 回合甩鍋`,
  },
  sparrow: {
    name: '門可羅雀',
    tip: '牠又圓又會飛：物理攻擊有四成會撲空（「破招」和破防技能不會撲空；術法、劍氣必中）。每三回合牠「一哄而散」再飛回來：回復最大體力 5%、攻擊 +8%（被定身的那一回合不會）。蓄力重擊是鳥糞——會讓一名沒防禦的隊員愣住一回合。多帶術法，戰法用「破招」。',
    hit: (b, dmg, o, brk) => {
      if (o.mag || o.qi || o.broken || brk || o.counter) return dmg;
      if (Math.random() < 0.4) { Explore.log('撲空了——麻雀「啾」地一聲閃開。', 'boss'); return 0; }
      return dmg;
    },
    atkMul: (b) => 1 + 0.08 * (b.flocks || 0),
    end: (b, stunned) => {
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了，飛不起來。`, 'good'); return; }
      b.flocks = (b.flocks || 0) + 1;
      const heal = Math.round(b.hpMax * 0.05); b.hp = Math.min(b.hpMax, b.hp + heal);
      Explore.log(`一哄而散！${b.name}繞了一圈又飛回來，回復 ${heal} 點體力，啄得更兇了。`, 'boss');
    },
    heavy: (b, r) => C3M.charm(b, r, '一泡鳥糞正中%s的頭頂——愣住了，下回合無法行動！'),
    st: (b) => `🐦 散了 ${b.flocks || 0} 次（物理四成撲空）`,
  },
  soggy: {
    name: '越放越坨',
    tip: '麵越放越坨：每回合結束回復最大體力 3%，而且物理傷害每回合再少 5%（最多少四成）。術法是「熱湯」，不受影響；破防技能打中會把麵攪散，減傷歸零。被定身的那一回合不回復也不變坨。蓄力重擊「糊你一臉」會讓一名沒防禦的隊員愣住一回合。術法主攻，破防隔幾回合攪一次。',
    hit: (b, dmg, o) => {
      if (o.broken && b.sog) { b.sog = 0; Explore.log('一擊把坨掉的麵攪散了——物理減傷歸零！', 'good'); return dmg; }
      if (o.mag || o.qi) return dmg;
      return dmg * (1 - 0.05 * Math.min(8, b.sog || 0));
    },
    end: (b, stunned) => {
      if (stunned) { Explore.log(`${b.name}被定住了，這一回合沒有變坨。`, 'good'); return; }
      b.sog = Math.min(8, (b.sog || 0) + 1);
      const heal = Math.round(b.hpMax * 0.03); b.hp = Math.min(b.hpMax, b.hp + heal);
      if (b.round % 2 === 0) Explore.log(`麵又坨了一點：回復 ${heal} 點體力，物理傷害 -${b.sog * 5}%。`, 'boss');
    },
    heavy: (b, r) => C3M.charm(b, r, '「糊你一臉。」一坨麵蓋在%s臉上——下回合無法行動！'),
    st: (b) => `🍜 坨了 ${b.sog || 0} 層（物理 -${(b.sog || 0) * 5}%）`,
  },
  samsara: {
    name: '周而復始',
    tip: '每四回合帳房先生會「重來」一次：回復最大體力的 6%，攻擊 +7%（可以疊加）。被定身的那一回合不會重來，所以定身要留到第四、第八回合；拖得越久越難打。體力剩一半時它會「結帳」，全隊受到一次重創。蓄力重擊打完，還會再震全隊一次。',
    atkMul: (b) => 1 + 0.07 * (b.loops || 0),
    end: (b, stunned) => {
      if (!b.billed && b.hp <= b.hpMax * 0.5) { b.billed = true; C3M.burn(b, 0.8, '「先收一半訂金。」算盤上的珠子一起砸了下來，綜合體力 -%n。'); }
      if (b.round % 4 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了——這一次沒能重來。`, 'good'); return; }
      b.loops = (b.loops || 0) + 1;
      const heal = Math.round(b.hpMax * 0.06); b.hp = Math.min(b.hpMax, b.hp + heal);
      Explore.log(`算盤一響——第 ${b.loops} 次「重來」。${b.name}回復了 ${heal} 點體力，出手更重了！`, 'boss');
    },
    heavy: (b, r) => { C3M.burn(b, 0.35, '「同一筆，再記一次。」同樣的一擊又落了下來，綜合體力再 -%n。'); },
    st: (b) => `🧮 重來 ${b.loops || 0} 次${b.billed ? '・訂金已收' : ''}`,
  },
});

// 專屬造型
if (typeof MON_DRAW !== 'undefined') Object.assign(MON_DRAW, {
  // 黑鍋：長了腿的大鐵鍋，鍋蓋當帽子，鍋底下還在燒
  fin_wok(P, f) {
    const s = f ? 0.8 : 0;
    P.flame(7, 23.6, 4.6, 6 + s, 'e', 'c', f).flame(12, 23.8, 5.4, 7 - s, 'e', 'c', 1 - f).flame(17, 23.6, 4.6, 6 + s, 'e', 'c', f);
    P.l(3, 10.6, 0.8, 8.6 - s, 'y', 1.3).l(21, 10.6, 23.2, 8.6 - s, 'y', 1.3);
    P.e(12, 12.6, 9.4, 7.4, 'a').e(12, 15.6, 6.4, 3.6, 'b');
    P.r(2.4, 9.6, 19.2, 1.8, 'b');
    P.e(12, 8, 7.4, 2.8, 'a').l(5, 8.6, 19, 8.6, 'b', 0.6).e(12, 4.6, 1.5, 1.3, 'y');
    P.r(7.4, 19, 1.8, 3.4 - s, 'b').r(14.8, 19, 1.8, 3.4 - s, 'b');
    P.l(6.6, 11.6, 9.8, 12.8, 'w', 0.6, true).l(17.4, 11.6, 14.2, 12.8, 'w', 0.6, true);
    P.d(7.6, 13, 'e', 1.8, 1.7).d(14.6, 13, 'e', 1.8, 1.7);
    P.l(9.6, 17 + s * 0.4, 14.4, 17 + s * 0.4, 'r', 0.9, true).d(10.4, 16.2, 'w', 0.8, 0.8).d(13, 16.2, 'w', 0.8, 0.8);
  },
  // 羅雀真君：圓滾滾的麻雀，頭頂「今日休業」的小木牌
  fin_sparrow(P, f) {
    const s = f ? 1 : 0;
    P.t(17, 17, 23, 20.6 + s, 18.6, 21, 'b');
    P.e(4.2, 14.6 - s * 1.6, 2.8, 4.6, 'b').e(19.8, 14.6 - s * 1.6, 2.8, 4.6, 'b');
    P.e(12, 14, 8.2, 7.8, 'a').e(12, 16.8, 5.8, 4.6, 'w');
    P.e(12, 8.6, 5.6, 2.6, 'b');
    P.e(7.6, 12.6, 1.7, 1.5, 'b', true).e(16.4, 12.6, 1.7, 1.5, 'b', true);
    P.d(8, 10, 'e', 1.5, 1.6).d(14.6, 10, 'e', 1.5, 1.6).d(8.2, 10, 'w', 0.6, 0.6).d(14.8, 10, 'w', 0.6, 0.6);
    P.t(10.6, 11.6, 13.4, 11.6, 12, 14.2, 'y');
    P.l(10.4, 21.6, 10.4, 23.4, 'y', 0.7, true).l(13.6, 21.6, 13.6, 23.4, 'y', 0.7, true).l(9.4, 23.4, 11.4, 23.4, 'y', 0.6, true).l(12.6, 23.4, 14.6, 23.4, 'y', 0.6, true);
    P.l(12, 6.4, 12, 4.4, 'b', 0.6, true).r(7.6, 1.2, 8.8, 3.4, 'h').r(8.2, 1.8, 7.6, 2.2, 'w').d(9.4, 2.4, 'c', 1.4, 1).d(11.6, 2.4, 'c', 1.4, 1).d(13.6, 2.4, 'c', 1.2, 1);
  },
  // 等門麵：一碗坨成小山的陽春麵，兩根筷子當手，碗上一張等人的臉
  fin_noodle(P, f) {
    const s = f ? 0.8 : 0;
    P.l(9, 3.4 - s, 9.8, 1.2 - s, 'w', 0.6, true).l(14.6, 3 + s, 13.8, 0.8 + s, 'w', 0.6, true);
    P.l(5, 11.4, 1.6, 14.8 + s, 'y', 1.4).l(19, 11.4, 22.4, 14.8 - s, 'y', 1.4);
    P.l(1.6, 14.8 + s, 3.2, 6 + s, 'r', 0.8).l(22.4, 14.8 - s, 20.8, 6 - s, 'r', 0.8);
    P.e(12, 9.6, 7, 5, 'y').e(9.4, 7.6, 3, 2.2, 'w').e(14.4, 8.4, 3.2, 2.4, 'w');
    for (let i = 0; i < 5; i++) P.l(6.4 + i * 2.6, 11 - (i % 2), 7.6 + i * 2.6, 7.4 + (i % 2) + s * 0.4, 'w', 0.6, true);
    P.e(15.2, 6.6, 2.4, 1.7, 'w').d(14.4, 6, 'c', 1.7, 1.4);
    P.d(8, 6.4, 'h', 1, 0.8).d(10.6, 5.4, 'h', 1, 0.8).d(11.6, 8.2, 'h', 0.9, 0.8);
    P.e(12, 17, 9.2, 5.8, 'a').r(2.8, 12.6, 18.4, 1.8, 'b').r(8.4, 22, 7.2, 1.6, 'b');
    P.l(5, 18.6, 19, 18.6, 'b', 0.6, true);
    P.d(8, 15.4, 'e', 1.5, 1.7).d(14.4, 15.4, 'e', 1.5, 1.7).d(8.2, 17.2, 'b', 0.7, 1.2 + s);
    P.l(10.4, 20.2, 12, 19.6, 'e', 0.6, true).l(12, 19.6, 13.6, 20.2, 'e', 0.6, true);
  },
  // 帳房先生：長袍、帳房帽，胸前抱著一把大算盤
  fin_abacus(P, f) {
    const s = f ? 0.8 : 0;
    P.t(4.4, 23.4, 12, 7.6, 19.6, 23.4, 'a').t(8, 23.4, 12, 11, 16, 23.4, 'b');
    for (let i = 0; i < 4; i++) P.t(5.4 + i * 3.6, 22, 8.6 + i * 3.6, 22, 7 + i * 3.6 + (i % 2 ? s : -s), 24, 'b');
    P.e(12, 6.4, 3.3, 3.5, 'w').r(8.2, 2.4, 7.6, 1.9, 'h').r(9.6, 0.8, 4.8, 1.8, 'h').d(11.4, 0.2, 'y', 1.2, 0.8);
    P.d(10, 6, 'e', 1.3, 1.1).d(12.8, 6, 'e', 1.3, 1.1).l(10.8, 8.4, 13.2, 8.4, 'h', 0.5, true);
    P.l(8.4, 11.4, 4.6, 14.6, 'a', 1.9).l(15.6, 11.4, 19.4, 14.6, 'a', 1.9);
    P.r(3.6, 13.6, 16.8, 6.4, 'r').r(4.6, 14.6, 14.8, 4.4, 'h').l(4.6, 16, 19.4, 16, 'r', 0.5, true);
    for (let i = 0; i < 6; i++) { P.d(5.4 + i * 2.4, 14.8 + ((i + (f ? 1 : 0)) % 2 ? 0 : 0.2), 'y', 1.3, 0.9); P.d(5.4 + i * 2.4, 16.6 + ((i + (f ? 0 : 1)) % 3 ? 0 : 1), 'y', 1.3, 0.9); }
  },
});
if (typeof MON_FORM !== 'undefined') Object.assign(MON_FORM, { heiguo: 'fin_wok', luoque: 'fin_sparrow', dengmian: 'fin_noodle', jiezhu: 'fin_abacus' });

const finClue = (k) => { if (G.final) { G.final.clues = G.final.clues || {}; if (!G.final.clues[k]) { G.final.clues[k] = true; if (k === 'c4') (G.final.q = G.final.q || []).push('c4'); } } };
const finHas = (k) => !!(G.final && ((G.final.keys || {})[k] || (G.final.clues || {})[k]));
if (typeof EX_EVENTS !== 'undefined') Object.assign(EX_EVENTS, {
  jl_doors: { cond: () => !finHas('c1'), make: (x) => ({
    title: '燒焦的門', text: '每一扇門後都是同一個早晨：某一輪的你踩著板凳掛招牌，手忙腳亂。只有通往下一層的那扇門不一樣——燒得焦黑，還上了鎖。門上貼著一張告示：「本層鑰匙已遭『記得那一輪的東西』叼走。人每一輪都會忘，鍋碗瓢盆不會。失物請自行尋回。——帳房」',
    choices: [
      { text: '看看地上的痕跡', fn: () => { finClue('c1'); x.exp(200); return '地上有一排圓圓的黑印子，像是什麼東西用三隻短腳一路跳出去的，每一個印子都燙得冒煙。告示背面還有一行小字：「它說要去火最深的地方，把自己燒白。」——火最深的地方，是後山礦坑底下的熔岩深淵。（經驗 +200。線索：熔岩深淵）'; } },
      { text: '先幫隔壁那個自己把招牌扶正', fn: () => { finClue('c1'); x.rep(80); x.stamina(15); return '那個你回過頭說了聲「多謝」，又補了一句：「對了，剛才有一口鍋從這裡跑出去，說要去火最深的地方把自己燒白。你認識嗎？」然後他像霧一樣散了。——火最深的地方，是熔岩深淵。（名聲 +80、體力 +15。線索：熔岩深淵）'; } },
    ] }) },
  jl_table: { cond: () => !finHas('c2'), make: (x) => ({
    title: '不散之席', text: '長桌邊有一個空位，碗筷擺得整整齊齊。你以為是替你留的——走近一看，名牌上寫的是「雲伯」。椅背上還有一小坨鳥糞。',
    choices: [
      { text: '問旁邊的客人', fn: () => { finClue('c2'); x.exp(240); return '「雲掌櫃啊？他每一輪都來坐一坐，菜一口不動，看一眼門口就走。」客人夾了一筷子菜，「老有隻胖麻雀跟著他，鑰匙就是那隻雀叼走的。牠說要搬去一間沒有點燈的客棧——城是倒過來的那個地方。」叔父不是出門遠行了嗎？他怎麼會「每一輪」都來？（經驗 +240。線索：鏡淵的倒影城）'; } },
      { text: '把那副碗筷收起來', fn: () => { finClue('c2'); x.item('moondew', 2); return '碗底壓著一張字條，是叔父的字：「倒影城，無燈之棧。今年也去看過了。鑰匙被雀叼走，算了。」他不是出門遠行了嗎？（瑤池月露 ×2。線索：鏡淵的倒影城）'; } },
    ] }) },
  jl_ledger: { cond: () => !finHas('c3'), make: (x) => ({
    title: '第一年的帳', text: `帳簿每一輪一本，一共${FINAL_ROUNDS}本。最新的幾本是你的字，再往前，全是叔父的字。你記得的只有最後幾輪——前面那一千多輪，記帳的人一直是他。最舊的那一本，封皮上寫著「第一年」。`,
    choices: [
      { text: '翻開它', fn: () => { finClue('c3'); x.exp(280); return `帳只記到九月，最後一行的墨是抖的：「九月十七。青丘封印破。${G.playerName}，歿。得年十七。」後面夾著一張借據：「立據人雲某，向天道帳房借『一年』。以本人陽壽一年為息，以姪兒性命為押。到期還不出，押品收回。可續借。」底下一行小字：「續借請洽櫃檯，本帳房全年無休。」借據旁邊還有一張外送單：「陽春麵一碗，送青丘祭壇。」（經驗 +280。線索：狐仙古林的青丘祭壇）`; } },
      { text: '不看，放回去', fn: () => { finClue('c3'); x.stamina(20); return `你把它塞回書架，夾在裡面的兩張紙掉了出來。一張是帳頁，墨是抖的：「九月十七。青丘封印破。${G.playerName}，歿。得年十七。」另一張是借據：「立據人雲某，向天道帳房借『一年』。以本人陽壽一年為息，以姪兒性命為押。到期還不出，押品收回。可續借。」還有一張外送單飄到腳邊：「陽春麵一碗，送青丘祭壇。」——有些事，不是不翻開就不存在。（體力 +20。線索：狐仙古林的青丘祭壇）`; } },
    ] }) },
  jl_room: { cond: () => !finHas('c4'), make: (x) => ({
    title: '沒有解開的行囊', text: '二樓，叔父的房間。行囊捆得好好的，擱在床腳，繩結上積了厚厚一層灰——從來沒有解開過。桌上有一封信，信封上寫著你的名字。',
    choices: [
      { text: '拆開信', fn: () => { finClue('c4'); x.exp(300); return `「${G.playerName}：我沒有遠行。每年一月初一，我走進這條廊續借；十二月初十，走出去看你一眼。」「不要開最後那扇門。門後是帳房先生，見了面就得結帳。我還不出${FINAL_ROUNDS}年，押品就要收回——押品是你。」「最後一把鑰匙，我押在老友食仙那裡，賭的是你做菜贏不了他。別怪我。我對你的廚藝很有信心——有信心你贏不了。」「又及：灶火我每年都替你看過了。那口鍋的事，是我對不起它。」（經驗 +300。線索：十二月初九，雲中食仙的料理對決）`; } },
    ] }) },
  boss_fin1: { boss: 'heiguo', cond: () => finHas('c1') && !finHas('k1'), make: bossEvent('heiguo', '熔岩邊蹲著一口鍋。對，一口鍋，長了三隻短腳，正使勁把自己的鍋底往岩漿裡按。「燒白了沒？燒白了沒？……還是黑的！」它猛地回過頭，鍋蓋底下兩隻眼睛瞪著你們：「又來一個要我背的？」') },
  boss_fin2: { boss: 'luoque', cond: () => finHas('c2') && finHas('k1') && !finHas('k2'), make: bossEvent('luoque', '倒過來的桃溪鎮裡，有一間沒有點燈的雲來客棧。門口張著一張大網，網上蹲著一隻圓得像饅頭的麻雀，頭頂一塊小木牌：「今日休業」。「『門可羅雀』聽過吧？說的就是本座。哪裡的店沒客人，本座就住哪裡。這間最好——一千年沒人來過。」') },
  boss_fin3: { boss: 'dengmian', cond: () => finHas('c3') && finHas('k2') && !finHas('k3'), make: bossEvent('dengmian', '祭壇上擱著一隻碗。碗裡的麵早就坨成了一座小山，卻還冒著一絲熱氣。碗自己轉了過來，兩根筷子像手一樣抱在胸前：「外送。陽春麵一碗，遲到一千零九十四年，不好意思。……收件人，是你嗎？」') },
  boss_jl5: { boss: 'jiezhu', cond: (x) => !x.flag('jieBroken'), make: (x) => ({
    title: '無終劫主', text: '門裡坐著一位帳房先生，頭也不抬地撥著算盤。他抬起頭——那是你的臉。「別見怪。押品長什麼樣，本帳房就長什麼樣，方便對帳。」旁邊的人猛地站了起來，鬢髮全白，手裡還握著一把刻刀。是叔父。「誰讓你來的！回去！門一關，就當沒來過——」帳房先生翻開帳簿：「雲某，第一千零九十五次續借？還是——結帳？」',
    choices: [
      { text: '「結帳。叔父，我來接你回家。」', fn: () => { x.fight('jiezhu'); return '「結帳請先驗資。」帳房先生把算盤往桌上一立，珠子嘩地全部歸位。「本帳房見多了嘴上說要還的。先讓我看看，你們這一年是不是真的過得起。」'; } },
      { text: '先撤退，養足精神再來', fn: () => '你退了一步。叔父鬆了一口氣，又坐了回去，背影比你記得的小了很多。帳房先生在帳簿上記了一筆：「猶豫一次。不計息。」' },
    ] }) },
});

if (typeof FLOOR_ART !== 'undefined') Object.assign(FLOOR_ART, {
  // 長廊：兩排朱門、一盞盞燈；其中一扇燒焦了
  jl1(g, R) {
    BGX.vgrad(g, 0, 180, '#0a0818', '#2a1c3a');
    BGX.stars(g, R, 40, 60, '#c8b8ff');
    for (let i = 0; i < 6; i++) {
      const x = 20 + i * 56, h = 78 + (i % 2) * 8, burnt = i === 3;
      BGX.r(g, x, 140 - h, 30, h, burnt ? '#1a1210' : '#5a1c20'); BGX.r(g, x + 3, 140 - h + 4, 24, h - 4, burnt ? '#2a1c16' : '#7a2a2a'); BGX.r(g, x + 14, 140 - h + 4, 2, h - 4, burnt ? '#0a0604' : '#3a1010');
      if (burnt) { for (let k = 0; k < 14; k++) BGX.r(g, x + 3 + R() * 22, 140 - h + 6 + R() * (h - 10), 2, 1, R() < 0.5 ? '#ff6020' : '#5a2a10'); }
      else { BGX.r(g, x + 9, 140 - h / 2, 2, 2, '#e0b040'); BGX.r(g, x + 19, 140 - h / 2, 2, 2, '#e0b040'); BGX.lantern(g, x + 15, 140 - h - 4, '#ffb040'); }
    }
    BGX.ground(g, 140, '#1a1428', '#2c2440', R, 120);
    for (let x = 0; x < 320; x += 24) BGX.r(g, x, 140, 22, 1, '#6a5a90');
    return { L: [{ x: 60, y: 52, c: '#ffb040', r: 16 }, { x: 203, y: 100, c: '#ff5020', r: 14 }, { x: 284, y: 52, c: '#ffb040', r: 16 }], fx: ['sparkles', 'dust'] };
  },
  // 長桌：一張沒有盡頭的宴席
  jl2(g, R) {
    BGX.vgrad(g, 0, 180, '#120a14', '#3a2030');
    for (const x of [30, 110, 210, 290]) BGX.pillar(g, x, 150, 10, 120, '#4a2a2a');
    for (let x = 20; x < 320; x += 40) BGX.lantern(g, x, 40 + ((x * 7) % 12), '#ff7040');
    BGX.r(g, 0, 118, 320, 6, '#6a3a20'); BGX.r(g, 0, 124, 320, 16, '#4a2614');
    for (let x = 8; x < 320; x += 18) { BGX.r(g, x, 114, 8, 4, (x / 18) % 3 < 1 ? '#f0e0c0' : (x / 18) % 3 < 2 ? '#c84a3a' : '#7ab060'); BGX.r(g, x + 1, 113, 6, 1, '#fff8e8'); }
    BGX.ground(g, 140, '#1c1018', '#2e1c28', R, 110);
    BGX.glow(g, 160, 110, 70, '#ff9050', 0.1);
    return { L: [{ x: 60, y: 46, c: '#ff7040', r: 14 }, { x: 160, y: 110, c: '#ff9050', r: 30 }, { x: 260, y: 46, c: '#ff7040', r: 14 }], fx: ['lights', 'dust'] };
  },
  // 帳房：堆到看不見頂的帳簿
  jl3(g, R) {
    BGX.vgrad(g, 0, 180, '#060608', '#1c1810');
    for (let sx = 6; sx < 320; sx += 44) {
      BGX.r(g, sx, 0, 36, 144, '#2a1c10'); BGX.r(g, sx + 2, 0, 32, 144, '#1a1008');
      for (let y = 4; y < 140; y += 12) { BGX.r(g, sx + 2, y + 10, 32, 2, '#3a2814'); for (let x = sx + 3; x < sx + 33; x += 3) { const c = ['#6a2a20', '#2a4a5a', '#5a4a20', '#3a3a3a', '#4a2a4a'][Math.floor(R() * 5)]; const hh = 7 + Math.floor(R() * 3); BGX.r(g, x, y + 10 - hh, 2, hh, BGX.dark(c, y / 260)); } }
    }
    BGX.ground(g, 144, '#16120c', '#241c12', R, 90);
    for (let i = 0; i < 7; i++) { const x = 20 + R() * 280, n = 2 + Math.floor(R() * 4); for (let k = 0; k < n; k++) BGX.r(g, x + (k % 2), 162 - k * 3, 12, 3, k % 2 ? '#5a4a20' : '#6a2a20'); }
    BGX.lantern(g, 160, 60, '#ffd070'); BGX.glow(g, 160, 60, 50, '#ffd070', 0.1);
    return { L: [{ x: 160, y: 60, c: '#ffd070', r: 26 }], fx: ['dust'] };
  },
  // 無人之棧：桌椅都在，一個人也沒有
  jl4(g, R) {
    BGX.vgrad(g, 0, 180, '#141820', '#2a2c34');
    BGX.r(g, 0, 30, 320, 6, '#2a2018'); for (let x = 12; x < 320; x += 60) BGX.pillar(g, x, 146, 8, 116, '#3a2c20');
    for (const x of [70, 190]) { BGX.r(g, x, 50, 40, 34, '#0e1420'); BGX.r(g, x + 19, 50, 2, 34, '#3a2c20'); BGX.r(g, x, 66, 40, 2, '#3a2c20'); BGX.r(g, x + 26, 54, 6, 6, '#c8d0e0'); }
    BGX.r(g, 250, 96, 60, 48, '#3a2a1c'); BGX.r(g, 250, 96, 60, 4, '#5a4028');
    for (const x of [40, 110, 180]) { BGX.r(g, x, 120, 34, 4, '#5a4028'); BGX.r(g, x + 3, 124, 3, 20, '#3a2a1c'); BGX.r(g, x + 28, 124, 3, 20, '#3a2a1c'); BGX.r(g, x - 10, 132, 8, 12, '#3a2a1c'); BGX.r(g, x + 36, 132, 8, 12, '#3a2a1c'); BGX.r(g, x + 12, 117, 8, 3, '#d8d8e0'); }
    for (const x of [30, 150, 270]) BGX.lantern(g, x, 46, '#4a4a54');
    BGX.ground(g, 144, '#201c1c', '#2c2828', R, 60);
    BGX.glow(g, 96, 66, 40, '#a0b0d0', 0.06);
    return { L: [{ x: 96, y: 60, c: '#a0b0d0', r: 18 }, { x: 216, y: 60, c: '#a0b0d0', r: 18 }], fx: ['dust'] };
  },
  // 無終之門：一個空門框，門後是亮的
  jl5(g, R) {
    BGX.vgrad(g, 0, 180, '#04030a', '#181028');
    BGX.stars(g, R, 120, 150, '#e8e0ff');
    BGX.glow(g, 160, 96, 80, '#fff0c0', 0.14);
    BGX.r(g, 132, 44, 56, 100, '#fff4d8'); BGX.r(g, 138, 50, 44, 94, '#fffaf0');
    BGX.r(g, 122, 36, 10, 108, '#5a3a20'); BGX.r(g, 188, 36, 10, 108, '#5a3a20'); BGX.r(g, 116, 28, 88, 10, '#7a4a28'); BGX.r(g, 112, 24, 96, 5, '#3a2414');
    for (let y = 44; y < 140; y += 6) { BGX.r(g, 124, y, 6, 1, '#c8a060'); BGX.r(g, 190, y, 6, 1, '#c8a060'); }
    BGX.ground(g, 144, '#100c1c', '#221a34', R, 100);
    for (let i = 0; i < 26; i++) BGX.r(g, 100 + R() * 120, 148 + R() * 28, 2, 2, '#e0b040');
    return { L: [{ x: 160, y: 96, c: '#fff0c0', r: 40 }], fx: ['sparkles', 'lights'] };
  },
});

const Final = {
  on: null,
  rec() { try { const s = localStorage.getItem(FINAL_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
  open() { return !!(typeof G !== 'undefined' && G && G.final); },
  key(k) { return !!(Final.open() && (G.final.keys || {})[k]); },
  clue(k) { return !!(Final.open() && (G.final.clues || {})[k]); },
  keyCount() { return FINAL_KEYS.filter(e => Final.key(e.k)).length; },
  // 鑰匙 → 樓層的門；去過的最深一層也記在主線裡（帶到下一輪）
  flags() {
    if (!Final.open() || !G.dungeon) return;
    FINAL_KEYS.forEach((e, i) => { if (Final.key(e.k)) G.dungeon.flags['jieKey' + (i + 1)] = true; });
    G.dungeon.reach = G.dungeon.reach || {};
    const r = Math.max(G.dungeon.reach.jie || 0, G.final.reach || 0);
    if (r) { G.dungeon.reach.jie = r; G.final.reach = r; }
  },
  // 把最終祕境和頭目接上／拿掉（沒開啟時不影響圖鑑與蒐集的數量）
  sync() {
    const w = Final.open();
    if (w) Final.flags();
    if (w === Final.on) return w;
    Final.on = w;
    const floorOf = (h) => { const a = DUNGEONS[h.area]; return a && a.floors.find(f => f.id === h.floor); };
    if (w) {
      Object.assign(ENEMIES, FINAL_ENEMIES); DUNGEONS.jie = FINAL_AREA;
      Final.echoes();
      if (!EX_AREA_ORDER.includes('jie')) EX_AREA_ORDER.push('jie');
      for (const h of FINAL_HIDDEN) { const f = floorOf(h); if (f) { f.special = f.special || {}; if (!f.special[1]) f.special[1] = h.ev; } }
      if (typeof BESTIARY_WHERE !== 'undefined') Object.assign(BESTIARY_WHERE, { heiguo: ['q5'], luoque: ['jy2'], dengmian: ['f5'], jiezhu: ['jl5'] });
      if (typeof BESTIARY_INFO !== 'undefined') Object.assign(BESTIARY_INFO, FINAL_INFO);
      if (typeof BOSS_LOOT !== 'undefined') { for (const e of FINAL_KEYS.slice(0, 3)) BOSS_LOOT[FINAL_HIDDEN.find(h => h.key === e.k).id] = () => [`「${e.name}」`, '名聲 +150', '魄 +30']; BOSS_LOOT.jiezhu = () => ['名聲 +500', '終章']; }
      if (typeof MONSTER_TALK !== 'undefined') Object.assign(MONSTER_TALK, FINAL_TALK);
    } else {
      for (const k in FINAL_ENEMIES) delete ENEMIES[k];
      delete DUNGEONS.jie;
      const i = EX_AREA_ORDER.indexOf('jie'); if (i >= 0) EX_AREA_ORDER.splice(i, 1);
      for (const h of FINAL_HIDDEN) { const f = floorOf(h); if (f && f.special && f.special[1] === h.ev) delete f.special[1]; }
    }
    if (typeof Bestiary !== 'undefined') Bestiary._where = null;
    return w;
  },
  // 迴廊小怪：以前打倒過的每一隻祕境頭目（含隱藏頭目）的殘影。不是頭目、沒有特性與獎勵，等級照樓層重新訂；
  // 用「不可列舉」的方式掛進 ENEMIES，圖鑑和蒐集的數量不會多出來
  echoIds() {
    const ids = [...new Set([...(typeof BOSS_IDS !== 'undefined' ? BOSS_IDS : []), ...(typeof HIDDEN_BOSSES !== 'undefined' ? HIDDEN_BOSSES : [])])].filter(id => ENEMIES[id] && !FINAL_ENEMIES[id]);
    return ids.sort((a, b) => (ENEMIES[a].L || 0) - (ENEMIES[b].L || 0));
  },
  echoes() {
    try { if (typeof Heaven !== 'undefined') Heaven.sync(); } catch (e) { }
    const ids = Final.echoIds(); let i = 0;
    FINAL_AREA.floors.forEach((f, fi) => {
      const part = ids.slice(i, i + FINAL_ECHO_SPLIT[fi]); i += FINAL_ECHO_SPLIT[fi];
      const list = part.length ? part : ids.slice(-4);
      f.enemies = list.map(id => {
        const src = ENEMIES[id], eid = 'echo_' + id;
        const d = { name: src.name + '・殘影', spr: src.spr, tags: [...(src.tags || [])], pal: src.pal, look: src.look, L: FINAL_ECHO_LV[fi], hp: 1.3, atk: 1.04, echo: id };
        Object.defineProperty(ENEMIES, eid, { value: d, enumerable: false, configurable: true, writable: true });
        if (typeof MON_FORM !== 'undefined' && MON_FORM[id]) MON_FORM[eid] = MON_FORM[id];
        if (typeof MONSTER_TALK !== 'undefined') MONSTER_TALK[eid] = FINAL_ECHO_TALK;
        return [eid, FINAL_ECHO_LV[fi]];
      });
    });
  },
  // 全蒐集了、還沒開啟
  ready() { try { return !!(G && !G.final && typeof Collect2 !== 'undefined' && Collect2.done()); } catch (e) { return false; } },

  // ---------- 劇情 ----------
  // say：那位夥伴在客棧裡才會開口（帶到下一輪時，人可能還沒到齊）
  _L() { const L = []; L.say = (id, t) => { if (G.companions[id]) L.push([id, t]); return L; }; L.n = (t) => { L.push(['narr', t]); return L; }; L.p = (t) => { L.push(['player', t]); return L; }; return L; },
  startLines() {
    const L = Final._L();
    L.n('清晨，還沒有人起床，客棧屋簷下的風鈴自己響了一聲。聲音很低，像一口很遠的鐘。');
    L.say('zhongwan', '不是我。那口鐘早就停了……可是我聽得出來，這是同一個聲音。');
    L.say('haire', '少掌櫃，能遇見的人、能做的菜、能走的路，你全都走完了。所以它藏不住了。');
    L.say('haire', '鐘停了，輪迴卻沒有停——因為讓一切重來的，從來不是那口鐘。鐘只是個打更的。');
    L.say('mohui', '櫃檯後的鏡子裡，多了一條走廊。走廊口掛著一塊牌子：「帳房重地，閒人勿進」。');
    L.say('lubu', '帳房？！吾平生最怕帳房！上回少算三文錢，被阿蓮追了半條街！');
    L.say('mohui', '……走廊深處有一個背影，穿著掌櫃的衣服，在記帳。讓一切重來的人，一直都在這間客棧裡。');
    if (!G.companions.mohui) L.n('櫃檯後的鏡子裡，多了一條以前沒有的走廊，走廊口掛著「帳房重地」的牌子。深處有一個背影——穿著掌櫃的衣服。');
    L.p('……穿掌櫃衣服的，是我？');
    L.say('mohui', '鏡子照不到臉。可是走到底的人，就再也不能「重來」了。你想清楚。');
    L.say('zhongwan', '鐘樓後面有一道門，我守了那麼久，一次也沒打開過。它今天早上，自己開了。');
    L.p('那就去看看。');
    L.n('【最終主線「萬劫歸一」開啟】夜間祕境多了「萬劫迴廊」。長廊每往下一層，都要一把鑰匙。');
    return L;
  },
  // 拿到鑰匙／線索之後，隔天早上大家的反應
  morning(k) {
    const L = Final._L();
    if (k === 'k1') {
      L.n('隔天早上。灶房多了一口沒有人買過的黑鍋，自己端端正正地坐在灶上。');
      L.say('lian', '少掌櫃，這口鍋……剛才瞪了我一眼。我只是想拿它炒個菜。');
      L.say('mohui', '我記得的輪數比你多一些。可是沒有一輪，客棧失過火。');
      L.say('haire', '歸墟的燈也沒有照過那一輪。它比我們所有人記得的，都還要早。');
      L.say('aniu', '俺聽不太懂。可是雲伯不是出遠門了嗎？出遠門的人，怎麼每年回來看灶火？');
      L.p('人每一輪都會忘，鍋不會。……叔父有事瞞著我。');
      L.n('【燼之鑰】萬劫迴廊第二層的門可以開了。');
    } else if (k === 'k2') {
      L.n('隔天早上。招牌上蹲著一隻很圓的麻雀。客棧客滿，牠一臉不高興。');
      L.say('lian', '雲伯……一直在數？數了一千多輪？');
      L.say('mohui', '那就說得通了。鏡子裡那個記帳的背影，不是你。讓一切重來的人，是他。');
      L.say('qing', '把人關在同一年裡，一遍又一遍，連問都不問一聲。這算哪門子的叔父！');
      L.say('lubu', '說得對！這就是做義父的不是了！……等等，吾的義父是少掌櫃，那雲伯算吾的——叔公？');
      L.say('haire', '先別急著恨。守燈的人都知道——肯一筆一筆數下去的，通常是最痛的那一個。');
      L.p('他為什麼要數？……帳房裡應該有答案。');
      L.n('【空之鑰】萬劫迴廊第三層的門可以開了。');
    } else if (k === 'k3') {
      L.n('隔天早上。灶房的窗台上多了一隻空碗，洗得很乾淨。');
      L.say('qing', '……前些天的話，我收回。');
      L.say('mohui', '借據寫得很清楚：借一年，利息是他一年陽壽，押的是你的命。到期還不出就得續借。' + FINAL_ROUNDS + '輪，他一輪也沒斷過。');
      L.say('aniu', '俺算了三遍……雲伯今年，是不是一千一百多歲了？');
      L.say('lian', '那雲伯每年年底回來……');
      L.say('haire', '是走出來看你一眼。看你還活著，再走回去續借。');
      L.say('zhongwan', '我守了那麼久的鐘，原來只是替帳房打更的。……對不起。');
      L.p('第一年的我，沒有活過九月。現在站在這裡的我，是他一年一年借來的。');
      L.n('【歸之鑰】萬劫迴廊第四層的門可以開了。');
    } else if (k === 'c4') {
      L.n('隔天早上。你把那封信念給大家聽。念完，很久沒有人開口。');
      L.say('lian', '那就不要開了。再來一輪……再來一輪有什麼不好？大家都在，你也在。');
      L.say('mohui', '我以前也是這麼想的，所以鏡淵裡才住著一隻千悔魘——「一位掌櫃幾百年來的悔恨」。我一直以為是哪個古人。是雲伯的。');
      L.say('shan', '門一開，少掌櫃沒命；門不開，雲伯續借第一千零九十五年。這趟鏢，怎麼押都是賠。');
      L.say('lubu', '這有何難！吾去把那帳房先生打一頓，帳不就不用還了！');
      L.say('lian', '呂將軍，賴帳也是會被記在帳上的。');
      if (G.partner && G.companions[G.partner]) L.push([G.partner, '你去哪，我就去哪。可是你要活著回來——這是條件，不是商量。']);
      L.p('借據上寫的是「還不出」才收押品。那就不賴帳，也不續借——想辦法還。');
      L.p('十二月初九，食仙會來。先贏了他，拿到鑰匙再說。');
      L.n('【還願鑰】在雲中食仙手上：十二月初九的料理對決，要贏。');
    }
    return L;
  },
  // 十二月初九：料理對決之後的那一夜
  nightLines(k) {
    const L = Final._L(), X = typeof CHALLENGERS !== 'undefined' && CHALLENGERS[11] ? { name: CHALLENGERS[11].name, look: CHALLENGERS[11].look } : 'narr';
    if (k === 'k4') {
      L.n('打烊之後，食仙沒有走。他把一把湯勺形狀的舊鑰匙，放在你剛才端上來的空碗裡。');
      L.push([X, '這一桌，我等了' + FINAL_ROUNDS + '年。你叔父賭你贏不了我，我賭你贏得了。他每一輪都輸一點，就是不肯認。']);
      L.p('門一開，我會死嗎？');
      L.push([X, '那張借據我看過。上頭只寫「借一年，還一年」，沒寫拿誰的一年還，也沒寫拿什麼樣的一年還。']);
      L.push([X, '天道的帳房認帳不認人，只要帳平。小子，你做了這麼多年掌櫃，手上有沒有一本帳，記的是「好好過完的日子」？']);
      L.push([X, '還有，替我帶句話給他：欠我的那罈酒，利息我也算了一千年。']);
      L.n(Final.keyCount() >= 4 ? '【還願鑰】四把鑰匙齊了。今晚是這一年的最後一夜——萬劫迴廊可以直接從第四層走進去。' : '【還願鑰】最後一把鑰匙到手了。可是前面的門還沒有開完——這一年結束後，鑰匙和線索都會帶到下一輪。');
    } else {
      L.push([X, '還差一點。……你叔父要是知道了，大概會鬆一口氣。']);
      L.push([X, '我不會。明年，我再來。菜單換一換，別老是那幾道。']);
      L.n('【還願鑰】沒有拿到。這一年會照常結束；已經拿到的鑰匙和線索，都會帶到下一輪。');
    }
    return L;
  },
  endLines() {
    const L = Final._L();
    L.n('帳房先生收了攤。長廊兩側的門，一扇接一扇關上，最後只剩一扇還開著——門後，是今天。');
    L.push(['uncle', '……我以為你知道了以後，會恨我。']);
    L.p('恨過兩天。');
    L.push(['uncle', '哈。兩天。……像我。']);
    L.n('利息恕不退還。你扶著他往外走，他每走一步，頭髮就白一分——付出去的一千多年，一口氣全算回了他身上。走到門口的時候，他已經是一個很老很老的人了。');
    L.push(['uncle', '腰、腰、腰——慢點慢點。一千年沒走這麼遠的路了。']);
    L.say('lian', '雲伯！');
    L.push(['uncle', '沒事、沒事。老是老了，可是你們看——']);
    L.n('他在門檻上用力跺了一腳。');
    L.push(['uncle', '是走著出來的。……哎唷，不該跺的。']);
    L.say('lubu', '叔公！！');
    if (G.companions.lubu) L.push(['uncle', '……這位壯士是誰？我什麼時候多了這麼大一個姪孫？']);
    L.say('zhongwan', '我聽見了。這是我第一次聽見「什麼都沒有響」的早晨。……明天，真的會來。');
    L.say('haire', '我不用再替誰記著了。從今天起，大家都會記得，也都會忘記——像普通人那樣。真好。');
    L.say('mohui', '鏡淵裡那隻千悔魘，今天早上散了。鏡子現在照出來的，只有站在它前面的人。');
    if (G.partner && G.companions[G.partner]) L.push([G.partner, '活著回來了。'], ['player', '活著回來了。'], [G.partner, '那明年的今天，你也要在。後年的也是。']);
    L.n('灶房裡，那口黑鍋自己跳回了灶上，這一次沒有瞪人。招牌上的麻雀嫌客滿太吵，搬走了，臨走前在匾額上留了一點東西——叔父說，那叫「落款」。');
    L.n('十二月初十，打烊之後。雪靜靜地落在桃溪鎮的屋簷上。');
    L.n('門外沒有腳步聲——因為這一次，他是從後院的灶房走出來的，手裡端著一碗麵。新下的，沒有坨。');
    L.push(['uncle', '{P}，我回來了。……這一次，是真的。']);
    L.push(['uncle', '趁熱吃。這一碗，我欠了你' + FINAL_ROUNDS + '年。']);
    L.p('叔父，灶火關了嗎？');
    L.push(['uncle', '……我去看看。']);
    L.n('帳簿翻到了新的一頁，上面沒有任何人寫過的字。這一年過完，還有下一年；下一年的事，誰也不知道。');
    L.n('雲來客棧，明天照常開門。');
    L.n('——　終章・萬劫歸一　——');
    return L;
  },
  // 完整的總結報告
  reportHTML() {
    const n = typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : (G.cycle || 1);
    const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
    const comps = State.joined().filter(id => id !== 'player');
    const rel = (id) => G.partner === id ? '戀人' : (G.family && G.family[id]) ? ((ROMANCE[id] && ROMANCE[id].famTag) || '家人') : (G.confidant && G.confidant[id]) ? '知己' : '';
    const col = safe(() => Collect2.items(), []);
    const rows = [
      ['掌櫃', U.esc(G.playerName)],
      ['帳房裡的帳簿', `${FINAL_ROUNDS}本・你記得其中 ${n} 輪`],
      ['客棧', `${safe(() => State.level().name, '')}・名聲 ${Math.round(G.rep)}（${safe(() => State.repTitle(), '')}）`],
      ['銀兩', `${Math.round(G.money).toLocaleString()} 文`],
      ['夥伴', `${comps.length} 位`],
      ['菜譜', `${Object.keys(G.recipes || {}).length} 道`],
      ['怪物圖鑑', safe(() => `${Bestiary.killed()} 種`, '')],
      ['結局畫廊', safe(() => `${Endings.count()}/${Endings.total()}`, '')],
      ['成就', safe(() => `${Achv.count()}/${ACHVS.length}`, '')],
      ['四把鑰匙', FINAL_KEYS.map(e => e.name).join('、')],
      ['心上人', G.partner && COMPANIONS[G.partner] ? COMPANIONS[G.partner].name : '——'],
    ];
    const colHTML = col.map(i => `<span class="fin-chip">${i.name} ${Math.min(i.have, i.total)}/${i.total}</span>`).join('');
    const mates = comps.sort((a, b) => (G.partner === b ? 1e4 : 0) + G.companions[b].aff + (G.companions[b].affx || 0) - ((G.partner === a ? 1e4 : 0) + G.companions[a].aff + (G.companions[a].affx || 0)))
      .map(id => `<li><img class="pt small" src="${portraitURL(LOOKS[id], 3)}" alt=""><div><b>${COMPANIONS[id].name}</b> ${rel(id) ? `<span class="ep-tier">${rel(id)}</span>` : ''} ${UI.hearts(G.companions[id].aff, G.companions[id].affx || 0)}<br>${safe(() => (Story.epilogue(id) || {}).text, '') || ''}</div></li>`).join('');
    const mains = safe(() => QUESTS.filter(q => q.kind === 'main').map(q => { const r = q.result() || 'fail'; return `<li><b>${q.name}</b> <span class="q-st done ${r}">${RESULT_NAME[r] || r}</span></li>`; }).join(''), '');
    return `<div class="fin-report">
      <div class="end-rank">終章</div><div class="title-logo">萬劫歸一</div>
      <div class="end-story">✦ 輪迴已破・帳已兩訖 ✦</div>
      <table class="fin-tab">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>
      <div class="fin-col"><b>萬象之卷（結帳用的那一本）</b>${colHTML}</div>
      <p class="fin-text">第一年，你沒有活過九月。叔父向天道帳房借「一年」，利息是他一年陽壽，押的是你的命；到期還不出，只能續借，一共續了${FINAL_ROUNDS}次。<br>借的是年，還的也是年：一頁不缺的萬象之卷，記著這一千多年裡每一段好好過完的日子，帳就這樣平了。<br>押品解除，利息不退——所以叔父老了一千歲，但人回來了。<br>從今以後，客棧裡發生的事只會發生一次。它會被記得，也會被忘記——像所有真正過完的日子那樣。</p>
      ${mains ? `<h3>四條主線</h3><ul class="fin-mains">${mains}</ul>` : ''}
      <h3>留在客棧裡的人</h3><ul class="epilogues"><li><div><b>雲伯</b> <span class="ep-tier">叔父</span><br>老了很多，話也多了很多。每天坐在大堂最靠門的那張桌子，逢人就說自己一千一百多歲，沒有人信。灶火現在一天檢查三次。還有一句是逢人必說的：「這間店的掌櫃，是我姪${G.gender === 'f' ? '女' : '子'}。」</div></li>${mates}</ul>
    </div>`;
  },
  finish() {
    const html = Final.reportHTML();
    const rec = { v: 2, name: G.playerName, gender: G.gender, cycles: typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1, t: Date.now(), html };
    try { localStorage.setItem(FINAL_KEY, JSON.stringify(rec)); } catch (e) { }
    Final.showReport(html, true);
  },
  showReport(html, ending) {
    const ov = document.getElementById('overlay'); if (!ov) return;
    ov.innerHTML = `<div class="title-screen ending fin30"><div class="title-box wide">${html}
      <div class="title-btns"><button class="btn big primary" data-final="${ending ? 'home' : 'close'}">${ending ? '回到主畫面' : '闔上'}</button></div>
      ${ending ? '<div class="title-foot">輪迴已破：不會再有下一周目。主畫面可以重讀這份終章紀錄，或從頭開始一段全新的故事。</div>' : ''}</div></div>`;
    ov.classList.add('show');
  },
  // 回到主畫面：存檔和「下一周目」的紀錄都清掉
  home() {
    try { State.clearSave(); } catch (e) { }
    try { localStorage.removeItem(typeof CLEAR_KEY !== 'undefined' ? CLEAR_KEY : 'yunlai_inn_clear_v1'); } catch (e) { }
    try { location.reload(); } catch (e) { }
  },
  // 任務卡：做到哪一步才看得到下一步
  steps() {
    const K = Final.key, C = Final.clue, done = !!G.final.done;
    const S = [
      ['走進夜間祕境「萬劫迴廊」，查看第一層的那扇門', C('c1') || K('k1'), '夜晚外出探索，清單最後一個地點；在第一層探索到第二次'],
      ['到熔岩深淵找那口跑掉的鍋，拿回燼之鑰', K('k1'), '後山礦坑第五層「熔岩深淵」，一進去探索就會遇到「千年背鍋」。打它的傷害三成記成黑鍋，每三回合甩回全隊：第三、六、九回合定身或全員防禦'],
      ['迴廊第二層「不散之席」：找到那個空位', C('c2') || K('k2'), '在第二層探索到第二次'],
      ['到倒影城找那隻叼走鑰匙的麻雀，拿回空之鑰', K('k2'), '鏡淵第二層「倒影城」的「羅雀真君」。物理攻擊四成撲空：多帶術法，戰法用「破招」，每三回合定身一次'],
      ['迴廊第三層「無字帳房」：找到第一年的帳簿', C('c3') || K('k3'), '在第三層探索到第二次'],
      ['到青丘祭壇收那份外送，拿回歸之鑰', K('k3'), '狐仙古林第五層「青丘祭壇」的「等門麵」。每回合回血、物理傷害越來越低：術法主攻，破防技能隔幾回合攪散一次'],
      ['迴廊第四層「無人之棧」：讀叔父房裡的信', C('c4') || K('k4'), '在第四層探索到第二次'],
      ['十二月初九的料理對決贏過雲中食仙，拿到還願鑰', K('k4'), '只有這一天、只有贏才拿得到；輸了就帶著前面的鑰匙到下一輪'],
      ['當晚走進第五層「無終之門」，打倒無終劫主', done, '十二月初九是這一年的最後一夜；迴廊可以直接從去過的最深一層（最多第四層）進去。帳房先生每四回合「重來」一次，半血時先收訂金（全隊重創）'],
    ];
    let shown = true;
    return S.map(([t, d, h]) => { const vis = shown; if (!d) shown = false; return { t: vis ? t : '？？？', d, h: vis ? h : '', vis }; });
  },
  questHTML() {
    if (!Final.open()) return '';
    const done = !!G.final.done, keys = FINAL_KEYS.map(e => `<span class="fin-key ${Final.key(e.k) ? 'on' : ''}">🗝 ${Final.key(e.k) ? e.name : '？？？'}</span>`).join('');
    return `<div class="quest main ${done ? 'done' : 'open'}"><div class="q-head"><div class="q-title"><b>萬劫歸一</b><span class="q-st ${done ? 'done best' : 'open'}">${done ? '圓滿' : '最終主線'}</span><small>打破輪迴：完成後進入終章，不再有下一周目</small></div></div>
      <div class="sub">鐘停了，輪迴卻沒有停。讓一切重來的，從來不是那口鐘。<br>${keys}</div>
      <ul class="q-steps">${Final.steps().map(s => `<li class="${s.d ? 'ok' : ''}"><i>${s.d ? '✓' : '○'}</i>${s.t}${!s.d && s.h ? `<small>${s.h}</small>` : ''}</li>`).join('')}</ul></div>`;
  },
};

(function () {
  const wrap = (obj, k) => { if (!obj || typeof obj[k] !== 'function') return; const f0 = obj[k]; obj[k] = function () { Final.sync(); return f0.apply(this, arguments); }; };
  if (typeof Explore !== 'undefined') {
    ['openAreas', 'deeperState', 'explore', 'descend', 'areaEvents'].forEach(k => wrap(Explore, k));
    const un0 = Explore.unlocked;
    Explore.unlocked = function (id) { Final.sync(); if (id === 'jie') return Final.open() ? { ok: true } : { ok: false, why: '？？？' }; return un0.apply(this, arguments); };
    // 迴廊走熟了：從去過的最深一層（最多第四層）直接進去，不用縮地符
    const begin0 = Explore.begin;
    Explore.begin = function (areaId, mates, to) {
      Final.sync();
      if (areaId !== 'jie' || !Final.open() || to >= 1) return begin0.apply(this, arguments);
      const reach = (G.dungeon.reach && G.dungeon.reach.jie) || 0, fi = Math.min(reach - 1, 3);
      if (fi < 1) return begin0.apply(this, arguments);
      const w0 = G.warp, s0 = G.stats.warps;
      G.warp = (w0 || 0) + 1;
      let out; try { out = begin0.call(this, areaId, mates, fi); } finally { G.warp = w0; G.stats.warps = s0; }
      return out;
    };
    // 打倒劫主之後一離開祕境，就進終章
    const close0 = Explore.close;
    Explore.close = function () {
      Final.sync();
      const fin = Final.open() && G.final.done && !G.final.shown;
      if (!fin || Explore.headless) return close0.apply(this, arguments);
      G.final.shown = true;
      Explore.run = null; Explore.floaters = []; Explore.parts = [];
      try { UI.renderTop(); } catch (e) { }
      UI.dialog(Final.endLines(), () => Final.finish());
    };
  }
  if (typeof Bestiary !== 'undefined') { wrap(Bestiary, 'ids'); wrap(Bestiary, 'where'); }
  // 殘影不算進圖鑑的數量
  if (typeof Bestiary !== 'undefined' && Bestiary.killed) Bestiary.killed = function () { const B = (G && G.bestiary) || {}; return Object.keys(B).filter(k => !/^echo_/.test(k) && ENEMIES[k] && B[k].k > 0).length; };
  if (typeof Warp !== 'undefined') Object.keys(Warp).forEach(k => { if (typeof Warp[k] === 'function') wrap(Warp, k); });

  // 十二月的料理對決：贏了食仙，獎品多一把還願鑰
  if (typeof Duel !== 'undefined' && Duel.settle) {
    const st0 = Duel.settle;
    Duel.settle = function () {
      const res = st0.apply(this, arguments);
      try {
        if (Final.open() && this.m === 12 && !this.emperor && !this.sp && !G.final.done && !Final.key('k4')) {
          if (res && res.won) { G.final.keys = G.final.keys || {}; G.final.keys.k4 = true; Final.flags(); res.got.push('「還願鑰」'); G.final.night = 'k4'; }
          else G.final.night = 'k4lose';
        }
      } catch (e) { }
      return res;
    };
  }

  // 帶到下一輪：開啟了還沒打完，鑰匙、線索、去過的層數都留著
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry && typeof G !== 'undefined' && G && G.final && !G.final.done) {
        r.carry.final = { keys: { ...(G.final.keys || {}) }, clues: { ...(G.final.clues || {}) }, reach: G.final.reach || 0 };
        try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { }
      }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g, rec) {
      const out = ap0.apply(this, arguments);
      const F = rec && rec.carry && rec.carry.final;
      if (g && F) g.final = { carried: true, keys: { ...(F.keys || {}) }, clues: { ...(F.clues || {}) }, reach: F.reach || 0, q: [] };
      return out;
    };
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const css = document.createElement('style');
  css.textContent = `
    .fin-report { text-align: center; }
    .fin-tab { margin: 10px auto; border-collapse: collapse; font-size: 14px; }
    .fin-tab th { text-align: right; padding: 3px 10px; color: #c8a050; font-weight: normal; white-space: nowrap; }
    .fin-tab td { text-align: left; padding: 3px 10px; }
    .fin-col { margin: 8px 0; font-size: 13px; }
    .fin-col b { display: block; margin-bottom: 4px; color: #c8a050; }
    .fin-chip { display: inline-block; margin: 2px 3px; padding: 1px 8px; border: 1px solid #c8a050; border-radius: 10px; }
    .fin-text { font-size: 14px; line-height: 1.8; margin: 12px auto; max-width: 34em; }
    .fin-mains { list-style: none; padding: 0; margin: 0; font-size: 14px; line-height: 1.9; }
    .fin-report h3 { margin: 14px 0 6px; color: #c8a050; }
    .fin-report .epilogues { text-align: left; max-height: 40vh; overflow: auto; }
    .fin30 .title-box { max-height: 92vh; overflow: auto; }
    .title-final { margin: 6px 0; color: #ffd870; font-size: 14px; letter-spacing: 2px; }
    .fin-key { display: inline-block; margin: 4px 6px 0 0; padding: 0 8px; border: 1px solid #8a7a60; border-radius: 10px; font-size: 12px; opacity: .55; }
    .fin-key.on { border-color: #e0b040; color: #e0b040; opacity: 1; }
  `;
  document.head.appendChild(css);

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-final]'); if (!b) return;
    const a = b.dataset.final;
    if (a === 'home') Final.home();
    else if (a === 'close') { if (typeof Game !== 'undefined' && Game.showTitle) Game.showTitle(); }
    else if (a === 'read') { const r = Final.rec(); if (r) Final.showReport(r.html, false); }
  });

  window.addEventListener('load', () => {
    if (typeof Game === 'undefined') return;
    // 早上：全蒐集了就開啟最終主線；拿到鑰匙的隔天，大家有話要說
    const bd0 = Game.beginDay;
    Game.beginDay = function (notes) {
      Final.sync();
      if (Final.ready()) {
        G.final = { day: G.day, keys: {}, clues: {}, q: [] }; Final.sync();
        return UI.dialog(Final.startLines(), () => bd0.call(this, notes));
      }
      if (Final.open() && !G.final.done) {
        if (G.final.carried && !G.final.told) {
          G.final.told = true;
          const n = Final.keyCount();
          return UI.dialog([['narr', '一月初一。屋簷下的風鈴又響了一聲——那條長廊，這一輪也還在等你。'], ['narr', `【最終主線「萬劫歸一」】夜間祕境「萬劫迴廊」已開放${n ? `；上一輪拿到的 ${n} 把鑰匙和線索都還在` : ''}。`]], () => bd0.call(this, notes));
        }
        const q = G.final.q || [];
        if (q.length) { const lines = []; while (q.length) lines.push(...Final.morning(q.shift())); if (lines.length) return UI.dialog(lines, () => bd0.call(this, notes)); }
      }
      return bd0.call(this, notes);
    };
    // 夜晚：料理對決當天，食仙留下來說話
    const tn0 = Game.toNight;
    Game.toNight = function () {
      if (Final.open() && G.final.night) { const k = G.final.night; G.final.night = null; return UI.dialog(Final.nightLines(k), () => tn0.apply(this, arguments)); }
      return tn0.apply(this, arguments);
    };
    // 主畫面：輪迴已破
    const st0 = Game.showTitle;
    Game.showTitle = function () {
      const out = st0.apply(this, arguments);
      try {
        const r = Final.rec(), box = document.querySelector('#overlay .title-box');
        if (r && box) {
          const btns = box.querySelector('.title-btns');
          const tag = document.createElement('div'); tag.className = 'title-final';
          tag.textContent = `✦ 輪迴已破・掌櫃 ${r.name}・帳已兩訖 ✦`;
          box.insertBefore(tag, btns);
          const b = document.createElement('button'); b.className = 'btn big'; b.dataset.final = 'read'; b.textContent = '📜 終章紀錄';
          btns.insertBefore(b, btns.children[btns.children.length - 1] || null);
        }
      } catch (e) { }
      return out;
    };
    if (typeof UI !== 'undefined' && UI.moreQuests) { const mq0 = UI.moreQuests; UI.moreQuests = function (kind) { const h = mq0.apply(this, arguments) || ''; return kind === 'main' ? h + Final.questHTML() : h; }; }
    if (typeof UI !== 'undefined' && UI.renderTop) { const rt0 = UI.renderTop; UI.renderTop = function () { Final.sync(); return rt0.apply(this, arguments); }; }
    try { if (document.querySelector('#overlay .title-screen') && Final.rec()) Game.showTitle(); } catch (e) { }
  });
})();
