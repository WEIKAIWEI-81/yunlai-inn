// ============================================================
//  v105：異種身上掉的功能裝備（兵器 7、防具 8、飾品 16，2026-12-14）
//  ・每一件除了能力，還有一個會改變打法的效果（fx105），說明文字放在 note105
//    例如普通攻擊吸血、不會中毒、被魅惑馬上清醒、開戰張開護甲、倒下自己站起來、打散頭目蓄力
//  ・掉落：隨機遇到的異種（寶箱跳出來的、帶鑰匙的也算），每一種異種固定掉一件，打贏 GEAR105.DROP（20%）
//    v111：帶傳說裝備的五種異種，傳說那件改成 GEAR105.DROP_LEG（5%），另外多帶一件稀世裝備（second: true，GEAR105.DROP 20%），
//    兩件各擲各的，可以一次拿到兩件（GEAR105.FROM2）
//    v111：兵器偏武力，龍鬚棍改成龍鬚拂塵、冥火戟改成冥火鈴（靈力）；新的效果 spell（招式的傷害提高，在 dmgK 算）
//    劇情裡的精英戰（有 after 的）、赤鱗蜥王和百屍陣不掉；比武、頭目戰重播也不掉
//    沒有分到裝備的異種：萬刃竹王、星袍骨王、狼煙火魁（31 件分給 34 種異種，前期的掉低階、後期的掉高階）
//  ・這些裝備只從異種身上掉：不進鐵匠鋪、飾品攤、防具鋪、每日進貨、夜行貨郎、古玩童，頭目的掉落表也不抽（e105＋unique）
//  ・效果只在祕境的戰鬥裡算，比武不算（能力照加）。珍品以上一樣帶到下一輪
//  ・圖鑑：異種的掉落清單多一行這件裝備；圖示借舊的兵器、飾品圖換顏色（Icon51）
//  ・接法（都在這支檔案載入時包，排在 v66replay 的種子亂數外層之內）：
//    Explore.memberDo／hitEnemy／hitAdd：出手的加成和打中後的效果
//    Explore.enemyHit／addAttack／enemyMain／dodged／mitigate、HP42.pick／hurt／healOne：挨打這一邊
//    Explore.round／roundEnd／memberAct：開戰、回合開始和結束、解除異狀
//    Explore.qiCost、Gear.order：耗氣、開戰先手
//    Armory.drop、Elite86.dropList、Bestiary.kill／dropIcon：掉落和圖鑑
//  （載入順序：放在最後面，要在 v25stats、v31armor、v42hp、v42skill、v56elem、v65bal、v68skill、v86elite 之後）
// ============================================================
const GEAR105 = {
  DROP: 0.2,   // 打贏帶這件裝備的異種時，掉下來的機會
  DROP_LEG: 0.05,   // v111：傳說裝備的機會（稀世那件照 DROP，各擲各的）
  SLOT: { w: '兵器', a: '防具', t: '飾品' },
  // ---------- 兵器（數值是 999 刻度） ----------
  W: {
    shuya:    { name: '鼠牙匕',   kind: '刀', tier: 1, wu: 50, spd: 20,          el: 'tu',  from: 'rat',
      fx105: { pierce: true },
      note105: '普通攻擊無視防禦', lore: '金齒鼠王的門牙磨成的短刀，礦石都切得開。' },
    chijian:  { name: '劍痴遺劍', kind: '劍', tier: 2, wu: 85, agi: 15,          el: 'mo',  from: 'swordghost',
      fx105: { streak: { step: 0.1, max: 5 } },
      note105: '連著普通攻擊，一下比一下重（最多 +50%）', lore: '劍痴亡魂練了三百年的劍，越揮越順手。' },
    zhunu:    { name: '機蛛絲弩', kind: '弓', tier: 3, wu: 120, agi: 40,         el: 'jin', from: 'gearspider',
      fx105: { stun: { p: 0.25, boss: 0.3, txt: '被鋼絲纏住了' } },
      note105: '普通攻擊有機會把對手纏住一回合（頭目很難纏住）', lore: '機蛛母肚子裡的機關改成的弩，射出去的箭拖著一條鋼絲。' },
    longxu:   { name: '龍鬚拂塵', kind: '扇', tier: 3, ling: 140, def: 30, hp: 5, el: 'shui', from: 'xiacarp',   // v111：龍鬚棍 → 靈力
      fx105: { exec: { hp: 0.3, mul: 1.4 } },
      note105: '對生命不到三成的對手，傷害 ×1.4', lore: '龍門金鯉頭上的兩根龍鬚紮成的拂塵，一甩就帶起水氣。' },
    rongmai:  { name: '熔脈重錘', kind: '錘', tier: 4, wu: 190, def: 40, agi: -20, hp: 8, el: 'huo', from: 'oreghoul',
      fx105: { shatter: { p: 0.3, boss: 0.15 } },
      note105: '普通攻擊有機會打碎對手的防禦', lore: '礦脈屍王頭盔上的礦石熔成的錘，錘頭還是燙的。' },
    minghuo:  { name: '冥火鈴',   kind: '鈴', tier: 4, ling: 190, spd: 30,       el: 'mo',  from: 'firesteed',   // v111：冥火戟 → 靈力
      fx105: { spell: 0.15, hitQi: 0.04 },
      note105: '招式的傷害 +15%；挨打時回一點真氣', lore: '幽冥角駒的黑角掏空做成的鈴，一搖就冒出綠色的火。' },
    jiuxiaoji:{ name: '九霄雷戟', kind: '戟', tier: 5, wu: 250, spd: 60, hp: 8,  el: 'jin', from: 'thunderroc',
      fx105: { splash: { mul: 0.6, all: true, sure: true, txt: '引下的天雷也打中了' }, stun: { p: 0.12, boss: 0.3, txt: '被天雷麻得動不了' } },
      note105: '普通攻擊引下天雷，其他敵人也會被打到（六成傷害），偶爾會把對手麻得動不了（頭目很難）', lore: '九天雷鵬的翎骨打成的戟，一揮就引下天雷。' },
    // v111：帶傳說裝備的異種多帶一件稀世（second）
    leiling:  { name: '雷翎符',   kind: '符', tier: 4, ling: 230, per: 40,       el: 'jin', from: 'thunderroc', second: true,
      fx105: { spell: 0.2 },
      note105: '招式的傷害 +20%', lore: '九天雷鵬掉下來的小翎毛，夾在符紙裡，畫出來的符都帶著雷聲。' },
    shanhu:   { name: '赤珊瑚鈴', kind: '鈴', tier: 4, ling: 210, def: 40, hp: 6, el: 'shui', from: 'bloodcoral', second: true,
      fx105: { drain: 0.06 },
      note105: '自己打出的傷害，有一點會替傷得最重的隊友回復生命', lore: '血珊瑚旁邊長出來的小枝，掏空了當鈴，搖起來像潮水。' },
  },
  // ---------- 防具 ----------
  A: {
    xuangu:   { name: '玄骨甲',   tier: 1, def: 45, guard: 0.03, hp: 4,  el: 'mo',  from: 'boneknight',
      fx105: { immune: ['poison'] },
      note105: '不會中毒', lore: '玄骨劍將的肋骨串成的甲，陰氣太重，毒氣反而近不了身。' },
    huwei:    { name: '狐衛銀甲', tier: 2, def: 100, guard: 0.05, hp: 8, el: 'mo',  from: 'foxguard',
      fx105: { taunt: { w: 2.5, cut: 0.15 } },
      note105: '容易被妖物盯上；自己受到的傷害 -15%', lore: '白狐衛長守壇時穿的銀甲，穿上它往前一站，妖物的眼睛就只盯著穿甲的人。' },
    tieyu:    { name: '鐵羽衣',   tier: 2, def: 85, guard: 0.05, hp: 5,  el: 'jin', from: 'swordcrow',
      fx105: { thorns: 0.2 },
      note105: '被打中時，兩成的傷害會割回出手的妖物身上', lore: '寒鐵鴉王的羽毛縫成的外衣，每一片都像刀片。' },
    xuantie:  { name: '玄鐵披甲', tier: 3, def: 150, guard: 0.07, hp: 10, el: 'jin', from: 'puppet',
      fx105: { shield: 0.2 },
      note105: '開戰時張開護甲，先替自己擋下生命兩成的傷害', lore: '玄鐵傀儡身上拆下來的玄鐵片，裡面的機關還會自己動。' },
    pantao:   { name: '蟠桃木甲', tier: 3, def: 110, ling: 40, guard: 0.06, hp: 8, el: 'mu', from: 'peachspirit',
      fx105: { immune: ['weak'], healUp: 0.3 },
      note105: '不會虛弱，受到的回復 +30%', lore: '蟠桃樹王的樹皮做的甲，穿久了身上有桃子的香味。' },
    bingjia:  { name: '萬年冰甲', tier: 4, def: 260, spd: -30, guard: 0.09, hp: 16, el: 'shui', from: 'icegolem',
      fx105: { heavyCut: 0.35 },
      note105: '受到蓄力後的重擊時，傷害 -35%', lore: '萬年冰像身上敲下來的冰，怎麼烤都不會化。' },
    qianjing: { name: '千鏡衣',   tier: 4, def: 190, agi: 50, guard: 0.08, hp: 9, el: 'wu', from: 'mirrorimp',
      fx105: { aoeCut: 0.3, dodgeCtr: 0.8 },
      note105: '受到群體招式時傷害 -30%；閃開攻擊時，鏡影會反擊', lore: '千鏡妖身上的碎鏡縫成的衣服，照出來的人每一個都不太一樣。' },
    qianlou:  { name: '千漏龜甲', tier: 5, def: 340, guard: 0.11, hp: 15, el: 'tu', from: 'clockturtle',
      fx105: { revive: 0.3 },
      note105: '倒下後，下一回合開始時自己站起來，回復三成生命（每場一次）', lore: '千漏玄龜背上的龜甲，甲上漏壺裡的時間會倒流一次。' },
    kelou:    { name: '刻漏道袍', tier: 4, def: 170, ling: 70, guard: 0.08, hp: 9, el: 'tu', from: 'clockturtle', second: true,   // v111
      fx105: { immune: ['seal'], healUp: 0.2 },
      note105: '不會被封氣，受到的回復 +20%', lore: '用千漏玄龜脫下的舊殼磨成粉，織進布裡做的道袍，穿著心跳都慢下來。' },
  },
  // ---------- 飾品 ----------
  T: {
    xiewei:   { name: '蠍尾晶墜', tier: 1, per: 20,                from: 'scorpion',
      fx105: { psn: { p: 0.3, k: 0.2 } },
      note105: '普通攻擊有機會讓對手中毒', lore: '晶毒蠍后的尾刺，晶毒還沒退乾淨。' },
    sanmu:    { name: '三目石',   tier: 1, per: 25,                from: 'wilddog',
      fx105: { sure: true },
      note105: '攻擊不會被閃開', lore: '三目犬王額頭上那隻眼睛化成的石頭，看什麼都清清楚楚。' },
    baimei:   { name: '白眉狐毫', tier: 2, wu: 30,                 from: 'wildfox',
      fx105: { steal: 0.15 },
      note105: '普通攻擊打出的傷害，一成五回到自己身上', lore: '白眉靈狐眉心那撮白毛，沾到血就會發亮。' },
    chihu:    { name: '赤狐香囊', tier: 2, ling: 30, agi: 20,      from: 'redfox',
      fx105: { immune: ['charm'] },
      note105: '被魅惑時馬上清醒過來', lore: '赤狐夫人隨身的香囊，聞了頭腦特別清楚。' },
    daoyao:   { name: '搗藥玉杵', tier: 2, def: 30, hp: 4,         from: 'jaderabbit',
      fx105: { regen: 0.04 },
      note105: '每回合結束時，回復自己生命的 4%', lore: '月宮兔將搗藥用的小玉杵，掛在身上會慢慢滲出藥香。' },
    xingsha:  { name: '星砂囊',   tier: 3, per: 50,                from: 'starmoth',
      fx105: { weak: { p: 0.35 } },
      note105: '普通攻擊有機會讓對手弱化', lore: '星砂蛾后翅膀上的星砂，撒出去會迷人眼睛。' },
    helin:    { name: '仙鶴翎',   tier: 3, agi: 50,                from: 'xiacrane',
      fx105: { lastStand: true },
      note105: '受到會倒下的一擊時，留下一口氣（每場一次）', lore: '千歲仙鶴的一根長翎，據說能替人擋一次劫。' },
    huozong:  { name: '火鬃鈴',   tier: 3, spd: 60,                from: 'warhorse',
      fx105: { opener: 1.5 },
      note105: '開戰第一回合搶先出手，這一回合傷害 ×1.5', lore: '火鬃戰駒脖子上的銅鈴，一響就要衝鋒。' },
    canshuai: { name: '殘帥令',   tier: 3, wu: 40, per: 20,        from: 'banneret',
      fx105: { mark: 0.15 },
      note105: '普通攻擊打中的對手會露出破綻，全隊打牠的傷害 +15%，到自己下一次出手為止', lore: '帥旗亡魂懷裡的令牌，上面的字還看得清。' },
    jiaolei:  { name: '鮫淚黑珠', tier: 4, ling: 70, qi: 30,       from: 'jiaoghost',
      fx105: { immune: ['seal'], hitQi: 0.05 },
      note105: '不會被封氣，挨打時回一點真氣', lore: '黑珠鮫后哭出來的黑珍珠，握著它，心裡就靜下來。' },
    mingdeng: { name: '冥燈墜',   tier: 4, per: 70,                from: 'lanternfish',
      fx105: { charge: { mul: 1.3, p: 0.35 } },
      note105: '對正在蓄力的對手傷害 +30%，普通攻擊有機會打散牠蓄起的力量', lore: '冥燈魚王頭上那盞燈，照得出對手藏起來的力氣。' },
    zhinian:  { name: '執念心結', tier: 4, wu: 50, ling: 50,       from: 'regretwisp',
      fx105: { desperate: { hp: 0.3, mul: 1.5 } },
      note105: '生命不到三成時，傷害 ×1.5', lore: '執念打成的結，越是撐不下去，越是放不開。' },
    tiexin:   { name: '鐵心齒輪', tier: 4, qi: 40, spd: 40,        from: 'gearvine',
      fx105: { qiCut: 0.3 },
      note105: '招式耗的真氣 -30%', lore: '鐵心藤王藤心裡的那顆齒輪，轉起來讓人氣息順暢。' },
    shiying:  { name: '噬影牙',   tier: 5, wu: 90, per: 80,        from: 'shadowhound',
      fx105: { double: { p: 0.3, mul: 0.8, crit: true, txt: '又追咬了一口' } },
      note105: '普通攻擊有機會再追咬一下（八成傷害），會心時一定追咬', lore: '影噬犬王的犬牙，咬住了就不鬆口。' },
    xueshan:  { name: '血珊瑚枝', tier: 5, ling: 80, def: 40, hp: 6, from: 'bloodcoral',
      fx105: { drain: 0.1 },
      note105: '自己打出的傷害，一成會替傷得最重的隊友回復生命', lore: '千年血珊瑚的一截枝條，吸進去的血會流給身邊的人。' },
    danxia:   { name: '丹霞火珠', tier: 5, def: 50, agi: 50, qiRegen: 6, from: 'hazenewt',
      fx105: { immune: ['poison', 'weak', 'seal', 'charm'] },
      note105: '不會中毒、虛弱、封氣，被魅惑時馬上清醒過來', lore: '丹霞火蠑王斷尾重生時留下的火珠，什麼邪氣都燒得掉。' },
    // v111：帶傳說裝備的異種多帶一件稀世（second）
    youying:  { name: '幽影香',   tier: 4, ling: 70, agi: 40,          from: 'shadowhound', second: true,
      fx105: { opener: 1.3 },
      note105: '開戰第一回合搶先出手，這一回合傷害 ×1.3', lore: '影噬犬王窩裡撿到的一截黑香，點起來的煙會貼著地面走。' },
    huorong:  { name: '火蠑護符', tier: 4, ling: 60, qi: 40,           from: 'hazenewt', second: true,
      fx105: { immune: ['poison', 'weak'], qiCut: 0.15 },
      note105: '不會中毒、虛弱；招式耗的真氣 -15%', lore: '丹霞火蠑褪下的皮剪成的護符，摸起來還是溫的。' },
  },
  // 圖示：借舊圖示換顏色 [舊的 id, 換的顏色]
  ICON: {
    w: {
      shuya: ['pudao', { a: '#f0d070' }], chijian: ['hanguang', { a: '#b0a0d0', b: '#5a4a8a' }], zhunu: ['ironbow', { a: '#8a96a8' }],
      longxu: ['jadefan', { a: '#e0a830' }], rongmai: ['xuanhammer', { a: '#c8501e' }], minghuo: ['bronzebell', { a: '#3ac070' }], jiuxiaoji: ['guanhong', { a: '#ffe060' }],
      leiling: ['jiuxiao', { a: '#ffe060' }], shanhu: ['bronzebell', { a: '#e05050' }],
    },
    t: {
      xiewei: ['eagleeye', { a: '#9a50d0' }], sanmu: ['icesoul', { a: '#5ab08a' }], baimei: ['swallow', { a: '#e8e8f0' }], chihu: ['redcord', { a: '#f08040' }],
      daoyao: ['jadepei', { a: '#d8ecf8' }], xingsha: ['inkbead', { a: '#8a70d0' }], helin: ['phoenix', { a: '#f0f0f0' }], huozong: ['windbell', { a: '#e86a2a' }],
      canshuai: ['vanguard', { a: '#7a3a8a' }], jiaolei: ['icesoul', { a: '#2a3040' }], mingdeng: ['icesoul', { a: '#f0e060' }], zhinian: ['redcord', { a: '#b02a6a' }],
      tiexin: ['warlord', { a: '#a08a50' }], shiying: ['wolffang', { w: '#6a5a7a' }], xueshan: ['jadepei', { a: '#d02a3a' }], danxia: ['icesoul', { a: '#ff7a30' }],
      youying: ['inkbead', { a: '#3a3040' }], huorong: ['redcord', { a: '#ff6a30' }],
    },
  },
  FROM: {},   // 異種 id → { k, id, d }（下面填）
  FROM2: {},  // v111：帶傳說裝備的異種多帶的那件稀世（second: true）
};

