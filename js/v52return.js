// ============================================================
//  v52return：二周目以後，前幾輪加入過的夥伴分批回來（作者決定第 34～36 條，以「36 補」為準）
//  ・自己上門：一月初一～初十，一天最多兩位，打烊以後播 nr-<id>-0 後加入（阿蓮、蘇嵐一月初一早上就來，不然第一天沒人掌勺、跑堂）
//    （v84：蘇嵐上門時多一句「以前好像發生過」，真結局之後的新世界不說）
//      阿蓮、蘇嵐（一月初一，客棧開張的第一個早上）、白墨、鐵山、金鈴、沈硯、柳如煙、阿牛、孫婆婆、白芷
//      鐵山不晚於一月初三、白墨不晚於一月初八（夜間探索、研究跟一周目同一天或更早開放）
//      血手廚魔三～四月、慧明禪師五～六月（各自某一天的晚上）
//  ・夜探遇到：夜裡去那個地點時播 nr-<id>-0，隔天打烊以後播 nr-<id>-1 後加入；一次遇到幾位就幾位都排隔天
//  ・晚上上門（作者 2026-12-13 第 59 題）：進入夜晚之前播，走進來的理由每個人不一樣；無頭模擬沒有晚上，照舊早上加入
//      夜市 陸小七、甜姑、紅綃、艾山／河畔 秋水、海老大／礦坑 姜鐵兒／古墓 玄塵、墨羽／狐林 胡九娘／地宮 謝夫
//      他們一直待在那裡等到 R52_DEADLINE（三月底，暫定）；截止前沒去，這一輪就不會加入
//      （玄塵、胡九娘跟主線綁在一起：錯過了，就照一周目的主線劇情加入）
//  ・照劇情加入：走到 R52_STORY 那一層、而且客棧合乎原本的條件（LEGENDS 的 need）就播 nr-<id>-0 並加入，不用重跑支線
//      劍無歸 劍冢、瑤光 摘星台、呂布 虎牢古關、海若 歸墟海眼、莫回 鏡淵、顧曲 流霞仙島、鍾晚 雲海天闕
//  ・青苗、槐伯照一周目的時間來（不動）
//  ・「前幾輪加入過」看通關紀錄的 met；踢館勁敵（甜姑、海老大、慧明、血手）照 v29 的規矩：上一輪好感 90 以上才算
//  ・回來時的等級、能力、故人情誼 +15、心意事件過的好感 90 等，都走原本 State.addCompanion 的處理
//  ・這套規則只用在新開的一輪（Cycle.apply 時寫下 G.ret52）；舊存檔沒有 G.ret52，一切照舊
//  （載入順序：… → v52chatdata → v52chat → v52return）
// ============================================================
const R52_DEADLINE = SD(3, 10);   // 夜探遇到的人等到這天（三月底，暫定）
const R52_SELF = ['lian', 'qing', 'mo', 'shan', 'jinling', 'shenyan', 'ruyan', 'aniu', 'sunpo', 'baizhi'];
const R52_SELF_DAYS = [SD(1, 1), SD(1, 10)];
const R52_MORNING = ['lian', 'qing'];   // 一月初一早上就要有人掌勺、跑堂，這兩位照舊早上來
const R52_SELF_BY = { shan: SD(1, 3), mo: SD(1, 8) };   // 這兩位帶來新功能，不晚於一周目加入的那天
const R52_SELF_BUSY = { [SD(1, 5)]: 1 };                // 一月初五青苗也會來，這天最多再一位
const R52_LATE = { xueshou: [SD(3, 1), SD(4, 10)], huiming: [SD(5, 1), SD(6, 10)] };
const R52_NIGHT = { xiaoqi: 'market', tiangu: 'market', hongxiao: 'market', aishan: 'market', qiushui: 'river', hailao: 'river', tie: 'quarry', xuan: 'tomb', moyu: 'tomb', jiu: 'fox', xiefu: 'mech' };
// 照劇情加入：[地點, 觸發的那一層]；走到這一層或更深就觸發
//   場景寫明了地方的照場景（摘星台、白門樓的城樓、海眼燈塔、流霞仙島的岸邊、雲階），其餘用一周目請到人的頭目那一層
const R52_STORY = { yan: ['sword', 'j3'], yaoguang: ['star', 'x3'], lubu: ['hulao', 'h3'], haire: ['guixu', 'gx3'], mohui: ['jing', 'jy3'], guqu: ['xia', 'w1'], zhongwan: ['yunque', 'yq1'] };
const R52_RIVAL = ['tiangu', 'hailao', 'huiming', 'xueshou'];
const R52_LEGEND = ['xiefu', 'yan', 'yaoguang', 'lubu', 'haire', 'mohui', 'guqu', 'zhongwan'];
const R52_FALLBACK = ['xuan', 'jiu'];
// 一周目的加入劇情：這一輪改走新方式的人，舊的那條不再發生（legend_<id> 另外一律處理）
const R52_BLOCK_EV = { join_shan: 'shan', join_mo: 'mo', v23_xiaoqi: 'xiaoqi', v23_hongxiao: 'hongxiao', v23_hongxiao2: 'hongxiao', v23_qiushui: 'qiushui', my_rumor: 'moyu', m2_xuan: 'xuan' };
const R52_BLOCK_IF_PLANNED = { s3_start: 'ruyan', s4_start: 'aishan', er_lh_start: 'mohui' };   // 回來過的人，原本帶他們加入的支線不再開頭
const R52_BLOCK_EX = { q_tie: 'tie', g_xuan: 'xuan', g_hunter: 'moyu' };
// 主線事件照樣發生，但人已經先回來了：拿掉「某某加入了！」
const R52_STRIP = { m1_join: 'jinling', m2_start: 'shenyan', m3_start: 'jiu' };

