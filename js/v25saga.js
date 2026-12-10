// ============================================================
//  v25：四條仙俠主線
//  ・舊三條主線（林家沉冤／古墓夜哭／狐仙舊約）改列為角色支線（story.js 裡 kind 改成 side）
//  ・新主線：
//      x1 仙魔之約——太清仙盟與玄冥宗都盯著桃溪底下的靈脈，客棧是兩邊都能落腳的中立地；臘月初八要選一邊（或第三條路）
//      x2 地脈將枯——三枚鎮脈釘（礦坑的地火、將軍陵的陰泉、青丘的靈木）鬆了，地氣在漏
//      x3 雲來舊事——匾額、地窖的石井、叔父出門的真相：這間客棧本身就是一道「界」
//      x4 天門將開——一甲子一開的天門；接引使來人間找「至誠之人」
//    四條在十二月初八匯成一場抉擇（saga_finale）。真結局＝四條都不是「未竟」＋名聲 2500。
//  ・夜裡上門的客人（Saga.guests）：仙盟、魔宗、老跑堂、接引使——交談花一個行動點
//  旗標都放在 G.dungeon.flags（sx* 仙魔、sv* 地脈、sg* 舊事、st* 天門、sagaFinale）
//  （載入順序：… → v25questsb → v25saga → v25arena → …）
// ============================================================

const SAGA_IDS = ['x1', 'x2', 'x3', 'x4'];
const SAGA_OLD = ['m1', 'm2', 'm3'];
const SAGA_NAILS = ['lavagolem', 'zombieking', 'blackfox'];
const SAGA_FINALE = SD(12, 8);
const SAGA_KEY = 'yunlai_saga_v1';   // 上一輪的抉擇（下一輪會有人覺得似曾相識）

Object.assign(NPCS, {
  wei: { name: '衛清商', look: { skin: '#f6d3b3', hair: '#1a1a24', style: ['topknot'], acc: '#e8f0ff', cloth: '#eef2fa', clothS: '#c0cce0', accent: '#6a9ad0', pants: '#8a94a8' } },
  yin: { name: '殷照夜', look: { skin: '#f3cba8', hair: '#2a1018', style: ['long', 'flower'], acc: '#a01828', cloth: '#7a1a2a', clothS: '#521018', accent: '#1a1418', pants: '#2a1418' } },
  qinlao: { name: '秦老', look: { skin: '#d8a880', hair: '#d8d4cc', style: ['bald', 'beard'], cloth: '#6a6a5a', clothS: '#4a4a3e', accent: '#a08a5a', pants: '#3a3428' } },
  heshi: { name: '鶴使', look: { skin: '#f8f0e8', hair: '#f4f4fa', style: ['bun'], acc: '#d04040', cloth: '#fafafa', clothS: '#d0d4e0', accent: '#d04040', pants: '#2a2a34' } },
});

