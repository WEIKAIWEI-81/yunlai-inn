// ============================================================
//  v39 道具欄（外出時）
//  ・隨身菜、傷藥、回氣藥、配的藥：全部收成一排小圖示（名字在下面一行小字），點了才看內容、才用
//  ・隨身菜點開：吃掉；在頭目的地盤還能「獻上」——是牠愛吃的就把牠引出來，不是的話什麼也不會發生
//  ・藥品隨時能用（戰鬥中也行；頭目戰照樣算在用藥次數裡）
//  ・效果一律用小圖示表示「什麼會上升」；文字縮短成「隊伍會心率上升」這樣
//  ・帶菜出門的選單改成圖示格子，點一下看內容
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
  if (S.shrine) S.shrine.fn = (x) => { x.buff('luck', 1.8); return '你把菜擺好，恭恭敬敬拜了三拜。走出廟門時，風好像都順了一些。（搜刮收穫上升）'; };
  if (S.s_ghostfest) S.s_ghostfest.fn = (x) => { x.rep(20); x.buff('ward', 0.75); return '遊魂們圍著那道菜轉了好幾圈，香氣散盡時，牠們也散了。有一個回頭說了一聲：「好久沒吃到熱的了。」（名聲 +20、隊伍受到的傷害下降）'; };
})();
// 配的藥：說明拿掉「今晚外出：」
(function () {
  if (typeof POTIONS === 'undefined') return;
  for (const k in POTIONS) {
    const p = POTIONS[k]; if (!p.brew || typeof p.desc !== 'string') continue;
    p.desc = p.desc.replace(/^今晚外出：/, '').replace(/^攻擊/, '隊伍攻擊').replace(/、攻擊/, '、隊伍攻擊').replace(/^受到的傷害/, '隊伍受到的傷害').replace(/^會心率/, '隊伍會心率').replace(/^不會中毒/, '隊伍不會中毒');
  }
})();

