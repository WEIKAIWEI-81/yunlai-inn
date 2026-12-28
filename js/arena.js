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
  winLine: '妙哉！好俊的身手！老夫這張方子，就當是今天的酒錢！',
  loseLine: '嗝……年輕人，你們的腳步站得不夠穩，回去多練練。',
  fight: {
    L: 44, hp: 0.8, atk: 1.2, aura: '#e0b050', mech: 'reflect',
    mi: { name: '醉拳・借力打力', tip: '醉拳專門借力打力，被刀劍拳腳打中時，會把一部分傷害反彈回來。', refl: '被醉拳借力打了回來' },
    talk: {
      enc: ['嗝……來來來，誰先上？', '老夫喝了三壺，正好活動活動筋骨！', '別催別催，等老夫把這口酒嚥下去。'],
      hurt: ['哎喲，酒都醒了一半！', '好小子，有兩下子！', '這一下打在酒囊上了吧？'], low: ['好、好小子……再來一壺！', '（晃了兩晃，又站直了）'],
      charge: ['看老夫這一招——醉臥沙場！', '老夫要倒啦，讓開讓開！'], stun: ['嗝？腳、腳呢？老夫的腳怎麼動不了……'],
      evade: ['咦，老夫剛才站在哪裡？'], ko: ['唔，這就睡了？酒量不行啊。', '地上涼，誰去拿件衣服替他蓋著。'], die: ['不打了不打了，喝酒去！'],
    },
  },
});
Object.assign(CHALLENGERS[4], {
  title: '炎嶺火鞭',
  intro: '不辣不歡！聽說你們客棧的人個個能打？姑奶奶今天不比辣，比鞭子！',
  winLine: '夠勁！姑奶奶服了！這張方子給你們！',
  loseLine: '就這？一點都不夠辣！',
  fight: {
    L: 50, hp: 0.85, atk: 1.15, aura: '#ff5030', mech: 'enrage',
    mi: { name: '越打越辣', tip: '火氣會越打越旺，每過一回合，攻擊力都會再提高。' },
    talk: {
      enc: ['來啊！讓你們嚐嚐辣的！', '姑奶奶的鞭子可不長眼！', '先說好，誰喊疼，誰就請全場吃辣子雞！'],
      hurt: ['嘶——有兩下子！', '打得好！這一下姑奶奶記在帳上了！'], low: ['可惡，火氣上來了！', '這麼辣才過癮！'],
      charge: ['赤焰鞭——給我燒！', '嘴巴閉緊，別嗆著！'], stun: ['放開！這是什麼鬼東西！'],
      evade: ['慢吞吞的，鍋裡的菜都燒焦了！'], ko: ['就這點辣也受不了？', '抬下去，灌他一碗涼茶！'], die: ['哼，算你們狠！'],
    },
  },
});
Object.assign(CHALLENGERS[6], {
  title: '東海船老大',
  intro: '哈哈哈！在海上，誰的拳頭硬誰說了算！山裡的旱鴨子們，跟我海老大比劃比劃！',
  winLine: '好！好拳腳！這張方子算我輸給你們的！',
  loseLine: '旱鴨子就是旱鴨子，哈哈哈！',
  fight: {
    L: 56, hp: 1.1, atk: 1.15, aura: '#3a8ad0', mech: 'double',
    mi: { name: '左右開弓', tip: '雙拳停不下來，每回合會攻擊兩次。' },
    talk: {
      enc: ['來吧！讓你們見識東海的浪頭！', '老子在海上跟鯊魚打過架！', '這院子怎麼不會晃？老子站不慣！'],
      hurt: ['痛快！再來！', '哈，跟被鯊魚咬到差不多！'], low: ['好傢伙，比颱風還難纏！', '老子還沒喊收帆！'],
      charge: ['看我這一記——翻江倒海！', '大浪來啦，抓緊！'], stun: ['喂喂，怎麼動不了？比被纜繩綁住還緊！'],
      evade: ['船上晃慣了，這點拳頭算什麼！'], ko: ['哎，別裝死！起來喝酒！', '一個下水了！還有誰要來？'], die: ['服了服了，喝酒喝酒！'],
    },
  },
});
Object.assign(CHALLENGERS[8], {
  title: '妖市幻術師',
  intro: '人間的廚子？呵呵，今天不比廚藝。來，讓我瞧瞧，你們看不看得穿妖市的幻術。',
  winLine: '呵，人類，有意思。這張方子賞你們了。',
  loseLine: '果然，人類的眼睛就是遲鈍。',
  fight: {
    L: 60, hp: 0.78, atk: 1.2, aura: '#b080ff', mech: 'evade',
    mi: { name: '月下幻影', tip: '身法很飄忽，攻擊常常會被閃開。蓄力後的重擊會魅惑隊員，被魅惑的人下一回合不能行動。' },
    talk: {
      enc: ['呵呵，猜猜哪一個才是真的我？', '人類，陪姊姊玩玩吧。'],
      hurt: ['竟敢弄亂我的頭髮！', '哎呀，下手真重。姊姊要生氣了喔。'], low: ['可惡……幻術被看穿了？', '（幾道影子晃了晃，只剩下一道）'], evade: ['打中的是影子喔～', '這邊、這邊～'],
      charge: ['看著我的眼睛——', '數到三，你就會聽我的話。'], stun: ['哎呀，被抓住了呢。'],
      ko: ['睡著的樣子倒是挺可愛的。', '做個好夢喔～'], die: ['……今天就到這裡吧。'],
    },
  },
});
Object.assign(CHALLENGERS[9], {
  title: '魔教護法',
  intro: '本座的菜，吃過的人都說好。可是今天本座不做菜。聽說這裡的人很能打，本座手癢了。',
  winLine: '……本座竟會輸？有趣，有趣！這張方子和這口爐子，拿去吧。',
  loseLine: '螻蟻終究是螻蟻。',
  fight: {
    L: 64, hp: 0.9, atk: 1.2, aura: '#d02020', mech: 'armor',
    mi: { name: '血煞護體', tip: '身上罩著一層血色罡氣，刀劍拳腳很難打穿。罡氣被打散後，過幾回合會重新凝聚。',
      brk: '，血煞罡氣被打散了', re: '血色罡氣重新凝聚，%s又罩上了護體！', st: (b) => (b.broken ? '罡氣已散！' : '罡氣護體') },
    talk: {
      enc: ['本座手癢了，誰先來？', '放心，本座會留你們一口氣。'],
      hurt: ['……有意思。', '力道夠了，準頭還差一點。'], low: ['本座……多少年沒流過汗了。', '（低頭看了看掌心，笑了一聲）'],
      charge: ['血手印——！', '站遠一點。……意思是，會濺到。'], stun: ['就憑這點小把戲，也想困住本座？'],
      evade: ['太慢。菜都涼了。'], ko: ['倒了一個。', '沒傷到筋骨。本座有分寸。'], die: ['哈……哈哈，痛快！'],
    },
  },
});

