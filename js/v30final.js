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
  buqian: { name: '步千山', look: { skin: '#e8c8a0', hair: '#4a3a2a', style: ['hat', 'beard'], acc: '#b89a5a', cloth: '#5a7a6a', clothS: '#3e5a4c', accent: '#e8dcb0', pants: '#4a4034' } },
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
      ['narr', '拾光低頭喝湯，喝得很慢。那碗湯鹹了一點，可是誰也沒有說。']] });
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
    } catch (e) { }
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
    try { chips = Collect2.items().map(i => `<span class="fin-chip">${i.name} ${Math.min(i.have, i.total)}/${i.total}</span>`).join(''); } catch (e) { }
    return `<div class="fin-cele"><div class="fin-cele-star">✦ ✦ ✦</div><h2>萬象之卷・全數收齊</h2>
      <p>夥伴、主線、支線、菜譜、圖鑑、頭目，一樣都沒落下。</p>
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
    L.hr('一定是。我跟你們一起去，因為在那種地方，我的燈比什麼都有用。');
    L.push([B, '掌櫃的如果要去看，在下就把圖給你。在下別的都不求，只要你回來告訴在下，裡頭一共有幾步就行了。'],
    ['player', '好，我回來一步一步數給你聽。']);
    L.n('【碎裂迴廊】夜間祕境多了「碎裂迴廊」。前三層往下各有一道砂牆。');
    return L;
  },
  ask() {
    if (!Final.started() || G.final.stage !== 'guest') return;
    if (typeof Game !== 'undefined' && (Game.phase === 'business' || Game.phase === 'explore')) return UI.toast('打烊之後再去找他');
    try { UI.closeModal(); } catch (e) { }
    UI.dialog(Final.askLines(), () => {
      G.final.stage = 'open'; Final.sync();
      try { UI.renderTop(); if (UI.renderTabBody) UI.renderTabBody(); } catch (e) { }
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
    L.push([X, '嗯。妳等到了，老夫也等到了。'],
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
    try { Game.phase = 'ending'; UI.renderTop(); } catch (e) { }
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
    L.hr('門口那盞燈，今晚本來可以熄了。……還是留著吧。以後它是為了晚到的客人點的，不是為了我自己。');
    if (G.partner && G.companions[G.partner]) L.push([G.partner, '那明年的今天，你也要在。後年的也是。'], ['player', '嗯。這一次，說了算數。']);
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
      UI.dialog(Final.joinLines(), () => { Final._joining = false; Final.join(); try { UI.renderTop(); if (UI.renderPrep) UI.renderPrep(); } catch (e) { } });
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
    for (const k of keys) { try { localStorage.removeItem(k); } catch (e) { } }
  },
  finish(mode) {
    if (mode === true) mode = 'good'; else if (mode === false || !mode) mode = 'bad';
    try { if (typeof Game !== 'undefined') Game.phase = 'ending'; } catch (e) { }
    const good = mode === 'good';
    if (good) G.final.broken = true;
    const html = good ? Final.reportHTML() : mode === 'spare' ? Final.spareHTML() : Final.badHTML();
    try { if (typeof Achv !== 'undefined' && Achv.check) Achv.check(true); } catch (e) { }
    try { State.clearSave(); } catch (e) { }
    if (good) {
      try { localStorage.setItem(FINAL_KEY, JSON.stringify({ v: 4, name: G.playerName, gender: G.gender, cycles: typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1, t: Date.now(), html })); } catch (e) { }
      Final.wipe();
    } else {
      try { const EV = Chronicle.evaluate(); if (typeof Cycle !== 'undefined') Cycle.recordClear(EV, false); } catch (e) { }
    }
    try { if (typeof Regret !== 'undefined') Regret.clear(); } catch (e) { }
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
  home() { try { location.reload(); } catch (e) { } },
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
  const wrap = (obj, k) => { if (!obj || typeof obj[k] !== 'function') return; const f0 = obj[k]; obj[k] = function () { Final.sync(); return f0.apply(this, arguments); }; };
  if (typeof Explore !== 'undefined') {
    ['openAreas', 'deeperState', 'explore', 'descend', 'areaEvents'].forEach(k => wrap(Explore, k));
    const un0 = Explore.unlocked;
    Explore.unlocked = function (id) { Final.sync(); if (id === 'jie') return Final.open() ? { ok: true } : { ok: false, why: '？？？' }; return un0.apply(this, arguments); };
    // v44：最終主線開啟後，跨周目出戰碎裂迴廊與砂衛不受客棧 Lv1 僅能帶 1 人的限制，直接允許帶 2 名夥伴（3 人小隊）
    const mm0 = Explore.maxMates;
    if (mm0) Explore.maxMates = function () { return Final.open() ? 2 : mm0.apply(this, arguments); };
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
    // 打倒司歲之後一離開祕境：敲碎＝真結局、不敲碎＝沙漏之內、沒有仙勺＝壞結局
    const close0 = Explore.close;
    Explore.close = function () {
      Final.sync();
      if (!Explore.headless && Final.ending()) return;
      return close0.apply(this, arguments);
    };
    // 打倒司歲（有仙勺）之後，畫面一回到祕境就跳出「敲不敲碎」的抉擇
    const rd0 = Explore.render;
    Explore.render = function () {
      const out = rd0.apply(this, arguments);
      try { if (!Explore.headless && Explore.run && Final.started() && G.final.choose === 'pending') Final.choose(); } catch (e) { }
      return out;
    };
  }
  if (typeof Bestiary !== 'undefined') { wrap(Bestiary, 'ids'); wrap(Bestiary, 'where'); }
  // 殘影不算進圖鑑的數量
  if (typeof Bestiary !== 'undefined' && Bestiary.killed) Bestiary.killed = function () { const B = (G && G.bestiary) || {}; return Object.keys(B).filter(k => !/^echo_/.test(k) && ENEMIES[k] && B[k].k > 0).length; };
  if (typeof Warp !== 'undefined') Object.keys(Warp).forEach(k => { if (typeof Warp[k] === 'function') wrap(Warp, k); });

  // 雲中食仙的特別挑戰：開店前上門（排在天璇、晏七味之後）
  if (typeof Duel !== 'undefined') {
    const fs0 = Duel.finishSpecial;
    Duel.finishSpecial = function (won) { if (this.sp === SHIXIAN_DUEL) return Final.sxFinish(won); return fs0 ? fs0.apply(this, arguments) : undefined; };
  }
  if (typeof Hearts !== 'undefined') {
    const dt0 = Hearts.duelToday, d0 = Hearts.duel;
    Hearts.duelToday = function () { return dt0.apply(this, arguments) || Final.sxToday(); };
    Hearts.duel = function (next) {
      const after = Final.sxToday() ? () => Final.sxDuel(next) : next;
      if (dt0.apply(Hearts)) return d0.call(Hearts, after);
      after();
    };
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
    const up0 = Sim.update, dr0 = Sim.draw;
    Sim.update = function (dt) {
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
      } catch (e) { }
      return out;
    };
    Sim.draw = function (g, opts) {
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

  window.addEventListener('load', () => {
    if (typeof Game === 'undefined') return;
    const bd0 = Game.beginDay;
    Game.beginDay = function (notes) {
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
    };
    // 夜晚：料理對決當天，食仙留下來說話
    const tn0 = Game.toNight;
    Game.toNight = function () {
      if (Final.started() && G.final.night) { const k = G.final.night; G.final.night = null; return UI.dialog(Final.nightLines(k), () => tn0.apply(this, arguments)); }
      return tn0.apply(this, arguments);
    };
    // 主畫面：真結局紀錄（多周目存檔已刪除，紀錄還在）；選擇不敲碎的那條路
    const st0 = Game.showTitle;
    Game.showTitle = function () {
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
      } catch (e) { }
      return out;
    };
    // 準備畫面：雲中食仙今天會來／約好哪天來
    if (typeof UI !== 'undefined' && UI.renderFeedPrep) {
      const rf0 = UI.renderFeedPrep;
      UI.renderFeedPrep = function () {
        const out = rf0.apply(this, arguments);
        try {
          const box = document.querySelector('#feed .prep-info'), F = Final.started() ? G.final : null;
          if (box && F && Final.open() && Final.clue('c4') && !Final.key('k4') && !F.done && !F.choose && F.sxNext != null) {
            box.insertAdjacentHTML('beforeend', Final.sxToday() ? '<div class="warn">☁ 雲中食仙今天會在開店前上門比試料理（賭注：雲中仙勺）。</div>'
              : G.day < F.sxNext && F.sxNext < TOTAL_DAYS ? `<div class="duel-intel none">☁ 雲中食仙約在${State.dateStr(F.sxNext)}開店前上門。練熟的菜（熟練 90 以上）加分，手生的（不到 50）扣分。</div>` : '');
          }
        } catch (e) { }
        return out;
      };
    }
    if (typeof UI !== 'undefined' && UI.moreQuests) { const mq0 = UI.moreQuests; UI.moreQuests = function (kind) { const h = mq0.apply(this, arguments) || ''; return kind === 'main' ? h + Final.questHTML() : h; }; }
    if (typeof UI !== 'undefined' && UI.renderTop) { const rt0 = UI.renderTop; UI.renderTop = function () { Final.sync(); return rt0.apply(this, arguments); }; }
    try { const cr = Cycle.clearRec(), cf = cr && cr.carry && cr.carry.final; if (document.querySelector('#overlay .title-screen') && (Final.rec() || (cf && (cf.spared || cf.broken)))) Game.showTitle(); } catch (e) { }
  });
})();