const R52 = {
  P() { return (typeof G !== 'undefined' && G && G.ret52 && G.ret52.v) ? G.ret52 : null; },
  on() { return !!R52.P(); },
  planned(id) { const P = R52.P(); return !!(P && (P.self[id] != null || P.night[id] || P.story[id])); },
  joined52(id) { const P = R52.P(); return !!(P && P.joined[id] != null); },
  // 夜探的人：截止前沒遇到
  lost(id) { const P = R52.P(); return !!(P && P.night[id] && P.met[id] == null && G.day > R52_DEADLINE && !G.companions[id]); },
  // 舊的加入方式要不要擋
  blocked(id) {
    if (!R52.planned(id) || G.companions[id]) return false;
    if (R52_FALLBACK.includes(id) && R52.lost(id)) return false;
    return true;
  },
  // 這一輪誰算「前幾輪加入過」
  back(g, id) {
    if (R52_RIVAL.includes(id) && typeof Rival29 !== 'undefined' && Rival29.met) return Rival29.met(id);
    return ((g.ngCarry && g.ngCarry.met) || []).includes(id);
  },
  // ---------- 新的一輪：排好誰什麼時候、在哪裡回來 ----------
  setup(g) {
    const G0 = typeof G !== 'undefined' ? G : null;
    G = g;
    try {
      const P = { v: 1, self: {}, night: {}, story: {}, met: {}, joined: {} };
      const self = R52_SELF.filter(id => COMPANIONS[id] && R52.back(g, id));
      const [d0, d1] = R52_SELF_DAYS, cnt = {};
      const put = (id, d) => { P.self[id] = d; cnt[d] = (cnt[d] || 0) + 1; };
      const room = (d) => (cnt[d] || 0) < (R52_SELF_BUSY[d] != null ? R52_SELF_BUSY[d] : 2);
      for (const id of ['lian', 'qing']) if (self.includes(id)) put(id, d0);
      const rest = self.filter(x => P.self[x] == null);
      const order = [...rest.filter(x => R52_SELF_BY[x] != null), ...U.shuffle(rest.filter(x => R52_SELF_BY[x] == null))];
      for (const id of order) {
        const last = R52_SELF_BY[id] != null ? Math.min(d1, R52_SELF_BY[id]) : d1;
        const free = []; for (let d = d0 + 1; d <= last; d++) if (room(d)) free.push(d);
        put(id, free.length ? U.pick(free) : last);
      }
      for (const id in R52_LATE) if (COMPANIONS[id] && R52.back(g, id)) P.self[id] = U.randInt(R52_LATE[id][0], R52_LATE[id][1]);
      for (const id in R52_NIGHT) if (COMPANIONS[id] && R52.back(g, id)) P.night[id] = R52_NIGHT[id];
      for (const id in R52_STORY) if (COMPANIONS[id] && R52.back(g, id)) P.story[id] = 1;
      g.ret52 = P;
      // 阿蓮、蘇嵐不再一開門就在：一月初一早上才上門
      for (const id of ['lian', 'qing']) if (P.self[id] != null && g.companions[id]) { delete g.companions[id]; if (g.b46) delete g.b46[id]; }
    } finally { G = G0 || g; }
    return g.ret52;
  },
  // ---------- 台詞 ----------
  lines(key) { return ((typeof V52_RETURN !== 'undefined' && V52_RETURN[key]) || []).map(l => l.slice()); },
  joinLine(id) { return ['narr', `${State.name(id)}加入了！`]; },
  // ---------- 加入 ----------
  join(id) {
    const P = R52.P();
    if (!P || G.companions[id]) return false;
    Story.join(id);
    const c = G.companions[id];
    if (!c) return false;
    P.joined[id] = G.day;
    // 一周目加入時順帶發生的事
    if (id === 'lian' && c.job === 'rest') c.job = 'cook';
    if (id === 'qing') { if (c.job === 'rest') c.job = 'waiter'; if (!Story.f('qingChoice')) Story.set('qingChoice', 'stay'); }   // 不是來抵債的，沒有還債後的去留
    if (id === 'shan') Story.unlock('explore');
    if (id === 'mo') Story.unlock('research');
    if (id === 'ruyan' && !Story.f('ruyanStart')) Story.set('ruyanStart');                    // 支線「說書人柳如煙」算完成
    if (id === 'aishan') {                                                                    // 支線「沙海駝隊」算完成，沙海菜照給
      Story.set('spiceQuest'); Story.set('spiceFound');
      for (const r of ['roastleg', 'pilaf']) if (typeof RECIPE !== 'undefined' && RECIPE[r] && !(G.recipes && G.recipes[r])) State.learn(r);
    }
    if (R52_RIVAL.includes(id)) { G.rivalCame = G.rivalCame || {}; G.rivalCame[id] = G.day; G.rivalRecalled = G.rivalRecalled || {}; G.rivalRecalled[id] = true; }
    if (G.visitors) G.visitors = G.visitors.filter(v => v.id !== id);
    // 好感的底：傳說夥伴、孫婆婆一周目加入時是 40，再加故人情誼 15；勁敵照 v29 回來時的 50；心意事件過的 90 不動
    const floor = R52_LEGEND.includes(id) || id === 'sunpo' ? 55 : R52_RIVAL.includes(id) ? 50 : 0;
    if (floor && (c.aff || 0) < floor) c.aff = floor;
    return true;
  },
  // ---------- 夜探：這一層有沒有人 ----------
  storyFloor(id) {
    const S = R52_STORY[id], A = S && DUNGEONS[S[0]];
    if (!A || !A.floors) return -1;
    return A.floors.findIndex(f => f.id === S[1]);
  },
  storyOK(id) {
    const L = typeof LEGENDS !== 'undefined' && LEGENDS[id];
    try { return !L || !L.need || !!L.need(); } catch (e) { return true; }
  },
  dueAt(r, fi) {
    const P = R52.P(), out = [];
    if (!P || !r || r.arena || !r.areaId) return out;
    if (G.day <= R52_DEADLINE) for (const id in P.night) if (P.night[id] === r.areaId && P.met[id] == null && !G.companions[id]) out.push({ id, kind: 'night' });
    for (const id in P.story) {
      const S = R52_STORY[id];
      if (!S || S[0] !== r.areaId || G.companions[id]) continue;
      const at = R52.storyFloor(id);
      if (at >= 0 && fi >= at && R52.storyOK(id)) out.push({ id, kind: 'story' });
    }
    return out;
  },
};

