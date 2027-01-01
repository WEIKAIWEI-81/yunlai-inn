// 用途：營業模擬：客人、夥計、出菜與結帳（v101：`makeGuestLook` 先從 `GUEST_TYPES[k].looks` 挑一種樣子再挑顏色，表在 v101look.js；v104：樣子帶男女 `g`、住店稱呼 `t`、身分 `n`，紀錄和評語上的身分用 `Sim.gname(p)`；`pickType`／`pickLodgeType` 乘 `Guest104.richW`；`speak` 照男女濾台詞 `Guest104.fit`；點菜、結帳後呼叫 `React104.ordered`／`paid`）
// ============================================================
//  營業模擬（半自動）：客人上門、點菜、做菜、上菜、結帳、住宿
// ============================================================

const MIN_PER_SEC = 6;           // 1 倍速下，每秒現實時間 = 6 遊戲分鐘
const STAR_REP = { 1: -3, 2: -1, 3: 0.5, 4: 1.5, 5: 2.5 };
const HOUR_WEIGHTS = { 8: 0.5, 9: 0.6, 10: 0.8, 11: 1.6, 12: 2.0, 13: 1.4, 14: 0.7, 15: 0.6, 16: 0.9, 17: 1.6, 18: 1.8, 19: 1.0 };
const LODGE_HOURS = { 14: 2, 15: 3, 16: 4, 17: 5, 18: 5, 19: 3 };

// ---------- 客人的台詞（v7）：直接在頭上冒出對話氣泡 ----------
const GUEST_LINES = {
  arrive: ['老遠就聞到香味了。', '就這家吧，人多的店錯不了。', '聽說這裡的菜不錯。', '餓扁了餓扁了……', '小二，有位子嗎？', '今天吃什麼好呢？', '來都來了，吃頓好的。'],
  arriveLodge: ['天色晚了，住一晚吧。', '掌櫃的，還有空房嗎？', '走了一天，腿都不像自己的了。', '今晚就住這裡，明天再趕路。'],
  full: ['又客滿了？我下次早點來。', '一張空桌都沒有啊……', '生意這麼好，看來今天輪不到我。', '白跑一趟。'],
  noRoom: ['一間空房都沒有了？', '唉，只好再趕一段路了。', '早知道就先託人來訂房了。'],
  noDesk: ['櫃檯怎麼沒人？', '有人在嗎？……算了。', '喂——誰來招呼一聲？'],
  queueWait: ['還要等多久啊？', '前面那桌怎麼還在喝茶……', '餓得頭昏眼花。', '腳都站痠了。', '聞得到吃不到，最難受。'],
  queueQuit: ['不等了！我路上買個包子算了。', '再等下去天都黑了！', '我是來吃飯的，不是來罰站的！', '走了走了，換一家。'],
  order: ['來一份{dish}！', '我要{dish}！', '{dish}看起來不錯。', '小二，{dish}！', '先上{dish}，不夠再叫。', '就點{dish}吧，聽人說過好幾次了。'],
  noMenu: ['翻來翻去，沒有想吃的。', '太貴了，吃不起。', '算了，回家煮麵。'],
  soldOut: ['想吃的都賣完了？', '來晚了，好菜都被點光了。', '明天我一開門就來。'],
  foodWait: ['菜怎麼還沒來？', '小二！我的菜呢？', '茶都喝完兩壺了……', '廚房裡還有人在嗎？'],
  foodQuit: ['等這麼久，不吃了！', '走了！我回家自己下麵！', '這桌菜你們留著自己吃吧！'],
  chatter: ['這湯頭真鮮！', '一進嘴就化了，嚼都不用嚼。', '掌櫃的真年輕啊。', '聽說後山礦坑鬧妖怪，夜裡沒人敢走那條路。', '再來一壺茶！', '這手藝不輸京城！', '最近鎮上不太平啊。', '聽說有人要來踢館。', '這塊我留到最後吃。', '湯先別收，我還要喝。', '昨晚沒睡好，吃飽了回去補一覺。'],
  star5: ['好吃到舌頭都要吞下去了！', '這手藝也太好了吧！', '明天還來，後天也來！', '盤子是我舔乾淨的，別笑。'],
  star4: ['味道真不錯。', '吃得很滿足。', '值這個價！', '下回帶朋友來。'],
  star3: ['還行吧。', '不好不壞，填飽肚子。', '普普通通。', '跟路口那攤差不多。'],
  star2: ['這也叫菜？', '白走這一趟……', '下次不來了。', '鹽是不是放了兩次？'],
  star1: ['難吃死了！', '這什麼鬼東西！', '我的銀子啊……'],
  star0: ['難吃死了！', '這什麼鬼東西！', '呸呸呸！'],
  home: ['這是……家鄉的味道！', '跟我娘煮的一模一樣……', '好多年沒吃到這一味了。'],
  critic: ['嗯……（振筆疾書）', '有意思。', '這一道我記下了。', '先別跟我說話，讓我再嚐一口。'],
  checkin: ['住一晚，被子要曬過的。', '給我一間安靜的房間。', '有熱水嗎？想泡泡腳。', '別給我靠樓梯的那間。'],
  down: ['早啊！一覺睡到天亮。', '伸個懶腰～', '今天也要趕路囉。', '樓下在煮什麼？香得我睡不著。'],
  downCheckout: ['該上路了。', '掌櫃的，退房！', '住得很舒服，下次路過再來。'],
  back: ['回來了，累死我了。', '逛了一圈，鞋底都磨薄了。', '今天收穫不錯！'],
  lodgerMeal: ['先吃點東西再出門。', '早飯吃什麼好呢？', '肚子比雞還早叫。'],
};
// 各種客人的口頭禪（有就優先抽）
// v198：那個月才聽得到的閒話（月份 → 客人身分）。十一月：臘八的武林大會先有人提起（banquet.js 的群英宴）
const MONTH_CHATTER = {
  11: {
    wanderer: ['聽說武林大會今年要在桃溪散會，我先來占個位子。', '臘八那幾天，半個江湖的人都會擠到這個鎮上來。'],
    escort: ['臘月有武林大會，鏢局的人都接到帖子了。'],
    merchant: ['武林大會要在這個鎮上散會，我這趟多進了兩車酒。'],
    soldier: ['下個月江湖上的人都要來，上頭叫我們別跟人起衝突。'],
  },
};
const GUEST_LINES_BY_TYPE = {
  farmer: { chatter: ['砍了一早上的柴，手到現在還在抖。', '這辣勁夠味！'] },
  kid: { arrive: ['有甜的嗎？', '我要吃糖葫蘆！'], chatter: ['好甜好甜！', '娘說只能吃一碗……'] },
  scholar: { arrive: ['子曰：食不厭精。'], chatter: ['此味只應天上有。', '明年一定要考上……'] },
  wanderer: { arrive: ['店家，好酒好菜儘管上！'], chatter: ['啃了半個月乾糧，總算吃到熱的。'] },
  merchant: { chatter: ['這價錢……還算公道。', '最近銀子不好賺啊，跑三個鎮才賣掉一車。'] },
  official: { arrive: ['本官微服出巡，不必聲張。'], chatter: ['嗯，有點意思。'] },
  traveler: { chatter: ['走了三天三夜，總算能坐下來吃飯。', '這個鎮的風景真好。'] },
  immortal: { arrive: ['這裡有仙氣。'], chatter: ['山上什麼都有，就是沒有這股油煙味。'] },
};

