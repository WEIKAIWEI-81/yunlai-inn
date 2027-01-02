// 用途：主流程：標題、每日循環、年底結局
// ============================================================
//  主流程：標題 → 每日（準備 → 營業 → 結算 → 夜晚）→ 結局
// ============================================================

const Game = {
  phase: 'title',
  idleWorkers: [],

  init() {
    UI.init();
    this.canvas = $('#scene');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.last = performance.now();
    this.hudT = 0;
    this.showTitle();
    requestAnimationFrame((t) => this.loop(t));
  },

  // ---------- 標題 ----------
  showTitle() {
    this.phase = 'title';
    G = State.newGame('雲生');           // 標題背景用的示範狀態
    G.decor = { lantern: true, plant: true, painting: true };
    G.companions.player.job = 'desk';
    this.refreshIdle();
    const has = State.hasSave();
    const rec = typeof Cycle !== 'undefined' ? Cycle.clearRec() : null;
    $('#overlay').innerHTML = `<div class="title-screen">
      <canvas id="title-canvas" width="320" height="180"></canvas>
      <div class="title-box">
        <div class="title-logo">雲來客棧</div>
        <div class="title-sub">～ 仙俠客棧經營物語 ～</div>${window.BUILD ? `<div class="title-ver" style="font-size:11px;opacity:.6;margin-top:2px">版本 ${window.BUILD}</div>` : ''}
        <div class="title-btns">
          ${has ? '<button class="btn big primary" data-act="continue">繼續遊戲</button>' : ''}
          ${rec ? `<button class="btn big ${has ? '' : 'primary'}" data-act="ngGame">開始第 ${rec.cycle + 1} 周目</button>` : ''}
          <button class="btn big ${rec || has ? '' : 'primary'}" data-act="newGame">${rec ? '從頭開始（不繼承）' : '開始新遊戲'}</button>
          ${has ? '' : '<button class="btn big" data-act="continue" disabled>繼續遊戲</button>'}
          ${typeof Endings !== 'undefined' ? `<button class="btn big" data-act="gallery">🎞 結局畫廊 <small>${Endings.count()}/${Endings.total()}</small></button>` : ''}
          <button class="btn big" data-act="howto">遊戲說明</button>
        </div>
        ${rec ? `<div class="title-rec">${UI.nb([`上一輪：${U.esc(rec.name)}`, `${U.esc(rec.rank)} ${'★'.repeat(rec.stars)}`, rec.trueEnd ? '客似雲來' : ''])}<br>下一周目會繼承技能、能力、食材、一半的銀兩與傳聞</div>` : ''}
        <div class="title-foot">原創作品・靈感來自經典客棧經營遊戲</div>
      </div>
    </div>`;
    $('#overlay').classList.add('show');
    this.titleCtx = $('#title-canvas').getContext('2d');
    this.titleCtx.imageSmoothingEnabled = false;
  },

  askName(ng) {
    const rec = ng && typeof Cycle !== 'undefined' ? Cycle.clearRec() : null;
    this._ng = !!rec;
    const g0 = rec && rec.gender === 'f' ? 'f' : 'm';
    UI.modal(`<h2>${rec ? `第 ${rec.cycle + 1} 周目・` : ''}少掌櫃，請問尊姓大名？</h2>
      <input id="name-input" class="name-input" maxlength="6" value="${rec ? U.esc(rec.name) : '雲生'}" autocomplete="off">
      <div class="gender-pick">
        <button class="gpick ${g0 === 'm' ? 'on' : ''}" data-act="pickGender" data-g="m"><img class="pt" src="${portraitURL(PLAYER_LOOKS.m, 5)}" alt=""><span>男</span></button>
        <button class="gpick ${g0 === 'f' ? 'on' : ''}" data-act="pickGender" data-g="f"><img class="pt" src="${portraitURL(PLAYER_LOOKS.f, 5)}" alt=""><span>女</span></button>
      </div>
      ${State.hasSave() ? '<p class="hint red">開始新遊戲會覆蓋原本的存檔。</p>' : ''}`,
      [{ text: '取消' }, { text: rec ? '下一步：查看繼承 ▶' : '開始！', cls: 'primary', keep: true, fn: () => UI.act('startNamed', {}) }]);
    UI._gender = g0;
    setTimeout(() => { const i = $('#name-input'); if (i) { i.focus(); i.select(); i.addEventListener('click', () => setTimeout(() => { if (i.value === i.defaultValue) i.select(); }, 0), { once: true }); i.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) UI.act('startNamed', {}); e.stopPropagation(); }); } }, 50);   // v183：用注音、拼音選字時按的 Enter 不算；v203：手機要點一下才打得了字，第一次點就把預設的名字選起來
  },

  // v15：二周目的繼承（全部自動帶過去，這裡只是讓玩家看一眼）
  askInherit(name, gender) {
    const rec = Cycle.clearRec();
    if (!rec) return this.newGame(name, gender);
    UI.modal(Cycle.summaryHTML(rec), [{ text: '返回', fn: () => this.askName(true) }, { text: `開始第 ${rec.cycle + 1} 周目！`, cls: 'primary', fn: () => this.newGame(name, gender, true) }], { wide: true });
  },

  newGame(name, gender, ng) {
    UI.closeModal();
    G = State.newGame(name);
    const rec = ng && typeof Cycle !== 'undefined' ? Cycle.clearRec() : null;
    if (rec) Cycle.apply(G, rec);
    this._ng = false;
    G.gender = gender === 'f' ? 'f' : 'm';
    Gender.apply(G);
    $('#overlay').classList.remove('show');
    $('#overlay').innerHTML = '';
    this.phase = 'intro';
    UI.renderTop();
    this.refreshIdle();
    $('#panel').innerHTML = '';
    $('#feed').innerHTML = '';
    Fit190.sync(true);
    // 二周目跳過教學；v84：開場說完，阿蓮、蘇嵐的加入卡排進佇列（v75join.js），等教學說完就跳，不擋流程
    UI.dialog(STORY.prologue, () => {
      try { if (typeof Join75 !== 'undefined' && Join75.starters) Join75.starters(); } catch (e) { console.error(e); }
      return rec ? this.beginDay([]) : UI.dialog(STORY.tutorial, () => this.beginDay([]));
    });
  },

  // v14：用後悔寶物回到某天早上之後
  afterRewind(from, d, id) {
    UI.closeModal();
    Explore.run = null;
    // 被撕掉的那幾天還留在記憶體裡的東西：學會的招式（重新學會時照樣跳卡片）、踢館當天鎖住的對手、那天自動買材料花的錢
    Fanfare.log = Fanfare.log.filter(x => x.day < d); Fanfare.seen = {}; Duel31.lock = null; MenuBuy128.note = null;
    this.phase = 'prep';
    UI.tab = 'menu';
    $('#panel').innerHTML = '';
    $('#feed').innerHTML = '';
    UI.renderTop();
    UI.renderPrep();
    this.refreshIdle();
    Act180.done('st_rewind');
    UI.toast(`${RELICS[id].icon} 時光倒流……回到了第 ${d + 1} 天（${State.dateStr(d)}）的早上`, 'good');
  },

  continueGame() {
    const g = State.load();
    if (!g) {
      if (State.loadErr === 'newer') UI.modal('<h3>存檔讀不出來</h3><p>這份存檔是用比較新的版本存的。請重新整理頁面，更新到最新版以後再點「繼續遊戲」。</p>', [{ text: '知道了' }]);
      else if (State.loadErr === 'broken') UI.modal('<h3>存檔讀不出來</h3><p>這份存檔可能壞掉了。原本的存檔已經另外留了一份，就算開始新遊戲也不會被蓋掉。</p>', [{ text: '知道了' }]);
      else UI.toast('找不到存檔', 'bad');
      return;
    }
    G = g;
    Gender.apply(G);
    $('#overlay').classList.remove('show');
    $('#overlay').innerHTML = '';
    this.phase = 'prep';
    UI.tab = 'menu';
    UI.renderTop();
    UI.renderPrep();
    Fit190.sync(true);
    this.refreshIdle();
    Act180.say('in_out');
    UI.toast(`歡迎回來，${G.playerName}！`);
  },

  // ---------- 每一天 ----------
  // 早上的劇情開演前換成早上的樣子，清掉昨晚的面板和紀錄（面板空著，畫面就會放大：ui-06 的 Fit190）
  //   beginDay 外面那幾層（最終主線、萬象之卷）在這裡之前就要演劇情的，也先呼叫它，不然會在昨晚的面板旁邊演
  dawn() {
    this.phase = 'prep';
    Act180.dawn();   // v209：天亮的聲音，一天一次
    UI.renderTop();
    this.refreshIdle();
    $('#panel').innerHTML = '';
    $('#feed').innerHTML = '';
  },

  beginDay(notes) {
    State.dayStart();
    const evs = State.todaysStory();
    UI.tab = UI.tab || 'menu';
    this.dawn();
    // 2026-12-23 作者：「早上的劇情變大視窗，然後只有一個解完支線的提示就縮小了」
    //   今天早上沒有劇情要演（只有任務進度、解鎖、採集帶回的線索這種通知）：先把準備頁畫好，通知跳在上面，畫面不放大
    //   v197：前幾輪演過、等一下會自動跳過的也不放大
    if (!evs.some(e => Fit190.scene(e.lines) && !Seen197.hide(e)) && !Hint100.live()) UI.renderPrep();
    // v161（作者 2026-12-20）：採集的人帶回祕境線索，先跳一張單子給玩家看，再演早上的劇情和下一步的提示；後面的日報照種類分段（ui-06 的 Morning161）
    const first = Morning161.early(notes), rest = notes.filter(n => !first.includes(n));
    const showNotes = () => {
      const auto = Daily217.morning();   // v217：開了「每天」的雜事，日報跳出來以前先做好（ui-07 的 [v217auto]）
      State.save();
      UI.renderPrep();
      this.refreshIdle();
      const fest = State.festival();
      const extra = [];
      if (fest) extra.push(`今天是<b>${fest.name}</b>！客人會比平常多，偏好${fest.likes.map(t => UI.tagChip(t)).join('')}口味。`);
      if (G.market.merchant) extra.push('行商今天來到鎮上，可以到「採買」看看珍稀貨品。');
      const eve = ArenaEve.text(); if (eve) extra.push(eve);   // 明天有人上門比武（inn-01.js）
      const body = Morning161.html(rest, extra, auto);
      if (body) UI.modal(`<h2>${State.dateStr()}・清晨</h2>${body}`, [{ text: '開始準備', cls: 'primary' }], { cls: 'mr161-modal' });
    };
    const go = () => UI.dialogChain(evs, () => UI.checkUnlocks(showNotes));
    if (!first.length) return go();
    const btns = [{ text: '知道了', cls: 'primary', fn: go }];
    UI.modal(`<h2>${State.dateStr()}・清晨</h2>${Morning161.html(first, [])}`, btns, { noClose: true, cls: 'mr161-modal' });
    if (UI.modalButtons !== btns) go();   // 無頭工具把 UI.modal 換成空的：照常往下
  },

  refreshIdle() {
    const list = [];
    if (!G) { this.idleWorkers = list; return; }
    const lv = State.level();
    if (this.phase === 'night') {
      // 夜晚：大家圍坐在桌邊
      const sl = SCENE.slots ? SCENE.slots(G.innLevel) : SCENE.tableSlots;
      const tables = lv.tables.map((seats, i) => ({ x: sl[i].x, y: sl[i].y, seats })).filter(t => t.x < SCENE.F2);   // v20：夜裡大家坐一樓
      let ti = 0, si = 0;
      for (const id of State.joined()) {
        if (!State.available(id)) continue;
        const t = tables[ti];
        const p = Sim.seatPos(t, si);
        list.push({ look: LOOKS[id], x: p.x, y: p.y, moving: false, phase: Math.random() * 10 });
        si++;
        if (si >= Math.min(t.seats, 2)) { si = 0; ti = (ti + 1) % tables.length; }
      }
    } else {
      let cook = 0, waiter = 0, cleaner = 0, up2 = 0, perf1 = 0, perf2 = 0;
      for (const id of State.joined()) {
        if (!State.available(id)) continue;
        const job = G.companions[id].job;
        let pos = null;
        if (job === 'cook' && cook < lv.stoves) pos = SCENE.cookPos[cook++];
        else if (job === 'waiter') pos = G.companions[id].floor === 2 && State.hasLift() && SCENE.waiterIdle2 ? SCENE.waiterIdle2[up2++ % SCENE.waiterIdle2.length] : SCENE.waiterIdle[waiter++ % SCENE.waiterIdle.length];   // v21
        else if (job === 'desk') pos = SCENE.deskPos;
        else if (job === 'cleaner') pos = SCENE.cleanerIdle[cleaner++ % SCENE.cleanerIdle.length];
        else if (job === 'perform' && typeof Stage !== 'undefined' && Stage.on() && Stage.can(id)) { const f2 = G.companions[id].floor === 2 && State.has2F(); pos = (f2 ? SHOW.pos2 : SHOW.pos1)[(f2 ? perf2++ : perf1++) % 2]; }   // v21：表演台
        if (pos) list.push({ look: LOOKS[id], x: pos.x, y: pos.y, moving: false, phase: Math.random() * 10 });
      }
    }
    this.idleWorkers = list;
  },

  openBusiness() {
    if (!G.menu.length) { UI.toast('菜單是空的，先挑幾道菜吧！', 'bad'); UI.tab = 'menu'; UI.renderPrep(); return; }
    MenuBuy128.runAuto();   // v192auto：開了「每天自動買」就先把不足的材料買好（ui-06.js）
    const go = () => {
      const duel = () => { if (State.isDuelDay()) Duel.start(() => this.startSim()); else this.startSim(); };
      if (typeof Hearts !== 'undefined' && Hearts.duelToday()) Hearts.duel(duel); else duel();
    };
    const warns = [];
    const bq = Banquet.today(), miss = bq ? Banquet.reqCheck(bq).filter(r => !r.ok) : [];   // 包場的菜單少了哪幾樣（材料不夠做一份的也不算）
    if (miss.length) warns.push(`「${bq.name}」的菜單還不合要求：${miss.map(r => `${r.text}（現在 ${r.n} 道）`).join('、')}。`);
    if (!State.jobCount('cook')) warns.push(Open203.staff() ? '沒有人掌勺，客人點了菜也沒人做！' : '沒有人掌勺，大家都太累了。');
    const idle = bq && State.idleStove(); if (idle) warns.push(idle);   // v245：包場那天灶台空著
    const empty = G.menu.filter(id => State.servings(id) === 0);
    if (empty.length) warns.push(`這些菜沒有食材：${empty.map(id => RECIPE[id].name).join('、')}`);
    const few = Open203.short();   // v203
    if (few) warns.push(`剩下的食材只夠做 ${few[0]} 份菜，今天大概會來 ${few[1]} 桌客人。`);
    if (!State.jobCount('desk')) warns.push('櫃檯沒人，投宿的旅客無法入住。');
    if (State.staffShort()) warns.push(`人手不足：「${State.level().name}」至少要 ${State.staffNeed()} 個人顧店，目前只有 ${State.staffNow()} 人（大家手腳會變慢）。`);   // v16
    if (warns.length) UI.confirm(`<b>確定要開門嗎？</b><ul>${warns.map(w => `<li>${w}</li>`).join('')}</ul>`, go, '照樣開門');
    else go();
  },

  startSim() {
    this.phase = 'business';
    UI.feedBuilt = false;
    $('#feed').innerHTML = '';
    Sim.init();
    Act180.say('open'); if (Sim.bq) Act180.say('in_banquet', 1, 1.5);   // v209：真的開門了才卸門板（原本按下去、還在問「確定要開門嗎」就響了）
    if (MenuBuy128.note && MenuBuy128.note.d === G.day && MenuBuy128.note.t) Sim.log(MenuBuy128.note.t, 'sys');
    MenuBuy128.note = null;
    UI.renderBusiness();
  },

  applyWork(s) { return State.applyWork(s); },

  endBusiness(s) {
    this.phase = 'evening';
    const prevTitle = State.repTitle();
    G.rep = Math.max(0, G.rep + s.repDelta);
    const total = s.revenue + s.tips + s.lodging + s.lodgeTips;
    G.stats.served += s.served;
    G.stats.revenue += total;
    G.stats.bestDay = Math.max(G.stats.bestDay, total);
    G.stats.lodgers += s.lodgers;
    if (s.calmSaved) G.stats.calmSaved = (G.stats.calmSaved || 0) + s.calmSaved;
    if (s.showSeen) G.stats.showSeen = (G.stats.showSeen || 0) + s.showSeen;   // v21：表演
    G.stats.lost += s.lost + s.turned;
    G.stats.outings = G.stats.outings || 0;
    const ds = State.dayStars(s);
    G.history.push({ day: G.day, income: total, rep: G.rep, avg: ds.n >= 3 ? Math.round(ds.avg * 100) / 100 : null });
    const sk0 = Fanfare.log.filter(x => x.day === G.day);   // v157：今天打烊前就在事件裡學會（已經跳過卡片）的招式
    const work = this.applyWork(s);
    let extra = '';
    const ups = work.filter(w => w.ups.length);
    // v246：一個人一格（頭像、今天的經驗，升級的排前面、亮起來）。原本經驗擠成一整段字，升級又一個人佔一整列，人多的時候要捲兩三頁
    const xpL = [...ups, ...work.filter(w => w.xp > 0 && !w.ups.length)];
    if (xpL.length) extra += `<div class="xp246" data-k="mate">${xpL.map(w => `<span class="${w.ups.length ? 'up' : ''}"><img class="pt" src="${portraitURL(LOOKS[w.id], 2)}" alt=""><b>${U.esc(State.name(w.id))}</b><i>經驗 +${U.n(w.xp)}</i>${w.ups.length ? `<em>⬆ Lv ${State.lv(w.id)}</em>` : ''}</span>`).join('')}</div>`;
    // v217：工作時的靈光一閃（inn-01 的 Ops.sparks）寫在這裡；原本跳小通知，剛好蓋住打烊結算的標題和第一排數字
    if (Ops.sparks.length) extra += `<div class="rumor good">✨ 靈光一閃：${Ops.sparks.map(x => `${U.esc(State.name(x.id))}（${JOBS[x.job].name}）${ATTRS[x.k]} +${Caps.disp(x.n)}`).join('、')}</div>`;
    for (const u of ups) if (u.skills.length) extra += `<div class="rumor good">✨ ${U.esc(State.name(u.id))}習得技能「${u.skills.map(k => k.name).join('、')}」！</div>`;
    const ps = Skills.playerNew();
    if (ps.length) extra += `<div class="rumor good">✨ 少掌櫃可以學「${ps.map(k => k.name).join('、')}」了！${ps.every(k => k.always) ? '學會就有用，不用帶上。' : '到「夥計」頁的少掌櫃卡片點「切換技能」。'}</div>`;   // v149：常駐技能不用帶上
    extra += Skills.sweepHTML();   // v12：依好感、劇情、事件解鎖的夥伴技能
    for (const x of sk0) extra += `<div class="rumor good">✨ ${U.esc(State.name(x.id))}學會了新技能「${U.esc(x.name)}」！</div>`;   // v157：總結和卡片對得上
    if (Math.random() < 0.4) {
      const r = State.makeRumor();
      if (r) extra += `<div class="rumor">💬 打烊前，你聽到客人在閒聊：「${U.esc(r.text)}」<small>（已記在「製作」頁）</small></div>`;
    }
    { const br = typeof Brew !== 'undefined' ? Brew.dayRumor() : null; if (br) extra += `<div class="rumor">💊 有位走方郎中在店裡歇腳，聊起一帖藥方：「${U.esc(br.text)}」<small>（已記在「製作」頁的配藥）</small></div>`; }   // v37
    const newTitle = State.repTitle();
    if (ups.length || newTitle !== prevTitle) Act180.say(ups.length ? 'levelup' : s.repDelta >= 0 ? 'score_good' : 'duel_lost', 0.8, 2.8);
    if (newTitle !== prevTitle && G.rep > 0) extra += `<div class="rumor good">${s.repDelta >= 0 ? `🎉 客棧名聲提升為「${newTitle}」！` : `📉 客棧名聲跌落為「${newTitle}」……`}</div>`;
    const nx = State.nextLevel();   // 六級要二周目；石材也要夠，不然過去看按鈕是灰的
    if (nx && G.money >= nx.cost && G.rep >= nx.rep && G.stone >= (nx.stone || 0)) extra += `<div class="rumor good">🏮 客棧可以升級為「${nx.name}」了！到「客棧」頁看看。</div>`;
    if (s.banquet && typeof Banquet !== 'undefined') extra = Banquet.summaryHTML(s) + extra;
    UI.renderTop();
    UI.showSummary(s, extra, () => {
      if (G.day >= TOTAL_DAYS - 1) this.ending();
      else this.toNight();
    });
  },

  restDay() {
    this.phase = 'evening';
    // 公休碰上踢館日：挑戰者改天再來
    if (State.isDuelDay() && State.dom() < DAYS_PER_MONTH) { G.duelDays[State.month()]++; Banquet.dodge(State.month()); }
    for (const id of State.joined()) {
      if (!State.available(id)) continue;
      const c = G.companions[id];
      State.restore(id, Math.round(45 * State.maxSta(id) / 100));
      if (id !== 'player') Aff.add(c, 1);
    }
    const bqNote = typeof Banquet !== 'undefined' ? Banquet.onRest() : null;
    const co = State.quickCheckouts();
    G.history.push({ day: G.day, income: 0, rep: G.rep, rest: true });
    UI.modal(`<h2>公休一日・${State.dateStr()}</h2><p>今天客棧沒有開門。大家睡了個懶覺，在鎮上逛了逛，精神好多了。</p><p class="g">所有夥計恢復了將近一半的體力，好感 +1，客房都打掃乾淨了。</p>${bqNote ? `<p class="red">🏮 ${U.esc(bqNote)}</p>` : ''}${co.length ? `<h3>住客退房</h3><ul class="reviews">${co.map(t => `<li>${U.esc(t)}</li>`).join('')}</ul>` : ''}`,
      [{ text: UI.nightText(), cls: 'primary', fn: () => { if (G.day >= TOTAL_DAYS - 1) this.ending(); else this.toNight(); } }], { noClose: true });
  },

  toNight() {
    this.phase = 'night';
    Act180.dusk();   // v209：更夫敲梆子
    this.refreshIdle();
    UI.renderNight();
  },

  sleep() {
    Act180.done('act_sleep');
    Skip143.halt();   // v247：跳過劇情只跳到今天結束，明天早上的照常演
    const notes = State.advanceDay();
    this.beginDay(notes);
  },

  // ---------- 結局 ----------
  ending() {
    Skip143.halt();   // v247：年底的結局從第一句開始演
    this.phase = 'ending';
    const rep = G.rep;
    const EV = Chronicle.evaluate();
    const lines = [
      ['narr', '十二月初十，打烊之後。雪還在下，桃溪鎮的屋簷一片雪白。'],
      ['narr', '門外傳來熟悉的腳步聲，踩得雪嘎吱嘎吱響。到了門檻前面，那個人跺了兩下腳，把鞋子上的雪抖掉。'],
      ['uncle', '{P}，我回來了。'],
      ['uncle', '{長高了，也結實了……像個當家的男子漢了。|長大了，也更有主見了……像個當家的掌櫃了。}'],
    ];
    const fd = G.duelResults[12], emp = G.dungeon.flags.emperorDuel;
    if (emp === 'win') lines.push(['uncle', '回來的路上我就聽說，御膳房的總管奉旨出宮，結果在一間小客棧栽了一個大跟頭。那間客棧，就是我們家吧？哈哈哈！']);
    else if (emp === 'lose') lines.push(['uncle', '聽說宮裡的貴客來過，你們輸了？輸給御膳房不丟臉！能讓他們特地出宮來比的客棧，天底下有幾家啊？']);
    else if (emp === 'draw') lines.push(['uncle', '聽說宮裡的貴客來過，兩邊還打成平手？我走過這麼多地方，還沒有聽過哪一間客棧能跟御膳房打成平手的。']);
    else if (fd === 'win') lines.push(['uncle', '我在半路上遇到食仙的仙鶴來送信，說他那個誰都看不上眼的徒弟季冬，昨天跟你比了三道菜，輸了，氣得在雲上把筆記抄了三遍。……你竟然贏了他！叔父想都沒有想到。']);
    else if (fd === 'draw') lines.push(['uncle', '我在半路上遇到食仙的仙鶴來送信，說他的徒弟季冬跟你比了三道菜，兩邊的總分剛好一樣。他回去以後悶了一整天，一直在想是哪一道菜少拿了一分。']);
    else if (fd === 'lose') lines.push(['uncle', '我在半路上遇到食仙的仙鶴來送信，說他的徒弟回去的時候，一路上都在講你的菜。火候嘛，是還差一點，不過心意是有的。能讓他講上一路，可不容易。']);
    // 三條主線的結果
    const MR = Story.mainResults();
    const SG = typeof Saga !== 'undefined';   // v25：主線改成四條（v25saga.js），舊三條是支線
    const done = SG ? Saga.done(MR) : Object.values(MR).filter(r => r !== 'fail').length;
    if (MR.m3 === 'fail') lines.push(['uncle', '從西邊的雪山回來的時候，我順路繞去了青丘，總算把玄尾的封印補好了。我那個老朋友食仙有天規管著，只能在雲上乾瞪眼，一根手指都不能動。……咳，叔父這把老骨頭，差一點就回不來嘍。']);
    else lines.push(['uncle', '從西邊的雪山回來的時候，我順路經過青丘，發現祭壇上的妖氣竟然散了。是你們做的嗎？哈哈，害我白擔心一整年！']);
    // v198：先認出人，再說玄尾的事
    //   v220（作者 2026-12-27）：叔父一直以為她死了，還替她立了墳；聽她在屋頂上說過舊事的，不看好感
    const jiuKnown = !!(G.companions.jiu && (G.companions.jiu.aff >= 60 || Story.f('m3Truth')));
    if (jiuKnown) {
      lines.push(['jiu', '……是{你}。']);
      lines.push(['uncle', '小狐狸？妳、妳還活著？我在林子裡找了妳三天，連墳都替妳立了！']);
      lines.push(['jiu', `${Story.f('foxGraveJiu') ? '那座墳，奴家看到了。' : ''}那天晚上的燈籠是奴家點的。奴家點完就走了，忘了跟{你}說一聲。`]);
      lines.push(['uncle', '原來是妳……活著就好，活著就好。有沒有吃飽？傷口還疼嗎？']);
      lines.push(['jiu', '……早就不疼了，傻瓜。']);
    }
    if (MR.m3 === 'best' && G.companions.jiu) lines.push(['jiu', jiuKnown ? '玄尾是奴家的哥哥，奴家已經親手把他了結了。{你}那把老骨頭，就別再往青丘跑了。' : '玄尾是奴家親手了結的。……二十年前是{你}救了奴家，這一次輪到奴家自己動手了。']);
    if (MR.m2 !== 'fail') lines.push(['uncle', '荒山那邊現在安靜得很。鎮上的人說，他們再也沒有聽過半夜的哭聲了。']);
    else lines.push(['uncle', '荒山那邊……夜裡還是有哭聲啊。這件事，明年得好好查一查。']);
    const newLian = R52.joined52('lian');   // v202：第二輪起阿蓮是叔父出門以後才來的，年底是頭一次見面
    if (MR.m1 === 'best') lines.push(['uncle', newLian ? '林家的事我在路上就聽說了。……妳就是阿蓮吧？妳爺爺可以瞑目了。' : '林家的事我在路上就聽說了。阿蓮……妳爺爺可以瞑目了。'], ['lian', '……嗯！']);
    else if (MR.m1 === 'good') lines.push(['uncle', '林家的冤屈，總算有人替他們說話了。還沒有討回來的公道，叔父陪你們慢慢討。']);
    else lines.push(['uncle', newLian ? '我在路上聽說，林家的孩子在我們店裡掌勺。……妳就是阿蓮吧？林家的事，還有金大福那個老狐狸做的事，叔父都記著呢。' : '金大福那個老狐狸……阿蓮，林家的事叔父都記著呢。']);
    lines.push(...Home202.lines());   // v202：打破的花瓶、斷過的鍋鏟，還有戀人跟叔父打招呼（story-11 的 v202story）
    if (SG) lines.push(...Saga.endingLines(MR));
    const trueEnd = done === (SG ? SAGA_IDS.length : 3) && rep >= 2500;
    const rec = typeof Cycle !== 'undefined' ? Cycle.recordClear(EV, trueEnd) : null;   // v14：通關紀錄（二周目用）
    // 通關紀錄寫好了才刪存檔：萬一紀錄出錯，或空間不夠寫不進去，存檔還在，重新整理可以再過一次年底
    if (typeof Cycle === 'undefined' || Cycle.recorded(rec)) State.clearSave();
    if (typeof Regret !== 'undefined') Regret.clear();
    lines.push(...Endings.rankOut(EV.rank, SG && Saga.route().kind === 'well', G.innLevel), ...EV.rank.lines);   // v237：評價那一段走到街對面回頭看店（有圖）
    if (trueEnd) lines.push(['uncle', '井還在，燈也還亮著，六根釘子都插緊了，你爹的話你也聽到了……你這一年做的事，比叔父這一輩子做的還要多。'], ['uncle', '「客似雲來」這塊匾額，從今以後總算是名副其實啦。']);
    // 客棧要關門的結局：後面夥伴還會說到明年的事，叔父先把這件事擱下來（作者 2027-01-02）
    if (SG && Saga.shut()) lines.push(['uncle', '走吧，進去，腳都凍麻了。店開不開得下去，今天晚上先不講。']);
    lines.push(['narr', '那一夜，雲來客棧的燈油添了又添，大家有說不完的話。二更都敲過了，窗紙還是亮的。']);
    // v18：特殊結局與好感度結局（符合的全部存進結局畫廊，這裡各播一段）
    const END = typeof Endings !== 'undefined' ? Endings.evaluate(EV, MR, trueEnd) : null;
    if (END) lines.push(...END.lines);
    this.stageEnding(lines);
    UI.dialog(lines, () => this.showEnding(EV, trueEnd, MR, rec, END));
  },

  // v198：結局在客棧裡演（Stage140）：大家先回到自己的位置，清掉旁邊的面板，畫面放大
  //  v237：打烊以後了，只留有說話的夥伴在大堂，其他人不站在待命的位置（以前會擠在廚房門口）；劇情需要的人由演出表自己擺
  stageEnding(lines) {
    this.refreshIdle();
    if (lines) { const talk = new Set(lines.map((l) => l[0])); this.idleWorkers = this.idleWorkers.filter((w) => talk.has(w.id)); }
    $('#panel').innerHTML = '';
    Fit190.sync(true);
  },

  // v243：只列這一輪開始過的支線（原本連第一輪不會出現的也寫「未完成」）
  // 2027-01-02（作者「全部擠在一起不知道怎麼看」）：一條一格，頭像、名字、結果分開，走完的排前面，沒走完的淡一點排最後
  sidesHTML() {
    const L = QUESTS.filter(q => q.kind === 'side' && q.started()).map(q => {
      const r = q.result(), lost = r === 'fail' || /離開|沒有留下/.test(r || ''), who = q.cast.length ? q.cast : Object.keys(COMPANIONS).filter(id => q.name.endsWith('・' + COMPANIONS[id].name));
      return { q, r, k: !r ? 2 : lost ? 1 : 0, who: who.slice(0, 2) };
    }).sort((a, b) => a.k - b.k);
    if (!L.length) return '';
    const n = L.filter(x => x.k < 2).length;
    return `<h3>支線結局 <small>${n}/${L.length}</small></h3><ul class="end-sides">${L.map(({ q, r, k, who }) => `<li class="${k === 2 ? 'un' : ''}"><span class="es-p">${who.map(id => `<img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt="">`).join('') || ItemIcon.img('scroll', 24)}</span><b>${q.name}</b><span class="q-st ${k === 2 ? '' : 'done ' + (k ? 'fail' : resultCls(q, r))}">${r ? RESULT_NAME[r] || r : '未完成'}</span></li>`).join('')}</ul>`;
  },

  showEnding(EV, trueEnd, MR, rec, END) {
    const st = G.stats;
    EV = EV || Chronicle.evaluate();
    MR = MR || Story.mainResults();
    const ids = [...State.joined().filter(id => id !== 'player'), ...Object.keys(G.left || {})];
    const rank = (id) => (G.partner === id ? 1000 : 0) + (G.companions[id] ? G.companions[id].aff : -1);
    const eps = ids.sort((a, b) => rank(b) - rank(a)).map(id => {
      const e = Story.epilogue(id); if (!e) return '';
      return `<li><img class="pt small" src="${portraitURL(LOOKS[id], 3)}"><div><b>${COMPANIONS[id].name}</b> <span class="ep-tier">${e.tier}</span> ${G.companions[id] ? UI.hearts(G.companions[id].aff, G.companions[id].affx || 0) : ''}<br>${Gender.tx(e.text, 'narr')}</div></li>`;
    }).join('');
    const mains = QUESTS.filter(q => q.kind === 'main').map(q => `<li><b>${q.name}</b> <span class="q-st done ${resultCls(q, MR[q.id])}">${resultName(q, MR[q.id])}</span><br>${q.endText[MR[q.id]]}</li>`).join('');
    // 客棧要關門的結局：後日談寫的都是店還開著的樣子，標題下面說明那是少掌櫃當天夜裡想的（作者 2027-01-02）。第一輪子時一到就倒回年初，只寫到夜裡
    const night = typeof Saga !== 'undefined' && Saga.shut() ? `<p class="ep-night">初十那天夜裡，人都散了，你還坐在爐子邊，把大家以後的日子想了一遍。想來想去，店都還開著。${{ xian: '炭燒完了，你又添了一次。', mo: '山上有東西在叫，你起來看了兩次門閂。', wait: '腳步聲從門口經過，你停下來，聽到它走遠了才接著想。' }[Saga.route().k]}</p>` : '';
    $('#overlay').innerHTML = `<div class="title-screen ending">
      <canvas id="title-canvas" width="320" height="180"></canvas>
      <div class="title-box wide">
        <div class="end-rank">客棧評價 <span class="stars">${Chronicle.starStr(EV.rank.stars)}</span></div>
        <div class="title-logo">${EV.rank.name}</div>
        <div class="end-story">${trueEnd ? '✦ 圓滿結局・客似雲來 ✦' : `故事結局：四條主線完成 ${typeof Saga !== 'undefined' ? Saga.done(MR) : 0}/4`}</div>
        ${Chronicle.ranksHTML(EV)}
        ${typeof Endings !== 'undefined' ? Endings.endHTML(END) : ''}
        <div class="stats">包場成功 ${EV.st.banquet} 次・踢館守住 ${EV.st.duels}/12<br>最終名聲 ${U.n(G.rep)}（${State.repTitle()}）・持有 ${G.money.toLocaleString()} 文・客棧 ${State.level().name}<br>
          接待 ${st.served} 桌・總營收 ${st.revenue.toLocaleString()} 文・住宿 ${st.lodgers} 人次・踢館 ${Duel.record(st)}・菜譜 ${Object.keys(G.recipes).length}/${RECIPES.length}<br>
          夜間探索 ${st.outings || 0} 次・擊退妖物 ${st.kills || 0} 隻${Explore.bossNames().length ? `・降伏 ${Explore.bossNames().join('、')}` : ''}</div>
        <h3>主線結局</h3><ul class="epilogues mains">${mains}</ul>
        ${this.sidesHTML()}
        <h3>後日談</h3>${night}<ul class="epilogues">${eps}</ul>
        ${typeof Collect2 !== 'undefined' ? Collect2.html() : ''}
        ${rec && rec.cycle === 1 ? '<div class="end-story back"><p>可是初十的子時一到，櫃檯上的更漏倒著滴了一下。</p><p>屋簷上的雪一片一片飄回天上。</p><p>叔父回來時踩的那排腳印，從門口開始，一個接一個不見了。</p><p>等你再睜開眼睛，叔父背著行囊站在門口，說他臨時要出一趟遠門。</p></div>' : ''}
        ${rec && !Cycle.recorded(rec) ? '<div class="ng-next">瀏覽器的儲存空間不夠，通關紀錄沒有存進去。這一輪的存檔還留著：刪掉用不到的手動存檔，再從開始畫面點「繼續遊戲」，把最後一天重新過一次。</div>' : rec ? `<div class="ng-next">✦ 通關紀錄已保存。回到開始畫面就能開始<b>第 ${rec.cycle + 1} 周目</b>，技能、等級與能力、食材、傳聞和菜譜都會帶過去，銀兩帶一半，道具帶珍品以上的，主線任務從頭來過。${rec.cycle === 1 ? '<br>二周目起解鎖：傳說夥伴謝夫與呂布、劍無歸「茶約」與瑤光「星願」兩段戀情、兩座新祕境與它們的主人、十二道新菜，還有新支線。' : ''}</div>` : ''}
        <div class="title-btns"><button class="btn big" data-act="journal">📜 經營手札</button>${typeof Endings !== 'undefined' ? '<button class="btn big" data-act="gallery">🎞 結局畫廊</button>' : ''}<button class="btn big primary" data-act="toTitle">回到開始畫面</button></div>
      </div>
    </div>`;
    $('#overlay').classList.add('show');
    this.titleCtx = $('#title-canvas').getContext('2d');
    this.titleCtx.imageSmoothingEnabled = false;
  },

  // ---------- 繪製迴圈 ----------
  loop(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    if (document.body.dataset.phase !== this.phase) { document.body.dataset.phase = this.phase; Hold203.paused = false; setTimeout(Mob42.panelTop, 60); } // 給手機版面判斷目前階段；v203：換了階段，面板從頭看
    if (typeof ANIM !== 'undefined') ANIM.t += dt;   // v42：小動畫的現實時間
    try {
      if (this.phase === 'explore') {
        Explore.update(dt);
        if (!(Stage140.out && Stage140.drawOut(this.ctx))) Explore.draw(this.ctx);   // v218：在當地演的那一場用走位舞台畫
      } else if (this.phase === 'business') {
        if (!Hold203.on()) Sim.update(dt);   // v203：設定、存檔這些視窗開著，或按了「暫停」，時間就停住（ui-07 的 Hold203）
        Sim.draw(this.ctx);
        this.hudT += dt;
        if (this.hudT > 0.15) { this.hudT = 0; UI.updateBusinessHUD(); }
      } else if (G && !Hand234.live()) {   // 正在打鐵的時候，後面的客棧先不重畫，桿子才走得順（v234）
        const min = this.phase === 'night' || this.phase === 'evening' ? 21 * 60 : this.phase === 'title' && typeof Title55 !== 'undefined' && Title55.on ? Title55.min() : this.phase === 'title' || this.phase === 'ending' ? 19 * 60 + 10 : 7 * 60 + 40;   // v55：標題照現實的鐘
        const TC = this.titleCtx, ctx = (this.phase === 'title' || this.phase === 'ending') && TC && TC.canvas.isConnected ? TC : this.ctx;   // v198：開始畫面收掉以後那張畫布還記著，年底結局演的時候要畫在主畫面上
        Sim.draw(ctx, { min, idleWorkers: this.idleWorkers });
      }
      UI.syncSpeech();
      if (UI.syncFloor) UI.syncFloor();   // v20：一樓／二樓切換鈕
    } catch (e) {
      // 畫到一半出錯時，平移、透明度可能沒還原，下一格會整片偏掉：把畫布狀態重設
      for (const c of [this.ctx, this.titleCtx]) {
        if (!c) continue;
        try { if (c.reset) c.reset(); else c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false; } catch (x) { Dbg.err(x); }
      }
      // 同一個錯誤每格都會再發生，只記第一次
      const k = String((e && e.stack) || e);
      if (k !== this.lastErr) { this.lastErr = k; console.error(e); }
    }
    requestAnimationFrame((t) => this.loop(t));
  },
};

Boot.onLoad(() => Game.init());