const Saga = {
  f(k) { return G.dungeon.flags[k]; },
  set(k, v = true) { G.dungeon.flags[k] = v; },
  add(k, n = 1) { G.dungeon.flags[k] = (G.dungeon.flags[k] || 0) + n; },
  nails() { return SAGA_NAILS.filter(k => G.dungeon.bosses[k]).length; },
  ng() { return typeof Cycle !== 'undefined' && Cycle.ng(); },
  done(MR) { MR = MR || Story.mainResults(); return SAGA_IDS.filter(k => MR[k] && MR[k] !== 'fail').length; },
  thirdWay() { return !!(Saga.f('sgWard') && Saga.f('svRitual') && Saga.nails() >= 2); },
  prev() { try { return localStorage.getItem(SAGA_KEY) || null; } catch (e) { return null; } },
  // 現在做得出來、符合條件的菜裡最好的一道
  dish(pred) {
    const L = Object.keys(G.recipes).filter(id => RECIPE[id] && pred(RECIPE[id]) && State.canMake(id));
    L.sort((a, b) => RECIPE[b].tier - RECIPE[a].tier || RECIPE[b].price - RECIPE[a].price);
    return L.length ? RECIPE[L[0]] : null;
  },
  serve(r) { State.consume(r.id); const rec = G.recipes[r.id]; if (rec) rec.mastery = Math.min(100, rec.mastery + 1); },

  // ---------- 夜裡上門的客人 ----------
  guests() {
    const out = [], f = Saga.f;
    if (G.day >= SAGA_FINALE && f('sagaFinale')) return out;
    if (f('sgSign') && !f('sgElder') && G.day >= SD(2, 5)) out.push({ id: 'qinlao', npc: 'qinlao', sub: '在門口站了很久的老人，一直望著那塊匾額', talk: Saga.talkElder });
    if (f('sxStart') && !f('sxXian1')) out.push({ id: 'wei1', npc: 'wei', sub: '白衣佩玉的客人，獨自坐在靠窗的位子', talk: Saga.talkXian1 });
    if (f('sxStart') && !f('sxMo1')) out.push({ id: 'yin1', npc: 'yin', sub: '紅衣的客人，把酒杯轉了一圈又一圈', talk: Saga.talkMo1 });
    if (f('sxOffer') && !f('sxXian2')) out.push({ id: 'wei2', npc: 'wei', sub: '他今晚沒有佩劍', talk: Saga.talkXian2 });
    if (f('sxOffer') && !f('sxMo2')) out.push({ id: 'yin2', npc: 'yin', sub: '她今晚沒有點酒', talk: Saga.talkMo2 });
    if (f('stRecord') && f('stEnvoy') !== 'pass' && (G.rep >= 1800 || G.day >= SD(11, 5))) out.push({ id: 'heshi', npc: 'heshi', sub: f('stEnvoy') ? '他又來了，面前還是空的' : '不知何時坐在大堂角落的人，衣上沒有一點塵', talk: Saga.talkEnvoy });
    return out;
  },
  guestHTML() {
    const L = Saga.guests();
    if (!L.length) return '';
    return `<h3 class="saga-h">夜裡上門的客人 <small>有些話，只在打烊後說</small></h3><div class="llist">${L.map(g => {
      const N = NPCS[g.npc];
      return `<div class="lcard saga-guest"><img class="pt" src="${portraitURL(N.look, 4)}" alt=""><div class="lc-main"><b>${N.name}</b><small>✦ 與主線有關</small><div class="sub">${g.sub}</div></div><button class="btn sm primary" data-act="sagaTalk" data-id="${g.id}" ${!State.apOK() ? 'disabled' : ''}>交談</button></div>`;
    }).join('')}</div>`;
  },
  talk(id) {
    const g = Saga.guests().find(x => x.id === id);
    if (!g || !State.apOK()) return;
    UI.spendAP();
    const lines = g.talk();
    UI.renderTop();
    UI.dialog(lines, () => { UI.renderTop(); UI.renderNight(); });
  },

  // —— 雲來舊事：老跑堂 ——
  talkElder() {
    Saga.set('sgElder');
    return [
      ['narr', '老人被請進大堂，卻不肯坐，只是伸手摸了摸櫃檯的邊角——那裡有一道很舊的刻痕。'],
      ['qinlao', '這一刀是我刻的。那年我九歲，偷了先生的小刀想刻自己的名字，才刻一個字就被逮著了。'],
      ['qinlao', '先生沒打我。他說：「刻吧。往後客人問起，你就說這間客棧有你一份。」'],
      ['player', '先生……是指雲來子？'],
      ['qinlao', '你看過匾額背後的字了。好，那我這趟沒白來。'],
      ['qinlao', '六十年前，這塊地上沒有客棧，只有一口井。那年冬天，天上裂了一道口子，井裡的水往天上流，桃溪三天三夜沒有天亮。'],
      ['qinlao', '先生是山上下來的人。別的仙長都說要把井封死，只有他不肯。他說，井封了，這一方水土也就死了。'],
      ['qinlao', '後來他在井上蓋了這間客棧，掛了那塊匾，然後……我就再也沒見過他。'],
      ['qinlao', '只剩一句話留給後來的掌櫃：「燈別滅，門別關。客至如雲，則界不破。」'],
      ['qinlao', '孩子，地窖那道石門，鑰匙在你叔父手上。他要是信得過你，會給你的。'],
      ['narr', '老人喝完一碗熱茶就走了。櫃檯邊角的那道刻痕，是一個歪歪扭扭的「秦」字。'],
    ];
  },
  // —— 仙魔之約：仙盟 ——
  talkXian1() {
    Saga.set('sxXian1');
    const tea = Saga.dish(r => r.cat === '茶酒' || r.tags.includes('清'));
    const L = [
      ['wei', '太清仙盟，執律使衛清商。掌櫃不必多禮，我今晚只是客人。'],
      ['wei', '你可知道這間客棧底下是什麼？'],
      ['wei', '是「桃源靈脈」的脈眼。方圓三百里的地氣，都從這一口井裡進出。'],
      ['wei', '六十年前天門一開，靈脈暴湧，桃溪死了四成的人。沒有妖物作亂，是靈氣太重，凡人的身子撐不住。'],
      ['wei', '仙盟在三處釘下鎮脈釘，才把它壓住。如今釘子鬆了，天門又要開了。'],
      ['wei', '所以盟裡的意思是：這一次，連脈眼一起封。'],
      ['player', '封了之後，桃溪會怎麼樣？'],
      ['wei', '……田會瘦，井會淺，三代之後，這裡會是一座尋常的荒鎮。可是人都會活著。'],
      ['wei', '我師父就是當年釘釘子的人。他釘完第三枚，沒能走下山。掌櫃，我不是來討價還價的。'],
    ];
    L.push(['narr', '他說完，才低頭看向面前那只空杯。', tea ? [
      C(`替他沏上一份「${tea.name}」`, () => { Saga.serve(tea); Saga.add('sxTX'); G.rep += 20;
        return [['narr', '衛清商端起來聞了聞，眉頭鬆開了一點。'], ['wei', '……山上的茶，端到手裡都涼了。'], ['wei', '這一杯，我記下了。'], ['narr', '（仙盟對雲來客棧多了一分敬意。名聲 +20）']]; }),
      C('只是替他把燈撥亮', () => [['wei', '多謝。夜路我走慣了，不必送。']]),
    ] : undefined].filter(x => x !== undefined));
    return L;
  },
  talkMo1() {
    Saga.set('sxMo1');
    const hot = Saga.dish(r => r.tags.includes('辣') || r.tags.includes('醇'));
    const L = [
      ['yin', '玄冥宗，殷照夜。外頭的人叫我們「魔宗」——掌櫃要是害怕，我這就走。'],
      ['player', '進了門就是客人。妳的酒還沒喝完。'],
      ['yin', '呵。難怪那個姓衛的也肯坐在這裡。'],
      ['yin', '他一定跟你說了，六十年前靈脈暴湧死了多少人。他沒說的是三百年前的事。'],
      ['yin', '三百年前，仙盟封了另一處脈眼，叫歸墟。封得乾乾淨淨。'],
      ['yin', '第一年，井乾了。第十年，田裡長不出東西。第三十年，生下來的孩子十個裡有三個活不過冬天。'],
      ['yin', '活下來的人離開那裡，四處討生活，會一點粗淺的吐納，就被叫做「魔」。那就是玄冥宗。'],
      ['yin', '我們不要誰的命。只要天門開的那一夜，把這口井整個打開，讓地氣流回歸墟。'],
      ['player', '打開之後，桃溪會怎麼樣？'],
      ['yin', '……山裡的東西會醒得更多。體弱的人，也許會病。我不騙你。'],
    ];
    L.push(['narr', '她把空了的酒杯倒扣在桌上。', hot ? [
      C(`端上一份「${hot.name}」`, () => { Saga.serve(hot); Saga.add('sxTM'); G.rep += 20;
        return [['narr', '殷照夜吃了一口，停了很久。'], ['yin', '……歸墟的老人說，從前家鄉的菜就是這個味道。我以為他們是在騙小孩。'], ['narr', '（玄冥宗對雲來客棧多了一分好感。名聲 +20）']]; }),
      C('只是替她把酒添滿', () => [['yin', '夠了。再喝，我就要說真心話了。']]),
    ] : undefined].filter(x => x !== undefined));
    return L;
  },
  talkXian2() {
    Saga.set('sxXian2');
    return [
      ['narr', '衛清商把一枚裂成兩半的玉佩放在桌上。'],
      ['wei', '這是我師父的。他釘下第三枚鎮脈釘的時候，玉碎了，人也沒了。'],
      ['wei', '我從小聽的是：封脈是大義，捨一地而救一方。我信了三十年。'],
      Saga.f('sxRelic') ? ['wei', '可是荒山那面殘旗……你們也看見了吧。當年燒村的那一把火，卷宗裡一個字都沒有。'] : ['wei', '可是這一年我翻遍了盟裡的卷宗，有些事，卷宗裡一個字都沒有。'],
      ['wei', '掌櫃，我還是會照盟裡的意思做。這是我的職分。'],
      ['wei', '但臘月初八那天，你要是有別的路，真的走得通的路——'],
      ['wei', '我會把劍收在鞘裡，聽你說完。'],
      Saga.f('sxTX') >= 1 ? ['narr', '他起身時，在桌上留下了茶錢，比該給的多了一倍。'] : ['narr', '他起身走了，玉佩卻忘了帶走。隔天清早，玉佩已經不在桌上。'],
    ];
  },
  talkMo2() {
    Saga.set('sxMo2');
    return [
      ['narr', '殷照夜從袖中取出一隻小小的布老虎，針腳歪歪扭扭的。'],
      ['yin', '我弟弟的。他今年該十二歲了，可是看起來只有七歲。'],
      ['yin', '歸墟出生的孩子，骨頭裡缺一口地氣。大夫說，再過兩個冬天，他就長不動了。'],
      ['yin', '宗裡的長老說：開脈是大義，亂一地而活一族。我聽了二十年，從沒懷疑過。'],
      Saga.f('sxRelic') ? ['yin', '可是荒山那柄斷劍……餵進靈脈的血，是我們的人下的手。長老從來不提。'] : ['yin', '可是這一年我在鎮上看著——賣菜的、挑水的、你們店裡那些吵吵鬧鬧的人。'],
      ['yin', '我還是會照宗裡的意思做。我弟弟等不了。'],
      ['yin', '但臘月初八那天，你要是有別的路，不是哄人的那種——'],
      ['yin', '我會讓我的人先把刀放下，聽你說完。'],
      Saga.f('sxTM') >= 1 ? ['narr', '她走的時候，把那隻布老虎留在了櫃檯上：「先放你這兒。這裡暖和。」'] : ['narr', '她把布老虎收回袖中，推門走進了夜色。'],
    ];
  },
  // —— 天門將開：接引使 ——
  talkEnvoy() {
    const d = Saga.dish(r => r.tier >= 4);
    if (Saga.f('stEnvoy') === 'talk') {   // 第二次以後：灶上有東西了再來
      if (!d) return [['heshi', '灶還是冷的。不急，我在上面等了六十年，不差這幾天。'], ['narr', '（要是做得出一道四星以上的菜就好了……）']];
      Saga.serve(d); Saga.set('stEnvoy', 'pass'); G.rep += 60;
      return [['narr', `你把「${d.name}」端到他面前。鶴使吃得很慢，一粒米都沒剩。`], ['heshi', '火候是凡人的火候，食材是凡間的食材。'], ['heshi', '可是做這道菜的人，一直在想吃的人吃不吃得慣。……六十年了，這一點沒變。'],
        ['heshi', '臘月初八，天門會開在你們屋頂上。到時候，我再來問你一句話。'], ['narr', '一眨眼，位子空了，桌上留著一根白色的羽毛。（名聲 +60）']];
    }
    const L = [
      ['narr', '那人面前沒有茶，也沒有酒。你不記得有誰替他開過門。'],
      ['heshi', '掌櫃不必想了。門是關著的，我是從上面下來的。'],
      ['heshi', '天門每一甲子開一次。開之前，照例要有人下來走一趟，看看人間這六十年，有沒有養出一個「至誠之人」。'],
      ['heshi', '上一回，我看中的人就站在你現在站的地方。他說他不走。'],
      ['player', '……雲來子。'],
      ['heshi', '他說：「我這口鍋還熱著，客人還沒吃飽。」然後就把自己掛到門楣上去了。六十年，一步沒挪。'],
      ['heshi', '所以這一回，我不問誰想走。我只吃一頓飯。'],
    ];
    if (d) L.push(['heshi', '把你們店裡最拿得出手的東西端上來。', [
      C(`端上「${d.name}」`, () => { Saga.serve(d); Saga.set('stEnvoy', 'pass'); G.rep += 60;
        return [['narr', '鶴使吃得很慢，一粒米都沒剩。'], ['heshi', '火候是凡人的火候，食材是凡間的食材。'], ['heshi', '可是做這道菜的人，一直在想吃的人吃不吃得慣。……六十年了，這一點沒變。'],
          ['heshi', '臘月初八，天門會開在你們屋頂上。到時候，我再來問你一句話。'], ['narr', '一眨眼，位子空了，桌上留著一根白色的羽毛。（名聲 +60）']]; }),
      C('「小店只有家常菜。」', () => { Saga.set('stEnvoy', 'talk');
        return [['heshi', '家常菜也是菜。可惜今晚灶冷了。'], ['heshi', '過幾天，我再來。'], ['narr', '一眨眼，位子空了。']]; }),
    ]]);
    else { Saga.set('stEnvoy', 'talk'); L.push(['heshi', '……今晚的灶上，沒有拿得出手的東西啊。'], ['heshi', '無妨。過幾天，我再來。'], ['narr', '一眨眼，位子空了。（要是當時做得出一道四星以上的菜就好了……）']); }
    return L;
  },

  // ---------- 臘月初八：四條線匯在一起 ----------
  finaleLines() {
    const f = Saga.f, n = Saga.nails(), tx = f('sxTX') || 0, tm = f('sxTM') || 0;
    const L = [
      ['narr', '臘月初八，天還沒亮，整個桃溪鎮就被照醒了。'],
      ['narr', '客棧的屋頂上方，夜空裂開一道淡金色的口子，像有人從裡面把天幕掀起了一角。井水在地窖裡嗡嗡作響。'],
    ];
    if (f('stStart')) L.push(['narr', '那道你們看了大半年的裂痕，終於全開了——天門。']);
    L.push(['narr', '門板還沒卸下，門外已經站滿了人。左邊一色白衣，右邊一色玄紅，中間隔著雲來客棧的門檻。']);
    L.push(['wei', f('sxXian1') ? '掌櫃。時辰到了。' : '太清仙盟執律使，衛清商。掌櫃，你腳下這口井，今天必須封。']);
    L.push(['yin', f('sxMo1') ? '掌櫃。我也到了。' : '玄冥宗，殷照夜。掌櫃，你腳下這口井，今天必須開。']);
    L.push(['wei', '天門一開，靈脈就會往上湧。封脈的陣已經布好，只等掌櫃讓出地窖。']);
    L.push(['yin', '破脈的人也在鎮外等著。只等掌櫃讓出地窖。']);
    if (n >= 3) L.push(['narr', '地窖裡的井水漲到了井口，卻一滴也沒有溢出來——三處鎮脈釘都已歸位，地氣走得又穩又緩。']);
    else if (n >= 1) L.push(['narr', `地窖裡的井水忽漲忽落。鎮脈釘只歸位了 ${n} 處，地氣還在別的地方漏。`]);
    else L.push(['narr', '地窖裡的井水劇烈地翻湧。三處鎮脈釘沒有一處歸位，整條靈脈都在發抖。']);
    if (f('stEnvoy')) L.push(['narr', '屋脊上不知何時多了一個白衣人，手裡捏著一根羽毛，像在等一齣戲開場。']);
    if (f('sgWard')) L.push(['narr', '門楣上，「客似雲來」四個字一筆一筆亮了起來，光不刺眼，像灶膛裡的火。兩邊的人都退了半步。']);
    else L.push(['narr', '門楣上的舊匾額一動不動。——人氣還不夠，這塊匾，還撐不起一道界。']);
    const third = Saga.thirdWay();
    const opts = [
      C('「請仙盟封脈。」', () => Saga.choose('xian')),
      C('「讓玄冥宗開脈。」', () => Saga.choose('mo')),
    ];
    if (third) opts.push(C('「誰也不必讓——進來，吃飯。」', () => Saga.choose('ren')));
    L.push(['narr', third ? '所有人都在等你開口。' : '所有人都在等你開口。（匾額沒有回應，地脈也還不穩，這間客棧撐不起第三條路。）', opts]);
    return L;
  },
  choose(k) {
    const f = Saga.f, n = Saga.nails(), tx = f('sxTX') || 0, tm = f('sxTM') || 0;
    Saga.set('sxChoice', k);
    try { localStorage.setItem(SAGA_KEY, k); } catch (e) { }
    if (typeof Journal !== 'undefined' && Journal.add) Journal.add('✦', `臘月初八的抉擇：${{ xian: '請仙盟封脈', mo: '讓玄冥宗開脈', ren: '續雲來之約' }[k]}`);
    const L = [];
    if (k === 'xian') {
      G.rep += 250; G.potions.elixir = (G.potions.elixir || 0) + 3; G.money += 2000;
      L.push(['wei', '……多謝掌櫃成全。'],
        ['narr', '白衣人魚貫走進地窖。七七四十九道符落在井口，井水一寸一寸沉了下去，最後只剩井底一汪清淺的水。'],
        n >= 3 ? ['wei', '三釘俱在，脈眼不必封死。我替你留了一線——田會慢慢瘦，可是不會荒。這是我能做的全部。'] : ['wei', '釘子不全，只能封死。桃溪往後……是一座尋常的鎮子了。抱歉。'],
        ['yin', tm >= 1 ? '……掌櫃，那天的菜很好吃。可惜，往後歸墟的人吃不到了。' : '好。好得很。六十年後，我們的孩子會再來。'],
        ['narr', '玄紅色的人影退得很快，像潮水。殷照夜走在最後，沒有回頭。'],
        ['wei', '盟裡的謝禮，稍後送到。……掌櫃，這間客棧，往後就只是客棧了。'],
        ['narr', '【主線「仙魔之約」——太清封脈】名聲 +250、2000 文、九轉還魂丹 ×3。']);
    } else if (k === 'mo') {
      G.rep += 120; G.stone += 40; if (typeof Soul !== 'undefined') Soul.give(300); else G.po = (G.po || 0) + 300;
      for (const id of U.shuffle(State.rareIds().filter(x => !INGREDIENTS[x].xian)).slice(0, 4)) G.stock[id] = (G.stock[id] || 0) + 2;
      L.push(['yin', '……掌櫃，這一句話，歸墟的人會記三百年。'],
        ['narr', '玄紅色的人影走進地窖。井口的舊封條一張一張燒成灰，井水轟然漲起，化成一道看不見的河，往西北流去。'],
        n >= 3 ? ['yin', '三釘俱在，水走得很穩。山裡的東西會多醒幾隻，可是不會衝下山。我的人會留一隊在鎮外，守到開春。'] : ['yin', '釘子不全，水走得太急……山裡的東西會醒很多。夜裡，把門關好。'],
        ['wei', tx >= 1 ? '掌櫃。……我還是會回來喝茶。只是下一回，我得帶著劍。' : '掌櫃，你今天放出去的東西，往後要拿命來還。'],
        ['narr', '白衣人御劍而去。衛清商走在最後，在門檻外站了一會兒。'],
        ['yin', '後院那塊地，明年種什麼都會長得很好。算是歸墟的一點心意。'],
        ['narr', '【主線「仙魔之約」——玄冥開脈】名聲 +120、石材 +40、魄 +300、珍稀食材數種。']);
    } else {
      G.rep += 400; G.money += 3000; G.potions.elixir = (G.potions.elixir || 0) + 1; if (typeof Soul !== 'undefined') Soul.give(150); else G.po = (G.po || 0) + 150;
      L.push(['player', '六十年前，雲來子祖師跟兩位的前輩立過一個約：燈不滅、門不關，誰也不動這口井。'],
        ['player', '這一年，燈沒滅過，門沒關過。鬆掉的鎮脈釘，我們一處一處扶正了。'],
        ['player', '約還在。我來續。'],
        ['narr', '匾額上的光漫過門檻，像一鍋湯慢慢滾開。地窖裡的井水不再往天上走，也不再往下沉——它順著老河道，一半流向桃溪的田，一半流向西北。'],
        ['yin', '……歸墟那邊，有水聲了。很小，可是有了。'],
        ['wei', '脈眼沒有封，靈氣也沒有暴湧。這不合盟裡任何一條律令。……也不違任何一條。'],
        ['narr', '衛清商把劍收進鞘裡。殷照夜抬了抬手，身後的人把刀放下了。'],
        ['player', '那麼——進來吧。站了一早上，都餓了。在雲來客棧，誰先動手誰洗碗。'],
        ['narr', '那天早上，白衣的和紅衣的擠在同一間大堂裡吃陽春麵，誰也不看誰，可是誰也沒有先走。'],
        f('stEnvoy') ? ['heshi', '六十年前他不肯走，我想了六十年沒想明白。……今天這碗麵，我大概明白了。'] : ['narr', '屋頂上的天門無聲地合上了，像有人輕輕帶上了門。'],
        ['narr', '【主線「仙魔之約」——雲來續約】你成了第三代守約人。名聲 +400、3000 文、九轉還魂丹 ×1、魄 +150。']);
    }
    if (f('stEnvoy') === 'pass') {
      L.push(['heshi', '掌櫃。照例，我得問一句：天門還開著，你走不走？'],
        ['player', '我這口鍋還熱著，客人還沒吃飽。'],
        ['heshi', '……一個字都不差。'], ['narr', '鶴使大笑著一步踏上屋脊，沒入那道金色的口子。天門在他身後合上，落下一場很輕的雪。']);
    } else if (f('stStart')) L.push(['narr', '沒有人被接引。天門在正午合上了，落下一場很輕的雪。']);
    if (Saga.ng()) { Saga.set('stEcho'); L.push(['narr', '雪落下來的時候，你聽見很遠的地方有一聲鐘響。'], ['player', '（這一幕……我是不是已經過過一次了？）']); }
    Saga.set('sagaFinale');
    return L;
  },
  // 年底叔父的話
  endingLines(MR) {
    const k = Saga.f('sxChoice'), L = [];
    if (Saga.f('sgTruth')) L.push(['uncle', '信裡沒說完的，現在可以說了。我這一年，是去替這口井找一條活路——找到最後才發現，活路一直在店裡。']);
    if (k === 'xian') L.push(['uncle', '封脈的事，我在路上就感覺到了——腳下的地，安靜了。'], ['uncle', '師父當年不肯封，是他守得住。你封了，是想護著眼前這些人。……換我站在那裡，大概也會這麼選。']);
    else if (k === 'mo') L.push(['uncle', '回來的路上，西北邊的枯河有水了。……是你開的吧。'], ['uncle', '師父守了一輩子的井，你把它還給了該喝水的人。膽子比我大。往後夜裡，叔父陪你一起守門。']);
    else if (k === 'ren') L.push(['uncle', '我在鎮口就看見了——匾額是亮的。'], ['uncle', '師父等了六十年，我守了三十年，都只是「守」。你是第一個把約「續」下去的人。'], ['uncle', '雲來之約第三代守約人……這塊招牌，我可以放心交給你了。']);
    else L.push(['uncle', '仙盟和玄冥宗的人都還在鎮外等著。……這件事，明年咱們叔姪得一起扛。']);
    return L;
  },
};