// 場景裡沒有說要留下來的四位：最後補他們自己說要留下來的話（v53，作者決定）
const R52_STAY = {
  'nr-tiangu-1': [['narr', '第五趟的時候，她直接走進了客棧，把銅鍋往櫃檯上一放。'], ['tiangu', '嘻嘻，我不往東邊走了。你們的灶房還缺一個煮甜湯的人吧？我就留在這裡煮給你們喝！']],
  'nr-hailao-1': [['narr', '天黑以後，船老大乾脆把船交給大副看管，自己扛著那罈海酒上了岸，大步跨進客棧。'], ['hailao', '算了算了，這趟水路不順心，老子懶得跟自個兒較勁！先在你這兒住下，等老子想明白到底忘了啥再說！']],
  'nr-huiming-0': [['narr', '天黑以後，他又走了回來，在門口雙手合十。'], ['huiming', '阿彌陀佛。貧僧在岔路口想了很久，往北的路並不急。倒是貴店的灶火，讓貧僧覺得像回到了自己的寺裡。如果施主不嫌棄，貧僧想在這裡掛單幾天，幫忙燒火做齋。']],
  'nr-xueshou-0': [['narr', '快打烊的時候，那個雙手通紅的人又站在灶房門口，這一次手裡多了一個包袱。'], ['xueshou', '本座想過了。總壇的灶房太遠，你們的鍋又燒得太乾，所以本座留下來顧這口鍋。意思是，本座要在這裡掌勺。']],
};
R52.stay = function (key) { return (R52_STAY[key] || []).map((l) => l.slice()); };
// v84：二周目起蘇嵐一月初一上門時，覺得這一幕好像發生過（作者 2026-12-13）。真結局之後的新世界沒有人記得以前的事，不播
const R52_DEJA = {
  'nr-qing-0': [['qing', '……咦？我怎麼覺得以前也發生過一樣的事？一樣跑到滿頭大汗，一樣是你叫我自己倒茶……是錯覺嗎？']],
};
R52.deja = function (key) {
  if (typeof G !== 'undefined' && G && G.final && G.final.broken) return [];
  return (R52_DEJA[key] || []).map((l) => l.slice());
};
// 晚上上門：無頭模擬（Explore.headless）不會進入晚上，照舊在早上加入
R52.eveOn = function () { return !(typeof Explore !== 'undefined' && Explore.headless); };
R52.evening = function (id) { return !R52_MORNING.includes(id) && R52.eveOn(); };
// 今天打烊以後該上門的人：[id, 場景編號]
R52.eveDue = function () {
  const P = R52.P(), out = [];
  if (!P || !R52.eveOn()) return out;
  for (const id in P.self) if (!R52_MORNING.includes(id) && G.day >= P.self[id] && !G.companions[id] && COMPANIONS[id]) out.push([id, 0]);
  for (const id in P.met) if (R52_NIGHT[id] && G.day > P.met[id] && !G.companions[id] && COMPANIONS[id]) out.push([id, 1]);
  // 同一晚來好幾位：照場景開頭寫的時間排，傍晚的先、天黑的次之、打烊前的最後
  const when = ([id, k]) => { const t = (R52.lines(`nr-${id}-${k}`)[0] || [])[1] || ''; return /打烊/.test(t) ? 2 : /天黑|夜/.test(t) ? 1 : 0; };
  return out.sort((a, b) => when(a) - when(b));
};

