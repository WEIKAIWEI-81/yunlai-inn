// 用途：戰鬥系踢館（比武）的基本流程
// ============================================================
//  v10：踢館分成「經營系」（料理對決）與「戰鬥系」（比武）
//  戰鬥系：四、五、七、九、十月的挑戰者改用拳腳說話。
//  少掌櫃帶最多兩位夥伴應戰，沿用夜間探索的自動戰鬥（戰法、技能、藥品）。
//  （載入順序：… → banquet → arena → veil → ui → main）
// ============================================================

const ARENA_MONTHS = [4, 5, 7, 9, 10];

// 戰鬥系挑戰者：沿用原本的人物與獎勵，改寫台詞並加上武藝
Object.assign(CHALLENGERS[3], {
  title: '醉拳宗師',
  intro: '嗝……老夫這回不是來吃的。聽說你們這間客棧，連後山的妖怪都打得過？來來來，陪老夫過幾招！',
  winLine: '妙哉！好俊的身手……老夫這張方子，就當是今天的酒錢！',
  loseLine: '嗝……年輕人，腳下虛浮，回去多練練。',
  fight: {
    L: 44, hp: 0.8, atk: 1.2, aura: '#e0b050', mech: 'reflect',
    mi: { name: '醉拳・借力打力', tip: '醉拳專門借力打力，被刀劍拳腳打中時，會把一部分傷害反彈回來。', refl: '被醉拳借力打了回來' },
    talk: {
      enc: ['嗝……來來來，誰先上？', '老夫喝了三壺，正好活動活動筋骨！'],
      hurt: ['哎喲，酒都醒了一半！', '好小子，有兩下子！'], low: ['好、好小子……再來一壺！'],
      charge: ['看老夫這一招——醉臥沙場！'], stun: ['嗝？腳、腳怎麼動不了……'], die: ['不打了不打了，喝酒去！'],
    },
  },
});
Object.assign(CHALLENGERS[4], {
  title: '炎嶺火鞭',
  intro: '不辣不歡！聽說你們客棧的人個個能打？姑奶奶今天不比辣，比鞭子！',
  winLine: '夠勁！姑奶奶服了！這張方子，給你們！',
  loseLine: '就這？一點都不夠辣！',
  fight: {
    L: 50, hp: 0.85, atk: 1.15, aura: '#ff5030', mech: 'enrage',
    mi: { name: '越打越辣', tip: '火氣會越打越旺，每過一回合，攻擊力都會再提高。' },
    talk: {
      enc: ['來啊！讓你們嚐嚐辣的！', '姑奶奶的鞭子可不長眼！'],
      hurt: ['嘶——有點意思！'], low: ['可惡……火氣上來了！'],
      charge: ['赤焰鞭——給我燒！'], stun: ['放開！這是什麼鬼東西！'], die: ['哼，算你們狠！'],
    },
  },
});
Object.assign(CHALLENGERS[6], {
  title: '東海船老大',
  intro: '哈哈哈！在海上，誰的拳頭硬誰說了算！山裡的旱鴨子們，跟我海老大比劃比劃！',
  winLine: '好！好拳腳！這張方子，算我輸給你們的！',
  loseLine: '旱鴨子就是旱鴨子，哈哈哈！',
  fight: {
    L: 56, hp: 1.1, atk: 1.15, aura: '#3a8ad0', mech: 'double',
    mi: { name: '左右開弓', tip: '雙拳停不下來，每回合會攻擊兩次。' },
    talk: {
      enc: ['來吧！讓你們見識東海的浪頭！', '老子在海上跟鯊魚打過架！'],
      hurt: ['痛快！再來！'], low: ['好傢伙……比颱風還難纏！'],
      charge: ['看我這一記——翻江倒海！'], stun: ['喂喂，綁得比纜繩還緊！'], die: ['服了服了，喝酒喝酒！'],
    },
  },
});
Object.assign(CHALLENGERS[8], {
  title: '妖市幻術師',
  intro: '人間的廚子？呵呵，今天不比廚藝……讓我看看，你們看不看得穿妖市的幻術。',
  winLine: '人類……真有意思。這張方子，賞你們了。',
  loseLine: '果然，人類的眼睛太遲鈍了。',
  fight: {
    L: 60, hp: 0.78, atk: 1.2, aura: '#b080ff', mech: 'evade',
    mi: { name: '月下幻影', tip: '身法很飄忽，攻擊常常會被閃開。蓄力後的重擊會魅惑隊員，被魅惑的人下一回合不能行動。' },
    talk: {
      enc: ['呵呵，猜猜哪一個才是真的我？', '人類，陪姊姊玩玩吧。'],
      hurt: ['竟敢弄亂我的頭髮！'], low: ['可惡……幻術被看穿了？'], evade: ['打中的是影子喔～', '這邊、這邊～'],
      charge: ['看著我的眼睛——'], stun: ['哎呀，被抓住了呢。'], die: ['……今天就到這裡吧。'],
    },
  },
});
Object.assign(CHALLENGERS[9], {
  title: '魔教護法',
  intro: '本座的菜，吃過的人都說好。今天本座不做菜。聽說這兒的人很能打，本座手癢了。',
  winLine: '……本座竟會輸？有趣，有趣！這張方子和這口爐子，拿去吧。',
  loseLine: '螻蟻終究是螻蟻。',
  fight: {
    L: 64, hp: 0.9, atk: 1.2, aura: '#d02020', mech: 'armor',
    mi: { name: '血煞護體', tip: '身上罩著一層血色罡氣，刀劍拳腳很難打穿。罡氣被打散後，過幾回合會重新凝聚。',
      brk: '，血煞罡氣被打散了', re: '血色罡氣重新凝聚，%s又罩上了護體！', st: (b) => (b.broken ? '罡氣已散！' : '罡氣護體') },
    talk: {
      enc: ['本座手癢了，誰先來？', '放心，本座會留你們一口氣。'],
      hurt: ['……有意思。'], low: ['本座……竟被逼到這一步？'],
      charge: ['血手印——！'], stun: ['區區藤蔓，也想困住本座？'], die: ['哈……哈哈，痛快！'],
    },
  },
});