// ---------- 舊三條主線：支線的收集條件（圓滿才算完成）、提示、文字 ----------
for (const id of SAGA_OLD) { const q = QUEST[id]; if (q) { q.kind = 'side'; q.wasMain = true; q.full = () => q.result() === 'best'; if (!q.reward) q.reward = { m1: '林家秘傳菜、名聲', m2: '夥伴、荒山的安寧', m3: '叔父的平安' }[id]; } }
if (typeof SIDE_VEIL !== 'undefined' && typeof MAIN_VEIL !== 'undefined') for (const id of SAGA_OLD) if (MAIN_VEIL[id]) SIDE_VEIL[id] = MAIN_VEIL[id];
if (typeof STORY_SRC !== 'undefined') for (const k in STORY_SRC) if (typeof STORY_SRC[k] === 'string') STORY_SRC[k] = STORY_SRC[k].replace(/主線(「(林家沉冤|古墓夜哭|狐仙舊約)」)/, '支線$1');
for (const id in CHAR_SKILLS) for (const s of CHAR_SKILLS[id].skills || []) {
  const full = typeof s.reqFull === 'string' ? s.reqFull : '';
  if (/林家沉冤|古墓夜哭|狐仙舊約|九娘|玄尾|將軍家書/.test(full)) { s.reqFull = full.replace(/^主線/, '支線'); if (typeof s.reqText === 'string') s.reqText = '完成支線任務獲得'; }
}

