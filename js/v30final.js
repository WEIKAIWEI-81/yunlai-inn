// ============================================================
//  v30：最終主線「萬劫歸一」＋最終祕境「萬劫迴廊」——打破輪迴
//  ・全蒐集（萬象之卷收齊）之後的隔天早上開啟；沒打完就帶到下一輪，一開張就在
//  ・萬劫迴廊三層：裡面是每一輪留下的殘影（妖物用的是各地打過的那些，等級更高）
//  ・打倒盡頭的「無終劫主」→ 終章劇情 → 完整的總結報告 → 回到主畫面
//    之後不再有「下一周目」：通關紀錄與存檔清掉，主畫面留下「輪迴已破」和終章紀錄
//  （載入順序：… → v30lovers → v30looks → v30final → …）
// ============================================================
const FINAL_KEY = 'yunlai_inn_final_v1';

const FINAL_AREA = { name: '萬劫迴廊', icon: 'cloudtea', fin: true, gain: '魄、寶物、每一輪留下的東西',
  desc: '無始鐘樓的後面有一道門。門後是一條看不到盡頭的長廊，每一輪的第一天，都收在裡面。', floors: [
  { id: 'jl1', name: '初劫・開張之日', lv: 108, cost: 40, nodes: 3, ambush: 0.2, desc: '長廊兩側是一扇又一扇的門，每一扇門後都是同一個早晨：一月初一，雲來客棧開張。你推開哪一扇，裡面的自己都正要掛上招牌。',
    loot: [{ k: 'money', p: 0.4, n: [300, 600] }, { k: 'item', id: 'cloudtea', p: 0.3, n: [1, 2] }, { k: 'item', id: 'huiguang', p: 0.25, n: [1, 1] }, { k: 'potion', id: 'pill', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }],
    enemies: [['regretwisp', 178], ['echopuppet', 180], ['cloudspirit', 180]], special: { 2: 'jl_doors' } },
  { id: 'jl2', name: '千劫・不散之席', lv: 110, cost: 44, nodes: 3, ambush: 0.25, desc: '長廊中段擺著一張沒有盡頭的長桌，每一輪來過客棧的客人都坐在這裡，菜一道一道上，沒有人離席，也沒有人吃完。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 1] }, { k: 'item', id: 'xiaegg', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'scrollart', p: 0.2 }, { k: 'potion', id: 'elixir', p: 0.06, n: [1, 1] }, { k: 'tool', p: 0.14 }],
    enemies: [['shadowblade', 180], ['skyguard', 182], ['chimepuppet', 182]], special: { 3: 'jl_table' } },
  { id: 'jl3', name: '萬劫・無終之門', lv: 110, cost: 48, nodes: 3, desc: '長廊的盡頭是一扇沒有門板的門。門框上刻滿了「正」字，一筆一輪。門裡坐著一個人，正在撥算盤。',
    loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'pearl', rare: true, p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.08, n: [1, 1] }, { k: 'tool', p: 0.15 }],
    enemies: [['skyguard', 182], ['chimepuppet', 184], ['echopuppet', 184]], special: { 3: 'boss_jl3' } },
] };

const FINAL_BOSS = { name: '無終劫主', spr: 'ghost', L: 170, tags: ['spirit'], boss: true, fin: true, mech: 'samsara', hp: 2.0, atk: 1.12,
  pal: { o: '#06040c', h: '#2a2040', w: '#f0e8ff', e: '#ffd060', r: '#5a4a8a', a: '#c8b8ff', b: '#8a70d0' },
  reward: (x) => {
    x.flag('jieBroken', true); x.rep(500);
    if (G.final) G.final.done = true;
    return ['劫主沒有倒下。它只是停下了撥算盤的手，抬起頭——那是你的臉。', '「每一次你想『再來一輪，這次會更好』，我就多一分。我不是妖，我是你的捨不得。」',
      '你點點頭。捨不得是真的。可是門外有人在等你回去吃晚飯，他們等的是明天，不是另一個一月初一。', '算盤上的珠子一顆一顆鬆開，滾進了長廊。兩側的門，一扇接一扇關上。最後只剩一扇還開著——門後，是今天。',
      '（名聲 +500。輪迴，到此為止。）'];
  } };

