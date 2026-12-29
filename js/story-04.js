// 劇情第 4 包：原本的 5 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v30final、v32chat、v32chatb、v32love、v32qdish

;
// ===== [v30final.js] 最終主線「沙漏之外」與拾光 =====
// ============================================================
//  v30j：最終主線「沙漏之外」＋最終祕境「碎裂迴廊」——打破輪迴沙漏
//  ・萬象之卷收齊的隔天早上：慶祝視窗 → 有人求救 → 營業時出現別的時空的殘影與記憶閃現（v85 起改成年底求救；現在是第二輪起年底拿到客似雲來，見 v85keep.js）
//    → 兩天後一位從沒出現過的客人來住店 → 向他打聽 → 山裡的裂痕「碎裂迴廊」開放
//  ・迴廊五層；前三層往下各有一道砂牆，要三位「砂衛」身上的時砂才過得去：
//      昨日之砂（熔岩深淵）→ 此刻之砂（倒影城）→ 來日之砂（青丘祭壇）
//    砂衛要先在迴廊該層找到線索才會現身；迴廊小怪是各處祕境的異種，每一場隨機一種（2026-12-23 作者；以前是打倒過的頭目殘影）
//  ・v179（作者 2026-12-22）：最深處分兩輪演
//      第一次：守護靈「司歲」。一定敲不碎沙漏；大家以為打倒守護靈就結束了，年底沙漏還是翻了（假結局，story-07 的 Saga52）
//      之後的每一輪：拾光加入 → 過幾天說出湯勺的事（story-11 的 v179spoon）→ 雲中食仙上門比試 → 臘月初八、初九去打蝕歲龍、敲碎沙漏
//  ・v30l：十二月的踢館——客棧是「天下名樓」：皇帝帶御膳房；還不是：雲中食仙的弟子「季冬」代師父下山
//          海若（記得上一輪的守燈人）是最終主線的主要角色之一：殘影出現的隔天她會自己上門（還沒加入就加入），
//          一路陪到最後；見到拾光的隔天早上，步千山和海若說出雲中食仙的傳說。選擇不敲碎的話，海若之後每一輪都還記得拾光
//          拾光每一輪第一天說的「初次見面」，會依照第幾輪往上數
//  （載入順序：… → v30lovers → v30looks → v30final → …）
// ============================================================
const FINAL_KEY = 'yunlai_inn_final_v1';
// 30m：沙漏翻過的次數不再寫死——不敲碎的話，每多一輪就多翻一次
const finN = () => (typeof G !== 'undefined' && G && G.final && G.final.n) || 0;
const finBig = (n) => { const d = '零一二三四五六七八九', q = Math.floor(n / 1000), r = n % 1000, h = Math.floor(r / 100), t = r % 100;
  let o = (q ? d[q] + '千' : '');
  if (h) o += d[h] + '百'; else if (q && t) o += '零';
  if (t) o += (t < 10 ? (h ? '零' : '') + d[t] : d[Math.floor(t / 10)] + '十' + (t % 10 ? d[t % 10] : ''));
  return o || '零'; };
const finRounds = () => finBig(1094 + finN());
const FINAL_NAME = '沙漏之外';
const FINAL_KEYS = [
  { k: 'k1', name: '昨日之砂', from: '熔岩深淵的砂衛・昨日' },
  { k: 'k2', name: '此刻之砂', from: '倒影城的砂衛・此刻' },
  { k: 'k3', name: '來日之砂', from: '青丘祭壇的砂衛・來日' },
  { k: 'k4', name: '雲中仙勺', from: '料理對決贏過上門的雲中食仙', item: true },
];

// dropK：迴廊裡的妖物掉的東西（食材、錢、石材、藥、種子、縮地符、魄、裝備、礦石、圖紙）都乘這個，頭目不算（作者 2026-12-23；數字怎麼來的見 docs/碎裂迴廊改成隨機異種-2026-12-23.md）
const FINAL_AREA = { name: '碎裂迴廊', icon: 'cloudtea', fin: true, dropK: 0.5, gain: '魄、寶物；各處祕境的異種都會出現',
  desc: '後山的山腹裂開了一道縫，裡面是一條很長的走廊。每一輪被翻掉的日子，都碎在這裡面。前三層往下走的路，各被一道砂牆擋住。', floors: [
  { id: 'jl1', name: '第一層・重疊的早晨', lv: 108, cost: 40, nodes: 3, ambush: 0.2, gate: 'jieKey1', gateText: '一道砂牆擋住了去路，牆上的砂子是由下往上流的（需要「昨日之砂」）',
    desc: '長廊的兩邊全是門。不管推開哪一扇，門後面都是同一個早晨：一月初一，雲來客棧開張，裡面的你正要掛上招牌。',
    loot: [{ k: 'money', p: 0.4, n: [300, 600] }, { k: 'item', id: 'cloudtea', p: 0.3, n: [1, 2] }, { k: 'item', id: 'huiguang', p: 0.25, n: [1, 1] }, { k: 'potion', id: 'pill', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }],
    enemies: [['regretwisp', 178]], special: { 2: 'jl_doors' } },
  { id: 'jl2', name: '第二層・不散的宴席', lv: 109, cost: 42, nodes: 3, ambush: 0.25, gate: 'jieKey2', gateText: '一道砂牆停在半空中，每一粒砂都不會動，推也推不開（需要「此刻之砂」）',
    desc: '長廊的中段擺著一張長桌，長得看不到盡頭，每一輪來過客棧的客人都坐在這裡。菜一道接一道端上來，沒有人離席，也沒有人吃完。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 1] }, { k: 'item', id: 'xiaegg', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'scrollart', p: 0.2 }, { k: 'potion', id: 'elixir', p: 0.06, n: [1, 1] }, { k: 'tool', p: 0.14 }],
    enemies: [['regretwisp', 180]], special: { 2: 'jl_table' } },
  { id: 'jl3', name: '第三層・無字的書庫', lv: 110, cost: 44, nodes: 3, ambush: 0.25, gate: 'jieKey3', gateText: '一道砂牆越堆越高，挖掉一把，又會落下兩把（需要「來日之砂」）',
    desc: '這是一間看不到屋頂的書庫，書從地上一直往上堆，堆到了黑暗裡。每一輪就是一本，記著那一年客棧裡發生的每一件事，可是書背上都沒有字。書庫的盡頭有一扇窗，窗外看不到天空。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 1] }, { k: 'curio', id: 'scrollart', p: 0.25 }, { k: 'money', p: 0.35, n: [400, 800] }, { k: 'potion', id: 'pill', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.14 }],
    enemies: [['regretwisp', 182]], special: { 2: 'jl_ledger' } },
  // v176：假結局之後的輪迴，拾光的專屬支線還沒做完以前，往沙漏之心的路被砂霧蓋住（Sg176.fog 在 story-11 的 v176shiguang）
  { id: 'jl4', name: '第四層・沒有人的客棧', lv: 110, cost: 46, nodes: 3, ambush: 0.2, get gate() { return typeof Sg176 !== 'undefined' && Sg176.fog() ? 'sgFog176' : undefined; }, get gateText() { return typeof Last178 !== 'undefined' ? Last178.gateText() : '砂霧太濃，看不到往下的路'; },
    desc: '這間屋子跟雲來客棧長得一模一樣，桌椅、櫃檯、灶台都在，就是一個人也沒有。灶是冷的，可是每一張桌子都擦得很乾淨。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 2] }, { k: 'item', id: 'cloudtea', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.08 }, { k: 'potion', id: 'elixir', p: 0.08, n: [1, 1] }, { k: 'tool', p: 0.15 }],
    enemies: [['regretwisp', 184]], special: { 2: 'jl_room' } },
  { id: 'jl5', name: '最深處・沙漏之心', lv: 110, cost: 48, nodes: 3, desc: '長廊的盡頭只剩下一個門框。門後面懸著一座沙漏，比客棧還要高，上半邊的砂已經快要流完了。沙漏前面站著它的守護靈，正在一卷長長的歲簿上劃記。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.08, n: [1, 1] }, { k: 'tool', p: 0.15 }],
    enemies: [['regretwisp', 186]], special: { 1: 'boss_jl5' } },
] };

// 三位砂衛：守護靈從自己身上分出來堵路的三道砂
const FINAL_HIDDEN = [
  { id: 'shazuo', key: 'k1', area: 'quarry', floor: 'q5', clue: 'c1', ev: 'boss_fin1' },
  { id: 'shaci', key: 'k2', area: 'jing', floor: 'jy2', clue: 'c2', ev: 'boss_fin2' },
  { id: 'shalai', key: 'k3', area: 'fox', floor: 'f5', clue: 'c3', ev: 'boss_fin3' },
];
const finKey = (x, k, lines) => { if (G.final) { G.final.keys = G.final.keys || {}; G.final.keys[k] = true; (G.final.q = G.final.q || []).push(k); } Final.flags(); x.rep(150); const po = typeof Soul !== 'undefined' ? Soul.give(30) : 0; return [...lines, `（獲得「${FINAL_KEYS.find(e => e.k === k).name}」。名聲 +150${po ? `、魄 +${po}` : ''}）`]; };
// 2026-12-26（作者）：三月初就走得到砂衛・昨日面前，隊伍的等級常常還差一大截
//   finLv：任務卡上的建議等級；finEarly：平均低 6 級以上時，同行的人說一句還太早（呂布不會說這種話，改成少掌櫃自己心裡有數）
const finL = (id) => (ENEMIES[id] || FINAL_ENEMIES[id]).L;   // 還沒走到最終主線時，ENEMIES 裡沒有砂衛
const finLv = (id) => `建議等級 ${finL(id)}。`;
const finEarly = (id) => {
  const r = Explore.run; if (!r || !(r.party || []).length || Explore.avgLv(r) > finL(id) - 6) return '';
  const w = r.party.find((p) => p !== 'player' && p !== 'lubu' && COMPANIONS[p]);
  return w ? `${COMPANIONS[w].name}伸手攔住你，壓低了聲音：「現在去還太早，先回去練一陣子再來。」` : '你往後退了半步。現在去還太早，先回去練一陣子再來比較好。';
};
const FINAL_ENEMIES = {
  shazuo: { name: '砂衛・昨日', spr: 'golem', L: 172, tags: ['stone', 'spirit'], boss: true, fin: true, mech: 'rewind', hp: 1.6, atk: 1.1,
    pal: { o: '#2a1c08', a: '#e0b860', b: '#a87a30', w: '#f8f0d8', h: '#fffaf0', r: '#c03020', e: '#40200a', y: '#f8dc80' },
    reward: (x) => finKey(x, 'k1', ['砂人散成了一地的砂。它胸口那面日晷的指針先停了下來，接著第一次往前走了一格。',
      '你彎腰捧起那把砂。手指才剛碰到，眼前就換了一個地方：那是某一輪的深夜，你和阿蓮為了一鍋湯該不該放薑，吵得全客棧的人都醒了。最後你們兩個並排坐在灶房的門檻上，把那鍋湯喝得一滴也不剩。',
      '隔了一年，那一輪的你們就把這件事忘了。照理說，不會有人還記得。',
      '「我記得。」又是那個聲音。這一次，它就在你的耳朵旁邊，每一個字都聽得很清楚。「那鍋湯最後還是放了薑。是你吵輸了。」',
      '「你聽得清楚了？太好了。我在迴廊的最裡面，你再往下走，我就一件一件告訴你。」']) },
  shaci: { name: '砂衛・此刻', spr: 'golem', L: 174, tags: ['stone', 'spirit'], boss: true, fin: true, mech: 'stasis', hp: 1.55, atk: 1.1,
    pal: { o: '#101820', a: '#8aa0b8', b: '#4a5a70', y: '#e8c860', w: '#d8f0ff', e: '#101820' },
    reward: (x) => finKey(x, 'k2', ['砂人手裡的鐘擺晃了一下。就只是這麼一下，停在半空中的雨全部嘩啦啦地落了下來，葉子也掉到了地上，那隻鳥終於拍著翅膀飛走了。',
      '「守護靈本來沒有這麼厲害。」那個聲音說。「它只是負責翻沙漏的。可是每翻一次，那一年的時光就會有一點留在它身上。」',
      '「一千多年份的時光，現在全都在它身上，這世上沒有誰的道行比它更深。擋路的這三道砂，都是它從自己身上分出來的。」',
      '「不過這一千多年，沙漏底下也沉了別的東西。」你問：「沉了什麼東西？」',
      '「……就是我。」那個聲音停了一下才說：「等你到了下一層，我就讓你看看這座沙漏是誰做的。先說好，別生他們的氣。」']) },
  shalai: { name: '砂衛・來日', spr: 'plant', L: 176, tags: ['stone', 'spirit'], boss: true, fin: true, mech: 'dune', hp: 1.6, atk: 1.12,
    pal: { o: '#2a1a0a', a: '#e8c878', b: '#b08840', e: '#3a2008', w: '#e8f4ff', y: '#fff0a8' },
    reward: (x) => finKey(x, 'k3', ['砂丘塌了下去，被埋住的祭壇一階一階露了出來。那半張臉還浮在砂面上，說了最後一句話：「……原來，是有『來日』的。」',
      '「你大概想問我，都已經過了一千多輪，我為什麼到今天才出聲？」',
      '「因為這裡的東西，你全部都看過了。沙漏是靠『還沒看完』活著的，那邊的人只要還有想看的東西，它就一直有砂可以流。現在一頁都不缺了，它的砂快要流完了，我才擠得出一點聲音來。」',
      '「可是它自己停不下來。等砂流完的那一刻，守護靈還是會把它翻過來，一切又從頭開始，我也會再被壓回底下去。」',
      '「所以要快一點。我在第四層等你。這一次，你就看得見我了。」']) },
  sisui: { name: '司歲', spr: 'ghost', L: 180, tags: ['spirit'], boss: true, fin: true, mech: 'flip', hp: 1.75, atk: 1.12,
    pal: { o: '#0c0a14', a: '#c8a868', b: '#8a6a38', w: '#f4ecd8', h: '#3a3048', e: '#201828', r: '#7a4a20', y: '#ffd860', c: '#bfe0f0' },
    // 第一次到沙漏之心一定敲不碎沙漏：守護靈倒下，這一年照常過完，年底沙漏還是翻了（假結局）
    reward: (x) => {
      x.rep(500);
      if (G.final) { G.final.fakeNow = 'sisui'; G.final.fakeDay = G.day; }
      if (Explore.run) Explore.run.goHome = true;   // v140：旁白說「你們沿著迴廊走了出去」，演完就回客棧
      return Saga52.richOut([...Saga52.L('nd-6-16'), ['narr', '（名聲 +500）']]);
    } },
};
const FINAL_INFO = {
  shazuo: '守護靈從自己身上分出來的第一道砂，胸口嵌著一面倒著走的日晷。它只認一條規矩，就是「昨日已定，不得更改」。誰打了它，它就把那一下原樣重演回去。',
  shaci: '守護靈分出來的第二道砂，雙手捧著一座不會動的鐘擺。它在的地方，雨停在半空中，連要飛走的鳥也飛不走。它認為只要沒有下一刻，就什麼都不會結束。',
  shalai: '守護靈分出來的第三道砂，是一座越堆越高的砂丘，頂上露出半張臉。它什麼都不急，開口閉口都是「來日方長」，卻一直不肯讓那個來日真的到來。',
  sisui: '輪迴沙漏的守護靈。每年十二月初十的子時，它都會把沙漏翻過來，一千多年來從來沒有誤過時辰，也沒有休息過一天。每翻一次，那一年的時光就會有一點留在它身上。',
};
const FINAL_TALK = {
  shazuo: { enc: ['昨日已定，不得更改。'], start: ['你們方才那一步，本衛看過一千次了。', '退回去。'], hurt: ['這一下，昨天也挨過了。'], low: ['日晷……怎麼往前走了……'], charge: ['昨日——重現。'], die: ['原來，今天和昨天不一樣。'] },
  shaci: { enc: ['此刻即是全部。'], start: ['不必有下一刻。', '停下。'], hurt: ['……動了？'], low: ['鐘擺在晃。不該晃的。'], charge: ['凝。'], die: ['下一刻……是這個樣子的。'] },
  shalai: { enc: ['來日方長。不急。'], start: ['永遠不必急。', '慢慢來，反正還有明年。'], hurt: ['砂掉了再堆就是。'], low: ['堆不起來了……'], charge: ['積砂成山。'], die: ['……原來，是有「來日」的。'] },
  sisui: { enc: ['閒人勿近。本靈在當值。'], start: ['子時未到，請勿催促。', '妨礙當值，記你一筆。'], hurt: ['這不合規矩。'], low: ['……' + finRounds() + '年來第一次有人打到這裡。'], charge: ['期滿——翻轉。'], die: ['本靈……終於能交差歇息了嗎？'] },
};
// 頭目特性
if (typeof BOSS_MECH !== 'undefined') Object.assign(BOSS_MECH, {
  rewind: {
    name: '昨日重現',
    tip: '砂衛・昨日會把你們打在它身上的一部分傷害記下來，每隔幾回合，再一次打回全隊身上。',
    hit: (b, dmg, o) => {
      if (o.broken && b.pot) { b.pot = Math.round(b.pot / 2); Explore.log('日晷被打亂了，累積的「昨日」少了一半！', 'good'); }
      b.pot = (b.pot || 0) + Math.round(dmg * 0.3);
      return dmg;
    },
    end: (b, stunned) => {
      if (b.round % 3 !== 0) return;
      const r = Explore.run;
      if (stunned) { b.pot = 0; Explore.log(`${b.name}被定住了，這一次「昨日」沒有重演。`, 'good'); return; }
      const dmg = Math.max(1, Math.round(Explore.foeDmg(Math.min(r.pool0 * 0.3, (b.pot || 0) * 0.5))));
      b.pot = 0; r.pool = Math.max(1, r.pool - dmg);
      Explore.log(`「昨日——重現。」你們剛才打出去的招式原樣落回了自己身上，全隊生命 -${dmg}。`, 'hurt');
    },
    st: (b) => `⏪ 昨日 ${b.pot || 0}・第 ${Math.ceil(b.round / 3) * 3} 回合重演`,
  },
  stasis: {
    name: '此刻凝滯',
    tip: '砂衛・此刻身邊的時間是靜止的，刀劍拳腳常常停在半空中，打不到它。每隔幾回合，它會再讓時間停一次，同時變得更強。蓄力後的重擊會讓一名隊員下一回合不能行動。',
    hit: (b, dmg, o, brk) => {
      if (o.mag || o.qi || o.broken || brk || o.counter) return dmg;
      if (Math.random() < 0.4) { Explore.log('這一擊停在半空中，沒有打到。', 'boss'); return 0; }
      return dmg;
    },
    atkMul: (b) => 1 + 0.08 * (b.flocks || 0),
    end: (b, stunned) => {
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了，鐘擺沒有停成。`, 'good'); return; }
      b.flocks = (b.flocks || 0) + 1;
      const heal = Math.round(b.hpMax * 0.05); b.hp = Math.min(b.hpMax, b.hp + heal);
      Explore.log(`鐘擺又停了一次。${b.name}回復 ${heal} 點生命，出手更重了。`, 'boss');
    },
    heavy: (b, r) => C3M.charm(b, r, '「凝。」%s連同腳下的影子一起停住了，下回合不能行動！'),
    st: (b) => `⏸ 凝滯 ${b.flocks || 0} 次`,
  },
  dune: {
    name: '積砂成山',
    tip: '砂衛・來日身上的砂會越積越厚，每回合都會回復生命，刀劍拳腳也會越來越難打傷它。蓄力後的重擊會讓一名隊員下一回合不能行動。',
    hit: (b, dmg, o) => {
      if (o.broken && b.sog) { b.sog = 0; Explore.log('這一擊把砂丘打散了，刀劍拳腳又打得進去了！', 'good'); return dmg; }
      if (o.mag || o.qi) return dmg;
      return dmg * (1 - 0.05 * Math.min(8, b.sog || 0));
    },
    end: (b, stunned) => {
      if (stunned) { Explore.log(`${b.name}被定住了，這一回合砂沒有堆上去。`, 'good'); return; }
      if (b.calm186 >= b.round) return;   // 艾山把砂掃散了
      b.sog = Math.min(8, (b.sog || 0) + 1);
      const heal = Math.round(b.hpMax * 0.03); b.hp = Math.min(b.hpMax, b.hp + heal);
      if (b.round % 2 === 0) Explore.log(`砂又堆高了一層，${b.name}回復 ${heal} 點生命，刀劍拳腳的傷害 -${b.sog * 5}%。`, 'boss');
    },
    heavy: (b, r) => C3M.charm(b, r, '砂丘塌了一角，把%s埋到了胸口，下回合不能行動！'),
    st: (b) => `⏳ 積砂 ${b.sog || 0} 層`,
  },
  flip: {
    name: '期滿翻轉',
    tip: '司歲每隔幾回合會把沙漏翻轉一次，回復生命並提高攻擊力，而且一次比一次強。生命剩一半時，它會重創全隊一次。蓄力後的重擊打完，還會再震傷全隊一次。',
    atkMul: (b) => 1 + 0.07 * (b.loops || 0),
    end: (b, stunned) => {
      if (!b.billed && b.hp <= b.hpMax * 0.5) { b.billed = true; C3M.burn(b, 0.8, '「提前結算。」一年份的砂一口氣壓了下來，全隊生命 -%n。'); }
      if (b.round % 4 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了，這一次沒能翻轉。`, 'good'); return; }
      b.loops = (b.loops || 0) + 1;
      const heal = Math.round(b.hpMax * 0.06); b.hp = Math.min(b.hpMax, b.hp + heal);
      Explore.log(`沙漏翻了過來，這是第 ${b.loops} 次「翻轉」。${b.name}回復了 ${heal} 點生命，出手更重了！`, 'boss');
    },
    heavy: (b, r) => { C3M.burn(b, 0.35, '「同一刻，再來一次。」同樣的一擊又落了下來，全隊生命再 -%n。'); },
    st: (b) => `⌛ 翻轉 ${b.loops || 0} 次${b.billed ? '・已結算' : ''}`,
  },
});

// 專屬造型
if (typeof MON_FORM !== 'undefined') Object.assign(MON_FORM, { shazuo: 'fin_past', shaci: 'fin_now', shalai: 'fin_next', sisui: 'fin_keeper' });

const finClue = (k) => { if (G.final) { G.final.clues = G.final.clues || {}; if (!G.final.clues[k]) { G.final.clues[k] = true; if (k === 'c4') (G.final.q = G.final.q || []).push('c4'); } } };
const finHas = (k) => !!(G.final && ((G.final.keys || {})[k] || (G.final.clues || {})[k]));
if (typeof EX_EVENTS !== 'undefined') Object.assign(EX_EVENTS, {
  jl_doors: { cond: () => !finHas('c1'), make: (x) => ({
    title: '往上流的砂', text: '你推開一扇門，再推開另一扇門，門後面都是同一個早晨。某一輪的你正踩在板凳上掛招牌，掛得手忙腳亂的。那個聲音又出現了，比在客棧裡聽到的還要清楚一點。「……往這邊走。我在最裡面，可是路被砂堵住了。」通往下一層的門口立著一道砂牆，牆上的砂子是由下往上流的。',
    choices: [
      { text: '問{她|他}這些砂是怎麼回事', fn: () => { finClue('c1'); x.exp(200); return '「砂牆一共有三道，都是守護靈從自己身上分出來的。這一道的砂會往回流，叫做『昨日』。」那個聲音斷斷續續的，有時候聽得見，有時候又聽不見。「管這道砂的東西不在這裡，它待在火最深的地方，在那裡，什麼東西燒掉了都會再長回來。你打倒它，這道砂就歸你。」火最深的地方。你想了想，那就是後山礦坑底下的熔岩深淵。（經驗 +200。線索：熔岩深淵）'; } },
      { text: '伸手摸摸看', fn: () => { finClue('c1'); x.exp(120); x.stamina(10); return '你把手伸進砂裡再抽出來，指甲短了一截，變回昨天早上剛剪完的長度，連昨天切菜切到的那道傷口也不見了。「別碰！」那個聲音突然大了起來。「那是『昨日之砂』，碰久了，你整個人都會退回昨天去！它的主人待在火最深的地方，你得先打倒它，才過得去。」火最深的地方，就是熔岩深淵。（經驗 +120、體力 +10。線索：熔岩深淵）'; } },
    ] }) },
  jl_table: { cond: () => !finHas('c2'), make: (x) => ({
    title: '空著的位子', text: '長桌邊坐滿了每一輪來過的客人，只有一個位子是空的。那個位子的碗筷擺得整整齊齊，椅子上卻積了一層細砂，看不出有人坐過。旁邊的客人用筷子指了指它，說：「這個位子每一輪都空著。奇怪的是，每一輪都有人替它多擺一副碗筷。」',
    choices: [
      { text: '替空位盛一碗飯', fn: () => { finClue('c2'); x.rep(80); return '你盛了一碗飯，放在那個空位上。沒有人動筷子，可是碗裡的飯尖上少了一口。「……謝謝。」那個聲音說得很輕。「我每一輪都在這裡，只是沒有人看得見。一千多輪了，第一次有人盛飯給我。」等飯又少了一口，它才往下說：「第二道砂牆不會動，叫做『此刻』。它的主人躲在一座倒過來的城裡，那裡的東西全都停在某一刻。」（名聲 +80。線索：鏡淵的倒影城）'; } },
      { text: '問旁邊的客人，是誰添的碗筷', fn: () => { finClue('c2'); x.exp(240); return '「不就是你們自己嗎？」客人夾了一筷子菜，頭也沒有抬。「每一輪雲伯回來的那頓飯，貴店都會多擺一副碗筷，說是『給還沒到的人』。怎麼，你自己倒忘了？」你一點印象都沒有。可是那個聲音記得。「所以我一直都有位子。」它停了一下，又說：「第二道砂牆叫做『此刻』，它的主人躲在一座倒過來的城裡，那裡的東西全都停在某一刻。」（經驗 +240。線索：鏡淵的倒影城）'; } },
    ] }) },
  jl_ledger: { cond: () => !finHas('c3'), make: (x) => ({
    title: '書庫盡頭的窗', text: `書一共有${finRounds()}本，每一輪一本。你抽出最新的那一本來看，上面記著你這一年做過的每一件事，連你偷吃了幾塊阿蓮的紅燒肉都有（十七塊）。書庫的盡頭有一扇窗，窗外看不到天空，只有一片沒有顏色的光。`,
    choices: [
      { text: '往窗外看', fn: () => { finClue('c3'); x.exp(280); return '光的那一頭有很多人。他們的臉看不清楚，只看得出一個個都朝著這邊，看得很入神。你想起阿蓮端錯菜的那一次，那邊就有人輕輕地笑了一聲。「那個世界叫做『現實』。」那個聲音說。「他們沒有惡意，只是太喜歡這間客棧，捨不得它結束，就許了一個願，希望這一年過完以後能再來一次。這個願望太重了，掉進我們的世界，結成了一座沙漏，叫做『輪迴沙漏』。裡面的砂流完剛好是一年。砂一流完，守護靈就把它翻過來。」等那邊的笑聲停了，它才往下說：「第三道砂牆叫做『來日』，會越堆越高。它的主人在青丘的祭壇上。」（經驗 +280。線索：狐仙古林的青丘祭壇）'; } },
      { text: '先翻最舊的那一本', fn: () => { finClue('c3'); x.exp(280); return '第一本很薄。菜燒焦了三次，被客人罵了兩次，年底叔父回來，大家一起吃了一頓飯。第一年就只記了這些。最後一頁只有四個字：「再來一次」。那不是你的字，也不像這個世界裡任何人寫的字。「那是窗外那一邊的人寫的。」那個聲音說。「那個世界叫做『現實』。他們太喜歡這間客棧，捨不得它結束。這個願望掉進我們的世界，結成了『輪迴沙漏』。裡面的砂流完剛好是一年。砂一流完，守護靈就把它翻過來。」你把書插回架上，它又說：「第三道砂牆叫做『來日』。它的主人在青丘的祭壇上。」（經驗 +280。線索：狐仙古林的青丘祭壇）'; } },
    ] }) },
  jl_room: { cond: () => !finHas('c4'), make: (x) => ({
    title: '沙漏底下的人', text: '大堂靠窗的那張桌子明明已經很乾淨了，還是有一個人拿著抹布，很認真地在擦。那個人有一頭砂金色的頭髮，從臉上看不出年紀，說是二十歲也像，說是兩百歲也像，腳邊也沒有影子。「你來了。」就是那個聲音。「我是從沙漏裡生出來的寶靈。每一輪結束的時候，大家經歷過的事都會被翻掉。可是有一些事翻不掉，像是誰替誰留了一碗湯，誰等誰等到半夜。這些東西沉在沙漏底下，沉了一千多輪，就沉成了我。」',
    choices: [
      { text: '「{妳|你}為什麼想出去？」', fn: () => { finClue('c4'); x.exp(300); return '「因為我全部都記得。阿蓮第一次把那鍋湯煮好的那天，我看了一千多次。每一次她都笑得那麼開心，可是到了隔年，她又不會煮了。我想看看她到了『第二年』，會煮出什麼來。」{她|他}放下抹布，低頭看著腳邊的地磚。「沙漏就在這一層的下面，守護靈站在它前面，每一年都是它動手翻的。我被壓在底下，出不去。你們要是打得贏它，就不會再有人翻沙漏了。」（經驗 +300。線索：守護靈在迴廊的最深處）'; } },
      { text: '「{妳|你}叫什麼名字？」', fn: () => { finClue('c4'); x.exp(300); return '「我沒有名字。在沙漏裡用不到。」{她|他}把抹布翻了一面。「我在底下只做一件事，就是把翻掉的時光一件一件撿起來。」你說，那就叫「拾光」吧。{她|他}把這兩個字念了三遍。「好。比『喂』好聽。」{她|他}放下抹布，低頭看著腳邊的地磚。「沙漏就在這一層的下面，守護靈站在它前面，每一年都是它動手翻的。我被壓在底下，出不去。你們要是打得贏它，就不會再有人翻沙漏了。」（經驗 +300。線索：守護靈在迴廊的最深處）'; } },
    ] }) },
  boss_fin1: { boss: 'shazuo', cond: () => finHas('c1') && !finHas('k1'), make: (x) => { const e = bossEvent('shazuo', '岩漿旁邊站著一個用砂做成的人，胸口嵌著一面日晷，指針是倒著走的。岩漿濺上來，燒掉了它的一條手臂，可是一轉眼，那條手臂又長回了原來的樣子。它轉過頭來，說：「昨日已定，不得更改。退回去。」')(x); e.text += finEarly('shazuo'); return e; } },
  boss_fin2: { boss: 'shaci', cond: () => finHas('c2') && finHas('k1') && !finHas('k2'), make: bossEvent('shaci', '倒過來的城裡，雨、落葉，還有一隻正要起飛的鳥，全都停在半空中。城的正中央站著一個灰藍色的砂人，雙手捧著一座不會動的鐘擺，眼睛是閉著的。「此刻即是全部。」它說。「不必有下一刻。」') },
  boss_fin3: { boss: 'shalai', cond: () => finHas('c3') && finHas('k2') && !finHas('k3'), make: bossEvent('shalai', '整座祭壇都被埋在一座砂丘底下。砂子從看不見的高處一直往下落，砂丘越堆越高，頂上露出半張臉，過了好幾息，眼珠子才慢慢轉到你們身上。「來日方長。」它說。「不急。永遠不必急。」') },
  boss_jl5: { boss: 'sisui', cond: (x) => !x.flag('hourglassBroken') && !(G.final && (G.final.done || G.final.bad || G.final.choose || G.final.spared)), make: (x) => {
    return {
      title: '司歲', text: `沙漏前面站著它的守護靈，穿著一身砂色的長袍，一手握著長杖，一手托著一卷長長的歲簿，正在上面劃記。「十二月初十，子時，翻轉。第${finBig(1095 + finN())}次。」它抬起頭來看你們。「閒人勿近。本靈在當值。」拾光站到了你的身邊，說：「就是它。只要打倒它，就不會再有人翻沙漏了。」${Final.hrInParty() || !COMPANIONS[FINAL_HR] ? '' : '你們身後亮起了一盞燈，海若提著燈跟了上來，說：「最後這一段路，我想親眼看。」'}`,
      choices: [
        { text: '「沙漏就翻到今天為止了。」（迎戰）', fn: () => { x.fight('sisui'); return '「妨礙當值。」司歲把歲簿折好，收進袖子裡，長杖往地上一敲。「照規矩，本靈得先請各位離開。」'; } },
        { text: '先撤退，養足精神再來', fn: () => '你們退了出來。司歲沒有追上來，又低下頭，繼續在歲簿上劃記。拾光小聲地說：「不用急。我都已經等了一千多輪，不差這幾天。」' },
      ] };
  } },
});