TAG_NAMES.human = '武人';

// 比武的場地：客棧前院（早上）
const ARENA_AREA = { name: '客棧前院', town: true, floors: [{ id: 'arena', name: '比武擂台', lv: 1, nodes: 1,
  desc: '街坊鄰居圍了一圈看熱鬧。比武點到為止：雙方都是滿生命開打，輸了不會受傷，但會掉名聲。' }] };

const Arena = {
  is(m = State.month()) { return !!(CHALLENGERS[m - 1] && CHALLENGERS[m - 1].fight); },
  key(m) { return 'ar_' + m; },
  ch() { return CHALLENGERS[Arena.m - 1]; },
  // 註冊成暫時的敵人（打完就移除，不進圖鑑）
  def(m) {
    const ch = CHALLENGERS[m - 1], f = ch.fight;
    return { name: ch.name, look: ch.look, L: f.L, tags: ['human'], boss: true, arena: true, mech: f.mech, mechInfo: f.mi, hp: f.hp, atk: f.atk, def: f.def || 1, pal: { e: f.aura } };
  },
  score(id) { return State.lv(id) * 3 + (Skills.school(id) === 'fight' ? 6 : 0); },

  // ---------- 選人、開打、無頭模擬：js/battle-02.js 的 Object.assign(Arena, …) ----------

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
    const P = { enc: 1, hurt: 0.8, low: 1, charge: 0.8, stun: 0.7, evade: 0.5, ko: 0.75, die: 1 }[k] || 0;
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
    Act180.say(won ? 'duel' : 'duel_lost', 1, 0.5); if (won) Act180.say('cheer', 1, 1.2);   // v209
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
      G.money += rw.money; got.push(`${U.n(rw.money)} 文`);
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
    lines.push(['narr', `出戰的人經驗 +${exp}${ups.length ? `（${ups.join('、')}）` : ''}。打完這一場，每個人都想先找張椅子坐下。`]);
    // v77：出戰的每個人各說一句，依組合而不同（js/v77arena.js）
    if (typeof ArenaTalk !== 'undefined') lines.push(...ArenaTalk.lines(r.party, won));
    else {
      if (won && r.mates.length) lines.push([r.mates[0], U.pick(['贏了！少掌櫃，我們配合得不錯吧？', '呼……總算沒給客棧丟臉。', '嘿嘿，這下大家都知道雲來客棧不好惹了！'])]);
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
