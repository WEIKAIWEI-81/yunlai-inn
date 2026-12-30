// 用途：節慶包場委託與當天的結算
// ============================================================
//  v9：節慶包場委託
//  特定節日、客棧到了一定等級，會有人在三天前上門委託包場。
//  接下：當天只招待包場的客人（一輪一輪坐滿所有桌子），不按菜收錢，打烊後一次結清。
//        達標拿全額酬金＋名聲；沒達標只拿三成，名聲大跌。不接也沒關係。
// ============================================================

const BQ_WAVES = {
  2: [11 * 60, 17 * 60],
  3: [10 * 60 + 30, 14 * 60, 17 * 60 + 30],
  4: [10 * 60, 12 * 60 + 30, 15 * 60, 17 * 60 + 30],
};
const BQ_LOOK = (hair, style, cloth, acc) => ({ hair, style, cloth, acc });
const BANQUETS = [
  { id: 'shangsi', m: 3, d: 3, lv: 2, name: '周員外的踏青宴', guest: '踏青賓客', likes: ['清', '鮮'], waves: 2, patience: 80,
    homes: { '雲澤': 2, '煙水': 1, '家常': 1 },
    req: [{ cat: '湯羹', n: 1 }, { tag: '清', n: 2 }], served: 0.85, stars: 3.4, pay: 2500, rep: 80, fail: -150,
    host: { name: '周員外', look: { skin: '#efc39f', hair: '#2b2230', style: ['scholarcap', 'beard'], cloth: '#7a5a3a', clothS: '#5a3a20', accent: '#c8a050', pants: '#3a2a20' } },
    look: BQ_LOOK(['#2b2230', '#3b2a22'], [['scholarcap'], ['long', 'flower'], ['bun']], ['#a8d0b0', '#e0c8d8', '#c8d8e8'], '#3a3a50'),
    offer: ['三月初三是上巳節，周某想帶上一家老小，再叫些親朋好友，來貴店吃一頓踏青宴。', '我們人多，怕擠到別的客人，乾脆把整間店包下來。掌櫃的，你看怎麼樣？'] },
  { id: 'duanwu', m: 5, d: 5, lv: 3, name: '龍舟會慶功宴', guest: '龍舟健兒', likes: ['香', '辣'], waves: 3, patience: 70,
    homes: { '赤霞': 2, '烈陽': 1, '家常': 2 },
    req: [{ cat: '點心', n: 1 }, { tag: '香', n: 2 }], served: 0.88, stars: 3.5, pay: 4500, rep: 100, fail: -220,
    host: { name: '陳會首', look: { skin: '#d39a72', hair: '#2b2230', style: ['headband'], cloth: '#c83a2a', clothS: '#a02a1a', accent: '#f0c060', pants: '#2a2a2a' } },
    look: BQ_LOOK(['#2b2230'], [['headband'], ['short'], ['ponytail', 'headband']], ['#c83a2a', '#3a6ab0', '#e0a030'], '#f0c060'),
    offer: ['端午那天划完龍舟，我們兄弟要大吃一頓！總共三輪人馬，個個都是餓鬼投胎。', '掌櫃的，敢不敢把店包給我們龍舟會？'] },
  { id: 'qixi', m: 7, d: 7, lv: 3, name: '許家喜宴', guest: '喜宴賓客', likes: ['甜', '鮮'], waves: 3, patience: 75,
    homes: { '煙水': 2, '南溟': 1, '雲澤': 1 },
    req: [{ cat: '甜品', n: 1 }, { cat: '湯羹', n: 1 }, { tag: '甜', n: 2 }], served: 0.9, stars: 3.7, pay: 7000, rep: 150, fail: -300,
    host: { name: '許老闆', look: { skin: '#efc39f', hair: '#4a3a30', style: ['topknot'], cloth: '#a03a4a', clothS: '#802a3a', accent: '#f0d060', pants: '#3a2a20' } },
    look: BQ_LOOK(['#2b2230', '#3b2a22'], [['long', 'flower'], ['bun', 'flower'], ['topknot']], ['#e05060', '#f0a0b0', '#c84050'], '#f0d060'),
    offer: ['小女七夕出嫁，想在貴店擺喜宴。', '一輩子就這麼一次，酒菜和排場都不能馬虎。千萬不要讓賓客餓著肚子等！'] },
  { id: 'zhongqiu', m: 8, d: 10, lv: 4, name: '縣太爺的賞月宴', guest: '官府貴客', likes: ['醇', '甜'], waves: 3, patience: 65,
    homes: { '煙水': 2, '雲澤': 1, '鼎嶽': 1 },
    req: [{ cat: '甜品', n: 1 }, { cat: '茶酒', n: 1 }, { tier: 4, n: 1 }], served: 0.9, stars: 3.8, pay: 10000, rep: 200, fail: -400,
    host: { name: '縣衙師爺', look: { skin: '#e8c0a0', hair: '#2b2230', style: ['scholarcap', 'beard'], cloth: '#3a4a7a', clothS: '#2a3a5a', accent: '#c8a050', pants: '#2a2a3a' } },
    look: BQ_LOOK(['#2b2230', '#c8c4bc'], [['scholarcap', 'beard'], ['hat'], ['bun', 'flower']], ['#3a4a7a', '#7a3a2a', '#a07a2a'], '#c8a050'),
    offer: ['中秋那天，縣太爺要宴請城裡的士紳，從白天一路吃到晚上賞月。大人點名就要「雲來客棧」。', '來的都是有頭有臉的人物。辦好了，大人面上有光；要是辦砸了……後果你自己想想。'] },
  { id: 'chongyang', m: 9, d: 9, lv: 3, name: '王老太爺九十壽宴', guest: '壽宴長輩', likes: ['補', '清'], waves: 3, patience: 85,
    homes: { '家常': 2, '蒼嶺': 1, '雲澤': 1 },
    req: [{ cat: '蒸燉', n: 1 }, { tag: '補', n: 2 }], served: 0.9, stars: 3.6, pay: 6000, rep: 150, fail: -300,
    host: { name: '王家大少爺', look: { skin: '#efc39f', hair: '#2b2230', style: ['topknot'], cloth: '#8a6a2a', clothS: '#6a4a1a', accent: '#c83a2a', pants: '#3a2a20' } },
    look: BQ_LOOK(['#c8c4bc', '#e8e4dc'], [['bun'], ['bun', 'beard'], ['short']], ['#8a6a2a', '#7a3a3a', '#5a6a8a'], '#c83a2a'),
    offer: ['重陽節是家父九十大壽，全鎮的長輩都要來祝壽。', '老人家牙口不好，脾胃也弱，菜要軟、要補。拜託掌櫃的了。'] },
  { id: 'laba', m: 12, d: 8, lv: 5, name: '武林大會群英宴', guest: '江湖豪客', likes: ['辣', '醇', '補'], waves: 4, patience: 60,
    homes: { '烈陽': 2, '沙海': 2, '鼎嶽': 1, '赤霞': 1 },
    req: [{ cat: '燒烤', n: 1 }, { tag: '辣', n: 2 }, { tier: 4, n: 2 }], served: 0.92, stars: 3.9, pay: 16000, rep: 260, fail: -600,
    host: { name: '武林盟的使者', look: { skin: '#d39a72', hair: '#2b2230', style: ['ponytail', 'headband'], cloth: '#2a2a2a', clothS: '#1a1a1a', accent: '#c83a2a', pants: '#1a1a1a' } },
    look: BQ_LOOK(['#2b2230', '#5a3a28', '#c8c4bc'], [['hat'], ['ponytail', 'headband'], ['bald'], ['short']], ['#3a3a3a', '#5a3a3a', '#3a4a5a', '#7a2a2a'], '#b8a070'),
    offer: ['臘八那天，武林大會在桃溪鎮散會。盟主有令，群英宴就辦在天下有名的「雲來客棧」。', '總共四輪人馬，全是走南闖北的豪客，脾氣大，嘴巴又挑。要是辦砸了，整個江湖都會知道。'] },
];
for (const b of BANQUETS) {
  GUEST_TYPES['bq_' + b.id] = { name: b.guest, budget: [70, 340], likes: b.likes, patience: b.patience, lodge: 0, weight: 0, minRep: 0, bq: true, homes: b.homes, look: b.look };
}

