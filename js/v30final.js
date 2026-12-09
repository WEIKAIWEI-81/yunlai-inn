// ============================================================
//  v30：最終主線「萬劫歸一」＋最終祕境「萬劫迴廊」——打破輪迴
//  ・全蒐集（萬象之卷收齊）之後的隔天早上開啟；沒打完就整條帶到下一輪（鑰匙、線索都留著）
//  ・萬劫迴廊五層，每一層往下都要一把鑰匙：
//      燼之鑰（熔岩深淵的「燼中客」）→ 空之鑰（倒影城的「空席主」）→ 歸之鑰（青丘祭壇的「未歸人」）
//      → 還願鑰（十二月初九，料理對決贏過雲中食仙的獎品）
//    三隻新的隱藏頭目要先在迴廊裡找到線索才會現身，所以整條主線散在一整年裡，最後一夜是十二月初九
//  ・打倒盡頭的「無終劫主」→ 終章劇情 → 完整的總結報告 → 回到主畫面
//    之後不再有「下一周目」：通關紀錄與存檔清掉，主畫面留下「輪迴已破」和終章紀錄
//  （載入順序：… → v30lovers → v30looks → v30final → …）
// ============================================================
const FINAL_KEY = 'yunlai_inn_final_v1';
const FINAL_ROUNDS = '一千零九十四';
const FINAL_KEYS = [
  { k: 'k1', name: '燼之鑰', from: '熔岩深淵的燼中客' },
  { k: 'k2', name: '空之鑰', from: '倒影城的空席主' },
  { k: 'k3', name: '歸之鑰', from: '青丘祭壇的未歸人' },
  { k: 'k4', name: '還願鑰', from: '十二月初九料理對決贏過雲中食仙' },
];

const FINAL_AREA = { name: '萬劫迴廊', icon: 'cloudtea', fin: true, gain: '魄、寶物、每一輪留下的東西',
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
  { id: 'jl5', name: '萬劫・無終之門', lv: 110, cost: 48, nodes: 3, desc: '長廊的盡頭是一扇沒有門板的門。門框上刻滿了「正」字，一筆一輪。門裡有兩個人：一個在撥算盤，一個坐在旁邊，手裡握著一把刻刀。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.08, n: [1, 1] }, { k: 'tool', p: 0.15 }],
    enemies: [['skyguard', 185], ['chimepuppet', 185], ['echopuppet', 185]], special: { 1: 'boss_jl5' } },
] };