// ---------- 早上的上門（阿蓮、蘇嵐；無頭模擬時全部） ----------
for (const id of [...R52_SELF, ...Object.keys(R52_LATE)]) {
  STORY_DAYS.push({ id: 'r52_self_' + id,
    cond: () => { const P = R52.P(); return !!(P && !R52.evening(id) && P.self[id] != null && G.day >= P.self[id] && !G.companions[id] && COMPANIONS[id]); },
    lines: () => [...R52.lines(`nr-${id}-0`), ...R52.deja(`nr-${id}-0`), ...R52.stay(`nr-${id}-0`), R52.joinLine(id)],
    now: () => { R52.join(id); } });
}
for (const id of Object.keys(R52_NIGHT)) {
  STORY_DAYS.push({ id: 'r52_next_' + id,
    cond: () => { const P = R52.P(); return !!(P && !R52.evening(id) && P.met[id] != null && G.day > P.met[id] && !G.companions[id] && COMPANIONS[id]); },
    lines: () => [...R52.lines(`nr-${id}-1`), ...R52.stay(`nr-${id}-1`), R52.joinLine(id)],
    now: () => { R52.join(id); } });
}

// ---------- 擋掉一周目的加入方式（之後才載入的事件，早上跑劇情前會再補一次） ----------
R52.install = function () {
  if (typeof STORY_DAYS !== 'undefined') for (const def of STORY_DAYS) {
    if (!def || def._r52 || !def.id) continue;
    const id = R52_BLOCK_EV[def.id] || (/^legend_/.test(def.id) ? def.id.slice(7) : null), pid = R52_BLOCK_IF_PLANNED[def.id];
    if (!id && !pid) continue;
    def._r52 = true;
    const c0 = def.cond;
    def.cond = function () {
      try { if (R52.on() && ((id && R52.blocked(id)) || (pid && R52.planned(pid)))) return false; } catch (e) { }
      return c0 ? c0.apply(this, arguments) : true;
    };
  }
  if (typeof EX_EVENTS !== 'undefined') for (const k in R52_BLOCK_EX) {
    const def = EX_EVENTS[k];
    if (!def || def._r52) continue;
    def._r52 = true;
    const id = R52_BLOCK_EX[k], c0 = def.cond;
    def.cond = function () {
      try { if (R52.on() && R52.blocked(id)) return false; } catch (e) { }
      return c0 ? c0.apply(this, arguments) : true;
    };
  }
  // 夜探的人這一輪錯過了：只跟這個人有關的任務先收起來（不然會一直掛著做不完）
  if (typeof QUESTS !== 'undefined') for (const q of QUESTS) {
    const id = q && !q._r52 && Array.isArray(q.cast) && q.cast.length === 1 ? q.cast[0] : null;
    if (!id || !R52_NIGHT[id] || R52_FALLBACK.includes(id) || typeof q.started !== 'function') continue;
    q._r52 = true;
    const s0 = q.started;
    q.started = function () {
      try { if (R52.on() && R52.lost(id)) return false; } catch (e) { }
      return s0.apply(this, arguments);
    };
  }
};
R52.install();