const Banquet = {
  st() { return G.banquets || (G.banquets = {}); },
  dayOf(b) { return SD(b.m, b.d); },
  // 今天要辦的包場（已接下、還沒辦）
  today() { const b = BANQUETS.find(x => Banquet.dayOf(x) === G.day); if (!b) return null; const s = Banquet.st()[b.id]; return s && s.acc && !s.res ? b : null; },
  next() { return BANQUETS.find(b => { const s = Banquet.st()[b.id]; return s && s.acc && !s.res && Banquet.dayOf(b) > G.day; }) || null; },
  reqText(r) { return r.cat ? `${r.cat} ${r.n} 道` : r.tag ? `「${r.tag}」味 ${r.n} 道` : `${r.tier} 品以上的菜 ${r.n} 道`; },
  // 菜單（有食材的菜）合不合包場要求
  reqCheck(b, menu = G.menu) {
    const ok = menu.filter(id => RECIPE[id] && G.recipes[id] && State.servings(id) > 0);
    return b.req.map(r => {
      const n = ok.filter(id => { const R = RECIPE[id]; return r.cat ? R.cat === r.cat : r.tag ? R.tags.includes(r.tag) : R.tier >= r.tier; }).length;
      return { text: Banquet.reqText(r), ok: n >= r.n, n, need: r.n };
    });
  },
  terms(b) {
    const seats = INN_LEVELS[G.innLevel].tables.length;
    return `全天只招待${b.guest}：共 ${b.waves} 輪，每輪坐滿全部 ${seats} 張桌子。菜單要有：${b.req.map(Banquet.reqText).join('、')}（要有食材）。` +
      `至少 ${Math.round(b.served * 100)}% 的客人吃完、平均 ${b.stars} 星以上。成功：酬金 ${U.n(b.pay)} 文、名聲 +${b.rep}；只差一點點：拿六成、名聲不變；失敗：只拿三成、名聲 ${b.fail}。`;
  },
  // 營業準備頁的提示
  prepNotes() {
    const out = [], b = Banquet.today();
    if (b) {
      const rc = Banquet.reqCheck(b);
      out.push(`🏮 今天是「${b.name}」包場日！${b.waves} 輪${b.guest}、每輪坐滿全場。菜單：${rc.map(r => `${r.ok ? '✓' : '✗'}${r.text}`).join('、')}。目標：吃完 ${Math.round(b.served * 100)}%、平均 ${b.stars} 星。`);
    } else {
      const n = Banquet.next();
      if (n && Banquet.dayOf(n) - G.day <= 3) out.push(`🏮 ${Banquet.dayOf(n) - G.day} 天後：「${n.name}」包場。記得備好食材、排好菜單（${n.req.map(Banquet.reqText).join('、')}）。`);
    }
    return out;
  },
  // 營業開始：換成包場客人
  start(sim) {
    const b = Banquet.today();
    sim.bq = null;
    if (!b) return;
    const type = 'bq_' + b.id;
    const lodge = sim.arrivals.filter(a => a.intent === 'lodge');
    const arr = [];
    let parties = 0, guests = 0;
    for (const wt of BQ_WAVES[b.waves]) for (const t of sim.tables) {
      const size = sim.has4 ? t.seats : Math.min(2, t.seats);
      arr.push({ t: wt + U.rand(0, 25), type, size });
      parties++; guests += size;
    }
    sim.arrivals = [...arr, ...lodge].sort((a, c) => a.t - c.t);
    sim.eventTime = Infinity;
    sim.expected = parties;
    sim.bq = { b, parties, guests, served: 0, starSum: 0, reqs: Banquet.reqCheck(b, sim.menu) };
    sim.log(`今天是「${b.name}」包場！共 ${b.waves} 輪、${parties} 桌 ${guests} 位${b.guest}，不接散客。`, 'sys');
    const miss = sim.bq.reqs.filter(r => !r.ok);
    if (miss.length) sim.log(`菜單不合包場的要求：缺 ${miss.map(r => r.text).join('、')}……`, 'bad');
  },
  // 打烊：結算
  settle(sim) {
    const q = sim.bq, b = q.b, s = sim.stats;
    const servedR = q.served / Math.max(1, q.parties), avg = q.served ? q.starSum / q.served : 0;
    const reqOk = q.reqs.every(r => r.ok);
    const ok = reqOk && servedR >= b.served && avg >= b.stars;
    const near = !ok && reqOk && servedR >= b.served - 0.08 && avg >= b.stars - 0.25;   // 只差一點點：少拿一些，不扣名聲
    const pay = ok ? b.pay : Math.round(b.pay * (near ? 0.6 : 0.3));
    const rep = ok ? b.rep : near ? 0 : b.fail;
    G.money += pay; s.revenue += pay;
    s.repDelta += rep;
    const rec = Banquet.st()[b.id] = Object.assign(Banquet.st()[b.id] || {}, { res: ok ? 'win' : near ? 'near' : 'lose', served: q.served, parties: q.parties, avg: Math.round(avg * 100) / 100, pay, rep });
    G.stats.banquets = (G.stats.banquets || 0) + (ok ? 1 : 0);
    s.banquet = { id: b.id, name: b.name, ok, near, pay, rep, served: q.served, parties: q.parties, avg, reqs: q.reqs, need: { served: b.served, stars: b.stars } };
    if (sim.speechOn) Act180.say(ok || near ? 'cheer' : 'in_huff', 1, 0.2);
    sim.log(ok ? `「${b.name}」圓滿成功！主人家結清酬金 ${U.n(pay)} 文。` : near ? `「${b.name}」辦完了，只差了一點點。主人家說還過得去，付了 ${U.n(pay)} 文。` : `「${b.name}」辦砸了……主人家只付了 ${U.n(pay)} 文，氣得轉身就走。`, ok ? 'good' : 'bad');
    if (ok && typeof Warp !== 'undefined') sim.log(`主人家另外塞了一包謝禮：${Warp.give(WARP.prize.banquet)}。`, 'good');   // v17
    return rec;
  },
  summaryHTML(s) {
    const B = s.banquet; if (!B) return '';
    const why = [];
    if (B.reqs.some(r => !r.ok)) why.push(`菜單缺：${B.reqs.filter(r => !r.ok).map(r => r.text).join('、')}`);
    if (B.served / B.parties < B.need.served) why.push(`只有 ${B.served}／${B.parties} 桌吃完（要 ${Math.round(B.need.served * 100)}%）`);
    if (B.avg < B.need.stars) why.push(`平均 ${B.avg.toFixed(2)} 星（要 ${B.need.stars}）`);
    return `<div class="rumor ${B.ok ? 'good' : 'bad'}">🏮 包場「${U.esc(B.name)}」${B.ok ? '圓滿成功' : B.near ? '只差一點點' : '失敗'}：${B.served}／${B.parties} 桌吃完、平均 ${B.avg.toFixed(2)} 星。酬金 ${U.n(B.pay)} 文、名聲 ${B.rep ? `${B.rep > 0 ? '+' : ''}${B.rep}` : '不變'}${why.length ? `<br><small>${why.join('；')}</small>` : ''}</div>`;
  },
  // 接了包場的那一天剛好有人要來踢館：踢館的人改到隔天才來。回傳有沒有改
  dodge(m) {
    const b = BANQUETS.find((x) => x.m === m && x.d === G.duelDays[m]), s = b && Banquet.st()[b.id];
    if (!s || !s.acc || s.res || G.duelResults[m] || b.d >= DAYS_PER_MONTH) return false;
    G.duelDays[m] = b.d + 1;
    return true;
  },
  // 包場日公休：等於爽約
  onRest() {
    const b = Banquet.today();
    if (!b) return null;
    Object.assign(Banquet.st()[b.id], { res: 'lose', served: 0, pay: 0, rep: b.fail, rest: true });
    G.rep = Math.max(0, G.rep + b.fail);
    return `包場當天公休，「${b.name}」的主人家撲了個空……名聲 ${b.fail}`;
  },
};

