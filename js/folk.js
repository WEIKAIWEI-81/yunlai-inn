// 用途：主角性別與白芷、墨羽、阿牛、孫婆婆
// ============================================================
//  v8：主角性別、四位新夥伴（白芷、墨羽、阿牛、孫婆婆）
// ============================================================

// ---------------- 主角性別 ----------------
// 性別不影響可以和誰發展感情，只會改變外觀與部分對話。
// 文字標記：{男版|女版}。女主角時，別人說話裡的「你」會改成「妳」（「你們」不變）。
const PLAYER_LOOKS = {
  m: { ...LOOKS.player },
  f: { skin: '#f6d3b3', hair: '#2b2230', style: ['ponytail', 'flower'], acc: '#f07a8a', cloth: '#4a6a8a', clothS: '#38506a', accent: '#c8a050', pants: '#3a2a20' },
};
const DEFAULT_NAME = { m: '雲生', f: '雲裳' };
const Gender = {
  is() { return !!(typeof G !== 'undefined' && G && G.gender === 'f'); },
  apply(g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    LOOKS.player = { ...PLAYER_LOOKS[g && g.gender === 'f' ? 'f' : 'm'] };
  },
  tx(s, who) {
    if (typeof s !== 'string' || !s) return s;
    const f = Gender.is();
    // {你}：這個「你」不跟著主角性別變成「妳」。夥伴對男性夥伴（或性別跟著主角變的夥伴）說話時用。
    let keep = false;
    if (s.indexOf('{') >= 0) {
      s = s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (f ? b : a));
      if (typeof G !== 'undefined' && G) s = s.replace(/\{P\}/g, G.playerName);
      if (s.indexOf('{你}') >= 0) { s = s.replace(/\{你\}/g, '\u0001'); keep = true; }
    }
    if (f && who !== 'player') s = s.replace(/你(?!們)/g, '妳');
    if (keep) s = s.replace(/\u0001/g, '你');
    return s;
  },
};

// 把資料裡的某一句台詞換掉（找不到就略過）
function swapLine(lines, oldText, newText) {
  const l = lines && lines.find(x => x[1] === oldText);
  if (l) l[1] = newText; else if (typeof console !== 'undefined') console.warn('swapLine miss', oldText);
}
// 序章與結局：依主角性別有不同的台詞
// （v52：叔父交代客棧那一句已照改稿重寫，不再另外插性別句）
for (const ch of CHALLENGERS) if (ch.intro) ch.intro = ch.intro.replace('毛頭小子', '{毛頭小子|黃毛丫頭}');
ROMANCE.aishan.ask = ROMANCE.aishan.ask.map(l => [l[0], l[1].replace('分一半給他', '分一半給{他|她}')]);
// 夥伴閒聊：多一句依主角性別而不同的話
const GENDER_CHAT = {
  lian: '{少掌櫃又長高了，冬衣得重新縫了。|少掌櫃，這支桃木簪是阿蓮削的……配妳正好。}',
  qing: '{少掌櫃，你一個大男人，怎麼比我還怕蟲啊？|少掌櫃，我教妳兩招防身術吧！姑娘家出門在外，要會保護自己！}',
  mo: '{掌櫃年少有為，在下佩服。|古有木蘭代父從軍，今有掌櫃代叔掌店。巾幗不讓鬚眉，在下佩服。}',
  miao: '{你的頭髮好硬喔，像稻草！|你的頭髮好香喔，跟桃花一樣！}',
  shan: '{小掌櫃，改天俺教你喝酒，男子漢得有點酒量！|小掌櫃，有哪個不長眼的敢欺負妳，跟俺說一聲！}',
  jiu: '{小掌櫃長得倒挺俊，可惜還是個毛頭小子。|小掌櫃生得這麼標緻，鎮上的媒婆怕是要踏破門檻了。}',
  tie: '{少掌櫃，你力氣太小了，要不要跟我一起掄大錘？|少掌櫃，誰說姑娘家不能當家？我們一起撐起一片天！}',
  xuan: '{少掌櫃面相不凡，日後必成一方豪傑！|少掌櫃眉清目秀，日後必是一方女中豪傑！}',
  jinling: '{哼，一個大男人當掌櫃，倒是比我想的細心。|哼，同樣是姑娘家當家，我才不會輸給你。}',
  shenyan: '{少掌櫃，夜路別一個人走。……這是捕快的職責。|少掌櫃，夜路別一個人走。妳要是出了什麼事……我會很麻煩。}',
  ruyan: '{書裡的少年掌櫃，就照你的樣子寫了。|書裡的女掌櫃，就照妳的樣子寫了，要寫得英姿颯爽！}',
  aishan: '{少掌櫃，我們那裡的男人，都會騎馬唱歌！我教你！|少掌櫃，我們那裡的姑娘，都會跳很美的舞！改天我教妳！}',
};
for (const id in GENDER_CHAT) if (COMPANIONS[id] && COMPANIONS[id].chat) COMPANIONS[id].chat.push(GENDER_CHAT[id]);
// 客人的閒話
GUEST_LINES.chatter = GUEST_LINES.chatter.map(t => (t === '掌櫃的真年輕啊。' ? '{掌櫃的真年輕啊。|女掌櫃耶，真少見。}' : t));
GUEST_LINES.arrive.push('聽說這兒的{少掌櫃|女掌櫃}很有本事！');