TAG_NAMES.human = '武人';

// 比武的場地：客棧前院（早上）
const ARENA_AREA = { name: '客棧前院', town: true, floors: [{ id: 'arena', name: '比武擂台', lv: 1, nodes: 1,
  desc: '街坊鄰居圍了一圈看熱鬧。比武點到為止：雙方都是滿生命開打，輸了不會受傷，但會掉名聲。' }] };

FLOOR_ART.arena = function (g, R) {
  BGX.vgrad(g, 0, 96, '#8ab8e0', '#f0e0c0');
  BGX.disc(g, 268, 26, 9, '#fff4d0'); BGX.glow(g, 268, 26, 24, '#fff0c0', 0.1);
  BGX.ridge(g, R, 90, 22, '#9ab0c4', 6, 0.4);
  BGX.houses(g, R, 100, '#a89a8a');
  // 客棧門面
  BGX.r(g, 70, 52, 180, 56, '#d8b888');
  for (let x = 74; x < 250; x += 22) BGX.r(g, x, 52, 2, 56, '#b89868');
  BGX.r(g, 58, 42, 204, 6, '#5a3a32'); BGX.r(g, 52, 46, 216, 5, '#4a2e28'); BGX.r(g, 50, 44, 4, 3, '#4a2e28'); BGX.r(g, 266, 44, 4, 3, '#4a2e28');
  BGX.r(g, 64, 36, 192, 6, '#6a4a3a');
  BGX.r(g, 136, 24, 48, 14, '#3a2418'); BGX.r(g, 138, 26, 44, 10, '#2a1a10');
  for (let i = 0; i < 2; i++) { BGX.r(g, 147 + i * 18, 28, 8, 6, '#f0c860'); BGX.r(g, 149 + i * 18, 30, 4, 2, '#2a1a10'); }
  BGX.r(g, 140, 70, 40, 38, '#5a3a22'); BGX.r(g, 159, 70, 2, 38, '#3a2414');
  BGX.r(g, 90, 64, 24, 18, '#8a6a4a'); BGX.r(g, 206, 64, 24, 18, '#8a6a4a');
  BGX.r(g, 92, 66, 20, 14, '#f0e0b8'); BGX.r(g, 208, 66, 20, 14, '#f0e0b8');
  BGX.lantern(g, 124, 60, '#d83a2a'); BGX.lantern(g, 196, 60, '#d83a2a');
  // 石板前院
  BGX.ground(g, 108, '#b0a08a', '#9a8a74', R, 140);
  for (let y = 114; y < 180; y += 10) BGX.r(g, 0, y, 320, 1, '#9a8a74');
  for (let y = 108, k = 0; y < 180; y += 10, k++) for (let x = (k % 2) * 16; x < 320; x += 32) BGX.r(g, x, y, 1, 10, '#9a8a74');
  // 擂台邊的旗子與看熱鬧的人
  BGX.banner(g, 18, 70, 12, 34, '#c83a2a'); BGX.banner(g, 302, 70, 12, 34, '#3a6aa0');
  const crowd = ['#5a4a6a', '#7a4a3a', '#3a5a4a', '#6a5a3a', '#4a4a6a'];
  for (let i = 0; i < 9; i++) {
    const x = i < 5 ? 6 + i * 11 : 262 + (i - 5) * 13, y = 116 + (i % 2) * 4, c = crowd[i % crowd.length];
    BGX.r(g, x - 3, y - 12, 7, 12, c); BGX.r(g, x - 2, y - 17, 5, 5, '#e8c098'); BGX.r(g, x - 2, y - 18, 5, 2, '#2a2230');
  }
  return { L: [{ x: 124, y: 60, c: '#ffb060', r: 6 }, { x: 196, y: 60, c: '#ffb060', r: 6 }], fx: ['petals'] };
};

