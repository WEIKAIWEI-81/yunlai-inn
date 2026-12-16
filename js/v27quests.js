// ============================================================
//  v27 專屬支線變成真正的「任務」
//  原本很多步驟只看好感度；現在每位夥伴的支線中段都有要去辦的事：
//    hunt  帶他一起夜探，打倒指定種類的妖物 n 隻
//    area  帶他去指定的地方，打贏 n 場
//    visit 帶他一起去夜市／河畔 n 趟（那裡沒有妖物）
//    work  讓他上工 n 天
//    sell  客棧賣出指定菜系／菜類的菜 n 道
//    serve 客棧招待 n 位客人
//    talk  夜裡去找另一位夥伴問一問
//  辦妥之後，夜裡再找本人聊，劇情才會往下走。進度記在 G.mqT[id] = { i: 第幾步, c: 累計 }
// ============================================================
const MQ27_TAG = { undead: '亡者', spirit: '鬼魅精怪', beast: '野獸', stone: '石怪機關', plant: '草木精', fire: '火屬' };
// MQ27_TASKS[id][第幾步（0 起算）] = { type, n, text, … }
const MQ27_TASKS = {
  lian:     { 2: { type: 'sell', cu: '家常', n: 40, text: '包袱她還不敢拆，說要先讓客人吃到林家的家常味' } },
  qing:     { 1: { type: 'hunt', n: 6, text: '回山之前想把劍練熟：帶{她|他}夜探' }, 2: { type: 'hunt', tag: 'beast', n: 5, text: '屋頂上練不出實戰的劍：帶{她|他}去對付野獸' }, 3: { type: 'work', n: 5, text: '劍試之後，{她|他}想照常跑幾天堂，把心靜下來' } },
  mo:       { 2: { type: 'serve', n: 150, text: '那本帳{她|他}一直收著，等客棧的客人多起來' }, 3: { type: 'work', n: 6, text: '消息還沒到，{她|他}只能照常上工等著' } },
  miao:     { 1: { type: 'visit', area: 'river', n: 2, text: '桃樹的根一路伸到河邊：帶她去桃溪河畔找找' }, 2: { type: 'talk', who: 'laohuai', text: '後院種了一輩子樹的槐伯，也許認得那棵桃樹' }, 3: { type: 'work', n: 5, text: '她想在田裡多待幾天，等那個聲音' } },
  shan:     { 1: { type: 'hunt', n: 5, text: '那少年在打聽一趟舊鏢路：帶鐵山夜探，把路重走一遍' }, 3: { type: 'area', area: 'quarry', n: 4, text: '當年出事的地方在後山：帶鐵山回去看看' } },
  jiu:      { 2: { type: 'sell', cat: '茶酒', n: 20, text: '樑上的東西她不急著拿，想先看看客人在這裡喝酒的樣子' }, 3: { type: 'area', area: 'fox', n: 4, text: '答案在狐仙古林：帶她回去走一趟' } },
  tie:      { 2: { type: 'area', area: 'quarry', n: 5, text: '她想換一批好鐵再打一次：帶她去後山礦坑' } },
  xuan:     { 1: { type: 'hunt', tag: 'undead', n: 5, text: '符要畫得端正，得先在亡者身上試過：帶{她|他}夜探' }, 3: { type: 'hunt', tag: 'spirit', n: 5, text: '那道符只對鬼魅有用：帶{她|他}去試' } },
  jinling:  { 2: { type: 'sell', cat: '點心', n: 20, text: '粥的味道找回來了，她想把點心也做出味道' }, 3: { type: 'visit', area: 'market', n: 2, text: '字條上寫著鄰縣的柳橋頭，她還拿不定主意：帶她去夜市走走' } },
  shenyan:  { 2: { type: 'hunt', n: 6, text: '{她|他}想回山上把那天的路再走一次：帶{她|他}夜探' }, 3: { type: 'work', n: 5, text: '{她|他}要想一想，先照常上工幾天' } },
  ruyan:    { 1: { type: 'visit', area: 'market', n: 2, text: '戲單上的班子，夜市裡也許有人記得：帶她去打聽' }, 2: { type: 'serve', n: 200, text: '師姊還是沒有消息，等客棧的客人多起來' }, 3: { type: 'work', n: 5, text: '那半句詞，她想在台前慢慢磨出來' } },
  aishan:   { 1: { type: 'sell', cu: '沙海', n: 15, text: '夾層縫得很密，他不急著拆，想先讓鎮上嚐嚐沙海的味道' }, 3: { type: 'visit', area: 'river', n: 2, text: '橋頭那戶人家住在河邊：帶他去一趟' } },
  baizhi:   { 2: { type: 'area', area: 'fox', n: 3, text: '師父教她認的第一味藥長在古林裡：帶她去採' } },
  moyu:     { 3: { type: 'hunt', tag: 'beast', n: 8, text: '弓弦要用獸筋來絞：帶他夜探獵獸' } },
  aniu:     { 1: { type: 'work', n: 6, text: '別讓他半夜再去碼頭，讓他在客棧好好上工' } },
  sunpo:    { 2: { type: 'sell', cat: '茶酒', n: 25, text: '等客棧的茶賣得熱鬧起來，她才肯把東西拿出來' } },
  hongxiao: { 1: { type: 'work', n: 5, text: '陪她熬夜之前，先讓她在台上把身段找回來' }, 2: { type: 'serve', n: 200, text: '要一個夠熱鬧的晚上，等客棧的客人多起來' } },
  xiaoqi:   { 1: { type: 'visit', area: 'market', n: 3, text: '那個攤子在夜市深處：帶他去看個清楚' }, 2: { type: 'work', n: 5, text: '紙條他還不敢看，先讓他上工分分心' } },
  qiushui:  { 2: { type: 'visit', area: 'river', n: 3, text: '那盞燈要在下游的河面上點：帶她去桃溪河畔' } },
  laohuai:  { 2: { type: 'work', n: 6, text: '樹要人天天看著，讓他在田裡多待幾天' } },
  xiefu:    { 2: { type: 'sell', n: 80, text: '要改寫心核裡的做法，它得先記下八十道菜出鍋時客人的表情' } },
  yaoguang: { 2: { type: 'serve', n: 200, text: '那一頁的答案在客人身上，她想多看一些人吃飯的樣子' } },
  yan:      { 2: { type: 'area', area: 'sword', n: 4, text: '那句話指的是孤峰劍冢：帶他回去一趟' } },
  lubu:     { 2: { type: 'area', area: 'hulao', n: 4, text: '裂口的方向是虎牢古關：帶他去看' } },
  haire:    { 2: { type: 'area', area: 'guixu', n: 3, text: '名冊泡爛的頭幾頁還夾在燈塔的石縫裡：帶她回去取' } },
  mohui:    { 2: { type: 'area', area: 'jing', n: 3, text: '那句話要在鏡淵裡說：帶他去' } },
  tiangu:   { 2: { type: 'sell', cat: '甜品', n: 25, text: '藏著的那一手，她想先在客人的碗裡試過' } },
  hailao:   { 2: { type: 'visit', area: 'river', n: 3, text: '信上約在河口碰頭：帶他去桃溪河畔' } },
  zhongwan: { 2: { type: 'work', n: 10, text: '答應要陪她回天闕，得先把客棧這幾天的事忙完' } },
  guqu:     { 1: { type: 'serve', n: 300, text: '{他|他}要聽夠三百位客人的聲音' }, 2: { type: 'work', n: 6, text: '斷弦拿出來了，{他|他}想在台上再坐幾天' } },
};

