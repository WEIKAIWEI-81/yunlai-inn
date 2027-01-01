// 介面第 2 包：原本的 6 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v39bag、v42note、v42m、v42night、v42inn、v42top

;
// ===== [v39bag.js] 外出道具欄與挑隨身菜的畫面 =====
// ============================================================
//  v39 道具欄（外出時）
//  ・隨身菜、傷藥、回氣藥、配的藥：全部收成一排小圖示（名字在下面一行小字），點了才看內容、才用
//  ・隨身菜點開：吃掉；在頭目的地盤還能「獻上」——是牠愛吃的就把牠引出來，不是的話什麼也不會發生
//  ・藥品隨時能用（戰鬥中也行；頭目戰照樣算在用藥次數裡）
//  ・效果一律用小圖示表示「什麼會上升」；文字縮短成「隊伍會心率上升」這樣
//  ・帶菜出門的選單改成圖示格子，點一下看內容。v206：食盒可以裝好幾道，有「跟上次一樣」；外出時每一道各一格，點開可以邊走邊吃、坐下來吃
//  ・頭目出現時的說明縮短（頭目特性點開才看）
//  ・主線要打頭目時，會有人提醒該帶什麼菜
//  （載入順序：… → v39dish → v39bag → v39pose）
// ============================================================

// ---------- 效果的說法（短） ----------
Object.assign(DISH_FX39, {
  exp:      ['隊伍經驗值上升', '隊伍經驗值大幅上升'],
  potion:   ['藥效上升', '藥效大幅上升'],
  calm:     ['真氣回復・不易被偷襲', '真氣大量回復・很難被偷襲'],
  brave:    ['隊伍攻擊上升・不易被偷襲', '隊伍攻擊大幅上升・很難被偷襲'],
  crit:     ['隊伍會心率上升', '隊伍會心率大幅上升'],
  ward:     ['隊伍受到的傷害下降', '隊伍受到的傷害大幅下降'],
  treasure: ['寶物發現率上升', '寶物發現率大幅上升'],
  atk:      ['隊伍攻擊上升', '隊伍攻擊大幅上升'],
  dodge:    ['隊伍閃避率上升', '隊伍閃避率大幅上升'],
  aff:      ['同行夥伴好感上升', '同行夥伴好感大幅上升'],
  move:     ['移動消耗的體力下降', '移動消耗的體力大幅下降'],
  luck:     ['搜刮收穫上升', '搜刮收穫大幅上升'],
});
(function () {
  if (typeof DISH_STORY39 === 'undefined') return;
  const S = DISH_STORY39;
  if (S.shrine) S.shrine.fn = (x) => { x.buff('luck', 1.8); return '你把菜擺好，恭恭敬敬拜了三拜。走出廟門的時候，風換了方向，從背後推著你們走。（搜刮收穫上升）'; };
  if (S.s_ghostfest) S.s_ghostfest.fn = (x) => { x.rep(20); x.buff('ward', 0.75); return '遊魂們圍著那道菜轉了好幾圈。等香氣聞不到了，牠們才慢慢散開。有一個回過頭來說：「好久沒吃到熱的了。」（名聲 +20、隊伍受到的傷害下降）'; };
})();
// 配的藥：說明拿掉「今晚外出：」
(function () {
  if (typeof POTIONS === 'undefined') return;
  for (const k in POTIONS) {
    const p = POTIONS[k]; if (!p.brew || typeof p.desc !== 'string') continue;
    p.desc = p.desc.replace(/^今晚外出：/, '').replace(/^攻擊/, '隊伍攻擊').replace(/、攻擊/, '、隊伍攻擊').replace(/^受到的傷害/, '隊伍受到的傷害').replace(/^會心率/, '隊伍會心率').replace(/^不會中毒/, '隊伍不會中毒');
  }
})();

// ---------- 效果的小圖示（14×14 點陣，畫面上也是 14 px，一格一點） ----------
// v246 重畫：原本是 9×9、有的有框有的沒有，放到 14 px 還會大小格。現在跟道具圖示同一種深色描邊（o），光從左上來
const STAT39 = {
  heal:     { name: '生命', pal: { o: '#1c1420', g: '#58c05a', w: '#c8f4b8', G: '#2e8a44' }, rows: ['.....oooo.....', '....oggggo....', '....ogwggo....', '....ogwgGo....', '.oooogggGoooo.', 'oggggggggggGGo', 'ogwwggggggggGo', 'ogggggggggggGo', 'ogGGGggggGGGGo', '.oooogggGoooo.', '....ogggGo....', '....ogggGo....', '....oGGGGo....', '.....oooo.....'] },
  atk:      { name: '攻擊', pal: { o: '#1c1420', a: '#aab6c8', w: '#ffffff', y: '#f0b838', n: '#8a4a28', Y: '#a86c20' }, rows: ['..........ooo.', '.........oawwo', '........oawwao', '.......oawwao.', '......oawwao..', '.....oawwao...', '.oo.oawwao....', 'oyyoawwao.....', '.oyyawao......', '..oyyyo.......', '.onnoyyo......', 'onno.oyYo.....', 'ono...oo......', '.o............'] },
  crit:     { name: '會心', pal: { o: '#1c1420', y: '#f8cc40', w: '#fffbe0', Y: '#d8881c' }, rows: ['......oo......', '.....oyyo.....', '..oo.oyyo.oo..', '.oyyoywwyoyyo.', '.oyyywwwwyyyo.', '.ooywwwwwwyoo.', 'oyywwwwwwwwyyo', 'oYYywwwwwwyYYo', '.ooYywwwwyYoo.', '.oYYYywwyYYYo.', '.oYYoYyyYoYYo.', '..oo.oYYo.oo..', '.....oYYo.....', '......oo......'] },
  ward:     { name: '防禦', pal: { o: '#1c1420', a: '#8cb4f4', w: '#d8e8ff', b: '#5a8ce0', y: '#f8d060', B: '#3460b0' }, rows: ['.oooooooooooo.', 'oaaaaaaaaaaaao', 'oawwbbyybbbbBo', 'oawbbbyybbbbBo', 'oabbbyyyybbbBo', 'oabbbyyyybbbBo', 'oabbbbyybbbBBo', '.oabbbyybbbBo.', '.oabbbbbbbBBo.', '..oabbbbbBBo..', '...oabbbBBo...', '....oabBBo....', '.....oBBo.....', '......oo......'] },
  dodge:    { name: '閃避', pal: { o: '#1c1420', w: '#f4feff', c: '#a4e0f0', n: '#4c7c9c', C: '#5ca4c8' }, rows: ['...........oo.', '........ooowwo', '......oowwwwco', '.....owwccncco', '....owccnccCo.', '...owccncccCo.', '..owccnccCCo..', '..owcnccCCo...', '.owcncCCCo....', '.owncCCoo.....', '.onCCoo.......', '.onoo.........', 'ono...........', '.o............'] },
  exp:      { name: '經驗', pal: { o: '#1c1420', a: '#8a58c4', z: '#fbf4ff', A: '#5c3490', k: '#a890c8', Z: '#d4c4e8', y: '#f8cc40' }, rows: ['..............', '..oooo..oooo..', '.oaaaaooaaaao.', 'oazzzzaazzzzAo', 'oazkkzaazkkZAo', 'oazzzzaazzzZAo', 'oazkkzaazkkZAo', 'oazzzzaazzzZAo', 'oazkkzaazkkZAo', 'oazzzzaazzZZAo', 'oaaaaazzaaaAAo', '.oAAAAaAAAAAo.', '..ooooyyoooo..', '......oo......'] },
  potion:   { name: '藥效', pal: { o: '#1c1420', h: '#dca870', n: '#a87044', z: '#e8dcf0', w: '#ffdcdc', r: '#f05050', R: '#b42c3c' }, rows: ['.....oooo.....', '....ohhnno....', '....ohnnno....', '.....ozzo.....', '.....ozzo.....', '....ozzzzo....', '...ozwrrrzo...', '..ozwrrrrRzo..', '..ozwrrrrRzo..', '..ozrrrrrRzo..', '..ozrrrrRRzo..', '...ozRRRRzo...', '....ozzzzo....', '.....oooo.....'] },
  qi:       { name: '真氣', pal: { o: '#1c1420', b: '#58a0f0', w: '#e0f2ff', B: '#2c64c0' }, rows: ['......oo......', '.....obbo.....', '.....obbo.....', '....obbbbo....', '....obbbbo....', '...obwbbbbo...', '...obwbbbbo...', '..obwwbbbbBo..', '..obwbbbbbBo..', '..obwbbbbbBo..', '..obbbbbbBBo..', '...obbbbBBo...', '....oBBBBo....', '.....oooo.....'] },
  alert:    { name: '警覺', pal: { o: '#1c1420', n: '#a86c3c', z: '#fffaf0', u: '#4a8ce0', Z: '#d8ccc0', k: '#1c1420', w: '#ffffff' }, rows: ['..............', '..............', '....oooooo....', '..oonnnnnnoo..', '.onnzzzzzznno.', 'onzzzuuuuzzZno', 'onzzuukwuuzZno', 'onzzuukkuuzZno', 'onzzzuuuuzZZno', '.onnZZZZZZnno.', '..oonnnnnnoo..', '....oooooo....', '..............', '..............'] },
  treasure: { name: '尋寶', pal: { o: '#1c1420', y: '#f8cc48', n: '#b06c3c', h: '#e0a464', Y: '#b87c20', N: '#744020', k: '#3c2418' }, rows: ['..............', '..oooooooooo..', '.oyyyyyyyyyyo.', 'oynhhhhhhhnnYo', 'oynnnnnnnnnNYo', 'oynnnnyynnnNYo', 'oyyyyyyyyyyYYo', 'oynnnykkynnNYo', 'oynnnyyyynnNYo', 'oynnnnnnnnnNYo', 'oyNNNNNNNNNNYo', 'oyYYYYYYYYYYYo', '.oooooooooooo.', '..............'] },
  aff:      { name: '好感', pal: { o: '#1c1420', p: '#f8709c', w: '#ffe4ee', P: '#c43c70' }, rows: ['..............', '..ooo....ooo..', '.opppo..opppo.', 'opwwppooppppPo', 'opwwppppppppPo', 'opwpppppppppPo', 'oppppppppppPPo', '.oppppppppPPo.', '..oppppppPPo..', '...oppppPPo...', '....oppPPo....', '.....oPPo.....', '......oo......', '..............'] },
  move:     { name: '腳力', pal: { o: '#1c1420', y: '#f0c050', h: '#dca468', n: '#a86c3c', N: '#744424', k: '#4c3020' }, rows: ['...oooooo.....', '..oyyyyyyo....', '..ohhnnnNo....', '..ohnnnnNo....', '..ohnnnnNo....', '..ohnnnnNo....', '..ohnnnnNo....', '..ohnnnnnnoo..', '..ohnnnnnnnno.', '..ohnnnnnnnnNo', '..onnnnnnnnNNo', '..okkkkkkkkkko', '..okkkokkkkko.', '...ooo.ooooo..'] },
  luck:     { name: '搜刮', pal: { o: '#1c1420', n: '#b87c44', r: '#d84838', h: '#e4b070', N: '#80502c', y: '#f8cc48', Y: '#d09020' }, rows: ['.....o..o.....', '....onoono....', '....onnnno....', '....orrrro....', '...ohnnnnno...', '..ohnnnnnnNo..', '.ohnnnyynnnNo.', '.ohnnyyyYnnNo.', 'ohnnnyyyYnnNNo', 'ohnnnnYYnnnNNo', 'onnnnnnnnnNNNo', '.onnnnnnnNNNo.', '..ooNNNNNNoo..', '....oooooo....'] },
  cure:     { name: '解異狀', pal: { o: '#1c1420', g: '#68c858', w: '#d4f8b4', G: '#348c3c' }, rows: ['.........oooo.', '......oooggggo', '....oogggggwGo', '...oggggggwgGo', '..ogggggwwggGo', '.oggggwwggggGo', '.ogggwggggGGo.', '.oggwggggGGo..', '.ogwggGGGGo...', '.owgGGGooo....', 'owooooo.......', 'owo...........', '.o............', '..............'] },
  immune:   { name: '不受異狀', pal: { o: '#1c1420', a: '#fce08c', w: '#fff4c0', y: '#f8cc48', Y: '#c0861c', g: '#2c8c3c' }, rows: ['.oooooooooooo.', 'oaaaaaaaaaaaao', 'oawwyyyyyyyyYo', 'oawyyyyyyyggYo', 'oayyyyyyyggyYo', 'oaggyyyyggyyYo', 'oayggyyggyyYYo', '.oayggggyyyYo.', '.oayyggyyyYYo.', '..oayyyyyYYo..', '...oayyyYYo...', '....oayYYo....', '.....oYYo.....', '......oo......'] },
};
const DISH_STAT39 = { exp: ['exp'], potion: ['potion'], calm: ['qi', 'alert'], brave: ['atk', 'alert'], crit: ['crit'], ward: ['ward'], treasure: ['treasure'], atk: ['atk'], dodge: ['dodge'], aff: ['aff'], move: ['move'], luck: ['luck'] };

