// v20：三周目以後才有的內容
//   ・十座祕境各多一層「深層」，各有一隻新頭目（每隻都有自己的頭目特性）
//   ・新祕境「雲海天闕」（三層），頭目「無始鐘靈」——每輪重新開張時響起的那口鐘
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
  return [...lines, `（名聲 +200、九轉還魂丹 ×1${more.length ? '、' + more.join('、') : ''}${po ? `、魄 +${po}` : ''}・深層頭目 ${Heaven.deepBeaten()}/10）`,
    ...(heard ? ['頭目消散前，往上指了指：「鐘……在雲上……」——你們聽到了「雲海天闕」的傳聞！'] : [])];
};
Object.assign(ENEMIES, {
  // 雲海天闕的妖物
  cloudspirit: { name: '雲靈', spr: 'wisp', L: 170, tags: ['spirit'], c3: true, drop: ['cloudtea', 0.15], pal: { o: '#1a2a3a', a: '#e8f0ff', c: '#ffffff', e: '#60a0ff', w: '#ffffff' } },
  thunderroc: { name: '雷翼鵬', spr: 'bird', L: 172, tags: ['beast'], c3: true, atk: 1.1, drop: ['xiaegg', 0.12], pal: { o: '#0a0a1a', a: '#4a5a8a', b: '#2a3460', c: '#ffe060', e: '#fff8c0', w: '#c0d0ff', y: '#ffd040' } },
  skyguard: { name: '天闕守衛', spr: 'soldier', L: 176, tags: ['stone', 'spirit'], c3: true, def: 1.15, pal: { o: '#1a1408', a: '#e8d8a8', b: '#a08848', c: '#ffe8a0', e: '#60e0ff', y: '#c8b070' } },
  chimepuppet: { name: '鐘韻傀儡', spr: 'golem', L: 180, tags: ['stone'], c3: true, hp: 1.1, drop: ['moondew', 0.12], pal: { o: '#100c04', a: '#b89048', b: '#7a5a28', c: '#ffe8a0', e: '#ffffff' } },
  // 十座祕境的深層頭目
  emberwyrm: { name: '燼心地龍', spr: 'lizard', L: 150, tags: ['beast', 'fire'], boss: true, c3: true, mech: 'magma', hp: 1.6, def: 1.1, pal: { o: '#1a0400', a: '#c83a10', b: '#6a1a08', e: '#fff060', w: '#ffb060' },
    reward: deepReward('quarry', (x) => { x.item('firepepper', 3); x.stone(40); return ['火焰辣椒 ×3', '石材 +40']; }, ['地龍沉進熔爐，岩漿的心跳慢慢緩了下來。', '熔爐底部露出一塊燒得通紅的晶石——後山礦坑最深處的火，原來一直是牠在守著。']) },
  ferrylord: { name: '冥河擺渡人', spr: 'ghost', L: 160, tags: ['undead', 'spirit'], boss: true, c3: true, mech: 'soulferry', hp: 2, pal: { o: '#04080a', h: '#1a2a2a', w: '#c8e8e0', e: '#40ffc0', r: '#2a4a48', a: '#a0c8c0', b: '#709890' },
    reward: deepReward('tomb', (x) => { x.item('ginseng', 2); x.curio(null, true); return ['人參 ×2', '一件古玩']; }, ['擺渡人放下了船槳。「……這一船，渡不過去了嗎。」', '它把船頭那盞青燈交給你。燈火搖了搖，照出河對岸——那裡什麼都沒有，只有一片很安靜的光。']) },
  frostfox: { name: '霜尾狐后', spr: 'fox', L: 156, tags: ['spirit'], boss: true, c3: true, mech: 'illusion', hp: 1.85, pal: { o: '#0a1020', a: '#e8f4ff', e: '#60c0ff', w: '#ffffff' },
    reward: deepReward('fox', (x) => { x.item('lingzhi', 2); x.item('osmanthus', 2); return ['靈芝 ×2', '桂花 ×2']; }, ['千百個分身同時散成雪花。狐后的本體輕輕落在地上，九條尾巴收成一條。', '「青丘的雪，很久沒有人來看了。」她說完，化成一陣風，從你耳邊吹了過去。']) },
  tianshu: { name: '萬機天樞', spr: 'golem', L: 148, tags: ['stone'], boss: true, c3: true, mech: 'gearcore', hp: 1.6, def: 1.15, pal: { o: '#0c0a04', a: '#c8a048', b: '#7a6028', c: '#60f0ff', e: '#ffffff' },
    reward: deepReward('mech', (x) => { x.stone(60); const t = x.tool(); return ['石材 +60', t]; }, ['最後一個齒輪咔噠一聲停住。整座地宮的機關同時安靜下來，像是鬆了一口氣。', '天樞胸口的機匣裡，放著一張發黃的圖紙——上面畫的，是一間有兩層樓的客棧。']) },
  skyblade: { name: '天劍遺鋒', spr: 'soldier', L: 150, tags: ['spirit'], boss: true, c3: true, mech: 'swordwill', hp: 1.65, atk: 1.1, pal: { o: '#04060c', a: '#e0e8ff', b: '#6a7aa8', c: '#a0e0ff', e: '#ffffff', y: '#c0c8e0' },
    reward: deepReward('sword', (x) => { x.item('ginseng', 2); return ['人參 ×2', '古劍一柄（掛在客棧牆上）']; }, ['滿天劍意落回地面，插成一片沉默的劍林。', '劍林正中央那柄斷劍輕輕顫了一下，像是在向你點頭。從此以後，劍冢再也沒有劍鳴了。']) },
  meteorhound: { name: '隕星天狗', spr: 'dog', L: 158, tags: ['beast', 'spirit'], boss: true, c3: true, mech: 'meteor', hp: 1.8, atk: 1.1, pal: { o: '#0a0410', a: '#3a1a6a', b: '#20103a', e: '#ffd060', w: '#ffb0f0' },
    reward: deepReward('star', (x) => { x.item('osmanthus', 2); x.item('lingzhi', 2); return ['桂花 ×2', '靈芝 ×2']; }, ['天狗仰頭吞下最後一顆流星，蜷在斷岸邊睡著了。', '天河的水又開始流動。一顆很小的星星落進你手心，暖暖的，像一碗剛煮好的湯。']) },
  wargeneral: { name: '破陣鬼將', spr: 'soldier', L: 160, tags: ['undead'], boss: true, c3: true, mech: 'warcry', hp: 1.8, atk: 1.1, pal: { o: '#0a0404', a: '#5a1a10', b: '#2a0a08', c: '#ff6030', e: '#ff3020', y: '#8a6a48' },
    reward: deepReward('hulao', (x) => { x.money(3000); return ['3000 文']; }, ['戰鼓停了。鬼將拄著斷戟，望向千年前的那片戰場。', '「仗……打完了嗎？」它問。你點點頭。萬骨古陣的陰兵一個接一個卸下了甲，往關外走去。']) },
  luanbird: { name: '九霄鸞鳥', spr: 'bird', L: 156, tags: ['beast', 'spirit'], boss: true, c3: true, mech: 'nirvana', hp: 1.8, pal: { o: '#1a0810', a: '#ff9a50', b: '#c8402a', c: '#ffe060', e: '#401040', w: '#fff0c0', y: '#ffd040' },
    reward: deepReward('xia', (x) => { x.item('xiapeach', 2); x.item('moondew', 2); return ['流霞蟠桃 ×2', '瑤池月露 ×2']; }, ['鸞鳥收起火焰般的翅膀，落在瑤闕的屋簷上，鳴叫了一聲。', '整座仙島的霞光都亮了一瞬間——那聲鳴叫，聽起來像是在說「謝謝」。']) },
  deepwhale: { name: '沉淵古鯨', spr: 'lizard', L: 154, tags: ['beast'], boss: true, c3: true, mech: 'pressure', hp: 1.75, def: 1.05, pal: { o: '#02060c', a: '#1a3050', b: '#0a1830', e: '#a0f0ff', w: '#60a0c0' },
    reward: deepReward('guixu', (x) => { x.item('guibei', 2); x.item('icecod', 2); return ['歸墟玄貝 ×2', '沉海冰鱈 ×2']; }, ['古鯨長長地吐出一口氣，海眼底下的水壓一下子鬆開了。', '牠緩緩游向更深的黑暗，尾巴輕輕一擺——燈塔的光，第一次照到了海底。']) },
  wuxiang: { name: '無相鏡主', spr: 'ghost', L: 160, tags: ['spirit'], boss: true, c3: true, mirror: true, mech: 'voidmirror', hp: 1.8, atk: 1.1, pal: { o: '#08080c', h: '#e0e0f0', w: '#ffffff', e: '#202030', r: '#a0a0c0', a: '#f0f0ff', b: '#c8c8e0' },
    reward: deepReward('jing', (x) => { x.item('huiguang', 2); x.item('jinghua', 2); return ['迴光果 ×2', '鏡花瓣 ×2']; }, ['鏡主的臉上第一次出現了表情——是你的表情。', '「原來，沒有『如果』的人，是這個樣子。」鏡子碎成一地月光，再也拼不回去了。']) },
  bellsoul: { name: '無始鐘靈', spr: 'ghost', L: 162, tags: ['spirit'], boss: true, c3: true, mech: 'bell', hp: 1.85, atk: 1.1, pal: { o: '#100a00', h: '#5a4010', w: '#fff4d0', e: '#ff9020', r: '#a07020', a: '#ffe8a0', b: '#d8b060' },
    reward: (x) => {
      x.flag('bellStopped', true); x.rep(300); x.potion('elixir', 2); x.item('cloudtea', 3); x.item('moondew', 2);
      const po = typeof Soul !== 'undefined' ? Soul.give(50) : 0;
      return ['鐘靈最後一次撞響了那口鐘。鐘聲很輕，像是有人在很遠的地方說了一聲「歡迎光臨」。', '鐘不響了。雲海靜了下來，天闕的門一扇一扇打開——門後是一間又一間的客棧，每一間都亮著燈。', '你忽然明白了：每一輪重新開張的時候，響起的就是這口鐘。從今以後，雲來客棧的日子，就由你自己往下過。',
        `（名聲 +300、九轉還魂丹 ×2、雲頂仙茶 ×3、瑤池月露 ×2${po ? `、魄 +${po}` : ''}）`];
    } },
});

