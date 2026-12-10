// ============================================================
//  v26 支線：
//  ・專屬道具（SIGNATURE）：完成夥伴的專屬支線就拿到，只對本人有效，不佔裝備格，會帶到下一輪
//  ・專屬支線分難度：布衣照舊（只看好感）；英才多一步「託付」（要準備東西）；
//    豪傑多兩步（託付＋試煉）；傳說多三步（託付＋試煉＋境界——能力要練到很高，得靠多周目）
//  ・共同支線（ENSEMBLES）：兩三位以上的夥伴一起參與；其中兩條會影響主線的結果
// ============================================================
const SIG_STAT = { wu: '武力', ling: '靈力', def: '防禦', agi: '矯健', spd: '迅捷', per: '洞察', cook: '廚藝', charm: '口才', speed: '身法', str: '體魄', art: '才藝' };
const SIG_BIZ = ['cook', 'charm', 'speed', 'str', 'art'];
// tier：2 良品（布衣）｜3 珍品（英才）｜4 稀世（豪傑）｜5 傳說；經營能力用內部刻度（畫面 ×10）
const SIGNATURE = {
  lian:     { name: '林家主刀',     tier: 2, icon: 'sig_knife',  cook: 5, charm: 2, lore: '缺口還在，刃卻磨亮了。她終於肯拿它切菜。' },
  mo:       { name: '青石帳本',     tier: 2, icon: 'sig_book',   charm: 5, art: 2, lore: '一村人的欠帳，一筆一筆都勾掉了。' },
  miao:     { name: '老桃核護符',   tier: 2, icon: 'sig_charm',  str: 4, ling: 40, lore: '埋下去的桃核發了芽，剩下的這一顆掛在脖子上。' },
  shan:     { name: '平安鏢旗',     tier: 2, icon: 'sig_flag',   def: 90, str: 3, lore: '旗角磨破了，「平安」兩個字還在。' },
  moyu:     { name: '鷹羽箭囊',     tier: 2, icon: 'sig_quiver', per: 60, spd: 40, lore: '白狼走的那年，山上的鷹掉了三根羽毛。' },
  aniu:     { name: '娘縫的墊肩',   tier: 2, icon: 'sig_cloth',  str: 6, def: 40, lore: '針腳歪歪扭扭，扛再重的擔子肩膀也不疼。' },
  hongxiao: { name: '舊舞鞋',       tier: 2, icon: 'sig_shoe',   art: 6, agi: 40, lore: '鞋尖補過七次。最後一折，是穿著它跳完的。' },
  xiaoqi:   { name: '第七枚銅板',   tier: 2, icon: 'sig_coin',   art: 4, speed: 3, spd: 40, lore: '師父說，第七枚要留著，丟了就接不回來。' },
  qiushui:  { name: '下游的河燈',   tier: 2, icon: 'sig_lamp',   str: 4, speed: 3, lore: '每年放一盞，今年這一盞留在了船頭。' },
  laohuai:  { name: '嫁接小刀',     tier: 2, icon: 'sig_knife',  str: 5, charm: 2, lore: '刀柄是老樹的枝，刀口接過三百棵新苗。' },
  qing:     { name: '山門木劍穗',   tier: 3, icon: 'sig_tassel', wu: 80, spd: 60, agi: 40, lore: '第一把木劍上解下來的，褪了色的青穗。' },
  tie:      { name: '爹的鐵砧錘', tier: 3, icon: 'sig_hammer', wu: 90, def: 60, str: 3, lore: '那把沒打完的劍，是用這柄錘子收的尾。' },
  xuan:     { name: '三清舊鈴',     tier: 3, icon: 'sig_bell',   ling: 100, per: 60, qi: 20, lore: '亂葬崗上搖了三天三夜，鈴舌都磨細了。' },
  jinling:  { name: '金鼎小糖模',   tier: 3, icon: 'sig_mold',   cook: 7, art: 4, lore: '小時候偷糖用的模子，現在印出來的是自己的招牌。' },
  shenyan:  { name: '舊捕快腰牌',   tier: 3, icon: 'sig_badge',  wu: 70, per: 70, spd: 40, lore: '案子結不了，牌子卻一直沒有交回去。' },
  ruyan:    { name: '烏木醒木',     tier: 3, icon: 'sig_block',  art: 8, charm: 4, lore: '一拍，滿堂靜。沒唱完的那一折，終於有了下文。' },
  aishan:   { name: '頭駝的銅鈴',   tier: 3, icon: 'sig_bell',   cook: 6, str: 4, lore: '駝隊走遠了，鈴留了下來。風一吹，就是第三段歌。' },
  baizhi:   { name: '師父的藥箱',   tier: 3, icon: 'sig_box',    ling: 80, per: 40, qi: 30, lore: '最底下那一格，放著一張沒配完的方子——如今配完了。' },
  sunpo:    { name: '四十年老茶餅', tier: 3, icon: 'sig_tea',    charm: 6, cook: 4, lore: '掰一角泡開，還是四十年前那一季的香。' },
  jiu:      { name: '第九尾的絨毛', tier: 4, icon: 'sig_tail',   ling: 150, agi: 80, qi: 30, lore: '五百年才長出來的那一條，她分了一縷給客棧。' },
  haire:    { name: '守燈名冊',     tier: 4, icon: 'sig_book',   art: 9, charm: 4, ling: 80, lore: '冊子上每一個名字，她都替他們點過一盞燈。' },
  mohui:    { name: '合璧古鏡',     tier: 4, icon: 'sig_mirror', charm: 9, speed: 5, ling: 60, lore: '碎掉的另一半找回來了。鏡子裡照出的，只有今天。' },
  tiangu:   { name: '起沙銅勺',     tier: 4, icon: 'sig_ladle',  cook: 9, charm: 4, speed: 3, lore: '娘傳下來的勺子，母女兩代熬紅豆，勺底薄得透光。' },
  hailao:   { name: '破浪號舵輪',   tier: 4, icon: 'sig_wheel',  wu: 130, def: 110, str: 4, lore: '空了很久的舵，總算又有人握住了。' },
  zhongwan: { name: '歲暮鐘杵',     tier: 4, icon: 'sig_hammer', ling: 150, spd: 70, qi: 40, lore: '敲完十二月最後一聲，就輪到新的一年了。' },
  yan:      { name: '第二只茶杯',   tier: 5, icon: 'sig_cup',    wu: 200, spd: 120, per: 80, lore: '空了三百年的那一只。如今每天都斟滿。' },
  yaoguang: { name: '人間七味匣',   tier: 5, icon: 'sig_box',    ling: 220, qi: 60, cook: 6, lore: '酸甜苦辣鹹鮮之外的第七種味道，她寫了一張小籤放在最裡面。' },
  xiefu:    { name: '第一千零一頁', tier: 5, icon: 'sig_book',   cook: 12, speed: 8, lore: '一千道是偃師教的。這一頁，是它自己想出來的。' },
  lubu:     { name: '赤兔鞍韉',     tier: 5, icon: 'sig_saddle', wu: 220, def: 80, speed: 8, lore: '馬肯吃草了。他把鞍擦得發亮，卻說只是順手。' },
  guqu:     { name: '第四根弦',     tier: 5, icon: 'sig_string', art: 12, charm: 6, ling: 120, lore: '斷了很久的那一根。接上之後，第一個音是為客棧彈的。' },
};
for (const id in SIGNATURE) SIGNATURE[id].id = id;