// ---------- 四條新主線 ----------
const SAGA_QUESTS = [
  { id: 'x1', kind: 'main', name: '仙魔之約', cast: [],
    teaser: '三月，會有兩位不該坐在同一間屋子裡的客人……',
    desc: '太清仙盟要封死桃溪底下的靈脈，玄冥宗要把它整個打開。兩邊的人都在雲來客棧落腳——因為只有這裡，誰也不能先動手。',
    started: () => !!Story.f('sxStart'),
    steps: [
      { text: '白衣與紅衣的客人同一晚上門', done: () => !!Story.f('sxStart') },
      { text: '聽衛清商說仙盟的道理', done: () => !!Story.f('sxXian1') },
      { text: '聽殷照夜說玄冥宗的道理', done: () => !!Story.f('sxMo1') },
      { text: '荒山上的斷劍與殘旗', done: () => !!Story.f('sxRelic') },
      { text: '七月初六・大堂裡的刀光', done: () => !!Story.f('sxBrawl') },
      { text: '兩張帖子，與兩個人的私心', done: () => !!(Story.f('sxXian2') && Story.f('sxMo2')) },
      { text: '臘月初八・抉擇', done: () => !!Story.f('sxChoice') },
    ],
    result: () => !Story.f('sagaFinale') ? null : (Story.f('sxRelic') && Story.f('sxXian2') && Story.f('sxMo2')) ? 'best' : (Story.f('sxXian1') && Story.f('sxMo1')) ? 'good' : 'fail',
    endText: {
      best: () => ({ xian: '你聽完了兩邊的話，然後請仙盟封了脈。桃溪從此平安，也從此尋常。衛清商每年冬天都來喝一杯茶。', mo: '你聽完了兩邊的話，然後讓玄冥宗開了脈。歸墟的枯河有了水聲，桃溪的夜裡多了要守的門。', ren: '你聽完了兩邊的話，然後誰也沒幫——雲來之約續了一甲子，白衣和紅衣在同一間大堂裡吃了一碗麵。' }[Story.f('sxChoice')] || ''),
      good: () => ({ xian: '脈封了。你始終沒弄清楚，那位紅衣客人最後回頭時想說什麼。', mo: '脈開了。你始終沒弄清楚，那位白衣客人在門檻外站著時在想什麼。', ren: '約續上了，雖然兩邊的心事你只聽了一半。' }[Story.f('sxChoice')] || ''),
      fail: '那一天，你替一件自己並不明白的事做了決定。兩邊的人走的時候，都沒有再看客棧一眼。',
    } },
  { id: 'x2', kind: 'main', name: '地脈將枯', cast: ['miao'],
    teaser: '二月，井水的味道好像變了……',
    desc: '井水變濁、老桃樹落葉、山裡的妖物一年比一年躁動。青苗說，是地底下有什麼東西鬆了。',
    started: () => !!Story.f('svStart'),
    steps: [
      { text: '井水變濁，老桃樹落了葉', done: () => !!Story.f('svStart') },
      { text: '在礦坑深處看見地脈的裂隙', done: () => !!Story.f('svCrack') },
      { text: '鎮脈釘「地火」歸位', done: () => Story.boss('lavagolem') },
      { text: '鎮脈釘「陰泉」歸位', done: () => Story.boss('zombieking') },
      { text: '鎮脈釘「靈木」歸位', done: () => Story.boss('blackfox') },
      { text: '十一月初三・養脈', done: () => !!Story.f('svRitual') },
    ],
    result: () => { if (!Story.f('svRitual')) return null; const n = Saga.nails(); return n >= 3 ? 'best' : n >= 2 ? 'good' : G.day >= SAGA_FINALE ? 'fail' : null; },
    endText: {
      best: '三枚鎮脈釘都回到了原位。井水清了，老桃樹在臘月裡開了一枝花。',
      good: '地脈穩住了大半。井水還有一點澀，青苗說，再養幾年就好了。',
      fail: '地氣還在漏。後院的老桃樹，這個冬天一片葉子也沒留住。',
    } },
  { id: 'x3', kind: 'main', name: '雲來舊事', cast: [],
    teaser: '一月，打掃時也許該看看高一點的地方。',
    desc: '「客似雲來」的舊匾額背後刻著字，地窖裡有一道打不開的石門。叔父出遠門，真的只是去見一位故人嗎？',
    started: () => !!Story.f('sgSign'),
    steps: [
      { text: '匾額背後的字', done: () => !!Story.f('sgSign') },
      { text: '六十年前的小跑堂', done: () => !!Story.f('sgElder') },
      { text: '地窖的石門與祖師手札', done: () => !!Story.f('sgCellar') },
      { text: '桃溪河畔的界碑', done: () => !!Story.f('sgStele') },
      { text: '叔父信裡沒寫完的話', done: () => !!Story.f('sgTruth') },
      { text: '匾額亮起的那一夜', done: () => !!Story.f('sgWard') },
    ],
    result: () => !Story.f('sagaFinale') ? null : (Story.f('sgWard') && Story.f('sgTruth')) ? 'best' : Story.f('sgTruth') ? 'good' : 'fail',
    endText: {
      best: '你讀懂了祖師留下的那句話，也讓它成了真：客至如雲，則界不破。',
      good: '你知道了這間客棧為什麼蓋在這裡。只是那塊匾，還在等更多的客人。',
      fail: '匾額背後的字，你只讀懂了一半。',
    } },
  { id: 'x4', kind: 'main', name: '天門將開', cast: [],
    teaser: '五月的某個夜裡，抬頭看看天。',
    desc: '夜空裡多了一道淡金色的裂痕，一天比一天寬。縣志上說，上一次出現這種天象，是六十年前。',
    started: () => !!Story.f('stStart'),
    steps: [
      { text: '夜空裡的裂痕', done: () => !!Story.f('stStart') },
      { text: '水晶裡映出的另一片天', done: () => !!Story.f('stSky') },
      { text: '縣志：桃溪三日無晝', done: () => !!Story.f('stRecord') },
      { text: '不請自來的接引使', done: () => !!Story.f('stEnvoy') },
      { text: '臘月初八・天門開', done: () => !!Story.f('sagaFinale') },
      { text: '（二周目起）雪裡的鐘聲', done: () => !!Story.f('stEcho'), show: () => Saga.ng() || !!Story.f('stEcho') },
    ],
    result: () => !Story.f('sagaFinale') ? null : (Story.f('stEnvoy') === 'pass' && Story.f('stSky')) ? 'best' : (Story.f('stRecord') && Story.f('stEnvoy')) ? 'good' : 'fail',
    endText: {
      best: '接引使問了和六十年前一樣的話，也聽到了和六十年前一樣的回答。',
      good: '天門開了又合。接引使吃過你們的飯，卻沒有開口問那句話。',
      fail: '天門開了又合，像一場沒人看懂的煙火。',
    } },
];
QUESTS.unshift(...SAGA_QUESTS);
SAGA_QUESTS.forEach(q => { QUEST[q.id] = q; });