// ---------------- 新頭目特性（全部走 explore.js 的 hit／atkMul／end／heavy／st 掛勾） ----------------
const C3M = {
  r() { return Explore.run; },
  burn(b, k, text) {   // 回合結束時的全隊傷害（不會直接打倒隊伍）
    const r = Explore.run;
    const dmg = Math.max(1, Math.round(Explore.mitigate(b.atk * k, b, b.tags)));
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
    tip: '熔岩甲殼讓物理傷害 -50%（「破招」只剩 -25%；術法、劍氣不受影響）；破防技能能敲碎甲殼兩回合。每三回合地心噴發一次，灼傷全隊（被定身的那回合不會噴發）。帶術法、破防與定身的夥伴。',
    hit: (b, dmg, o, brk) => (!o.mag && !o.qi && !o.broken && !b.broken) ? dmg * (brk ? 0.75 : 0.5) : dmg,
    end: (b, stunned) => {
      if (b.broken && b.round - b.brokenAt >= 2) { b.broken = false; Explore.log(`岩漿又爬回${b.name}身上，熔甲重新凝固！`, 'boss'); }
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了——地心的噴發硬生生被壓了回去！`, 'good'); return; }
      C3M.burn(b, 0.9, `地心噴發！滾燙的岩漿濺了一身，綜合體力 -%n。`);
    },
    st: (b) => `${b.broken ? '熔甲已碎！' : '熔甲完好（物理難傷）'}・🌋 第 ${Math.ceil(b.round / 3) * 3} 回合噴發`,
  },
  soulferry: {
    name: '渡魂青燈',
    tip: '每回合吸取亡魂，回復 6% 體力（剋制亡者的技能打中、或被定身的那一回合不會回復）。蓄力重擊會把一名沒防禦的隊員「渡」到對岸——下回合無法行動。帶雷法、符咒等剋制亡者的夥伴，再加上定身。',
    end: (b, stunned) => {
      if (b.holy || stunned || b.hp >= b.hpMax) return;
      const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * 0.06));
      b.hp += n; Explore.floatEnemy('+' + n, '#60ffc0');
      Explore.log(`青燈一晃，${b.name}吸入河上的亡魂，體力回復 ${n}。`, 'boss');
    },
    heavy: (b, r) => C3M.charm(b, r, '青燈照到%s身上——%s的魂被渡到了對岸，愣在原地！'),
    st: (b) => '🏮 渡魂（剋制亡者／定身可止）',
  },
  illusion: {
    name: '千幻狐影',
    tip: '身邊繞著三個幻影分身：物理攻擊會先打在分身上（只剩一成傷害）並打散一個；術法與劍氣直接打中本體。每三回合重新化出三個分身（被定身的那回合化不出來）。多帶術法，或用「破招」——破招打中分身也有三成傷害。',
    hit: (b, dmg, o, brk) => {
      if (b.clones == null) b.clones = 3;
      if (b.clones > 0 && C3M.phys(o)) { b.clones--; Explore.floatEnemy('幻', '#c8e8ff'); if (!b.clones) Explore.log(`${b.name}的分身全散了——本體露出來了！`, 'good'); return dmg * (brk ? 0.3 : 0.1); }
      return dmg;
    },
    end: (b, stunned) => {
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了，化不出新的分身！`, 'good'); return; }
      b.clones = 3; Explore.log(`雪霧一捲，${b.name}身邊又多了三個分身！`, 'boss');
    },
    st: (b) => `🦊 分身 ×${b.clones == null ? 3 : b.clones}`,
  },
  gearcore: {
    name: '天樞齒輪',
    tip: '身上嵌著四個齒輪：每個齒輪讓它受到的傷害 -10%（「破招」-6%）、攻擊 +5%。破防技能打中會卸下兩個齒輪，被定身會卡掉一個；每四回合重新裝上一個。用「破招」與破防技能把齒輪拆光。',
    hit: (b, dmg, o, brk) => {
      if (b.gears == null) b.gears = 4;
      const out = dmg * (1 - (brk ? 0.06 : 0.10) * b.gears);
      if (o.broken && b.gears > 0) { b.gears = Math.max(0, b.gears - 2); Explore.log(`喀啦——${b.name}的齒輪被敲掉了兩個！（剩 ${b.gears} 個）`, 'good'); }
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
    tip: '身周劍意縱橫：受到物理攻擊時，會把 20% 的傷害反震回隊伍（術法、劍氣不會）。每三回合凝聚一次劍意，下一擊攻擊力 ×1.6——被定身就會打散。用「堅守」或護體技能扛住，術法夥伴主攻，留著定身技能打散劍意。',
    hit: (b, dmg, o) => {
      if (C3M.phys(o) && b.hp > 0) { const r = Explore.run, back = Math.max(1, Math.round(Math.max(1, dmg) * 0.2 * Explore.tactic().taken)); r.pool -= back; b.lastReflect = back; }
      return dmg;
    },
    atkMul: (b) => b.focus ? 1.6 : 1,
    end: (b, stunned) => {
      if (b.focus) { if (stunned) Explore.log(`${b.name}被定住——凝聚的劍意散了！`, 'good'); b.focus = false; }
      if (b.round % 3 === 0 && !stunned) { b.focus = true; Explore.log(`萬千劍意朝${b.name}匯聚而去——下一擊會非常重！`, 'boss'); }
    },
    st: (b) => b.focus ? '⚔ 劍意凝聚！（下一擊 ×1.6）' : '⚔ 劍意反震（物理）',
  },
  meteor: {
    name: '流星墜雨',
    tip: '每回合結束時降下流星雨，灼傷全隊（攻擊力三成；被定身的那一回合不會降下）。蓄力重擊挾著星火，讓一名沒防禦的隊員下回合無法行動。備足回復技能與藥品，多帶定身。',
    end: (b, stunned) => {
      if (stunned) { Explore.log(`${b.name}被定住了，天上的流星停在半空中。`, 'good'); return; }
      C3M.burn(b, 0.3, `流星雨落下，綜合體力 -%n。`);
    },
    heavy: (b, r) => C3M.charm(b, r, '星火燒到了%s身上——%s眼冒金星，動彈不得！'),
    st: () => '☄ 流星雨（定身可停）',
  },
  warcry: {
    name: '戰鼓催魂',
    tip: '戰鼓每回合擂響一聲：攻擊 +10%、受到的傷害 -3%（最多十層）。被定身會讓鼓聲亂掉、層數減半；剋制亡者的技能打中也會震散兩層。用「猛攻」速戰速決，帶定身與剋制亡者的技能。',
    hit: (b, dmg, o) => {
      const d = b.drum || 0;
      if (o.holy && d > 0) { b.drum = Math.max(0, d - 2); Explore.log(`鼓面被震破了一角——戰鼓少了兩層！（${b.drum} 層）`, 'good'); }
      return dmg * (1 - 0.03 * d);
    },
    atkMul: (b) => 1 + 0.1 * (b.drum || 0),
    end: (b, stunned) => {
      if (stunned) { if (b.drum) { b.drum = Math.floor(b.drum / 2); Explore.log(`${b.name}被定住了，鼓點一亂——戰鼓剩 ${b.drum} 層。`, 'good'); } return; }
      if ((b.drum || 0) >= 10) return;
      b.drum = (b.drum || 0) + 1;
      if (b.drum % 3 === 0) Explore.log(`咚、咚、咚——戰鼓已經擂到 ${b.drum} 層，${b.name}殺氣騰騰！`, 'boss');
    },
    st: (b) => `🥁 戰鼓 ${b.drum || 0}/10 層`,
  },
  nirvana: {
    name: '九霄涅槃',
    tip: '鸞羽隨晝夜流轉：單數回合物理難傷、雙數回合術法難傷（-50%；劍氣不受影響，「破招」只剩 -30%）。體力第一次掉到三成以下時會浴火重生，回復 25% 體力——在那一回合把它定身就能打斷。',
    hit: (b, dmg, o, brk) => {
      if (o.qi) return dmg;
      const day = b.round % 2 === 1;
      if (day ? !o.mag : o.mag) return dmg * (brk ? 0.7 : 0.5);
      return dmg;
    },
    end: (b, stunned) => {
      if (b.reborn || b.hp >= b.hpMax * 0.3) return;
      b.reborn = true;
      if (stunned) { Explore.log(`${b.name}想浴火重生，卻被定住了——火焰熄滅了！`, 'good'); return; }
      const n = Math.round(b.hpMax * 0.25);
      b.hp = Math.min(b.hpMax, b.hp + n); Explore.floatEnemy('+' + n, '#ffb040');
      Explore.log(`${b.name}全身燃起烈火——浴火重生了！（體力 +${n}）`, 'boss');
    },
    st: (b) => `${b.round % 2 === 1 ? '☀ 物理難傷' : '🌙 術法難傷'}${b.reborn ? '' : '・🔥 尚未涅槃'}`,
  },
  pressure: {
    name: '深淵潮壓',
    tip: '海底的水壓一層層壓下來：每回合潮壓 +1，頭目攻擊 +8%，全隊還會額外流失體力（攻擊力 6% × 層數）。把它定身，潮壓才會退去一半。古鯨皮厚，物理傷害 -25%。帶定身、回復與術法。',
    hit: (b, dmg, o, brk) => (!o.mag && !o.qi) ? dmg * (brk ? 0.85 : 0.75) : dmg,
    atkMul: (b) => 1 + 0.08 * (b.press || 0),
    end: (b, stunned) => {
      if (stunned) { if (b.press) { b.press = Math.floor(b.press / 2); Explore.log(`${b.name}被定住，潮壓退了一半。（${b.press} 層）`, 'good'); } return; }
      b.press = (b.press || 0) + 1;
      const r = Explore.run, n = Math.max(1, Math.round(b.atk * 0.06 * b.press));
      r.pool = Math.max(1, r.pool - n);
      Explore.log(`深淵的水壓又重了一層（${b.press} 層），綜合體力 -${n}。`, b.press % 3 === 0 ? 'boss' : 'dim');
    },
    st: (b) => `🌊 潮壓 ${b.press || 0} 層`,
  },
  voidmirror: {
    name: '無相映照',
    tip: '鏡主與它身邊的影子都是鏡子（鏡壁：群體攻擊無效）。它會記住這一回合最痛的那一擊，下一回合結束時，把其中四成照回隊伍——在那一回合把它定身，照回去的光就會碎掉。蓄力重擊會讓一名沒防禦的隊員看見「沒有選擇的自己」，下回合無法行動。',
    hit: (b, dmg) => { b.maxHit = Math.max(b.maxHit || 0, Math.round(dmg)); return dmg; },
    end: (b, stunned) => {
      const r = Explore.run;
      if (b.stored) {
        if (stunned) Explore.log(`${b.name}被定住了，映著的那一擊碎成了光點。`, 'good');
        else { const n = Math.max(1, Math.round(b.stored * 0.4)); r.pool = Math.max(1, r.pool - n); Explore.log(`鏡面一閃——${b.name}把你們的那一擊照了回來，綜合體力 -${n}！`, 'hurt'); }
      }
      b.stored = b.maxHit || 0; b.maxHit = 0;
    },
    heavy: (b, r) => C3M.charm(b, r, '鏡中映出了「沒有選擇的%s」——%s愣住了！'),
    st: (b) => b.stored ? `🪞 映著 ${b.stored} 點（下回合照回四成）` : '🪞 無相',
  },
  bell: {
    name: '無始鐘鳴',
    tip: '每三回合鐘聲響起：鐘靈罩上一層「鐘罩」，吸收相當於最大體力 12% 的傷害，攻擊也 +8%（鐘聲越響越強）。破防技能能一擊震碎鐘罩，被定身的那一回合鐘不會響。它的蓄力重擊挾著時光的餘震，打完還會再震全隊一次。',
    hit: (b, dmg, o) => {
      if (!b.shield) return dmg;
      if (o.broken) { b.shield = 0; Explore.log(`噹——鐘罩被一擊震碎了！`, 'good'); return dmg; }
      const a = Math.min(b.shield, dmg); b.shield -= a;
      if (!b.shield) Explore.log(`鐘罩撐不住，碎了！`, 'good');
      return Math.max(0, dmg - a);
    },
    atkMul: (b) => 1 + 0.08 * (b.tolls || 0),
    end: (b, stunned) => {
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了——這一聲鐘沒有響。`, 'good'); return; }
      b.tolls = (b.tolls || 0) + 1; b.shield = Math.round(b.hpMax * 0.12);
      Explore.log(`噹————第 ${b.tolls} 聲鐘響。${b.name}罩上了一層金色的鐘罩！`, 'boss');
    },
    heavy: (b, r) => { C3M.burn(b, 0.4, '時光的餘震一圈圈盪開，綜合體力再 -%n。'); },
    st: (b) => `🔔 鐘響 ${b.tolls || 0} 聲${b.shield ? `・鐘罩 ${b.shield}` : ''}`,
  },
});

// ---------------- 深層樓層（三周目才接上） ----------------
const DEEP = {
  quarry: { id: 'q6', name: '地心熔爐', lv: 100, cost: 30, nodes: 3, c3: true, desc: '熔岩深淵再往下，地底深處藏著一座天然的熔爐。岩漿一漲一落，像一顆巨大的心在跳。',
    loot: [{ k: 'stone', p: 0.5, n: [6, 12] }, { k: 'item', id: 'firepepper', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'crystal', p: 0.2 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['lavalizard', 142], ['emberling', 144], ['crystalgolem', 146]], special: { 3: 'boss_q6' } },
  tomb: { id: 'g7', name: '黃泉渡口', lv: 100, cost: 34, nodes: 3, c3: true, desc: '將軍墳堂底下有一條地下河，河邊停著一艘沒有船夫的渡船，船頭掛著一盞青燈。',
    loot: [{ k: 'curio', id: 'vase', p: 0.3 }, { k: 'item', id: 'ginseng', p: 0.25, n: [1, 1] }, { k: 'money', p: 0.35, n: [150, 300] }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['zgeneral', 144], ['wraith', 146], ['boneknight', 148]], special: { 3: 'boss_g7' } },
  fox: { id: 'f6', name: '千狐雪境', lv: 100, cost: 34, nodes: 3, c3: true, desc: '青丘祭壇後面，一條雪白的小路通往終年下雪的林子。雪地上的腳印，每一個都是狐狸的。',
    loot: [{ k: 'item', id: 'lingzhi', p: 0.3, n: [1, 1] }, { k: 'item', id: 'osmanthus', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['phantom', 146], ['foxguard', 148], ['redfox', 146]], special: { 3: 'boss_f6' } },
  mech: { id: 'y4', name: '天樞機巢', lv: 102, cost: 32, nodes: 3, c3: true, desc: '偃師工坊的地板底下，還有一層。成千上萬的齒輪咬在一起，轉動的聲音像潮水。',
    loot: [{ k: 'stone', p: 0.45, n: [8, 14] }, { k: 'tool', p: 0.16 }, { k: 'curio', id: 'inkstone', p: 0.2 }, { k: 'money', p: 0.3, n: [150, 300] }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['puppet', 148], ['mechbird', 150], ['cograt', 146]], special: { 3: 'boss_y4' } },
  sword: { id: 'j4', name: '斷劍天淵', lv: 103, cost: 34, nodes: 3, c3: true, desc: '劍心崖的裂縫底下是一片看不到底的深淵，斷掉的劍浮在半空中，全都指著同一個方向。',
    loot: [{ k: 'curio', id: 'scrollart', p: 0.25 }, { k: 'item', id: 'ginseng', p: 0.25, n: [1, 1] }, { k: 'tool', p: 0.14 }, { k: 'money', p: 0.3, n: [150, 300] }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['swordghost', 150], ['swordslave', 152], ['swordwisp', 150]], special: { 3: 'boss_j4' } },
  star: { id: 'x4', name: '天河斷岸', lv: 103, cost: 34, nodes: 3, c3: true, desc: '摘星台頂上再往上走，竟然走到了天河邊。河岸斷了一截，流星一顆一顆從缺口掉下去。',
    loot: [{ k: 'item', id: 'osmanthus', p: 0.3, n: [1, 2] }, { k: 'item', id: 'lingzhi', p: 0.25, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'pill', p: 0.12, n: [1, 1] }],
    enemies: [['starfox', 150], ['meteorgolem', 152], ['jaderabbit', 150]], special: { 3: 'boss_x4' } },
  hulao: { id: 'h4', name: '萬骨古陣', lv: 105, cost: 36, nodes: 3, c3: true, desc: '白門樓背後是一片古戰場，陰兵還擺著千年前的陣勢。陣中央，一面破鼓自己在響。',
    loot: [{ k: 'curio', id: 'tiger', p: 0.2 }, { k: 'money', p: 0.4, n: [200, 400] }, { k: 'tool', p: 0.14 }, { k: 'potion', id: 'pill', p: 0.14, n: [1, 1] }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }],
    enemies: [['banneret', 154], ['warhorse', 154], ['oldsoldier', 152]], special: { 3: 'boss_h4' } },
  xia: { id: 'w4', name: '九霄瑤闕', lv: 105, cost: 36, nodes: 3, c3: true, desc: '瑤池的水倒映著一座雲上的宮闕。踩著水裡的倒影往上走，就真的走進了那座宮闕。',
    loot: [{ k: 'item', id: 'xiapeach', p: 0.3, n: [1, 1] }, { k: 'item', id: 'moondew', p: 0.25, n: [1, 1] }, { k: 'item', id: 'jadeshroom', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }],
    enemies: [['xiawisp', 156], ['jadegolem', 158], ['xiacrane', 156]], special: { 3: 'boss_w4' } },
  guixu: { id: 'gx4', name: '海眼之底', lv: 107, cost: 40, nodes: 3, c3: true, desc: '漩渦的最底下，海水重得像鐵。燈塔的光照不到這裡，只有一隻比山還大的眼睛，在黑暗裡慢慢眨了一下。',
    loot: [{ k: 'item', id: 'guibei', p: 0.3, n: [1, 1] }, { k: 'item', id: 'icecod', p: 0.25, n: [1, 1] }, { k: 'item', id: 'dragonkelp', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }],
    enemies: [['lanternfish', 160], ['swirljelly', 160], ['wreckbone', 158]], special: { 3: 'boss_gx4' } },
  jing: { id: 'jy4', name: '無鏡之境', lv: 108, cost: 42, nodes: 3, c3: true, desc: '千悔之間的巨鏡後面，是一片白茫茫的地方。沒有鏡子，也沒有影子——連你自己的影子都不見了。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 1] }, { k: 'item', id: 'shuiyue', p: 0.25, n: [1, 1] }, { k: 'item', id: 'jinghua', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }],
    enemies: [['echopuppet', 164], ['regretwisp', 162], ['shadowblade', 164]], special: { 3: 'boss_jy4' } },
};
const DEEP_BOSS = { quarry: 'emberwyrm', tomb: 'ferrylord', fox: 'frostfox', mech: 'tianshu', sword: 'skyblade', star: 'meteorhound', hulao: 'wargeneral', xia: 'luanbird', guixu: 'deepwhale', jing: 'wuxiang' };
const YUNQUE = { name: '雲海天闕', icon: 'cloudtea', secret: true, c3: true, gain: '雲上奇材、魄、寶物', desc: '雲海之上有一座天闕，傳說闕頂掛著一口鐘。鐘響一次，天下的客棧就重新開張一次。', floors: [
  { id: 'yq1', name: '雲階千級', lv: 104, cost: 36, nodes: 3, ambush: 0.25, c3: true, desc: '一道白玉階梯從雲海裡長出來，一級一級往上，看不到盡頭。每一級台階上，都刻著一間客棧的名字。',
    loot: [{ k: 'item', id: 'cloudtea', p: 0.35, n: [1, 2] }, { k: 'item', id: 'moondew', p: 0.2, n: [1, 1] }, { k: 'money', p: 0.35, n: [200, 400] }, { k: 'curio', id: 'jadepend', p: 0.2 }, { k: 'potion', id: 'pill', p: 0.15, n: [1, 1] }],
    enemies: [['cloudspirit', 170], ['thunderroc', 172]], special: { 2: 'yq_steps' } },
  { id: 'yq2', name: '九霄雷閣', lv: 106, cost: 40, nodes: 3, c3: true, desc: '階梯盡頭是一座懸在雷雲裡的樓閣，每一根柱子上都纏著閃電。樓裡的帳簿，記著每一輪的生意。',
    loot: [{ k: 'item', id: 'xiaegg', p: 0.25, n: [1, 1] }, { k: 'item', id: 'cloudtea', p: 0.3, n: [1, 1] }, { k: 'tool', p: 0.14 }, { k: 'curio', id: 'scrollart', p: 0.2 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }],
    enemies: [['thunderroc', 174], ['skyguard', 176]], special: { 3: 'yq_ledger' } },
  { id: 'yq3', name: '無始鐘樓', lv: 109, cost: 44, nodes: 3, c3: true, desc: '雲海最高的地方，一座鐘樓靜靜地立著。樓上那口鐘比客棧還大，鐘面上密密麻麻刻著日期——每一個，都是某一輪開張的第一天。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 1] }, { k: 'item', id: 'huiguang', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.08 }, { k: 'tool', p: 0.14 }, { k: 'potion', id: 'elixir', p: 0.05, n: [1, 1] }],
    enemies: [['skyguard', 178], ['chimepuppet', 180]], special: { 3: 'boss_yq3' } },
] };

// ---------------- 事件 ----------------
Object.assign(EX_EVENTS, {
  boss_q6: { boss: 'emberwyrm', cond: (x) => !x.boss('emberwyrm'), make: bossEvent('emberwyrm', '熔爐中央的岩漿忽然隆起——一條全身燃著火的地龍探出頭來，牠每呼吸一次，整座熔爐就跟著跳一下。') },
  boss_g7: { boss: 'ferrylord', cond: (x) => !x.boss('ferrylord'), make: bossEvent('ferrylord', '渡船無聲無息地靠了岸。船尾站著一個撐篙的影子，青燈照不到它的臉。「客官，要過河嗎？」') },
  boss_f6: { boss: 'frostfox', cond: (x) => !x.boss('frostfox'), make: bossEvent('frostfox', '雪停了。林子深處走出一隻雪白的狐狸，九條尾巴在身後展開，每一條尾巴尖上都站著一個一模一樣的她。') },
  boss_y4: { boss: 'tianshu', cond: (x) => !x.boss('tianshu'), make: bossEvent('tianshu', '所有的齒輪同時停了一拍。機巢正中央，一座由千萬個機關拼成的巨人慢慢站了起來，胸口的齒輪亮起青光。') },
  boss_j4: { boss: 'skyblade', cond: (x) => !x.boss('skyblade'), make: bossEvent('skyblade', '浮在空中的斷劍一齊轉了過來，指向你們。劍光聚成一道人影——它沒有臉，只有一身縱橫交錯的劍意。') },
  boss_x4: { boss: 'meteorhound', cond: (x) => !x.boss('meteorhound'), make: bossEvent('meteorhound', '斷岸邊趴著一隻比房子還大的黑犬，嘴裡叼著一顆還在燃燒的流星。牠看見你們，把流星吞了下去——天上又掉下一顆。') },
  boss_h4: { boss: 'wargeneral', cond: (x) => !x.boss('wargeneral'), make: bossEvent('wargeneral', '破鼓越擂越響。陰兵的陣勢裂開一條路，一員披著殘甲的鬼將策馬而出，斷戟一指：「來將通名！」') },
  boss_w4: { boss: 'luanbird', cond: (x) => !x.boss('luanbird'), make: bossEvent('luanbird', '瑤闕的屋頂上，一隻渾身燃著霞火的鸞鳥展開翅膀，天空瞬間從白天變成黃昏，又從黃昏變成白天。') },
  boss_gx4: { boss: 'deepwhale', cond: (x) => !x.boss('deepwhale'), make: bossEvent('deepwhale', '那隻巨大的眼睛又眨了一下。這一次，你們看清楚了——那是一頭古鯨，牠只要翻個身，整片海都要跟著倒過來。') },
  boss_jy4: { boss: 'wuxiang', cond: (x) => !x.boss('wuxiang'), make: bossEvent('wuxiang', '白茫茫的地上站著一個人，沒有臉，沒有影子。它朝你走過來，每走一步，就更像你一點。') },
  boss_yq3: { boss: 'bellsoul', cond: (x) => !x.boss('bellsoul'), make: bossEvent('bellsoul', '鐘自己晃了一下，發出一聲很低很低的嗡鳴。鐘裡飄出一個金色的影子，手裡握著撞鐘的木杵：「又到開張的時候了。」') },
  yq_steps: { once: true, make: (x) => ({
    title: '刻著客棧名字的台階', text: '台階上刻著的客棧名字，你一個也沒聽過。可是走著走著，你看見了一級很新的台階，上面刻著：「雲來客棧」，後面還空著好多格。',
    choices: [
      { text: '在空格上刻下今天的日子', fn: () => { x.exp(120); x.rep(60); return '你用小刀在石頭上刻下今天的日子。石頭很硬，可是字刻上去之後，好像在發光。（經驗 +120、名聲 +60）'; } },
      { text: '數一數前面刻了幾格', fn: () => { x.money(500); x.stamina(15); return '你數到第一百二十七格就放棄了。台階縫裡卡著一袋不知道誰留下的錢。（500 文、體力 +15）'; } },
    ] }) },
  yq_ledger: { once: true, make: (x) => ({
    title: '天上的帳簿', text: '樓閣裡堆滿了帳簿，每一本封面上都寫著一間客棧的名字。最上面那本，是「雲來客棧」——翻開來，每一輪的流水帳都在上面，連你哪天多送了一碗湯都記得清清楚楚。',
    choices: [
      { text: '翻到最新的一頁', fn: () => { x.exp(150); if (typeof Soul !== 'undefined') Soul.give(20); return '最新的一頁還是空白的，只在最上面寫著一行字：「這一輪，由掌櫃自己寫。」（經驗 +150、魄 +20）'; } },
      { text: '讓懂帳的人看看（口才 ≥ 90）', req: () => x.attr('charm') >= 90, reqText: '需要口才 ≥ 90 的人同行', fn: () => { x.money(2000); x.rep(80); return '「這筆帳，天上算錯了！」帳房先生模樣的雲靈慌慌張張地補了一筆錢給你們。（2000 文、名聲 +80）'; } },
    ] }) },
  deep_echo: { floors: ['q6', 'g7', 'f6', 'y4', 'j4', 'x4', 'h4', 'w4', 'gx4', 'jy4'], weight: 6, make: (x) => ({
    title: '深層的回聲', text: '這麼深的地方，竟然聽得見客棧的聲音——碗筷相碰、有人在喊「小二，上菜！」。回頭一看，什麼也沒有。',
    choices: [
      { text: '循著聲音走一段', fn: () => { x.stamina(25); x.exp(60); return '聲音停了。不知道為什麼，大家都覺得肚子沒那麼餓了。（體力 +25、經驗 +60）'; } },
      { text: '不理它，繼續往前', fn: () => { const t = x.treasure(); return `你們繞開了那片聲音，在岩縫裡找到了${t}。`; } },
    ] }) },
  yq_wind: { floors: ['yq1', 'yq2', 'yq3'], weight: 6, make: (x) => ({
    title: '雲上的風', text: '一陣風從雲海底下吹上來，帶著人間的味道——炊煙、桂花、剛出爐的包子。',
    choices: [
      { text: '深深吸一口', fn: () => { x.stamina(30); return '人間的味道。原來從這麼高的地方，也聞得到。（體力 +30）'; } },
      { text: '順著風往下看', fn: () => { x.aff(4); x.exp(80); return '雲縫裡，桃溪鎮小小的，雲來客棧的燈籠亮著。大家都笑了。（同行夥伴好感 +4、經驗 +80）'; } },
    ] }) },
});

// ---------------- 圖鑑、台詞、掉落表 ----------------
Object.assign(BESTIARY_INFO, {
  cloudspirit: '雲海裡長出來的小精怪，摸起來軟軟涼涼的。牠們最喜歡跟著有炊煙的地方飄。',
  thunderroc: '在雷雲裡築巢的大鵬，羽毛一抖就是一道閃電。據說牠們的蛋，蒸起來比雲還鬆軟。',
  skyguard: '守著天闕大門的石像，盔甲上的金漆是天上的陽光一層層曬出來的。它們不讓還沒準備好的人上樓。',
  chimepuppet: '用鐘的碎片拼成的傀儡，走路的時候會發出叮叮噹噹的聲音。它們一直在等那口鐘再響一次。',
  emberwyrm: '盤在地心熔爐裡的地龍。後山礦坑所有的火，都是從牠的心跳裡流出來的。',
  ferrylord: '黃泉渡口的擺渡人，渡了幾千年的亡魂，自己卻始終過不了河。',
  frostfox: '青丘雪境的狐后，傳說她的九條尾巴是九場沒有融化的雪。',
  tianshu: '偃師留下的最後一件作品，由千萬個機關拼成。它守著地宮，等一個永遠不會回來的主人。',
  skyblade: '天下所有斷掉的劍，劍意最後都流到了這裡，聚成一道沒有臉的人影。',
  meteorhound: '專吃流星的天狗。牠吃下一顆，天上就掉下一顆——所以天河的岸才會斷。',
  wargeneral: '千年前那場大戰裡，最後一個沒聽到鳴金收兵的將軍。',
  luanbird: '九霄瑤闕的鸞鳥，每一千年浴火一次。牠飛過的地方，天空會在白天與黃昏之間來回。',
  deepwhale: '沉在歸墟最底下的古鯨。傳說海眼不是一個洞，是牠張開的嘴。',
  wuxiang: '鏡淵最深處那面鏡子的主人。它沒有自己的臉，只能借看著它的人的臉。',
  bellsoul: '雲海天闕那口大鐘的鐘靈。每一輪重新開張的時候，都是它撞響了鐘——它以為，這樣大家就能一直重來，不必說再見。',
});
Object.assign(MONSTER_TALK, {
  emberwyrm: { enc: ['……誰……在敲……我的……心……'], start: ['熔爐……不能……冷掉……'], hurt: ['好燙……不，是你們……'], low: ['火……要熄了嗎……'], charge: ['——噴——發——'], die: ['……地底下……好安靜……'] },
  ferrylord: { enc: ['客官，要過河嗎？'], start: ['船錢，就用你的魂來付吧。'], hurt: ['這一船……好重……'], low: ['對岸……到底有什麼……'], charge: ['上船吧。'], die: ['……原來，不用過河……也可以……'] },
  frostfox: { enc: ['哪一個才是本宮呢？'], start: ['猜錯了，就留在雪裡吧。'], hurt: ['……猜中了一個。'], low: ['雪……要融了……'], charge: ['九尾——齊開。'], die: ['好久……沒有人陪我看雪了……'] },
  tianshu: { enc: ['偵測到：入侵者。'], start: ['執行：守護指令。主人……還沒回來。'], hurt: ['齒輪……損壞……'], low: ['主人……您在哪裡……'], charge: ['全機關……運轉。'], die: ['指令……結束。……可以……休息了嗎……'] },
  skyblade: { enc: ['……'], start: ['……（萬劍齊鳴）'], hurt: ['……好劍。'], low: ['……'], charge: ['——萬劍朝宗。'], die: ['……此劍，可以歸鞘了。'] },
  meteorhound: { enc: ['嗷嗚——！'], start: ['（牠舔了舔嘴邊的星火）'], hurt: ['嗚……'], low: ['嗷……'], charge: ['（天上的星星在顫抖）'], die: ['……嗚。（牠把最後一顆流星吐了出來）'] },
  wargeneral: { enc: ['來將通名！'], start: ['擂鼓！列陣！'], hurt: ['好！再來！'], low: ['援軍……援軍何在……'], charge: ['全軍——突擊！'], die: ['……鳴金……收兵……'] },
  luanbird: { enc: ['（一聲清亮的鳴叫，天色變了）'], start: ['（霞火在牠羽毛上流轉）'], hurt: ['（鸞鳥抖落一片火羽）'], low: ['（火焰從牠身上燃起）'], charge: ['（天空同時出現了太陽和月亮）'], die: ['（牠輕輕地鳴叫了一聲，像在道謝）'] },
  deepwhale: { enc: ['…………（海水在震動）'], start: ['……小……東……西……'], hurt: ['……癢……'], low: ['……燈……好……亮……'], charge: ['…………（整片海都在往下沉）'], die: ['……謝……謝……'] },
  wuxiang: { enc: ['你的臉，借我用一下。'], start: ['沒有「如果」的人，長什麼樣子呢？'], hurt: ['……為什麼你不後悔？'], low: ['原來……這就是……'], charge: ['看看你沒有選的那條路。'], die: ['……謝謝你的臉。很好看。'] },
  bellsoul: { enc: ['又到開張的時候了。'], start: ['讓我再撞一次鐘吧。這樣大家都能重來。'], hurt: ['你……不想重來嗎？'], low: ['可是，重來的話……就不用說再見了啊……'], charge: ['噹————'], die: ['……原來，說了再見，日子也會繼續啊。'] },
  cloudspirit: { die: ['（噗——散成了一朵小雲）'] },
  skyguard: { enc: ['未經允許，不得上樓。'], die: ['……請上樓。'] },
});
Object.assign(BOSS_LOOT, {
  emberwyrm: () => ['火焰辣椒 ×3', '石材 +40', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  ferrylord: () => ['人參 ×2', '古玩', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  frostfox: () => ['靈芝 ×2', '桂花 ×2', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  tianshu: () => ['石材 +60', '道具', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  skyblade: () => ['人參 ×2', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  meteorhound: () => ['桂花 ×2', '靈芝 ×2', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  wargeneral: () => ['3000 文', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  luanbird: () => ['流霞蟠桃 ×2', '瑤池月露 ×2', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  deepwhale: () => ['歸墟玄貝 ×2', '沉海冰鱈 ×2', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  wuxiang: () => ['迴光果 ×2', '鏡花瓣 ×2', '九轉還魂丹 ×1', '魄 +30', '名聲 +200'],
  bellsoul: () => ['雲頂仙茶 ×3', '瑤池月露 ×2', '九轉還魂丹 ×2', '魄 +50', '名聲 +300'],
});

// ---------------- 傳聞與解鎖條件 ----------------
MAP_RUMORS.r_yunque = { month: 2, src: ['lodger', 'market'], text: '有個雲遊的道士說，雲海之上有一座「天闕」，闕頂掛著一口鐘——鐘響一次，天下的客棧就重新開張一次。他說，你們家的客棧，已經聽過好幾次鐘聲了。想上去，得先把各地祕境最深處的東西都打倒幾隻。' };
SECRETS.area.yunque = { rumor: 'r_yunque', c3: true, conds: [
  { get text() { return `打倒三隻深層頭目（目前 ${typeof G !== 'undefined' && G ? Heaven.deepBeaten() : 0}/3）`; }, ok: () => Heaven.deepBeaten() >= 3 },
  { text: '名聲 4000', ok: () => G.rep >= 4000 },
] };

// ---------------- 祕境畫面 ----------------
const HGX = {
  tint(g, c, a) { g.save(); g.globalAlpha = a; BGX.r(g, 0, 0, 320, 180, c); g.restore(); },
  gear(g, cx, cy, rad, c) { const d = BGX.dark(c, 0.3); BGX.disc(g, cx, cy, rad, c); BGX.disc(g, cx, cy, Math.max(1, rad * 0.45), d); for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) BGX.r(g, cx + Math.cos(a) * (rad + 1) - 2, cy + Math.sin(a) * (rad + 1) - 2, 4, 4, c); },
  cloud(g, x, y, w, c) { BGX.disc(g, x, y, w * 0.18, c); BGX.disc(g, x + w * 0.22, y - w * 0.08, w * 0.22, c); BGX.disc(g, x + w * 0.48, y, w * 0.2, c); BGX.r(g, x - w * 0.1, y, w * 0.7, w * 0.12, c); },
  sword(g, x, y, h, c, tilt) { BGX.line(g, x, y, x + tilt, y - h, c); BGX.r(g, x - 3, y - 3, 7, 1, BGX.dark(c, 0.3)); },
  bolt(g, R, x, y, h, c) { let px = x, py = y; while (py < y + h) { const nx = px + (R() - 0.5) * 14, ny = py + 6 + R() * 8; BGX.line(g, px, py, nx, ny, c); px = nx; py = ny; } },
  bell(g, cx, cy, w, c) { const d = BGX.dark(c, 0.35), l = BGX.light(c, 0.3); for (let k = 0; k < w * 1.1; k++) { const t = k / (w * 1.1), hw = w * (0.32 + 0.22 * t * t); BGX.r(g, cx - hw, cy + k, hw * 2, 1, k % 9 < 1 ? d : c); BGX.r(g, cx - hw, cy + k, 2, 1, l); } BGX.r(g, cx - w * 0.58, cy + w * 1.1, w * 1.16, 3, d); BGX.r(g, cx - 4, cy - 6, 8, 6, d); },
};
// 深層：在原本最深一層的畫上，疊一層更深、更暗的景色
const DEEP_ART = {
  q6: { base: 'q5', tint: '#3a0800', a: 0.45, fx: ['embers', 'sparkles'], draw(g, R) { BGX.lava(g, R, 160, 180); for (let i = 0; i < 6; i++) BGX.crystal(g, 20 + R() * 280, 158, 10 + R() * 14, 6, '#ff6a3a'); BGX.glow(g, 160, 150, 60, '#ff7020', 0.12); return [{ x: 160, y: 150, c: '#ff8040', r: 30 }]; } },
  g7: { base: 'g6', tint: '#020a10', a: 0.5, fx: ['wispsBlue', 'fog'], draw(g, R) { BGX.water(g, R, 146, 180, '#0a2028'); BGX.r(g, 120, 146, 80, 6, '#2a1a10'); BGX.r(g, 196, 132, 2, 16, '#3a2a1a'); BGX.lantern(g, 198, 132, '#40ffc0'); for (let i = 0; i < 8; i++) BGX.lantern(g, 20 + R() * 280, 60 + R() * 70, '#40a0ff'); return [{ x: 198, y: 132, c: '#60ffd0', r: 16 }]; } },
  f6: { base: 'f5', tint: '#d0e0ff', a: 0.3, fx: ['sparkles', 'fog'], draw(g, R) { BGX.r(g, 0, 150, 320, 30, '#e8f0ff'); for (let i = 0; i < 60; i++) BGX.r(g, R() * 320, R() * 150, 1, 1, '#ffffff'); for (let i = 0; i < 9; i++) BGX.disc(g, 20 + R() * 280, 40 + R() * 90, 2, '#a0d8ff'); return [{ x: 160, y: 90, c: '#c0e8ff', r: 24 }]; } },
  y4: { base: 'y3', tint: '#0a0804', a: 0.45, fx: ['dust', 'sparkles'], draw(g, R) { HGX.gear(g, 60, 70, 26, '#7a6028'); HGX.gear(g, 104, 46, 14, '#8a7038'); HGX.gear(g, 250, 80, 32, '#6a5020'); HGX.gear(g, 200, 40, 12, '#8a7038'); BGX.glow(g, 250, 80, 30, '#60f0ff', 0.08); return [{ x: 250, y: 80, c: '#80f0ff', r: 18 }]; } },
  j4: { base: 'j3', tint: '#04060c', a: 0.45, fx: ['wisps', 'sparkles'], draw(g, R) { BGX.r(g, 120, 0, 80, 180, '#02030a'); BGX.glow(g, 160, 90, 40, '#a0e0ff', 0.1); for (let i = 0; i < 26; i++) HGX.sword(g, 10 + R() * 300, 60 + R() * 110, 10 + R() * 16, '#c0d0e8', (R() - 0.5) * 6); return [{ x: 160, y: 90, c: '#a0e0ff', r: 26 }]; } },
  x4: { base: 'x3', tint: '#080418', a: 0.4, fx: ['sparkles', 'lights'], draw(g, R) { for (let i = 0; i < 160; i++) BGX.r(g, R() * 320, 20 + R() * 34, 1, 1, R() < 0.3 ? '#fff0a0' : '#c8d0ff'); for (let i = 0; i < 4; i++) { const x = 40 + R() * 240; BGX.line(g, x, 10, x - 30, 50, '#ffd080'); } return [{ x: 160, y: 36, c: '#c8d0ff', r: 30 }]; } },
  h4: { base: 'h3', tint: '#1a0404', a: 0.4, fx: ['embers', 'fogRed'], draw(g, R) { for (let i = 0; i < 6; i++) BGX.banner(g, 20 + i * 56, 70 + (i % 2) * 8, 10, 30, '#6a1a10'); BGX.brazier(g, 70, 158); BGX.brazier(g, 250, 158); BGX.disc(g, 160, 120, 16, '#5a3a20'); BGX.disc(g, 160, 120, 12, '#d8c090'); return [{ x: 70, y: 146, c: '#ff8040', r: 14 }, { x: 250, y: 146, c: '#ff8040', r: 14 }]; } },
  w4: { base: 'w3', tint: '#ffd8a0', a: 0.22, fx: ['petals', 'sparkles'], draw(g, R) { for (let i = 0; i < 5; i++) HGX.cloud(g, R() * 300, 30 + R() * 50, 50 + R() * 40, '#fff4e8'); BGX.archway(g, 160, 120, 90, 70, '#c8402a', '#e0a040'); BGX.glow(g, 160, 90, 50, '#ffe0a0', 0.12); return [{ x: 160, y: 90, c: '#ffe0a0', r: 30 }]; } },
  gx4: { base: 'gx3', tint: '#000208', a: 0.6, fx: ['wispsBlue', 'drips'], draw(g, R) { BGX.disc(g, 160, 90, 22, '#0a2030'); BGX.disc(g, 160, 90, 12, '#a0f0ff'); BGX.disc(g, 160, 90, 5, '#02060c'); for (let i = 0; i < 40; i++) BGX.disc(g, R() * 320, R() * 180, 1, '#4a8aa8'); return [{ x: 160, y: 90, c: '#a0f0ff', r: 22 }]; } },
  jy4: { base: 'jy3', tint: '#f4f4fa', a: 0.65, fx: ['sparkles', 'fog'], draw(g, R) { BGX.r(g, 0, 150, 320, 30, '#e8e8f0'); for (let i = 0; i < 18; i++) BGX.r(g, R() * 320, 150 + R() * 28, 6 + R() * 14, 1, '#d0d0e0'); BGX.glow(g, 160, 100, 50, '#ffffff', 0.15); return [{ x: 160, y: 100, c: '#ffffff', r: 34 }]; } },
};
for (const fid in DEEP_ART) {
  const A = DEEP_ART[fid];
  FLOOR_ART[fid] = function (g, R) {
    const base = FLOOR_ART[A.base] ? FLOOR_ART[A.base](g, R) || {} : {};
    HGX.tint(g, A.tint, A.a);
    const L = A.draw(g, R) || [];
    return { L: [...(base.L || []).slice(0, 2), ...L], fx: A.fx };
  };
}
Object.assign(FLOOR_ART, {
  yq1(g, R) {
    BGX.vgrad(g, 0, 120, '#5a8ad8', '#f8e0c0');
    BGX.disc(g, 262, 34, 14, '#fff8e0'); BGX.glow(g, 262, 34, 40, '#fff0c0', 0.1);
    for (let i = 0; i < 8; i++) HGX.cloud(g, R() * 320, 20 + R() * 60, 40 + R() * 40, '#ffffff');
    BGX.r(g, 0, 128, 320, 52, '#f4f0f8');
    for (let i = 0; i < 12; i++) HGX.cloud(g, R() * 320, 126 + R() * 30, 50 + R() * 50, i % 2 ? '#ffffff' : '#e8e4f4');
    for (let k = 0; k < 14; k++) { const x = 40 + k * 14, y = 170 - k * 9; BGX.r(g, x, y, 40, 4, '#e8e4d8'); BGX.r(g, x, y + 4, 40, 2, '#b8b0a0'); }
    BGX.archway(g, 236, 52, 50, 40, '#c8402a', '#e0b048');
    return { L: [{ x: 262, y: 34, c: '#fff0c0', r: 30 }, { x: 236, y: 30, c: '#ffe0a0', r: 16 }], fx: ['sparkles', 'petals'] };
  },
  yq2(g, R) {
    BGX.vgrad(g, 0, 180, '#0a0c20', '#2a2a48');
    for (let i = 0; i < 10; i++) HGX.cloud(g, R() * 320, 10 + R() * 40, 60 + R() * 50, i % 2 ? '#1a1c34' : '#24264a');
    HGX.bolt(g, R, 60, 0, 90, '#fff4a0'); HGX.bolt(g, R, 268, 0, 70, '#e0e8ff');
    BGX.pagoda(g, 160, 150, '#5a2a2a');
    for (const x of [96, 224]) BGX.pillar(g, x, 160, 10, 80, '#3a3a5a');
    for (let i = 0; i < 9; i++) HGX.cloud(g, R() * 320, 150 + R() * 24, 50 + R() * 40, '#1c1e38');
    BGX.lantern(g, 130, 100, '#ffe060'); BGX.lantern(g, 190, 100, '#ffe060');
    return { L: [{ x: 60, y: 40, c: '#fff4a0', r: 24 }, { x: 160, y: 100, c: '#ffe060', r: 18 }], fx: ['sparkles', 'fog'] };
  },
  yq3(g, R) {
    BGX.vgrad(g, 0, 180, '#04040c', '#1a1430');
    BGX.stars(g, R, 90, 120, '#e8e0ff');
    BGX.moon(g, 60, 36, 10);
    for (const x of [100, 220]) BGX.pillar(g, x, 160, 12, 120, '#5a4a30');
    BGX.r(g, 90, 36, 140, 8, '#3a2a18'); BGX.r(g, 84, 30, 152, 6, '#5a3a20');
    HGX.bell(g, 160, 50, 44, '#c89838');
    BGX.glow(g, 160, 90, 60, '#ffd070', 0.12);
    for (let i = 0; i < 10; i++) HGX.cloud(g, R() * 320, 154 + R() * 22, 50 + R() * 50, '#2a2440');
    return { L: [{ x: 160, y: 90, c: '#ffd070', r: 34 }, { x: 60, y: 36, c: '#f8f4e0', r: 14 }], fx: ['sparkles', 'lights'] };
  },
});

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
  const wrap = (obj, k) => { if (!obj || typeof obj[k] !== 'function') return; const f0 = obj[k]; obj[k] = function () { Heaven.sync(); return f0.apply(this, arguments); }; };
  if (typeof Explore !== 'undefined') ['unlocked', 'begin', 'openAreas', 'deeperState', 'enter', 'bossFloor', 'areaEvents'].forEach(k => wrap(Explore, k));
  if (typeof Warp !== 'undefined') Object.keys(Warp).forEach(k => { if (typeof Warp[k] === 'function') wrap(Warp, k); });
  if (typeof Secrets !== 'undefined') {
    wrap(Secrets, 'newlyOpen');
    // 三周目以前不會聽到天闕的傳聞
    const hear0 = Secrets.hear;
    Secrets.hear = function (rid) { if (rid === 'r_yunque' && Heaven.n() < 3) return null; return hear0.call(this, rid); };
    const give0 = Secrets.giveRumor;
    Secrets.giveRumor = function (src) {
      if (Heaven.n() >= 3 || !G || (G.mapRumors && G.mapRumors.r_yunque)) return give0.call(this, src);
      G.mapRumors = G.mapRumors || {};
      G.mapRumors.r_yunque = -1;
      try { return give0.call(this, src); } finally { delete G.mapRumors.r_yunque; }
    };
  }
  if (typeof Bestiary !== 'undefined') {
    const ids0 = Bestiary.ids;
    Bestiary.ids = function () { Heaven.sync(); const out = ids0.call(this); return Heaven.n() >= 3 ? out : out.filter(k => !ENEMIES[k].c3); };
    wrap(Bestiary, 'where');
  }
  if (typeof Collect !== 'undefined') {
    const it0 = Collect.items;
    Collect.items = function () {
      Heaven.sync();
      const out = it0.call(this);
      const B = G.bestiary || {};
      const beast = out.find(i => i.key === 'beast'), boss = out.find(i => i.key === 'boss');
      if (Heaven.n() < 3) { if (beast) { beast.total -= C3_ENEMIES.length; beast.have -= C3_ENEMIES.filter(k => B[k] && B[k].k > 0).length; } }
      else if (boss) { boss.total += C3_BOSSES.length; boss.have += C3_BOSSES.filter(k => G.dungeon.bosses[k]).length; }
      return out;
    };
  }
})();
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI !== 'undefined' && UI.renderTop) { const rt0 = UI.renderTop; UI.renderTop = function () { Heaven.sync(); return rt0.apply(this, arguments); }; }
});