const Bag39 = {
  _url: {},
  statURL(k) {
    if (typeof document === 'undefined' || !STAT39[k] || typeof PX === 'undefined') return '';
    if (Bag39._url[k]) return Bag39._url[k];
    const S = STAT39[k], src = PX.fromRows(S.rows, S.pal), c = PX.canvas(src.width * 2, src.height * 2), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    return (Bag39._url[k] = c.toDataURL());
  },
  // 小圖示＋上升箭頭（big：兩個箭頭）
  stat(k, big, withName) {
    const u = Bag39.statURL(k); if (!u) return '';
    return `<span class="b39-st" title="${STAT39[k].name}上升"><img src="${u}" width="14" height="14" alt="">${withName ? `<i>${STAT39[k].name}</i>` : ''}<b>${big ? '▲▲' : '▲'}</b></span>`;
  },
  stats(L, big, withName) { return L.map((k) => Bag39.stat(k, big, withName)).join(''); },
  dishStats(rid) { return ['heal'].concat(DISH_STAT39[Dish39.fxKey(rid)] || []); },
  potStats(k) {
    const p = POTIONS[k]; if (!p) return [];
    if (p.qi) return ['qi'];
    if (p.heal) return ['heal'];
    const L = [];
    if (p.cure) L.push('cure');
    if (p.dmg) L.push('atk');
    if (p.crit) L.push('crit');
    if (p.taken) L.push('ward');
    if (p.immune) L.push('immune');
    return L;
  },
  potImg(k, size) { return typeof I38 !== 'undefined' && I38.has('pot:' + k) ? I38.img('pot:' + k, size) : (typeof ItemIcon !== 'undefined' ? ItemIcon.img('p:' + k, size) : ''); },
  dishImg(rid, size) { return typeof iconImg === 'function' ? iconImg(rid, size) : ''; },
  // ---------- 道具欄 ----------
  items(r) {
    const L = [];
    for (const rid of Dish39.box(r)) L.push({ k: 'd:' + rid, rid });
    const ord = (typeof POTION_ORDER !== 'undefined' ? POTION_ORDER : []).concat(Object.keys(POTIONS).filter((k) => POTIONS[k].qi), typeof BREW_ORDER !== 'undefined' ? BREW_ORDER : [],
      Object.keys(POTIONS).filter((k) => POTIONS[k].qd170 || POTIONS[k].doll189));   // v170：奇袋鈴、v189：替劫木偶（battle-11 的 Summon170、Doll189）
    for (const k of [...new Set(ord)]) if (POTIONS[k] && (G.potions[k] || 0) > 0) L.push({ k: 'p:' + k, pk: k });
    return L;
  },
  // 目前身上的效果（吃過的菜、配的藥）
  onStats(r) {
    const out = [];
    const e = r.dishEaten39; if (e && !e.mix) for (const k of DISH_STAT39[e.k] || []) out.push([k, e.big]);   // 搭出來的效果另外畫（Mix211.tag）
    const c = r.brew;
    if (c) {
      if (c.dmg > 1) out.push(['atk', c.dmg >= 1.2]);
      if (c.taken < 1) out.push(['ward', c.taken <= 0.82]);
      if (c.crit) out.push(['crit', c.crit >= 0.1]);
      if (c.immune) out.push(['immune', 0]);
    }
    const seen = {}; return out.filter(([k, b]) => { if (seen[k] != null && seen[k] >= b) return false; seen[k] = b; return true; });
  },
  html(r) {
    if (!r || r.arena || r.over || typeof G === 'undefined') return '';
    const L = Bag39.items(r), on = Bag39.onStats(r), mix = r.dishEaten39 && r.dishEaten39.mix ? Mix211.tag(r.dishEaten39.mix, true) : '';
    if (!L.length && !on.length && !mix) return '';
    const cell = (it) => {
      if (it.rid) return `<button class="b39-it dish" data-act="bag39" data-k="${it.k}" title="${Dish39.name(it.rid)}">${Bag39.dishImg(it.rid, 28)}<em class="b39-sb">${Bag39.stat(Bag39.dishStats(it.rid)[1] || 'heal', Dish39.big(it.rid))}</em><i class="b39-n">${Dish39.name(it.rid)}</i></button>`;
      const p = POTIONS[it.pk];
      return `<button class="b39-it" data-act="bag39" data-k="${it.k}" title="${p.name}">${Bag39.potImg(it.pk, 28)}<b class="b39-c">${G.potions[it.pk]}</b><i class="b39-n">${p.name}</i></button>`;
    };
    const onH = on.length || mix ? `<button class="b39-on" data-act="bag39on" title="目前的效果">${mix}${on.map(([k, b]) => Bag39.stat(k, b)).join('')}</button>` : '';
    return `<div class="b39-bag">${onH}${L.map(cell).join('')}</div>`;
  },
  // ---------- 能不能用 ----------
  why(it) {
    const r = Explore.run; if (!r || r.over) return '不在外面';
    const b = r.battle;
    if (it.rid) return b || r.encounter ? '打完再吃' : '';
    const k = it.pk, p = POTIONS[k]; if (!p || !((G.potions[k] || 0) > 0)) return '用完了';
    if (p.doll189) return '倒下時才用得到';   // v189：在戰鬥結算那裡用
    if (p.qd170) return Summon170.why(r);   // v170：奇袋鈴
    if (p.brew) {
      if (p.cure) return typeof Brew !== 'undefined' && Brew.hasAny(b, p.cure) ? '' : '現在沒有人需要';
      return typeof Brew !== 'undefined' && Brew.better(p, r) ? '' : '已經有同樣或更強的藥效';
    }
    if (b && b.potLeft != null && b.potLeft <= 0) return '這場不能再用藥了';
    if (p.qi) { if (!p.all && r.party.every((id) => Explore.qiLeft(id, r) >= Explore.qiMax(id, r))) return '大家的真氣都是滿的'; return ''; }
    if (p.heal) return r.pool >= r.pool0 ? '生命是滿的' : '';
    return '';
  },
  use(k) {
    const r = Explore.run, p = POTIONS[k]; if (!r || !p) return false;
    if (Bag39.why({ k: 'p:' + k, pk: k })) return false;
    if (p.qd170) return Summon170.use(k);   // v170：奇袋鈴
    if (p.brew) return Brew.use(k);
    const b = r.battle, lead = r.party[0];
    G.potions[k]--;
    if (b) { b.potionUsed = true; if (b.potLeft != null) b.potLeft--; }
    const left = `（剩 ${G.potions[k]} 個${b && b.potLeft != null ? `・這場還能再用 ${b.potLeft} 次` : ''}）`;
    if (p.qi) {
      const low = [...r.party].sort((a, c) => Explore.qiLeft(a, r) / Explore.qiMax(a, r) - Explore.qiLeft(c, r) / Explore.qiMax(c, r))[0];
      const n = Explore.qiAdd(p.all ? null : low, p.qi, r);
      Explore.emit('potion', { id: low, potion: k }); Explore.float(low, '+' + n, '#80c0ff');
      Explore.log(`${p.all ? '大家' : State.name(low)}服下「${p.name}」，真氣回復 ${n}。${left}`, 'good');
    } else {
      const n = Explore.heal(p.heal >= 999 ? r.pool0 : Math.round(p.heal * (Explore.fx('potion') || 1)));
      Explore.emit('potion', { id: lead, potion: k }); Explore.float(lead, '+' + n, '#60ff80');
      Explore.log(`大家服下「${p.name}」，全隊生命 +${n}。${left}`, 'good');
    }
    if (!Explore.headless) Explore.render();
    return true;
  },
  // 獻上隨身菜：頭目的地盤，或是最終主線在找砂衛的時候（那時每一層都可以擺，不然按鈕本身就說出它躲在哪裡）
  offer(rid) {
    const r = Explore.run; if (!r || r.battle || r.encounter || r.over || !Dish39.box(r).includes(rid)) return false;
    if (!Dish39.lairBoss() && !Final.hiding()) return false;
    if (Dish39.callable(rid)) return Dish39.summon(rid);
    const nm = Dish39.name(rid);
    Dish39.take(r, rid);
    Explore.log(`你們把『${nm}』奉上，等到菜都涼了，什麼也沒有發生。`, 'dim');
    if (!Explore.headless) {
      Explore.render();
      UI.modal(`<h2>什麼也沒有發生</h2><p>你們把『${nm}』奉上，等到菜都涼了，四周還是一點動靜也沒有。</p>`, [{ text: '知道了' }]);
    }
    return true;
  },
  // ---------- 點開：看內容、用 ----------
  open(key) {
    const r = Explore.run; if (!r || r.over) return;
    const it = Bag39.items(r).find((x) => x.k === key); if (!it) return;
    const why = Bag39.why(it), btn = [];
    let head, sub, st, txt, note = '';
    if (it.rid) {
      const rid = it.rid, big = Dish39.big(rid), e = r.dishEaten39;
      head = Bag39.dishImg(rid, 48); sub = `${DISH_CLS39[Dish39.cls(rid)].name}・隨身菜`;
      st = Bag39.stats(Bag39.dishStats(rid), big, true);
      txt = `回復生命・${Dish39.fxText(rid)}`;
      const notes = [], fav = Object.keys(BOSS_DISH39).filter((b) => BOSS_DISH39[b][0] === rid && Dish39.known(b));
      if (fav.length) notes.push(`${fav.map((b) => ENEMIES[b].name).join('、')}愛吃`);
      if (e && !why) notes.push(Mix211.hint(rid, r));
      const cw = why || Camp206.why(r);
      if (!cw) notes.push('坐下來慢慢吃可以歇歇腳，說不定會有誰聞到香味過來');
      note = notes.join('<br>');
      if ((Dish39.lairBoss() || Final.hiding()) && !r.battle && !r.encounter) btn.push({ text: '獻上', fn: () => setTimeout(() => Bag39.offer(rid), 0) });
      btn.push({ text: why ? `邊走邊吃<small>（${why}）</small>` : '邊走邊吃', disabled: !!why, fn: () => setTimeout(() => Dish39.eat(rid), 0) });
      btn.push({ text: `坐下來吃<small>（${cw || '30 分鐘'}）</small>`, cls: 'primary', disabled: !!cw, fn: () => setTimeout(() => Camp206.open(rid), 0) });
    } else {
      const k = it.pk, p = POTIONS[k];
      head = Bag39.potImg(k, 48); sub = `${p.qd170 || p.doll189 ? '奇物' : p.brew ? '配的藥' : p.qi ? '回氣藥' : p.sta ? '體力藥' : '傷藥'}・持有 ${G.potions[k]}`;
      st = Bag39.stats(Bag39.potStats(k), 0, true);
      txt = p.desc || '';
      const verb = p.qd170 ? '搖鈴' : '使用';   // v170：奇袋鈴
      btn.push({ text: why ? `${verb}<small>（${why}）</small>` : verb, cls: 'primary', disabled: !!why, fn: () => setTimeout(() => Bag39.use(k), 0) });
    }
    btn.unshift({ text: '返回' });   // 不做的在左、要做的在右，跟別的視窗一樣
    const name = it.rid ? Dish39.name(it.rid) : POTIONS[it.pk].name;
    UI.modal(`<div class="b39-pop"><div class="b39-ph">${head}<div><h2>${name}</h2><small>${sub}</small></div></div>
      <div class="b39-ps">${st}</div><p>${txt}</p>${note ? `<p class="b39-fav">${note}</p>` : ''}</div>`, btn, { cls: 'b39-modal' });
  },
  openOn() {
    const r = Explore.run; if (!r) return;
    const rows = [];
    const e = r.dishEaten39; if (e) rows.push(e.mix ? `<li>${Mix211.tag(e.mix)}<span>${Mix211.text(e.mix)}</span></li>` : `<li>${Bag39.stats(DISH_STAT39[e.k] || [], e.big)}<span>『${Dish39.name(e.rid)}』：${DISH_FX39[e.k][e.big]}</span></li>`);
    const bt = typeof Brew !== 'undefined' && Brew.buffText ? Brew.buffText(r) : '';
    if (bt) rows.push(`<li>${Bag39.stats(Bag39.onStats({ brew: r.brew }).map((x) => x[0]), 0)}<span>藥效：${bt}</span></li>`);
    UI.modal(`<h2>目前的效果</h2><ul class="b39-onl">${rows.join('')}</ul>`, [{ text: '關閉' }], { cls: 'b39-modal' });
  },

  // ---------- 帶菜出門：圖示格子 ----------
  filt: '',
  pickHTML() {
    const sel = Dish39.sel(), max = Dish39.slots(), fav = Dish39.favMap(), F = Bag39.filt;
    const ok = Object.keys(G.recipes).filter((k) => RECIPE[k] && Dish39.canCook(k));
    const more = (rid) => sel.includes(rid) || Dish39.canCookAll((max > 1 ? sel : []).concat(rid));   // 庫存夠再多做這一道
    const miss = Object.keys(fav).filter((rid) => !ok.includes(rid) && RECIPE[rid]);
    const sortK = (a, b) => (fav[b] ? 1 : 0) - (fav[a] ? 1 : 0) || RECIPE[b].tier - RECIPE[a].tier || RECIPE[b].price - RECIPE[a].price;
    const keyOf = (rid) => Dish39.fxKey(rid);
    const all = miss.concat(ok.sort(sortK));
    const shown = all.filter((rid) => !F || (F === 'fav' ? !!fav[rid] : keyOf(rid) === F));
    const tile = (rid) => `<button class="b39-tile ${sel.includes(rid) ? 'on' : ''} ${ok.includes(rid) && more(rid) ? '' : 'off'} ${fav[rid] ? 'fav' : ''}" data-act="dish39set" data-id="${rid}">${Bag39.dishImg(rid, 32)}<span class="b39-tst">${Bag39.stat((DISH_STAT39[keyOf(rid)] || ['heal'])[0], Dish39.big(rid))}</span><i>${RECIPE[rid].name}</i></button>`;
    // 食盒：挑好的菜，點一下拿出來；還沒開的格子寫幾級才有
    const cells = Array.from({ length: 1 + DISH_SLOTS206.length }, (_, i) => {
      const rid = sel[i];
      if (rid) return `<button class="b39-slot on" data-act="dish39set" data-id="${rid}" title="拿出來">${Bag39.dishImg(rid, 32)}<i>${RECIPE[rid].name}</i></button>`;
      return i < max ? '<span class="b39-slot"><i>空格</i></span>' : `<span class="b39-slot lock"><i>客棧 ${DISH_SLOTS206[i - 1]} 級</i></span>`;
    }).join('');
    const last = Bag39.last();
    const box = `<div class="b39-box"><b>食盒</b>${cells}${last ? '<button class="btn sm" data-act="dish206last">跟上次一樣</button>' : ''}<button class="btn sm" data-act="mix211book">吃過的搭配</button>${Mix211.boxHTML(sel)}</div>`;
    // 篩選：愛吃、各種效果
    const keys = [...new Set(all.map(keyOf))];
    const fchip = (v, inner, t) => `<button class="fchip b39-f ${F === v ? 'on' : ''}" data-act="dish39filt" data-v="${v}" title="${t}">${inner}</button>`;
    const filters = fchip('', '全部', '全部') + (Object.keys(fav).length ? fchip('fav', '愛吃', '頭目愛吃') : '')
      + Object.keys(DISH_STAT39).filter((k) => keys.includes(k)).map((k) => fchip(k, DISH_STAT39[k].map((s) => `<img src="${Bag39.statURL(s)}" width="14" height="14" alt="">`).join(''), DISH_FX39[k][0])).join('');
    // 剛剛點的那一道
    const rid = Bag39.peek || sel[sel.length - 1];
    let det = '<div class="b39-det"><small>點一道菜放進食盒，再點一次拿出來。出發時會用掉庫存的食材。</small></div>';
    if (rid && RECIPE[rid]) {
      const can = ok.includes(rid), fb = fav[rid] || [];
      const note = !can ? (G.recipes[rid] ? `缺：${Dish39.missing(rid).join('、')}` : '還不會做') : sel.includes(rid) ? '' : !more(rid) ? '食材不夠再多做這一道' : sel.length >= max && max > 1 ? '食盒滿了，先拿出一道' : '';
      det = `<div class="b39-det">${Bag39.dishImg(rid, 40)}<div><b>${RECIPE[rid].name}</b><small>${DISH_CLS39[Dish39.cls(rid)].name}</small>
        <div class="b39-ps">${Bag39.stats(Bag39.dishStats(rid), Dish39.big(rid))}</div>
        <small>回復生命・${Dish39.fxText(rid)}</small>${fb.length ? `<small class="b39-fav">${fb.map((b) => ENEMIES[b].name).join('、')}愛吃</small>` : ''}${note ? `<small class="red">${note}</small>` : ''}</div></div>`;
    }
    return `<h2>帶哪些菜？</h2><div class="b39-side">${box}${det}</div><div class="b39-filt">${filters}</div>
      <div class="b39-grid"><button class="b39-tile none ${sel.length ? '' : 'on'}" data-act="dish39set" data-id=""><span class="b39-no">✕</span><i>都不帶</i></button>${shown.map(tile).join('')}</div>`;
  },
  // 上一次帶的那幾道，現在還做得出來的（跟目前挑的一樣就不用列）
  last() {
    const L = []; for (const rid of (G.box206 || []).slice(0, Dish39.slots())) if (RECIPE[rid] && !L.includes(rid) && Dish39.canCookAll(L.concat(rid))) L.push(rid);
    return L.length && L.join() !== Dish39.sel().join() ? L : null;
  },
  // 點一道菜：放進食盒／拿出來。只有一格的時候直接換掉
  set(rid) {
    const L = Dish39.sel();
    if (!rid) { L.length = 0; Bag39.peek = null; return; }
    Bag39.peek = rid;
    const i = L.indexOf(rid); if (i >= 0) { L.splice(i, 1); return; }
    if (Dish39.slots() === 1) { L.length = 0; if (Dish39.canCook(rid)) L.push(rid); return; }
    if (L.length < Dish39.slots() && Dish39.canCookAll(L.concat(rid))) L.push(rid);
  },
  rowHTML() {
    const L = Dish39.sel(); while (L.length && (L.length > Dish39.slots() || !Dish39.canCookAll(L))) L.pop();
    // v42：從「出發設定」裡拿出來，放在隊伍下面，單獨一條
    const one = (rid) => `<span class="b42d-one">${Bag39.dishImg(rid, 28)}<span class="b42d-n"><b>${Dish39.name(rid)}</b><span class="b42d-st">${Bag39.stats(L.length > 1 ? Bag39.dishStats(rid).slice(1) : Bag39.dishStats(rid), Dish39.big(rid))}</span></span></span>`;
    const v = L.length ? `<span class="b42d-l">${L.map(one).join('')}</span>` : `<span class="b42d-n"><b>還沒帶菜</b><small>最多 ${Dish39.slots()} 道</small></span>`;
    return `<button class="b42d ${L.length ? 'on' : ''}" data-act="dish39pick"><span class="b42d-k">🍲<i>隨身菜</i></span>${v}<span class="b42d-go">${L.length ? '換菜' : '挑選'} ▸</span></button>`;
  },
  // ---------- 頭目出現：說明縮短 ----------
  bossTip(id) {
    const d = ENEMIES[id], m = d && (d.mechInfo || BOSS_MECH[d.mech]);   // v246：隱藏祕境的首領有自己的特性名字，不借別隻的
    const tac = Explore.tacticHTML();
    if (!m) return tac;
    return `<details class="b39-mech"><summary>⚠ ${m.name}<small>（點開看）</small></summary><p>${m.tip}</p></details>${tac}`;
  },
};