// ============================================================
//  四位新夥伴
// ============================================================
Object.assign(LOOKS, {
  baizhi: { skin: '#f6d8bc', hair: '#2b2230', style: ['long', 'headband'], acc: '#4a9a7a', cloth: '#e8eee0', clothS: '#c0c8b8', accent: '#4a8a6a', pants: '#4a5a4a' },
  moyu:   { skin: '#e8b890', hair: '#1a1418', style: ['ponytail'], acc: '#1a1418', cloth: '#4a5a34', clothS: '#34401f', accent: '#a07040', pants: '#3a2a1a' },
  aniu:   { skin: '#c8906a', hair: '#2a1a14', style: ['short', 'headband'], acc: '#e0e0d0', cloth: '#a08050', clothS: '#7a6038', accent: '#5a3a20', pants: '#4a3a28' },
  sunpo:  { skin: '#efc8a8', hair: '#d8d4cc', style: ['bun'], acc: '#b0a8a0', cloth: '#7a4a6a', clothS: '#5a3450', accent: '#e0c070', pants: '#3a2a30' },
});
Object.assign(COMPANIONS, {
  baizhi: {
    name: '白芷', title: '遊方女醫', lv: 22, attr: { cook: 34, speed: 36, charm: 46, str: 24 }, salary: 70, likes: ['補', '清'], spec: { cu: ['蒼嶺'], cat: ['湯羹'] },
    bio: '背著藥箱走遍煙水的女大夫，二十四歲，醫術高明、說話直接。最看不慣有人生病硬撐，誰咳一聲都會被她抓去把脈。',
    chat: ['手伸出來，我替你把把脈。……肝火太旺，少熬夜。', '藥補不如食補。這句話，我是在灶房學會的。', '今天鎮上有個孩子發燒，一帖藥就退了。', '別碰那個罐子！那是我曬的蜈蚣。', '受了傷不准瞞著我。瞞一次，喝三天黃連湯。', '{你們男人就是愛逞強，受了傷也不說。|姑娘家更要愛惜身子，別仗著年輕亂來。}'],
  },
  moyu: {
    name: '墨羽', title: '山中獵戶', lv: 27, attr: { cook: 22, speed: 54, charm: 24, str: 44 }, salary: 60, likes: ['香', '醇', '辣'], spec: { cu: ['赤霞'], cat: ['燒烤'] },   // v168：加辣
    bio: '在荒山腳下長大的年輕獵戶，二十二歲，一把長弓百步穿楊。寡言少語，比起和人說話，更擅長分辨野獸的腳印。',
    chat: ['……山裡要下雨了。風的味道變了。', '野味要先用鹽和酒醃過，腥味才會去掉。', '跑堂？……比追鹿容易。', '你走路太大聲了，山裡的東西隔著三座山都聽得到。', '我爹說，獵人只取需要的，多一隻都不行。', '烤肉要抹辣椒。我爹說，我是他見過最不怕辣的人。', '{你的弓步太鬆了。站穩一點。|妳的手很穩。學射箭的話，應該很快。}'],
  },
  aniu: {
    name: '阿牛', title: '挑夫', lv: 16, attr: { cook: 18, speed: 30, charm: 26, str: 64 }, salary: 40, likes: ['香', '鮮'], spec: { cu: ['家常'], cat: ['飯麵'] },
    bio: '碼頭上力氣最大的挑夫，二十歲，一頓能吃五碗飯。每天收工都來吃一碗陽春麵，憨厚老實，笑起來露出一口白牙。',
    chat: ['嘿嘿，今天扛了三百斤米，一點都不累！', '少掌櫃，還有什麼要搬的？儘管說！', '阿蓮姊的陽春麵，是天底下最好吃的麵。', '俺娘說，吃得下飯的人，什麼苦都扛得住。', '鐵山大哥說要教俺拳腳！俺一定好好學！', '{少掌櫃，俺們來比腕力好不好？|少掌櫃，重的東西放著就好，俺來搬！}'],
  },
  sunpo: {
    name: '孫婆婆', title: '老茶婆', lv: 47, attr: { cook: 46, speed: 20, charm: 60, str: 16 }, salary: 50, likes: ['補', '甜'], spec: { cu: ['蓬海'], cat: ['茶酒'] },
    bio: '四十年前在這條街上開茶館的老婆婆，今年七十歲。耳不聾眼不花，記得鎮上每一戶人家的家務事，一壺老茶能讓吵架的人握手言和。',
    chat: ['乖孫，來，喝口茶再忙。', '四十年前呀，這條街上全是茶館，熱鬧得很。', '客人的臉色，就是最好的帳本。', '老婆子別的不會，看人可準了。', '你叔父小時候啊，最愛偷我的茶餅吃。', '{乖孫一表人才，|乖孫女兒長得真標緻，}鎮上的媒婆都跑來跟婆婆打聽你啦。'],
  },
});
{
  const at = COMPANION_ORDER.indexOf('xiefu');
  COMPANION_ORDER.splice(at < 0 ? COMPANION_ORDER.length : at, 0, 'baizhi', 'moyu', 'aniu', 'sunpo');
}
Object.assign(OUTING_TALK, {
  baizhi: ['夜裡的露水最養藥草。你看，這株是半夏。', '受傷了馬上跟我說，別硬撐。'],
  moyu: ['噓——前面有東西。', '這是山豬的腳印……還是新鮮的。'],
  aniu: ['少掌櫃，背包給俺背！', '天黑了，俺走前面，有什麼先撞到俺。'],
  sunpo: ['老婆子年輕時，也常走這條夜路去挑山泉水。', '慢慢走，慢慢走，急什麼。'],
});
Object.assign(EX_ROLES, {
  baizhi: { skill: { name: '銀針回春', type: 'heal', cost: 0, desc: '回復生命' }, passive: '', tags: ['scholar'] },
  moyu:   { skill: { name: '穿雲箭', type: 'atk', mul: 1.8, vs: { beast: 1.4 }, cost: 6, desc: '攻擊 ×1.8，對野獸再 ×1.4' }, passive: '', tags: ['agile'] },
  aniu:   { skill: { name: '鐵肩硬扛', type: 'guard', cost: 4, desc: '替大家扛下重擊' }, passive: '', tags: ['strong'] },
  sunpo:  { skill: { name: '薑母茶', type: 'heal', cost: 0, desc: '回復生命' }, passive: '', tags: ['cook', 'scholar'] },
});
// 技能：兩位戰鬥派（補師、獵人）、兩位經營派（雜役、櫃檯）
Object.assign(CHAR_SKILLS, {
  baizhi: { school: 'fight', skills: [
    { name: '銀針回春', kind: 'active', lv: 1, type: 'heal', base: 22, k: 'charm', mul: 0.4, once: true, vfx: 'needleheal', desc: '金針過穴，回復大量生命（每場一次）' },
    { name: '妙手仁心', kind: 'passive', rk: 'aff', req: SKQ.aff('baizhi', 50), reqText: '白芷好感 50', fx: { potion: 1.3, snack: 8 }, desc: '藥品回復量 +30%；每場戰鬥後替大家包紮，回復全隊生命的 4%' },
    { name: '金針封穴', kind: 'active', lv: 47, rk: 'lv', type: 'mag', mul: 1.2, stun: true, stunText: '被金針封住了穴道', stunFail: '震落了金針', cost: 5, vfx: 'needle', desc: '術法 ×1.2，敵人下回合無法行動' },
  ] },
  moyu: { school: 'fight', skills: [
    { name: '穿雲箭', kind: 'active', lv: 1, type: 'atk', mul: 1.9, vs: { beast: 1.4 }, cost: 6, vfx: 'arrow', desc: '攻擊 ×1.9，對野獸再 ×1.4' },
    { name: '獵人之眼', kind: 'passive', rk: 'explore', req: () => typeof Bestiary !== 'undefined' && Bestiary.killed() >= 20, reqText: () => `怪物圖鑑擊敗 20 種妖物（${typeof Bestiary !== 'undefined' ? Math.min(20, Bestiary.killed()) : 0}/20）`, fx: { drop: 1.6, ambush: 0.6 }, desc: '打倒妖物更容易拿到食材；遭到埋伏的機率 -40%' },
    { name: '連珠箭雨', kind: 'active', lv: 58, rk: 'lv', type: 'atk', mul: 1.1, aoe: true, sure: true, cost: 8, vfx: 'arrowrain', desc: '攻擊 ×1.1，箭雨落向所有敵人，必定命中' },
  ] },
  aniu: { school: 'biz', skills: [
    { name: '扛把子', kind: 'passive', lv: 1, biz: { job: 'cleaner', attr: { str: 8, speed: 4 } }, desc: '當雜役時體魄 +8、身法 +4' },
    { name: '鐵肩硬扛', kind: 'active', rk: 'story', req: () => G.innLevel >= 3, reqText: '客棧升到「熱鬧酒家」（大場面見多了）', type: 'guard', cost: 4, vfx: 'guard', desc: '敵人蓄力時自動施放：替大家扛下重擊，並反擊' },
    { name: '過肩摔', kind: 'active', rk: 'aff', req: SKQ.aff('aniu', 60), reqText: '阿牛好感 60', type: 'atk', mul: 1.6, duelMul: 1.6, cost: 6, vfx: 'fist', desc: '攻擊 ×1.6；碼頭摔角的絕活，比武時再 ×1.6' },
  ] },
  sunpo: { school: 'biz', skills: [
    { name: '老茶婆', kind: 'passive', lv: 1, biz: { job: 'desk', attr: { charm: 5 } }, bizExp: { all: 0.12 }, desc: '站櫃檯時口才 +5；逢人就教，全店經營經驗 +12%' },
    { name: '薑母茶', kind: 'active', rk: 'event', req: () => State.month() >= 10, reqText: '入冬（十月起），婆婆開始煮薑母茶', type: 'heal', base: 20, k: 'cook', mul: 0.4, once: true, vfx: 'tea', desc: '一碗熱騰騰的薑母茶，回復大量生命（每場一次）' },
    { name: '四十年茶經', kind: 'passive', rk: 'aff', req: SKQ.aff('sunpo', 60), reqText: '孫婆婆好感 60', biz: { job: 'desk', attr: { charm: 5 } }, duelCook: { n: 15, cat: '茶酒' }, desc: '站櫃檯時口才再 +5；料理踢館做茶酒時評分 +15' },
  ] },
});