const Sig = {
  def(id) { return SIGNATURE[id] || null; },
  has(id) { return !!(typeof G !== 'undefined' && G && SIGNATURE[id] && G.companions[id] && ((G.sig && G.sig[id]) || (typeof MateQuest !== 'undefined' && MateQuest.has(id) && MateQuest.done(id)))); },
  statText(d) { return Object.keys(SIG_STAT).filter(k => d[k]).map(k => `${SIG_STAT[k]} +${SIG_BIZ.includes(k) ? d[k] * 10 : d[k]}`).concat(d.qi ? [`真氣 +${d.qi}`] : []).join('・'); },
  give(id, quiet) {
    const d = SIGNATURE[id]; if (!d) return null;
    G.sig = G.sig || {};
    if (G.sig[id]) return null;
    G.sig[id] = true;
    if (!quiet && typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'gear', icon: typeof ItemIcon !== 'undefined' ? ItemIcon.img('sig:' + id, 32) : '✦', title: '得到專屬道具', name: d.name, sub: `${typeof Tier !== 'undefined' ? Tier.name(d.tier) : ''}・${State.name(id)}專用`, desc: Sig.statText(d) + `<br>${d.lore}`, who: id });
    return d.name;
  },
  // 夥伴卡上的一行
  rowHTML(id) {
    const d = SIGNATURE[id]; if (!d || id === 'player') return '';
    const ic = typeof ItemIcon !== 'undefined' ? ItemIcon.img('sig:' + id, 20) : '✦';
    if (!Sig.has(id)) return `<div class="sig-row locked">${ic}<span>專屬道具：？？？<small>完成專屬支線取得</small></span></div>`;
    return `<div class="sig-row">${ic}<span><b>${U.esc(d.name)}</b>${typeof Tier !== 'undefined' ? Tier.badge(d.tier, true) : ''}<small>${Sig.statText(d)}</small></span></div>`;
  },
};