const MQTask = {
  of(id, i) { return (MQ27_TASKS[id] || {})[i] || null; },
  cur(id) { return typeof G !== 'undefined' && G ? MQTask.of(id, MateQuest.n(id)) : null; },
  st(id) {
    G.mqT = G.mqT || {};
    const i = MateQuest.n(id);
    if (!G.mqT[id] || G.mqT[id].i !== i) G.mqT[id] = { i, c: 0 };
    return G.mqT[id];
  },
  need(t) { return t.type === 'talk' ? 1 : t.n; },
  count(id) { return G && G.mqT && G.mqT[id] && G.mqT[id].i === MateQuest.n(id) ? G.mqT[id].c : 0; },
  // v108：要去問的人（talk）還不在客棧時，不卡住：改成少掌櫃自己去鎮上打聽（台詞在 v25quests 那一步的 alt、v100hint 的替代版）
  absent(t) { return !!(t && t.type === 'talk' && typeof G !== 'undefined' && G && G.companions && !G.companions[t.who]); },
  done(id) { const t = MQTask.cur(id); return !t || MQTask.absent(t) || MQTask.count(id) >= MQTask.need(t); },
  // 任務內容（給劇情頁與一覽）
  goal(id, t) {
    const nm = (x) => (typeof State !== 'undefined' && typeof G !== 'undefined' && G ? State.name(x) : (COMPANIONS[x] || {}).name || x);
    const who = nm(id);
    if (t.type === 'hunt') return `帶${who}夜探，打倒${t.tag ? MQ27_TAG[t.tag] || t.tag : '妖物'} ${t.n} 隻`;
    if (t.type === 'area') return `帶${who}去「${(DUNGEONS[t.area] || {}).name || t.area}」，打贏 ${t.n} 場`;
    if (t.type === 'visit') return `帶${who}一起去「${(DUNGEONS[t.area] || {}).name || t.area}」 ${t.n} 趟`;
    if (t.type === 'work') return `讓${who}上工 ${t.n} 天`;
    if (t.type === 'sell') return `客棧賣出${t.cu ? (t.cu === '家常' ? '家常菜' : t.cu) : t.cat ? t.cat + '類的菜' : '菜餚'} ${t.n} 道`;
    if (t.type === 'serve') return `客棧招待 ${t.n} 位客人`;
    if (t.type === 'talk') return `夜裡去找${nm(t.who)}聊聊`;
    return '';
  },
  // 現在這一步能不能累計（支線已經開始、輪到這一步）
  live(id) { return !!(G && G.companions[id] && MateQuest.has(id) && !MateQuest.done(id) && MateQuest.started(id) && MQTask.cur(id)); },
  add(id, n) {
    const t = MQTask.cur(id), s = MQTask.st(id), need = MQTask.need(t);
    if (s.c >= need) return;
    s.c = Math.min(need, s.c + n);
    if (s.c >= need && typeof UI !== 'undefined' && UI.toast && typeof document !== 'undefined') { if (typeof Note42 !== 'undefined') Note42.mateTask(id, MATE_QUESTS[id] ? MATE_QUESTS[id].title : ''); else UI.toast(`✦ ${State.name(id)}的專屬支線：事情辦妥了，夜裡找${State.name(id)}聊聊`, 'good'); }
  },
  each(type, fn) { if (!G) return; for (const id in MQ27_TASKS) { if (!MQTask.live(id)) continue; const t = MQTask.cur(id); if (t.type === type || (type === 'fight' && (t.type === 'hunt' || t.type === 'area'))) fn(id, t); } },
  // 夜探打贏一場
  onWin(b) {
    const r = Explore.run; if (!r || !b) return;
    const tags = (ENEMIES[b.id] || {}).tags || [];
    MQTask.each('fight', (id, t) => {
      if (!(r.party || []).includes(id)) return;
      if (t.type === 'hunt' && (!t.tag || tags.includes(t.tag))) MQTask.add(id, 1);
      if (t.type === 'area' && r.areaId === t.area) MQTask.add(id, 1);
    });
  },
  // 出門
  onBegin(areaId, mates) {
    const L = Array.isArray(mates) ? mates : mates ? [mates] : [];
    MQTask.each('visit', (id, t) => { if (t.area === areaId && L.includes(id)) MQTask.add(id, 1); });
  },
  // 打烊
  onClose(s) {
    if (!s) return;
    MQTask.each('work', (id) => { const c = G.companions[id]; if (c.job && c.job !== 'rest' && State.available(id)) MQTask.add(id, 1); });
    MQTask.each('serve', (id) => MQTask.add(id, s.served || 0));
    MQTask.each('sell', (id, t) => {
      let n = 0;
      for (const rid in (s.dishCount || {})) { const r = RECIPE[rid]; if (r && (!t.cu || r.cuisine === t.cu) && (!t.cat || r.cat === t.cat)) n += s.dishCount[rid]; }
      if (n) MQTask.add(id, n);
    });
  },
  onChat(who) { MQTask.each('talk', (id, t) => { if (t.who === who) MQTask.add(id, 1); }); },
};

