// 用途：夥伴分系品級與紅綃等四位新隊友
// ============================================================
//  v23：隊友分四系、四個品級、四位新隊友
//  ・經營系（客棧裡的活）／表演系（表演台）／戰鬥系（夜探）／作物系（田園、外出採集）
//  ・品級：布衣、英才、豪傑、傳說（只是身分，不影響數值）
//  ・新隊友：舞娘紅綃、雜耍藝人陸小七（表演系）；漁家女秋水、果園老農槐伯（作物系）
//  （載入順序：… → summit → roster → honors → bgm → ui → main）
// ============================================================

Object.assign(SCHOOL_NAME, { biz: '經營系', fight: '戰鬥系', show: '表演系', farm: '作物系' });

const RARITY = {
  common: { name: '布衣', cls: 'r1' },
  elite: { name: '英才', cls: 'r2' },
  epic: { name: '豪傑', cls: 'r3' },
  legend: { name: '傳說', cls: 'r4' },
};
const MATE_RARITY = {
  yan: 'legend', lubu: 'legend', yaoguang: 'legend', xiefu: 'legend', guqu: 'legend',
  haire: 'epic', mohui: 'epic', zhongwan: 'epic', tiangu: 'epic', hailao: 'epic', jiu: 'epic',
  qing: 'elite', jinling: 'elite', xuan: 'elite', tie: 'elite', aishan: 'elite', ruyan: 'elite', shenyan: 'elite', baizhi: 'elite', sunpo: 'elite',
  lian: 'common', mo: 'common', miao: 'common', shan: 'common', moyu: 'common', aniu: 'common',
  hongxiao: 'common', xiaoqi: 'common', qiushui: 'common', laohuai: 'common',
};
// 每個人在自己那一系裡的職責（同一系盡量不重複）
const MATE_ROLE = {
  player: '掌櫃',
  lian: '家常主廚', jinling: '宮廷點心', aishan: '燒烤香料', xiefu: '機關快手', tiangu: '甜品跑堂', lubu: '跑堂', mo: '帳房', mohui: '迎賓',
  ruyan: '說書', haire: '漁歌', guqu: '琵琶', hongxiao: '舞', xiaoqi: '雜耍',
  qing: '快劍', shan: '扛傷', jiu: '幻術', tie: '破甲', xuan: '定身', shenyan: '擒拿', moyu: '弓箭', yaoguang: '星術', yan: '劍氣', hailao: '拳腳', zhongwan: '鐘聲',
  miao: '種田', laohuai: '果樹', sunpo: '茶園', baizhi: '採藥', aniu: '搬運', qiushui: '漁獲',
};
const Roster = {
  rarity(id) { return RARITY[MATE_RARITY[id]] || null; },
  badge(id) {
    const r = Roster.rarity(id), sc = typeof Skills !== 'undefined' ? Skills.school(id) : null, role = MATE_ROLE[id];
    return `<div class="mate-tags">${r ? `<span class="rar ${r.cls}">${r.name}</span>` : ''}${sc ? `<span class="school ${sc}">${SCHOOL_NAME[sc]}</span>` : ''}${role ? `<span class="role">${role}</span>` : ''}</div>`;
  },
};

// ---------- 改系：作物系 ----------
(function () {
  const S = CHAR_SKILLS;
  // 白芷：採藥
  S.baizhi.school = 'farm';
  S.baizhi.skills = S.baizhi.skills.filter(s => s.name !== '金針封穴');
  S.baizhi.skills.push({ name: '辨藥', kind: 'passive', lv: 1, biz: { gather: 0.2, safe: 1 }, desc: '外出採集帶回的食材 +20%，不會受傷而歸' });
  // 阿牛：搬運
  S.aniu.school = 'farm';
  const an = S.aniu.skills.find(s => s.name === '扛把子');
  if (an) { an.biz = { gather: 0.3 }; an.desc = '外出採集一趟扛回 +30% 的食材'; }
  // 孫婆婆：茶園
  S.sunpo.school = 'farm';
  const sp = S.sunpo.skills.find(s => s.name === '老茶婆');
  if (sp) { sp.biz = { farm: 0.15, tea: 2 }; sp.desc = '作物成長 +15%，茶葉收成 +2；逢人就教，全店經營經驗 +12%'; }
  const sp2 = S.sunpo.skills.find(s => s.name === '四十年茶經');
  if (sp2) { sp2.biz = { tea: 1, yield: 1 }; sp2.desc = '每次收成再 +1；料理踢館做茶酒時評分 +15'; }
  // 青苗：種田
  S.miao.school = 'farm';
  // 甜姑：甜品跑堂（廚子已經很多了）
  const tg = (S.tiangu.skills || []).find(s => s.name === '十年糖水');
  if (tg) { tg.biz = { job: 'waiter', attr: { charm: 6, speed: 4 } }; tg.desc = '跑堂時口才 +6、身法 +4'; }
})();