const Arena = {
  is(m = State.month()) { return !!(CHALLENGERS[m - 1] && CHALLENGERS[m - 1].fight); },
  key(m) { return 'ar_' + m; },
  ch() { return CHALLENGERS[Arena.m - 1]; },
  // 註冊成暫時的敵人（打完就移除，不進圖鑑）
  def(m) {
    const ch = CHALLENGERS[m - 1], f = ch.fight;
    return { name: ch.name, look: ch.look, L: f.L, tags: ['human'], boss: true, arena: true, mech: f.mech, mechInfo: f.mi, hp: f.hp, atk: f.atk, def: f.def || 1, pal: { e: f.aura } };
  },
  mates() { return State.joined().filter(id => id !== 'player' && State.available(id)); },
  score(id) { return State.lv(id) * 3 + (Skills.school(id) === 'fight' ? 6 : 0); },
  suggest() { return Arena.mates().sort((a, b) => Arena.score(b) - Arena.score(a)).slice(0, 2); },

  // ---------- 選人 ----------
  pick(m, onDone) {
    Arena.m = m; Arena.onDone = onDone;
    Arena.sel = ['player', ...Arena.suggest()];
    Arena.pickUI();
  },
  pickUI() {
    const ch = Arena.ch(), f = ch.fight;
    const ids = ['player', ...Arena.mates().sort((a, b) => Arena.score(b) - Arena.score(a))];
    const cards = ids.map(id => {
      const on = Arena.sel.includes(id);
      return `<button class="chef-card ${on ? 'on' : ''}" data-act="arena" data-op="pick" data-id="${id}" ${id === 'player' ? 'title="少掌櫃一定要上場"' : ''}>
        <img class="pt" src="${portraitURL(LOOKS[id], 4)}" alt="">
        <div><b>${U.esc(State.name(id))}</b> <span class="lv">Lv ${State.lv(id)}</span>${on ? ` <span class="chip g">${id === 'player' ? '必定出戰' : '出戰'}</span>` : ''}
        <div class="sub">${[SCHOOL_NAME[Skills.school(id)], `生命 ${typeof HP48 !== 'undefined' ? HP48.max(id) : State.maxSta(id)}`].filter(Boolean).join('・')}</div>
        <div class="sub">${Skills.short(id)}</div></div></button>`;
    }).join('');
    const avg = Arena.sel.reduce((s, id) => s + State.lv(id), 0) / Arena.sel.length;
    const danger = f.L >= avg + 15 ? '<span class="red">非常危險</span>' : f.L >= avg + 5 ? '<span class="red">有點棘手</span>' : f.L <= avg - 15 ? '<span class="g">輕而易舉</span>' : '勢均力敵';
    UI.modal(`<div class="duel arena-pick">
      <h2>⚔ 戰鬥系踢館 — 比武</h2>
      <div class="duel-theme"><img class="pt" src="${portraitURL(ch.look, 4)}" alt="">
        <div><b>${U.esc(ch.title)}・${U.esc(ch.name)}</b>（Lv ${f.L}）<br><small>出戰隊伍平均 Lv ${Math.round(avg * 10) / 10}・${danger}</small></div></div>
      <div class="boss-tip"><b>⚠ 招式特性「${f.mi.name}」</b>${f.mi.tip}</div>
      <p class="hint">少掌櫃上場，最多再挑兩位夥伴。藥品最多用 ${BOSS_POTIONS} 次。</p>
      <div class="ex-tacbar">${Explore.tacticHTML()}</div>
      <div class="chef-list">${cards}</div>
    </div>`, [{ text: `⚔ 開打（${Arena.sel.map(id => State.name(id)).join('、')}）`, cls: 'primary', fn: () => Arena.fight() }], { noClose: true, wide: true });
  },
  act(op, ds) {
    if (op !== 'pick' || ds.id === 'player') return;
    const s = Arena.sel;
    if (s.includes(ds.id)) Arena.sel = s.filter(x => x !== ds.id);
    else if (s.length < 3) s.push(ds.id);
    else { s.pop(); s.push(ds.id); }
    Arena.pickUI();
  },

  // ---------- 開打 ----------
  setup(party) {
    const m = Arena.m, key = Arena.key(m), d = Arena.def(m);
    ENEMIES[key] = d;
    ARENA_AREA.floors[0].lv = d.L;
    const start = {}; let pool = 0;
    for (const id of party) { start[id] = State.maxSta(id); pool += start[id]; }
    Explore.run = {
      arena: true, areaId: 'arena', area: ARENA_AREA, party, mate: party[1] || null, mates: party.slice(1), start, pool, pool0: pool,
      fi: 0, nodes: 0, searched: 0, slots: 0, deepest: 1, buffs: {}, seen: {}, battle: null, encounter: null, pendingFight: null, over: false, fast: false,
      kills: 0, gain: { stone: 0, money: 0, items: {}, curios: [], tools: [], recipes: [], other: [] }, exp: {}, ups: {}, log: [],
    };
    for (const id of party) { Explore.run.exp[id] = 0; Explore.run.ups[id] = []; }
    Explore.log(`${Arena.ch().name}在客棧前院擺開架勢，看熱鬧的街坊圍了一圈。`);
    Explore.startBattle({ id: key, L: d.L });
  },
  fight() {
    UI.closeModal();
    Game.phase = 'explore';
    Explore.anim = {}; Explore.floaters = []; Explore.parts = [];
    Explore.fade = 1;
    Arena.setup([...Arena.sel]);
  },
  // 無頭模擬（測試用）：回傳是否勝利
  sim(m, mates) {
    const h = Explore.headless;
    Explore.headless = true;
    Arena.m = m; Arena.onDone = null;
    try { Arena.setup(['player', ...mates.filter(id => id !== 'player')].slice(0, 3)); }
    finally { Explore.headless = h; }
    return G.duelResults[m] === 'win';
  },

  // ---------- 畫面（探索戰鬥介面，拿掉夜間時鐘） ----------
  render(base) {
    const r = Explore.run;
    if (r.battle) Arena.b = r.battle;
    else if (!r.over) {   // 纏鬥三十回合：看誰還站得比較穩
      const b = Arena.b;
      const won = b.hp / b.hpMax < Math.max(0, r.pool) / r.pool0;
      Explore.log(`時間到了，街坊們比了比雙方剩下的力氣，${won ? '客棧這邊略勝一籌' : `${b.name}略勝一籌`}。`, 'dim');
      return Arena.end(won);
    }
    if (Explore.headless || r.over) return;
    base.call(Explore);
    const ck = document.querySelector('#panel .ex-clock'); if (ck) ck.remove();
    const h = document.querySelector('#panel .ex-panel h3');
    if (h) h.innerHTML = `⚔ 戰鬥系踢館 <small>${U.esc(Arena.ch().title)}・${U.esc(Arena.ch().name)}</small>`;
  },
  line(id, ev) {
    const ch = CHALLENGERS[+String(id).slice(3) - 1];
    const T = (ch && ch.fight && ch.fight.talk) || {};
    const k = ev === 'start' ? 'enc' : ev;
    const P = { enc: 1, hurt: 0.8, low: 1, charge: 0.8, stun: 0.7, evade: 0.4, die: 1 }[k] || 0;
    if (!T[k] || Math.random() >= P) return null;
    const t = U.pick(T[k]);
    return { text: typeof Gender !== 'undefined' ? Gender.tx(t, 'npc') : t, talk: true };
  },

  // ---------- 結算 ----------
  end(won) {
    const r = Explore.run;
    if (!r || !r.arena || r.over) return;
    const b = r.battle || Arena.b, ch = Arena.ch(), m = Arena.m, rw = ch.reward;
    r.over = true; r.won = won;
    if (won) { r.battle = null; Explore.anim.enemyDie = EX_DIE_FADE; Explore.anim.dying = { id: b.id }; Explore.mon(b.id, 'die'); }
    else if (r.battle) r.battle.actor = null;
    Explore.log(won ? `${b.name}收住架勢，拱手認輸！` : `大家的力氣都用完了，${b.name}收手笑了笑。`, won ? 'good' : 'bad');
    const exp = Math.round(b.exp * (won ? 1 : 0.3));
    Explore.giveExp(exp);
    // 比武耗掉的力氣：損失的四成，依各人體力上限分攤
    const spent = Math.max(0, r.pool0 - Math.max(0, r.pool));
    for (const id of r.party) { const c = G.companions[id]; c.stamina = Math.max(0, Math.round(c.stamina - spent * r.start[id] / r.pool0 * 0.4)); }
    const got = [];
    let repDelta;
    if (won) {
      G.stats.duelsWon++;
      G.duelResults[m] = 'win';
      G.money += rw.money; got.push(`${rw.money} 文`);
      repDelta = rw.rep;
      if (rw.recipe) { if (State.learn(rw.recipe)) got.push(`菜譜「${RECIPE[rw.recipe].name}」`); else { G.money += 150; got.push('（菜譜已會，改得 150 文）'); } }
      if (rw.tool && State.gainTool(rw.tool)) got.push(`道具「${TOOLS[rw.tool].name}」`);
      if (rw.relic && typeof Regret !== 'undefined') got.push(Regret.give(rw.relic, 1));   // v15：踢館送後悔寶物
      if (rw.warp && typeof Warp !== 'undefined') got.push(Warp.give(rw.warp));   // v17：踢館送縮地符
      if (rw.pill && typeof Exp56 !== 'undefined') got.push(Exp56.give(rw.pill));   // v56：踢館送悟道丹
      for (const id of r.mates) { const c = G.companions[id]; Aff.add(c, 6); }
    } else {
      G.stats.duelsLost++;
      G.duelResults[m] = 'lose';
      repDelta = -(8 + m);
    }
    G.rep = Math.max(0, G.rep + repDelta);
    const ups = r.party.filter(id => (r.ups[id] || []).length).map(id => `${State.name(id)}升到 Lv ${State.lv(id)}`);
    Arena.result = { won, repDelta, got, exp, ups, left: Math.max(0, r.pool) / r.pool0, round: b.round, foeLeft: b.hp / b.hpMax };
    if (Explore.headless) return Arena.cleanup();
    const lines = [[{ name: ch.name, look: ch.look }, won ? ch.winLine : ch.loseLine]];
    lines.push(['narr', won ? `比武勝利！獲得：${got.join('、')}。名聲 +${repDelta}` : `比武落敗……名聲 ${repDelta}。`]);
    lines.push(['narr', `出戰的人經驗 +${exp}${ups.length ? `（${ups.join('、')}）` : ''}。打了一場，大家都有點累了。`]);
    // v77：出戰的每個人各說一句，依組合而不同（js/v77arena.js）
    if (typeof ArenaTalk !== 'undefined') lines.push(...ArenaTalk.lines(r.party, won));
    else {
      if (won && r.mates.length) lines.push([r.mates[0], U.pick(['贏了！少掌櫃，咱們配合得不錯吧？', '呼……總算沒給客棧丟臉。', '嘿嘿，這下大家都知道雲來客棧不好惹了！'])]);
      if (!won) lines.push(['player', U.pick(['……下次一定贏回來。', '輸了就是輸了，晚上再去練練。'])]);
    }
    Arena.renderEnd();
    setTimeout(() => UI.dialog(lines, () => Arena.finish()), 900);
  },
  renderEnd() {
    const r = Explore.run, res = Arena.result;
    const logs = r.log.slice(-40).map(l => `<div class="exl ${l.cls}">${U.esc(l.text)}</div>`).join('');
    $('#panel').innerHTML = `<div class="night-panel ex-panel">
      <h3>⚔ 戰鬥系踢館 <small>${U.esc(Arena.ch().title)}・${U.esc(Arena.ch().name)}</small></h3>
      <div class="ex-party">${Explore.partyHTML(r)}</div>
      <div class="ex-turn">${res.won ? '<b class="g">比武勝利！</b>' : '<b class="red">比武落敗……</b>'}</div>
      <div class="ex-mini feed-log ex-log">${r.log.slice(-4).map(l => `<div class="exl ${l.cls}">${U.esc(l.text)}</div>`).join('')}</div>
    </div>`;
    const feed = $('#feed');
    feed.innerHTML = `<div class="feed-log ex-log">${logs}</div>`;
    feed.scrollTop = feed.scrollHeight;
    UI.feedBuilt = false;
    UI.renderTop();
  },
  cleanup() {
    const m = Arena.m;
    Explore.run = null;
    Explore.anim = {}; Explore.floaters = []; Explore.parts = []; Explore.speechQ = []; Explore.sfx = []; Explore.sparks = [];
    Arena.b = null;
    delete ENEMIES[Arena.key(m)];
  },
  finish() {
    Arena.cleanup();
    Game.phase = 'prep';
    UI.renderTop();
    const cb = Arena.onDone; Arena.onDone = null;
    if (cb) cb();
  },
};

