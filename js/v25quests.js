// ============================================================
//  v25：夥伴的專屬支線、知己與戀人、夜晚閒聊的「✦」標示、追加對話
//  ・每位夥伴一條專屬支線（MATE_QUESTS）：夜裡找他閒聊就會往下走一步，補上他的身世
//    v108：分兩段。好感 40（少數人 35、45）開始第一段；第一段走完、好感 70 才開始第二段；兩步之間至少隔三天
//    （MateQuest.split／phase／gateAff／gapOK；同一天不連演好幾段在 v108phase.js）
//  ・專屬支線沒走完之前，好感 100 的心意事件只能成為「知己」（v103 以前是 95）；走完之後再聊一次，才會聽到真正的告白
//  ・夜晚的夥伴卡：今晚找他聊會有特別的事（支線、羈絆事件、告白…），「閒聊」鈕上會亮起 ✦
//  ・CHAT_MORE：夜晚閒聊追加台詞；LODGER_LINES_MORE：住客追加台詞
//  ・修正：蘇嵐留在客棧、羈絆到 3 時，少掌櫃會「無聲無息」學會青嵐劍訣 → 改成蘇嵐夜裡親自傳授的一段劇情
//  本檔負責的夥伴（COMPANION_ORDER 前 15 位）：
//    lian qing mo miao shan jiu tie xuan jinling shenyan ruyan aishan baizhi moyu aniu
//  後 15 位的資料在 v25questsb.js（直接 Object.assign(MATE_QUESTS, …)、Object.assign(CHAT_MORE, …)）
//
//  資料格式：
//  MATE_QUESTS[id] = { title, teaser, start: { aff, day, days, cond }, steps: [{ hint, aff, cond, need: { item: {…}, stone, money }, lines, reward }], backstory: [...], hold: [...] }
//    start.day＝最早第幾天（G.day）、start.days＝加入後至少幾天；lines 可以是陣列或回傳陣列的函式
//    reward：{ aff, rep, money, stone, po, attr: ['cook', 3]（經營能力，0～100 刻度；也可以是戰鬥能力 wu/ling/def/agi/spd/per）,
//             items: { honey: 2 }, potions: { salve: 1 }, recipe: 'rid', gear: ['weapon'|'trinket', id] }
//    hold：專屬支線沒完成時，心意事件改播的台詞（可省略，預設是不帶口吻的旁白）
//  CHAT_MORE[id] = ['台詞', { t: '台詞', aff: [min, max], season: 0～3, fest: true, rain: true, cond: () => bool }, …]
//  （載入順序：… → v25cook → v25quests → v25questsb → v25saga → …）
// ============================================================

const MATE_QUESTS = {};
const CHAT_MORE = {};
const LODGER_LINES_MORE = {};
const MQ_ATTR_NAME = { cook: '廚藝', speed: '身法', charm: '口才', str: '體魄', art: '才藝', wu: '武力', ling: '靈力', def: '防禦', agi: '矯健', spd: '迅捷', per: '洞察' };