// 頭目特性：每四回合「重來」一次——回復體力、攻擊變強；被定身的那一回合不會重來
if (typeof BOSS_MECH !== 'undefined') BOSS_MECH.samsara = {
  name: '周而復始',
  tip: '每四回合劫主會「重來」一次：回復最大體力的 6%，攻擊 +7%（可以疊加）。被定身的那一回合不會重來，所以定身要留到第四、第八回合；拖得越久越難打。蓄力重擊打完，還會再震全隊一次。',
  atkMul: (b) => 1 + 0.07 * (b.loops || 0),
  end: (b, stunned) => {
    if (b.round % 4 !== 0) return;
    if (stunned) { Explore.log(`${b.name}被定住了——這一次沒能重來。`, 'good'); return; }
    b.loops = (b.loops || 0) + 1;
    const heal = Math.round(b.hpMax * 0.06); b.hp = Math.min(b.hpMax, b.hp + heal);
    Explore.log(`算盤一響——第 ${b.loops} 次「重來」。${b.name}回復了 ${heal} 點體力，出手更重了！`, 'boss');
  },
  heavy: (b, r) => { if (typeof C3M !== 'undefined' && C3M.burn) C3M.burn(b, 0.35, '「再來一次。」同樣的一擊又落了下來，綜合體力再 -%n。'); },
  st: (b) => `🧮 重來 ${b.loops || 0} 次`,
};

if (typeof EX_EVENTS !== 'undefined') Object.assign(EX_EVENTS, {
  jl_doors: { once: true, make: (x) => ({
    title: '一月初一的門', text: '你推開最近的一扇門。門後的客棧裡，另一個你正踩著板凳掛招牌，手忙腳亂，連招牌拿反了都沒發現。',
    choices: [
      { text: '幫他把招牌扶正', fn: () => { x.exp(200); x.rep(80); return '你伸手扶了一把。那個你回過頭，愣了一下，笑著說了聲「多謝」，然後就像霧一樣散了。門上多了一道刻痕。（經驗 +200、名聲 +80）'; } },
      { text: '看一會兒就把門帶上', fn: () => { x.stamina(20); x.money(600); return '你沒有進去。那是他的第一天，該由他自己過。門縫裡滾出一袋開張時客人賞的錢。（體力 +20、600 文）'; } },
    ] }) },
  jl_table: { once: true, make: (x) => ({
    title: '不散之席', text: '長桌邊有個空位，碗筷擺得整整齊齊，像是替你留的。旁邊的客人笑著招手：「掌櫃的，坐啊。坐下來，就不用散了。」',
    choices: [
      { text: '敬大家一杯，然後起身', fn: () => { x.exp(240); x.aff(3); return '你站著喝完了那杯酒，說：「下次來，我在門口迎你們。」滿桌的人都笑了。同行的夥伴看了你一眼，沒說話，只是靠得近了一點。（經驗 +240、同行夥伴好感 +3）'; } },
      { text: '把桌上沒人動的那道菜端走', fn: () => { x.item('moondew', 2); x.potion('elixir', 1); return '那是一道你這一輪才學會的菜。你把它端了起來——菜是熱的。（瑤池月露 ×2、九轉還魂丹 ×1）'; } },
    ] }) },
  boss_jl3: { boss: 'jiezhu', cond: (x) => !x.flag('jieBroken'), make: (x) => ({
    title: '無終劫主', text: '門裡的人穿著掌櫃的衣服，頭也不抬地撥著算盤。「你來了。帳我算好了：這一輪有三件事沒做到最好。再來一輪吧，這一次會更好。」他抬起頭——那是你的臉。',
    choices: [
      { text: '「不了。這一輪，我要過完它。」', fn: () => { x.fight('jiezhu'); return '算盤珠子嘩地一聲全部歸位。「那就讓我看看，你憑什麼捨得。」'; } },
      { text: '先撤退，養足精神再來', fn: () => '你退了一步。他沒有追，只是又低頭撥起了算盤。' },
    ] }) },
});