// ---------------- 羈絆事件（好感 30／60／90） ----------------
Object.assign(BOND_EVENTS, {
  baizhi: [
    { lines: [['narr', '深夜，後院傳來喀啦喀啦的聲音。白芷坐在藥碾子前，一下一下地碾著藥草。'],
      ['baizhi', '吵醒你了？……抱歉。睡不著的時候，我就碾藥。'],
      ['baizhi', '我師父是個鄉下大夫，看病從不收窮人的錢。那年鬧瘟疫，他救了半個村子，自己卻沒撐過去。'],
      ['baizhi', '他常說：「大夫走到哪裡，哪裡就是醫館。」所以我一直到處走。'],
      ['player', '那這裡呢？也算是醫館嗎？'],
      ['baizhi', '……灶房裡天天燉著湯，大概算是吧。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '灶房裡飄出一股濃濃的藥香。白芷和阿蓮圍著一口砂鍋，正在爭論什麼。'],
      ['lian', '人參要最後放，不然苦味會蓋過雞湯的鮮。'],
      ['baizhi', '最後才放的話，藥性就出不來。……那就先用小火煨，煨好再把人參撈出來？'],
      ['narr', '兩人試了七八鍋，最後端出一碗清澈金黃的雞湯。你喝了一口，渾身都暖了起來。'],
      ['baizhi', '藥熬得再好，如果病人捏著鼻子不肯喝，那也是白搭。……燉成雞湯以後，倒是有人搶著喝。']], reward: { recipe: 'ginsengchicken', attr: ['cook', 4], spec: '蓬海' } },
    { lines: [['narr', '一個老漢揹著發燒的孫子，走了三天的山路找到客棧來，鞋底都磨穿了。他說白芷去年在他們村裡看過病，他是一路問人問過來的。'],
      ['baizhi', '燒退了。再吃三帖藥，就能下床跑了。'],
      ['narr', '老漢千恩萬謝，又問了一句：「白大夫，下回孩子要是再燒起來，要上哪裡找妳？」白芷收藥箱的手停了下來。'],
      ['baizhi', '……藥你先帶回去。下個月初一，來這裡複診。'],
      ['narr', '老漢走了很久，她還站在門口。'],
      ['baizhi', '我看了這麼多年的病，從來沒有跟病人約過下一次。因為下個月我在哪裡，連我自己都不知道。'],
      ['player', '那我刻一塊牌子掛在門口，免得他下次又要一路問。'],
      ['narr', '隔天，客棧門口多了一塊小木牌：「雲來醫館・每月初一義診」。來看病的人會順便吃頓飯，客棧也因此熱鬧了不少。']], reward: { attr: ['charm', 5], rep: 80 } },
  ],
  moyu: [
    { lines: [['narr', '清晨，墨羽蹲在客棧後門的泥地上，盯著一串小小的腳印看。'],
      ['moyu', '……是黃鼠狼。昨晚來過雞舍，沒得手。'], ['moyu', '小時候，我在山上放走過一頭白色的小狼。……不知道牠還在不在。'],
      ['moyu', '我爹教我認腳印的時候，我才五歲。他說，山會說話，只是人不肯聽。'],
      // v168（作者 2026-12-20）：墨羽就是沈硯五歲時被狼叼走的弟弟，遊戲裡不說破。爹是啞巴，從狼嘴裡救下他；「墨」是木牌上的字
      ['moyu', '我爹不會說話。這句話，是他用手比給我看的。'],
      ['moyu', '那一年，他從一頭狼的嘴裡把我搶下來。再早以前的事，我都記不得了。'],
      ['narr', '他從箭袋內側解下一塊舊木牌。木牌被摸得發亮，綁著一根發灰的白羽毛，上面刻著一個「墨」字，最後一筆多拖了一道小尾巴。'],
      ['moyu', '我身上只有這個。墨是木牌上的字，羽是我爹給的。他綁上這根羽毛，比給我看：箭要有羽毛，才飛得直。'],
      ['moyu', '他走了以後，我就一個人住在山腳。……已經很久沒有人聽我說這麼多話了。'],
      ['player', '以後想說話，就來找我。'],
      ['moyu', '……嗯。']], reward: { attr: ['speed', 3] } },
    { lines: [['moyu', '少掌櫃，今天教你一道獵人的菜。'],
      ['narr', '墨羽用荷葉把整隻雞包起來，外面糊上一層黃泥，埋進炭火裡。'],
      ['moyu', '山裡沒有鍋，獵人都這樣吃。泥殼敲開的時候，香味會先跑出來。'],
      ['narr', '一個時辰後，泥殼「喀」地裂開，滿院子都是荷葉和雞肉的香氣。']], reward: { recipe: 'beggarchicken', attr: ['cook', 3], spec: '烈陽' } },
    { lines: [['moyu', '獵戶有個規矩。一年裡最好的那支箭，要掛在家門口，替家裡擋災。'],
      ['moyu', '我以前沒有家，所以那支箭一直插在箭袋裡。'],
      ['narr', '墨羽踮起腳，把一支白羽長箭穩穩地掛在雲來客棧的門楣上。'],
      ['moyu', '……現在有了。']], reward: { attr: ['str', 5], rep: 80 } },
  ],
  aniu: [
    { lines: [['narr', '打烊後，阿牛一個人蹲在櫃檯邊，對著一張紙皺眉頭。'],
      ['aniu', '少、少掌櫃……俺想給俺娘寫信，可是俺不識字。'],
      ['aniu', '俺每個月都託人把工錢帶回去。俺娘身體不好，底下還有三個弟妹……'],
      ['player', '我教你。先從你的名字開始。'],
      ['narr', '那一夜，阿牛用他扛慣了米袋的大手，一筆一劃，寫出了歪歪扭扭的「阿牛」兩個字。'],
      ['aniu', '嘿嘿……這是俺第一次寫自己的名字！']], reward: { attr: ['charm', 3] } },
    { lines: [['shan', '小子！碼頭上的人都說{你}阿牛的力氣比牛還大？來，跟俺比劃比劃！'],
      ['narr', '後院裡，鐵山和阿牛扳起了手腕。兩人臉漲得通紅，桌子嘎吱作響。最後「啪」的一聲，桌腳斷了。'],
      ['shan', '哈哈哈！好小子！你力氣是有，就是不會使巧勁。以後每天早上都到後院來，俺教你！'],
      ['aniu', '真、真的？謝謝鐵山大哥！']], reward: { attr: ['str', 4], spec: '鼎嶽' } },
    { lines: [['narr', '一位瘦小的婦人提著一籃雞蛋，怯生生地走進客棧。'],
      ['aniu', '娘！妳怎麼來了！'],
      ['narr', '「俺收到信了。牛兒說，掌櫃的教他寫字，還讓他天天吃飽飯……俺沒什麼能報答的，這籃雞蛋，是自家的雞下的。」'],
      ['narr', '婦人還留下了一張蘿蔔排骨湯的方子，那是阿牛從小喝到大的味道。'],
      ['aniu', '少掌櫃，俺這輩子，跟定雲來客棧了！']], reward: { recipe: 'radishsoup', items: { egg: 6 }, attr: ['speed', 4], rep: 60 } },
  ],
  sunpo: [
    { lines: [['sunpo', '乖孫，來，坐下陪婆婆喝杯茶。'],
      ['sunpo', '四十年前，這條街上滿是茶館，我的「一壺春」是最小的一間，可是生意最好。'],
      ['sunpo', '你猜為什麼？因為婆婆記得每個客人愛喝什麼、家裡有什麼煩心事。'],
      ['sunpo', '客人第二回上門的時候，你要是還記得他不吃蔥，他就會來第三回。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '孫婆婆從包袱裡拿出一個小小的紅漆罐子。'],
      ['sunpo', '這是我茶館當年的招牌茶，紅棗配上老薑，冬天喝一碗，從頭暖到腳。'],
      ['sunpo', '這個方子就傳給你嘍。老婆子年紀大了，總得留一點什麼下來。'],
      ['player', '方子我收下。可是我煮的時候，婆婆要在旁邊看著。']], reward: { recipe: 'datetea', attr: ['cook', 3], spec: '雲澤' } },
    { lines: [['narr', '孫婆婆從房裡捧出一把缺了口的舊茶壺，壺身刻著三個字：「一壺春」。'],
      ['sunpo', '茶館收起來以後，就只剩這把壺還跟著我。我本來以為這輩子再也用不上它了。'],
      ['sunpo', '就把它放在大堂吧，拿來給客人泡茶。收在房裡的話，它只會積灰。'],
      ['sunpo', '對了，婆婆還有一道壓箱底的蓬海菜，叫「佛跳牆」。它的香味一飄出去，連和尚都要翻牆過來吃！']], reward: { recipe: 'fotiaoqiang', attr: ['cook', 4], rep: 100 } },
  ],
});

// ---------------- 感情線（好感 100，v103 以前是 95） ----------------
// 主角的性別不影響可以和誰發展感情
Object.assign(ROMANCE, {
  baizhi: { ask: [['narr', '白芷把一個小小的香囊放在你手心，裡面裝著曬乾的白芷花。'], ['baizhi', '這是我配的安神香囊。你最近太累了，睡前放在枕邊。'], ['baizhi', '……還有一件事。我替很多人把過脈，可是從來沒有一個人，讓我自己的心跳得這麼亂。']],
    yes: [['player', '那往後，換我替妳把脈。'], ['baizhi', '……你會嗎？'], ['player', '不會，所以要學一輩子。'], ['baizhi', '……油嘴滑舌。'], ['narr', '白芷別過臉去，耳朵卻紅透了。']],
    no: [['player', '白芷，謝謝妳一直照顧大家。妳是客棧最可靠的大夫。'], ['baizhi', '……嗯。那我就當一輩子的雲來大夫。']] },
  moyu: { ask: [['narr', '月光下，墨羽坐在後院，削著一支新的箭。'], ['moyu', '……我爹說，獵人一輩子只削一支「守心箭」，要送給最想守護的人。'], ['moyu', '我削了很多年，一直不知道要送給誰。'], ['narr', '他把那支箭遞到你面前，耳根通紅。']],
    yes: [['player', '我收下。以後我們互相照應，誰都不用一個人撐著。'], ['moyu', '……嗯。'], ['narr', '墨羽難得地笑了，像山裡的晨霧一下子散開。']],
    no: [['player', '墨羽，這支箭太貴重了。你是我最信得過的夥伴。'], ['moyu', '……那就把它當作夥伴的信物。山裡要是有事，你叫我一聲。']] },
  aniu: { ask: [['aniu', '少、少掌櫃！俺、俺有話要說！'], ['narr', '阿牛滿臉通紅，捧著一碗陽春麵，麵上臥著兩顆荷包蛋。'], ['aniu', '俺娘說，喜歡一個人，就把最好的給{他|她}。俺最好的……就是這碗加兩顆蛋的麵！'], ['aniu', '少掌櫃，你願意……吃俺這碗麵嗎？']],
    yes: [['player', '我吃。以後的每一碗，我們都一起吃。'], ['aniu', '嘿、嘿嘿……俺今天能扛一千斤！']],
    no: [['player', '阿牛，你就像我的家人一樣。'], ['aniu', '家人！好！那俺就是少掌櫃的家人，一輩子護著你！']] },
  sunpo: { famTag: '祖孫', family: [['narr', '孫婆婆把你叫到房裡，從箱底拿出一個紅布包。'], ['sunpo', '乖孫，婆婆一輩子沒兒沒女，老了老了，倒是在這間客棧撿了一屋子孫兒。'], ['sunpo', '這對銀鐲子，是我娘留給我的。往後啊，你就是婆婆的親孫{子|女}了。'], ['narr', '孫婆婆成了你的祖母。（銀鐲子收好了；婆婆另外塞給你 600 文見面禮、回春丹 ×2）']],
    gift: () => { G.money += 600; G.potions.pill = (G.potions.pill || 0) + 2; } },
});
Object.assign(EPI_TIERS, {
  baizhi: { low: '白芷大概又會背起藥箱上路。她走過的村子，往後說不定都會多出一間小小的藥鋪。', mid: '白芷想在鎮上開一間小醫館，每月初一到客棧大堂義診。到了那一天，排隊的人恐怕會從門口排到橋頭。', high: '白芷在寫一部《灶邊方》。等她寫成了，書裡的方子大概有一半都是在雲來客棧的灶房裡試出來的。', love: '白芷說要在後院種滿藥草。照她的脾氣，往後誰也別想逞強，尤其是你。' },
  moyu: { low: '墨羽應該會回到山裡去。往後客棧門口也許會偶爾出現一隻野雞或一袋山菇，沒有留下名字。', mid: '墨羽說不定會成為桃溪鎮的護林人。哪天誰家孩子在山裡迷了路，大概也會是他第一個找到。', high: '墨羽說開春以後，要帶夥計們上山認野菜和獸跡。雲來客棧的野味，過幾年應該會有點名氣。', love: '墨羽把那支守心箭掛在你們的房門上。他說，以後他拉弓，都是為了守著你。他說過的話不多，每一句應該都會算數。' },
  aniu: { low: '阿牛可能會回碼頭當挑夫。不過每天收工，他大概還是會來吃一碗陽春麵。', mid: '再過幾年，阿牛說不定會是客棧的大管事。至於鎮上最重的貨，恐怕還是他一個人扛回來。', high: '阿牛學會了讀書寫字，第一封家書剛寄出去。他娘看了大概會哭一整夜。信的最後一句是：「俺在雲來客棧，過得很好。」', love: '阿牛用三年的工錢蓋了一間小屋，屋頂的瓦是他一片一片扛上去的。他說，扛了一輩子東西，這次想扛起一個家。' },
  sunpo: { low: '孫婆婆說腿腳不靈便，想回老家去住。她要是真的走了，大概會把泡茶的訣竅寫在紙上留給你。', mid: '孫婆婆往後應該還是天天坐在櫃檯邊喝茶。鎮上的大小事，恐怕沒有一件逃得過她的耳朵。', high: '孫婆婆說想在客棧側門重開「一壺春」。開起來以後，鎮上的老人家大概每天都會來這裡下棋聊天。', family: '再過十年就是孫婆婆的八十大壽，你想替她擺上整整二十桌。到時候她大概會拉著你的手，笑得滿臉皺紋：「婆婆這輩子，值了。」' },
});

// ---------------- 加入的劇情 ----------------
const NEW_FOLK = ['baizhi', 'moyu', 'aniu', 'sunpo'];
STORY_DAYS.push(
  // 白芷：客棧裡救人，託你找七星草
  // v156（2026-12-19 使用者要求）：中午營業時的事，改成打烊後回想（eve，story-09 的 v155eve 演）。
  //   早上演會跟踢館隔天金鈴上門那一場接在一起；回想的那幾句畫面褪色、大堂坐滿客人（ui-06 的演出表）
  { id: 'bz_start', day: SD(3, 8), eve: true, cond: () => !G.companions.baizhi,
    lines: () => [
      ['narr', `${G.day === SD(3, 8) ? '三月初八，' : ''}打烊以後，你一邊擦桌子，一邊想著中午發生的事。`],
      ['narr', '中午客人最多的時候，一位住店的商人吃著吃著，忽然臉色發青，一頭栽倒在桌上！'],
      ['lian', '客、客官！您怎麼了？'],
      ['narr', '角落裡一位背著藥箱的女子立刻站了起來，幾步就趕到桌邊，翻開商人的眼皮看了看，然後從袖子裡抽出一排銀針。'],
      ['baizhi', '別圍著他，讓他透氣。……是急症，不是吃壞肚子，你們的菜沒問題。'],
      ['narr', '幾針下去，商人長長吐出一口氣，臉色慢慢紅潤起來。大堂裡響起一片喝采。'],
      ['narr', '客人都散了，那位背藥箱的女子還坐在角落裡。等你擦完桌子，她才走了過來。'],
      ['player', '中午多虧了妳。那位客人要是在店裡出了事，我們真不知道該怎麼辦。'],
      ['baizhi', '舉手之勞罷了。在下白芷，走方行醫的。聽街坊說雲來客棧的掌櫃常帶夥計往後山走動？'],
      ['baizhi', '我找一味「七星草」很久了，它長在後山礦坑深處的岩縫裡，有七片葉子，夜裡會發出微光。要是剛好遇到，麻煩順手幫我採一株。'],
    ], now: () => { Story.set('bzQuest'); Story.set('bzDay', G.day); } },   // v138：七星草隔天以後才找得到
  { id: 'bz_join', cond: () => Story.f('bzHerb') && !G.companions.baizhi,
    lines: () => [
      ['baizhi', '這是……七星草！連根鬚都完好無損！'],
      ['baizhi', '我師父的醫案裡有一帖治癆病的方子，就差這一味藥。我找了整整三年。'],
      ['baizhi', '……掌櫃的，這份人情太大了，我還不起。'],
      ['baizhi', '這樣吧，我留下來。你們夜裡四處亂鑽難免磕碰受傷，身邊跟著個大夫才穩妥。'],
      ['player', '妳不用這麼客氣，那株七星草只是我們順路採的……'],
      ['baizhi', '大夫的話你得聽。藥箱我已經擺在櫃檯旁邊了。不過最下面那一層誰都別亂碰。'],
      ['player', '最下面那一層裝了什麼？'],
      ['baizhi', '幾種見血封喉的……咳，驅蟲藥粉。總之手別伸進去就是了。'],
      ['narr', '白芷加入了！'],
    ], now: () => Story.join('baizhi') },
  // 墨羽：荒山上失蹤的獵戶
  { id: 'my_rumor', day: SD(4, 2), cond: () => !G.companions.moyu,
    lines: () => [
      ['narr', `${G.day <= SD(4, 4) ? '四月初二。' : ''}一個滿臉焦急的大娘跑進客棧。`],
      ['narr', '「掌櫃的！我家隔壁的獵戶小子墨羽，五天前追一群野狗上了荒山，到現在還沒回來……」'],
      ['narr', '「那孩子爹娘都不在了，一個人住在山腳。你們夜裡常往山上跑，能不能幫忙找一找？」'],
    ], now: () => Story.set('myRumor') },
  // 阿牛：碼頭挑夫，客棧擴建後來幫忙
  { id: 'an_meet', day: SD(4, 4), eve: true, cond: () => !G.companions.aniu,
    lines: () => {
      const big = G.innLevel >= 2;
      const L = [
        ['narr', '傍晚，送米的車在門口斷了軸。一個皮膚黝黑的壯小伙，一肩扛起兩大袋米走了進來。'],
        ['aniu', '掌櫃的，米放哪兒？俺順手幫你扛進來了！'],
        ['lian', '是阿牛啊！他是碼頭的挑夫，每天收工都來吃一碗陽春麵。'],
        ['aniu', '嘿嘿，阿蓮姊的麵最好吃了！俺不收錢，就當作謝謝你們每天給俺多加一勺湯。'],
      ];
      if (big) L.push(['aniu', '掌櫃的，你們客棧擴建得真氣派！缺不缺人扛東西？俺什麼粗活都能做，一天三頓飯就好！'],
        ['player', '正缺個像你這樣的好幫手呢，歡迎！'],
        ['aniu', '太好囉！俺這就去把門口那堆柴劈了，順便把水缸挑滿！'],
        ['narr', '阿牛加入了！']);
      else L.push(['aniu', '俺一直想在大客棧做事……等你們客棧擴建了，缺人扛東西，第一個找俺好不好？']);
      return L;
    }, now: () => { Story.set('anMeet'); if (G.innLevel >= 2) Story.join('aniu'); } },
  { id: 'an_join', cond: () => Story.f('anMeet') && G.innLevel >= 2 && !G.companions.aniu,
    lines: () => [
      ['aniu', '掌櫃的！聽說客棧擴建了！'],
      ['aniu', '俺把碼頭的活辭了！搬貨、劈柴、打掃、扛桌子，俺什麼都能做！一天三頓飯就好！'],
      ['player', '你已經辭了？我還沒點頭請人呢……'],
      ['aniu', '不要緊，掌櫃的慢慢想！俺先去把門口那堆柴劈完，順手把後院那塊擋路的大石頭也搬走！'],
      ['player', '等等！那是後院造景用的大石頭，別搬啊——算了，你先留下來吧！'],
      ['narr', '阿牛加入了！'],
    ], now: () => Story.join('aniu') },
  // 孫婆婆：重陽節的老客人
  { id: 'sp_meet', day: SD(9, 9), cond: () => !G.companions.sunpo,
    lines: () => [
      ['narr', `${G.day <= SD(9, 10) ? (Fest196.back('fest_rcp_chongyangcake') ? '你們剛把鞋子上的泥拍乾淨，就看見' : Fest196.played === 'fest_rcp_chongyangcake:' + G.day ? '花糕還沒有吃完，' : '九月初九，重陽節。') : '一個秋高氣爽的早晨，'}一位滿頭銀髮的老婆婆拄著拐杖，慢慢走進客棧。`],
      ['sunpo', '哎喲，這間客棧還在呀……都四十年了，招牌換過了，可是柱子還是原來那幾根。'],
      ['sunpo', '老婆子姓孫，以前在這條街上開茶館。你爹跟你叔父小時候，天天摸來我店裡偷茶餅，有一回被我抓個正著，你叔父嘴裡塞得鼓鼓的，還硬賴說是巷口野貓咬的呢！'],
      ['narr', '孫婆婆坐下來慢悠悠地喝了半壺茶，路過灶房門口隨口指點了阿蓮兩句文武火的門道；一轉身，又笑呵呵地端著茶盞，幾句軟話就哄住了櫃檯前差點掀桌的兩位客人。'],
      ['sunpo', '乖孫，老婆子一個人在家閒得發慌……你這兒，缺不缺一個端茶倒水的人？', [
        C('「婆婆，留下來吧！我們正需要您。」', () => { Story.join('sunpo'); G.companions.sunpo.aff = 40;
          return [['sunpo', '好、好！那老婆子就不客氣啦。'], ['narr', '孫婆婆加入了！']]; }),
        C('「婆婆年紀大了，常來坐坐就好。」', () => { Story.set('spLater');
          return [['sunpo', '呵呵，說得也是。那老婆子改天再來跟你討茶喝。']]; }),
      ]],
    ], now: () => Story.set('spMeet') },
  { id: 'sp_join2', day: SD(10, 2), cond: () => Story.f('spLater') && !G.companions.sunpo,
    lines: () => [
      ['sunpo', '乖孫，老婆子又來啦。'],
      ['sunpo', '老婆子在家坐了幾天，渾身都不對勁。你就讓我在這兒端端茶、說說話吧，不給工錢也行！'],
      ['player', '婆婆，工錢還是要給的，只是您的身體……'],
      ['sunpo', '啊？你說什麼？老婆子耳朵不好。乖孫，茶壺放哪兒呀？'],
      ['narr', '孫婆婆加入了！'],
    ], now: () => { Story.join('sunpo'); G.companions.sunpo.aff = 40; } },
);

// 夜間探索的事件
Object.assign(EX_EVENTS, {
  q_herb: { floors: ['q2', 'q3'], weight: 3, flag: 'bzQuest', noflag: 'bzHerb', cond: (x) => !x.G.companions.baizhi && Story.dayAfter('bzDay'), make: (x) => ({
    title: '七星草', text: '岩縫深處長著一株小草，七片葉子排成勺子的形狀，在黑暗中泛著微微的星光。這就是白芷說的「七星草」！',
    choices: [
      { text: '小心地連根挖起', fn: () => { x.flag('bzHerb', true); x.exp(20); return '你們用濕布把七星草包好，揣進懷裡。回去交給白芷吧！'; } },
      { text: '先記下位置', fn: () => '你們在岩壁上刻了個記號，下次再來。' },
    ] }) },
  g_hunter: { floors: ['g1', 'g2'], weight: 3, flag: 'myRumor', cond: (x) => !x.G.companions.moyu, make: (x) => ({
    title: '樹上的獵戶', text: '老樹下躺著一張斷了弦的長弓。一群野狗圍著樹幹狂吠。樹枝上有一個年輕獵戶抱著箭袋，臉色蒼白。',
    choices: [
      { text: '衝上去救人！', fn: () => { x.fight(['packlord', StoryEl157.lv(Math.max(16, (x.floor.lv || 6) + 2))], { elite: true, after: 'recruit_moyu' });   /* v157：劇情異種鐵脊狗王（battle-11 的 v157storyel） */ return '「喂——樹下那群畜生，往這邊來！」'; } },
      { text: '先退到一旁，再想辦法', fn: () => '你們悄悄退開了……樹上那個人，撐得住嗎？' },
    ] }) },
});
EX_AFTER.recruit_moyu = (next) => Explore.recruit('moyu', next);
EX_RECRUIT.moyu = [
  ['moyu', '……多謝。'],
  ['moyu', '我叫墨羽，住山腳下。那群野狗咬死了張大娘家的羊，我一路追上來，結果弓弦斷了。'],
  ['moyu', '在樹上蹲了好幾天……餓得試著啃了兩口樹皮，太硬，啃不動。還好你們來了。'],
  ['player', '快別啃樹皮了，先回我們客棧吃頓熱飯吧。'],
  ['moyu', '……好。吃了你們的飯，我這條命就算你們的。以後山裡的路，都由我帶。'],
  ['player', '一頓飯換一條命？我這客棧沒這麼黑心啊……'],
  ['moyu', '……那就多添一碗飯。說過的話，算數。'],
  // v140：隊伍還要往下走，墨羽先自己去客棧
  ['player', '我們還要往裡面走一段。你先下山，到桃溪鎮的雲來客棧等我們，跟店裡的人說一聲，就有熱飯吃。'],
  ['narr', '墨羽點點頭，撿起那張斷了弦的弓，往山下走了。'],
  ['narr', '墨羽加入了！'],
];

// 支線
QUESTS.splice(QUESTS.findIndex(q => q.id === 's5') + 1, 0,
  { id: 's6', kind: 'side', name: '遊方女醫', cast: ['baizhi'], reward: '夥伴',
    teaser: '三月，客棧裡會有人病倒……', desc: '在大堂救了急症商人的走方女大夫白芷，正在尋找傳說中的藥草「七星草」。',
    started: () => Story.f('bzQuest') || !!G.companions.baizhi,
    steps: [
      { text: '走方大夫白芷出手救人', done: () => Story.f('bzQuest') || !!G.companions.baizhi },
      { text: '找到七星草', done: () => Story.f('bzHerb') || !!G.companions.baizhi, hint: '夜間探索・後山礦坑的「廢棄礦坑」或「地底暗河」' },
      { text: '白芷加入客棧', done: () => !!G.companions.baizhi },
    ],
    result: () => G.companions.baizhi ? '完成' : null },
  { id: 's7', kind: 'side', name: '山中獵戶', cast: ['moyu'], reward: '夥伴',
    teaser: '四月，荒山上會有人失蹤。', desc: '山腳下的年輕獵戶墨羽追著野狗上了荒山，好幾天都沒有回來。',
    started: () => Story.f('myRumor') || !!G.companions.moyu,
    steps: [
      { text: '聽說獵戶墨羽在荒山失蹤', done: () => Story.f('myRumor') || !!G.companions.moyu },
      { text: '在荒山古墓救出墨羽', done: () => !!G.companions.moyu, hint: '夜間探索・荒山古墓的「墓園入口」或「陰森幽林」' },
    ],
    result: () => G.companions.moyu ? '完成' : null },
  { id: 's8', kind: 'side', name: '挑夫阿牛', cast: ['aniu'], reward: '夥伴',
    teaser: '四月，有個力氣很大的熟客……', desc: '碼頭上力氣最大的挑夫阿牛，夢想有一天能在大客棧做事。',
    started: () => Story.f('anMeet') || !!G.companions.aniu,
    steps: [
      { text: '碼頭挑夫阿牛', done: () => Story.f('anMeet') || !!G.companions.aniu },
      { text: '客棧升到 2 級', done: () => G.innLevel >= 2 || !!G.companions.aniu, hint: '在「客棧」分頁升級客棧' },
      { text: '阿牛加入客棧', done: () => !!G.companions.aniu },
    ],
    result: () => G.companions.aniu ? '完成' : null },
  { id: 's9', kind: 'side', name: '重陽茶婆', cast: ['sunpo'], reward: '夥伴',
    teaser: '九月初九重陽節，會有一位老客人回來。', desc: '四十年前在這條街上開茶館的孫婆婆，回到了雲來客棧。',
    started: () => Story.f('spMeet') || !!G.companions.sunpo,
    steps: [
      { text: '重陽節的老客人', done: () => Story.f('spMeet') || !!G.companions.sunpo },
      { text: '孫婆婆加入客棧', done: () => !!G.companions.sunpo, hint: '婆婆過些日子還會再來' },
    ],
    result: () => G.companions.sunpo ? '完成' : null },
);
QUESTS.forEach(q => { QUEST[q.id] = q; });