// ---------- 效果的小圖示（9×9 點陣） ----------
const STAT39 = {
  heal:     { name: '生命', pal: { o: '#1c3a1c', g: '#58c05a', w: '#e8ffe0' }, rows: ['.........', '...ggg...', '...gwg...', '.gggwggg.', '.gwwwwwg.', '.gggwggg.', '...gwg...', '...ggg...', '.........'] },
  atk:      { name: '攻擊', pal: { a: '#c8d0dc', b: '#ffffff', y: '#e8b038', o: '#5a3a20' }, rows: ['........b', '.......ba', '......ba.', '.....ba..', '.y..ba...', '..yba....', '..oy.....', '.o..y....', 'o........'] },
  crit:     { name: '會心', pal: { y: '#f4cc48', w: '#fffbe0' }, rows: ['....y....', '....y....', '.y.yyy.y.', '..yywyy..', 'yyywwwyyy', '..yywyy..', '.y.yyy.y.', '....y....', '....y....'] },
  ward:     { name: '防禦', pal: { a: '#2a4a8a', b: '#5a8ce0', w: '#cfe2ff' }, rows: ['.aaaaaaa.', 'abbbbbbba', 'abwbbbbba', 'abwbbbbba', 'abbbbbbba', '.abbbbba.', '.abbbbba.', '..abbba..', '....a....'] },
  dodge:    { name: '閃避', pal: { c: '#7ad8e8', w: '#e0fbff' }, rows: ['.........', 'ccccccw..', '.......c.', '..ccccw.c', '.......c.', 'cccccw...', '.........', '...ccccw.', '.........'] },
  exp:      { name: '經驗', pal: { a: '#7a4ab0', w: '#f4ecff', y: '#f4cc48' }, rows: ['....y....', 'aaaa.aaaa', 'awwa.awwa', 'awwaaawwa', 'awwaaawwa', 'awwaaawwa', 'aaaaaaaaa', '....a....', '.........'] },
  potion:   { name: '藥效', pal: { o: '#3a2430', k: '#c8a070', r: '#e04848', w: '#ffd0d0' }, rows: ['...ooo...', '...oko...', '...oko...', '..orrro..', '.orrwrro.', '.orwrrro.', '.orrrrro.', '..ooooo..', '.........'] },
  qi:       { name: '真氣', pal: { u: '#4a8ce0', w: '#d8ecff' }, rows: ['....u....', '...uu....', '..uuuu...', '..uwuuu..', '.uwuuuuu.', '.uwuuuuu.', '.uuuuuuu.', '..uuuuu..', '...uuu...'] },
  alert:    { name: '警覺', pal: { o: '#3a3040', w: '#fbf6ea', k: '#2e2430', u: '#4a8ce0' }, rows: ['.........', '.........', '..ooooo..', '.o.www.o.', 'o.wuku.wo', '.o.www.o.', '..ooooo..', '.........', '.........'] },
  treasure: { name: '尋寶', pal: { n: '#7a4a28', y: '#f4cc48', o: '#3a2418' }, rows: ['.........', '.nnnnnnn.', 'nyyyyyyyn', 'nnnnynnnn', 'nyyyoyyyn', 'nyyyyyyyn', 'nyyyyyyyn', 'nnnnnnnnn', '.........'] },
  aff:      { name: '好感', pal: { p: '#f06a98', w: '#ffe0ec' }, rows: ['.........', '.pp...pp.', 'pwpp.pppp', 'pwppppppp', 'ppppppppp', '.ppppppp.', '..ppppp..', '...ppp...', '....p....'] },
  move:     { name: '腳力', pal: { n: '#9a6438', k: '#3a2418' }, rows: ['..nnn....', '..nnn....', '..nnn....', '..nnn....', '..nnnn...', '..nnnnnn.', '.nnnnnnnn', '.kkkkkkkk', '.........'] },
  luck:     { name: '搜刮', pal: { n: '#b07a40', k: '#5a3a20', y: '#f4cc48' }, rows: ['...k.k...', '....k....', '...nnn...', '..nnnnn..', '.nnnynnn.', '.nnyyynn.', '.nnnynnn.', '..nnnnn..', '.........'] },
  cure:     { name: '解異狀', pal: { g: '#58b04a', w: '#e8ffe0' }, rows: ['.......gg', '.....gggg', '...ggggwg', '..gggwgg.', '.ggwgggg.', '.gwgggg..', '.wggg....', 'w........', '.........'] },
  immune:   { name: '不受異狀', pal: { a: '#8a6a20', b: '#f4cc48', w: '#fff8d0' }, rows: ['.aaaaaaa.', 'abbbbbbba', 'abbbbbwba', 'abbbbwbba', 'abwbwbbba', '.abwbbba.', '.abbbbba.', '..abbba..', '....a....'] },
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
    if (r.dish39) L.push({ k: 'dish', rid: r.dish39 });
    const ord = (typeof POTION_ORDER !== 'undefined' ? POTION_ORDER : []).concat(Object.keys(POTIONS).filter((k) => POTIONS[k].qi), typeof BREW_ORDER !== 'undefined' ? BREW_ORDER : []);
    for (const k of [...new Set(ord)]) if (POTIONS[k] && (G.potions[k] || 0) > 0) L.push({ k: 'p:' + k, pk: k });
    return L;
  },
  // 目前身上的效果（吃過的菜、配的藥）
  onStats(r) {
    const out = [];
    const e = r.dishEaten39; if (e) for (const k of DISH_STAT39[e.k] || []) out.push([k, e.big]);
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
    const L = Bag39.items(r), on = Bag39.onStats(r);
    if (!L.length && !on.length) return '';
    const cell = (it) => {
      if (it.k === 'dish') return `<button class="b39-it dish" data-act="bag39" data-k="dish" title="${Dish39.name(it.rid)}">${Bag39.dishImg(it.rid, 28)}<em class="b39-sb">${Bag39.stat(Bag39.dishStats(it.rid)[1] || 'heal', Dish39.big(it.rid))}</em><i class="b39-n">${Dish39.name(it.rid)}</i></button>`;
      const p = POTIONS[it.pk];
      return `<button class="b39-it" data-act="bag39" data-k="${it.k}" title="${p.name}">${Bag39.potImg(it.pk, 28)}<b class="b39-c">${G.potions[it.pk]}</b><i class="b39-n">${p.name}</i></button>`;
    };
    const onH = on.length ? `<button class="b39-on" data-act="bag39on" title="目前的效果">${on.map(([k, b]) => Bag39.stat(k, b)).join('')}</button>` : '';
    return `<div class="b39-bag">${onH}${L.map(cell).join('')}</div>`;
  },
  // ---------- 能不能用 ----------
  why(it) {
    const r = Explore.run; if (!r || r.over) return '不在外面';
    const b = r.battle;
    if (it.k === 'dish') return b || r.encounter ? '打完再吃' : '';
    const k = it.pk, p = POTIONS[k]; if (!p || !((G.potions[k] || 0) > 0)) return '用完了';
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
  // 在頭目的地盤獻上隨身菜
  offer() {
    const r = Explore.run; if (!r || !r.dish39 || r.battle || r.encounter || r.over) return false;
    const id = Dish39.lairBoss(); if (!id) return false;
    if (r.dish39 === Dish39.favOf(id) && Dish39.avail(id)) return Dish39.summon();
    const nm = Dish39.name(r.dish39);
    r.dishUsed39 = r.dish39; r.dish39 = null;
    Explore.log(`你們把『${nm}』奉上，等了好一陣子……什麼也沒有發生。`, 'dim');
    if (!Explore.headless) {
      Explore.render();
      UI.modal(`<h2>什麼也沒有發生</h2><p>你們把『${nm}』奉上，等了好一陣子，四下仍是一片死寂。</p>`, [{ text: '繼續', cls: 'primary' }]);
    }
    return true;
  },
  // ---------- 點開：看內容、用 ----------
  open(key) {
    const r = Explore.run; if (!r || r.over) return;
    const it = Bag39.items(r).find((x) => x.k === key); if (!it) return;
    const why = Bag39.why(it), btn = [];
    let head, sub, st, txt, note = '';
    if (it.k === 'dish') {
      const rid = it.rid, big = Dish39.big(rid);
      head = Bag39.dishImg(rid, 48); sub = `${DISH_CLS39[Dish39.cls(rid)].name}・隨身菜`;
      st = Bag39.stats(Bag39.dishStats(rid), big, true);
      txt = `回復生命・${Dish39.fxText(rid)}`;
      const fav = Object.keys(BOSS_DISH39).filter((b) => BOSS_DISH39[b][0] === rid && Dish39.known(b));
      if (fav.length) note = `${fav.map((b) => ENEMIES[b].name).join('、')}愛吃`;
      btn.push({ text: why ? `吃掉<small>（${why}）</small>` : '吃掉', cls: 'primary', disabled: !!why, fn: () => setTimeout(() => Dish39.eat(), 0) });
      const lb = Dish39.lairBoss();
      if (lb && !r.battle && !r.encounter) btn.push({ text: '獻上', fn: () => setTimeout(() => Bag39.offer(), 0) });
    } else {
      const k = it.pk, p = POTIONS[k];
      head = Bag39.potImg(k, 48); sub = `${p.brew ? '配的藥' : p.qi ? '回氣藥' : p.sta ? '體力藥' : '傷藥'}・持有 ${G.potions[k]}`;
      st = Bag39.stats(Bag39.potStats(k), 0, true);
      txt = p.desc || '';
      btn.push({ text: why ? `使用<small>（${why}）</small>` : '使用', cls: 'primary', disabled: !!why, fn: () => setTimeout(() => Bag39.use(k), 0) });
    }
    btn.push({ text: '返回' });
    const name = it.k === 'dish' ? Dish39.name(it.rid) : POTIONS[it.pk].name;
    UI.modal(`<div class="b39-pop"><div class="b39-ph">${head}<div><h2>${name}</h2><small>${sub}</small></div></div>
      <div class="b39-ps">${st}</div><p>${txt}</p>${note ? `<p class="b39-fav">${note}</p>` : ''}</div>`, btn, { cls: 'b39-modal' });
  },
  openOn() {
    const r = Explore.run; if (!r) return;
    const rows = [];
    const e = r.dishEaten39; if (e) rows.push(`<li>${Bag39.stats(DISH_STAT39[e.k] || [], e.big)}<span>『${Dish39.name(e.rid)}』：${DISH_FX39[e.k][e.big]}</span></li>`);
    const bt = typeof Brew !== 'undefined' && Brew.buffText ? Brew.buffText(r) : '';
    if (bt) rows.push(`<li>${Bag39.stats(Bag39.onStats({ brew: r.brew }).map((x) => x[0]), 0)}<span>藥效：${bt}</span></li>`);
    UI.modal(`<h2>目前的效果</h2><ul class="b39-onl">${rows.join('')}</ul>`, [{ text: '返回' }], { cls: 'b39-modal' });
  },

  // ---------- 帶菜出門：圖示格子 ----------
  filt: '',
  pickHTML() {
    const S = Explore.sel || {}, fav = Dish39.favMap(), F = Bag39.filt;
    const ok = Object.keys(G.recipes).filter((k) => RECIPE[k] && Dish39.canCook(k));
    const miss = Object.keys(fav).filter((rid) => !ok.includes(rid) && RECIPE[rid]);
    const sortK = (a, b) => (fav[b] ? 1 : 0) - (fav[a] ? 1 : 0) || RECIPE[b].tier - RECIPE[a].tier || RECIPE[b].price - RECIPE[a].price;
    const keyOf = (rid) => Dish39.fxKey(rid);
    const all = miss.concat(ok.sort(sortK));
    const shown = all.filter((rid) => !F || (F === 'fav' ? !!fav[rid] : keyOf(rid) === F));
    const tile = (rid) => {
      const can = ok.includes(rid), on = S.dish39 === rid;
      return `<button class="b39-tile ${on ? 'on' : ''} ${can ? '' : 'off'} ${fav[rid] ? 'fav' : ''}" data-act="dish39set" data-id="${rid}">${Bag39.dishImg(rid, 32)}<span class="b39-tst">${Bag39.stat((DISH_STAT39[keyOf(rid)] || ['heal'])[0], Dish39.big(rid))}</span><i>${RECIPE[rid].name}</i></button>`;
    };
    // 篩選：愛吃、各種效果
    const keys = [...new Set(all.map(keyOf))];
    const fchip = (v, inner, t) => `<button class="fchip b39-f ${F === v ? 'on' : ''}" data-act="dish39filt" data-v="${v}" title="${t}">${inner}</button>`;
    const filters = fchip('', '全部', '全部') + (Object.keys(fav).length ? fchip('fav', '愛吃', '頭目愛吃') : '')
      + Object.keys(DISH_STAT39).filter((k) => keys.includes(k)).map((k) => fchip(k, `<img src="${Bag39.statURL(DISH_STAT39[k][0])}" width="14" height="14" alt="">`, DISH_FX39[k][0])).join('');
    // 選中的那一道
    const rid = S.dish39 || Bag39.peek;
    let det = '<p class="hint">點一道菜看看。出發時用庫存的食材做好帶走。</p>';
    if (rid && RECIPE[rid]) {
      const can = ok.includes(rid), fb = fav[rid] || [];
      const note = can ? '' : G.recipes[rid] ? `缺：${Dish39.missing(rid).join('、')}` : '還不會做';
      det = `<div class="b39-det">${Bag39.dishImg(rid, 40)}<div><b>${RECIPE[rid].name}</b><small>${DISH_CLS39[Dish39.cls(rid)].name}</small>
        <div class="b39-ps">${Bag39.stats(Bag39.dishStats(rid), Dish39.big(rid))}</div>
        <small>回復生命・${Dish39.fxText(rid)}</small>${fb.length ? `<small class="b39-fav">${fb.map((b) => ENEMIES[b].name).join('、')}愛吃</small>` : ''}${note ? `<small class="red">${note}</small>` : ''}</div></div>`;
    }
    return `<h2>帶哪一道菜？</h2><div class="b39-filt">${filters}</div>
      <div class="b39-grid"><button class="b39-tile none ${!S.dish39 ? 'on' : ''}" data-act="dish39set" data-id=""><span class="b39-no">✕</span><i>不帶</i></button>${shown.map(tile).join('')}</div>${det}`;
  },
  rowHTML() {
    const S = Explore.sel || {};
    if (S.dish39 && !Dish39.canCook(S.dish39)) S.dish39 = null;
    const rid = S.dish39;
    // v42：從「出發設定」裡拿出來，放在隊伍下面，單獨一條
    const v = rid ? `${Bag39.dishImg(rid, 28)}<span class="b42d-n"><b>${Dish39.name(rid)}</b><span class="b42d-st">${Bag39.stats(Bag39.dishStats(rid), Dish39.big(rid))}</span></span>`
      : '<span class="b42d-n"><b>還沒帶菜</b><small>點這裡挑一道帶在身上</small></span>';
    return `<button class="b42d ${rid ? 'on' : ''}" data-act="dish39pick"><span class="b42d-k">🍲<i>隨身菜</i></span>${v}<span class="b42d-go">${rid ? '換一道' : '挑選'} ▸</span></button>`;
  },
  // ---------- 頭目出現：說明縮短 ----------
  bossTip(id) {
    const d = ENEMIES[id], m = d && BOSS_MECH[d.mech];
    const tac = Explore.tacticHTML();
    if (!m) return tac;
    return `<details class="b39-mech"><summary>⚠ ${m.name}<small>（點開看）</small></summary><p>${m.tip}</p></details>${tac}`;
  },
};