const Gear105 = {
  q: [], thq: [], ctq: [], att: null, forced: null, act: null,
  // ---------- 查表 ----------
  on(r) {
    r = r || (typeof Explore !== 'undefined' ? Explore.run : null);
    const b = r && r.battle;
    return !!(b && !r.arena && !(b.d && b.d.arena));
  },
  def(k, id) { return k === 'w' ? WEAPONS[id] : k === 't' ? TRINKETS[id] : (typeof ARMORS !== 'undefined' ? ARMORS[id] : null); },
  // 這個人身上三件裝備的效果合起來；src 記每一種效果是哪一件給的（寫紀錄用）
  fx(id) {
    const c = typeof G !== 'undefined' && G && G.companions && G.companions[id];
    if (!c) return null;
    const L = [c.weapon && WEAPONS[c.weapon], c.arm && typeof ARMORS !== 'undefined' && ARMORS[c.arm], c.acc && TRINKETS[c.acc]];
    let o = null;
    for (const d of L) {
      if (!d || !d.fx105) continue;
      o = o || { src: {} };
      for (const k in d.fx105) {
        if (k === 'immune') o.immune = [...new Set([...(o.immune || []), ...d.fx105.immune])];
        else o[k] = d.fx105[k];
        o.src[k] = d.name;
      }
    }
    return o;
  },
  anyone(r, k) { return !!(r && r.party && r.party.some(id => { const f = Gear105.fx(id); return f && f[k]; })); },
  ratio(r, id) { return r && r.hp && r.hpMax && r.hpMax[id] > 0 ? Math.max(0, r.hp[id]) / r.hpMax[id] : 1; },
  alive(x) { return !!(x && x.hp > 0 && !x.fled); },
  down(r, id) { return !!(r && r.down && r.down[id]); },
  say(t, c) { Gear105.q.push([t, c || 'good']); },
  // 每場只寫第一次（之後只飄數字）；回傳這次有沒有寫
  once(b, k, t, c) { if (!b) return false; b.lg105 = b.lg105 || {}; if (b.lg105[k]) return false; b.lg105[k] = true; Gear105.say(t, c); return true; },
  flush() {
    if (!Gear105.q.length || typeof Explore === 'undefined') return;
    const L = Gear105.q; Gear105.q = [];
    for (const [t, c] of L) Explore.log(t, c);
  },
  callout(id, t) { try { if (Explore.callout) Explore.callout(id, t, 'passive'); } catch (e) { } },
  floatAdd(a, text, color) {   // 小兵頭上的字（不用亂數，無頭和瀏覽器取亂數的次數才一樣）
    if (Explore.headless || !a) return;
    try { Explore.floaters.push({ x: Explore.addX(a), y: 112, text, color, t: 0 }); } catch (e) { }
  },
  floatFoe(x, text, color) { const b = Explore.run && Explore.run.battle; if (x === b) Explore.floatEnemy(text, color); else Gear105.floatAdd(x, text, color); },

  // ---------- 出手這一邊 ----------
  // 打出去之前的倍率（x：打的是誰；normal：這一下是不是普通攻擊本身）
  dmgK(r, b, x, id, f, normal) {
    let k = 1;
    if (normal && f.streak) k *= 1 + f.streak.step * Math.min(f.streak.max, (b.st105 && b.st105[id]) || 0);
    if (f.exec && x && x.hpMax > 0 && x.hp / x.hpMax < f.exec.hp) k *= f.exec.mul;
    if (f.charge && x === b && b.boss && b.charging) k *= f.charge.mul;
    if (f.opener && b.round === 1) k *= f.opener;
    if (f.desperate && Gear105.ratio(r, id) < f.desperate.hp) k *= f.desperate.mul;
    if (f.spell && Gear105.act && Gear105.act.id === id && Gear105.act.kind === 'skill') k *= 1 + f.spell;   // v111：招式的傷害
    return k;
  },
  markK(x) { return x && x.mk105 && x.mk105.v ? 1 + x.mk105.v : 1; },
  // 打中之後另外補一下（追咬、掃到旁邊、天雷）：不再算普通攻擊的效果
  strike(x, id, mul, extra) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !Gear105.alive(x)) return null;
    const o = Object.assign({ e105: true }, extra || {});
    const raw = Explore.atk(id) * mul;
    if (x === b) return Explore.hitEnemy(raw, false, id, o);
    const d = Explore.hitAdd(x, raw, false, id, o);
    if (x.hp <= 0) Explore.addDown(x);
    return d;
  },
  stun(r, b, x, id, S) {
    if (!Gear105.alive(x) || x.stun) return;
    const R = typeof Res65 !== 'undefined' ? Res65 : null;
    if (x !== b) {
      if (Math.random() < S.p && (!R || R.stunOk(x))) { x.stun = true; Explore.log(`${x.name}${S.txt}！`, 'good'); Explore.emit('stun', { add: true }); }
      return;
    }
    if (b.boss) {
      if (Explore.stunImmune(b)) return;
      const p = S.p * S.boss * ((typeof MSK42 !== 'undefined' && MSK42.STUN) || 1) * (R ? R.stunK(b) : 1);
      if (Math.random() < p) { b.stun = true; b.stunImm = Infinity; Explore.log(`${b.name}${S.txt}！`, 'good'); Explore.mon(b.id, 'stun'); Explore.emit('stun', {}); }
      return;
    }
    if (Math.random() < S.p && (!R || R.stunOk(b))) { b.stun = true; Explore.log(`${b.name}${S.txt}！`, 'good'); Explore.emit('stun', {}); }
  },
  // 一位隊員出完手：普通攻擊打中後的效果、吸血、血珊瑚
  post(r, b, id, f, plan, A, info) {
    if (f.streak) { b.st105 = b.st105 || {}; b.st105[id] = plan.kind === 'attack' ? Math.min(f.streak.max, (b.st105[id] || 0) + 1) : 0; }
    if (r.over || r.battle !== b) return;
    const nm = State.name(id), R = typeof Res65 !== 'undefined' ? Res65 : null;
    A.done = true;
    if (plan.kind === 'attack' && A.hits.length && b.hp > 0) {
      const x = (A.hits.find(h => h.normal) || A.hits[0]).x;
      if (f.psn && R && Gear105.alive(x) && Math.random() < f.psn.p) R.afterSkill({ type: 'atk', psn65: { k: f.psn.k } }, [x], id);
      if (f.weak && R && Gear105.alive(x) && Math.random() < f.weak.p) R.afterSkill({ type: 'atk', wk65: true }, [x], id);
      if (f.stun) Gear105.stun(r, b, x, id, f.stun);
      if (f.shatter && x === b && Gear105.alive(b) && !b.broken && Math.random() < (b.boss ? f.shatter.boss : f.shatter.p)) {
        b.broken = true; b.brokenAt = b.round;
        Explore.emit('break', {});
        const brk = b.d && b.d.mechInfo && b.d.mechInfo.brk ? b.d.mechInfo.brk : b.mech === 'armor' ? '，熔岩甲殼被敲碎了' : b.mech === 'plate' ? '，銅甲被拆了下來' : `，${b.name}的防禦被打碎了`;
        Explore.log(`${nm}的${f.src.shatter}一錘下去${brk}！`, 'good');
      }
      if (f.charge && f.charge.p && x === b && b.boss && b.charging && Gear105.alive(b) && Math.random() < f.charge.p) {
        b.charging = false;
        Explore.log(`${nm}一擊打散了${b.name}蓄起的力量！`, 'good');
        Gear105.callout(id, f.src.charge);
      }
      if (f.mark && Gear105.alive(x)) {
        const fresh = !x.mk105log;
        x.mk105 = { v: f.mark, by: id }; x.mk105log = true;
        if (fresh) Explore.log(`${x.name}被${nm}打出了破綻。`, 'good');
      }
      if (f.double && Gear105.alive(x) && ((f.double.crit && info.crit) || Math.random() < f.double.p)) {
        const d = Gear105.strike(x, id, f.double.mul);
        if (d != null) Explore.log(d < 0 ? `${nm}${f.double.txt}，被${x.name}閃開了。` : `${nm}${f.double.txt}，造成 ${d} 點傷害。`, d < 0 ? 'dim' : 'skill');
      }
      if (f.splash) {
        const foes = [b, ...Explore.liveAdds(b)].filter(y => y !== x && Gear105.alive(y) && !Explore.mirror(y));
        if (foes.length) {
          let tg = foes;
          if (!f.splash.all) tg = [foes.includes(b) ? b : foes.reduce((p, q) => (q.hp < p.hp ? q : p))];
          const parts = [];
          for (const y of tg) { const d = Gear105.strike(y, id, f.splash.mul, f.splash.sure ? { sure: true } : null); if (d != null) parts.push(d < 0 ? `${y.name}閃開了` : `${y.name} ${d}`); }
          if (parts.length) Explore.log(`${nm}${f.splash.txt}，${parts.join('、')}${parts.some(p => /\d$/.test(p)) ? ' 點傷害' : ''}。`, 'skill');
        }
      }
    }
    if (f.steal && plan.kind === 'attack' && A.hits.length && r.hp && typeof HP42 !== 'undefined' && !Gear105.down(r, id)) {
      const tot = A.hits.filter(h => h.normal).reduce((s, h) => s + h.dmg, 0);
      const n = tot > 0 ? HP42.healOne(r, id, Math.round(tot * f.steal)) : 0;
      if (n > 0) { Explore.float(id, '+' + n, '#60ff80'); Gear105.once(b, 'steal:' + id, `${nm}的${f.src.steal}亮了一下，從傷口吸回 ${n} 點生命。`); }
    }
    if (f.drain && r.hp && typeof HP42 !== 'undefined') {
      const tot = A.hits.reduce((s, h) => s + h.dmg, 0), t = HP42.mostHurt(r);
      const n = t && tot > 0 ? HP42.healOne(r, t, Math.round(tot * f.drain)) : 0;
      if (n > 0) { Explore.float(t, '+' + n, '#60ff80'); Gear105.once(b, 'drain:' + id, `${nm}的${f.src.drain}把打出去的力氣化成血氣，替${t === id ? '自己' : State.name(t)}回復 ${n} 點生命。`); }
    }
  },

  // ---------- 挨打這一邊 ----------
  // 這一下會打到誰（敵人出手時、扣血之前才問得到）
  victim(r, b) {
    const x = Gear105.att, sk = x && x.sk42;
    if (sk && sk.target) return sk.target;
    if (typeof MSK42 !== 'undefined' && MSK42.buf) return null;
    const cv = typeof SK68 !== 'undefined' && SK68.coverOn ? SK68.coverOn(r, b) : null;
    if (cv) return cv.by;
    if (!Gear105.forced) Gear105.forced = HP42.pick(r);
    return Gear105.forced;
  },
  cutK(r, b, t) {
    const f = Gear105.fx(t); if (!f) return 1;
    const x = Gear105.att;
    let k = 1;
    if (f.taunt) k *= 1 - f.taunt.cut;
    if (f.heavyCut && x === b && b.heavy42) k *= 1 - f.heavyCut;
    if (f.aoeCut && x && x.sk42 && x.sk42.aoe) k *= 1 - f.aoeCut;
    return k;
  },
  // 扣血那一刻：護甲、留一口氣、反彈、回氣。回傳真的要扣的量
  onHurt(r, id, n) {
    const b = r.battle, f = Gear105.fx(id);
    if (!f || !b) return n;
    const nm = State.name(id);
    if (f.shield && b.sh105 && b.sh105[id] > 0) {
      const a = Math.min(b.sh105[id], n);
      b.sh105[id] -= a; n -= a;
      if (a >= 1 && b.sh105[id] < 1) Gear105.say(`${nm}的${f.src.shield}擋下最後 ${Math.round(a)} 點傷害，護甲碎了。`, 'dim');
      else if (a >= 1) { Gear105.once(b, 'sh:' + id, `${nm}的${f.src.shield}擋下了 ${Math.round(a)} 點傷害。`, 'dim'); Explore.float(id, '擋' + Math.round(a), '#c0d0e0'); }
    }
    if (f.lastStand && n > 0 && n >= r.hp[id] - 0.0001 && r.hp[id] >= 1 && !(b.ls105 && b.ls105[id])) {
      (b.ls105 = b.ls105 || {})[id] = true;
      n = Math.max(0, r.hp[id] - 1);
      Gear105.say(`${nm}的${f.src.lastStand}擋了一下，${nm}咬牙撐住，留下一口氣！`);
      Gear105.callout(id, f.src.lastStand);
    }
    if (Gear105.att && n > 0) {
      if (f.thorns) Gear105.thq.push([Gear105.att, id, n, f]);
      if (f.hitQi && Explore.qiAdd) {
        const q = Explore.qiAdd(id, Math.max(2, Math.round(Explore.qiMax(id, r) * f.hitQi)), r);
        if (q > 0) Explore.float(id, '+' + q, '#80c0ff');
      }
    }
    return n;
  },
  // 敵人一次出手結束：反彈、閃開後的反擊、解除異狀
  afterFoe(r) {
    const b = r && r.battle;
    const th = Gear105.thq, ct = Gear105.ctq;
    Gear105.thq = []; Gear105.ctq = [];
    if (!b || r.over) return;
    for (const [x, id, n, f] of th) {
      if (!Gear105.alive(x)) continue;
      const d = Math.max(1, Math.round(n * f.thorns));
      x.hp = Math.max(0, x.hp - d);
      Gear105.floatFoe(x, d + '', '#d8d8ff');
      Gear105.once(b, 'th:' + id, `${State.name(id)}的${f.src.thorns}割傷了${x.name}，造成 ${d} 點傷害。`, 'skill');
      if (x !== b && x.hp <= 0) Explore.addDown(x);
    }
    for (const [x, id, f] of ct) {
      if (!Gear105.alive(x) || Gear105.down(r, id) || !(r.pool > 0)) continue;
      const raw = Explore.atk(id) * f.dodgeCtr;
      const d = x === b ? Explore.hitEnemy(raw, false, id, { counter: true }) : Explore.hitAdd(x, raw, false, id, {});
      if (d >= 0) Explore.log(`${State.name(id)}閃開之後，${f.src.dodgeCtr}裡的鏡影跟著反擊，對${x.name}造成 ${d} 點傷害。`, 'skill');
      if (x !== b && x.hp <= 0) Explore.addDown(x);
    }
    Gear105.purge(r);
  },
  // 身上帶著免疫的人：中了異狀、被魅惑，馬上解掉
  purge(r) {
    const b = r && r.battle;
    if (!b || !Gear105.on(r)) return;
    for (const id of r.party) {
      if (Gear105.down(r, id)) continue;
      const f = Gear105.fx(id);
      if (!f || !f.immune) continue;
      const nm = State.name(id), src = f.src.immune, m = b.mst && b.mst[id];
      if (m) {
        const gone = f.immune.filter(k => k !== 'charm' && m[k] > 0);
        if (gone.length) {
          for (const k of gone) delete m[k];
          if (!Object.keys(m).length) delete b.mst[id];
          const nmOf = (k) => (typeof BREW_STATUS !== 'undefined' && BREW_STATUS[k] ? BREW_STATUS[k].name : k);
          Gear105.say(`${nm}的${src}一亮，身上的${gone.map(nmOf).join('、')}馬上解掉了。`);
        }
      }
      if (f.immune.includes('charm') && b.charm && b.charm[id]) {
        delete b.charm[id];
        Gear105.say(`${nm}的${src}一亮，${nm}馬上清醒過來。`);
      }
    }
  },
  // 回合開始：開戰的護甲、倒下的人自己站起來
  roundStart(r, b) {
    if (!b._i105) {
      b._i105 = true;
      for (const id of r.party) {
        const f = Gear105.fx(id);
        if (!f || !f.shield || !r.hpMax || Gear105.down(r, id)) continue;
        (b.sh105 = b.sh105 || {})[id] = Math.round(r.hpMax[id] * f.shield);
        Gear105.say(`${State.name(id)}的${f.src.shield}喀喀作響，張開了一層護甲。`, 'dim');
        Gear105.callout(id, f.src.shield);
      }
    }
    if (typeof HP42 === 'undefined' || !r.hp) return;
    for (const id of r.party) {
      if (!Gear105.down(r, id)) continue;
      const f = Gear105.fx(id);
      if (!f || !f.revive || (b.rv105 && b.rv105[id]) || !HP42.alive(r).length) continue;
      (b.rv105 = b.rv105 || {})[id] = true;
      const v = HP42.revive(r, id, f.revive);
      if (v) { Gear105.say(`${State.name(id)}的${f.src.revive}裡，時間倒流了一下，${State.name(id)}又站了起來！（生命 ${v}）`); Gear105.callout(id, f.src.revive); }
    }
  },
  // 回合結束：慢慢回血
  roundEnd(r, b) {
    if (typeof HP42 === 'undefined' || !r.hp) return;
    for (const id of r.party) {
      if (Gear105.down(r, id)) continue;
      const f = Gear105.fx(id);
      if (!f || !f.regen) continue;
      const n = HP42.healOne(r, id, Math.max(1, Math.round(r.hpMax[id] * f.regen)));
      if (n > 0) { Explore.float(id, '+' + n, '#60ff80'); Gear105.once(b, 'rg:' + id, `${State.name(id)}的${f.src.regen}散出藥香，生命 +${n}。`); }
    }
  },

  // ---------- 掉落 ----------
  drop(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || r.arena || !b || b.boss || !b.el86 || b.after || (b.d && b.d.arena)) return null;
    if (typeof RP66 !== 'undefined' && RP66.real) return null;
    // v111：傳說那件 DROP_LEG、其他 DROP；帶傳說的異種另外那件稀世照 DROP，各擲各的
    const L = [GEAR105.FROM[b.id], GEAR105.FROM2[b.id]].filter(Boolean), out = [];
    for (const s of L) {
      if (!(Math.random() < Gear105.rate(s))) continue;
      Gear105.give(s.k, s.id);
      const g = r.gain = r.gain || {};
      if (s.k === 'w') (g.gear = g.gear || []).push(s.id);
      else if (s.k === 't') (g.trinkets = g.trinkets || []).push(s.id);
      else (g.armors = g.armors || []).push(s.id);
      (b._g105 = b._g105 || []).push(`g105:${s.k}:${s.id}`);
      out.push(`${GEAR105.SLOT[s.k]}「${s.d.name}」（${Tier.name(s.d.tier)}）`);
    }
    return out.length ? out.join('、') : null;
  },
  rate(s) { return s && s.d && s.d.tier >= 5 ? GEAR105.DROP_LEG : GEAR105.DROP; },
  give(k, id) {
    const d = Gear105.def(k, id); if (!d) return null;
    if (k === 'w') Armory.give(id);
    else if (k === 'a') Armor.give(id, true);
    else { Gear.list().push(id); if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('◈', `得到飾品「${d.name}」`); }
    const st = k === 'w' ? Armory.statText(d) : k === 'a' ? Armor.statText(d) : Gear.statText(d);
    if (typeof Gear !== 'undefined' && Gear.news) Gear.news.push({ kind: 'gear', icon: k === 'w' ? '⚔' : k === 'a' ? '🛡' : '◈', title: `得到${GEAR105.SLOT[k]}`, name: d.name, sub: `${Tier.name(d.tier)}・${GEAR105.SLOT[k]}${d.kind ? `・${d.kind}` : ''}`, desc: st + (d.lore ? `<br>${d.lore}` : '') });
    return d.name;
  },
};
if (typeof window !== 'undefined') window.Gear105 = Gear105;