// ---------- 主線要打頭目：有人提醒該帶什麼菜 ----------
const DISH_TALK39 = {
  GENERIC: '聽說越是高貴的精怪，架子越大。想見牠們，就要獻上特別的菜。',
  // v136：仙脈暴走原本由青苗突然講起獵戶、礦工的傳聞，很突兀。改成阿蓮端菜時聽到那一行的客人在聊（主線的提示只用少掌櫃和阿蓮）
  quests: { x2: 'lian', m2: 'shenyan', m3: 'jiu' },
  FIRST: '聽說越厲害的妖物越不肯露面，要先擺出牠愛吃的菜，才引得出來。',   // 第一次聽到這種傳聞時多說一句
  LINES: {
    lavagolem: [
      ['lian', '{C}，今天店裡來了幾位礦工。阿蓮端菜的時候，聽見他們在聊熔岩深淵。'],
      ['lian', '他們說深淵裡那個石頭巨人不怕燙，就愛辣。以前工寮一煮麻辣豆腐，牠就從岩漿裡探出頭來。好嚇人喔。'],
      ['player', '麻辣豆腐？豆腐配辣椒，不難做。下回去礦坑底下帶一份試試。'],
    ],
    blackfox: [
      ['lian', '{C}，今天有位獵戶來吃飯，說他常在狐仙古林的林邊打獵。'],
      ['lian', '他說林子裡那隻黑狐狸鼻子很靈。只要有人家燉了香菇雞湯，牠半夜就會跑到祭壇邊轉來轉去。'],
      ['player', '有祭壇的地方，那就是青丘了。去的時候帶一鍋香菇雞湯吧。'],
    ],
    swordsoul: [
      ['lian', '{C}，今天來吃飯的那位樵夫，常在劍心崖底下砍柴。'],
      ['lian', '他說崖上那位劍客，生前每天晚上都溫一壺黃酒，對著雲海一個人喝。現在酒香一飄上去，崖頂的劍光還會亮呢。'],
      ['player', '一個人喝，多沒意思。上崖的時候帶一壺黃酒去。'],
    ],
    skywolf: [
      ['lian', '{C}，今天有位牧羊人來吃飯，聊到了摘星台。'],
      ['lian', '他說台上那頭星光巨狼，當年是聞著烤羊肉的味道下來的。孜然一撒，牠就從天上望過來了。'],
      ['player', '那就做孜然羊肉串，到時候帶一把去。'],
    ],
    // 逃出去的砂衛（最終主線）：躲在哪裡已經聽過了，過了 SAND.dish 天還沒聽到它愛吃什麼
    shazuo: [
      ['lian', '{C}，後山賣茶的大嬸來借醬油，說她放在窗台上的蛋炒飯讓人吃光了。'],
      ['lian', '她去拿抹布回來，盤子又是滿的，邊上多了一圈砂。後來換成炒麵，放到隔天都沒有人碰。'],
      ['player', '只吃蛋炒飯啊。那就炒一盤帶去。'],
    ],
    shaci: [
      ['lian', '{C}，剃頭鋪門口有個孩子在哭，說鏡子搶他的炸蝦。'],
      ['lian', '阿蓮去看了。鏡子裡伸出一隻灰藍色的手，把他剛買的酥炸河蝦拿走了。後來他拿一隻放涼的去試，那隻手就沒有出來。'],
      ['player', '要剛起鍋的才行。那就炸一盤，趁熱帶去。'],
    ],
    shalai: [
      ['lian', '{C}，鎮北有戶人家來問，能不能跟我們勻兩罈酒辦喜事。'],
      ['lian', '他們家埋了十八年的女兒紅，挖出來泥封還好好的，裡面裝的全是砂。旁邊兩罈米酒，一滴都沒有少。'],
      ['player', '專挑女兒紅。我們也備一壺，帶去給它。'],
    ],
  },
  // 砂衛逃出去以後，幾天沒聽到就由在場的人早上說：loc 躲的地方、dish 愛吃的菜（主線不會卡在聽不到消息）
  SAND: { loc: 3, dish: 2, LINES: {
    shazuo: [
      ['lian', '{C}，昨天有位老礦工來吃麵，麵都坨了，他還在看他那把鎬子。'],
      ['lian', '他說後山最底下那條岩漿河旁邊，木柄掉進去燒沒了，走幾步又長了回來，連他自己刻的記號都在。'],
      ['player', '（燒掉的東西又回來了……這是「昨日」。）'],
    ],
    shaci: [
      ['lian', '{C}，剃頭鋪今天沒開門，師傅說他的鏡子怪怪的。'],
      ['lian', '阿蓮湊過去看，鏡子裡有一條街，屋頂朝下，在下雨，可是雨都停在半空中。屋簷邊有隻麻雀，張著翅膀，也不動。'],
      ['player', '（雨停在半空中，這是「此刻」。）'],
    ],
    shalai: [
      ['lian', '{C}，採藥的大叔來還籃子，鞋子裡倒出好多砂，阿蓮掃了兩次。'],
      ['lian', '他說鎮北林子最裡面那座老祭壇，快被砂埋掉了。他本來要回來叫人去挖，想說明天再叫，已經說了三天。'],
      ['player', '（什麼事都推到明天，這是「來日」。）'],
    ],
  } },
};
(function () {
  if (typeof QUESTS === 'undefined' || typeof Story === 'undefined') return;
  const bossOf = (s) => { const m = s && typeof s.done === 'function' && String(s.done).match(/Story\.boss\('(\w+)'\)/); return m && BOSS_DISH39[m[1]] ? m[1] : null; };
  // 任務提示：要打頭目的那一步，多寫一句帶什麼菜
  for (const q of QUESTS) for (const s of q.steps || []) {
    const id = bossOf(s); if (!id) continue;
    const d = Object.getOwnPropertyDescriptor(s, 'hint');
    const base = d && d.get ? d.get : (() => (d ? d.value : ''));
    Object.defineProperty(s, 'hint', { configurable: true, enumerable: true, get() {
      const h = base.call(this) || '';
      let add = '';
      try { add = Dish39.known(id) ? `帶『${Dish39.name(Dish39.favOf(id))}』去召喚` : '要帶牠愛吃的菜才見得到，先打聽看看'; } catch (e) { Dbg.err(e); }
      return add ? (h ? `${h}；${add}` : add) : h;
    } });
  }
  // 主線走到要打頭目的那一步：隔天早上有人提起
  const due = () => {
    if (typeof G === 'undefined' || !G || !G.dungeon) return null;
    G.dishTold39 = G.dishTold39 || {};
    const h = Final.hiding();
    if (h && Story.unlocked('explore')) {   // 找到一半換了一輪，會從年初就開始找；外出頁還沒開就先不說
      const from = Omen240.s().from[h.id], at = G.mapRumors[`r240_${h.id}1`];   // 這一位逃出去的事是哪一天聽說的；mapRumors 記的是那一天加 1
      if (!at) { if (G.day - from >= DISH_TALK39.SAND.loc) return { id: h.id, who: 'lian', loc: true }; }
      else if (Dish39.sandDish() && G.day - (at - 1) >= DISH_TALK39.SAND.dish) return { id: h.id, who: 'lian' };
    }
    for (const qid in DISH_TALK39.quests) {
      const q = QUESTS.find((x) => x.id === qid); if (!q) continue;
      try { if (q.started && !q.started()) continue; } catch (e) { continue; }
      for (const s of q.steps) {
        const id = bossOf(s);
        let done = false; try { done = !!s.done(); } catch (e) { Dbg.err(e); }
        if (!done && Story.missed(q, s)) continue;   // v139：錯過的步驟跳過
        if (!id) { if (!done && !s.free) break; continue; }
        if (done) continue;
        if (Dish39.heard(id) || G.dungeon.bosses[id] || G.dishTold39[id] || !Dish39.where(id)) break;
        return { id, who: DISH_TALK39.quests[qid] };
      }
    }
    return null;
  };
  const scene = (t) => {
    if (t.loc) {
      const k = `r240_${t.id}1`, L = Here202.in('lian') ? DISH_TALK39.SAND.LINES[t.id].map((l) => [l[0], l[1].split('{C}').join(Path109.call('lian'))])
        : [['narr', '開門之前，巷口賣豆漿的大叔來借一把鹽，站在門口說了一件事。'], ...MAP_RUMORS[k].full.split('｜').map((x) => ['narr', `「${x}」`]), ['player', OMEN240.find((o) => o.id === t.id).th()]];
      return { lines: [...L, ['narr', '（傳聞已記在「外出」頁）']], after: () => { Secrets.hear(k); } };
    }
    const { id } = t, who = G.companions[t.who] ? t.who : 'narr', rid = Dish39.favOf(id), r = RECIPE[rid];
    const q = (s) => (who === 'narr' ? s : `「${s}」`);
    let lines = [[who, q(DISH_TALK39.GENERIC)], [who, q(BOSS_DISH39[id][1])]];
    if (SAND39[id] && !Here202.in('lian')) lines = [['narr', '開門之前，巷口賣豆漿的大叔來還昨天借的碗，站在門口說了一件事。'], ['narr', `「${BOSS_DISH39[id][1]}」`]];
    // v136：有寫好的小段（DISH_TALK39.LINES）就演那一段；第一次聽到這種傳聞，多說一句為什麼要帶菜
    const L = DISH_TALK39.LINES[id];
    if (L && L.every((l) => l[0] === 'player' || l[0] === 'narr' || (SAND39[id] ? Here202.in(l[0]) : G.companions[l[0]]))) {
      const C = typeof Path109 !== 'undefined' && Path109.call ? Path109.call(L[0][0]) : '少掌櫃';   // 知己、戀人改叫名字
      lines = L.map((l) => [l[0], l[1].split('{C}').join(C)]);
      const heardAny = Object.keys(BOSS_DISH39).some((b) => (G.dishTold39 || {})[b] || Dish39.heard(b));
      if (!heardAny && !SAND39[id]) lines.splice(2, 0, [L[0][0], DISH_TALK39.FIRST]);
    }
    const learn = r && !G.recipes[rid];
    lines.push(['narr', `（${ENEMIES[id].name}愛吃『${r ? r.name : ''}』，已記在${SAND39[id] ? '「劇情」頁' : '怪物圖鑑'}${learn ? '；做法記在「製作」頁' : ''}。）`]);
    return { lines, after: () => { G.dishTold39[id] = G.day || 1; Dish39.hear(id); } };
  };
  const td0 = Layers.below('Story.today', 'v39bag', Story);
  Layers.add('Story.today', 'v39bag', function () {
    const out = td0.apply(this, arguments);
    try { const t = !Story.eve && due(); if (t && Array.isArray(out)) out.push(scene(t)); } catch (e) { Dbg.err(e); }   // v155：打烊後的劇情（Story.tonight）不演
    return out;
  }, Story);
  DISH_TALK39.due = due;
})();