if (typeof MAIN_VEIL !== 'undefined') Object.assign(MAIN_VEIL, {
  x1: ['春天，會有兩位水火不容的客人。', '白衣的那位，夜裡會獨自坐著。', '紅衣的那位，夜裡也會獨自坐著。', '兩邊的話都聽過之後，去荒山的林子和墓地走走。', '夏天，大堂裡會出事。', '深秋的帖子送到之後，夜裡再陪他們坐一次。', '臘月初八。'],
  x2: ['井水的味道變了。', '後山的礦坑，往下走，看看地底。', '礦坑最底下，火在燒著什麼。', '將軍睡的地方，底下有一口泉。', '青丘的祭壇，本來種著一棵樹。', '入冬之前，把能做的都做了。'],
  x3: ['櫃檯上方那塊匾，很久沒人擦了。', '有位老人，夜裡會在門口站著。', '鑰匙在出遠門的人手上——等信。', '手札裡提到河邊的一塊石頭。', '秋天的信，會比春天的長。', '店要夠大、名聲要夠響，匾才認得你。'],
  x4: ['夏天之前，夜裡的天色不太對。', '會發亮的石頭，照得出天上的東西——礦坑深處，或古林的溪谷。', '入秋，翻翻舊書。', '名聲夠響，或冬天夠深，自然有人來。', '臘月初八。', '……鐘聲？'],
});