// ---------- 掛上去 ----------
(function () {
  if (typeof MateQuest === 'undefined') return;
  // 步驟的提示：後面接上任務內容與進度
  for (const id in MQ27_TASKS) {
    const q = MATE_QUESTS[id]; if (!q) continue;
    for (const i in MQ27_TASKS[id]) {
      const s = q.steps[i], t = MQ27_TASKS[id][i]; if (!s) continue;
      const base = s.hint || '';
      s.task = t;
      Object.defineProperty(s, 'hint', { configurable: true, enumerable: true, get() {
        let p = '';
        if (typeof G !== 'undefined' && G && G.companions && G.companions[id] && MateQuest.n(id) === +i) p = `（${Math.min(MQTask.count(id), MQTask.need(t))}/${MQTask.need(t)}）`;
        return `${base}——${t.text}【${MQTask.goal(id, t)}${p}】`;
      } });
    }
  }
  const ok0 = MateQuest.stepOK;
  MateQuest.stepOK = function (id) { return ok0.apply(this, arguments) && MQTask.done(id); };
  // 夜探
  if (typeof Explore !== 'undefined' && Explore.win) {
    const w0 = Explore.win;
    Explore.win = function () { const b = Explore.run && Explore.run.battle; const out = w0.apply(this, arguments); try { MQTask.onWin(b); } catch (e) { } return out; };
  }
  if (typeof Explore !== 'undefined' && Explore.begin) {
    const b0 = Explore.begin;
    Explore.begin = function (areaId, mates) { const out = b0.apply(this, arguments); try { if (out !== false && Explore.run && Explore.run.areaId === areaId) MQTask.onBegin(areaId, Explore.run.party || mates); } catch (e) { } return out; };
  }
  const hook = () => {
    // 打烊
    if (typeof Game !== 'undefined' && Game.endBusiness && !Game._mq27) {
      Game._mq27 = true;
      const e0 = Game.endBusiness;
      Game.endBusiness = function (s) { try { MQTask.onClose(s); } catch (e) { } return e0.apply(this, arguments); };
    }
    // 夜裡閒聊
    if (typeof UI !== 'undefined' && UI.nightChat && !UI._mq27) {
      UI._mq27 = true;
      const n0 = UI.nightChat;
      UI.nightChat = function (id) { try { MQTask.onChat(id); } catch (e) { } return n0.apply(this, arguments); };
    }
  };
  hook();
  if (typeof window !== 'undefined') window.addEventListener('load', hook);
})();