// ---------- 專屬支線：依品級加長 ----------
const MQ26 = {
  bossId(name) { for (const k in ENEMIES) if (ENEMIES[k].name === name) return k; return null; },
  beat(name) { const k = MQ26.bossId(name); return !!(k && G.dungeon && G.dungeon.bosses && G.dungeon.bosses[k]); },
  // 能力練到「終極上限」的幾成（境界）
  ripe(id, k, f) {
    const full = typeof Caps !== 'undefined' && Caps.full ? Caps.full(id, k) : 999, c = G.companions[id]; if (!c) return false;
    const v = SIG_BIZ.includes(k) ? (c.attr[k] || 0) * 10 : (State.cb(id)[k] || 0);
    return v >= full * f - 0.5;
  },
  duelWins() { try { return typeof Chronicle !== 'undefined' ? Chronicle.duelWins() : 0; } catch (e) { return 0; } },
};
const MQ26_STEPS = {
  // —— 英才：多一步「託付」 ——
  qing: [{ hint: '回山門之前，想帶一罈好酒', aff: 88, need: { item: { wine: 3 }, money: 300 }, reward: { aff: 5, attr: ['wu', 20] }, lines: [
    ['qing', '少掌櫃，我想回山門一趟，把那把木劍還給師父。……放心，還完就回來。'],
    ['qing', '空手上山不像話。師父嘴上說不喝酒，其實每年除夕都偷喝一杯。'],
    ['narr', '三罈酒用紅繩紮好。蘇嵐在山門外站了很久，最後只把酒放在石階上，把木劍留在了酒罈旁邊。'],
    ['qing', '劍穗我解下來了。往後我的劍，是替雲來客棧出的。']] }],
  tie: [{ hint: '後院的鍛爐該換一座大的了', aff: 88, need: { stone: 40 }, reward: { aff: 5, attr: ['wu', 20] }, lines: [
    ['tie', '少掌櫃，借我四十塊好石頭。後院那座小爐子，該換一座大的了。'],
    ['narr', '新爐子砌了三天。點火那晚，鐵兒從包袱裡取出一柄磨得發亮的舊錘子。'],
    ['tie', '這是我爹的鐵砧錘。無鋒劍最後那幾錘，就是用它敲的。'],
    ['tie', '我爹這輩子，都在打一把送不出去的劍。我不要那樣。'],
    ['tie', '往後我打的東西，要給天天見得到的人用。鍋、鏟、菜刀，還有大家的兵器。'],
    ['narr', '那一夜，後院的錘聲一直響到天亮。']] }],
  xuan: [{ hint: '亂葬崗上還有一場沒做完的法事', aff: 88, need: { item: { lingzhi: 2 }, money: 200 }, reward: { aff: 5, attr: ['ling', 20] }, lines: [
    ['xuan', '那三天三夜，我只超度了一半。剩下的一半，是我自己心裡的。'],
    ['xuan', '靈芝熬一鍋齋湯做供，再買些香燭紙錢。……少掌櫃若是不怕，陪我走一趟。'],
    ['narr', '荒山上，鈴聲響到月亮偏西。最後一張符燒完，風忽然就停了。'],
    ['xuan', '好了。往後這只鈴，只替活人搖。']] }],
  jinling: [{ hint: '想做一爐小時候沒吃夠的糖', aff: 88, need: { item: { sugar: 6, honey: 3 } }, reward: { aff: 5, attr: ['cook', 2] }, lines: [
    ['jinling', '少掌櫃，今晚灶房借我。別問，問了我就不做了。'],
    ['narr', '灶房裡甜得發膩。金鈴用一只舊模子，印了滿滿一案板的小糖人。'],
    ['jinling', '小時候偷一塊要挨三下手心。現在想吃多少吃多少……結果吃了兩塊就膩了。'],
    ['jinling', '剩下的分給街上的孩子吧。模子我留著——這回印出來的，是雲來客棧的招牌。']] }],
  shenyan: [{ hint: '第三副碗筷，該擺上了', aff: 88, need: { item: { wine: 2 }, money: 200 }, reward: { aff: 5, attr: ['per', 20] }, lines: [
    ['shenyan', '掌櫃的，今晚替我留一張靠窗的桌子，擺三副碗筷，兩壺酒。'],
    ['narr', '沈硯對著兩個空位坐了一夜，把那樁結不了的案子從頭說了一遍。'],
    ['shenyan', '案子我不結了。一結案，他們就只剩卷宗上的兩行字。'],
    ['shenyan', '腰牌我也不交了。往後查的，是這條街上誰欠了誰一碗麵。']] }],
  ruyan: [{ hint: '想包下一個晚上，把那一折唱完', aff: 88, need: { money: 400 }, reward: { aff: 5, attr: ['art', 2] }, lines: [
    ['ruyan', '少掌櫃，借我四百文。我要請鎮上的鑼鼓班子，包一個晚上。'],
    ['narr', '那一夜大堂沒有賣菜。柳如煙把醒木一拍，把當年沒唱完的那一折，從頭唱到了尾。'],
    ['ruyan', '十二年了。這一折，總算唱到了底。'],
    ['ruyan', '這塊醒木往後就放在雲來客棧。書，在這裡說得完。']] }],
  aishan: [{ hint: '想替駝隊的兄弟們辦一場送別宴', aff: 88, need: { item: { lamb: 4, cumin: 4 } }, reward: { aff: 5, attr: ['cook', 2] }, lines: [
    ['aishan', '掌櫃的！駝隊明天往西走。今晚烤一隻羊，給兄弟們送行！'],
    ['narr', '後院的炭火燒到半夜。駝隊的人一邊吃一邊唱，唱到第三段，所有人都跟著艾山的調子走。'],
    ['aishan', '頭駝的鈴，他們留給我了。說是掛在哪裡，哪裡就是家。'],
    ['aishan', '那就掛在灶房門口吧！']] }],
  baizhi: [{ hint: '師父沒配完的那張方子', aff: 88, need: { item: { ginseng: 2, lingzhi: 2 } }, reward: { aff: 5, attr: ['ling', 20] }, lines: [
    ['baizhi', '藥箱最底下有一張方子，師父只寫了一半。我試了三年，總差兩味。'],
    ['baizhi', '少掌櫃，我想我知道缺的是哪兩味了。陪我熬一鍋？'],
    ['narr', '藥熬了七天。白芷把第一碗倒在了師父墳前的方向，第二碗自己喝了。'],
    ['baizhi', '不苦。師父，這回一點都不苦。']] }],
  sunpo: [{ hint: '想再壓一塊新的茶餅', aff: 85, need: { item: { tea: 10 } }, reward: { aff: 5, attr: ['charm', 2] }, lines: [
    ['sunpo', '孩子，老茶餅掰得只剩一角了，該壓一塊新的。壓之前，先沏一壺給婆婆嚐嚐成色。'],
    ['narr', '孫婆婆壓茶的時候不說話，手卻一點都不抖。'],
    ['sunpo', '這塊要放四十年才好喝。婆婆是喝不到了——你替我喝。'],
    ['sunpo', '那一角老的，就擱在櫃檯上吧。聞著它，客人坐得久。']] }],
  // —— 豪傑：託付＋試煉 ——
  jiu: [
    { hint: '月圓的晚上，她想擺一桌酒', aff: 80, need: { item: { lotus: 3, wine: 3 } }, reward: { aff: 4 }, lines: [
      ['jiu', '少掌櫃，今晚我要請一位老朋友。酒裡泡雪蓮，牠以前愛喝這個。'],
      ['narr', '胡九娘對著後山的方向擺了兩只杯子。另一只杯子裡的酒，一夜都沒有少。'],
      ['jiu', '五百年前，牠和我是同一窩的。牠選了那條路，我選了這條。']] },
    { hint: '青丘祭壇下的那一位，該去見一面了（打倒玄尾妖狐）', aff: 90, cond: () => MQ26.beat('玄尾妖狐'), reward: { aff: 6, attr: ['ling', 30] }, lines: [
      ['narr', '這天夜裡，胡九娘在屋頂坐到天亮。'],
      ['jiu', '牠倒下去的時候，叫了我的小名。五百年沒人那樣叫過了。'],
      ['jiu', '第九條尾巴，是天快亮的時候長出來的。修了五百年都沒動靜，原來是卡在這件事上。'],
      ['jiu', '喏，分你一縷。別弄丟了，那可是五百年呢。']] }],
  haire: [
    { hint: '想替名冊上的人做一頓飯', aff: 80, need: { item: { fish: 6, shrimp: 4 } }, reward: { aff: 4 }, lines: [
      ['haire', '名冊上的人，都是出海沒回來的。他們最後想吃的，都是家裡的一碗魚湯。'],
      ['narr', '你和海若煮了一大鍋魚蝦湯，一碗一碗擺在後院，對著東邊。'],
      ['haire', '湯涼了我再熱。燈滅了我再點。這是守燈人的本分。']] },
    { hint: '客棧的名聲，要亮得讓海上都看得見（名聲 3500）', aff: 90, cond: () => G.rep >= 3500, reward: { aff: 6, attr: ['art', 3] }, lines: [
      ['haire', '少掌櫃，今天有一位漁家的老太太來住店。她說，是循著「雲來」的名聲找來的。'],
      ['haire', '她兒子的名字，在我的冊子上。我把那一頁撕下來，給了她。'],
      ['narr', '海若把名冊合上，放進了櫃檯的抽屜。'],
      ['haire', '往後有人問我燈塔在哪，我就叫他往桃溪走。']] }],
  mohui: [
    { hint: '鏡子的舊匣，在一個當舖裡', aff: 80, need: { money: 800 }, reward: { aff: 4 }, lines: [
      ['mohui', '掌櫃的，我想贖一樣東西。八百文——我知道不便宜。'],
      ['narr', '當舖的夥計捧出一只舊鏡匣。莫回接過來的時候，指尖一直在抖。'],
      ['mohui', '我走了那麼多回，原來它一直在這麼近的地方。']] },
    { hint: '等這間客棧，成為值得停下來的地方（客棧 5 級）', aff: 90, cond: () => G.innLevel >= 5, reward: { aff: 6, attr: ['charm', 3] }, lines: [
      ['narr', '那天打烊後，莫回站在天下名樓的匾額底下，把兩半鏡子合在了一起。'],
      ['mohui', '合起來的鏡子，照不出從前，也照不出以後。'],
      ['mohui', '只照得出今天。……今天也好，今天店裡挺熱鬧的。'],
      ['mohui', '夠了。我不再回頭了。']] }],
  tiangu: [
    { hint: '她要熬一鍋不賣的紅豆沙', aff: 80, need: { item: { redbean: 8, sugar: 6 } }, reward: { aff: 4 }, lines: [
      ['tiangu', '這一鍋不賣，是熬給我自己看的。少掌櫃，你負責添柴，不准偷吃。'],
      ['narr', '甜姑守著鍋，從黃昏攪到半夜，一下都沒有停。'],
      ['tiangu', '我娘說，紅豆要熬到「起沙」，人要熬到不怕。這鍋我熬到今天，總算敢說一句：不怕了。']] },
    { hint: '讓她看看，這間客棧贏得了多少人（料理踢館勝 6 場）', aff: 90, cond: () => MQ26.duelWins() >= 6, reward: { aff: 6, attr: ['cook', 3] }, lines: [
      ['tiangu', '六場了。我當初輸給你們的時候，以為只是運氣。'],
      ['tiangu', '現在我知道了——你們的灶，是越燒越旺的那一種。'],
      ['narr', '甜姑把娘傳下來的那柄銅勺，掛在了客棧的灶台上。'],
      ['tiangu', '往後，我只替雲來客棧起沙。']] }],
  hailao: [
    { hint: '破浪號要修，得花一筆錢', aff: 80, need: { stone: 60, money: 600 }, reward: { aff: 4 }, lines: [
      ['hailao', '掌櫃的，大副來信說破浪號該大修了，龍骨裂、桅杆朽。六十塊石料壓艙、六百文換桅杆。算我借的！'],
      ['narr', '船修好的那天，海老大一個人在甲板上站到天黑。舵輪前面，始終空著。'],
      ['hailao', '大副說，舵是老子的位子。可七個弟兄沒回來，老子握不下去。']] },
    { hint: '跟他並肩打過足夠多的硬仗（累計擊退 300 隻妖物）', aff: 90, cond: () => ((G.stats && G.stats.kills) || 0) >= 300, reward: { aff: 6, attr: ['wu', 30] }, lines: [
      ['hailao', '三百隻了吧？老子數到一半就不數了。'],
      ['hailao', '跟你們出去打架，背後從來不用看。這種感覺，我以為這輩子不會再有了。'],
      ['narr', '海老大把破浪號的舵輪拆下來，扛進了客棧。'],
      ['hailao', '空舵有人握了。船在不在海上，不要緊。']] }],
  zhongwan: [
    { hint: '除夕前，想泡一壺桂花茶', aff: 80, need: { item: { tea: 8, osmanthus: 4 } }, reward: { aff: 4 }, lines: [
      ['zhongwan', '天闕上沒有四季，也沒有茶。我守了那麼久，連桂花是什麼味道都忘了。'],
      ['narr', '你泡了一壺桂花茶。鍾晚捧著杯子，很慢很慢地喝完了。'],
      ['zhongwan', '……桂花原來這麼香。明年我要早一點泡。']] },
    { hint: '等客棧蓋到雲上（客棧 6 級）', aff: 90, cond: () => G.innLevel >= 6, reward: { aff: 6, attr: ['ling', 30] }, lines: [
      ['narr', '那一夜，鍾晚爬上雲來仙樓的頂樓，敲了十二下。'],
      ['zhongwan', '從前敲鐘，是告訴人間「又少了一年」。'],
      ['zhongwan', '今晚這十二下，是告訴你們——「又多了一年」。'],
      ['zhongwan', '鐘杵給你們收著。明年除夕，我們一起敲。']] }],
  // —— 傳說：託付＋試煉＋境界 ——
  yan: [
    { hint: '他想請一個人喝茶，也喝酒', aff: 80, need: { item: { wine: 5, tea: 5 } }, reward: { aff: 4 }, lines: [
      ['yan', '五罈酒，五斤茶。師弟愛茶，我愛酒。三百年前說好的，一人請一回。'],
      ['narr', '燕無歸在劍冢的方向擺了一桌。酒他喝了，茶一口沒動。'],
      ['yan', '茶是他的。他不來，就放到涼。']] },
    { hint: '把兩樁舊債了結（打倒殭屍王、玄尾妖狐）', aff: 88, cond: () => MQ26.beat('殭屍王') && MQ26.beat('玄尾妖狐'), reward: { aff: 5, attr: ['wu', 30] }, lines: [
      ['yan', '將軍墳裡的那一位，和青丘下面的那一位，當年都接過青冥劍派的劍。'],
      ['yan', '我替師門把劍收回來了。……恩怨算了，讓他們好好睡吧。'],
      ['narr', '那一夜，他擦了很久的劍。']] },
    { hint: '等他的劍，重新回到當年的高度（武力練到上限的八成・需要多周目）', aff: 95, cond: () => MQ26.ripe('yan', 'wu', 0.8), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '後院一道劍光，把月亮都切成了兩半——又慢慢合上。'],
      ['yan', '三百年前，我的劍就停在這裡。停在師弟替我擋下那一劍的地方。'],
      ['yan', '今晚它往前走了一寸。'],
      ['yan', '第二只茶杯，往後每天斟滿。他要是看得見，就知道我過得還行。']] }],
  yaoguang: [
    { hint: '她想嚐一嚐人間最貴的一鍋湯', aff: 80, need: { item: { lingzhi: 3, goldcarp: 2 } }, reward: { aff: 4 }, lines: [
      ['yaoguang', '星宮裡的東西沒有味道。我想知道，凡人說的「鮮」到底是什麼。'],
      ['narr', '瑤光喝了一口，很久沒有說話。'],
      ['yaoguang', '……這是第六種。還有一種，我一直沒嚐到。']] },
    { hint: '讓劍冢裡的那一縷劍意安息（打倒無名劍魄）', aff: 88, cond: () => MQ26.beat('無名劍魄'), reward: { aff: 5, attr: ['ling', 30] }, lines: [
      ['yaoguang', '那道劍魄，三百年來每天夜裡都對著我的星位出一劍。'],
      ['yaoguang', '它傷不到我。它只是想問天一句：為什麼。'],
      ['narr', '瑤光抬頭看了很久的星星。有一顆，比從前亮了一點。']] },
    { hint: '等她的星術，照得見人間（靈力練到上限的八成・需要多周目）', aff: 95, cond: () => MQ26.ripe('yaoguang', 'ling', 0.8), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '那一夜滿天的星都低了下來，低得像掛在客棧的屋簷上。'],
      ['yaoguang', '我找到第七種味道了。'],
      ['yaoguang', '叫「捨不得」。'],
      ['yaoguang', '我把它寫成一張籤，放在匣子最裡面。你不准偷看。']] }],
  xiefu: [
    { hint: '它想替自己換一副灶台', aff: 80, need: { stone: 80, money: 800 }, reward: { aff: 4 }, lines: [
      ['xiefu', '主人留下的灶台，是照主人的身高做的。謝夫比主人高三寸。腰部負荷：偏高。'],
      ['narr', '謝夫花了三天，一塊石頭一塊石頭地，把灶台墊高了三寸。'],
      ['xiefu', '這是謝夫第一次，替自己做一件東西。']] },
    { hint: '歸墟的那一位，吃掉過偃師的船（打倒玄溟巨鰲）', aff: 88, cond: () => MQ26.beat('玄溟巨鰲'), reward: { aff: 5, attr: ['cook', 2] }, lines: [
      ['xiefu', '主人最後一次出海，是為了找一種食材。船沒有回來。'],
      ['xiefu', '謝夫不恨那隻巨鰲。機關不會恨。'],
      ['narr', '可是它在灶前站了一整夜，鍋裡什麼也沒有煮。']] },
    { hint: '等它的手藝，超過造它的人（廚藝練到上限的九成二・需要三周目）', aff: 95, cond: () => MQ26.ripe('xiefu', 'cook', 0.92), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '謝夫端出一道從來沒有人見過的菜。菜譜上沒有，偃師的手札裡也沒有。'],
      ['xiefu', '第一千零一道。'],
      ['xiefu', '前面一千道，是主人教的。這一道，是謝夫想做給你們吃的。'],
      ['xiefu', '心核溫度偏高。主人的手札裡說，這叫「高興」。']] }],
  lubu: [
    { hint: '赤兔挑嘴，他想辦一桌像樣的', aff: 80, need: { item: { beef: 6, wine: 6 } }, reward: { aff: 4 }, lines: [
      ['lubu', '少掌櫃，替吾擺一桌牛肉！不是吾要吃，是吃給赤兔看的！牠看吾吃得香，才肯吃草。'],
      ['narr', '呂布對著馬廄一個人吃了半夜。赤兔低頭聞了聞草料，又把頭轉開了。'],
      ['lubu', '……哼。隨你。']] },
    { hint: '把鏡淵裡的那個「自己」打倒（打倒千悔魘）', aff: 88, cond: () => MQ26.beat('千悔魘'), reward: { aff: 5, attr: ['wu', 30] }, lines: [
      ['lubu', '鏡子裡那東西，學吾學得倒像。連白門樓上回頭的那一眼都學了。'],
      ['lubu', '吾一戟劈了它。後悔的事，吾自己記著，用不著別人替吾記。'],
      ['narr', '那天夜裡，馬廄裡傳來嚼草的聲音。']] },
    { hint: '等他成為真正天下無雙的——跑堂（武力練到上限的九成二・需要三周目）', aff: 95, cond: () => MQ26.ripe('lubu', 'wu', 0.92), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '呂布一手托著八個盤子，一手牽著赤兔，從大堂這頭走到那頭，湯一滴沒灑。'],
      ['lubu', '看見沒有？天下無雙！'],
      ['lubu', '……鞍，吾擦過了。順手而已。往後你要去哪裡，叫一聲。'],
      ['narr', '赤兔打了個響鼻，像是在笑。']] }],
  guqu: [
    { hint: '一根配得上那把琵琶的弦，不便宜', aff: 80, need: { money: 1500 }, reward: { aff: 4 }, lines: [
      ['guqu', '打了結的弦撐不久。換新弦不難，難的是找一根配得上第九疊的。'],
      ['narr', '一千五百文買回來的冰蠶絲，顧曲看了一眼，收進了袖子。'],
      ['guqu', '先收著。還不到時候。']] },
    { hint: '讓天闕的鐘聲停下來（打倒無始鐘靈）', aff: 88, cond: () => MQ26.beat('無始鐘靈'), reward: { aff: 5, attr: ['art', 3] }, lines: [
      ['guqu', '那口鐘響了多久，我的曲子就被蓋了多久。'],
      ['guqu', '現在它停了。安靜得……我有點不知道該彈什麼。']] },
    { hint: '等他的琴，再沒有彈不出的音（才藝練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('guqu', 'art', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '顧曲把打了結的舊弦換下，接上冰蠶絲。試音的那一聲，整條街的燈都晃了一下。'],
      ['guqu', '第一個音，是為這間客棧彈的。'],
      ['guqu', '你們聽不懂也沒關係。肯坐著聽完、不嗑瓜子的，就算知音。']] }],
};
for (const id in MQ26_STEPS) { const q = MATE_QUESTS[id]; if (q && !q._v26) { q._v26 = true; q.steps.push(...MQ26_STEPS[id]); } }