// ============================================================
//  隱藏夥伴「拾光」：沙漏底下沉了一千多輪的善意。打倒司歲（假結局）以後的每一輪，一月裡加入
//  ・品級「絕世」（在傳說之上）：十一項能力的個人上限全部一樣高，什麼都能做
//  ・資料用「不可列舉」的方式掛上去：加入之前，蒐集、圖鑑、成就的數量都不會多出一格
// ============================================================
const FINAL_MATE = 'shiguang';
const finHide = (obj, key, val) => { if (obj) Object.defineProperty(obj, key, { value: val, enumerable: false, configurable: true, writable: true }); };
const FINAL_VOICE = { name: '？？？', look: null };
if (typeof HAIR_STYLES !== 'undefined') Object.assign(HAIR_STYLES, {
  // 頭頂一只小沙漏
  sandglass: [[0, 0, '....aaaa....'], [1, 0, '.....AA.....'], [2, 0, '....aaaa....']],
});
if (typeof NPCS !== 'undefined') Object.assign(NPCS, {
  buqian: { name: '步千山', look: Object.assign({ skin: '#e8c8a0', hair: '#4a3a2a', style: ['hat', 'beard'], acc: '#b89a5a', cloth: '#5a7a6a', clothS: '#3e5a4c', accent: '#e8dcb0', pants: '#4a4034', fig: { outfit: 'wuxia', bangs: 'spiky', eye: 'sharp', eyeCol: '#2a3828', trait: 'bundle' } }, LOOKS_CG.buqian) },   // LOOKS_CG：照概念圖定的顏色（art-01.js）
});
(function () {
  if (typeof COMPANIONS === 'undefined') return;
  const id = FINAL_MATE;
  finHide(LOOKS, id, { ...FLIP[id].f.look });   // 性別跟主角相反，兩套長相在 flip.js
  finHide(COMPANIONS, id, {
    name: '拾光', title: '沙漏之心', lv: 108, hidden: true, attr: { cook: 80, speed: 80, charm: 80, str: 80 }, salary: 0, likes: ['清', '補'], spec: { cu: ['仙膳'], cat: ['湯羹'] },
    bio: '從輪迴沙漏裡生出來的寶靈。一千多輪都翻不掉的心意沉在沙漏底下，就沉成了{她|他}：一頭砂金色的頭髮，看不出年紀，說起話來比叔父還要老成。守護靈倒下以後，{她|他}從沙漏底下走了出來。沙漏每年還是照樣翻一次，大家每年都會忘了{她|他}，可是{她|他}每年都記得，一到一月，就自己走到客棧門口來。每個人做的每一件事，{她|他}都看過一千多次，所以什麼都會一點。',
    chat: ['阿蓮等一下會打翻醬油。……打翻了。我沒有提醒她，因為她每次打翻了都會笑，我想看。', '你每一年都問我是誰，我每一年都說「來應徵的」。這句話，我越說越熟了。', '以前我只能在沙漏底下看，現在可以站在旁邊看，還可以幫忙端菜。差很多。', '呂將軍說要教我射箭。他每一年的第一箭都會射歪，所以我先站遠一點。',
      '你們忘記的事，我替你們記著。不用還。', '你們做事做到一半，有時候會停下來說「這件事好像做過」。一年裡面，我最喜歡的就是這種時候。', '我不用領工錢。我有一千多年份的團圓飯要補吃，請從那裡扣。'],
  });
  if (typeof OUTING_TALK !== 'undefined') finHide(OUTING_TALK, id, ['這條路我陪你們走過很多次了。前面那棵樹，你每次經過都會說「長得真怪」。……你說了。', '前面轉角有東西會跳出來。有些事不知道比較好玩，可是這件不是，我得先說。', '夜裡的風是涼的。以前在沙漏裡面，沒有風。']);
  // 真結局之後再開一輪是新的平行世界：簡介、閒聊、出門的話都不提以前的事（作者 2026-12-13 第 53、54 題）
  const NEW_WORLD = {
    bio: '從輪迴沙漏裡生出來的寶靈，有一頭砂金色的頭髮，看不出年紀，說起話來比叔父還要老成。{她|他}不記得自己是怎麼來的，一月裡有一天，就站在客棧門口說要應徵。{她|他}沒有像人那樣慢慢長大，所以走路到現在還不太穩，不過擦桌子、端菜、算帳、打架，倒是都會一點。',
    chat: ['阿蓮剛才打翻了醬油，結果她自己先笑了。我想再多看幾次。', '你問我是誰，我說「來應徵的」。其實我是誰，我自己也還在想。', '沙漏裡面什麼都沒有。這裡有人吵架，有人炒菜，還有人喊我端菜。差很多。', '呂將軍說要教我射箭，結果他第一箭就射歪了。下次我會站遠一點。',
      '你們做的每一件事，我都是第一次看到。我想全部記下來。', '我走路還是不太穩。沙漏裡沒有地可以走，我也沒有像人那樣，從小走到大。', '我不用領工錢。我想吃很多很多頓團圓飯，請從那裡扣。'],
    out: ['這條路我是第一次走。前面那棵樹長得真怪。', '前面轉角好像有東西。我們走慢一點。', '夜裡的風是涼的。以前在沙漏裡面，沒有風。'],
  };
  const newWorld = () => !!(typeof G !== 'undefined' && G && G.final && G.final.broken);
  const sgDef = COMPANIONS[id];
  // 別的檔案暫時換掉再換回來（例如 v25quests 的閒聊）：換成別的值就照用，換回原本的值就回到看世界決定
  const worldProp = (obj, k, nwKey, enumerable) => {
    const v0 = obj[k]; let ov;
    Object.defineProperty(obj, k, { configurable: true, enumerable,
      get: () => (ov !== undefined ? ov : newWorld() ? NEW_WORLD[nwKey] : v0),
      set: (v) => { ov = (v === v0 || v === NEW_WORLD[nwKey]) ? undefined : v; } });
  };
  if (sgDef) { worldProp(sgDef, 'bio', 'bio', true); worldProp(sgDef, 'chat', 'chat', true); }
  if (typeof OUTING_TALK !== 'undefined' && OUTING_TALK[id]) worldProp(OUTING_TALK, id, 'out', false);
  if (typeof EX_ROLES !== 'undefined') finHide(EX_ROLES, id, { skill: { name: '流沙', type: 'mag', mul: 1.5, stun: true, bossStun: 1.2, stunText: '陷進了流沙', cost: 9, desc: '術法 ×1.5，敵人陷進流沙，下回合無法行動' }, passive: '', tags: ['spirit'] });
  if (typeof CHAR_SKILLS !== 'undefined') finHide(CHAR_SKILLS, id, { school: 'fight', skills: [
    { name: '流沙', kind: 'active', lv: 1, type: 'mag', mul: 1.5, stun: true, bossStun: 1.2, stunText: '陷進了流沙', stunFail: '從流沙裡掙了出來', cost: 9, vfx: 'starfall', desc: '腳下的地變成流沙：術法 ×1.5，敵人下回合無法行動（頭目也比較容易陷住）' },
    { name: '昨日重現', kind: 'active', rk: 'aff', req: SKQ.aff(id, 50), reqText: '拾光好感 50（{她|他}願意把撿起來的時光借給大家）', type: 'heal', base: 30, k: 'charm', mul: 0.5, once: true, vfx: 'tea', all: true, desc: '把大家剛才受的傷換回「昨天的樣子」，全隊回復生命（每場一次）' },
    { name: '千年同心', kind: 'passive', rk: 'aff', req: SKQ.bond(id, 3), reqText: '拾光好感 90 的羈絆事件（替你記得）', biz: { job: 'waiter', attr: { charm: 10 } }, duelCook: { n: 10 }, fx: { ward: { all: 0.88 }, ambush: 0.5 }, desc: '跑堂時口才 +10；料理踢館掌勺評分 +10；全隊受到的傷害 -12%；遭到埋伏的機率減半' },
  ] });
  if (typeof BOND_EVENTS !== 'undefined') finHide(BOND_EVENTS, id, [
    { lines: [['narr', '打烊後，拾光蹲在灶房門口，盯著一鍋還沒滾的水。'], [id, '我在等它滾。'], ['player', '水滾有什麼好看的？'], [id, '一千多年了，阿蓮每次都是添三把柴，我數到四十七，水就滾了。'],
      [id, '今天她添了四把，因為你早上叫她把火燒旺一點。去年的你沒有說過這句話。'], ['narr', '水滾了。拾光挑了一下眉毛，在自己的指節上記了一筆。'],
      [id, '這次數到三十一就滾了。明明是同一年、同一鍋水，每次都不太一樣。'], [id, '所以我看不膩。']], reward: { attr: ['cook', 3] } },
    { lines: [['narr', '深夜，拾光坐在大堂裡，面前攤著一本空白的冊子。'], [id, '迴廊的書庫裡有一千多本書，一年一本，都是沙漏記下來的。可是那些書裡沒有我。'], [id, '從今年開始，我想自己記。'],
      ['player', '記什麼？'], [id, '記你們今年做過的事。到了年底你們都會忘記，我不會。可是只有我一個人記得的話，說出去，也沒有人能替我作證。'], ['player', '那第一頁寫什麼？'],
      ['narr', '拾光拿著筆想第一句要寫什麼，想到筆尖的墨都快乾了，才在第一頁寫下一行字：「今天少掌櫃問我第一頁寫什麼。」'], ['player', '這也要記？'], [id, '要。這一年的事，每一件都要記。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '打烊後，拾光一個人坐在門口的台階上，回頭看著櫃檯上那只更漏。'], ['player', '{妳|你}在等什麼？'],
      [id, '等今年過完。到了十二月初十的子時，沙漏會翻過去，你們就會忘了今年，也會忘了我。'], [id, '等到一月，我會再走到這個門口，你會再問我一次「{妳|你}是誰」。'],
      ['player', '那我們先說好，明年{妳|你}來了就直接進來，不用敲門。'], [id, '你明年不會記得這句話。'], ['player', '我大概不會記得，可是{妳|你}會啊。那{妳|你}就替我記著，好不好？'],
      [id, '……嗯。我替你記著。'], ['narr', '那天晚上，你陪{她|他}坐在台階上，一直坐到街上最後一盞燈也熄了。誰也沒有再提明年的事。']], reward: { rep: 200 } },
  ]);
  if (typeof ROMANCE !== 'undefined') finHide(ROMANCE, id, { famTag: '家人',
    family: [['narr', '拾光端著一碗湯坐到你旁邊。湯是{她|他}自己煮的，鹹了一點。'], [id, '{P}，「喜歡」這件事，我想了好幾天。'],
      [id, '我是大家的心意沉下來變成的。阿蓮對你的心意，你對大家的心意，大家對這間店的心意，全部加在一起，才有了我。'],
      [id, '所以每一個人我都喜歡，而且喜歡得一樣多。要我只喜歡一個人，我做不到。就像這碗湯，你要是只留下一種味道，它就不是這碗湯了。'],
      [id, '我想要一個位子。每一輪你叔父回來的那頓飯，桌上都會多擺一副「給還沒到的人」的碗筷。那一副，可以寫上我的名字嗎？'], ['player', '那一副早就是{妳|你}的了，一千多年前就是。'],
      [id, '可是明年你就會忘了。……沒關係，明年我再問一次。'],
      ['narr', '拾光低著頭，一口接一口地喝湯，把整碗都喝完了。旁邊的人聽見了，誰也沒有出聲打擾。']] });
  if (typeof EPILOGUES !== 'undefined') finHide(EPILOGUES, id, '子時一到，沙漏恐怕又要翻過去，大家會忘了這一年，也會忘了拾光。不過團圓飯桌上那副「給還沒到的人」的碗筷，明年應該還是會有人擺好。到了一月，{她|他}大概又會走到客棧門口，說是來應徵的吧。');
  if (typeof EPI_TIERS !== 'undefined') finHide(EPI_TIERS, id, { low: '拾光在客棧裡待到了年底。到了子時，沙漏要是又翻過去，{她|他}大概會站在門外，看著大家忘了{她|他}，然後一個人去數下一年的日子吧。',
    mid: '拾光替大家記下了這一年的事。子時一過，大家恐怕都會忘記。到了一月，{她|他}應該會再來應徵，從頭認識每一個人。',
    family: '團圓飯桌上的那副碗筷，寫著拾光的名字。子時一過，名字大概還在，可是大家不一定想得起來是誰寫的。不過明年到了那一天，應該還是會有人把它擺好。',
    love: '團圓飯桌上的那副碗筷，寫著拾光的名字。子時一過，名字大概還在，可是大家不一定想得起來是誰寫的。不過明年到了那一天，應該還是會有人把它擺好。' });
  if (typeof MATE_QUESTS !== 'undefined') finHide(MATE_QUESTS, id, {
    title: '第一個不知道', teaser: '{她|他}什麼事都看過了，想找一件從來沒有看過的。',
    start: { aff: 30 },
    steps: [
      { hint: '{她|他}想吃一道「以前沒有人做過」的菜', aff: 30,
        lines: [[id, '{P}，你們做過的菜，我全部都看過。一千多輪下來，阿蓮哪一次把鹽放多了，我都記得。'], [id, '我想吃一道從來沒有人做過的菜。'], ['player', '那就只能亂做了。'],
          ['narr', '你把灶上剩下的材料全部丟進鍋裡，悶出一盤灰灰的糊糊，聞起來有點苦，上面的油都結成塊了。'], [id, '（吃了一口）……很難吃。'], [id, '吃之前，我不知道它會這麼難吃。真的不知道。{P}，謝謝你。下次可以再做一道別的嗎？']],
        reward: { aff: 4 } },
      { hint: '{她|他}想自己去買一次菜', aff: 55, need: { money: 300 },
        lines: [['narr', '拾光帶著三百文，一個人去了市集。出門之前{她|他}說，每一個攤子的每一次討價還價，{她|他}都看過，不會吃虧的。'], ['narr', '一個時辰後{她|他}回來了，手裡只拿著一根蔥。'],
          [id, '賣菜的大娘說，這是「千年靈蔥」。'], ['player', '這就是一根普通的蔥啊。'], [id, '我知道。她每一輪都這樣騙第一次來的人。'],
          [id, '可是從來沒有人騙過我。我想知道被騙是什麼感覺，就買了。'], [id, '原來是這種感覺，有一點生氣，又有一點想笑。{P}，這根蔥不要煮。這是我花三百文買的，我要留著。'],
          ['player', '好，我找個瓶子替{妳|你}插起來。']],
        reward: { aff: 6, attr: ['charm', 3] } },
      { hint: '{她|他}想替大家做一頓飯', aff: 80,
        lines: [['narr', '這天的晚飯是拾光做的。每個人「最喜歡的那一次」，{她|他}都照著原來的樣子做了出來，有阿蓮第一次沒有燒焦的那鍋湯，也有某一輪你隨手炒的一盤青菜。'], [id, '這些都是你們以前做過的菜，只是你們自己忘了。'],
          ['narr', '桌子正中間還擺著一道菜，誰也沒有見過。'], [id, '這一道是我自己的。我沒有照著誰的做法，是自己想出來的。'], [id, '好不好吃，我不知道。……大家吃了以後，再告訴我。'],
          ['narr', '你夾了第一筷。{她|他}一直盯著你的嘴巴，連眼睛都沒有眨。'],
          ['narr', '大家都說鹹淡剛好。拾光聽了，把這句話小聲地念了三遍。']],
        reward: { aff: 8, rep: 120, attr: ['cook', 4] } },
      // v176（作者 2026-12-21）：後面再接兩步，做完才能往沙漏之心（story-11 的 v176shiguang）。
      //   needAff＝這一步自己的好感門檻；walk＝不是夜裡聊，是帶本人走進那一層才演（MateQuest.stepOK）
      { hint: '那頓飯以後，{她|他}常常在打烊後把冊子翻到最後一頁', needAff: 90,
        lines: [['narr', '打烊以後，拾光坐在櫃檯前，把冊子一頁一頁翻到底。最後那一頁還是空的。'], [id, '{P}，我一直沒有帶你們去沙漏之心。'], ['player', '我還以為是路不好走。'],
          [id, '那條路我閉著眼睛都走得到。是我自己不想去。'], [id, '沙漏翻了一千多次，每一天我都看過了。可是它要是碎了，明年會是什麼樣子，我就不知道了。'],
          ['player', '所以{妳|你}會怕？'], [id, '怕。以前只要是不知道的事，我都怕。'],
          [id, '後來我吃了那盤很難吃的菜，花三百文買了一根蔥，又自己想了一道菜。端上桌以前，那道菜是鹹是淡，我也不知道。'],
          [id, '這三件事，我事先都不知道會怎麼樣。可是每一件我都記在冊子裡，到現在還會翻回去看。'],
          ['player', '那明年呢？'], [id, '還是怕。不過我想試試看。'],
          [id, '迴廊的書庫裡，每一輪都有一本書。我想去找一本還沒有寫過字的。{P}，你陪我去一趟，好不好？']],
        reward: { aff: 5 } },
      { hint: '{她|他}想去碎裂迴廊的「無字的書庫」，找一本還沒有寫過字的書。帶{她|他}去一趟吧', walk: { area: 'jie', floor: 'jl3', title: '最後一格', text: '書架一路往裡面排，排到看不見的地方。拾光一本也沒有看，只管往裡面走，走到最後一格才停下來。' },
        lines: [['narr', '最後一格只放著一本冊子，書背跟別的書一樣沒有字。'], ['narr', '拾光把它抽出來翻開，裡面也是空白的。'], [id, '每一輪一本，一共一千多本，我每一本都讀過。只有這一本，一個字都沒有。'],
          ['player', '這是哪一年的？'], [id, '是還沒有來的那一年。沙漏每翻一次，它就被擠到更後面一格，所以一直沒有人寫。'], ['narr', '{她|他}把手按在空白的那一頁上，拿起來看了看，手心沒有沾到墨。'], [id, '這一本，我想用來寫明年的事。'],
          ['narr', '{她|他}把冊子收進懷裡，和自己那一本放在一起。'],
          [id, '{P}，我們再去敲一次沙漏吧。去沙漏之心的路我知道，這一次由我來帶路。'],
          [id, '不過還得等一等。路上的砂霧太濃了，要等到臘月初八、初九那兩個晚上，沙漏的砂快流完了，霧才會散開。'],
          [id, '在那之前，先把你們這一年的事做完吧。仙脈、那口井，還有你家裡的事。']],
        reward: { aff: 8, rep: 150 } },
    ],
    backstory: ['輪迴沙漏是「現實」那一邊的願望結成的。那邊的人太喜歡這間客棧，捨不得它結束，於是每一年過完，就又從頭再來一次。', '沙漏每翻一次，那一年的事就會被翻掉。翻不掉的，是人和人之間的心意。這些心意在沙漏底下沉了一千多輪，就沉成了拾光。', '守護靈倒下以後，大家都以為輪迴結束了，沙漏卻還是翻了過去。拾光從沙漏底下走了出來，自己走到了客棧。大家每年都會忘了{她|他}，可是{她|他}每年都記得大家。'],
  });
  // v176：真結局之後的新世界沒有沙漏，後面兩步不算在內，照原本的三步
  if (typeof MATE_QUESTS !== 'undefined' && MATE_QUESTS[id]) { const sq = MATE_QUESTS[id], all = sq.steps, first3 = all.slice(0, 3); Object.defineProperty(sq, 'steps', { configurable: true, enumerable: true, get: () => (newWorld() ? first3 : all) }); }
  if (typeof MATE_RARITY !== 'undefined') { if (typeof RARITY !== 'undefined') RARITY.myth = { name: '絕世', cls: 'r5' }; finHide(MATE_RARITY, id, 'myth'); }
  if (typeof MATE_ROLE !== 'undefined') finHide(MATE_ROLE, id, '全能');
  if (typeof STAT_BUDGET !== 'undefined') STAT_BUDGET.myth = 7150;
  if (typeof STAT_RAW !== 'undefined') finHide(STAT_RAW, id, [650, 650, 650, 650, 650, 650, 650, 650, 650, 650, 650]);
  if (typeof ART_BASE !== 'undefined') finHide(ART_BASE, id, 80);
})();


// 雲中食仙：只在最終主線裡上門的特別挑戰者（不算每月踢館）。評審是同樣不在局裡的步千山
const SX_RETRY = 7;
const SHIXIAN_LOOK = (typeof NPCS !== 'undefined' && NPCS.shixian && NPCS.shixian.look) || (typeof CHALLENGERS !== 'undefined' && CHALLENGERS[11] && CHALLENGERS[11].look) || { skin: '#f8f0e8', hair: '#f0f0f8', style: ['long', 'beard'], cloth: '#e8f0ff', clothS: '#b8c8e0', accent: '#a0c0e0', pants: '#8a9ab0' };
const SHIXIAN_DUEL = {
  id: 'shixian', name: '雲中食仙', title: '傳說中的食仙', power: 225, panel: true,
  look: SHIXIAN_LOOK,
  team: ['雲中食仙', '雲上童子・青', '雲上童子・白'],
  judge: { name: '步千山', look: typeof NPCS !== 'undefined' && NPCS.buqian ? NPCS.buqian.look : null },
  intro: '你們的信，老夫收到了。下次用好一點的紙，這種紙燒起來，煙是苦的。',
  narr: '雲中食仙應邀前來！賭注是他手上那把湯勺。雙方各出三道菜，請住店的步千山當評審。',
  demand: () => {
    const tags = U.shuffle([...TAGS]).slice(0, 2), cat = U.pick(DUEL_CATS);
    return { tags, cat,
      hint: ['在下走遍九州，吃過的館子比畫過的路還多。今天的輸贏，在下一定照實評。', `今天想吃${CAT_WORDS[cat]}，要${tags.map(t => TASTE_WORDS[t]).join('，又要')}的。`, '還有，食仙前輩交代過：練熟了的菜加分，手生的菜扣分。仙人一口就吃得出來。'],
      // 熟練 90 以上 ×1.1、不到 50 ×0.85（只看我方；對手的菜不受影響）
      special: (r, chef) => { if (chef == null) return { mul: 1, note: '' }; const m = (G.recipes[r.id] || {}).mastery || 0; return m >= 90 ? { mul: 1.1, note: '爐火純青' } : m < 50 ? { mul: 0.85, note: '手生' } : { mul: 1, note: '' }; } };
  },
  winLine: '好！好！好一個「客似雲來」！……願賭服輸。',
  loseLine: `今天就到這裡。老夫在雲上住幾天，${SX_RETRY} 天後再來。`,
  reward: { money: 3000, rep: 300, recipe: 'cloudfeast' },
};

// v30l：十二月的踢館（客棧還不是天下名樓時）——雲中食仙的弟子「季冬」代師父下山。
//       天規不准仙人插手人間事，連受人之託「替人看看」都算，所以雲伯託付的這一趟，食仙只能派凡人弟子來。
//       實力、獎勵與舊版十二月相同；客棧升到天下名樓的話，照舊是皇帝帶御膳房（duel.js 的 EMPEROR）
const JIDONG = {
  name: '季冬', title: '雲中食仙的弟子', power: 150,
  look: { skin: '#f6dcc8', hair: '#1e2a44', style: ['ponytail'], acc: '#f6f2ea', cloth: '#b8485a', clothS: '#8a3040', accent: '#f6f2ea', pants: '#4a2a34' },
  team: ['季冬', '雲上童子・青', '雲上童子・白'],
  intro: '家師雲中食仙受了雲伯的託付，想看看這間客棧這一年變成了什麼樣子。可是天規不准仙人插手人間的事，連替人「看看」都不行，所以只好派我來。在下季冬，請賜教。',
  winLine: '我輸了。師父的筆記第一頁就寫著：「輸了，就要說一聲『服』。」……我服了。',
  loseLine: '你們的心意是有的，只是火候還差一點。這句話，我會原封不動帶回去給師父。',
};
if (typeof CHALLENGERS !== 'undefined' && CHALLENGERS[11]) Object.assign(CHALLENGERS[11], JIDONG);
if (typeof STORY !== 'undefined') STORY.finalDuel = [
  ['narr', '十二月初九，一大早就下起了雪。一位穿梅紅棉袍的姑娘踩著雪走過來，背上背著一口用白布裹著的鍋，身後還跟著兩個梳雙髻的小童。'],
  ['narr', '她在門口站定，從懷裡拿出一本翻到起毛的筆記，翻一頁，就抬頭看一眼招牌，對了好幾遍才把筆記收回去。'],
];

// 營業時飄過的殘影與記憶閃現
const FINAL_MEMO = [
  '另一個阿蓮從你身邊走過，端著一道你們還沒學會的菜。你一眨眼，她就不見了。',
  '櫃檯後面坐著另一個你，正在打算盤。那個你抬起頭來看到了你，嚇了一跳，撥錯了一顆珠子。',
  '【記憶閃現】某一年的冬天，客棧裡只有三張桌子，你和阿蓮把一個饅頭分成兩半，一人吃一半。可是你不記得自己過過那樣的冬天。',
  '靠窗的那一桌同時坐著兩批客人，兩批人的影子疊在一起，各吃各的，誰也沒有發現對方。',
  '【記憶閃現】有人在灶房門口等你，一直等到半夜，還替你留了一碗湯。你想不起來那個人是誰，只記得湯是熱的。',
  '跑堂的夥計背後，還跟著另一個半透明的夥計，兩個人手上端的菜不一樣。',
  '【記憶閃現】某一輪的團圓飯，桌上多擺了一副沒有人用的碗筷。有人說：「給還沒到的人。」',
  '那個聲音又出現了，比上次近了一點：「……你看得到嗎？那些都是真的發生過的事。」',
  '門口的招牌晃了一下。有一瞬間，掛在上面的是一塊你從來沒有見過的舊匾額。',
  '【記憶閃現】你想起自己把同一道菜燒焦過，一次又一次，多到數不清。可是只有一年的時間，怎麼可能燒焦那麼多次？',
];

// v30l：雲中食仙的傳說（拾光說出湯勺的那天早上，步千山和海若說起；之後在主線任務卡上看得到）
const FINAL_LEGEND = [
  '三千年前，凡間有一個廚子，一輩子只想熬出一碗讓人「捨得放下碗」的湯。他在雲頂山上熬了三年。湯熬好的那一天，雲從鍋裡升了起來，把他連人帶勺子一起接到了天上。',
  '從此他就住在雲上，不會老，也不在輪迴裡面。天規准許他自己下凡吃飯，可是不准他插手人間的事，受人託付、替人辦事都算插手。走遍九州的人都說，只要是被他說過一聲「好」的館子，一百年都不會倒。',
  '天規裡只有一個例外：凡人自己開的賭局，願賭服輸，不算插手。他跟守燈的海若說過，要等到哪一天，有一間客棧的灶火夠旺，敢跟他賭一局。',
  '他是雲伯的老朋友。他手上的那把湯勺，是當年從雲頂山帶到天上去的，三千年來沒有碰過人間的灶，也不在任何一輪裡面，所以能敲碎輪迴沙漏。',
];
const FINAL_HR = 'haire';   // 海若：記得上一輪的守燈人，最終主線的主要角色之一
const finCN = (n) => { const d = '零一二三四五六七八九'; n = Math.floor(n); if (n < 10) return d[n]; if (n < 20) return '十' + (n % 10 ? d[n % 10] : ''); if (n < 100) return d[Math.floor(n / 10)] + '十' + (n % 10 ? d[n % 10] : ''); return String(n); };

// v30l：選擇不敲碎之後的每一輪：海若加入的隔天早上，她認出了拾光（海若記得上一輪的事）
if (typeof STORY_DAYS !== 'undefined') STORY_DAYS.push({ id: 'fin_hr_sg',
  // 真結局之後再開一輪是新的世界，海若也不記得他，這段不播（作者 2026-12-13 第 53 題）
  cond: () => !!(G.final && G.final.spared && !G.final.broken && G.companions[FINAL_HR] && G.companions.shiguang),
  lines: () => {
    const n = Math.max(1, G.final.n || 1);
    return [
      ['narr', '一早，海若提著燈走進大堂，剛過門檻就站住了。拾光正拿袖子擦櫃檯上那只更漏。'],
      [FINAL_HR, '……拾光。'],
      ['shiguang', '妳記得？'],
      [FINAL_HR, '嗯。好久不見。'],
      ['shiguang', '今年總算有個人，不用我從「初次見面」說起。'],
      ['player', '你們認識？'],
      [FINAL_HR, '認識很久了。你忘了也沒關係，我們兩個會替你記著。'],
    ];
  } });

// v198：真結局子時過了以後，戀人說的那一句（沒列到的用原本的句子）
const FINAL_LOVER = {
  lian: '那……明年的今天，你也要在這裡喔。阿蓮會磨好兩個人喝的豆漿。',
  qing: '明年的今天，你要是敢不在，我就提著劍去把你找回來！……我說真的。',
  mo: '功名嘛，在下今年不求了。只求明年今天對帳的時候，掌櫃還坐在旁邊。',
  jiu: '明年的今天，奴家還要在這裡跟你喝酒。你要是敢讓奴家一個人喝，狐狸可是會記仇的。',
  tie: '說好了喔，明年今天你也要在！你要是敢不在，我就打一條鐵鍊，去把你拴回來！',
  jinling: '明年的今天，你給我坐在同一個位子，我做的菜你要第一個吃。說定了，不准賴皮。',
  shenyan: '明年的今天，我會在這裡。你也要在。這件事我已經寫進案卷了，誰都不能改。',
  ruyan: '明年的今天，我要把這一晚的事說給客人聽。你一定要坐在台下，不然這一回我就不開講了。',
  aishan: '明年今天我的駱駝還拴在你門口，哪裡也不去！你也一樣，哪裡都不准去。',
  baizhi: '明年的今天，你不准生病，也不准受傷。別想瞞我，我一把脈就知道。',
  moyu: '……明年，我還在這裡。',
  hongxiao: '明年的今天，我還要拉你跳一支舞。你要踩我幾腳都隨便你，可是人一定要在。',
  qiushui: '明年的今天，我把船停在溪邊等你，誰都不載。……你一定要在。',
  haire: '從今天起，我也會忘記事情了。所以明年今天你要在，把今晚的事再說一遍給我聽。',
  mohui: '明年今天是什麼樣子，鏡子裡照不到。我們兩個一起走過去看吧。',
  zhongwan: '明年今天，這一更還是我來報。你要站在我旁邊聽。',
  guqu: '明年的今天，我想彈一首新的曲子。要有你在，我才彈得下去。',
  yaoguang: '天上的每一年都長得一樣。明年會怎麼樣，我也不知道呀。你要在喔，說好了！',
  yan: '明年的今天，茶還是由你來泡。記得，放三撮，不是三把。',
  xueshou: '明年今天，本座還要坐在這裡嫌你鹽放少了。你不准不在。',
  shiguang: '明年的今天會發生什麼事，我不知道。可是你要在。……只有這一件，我想先跟你說好。',
  shan: '明年今天，俺睡前還是要繞客棧走三圈。你陪俺走，少一圈都不行。',
  xiaoqi: '明年今天我要演一個新的把戲！你要坐在台下喔，不准閉眼！',
};

const Final = {
  on: null, gh: { next: 12, on: 0, acc: 0 },
  rec() { try { const s = localStorage.getItem(FINAL_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
  started() { return !!(typeof G !== 'undefined' && G && G.final); },
  broken() { return !!(Final.started() && G.final.broken); },
  // 最終主線已經結束：敲碎了（真結局），或選擇不敲碎（沙漏之內）
  sealed() { return !!(Final.started() && (G.final.broken || G.final.spared)); },
  // 迴廊開放了沒（舊存檔沒有 stage：當成已經開放）
  open() { return !!(Final.started() && !Final.sealed() && (!G.final.stage || G.final.stage === 'open')); },
  // 還在輪迴裡、主線進行中：營業時會看到殘影
  haunt() { return !!(Final.started() && !Final.sealed() && !G.final.done); },
  key(k) { return !!(Final.started() && (G.final.keys || {})[k]); },
  clue(k) { return !!(Final.started() && (G.final.clues || {})[k]); },
  // 時砂 → 樓層的砂牆；去過的最深一層也記在主線裡（帶到下一輪）
  flags() {
    if (!Final.open() || !G.dungeon) return;
    FINAL_KEYS.forEach((e, i) => { if (!e.item && Final.key(e.k)) G.dungeon.flags['jieKey' + (i + 1)] = true; });
    G.dungeon.reach = G.dungeon.reach || {};
    const r = Math.max(G.dungeon.reach.jie || 0, G.final.reach || 0);
    if (r) { G.dungeon.reach.jie = r; G.final.reach = r; }
  },
  // 把最終祕境和頭目接上／拿掉（沒開啟時不影響圖鑑與蒐集的數量）；拾光加入後才排進夥伴順序
  sync() {
    const w = Final.open();
    if (w) Final.flags();
    if (typeof COMPANION_ORDER !== 'undefined' && typeof G !== 'undefined' && G && G.companions) {
      const i = COMPANION_ORDER.indexOf(FINAL_MATE), has = !!G.companions[FINAL_MATE];
      if (has && i < 0) COMPANION_ORDER.push(FINAL_MATE); else if (!has && i >= 0) COMPANION_ORDER.splice(i, 1);
    }
    if (w === Final.on) return w;
    Final.on = w;
    const floorOf = (h) => { const a = DUNGEONS[h.area]; return a && a.floors.find(f => f.id === h.floor); };
    if (w) {
      Object.assign(ENEMIES, FINAL_ENEMIES); DUNGEONS.jie = FINAL_AREA;
      try { Heaven.sync(); } catch (e) { Dbg.err(e, 'v30final'); }   // 異種名單要等雲海天闕接進來才齊
      Final.wilds();
      if (!EX_AREA_ORDER.includes('jie')) EX_AREA_ORDER.push('jie');
      for (const h of FINAL_HIDDEN) { const f = floorOf(h); if (f) { f.special = f.special || {}; if (!f.special[1]) f.special[1] = h.ev; } }
      if (typeof BESTIARY_WHERE !== 'undefined') Object.assign(BESTIARY_WHERE, { shazuo: ['q5'], shaci: ['jy2'], shalai: ['f5'], sisui: ['jl5'] });
      if (typeof BESTIARY_INFO !== 'undefined') Object.assign(BESTIARY_INFO, FINAL_INFO);
      if (typeof BOSS_LOOT !== 'undefined') { for (const e of FINAL_KEYS.slice(0, 3)) BOSS_LOOT[FINAL_HIDDEN.find(h => h.key === e.k).id] = () => [`「${e.name}」`, '名聲 +150', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`]; BOSS_LOOT.sisui = () => ['名聲 +500']; }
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
  // 迴廊小怪（作者 2026-12-23）：每一場都是隨機一種祕境異種（Elite86.chance），等級照樓層；只有劇情裡才有的異種（ELITE86.OWN）不會出現
  // 同夥是隨機的一般妖物。打倒異種照平常記進圖鑑，跟在牠原本的祕境打倒一樣；掉落乘 FINAL_AREA.dropK（Explore.dropK）
  wilds() {
    for (const f of FINAL_AREA.floors) f.enemies = Object.keys(ELITE86.N).filter((id) => Elite86.isVar(id)).map((id) => [id, f.lv]);
  },
  _L() {
    const L = [];
    // v202：出門採集、離店的人不說話（在祕境裡、年底結局照舊）
    L.say = (id, t) => { if (G.companions[id] && (Game.phase === 'ending' || (typeof Explore !== 'undefined' && Explore.run) || Here202.in(id))) L.push([id, t]); return L; };
    L.n = (t) => { L.push(['narr', t]); return L; };
    L.p = (t) => { L.push(['player', t]); return L; };
    L.hr = (t) => { if (COMPANIONS[FINAL_HR]) L.push([FINAL_HR, t]); return L; };   // 海若一定在場（最終主線開始後會自己上門）
    return L;
  },
  // ---------- 海若：殘影出現的隔天自己上門，還沒加入就加入 ----------
  hrNeed() { return !!(typeof G !== 'undefined' && G && COMPANIONS[FINAL_HR] && !G.companions[FINAL_HR] && (typeof Cycle === 'undefined' || !Cycle.ng || Cycle.ng())); },
  hrArriveLines(L) {
    L.n('門口飄來一股燈油的味道。一個穿海青色長衣的女子站在那裡，手裡提著一盞還亮著的燈。');
    L.hr('{P}，你現在還不認得我吧？沒關係，每一年剛見面都是這樣。');
    L.hr('我叫海若，在歸墟的海眼守燈。歸墟裡的時光跟外面不一樣，沙漏翻回去的時候，那裡的日子不會跟著倒回去，所以以前的事我都記得。三百年了，每一年我都記得。');
    L.hr('昨天晚上，我的燈晃了一整夜，海眼底下有東西鬆開了。所以這一次，我想待在你們身邊看著。');
    L.p('（明明是第一次見面的人，可是這股燈油的味道……我怎麼覺得在哪裡聞過？）');
    L.n('守燈人海若加入了！');
    return L;
  },
  hrJoin() {
    if (!Final.hrNeed()) return;
    State.addCompanion(G, FINAL_HR);
    try {
      if (G.visitors) G.visitors = G.visitors.filter(v => v.id !== FINAL_HR);
      for (const r of G.rooms || []) { if (r.occ === 'L:' + FINAL_HR) r.occ = null; if (r.hold === 'L:' + FINAL_HR) r.hold = null; }
    } catch (e) { Dbg.err(e); }
    if (G.final) G.final.hrDay = G.day;
  },
  // 舊存檔：殘影那天已經過了、海若還沒加入——下一段主線劇情前先讓她上門
  hrEnsure(lines) {
    if (!Final.hrNeed()) return lines;
    const H = Final.hrArriveLines(Final._L());
    Final.hrJoin();
    return [...H, ...lines];
  },
  // 海若在不在這一趟探索的隊伍裡（不在的話，她提著燈跟到最深處）
  hrInParty() { try { return !!(typeof Explore !== 'undefined' && Explore.run && (Explore.run.party || []).includes(FINAL_HR)); } catch (e) { return false; } },
  // ---------- 一、全蒐集：慶祝 → 求救 ----------
  celebrateHTML() {
    let chips = '';
    try { chips = Collect2.items().map(i => `<span class="fin-chip">${i.name} ${Math.min(i.have, i.total)}/${i.total}</span>`).join(''); } catch (e) { Dbg.err(e); }
    return `<div class="fin-cele"><div class="fin-cele-star">✦ ✦ ✦</div><h2>萬象之卷・全數收齊</h2>
      <p>夥伴、怪物、道具、裝備、菜餚，五種圖鑑，一樣都沒有少。</p>
      <div class="fin-col">${chips}</div><p class="fin-cele-sub">恭喜，少掌櫃。</p></div>`;
  },
  voiceLines() {
    const L = Final._L();
    L.n('你正在櫃檯後面對帳。算盤珠子才撥到一半——');
    L.push([FINAL_VOICE, '……你聽得到我的聲音嗎……'], [FINAL_VOICE, '……救救我……']);
    L.p('……誰？');
    L.n('大堂裡沒有別人。灶上的水剛滾，阿蓮在後院晾抹布。');
    L.say('lian', '少掌櫃，你在跟誰說話？');
    L.p('沒有啊。大概是昨晚對帳對得太晚了，才會聽錯。');
    L.say('lian', '就說了呀，帳要白天算。晚上算的帳，隔天看起來都像鬼畫符。');
    L.n('你揉揉耳朵，把剩下的帳算完。客棧照常開門。');
    return L;
  },
  // 第二天早上：大家也看到了
  echoLines() {
    const L = Final._L();
    L.n('隔天早上，開門之前。');
    L.say('lian', '少掌櫃，我昨天看到「我」了。另一個我，在擦同一張桌子。');
    L.say('lian', '她擦得比我乾淨。……憑什麼呀。');
    L.say('lubu', '吾也看到另一個呂布了！他端菜端得四平八穩，連一滴湯都沒有灑出來。這個人一定是冒牌貨！');
    L.say('mo', '在下也撞見另一個在下，正在打算盤。偷看了一眼{她|他}的帳，跟在下的分毫不差，連算錯的地方都一樣。');
    L.say('mohui', '不是幻覺。那是別的時候的我們，正在做同樣的事。鏡子照得出來。');
    if (Final.hrNeed()) Final.hrArriveLines(L);
    else L.hr('門口那盞燈昨晚晃了一整夜，可是昨晚沒有風。在歸墟，燈要是這樣晃，底下一定有東西鬆開了。');
    L.hr('還有一件事要告訴你們。每一年快翻過去的那一夜，海眼底下都有人在哭。我聽了三百年，一直以為那是海浪的聲音。');
    L.hr('你昨天聽到的那個聲音，就是那個人。{她|他}沒有在哭，{她|他}在喊人。');
    L.p('（還有那些突然冒出來的記憶。那樣的冬天，我沒有過過啊。）');
    L.p('先開門吧。想不明白，客人也照樣要吃飯。');
    return L;
  },
  // 第三天早上：從沒出現過的客人來住店
  guestLines() {
    const L = Final._L(), B = 'buqian';
    L.n('一早，門口站著一位背大竹筒的客人，筒裡插滿了捲起來的紙。他一邊進門，嘴裡一邊數著數。');
    L.push([B, '……一千三百二十六、一千三百二十七。到了。掌櫃的，在下住店。上房一間，先住十天。'], [B, '在下步千山，畫輿圖的。走到哪裡就量到哪裡，天下的路各有幾步，都在這些紙上。']);
    L.hr('{P}。這個人我沒有見過。'); L.p('新客人嘛，沒見過不是很正常？');
    L.hr('這三百年來，從燈塔上看得見的每一張臉，我都記得。裡面沒有他。');
    L.n('你在帳本上寫下他的名字，越寫越覺得奇怪。鎮上進進出出的客人你大多記得，這個名字卻從來沒有聽過，就像帳本上平白多出來一個人。');
    L.push([B, '對了，貴寶地這幾天有點古怪。在下量出來的步數，跟以前對不上了。']);
    L.n('步千山住進了二樓的客房。上樓的時候，他又數了一遍台階。');
    L.n('【最終主線「' + FINAL_NAME + '」】向住店的步千山打聽：「劇情」頁的主線任務卡上有按鈕。');
    return L;
  },
  askLines() {
    const L = Final._L(), B = 'buqian';
    L.push([B, '掌櫃的是來問步數的？坐，在下把圖攤開給你看。'], [B, '從鎮外三里的岔路口，到後山山腰。這段路在下十年前量過，三千零四十步。前天再量一次，三千零四十一步。']);
    L.p('就差一步？數錯了吧？');
    L.push([B, '在下這輩子只數錯過一次。那是成親那天，在下數賓客數到一半，新娘子進來了。從那以後，就再也沒有數錯過。'],
      [B, '山是不會自己長高的。多出來的那一步就在山腰上，那裡裂開了一道縫，縫裡頭是一條走廊。在下沒敢進去。'],
      [B, '還有一件怪事。在下每次走到那個岔路口，都繞著鎮子走，從沒想過要進來。這一回那道縫一裂開，在下才「想起來」這裡有個鎮子。']);
    L.p('（外面的人一直進不來，山上裂了一道縫，才進得來。那個求救的聲音，會不會就是從縫裡傳出來的？）');
    if (Here202.in(FINAL_HR)) L.hr('一定是。那種地方大概很暗，你們進去以後，腳步放慢一點。');
    L.push([B, '掌櫃的要是想去看，這張圖就拿去。在下別的都不求，只要你回來告訴在下，裡頭一共有幾步就好。'],
    ['player', '好，我回來一步一步數給你聽。']);
    L.n('【碎裂迴廊】夜間祕境多了「碎裂迴廊」。前三層往下各有一道砂牆。');
    return L;
  },
  ask() {
    if (!Final.started() || G.final.stage !== 'guest') return;
    if (typeof Game !== 'undefined' && (Game.phase === 'business' || Game.phase === 'explore')) return UI.toast('打烊之後再去找他');
    try { UI.closeModal(); } catch (e) { Dbg.err(e); }
    UI.dialog(Final.askLines(), () => {
      G.final.stage = 'open'; Final.sync();
      try { UI.renderTop(); if (UI.renderTabBody) UI.renderTabBody(); } catch (e) { Dbg.err(e); }
      UI.toast('夜間祕境「碎裂迴廊」開放了');
    });
  },
  // 拿到時砂／線索之後，隔天早上大家的反應
  morning(k) {
    const L = Final._L();
    if (k === 'k1') {
      L.n('隔天早上，你把昨晚的事告訴了大家。迴廊裡有個聲音，你們每一輪發生過的事，{她|他}全記得。');
      L.say('lian', '等一下！那{她|他}記不記得，那鍋湯到底放薑了沒有？');
      L.p('{她|他}說放了。……是我輸了。');
      L.say('lian', '我就知道！……奇怪，我又不記得這件事，我在得意什麼呀。');
      L.hr('{她|他}說{她|他}記了一千多年？我在燈塔上記了三百年，還以為已經夠久了。');
      L.hr('原來沙漏底下還有一個人。{她|他}記的時間是我的三倍，從頭到尾，就{她|他}一個人。');
      if (Here202.in('lubu') && Here202.in('yan')) { L.say('lubu', '{她|他}記得一千多年的事？那吾輸給劍無歸的次數……{她|他}也數著？'); L.say('yan', '不用{她|他}記。我記得。'); }
      L.n('【昨日之砂】碎裂迴廊第一層的砂牆可以過了。');
    } else if (k === 'k2') {
      L.n('隔天早上。');
      L.say('zhongwan', '我在天闕的時候只管報今晚的更。至於明天，沒想過。……你們也一樣。這裡的人，沒有一個走到過明年。');
      L.p(Here202.in('zhongwan') ? '等沙漏停了，日子就走得到除夕，也走得到明年。除夕那一夜的更，到時候就請妳來報。' : '等沙漏停了，日子就走得到除夕，也走得到明年。');
      L.hr('守護靈每翻一次沙漏，那一年的時光就會留一點在它身上。難怪歸墟的燈照不到它，它身上積了太多時光，比歸墟還要深。');
      if (Here202.in('aniu')) L.say('aniu', '俺不懂。它那麼強，為啥不直接把俺們趕出去？'); else L.p('它那麼強，為什麼不直接把我們趕出去？');
      if (Here202.in('mohui')) L.say('mohui', '它不在乎。它只管翻沙漏。我們做了什麼，到了隔年，在它那裡都不算數。'); else L.hr('它不在乎。它只管翻沙漏。我們做了什麼，到了隔年，在它那裡都不算數。');
      L.p('那我們就做一件隔年還算數的事。');
      L.n('【此刻之砂】碎裂迴廊第二層的砂牆可以過了。');
    } else if (k === 'k3') {
      L.n('隔天早上。你把窗外看到的事告訴了大家。大堂裡粥都結了一層皮，還沒有人動勺子。');
      L.say('qing', '等一下！所以這一千多年，我們都是被人當成戲在看？');
      L.say('lian', '可是……他們看到我端錯菜，會笑耶。會笑的人，不會太壞吧？');
      L.say('lubu', '有人在看吾？看了一千多年？那吾轅門射戟那一箭，他們看到沒有？');
      if (Here202.in('shenyan')) {
        L.say('shenyan', '我查的案子……每一年都是從頭查起？');
        L.n('沒有人接話。');
        L.say('shenyan', '難怪有幾條路，我第一次走就知道哪裡有石頭。');
      }
      L.hr('因為捨不得結束，所以一次又一次重來。這種心情，我這個守燈的人懂。只是被人捨不得的那一邊，就哪裡也去不了了。');
      // v198：海若的專屬支線做完，才想起來等的是娘；還沒做完就只記得有一艘船
      L.hr(MateQuest.n(FINAL_HR) >= 3 ? '我娘出海的那一天，我也捨不得。所以那盞燈我點了三百年，一步都沒有離開過燈塔。'
        : '以前有一艘船沒有回來，是誰的船，我已經想不起來了。那盞燈捨不得熄，一點就點了三百年。');
      L.p('那個聲音說，我們把這裡的一切都看完了，沙漏才沒了力氣。要動手就趁現在。');
      L.n('【來日之砂】碎裂迴廊第三層的砂牆可以過了。');
    } else if (k === 'c4') {
      const B = 'buqian';
      L.n('隔天早上。你把拾光的事告訴了大家。');
      L.say('lian', '{她|他}想看我「第二年」煮什麼？……怎麼辦，第二年的菜單，我從來沒想過呀。');
      L.hr('你是說，每一年發生的事{她|他}全都記得？');
      L.hr('我以為能一年一年記下去的，只有我。莫回的鏡子照得到別的時候的影子，不過{她|他}自己也不知道照到的是哪一天。每一年到了最後，大家都忘了，燈塔上就剩我一個人。');
      L.hr('{她|他}一直在沙漏底下，記得比我還久。……下次見到{她|他}，我想跟{她|他}說一聲辛苦了。');
      L.say('lubu', '那還等什麼！把那個守護靈打倒，看誰還敢去翻沙漏！');
      L.p(Here202.in('lubu') ? '嗯。拾光也是這麼說的。守護靈就在沙漏前面。' : '拾光說，只要把守護靈打倒，就沒有人會再翻沙漏了。守護靈就在沙漏前面。');
      L.hr('它身上有一千多年的時光，不好對付。先把傷養好，藥帶齊再去。');
      L.say('lian', '等打完了，請{她|他}上來吃飯好不好？那副「給還沒到的人」的碗筷，說不定就是{她|他}的呀。');
      L.n('【沙漏之心】守護靈就在碎裂迴廊的最深處。');
    }
    return L;
  },
  // 贏了食仙的那一夜
  nightLines(k) {
    const L = Final._L(), X = { name: SHIXIAN_DUEL.name, look: SHIXIAN_DUEL.look };
    if (k !== 'k4') return L;
    L.n('打烊了，食仙沒有走。他把那把湯勺擦了擦，放在你剛才端上來的空碗裡。');
    L.push([X, '願賭服輸。這把勺子跟了老夫三千年，今天輸給你了。']);
    L.p('沙漏的事，前輩早就知道了？');
    L.push([X, '仙人不在輪迴裡面。你們每一年做了什麼事，老夫在雲上都看得見，' + finRounds() + '年，一年也沒漏掉。'],
      [X, '天規不准仙人插手人間的事，老夫只能乾看著，等你們哪一年自己找到沙漏底下的那一位，再自己來找老夫賭。'],
      [X, '今天的菜，比老夫看過的每一年都好。拿去吧。敲完記得洗，那是喝湯用的。']);
    L.n('食仙站起來要走，經過海若身邊的時候，又停下了腳步。');
    L.push([X, '守燈的丫頭，三百年前妳煮給老夫的那碗粥，鹹了一點。']);
    L.hr('您那天說，要等一間灶夠熱的館子。');
    L.push([X, '嗯。就是這一間。妳沒白等，老夫也沒白等。'],
    ['narr', '他走出門口，停在屋頂上的那朵雲晃了晃，也跟著飄走了。']);
    L.n('【雲中仙勺】到手了。帶著它到碎裂迴廊的最深處。');
    return L;
  },
  // ---------- 雲中食仙：只在最終主線裡上門（拾光說過湯勺的事之後，story-11 的 v179spoon） ----------
  sxOn() { const F = Final.started() ? G.final : null; return !!(F && Final.open() && F.sxTold && !F.done && !F.choose && !Final.key('k4') && F.sxNext != null); },
  sxToday() { return Final.sxOn() && G.day >= G.final.sxNext && G.day < TOTAL_DAYS; },
  sxDuel(next) {
    UI.dialog([['narr', '一早，一朵雲飄到桃溪鎮上空，停在雲來客棧的屋頂上不走了。']], () => Duel.start(next, SHIXIAN_DUEL));
  },
  sxFinish(won) {
    const D = Duel, sp = SHIXIAN_DUEL, X = { name: sp.name, look: sp.look };
    for (const id of new Set((D.slots || []).map(s => s.chef))) {
      const c = G.companions[id]; if (!c) continue;
      c.attr.cook = Math.min(100, c.attr.cook + (won ? 2 : 1));
      if (won && id !== 'player') Aff.add(c, 5);
    }
    D.sp = null;
    D.result = { won, repDelta: won ? sp.reward.rep : 0, special: true };
    const lines = [[X, won ? sp.winLine : sp.loseLine]];
    if (won) {
      G.final.keys = G.final.keys || {}; G.final.keys.k4 = true; G.final.night = 'k4';
      G.money += sp.reward.money; G.rep += sp.reward.rep;
      const got = ['「雲中仙勺」', `${U.n(sp.reward.money)} 文`, `名聲 +${sp.reward.rep}`];
      if (sp.reward.recipe && State.learn(sp.reward.recipe)) got.push(`菜譜「${RECIPE[sp.reward.recipe].name}」`);
      lines.push(['narr', `（總分 ${D.sumMine} : ${D.sumTheirs}）獲得：${got.join('、')}`], [X, '湯勺晚上再給你。老夫想在這裡吃一頓你們做的晚飯。']);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('☁', `贏了雲中食仙 ${D.sumMine}:${D.sumTheirs}，拿到雲中仙勺`);
    } else {
      G.final.sxNext = G.day + SX_RETRY;
      lines.push(['narr', `（總分 ${D.sumMine} : ${D.sumTheirs}）`], ['narr', D.close ? `只差一點點。食仙臨走之前，又多嚐了一口你們的壓軸菜，說：「火候到了。」（${SX_RETRY} 天後他會再來）` : `食仙放下筷子，回到屋頂那朵雲上去了。（${SX_RETRY} 天後他會再來）`]);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('☁', `輸給雲中食仙 ${D.sumMine}:${D.sumTheirs}`);
    }
    UI.closeModal();
    UI.dialog(lines, () => { UI.renderTop(); const cb = D.onDone; D.onDone = null; cb && cb(); });
  },
  // ---------- 打倒司歲之後：敲不敲碎沙漏 ----------
  chooseLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.push([S, '敲下去之前，有幾件事你得先知道。'],
      [S, '這個一直重來的世界，是靠這座沙漏撐著的。沙漏一碎，就到這裡為止，不會再有下一輪了。'],
      [S, '大家會往前走，走到真正的明天。往後的日子，一天只過一次。有些事會記得，有些事會忘掉。'],
      [S, '你這幾輪存下來的東西，也會跟著輪迴一起散掉，再也拿不回來了。'],
      [S, '這是最後的機會了。不敲的話，等初十的子時一到，沙漏照樣翻過去，你們又會忘了彼此，也忘了今天的事。我不會忘。下一輪我一樣會去敲客棧的門。'],
      [S, '我再問你一次。{P}，你真的要讓這一切結束嗎？'],
      ['player', '（一把湯勺能有多重？……可是我怎麼就是舉不起來。）']);
    L.n('海若把燈放在沙漏旁邊。燈光透過琉璃，裡面的砂一粒一粒亮了起來。');
    L.hr('如果敲碎了沙漏，我也會跟大家一樣開始忘記，這三百年的事會慢慢淡掉。不過那樣也好，我就不用再一個人記著了。');
    L.hr('要是選擇再過一年，所有的事我照樣會記得，也會記得拾光。以後記得的人，就不只我一個了。');
    L.hr('不管是哪一邊，我都撐得住。你就選你想過的日子吧。');
    if (G.partner && G.companions[G.partner] && G.partner !== FINAL_HR) {   // v202：戀人沒有一起進祕境，就想起出門前說過的話
      if (typeof Explore !== 'undefined' && Explore.run ? Explore.inParty(G.partner) : Here202.in(G.partner)) L.push([G.partner, '不管你選哪一邊，我都會陪著你。']);
      else L.p(`（出門之前，${State.name(G.partner)}跟我說過：「不管{你|妳}在裡面做了什麼決定，我都在這裡等{你|妳}。」）`);
    }
    return L;
  },
  smashLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('你舉起那把湯勺。它在仙人手裡舀了三千年的湯，一天也沒有在這座沙漏裡待過。你朝琉璃敲了下去。');
    L.n('「叮。」聲音很輕，就像筷子碰到了碗沿。一道裂紋從勺尖碰到的地方往上爬，爬過了' + finRounds() + '年。');
    L.n('沙漏碎了。砂沒有落下來，一粒一粒往上飄，越飄越高。每一粒砂裡面都有一個日子，亮一下就散了。');
    L.n('書庫盡頭那扇窗還亮著。拾光朝著那片光鞠了一個躬。');
    L.push([S, '謝謝你們看了這麼久。接下來的日子，我們想自己過。不過還是歡迎你們來吃飯。']);
    L.n('海若伸手接住一粒往上飄的砂。砂在她掌心亮了一下，散了。');
    L.hr('剛才那一粒，是我第一次在塔上看見這間客棧點燈的那一天。');
    L.hr('那天你們燒焦了一鍋湯，整條街都在咳嗽。我一個人在塔上笑，笑完了也沒有人可以說。');
    L.hr('這一天我記了好多年。現在，讓它走吧。往後我要記的，是跟你們一起過的日子。');
    L.n('（輪迴沙漏，碎了。）');
    return L;
  },
  spareLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('你把湯勺收回了懷裡。');
    L.n('拾光看看你，又看看你懷裡露出來的那截勺柄，點了點頭。');
    L.push([S, '……嗯。'], [S, '這是你們選的日子。那我就繼續陪你們過。'],
      [S, '沙漏翻過去以後，你們會忘了今天，也會忘了我。沒關係。'], [S, '我記得就好。我很會記得。']);
    L.hr('我也會記得。');
    L.push([S, '……妳願意？']);
    L.hr('歸墟裡的時光跟外面流得不一樣，所以以前的事我都記得。往後的每一年，我都會記得{妳|你}，也會記得今天的事。');
    L.hr('以後不用{妳|你}一個人記了。我們兩個一起記。');
    L.push([S, '……嗯。一起記。']);
    L.n('最後一粒砂落了下來。沒有人去碰它，沙漏自己翻了過來。這一次，底下沒有人被壓回去。');
    return L;
  },
  // 抉擇之後：還在祕境裡就照常離開（離開時播結局）；不在祕境裡（例如讀檔）就直接播
  after() {
    if (Explore.run) {
      // 再過一輪：這一年還要接著過，照常結算（體力、好感、夜裡的時間、沒帶出門的藥），按「回到客棧」才關
      if (!(G.final && G.final.done) && !Explore.run.over) return Explore.finish(false);
      // 真結局直接播：先把沒帶出門的藥放回去，通關紀錄才帶得走
      Pot100.unstash();
      return Explore.close();
    }
    Final.ending();
  },
  // 依最終主線的狀態播結局；沒有要播的回傳 false
  ending() {
    const F = Final.started() ? G.final : null; if (!F) return false;
    const mode = F.done && !F.shown ? 'good' : F.spared && !F.spareShown ? 'spare' : F.bad && !F.done && !F.spared && !F.badShown ? 'bad' : null;
    if (!mode) return false;
    if (mode === 'good') F.shown = true; else if (mode === 'spare') F.spareShown = true; else F.badShown = true;
    if (typeof Explore !== 'undefined') { Explore.run = null; Explore.floaters = []; Explore.parts = []; }
    try { Game.phase = 'ending'; UI.renderTop(); Game.stageEnding(); } catch (e) { Dbg.err(e); }
    UI.dialog(mode === 'good' ? Final.endLines() : mode === 'spare' ? Final.spareEndLines() : Final.badLines(), () => Final.finish(mode));
    return true;
  },
  // 真結局
  endLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('你們從裂痕裡走出來，山腰上那道縫在身後慢慢合攏了。拾光走在最後面，一腳深一腳淺。');
    L.push([S, '等我一下。我是沙漏裡生出來的，沒有像人那樣學過走路，到現在還是走不太穩。']);
    L.n('回到客棧已經是深夜了，可是沒有人去睡。所有人都擠在大堂裡，盯著櫃檯上那只更漏。');
    L.say('lian', '子時……快到了。');
    L.n('十二月初十，子時。');
    L.n('沒有人說話。更漏又滴了一聲。');
    L.n('什麼都沒有發生。');
    L.say('lubu', '吾剛才眨了一下眼睛。有沒有錯過什麼？');
    L.say('mohui', '沒有。什麼都沒有發生。');
    L.push([S, '一千多年了。……這是第一次。']);
    L.say('zhongwan', '子時過了，日子還在往前走。走得到除夕。……也走得到我一直在問的那個明天。');
    L.n('阿蓮先哭了出來。旁邊好幾個人也跟著紅了眼睛，拿袖子擦了又擦。');
    L.say('lian', '阿蓮沒事……阿蓮只是忽然很想知道，明天早上的豆漿要磨幾斤。');
    L.hr('我不用再替誰記著了。從今天起，大家都會記得，也都會忘記。普通人就是這樣。');
    L.hr('門口那盞燈，今晚可以熄了。……還是留著吧，以後給晚到的客人照路。');
    if (G.partner && G.companions[G.partner]) L.push([G.partner, FINAL_LOVER[G.partner] || '那說好了，明年的今天你要在，以後每一年都要在。'], ['player', '嗯。這一次，說了算數。']);
    L.n('天快亮的時候，門外傳來熟悉的腳步聲。');
    L.push(['uncle', '{P}，我回來了。……咦？怎麼全都醒著，還全都在哭？該不會是把我的本錢賠光了吧？'], ['uncle', '我才出門一年而已。']);
    L.p('叔父。你出門很多年了。');
    L.push(['uncle', '……胡說。行囊裡的乾糧都還沒吃完。'],
    ['player', '先進來吧，叔父。湯還熱著，你邊喝，我邊說。'], ...(Story.f('sgTruth') ? FatherNews178.lines(true) : []));
    L.p('步先生，裡頭的步數我一步一步數了。進去的時候走了四千多步，出來的時候只剩三百步。');
    L.push([{ name: NPCS.buqian.name, look: NPCS.buqian.look }, '……這張圖在下畫不出來。就在旁邊寫一行字吧：路會變，掌櫃的沒有騙人。']);
    L.n('步千山退房的時候，在櫃檯上留了一張新畫的輿圖。從岔路口到山腰，又寫回了三千零四十步。');
    L.push([S, '我想留下來。我是沙漏裡長出來的，還不太會過日子，不過我可以邊做邊學。'], [S, '我想先從過年學起。我在沙漏底下看了一千多年，可是一次年也沒有過到。']);
    L.n('——　真結局・' + FINAL_NAME + '　——');
    return L;
  },
  // 壞結局：沒有仙勺，沙漏自己翻了過來
  badLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('砂開始往回流。你們沿著迴廊往外跑，身後的門一扇接一扇地關上。');
    L.n('你們跑出裂痕的時候，天已經亮了，亮起來的卻不是隔天的早上。山腰上的雪正往天上飄，桃樹把花一朵一朵收回了枝頭。');
    L.say('lian', '少掌櫃，我好像……忘了一件很重要的事……');
    L.n('她的話沒有說完。後半句到了嘴邊，就想不起來了。');
    L.hr('……沙漏又翻過去了。這三百年來我看過這麼多次，到現在還是不習慣。');
    L.push([S, '沒關係。我替你們記著。'], [S, '下一輪，等我叫你。到時候記得帶湯勺。']);
    L.hr('我也會記得。到時候我提醒你帶湯勺。');
    L.n('——　假結局・輪迴終結？　——');
    return L;
  },
  // 結局「沙漏之內」：選擇不敲碎沙漏
  spareEndLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('你們從裂痕裡走出來的時候，山腰上的雪正往天上飄，桃樹把花一朵一朵收回了枝頭。這一年要翻過去了。');
    L.say('lian', '少掌櫃，我好像……忘了一件很重要的事……');
    L.n('她的話沒有說完。後半句到了嘴邊，就想不起來了。');
    L.push([S, '沒關係。我替你們記著。'], [S, '等到一月，我會去敲門。到時候你們再認識我一次就好。']);
    L.n('海若提著燈走在最後面。整條山路上，只有她的影子沒有變淡。');
    L.hr('明年在燈塔上，我會先數一數日子。等我上岸那天，再跟{妳|你}說「好久不見」。');
    L.push([S, '嗯。到時候，總算可以換我說「初次見面」以外的話了。']);
    L.n('——　假結局・輪迴終結？　——');
    return L;
  },
  // 選擇不敲碎之後的每一輪第一天：拾光來應徵（大家都不記得他）
  // v30l：第一次說「初次見面」；之後每一輪照第幾次往上數（大家不記得，拾光記得）
  joinLines() {
    if (G.final && G.final.broken) return Final.newWorldJoin();
    const L = Final._L(), S = FINAL_MATE, n = Math.max(1, (G.final && G.final.n) || 1), N = finCN(n);
    L.n('一月初一。你剛掛好招牌，就看見門口站著一個砂金色頭髮的人，看不出年紀，腳邊沒有影子。');
    L.push([S, '初次見面。我叫拾光。']);
    if (n === 1) {
      L.push([S, '請問，這裡缺人嗎？擦桌子、端菜、算帳、打架，我都會一點。']);
      L.p('我們見過嗎？');
      L.push([S, '沒有，這是第一次。……對你們來說，是第一次。']);
      L.say('lian', '好奇怪喔。雲伯回來的那一頓飯，桌上是不是該多擺一副碗筷？……我怎麼覺得，那一副是給{妳|你}的。');
      L.push([S, '……說好的事，我會做到。']);
      L.p('說好的？跟誰？');
      L.push([S, '跟一個已經忘記的人。不要緊，我記得就好。']);
    } else {
      L.n(`（這是拾光第${N}次自己走到這扇門前。${n === 2 ? '上一次的事，你們不記得了。' : '前面那幾次的事，你們都不記得了。'}）`);
      if (n === 2) {
        L.push([S, '上一次我忘了說「初次見面」，這次先補上。']);
        L.p('上一次？客官以前來過嗎？');
        L.push([S, '來過。因為沙漏的事還沒有做完，所以我又來了。這次走得比較快，只在橋頭跌了一跤。'], [S, '店裡的活我也會做。擦桌子、端菜、算帳、打架，我都會一點。']);
      } else if (n === 3) {
        L.push([S, '你接下來會問我，是不是要住店。']);
        L.p('……客官是要住店嗎？');
        L.push([S, '你看，你真的問了。這是第三次了，每一次你都會先問我一句話。我不討厭。'], [S, '我是來幫忙的。沙漏的事還沒有做完，店裡的活我也都會一點。']);
      } else if (n < 10) {
        L.push([S, `第${N}次了。我知道，等我說完第三句話，阿蓮就會請我喝茶。`]);
        L.say('lian', '要不要先進來喝杯茶呀？外面冷。');
        L.push([S, '要。謝謝。每一次都是這杯茶最好喝。']);
      } else {
        L.push([S, `這是我們第${N}次的初次見面。我數得很清楚，一次都沒有少。`], [S, '每一次，你們都還是讓我進門。所以我會一直數下去。']);
      }
      L.say('lian', '好奇怪喔。雲伯回來的那一頓飯，桌上是不是該多擺一副碗筷？……我怎麼覺得，那一副是給{妳|你}的。');
      L.push([S, '說好的事，我會做到。']);
    }
    L.n('沙漏之心「拾光」加入了！（品級：絕世）');
    return L;
  },
  // 真結局之後再開一輪＝新的平行世界，所有人（包括拾光）都從零開始，沒有人記得以前的事（作者 2026-12-13 第 53 題）
  newWorldJoin() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('一月初一。你剛掛好招牌，就看見門口站著一個砂金色頭髮的人，看不出年紀，腳邊沒有影子。');
    L.push([S, '初次見面。我叫拾光。'], [S, '請問，這裡缺人嗎？擦桌子、端菜、算帳、打架，我都會一點。']);
    L.p('{妳|你}是從哪裡來的？');
    L.push([S, '我自己也不知道。我醒過來的時候，就站在鎮口了，只知道要往有燈的地方走。']);
    L.say('lian', '外面冷，先進來喝杯茶吧。');
    L.push([S, '……謝謝。這杯茶很好喝。']);
    L.n('沙漏之心「拾光」加入了！（品級：絕世）');
    return L;
  },
  // 等畫面上沒有對話、視窗，回到準備階段時才播拾光上門
  joinWhenFree() {
    if (Final._joining || typeof document === 'undefined') return;
    Final._joining = true;
    const busy = () => UI.telling() || document.querySelector('#dialog.show') || document.querySelector('#modal.show') || document.querySelector('#overlay.show') || (typeof Game !== 'undefined' && Game.phase !== 'prep');
    let n = 0;
    const tick = () => {
      if (typeof G === 'undefined' || !G || !G.final || G.companions[FINAL_MATE]) { Final._joining = false; return; }
      if (busy()) { if (++n < 1200) setTimeout(tick, 300); else Final._joining = false; return; }
      UI.dialog(Final.joinLines(), () => { Final._joining = false; Final.join(); try { UI.renderTop(); if (UI.renderPrep) UI.renderPrep(); } catch (e) { Dbg.err(e); } });
    };
    setTimeout(tick, 300);
  },
  join() {
    if (!COMPANIONS[FINAL_MATE] || G.companions[FINAL_MATE]) return;
    State.addCompanion(G, FINAL_MATE);
    // v53：至少 60；上一輪做過心意事件的話，v46bond 在加入時已經補到 90，不要蓋回 60
    const c = G.companions[FINAL_MATE]; c.aff = Math.max(c.aff || 0, 60);
    Final.sync();
  },
  // ---------- 總結報告 ----------
  reportHTML() {
    const n = typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : (G.cycle || 1);
    const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
    const comps = State.joined().filter(id => id !== 'player' && id !== FINAL_HR);
    const rel = (id) => G.partner === id ? '戀人' : (G.family && G.family[id]) ? ((ROMANCE[id] && ROMANCE[id].famTag) || '家人') : (G.confidant && G.confidant[id]) ? '知己' : '';
    const col = safe(() => Collect2.items(), []);
    const rows = [
      ['掌櫃', U.esc(G.playerName)],
      ['沙漏翻過的次數', `${finRounds()}次・你記得其中 ${n} 輪`],
      ['客棧', `${safe(() => State.level().name, '')}・名聲 ${Math.round(G.rep)}（${safe(() => State.repTitle(), '')}）`],
      ['銀兩', `${Math.round(G.money).toLocaleString()} 文`],
      ['夥伴', `${comps.length} 位`],
      ['菜譜', `${Object.keys(G.recipes || {}).length} 道`],
      ['怪物圖鑑', safe(() => `${Bestiary.killed()} 種`, '')],
      ['結局畫廊', safe(() => `${Endings.count()}/${Endings.total()}`, '')],
      ['成就', safe(() => `${Achv.count()}/${ACHVS.length}`, '')],
      ['用到的東西', FINAL_KEYS.map(e => e.name).join('、')],
      ['心上人', G.partner && COMPANIONS[G.partner] ? COMPANIONS[G.partner].name : '——'],
    ];
    const colHTML = col.map(i => `<span class="fin-chip">${i.name} ${Math.min(i.have, i.total)}/${i.total}</span>`).join('');
    const mates = comps.sort((a, b) => (G.partner === b ? 1e4 : 0) + G.companions[b].aff + (G.companions[b].affx || 0) - ((G.partner === a ? 1e4 : 0) + G.companions[a].aff + (G.companions[a].affx || 0)))
      .map(id => `<li><img class="pt small" src="${portraitURL(LOOKS[id], 3)}" alt=""><div><b>${COMPANIONS[id].name}</b> ${rel(id) ? `<span class="ep-tier">${rel(id)}</span>` : ''} ${UI.hearts(G.companions[id].aff, G.companions[id].affx || 0)}<br>${safe(() => (Story.epilogue(id) || {}).text, '') || ''}</div></li>`).join('');
    const hc = G.companions[FINAL_HR];
    const hr = hc ? `<li><img class="pt small" src="${safe(() => portraitURL(LOOKS[FINAL_HR], 3), '')}" alt=""><div><b>海若</b> <span class="ep-tier">${rel(FINAL_HR) || '守燈人'}</span> ${UI.hearts(hc.aff, hc.affx || 0)}<br>記了三百多年的守燈人，現在開始學著忘記了。門口的那盞燈她沒有熄掉，說往後要留給晚到的客人。</div></li>` : '';
    const mains = safe(() => QUESTS.filter(q => q.kind === 'main').map(q => { const r = q.result() || 'fail'; return `<li><b>${q.name}</b> <span class="q-st done ${r}">${RESULT_NAME[r] || r}</span></li>`; }).join(''), '');
    return `<div class="fin-report">
      <div class="end-rank">真結局</div><div class="title-logo">${FINAL_NAME}</div>
      <div class="end-story">✦ 輪迴沙漏已碎 ✦</div>
      <table class="fin-tab">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>
      <div class="fin-col"><b>萬象之卷</b>${colHTML}</div>
      <p class="fin-text">「現實」那一邊的人太喜歡這間客棧，捨不得它結束。這個願望落進這個世界，結成了輪迴沙漏。每過完一年，守護靈就把沙漏翻過來一次，一共翻了${finRounds()}次。<br>每翻一次，守護靈就變強一點。可是那些翻不掉的心意，也在沙漏底下沉成了拾光。<br>你把這裡的一切都看完以後，沙漏的砂快要流完了，拾光才喊得出聲音。你們用三道時砂打開了路，再用一把不在輪迴裡的湯勺，把沙漏敲碎了。<br>從今以後，客棧裡的事只會發生一次。</p>
      ${mains ? `<h3>四條主線</h3><ul class="fin-mains">${mains}</ul>` : ''}
      <h3>留在客棧裡的人</h3><ul class="epilogues"><li><img class="pt small" src="${safe(() => portraitURL(LOOKS[FINAL_MATE], 3), '')}" alt=""><div><b>拾光</b> <span class="ep-tier">沙漏之心</span><br>{她|他}留了下來，說要先從過年開始學，還有一千多年份的「第一次」等著{她|他}去補。</div></li>${hr}${mates}</ul>
    </div>`;
  },
  badHTML() {
    const ks = FINAL_KEYS.filter(e => Final.key(e.k)).map(e => e.name).join('、') || '——';
    return `<div class="fin-report">
      <div class="end-rank">壞結局</div><div class="title-logo">沙漏翻轉</div>
      <div class="end-story">輪迴繼續</div>
      <p class="fin-text">你們打倒了守護靈，可是沙漏是「現實」的願望做成的，這個世界的東西傷不了它。最後一粒砂落下來的時候，它自己翻了過來。<br>這一年的事都被翻掉了。大家不會記得，可是拾光會記得。<br>只有不在輪迴裡的東西，才能讓沙漏停下來。等拾光住進客棧以後，{她|他}會說起一把湯勺。照{她|他}說的去做，請雲中食仙上門比試料理，贏了他，拿到「雲中仙勺」，再到迴廊的最深處去一次。</p>
      <table class="fin-tab"><tr><th>帶到下一輪</th><td>${ks}；迴廊的線索與去過的層數</td></tr></table>
    </div>`;
  },
  spareHTML() {
    return `<div class="fin-report">
      <div class="end-rank">結局</div><div class="title-logo">沙漏之內</div>
      <div class="end-story">輪迴繼續・拾光同行</div>
      <p class="fin-text">守護靈「司歲」交差卸任了，可是你沒有敲碎沙漏。最後一粒砂落下來的時候，沙漏自己翻了過來。不過這一次，底下沒有人被壓回去。<br>大家會忘記這一年，也會忘記拾光，可是拾光全都記得。{她|他}說，這是你們選的日子，{她|他}會繼續陪在你們身邊。<br>從下一輪起，拾光每一年都會來客棧應徵。最終主線到這裡結束，之後不會再有求救的聲音。</p>
      <table class="fin-tab"><tr><th>帶到下一輪</th><td>照常繼承（等級、能力、銀兩、道具、寶物、菜譜……）</td></tr><tr><th>新夥伴</th><td>拾光（絕世・全能）：每一輪第一天早上加入</td></tr><tr><th>海若</th><td>記得上一輪的事：之後每一輪加入時，都還記得拾光</td></tr><tr><th>最終主線</th><td>已結束，不能再敲碎沙漏</td></tr></table>
    </div>`;
  },
  // 真結局：多周目的存檔全部刪除（目前存檔、通關紀錄與繼承、後悔寶物的回溯點、上一輪的抉擇）；結局畫廊、成就、真結局紀錄留著
  wipe() {
    const keys = [typeof SAVE_KEY !== 'undefined' ? SAVE_KEY : null, typeof CLEAR_KEY !== 'undefined' ? CLEAR_KEY : null, typeof SNAP_KEY !== 'undefined' ? SNAP_KEY : null, typeof SAGA_KEY !== 'undefined' ? SAGA_KEY : null].filter(Boolean);
    for (const k of keys) { try { localStorage.removeItem(k); } catch (e) { Dbg.err(e); } }
  },
  finish(mode) {
    if (mode === true) mode = 'good'; else if (mode === false || !mode) mode = 'bad';
    try { if (typeof Game !== 'undefined') Game.phase = 'ending'; } catch (e) { Dbg.err(e); }
    const good = mode === 'good';
    if (good) G.final.broken = true;
    const html = Gender.tx(good ? Final.reportHTML() : mode === 'spare' ? Final.spareHTML() : Final.badHTML());
    try { if (typeof Achv !== 'undefined' && Achv.check) Achv.check(true); } catch (e) { Dbg.err(e); }
    if (good) {
      State.clearSave();
      try { localStorage.setItem(FINAL_KEY, JSON.stringify({ v: 4, name: G.playerName, gender: G.gender, cycles: typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1, t: Date.now(), html })); } catch (e) { Dbg.err(e); }
      Final.wipe();
    } else {
      // 通關紀錄寫好了才刪存檔（跟 Game.ending 一樣）
      try { if (Cycle.recorded(Cycle.recordClear(Chronicle.evaluate(), false))) State.clearSave(); } catch (e) { console.error(e); }
    }
    try { if (typeof Regret !== 'undefined') Regret.clear(); } catch (e) { Dbg.err(e); }
    Final.showReport(html, mode);
  },
  showReport(html, mode) {
    const ov = document.getElementById('overlay'); if (!ov) return;
    const foot = mode === 'good' ? '輪迴已破。多周目的存檔已經刪除；回到開始畫面後，從新遊戲重新開始。結局畫廊、成就和這份真結局紀錄都還在。'
      : mode === 'spare' ? '回到開始畫面後開始下一輪：東西照常帶著，拾光會在一月裡來應徵。最終主線已經結束。'
      : mode === 'bad' ? '回到開始畫面後開始下一輪；時砂、線索和仙勺都帶著。' : '';
    ov.innerHTML = `<div class="title-screen ending fin30"><div class="title-box wide">${html}
      <div class="title-btns"><button class="btn big primary" data-final="${mode ? 'home' : 'close'}">${mode ? '回到開始畫面' : '闔上'}</button></div>
      ${foot ? `<div class="title-foot">${foot}</div>` : ''}</div></div>`;
    ov.classList.add('show');
  },
  home() { try { location.reload(); } catch (e) { Dbg.err(e); } },
  // 任務卡：做到哪一步才看得到下一步
  steps() {
    const K = Final.key, C = Final.clue, F = G.final, done = !!F.done, st = F.stage || 'open';
    const S = [
      ['照常營業：客棧裡出現別的時空的殘影', st !== 'echo', '營業兩天；第三天早上會有一位從沒見過的客人來住店'],
      ['向住店的輿圖師步千山打聽', st === 'open', '點這張任務卡上的「向步千山打聽」（營業和探索中不能點）'],
      ['夜間祕境「碎裂迴廊」第一層：查看往上流的砂牆', C('c1') || K('k1'), '夜晚外出探索，清單最後一個地點；在第一層探索到第二次'],
      ['到熔岩深淵打倒「砂衛・昨日」，拿到昨日之砂', K('k1'), '後山礦坑第五層「熔岩深淵」，一進去探索就會遇到'],
      ['迴廊第二層「不散的宴席」：找到那個空位', C('c2') || K('k2'), '在第二層探索到第二次'],
      ['到倒影城打倒「砂衛・此刻」，拿到此刻之砂', K('k2'), '鏡淵第二層「倒影城」，一進去探索就會遇到'],
      ['迴廊第三層「無字的書庫」：看書庫盡頭的窗', C('c3') || K('k3'), '在第三層探索到第二次'],
      ['到青丘祭壇打倒「砂衛・來日」，拿到來日之砂', K('k3'), '狐仙古林第五層「青丘祭壇」，一進去探索就會遇到'],
      ['迴廊第四層「沒有人的客棧」：見到拾光', C('c4') || K('k4'), '在第四層探索到第二次'],
      // 第一次到沙漏之心的那一輪沒有這一步（story-11 的 v176shiguang 拿掉），在這裡算做完，後面那一步才看得到
      ['迎戰上門的雲中食仙，拿到雲中仙勺', K('k4') || !((F.fake || 0) > 0), '食仙會親自上門比試料理。'],
      ['打倒守護靈「司歲」', done || !!F.choose || F.fakeNow === 'sisui', '守護靈在迴廊的最深處等著。'],
    ];
    let shown = true;
    return S.map(([t, d, h]) => { const vis = shown; if (!d) shown = false; return { t: vis ? t : '？？？', d, h: vis ? h : '', vis }; });
  },
  questHTML() {
    if (!Final.started()) return '';
    const F = G.final;
    if (F.broken) return `<div class="quest main done"><div class="q-head"><div class="q-title"><b>${FINAL_NAME}</b><span class="q-st done best">圓滿</span><small>輪迴沙漏已碎</small></div></div><div class="sub">這一年過完，還有下一年。下一年的事，誰也不知道。</div>${Final.legendHTML()}</div>`;
    if (F.spared) return Gender.tx(`<div class="quest main done"><div class="q-head"><div class="q-title"><b>${FINAL_NAME}</b><span class="q-st done good">已結束</span><small>結局・沙漏之內</small></div></div><div class="sub">你選擇不敲碎沙漏。守護靈已經交差卸任，拾光自由了；輪迴照舊，{她|他}每一輪都會來客棧應徵；海若也記得{她|他}。最終主線不會再開始。</div>${Final.legendHTML()}</div>`);
    const done = !!F.done, keys = FINAL_KEYS.filter(e => !e.item || (F.fake || 0) > 0).map(e => `<span class="fin-key ${Final.key(e.k) ? 'on' : ''}">${e.item ? '🥄' : '⏳'} ${Final.key(e.k) ? e.name : '？？？'}</span>`).join('');
    const ask = F.stage === 'guest' ? '<div class="fin-ask"><button class="btn primary" data-final="ask">向步千山打聽</button></div>' : '';
    return `<div class="quest main ${done ? 'done' : 'open'}"><div class="q-head"><div class="q-title"><b>${FINAL_NAME}</b><span class="q-st ${done ? 'done best' : 'open'}">${done ? '圓滿' : '最終主線'}</span><small>打倒守護靈之後，敲不敲碎沙漏由你決定</small></div></div>
      <div class="sub">「……你聽得到我的聲音嗎……救救我……」<br>${keys}</div>${ask}
      <ul class="q-steps">${Final.steps().map(s => `<li class="${s.d ? 'ok' : ''}"><i>${s.d ? '✓' : '○'}</i>${s.t}${!s.d && s.h ? `<small>${s.h}</small>` : ''}</li>`).join('')}</ul>${Final.legendHTML()}</div>`;
  },
  // 雲中食仙的傳說：拾光說過湯勺的事之後，任務卡上可以展開來看
  legendHTML() {
    if (!(G.final && G.final.sxTold) && !Final.key('k4') && !Final.sealed()) return '';
    return `<details class="fin-legend"><summary>📜 傳說・雲中食仙</summary>${FINAL_LEGEND.map(p => `<p>${p}</p>`).join('')}</details>`;
  },
};

(function () {
  const wrap = (obj, k) => { if (!obj || typeof obj[k] !== 'function') return; Layers.wrapAny(obj, k, 'v30final/sync', (f) => function () { Final.sync(); return f.apply(this, arguments); }); };
  if (typeof Explore !== 'undefined') {
    ['openAreas', 'deeperState', 'explore', 'descend', 'areaEvents'].forEach(k => wrap(Explore, k));
    const un0 = Layers.below('Explore.unlocked', 'v30final', Explore);
    Layers.add('Explore.unlocked', 'v30final', function (id) { Final.sync(); if (id === 'jie') return Final.open() ? { ok: true } : { ok: false, why: '？？？' }; return un0.apply(this, arguments); }, Explore);
    // v44：最終主線開啟後，跨周目出戰碎裂迴廊與砂衛不受客棧 Lv1 僅能帶 1 人的限制，直接允許帶 2 名夥伴（3 人小隊）
    const mm0 = Layers.below('Explore.maxMates', 'v30final', Explore);
    if (mm0) Layers.add('Explore.maxMates', 'v30final', function () { return Final.open() ? 2 : mm0.apply(this, arguments); }, Explore);
    // 迴廊走熟了：從去過的最深一層（最多第四層）直接進去，不用縮地符
    const begin0 = Layers.below('Explore.begin', 'v30final', Explore);
    Layers.add('Explore.begin', 'v30final', function (areaId, mates, to) {
      Final.sync();
      if (areaId !== 'jie' || !Final.open() || to >= 1) return begin0.apply(this, arguments);
      const reach = (G.dungeon.reach && G.dungeon.reach.jie) || 0;
      let fi = Math.min(reach - 1, 3);
      // v176：拾光的專屬支線走到「帶他去無字的書庫」那一步、他也在隊上，就從書庫那一層進去（story-11 的 v176shiguang）
      const wf = typeof Sg176 !== 'undefined' ? Sg176.startAt(mates) : -1;
      if (wf >= 0) fi = Math.min(fi, wf);
      if (fi < 1) return begin0.apply(this, arguments);
      const w0 = G.warp, s0 = G.stats.warps;
      G.warp = (w0 || 0) + 1;
      let out; try { out = begin0.call(this, areaId, mates, fi); } finally { G.warp = w0; G.stats.warps = s0; }
      return out;
    }, Explore);
    // 打倒司歲之後一離開祕境：敲碎＝真結局、不敲碎＝沙漏之內、沒有仙勺＝壞結局
    const close0 = Layers.below('Explore.close', 'v30final', Explore);
    Layers.add('Explore.close', 'v30final', function () {
      Final.sync();
      if (!Explore.headless && Final.ending()) return;
      return close0.apply(this, arguments);
    }, Explore);
    // 打倒司歲（有仙勺）之後，畫面一回到祕境就跳出「敲不敲碎」的抉擇
    const rd0 = Layers.below('Explore.render', 'v30final', Explore);
    Layers.add('Explore.render', 'v30final', function () {
      const out = rd0.apply(this, arguments);
      try { if (!Explore.headless && Explore.run && Final.started() && G.final.choose === 'pending') Final.choose(); } catch (e) { Dbg.err(e); }
      return out;
    }, Explore);
  }
  if (typeof Bestiary !== 'undefined') { wrap(Bestiary, 'ids'); wrap(Bestiary, 'where'); }
  if (typeof Warp !== 'undefined') Object.keys(Warp).forEach(k => { if (typeof Warp[k] === 'function') wrap(Warp, k); });

  // 雲中食仙的特別挑戰：開店前上門（排在天璇、晏七味之後）
  if (typeof Duel !== 'undefined') {
    const fs0 = Layers.below('Duel.finishSpecial', 'v30final', Duel);
    Layers.add('Duel.finishSpecial', 'v30final', function (won) { if (this.sp === SHIXIAN_DUEL) return Final.sxFinish(won); return fs0 ? fs0.apply(this, arguments) : undefined; }, Duel);
  }
  if (typeof Hearts !== 'undefined') {
    const dt0 = Layers.below('Hearts.duelToday', 'v30final', Hearts), d0 = Layers.below('Hearts.duel', 'v30final', Hearts);
    Layers.add('Hearts.duelToday', 'v30final', function () { return dt0.apply(this, arguments) || Final.sxToday(); }, Hearts);
    Layers.add('Hearts.duel', 'v30final', function (next) {
      const after = Final.sxToday() ? () => Final.sxDuel(next) : next;
      if (dt0.apply(Hearts)) return d0.call(Hearts, after);
      after();
    }, Hearts);
  }

  // 帶到下一輪：沒敲碎沙漏，時砂、線索、仙勺、去過的層數都留著；選擇不敲碎就記下「沙漏之內」（拾光每一輪都加入）
  // 敲碎了（真結局）不會走到這裡：多周目的存檔直接刪除
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    Cycle.onRecord(function (r) {
      if (r && r.carry && typeof G !== 'undefined' && G && G.final) {
        const F = G.final;
        r.carry.final = F.spared || F.broken ? { spared: true, n: (F.n || 0) + 1 } : { stage: F.stage || 'open', keys: { ...(F.keys || {}) }, clues: { ...(F.clues || {}) }, reach: F.reach || 0 };
      }
    }, 'v30final.js');
    Cycle.onApply(function (g, rec) {
      const F = rec && rec.carry && rec.carry.final;
      // v30j 的舊紀錄（真結局後的「新的一年」）比照「沙漏之內」：拾光照樣加入
      if (g && F) g.final = F.spared || F.broken ? { spared: true, n: F.n || 1, shown: true, spareShown: true } : { carried: true, stage: F.stage || 'open', keys: { ...(F.keys || {}) }, clues: { ...(F.clues || {}) }, reach: F.reach || 0, q: [], day: 0 };
    }, 'v30final.js');
  }

  // 營業時：別的時空的夥計殘影、記憶閃現
  if (typeof Sim !== 'undefined' && Sim.update && Sim.draw) {
    const up0 = Layers.below('Sim.update', 'v30final', Sim), dr0 = Layers.below('Sim.draw', 'v30final', Sim);
    Layers.add('Sim.update', 'v30final', function (dt) {
      const out = up0.apply(this, arguments);
      try {
        if (Final.haunt() && this.active && this.workers) {
          const H = Final.gh, d = Math.min(0.5, +dt || 0), early = G.final.stage === 'echo' || G.final.stage === 'guest';
          H.acc += d;
          if (H.acc >= 0.25) { H.acc = 0; for (const w of this.workers) { (w._gh = w._gh || []).push({ x: w.x, y: w.y }); if (w._gh.length > 14) w._gh.shift(); } }
          if (H.on > 0) H.on -= d;
          H.next -= d;
          if (H.next <= 0) { H.on = 5; H.next = early ? 22 + Math.random() * 18 : 70 + Math.random() * 60; this.log(U.pick(FINAL_MEMO), 'memo'); }
        }
      } catch (e) { Dbg.err(e); }
      return out;
    }, Sim);
    Layers.add('Sim.draw', 'v30final', function (g, opts) {
      const out = dr0.apply(this, arguments);
      try {
        const H = Final.gh;
        if (H.on > 0 && Final.haunt() && this.active && !(opts && opts.idleWorkers) && this.workers) {
          const F2 = SCENE.F2, v2 = !!(typeof UI !== 'undefined' && UI.floor2 && State.has2F());
          const a = 0.42 * Math.min(1, H.on, (5.2 - H.on) * 2);
          for (const w of this.workers) {
            const p = w._gh && w._gh.length > 3 ? w._gh[0] : { x: w.x + 9, y: w.y }; if ((p.x >= F2) !== v2) continue;
            if (Math.abs(p.x - w.x) + Math.abs(p.y - w.y) < 5) { p.x = w.x + 9; }   // 站著不動的人：殘影錯開一點
            g.globalAlpha = Math.max(0, a);
            g.drawImage(getCharSprite(w.look).idle, Math.round(p.x - 6), Math.round(p.y - 18));
          }
          g.globalAlpha = 1;
          if (H.on > 4.7) { g.fillStyle = `rgba(255,250,220,${(H.on - 4.7) * 1.2})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); }
        }
      } catch (e) { g.globalAlpha = 1; }
      return out;
    }, Sim);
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
    .fin-ask { margin: 8px 0 2px; }
    .fin-cele { text-align: center; }
    .fin-cele h2 { margin: 6px 0 10px; color: #b8860b; letter-spacing: 3px; }
    .fin-cele { overflow: hidden; }
    .fin-cele-star { display: inline-block; color: #e0a820; font-size: 22px; letter-spacing: 8px; animation: finStar 1.6s ease-in-out infinite; }
    .fin-cele-sub { font-weight: bold; }
    @keyframes finStar { 0%, 100% { opacity: .45; transform: scale(.95); } 50% { opacity: 1; transform: scale(1.08); } }
    .fl.memo { color: #8a5ac8; font-style: italic; }
    .rar.r5 { background: linear-gradient(90deg, #8ae0ff, #f0c0ff, #ffe080); color: #201030; }
    .fin-choice h2 { text-align: center; margin: 0 0 10px; letter-spacing: 2px; }
    .fin-choice .fc-opt { border: 1px solid #c8a050; border-radius: 8px; padding: 8px 12px; margin: 8px 0; }
    .fin-choice .fc-opt > b { font-size: 16px; }
    .fin-choice ul { margin: 6px 0 0; padding-left: 20px; line-height: 1.7; font-size: 14px; }
    .fin-legend { margin: 8px 0 2px; font-size: 13px; }
    .fin-legend summary { cursor: pointer; color: #8a6a20; font-weight: bold; }
    .fin-legend p { margin: 6px 0; line-height: 1.7; }
  `;
  document.head.appendChild(css);

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-final]'); if (!b) return;
    const a = b.dataset.final;
    if (a === 'home') Final.home();
    else if (a === 'ask') Final.ask();
    else if (a === 'close') { if (typeof Game !== 'undefined' && Game.showTitle) Game.showTitle(); }
    else if (a === 'read') { const r = Final.rec(); if (r) Final.showReport(r.html, ''); }
  });

  Boot.onLoad(() => {
    if (typeof Game === 'undefined') return;
    const bd0 = Layers.below('Game.beginDay', 'v30final', Game);
    Layers.add('Game.beginDay', 'v30final', function (notes) {
      Final.sync();
      const go = () => bd0.call(this, notes);
      const F = Final.started() ? G.final : null;
      // 選擇不敲碎沙漏之後的每一輪：拾光第一天早上來應徵（等新一輪開頭的對話都播完再上門）
      if (F && (F.spared || F.broken)) {
        const out = go();
        if (COMPANIONS[FINAL_MATE] && !G.companions[FINAL_MATE]) Final.joinWhenFree();
        return out;
      }
      if (F && !F.done) {
        if (F.carried && !F.told && !((F.fake || 0) > 0)) {   // 假結局之後的輪迴由 v52saga 處理（拾光晚一點才上門）
          F.told = true; F.day = G.day;
          const st = F.stage || 'open', ks = FINAL_KEYS.filter(e => Final.key(e.k)).map(e => e.name);
          const lines = [['narr', '一月初一。你剛掛好招牌，那個聲音就出現了。'], [FINAL_VOICE, '……這一輪你還聽得到我嗎？']];
          // 海若記得上一輪的事：主線還沒走完的話，新的一輪第一天她就上門
          if (st !== 'echo' && Final.hrNeed()) { const H = Final._L(); H.n('過了不久，門口飄來一股燈油的味道。'); H.hr('{P}，以前的事你都忘了，可是我還記得。所以這一次，我早一點來找你們了。'); H.n('守燈人海若加入了！'); lines.push(...H); Final.hrJoin(); }
          lines.push(['narr', `【最終主線「${FINAL_NAME}」】${st === 'open' ? '夜間祕境「碎裂迴廊」已開放' : st === 'guest' ? '步千山還住在店裡，可以向他打聽' : '照常營業，過兩天會有客人上門'}${ks.length ? `；上一輪拿到的${ks.join('、')}和線索都還在` : ''}。`]);
          this.dawn();
          return UI.dialog(lines, go);
        }
        if (F.stage === 'echo') {
          const d = G.day - (F.day || 0);
          if (d >= 2) { F.stage = 'guest'; this.dawn(); return UI.dialog([...Here202.lines(['haire']), ...Final.hrEnsure(Final.guestLines())], go); }
          if (d >= 1 && !F.seen) { F.seen = true; const lines = [...Here202.lines(['lian', 'haire']), ...Final.echoLines()]; Final.hrJoin(); this.dawn(); return UI.dialog(lines, go); }
        }
        const q = F.q || [];
        if (Final.open() && q.length) { const lines = Here202.lines(['lian', 'haire']); while (q.length) lines.push(...Final.morning(q.shift())); if (lines.length) { this.dawn(); return UI.dialog(Final.hrEnsure(lines), go); } }
      }
      return go();
    }, Game);
    // 夜晚：料理對決當天，食仙留下來說話
    const tn0 = Layers.below('Game.toNight', 'v30final', Game);
    Layers.add('Game.toNight', 'v30final', function () {
      if (Final.started() && G.final.night) { const k = G.final.night, L = [...Here202.lines(['haire']), ...Final.nightLines(k)]; G.final.night = null; Fit190.eve(L); return UI.dialog(L, () => tn0.apply(this, arguments)); }
      return tn0.apply(this, arguments);
    }, Game);
    // 主畫面：真結局紀錄（多周目存檔已刪除，紀錄還在）；選擇不敲碎的那條路
    const st0 = Layers.below('Game.showTitle', 'v30final', Game);
    Layers.add('Game.showTitle', 'v30final', function () {
      const out = st0.apply(this, arguments);
      try {
        const r = Final.rec(), box = document.querySelector('#overlay .title-box');
        const cr = typeof Cycle !== 'undefined' ? Cycle.clearRec() : null, cf = cr && cr.carry && cr.carry.final;
        const btns = box && box.querySelector('.title-btns');
        // v52：拿掉「沙漏之內」的標籤（不再有不敲碎沙漏的選項）
        if (r && btns) {
          const tag = document.createElement('div'); tag.className = 'title-final';
          tag.textContent = `✦ 輪迴已破・掌櫃 ${r.name} ✦`;
          box.insertBefore(tag, btns);
          const b = document.createElement('button'); b.className = 'btn big'; b.dataset.final = 'read'; b.textContent = '📜 真結局紀錄';
          btns.insertBefore(b, btns.children[btns.children.length - 1] || null);
        }
      } catch (e) { Dbg.err(e); }
      return out;
    }, Game);
    // 準備畫面：雲中食仙今天會來／約好哪天來
    if (typeof UI !== 'undefined' && UI.renderFeedPrep) {
      const rf0 = Layers.below('UI.renderFeedPrep', 'v30final', UI);
      Layers.add('UI.renderFeedPrep', 'v30final', function () {
        const out = rf0.apply(this, arguments);
        try {
          const box = document.querySelector('#feed .prep-info'), F = Final.started() ? G.final : null;
          if (box && F && Final.sxOn()) {
            box.insertAdjacentHTML('beforeend', Final.sxToday() ? '<div class="warn">☁ 雲中食仙今天會在開店前上門比試料理（賭注：雲中仙勺）。</div>'
              : G.day < F.sxNext && F.sxNext < TOTAL_DAYS ? `<div class="duel-intel none">☁ 雲中食仙約在${State.dateStr(F.sxNext)}開店前上門比試料理。那天要端上桌的菜，先多做幾次，把手練熟。</div>` : '');
          }
        } catch (e) { Dbg.err(e); }
        return out;
      }, UI);
    }
    if (typeof UI !== 'undefined' && UI.moreQuests) { const mq0 = Layers.below('UI.moreQuests', 'v30final', UI); Layers.add('UI.moreQuests', 'v30final', function (kind) { const h = mq0.apply(this, arguments) || ''; return kind === 'main' ? h + Final.questHTML() : h; }, UI); }
    if (typeof UI !== 'undefined' && UI.renderTop) { const rt0 = Layers.below('UI.renderTop', 'v30final', UI); Layers.add('UI.renderTop', 'v30final', function () { Final.sync(); return rt0.apply(this, arguments); }, UI); }
    try { const cr = Cycle.clearRec(), cf = cr && cr.carry && cr.carry.final; if (document.querySelector('#overlay .title-screen') && (Final.rec() || (cf && (cf.spared || cf.broken)))) Game.showTitle(); } catch (e) { Dbg.err(e); }
  });
})();

;
// ===== [v32chat.js] 前半夥伴的閒聊三選一 =====
// ============================================================
//  v32：閒聊三選一（好 +3／普通 +1／踩雷 −3）——前半夥伴
//  每位三個話題：say 是夥伴先開口，opts 是玩家的三個回答，re 是夥伴的反應
//  （CHAT_TOPICS_B 是後半夥伴，由載入機制合併）
// ============================================================
const CHAT_TOPICS_A = {
  // ---------- 阿蓮 ----------
  lian: [
    { say: [['lian', '少掌櫃，明天想吃什麼？先說好，不准說「都好」。']],
      opts: [
        { t: '想喝妳熬了三個時辰的那鍋高湯。', aff: 3, re: [['lian', '那我現在就去泡大骨！'], ['lian', '原來少掌櫃有喝到呀。阿蓮還以為，都進了鐵山大哥的肚子呢。']] },
        { t: '妳拿手的就好。', aff: 1, re: [['lian', '拿手的？我有四十幾道耶。'], ['lian', '算了，我自己挑一道好了。總比你說「都好」強一點。']] },
        { t: '都好。', aff: -3, re: [['lian', '好，那明天就白飯配鹽。'], ['lian', '後天就白飯配醬油。大後天……阿蓮還沒想好。反正少掌櫃說都好嘛。']] },
      ] },
    { say: [['lian', '料酒又變少了。我在瓶子上畫了線，今天一看，少了兩根手指那麼高。'], ['lian', '少掌櫃，要不要跟鐵山大哥講呀？']],
      opts: [
        { t: '我去跟他說一聲。', aff: 1, re: [['lian', '那你說得委婉一點喔。上次我一問，他就說他是在替我試味道。']] },
        { t: '才一點料酒，不用計較吧。', aff: -3, re: [['lian', '那是要拿來做醉雞的酒耶。'], ['lian', '下次醉雞要是沒有酒味，客人問起來，少掌櫃就自己去跟人家解釋。']] },
        { t: '換個瓶子，貼張「醋」字。', aff: 3, re: [['lian', '噗。'], ['lian', '這個好！他上次不小心喝到一口醋，臉皺了一整個下午呢。']] },
      ] },
    { say: [['lian', '我試著做了桃花糕，花瓣是青苗曬乾了給我的。'], ['lian', '少掌櫃嚐嚐看。哪裡不好吃，要老實說喔。']],
      opts: [
        { t: '外頭鋪子賣的比較甜。', aff: -3, re: [['lian', '外面那一家的糖，放了我的三倍呢。'], ['lian', '原來少掌櫃喜歡那種呀。那明天阿蓮替你去買一盒，以後我就不做了。']] },
        { t: '甜得剛好，花香最後才出來。', aff: 3, re: [['lian', '對！花瓣是出籠前才撒的！'], ['lian', '少掌櫃的舌頭越來越靈了呀。來，再吃一塊。']] },
        { t: '好吃。', aff: 1, re: [['lian', '就兩個字呀。'], ['lian', '……好吧，好吃就好。']] },
      ] },
  ],

  // ---------- 蘇嵐 ----------
  qing: [
    { say: [['qing', '{P}！從灶房到最遠那桌，我今天只用了兩息半！'], ['qing', '你有沒有看到？']],
      opts: [
        { t: '很好，別撞到客人就行。', aff: 1, re: [['qing', '我才不會撞到人……好啦，昨天撞到一個。就一個而已！']] },
        { t: '看到了，湯面一點都沒晃。', aff: 3, re: [['qing', '你真的有在看！'], ['qing', '嘿嘿，明天我要跑進兩息！']] },
        { t: '跑那麼快，急著下工吧？', aff: -3, re: [['qing', '我那是在練身法！提氣，懂不懂！'], ['qing', '哼，下次你點的菜，我最後一個才送。']] },
      ] },
    { say: [['qing', '今天有個客人把辣椒一根一根挑出來，排在桌邊。'], ['qing', '排得整整齊齊的！我差一點就拔劍了。']],
      opts: [
        { t: '辛苦了，晚上給{妳|你}多加一勺辣。', aff: 3, re: [['qing', '真的嗎？我要兩勺！'], ['qing', '……好啦，一勺半也可以。']] },
        { t: '為了辣椒拔劍，不覺得丟臉嗎？', aff: -3, re: [['qing', '我又沒有真的拔出來！'], ['qing', '你跟我師父一樣，就只會說我。']] },
        { t: '客人愛怎麼吃就怎麼吃。', aff: 1, re: [['qing', '我知道啦，我又沒有真的拔出來。'], ['qing', '只是摸了一下劍柄而已嘛。']] },
      ] },
    { say: [['qing', '明天天一亮，我要在屋頂練新招。'], ['qing', '你要不要來看？']],
      opts: [
        { t: '瓦片踩破了，錢算誰的？', aff: -3, re: [['qing', '我踩得很輕！真的！你上次聽到的那一聲是貓！'], ['qing', '……好啦，那我去後院練。掉下來也比較不痛。']] },
        { t: '起得來的話就去。', aff: 1, re: [['qing', '你每次都這麼說，每次都起不來。']] },
        { t: '去，我帶兩個饅頭上去。', aff: 3, re: [['qing', '帶三個！練完劍最餓了。'], ['qing', '說好了，不准遲到！']] },
      ] },
  ],

  // ---------- 白墨 ----------
  mo: [
    { say: [['mo', '掌櫃，今日的進貨單是您寫的？'], ['mo', '「豬肉」這兩個字，在下認了半炷香，才確定寫的不是「雞肉」。']],
      opts: [
        { t: '那就勞煩{妳|你}，每天教我十個字。', aff: 3, re: [['mo', '孺子可教！'], ['mo', '咳，失禮了。在下的意思是，明天卯時請帶紙筆過來。']] },
        { t: '字能看就行，又不考狀元。', aff: -3, re: [['mo', '是，不考狀元。'], ['mo', '只是賣肉的要是送來兩隻雞，掌櫃這道紅燒肉，在下就不知道該記在哪一欄了。']] },
        { t: '認得出來就好。', aff: 1, re: [['mo', '在下是認得出來，可是肉販認不出來。'], ['mo', '今天早上送來的是雞。']] },
      ] },
    { say: [['mo', '今日帳上多了一枚前朝的銅錢。'], ['mo', '客人說身上只剩這個。在下墊了三文，把它換下來了。']],
      opts: [
        { t: '下回先問我一聲。', aff: 1, re: [['mo', '是。在下一時手快，沒有先問。']] },
        { t: '錢我補給{妳|你}，銅錢{妳|你}留著。', aff: 3, re: [['mo', '這……那在下就卻之不恭了。'], ['mo', '在下替它寫一張籤條，就寫「某年某月，換了一碗麵」。']] },
        { t: '一枚舊錢換三文，虧了。', aff: -3, re: [['mo', '是，虧了三文。'], ['mo', '這三文算在下自己的，不會記進公帳裡。']] },
      ] },
    { say: [['mo', '在下替新菜取了個名字，叫「金玉滿堂」。'], ['mo', '……其實就是玉米炒蛋。']],
      opts: [
        { t: '玉米炒蛋就叫玉米炒蛋。', aff: -3, re: [['mo', '是。在下這就劃掉。'], ['mo', '改成「玉米炒蛋，兩樣都有」。這樣夠實在了吧？']] },
        { t: '客人看得懂就行。', aff: 1, re: [['mo', '在下已經在底下補了一行小字，寫著「玉米、雞蛋」。']] },
        { t: '好名字，價錢能多收兩文。', aff: 3, re: [['mo', '在下也是這麼想的！'], ['mo', '讀書人總算也替客棧賺了一回錢。']] },
      ] },
  ],

  // ---------- 青苗 ----------
  miao: [
    { say: [['miao', '少掌櫃，我把一枚銅板種在土裡了！'], ['miao', '要澆多少水，才會長出很多銅板呀？']],
      opts: [
        { t: '我陪妳一起澆，看它長不長。', aff: 3, re: [['miao', '好！'], ['miao', '長出來的話，第一枚給你！']] },
        { t: '銅板不會長，挖出來吧。', aff: 1, re: [['miao', '咦——真的嗎？'], ['miao', '那我再等三天！要是三天都沒長，我就把它挖出來。']] },
        { t: '那枚銅板是我錢匣裡的吧？', aff: -3, re: [['miao', '我挖出來還你就是了，小氣鬼。'], ['miao', '可是它已經長出一點點了耶。你看，這裡綠綠的！']] },
      ] },
    { say: [['miao', '吶，今天的青菜跟我說，它們不想被吃掉。'], ['miao', '怎麼辦？']],
      opts: [
        { t: '那今天先吃蘿蔔好了。', aff: 1, re: [['miao', '蘿蔔說它也不要！'], ['miao', '好啦，蘿蔔最胖，先吃蘿蔔。']] },
        { t: '菜種出來就是要吃的。', aff: -3, re: [['miao', '我也是從土裡長出來的呀，你怎麼不吃我？'], ['miao', '好啦，那我去跟它們說，下鍋的水會先弄溫一點，叫它們不要怕。']] },
        { t: '那吃之前我們跟它說謝謝。', aff: 3, re: [['miao', '嗯！阿蓮姊姊切菜的時候，我都有說喔。'], ['miao', '它們說，那你們要吃得乾乾淨淨喔，不然它們會生氣。']] },
      ] },
    { say: [['miao', '你看你看！我今天長高了一片葉子那麼多！']],
      opts: [
        { t: '一片葉子？看不出來。', aff: -3, re: [['miao', '有啦！'], ['miao', '你們人類的眼睛，真的很不好用。']] },
        { t: '真的，我在門框上替妳畫一道。', aff: 3, re: [['miao', '要寫日子喔！'], ['miao', '明年我要長到你的肩膀那裡。']] },
        { t: '嗯，有長。', aff: 1, re: [['miao', '你根本沒看。'], ['miao', '……算了，有說就好。']] },
      ] },
  ],

  // ---------- 鐵山 ----------
  shan: [
    { say: [['shan', '小掌櫃，有件事要跟你說。你先別瞪眼。'], ['shan', '俺今天擦桌子，力氣用得大了一點。三號桌……被俺擦出一個坑。']],
      opts: [
        { t: '沒事，下回擦輕一點就好。', aff: 1, re: [['shan', '俺曉得。俺已經拿砂紙磨了半個時辰，想把它磨平。']] },
        { t: '沒關係，那個坑正好放醋碟。', aff: 3, re: [['shan', '哈哈哈！還是小掌櫃腦筋動得快。'], ['shan', '那俺再拿砂紙把它磨圓一點，碟子放上去才不會晃。']] },
        { t: '桌子錢從你月俸裡扣。', aff: -3, re: [['shan', '扣就扣！'], ['shan', '不過小掌櫃，俺把那張桌子翻過來擦，底下還有一個坑。那個是舊的，可別算在俺頭上。']] },
      ] },
    { say: [['shan', '小掌櫃，喝一杯？'], ['shan', '這壺酒是俺自己掏錢買的，可不是從酒窖裡拿的。']],
      opts: [
        { t: '好，我去切盤滷牛肉。', aff: 3, re: [['shan', '好！有酒有肉！'], ['shan', '今晚俺就跟你說說，當年走鏢碰上黑熊的那一回。']] },
        { t: '那酒窖裡少掉的酒，是誰喝的？', aff: -3, re: [['shan', '俺好心請你喝酒，你倒審起俺來了。'], ['shan', '罷了，俺自己喝。']] },
        { t: '一杯就好，明天還要開店。', aff: 1, re: [['shan', '……那俺倒滿一點。'], ['shan', '走鏢的人說一杯，其實就是一碗。你別皺眉頭，這個碗算小的了。']] },
      ] },
    { say: [['shan', '走鏢的時候，俺一頓要吃十個饅頭。'], ['shan', '今天只吃了六個。小掌櫃，俺是不是老了？']],
      opts: [
        { t: '老了就少吃點，還能省麵粉。', aff: -3, re: [['shan', '小掌櫃這張嘴，比當年的山賊還狠。']] },
        { t: '六個也夠多了。', aff: 1, re: [['shan', '夠是夠，可是俺不服氣。']] },
        { t: '是阿蓮的饅頭做得比較大。', aff: 3, re: [['shan', '真的？'], ['shan', '俺就說嘛！俺還能再扛二十年！']] },
      ] },
  ],

  // ---------- 胡九娘 ----------
  jiu: [
    { say: [['jiu', '那桌書生盯著奴家看了半個時辰，菜都看涼了。'], ['jiu', '菜涼了，他們只好又多點了兩壺熱茶。小掌櫃，你打算怎麼謝奴家？']],
      opts: [
        { t: '今晚的酒我請。', aff: 3, re: [['jiu', '呵，算你上道。'], ['jiu', '酒要溫過的，杯子要拿兩只來。']] },
        { t: '下次別害客人把菜都放涼了。', aff: -3, re: [['jiu', '奴家替你多賣了兩壺茶，你倒好心當成驢肝肺。'], ['jiu', '小掌櫃，你這張嘴不討狐狸喜歡。']] },
        { t: '多謝九娘。', aff: 1, re: [['jiu', '就這麼一句？'], ['jiu', '罷了，你們人類的謝禮，先記在帳上。']] },
      ] },
    { say: [['jiu', '小掌櫃，替奴家梳個頭？']],
      opts: [
        { t: '我手笨，請阿蓮來吧。', aff: 1, re: [['jiu', '沒趣。'], ['jiu', '……罷了，逗你的。']] },
        { t: '梳歪了可不能怪我。', aff: 3, re: [['jiu', '梳歪了，奴家就頂著歪的頭髮下樓。'], ['jiu', '讓客人都來看看，這是誰梳的。']] },
        { t: '妳五百歲了，還要人梳頭？', aff: -3, re: [['jiu', '小掌櫃，姑娘家的歲數，你提一次，奴家就扣你一壺酒。'], ['jiu', '狐狸是會記仇的，一記就是五百年。']] },
      ] },
    { say: [['jiu', '今晚月色不錯。'], ['jiu', '小掌櫃，上屋頂陪奴家坐坐？']],
      opts: [
        { t: '月亮天天有，我還要算帳。', aff: -3, re: [['jiu', '呵。月亮天天有，小掌櫃可不一定。'], ['jiu', '算你的帳去吧。']] },
        { t: '坐一會兒就下來，明早要開店。', aff: 1, re: [['jiu', '你們人類，連賞個月都要算時辰。']] },
        { t: '好，我帶件披風上去。', aff: 3, re: [['jiu', '狐狸不怕冷。'], ['jiu', '……不過你帶了，奴家就披著。']] },
      ] },
  ],

  // ---------- 姜鐵兒 ----------
  tie: [
    { say: [['tie', '少掌櫃！你的菜刀我重新開過鋒了，頭髮放上去一吹就斷！'], ['tie', '要不要試試？']],
      opts: [
        { t: '好，拔一根我的試試。', aff: 3, re: [['tie', '你真的拔啊！'], ['tie', '看！斷了！嘿嘿，我就說吧！']] },
        { t: '謝了，我先收好。', aff: 1, re: [['tie', '收好喔，不要拿去剁骨頭。剁骨頭的刀，我另外打一把給你。']] },
        { t: '我那把舊刀，用得好好的。', aff: -3, re: [['tie', '刃都捲了，切蔥都切不斷，你還說好用！'], ['tie', '好，你切給我看！……你看，藕斷絲連耶。那是蔥，不是藕！']] },
      ] },
    { cond: () => !!G.companions.miao, say: [['tie', '今天的辣椒一點都不辣！'], ['tie', '少掌櫃，我想在後院種火鳳椒，好不好？']],
      opts: [
        { t: '火鳳椒那麼貴，種了誰吃？', aff: -3, re: [['tie', '我吃啊！'], ['tie', '算了，當我沒說。']] },
        { t: '好，我去跟青苗要塊地。', aff: 3, re: [['tie', '太好了！'], ['tie', '收成那天我炒一大鍋，辣哭你！']] },
        { t: '先問問青苗肯不肯吧。', aff: 1, re: [['tie', '我問過了。青苗說火鳳椒很兇，種在旁邊的菜都會怕。'], ['tie', '……我再去求她！']] },
      ] },
    { say: [['tie', '鎮上的大嬸說，姑娘家不應該整天掄錘子。'], ['tie', '少掌櫃，你也覺得我該去學繡花嗎？']],
      opts: [
        { t: '想學就學，不想就別學。', aff: 1, re: [['tie', '嗯……那我不學！']] },
        { t: '學學也好，比較像姑娘家。', aff: -3, re: [['tie', '我繡過啦！繡花針比我的錘子難拿多了。'], ['tie', '我繡了一隻鴨子，大嬸說是一塊石頭。……我去打鐵了！今晚可能會比較吵。']] },
        { t: '妳打的鍋，全鎮都搶著要。', aff: 3, re: [['tie', '對吧！'], ['tie', '繡花針那麼細，我一捏就斷了。還是掄錘好！']] },
      ] },
  ],

  // ---------- 玄塵 ----------
  xuan: [
    { say: [['xuan', '少掌櫃，貧道替你算一卦？不準不要錢。'], ['xuan', '準的話給一個饅頭就好。']],
      opts: [
        { t: '上次{妳|你}算出大吉，結果下了一整天的雨。', aff: -3, re: [['xuan', '那、那是天意難測！'], ['xuan', '哼，貧道去後院畫符了。別來找貧道。']] },
        { t: '算吧，算算明天的生意怎麼樣。', aff: 3, re: [['xuan', '貧道看看……大吉！客似雲來！'], ['xuan', '要是不準就當貧道沒說。饅頭先給。']] },
        { t: '饅頭給{妳|你}，卦就不用算了。', aff: 1, re: [['xuan', '也行。'], ['xuan', '貧道吃了饅頭，順便替你祈個福，不另外收錢。']] },
      ] },
    { say: [['xuan', '師父說修道的人要過午不食。'], ['xuan', '貧道想過了，早飯吃晚一點，就不算過午了。少掌櫃，灶上還有飯嗎？']],
      opts: [
        { t: '還剩一碗白粥。', aff: 1, re: [['xuan', '白粥好，清心寡慾。'], ['xuan', '……有鹹菜嗎？']] },
        { t: '我寫信告訴{妳|你}師父。', aff: -3, re: [['xuan', '別！千萬別！'], ['xuan', '貧道不吃就是了。']] },
        { t: '有，給{妳|你}留了一碗紅燒肉。', aff: 3, re: [['xuan', '無量天尊！'], ['xuan', '這是緣分，不算破戒。']] },
      ] },
    { say: [['xuan', '貧道貼在大堂的鎮宅符，被客人撕下來墊桌腳了。'], ['xuan', '那張貧道畫了一個時辰！']],
      opts: [
        { t: '再畫一張，貼在我的房門上。', aff: 3, re: [['xuan', '真的？'], ['xuan', '貧道這就去畫。這回畫正一點！']] },
        { t: '反正那張符也沒鎮住什麼。', aff: -3, re: [['xuan', '原來少掌櫃也覺得，貧道的符沒有用。'], ['xuan', '好，貧道知道了。']] },
        { t: '那張桌子明天我叫人修。', aff: 1, re: [['xuan', '少掌櫃，貧道說的是符！'], ['xuan', '算了，桌子不晃了，好歹也鎮住了一樣東西。']] },
      ] },
  ],

  // ---------- 金鈴 ----------
  jinling: [
    { say: [['jinling', '這籠蝦餃的皮，我多擀了三遍。'], ['jinling', '吃啊！看我幹嘛？']],
      opts: [
        { t: '好吃，就是有點燙。', aff: 1, re: [['jinling', '剛出蒸籠，當然燙。'], ['jinling', '吹一吹再吃，笨。']] },
        { t: '跟阿蓮做的差不多嘛。', aff: -3, re: [['jinling', '差在哪裡，你再吃一顆就知道了。'], ['jinling', '張嘴。不准配醋，配了醋就什麼都吃不出來了。']] },
        { t: '皮薄到看得見蝦，好手藝。', aff: 3, re: [['jinling', '哼，那當然。'], ['jinling', '再給你一籠。不是特地做的，是多出來的。']] },
      ] },
    { say: [['jinling', '{P}，你拿筷子的姿勢不對。'], ['jinling', '金鼎樓的跑堂要是這樣拿筷子，早就被我爹趕出去了。']],
      opts: [
        { t: '那金大廚教教我？', aff: 3, re: [['jinling', '只教一次！'], ['jinling', '手指再往上一點。對，就是這樣。……也沒那麼笨嘛。']] },
        { t: '夾得起菜就好。', aff: 1, re: [['jinling', '夾是夾得起來，就是難看。'], ['jinling', '算了，這裡又不是金鼎樓。']] },
        { t: '這裡又不是金鼎樓，妳少管我。', aff: -3, re: [['jinling', '哪裡都一樣，筷子拿歪了，丸子就會飛出去。'], ['jinling', '你看，飛出去了吧。去撿。']] },
      ] },
    { say: [['jinling', '這個月我想了三道新菜，有兩道失敗了。'], ['jinling', '不准問是哪兩道。']],
      opts: [
        { t: '哪兩道？', aff: -3, re: [['jinling', '我說了不准問！'], ['jinling', '你這個人，專門往人家的痛處戳是不是！']] },
        { t: '三道成功一道，不錯了。', aff: 1, re: [['jinling', '在金鼎樓，這樣就叫失手了。'], ['jinling', '……在這裡就算不錯吧。']] },
        { t: '那成功的那道，我要先嚐。', aff: 3, re: [['jinling', '就知道吃。'], ['jinling', '明天早上給你留一份。只有一份，不要讓別人看見。']] },
      ] },
  ],

  // ---------- 沈硯 ----------
  shenyan: [
    { say: [['shenyan', '鎮東王家的雞，又跑進李家院子了。'], ['shenyan', '這個案子我斷了三次，兩家還是在吵。']],
      opts: [
        { t: '燉了那隻雞，案子就結了。', aff: -3, re: [['shenyan', '少掌櫃。'], ['shenyan', '這句話我當作沒聽見。你再說一次，我就記你一筆。']] },
        { t: '幫他們把籬笆補上？竹子我出。', aff: 3, re: [['shenyan', '這倒是個辦法。'], ['shenyan', '明天我就去補。竹子的錢，記我帳上。']] },
        { t: '連雞都要管，辛苦{妳|你}了。', aff: 1, re: [['shenyan', '雞的事也是事。']] },
      ] },
    { cond: () => !!G.companions.miao, say: [['shenyan', '我昨天試著說了一個笑話。'], ['shenyan', '青苗哭了。']],
      opts: [
        { t: '說給我聽聽，我不會哭。', aff: 3, re: [['shenyan', '有個捕快去抓賊。賊跑了。……說完了。'], ['narr', '你噗地笑出聲來。沈硯的嘴角動了動，又板起了臉。']] },
        { t: '{妳|你}板著臉講，誰聽得出是笑話？', aff: -3, re: [['shenyan', '我的臉就長這樣。'], ['shenyan', '……不說了。']] },
        { t: '笑話這種事急不得。', aff: 1, re: [['shenyan', '嗯。跟查案一樣。']] },
      ] },
    { say: [['shenyan', '靴子又磨穿了。這已經是第三雙了。']],
      opts: [
        { t: '巡街辛苦了。', aff: 1, re: [['shenyan', '分內的事。']] },
        { t: '走那麼多路，抓到幾個賊？', aff: -3, re: [['shenyan', '這個月抓了兩個。'], ['shenyan', '可是那些沒出事的晚上，都沒有算在裡面。']] },
        { t: '我託鞋匠做雙厚底的給{妳|你}。', aff: 3, re: [['shenyan', '多謝。'], ['shenyan', '鞋錢我自己出。……鞋底要納三層。']] },
      ] },
  ],

  // ---------- 柳如煙 ----------
  ruyan: [
    { say: [['ruyan', '少掌櫃，今晚換你說一段給我聽。'], ['ruyan', '說什麼都可以。你要是說得好，我就拿一段從來沒說過的書跟你換。']],
      opts: [
        { t: '說我小時候掉進醬缸那回。', aff: 3, re: [['ruyan', '醬缸！'], ['ruyan', '等等，我先拿本子。你從頭說，一個字都不准漏。']] },
        { t: '說書是妳的工作，又不是我的。', aff: -3, re: [['ruyan', '好，好。'], ['ruyan', '那少掌櫃就繼續當個沒故事的人吧。']] },
        { t: '我嘴笨，說不好。', aff: 1, re: [['ruyan', '嘴笨的人說故事不會加油添醋，那才好聽呢。'], ['ruyan', '這次先放過你，下次我再來逼你說。']] },
      ] },
    { say: [['ruyan', '今晚那段書說到最緊張的地方，滿堂的客人連筷子都忘了動。'], ['ruyan', '你有沒有看見？']],
      opts: [
        { t: '我在算帳，只聽到一半。', aff: 1, re: [['ruyan', '有聽到一半就很好了。靠門那桌還有一個睡到打呼呢。'], ['ruyan', '剩下的那一半，我明天晚上再補給你。']] },
        { t: '看見了，連跑堂都忘了上菜。', aff: 3, re: [['ruyan', '嘻，那可不能怪我。'], ['ruyan', '明天晚上說下一回，你記得站到前面來聽。']] },
        { t: '菜都涼了，客人還抱怨呢。', aff: -3, re: [['ruyan', '菜涼了，書可是熱的呀。'], ['ruyan', '好啦，下回我說短一點就是了。']] },
      ] },
    { say: [['ruyan', '我的新書裡，要寫一個掌櫃。'], ['ruyan', '你說，這掌櫃該怎麼寫？']],
      opts: [
        { t: '寫得威風點，不然不准寫。', aff: -3, re: [['ruyan', '少掌櫃，說書人只聽故事，不聽掌櫃的。'], ['ruyan', '好，我現在就把這個掌櫃改成禿頭的。']] },
        { t: '照實寫就好。', aff: 1, re: [['ruyan', '那我就要寫你昨天把鹽當成糖的事囉。'], ['ruyan', '你自己說要照實寫的喔。']] },
        { t: '寫個愛吃又怕算帳的。', aff: 3, re: [['ruyan', '噗，這不就是你嗎？'], ['ruyan', '行，就這麼寫。客人一定愛聽。']] },
      ] },
  ],

  // ---------- 艾山 ----------
  aishan: [
    { cond: () => !!G.companions.shan, say: [['aishan', '我在後院挖了個土爐，要拿來烤饢。'], ['aishan', '鐵山大哥以為我要埋什麼東西，拿著鏟子在旁邊站了一下午。']],
      opts: [
        { t: '烤好了叫我，我搬板凳去等。', aff: 3, re: [['aishan', '哈哈！好！'], ['aishan', '剛出爐的饢要用手撕，燙也要撕。我教你。']] },
        { t: '挖之前先說一聲嘛。', aff: 1, re: [['aishan', '我說了！'], ['aishan', '……可是我是用我們那邊的話說的。']] },
        { t: '後院的地誰准你挖的？', aff: -3, re: [['aishan', '對不起。我明天就填回去。'], ['aishan', '……饢也不烤了。']] },
      ] },
    { say: [['aishan', '少掌櫃，今晚我烤羊腿，大家一起吃！'], ['aishan', '你要肥的還是瘦的？']],
      opts: [
        { t: '羊肉太羶了，我不吃。', aff: -3, re: [['aishan', '羶？我的羊不羶。'], ['aishan', '好吧，那我烤給會吃的人。']] },
        { t: '肥的！孜然多撒點。', aff: 3, re: [['aishan', '哈哈！懂吃！'], ['aishan', '孜然要最後撒，香氣才會跳起來。你看著。']] },
        { t: '都可以，小塊的就好。', aff: 1, re: [['aishan', '小塊？在我們那裡，小塊是給客人的。'], ['aishan', '你又不是客人。給你大塊的！']] },
      ] },
    { say: [['aishan', '今天有個夥計拿一整桶水沖地。'], ['aishan', '我站在旁邊，差點趴下去，把地上的水捧起來喝！']],
      opts: [
        { t: '這裡溪水多，不怕。', aff: 1, re: [['aishan', '我知道，這裡水多。'], ['aishan', '我看了還是會心疼。']] },
        { t: '以後洗菜的水，留著澆菜。', aff: 3, re: [['aishan', '好主意！'], ['aishan', '我們那裡一滴水要用兩次。這裡也可以。']] },
        { t: '水又不要錢，心疼什麼。', aff: -3, re: [['aishan', '在這裡不用錢，在我們那裡水比羊還貴！'], ['aishan', '我跟那個夥計說了。他聽完，把最後半桶拿去澆蔥。很好，很好。']] },
      ] },
  ],

  // ---------- 劍無歸 ----------
  yan: [
    { say: [['yan', '今天的茶是你泡的？'], ['yan', '茶葉放太多了，很苦。水溫倒是對的。']],
      opts: [
        { t: '老前輩，茶能喝就好。', aff: -3, re: [['yan', '能喝跟好喝，差了三撮茶葉。'], ['yan', '還有，你剛才叫我老前輩。後院的柴，今天歸你劈。']] },
        { t: '苦一點提神。', aff: 1, re: [['yan', '要提神，用不著這麼好的茶。'], ['yan', '……下回少放些。']] },
        { t: '那茶葉該放多少？你教我。', aff: 3, re: [['yan', '三撮。不是三把。'], ['yan', '明早我泡一次給你看。']] },
      ] },
    { say: [['yan', '你端盤子的時候，下盤是浮的。'], ['yan', '你的腳跟著手走，盤子當然會晃。']],
      opts: [
        { t: '那你教我站樁，我明早就來。', aff: 3, re: [['yan', '你遲到一刻，就多站一刻。'], ['yan', '站到中午也沒關係。我有茶可以喝。']] },
        { t: '我是掌櫃，又不是跑堂。', aff: -3, re: [['yan', '你說的也是。'], ['yan', '掌櫃的，會算錢就行了。']] },
        { t: '盤子沒掉就好。', aff: 1, re: [['yan', '沒掉是運氣好。'], ['yan', '運氣這東西靠不住。']] },
      ] },
    { say: [['yan', '今天大堂有個醉漢，唱了半個時辰的曲。'], ['yan', '唱得荒腔走板。']],
      opts: [
        { t: '下回我請他小聲些。', aff: 1, re: [['yan', '不必。'], ['yan', '劍冢太安靜。這裡吵一點挺好。']] },
        { t: '可是你一直坐在那裡，聽到最後。', aff: 3, re: [['yan', '……被你看見了。'], ['yan', '第三段還行。別跟人說。']] },
        { t: '那下回他再唱，我把他請出去？', aff: -3, re: [['yan', '……請出去做什麼。他第三段還沒唱完。'], ['yan', '你坐下，別擋著我。']] },
      ] },
  ],

  // ---------- 謝夫 ----------
  xiefu: [
    { say: [['xiefu', '少掌櫃。關節潤油快用完了，只剩一成。'], ['xiefu', '謝夫請問：可以用灶上的香油暫代嗎？']],
      opts: [
        { t: '明天我去買好一點的潤滑油。', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '謝夫的關節，提前感到「高興」。']] },
        { t: '先用香油頂一天吧。', aff: 1, re: [['xiefu', '遵命。'], ['xiefu', '預測：明天謝夫做的每一道菜，都有芝麻香。']] },
        { t: '豬油便宜，用豬油。', aff: -3, re: [['xiefu', '豬油，遇冷凝固。一到冬天，謝夫的關節，會卡住。'], ['xiefu', '……記下：少掌櫃，省錢優先。']] },
      ] },
    { say: [['xiefu', '少掌櫃，明日菜單，請指示。'], ['xiefu', '謝夫已準備一百二十種方案。']],
      opts: [
        { t: '隨便。', aff: -3, re: [['xiefu', '一百二十種方案，歸類為：「隨便」。'], ['xiefu', '……謝夫，去擦鍋了。']] },
        { t: '你最想做哪一道？就做那道。', aff: 3, re: [['xiefu', '謝夫，「想」？'], ['xiefu', '分析中……結果：清蒸魚。謝夫，想做清蒸魚。']] },
        { t: '照上個月賣得最好的排。', aff: 1, re: [['xiefu', '收到。合理。'], ['xiefu', '謝夫喜歡合理的指示。']] },
      ] },
    { say: [['xiefu', '謝夫正在收集「好吃」的表情。目前四十六種。'], ['xiefu', '請少掌櫃，試吃這塊糕。']],
      opts: [
        { t: '還不錯。', aff: 1, re: [['xiefu', '無表情。歸檔：第四十六種之二。'], ['xiefu', '請少掌櫃，再吃一口。這次，請用力好吃。']] },
        { t: '收集這個有什麼用？', aff: -3, re: [['xiefu', '用途：判斷客人是否說謊。'], ['xiefu', '前幾天，有三位客人說「很好吃」。其中兩位，表情編號為「牙痛」。']] },
        { t: '嗯！好吃！……這樣可以嗎？', aff: 3, re: [['xiefu', '記錄。第四十七種：「笑出來，又不好意思」。'], ['xiefu', '謝夫，很滿意。']] },
      ] },
  ],

  // ---------- 呂布 ----------
  lubu: [
    { say: [['lubu', '少掌櫃！吾今日只撞翻兩張桌子，比昨日少一張！'], ['lubu', '有沒有賞？']],
      opts: [
        { t: '兩張也是要賠錢的。', aff: -3, re: [['lubu', '賠就賠！吾有的是力氣！'], ['lubu', '……少掌櫃，兩張桌子要端幾天的盤子？']] },
        { t: '有！賞你一碗加辣牛肉麵。', aff: 3, re: [['lubu', '哈哈哈！少掌櫃賞罰分明！'], ['lubu', '明日吾只撞一張！']] },
        { t: '明天撞一張，再來討賞。', aff: 1, re: [['lubu', '一言為定！']] },
      ] },
    { say: [['lubu', '少掌櫃，吾能不能在托盤上刻「天下無雙」四個字？']],
      opts: [
        { t: '刻在背面，不要嚇到客人。', aff: 1, re: [['lubu', '背面……也好。'], ['lubu', '吾自己知道就好。']] },
        { t: '刻吧，字刻大一點。', aff: 3, re: [['lubu', '好！'], ['lubu', '客官一看托盤，就知道是誰上的菜！']] },
        { t: '先學會不撞桌子再說。', aff: -3, re: [['lubu', '少掌櫃說話，比張飛罵吾還難聽。']] },
      ] },
    { cond: () => !!G.companions.miao, say: [['lubu', '赤兔又偷吃了後院的菜。'], ['lubu', '青苗罰吾挑三天的水。吾挑完了，赤兔還在吃。']],
      opts: [
        { t: '我請青苗在牆邊種一小塊菜，專門給赤兔吃。', aff: 3, re: [['lubu', '少掌櫃！'], ['lubu', '赤兔跟了吾半輩子，頭一回有人替牠著想。']] },
        { t: '再偷吃就把赤兔賣了。', aff: -3, re: [['lubu', '賣赤兔？'], ['lubu', '……少掌櫃，這話不好笑。']] },
        { t: '把赤兔綁遠一點吧。', aff: 1, re: [['lubu', '綁了。牠把木樁拔起來了。'], ['lubu', '吾再去找一根粗一點的。']] },
      ] },
  ],

  // ---------- 瑤光 ----------
  yaoguang: [
    { say: [['yaoguang', '{P}，「打烊」是什麼意思？'], ['yaoguang', '大家一說這兩個字，就把燈一盞一盞吹掉。不要打烊，好不好？']],
      opts: [
        { t: '不打烊大家會累倒的。', aff: 1, re: [['yaoguang', '人間的人會累……我又忘了。'], ['yaoguang', '那，好吧。']] },
        { t: '不打烊？那工錢妳出。', aff: -3, re: [['yaoguang', '可以呀。可是我的工錢，都換成糖葫蘆了。'], ['yaoguang', '用糖葫蘆付，好不好？']] },
        { t: '打烊了才輪到我們自己吃飯。', aff: 3, re: [['yaoguang', '咦？'], ['yaoguang', '那打烊也很好。我今天要坐你旁邊。']] },
      ] },
    { say: [['yaoguang', '我今天學會了「討價還價」！'], ['yaoguang', '一斤白菜，大嬸說十文，我說五文。大嬸把我從頭看到腳，說我長得太討喜，自己降到了三文。她還說再也不教我了。']],
      opts: [
        { t: '厲害，明天採買交給妳。', aff: 3, re: [['yaoguang', '真的？'], ['yaoguang', '我一定把全鎮的大嬸殺得片甲不留！……這樣說對嗎？']] },
        { t: '三文？妳被騙了，應該兩文。', aff: -3, re: [['yaoguang', '真的嗎？那我再去找她要回一文！'], ['yaoguang', '……可是她說再也不教我了。']] },
        { t: '別殺太狠，大嬸也要過日子。', aff: 1, re: [['yaoguang', '那我明天多給她一文。'], ['yaoguang', '……這樣算是我殺贏了，還是她殺贏了？']] },
      ] },
    { say: [['yaoguang', '{P}，你知道星星為什麼會眨眼嗎？']],
      opts: [
        { t: '星星又不是人，哪會眨眼。', aff: -3, re: [['yaoguang', '……'], ['yaoguang', '我以前就是星星啊。']] },
        { t: '是風吹的吧。', aff: 1, re: [['yaoguang', '不對。'], ['yaoguang', '不過人間的書上，是這麼寫的耶。']] },
        { t: '不知道，妳告訴我。', aff: 3, re: [['yaoguang', '因為它們在偷看人間。'], ['yaoguang', '被人發現了就趕快眨一下，假裝沒在看。']] },
      ] },
  ],
};

;
// ===== [v32chatb.js] 後半夥伴的閒聊三選一 =====
// ============================================================
//  v32：閒聊三選一（好 +3／普通 +1／踩雷 −3）——後半夥伴
// ============================================================
const CHAT_TOPICS_B = {
  // ---------- 白芷 ----------
  baizhi: [
    { say: [['baizhi', '你昨晚什麼時候睡的？別說謊，你房裡的燈亮到三更。']],
      opts: [
        { t: '明天起，打烊後就睡。', aff: 3, re: [['baizhi', '說到做到。'], ['baizhi', '今晚我會在你門口聽。別讓我聽到翻帳本的聲音。']] },
        { t: '帳沒對完我睡不著啊。', aff: 1, re: [['baizhi', '那我開一帖安神的。很苦，苦到你會想早點睡。']] },
        { t: '妳管得也太多了吧。', aff: -3, re: [['baizhi', '行，我不管。'], ['narr', '隔天早上，你碗裡的粥多了一股黃連味。'], ['baizhi', '怎麼了？我什麼都沒管。']] },
      ] },
    { say: [['baizhi', '我曬在{季:後院|後院|後院|灶房門口}的那一篩甘草，少了一半。'], ['baizhi', '灶房的柴堆裡，倒是多了一股甜味。']],
      opts: [
        { t: '灶房那邊我去說。改天幫妳圍個藥圃。', aff: 3, re: [['baizhi', '藥圃要朝東，早上曬得到太陽，下午又陰涼。'], ['baizhi', '你真的要圍，我就把位置畫給你。']] },
        { t: '燒都燒了，聞起來挺香的。', aff: 1, re: [['baizhi', '那一篩夠熬三十帖藥。']] },
        { t: '草不都長一樣，誰分得出來。', aff: -3, re: [['baizhi', '甘草跟斷腸草也長得挺像。下次你分分看。'], ['narr', '白芷收起篩子就走，一眼也沒看你。']] },
      ] },
    { say: [['baizhi', '鎮上的王大嬸，這個月第四次來拿頭疼藥了。'], ['baizhi', '她沒有病，是家裡沒有人跟她說話。']],
      opts: [
        { t: '下回請她來大堂坐，茶我請。', aff: 3, re: [['baizhi', '這帖藥比我開的管用。']] },
        { t: '那妳還開藥給她？', aff: 1, re: [['baizhi', '我開的是紅棗和枸杞，吃不壞身體。她總要拿點什麼回去，才好意思再來。']] },
        { t: '沒病還來，不是耽誤妳工夫？', aff: -3, re: [['baizhi', '我的工夫我自己會算。'], ['narr', '白芷把藥包綁得特別緊，打了三個死結。']] },
      ] },
  ],
  // ---------- 墨羽 ----------
  moyu: [
    { say: [['moyu', '……風變了。'], ['moyu', '半個時辰內會下{季:雨|雨|雨|雪}。後院的被子要收進來。']],
      opts: [
        { t: '我去收，你幫我抬竹竿。', aff: 3, re: [['moyu', '嗯。'], ['narr', '最後一條被子剛抱進屋，{季:雨點就劈劈啪啪打了下來|雨點就劈劈啪啪打了下來|雨點就劈劈啪啪打了下來|雪就一片一片飄了下來}。墨羽靠在門框上看{季:雨|雨|雨|雪}。']] },
        { t: '等我算完這頁帳就去。', aff: 1, re: [['moyu', '……{季:雨|雨|雨|雪}不等人。'], ['narr', '墨羽自己去收了。']] },
        { t: '你是獵戶，又不是算命的。', aff: -3, re: [['moyu', '……不是算的。你聞。'], ['moyu', '{季:土|土|土|風}的味道變了。算了，你先去收被子。']] },
      ] },
    { say: [['moyu', '三號桌點了三隻山雞。'], ['moyu', '……只吃了半隻。']],
      opts: [
        { t: '以後野味限量，點太多我會勸。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '明天我少打兩隻。']] },
        { t: '剩下的燉湯，明天當伙計飯。', aff: 1, re: [['moyu', '也好。沒丟掉就好。']] },
        { t: '錢照收就好，管他吃不吃。', aff: -3, re: [['moyu', '那兩隻半的錢，他也付了。可是沒有人吃。'], ['moyu', '……我吃了。']] },
      ] },
    { say: [['moyu', '今天有個客人叫我笑一個。'], ['moyu', '我笑了。他把茶打翻了。']],
      opts: [
        { t: '不用笑。菜送得快，客人就高興。', aff: 3, re: [['moyu', '……嗯。'], ['narr', '墨羽「嗯」了一聲，嘴角動了一下。這次沒有人打翻茶。']] },
        { t: '再練練，多笑幾次就順了。', aff: 1, re: [['moyu', '……'], ['narr', '第二天，墨羽把練了一個晚上的笑容，用在二號桌的客人身上。客人打翻了兩杯茶。']] },
        { t: '難怪，你笑起來像要咬人。', aff: -3, re: [['moyu', '……'], ['narr', '那天晚上，墨羽一個人坐在後院，對著水缸把嘴角往上推了好幾次。']] },
      ] },
  ],
  // ---------- 阿牛 ----------
  aniu: [
    { say: [['aniu', '少、少掌櫃……'], ['aniu', '俺扛櫃子進門的時候，把門框也一起扛歪了。嘿嘿。']],
      opts: [
        { t: '人沒事就好。門框明天一起修。', aff: 3, re: [['aniu', '俺來修！俺修得比原來還正！']] },
        { t: '下次先量量門再扛。', aff: 1, re: [['aniu', '量？用什麼量？'], ['aniu', '喔！用手！俺的手張開來，剛好半尺！']] },
        { t: '修門的錢從你工錢裡扣。', aff: -3, re: [['aniu', '……喔。好。'], ['narr', '阿牛低頭掰著手指算，十根都掰完了，嘆了口氣又從頭算起。']] },
      ] },
    { say: [['aniu', '俺娘託人帶話來，問俺在這裡吃不吃得飽。'], ['aniu', '少掌櫃，你說俺該怎麼回她？']],
      opts: [
        { t: '就說吃得飽，晚上還有宵夜。', aff: 3, re: [['aniu', '宵夜！對，還有宵夜！'], ['aniu', '嘿嘿，俺娘聽了肯定放心。']] },
        { t: '照實說就好。', aff: 1, re: [['aniu', '照實說的話，那俺得說俺吃了幾碗……'], ['aniu', '還是說「吃得飽」就好，不然俺娘會嚇到。']] },
        { t: '這種小事也要問我？', aff: -3, re: [['aniu', '喔……俺、俺以為少掌櫃會想知道。'], ['narr', '後來你聽說，阿牛託人回的話是：「掌櫃的很忙。」']] },
      ] },
    { say: [['aniu', '碼頭的兄弟笑俺，說俺來客棧端盤子，胳膊都端細了。']],
      opts: [
        { t: '明天米車到，叫他們來看你扛。', aff: 3, re: [['aniu', '好！俺扛兩袋！不，三袋！'], ['aniu', '嘿嘿，看他們還笑不笑。']] },
        { t: '端盤子也要力氣啊。', aff: 1, re: [['aniu', '對喔！一次端八碗湯，一滴都不能灑！'], ['aniu', '碼頭那幫兄弟可不會這個！嘿嘿。']] },
        { t: '胳膊是細了一點，肚子倒是大了。', aff: -3, re: [['aniu', '俺、俺那是壯！'], ['narr', '那晚後院咚、咚地響到三更。阿牛扛著石磨，繞著水井走了一百圈。']] },
      ] },
  ],
  // ---------- 孫婆婆 ----------
  sunpo: [
    { say: [['sunpo', '乖孫，街口豆腐坊那對夫妻又吵架了。'], ['sunpo', '你猜他們是為了什麼吵？']],
      opts: [
        { t: '婆婆說，我泡壺茶慢慢聽。', aff: 3, re: [['sunpo', '哎，這才是好孩子。他們啊，是為了一塊豆腐在吵。'], ['sunpo', '這件事啊，要從他們成親那年說起。來，坐近一點。']] },
        { t: '為了錢吧？', aff: 1, re: [['sunpo', '錯嘍，是為了一塊豆腐。'], ['sunpo', '你呀，還得多聽婆婆講幾年。']] },
        { t: '別人家的事，我沒興趣。', aff: -3, re: [['sunpo', '喲，年輕人忙。'], ['sunpo', '那婆婆不吵你了。茶要是涼了，你自己再倒一杯啊。']] },
      ] },
    { say: [['sunpo', '哎喲，膝蓋又痠了。明天一定會變天。'], ['sunpo', '老婆子這雙腿，比廟裡的籤還靈。']],
      opts: [
        { t: '我去灌個湯婆子，給婆婆暖膝蓋。', aff: 3, re: [['sunpo', '乖孫，婆婆沒白疼你。'], ['sunpo', '明天的茶，婆婆給你泡最好的那一罐。']] },
        { t: '那我明天把衣服早點收。', aff: 1, re: [['sunpo', '對嘍，這樣才會過日子。']] },
        { t: '年紀大了嘛，正常。', aff: -3, re: [['sunpo', '是啊，婆婆老嘍。老得連乖孫都嫌了。'], ['narr', '孫婆婆扶著桌子站起來，自己去灌湯婆子了。']] },
      ] },
    { say: [['sunpo', '乖孫，今天靠窗那桌，兩個人點了一壺茶，坐了一下午。'], ['sunpo', '你看出來他們是在做什麼沒有？']],
      opts: [
        { t: '我看不出來，婆婆教我。', aff: 3, re: [['sunpo', '一個想借錢，一個不想借。'], ['sunpo', '看杯子就知道嘍。一個一直替對方添茶，另一個只管喝茶，就是不接話。']] },
        { t: '談生意吧？', aff: 1, re: [['sunpo', '差不多，是在談借錢。'], ['sunpo', '借錢的那個，一下午替人家添了九回茶。']] },
        { t: '一壺茶坐一下午，該收座錢。', aff: -3, re: [['sunpo', '乖孫，這話別讓婆婆聽見第二次。'], ['sunpo', '老婆子的茶館開了那麼多年，從來沒有趕過一個坐著的客人。']] },
      ] },
  ],
  // ---------- 海若 ----------
  haire: [
    { say: [['haire', '{P}，今天有個客人問我，守燈守了三百年，不會悶嗎？'], ['haire', '我想了一下午，還是不知道要怎麼回答。']],
      opts: [
        { t: '那妳悶嗎？我想聽妳自己說。', aff: 3, re: [['haire', '會悶。不過有船靠岸的那天，就不悶。'], ['haire', '今天客棧進來了四十二個人，所以今天也不悶。']] },
        { t: '就說不悶，省得他追問。', aff: 1, re: [['haire', '嗯，這樣比較省事。'], ['haire', '岸上的人都很會省事，我還在學。']] },
        { t: '三百年？換我早就瘋了。', aff: -3, re: [['haire', '……是嗎。'], ['haire', '那還好，守燈的人不是你。']] },
      ] },
    { say: [['haire', '門口那盞燈，這個月燒了三斤燈油。'], ['haire', '要不要我以後半夜就把它熄掉？']],
      opts: [
        { t: '不用熄。燈油錢客棧出得起。', aff: 3, re: [['haire', '嗯。'], ['narr', '那天晚上，海若把燈芯撥得比平常亮了一點。']] },
        { t: '換一盞小一點的燈吧。', aff: 1, re: [['haire', '好，那就換小一點的。'], ['haire', '這樣遠的人會看不到，不過走近了，還是看得到。']] },
        { t: '半夜誰會來？早該熄了。', aff: -3, re: [['haire', '……你說的也是。'], ['narr', '半夜你起來喝水，看見海若坐在門口，手裡捧著那盞沒點的燈。']] },
      ] },
    { cond: () => !Final.broken(), say: [['haire', '以前有一年的今天，你把鹽當成糖，放進了桂花湯裡。'], ['haire', '今天灶房又在煮桂花湯。']],
      opts: [
        { t: '那妳陪我去灶房，看著我放。', aff: 3, re: [['haire', '今年的桂花湯是甜的。'], ['haire', '不過你的手剛才在鹽罐上停了一下。我有看到。']] },
        { t: '今年的我不會再犯了。', aff: 1, re: [['haire', '那一年的你，也是這麼說的。']] },
        { t: '我哪有那麼迷糊，妳記錯人了吧。', aff: -3, re: [['haire', '嗯，可能是我記錯了。'], ['narr', '海若轉身走了。那天的桂花湯是鹹的。']] },
      ] },
  ],
  // ---------- 莫回 ----------
  mohui: [
    { say: [['mohui', '少掌櫃，這個月的月俸，可以給我一塊新的擦鏡布嗎？'], ['mohui', '舊的那塊已經起毛了。']],
      opts: [
        { t: '我去布莊挑最軟的，挑兩塊。', aff: 3, re: [['mohui', '那一塊用來擦鏡子，一塊替你擦算盤。'], ['mohui', '你的算盤油得發亮了。']] },
        { t: '起毛了還能用吧？', aff: 1, re: [['mohui', '能用。只是擦起來鏡子會癢。']] },
        { t: '一塊布而已，拿條抹布吧。', aff: -3, re: [['mohui', '抹布是擦桌子的。'], ['mohui', '好。那我今天照你的時候，也照得隨便一點。']] },
      ] },
    { say: [['mohui', '今天有位姑娘照了很久的鏡子，問我：「鏡子裡的人，是不是比本人好看？」']],
      opts: [
        { t: '{妳|你}怎麼回她的？', aff: 3, re: [['mohui', '我說鏡子只管照，好看的是她自己。'], ['mohui', '她聽了，多點了一盤點心。少掌櫃，這筆生意算我的功勞吧？']] },
        { t: '鏡子會騙人嗎？', aff: 1, re: [['mohui', '鏡子不會。會騙人的是燈。'], ['mohui', '所以櫃檯那盞燈，我撥亮了一點。']] },
        { t: '這種問題叫她照水缸去。', aff: -3, re: [['mohui', '少掌櫃，這句話我會照原樣轉告每一面鏡子。'], ['mohui', '以後你照鏡子，別怪它們不給你好臉色。']] },
      ] },
    { say: [['mohui', '我今天練習走路不回頭。'], ['mohui', '一共撞到三次門柱、一次阿牛。']],
      opts: [
        { t: '明天我走前面，{妳|你}跟著我走。', aff: 3, re: [['mohui', '好。'], ['mohui', '那你走慢一點，我才剛學。']] },
        { t: '阿牛沒事吧？', aff: 1, re: [['mohui', '他說「沒事沒事」，問我是不是餓昏了。'], ['mohui', '我說是。他分了我半個饅頭。']] },
        { t: '撞成這樣，還是站著別動比較好。', aff: -3, re: [['mohui', '我在牆上掛了幾百年，從來沒有動過。'], ['mohui', '好不容易才下來走，讓我再撞幾次吧。']] },
      ] },
  ],
  // ---------- 甜姑 ----------
  tiangu: [
    { say: [['tiangu', '少掌櫃，你看我這盤蘿蔔絲切得怎麼樣？'], ['tiangu', '別跟阿蓮說是我切的喔！']],
      opts: [
        { t: '比上次細多了，粗細也很平均。', aff: 3, re: [['tiangu', '真的？嘻嘻！'], ['tiangu', '那我再切一盤！今晚全店的蘿蔔都歸我了！']] },
        { t: '還可以，就是長短不太一樣。', aff: 1, re: [['tiangu', '哼，那叫「錯落有致」！'], ['tiangu', '……好啦，我再練練。']] },
        { t: '這是蘿蔔絲還是蘿蔔條？', aff: -3, re: [['tiangu', '你等著。下次你那碗糖水，我一粒糖都不放！'], ['tiangu', '……是比較粗一點啦。這叫蘿蔔絲的姊姊。']] },
      ] },
    { say: [['tiangu', '今天有個客人嫌我的紅豆湯不夠甜，叫我再加兩勺糖！'], ['tiangu', '加兩勺？那還喝得出紅豆味嗎！']],
      opts: [
        { t: '給他一小碟糖，讓他自己加。', aff: 3, re: [['tiangu', '對耶！鍋裡的不要動，他想喝多甜，就自己加多少！'], ['tiangu', '嘻嘻，少掌櫃，你偶爾也很聰明嘛。']] },
        { t: '客人說了算，加就加吧。', aff: 1, re: [['tiangu', '唉，好啦。'], ['tiangu', '那兩勺我是閉著眼睛加的。']] },
        { t: '甜一點有什麼關係，妳也太計較了。', aff: -3, re: [['tiangu', '我熬了十年紅豆，計較的就是這兩勺！'], ['tiangu', '你現在就過來喝，左邊這碗是我的，右邊這碗多兩勺。喝完再說我計較！']] },
      ] },
    { say: [['tiangu', '少掌櫃，後院有怪聲。'], ['tiangu', '我才沒有怕喔！只是……你走前面。']],
      opts: [
        { t: '好，我走前面，妳拿燈。', aff: 3, re: [['narr', '怪聲是一隻來偷吃糖渣的野貓。'], ['tiangu', '嘻嘻，我就說沒什麼好怕的嘛。走，我請你喝糖水！']] },
        { t: '大概是貓，別理牠。', aff: 1, re: [['tiangu', '大概就是不確定啊！'], ['tiangu', '……那我今晚抱著鍋睡。鍋鏟也要。']] },
        { t: '怕就直說，有什麼好裝的。', aff: -3, re: [['tiangu', '誰裝了！'], ['narr', '甜姑拎著鍋鏟衝進後院。先是一聲貓叫，接著一聲尖叫，比貓還大聲。']] },
      ] },
  ],
  // ---------- 海老大 ----------
  hailao: [
    { say: [['hailao', '少掌櫃！今天我喊了一聲「上菜」，三號桌的客人筷子都嚇掉了！哈哈哈！']],
      opts: [
        { t: '嗓門大好，客人一聽就知道菜來了。', aff: 3, re: [['hailao', '哈哈哈！就是這個道理！'], ['hailao', '在船上要是喊得太小聲，浪一打就聽不見了！']] },
        { t: '小聲點，客人在吃飯呢。', aff: 1, re: [['hailao', '（小聲）上菜。……這樣可以嗎？'], ['hailao', '憋死老子了！客人都把耳朵湊過來，問老子是不是要講什麼祕密！']] },
        { t: '吵死了，你當這是碼頭啊？', aff: -3, re: [['hailao', '哼。老子這嗓門，在風浪裡救過一船人。'], ['hailao', '行，那老子以後就用鍋鏟敲門板！你別後悔！']] },
      ] },
    { say: [['hailao', '少掌櫃，老子有沒有跟你講過，跟鯊魚打架的事？']],
      opts: [
        { t: '沒有！快講，我去拿酒。', aff: 3, re: [['hailao', '哈哈哈！好！'], ['hailao', '那一年老子二十歲，那條鯊魚有這麼長！不對，比這還長！']] },
        { t: '講過三次了，這次換條魚吧。', aff: 1, re: [['hailao', '那今天講章魚！牠有八條腿，老子打斷了七條！'], ['hailao', '第八條？第八條纏在老子腰上，跟著一起回港了！']] },
        { t: '鯊魚會放你回來？你在吹牛吧。', aff: -3, re: [['hailao', '吹牛？'], ['hailao', '老子背上那一排牙印，難道是老子自己咬的！']] },
      ] },
    { say: [['hailao', '少掌櫃，你會游水嗎？'], ['hailao', '客棧就在桃溪旁邊，萬一哪天淹水，一屋子旱鴨子怎麼辦！']],
      opts: [
        { t: '不會。你教我？', aff: 3, re: [['hailao', '哈哈哈！好！{季:明天一早河邊見|明天一早河邊見|明天一早河邊見|等開春了，河邊見}！'], ['hailao', '放心，老子教人游水，從來沒有淹死過一個。頂多嗆過幾個。']] },
        { t: '會一點，狗爬式。', aff: 1, re: [['hailao', '狗爬式也算會游！總比沉下去好！']] },
        { t: '桃溪那麼淺，淹得死誰？', aff: -3, re: [['hailao', '淺？'], ['hailao', '老子見過有人在洗腳盆裡嗆到水！旱鴨子就是旱鴨子，哼。']] },
      ] },
  ],
  // ---------- 鍾晚 ----------
  zhongwan: [
    { say: [['zhongwan', '阿蓮說，這鍋滷肉要放到明天才會入味。'], ['zhongwan', '東西放了一個晚上，會變得比較好吃嗎？']],
      opts: [
        { t: '會。明天早上我們一起嚐。', aff: 3, re: [['zhongwan', '一起嚐。'], ['zhongwan', '那我今天晚上早一點睡，明天就會來得快一點。']] },
        { t: '有些會，有些會壞。', aff: 1, re: [['zhongwan', '那要怎麼分，哪些會變好吃，哪些會壞掉？'], ['zhongwan', '不然我每一樣都放一個晚上，試試看。']] },
        { t: '這也不懂？妳在天上吃什麼？', aff: -3, re: [['zhongwan', '在天上的時候，我什麼都不吃。'], ['zhongwan', '……對不起，我問太多了。']] },
      ] },
    { say: [['zhongwan', '少掌櫃，我今天學會了掃地。'], ['zhongwan', '不過掃完以後，灰都跑到隔壁桌客人的鞋子上了。']],
      opts: [
        { t: '第一次能掃成這樣，很好了。', aff: 3, re: [['zhongwan', '這樣算很好了嗎？'], ['zhongwan', '那我明天再掃一次，會更好一點。']] },
        { t: '要往門外掃，不要往客人那邊掃。', aff: 1, re: [['zhongwan', '往門外。'], ['zhongwan', '記住了。我把它寫在手心上。']] },
        { t: '客人沒生氣吧？那雙鞋看起來不便宜。', aff: -3, re: [['zhongwan', '……他沒有生氣。'], ['narr', '鍾晚把掃帚放回牆角，擺正了。那天剩下的時間，她沒有再碰那支掃帚。']] },
      ] },
    { say: [['zhongwan', '少掌櫃，我發現一件事。'], ['zhongwan', '每一天的晚飯，都跟前一天的不一樣。']],
      opts: [
        { t: '明天想吃什麼？我叫灶房做。', aff: 3, re: [['zhongwan', '我可以自己選嗎？'], ['zhongwan', '那我要想一整個晚上。這是我第一次選明天的晚飯。']] },
        { t: '天天一樣，客人會膩啊。', aff: 1, re: [['zhongwan', '膩。'], ['zhongwan', '……原來這個字是這樣用的。']] },
        { t: '這有什麼好說的。', aff: -3, re: [['zhongwan', '……嗯。'], ['zhongwan', '對你來說，大概真的沒有什麼。你天天都吃得到。']] },
      ] },
  ],
  // ---------- 顧曲 ----------
  guqu: [
    { say: [['guqu', '今晚有一桌客人，跟著我的琵琶打拍子。'], ['guqu', '他們全都打錯了，還一個打得比一個起勁。']],
      opts: [
        { t: '那你有跟著他們的拍子彈嗎？', aff: 3, re: [['guqu', '有。'], ['guqu', '彈到第三段，連我都分不清是誰錯了。']] },
        { t: '開心就好，錯了也沒關係。', aff: 1, re: [['guqu', '嗯。在天上，錯一個拍子是要受罰的。'], ['guqu', '在這裡打錯了，他們只會多叫一壺酒。']] },
        { t: '他們懂什麼，聽個熱鬧而已。', aff: -3, re: [['guqu', '……聽個熱鬧，也是在聽。'], ['narr', '顧曲低頭調弦。那晚的曲子，比平常短了一半。']] },
      ] },
    { say: [['guqu', '少掌櫃，剛才灶房有人摔了一個鍋子。'], ['guqu', '那一聲很好聽。可以請他再摔一次嗎？']],
      opts: [
        { t: '鍋不能摔，我敲給你聽。', aff: 3, re: [['narr', '你拿湯勺在鍋邊敲了幾下。顧曲閉著眼睛聽，手指放在琵琶上，跟著你敲的聲音動。'], ['guqu', '第二下最好聽。明天的曲子，我就從這一聲開始寫。']] },
        { t: '摔壞了要賠的。', aff: 1, re: [['guqu', '要賠多少？'], ['guqu', '我一個月的工錢，夠摔幾個？']] },
        { t: '你是樂師，還是來拆店的？', aff: -3, re: [['guqu', '……是樂師。打擾了。'], ['narr', '那天晚上，表演台上沒有琵琶聲。']] },
      ] },
    { say: [['guqu', '巷口的孩子都在唱一首歌，我學了三天。'], ['guqu', '我怎麼彈都不像，還是他們唱得好聽。']],
      opts: [
        { t: '明天請他們來，換你教他們彈。', aff: 3, re: [['guqu', '我們換著教？'], ['guqu', '好。一首曲子換一首歌，很公道。']] },
        { t: '孩子唱歌本來就不照譜。', aff: 1, re: [['guqu', '……難怪。我一直在找他們的譜。'], ['guqu', '那我明天不帶紙筆了，直接坐在巷口聽他們唱。']] },
        { t: '九霄樂師輸給小孩？說出去誰信。', aff: -3, re: [['guqu', '不用說出去。'], ['guqu', '我輸得起，只是不想被你拿來取笑。']] },
      ] },
  ],
  // ---------- 紅綃 ----------
  hongxiao: [
    { say: [['hongxiao', '今天台下有個醉漢，伸手要拉我裙子。'], ['hongxiao', '我一腳把他的酒碗踢翻了。你要扣工錢就扣吧。']],
      opts: [
        { t: '踢得好。那碗酒的錢，記在他的帳上。', aff: 3, re: [['hongxiao', '哼，算你識相。'], ['hongxiao', '他下次再來，我踢的就不是碗了。']] },
        { t: '下次叫人來趕他就好。', aff: 1, re: [['hongxiao', '等你叫的人走過來，我的裙子早就被他扯壞了。'], ['hongxiao', '好吧，下次我先喊一聲再踢。']] },
        { t: '碗踢破了要賠的喔。', aff: -3, re: [['hongxiao', '賠？好，我賠。'], ['hongxiao', '不過你這間客棧的台子，我以後會少上去。']] },
      ] },
    { say: [['hongxiao', '我要做新舞衣。紅的還是金的好？'], ['hongxiao', '別說「都好看」。{男人|你們}最愛拿這句打發人。']],
      opts: [
        { t: '紅的。妳轉起來像一團火。', aff: 3, re: [['hongxiao', '……'], ['hongxiao', '哼，我本來就要選紅的。你只是剛好說對。']] },
        { t: '金的吧，燈下會亮。', aff: 1, re: [['hongxiao', '亮是亮。'], ['hongxiao', '算了，我做一件鑲金邊的紅裙子。兩個都要。']] },
        { t: '都好看。', aff: -3, re: [['hongxiao', '我剛才說了什麼？你自己再唸一次，慢慢唸。'], ['narr', '紅綃扭頭就走，裙襬甩得比跳舞的時候還用力。']] },
      ] },
    { say: [['hongxiao', '看什麼？我走路本來就這樣。'], ['narr', '紅綃一跛一跛地走過大堂，腳踝腫了一圈。']],
      opts: [
        { t: '坐下，我去拿藥酒。', aff: 3, re: [['hongxiao', '多事。'], ['narr', '她嘴上這麼說，人卻已經坐下來，把腳伸出來了。']] },
        { t: '今晚別上台了，休息一天吧。', aff: 1, re: [['hongxiao', '休息？我一天不跳，腳就會忘記怎麼跳。'], ['hongxiao', '……那就跳一半。']] },
        { t: '跛成這樣，今晚還跳得了嗎？', aff: -3, re: [['hongxiao', '我就算只用一隻腳跳，也比你用兩隻腳跳得好。'], ['hongxiao', '不信？你上來跟我比，我讓你先跳。']] },
      ] },
  ],
  // ---------- 陸小七 ----------
  xiaoqi: [
    { say: [['xiaoqi', '少掌櫃，你看我今天有什麼不一樣？'], ['narr', '陸小七的左邊眉毛，少了一半。']],
      opts: [
        { t: '吞火燒的？過來，我幫你描。', aff: 3, re: [['xiaoqi', '哈！你要拿鍋底灰幫我描喔？'], ['xiaoqi', '……描得還滿像的耶。少掌櫃，你有天分，要不要入行？']] },
        { t: '眉毛呢？', aff: 1, re: [['xiaoqi', '我把它變不見了。'], ['xiaoqi', '好啦，其實是吞火的時候打了個噴嚏。']] },
        { t: '哈哈哈！像隻禿毛雞！', aff: -3, re: [['xiaoqi', '笑夠了沒？'], ['xiaoqi', '禿毛雞也是有臉的。今天別跟我說話。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，我新練了一招！把蘋果放在頭上，飛刀射過去。'], ['xiaoqi', '現在就缺一個肯站著不動的人。']],
      opts: [
        { t: '我來。你先射十次木頭給我看。', aff: 3, re: [['xiaoqi', '你自己說的喔！那我射二十次木頭給你看！'], ['xiaoqi', '嘿，你是第一個說「我來」的。別人聽到這裡，都說要去上茅房。']] },
        { t: '換顆西瓜放椅子上。', aff: 1, re: [['xiaoqi', '西瓜那麼大一顆，是很好射啦。'], ['xiaoqi', '就是這樣一點都不刺激嘛。']] },
        { t: '射偏了，誰賠我一條命？', aff: -3, re: [['xiaoqi', '不會射偏啦！頂多射到蘋果的蒂！'], ['xiaoqi', '不然我把蘋果換成西瓜？還是不行的話，換冬瓜？']] },
      ] },
    { say: [['xiaoqi', '鏘鏘！夜市的炸糕，還熱的！'], ['xiaoqi', '別問多少錢，就當是我從袖子裡變出來的！']],
      opts: [
        { t: '那我泡壺茶，我們分著吃。', aff: 3, re: [['xiaoqi', '太好了！'], ['xiaoqi', '這家炸糕我排了半個時辰才買到。……啊，說溜嘴了。']] },
        { t: '撿的？那我就不客氣了。', aff: 1, re: [['xiaoqi', '欸欸，留一塊給我！']] },
        { t: '油炸的東西我不吃。', aff: -3, re: [['xiaoqi', '喔。'], ['narr', '陸小七把炸糕收回懷裡，一個人坐在門檻上，三口就吃完了。']] },
      ] },
  ],
  // ---------- 秋水 ----------
  qiushui: [
    { say: [['qiushui', '今天網到一條大青魚。'], ['qiushui', '……有二十斤重。']],
      opts: [
        { t: '二十斤！妳一個人拖上船的？', aff: 3, re: [['qiushui', '嗯。'], ['qiushui', '牠掙扎了半個時辰。我比牠更有耐心。']] },
        { t: '那明天做全魚宴。', aff: 1, re: [['qiushui', '魚頭拿來燉湯，魚尾拿來紅燒。'], ['qiushui', '中間那一段要怎麼做，你來想。']] },
        { t: '二十斤？吃得完嗎，別浪費。', aff: -3, re: [['qiushui', '那我切一半，送給隔壁的豆腐攤。'], ['qiushui', '他上次多給我一塊豆腐。']] },
      ] },
    { say: [['qiushui', '明天溪水會很濁，我不出船。'], ['qiushui', '……沒有魚可以打，我就不知道要做什麼了。']],
      opts: [
        { t: '那教我補網吧，我一直想學。', aff: 3, re: [['qiushui', '你的手太笨了。'], ['qiushui', '……不過，我可以慢慢教你。']] },
        { t: '那就睡到中午。', aff: 1, re: [['qiushui', '我睡不著。每天天還沒亮就會醒。'], ['qiushui', '……我試試。']] },
        { t: '閒著也是閒著，去劈柴吧。', aff: -3, re: [['qiushui', '……好。'], ['narr', '那天，後院的柴堆得比牆還高。秋水一整天都沒有跟你說話。']] },
      ] },
    { say: [['qiushui', '今天有客人說，我們的魚不新鮮。'], ['qiushui', '那條魚，今天早上還在溪裡游。']],
      opts: [
        { t: '我信妳。明天讓他看妳殺魚。', aff: 3, re: [['qiushui', '好。'], ['qiushui', '我會殺得很慢，讓他看清楚。']] },
        { t: '客人的舌頭不一定準。', aff: 1, re: [['qiushui', '嗯。'], ['qiushui', '可能是鹽放多了。不是魚的錯。']] },
        { t: '客人說不新鮮，就是不新鮮。', aff: -3, re: [['qiushui', '那條魚是我打的。'], ['narr', '秋水轉身回了船上，連晚飯都沒有來吃。']] },
      ] },
  ],
  // ---------- 槐伯 ----------
  laohuai: [
    { say: [['laohuai', '少掌櫃，後院牆角那塊地，空著也是空著。'], ['laohuai', '給老頭子種兩棵棗樹，行不行？']],
      opts: [
        { t: '行，種好了我天天來澆水。', aff: 3, re: [['laohuai', '天天澆可不行，根會爛的。'], ['laohuai', '三天澆一回就好。你來，老頭子教你怎麼看土乾了沒有。']] },
        { t: '棗樹幾年能結果？', aff: 1, re: [['laohuai', '快的話，三年。'], ['laohuai', '老頭子不急。你還年輕，更不用急。']] },
        { t: '那塊地我想拿來堆柴。', aff: -3, re: [['laohuai', '也好，也好。柴也是樹變的。'], ['laohuai', '那老頭子就種在柴堆旁邊，不佔地方。']] },
      ] },
    { say: [['laohuai', '蜂箱裡的蜂，今天鬧脾氣。'], ['narr', '槐伯的鼻子被蜂螫了，腫得像一顆紅棗。']],
      opts: [
        { t: '我去拿藥膏，您先坐著。', aff: 3, re: [['laohuai', '不礙事，不礙事。'], ['laohuai', '你這孩子，手腳倒快。']] },
        { t: '蜂怎麼會鬧脾氣？', aff: 1, re: [['laohuai', '{季:要下雨了|要下雨了|要下雨了|天太冷了}，蜂出不去，都悶在箱子裡。'], ['laohuai', '老頭子還跑去掀人家的蓋子。……是老頭子不對，是老頭子不對。']] },
        { t: '噗，這鼻子像顆糖葫蘆。', aff: -3, re: [['laohuai', '笑吧，笑吧。'], ['laohuai', '明天的蜂蜜，老頭子就不分你了。']] },
      ] },
    { say: [['laohuai', '少掌櫃，老頭子看你這幾天，吃飯都站著吃。'], ['laohuai', '忙什麼呢？']],
      opts: [
        { t: '店裡事多。今天坐下陪您吃。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '坐著吃，飯才進得了肚子。']] },
        { t: '忙著把客棧做大啊。', aff: 1, re: [['laohuai', '樹也想長大，可它一年只長一圈。'], ['laohuai', '老頭子就說這麼多。']] },
        { t: '站著吃比較快嘛，您不也常常蹲著吃？', aff: -3, re: [['laohuai', '……是，老頭子蹲著吃。蹲著也是坐著嘛。'], ['laohuai', '你站著吃，飯都掉在腳邊。老頭子看你腳邊那幾隻雞，都胖了一圈。']] },
      ] },
  ],
  // ---------- 慧明禪師 ----------
  huiming: [
    { say: [['huiming', '阿彌陀佛。今日有位施主吃完素鱔絲，才知道是香菇做的。'], ['huiming', '他說貧僧騙他。']],
      opts: [
        { t: '吃光了才發現，是禪師的本事。', aff: 3, re: [['huiming', '善哉。'], ['huiming', '貧僧也是這麼想的，只是出家人不好自己說出口。']] },
        { t: '下次在菜單上寫清楚一點。', aff: 1, re: [['huiming', '施主說得是。那就寫「素鱔絲，不是鱔魚」。'], ['huiming', '只是這樣寫，會不會反而沒有人點了？']] },
        { t: '本來就是騙人，他沒說錯。', aff: -3, re: [['huiming', '貧僧三十年的手藝，原來是騙術。'], ['huiming', '阿彌陀佛。這句話貧僧得念三遍經才放得下。']] },
      ] },
    { say: [['huiming', '施主，有位住客說貧僧早上的木魚聲太吵。'], ['huiming', '貧僧該怎麼辦才好？']],
      opts: [
        { t: '晚半個時辰敲，正好叫大家起床。', aff: 3, re: [['huiming', '善哉。木魚可以順便當更鼓用，一樣東西兩種用處。'], ['huiming', '佛祖若問起，貧僧就說這是方便法門。']] },
        { t: '敲輕一點就好。', aff: 1, re: [['huiming', '貧僧試過了。'], ['huiming', '結果越敲越輕，貧僧自己先睡著了。']] },
        { t: '那就別敲了，這裡又不是寺。', aff: -3, re: [['huiming', '施主說得是。這裡不是寺。'], ['narr', '隔天清晨，後院聽不見木魚聲。慧明禪師坐在灶前，一隻手在膝蓋上空敲。']] },
      ] },
    { say: [['huiming', '今日有個孩子問貧僧：「師父，{你}的頭為什麼這麼亮？」'], ['huiming', '貧僧一時答不上來。施主替貧僧想想？']],
      opts: [
        { t: '就說：方便晚上替客人照路。', aff: 3, re: [['huiming', '哈哈哈！善哉，善哉。'], ['huiming', '施主有慧根。那孩子明天再問，貧僧就這麼答。']] },
        { t: '說是天天擦的？', aff: 1, re: [['huiming', '貧僧不擦。'], ['huiming', '出家人不打誑語，這一句不能用。']] },
        { t: '光頭有什麼好問的。', aff: -3, re: [['huiming', '阿彌陀佛。施主，這叫剃度。'], ['huiming', '「剃度」跟「光頭」，中間差了三十年。']] },
      ] },
  ],
  // ---------- 血手廚魔 ----------
  xueshou: [
    { say: [['xueshou', '今天有個客人看見本座的手，丟下飯錢就跑了。'], ['xueshou', '他多給了兩文。本座追了他三條街。']],
      opts: [
        { t: '追三條街找兩文，你比帳房還認真。', aff: 3, re: [['xueshou', '哼。本座的帳一文都不能差。'], ['xueshou', '他最後跪下來，求本座把那兩文錢收下。本座沒收。']] },
        { t: '下次戴雙手套吧。', aff: 1, re: [['xueshou', '手套？本座戴過。'], ['xueshou', '戴了更像要去殺人的。']] },
        { t: '要不你以後別端菜，待在灶房就好。', aff: -3, re: [['xueshou', '……也好。'], ['xueshou', '本座在灶房裡，手再紅也只有蘿蔔看得到。']] },
      ] },
    { say: [['xueshou', '少掌櫃，這是本座新做的辣子雞。'], ['xueshou', '吃。吃完說實話。說謊本座看得出來。']],
      opts: [
        { t: '好吃，就是辣得我說不出話。', aff: 3, re: [['xueshou', '說不出話還說了這麼多。'], ['xueshou', '下一盤，本座少放三成辣椒。本座想聽你多說幾句。']] },
        { t: '還行吧。', aff: 1, re: [['xueshou', '「還行」是哪裡行，哪裡不行？'], ['xueshou', '說清楚。本座等著。']] },
        { t: '你做的，誰敢說不好吃。', aff: -3, re: [['xueshou', '……'], ['xueshou', '你跟總壇那些人一樣，都不肯對本座說實話。']] },
      ] },
    { say: [['xueshou', '門外有個江湖人，說要取本座的人頭。'], ['xueshou', '本座請他先吃一碗麵。他吃到現在還沒走。']],
      opts: [
        { t: '那再給他添一碗，記你帳上。', aff: 3, re: [['xueshou', '好。'], ['xueshou', '本座說過，誰來取本座的人頭，本座就讓他吃到走不動。']] },
        { t: '他還打不打？', aff: 1, re: [['xueshou', '他說吃完再打。'], ['xueshou', '本座看他是不打算吃完了。']] },
        { t: '別在店門口鬧事，壞我生意。', aff: -3, re: [['xueshou', '鬧事的不是本座。'], ['xueshou', '罷了。下次本座帶他走到三里外，再請他吃麵。']] },
      ] },
  ],
  // ---------- 拾光 ----------
  shiguang: [
    { say: [['shiguang', '再過一刻鐘，會有個客人在門檻上絆一跤。'], ['shiguang', '每一年都是今天，他都會在這裡絆到。要不要去扶他？']],
      opts: [
        { t: '去，我陪{妳|你}在門口等他。', aff: 3, re: [['narr', '一刻鐘後，那位客人果然絆了一下，被你們一左一右扶住。'], ['shiguang', '一千多年來，他頭一回沒有摔到地上。']] },
        { t: '那我先把門檻墊平。', aff: 1, re: [['shiguang', '你把門檻墊平，他就會改在台階上絆倒。'], ['shiguang', '不過可以試試看，說不定今年會不一樣。']] },
        { t: '{妳|你}都知道還問，自己去啊。', aff: -3, re: [['shiguang', '嗯。'], ['shiguang', '我以為今年說不定會有人陪我一起去。看來今年也沒有。']] },
      ] },
    { say: [['shiguang', '{P}，今天發生了一件我沒見過的事。'], ['shiguang', '你猜是什麼。']],
      opts: [
        { t: '猜不到。{妳|你}說，我想聽。', aff: 3, re: [['shiguang', '阿蓮今天把蔥放在鹽的左邊。以前每一年都是放在右邊。'], ['shiguang', '是很小的事。可是一千多年來，這是頭一回。']] },
        { t: '有人打破碗了？', aff: 1, re: [['shiguang', '碗每年都有人打破，打破的還是同一只。'], ['shiguang', '是阿蓮把蔥放到鹽的左邊了。以前都是放在右邊。']] },
        { t: '{妳|你}什麼都見過，還會有新鮮事嗎？', aff: -3, re: [['shiguang', '有的。'], ['shiguang', '不過你說得對，大概不值得一提。']] },
      ] },
    { say: [['shiguang', '今天有個客人問我幾歲。'], ['shiguang', '我算了算，跟他說一千零四十歲。他笑我吹牛，還給了我一顆糖。']],
      opts: [
        { t: '一千零四十還有糖拿，划算。', aff: 3, re: [['shiguang', '嗯，划算。'], ['shiguang', '他明年還會來，還會再問我一次。到時候我打算說一千零四十一歲。']] },
        { t: '下次就說不記得了。', aff: 1, re: [['shiguang', '我什麼都記得。'], ['shiguang', '要我說「不記得」，那才是吹牛。']] },
        { t: '說真話也沒人信，何必說。', aff: -3, re: [['shiguang', '你說的也是。'], ['shiguang', '也是。反正到了明年，你也不會記得我說過。']] },
      ] },
  ],
};

;
// ===== [v32love.js] 拾光告白、七夕、夥伴自行成對 =====
// ============================================================
//  v32：感情線的文字（這個檔案只放對話，機制另外寫）
//  ・SHIGUANG_LOVE：拾光可以成為戀人。格式同 ROMANCE（ask／yes／no），epi＝戀人結局的後日談
//      no＝留在「家人」
//  ・QIXI：七月初七晚上，和戀人（G.partner）過七夕。每一位能成為戀人的夥伴各一段
//  ・COUPLES：夥伴之間自己湊成一對。期限那天晚上，兩人都已加入、也都不是玩家的戀人／家人／知己，
//      就播 lines，之後兩人都不能再追。hint 是一兩個月前的伏筆（建議同樣要兩人都在才播）
//      沒採用的：鍾晚＋顧曲（三周目傳說夥伴，加入得晚、不一定到齊）、阿蓮＋金鈴（林家舊案，當朋友比較合理）
//  對話格式：[說話者 id | 'narr' | 'player', 文字]；主角性別標記 {男主角版|女主角版}
// ============================================================

// ---------- 一、拾光：心意事件 ----------
const SHIGUANG_LOVE = {
  ask: [
    ['narr', '打烊後，拾光坐在櫃檯前，把自己記的那本冊子從頭翻到尾，又從最後一頁翻回第一頁。'],
    ['shiguang', '{P}，我本來以為，我對每一個人都喜歡得一樣多。我是大家的心意沉下來變成的，本來就應該這樣。'],
    ['shiguang', '可是我把這本冊子數了一遍。寫別人的，一個人只有十幾頁。寫你的……不管翻到哪裡都是。'],
    ['shiguang', '每一輪大家都會忘記，我已經習慣了。你也會忘記。可是一到一月初一，你就會回到這個門口，把招牌掛上去。一千多次了，你一次也沒有缺過。'],
    ['player', '所以呢？'],
    ['shiguang', '以前的日子我都數過，一千多輪，一輪也沒有少。可是以後的日子我數不完，因為沙漏會一直翻下去。'],
    ['shiguang', '你忘了也沒關係。沙漏每翻一次，我就再走進這扇門一次，陪你把招牌掛上去。不管翻幾次都一樣。'], ['shiguang', '所以，我不是每一個人都喜歡得一樣多。我最喜歡你。'],
  ],
  yes: [
    ['player', '明年一月，{妳|你}不用再站在門口應徵了，直接進來就好。'],
    ['shiguang', '你明年不會記得這句話。'],
    ['player', '要是我又忘了，{妳|你}就在進門的時候先說給我聽一遍。我會信的。'],
    ['shiguang', '好。每年都說一遍，說到你不用聽也會相信為止。'],
    ['narr', '拾光把冊子翻到新的一頁，寫了一行字，寫完就用手遮住，不給你看。'],
  ],
  no: [
    ['player', '拾光，對我來說，{妳|你}是我的家人。叔父回來的那一頓飯，桌上多擺的那副碗筷，一直都是{妳|你}的位子。'],
    ['shiguang', '……家人。這兩個字，我在沙漏底下聽你們說過一千多次，可是每一次說的都是別人。今天說的是我。'],
    ['shiguang', '好，那就當家人。你明年忘了也沒關係，那副碗筷，我會自己擺。'],
  ],
  epi: '沙漏要是又翻過去，等到一月，拾光大概會一進門就說：「我們是一對，你又忘了。」你應該會愣一下，然後就相信了吧。拾光每年都會把那句話寫在新冊子的第一頁。櫃檯底下的冊子疊到第幾本了，只有{她|他}知道。',
};

// ---------- 二、七夕：和戀人過的那一晚 ----------
const QIXI = {
  lian: [
    ['narr', '天一黑，阿蓮就把你拉進灶房。案板上擺著一盆和好的麵，旁邊是芝麻和糖。'],
    ['lian', '小時候每到七夕，我娘都帶我捏巧果。她說，捏得越好看，織女就越肯把巧手分給你。'],
    ['lian', '今年……阿蓮想跟你一起捏。'],
    ['player', '我沒捏過，捏壞了怎麼辦？'],
    ['lian', '捏壞了就炸給你自己吃呀。'],
    ['narr', '你捏了又拆，拆了又捏，最後擺上案板的那一團，看不出是什麼。'],
    ['lian', '這是……蛤蟆？'],
    ['player', '是喜鵲。'],
    ['lian', '喜、喜鵲。嗯，很像喜鵲。下鍋前我幫它補一對翅膀。'],
    ['narr', '她拿指尖捏了兩下，真的捏出一對小翅膀來，輕輕貼在那一團的兩邊。'],
    ['narr', '巧果起鍋以後，阿蓮把你那隻「喜鵲」挑出來，放進了自己碗裡。'],
    ['lian', '我的手已經夠巧了，今年不求這個。今年求的是……明年還能跟少掌櫃一起捏。這句是跟織女說的，你不准聽啦。'],
    ['player', '好，我沒聽到。'],
    ['lian', '……真的沒聽到？'],
    ['player', '沒聽到。不過明年那一隻，我會先練一練。'],
  ],
  qing: [
    ['narr', '入夜，蘇嵐拿著一根針、一捲紅線，把你拉到院子裡。'],
    ['qing', '鎮上的人說，七夕在月光下一口氣把線穿過針眼，就能跟織女求到巧手。'],
    ['qing', '我可是劍修，出劍比誰都快！穿個針而已，還不簡單？'],
    ['narr', '{她|他}穿了九次，線頭一次都沒有穿進去。'],
    ['qing', '這根針一定有問題！針眼是歪的！'],
    ['player', '坐下來，我試試看。'],
    ['narr', '你們在樹下的石凳上坐下來。{她|他}把針和線頭一起交到你手裡，自己抱著那捲紅線，眼睛一眨也不眨。'],
    ['narr', '你接過來，一次就穿好了。'],
    ['qing', '……騙人！你是不是偷偷把針換掉了？'],
    ['player', '{妳|你}握得太用力了。這是針，又不是劍。'],
    ['qing', '算了，巧手給你，我不要了。我有劍就夠了。'],
    ['qing', '以後你負責穿針，我負責擋在你前面。……就這麼說定了。'],
    ['narr', '{她|他}把那根穿好線的針別在劍鞘上，說是「戰利品」。'],
    ['player', '線是我穿的，怎麼算{妳|你}的戰利品？'],
    ['qing', '連你一起算啊！……我、我去練劍了！'],
  ],
  mo: [
    ['narr', '打烊以後，白墨在院子裡擺了一張小桌，桌上有一張魁星像、一對蠟燭和一套筆墨，每一樣都擺得端端正正。'],
    ['mo', '七夕也是魁星爺的生日，讀書人都要拜一拜，求個功名。在下從前拜了十二年，沒有一年靈過。'],
    ['narr', '{她|他}把魁星像翻過來。背面用工整的小楷寫著「織女」兩個字。'],
    ['player', '這樣翻過來，魁星爺不會生氣嗎？'],
    ['mo', '在下落榜三次，祂還欠在下三張榜，這樣就算扯平了。'],
    ['narr', '白墨點上蠟燭，鄭重地作了一揖，嘴裡念念有詞。你只聽清楚最後一句。'],
    ['mo', '「……弟子今年只求一件事，求這個人年年都在弟子身邊。」'],
    ['mo', '掌櫃！偷聽可不是君子該做的事！'],
    ['player', '{妳|你}念得那麼大聲，我想不聽都不行。'],
    ['mo', '……那就當作是說給你聽的吧。織女娘娘那邊，在下另外再念一遍。'],
    ['narr', '{她|他}嘴上這麼說，兩隻手還合在胸前，等了半天也沒有念出一個字。'],
    ['player', '怎麼不念了？'],
    ['mo', '……掌櫃站得這麼近，在下忘詞了。'],
    ['narr', '你往後退了三步。{她|他}轉回去對著那張紙又拜了一次，這一回，一點聲音都沒有。'],
    ['player', '這次求的是什麼？'],
    ['mo', '……不能說。說了就不靈了。'],
  ],
  jiu: [
    ['narr', '胡九娘挽著你逛鎮上的七夕燈街。賣巧果的、賣花的、賣紅線的，擠滿了一整條街。'],
    ['jiu', '這條街的七夕，奴家以前都坐在屋簷上看。底下走過一對，奴家就往他們頭上丟瓜子殼。現在閒著沒事，也還是會丟。'],
    ['player', '原來那是妳丟的！上個月陳家嬸嬸被瓜子殼打中，還在罵烏鴉。'],
    ['narr', '一個賣紅線的大娘擠過來，拉住她的袖子：「這位姑娘長得這麼漂亮，許了人家沒有？大娘這裡有個不錯的年輕人——」'],
    ['jiu', '許了。'],
    ['narr', '她把你往前一推。大娘把你從頭到腳看了一遍：「……嗯，也還可以。」'],
    ['player', '什麼叫「也還可以」？'],
    ['jiu', '呵呵，大娘眼光高，奴家眼光更高。'],
    ['narr', '胡九娘還是買了一條紅線，一頭繞在你的手腕上，一頭繞在自己的手指上。'],
    ['jiu', '狐狸才不信這種東西。……你手不要亂動，線會鬆掉。'],
    ['player', '不信還買？'],
    ['jiu', '大娘站了一整個晚上，奴家就當作是做一件好事。'],
    ['narr', '她嘴上說得隨便，手指卻把線又多繞了一圈，還打了一個小小的結。'],
    ['player', '打了結，就不好解開了。'],
    ['jiu', '……奴家又沒說要解。'],
    ['narr', '你們就這樣牽著一條紅線往前走。賣紅線的大娘在後面喊：「姑娘，還沒找妳錢呢！」'],
    ['jiu', '不用找了！大娘的眼光，其實還不錯。'],
  ],
  tie: [
    ['narr', '後院的爐子還沒熄。姜鐵兒把你拉過去，從水槽裡夾出一樣東西，滋的一聲冒出白煙。'],
    ['tie', '鎮上的姑娘七夕都要穿針乞巧。我穿不進針，可是我會打針！'],
    ['narr', '那是一根針，比筷子還粗，針眼大到可以塞進你的小指頭。'],
    ['tie', '這樣總穿得過去了吧！織女總不能說我不巧！'],
    ['player', '……這根針要縫什麼？'],
    ['tie', '縫、縫鍋蓋？'],
    ['narr', '她自己先笑了，臉上還沾著煤灰。'],
    ['narr', '笑完，她把那根針收進一個新釘的小木盒。'],
    ['tie', '我爹有一口舊箱子，裝滿了他打的小東西，每一樣都很醜。是打給誰的，他從來不說。'],
    ['tie', '這一盒是我們的。這是第一樣，不准嫌醜！'],
    ['player', '不醜。那第二樣什麼時候打？'],
    ['tie', '現在！爐子還熱著！這次換你拿錘子，我教你！'],
  ],
  jinling: [
    ['narr', '打烊以後，金鈴把你按在灶房的小桌前，端上一個蓋著紗罩的盤子。'],
    ['jinling', '看好了。'],
    ['narr', '紗罩一掀，裡面是一座糖做的鵲橋。橋上有兩隻糖喜鵲，羽毛一根一根都看得清楚，橋底下還用桂花蜜凍鋪了一道銀河。'],
    ['jinling', '金鼎樓的七夕宴我做了六年，一桌要賣三百兩。客人都只拿來看，沒有一個捨得吃。'],
    ['narr', '你掰下一隻喜鵲，喀的一聲咬掉了頭。'],
    ['jinling', '你——！那隻我雕了一個時辰！'],
    ['player', '好吃。'],
    ['jinling', '哼，廢話。當然好吃。'],
    ['jinling', '另一隻也給你吃。橋拆了就拆了，明年我再做一座。……只准你一個人拆。'],
    ['narr', '她把剩下的那隻糖喜鵲也給了你，自己沒有拿。'],
    ['player', '妳不吃一口嗎？'],
    ['jinling', '我做的，什麼味道我會不知道？'],
    ['narr', '話是這麼說，她還是湊過來，在你手上那隻喜鵲的翅膀尖咬了一小口。'],
    ['jinling', '……太甜了。明年少放一點糖。'],
  ],
  shenyan: [
    ['narr', '傍晚，沈硯遞給你一張紙，上面一筆一劃寫著：「戌時一刻，燈街。戌時三刻，三孔橋。亥時，麵攤，兩勺辣油。」'],
    ['shenyan', '這是今晚的巡路單子。七夕街上人多，扒手也多，我照例要巡街。……帶你去，是順路。'],
    ['narr', '燈街走到一半，沈硯忽然鬆開你的手，一個箭步鑽進人群，揪出一個瘦小子，從他袖子裡抖出三個荷包。'],
    ['shenyan', '這個不在單子上。'],
    ['narr', '{她|他}把人交給趕過來的更夫，又回來重新牽起你的手。{她|他}的手心都是汗。'],
    ['shenyan', '以前每一年的七夕，我都在街上巡邏。別人成雙成對，我只看著他們的荷包有沒有被偷。'],
    ['shenyan', '今年我也還是在巡街。只是今年的單子上……多寫了一個人。'],
    ['narr', '{她|他}把單子舉到你面前。最底下還有一行小字，你剛才沒看到，寫的是你的名字，旁邊畫了一個圈。'],
    ['player', '畫圈是什麼意思？'],
    ['shenyan', '……巡過的地方打勾。要好好看著的人，畫圈。'],
    ['narr', '亥時，你們準時坐在麵攤上。沈硯往自己碗裡加了兩勺辣油，拿出筆，在單子上打了一個勾。'],
    ['shenyan', '麵攤，巡完了。'],
    ['player', '那我這個圈，什麼時候打勾？'],
    ['shenyan', '……這個不打勾。明年照樣寫上去。'],
  ],
  ruyan: [
    ['narr', '七夕夜，大堂擠滿了人，柳如煙說的是《牛郎織女》。說到鵲橋相會的時候，滿堂的姑娘都在找帕子擦眼淚。'],
    ['narr', '散場以後，她把你拉到後院，啪地打開摺扇。'],
    ['ruyan', '少掌櫃，這段書我說了十年，有一句話從來不敢在台上講。'],
    ['ruyan', '那個牛郎趁姑娘在洗澡，把人家的衣裳藏起來。這種事要是發生在桃溪鎮，第一個衝去抓人的，一定是那位沈捕快。'],
    ['player', '那妳還說得那麼好聽？'],
    ['ruyan', '客人愛聽嘛。說書人的本事，就是把歪的說成正的。'],
    ['ruyan', '只是說到一年只能見一次的那一段，我每次都很心虛。要是換成我，才不等什麼鵲橋，我自己划船就過去了。'],
    ['narr', '她把摺扇一合，往你額頭上敲了一下。'],
    ['ruyan', '所以呀，結局我改了。織女等得不耐煩，自己把鵲橋拆了，搬到鎮上來開了一間布莊。你覺得怎麼樣？'],
    ['player', '那牛郎呢？'],
    ['ruyan', '牛郎啊，在布莊門口排隊，排第三個。'],
    ['player', '為什麼是第三個？'],
    ['ruyan', '前面兩個是來買布的呀。他拿走過人家的衣裳，得從排隊開始學。'],
    ['narr', '她又把摺扇打開，替你搧了兩下，像是在想下一回要怎麼說。'],
    ['ruyan', '少掌櫃，你要是牛郎，你排第幾個？'],
    ['player', '我不排隊，我從後門給她送飯。'],
    ['ruyan', '……這句好。明天我就說這一句。'],
  ],
  aishan: [
    ['narr', '艾山扛著一張毯子、提著一壺奶茶，帶你爬上鎮外的小土坡。天上的銀河又長又亮。'],
    ['aishan', '坐這裡！夜裡風大，過來一點！'],
    ['narr', '他把毯子分你一半，奶茶倒了兩碗。'],
    ['aishan', '你們叫它「銀河」。在沙海我們叫它「天上的駝道」。'],
    ['aishan', '老人都說，那條路走一千年也走不到盡頭。兩邊的人過不去，就隔著它唱歌。'],
    ['player', '這跟牛郎織女的故事有點像。'],
    ['aishan', '我們的故事後面還有一段！他們唱著唱著，有一邊的人受不了了，騎上駱駝就衝了過去！'],
    ['player', '然後呢？'],
    ['aishan', '然後駱駝就迷路了。哈哈哈！'],
    ['player', '那不就完了嗎？'],
    ['aishan', '沒有完！那個人跳下駱駝，自己用走的。走到的時候鞋子都磨爛了，光著兩隻腳站在人家門口，還好意思問有沒有熱的可以喝。'],
    ['aishan', '所以奶茶要先煮好，說不定等一下就有人走到了。要是沒有人來，你就喝兩碗！'],
    ['player', '那個人後來喝到了嗎？'],
    ['aishan', '喝到了！還燙到舌頭！喝完他就不走了，留在那裡替人家煮奶茶。'],
    ['player', '聽起來很像你。'],
    ['aishan', '哈哈哈！我的鞋子可沒有破！'],
  ],
  baizhi: [
    ['narr', '白芷搬了兩張板凳到院子裡，旁邊擺著一碗搗爛的鳳仙花，紅通通的。'],
    ['baizhi', '手伸出來。……今天不把脈，要染指甲。鎮上的姑娘七夕都會染，說這樣織女會保佑她們。'],
    ['baizhi', '那是騙人的。鳳仙花的籽可以入藥，藥名叫「急性子」。花就只能染指甲。'],
    ['player', '{我一個大男人，染什麼指甲……|染就染。要染好看一點。}'],
    ['baizhi', '{少廢話，病人不准挑藥。|放心，我手很穩。}'],
    ['narr', '她把花泥敷在你指甲上，用葉子包好，再拿棉線一圈一圈纏緊，連打的結都跟包紮傷口一模一樣。'],
    ['baizhi', '好了。明天早上才能拆。顏色要是很紅，就表示——'],
    ['player', '織女保佑？'],
    ['baizhi', '表示你今晚乖乖坐著，沒有亂動。……我想讓你陪我坐一整晚，總得找個理由。'],
    ['player', '妳不用找理由，我也會坐著。'],
    ['baizhi', '……別動，線鬆了。'],
    ['narr', '夜深了，你的十根手指全包著葉子，連茶杯都端不起來。白芷把杯子拿過來，送到你嘴邊。'],
    ['baizhi', '張嘴。……明天早上拆的時候，等我一起看。'],
  ],
  moyu: [
    ['narr', '天黑以後，墨羽什麼也沒說，把一盞燈籠塞進你手裡，帶你上了後山。'],
    ['narr', '走到一片林間空地，他把燈籠吹熄了。四下一暗，草叢裡亮起了滿地的螢火。'],
    ['moyu', '這裡只有我知道。'],
    ['narr', '你們並肩坐著，墨羽一句話都沒說。露水打濕了鞋面，林子深處傳來一聲又一聲鹿鳴。'],
    ['moyu', '入秋以後，公鹿會叫，叫給母鹿聽。'],
    ['player', '叫的是什麼？'],
    ['moyu', '「我在這裡。」'],
    ['moyu', '……我不會叫。'],
    ['narr', '他伸手過來，把你的手握住了。他的掌心全是弓弦磨出來的繭，摸起來粗粗的，可是握得很緊。'],
    ['player', '{你}這樣，比叫的還清楚。'],
    ['narr', '他沒有說話，手指收得更緊了一點。林子深處那頭鹿又叫了一聲，這一次，遠遠有別的聲音回了牠。'],
    ['moyu', '牠等到了。'],
    ['player', '嗯，我也在這裡。'],
    ['narr', '露水越來越重。墨羽站起來，用一隻手把燈籠重新點亮，另一隻手沒有放開。'],
    ['moyu', '回家。'],
  ],
  hongxiao: [
    ['narr', '鎮上的七夕戲台搭好了，班子來請紅綃跳一折壓軸。她推了。'],
    ['hongxiao', '以前在戲班，七夕是一年裡最忙的一個晚上。台下坐的都是一對一對的，我在台上跳給他們看。'],
    ['hongxiao', '今年我不跳給別人看了。走，去河邊。'],
    ['narr', '河邊沒有人，只有月亮，和一盞一盞漂過去的水燈。紅綃拉起你的一隻手放在她的腰上，自己抓住你的肩膀。'],
    ['hongxiao', '跟著我的拍子。一、二、三——你踩到我了。'],
    ['hongxiao', '又踩到了。你是故意的吧？'],
    ['player', '我真的不會跳舞。'],
    ['hongxiao', '看得出來。會跳舞的人，眼睛都盯著我的腳看。……你從頭到尾都在看我的臉。'],
    ['narr', '她說完，自己先笑了。河風把她的紅披帛吹起來，一頭繞到了你的背後。'],
    ['narr', '那一晚，你踩到她的舞鞋十一次，她一次都沒有喊停。'],
    ['player', '十一次？妳都數了？'],
    ['hongxiao', '當然要數。這筆帳記著，明年七夕，換你帶我跳。'],
  ],
  qiushui: [
    ['narr', '秋水把船撐到溪中央，收起了槳。水面平了，天上的星星都映在船邊的水裡。'],
    ['qiushui', '……水裡也看得到銀河。'],
    ['narr', '船上有一根釣竿。你順手甩了一竿。'],
    ['narr', '等了好一會兒，浮標往下一沉。你用力一拉，拉上來一隻破草鞋。'],
    ['qiushui', '夜裡的溪水最會騙人。看起來像大魚，釣上來多半是沉底的破爛。'],
    ['player', '破爛就算了，還是隻草鞋。'],
    ['qiushui', '這隻草鞋倒是比魚還沉。'],
    ['narr', '她拉低斗笠轉過頭去，一隻手摀著嘴，肩膀抖了兩下。'],
    ['player', '妳在笑。'],
    ['qiushui', '……沒有。風大。'],
    ['narr', '笑夠了，她把草鞋取下來，丟回水裡。'],
    ['qiushui', '牛郎要過天上那條河，得等喜鵲來搭橋，一年一次。'],
    ['qiushui', '地上這條河我熟。你想過來，我天天都可以撐船去接你。'],
    ['player', '那今晚先不要靠岸？'],
    ['qiushui', '……嗯。再繞一圈。'],
  ],
  haire: [
    ['narr', '海若提著燈，帶你爬上客棧的屋頂。她先點了一盤艾草，才坐下來。'],
    ['haire', '以前有一年的七夕，你在這屋頂上坐了半個時辰。我在歸墟的水鏡裡看著，你被蚊子叮了十七個包。我數過。'],
    ['player', '這種事妳也記得？'],
    ['haire', '什麼都記得。這是我的毛病。'],
    ['player', '所以妳才先點艾草。'],
    ['haire', '嗯。那時候只能幫你數，現在可以幫你趕了。'],
    ['narr', '艾草的煙散開以後，還是有一隻蚊子繞著燈飛。海若看牠轉了三圈，伸手把燈芯捻熄了。屋頂一下子暗下來，銀河亮得嚇人。'],
    ['haire', '蚊子是跟著燈來的。關掉就好了。'],
    ['narr', '你們坐在黑漆漆的屋頂上。才安靜了一下，旁邊忽然啪的一聲。'],
    ['haire', '……第一個。今晚也要數嗎？'],
    ['player', '數啊。妳數得比較準。'],
    ['narr', '她托著你的手臂，拿指尖在那個小紅點上輕輕揉了兩下。她的手涼涼的，很舒服。'],
    ['haire', '那一年數到第十七個的時候，我很想替你揉一揉。水鏡照得到你，手伸不過去。'],
    ['player', '現在伸得過來了。'],
    ['haire', '……嗯。現在只有一個，太少了。'],
    ['narr', '艾草燒完了，海若一個也沒有再數到。她的手還搭在你的手臂上，沒有收回去。'],
    ['haire', '……可能還會有蚊子。先放著。'],
  ],
  mohui: [
    ['narr', '莫回捧著一只小木盒來找你。盒蓋上鑽了幾個小孔，裡面沙沙作響。'],
    ['narr', '{她|他}經過櫃檯後面那面鏡子，看到鏡子裡的自己，腳步停了一下才走過來。'],
    ['mohui', '我還是不習慣。鏡子裡現在會多照出一個我。'],
    ['mohui', '鎮上的姑娘說，七夕要抓一隻蜘蛛關進盒子裡，明天早上打開來看，網結得越密，人的手就越巧。'],
    ['player', '{妳|你}也想求手巧？'],
    ['mohui', '不。我想要一件「明天才知道」的事。從前的事，我已經照得夠多了。明天，照不出來。'],
    ['narr', '{她|他}把盒子擺在窗台上，坐下來，兩隻眼睛盯著它看。'],
    ['player', '{妳|你}盯著看，牠也不會結得比較快。'],
    ['mohui', '我知道。可是我從來沒有等過早上，想等一次看看。'],
    ['player', '要是牠什麼都沒結呢？'],
    ['mohui', '那就明年再抓一隻。……「明年」。你聽，這兩個字我說得出口了。'],
    ['narr', '夜深了，你打了一個呵欠。莫回把油燈撥暗了一點。'],
    ['mohui', '你先睡。我看著，結好了叫你。'],
    ['player', '不是說好，明天才知道的嗎？'],
    ['mohui', '……對。那我也不看了。'],
    ['narr', '{她|他}拿手帕把盒子蓋起來。過了一會兒，又偷偷掀開一個角。'],
  ],
  zhongwan: [
    ['narr', '鍾晚在門口等你，手裡提著一盞兔子燈。那是她拿三塊桂花糕，跟鎮上的孩子換來的。她說那個孩子很會殺價。'],
    ['zhongwan', '孩子們說，今晚牛郎跟織女要過橋見面。他們一年只見一次嗎？'],
    ['player', '對啊。見完了就要分開，等明年再見。'],
    ['zhongwan', '那他們每年都要說一次「再見」。'],
    ['narr', '她站在門口，把這件事想了很久，兔子燈裡的蠟燭都短了一截。'],
    ['zhongwan', '我在天闕巡了那麼多夜，沒有跟誰說過「再見」，也沒有人跟我說過。'],
    ['zhongwan', '牛郎和織女說了再見，明年就真的會再見到。……我覺得這樣比較好。'],
    ['narr', '兔子燈裡的蠟燭晃了兩下，燒完了。鍾晚低頭看了看，把燈舉到你面前。'],
    ['zhongwan', '少掌櫃，它不亮了。這個是壞了嗎？'],
    ['player', '沒有壞，換一根蠟燭就好了。櫃檯底下還有。'],
    ['narr', '她跟著你走到櫃檯，看你把新的蠟燭點起來，才放心地把兔子燈又提回手上。'],
    ['narr', '你們又走回門口。燈桿細細的，她怕燈又熄掉，提得小心翼翼。你伸手幫她扶著，兩個人一起提。'],
    ['zhongwan', '它又亮了。……少掌櫃，等一下要睡覺的時候，我也要說「再見」嗎？'],
    ['player', '不用啊，我們住在同一間客棧。'],
    ['zhongwan', '那要說什麼？'],
    ['player', '說「明天見」。'],
    ['zhongwan', '明天見。……明天比明年近很多。我喜歡這個。'],
    ['narr', '她提著燈上樓，走到一半停下來，回過頭找你。'],
    ['zhongwan', '少掌櫃，明天見。'],
  ],
  guqu: [
    ['narr', '傍晚，顧曲帶你到鎮口的三孔橋上，抱著琵琶在橋欄邊坐下。'],
    ['guqu', '鎮上的孩子教了我一首七夕的童謠，我練了三天。'],
    ['narr', '他撥了第一個音。調子一個音都沒有錯，只是他彈得太慢、太好聽了。好好一首拍手唱的童謠，被他彈得像在送別。'],
    ['narr', '橋下跑過幾個孩子，停下來聽了一段，扯開嗓子喊：「彈錯了！要快一點、吵一點！」'],
    ['guqu', '……三百年來，第一次有人說我彈錯。'],
    ['narr', '他回頭看了孩子們一眼，把調子改得又快又亂。孩子們一下子圍過來拍手，你也跟著拍。'],
    ['guqu', '太快了，太快了！我的手指要打結了！'],
    ['narr', '他一連彈錯了三個音。沒有人發現，孩子們唱得比他的琵琶還大聲。'],
    ['player', '你剛才彈錯了。'],
    ['guqu', '嗯，錯了三個。……原來彈錯也沒關係。'],
    ['narr', '孩子們拍著手跑遠了，顧曲笑得琵琶都抱不穩。'],
    ['guqu', '以前在天上，彈到黃昏快要過去的地方，我就得停手，那首曲子我從來不能彈完。'],
    ['guqu', '現在天黑了，也不用停下來，今晚彈到多晚都可以。……少掌櫃，你想聽到多晚？'],
    ['player', '先把那首沒彈完的彈完吧。'],
    ['guqu', '……好。這一次，彈到最後一個音。'],
  ],
  yaoguang: [
    ['narr', '瑤光在客棧屋頂擺了一張小桌，上面堆滿了甜品，有桂花糕、巧果、糖葫蘆，還有一碗冰鎮蓮子湯。'],
    ['yaoguang', '這是我答應過姊姊們的。每年七夕我做一桌甜品，她們從天上就看得見。'],
    ['narr', '北斗那邊，有幾顆星眨得特別厲害。'],
    ['yaoguang', '她們在偷看。天璇姊姊一定又在嫌糖葫蘆太少。'],
    ['narr', '瑤光想了想，把自己手上那串也擺上桌。擺好以後，她又拿回來咬了一顆。'],
    ['yaoguang', '少一顆她看不出來的。'],
    ['yaoguang', '你看河兩邊那兩顆，那是牛郎和織女。我住在上面的時候，他們中間那條河好寬好寬，站在這一邊，看不到另外一邊。'],
    ['narr', '她伸出一根手指，閉起一隻眼睛，往銀河上比了比。'],
    ['yaoguang', '{P}你看，從這裡看，只有一根手指那麼寬喔。'],
    ['player', '這麼近，一步就跨過去了。'],
    ['yaoguang', '對耶！他們一定不知道！明年我做兩塊桂花糕，把這個寫在上面。'],
    ['narr', '她比了左手，又換右手比了一次。比完她拿起糖葫蘆，分了一半給你。'],
    ['narr', '北斗那邊，那幾顆星又眨了兩下。'],
    ['yaoguang', '不給！這一半是{P}的！'],
  ],
  yan: [
    ['narr', '你在後院找到了劍無歸。石桌上放著一壺茶，旁邊竟然還擺著一盤巧果。'],
    ['player', '你也過七夕啊？'],
    ['yan', '是隔壁的姑娘送的。她說，要給「老人家」嚐一嚐。'],
    ['yan', '……我忍住了，沒拔劍。'],
    ['narr', '他把巧果推到你面前，倒了兩杯茶。'],
    ['yan', '劍冢裡沒有七夕。那三百年，我連當天是幾月幾日都懶得記。'],
    ['yan', '江湖上的人都說，牛郎織女一年只能見一次，很苦。我以前覺得，一年能見上一次就夠多了。'],
    ['yan', '現在我嫌少了。……坐近一點，茶要趁熱喝。'],
    ['narr', '你往他那邊挪了挪，拿起一塊巧果咬下去，喀的一聲，差點把牙崩掉。'],
    ['player', '好硬！這真的是要給老人家吃的嗎？'],
    ['yan', '……所以才叫你配茶。'],
  ],
  xueshou: [
    ['narr', '血手廚魔端來一盤巧果。每一塊都是紅的，紅得發亮。'],
    ['xueshou', '這是用紅麴染的。本座的手染了三十年，巧果也該染一染。'],
    ['narr', '隔壁的孩子探頭看了一眼，尖叫一聲跑了。'],
    ['xueshou', '本座一個字都還沒說。'],
    ['xueshou', '嚇人的是本座的名號，巧果是無辜的。吃。'],
    ['narr', '他拿起一塊塞進你嘴裡。外皮酥脆，裡面帶一點酒香。'],
    ['player', '唔……等、等一下，我還沒吞下去。'],
    ['xueshou', '慢慢嚼。本座又不會跟你搶。'],
    ['xueshou', '在總壇，七夕是宗主請客的日子。本座每年都在灶房裡站到天亮，灶邊沒有一個人記得那天是七夕，本座自己也忘了。'],
    ['xueshou', '今年本座記得。本座要你也記得。這是字面上的意思。'],
    ['narr', '隔壁的孩子又探頭進來，這次還多帶了一個。兩個人站在門邊，眼睛都盯著那盤巧果。'],
    ['xueshou', '……過來。一人一塊，不准叫。'],
    ['narr', '兩個孩子抓了就跑，跑到門口又回頭喊了一聲「好吃」。'],
    ['xueshou', '哼。本座早就說了，巧果是無辜的。'],
  ],
  shiguang: [
    ['narr', '拾光坐在門口的台階上，身邊擺著兩碗巧果，一碗留給你。'],
    ['shiguang', '再過一會兒，隔壁的小黃狗會叼走王大娘一塊巧果，王大娘會拿著擀麵杖，一路追到橋頭。每一年都是這樣。'],
    ['narr', '話才說完，一隻小黃狗叼著巧果從門口竄了過去，王大娘在後面追。'],
    ['player', '連這個{妳|你}都記得啊？'],
    ['shiguang', '在沙漏底下看得很清楚。不過巧果是什麼味道，用看的看不出來。'],
    ['narr', '拾光拿起一塊巧果咬了一口，嚼得很仔細，嚥下去了才開口。'],
    ['shiguang', '……裡面有芝麻。很好吃。'],
    ['narr', '橋頭那邊傳來一陣叫好。王大娘一手拿著擀麵杖，一手舉著搶回來的巧果，腰桿挺得筆直。'],
    ['shiguang', '……追到了。一千多年來，她從來沒有追到過。'],
    ['narr', '拾光翻開冊子。這一天的事{她|他}早就先寫好了，寫的是「沒追到」。{她|他}把那一行劃掉，在旁邊重新寫了四個字，「搶回來了」。'],
    ['shiguang', '明年的七夕我不先寫了。我想跟你坐在這裡，看她追不追得到。'],
  ],
  // 鐵山、陸小七：2026-12-28 加的（走位在 ui-07 的 v198qixistage 最後面）
  shan: [
    ['narr', '七夕的溪邊，到處都是放水燈的人。鐵山捧著一盞燈站在草坡上，離水還有五、六步遠，怎麼也不肯再往前走。'],
    ['shan', '俺站在這裡看你放就好。俺替你擋著人，省得他們擠到你。'],
    ['player', '可是旁邊的大娘說，要兩個人一起放才靈。'],
    ['shan', '……真的？那、那俺下去。你可要拉緊俺的腰帶啊。'],
    ['narr', '鐵山一階一階挪到水邊，每下一階都要停一下。'],
    ['narr', '他蹲下來的時候兩條腿一直抖，連燈裡的火苗都跟著晃。你兩隻手拉著他的腰帶，整個人往後仰。'],
    ['shan', '拉緊了沒有？你真的拉緊了沒有？'],
    ['player', '拉緊了！你先把眼睛睜開！'],
    ['shan', '不行不行，看到水俺會腿軟！'],
    ['narr', '他閉著眼睛，兩隻手捧著那盞燈往前伸，一寸一寸往下放。'],
    ['player', '再低一點，再低一點……好，放！'],
    ['shan', '放了！漂走了沒有？俺閉著眼睛，看不到！'],
    ['narr', '水燈漂出去不到一尺，打了個轉又漂回來，輕輕碰了碰鐵山的靴子。'],
    ['player', '它又回來了。大概跟你一樣，不想離家太遠。'],
    ['shan', '……哈！那不行，俺好不容易才下來一趟。你看著，俺送它一程。'],
    ['narr', '他鼓起腮幫子用力一吹，那盞燈一口氣衝到了溪中間，旁邊五、六盞別人的燈也被他吹得東倒西歪。'],
    ['shan', '哎呀，對不住！對不住！'],
    ['narr', '你們在大家的笑聲裡爬回草坡上。鐵山站穩了才發現，你的手還拉著他的腰帶。'],
    ['shan', '別放。從這裡回客棧還有一段路，你就這樣拉著吧。'],
  ],
  xiaoqi: [
    ['narr', '七夕晚上，小七神神祕祕地拉著你，鑽進了三孔橋底下的橋洞。'],
    ['xiaoqi', '到了！這裡就是我以前的房間！'],
    ['player', '……這是橋洞。'],
    ['xiaoqi', '對啊，下雨的時候可好了。外面嘩啦嘩啦，裡面一滴都沒有。我就坐在那塊石頭旁邊數銅板，數完一遍，再數一遍。'],
    ['xiaoqi', '我最討厭七夕了。橋上全是人，咚咚咚咚，一對一對走過去。誰跟誰說了什麼，我在底下聽得清清楚楚。'],
    ['player', '你一個人在這裡聽了一整晚？'],
    ['xiaoqi', '哪有一整晚。……好啦，有。'],
    ['narr', '頭頂上又響起一陣腳步聲。有個姑娘停在橋上，說今晚的月亮真好看。'],
    ['xiaoqi', '（小聲）你看，就是這樣。以前我都會在心裡回她，對啊，真好看。反正也沒有人聽得到。'],
    ['player', '今晚的月亮真好看。'],
    ['narr', '小七轉過頭來看你，嘴巴張了又合，臉慢慢紅了起來。'],
    ['xiaoqi', '……對啊，真好看。'],
    ['narr', '他抓了抓脖子，眼睛不知道要往哪裡擺，最後停在牆上那一排刻痕上。'],
    ['xiaoqi', '那個喔……那是有一年七夕刻的。銅板數完一遍就刻一劃，刻到橋上都沒有人了才停。'],
    ['player', '那今晚還刻嗎？'],
    ['xiaoqi', '今晚不刻了。今晚有人回我的話。'],
    ['narr', '他把口袋裡的銅板全倒在那塊石頭上，分成兩堆，把多的那一堆推到你面前。'],
    ['xiaoqi', '來，一起數！兩個人數比較快。數完了我們也去橋上走一走，讓底下的青蛙聽聽看！'],
  ],
};

// ---------- 三、夥伴之間自己湊成一對 ----------
// by／hint 的日期：月 1～12、日 1～10（一個月十天）
const COUPLES = [
  { a: 'moyu', b: 'qiushui', by: { m: 9, d: 4 },
    hint: { m: 7, d: 4, lines: [
      ['narr', '打烊後，墨羽和秋水一前一後走進後院，兩個人同時抬頭看天。'],
      ['moyu', '明天會下雨。風的味道變了。'],
      ['qiushui', '不會下的。溪水還是清的。'],
      ['moyu', '風不會騙人。'],
      ['qiushui', '水也不會。'],
      ['narr', '兩個人誰也不看誰，就這樣站著。你本來以為他們吵完了。'],
      ['moyu', '……那要賭什麼？'],
      ['qiushui', '輸的人替對方補一個月的網。'],
      ['moyu', '我沒有網。'],
      ['qiushui', '那{你}輸了就替我補網。我輸了就替{你}削一個月的箭。'],
      ['narr', '隔天午後下了一陣雨，一刻鐘就停了。兩個人都說是自己贏了。從那天起，後院天天有人在吵天氣。'],
    ] },
    lines: [
      ['narr', '九月初四，天一黑就下起了{季:大雨|大雨|大雨|很大的冷雨}。墨羽和秋水同時推開後門，又同時抬頭看天。'],
      ['moyu', '風不對勁。這場雨一整夜都不會停。'],
      ['qiushui', '溪水濁了，裡面夾著斷掉的樹枝。上游的山裡一定發大水了。'],
      ['narr', '兩個人對看了一眼。平常他們一說到天氣就吵架，今晚還是第一次意見相同。'],
      ['qiushui', '下游那幾戶人家的房子蓋得低。我撐船去叫他們。'],
      ['moyu', '我跟妳去。夜裡水這麼大，妳一個人要撐船，顧不到岸上的人。'],
      ['narr', '你還來不及開口，兩個人已經衝進了雨裡。你在後門守著一盞燈，等到天快亮。'],
      ['narr', '秋水的船終於靠了岸。船上擠著三個老人、兩個孩子，還有一頭濕透的羊。墨羽抱著那頭羊，臉色比羊還難看。'],
      ['moyu', '……牠一路都在踢我。'],
      ['qiushui', '下游七戶人家，一個人都沒少。……他怕水，一路上都抓著船舷不放，可是他還是跟來了。'],
      ['moyu', '……我怕的是妳一個人去。'],
      ['narr', '秋水沒有回話。她把手裡的船槳遞給墨羽，沒有要收回去的意思。'],
      ['qiushui', '我爹說過，船槳只能交給自己人。……{你}撐得很爛，以後我教{你}。'],
      ['narr', '隔天鎮上就傳開了，說打魚的秋水和山腳的墨羽成了一對。'],
    ],
    tag: '墨羽與秋水',
    why: '兩人都話少，一個看風、一個看水；父兄都死在救人的路上，懂對方怕什麼。秋水六月初六必定加入。' },

  { a: 'aishan', b: 'hongxiao', by: { m: 10, d: 3 },
    hint: { m: 8, d: 6, lines: [
      ['narr', '夜裡，艾山在後院烤羊肉，邊烤邊唱。屋裡的窗子砰地打開，紅綃探出頭來。'],
      ['hongxiao', '唱什麼唱！三更半夜，鬼都被{你}唱醒了！'],
      ['aishan', '鬼醒了正好！羊肉烤多了，我分他幾串！'],
      ['narr', '窗子又砰地關上。沒多久，紅綃披著衣裳出來了，往火堆邊一坐，伸手就拿了一串。'],
      ['hongxiao', '你們跟著駝隊來的人，早晚都要走的吧。'],
      ['aishan', '我不走。我已經在這裡落腳了！'],
      ['hongxiao', '哦。'],
      ['narr', '她咬了一口羊肉，辣得眼眶通紅，直吸氣，手上那一串卻沒有放下。艾山又唱了起來。唱到第二段，紅綃的腳尖在地上打起了拍子。'],
      ['hongxiao', '太快了。{你}唱慢一點，我的腳跟不上。'],
    ] },
    lines: [
      ['narr', '十月初三，鎮上來了一個新戲班。班主看紅綃跳了一支舞，當晚就提著禮盒上門，要請她去當頭牌。'],
      ['hongxiao', '頭牌？工錢多少？'],
      ['narr', '班主比了一個數字。紅綃的眉毛挑了一下，說要想一個晚上。'],
      ['narr', '打烊以後，她一個人坐在大堂裡，桌上的蠟燭燒短了一截。灶房的燈還亮著，艾山端著一盤羊肉走了出來。'],
      ['aishan', '給妳留的。這一盤的辣，我減了三成。'],
      ['hongxiao', '……{你}每天都留？'],
      ['aishan', '妳每天都跳到最晚。跳完了總得有人等妳吃飯。'],
      ['narr', '紅綃盯著那盤羊肉，熱氣都散光了，她還是沒有動筷子。'],
      ['hongxiao', '我娘教過我一支舞，叫我先收著。她說哪天遇上一個人，我肯跳一輩子給他看，才准跳這一支。'],
      ['hongxiao', '唱吧，唱{你}那首歌。慢的那一首。'],
      ['narr', '艾山唱了起來。紅綃就在灶房門口跳，那裡地方窄，她的袖子兩次掃到鍋蓋，哐噹哐噹地響，她也沒有停。'],
      ['narr', '隔天一早，紅綃去回了班主的話。回來的時候，她順手搶走了艾山手上的辣椒罐。'],
      ['hongxiao', '我不去了。這裡有人替我留飯。少掌櫃，以後他的羊肉要放多少辣，都歸我管。'],
      ['aishan', '哈哈！聽見了吧？從今天起，我們家的辣要減三成了！'],
    ],
    tag: '艾山與紅綃',
    why: '他唱、她跳；駝隊走了他留下，戲班散了她留下。她只在「有人等她吃飯」的地方跳舞，他天天留飯。' },
];

if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(SHIGUANG_LOVE, QIXI, COUPLES);

;
// ===== [v32qdish.js] 夥伴支線「請吃一道菜」的菜單 =====
// ============================================================
//  v32：夥伴支線裡「帶食材」的步驟改成「請吃一道特別的菜」
//  key＝「夥伴 id.步驟序號」（MATE_QUESTS[id].steps 的索引，從 0 起算）；ing 與原本的 need.item 完全一樣
// ============================================================
const QUEST_DISHES = {
  // ---- v25quests.js ----
  'lian.1':      { name: '千絲豆腐',   ing: { tofu: 4 },                serve: '一碗清湯。豆腐絲切得跟頭髮一樣細，放進湯裡就散開來，像一朵白菊花。' },
  'lian.3':      { name: '林家千絲羹', ing: { tofu: 2 },                serve: '這碗豆腐羹，是用那把有缺口的舊刀切的。豆腐絲每一根都一樣細，在湯裡散得整整齊齊。' },
  'mo.1':        { name: '開倉粥',     ing: { rice: 6 },                serve: '一大鍋白粥抬到門口，一人一碗，最後一碗留給白墨。' },
  'shan.2':      { name: '平安酒',     ing: { wine: 2 },                serve: '兩碗溫好的米酒擺上石桌，一碗給鐵山，一碗給那少年。' },
  'jiu.1':       { name: '月桂溫酒',   ing: { wine: 3, osmanthus: 1 },  serve: '月桂花泡過的米酒，溫好以後端上屋頂。' },
  'xuan.2':      { name: '清茶泡飯',   ing: { tea: 2, rice: 2 },        serve: '兩碗清茶泡飯，一碗擺在墳前，一碗玄塵自己吃。' },
  'jinling.1':   { name: '焦底糖粥',   ing: { rice: 4, sugar: 3 },      serve: '一鍋白糖粥，鍋底焦了一層。金鈴第一勺就先去刮鍋底。' },
  'shenyan.1':   { name: '辣子擀麵',   ing: { flour: 4, chili: 2 },     serve: '三碗手擀麵，第三碗多加了兩勺辣油。' },
  'aishan.2':    { name: '沙海羊腿',   ing: { lamb: 3, cumin: 2 },      serve: '整隻烤羊腿抹滿孜然，請鎮上年過六十的老人來吃。' },
  'baizhi.1':    { name: '參棗湯',     ing: { dates: 3, ginseng: 1 },   serve: '燉好的參棗湯，一碗給孩子，一碗塞進白芷手裡。' },
  'baizhi.3':    { name: '靈芝夜茶',   ing: { lingzhi: 1 },             serve: '一壺靈芝茶，放在白芷寫書的硯台旁邊。' },
  'moyu.2':      { name: '守夜溫酒',   ing: { wine: 2 },                serve: '兩壺溫酒，陪墨羽在舊屋後守一整夜。' },
  'aniu.3':      { name: '兩文陽春麵', ing: { flour: 3, veg: 2 },       serve: '照阿牛頭一回來的時候點的，煮一碗兩文錢的陽春麵。' },
  // ---- v25questsb.js ----
  'sunpo.1':     { name: '聽雨軒焙茶', ing: { tea: 4 },                 serve: '照聽雨軒「三揀三焙」的法子焙的茶，第一杯端給婆婆。' },
  'qiushui.1':   { name: '船頭烤魚',   ing: { fish: 3 },                serve: '三尾魚在船頭烤得很香，一路分給了沿岸的人家。' },
  'laohuai.1':   { name: '溫蜜水',     ing: { honey: 2 },               serve: '一碗溫蜜水。槐伯喝了半碗，剩下的抹在樹上。' },
  'xiefu.1':     { name: '無譜蛋餅',   ing: { egg: 3, flour: 3 },       serve: '一塊有點焦的歪蛋餅，哪本食譜上都找不到。' },
  'lubu.1':      { name: '行軍肉餅',   ing: { pork: 3, flour: 3 },      serve: '又厚又硬的行軍肉餅，第一塊呂布掰了一半給赤兔。' },
  'haire.1':     { name: '岸上魚湯',   ing: { fish: 2, tofu: 2 },       serve: '鮮魚燉豆腐，湯熬得白白的。海若守著鍋子，一步都不肯離開。' },
  'tiangu.1':    { name: '蜜熬紅豆',   ing: { honey: 3 },               serve: '野蜂蜜分三次下，紅豆熬到自己起沙。' },
  'hailao.1':    { name: '七碗湯',     ing: { fish: 3, chili: 2 },      serve: '一大鍋辣魚湯，紅得嚇人。海老大先盛了七碗，擺在空位上。' },
  'zhongwan.1':  { name: '三日酒釀',   ing: { rice: 5 },                serve: '一碗甜酒釀，米粒軟爛，帶一點酒香。' },
  // ---- v26quests.js（MQ26_STEPS 接在後面的步驟） ----
  'qing.4':      { name: '山門年酒',   ing: { wine: 3 },                serve: '三罈年酒都用紅繩綁好了。師父嘴上說不喝，每年除夕還是會偷喝一杯。' },
  'jiu.4':       { name: '雪蓮月酒',   ing: { lotus: 3, wine: 3 },      serve: '三壺雪蓮酒擺上桌，對著狐仙古林的方向多放一只杯子。' },
  'xuan.4':      { name: '靈芝齋湯',   ing: { lingzhi: 2 },             serve: '靈芝熬的齋湯，先在荒山上供一碗，剩下的帶回來喝。' },
  'jinling.4':   { name: '金鈴糖人',   ing: { sugar: 6, honey: 3 },     serve: '用舊模子印出來的小糖人，擺滿了一整張案板。金鈴吃了兩塊就膩了。' },
  'shenyan.4':   { name: '團圓酒',     ing: { wine: 2 },                serve: '靠窗的桌子擺好了三副碗筷、兩壺酒，兩個空位的酒杯先斟滿了。' },
  'aishan.4':    { name: '送行烤羊',   ing: { lamb: 4, cumin: 4 },      serve: '炭火上的烤羊抹滿孜然，駝隊的兄弟一人一大塊。' },
  'baizhi.4':    { name: '參芝湯',     ing: { ginseng: 2, lingzhi: 2 }, serve: '照著師父那半張方子，試到第七回才熬成。第一碗敬師父，第二碗白芷自己喝。' },
  'sunpo.3':     { name: '雲來茶餅',   ing: { tea: 10 },                serve: '新茶壓成餅之前，先泡一壺給婆婆嚐嚐。' },
  'lubu.3':      { name: '無雙牛肉',   ing: { beef: 6, wine: 6 },       serve: '一桌牛肉配六罈酒擺在馬廄前，呂布吃給赤兔看。' },
  'haire.3':     { name: '歸人魚湯',   ing: { fish: 6, shrimp: 4 },     serve: '一大鍋魚蝦湯，一碗一碗擺在後院，對著東邊。' },
  'tiangu.3':    { name: '不賣紅豆沙', ing: { redbean: 8, sugar: 6 },   serve: '從黃昏熬到半夜的紅豆沙。這一鍋不賣。' },
  'zhongwan.3':  { name: '除夕桂花茶', ing: { tea: 8, osmanthus: 4 },   serve: '一壺桂花茶。鍾晚捧著杯子，一小口一小口喝到見底。' },
  // ---- v29rivals.js ----
  'huiming.1':   { name: '素東坡肉',   ing: { tofu: 4, mushroom: 4 },   serve: '豆腐壓了一夜、炸了三遍，再用香菇汁煨成的素東坡肉。' },
  'huiming.3':   { name: '全鎮紅豆粥', ing: { rice: 8, redbean: 4 },  serve: '天還沒亮，一大鍋紅豆粥就抬到了客棧門口。' },
  'xueshou.1':   { name: '雪白雞粥',   ing: { rice: 4, chicken: 3 },    serve: '一鍋雞粥，雪白的，一點紅都沒有。' },
};