// ---------- 四位新隊友 ----------
Object.assign(LOOKS, {
  hongxiao: { skin: '#f8d8c0', hair: '#2a1018', style: ['twinbuns', 'flower'], acc: '#e04060', cloth: '#d83a4a', clothS: '#a82838', accent: '#f0c040', pants: '#5a1a28' },
  xiaoqi: { skin: '#e8b890', hair: '#1a1410', style: ['topknot', 'headband'], acc: '#f0a020', cloth: '#e0a030', clothS: '#b07a18', accent: '#3a6ab0', pants: '#3a2a20' },
  qiushui: { skin: '#e8c0a0', hair: '#1a2028', style: ['ponytail', 'hat'], acc: '#c8b070', cloth: '#5a8aa0', clothS: '#406878', accent: '#e0e0d0', pants: '#2a3a48' },
  laohuai: { skin: '#d8a880', hair: '#b8b0a0', style: ['bun', 'beard'], acc: '#8a7a5a', cloth: '#6a7a3a', clothS: '#4a5a28', accent: '#c8a050', pants: '#3a3020' },
});
Object.assign(COMPANIONS, {
  hongxiao: {
    name: '紅綃', title: '江湖舞娘', lv: 14, attr: { cook: 14, speed: 52, charm: 58, str: 20 }, salary: 60, likes: ['甜', '清'], spec: { cu: ['南溟'], cat: ['甜品'] },
    bio: '跟著戲班走南闖北的舞娘，二十三歲。戲班散了，她只剩一雙舞鞋和一身紅衣。脾氣比辣椒還衝，跳起舞來卻像一團火。',
    chat: ['看什麼看？……好啦，轉一圈給你看。', '舞跳得好不好，看腳尖就知道。', '戲班散的那天，我在河邊跳了一整夜。', '客人鼓掌的時候，我什麼煩惱都忘了。', '你那張臉太僵了，笑一個嘛。'],
  },
  xiaoqi: {
    name: '陸小七', title: '雜耍藝人', lv: 12, attr: { cook: 16, speed: 56, charm: 50, str: 30 }, salary: 40, likes: ['香', '辣'], spec: { cu: ['家常'], cat: ['點心'] },
    bio: '在夜市擺攤賣藝的少年，二十歲。頂碗、吞火、飛刀樣樣會，嘴上沒一句正經話。說自己排行第七，前面六個師兄都走了，現在只剩他一個。',
    chat: ['來來來，看好了——碗飛起來了！', '我排行第七？……前面六個都跑啦，現在就剩我一個。', '飛刀不是用來傷人的，是用來嚇人的。', '夜市的燈一亮，我就渾身是勁。', '少掌櫃，賞兩個銅板吧？……開玩笑的。'],
  },
  qiushui: {
    name: '秋水', title: '漁家女', lv: 15, attr: { cook: 30, speed: 44, charm: 34, str: 40 }, salary: 40, likes: ['鮮', '清'], spec: { cu: ['雲澤'], cat: ['湯羹'] },
    bio: '桃溪下游撐船打魚的姑娘，十九歲。一張網撒下去，從不空手。話不多，看水色就知道明天的天氣。',
    chat: ['今天的水是濁的，明天要下雨。', '魚要早上打，晚上的魚會說謊。', '網破了，我補到半夜。', '你吃魚怎麼不吐刺？……慢一點。', '溪水從山上來，往海裡去。我哪兒都不想去。'],
  },
  laohuai: {
    name: '槐伯', title: '果園老農', lv: 30, attr: { cook: 26, speed: 18, charm: 40, str: 46 }, salary: 40, likes: ['甜', '補'], spec: { cu: ['蒼嶺'], cat: ['蒸燉'] },
    bio: '鎮外種了一輩子果樹的老農，五十八歲。手上全是繭，說話慢吞吞的。他嫁接過的桃樹，結的果子比碗還大。',
    chat: ['樹跟人一樣，急不得。', '今年的桃花開得早，果子會甜。', '老頭子不懂做生意，只懂看天吃飯。', '蜂箱裡的蜂，比人勤快多了。', '你這後院的土好，是塊福地。'],
  },
});
const NEW_MATES_V23 = ['hongxiao', 'xiaoqi', 'qiushui', 'laohuai'];
{
  const at = COMPANION_ORDER.indexOf('xiefu');
  COMPANION_ORDER.splice(at < 0 ? COMPANION_ORDER.length : at, 0, ...NEW_MATES_V23);
}
if (typeof ART_BASE !== 'undefined') Object.assign(ART_BASE, { hongxiao: 80, xiaoqi: 72, qiushui: 24, laohuai: 20 });
Object.assign(OUTING_TALK, {
  hongxiao: ['夜風好涼……跳一段暖暖身子？', '走慢點，我的裙子勾到樹枝了！'],
  xiaoqi: ['我丟顆石子探探路——咻！', '妖怪來了我就吞火嚇牠。'],
  qiushui: ['這裡的水很深，別靠太近。', '聽，水底下有東西在動。'],
  laohuai: ['這棵老樹，少說三百歲了。', '老頭子腿腳慢，你們先走。'],
});
Object.assign(EX_ROLES, {
  hongxiao: { skill: { name: '劍器舞', type: 'buff', amt: 0.12, cost: 6, once: true, desc: '這場戰鬥全隊出手 +12%' }, passive: '', tags: ['agile'] },
  xiaoqi: { skill: { name: '飛刀', type: 'atk', mul: 1.4, cost: 5, desc: '攻擊 ×1.4' }, passive: '', tags: ['agile'] },
  qiushui: { skill: { name: '漁叉', type: 'atk', mul: 1.4, cost: 5, desc: '攻擊 ×1.4' }, passive: '', tags: ['strong'] },
  laohuai: { skill: { name: '果子', type: 'heal', cost: 0, desc: '回復生命' }, passive: '', tags: ['strong'] },
});
const FISHY = ['fish', 'shrimp', 'crab', 'goldcarp', 'dragonshrimp', 'icecod'];
Object.assign(CHAR_SKILLS, {
  hongxiao: { school: 'show', skills: [
    { name: '胡旋舞', kind: 'passive', lv: 1, show: { calm: 0.08, sat: 2 }, desc: '台上轉起紅裙：同一層的客人更有耐心、滿意度 +2' },
    // v166（作者 2026-12-20）：劍器舞改成 42 級學會（story-08 LV76；原本在第二次羈絆事件學會，那一次改教情焰舞）
    { name: '劍器舞', kind: 'active', lv: 42, rk: 'lv', type: 'buff', amt: 0.12, cost: 6, once: true, vfx: 'aura', desc: '這場戰鬥全隊出手 +12%（每場一次）' },
    { name: '一舞傾城', kind: 'passive', rk: 'aff', req: SKQ.bond('hongxiao', 3), reqText: '紅綃好感 90 的羈絆事件', show: { calm: 0.05, tip: 0.08 }, desc: '客人更有耐心、小費 +8%' },
  ] },
  xiaoqi: { school: 'show', skills: [
    { name: '頂碗', kind: 'passive', lv: 1, show: { calm: 0.12 }, desc: '台上頂碗吞火：同一層的客人等菜更有耐心' },
    { name: '飛刀', kind: 'active', lv: 30, rk: 'lv', type: 'atk', mul: 1.4, sure: true, cost: 5, vfx: 'arrow', desc: '攻擊 ×1.4，必定命中' },
    { name: '滿堂喝采', kind: 'passive', rk: 'aff', req: SKQ.aff('xiaoqi', 70), reqText: '陸小七好感 70', show: { sat: 3, tip: 0.06 }, desc: '滿意度 +3、小費 +6%' },
  ] },
  qiushui: { school: 'farm', skills: [
    { name: '撒網', kind: 'passive', lv: 1, biz: { gather: 0.15, fishy: 0.5 }, desc: '外出採集帶回的食材 +15%，魚蝦蟹再 +50%' },
    { name: '漁叉', kind: 'active', lv: 30, rk: 'lv', type: 'atk', mul: 1.4, vs: { beast: 1.2 }, cost: 5, vfx: 'arrow', desc: '攻擊 ×1.4，對野獸再 ×1.2' },
    { name: '看水色', kind: 'passive', rk: 'aff', req: SKQ.aff('qiushui', 60), reqText: '秋水好感 60', biz: { safe: 1, fishy: 0.5 }, desc: '外出不會受傷而歸；魚蝦蟹再 +50%' },
  ] },
  laohuai: { school: 'farm', skills: [
    { name: '嫁接', kind: 'passive', lv: 1, biz: { farm: 0.3 }, desc: '作物成長 +30%' },
    { name: '老樹結果', kind: 'passive', rk: 'aff', req: SKQ.aff('laohuai', 50), reqText: '槐伯好感 50', biz: { yield: 1 }, desc: '每次收成 +1' },
    { name: '蜂箱', kind: 'passive', rk: 'aff', req: SKQ.bond('laohuai', 3), reqText: '槐伯好感 90 的羈絆事件', biz: { honey: 0.35 }, desc: '做農活的日子，有機會收到蜂蜜' },
  ] },
});
// 作物系的效果：收成、外出（state.js 的 harvest、resolveExpedition 讀 yield／tea／safe／fishy）
(function () {
  const a0 = Layers.below('State.advanceDay', 'roster', State);
  Layers.add('State.advanceDay', 'roster', function () {
    const farmers = State.joined().filter(id => State.available(id) && G.companions[id].job === 'farm');
    const p = farmers.reduce((s, id) => s + Skills.bizVal(id, 'honey'), 0);
    const out = a0.apply(this, arguments);
    if (p > 0 && Math.random() < p) { G.stock.honey = (G.stock.honey || 0) + 1; if (Array.isArray(out)) out.push('田園：蜂箱裡多了一罐蜂蜜。'); }
    return out;
  }, State);
})();