// ---------- 接到遊戲裡 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  Dish39.rowHTML = Bag39.rowHTML;
  Dish39.pickHTML = Bag39.pickHTML;
  E.bossTipHTML = Bag39.bossTip;
  // 回氣、藥囊、隨身菜 → 一排道具欄
  E.qiPotHTML = (r) => Bag39.html(r || E.run);
  const t0 = Layers.below('Explore.tacticHTML', 'v39bag', E);
  Layers.add('Explore.tacticHTML', 'v39bag', function () { const out = t0.apply(this, arguments), r = E.run; return r && !r.over && (r.battle || r.encounter) ? out + Bag39.html(r) : out; }, E);
  // 召喚的詢問：短一點
  Dish39.ask = function () {
    const r = E.run; if (!r || r.over || r.battle || r.encounter) return;
    const id = Dish39.callable(), rid = id && Dish39.favOf(id); if (!id) return;
    UI.modal(`<div class="b39-pop"><div class="b39-ph">${Bag39.dishImg(rid, 40)}<div><h2>${SAND39[id] ? '有東西躲在附近' : '大妖的氣息'}</h2><small>用『${Dish39.name(rid)}』把${SAND39[id] ? '它' : '牠'}引出來？</small></div></div></div>`,
      [{ text: '先不要' }, { text: '召喚', cls: 'primary', fn: () => setTimeout(() => Dish39.summon(), 0) }], { cls: 'b39-modal' });
  };
})();