// ============================================================
//  共同支線：ENSEMBLES[id] = { name, cast, teaser, desc, main?, steps: [{ hint, aff, need, cond, field, lines, reward }], bonus }
//  ・夜裡找任何一位參與的夥伴閒聊就會往下走（全員都要在客棧、好感都要到）
//  ・field：{ area, text }——其中兩位（客棧三級前只能帶一位）一起夜探那個地方、打贏一場，才算數
//  ・完成後的「默契」：有兩位以上同在一隊（夜探／比武）時戰鬥能力 +6%；全員當天都有上工時各自的經營能力 +3%
// ============================================================
const ENSEMBLES = {
  e1: { name: '三口灶', cast: ['lian', 'jinling', 'aishan'], teaser: '灶房裡，三個人為了一鍋湯吵了起來。', desc: '御廚世家的刀工、酒樓少東的排場、駝隊廚子的炭火——三種脾氣擠在一間灶房裡。',
    steps: [
      { hint: '灶房裡的爭吵', aff: 45, lines: [
        ['jinling', '這湯太淡了！金鼎樓的湯，講究的是一口就讓人記住。'], ['lian', '淡是因為要喝到最後一口都不膩……'], ['aishan', '你們兩個都錯啦！湯就該大塊肉、大把香料！'],
        ['narr', '三個人各自端著一鍋湯，誰也不肯讓誰。'], ['player', '那就三鍋都上。讓客人自己說。'], ['narr', '結果客人把三鍋湯倒在一起喝了，還說「這才對」。三個人面面相覷。']] },
      { hint: '三個人想合做一道菜', aff: 60, need: { item: { lamb: 3, tofu: 4, sugar: 3 } }, lines: [
        ['lian', '我來切。豆腐要切成絲，才吸得了湯。'], ['aishan', '羊肉交給我！先烤再燉，香氣才鎖得住！'], ['jinling', '最後的收汁我來。……哼，別誤會，我只是不想看你們糟蹋食材。'],
        ['narr', '試了一夜，砸了七鍋。第八鍋出來的時候，三個人誰都沒說話，各自拿了一只碗。']], reward: { rep: 40 } },
      { hint: '讓這道菜在踢館的檯面上亮相（料理踢館勝 3 場）', aff: 72, cond: () => MQ26.duelWins() >= 3 && Object.keys(G.duelResults).some(m => G.duelResults[m] === 'win' && !(typeof ARENA_MONTHS !== 'undefined' && ARENA_MONTHS.includes(+m)) && SD(+m, (G.duelDays || {})[m] || 1) > Ens.st('e1').day), lines: [
        ['narr', '評審放下筷子的時候，灶房裡傳出三個人同時鬆一口氣的聲音。'], ['jinling', '我就說收汁要聽我的。'], ['aishan', '是炭火的功勞！'], ['lian', '……是三口灶一起的功勞。'],
        ['narr', '從那天起，雲來客棧的灶房多了一條規矩：湯，要三個人都嚐過才准出鍋。']], reward: { rep: 80, money: 300 } }] },
  e2: { name: '最後一趟鏢路', cast: ['shan', 'qing', 'moyu'], teaser: '有人託了一趟鏢，路要穿過荒山。', desc: '老鏢師、少年劍客、山中獵戶。一個認路，一個開路，一個斷後。',
    steps: [
      { hint: '一封寄到客棧的託鏢信', aff: 45, lines: [
        ['shan', '這封信……是俺從前的東家寫的。最後一趟鏢，貨還埋在荒山的半路上。'], ['qing', '那還等什麼？走啊！'], ['moyu', '荒山的路，我熟。夜裡走，得聽我的。'],
        ['shan', '……俺本來想一個人去的。'], ['qing', '鐵山大哥，你這句話要罰酒。']] },
      { hint: '三個人一起走一趟荒山古墓（夜探並打贏一場）', aff: 58, field: { area: 'tomb', text: '鐵山、蘇嵐、墨羽之中的兩位同隊，到荒山古墓打贏一場' }, lines: [
        ['narr', '亂石堆下，鏢箱還在。封條上的字被雨泡得看不清了。'], ['moyu', '有東西跟著我們。三個，不，四個。'], ['qing', '我左邊兩個！'], ['shan', '後面交給俺！'],
        ['narr', '打完之後，三個人靠著鏢箱坐下來，才發現彼此的背都是汗。']], reward: { rep: 40 } },
      { hint: '把鏢送到', aff: 70, need: { money: 200 }, lines: [
        ['narr', '收鏢的是一位三十出頭的婦人，懷裡抱著孩子。箱子裡只有一雙小小的虎頭鞋。'], ['shan', '……三十年了。東家說，這是他欠閨女的滿月禮。'], ['qing', '路費我們出了。就當雲來鏢局開張。'], ['moyu', '下回還走，叫我。'],
        ['narr', '鐵山把那面破鏢旗重新縫好了。這一回，旗下站著三個人。']], reward: { rep: 90 } }] },
  e3: { name: '月下三盞茶', cast: ['jiu', 'sunpo', 'baizhi'], teaser: '後院的老桃樹下，夜裡多了一張茶桌。', desc: '五百歲的狐、七十歲的婆婆、二十四歲的大夫，各自在等一個人。',
    steps: [
      { hint: '夜裡的茶桌', aff: 45, lines: [
        ['sunpo', '九娘啊，妳這茶泡得太急。茶跟人一樣，要等。'], ['jiu', '婆婆，我活了五百年，還不懂得等？'], ['baizhi', '我師父說，等不是什麼都不做。是把自己顧好，等的人回來才認得妳。'],
        ['narr', '三盞茶，三個人，一直坐到了深夜。']] },
      { hint: '想配一帖安神的茶方', aff: 60, need: { item: { tea: 6, lingzhi: 1, honey: 2 } }, lines: [
        ['baizhi', '婆婆夜裡睡不好，九娘夜裡不肯睡。我想配一帖茶。'], ['jiu', '加一點狐仙古林的露水。別問我怎麼採的。'], ['sunpo', '再壓上三年的陳皮。年輕人不懂，苦過的東西才回甘。'],
        ['narr', '那一壺茶，客棧裡的人都分到了一杯。那天晚上，大堂的燈熄得比平常早。']], reward: { rep: 40 } },
      { hint: '秋天的晴夜，三個人一起賞月（秋天）', aff: 72, cond: () => State.season() === 2 && G.weather === 'sunny', lines: [
        ['narr', '那一夜的月亮特別大。三個人並排坐在屋頂上，誰也沒有先開口。'], ['sunpo', '婆婆等的人，不會回來了。可是婆婆等到了你們。'], ['jiu', '……哼，說得好像我會哭一樣。'], ['baizhi', '九娘姐，妳的尾巴露出來了。'],
        ['narr', '月下三盞茶，後來成了雲來客棧每年中秋的規矩。']], reward: { rep: 90 } }] },
  e4: { name: '戲台上下', cast: ['ruyan', 'hongxiao', 'xiaoqi'], teaser: '說書的、跳舞的、耍雜技的，誰該排第一個上台？', desc: '一張嘴、一雙舞鞋、一串銅板。戲台只有一個，脾氣卻有三個。',
    steps: [
      { hint: '誰壓軸', aff: 45, cond: () => G.innLevel >= 4, lines: [
        ['hongxiao', '壓軸當然是舞。客人看完舞，才捨得多給賞錢。'], ['ruyan', '壓軸是書。沒有「且聽下回分解」，客人明天怎麼會再來？'], ['xiaoqi', '那、那我可以開場嗎？我接碗不會掉的！'],
        ['narr', '兩個大人同時轉過頭：「你排中間！」']] },
      { hint: '三個人要排一齣新戲，得置辦行頭', aff: 60, need: { money: 500 }, lines: [
        ['ruyan', '我說故事，紅綃跳故事裡的人，小七……小七演那隻偷桃的猴子。'], ['xiaoqi', '為什麼我是猴子！'], ['hongxiao', '因為猴子最討喜。來，把這身行頭穿上。'],
        ['narr', '排練的那幾天，後院摔破了十一只碗。陸小七說是猴子摔的。']], reward: { rep: 40 } },
      { hint: '在節慶的日子登台（任何一個節日當天）', aff: 72, cond: () => !!State.festival(), lines: [
        ['narr', '醒木一拍，紅裙一旋，一串銅板飛上了半空。'], ['narr', '台下的客人忘了夾菜。連路過的行商都擠在門口不肯走。'], ['ruyan', '欲知後事如何——'], ['hongxiao', '——明晚再來。'], ['xiaoqi', '記得帶賞錢！'],
        ['narr', '從那天起，三個人不吵誰壓軸了，改吵謝幕時誰站中間。']], reward: { rep: 100, money: 300 } }] },
  e5: { name: '一畝三分地', cast: ['miao', 'laohuai', 'aniu', 'qiushui'], teaser: '後院那塊荒了很久的角落，有人想把它種起來。', desc: '種田的、種樹的、挑擔的、打魚的。四雙手，要讓一塊死地活過來。',
    steps: [
      { hint: '後院的荒地', aff: 40, lines: [
        ['miao', '這塊地種什麼死什麼。土是酸的。'], ['laohuai', '酸土不怕。老漢接過的樹，根都往酸土裡扎。'], ['aniu', '俺去河邊挑淤泥！一天二十擔！'], ['qiushui', '河泥我知道哪一段最肥。跟我的船走。'],
        ['narr', '四個人蹲在地頭，像在商量一件天大的事。']] },
      { hint: '要肥、要石、要種子', aff: 55, need: { stone: 30, item: { fish: 5, veg: 6 } }, lines: [
        ['narr', '魚骨漚肥、石頭壘埂、河泥翻了三遍。阿牛的肩膀磨破了一層皮。'], ['laohuai', '慢點挑。地不會跑。'], ['aniu', '俺不累！'], ['miao', '……你們看。'],
        ['narr', '翻開的土裡，鑽出了一條蚯蚓。四個人圍著牠看了半天。']], reward: { rep: 30 } },
      { hint: '等到第一次收成（客棧 3 級、春夏兩季）', aff: 68, cond: () => G.innLevel >= 3 && State.season() <= 1, lines: [
        ['narr', '那塊地長出來的第一批菜，比別處的都小。'], ['miao', '可是甜。'], ['qiushui', '跟河水一樣甜。'], ['laohuai', '明年，老漢在地頭接一棵桃。'], ['aniu', '俺娘說，自己種的菜，吃了不生病！'],
        ['narr', '那一頓，四個人吃光了整塊地的收成。少掌櫃一片葉子都沒搶到。']], reward: { rep: 80, items: { peach: 4, veg: 10 } } }] },
  e6: { name: '絕頂之約', cast: ['yan', 'yaoguang', 'lubu'], teaser: '三個不該出現在同一間客棧的人，約了一場架。', desc: '劍仙、謫仙、戰神。他們都是天下第一，所以從來沒有人敢陪他們喝酒。',
    steps: [
      { hint: '大堂裡的三張桌子', aff: 50, lines: [
        ['lubu', '那個白頭髮的！聽說你的劍很快？'], ['yan', '比你端盤子快一點。'], ['yaoguang', '兩位若要動手，請先把帳結了。星象說今晚會打破十七只碗。'],
        ['narr', '三個人各佔一張桌子，整個大堂的客人都不敢大聲喝湯。'], ['player', '……要打，後山打。']] },
      { hint: '三個人一起去一趟孤峰劍冢（夜探並打贏一場）', aff: 65, field: { area: 'sword', text: '燕無歸、瑤光、呂布之中的兩位同隊，到孤峰劍冢打贏一場' }, lines: [
        ['narr', '那一夜沒有人看清楚發生了什麼。只知道山頂的雲被劈開了三次。'], ['lubu', '哈哈哈哈！痛快！'], ['yan', '你的戟，比傳聞裡重。'], ['yaoguang', '兩位都沒有贏。贏的是我——我一只碗都沒打破。'],
        ['narr', '回客棧的路上，三個人第一次走在一起。']], reward: { rep: 100 } },
      { hint: '打完架，該喝酒了', aff: 80, need: { item: { wine: 9 } }, lines: [
        ['narr', '九罈酒，三個人。喝到第七罈，呂布開始說赤兔的事；喝到第八罈，燕無歸說了師弟的名字。'], ['yaoguang', '我沒有醉。星星本來就會轉。'], ['lubu', '白頭髮的，下回再打！'], ['yan', '……下回，喝茶。'],
        ['narr', '隔天，三個天下第一都沒起床。呂布的跑堂活，阿蓮一個人扛了。']], reward: { rep: 150 } }] },
  m1: { name: '守脈三人', main: 'x2', cast: ['tie', 'xuan', 'miao'], teaser: '地脈光靠釘子是不夠的，還得有人守。', desc: '主線「地脈將枯」的旁支：打鐵的認得石頭，修道的認得靈氣，種田的認得土。三個人合起來，才看得懂一條地脈。',
    steps: [
      { hint: '地脈的事，三個人各懂一半', aff: 45, cond: () => Ens.sagaOn('x2'), lines: [
        ['tie', '後山礦坑深處有一塊石頭，敲起來的聲音不對，像空的。'], ['xuan', '不是空的。是靈氣被抽走了。'], ['miao', '難怪……後山的桃樹，這兩年開花越來越晚。'],
        ['narr', '三個人把各自知道的事攤在桌上，拼出了一張誰也沒見過的圖。']] },
      { hint: '三個人一起下一趟後山礦坑（夜探並打贏一場）', aff: 58, field: { area: 'quarry', text: '姜鐵兒、玄塵、青苗之中的兩位同隊，到後山礦坑打贏一場' }, lines: [
        ['narr', '礦坑深處，一塊石頭在三個人面前慢慢亮了起來。'], ['xuan', '就是這裡。這是一處「脈眼」。'], ['tie', '我來鑿，你畫符，苗丫頭……'], ['miao', '我把帶來的桃核埋下去。有根，土才留得住氣。'],
        ['narr', '符成、石定、核入土。腳下傳來一聲很輕很輕的震動，像有什麼東西鬆了一口氣。']], reward: { rep: 60 } },
      { hint: '守脈要用的東西', aff: 70, need: { stone: 50, item: { lingzhi: 2, peach: 3 } }, lines: [
        ['narr', '三個人又去了三次。每一次，那塊石頭都比上一次亮一點。'], ['tie', '成了。這一處不用釘子，它自己站得住。'], ['xuan', '三百年來，大概沒有人這樣守過脈。'], ['miao', '因為三百年來，沒有一間客棧會讓打鐵的、修道的和種田的坐同一張桌子吧。'],
        ['narr', '（「地脈將枯」：這一處脈眼算作一枚已經歸位的鎮脈釘）']], reward: { rep: 120 } }] },
  m2: { name: '兩張帖子之間', main: 'x1', cast: ['mo', 'shenyan', 'ruyan'], teaser: '仙盟和玄冥宗各說各的道理。有三個人決定自己去查。', desc: '主線「仙魔之約」的旁支：一個會看帳，一個會查案，一個會聽人說話。兩邊都不肯說的那一半，要從字縫裡找。',
    steps: [
      { hint: '帳、案、話', aff: 45, cond: () => Ens.sagaOn('x1'), lines: [
        ['mo', '仙盟這些年買進的靈石，帳面上對不起來。少了的那些，不知去了哪裡。'], ['shenyan', '玄冥宗的人，三年裡在桃溪附近失蹤了十一個。沒有人報案。'], ['ruyan', '南來北往的說書人，講的都是「仙魔不兩立」。可是最老的那個版本，不是這樣講的。'],
        ['narr', '三個人對看了一眼。這件事，比兩張帖子上寫的要深。']] },
      { hint: '打聽消息要花錢', aff: 58, need: { money: 600 }, lines: [
        ['narr', '白墨抄回來一本帳，沈硯帶回來一疊口供，柳如煙記下了十七個版本的同一個故事。'], ['mo', '少掉的靈石，都埋進了地脈裡。仙盟嘴上說封脈，其實一直在「餵」它。'], ['shenyan', '失蹤的那十一個人，是自己走進去的。玄冥宗的人，在拿命換時間。'], ['ruyan', '最老的版本裡，仙魔本是同一個師門。分家那天，在一間客棧。'],
        ['narr', '三個人都沒有說出那間客棧的名字。']], reward: { rep: 60 } },
      { hint: '把查到的事，當面告訴那兩個人（聽過兩邊的私心之後）', aff: 70, cond: () => !!(Story.f('sxXian2') && Story.f('sxMo2')) && !Story.f('sagaFinale'), lines: [
        ['narr', '衛清商和殷照夜第一次坐在同一張桌子的同一側，看完了桌上的三樣東西。'], ['shenyan', '我辦案只認一條：兩邊都沒說實話的時候，真相通常在中間。'], ['mo', '帳，在下替兩位算過了。照現在的做法，兩邊都撐不過十年。'], ['ruyan', '下文怎麼寫，要看臘月初八。……我會把它說成一個好故事的。'],
        ['narr', '（「仙魔之約」：衛清商與殷照夜對客棧的信任各 +1）']], reward: { rep: 120 } }] },
};
for (const k in ENSEMBLES) ENSEMBLES[k].id = k;