// 三隻新的隱藏頭目：放在以前就去過的地方
const FINAL_HIDDEN = [
  { id: 'jinzhong', key: 'k1', area: 'quarry', floor: 'q5', clue: 'c1', ev: 'boss_fin1' },
  { id: 'kongxi', key: 'k2', area: 'jing', floor: 'jy2', clue: 'c2', ev: 'boss_fin2' },
  { id: 'weigui', key: 'k3', area: 'fox', floor: 'f5', clue: 'c3', ev: 'boss_fin3' },
];
const finKey = (x, k, lines) => { if (G.final) { G.final.keys = G.final.keys || {}; G.final.keys[k] = true; (G.final.q = G.final.q || []).push(k); } Final.flags(); x.rep(150); const po = typeof Soul !== 'undefined' ? Soul.give(30) : 0; return [...lines, `（獲得「${FINAL_KEYS.find(e => e.k === k).name}」。名聲 +150${po ? `、魄 +${po}` : ''}）`]; };
const FINAL_ENEMIES = {
  jinzhong: { name: '燼中客', spr: 'ghost', L: 172, tags: ['spirit'], boss: true, fin: true, mech: 'ember', hp: 2.0, atk: 1.1,
    pal: { o: '#100400', h: '#3a1408', w: '#ffd8a0', e: '#ff5010', r: '#7a2a10', a: '#ff9040', b: '#c84a18' },
    reward: (x) => finKey(x, 'k1', ['那個人倒下的時候，火光裡浮出一幕你沒見過的景象：三月，雲來客棧燒成了一片白地。有個人跪在灰裡，用手一捧一捧地挖，挖到指甲都翻了起來。',
      '你這一年，客棧沒有失過火。你記得的每一輪，都沒有。', '——那麼，這是誰記得的？', '灰燼散去，地上留下一把燒得發黑的鑰匙，握在手裡還是燙的。']) },
  kongxi: { name: '空席主', spr: 'soldier', L: 174, tags: ['spirit'], boss: true, fin: true, mech: 'emptyseat', hp: 2.0, atk: 1.1,
    pal: { o: '#08080c', a: '#5a5a6a', b: '#2a2a34', c: '#a0a0b8', e: '#c8d8ff', y: '#6a6a80', w: '#e0e0f0' },
    reward: (x) => finKey(x, 'k2', ['那隻碗掉在地上，碎了。你看見了那一輪：客棧一個客人也沒有。七月，「你」親手摘下招牌，揹著包袱離開了桃溪鎮，一次也沒有回頭。',
      '空蕩蕩的大堂裡，有個人蹲在門框邊，拿小刀一筆一筆刻著什麼。刻完最後一筆，他抬起頭。', '是叔父。', '門框上的「正」字密密麻麻，從門檻一直刻到屋樑。', '碎碗片裡，躺著一把冰涼的鑰匙。']) },
  weigui: { name: '未歸人', spr: 'soldier', L: 176, tags: ['spirit'], boss: true, fin: true, mirror: true, mech: 'noreturn', hp: 2.05, atk: 1.12,
    pal: { o: '#0a0610', a: '#4a6a9a', b: '#2a3a5a', c: '#e8d8b0', e: '#ffffff', y: '#8a7a60', w: '#f0f0ff' },
    reward: (x) => finKey(x, 'k3', ['他沒有倒下，只是慢慢坐回了祭壇邊，像是終於可以休息了。「原來……有人回去了啊。那就好。」',
      '你看見了第一年的九月：叔父趕回來的時候，已經晚了一步。他把你從祭壇上背起來，一路背下山，又一路背上雲海，跪在那口鐘的前面。',
      '「拿我的明天去換。」', '「你的明天，只夠換他一年。」', '「那就一年一年換。」', '鐘響了。一月初一，你在客棧裡醒來，什麼都不記得。',
      '他消失的地方，留下一把很舊的鑰匙。鑰匙上繫著一截紅繩——是你小時候，叔父綁在你手腕上的那一條。']) },
  jiezhu: { name: '無終劫主', spr: 'ghost', L: 180, tags: ['spirit'], boss: true, fin: true, mech: 'samsara', hp: 2.2, atk: 1.12,
    pal: { o: '#06040c', h: '#2a2040', w: '#f0e8ff', e: '#ffd060', r: '#5a4a8a', a: '#c8b8ff', b: '#8a70d0' },
    reward: (x) => {
      x.flag('jieBroken', true); x.rep(500);
      if (G.final) G.final.done = true;
      return ['劫主沒有倒下。它把算盤往桌上一擱：「打得贏我，沒有用。帳要結。' + FINAL_ROUNDS + '年，連本帶利——誰還？」',
        '叔父站了起來。「我。本來就是我借的。」他回頭看了你一眼，笑了一下，像小時候哄你睡覺那樣。「這一次，換我不回來了。」',
        '「等一下。」你把懷裡的東西放到桌上——那本一頁不缺的萬象之卷。',
        '「這' + FINAL_ROUNDS + '年不是借的，是過的。每一輪，進門的客人都是吃飽了才走的。每一道菜都有人說過好吃；每一個留下來的人，都是自己願意留下來的。」',
        '「你要帳？這就是帳。一筆一筆，早就還了。」',
        '劫主低頭翻開它自己的帳簿。每一行「欠」字的後面，不知道什麼時候都被人添上了一筆——是一道菜名。它一頁一頁翻下去，翻到最後一頁，沉默了很久。',
        '「……兩訖。」它闔上帳簿，頂著你的臉，第一次笑了。「客官慢走。」', '（名聲 +500。輪迴，到此為止。）'];
    } },
};
const FINAL_INFO = {
  jinzhong: '穿著半截燒焦圍裙的人影，站在熔岩邊上。那是某一輪的掌櫃——那一輪，雲來客棧在三月燒成了白地。',
  kongxi: '倒影城裡有一間沒點燈的客棧，掌櫃坐在空桌前，擦著同一隻碗。那是某一輪的掌櫃——那一輪，一個客人也沒有來。',
  weigui: '躺在青丘祭壇前的人，穿著你開張第一天穿的那件衣服。那是第一年的你——那一年，你沒有回家。',
  jiezhu: '萬劫迴廊盡頭的帳房先生，長著欠帳那個人的臉，撥著一把永遠算不完的算盤。它不是妖，是一筆帳。',
};
const FINAL_TALK = {
  jinzhong: { enc: ['……水。誰有水……'], start: ['火是從灶房起來的。我明明看過灶的。'], hurt: ['燙……'], low: ['招牌……招牌還沒搶出來……'], charge: ['一起燒了吧。'], die: ['……原來，後來沒有再燒過啊。'] },
  kongxi: { enc: ['客官幾位？……啊，又是沒有人。'], start: ['今天也沒有客人。明天也不會有。'], hurt: ['碗還沒擦完。'], low: ['是我做得不夠好吃嗎……'], charge: ['打烊了。'], die: ['你那邊……客人多嗎？……那就好。'] },
  weigui: { enc: ['你來替我了嗎？'], start: ['我也想回家。可是我走不動了。'], hurt: ['好痛……那天也是這麼痛。'], low: ['叔父……還在等我開門……'], charge: ['留下來陪我。'], die: ['原來……有人回去了啊。'] },
  jiezhu: { enc: ['帳我算好了。再來一輪吧。'], start: ['這一次會更好的。每一次，他都這麼說。'], hurt: ['打我沒有用。帳在這裡。'], low: ['……那麼，誰來還？'], charge: ['重來——'], die: ['……兩訖。'] },
};