if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined' || typeof Explore === 'undefined') return;
  const E = Explore;
  const back = () => E.openMates(E.sel.area);
  // 點一道就重畫一次視窗：捲到哪裡要留著
  const pick = (keep) => {
    const q = () => document.querySelector('.b39-pick .b39-grid'), top = keep && q() ? q().scrollTop : 0;
    UI.modal(Bag39.pickHTML(), [{ text: '確定', cls: 'primary', fn: back }], { wide: true, cls: 'd39-modal b39-pick', noClose: true });
    if (top && q()) q().scrollTop = top;
  };
  UI.onAct(['bag39', 'bag39on', 'dish39pick', 'dish39filt', 'dish39set', 'dish206last', 'mix211book'], function (a, ds, _el, next) {
    ds = ds || {};
    if (a === 'bag39') { Bag39.open(ds.k); return; }
    if (a === 'bag39on') { Bag39.openOn(); return; }
    if (a === 'dish39pick') { Bag39.peek = null; pick(); return; }
    if (a === 'mix211book') { UI.modal(Mix211.bookHTML(), [{ text: '返回', fn: () => setTimeout(() => pick(true), 0) }], { cls: 'b39-modal' }); return; }
    if (a === 'dish39filt') { Bag39.filt = ds.v || ''; pick(); return; }
    if (a === 'dish39set') { Bag39.set(ds.id || null); pick(true); return; }
    if (a === 'dish206last') { const L = Bag39.last(); if (L) { E.sel.box39 = L; Bag39.peek = null; } pick(true); return; }
    return next();
  }, 'v39bag.js');
});

;
// ===== [v42note.js] 支線進度提示卡 =====
// ============================================================
//  v42：支線進度的提示
//   原本用畫面最上方的小提示，一下就消失，常常沒看到。
//   改成畫面下方的一張卷軸卡：寫著哪一條支線、走到第幾步，停留久一點，點一下就收起。
//   有對話框的時候貼在對話框上面；好幾張一起來就一張接一張。
//   v241（作者 2026-12-31「不要擋住文字，往上移動一點」）：平常貼在店面畫面的下緣，不壓在下面的字和右邊的面板上；
//   對話框打開、換到比較長的一句或跳出選項時跟著往上讓（以前只在出現的那一刻量一次，後來才打開的對話框會被它蓋住）
// ============================================================
const Note42 = {
  q: [], cur: null, timer: 0,
  STAY: 5200,
  // o：{ head, title, n, total, sub, done }
  show(o) {
    if (typeof document === 'undefined' || !document.body) return;
    Note42.q.push(o);
    if (!Note42.cur) Note42.next();
  },
  html(o) {
    const pips = o.total ? `<span class="qn42-pips">${Array.from({ length: o.total }, (_, i) => `<i class="${i < o.n ? 'on' : ''}"></i>`).join('')}<em>${o.n}/${o.total}</em></span>` : '';
    return `<div class="qn42-ic">📜</div><div class="qn42-b"><small>${o.head}</small><b>${o.title}</b>${pips}${o.sub ? `<span class="qn42-sub">${o.sub}</span>` : ''}</div>`;
  },
  place(d) {
    const st = document.getElementById('scene'), s = st && st.getBoundingClientRect(), H = window.innerHeight;
    let y = s && s.width > 200 && s.bottom > 160 ? Math.min(s.bottom - 10, H - 12) : 0;   // 畫面捲上去看不到時照樣式表的位置
    for (const e of document.querySelectorAll('#dialog.show .dlg-box, #dialog.show .dlg-pt, #dialog.show .dlg-skip')) {
      const r = e.getBoundingClientRect(); if (r.height) y = Math.min(y || H, r.top - 10);
    }
    d.style.bottom = y ? Math.round(Math.max(12, Math.min(H - y, H - d.offsetHeight - 60))) + 'px' : '';
    d.style.left = s && s.width > 200 && d.offsetWidth <= s.width ? Math.round(s.left + s.width / 2) + 'px' : '';
  },
  next() {
    const o = Note42.q.shift();
    if (!o) { Note42.cur = null; return; }
    const d = document.createElement('div');
    d.className = 'qn42' + (o.done ? ' done' : '');
    d.innerHTML = Note42.html(o);
    d.title = '點一下收起';
    document.body.appendChild(d);
    Note42.place(d);
    const at = setInterval(() => { if (!d.isConnected) return clearInterval(at); try { Note42.place(d); } catch (e) { clearInterval(at); Dbg.err(e, 'v42note'); } }, 80);
    Note42.cur = d;
    if (typeof Sfx !== 'undefined' && Sfx.play) { try { Sfx.play(o.done ? 'levelup' : 'reveal'); } catch (e) { Dbg.err(e, 'v42note 音效'); } }
    let gone = false;
    const close = () => {
      if (gone || Note42.cur !== d) return;
      gone = true;   // 收起的動畫還在跑時又點一下，不要再排一次（下一張卡會留在畫面上收不掉）
      clearTimeout(Note42.timer);
      d.classList.add('out');
      setTimeout(() => { d.remove(); Note42.cur = null; Note42.next(); }, 320);
    };
    d.addEventListener('click', close);
    Note42.timer = setTimeout(close, Note42.STAY);
  },
  // 各支線用的寫法
  mate(id, title, n, total) { Note42.show({ head: '專屬支線', title: `${State.name(id)}・${title}`, n, total }); },
  mateDone(id, title) { Note42.show({ head: '專屬支線完成', title: `${State.name(id)}・${title}`, sub: '夥伴卡上多了「身世」', done: true }); },
  // v160：辦妥以後還要等天數的，寫幾天後再聊（story-09 的 Seg108.goText）
  mateTask(id, title) { Note42.show({ head: '專屬支線', title: `${State.name(id)}・${title}`, sub: `事情辦妥了，${Seg108.goText(id)}` }); },
  ens(name, n, total) { Note42.show({ head: '共同支線', title: name, n, total }); },
  ensDone(name) { Note42.show({ head: '共同支線完成', title: name, done: true }); },
  ensTalk(name) { Note42.show({ head: '共同支線', title: name, sub: '今晚的事，回去之後找他們聊聊' }); },
};

;
// ===== [v42m.js] 手機捲動與安全區 =====
// ============================================================
//  v42：手機的捲動
//   ・彈出視窗、對話、標題／結局畫面、大圖提示開著時，後面的頁面不跟著捲：手指拖動時，
//     如果底下沒有能捲的東西（視窗內文、清單），就不讓整頁捲。不用 overflow:hidden，
//     那樣關掉視窗後頁面會跳回最上面。兩指縮放、拉桿照常。
//   ・直向單欄版面：已經往下捲、分頁列貼在上面時換分頁，新分頁從頭開始看，不會停在中間。
//  （CSS 在 css/v42m.css）
// ============================================================
const Mob42 = {
  portrait() { return typeof matchMedia === 'function' && matchMedia('(max-width: 960px) and (min-height: 541px), (max-width: 960px) and (orientation: portrait)').matches; },
  // 狀態列（瀏海、動態島）的高度
  top() { try { return parseFloat(getComputedStyle(document.body, '::before').height) || 0; } catch (e) { return 0; } },
  covered() {
    const on = (id, cls) => { const el = document.getElementById(id); return !!(el && el.classList.contains(cls || 'show')); };
    const ov = document.getElementById('overlay');
    return on('modal') || on('dialog') || on('fanfare') || !!(ov && ov.classList.contains('show') && ov.querySelector('.title-screen'));
  },
  lock() {
    const want = Mob42.covered(), h = document.documentElement;
    if (want !== h.classList.contains('lock42')) h.classList.toggle('lock42', want);
  },
  // 換分頁之後：分頁列以上捲過頭了，就把面板的開頭帶回畫面最上面
  // v203：狀態列、遊戲畫面、分頁固定在上面以後（v144、v145），只看面板的頂端不夠，新分頁最上面那幾列會被蓋住。
  //   改成看內容的開頭：內容要在分頁列的下面，分頁列（不固定的矮手機）要在遊戲畫面的下面
  tabTop() {
    if (!Mob42.portrait()) return;
    const p = document.getElementById('panel'); if (!p) return;
    const np = p.querySelector(':scope > .night-panel'), bar = np ? np.querySelector(':scope > .nt42') : p.querySelector(':scope > .tabs');
    if (!bar) return Mob42.panelTop();
    const L = np ? [...np.children].filter((x) => x !== bar && !x.matches('.actions, .outing-bar') && x.getClientRects().length) : [p.querySelector('#tab-body')].filter(Boolean);   // 「就寢」那一列在分頁的上面，不用算
    const b = bar.getBoundingClientRect();
    document.body.style.setProperty('--tabs203', Math.round(b.height) + 'px');   // 研發的鍋子要釘在分頁列下面（css 的 [v203ui]）
    const at = Math.min(...L.map((x) => x.getBoundingClientRect().top));
    const y = Math.min(at - b.bottom, b.top - Mob42.line());
    if (y < -1) window.scrollBy({ top: y, left: 0, behavior: 'instant' });
  },
  // 上面固定住的那一塊，下緣在哪裡（沒有固定的就是狀態列）
  line() {
    const sw = document.getElementById('stage-wrap');
    return sw && getComputedStyle(sw).position === 'sticky' ? sw.getBoundingClientRect().bottom : Mob42.top();
  },
  // v203：換到別的畫面（準備、營業、夜晚、探索、遇敵……），面板的開頭要看得到
  panelTop() {
    if (!Mob42.portrait()) return;
    const p = document.getElementById('panel'); if (!p || !p.firstChild) return;
    const y = p.getBoundingClientRect().top - Mob42.line();
    if (y < -1) window.scrollBy({ top: y, left: 0, behavior: 'instant' });
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  setInterval(Mob42.lock, 200);
  document.addEventListener('touchmove', (e) => {
    if (!document.documentElement.classList.contains('lock42')) return;
    if (e.touches && e.touches.length > 1) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select')) return;
    for (let el = t; el && el.nodeType === 1 && el !== document.body && el !== document.documentElement; el = el.parentNode) {
      const cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) return;
      if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) return;
    }
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest && e.target.closest('[data-act="tab"]');
    if (t) setTimeout(Mob42.tabTop, 0);
  });
})();