// ---------- 放進兵器、防具、飾品的表 ----------
(function () {
  if (typeof WEAPONS === 'undefined' || typeof TRINKETS === 'undefined') return;
  const put = (T, k, src) => {
    if (!T) return;
    for (const id in src) {
      const d = Object.assign({}, src[id], { id, unique: true, e105: true });
      T[id] = d;
      (d.second ? GEAR105.FROM2 : GEAR105.FROM)[d.from] = { k, id, d };
      if (typeof EL56 !== 'undefined' && d.el) { if (k === 'w' && EL56.WEAPON) EL56.WEAPON[id] = d.el; if (k === 'a' && EL56.ARMOR) EL56.ARMOR[id] = d.el; }
    }
  };
  put(WEAPONS, 'w', GEAR105.W);
  put(typeof ARMORS !== 'undefined' ? ARMORS : null, 'a', GEAR105.A);
  put(TRINKETS, 't', GEAR105.T);

  // 圖示：借舊圖換顏色
  if (typeof Icon51 !== 'undefined' && Icon51.WEAP && Icon51.TRINK) {
    const cl = (T, base, pal) => { const s = T[base]; return s ? [s[0], Object.assign({}, s[1] || {}, pal)].concat(s.slice(2)) : null; };
    for (const id in GEAR105.ICON.w) { const [base, pal] = GEAR105.ICON.w[id]; const s = cl(Icon51.WEAP, base, pal); if (s) Icon51.WEAP[id] = s; }
    for (const id in GEAR105.ICON.t) { const [base, pal] = GEAR105.ICON.t[id]; const s = cl(Icon51.TRINK, base, pal); if (s) Icon51.TRINK[id] = s; }
  }

  // 只從異種身上掉：隨機抽兵器、飾品、防具的地方都跳過
  const skip = (T, id) => !!(id && T && T[id] && T[id].e105);
  const repick = (T, tier, ok) => { const L = Object.values(T).filter(d => d.tier === tier && !d.e105 && ok(d)); return L.length ? U.pick(L).id : null; };
  if (typeof Armory !== 'undefined' && Armory.pick) {
    const p0 = Armory.pick;
    Armory.pick = function (tier) { const id = p0.apply(this, arguments); return skip(WEAPONS, id) ? repick(WEAPONS, tier, d => !d.only && !d.arenaOnly) : id; };
  }
  if (typeof Gear !== 'undefined' && Gear.pick) {
    const p0 = Gear.pick;
    Gear.pick = function (tier) { const id = p0.apply(this, arguments); return skip(TRINKETS, id) ? repick(TRINKETS, tier, d => !d.only && !d.arenaOnly && !d.sig && !d.curioOnly) : id; };
  }
  if (typeof Armor !== 'undefined' && Armor.pick) {
    const p0 = Armor.pick;
    Armor.pick = function (tier) { const id = p0.apply(this, arguments); return skip(ARMORS, id) ? repick(ARMORS, tier, () => true) : id; };
  }
  if (typeof Loot52 !== 'undefined' && Loot52.pool) {
    const p0 = Loot52.pool;
    Loot52.pool = function () { const L = p0.apply(this, arguments); return Array.isArray(L) ? L.filter(d => !(d && d.e105)) : L; };
  }

  // 說明文字：能力後面接效果
  const note = (obj) => {
    if (!obj || !obj.statText) return;
    const s0 = obj.statText;
    obj.statText = function (d) { const s = s0.apply(this, arguments); return d && d.note105 ? [s, d.note105].filter(Boolean).join('・') : s; };
  };
  note(typeof Armory !== 'undefined' ? Armory : null);
  note(typeof Gear !== 'undefined' ? Gear : null);
  note(typeof Armor !== 'undefined' ? Armor : null);
})();