if (typeof FLOOR_ART !== 'undefined') Object.assign(FLOOR_ART, {
  // 長廊：兩排朱門、一盞盞燈，往遠處縮小
  jl1(g, R) {
    BGX.vgrad(g, 0, 180, '#0a0818', '#2a1c3a');
    BGX.stars(g, R, 40, 60, '#c8b8ff');
    for (let i = 0; i < 6; i++) { const x = 20 + i * 56, h = 78 + (i % 2) * 8; BGX.r(g, x, 140 - h, 30, h, '#5a1c20'); BGX.r(g, x + 3, 140 - h + 4, 24, h - 4, '#7a2a2a'); BGX.r(g, x + 14, 140 - h + 4, 2, h - 4, '#3a1010'); BGX.r(g, x + 9, 140 - h / 2, 2, 2, '#e0b040'); BGX.r(g, x + 19, 140 - h / 2, 2, 2, '#e0b040'); BGX.lantern(g, x + 15, 140 - h - 4, '#ffb040'); }
    BGX.ground(g, 140, '#1a1428', '#2c2440', R, 120);
    for (let x = 0; x < 320; x += 24) BGX.r(g, x, 140, 22, 1, '#6a5a90');
    return { L: [{ x: 60, y: 52, c: '#ffb040', r: 16 }, { x: 172, y: 52, c: '#ffb040', r: 16 }, { x: 284, y: 52, c: '#ffb040', r: 16 }], fx: ['sparkles', 'dust'] };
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
  // 無終之門：一個空門框，門後是亮的
  jl3(g, R) {
    BGX.vgrad(g, 0, 180, '#04030a', '#181028');
    BGX.stars(g, R, 120, 150, '#e8e0ff');
    BGX.glow(g, 160, 96, 80, '#fff0c0', 0.14);
    BGX.r(g, 132, 44, 56, 100, '#fff4d8'); BGX.r(g, 138, 50, 44, 94, '#fffaf0');
    BGX.r(g, 122, 36, 10, 108, '#5a3a20'); BGX.r(g, 188, 36, 10, 108, '#5a3a20'); BGX.r(g, 116, 28, 88, 10, '#7a4a28'); BGX.r(g, 112, 24, 96, 5, '#3a2414');
    for (let y = 44; y < 140; y += 6) { BGX.r(g, 124, y, 6, 1, '#c8a060'); BGX.r(g, 190, y, 6, 1, '#c8a060'); }
    BGX.ground(g, 144, '#100c1c', '#221a34', R, 100);
    for (let i = 0; i < 26; i++) BGX.r(g, 100 + R() * 120, 148 + R() * 28, 2, 2, '#e0b040');
    return { L: [{ x: 160, y: 96, c: '#fff0c0', r: 40 }], fx: ['sparkles', 'lights'] };
  },
});

const Final = {
  on: null,
  rec() { try { const s = localStorage.getItem(FINAL_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
  open() { return !!(typeof G !== 'undefined' && G && G.final); },
  // 把最終祕境和頭目接上／拿掉（沒開啟時不影響圖鑑與蒐集的數量）
  sync() {
    const w = Final.open();
    if (w === Final.on) return w;
    Final.on = w;
    if (w) {
      ENEMIES.jiezhu = FINAL_BOSS; DUNGEONS.jie = FINAL_AREA;
      if (!EX_AREA_ORDER.includes('jie')) EX_AREA_ORDER.push('jie');
      if (typeof BESTIARY_WHERE !== 'undefined') BESTIARY_WHERE.jiezhu = ['jl3'];
      if (typeof BESTIARY_INFO !== 'undefined') BESTIARY_INFO.jiezhu = '萬劫迴廊盡頭的人。穿著掌櫃的衣服，長著掌櫃的臉，撥著一把永遠算不完的算盤。它不是妖——是每一次「再來一輪」留下來的捨不得。';
      if (typeof BOSS_LOOT !== 'undefined') BOSS_LOOT.jiezhu = () => ['名聲 +500', '終章'];
      if (typeof MONSTER_TALK !== 'undefined') MONSTER_TALK.jiezhu = { enc: ['帳我算好了。再來一輪吧。'], start: ['這一次會更好的。每一次你都這麼想。'], hurt: ['你不後悔嗎？那三件沒做好的事。'], low: ['……你真的，捨得？'], charge: ['重來——'], die: ['那就……過完它吧。'] };
    } else {
      delete ENEMIES.jiezhu; delete DUNGEONS.jie;
      const i = EX_AREA_ORDER.indexOf('jie'); if (i >= 0) EX_AREA_ORDER.splice(i, 1);
    }
    if (typeof Bestiary !== 'undefined') Bestiary._where = null;
    return w;
  },
  // 全蒐集了、還沒開啟
  ready() { try { return !!(G && !G.final && typeof Collect2 !== 'undefined' && Collect2.done()); } catch (e) { return false; } },
  startLines() {
    const has = (id) => !!G.companions[id], L = [['narr', '清晨，還沒有人起床，客棧屋簷下的風鈴自己響了一聲。聲音很低，像一口很遠的鐘。']];
    if (has('zhongwan')) L.push(['zhongwan', '不是我。那口鐘早就停了……可是我聽得出來，這是同一個聲音。']);
    if (has('haire')) L.push(['haire', '少掌櫃，這一輪我記得的事特別多。能遇見的人、能做的菜、能走的路，你全都走完了。'], ['haire', '所以它藏不住了。鐘停了，輪迴卻沒有停——因為讓一切重來的，從來不是那口鐘。']);
    if (has('mohui')) L.push(['mohui', '櫃檯後的鏡子裡，多了一條走廊。以前沒有的。'], ['mohui', '走到底的人，就再也不能「重來」了。少掌櫃，你想清楚。']);
    if (has('zhongwan')) L.push(['zhongwan', '鐘樓後面有一道門，我守了那麼久，一次也沒打開過。它今天早上，自己開了。']);
    L.push(['player', '那就去看看。'], ['narr', '【最終主線「萬劫歸一」開啟】夜間祕境多了「萬劫迴廊」。走到盡頭，這一年就不會再重來。']);
    return L;
  },
  endLines() {
    const has = (id) => !!G.companions[id], L = [
      ['narr', '你們從長廊裡走出來的時候，天剛亮。回頭看，那道門已經不在了，鐘樓後面只是一面普通的牆。'],
      ['narr', '雲來客棧的大堂裡，所有人都醒著。沒有人說得出為什麼，只是都覺得——今天不能睡過頭。']];
    if (has('zhongwan')) L.push(['zhongwan', '我聽見了。這是我第一次聽見「什麼都沒有響」的早晨。……明天，真的會來。']);
    if (has('haire')) L.push(['haire', '我不用再替誰記著了。從今天起，大家都會記得，也都會忘記——像普通人那樣。真好。']);
    if (has('mohui')) L.push(['mohui', '鏡子照不到過去了。現在照出來的，只有站在它前面的人。']);
    if (has('lian')) L.push(['lian', '少掌櫃，灶上的湯滾了。今天的菜單，還沒有人寫過呢。']);
    if (G.partner && has(G.partner)) L.push([G.partner, '不重來了？'], ['player', '不重來了。'], [G.partner, '那明年的今天，你也要在。後年的也是。']);
    L.push(['narr', '沒有人再提「下一輪」。帳簿翻到了新的一頁，上面沒有任何人寫過的字。'],
      ['narr', '這一年過完，還有下一年；下一年的事，誰也不知道。'], ['narr', '雲來客棧，明天照常開門。'], ['narr', '——　終章・萬劫歸一　——']);
    return L;
  },
  // 完整的總結報告
  reportHTML() {
    const n = typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : (G.cycle || 1);
    const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
    const comps = State.joined().filter(id => id !== 'player');
    const rel = (id) => G.partner === id ? '戀人' : (G.family && G.family[id]) ? ((ROMANCE[id] && ROMANCE[id].famTag) || '家人') : (G.confidant && G.confidant[id]) ? '知己' : '';
    const col = safe(() => Collect2.items(), []);
    const rows = [
      ['掌櫃', U.esc(G.playerName)],
      ['走過的周目', `${n} 輪・約 ${(n - 1) * 120 + (G.day || 0) + 1} 天`],
      ['客棧', `${safe(() => State.level().name, '')}・名聲 ${Math.round(G.rep)}（${safe(() => State.repTitle(), '')}）`],
      ['銀兩', `${Math.round(G.money).toLocaleString()} 文`],
      ['夥伴', `${comps.length} 位`],
      ['菜譜', `${Object.keys(G.recipes || {}).length} 道`],
      ['怪物圖鑑', safe(() => `${Bestiary.killed()} 種`, '')],
      ['結局畫廊', safe(() => `${Endings.count()}/${Endings.total()}`, '')],
      ['成就', safe(() => `${Achv.count()}/${ACHVS.length}`, '')],
      ['心上人', G.partner && COMPANIONS[G.partner] ? COMPANIONS[G.partner].name : '——'],
    ];
    const colHTML = col.map(i => `<span class="fin-chip">${i.name} ${Math.min(i.have, i.total)}/${i.total}</span>`).join('');
    const mates = comps.sort((a, b) => (G.partner === b ? 1e4 : 0) + G.companions[b].aff + (G.companions[b].affx || 0) - ((G.partner === a ? 1e4 : 0) + G.companions[a].aff + (G.companions[a].affx || 0)))
      .map(id => `<li><img class="pt small" src="${portraitURL(LOOKS[id], 3)}" alt=""><div><b>${COMPANIONS[id].name}</b> ${rel(id) ? `<span class="ep-tier">${rel(id)}</span>` : ''} ${UI.hearts(G.companions[id].aff, G.companions[id].affx || 0)}<br>${safe(() => (Story.epilogue(id) || {}).text, '') || ''}</div></li>`).join('');
    const mains = safe(() => QUESTS.filter(q => q.kind === 'main').map(q => { const r = q.result() || 'fail'; return `<li><b>${q.name}</b> <span class="q-st done ${r}">${RESULT_NAME[r] || r}</span></li>`; }).join(''), '');
    return `<div class="fin-report">
      <div class="end-rank">終章</div><div class="title-logo">萬劫歸一</div>
      <div class="end-story">✦ 輪迴已破・這一年不會再重來 ✦</div>
      <table class="fin-tab">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>
      <div class="fin-col"><b>萬象之卷</b>${colHTML}</div>
      <p class="fin-text">你把每一條路都走過了，每一道菜都做過了，每一個人都留下來了。然後你做了最後一件事：不再重來。<br>從今以後，客棧裡發生的事只會發生一次。它會被記得，也會被忘記——像所有真正過完的日子那樣。</p>
      ${mains ? `<h3>四條主線</h3><ul class="fin-mains">${mains}</ul>` : ''}
      <h3>留在客棧裡的人</h3><ul class="epilogues">${mates}</ul>
    </div>`;
  },
  finish() {
    const html = Final.reportHTML();
    const rec = { v: 1, name: G.playerName, gender: G.gender, cycles: typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1, t: Date.now(), html };
    try { localStorage.setItem(FINAL_KEY, JSON.stringify(rec)); } catch (e) { }
    Final.showReport(html, true);
  },
  showReport(html, ending) {
    const ov = document.getElementById('overlay'); if (!ov) return;
    ov.innerHTML = `<div class="title-screen ending fin30"><div class="title-box wide">${html}
      <div class="title-btns"><button class="btn big primary" data-final="${ending ? 'home' : 'close'}">${ending ? '回到主畫面' : '闔上'}</button></div>
      ${ending ? '<div class="title-foot">輪迴已破：不會再有下一周目。主畫面可以重讀這份終章紀錄，或從頭開始一段全新的故事。</div>' : ''}</div></div>`;
    ov.classList.add('show');
  },
  // 回到主畫面：存檔和「下一周目」的紀錄都清掉
  home() {
    try { State.clearSave(); } catch (e) { }
    try { localStorage.removeItem(typeof CLEAR_KEY !== 'undefined' ? CLEAR_KEY : 'yunlai_inn_clear_v1'); } catch (e) { }
    try { location.reload(); } catch (e) { }
  },
  questHTML() {
    if (!Final.open()) return '';
    const reach = (G.dungeon.reach && G.dungeon.reach.jie) || 0, done = !!G.final.done;
    const steps = [['風鈴自己響了：聽大家說完', true, ''], ['走進夜間祕境「萬劫迴廊」', reach >= 1, '夜晚外出探索，清單最後一個地點'],
      ['走到長廊的盡頭「萬劫・無終之門」', reach >= 3, `三層：隊伍平均等級要夠（第三層建議 Lv ${FINAL_AREA.floors[2].lv}）`], ['打倒無終劫主', done, '每四回合會「重來」一次，定身留到那一回合']];
    return `<div class="quest main ${done ? 'done' : 'open'}"><div class="q-head"><div class="q-title"><b>萬劫歸一</b><span class="q-st ${done ? 'done best' : 'open'}">${done ? '圓滿' : '最終主線'}</span><small>打破輪迴：完成後進入終章，不再有下一周目</small></div></div>
      <div class="sub">鐘停了，輪迴卻沒有停。讓一切重來的，從來不是那口鐘。</div>
      <ul class="q-steps">${steps.map(([t, d, h]) => `<li class="${d ? 'ok' : ''}"><i>${d ? '✓' : '○'}</i>${t}${!d && h ? `<small>${h}</small>` : ''}</li>`).join('')}</ul></div>`;
  },
};

(function () {
  const wrap = (obj, k) => { if (!obj || typeof obj[k] !== 'function') return; const f0 = obj[k]; obj[k] = function () { Final.sync(); return f0.apply(this, arguments); }; };
  if (typeof Explore !== 'undefined') {
    ['begin', 'openAreas', 'deeperState', 'enter', 'bossFloor', 'areaEvents'].forEach(k => wrap(Explore, k));
    const un0 = Explore.unlocked;
    Explore.unlocked = function (id) { Final.sync(); if (id === 'jie') return Final.open() ? { ok: true } : { ok: false, why: '？？？' }; return un0.apply(this, arguments); };
    // 打倒劫主之後一離開祕境，就進終章
    const close0 = Explore.close;
    Explore.close = function () {
      const fin = Final.open() && G.final.done && !G.final.shown;
      if (!fin || Explore.headless) return close0.apply(this, arguments);
      G.final.shown = true;
      Explore.run = null; Explore.floaters = []; Explore.parts = [];
      try { UI.renderTop(); } catch (e) { }
      UI.dialog(Final.endLines(), () => Final.finish());
    };
  }
  if (typeof Bestiary !== 'undefined') { wrap(Bestiary, 'ids'); wrap(Bestiary, 'where'); }
  if (typeof Warp !== 'undefined') Object.keys(Warp).forEach(k => { if (typeof Warp[k] === 'function') wrap(Warp, k); });

  // 帶到下一輪：開啟了還沒打完，下一輪一開張就在
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry && typeof G !== 'undefined' && G && G.final && !G.final.done) { r.carry.final = 1; try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { } }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g, rec) { const out = ap0.apply(this, arguments); if (g && rec && rec.carry && rec.carry.final) g.final = { carried: true }; return out; };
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
  `;
  document.head.appendChild(css);

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-final]'); if (!b) return;
    const a = b.dataset.final;
    if (a === 'home') Final.home();
    else if (a === 'close') { if (typeof Game !== 'undefined' && Game.showTitle) Game.showTitle(); }
    else if (a === 'read') { const r = Final.rec(); if (r) Final.showReport(r.html, false); }
  });

  window.addEventListener('load', () => {
    if (typeof Game === 'undefined') return;
    // 早上：全蒐集了就開啟最終主線
    const bd0 = Game.beginDay;
    Game.beginDay = function (notes) {
      Final.sync();
      if (Final.ready()) {
        G.final = { day: G.day }; Final.sync();
        return UI.dialog(Final.startLines(), () => bd0.call(this, notes));
      }
      if (Final.open() && G.final.carried && !G.final.told) {
        G.final.told = true;
        return UI.dialog([['narr', '屋簷下的風鈴又響了一聲。那條長廊，這一輪也還在等你。'], ['narr', '【最終主線「萬劫歸一」】夜間祕境「萬劫迴廊」已開放。']], () => bd0.call(this, notes));
      }
      return bd0.call(this, notes);
    };
    // 主畫面：輪迴已破
    const st0 = Game.showTitle;
    Game.showTitle = function () {
      const out = st0.apply(this, arguments);
      try {
        const r = Final.rec(), box = document.querySelector('#overlay .title-box');
        if (r && box) {
          const btns = box.querySelector('.title-btns');
          const tag = document.createElement('div'); tag.className = 'title-final';
          tag.textContent = `✦ 輪迴已破・掌櫃 ${r.name}・走過 ${r.cycles} 輪 ✦`;
          box.insertBefore(tag, btns);
          const b = document.createElement('button'); b.className = 'btn big'; b.dataset.final = 'read'; b.textContent = '📜 終章紀錄';
          btns.insertBefore(b, btns.children[btns.children.length - 1] || null);
        }
      } catch (e) { }
      return out;
    };
    if (typeof UI !== 'undefined' && UI.moreQuests) { const mq0 = UI.moreQuests; UI.moreQuests = function (kind) { const h = mq0.apply(this, arguments) || ''; return kind === 'main' ? h + Final.questHTML() : h; }; }
    if (typeof UI !== 'undefined' && UI.renderTop) { const rt0 = UI.renderTop; UI.renderTop = function () { Final.sync(); return rt0.apply(this, arguments); }; }
    try { if (document.querySelector('#overlay .title-screen') && Final.rec()) Game.showTitle(); } catch (e) { }
  });
})();