;
// ===== [v42night.js] 夜晚劇情分頁、結算音樂只留給結局 =====
// ============================================================
//  v42c：夜晚也能看劇情頁、結算音樂只留給結局
//  ・夜晚畫面最上面多一排「夜晚／劇情」分頁；劇情頁和早上的一樣，「就寢」按鈕一直留著
//    每天晚上一開始回到「夜晚」分頁
//  ・每天營業後的結算畫面照常放客棧的曲子；「結算音樂」改在年底結局與最終結局播放
//  （載入順序：… → main → v42time → v42m → v42night）
// ============================================================

const Night42 = {
  tab: 'night', day: null,
  ok() { return typeof Story !== 'undefined' && (!Story.unlocked || Story.unlocked('story')); },
  icon(k) { return typeof I38 !== 'undefined' && I38.has && I38.has(k) ? I38.img(k, 16, 'tab38') : ''; },
  // 夜晚畫面畫好之後：加上分頁列，選了「劇情」就把夜晚的內容收起來、換成劇情頁
  decorate() {
    const np = document.querySelector('#panel .night-panel');
    if (!np || np.querySelector(':scope > .nt42')) return;
    if (Night42.day !== G.day) { Night42.day = G.day; Night42.tab = 'night'; }
    if (!Night42.ok()) { Night42.tab = 'night'; return; }
    const story = Night42.tab === 'story', S = Story.st();
    if (story) S.news = 0;
    const bar = document.createElement('div');
    bar.className = 'tabs nt42';
    bar.innerHTML = `<button class="tab ${story ? '' : 'on'}" data-act="nt42" data-tab="night">${Night42.icon('dec:lantern')}夜晚</button>`
      + `<button class="tab ${story ? 'on' : ''}" data-act="nt42" data-tab="story">${Night42.icon('tab:story')}劇情${!story && S.news ? '<i class="badge">!</i>' : ''}</button>`;
    np.insertBefore(bar, np.firstChild);
    np.classList.toggle('story42', story);
    if (!story) return;
    const box = document.createElement('div');
    box.className = 'ns42';
    box.innerHTML = UI.tabStory();
    np.insertBefore(box, np.querySelector(':scope > .actions'));
  },
  // 劇情頁上的按鈕改了內容（例如領取收集獎勵），夜晚就只重畫劇情這一塊
  refresh() {
    const box = document.querySelector('#panel .night-panel > .ns42');
    if (box) box.innerHTML = UI.tabStory();
  },
  pick(tab) {
    if (tab === 'story' && !Night42.ok()) return;
    Night42.tab = tab === 'story' ? 'story' : 'night';
    Night42.day = G.day;
    UI.nightTop = true;   // v183：換分頁就從頭看（renderNight 平常會留在原本捲到的地方）
    UI.renderNight();
    const np = document.querySelector('#panel .night-panel'); if (np) np.scrollTop = 0;
    setTimeout(() => { UI.nightTop = false; }, 0);
    if (typeof Mob42 !== 'undefined' && Mob42.tabTop) setTimeout(Mob42.tabTop, 0);
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const install = () => {
    if (typeof UI === 'undefined' || !UI.renderNight || UI.renderNight._n42) return;
    const rn0 = Layers.below('UI.renderNight', 'v42night', UI);
    Layers.add('UI.renderNight', 'v42night', function () {
      const out = rn0.apply(this, arguments);
      try { Night42.decorate(); } catch (e) { Dbg.err(e); }
      return out;
    }, UI);
    UI.renderNight._n42 = true;
    const tb0 = Layers.below('UI.renderTabBody', 'v42night', UI);
    Layers.add('UI.renderTabBody', 'v42night', function () {
      if (typeof Game !== 'undefined' && Game.phase === 'night' && !document.getElementById('tab-body')) { try { Night42.refresh(); } catch (e) { Dbg.err(e); } return; }
      return tb0.apply(this, arguments);
    }, UI);
    UI.onAct('nt42', function (a, ds, _el, next) {
      if (a === 'nt42') { Night42.pick(ds.tab); return; }
      return next();
    }, 'v42night.js');
  };
  // 其他檔案有些等到 load 才包夜晚畫面，這裡排在它們之後
  Boot.onLoad(() => setTimeout(install, 0));
})();

// ---------------- 音樂：每天的結算照常放客棧曲，結局才放結算音樂 ----------------
(function () {
  if (typeof BGM === 'undefined' || !BGM.scene) return;
  const sc0 = Layers.below('BGM.scene', 'v42night', BGM);
  Layers.add('BGM.scene', 'v42night', function () {
    const s = sc0.apply(this, arguments);
    if (typeof Game === 'undefined' || typeof G === 'undefined' || !G || BGM.held) return s;
    if (Game.phase === 'ending') return 'settle';
    if (s === 'settle') return 'inn';
    return s;
  }, BGM);
})();

;
// ===== [v42inn.js] 夜晚畫面可點的人物與泡泡 =====
// ============================================================
//  v42c：夜晚的客棧畫面
//  ・今晚找他閒聊會有特別的事（夥伴卡「閒聊」鈕上有 ✦ 的人），頭上亮一個 ✦ 泡泡
//  ・有人來訪時，來訪的人站在門口，頭上有「來訪」泡泡
//  ・v147（2026-12-18 使用者要求「拜訪的人照劇情站在正確位置；在客棧外的，大堂裡有咚咚咚的敲門特效與音效」）：
//      照上門那段劇情的第一句（Inn42.where）：寫在門外、敲門的人不畫在大堂裡，門口冒「咚咚咚」、聽得到敲門聲；
//      寫在大堂中央、灶前的站在那裡；住進客房的傳說夥伴在樓上自己的房裡，不站門口；今晚談過話的就不在了
//  ・點畫面上的人（或泡泡），右邊／下面的夜晚頁會捲到他的卡片並閃一下；停在「劇情」分頁時先切回「夜晚」
//  （載入順序：… → v42aff → v42inn）
// ============================================================

// 作者 2026-12-27（「閒聊符號改成更像素的方式」）：✦ 和月亮改用點陣圖畫，不用字型裡的符號
//   gold 有話要說、ens 共同支線、moon 還在睡、lite 頭像列紅底上的；bubble 是頭上的泡泡，一點跟場景的一點一樣大
//   作者 2026-12-30（「閒聊觸發的是告白事件，提示改為愛心／家人、結拜等各自有各自的提示燈」）：今晚一聊就會定下關係的，不畫星，照那一種關係畫（REL），
//     跟夥伴圖鑑上的關係圖示同一套意思（DEX128.REL）：戀人愛心、知己茶杯、家人小屋、祖孫紅包、師徒書卷、義父義母盾牌、結義拜把酒罈、搭檔銅板、道友太極、方外之交念珠
const Mark42 = {
  STAR: ['...d...', '...m...', '..mhm..', 'dmhhhmd', '..mhm..', '...m...', '...d...'],
  MOON: ['..mmm..', '.mh....', 'mh.....', 'mh.....', 'mhh...m', '.mmhhm.', '..mmm..'],
  PAL: {
    gold: { d: '#8a3a08', m: '#d0700c', h: '#ffc83c' }, ens: { d: '#1c3f80', m: '#2f70c0', h: '#8accff' },
    moon: { m: '#4a5fa8', h: '#93a6ea' }, lite: { d: '#ffd060', m: '#ffeaa0', h: '#ffffff' },
  },
  REL: (() => {
    const wine = [['..rrr..', '.drrrd.', 'dmhmmmd', 'dmrrrmd', 'dmrhrmd', 'dmmmmmd', '.ddddd.'], { d: '#58301a', m: '#b87a40', h: '#ffe09a', r: '#cc3028' }];
    const shield = [['ddddddd', 'dmmhmmd', 'dmhhhmd', 'dmmhmmd', '.dmmmd.', '..dmd..', '...d...'], { d: '#24345e', m: '#6384c8', h: '#ffe08a' }];
    return {
      戀人: [['.dd.dd.', 'dhmdmmd', 'dhmmmmd', 'dmmmmmd', '.dmmmd.', '..dmd..', '...d...'], { d: '#8e1838', m: '#ec4870', h: '#ffc4d2' }],
      知己: [['.h..h..', '..h..h.', 'ddddd..', 'dmmmddd', 'dmmmd.d', 'dmmmddd', '.ddd...'], { d: '#17513f', m: '#52b492', h: '#8fb4ac' }],
      家人: [['...d...', '..dmd..', '.dmmmd.', 'ddddddd', '.hhhhh.', '.hhdhh.', '.hhdhh.'], { d: '#7c3216', m: '#e2743a', h: '#f2c468' }],
      祖孫: [['.ddddd.', '.dmmmd.', '.dmhmd.', '.dhhhd.', '.dmhmd.', '.dmmmd.', '.ddddd.'], { d: '#7e1616', m: '#d8362c', h: '#ffd25c' }],
      師徒: [['ddddddd', '.hhhhh.', '.hmmmh.', '.hhhhh.', '.hmmmh.', '.hhhhh.', 'ddddddd'], { d: '#7c4a20', m: '#5c4a3c', h: '#eacb84' }],
      義父: shield, 義母: shield, 結義: wine, 拜把: wine,
      搭檔: [['..ddd..', '.dmmmd.', 'dmdddmd', 'dmd.dmd', 'dmdddmd', '.dmmmd.', '..ddd..'], { d: '#80500c', m: '#f0b838' }],
      道友: [['..mmm..', '.mhhhd.', 'mhdhhdd', 'mhhhddd', 'mhhdhdd', '.mhddd.', '..ddd..'], { d: '#26263a', m: '#7c7c94', h: '#ffffff' }],
      方外之交: [['..mdm..', '.d...d.', 'm.....m', 'd.....d', '.m...m.', '..dmd..', '...h...'], { d: '#542a10', m: '#b26a32', h: '#d03838' }],
    };
  })(),
  _u: {},
  url(key, rows, pal) { return Mark42._u[key] || (Mark42._u[key] = PX.fromRows(rows, pal).toDataURL()); },
  // 夜卡按鈕、頭像列上的小圖
  star(kind) {
    const R = Mark42.REL[kind], src = R ? Mark42.url(kind, ...R) : Mark42.url(kind, kind === 'moon' ? Mark42.MOON : Mark42.STAR, Mark42.PAL[kind]);
    return `<img class="mq-star${R ? ' mq-rel' : kind === 'moon' ? ' mq-moon' : ''}" src="${src}" alt="">`;
  },
  // 頭上的泡泡：11×13 點，圓角、下面有小尖角，中間是同一個圖
  bubble(kind) {
    const R = Mark42.REL[kind], rows = ['.kkkkkkkkk.', 'kwwwwwwwwwk', ...(R ? R[0] : Mark42.STAR).map((r) => 'kw' + r.replace(/\./g, 'w') + 'wk'), 'ksssssssssk', '.kkkwwwkkk.', '....kwk....', '.....k.....'];
    return `<img src="${Mark42.url('b:' + kind, rows, { k: '#2a1a14', w: '#fff8e6', s: '#e8d0a0', ...(R ? R[1] : Mark42.PAL[kind]) })}" alt="">`;
  },
};