// ---------- 固定日子的劇情 ----------
STORY_DAYS.push(
  // —— 雲來舊事 ——
  { id: 'sg_sign', day: SD(1, 6),
    lines: () => [
      ['narr', '一月初六。開門前，你搬了梯子，想把門楣上那塊「客似雲來」的舊匾額擦一擦。'],
      ['narr', '匾額比看起來沉得多。你把它稍微掀開一角，背面的灰撲了一臉。'],
      ['narr', '灰底下有字，是用手指一筆一筆刻進去的：'],
      ['narr', '「雲來子立此為界。燈不滅，門不關。客至如雲，則界不破。」'],
      ['lian', '少掌櫃？你在上面發什麼呆呀……咦，這後面有字？'],
      ['lian', '阿蓮來了這麼多年，都不知道。雲伯每年臘月都自己擦這塊匾，從不讓別人碰。'],
      ['player', '（界？什麼的界？）'],
      ['narr', '你把匾額掛回去。下梯子的時候，腳下的地板傳來很輕的一聲水響——地窖裡，有一道你從沒打開過的石門。'],
    ], now: () => Story.set('sgSign') },
  { id: 'sg_cellar', day: SD(4, 2), cond: () => !!Story.f('sgElder'),
    lines: () => [
      ['narr', '叔父又捎來一封信，信封比平常厚。你把信紙抖開，一把青銅鑰匙掉在櫃檯上。'],
      ['uncle', '「若你已經見過秦老，那麼這把鑰匙，該交給你了。地窖的石門，自己去開。」'],
      ['narr', '石門後面沒有酒，也沒有醬缸。只有一口井。'],
      ['narr', '井欄是整塊青石鑿的，水面離井口不到一尺，平得像鏡子。可是你站在井邊，腳底能感覺到底下有東西一下一下往上頂。'],
      ['narr', '井邊的石龕裡放著一卷用油布包好的手札。'],
      ['narr', '「此井為桃源靈脈之眼。封之則土死，縱之則人亡。吾無兩全之術，唯以一店鎮之：以灶火為陽，以客來客往為流，使地氣日洩一分，不積不暴。」'],
      ['narr', '「與太清、玄冥立約一甲子。甲子之內，燈不滅，門不關，兩家不得近井十步。」'],
      ['narr', '「界碑立於溪畔。後來者若疑吾言，往觀之。——雲來子」'],
      ['player', '（所以這間客棧不是蓋在井旁邊。它就是井蓋。）'],
    ], now: () => Story.set('sgCellar') },
  { id: 'sg_truth', day: SD(8, 2), cond: () => !!Story.f('sgStele'),
    lines: () => [
      ['narr', '你又翻出叔父八月初一寄來的那封信，這才發現夾層裡還塞著一張摺得很小的紙。'],
      ['uncle', '「{P}，界碑你大概已經見過了。有些事，該告訴你了。」'],
      ['uncle', '「我不是什麼尋常的廚子。我是雲來子最後收的徒弟——他沒教我劍，只教我煮麵，和守這盞燈。」'],
      ['uncle', '「碑上那個日子，就是今年臘月。甲子一滿，約就散了，仙盟和玄冥宗都會來。」'],
      ['uncle', '「我這趟出門，一是去找食仙老友——當年的約，他是見證人；二是上太清山，求他們再寬一甲子。」'],
      ['uncle', '「山上的人說：約是跟雲來子立的，不是跟一個煮麵的立的。」'],
      ['uncle', '「我想了很久，師父當年憑什麼讓兩邊都點頭。後來想通了：那三天三夜，他的鍋一直沒熄，不管誰來，都有一碗熱的。」'],
      ['uncle', '「把客棧交給你的時候，我只盼你別賠光。現在我盼的是另一件事——讓那塊匾，認得你。」'],
      ['narr', '信的最後一行，墨跡被水暈開了一點：「客至如雲，則界不破。師父說的『界』，從來不是擋人的。」'],
    ], now: () => Story.set('sgTruth') },
  { id: 'sg_ward', cond: () => !!Story.f('sgTruth') && G.innLevel >= 3 && G.rep >= 1500,
    lines: () => [
      ['narr', '昨夜打烊後，最後一桌客人走得很晚。你送到門口，回身要關門——'],
      ['narr', '門楣上，「客似雲來」四個字亮著。燈籠早熄了，是字自己在發光，暖黃色，像灶膛裡的餘火。'],
      ['narr', '你伸手去碰。匾額是溫的。'],
      ['narr', '有一個很輕的聲音，不知道是從匾裡來的，還是從地窖的井裡來的：'],
      ['narr', '「……今天，來了幾桌？」'],
      ['player', '……很多。坐不下，還有人站著吃。'],
      ['narr', '「好。」'],
      ['narr', '光慢慢暗下去了。可是你知道它還在——整條街的風，到了客棧門口，都繞了一下。'],
      ['narr', '【主線・雲來舊事】匾額認得你了。（名聲 +100）'],
    ], now: () => { Story.set('sgWard'); G.rep += 100; } },
  // —— 地脈將枯 ——
  { id: 'sv_start', day: SD(2, 2), cond: () => !!G.companions.miao,
    lines: () => [
      ['narr', '二月初二。阿蓮舀了一瓢井水，嚐了一口，皺起眉頭。'],
      ['lian', '少掌櫃，井水有點澀。昨天熬的湯，味道也不對。'],
      ['narr', '後院裡，青苗蹲在老桃樹下，手心裡捧著一把剛落下的葉子——明明是該抽新芽的時節。'],
      ['miao', '吶……地底下有東西在漏。'],
      ['miao', '我睡了三百年，一直聽得見地氣流過去的聲音，嘩啦嘩啦的，像小河。現在是滴答、滴答。'],
      ['miao', '好像有三個地方的「塞子」鬆了。一個熱熱的，在後山；一個冷冷的，在荒山；還有一個……有樹的味道，在很遠的林子裡。'],
      ['player', '漏光了會怎麼樣？'],
      ['miao', '菜會種不出來。然後山裡那些靠地氣過活的東西，會餓，會下山。'],
      ['miao', '我走不了那麼遠……你們夜裡出門的時候，幫我看看好不好？'],
    ], now: () => Story.set('svStart') },
  { id: 'sv_ritual', day: SD(11, 3), cond: () => !!Story.f('svCrack'),
    lines: () => {
      const n = Saga.nails();
      const L = [
        ['narr', '天冷了。青苗把大家都叫到了後院。'],
        ['miao', '入冬以後地氣會往下沉。要養脈，就是今天。'],
        ['miao', '把這一年田裡收的東西熬成一鍋湯，澆在老桃樹的根上。地氣喝了人間的東西，才認得回家的路。'],
        ['lian', '湯阿蓮熬好了。米是自己種的，水是井裡打的。'],
        ['narr', '一鍋熱湯慢慢滲進土裡。樹根底下，傳來很深很深的一聲響，像有人翻了個身。'],
      ];
      if (n >= 3) L.push(['miao', '嘩啦嘩啦的……是小河的聲音！三個塞子都塞回去了！'], ['narr', '老桃樹光禿禿的枝頭上，冒出了一粒米那麼大的花苞。'], ['narr', '【主線・地脈將枯】三釘歸位，地脈回流。（名聲 +150）']);
      else if (n >= 1) L.push(['miao', `有聲音了……可是還有${n === 2 ? '一' : '兩'}個地方在漏。`], ['miao', '沒關係，湯喝下去了，地氣會等我們的。年底之前把剩下的塞子找到，還來得及。'], ['narr', '【主線・地脈將枯】養脈已成，鎮脈釘尚未全數歸位。']);
      else L.push(['miao', '……還是滴答、滴答。三個塞子，一個都沒塞回去。'], ['miao', '湯喝下去了，地氣會再等一等。可是要快喔。'], ['narr', '【主線・地脈將枯】養脈已成，但三處鎮脈釘都還鬆著。']);
      return L;
    }, now: () => { Story.set('svRitual'); if (Saga.nails() >= 3) G.rep += 150; } },
  // —— 仙魔之約 ——
  { id: 'sx_start', day: SD(3, 2),
    lines: () => [
      ['narr', '三月初二，傍晚下起了雨。快打烊的時候，門口同時進來了兩位客人。'],
      ['narr', '左邊那位一身白衣，腰懸長劍，衣角一滴雨也沒沾。右邊那位紅衣如火，撐著一把黑傘，傘上的雨水落地就不見了。'],
      ['narr', '兩人在門檻上對看了一眼。大堂裡的燭火，齊齊矮了一截。'],
      ['wei', '……玄冥宗的人，也敢進桃溪。'],
      ['yin', '太清仙盟管天管地，還管人吃飯？'],
      ['narr', '白衣人的手按上了劍柄。紅衣人的傘尖點在地上。'],
      ['player', '兩位客官。小店的規矩：進了這道門，就是客人。要吃飯，裡面請；要動手，外面雨大。'],
      ['narr', '門楣上那塊舊匾額，不知怎地「喀」地響了一聲。'],
      ['narr', '兩人同時抬頭看了一眼匾額，神色都變了變。白衣人鬆開劍柄，紅衣人收了傘。'],
      ['wei', '……雲來之約尚在。失禮了。一碗素麵。'],
      ['yin', '一壺酒。要最烈的。'],
      ['narr', '那一晚，他們一個坐在最東邊，一個坐在最西邊，誰也沒再說話。臨走時，兩人都說了同一句：「改日夜裡，再來叨擾。」'],
    ], now: () => Story.set('sxStart') },
  { id: 'sx_brawl', day: SD(7, 6), cond: () => !!Story.f('sxStart'),
    lines: () => [
      ['narr', '七月初六，午市正忙。靠門的兩桌忽然同時掀了桌子。'],
      ['narr', '一邊是三個白衣的年輕人，一邊是兩個紅衣的少年，碗盤碎了一地。'],
      ['narr', '「魔宗的雜碎，也配跟我們坐一間屋子！」「你師兄去年在歸墟殺了我爹，今天就在這裡算！」'],
      ['narr', '劍出了一半，刀也出了一半。滿堂的客人都縮到了牆角。'],
      ['narr', '你把抹布往肩上一搭，走到了兩桌中間。', [
        C('「在雲來客棧，誰先動手，誰洗碗。」', () => { Story.set('sxBrawl', 'both'); G.rep += 80; G.buffs.push({ kind: 'guests', v: 0.06, until: G.day + 20 });
          return [['narr', '大堂靜了一瞬。然後不知是哪一桌的老客人先笑出了聲。'], ['narr', '半個時辰後，後院的水井邊，五個修行人挽著袖子蹲成一排洗碗。白衣的嫌紅衣的洗不乾淨，紅衣的嫌白衣的手慢。'],
            ['lian', '少掌櫃……他們把碗洗得比阿蓮還亮耶。'], ['narr', '這件事很快傳遍了桃溪鎮：「雲來客棧，神仙打架都得先洗碗。」（名聲 +80，接下來二十天客人變多）']]; }),
        C('請玄冥宗的少年先離開', () => { Story.set('sxBrawl', 'xian'); Saga.add('sxTX'); G.rep += 30;
          return [['narr', '紅衣少年咬著牙收了刀，臨走前在門檻上啐了一口：「什麼中立之地。」'], ['narr', '白衣的年輕人向你拱手道謝，留下了一錠銀子賠碗盤。'], ['narr', '（仙盟記下了這份人情。名聲 +30）']]; }),
        C('請仙盟的弟子先離開', () => { Story.set('sxBrawl', 'mo'); Saga.add('sxTM'); G.rep += 30;
          return [['narr', '白衣的年輕人臉色鐵青：「掌櫃的，你可知道你護的是什麼人？」他們還是走了。'], ['narr', '紅衣少年愣了很久，把身上所有的銅板都掏出來放在桌上，不夠賠，又把刀鞘上的玉扣解了下來。'], ['narr', '（玄冥宗記下了這份人情。名聲 +30）']]; }),
      ]],
    ] },
  { id: 'sx_offer', day: SD(10, 8), cond: () => !!Story.f('sxStart'),
    lines: () => [
      ['narr', '十月初八，清早。櫃檯上並排放著兩張帖子，沒人看見是誰送來的。'],
      ['narr', '白的那張，字跡端正如刻：「臘月初八，天門將啟。太清仙盟將於貴店地窖布陣封脈，事成之後，奉靈丹三枚、白銀二千，並保桃溪一甲子無妖禍。」'],
      ['narr', '紅的那張，墨裡摻了硃砂：「臘月初八，天門將啟。玄冥宗將於貴店地窖破脈放流，事成之後，奉魂魄三百、良石四十，並歸墟所產奇珍。」'],
      ['mo', '掌櫃……這兩張帖子，在下讀了三遍。寫的是同一天、同一口井。'],
      ['lian', '少掌櫃，他們是要拆我們的地窖嗎？'],
      ['player', '（封，或者開。兩邊都把價錢開好了，就是沒人問這口井自己怎麼想。）'],
      ['narr', '傍晚，白衣和紅衣的客人又各自出現在大堂的兩頭。這一次，他們看起來都不像是來談公事的。'],
    ].filter(l => l[0] !== 'mo' || G.companions.mo), now: () => Story.set('sxOffer') },
  // —— 天門將開 ——
  { id: 'st_start', day: SD(5, 8),
    lines: () => [
      ['narr', '五月初八，夜裡悶熱。你上屋頂收晾著的桌布，一抬頭，愣住了。'],
      ['narr', '正上方的夜空裡，有一道極細的、淡金色的線，像瓷碗上的一道冰裂。星星經過那裡的時候，會微微一顫。'],
      ...(G.companions.xuan ? [['xuan', '少掌櫃也看見了？貧道盯了它三個晚上。'], ['xuan', '師父的書上畫過這個，叫「天門裂」。一甲子開一回，開的時候……書頁被蟲蛀了，後面看不清。']]
        : G.companions.mo ? [['mo', '掌櫃也看見了？在下原以為是眼花。'], ['mo', '古書上稱之為「天門裂」，一甲子一見。至於開了之後如何——在下得去翻翻縣志。']]
          : [['player', '（那是什麼？昨天還沒有的。）']]),
      ['narr', '你盯著看的這一會兒，那道線好像又長了一點。它的正下方，不偏不倚，就是雲來客棧的屋脊。'],
      ['player', '（為什麼偏偏是我們家屋頂……）'],
      ['narr', '遠處的山裡，有什麼東西朝著那道光，長長地叫了一聲。'],
    ], now: () => Story.set('stStart') },
  { id: 'st_record', day: SD(9, 8), cond: () => !!Story.f('stStart'),
    lines: () => [
      ['narr', '九月初八。入秋後，那道裂痕已經寬得白天也看得見了，像天上多了一彎不會動的月牙。'],
      ...(G.companions.mo ? [['mo', '掌櫃！在下把縣衙庫房裡的舊縣志借出來了，找到了！'], ['mo', '「甲子年臘月，天門開於桃溪之上，井泉逆流，三日無晝。民病者十之四。有白衣人自山上來，立三釘以鎮之。」']]
        : G.companions.ruyan ? [['ruyan', '掌櫃的，我在舊書攤淘到一本六十年前的縣志殘卷，你聽聽這一段——'], ['ruyan', '「甲子年臘月，天門開於桃溪之上，井泉逆流，三日無晝。民病者十之四。有白衣人自山上來，立三釘以鎮之。」']]
          : [['narr', '一位老茶客把一本發黃的縣志殘卷留在了桌上，翻開的那一頁用指甲劃了一道：'], ['narr', '「甲子年臘月，天門開於桃溪之上，井泉逆流，三日無晝。民病者十之四。有白衣人自山上來，立三釘以鎮之。」']]),
      ['narr', '後面還有一行小字，墨色不同，像是後來有人補上的：'],
      ['narr', '「是夜，有一人立於井上，自天而下者問之三次，皆答曰不往。天門遂闔。」'],
      ['player', '（今年，正好又是甲子年。）'],
      ['narr', '你算了算日子——臘月初八。離現在，不到三個月。'],
    ], now: () => Story.set('stRecord') },
  // —— 四線匯流 ——
  { id: 'saga_finale', day: SAGA_FINALE,
    lines: () => Saga.finaleLines(), now: () => {} },
  // —— 二周目起：似曾相識 ——
  { id: 'saga_echo', day: SD(3, 3), cond: () => Saga.ng() && !!Saga.prev() && !!Story.f('sxStart'),
    lines: () => {
      const k = Saga.prev();
      return k === 'xian' ? [['narr', '清早開門，門檻上放著一小罐茶葉，罐底壓著一張沒有署名的字條。'], ['narr', '「昨夜初見掌櫃，竟覺似曾相識，好似欠過貴店一杯茶。冒昧奉還。」'], ['narr', '（獲得茶葉 ×6、回春丹 ×1）']]
        : k === 'mo' ? [['narr', '清早開門，門檻上放著一隻針腳歪歪扭扭的布老虎，肚子裡塞著一小包東西。'], ['narr', '「昨夜初見掌櫃，總覺得從前託你保管過什麼。想不起來，先放你這兒。」'], ['narr', '（獲得 魄 +60、辣椒 ×6）']]
          : [['narr', '清早開門，門檻上並排放著兩樣東西：一罐茶葉，一隻布老虎。'], ['narr', '兩張字條，字跡一白一紅，寫的卻是同一句話：「昨夜初見，竟想起一碗陽春麵。」'], ['narr', '（獲得茶葉 ×6、魄 +60、回春丹 ×1）']];
    }, now: () => {
      const k = Saga.prev();
      if (k !== 'mo') { G.stock.tea = (G.stock.tea || 0) + 6; G.potions.pill = (G.potions.pill || 0) + 1; }
      if (k !== 'xian') { if (typeof Soul !== 'undefined') Soul.give(60); else G.po = (G.po || 0) + 60; if (k === 'mo') G.stock.chili = (G.stock.chili || 0) + 6; }
      Saga.add(k === 'xian' ? 'sxTX' : k === 'mo' ? 'sxTM' : 'sxTX'); if (k === 'ren') Saga.add('sxTM');
    } },
);

