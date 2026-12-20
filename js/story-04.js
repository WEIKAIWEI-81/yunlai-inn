// 劇情第 4 包：原本的 5 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v30final、v32chat、v32chatb、v32love、v32qdish

;
// ===== [v30final.js] 最終主線「沙漏之外」與拾光 =====
// ============================================================
//  v30j：最終主線「沙漏之外」＋最終祕境「碎裂迴廊」——打破輪迴沙漏
//  ・萬象之卷收齊的隔天早上：慶祝視窗 → 有人求救 → 營業時出現別的時空的殘影與記憶閃現（v85 起改成年底求救；v107 起開啟條件是客棧六級＋客似雲來，見 v85keep.js）
//    → 兩天後一位從沒出現過的客人來住店 → 向他打聽 → 山裡的裂痕「碎裂迴廊」開放
//  ・迴廊五層；前三層往下各有一道砂牆，要三位「砂衛」身上的時砂才過得去：
//      昨日之砂（熔岩深淵）→ 此刻之砂（倒影城）→ 來日之砂（青丘祭壇）
//    砂衛要先在迴廊該層找到線索才會現身；迴廊小怪是以前打倒過的每一隻祕境頭目的殘影
//  ・最深處是輪迴沙漏和它的守護靈「司歲」。打倒司歲之後：
//      有「雲中仙勺」→ 司歲下班 → 玩家選擇要不要敲碎沙漏
//        敲碎 → 真結局：這個一直重來的世界結束，多周目存檔全部刪除（結局畫廊、成就、真結局紀錄留著）
//        不敲碎 → 結局「沙漏之內」：輪迴繼續、東西照常繼承；拾光自由了，下一輪起每一輪第一天加入；最終主線結束
//      沒有仙勺 → 沙漏自己翻過來 → 壞結局，輪迴繼續（時砂、線索、仙勺都帶到下一輪）
//  ・v30k：雲中食仙只在最終主線裡上門比試（迴廊第四層見到拾光之後）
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

const FINAL_AREA = { name: '碎裂迴廊', icon: 'cloudtea', fin: true, gain: '魄、寶物；小怪全是以前打倒過的頭目殘影',
  desc: '後山的山腹裂開了一道縫。縫裡不是石頭，是一條長廊。每一輪被翻掉的日子，都碎在裡面。前三層往下各有一道砂牆。', floors: [
  { id: 'jl1', name: '第一層・重疊的早晨', lv: 108, cost: 40, nodes: 3, ambush: 0.2, gate: 'jieKey1', gateText: '一道砂牆擋住了去路，砂子是由下往上流的（需要「昨日之砂」）',
    desc: '長廊兩側是一扇又一扇的門，每一扇門後都是同一個早晨：一月初一，雲來客棧開張。你推開哪一扇，裡面的自己都正要掛上招牌。',
    loot: [{ k: 'money', p: 0.4, n: [300, 600] }, { k: 'item', id: 'cloudtea', p: 0.3, n: [1, 2] }, { k: 'item', id: 'huiguang', p: 0.25, n: [1, 1] }, { k: 'potion', id: 'pill', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }],
    enemies: [['regretwisp', 178]], special: { 2: 'jl_doors' } },
  { id: 'jl2', name: '第二層・不散的宴席', lv: 109, cost: 42, nodes: 3, ambush: 0.25, gate: 'jieKey2', gateText: '一道砂牆停在半空，一粒也不動，也推不開（需要「此刻之砂」）',
    desc: '長廊中段擺著一張沒有盡頭的長桌，每一輪來過客棧的客人都坐在這裡，菜一道一道上，沒有人離席，也沒有人吃完。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 1] }, { k: 'item', id: 'xiaegg', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'scrollart', p: 0.2 }, { k: 'potion', id: 'elixir', p: 0.06, n: [1, 1] }, { k: 'tool', p: 0.14 }],
    enemies: [['regretwisp', 180]], special: { 2: 'jl_table' } },
  { id: 'jl3', name: '第三層・無字的書庫', lv: 110, cost: 44, nodes: 3, ambush: 0.25, gate: 'jieKey3', gateText: '一道砂牆越堆越高，挖掉一把又落下兩把（需要「來日之砂」）',
    desc: '一間看不到屋頂的書庫，書從地上一直堆到黑暗裡。每一輪一本，記著那一年客棧裡的每一件事；書脊上沒有字。盡頭有一扇窗，窗外不是天。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 1] }, { k: 'curio', id: 'scrollart', p: 0.25 }, { k: 'money', p: 0.35, n: [400, 800] }, { k: 'potion', id: 'pill', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.14 }],
    enemies: [['regretwisp', 182]], special: { 2: 'jl_ledger' } },
  { id: 'jl4', name: '第四層・沒有人的客棧', lv: 110, cost: 46, nodes: 3, ambush: 0.2,
    desc: '一間和雲來客棧一模一樣的屋子，桌椅、櫃檯、灶台都在，只是一個人也沒有。灶是冷的，可是每一張桌子都擦得很乾淨。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 2] }, { k: 'item', id: 'cloudtea', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.08 }, { k: 'potion', id: 'elixir', p: 0.08, n: [1, 1] }, { k: 'tool', p: 0.15 }],
    enemies: [['regretwisp', 184]], special: { 2: 'jl_room' } },
  { id: 'jl5', name: '最深處・沙漏之心', lv: 110, cost: 48, nodes: 3, desc: '長廊的盡頭只剩一個門框。門後懸著一座比客棧還高的沙漏，上半的砂快要流盡了。沙漏前站著它的守護靈，正在一卷長長的歲簿上劃記。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.08, n: [1, 1] }, { k: 'tool', p: 0.15 }],
    enemies: [['regretwisp', 186]], special: { 1: 'boss_jl5' } },
] };