const Inn42 = {
  DOOR: { x: 34, y: 162, dx: 14 },
  sig: '',
  layer() {
    let l = document.getElementById('inn42');
    if (!l) {
      const wrap = document.getElementById('stage-wrap'); if (!wrap) return null;
      l = document.createElement('div'); l.id = 'inn42'; wrap.appendChild(l);
    }
    return l;
  },
  on() {
    if (typeof Game === 'undefined' || Game.phase !== 'night' || typeof G === 'undefined' || !G) return false;
    if (typeof Explore !== 'undefined' && Explore.run) return false;
    if (typeof UI !== 'undefined' && UI.floor2 && State.has2F && State.has2F()) return false;
    // v144：劇情演出切到大堂以外的地方（住客的客房、門前、後院、桃溪村內……）：泡泡是照大堂的位置放的，先收起來
    // v147（2026-12-18 使用者回報「閒聊的人走過去玩家身邊，閒聊標誌還留在原地」）：泡泡是照每個人平常的位置放的，
    //   劇情演出時（人會走動）一律先收起來，演完回到原位再出現
    // 作者 2026-12-21（「不用等要睡的夥伴離開畫面」）：演完、大家正在走回原位（或上樓去睡）的這一段照樣顯示，
    //   只是還沒走到定點的人先不掛泡泡（Inn42.settled）
    if (typeof Stage140 !== 'undefined' && Stage140.S && Stage140.S.on && !Inn42.settling()) return false;
    return true;
  },
  // 演出剛結束、畫面回到大堂、大家正在走回原位
  settling() {
    const S = Stage140.S;
    return !!(S.on && S.settle && S.scene === 'f1' && !S.batches.length && !S.fade);
  },
  // 這個待命的人已經站在自己的位置上（平常都是；演出剛結束時要看演出裡的那個人走到了沒）
  settled(e) {
    const S = Stage140.S;
    if (!S.on) return true;
    const rid = e.visitor ? e.id.slice(2) : e.id;
    const a = S.ents.find((x) => x && !x.gone && (x.id === e.id || x.id === rid));
    return !!a && !a.leaving && Math.hypot(a.x - e.x, a.y - e.y) <= 1.5;
  },
  mark(id) {
    if (!id || id === 'player' || typeof MateQuest === 'undefined' || !MateQuest.mark) return null;
    // v160（作者 2026-12-20）：今晚已經聊過、或行動點用完了，點了也不能聊，就不冒 ✦
    // v161（作者 2026-12-20：「明明有閒聊事件但頭上沒顯示出符號」）：原本用 State.apOK（跟住客交談的時限 23:00），
    //   夥伴其實聊到 01:00 都可以（State.mateOK，也看有沒有睡著），夜卡的 ✦ 照這個掛（MateQuest.decorate），頭上的跟著一樣
    if (!State.mateOK(id) || (G.chattedToday && G.chattedToday[id])) return null;
    // 作者 2026-12-27：共同支線（夜卡上是藍色的星）輪到這個人的時候，頭上也要有
    try { return MateQuest.mark(id) || (Ens.readyFor(id) ? 'ens' : null); } catch (e) { Dbg.err(e, 'v42inn'); return null; }
  },
  name(id) { try { return State.name(id); } catch (e) { return COMPANIONS[id] ? COMPANIONS[id].name : ''; } },
  // v147：來訪的人照劇情在哪裡：'room' 住在樓上的客房、'out' 客棧門外、{x, y} 大堂裡的某處、null 就站在門內
  where(id) {
    if (typeof G !== 'undefined' && G && (G.rooms || []).some(r => r && r.occ === 'L:' + id)) return 'room';
    let t = '';
    try { const y = typeof LEGENDS !== 'undefined' && LEGENDS[id] ? LEGENDS[id].yes : null; t = Array.isArray(y) && y[0] && y[0][0] === 'narr' ? String(y[0][1]) : ''; } catch (e) { Dbg.err(e, 'v42inn'); }
    if (/(大堂中央|大堂正中)/.test(t)) return { x: 140, y: 152 };
    if (/(灶前|灶房裡|灶台)/.test(t)) return { x: 262, y: 150 };
    if (/(門口|門外|門檻外|敲門|敲得|咚、咚|門板)/.test(t)) return 'out';
    return null;
  },
  // 今晚站在大堂裡等著說話的來訪的人（v216：從 refreshIdle 搬出來，排自己人的位置時也要避開他們）
  standing() {
    const out = [], D = Inn42.DOOR;
    let k = 0;
    try {
      for (const v of (G.visitors || []).filter(v => v && !G.companions[v.id] && LOOKS[v.id] && !Inn42.gone(v.id))) {
        const w = Inn42.where(v.id);   // v147：門外、樓上客房的人不站在大堂
        if (w === 'out' || w === 'room') continue;
        const p = w || { x: D.x + (k++) * D.dx, y: D.y };
        out.push({ id: 'v:' + v.id, look: LOOKS[v.id], x: p.x, y: p.y, moving: false, phase: Math.random() * 10, visitor: true });
      }
      // v155（2026-12-19 使用者要求「衛清商來訪應該是先站在門口，有來訪標誌；主角去找他談話才走進來坐下」）：
      //   主線夜裡上門的客人（Saga.guests）有寫 door 的，今晚還沒談過話就跟來訪的人一樣站在門口；door 是劇情裡說話的那個人
      for (const g of Saga.guests()) {
        if (!g.door || Visit107.talked('saga:' + g.id)) continue;
        const N = NPCS[g.npc] || NPCS[g.door];
        if (!N || !N.look) continue;
        out.push({ id: 'v:' + g.door, look: N.look, x: D.x + (k++) * D.dx, y: D.y, moving: false, phase: Math.random() * 10, visitor: true, saga: g.id, nm: N.name });
      }
    } catch (e) { Dbg.err(e, 'v42inn'); }
    return out;
  },
  // 今晚已經談過話（答應了就加入，沒答應就先走了）
  gone(id) { return typeof Visit107 !== 'undefined' && Visit107.talked('vis:' + id); },
  // 站在門外敲門的人
  knockers() {
    if (typeof G === 'undefined' || !G) return [];
    return (G.visitors || []).filter(v => v && !G.companions[v.id] && !Inn42.gone(v.id) && Inn42.where(v.id) === 'out');
  },
  // 畫面上每個人：一個點得到的框，必要時加一個泡泡（位置用百分比，畫面縮放時不用重算）
  rebuild() {
    const l = Inn42.layer(); if (!l || !Inn42.on()) return;
    const list = (Game.idleWorkers || []).filter(e => e && e.id && !e.moving && e.x < SCENE.F2 && Inn42.settled(e));
    const sig = list.map(e => [e.id, Math.round(e.x), Math.round(e.y), e.visitor ? 'v' : Inn42.mark(e.id) || '', e.visitor ? '' : MateQuest.relOf(e.id) || ''].join(':')).join('|') + '#' + Inn42.knockers().map(v => v.id).join(',');
    if (sig === Inn42.sig && l.childElementCount) return;
    Inn42.sig = sig;
    const pct = (v, n) => (v / n * 100).toFixed(2) + '%';
    const kn = Inn42.knockers();
    l.innerHTML = kn.map((v, i) => {   // v147：門外的人：門口冒「咚咚咚」
      const tip = `${U.esc(Inn42.name(v.id))}在門外敲門`;
      return `<button class="m42 knock47" data-act="inn42" data-id="v:${v.id}" title="${tip}" aria-label="${tip}" style="left:${pct(30 + i * 16, 320)};top:${pct(150, 180)}">咚咚咚</button>`;
    }).join('') + list.map(e => {
      const vis = !!e.visitor, rid = vis ? e.id.slice(2) : e.id, m = vis ? null : Inn42.mark(e.id), rel = m && MateQuest.relOf(rid, m);
      const nm = U.esc(e.nm || Inn42.name(rid));   // v155：主線客人的名字寫在 nm
      const tip = vis ? `${nm}來訪` : rel ? `${nm}（${MateQuest.tip(m, rel)}）` : m ? `${nm}（今晚找${typeof Sex33 !== 'undefined' && Sex33.of(rid) === 'f' ? '她' : '他'}閒聊會有特別的事）` : nm;   // v55：女性角色用「她」
      const box = `<button class="p42" data-act="inn42" data-id="${e.id}" title="${tip}" aria-label="${tip}" style="left:${pct(e.x, 320)};top:${pct(e.y + 1, 180)}"></button>`;
      const bub = vis ? `<button class="m42 vis" data-act="inn42" data-id="${e.id}" title="${tip}" style="left:${pct(e.x, 320)};top:${pct(e.y - 19, 180)}">來訪</button>`
        : m ? `<button class="m42 px42" data-act="inn42" data-id="${e.id}" title="${tip}" aria-label="${tip}" style="left:${pct(Math.round(e.x) + 0.5, 320)};top:${pct(Math.round(e.y) - 18, 180)}">${Mark42.bubble(rel || (m === 'ens' ? 'ens' : 'gold'))}</button>` : '';
      return box + bub;
    }).join('');
  },
  // 每一格畫面：圖層對齊畫布、該藏就藏
  sync() {
    const l = Inn42.layer(); if (!l) return;
    if (!Inn42.on()) { if (l.style.display !== 'none') l.style.display = 'none'; return; }
    const cv = document.getElementById('scene'); if (!cv) return;
    if (l.style.display === 'none') { l.style.display = ''; Inn42.sig = ''; Inn42.rebuild(); }
    // v161：誰頭上有 ✦ 每秒重新對一次（原本只在重排待命的人時才更新，夜卡上的 ✦ 變了，頭上的還是舊的）
    const tk = Date.now(); if (!(tk - (Inn42._t161 || 0) < 1000)) { Inn42._t161 = tk; Inn42.rebuild(); }
    const box = [cv.offsetLeft, cv.offsetTop, cv.offsetWidth, cv.offsetHeight];
    const k = box.join(',');
    if (l.dataset.box !== k) {
      l.dataset.box = k;
      l.style.left = box[0] + 'px'; l.style.top = box[1] + 'px'; l.style.width = box[2] + 'px'; l.style.height = box[3] + 'px';
      l.style.fontSize = Math.max(10, Math.min(15, box[2] / 34)) + 'px';
    }
    Inn42.knockSound();
  },
  // v147：有人在門外，敲門聲每 9 秒響一次，一晚最多三次（對話、彈窗開著時不響）
  knockSound() {
    const kn = Inn42.knockers(); if (!kn.length) return;
    const K = Inn42._k && Inn42._k.day === G.day ? Inn42._k : (Inn42._k = { day: G.day, n: 0, t: 0 });
    const now = Date.now();
    if (K.n >= 3 || now - K.t < 9000) return;
    if ((typeof UI !== 'undefined' && UI.dlg) || document.querySelector('#modal.show, .modal.show')) return;
    K.n++; K.t = now;
    try { if (typeof Synth !== 'undefined' && Synth.sfx) Synth.sfx('knock'); } catch (e) { Dbg.err(e, 'v42inn'); }
    const b = document.querySelector('#inn42 .knock47');
    if (b) { b.classList.remove('hit47'); void b.offsetWidth; b.classList.add('hit47'); }
  },
  // 捲到他的卡片
  jump(eid) {
    if (!eid || typeof Game === 'undefined' || Game.phase !== 'night') return;
    if (typeof Night42 !== 'undefined' && Night42.tab === 'story') Night42.pick('night');
    const vis = eid.indexOf('v:') === 0, id = vis ? eid.slice(2) : eid;
    const q = (a, x) => document.querySelector(`#panel .night-panel [data-act="${a}"][data-id="${x || id}"]`);
    const sg = vis && (Game.idleWorkers || []).find((e) => e && e.id === eid && e.saga);   // v155：站在門口的主線客人，捲到他的「交談」卡片
    const b = sg ? q('sagaTalk', sg.saga) : vis ? q('visitorTalk') : (q('chat') || q('train'));
    const card = b && b.closest('.ccard, .lcard');
    if (!card) { UI.toast(`${sg ? sg.nm : Inn42.name(id)}現在不方便`); return; }
    card.scrollIntoView({ block: 'center' });
    card.classList.remove('hl42'); void card.offsetWidth; card.classList.add('hl42');
    clearTimeout(Inn42._hl); Inn42._hl = setTimeout(() => card.classList.remove('hl42'), 1800);
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const install = () => {
    if (typeof Game === 'undefined' || !Game.refreshIdle || Game.refreshIdle._i42) return;
    // 來訪的人站在門口
    const ri0 = Layers.below('Game.refreshIdle', 'v42inn', Game);
    Layers.add('Game.refreshIdle', 'v42inn', function () {
      const out = ri0.apply(this, arguments);
      try {
        if (this.phase === 'night' && G && Array.isArray(this.idleWorkers)) {
          this.idleWorkers = this.idleWorkers.filter(e => !(e && e.visitor)).concat(Inn42.standing());
        }
        Inn42.rebuild();
      } catch (e) { Dbg.err(e); }
      return out;
    }, Game);
    Game.refreshIdle._i42 = true;
    if (typeof UI !== 'undefined') {
      const ss0 = Layers.below('UI.syncSpeech', 'v42inn', UI);
      Layers.add('UI.syncSpeech', 'v42inn', function () { const out = ss0.apply(this, arguments); try { Inn42.sync(); } catch (e) { Dbg.err(e); } return out; }, UI);
      UI.onAct('inn42', function (a, ds, _el, next) {
        if (a === 'inn42') { Inn42.jump(ds.id); return; }
        return next();
      }, 'v42inn.js');
    }
  };
  Boot.onLoad(() => setTimeout(install, 0));
})();