// 頭目特性
if (typeof BOSS_MECH !== 'undefined') Object.assign(BOSS_MECH, {
  ember: {
    name: '焚棧餘燼',
    tip: '每回合結束，餘燼都會灼傷全隊，而且越燒越旺：每燒一次，它的攻擊 +5%（最多十層）。破防技能打中可以把火撲滅（層數歸零）；被定身的那一回合不會燒。帶破防和定身，速戰速決。',
    atkMul: (b) => 1 + 0.05 * Math.min(10, b.embers || 0),
    hit: (b, dmg, o) => { if (o.broken && b.embers) { b.embers = 0; Explore.log('一擊把火頭打散了——餘燼暫時熄了下去！', 'good'); } return dmg; },
    end: (b, stunned) => {
      if (stunned) { Explore.log(`${b.name}被定住了，火沒有燒起來。`, 'good'); return; }
      b.embers = Math.min(10, (b.embers || 0) + 1);
      C3M.burn(b, 0.16 + 0.02 * b.embers, '餘燼落在身上，綜合體力 -%n。');
    },
    st: (b) => `🔥 餘燼 ${b.embers || 0} 層`,
  },
  emptyseat: {
    name: '門可羅雀',
    tip: '空蕩蕩的大堂吞掉聲音：術法、劍氣的傷害減半，物理攻擊照常。每三回合它會「又熬過一個月」：回復最大體力 5%、攻擊 +8%（被定身的那一回合不會）。蓄力重擊會讓一名沒防禦的隊員愣住一回合。多帶物理主攻和定身。',
    hit: (b, dmg, o) => (o.mag || o.qi) ? dmg * 0.5 : dmg,
    atkMul: (b) => 1 + 0.08 * (b.months || 0),
    end: (b, stunned) => {
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了——這個月，沒有熬過去。`, 'good'); return; }
      b.months = (b.months || 0) + 1;
      const heal = Math.round(b.hpMax * 0.05); b.hp = Math.min(b.hpMax, b.hp + heal);
      Explore.log(`${b.name}又熬過了一個月：回復 ${heal} 點體力，出手更重了。`, 'boss');
    },
    heavy: (b, r) => C3M.charm(b, r, '「打烊了。」空蕩蕩的大堂只剩回音——%s愣住了，%s下回合無法行動！'),
    st: (b) => `🪑 空席 ${b.months || 0} 個月（術法減半）`,
  },
  noreturn: {
    name: '歸心似箭',
    tip: '它越接近倒下就越不想倒下：體力每少一成，攻擊就 +6%。每四回合「那一天」重演一次，全隊受到一次重創（被定身的那一回合不會）。蓄力重擊會拉住一名沒防禦的隊員。前半段穩穩打，定身留給第四、第八回合，最後一口氣收掉。',
    atkMul: (b) => 1 + 0.6 * (1 - Math.max(0, b.hp) / b.hpMax),
    end: (b, stunned) => {
      if (b.round % 4 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了——那一天，沒有重演。`, 'good'); return; }
      C3M.burn(b, 0.75, '祭壇的封印又破了一次——那一天重演，綜合體力 -%n。');
    },
    heavy: (b, r) => C3M.charm(b, r, '「留下來陪我。」他拉住了%s的手——%s下回合無法行動！'),
    st: (b) => `🕯 第 ${Math.ceil(b.round / 4) * 4} 回合「那一天」重演`,
  },
  samsara: {
    name: '周而復始',
    tip: '每四回合劫主會「重來」一次：回復最大體力的 6%，攻擊 +7%（可以疊加）。被定身的那一回合不會重來，所以定身要留到第四、第八回合；拖得越久越難打。體力剩一半時它會「結帳」，全隊受到一次重創。蓄力重擊打完，還會再震全隊一次。',
    atkMul: (b) => 1 + 0.07 * (b.loops || 0),
    end: (b, stunned) => {
      if (!b.billed && b.hp <= b.hpMax * 0.5) { b.billed = true; C3M.burn(b, 0.8, '「結帳。」算盤上的珠子一起砸了下來，綜合體力 -%n。'); Explore.log('劫主臉上的皮像紙一樣捲了起來——底下還是你的臉，只是老了很多很多。', 'boss'); }
      if (b.round % 4 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了——這一次沒能重來。`, 'good'); return; }
      b.loops = (b.loops || 0) + 1;
      const heal = Math.round(b.hpMax * 0.06); b.hp = Math.min(b.hpMax, b.hp + heal);
      Explore.log(`算盤一響——第 ${b.loops} 次「重來」。${b.name}回復了 ${heal} 點體力，出手更重了！`, 'boss');
    },
    heavy: (b, r) => { C3M.burn(b, 0.35, '「再來一次。」同樣的一擊又落了下來，綜合體力再 -%n。'); },
    st: (b) => `🧮 重來 ${b.loops || 0} 次${b.billed ? '・已結帳' : ''}`,
  },
});

const finClue = (k) => { if (G.final) { G.final.clues = G.final.clues || {}; if (!G.final.clues[k]) { G.final.clues[k] = true; if (k === 'c4') (G.final.q = G.final.q || []).push('c4'); } } };
const finHas = (k) => !!(G.final && ((G.final.keys || {})[k] || (G.final.clues || {})[k]));
if (typeof EX_EVENTS !== 'undefined') Object.assign(EX_EVENTS, {
  jl_doors: { cond: () => !finHas('c1'), make: (x) => ({
    title: '燒焦的門', text: '每一扇門後都是同一個早晨：另一個你踩著板凳掛招牌，手忙腳亂。只有一扇門不一樣——它燒得焦黑，摸上去還是燙的，門縫裡滲出煙味。門板上有人用指甲刻了一行字：「火最深的地方。」',
    choices: [
      { text: '把手按在門上', fn: () => { finClue('c1'); x.exp(200); return '門沒有開。可是掌心貼上去的一瞬間，你聽見門後有人在咳嗽，還有木頭燒裂的聲音。你記得的每一輪，客棧都沒有失過火。——火最深的地方……礦坑底下的熔岩深淵？（經驗 +200。線索：熔岩深淵）'; } },
      { text: '幫隔壁那個自己把招牌扶正', fn: () => { finClue('c1'); x.rep(80); x.stamina(15); return '那個你回過頭，笑著說了聲「多謝」，像霧一樣散了。只有那扇燒焦的門還在，怎麼也推不開。「火最深的地方」——礦坑底下的熔岩深淵？（名聲 +80、體力 +15。線索：熔岩深淵）'; } },
    ] }) },
  jl_table: { cond: () => !finHas('c2'), make: (x) => ({
    title: '不散之席', text: '長桌邊有一個空位，碗筷擺得整整齊齊。你以為是替你留的——走近一看，名牌上寫的不是你的名字，是「雲伯」。',
    choices: [
      { text: '問旁邊的客人', fn: () => { finClue('c2'); x.exp(240); return '「雲掌櫃啊？他每一輪都來坐一坐。菜一口不動，看一眼門口就走。」客人夾了一筷子菜，「上回他說，要去看一間沒有點燈的客棧。城是倒過來的那個地方。」叔父不是每年都出門遠行嗎？他為什麼會在這裡有位子？（經驗 +240。線索：鏡淵的倒影城）'; } },
      { text: '把那副碗筷收起來', fn: () => { finClue('c2'); x.item('moondew', 2); return '碗底壓著一張字條，是叔父的字：「倒影城，無燈之棧。看過了，還是一樣。」他不是每年都出門遠行嗎？（瑤池月露 ×2。線索：鏡淵的倒影城）'; } },
    ] }) },
  jl_ledger: { cond: () => !finHas('c3'), make: (x) => ({
    title: '第一年的帳', text: `帳簿每一輪一本。最新的那一本是你的字，往前翻了幾本，字跡變了——是叔父的。你數了數書架：${FINAL_ROUNDS}本。你記得的，只有最後幾本。最舊的那一本，封皮上寫著「第一年」。`,
    choices: [
      { text: '翻開它', fn: () => { finClue('c3'); x.exp(280); return `帳只記到九月。最後一行的墨是抖的：「九月十七。青丘封印破。${G.playerName}，歿。得年十七。」你把那一行看了很多遍。第一年的你，沒有活過九月。（經驗 +280。線索：狐仙古林的青丘祭壇）`; } },
      { text: '不看，放回去', fn: () => { finClue('c3'); x.stamina(20); return `你把它塞回書架，一張夾在裡面的紙掉了出來。上面只有一行字，墨是抖的：「九月十七。青丘封印破。${G.playerName}，歿。得年十七。」——有些事，不是不翻開就不存在。（體力 +20。線索：狐仙古林的青丘祭壇）`; } },
    ] }) },
  jl_room: { cond: () => !finHas('c4'), make: (x) => ({
    title: '沒有解開的行囊', text: '二樓，叔父的房間。行囊捆得好好的，擱在床腳，繩結上積了厚厚一層灰——從來沒有解開過。桌上有一封信，信封上寫著你的名字。',
    choices: [
      { text: '拆開信', fn: () => { finClue('c4'); x.exp(300); return `「${G.playerName}：我沒有遠行。每年一月初一，我走進這條廊；十二月初十，走出去看你一眼。」「不要開最後那扇門。門一開，帳就要結——這一千多年是借的。借的人是我，可是抵押的，是你那條命。」「鑰匙我押在老友那裡。他答應過我：除非你做的菜贏得了他，否則到死都不交出來。他那張嘴刁得很，你贏不了的。——這樣最好。」（經驗 +300。線索：十二月初九，雲中食仙的料理對決）`; } },
    ] }) },
  boss_fin1: { boss: 'jinzhong', cond: () => finHas('c1') && !finHas('k1'), make: bossEvent('jinzhong', '熔岩邊站著一個人，背對著你們。他身上的圍裙燒得只剩半截——那是雲來客棧的圍裙。他轉過身來，臉被火光照得看不清：「……水。誰有水？」') },
  boss_fin2: { boss: 'kongxi', cond: () => finHas('c2') && finHas('k1') && !finHas('k2'), make: bossEvent('kongxi', '倒過來的桃溪鎮裡，有一間沒有點燈的雲來客棧。掌櫃坐在空桌前，一遍一遍擦著同一隻碗。他抬起頭：「客官幾位？……啊。又是沒有人。」') },
  boss_fin3: { boss: 'weigui', cond: () => finHas('c3') && finHas('k2') && !finHas('k3'), make: bossEvent('weigui', '祭壇前躺著一個人，穿著你開張第一天穿的那件衣服。他慢慢坐了起來，看著你，像是等了很久：「你來替我了嗎？」') },
  boss_jl5: { boss: 'jiezhu', cond: (x) => !x.flag('jieBroken'), make: (x) => ({
    title: '無終劫主', text: '門裡的人穿著掌櫃的衣服，頭也不抬地撥著算盤。「帳我算好了。這一輪有三件事沒做到最好。再來一輪吧，這一次會更好。」他抬起頭——那是你的臉。旁邊的人猛地站了起來，鬢髮全白，手裡還握著刻刀。是叔父。「誰讓你來的！回去！門一關，就當沒來過——」',
    choices: [
      { text: '「叔父，我來接你回家。」', fn: () => { x.fight('jiezhu'); return '算盤珠子嘩地一聲全部歸位。「要結帳？」頂著你的臉的那個人站了起來，「那就先看看，你拿什麼結。」'; } },
      { text: '先撤退，養足精神再來', fn: () => '你退了一步。叔父鬆了一口氣，又坐了回去，背影比你記得的小了很多。' },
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
      if (!EX_AREA_ORDER.includes('jie')) EX_AREA_ORDER.push('jie');
      for (const h of FINAL_HIDDEN) { const f = floorOf(h); if (f) { f.special = f.special || {}; if (!f.special[1]) f.special[1] = h.ev; } }
      if (typeof BESTIARY_WHERE !== 'undefined') Object.assign(BESTIARY_WHERE, { jinzhong: ['q5'], kongxi: ['jy2'], weigui: ['f5'], jiezhu: ['jl5'] });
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
    L.say('haire', '鐘停了，輪迴卻沒有停——因為讓一切重來的，從來不是那口鐘。');
    L.say('mohui', '櫃檯後的鏡子裡，多了一條走廊。以前沒有的。');
    L.say('mohui', '還有一件事。讓一切重來的那個人，一直都在這間客棧裡。鏡子只照得出一個背影——穿著掌櫃的衣服。');
    if (!G.companions.mohui) L.n('櫃檯後的鏡子裡，多了一條以前沒有的走廊。走廊深處有一個背影——穿著掌櫃的衣服。');
    L.p('……是我？');
    L.say('mohui', '我不知道。可是走到底的人，就再也不能「重來」了。你想清楚。');
    L.say('zhongwan', '鐘樓後面有一道門，我守了那麼久，一次也沒打開過。它今天早上，自己開了。');
    L.p('那就去看看。');
    L.n('【最終主線「萬劫歸一」開啟】夜間祕境多了「萬劫迴廊」。長廊每往下一層，都要一把鑰匙。');
    return L;
  },
  // 拿到鑰匙／線索之後，隔天早上大家的反應
  morning(k) {
    const L = Final._L();
    if (k === 'k1') {
      L.n('隔天早上。那把燒黑的鑰匙擱在櫃檯上，到現在還是溫的。');
      L.say('mohui', '我記得的輪數比你多一些。可是沒有一輪，客棧失過火。');
      L.say('haire', '歸墟的燈也沒有照過那一輪。它比我們所有人記得的，都還要早。');
      L.say('zhongwan', '鐘面上刻的日期，我數過，比你們說的多得多。我一直以為……是刻錯了。');
      L.p('有人記得比我們更早的事。那個人，一直在數。');
      L.n('【燼之鑰】萬劫迴廊第二層的門可以開了。');
    } else if (k === 'k2') {
      L.n('隔天早上。大堂裡沒有人說話。');
      L.say('lian', '雲伯……一直在數？他不是每年都出門遠行嗎？');
      L.say('mohui', '那就說得通了。鏡子裡那個穿掌櫃衣服的背影，不是你。讓一切重來的人，是他。');
      L.say('qing', '把人關在同一年裡，一遍又一遍，連問都不問一聲。這算哪門子的叔父！');
      L.say('shan', '少掌櫃，這事不對勁。就算是長輩，也得當面問個明白。');
      L.say('haire', '先別急著恨。守燈的人都知道——肯一筆一筆數下去的，通常是最痛的那一個。');
      L.p('……我要當面問他。');
      L.n('【空之鑰】萬劫迴廊第三層的門可以開了。');
    } else if (k === 'k3') {
      L.n('隔天早上。那截紅繩繫在你的手腕上，沒有人問是哪裡來的。');
      L.say('qing', '……前些天的話，我收回。');
      L.say('mohui', FINAL_ROUNDS + '輪。他把自己的明天一年一年押出去，換你一年一年重新醒過來。');
      L.say('lian', '那雲伯每年年底回來……');
      L.say('haire', '是走出來看你一眼。看你還活著，再走回去。');
      L.say('zhongwan', '我守了那麼久的鐘，原來是在替他收帳。……對不起。');
      L.p('第一年的我，沒有活過九月。現在站在這裡的我，是他一年一年換來的。');
      L.n('【歸之鑰】萬劫迴廊第四層的門可以開了。');
    } else if (k === 'c4') {
      L.n('隔天早上。你把那封信念給大家聽。念完，很久沒有人開口。');
      L.say('lian', '那就不要開了。再來一輪……再來一輪有什麼不好？大家都在，你也在。');
      L.say('mohui', '我以前也是這麼想的，所以鏡淵裡才住著一隻千悔魘。');
      L.say('mohui', '「一位掌櫃幾百年來的悔恨」——我一直以為那是哪個古人。是雲伯的。他的悔恨多到，自己長成了妖。');
      L.say('shan', '門一開，少掌櫃的命就沒了。門不開，雲伯就得在裡面走第一千零九十五年。這趟鏢，怎麼押都是賠。');
      if (G.partner && G.companions[G.partner]) L.push([G.partner, '你去哪，我就去哪。可是你要活著回來——這是條件，不是商量。']);
      L.p('他一個人在裡面走了一千年。我不能讓他再走一年。');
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
      L.push([X, '這一桌，我等了' + FINAL_ROUNDS + '年。']);
      L.push([X, '你叔父賭你贏不了我，我賭你贏得了。他每一輪都輸一點，只是每一輪都不肯認。']);
      L.p('門一開，我會死嗎？');
      L.push([X, '帳是一定要結的。可是小子，帳上只寫了一個「欠」字，沒寫「拿什麼還」。']);
      L.push([X, '做了這麼多年掌櫃，客人吃完了飯，帳是怎麼結的——這個，你該比我懂。']);
      L.n(Final.keyCount() >= 4 ? '【還願鑰】四把鑰匙齊了。今晚是這一年的最後一夜——萬劫迴廊可以直接從第四層走進去。' : '【還願鑰】最後一把鑰匙到手了。可是前面的門還沒有開完——這一年結束後，鑰匙和線索都會帶到下一輪。');
    } else {
      L.push([X, '還差一點。……你叔父要是知道了，大概會鬆一口氣。']);
      L.push([X, '我不會。明年，我再來。']);
      L.n('【還願鑰】沒有拿到。這一年會照常結束；已經拿到的鑰匙和線索，都會帶到下一輪。');
    }
    return L;
  },
  endLines() {
    const L = Final._L();
    L.n('算盤上的珠子滾了一地。長廊兩側的門，一扇接一扇關上，最後只剩一扇還開著——門後，是今天。');
    L.push(['uncle', '……我以為你知道了以後，會恨我。']);
    L.p('恨過兩天。');
    L.push(['uncle', '哈。兩天。……像我。']);
    L.n('你扶著他往外走。他每走一步，頭髮就白一分——一千年的明天，一口氣全落回了他身上。走到門口的時候，他已經是一個很老很老的人了。');
    L.say('lian', '雲伯！');
    L.push(['uncle', '沒事、沒事。老是老了，可是你們看——']);
    L.n('他在門檻上用力跺了一腳。');
    L.push(['uncle', '是走著出來的。']);
    L.say('zhongwan', '我聽見了。這是我第一次聽見「什麼都沒有響」的早晨。……明天，真的會來。');
    L.say('haire', '我不用再替誰記著了。從今天起，大家都會記得，也都會忘記——像普通人那樣。真好。');
    L.say('mohui', '鏡淵裡那隻千悔魘，今天早上散了。鏡子現在照出來的，只有站在它前面的人。');
    if (G.partner && G.companions[G.partner]) L.push([G.partner, '活著回來了。'], ['player', '活著回來了。'], [G.partner, '那明年的今天，你也要在。後年的也是。']);
    L.n('十二月初十，打烊之後。雪靜靜地落在桃溪鎮的屋簷上。');
    L.n('門外沒有腳步聲——因為這一次，他是從後院的灶房走出來的，手裡端著一碗麵。');
    L.push(['uncle', '{P}，我回來了。']);
    L.push(['uncle', '……這一次，是真的。從很遠很遠的地方。']);
    L.push(['uncle', '明年的帳，你自己記。我老了，只管吃。']);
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
      <p class="fin-text">第一年，你沒有活過九月。叔父拿自己的明天，一年一年把你換了回來，換了${FINAL_ROUNDS}次。<br>最後替他結清這筆帳的，不是誰的命，是每一輪進門的客人吃飽了才走的那一頓飯。<br>從今以後，客棧裡發生的事只會發生一次。它會被記得，也會被忘記——像所有真正過完的日子那樣。</p>
      ${mains ? `<h3>四條主線</h3><ul class="fin-mains">${mains}</ul>` : ''}
      <h3>留在客棧裡的人</h3><ul class="epilogues"><li><div><b>雲伯</b> <span class="ep-tier">叔父</span><br>老了很多，話也多了很多。每天坐在大堂最靠門的那張桌子，逢人就說：「這間店的掌櫃，是我姪${G.gender === 'f' ? '女' : '子'}。」</div></li>${mates}</ul>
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
      ['打倒熔岩深淵的「燼中客」，拿到燼之鑰', K('k1'), '後山礦坑第五層「熔岩深淵」，一進去探索就會遇到。餘燼每回合燒全隊、越燒越旺：帶破防和定身'],
      ['迴廊第二層「不散之席」：找到那個空位', C('c2') || K('k2'), '在第二層探索到第二次'],
      ['打倒倒影城的「空席主」，拿到空之鑰', K('k2'), '鏡淵第二層「倒影城」。術法、劍氣傷害減半：帶物理主攻，每三回合定身一次'],
      ['迴廊第三層「無字帳房」：找到第一年的帳簿', C('c3') || K('k3'), '在第三層探索到第二次'],
      ['打倒青丘祭壇的「未歸人」，拿到歸之鑰', K('k3'), '狐仙古林第五層「青丘祭壇」。體力越低打人越痛，每四回合全隊重創：定身留到第四、第八回合'],
      ['迴廊第四層「無人之棧」：讀叔父房裡的信', C('c4') || K('k4'), '在第四層探索到第二次'],
      ['十二月初九的料理對決贏過雲中食仙，拿到還願鑰', K('k4'), '只有這一天、只有贏才拿得到；輸了就帶著前面的鑰匙到下一輪'],
      ['當晚走進第五層「無終之門」，打倒無終劫主', done, '十二月初九是這一年的最後一夜；迴廊可以直接從去過的最深一層（最多第四層）進去。劫主每四回合「重來」一次，半血時「結帳」'],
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