const MateQuest = {
  n(id) { return (G && G.mq && G.mq[id]) || 0; },
  def(id) { return MATE_QUESTS[id] || null; },
  has(id) { const q = MATE_QUESTS[id]; return !!(q && q.steps && q.steps.length); },
  // 沒有專屬支線的人視為已完成（不擋感情線）
  done(id) { return !MateQuest.has(id) || MateQuest.n(id) >= MATE_QUESTS[id].steps.length; },
  started(id) {
    const q = MATE_QUESTS[id], c = G && G.companions[id];
    if (!q || !c) return false;
    if (MateQuest.n(id) > 0) return true;
    const s = q.start || {};
    if (s.aff != null && c.aff < s.aff) return false;
    if (s.day != null && G.day < s.day) return false;
    if (s.days != null && G.day - (c.joinedDay || 0) < s.days) return false;
    if (s.cond && !s.cond()) return false;
    return true;
  },
  step(id) { const q = MATE_QUESTS[id]; return q && q.steps[MateQuest.n(id)] || null; },
  // ---------- v108：專屬支線分兩段 ----------
  //  第一段：好感到開頭的門檻（大多是 40）就開始；第二段：第一段走完、好感 70 才開始
  //  原本每一步各自的好感門檻（55、68、80、88…）不再看；同一個人的兩步之間至少隔 GAP 天
  //  分段點：原本好感門檻在 70 以下的步驟算第一段；全部都在 70 以下的人，最後一步歸第二段
  P2_AFF: 70,
  GAP: 3,
  split(id) {
    const q = MATE_QUESTS[id]; if (!q || !q.steps || !q.steps.length) return 0;
    const st = q.steps; let k = 0;
    while (k < st.length && (st[k].aff != null ? st[k].aff : 0) < MateQuest.P2_AFF) k++;
    if (k >= st.length && st.length > 1) k = st.length - 1;
    return Math.max(1, Math.min(k, st.length));
  },
  phase(id, i) { return (i == null ? MateQuest.n(id) : i) < MateQuest.split(id) ? 1 : 2; },
  // 第 i 步（預設是現在這一步）要的好感
  gateAff(id, i) {
    const q = MATE_QUESTS[id]; if (!q) return 0;
    if (MateQuest.phase(id, i) === 2) return MateQuest.P2_AFF;
    return q.start && q.start.aff != null ? q.start.aff : 40;
  },
  // 上一步之後隔了幾天了沒（不夠的話今晚不會往下走）
  gapOK(id) { const d = (G && G.mqDay || {})[id]; return d == null || G.day - d >= MateQuest.GAP; },
  needText(s) {
    const nd = s && s.need; if (!nd) return '';
    const p = [];
    if (nd.item) for (const k in nd.item) p.push(`${INGREDIENTS[k] ? INGREDIENTS[k].name : k}×${nd.item[k]}`);
    if (nd.stone) p.push(`石材 ${nd.stone}`);
    if (nd.money) p.push(`${nd.money} 文`);
    return p.join('、');
  },
  needOK(s) {
    const nd = s && s.need; if (!nd) return true;
    if (nd.item) for (const k in nd.item) if ((G.stock[k] || 0) < nd.item[k]) return false;
    if (nd.stone && G.stone < nd.stone) return false;
    if (nd.money && G.money < nd.money) return false;
    return true;
  },
  // 這一步的條件都到了嗎（不看「今天聊過沒」）
  stepOK(id) {
    const c = G && G.companions[id], s = MateQuest.step(id);
    if (!c || !s || id === 'player' || !MateQuest.started(id)) return false;
    if (c.aff < MateQuest.gateAff(id)) return false;   // v108：只看這一段的門檻（40／70）
    if (s.cond && !s.cond()) return false;
    return MateQuest.needOK(s);
  },
  // 今晚找他聊，支線會往下走一步
  ready(id) { return MateQuest.stepOK(id) && MateQuest.gapOK(id) && State.available(id); },
  // 專屬支線完成後，補上之前沒說出口的告白
  confessReady(id) {
    const c = G && G.companions[id];
    return !!(c && G.mqHold && G.mqHold[id] && MateQuest.done(id) && !G.partner && c.aff >= 100 && State.available(id) && !(typeof Cycle !== 'undefined' && !Cycle.met(id) && typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id)));
  },
  // 蘇嵐留下、羈絆到 3：夜裡親自傳授她自創的劍招（v52 改名「蘇嵐劍訣」，id 仍是 qinglan）
  teachReady(id) {
    if (id !== 'qing' || !G || !G.companions.qing || !State.available('qing')) return false;
    return G.companions.qing.bonds >= 3 && !G.dungeon.flags.qingSkill;
  },
  // 這位夥伴的心意事件，現在會不會走「戀人」的那條路（會的話，支線沒完成就先擋成知己）
  romantic(id) {
    const R = typeof ROMANCE !== 'undefined' && ROMANCE[id];
    if (!R || !G || (G.partner && G.partner !== id)) return false;
    const met = typeof Cycle === 'undefined' || Cycle.met(id);
    if (!met && typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id)) return false;
    if (id === 'yan') return typeof Hearts !== 'undefined' && Hearts.ready('yan');
    return !R.family && !!R.ask;
  },
  // 今晚找他閒聊會發生的特別事件（沒有就回傳 null）：'qing' 蘇嵐的去留｜'teach' 傳授劍訣｜'confess' 告白｜'quest' 專屬支線｜'bond' 羈絆事件｜'heart' 心意事件
  mark(id) {
    const c = G && G.companions[id];
    if (!c || id === 'player' || !State.available(id)) return null;
    if (id === 'qing' && typeof Story !== 'undefined' && Story.qingHesitate && Story.qingHesitate()) return 'qing';
    if (MateQuest.confessReady(id)) return 'confess';
    if (MateQuest.teachReady(id)) return 'teach';
    if (MateQuest.ready(id)) return 'quest';
    const gain = G.chattedToday && G.chattedToday[id] ? 1 : (typeof Aff42 !== 'undefined' ? Aff42.amt(3) : 3), aff = Math.min(100, c.aff + gain);
    const th = [30, 60, 90, 100][c.bonds];   // v103：心意事件從好感 95 改成 100
    if (th == null || aff < th || typeof BOND_EVENTS === 'undefined' || !BOND_EVENTS[id]) return null;
    if (id === 'qing' && c.bonds >= 1 && typeof Story !== 'undefined' && !Story.f('qingChoice')) return null;
    if (c.bonds < 3) return 'bond';
    if (typeof Hearts !== 'undefined' && typeof HEART_Q !== 'undefined' && HEART_Q[id] && !Hearts.over(id) && !Hearts.ready(id)) {
      const met = typeof Cycle === 'undefined' || Cycle.met(id);
      if (met || !(typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id))) return Hearts.st(id).wait != null ? null : 'heart';
    }
    return typeof ROMANCE !== 'undefined' && ROMANCE[id] ? 'heart' : null;
  },
  MARK_TIP: { qing: '今晚，蘇嵐好像有心事', teach: '今晚有話想對你說', confess: '今晚有話想對你說', quest: '今晚有心事想說', bond: '今晚會有特別的事', heart: '今晚有話想對你說' },

  // 發獎勵，回傳說明文字
  give(id, rw) {
    const c = G.companions[id], got = [];
    if (!rw) return got;
    if (rw.aff) { Aff.add(c, rw.aff); got.push(`好感 +${rw.aff}`); }
    if (rw.attr) {
      const [k, n] = rw.attr;
      if (k in c.attr || ['cook', 'speed', 'charm', 'str', 'art'].includes(k)) c.attr[k] = Math.min(100, (c.attr[k] || 0) + n);
      else if (typeof Martial !== 'undefined' && Martial.add) Martial.add(id, k, n);
      got.push(`${State.name(id)}的${MQ_ATTR_NAME[k] || k} +${['cook', 'speed', 'charm', 'str', 'art'].includes(k) ? n * 10 : n}`);
    }
    if (rw.rep) { G.rep = Math.max(0, G.rep + rw.rep); got.push(`名聲 +${rw.rep}`); }
    if (rw.money) { G.money = Math.max(0, G.money + rw.money); got.push(`${rw.money} 文`); }
    if (rw.stone) { G.stone += rw.stone; got.push(`石材 +${rw.stone}`); }
    if (rw.po) { const n = typeof Soul !== 'undefined' ? Soul.give(rw.po) : (G.po = (G.po || 0) + rw.po, rw.po); got.push(`魄 +${n}`); }
    if (rw.items) for (const k in rw.items) { G.stock[k] = (G.stock[k] || 0) + rw.items[k]; got.push(`${INGREDIENTS[k] ? INGREDIENTS[k].name : k}×${rw.items[k]}`); }
    if (rw.potions) for (const k in rw.potions) { G.potions[k] = (G.potions[k] || 0) + rw.potions[k]; got.push(`${typeof POTIONS !== 'undefined' && POTIONS[k] ? POTIONS[k].name : k}×${rw.potions[k]}`); }
    if (rw.recipe && typeof RECIPE !== 'undefined' && RECIPE[rw.recipe] && State.learn(rw.recipe)) got.push(`學會「${RECIPE[rw.recipe].name}」`);
    if (rw.gear) {
      const [kind, gid] = rw.gear;
      let nm = null;
      if (typeof Gear !== 'undefined' && Gear.give) nm = Gear.give(kind, gid);
      else if (kind === 'weapon' && typeof Armory !== 'undefined' && typeof WEAPONS !== 'undefined' && WEAPONS[gid]) nm = Armory.give(gid);
      else if (kind === 'trinket') { G.trinkets = G.trinkets || []; G.trinkets.push(gid); nm = (typeof TRINKETS !== 'undefined' && TRINKETS[gid] && TRINKETS[gid].name) || gid; }
      if (nm) got.push(`${kind === 'weapon' ? '兵器' : '飾品'}「${typeof nm === 'string' ? nm : gid}」`);
    }
    return got;
  },
  // 走一步（不管介面）：扣交付的東西、發獎勵、記錄。回傳 { lines, got, finished }
  advance(id) {
    const q = MATE_QUESTS[id], s = MateQuest.step(id);
    if (!q || !s) return null;
    G.mq = G.mq || {}; G.mqDay = G.mqDay || {};
    const lines = (typeof Order35 !== 'undefined' ? Order35.lines(s) : typeof s.lines === 'function' ? s.lines() : s.lines).map(l => [...l]);
    const nd = s.need;
    if (nd) {
      if (nd.item) for (const k in nd.item) G.stock[k] = Math.max(0, (G.stock[k] || 0) - nd.item[k]);
      if (nd.stone) G.stone = Math.max(0, G.stone - nd.stone);
      if (nd.money) G.money = Math.max(0, G.money - nd.money);
    }
    const got = MateQuest.give(id, s.reward);
    G.mq[id] = MateQuest.n(id) + 1;
    G.mqDay[id] = G.day;
    const finished = MateQuest.done(id);
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✦', finished ? `${State.name(id)}的專屬支線「${q.title}」完成了` : `${State.name(id)}的專屬支線「${q.title}」有了進展`);
    if (finished) G.stats.mateQuests = (G.stats.mateQuests || 0) + 1;
    return { lines, got, finished, need: nd ? MateQuest.needText(s) : '' };
  },
  // 夜裡閒聊觸發：播對話 → 提示 → 完成時的特別提示框
  play(id, after) {
    const q = MATE_QUESTS[id], r = MateQuest.advance(id);
    if (!r) return after && after();
    const tail = [];
    if (r.need) tail.push(`交出了 ${r.need}`);
    if (r.got.length) tail.push(r.got.join('、'));
    const lines = r.lines.concat(tail.length ? [['narr', `（${tail.join('；')}）`]] : []);
    UI.dialog(lines, () => {
      UI.renderTop();
      if (!r.finished) { if (typeof Note42 !== 'undefined') Note42.mate(id, q.title, MateQuest.n(id), q.steps.length); else UI.toast(`✦ ${State.name(id)}的專屬支線「${q.title}」 ${MateQuest.n(id)}/${q.steps.length}`, 'good'); return after && after(); }
      const fin = () => after && after();
      if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'quest', title: '專屬支線完成', name: q.title, sub: `${State.name(id)}・${COMPANIONS[id].title}`, desc: `夥伴卡上多了「身世」可以讀${MateQuest.romantic(id) || (G.mqHold && G.mqHold[id]) ? '；之前說不出口的話，現在說得出口了' : ''}。`, who: id, icon: '✦' }, fin);
      else { if (typeof Note42 !== 'undefined') Note42.mateDone(id, q.title); else UI.toast(`✦ ${State.name(id)}的專屬支線「${q.title}」完成！夥伴卡上多了「身世」`, 'good'); fin(); }
    });
  },
  holdLines(id) {
    const q = MATE_QUESTS[id], nm = State.name(id);
    const L = q && q.hold ? q.hold.map(l => [...l]) : [['narr', `${nm}看著你，像是有話要說。`], ['narr', '話到嘴邊，又嚥了回去。']];
    L.push(['narr', `${nm}成了你最信賴的知己。（走完${nm}的專屬支線，再找對方聊聊）`]);
    return L;
  },
  // 蘇嵐傳授蘇嵐劍訣（v52：實際播的是 story.json 的 nz-4-9，見 v52bell.js；這裡保留舊句子當備用）
  teachLines() {
    return [
      ['narr', '夜深了，後院傳來破風聲。蘇嵐收了劍，朝你招招手。'],
      ['qing', '{P}，過來。把這根竹枝拿好。'],
      ['qing', '青嵐劍訣是師門的，不能外傳。可是這一招是我自己的，我想教誰就教誰！'],
      ['qing', '看好了，肩膀要放鬆，手腕要靈活，劍尖要跟著呼吸走。一、二、刺！'],
      ['narr', '{她|他}握著你的手腕，一招一式地帶著你練了三遍。到了第三遍，竹枝「咻」地響了一聲。'],
      ['qing', '嘿嘿，有模有樣嘛！以後晚上出門，不准再躲在我後面了。'],
    ];
  },
  teach(after) {
    G.dungeon.flags.qingSkill = true;
    if (G.pskillSeen) G.pskillSeen.qinglan = true; else G.pskillSeen = { qinglan: true };
    const s = PLAYER_SKILLS.qinglan;
    UI.dialog(MateQuest.teachLines(), () => {
      const fin = () => after && after();
      if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'skill', title: '習得新招式', name: s.name, sub: '蘇嵐親手傳授', desc: s.desc, who: 'player', icon: '⚔' }, fin);
      else { UI.toast(`少掌櫃學會了主動技能「${s.name}」！`, 'good'); fin(); }
    });
  },

  // ---------- 閒聊台詞 ----------
  merged: {},
  mergeChat() {
    for (const id in CHAT_MORE) {
      if (MateQuest.merged[id] || !COMPANIONS[id]) continue;
      MateQuest.merged[id] = true;
      const base = COMPANIONS[id].chat || (COMPANIONS[id].chat = []);
      for (const t of CHAT_MORE[id]) if (typeof t === 'string' && !base.includes(t)) base.push(t);
    }
    for (const k in LODGER_LINES_MORE) {
      if (MateQuest.merged['L:' + k] || typeof LODGER_LINES === 'undefined') continue;
      MateQuest.merged['L:' + k] = true;
      const base = LODGER_LINES[k] || (LODGER_LINES[k] = []);
      for (const t of LODGER_LINES_MORE[k]) if (!base.includes(t)) base.push(t);
    }
  },
  ctxOK(o) {
    const c = G.companions[o._id];
    if (o.aff && c && (c.aff < o.aff[0] || c.aff > (o.aff[1] == null ? 100 : o.aff[1]))) return false;
    if (o.season != null && State.season() !== o.season) return false;
    if (o.fest && !State.festival()) return false;
    if (o.rain && !(G.weather === 'rain' || G.weather === 'storm' || G.weather === 'snow')) return false;
    if (o.cond && !o.cond()) return false;
    return true;
  },
  recent: {},
  // 挑一句閒聊：有合乎情境的（好感、季節、節日、天氣）就比較常說；盡量不重複最近說過的
  pickLine(id) {
    MateQuest.mergeChat();
    const base = (COMPANIONS[id].chat || []).filter(t => typeof t === 'string');
    const ctx = (CHAT_MORE[id] || []).filter(t => t && typeof t === 'object' && t.t).filter(o => { o._id = id; return MateQuest.ctxOK(o); }).map(o => o.t);
    const rec = MateQuest.recent[id] || (MateQuest.recent[id] = []);
    const fresh = (L) => { const f = L.filter(t => !rec.includes(t)); return f.length ? f : L; };
    let line = null;
    if (ctx.length && Math.random() < 0.4) line = U.pick(fresh(ctx));
    if (!line && base.length) line = U.pick(fresh(base));
    if (!line) line = '……';
    rec.push(line); if (rec.length > 6) rec.shift();
    return line;
  },

  // ---------- 介面 ----------
  storyHTML() {
    const ids = State.joined().filter(id => id !== 'player' && MateQuest.has(id));
    if (!ids.length) return '';
    const tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
    const cards = ids.map(id => {
      const q = MATE_QUESTS[id], n = MateQuest.n(id), tot = q.steps.length, fin = n >= tot, on = MateQuest.started(id);
      const pt = `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">`;
      if (!on) return `<div class="quest side mq locked"><div class="q-head">${pt}<div class="q-title"><b>？？？</b><span class="q-st">未開始</span><small>${U.esc(State.name(id))}</small></div></div><div class="sub">${tx(q.teaser || '……')}</div></div>`;
      const steps = q.steps.map((s, i) => {
        if (i < n) return `<li class="ok"><i>✓</i>${tx(s.hint || '……')}</li>`;
        if (i === n) { const nd = MateQuest.needText(s); return `<li><i>○</i>${tx(s.hint || '……')}${nd ? `<small>要準備：${nd}</small>` : ''}${MateQuest.ready(id) ? '<small class="mq-go">✦ 今晚可以找對方聊聊</small>' : ''}</li>`; }
        return '<li class="dim"><i>・</i>？？？</li>';
      }).join('');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head">${pt}<div class="q-title"><b>${U.esc(q.title)}</b><span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : `${n}/${tot}`}</span><small>${U.esc(State.name(id))}</small></div></div>
        <ul class="q-steps">${steps}</ul>${fin ? `<div class="q-end"><button class="btn sm" data-act="mqStory" data-id="${id}">📖 讀${U.esc(State.name(id))}的身世</button></div>` : ''}</div>`;
    }).join('');
    const nDone = ids.filter(id => MateQuest.done(id)).length;
    return `<h3>夥伴的專屬支線 <small>${nDone}/${ids.length}・夜裡找夥伴閒聊；走完之前，心意事件只能成為知己</small></h3>${cards}`;
  },
  showStory(id) {
    const q = MATE_QUESTS[id]; if (!q || !MateQuest.done(id)) return;
    const tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
    UI.modal(`<div class="mq-story"><img class="pt" src="${portraitURL(LOOKS[id], 6)}" alt=""><h2>${U.esc(State.name(id))}的身世</h2><div class="mq-sub">${U.esc(COMPANIONS[id].title)}・「${U.esc(q.title)}」</div>${(q.backstory || []).map(p => `<p>${tx(p)}</p>`).join('')}</div>`, [{ text: '闔上', cls: 'primary' }], { cls: 'mq-modal' });
  },
  btnHTML(id) {
    if (typeof G === 'undefined' || !G || !G.companions[id] || id === 'player' || !MateQuest.has(id)) return '';
    const q = MATE_QUESTS[id], n = MateQuest.n(id);
    if (MateQuest.done(id)) return `<div class="mq-row"><button class="mq-btn" data-act="mqStory" data-id="${id}" title="專屬支線「${U.esc(q.title)}」已完成">📖 身世</button></div>`;
    if (!MateQuest.started(id)) return '';
    return `<div class="mq-row"><span class="mq-prog" title="專屬支線：夜裡找${U.esc(State.name(id))}閒聊">✦ ${U.esc(q.title)} ${n}/${q.steps.length}</span></div>`;
  },
  // 夜晚畫面：替「閒聊」鈕掛上 ✦
  decorate() {
    if (typeof document === 'undefined' || !G) return;
    document.querySelectorAll('[data-act="chat"][data-id]').forEach(el => {
      const m = MateQuest.mark(el.dataset.id);
      const old = el.querySelector('.mq-star'); if (old) old.remove();
      el.classList.toggle('mq-on', !!m);
      if (m) { el.insertAdjacentHTML('beforeend', '<i class="mq-star">✦</i>'); el.title = MateQuest.MARK_TIP[m] || ''; }
    });
  },
};

// ---------- 心意事件：專屬支線沒完成 → 只能先當知己 ----------
(function () {
  if (typeof Story === 'undefined' || !Story.heartEvent) return;
  const he0 = Story.heartEvent;
  Story.heartEvent = function (id) {
    if (MateQuest.has(id) && !MateQuest.done(id) && MateQuest.romantic(id)) {
      return { lines: MateQuest.holdLines(id), after: () => { G.confidant = G.confidant || {}; G.confidant[id] = true; G.mqHold = G.mqHold || {}; G.mqHold[id] = true; }, note: `知己【${State.name(id)}】` };
    }
    return he0.apply(this, arguments);
  };
  // 補上的告白：拿掉暫時的「知己」，播原本的心意事件
  MateQuest.confess = function (id, after) {
    delete G.mqHold[id];
    if (G.confidant) delete G.confidant[id];
    const hv = he0.call(Story, id);
    if (!hv) return after && after();
    const pre = [['narr', `${State.name(id)}叫住了你。這一次，對方的眼神沒有再躲開。`]];
    UI.dialog(pre.concat(hv.lines), () => { hv.after && hv.after(); UI.renderTop(); after && after(); });
  };
})();

// ---------- 修正：蘇嵐劍訣（qinglan）不再「羈絆到 3 就自動學會」 ----------
(function () {
  if (typeof PLAYER_SKILLS === 'undefined' || !PLAYER_SKILLS.qinglan) return;
  PLAYER_SKILLS.qinglan.req = () => {
    const f = G.dungeon.flags;
    // 舊存檔：之前已經（無聲無息地）學會、甚至帶在身上的，就當作已經教過
    if (!f.qingSkill && G.companions.qing && G.companions.qing.bonds >= 3 && ((G.pskillSeen && G.pskillSeen.qinglan) || (G.pskills && (G.pskills.active === 'qinglan' || G.pskills.free === 'qinglan')))) f.qingSkill = true;
    return !!f.qingSkill;
  };
  PLAYER_SKILLS.qinglan.reqText = '蘇嵐傳授';
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  MateQuest.mergeChat();
  // 夜晚閒聊：有特別的事就先發生；平常的閒聊挑合乎情境的台詞
  const nc0 = UI.nightChat;
  UI.nightChat = function (id) {
    if (!State.apOK() || !G.companions[id]) return;
    const m = MateQuest.mark(id);
    if (m === 'confess' || m === 'teach' || m === 'quest') {
      UI.spendAP();
      const first = !G.chattedToday[id];
      G.chattedToday[id] = true;
      UI.addAff(id, first ? 3 : 1);
      UI.renderTop();
      const back = () => UI.checkBond(id, () => UI.renderNight());
      if (m === 'confess') return MateQuest.confess(id, () => UI.renderNight());
      if (m === 'teach') return MateQuest.teach(back);
      return MateQuest.play(id, back);
    }
    const def = COMPANIONS[id], saved = def.chat;
    if (m !== 'qing') def.chat = [MateQuest.pickLine(id)];
    try { return nc0.apply(this, arguments); } finally { def.chat = saved; }
  };
  const rn0 = UI.renderNight;
  UI.renderNight = function () { const out = rn0.apply(this, arguments); MateQuest.decorate(); return out; };
  // 劇情頁：夥伴的專屬支線
  const ts0 = UI.tabStory;
  UI.tabStory = function () {
    const h = ts0.apply(this, arguments), add = MateQuest.storyHTML();
    if (!add || typeof h !== 'string') return h;
    const at = h.indexOf('<h3>感情線');
    return at >= 0 ? h.slice(0, at) + add + h.slice(at) : h + add;
  };
  // 夥伴卡：身世、支線進度
  if (typeof Skills !== 'undefined' && Skills.html) {
    const sh0 = Skills.html;
    Skills.html = function (id) { const out = sh0.apply(this, arguments); return typeof out === 'string' ? out + MateQuest.btnHTML(id) : out; };
  }
  UI.onAct('mqStory', function (a, ds, _el, next) {
    if (a === 'mqStory') { MateQuest.showStory(ds.id); return; }
    return next();
  }, 'v25quests.js');
});

// ============================================================
//  資料
// ============================================================
const NPCQ = (name) => ({ name, look: null });

Object.assign(MATE_QUESTS, {
  // ---------- 阿蓮 ----------
  lian: {
    title: '缺了口的刀', teaser: '阿蓮的刀架上，有一把刀從來不用。',
    start: { aff: 40 },
    steps: [
      { hint: '刀架最裡面的那把舊刀', aff: 40,
        lines: [['narr', '收拾灶台的時候，你發現刀架最裡面插著一把舊菜刀，刀刃上缺了指甲那麼大的一塊。'], ['lian', '啊！少掌櫃別碰那把——灶房裡哪把刀你都能借去削蘋果，就最裡面那把不行！'],
          ['lian', '……對不起，我剛才太急了。那是我爹的刀。我們家被抄的那天夜裡，灶房通往外面的柴門被人從外頭鎖住了。爹就用這把刀一下一下把鎖頭劈開，再把我從那扇門推了出去。'],
          ['lian', '這個缺口就是那時候崩出來的。爹說：「刀壞了還可以磨，人要是散了就找不回來了。快跑，不要回頭。」'], ['lian', '我真的一次都沒有回頭。所以這把刀，我一直不敢用，也不敢拿去磨。'],
          ['player', '那就先放著吧。刀架最裡面那一格，以後就是它的。']],
        reward: { aff: 3 } },
      { hint: '她想再試一次那道「千絲豆腐」', aff: 55, need: { item: { tofu: 4 } },
        lines: [['narr', '你準備好了四塊豆腐。今晚由你請客，她負責切，你負責燒湯。'], ['lian', '林家的孩子，要能把一塊嫩豆腐切成一千根細絲，而且放進水裡都不會斷，才可以碰灶台。'],
          ['lian', '我從七歲開始切，一直切到家散掉的那一年，爹一次都沒有點過頭。'], ['narr', '第一塊豆腐切斷了。第二塊切得粗細不均勻。第三塊才切到一半，她的手就開始發抖。'],
          ['player', '最後一塊，我替妳扶著砧板。'], ['narr', '第四塊豆腐放進水裡，像一朵白菊花一樣散開，只有最外面那一圈斷了三根。'], ['lian', '……還差三根。爹，還差三根呢。'], ['narr', '她捧著湯碗笑了，可是眼眶也紅了。'], ['narr', '斷掉的那三根，她也撈起來吃了。']],
        reward: { attr: ['cook', 2], aff: 3 } },
      { hint: '一個從南邊寄來的包袱', aff: 70,
        lines: [['narr', '一個趕車的人把一個舊包袱放在櫃檯上。他說這是南邊一位姓許的老婆婆託他送的，老婆婆打聽了三年，才打聽到阿蓮在這裡。'], ['lian', '許婆……是以前在我家灶房燒火的許婆！'],
          ['narr', '包袱裡有一塊中間已經磨凹的磨刀石，還有一張字寫得歪歪扭扭的字條。'], ['lian', '「老爺被帶走之前交代過我，如果小姐還在拿刀，就把這塊石頭交給她。老爺還要我跟她說，刀缺了口，人沒有。」'],
          ['lian', '……爹到了最後，心裡惦記的還是我的刀工。'], ['narr', '阿蓮抱著磨刀石，在灶房的小凳子上坐到半夜。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '那把刀，該磨一磨了', aff: 80, need: { item: { tofu: 2 } },
        lines: [['narr', '天還沒亮，後院傳來沙、沙、沙的聲音。阿蓮蹲在井邊，用那塊舊磨刀石磨那把缺口的刀。'], ['lian', '少掌櫃你看。這個缺口太深，普通的磨刀石磨不平，可是把毛刺磨順以後，就不會割手了。'],
          ['player', '豆腐我已經準備好了。妳就用這把刀切，我來煮，這一碗算我請妳的。'],
          ['narr', '她一刀一刀切下去，豆腐在清水裡散了開來。一共一千根，連一根都沒有斷。'], ['lian', '爹，我切出來了。用的是你的刀。'],
          ['narr', '羹煮好了。阿蓮喝了兩口，又給你舀了半碗。'],
          ['lian', '以後這一把就是雲來客棧的主刀了。那個缺口我也不打算再去補它，就這樣留著念想。……對了，下次我要是切斷了，你不准拿今天來笑我，不然明天的紅燒肉可沒你的份喔。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 60 } },
    ],
    backstory: [
      '阿蓮本姓林。林家三代御廚，到她祖父那一代，一道壽宴上的菜觸怒了貴人，一夜之間被抄了家，族人也散了。',
      '林家的規矩，孩子要先過「千絲豆腐」這一關才准上灶。她的父親林守拙一輩子沒誇過她一句，卻在抄家那晚，用自己的主刀劈開後門的鎖，把她推了出去。',
      '她一路往南逃，在大大小小的飯鋪裡洗過碗、剝過蒜，從不說自己姓什麼。直到雲伯在桃溪鎮的橋邊看見她用一把借來的鈍刀，把蘿蔔切得薄到能透光，才把她帶回了客棧。',
      '那把缺了口的刀跟了她二十年，一次也沒用過。如今它插在雲來客棧刀架的第一格。她說，刀缺了口，人沒有。',
    ],
  },
  // ---------- 蘇嵐 ----------
  qing: {
    title: '山門外的木劍', teaser: '蘇嵐有時會對著青嵐山的方向發呆。',
    start: { aff: 45, cond: () => Story.f('qingChoice') === 'stay' },
    steps: [
      { hint: '蘇嵐的包袱裡，有一把斷掉的木劍', aff: 45,
        lines: [['narr', '蘇嵐在後院曬包袱裡的東西，一把只剩半截的小木劍從裡面掉了出來。'], ['qing', '哇啊！不准看！還我還我——這、這不是小孩子玩的木頭劍，是絕世神兵的胚子！'],
          ['qing', '……好啦，我說。我是被人放在青嵐山門口的棄嬰。師父撿到我的時候，襁褓裡就塞著這把木劍，那時候它就已經是斷的了。'],
          ['qing', '師兄弟們都有爹娘寄來的家書，可是我只有這個。'], ['qing', '所以我才那麼想贏。因為只要我贏了，好像就能證明把我放在山門口的那個人，沒有把我放錯地方。'],
          ['narr', '你把木劍撿起來，拍掉上面的土，放回{她|他}手裡。']],
        reward: { aff: 3 } },
      { hint: '青嵐山來信，要{她|他}回去參加劍試', aff: 60,
        lines: [['narr', '一隻青羽信鴿落在屋簷上。蘇嵐拆開信，臉色一下子白了。'], ['qing', '師父要我回山參加今年的劍試。對手……是上次贏我的那位師姊。'],
          ['qing', '{P}，我老實跟你說。上次我其實不是打不過師姊。是因為最後一劍刺出去的時候，我看見師姊的手腕上有舊傷，所以我把劍收了回來。'],
          ['qing', '結果師父說，劍修出劍的時候不可以猶豫。我覺得很丟臉，就跑下山了。'], ['player', '收劍不是因為膽小，是因為{妳|你}把對面當成活生生的同門，沒有只顧著輸贏。'], ['qing', '……你這個人，怎麼老是說這種話。']],
        reward: { aff: 4 } },
      { hint: '陪{她|他}在屋頂上練一夜的劍', aff: 72,
        lines: [['narr', '那一夜，你提著燈籠坐在屋脊上，看蘇嵐把同一招練了三百遍。'], ['qing', '我端盤子的時候就一直在想，湯不能灑出來，可是腳步也不能停下來。'],
          ['qing', '劍應該也是一樣的吧？可以出得快，也可以收回來，就是不能亂。'], ['narr', '最後一劍，{她|他}刺到你面前三寸，穩穩地停住了，連你手上的燈火都沒晃一下。'],
          ['qing', '看到沒！這一招就叫「三碗辣麵不灑湯」，是跑堂教我的！……欸，不准笑，這名字多威風啊！']],
        reward: { attr: ['speed', 3], aff: 4 } },
      { hint: '劍試之後', aff: 85,
        lines: [['narr', '蘇嵐回青嵐山去了三天。回來的那個傍晚，{她|他}站在客棧門口，衣角上還沾著山上的露水。'], ['qing', '我輸了半招。'],
          ['qing', '可是師父當著所有人的面說：「蘇嵐這一劍，收得比誰都還要穩。青嵐劍派教了三十年，才教出一個知道劍為什麼要收的弟子。」'],
          ['qing', '師父還把這個交給我。這是當年放在襁褓裡的另外半截木劍。原來師父一直替我收著，他說要等到我不再只想著贏的那一天，才要拿給我。'],
          ['narr', '兩截木劍合在一起，劍身上刻著兩個很小的字：「平安」。'], ['qing', '原來把我放在山門口的那個人，只希望我平安。……{P}，我現在很平安喔。'],
          ['narr', '{她|他}紅著耳根，從包袱裡掏出一大包青嵐山的雲霧茶塞進你懷裡，小聲補了一句：「這是我趁師父不注意……咳，師父准我帶下山的！」']],
        reward: { attr: ['speed', 3], aff: 5, rep: 50, items: { tea: 6 } } },
    ],
    backstory: [
      '蘇嵐是個棄嬰。十九年前的冬天，青嵐劍派的掌門在山門外的石階上撿到一個襁褓，裡頭除了孩子，只有半截小木劍。',
      '「嵐」是掌門取的名，「蘇」是那天山下蘇家村施粥的人家的姓。掌門說，總得讓孩子有個吃過飯的地方當老家。',
      '{她|他}在山上長大，練劍比誰都拚命，因為別的師兄弟有家書，{她|他}只有劍。去年劍試，{她|他}在最後一招看見對手的舊傷，收了劍，輸了；賭氣下山，盤纏快要花光的時候，又打破了雲來客棧的花瓶，欠下三百文。',
      '那三百文，{她|他}用三十天的跑堂還清了。另外半截木劍，{她|他}後來也拿到了。兩截合起來，刻的是「平安」。',
    ],
  },
  // ---------- 白墨 ----------
  mo: {
    title: '青石村的帳', teaser: '白墨的書箱底下，壓著一本不是客棧的帳。',
    start: { aff: 40 },
    steps: [
      { hint: '書箱底下那本發黃的帳冊', aff: 40,
        lines: [['narr', '白墨對帳的時候，從書箱裡滑出一本發黃的帳冊，封面寫著「青石村賑糧」。'], ['mo', '……掌櫃看見了。那也罷，在下就說了吧。'],
          ['mo', '在下是青石村人。九年前鬧大旱，朝廷撥了三千石賑糧下來，可是真正送到村裡的，只有三百石摻了沙的陳米。'],
          ['mo', '家父是村裡的塾師，他把每一戶領到的數目一筆一筆記了下來。這本帳就是他記的。'], ['mo', '那年冬天，村裡一共走了四十一個人。家父是第四十二個。'],
          ['player', '（{她|他}一個數字接一個數字地說，像在對帳。我一時不知道該接什麼話。）'],
          ['narr', '白墨撿起帳冊，拍掉封面上的灰，又把它放回了書箱最底下。']],
        reward: { aff: 3 } },
      { hint: '每年這個時候，白墨都想煮一鍋粥', aff: 55, need: { item: { rice: 6 } },
        lines: [['narr', '白墨信誓旦旦說要親自熬粥，結果照著書裡寫的「文火慢燉」，硬是只塞了半根細柴，三息不到就把灶火憋熄了，還燻了一臉鍋灰。你憋著笑接過勺子，替白墨熬了一大鍋白粥，抬到客棧門口。'], ['mo', '今天是當年青石村開倉放糧的日子。在下每年到了這一天都會施一鍋粥，只是往年在下只買得起半鍋的米。'],
          ['narr', '挑夫、小乞丐、趕路的腳夫，每個人都領到一碗。白墨每盛一碗，嘴裡就默唸一個名字。'],
          ['mo', '在下每次赴考的策論，寫的都是這本帳上的事。考官說：「你只是一個書生，難道管得了天下的糧倉嗎？」'], ['mo', '在下確實管不了。可是在下記得住。記帳的人，至少不能讓這些數目憑空消失。'],
          ['narr', '鍋底還剩下最後一碗。你把它盛給白墨，{她|他}就站在門口喝完了。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '一位過路的客人，翻了那本帳', aff: 70,
        lines: [['narr', '一位風塵僕僕的中年客人在櫃檯等房。白墨剛才把那本舊帳冊從箱底拿出來晾曬，放在櫃檯角落，起身去拿房門鑰匙的時候，袖子不小心把它掃到了地上。客人彎腰撿起來，本來想順手還回去，看到封面卻愣住了，就站在櫃檯前看了很久，一頁也沒有跳過。'],
          [NPCQ('中年客人'), '這位帳房，請問這本帳可不可以借本官——借在下抄一份？'], ['mo', '……閣下是？'],
          [NPCQ('中年客人'), '在下是巡按御史，奉旨來查九年前煙水三府賑糧虧空的案子。在下已經查了半年，可是各縣的帳冊都「恰好」被火燒掉了。'],
          ['mo', '這一本沒有被燒掉。因為家父臨終之前，把它縫進了在下的棉襖裡。'],
          [NPCQ('中年客人'), '令尊縫的這幾針，替這個案子留下了唯一的一本帳。在下抄完，一定原樣奉還。'], ['narr', '那一夜，白墨房裡的燈一直亮到天亮。{她|他}把四十二個名字工工整整地另外抄了一頁，附在帳冊的後面。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '京城來的消息', aff: 82,
        lines: [['narr', '邸報傳到了桃溪鎮。上面說煙水三府的賑糧案已經查清楚了，前任知府被革職下獄，朝廷補發了撫卹，青石村也立了一塊碑。'], ['mo', '碑上刻了四十二個名字。最後一個，是家父。'],
        ['mo', '在下每年施粥時唸的那些名字，往後有一塊石頭替在下記著了。'],
          ['mo', '御史大人來了信，說他可以保舉在下進都察院當一名書吏。'], ['player', '{妳|你}要去嗎？'],
          ['mo', '在下回信告訴他，帳已經交出去了，在下的那一場考試，也就算考完了。'], ['mo', '這本舊帳在下不會燒掉，也不再壓在箱底了。在下想把它擺在客棧的帳冊旁邊。以後要是有誰想剋扣伙食，或是掌櫃偷拿廚房的桂花糕沒入帳，就先問問它。'],
          ['narr', '白墨把舊帳冊端端正正地擺上了帳房的架子。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '白墨生在煙水的青石村，父親是村裡唯一的塾師，教{她|他}的第一件事是記帳：「字可以寫得醜，數目不可以錯。」',
      '九年前大旱，賑糧層層剋扣。父親把每一戶實領的數目記成一本帳，想遞到府城，卻在那個冬天又病又餓，過世了，臨終前把帳冊縫進了孩子的棉襖。',
      '白墨{女扮男裝、|}三次赴考，每一次的策論都繞不開那本帳，每一次都落榜。第三次，考官當場撕了卷子。{她|他}揣著僅剩的盤纏走到桃溪鎮，在雲來客棧的門口，被雲伯問了一句：「會打算盤嗎？」',
      '如今那本舊帳就放在客棧帳冊的旁邊。{她|他}說，聖賢書教人治天下，帳冊教人別餓著眼前的人。後者{她|他}總算及格了。',
    ],
  },
  // ---------- 青苗 ----------
  miao: {
    title: '埋桃核的人', teaser: '青苗常常夢見一個聲音。',
    start: { aff: 40 },
    steps: [
      { hint: '青苗說，她夢見有人在樹下說話', aff: 40,
        lines: [['miao', '吶，我昨天又作夢了。'], ['miao', '夢裡有一個人蹲在地上，用手挖土，一邊挖一邊說話。可是我聽不清楚她說什麼。'],
          ['miao', '我睡了三百年，每年都夢到一次。醒來以後，胸口這裡暖暖的。'], ['miao', '人類的夢也是這樣嗎？還是……那個不是夢？'],
          ['player', '人的夢醒來多半就忘了。每年都夢到同一個人，應該不只是夢。']],
        reward: { aff: 3 } },
      { hint: '老桃樹的樹根底下，好像埋著東西', aff: 55,
        lines: [['narr', '青苗拉著你蹲在老桃樹下，把耳朵貼在樹根上。'], ['miao', '就是這裡！這裡的土味道不一樣，有鐵鏽的味道，還有一點點甜——欸，你別攔我，我才沒用舌頭舔，是用樹根聞的啦！'],
          ['narr', '你們小心地挖開泥土，挖出一只巴掌大的陶罐。罐裡是一枚生了綠鏽的小銅鈴，還有一塊刻了字的瓦片。'],
          ['narr', '瓦片上的字歪歪的，看起來像是小孩子刻的。上面寫著：「阿爹說種樹的時候要許願。我的願望是，這裡永遠都有人來吃飯。——桃兒」'], ['miao', '桃兒……是誰呀？'],
          ['miao', '吶，好奇怪喔。我明明不認識她，可是胸口又暖暖的，跟作完夢的時候一樣。']],
        reward: { aff: 4 } },
      { hint: '問問鎮上最老的人', aff: 68,
        lines: [['narr', '槐伯說這棵樹比他爺爺還要老，想打聽的話，得去問常在鎮口曬太陽的那位九十歲老翁。老翁聽到「桃兒」這兩個字，瞇著眼睛想了很久。'], [NPCQ('老翁'), '我太爺爺的太爺爺那一輩就是這麼傳下來的，三百年前天下剛亂起來的時候，雲來客棧好幾次被兵火燒壞，有一陣子縮成官道旁一間暫時遮風擋雨的小麵鋪。'],
          [NPCQ('老翁'), '麵鋪的東家有個小閨女，名字叫桃兒。有一年鬧兵災，過路的人都餓著肚子，她爹就把最後一袋麵粉都煮成麵，分給過路的人吃了。'],
          [NPCQ('老翁'), '小閨女沒有東西可以給人，就把自己一直捨不得吃的一顆桃子，連著桃核一起埋在了後院。後來……後來那個孩子沒有熬過那個冬天。'],
          ['miao', '……'], ['narr', '青苗沒有說話。回客棧的路上，她一直緊緊抓著你的袖子。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '那個聲音，這一次聽清楚了', aff: 80,
        lines: [['narr', '夜裡，青苗抱著那枚小銅鈴，坐在老桃樹下。風一吹，鈴響了。'], ['miao', '我聽清楚了。'],
          ['miao', '她說：「你要長得很高很高，讓走路的人老遠就看得到，知道這裡有飯吃。」'], ['miao', '原來我不是自己長出來的。我是一個願望。'],
          ['miao', '桃兒許了願以後，我就在樹下睡了三百年……她的願望，我有沒有做到呀？'], ['player', '妳看大堂裡，每天都坐滿了人。'],
          ['miao', '嗯！那我要繼續長，長到比屋頂還高！……所以少掌櫃，為了讓我快點長高，今晚的晚飯可以再多添一碗嗎？'], ['narr', '青苗把銅鈴繫在了桃樹最低的枝頭。從那天起，每逢有客人進門，那枚鈴就會輕輕地響一聲。']],
        reward: { attr: ['str', 4], aff: 5, rep: 60, items: { peach: 3 } } },
    ],
    backstory: [
      '三百年前，雲來客棧曾因兵火幾度傾頹，一度縮成官道旁一間賣麵的草棚。當時的東家有個七歲的女兒，小名桃兒。',
      '兵荒馬亂的那一年，草棚把最後一袋麵煮給了逃難的人。桃兒把自己捨不得吃的一顆桃連核埋在後院，刻了一塊瓦片許願：願這裡永遠有人來吃飯。她沒能看到那顆桃核發芽。',
      '桃核長成了樹。草棚換了十幾任東家，變成飯館，又變成客棧；每一任東家都說不清為什麼，就是捨不得砍後院那棵從不開花的老桃樹。',
      '三百年的炊煙，把那個願望養成了靈。青苗在樹下睜開眼睛，聞到的第一個味道是灶房裡的麵湯。',
    ],
  },
  // ---------- 鐵山 ----------
  shan: {
    title: '平安鏢', teaser: '鐵山每個月發了月俸，總會出門一趟。',
    start: { aff: 40 },
    steps: [
      { hint: '鐵山的月俸，總是剩不下幾個錢', aff: 40,
        lines: [['narr', '月初發俸的隔天，你看見鐵山在鎮口的車馬行，把一個沉甸甸的布包交給趕車的。'], ['shan', '咳！小掌櫃，俺、俺這是託車馬行捎點桃溪土產……算了，包袱叮噹響也騙不過你，你都瞧見啦。'],
          ['shan', '俺那兄弟老周，是為了替俺擋住山賊才走的。那趟鏢是俺接的，路也是俺挑的。'], ['shan', '他留下了一個媳婦和一個娃。俺沒有臉去見人家，只敢每個月託人捎錢過去，也不敢留名字。'],
          ['shan', '已經十一年了。那個娃今年應該有十七歲了吧。'],
          ['player', '你沒有想過去看看他們嗎？'],
          ['shan', '……想過。可是俺不曉得見了面，第一句話該說什麼。']],
        reward: { aff: 3 } },
      { hint: '一個揹著刀的少年來投宿，打聽一個人', aff: 55,
        lines: [['narr', '傍晚，一個揹著舊單刀的少年走進客棧，開口就問：「這裡有沒有一個叫鐵山的鏢師？」'], [NPCQ('少年'), '我姓周。我爹十一年前死在鏢路上。鏢局的人說，帶隊的鏢頭丟下他，自己跑了。'],
          ['narr', '鐵山端著的一摞碗，「嘩啦」一聲全碎在地上。'], ['shan', '……是俺。帶隊的是俺。'],
          [NPCQ('少年'), '我找了你兩年。我要你親口告訴我，那一天到底是怎麼回事。'], ['shan', '小掌櫃，給這孩子開一間上房，房錢記在俺的帳上。……等俺想好怎麼開口，俺會一個字都不漏地告訴他。']],
        reward: { aff: 3 } },
      { hint: '鐵山要說出那一天的事', aff: 68, need: { item: { wine: 2 } },
        lines: [['narr', '你溫了兩碗米酒，擺在石桌上。鐵山一口都沒有喝。'], ['shan', '那一趟押的是藥材。俺們走到黑風口的時候，遇上了四十多個山賊。東家派來的人先跑了。'],
          ['shan', '俺的腿上中了箭。是你爹把俺推上馬，他自己提著刀回頭去擋山賊。他說：「這批藥是要救人的，總得有人把它送到。山哥，你的馬快。」'],
          ['shan', '俺把藥送到了。等俺再回頭去找他……就只找回這個。'], ['narr', '鐵山從懷裡摸出一塊磨得發亮的銅牌，上面刻著「周」字。'],
          [NPCQ('少年'), '……那每個月捎來的錢——'], ['shan', '是俺捎的。俺沒有丟下他，可是活下來的人是俺。這筆帳，俺一輩子都欠著。'],
          ['narr', '少年握著銅牌，過了很久才開口，嗓子是啞的：「我娘說，寄錢的人，一定是我爹信得過的人。」'],
          ['narr', '鐵山這才端起那碗酒，一口喝乾了。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '那孩子臨走前，留了一句話', aff: 80,
        lines: [['narr', '少年在客棧住了五天。鐵山每天清早拿著根擀麵杖教他刀法，罵得比當年當鏢頭還兇，罵完又悄悄叫阿蓮多給少年盛兩勺肉。'], [NPCQ('少年'), '鐵山叔，我要去縣城的鏢局當趟子手了。我爹的刀，我想接著用。'],
          ['shan', '走鏢很苦的，你娘捨得嗎？'], [NPCQ('少年'), '我娘說：「你是你爹信得過的人教出來的，所以我放心。」她還要我帶一句話給你。她說以後不要再捎錢了，逢年過節的時候，就回家吃頓飯。'],
          ['narr', '鐵山這條鐵打的漢子，蹲在客棧門口，用袖子捂著臉，肩膀一抽一抽的。'],
          ['shan', '小掌櫃……俺這趟鏢，押了十一年，今天總算送到了。'],
          ['player', '那今年過年，你就回去吃那頓飯吧。客棧這邊有我們。'], ['narr', '鐵山吸了吸鼻子，硬邦邦補了一句：「今兒個風真大，吹得俺眼睛疼。」說完，他接過少年留下的父親銅牌，端端正正釘在了自己的房門上。']],
        reward: { attr: ['str', 4], aff: 5, rep: 70, gear: ['weapon', 'gauntlet'] } },
    ],
    backstory: [
      '鐵山十六歲進鏢局，從趟子手一路做到鏢頭，押了二十年的鏢，沒丟過一趟貨。同行都叫他「鐵秤砣」：沉、穩、壓得住。',
      '十一年前的黑風口，他押一批救疫的藥材遇上山賊。結義兄弟老周把中箭的他推上馬，自己回頭斷後。藥送到了，人沒回來。',
      '鏢局對外說是「鏢頭先走」，他一句也沒辯。他辭了鏢頭，把半輩子的積蓄和之後每個月的工錢，都匿名捎給老周的遺孀，自己走到哪裡算哪裡，直到在桃溪鎮的雲來客棧坐下來喝了一碗熱湯。',
      '那把刻著「平安」的玄鐵刀，原本是一對，另一把在老周手裡。如今老周的兒子揹著它，走在他父親走過的鏢路上。',
    ],
  },
});

Object.assign(MATE_QUESTS, {
  // ---------- 胡九娘 ----------
  jiu: {
    title: '第九條尾巴', teaser: '月圓的夜裡，九娘會一個人數著什麼。',
    start: { aff: 45 },
    steps: [
      { hint: '月圓的夜裡，屋頂上的影子', aff: 45, cond: () => G.weather !== 'rain' && G.weather !== 'snow',
        lines: [['narr', '月圓的夜裡，胡九娘坐在屋頂上，影子拖得很長。影子裡有一條一條的狐尾在輕輕搖動。'], ['jiu', '小掌櫃，偷看姑娘家的尾巴，可是要負責的。'],
          ['jiu', '你數數看。……對，只有八條。'], ['jiu', '人人都叫我九娘，我也懶得叫他們改口。你想問少掉的那一條去了哪裡，是吧？'], ['jiu', '呵，拿你大堂那種兩文錢一碗的糙酒可打發不了姊姊。等你請得起一壺夠好的酒，我再慢慢告訴你。']],
        reward: { aff: 3 } },
      { hint: '她說，要一壺夠好的酒', aff: 60, need: { item: { wine: 3, osmanthus: 1 } },
        lines: [['narr', '你用月桂花泡了一壺米酒，溫好了端上屋頂。九娘聞了聞，眼睛彎了起來。'], ['jiu', '桂花酒……那個人也泡過，不過他泡得比你差多了。'],
          ['jiu', '五百年前我渡劫失敗，拖著半條命倒在一間麵鋪的後門口。那間鋪子的掌櫃是個愛皺眉頭的年輕人，他把我當成野狗，餵了我一碗麵。'],
          ['jiu', '我就在他的灶邊養了一整個冬天的傷。到了開春，他染上了時疫，發燒燒到不省人事。鎮上的大夫說，可以替他準備後事了。'],
          ['jiu', '狐族的尾巴，一條就是一百年的修為，也等於一條命。'], ['jiu', '所以我咬斷了一條尾巴，塞進他的被窩裡，然後就走了。……那一年，我才剛修出第九條呢。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '灶房的樑上，好像藏著什麼', aff: 72,
        lines: [['narr', '九娘難得走進灶房一次。她抬起頭，盯著那根被油煙燻黑的主樑。'], ['jiu', '小掌櫃，搬張梯子來——別看我，油煙燻壞了毛可算你的。那上頭有我的味道。'],
          ['narr', '樑上的暗格裡放著一只小木匣。木匣裡有一綹雪白的狐毛，已經過了五百年，還是又軟又亮，像新的一樣。狐毛底下壓著一張泛黃的紙。'],
          ['narr', '「我不知道是哪一位仙家救了我一命，只留下這樣東西。我沒有什麼可以報答的，只能把這間鋪子好好開下去。我也會交代子子孫孫，凡是有客人上門，都不問來歷，先奉上一碗熱食。如果恩人有一天路過這裡，請進來坐一坐。——雲氏」'],
          ['jiu', '……這個傻子。'], ['jiu', '我還以為他早就把我忘了。原來這間客棧守了五百年的規矩，是特地留給我看的。'],
          ['narr', '她把那張紙照著原來的摺痕摺回去，摺了很久。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '那條尾巴，要不要拿回來', aff: 85,
        lines: [['narr', '九娘捧著木匣，在屋頂上坐了一整夜。'], ['jiu', '小掌櫃，這條尾巴還認得我。只要我願意，它就會回到我身上。那樣我就又是九尾了，再去渡一次劫，說不定就能成仙。'],
          ['jiu', '可是它在這根樑上待了五百年。這五百年裡，這間客棧沒有失過一次火，也沒有塌過一次灶，連路過的道士都說這裡的氣運很旺。'],
          ['jiu', '你說，我要是把它拿走了，這屋頂還撐不撐得住？'], ['player', '撐得住的。就算哪天屋頂撐不住了，也還有我們在。'],
          ['jiu', '……呵，嘴倒是越來越甜了。'], ['narr', '她把木匣放回了樑上的暗格，輕輕蓋上。'],
          ['jiu', '成仙有什麼好？天上可沒有人會皺著眉頭，端一碗麵給一隻野狗。八條就八條吧，梳起來還省事。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 70 } },
    ],
    backstory: [
      '胡九娘修行五百多年。狐族一百年修一尾，九尾渡劫，過了就是天狐。她是族裡三千年來修得最快的一個。',
      '第一次渡劫，她敗了，拖著重傷倒在人間一間麵鋪的後門。麵鋪的年輕東家姓雲，把她當成受傷的野狗，餵了一碗麵，說：「吃飽了，就不疼了。」',
      '那年開春，東家染上時疫，病得快不行了。她咬斷剛修成的第九條尾巴換了他一條命，不告而別，從此只有八尾，卻還是任由大家喊她九娘。',
      '雲家的祖訓「凡有來客，不問來歷，皆奉熱食一碗」，傳了五百年。那綹狐毛至今藏在灶房的主樑上，護著這間客棧的灶火不滅。她決定讓它繼續待在那裡。',
      '五百年後，青丘祭壇下的玄尾妖狐倒下的那天夜裡，她的第九條尾巴重新長了出來。',
    ],
  },
  // ---------- 姜鐵兒 ----------
  tie: {
    title: '沒打完的劍', teaser: '姜鐵兒的枕頭底下，壓著一張舊圖紙。',
    start: { aff: 40 },
    steps: [
      { hint: '那張畫了一半的劍圖', aff: 40,
        lines: [['narr', '鐵兒攤開一張已經發脆的圖紙。上面畫著一把劍身修長的劍，可是有一個地方被墨塗掉了，旁邊還批了「不對」兩個字。'], ['tie', '這是我爹最後那把劍的圖。他畫了十幾年，改了一百多次。'],
          ['tie', '我爹的眼睛，是被爐火燻壞的。看不見了以後，他就天天摸著這張圖，說缺一塊隕鐵。'],
          ['tie', '可是我一直想不通。我們後來明明找到過一小塊隕鐵，他摸了摸以後，還是說「不對」。到底是哪裡不對啊！']],
        reward: { aff: 3 } },
      { hint: '她想在後院起一座像樣的爐子', aff: 55, need: { stone: 12 },
        lines: [['narr', '鐵兒向你要了一批石材，三天之內，在後院砌起了一座半人高的鍛爐。要不是你死命攔著，她差點把爐口對著老桃樹砌。'], ['tie', '好了！風箱是我自己做的，火能燒到發白，拿來烤地瓜肯定一息就焦！'],
          ['tie', '少掌櫃，我想把我爹那把劍打出來。我要照著圖打，一錘都不差。'], ['narr', '爐火燒了七個晚上。到了第七夜，一把修長的劍胚被放進水裡淬火。只聽見「嗤」的一聲，劍身從中間裂成了兩截。'],
          ['tie', '……又是這樣。我爹當年也是這樣，他照著圖打，結果打一把就裂一把。'], ['tie', '是我的錘不夠穩，還是這張圖，從一開始就打不出來？'],
          ['player', '妳的錘很穩，我在旁邊看了七個晚上。把圖拿來，我們再看一次。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '圖紙的背面，好像還有字', aff: 70,
        lines: [['narr', '你把那張圖紙拿到燈下。火光從背面透過來，被墨塗掉的地方，隱約浮出原本的線條。'], ['player', '鐵兒，妳看。被塗掉的地方不是劍脊，而是劍刃。這把劍原本畫的樣子，是沒有開鋒的。'],
          ['tie', '沒有鋒？那還算什麼劍……等等。'], ['narr', '圖紙背面的角落裡，有一行幾乎快要褪光的小字：「送給阿蘅。妳說這輩子不想再傷人了，那我就打一把不傷人的劍給妳。」'],
          ['tie', '阿蘅……是我娘的名字。'], ['tie', '我娘是走江湖的劍客，生下我沒多久就走了，再也沒回來。我爹從來不提她。'],
          ['tie', '原來不是打不出來。是因為要送的那個人已經不在了，所以他不管怎麼打，都覺得「不對」。'],
          ['tie', '……我爹真是的。這種事，跟我說一聲不就好了。']],
        reward: { aff: 5 } },
      { hint: '最後一爐火', aff: 82, need: { stone: 6 },
        lines: [['narr', '這一次，鐵兒沒有照圖。她閉著眼睛，一錘一錘，像是在聽鐵說話。'], ['tie', '我爹看不見以後，都是用聽的。他說，鐵想變成什麼樣子，它自己會告訴你。'],
          ['narr', '天亮的時候，劍打好了。這把劍沒有鋒，也沒有尖，握在手裡沉甸甸的，很穩。'],
          ['tie', '不傷人的劍……爹，我替你打完了。阿娘要是哪一天路過這裡，就能看得到了。'],
          ['tie', '少掌櫃，這把劍掛在大堂好不好？就掛在大家吃飯抬頭看得見的地方。'], ['narr', '無鋒劍掛上了大堂的橫樑。來往的江湖客看見它，不知為什麼，說話的聲音都輕了些。'],
          ['tie', '嘿嘿，下一把打什麼呢……先把阿蓮姊那把歪了柄的鍋鏟修好吧！這次我給她鍛成玄鐵實心的，保證再也撬不歪——咦，少掌櫃你幹嘛替她捏把汗？']],
        reward: { attr: ['str', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '姜家世代鑄劍，傳到鐵兒的父親姜爐生，已經是第七代。姜爐生年輕時打的劍吹毛斷髮，江湖上很多人求都求不到。',
      '他娶的是個厭倦了廝殺的女劍客，名叫阿蘅。阿蘅說，這輩子不想再傷人了。他就答應為她打一把「不傷人的劍」。這把劍，他畫了十幾年的圖。',
      '鐵兒出生後不久，阿蘅為了了結一樁舊怨獨自離家，從此音訊全無。姜爐生再也沒提過妻子，只是一把接一把地打那把劍，打到爐火燻瞎了眼，還在說「不對」。',
      '鐵兒以為父親缺的是一塊天外隕鐵，為此闖進了後山礦坑。後來她才懂，父親缺的從來不是鐵。那把無鋒的劍，如今掛在雲來客棧的大堂。',
    ],
  },
  // ---------- 玄塵 ----------
  xuan: {
    title: '亂葬崗的三天三夜', teaser: '玄塵一直想不通，那三天屍群為什麼沒有撲上來。',
    start: { aff: 40 },
    steps: [
      { hint: '那三天三夜，有一件怪事', aff: 40,
        lines: [['xuan', '少掌櫃，貧道有一件事想了很久，越想越覺得不對。'], ['xuan', '上次在亂葬崗，屍群把貧道圍了三天三夜。可是貧道的符在第一晚就用完了。'],
          ['xuan', '照理說沒有符就擋不住了，可是後面那兩天，它們只是圍著貧道，一步也沒有再靠近。'], ['xuan', '貧道一直以為是自己道行高深、一身正氣震懾妖邪……咳。可仔細一想，貧道出門前替自己卜了個「大吉」才一頭撞進亂葬崗，連傳音符都會畫成鬼畫符，哪裡來的正氣。'],
          ['xuan', '那它們……到底是在怕什麼東西？還是在讓著什麼東西？']],
        reward: { aff: 3 } },
      { hint: '給師父的傳音符，這次要畫得端正', aff: 55,
        lines: [['narr', '玄塵點了香、洗乾淨手，屏住氣畫了一道傳音符。這一次，一筆都沒有畫歪。'], ['xuan', '師父！徒兒想問，當年您是在哪裡撿到徒兒的？'],
          ['narr', '符紙燒完以後過了很久，才有一個蒼老的聲音從青煙裡傳出來。'], [NPCQ('師父的聲音'), '咦？這道傳音符居然沒把為師的鬍子燒著……看來你是認真了。你終於問了。二十年前，荒山上很不太平，為師那時候是上山去收屍的，結果在亂葬崗聽見了你的哭聲。'],
          [NPCQ('師父的聲音'), '那裡有一座新墳，墳前放著一個襁褓。四周趴著幾十具行屍，可是它們只圍成一圈，沒有一具越過那座墳。'],
          [NPCQ('師父的聲音'), '為師沒有騙你，你真的是為師從死人堆裡抱回來的。至於那座墳是誰的……你自己回去看吧。'], ['xuan', '……'],
          ['narr', '青煙散了。玄塵還跪在原地，手裡捏著燒剩的符灰。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '回亂葬崗，找那座墳', aff: 70, need: { item: { tea: 2, rice: 2 } },
        lines: [['narr', '你煮了兩碗清茶泡飯裝進食盒，陪玄塵回了一趟亂葬崗。白天的亂葬崗，只是一片長滿野草的荒坡。'], ['narr', '在{她|他}當初被困的那塊空地正中央，有一座塌了半邊的小墳。墓碑上的字已經模糊了，只認得出兩行：「……氏之墓」「希望我的孩子平安長大」。'],
          ['xuan', '那三天，貧道就是背靠著這塊碑才撐過來的。'], ['xuan', '那時候貧道還嫌它硌背。'],
          ['narr', '玄塵跪下去，把一碗泡飯端端正正擺在墳前，磕了三個頭。另一碗，{她|他}就坐在墳邊吃完了。'],
          ['xuan', '……娘。孩兒來晚了。孩兒現在每天都吃得很飽，您不用擔心。'],
          ['player', '（我沒有催{她|他}。食盒空了，我們在墳邊坐到太陽偏西才回去。）']],
        reward: { aff: 5 } },
      { hint: '一道從來沒畫成過的符', aff: 82,
        lines: [['narr', '回來以後，玄塵把自己關在房裡三天。等到出來的時候，手裡捧著一道符。那道符的筆畫很圓潤，是一口氣畫到底的。'], ['xuan', '這是「安魂符」。它是道觀裡最難畫的一道符，師兄們都說貧道一輩子也畫不出來。'],
          ['xuan', '師父說，這道符靠的不是道行，而是畫符的人真心想讓某個人安息。貧道以前畫不出來，是因為不知道該讓誰安息。'],
          ['narr', '那天夜裡，亂葬崗上亮起了一點溫暖的金光。從那以後，這一帶的遊魂行屍再沒靠近過桃溪鎮半步，那座小墳也安安靜靜地長滿了青草。'],
          ['xuan', '少掌櫃，貧道以前下山，是想證明自己不笨。可是現在貧道知道了，原來有一個人花了二十年，一直替貧道擋著那一圈行屍。'],
          ['xuan', '所以貧道也得替她，好好護著別人才行。就先從這間客棧開始！'], ['narr', '玄塵在客棧門口那道歪歪扭扭的鎮宅符旁邊，又貼上了一道端端正正的新符。至於舊的那張，{她|他}說撕了可惜，剛好當作「前後對照」。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 70 } },
    ],
    backstory: [
      '二十年前，一個逃荒的年輕婦人病倒在桃溪鎮外，懷裡抱著剛滿月的孩子。好心人把她葬在了亂葬崗，墓碑是她自己生前託人刻的：「願吾兒平安長大」。',
      '她的執念沒有散。亂葬崗的行屍再多，二十年來沒有一具越過那座墳。雲遊的老道士就是在那裡聽見了嬰兒的哭聲。',
      '孩子被抱回山上的道觀，取名玄塵。{她|他}是觀裡最笨的徒弟，符畫不正、咒背不全，卻是唯一一個每次齋飯都吃得乾乾淨淨的。老道士說：「吃得下飯的人，命硬。」',
      '{她|他}偷溜下山捉妖，偏偏一頭撞進了那片亂葬崗，背靠著母親的墓碑撐了三天三夜。那道{她|他}終於畫成的安魂符，至今貼在墳前，風吹雨打都沒有褪色。',
    ],
  },
  // ---------- 金鈴 ----------
  jinling: {
    title: '偷吃糖的孩子', teaser: '金鈴的圍裙口袋裡，總藏著幾顆糖。',
    start: { aff: 40 },
    steps: [
      { hint: '半夜的灶房，有人在熬糖粥', aff: 40,
        lines: [['narr', '半夜，灶房飄出一股焦甜的香氣。金鈴守著一只小砂鍋，鍋裡是再普通不過的白糖粥。'], ['jinling', '……看什麼看！半夜三更不睡覺，本小姐只是、只是在試這口破砂鍋的受熱均不均勻！'],
          ['jinling', '……好啦。這是我娘以前煮的粥。金鼎樓的菜譜上沒有這種東西，因為我爹說它上不了檯面。'],
          ['jinling', '我七歲那年，我娘離開了家。她走之前的那天晚上，就煮了這麼一鍋粥，然後看著我吃完。'], ['jinling', '我煮了十幾年，可是味道就是不對。明明就只有米、水和糖這三樣東西……'],
          ['player', '下次妳煮的時候叫我來嚐吧。多一個人試，總比妳自己猜來得快。']],
        reward: { aff: 3 } },
      { hint: '她想再煮一次，這次要你幫忙嚐', aff: 55, need: { item: { rice: 4, sugar: 3 } },
        lines: [['narr', '金鈴一口氣煮了四鍋白糖粥，盯著你一鍋一鍋地嚐，你喝到第四碗時甜得連牙根都在發軟。'], ['jinling', '不許露出那種表情！怎麼樣？這鍋我用了三種糖，米是泡過的，火候分三段——'],
          ['player', '很好吃。可是這鍋太講究了，不像是煮來哄孩子的粥。'], ['jinling', '……那你煮！'],
          ['narr', '你煮第五鍋的時候，她在旁邊一直挑毛病。結果你一分心，鍋底就燒焦了。她舀起一口嚐了嚐，整個人愣住了。'],
          ['jinling', '……就是這個味道。我娘煮粥的時候手上還抱著我，根本顧不了火。所以那鍋粥的鍋底本來就是焦的。'],
          ['jinling', '我爹嫌她連粥都煮不好。可是我……我最喜歡刮鍋底那一層焦糖。'], ['narr', '她低著頭把那鍋粥吃完，連鍋底都刮乾淨了。你假裝沒看見她的肩膀在抖。']],
        reward: { aff: 4, attr: ['cook', 2] } },
      { hint: '一位獨自投宿的婦人，點了一籠蝦餃', aff: 70,
        lines: [['narr', '一位穿著樸素的婦人獨自來投宿。她別的什麼都沒點，只要了一籠蝦餃。她吃得很慢，一顆一顆地吃，像是捨不得吃完。'], ['narr', '第二天清早，婦人已經退了房。枕頭上留著幾枚銅錢，和一張摺得整整齊齊的字條。'],
          ['jinling', '「蝦餃的皮妳多擀了三遍。妳還是跟小時候一樣，做什麼事都要比別人多做三遍。妳的菜裡面已經有味道了。鄰縣的柳橋頭有一個賣粥的攤子，妳如果路過的話——就算不路過也不要緊。」'],
          ['jinling', '……這個字。這個字是……'], ['jinling', '她來過了。她吃了我做的蝦餃。那她為什麼不叫我一聲！'],
          ['narr', '金鈴緊緊抓著字條追到鎮口，可是官道上只剩下早晨的霧。']],
        reward: { aff: 5 } },
      { hint: '柳橋頭的粥攤', aff: 82,
        lines: [['narr', '金鈴向你告了一天假。傍晚回來的時候，她的眼睛是腫的，手裡提著一只舊砂鍋。'], ['jinling', '我去了柳橋頭。那裡有一個很小的粥攤，只擺了三張板凳。'],
          ['jinling', '我在那裡站了半個時辰，一句話都說不出來。結果她看了我一眼，就舀了一碗粥放在我面前。鍋底燒焦的那一層，她全部刮進了我的碗裡。'],
          ['jinling', '她說，她當年不是不要我。是我爹說，她要走可以，但是孩子一定要留下來學手藝，不然金家的灶就沒有人接了。'],
          ['jinling', '她還說：「妳爹教妳怎麼贏。娘沒有什麼本事，只會教妳要吃飽。」'], ['jinling', '……她煮的粥比我煮的差多了，米沒泡透，鍋底也還是焦的。可是我吃了兩碗。……你笑什麼，我只是餓了而已！'],
          ['player', '灶台上我替妳空一個位子，那只砂鍋就放在那裡。'],
          ['narr', '從此以後，那只舊砂鍋就放在雲來客棧的灶台上。每個月總有一天，客棧的早點是一鍋鍋底有點焦的白糖粥。這鍋粥不賣錢，不管誰來了都能舀一碗。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '金鼎樓的東家金大福白手起家，信奉的只有一個字：贏。他娶了一個擺粥攤的女子，卻嫌她的手藝上不了檯面。',
      '金鈴七歲那年，母親離開了金家。條件是孩子留下。臨走的前一晚，母親抱著她煮了一鍋白糖粥，鍋底煮焦了。',
      '之後十五年，金鈴學刀工、學火候、學擺盤，十六歲掌勺，二十二歲名震一方。食客說她的菜「挑不出毛病」，她卻最恨另一句評語：「只有技巧，沒有味道。」',
      '她圍裙口袋裡總藏著幾顆糖，心煩的時候就偷偷含一顆。那是她自己都沒發現、跟母親學來的習慣。鄰縣柳橋頭的粥攤，如今每個月都會收到一籠雲來客棧的蝦餃。',
    ],
  },
  // ---------- 沈硯 ----------
  shenyan: {
    title: '第三副碗筷', teaser: '沈硯每次吃麵，總會多看一眼旁邊的空位。',
    start: { aff: 40 },
    steps: [
      { hint: '沈硯的房裡，掛著一把生鏽的柴刀', aff: 40,
        lines: [['narr', '你去給沈硯送熱水，看見{她|他}房裡的牆上掛著一把生了鏽的小柴刀，刀柄上纏的布條已經發黑。'], ['shenyan', '……那是我弟弟的。'],
          ['shenyan', '七年前的那一天，本來應該是我上山砍柴。可是我那天貪睡，所以是阿墨替我去的。他那時候才十二歲。'],
          ['shenyan', '搜山的人只找回了這把柴刀。衙門說他是被狼叼走的，三天就結了案。'],
          ['shenyan', '我爹就是進山找他的時候殉職的。家裡只剩下我和我娘。'], ['shenyan', '我當了捕快，查了七年的案子。可是最想查的那一件，我一直查不到。']],
        reward: { aff: 3 } },
      { hint: '沈硯想回一趟老家', aff: 55, need: { item: { flour: 4, chili: 2 } },
        lines: [['narr', '沈硯要回鎮外的老家一趟。你揉好麵團、包了一把辣椒，跟{她|他}一起去。'], ['narr', '那是兩間舊瓦房。一位頭髮花白的婦人坐在門檻上挑菜，屋裡的桌上擺著三副碗筷。'],
          [NPCQ('沈大娘'), '硯兒回來啦？快一點，阿墨的麵要多放一點辣，他等一下砍完柴回來就要吃的。'], ['shenyan', '……好，娘。我來放。'],
          ['player', '（{她|他}答得很順，像是這句話已經答過很多年了。）'],
          ['narr', '你擀麵、下鍋。沈硯低著頭，在第三只碗裡仔仔細細加了兩勺辣油。'],
          ['shenyan', '我娘從那一年開始就變成這樣了，神智有時候清楚，有時候糊塗。糊塗的時候，她就以為阿墨只是上山還沒有回來。'], ['shenyan', '我吃麵都加兩勺辣油……是替他吃的。他最愛吃辣。'],
          ['narr', '第三碗麵已經放涼了。沈硯把它端過來，吃到一根都不剩。']],
        reward: { aff: 4 } },
      { hint: '那一天，其實是誰該上山', aff: 70,
        lines: [['narr', '夜裡，沈大娘難得清醒過來，拉著你的手說了很多話。沈硯在門外劈柴，屋裡說的話都聽得見。'], [NPCQ('沈大娘'), '掌櫃的，硯兒這孩子心裡有一個疙瘩，已經放了七年了。'],
          [NPCQ('沈大娘'), '那天早上其實不是硯兒貪睡。是我看這孩子前一天晚上發了高燒，才偷偷叫阿墨去的。阿墨還說：「不要叫醒{阿姊|哥}，我砍兩捆就回來。」'],
          [NPCQ('沈大娘'), '這些話我一直不敢講。我怕講出來以後，連我自己都撐不住……可是我不能再讓硯兒一個人扛著了。'],
          ['narr', '門外的劈柴聲停了很久很久。'], ['shenyan', '……娘。這七年來，妳也是一個人扛著啊。'],
          ['narr', '沈硯走進屋裡，在母親面前跪了下來。母{女|子}兩個人抱在一起。這是七年來的第一次，兩個人都沒有忍住眼淚。']],
        reward: { aff: 5, attr: ['str', 2] } },
      { hint: '那把柴刀，該放在哪裡', aff: 82,
        lines: [['narr', '沈硯把母親接到了桃溪鎮，在客棧後街租了一間小屋。'], ['shenyan', '少掌櫃。那把柴刀，我已經磨乾淨了。'],
          ['shenyan', '我以前當捕快，是想給自己一個交代。可是我抓到的人越多，就越覺得欠阿墨的還不清。'],
          ['shenyan', '現在不一樣了。我多巡一條街，鎮上也許就有一戶人家，不必替回不來的人多擺一副碗筷。'],
          ['narr', '{她|他}把柴刀掛在客棧的柴房門口。從此以後，鎮上的孩子上山摘野果之前，都得先在沈捕快面前站成一排點名報備，連帶了幾個饅頭都要記在簿子上，架勢比盤查江洋大盜還嚴肅。'],
          ['shenyan', '我娘說，以後桌上還是會擺三副碗筷。第三副是留給你的。……辣油你自己加。'],
          ['player', '好。那我每次都加兩勺。'],
          ['narr', '沈硯嘴角很輕地彎了一下，又像想起公門規矩似的立刻板起臉，一本正經地說：「……辣油太貴，兩勺以上要自帶辣椒。」']],
        reward: { attr: ['str', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '沈硯是桃溪鎮外沈家坳的人，父親原本是縣衙老捕快，弟弟叫沈墨，小{她|他}五歲，最愛吃辣。',
      '七年前的秋天，十二歲的沈墨上荒山砍柴，再也沒有回來。父親進山找兒子的時候殉職，衙門三天結案，說阿墨是被狼叼走了。母親從那之後時好時壞，桌上永遠擺著三副碗筷。',
      '沈硯考進縣衙當了捕快。{她|他}辦案一板一眼、從不通融，同僚都怕{她|他}三分。沒有人知道{她|他}每次吃麵加的兩勺辣油，是替另一個人吃的。',
      '那把生鏽的柴刀如今掛在雲來客棧的柴房門口。桃溪鎮的孩子上山，得先過沈捕快那一關，{她|他}會數清楚人頭，問清楚幾時回來。',
    ],
  },
});

Object.assign(MATE_QUESTS, {
  // ---------- 柳如煙 ----------
  ruyan: {
    title: '沒唱完的那一折', teaser: '柳如煙說書說到某一段，總會忽然換個故事。',
    start: { aff: 40 },
    steps: [
      { hint: '有一段書，她從來不說完', aff: 40,
        lines: [['narr', '柳如煙說《鎖麟囊》，說到「一霎時把七情俱已昧盡」那一句時，醒木猛地一拍，硬生生拐成了「且說張三在酒樓偷喝了三碗老醋」，拐得滿堂看客手裡的瓜子都停在半空。'], ['ruyan', '少掌櫃的耳朵真尖，連我這招「生硬轉場」都聽出來了。……那一折，我實在說不下去。'],
          ['ruyan', '那是我師姊的戲。我們戲班叫「慶雲班」，她是當家花旦，我只是在台邊打板的小丫頭。'],
          ['ruyan', '戲班散掉的那一天，台上唱的就是這一折。師姊唱到一半，戲台就塌了。'], ['ruyan', '後來的事情我記不清楚了。我只記得師姊那一句沒有唱完。那一句就一直卡在我的嗓子裡。']],
        reward: { aff: 3 } },
      { hint: '她的本子裡，夾著一張戲單', aff: 55,
        lines: [['narr', '柳如煙的小本子裡夾著一張燒焦了半邊的戲單，上面有十幾個名字，大半被她用硃筆圈了起來。'], ['ruyan', '圈起來的，都是我已經找到的人。琴師在蘇州開了一間胡琴鋪，武生改行去押鏢了，丑角……丑角前年過世了，我去給他上了香。'],
          ['ruyan', '我到處收集故事，其實是在到處打聽他們的下落。因為說書人走到哪裡都有人來搭話，打聽起來最方便。'],
          ['ruyan', '現在只剩下一個名字還沒有圈，就是我的師姊，雲秋聲。'], ['ruyan', '戲台塌下來的時候，是她把我推出去的。我連她是死是活都不知道。別人的結局我說過幾百個，可是我自己的這一個……我不敢聽。'],
          ['player', '那就先不聽。等哪一天有了消息，我陪妳一起聽。']],
        reward: { aff: 4 } },
      { hint: '一位住客，哼著一段熟悉的調子', aff: 70,
        lines: [['narr', '夜裡，樓上客房傳來一段低低的哼唱。柳如煙手裡的茶杯「噹」地落在桌上。'], ['ruyan', '這個過門……這是慶雲班自己改的過門，外面的人不可能會！'],
          ['narr', '哼歌的是一個獨自跑買賣的貨郎。他說，這個調子是在北邊三百里外的臨河鎮學來的。那裡的茶館有一位眼睛看不見的女先生，她不唱戲，只說書，每次開場之前都要哼這麼一段。'],
          [NPCQ('貨郎'), '那位女先生說書有一個奇怪的規矩，說到最精彩的地方，一定會留下半句不說。她說，另外的那半句在她師妹那裡。'],
          ['ruyan', '……'], ['narr', '柳如煙用摺扇擋住了臉。可是在扇面後面，她的肩膀抖得很厲害。'],
          ['ruyan', '少掌櫃，說書人要告幾天假。……這一回的結局，我得自己去聽。']],
        reward: { aff: 5 } },
      { hint: '把那半句接上', aff: 82,
        lines: [['narr', '柳如煙去了一趟臨河鎮，來回花了七天。回來的那天晚上，她沒有休息，換了身素淨衣裳就直接走上了大堂的書台。'], ['ruyan', '各位看官，今晚我要說一段新書。這段書有兩個說書人，一個在三百里外，另一個就在這兒。'],
          ['ruyan', '從前有個戲班子，戲台塌下來的那一瞬，當家花旦把台邊打板的小丫頭推了出去，自己卻被橫樑砸傷，從此雙目失明。她怕拖累旁人，一個人悄悄走了，往後改行說書，每回說到緊要處總留半句。'],
          ['ruyan', '小丫頭找了她十二年。兩個人重逢的那一天，花旦伸手摸著她的臉，笑著說：「妳的板，還是打快了半拍。」'],
          ['narr', '她把醒木一拍。這一次，她把那一折《鎖麟囊》從頭到尾說完了，一個字都沒有換。全場先是安靜了一會兒，接著叫好的聲音大到差點把屋頂掀掉。'],
          ['ruyan', '少掌櫃，師姊說她不搬過來，因為臨河鎮的茶客離不開她。不過我們說好了，以後她寫上半句，我寫下半句，兩個人用書信往來，一起寫一部《慶雲班》。'],
          ['ruyan', '……對了，信差的腳錢先記在客棧帳上。放心，書裡我把少掌櫃寫成英明神武的大東家，這筆潤筆費你穩賺不賠！']],
        reward: { attr: ['charm', 4], aff: 5, rep: 90 } },
    ],
    backstory: [
      '柳如煙是「慶雲班」班主在柳樹下撿來的孩子，所以姓柳。她在戲台邊長大，五歲學打板，七歲就能把整本戲文背下來。',
      '當家花旦雲秋聲大她九歲，把她當親妹妹帶。她的說書底子，其實是雲秋聲哄她睡覺時一段一段講出來的。',
      '十二年前，戲班在一座年久失修的廟台上演《鎖麟囊》，台塌了。雲秋聲把她推了出去。混亂之後，戲班散了，她以為師姊死了，又不敢信。',
      '她改行說書，走遍南北，一邊收集奇聞，一邊在一張燒焦的戲單上圈名字。最後一個名字，是在雲來客棧的樓梯口，靠一段只有慶雲班的人才會哼的過門找到的。',
    ],
  },
  // ---------- 艾山 ----------
  aishan: {
    title: '第三段歌', teaser: '艾山母親的那首歌，他好像只會唱兩段。',
    start: { aff: 40 },
    steps: [
      { hint: '那首歌，總是唱到一半就停', aff: 40,
        lines: [['narr', '艾山在後院烤肉，哼著母親的歌。唱完第二段，他停了一下，又從頭唱起。'], ['aishan', '少掌櫃聽出來了？對，這首歌有三段，可是我只會兩段。'],
          ['aishan', '第三段，我娘只有在自己一個人的時候才唱。我小時候裝睡偷聽過，調子我記得，可是詞我一句都聽不懂。那不是我們那邊的話。'],
          ['aishan', '她很早就走了。我問過駝隊裡所有的老人，可是沒有一個人會唱。'], ['aishan', '一首歌少了一段，就像饢少放了鹽。雖然吃得下去，可是味道就是不對。']],
        reward: { aff: 3 } },
      { hint: '香料袋的夾層裡，縫著東西', aff: 55,
        lines: [['narr', '艾山把找回來的香料袋拆開重縫，在夾層裡摸到一小塊硬硬的東西。'], ['narr', '那是一塊磨得很薄的桃木小牌，上面刻著一個漢字「蓁」。背面刻著水波的花紋，還有一座小小的三孔石橋。'],
          ['aishan', '漢字？我娘……她的頭髮是黑的，眼睛也是黑的。駝隊的人都說她是從東邊嫁過來的，可是她自己從來不提。'],
          ['lian', '艾山大哥，這座三孔橋……很像我們鎮口桃溪上的那一座呀。'], ['aishan', '……什麼？']],
        reward: { aff: 4 } },
      { hint: '烤一隻羊腿，請鎮上的老人來吃', aff: 68, need: { item: { lamb: 3, cumin: 2 } },
        lines: [['narr', '你和艾山烤了一整隻羊腿，把鎮上六十歲以上的老人全都請來了。艾山怕老人家啃不動，特地拿切羊大刀把肉片得跟紙一樣薄，又順手撒了半罐孜然，嗆得幾位大爺邊打噴嚏邊喊香。酒過三巡，艾山站起來，哼出了第三段的調子。'], ['narr', '在座的老人們先是愣了一下。接著，坐在角落的一位老婆婆用發抖的聲音跟著唱了起來。'],
          [NPCQ('老婆婆'), '「桃溪水，三孔橋，橋下的阿妹洗衣裳……」這是我們桃溪的採菱歌呀！後生，你是從哪兒學來的？'],
          [NPCQ('老婆婆'), '等一等……三十多年前，橋頭的葉家有個閨女叫阿蓁，她跟著一支路過的駝隊走了。她娘為了這件事哭了半年。那個閨女唱的採菱歌，是全鎮最好聽的。'],
          ['aishan', '阿蓁……蓁。'], ['narr', '艾山手裡的鐵籤掉進了炭火裡。他走遍了駝道上所有的城，而最後讓他停下腳步的這個小鎮，原來就是母親的故鄉。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '橋頭的那戶人家', aff: 80,
        lines: [['narr', '橋頭的葉家只剩下一座空院子，和院裡一棵老桃樹。鄰居說，葉家的老太太在十年前過世了，臨終之前還在念著嫁到遠方的女兒。'], ['aishan', '我來晚了十年。'],
          ['narr', '艾山在院子裡站了很久。然後他對著那棵老桃樹，把母親的歌從頭到尾唱了一遍。三段都唱了，一句也沒有少。第三段的詞，是老婆婆一句一句教給他的。'],
          ['aishan', '阿娜說，迷路的時候唱這首歌，駱駝就會帶你回家。'], ['aishan', '我一直以為她說的家是沙漠。原來她一直在教我，怎麼回她的家。'],
          ['aishan', '少掌櫃，駱駝沒有騙人。我到家了。'],
          ['player', '嗯，歡迎回家。今晚的火我來生。'],
          ['narr', '後來，艾山用沙海的孜然烤了桃溪的鮮魚。阿蓮站在一旁看得眉頭打結，鎮上的人嘴上也直喊味道好怪，可是到了打烊，連魚骨頭都沒剩下一根。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80, items: { cumin: 4, lamb: 2 } } },
    ],
    backstory: [
      '三十多年前，桃溪鎮橋頭葉家的女兒阿蓁，愛上了一個隨駝隊路過的沙海廚子，跟著駝鈴走了，再也沒有回來。',
      '她在沙漠邊的綠洲生下艾山，教他烤肉、認香料，也教他一首歌。前兩段是丈夫的話，第三段是桃溪的採菱歌，那一段她只在想家的時候唱。',
      '艾山十歲那年，阿蓁病逝，留給他一只香料袋。袋子的夾層裡縫著一枚桃木牌，一面刻著「蓁」字，另一面刻著一座三孔橋。',
      '艾山跟著駝隊走了二十年，在桃溪鎮弄丟了香料袋，為了找它而留下。他一直以為那是巧合。直到他在鎮上的老人面前，哼出了那第三段歌。',
    ],
  },
  // ---------- 白芷 ----------
  baizhi: {
    title: '師父的藥箱', teaser: '白芷的藥箱最底下那一格，從來不打開。',
    start: { aff: 40 },
    steps: [
      { hint: '藥箱最底下的那一格', aff: 40,
        lines: [['narr', '白芷在整理藥箱，最底下的那一格用麻繩捆著。你多看了一眼，她的手就停住了。'], ['baizhi', '那一格是師父的。裡面是他的針包。我沒資格用。'],
          ['baizhi', '鬧瘟疫那年，村裡的藥不夠了。師父叫我翻山去鄰縣求藥，他說三天就能來回。'],
          ['baizhi', '可是山路被大雨沖斷了，我走了七天才回來。回到村口的時候，那裡已經掛了白幡。'], ['baizhi', '我是大夫。我揹著一整箱的藥，站在師父的墳前。……那種滋味，你不會想知道的。'],
          ['player', '（我沒有接話，只是幫她把散在桌上的藥包一包一包收好。）']],
        reward: { aff: 3 } },
      { hint: '鎮上有人病了，她卻遲遲不下針', aff: 55, need: { item: { dates: 3, ginseng: 1 } },
        lines: [['narr', '鎮東有個孩子發高燒，全身抽搐，孩子的娘抱著他衝進客棧。白芷替他把了脈，臉色一下子發白。'], ['baizhi', '這是急驚風……一定要下針。可是我的針法只學了一半，師父還沒有教完。'],
          ['player', '那就用師父的針。'], ['baizhi', '我說了我沒資格——'], ['player', '白芷。那一次妳遲了七天，可是這一次，妳人就在這裡。'],
          ['narr', '白芷咬著牙，解開了麻繩。針包攤開來，裡面九根銀針排得整整齊齊。她的手抖了一下，然後穩住了。'],
          ['narr', '三針下去，孩子「哇」地哭出聲來。白芷靠著牆滑坐在地上，半天說不出話。'],
          ['narr', '你燉了兩碗參棗湯，一碗給孩子，一碗塞進白芷手裡。她捧著喝完，才站得起來。']],
        reward: { aff: 4, rep: 40 } },
      { hint: '針包的夾層裡，有一張紙', aff: 70,
        lines: [['narr', '白芷清洗銀針的時候，在針包的夾層裡摸到一張摺得很小的紙。那是她師父的字，寫得歪歪斜斜，看得出來是生病的時候寫的。'], ['baizhi', '「芷兒，師父算過了。鄰縣的藥就算三天內送到，也救不了這一整個村子。師父把妳支開，是因為妳如果留下來，一定會守著病人不肯走，最後連妳也一起賠進去。」'],
          ['baizhi', '「師父教了妳十二年，只怕一件事，就是妳會把醫不好的人，全都算成自己欠的債。大夫不是神仙。醫得了的就醫，醫不了的，陪他走一程也算是醫。」'],
          ['baizhi', '「這個針包給妳。以後妳的手，就是師父的手。」'],
          ['narr', '她唸到最後一句，聲音就斷了。'],
          ['baizhi', '……他是故意的。他從一開始就知道我趕不回來。'], ['baizhi', '這個老頭子……到最後一刻還在替我開方子。'],
          ['narr', '白芷把那張紙貼在心口，哭得像個孩子。這是你第一次看見她哭。']],
        reward: { aff: 5 } },
      { hint: '她想寫一本書', aff: 82, need: { item: { lingzhi: 1 } },
        lines: [['narr', '白芷把師父的針包掛回了腰間。這一次，她沒有再捆上麻繩。'], ['baizhi', '我想通了。這些年我到處走，嘴上說是行醫，其實是在逃。我在哪裡都不敢待太久，因為我怕又有誰是我來不及救的。'],
          ['baizhi', '可是師父說，醫不了的人，陪他走一程也算是醫。那我就得留下來，才陪得了人。'],
          ['baizhi', '我要寫一本書，叫《灶邊方》。書裡不寫名貴的藥，只寫一般人家灶房裡就有的東西，像是薑、棗、蘿蔔、小米。這樣請不起大夫的人，自己也能照著煮。'],
          ['narr', '那晚她寫到三更。你泡了一壺靈芝茶，放在她的硯台旁邊。'], ['baizhi', '……靈芝太貴了，書裡不寫這個，而且這都三更天了，少掌櫃自己的肝是不要了嗎？……算了，這一壺我收下。'],
          ['baizhi', '第一個方子就寫客棧的參棗湯，我還特地一筆一畫寫端正了，免得鄉親照著抓藥看成鬼畫符。還有，那天你說的那句話我也記下來了。寫在哪一頁，我不告訴你。'],
          ['narr', '《灶邊方》的第一頁寫著：「師父陳濟安口授，弟子白芷在雲來客棧記錄」。']],
        reward: { attr: ['cook', 3], aff: 5, rep: 90, potions: { pill: 2 } } },
    ],
    backstory: [
      '白芷是個棄嬰，被鄉下大夫陳濟安撿回藥鋪（鎮上人都叫他陳老拐），用一味藥材給她取了名。她三歲認藥，七歲抓方，十二歲就能替師父出診。',
      '陳老拐看病不收窮人的錢，一輩子沒攢下家當，只有一只藥箱、一包銀針。他常說：「醫者走到哪，哪裡就是醫館。」',
      '白芷十七歲那年，村裡鬧瘟疫。師父支她翻山求藥，她被大雨困了七天，回來時師父已經染疫過世。她認定是自己來遲了，從此揹著藥箱四處行醫，哪裡都不久留，師父的針包捆著麻繩，一次也不敢用。',
      '直到在雲來客棧，她才在針包的夾層裡讀到師父的遺言：那一趟，本來就是為了把她支開。如今她的《灶邊方》已經寫到第四十三個方子，每一個，都是尋常灶房裡煮得出來的。',
    ],
  },
  // ---------- 墨羽 ----------
  moyu: {
    title: '斷弦的弓', teaser: '墨羽背上有兩把弓，其中一把沒有弦。',
    start: { aff: 40 },
    steps: [
      { hint: '那把沒有弦的弓', aff: 40,
        lines: [['narr', '墨羽擦弓的時候，總是先擦那把沒有弦的。弓身烏黑，握把被磨出了手指的形狀。'], ['moyu', '……我爹的。'],
          ['moyu', '八年前，大雪封山。鎮上有人來敲門，說有個孩子在山裡走丟了。'], ['moyu', '我爹說，獵人認得山，獵人不去的話還有誰能去。他就去了。孩子找回來了。他沒有回來。'],
          ['moyu', '這把弓是後來在崖底找到的，弦已經斷了。……我沒有再替它上過弦。'], ['moyu', '後來鎮上的人一次也沒有來過，連一句謝都沒有。所以我不下山。'],
          ['player', '（他說得很平，手卻一直按在那把沒有弦的弓上。）']],
        reward: { aff: 3 } },
      { hint: '每到下雪，都有人在山腳放東西', aff: 55, cond: () => State.season() === 3 || MateQuest.n('moyu') > 1 || G.day > 60,
        lines: [['narr', '墨羽帶你去看他山腳的舊屋。屋前的石頭上，擺著一罈封好的酒、一包鹽、一雙新納的棉鞋。'], ['moyu', '每年下雪都有人放在這兒。大概是過路人落下的。……山裡的過路人，記性都很差，連鞋都會忘。'],
          ['moyu', '鞋的尺寸，每年都大一點。……剛好是我的腳。'], ['player', '墨羽，會不會是——'], ['moyu', '不知道。我不想知道。'],
          ['narr', '他嘴上這麼說，卻把那雙棉鞋拿起來，翻過來看了很久。鞋底納著一個小小的「安」字。']],
        reward: { aff: 4 } },
      { hint: '守一夜，看看是誰', aff: 68, need: { item: { wine: 2 } },
        lines: [['narr', '你溫了兩壺酒，陪墨羽在舊屋後守了一夜。酒喝完的時候，天也快亮了。這時候，有一個年輕人提著包袱，一瘸一拐地走到石頭前面。'], ['narr', '他放下東西，對著空屋深深鞠了一躬，轉身要走。'],
          ['moyu', '站住。'], [NPCQ('年輕人'), '……！墨、墨羽大哥。'],
          [NPCQ('年輕人'), '我叫安生。八年前在山裡走丟的那個孩子，就是我。我的腿是那時候凍壞的。'],
          [NPCQ('年輕人'), '那時候墨大叔把我塞進樹洞裡，又把他的皮襖裹在我身上，然後自己出去把狼引開。他還跟我說：「別怕，我兒子跟你差不多大，他一個人在家都不哭。」'],
          [NPCQ('年輕人'), '我每年都想敲門，可是我不敢。因為我活下來了，你卻沒有了爹……我娘說，至少要讓那個孩子冬天有鞋穿。'],
          ['moyu', '……'],
          ['narr', '墨羽什麼也沒說。他把石頭上那雙棉鞋拿起來抱在懷裡，站了很久。']],
        reward: { aff: 5 } },
      { hint: '弓弦', aff: 80,
        lines: [['narr', '墨羽好幾天都沒有說話。後來有一天清早，他搓了一根新的牛筋弦。'], ['moyu', '我恨了八年。我恨鎮上的人只會來敲門求救，卻不會來道謝。'],
          ['moyu', '可是他每年都來。他瘸著腿，走十里的雪路來。'], ['moyu', '我爹最後說的話，是在誇我。……他到最後都覺得，我一個人也可以。'],
          ['narr', '他把新弦掛上那把烏黑的舊弓，慢慢拉滿。弓身「嗡」地一聲，像睡了很久的人伸了個懶腰。'],
          ['moyu', '少掌櫃。我想請安生來客棧吃飯，可以嗎。……菜我來做，就做泥烤雞。'], ['narr', '那頓飯，兩個年輕人埋頭把一整隻泥烤雞啃得乾乾淨淨，全程只說了兩句話：安生說「雞皮真脆」，墨羽說「嗯」。臨走的時候，墨羽把自己獵的一張狼皮塞進了安生懷裡。'],
          ['moyu', '腿不好的人，冬天床要鋪厚一點。……明年你來，就敲門。']],
        reward: { attr: ['speed', 4], aff: 5, rep: 70, gear: ['weapon', 'ironbow'] } },
    ],
    backstory: [
      '墨羽的父親墨老山是荒山一帶最好的獵戶，認得每一條獸徑。墨羽五歲跟著他認腳印，十歲就能獨自在山裡過夜。母親走得早，父子倆住在山腳的獵屋裡，很少下山。',
      '八年前的大雪天，鎮上一個孩子在山裡走失。墨老山連夜進山，把孩子藏進樹洞，自己引開狼群，墜下了山崖。',
      '十四歲的墨羽在崖底找回父親斷了弦的弓。鎮上辦了喪事，卻沒有人敢上門面對那個失去父親的少年。他因此認定山下的人涼薄，獨自在山腳住了八年。',
      '他不知道的是，被救的孩子每年冬天都拖著凍壞的腿，走十里雪路，在他屋前放下一雙合腳的棉鞋。那把舊弓，如今上了新弦。',
    ],
  },
  // ---------- 阿牛 ----------
  aniu: {
    title: '第五碗飯', teaser: '阿牛最近吃得好像比以前少了。',
    start: { aff: 40 },
    steps: [
      { hint: '一頓能吃五碗的人，只添了兩碗', aff: 40,
        lines: [['narr', '這幾天，一頓能吃五碗飯的阿牛，只添了兩碗就放下筷子，還說自己飽了。'], ['lian', '阿牛，你是不是哪裡不舒服？還是阿蓮姊的菜不好吃了？'],
          ['aniu', '沒、沒有！好吃！俺就是……就是不餓！'], ['narr', '他的肚子很不給面子地叫了一聲。'],
          ['aniu', '……少掌櫃，俺老實說。俺二弟來信了，他說鎮上的先生誇他是讀書的料，所以他想去縣學唸書。可是束脩一年要三兩銀子。'],
          ['aniu', '俺掰著指頭算過了，一頓少吃三碗，一天就少吃……呃，指頭不夠用，反正能省一點是一點！'],
          ['lian', '傻瓜，飯哪是能省的東西。你餓壞了，阿蓮姊可不幫你扛米。']],
        reward: { aff: 3 } },
      { hint: '他半夜還在碼頭扛貨', aff: 55,
        lines: [['narr', '半夜，你發現阿牛的鋪蓋是空的。你順著燈火一路找到碼頭，看到他正一個人扛著夜船的貨，腳步都是飄的。'], ['player', '阿牛！你白天在客棧幹一天活，晚上還來扛貨？'],
          ['aniu', '少掌櫃……俺、俺沒耽誤客棧的活！俺就是想多掙幾個——'], ['narr', '話沒說完，他腿一軟，連人帶麻袋坐在了地上。'],
          ['shan', '臭小子！力氣是這樣使的嗎！你人要是垮了，你弟弟唸書的錢誰來供？'], ['aniu', '可是鐵山大哥……俺是大哥啊。俺爹走的時候，俺答應過，弟妹的事都是俺的事。'],
          ['aniu', '俺從來沒想過俺自己要什麼。俺只會扛東西。'],
          ['player', '先回去睡。錢的事明天大家一起想，這不是你一個人的事。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '大家偷偷湊了一樣東西', aff: 68, need: { money: 300 },
        lines: [['narr', '你先出了第一份，夥計們也你一把、我一把地湊錢。阿蓮拿出私房錢，鐵山摸出藏在鞋底的酒錢，就連青苗都從後院土裡刨出一把沾著泥巴的銅板，她說還沒發芽，先借阿牛用。'], ['narr', '錢袋放在阿牛面前。他愣愣地看著，嘴巴張了半天。'],
          ['aniu', '這、這俺不能收！俺娘說，不能拿別人的——'], ['lian', '這不是「別人」的錢。這是客棧的人湊給自家人的。'],
          ['shan', '這些算是借你的！以後從你的月俸裡慢慢扣。但是有一個條件，飯你要給俺照樣吃五碗！'],
          ['narr', '阿牛抱著錢袋，「哇」的一聲哭了出來，哭得比他吃飯的聲音還響。'], ['aniu', '俺、俺一定還！就算俺這輩子都還不完，俺也要還！']],
        reward: { aff: 6, rep: 40 } },
      { hint: '問問他：你自己想要什麼', aff: 80, need: { item: { flour: 3, veg: 2 } },
        lines: [['narr', '二弟進了縣學，阿牛也恢復了一頓吃五碗。有一天打烊以後，你照著他第一次來客棧那天吃的，下了一碗兩文錢的陽春麵給他。'],
          ['player', '你二弟上學的事安頓好了。那你自己呢，你想要什麼？'], ['aniu', '俺？俺……俺沒想過。'],
          ['narr', '他捧著碗想了很久，臉慢慢紅了。'], ['aniu', '俺想……學煮這碗麵。'],
          ['aniu', '俺第一次來客棧那天，身上只有兩文錢。阿蓮姊給俺下了一碗麵，還偷偷多臥了一個蛋。俺這輩子沒吃過那麼好吃的東西。'],
          ['aniu', '俺想有一天，也能煮一碗那樣的麵，給跟俺那時候一樣的人吃。'],
          ['narr', '阿蓮手把手教了他三天。第一碗鹹得發苦，第七碗糊成了麵疙瘩，阿牛怕浪費糧食，硬是含著淚自己全吃光了。到了第二十碗端出來，總算湯清、麵韌、蔥花碧綠。'],
          ['lian', '……及格了。蛋要臥在麵底下，這樣客人吃到最後才會發現。'], ['aniu', '嘿嘿……俺會了！俺以前只會扛東西，這是俺第一次自己做出東西！'],
          ['narr', '從那以後，每次有衣服破舊的人在客棧門口張望，阿牛就會默默下一碗麵端出去。麵的底下，總是臥著一個蛋。']],
        reward: { attr: ['cook', 5], aff: 5, rep: 80 } },
    ],
    backstory: [
      '阿牛是下游石灘村人，家裡六口：爹、娘、他，底下一個弟弟、兩個妹妹。他十三歲那年，爹在碼頭被貨箱砸傷，沒熬過冬天，臨終前只說了一句：「牛兒，你是大哥。」',
      '他從那天起就沒再為自己打算過。十四歲到桃溪鎮的碼頭扛貨，力氣是全碼頭最大的，工錢一文不留地託人帶回家。',
      '他不識字、不會算帳，唯一的享受是每天收工後到雲來客棧吃一碗兩文錢的陽春麵。那碗麵從第一天起，底下就多臥了一個蛋。',
      '二弟後來考進了縣學，束脩是整間客棧湊出來的。而阿牛這輩子頭一個為自己許的願望，是學會煮一碗陽春麵。',
    ],
  },
});

// ============================================================
//  夜晚閒聊追加台詞（字串＝隨時會說；物件＝合乎情境時比較常說）
// ============================================================
Object.assign(CHAT_MORE, {
  lian: [
    '今天的蔥切得特別齊。……少掌櫃沒發現嗎？下次我切歪一點好了。',
    '湯裡多放了一片薑。夜裡涼，少掌櫃喝了再睡。',
    '鐵山大哥又偷喝料酒了。我在瓶子上畫了線，他不知道。',
    '我爹說，廚子的手不能戴戒指。……我、我只是忽然想到而已。',
    '客人剩下的菜，我都會嚐一口。不是嘴饞，是想知道哪裡沒做好。',
    '青苗說菜會說話。我聽不見，可是鍋裡的聲音，我聽得懂。',
    '少掌櫃今天只吃了半碗飯。是不是有心事？',
    '灶王爺的畫像舊了。過年的時候，我們換一張新的吧。',
    '金鈴姑娘的蝦餃，摺子有十三道。我數過了，我只摺得出十二道。',
    '以前在別的飯鋪洗碗，沒人問我會不會做菜。這裡的灶台，是叔父讓給我的。',
    '明天想吃什麼？……每次都說「都好」，阿蓮最怕聽到這兩個字了。',
    '鹽罐見底了。日子過得真快，上一罐好像才剛開封呢。',
    { t: '春筍冒頭了。筍要趁露水沒乾的時候挖，回來立刻下鍋，一刻都不能等。', season: 0 },
    { t: '天熱，我熬了綠豆湯鎮在井裡。少掌櫃自己去撈，不許說是我熬的。', season: 1 },
    { t: '桂花開了。我想收一些做糖桂花，冬天沖水喝。', season: 2 },
    { t: '下雪天最適合燉湯。爐火不熄，整間灶房都是暖的。', season: 3 },
    { t: '過節的菜要做得圓圓滿滿。我娘說，盤子裡不留缺口，一年才不缺人。', fest: true },
    { t: '少掌櫃……手借我一下。沒事，就是想確認一下，不是在作夢。', aff: [85, 100] },
    { t: '外頭下雨了。雨天的柴火潮，我多備了一綑在灶邊。', rain: true },
  ],
  qing: [
    '今天有個客人說我端盤子像在舞劍。……這是誇我吧？是誇我吧！',
    '我數過了，從灶房到最遠那桌，一共二十七步。我的紀錄是三息！',
    '青嵐山的早飯是白粥配鹹菜，連吃十年。這裡每天都不一樣，太奢侈了。',
    '師兄說我的劍太直。可是直的不好嗎？直的最快啊。',
    '那個客人把辣椒挑出來不吃。我差點拔劍。',
    '少掌櫃，你手上有繭了。握鍋鏟的繭，跟握劍的繭，位置不一樣喔。',
    '我昨晚夢到師父拿戒尺追我，嚇醒了。',
    '鐵山大哥說要教我喝酒。我喝了一口就倒了。不准笑！',
    '後院那棵桃樹，是很好的梅花樁。青苗不讓我踩，小氣。',
    '我的月俸都存起來了。存夠了要買一把新劍鞘——不對，先買十斤辣椒。',
    '練劍的人，手要穩，心要靜。……可是你一走過來，我的劍尖就亂晃，奇怪。',
    '今天沒摔盤子！連續第九天！',
    { t: '春天的風是軟的，劍招使出去都輕飄飄的。師父說，這叫順勢。', season: 0 },
    { t: '熱死了！我要去溪裡泡著練劍！……你不准跟來。', season: 1 },
    { t: '下雪了！青嵐山的雪比這裡大十倍，我們都在雪地裡站樁，站到變成雪人。', season: 3 },
    { t: '下雨天練劍最好，雨滴就是靶子。我今天刺中了一百三十滴！', rain: true },
    { t: '……少掌櫃。往後你走夜路，我走你前面。不是因為你弱，是我想。', aff: [85, 100] },
  ],
  mo: [
    '今日有位客人付了一枚前朝的銅錢。在下沒捨得找開，自己墊了。',
    '掌櫃的字，橫不平、豎不直。若不嫌棄，在下每日教掌櫃寫十個。',
    '算盤珠子該上油了。打起來不脆，帳也跟著糊塗。',
    '在下數過，本月來客最多的是初四，下雨。可見下雨天，人更想吃口熱的。',
    '阿蓮姑娘問在下「鹽少許」的少許是多少。在下翻遍群書，答不上來。',
    '在下昨夜讀書讀到三更，蠟燭錢……記在下自己帳上。',
    '鐵山兄的酒帳又賒了三筆。在下替他記成了「灶房耗材」。掌櫃切莫聲張。',
    '書上說「治大國若烹小鮮」。在下看阿蓮姑娘煎魚，方知此言不虛：不可亂翻。',
    '在下的字寫在菜單上，被油煙一燻，倒比寫在卷子上更有人看。',
    '有客問在下，讀書人怎甘心打算盤？在下答：算盤上的數，比文章老實。',
    '掌櫃，下月的柴價要漲。在下已先訂了三十擔。',
    '夜深了，掌櫃早些歇息。帳，在下明早再對。',
    { t: '「春眠不覺曉」……在下今晨確實睡過頭了，掌櫃恕罪。', season: 0 },
    { t: '秋闈的日子近了。在下聽見趕考的車馬聲，心已不亂了。', season: 2 },
    { t: '呵氣成霜。在下的硯台都凍住了，得放在灶邊烘一烘。', season: 3 },
    { t: '佳節當前，在下寫了副對聯貼在門口。橫批是「客似雲來」。', fest: true },
    { t: '在下近日記帳，筆下常多出一個名字。……是掌櫃的名字。帳本只好重抄。', aff: [85, 100] },
  ],
  miao: [
    '今天有一隻蝴蝶停在我頭上！牠說我很香！',
    '蘿蔔在土裡會偷偷講話喔。它們在比誰比較胖。',
    '人類睡覺為什麼要蓋被子？我都蓋土。',
    '阿蓮姊姊切菜的時候，我有跟菜說「謝謝」。',
    '鐵山叔叔打呼的聲音，跟打雷一樣。雷來了會下雨，他打呼什麼都沒有。',
    '我今天長高了一片葉子那麼多！',
    '為什麼大人吃苦的東西要說「回甘」？苦就是苦呀。',
    '九娘姊姊的尾巴好軟。她說再摸要收錢。',
    '月亮今天是彎的。是不是被誰咬了一口？',
    '我把銅板種在土裡了。會長出很多銅板嗎？',
    '白墨說我三百歲應該很有學問。可是我三百年都在睡覺呀。',
    '你們人類的手是暖的。樹的手是涼的。我的手……你摸摸看？',
    { t: '春天！大家都醒了！土裡好吵好吵！', season: 0 },
    { t: '太陽好大，葉子都捲起來了。我要喝很多很多水。', season: 1 },
    { t: '葉子黃了會掉下來。不要難過喔，它們是回去睡覺。', season: 2 },
    { t: '下雪了……好睏。可是我不要睡，睡了就看不到你們了。', season: 3 },
    { t: '下雨了！下雨了！我可以出去站著嗎？', rain: true },
  ],
  shan: [
    '俺今天擦桌子，把桌面擦出一個印子。……是俺手勁太大了。',
    '走鏢的時候，俺一頓能吃十個饅頭。現在只吃六個，俺覺得俺老了。',
    '小掌櫃，門栓俺換了根新的，碗口粗，誰也撞不開。',
    '那個客人的馬蹄鐵鬆了，俺順手給他敲緊了。沒收錢。',
    '阿蓮那丫頭說俺偷喝料酒。俺那是替她試味道！',
    '俺以前覺得，掃地是娘們幹的活。現在俺覺得，掃乾淨了，心裡亮堂。',
    '江湖上的事，十件有九件是為了一口氣。剩下一件，是為了一口飯。',
    '俺這雙手，劈過人，也劈過柴。還是劈柴踏實。',
    '小掌櫃，夜裡要是聽到屋頂有動靜，別怕。八成是蘇嵐那孩子又在練劍。',
    '俺年輕時候也想過娶媳婦。後來走鏢，就不敢想了，怕人家等門。',
    '酒是好東西。可是一個人喝，越喝越涼。',
    '俺娘說，吃飯的時候不許嘆氣。所以俺的氣，都留到喝酒的時候嘆。',
    { t: '這天熱得，俺想把井水整桶澆頭上。', season: 1 },
    { t: '入冬了，鏢路上最難熬的就是這時候。俺給大夥兒的門窗都糊了新紙。', season: 3 },
    { t: '過節嘛，酒管夠！小掌櫃，今天不許攔俺。', fest: true },
    { t: '下雨天，舊傷就犯酸。沒事，俺扛得住。', rain: true },
    { t: '小掌櫃，俺是個粗人，不會說話。就一句：你在的地方，俺就守著。', aff: [85, 100] },
  ],
  jiu: [
    '那桌書生盯著我看了半個時辰，菜都涼了。你該謝我，他們多點了兩壺茶暖手。',
    '人間的胭脂越做越好了。五百年前，只有紅的和更紅的。',
    '小掌櫃，你身上有灶火的味道。……別躲，是誇你。',
    '道士的符？呵，那個{小道姑|小道士}的符，我拿來當書籤。',
    '我見過三個朝代的月亮。老實說，還是今晚的最圓，因為酒好。',
    '青苗那孩子，三百歲了還信銅板會發芽。真讓狐羨慕。',
    '狐狸不吃素。不過阿蓮那道豆腐，我可以裝作沒看見裡頭沒有肉。',
    '你們人說「狐媚」，是罵人的話。我聽著，倒覺得是本事。',
    '活得久了才知道，記性太好是件麻煩事。',
    '今天有個孩子問我是不是仙女。我說是。他娘把他拎走了。',
    '小掌櫃，替我梳個頭？……逗你的，臉紅什麼。',
    '客棧的屋頂，瓦片有一千三百二十七片。我數過，很多次。',
    { t: '春天的狐狸愛睏。今天誰也別叫我招呼客人。', season: 0 },
    { t: '秋天的月亮最勾人。小掌櫃，上屋頂陪我喝一杯？', season: 2 },
    { t: '冷？狐狸不怕冷。不過你要是想借尾巴取暖……一條十文。', season: 3 },
    { t: '人間的節慶我最喜歡。燈一亮，誰是人誰是妖，都分不清了。', fest: true },
    { t: '五百年裡，我只等過一個人。現在……我好像不用再等了。', aff: [85, 100] },
  ],
  tie: [
    '少掌櫃！鍋鏟的柄我換成鐵的了！……會燙手？啊。',
    '今天有個客人的劍鞘裂了，我三下就修好了，他嚇得不敢收。',
    '打鐵的人手上都是疤。你看這個，是我七歲偷打第一把刀燙的！',
    '阿蓮姊說我切菜像劈柴。可是劈柴很快啊？',
    '我爹說，好鐵要千錘百鍊。我覺得人也是，就是比較怕痛。',
    '後院的井繩快斷了，我打了條鐵鍊換上。現在打水有點重，鐵山大哥說剛好練臂力。',
    '隕鐵燒紅的時候是藍色的。很漂亮，像把天空燒化了。',
    '我力氣大，小時候沒有人敢跟我玩。這裡的人都不怕我，真好。',
    '少掌櫃的菜刀，我磨到能剃鬍子了。……你沒有鬍子？那削水果吧！',
    '聽聲音就知道鐵好不好。你敲敲這口鍋——噹！多脆！',
    '我不會繡花，不會梳頭，只會掄錘。……這樣是不是嫁不出去啊？算了，不管！',
    '今天的辣椒不夠辣！我要去跟艾山大哥借他的！',
    { t: '夏天打鐵最要命，爐子一開，我能流掉三斤汗。然後吃五碗飯補回來！', season: 1 },
    { t: '冬天最好了！全客棧最暖的地方就是我的爐子邊，大家都來烤手。', season: 3 },
    { t: '下雨天鐵容易鏽。我把大家的刀都上了一層油。', rain: true },
    { t: '少掌櫃……我打了個東西給你。不是刀，也不是鍋。是個、是個鐵環……你別問尺寸我怎麼知道的！', aff: [85, 100] },
  ],
  xuan: [
    '少掌櫃，貧道今日替三位客人算卦，三位都說不準。可見貧道道行深不可測。',
    '師父說過午不食。貧道想了想，早飯吃晚一點，就不算過午了。',
    '貧道的桃木劍可以切豆腐。阿蓮姑娘不許貧道再這麼做了。',
    '九娘前輩總拿貧道的符當書籤……貧道敢怒不敢言。',
    '道觀的鐘，每天寅時敲。貧道下山以後，第一次知道什麼叫睡到自然醒。',
    '貧道夜觀天象，明日……呃，有雲，看不清。',
    '畫符的硃砂用完了。貧道拿辣椒粉試了試，符還沒畫完，貧道先哭了。',
    '師兄們背經一遍就會。貧道背一百遍，第二天還是忘。可貧道背得出阿蓮姑娘的菜單。',
    '少掌櫃若是夜裡怕黑，貧道可以在門口念經。……太吵？好吧。',
    '貧道想通了一件事：鬼怕惡人，惡人怕餓。所以開飯館的，功德最大。',
    '今日有孩童問貧道會不會飛。貧道跳了一下。',
    '修道之人不該有口腹之慾……可是紅燒肉不算慾，算緣分。',
    { t: '春日陽氣生發，正是修行的好時候。貧道決定……從明天開始。', season: 0 },
    { t: '中元前後陰氣重，少掌櫃夜裡少出門。要出門，把貧道帶上，貧道……站你後面。', season: 2 },
    { t: '天寒地凍，道袍不擋風。貧道在裡頭多穿了兩件，師父看不見。', season: 3 },
    { t: '過節要祭祖，貧道替客棧寫了疏文。字……比符端正些。', fest: true },
    { t: '少掌櫃，貧道昨夜卜了一卦，問姻緣。卦象說「近在眼前」。……貧道道行淺，不知準不準。', aff: [85, 100] },
  ],
  jinling: [
    '今天的火候差了半息。……沒人吃得出來？我吃得出來！',
    '哼，阿蓮的湯是不錯。我只是剛好路過灶台，剛好喝了三碗。',
    '金鼎樓的碗是官窯的。這裡的碗缺了口，可是缺口的那只，盛的飯好像比較香。奇怪。',
    '少掌櫃，你拿筷子的姿勢不對。……過來，我教你。只教一次！',
    '有客人說我的蝦餃「有家的味道」。我家才不是那個味道。……不過，謝謝他。',
    '我不是在等你吃完。我只是剛好站在這裡。',
    '糖放多了會膩，放少了會寡。做人也是。……我在說什麼啊。',
    '艾山那個大鬍子居然說我的刀工「還可以」。還可以？我要跟他比切羊肉！',
    '今天不小心把甜品做多了一份。扔了可惜，你吃掉。',
    '我爹要是看到我蹲在這種小灶前面顛勺，大概會氣昏。……想到就有點開心。',
    '點心要趁熱吃。你每次都放涼了才吃，是不是故意氣我？',
    '這個月我想出了三道新菜。兩道失敗了。不准問是哪兩道。',
    { t: '春天的蝦最嫩。今天的蝦餃，是我這個月最滿意的一籠。', season: 0 },
    { t: '天這麼熱還守著蒸籠，我真是瘋了。……冰鎮的杏仁豆腐，在井裡，自己拿。', season: 1 },
    { t: '過節的點心要做一百二十個。你來幫忙包，包醜的自己吃。', fest: true },
    { t: '冬天手冷，擀皮的時候指頭都是僵的。……你、你幹嘛握過來！', season: 3 },
    { t: '我做了十年菜，都是做給「客人」吃的。現在每一道，都會先想你喜不喜歡。……煩死了。', aff: [85, 100] },
  ],
  shenyan: [
    '今日巡街，無事。無事最好。',
    '鎮東王家的雞又跑到李家院子裡了。這案子我斷了三次。',
    '少掌櫃，後門的鎖舌鬆了。我已經修好。',
    '有人問我為什麼端菜的時候手按著鐵尺。……習慣。',
    '那個說書的總拿我當段子。我沒有「一腳踹飛三個山賊」，是兩個。',
    '鐵山前輩的拳腳是真功夫。我向他請教了擒拿，受益良多。',
    '公門中人不可收禮。你們灶房每次多給我的那勺辣油……我記在帳上了。',
    '我不擅長說笑。昨天試著說了一個，青苗哭了。',
    '捕快的靴子最費。這雙是今年的第三雙。',
    '夜裡有動靜，我會先醒。你們安心睡。',
    '查案和做菜有一點像：急不得，線頭要一根一根理。',
    '今天有個孩子說長大要當捕快。我告訴他，先學會吃飽。',
    { t: '開春，流民多。我在鎮口多巡了兩趟。客棧若有剩飯，別倒。', season: 0 },
    { t: '入秋了。七年前也是這個時節……沒事。再來一碗麵。', season: 2 },
    { t: '雪夜最容易出事。今晚我守前門。', season: 3 },
    { t: '節慶人雜，扒手多。少掌櫃的錢袋，繫緊些。', fest: true },
    { t: '雨天腳印清楚，是查案的好日子。……也是容易想起舊事的日子。', rain: true },
    { t: '我這人，不會說好聽的話。只會站在你看得到的地方。……這樣，算不算？', aff: [85, 100] },
  ],
  ruyan: [
    '今天那位客人說的鬼故事，漏洞有三個。我替他補上了，現在是我的了。',
    '少掌櫃，你知道一個故事最要緊的是什麼？是「後來呢」。',
    '驚堂木是棗木的，跟了我十二年。上頭的裂紋，每一道都是一場滿堂彩。',
    '我把鐵山大哥走鏢的事編成了書。他聽了，說主角比他本人威風，很滿意。',
    '說書人的嗓子是吃飯的傢伙。阿蓮給我燉的梨湯，比什麼潤喉丸都靈。',
    '沈捕快不許我再說「一腳踹飛三個山賊」那段。我改成了五個。',
    '你發現沒有？客人聽書聽到緊要處，筷子會停在半空中。我就愛看那個。',
    '故事裡的掌櫃都是配角。我偏要寫一本，掌櫃是主角的。',
    '每個人心裡都有一段不肯說的書。我啊，專門等人說。',
    '今天說到一半忘詞了。我一拍驚堂木：「欲知後事如何——」全場還叫好。嘻。',
    '摺扇上的字是我自己題的：「信不信由你」。',
    '我問九娘活了五百年有什麼故事。她說一個故事一壺酒。我破產了。',
    { t: '春天適合說才子佳人，秋天適合說俠客，冬天嘛——圍著爐子說鬼。', season: 3 },
    { t: '夏夜納涼，最好賣的是鬼故事。今晚我備了三段，保證沒人敢獨自上茅房。', season: 1 },
    { t: '逢年過節，要說團圓的書。散場的時候，客人會多給賞錢，也會早點回家。', fest: true },
    { t: '雨聲是最好的鑼鼓點。今晚這場書，老天爺替我伴奏。', rain: true },
    { t: '我寫過一百個結局，沒有一個是寫給自己的。……少掌櫃，這一個，我想跟你一起寫。', aff: [85, 100] },
  ],
  aishan: [
    '少掌櫃，你們的筷子太難了！我今天夾掉了七次豆腐。',
    '在沙漠，水比金子貴。你們這裡的人用水洗地，我第一次看到的時候差點哭出來。',
    '我的鬍子裡有孜然的味道。不是沒洗，是洗不掉！',
    '駱駝會記仇，也會記恩。跟人一樣。',
    '金鈴小師傅說我的刀工粗。我的刀是切整隻羊的，她的刀是切蝦的！',
    '我們那裡，客人進了帳篷，三天之內不問他從哪裡來。先吃飯。',
    '今天我教青苗唱歌。她唱的調子，連駱駝都會迷路。',
    '饢要貼在土爐壁上烤。我在後院挖了一個，鐵山大哥以為我要埋什麼。',
    '你們說「人是鐵，飯是鋼」。我們說「肚子空的人，耳朵也是空的」。',
    '沙漠的星星很低，伸手好像抓得到。這裡的遠一點……不過屋頂上，總有人陪我看。',
    '我會說四種話。罵人的話會七種。',
    '少掌櫃太瘦了！來，這塊肥的給你。不許說不要。',
    { t: '這裡的春天會下「毛毛的雨」。我們那裡的雨，一年下一次，一次下完。', season: 0 },
    { t: '熱？哈！這不叫熱。我們那裡的夏天，雞蛋放在沙子上就熟了。', season: 1 },
    { t: '冬天了。在綠洲，這時候全家圍著火爐，一鍋手抓飯，吃到天亮。今晚我來煮！', season: 3 },
    { t: '過節要跳舞！不會？沒關係，跟著我的腳，一、二、轉——', fest: true },
    { t: '我們那裡，男人把第一塊烤好的肉給誰，就是把心給誰。……少掌櫃，你吃了我很多第一塊了。', aff: [85, 100] },
  ],
  baizhi: [
    '舌頭伸出來。……舌苔厚，今晚不許吃宵夜。',
    '鐵山大哥的腰傷是老毛病了。我每三天給他貼一次膏藥，他每次都喊得像殺豬。',
    '今天有位大娘硬要塞診金給我。我收了她兩顆雞蛋，給灶房了。',
    '青苗把我曬的陳皮當零嘴吃了半斤。算了，至少不會咳嗽。',
    '大夫最怕的不是重病，是病人不說實話。你也一樣，哪裡不舒服要講。',
    '藥碾子借灶房磨過一次花椒，現在我的藥都帶麻味。誰幹的，我心裡有數。',
    '行醫的人看慣了生死，照理說心該硬了。可我每次還是會難過，大概是我學藝不精。',
    '你這個時辰還不睡，肝是不要了？',
    '我的藥方字太醜，藥鋪掌櫃說像鬼畫符。玄塵聽了很高興，說總算有人跟{她|他}一樣。',
    '甘草是藥裡的和事佬，哪一帖都少不了它。你在這間客棧，就是那味甘草。',
    '我走過十七個縣。水最甜的是這裡，人最吵的也是這裡。',
    '把手伸出來。……不是把脈，是你手上的燙傷該換藥了。',
    { t: '春天百草發芽，也是百病發作的時候。我備了預防風寒的茶，每人一碗，不准剩。', season: 0 },
    { t: '暑氣重，我讓灶房每天熬酸梅湯。看到誰臉發白，立刻叫我。', season: 1 },
    { t: '秋燥傷肺。梨、百合、蜂蜜……阿蓮知道怎麼燉，我只負責逼你們喝。', season: 2 },
    { t: '天冷了，把這個藥囊掛在身上，驅寒的。……我替每個人都縫了，不是只有你有。你的那個，針腳細一點而已。', season: 3 },
    { t: '雨天濕氣重，關節不好的人要遭罪。我去看看鐵山大哥。', rain: true },
    { t: '我替人把了一輩子脈，自己的心跳得快不快，從來不管。……最近，有點管不住了。', aff: [85, 100] },
  ],
  moyu: [
    '……今天，客人很多。耳朵有點累。',
    '後院有刺蝟。別趕牠，牠吃蟲。',
    '弓弦要常換。舊弦會騙人，拉滿的時候才斷。',
    '鐵山大哥問我能不能射中銅錢的眼。……能。可是浪費箭。',
    '你們說話，我在聽。只是不知道什麼時候該接。',
    '山裡的路，我閉著眼睛也能走。鎮上的巷子，我迷路了三次。',
    '獵物的眼睛不要看。看了，手會慢。',
    '阿蓮給我的飯，肉總是比別人多。我沒有說，可是我知道。',
    '風從東邊來，帶著桂花的味道。……是白芷在曬藥。',
    '打獵要等。等很久。所以我不怕等。',
    '今天端菜，沒有灑。……比昨天好。',
    '城裡的人說話繞。山裡，鹿就是鹿，狼就是狼。',
    { t: '春天不打獵。母獸帶著崽。', season: 0 },
    { t: '蟬太吵了。山裡的蟬，沒有這麼吵。', season: 1 },
    { t: '秋天的鹿最肥。……我會留一條腿給灶房。', season: 2 },
    { t: '雪地上的腳印最清楚。今早有兔子來過後門，三隻。', season: 3 },
    { t: '下雨的時候，山是香的。……我想帶你去聞一次。', rain: true },
    { t: '我不太會說話。……可是，你走路的聲音，我隔著整條街都認得出來。', aff: [85, 100] },
  ],
  aniu: [
    '少掌櫃！米缸俺添滿了，水缸也挑滿了，柴也劈好了！還有啥？',
    '今天碼頭的老張問俺，客棧的飯是不是真的管飽。俺說，管！俺就是證人！',
    '俺學會寫「牛」字了。阿蓮姊說，上面那一撇像牛角，俺一下就記住了。',
    '鐵山大哥教俺的馬步，俺能蹲一炷香了！腿抖得跟篩子一樣。',
    '有個客人的扁擔斷了，俺替他把兩擔貨挑到了鎮口。他要給俺錢，俺沒要。',
    '俺娘說，力氣是老天爺給的，不能拿來欺負人，只能拿來幫人。',
    '白墨先生讓俺幫忙搬帳本。俺一看，那麼多字，頭都暈了。',
    '嘿嘿，今天的滷肉飯，阿蓮姊給俺澆了兩勺滷汁。',
    '俺睡覺打呼嗎？墨羽哥昨晚睡到屋頂上去了。',
    '少掌櫃，你的肩膀太薄了，挑不了擔子。沒事，俺挑。',
    '俺小妹托人帶了一雙鞋墊給俺，上面繡了一頭牛。醜死了。俺天天墊著。',
    '碼頭的船老大說俺傻，工錢都往家裡寄。俺覺得俺不傻，俺娘笑了，俺就賺了。',
    { t: '插秧的時候到了。俺有點想回去幫忙……不過二弟信上說，今年請得起幫工了！', season: 0 },
    { t: '大熱天扛貨，汗把衣裳都醃鹹了。少掌櫃，井水俺能喝三瓢不？', season: 1 },
    { t: '天冷了，俺不怕冷！俺娘說俺從小就跟個小火爐一樣。少掌櫃手冷不？俺幫你搓搓。', season: 3 },
    { t: '過節了！俺託人帶了一包糖回家。弟妹們肯定搶破頭，嘿嘿。', fest: true },
    { t: '少掌櫃，俺嘴笨。俺就是……每天收工，最想看到的不是飯，是你。……飯也想啦。', aff: [85, 100] },
  ],
});

// ============================================================
//  住客追加台詞
// ============================================================
Object.assign(LODGER_LINES_MORE, {
  farmer: ['今年雨水足，莊稼長得好。就是進城一趟，鞋又磨破一雙。', '掌櫃的，你們後院那幾畦菜，種得比俺還講究。', '俺閨女要出嫁了，進城來扯幾尺紅布。', '城裡的東西樣樣貴，就你這兒的飯給得實在。', '這枕頭裡塞的是蕎麥殼吧？俺一聞就知道。', '俺帶的乾糧硬得能砸狗。幸好有你們這口熱湯。', '聽說荒山那頭夜裡不太平，俺趕路都繞著走。'],
  kid: ['我可以摸那隻貓嗎？', '爹說住客棧要聽話，不然會被掌櫃的留下來洗碗。是真的嗎？', '你們的包子裡面有湯！燙到我舌頭了！', '我長大也要開客棧，天天吃好吃的。', '樓梯會嘎吱嘎吱叫，好好玩！', '那個姊姊端盤子跑好快，她是不是會武功？', '我睡不著……可以再吃一塊糕嗎？'],
  scholar: ['客居異鄉，最怕夜雨。貴店的燈一直亮著，倒叫人安心。', '在下的書箱比行李重。讓店家見笑了。', '方才聽貴店帳房吟了半句詩，下半句在下想了一夜也對不上。', '若是今科得中，定回來在貴店題一塊匾。', '同窗都說考場如戰場。在下看，考前的這頓飯才是糧草。', '家母臨行前縫的衣裳，袖口留得太長，說是怕我再長高。', '讀書人不該貪口腹之慾。……那個，再來一碟花生。'],
  wanderer: ['刀口上舔血的日子過久了，聞到飯香都覺得不真實。', '掌櫃的，你們那位擦桌子的大漢，下盤很穩，是練家子吧。', '江湖上的客棧十間有九間是黑店。你這間，是第十間。', '這把劍跟了我十年，今晚頭一回離手，放在你們櫃檯，我放心。', '我欠過一個人一頓飯，找了他三年。找到的時候，墳頭草都高了。', '夜裡要是聽見屋頂有腳步聲，不用慌，多半是同道路過。', '好酒。趕明日的路，夠了。'],
  taoist: ['貧道看這地方，後院有一股生氣，三百年都不散，真是稀奇。', '修行之人餐風飲露……不過貴店的素麵，偶爾破例也沒關係。', '掌櫃可信命？貧道不信。貧道只信吃飽了才有力氣改命。', '貴店門口那道符畫得歪歪扭扭，卻真有靈。畫符的人，心是正的。', '山中無甲子。貧道下山才知道，米價又漲了。', '半夜子時，別照鏡子。……說笑的，早點休息吧。', '近來東南方妖氣浮動，掌櫃的夜裡出門，多帶個人。'],
  merchant: ['這一趟的貨壓了我半副身家，夜裡總睡不踏實。你們的安神茶不錯。', '掌櫃的，我走南闖北，看店先看茅房。你們這兒乾淨，生意差不了。', '京城現在時興吃辣，你們可以多備些川味。', '做買賣的人，最想吃的反而是一碗不要錢的家常飯。可惜回不去。', '你那帳房先生的算盤打得真利索，借我用三天，我出雙倍工錢？……說笑、說笑。', '上回在別的客棧丟了一匹綢。你這兒的夥計，眼神都正。', '路上聽說有支沙海駝隊要來，香料的價怕是要跌。'],
  lady: ['窗外那棵桃樹真好看。開花的時候，一定更美吧。', '我是偷偷跑出來的……掌櫃的可別告訴別人。', '你們的廚娘手真巧，那朵蘿蔔雕的花，我都捨不得吃。', '家裡給我說了一門親，我連那人的面都沒見過。……不說了，這甜湯真好喝。', '夜裡有點怕，可以把走廊的燈留著嗎？', '我想學做菜。在家裡，他們連灶房都不讓我進。', '這裡的月亮，跟我家後花園的是同一個呢。'],
  official: ['本官一路走來，問民間疾苦，聽到最多的是一個「餓」字。', '你們這兒的米是今年的新米。看來桃溪鎮收成不差。', '衙門的公文堆積如山，倒不如在貴店聽一夜雨。', '那位捕快行止有度，是個難得的公門中人。', '本官做官二十年，赴過無數的宴。最難忘的，還是老母親煮的一碗麵。', '貴店收留的夥計，各有來歷吧？掌櫃放心，本官只吃飯，不問案。', '這裡民風淳厚。回京之後，本官自會如實上奏。'],
  critic: ['這道湯，火候過了半刻。不過……算了，瑕不掩瑜。', '老夫年輕時也想當廚子，可惜舌頭太刁，手太笨。', '天下的館子，老夫只記兩種：想再來的，和不想再提的。', '好廚子做菜，是做給人吃的；匠人做菜，是做給自己看的。', '你們那位廚娘的刀工有來歷。老夫不問，但老夫吃得出來。', '盤子邊上的油星，擦了。很好，講究就在這些地方。', '老夫寫食評三十年，得罪的人能坐滿你這大堂。'],
  immortal: ['這棵桃樹下埋著一個很老的願望。它還在，很好。', '小友，你灶裡的火，比許多洞府的丹爐還旺。', '我上回路過的時候，這裡還是個賣麵的草棚子。……是多久以前了？', '成仙之後，舌頭就鈍了。難得在你這兒，又嚐出了鹹淡。', '屋樑上有位老朋友的氣息。替我向那位八條尾巴的問聲好。', '凡人總求長生。可我見過的長生之人，都羨慕你們一頓飯的工夫。', '今夜的星象有些亂。天門那邊，怕是又不安分了。'],
  traveler: ['我的家鄉在很北的地方，這時節已經下雪了。', '一路上遇到的客棧，有的只給冷飯。你這兒連洗腳水都是熱的。', '我在找一個人。找到了，就回家。', '鞋底磨穿了，你們鎮上哪裡有修鞋的？', '出門在外才知道，家裡那口破鍋有多好。', '你們的夥計笑起來，不像是裝的。這很難得。', '明天又要趕路了。下回路過，還住你這兒。'],
});

// 住客台詞：交談前確保追加的台詞已併入（無頭測試也適用）
(function () {
  if (typeof State === 'undefined' || !State.lodgerTalk) return;
  const lt0 = State.lodgerTalk;
  State.lodgerTalk = function () { MateQuest.mergeChat(); return lt0.apply(this, arguments); };
})();
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(MATE_QUESTS);