// ---------- 戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore, S = Gear105;
  const warn = (e) => { if (typeof console !== 'undefined') console.warn('v105gear', e); };

  // 出手：記下這個人這次打中了誰、打了多少，出完手再算效果
  const md0 = E.memberDo;
  E.memberDo = function (id, plan) {
    const r = E.run, b = r && r.battle;
    if (!S.on(r) || !plan) return md0.apply(this, arguments);
    const keep = S.act, A = S.act = { id, kind: plan.kind, hits: [] };
    let info;
    try { info = md0.apply(this, arguments); }
    finally { S.act = keep; }
    const f = S.fx(id);
    if (f && r.battle === b) {
      const aim = r.aim;
      S.act = A; r.aim = id;   // 補的那幾下被反震，算在出手的人身上
      try { S.post(r, b, id, f, plan, A, info || {}); } catch (e) { warn(e); }
      finally { S.act = keep; r.aim = aim; }
    }
    S.flush();
    return info;
  };
  const hit = (h0, isAdd) => function () {
    const args = Array.prototype.slice.call(arguments);
    const r = E.run, b = r && r.battle;
    const x = isAdd ? args[0] : b, id = isAdd ? args[3] : args[2];
    if (!S.on(r) || !id || !r.party.includes(id)) return h0.apply(this, args);
    const oi = isAdd ? 4 : 3;
    let o = args[oi] || {};
    const A = S.act && S.act.id === id ? S.act : null;
    const plain = !o.counter && !o.e105;
    const normal = !!(A && A.kind === 'attack' && plain && !A.done && !A.hits.length);
    const f = S.fx(id);
    let k = 1;
    try {
      if (f && plain) k *= S.dmgK(r, b, x, id, f, normal);
      if (!o.counter) k *= S.markK(x);
      if (f && normal && f.pierce) o = Object.assign({}, o, isAdd ? { broken: true } : { pierce: true });
      if (f && f.sure && !o.counter && !isAdd) o = Object.assign({}, o, { sure: true });
    } catch (e) { warn(e); }
    if (isAdd) args[1] = args[1] * k; else args[0] = args[0] * k;
    args[oi] = o;
    const d = h0.apply(this, args);
    if (A && typeof d === 'number' && d >= 0 && !o.counter) A.hits.push({ x, dmg: d, normal });
    return d;
  };
  E.hitEnemy = hit(E.hitEnemy, false);
  E.hitAdd = hit(E.hitAdd, true);

  // 敵人出手：記下是誰在打，扣血時才知道要反彈給誰
  const foe = (f0) => function () {
    const r = E.run, b = r && r.battle;
    if (!S.on(r)) return f0.apply(this, arguments);
    const x = f0 === aa0 ? arguments[0] : b;
    const keepA = S.att, keepF = S.forced;
    S.att = x; S.forced = null;
    let out;
    try { out = f0.apply(this, arguments); }
    finally { S.att = keepA; S.forced = keepF; }
    if (!keepA) { try { S.afterFoe(r); } catch (e) { warn(e); } S.flush(); }
    return out;
  };
  const eh0 = E.enemyHit, aa0 = E.addAttack;
  E.enemyHit = foe(eh0);
  E.addAttack = foe(aa0);
  const em0 = E.enemyMain;
  E.enemyMain = function () {
    const out = em0.apply(this, arguments);
    try { const r = E.run; if (S.on(r)) S.purge(r); } catch (e) { warn(e); }
    S.flush();
    return out;
  };
  // 閃開：鏡影反擊排在這一下後面
  const dg0 = E.dodged;
  if (dg0) E.dodged = function (id) {
    const out = dg0.apply(this, arguments);
    try { if (out && S.att && S.on()) { const f = S.fx(id); if (f && f.dodgeCtr) S.ctq.push([S.att, id, f]); } } catch (e) { warn(e); }
    return out;
  };
  // 減傷：打到身上有這類防具的人才算
  const mi0 = E.mitigate;
  E.mitigate = function (dmg, b) {
    const out = mi0.apply(this, arguments);
    try {
      const r = E.run;
      if (!S.att || !S.on(r) || !r.hp || typeof HP42 === 'undefined') return out;
      if (!S.anyone(r, 'taunt') && !S.anyone(r, 'heavyCut') && !S.anyone(r, 'aoeCut')) return out;
      const t = S.victim(r, b);
      return t ? out * S.cutK(r, b, t) : out;
    } catch (e) { warn(e); return out; }
  };
  if (typeof HP42 !== 'undefined') {
    // 挑誰挨打：先挑好的就用先挑好的；穿狐衛銀甲的人比較常被挑中
    const pk0 = HP42.pick;
    HP42.pick = function (r) {
      if (S.forced && r === E.run) {
        const t = S.forced; S.forced = null;
        if (r.party.includes(t) && !HP42.down(r, t)) return t;
      }
      try {
        if (S.on(r) && r.hp) {
          const a = HP42.alive(r);
          const w = a.map(id => { const f = S.fx(id); return [id, f && f.taunt ? f.taunt.w : 1]; });
          if (w.length && w.some(e => e[1] !== 1)) return U.weighted(w);
        }
      } catch (e) { warn(e); }
      return pk0.apply(this, arguments);
    };
    const hu0 = HP42.hurt;
    HP42.hurt = function (r, id, n) {
      try { if (n > 0 && S.on(r) && r.hp && !HP42.down(r, id)) n = S.onHurt(r, id, n); } catch (e) { warn(e); }
      return hu0.call(this, r, id, n);
    };
    const ho0 = HP42.healOne;
    HP42.healOne = function (r, id, n) {
      try { if (n > 0 && S.on(r)) { const f = S.fx(id); if (f && f.healUp) n = n * (1 + f.healUp); } } catch (e) { warn(e); }
      return ho0.call(this, r, id, n);
    };
  }
  // 回合開始、出手前、回合結束
  const ro0 = E.round;
  E.round = function () {
    const r = E.run, b = r && r.battle;
    if (S.on(r) && b && !r.over) { try { S.roundStart(r, b); } catch (e) { warn(e); } S.flush(); }
    return ro0.apply(this, arguments);
  };
  const ma0 = E.memberAct;
  E.memberAct = function (id) {
    const r = E.run, b = r && r.battle;
    if (S.on(r) && b) {
      try {
        for (const x of [b, ...(b.adds || [])]) if (x && x.mk105 && x.mk105.by === id) delete x.mk105;
        S.purge(r);
      } catch (e) { warn(e); }
      S.flush();
    }
    return ma0.apply(this, arguments);
  };
  const re0 = E.roundEnd;
  E.roundEnd = function () {
    const r = E.run, b = r && r.battle;
    if (S.on(r) && b && !r.over) { try { S.purge(r); S.roundEnd(r, b); } catch (e) { warn(e); } S.flush(); }
    return re0.apply(this, arguments);
  };
  // 耗氣
  const qc0 = E.qiCost;
  if (qc0) E.qiCost = function (s) {
    const v = qc0.apply(this, arguments);
    try {
      const r = E.run, b = r && r.battle;
      if (v > 0 && S.on(r) && b.actor) { const f = S.fx(b.actor); if (f && f.qiCut) return Math.max(1, Math.round(v * (1 - f.qiCut))); }
    } catch (e) { warn(e); }
    return v;
  };
  // 開戰第一回合搶先出手
  if (typeof Gear !== 'undefined' && Gear.order) {
    const go0 = Gear.order;
    Gear.order = function (id) {
      const v = go0.apply(this, arguments);
      try { const r = E.run, b = r && r.battle; if (b && b.round === 1 && S.on(r)) { const f = S.fx(id); if (f && f.opener) return 'first'; } } catch (e) { warn(e); }
      return v;
    };
  }
})();