const Ens = {
  st(k) { G.ens = G.ens || {}; return G.ens[k] || (G.ens[k] = { n: 0, field: false, day: -1 }); },
  n(k) { return (G && G.ens && G.ens[k] && G.ens[k].n) || 0; },
  done(k) { return Ens.n(k) >= ENSEMBLES[k].steps.length; },
  sagaOn(qid) { try { const q = QUESTS.find(x => x.id === qid); return !!(q && (!q.started || q.started())); } catch (e) { return false; } },
  partyMax() { return typeof Explore !== 'undefined' && Explore.maxMates ? Math.max(1, Math.min(2, Explore.maxMates())) : 2; },
  all(k) { return ENSEMBLES[k].cast.every(id => G.companions[id]); },
  step(k) { return ENSEMBLES[k].steps[Ens.n(k)] || null; },
  needOK(s) { return typeof MateQuest === 'undefined' || MateQuest.needOK(s); },
  // 這一步的條件（不看今天聊過沒）
  stepOK(k) {
    const e = ENSEMBLES[k], s = Ens.step(k); if (!s || !Ens.all(k)) return false;
    if (s.aff != null && e.cast.some(id => G.companions[id].aff < s.aff)) return false;
    if (s.cond && !s.cond()) return false;
    if (s.field && !Ens.st(k).field) return false;
    return Ens.needOK(s);
  },
  ready(k) { return Ens.stepOK(k) && Ens.st(k).day < G.day && ENSEMBLES[k].cast.every(id => State.available(id)); },
  // 今晚找這個人聊，會觸發哪一條共同支線
  readyFor(id) { for (const k in ENSEMBLES) if (ENSEMBLES[k].cast.includes(id) && !Ens.done(k) && Ens.ready(k)) return k; return null; },
  // 夜探打贏一場：全員同隊、地點對，就記一筆
  onWin() {
    const r = Explore.run; if (!r || !G) return;
    for (const k in ENSEMBLES) {
      const s = Ens.step(k); if (!s || !s.field || Ens.done(k) || !Ens.all(k)) continue;
      if (r.areaId === s.field.area && ENSEMBLES[k].cast.filter(id => r.party.includes(id)).length >= Math.min(ENSEMBLES[k].cast.length, Ens.partyMax()) && !Ens.st(k).field) {
        Ens.st(k).field = true;
        if (typeof UI !== 'undefined' && UI.toast && typeof document !== 'undefined') { if (typeof Note42 !== 'undefined') Note42.ensTalk(ENSEMBLES[k].name); else UI.toast(`✦ 共同支線「${ENSEMBLES[k].name}」：今晚的事，回去之後找他們聊聊`, 'good'); }
      }
    }
  },
  advance(k) {
    const e = ENSEMBLES[k], s = Ens.step(k); if (!s) return null;
    const st = Ens.st(k), nd = s.need;
    if (nd) { if (nd.item) for (const i in nd.item) G.stock[i] = Math.max(0, (G.stock[i] || 0) - nd.item[i]); if (nd.stone) G.stone = Math.max(0, G.stone - nd.stone); if (nd.money) G.money = Math.max(0, G.money - nd.money); }
    const got = [], rw = s.reward || {};
    if (rw.rep) { G.rep += rw.rep; got.push(`名聲 +${rw.rep}`); }
    if (rw.money) { G.money += rw.money; got.push(`${rw.money} 文`); }
    if (rw.items) for (const i in rw.items) { G.stock[i] = (G.stock[i] || 0) + rw.items[i]; got.push(`${INGREDIENTS[i] ? INGREDIENTS[i].name : i}×${rw.items[i]}`); }
    for (const id of e.cast) Aff.add(G.companions[id], 2);
    got.push('參與的夥伴好感 +2');
    st.n++; st.field = false; st.day = G.day;
    const fin = Ens.done(k);
    if (fin) {
      G.stats.ensembles = (G.stats.ensembles || 0) + 1;
      if (k === 'm2') { const F = G.dungeon.flags; F.sxTX = (F.sxTX || 0) + 1; F.sxTM = (F.sxTM || 0) + 1; }
    }
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✦', fin ? `共同支線「${e.name}」完成了` : `共同支線「${e.name}」有了進展`);
    return { lines: s.lines.map(l => [...l]), got, fin, need: nd && typeof MateQuest !== 'undefined' ? MateQuest.needText(s) : '' };
  },
  play(k, after) {
    const e = ENSEMBLES[k], r = Ens.advance(k); if (!r) return after && after();
    const tail = []; if (r.need) tail.push(`交出了 ${r.need}`); if (r.got.length) tail.push(r.got.join('、'));
    UI.dialog(r.lines.concat([['narr', `（${tail.join('；')}）`]]), () => {
      UI.renderTop();
      if (!r.fin) { if (typeof Note42 !== 'undefined') Note42.ens(e.name, Ens.n(k), e.steps.length); else UI.toast(`✦ 共同支線「${e.name}」 ${Ens.n(k)}/${e.steps.length}`, 'good'); return after && after(); }
      const fin = () => after && after();
      const names = e.cast.map(id => State.name(id)).join('、');
      if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'quest', title: '共同支線完成', name: e.name, sub: names, desc: `${names}之間有了默契：有兩位以上同隊時戰鬥能力 +6%，當天全員都上工時經營能力 +3%。${e.main ? '<br>這件事也改變了主線的走向。' : ''}`, icon: '✦' }, fin);
      else { if (typeof Note42 !== 'undefined') Note42.ensDone(e.name); else UI.toast(`✦ 共同支線「${e.name}」完成！`, 'good'); fin(); }
    });
  },
  // 默契：這個人身上生效的倍率
  fightK(id) {
    if (!G || !G.ens) return 1;
    const r = typeof Explore !== 'undefined' && Explore.run, party = (r && r.party) || (typeof Arena !== 'undefined' && Arena.party) || null; if (!party) return 1;
    let k = 1; for (const e in ENSEMBLES) if (Ens.done(e) && ENSEMBLES[e].cast.includes(id) && ENSEMBLES[e].cast.filter(x => party.includes(x)).length >= 2) k += 0.06;
    return k;
  },
  workK(id) {
    if (!G || !G.ens) return 1;
    let k = 1; for (const e in ENSEMBLES) if (Ens.done(e) && ENSEMBLES[e].cast.includes(id) && ENSEMBLES[e].cast.every(x => G.companions[x] && G.companions[x].job && G.companions[x].job !== 'rest')) k += 0.03;
    return k;
  },
  nm(id) { return G.companions[id] ? State.name(id) : '？？'; },
  storyHTML() {
    const keys = Object.keys(ENSEMBLES).filter(k => ENSEMBLES[k].cast.some(id => G.companions[id]));
    if (!keys.length) return '';
    const tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
    const cards = keys.map(k => {
      const e = ENSEMBLES[k], n = Ens.n(k), tot = e.steps.length, fin = n >= tot, all = Ens.all(k);
      const pts = e.cast.map(id => G.companions[id] ? `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">` : '<span class="pt qcast ens-q">？</span>').join('');
      const who = e.cast.map(Ens.nm).join('、');
      if (!all) return `<div class="quest side mq locked"><div class="q-head"><div class="ens-cast">${pts}</div><div class="q-title"><b>？？？</b><span class="q-st">人還沒到齊</span><small>${U.esc(who)}</small></div></div><div class="sub">${tx(e.teaser)}</div></div>`;
      const steps = e.steps.map((s, i) => {
        if (i < n) return `<li class="ok"><i>✓</i>${tx(s.hint)}</li>`;
        if (i === n) { const nd = typeof MateQuest !== 'undefined' ? MateQuest.needText(s) : ''; return `<li><i>○</i>${tx(s.hint)}${s.aff ? `<small>每個人的好感都要 ${s.aff}</small>` : ''}${nd ? `<small>要準備：${nd}</small>` : ''}${s.field ? `<small>${U.esc(s.field.text)}${Ens.st(k).field ? '（已完成）' : ''}</small>` : ''}${Ens.ready(k) ? '<small class="mq-go">✦ 今晚找其中一位聊聊</small>' : ''}</li>`; }
        return '<li class="dim"><i>・</i>？？？</li>';
      }).join('');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head"><div class="ens-cast">${pts}</div><div class="q-title"><b>${U.esc(e.name)}</b>${e.main ? '<span class="ens-main">主線旁支</span>' : ''}<span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : `${n}/${tot}`}</span><small>${U.esc(who)}</small></div></div><div class="sub">${tx(e.desc)}</div><ul class="q-steps">${steps}</ul>${fin ? '<div class="sub ens-bonus">默契：兩位以上同隊戰鬥能力 +6%，全員上工經營能力 +3%</div>' : ''}</div>`;
    }).join('');
    return `<h3>共同支線 <small>${keys.filter(Ens.done).length}/${keys.length}・要參與的夥伴都在客棧；夜裡找其中一位閒聊</small></h3>${cards}`;
  },
};