// ---------------- 委託：節日三天前的早上 ----------------
for (const b of BANQUETS) {
  const D = SD(b.m, b.d);
  STORY_DAYS.push({ id: 'bq_offer_' + b.id, day: D - 3, until: D - 1, cond: () => G.innLevel >= b.lv && !Banquet.st()[b.id],
    lines: () => [
      ['narr', `一位客人在開門前就等在門口，是${b.host.name}。`],
      ...b.offer.map(t => [{ name: b.host.name, look: b.host.look }, t]),
      ['narr', `【包場委託・${b.name}】${Banquet.terms(b)}`, [
        C('接下包場', () => { Banquet.st()[b.id] = { acc: true, day: G.day }; const mv = Banquet.dodge(b.m);
          return [['player', '包在我身上！'], ['narr', `（已接下。${D - G.day} 天後包場，營業準備頁會列出要求）`], ...(mv ? [['narr', '（那天本來有人要來踢館，聽說整間店都包出去了，改成隔天才來。）']] : [])]; }),
        C('婉拒', () => { Banquet.st()[b.id] = { acc: false, day: G.day }; return [[{ name: b.host.name, look: b.host.look }, '真可惜，那就等下回吧。']]; }),
      ]],
    ] });
}

// ---------------- 營業模擬的掛鉤 ----------------
(function () {
  const S = Sim;
  const init = S.init;
  S.init = function () { init.call(this); Banquet.start(this); };
  const spawn = S.spawnParty;
  S.spawnParty = function (type, size, opts) {
    const p = spawn.call(this, type, size, opts);
    if (p.T.bq) { p.bq = true; p.lodge = false; }
    return p;
  };
  // 包場：散客一律不接；包場客人坐不下就排隊（不會被趕走）
  const tryDine = S.tryDine;
  S.tryDine = function (p) {
    if (this.bq && !p.bq) return false;
    if (p.bq) {
      const t = this.findTable(p.size);
      if (t && !this.queue.length) { this.seatParty(p, t); return true; }
      p.state = 'queue'; this.queue.push(p); this.layoutQueue(); this.trySeatQueue(); return true;
    }
    return tryDine.call(this, p);
  };
  // 包場：誰坐得下誰先坐
  const seatQ = S.trySeatQueue;
  S.trySeatQueue = function () {
    if (!this.bq) return seatQ.call(this);
    for (let i = 0; i < this.queue.length; i++) {
      const p = this.queue[i], t = this.findTable(p.size);
      if (t) { this.queue.splice(i, 1); this.seatParty(p, t); this.layoutQueue(); return this.trySeatQueue(); }
    }
  };
  // 隊伍超過門口的位子時往後排
  S.layoutQueue = function () {
    const n = SCENE.queue.length;
    this.queue.forEach((p, qi) => {
      const spot = SCENE.queue[Math.min(qi, n - 1)], off = Math.max(0, qi - n + 1) * 7;
      p.members.forEach((m, k) => { m.path = this.makePath(m.x, m.y, spot.x + k * 9 + off, spot.y + k); });
    });
  };
  // 包場客人不按菜付錢；只記星數
  const pay = S.payAndLeave;
  S.payAndLeave = function (p) {
    if (!p.bq || !this.bq) return pay.call(this, p);
    const s = this.stats, m0 = G.money, st0 = s.stars.slice(), f0 = this.floaters.length;
    const keep = { revenue: s.revenue, tips: s.tips, repDelta: s.repDelta, teaFee: s.teaFee, freshDishes: s.freshDishes, freshBonus: s.freshBonus };   // v200：茶位錢、新鮮菜多賺的也沒有收，打烊結算不能寫
    pay.call(this, p);
    G.money = m0; Object.assign(s, keep);
    let stars = s.stars.findIndex((n, i) => n > st0[i]); if (stars < 0) stars = 3;
    if (this.floaters.length > f0) { const f = this.floaters[f0]; f.text = '★'.repeat(stars); f.color = stars >= 4 ? '#ffe070' : '#c8c8c8'; }
    this.bq.served++; this.bq.starSum += stars;
  };
  const finish = S.finish;
  S.finish = function () {
    if (this.finished) return;
    if (this.bq) Banquet.settle(this);
    finish.call(this);
  };
})();