// ---------- 夜探事件 ----------
Object.assign(EX_EVENTS, {
  sg_stele: { floors: ['river'], flag: 'sgCellar', noflag: 'sgStele', weight: 40, make: (x) => ({
    title: '溪畔的界碑', text: '月光下，溪邊的蘆葦叢裡露出半截青石。撥開一看，是一塊齊腰高的石碑，三面有字，每一面的筆跡都不一樣。',
    choices: [
      { text: '把三面的字都讀完', fn: () => { x.flag('sgStele', true); x.exp(20);
        return '正面是指力刻的：「雲來之約。甲子為期。」左面的字清峻如劍：「太清仙盟 見證」。右面的字潦草帶火氣：「玄冥宗 姑且信你一回」。碑腳還有一行小字，是日期——算下來，正是今年臘月。（經驗 +20）'; } },
    ] }) },
  sv_crack: { floors: ['q2', 'q3'], flag: 'svStart', noflag: 'svCrack', weight: 40, make: (x) => ({
    title: '地脈的裂隙', text: '坑道的岩壁上有一道一人高的裂縫，透出淡青色的光，像霧又像水，正一點一點往外散。走近一些，身上的疲倦竟然輕了。',
    choices: [
      { text: '湊近往裂縫深處看', fn: () => { x.flag('svCrack', true); x.stamina(15); x.exp(20);
        return Story.boss('lavagolem') ? '裂縫很深，盡頭是一片火光——熔岩裡立著一根刻滿符文的石柱，柱身上隱約是「地火」二字。青苗說的「塞子」，原來是這個。它已經扶正了，只是漏掉的地氣，一時還回不去。（全隊體力 +15、經驗 +20）' : '裂縫很深，盡頭是一片火光——熔岩裡斜插著一根刻滿符文的石柱，歪了。柱身上隱約是「地火」二字。青苗說的「塞子」，原來是這個。它歪掉的地方，有個龐然大物正靠著它取暖。（全隊體力 +15、經驗 +20）'; } },
      { text: '用石塊把裂縫暫時堵上', fn: () => { x.flag('svCrack', true); x.stone(4);
        return Story.boss('lavagolem') ? '你們搬來碎石把裂縫塞住，青光弱了一點。岩壁深處很安靜，只剩一點餘溫。（石材 +4）' : '你們搬來碎石把裂縫塞住，青光弱了一點。可是岩壁深處還在一下一下地震——真正漏的地方不在這裡，在更底下，有火的地方。（石材 +4）'; } },
    ] }) },
  sx_relic: { floors: ['g2', 'g3'], flag: 'sxXian1', noflag: 'sxRelic', weight: 40, cond: (x) => x.flag('sxMo1'), make: (x) => ({
    title: '斷劍與殘旗', text: '林子深處有一片寸草不生的空地。焦黑的土裡插著半截斷劍，劍下壓著一面燒得只剩一角的旗。',
    choices: [
      { text: '把劍和旗都翻過來看', fn: () => { x.flag('sxRelic', true); x.exp(25);
        return '斷劍的劍格上有太清仙盟的雲紋；劍刃上的血槽，是放血用的——玄冥宗的手法。殘旗上還認得出幾個字：「……桃溪西村七十三口，為封脈故，焚之。」六十年前，一邊燒了村子封脈，一邊拿人血餵脈。兩邊的卷宗裡，大概都沒有這一頁。（經驗 +25）'; } },
      { text: '不去驚動，默默記下位置', fn: () => { x.flag('sxRelic', true); x.exp(12);
        return '你們沒有動它。可是劍格上的雲紋、血槽的形狀、旗角上「焚之」兩個字，已經看得清清楚楚。六十年前在這裡發生的事，兩邊的人都有份。（經驗 +12）'; } },
    ] }) },
  st_sky: { floors: ['q4', 'f3'], flag: 'stStart', noflag: 'stSky', weight: 40, make: (x) => ({
    title: '映在裡面的天', text: '這裡的每一塊發光的石頭裡，都映著同一道淡金色的裂痕——可是抬頭看，頭頂明明只有岩壁和樹影。',
    choices: [
      { text: '盯著其中最大的一塊看', fn: () => { x.flag('stSky', true); x.exp(25);
        return '石頭裡的裂痕慢慢張開了。門的另一邊沒有仙宮，也沒有雲海，只有一條很長很長的、往上流的河。河水是淡青色的——和地窖井裡的水一個顏色。原來天門開的時候，被接走的不只是人，還有整條靈脈。（經驗 +25）'; } },
    ] }) },
});