// ---------- 掛上去 ----------
(function () {
  // 專屬道具、默契的能力加成
  const e9 = Martial.eff999;
  Martial.eff999 = function (id) {
    const o = e9.apply(this, arguments);
    if (Sig.has(id)) { const d = SIGNATURE[id]; for (const k in o) if (d[k]) o[k] += d[k]; }
    const fk = Ens.fightK(id); if (fk > 1) for (const k in o) o[k] *= fk;
    return o;
  };
  const ea = State.effAttr;
  State.effAttr = function (id, job) {
    const a = ea.apply(this, arguments);
    if (Sig.has(id)) { const d = SIGNATURE[id]; for (const k of SIG_BIZ) if (d[k] && a[k] != null) a[k] += d[k]; }
    const wk = Ens.workK(id); if (wk > 1) for (const k in a) a[k] *= wk;
    return a;
  };
  if (typeof Qi !== 'undefined') { const qm = Qi.max; Qi.max = function (id) { const v = qm.apply(this, arguments); return v && Sig.has(id) && SIGNATURE[id].qi ? v + SIGNATURE[id].qi : v; }; }
  // 完成專屬支線 → 給專屬道具
  const adv0 = MateQuest.advance;
  MateQuest.advance = function (id) {
    const r = adv0.apply(this, arguments);
    if (r && r.finished) { const nm = Sig.give(id); if (nm) r.got.push(`專屬道具「${nm}」`); }
    return r;
  };
  // 需求文字：加上「打倒誰／境界」之類的條件（寫在 hint 裡，這裡不用動）
  // 夜探打贏：共同支線的實地步驟
  const win0 = Explore.win;
  Explore.win = function () { try { Ens.onWin(); } catch (e) { } return win0.apply(this, arguments); };
  // 主線：守脈三人完成 → 多算一枚鬆開的釘子
  if (typeof Saga !== 'undefined' && Saga.nails) { const n0 = Saga.nails; Saga.nails = function () { return Math.min(3, n0.apply(this, arguments) + (G && G.ens && Ens.done('m1') ? 1 : 0)); }; }
  // 周目繼承：專屬道具帶到下一輪
  if (typeof Cycle !== 'undefined') {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry) { r.carry.sig = Object.keys(SIGNATURE).filter(id => Sig.has(id)); try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { } }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g, rec) {
      const out = ap0.apply(this, arguments);
      if (g) { g.sig = {}; for (const id of ((rec && rec.carry && rec.carry.sig) || [])) g.sig[id] = true; }
      return out;
    };
  }
})();