Object.assign(BOND_EVENTS, {
  hongxiao: [
    { lines: [['narr', '打烊後，紅綃一個人在空蕩蕩的大堂裡跳舞，沒有樂聲，只有腳步聲。'], ['hongxiao', '……看什麼？沒見過人練舞啊。'],
      ['hongxiao', '戲班散夥的時候，班主說，跳舞養不活人。'], ['hongxiao', '我偏不信。'], ['player', '那就在這裡跳給大家看。'], ['hongxiao', '……哼，這可是你說的。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '紅綃把一雙磨破的舞鞋放在桌上。'], ['hongxiao', '這是我娘留給我的。她也是舞娘，跳了一輩子，卻連一座像樣的戲台都沒站上去過。'],
      ['hongxiao', '你們客棧的表演台……雖然小，可是燈很亮。'], ['narr', '那天晚上，她把那雙舊鞋掛在了表演台的柱子上。']], reward: { attr: ['speed', 4], rep: 40 } },
    { lines: [['narr', '一位穿綢緞的戲班老闆找上門，說要用三倍的工錢挖走紅綃。'], ['hongxiao', '三倍？好大的手筆。'],
      ['hongxiao', '可惜啊，我在這裡跳舞，有人會等我，還會替我留一碗熱湯。這些你給得起嗎？'], ['narr', '老闆一臉掃興地走了。紅綃轉過身，假裝沒看見你在笑。']], reward: { attr: ['charm', 5], rep: 80 } },
  ],
  xiaoqi: [
    { lines: [['narr', '陸小七蹲在後門口，把一枚枚銅板疊成高塔。'], ['xiaoqi', '我師父教我的第一個把戲，就是疊銅板。他說，手穩的人，心才穩。'],
      ['xiaoqi', '後來他喝醉了掉進河裡，就再也沒上來。'], ['xiaoqi', '……哎呀，說這個幹嘛！看，又疊高一層了！']], reward: { attr: ['speed', 3] } },
    { lines: [['narr', '鎮上的孩子們圍著陸小七，看他把五個碗頂在頭上走來走去。'], ['xiaoqi', '想學嗎？先從一個碗開始。摔破了算我的！'],
      ['narr', '那天下午，客棧後院碎了十二個碗。阿蓮的臉色很難看，孩子們卻笑得很開心。']], reward: { attr: ['charm', 4], rep: 40 } },
    { lines: [['xiaoqi', '少掌櫃，其實我騙了你一件事。'], ['xiaoqi', '我說我排行第七，其實前面早就沒有人了。師父以前收過六個徒弟，可是他們全都跑了，只有我留下來。'],
      ['xiaoqi', '我以為我會一直一個人……現在不是了。'], ['narr', '他從袖子裡變出一朵紙花，塞進你手裡，然後一溜煙跑掉了。']], reward: { attr: ['charm', 5], rep: 80 } },
  ],
  qiushui: [
    { lines: [['narr', '天還沒亮，秋水已經把船撐回了岸邊，船艙裡的魚還在跳。'], ['qiushui', '……你也起得早。'],
      ['qiushui', '我爹說，打魚的人要比魚早起。'], ['qiushui', '他現在腿不好，下不了水了。所以這條船換我撐。']], reward: { attr: ['str', 3] } },
    { lines: [['qiushui', '教你一件事。'], ['narr', '秋水把一條活魚放在砧板上，刀起刀落，魚片薄得能透光。'],
      ['qiushui', '魚要趁新鮮吃。離開水一個時辰，味道就差了一半。'], ['lian', '……這刀工，阿蓮要拜師了！']], reward: { attr: ['cook', 4], spec: '雲澤' } },
    { lines: [['narr', '下了三天大雨，桃溪漲水了。秋水撐著船，把下游被困的人家一戶一戶接到客棧。'], ['qiushui', '……我知道哪裡水深、哪裡水淺。'],
      ['narr', '雨停那天，大堂裡擠滿了人。有人送來一面錦旗：「雲來渡口」。']], reward: { attr: ['speed', 5], rep: 100 } },
  ],
  laohuai: [
    { lines: [['narr', '槐伯坐在後院，給一棵小桃樹綁上竹竿。'], ['laohuai', '這樹苗是老頭子從自家果園移來的。'],
      ['laohuai', '果園被大水沖了，就剩這一棵。'], ['laohuai', '種在你這兒，它會長得好。老頭子看得出來。']], reward: { attr: ['str', 3] } },
    { lines: [['narr', '槐伯從布包裡拿出一罐金黃的蜂蜜。'], ['laohuai', '這是自家蜂箱裡的百花蜜。泡水喝，可以潤喉。'],
      ['laohuai', '老伴在的時候，每年都拿去市集賣。她說，甜的東西，要分給大家吃。'],
      ['laohuai', '……這一罐，就當是她分給你們的。']], reward: { attr: ['cook', 3], items: { honey: 4 } } },
    { lines: [['narr', '後院那棵小桃樹，開了第一朵花。'], ['laohuai', '開花了……開花了啊。'],
      ['laohuai', '老頭子這把年紀，本來以為不會再種出什麼了。'], ['laohuai', '往後每年開花，你們都要記得，這是雲來客棧的樹。'],
      ['narr', '槐伯在樹下擺了一個蜂箱。從此，客棧的後院每天都有蜜蜂嗡嗡地飛。']], reward: { attr: ['str', 5], rep: 80 } },
  ],
});
Object.assign(ROMANCE, {
  hongxiao: { ask: [['narr', '表演台的燈只剩一盞。紅綃跳完最後一支舞，沒有謝幕，而是走到你面前。'], ['hongxiao', '這支舞，我從來沒在別人面前跳過。'], ['hongxiao', '這是我娘教我的。她說要等遇到一個想跳一輩子給他看的人，才能跳。']],
    yes: [['player', '那以後每一支，都跳給我看。'], ['hongxiao', '……哼，你可別看膩了。'], ['narr', '紅綃轉過身去，耳朵紅得跟她的裙子一樣。']],
    no: [['player', '紅綃，我更希望妳永遠能自在地跳舞，不只為哪一個人，也為自己和台下所有人。'], ['hongxiao', '……說得倒也是。那我就跳給所有人看，你也得一直看著。']] },
  xiaoqi: { ask: [['narr', '陸小七難得安靜地坐在屋頂上。'], ['xiaoqi', '少掌櫃，我想變最後一個把戲。'], ['narr', '他攤開手，掌心空空的。再握起來、張開，裡面是一枚刻著你名字的銅板。'], ['xiaoqi', '這個把戲……只能變給一個人看。']],
    yes: [['player', '那就只變給我看。'], ['xiaoqi', '嘿嘿……這可不是騙人的。'], ['narr', '他笑得像夜市的燈，一下子全亮了。']],
    no: [['player', '小七，你是我最好的夥伴。'], ['xiaoqi', '好！那我就當你一輩子的開心果！'],
    ['narr', '他把那枚銅板在指間轉了一圈，收回袖子裡，笑得跟平常一樣大聲。']] },
  qiushui: { ask: [['narr', '秋水把船撐到溪中央，月亮落在水面上。'], ['qiushui', '……我的船槳，從來不交給別人。'], ['qiushui', '我爹說，能讓你放心把船槳交出去的人，才是自己人。'], ['narr', '她把船槳遞給你。']],
    yes: [['player', '我接下了。以後換我撐船。'], ['qiushui', '……你撐得歪歪扭扭的。'], ['narr', '秋水沒有搶回船槳，只是坐在船頭，看著你們身後的水紋笑了。']],
    no: [['player', '秋水，船槳還是妳拿著吧。我坐在旁邊就好。'], ['qiushui', '……嗯。想看月亮的時候，就來找我。'],
    ['narr', '她把槳收回去，照樣穩穩地把你送回後門的小碼頭。']] },
  laohuai: { famTag: '師徒', family: [['narr', '槐伯把一把磨得發亮的嫁接刀交到你手上。'], ['laohuai', '老頭子身邊沒有兒孫了，種了一輩子樹，總得把手藝傳下去。'], ['laohuai', '往後，你就是老頭子的徒弟了。'], ['narr', '槐伯收你為徒。（獲得蜂蜜 ×6）']],
    gift: () => { G.stock.honey = (G.stock.honey || 0) + 6; } },
});
Object.assign(EPI_TIERS, {
  hongxiao: { low: '紅綃大概又會跟著新的戲班上路。她每到一個地方，說不定都會說起桃溪鎮的那座小戲台。', mid: '紅綃說不定會成為桃溪鎮最有名的舞娘。往後每逢節慶，客棧門口恐怕都要擠滿來看她跳舞的人。', high: '紅綃說想收幾個小徒弟，把娘教她的舞一支一支傳下去。最後那一拍，她應該也會教。', love: '紅綃說，她這輩子跳過最好的一支舞，觀眾只有一個人。往後就算台下坐滿了，她大概還是會先找你坐在哪裡。' },
  xiaoqi: { low: '陸小七大概會回夜市擺攤。他已經把招牌寫好了：「雲來客棧出身」。', mid: '陸小七的雜耍，往後應該會是客棧的招牌。再過幾年，鎮上的孩子說不定都要管他叫「七哥」。', high: '陸小七說想帶一群徒弟走遍煙水。真的上路以後，他每到一處大概都會先問：「這裡有沒有好吃的客棧？」', love: '陸小七把那枚刻著名字的銅板穿了繩，掛在你的脖子上。他說，這是他這輩子變過最成功的把戲。' },
  qiushui: { low: '秋水應該會回下游打魚。往後客棧的魚，大概都會是她的船送來的。', mid: '秋水想在桃溪邊開一間小渡口。以她的性子，誰要過河，多半都不會收錢。', high: '秋水和阿蓮想合寫一本《桃溪魚譜》。她們列了四十種河鮮，真要寫完，大概得先吃過一輪。', love: '秋水的船上多了一支船槳。她說，兩個人撐，船才走得直。往後的水路，應該不會再是她一個人走了。' },
  laohuai: { low: '槐伯可能會回鄉重建果園。等桃子熟了，客棧說不定會收到一大筐。', mid: '槐伯打算把後院種成一片果園。要是都活了，往後春天有花看，夏天有果子吃。', high: '槐伯正在試著嫁接新的桃種。要是真的結了果，鎮上的人大概會叫它「雲來桃」。', family: '等槐伯八十歲那年，後院的桃樹說不定已經比屋頂還高了。他大概會坐在樹下，看著你修剪枝條，笑得眼睛都瞇起來。' },
});
Object.assign(HEART_ENDINGS, {
  hongxiao: { name: '最後一支舞',
    lines: [['narr', '臘月的最後一夜，表演台上的燈全點亮了。紅綃換上一身新做的紅衣。'], ['hongxiao', '這一年，我在這裡跳了三百多場。'], ['hongxiao', '班主以前說跳舞養不活人，現在看來，是他說錯了。'], ['narr', '她跳了一支沒人見過的舞。整個大堂，沒有一個人出聲。']],
    love: [['hongxiao', '剛才那支新舞，叫「長留」。'], ['hongxiao', '上回跳給你看的是娘留下的舊舞，這一支可是我自己編的，專挑今年最後一夜跳給你看。'], ['hongxiao', '……看呆了？哼，這回你可得負責。'],
      ['player', '我負責。明年、後年，每一支都坐在頭一排看。'], ['hongxiao', '哼，說好了。少看一支，我就跳到你屋頂上去。'], ['narr', '紅綃別過臉，裙角卻輕輕地轉了一圈。']] },
  xiaoqi: { name: '第七個徒弟',
    lines: [['narr', '臘月初十的雪夜，陸小七在大堂裡擺開了全套傢伙：碗、刀、火把、繩子。'], ['xiaoqi', '今天不收錢！雲來客棧的人，看多久都行！'], ['narr', '一場雜耍演了一個時辰。最後，他朝大家深深鞠了一躬。'], ['xiaoqi', '師父，我找到可以留下來的地方了。']],
    love: [['xiaoqi', '少掌櫃，最後一個把戲。'], ['narr', '他張開手，掌心裡是兩枚銅板，一枚刻著你的名字，一枚刻著他的。'], ['xiaoqi', '湊成一對了。這次……不是騙人的。'],
      ['player', '那我收下了。往後不准再說自己是一個人。'], ['xiaoqi', '嘿嘿……好。第七個徒弟，終於有家了。'], ['narr', '大堂裡響起一片口哨聲，陸小七的臉紅得像火把。']] },
  qiushui: { name: '溪上的月亮',
    lines: [['narr', '下雪了。秋水把船靠在客棧後門的小碼頭，船頭的燈亮著。'], ['qiushui', '……今年冬天的魚，很肥。'], ['qiushui', '以前，我只知道哪裡的魚多。'], ['qiushui', '現在，我還知道哪裡有人等我回去吃飯。'],
    ['player', '魚放灶房就好。飯剛煮好，進來吃。']],
    love: [['qiushui', '上船吧。'], ['narr', '船慢慢滑到溪中央。月亮落在水面上，被船頭輕輕撞碎，又慢慢合起來。'], ['qiushui', '……以後每年冬天，都這樣。好不好？'],
      ['player', '好。換我撐船，妳看月亮。'], ['qiushui', '……你撐得還是歪的。'], ['narr', '她笑著把手放在你握槳的手上，船頭慢慢轉正了。']] },
  laohuai: { name: '雲來桃',
    lines: [['narr', '後院的小桃樹已經長到齊胸高了。槐伯拄著鋤頭，站在樹下。'], ['laohuai', '這棵樹，明年就能結滿枝了。'], ['laohuai', '老頭子本來以為，這輩子種的最後一棵樹，已經被大水沖走了。'], ['laohuai', '沒想到，在這兒又種出了一棵。']],
    fam: [['laohuai', '徒弟，往後這棵樹，就交給你了。'], ['laohuai', '樹跟人一樣，急不得。你慢慢照顧它，它會長得很好。']] },
});

for (const cid of NEW_MATES_V23) {
  const H = HEART_ENDINGS[cid];
  const e = { id: 'h_' + cid, cat: 'heart', cid, name: H.name, icon: '♥', desc: '', hint: `${COMPANIONS[cid].name}在客棧，好感 ${END_HEART_AFF} 以上迎來年底`,
    cond: () => !!(G.companions[cid] && G.companions[cid].aff >= END_HEART_AFF),
    lines: (r) => [...H.lines, ...(r && r.love && H.love ? H.love : []), ...(r && r.fam && H.fam ? H.fam : [])].map(l => [...l]) };
  if (!ENDING[e.id]) { ENDINGS.push(e); ENDING[e.id] = e; }
}

// ---------- 加入的劇情（沒有提示，到了就會發生） ----------
STORY_DAYS.push(
  { id: 'v23_laohuai', day: SD(2, 6), cond: () => !G.companions.laohuai && !!G.companions.miao,
    lines: () => [
      ['narr', '一位挑著擔子的老農在客棧門口歇腳，看著後院的田，看了很久。'],
      ['laohuai', '……這片地，土是好土，可惜種得太急了些。'],
      ['miao', '老爺爺，你很會種田嗎？'],
      ['laohuai', '哈哈，小丫頭好眼力，老頭子種了一輩子果樹。果園前些年叫大水沖沒了，正愁這身手藝沒地方用。'],
      ['miao', '唔……其實我已經三百歲了喔！不過看你一眼就認出這土好，叫我小丫頭也行啦！'],
      ['laohuai', '哈哈哈，這小丫頭真會說笑！少掌櫃，要是不嫌老頭子年紀大，賞口熱飯吃，我替你和這三百歲的小丫頭一塊兒伺候這片地。'],
      ['player', '青苗一個人管這片菜田確實忙不過來，槐伯肯搭把手，再好不過了。'],
      ['laohuai', '好，好！小丫頭，快帶老頭子瞧瞧妳種的苗去！'],
      ['narr', '槐伯加入了！'],
    ], now: () => Story.join('laohuai') },
  { id: 'v23_hongxiao', day: SD(5, 5), eve: true, cond: () => !G.companions.hongxiao,
    lines: () => {
      const L = [
        ['narr', `${G.day <= SD(5, 5) ? '端午的龍舟賽散場後，' : '傍晚，'}一個穿紅衣的姑娘坐在客棧門口，身邊放著一個破包袱。`],   // v155：改在打烊後演（公休碰上端午就晚一天）
        ['hongxiao', '……看什麼？沒見過戲班散夥的舞娘啊？'],
        ['hongxiao', '班主捲了錢跑了。我現在連一顆粽子都買不起。'],
      ];
      if (G.innLevel >= 2) L.push(['hongxiao', '你這間客棧看著挺寬敞熱鬧的。我替你跳舞招攬客人，你管我吃住，怎麼樣？'],
        ['player', '求之不得，正好大堂缺點熱鬧氣！'],
        ['hongxiao', '算你識貨！先說好，今晚得給我蒸一顆大肉粽，蛋黃要雙黃的！'],
        ['narr', '紅綃加入了！']);
      else L.push(['hongxiao', '你這間店也太小了吧，連轉個身都會撞到柱子……算了，我先去別處瞧瞧。'], ['narr', '紅綃揹起包袱走了。']);
      return L;
    }, now: () => { Story.set('hxMeet'); if (G.innLevel >= 2) Story.join('hongxiao'); } },
  { id: 'v23_hongxiao2', cond: () => Story.f('hxMeet') && G.innLevel >= 2 && !G.companions.hongxiao,
    lines: () => [['hongxiao', '……聽說你們客棧擴建了？'], ['hongxiao', '別誤會，我只是剛好路過。……管吃住的話，我就勉為其難留下。'],
    ['player', '只是路過？可是妳的包袱已經自己擺在櫃檯邊了……'],
    ['hongxiao', '……剛才手痠借放一下不行啊？少囉嗦，我的包袱要放哪一間房？'], ['narr', '紅綃加入了！']],
    now: () => Story.join('hongxiao') },
  { id: 'v23_qiushui', day: SD(6, 6), cond: () => !G.companions.qiushui,
    lines: () => [
      ['narr', '一條小漁船靠在客棧後門的溪岸邊，船上的姑娘拎著兩簍活蹦亂跳的魚上了岸。'],
      ['qiushui', '……你們的魚販今天沒來。他欠了我的魚錢，跑了。'],
      ['qiushui', '這兩簍魚，你要嗎？'],
      ['lian', '好新鮮的魚！'],
      ['qiushui', '我每天早上都會去打魚。……你們要的話，我可以天天送來，順便幫忙。'],
      ['player', '天天送？那魚錢要怎麼算……'],
      ['qiushui', '……魚錢可以慢慢算，只要你們不像那個魚販一樣跑掉就好。'],
      ['player', '放心，客棧這麼大一棟，我想跑也扛不走。'],
      ['qiushui', '……有道理。那我放心了。'],
      ['narr', '秋水加入了！'],
    ], now: () => { G.stock.fish = (G.stock.fish || 0) + 6; Story.join('qiushui'); } },
  { id: 'v23_xiaoqi', day: SD(7, 15), eve: true, cond: () => !G.companions.xiaoqi,
    lines: () => [
      ['narr', '中元過後，夜市散了。一個少年頭頂著一疊碗，搖搖晃晃地走進客棧。'],
      ['xiaoqi', '掌櫃的！賞口飯吃吧，我給你們露一手！'],
      ['narr', '他手一揚，五個碗飛上半空，轉了一圈穩穩接住疊好，一個都沒摔。大堂裡頓時叫好一片。'],
      ['xiaoqi', '嘿嘿，夜市攤位被收走了。你們這兒這麼熱鬧，收留我打個下手成不成？'],
      ['player', '留下可以。碗要是摔了，照價從賞錢裡扣。'],
      ['xiaoqi', '沒問題！……先說好喔掌櫃，櫃檯邊這只碗本來就有個小缺口，不關我的事！'],
      ['narr', '陸小七加入了！'],
    ], now: () => Story.join('xiaoqi') },
);
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(BOND_EVENTS, ROMANCE, HEART_ENDINGS);

// ---------- 夥伴卡：品級、系別、職責 ----------
if (typeof WEAPON_EXTRA !== 'undefined' && !WEAPON_EXTRA.includes('baizhi')) WEAPON_EXTRA.push('baizhi');
(function () {
  const h0 = Layers.below('Skills.html', 'roster', Skills);
  Layers.add('Skills.html', 'roster', function (id) {
    const out = h0.apply(this, arguments);
    return typeof out === 'string' ? out.replace(/<span class="school [a-z]+">[^<]*<\/span>/, Roster.badge(id)) : out;
  }, Skills);
})();

// ---------- 技能的解鎖條件：不說細節 ----------
//  主線、支線的技能只寫「完成主線／支線任務獲得」；其他條件拿掉括號裡的說明
(function () {
  const vague = (t) => {
    if (typeof t !== 'string') return t;
    if (/^主線|主線「/.test(t)) return '完成主線任務獲得';
    if (/^支線|支線「|^戀愛任務|^傳說/.test(t)) return '完成支線任務獲得';
    if (/九娘|玄尾|將軍家書/.test(t)) return '完成主線任務獲得';
    if (/姜鐵兒|鍛鎚|茶約|星願|星燈/.test(t)) return '完成支線任務獲得';
    if (/^入冬/.test(t)) return '入冬之後';
    return t.replace(/（[^（）]*）$/, '');
  };
  for (const id in CHAR_SKILLS) for (const s of CHAR_SKILLS[id].skills || []) {
    if (s.reqText == null) continue;
    const r0 = s.reqText; s.reqFull = r0;
    s.reqText = typeof r0 === 'function' ? function () { return vague(r0.apply(this, arguments)); } : vague(r0);
  }
})();