;
// ===== [v42top.js] 頂端列精簡 =====
// ============================================================
//  v42c：頂端列精簡
//  ・拿掉「雲來客棧」字樣、各格的說明小字（石材、魄、名聲、客棧、法寶）；季節、天氣是字加圖示
//  ・詳細數字（名聲進度、客棧名稱、季節天氣、距叔父歸來）移到滑鼠移上去／手機長按時的提示
//  ・電腦一行排完；手機兩行
//  （載入順序：… → v42inn → v42top）
// ============================================================

const Top42 = {
  FEST_SHORT: { '上巳踏青': '上巳節' },   // v114：上方列的節日最多三個字
  icon(k, s) { return typeof I38 !== 'undefined' && I38.has && I38.has(k) ? I38.img(k, s || 16, 't42i') : ''; },
  compact() {
    const tb = document.getElementById('topbar');
    if (!tb || !tb.children.length || typeof G === 'undefined' || !G) return;
    tb.classList.add('top42');
    const items = [...tb.querySelectorAll(':scope > .tb-item')];
    const drop = (el, sel) => el.querySelectorAll(sel).forEach(x => x.remove());
    for (const el of items) {
      if (el.classList.contains('tb-bgm') || el.dataset.t42) continue;
      el.dataset.t42 = '1';
      if (el.classList.contains('date')) {
        // 季節・天氣：只留圖示，文字放提示
        const sp = el.querySelector(':scope > span:not(.fest)'), day = el.querySelector('b');
        if (sp) {
          const t = sp.textContent.replace(/\s+/g, ''), m = t.match(/^([春夏秋冬])・(.+)$/);
          el.title = `${day ? day.textContent : ''}・${t}`;
          if (m) {
            let wk = null;
            if (typeof WEATHERS !== 'undefined') for (const k in WEATHERS) if (WEATHERS[k].name === m[2]) wk = k;
            // 季節、天氣都留字，字後面接圖示：「春🌸 晴☀」
            const si = Top42.icon('ss:' + '春夏秋冬'.indexOf(m[1]), 14), wi = wk ? Top42.icon('wx:' + wk, 14) : '';
            sp.innerHTML = `<span class="t42-s">${U.esc(m[1])}${si}</span><span class="t42-s">${U.esc(m[2])}${wi}</span>`;
            sp.className = 't42-wx';
          }
        }
        const f = el.querySelector('.fest');
        if (f) {
          const full = f.textContent.trim();
          el.title += `・${full}`;
          // v114：節日字最多三個（「上巳踏青」太長，手機會把魄擠到下一排）；完整名字留在提示裡。
          // 縮短的節日自己補圖示（v38icons 是照完整名字找圖示的）
          if (full.length > 3) {
            const short = Top42.FEST_SHORT[full] || full.slice(0, 2) + '節';
            let ic = '';
            if (typeof FESTIVALS !== 'undefined') for (const k in FESTIVALS) if (FESTIVALS[k].name === full) ic = Top42.icon('fest:' + k, 14);
            f.innerHTML = `${ic}${U.esc(short)}`;
            f.title = full;
          }
        }
      } else if (el.querySelector('.money')) {
        const m = el.querySelector('.money');
        el.title = `銀兩 ${m.textContent}`;
        m.textContent = m.textContent.replace(/\s*文\s*$/, '');
      } else if (el.classList.contains('rep')) {
        drop(el, ':scope > span:not(.repbar), :scope > small');
      } else if (el.classList.contains('days')) {
        const b = el.querySelector('b');
        el.title = `距叔父歸來還有 ${b ? b.textContent : ''}`;
        const s = el.querySelector('small'); if (s) s.textContent = '餘';
        if (b) b.textContent = b.textContent.replace(/\s+/g, '');
      } else if (el.classList.contains('tb-fabao')) {
        drop(el, ':scope > small');
      } else if (el.classList.contains('tb-po') || el.title.indexOf('石材') === 0) {
        drop(el, ':scope > small');
      } else if (/^客棧/.test(el.textContent.trim())) {
        const lv = el.querySelector('small'), nm = el.querySelector('b');
        el.title = `客棧：${nm ? nm.textContent : ''}${lv ? ' ' + lv.textContent : ''}`;
        el.classList.add('t42-inn');
        el.innerHTML = `${Top42.icon('tab:inn', 16)}<b>${lv ? lv.textContent : ''}</b>`;
      }
    }
    if (!Top42.fitQ) { Top42.fitQ = true; Promise.resolve().then(() => { Top42.fitQ = false; try { Top42.fit(tb); } catch (e) { Dbg.err(e, 'v42top fit'); } }); }   // 節日、天氣的圖示晚一步才放進來（MutationObserver），等放好了再量；還是在畫面重畫之前
  },
  // v217：第一排放不下的時候（節日多一塊牌子、銀兩上了萬），依序收掉季節、天氣的字、天氣、節日的字（樣式 .ft1～.ft4，完整的寫在提示裡）。
  //   原本手機上魄會自己掉到下一排，頂端列多出一整排；平板上是名聲的名字被切掉
  fitKey: '', fitN: 0, fitQ: false,
  fit(tb) {
    const date = tb.querySelector('.date'), po = tb.querySelector('.tb-po'), rep = tb.querySelector('.rep'); if (!date || !po || !tb.offsetWidth) return;
    const key = [window.innerWidth, document.fonts ? document.fonts.status : '', ...[...tb.querySelectorAll('.tb-item')].slice(0, 5).map((e) => e.textContent.trim().length)].join();
    const down = (e) => e.offsetTop > date.offsetTop + date.offsetHeight / 2, set = (n) => { Top42.fitN = n; for (let i = 1; i <= 4; i++) tb.classList.toggle('ft' + i, i <= n); };
    const over = () => down(po) || (!!rep && !down(rep) && (rep.scrollWidth > rep.clientWidth || tb.scrollWidth > tb.clientWidth));
    if (key !== Top42.fitKey) { Top42.fitKey = key; set(0); }   // 字數或寬度變了才從頭量；沒變就只看現在放不放得下（數字 1 比較窄，一樣長的錢寬度會差一點）
    while (Top42.fitN < 4 && over()) set(Top42.fitN + 1);
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  Boot.onLoad(() => setTimeout(() => {
    if (typeof UI === 'undefined' || !UI.renderTop || UI.renderTop._t42) return;
    const rt0 = Layers.below('UI.renderTop', 'v42top', UI);
    Layers.add('UI.renderTop', 'v42top', function () { const out = rt0.apply(this, arguments); try { Top42.compact(); } catch (e) { Dbg.err(e); } return out; }, UI);
    UI.renderTop._t42 = true;
    try { Top42.compact(); } catch (e) { Dbg.err(e); }
    window.addEventListener('resize', () => { const tb = document.getElementById('topbar'); if (tb && tb.classList.contains('top42')) Top42.fit(tb); });
  }, 0));
})();