if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  // 夜晚閒聊：沒有個人的特別事件時，輪到共同支線
  const nc0 = UI.nightChat;
  UI.nightChat = function (id) {
    if (State.apOK() && G.companions[id] && !MateQuest.mark(id)) {
      const k = Ens.readyFor(id);
      if (k) {
        UI.spendAP();
        const first = !G.chattedToday[id]; G.chattedToday[id] = true; UI.addAff(id, first ? 3 : 1); UI.renderTop();
        return Ens.play(k, () => UI.renderNight());
      }
    }
    return nc0.apply(this, arguments);
  };
  // ✦ 標示
  const dc0 = MateQuest.decorate;
  MateQuest.decorate = function () {
    dc0.apply(this, arguments);
    if (typeof document === 'undefined' || !G) return;
    document.querySelectorAll('[data-act="chat"][data-id]').forEach(el => {
      if (el.querySelector('.mq-star')) return;
      const k = Ens.readyFor(el.dataset.id); if (!k) return;
      el.classList.add('mq-on'); el.insertAdjacentHTML('beforeend', '<i class="mq-star ens">✦</i>'); el.title = `共同支線「${ENSEMBLES[k].name}」`;
    });
  };
  // 劇情頁
  const ts0 = UI.tabStory;
  UI.tabStory = function () {
    const h = ts0.apply(this, arguments), add = Ens.storyHTML();
    if (!add || typeof h !== 'string') return h;
    const at = h.indexOf('<h3>感情線');
    return at >= 0 ? h.slice(0, at) + add + h.slice(at) : h + add;
  };
  // 夥伴卡：專屬道具
  if (typeof MateQuest !== 'undefined' && MateQuest.btnHTML) { const b0 = MateQuest.btnHTML; MateQuest.btnHTML = function (id) { return Sig.rowHTML(id) + b0.apply(this, arguments); }; }
});