// ---------- 主線要打頭目：有人提醒該帶什麼菜 ----------
const DISH_TALK39 = {
  GENERIC: '聽說越是高貴的精怪，想要見到牠們，就必須奉獻上特別的菜品。',
  quests: { x2: 'miao', m2: 'shenyan', m3: 'jiu' },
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
      try { add = Dish39.known(id) ? `帶『${Dish39.name(Dish39.favOf(id))}』去召喚` : '要帶牠愛吃的菜才見得到，先打聽看看'; } catch (e) { }
      return add ? (h ? `${h}；${add}` : add) : h;
    } });
  }
  // 主線走到要打頭目的那一步：隔天早上有人提起
  const due = () => {
    if (typeof G === 'undefined' || !G || !G.dungeon) return null;
    G.dishTold39 = G.dishTold39 || {};
    for (const qid in DISH_TALK39.quests) {
      const q = QUESTS.find((x) => x.id === qid); if (!q) continue;
      try { if (q.started && !q.started()) continue; } catch (e) { continue; }
      for (const s of q.steps) {
        const id = bossOf(s);
        let done = false; try { done = !!s.done(); } catch (e) { }
        if (!id) { if (!done) break; continue; }
        if (done) continue;
        if (Dish39.heard(id) || G.dungeon.bosses[id] || G.dishTold39[id] || !Dish39.where(id)) break;
        return { id, who: DISH_TALK39.quests[qid] };
      }
    }
    return null;
  };
  const scene = (t) => {
    const { id } = t, who = G.companions[t.who] ? t.who : 'narr', rid = Dish39.favOf(id), r = RECIPE[rid];
    const q = (s) => (who === 'narr' ? s : `「${s}」`);
    const lines = [[who, q(DISH_TALK39.GENERIC)], [who, q(BOSS_DISH39[id][1])]];
    const learn = r && !G.recipes[rid];
    lines.push(['narr', `（${ENEMIES[id].name}愛吃『${r ? r.name : ''}』，已記在怪物圖鑑${learn ? '；做法記在「製作」頁' : ''}。）`]);
    return { lines, after: () => { G.dishTold39[id] = G.day || 1; Dish39.hear(id); } };
  };
  const td0 = Story.today;
  Story.today = function () {
    const out = td0.apply(this, arguments);
    try { const t = due(); if (t && Array.isArray(out)) out.push(scene(t)); } catch (e) { }
    return out;
  };
  DISH_TALK39.due = due;
})();