// 三位砂衛：守護靈從自己身上分出來堵路的三道砂
const FINAL_HIDDEN = [
  { id: 'shazuo', key: 'k1', area: 'quarry', floor: 'q5', clue: 'c1', ev: 'boss_fin1' },
  { id: 'shaci', key: 'k2', area: 'jing', floor: 'jy2', clue: 'c2', ev: 'boss_fin2' },
  { id: 'shalai', key: 'k3', area: 'fox', floor: 'f5', clue: 'c3', ev: 'boss_fin3' },
];
const FINAL_OLD_IDS = ['heiguo', 'luoque', 'dengmian', 'jiezhu', 'jinzhong', 'kongxi', 'weigui'];   // 舊版的頭目代號（舊存檔的圖鑑紀錄不算）
const finKey = (x, k, lines) => { if (G.final) { G.final.keys = G.final.keys || {}; G.final.keys[k] = true; (G.final.q = G.final.q || []).push(k); } Final.flags(); x.rep(150); const po = typeof Soul !== 'undefined' ? Soul.give(30) : 0; return [...lines, `（獲得「${FINAL_KEYS.find(e => e.k === k).name}」。名聲 +150${po ? `、魄 +${po}` : ''}）`]; };
const FINAL_ENEMIES = {
  shazuo: { name: '砂衛・昨日', spr: 'golem', L: 172, tags: ['stone', 'spirit'], boss: true, fin: true, mech: 'rewind', hp: 1.6, atk: 1.1,
    pal: { o: '#2a1c08', a: '#e0b860', b: '#a87a30', w: '#f8f0d8', h: '#fffaf0', r: '#c03020', e: '#40200a', y: '#f8dc80' },
    reward: (x) => finKey(x, 'k1', ['砂人散了一地。胸口那面日晷的指針停了下來，然後第一次往前走了一格。',
      '你彎腰捧起那把砂。指尖一碰到，眼前就換了一個地方：某一輪的深夜，你和阿蓮為了一鍋湯該不該放薑，吵到全客棧都醒了。最後兩個人坐在灶房門檻上，把那鍋湯喝完。',
      '那一輪的你們，隔年就忘了。照理說，不該有人記得。',
      '「我記得。」那個聲音說。這一次，它清楚得像是站在你旁邊。「那鍋湯最後還是放了薑。你輸了。」',
      '「聽得清楚了嗎？……太好了。我在迴廊的最裡面，再往下走，我慢慢告訴你。」']) },
  shaci: { name: '砂衛・此刻', spr: 'golem', L: 174, tags: ['stone', 'spirit'], boss: true, fin: true, mech: 'stasis', hp: 1.55, atk: 1.1,
    pal: { o: '#101820', a: '#8aa0b8', b: '#4a5a70', y: '#e8c860', w: '#d8f0ff', e: '#101820' },
    reward: (x) => finKey(x, 'k2', ['砂人手裡的鐘擺晃了一下。就那麼一下，停在半空的雨落了下來，落葉落了地，那隻鳥終於飛走了。',
      '「守護靈本來沒有這麼強。」聲音說。「它只是個翻沙漏的。可是每翻一次，那一年的時光就有一點留在它身上。」',
      '「一千多年份的時光，全在它身上。它現在比這個世界任何東西都強，強到可以把自己分成三份來堵路。」',
      '「不過，同樣的一千多年，沙漏底下也沉了別的東西。」「什麼東西？」',
      '「……我。」他停了一下。「下一層，我讓你看是誰做出這座沙漏的。先說好，別生他們的氣。」']) },
  shalai: { name: '砂衛・來日', spr: 'plant', L: 176, tags: ['stone', 'spirit'], boss: true, fin: true, mech: 'dune', hp: 1.6, atk: 1.12,
    pal: { o: '#2a1a0a', a: '#e8c878', b: '#b08840', e: '#3a2008', w: '#e8f4ff', y: '#fff0a8' },
    reward: (x) => finKey(x, 'k3', ['砂丘塌了下去，露出祭壇原本的樣子。砂丘頂上那半張臉最後說了一句：「……原來，是有『來日』的。」',
      '「你大概想問：為什麼是現在？一千多輪，我為什麼到今天才出聲？」',
      '「因為你把這裡的一切都看完了。沙漏是靠『還沒看完』活著的。那邊的人還有想看的東西，它就有砂可流。現在一頁都不缺，它的砂快流盡了，我才擠得出一點聲音。」',
      '「可是它不會自己停下來。砂流盡的那一刻，守護靈照樣會把它翻過來，一切從頭，我又會被壓回底下。」',
      '「所以，要快。……我在第四層等你。這一次，你看得見我。」']) },
  sisui: { name: '司歲', spr: 'ghost', L: 180, tags: ['spirit'], boss: true, fin: true, mech: 'flip', hp: 1.75, atk: 1.12,
    pal: { o: '#0c0a14', a: '#c8a868', b: '#8a6a38', w: '#f4ecd8', h: '#3a3048', e: '#201828', r: '#7a4a20', y: '#ffd860', c: '#bfe0f0' },
    reward: (x) => {
      x.rep(500);
      if (Final.key('k4')) {
        // 有仙勺：司歲認了「有人能叫停」，交差卸任；敲不敲碎沙漏，交給玩家決定（離開戰鬥後跳出抉擇）
        if (G.final) G.final.choose = 'pending';
        return ['司歲手裡那卷歲簿掉在地上。它沒有去撿，皺著眉想了一會。「本靈只是照規矩當差。一年為限，期滿翻轉。……從來沒有人告訴本靈，要翻到什麼時候為止。」',
          '「到有人能叫停的時候為止。」拾光說。你懷裡那把湯勺熱得發燙。',
          '司歲盯著那把湯勺看了很久。「……仙家之物。」它把歲簿摺好，收進袖子裡。「規矩是給『沒有人能叫停』的時候訂的。現在有人能叫停了，本靈的差事，到此為止。」',
          '它把那盞更漏燈放在地上，很認真地吹熄了。「當差' + finRounds() + '年，沒歇過一日。本靈這就交差卸任了。」司歲的身影像砂一樣散開，沒有落地。',
          '沙漏還懸在那裡，上半只剩薄薄一層砂。你握著湯勺，拾光站在你旁邊。',
          '（名聲 +500。守護靈「司歲」交差卸任了。）'];
      }
      if (G.final) G.final.bad = true;
      return ['司歲倒下了。可是沙漏紋風不動。你一劍砍上去，連一道白痕都沒有留下。',
        '「沒有用的。」拾光的聲音很小。「它是那邊的願望做的。這個世界的東西，傷不了它。」',
        '最後一粒砂落了下來。沒有人去碰它，沙漏自己翻了過來。',
        '司歲從地上坐起來，撿起那卷歲簿，在上面劃下一筆。「第' + finBig(1095 + finN()) + '次。……本靈方才，是不是打盹了？」',
        '「沒關係。」拾光說。他的身影已經開始變淡。「時砂和線索翻不掉，我也翻不掉。下一輪，帶著那把湯勺，再來找我。」',
        '（名聲 +500。沙漏翻轉，這一年要重來了。）'];
    } },
};
const FINAL_INFO = {
  shazuo: '守護靈從自己身上分出來的第一道砂，胸口嵌著一面倒著走的日晷。它認為「昨日已定，不得更改」，所以把打在自己身上的事原樣重演回去。',
  shaci: '守護靈分出來的第二道砂，雙手捧著一座不會動的鐘擺。它待的地方，雨停在半空、鳥停在枝頭。它認為只要沒有下一刻，就不會有任何東西結束。',
  shalai: '守護靈分出來的第三道砂，一座越堆越高的砂丘，頂上露出半張臉。它什麼都不急，因為它相信「來日方長」，只要那個來日永遠不要來。',
  sisui: '輪迴沙漏的守護靈。每年十二月初十子時把沙漏翻過來，一千多年從沒誤過時辰，也沒歇過一天。每翻一次，那一年的時光就有一點留在它身上。',
};
const FINAL_TALK = {
  shazuo: { enc: ['昨日已定，不得更改。'], start: ['你們方才那一步，本衛看過一千次了。', '退回去。'], hurt: ['這一下，昨天也挨過。'], low: ['日晷……怎麼往前走了……'], charge: ['昨日——重現。'], die: ['原來，今天和昨天不一樣。'] },
  shaci: { enc: ['此刻即是全部。'], start: ['不必有下一刻。', '停下。'], hurt: ['……動了？'], low: ['鐘擺在晃。不該晃的。'], charge: ['凝。'], die: ['下一刻……是這個樣子的。'] },
  shalai: { enc: ['來日方長。不急。'], start: ['永遠不必急。', '慢慢來，反正還有明年。'], hurt: ['砂掉了，再堆就是。'], low: ['堆不起來了……'], charge: ['積砂成山。'], die: ['……原來，是有「來日」的。'] },
  sisui: { enc: ['閒人勿近。本靈在當值。'], start: ['子時未到，請勿催促。', '妨礙當值，記你一筆。'], hurt: ['這不合規矩。'], low: ['……' + finRounds() + '年來，頭一回有人打到這裡。'], charge: ['期滿——翻轉。'], die: ['本靈……終於能交差歇息了嗎？'] },
};
// 迴廊裡的小怪：以前打倒過的每一隻祕境頭目（含隱藏頭目）碎在迴廊裡的殘影——不是頭目，沒有特性與獎勵
const FINAL_ECHO_TALK = { enc: ['……又是你？', '我不是已經被你打倒過了嗎。', '這是第幾輪的事了？'], start: ['……又回到這一刻了。', '同一招，不會輸兩次。'], hurt: ['這一劍，我記得。'], low: ['果然……又是這個結局……'], charge: ['這一招……上一次，沒能放完。'], die: ['這一輪，也到此為止。', '下次……沒有下次了吧。'] };
const FINAL_ECHO_LV = [178, 180, 182, 184, 186], FINAL_ECHO_SPLIT = [4, 4, 5, 5, 4];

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
      const dmg = Math.max(1, Math.min(Math.round(r.pool0 * 0.3), Math.round((b.pot || 0) * 0.5)));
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
    tip: '砂衛・來日身上的砂會越積越厚，每回合都會恢復生命，刀劍拳腳也會越來越難打傷它。蓄力後的重擊會讓一名隊員下一回合不能行動。',
    hit: (b, dmg, o) => {
      if (o.broken && b.sog) { b.sog = 0; Explore.log('這一擊把砂丘打散了，刀劍拳腳又打得進去了！', 'good'); return dmg; }
      if (o.mag || o.qi) return dmg;
      return dmg * (1 - 0.05 * Math.min(8, b.sog || 0));
    },
    end: (b, stunned) => {
      if (stunned) { Explore.log(`${b.name}被定住了，這一回合砂沒有堆上去。`, 'good'); return; }
      b.sog = Math.min(8, (b.sog || 0) + 1);
      const heal = Math.round(b.hpMax * 0.03); b.hp = Math.min(b.hpMax, b.hp + heal);
      if (b.round % 2 === 0) Explore.log(`砂又堆高了一層，${b.name}回復 ${heal} 點生命，刀劍拳腳的傷害 -${b.sog * 5}%。`, 'boss');
    },
    heavy: (b, r) => C3M.charm(b, r, '砂丘塌了一角，把%s埋到了胸口，下回合不能行動！'),
    st: (b) => `⏳ 積砂 ${b.sog || 0} 層`,
  },
  flip: {
    name: '期滿翻轉',
    tip: '司歲每隔幾回合會把沙漏翻轉一次，恢復生命並提高攻擊力，而且一次比一次強。生命剩一半時，它會重創全隊一次。蓄力後的重擊打完，還會再震傷全隊一次。',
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
if (typeof MON_DRAW !== 'undefined') Object.assign(MON_DRAW, {
  // 砂衛・昨日：砂做的人形，胸口一面倒著走的日晷，砂粒往上飄
  fin_past(P, f) {
    const s = f ? 0.8 : 0;
    P.e(12, 21.6, 7.6, 2.2, 'b').e(12, 20.8, 5.4, 1.5, 'a');
    P.t(5.6, 20.8, 12, 7.6, 18.4, 20.8, 'a').t(9, 20.8, 12, 12, 15, 20.8, 'b');
    P.l(8.2, 11.6, 3.4, 15 + s, 'a', 1.9).l(15.8, 11.6, 20.6, 15 - s, 'a', 1.9);
    P.e(12, 5.8, 3.4, 3.4, 'a').d(10, 5.2, 'e', 1.3, 1.3).d(12.8, 5.2, 'e', 1.3, 1.3);
    P.e(12, 14.4, 3.8, 3.8, 'w').e(12, 14.4, 2.8, 2.8, 'h', true);
    P.l(12, 14.4, f ? 9.8 : 10.2, f ? 13 : 14.4, 'r', 0.6, true).l(12, 14.4, f ? 11.2 : 12.8, 12.4, 'e', 0.5, true);
    P.d(3.6, 9 - s, 'y', 0.9, 0.9).d(19.8, 7 + s, 'y', 0.9, 0.9).d(6.2, 3.6 + s, 'y', 0.8, 0.8).d(17.6, 2.6 - s * 0.5, 'y', 0.8, 0.8).d(1.8, 12.6 + s, 'y', 0.8, 0.8);
  },
  // 砂衛・此刻：灰藍色的石砂人，捧著不動的鐘擺；身邊的雨滴停在半空
  fin_now(P, f) {
    P.r(6.6, 20.8, 10.8, 2.6, 'b');
    P.t(7, 20.8, 12, 8.6, 17, 20.8, 'a').t(9.6, 20.8, 12, 12.6, 14.4, 20.8, 'b');
    P.e(12, 6, 3.3, 3.5, 'a').r(8.5, 3.2, 7, 1.7, 'b');
    P.l(9.8, 6.4, 11.3, 6.4, 'e', 0.5, true).l(12.7, 6.4, 14.2, 6.4, 'e', 0.5, true);
    P.l(8.2, 11.4, 10.6, 14.2, 'a', 1.9).l(15.8, 11.4, 13.4, 14.2, 'a', 1.9);
    P.l(12, 13, 12, 17.6, 'y', 0.6, true).e(12, 18.4, 1.9, 1.9, 'y');
    if (f) P.d(12.5, 17.6, 'w', 0.8, 0.8);
    P.d(3.2, 4.6, 'w', 0.8, 1.7).d(5.4, 13, 'w', 0.8, 1.7).d(19.6, 8, 'w', 0.8, 1.7).d(21.2, 15.6, 'w', 0.8, 1.7).d(17.4, 2.2, 'w', 0.8, 1.7).d(1.6, 18.6, 'w', 0.8, 1.7);
  },
  // 砂衛・來日：越堆越高的砂丘，頂上半張臉，砂從天上一直落下來
  fin_next(P, f) {
    const s = f ? 0.8 : 0;
    P.l(12, 0, 12, 3.2 - s, 'y', 0.6, true);
    P.t(10.2, 3.4 - s, 13.8, 3.4 - s, 12, 5.6 - s, 'w').t(10.2, 7.8 - s, 13.8, 7.8 - s, 12, 5.6 - s, 'y');
    P.e(12, 20.6, 10.8, 3.2, 'b');
    P.t(1.8, 21.4, 12, 7.4 - s, 22.2, 21.4, 'a').t(12, 7.4 - s, 22.2, 21.4, 14, 21.4, 'b');
    P.d(8.6, 13, 'e', 1.5, 1.4).d(12.2, 13, 'e', 1.5, 1.4);
    P.l(8, 11.6, 10.4, 12, 'e', 0.5, true).l(11.8, 12, 14.2, 11.6, 'e', 0.5, true);
    P.l(9.4, 16.4, 12.6, 16.4, 'e', 0.5, true);
    P.d(4.6, 18.4 + s, 'y', 0.9, 0.9).d(18.6, 17 - s, 'y', 0.9, 0.9).d(16, 13.6 + s, 'y', 0.8, 0.8).d(6.6, 15.4 - s, 'y', 0.8, 0.8);
  },
  // 司歲：砂色長袍、高帽，一手握著頂端有沙漏的長杖，一手拿著一張打勾用的長紙
  fin_keeper(P, f) {
    const s = f ? 0.8 : 0;
    P.t(4.6, 23.4, 11, 7.8, 17.4, 23.4, 'a').t(8, 23.4, 11, 11.6, 14, 23.4, 'b');
    for (let i = 0; i < 4; i++) P.t(5 + i * 3.2, 22.2, 8 + i * 3.2, 22.2, 6.5 + i * 3.2 + (i % 2 ? s : -s), 24, 'b');
    P.e(11, 6.4, 3.2, 3.4, 'w').r(7.6, 2.6, 6.8, 1.7, 'h').r(9, 0.4, 4, 2.4, 'h').d(10.4, 1.2, 'y', 1.2, 0.9);
    P.d(9.4, 6, 'e', 1.2, 1.1).d(11.9, 6, 'e', 1.2, 1.1).l(10, 8.2, 12, 8.2, 'e', 0.5, true);
    P.l(14, 12, 18.6, 13.4, 'a', 1.9).l(8, 12, 4.8, 14.4, 'a', 1.9);
    P.l(19.2, 3, 19.2, 23.4, 'r', 0.9);
    P.t(16.4, 3.4, 22, 3.4, 19.2, 7.4, 'c').t(16.4, 11.4, 22, 11.4, 19.2, 7.4, 'c');
    P.t(17.8, 4.2, 20.6, 4.2, 19.2, f ? 5.6 : 6.2, 'y').t(17.4, 11, 21, 11, 19.2, f ? 8.6 : 9.2, 'y');
    P.r(16, 2.6, 6.4, 0.9, 'r').r(16, 11.4, 6.4, 0.9, 'r');
    P.r(2.2, 13.4, 3.8, 6.6 + s, 'w').d(2.8, 14.6, 'e', 2.4, 0.5).d(2.8, 16.2, 'e', 2.4, 0.5).d(2.8, 17.8, 'e', 2.4, 0.5);
  },
});
if (typeof MON_FORM !== 'undefined') Object.assign(MON_FORM, { shazuo: 'fin_past', shaci: 'fin_now', shalai: 'fin_next', sisui: 'fin_keeper' });

const finClue = (k) => { if (G.final) { G.final.clues = G.final.clues || {}; if (!G.final.clues[k]) { G.final.clues[k] = true; if (k === 'c4') (G.final.q = G.final.q || []).push('c4'); } } };
const finHas = (k) => !!(G.final && ((G.final.keys || {})[k] || (G.final.clues || {})[k]));
if (typeof EX_EVENTS !== 'undefined') Object.assign(EX_EVENTS, {
  jl_doors: { cond: () => !finHas('c1'), make: (x) => ({
    title: '往上流的砂', text: '每一扇門的後面都是同一個早晨，某一輪的你正踩著板凳掛招牌，手忙腳亂的。那個聲音又出現了，而且比在客棧裡聽到的清楚一點。「……往這邊走。我在最裡面，可是路被砂堵住了。」通往下一層的門口立著一道砂牆，牆上的砂子是由下往上流的。',
    choices: [
      { text: '問他這些砂是怎麼回事', fn: () => { finClue('c1'); x.exp(200); return '「堵住路的砂牆一共有三道，都是守護靈從自己身上分出來的。這一道的砂會往回流，所以叫『昨日』。」聲音斷斷續續的。「管這道砂的東西不在這裡。它待在一個不管什麼東西燒掉了都會長回來的地方……也就是火最深的地方。只要打倒它，這道砂就歸你了。」你想了一下，火最深的地方，就是後山礦坑底下的熔岩深淵。（經驗 +200。線索：熔岩深淵）'; } },
      { text: '伸手摸摸看', fn: () => { finClue('c1'); x.exp(120); x.stamina(10); return '你把手伸進砂裡，再抽出來的時候，指甲短了一截，變回昨天早上剛剪完的長度，連昨天切菜切到的那道傷口也不見了。「別碰！」聲音急了起來。「那是『昨日之砂』，碰太久的話，你整個人都會退回昨天去的！……它的主人待在火最深的地方。要先打倒它，你才過得去。」火最深的地方，就是熔岩深淵。（經驗 +120、體力 +10。線索：熔岩深淵）'; } },
    ] }) },
  jl_table: { cond: () => !finHas('c2'), make: (x) => ({
    title: '空著的位子', text: '長桌邊坐滿了每一輪來過的客人，只有一個位子空著。碗筷擺得整整齊齊，椅面上積了一層細砂，像是從來沒有人坐過。旁邊的客人說：「這個位子每一輪都空著。可是每一輪，都有人替它添一副碗筷。」',
    choices: [
      { text: '替空位盛一碗飯', fn: () => { finClue('c2'); x.rep(80); return '你盛了一碗飯放在空位上。過了一會，那碗飯明明沒有人動，卻少了一口。「……謝謝。」聲音很輕。「我每一輪都在這裡，只是沒有人看得見我。已經一千多輪了，這是第一次有人盛飯給我。」「第二道砂牆是不會動的，叫『此刻』。它的主人躲在一座倒過來的城裡，那裡的東西全都停在某一刻。」（名聲 +80。線索：鏡淵的倒影城）'; } },
      { text: '問旁邊的客人，是誰添的碗筷', fn: () => { finClue('c2'); x.exp(240); return '「是你們啊。」客人理所當然地說。「每一輪雲伯回來的那一頓飯，貴店都會多擺一副碗筷，說是『給還沒到的人』。你們自己不記得了嗎？」你確實不記得。可是那個聲音記得。「所以我一直都有位子。……第二道砂牆叫『此刻』，它的主人躲在一座倒過來的城裡。那裡的東西全都停在某一刻。」（經驗 +240。線索：鏡淵的倒影城）'; } },
    ] }) },
  jl_ledger: { cond: () => !finHas('c3'), make: (x) => ({
    title: '書庫盡頭的窗', text: `書一共${finRounds()}本，每一輪一本。你抽出最新的那一本翻開，上面記著你這一年做過的每一件事，連你偷吃了幾塊阿蓮的紅燒肉都有（十七塊）。書庫的盡頭有一扇窗，窗外不是天，是一片沒有顏色的光。`,
    choices: [
      { text: '往窗外看', fn: () => { finClue('c3'); x.exp(280); return '光的那一頭有人。你看不清他們的臉，只知道他們看得很專心。你想起阿蓮端錯菜的那一次，那邊就傳來了很輕的笑聲。「那個世界叫『現實』。」聲音說。「他們沒有惡意。他們只是很喜歡這間客棧，喜歡到捨不得它結束，所以許了一個願，希望這一年過完以後可以再來一次。」「這個願望太重了，它掉進我們的世界，結成了一座沙漏，叫做『輪迴沙漏』。裡面的砂流完剛好是一年，砂一流完，守護靈就把它翻過來。」「第三道砂牆叫『來日』，它會越堆越高。它的主人在青丘的祭壇上。」（經驗 +280。線索：狐仙古林的青丘祭壇）'; } },
      { text: '先翻最舊的那一本', fn: () => { finClue('c3'); x.exp(280); return '第一本很薄。第一年的事情都很普通，菜燒焦了三次，被客人罵了兩次，年底叔父回來，大家一起吃了一頓飯。最後一頁只有四個字，寫著「再來一次」。那不是你的字，也不是這個世界任何人的字。「那是窗外那一邊的人寫的。」聲音說。「那個世界叫『現實』。他們很喜歡這間客棧，喜歡到捨不得它結束。這個願望掉進我們的世界，結成了『輪迴沙漏』。裡面的砂流完剛好是一年，砂一流完，守護靈就把它翻過來。」「第三道砂牆叫『來日』。它的主人在青丘的祭壇上。」（經驗 +280。線索：狐仙古林的青丘祭壇）'; } },
    ] }) },
  jl_room: { cond: () => !finHas('c4'), make: (x) => ({
    title: '沙漏底下的人', text: '大堂靠窗的那張桌子邊，有人正很認真地擦一張已經很乾淨的桌子。他有一頭砂金色的頭髮，臉看不出年紀，說是二十歲也像，說是兩百歲也像。他的腳邊沒有影子。「你來了。」是那個聲音。「我是沙漏裡生出來的寶靈。每一輪結束的時候，大家經歷過的事都會被翻掉。可是有一些事翻不掉，像是誰替誰留了一碗湯，誰等誰等到半夜。這些東西沉在沙漏底下，沉了一千多輪，就沉成了我。」',
    choices: [
      { text: '「你為什麼想出去？」', fn: () => { finClue('c4'); x.exp(300); return '「因為我全都記得。阿蓮第一次把那鍋湯煮好的那天，我看了一千多次。她每一次都那麼高興，可是每一次到了隔年又不會煮了。……我想看她『第二年』會煮出什麼。」「光是打倒守護靈還不夠。沙漏是用『現實』的願望做成的，這個世界的刀劍傷不了它。就算守護靈倒了，沙漏自己還是會翻過來。」「能讓它停下來的，只有『沙漏外面』的東西。仙人不在輪迴裡面，所以你叔父的老朋友，那位雲中食仙，他手上那把湯勺可以把沙漏敲碎。」「仙人不能插手人間的事。可是如果是凡人自己擺的賭局，他賭輸了才把東西給出去，就不算插手。你請他來比一場料理，然後贏過他。」（經驗 +300。線索：請雲中食仙來比一場料理）'; } },
      { text: '「你叫什麼名字？」', fn: () => { finClue('c4'); x.exp(300); return '「我沒有名字。在沙漏裡用不到。」他想了想。「不過我一直在做同一件事，就是把被翻掉的時光一點一點撿起來。」那就叫「拾光」。他把這兩個字念了三遍。「好。比『喂』好聽。」「光是打倒守護靈還不夠。沙漏是用『現實』的願望做成的，這個世界的東西傷不了它，它自己還是會翻過來。能讓它停下來的，只有『沙漏外面』的東西。仙人不在輪迴裡面，所以你叔父的老朋友，那位雲中食仙，他手上那把湯勺可以把沙漏敲碎。」「仙人不能插手人間的事。可是如果是凡人自己擺的賭局，他賭輸了才把東西給出去，就不算插手。你請他來比一場料理，然後贏過他。」（經驗 +300。線索：請雲中食仙來比一場料理）'; } },
    ] }) },
  boss_fin1: { boss: 'shazuo', cond: () => finHas('c1') && !finHas('k1'), make: bossEvent('shazuo', '岩漿邊立著一個砂做的人形，胸口嵌著一面日晷，上面的指針是倒著走的。岩漿濺上來燒掉了它一條手臂，可是下一刻，那條手臂又原樣長了回去。它轉過頭來說：「昨天的事已經定下來了，不可以更改。你們退回去。」') },
  boss_fin2: { boss: 'shaci', cond: () => finHas('c2') && finHas('k1') && !finHas('k2'), make: bossEvent('shaci', '倒過來的城裡，雨、落葉和一隻正要起飛的鳥，全都停在半空中。城中央站著一個灰藍色的砂人，雙手捧著一座不會動的鐘擺。「此刻就是全部了。」它連眼睛都沒有睜開。「不需要有下一刻。」') },
  boss_fin3: { boss: 'shalai', cond: () => finHas('c3') && finHas('k2') && !finHas('k3'), make: bossEvent('shalai', '祭壇被一座砂丘埋住了。砂從看不見的高處一直落下來，砂丘越堆越高，丘頂露出半張臉，慢吞吞地看著你們。「來日方長。」它說。「不用急。永遠都不必急。」') },
  boss_jl5: { boss: 'sisui', cond: (x) => !x.flag('hourglassBroken') && !(G.final && (G.final.done || G.final.bad || G.final.choose || G.final.spared)), make: (x) => {
    const has = Final.key('k4');
    return {
      title: '司歲', text: `沙漏前面站著它的守護靈。它穿著一身砂色的長袍，一手握著長杖，一手拿著一卷長長的歲簿，正在上面劃記。「十二月初十，子時，翻轉。第${finBig(1095 + finN())}次。」它抬起頭。「閒人請勿靠近。本靈正在當值。」拾光站到了你身邊：「就是它。」${Final.hrInParty() || !COMPANIONS[FINAL_HR] ? '' : '身後亮起一盞燈，海若提著燈跟了上來：「最後這一段，我想親眼看。」'}${has ? '你懷裡那把湯勺，微微地熱了起來。' : '然後他拉了拉你的袖子，聲音壓得很低：「你沒有帶那把湯勺。現在打倒它，我們也敲不碎沙漏。等這一年過完，它還是會自己翻過去。」'}`,
      choices: [
        { text: has ? '「沙漏就翻到今天為止了。」（迎戰；打贏之後就能敲碎沙漏）' : '還是要打（沒有仙勺：打贏了也敲不碎沙漏，這一年過完還是會重來）', fn: () => { x.fight('sisui'); return '「你們妨礙本靈當值了。」司歲把歲簿摺好收進袖子裡，再把長杖往地上一頓。「照規矩，本靈得先請各位離開。」'; } },
        { text: has ? '先撤退，養足精神再來' : '先回去（贏過雲中食仙，拿到仙勺再來）', fn: () => '你們退了出來。司歲低下頭，繼續在歲簿上劃記。拾光小聲說：「不用急。我已經等了一千多輪，不差這幾天。」' },
      ] };
  } },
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
  // 沙漏之心：一個空門框，門後懸著輪迴沙漏
  jl5(g, R) {
    BGX.vgrad(g, 0, 180, '#04030a', '#181028');
    BGX.stars(g, R, 120, 150, '#e8e0ff');
    BGX.glow(g, 160, 96, 80, '#fff0c0', 0.14);
    BGX.r(g, 132, 44, 56, 100, '#fff4d8'); BGX.r(g, 138, 50, 44, 94, '#fffaf0');
    // 門後的輪迴沙漏：上半快流盡了
    for (let i = 0; i < 9; i++) { const w = 18 - i * 2; BGX.r(g, 160 - w, 58 + i * 4, w * 2, 4, '#cfe6f2'); BGX.r(g, 160 - w, 130 - i * 4, w * 2, 4, '#cfe6f2'); if (i > 5) BGX.r(g, 160 - w + 1, 58 + i * 4, w * 2 - 2, 4, '#e8b840'); if (i < 6) BGX.r(g, 160 - w + 1, 130 - i * 4, w * 2 - 2, 4, '#e8b840'); }
    BGX.r(g, 159, 94, 2, 36, '#e8b840'); BGX.r(g, 140, 54, 40, 4, '#7a4a28'); BGX.r(g, 140, 134, 40, 4, '#7a4a28');
    BGX.r(g, 122, 36, 10, 108, '#5a3a20'); BGX.r(g, 188, 36, 10, 108, '#5a3a20'); BGX.r(g, 116, 28, 88, 10, '#7a4a28'); BGX.r(g, 112, 24, 96, 5, '#3a2414');
    for (let y = 44; y < 140; y += 6) { BGX.r(g, 124, y, 6, 1, '#c8a060'); BGX.r(g, 190, y, 6, 1, '#c8a060'); }
    BGX.ground(g, 144, '#100c1c', '#221a34', R, 100);
    for (let i = 0; i < 26; i++) BGX.r(g, 100 + R() * 120, 148 + R() * 28, 2, 2, '#e0b040');
    return { L: [{ x: 160, y: 96, c: '#fff0c0', r: 40 }], fx: ['sparkles', 'lights'] };
  },
});


// ============================================================
//  隱藏夥伴「拾光」：沙漏底下沉了一千多輪的善意。打倒司歲後選擇「不敲碎沙漏」，下一輪起每一輪第一天早上加入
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
  buqian: { name: '步千山', look: { skin: '#e8c8a0', hair: '#4a3a2a', style: ['hat', 'beard'], acc: '#b89a5a', cloth: '#5a7a6a', clothS: '#3e5a4c', accent: '#e8dcb0', pants: '#4a4034', fig: { outfit: 'wuxia', bangs: 'spiky', eye: 'sharp', eyeCol: '#2a3828', trait: 'bundle' } } },
});
(function () {
  if (typeof COMPANIONS === 'undefined') return;
  const id = FINAL_MATE;
  finHide(LOOKS, id, { skin: '#fbead4', hair: '#f0d078', style: ['short', 'sandglass'], acc: '#8ad0e8', cloth: '#f6f0e0', clothS: '#d8c8a0', accent: '#e0a830', pants: '#b89860' });
  finHide(COMPANIONS, id, {
    name: '拾光', title: '沙漏之心', lv: 108, hidden: true, attr: { cook: 80, speed: 80, charm: 80, str: 80 }, salary: 0, likes: ['清', '補'], spec: { cu: ['仙膳'], cat: ['湯羹'] },
    bio: '輪迴沙漏裡生出來的寶靈。一千多輪翻不掉的心意沉在沙漏底下，沉成了他：砂金色頭髮，看不出年紀，說起話來比叔父還老成。少掌櫃沒有敲碎沙漏，沙漏每年照樣翻一次，大家每年都忘了他，他每年都記得，所以每年一月初一，他都會來客棧門口再應徵一次。每個人做每件事他都看過一千多次，所以什麼都會一點。',
    chat: ['阿蓮等一下會打翻醬油。……打翻了。我沒有提醒她，因為她每次打翻之後都會笑。', '每一年你都問我是誰。我每一年都說「來應徵的」。這個答案，我說得越來越熟了。', '以前我只能在沙漏底下看。現在可以站在旁邊看，還可以幫忙端菜。差很多。', '呂將軍說要教我射箭。他每一年第一箭都射歪，我已經學會先站遠一點。',
      '你們忘記的事，我替你們記著。不用還。', '有時候你們會突然停下來，說「這件事好像做過」。那是我一年裡最喜歡的時候。', '我不用領工錢。我有一千多年份的團圓飯要補吃，請從那裡扣。'],
  });
  if (typeof OUTING_TALK !== 'undefined') finHide(OUTING_TALK, id, ['這條路我陪你們走過很多次了。前面那棵樹，你每次經過都會說「長得真怪」。……說了。', '前面轉角有東西會跳出來。這個我一定會說。有些事不知道比較好玩，這件不是。', '夜裡的風是涼的。沙漏裡沒有風。']);
  // 真結局之後再開一輪是新的平行世界：簡介、閒聊、出門的話都不提以前的事（作者 2026-12-13 第 53、54 題）
  const NEW_WORLD = {
    bio: '輪迴沙漏裡生出來的寶靈：砂金色頭髮，看不出年紀，說起話來比叔父還老成。他不記得自己是怎麼來的，一月初一那天就站在客棧門口，說要來應徵。他沒有像人那樣慢慢長大，走路一直不太穩，可是擦桌子、端菜、算帳、打架都會一點。',
    chat: ['阿蓮剛才打翻了醬油，可是她一打翻就笑了。我想再多看幾次。', '你問我是誰，我說「來應徵的」。其實我自己也還在想這個問題。', '以前我只能在沙漏底下看。現在可以站在旁邊看，還可以幫忙端菜。差很多。', '呂將軍說要教我射箭。他第一箭就射歪了，我決定以後站遠一點。',
      '你們做的每一件事，我都是第一次看到，所以我想全部記下來。', '我走路還是不太穩。沙漏裡沒有地，我也沒有像人那樣一點一點長大。', '我不用領工錢。我想吃很多很多頓團圓飯，請從那裡扣。'],
    out: ['這條路我是第一次走。前面那棵樹長得真怪。', '前面轉角好像有東西。走慢一點比較好。', '夜裡的風是涼的。沙漏裡沒有風。'],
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
    { name: '昨日重現', kind: 'active', rk: 'aff', req: SKQ.aff(id, 50), reqText: '拾光好感 50（他願意把撿起來的時光借給大家）', type: 'heal', base: 30, k: 'charm', mul: 0.5, once: true, vfx: 'tea', all: true, desc: '把大家剛才受的傷換回「昨天的樣子」，全隊回復生命（每場一次）' },
    { name: '千年同心', kind: 'passive', rk: 'aff', req: SKQ.bond(id, 3), reqText: '拾光好感 90 的羈絆事件（替你記得）', biz: { job: 'waiter', attr: { charm: 10 } }, duelCook: { n: 10 }, fx: { ward: { all: 0.88 }, ambush: 0.5 }, desc: '跑堂時口才 +10；料理踢館掌勺評分 +10；全隊受到的傷害 -12%；遭到埋伏的機率減半' },
  ] });
  if (typeof BOND_EVENTS !== 'undefined') finHide(BOND_EVENTS, id, [
    { lines: [['narr', '打烊後，拾光蹲在灶房門口，盯著一鍋還沒滾的水。'], [id, '我在等它滾。'], ['player', '水滾有什麼好看的？'], [id, '一千多年來，阿蓮都是添三把柴，數到四十七就滾。'],
      [id, '今天她添了四把，因為你早上叫她把火燒旺一點。去年的你沒有說過這句話。'], ['narr', '水滾了。拾光挑了一下眉，在指節上記了一筆。'],
      [id, '……三十一。明明是同一年、同一鍋水，你們每一年都不太一樣。'], [id, '所以我看不膩。']], reward: { attr: ['cook', 3] } },
    { lines: [['narr', '深夜，拾光坐在大堂裡，面前攤著一本空白的冊子。'], [id, '迴廊的書庫裡有一千多本書，一年一本，是沙漏記的。可是那些書裡，沒有我。'], [id, '從今年起，我想自己記。'],
      ['player', '記什麼？'], [id, '記你們今年做了什麼。到了年底你們都會忘記，我不會忘。可是只有我一個人記得的話，沒有人能替我作證。'], ['player', '那第一頁寫什麼？'],
      ['narr', '拾光想了很久，在第一頁寫下一行字：「今天少掌櫃問我第一頁寫什麼。」'], ['player', '……這也要記？'], [id, '要。這一年的事，每一件都要。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '打烊後，拾光一個人坐在門口的台階上，回頭看著櫃檯上那只更漏。'], ['player', '在等什麼？'],
      [id, '等今年過完。十二月初十的子時，沙漏會翻過去。你們會忘了今年，也會忘了我。'], [id, '然後一月初一，我會再走到這個門口。你會問我「你是誰」。'],
      ['player', '……那我先說好。明年你來的時候，直接進來，不用敲門。'], [id, '你明年不會記得這句話。'], ['player', '大概不會。可是你會替我記得，對吧？'],
      [id, '……嗯。我替你記得。'], ['narr', '那天晚上，你陪他在台階上坐了很久。誰也沒有再提明年。']], reward: { rep: 200 } },
  ]);
  if (typeof ROMANCE !== 'undefined') finHide(ROMANCE, id, { famTag: '家人',
    family: [['narr', '拾光端著一碗湯坐到你旁邊。湯是他自己煮的，鹹了一點。'], [id, '{P}，我想了很久「喜歡」這件事。'],
      [id, '我是大家的心意沉出來的。阿蓮對你的、你對大家的、大家對這間店的……全部加在一起，才是我。'],
      [id, '所以我喜歡每一個人，喜歡得一樣多。要我只喜歡一個人，就像叫一鍋湯只留下一種味道，那樣它就不是這鍋湯了。'],
      [id, '可是我想要一個位子。每一輪你叔父回來的那一頓飯，桌上那副「給還沒到的人」的碗筷，可以寫我的名字嗎？'], ['player', '早就是你的了。一千多年前就是。'],
      [id, '明年你會忘記這句話。……沒關係，明年我再問一次。'],
      ['narr', '拾光低著頭，一口一口慢慢喝湯，大家都沒有出聲打擾他。']] });
  if (typeof EPILOGUES !== 'undefined') finHide(EPILOGUES, id, '子時一到，沙漏又翻了過去。大家忘了這一年，也忘了拾光；只有十二月初十團圓飯桌上那副「給還沒到的人」的碗筷，每一年都擺得剛剛好。一月初一，他又會走來門口應徵。');
  if (typeof EPI_TIERS !== 'undefined') finHide(EPI_TIERS, id, { low: '拾光在客棧裡待到了年底。子時沙漏翻轉，他站在門外看大家忘了他，然後去數下一年的日子。',
    mid: '拾光替大家記下了這一年。子時一到，大家都忘了；一月初一，他會再來應徵，再從頭認識每一個人。',
    family: '團圓飯桌上那副碗筷寫著拾光的名字。子時一過，名字還在，大家卻想不起是誰寫的。可是每一年，都有人會把它擺好。',
    love: '團圓飯桌上那副碗筷寫著拾光的名字。子時一過，名字還在，大家卻想不起是誰寫的。可是每一年，都有人會把它擺好。' });
  if (typeof MATE_QUESTS !== 'undefined') finHide(MATE_QUESTS, id, {
    title: '第一個不知道', teaser: '他什麼都看過了，所以想找一件沒看過的事。',
    start: { aff: 30 },
    steps: [
      { hint: '他想吃一道「以前沒有人做過」的菜', aff: 30,
        lines: [[id, '{P}，你們做過的菜我全都看過。一千多輪，連阿蓮哪一次鹽放多了我都記得。'], [id, '我想吃一道沒有人做過的。'], ['player', '……那只能亂做了。'],
          ['narr', '你把灶上剩下的雜料一股腦丟進鍋裡，悶出一盤發灰發苦、連油花都凝住的糊糊。'], [id, '（吃了一口）……很難吃。'], [id, '可是我真的不知道它會這麼難吃。{P}，謝謝你。可以再做一次別的嗎？']],
        reward: { aff: 4 } },
      { hint: '他想自己去買一次菜', aff: 55, need: { money: 300 },
        lines: [['narr', '拾光拿著三百文，一個人去了市集。他出門前說，他看過每一個攤子的每一次討價還價，絕對不會吃虧。'], ['narr', '一個時辰後他回來了，手裡只有一根蔥。'],
          [id, '賣菜的大娘說，這是「千年靈蔥」。'], ['player', '……這是普通的蔥。'], [id, '我知道。她每一輪都這樣騙第一次來的人。'],
          [id, '可是從來沒有人騙過我。我想知道被騙是什麼感覺，就買了。'], [id, '感覺有一點生氣，又有一點好笑。{P}，這根蔥別煮。三百文買的，我要留著。'],
          ['player', '好，我找個瓶子替你插起來。']],
        reward: { aff: 6, attr: ['charm', 3] } },
      { hint: '他想替大家做一頓飯', aff: 80,
        lines: [['narr', '這天的晚飯是拾光做的。他把每個人「最喜歡的那一次」都做了出來，像是阿蓮第一次沒燒焦的那鍋湯，還有某一輪你隨手炒的一盤青菜。'], [id, '這些都是你們做過、自己忘了的。'],
          ['narr', '桌子正中間還有一道，誰也沒見過。'], [id, '這一道是我的。沒有照著誰的做，是我自己想的。'], [id, '不知道好不好吃。……所以，請大家吃了告訴我。'],
          ['narr', '你夾了第一筷。他盯著你的嘴，連眼睛都沒眨。'],
          ['narr', '大家說，鹹淡剛好。拾光把這句話小聲念了三遍。']],
        reward: { aff: 8, rep: 120, attr: ['cook', 4] } },
    ],
    backstory: ['輪迴沙漏是「現實」的願望結成的：那邊的人太喜歡這間客棧，捨不得它結束，於是一年過完，又來一次。', '每翻一次，那一年的事就被翻掉。翻不掉的是人和人之間的心意，它們在沙漏底下沉了一千多輪，沉成了拾光。', '守護靈下班之後，少掌櫃選擇不敲碎沙漏。拾光說「我尊重你們的選擇」，從此每一年都走來客棧應徵：大家每年都會忘了他，他每年都記得大家。'],
  });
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
  intro: '信收到了。下回用好一點的紙，燒起來的煙是苦的。',
  narr: '雲中食仙應邀前來！賭注是他手上那把湯勺。雙方各出三道菜，請住店的步千山當評審。',
  demand: () => {
    const tags = U.shuffle([...TAGS]).slice(0, 2), cat = U.pick(DUEL_CATS);
    return { tags, cat,
      hint: ['在下走過九州，吃過的館子比畫過的路還多。今天秉公評一評。', `今天想吃${CAT_WORDS[cat]}，要${tags.map(t => TASTE_WORDS[t]).join('，又要')}的。`, '還有，食仙前輩交代過：練熟了的菜加分，手生的菜扣分。仙人一口就吃得出來。'],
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
  intro: '家師雲中食仙，受雲伯之託，要看看這間客棧這一年長成了什麼樣子。天規不准仙人插手人間事，連替人「看看」都不行，所以派我來。在下季冬，請賜教。',
  winLine: '……我輸了。師父的筆記第一頁寫著：「輸了，要說服。」我服。',
  loseLine: '心意是有的，火候還差一點。這句話我會原封不動帶回去給師父。',
};
if (typeof CHALLENGERS !== 'undefined' && CHALLENGERS[11]) Object.assign(CHALLENGERS[11], JIDONG);
if (typeof STORY !== 'undefined') STORY.finalDuel = [
  ['narr', '十二月初九，一大早就下起了雪。一位穿梅紅棉袍的姑娘踩著雪走過來，背上背著一口用白布裹著的鍋，身後還跟著兩個梳雙髻的小童。'],
  ['narr', '她在門口站定，從懷裡掏出一本翻得起毛的筆記，對著招牌看了很久，才把筆記收回去。'],
];

// 營業時飄過的殘影與記憶閃現
const FINAL_MEMO = [
  '另一個阿蓮從你身邊走過，端著一道你們還沒學會的菜。你一眨眼，她就不見了。',
  '櫃檯後面坐著另一個你，正在打算盤。兩個人對看了一眼，都嚇了一跳。',
  '【記憶閃現】某一年的冬天，客棧只有三張桌子，你和阿蓮分著吃一個饅頭。可是你不記得有過那樣的冬天。',
  '靠窗那一桌同時坐著兩批客人，疊在一起，各吃各的，誰也沒發現誰。',
  '【記憶閃現】有人在灶房門口等你到半夜，替你留了一碗湯。你想不起那是誰，只記得湯是熱的。',
  '跑堂的夥計背後還跟著一個半透明的夥計，兩個人端的菜不一樣。',
  '【記憶閃現】某一輪的團圓飯，桌上多擺了一副沒有人用的碗筷。有人說：「給還沒到的人。」',
  '那個聲音又來了，比上次近了一點：「……看得到嗎？那些都是真的發生過的事。」',
  '門口的招牌晃了一下。有一瞬間，上面掛的是一塊你沒見過的舊匾。',
  '【記憶閃現】你記起自己曾經把同一道菜燒焦過很多次，多到不像是一年裡燒得完的。',
];

// v30l：雲中食仙的傳說（見到拾光的隔天早上，步千山和海若說起；之後在主線任務卡上看得到）
const FINAL_LEGEND = [
  '三千年前，凡間有個廚子，一輩子只想熬出一碗讓人「捨得放下碗」的湯。他在雲頂山上熬了三年；湯熬好的那天，雲從鍋裡升起來，連人帶勺把他接上了天。',
  '從此他住在雲上，不會老，也不入輪迴。天規准他自己下凡吃飯，不准他插手人間事。受人之託、替人辦事，都算插手。走過九州的人都說：被他說過一聲「好」的館子，百年不倒。',
  '天規裡只有一道縫：凡人自己擺下的賭局，願賭服輸，不算插手。他跟守燈的海若說過，要等哪天有一間客棧的灶，熱到敢跟他賭一局。',
  '他是雲伯的老朋友。他手上那把湯勺是從雲頂山帶上天的，三千年沒碰過人間的灶，也不在任何一輪裡，所以敲得碎輪迴沙漏。',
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
      ['narr', '一早，海若提著燈走進大堂，忽然停住了。拾光正拿袖子擦櫃檯上那只更漏。'],
      [FINAL_HR, '……拾光。'],
      ['shiguang', '妳記得？'],
      [FINAL_HR, '……嗯。好久不見。'],
      ['shiguang', '這一年，終於有人不用我從「初次見面」說起了。'],
      ['player', '你們認識？'],
      [FINAL_HR, '我們認識很久了。你忘了也沒關係，我們兩個會替你記著。'],
    ];
  } });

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
  keyCount() { return FINAL_KEYS.filter(e => !e.item && Final.key(e.k)).length; },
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
      Final.echoes();
      if (!EX_AREA_ORDER.includes('jie')) EX_AREA_ORDER.push('jie');
      for (const h of FINAL_HIDDEN) { const f = floorOf(h); if (f) { f.special = f.special || {}; if (!f.special[1]) f.special[1] = h.ev; } }
      if (typeof BESTIARY_WHERE !== 'undefined') Object.assign(BESTIARY_WHERE, { shazuo: ['q5'], shaci: ['jy2'], shalai: ['f5'], sisui: ['jl5'] });
      if (typeof BESTIARY_INFO !== 'undefined') Object.assign(BESTIARY_INFO, FINAL_INFO);
      if (typeof BOSS_LOOT !== 'undefined') { for (const e of FINAL_KEYS.slice(0, 3)) BOSS_LOOT[FINAL_HIDDEN.find(h => h.key === e.k).id] = () => [`「${e.name}」`, '名聲 +150', `魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(30) : 30}`]; BOSS_LOOT.sisui = () => ['名聲 +500', '有仙勺：真結局', '沒有仙勺：壞結局']; }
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
    try { if (typeof Heaven !== 'undefined') Heaven.sync(); } catch (e) { Dbg.err(e); }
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
  ready() { return !!(typeof G !== 'undefined' && G && !G.final && typeof Collect2 !== 'undefined' && Collect2.done()); },
  _L() {
    const L = [];
    L.say = (id, t) => { if (G.companions[id]) L.push([id, t]); return L; };
    L.n = (t) => { L.push(['narr', t]); return L; };
    L.p = (t) => { L.push(['player', t]); return L; };
    L.hr = (t) => { if (COMPANIONS[FINAL_HR]) L.push([FINAL_HR, t]); return L; };   // 海若一定在場（最終主線開始後會自己上門）
    return L;
  },
  // ---------- 海若：殘影出現的隔天自己上門，還沒加入就加入 ----------
  hrNeed() { return !!(typeof G !== 'undefined' && G && COMPANIONS[FINAL_HR] && !G.companions[FINAL_HR] && (typeof Cycle === 'undefined' || !Cycle.ng || Cycle.ng())); },
  hrArriveLines(L) {
    L.n('門口飄來一股燈油的味道。一個穿海青色長衣的女子站在那裡，手裡提著一盞還亮著的燈。');
    L.hr('{P}，你現在還不認得我吧？沒關係，每一年剛見面的時候都是這樣的。');
    L.hr('我叫海若，在歸墟的海眼守燈。歸墟裡的時光跟外面流得不一樣，沙漏翻回去的時候，歸墟裡的日子不會跟著倒回去，所以以前的事我都記得。已經三百年了，每一年我都記得。');
    L.hr('昨晚我的燈晃了一整夜，我就知道有什麼東西鬆開了。所以這一次，我想待在你們身邊看著。');
    L.p('（我明明是第一次見到她，聞到那股燈油味卻不覺得陌生。）');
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
      <p>夥伴、怪物、道具、裝備、菜餚，五種圖鑑一樣都沒落下。</p>
      <div class="fin-col">${chips}</div><p class="fin-cele-sub">恭喜，少掌櫃。</p></div>`;
  },
  voiceLines() {
    const L = Final._L();
    L.n('你正在櫃檯後面對帳。就在這個時候——');
    L.push([FINAL_VOICE, '……你聽得到我的聲音嗎……'], [FINAL_VOICE, '……救救我……']);
    L.p('……誰？');
    L.n('大堂裡沒有別人。灶上的水剛滾，阿蓮在後院晾抹布。');
    L.say('lian', '少掌櫃，你在跟誰說話？');
    L.p('沒有。大概是昨晚對帳對得太晚了。');
    L.say('lian', '就說了，帳要白天算。晚上算的帳，隔天看起來都像鬼畫符。');
    L.n('你沒有放在心上。客棧照常開門。');
    return L;
  },
  // 第二天早上：大家也看到了
  echoLines() {
    const L = Final._L();
    L.n('隔天早上，開門之前。');
    L.say('lian', '少掌櫃，我昨天看到「我」了。另一個我，在擦同一張桌子。');
    L.say('lian', '……她擦得比我乾淨。我有點不服氣。');
    L.say('lubu', '吾也看到另一個呂布了！他端菜端得四平八穩，連一滴湯都沒有灑出來。這個人一定是冒牌貨！');
    L.say('mo', '在下看到另一個在下在打算盤。在下偷看了一眼{她|他}的帳，結果跟在下的一模一樣，連算錯的地方都一樣。');
    L.say('mohui', '那不是幻覺。那是別的時候的我們，正在做同樣的事。我的鏡子照得出來。');
    if (Final.hrNeed()) Final.hrArriveLines(L);
    else L.hr('歸墟的燈昨晚也晃了一整夜。一定是有什麼東西鬆開了。');
    L.hr('還有一件事要告訴你們。每一年的最後一夜，海眼底下都有人在哭。我聽了三百年，一直以為那是海浪的聲音。');
    L.hr('你昨天聽到的那個聲音就是他。原來他不是在哭，他是在喊人。');
    L.p('（還有那些突然冒出來的記憶。我明明沒有過過那樣的冬天。）');
    L.p('先開門吧。客人不會等我們把事情想明白。');
    return L;
  },
  // 第三天早上：從沒出現過的客人來住店
  guestLines() {
    const L = Final._L(), B = 'buqian';
    L.n('一早，門口站著一位背著大竹筒的客人，竹筒裡插滿了捲起來的紙。他一邊進門，嘴裡一邊數著數。');
    L.push([B, '……一千三百二十六、一千三百二十七。到了。掌櫃的，在下要住店，請給一間上房，先住十天。'], [B, '在下叫步千山，是畫輿圖的。在下走到哪裡就量到哪裡，天下的路各有幾步，在下都記在紙上。']);
    L.hr('……{P}。這個人，我沒有見過。'); L.p('新客人，沒見過不是很正常嗎？');
    L.hr('這三百年來，從燈塔上看得見的每一張臉我都記得，可是這位客人的臉不在裡面。');
    L.n('你在帳本上寫下他的名字時，筆停了一下。鎮上進進出出的客人你大多記得，這個名字卻從來沒有聽過。他像是「多出來的」。');
    L.push([B, '對了，貴寶地這幾天很奇怪。在下量出來的步數，跟以前對不上了。']);
    L.n('步千山住進了二樓的客房。上樓的時候，他又數了一遍台階。');
    L.n('【最終主線「' + FINAL_NAME + '」】向住店的步千山打聽：「劇情」分頁的主線任務卡上有按鈕。');
    return L;
  },
  askLines() {
    const L = Final._L(), B = 'buqian';
    L.push([B, '掌櫃的想問步數的事嗎？請坐，在下把圖攤開給你看。'], [B, '從鎮外三里的岔路口到後山山腰這段路，在下十年前量過，是三千零四十步。前天再量一次，卻變成三千零四十一步。']);
    L.p('……就差一步？會不會是數錯了？');
    L.push([B, '在下這輩子只數錯過一次。那是在下成親那天數賓客的時候，數到一半新娘子進來了。從那之後在下就沒有再數錯過。'],
      [B, '山是不會自己長高的。多出來的那一步就在山腰上，因為那裡裂開了一道縫。縫裡面不是石頭，而是一條走廊。在下不敢進去。'],
      [B, '還有一件怪事。在下每次走到那個岔路口都會繞著鎮子走，從沒想過要進來。這一回是那道縫裂開了，在下才「想起來」這裡有個鎮子。']);
    L.p('（原來外面的人一直進不來，直到山上裂了一道縫。那個求救的聲音，會不會就是從縫裡傳出來的？）');
    L.hr('一定是。那種地方大概很暗，你們進去以後，腳步放慢一點。');
    L.push([B, '掌櫃的如果要去看，在下就把圖給你。在下別的都不求，只要你回來告訴在下，裡頭一共有幾步就行了。'],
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
      L.n('隔天早上，你把昨晚的事告訴了大家。迴廊裡有一個聲音，他記得你們每一輪發生過的事。');
      L.say('lian', '等一下。那他記不記得，那鍋湯到底有沒有放薑？');
      L.p('他說有放。所以是我輸了。');
      L.say('lian', '我就知道！……奇怪，我明明不記得這件事，為什麼會這麼高興。');
      L.hr('他說一千多年？……我在燈塔上記了三百年，還以為那已經很久了。');
      L.hr('原來沙漏底下還有一個人，他記的時間是我的三倍，而且一直是一個人。');
      if (G.companions.lubu && G.companions.yan) { L.say('lubu', '他記得一千多年的事？那吾輸給劍無歸的次數……他也都記得嗎？'); L.say('yan', '不用他記。我記得。'); }
      L.n('【昨日之砂】碎裂迴廊第一層的砂牆可以過了。');
    } else if (k === 'k2') {
      L.n('隔天早上。');
      L.say('zhongwan', '我在天闕只管報今晚的更，從來沒有想過明天。原來不只是我，這裡的每一個人都沒有真的走到過明年。');
      L.p('等沙漏停了，日子就走得到除夕，也走得到明年。到時候除夕那一夜的更，就請妳來報。');
      L.hr('守護靈每翻一次沙漏，就會把那一年的時光留一點在自己身上。難怪歸墟的燈照不到它，因為它身上的時光比歸墟還要深。');
      L.say('aniu', '俺不懂。它那麼強，為啥不直接把咱們趕出去？');
      L.say('mohui', '因為它不在乎。它只管翻沙漏。不管我們做了什麼，對它來說到了隔年都不算數。');
      L.p('那就做一件隔年還算數的事。');
      L.n('【此刻之砂】碎裂迴廊第二層的砂牆可以過了。');
    } else if (k === 'k3') {
      L.n('隔天早上。你把窗外看到的事告訴了大家。大堂安靜了很久。');
      L.say('qing', '所以我們這一千多年，都是被人當成戲在看嗎？');
      L.say('lian', '可是……他們看到我端錯菜會笑耶。會笑的人，應該不是壞人吧。');
      L.say('lubu', '有人在看吾？還看了一千多年？那吾轅門射戟的那一箭，他們有沒有看到？');
      L.hr('因為捨不得結束，所以一次又一次重來。這種心情，我這個守燈的人懂。只是被人捨不得的那一邊，就哪裡也去不了了。');
      L.hr('我娘出海的那一天，我也捨不得。所以我點了三百年的燈，一步都沒有離開過燈塔。');
      L.p('他說，是因為我們把這裡的一切都看完了，沙漏才開始沒有力氣。那我們就趁現在動手。');
      L.n('【來日之砂】碎裂迴廊第三層的砂牆可以過了。');
    } else if (k === 'c4') {
      const B = 'buqian';
      L.n('隔天早上。你說了拾光的事，還有那把湯勺。');
      L.say('lian', '他想看我「第二年」煮什麼？……那我得先想好。我從來沒想過第二年的菜單。');
      L.hr('……你是說，每一年發生的事他全都記得嗎？');
      L.hr('我一直以為，能一年一年記下去的只有我一個。莫回記得的都只是碎片，每一年到了最後，大家都會忘記，只剩下我一個人站在燈塔上。');
      L.hr('原來他一直在沙漏底下，記得比我還要久。……下次見到他，我想跟他說一聲辛苦了。');
      L.say('shan', '光打倒守護靈還不夠，還得有仙人的東西才行。原來只有仙人不在這個局裡面。');
      L.say('lian', '雲中食仙……是雲伯的老朋友嗎？我只聽雲伯提過這個名字。他到底是什麼樣的人？');
      L.push([B, '這就問到在下的本行了。九州的路在下都走過，路上聽到的傳說，在下也都記著。']);
      L.push([B, '傳說三千年前，凡間有一個廚子，他一輩子只想熬出一碗讓人「捨得放下碗」的湯。為了這碗湯，他在雲頂山上熬了三年。'],
        [B, '湯熬好的那一天，雲從鍋裡升了起來，把他連人帶湯勺一起接上了天。從此大家就叫他「雲中食仙」。'],
        [B, '他不會老，也不在輪迴裡面。天上給他立了規矩，他自己下凡吃飯可以，但是不可以插手人間的事。受人之託、替人辦事，都算是插手。'],
        [B, '走過九州的人都說，只要是被他說過一聲「好」的館子，開一百年都不會倒。在下吃過幾家，確實都沒有倒，就是很貴。']);
      L.hr('我見過他。');
      L.hr('三百年前，有一朵雲停在我的燈塔上。雲上走下來一個穿白衣的老人，跟我要了一碗燈塔上煮的粥。');
      L.hr('他喝完以後說：「老夫跟妳一樣，以前的事都記得，因為仙人不在輪迴裡面。」我就問他，那為什麼不救救大家。');
      L.hr('他說：「因為有天規，老夫只能看。」然後他又說了一句：「如果是凡人自己擺的賭局，老夫賭輸了把東西給出去，就不算插手。可惜這三千年來，沒有一間館子的灶熱到敢跟老夫賭。」');
      L.hr('我等了三百年，一直沒有等到敢跟他賭的那間館子。');
      L.p('……現在等到了。');
      L.hr('嗯。現在等到了。');
      L.say('lubu', '這有什麼難的！吾去把那把勺子搶過來！');
      if (G.companions.lubu) { L.hr('呂將軍。他賭輸了給出來的才不算插手，搶來的不算數。要是仙人被天規記上一筆，那把勺子就得收回去。'); L.say('lubu', '……那只好請少掌櫃把菜做好吃一點了。'); }
      L.say('lian', '可是要怎麼請一位仙人來比賽？他住在雲上耶。');
      L.say('mo', '把信燒掉。寫給神仙的信，都是用燒的。');
      L.n('你寫了一封信，上面寫著「雲來客棧想請雲中食仙前輩來比三道菜。我們贏了的話，想跟前輩換一把湯勺。」然後你把信放進灶裡燒了。煙直直地往上飄，飄進了雲裡。');
      if (G.partner && G.companions[G.partner]) L.push([G.partner, '比試那天，我替你顧火。']);
      L.p('不管他什麼時候來，這一桌都不能輸。');
      L.n('【雲中仙勺】過兩天，雲中食仙會在開店前上門比試料理，把練熟的菜準備好。沒有仙勺也能打守護靈，但敲不碎沙漏，這一年過完還是會重來。（雲中食仙的傳說記在主線任務卡上）');
      if (G.final && !Final.key('k4')) G.final.sxNext = G.day + 2;
    }
    return L;
  },
  // 贏了食仙的那一夜
  nightLines(k) {
    const L = Final._L(), X = { name: SHIXIAN_DUEL.name, look: SHIXIAN_DUEL.look };
    if (k !== 'k4') return L;
    L.n('打烊之後，食仙沒有走。他把那把湯勺擦了擦，放在你剛才端上來的空碗裡。');
    L.push([X, '願賭服輸。這把勺子跟了老夫三千年，今天輸給你了。']);
    L.p('沙漏的事，前輩一直都知道？');
    L.push([X, '仙人不入輪迴。你們每一輪做了什麼，老夫在雲上都看得見，' + finRounds() + '年，一年也沒漏。'],
      [X, '天規說，仙人不可以插手人間的事。所以老夫只能在旁邊看，等你們哪一年自己找到沙漏底下的那一位，再自己來找老夫賭。'],
      [X, '今天的菜，比老夫看過的每一年都好。……拿去吧。敲完記得洗，那是喝湯用的。']);
    L.n('食仙站起來要走，經過海若身邊的時候停了一下。');
    L.push([X, '守燈的丫頭。三百年前那碗粥，鹹了一點。']);
    L.hr('您那天說，要等一間灶夠熱的館子。');
    L.push([X, '嗯。就是這一間。我們兩個都沒有白等。'],
    ['narr', '他走出門口以後，停在屋頂上的那朵雲也跟著飄走了。']);
    L.n(Final.keyCount() >= 3 ? '【雲中仙勺】到手了。帶著它到碎裂迴廊的最深處。' : '【雲中仙勺】到手了。砂牆還沒過完；這一年沒走完的路，時砂、線索和仙勺都會帶到下一輪。');
    return L;
  },
  // ---------- 雲中食仙：只在最終主線裡上門（迴廊第四層見到拾光之後） ----------
  sxToday() {
    const F = Final.started() ? G.final : null;
    return !!(F && Final.open() && !F.done && !F.choose && Final.clue('c4') && !Final.key('k4') && F.sxNext != null && G.day >= F.sxNext && G.day < TOTAL_DAYS);
  },
  sxDuel(next) {
    UI.dialog([['narr', '一早，桃溪鎮上空的一朵雲停了下來，停在雲來客棧的屋頂上，不走了。']], () => Duel.start(next, SHIXIAN_DUEL));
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
      const got = ['「雲中仙勺」', `${sp.reward.money} 文`, `名聲 +${sp.reward.rep}`];
      if (sp.reward.recipe && State.learn(sp.reward.recipe)) got.push(`菜譜「${RECIPE[sp.reward.recipe].name}」`);
      lines.push(['narr', `（總分 ${D.sumMine} : ${D.sumTheirs}）獲得：${got.join('、')}`], [X, '勺子晚上再給你。老夫想在這裡吃一頓你們的晚飯。']);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('☁', `贏了雲中食仙 ${D.sumMine}:${D.sumTheirs}，拿到雲中仙勺`);
    } else {
      G.final.sxNext = G.day + SX_RETRY;
      lines.push(['narr', `（總分 ${D.sumMine} : ${D.sumTheirs}）`], ['narr', D.close ? `只差一點。食仙臨走前多嚐了一口你們的壓軸：「火候到了。」（${SX_RETRY} 天後他會再來）` : `食仙搖搖頭，回到屋頂那朵雲上去了。（${SX_RETRY} 天後他會再來）`]);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('☁', `輸給雲中食仙 ${D.sumMine}:${D.sumTheirs}`);
    }
    UI.closeModal();
    UI.dialog(lines, () => { UI.renderTop(); const cb = D.onDone; D.onDone = null; cb && cb(); });
  },
  // ---------- 打倒司歲之後：敲不敲碎沙漏 ----------
  chooseLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.push([S, '敲下去之前，有幾件事你得先知道。'],
      [S, '這個一直重來的世界，是靠這座沙漏撐著的。沙漏一碎，它就到這裡為止，不會再有下一輪了。'],
      [S, '大家會往前走，走進真正的明天。往後的日子只會過一次，會被記得，也會被忘記。'],
      [S, '你這幾輪攢下來的東西，也會跟著輪迴一起散掉，回不來了。'],
      [S, '你今天不敲也可以。那樣的話就再過一輪，沙漏會照樣翻過去，你們也會忘了今天的事。但是我不會忘，下一輪我一樣會去敲客棧的門。'],
      [S, '所以我再問你一次。{P}，你真的要讓這一切結束嗎？'],
      ['player', '（湯勺握在手裡很輕，可是我一時舉不起來。）']);
    L.n('海若把燈放在沙漏旁邊。燈光照在琉璃上，裡面的砂一粒一粒地亮著。');
    L.hr('如果敲碎了沙漏，我也會跟大家一樣開始忘記，這三百年的事會一點一點淡掉。不過那樣的話，我就不用再一個人記著了。');
    L.hr('如果再過一年，我會繼續記得所有的事，也會記得拾光。而且這一次，記得的人不只我一個了。');
    L.hr('不管是哪一邊，我都承受得住。你就選你想過的日子吧。');
    if (G.partner && G.companions[G.partner] && G.partner !== FINAL_HR) L.push([G.partner, '不管你選哪一邊，我都在。']);
    return L;
  },
  chooseHTML() {
    return `<div class="fin-choice"><h2>要敲碎輪迴沙漏嗎？</h2>
      <div class="fc-opt"><b>🥄 敲碎沙漏</b><ul>
        <li>這個一直重來的世界會毀滅，不會再有下一輪。</li>
        <li>每個人都會繼續往前走，進入真結局。</li>
        <li><b class="red">多周目的存檔會全部刪除：</b>目前的存檔、周目數，以及所有會帶到下一輪的東西（等級、能力、銀兩、道具、寶物、菜譜熟練、圖鑑……）。之後從新遊戲重新開始。</li>
        <li>會留下：結局畫廊、成就，以及這次的真結局紀錄。</li></ul></div>
      <div class="fc-opt"><b>⏳ 不敲碎</b><ul>
        <li>守護靈已經倒下，拾光重獲自由。輪迴會繼續：這一年在這裡結束，進入下一輪，東西照常帶過去。</li>
        <li>下一輪起，拾光會加入客棧；但大家都會忘記這一年發生的事。</li>
        <li>最終主線就此結束，之後不能再敲碎沙漏。</li></ul></div></div>`;
  },
  choose() {
    if (Final.choosing) return;
    Final.choosing = true;
    UI.dialog(Final.chooseLines(), () => Final.chooseModal());
  },
  chooseModal() {
    UI.modal(Final.chooseHTML(), [{ text: '🥄 敲碎沙漏', cls: 'primary', fn: () => Final.confirm('break') }, { text: '⏳ 不敲碎', fn: () => Final.confirm('spare') }], { noClose: true, wide: true });
  },
  confirm(mode) {
    const brk = mode === 'break';
    UI.modal(`<p>${brk ? '確定要敲碎沙漏嗎？<br><b class="red">多周目的存檔會全部刪除，無法復原。</b>' : '確定不敲碎沙漏嗎？<br>輪迴會繼續，拾光從下一輪起加入；<b>最終主線就此結束，之後不能再敲碎沙漏。</b>'}</p>`,
      [{ text: '再想想', fn: () => Final.chooseModal() }, { text: brk ? '敲碎' : '不敲碎', cls: 'primary', fn: () => Final.decide(mode) }], { noClose: true });
  },
  decide(mode) {
    const F = G.final;
    Final.choosing = false;
    F.choose = mode === 'break' ? 'breaking' : 'sparing';
    if (mode === 'break') return UI.dialog(Final.smashLines(), () => { F.choose = 'break'; F.done = true; if (G.dungeon) G.dungeon.flags.hourglassBroken = true; Final.after(); });
    UI.dialog(Final.spareLines(), () => { F.choose = 'spare'; F.spared = true; Final.after(); });
  },
  smashLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('你舉起那把湯勺。它在仙人手裡舀了三千年的湯，從來沒有在這座沙漏裡待過一天。你朝琉璃敲了下去。');
    L.n('「叮。」聲音很輕，像筷子碰到碗沿。一道裂紋從勺尖爬上去，爬過了' + finRounds() + '年。');
    L.n('沙漏碎了。可是砂沒有落下來，它們往上飄，像一場倒著下的雪。每一粒砂裡面都有一個日子，亮了一下就散了。');
    L.n('書庫盡頭那扇窗還亮著。拾光朝著那片光鞠了一個躬。');
    L.push([S, '謝謝你們看了這麼久。接下來的日子，我們想自己過。不過還是歡迎你們來吃飯。']);
    L.n('海若伸手接住一粒往上飄的砂。砂在她掌心亮了一下，散了。');
    L.hr('……剛才那一粒，是我娘出海的那一天。');
    L.hr('我記了三百年，現在我讓它走。以後這盞燈可以不用再為那一天點了。');
    L.n('（輪迴沙漏，碎了。）');
    return L;
  },
  spareLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('你把湯勺收回了懷裡。');
    L.n('拾光看了你很久，然後點了點頭。');
    L.push([S, '……嗯。'], [S, '這是你們選的日子，那我就繼續陪在你們身邊。'],
      [S, '沙漏翻過去以後，你們會忘了今天，也會忘了我。沒關係。'], [S, '我記得就好。我很會記得。']);
    L.hr('我也會記得。');
    L.push([S, '……妳願意？']);
    L.hr('歸墟裡的時光跟外面流得不一樣，所以以前的事我一直記得。往後的每一年，我都會記得你，也會記得今天的事。');
    L.hr('以後不用你一個人記了。我們兩個一起記。');
    L.push([S, '……嗯。一起記。']);
    L.n('最後一粒砂落了下來。沒有人去碰它，沙漏自己翻了過來。這一次，底下沒有人被壓回去。');
    return L;
  },
  // 抉擇之後：還在祕境裡就照常離開（離開時播結局）；不在祕境裡（例如讀檔）就直接播
  after() {
    if (typeof Explore !== 'undefined' && Explore.run) return Explore.close();
    Final.ending();
  },
  // 依最終主線的狀態播結局；沒有要播的回傳 false
  ending() {
    const F = Final.started() ? G.final : null; if (!F) return false;
    const mode = F.done && !F.shown ? 'good' : F.spared && !F.spareShown ? 'spare' : F.bad && !F.done && !F.spared && !F.badShown ? 'bad' : null;
    if (!mode) return false;
    if (mode === 'good') F.shown = true; else if (mode === 'spare') F.spareShown = true; else F.badShown = true;
    if (typeof Explore !== 'undefined') { Explore.run = null; Explore.floaters = []; Explore.parts = []; }
    try { Game.phase = 'ending'; UI.renderTop(); } catch (e) { Dbg.err(e); }
    UI.dialog(mode === 'good' ? Final.endLines() : mode === 'spare' ? Final.spareEndLines() : Final.badLines(), () => Final.finish(mode));
    return true;
  },
  // 真結局
  endLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('你們從裂痕裡走出來的時候，山腰上那道縫正在慢慢合起來。拾光走在最後面，走得很慢。');
    L.push([S, '等我一下。我是沙漏裡生出來的，沒有像人那樣一步一步學過走路，到現在還是走不太穩。']);
    L.n('回到客棧已經是深夜。沒有人去睡。所有人擠在大堂裡，盯著櫃檯上那只更漏。');
    L.say('lian', '子時……快到了。');
    L.n('十二月初十，子時。');
    L.n('什麼都沒有發生。');
    L.say('lubu', '……吾剛才眨了一下眼睛。有沒有錯過什麼？');
    L.say('mohui', '沒有。什麼都沒有發生。這是一千多年來的第一次。');
    L.say('zhongwan', '子時過了，日子還在往前走。這樣就走得到除夕，也走得到我一直在問的那個明天。');
    L.hr('我不用再替誰記著了。從今天起，大家都會記得，也都會忘記，就像普通人那樣。');
    L.hr('門口那盞燈，今晚其實可以熄了。可是我想留著它，以後給晚到的客人照路。');
    if (G.partner && G.companions[G.partner]) L.push([G.partner, '那說好了，明年的今天你要在，以後每一年都要在。'], ['player', '嗯。這一次，說了算數。']);
    L.n('天快亮的時候，門外傳來熟悉的腳步聲。');
    L.push(['uncle', '{P}，我回來了。……咦？怎麼全都醒著，還全都在哭？該不會是把我的本錢賠光了吧？'], ['uncle', '我才出門一年而已。']);
    L.p('叔父。你出門很多年了。');
    L.push(['uncle', '……胡說。行囊裡的乾糧都還沒吃完。'],
    ['player', '……先進來吧，叔父。湯還熱著，我慢慢跟你說。']);
    L.n('步千山退房的時候，在櫃檯上留了一張新畫的輿圖。桃溪鎮的旁邊多了一行小字：「這裡原本差了一步，現在已經補上了。」');
    L.push([S, '我想留下來。我是沙漏裡長出來的，還不太會當一個「會過日子的人」，不過我可以邊做邊學。'], [S, '我想先從過年開始學。我在沙漏底下看了一千多年，可是一次年也沒有過到。']);
    L.n('帳簿翻到了新的一頁。這一年過完以後還有下一年，而下一年會發生什麼事，連拾光也不知道。');
    L.n('雲來客棧，明天照常開門。');
    L.n('——　真結局・' + FINAL_NAME + '　——');
    return L;
  },
  // 壞結局：沒有仙勺，沙漏自己翻了過來
  badLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('砂開始往回流。你們沿著迴廊往外跑，身後的門一扇接一扇地關上。');
    L.n('跑出裂痕的時候，天已經亮了，可是亮起來的不是明天。山腰上的雪在往天上飄，桃樹把花一朵一朵收回了枝頭。');
    L.say('lian', '少掌櫃，我好像……忘了一件很重要的事……');
    L.n('她的話沒有說完，就像被誰輕輕擦掉了。');
    L.hr('……沙漏又翻過去了。這三百年來我看過這麼多次，到現在還是不習慣。');
    L.push([S, '沒關係。我替你們記著。'], [S, '下一輪，等我叫你。到時候記得帶湯勺。']);
    L.hr('我也會記得。到時候我會提醒你帶湯勺的。');
    L.n('——　假結局・輪迴終結？　——');
    return L;
  },
  // 結局「沙漏之內」：選擇不敲碎沙漏
  spareEndLines() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('你們從裂痕裡走出來的時候，山腰上的雪正往天上飄，桃樹把花一朵一朵收回了枝頭。這一年，要翻過去了。');
    L.say('lian', '少掌櫃，我好像……忘了一件很重要的事……');
    L.n('她的話沒有說完，就像被誰輕輕擦掉了。');
    L.push([S, '沒關係。我替你們記著。'], [S, '一月初一，我會去敲門。到時候，你們再認識我一次就好。']);
    L.n('海若提著燈走在最後面。整條山路上，只有她和拾光的影子沒有變淡。');
    L.hr('明年在燈塔上，我會先數一數日子。等我上岸那天，再跟你說「好久不見」。');
    L.push([S, '嗯。到時候換我說「初次見面」以外的話。']);
    L.n('——　假結局・輪迴終結？　——');
    return L;
  },
  // 選擇不敲碎之後的每一輪第一天：拾光來應徵（大家都不記得他）
  // v30l：第一次說「初次見面」；之後每一輪照第幾次往上數（大家不記得，拾光記得）
  joinLines() {
    if (G.final && G.final.broken) return Final.newWorldJoin();
    const L = Final._L(), S = FINAL_MATE, n = Math.max(1, (G.final && G.final.n) || 1), N = finCN(n);
    L.n('一月初一。你剛掛好招牌，門口站著一個砂金色頭髮的人，看不出年紀，腳邊沒有影子。');
    L.push([S, '初次見面。我叫拾光。']);
    if (n === 1) {
      L.push([S, '請問，這裡缺人嗎？擦桌子、端菜、算帳、打架，我都會一點。']);
      L.p('……我們見過嗎？');
      L.push([S, '沒有。這是第一次。……對你們來說是。']);
      L.say('lian', '好奇怪。我總覺得雲伯回來的那一頓飯，桌上該多擺一副碗筷，而且那一副是給你的。');
      L.push([S, '……說好的事，我會做到。']);
      L.p('說好的？跟誰？');
      L.push([S, '跟一個已經忘記的人。不要緊，我記得就好。']);
    } else {
      L.n(`（這是拾光第${N}次說「初次見面」。${n === 2 ? '上一次，你們不記得了。' : '前面那幾次，你們都不記得了。'}）`);
      if (n === 2) {
        L.push([S, '……這句話說第二次，比第一次順口一點。']);
        L.p('什麼第二次？');
        L.push([S, '沒什麼。請問，這裡缺人嗎？擦桌子、端菜、算帳、打架，我都會一點。']);
      } else if (n === 3) {
        L.push([S, '請問，這裡缺人嗎？擦桌子、端菜、算帳、打架，我都會一點。'], [S, '……你接下來會問「我們見過嗎」。']);
        L.p('……我們見過嗎？');
        L.push([S, '你看。第三次了，每一次都一樣。我不討厭。']);
      } else if (n < 10) {
        L.push([S, `第${N}次了。我已經知道，阿蓮會在我說完第三句話之後請我喝茶。`]);
        L.say('lian', '……要不要先進來喝杯茶？外面冷。');
        L.push([S, '要。謝謝。……每一次都是這杯茶最好喝。']);
      } else {
        L.push([S, `第${N}次的初次見面。我數得很清楚，一次都沒有少。`], [S, '每一次，你們都還是讓我進門。所以我一直數下去。']);
      }
      L.say('lian', '好奇怪。我總覺得雲伯回來的那一頓飯，桌上該多擺一副碗筷，而且那一副是給你的。');
      L.push([S, '說好的事，我會做到。']);
    }
    L.n('沙漏之心「拾光」加入了！（品級：絕世）');
    return L;
  },
  // 真結局之後再開一輪＝新的平行世界，所有人（包括拾光）都從零開始，沒有人記得以前的事（作者 2026-12-13 第 53 題）
  newWorldJoin() {
    const L = Final._L(), S = FINAL_MATE;
    L.n('一月初一。你剛掛好招牌，門口站著一個砂金色頭髮的人，看不出年紀，腳邊沒有影子。');
    L.push([S, '初次見面。我叫拾光。'], [S, '請問，這裡缺人嗎？擦桌子、端菜、算帳、打架，我都會一點。']);
    L.p('你是從哪裡來的？');
    L.push([S, '我也說不太清楚。醒過來的時候，我就站在鎮口了，只知道要往有燈的地方走。']);
    L.say('lian', '外面冷，先進來喝杯茶吧。');
    L.push([S, '……謝謝。這杯茶很好喝。']);
    L.n('沙漏之心「拾光」加入了！（品級：絕世）');
    return L;
  },
  // 等畫面上沒有對話、視窗，回到準備階段時才播拾光上門
  joinWhenFree() {
    if (Final._joining || typeof document === 'undefined') return;
    Final._joining = true;
    const busy = () => document.querySelector('#dialog.show') || document.querySelector('#modal.show') || document.querySelector('#overlay.show') || (typeof Game !== 'undefined' && Game.phase !== 'prep');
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
    const hr = hc ? `<li><img class="pt small" src="${safe(() => portraitURL(LOOKS[FINAL_HR], 3), '')}" alt=""><div><b>海若</b> <span class="ep-tier">${rel(FINAL_HR) || '守燈人'}</span> ${UI.hearts(hc.aff, hc.affx || 0)}<br>記了三百多年的守燈人，開始學著忘記。門口那盞燈她沒有熄，說往後是給晚到的客人點的。</div></li>` : '';
    const mains = safe(() => QUESTS.filter(q => q.kind === 'main').map(q => { const r = q.result() || 'fail'; return `<li><b>${q.name}</b> <span class="q-st done ${r}">${RESULT_NAME[r] || r}</span></li>`; }).join(''), '');
    return `<div class="fin-report">
      <div class="end-rank">真結局</div><div class="title-logo">${FINAL_NAME}</div>
      <div class="end-story">✦ 輪迴沙漏已碎 ✦</div>
      <table class="fin-tab">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>
      <div class="fin-col"><b>萬象之卷</b>${colHTML}</div>
      <p class="fin-text">「現實」那一邊的人太喜歡這間客棧，捨不得它結束。這個願望落進來，結成了輪迴沙漏：一年流完，守護靈就把它翻過來，一共翻了${finRounds()}次。<br>每翻一次，守護靈就強一點；可是那些翻不掉的心意，也在沙漏底下沉成了拾光。<br>你把這裡的一切都看完之後，沙漏的砂快要流盡，拾光才喊得出聲音。三道時砂開路，一把不在輪迴裡的湯勺，敲碎了它。<br>從今以後，客棧裡的事只會發生一次。</p>
      ${mains ? `<h3>四條主線</h3><ul class="fin-mains">${mains}</ul>` : ''}
      <h3>留在客棧裡的人</h3><ul class="epilogues"><li><img class="pt small" src="${safe(() => portraitURL(LOOKS[FINAL_MATE], 3), '')}" alt=""><div><b>拾光</b> <span class="ep-tier">沙漏之心</span><br>他留了下來，說要先從過年開始學。還有一千多年份的「第一次」要補。</div></li>${hr}${mates}</ul>
    </div>`;
  },
  badHTML() {
    const ks = FINAL_KEYS.filter(e => Final.key(e.k)).map(e => e.name).join('、') || '——';
    return `<div class="fin-report">
      <div class="end-rank">壞結局</div><div class="title-logo">沙漏翻轉</div>
      <div class="end-story">輪迴繼續</div>
      <p class="fin-text">你們打倒了守護靈，可是沙漏是「現實」的願望做的，這個世界的東西傷不了它。最後一粒砂落下，它自己翻了過來。<br>這一年被翻掉了。大家不會記得，可是拾光會。<br>能叫停沙漏的只有不在輪迴裡的東西：迴廊第四層見到拾光之後，雲中食仙會上門比試料理；贏了拿到「雲中仙勺」，再到最深處一次。</p>
      <table class="fin-tab"><tr><th>帶到下一輪</th><td>${ks}；迴廊的線索與去過的層數</td></tr></table>
    </div>`;
  },
  spareHTML() {
    return `<div class="fin-report">
      <div class="end-rank">結局</div><div class="title-logo">沙漏之內</div>
      <div class="end-story">輪迴繼續・拾光同行</div>
      <p class="fin-text">守護靈「司歲」交差卸任了，可是你沒有敲碎沙漏。最後一粒砂落下，沙漏自己翻了過來；這一次，底下沒有人被壓回去。<br>大家會忘記這一年，也會忘記拾光。拾光全都記得。他說，因為尊重你們的選擇，所以會繼續陪在你們身邊。<br>從下一輪起，拾光每一年都會來客棧應徵。最終主線到這裡結束，之後不會再有求救的聲音。</p>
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
    const html = good ? Final.reportHTML() : mode === 'spare' ? Final.spareHTML() : Final.badHTML();
    try { if (typeof Achv !== 'undefined' && Achv.check) Achv.check(true); } catch (e) { Dbg.err(e); }
    try { State.clearSave(); } catch (e) { Dbg.err(e); }
    if (good) {
      try { localStorage.setItem(FINAL_KEY, JSON.stringify({ v: 4, name: G.playerName, gender: G.gender, cycles: typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1, t: Date.now(), html })); } catch (e) { Dbg.err(e); }
      Final.wipe();
    } else {
      try { const EV = Chronicle.evaluate(); if (typeof Cycle !== 'undefined') Cycle.recordClear(EV, false); } catch (e) { Dbg.err(e); }
    }
    try { if (typeof Regret !== 'undefined') Regret.clear(); } catch (e) { Dbg.err(e); }
    Final.showReport(html, mode);
  },
  showReport(html, mode) {
    const ov = document.getElementById('overlay'); if (!ov) return;
    const foot = mode === 'good' ? '輪迴已破。多周目的存檔已經刪除；回到主畫面後，從新遊戲重新開始。結局畫廊、成就和這份真結局紀錄都還在。'
      : mode === 'spare' ? '回到主畫面後開始下一輪：東西照常帶著，拾光會在第一天早上來應徵。最終主線已經結束。'
      : mode === 'bad' ? '回到主畫面後開始下一輪；時砂、線索和仙勺都帶著。' : '';
    ov.innerHTML = `<div class="title-screen ending fin30"><div class="title-box wide">${html}
      <div class="title-btns"><button class="btn big primary" data-final="${mode ? 'home' : 'close'}">${mode ? '回到主畫面' : '闔上'}</button></div>
      ${foot ? `<div class="title-foot">${foot}</div>` : ''}</div></div>`;
    ov.classList.add('show');
  },
  home() { try { location.reload(); } catch (e) { Dbg.err(e); } },
  // 任務卡：做到哪一步才看得到下一步
  steps() {
    const K = Final.key, C = Final.clue, F = G.final, done = !!F.done, st = F.stage || 'open';
    const S = [
      ['照常營業：客棧裡出現別的時空的殘影', st !== 'echo', '營業兩天；第三天早上會有一位從沒見過的客人來住店'],
      ['向住店的輿圖師步千山打聽', st === 'open', '按這張任務卡上的「向步千山打聽」（營業和探索中不能按）'],
      ['夜間祕境「碎裂迴廊」第一層：查看往上流的砂牆', C('c1') || K('k1'), '夜晚外出探索，清單最後一個地點；在第一層探索到第二次（迴廊與砂衛很凶險，建議召齊主力幫手、備好自釀靈藥再深入）'],
      ['到熔岩深淵打倒「砂衛・昨日」，拿到昨日之砂', K('k1'), '後山礦坑第五層「熔岩深淵」，一進去探索就會遇到'],
      ['迴廊第二層「不散的宴席」：找到那個空位', C('c2') || K('k2'), '在第二層探索到第二次'],
      ['到倒影城打倒「砂衛・此刻」，拿到此刻之砂', K('k2'), '鏡淵第二層「倒影城」，一進去探索就會遇到'],
      ['迴廊第三層「無字的書庫」：看書庫盡頭的窗', C('c3') || K('k3'), '在第三層探索到第二次'],
      ['到青丘祭壇打倒「砂衛・來日」，拿到來日之砂', K('k3'), '狐仙古林第五層「青丘祭壇」，一進去探索就會遇到'],
      ['迴廊第四層「沒有人的客棧」：見到拾光', C('c4') || K('k4'), '在第四層探索到第二次'],
      ['迎戰上門的雲中食仙（料理對決），拿到雲中仙勺', K('k4'), `見到拾光的隔天早上燒信邀請，再過兩天食仙會在開店前上門${F.sxNext && !K('k4') && G.day < F.sxNext ? `（約在${State.dateStr(F.sxNext)}）` : ''}。練熟的菜（熟練 90 以上）加分、手生的（不到 50）扣分；輸了 ${SX_RETRY} 天後再來。仙勺拿到之後會帶到下一輪`],
      ['帶著仙勺到最深處打倒守護靈「司歲」，決定要不要敲碎沙漏', done || !!F.choose, '迴廊可以直接從去過的最深一層（最多第四層）進去。司歲每四回合「翻轉」一次，生命剩一半時會重創全隊。打倒之後要選：敲碎（真結局，多周目存檔全部刪除）或不敲碎（輪迴繼續，拾光加入，最終主線結束）。沒有仙勺也能打，但打贏之後沙漏會自己翻過來：壞結局，這一年直接重來'],
    ];
    let shown = true;
    return S.map(([t, d, h]) => { const vis = shown; if (!d) shown = false; return { t: vis ? t : '？？？', d, h: vis ? h : '', vis }; });
  },
  questHTML() {
    if (!Final.started()) return '';
    const F = G.final;
    if (F.broken) return `<div class="quest main done"><div class="q-head"><div class="q-title"><b>${FINAL_NAME}</b><span class="q-st done best">圓滿</span><small>輪迴沙漏已碎</small></div></div><div class="sub">這一年過完，還有下一年。下一年的事，誰也不知道。</div>${Final.legendHTML()}</div>`;
    if (F.spared) return `<div class="quest main done"><div class="q-head"><div class="q-title"><b>${FINAL_NAME}</b><span class="q-st done good">已結束</span><small>結局・沙漏之內</small></div></div><div class="sub">你選擇不敲碎沙漏。守護靈已經交差卸任，拾光自由了；輪迴照舊，他每一輪都會來客棧應徵；海若也記得他。最終主線不會再開始。</div>${Final.legendHTML()}</div>`;
    const done = !!F.done, keys = FINAL_KEYS.map(e => `<span class="fin-key ${Final.key(e.k) ? 'on' : ''}">${e.item ? '🥄' : '⏳'} ${Final.key(e.k) ? e.name : '？？？'}</span>`).join('');
    const ask = F.stage === 'guest' ? '<div class="fin-ask"><button class="btn primary" data-final="ask">向步千山打聽</button></div>' : '';
    return `<div class="quest main ${done ? 'done' : 'open'}"><div class="q-head"><div class="q-title"><b>${FINAL_NAME}</b><span class="q-st ${done ? 'done best' : 'open'}">${done ? '圓滿' : '最終主線'}</span><small>打倒守護靈之後，敲不敲碎沙漏由你決定</small></div></div>
      <div class="sub">「……你聽得到我的聲音嗎……救救我……」<br>${keys}</div>${ask}
      <ul class="q-steps">${Final.steps().map(s => `<li class="${s.d ? 'ok' : ''}"><i>${s.d ? '✓' : '○'}</i>${s.t}${!s.d && s.h ? `<small>${s.h}</small>` : ''}</li>`).join('')}</ul>${Final.legendHTML()}</div>`;
  },
  // 雲中食仙的傳說：見到拾光的隔天早上聽過之後，任務卡上可以展開來看
  legendHTML() {
    if (!Final.clue('c4') && !Final.key('k4') && !Final.sealed()) return '';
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
      const reach = (G.dungeon.reach && G.dungeon.reach.jie) || 0, fi = Math.min(reach - 1, 3);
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
  // 殘影不算進圖鑑的數量
  if (typeof Bestiary !== 'undefined' && Bestiary.killed) Bestiary.killed = function () { const B = (G && G.bestiary) || {}; return Object.keys(B).filter(k => !/^echo_/.test(k) && ENEMIES[k] && B[k].k > 0).length; };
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
      // 萬象之卷收齊：慶祝視窗，按下確定之後有人求救
      if (Final.ready()) {
        G.final = { stage: 'echo', day: G.day, keys: {}, clues: {}, q: [] }; Final.sync();
        Final.gh.next = 10;
        return UI.modal(Final.celebrateHTML(), [{ text: '確定', cls: 'primary', fn: () => UI.dialog(Final.voiceLines(), go) }], { noClose: true });
      }
      const F = Final.started() ? G.final : null;
      // 選擇不敲碎沙漏之後的每一輪：拾光第一天早上來應徵（等新一輪開頭的對話都播完再上門）
      if (F && (F.spared || F.broken)) {
        const out = go();
        if (COMPANIONS[FINAL_MATE] && !G.companions[FINAL_MATE]) Final.joinWhenFree();
        return out;
      }
      // 打倒司歲之後還沒做決定（例如中途重新整理）：先決定
      if (F && F.choose && !F.done && !F.spared) { F.choose = 'pending'; return Final.choose(); }
      if (F && !F.done) {
        if (F.carried && !F.told && !((F.fake || 0) > 0)) {   // 假結局之後的輪迴由 v52saga 處理（拾光晚一點才上門）
          F.told = true; F.day = G.day;
          const st = F.stage || 'open', ks = FINAL_KEYS.filter(e => Final.key(e.k)).map(e => e.name);
          const sx = st === 'open' && Final.clue('c4') && !Final.key('k4');
          if (sx) F.sxNext = G.day + 3;
          const lines = [['narr', '一月初一。你剛掛好招牌，那個聲音就來了。'], [FINAL_VOICE, '……這一輪，你還聽得到我嗎？']];
          // 海若記得上一輪的事：主線還沒走完的話，新的一輪第一天她就上門
          if (st !== 'echo' && Final.hrNeed()) { const H = Final._L(); H.n('不久，門口飄來一股燈油的味道。'); H.hr('{P}，以前的事你都忘了，可是我還記得。所以這一次，我比以前早一點來找你們。'); H.n('守燈人海若加入了！'); lines.push(...H); Final.hrJoin(); }
          lines.push(['narr', `【最終主線「${FINAL_NAME}」】${st === 'open' ? '夜間祕境「碎裂迴廊」已開放' : st === 'guest' ? '步千山還住在店裡，可以向他打聽' : '照常營業，過兩天會有客人上門'}${ks.length ? `；上一輪拿到的${ks.join('、')}和線索都還在` : ''}${sx ? `。雲中食仙約在${State.dateStr(F.sxNext)}開店前上門比試料理` : ''}。`]);
          return UI.dialog(lines, go);
        }
        if (F.stage === 'echo') {
          const d = G.day - (F.day || 0);
          if (d >= 2) { F.stage = 'guest'; return UI.dialog(Final.hrEnsure(Final.guestLines()), go); }
          if (d >= 1 && !F.seen) { F.seen = true; const lines = Final.echoLines(); Final.hrJoin(); return UI.dialog(lines, go); }
        }
        const q = F.q || [];
        if (Final.open() && q.length) { const lines = []; while (q.length) lines.push(...Final.morning(q.shift())); if (lines.length) return UI.dialog(Final.hrEnsure(lines), go); }
      }
      return go();
    }, Game);
    // 夜晚：料理對決當天，食仙留下來說話
    const tn0 = Layers.below('Game.toNight', 'v30final', Game);
    Layers.add('Game.toNight', 'v30final', function () {
      if (Final.started() && G.final.night) { const k = G.final.night; G.final.night = null; return UI.dialog(Final.nightLines(k), () => tn0.apply(this, arguments)); }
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
          if (box && F && Final.open() && Final.clue('c4') && !Final.key('k4') && !F.done && !F.choose && F.sxNext != null) {
            box.insertAdjacentHTML('beforeend', Final.sxToday() ? '<div class="warn">☁ 雲中食仙今天會在開店前上門比試料理（賭注：雲中仙勺）。</div>'
              : G.day < F.sxNext && F.sxNext < TOTAL_DAYS ? `<div class="duel-intel none">☁ 雲中食仙約在${State.dateStr(F.sxNext)}開店前上門。練熟的菜（熟練 90 以上）加分，手生的（不到 50）扣分。</div>` : '');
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
        { t: '想喝妳熬了三個時辰的那鍋高湯。', aff: 3, re: [['lian', '那我現在就去泡大骨。'], ['lian', '原來少掌櫃有在喝。我還以為都進了鐵山大哥的肚子。']] },
        { t: '妳拿手的就好。', aff: 1, re: [['lian', '我拿手的有四十幾道呢。'], ['lian', '算了，我自己挑。總比「都好」強一點。']] },
        { t: '都好。', aff: -3, re: [['lian', '……那明天就白飯配鹽。反正都好嘛。']] },
      ] },
    { say: [['lian', '料酒又少了。我在瓶子上畫了線，今天一看，少了兩指。'], ['lian', '少掌櫃，你說我要不要跟鐵山大哥講？']],
      opts: [
        { t: '我去跟他說一聲。', aff: 1, re: [['lian', '那你說得委婉一點。不然他又要說，他是在替我試味道。']] },
        { t: '才一點料酒，不用計較吧。', aff: -3, re: [['lian', '那是醉雞的酒。'], ['lian', '……下次醉雞要是沒有酒味，客人問起來，少掌櫃就自己去解釋。']] },
        { t: '換個瓶子，貼張「醋」字。', aff: 3, re: [['lian', '噗。'], ['lian', '這個好。他上次不小心喝到一口醋，臉皺了一整個下午。']] },
      ] },
    { say: [['lian', '我試做了桃花糕，花瓣是青苗給的。'], ['lian', '少掌櫃嚐嚐，哪裡不好要老實說。']],
      opts: [
        { t: '外頭鋪子賣的比較甜。', aff: -3, re: [['lian', '外頭那一家，糖放的是我的三倍。'], ['lian', '少掌櫃喜歡那種的話，明天阿蓮替你去買一盒，以後就不做了。']] },
        { t: '甜得剛好，花香最後才出來。', aff: 3, re: [['lian', '對！花瓣是出籠前才撒的！'], ['lian', '少掌櫃的舌頭越來越靈了。再給你一塊。']] },
        { t: '好吃。', aff: 1, re: [['lian', '就兩個字呀。'], ['lian', '……好吧，好吃就好。']] },
      ] },
  ],

  // ---------- 蘇嵐 ----------
  qing: [
    { say: [['qing', '{P}！從灶房到最遠那桌，我今天只用了兩息半！'], ['qing', '你有沒有看到？']],
      opts: [
        { t: '很好，別撞到客人就行。', aff: 1, re: [['qing', '我才不會撞……好啦，昨天撞到一個。就一個！']] },
        { t: '看到了，湯面一點都沒晃。', aff: 3, re: [['qing', '你真的有在看！'], ['qing', '嘿嘿，明天我要跑進兩息！']] },
        { t: '跑那麼快，急著下工吧？', aff: -3, re: [['qing', '我那是在練身法！'], ['qing', '哼，下回你點的菜，我最後一個送。']] },
      ] },
    { say: [['qing', '今天有個客人把辣椒一根一根挑出來，排在桌邊。'], ['qing', '整整齊齊一排！我差點拔劍。']],
      opts: [
        { t: '辛苦了，晚上給{妳|你}多加一勺辣。', aff: 3, re: [['qing', '真的？兩勺！'], ['qing', '……一勺半也行。']] },
        { t: '為了辣椒拔劍，不丟人嗎？', aff: -3, re: [['qing', '我又沒真的拔！'], ['qing', '你跟我師兄一樣，就只會說我。']] },
        { t: '客人愛怎麼吃就怎麼吃。', aff: 1, re: [['qing', '我知道啦，又沒真的拔。'], ['qing', '只是摸了一下劍柄而已。']] },
      ] },
    { say: [['qing', '明天天一亮，我要在屋頂練新招。'], ['qing', '你要不要來看？']],
      opts: [
        { t: '瓦片踩破了，錢算誰的？', aff: -3, re: [['qing', '……我踩得很輕。'], ['qing', '好啦，那我去後院練。不吵{P}算帳。']] },
        { t: '起得來的話就去。', aff: 1, re: [['qing', '你每次都這麼說，每次都起不來。']] },
        { t: '去，我帶兩個饅頭上去。', aff: 3, re: [['qing', '帶三個！練完劍最餓了。'], ['qing', '說好了，不准遲到！']] },
      ] },
  ],

  // ---------- 白墨 ----------
  mo: [
    { say: [['mo', '掌櫃，今日的進貨單是您寫的？'], ['mo', '「豬肉」這兩個字，在下認了半炷香，才確定寫的不是「雞肉」。']],
      opts: [
        { t: '那就勞煩{妳|你}，每天教我十個字。', aff: 3, re: [['mo', '孺子可教！'], ['mo', '咳，失禮了。在下的意思是，明天卯時請帶紙筆過來。']] },
        { t: '字能看就行，又不考狀元。', aff: -3, re: [['mo', '……是。不考狀元。'], ['mo', '在下去對帳了。']] },
        { t: '認得出來就好。', aff: 1, re: [['mo', '在下是認得出來，可是肉販認不出來。'], ['mo', '今天早上送來的是雞。']] },
      ] },
    { say: [['mo', '今日帳上多了一枚前朝的銅錢。'], ['mo', '客人說身上只剩這個。在下自己墊了三文，把它換了下來。']],
      opts: [
        { t: '下回先問我一聲。', aff: 1, re: [['mo', '是。在下一時手快，沒有先問。']] },
        { t: '錢我補給{妳|你}，銅錢{妳|你}留著。', aff: 3, re: [['mo', '這……那在下就不推辭了。'], ['mo', '在下替它寫一張籤條，就寫「某年某月，換了一碗麵」。']] },
        { t: '一枚舊錢換三文，虧了。', aff: -3, re: [['mo', '是，虧了三文。'], ['mo', '這三文算在下自己的，掌櫃不用放在心上。']] },
      ] },
    { say: [['mo', '在下替新菜取了個名字，叫「金玉滿堂」。'], ['mo', '……其實就是玉米炒蛋。']],
      opts: [
        { t: '玉米炒蛋就叫玉米炒蛋。', aff: -3, re: [['mo', '……是，在下這就劃掉。'], ['mo', '風雅這兩個字，在這間客棧裡果然不值錢。']] },
        { t: '客人看得懂就行。', aff: 1, re: [['mo', '在下已經在底下補了一行小字，寫著「玉米、雞蛋」。']] },
        { t: '好名字，價錢能多收兩文。', aff: 3, re: [['mo', '在下也是這麼想的！'], ['mo', '讀書人總算有一回，替客棧賺到了錢。']] },
      ] },
  ],

  // ---------- 青苗 ----------
  miao: [
    { say: [['miao', '少掌櫃，我把一枚銅板種在土裡了！'], ['miao', '要澆多少水，才會長出很多銅板呀？']],
      opts: [
        { t: '我陪妳一起澆，看它長不長。', aff: 3, re: [['miao', '好！'], ['miao', '長出來的話，第一枚給你！']] },
        { t: '銅板不會長，挖出來吧。', aff: 1, re: [['miao', '咦——真的嗎？'], ['miao', '那我再等三天。要是三天都沒長，我就挖出來。']] },
        { t: '那枚銅板，是我錢匣裡的吧？', aff: -3, re: [['miao', '……我挖出來還你就是了。'], ['miao', '小氣鬼。']] },
      ] },
    { say: [['miao', '今天的青菜跟我說，它們不想被吃掉。'], ['miao', '怎麼辦？']],
      opts: [
        { t: '那今天先吃蘿蔔好了。', aff: 1, re: [['miao', '蘿蔔說它也不要！'], ['miao', '……好啦，蘿蔔最胖，先吃蘿蔔。']] },
        { t: '菜種出來，就是要吃的。', aff: -3, re: [['miao', '……'], ['miao', '我也是從土裡長出來的呀。']] },
        { t: '那吃之前，我們跟它說謝謝。', aff: 3, re: [['miao', '嗯！阿蓮姊姊切菜的時候，我都有說喔。'], ['miao', '它們說，被吃得乾乾淨淨，就不生氣了。']] },
      ] },
    { say: [['miao', '你看你看！我今天長高了一片葉子那麼多！']],
      opts: [
        { t: '一片葉子？看不出來。', aff: -3, re: [['miao', '有啦！'], ['miao', '你們人類的眼睛，真的很不好用。']] },
        { t: '真的，我在門框上替妳畫一道。', aff: 3, re: [['miao', '要寫日子喔！'], ['miao', '明年，我要長到你的肩膀那裡。']] },
        { t: '嗯，有長。', aff: 1, re: [['miao', '你根本沒看。'], ['miao', '……算了，有說就好。']] },
      ] },
  ],

  // ---------- 鐵山 ----------
  shan: [
    { say: [['shan', '小掌櫃，跟你說件事。'], ['shan', '俺今天擦桌子，手勁大了點。三號桌……擦出一個坑。']],
      opts: [
        { t: '下回輕點就是了。', aff: 1, re: [['shan', '俺曉得。已經拿砂紙磨了半個時辰了。']] },
        { t: '沒關係，那個坑正好放醋碟。', aff: 3, re: [['shan', '哈哈哈！還是小掌櫃腦子活。'], ['shan', '俺再拿砂紙磨圓些，別讓碟子晃。']] },
        { t: '桌子錢，從你月俸裡扣。', aff: -3, re: [['shan', '……扣就扣。'], ['shan', '俺擦三遍，不過是想擦乾淨點。']] },
      ] },
    { say: [['shan', '小掌櫃，喝一杯？'], ['shan', '這壺是俺自己掏錢買的，不是酒窖裡的。']],
      opts: [
        { t: '好，我去切盤滷牛肉。', aff: 3, re: [['shan', '好！有酒有肉！'], ['shan', '今晚俺跟你說說，當年走鏢撞上黑熊那回。']] },
        { t: '那酒窖少的，又是誰喝的？', aff: -3, re: [['shan', '俺好心請你喝酒，你倒審起俺來了。'], ['shan', '罷了，俺自己喝。']] },
        { t: '一杯就好，明天還要開店。', aff: 1, re: [['shan', '一杯就一杯。'], ['shan', '……俺倒滿一點。']] },
      ] },
    { say: [['shan', '走鏢那會兒，俺一頓吃十個饅頭。'], ['shan', '今天只吃了六個。小掌櫃，俺是不是老了？']],
      opts: [
        { t: '老了就少吃點，省米。', aff: -3, re: [['shan', '小掌櫃這張嘴，比當年的山賊還狠。']] },
        { t: '六個也夠多了。', aff: 1, re: [['shan', '夠是夠。就是心裡不服氣。']] },
        { t: '是阿蓮的饅頭做得比較大。', aff: 3, re: [['shan', '真的？'], ['shan', '俺就說嘛！俺還能再扛二十年！']] },
      ] },
  ],

  // ---------- 胡九娘 ----------
  jiu: [
    { say: [['jiu', '那桌書生盯著我看了半個時辰，菜都涼了。'], ['jiu', '菜涼了，他只好多點了兩壺熱茶。小掌櫃，你打算怎麼謝我？']],
      opts: [
        { t: '今晚的酒，我請。', aff: 3, re: [['jiu', '呵，上道。'], ['jiu', '酒要溫過的。杯子拿兩只來。']] },
        { t: '下回別害客人把菜放涼。', aff: -3, re: [['jiu', '好心當成驢肝肺。'], ['jiu', '小掌櫃，你這張嘴，不討狐狸喜歡。']] },
        { t: '多謝九娘。', aff: 1, re: [['jiu', '就一句？'], ['jiu', '罷了，你們人類的謝禮，我先記在帳上。']] },
      ] },
    { say: [['jiu', '小掌櫃，替我梳個頭？']],
      opts: [
        { t: '我手笨，請阿蓮來吧。', aff: 1, re: [['jiu', '沒趣。'], ['jiu', '……罷了，逗你的。']] },
        { t: '梳歪了，可不能怪我。', aff: 3, re: [['jiu', '歪了，我就頂著歪的下樓。'], ['jiu', '讓客人都瞧瞧，是誰梳的。']] },
        { t: '妳五百歲了，還要人梳頭？', aff: -3, re: [['jiu', '小掌櫃。姑娘家的歲數，你提一次，我就扣你一壺酒。'], ['jiu', '狐狸是會記仇的，而且一記就是五百年。']] },
      ] },
    { say: [['jiu', '今晚月色不錯。'], ['jiu', '小掌櫃，上屋頂陪我坐坐？']],
      opts: [
        { t: '月亮天天有，我還要算帳。', aff: -3, re: [['jiu', '呵。月亮天天有，小掌櫃可不一定。'], ['jiu', '算你的帳去吧。']] },
        { t: '坐一會兒就下來，明早要開店。', aff: 1, re: [['jiu', '你們人類，連賞月都要算時辰。']] },
        { t: '好，我帶件披風上去。', aff: 3, re: [['jiu', '狐狸不怕冷。'], ['jiu', '……不過你帶了，我就披著。']] },
      ] },
  ],

  // ---------- 姜鐵兒 ----------
  tie: [
    { say: [['tie', '少掌櫃！你的菜刀我重新開過鋒了，吹根頭髮上去就斷！'], ['tie', '要不要試試？']],
      opts: [
        { t: '好，拔一根我的試試。', aff: 3, re: [['tie', '你真的拔啊！'], ['tie', '看！斷了！嘿嘿，我就說吧！']] },
        { t: '謝了，我先收好。', aff: 1, re: [['tie', '收好喔，別拿去剁骨頭。剁骨頭的，我另外打一把給你。']] },
        { t: '我那把舊刀，用得好好的。', aff: -3, re: [['tie', '好好的？刃都捲了！'], ['tie', '……算了，你愛用就用吧。哼。']] },
      ] },
    { say: [['tie', '今天的辣椒一點都不辣！'], ['tie', '少掌櫃，我想在後院種火鳳椒，好不好？']],
      opts: [
        { t: '火鳳椒那麼貴，種了誰吃？', aff: -3, re: [['tie', '我吃啊！'], ['tie', '……算了，當我沒說。']] },
        { t: '好，我去跟青苗要塊地。', aff: 3, re: [['tie', '太好了！'], ['tie', '收成那天我炒一大鍋，辣哭你！']] },
        { t: '問問青苗肯不肯。', aff: 1, re: [['tie', '青苗說火鳳椒很凶。'], ['tie', '……我去求她！']] },
      ] },
    { say: [['tie', '鎮上的大嬸說，姑娘家不該整天掄錘。'], ['tie', '少掌櫃，你也覺得我該去學繡花嗎？']],
      opts: [
        { t: '想學就學，不想就別學。', aff: 1, re: [['tie', '嗯……那我不學！']] },
        { t: '學學也好，比較像姑娘家。', aff: -3, re: [['tie', '……'], ['tie', '我去打鐵了。今晚可能會比較吵。']] },
        { t: '妳打的鍋，全鎮都搶著要。', aff: 3, re: [['tie', '對吧！'], ['tie', '繡花針那麼細，我一捏就斷了。還是掄錘好！']] },
      ] },
  ],

  // ---------- 玄塵 ----------
  xuan: [
    { say: [['xuan', '少掌櫃，貧道替你算一卦？不準不要錢。'], ['xuan', '準的話，給一個饅頭就好。']],
      opts: [
        { t: '上回{妳|你}算大吉，結果下了一天雨。', aff: -3, re: [['xuan', '那、那是因為天意很難算準！'], ['xuan', '……貧道去後院畫符了。不用來找貧道。']] },
        { t: '算吧，算明天生意如何。', aff: 3, re: [['xuan', '貧道看看……大吉！客似雲來！'], ['xuan', '要是不準，就當貧道沒說。饅頭先給。']] },
        { t: '饅頭給{妳|你}，卦就不必了。', aff: 1, re: [['xuan', '也行。'], ['xuan', '貧道吃了饅頭，順手替你祈個福，不另收錢。']] },
      ] },
    { say: [['xuan', '師父說，修道的人要過午不食。'], ['xuan', '貧道想了想，早飯吃晚一點，就不算過午了。少掌櫃，灶上還有飯嗎？']],
      opts: [
        { t: '還剩一碗白粥。', aff: 1, re: [['xuan', '白粥好，清心寡慾。'], ['xuan', '……有鹹菜嗎？']] },
        { t: '我寫信告訴{妳|你}師父。', aff: -3, re: [['xuan', '別！千萬別！'], ['xuan', '……貧道不吃就是了。']] },
        { t: '有，給{妳|你}留了一碗紅燒肉。', aff: 3, re: [['xuan', '無量天尊！'], ['xuan', '這是緣分，不算破戒。']] },
      ] },
    { say: [['xuan', '貧道貼在大堂的鎮宅符，被客人撕下來墊桌腳了。'], ['xuan', '那張貧道畫了一個時辰！']],
      opts: [
        { t: '再畫一張，貼我房門上。', aff: 3, re: [['xuan', '真的？'], ['xuan', '貧道這就去畫。這回畫正一點！']] },
        { t: '反正也沒鎮住什麼。', aff: -3, re: [['xuan', '少掌櫃也覺得貧道的符沒用。'], ['xuan', '好，貧道知道了。']] },
        { t: '那張桌子，明天我叫人修。', aff: 1, re: [['xuan', '……少掌櫃，重點是符。'], ['xuan', '算了，桌子不晃了，也算鎮住了一樣東西。']] },
      ] },
  ],

  // ---------- 金鈴 ----------
  jinling: [
    { say: [['jinling', '這籠蝦餃的皮，我多擀了三遍。'], ['jinling', '吃啊！看我幹嘛？']],
      opts: [
        { t: '好吃，就是有點燙。', aff: 1, re: [['jinling', '剛出蒸籠，當然燙。'], ['jinling', '……吹一吹再吃，笨。']] },
        { t: '跟阿蓮做的差不多嘛。', aff: -3, re: [['jinling', '差不多？'], ['jinling', '……下回你去吃阿蓮的。哼。']] },
        { t: '皮薄到看得見蝦，好手藝。', aff: 3, re: [['jinling', '哼，那當然。'], ['jinling', '再給你一籠。不是特地做的，是多出來的。']] },
      ] },
    { say: [['jinling', '{P}，你拿筷子的姿勢不對。'], ['jinling', '金鼎樓的跑堂要是這樣拿，早被我爹趕出去了。']],
      opts: [
        { t: '那金大廚教教我？', aff: 3, re: [['jinling', '只教一次！'], ['jinling', '手指往上。對。……也沒那麼笨嘛。']] },
        { t: '夾得起菜就好。', aff: 1, re: [['jinling', '夾是夾得起來，可是不好看。'], ['jinling', '算了，這裡又不是金鼎樓。']] },
        { t: '這裡不是金鼎樓，少管。', aff: -3, re: [['jinling', '……我知道這裡不是金鼎樓。'], ['jinling', '用不著你提醒。']] },
      ] },
    { say: [['jinling', '這個月我想了三道新菜，兩道失敗了。'], ['jinling', '不准問是哪兩道。']],
      opts: [
        { t: '哪兩道？', aff: -3, re: [['jinling', '我說了不准問！'], ['jinling', '你這人，專挑人痛處戳是不是！']] },
        { t: '三道成功一道，不錯了。', aff: 1, re: [['jinling', '在金鼎樓，這叫失手。'], ['jinling', '……在這裡，就算不錯吧。']] },
        { t: '那成功的那道，我要先嚐。', aff: 3, re: [['jinling', '就知道吃。'], ['jinling', '明早給你留一份。只有一份，別讓別人看見。']] },
      ] },
  ],

  // ---------- 沈硯 ----------
  shenyan: [
    { say: [['shenyan', '鎮東王家的雞，又跑進李家院子了。'], ['shenyan', '這個案子我斷了三次，兩家還是在吵。']],
      opts: [
        { t: '燉了那隻雞，案子就結了。', aff: -3, re: [['shenyan', '少掌櫃。'], ['shenyan', '這句話我當作沒聽見。你再說一次，我就記你一筆。']] },
        { t: '幫他們把籬笆補上？竹子我出。', aff: 3, re: [['shenyan', '……這倒是個辦法。'], ['shenyan', '明天我去補。竹子錢，記我帳上。']] },
        { t: '連雞都要管，辛苦{妳|你}了。', aff: 1, re: [['shenyan', '雞的事，也是事。']] },
      ] },
    { say: [['shenyan', '我昨天試著說了一個笑話。'], ['shenyan', '青苗哭了。']],
      opts: [
        { t: '說給我聽聽，我不會哭。', aff: 3, re: [['shenyan', '有個捕快去抓賊。賊跑了。……說完了。'], ['narr', '你忍不住笑出聲。沈硯愣了一下，嘴角動了動，又板了回去。']] },
        { t: '{妳|你}板著臉講，誰聽得出是笑話？', aff: -3, re: [['shenyan', '我的臉就長這樣。'], ['shenyan', '……不說了。']] },
        { t: '笑話這種事，急不得。', aff: 1, re: [['shenyan', '嗯。跟查案一樣。']] },
      ] },
    { say: [['shenyan', '靴子又磨穿了。今年第三雙。']],
      opts: [
        { t: '巡街辛苦了。', aff: 1, re: [['shenyan', '分內的事。']] },
        { t: '走那麼多路，抓到幾個賊？', aff: -3, re: [['shenyan', '這個月，兩個。'], ['shenyan', '可是那些沒出事的晚上，都沒算在裡頭。']] },
        { t: '我託鞋匠做雙厚底的給{妳|你}。', aff: 3, re: [['shenyan', '多謝。'], ['shenyan', '鞋錢我自己出。……底要納三層。']] },
      ] },
  ],

  // ---------- 柳如煙 ----------
  ruyan: [
    { say: [['ruyan', '少掌櫃，今晚換你說一段給我聽。'], ['ruyan', '什麼都行。說得好，我拿一段沒說過的書跟你換。']],
      opts: [
        { t: '說我小時候掉進醬缸那回。', aff: 3, re: [['ruyan', '醬缸！'], ['ruyan', '等等，我拿本子。從頭說，一個字都不許漏。']] },
        { t: '說書是妳的活，又不是我的。', aff: -3, re: [['ruyan', '好，好。'], ['ruyan', '那少掌櫃就繼續當個沒故事的人吧。']] },
        { t: '我嘴笨，說不好。', aff: 1, re: [['ruyan', '嘴笨的人說的故事，常常最好聽。'], ['ruyan', '這回饒你，下回再逼。']] },
      ] },
    { say: [['ruyan', '今晚那段書說到緊要處，滿堂客人的筷子都停在半空中。'], ['ruyan', '你看見沒有？']],
      opts: [
        { t: '我在算帳，只聽到一半。', aff: 1, re: [['ruyan', '一半？'], ['ruyan', '那另一半，明晚補給你。']] },
        { t: '看見了，連跑堂都忘了上菜。', aff: 3, re: [['ruyan', '嘻，那可不能怪我。'], ['ruyan', '明晚說下一回，你記得站前排。']] },
        { t: '菜都涼了，客人還抱怨呢。', aff: -3, re: [['ruyan', '菜涼了，書可是熱的。'], ['ruyan', '……下回我說短一點就是了。']] },
      ] },
    { say: [['ruyan', '我新書裡要寫一個掌櫃。'], ['ruyan', '你說，這掌櫃該怎麼寫？']],
      opts: [
        { t: '寫得威風點，不然不准寫。', aff: -3, re: [['ruyan', '少掌櫃，說書人只聽故事，不聽掌櫃的。'], ['ruyan', '這個掌櫃，我改成禿頭的。']] },
        { t: '照實寫就好。', aff: 1, re: [['ruyan', '照實寫？'], ['ruyan', '那得寫你昨天把鹽當成糖的事。']] },
        { t: '寫個愛吃又怕算帳的。', aff: 3, re: [['ruyan', '噗，這不就是你嗎？'], ['ruyan', '行，就這麼寫。客人一定愛聽。']] },
      ] },
  ],

  // ---------- 艾山 ----------
  aishan: [
    { say: [['aishan', '我在後院挖了個土爐，要拿來烤饢。'], ['aishan', '鐵山大哥以為我要埋什麼東西，拿著鏟子在旁邊站了一下午。']],
      opts: [
        { t: '烤好了叫我，我搬板凳去等。', aff: 3, re: [['aishan', '哈哈！好！'], ['aishan', '剛出爐的饢要用手撕，燙也要撕。我教你。']] },
        { t: '挖之前，先說一聲嘛。', aff: 1, re: [['aishan', '我說了！'], ['aishan', '……用我們的話說的。']] },
        { t: '後院的地，誰准你挖的？', aff: -3, re: [['aishan', '對不起。我明天就填回去。'], ['aishan', '……饢，不烤了。']] },
      ] },
    { say: [['aishan', '少掌櫃，今晚我烤羊腿，大家一起吃！'], ['aishan', '你要肥的，還是瘦的？']],
      opts: [
        { t: '羊肉太羶了，我不吃。', aff: -3, re: [['aishan', '羶？我的羊不羶。'], ['aishan', '……好吧，我烤給會吃的人。']] },
        { t: '肥的！孜然多撒點。', aff: 3, re: [['aishan', '哈哈！懂吃！'], ['aishan', '孜然要最後撒，香氣才會跳起來。你看著。']] },
        { t: '都行，小塊的就好。', aff: 1, re: [['aishan', '小塊？在我們那裡，小塊是給客人的。'], ['aishan', '你不是客人。大塊。']] },
      ] },
    { say: [['aishan', '今天有個夥計拿一整桶水沖地。'], ['aishan', '我站在旁邊，心疼得想把地上的水捧起來喝。']],
      opts: [
        { t: '這裡溪水多，不怕。', aff: 1, re: [['aishan', '我知道。'], ['aishan', '可是看著，還是心疼。']] },
        { t: '以後洗菜的水，留著澆菜。', aff: 3, re: [['aishan', '好主意！'], ['aishan', '我們那裡，一滴水要用兩次。這裡也可以。']] },
        { t: '水又不要錢，心疼什麼。', aff: -3, re: [['aishan', '……你沒渴過。'], ['aishan', '渴過一次，就不會這麼說了。']] },
      ] },
  ],

  // ---------- 劍無歸 ----------
  yan: [
    { say: [['yan', '今天的茶，是你泡的？'], ['yan', '茶葉放太多了，很苦。水溫倒是對的。']],
      opts: [
        { t: '老前輩，茶能喝就好。', aff: -3, re: [['yan', '……'], ['yan', '後院的柴，今天歸你了。']] },
        { t: '苦一點，提神。', aff: 1, re: [['yan', '提神用不著好茶。'], ['yan', '……下回少放些。']] },
        { t: '那茶葉該放多少？你教我。', aff: 3, re: [['yan', '三撮。不是三把。'], ['yan', '明早，我泡一次給你看。']] },
      ] },
    { say: [['yan', '你端盤子的時候，下盤是浮的。'], ['yan', '你的腳跟著手走，盤子當然會晃。']],
      opts: [
        { t: '那你教我站樁，我明早就來。', aff: 3, re: [['yan', '卯時，後院。'], ['yan', '你遲到一刻，就多站一刻。']] },
        { t: '我是掌櫃，又不是跑堂。', aff: -3, re: [['yan', '也是。'], ['yan', '掌櫃只要會算錢就行了。']] },
        { t: '盤子沒掉就好。', aff: 1, re: [['yan', '沒掉，是運氣好。'], ['yan', '運氣這東西，靠不住。']] },
      ] },
    { say: [['yan', '今天大堂有個醉漢，唱了半個時辰的曲。'], ['yan', '唱得荒腔走板。']],
      opts: [
        { t: '下回我請他小聲些。', aff: 1, re: [['yan', '不必。'], ['yan', '劍冢太安靜。這裡吵一點，挺好。']] },
        { t: '可你一直坐著，聽到最後。', aff: 3, re: [['yan', '……被你看見了。'], ['yan', '第三段還行。別跟人說。']] },
        { t: '嫌吵就回劍冢去。', aff: -3, re: [['yan', '劍冢的門，我封了三百年。'], ['yan', '你倒說得輕巧。']] },
      ] },
  ],

  // ---------- 謝夫 ----------
  xiefu: [
    { say: [['xiefu', '少掌櫃。關節潤油快用完了，只剩一成。'], ['xiefu', '謝夫請問：可以用灶上的香油暫代嗎？']],
      opts: [
        { t: '明天我去買上好的潤滑清油。', aff: 3, re: [['xiefu', '收到。'], ['xiefu', '謝夫的關節，提前感到「高興」。']] },
        { t: '先用香油頂一天吧。', aff: 1, re: [['xiefu', '遵命。'], ['xiefu', '預測：明天謝夫做的每一道菜，都有芝麻香。']] },
        { t: '豬油便宜，用豬油。', aff: -3, re: [['xiefu', '豬油遇冷就會凝固，一到冬天，謝夫的關節會卡住。'], ['xiefu', '……記下：少掌櫃，省錢優先。']] },
      ] },
    { say: [['xiefu', '少掌櫃，明日菜單，請指示。'], ['xiefu', '謝夫已準備一百二十種方案。']],
      opts: [
        { t: '隨便。', aff: -3, re: [['xiefu', '一百二十種方案，歸類為：「隨便」。'], ['xiefu', '……謝夫，去擦鍋了。']] },
        { t: '你最想做哪一道？就做那道。', aff: 3, re: [['xiefu', '謝夫，「想」？'], ['xiefu', '分析中……結果：清蒸魚。謝夫，想做清蒸魚。']] },
        { t: '照上個月賣得最好的排。', aff: 1, re: [['xiefu', '收到。合理。'], ['xiefu', '謝夫喜歡合理的指示。']] },
      ] },
    { say: [['xiefu', '謝夫正在收集「好吃」的表情。目前四十六種。'], ['xiefu', '請少掌櫃，試吃這塊糕。']],
      opts: [
        { t: '還不錯。', aff: 1, re: [['xiefu', '「還不錯」，無表情。'], ['xiefu', '歸檔：第四十六種之二。']] },
        { t: '收集這個有什麼用？', aff: -3, re: [['xiefu', '……用途，不明。'], ['xiefu', '謝夫以為，這是學做菜的一部分。謝夫，錯了嗎？']] },
        { t: '嗯！好吃！……這樣可以嗎？', aff: 3, re: [['xiefu', '記錄。第四十七種：「笑出來，又不好意思」。'], ['xiefu', '謝夫，很滿意。']] },
      ] },
  ],

  // ---------- 呂布 ----------
  lubu: [
    { say: [['lubu', '少掌櫃！吾今日只撞翻兩張桌子，比昨日少一張！'], ['lubu', '可有賞？']],
      opts: [
        { t: '兩張也是要賠錢的。', aff: -3, re: [['lubu', '……'], ['lubu', '吾還以為，少掌櫃會誇吾。']] },
        { t: '有！賞你一碗加辣牛肉麵。', aff: 3, re: [['lubu', '哈哈哈！少掌櫃賞罰分明！'], ['lubu', '明日吾只撞一張！']] },
        { t: '明天撞一張，再來討賞。', aff: 1, re: [['lubu', '一言為定！']] },
      ] },
    { say: [['lubu', '少掌櫃，吾能不能在托盤上刻「天下無雙」四個字？']],
      opts: [
        { t: '刻在背面，別嚇著客人。', aff: 1, re: [['lubu', '背面……也好。'], ['lubu', '吾自己知道就行。']] },
        { t: '刻吧，字刻大一點。', aff: 3, re: [['lubu', '好！'], ['lubu', '客官一看托盤，就知道是誰上的菜！']] },
        { t: '先學會不撞桌子再說。', aff: -3, re: [['lubu', '少掌櫃說話，比張翼德還難聽。']] },
      ] },
    { say: [['lubu', '赤兔又偷吃了後院的菜。'], ['lubu', '青苗罰吾挑三天水。吾挑了，可是赤兔還在吃。']],
      opts: [
        { t: '我請青苗在牆邊替赤兔種一畦。', aff: 3, re: [['lubu', '少掌櫃！'], ['lubu', '赤兔跟了吾半輩子，頭一回有人替牠著想。']] },
        { t: '再偷吃，就把赤兔賣了。', aff: -3, re: [['lubu', '賣赤兔？'], ['lubu', '……少掌櫃，這話不好笑。']] },
        { t: '把赤兔拴遠一點吧。', aff: 1, re: [['lubu', '拴了。牠把樁子拔了。'], ['lubu', '吾再去找根粗的。']] },
      ] },
  ],

  // ---------- 瑤光 ----------
  yaoguang: [
    { say: [['yaoguang', '{P}，「打烊」是什麼意思？'], ['yaoguang', '大家一說這兩個字，就把燈一盞一盞吹掉。可以不要打烊嗎？']],
      opts: [
        { t: '不打烊，大家會累倒的。', aff: 1, re: [['yaoguang', '人間的人會累……我又忘了。'], ['yaoguang', '那，好吧。']] },
        { t: '不打烊？那工錢妳出。', aff: -3, re: [['yaoguang', '工錢……'], ['yaoguang', '我只是問問。你不用這麼兇。']] },
        { t: '打烊了，才輪到我們自己吃飯。', aff: 3, re: [['yaoguang', '咦？'], ['yaoguang', '那打烊也很好。我今天要坐你旁邊。']] },
      ] },
    { say: [['yaoguang', '我今天學會了「討價還價」！'], ['yaoguang', '一斤白菜，大嬸說十文，我說五文。大嬸看了我半天，說我長得太討喜，自己降到三文成交。她還說，再也不教我了。']],
      opts: [
        { t: '厲害，明天採買交給妳。', aff: 3, re: [['yaoguang', '真的？'], ['yaoguang', '我一定把全鎮的大嬸殺得片甲不留！……這樣說對嗎？']] },
        { t: '三文？妳被騙了，應該兩文。', aff: -3, re: [['yaoguang', '……'], ['yaoguang', '我還以為，我學會了。']] },
        { t: '別殺太狠，大嬸也要過日子。', aff: 1, re: [['yaoguang', '過日子……'], ['yaoguang', '嗯。明天我多給她一文。']] },
      ] },
    { say: [['yaoguang', '{P}，你知道星星為什麼會眨眼嗎？']],
      opts: [
        { t: '星星又不是人，哪會眨眼。', aff: -3, re: [['yaoguang', '……'], ['yaoguang', '我以前，就是星星啊。']] },
        { t: '是風吹的吧。', aff: 1, re: [['yaoguang', '不對。'], ['yaoguang', '……不過人間的書上，好像是這麼寫的。']] },
        { t: '不知道，妳告訴我。', aff: 3, re: [['yaoguang', '因為它們在偷看人間。'], ['yaoguang', '被人發現了，就趕快眨一下，假裝沒在看。']] },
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
    { say: [['baizhi', '你昨晚幾時睡的？別說謊，你房裡的燈亮到三更。']],
      opts: [
        { t: '明天起，打烊後就睡。', aff: 3, re: [['baizhi', '說到做到。'], ['baizhi', '我會在你門口聽有沒有翻帳本的聲音。']] },
        { t: '帳沒對完，我睡不著啊。', aff: 1, re: [['baizhi', '那我開一帖安神的。很苦，苦到你會想早點睡。']] },
        { t: '妳管得也太多了吧。', aff: -3, re: [['baizhi', '……行。我不管。'], ['narr', '隔天早上，你碗裡的粥多了一股黃連味。']] },
      ] },
    { say: [['baizhi', '後院曬的那篩甘草，少了一半。'], ['baizhi', '灶房的柴堆裡，倒是多了一股甜味。']],
      opts: [
        { t: '灶房那邊我去說。改天幫妳圍個藥圃。', aff: 3, re: [['baizhi', '藥圃要朝東，早上曬得到太陽，下午又有陰涼。'], ['baizhi', '你真要圍，我把位置畫給你。']] },
        { t: '燒都燒了，聞起來挺香的。', aff: 1, re: [['baizhi', '香是香，可是那一篩夠熬三十帖藥。']] },
        { t: '草不都長一樣，誰分得出來。', aff: -3, re: [['baizhi', '甘草跟斷腸草也長得挺像。下次你分分看。'], ['narr', '白芷收起篩子就走，一眼也沒看你。']] },
      ] },
    { say: [['baizhi', '鎮上的王大嬸，這個月第四次來拿頭疼藥了。'], ['baizhi', '她沒有病，只是家裡沒有人跟她說話。']],
      opts: [
        { t: '下回請她來大堂坐，茶我請。', aff: 3, re: [['baizhi', '……這帖藥，比我開的管用。']] },
        { t: '那妳還開藥給她？', aff: 1, re: [['baizhi', '我開的是紅棗枸杞。吃不壞身體，她拿著也安心。']] },
        { t: '沒病還來，不是耽誤妳工夫？', aff: -3, re: [['baizhi', '我的工夫，我自己會算。'], ['narr', '白芷把藥包綁得特別緊，打了三個死結。']] },
      ] },
  ],
  // ---------- 墨羽 ----------
  moyu: [
    { say: [['moyu', '……風變了。'], ['moyu', '半個時辰內會下雨。後院的被子要收進來。']],
      opts: [
        { t: '我去收，你幫我抬竹竿。', aff: 3, re: [['moyu', '嗯。'], ['narr', '最後一條被子剛抱進屋，雨點就落了下來。墨羽看了天一眼，點點頭。']] },
        { t: '等我算完這頁帳就去。', aff: 1, re: [['moyu', '……雨不等人。'], ['narr', '墨羽自己去收了。']] },
        { t: '你是獵戶，又不是算命的。', aff: -3, re: [['moyu', '……'], ['narr', '半個時辰後下起大雨。後院的被子都收進來了，只剩你那條還掛著。']] },
      ] },
    { say: [['moyu', '三號桌點了三隻山雞。'], ['moyu', '……吃了半隻。']],
      opts: [
        { t: '以後野味限量，點太多我會勸。', aff: 3, re: [['moyu', '……嗯。'], ['moyu', '明天，我少打兩隻。']] },
        { t: '剩下的燉湯，明天當伙計飯。', aff: 1, re: [['moyu', '也好。沒有丟掉就好。']] },
        { t: '錢照收就好，管他吃不吃。', aff: -3, re: [['moyu', '……'], ['moyu', '那明天的山雞，你自己上山打。']] },
      ] },
    { say: [['moyu', '……今天有個客人叫我笑一個。'], ['moyu', '我笑了。他把茶打翻了。']],
      opts: [
        { t: '不用笑。菜送得快，客人就高興。', aff: 3, re: [['moyu', '……嗯。'], ['narr', '墨羽點點頭，嘴角動了一下。這次沒有人打翻茶。']] },
        { t: '再練練，多笑幾次就順了。', aff: 1, re: [['moyu', '……'], ['narr', '第二天，墨羽練過的笑容送到了二號桌。客人打翻了兩杯茶。']] },
        { t: '難怪，你笑起來像要咬人。', aff: -3, re: [['moyu', '……'], ['narr', '那天晚上，墨羽一個人坐在後院，對著水缸把嘴角往上推了好幾次。']] },
      ] },
  ],
  // ---------- 阿牛 ----------
  aniu: [
    { say: [['aniu', '少、少掌櫃……'], ['aniu', '俺扛櫃子進門的時候，把門框也一起扛歪了。嘿嘿。']],
      opts: [
        { t: '人沒事就好。門框明天一起修。', aff: 3, re: [['aniu', '俺來修！俺修得比原來還正！']] },
        { t: '下次先量量門再扛。', aff: 1, re: [['aniu', '量？用什麼量？'], ['aniu', '喔！用手！俺的手一拃，剛好半尺！']] },
        { t: '修門的錢，從你工錢裡扣。', aff: -3, re: [['aniu', '……喔。好。'], ['narr', '阿牛低頭掰著手指算了半天，算到一半，偷偷嘆了口氣。']] },
      ] },
    { say: [['aniu', '俺娘託人帶話來，問俺在這兒吃不吃得飽。'], ['aniu', '少掌櫃，你說俺怎麼回？']],
      opts: [
        { t: '就說吃得飽，掌櫃還管宵夜。', aff: 3, re: [['aniu', '宵夜！對，還有宵夜！'], ['aniu', '嘿嘿，俺娘聽了肯定放心。']] },
        { t: '照實說就好。', aff: 1, re: [['aniu', '照實說，那俺得說吃了幾碗……'], ['aniu', '還是說「吃得飽」就好，不然俺娘會嚇到。']] },
        { t: '這種小事也要問我？', aff: -3, re: [['aniu', '喔……俺、俺以為少掌櫃會想知道。'], ['narr', '後來你聽說，阿牛託人回的話是：「掌櫃的很忙。」']] },
      ] },
    { say: [['aniu', '碼頭的兄弟笑俺，說俺來客棧端盤子，胳膊都端細了。']],
      opts: [
        { t: '明天米車到，叫他們來看你扛。', aff: 3, re: [['aniu', '好！俺扛兩袋！不，三袋！'], ['aniu', '嘿嘿，看他們還笑不笑。']] },
        { t: '端盤子也要力氣啊。', aff: 1, re: [['aniu', '對喔！一次端八碗湯，一滴都不能灑！'], ['aniu', '這個碼頭的兄弟就不會了吧，嘿嘿。']] },
        { t: '他們說得沒錯，你是胖了點。', aff: -3, re: [['aniu', '俺、俺那是壯！'], ['narr', '那晚後院一直傳來悶響。阿牛扛著石磨，繞著水井走了一百圈。']] },
      ] },
  ],
  // ---------- 孫婆婆 ----------
  sunpo: [
    { say: [['sunpo', '乖孫，街口豆腐坊那兩口子又吵架了。'], ['sunpo', '你猜他們是為了什麼吵？']],
      opts: [
        { t: '婆婆說，我泡壺茶慢慢聽。', aff: 3, re: [['sunpo', '哎，這才是好孩子。是為了一塊豆腐。'], ['sunpo', '這事啊，得從他們成親那年說起。來，坐近點。']] },
        { t: '為了錢吧？', aff: 1, re: [['sunpo', '錯嘍，是為了一塊豆腐。'], ['sunpo', '你呀，還得多聽婆婆講幾年。']] },
        { t: '別人家的事，我沒興趣。', aff: -3, re: [['sunpo', '喲，年輕人忙。'], ['sunpo', '那婆婆不吵你了。茶涼了，自己倒啊。']] },
      ] },
    { say: [['sunpo', '哎喲，膝蓋又痠了。明天准下雨。'], ['sunpo', '老婆子這雙腿，比廟裡的籤還靈。']],
      opts: [
        { t: '我去灌個湯婆子給婆婆暖著。', aff: 3, re: [['sunpo', '乖孫，婆婆沒白疼你。'], ['sunpo', '明天的茶，給你泡最好的那一罐。']] },
        { t: '那我明天把衣服早點收。', aff: 1, re: [['sunpo', '對嘍，會過日子。']] },
        { t: '年紀大了嘛，正常。', aff: -3, re: [['sunpo', '是啊，老嘍。老得連乖孫都嫌了。'], ['narr', '孫婆婆扶著桌子站起來，自己去灌湯婆子了。']] },
      ] },
    { say: [['sunpo', '乖孫，今天靠窗那桌，兩個人一壺茶坐了一下午。'], ['sunpo', '你看出來他們是做什麼的沒有？']],
      opts: [
        { t: '我看不出來，婆婆教我。', aff: 3, re: [['sunpo', '一個要借錢，一個不想借。'], ['sunpo', '你看杯子就知道。一個一直替對方添茶，另一個一口都沒喝。']] },
        { t: '談生意吧？', aff: 1, re: [['sunpo', '差不多，是談借錢。'], ['sunpo', '借錢的那個，一下午替人家添了九回茶。']] },
        { t: '一壺茶坐一下午，該收座錢。', aff: -3, re: [['sunpo', '乖孫，這話別讓婆婆聽見第二次。'], ['sunpo', '老婆子的茶館開了那些年，沒趕過一個坐著的客人。']] },
      ] },
  ],
  // ---------- 海若 ----------
  haire: [
    { say: [['haire', '{P}，今天有個客人問我，守燈三百年不會悶嗎？'], ['haire', '我想了一下午，還是不知道怎麼答。']],
      opts: [
        { t: '那妳悶嗎？我想聽妳自己說。', aff: 3, re: [['haire', '會悶。可是有船靠岸那天，就不悶了。'], ['haire', '今天客棧進來四十二個人。今天也不悶。']] },
        { t: '就說不悶，省得他追問。', aff: 1, re: [['haire', '嗯，省事。'], ['haire', '岸上的人很會省事。']] },
        { t: '三百年？換我早就瘋了。', aff: -3, re: [['haire', '……是嗎。'], ['haire', '那還好，守燈的不是你。']] },
      ] },
    { say: [['haire', '門口那盞燈，這個月燒了三斤燈油。'], ['haire', '要不要我改成半夜就熄？']],
      opts: [
        { t: '不用熄。燈油錢，客棧出得起。', aff: 3, re: [['haire', '嗯。'], ['narr', '那天晚上，海若把燈芯撥得比平常亮了一點。']] },
        { t: '換一盞小一點的燈吧。', aff: 1, re: [['haire', '小一點也好。'], ['haire', '遠的人看不到，近的人還看得到。']] },
        { t: '半夜誰會來？早該熄了。', aff: -3, re: [['haire', '……也是。'], ['narr', '半夜你起來喝水，看見海若坐在門口，手裡捧著那盞沒點的燈。']] },
      ] },
    { say: [['haire', '以前有一年的今天，你把鹽當成糖，放進了桂花湯。'], ['haire', '今天灶房又在煮桂花湯。']],
      opts: [
        { t: '那妳陪我去灶房，看著我放。', aff: 3, re: [['haire', '好。'], ['haire', '今年的桂花湯是甜的。我記下來了。']] },
        { t: '今年的我，不會再犯了。', aff: 1, re: [['haire', '那一年的你，也是這麼說的。']] },
        { t: '以前的事，跟我有什麼關係。', aff: -3, re: [['haire', '嗯。沒關係。'], ['narr', '海若轉身走了。那天的桂花湯是鹹的。']] },
      ] },
  ],
  // ---------- 莫回 ----------
  mohui: [
    { say: [['mohui', '少掌櫃，這個月的月俸，可以換一塊新的擦鏡布嗎？'], ['mohui', '舊的那塊起毛了。']],
      opts: [
        { t: '我去布莊挑最軟的，挑兩塊。', aff: 3, re: [['mohui', '兩塊？'], ['mohui', '那一塊擦鏡子，一塊替你擦算盤。你的算盤，油得發亮了。']] },
        { t: '起毛了還能用吧？', aff: 1, re: [['mohui', '能用。只是擦起來，鏡子會癢。']] },
        { t: '一塊布而已，拿條抹布吧。', aff: -3, re: [['mohui', '抹布。'], ['mohui', '那我今天照你的時候，也照得隨便一點。']] },
      ] },
    { say: [['mohui', '今天有位姑娘照了很久的鏡子，問我：「鏡子裡的人，是不是比本人好看？」']],
      opts: [
        { t: '你怎麼回她的？', aff: 3, re: [['mohui', '我說，鏡子只管照。好看的一直是她。'], ['mohui', '她多點了一盤點心。少掌櫃，這筆生意算我的功勞吧？']] },
        { t: '鏡子會騙人嗎？', aff: 1, re: [['mohui', '鏡子不會。會騙人的是燈。'], ['mohui', '所以我把櫃檯的燈挪亮了一點。']] },
        { t: '這種問題，叫她照水缸去。', aff: -3, re: [['mohui', '少掌櫃，這句話我會照原樣轉告每一面鏡子。'], ['mohui', '往後你照鏡子，別怪它們不給你好臉色。']] },
      ] },
    { say: [['mohui', '我今天練習走路不回頭。'], ['mohui', '撞了三次門柱、一次阿牛。']],
      opts: [
        { t: '明天我走前面，你跟著我走。', aff: 3, re: [['mohui', '好。'], ['mohui', '那你走慢一點，我才剛學。']] },
        { t: '阿牛沒事吧？', aff: 1, re: [['mohui', '他說「沒事沒事」，問我是不是餓昏了。'], ['mohui', '我說是。他分了我半個饅頭。']] },
        { t: '鏡子學走路，本來就不像話。', aff: -3, re: [['mohui', '……'], ['mohui', '說得也是。那我回櫃檯後面掛著好了。']] },
      ] },
  ],
  // ---------- 甜姑 ----------
  tiangu: [
    { say: [['tiangu', '少掌櫃，你看我這盤蘿蔔絲切得怎麼樣？'], ['tiangu', '別跟阿蓮說是我切的喔！']],
      opts: [
        { t: '比上次細多了，粗細也勻。', aff: 3, re: [['tiangu', '真的？嘻嘻！'], ['tiangu', '那我再切一盤！今晚全店的蘿蔔都歸我了！']] },
        { t: '還行，就是長短不一。', aff: 1, re: [['tiangu', '哼，那叫「錯落有致」！'], ['tiangu', '……好啦，我再練練。']] },
        { t: '這是蘿蔔絲還是蘿蔔條？', aff: -3, re: [['tiangu', '……'], ['tiangu', '你等著。下次你那碗糖水，我一粒糖都不放！']] },
      ] },
    { say: [['tiangu', '今天有個客人嫌我的紅豆湯不夠甜，叫我再加兩勺糖！'], ['tiangu', '加兩勺？那還喝得出紅豆味嗎！']],
      opts: [
        { t: '給他一小碟糖，讓他自己加。', aff: 3, re: [['tiangu', '對耶！鍋裡的不動，他愛多甜自己加。'], ['tiangu', '嘻嘻，少掌櫃偶爾也挺聰明的嘛。']] },
        { t: '客人說了算，加就加吧。', aff: 1, re: [['tiangu', '唉，好啦。'], ['tiangu', '可是那兩勺，我是閉著眼睛加的。']] },
        { t: '甜一點有什麼，妳也太計較。', aff: -3, re: [['tiangu', '太計較？'], ['tiangu', '我熬了十年紅豆，計較的就是這兩勺！哼！']] },
      ] },
    { say: [['tiangu', '少掌櫃，後院有怪聲。'], ['tiangu', '我才沒有怕喔！只是……你走前面。']],
      opts: [
        { t: '好，我走前面，妳拿燈。', aff: 3, re: [['narr', '怪聲是一隻來偷吃糖渣的野貓。'], ['tiangu', '嘻嘻，我就說沒什麼好怕的嘛。走，我請你喝糖水！']] },
        { t: '大概是貓，別理牠。', aff: 1, re: [['tiangu', '大概？大概就是不確定！'], ['tiangu', '……那我今晚抱著鍋睡。']] },
        { t: '怕就直說，裝什麼。', aff: -3, re: [['tiangu', '誰裝了！'], ['narr', '甜姑拎著鍋鏟衝進後院。過了一會兒傳來一聲貓叫，和一聲比貓還大的尖叫。']] },
      ] },
  ],
  // ---------- 海老大 ----------
  hailao: [
    { say: [['hailao', '少掌櫃！今天我喊了一聲「上菜」，三號桌的客人筷子都嚇掉了！哈哈哈！']],
      opts: [
        { t: '嗓門大好，客人一聽就知道菜來了。', aff: 3, re: [['hailao', '哈哈哈！就是這個理！'], ['hailao', '在船上喊小聲了，浪一打就聽不見！']] },
        { t: '小聲點，客人在吃飯呢。', aff: 1, re: [['hailao', '小、小聲點？'], ['hailao', '（小聲）上菜。……這樣？憋死老子了！']] },
        { t: '吵死了，你當這是碼頭啊？', aff: -3, re: [['hailao', '……'], ['hailao', '哼。老子這嗓門，在風浪裡救過一船人。']] },
      ] },
    { say: [['hailao', '少掌櫃，老子有沒有跟你講過，跟鯊魚打架的事？']],
      opts: [
        { t: '沒有！快講，我去拿酒。', aff: 3, re: [['hailao', '哈哈哈！好！'], ['hailao', '那年老子二十，那條鯊魚有這麼長！不對，比這還長！']] },
        { t: '講過三次了，這次換條魚吧。', aff: 1, re: [['hailao', '三次？'], ['hailao', '那今天講章魚。八條腿，老子打斷了七條！']] },
        { t: '鯊魚會放你回來？吹的吧。', aff: -3, re: [['hailao', '吹？'], ['hailao', '老子背上那排牙印，是自己咬的不成！']] },
      ] },
    { say: [['hailao', '少掌櫃，你會游水嗎？'], ['hailao', '客棧挨著桃溪，萬一哪天淹水，一屋子旱鴨子怎麼辦！']],
      opts: [
        { t: '不會。你教我？', aff: 3, re: [['hailao', '哈哈哈！好！明天一早，河邊見！'], ['hailao', '放心，老子教人游水，從沒淹死過一個。頂多嗆過幾個。']] },
        { t: '會一點，狗爬式。', aff: 1, re: [['hailao', '狗爬也算游！總比沉下去強！']] },
        { t: '桃溪那麼淺，淹得死誰？', aff: -3, re: [['hailao', '淺？'], ['hailao', '老子見過有人在洗腳盆裡嗆水。旱鴨子就是旱鴨子，哼。']] },
      ] },
  ],
  // ---------- 鍾晚 ----------
  zhongwan: [
    { say: [['zhongwan', '阿蓮說，這鍋滷肉要放到明天才入味。'], ['zhongwan', '東西放一晚，會變好吃？']],
      opts: [
        { t: '會。明天早上我們一起嚐。', aff: 3, re: [['zhongwan', '一起嚐。'], ['zhongwan', '那我今晚早點睡，明天就來得快一點。']] },
        { t: '有些會，有些會壞。', aff: 1, re: [['zhongwan', '那要怎麼分？'], ['zhongwan', '……看來我得每一樣都放一晚試試。']] },
        { t: '這也不懂？妳在天上吃什麼？', aff: -3, re: [['zhongwan', '什麼都不吃。'], ['zhongwan', '……對不起，我問太多了。']] },
      ] },
    { say: [['zhongwan', '少掌櫃，我今天學會了掃地。'], ['zhongwan', '只是掃完之後，灰都掃到了隔壁桌客人的鞋上。']],
      opts: [
        { t: '頭一回掃成這樣，很好了。', aff: 3, re: [['zhongwan', '很好了？'], ['zhongwan', '那我明天再掃一次。明天會更好一點。']] },
        { t: '要往門外掃，不是往人掃。', aff: 1, re: [['zhongwan', '往門外。'], ['zhongwan', '記住了。我寫在手心上。']] },
        { t: '那客人沒罵妳？我都想罵。', aff: -3, re: [['zhongwan', '……他沒罵。'], ['narr', '鍾晚把掃帚放回牆角。那天剩下的時間，她都沒再碰它。']] },
      ] },
    { say: [['zhongwan', '少掌櫃，我發現一件事。'], ['zhongwan', '每一天的晚飯，都跟前一天不一樣。']],
      opts: [
        { t: '明天想吃什麼？我叫灶房做。', aff: 3, re: [['zhongwan', '我可以選？'], ['zhongwan', '那我要想一整晚。這也是第一次。']] },
        { t: '天天一樣，客人會膩啊。', aff: 1, re: [['zhongwan', '膩。'], ['zhongwan', '原來這個字，是這樣用的。']] },
        { t: '這有什麼好說的。', aff: -3, re: [['zhongwan', '……嗯。'], ['zhongwan', '對你來說，大概真的沒什麼。']] },
      ] },
  ],
  // ---------- 顧曲 ----------
  guqu: [
    { say: [['guqu', '今晚有一桌客人，跟著琵琶打拍子。'], ['guqu', '全打錯了。可是他們打得很開心。']],
      opts: [
        { t: '那你有跟著他們的拍子彈嗎？', aff: 3, re: [['guqu', '有。'], ['guqu', '彈到第三段，連我都分不清是誰錯了。']] },
        { t: '開心就好，錯了也沒關係。', aff: 1, re: [['guqu', '嗯。在天上，錯一拍是要受罰的。'], ['guqu', '這裡錯了，只會多叫一壺酒。']] },
        { t: '他們懂什麼，聽個熱鬧而已。', aff: -3, re: [['guqu', '聽個熱鬧，也是聽。'], ['narr', '顧曲低頭調弦。那晚的曲子，比平常短了一半。']] },
      ] },
    { say: [['guqu', '少掌櫃，剛才灶房有人摔了一只鍋。'], ['guqu', '那一聲很好。可以請他再摔一次嗎？']],
      opts: [
        { t: '鍋不能摔，我敲給你聽。', aff: 3, re: [['narr', '你拿湯勺在鍋邊敲了幾下。顧曲閉著眼睛聽，手指跟著在琵琶上動。'], ['guqu', '第二下最好。明天的曲子，就從這一下開始。']] },
        { t: '摔壞了要賠的。', aff: 1, re: [['guqu', '賠多少？'], ['guqu', '……我的月俸，夠摔幾只？']] },
        { t: '你是樂師，還是來拆店的？', aff: -3, re: [['guqu', '……是樂師。打擾了。'], ['narr', '那天晚上，表演台上沒有琵琶聲。']] },
      ] },
    { say: [['guqu', '巷口的孩子在唱一首歌，我學了三天。'], ['guqu', '怎麼彈都不像。他們唱得比我好。']],
      opts: [
        { t: '明天請他們來，換你教他們彈。', aff: 3, re: [['guqu', '換著教？'], ['guqu', '好。一首曲子換一首歌，很公道。']] },
        { t: '孩子唱歌，本來就不照譜。', aff: 1, re: [['guqu', '不照譜。'], ['guqu', '……難怪。我一直在找譜。']] },
        { t: '九霄樂師輸給小孩？說出去誰信。', aff: -3, re: [['guqu', '不用說出去。'], ['guqu', '我輸得起。只是不想讓你拿來笑。']] },
      ] },
  ],
  // ---------- 紅綃 ----------
  hongxiao: [
    { say: [['hongxiao', '今天台下有個醉漢，伸手要拉我裙子。'], ['hongxiao', '我一腳踢翻了他的酒碗。……要扣工錢你就扣吧。']],
      opts: [
        { t: '踢得好。那碗酒錢，記他帳上。', aff: 3, re: [['hongxiao', '哼，算你識相。'], ['hongxiao', '他下次再來，我踢的就不是碗了。']] },
        { t: '下次叫人來趕他就好。', aff: 1, re: [['hongxiao', '叫人？等人來，我裙子都沒了。'], ['hongxiao', '……好吧，下次我先喊一聲。']] },
        { t: '碗踢破了，要賠的喔。', aff: -3, re: [['hongxiao', '賠？好，我賠。'], ['hongxiao', '不過你這間客棧的台子，我以後會少站。']] },
      ] },
    { say: [['hongxiao', '我要做新舞衣。紅的還是金的？'], ['hongxiao', '別說「都好看」。{男人|你們}最愛拿這句打發人。']],
      opts: [
        { t: '紅的。妳轉起來像一團火。', aff: 3, re: [['hongxiao', '……'], ['hongxiao', '哼，我本來就要選紅的。你只是剛好說對。']] },
        { t: '金的吧，燈下會亮。', aff: 1, re: [['hongxiao', '亮是亮。'], ['hongxiao', '算了，做一件金邊的紅裙。兩個都要。']] },
        { t: '都好看。', aff: -3, re: [['hongxiao', '……我剛剛說什麼來著？'], ['narr', '紅綃扭頭就走，裙擺甩得比跳舞時還用力。']] },
      ] },
    { say: [['hongxiao', '看什麼？我走路就這樣。'], ['narr', '紅綃一跛一跛地走過大堂，腳踝腫了一圈。']],
      opts: [
        { t: '坐下，我去拿藥酒。', aff: 3, re: [['hongxiao', '多事。'], ['narr', '話是這麼說，她還是坐下了，把腳伸了出來。']] },
        { t: '今晚的台子，歇一天吧。', aff: 1, re: [['hongxiao', '歇？一天不跳，腳就會忘記怎麼跳。'], ['hongxiao', '……那就跳一半。']] },
        { t: '跛成這樣，今晚還跳得了嗎？', aff: -3, re: [['hongxiao', '跳得了。'], ['hongxiao', '我就算用一隻腳，也跳得比你用兩隻腳好。']] },
      ] },
  ],
  // ---------- 陸小七 ----------
  xiaoqi: [
    { say: [['xiaoqi', '少掌櫃，你看我今天有什麼不一樣？'], ['narr', '陸小七的左邊眉毛，少了一半。']],
      opts: [
        { t: '吞火燒的？過來，我幫你描。', aff: 3, re: [['xiaoqi', '哈！你拿鍋底灰描？'], ['xiaoqi', '……描得還挺像。少掌櫃，你有天分，要不要入行？']] },
        { t: '眉毛呢？', aff: 1, re: [['xiaoqi', '變不見了。'], ['xiaoqi', '好啦，吞火的時候打了個噴嚏。']] },
        { t: '哈哈哈！像隻禿毛雞！', aff: -3, re: [['xiaoqi', '笑夠了沒？'], ['xiaoqi', '禿毛雞也是有臉的。今天別跟我說話。']] },
      ] },
    { say: [['xiaoqi', '少掌櫃，我新練了一招：蘋果放頭上，飛刀射過去。'], ['xiaoqi', '就缺一個站著不動的人。']],
      opts: [
        { t: '我來。你先射十次木頭給我看。', aff: 3, re: [['xiaoqi', '十次？行，我射二十次！'], ['xiaoqi', '嘿，你是頭一個說「我來」的。']] },
        { t: '換顆西瓜，放椅子上。', aff: 1, re: [['xiaoqi', '西瓜目標大，好射。'], ['xiaoqi', '可是就不刺激了嘛。']] },
        { t: '射偏了，誰賠我一條命？', aff: -3, re: [['xiaoqi', '我會射偏？'], ['xiaoqi', '行，知道了。在你眼裡，我就是個耍把戲的。']] },
      ] },
    { say: [['xiaoqi', '鏘鏘！夜市的炸糕，還熱的！'], ['xiaoqi', '別問多少錢，就當是我從袖子裡變出來的！']],
      opts: [
        { t: '那我泡壺茶，我們分著吃。', aff: 3, re: [['xiaoqi', '太好了！'], ['xiaoqi', '這家炸糕我排了半個時辰才買到。……啊，說溜嘴了。']] },
        { t: '撿的？那我就不客氣了。', aff: 1, re: [['xiaoqi', '欸欸，留一塊給我！']] },
        { t: '油炸的東西，我不吃。', aff: -3, re: [['xiaoqi', '喔。'], ['narr', '陸小七把炸糕收回懷裡，一個人坐在門檻上，三口就吃完了。']] },
      ] },
  ],
  // ---------- 秋水 ----------
  qiushui: [
    { say: [['qiushui', '今天網到一條大青魚。'], ['qiushui', '……二十斤。']],
      opts: [
        { t: '二十斤！妳一個人拖上船的？', aff: 3, re: [['qiushui', '嗯。'], ['qiushui', '牠掙扎了半個時辰。我比牠更能熬。']] },
        { t: '那明天做全魚宴。', aff: 1, re: [['qiushui', '魚頭燉湯，魚尾紅燒。'], ['qiushui', '中間的，你來想。']] },
        { t: '二十斤？吃得完嗎，別浪費。', aff: -3, re: [['qiushui', '……'], ['qiushui', '那我放回去好了。']] },
      ] },
    { say: [['qiushui', '明天溪水會很濁，我不出船。'], ['qiushui', '……沒魚打，我不知道要做什麼。']],
      opts: [
        { t: '那教我補網吧，我一直想學。', aff: 3, re: [['qiushui', '你的手太笨。'], ['qiushui', '……不過，可以教。']] },
        { t: '那就睡到中午。', aff: 1, re: [['qiushui', '睡不著。天沒亮就會醒。'], ['qiushui', '……我試試。']] },
        { t: '閒著也是閒著，去劈柴吧。', aff: -3, re: [['qiushui', '……好。'], ['narr', '那天後院的柴堆高過了牆頭。秋水一句話也沒跟你說。']] },
      ] },
    { say: [['qiushui', '今天有客人說，我們的魚不新鮮。'], ['qiushui', '那條魚，早上還在溪裡。']],
      opts: [
        { t: '我信妳。明天讓他看妳殺魚。', aff: 3, re: [['qiushui', '好。'], ['qiushui', '我會殺得很慢，讓他看清楚。']] },
        { t: '客人的舌頭不一定準。', aff: 1, re: [['qiushui', '嗯。'], ['qiushui', '可能是鹽放多了。不是魚的錯。']] },
        { t: '客人說不新鮮，就是不新鮮。', aff: -3, re: [['qiushui', '那條魚，是我打的。'], ['narr', '秋水轉身回了船上，晚飯也沒來吃。']] },
      ] },
  ],
  // ---------- 槐伯 ----------
  laohuai: [
    { say: [['laohuai', '少掌櫃，後院牆角那塊地，空著也是空著。'], ['laohuai', '給老頭子種兩棵棗樹，行不行？']],
      opts: [
        { t: '行，種好了我天天來澆水。', aff: 3, re: [['laohuai', '天天澆？那可不行，根會爛。'], ['laohuai', '三天澆一回。老頭子教你。']] },
        { t: '棗樹幾年能結果？', aff: 1, re: [['laohuai', '快的話，三年。'], ['laohuai', '老頭子不急。你還年輕，更不用急。']] },
        { t: '那塊地，我想拿來堆柴。', aff: -3, re: [['laohuai', '……堆柴啊。'], ['laohuai', '也好。柴也是樹變的。']] },
      ] },
    { say: [['laohuai', '蜂箱裡的蜂，今天鬧脾氣。'], ['narr', '槐伯的鼻子腫成了一顆紅棗。']],
      opts: [
        { t: '我去拿藥膏，您先坐著。', aff: 3, re: [['laohuai', '不礙事，不礙事。'], ['laohuai', '你這孩子，手腳倒快。']] },
        { t: '蜂怎麼會鬧脾氣？', aff: 1, re: [['laohuai', '要下雨了，蜂心裡悶。'], ['laohuai', '跟人一樣，悶了就想螫人。']] },
        { t: '噗，這鼻子像顆糖葫蘆。', aff: -3, re: [['laohuai', '笑吧，笑吧。'], ['laohuai', '明天的蜂蜜，老頭子就不分你了。']] },
      ] },
    { say: [['laohuai', '少掌櫃，老頭子看你這幾天，吃飯都站著吃。'], ['laohuai', '忙什麼呢？']],
      opts: [
        { t: '店裡事多。今天坐下陪您吃。', aff: 3, re: [['laohuai', '好，好。'], ['laohuai', '坐著吃，飯才進得了肚子。']] },
        { t: '忙著把客棧做大啊。', aff: 1, re: [['laohuai', '樹也想長大，可它一年只長一圈。'], ['laohuai', '老頭子就說這麼多。']] },
        { t: '您不忙，當然不懂。', aff: -3, re: [['laohuai', '……是，老頭子不懂。'], ['laohuai', '老頭子看樹去了。']] },
      ] },
  ],
  // ---------- 慧明禪師 ----------
  huiming: [
    { say: [['huiming', '阿彌陀佛。今日有位施主吃完素鱔絲，才知道是香菇做的。'], ['huiming', '他說貧僧騙他。']],
      opts: [
        { t: '吃光了才發現，是禪師的本事。', aff: 3, re: [['huiming', '善哉。'], ['huiming', '貧僧也是這麼想的，只是出家人不好自己說出口。']] },
        { t: '下回菜單上寫清楚些。', aff: 1, re: [['huiming', '施主說得是。就寫「素鱔絲，非鱔」。'], ['huiming', '……這樣寫，會不會反倒沒人點了？']] },
        { t: '本來就是騙人，他沒說錯。', aff: -3, re: [['huiming', '貧僧三十年的手藝，原來是騙術。'], ['huiming', '阿彌陀佛。這句話，貧僧得念三遍經才放得下。']] },
      ] },
    { say: [['huiming', '施主，有位住客說，貧僧早上的木魚聲太吵。'], ['huiming', '貧僧該怎麼辦才好？']],
      opts: [
        { t: '晚半個時辰敲，正好叫大家起床。', aff: 3, re: [['huiming', '善哉。木魚順便當更鼓用，一樣東西兩種用處。'], ['huiming', '佛祖若問起，貧僧就說這是方便法門。']] },
        { t: '敲輕一點就好。', aff: 1, re: [['huiming', '貧僧試過了。'], ['huiming', '輕到後來，自己先睡著了。']] },
        { t: '那就別敲了，這裡又不是寺。', aff: -3, re: [['huiming', '施主說得是。這裡不是寺。'], ['narr', '隔天清晨，後院一片安靜。慧明禪師坐在灶前，手在膝上一下一下地空敲。']] },
      ] },
    { say: [['huiming', '今日有個孩子問貧僧：「師父，你的頭為什麼這麼亮？」'], ['huiming', '貧僧一時答不上來。施主替貧僧想想？']],
      opts: [
        { t: '就說：方便晚上替客人照路。', aff: 3, re: [['huiming', '哈哈哈！善哉，善哉。'], ['huiming', '施主有慧根。那孩子明天再問，貧僧就這麼答。']] },
        { t: '說是天天擦的？', aff: 1, re: [['huiming', '貧僧不擦。'], ['huiming', '出家人不打誑語，所以這個答案不能用。']] },
        { t: '光頭有什麼好問的。', aff: -3, re: [['huiming', '阿彌陀佛。施主，這叫剃度。'], ['huiming', '「剃度」跟「光頭」，中間差了三十年。']] },
      ] },
  ],
  // ---------- 血手廚魔 ----------
  xueshou: [
    { say: [['xueshou', '今天有個客人看見本座的手，丟下飯錢就跑了。'], ['xueshou', '他多給了兩文。本座追了他三條街。']],
      opts: [
        { t: '追三條街找兩文，你比帳房還認真。', aff: 3, re: [['xueshou', '哼。本座的帳，一文都不能差。'], ['xueshou', '他最後跪下來，求本座收下。本座沒收。']] },
        { t: '下次戴雙手套吧。', aff: 1, re: [['xueshou', '手套？本座戴過。'], ['xueshou', '戴了更像要去殺人的。']] },
        { t: '換我也跑，你那雙手誰不怕。', aff: -3, re: [['xueshou', '……'], ['xueshou', '本座知道了。往後端菜，本座的手不會出現在你眼前。']] },
      ] },
    { say: [['xueshou', '少掌櫃，本座新做的辣子雞。'], ['xueshou', '吃。吃完說實話。說謊，本座看得出來。']],
      opts: [
        { t: '好吃，就是辣得我說不出話。', aff: 3, re: [['xueshou', '說不出話，還說了這麼多。'], ['xueshou', '下一盤少放三成辣子。本座想聽你多說幾句。']] },
        { t: '還行吧。', aff: 1, re: [['xueshou', '「還行」是哪裡行，哪裡不行？'], ['xueshou', '說清楚。本座等著。']] },
        { t: '你做的，誰敢說不好吃。', aff: -3, re: [['xueshou', '……'], ['xueshou', '你也跟總壇那些人一樣。']] },
      ] },
    { say: [['xueshou', '門外有個江湖人，說要取本座的人頭。'], ['xueshou', '本座請他先吃一碗麵。他吃到現在還沒走。']],
      opts: [
        { t: '那再給他添一碗，記你帳上。', aff: 3, re: [['xueshou', '好。'], ['xueshou', '本座說過，誰來取本座的人頭，本座就讓他吃到走不動。']] },
        { t: '他還打不打？', aff: 1, re: [['xueshou', '他說吃完再打。'], ['xueshou', '本座看，他是不打算吃完了。']] },
        { t: '別在店門口鬧事，壞我生意。', aff: -3, re: [['xueshou', '鬧事的不是本座。'], ['xueshou', '罷了。下回本座走到三里外，再請他吃麵。']] },
      ] },
  ],
  // ---------- 拾光 ----------
  shiguang: [
    { say: [['shiguang', '再過一刻鐘，會有個客人在門檻上絆一跤。'], ['shiguang', '每一年都是今天。要不要去扶？']],
      opts: [
        { t: '去，我陪你在門口等他。', aff: 3, re: [['narr', '一刻鐘後，那位客人果然絆了一下，被你們一左一右扶住。'], ['shiguang', '一千多年，他頭一回沒摔到地上。']] },
        { t: '那我先把門檻墊平。', aff: 1, re: [['shiguang', '墊平了，他會在台階上絆。'], ['shiguang', '……不過，可以試試看。']] },
        { t: '你都知道還問，自己去啊。', aff: -3, re: [['shiguang', '嗯。'], ['shiguang', '我只是想，今年說不定有人陪我一起去。看來今年也沒有。']] },
      ] },
    { say: [['shiguang', '{P}，今天發生了一件我沒見過的事。'], ['shiguang', '你猜是什麼。']],
      opts: [
        { t: '猜不到。你說，我想聽。', aff: 3, re: [['shiguang', '阿蓮把蔥放在了鹽的左邊。以前都在右邊。'], ['shiguang', '很小的事。一千多年來，頭一回。']] },
        { t: '有人打破碗了？', aff: 1, re: [['shiguang', '那個每年都有，打破的還是同一只。'], ['shiguang', '是阿蓮把蔥擺到了鹽的左邊。以前都在右邊。']] },
        { t: '你什麼都見過，還有新鮮的？', aff: -3, re: [['shiguang', '有的。'], ['shiguang', '不過你說得對，大概不值得一提。']] },
      ] },
    { say: [['shiguang', '今天有個客人問我幾歲。'], ['shiguang', '我算了算，說一千零四十。他笑我吹牛，給了我一顆糖。']],
      opts: [
        { t: '一千零四十還有糖拿，划算。', aff: 3, re: [['shiguang', '嗯，划算。'], ['shiguang', '他明年還會來，還會問。我打算說一千零四十一。']] },
        { t: '下次就說不記得了。', aff: 1, re: [['shiguang', '我什麼都記得。'], ['shiguang', '說「不記得」，對我來說才是吹牛。']] },
        { t: '說真話也沒人信，何必說。', aff: -3, re: [['shiguang', '也是。'], ['shiguang', '反正明年，你也不會記得我說過。']] },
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
    ['narr', '打烊後，拾光坐在櫃檯前，把自己記的那本冊子從頭翻到尾，又從尾翻回頭。'],
    ['shiguang', '{P}，我一直以為，我喜歡每一個人都喜歡得一樣多。我是大家的心意沉出來的，本來就該這樣。'],
    ['shiguang', '可是我數了一下這本冊子。寫別人的，一個人十幾頁。寫你的，翻到哪裡都是。'],
    ['shiguang', '大家每一輪都會忘，我習慣了。可是你，每一輪的一月初一都會回到這個門口，把招牌掛上去。一千多次，一次也沒有缺過。'],
    ['player', '……所以呢？'],
    ['shiguang', '以前的日子我數得出來，一共一千多輪，一輪也沒有少。可是往後的日子我數不完，因為沙漏會一直翻下去。'],
    ['shiguang', '你忘了也沒關係。沙漏翻一回，我就走進這扇門一回，陪你把招牌再掛上去，不管翻幾回都一樣。'],
  ],
  yes: [
    ['player', '明年一月初一，你不用在門口應徵了。直接進來。'],
    ['shiguang', '你明年不會記得這句話。'],
    ['player', '那你每年進門的時候，先說給我聽一遍。我會信的。'],
    ['shiguang', '……好。每年說一遍。說到你不用聽也信為止。'],
    ['narr', '拾光把冊子翻到新的一頁，寫了一行字，寫完用手遮住，不給你看。'],
  ],
  no: [
    ['player', '拾光，你是我的家人。叔父回來的那一頓飯，桌上多擺的那副碗筷，一直是你的位子。'],
    ['shiguang', '……家人。這兩個字，我在沙漏底下聽你們說過一千多次，說的都是別人。今天第一次是說我。'],
    ['shiguang', '好。那就當家人。你明年忘了也沒關係，那副碗筷，我自己擺。'],
  ],
  epi: '每年一月初一，拾光一進門就說：「我們是一對，你又忘了。」你每年都愣一下，然後就信了。拾光的冊子一年寫一頁，到現在還沒寫到最後一頁。',
};

// ---------- 二、七夕：和戀人過的那一晚 ----------
const QIXI = {
  lian: [
    ['narr', '天一黑，阿蓮就把你拉進灶房。案板上擺著一盆和好的麵，旁邊是芝麻和糖。'],
    ['lian', '小時候每到七夕，我娘都帶我捏巧果。她說捏得越好看，織女就越肯把巧手分給你。'],
    ['lian', '今年……想跟你一起捏。'],
    ['narr', '你捏了半天，捏出一團說不出形狀的東西。'],
    ['lian', '這是……蛤蟆？'],
    ['player', '是喜鵲。'],
    ['lian', '喜、喜鵲。嗯，很像喜鵲。下鍋前我幫它補一對翅膀。'],
    ['narr', '巧果起鍋，阿蓮把你那隻「喜鵲」挑出來，放進了自己碗裡。'],
    ['lian', '我的手已經夠巧了，今年不求這個。今年求的是……明年還能一起捏。這句是跟織女說的，你不准聽。'],
  ],
  qing: [
    ['narr', '入夜，蘇嵐拿著一根針、一捲紅線，把你拉到院子裡。'],
    ['qing', '鎮上的人說，七夕在月光下一口氣把線穿過針眼，就能跟織女求到巧手。'],
    ['qing', '我可是劍修，出劍比誰都快。只是穿個針而已，還不簡單？'],
    ['narr', '{她|他}穿了九次，線頭一次都沒有穿進去。'],
    ['qing', '……這根針一定有問題！針眼是歪的！'],
    ['narr', '你接過來，一次就穿好了。'],
    ['qing', '算了，巧手就給你吧，我不要了。我只要有劍就夠了。'],
    ['qing', '以後你負責穿針，我負責擋在你前面。……這樣剛剛好。'],
    ['narr', '{她|他}把那根穿好線的針別在劍鞘上，說是「戰利品」。'],
  ],
  mo: [
    ['narr', '打烊以後，白墨在院子裡擺了一張小桌，桌上有一對蠟燭、一張魁星像，還有一套筆墨。'],
    ['mo', '七夕是魁星爺的生日，讀書人都要拜一拜，求功名。在下拜了十二年，沒有一年靈過。'],
    ['narr', '{她|他}把魁星像翻過來。背面用工整的小楷寫著「織女」兩個字。'],
    ['player', '魁星爺不會生氣嗎？'],
    ['mo', '祂還欠在下三張榜，這樣就算扯平了。'],
    ['narr', '白墨點上蠟燭，鄭重地作了一揖，嘴裡念念有詞。你只聽清楚最後一句。'],
    ['mo', '「……弟子今年只求一件事，求這個人年年都在弟子身邊。」……掌櫃！偷聽可不是君子該做的事！'],
    ['player', '{妳|你}念得那麼大聲。'],
    ['mo', '……那就當是說給你聽的。織女娘娘那邊，在下另外再念一遍。'],
  ],
  jiu: [
    ['narr', '胡九娘挽著你逛鎮上的七夕燈街。賣巧果的、賣花的、賣紅線的，擠滿了一整條街。'],
    ['jiu', '這條街的七夕，我以前都是坐在屋簷上看的。底下的人都是一對一對的，只有我一個人在喝酒。'],
    ['narr', '一個賣紅線的大娘擠過來，拉住她的袖子：「這位姑娘生得這麼俊，許了人家沒有？大娘手上有個好後生——」'],
    ['jiu', '許了。'],
    ['narr', '她把你往前一推。大娘把你從頭到腳看了一遍：「……嗯，也還行。」'],
    ['player', '什麼叫「也還行」？'],
    ['jiu', '呵呵，大娘眼光高，姊姊我眼光更高。'],
    ['narr', '胡九娘還是買了一條紅線，一頭繞在你腕上，一頭繞在自己指頭上。'],
    ['jiu', '狐狸不信這種東西。……可是綁著，也不礙事。'],
  ],
  tie: [
    ['narr', '後院的爐子還沒熄。姜鐵兒把你拉過去，從水槽裡夾出一樣東西，滋的一聲冒出白煙。'],
    ['tie', '鎮上的姑娘七夕都要穿針乞巧。我穿不進針，可是我會打針！'],
    ['narr', '那是一根針。它比筷子還粗，針眼大到可以塞進你的小指頭。'],
    ['tie', '這樣總穿得過去了吧！織女總不能說我不巧！'],
    ['player', '……這根針要縫什麼？'],
    ['tie', '縫、縫鍋蓋？'],
    ['narr', '她自己先笑了，臉上還沾著煤灰。笑完，她把那根針收進一個新釘的小木盒。'],
    ['tie', '我爹有一口舊箱子，裝滿了他打的小東西，每一樣都很醜。打給誰的，他從來不說。'],
    ['tie', '這一盒是我們的。這是第一樣，不准嫌醜！'],
  ],
  jinling: [
    ['narr', '打烊後，金鈴把你按在灶房的小桌前，端上一個蓋著紗罩的盤子。'],
    ['jinling', '看好了。'],
    ['narr', '紗罩一掀，是一座糖做的鵲橋。橋上兩隻糖喜鵲，羽毛一根一根看得清楚，橋底下用桂花蜜凍鋪了一道銀河。'],
    ['jinling', '金鼎樓的七夕宴我做了六年，一桌要賣三百兩。可是客人都只是拿來看的，從來沒有人捨得吃。'],
    ['narr', '你掰下一隻喜鵲，喀的一聲咬掉了頭。'],
    ['jinling', '你——！那隻我雕了一個時辰！'],
    ['player', '好吃。'],
    ['jinling', '……哼，廢話。當然好吃。'],
    ['jinling', '另一隻也給你吃。橋被拆了就拆了，明年我會再做一座。……而且只做給你一個人拆。'],
  ],
  shenyan: [
    ['narr', '傍晚，沈硯遞給你一張紙，上面一筆一劃寫著：「戌時一刻，燈街。戌時三刻，三孔橋。亥時，麵攤，兩勺辣油。」'],
    ['shenyan', '這是今晚的巡路單子。七夕街上人多，扒手也多，所以我照例要巡街。……帶你去是順路。'],
    ['narr', '燈街走到一半，沈硯忽然鬆開你的手，一個箭步鑽進人群，揪出一個瘦小子，從他袖子裡抖出三個荷包。'],
    ['shenyan', '……這個不在單子上。'],
    ['narr', '{她|他}把人交給趕過來的更夫，然後回來重新牽起你的手，手心有一點汗。'],
    ['shenyan', '以前每一年的七夕，我都在街上巡邏。我看著別人成雙成對，心裡想的只有誰的荷包會被偷。'],
    ['shenyan', '今年我也還是在巡街。只是今年的單子上，多寫了一個人。'],
  ],
  ruyan: [
    ['narr', '七夕夜，大堂擠滿了人，柳如煙說的是《牛郎織女》。說到鵲橋相會，滿堂的姑娘都紅了眼眶。'],
    ['narr', '散場以後，她把你拉到後院，啪地打開摺扇。'],
    ['ruyan', '少掌櫃，這段書我說了十年，可是有一句話我一直不敢在台上講。'],
    ['ruyan', '那個牛郎趁姑娘沐浴時偷偷藏人衣裳，真要放在桃溪鎮，頭一個衝去拿人的準是咱們客棧那位沈捕快。'],
    ['player', '那妳還說得那麼好聽？'],
    ['ruyan', '因為客人愛聽嘛。說書人的本事，就是把歪的說成正的。'],
    ['ruyan', '可是說到一年只能見一次的那一段，我每次都很心虛。要是換成我，我才不等什麼鵲橋，我會自己划船過去。'],
    ['narr', '她把摺扇一合，輕輕敲了一下你的額頭。'],
    ['ruyan', '所以這段書，我要改一個結局。第一個聽的人就是你。'],
  ],
  aishan: [
    ['narr', '艾山扛著一張毯子、提著一壺奶茶，帶你爬上鎮外的小土坡。天上的銀河又長又亮。'],
    ['aishan', '你們叫它「銀河」。在沙海，我們叫它「天上的駝道」。'],
    ['aishan', '老人說，那條路走一千年也走不到盡頭，所以兩邊的人只好隔著它唱歌。'],
    ['player', '跟牛郎織女有點像。'],
    ['aishan', '可是我們的故事後面還有一段。他們唱著唱著，有一邊的人受不了了，騎上駱駝就衝了過去。'],
    ['player', '然後呢？'],
    ['aishan', '然後駱駝就迷路了。哈哈哈！所以我娘說，要是喜歡誰就自己去開口，不要指望駱駝幫你。'],
    ['narr', '他把毯子分你一半，奶茶倒了兩碗。'],
    ['aishan', '我不要等一千年。明年和後年，這條駝道我都要跟你一起看。'],
  ],
  baizhi: [
    ['narr', '白芷搬了兩張板凳到院子裡，旁邊擺著一碗搗爛的鳳仙花，紅通通的。'],
    ['baizhi', '手伸出來。……今天不把脈，要染指甲。鎮上的姑娘七夕都會染，她們說這樣織女會保佑。'],
    ['baizhi', '那是騙人的。鳳仙花的籽可以入藥，藥名叫「急性子」。花就只能拿來染指甲。'],
    ['player', '{我一個大男人，染什麼指甲……|染就染。要染好看一點。}'],
    ['baizhi', '{少廢話，病人不准挑藥。|放心，我手很穩。}'],
    ['narr', '她把花泥敷在你指甲上，用葉子包好，再拿棉線一圈一圈纏緊。她的動作跟包紮傷口一模一樣。'],
    ['baizhi', '好了。明天早上才能拆。顏色要是很紅，就表示——'],
    ['player', '織女保佑？'],
    ['baizhi', '表示你今晚乖乖坐著，沒有亂動。……我想讓你陪我坐一整晚，總得找個理由。'],
  ],
  moyu: [
    ['narr', '天黑以後，墨羽什麼也沒說，把一盞燈籠塞進你手裡，帶你上了後山。'],
    ['narr', '走到一片林間空地，他把燈籠吹熄了。四下一暗，草叢裡亮起了滿地的螢火。'],
    ['moyu', '……這裡，只有我知道。'],
    ['narr', '你們坐了很久，墨羽一句話都沒說。林子深處，傳來一聲又一聲鹿鳴。'],
    ['moyu', '入秋了。公鹿會叫，叫給母鹿聽。'],
    ['player', '叫的是什麼？'],
    ['moyu', '「我在這裡。」'],
    ['moyu', '……我不會叫。'],
    ['narr', '他伸手過來，把你的手握住了。握得很緊，掌心全是弓弦磨出來的繭。'],
  ],
  hongxiao: [
    ['narr', '鎮上的七夕戲台搭好了，班子來請紅綃跳一折壓軸。她推了。'],
    ['hongxiao', '以前在戲班，七夕是一年裡最忙的一晚。台下都是一對一對的，我在台上跳給他們看。'],
    ['hongxiao', '今年不跳給別人看了。走，去河邊。'],
    ['narr', '河邊沒有人，只有月亮。紅綃把你的一隻手搭到她腰上，另一隻抓住你的肩。'],
    ['hongxiao', '跟著我的拍子。一、二、三——你踩到我了。'],
    ['hongxiao', '……又踩到了。你是故意的吧？'],
    ['player', '我真的不會。'],
    ['hongxiao', '我知道。會跳的人都會盯著我的腳看。可是你從頭到尾都在看我的臉。'],
    ['narr', '那一晚，你踩到她的舞鞋十一次，她都沒有喊停。'],
  ],
  qiushui: [
    ['narr', '秋水把船撐到溪中央，收了槳。銀河倒映在水裡，船像是漂在兩條河中間。'],
    ['qiushui', '……水裡也看得到銀河。'],
    ['narr', '船上有一根釣竿。你順手甩了一竿，等了半天，釣上來一隻破草鞋。'],
    ['qiushui', '夜裡的溪水最會耍人，看著像大魚，釣起來多半是沉底的破爛。'],
    ['player', '還是隻草鞋。'],
    ['qiushui', '這隻草鞋倒是比魚還沉。'],
    ['narr', '她把草鞋丟回水裡，嘴角動了一下，像在忍笑。'],
    ['qiushui', '牛郎要過天上那條河，得等喜鵲，一年一次。'],
    ['qiushui', '地上這條河我熟。你想過來的話，我天天都可以撐船去接你。'],
  ],
  haire: [
    ['narr', '海若提著燈，帶你爬上客棧的屋頂。她先點了一盤艾草，才坐下來。'],
    ['haire', '以前有一年的七夕，我從歸墟水鏡裡望見你在這屋頂坐了半個時辰，連被蚊子叮了十七個包我都替你數過。'],
    ['player', '……這種事也記得？'],
    ['haire', '什麼都記得。這是我的毛病。'],
    ['haire', '好多個七夕，我都站在燈塔上，往這個方向看。我看得見這裡，可是走不過來。'],
    ['narr', '她低頭看了看手裡的燈，伸手把燈芯捻熄了。屋頂一下子暗下來，銀河亮得嚇人。'],
    ['haire', '這盞燈跟了我三百年。今晚，讓它歇一歇。'],
    ['haire', '今晚不用替誰照路。我想跟你一樣，抬頭看就好。'],
  ],
  mohui: [
    ['narr', '莫回捧著一只小木盒來找你。盒蓋上鑽了幾個小孔，裡面沙沙作響。'],
    ['narr', '他經過櫃檯後面那面鏡子，看到鏡子裡的自己，腳步停了一下才走過來。'],
    ['mohui', '……我還是不習慣，鏡子裡現在會多照出一個我。'],
    ['mohui', '鎮上的姑娘說，七夕把一隻蜘蛛關進盒裡，明早打開，網結得越密，人就越巧。'],
    ['player', '你要乞巧？'],
    ['mohui', '不。我只是想要一件「明天才知道」的事。鏡子照得出每個人的從前，卻照不出明天。'],
    ['narr', '他把盒子擺在窗台上，坐下來，一直盯著它。'],
    ['player', '盯著看，牠也不會結得比較快。'],
    ['mohui', '我知道。可是我從來沒有等過一個早上。……原來是這種感覺。'],
    ['player', '要是牠什麼都沒結呢？'],
    ['mohui', '那就明年再抓一隻。你聽，「明年」這兩個字，我現在說得出口了。'],
  ],
  zhongwan: [
    ['narr', '鍾晚在門口等你，手裡提著一盞兔子燈。是她拿三塊桂花糕跟鎮上的孩子換的，她說對方很會殺價。'],
    ['zhongwan', '孩子們說，今晚牛郎織女要過橋見面。……他們一年只見一次？'],
    ['player', '嗯。見完了就得分開，等明年。'],
    ['zhongwan', '那他們每年都要說一次「再見」。'],
    ['narr', '她站在門口想了很久，久到兔子燈裡的蠟燭短了一截。'],
    ['zhongwan', '我在天闕巡了那麼多夜，沒有跟任何人說過再見，也沒有人跟我說過。'],
    ['zhongwan', '牛郎和織女說了再見，還知道明年會再見到。我覺得這樣比較好。'],
    ['narr', '門口的銅鈴輕輕響了一聲。'],
    ['zhongwan', '可是我們不用等鵲橋，因為我們每天都見得到面。少掌櫃，明天見，後天也一樣要見。'],
  ],
  guqu: [
    ['narr', '傍晚，顧曲帶你到鎮口的三孔橋上，抱著琵琶在橋欄邊坐下。'],
    ['guqu', '鎮上的孩子教了我一首七夕的童謠。我練了三天。'],
    ['narr', '他撥了第一個音。調子沒有錯，可是他彈得太好聽了，一首拍手唱的童謠，被他彈得像是在送別。'],
    ['narr', '橋下跑過幾個孩子，停下來聽了半天，大聲喊：「彈錯了！要快一點、吵一點！」'],
    ['guqu', '……三百年來，第一次有人說我彈錯。'],
    ['narr', '他回頭看了孩子們一眼，把調子改得又快又亂。孩子們拍著手跑遠了，顧曲笑得琵琶都抱不穩。'],
    ['guqu', '以前在天上，那首曲子我從來不能彈完。'],
    ['guqu', '今晚是天黑了才開始彈的，彈到多晚都可以。……少掌櫃，你想聽到多晚？'],
  ],
  yaoguang: [
    ['narr', '瑤光在客棧屋頂擺了一張小桌，上面堆滿了甜品，有桂花糕、巧果、糖葫蘆，還有一碗冰鎮蓮子湯。'],
    ['yaoguang', '這是我答應過姊姊們的。每年七夕我做一桌甜品，她們從天上就看得見。'],
    ['narr', '北斗那邊，有幾顆星眨得特別厲害。'],
    ['yaoguang', '她們在偷看。天璇姊姊一定又在嫌糖葫蘆太少。'],
    ['narr', '瑤光想了想，把自己手上那串也擺上桌。擺好以後，她又拿回來咬了一顆。'],
    ['yaoguang', '少一顆，她看不出來的。'],
    ['yaoguang', '（指著銀河兩岸的兩顆星）那是牛郎和織女。從天上看，他們隔得好遠。我以前不懂，一年只能見一次，為什麼還是要見。'],
    ['yaoguang', '現在懂了。……可是{P}，我們不要一年一次。我要天天都在這裡。'],
  ],
  yan: [
    ['narr', '你在後院找到了劍無歸。石桌上放著一壺茶，旁邊竟然還擺著一盤巧果。'],
    ['player', '你也過七夕？'],
    ['yan', '是隔壁的姑娘送的。她說是要給「老人家」嚐一嚐。'],
    ['yan', '……我忍住了，沒拔劍。'],
    ['narr', '他把巧果推到你面前，倒了兩杯茶。'],
    ['yan', '劍冢裡沒有七夕。那三百年，我連當天是幾月幾日都懶得記。'],
    ['yan', '江湖上的人都說，牛郎織女一年只能見一次，很苦。可是我以前覺得，一年能見上一次，已經很多了。'],
    ['yan', '現在我嫌少了。……你坐近一點，茶要趁熱喝。'],
  ],
  xueshou: [
    ['narr', '血手廚魔端來一盤巧果。每一塊都是紅的，紅得發亮。'],
    ['xueshou', '紅麴染的。本座的手染了二十年，巧果也該染一染。'],
    ['narr', '隔壁的孩子探頭看了一眼，尖叫一聲跑了。'],
    ['xueshou', '……本座一個字都還沒說。'],
    ['xueshou', '嚇人的是本座的名號，巧果是無辜的。吃。'],
    ['narr', '他拿起一塊塞進你嘴裡。外皮酥脆，裡面帶一點酒香。'],
    ['xueshou', '在總壇，七夕是教主宴客的日子。本座每年都在灶房站到天亮，沒有一個人記得那天是七夕。'],
    ['xueshou', '今年本座記得。本座要你也記得。這是字面上的意思。'],
  ],
  shiguang: [
    ['narr', '拾光坐在門口的台階上，身邊擺著兩碗巧果，一碗留給你。'],
    ['shiguang', '再過一會兒，隔壁的小黃狗會叼走王大娘一塊巧果。王大娘會拿著擀麵杖，一路追到橋頭。每一年都是。'],
    ['narr', '話才說完，一隻小黃狗叼著巧果從門口竄了過去，王大娘在後面追。'],
    ['player', '……連這個都記得。'],
    ['shiguang', '一千多個七夕，我都在沙漏底下看。我隔著沙子，看別人成雙成對。'],
    ['shiguang', '今年是第一次，旁邊有人。'],
    ['narr', '橋頭那邊傳來一陣叫好。王大娘舉著搶回來的巧果，像打了一場勝仗。'],
    ['shiguang', '……追到了。一千多年來，她第一次追到。'],
    ['shiguang', '你看，今年果然不一樣。'],
  ],
};

// ---------- 三、夥伴之間自己湊成一對 ----------
// by／hint 的日期：月 1～12、日 1～10（一個月十天）
const COUPLES = [
  { a: 'moyu', b: 'qiushui', by: { m: 9, d: 4 },
    hint: { m: 7, d: 4, lines: [
      ['narr', '打烊後，墨羽和秋水一前一後走進後院，兩個人同時抬頭看天。'],
      ['moyu', '……明天會下雨。因為風的味道變了。'],
      ['qiushui', '不會下的。溪水還是清的。'],
      ['moyu', '風不會騙人。'],
      ['qiushui', '水也不會。'],
      ['narr', '兩個人誰也不看誰，就這樣站著。你本來以為這件事就這樣算了。'],
      ['moyu', '……那要賭什麼。'],
      ['qiushui', '輸的人，替對方補一個月的網。'],
      ['moyu', '我沒有網。'],
      ['qiushui', '……那{你}輸了就替我補網。我輸了，就替{你}削一個月的箭。'],
      ['narr', '隔天午後下了一陣雨，可是只下了一刻鐘就停了。兩個人都說是自己贏了。從那天起，後院天天有人在吵天氣。'],
    ] },
    lines: [
      ['narr', '九月初四，天一黑就下起了大雨。墨羽和秋水同時推開後門，同時抬頭。'],
      ['moyu', '風不對勁。這場雨一整夜都不會停。'],
      ['qiushui', '溪水變濁了，裡面還夾著斷掉的樹枝。上游的山裡一定出水了。'],
      ['narr', '兩個人看了對方一眼。平常一說到天氣就吵，這是頭一回說得一模一樣。'],
      ['qiushui', '下游那幾戶人家的房子蓋得低。我撐船去叫他們。'],
      ['moyu', '我跟妳去。夜裡水這麼大，妳一個人要撐船，就顧不到岸上的人。'],
      ['narr', '你還來不及開口，兩個人已經衝進了雨裡。你在後門守著一盞燈，等到天快亮。'],
      ['narr', '秋水的船終於靠了岸。船上擠著三個老人、兩個孩子，還有一頭濕透的羊。墨羽抱著那頭羊，臉色比羊還難看。'],
      ['moyu', '……牠一路都在踢我。'],
      ['qiushui', '下游七戶人家，一個人都沒少。他明明怕水，一路上都抓著船舷不放，還是跟來了。'],
      ['moyu', '……我怕的是妳一個人去。'],
      ['narr', '秋水沒有回話。她把手裡的船槳遞給墨羽，沒有要收回的意思。'],
      ['qiushui', '我爹說過，船槳只能交給自己人。……{你}撐得很爛，以後我教{你}。'],
      ['narr', '隔天，鎮上就傳開了，說打魚的秋水和山腳的墨羽成了一對。'],
    ],
    tag: '墨羽與秋水',
    why: '兩人都話少，一個看風、一個看水；父兄都死在救人的路上，懂對方怕什麼。秋水六月初六必定加入。' },

  { a: 'aishan', b: 'hongxiao', by: { m: 10, d: 3 },
    hint: { m: 8, d: 6, lines: [
      ['narr', '夜裡，艾山在後院烤羊肉，邊烤邊唱。屋裡的窗子砰地打開，紅綃探出頭來。'],
      ['hongxiao', '唱什麼唱！三更半夜，鬼都被{你}唱醒了！'],
      ['aishan', '鬼醒了正好，我羊肉烤多了，可以分他幾串。'],
      ['narr', '窗子又砰地關上。過了一會兒，紅綃披著衣裳出來，在火堆邊坐下，伸手拿了一串。'],
      ['hongxiao', '……你們跟著駝隊來的人，早晚都要走的吧。'],
      ['aishan', '我不走。我已經在這裡落腳了。'],
      ['hongxiao', '哦。'],
      ['narr', '她咬了一口羊肉，辣得眼眶都紅了，卻沒有放下那一串。艾山又唱了起來，紅綃的腳尖在地上跟著打拍子。'],
      ['hongxiao', '太快了。……{你}唱慢一點，不然我跟不上。'],
    ] },
    lines: [
      ['narr', '十月初三，鎮上來了一個新戲班。班主看了紅綃跳的一支舞，當晚就提著禮盒上門，要請她去當頭牌。'],
      ['hongxiao', '頭牌？工錢多少？'],
      ['narr', '班主比了一個數。紅綃的眉毛挑了一下，說要想一晚。'],
      ['narr', '打烊後，你看見她一個人在大堂坐到很晚。灶房的燈還亮著，艾山端著一盤羊肉走出來。'],
      ['aishan', '這是給妳留的。今天這一盤，我把辣減了三成。'],
      ['hongxiao', '……{你}每天都留？'],
      ['aishan', '妳每天都跳到最晚。跳完了，總得有人等妳吃飯。'],
      ['narr', '紅綃低頭看著那盤羊肉，看了很久。'],
      ['hongxiao', '我娘教過我一支舞，說要留給我想跳一輩子給他看的那個人。'],
      ['hongxiao', '{你}唱那首歌吧。唱慢的那一首。'],
      ['narr', '艾山唱了起來。紅綃就在灶房門口跳，地方太窄，袖子掃到鍋蓋兩次，她也沒停。'],
      ['narr', '隔天一早，紅綃去回了班主。回來的時候，順手搶走了艾山手上的辣椒罐。'],
      ['hongxiao', '我不去了，因為這裡有人替我留飯。少掌櫃，以後他的羊肉要放多少辣，都歸我管。'],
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
  'lian.1':      { name: '千絲豆腐',   ing: { tofu: 4 },                serve: '一碗清湯，豆腐絲切得跟頭髮一樣細，在湯裡散開像一朵白菊。' },
  'lian.3':      { name: '林家千絲羹', ing: { tofu: 2 },                serve: '用那把有缺口的舊刀切的豆腐羹，豆腐絲又細又勻，在湯裡整整齊齊地散開。' },
  'mo.1':        { name: '開倉粥',     ing: { rice: 6 },                serve: '一大鍋白粥抬到門口，一人一碗，最後一碗留給白墨。' },
  'shan.2':      { name: '平安酒',     ing: { wine: 2 },                serve: '兩碗溫好的米酒擺上石桌，一碗給鐵山，一碗給那少年。' },
  'jiu.1':       { name: '月桂溫酒',   ing: { wine: 3, osmanthus: 1 },  serve: '月桂花泡過的米酒，溫好了端上屋頂。' },
  'xuan.2':      { name: '清茶泡飯',   ing: { tea: 2, rice: 2 },        serve: '兩碗清茶泡飯，一碗擺在墳前，一碗玄塵自己吃。' },
  'jinling.1':   { name: '焦底糖粥',   ing: { rice: 4, sugar: 3 },      serve: '一鍋白糖粥，鍋底焦了一層。金鈴先刮的是鍋底。' },
  'shenyan.1':   { name: '辣子擀麵',   ing: { flour: 4, chili: 2 },     serve: '三碗手擀麵，第三碗多加了兩勺辣油。' },
  'aishan.2':    { name: '沙海羊腿',   ing: { lamb: 3, cumin: 2 },      serve: '整隻烤羊腿抹滿孜然，請鎮上年過六十的老人來吃。' },
  'baizhi.1':    { name: '參棗湯',     ing: { dates: 3, ginseng: 1 },   serve: '燉好的參棗湯，一碗給孩子，一碗塞進白芷手裡。' },
  'baizhi.3':    { name: '靈芝夜茶',   ing: { lingzhi: 1 },             serve: '一壺靈芝茶，放在白芷寫書的硯台旁邊。' },
  'moyu.2':      { name: '守夜溫酒',   ing: { wine: 2 },                serve: '兩壺溫酒，陪墨羽在舊屋後守一整夜。' },
  'aniu.3':      { name: '兩文陽春麵', ing: { flour: 3, veg: 2 },       serve: '照阿牛頭一回來的樣子，下一碗兩文錢的陽春麵。' },
  // ---- v25questsb.js ----
  'sunpo.1':     { name: '聽雨軒焙茶', ing: { tea: 4 },                 serve: '照聽雨軒「三揀三焙」的法子焙的茶，頭一杯給婆婆。' },
  'qiushui.1':   { name: '船頭烤魚',   ing: { fish: 3 },                serve: '三尾魚在船頭烤得焦香，一路分給沿岸人家。' },
  'laohuai.1':   { name: '溫蜜水',     ing: { honey: 2 },               serve: '一碗溫蜜水。槐伯喝了半碗，剩下的抹在樹上。' },
  'xiefu.1':     { name: '無譜蛋餅',   ing: { egg: 3, flour: 3 },       serve: '一塊有點焦的歪蛋餅，哪本食譜上都找不到。' },
  'lubu.1':      { name: '行軍肉餅',   ing: { pork: 3, flour: 3 },      serve: '又厚又硬的行軍肉餅，第一塊呂布掰了一半給赤兔。' },
  'haire.1':     { name: '岸上魚湯',   ing: { fish: 2, tofu: 2 },       serve: '鮮魚燉豆腐，湯熬得奶白。海若守著鍋，一步都不肯走。' },
  'tiangu.1':    { name: '蜜熬紅豆',   ing: { honey: 3 },               serve: '野蜂蜜分三回下，紅豆熬到自己起沙。' },
  'hailao.1':    { name: '七碗湯',     ing: { fish: 3, chili: 2 },      serve: '一大鍋辣魚湯，紅得嚇人。先盛七碗，擺在空位上。' },
  'zhongwan.1':  { name: '三日酒釀',   ing: { rice: 5 },                serve: '一碗甜酒釀，米粒軟爛，帶一點酒香。' },
  // ---- v26quests.js（MQ26_STEPS 接在後面的步驟） ----
  'qing.4':      { name: '山門年酒',   ing: { wine: 3 },                serve: '三罈年酒用紅繩紮好。師父嘴上不喝，除夕總會偷喝一杯。' },
  'jiu.4':       { name: '雪蓮月酒',   ing: { lotus: 3, wine: 3 },      serve: '三壺雪蓮酒擺上屋頂，對著狐仙古林多放一只杯子。' },
  'xuan.4':      { name: '靈芝齋湯',   ing: { lingzhi: 2 },             serve: '靈芝熬的齋湯，先在荒山上供一碗，剩下的帶回來喝。' },
  'jinling.4':   { name: '金鈴糖人',   ing: { sugar: 6, honey: 3 },     serve: '舊模子印的小糖人擺滿一案板。金鈴吃了兩塊就膩了。' },
  'shenyan.4':   { name: '團圓酒',     ing: { wine: 2 },                serve: '靠窗一桌，三副碗筷，兩壺酒。兩個空位先斟滿。' },
  'aishan.4':    { name: '送行烤羊',   ing: { lamb: 4, cumin: 4 },      serve: '炭火上的烤羊抹滿孜然，駝隊的兄弟一人一大塊。' },
  'baizhi.4':    { name: '參芝湯',     ing: { ginseng: 2, lingzhi: 2 }, serve: '照師父那張半截方子熬了七天。第一碗敬師父，第二碗白芷自己喝。' },
  'sunpo.3':     { name: '雲來茶餅',   ing: { tea: 10 },                serve: '新茶壓成餅之前，先沏一壺給婆婆嚐。' },
  'lubu.3':      { name: '無雙牛肉',   ing: { beef: 6, wine: 6 },       serve: '一桌牛肉配六罈酒擺在馬廄前，呂布吃給赤兔看。' },
  'haire.3':     { name: '歸人魚湯',   ing: { fish: 6, shrimp: 4 },     serve: '一大鍋魚蝦湯，一碗一碗擺在後院，對著東邊。' },
  'tiangu.3':    { name: '不賣紅豆沙', ing: { redbean: 8, sugar: 6 },   serve: '從黃昏熬到半夜的紅豆沙。這一鍋不賣。' },
  'zhongwan.3':  { name: '除夕桂花茶', ing: { tea: 8, osmanthus: 4 },   serve: '一壺桂花茶。鍾晚捧著杯子，很慢很慢地喝完。' },
  // ---- v29rivals.js ----
  'huiming.1':   { name: '素東坡肉',   ing: { tofu: 4, mushroom: 4 },   serve: '豆腐壓了一夜、炸了三遍，再用香菇汁煨成的素東坡肉。' },
  'xueshou.1':   { name: '雪白雞粥',   ing: { rice: 4, chicken: 3 },    serve: '一鍋雞粥，雪白的，一點紅都沒有。' },
};