// ---------- 掉落和圖鑑 ----------
(function () {
  if (typeof Armory !== 'undefined' && Armory.drop) {
    const d0 = Armory.drop;
    Armory.drop = function (b) {
      const out = d0.apply(this, arguments);
      let x = null;
      try { x = Gear105.drop(b); } catch (e) { if (typeof console !== 'undefined') console.warn('v105gear', e); }
      return [out, x].filter(Boolean).join('、') || null;
    };
  }
  if (typeof Bestiary !== 'undefined') {
    if (Bestiary.kill) {
      const k0 = Bestiary.kill;
      Bestiary.kill = function (b, dk) { if (b && b._g105 && Array.isArray(dk)) for (const x of [].concat(b._g105)) if (!dk.includes(x)) dk.push(x); return k0.apply(this, arguments); };
    }
    if (Bestiary.dropIcon) {
      const di0 = Bestiary.dropIcon;
      Bestiary.dropIcon = function (x) {
        const m = x && typeof x.k === 'string' && x.k.match(/^g105:([wat]):(.+)$/);
        if (m && typeof ItemIcon !== 'undefined' && ItemIcon.img) return { ic: ItemIcon.img(`${m[1]}:${m[2]}`, 16, 'in38'), name: x.name };
        return di0.apply(this, arguments);
      };
    }
  }
  if (typeof Elite86 !== 'undefined' && Elite86.dropList) {
    const dl0 = Elite86.dropList;
    Elite86.dropList = function (id) {
      const out = dl0.apply(this, arguments);
      try {
        for (const s of [GEAR105.FROM[id], GEAR105.FROM2[id]]) if (s && Array.isArray(out)) out.push({ k: `g105:${s.k}:${s.id}`, name: `${s.d.name}（${GEAR105.SLOT[s.k]}）`, rate: `${Math.round(Gear105.rate(s) * 100)}%` });
      } catch (e) { }
      return out;
    };
  }
})();
