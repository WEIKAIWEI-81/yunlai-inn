// 用途：三周目深層、雲海天闕與頭目
// v20：三周目以後才有的內容
//   ・十座祕境各多一層「深層」，各有一隻新頭目（每隻都有自己的頭目特性）
//   ・新祕境「雲海天闕」：仙人搬走後留下的空城，頭目「雷閣舊主」（仙人留下看家的雷獸；敵人 id 沿用 bellsoul）
//   ・三周目以前完全看不到：樓層與地圖在 Heaven.sync() 時才接上，收集冊、圖鑑也不算
//   （載入順序：… → endings → ascend → soul → heaven → rivals → ui → main）

// ---------------- 新妖物與新頭目 ----------------
const C3_BOSSES = ['emberwyrm', 'ferrylord', 'frostfox', 'tianshu', 'skyblade', 'meteorhound', 'wargeneral', 'luanbird', 'deepwhale', 'wuxiang', 'bellsoul'];
// 深層頭目的獎勵：共通的部分
const deepReward = (area, extra, lines) => (x) => {
  x.flag('deep_' + area, true); x.rep(200); x.potion('elixir', 1);
  const more = extra(x) || [];
  const po = typeof Soul !== 'undefined' ? Soul.give(30) : 0;
  // 第一次打倒深層頭目：頭目消散前留下天闕的傳聞
  const heard = typeof Secrets !== 'undefined' && !Secrets.heard('r_yunque') && Secrets.hear('r_yunque');
  return [...lines, `（名聲 +200、九轉還魂丹 ×1${more.length ? '、' + more.join('、') : ''}${po ? `、魄 +${po}` : ''}・底層頭目 ${Heaven.deepBeaten()}/10）`,
    ...(heard ? ['頭目倒下去以前，抬頭看了天空一眼。在雲上很高很高的地方，有人在敲鐘，一聲接著一聲。（聽到了「雲海天闕」的傳聞）'] : [])];
};
Object.assign(ENEMIES, {
  // 雲海天闕的妖物
  cloudspirit: { name: '雲靈', spr: 'wisp', L: 170, tags: ['spirit'], c3: true, drop: ['cloudtea', 0.15], pal: { o: '#1a2a3a', a: '#e8f0ff', c: '#ffffff', e: '#60a0ff', w: '#ffffff' } },
  thunderroc: { name: '雷翼鵬', spr: 'bird', L: 172, tags: ['beast'], c3: true, atk: 1.1, drop: ['xiaegg', 0.12], pal: { o: '#0a0a1a', a: '#4a5a8a', b: '#2a3460', c: '#ffe060', e: '#fff8c0', w: '#c0d0ff', y: '#ffd040' } },
  skyguard: { name: '天闕守衛', spr: 'soldier', L: 176, tags: ['stone', 'spirit'], c3: true, def: 1.15, pal: { o: '#1a1408', a: '#d8c890', b: '#8a6c38', c: '#fff0b8', e: '#60e0ff', y: '#7a6248', r: '#b83a34', w: '#e8f0ff' } },
  chimepuppet: { name: '鐘韻傀儡', spr: 'golem', L: 180, tags: ['stone'], c3: true, hp: 1.1, drop: ['moondew', 0.12], pal: { o: '#100c04', a: '#b89048', b: '#7a5a28', c: '#ffe8a0', e: '#ffffff' } },
  // 十座祕境的深層頭目
  emberwyrm: { name: '燼心地龍', spr: 'lizard', L: 150, tags: ['beast', 'fire'], boss: true, c3: true, mech: 'magma', hp: 1.6, def: 1.1, pal: { o: '#1a0400', a: '#c83a10', b: '#6a1a08', e: '#fff060', w: '#ffb060' },
    reward: deepReward('quarry', (x) => { x.item('firepepper', 3); x.stone(40); return ['火焰辣椒 ×3', '石材 +40']; }, ['燼心地龍沉進了熔爐裡。岩漿漲上來又退下去，一次比一次淺。', '熔爐底下露出一塊燒得通紅的晶石。後山礦坑的火，原來一直是牠在顧。']) },
  ferrylord: { name: '冥河擺渡人', spr: 'ghost', L: 160, tags: ['undead', 'spirit'], boss: true, c3: true, mech: 'soulferry', hp: 2, pal: { o: '#04080a', h: '#1a2a2a', w: '#c8e8e0', e: '#40ffc0', r: '#2a4a48', a: '#a0c8c0', b: '#709890' },
    reward: deepReward('tomb', (x) => { x.item('ginseng', 2); return ['人參 ×2']; /* v53：古玩改由 v52loot.js 照難度隨機給一件 */ }, ['擺渡人把船槳橫在膝上。「……這一船渡不過去了嗎。」', '它摘下船頭那盞青燈交給你。燈光一晃，照到了河的對岸，那邊只看得見一片光。']) },
  // v119：原本是霜尾狐后，改成樹精（spr 留著 fox，出手速度不變）
  frostfox: { name: '玄霜木后', spr: 'fox', L: 156, tags: ['plant', 'sprite'], boss: true, c3: true, mech: 'illusion', hp: 1.85, pal: { o: '#0a1020', a: '#d4e8f6', e: '#60e0ff', w: '#ffffff' },
    reward: deepReward('fox', (x) => { x.item('lingzhi', 2); x.item('osmanthus', 2); return ['靈芝 ×2', '桂花 ×2']; }, ['雪地上的冰樹一棵接一棵碎掉了。玄霜木后低下頭，又閉上了眼睛，冰從樹皮上大片大片地往下掉。', '「青丘的雪，好多年都沒有人來看了。」樹梢沙沙響了一陣，就安靜下來了。']) },
  tianshu: { name: '萬機天樞', spr: 'golem', L: 148, tags: ['stone'], boss: true, c3: true, mech: 'gearcore', hp: 1.6, def: 1.15, pal: { o: '#0c0a04', a: '#c8a048', b: '#7a6028', c: '#60f0ff', e: '#ffffff' },
    reward: deepReward('mech', (x) => { x.stone(60); const t = x.tool(); return ['石材 +60', t]; }, ['最後一個齒輪咔噠一聲停住。整座地宮的機關也跟著停了下來，頭頂上落下一層灰。', '天樞胸口的機匣裡，壓著一張發黃的圖紙，畫的是一間客棧，上下兩層樓。']) },
  skyblade: { name: '天劍遺鋒', spr: 'soldier', L: 150, tags: ['spirit'], boss: true, c3: true, mech: 'swordwill', hp: 1.65, atk: 1.1, pal: { o: '#04060c', a: '#e0e8ff', b: '#6a7aa8', c: '#a0e0ff', e: '#ffffff', y: '#c0c8e0' },
    reward: deepReward('sword', (x) => { x.item('ginseng', 2); return ['人參 ×2', '古劍一柄（掛在客棧牆上）']; }, ['滿天劍意落回地面，變成一柄一柄的劍，插成了一片劍林。', '正中央那柄斷劍晃了兩下，朝你這邊斜了過來，好像在行禮。從此以後，劍冢再也沒有響起過劍鳴。']) },
  meteorhound: { name: '隕星天狗', spr: 'dog', L: 158, tags: ['beast', 'spirit'], boss: true, c3: true, mech: 'meteor', hp: 1.8, atk: 1.1, pal: { o: '#0a0410', a: '#3a1a6a', b: '#20103a', e: '#ffd060', w: '#ffb0f0' },
    reward: deepReward('star', (x) => { x.item('osmanthus', 2); x.item('lingzhi', 2); return ['桂花 ×2', '靈芝 ×2']; }, ['天狗把吞下去的最後一顆流星吐了出來，蜷在斷岸邊睡著了。', '天河又流了起來。一顆小星星掉進你的手心裡，摸起來暖暖的。']) },
  wargeneral: { name: '破陣鬼將', spr: 'soldier', L: 160, tags: ['undead'], boss: true, c3: true, mech: 'warcry', hp: 1.8, atk: 1.1, pal: { o: '#0a0404', a: '#5a1a10', b: '#2a0a08', c: '#ff6030', e: '#ff3020', y: '#8a6a48' },
    reward: deepReward('hulao', (x) => { x.money(3000); return ['3000 文']; }, ['戰鼓停了。鬼將撐著斷掉的戟，看著千年前的那片戰場。', '「仗……打完了嗎？」它問。你跟它說打完了，可以回家了。萬骨古陣的陰兵一個接一個卸下了甲，往關外走去。']) },
  luanbird: { name: '九霄鸞鳥', spr: 'bird', L: 156, tags: ['beast', 'spirit'], boss: true, c3: true, mech: 'nirvana', hp: 1.8, pal: { o: '#1a0810', a: '#ff9a50', b: '#c8402a', c: '#ffe060', e: '#401040', w: '#fff0c0', y: '#ffd040' },
    reward: deepReward('xia', (x) => { x.item('xiapeach', 2); x.item('moondew', 2); return ['流霞蟠桃 ×2', '瑤池月露 ×2']; }, ['鸞鳥收攏一身霞火，從殿頂的圓口飛了出去，停在屋簷上長鳴了一聲。', '整座仙島的霞光，都跟著亮了一下。接著圓口外面的天慢慢黑了，瑤闕的上空第一次看得到星星。']) },
  deepwhale: { name: '沉淵古鯨', spr: 'lizard', L: 154, tags: ['beast'], boss: true, c3: true, mech: 'pressure', hp: 1.75, def: 1.05, pal: { o: '#02060c', a: '#1a3050', b: '#0a1830', e: '#a0f0ff', w: '#60a0c0' },
    reward: deepReward('guixu', (x) => { x.item('guibei', 2); x.item('icecod', 2); return ['歸墟玄貝 ×2', '沉海冰鱈 ×2']; }, ['古鯨長長地吐出一口氣，一大串氣泡翻滾著往上冒。海眼底下的水原本壓得人喘不過氣，一下子就鬆開了。', '牠尾巴一擺，往更黑的深處游去。燈塔的光第一次照到了海底。']) },
  wuxiang: { name: '無相鏡主', spr: 'ghost', L: 160, tags: ['spirit'], boss: true, c3: true, mirror: true, mech: 'voidmirror', hp: 1.44, atk: 0.94, pal: { o: '#08080c', h: '#e0e0f0', w: '#ffffff', e: '#202030', r: '#a0a0c0', a: '#f0f0ff', b: '#c8c8e0' },
    reward: deepReward('jing', (x) => { x.item('huiguang', 2); x.item('jinghua', 2); return ['迴光果 ×2', '鏡花瓣 ×2']; }, ['鏡主那張空白的臉上，第一次有了表情。那是你的表情。', '「沒有『如果』的人……原來是這個樣子。」鏡子碎了一地，再也拼不回去了。']) },
  bellsoul: { name: '雷閣舊主', spr: 'ghost', L: 162, tags: ['spirit'], boss: true, c3: true, mech: 'bell', hp: 1.67, atk: 1.05, pal: { o: '#100a00', h: '#5a4010', w: '#fff4d0', e: '#ff9020', r: '#a07020', a: '#ffe8a0', b: '#d8b060' },
    reward: (x) => {
      x.flag('bellStopped', true); x.rep(300); x.potion('elixir', 2); x.item('cloudtea', 3); x.item('moondew', 2);
      const po = typeof Soul !== 'undefined' ? Soul.give(50) : 0;
      return ['雷雲一層一層散開。雷閣舊主抖掉鬃毛上的火花，退到雷閣角落趴下，讓出了下樓的路。', '雷聲停了。天闕裡只剩風在吹。',
        `（名聲 +300、九轉還魂丹 ×2、雲頂仙茶 ×3、瑤池月露 ×2${po ? `、魄 +${po}` : ''}）`];
    } },
});