// ---------- 接到遊戲裡 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  Dish39.boxHTML = () => '';            // 地盤、隨身菜的框：改由道具欄處理
  Dish39.rowHTML = Bag39.rowHTML;
  Dish39.pickHTML = Bag39.pickHTML;
  E.bossTipHTML = Bag39.bossTip;
  // 回氣、藥囊、隨身菜 → 一排道具欄
  E.qiPotHTML = function (r) { return Bag39.html(r || E.run); };
  if (typeof Brew !== 'undefined') Brew.chips = () => '';
  const t0 = E.tacticHTML;
  E.tacticHTML = function () { const out = t0.apply(this, arguments), r = E.run; return r && !r.over && (r.battle || r.encounter) ? out + Bag39.html(r) : out; };
  // 召喚的詢問：短一點
  Dish39.ask = function () {
    const r = E.run; if (!r || r.over || r.battle || r.encounter || !r.dish39) return;
    const id = Dish39.lairBoss(); if (!id || r.dish39 !== Dish39.favOf(id) || !Dish39.avail(id)) return;
    UI.modal(`<div class="b39-pop"><div class="b39-ph">${Bag39.dishImg(r.dish39, 40)}<div><h2>大妖的氣息</h2><small>用『${Dish39.name(r.dish39)}』把牠引出來？</small></div></div></div>`,
      [{ text: '召喚', cls: 'primary', fn: () => setTimeout(() => Dish39.summon(), 0) }, { text: '先不要' }], { cls: 'b39-modal' });
  };
})();

if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined' || typeof Explore === 'undefined') return;
  const E = Explore;
  const back = () => E.openMates(E.sel.area);
  const pick = () => UI.modal(Bag39.pickHTML(), [{ text: '確定', cls: 'primary', fn: back }], { wide: true, cls: 'd39-modal b39-pick', noClose: true });
  UI.onAct(['bag39', 'bag39on', 'dish39pick', 'dish39filt', 'dish39set'], function (a, ds, _el, next) {
    ds = ds || {};
    if (a === 'bag39') { Bag39.open(ds.k); return; }
    if (a === 'bag39on') { Bag39.openOn(); return; }
    if (a === 'dish39pick') { Bag39.peek = null; pick(); return; }
    if (a === 'dish39filt') { Bag39.filt = ds.v || ''; pick(); return; }
    if (a === 'dish39set') {
      const id = ds.id || null;
      if (!id) { if (E.sel) E.sel.dish39 = null; Bag39.peek = null; }
      else if (Dish39.canCook(id)) { if (E.sel) E.sel.dish39 = id; Bag39.peek = null; }
      else { if (E.sel) E.sel.dish39 = null; Bag39.peek = id; }
      pick(); return;
    }
    return next();
  }, 'v39bag.js');
});