(function () {
  // 新的一輪
  if (typeof Cycle !== 'undefined' && Cycle.apply) {
    Cycle.onApply(function (g, rec) {
      try { if (g && g.cycle >= 2) R52.setup(g); } catch (e) { }
    }, 'v52return.js');
  }
  // 早上的劇情：主線事件裡「某某加入了！」拿掉
  if (typeof Story !== 'undefined' && Story.today) {
    const td0 = Story.today;
    Story.today = function () {
      try { R52.install(); } catch (e) { }
      const out = td0.apply(this, arguments);
      try {
        if (R52.on() && Array.isArray(out)) for (const ev of out) {
          const id = ev && R52_STRIP[ev.id];
          if (!id || !Array.isArray(ev.lines) || !G.companions[id] || !R52.joined52(id)) continue;
          const names = [...new Set([State.name(id), COMPANIONS[id].name])];
          ev.lines = ev.lines.map(l => {
            if (!Array.isArray(l) || l[0] !== 'narr' || typeof l[1] !== 'string') return l;
            let t = l[1];
            for (const n of names) t = t.replace(n + '加入了！', '');
            if (t === l[1]) return l;
            return t.trim() ? [l[0], t.trim(), ...l.slice(2)] : null;
          }).filter(Boolean);
        }
      } catch (e) { }
      return out;
    };
  }
  // 傳說夥伴：打倒頭目後的上門
  if (typeof Legends !== 'undefined' && Legends.schedule) {
    const sc0 = Legends.schedule;
    Legends.schedule = function (id) {
      try { if (R52.on() && R52.blocked(id)) { G.story.arrive = G.story.arrive || {}; return; } } catch (e) { }
      return sc0.apply(this, arguments);
    };
  }
  // 踢館勁敵：v29 的「自己找上門」和踢館後上門，改成夜探遇到／自己上門
  if (typeof Rivals !== 'undefined' && Rivals.check) {
    const rc0 = Rivals.check;
    Rivals.check = function () {
      const mask = [];
      try {
        if (R52.on()) {
          G.rivalCame = G.rivalCame || {};
          for (const id of R52_RIVAL) if (R52.planned(id) && !G.companions[id] && G.rivalCame[id] == null) { G.rivalCame[id] = -1; mask.push(id); }
        }
      } catch (e) { }
      try { return rc0.apply(this, arguments); } finally { for (const id of mask) delete G.rivalCame[id]; }
    };
  }
  // 夜間探索救人（姜鐵兒、玄塵、墨羽）
  if (typeof Explore !== 'undefined' && Explore.recruit) {
    const er0 = Explore.recruit;
    Explore.recruit = function (id, next) {
      try { if (R52.on() && R52.blocked(id)) return next(); } catch (e) { }
      return er0.apply(this, arguments);
    };
  }
  // 夜探：走到那一層的時候
  if (typeof Explore !== 'undefined' && Explore.enter) {
    const en0 = Explore.enter;
    Explore.enter = function (fi) {
      let due = [];
      try { due = R52.dueAt(Explore.run, fi); } catch (e) { due = []; }
      if (!due.length) return en0.apply(this, arguments);
      const P = R52.P(), lines = [], joined = [];
      for (const d of due) {
        lines.push(...R52.lines(`nr-${d.id}-0`));
        if (d.kind === 'night') P.met[d.id] = G.day;
        else if (R52.join(d.id)) joined.push(d.id);
      }
      for (const id of joined) Explore.log(`${State.name(id)}加入了雲來客棧！`, 'up');
      const self = this, args = arguments;
      return Explore.say(lines, () => {
        if (!Explore.headless && typeof UI !== 'undefined' && UI.toast) for (const id of joined) UI.toast(`${State.name(id)}加入了雲來客棧！`, 'good');
        return en0.apply(self, args);
      });
    };
  }
  // 晚上上門：打烊以後、進入夜晚之前播（等 v52events 的住客事件、v43ui 的晚上存檔都掛好再掛在最外層，加入以後才存檔）
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => {
    if (typeof Game === 'undefined' || !Game.toNight || Game._r52eve || typeof UI === 'undefined') return;
    Game._r52eve = true;
    const tn0 = Game.toNight;
    Game.toNight = function () {
      const self = this, args = arguments;
      try {
        // 夜探回來也會經過這裡：一天只看一次
        if (R52.on() && G.r52eve !== G.day && !(typeof Explore !== 'undefined' && Explore.run)) {
          G.r52eve = G.day;
          const due = R52.eveDue();
          if (due.length) {
            const lines = [];
            for (const [id, k] of due) lines.push(...R52.lines(`nr-${id}-${k}`), ...R52.deja(`nr-${id}-${k}`), ...R52.stay(`nr-${id}-${k}`), R52.joinLine(id));
            return UI.dialog(lines, () => {
              for (const [id] of due) { try { R52.join(id); } catch (e) { console.error(e); } }
              try { UI.renderTop(); } catch (e) { }
              return tn0.apply(self, args);
            });
          }
        }
      } catch (e) { console.error(e); }
      return tn0.apply(this, arguments);
    };
  }, 100));
  // 開場：阿蓮、蘇嵐這一輪要等到早上才上門，開場對話停在叔父出門
  if (typeof Game !== 'undefined' && Game.newGame && typeof UI !== 'undefined' && UI.dialog) {
    const ng0 = Game.newGame;
    Game.newGame = function () {
      const d0 = UI.dialog;
      const tmp = function (lines, cb) {
        if (UI.dialog === tmp) UI.dialog = d0;
        try {
          const P = R52.P();
          if (P && P.self.lian != null && typeof STORY !== 'undefined' && lines === STORY.prologue) {
            const i = lines.findIndex(l => l && l[0] === 'lian');
            lines = (i > 0 ? lines.slice(0, i) : lines.slice()).filter(l => !(l && l[0] === 'uncle' && /阿蓮/.test(l[1])));
          }
        } catch (e) { }
        return d0.apply(this, [lines, ...Array.prototype.slice.call(arguments, 1)]);
      };
      UI.dialog = tmp;
      try { return ng0.apply(this, arguments); } finally { if (UI.dialog === tmp) UI.dialog = d0; }
    };
  }
})();