const Sim = {
  active: false,
  paused: false,
  speed: 2,

  // ---------- 初始化 ----------
  init() {
    const lv = State.level();
    this.active = true;
    this.paused = false;
    this.finished = false;
    this.closed = false;
    if (G.spd203) this.speed = G.spd203;   // v203：上次選的速度跟著存檔走
    if (Set43.fast && !Explore.headless) this.speed = 30;   // 設定裡選了「每天自動」快轉（作者 2026-12-26）
    else if (this.speed > 4) this.speed = 2;   // 快轉只維持一天
    this.t = OPEN_MIN;
    this.nextId = 1;
    this.dec = State.decorBonus();
    this.jt = {};
    for (const j of TOOL_JOBS) this.jt[j] = State.activeJobTools(j);
    this.tool = this.jt.cook;
    this.buffs = { sat: State.buff('sat') };
    this.fest = State.festival();
    this.season = State.season();
    this.likesExtra = new Set([...SEASON_LIKES[this.season], ...(this.fest ? this.fest.likes : [])]);
    this.menu = G.menu.filter(id => G.recipes[id]);
    const slots = SCENE.slots ? SCENE.slots(G.innLevel) : SCENE.tableSlots;   // v21：四級起一樓、二樓各半
    this.tables = lv.tables.map((seats, i) => ({ i, x: slots[i].x, y: slots[i].y, seats, party: null, dirty: false, cleanClaim: null }));
    this.has4 = this.tables.some(t => t.seats >= 4);
    this.parties = [];
    this.queue = [];
    this.kq = [];
    this.pass = new Array(5 + ((DecorLv.cur('tray') || {}).plates || 0)).fill(null);   // v245：裝潢「出菜盤」
    this.floaters = [];
    Work147.reset(this);   // v147：營業中搞砸的動畫；v152：夥伴說話的間隔每天重算
    this.logs = [];
    this.queuePenalty = 0;
    this.turnPenalty = 0;
    this.boosted = false;
    this.reserved = new Set();
    this.roomClaim = {};
    this.checkoutList = [];
    this.stats = {
      served: 0, guests: 0, lost: 0, lostQ: 0, lostF: 0, lostM: 0, lostS: 0, turned: 0, revenue: 0, tips: 0, lodging: 0, lodgers: 0,
      lodgeIn: 0, lodgeTurned: 0, lodgeTips: 0, checkouts: [], roomsCleaned: 0, homeTaste: 0, specCooked: 0, freshDishes: 0, freshBonus: 0,
      repDelta: 0, stars: [0, 0, 0, 0, 0, 0], dishCount: {}, reviews: [], eventMoney: 0, events: [], gifts: [],
      lostRev: [],   // v161：沒吃到就走的客人留下的評語（只給打烊結算看，不算名聲）
    };
    // 夥計（能力含職業道具加成）
    this.workers = [];
    let cookIdx = 0, waiterIdx = 0, cleanerIdx = 0, up2 = 0;
    for (const id of State.joined()) {
      if (!State.available(id)) continue;
      const c = G.companions[id];
      if (!['cook', 'waiter', 'desk', 'cleaner'].includes(c.job)) continue;
      if (c.job === 'cook' && cookIdx >= lv.stoves) { c.job = 'rest'; this.log(`灶台只有 ${lv.stoves} 個，${State.name(id)}今天先休息。`, 'sys'); continue; }   // v163：灶台變少的舊存檔
      const w = {
        kind: 'worker', id, name: State.name(id), job: c.job, attr: State.effAttr(id, c.job), look: LOOKS[id],
        fat: State.fatigue(id), path: [], task: null, bubble: null, bubbleT: 0, carry: [], phase: Math.random() * 10,
      };
      w.speed = (12 + w.attr.speed * 0.15) * (0.7 + 0.3 * w.fat);
      if (c.job === 'cook') { w.stove = cookIdx++; w.home = SCENE.cookPos[w.stove]; }
      else if (c.job === 'waiter') {
        // v21：指定在二樓待命的跑堂
        if (c.floor === 2 && State.hasLift() && SCENE.waiterIdle2) { w.floor = 2; w.home = SCENE.waiterIdle2[up2++ % SCENE.waiterIdle2.length]; }
        else w.home = SCENE.waiterIdle[waiterIdx++ % SCENE.waiterIdle.length];
      }
      else if (c.job === 'cleaner') { w.home = SCENE.cleanerIdle[cleanerIdx++ % SCENE.cleanerIdle.length]; }
      else w.home = SCENE.deskPos;
      w.x = w.home.x; w.y = w.home.y;
      // v159：早上還在睡的人，醒來 30 分才下樓上工（Sim.lateOf）；還沒下樓前看不到、不做事
      { const lt = this.lateOf(id); if (lt > OPEN_MIN) { w.late = lt; w.alpha = 0; } }
      this.workers.push(w);
    }
    // v16：人手不足——大家忙不過來，手腳變慢
    this.short = State.staffShort ? State.staffShort() : 0;
    if (this.short > 0) { const f = Math.max(1 - STAFF_SHORT * 4, 1 - STAFF_SHORT * this.short); for (const w of this.workers) { w.fat *= f; w.speed = (12 + w.attr.speed * 0.15) * (0.7 + 0.3 * w.fat); } }
    this.cooks = this.workers.filter(w => w.job === 'cook');
    this.waiters = this.workers.filter(w => w.job === 'waiter');
    this.cleaners = this.workers.filter(w => w.job === 'cleaner');
    // v21：拉繩吊籃——二樓的菜由廚師拉上去，二樓的空盤也拉下來
    this.waiters2 = this.waiters.filter(w => w.floor === 2);
    this.lift = State.hasLift() && SCENE.lift1 ? { tray: [], plates: 0, down1: 0, down1T: 0, anim: null, claim: null } : null;
    this.useLift = !!(this.lift && this.waiters2.length);
    this.stats.liftUp = 0; this.stats.liftDown = 0; this.stats.teaFee = 0;
    this.desk = this.workers.find(w => w.job === 'desk') || null;
    this.deskCharm = this.desk ? this.desk.attr.charm : 0;
    const floor = [...this.waiters, ...(this.desk ? [this.desk] : [])];
    this.floorCharm = floor.length ? floor.reduce((s, w) => s + w.attr.charm, 0) / floor.length : 20;
    Dish163.init(this);   // v163：今天的碗盤（inn-06 的 v163dish）
    Greet163.init(this);   // v163：掌櫃到門口招呼（inn-06 的 v163greet）

    // 來客排程
    const n = Math.max(3, Math.round(State.estimateParties() * U.rand(0.88, 1.12)));
    this.arrivals = [];
    for (let i = 0; i < n; i++) this.arrivals.push({ t: this.sampleArrival(OPEN_MIN, CLOSE_MIN - 30) });
    // 專程投宿的旅客
    const nl = State.estimateLodgers();
    for (let i = 0; i < nl; i++) this.arrivals.push({ t: this.sampleLodgeArrival(), intent: 'lodge' });
    for (let i = 0; i < (G.bookings || 0); i++) this.arrivals.push({ t: U.rand(15 * 60, 18 * 60), intent: 'lodge' });
    const booked = G.bookings || 0;
    G.bookings = 0;
    this.arrivals.sort((a, b) => a.t - b.t);
    this.expected = n;
    this.expectedLodge = nl + booked;

    // 住客：早上下樓（退房或出門），傍晚回來
    this.lodgerQ = [];
    this.speechQ = []; this.speechOn = typeof document !== 'undefined';
    for (const l of G.lodgers) {
      this.lodgerQ.push({ t: U.rand(OPEN_MIN + 3, OPEN_MIN + (l.checkout ? 100 : 150)), kind: 'down', l });
      if (!l.checkout) this.lodgerQ.push({ t: U.rand(16.5 * 60, 19.6 * 60), kind: 'back', l });
    }
    this.lodgerQ.sort((a, b) => a.t - b.t);

    // 隨機事件（2026-12-17 使用者覺得營業時事件太多：每天 0.5 → 0.4）
    this.event = null;
    if (Math.random() < 0.4) this.eventTime = U.randInt(10 * 60, 17 * 60);
    else this.eventTime = Infinity;

    this.log(`開門營業！今天${Banquet.today() ? '是包場' : `預估客人約 ${n} 桌`}${this.expectedLodge ? `，另有約 ${this.expectedLodge} 組旅客投宿` : ''}。`, 'sys');
    const co = G.lodgers.filter(l => l.checkout).length;
    if (co) this.log(`今天有 ${co} 組住客要退房。`, 'sys');
    if (this.fest) this.log(`今天是${this.fest.name}，街上熱鬧非凡！`, 'sys');
    if (!this.cooks.length) this.log('沒有人掌勺……客人點了菜也沒人做！', 'bad');
    if (!this.desk && this.expectedLodge) this.log('櫃檯沒人，投宿的旅客無法入住！', 'warn');
    if (this.short > 0) this.log(`人手不足：今天少了 ${this.short} 個人，大家手腳慢了 ${Math.round(Math.min(4, this.short) * STAFF_SHORT * 100)}%。`, 'warn');
  },

  sampleArrival(from, to) {
    const list = [];
    for (let h = Math.floor(from / 60); h < Math.ceil(to / 60); h++) list.push([h, HOUR_WEIGHTS[h] || 0.5]);
    const h = U.weighted(list);
    return U.clamp(h * 60 + Math.random() * 60, from, to);
  },
  sampleLodgeArrival() {
    const h = +U.weighted(Object.entries(LODGE_HOURS));
    return U.clamp(h * 60 + Math.random() * 60, 14 * 60, CLOSE_MIN - 20);
  },

  log(msg, cls = '') {
    this.logs.push({ t: this.t, msg, cls });
    if (this.logs.length > 80) this.logs.shift();
    if (typeof UI !== 'undefined' && UI.onSimLog) UI.onSimLog(this.logs[this.logs.length - 1]);
  },

  timeStr(t = this.t) {
    const h = Math.floor(t / 60), m = Math.floor(t % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  },

  // ---------- 主更新 ----------
  update(dtReal) {
    if (!this.active || this.paused || this.finished) return;
    let dtMin = dtReal * MIN_PER_SEC * this.speed;
    while (dtMin > 0 && !this.paused && !this.finished) {
      const step = Math.min(0.5, dtMin);
      this.step(step);
      dtMin -= step;
    }
  },

  step(dt) {
    this.t += dt;
    Dish163.tick(this, dt);   // v163：碗盤對帳
    if (this.lift) {
      const L = this.lift;
      if (L.anim) { L.anim.t += dt; if (L.anim.t >= L.anim.dur) L.anim = null; }
      if (L.down1T > 0) { L.down1T -= dt; if (L.down1T <= 0) L.down1 = 0; }
    }
    // 來客
    while (this.arrivals.length && this.arrivals[0].t <= this.t && this.t < CLOSE_MIN) {
      const a = this.arrivals.shift();
      this.spawnParty(a.type, a.size, { intent: a.intent });
    }
    // 住客上下樓
    while (this.lodgerQ.length && this.lodgerQ[0].t <= this.t) {
      const e = this.lodgerQ.shift();
      if (e.kind === 'down') this.lodgerDown(e.l);
      else this.lodgerBack(e.l);
    }
    // 事件
    if (this.t >= this.eventTime && !this.event) {
      this.eventTime = Infinity;
      this.triggerEvent();
      if (this.paused) return;
    }
    // 打烊
    if (this.t >= CLOSE_MIN && !this.closed) {
      this.closed = true;
      this.arrivals = [];
      for (const p of [...this.queue]) { this.queue.splice(this.queue.indexOf(p), 1); this.exitParty(p, 'dots'); if (!p.checkedIn) { this.stats.turned++; this.lostRev(p, 'close'); } }
      if (this.speechOn) InnSnd.cue('in_gong');   // v209：敲一下小鑼，不收客了
      this.log('打烊了，不再接待新客人。', 'sys');
    }
    for (const p of [...this.parties]) this.updateParty(p, dt);
    for (const w of this.workers) this.updateWorker(w, dt);
    for (const f of this.floaters) { f.life -= dt; f.y -= dt * 0.8; }
    this.floaters = this.floaters.filter(f => f.life > 0);

    if (this.closed) {
      const remaining = this.parties.filter(p => p.state !== 'gone');
      if (!remaining.length || this.t >= CLOSE_MIN + 100) {
        for (const p of remaining) { if (p.state === 'eating') this.payAndLeave(p); else this.cancelOrders(p); }   // v200：菜已經上桌的照樣結帳
        this.finish();
      }
    }
  },

  // ---------- 客人 ----------
  pickType() {
    const list = [];
    for (const k in GUEST_TYPES) {
      const T = GUEST_TYPES[k];
      if (G.rep < T.minRep) continue;
      if (T.critic) continue;
      let w = T.weight;
      if (T.rich) w *= 1 + this.dec.rich;
      if (typeof Guest104 !== 'undefined') w *= Guest104.richW(T);   // v104：客棧等級越高，有錢的客人越常來
      list.push([k, w]);
    }
    return U.weighted(list);
  },
  pickLodgeType() {
    const list = [];
    for (const k in GUEST_TYPES) {
      const T = GUEST_TYPES[k];
      if (G.rep < T.minRep || T.critic || !T.lodge) continue;
      let w = T.weight * T.lodge;
      if (T.rich) w *= 1 + this.dec.rich;
      if (typeof Guest104 !== 'undefined') w *= Guest104.richW(T);
      list.push([k, w]);
    }
    return U.weighted(list);
  },

  // v101：T.looks 是同一類客人的幾種樣子（男女老少、穿著、隨身東西），先挑一種再挑顏色；沒有就用 T.look
  makeGuestLook(T) {
    const V = T.looks && T.looks.length ? U.weighted(T.looks.map(v => [v, v.w || 1])) : T.look;
    const one = (x, d) => (Array.isArray(x) ? (x.length ? U.pick(x) : d) : x != null ? x : d);
    const look = {
      skin: one(V.skin, U.pick(SKIN_TONES)), hair: one(V.hair, U.pick(T.look.hair)), style: one(V.style, U.pick(T.look.style)),
      cloth: one(V.cloth, U.pick(T.look.cloth)), acc: one(V.acc, T.look.acc), accent: one(V.accent, '#c8a050'), pants: one(V.pants, '#3a2a20'),
    };
    if (V.fig) look.fig = V.fig;
    if (V.g) look.g = V.g;   // v104：男女、住店時的稱呼（State.lodgerName 讀 look.t）
    if (V.t) look.t = V.t;
    if (V.n) look.n = V.n;
    return look;
  },

  // v104：名單、紀錄、評語上的身分：外觀有自己的身分（look.n，例如千金裡的公子、丫鬟）就用它
  gname(p) { const lk = p.members && p.members[0] && p.members[0].look; return (lk && lk.n) || p.T.name; },

  // opts: { intent: 'dine'|'lodge', lodger, from: 'door'|'stairs', state }
  spawnParty(type, size, opts = {}) {
    const intent = opts.intent || 'dine';
    const L = opts.lodger || null;
    if (!L && this.speechOn) InnSnd.cue('inn_door');   // v180：客人推門進來
    type = L ? L.type : (type || (intent === 'lodge' ? this.pickLodgeType() : this.pickType()));
    const T = GUEST_TYPES[type];
    if (L) size = L.size;
    if (!size) size = U.weighted([[1, 0.5], [2, 0.35], [3, 0.15]]);
    if (T.maxParty) size = Math.min(size, T.maxParty);
    if (!this.has4) size = Math.min(size, 2);
    const lodgeP = T.lodge * 0.45 + (WEATHERS[G.weather].lodge + this.dec.lodge + this.jt.desk.lodge) * 0.5;
    const p = {
      id: this.nextId++, type, T, size, members: [], state: 'arrive', table: null, intent,
      home: L ? L.home : State.homeFor(type),
      patience: T.patience * (1 + this.dec.patience) * (this.boosted ? 1.2 : 1),
      foodPatience: T.patience * 0.8 + 35,
      queueWait: 0, foodWait: 0, timer: 0, orders: [], penalty: 0,
      lodge: intent === 'dine' && !L && Math.random() < lodgeP,
      wantsDinner: intent === 'lodge' && Math.random() < 0.5,
      lodger: L, rec: null, room: -1, checkedIn: false, mealSat: null,
    };
    for (let i = 0; i < size; i++) {
      const look = L && L.looks && L.looks[i] ? L.looks[i] : (L && i === 0 ? L.look : this.makeGuestLook(T));
      const m = { kind: 'guest', party: p, look, path: [], speed: 12, bubble: null, bubbleT: 0, alpha: 1, phase: Math.random() * 10 };
      if (opts.from === 'stairs') {
        m.x = SCENE.stairs.x + i * 4; m.y = 62; m.alpha = 0;
        m.path = [{ x: SCENE.stairsFoot.x + i * 7, y: SCENE.stairsFoot.y + 4 }];
      } else {
        m.x = SCENE.spawn.x + i * 7; m.y = SCENE.spawn.y + i * 5;
        m.path = [{ x: SCENE.door.x + i * 7, y: SCENE.door.y }];
      }
      p.members.push(m);
    }
    if (opts.state) p.state = opts.state;
    this.parties.push(p);
    if (!L && opts.from !== 'stairs') { this.speak(p.members[0], intent === 'lodge' ? 'arriveLodge' : 'arrive', { p: 0.45 }); Work147.say(this, Work147.desk(this), 'arrive'); }
    if (!L) this.stats.guests += size;
    return p;
  },

  // 住客早上下樓：退房的先騰出房間，有些人會順便吃早飯
  lodgerDown(l) {
    if (this.speechOn) InnSnd.cue('in_stairs');
    if (l.checkout) { State.removeLodger(l, true); this.checkoutList.push(l); }
    const p = this.spawnParty(null, null, { lodger: l, from: 'stairs', state: 'descend' });
    this.speak(p.members[0], l.checkout ? 'downCheckout' : 'down', { p: 0.5 });
    p.wantsMeal = Math.random() < 0.55;
  },
  // 續住的住客傍晚回來，直接上樓
  lodgerBack(l) {
    if (!G.lodgers.includes(l)) return;
    if (this.speechOn) InnSnd.cue('inn_door');
    const p = this.spawnParty(null, null, { lodger: l, state: 'returning' });
    p.members.forEach((m, k) => { m.path = [...m.path, ...this.makePath(SCENE.door.x + k * 7, SCENE.door.y, SCENE.stairsFoot.x + k * 5, SCENE.stairsFoot.y)]; });
  },

  findTable(size) {
    const free = this.tables.filter(t => !t.party && !t.dirty && t.seats >= size);
    free.sort((a, b) => a.seats - b.seats || (a.x >= SCENE.F2) - (b.x >= SCENE.F2));   // v21：一樓坐滿了才往二樓帶
    return free[0] || null;
  },

  seatPos(t, k) {
    const w = t.seats >= 4 ? 26 : 20;
    const opts = [{ x: t.x - w / 2 - 6, y: t.y + 4 }, { x: t.x + w / 2 + 6, y: t.y + 4 }, { x: t.x, y: t.y - 8 }, { x: t.x, y: t.y + 15 }];
    return opts[k];
  },

  // v21：表演（stage.js 會在開門時算好 calm1／calm2／perfSat／perfTip）
  calmOf(p) { return (p && p.upstairs ? this.calm2 : this.calm1) || 0; },
  showSat(p) { return (p && (p.upstairs ? this.perfSat2 : this.perfSat1)) || 0; },
  showTip(p) { return (p && (p.upstairs ? this.perfTip2 : this.perfTip1)) || 0; },

  seatParty(p, t) {
    p.table = t; t.party = p;
    p.state = 'toSeat';
    // v21：二樓雅座清幽，客人等菜比較有耐心、心情也好一點
    if (SCENE.F2 && t.x >= SCENE.F2 && !p.upstairs) { p.upstairs = true; p.foodPatience *= 1.3; }
    p.members.forEach((m, k) => { const s = this.seatPos(t, k); m.path = this.makePath(m.x, m.y, s.x, s.y); });
  },

  // 找位子坐，沒位子就排隊；連隊都排不下回傳 false
  tryDine(p) {
    // v42：先讓排隊的人坐；剩下的空桌排隊的人都坐不下，才輪到剛進門的
    if (this.queue.length) this.trySeatQueue();
    const t = this.findTable(p.size);
    if (t) { this.seatParty(p, t); return true; }
    if (this.queue.length < SCENE.queue.length) { p.state = 'queue'; this.queue.push(p); this.layoutQueue(); return true; }
    return false;
  },

  allArrived(p) { return p.members.every(m => !m.path.length); },
  // key：台詞種類或直接給句子陣列｜pri：0 閒聊 1 一般 2 重要（滿了會擠掉閒聊）
  speak(m, key, opt = {}) {
    if (!this.speechOn || !m || Math.random() > (opt.p == null ? 1 : opt.p)) return;
    let lines = Array.isArray(key) ? key : null;
    if (!lines) lines = Guest207.lines(m, key);   // v207：這一桌的性子、天氣和時辰（inn-06.js）
    if (!lines) {
      const t = m.party && GUEST_LINES_BY_TYPE[m.party.type];
      lines = (t && t[key] && Math.random() < 0.6) ? t[key] : GUEST_LINES[key];
    }
    if (lines && m.look && m.look.g && typeof Guest104 !== 'undefined') lines = Guest104.fit(lines, m.look, Array.isArray(key) ? null : GUEST_LINES[key]);   // v104：女客人不說「俺婆娘」這類話
    if (!lines || !lines.length) return;
    let text = U.pick(lines);
    if (opt.dish) text = text.split('{dish}').join(opt.dish);
    this.speechQ.push({ m, text, pri: opt.pri == null ? 1 : opt.pri, cls: Guest207.cls(m, key, text) });
    if (this.speechQ.length > 12) this.speechQ.shift();
  },

  updateParty(p, dt) {
    for (const m of p.members) { this.move(m, dt); if (m.bubbleT > 0) { m.bubbleT -= dt; if (m.bubbleT <= 0) m.bubble = null; } }
    const lead = p.members[0];
    switch (p.state) {
      case 'arrive':
        if (this.allArrived(p)) {
          if (p.intent === 'lodge') {
            const room = this.deskHere() ? this.reserveRoom() : -1;
            if (room < 0) {
              if (this.deskHere()) this.stats.lodgeTurned++; else this.stats.lodgeNoDesk = (this.stats.lodgeNoDesk || 0) + 1;   // v200：櫃檯沒人的分開記，結算才不會寫成客房不足
              this.leave(p, 'dots');
              this.speak(lead, this.deskHere() ? 'noRoom' : 'noDesk', { pri: 2 });
              this.log(this.deskHere() ? `一組${this.gname(p)}想投宿，可惜沒有空房了。` : `一組${this.gname(p)}想投宿，櫃檯卻沒人招呼，只好離開。`, 'warn');
            } else { p.room = room; this.goDesk(p); }
          } else if (!this.tryDine(p)) {
            this.stats.turned++; this.lostRev(p, 'full');
            if (this.turnPenalty < 8) { this.turnPenalty++; this.stats.repDelta -= 1; }
            this.leave(p, 'dots');
            this.speak(lead, 'full', { pri: 2 });
            this.log(`客滿，一桌${this.gname(p)}掉頭走了。`, 'warn');
          }
        }
        break;
      case 'descend':
        p.members.forEach(m => { m.alpha = Math.min(1, m.alpha + dt * 0.5); });
        if (this.allArrived(p) && lead.alpha >= 1) {
          if (p.wantsMeal && this.t < 11 * 60 && this.tryDine(p)) {
            lead.bubble = 'note'; lead.bubbleT = 3;
            this.speak(lead, 'lodgerMeal', { p: 0.6 });
          } else this.exitParty(p, null);
        }
        break;
      case 'returning':
        if (this.allArrived(p)) { p.state = 'toStairs'; this.speak(lead, 'back', { p: 0.55 }); }
        break;
      case 'queue': {
        const decay = (this.deskHere() ? 0.7 : 1) * (1 - this.jt.desk.patience) * (1 - (this.calm1 || 0) * 0.6);   // v21：一樓的表演讓排隊的人沉得住氣
        p.queueWait += dt;
        if (this.calm1 && !p.calmQ && p.queueWait * decay <= p.patience && p.queueWait * decay / (1 - this.calm1 * 0.6) > p.patience) { p.calmQ = true; this.stats.calmSaved = (this.stats.calmSaved || 0) + 1; }
        if (p.queueWait * decay > p.patience) {
          this.queue.splice(this.queue.indexOf(p), 1); this.layoutQueue();
          this.stats.lost++; this.stats.lostQ++; this.lostRev(p, 'queue');
          if (this.queuePenalty < 12) { this.queuePenalty += 2; this.stats.repDelta -= 2; }
          this.lodgerSat(p, -8);
          this.exitParty(p, 'angry');
          if (this.speechOn) InnSnd.cue('in_huff');
          this.speak(lead, 'queueQuit', { pri: 2 });
          this.log(`${this.gname(p)}等不及，氣呼呼地走了。`, 'bad');
        } else if (p.queueWait * decay > p.patience * 0.6 && !lead.bubble) {
          lead.bubble = 'sweat'; lead.bubbleT = 15;
          this.speak(lead, 'queueWait');
        }
        break;
      }
      case 'toSeat':
        if (this.allArrived(p)) { if (this.speechOn) InnSnd.cue('in_stool'); p.state = 'ordering'; p.timer = 3; lead.bubble = 'question'; lead.bubbleT = 3; }
        break;
      case 'ordering':
        p.timer -= dt;
        if (p.timer <= 0) this.placeOrders(p);
        break;
      case 'waitFood':
        p.foodWait += dt;
        if (p.orders.every(o => o.state === 'served')) {
          p.state = 'eating'; p.timer = U.rand(16, 26);
          p.members.forEach(m => { m.bubble = null; });
        } else if (p.foodWait > p.foodPatience * (1 + this.calmOf(p))) {   // v21：看表演的客人比較等得住
          this.cancelOrders(p);
          this.freeTable(p, false);
          this.stats.lost++; this.stats.lostF++; this.lostRev(p, 'food');
          this.stats.repDelta -= 3;
          this.lodgerSat(p, -15);
          this.exitParty(p, 'angry');
          if (this.speechOn) InnSnd.cue('in_slam');
          this.speak(lead, 'foodQuit', { pri: 2 });
          this.log(`${this.gname(p)}等菜等太久，拍桌走人了！`, 'bad');
        } else {
          const next = p.orders.find(o => o.state !== 'served');
          if (next && !lead.bubble) { lead.bubble = 'dish:' + next.rid; lead.bubbleT = 999; }
          if (this.calmOf(p) && !p.calmF && p.foodWait > p.foodPatience) { p.calmF = true; this.stats.calmSaved = (this.stats.calmSaved || 0) + 1; lead.bubble = 'note'; lead.bubbleT = 4; }
          if (p.foodWait > p.foodPatience * 0.65 * (1 + this.calmOf(p))) { lead.bubble = 'sweat'; lead.bubbleT = 999; if (!p.saidWait) { p.saidWait = true; this.speak(lead, 'foodWait'); } }
        }
        break;
      case 'eating':
        p.timer -= dt;
        if (Math.random() < dt * 0.02) { const m = U.pick(p.members); m.bubble = 'note'; m.bubbleT = 4; }
        if (!p.chatted && Math.random() < dt * 0.025) { const mc = (MONTH_CHATTER[State.month()] || {})[p.type]; p.chatted = true; if (!Talk230.table(this, p) && !Guest207.duo(this, p)) this.speak(U.pick(p.members), mc && Math.random() < 0.25 ? mc : 'chatter', { pri: 0 }); }
        else if (this.speechOn && p.chatted && !p.chat230 && Math.random() < dt * 0.025) { p.chat230 = true; if (Math.random() < Talk230.K.again && !Talk230.table(this, p) && !Guest207.duo(this, p)) this.speak(U.pick(p.members), 'chatter', { pri: 0 }); }   // v230：吃得久的桌子可能再說一次
        if (p.timer <= 0) this.payAndLeave(p);
        break;
      case 'toDesk':
        if (this.allArrived(p)) {
          p.state = 'checkin'; p.timer = 2.5 / (0.6 + this.deskCharm / 100);
          this.speak(lead, 'checkin', { p: 0.6 });
          if (this.deskHere()) { this.desk.bubble = 'coin'; this.desk.bubbleT = 3; }
        }
        break;
      case 'checkin':
        p.timer -= dt;
        if (p.timer <= 0) {
          this.checkIn(p);
          if (p.intent === 'lodge' && p.wantsDinner && this.t < 19.5 * 60 && this.tryDine(p)) p.checkedIn = true;
          else this.goUpstairs(p);
        }
        break;
      case 'toStairs':
        if (this.allArrived(p)) {
          if (this.speechOn) InnSnd.cue('in_stairs');
          p.members.forEach(m => { m.alpha -= dt * 0.25; m.y -= dt * 0.3; });
          if (lead.alpha <= 0) this.remove(p);
        }
        break;
      case 'leaving':
        if (this.allArrived(p)) this.remove(p);
        break;
    }
  },

  // ---------- 住宿 ----------
  reserveRoom() {
    const i = G.rooms.findIndex((r, idx) => !r.occ && !r.dirty && !this.reserved.has(idx));
    if (i >= 0) this.reserved.add(i);
    return i;
  },
  goDesk(p) {
    const k = this.parties.filter(q => q !== p && (q.state === 'toDesk' || q.state === 'checkin')).length;
    p.state = 'toDesk';
    p.members.forEach((m, j) => { m.path = this.makePath(m.x, m.y, SCENE.deskFront.x - 10 + ((k * 2 + j) % 5) * 6, SCENE.deskFront.y + (k % 2) * 3); });
  },
  goUpstairs(p) {
    p.state = 'toStairs';
    p.members.forEach((m, k) => { m.path = this.makePath(m.x, m.y, SCENE.stairsFoot.x + k * 4, SCENE.stairsFoot.y); });
  },
  checkIn(p) {
    const nights = U.weighted([[1, 0.55], [2, 0.3], [3, 0.15]]);
    const price = State.roomPrice(this.deskCharm);
    const total = price * nights;
    G.money += total;
    this.stats.lodging += total; this.stats.lodgers += p.size; this.stats.lodgeIn++;
    if (this.speechOn) InnSnd.cue('inn_coin');
    const bad = G.weather === 'rain' || G.weather === 'snow' ? 3 : 0;
    let sat = 48 + this.deskCharm / 8 + this.dec.sat * 0.5 + this.dec.lodgeSat + this.jt.desk.lodgeSat + this.jt.cleaner.lodgeSat + this.buffs.sat + bad + U.rand(-5, 5);
    if (p.mealSat != null) sat += (p.mealSat - 50) * 0.3;
    const l = {
      id: ++G.lodgerSeq, type: p.type, name: State.lodgerName(p.type, p.members[0].look), home: p.home,
      look: p.members[0].look, looks: p.members.map(m => m.look), size: p.size,
      nights, price, sat: U.clamp(sat, 0, 100), room: p.room, talked: false, talks: 0, checkout: false, ate: p.mealSat != null,
    };
    G.lodgers.push(l);
    if (G.rooms[p.room]) G.rooms[p.room].occ = l.id;
    this.reserved.delete(p.room);
    p.rec = l;
    { const dw = Work147.desk(this); if (!(dw && Work147.oops(this, dw))) Work147.say(this, dw, 'checkin'); }   // v147：櫃台口才太低或太累，偶爾算錯帳；v149 起賠 5 文（Work147.oops 裡扣），不再扣住客心情
    this.addFloater(SCENE.deskPos.x, SCENE.deskPos.y - 22, '+' + total, '#a0e0ff');
    this.log(`${l.name}入住 ${nights} 晚（+${U.n(total)} 文）。`, 'good');
  },
  // 調整住客（或剛入住的客人）的滿意度
  lodgerSat(p, n) {
    const l = p.rec || p.lodger;
    if (l) l.sat = U.clamp(l.sat + n, 0, 100);
  },
  finishCheckout(l) {
    if (l.done) return;
    l.done = true;
    const res = State.checkoutRating(l);
    G.money += res.tip;
    this.stats.lodgeTips += res.tip;
    this.stats.repDelta += res.rep;
    this.stats.checkouts.push({ name: l.name, stars: res.stars });
    G.stats.checkouts = (G.stats.checkouts || 0) + 1;
    const text = res.stars >= 5 ? U.pick(['「床鋪軟、飯菜香，下次還要住這裡！」', '「住起來跟在家裡一樣自在。」', '「掌櫃的人真好，捨不得走了。」'])
      : res.stars === 4 ? U.pick(['「睡得很安穩。」', '「客房乾淨，夥計周到。」', '「住得挺舒服的。」'])
        : res.stars === 3 ? U.pick(['「還可以。」', '「中規中矩。」'])
          : U.pick(['「房間有點吵。」', '「住得不太舒服。」', '「都沒有人來招呼我們。」']);
    this.stats.reviews.push({ who: l.name, stars: res.stars, text });
    this.log(`${l.name}退房 ${'★'.repeat(res.stars)}${res.tip ? `，留下小費 ${U.n(res.tip)} 文` : ''}`, res.stars >= 4 ? 'good' : res.stars <= 2 ? 'bad' : '');
  },
  // 客人離開：已入住的回房間，退房的住客走出大門時結算
  exitParty(p, bubble) {
    if (p.room >= 0 && !p.rec) { this.reserved.delete(p.room); p.room = -1; }
    if (p.checkedIn) { p.members.forEach(m => { if (bubble) { m.bubble = bubble; m.bubbleT = 6; } }); this.goUpstairs(p); return; }
    this.leave(p, bubble);
    if (p.lodger && p.lodger.checkout) this.finishCheckout(p.lodger);
  },

  likesOf(p) { return new Set([...p.T.likes, ...this.likesExtra]); },

  price(rid) {
    const r = RECIPE[rid], rec = G.recipes[rid];
    return Math.round(r.price * (1 + (rec ? rec.mastery : 0) / 250));
  },

  placeOrders(p) {
    const likes = this.likesOf(p);
    const avail = this.menu.filter(rid => State.canMake(rid));
    if (avail.length < this.menu.length) p.penalty += 4;
    const lo = p.T.budget[0], hi = p.T.budget[1];
    const pickFor = (budget, pool) => {
      let cands = pool.filter(rid => this.price(rid) <= budget * 1.25 && State.canMake(rid));
      if (!cands.length) {
        // 沒有合預算的菜：勉強點稍貴的，但會嫌貴
        cands = pool.filter(rid => this.price(rid) <= budget * 1.7 && State.canMake(rid));
        if (cands.length) p.penalty += 5;
      }
      if (!cands.length) return null;
      const list = cands.map(rid => {
        const r = RECIPE[rid];
        const match = r.tags.filter(t => likes.has(t)).length;
        return [rid, 1 + match * 2.5 + r.tier * 0.3 + (r.cuisine === p.home ? 2.5 : 0)];
      });
      return U.weighted(list);
    };
    const main = avail.filter(rid => RECIPE[rid].cat !== '茶酒');
    const drinks = avail.filter(rid => RECIPE[rid].cat === '茶酒');
    let gone = false;   // 有人買得起的菜，可是材料用完了
    for (let i = 0; i < p.size; i++) {
      const budget = U.rand(lo, hi);
      const rid = pickFor(budget, main) || pickFor(budget, drinks);
      if (!rid && this.menu.some(id => !avail.includes(id) && this.price(id) <= budget * 1.7)) gone = true;
      if (rid) { const fr = State.consume(rid); p.orders.push(this.newOrder(p, rid, fr)); }
    }
    if (drinks.length && Math.random() < 0.35 + 0.1 * p.size) {
      const rid = pickFor(hi, drinks);
      if (rid) { const fr = State.consume(rid); p.orders.push(this.newOrder(p, rid, fr)); }
    }
    if (!p.orders.length) {
      this.freeTable(p, false);
      this.stats.lost++; if (gone) this.stats.lostS++; else this.stats.lostM++;   // 菜賣完了和不合意分開記
      this.lostRev(p, gone ? 'sold' : 'menu');
      this.stats.repDelta -= 1;
      this.lodgerSat(p, -6);
      this.exitParty(p, 'question');
      this.speak(p.members[0], gone ? 'soldOut' : 'noMenu', { pri: 2 });
      this.log(gone ? `${this.gname(p)}想點的菜都賣完了，走了。` : `${this.gname(p)}看了看菜單，沒有想吃（或吃得起）的菜，走了。`, 'warn');
      return;
    }
    p.state = 'waitFood';
    p.orders.forEach(o => this.kq.push(o));
    this.speak(p.members[0], 'order', { p: 0.6, dish: RECIPE[p.orders[0].rid].name });
    if (typeof React104 !== 'undefined') React104.ordered(this, p);
    const names = p.orders.map(o => RECIPE[o.rid].name).join('、');
    this.log(`${p.lodger ? '住客' : ''}${this.gname(p)}點了：${names}`);
  },

  newOrder(p, rid, fresh) { return { id: this.nextId++, party: p, rid, state: 'queued', quality: 0, slot: -1, fresh: !!fresh }; },

  cancelOrders(p) {
    for (const o of p.orders) {
      if (o.state === 'served') continue;
      if (o.state === 'queued') { const i = this.kq.indexOf(o); if (i >= 0) this.kq.splice(i, 1); }
      if (o.state === 'ready' && o.slot >= 0 && this.pass[o.slot] === o) this.pass[o.slot] = null;
      o.state = 'cancelled';
    }
  },

  freeTable(p, dirty) {
    if (!p.table) return;
    if (!dirty) Dish163.fromTable(this, p.table, true);   // v163：客人沒吃完就走，桌上的碗盤直接收去洗
    p.table.party = null;
    p.table.dirty = dirty;
    p.table = null;
    this.trySeatQueue();
  },

  trySeatQueue() {
    for (let i = 0; i < this.queue.length; i++) {
      const p = this.queue[i];
      const t = this.findTable(p.size);
      if (t) { this.queue.splice(i, 1); this.seatParty(p, t); this.layoutQueue(); return this.trySeatQueue(); }
      // v42：排前面的人數多、坐不下時，後面坐得下的先坐（照排隊順序挑）
    }
  },

  satisfaction(p) {
    const likes = this.likesOf(p);
    const served = p.orders.filter(o => o.state === 'served');
    const avgQ = served.reduce((s, o) => s + o.quality, 0) / Math.max(1, served.length);
    const matched = served.filter(o => RECIPE[o.rid].tags.some(t => likes.has(t))).length / Math.max(1, served.length);
    const matchScore = matched * 20 * (1 + this.tool.tagBonus);
    const waitPen = (Math.max(0, p.queueWait - 8) * 0.3 + Math.max(0, p.foodWait - (p.upstairs ? 32 : 22)) * 0.45) * (1 - this.calmOf(p) * 0.5);   // v21：表演
    const deskBonus = this.deskHere() ? this.deskCharm / 25 : 0;
    const home = served.some(o => RECIPE[o.rid].cuisine === p.home) ? 7 : 0;
    const xian = (p.T.immortal || p.type === 'taoist') && served.some(o => RECIPE[o.rid].cuisine === '仙膳' || RECIPE[o.rid].xian) ? 5 : 0;
    let sat = 32 + avgQ * 0.5 + matchScore + this.dec.sat + deskBonus + home + xian + this.jt.desk.sat + this.jt.cleaner.sat + this.buffs.sat
      - waitPen - p.penalty + (p.upstairs ? 3 : 0) + this.showSat(p) + U.rand(-5, 5);
    if (p.T.critic) sat -= 8;
    return { sat: U.clamp(sat, 0, 100), avgQ, matched, home: !!home };
  },

  payAndLeave(p) {
    const { sat, avgQ, matched, home } = this.satisfaction(p);
    const stars = State.starsOf(sat);
    let total = 0;
    for (const o of p.orders) if (o.state === 'served') {
      const pr = this.price(o.rid), fp = o.fresh ? Math.round(pr * (FARM.freshPrice - 1)) : 0;   // v19：自家新鮮食材做的菜賣得比較貴
      total += pr + fp;
      if (fp) { this.stats.freshDishes++; this.stats.freshBonus += fp; }
    }
    if (p.upstairs && total) { const tea = Math.round(total * 0.06); total += tea; this.stats.teaFee = (this.stats.teaFee || 0) + tea; }   // v21：二樓雅座的茶位錢
    const tip = stars >= 4 ? Math.round(total * 0.06 * (stars - 3) * (0.6 + this.floorCharm / 80) * (1 + this.jt.waiter.tip + this.jt.desk.tip + this.showTip(p))) : 0;
    G.money += total + tip;
    if (this.speechOn && total + tip > 0) InnSnd.cue('inn_coin');
    this.stats.revenue += total; this.stats.tips += tip;
    this.stats.served++;
    { const dw = Work147.desk(this); if (!(dw && !p.bq && Work147.oops(this, dw))) Work147.say(this, dw, 'bye'); }   // v149：客人結帳時櫃台也可能算錯帳，賠 5 文
    this.stats.stars[stars]++;
    if (home) this.stats.homeTaste++;
    let rep = STAR_REP[stars] * (1 + 0.25 * (p.size - 1));
    if (p.T.critic) rep *= 4;
    if (p.T.immortal) rep *= 3;
    if (rep > 0) rep /= 1 + G.rep / 3000;   // 名聲越高，越難再往上爬
    this.stats.repDelta += rep;
    const t = p.table;
    this.addFloater(t.x, t.y - 14, '+' + (total + tip), '#ffe070');
    const mood = stars >= 4 ? 'heart' : stars === 3 ? 'note' : 'angry';
    p.members.forEach(m => { m.bubble = mood; m.bubbleT = 8; });
    this.speak(p.members[0], p.T.critic ? 'critic' : home && stars >= 3 ? 'home' : 'star' + stars, { pri: 2 });
    // 評語
    this.makeReview(p, stars, avgQ, matched, home);
    if (typeof React104 !== 'undefined') React104.paid(this, p, stars, avgQ);   // v104：小店端出好菜、大店只有小菜時，客人的反應
    if (p.T.critic) this.log(`美食家給了 ${'★'.repeat(stars)}${'☆'.repeat(5 - stars)} 的評價！（名聲 ${rep >= 0 ? '+' : ''}${Math.round(rep)}）`, stars >= 4 ? 'good' : 'bad');
    else this.log(`${p.lodger ? '住客' : ''}${this.gname(p)}${p.bq ? '吃完了' : `結帳 ${U.n(total + tip)} 文`} ${'★'.repeat(stars)}${home ? '（吃到了家鄉味！）' : ''}`, stars >= 4 ? 'good' : stars <= 2 ? 'bad' : '');
    if (p.T.immortal && stars >= 4) {
      const gift = U.pick(['lingzhi', 'lotus', 'spring', 'osmanthus', 'ginseng']);
      G.stock[gift] = (G.stock[gift] || 0) + 1;
      this.stats.gifts.push(INGREDIENTS[gift].name);
      if (this.speechOn) Act180.say('ex_good', 0.8, 0.5);
      this.log(`仙客留下了一份${INGREDIENTS[gift].name}作為謝禮！`, 'good');
    }
    this.freeTable(p, true);
    // 住客的這頓飯也算進住宿滿意度
    if (p.rec) { p.rec.sat = U.clamp(p.rec.sat + (sat - 50) * 0.3, 0, 100); p.rec.ate = true; }
    if (p.lodger) p.lodger.sat = U.clamp(p.lodger.sat + (sat - 50) * (p.lodger.checkout ? 0.35 : 0.2), 0, 100);
    if (p.checkedIn) { this.goUpstairs(p); return; }
    if (p.lodge && !p.lodger && this.deskHere()) {
      const room = this.reserveRoom();
      if (room >= 0) { p.room = room; p.mealSat = sat; this.goDesk(p); return; }
    }
    this.exitParty(p, null);
  },

  makeReview(p, stars, avgQ, matched, home) {
    const dish = RECIPE[U.pick(p.orders.filter(o => o.state === 'served')).rid].name;
    const T = p.lodger ? p.lodger.name : this.gname(p);
    let text;
    if (stars >= 5) text = U.pick([`「${dish}簡直是人間美味！」`, `「下次一定還要再來！」`, `「這家客棧，名不虛傳。」`, home ? `「${dish}……跟家鄉的一模一樣！」` : `「${dish}的味道，讓我想起了家。」`]);
    else if (stars === 4) text = U.pick([`「${dish}很不錯。」`, `「吃得很滿足。」`, `「店小二很勤快。」`, `「價錢公道，味道實在。」`, ...(home ? [`「沒想到在這裡吃得到家鄉菜。」`] : [])]);
    else if (stars === 3) text = U.pick([`「還行吧。」`, `「${dish}普普通通。」`, matched < 0.5 ? `「不太合我的口味。」` : `「再練練就更好了。」`]);
    else text = U.pick([p.foodWait > 30 ? `「上菜也太慢了！」` : `「${dish}難以下嚥。」`, `「不會再來了。」`, `「這也叫客棧？」`]);
    this.stats.reviews.push({ who: T, stars, text });
  },
  // v161（作者 2026-12-20）：沒吃到就走的客人也留一句評語、一個星等（只給打烊結算顯示，名聲照原本扣法，不另外算）
  //   kind：queue 排隊太久、food 等菜太久、menu 沒有合意（或吃得起）的菜、sold 菜賣完了、full 客滿、close 打烊時還在排隊
  LOST_REV: {
    queue: [1, ['「排了老半天，連個位子都沒等到。」', '「隊伍動都不動，下次不來了。」', '「在門口站到腳痠，最後還是走了。」']],
    food: [1, ['「坐了半天，菜一道都沒上。」', '「點完菜就沒人理了，肚子都餓扁了。」', '「等到茶都涼了，菜還是沒來。」']],
    menu: [2, ['「翻了半天菜單，沒有一道合我的胃口。」', '「看了看價錢，還是去別家吧。」']],
    sold: [2, ['「想吃的菜都賣完了。」', '「菜單上明明有，廚房卻說做不出來了。」', '「大老遠跑來，廚房說沒料了。」']],
    full: [2, ['「客滿了，只好換一家。」', '「一進門就沒有位子了，真可惜。」', '「生意這麼好，連張空桌都沒有。」']],
    close: [2, ['「排到打烊還是沒吃到。」', '「白跑一趟，明天早點來吧。」']],
  },
  lostRev(p, kind) {
    try {
      const d = this.LOST_REV[kind]; if (!d || !this.stats.lostRev) return;
      this.stats.lostRev.push({ who: p.lodger ? p.lodger.name : this.gname(p), stars: d[0], text: U.pick(d[1]), lost: kind });
    } catch (e) { Dbg.err(e, 'v161lostRev'); }
  },

  leave(p, bubble) {
    p.state = 'leaving';
    p.members.forEach((m, k) => {
      if (bubble) { m.bubble = bubble; m.bubbleT = 8; }
      m.path = this.makePath(m.x, m.y, SCENE.spawn.x + k * 6, SCENE.spawn.y);
    });
  },

  remove(p) {
    if (this.speechOn && p.state === 'leaving') InnSnd.cue('in_out');   // v209：客人出門，門輕輕闔上
    p.state = 'gone';
    const i = this.parties.indexOf(p);
    if (i >= 0) this.parties.splice(i, 1);
  },

  // ---------- 夥計 ----------
  updateWorker(w, dt) {
    // v159：還在睡的夥計，時間到了從樓梯（二樓的從二樓樓梯口）走出來，再走回自己的位置
    if (w.late) {
      if (this.t < w.late) return;
      w.late = 0; w.wake159 = true; w.alpha = 0; w.path = []; w.task = null;
      const top = w.floor === 2 && SCENE.stairsTop2;
      w.x = top ? top.x : SCENE.stairs.x; w.y = top ? top.y - 18 : 62;
      if (this.speechOn) InnSnd.cue('in_stairs');
      this.log(`${w.name}睡醒了，下樓來幫忙。`, 'sys');
    }
    if (w.wake159) {
      w.alpha = Math.min(1, (w.alpha || 0) + dt * 0.6); w.y += dt * 2;
      if (w.alpha < 1) return;
      w.wake159 = false; w.alpha = 1;
      const top = w.floor === 2 && SCENE.stairsTop2;
      w.x = top ? top.x : SCENE.stairsFoot.x; w.y = top ? top.y : SCENE.stairsFoot.y;
      w.path = this.makePath(w.x, w.y, w.home.x, w.home.y); w.task = w.job === 'desk' ? null : { type: 'home' };
      return;
    }
    this.move(w, dt);
    if (w.bubbleT > 0) { w.bubbleT -= dt; if (w.bubbleT <= 0) w.bubble = null; }
    if (w.task && w.task.type === 'greet163') { Greet163.tick(this, w, dt); return; }   // v163：掌櫃在門口招呼，有事就回櫃檯
    const walkingHome = w.task && w.task.type === 'home';
    if (w.path.length && !walkingHome) return;
    const task = walkingHome ? null : w.task;
    if (task) {
      switch (task.type) {
        case 'cook':
          task.left -= dt;
          if (!task.snd180) { task.snd180 = 1; if (this.speechOn) InnSnd.cook(task.order.rid); }   // v180：站到灶前才下鍋
          if (task.left <= 0) this.finishCooking(w, task.order);
          return;
        case 'hold': {
          const slot = this.pass.indexOf(null);
          if (slot >= 0) this.placeOnPass(w, task.order, slot);
          return;
        }
        case 'pickup': {
          if (this.lift) this.lift.tray = this.lift.tray.filter(o => !task.orders.includes(o));   // v21：從吊籃取菜
          for (const o of task.orders) { if (this.pass[o.slot] === o) this.pass[o.slot] = null; o.slot = -1; o.state = 'carrying'; }
          w.carry = task.orders.filter(o => o.party.state === 'waitFood');
          if (!w.carry.length) { w.task = null; return; }
          if (w.job === 'waiter') Work147.say(this, w, 'pickup');
          const t = w.carry[0].party.table;
          w.task = { type: 'deliver' };
          w.path = this.makePath(w.x, w.y, t.x + 3, t.y + 14);
          return;
        }
        case 'deliver': {
          // v147：跑堂身法太低或太累，偶爾摔破碗盤，端的菜回廚房重做
          if (w.job === 'waiter' && w.carry.some(o => o.party.state === 'waitFood' && o.state !== 'cancelled') && Work147.oops(this, w)) {
            for (const o of w.carry) if (o.party.state === 'waitFood' && o.state !== 'cancelled') { Dish163.broke(this, o); o.state = 'queued'; o.claimed = false; o.slot = -1; this.kq.unshift(o); }   // v163：碗盤摔破了
            w.carry = []; w.task = null;
            return;
          }
          if (w.carry.length) Work147.say(this, w, 'serve');
          for (const o of w.carry) {
            if (o.party.state === 'waitFood' && o.state !== 'cancelled') {
              o.state = 'served';
              Dish163.served(this, o);   // v163：碗盤跟著桌子
              if (this.speechOn) InnSnd.cue('inn_serve');
              w.done = (w.done || 0) + 1;
              const m = o.party.members[0];
              m.bubble = null;
            }
          }
          w.carry = [];
          w.task = null;
          return;
        }
        case 'clean':
          task.left -= dt;
          if (task.left <= 0) {
            if (!task.oops && (w.job === 'cleaner' || w.job === 'waiter') && Work147.oops(this, w)) { task.oops = true; task.left = 3; if (w.job === 'waiter') Dish163.breakOne(this, task.table); return; }   // v147：打翻水桶（跑堂是摔破碗盤），多收拾一會兒；v163：摔破的碗盤少一個
            Dish163.fromTable(this, task.table);   // v163：收下來的碗盤拿去洗碗台
            if (this.speechOn) InnSnd.cue('inn_clear');
            task.table.dirty = false; task.table.cleanClaim = null;
            Work147.say(this, w, 'cleaned');
            w.done = (w.done || 0) + 1;
            w.task = null;
            this.trySeatQueue();
            // v21：二樓收下來的空盤，放進吊籃等廚師拉下去
            if (this.lift && task.table.x >= SCENE.F2) { w.task = { type: 'plates' }; w.path = this.makePath(w.x, w.y, SCENE.lift2.pick.x + U.randInt(-3, 3), SCENE.lift2.pick.y); }
          }
          return;
        case 'wash': Dish163.work(this, w, task, dt); return;   // v163：洗碗
        case 'plates':
          if (this.lift.plates >= Lift166.cap()) { if (!w.bubble) { w.bubble = 'dots'; w.bubbleT = 3; } return; }   // 籃子滿了：等廚師拉下去
          this.lift.plates++;
          w.task = null;
          return;
        case 'lift': {   // 廚師走到吊籃旁
          const L = this.lift;
          if (task.order && (task.order.state === 'cancelled' || task.order.party.state !== 'waitFood')) task.order = null;
          if (!task.order && !L.plates) { if (L.claim === w) L.claim = null; w.task = null; return; }
          this.liftTidy();
          if (task.order && L.tray.length >= Lift166.tray()) {   // 二樓的托盤還堆著：有空盤就先拉下來，否則等一下
            if (L.plates > 0) w.task = { type: 'pull', order: null, keep: task.order, left: Lift166.pull() / (0.7 + 0.3 * w.fat) };
            return;
          }
          w.task = { type: 'pull', order: task.order, left: Lift166.pull() / (0.7 + 0.3 * w.fat) };
          return;
        }
        case 'pull':
          task.left -= dt;
          if (task.left <= 0) { this.liftSend(w, task.order); if (task.keep) w.task = { type: 'lift', order: task.keep }; }
          return;
        case 'room': {
          if (task.phase === 'go') { task.phase = 'up'; w.alpha = 1; return; }
          if (task.phase === 'up') {
            w.alpha = Math.max(0, w.alpha - dt * 0.6); w.y -= dt * 2;
            if (w.alpha <= 0) {
              task.phase = 'work';
              const bonus = w.job === 'cleaner' ? this.jt.cleaner.room : 0;
              task.left = 9 / ((0.5 + w.attr.str / 80) * w.fat * (1 + bonus));
            }
            return;
          }
          if (task.phase === 'work') {
            if (this.speechOn) InnSnd.cue('in_sweep');
            task.left -= dt;
            if (task.left <= 0) {
              if (G.rooms[task.room]) G.rooms[task.room].dirty = false;
              this.roomClaim[task.room] = null;
              this.stats.roomsCleaned++;
              w.done = (w.done || 0) + 2;
              task.phase = 'down';
            }
            return;
          }
          w.alpha = Math.min(1, w.alpha + dt * 0.6); w.y += dt * 2;
          if (w.alpha >= 1) { w.alpha = 1; w.y = SCENE.stairsFoot.y; w.task = null; }
          return;
        }
      }
    }
    // 閒置（或正走回原位）：找事做
    if (w.job === 'desk') { Greet163.start(this, w); return; }   // v163：櫃檯閒著，偶爾走到門口招呼
    if (this.findWork(w)) return;
    if (walkingHome) { if (!w.path.length) w.task = null; return; }
    if (Math.abs(w.x - w.home.x) > 1 || Math.abs(w.y - w.home.y) > 1) {
      w.path = this.makePath(w.x, w.y, w.home.x, w.home.y);
      w.task = { type: 'home' };
    }
  },

  // 依職位優先順序找工作；有指派到工作則回傳 true
  findWork(w) {
    // 現在真的在做事的人數。看名單長度的話，跑堂還在樓上睡、或全都在二樓待命時，菜做好了會沒有人端
    const n1 = this.upN(this.waiters, 1), n2 = this.upN(this.waiters, 2), nc = this.upN(this.cleaners);
    if (w.job === 'cook') {
      if (this.lift && this.lift.plates >= Lift166.cap() && this.goLift(w, null)) return true;   // v21：吊籃裝滿空盤，先拉下來
      // 沒有跑堂時，出菜台快滿了就先端菜：不然下一道做好放不上去，廚子會站著等空位（hold），客人也等不到菜
      if (!n1 && this.pass.filter(Boolean).length >= this.pass.length - 1 && this.tryDeliver(w)) return true;
      if (this.kq.length && Dish163.ok(this)) { this.startCooking(w); return true; }   // v163：沒有乾淨的碗盤就做不了新的菜
      if (this.lift && this.lift.plates > 0 && this.goLift(w, null)) return true;
      if (!n1 && this.tryDeliver(w)) return true;
      if (!n1 && !nc && this.tryClean(w, n2 ? 1 : 0)) return true;
      if (Dish163.tryWash(this, w)) return true;   // v163：沒事做（或等碗盤）就去洗碗
    } else if (w.job === 'waiter') {
      if (w.floor === 2) return this.tryLift2(w) || this.tryClean(w, 2);   // v21：二樓待命：取吊籃的菜、收二樓的桌子
      if (this.tryDeliver(w)) return true;
      const f1 = n2 ? 1 : 0;   // 樓上有人待命，就只顧一樓
      const dirty = this.tables.filter(t => t.dirty && !t.cleanClaim && (!f1 || t.x < SCENE.F2)).length;
      const freeCl = this.cleaners.filter(c => !c.late && !c.wake159 && !(c.task && c.task.type === 'wash')).length;   // v163：在洗碗的雜役不算，跑堂幫忙收桌
      if ((!freeCl || dirty > freeCl) && this.tryClean(w, f1)) return true;
      if (!this.pass.some(o => o && !o.claimed) && Dish163.tryWash(this, w)) return true;   // v163：沒有雜役時跑堂有空就洗碗
      if (!nc && !this.pass.some(o => o && !o.claimed) && this.tryRoom(w)) return true;
    } else if (w.job === 'cleaner') {
      if (Dish163.low(this) && Dish163.tryWash(this, w)) return true;   // v163：乾淨的碗盤不多了，先洗碗
      if (this.tryClean(w)) return true;
      const ready = this.pass.filter(o => o && !o.claimed).length;
      if (Dish163.on(this) && (ready >= 2 || !n1) && this.tryDeliver(w)) return true;   // v163：多了洗碗，出菜台上積著菜就先幫忙端
      if (Dish163.tryWash(this, w)) return true;
      if (this.tryRoom(w)) return true;
      if ((ready >= 2 || !n1) && this.tryDeliver(w)) return true;
    }
    return false;
  },

  startCooking(w) {
    // 前三張單裡有拿手菜，就先做拿手的
    let idx = 0;
    for (let i = 0; i < Math.min(3, this.kq.length); i++) if (State.specMatch(w.id, this.kq[i].rid) > 0) { idx = i; break; }
    idx = Dish163.pick(this, idx);   // v163：沒有乾淨的碗盤時，先做已經拿過碗盤的（重做的菜）
    const o = this.kq.splice(idx, 1)[0];
    Dish163.take(this, o);
    const r = RECIPE[o.rid];
    const catBonus = this.tool.cat[r.cat] || 0;
    const sm = State.specMatch(w.id, o.rid);
    o.spec = sm;
    if (sm) { w.bubble = 'star'; w.bubbleT = 4; this.stats.specCooked++; }
    const speedF = (0.55 + w.attr.cook / 90) * (1 + this.tool.speed) * w.fat * (1 + 0.3 * sm);
    o.state = 'cooking';
    w.task = { type: 'cook', order: o, left: r.time * (1 - catBonus) / speedF, total: r.time * (1 - catBonus) / speedF };
    if (w.x !== w.home.x || w.y !== w.home.y) w.path = this.makePath(w.x, w.y, w.home.x, w.home.y);
  },

  finishCooking(w, o) {
    // v147：廚藝太低或太累，偶爾炒焦，這道菜重做（客人已經走了就不做了）
    if (Work147.oops(this, w)) {
      w.task = null;
      if (o.state !== 'cancelled' && o.party.state === 'waitFood') { o.state = 'queued'; o.spec = 0; this.kq.unshift(o); }
      return;
    }
    const r = RECIPE[o.rid], rec = G.recipes[o.rid];
    let q = 22 + w.attr.cook * 0.45 + (rec ? rec.mastery : 0) * 0.18 + this.tool.quality + r.tier * 3 + (o.spec || 0) * 8 + U.rand(-6, 6);
    const dif = r.diff || r.tier, need = 18 + dif * 12;   // v13：難易度——廚藝不到這道菜的要求，品質打折
    if (w.attr.cook < need) q -= (need - w.attr.cook) * 0.5;
    if (o.fresh) q += FARM.freshQ;   // v19：新鮮食材
    q *= 0.85 + 0.15 * w.fat;
    o.quality = U.clamp(q, 1, 100);
    const mg = [1.4, 1.2, 1, 0.85, 0.7][dif - 1] || 1;   // 越簡單的菜熟練度漲得越快
    if (rec) { rec.mastery = Math.min(100, rec.mastery + (0.5 + (o.spec || 0) * 0.25) * mg); rec.cooked++; }
    w.done = (w.done || 0) + 1;
    this.stats.dishCount[o.rid] = (this.stats.dishCount[o.rid] || 0) + 1;
    if (o.state === 'cancelled' || o.party.state !== 'waitFood') { w.task = null; return; }
    if (this.useLift && this.upN(this.waiters2) && o.party.table && o.party.table.x >= SCENE.F2) { this.goLift(w, o); return; }   // v21：二樓的菜放進吊籃（二樓的人還沒下床就放出菜台，由一樓的人端上去）
    Work147.say(this, w, 'cooked');
    const slot = this.pass.indexOf(null);
    if (slot < 0) { w.task = { type: 'hold', order: o }; return; }
    this.placeOnPass(w, o, slot);
  },

  placeOnPass(w, o, slot) {
    o.state = 'ready'; o.slot = slot; o.claimed = false;
    this.pass[slot] = o;
    w.task = null;
    if (this.speechOn) InnSnd.cue('inn_plate');
  },

  tryDeliver(w) {
    const ready = this.pass.filter(o => o && !o.claimed && o.party.state === 'waitFood');
    // 清掉已取消的
    this.pass.forEach((o, i) => { if (o && (o.state === 'cancelled' || o.party.state !== 'waitFood')) this.pass[i] = null; });
    if (!ready.length) return false;
    const cap = 2 + (w.job === 'waiter' ? this.jt.waiter.carry : 0);
    const first = ready[0];
    const take = [first, ...ready.filter(o => o !== first && o.party === first.party).slice(0, cap - 1)];
    take.forEach(o => o.claimed = true);
    const slot = SCENE.passAt(first.slot, this.pass.length);
    w.task = { type: 'pickup', orders: take };
    const px = w.x > 244 ? 252 : SCENE.pickup.x;
    w.path = this.makePath(w.x, w.y, px, slot.y);
    return true;
  },

  // ---------- v21：拉繩吊籃 ----------
  goLift(w, o) {
    const L = this.lift;
    if (!o) { if (L.claim && L.claim !== w) return false; L.claim = w; }
    w.task = { type: 'lift', order: o };
    w.path = this.makePath(w.x, w.y, SCENE.lift1.pick.x, SCENE.lift1.pick.y);
    return true;
  },
  liftTidy() { const L = this.lift; if (L) L.tray = L.tray.filter(o => o.state !== 'cancelled' && o.party.state === 'waitFood'); },
  liftSend(w, o) {
    const L = this.lift, n = L.plates;
    if (o) { o.state = 'ready'; o.lift = true; o.claimed = false; o.slot = -1; o.readyAt = this.t + Lift166.travel(); L.tray.push(o); this.stats.liftUp++; }
    if (n) { L.plates = 0; this.stats.liftDown += n; L.down1 = n; L.down1T = 8; Dish163.liftDown(this); }   // v163：二樓的碗盤送到洗碗台
    L.anim = { t: 0, dur: Lift166.travel(), up: !!o };
    if (this.speechOn) InnSnd.cue('inn_lift');
    if (L.claim === w) L.claim = null;
    w.done = (w.done || 0) + (n ? 1 : 0);
    w.task = null;
  },
  tryLift2(w) {
    const L = this.lift; if (!L) return false;
    this.liftTidy();
    const ready = L.tray.filter(o => !o.claimed && (o.readyAt || 0) <= this.t);
    if (!ready.length) return false;
    const cap = 2 + this.jt.waiter.carry, first = ready[0];
    const take = [first, ...ready.filter(o => o !== first && o.party === first.party).slice(0, cap - 1)];
    take.forEach(o => o.claimed = true);
    w.task = { type: 'pickup', orders: take };
    w.path = this.makePath(w.x, w.y, SCENE.lift2.pick.x + U.randInt(-2, 2), SCENE.lift2.pick.y);
    return true;
  },

  // floor：0 哪裡都收、1 只收一樓、2 只收二樓
  tryClean(w, floor = 0) {
    const t = this.tables.find(t => t.dirty && !t.cleanClaim && (!floor || (floor === 2) === (t.x >= SCENE.F2)));
    if (!t) return false;
    t.cleanClaim = w;
    const base = w.job === 'cleaner' ? 3.5 / (1 + this.jt.cleaner.clean) : 5.5;
    w.task = { type: 'clean', table: t, left: base / ((0.5 + w.attr.str / 80) * w.fat) };
    w.path = this.makePath(w.x, w.y, t.x - 4, t.y + 14);
    return true;
  },

  tryRoom(w) {
    const i = G.rooms.findIndex((r, idx) => r.dirty && !r.occ && !this.roomClaim[idx]);
    if (i < 0) return false;
    this.roomClaim[i] = w;
    w.task = { type: 'room', room: i, phase: 'go' };
    w.path = this.makePath(w.x, w.y, SCENE.stairsFoot.x + 6, SCENE.stairsFoot.y);
    return true;
  },

  // ---------- 移動 ----------
  makePath(x0, y0, x1, y1) {
    // v20：二樓（x ≥ F2）——上下樓都走樓梯，走到樓梯頂再「瞬移」到另一層的樓梯口
    const F2 = SCENE.F2, a2 = x0 >= F2, b2 = x1 >= F2;
    if (a2 || b2) {
      const top = SCENE.stairsTop2, ft = SCENE.stairsFoot, st = SCENE.stairs;
      if (a2 && b2) {
        const lx0 = x0 - F2, lx1 = x1 - F2;
        if (Math.abs(lx1 - lx0) < 3) return [{ x: x1, y: y1 }];
        let best = SCENE.lanes2[0], bd = 1e9;
        for (const ly of SCENE.lanes2) { const d = Math.abs(y0 - ly) + Math.abs(y1 - ly); if (d < bd) { bd = d; best = ly; } }
        return [{ x: x0, y: best }, { x: x1, y: best }, { x: x1, y: y1 }];
      }
      if (b2) return [...this.makePath(x0, y0, ft.x, ft.y), { x: st.x, y: st.y }, { x: top.x, y: top.y, tp: true }, ...this.makePath(top.x, top.y, x1, y1)];
      return [...this.makePath(x0, y0, top.x, top.y), { x: st.x, y: st.y, tp: true }, { x: ft.x, y: ft.y }, ...this.makePath(ft.x, ft.y, x1, y1)];
    }
    const inK0 = x0 > 244, inK1 = x1 > 244;
    const exitY = 166;
    if (inK0 && !inK1) return [{ x: x0, y: exitY }, { x: 250, y: exitY }, ...this.makePath(228, exitY, x1, y1)];
    if (!inK0 && inK1) return [...this.makePath(x0, y0, 228, exitY), { x: 250, y: exitY }, { x: x1, y: exitY }, { x: x1, y: y1 }];
    if (inK0 && inK1) return [{ x: x0, y: y1 }, { x: x1, y: y1 }];
    if (Math.abs(x1 - x0) < 3) return [{ x: x1, y: y1 }];
    let best = SCENE.lanes[0], bd = 1e9;
    for (const ly of SCENE.lanes) { const d = Math.abs(y0 - ly) + Math.abs(y1 - ly); if (d < bd) { bd = d; best = ly; } }
    return [{ x: x0, y: best }, { x: x1, y: best }, { x: x1, y: y1 }];
  },

  move(e, dt) {
    e.moving = false;
    let budget = e.speed * dt;
    while (budget > 0 && e.path.length) {
      const tg = e.path[0];
      if (tg.tp) { e.x = tg.x; e.y = tg.y; e.path.shift(); continue; }   // v20：上下樓
      const dx = tg.x - e.x, dy = tg.y - e.y;
      const d = Math.hypot(dx, dy);
      if (d <= budget) { e.x = tg.x; e.y = tg.y; e.path.shift(); budget -= d; }
      else { e.x += dx / d * budget; e.y += dy / d * budget; budget = 0; }
      e.moving = true;
    }
    if (e.moving) e.phase += dt * 1.2;
  },

  addFloater(x, y, text, color) { this.floaters.push({ x, y, text, color, life: 10 }); },

  // ---------- 事件 ----------
  // v159：LIFE 的醒來時間在開門以後（早上還在睡）的人，醒來 30 分才上工；回傳那個時刻（一天中的分鐘），照常上工回傳 0
  lateOf(id) {
    const L = typeof LIFE !== 'undefined' ? LIFE[id] : null, s = L && L.sleep;
    if (!s || !(s[1] < 14)) return 0;
    const t = s[1] * 60 + 30;
    return t > OPEN_MIN ? t : 0;
  },
  // v159：櫃檯的人已經下樓了才算有人顧櫃檯
  deskHere() { const d = this.desk; return d && !d.late && !d.wake159 ? d : null; },
  // 名單裡已經下樓上工的有幾個人（早上還在睡、正從樓梯走下來的不算）；fl：1、2 只算在一樓、二樓的
  upN(L, fl) { let n = 0; for (const w of L) if (!w.late && !w.wake159 && (!fl || (w.floor === 2 ? 2 : 1) === fl)) n++; return n; },
  triggerEvent() {
    const ctx = this.eventCtx();
    // 最近出過的事件比較不容易再出（v52、v230 這兩批自己有記，不用再記一次）
    const own = (e) => e.v52 || e.v230;
    const pool = BUSINESS_EVENTS.filter(e => !e.cond || e.cond(ctx)).map(e => [e, e.weight * (own(e) ? 1 : Explore.evRest('biz:' + e.id))]).filter(p => p[1] > 0);
    if (!pool.length) return;
    const def = U.weighted(pool);
    if (!own(def)) Explore.evMark('biz:' + def.id);
    const ev = def.make(ctx), tx = (t, who) => (def.v52 || def.v230 ? t : Gender.tx(t, who));   // v235：照主角的性別換稱呼（v52、v230 這兩批自己換過了）
    this.event = Object.assign({}, ev, { title: tx(ev.title), text: tx(ev.text), choices: ev.choices.map((c) => Object.assign({}, c, { text: tx(c.text, 'player'), fn: () => tx(c.fn()) })) });
    this.paused = true;
    if (typeof UI !== 'undefined') UI.showBusinessEvent(this.event, (resultText, title) => {
      this.stats.events.push({ title: this.event.title, result: resultText });
      this.log(`【${this.event.title}】${resultText}`, 'sys');
      this.paused = false;
    });
  },

  eventCtx() {
    const self = this;
    return {
      G,
      rep(n) { self.stats.repDelta += n; },
      money(n) { const d = Math.max(-G.money, n); G.money += d; self.stats.eventMoney += d; },   // 錢不會扣到負的（v52events 也一樣）
      allSat(n) { self.parties.forEach(p => { if (p.table) p.penalty -= n; }); },
      bestFloor(attr) { return self.workers.reduce((m, w) => (w.late || w.wake159 ? m : Math.max(m, w.attr[attr])), 0); },   // 早上還在睡的人不算在場
      bestFloorWorker(attr, skip) { let b = null; self.workers.forEach(w => { if (w.id !== skip && !w.late && !w.wake159 && (!b || w.attr[attr] > b.attr[attr])) b = w; }); return b ? b.name : '夥計'; },
      hasDesk() { return !!self.deskHere(); },
      boost() {
        self.boosted = true;
        const extra = Math.max(2, Math.round(self.arrivals.length * 0.3));
        for (let i = 0; i < extra; i++) self.arrivals.push({ t: self.sampleArrival(Math.min(self.t + 5, CLOSE_MIN - 40), CLOSE_MIN - 30) });
        self.arrivals.sort((a, b) => a.t - b.t);
        self.parties.forEach(p => p.patience *= 1.2);
      },
      // 2026-12-18：客人說菜單上的都吃膩了，所以只挑今天菜單上沒有的菜（原本會挑到菜單上就有的）
      findCookable(tag) {
        const menu = Array.isArray(G.menu) ? G.menu : [];
        const list = Object.keys(G.recipes).filter(id => RECIPE[id] && RECIPE[id].tags.includes(tag) && !menu.includes(id) && State.canMake(id));
        list.sort((a, b) => RECIPE[b].price - RECIPE[a].price);
        return list.length ? RECIPE[list[0]] : null;
      },
      consume(r) { State.consume(r.id); },
      loseMeat() {
        const k = ['fish', 'pork', 'chicken'].filter(k => State.free(k) > 0);   // v228：留給晚上的收得好好的，貓叼不到
        const id = U.pick(k);
        const n = Math.min(State.free(id), U.randInt(1, 2));
        G.stock[id] -= n;
        return `${INGREDIENTS[id].name}×${n}`;
      },
      spawnCritic() { self.arrivals.push({ t: Math.min(self.t + U.randInt(10, 60), CLOSE_MIN - 20), type: 'critic', size: 1 }); self.arrivals.sort((a, b) => a.t - b.t); },
      spawnParty(n) { self.arrivals.push({ t: self.t + 5, size: n }); self.arrivals.sort((a, b) => a.t - b.t); },
      dirtyAll() { self.tables.forEach(t => { if (!t.party) t.dirty = true; }); },
    };
  },

  // ---------- 結束 ----------
  finish() {
    if (this.finished) return;
    this.finished = true;
    this.active = false;
    if (this.speechOn) InnSnd.cue('inn_close');   // v180：上門板打烊
    // 保險：還沒結算的退房一併結算
    for (const l of this.checkoutList) this.finishCheckout(l);
    for (const l of G.lodgers.filter(x => x.checkout)) { State.removeLodger(l, true); this.finishCheckout(l); }
    this.workers.forEach(w => { w.alpha = 1; });
    const s = this.stats;
    // 每個人今天的工作量（經營經驗用）；櫃檯：結帳與入住
    s.work = {};
    const desks = this.workers.filter(w => w.job === 'desk');
    for (const w of this.workers) s.work[w.id] = (w.done || 0) + (w.job === 'desk' ? Math.round((s.served * 0.6 + s.lodgeIn * 2) / Math.max(1, desks.length)) : 0);
    s.repDelta = Math.round(s.repDelta);
    const total = s.stars.reduce((a, b) => a + b, 0);
    s.avgStars = total ? s.stars.reduce((a, n, i) => a + n * i, 0) / total : 0;
    const co = s.checkouts.length;
    s.avgLodgeStars = co ? s.checkouts.reduce((a, c) => a + c.stars, 0) / co : 0;
    Word162.record(s);   // v162：今天沒吃到就走的客人太多，隔天街坊傳閒話（inn-06 的 v162guest）
    if (typeof Game !== 'undefined') Game.endBusiness(s);
  },

  // ---------- 繪製 ----------
  draw(g, opts = {}) {
    const live = !opts.idleWorkers && (this.active || this.finished);
    const min = opts.min != null ? opts.min : this.t;
    const decor = G.decor;
    const fire = [false, false, false];
    if (live) this.cooks.forEach(w => { if (w.task && w.task.type === 'cook') fire[w.stove] = true; });
    // v20：畫面可以切到二樓（二樓的人和桌子座標都是 x + F2）
    // v213：客棧四級以前沒有二樓雅座，可是樓上還是有客房；劇情演到樓上時（opts.up2）照樣畫樓上
    const F2 = SCENE.F2, v2 = !!(typeof UI !== 'undefined' && UI.floor2 && (State.has2F() || opts.up2));
    if (v2) drawInnUpstairs(g, { level: G.innLevel, decor, min, season: State.season(), weather: G.weather, busy: live && this.parties.length > 2, live: live && !!this.lift });
    else drawInnBackground(g, { level: G.innLevel, decor, min, season: State.season(), weather: G.weather, stoveFire: fire, lodgers: (G.lodgers || []).length, busy: live && this.parties.length > 2, live: live && !!this.lift });
    if (live && this.lift && typeof drawLiftBasket === 'function') this.drawLift(g, v2);   // v16：二樓迴廊有住客時亮燈

    // 出菜口上的菜
    if (live && !v2) {
      this.pass.forEach((o, i) => { if (!o) return; const p = SCENE.passAt(i, this.pass.length); g.drawImage(iconCanvas(o.rid), p.x - 4, p.y - 6); });
    }

    const sl = SCENE.slots ? SCENE.slots(G.innLevel) : SCENE.tableSlots;
    const tables0 = live ? this.tables : State.level().tables.map((seats, i) => ({ x: sl[i].x, y: sl[i].y, seats, dirty: false }));
    const tables = tables0.filter(t => (t.x >= F2) === v2);
    // v214：每張凳子照自己的前後畫，桌子後面那一排的人就會坐在凳子前面、桌子後面（下半身自然藏在桌面後）
    const items = [], stoolLv = SCENE.lux || 1;
    for (const t of tables) {
      items.push({ y: t.y, draw: () => drawTable(g, t, true) });
      for (let k = 0; k < t.seats; k++) {
        const q = this.seatPos(t, k);
        if (q) items.push({ y: q.y - 0.5, draw: () => Inn201.stool(g, q.x - 3, q.y - (t.seats <= 4 && k >= 2 ? 3 : 2), stoolLv) });
      }
    }
    if (decor.plant) for (const p of Plant159.spots(v2)) items.push({ y: p.y, draw: () => Plant159.draw(g, p.x, p.y, DecorLv.lvOf(decor.plant, 'plant')) });   // v159：盆景跟人、桌子一起排前後
    for (const it of Stage.items(g, v2)) items.push(it);   // v159：表演台也一起排前後
    if (!v2) {   // v160：一樓的櫃檯、屏風也一起排前後（站在後面的人被擋住，sprites.js 的 drawInnCounter／drawInnScreen）
      items.push({ y: 170, draw: () => drawInnCounter(g, G.innLevel, min) });
      items.push({ y: 162, draw: () => drawSink163(g, DecorLv.lvOf(decor.sink, 'sink'), live ? this.dish : null, live && this.dish && this.dish.washer && !this.dish.washer.path.length, min) });   // v163：洗碗台（art-08，y 162 讓站在 y 163 的洗碗人手臂自然探進水槽）
      if (decor.screen) items.push({ y: 106, draw: () => drawInnScreen(g, min) });
    }
    const ents0 = [];
    if (live) {
      this.parties.forEach(p => p.members.forEach(m => ents0.push(m)));
      this.workers.forEach(w => ents0.push(w));
    } else if (opts.idleWorkers) {
      ents0.push(...opts.idleWorkers);
    }
    const ents = ents0.filter(e => (e.x >= F2) === v2);
    ents.forEach(e => items.push({ y: Seat214.z(e), draw: () => this.drawEntity(g, e, min) }));   // v214：坐在桌子後面那一排的人，畫在凳子前面
    items.sort((a, b) => a.y - b.y);
    if (v2) { g.save(); g.translate(-F2, 0); }
    try {   // 中途出錯也要把二樓的平移還原
    items.forEach(it => it.draw());

    // 灶上蒸氣與進度條
    if (live && this.active && !v2) {
      this.cooks.forEach(w => {
        if (!w.task || w.task.type !== 'cook') return;
        const s = SCENE.stoves[w.stove];
        const ph = Math.floor(ANIM.t * 5) % 6, sw = ANIM.t * 1.5;   // v42：蒸氣用現實時間
        g.fillStyle = 'rgba(255,255,255,0.6)';
        g.fillRect(s.x - 2 + Math.round(Math.sin(sw) * 2), s.y - 10 - ph, 2, 2);
        g.fillRect(s.x + 3 + Math.round(Math.cos(sw) * 2), s.y - 13 - ((ph + 3) % 6), 2, 2);
        const pr = 1 - w.task.left / w.task.total;
        g.fillStyle = '#1a1010'; g.fillRect(w.x - 7, w.y - 24, 14, 3);
        g.fillStyle = w.task.order.spec ? '#80e070' : '#f0c040'; g.fillRect(w.x - 6, w.y - 23, Math.round(12 * pr), 1);
      });
    }
    if (live && this.active) {
      this.workers.forEach(w => {
        if ((w.x >= F2) !== v2) return;
        if (w.task && w.task.type === 'clean' && !w.path.length) {
          g.fillStyle = '#ffffff';
          if (Math.floor(ANIM.t * 4) % 2) g.fillRect(w.x + 5, w.y - 10, 1, 1); else g.fillRect(w.x - 6, w.y - 12, 1, 1);
        }
      });
    }
    } finally { if (v2) g.restore(); }
    if (!v2) drawLanterns(g, decor, min);   // 二樓的燈畫在 drawInnUpstairs 裡
    drawAmbient(g, min);
    // 泡泡與飄字（二樓的也在平移後的座標畫）
    if (v2) { g.save(); g.translate(-F2, 0); }
    try {
      if (live) Work147.draw(g, v2);   // v147：炒焦、摔破碗盤這類的動畫
      for (const e of ents) if (e.bubble && (e.alpha == null || e.alpha > 0.3) && !(e.icOff && performance.now() - e.icOff < 150)) this.drawBubble(g, e);   // v213：icOff＝被說話的泡泡蓋住了，先不畫（ui.js 的 syncSpeech）
      if (live) for (const f of this.floaters) {
        if ((f.x >= F2) !== v2) continue;
        const w = miniTextWidth(f.text);
        drawMiniText(g, f.text, Math.round(f.x - w / 2), Math.round(f.y), f.color);
      }
    } finally { if (v2) g.restore(); }
  },

  // v21：吊籃——送菜上樓時一樓的籃子往上升、二樓的籃子從地板口冒上來
  drawLift(g, v2) {
    const L = this.lift, a = L.anim, p = a ? a.t / a.dur : 1;
    if (v2) {
      const dishes = L.tray.length;
      const y = a ? 64 - 12 * p : 52;
      drawLiftBasket(g, SCENE.lift2.x - SCENE.F2, Math.round(y), dishes, L.plates);
    } else {
      const y = a && p < 0.8 ? 52 - 64 * (p / 0.8) : 52;
      drawLiftBasket(g, SCENE.lift1.x, Math.round(y), 0, a && !a.up && p < 0.8 ? 0 : L.down1);
    }
  },

  drawEntity(g, e, min) {
    if (e.alpha != null && e.alpha <= 0) return;
    const spr = getCharSprite(e.look, e.id);
    // 4 拍左右交替走路（idle → 左腳 → idle → 右腳），流暢不跛腳；吃飯時雙腳穩踩原地、僅上身與頭微微點頭咀嚼
    const off = e.phase0 != null ? e.phase0 : (e.phase0 = Math.random() * 10);
    const rate = (this.speed || 1) >= 2 ? 7.2 : 5.2;
    const beat = (ANIM.t + off) * rate, phase = Math.floor(beat) % 4;
    // v191：客人站著、坐著等、吃飯都有自己的小動作
    if (e.party && !e.moving && !(e.carry && e.carry.length) && Move191.guest(g, e)) return;
    if (Seat214.cur && Idle55.draw(g, e, 'still', ANIM.t + off)) return;   // v214：坐著的人，腿另外畫
    let img = spr.idle;
    let bob = 0;
    if (e.moving) {
      if (phase === 1) { img = spr.walk; bob = 1; }
      else if (phase === 3) { img = spr.walk2 || spr.walk; bob = 1; }
    }
    const eating = !!(e.party && e.party.state === 'eating');
    if (e.alpha != null && e.alpha < 1) g.globalAlpha = Math.max(0, e.alpha);
    const rx = Math.round(e.x), ry = Math.round(e.y);
    // 影子（look.noshade：拾光腳邊沒有影子）
    if (!e.look.noshade) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(rx - 4, ry - 1, 8, 2); }
    if (eating && !e.moving) {
      const chew = Math.floor((ANIM.t + off) * 2.2) % 2;
      const sx = rx - 6, sy = ry - 18;
      g.drawImage(spr.idle, 0, 16, 12, 2, sx, sy + 16, 12, 2);
      g.drawImage(spr.idle, 0, 10, 12, 6, sx, sy + 10, 12, 6);
      g.drawImage(spr.idle, 0, 0, 12, 10, sx, sy + chew, 12, 10);
    } else if (e.moving) Move191.innWalk(g, e, img, rx - 6, ry - 18 - bob, beat);   // v191：抬腳、衣髮往後飄
    else g.drawImage(img, rx - 6, ry - 18 - bob);
    g.globalAlpha = 1;
    // 端菜
    if (e.carry && e.carry.length) {
      e.carry.forEach((o, i) => g.drawImage(iconCanvas(o.rid), Math.round(e.x - 4 + i * 5 - (e.carry.length - 1) * 2), Math.round(e.y - 27 - bob)));
    }
  },

  drawBubble(g, e) {
    const x = Math.round(e.x), y = Math.round(e.y - 30);
    const isDish = e.bubble.startsWith('dish:');
    const key = isDish ? e.bubble.slice(5) : e.bubble;
    const ic = iconCanvas(key);
    const w = ic.width + 4, h = ic.height + 4;
    const left = x - Math.floor(w / 2);
    g.fillStyle = '#2a1a14'; g.fillRect(left - 1, y - 1, w + 2, h + 2);
    g.fillStyle = '#fffaf0'; g.fillRect(left, y, w, h);
    g.fillStyle = '#2a1a14'; g.fillRect(x - 1, y + h + 1, 2, 1);
    g.drawImage(ic, left + 2, y + 2);
  },
};