// ---------------- 新頭目特性（全部走 explore.js 的 hit／atkMul／end／heavy／st 掛勾） ----------------
const C3M = {
  r() { return Explore.run; },
  burn(b, k, text) {   // 回合結束時的全隊傷害（不會直接打倒隊伍）
    const r = Explore.run;
    const dmg = Math.max(1, Math.round(Explore.mitigate(Explore.foeDmg(b.atk * k), b, b.tags)));
    r.pool = Math.max(1, r.pool - dmg);
    Explore.log(text.replace('%n', dmg), 'hurt');
    return dmg;
  },
  charm(b, r, text) {
    const cand = r.party.filter(id => !b.defend[id]);
    const pool = cand.length ? cand : G.tactic === 'guard' ? [] : r.party;
    if (!pool.length) return;
    const t = U.pick(pool); b.charm[t] = true;
    Explore.log(text.replace('%s', State.name(t)), 'hurt');
  },
  phys(o) { return !o.mag && !o.qi && !o.counter; },
};
Object.assign(BOSS_MECH, {
  magma: {
    name: '地心熔流',
    tip: '燼心地龍身上有一層熔甲，刀劍拳腳很難打穿。每隔幾回合，牠會噴發一次地火，傷到全隊。',
    hit: (b, dmg, o, brk) => (!o.mag && !o.qi && !o.broken && !b.broken) ? dmg * (brk ? 0.75 : 0.5) : dmg,
    end: (b, stunned) => {
      if (b.broken && b.round - b.brokenAt >= 2) { b.broken = false; Explore.log(`岩漿又爬回${b.name}身上，熔甲重新凝固！`, 'boss'); }
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了，這一次噴發被硬壓了回去！`, 'good'); return; }
      C3M.burn(b, 0.9, `地心噴發！滾燙的岩漿濺了一身，全隊生命 -%n。`);
    },
    st: (b) => `${b.broken ? '熔甲已碎！' : '熔甲完好'}・🌋 第 ${Math.ceil(b.round / 3) * 3} 回合噴發`,
  },
  soulferry: {
    name: '渡魂青燈',
    tip: '冥河擺渡人每回合都會吸收亡魂來回復生命。蓄力後的重擊會讓一名隊員下一回合不能行動。',
    end: (b, stunned) => {
      if (b.holy || stunned || b.hp >= b.hpMax ) return;
      const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * (b.calm186 >= b.round ? 0.03 : 0.06)));   // calm186：慧明禪師超渡，亡魂少了一半（battle-11 的 KNACK186）
      b.hp += n; Explore.floatEnemy('+' + n, '#60ffc0');
      Explore.log(`青燈一晃，${b.name}吸入河上的亡魂，生命回復 ${n}。`, 'boss');
    },
    heavy: (b, r) => C3M.charm(b, r, '青燈照到%s身上，魂被渡到了對岸，人愣在原地！'),
    st: (b) => '🏮 渡魂',
  },
  illusion: {
    name: '千樹冰影',   // v119：玄霜木后（原本叫千幻狐影）
    tip: '玄霜木后身邊立著三棵一模一樣的冰樹，刀劍拳腳常常會先打到冰樹上。冰樹碎了，過幾回合又會重新長出來。',
    hit: (b, dmg, o, brk) => {
      if (b.clones == null) b.clones = 3;
      if (b.clones > 0 && C3M.phys(o)) { b.clones--; Explore.floatEnemy('碎', '#c8e8ff'); if (Explore.emit) Explore.emit('sfx80', { n: 'ex_ice', delay: 0.05 }); if (!b.clones) Explore.log(`${b.name}的冰樹全碎了，本體露了出來！`, 'good'); return dmg * (brk ? 0.3 : 0.1); }
      return dmg;
    },
    end: (b, stunned) => {
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了，長不出新的冰樹！`, 'good'); return; }
      if (b.calm186 >= b.round) return;   // 青苗把冰樹的根拔了
      b.clones = 3; Explore.log(`雪霧一捲，${b.name}身邊又長出了三棵冰樹！`, 'boss');
    },
    st: (b) => `❄ 冰樹 ×${b.clones == null ? 3 : b.clones}`,
  },
  gearcore: {
    name: '天樞齒輪',
    tip: '萬機天樞身上嵌著四個齒輪，齒輪越多，它的防禦和攻擊就越強。掉下來的齒輪，過幾回合會再裝回去。',
    hit: (b, dmg, o, brk) => {
      if (b.gears == null) b.gears = 4;
      const out = dmg * (1 - (brk ? 0.06 : 0.10) * b.gears);
      if (o.broken && b.gears > 0) { b.gears = Math.max(0, b.gears - 2); Explore.log(`${b.name}的齒輪被敲掉了兩個！（剩 ${b.gears} 個）`, 'good'); }
      return out;
    },
    atkMul: (b) => 1 + 0.05 * (b.gears == null ? 4 : b.gears),
    end: (b, stunned) => {
      if (b.gears == null) b.gears = 4;
      if (stunned && b.gears > 0) { b.gears--; Explore.log(`${b.name}被定住，卡死了一個齒輪！（剩 ${b.gears} 個）`, 'good'); return; }
      if (b.round % 4 === 0 && b.gears < 4) { b.gears++; Explore.log(`${b.name}從機匣裡又裝上一個齒輪。（${b.gears} 個）`, 'boss'); }
    },
    st: (b) => `⚙ 齒輪 ${b.gears == null ? 4 : b.gears}/4`,
  },
  swordwill: {
    name: '萬劍朝宗',
    tip: '天劍遺鋒有劍意護身，被刀劍拳腳打中時，會把一部分傷害反彈回隊伍。每隔幾回合，它會凝聚一次劍意，下一擊會特別重。',
    hit: (b, dmg, o) => {
      if (C3M.phys(o) && b.hp > 0) { const r = Explore.run, back = Explore.backDmg(null, Math.max(1, dmg) * 0.2 * Explore.tactic().taken); HP42.recoil(r, b.actor, back); b.lastReflect = back; }
      return dmg;
    },
    atkMul: (b) => b.focus ? 1.6 : 1,
    end: (b, stunned) => {
      if (b.focus) { if (stunned) Explore.log(`${b.name}被定住了，聚起來的劍意散了！`, 'good'); b.focus = false; }
      if (b.round % 3 === 0 && !stunned) { b.focus = true; Explore.log(`四周的劍意都往${b.name}身上聚過去，下一擊會非常重！`, 'boss'); }
    },
    st: (b) => b.focus ? '⚔ 劍意凝聚！' : '⚔ 劍意護身',
  },
  meteor: {
    name: '流星墜雨',
    tip: '隕星天狗每回合結束時會降下流星雨，傷到全隊。蓄力後的重擊會讓一名隊員下一回合不能行動。',
    end: (b, stunned) => {
      if (stunned) { Explore.log(`${b.name}被定住了，天上的流星停在半空中。`, 'good'); return; }
      C3M.burn(b, 0.3, `流星雨落下，全隊生命 -%n。`);
    },
    heavy: (b, r) => C3M.charm(b, r, '星火燒到%s身上，燒得眼冒金星，動彈不得！'),
    st: () => '☄ 流星雨',
  },
  warcry: {
    name: '戰鼓催魂',
    tip: '破陣鬼將的戰鼓每回合都會多響一聲，鼓聲越多，它的攻擊和防禦就越強。',
    hit: (b, dmg, o) => {
      const d = b.drum || 0;
      if (o.holy && d > 0) { b.drum = Math.max(0, d - 2); Explore.log(`鼓面被震破了一角，戰鼓少了兩層。（剩 ${b.drum} 層）`, 'good'); }
      return dmg * (1 - 0.03 * d);
    },
    atkMul: (b) => 1 + 0.1 * (b.drum || 0),
    end: (b, stunned) => {
      if (stunned) { if (b.drum) { b.drum = Math.floor(b.drum / 2); Explore.log(`${b.name}被定住了，鼓聲一亂，戰鼓只剩 ${b.drum} 層。`, 'good'); } return; }
      if ((b.drum || 0) >= 10) return;
      b.drum = (b.drum || 0) + 1;
      if (b.drum % 3 === 0) Explore.log(`戰鼓已經擂到第 ${b.drum} 層，${b.name}出手越來越重。`, 'boss');
    },
    st: (b) => `🥁 戰鼓 ${b.drum || 0}/10 層`,
  },
  nirvana: {
    name: '九霄涅槃',
    tip: '九霄鸞鳥會在日相和月相之間輪流轉換，兩種樣子怕的東西不一樣。生命快耗盡的時候，牠會浴火重生一次。',
    hit: (b, dmg, o, brk) => {
      if (o.qi) return dmg;
      const day = b.round % 2 === 1;
      if (day ? !o.mag : o.mag) return dmg * (brk ? 0.7 : 0.5);
      return dmg;
    },
    end: (b, stunned) => {
      if (b.reborn || b.hp >= b.hpMax * 0.3) return;
      b.reborn = true;
      if (stunned) { Explore.log(`${b.name}想浴火重生，可是被定住了，火焰熄了下去。`, 'good'); return; }
      const n = Math.round(b.hpMax * 0.25);
      b.hp = Math.min(b.hpMax, b.hp + n); Explore.floatEnemy('+' + n, '#ffb040');
      Explore.log(`${b.name}全身燒了起來，浴火重生！（生命 +${n}）`, 'boss');
    },
    st: (b) => `${b.round % 2 === 1 ? '☀ 日相' : '🌙 月相'}${b.reborn ? '' : '・🔥 尚未涅槃'}`,
  },
  pressure: {
    name: '深淵潮壓',
    tip: '沉淵古鯨的潮壓每回合都會增加，古鯨會越打越強，全隊也會一直損失生命。古鯨的皮很厚，刀劍拳腳不容易打傷牠。',
    hit: (b, dmg, o, brk) => (!o.mag && !o.qi) ? dmg * (brk ? 0.85 : 0.75) : dmg,
    atkMul: (b) => 1 + 0.08 * (b.press || 0),
    end: (b, stunned) => {
      if (stunned) { if (b.press) { b.press = Math.floor(b.press / 2); Explore.log(`${b.name}被定住，潮壓退了一半。（${b.press} 層）`, 'good'); } return; }
      if (b.calm186 >= b.round) return;   // 海若的歌聲
      b.press = (b.press || 0) + 1;
      const r = Explore.run, n = Math.max(1, Math.round(Explore.foeDmg(b.atk * 0.06 * b.press)));
      r.pool = Math.max(1, r.pool - n);
      Explore.log(`深淵的水壓又重了一層（${b.press} 層），全隊生命 -${n}。`, b.press % 3 === 0 ? 'boss' : 'dim');
    },
    st: (b) => `🌊 潮壓 ${b.press || 0} 層`,
  },
  voidmirror: {
    name: '無相映照',
    tip: '無相鏡主和身邊的影子都有鏡壁，群體攻擊對它們沒有作用。鏡主會記住每回合受到最重的一擊，之後反彈到隊伍身上。蓄力後的重擊會讓一名隊員下一回合不能行動。',
    hit: (b, dmg) => { b.maxHit = Math.max(b.maxHit || 0, Math.round(dmg)); return dmg; },
    end: (b, stunned) => {
      const r = Explore.run;
      if (b.stored) {
        if (stunned) Explore.log(`${b.name}被定住了，映著的那一擊碎成了光點。`, 'good');
        else { const n = Math.max(1, Math.round(Explore.foeDmg(Math.min(b.stored * 0.4, r.pool0 * 0.12)))); r.pool = Math.max(1, r.pool - n); Explore.log(`鏡面一閃，${b.name}把你們剛才那一擊照了回來，全隊生命 -${n}！`, 'hurt'); }
      }
      b.stored = b.maxHit || 0; b.maxHit = 0;
    },
    heavy: (b, r) => C3M.charm(b, r, '鏡中映出了「沒有選擇的%s」，看得人愣在原地！'),
    st: (b) => b.stored ? `🪞 映著 ${b.stored} 點` : '🪞 無相',
  },
  bell: {
    name: '無始鐘鳴',
    tip: '無始鐘靈每隔幾回合會敲一次鐘，罩上一層能吸收傷害的鐘罩，攻擊力也會跟著提高。蓄力後的重擊打完，還會再震傷全隊一次。',
    hit: (b, dmg, o) => {
      if (!b.shield) return dmg;
      if (o.broken) { b.shield = 0; Explore.log(`鐘罩被這一擊震碎了！`, 'good'); return dmg; }
      const a = Math.min(b.shield, dmg); b.shield -= a;
      if (!b.shield) Explore.log(`鐘罩撐不住，碎了！`, 'good');
      return Math.max(0, dmg - a);
    },
    atkMul: (b) => 1 + 0.08 * (b.tolls || 0),
    end: (b, stunned) => {
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了，這一聲鐘沒有響。`, 'good'); return; }
      b.tolls = (b.tolls || 0) + 1; b.shield = Math.round(b.hpMax * 0.12);
      Explore.log(`第 ${b.tolls} 聲鐘響了，${b.name}身上罩起一層金色的鐘罩！`, 'boss');
    },
    heavy: (b, r) => { C3M.burn(b, 0.4, '鐘聲的餘震傳開來，全隊生命再 -%n。'); },
    st: (b) => `🔔 鐘響 ${b.tolls || 0} 聲${b.shield ? `・鐘罩 ${b.shield}` : ''}`,
  },
});

// ---------------- 深層樓層（三周目才接上） ----------------
const DEEP = {
  quarry: { id: 'q6', name: '地心熔爐', lv: 100, cost: 30, nodes: 3, c3: true, desc: '熔岩深淵再往下走，地底深處藏著一座天然的熔爐。岩漿漲上來又退下去，好像有什麼東西在底下呼吸。',
    loot: [{ k: 'stone', p: 0.5, n: [6, 12] }, { k: 'item', id: 'firepepper', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'crystal', p: 0.2 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['lavalizard', 142], ['emberling', 144], ['crystalgolem', 146]], special: { 3: 'boss_q6' } },
  tomb: { id: 'g7', name: '黃泉渡口', lv: 100, cost: 34, nodes: 3, c3: true, desc: '將軍墳堂底下有一條地下河，河邊停著一艘沒有船夫的渡船，船頭掛著一盞青燈。',
    loot: [{ k: 'curio', id: 'vase', p: 0.3 }, { k: 'item', id: 'ginseng', p: 0.25, n: [1, 1] }, { k: 'money', p: 0.35, n: [150, 300] }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['zgeneral', 144], ['wraith', 146], ['boneknight', 148]], special: { 3: 'boss_g7' } },
  fox: { id: 'f6', name: '千狐雪境', lv: 100, cost: 34, nodes: 3, c3: true, desc: '青丘祭壇後面有一條雪白的小路，通往一片終年下雪的林子。雪地上的腳印，全都是狐狸的。',
    loot: [{ k: 'item', id: 'lingzhi', p: 0.3, n: [1, 1] }, { k: 'item', id: 'osmanthus', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['phantom', 146], ['foxguard', 148], ['redfox', 146]], special: { 3: 'boss_f6' } },
  mech: { id: 'y4', name: '天樞機巢', lv: 102, cost: 32, nodes: 3, c3: true, desc: '偃師工坊的地板底下還有一層。成千上萬個齒輪咬在一起轉動，聲音大得連牙齒都跟著發麻。',
    loot: [{ k: 'stone', p: 0.45, n: [8, 14] }, { k: 'tool', p: 0.16 }, { k: 'curio', id: 'inkstone', p: 0.2 }, { k: 'money', p: 0.3, n: [150, 300] }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['puppet', 148], ['mechbird', 150], ['cograt', 146]], special: { 3: 'boss_y4' } },
  sword: { id: 'j4', name: '斷劍天淵', lv: 103, cost: 34, nodes: 3, c3: true, desc: '劍心崖的裂縫底下，是一道看不到底的深淵。一柄一柄的斷劍浮在半空中，劍尖全都指著同一個方向。',
    loot: [{ k: 'curio', id: 'scrollart', p: 0.25 }, { k: 'item', id: 'ginseng', p: 0.25, n: [1, 1] }, { k: 'tool', p: 0.14 }, { k: 'money', p: 0.3, n: [150, 300] }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['swordghost', 150], ['swordslave', 152], ['swordwisp', 150]], special: { 3: 'boss_j4' } },
  star: { id: 'x4', name: '天河斷岸', lv: 103, cost: 34, nodes: 3, c3: true, desc: '從摘星台的頂上再往上走，就會走到天河邊。河岸斷了一截，流星一顆接一顆從缺口往下掉。',
    loot: [{ k: 'item', id: 'osmanthus', p: 0.3, n: [1, 2] }, { k: 'item', id: 'lingzhi', p: 0.25, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['starfox', 150], ['meteorgolem', 152], ['jaderabbit', 150]], special: { 3: 'boss_x4' } },
  hulao: { id: 'h4', name: '萬骨古陣', lv: 105, cost: 36, nodes: 3, c3: true, desc: '白門樓背後是一片古戰場，陰兵還擺著千年前的陣勢。陣的正中央有一面破鼓，沒有人敲，自己一直在響。',
    loot: [{ k: 'curio', id: 'tiger', p: 0.2 }, { k: 'money', p: 0.4, n: [200, 400] }, { k: 'tool', p: 0.14 }, { k: 'potion', id: 'pill', p: 0.14, n: [1, 1] }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }],
    enemies: [['banneret', 154], ['warhorse', 154], ['oldsoldier', 152]], special: { 3: 'boss_h4' } },
  xia: { id: 'w4', name: '九霄瑤闕', lv: 105, cost: 36, nodes: 3, c3: true, desc: '瑤池的水面倒映著一座雲上的宮闕。踩著水裡的倒影一步一步往上走，不知不覺就走進了那座宮闕。',
    loot: [{ k: 'item', id: 'xiapeach', p: 0.3, n: [1, 1] }, { k: 'item', id: 'moondew', p: 0.25, n: [1, 1] }, { k: 'item', id: 'jadeshroom', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }],
    enemies: [['xiawisp', 156], ['jadegolem', 158], ['xiacrane', 156]], special: { 3: 'boss_w4' } },
  guixu: { id: 'gx4', name: '海眼之底', lv: 107, cost: 40, nodes: 3, c3: true, desc: '漩渦的最底下，海水重得壓得人骨頭發疼，燈塔的光也照不到這裡。黑暗裡，有一隻比山還大的眼睛眨了一下。',
    loot: [{ k: 'item', id: 'guibei', p: 0.3, n: [1, 1] }, { k: 'item', id: 'icecod', p: 0.25, n: [1, 1] }, { k: 'item', id: 'dragonkelp', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }],
    enemies: [['lanternfish', 160], ['swirljelly', 160], ['wreckbone', 158]], special: { 3: 'boss_gx4' } },
  jing: { id: 'jy4', name: '無鏡之境', lv: 108, cost: 42, nodes: 3, c3: true, desc: '千悔之間的巨鏡後面，是一片白茫茫的地方。這裡沒有鏡子，也沒有影子。低頭一看，連你自己的影子都不見了。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 1] }, { k: 'item', id: 'shuiyue', p: 0.25, n: [1, 1] }, { k: 'item', id: 'jinghua', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }],
    enemies: [['echopuppet', 164], ['regretwisp', 162], ['shadowblade', 164]], special: { 3: 'boss_jy4' } },
};
const DEEP_BOSS = { quarry: 'emberwyrm', tomb: 'ferrylord', fox: 'frostfox', mech: 'tianshu', sword: 'skyblade', star: 'meteorhound', hulao: 'wargeneral', xia: 'luanbird', guixu: 'deepwhale', jing: 'wuxiang' };
const YUNQUE = { name: '雲海天闕', icon: 'cloudtea', secret: true, c3: true, gain: '雲上奇材、魄、寶物', desc: '雲海之上有一座天闕，聽說以前住過仙人。到了現在，每天夜裡雲上還是會傳來很輕的鐘聲。', floors: [
  { id: 'yq1', name: '雲階千級', lv: 104, cost: 36, nodes: 3, ambush: 0.25, c3: true, desc: '一道白玉階梯從雲海裡伸出來，一級一級往上，看不到盡頭。每一級台階旁邊都有一盞燈，可是沒有一盞是亮的。',
    loot: [{ k: 'item', id: 'cloudtea', p: 0.35, n: [1, 2] }, { k: 'item', id: 'moondew', p: 0.2, n: [1, 1] }, { k: 'money', p: 0.35, n: [200, 400] }, { k: 'curio', id: 'jadepend', p: 0.2 }, { k: 'potion', id: 'pill', p: 0.15, n: [1, 1] }],
    enemies: [['cloudspirit', 170], ['thunderroc', 172]], special: { 2: 'yq_steps' } },
  { id: 'yq2', name: '九霄雷閣', lv: 106, cost: 40, nodes: 3, c3: true, desc: '階梯的盡頭，有一座樓閣懸在雷雲裡，每一根柱子上都纏著閃電。樓裡沒有人，桌上還擺著一盤沒有下完的棋。',
    loot: [{ k: 'item', id: 'xiaegg', p: 0.25, n: [1, 1] }, { k: 'item', id: 'cloudtea', p: 0.3, n: [1, 1] }, { k: 'tool', p: 0.14 }, { k: 'curio', id: 'scrollart', p: 0.2 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }],
    enemies: [['thunderroc', 174], ['skyguard', 176]], special: { 3: 'yq_ledger' } },
  { id: 'yq3', name: '望更樓', lv: 109, cost: 44, nodes: 3, c3: true, desc: '雲海最高的地方立著一座望更樓，樓裡一片漆黑。樓頂搭著一座木架，是用來掛小鐘的。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 1] }, { k: 'item', id: 'huiguang', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.08 }, { k: 'tool', p: 0.14 }, { k: 'potion', id: 'elixir', p: 0.05, n: [1, 1] }],
    enemies: [['skyguard', 178], ['chimepuppet', 180]], special: { 3: 'boss_yq3' } },
] };

// ---------------- 事件 ----------------
Object.assign(EX_EVENTS, {
  boss_q6: { boss: 'emberwyrm', cond: (x) => !x.boss('emberwyrm'), make: bossEvent('emberwyrm', '熔爐中央的岩漿拱了起來，一條全身燃著火的地龍探出頭。牠一吸氣，整座熔爐的火就小了下去；牠一吐氣，火又竄到了爐頂。') },
  boss_g7: { boss: 'ferrylord', cond: (x) => !x.boss('ferrylord'), make: bossEvent('ferrylord', '渡船慢慢靠了岸，水面上連一道波紋都沒有。船尾站著一個撐篙的影子，青燈照不到它的臉。它問：「客官，要過河嗎？」') },
  boss_f6: { boss: 'frostfox', cond: (x) => !x.boss('frostfox'), make: bossEvent('frostfox', '雪停了。林子深處立著一棵全身結冰的老樹，樹幹上長著一個女人的上半身。碎冰從她的眼皮上掉下來，她睜開了眼睛。四周的雪地喀喀作響，又長出了幾棵一模一樣的冰樹。') },
  boss_y4: { boss: 'tianshu', cond: (x) => !x.boss('tianshu'), make: bossEvent('tianshu', '機巢裡所有的齒輪同時停了一下。在正中央，一個用千萬個機關拼成的巨人撐著地站了起來，胸口的齒輪亮起青光。') },
  boss_j4: { boss: 'skyblade', cond: (x) => !x.boss('skyblade'), make: bossEvent('skyblade', '浮在空中的斷劍錚地一響，全部轉了過來，指著你們。劍光聚成一個人影，它沒有臉，全身上下都是縱橫交錯的劍意。') },
  boss_x4: { boss: 'meteorhound', cond: (x) => !x.boss('meteorhound'), make: bossEvent('meteorhound', '斷岸邊趴著一隻比房子還大的黑犬，嘴裡叼著一顆還在燒的流星。牠一看見你們，就把流星吞了下去，天上馬上又掉下來一顆。') },
  boss_h4: { boss: 'wargeneral', cond: (x) => !x.boss('wargeneral'), make: bossEvent('wargeneral', '破鼓越敲越響。陰兵往兩邊讓開一條路，一個穿著破盔甲的鬼將騎著馬走了出來，舉起斷掉的戟指著你們：「來將通名！」') },
  boss_w4: { boss: 'luanbird', cond: (x) => !x.boss('luanbird'), make: bossEvent('luanbird', '殿頂的圓口忽然暗了下來。一隻全身燃著霞火的鸞鳥從那裡飛進大殿，張開了翅膀。牠搧一下，白天就變成黃昏；再搧一下，黃昏又變回了白天。') },
  boss_gx4: { boss: 'deepwhale', cond: (x) => !x.boss('deepwhale'), make: bossEvent('deepwhale', '那隻巨大的眼睛又眨了一下。這一次你們看清楚了，那是一頭古鯨。牠只要翻個身，整片海都會跟著翻過來。') },
  boss_jy4: { boss: 'wuxiang', cond: (x) => !x.boss('wuxiang'), make: bossEvent('wuxiang', '白茫茫的地上站著一個人，沒有臉，也沒有影子。它朝你走過來，每走一步，就長得更像你一點。') },
  boss_yq3: { boss: 'bellsoul', cond: (x) => !x.boss('bellsoul'), make: bossEvent('bellsoul', '雷雲裡亮起兩隻眼睛。一頭全身纏著閃電的雷獸從樓閣頂上站了起來，鬃毛一抖，整座天闕的柱子都跟著嗡嗡響。牠低下頭看了看你們，從鼻子裡噴出一口氣。') },
  yq_steps: { once: true, make: (x) => ({
    title: '沒有人點的燈', text: '每一級台階上都放著一盞燈，沒有一盞是亮的。其中一盞倒了，燈罩滾到了一邊。台階倒是很乾淨，連一片葉子都沒有，看樣子是有人掃過。',
    choices: [
      { text: '把燈扶好，點起來試試', fn: () => { x.exp(120); x.rep(60); return '你把燈扶正，添了一點自己帶來的燈油。火苗晃了兩下才站穩，把這一段台階都照亮了。（經驗 +120、名聲 +60）'; } },
      { text: '數一數這一段有幾盞燈', fn: () => { x.money(500); x.stamina(15); return '你數到第一百二十七盞，就靠著石階坐下來歇口氣。歇夠了要站起來的時候，才看到旁邊的燈座底下壓著一袋碎銀，不知道是誰留下的。（500 文、體力 +15）'; } },
    ] }) },
  yq_ledger: { once: true, make: (x) => ({
    title: '沒下完的棋', text: '雷閣裡的桌上擺著一盤沒有下完的棋，兩邊的棋盒都還開著。柱子上的閃電一閃，棋子也跟著亮一下。看起來，接下來輪到黑子了。',
    choices: [
      { text: '替黑子下一步', fn: () => { x.exp(150); const po = typeof Soul !== 'undefined' ? Soul.give(20) : 0; return `你放下一顆黑子，等了一盞茶的工夫，對面當然還是沒有人來。不過這盤棋是怎麼下的，你倒是看懂了一些。（經驗 +150${po ? `、魄 +${po}` : ''}）`; } },
      { text: '跟躲在桌下的雲靈搭話（口才 ≥ 700）', req: () => x.attr('charm') >= 70, reqText: '需要口才 ≥ 700 的人同行', fn: () => { x.money(2000); x.rep(80); return '桌子底下躲著一隻雲靈，牠說自己一直在替主人看著這盤棋。你誇牠看得好，牠高興得在桌腳旁邊轉了三圈，才鑽出來，把主人留下的賞錢分給你們。（2000 文、名聲 +80）'; } },
    ] }) },
  deep_echo: { floors: ['q6', 'g7', 'f6', 'y4', 'j4', 'x4', 'h4', 'w4', 'gx4', 'jy4'], weight: 6, make: (x) => ({
    title: '客棧的聲音', text: '離客棧這麼遠的地方，竟然聽得見客棧的聲音。碗筷叮叮噹噹地碰在一起，還有人在喊「小二，上菜！」。可是回頭一看，後面一個人也沒有。',
    choices: [
      { text: '循著聲音走一段', fn: () => { x.stamina(25); x.exp(60); return '你們跟著聲音走了一段，它忽然就停了。說也奇怪，本來大家都餓了，現在肚子卻不叫了。（體力 +25、經驗 +60）'; } },
      { text: '不理它，繼續往前', fn: () => { const t = x.treasure(); return `你們繞開了傳出聲音的地方，在角落裡找到了${t}。`; } },
    ] }) },
  yq_wind: { floors: ['yq1', 'yq2', 'yq3'], weight: 6, make: (x) => ({
    title: '雲上的風', text: '雲海底下吹上來一陣風，帶著人間的味道。有炊煙的味道，有飯菜香，還有剛出爐的包子。',
    choices: [
      { text: '深深吸一口', fn: () => { x.stamina(30); return '包子是肉餡的，蔥也放了不少。原來隔著這麼高的雲，還是聞得出來。（體力 +30）'; } },
      { text: '順著風往下看', fn: () => { x.aff(4); x.exp(80); return '從雲縫裡往下看，桃溪鎮只有巴掌那麼大，雲來客棧的燈籠還亮著。大家搶著指哪一盞是自己家的，指著指著就吵了起來。（同行夥伴好感 +4、經驗 +80）'; } },
    ] }) },
});

// ---------------- 圖鑑、台詞、掉落表 ----------------
Object.assign(BESTIARY_INFO, {
  cloudspirit: '雲海裡長出來的小精怪，摸起來又軟又涼。牠們很喜歡炊煙，哪裡有人在煮飯，就往哪裡飄。',
  thunderroc: '在雷雲裡築巢的大鵬，羽毛一抖就是一道閃電。據說牠們的蛋拿來蒸，比雲還要鬆軟。',
  skyguard: '守著天闕大門的石像，盔甲上的金漆是太陽一層一層曬出來的。還沒準備好的人，它們一個都不放上樓。',
  chimepuppet: '仙人留下來掃地、擦窗的傀儡，身上掛滿了小鈴鐺，一走路就叮叮噹噹響。仙人早就搬走了，它們還是照著以前的時辰，每天在空樓裡走來走去。',
  emberwyrm: '盤在地心熔爐裡的地龍。牠的心每跳一下，後山礦坑的火就會更旺一點。',
  ferrylord: '黃泉渡口的擺渡人，載了幾千年的亡魂過河，自己卻一次也沒有去過對岸。',
  frostfox: '青丘雪境最老的一棵樹，樹幹上長著一個女人的上半身，眼睛一直閉著。以前狐狸都在她的樹下過冬，後來一隻一隻都走了。',
  tianshu: '偃師留下的最後一件作品，是用千萬個機關拼起來的。它一直守著地宮等主人，不知道主人已經不會回來了。',
  skyblade: '天底下的劍斷掉以後，劍意都會流到這裡來，最後聚成了一個沒有臉的人影。',
  meteorhound: '專門吃流星的天狗。牠每吃下一顆，天上就會再掉下一顆，所以天河的岸才會斷掉一截。',
  wargeneral: '千年前的那場大戰早就結束了，只有這位將軍沒有聽到鳴金收兵，到現在還守在陣前。',
  luanbird: '九霄瑤闕的鸞鳥，每一千年浴火重生一次。牠飛到哪裡，那裡的天空就一下子是白天，一下子是黃昏。',
  deepwhale: '沉在歸墟最底下的古鯨。傳說海上的那個海眼，其實就是牠張開的嘴。',
  wuxiang: '鏡淵最深處那面鏡子的主人。它沒有自己的臉，誰看著它，它就借誰的臉。',
  bellsoul: '仙人搬走的時候，留下來看家的雷獸，背上背著一圈雷鼓。仙人走了很多年都沒有回來，牠守著守著，就把整座天闕當成了自己的窩，誰都不准上樓，也不准下樓。',
});
Object.assign(MONSTER_TALK, {
  emberwyrm: { enc: ['……誰在敲我的心？'], start: ['熔爐……不能冷掉。'], hurt: ['好燙……不，燙的是你們。'], low: ['火要熄了嗎……'], charge: ['噴發——！'], die: ['地底下……好安靜。'] },
  ferrylord: { enc: ['客官，要過河嗎？'], start: ['船錢，就用你的魂來付吧。'], hurt: ['這一船，好重……'], low: ['對岸到底有什麼……'], charge: ['上船吧。'], die: ['……原來，不過河也可以。'] },
  frostfox: { enc: ['哪一棵才是本宮呢？'], start: ['猜錯的人，就留下來埋在雪裡吧。'], hurt: ['……猜中了一棵。'], low: ['雪要融了……'], charge: ['千枝——齊開。'], die: ['好久沒有人陪我看雪了……'] },
  tianshu: { enc: ['發現外人闖入。'], start: ['啟動陣法，驅逐外人。主人……還沒有回來。'], hurt: ['齒輪損壞……'], low: ['主人，您在哪裡……'], charge: ['所有機關……全力運轉。'], die: ['陣法，解除了。……可以休息了嗎？'] },
  skyblade: { enc: ['……'], start: ['……（萬劍齊鳴）'], hurt: ['……好劍。'], low: ['……'], charge: ['——萬劍朝宗。'], die: ['……此劍，可以歸鞘了。'] },
  meteorhound: { enc: ['嗷嗚——！'], start: ['（牠舔了舔嘴邊的星火）'], hurt: ['嗚……'], low: ['嗷……'], charge: ['（天上的星星在顫抖）'], die: ['……嗚。（牠把最後一顆流星吐了出來）'] },
  wargeneral: { enc: ['來將通名！'], start: ['擂鼓！列陣！'], hurt: ['好！再來！'], low: ['援軍何在……'], charge: ['全軍——突擊！'], die: ['……鳴金，收兵。'] },
  luanbird: { enc: ['（牠清亮地叫了一聲，天色就變了）'], start: ['（霞火在牠的羽毛上流動）'], hurt: ['（鸞鳥抖落一片火羽）'], low: ['（火焰從牠身上燒了起來）'], charge: ['（天空同時出現了太陽和月亮）'], die: ['（牠低低地叫了一聲，朝你們低下了頭）'] },
  deepwhale: { enc: ['……（海水在震動）'], start: ['……小東西。'], hurt: ['……癢。'], low: ['……燈，好亮。'], charge: ['……（整片海都在往下沉）'], die: ['……謝謝。'] },
  wuxiang: { enc: ['你的臉借我用一下。'], start: ['沒有「如果」的人，長什麼樣子呢？'], hurt: ['……你怎麼不後悔？'], low: ['原來這就是……'], charge: ['來看看吧，你沒有選的那條路。'], die: ['……謝謝你的臉。很好看。'] },
  bellsoul: { enc: ['又到開張的時候了。'], start: ['讓我再撞一次鐘。撞了，大家就能重來。'], hurt: ['你……不想重來嗎？'], low: ['重來一次，就不用說再見了啊……'], charge: ['噹————'], die: ['……說了再見，天也還是會亮啊。'] },
  cloudspirit: { die: ['（噗——散成了一朵小雲）'] },
  skyguard: { enc: ['未經允許，不得上樓。'], die: ['……請上樓。'] },
});
Object.assign(BOSS_LOOT, {
  emberwyrm: () => ['火焰辣椒 ×3', '石材 +40', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  ferrylord: () => ['人參 ×2', '古玩', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  frostfox: () => ['靈芝 ×2', '桂花 ×2', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  tianshu: () => ['石材 +60', '道具', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  skyblade: () => ['人參 ×2', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  meteorhound: () => ['桂花 ×2', '靈芝 ×2', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  wargeneral: () => ['3000 文', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  luanbird: () => ['流霞蟠桃 ×2', '瑤池月露 ×2', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  deepwhale: () => ['歸墟玄貝 ×2', '沉海冰鱈 ×2', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  wuxiang: () => ['迴光果 ×2', '鏡花瓣 ×2', '九轉還魂丹 ×1', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`, '名聲 +200'],
  bellsoul: () => ['雲頂仙茶 ×3', '瑤池月露 ×2', '九轉還魂丹 ×2', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(50) : 50}`, '名聲 +300'],
});

// ---------------- 傳聞與解鎖條件 ----------------
MAP_RUMORS.r_yunque = { month: 2, src: ['lodger', 'market'], text: '有個雲遊的道士說，雲海之上有一座「天闕」，以前住過仙人。他在山頂過夜的時候，聽見雲上打了一整夜的雷，雷聲停下來的空檔，還有人很輕地敲鐘報更。他說那道雲階不是誰都走得上去，得先打退幾隻守在各地最深處的大妖。' };
SECRETS.area.yunque = { rumor: 'r_yunque', c3: true, conds: [
  { get text() { return `打倒三隻底層頭目（目前 ${typeof G !== 'undefined' && G ? Heaven.deepBeaten() : 0}/3）`; }, ok: () => Heaven.deepBeaten() >= 3 },
  { text: '名聲 4000', ok: () => G.rep >= 4000 },
] };

// ---------------- 祕境畫面 ----------------
const HGX = {
  bolt(g, R, x, y, h, c) { let px = x, py = y; while (py < y + h) { const nx = px + (R() - 0.5) * 14, ny = py + 6 + R() * 8; BGX.line(g, px, py, nx, ny, c); px = nx; py = ny; } },
};

// ---------------- 三周目才接上的地圖 ----------------
const C3_ENEMIES = Object.keys(ENEMIES).filter(k => ENEMIES[k].c3);
const Heaven = {
  on: null,
  n() { return typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : ((typeof G !== 'undefined' && G && G.cycle) || 1); },
  want() { return !!(typeof G !== 'undefined' && G && Heaven.n() >= 3); },
  sync() {
    const w = Heaven.want();
    if (w === Heaven.on) return w;
    Heaven.on = w;
    for (const area in DEEP) {
      const fl = DUNGEONS[area] && DUNGEONS[area].floors; if (!fl) continue;
      const i = fl.indexOf(DEEP[area]);
      if (w && i < 0) fl.push(DEEP[area]);
      else if (!w && i >= 0) fl.splice(i, 1);
    }
    if (w) { DUNGEONS.yunque = YUNQUE; if (!EX_AREA_ORDER.includes('yunque')) EX_AREA_ORDER.push('yunque'); }
    else { delete DUNGEONS.yunque; const i = EX_AREA_ORDER.indexOf('yunque'); if (i >= 0) EX_AREA_ORDER.splice(i, 1); }
    if (typeof Bestiary !== 'undefined') Bestiary._where = null;
    return w;
  },
  deepBeaten() { if (typeof G === 'undefined' || !G || !G.dungeon) return 0; return Object.values(DEEP_BOSS).filter(k => G.dungeon.bosses[k]).length; },
  allDeep() { return Heaven.deepBeaten() >= Object.keys(DEEP_BOSS).length; },
  bell() { return !!(typeof G !== 'undefined' && G && G.dungeon && G.dungeon.bosses.bellsoul); },
};
(function () {
  const wrap = (obj, k) => { if (!obj || typeof obj[k] !== 'function') return; Layers.wrapAny(obj, k, 'heaven/sync', (f) => function () { Heaven.sync(); return f.apply(this, arguments); }); };
  if (typeof Explore !== 'undefined') ['unlocked', 'begin', 'openAreas', 'deeperState', 'enter', 'bossFloor', 'areaEvents'].forEach(k => wrap(Explore, k));
  if (typeof Warp !== 'undefined') Object.keys(Warp).forEach(k => { if (typeof Warp[k] === 'function') wrap(Warp, k); });
  if (typeof Secrets !== 'undefined') {
    wrap(Secrets, 'newlyOpen');
    // 三周目以前不會聽到天闕的傳聞
    const hear0 = Layers.below('Secrets.hear', 'heaven', Secrets);
    Layers.add('Secrets.hear', 'heaven', function (rid) { if (rid === 'r_yunque' && Heaven.n() < 3) return null; return hear0.call(this, rid); }, Secrets);
    const give0 = Layers.below('Secrets.giveRumor', 'heaven', Secrets);
    Layers.add('Secrets.giveRumor', 'heaven', function (src) {
      if (Heaven.n() >= 3 || !G || (G.mapRumors && G.mapRumors.r_yunque)) return give0.call(this, src);
      G.mapRumors = G.mapRumors || {};
      G.mapRumors.r_yunque = -1;
      try { return give0.call(this, src); } finally { delete G.mapRumors.r_yunque; }
    }, Secrets);
  }
  if (typeof Bestiary !== 'undefined') {
    const ids0 = Layers.below('Bestiary.ids', 'heaven', Bestiary);
    Layers.add('Bestiary.ids', 'heaven', function () { Heaven.sync(); const out = ids0.call(this); return Heaven.n() >= 3 ? out : out.filter(k => !ENEMIES[k].c3); }, Bestiary);
    wrap(Bestiary, 'where');
  }
  if (typeof Collect !== 'undefined') {
    const it0 = Layers.below('Collect.items', 'heaven', Collect);
    Layers.add('Collect.items', 'heaven', function () {
      Heaven.sync();
      const out = it0.call(this);
      const B = G.bestiary || {};
      const beast = out.find(i => i.key === 'beast'), boss = out.find(i => i.key === 'boss');
      if (Heaven.n() < 3) { if (beast) { beast.total -= C3_ENEMIES.length; beast.have -= C3_ENEMIES.filter(k => B[k] && B[k].k > 0).length; } }
      else if (boss) { boss.total += C3_BOSSES.length; boss.have += C3_BOSSES.filter(k => G.dungeon.bosses[k]).length; }
      return out;
    }, Collect);
  }
})();
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI !== 'undefined' && UI.renderTop) { const rt0 = Layers.below('UI.renderTop', 'heaven', UI); Layers.add('UI.renderTop', 'heaven', function () { Heaven.sync(); return rt0.apply(this, arguments); }, UI); }
});