// 掛到探索引擎上：比武時改走 Arena 的結算與畫面
(function () {
  const W = Layers.below('Explore.win', 'arena', Explore), D = Layers.below('Explore.defeat', 'arena', Explore), R = Layers.below('Explore.render', 'arena', Explore);
  Layers.add('Explore.win', 'arena', function () { const r = Explore.run; if (r && r.arena) return Arena.end(true); return W.apply(this, arguments); }, Explore);
  Layers.add('Explore.defeat', 'arena', function () { const r = Explore.run; if (r && r.arena) return Arena.end(false); return D.apply(this, arguments); }, Explore);
  Layers.add('Explore.render', 'arena', function () { const r = Explore.run; if (r && r.arena) return Arena.render(R); return R.apply(this, arguments); }, Explore);
  if (typeof Bestiary !== 'undefined') {
    const S = Layers.below('Bestiary.seen', 'arena', Bestiary), L = Layers.below('Bestiary.line', 'arena', Bestiary);
    Layers.add('Bestiary.seen', 'arena', function (id) { if (String(id).startsWith('ar_')) return; return S.apply(this, arguments); }, Bestiary);
    Layers.add('Bestiary.line', 'arena', function (id, ev) { if (String(id).startsWith('ar_')) return Arena.line(id, ev); return L.apply(this, arguments); }, Bestiary);
  }
})();