// ---------- 接上既有的結算、頁面 ----------
(function () {
  // 主線結果：四條新主線＋舊三條（叔父年底的話還會提到它們）
  Story.mainResults = function () {
    const res = {};
    for (const id of [...SAGA_IDS, ...SAGA_OLD]) { const q = QUEST[id]; if (q) res[id] = q.result() || 'fail'; }
    return res;
  };
  // endText 可以是函式
  for (const q of SAGA_QUESTS) {
    const E = q.endText; q.endText = {};
    for (const k of ['best', 'good', 'fail']) Object.defineProperty(q.endText, k, { enumerable: true, get: () => (typeof E[k] === 'function' ? E[k]() : E[k]) });
  }
  if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(SAGA_QUESTS.map(q => ({ name: q.name, teaser: q.teaser, desc: q.desc })));

  // 結局畫廊：主結局改看四條新主線，多三種抉擇結局
  if (typeof ENDINGS !== 'undefined') {
    const cat = END_CATS.find(c => c.id === 'main'); if (cat) cat.sub = '四條主線的結果，與臘月初八的抉擇';
    const E = ENDING;
    if (E.true) { E.true.desc = '圓滿結局。四條主線都有了交代，名聲傳遍一方。'; E.true.hint = '四條主線都完成，名聲達到 2500';
      E.true.lines = () => [['uncle', '井還在，燈還亮，該來的人都來過了……這一年，你做的比我這輩子做的還多。'], ['uncle', '「客似雲來」——這塊匾，從今以後，名副其實了。'], ['narr', '那一夜叔父喝多了，非要爬上梯子再擦一遍匾額。']]; }
    if (E.three) { E.three.name = '諸事已了'; E.three.desc = '四件大事都有了交代，只差名聲還沒傳開。'; E.three.hint = '四條主線都完成，但名聲不到 2500'; E.three.cond = (c) => c.done === SAGA_IDS.length && !c.trueEnd;
      E.three.lines = () => [['uncle', '地脈、天門、那兩家的約、還有師父留下的話……四件大事，你全都接住了。'], ['uncle', '只是客棧的名聲，還差那麼一點點。'], ['uncle', '不要緊。事情辦對了，客人自然會來。'], ['narr', '叔父拍了拍那塊舊招牌，笑得像是自己撿到了寶。']]; }
    if (E.partial) { E.partial.hint = '四條主線沒有全部完成'; E.partial.cond = (c) => c.done < SAGA_IDS.length; }
    const extra = [
      { id: 'sx_xian', cat: 'main', name: '太清封脈', icon: '☁', desc: '井封了。桃溪從此平安，也從此尋常。', hint: '臘月初八，站在仙盟那一邊',
        cond: () => G.dungeon.flags.sxChoice === 'xian',
        lines: () => [['narr', '開春，田裡的秧苗比往年矮了一截。鎮上的老人說，今年的井水沒有從前甜。'], ['narr', '可是整個冬天，沒有一隻妖物下山。孩子們敢在天黑後跑到溪邊去了。'],
          ['wei', '掌櫃，一杯茶。'], ['player', '衛大人今年來得早。'], ['wei', '……盟裡說我封得不夠死，罰我下山巡視十年。我挑了桃溪。'], ['narr', '他坐在靠窗的老位子上。地窖裡的井，安安靜靜的，再也沒有響過。']] },
      { id: 'sx_mo', cat: 'main', name: '玄冥開脈', icon: '🔥', desc: '井開了。歸墟有了水聲，桃溪多了要守的門。', hint: '臘月初八，站在玄冥宗那一邊',
        cond: () => G.dungeon.flags.sxChoice === 'mo',
        lines: () => [['narr', '開春，後院的菜一夜能竄高一寸。鎮外的山裡，夜夜有東西在叫。'], ['narr', '雲來客棧的門口多了兩盞紅燈籠——那是玄冥宗留下的人掛的，燈亮著，妖物就不敢靠近。'],
          ['yin', '掌櫃，一壺酒。今天不要最烈的。'], ['player', '妳弟弟呢？'], ['yin', '……長高了半寸。大夫說，是三年來頭一回。'], ['narr', '她把那隻布老虎放在桌上，推到你面前。「替我收著。等他長到比櫃檯高，我帶他來吃麵。」']] },
      { id: 'sx_ren', cat: 'main', name: '雲來續約', icon: '🏮', desc: '誰也沒幫。約續了一甲子，你是第三代守約人。', hint: '臘月初八，走出第三條路（匾額要認得你，地脈要穩得住）',
        cond: () => G.dungeon.flags.sxChoice === 'ren',
        lines: () => [['narr', '溪畔的界碑上，多了第四面字。是你用菜刀一筆一筆刻的，歪歪扭扭：'], ['narr', '「雲來之約，再續一甲子。燈不滅，門不關，誰先動手誰洗碗。」'],
          ['wei', '……最後一句，盟裡的長老看了三遍，問我是不是抄錯了。'], ['yin', '我們宗主倒是很喜歡，說要刻在山門上。'], ['narr', '白衣的和紅衣的，如今每個月初八都來，一個坐最東邊，一個坐最西邊。'],
          ['narr', '只是不知從哪一天起，東邊的桌子往西挪了一尺，西邊的桌子往東挪了一尺。六十年後，大概就坐到一塊兒去了。']] },
    ];
    const at = ENDINGS.findIndex(e => e.id === 'partial');
    for (const e of extra) if (!ENDING[e.id]) { ENDINGS.splice(at + 1 + extra.indexOf(e), 0, e); ENDING[e.id] = e; }
    if (E.again) E.again.hint = '客棧評價只有一顆星，而且主線最多只完成一條';
    // 年底：抉擇的那一段接在後面播
    const ev0 = Endings.evaluate;
    Endings.evaluate = function () {
      const out = ev0.apply(this, arguments);
      const k = G.dungeon.flags.sxChoice, id = k && 'sx_' + k;
      if (out && id && ENDING[id] && out.got.includes(id)) out.lines.unshift(['narr', `——　${Endings.label(ENDING[id])}　——`], ...ENDING[id].lines(Endings.flags(ENDING[id])));
      return out;
    };
  }
})();

// ---------- 介面：夜晚的客人、劇情頁 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  const rn0 = UI.renderNight;
  UI.renderNight = function () {
    const out = rn0.apply(this, arguments);
    try {
      const h = Saga.guestHTML(), panel = document.querySelector('#panel .night-panel');
      if (h && panel && !panel.querySelector('.saga-h')) {
        const bar = panel.querySelector('.outing-bar');
        const box = document.createElement('div'); box.className = 'saga-box'; box.innerHTML = h;
        if (bar && bar.nextSibling) panel.insertBefore(box, bar.nextSibling); else panel.appendChild(box);
      }
    } catch (e) { }
    return out;
  };
  const act0 = UI.act;
  UI.act = function (a, ds, el) {
    if (a === 'sagaTalk') { Saga.talk(ds.id); return; }
    return act0.apply(this, arguments);
  };
});
