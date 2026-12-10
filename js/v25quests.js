// ============================================================
//  v25：夥伴的專屬支線、知己與戀人、夜晚閒聊的「✦」標示、追加對話
//  ・每位夥伴一條專屬支線（MATE_QUESTS）：夜裡找他閒聊就會往下走一步（一天最多一步），補上他的身世
//  ・專屬支線沒走完之前，好感 95 的心意事件只能成為「知己」；走完之後再聊一次，才會聽到真正的告白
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
    if (s.aff != null && c.aff < s.aff) return false;
    if (s.cond && !s.cond()) return false;
    return MateQuest.needOK(s);
  },
  // 今晚找他聊，支線會往下走一步
  ready(id) { return MateQuest.stepOK(id) && !((G.mqDay || {})[id] >= G.day) && State.available(id); },
  // 專屬支線完成後，補上之前沒說出口的告白
  confessReady(id) {
    const c = G && G.companions[id];
    return !!(c && G.mqHold && G.mqHold[id] && MateQuest.done(id) && !G.partner && c.aff >= 95 && State.available(id) && !(typeof Cycle !== 'undefined' && !Cycle.ng() && typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id)));
  },
  // 蘇嵐留下、羈絆到 3：夜裡親自傳授青嵐劍訣
  teachReady(id) {
    if (id !== 'qing' || !G || !G.companions.qing || !State.available('qing')) return false;
    return G.companions.qing.bonds >= 3 && !G.dungeon.flags.qingSkill;
  },
  // 這位夥伴的心意事件，現在會不會走「戀人」的那條路（會的話，支線沒完成就先擋成知己）
  romantic(id) {
    const R = typeof ROMANCE !== 'undefined' && ROMANCE[id];
    if (!R || !G || (G.partner && G.partner !== id)) return false;
    const ng = typeof Cycle === 'undefined' || Cycle.ng();
    if (!ng && typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id)) return false;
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
    const th = [30, 60, 90, 95][c.bonds];
    if (th == null || aff < th || typeof BOND_EVENTS === 'undefined' || !BOND_EVENTS[id]) return null;
    if (id === 'qing' && c.bonds >= 1 && typeof Story !== 'undefined' && !Story.f('qingChoice')) return null;
    if (c.bonds < 3) return 'bond';
    if (typeof Hearts !== 'undefined' && typeof HEART_Q !== 'undefined' && HEART_Q[id] && !Hearts.over(id) && !Hearts.ready(id)) {
      const ng = typeof Cycle === 'undefined' || Cycle.ng();
      if (ng || !(typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id))) return Hearts.st(id).wait != null ? null : 'heart';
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
    if (rw.po) { G.po = (G.po || 0) + rw.po; got.push(`魄 +${rw.po}`); }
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
  // 蘇嵐傳授青嵐劍訣
  teachLines() {
    return [
      ['narr', '夜深了，後院傳來破風聲。蘇嵐收了劍，朝你招招手。'],
      ['qing', '少掌櫃，過來。把這根竹枝拿好。'],
      ['qing', '青嵐劍訣的入門心法，本來是不能外傳的。……可是劍穗都給你了，心法不給，說不過去吧？'],
      ['qing', '看好了——肩要鬆，腕要活，劍尖跟著呼吸走。一、二、刺！'],
      ['narr', '{她|他}握著你的手腕，一招一式帶了三遍。第三遍，竹枝「咻」地響了一聲。'],
      ['qing', '嘿嘿，有模有樣嘛！往後夜裡出門，不准再躲在我後面了。'],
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

// ---------- 修正：青嵐劍訣不再「羈絆到 3 就自動學會」 ----------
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
  const act0 = UI.act;
  UI.act = function (a, ds) {
    if (a === 'mqStory') { MateQuest.showStory(ds.id); return; }
    return act0.apply(this, arguments);
  };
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
        lines: [['narr', '收灶的時候，你發現刀架最裡面插著一把舊菜刀，刀刃缺了指甲大的一塊。'], ['lian', '啊……少掌櫃，那把不要碰。'],
          ['lian', '那是我爹的刀。抄家那天夜裡，後門被人從外頭鎖了。爹用這把刀一下一下劈開鎖頭，把我從灶房的柴門推了出去。'],
          ['lian', '缺口就是那時候崩的。爹說：「刀壞了能磨，人散了就找不回來。跑，別回頭。」'], ['lian', '我一次都沒回頭。所以這把刀，我不敢用，也不敢磨。']],
        reward: { aff: 3 } },
      { hint: '她想再試一次那道「千絲豆腐」', aff: 55, need: { item: { tofu: 4 } },
        lines: [['narr', '你備好四塊豆腐：今晚你請客，她切，你燒湯。'], ['lian', '林家的孩子，要能把一塊嫩豆腐切成千根細絲、下水不斷，才准碰灶台。'],
          ['lian', '我七歲開始切，切到家散了那年，爹一次都沒點頭。'], ['narr', '第一塊，斷了。第二塊，粗細不勻。第三塊切到一半，她的手開始抖。'],
          ['player', '最後一塊，我替妳扶著砧板。'], ['narr', '第四塊豆腐入水，像一朵白菊散開，只在最外圈斷了三根。'], ['lian', '……還差三根。爹，還差三根呢。'], ['narr', '她捧著湯碗笑，眼眶卻紅了。'], ['narr', '斷掉的那三根，她也撈起來吃了。']],
        reward: { attr: ['cook', 2], aff: 3 } },
      { hint: '一個從南邊寄來的包袱', aff: 70,
        lines: [['narr', '一個趕車的把舊包袱擱在櫃檯上，說是南邊一位姓許的老婆婆託的，打聽了三年才找到這裡。'], ['lian', '許婆……是我家灶房燒火的許婆！'],
          ['narr', '包袱裡是一塊中間磨凹了的磨刀石，和一張歪歪扭扭的字條。'], ['lian', '「老爺進去之前交代：小姐若還拿刀，就把這塊石頭給她。跟她說——刀缺了口，人沒有。」'],
          ['lian', '……爹到最後，還在惦記我的刀工。'], ['narr', '阿蓮抱著磨刀石，在灶房的小凳子上坐到半夜。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '那把刀，該磨一磨了', aff: 80, need: { item: { tofu: 2 } },
        lines: [['narr', '天還沒亮，後院傳來沙、沙、沙的聲音。阿蓮蹲在井邊，用那塊舊磨刀石磨那把缺口的刀。'], ['lian', '少掌櫃你看。缺口磨不掉，可是磨過之後，它不割手了。'],
          ['player', '豆腐我備好了。拿它切，我來煮，這碗算我請。'],
          ['narr', '刀起刀落，豆腐在清水裡綻開。一千根，一根都沒斷。'], ['lian', '爹，我切出來了。用的是你的刀。'],
          ['narr', '羹煮好了。阿蓮喝了兩口，又給你舀了半碗。'],
          ['lian', '往後這把就是雲來客棧的主刀。缺口留著，不磨了。……下回我切斷了，不准拿今天來比。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 60 } },
    ],
    backstory: [
      '阿蓮本姓林。林家三代御廚，到她祖父那一代，一道壽宴上的菜觸怒了貴人，一夜之間抄家散族。',
      '林家的規矩，孩子要先過「千絲豆腐」這一關才准上灶。她的父親林守拙一輩子沒誇過她一句，卻在抄家那晚，用自己的主刀劈開後門的鎖，把她推了出去。',
      '她一路往南逃，在大大小小的飯鋪裡洗過碗、剝過蒜，從不說自己姓什麼。直到雲伯在桃溪鎮的橋邊看見她用一把借來的鈍刀，把蘿蔔切得薄能透光，才把她帶回了客棧。',
      '那把缺了口的刀跟了她二十年，一次也沒用過。如今它插在雲來客棧刀架的第一格——她說，刀缺了口，人沒有。',
    ],
  },
  // ---------- 蘇嵐 ----------
  qing: {
    title: '山門外的木劍', teaser: '蘇嵐有時會對著青嵐山的方向發呆。',
    start: { aff: 45, cond: () => Story.f('qingChoice') === 'stay' },
    steps: [
      { hint: '蘇嵐的包袱裡，有一把斷掉的木劍', aff: 45,
        lines: [['narr', '蘇嵐在後院曬包袱，一把只剩半截的小木劍掉了出來。'], ['qing', '啊！那個……還我啦！'],
          ['qing', '……好啦。我是被放在青嵐山門口的。師父撿到我的時候，襁褓裡就塞著這把木劍，已經斷了。'],
          ['qing', '師兄弟都有爹娘寄來的家書。我只有這個。'], ['qing', '所以我才那麼想贏。贏了，好像就能證明——把我放在山門口的人，沒有放錯地方。']],
        reward: { aff: 3 } },
      { hint: '青嵐山來信，要{她|他}回去參加劍試', aff: 60,
        lines: [['narr', '一隻青羽信鴿落在屋簷上。蘇嵐拆開信，臉色一下子白了。'], ['qing', '師父要我回山參加今年的劍試。對手……是上次贏我的那位師姊。'],
          ['qing', '少掌櫃，我老實說。上次我不是打不過，是最後一劍刺出去的時候，看見師姊的手腕有舊傷——我收了劍。'],
          ['qing', '師父說，劍修不可以猶豫。我覺得丟臉，就跑下山了。'], ['player', '收劍不是猶豫。是{妳|你}看得見對面站的是個人。'], ['qing', '……你這個人，怎麼老是說這種話。']],
        reward: { aff: 4 } },
      { hint: '陪{她|他}在屋頂上練一夜的劍', aff: 72,
        lines: [['narr', '那一夜，你提著燈籠坐在屋脊上，看蘇嵐把同一招練了三百遍。'], ['qing', '端盤子的時候我就在想：湯不能灑，可是腳不能停。'],
          ['qing', '劍也一樣吧？可以快，可以收，就是不能亂。'], ['narr', '最後一劍，{她|他}刺到你面前三寸，穩穩地停住了，連你手上的燈火都沒晃一下。'],
          ['qing', '看到沒！這一招，是跑堂教我的！']],
        reward: { attr: ['speed', 3], aff: 4 } },
      { hint: '劍試之後', aff: 85,
        lines: [['narr', '蘇嵐回山三天。回來的那個傍晚，{她|他}站在門口，衣角還沾著山上的露水。'], ['qing', '我輸了半招。'],
          ['qing', '可是師父當著所有人的面說：「蘇嵐這一劍，收得比誰都穩。青嵐劍派教了三十年，才教出一個知道劍為什麼要收的。」'],
          ['qing', '他還把這個給我——是當年放在襁褓裡的另外半截木劍。原來師父一直收著，說要等我不再只想著贏的那天才給。'],
          ['narr', '兩截木劍合在一起，劍身上刻著兩個很小的字：「平安」。'], ['qing', '把我放在山門口的人，只希望我平安。……少掌櫃，我現在很平安喔。'],
          ['narr', '{她|他}從包袱裡掏出一大包青嵐山的雲霧茶，塞進你懷裡。']],
        reward: { attr: ['speed', 3], aff: 5, rep: 50, items: { tea: 6 } } },
    ],
    backstory: [
      '蘇嵐是個棄嬰。十九年前的冬天，青嵐劍派的掌門在山門外的石階上撿到一個襁褓，裡頭除了孩子，只有半截小木劍。',
      '「嵐」是掌門取的名，「蘇」是那天山下蘇家村施粥的人家的姓——掌門說，總得讓孩子有個吃過飯的地方當老家。',
      '{她|他}在山上長大，練劍比誰都拚命，因為別的師兄弟有家書，{她|他}只有劍。去年劍試，{她|他}在最後一招看見對手的舊傷，收了劍，輸了；賭氣下山，盤纏花光，欠了雲來客棧三十文住宿錢。',
      '那三十文，{她|他}用三十天的跑堂還清了。另外半截木劍，{她|他}後來也拿到了。兩截合起來，刻的是「平安」。',
    ],
  },
  // ---------- 白墨 ----------
  mo: {
    title: '青石村的帳', teaser: '白墨的書箱底下，壓著一本不是客棧的帳。',
    start: { aff: 40 },
    steps: [
      { hint: '書箱底下那本發黃的帳冊', aff: 40,
        lines: [['narr', '白墨對帳的時候，從書箱裡滑出一本發黃的帳冊，封面寫著「青石村賑糧」。'], ['mo', '……掌櫃看見了。也罷。'],
          ['mo', '在下是青石村人。九年前大旱，朝廷撥了三千石賑糧，到村裡的，是三百石摻了沙的陳米。'],
          ['mo', '家父是村裡的塾師，一筆一筆記下了每一戶領到的數目。這本帳，就是他記的。'], ['mo', '那年冬天，村裡走了四十一口人。家父是第四十二個。']],
        reward: { aff: 3 } },
      { hint: '每年這個時候，白墨都想煮一鍋粥', aff: 55, need: { item: { rice: 6 } },
        lines: [['narr', '白墨要熬粥，沒兩下就把灶火弄熄了。你接過勺子，熬了一大鍋白粥抬到門口。'], ['mo', '今日是青石村開倉的日子。在下每年都施一鍋粥——往年只買得起半鍋。'],
          ['narr', '挑夫、乞兒、趕路的腳夫，一人一碗。白墨每盛一碗，嘴裡就默唸一個名字。'],
          ['mo', '在下赴考的策論，寫的都是這本帳。考官說：「你一個書生，管得了天下的糧倉？」'], ['mo', '管不了。可是在下記得住。記帳的人，至少不能讓數目憑空消失。'],
          ['narr', '鍋底剩最後一碗。你盛給白墨，{她|他}站在門口喝完了。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '一位過路的客人，翻了那本帳', aff: 70,
        lines: [['narr', '一位風塵僕僕的中年客人在櫃檯等房，隨手翻開了白墨忘記收起來的舊帳冊。他看了很久，一頁都沒有跳過。'],
          [NPCQ('中年客人'), '這位帳房，這本帳，可否借本官——借在下抄一份？'], ['mo', '……閣下是？'],
          [NPCQ('中年客人'), '巡按御史，奉旨查九年前煙水三府的賑糧虧空。查了半年，各縣的帳都「恰好」燒了。'],
          ['mo', '這一本沒燒。家父臨終前把它縫在在下的棉襖裡。'], ['narr', '那一夜，白墨房裡的燈亮到天明。{她|他}把四十二個名字，工工整整地另抄了一頁，附在帳冊後面。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '京城來的消息', aff: 82,
        lines: [['narr', '邸報傳到桃溪鎮：煙水三府賑糧案水落石出，前任知府革職下獄，朝廷補發撫卹，青石村立了一塊碑。'], ['mo', '碑上刻了四十二個名字。最後一個，是家父。'],
          ['mo', '御史來信，說可以保舉在下入都察院當個書吏。'], ['player', '{妳|你}要去嗎？'],
          ['mo', '在下回信說：帳已經交出去了，在下的考場，也已經考完了。'], ['mo', '這本舊帳不燒，也不壓箱底了。就擺在客棧的帳冊旁邊——往後誰想剋扣伙食，先問問它。'],
          ['narr', '白墨把舊帳冊端端正正地擺上了帳房的架子。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '白墨生在煙水的青石村，父親是村裡唯一的塾師，教{她|他}的第一件事是記帳：「字可以寫得醜，數目不可以錯。」',
      '九年前大旱，賑糧層層剋扣。父親把每一戶實領的數目記成一本帳，想遞到府城，卻在那個冬天病餓而終，臨終前把帳冊縫進了孩子的棉襖。',
      '白墨{女扮男裝、|}三次赴考，每一次的策論都繞不開那本帳，每一次都落榜。第三次，考官當場撕了卷子。{她|他}揣著僅剩的盤纏走到桃溪鎮，在雲來客棧的門口，被雲伯問了一句：「會打算盤嗎？」',
      '如今那本舊帳就擱在客棧帳冊的旁邊。{她|他}說，聖賢書教人治天下，帳冊教人別餓著眼前的人——後者{她|他}總算及格了。',
    ],
  },
  // ---------- 青苗 ----------
  miao: {
    title: '埋桃核的人', teaser: '青苗常常夢見一個聲音。',
    start: { aff: 40 },
    steps: [
      { hint: '青苗說，她夢見有人在樹下說話', aff: 40,
        lines: [['miao', '吶，我昨天又作夢了。'], ['miao', '夢裡有一個人蹲在地上，用手挖土，一邊挖一邊說話。可是我聽不清楚她說什麼。'],
          ['miao', '我睡了三百年，每年都夢到一次。醒來以後，胸口這裡暖暖的。'], ['miao', '人類的夢也是這樣嗎？還是……那個不是夢？']],
        reward: { aff: 3 } },
      { hint: '老桃樹的樹根底下，好像埋著東西', aff: 55,
        lines: [['narr', '青苗拉著你蹲在老桃樹下，把耳朵貼在樹根上。'], ['miao', '這裡！土的味道不一樣，有鐵鏽，還有一點點甜。'],
          ['narr', '你們小心地挖開泥土，挖出一只巴掌大的陶罐。罐裡是一枚生了綠鏽的小銅鈴，還有一塊刻了字的瓦片。'],
          ['narr', '瓦片上的字很稚拙，像是孩子刻的：「阿爹說種樹要許願。我的願望是，這裡永遠有人來吃飯。——桃兒」'], ['miao', '桃兒……是誰呀？']],
        reward: { aff: 4 } },
      { hint: '問問鎮上最老的人', aff: 68,
        lines: [['narr', '槐伯說，這棵樹比他爺爺還老，要問得問鎮口曬太陽的九旬老翁。老翁聽了「桃兒」兩個字，瞇著眼想了很久。'], [NPCQ('老翁'), '我太爺爺的太爺爺說過，這間客棧最早不叫雲來，就是路邊一個賣麵的草棚子。'],
          [NPCQ('老翁'), '草棚子的東家有個小閨女，叫桃兒。那年鬧兵災，過路的人都餓著，她爹把最後一袋麵都煮了。'],
          [NPCQ('老翁'), '小閨女沒東西能給，就把自己捨不得吃的一顆桃，連核埋在了後院。後來……後來那孩子沒熬過那個冬天。'],
          ['miao', '……'], ['narr', '青苗沒有說話。回客棧的路上，她一直緊緊抓著你的袖子。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '那個聲音，這一次聽清楚了', aff: 80,
        lines: [['narr', '夜裡，青苗抱著那枚小銅鈴，坐在老桃樹下。風一吹，鈴響了。'], ['miao', '我聽清楚了。'],
          ['miao', '她說：「你要長得很高很高，讓走路的人老遠就看得到，知道這裡有飯吃。」'], ['miao', '原來我不是自己長出來的。我是一個願望。'],
          ['miao', '三百年……她的願望，我有沒有做到呀？'], ['player', '妳看大堂裡，每天都坐滿了人。'],
          ['miao', '嗯！那我要繼續長，長到比屋頂還高！'], ['narr', '青苗把銅鈴繫在了桃樹最低的枝頭。從那天起，每逢有客人進門，那枚鈴就會輕輕地響一聲。']],
        reward: { attr: ['str', 4], aff: 5, rep: 60, items: { peach: 3 } } },
    ],
    backstory: [
      '三百年前，雲來客棧還只是官道旁一間賣麵的草棚。東家有個七歲的女兒，小名桃兒。',
      '兵荒馬亂的那一年，草棚把最後一袋麵煮給了逃難的人。桃兒把自己捨不得吃的一顆桃連核埋在後院，刻了一塊瓦片許願：願這裡永遠有人來吃飯。她沒能看到那顆桃核發芽。',
      '桃核長成了樹。草棚換了十幾任東家，變成食肆，又變成客棧；每一任東家都說不清為什麼，就是捨不得砍後院那棵從不開花的老桃樹。',
      '三百年的炊煙，把那個願望養成了靈。青苗在樹下睜開眼睛，聞到的第一個味道是灶房裡的麵湯。',
    ],
  },
  // ---------- 鐵山 ----------
  shan: {
    title: '平安鏢', teaser: '鐵山每個月發了月俸，總會出門一趟。',
    start: { aff: 40 },
    steps: [
      { hint: '鐵山的月俸，總是剩不下幾個錢', aff: 40,
        lines: [['narr', '月初發俸的隔天，你看見鐵山在鎮口的車馬行，把一個沉甸甸的布包交給趕車的。'], ['shan', '……小掌櫃，你瞧見啦。'],
          ['shan', '俺那兄弟老周，是替俺擋了一刀走的。那趟鏢是俺接的，路是俺挑的。'], ['shan', '他留下一個媳婦、一個娃。俺沒臉見人家，只敢每個月託人捎錢過去，不留名。'],
          ['shan', '十一年了。那娃今年該有十七了吧。']],
        reward: { aff: 3 } },
      { hint: '一個揹著刀的少年來投宿，打聽一個人', aff: 55,
        lines: [['narr', '傍晚，一個揹著舊單刀的少年走進客棧，開口就問：「這裡有沒有一個叫鐵山的鏢師？」'], [NPCQ('少年'), '我姓周。我爹十一年前死在鏢路上。鏢局的人說，帶隊的鏢頭丟下他，自己跑了。'],
          ['narr', '鐵山端著的一摞碗，「嘩啦」一聲全碎在地上。'], ['shan', '……是俺。帶隊的是俺。'],
          [NPCQ('少年'), '我找了你兩年。我要你親口說，那天到底怎麼回事。'], ['shan', '小掌櫃，給這孩子開間上房，記俺帳上。……明天，俺一個字不漏地告訴他。']],
        reward: { aff: 3 } },
      { hint: '鐵山要說出那一天的事', aff: 68, need: { item: { wine: 2 } },
        lines: [['narr', '你溫了兩碗米酒擺上石桌。鐵山一口沒喝。'], ['shan', '那趟押的是藥材。走到黑風口，四十多個山賊。東家的人先跑了。'],
          ['shan', '俺腿上中了箭，是你爹把俺推上馬，自己提刀回頭去擋。他說：「藥是救人的，得有人送到。山哥，你馬快。」'],
          ['shan', '俺把藥送到了。回頭去找……只找回這個。'], ['narr', '鐵山從懷裡摸出一塊磨得發亮的銅牌，上面刻著「周」字。'],
          [NPCQ('少年'), '……那每個月捎來的錢——'], ['shan', '是俺。俺沒丟下他，可俺活下來了。這筆帳，俺一輩子都欠著。'],
          ['narr', '少年握著銅牌，過了很久才開口，嗓子是啞的：「我娘說，寄錢的人，一定是我爹信得過的人。」'],
          ['narr', '鐵山這才端起那碗酒，一口喝乾了。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '那孩子臨走前，留了一句話', aff: 80,
        lines: [['narr', '少年在客棧住了五天。鐵山每天清早教他刀法，教得比教誰都兇。'], [NPCQ('少年'), '鐵山叔，我要去縣城的鏢局當趟子手了。我爹的刀，我想接著用。'],
          ['shan', '走鏢苦，你娘捨得？'], [NPCQ('少年'), '我娘說：「你爹信得過的人教出來的，我放心。」她還讓我帶一句話——往後別捎錢了，逢年過節，回家吃頓飯。'],
          ['narr', '鐵山這條鐵打的漢子，蹲在客棧門口，用袖子捂著臉，肩膀一抽一抽的。'],
          ['shan', '小掌櫃……俺這趟鏢，押了十一年，今天總算送到了。'], ['narr', '少年把父親那塊銅牌留給了鐵山。鐵山把它釘在了自己的房門上。']],
        reward: { attr: ['str', 4], aff: 5, rep: 70, gear: ['weapon', 'gauntlet'] } },
    ],
    backstory: [
      '鐵山十六歲進鏢局，從趟子手一路做到鏢頭，押了二十年的鏢，沒丟過一趟貨。同行都叫他「鐵秤砣」——沉、穩、壓得住。',
      '十一年前的黑風口，他押一批救疫的藥材遇上山賊。結義兄弟老周把中箭的他推上馬，自己回頭斷後。藥送到了，人沒回來。',
      '鏢局對外說是「鏢頭先走」，他一句也沒辯。他辭了鏢頭，把半輩子的積蓄和此後每個月的工錢，都匿名捎給老周的遺孀，自己走到哪裡算哪裡，直到在桃溪鎮的雲來客棧坐下來喝了一碗熱湯。',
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
        lines: [['narr', '月圓。屋頂上，胡九娘的影子拖得很長——影子裡，是一條一條搖曳的狐尾。'], ['jiu', '小掌櫃，偷看姑娘家的尾巴，可是要負責的。'],
          ['jiu', '數數看。……對，八條。'], ['jiu', '人人都叫我九娘，我也懶得改口。少的那一條去了哪裡？'], ['jiu', '呵，等你請得起一壺夠好的酒，我再告訴你。']],
        reward: { aff: 3 } },
      { hint: '她說，要一壺夠好的酒', aff: 60, need: { item: { wine: 3, osmanthus: 1 } },
        lines: [['narr', '你用月桂花泡了一壺米酒，溫好了端上屋頂。九娘聞了聞，眼睛彎了起來。'], ['jiu', '桂花酒……那個人也泡過。泡得比你差多了。'],
          ['jiu', '五百年前我渡劫失敗，拖著半條命倒在一間賣麵的鋪子後門。掌櫃的是個愛皺眉頭的年輕人，把我當成野狗，餵了一碗麵。'],
          ['jiu', '我在灶邊養了一冬的傷。開春那天，他染了時疫，燒得不省人事。鎮上的大夫說，準備後事吧。'],
          ['jiu', '狐族的尾巴，一條是一百年的修為，也是一條命。'], ['jiu', '我咬斷了一條，塞進他的被窩裡，然後就走了。……那年我才剛修出第九條呢。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '灶房的樑上，好像藏著什麼', aff: 72,
        lines: [['narr', '九娘難得走進灶房，仰頭盯著被油煙燻黑的主樑。'], ['jiu', '小掌櫃，搬張梯子來。那上頭有我的味道。'],
          ['narr', '樑上的暗格裡，是一只小木匣。匣中一綹雪白的狐毛，五百年了，仍舊柔亮如新。底下壓著一張泛黃的紙。'],
          ['narr', '「不知是哪位仙家救我一命，只留下此物。我無以為報，唯有把這間鋪子好好開下去，子子孫孫，凡有來客，不問來歷，皆奉熱食一碗。若恩人有朝一日路過，請進來坐。——雲氏」'],
          ['jiu', '……這個傻子。'], ['jiu', '我還以為他把我忘了。原來這間客棧五百年的規矩，是寫給我看的。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '那條尾巴，要不要拿回來', aff: 85,
        lines: [['narr', '九娘捧著木匣，在屋頂上坐了一整夜。'], ['jiu', '小掌櫃，這條尾巴還認得我。只要我願意，它就會回來——我就又是九尾了，再渡一次劫，說不定能成仙。'],
          ['jiu', '可是它在這根樑上待了五百年。這間客棧沒遭過一次祝融，沒倒過一次灶，連過路的道士都說這裡氣運正旺。'],
          ['jiu', '你說，我要是把它拿走了，這屋頂還撐不撐得住？'], ['player', '撐得住。它撐不住的時候，還有我們。'],
          ['jiu', '……呵，嘴倒是越來越甜了。'], ['narr', '她把木匣放回了樑上的暗格，輕輕闔上。'],
          ['jiu', '成仙有什麼好？天上可沒有人會皺著眉頭，端一碗麵給一隻野狗。八條就八條吧，梳起來還省事。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 70 } },
    ],
    backstory: [
      '胡九娘修行五百餘年。狐族一百年修一尾，九尾渡劫，過了便是天狐。她是族裡三千年來修得最快的一個。',
      '第一次渡劫，她敗了，拖著重傷倒在人間一間麵鋪的後門。麵鋪的年輕東家姓雲，把她當成受傷的野狗，餵了一碗麵，說：「吃飽了，就不疼了。」',
      '那年開春，東家染疫垂危。她咬斷剛修成的第九條尾巴換了他一條命，不告而別，從此只有八尾，卻任由世人喊她九娘。',
      '雲家的祖訓「凡有來客，不問來歷，皆奉熱食一碗」，傳了五百年。那綹狐毛至今藏在灶房的主樑上，護著這間客棧的灶火不滅——她決定讓它繼續待在那裡。',
    ],
  },
  // ---------- 姜鐵兒 ----------
  tie: {
    title: '沒打完的劍', teaser: '姜鐵兒的枕頭底下，壓著一張舊圖紙。',
    start: { aff: 40 },
    steps: [
      { hint: '那張畫了一半的劍圖', aff: 40,
        lines: [['narr', '鐵兒攤開一張發脆的圖紙，上面畫著一把劍，劍身修長，卻有一處被墨塗掉了，旁邊批著兩個字：「不對」。'], ['tie', '這是我爹最後那把劍的圖。他畫了十幾年，改了一百多次。'],
          ['tie', '我爹的眼睛，是被爐火燻壞的。看不見了以後，他就天天摸著這張圖，說缺一塊隕鐵。'],
          ['tie', '可是我一直想不通——隕鐵我們後來明明找到過一小塊，他摸了摸，還是說「不對」。到底哪裡不對啊！']],
        reward: { aff: 3 } },
      { hint: '她想在後院起一座像樣的爐子', aff: 55, need: { stone: 12 },
        lines: [['narr', '鐵兒向你要了一批石材，三天之內，在後院砌起了一座半人高的鍛爐。'], ['tie', '好了！風箱是我自己做的，火能燒到發白！'],
          ['tie', '少掌櫃，我想把我爹那把劍打出來。照著圖，一錘都不差。'], ['narr', '爐火燒了七個晚上。第七夜，一把修長的劍胚淬入水中——「嗤」的一聲，劍身從中間裂成了兩截。'],
          ['tie', '……又是這樣。我爹當年也是，照著圖打，打一把裂一把。'], ['tie', '是我的錘不夠穩，還是這張圖，從一開始就打不出來？']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '圖紙的背面，好像還有字', aff: 70,
        lines: [['narr', '你把那張圖紙拿到燈下。火光從背面透過來，被墨塗掉的地方，隱約浮出原本的線條。'], ['player', '鐵兒，妳看。被塗掉的不是劍脊——是劍刃。這把劍，原本畫的是沒有開鋒的。'],
          ['tie', '沒有鋒？那還算什麼劍……等等。'], ['narr', '圖紙背面的角落，有一行幾乎褪盡的小字：「贈阿蘅。妳說這輩子不想再傷人，我便打一把不傷人的劍給妳。」'],
          ['tie', '阿蘅……是我娘的名字。'], ['tie', '我娘是走江湖的劍客，生下我沒多久就走了，再也沒回來。我爹從來不提她。'],
          ['tie', '原來不是打不出來。是要送的人不在了，他怎麼打都覺得「不對」。']],
        reward: { aff: 5 } },
      { hint: '最後一爐火', aff: 82, need: { stone: 6 },
        lines: [['narr', '這一次，鐵兒沒有照圖。她閉著眼睛，一錘一錘，像是在聽鐵說話。'], ['tie', '我爹看不見以後，都是用聽的。他說，鐵想變成什麼樣子，它自己會告訴你。'],
          ['narr', '天亮的時候，劍成了。沒有鋒，也沒有尖，握在手裡沉甸甸的，很穩。'],
          ['tie', '不傷人的劍……爹，我替你打完了。阿娘要是哪天路過，就看得到。'],
          ['tie', '少掌櫃，這把劍掛在大堂好不好？就掛在大家吃飯抬頭看得見的地方。'], ['narr', '無鋒劍掛上了大堂的橫樑。來往的江湖客看見它，不知為什麼，說話的聲音都輕了些。'],
          ['tie', '嘿嘿，下一把打什麼呢……先把阿蓮姊那把歪了柄的鍋鏟修好吧！']],
        reward: { attr: ['str', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '姜家世代鑄劍，傳到鐵兒的父親姜爐生，已是第七代。姜爐生年輕時打的劍吹毛斷髮，江湖上一劍難求。',
      '他娶的是個厭倦了廝殺的女劍客，名叫阿蘅。阿蘅說，這輩子不想再傷人了。他便答應為她打一把「不傷人的劍」——這把劍，他畫了十幾年的圖。',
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
        lines: [['xuan', '少掌櫃，貧道有件事想了很久，越想越不對。'], ['xuan', '那回在亂葬崗，屍群把貧道圍了三天三夜。貧道的符第一晚就用完了。'],
          ['xuan', '可是後面兩天，它們只是圍著，一步也沒有靠近。'], ['xuan', '貧道一直以為是自己道行高深、正氣凜然……咳。後來想想，貧道連傳音符都畫歪，哪來的正氣。'],
          ['xuan', '那它們……是在怕什麼？還是在讓著什麼？']],
        reward: { aff: 3 } },
      { hint: '給師父的傳音符，這次要畫得端正', aff: 55,
        lines: [['narr', '玄塵焚香淨手，屏著氣畫了一道傳音符。這一次，一筆都沒歪。'], ['xuan', '師父！徒兒想問，當年您是在哪裡撿到徒兒的？'],
          ['narr', '符紙燃盡，過了很久，一個蒼老的聲音才從青煙裡傳出來。'], [NPCQ('師父的聲音'), '……你終於問了。二十年前，為師路過桃溪鎮外的亂葬崗，聽見有娃娃在哭。'],
          [NPCQ('師父的聲音'), '一座新墳，墳前一個襁褓。四周伏著幾十具行屍，卻圍成一圈，沒有一具越過那座墳。'],
          [NPCQ('師父的聲音'), '為師從不騙你：你是為師從死人堆裡抱回來的。至於那座墳……你自己去看吧。'], ['xuan', '……']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '回亂葬崗，找那座墳', aff: 70, need: { item: { tea: 2, rice: 2 } },
        lines: [['narr', '你煮了兩碗清茶泡飯裝進食盒，陪玄塵回了一趟亂葬崗。白天的亂葬崗，只是一片長滿野草的荒坡。'], ['narr', '在{她|他}當初被困的那塊空地正中央，有一座塌了半邊的小墳。墓碑上的字已經模糊，只認得出兩行：「……氏之墓」「願吾兒平安長大」。'],
          ['xuan', '貧道那三天，就是背靠著這塊碑撐過來的。'], ['xuan', '貧道還嫌它硌背。'],
          ['narr', '玄塵跪下去，把一碗泡飯端端正正擺在墳前，磕了三個頭。另一碗，{她|他}坐在墳邊吃完了。'],
          ['xuan', '……娘。孩兒來晚了。孩兒現在吃得很飽，您別擔心。']],
        reward: { aff: 5 } },
      { hint: '一道從來沒畫成過的符', aff: 82,
        lines: [['narr', '回來以後，玄塵把自己關在房裡三天。出來的時候，手裡捧著一道符——筆畫圓潤，一氣呵成。'], ['xuan', '這是「安魂符」。道觀裡最難的一道，師兄們都說貧道一輩子畫不出來。'],
          ['xuan', '師父說，這道符不靠道行，靠畫符的人真心想讓誰安息。貧道以前畫不出來，是因為不知道該讓誰安息。'],
          ['narr', '那天夜裡，亂葬崗上亮起一點溫潤的金光。此後，那座小墳前再也沒有人聽見過哭聲。'],
          ['xuan', '少掌櫃，貧道以前下山，是想證明自己不笨。現在貧道知道了——有人用二十年，替貧道擋著那一圈行屍。'],
          ['xuan', '貧道得替她，好好擋著別人才行。就從這間客棧開始！'], ['narr', '玄塵在客棧門口那道歪歪扭扭的鎮宅符旁邊，又貼上了一道——這一道，端端正正。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 70 } },
    ],
    backstory: [
      '二十年前，一個逃荒的年輕婦人病倒在桃溪鎮外，懷裡抱著剛滿月的孩子。好心人把她葬在了亂葬崗，墓碑是她自己生前託人刻的：「願吾兒平安長大」。',
      '她的執念沒有散。亂葬崗的行屍再多，二十年來沒有一具越過那座墳——雲遊的老道士就是在那裡，聽見了嬰兒的哭聲。',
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
        lines: [['narr', '半夜，灶房飄出一股焦甜的香氣。金鈴守著一只小砂鍋，鍋裡是再普通不過的白糖粥。'], ['jinling', '……看什麼！我、我只是試試火候！'],
          ['jinling', '……好啦。這是我娘煮的粥。金鼎樓的菜譜上沒有這種東西，我爹說，上不了檯面。'],
          ['jinling', '我七歲那年，我娘走了。走之前那天晚上，她就煮了這麼一鍋，看著我吃完。'], ['jinling', '我煮了十幾年，味道就是不對。明明只有米、水、糖三樣東西……']],
        reward: { aff: 3 } },
      { hint: '她想再煮一次，這次要你幫忙嚐', aff: 55, need: { item: { rice: 4, sugar: 3 } },
        lines: [['narr', '金鈴煮了四鍋粥，逼你一鍋一鍋地嚐。'], ['jinling', '怎麼樣？這鍋我用了三種糖，米是泡過的，火候分三段——'],
          ['player', '很好吃。可是太講究了，不像哄孩子的粥。'], ['jinling', '……那你煮！'],
          ['narr', '你煮第五鍋的時候，她在旁邊一直挑毛病。你一分心，鍋底焦了。她舀起一口，愣住了。'],
          ['jinling', '……就是這個。我娘煮粥的時候手上還抱著我，根本顧不了火。那鍋粥，鍋底是焦的。'],
          ['jinling', '我爹嫌她連粥都煮不好。可是我……我最喜歡刮鍋底那一層焦糖。'], ['narr', '她低著頭把那鍋粥吃完，連鍋底都刮乾淨了。你假裝沒看見她的肩膀在抖。']],
        reward: { aff: 4, attr: ['cook', 2] } },
      { hint: '一位獨自投宿的婦人，點了一籠蝦餃', aff: 70,
        lines: [['narr', '一位衣著樸素的婦人獨自投宿。她什麼都沒多點，只要了一籠蝦餃，吃得很慢，一顆一顆，像是捨不得吃完。'], ['narr', '第二天清早，婦人已經退了房。枕頭上留著幾枚銅錢，和一張摺得整整齊齊的字條。'],
          ['jinling', '「蝦餃的皮多擀了三遍，還是跟小時候一樣，做什麼都要比別人多三遍。妳的菜裡，有味道了。鄰縣柳橋頭有個賣粥的攤子，妳若路過——不路過也不要緊。」'],
          ['jinling', '……這個字。這個字是……'], ['jinling', '她來過了。她吃了我做的蝦餃。她為什麼不叫我一聲！'],
          ['narr', '金鈴攥著字條追到鎮口，官道上只剩下晨霧。']],
        reward: { aff: 5 } },
      { hint: '柳橋頭的粥攤', aff: 82,
        lines: [['narr', '金鈴向你告了一天假。傍晚回來的時候，她的眼睛是腫的，手裡提著一只舊砂鍋。'], ['jinling', '我去了。柳橋頭，一個很小的粥攤，三張板凳。'],
          ['jinling', '我在那裡站了半個時辰，一句話都說不出來。結果她看了我一眼，就舀了一碗粥放在我面前——鍋底焦的那一層，全刮在我碗裡。'],
          ['jinling', '她說，當年不是不要我。是我爹說，她要走可以，孩子得留下學手藝，不然金家的灶就斷了。'],
          ['jinling', '她還說：「妳爹教妳贏。娘沒本事，只會教妳吃飽。」'], ['jinling', '……她的粥比我的差多了，鍋底還是焦的。我吃了兩碗。'],
          ['narr', '那只舊砂鍋，從此擱在了雲來客棧的灶台上。每個月總有一天，客棧的早點是一鍋鍋底微焦的白糖粥——不賣，誰來了都能舀一碗。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '金鼎樓的東家金大福白手起家，信奉的只有一個字：贏。他娶了一個擺粥攤的女子，卻嫌她的手藝上不了檯面。',
      '金鈴七歲那年，母親離開了金家。條件是孩子留下。臨走的前一晚，母親抱著她煮了一鍋白糖粥，鍋底煮焦了。',
      '此後十五年，金鈴學刀工、學火候、學擺盤，十六歲掌勺，二十二歲名震一方。食客說她的菜「挑不出毛病」，她卻最恨另一句評語：「只有技巧，沒有味道。」',
      '她圍裙口袋裡總藏著幾顆糖，心煩的時候就偷偷含一顆——那是她自己都沒發現的、跟母親學來的習慣。鄰縣柳橋頭的粥攤，如今每個月都會收到一籠雲來客棧的蝦餃。',
    ],
  },
  // ---------- 沈硯 ----------
  shenyan: {
    title: '第三副碗筷', teaser: '沈硯每次吃麵，總會多看一眼旁邊的空位。',
    start: { aff: 40 },
    steps: [
      { hint: '沈硯的房裡，掛著一把生鏽的柴刀', aff: 40,
        lines: [['narr', '你去給沈硯送熱水，看見{她|他}房裡的牆上掛著一把生了鏽的小柴刀，刀柄上纏的布條已經發黑。'], ['shenyan', '……那是我弟弟的。'],
          ['shenyan', '七年前那天，本來該我上山砍柴。我那天貪睡，是阿墨替我去的。他才十二歲。'],
          ['shenyan', '搜山的人只找回這把柴刀。衙門三天就結了案。'], ['shenyan', '我當捕快，查了七年的案子。沒有一件，是我最想查的那一件。']],
        reward: { aff: 3 } },
      { hint: '沈硯想回一趟老家', aff: 55, need: { item: { flour: 4, chili: 2 } },
        lines: [['narr', '沈硯要回鎮外的老家一趟。你揉好麵團、包了一把辣椒，跟{她|他}一起去。'], ['narr', '兩間舊瓦房。一位頭髮花白的婦人坐在門檻上擇菜，桌上擺著三副碗筷。'],
          [NPCQ('沈大娘'), '硯兒回來啦？快，阿墨的麵要多放辣，他等會兒砍柴回來要吃的。'], ['shenyan', '……好，娘。我來放。'],
          ['narr', '你擀麵、下鍋。沈硯低著頭，在第三只碗裡仔仔細細加了兩勺辣油。'],
          ['shenyan', '我娘從那年起就這樣了。時好時壞。壞的時候，就以為阿墨只是上山還沒回來。'], ['shenyan', '我吃麵加兩勺辣油……是替他吃的。他最愛吃辣。'],
          ['narr', '第三碗麵放涼了。沈硯把它端過來，吃得一根不剩。']],
        reward: { aff: 4 } },
      { hint: '那一天，其實是誰該上山', aff: 70,
        lines: [['narr', '夜裡，沈大娘難得清醒，拉著你的手絮絮地說話。沈硯在門外劈柴，聽得見。'], [NPCQ('沈大娘'), '掌櫃的，硯兒這孩子，心裡有個疙瘩，七年了。'],
          [NPCQ('沈大娘'), '那天早上不是硯兒貪睡。是我看這孩子前一晚發了高燒，偷偷讓阿墨去的。阿墨還說：「別叫醒{阿姊|哥}，我砍兩捆就回來。」'],
          [NPCQ('沈大娘'), '這話我一直不敢講。我怕講了，連我自己都撐不住……可是不能再讓硯兒一個人扛了。'],
          ['narr', '門外的劈柴聲停了很久很久。'], ['shenyan', '……娘。這七年，妳也一個人扛著啊。'],
          ['narr', '沈硯走進屋，在母親面前跪下來。母{女|子}倆抱在一起，七年來頭一回，誰也沒忍住。']],
        reward: { aff: 5, attr: ['str', 2] } },
      { hint: '那把柴刀，該放在哪裡', aff: 82,
        lines: [['narr', '沈硯把母親接到了桃溪鎮，在客棧後街賃了一間小屋。'], ['shenyan', '少掌櫃。那把柴刀，我磨乾淨了。'],
          ['shenyan', '我以前當捕快，是想給自己一個交代。抓到的人越多，越覺得欠阿墨的還不清。'],
          ['shenyan', '現在不一樣了。我多巡一條街，鎮上就少一戶人家多擺一副碗筷。'],
          ['narr', '{她|他}把柴刀掛在了客棧的柴房門口。往後，鎮上的孩子上山前都會被沈捕快攔下來，數清楚人頭、問清楚幾時回來。'],
          ['shenyan', '我娘說，往後桌上還是擺三副碗筷。第三副，留給你。……辣油自己加。'],
          ['narr', '沈硯難得地笑了一下，又很快板起臉。']],
        reward: { attr: ['str', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '沈硯是桃溪鎮外沈家坳的人，父親早逝，母親靠替人縫補把兩個孩子拉拔大。弟弟叫沈墨，小{她|他}五歲，最愛吃辣。',
      '七年前的秋天，十二歲的沈墨上荒山砍柴，再也沒有回來。衙門三天結案，說是被狼叼走了。母親從那之後時好時壞，桌上永遠擺著三副碗筷。',
      '沈硯考進縣衙當了捕快。{她|他}辦案一板一眼、從不通融，同僚都怕{她|他}三分。沒有人知道{她|他}每次吃麵加的兩勺辣油，是替另一個人吃的。',
      '那把生鏽的柴刀如今掛在雲來客棧的柴房門口。桃溪鎮的孩子上山，得先過沈捕快那一關——{她|他}會數清楚人頭，問清楚幾時回來。',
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
        lines: [['narr', '柳如煙說《鎖麟囊》，說到「一霎時把七情俱已昧盡」那一句，驚堂木一拍，硬生生換成了別的段子。'], ['ruyan', '少掌櫃耳朵真尖。……那一折，我說不下去。'],
          ['ruyan', '那是我師姊的戲。我們戲班叫「慶雲班」，她是當家花旦，我是在台邊打板的小丫頭。'],
          ['ruyan', '戲班散的那天，台上唱的就是這一折。唱到一半，台塌了。'], ['ruyan', '後來的事，我記不清了。只記得師姊那一句沒唱完，一直卡在我嗓子裡。']],
        reward: { aff: 3 } },
      { hint: '她的本子裡，夾著一張戲單', aff: 55,
        lines: [['narr', '柳如煙的小本子裡夾著一張燒焦了半邊的戲單，上面有十幾個名字，大半被她用硃筆圈了起來。'], ['ruyan', '圈起來的，是我找到了的。琴師在蘇州開了胡琴鋪，武生改行押鏢，丑角……丑角前年走了，我去上了香。'],
          ['ruyan', '我到處收集故事，其實是在到處打聽人。說書人走到哪兒都有人搭話，最方便。'],
          ['ruyan', '只剩一個名字沒圈——師姊，雲秋聲。'], ['ruyan', '台塌的時候，是她把我推出去的。我連她是死是活都不知道。別人的結局我說了幾百個，自己這一個……我不敢聽。']],
        reward: { aff: 4 } },
      { hint: '一位住客，哼著一段熟悉的調子', aff: 70,
        lines: [['narr', '夜裡，樓上客房傳來一段低低的哼唱。柳如煙手裡的茶杯「噹」地落在桌上。'], ['ruyan', '這個過門……這是慶雲班自己改的過門，外頭沒有人會！'],
          ['narr', '哼歌的是個跑單幫的貨郎。他說，這調子是在北邊三百里外的臨河鎮學的——那裡的茶館有位盲眼的女先生，不唱戲，只說書，每回開場前都要哼這麼一段。'],
          [NPCQ('貨郎'), '那位女先生說書有個怪規矩：書說到最精彩的地方，一定留半句不說。她說，另外半句，在她師妹那裡。'],
          ['ruyan', '……'], ['narr', '柳如煙用摺扇擋住了臉。扇面後頭，肩膀抖得厲害。']],
        reward: { aff: 5 } },
      { hint: '把那半句接上', aff: 82,
        lines: [['narr', '柳如煙去了一趟臨河鎮，來回七天。回來那晚，她沒有休息，直接上了表演台。'], ['ruyan', '各位，今晚說一段新書。這段書有兩個說書人——一個在三百里外，一個在這兒。'],
          ['narr', '她說的是一個戲班的故事：台塌那天，花旦把打板的小丫頭推了出去，自己被橫樑砸中，瞎了一雙眼。花旦不肯拖累人，悄悄走了，從此只說書，每一段都留半句。'],
          ['ruyan', '小丫頭找了她十二年。見面那天，花旦摸著她的臉說：「妳的板還是打快了半拍。」'],
          ['narr', '驚堂木一拍。這一次，她把那折《鎖麟囊》從頭到尾說完，一個字都沒換。滿堂靜了一會兒，接著叫好聲差點掀了屋頂。'],
          ['ruyan', '少掌櫃，師姊說她不搬來，臨河鎮的茶客離不開她。不過我們說好了——往後她寫上半句，我寫下半句，書信往來，合寫一部《慶雲班》。'],
          ['ruyan', '……信差的腳錢，先記在客棧帳上。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 90 } },
    ],
    backstory: [
      '柳如煙是「慶雲班」班主在柳樹下撿來的孩子，所以姓柳。她在戲台邊長大，五歲學打板，七歲就能把整本戲文背下來。',
      '當家花旦雲秋聲大她九歲，把她當親妹妹帶。她的說書底子，其實是雲秋聲哄她睡覺時一段一段講出來的。',
      '十二年前，戲班在一座年久失修的廟台上演《鎖麟囊》，台塌了。雲秋聲把她推了出去。混亂之後，戲班星散，她以為師姊死了，又不敢信。',
      '她改行說書，走遍南北，一邊收集奇聞，一邊在一張燒焦的戲單上圈名字。最後一個名字，是在雲來客棧的樓梯口，靠一段只有慶雲班的人才會哼的過門找到的。',
    ],
  },
  // ---------- 艾山 ----------
  aishan: {
    title: '第三段歌', teaser: '艾山母親的那首歌，他好像只會唱兩段。',
    start: { aff: 40 },
    steps: [
      { hint: '那首歌，總是唱到一半就停', aff: 40,
        lines: [['narr', '艾山在後院烤肉，哼著母親的歌。唱完第二段，他停了一下，又從頭唱起。'], ['aishan', '少掌櫃聽出來了？對，這首歌有三段，我只會兩段。'],
          ['aishan', '第三段，母親只在一個人的時候唱。我小時候裝睡偷聽過，調子記得，詞一句都聽不懂——那不是我們的話。'],
          ['aishan', '她走得早。我問過駝隊所有的老人，沒有人會。'], ['aishan', '一首歌少了一段，就像饢少了鹽。吃得下去，可是不對。']],
        reward: { aff: 3 } },
      { hint: '香料袋的夾層裡，縫著東西', aff: 55,
        lines: [['narr', '艾山把找回來的香料袋拆開重縫，在夾層裡摸到一小塊硬硬的東西。'], ['narr', '是一枚磨得很薄的桃木小牌，上面刻著一個漢字：「蓁」。背面刻著水波的紋路，和一座小小的三孔石橋。'],
          ['aishan', '漢字？我母親……她的頭髮是黑的，眼睛也是黑的。駝隊的人都說她是從東邊嫁過來的，可她自己從來不說。'],
          ['lian', '艾山大哥，這座三孔橋……很像我們鎮口桃溪上的那一座呀。'], ['aishan', '……什麼？']],
        reward: { aff: 4 } },
      { hint: '烤一隻羊腿，請鎮上的老人來吃', aff: 68, need: { item: { lamb: 3, cumin: 2 } },
        lines: [['narr', '你和艾山烤了一整隻羊腿，把鎮上年過六十的老人全請來了。酒過三巡，艾山站起來，哼出了那第三段的調子。'], ['narr', '滿座的老人先是一愣。坐在角落的一位老婆婆，顫巍巍地跟著唱了起來——'],
          [NPCQ('老婆婆'), '「桃溪水，三孔橋，橋下的阿妹洗衣裳……」這是我們桃溪的採菱歌呀！後生，你是從哪兒學來的？'],
          [NPCQ('老婆婆'), '等等……三十多年前，橋頭葉家有個閨女叫阿蓁，跟著一支過路的駝隊走了。她娘哭了半年。那閨女唱採菱歌，是全鎮最好聽的。'],
          ['aishan', '阿蓁……蓁。'], ['narr', '艾山手裡的鐵籤掉在了炭火裡。他走過駝道上所有的城，最後停下腳步的這個小鎮——是母親的故鄉。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '橋頭的那戶人家', aff: 80,
        lines: [['narr', '橋頭的葉家只剩下一座空院子，和院裡一棵老桃樹。鄰人說，葉家老太太十年前過世了，臨終前還在念叨遠嫁的女兒。'], ['aishan', '我來晚了十年。'],
          ['narr', '艾山在院子裡站了很久。然後，他對著那棵老桃樹，把母親的歌從頭到尾唱了一遍——三段，一句不少。第三段的詞，是老婆婆一句一句教他的。'],
          ['aishan', '母親說，迷路的時候唱這首歌，駱駝就會帶你回家。'], ['aishan', '我以為她說的家是沙漠。原來她一直在教我回她的家。'],
          ['aishan', '少掌櫃，駱駝沒有騙人。我到家了。'],
          ['narr', '後來，艾山用沙海的孜然烤了桃溪的鮮魚。鎮上的人都說味道很怪，可是盤子全空了。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80, items: { cumin: 4, lamb: 2 } } },
    ],
    backstory: [
      '三十多年前，桃溪鎮橋頭葉家的女兒阿蓁，愛上了一個隨駝隊路過的沙海廚子，跟著駝鈴走了，再也沒有回來。',
      '她在沙漠邊的綠洲生下艾山，教他烤肉、認香料，也教他一首歌。前兩段是丈夫的話，第三段是桃溪的採菱歌——那一段，她只在想家的時候唱。',
      '艾山十歲那年，阿蓁病逝，留給他一只香料袋。袋子的夾層裡縫著一枚刻了「蓁」字的桃木牌，和一座三孔橋。',
      '艾山跟著駝隊走了二十年，在桃溪鎮弄丟了香料袋，為了找它而留下。他一直以為那是巧合。直到他在鎮上的老人面前，哼出了那第三段歌。',
    ],
  },
  // ---------- 白芷 ----------
  baizhi: {
    title: '師父的藥箱', teaser: '白芷的藥箱最底下那一格，從來不打開。',
    start: { aff: 40 },
    steps: [
      { hint: '藥箱最底下的那一格', aff: 40,
        lines: [['narr', '白芷整理藥箱，最底下那一格用麻繩捆著。你多看了一眼，她的手頓住了。'], ['baizhi', '那一格是師父的。裡面是他的針包。我沒資格用。'],
          ['baizhi', '鬧瘟疫那年，藥不夠了。師父讓我翻山去鄰縣求藥，說三天就回。'],
          ['baizhi', '山路被大雨沖斷，我走了七天。回來的時候，村口已經掛了白幡。'], ['baizhi', '我是大夫。我揹著一整箱的藥，站在師父的墳前。……那種滋味，你不會想知道的。']],
        reward: { aff: 3 } },
      { hint: '鎮上有人病了，她卻遲遲不下針', aff: 55, need: { item: { dates: 3, ginseng: 1 } },
        lines: [['narr', '鎮東的孩子高燒抽搐，孩子的娘抱著人衝進客棧。白芷把了脈，臉色發白。'], ['baizhi', '急驚風……要下針。可是我的針法是半吊子，師父只教到一半。'],
          ['player', '那就用師父的針。'], ['baizhi', '我說了我沒資格——'], ['player', '白芷。妳遲了七天，可是這一次，妳人就在這裡。'],
          ['narr', '白芷咬著牙，解開了麻繩。針包攤開，九根銀針整整齊齊。她的手抖了一下，然後穩住了。'],
          ['narr', '三針下去，孩子「哇」地哭出聲來。白芷靠著牆滑坐在地上，半天說不出話。'],
          ['narr', '你燉了兩碗參棗湯，一碗給孩子，一碗塞進白芷手裡。她捧著喝完，才站得起來。']],
        reward: { aff: 4, rep: 40 } },
      { hint: '針包的夾層裡，有一張紙', aff: 70,
        lines: [['narr', '白芷清洗銀針的時候，在針包的夾層裡摸到一張摺得很小的紙。是她師父的字，歪歪斜斜，顯然是病中寫的。'], ['baizhi', '「芷兒：為師算過了，鄰縣的藥就算三天送到，也救不了這一村。為師支妳走，是因為妳若留下，必定守著病人不肯退，一同搭進去。」'],
          ['baizhi', '「為師教了妳十二年，只怕一件事：妳把醫不好的人，都算成自己的債。大夫不是神仙。醫得了的醫，醫不了的，陪他一程，也是醫。」'],
          ['baizhi', '「針包給妳。往後妳的手，就是為師的手。」'],
          ['baizhi', '……他是故意的。他從一開始就知道我趕不回來。'], ['baizhi', '這個老頭子……到最後一刻還在替我開方子。'],
          ['narr', '白芷把那張紙貼在心口，哭得像個孩子。你第一次看見她哭。']],
        reward: { aff: 5 } },
      { hint: '她想寫一本書', aff: 82, need: { item: { lingzhi: 1 } },
        lines: [['narr', '白芷把師父的針包掛回了腰間。這一次，沒有再捆麻繩。'], ['baizhi', '我想通了。這些年我到處走，說是行醫，其實是逃。哪裡都不敢久留，怕又有誰是我來不及救的。'],
          ['baizhi', '可是師父說，醫不了的，陪他一程也是醫。那得留下來，才陪得了。'],
          ['baizhi', '我要寫一本書，叫《灶邊方》。不寫名貴的藥，只寫尋常人家灶房裡就有的：薑、棗、蘿蔔、小米。請不起大夫的人，自己也能照著煮。'],
          ['narr', '那晚她寫到三更。你泡了一壺靈芝茶，擱在她的硯台旁邊。'], ['baizhi', '……靈芝太貴，書裡不寫這個。這壺我收下。'],
          ['baizhi', '第一個方子，就寫你們客棧的參棗湯。還有，那天你說的那句話，我也記下了。寫在哪一頁，不告訴你。'],
          ['narr', '《灶邊方》的第一頁寫著：「師 陳守拙 口授，弟子白芷 錄於雲來客棧」。']],
        reward: { attr: ['cook', 3], aff: 5, rep: 90, potions: { pill: 2 } } },
    ],
    backstory: [
      '白芷是個棄嬰，被鄉下大夫陳守拙撿回藥鋪（鎮上人都叫他陳老拐），用一味藥材給她取了名。她三歲認藥，七歲抓方，十二歲就能替師父出診。',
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
          ['moyu', '八年前，大雪封山。鎮上有人來敲門，說有個孩子在山裡走丟了。'], ['moyu', '我爹說，獵人認得山，獵人不去誰去。他去了。孩子找回來了。他沒有。'],
          ['moyu', '弓是後來在崖底找到的，弦斷了。……我沒有再上過弦。'], ['moyu', '鎮上的人，一次也沒有來過。所以我不下山。']],
        reward: { aff: 3 } },
      { hint: '每到下雪，都有人在山腳放東西', aff: 55, cond: () => State.season() === 3 || MateQuest.n('moyu') > 1 || G.day > 60,
        lines: [['narr', '墨羽帶你去看他山腳的舊屋。屋前的石頭上，擺著一罈封好的酒、一包鹽、一雙新納的棉鞋。'], ['moyu', '每年都有。我以為是過路的獵人換東西，可是從來沒有人留下要換的。'],
          ['moyu', '鞋的尺寸，每年都大一點。……剛好是我的腳。'], ['player', '墨羽，會不會是——'], ['moyu', '不知道。我不想知道。'],
          ['narr', '他嘴上這麼說，卻把那雙棉鞋拿起來，翻過來看了很久。鞋底納著一個小小的「安」字。']],
        reward: { aff: 4 } },
      { hint: '守一夜，看看是誰', aff: 68, need: { item: { wine: 2 } },
        lines: [['narr', '你溫了兩壺酒，陪墨羽在舊屋後守了一夜。酒喝完的時候，天也快亮了。一個年輕人提著包袱，一瘸一拐地走到石頭前。'], ['narr', '他放下東西，對著空屋深深鞠了一躬，轉身要走。'],
          ['moyu', '站住。'], [NPCQ('年輕人'), '……！墨、墨羽大哥。'],
          [NPCQ('年輕人'), '我叫安生。八年前在山裡走丟的那個孩子，就是我。我的腿是那時候凍壞的。'],
          [NPCQ('年輕人'), '墨大叔把我塞在樹洞裡，把他的皮襖裹在我身上，自己出去引開了狼。他說：「別怕，我兒子比你還小，一個人在家都不哭。」'],
          [NPCQ('年輕人'), '我每年都想敲門。可是我不敢。我活下來了，你卻沒了爹……我娘說，至少讓那孩子冬天有鞋穿。'],
          ['moyu', '……']],
        reward: { aff: 5 } },
      { hint: '弓弦', aff: 80,
        lines: [['narr', '墨羽好幾天沒有說話。然後，一個清早，他搓了一根新的牛筋弦。'], ['moyu', '我恨了八年。恨鎮上的人只會敲門，不會道謝。'],
          ['moyu', '可是他每年都來。瘸著腿，走十里雪路。'], ['moyu', '我爹最後說的話，是在誇我。……他到最後都覺得，我一個人也可以。'],
          ['narr', '他把新弦掛上那把烏黑的舊弓，慢慢拉滿。弓身「嗡」地一聲，像睡了很久的人伸了個懶腰。'],
          ['moyu', '少掌櫃。我請安生來客棧吃飯，可以嗎。……我來做，泥烤雞。'], ['narr', '那頓飯，兩個年輕人幾乎沒說話，只是把一整隻雞吃得乾乾淨淨。臨走的時候，墨羽把自己獵的一張狼皮塞進了安生懷裡。'],
          ['moyu', '腿不好的人，冬天要鋪厚一點。……明年，敲門。']],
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
          ['aniu', '……少掌櫃，俺老實說。俺二弟來信了，說鎮上的先生誇他是讀書的料，想去縣學。束脩一年要三兩銀子。'],
          ['aniu', '俺算過了，俺一頓少吃三碗，一個月能省下……呃，俺不會算。反正能省一點是一點。']],
        reward: { aff: 3 } },
      { hint: '他半夜還在碼頭扛貨', aff: 55,
        lines: [['narr', '半夜，你發現阿牛的鋪蓋是空的。循著燈火找到碼頭，他正一個人扛著夜船的貨，腳步都是飄的。'], ['player', '阿牛！你白天在客棧幹一天活，晚上還來扛貨？'],
          ['aniu', '少掌櫃……俺、俺沒耽誤客棧的活！俺就是想多掙幾個——'], ['narr', '話沒說完，他腿一軟，連人帶麻袋坐在了地上。'],
          ['shan', '臭小子！力氣是這麼使的嗎！人垮了，你弟的書誰供？'], ['aniu', '可是鐵山大哥……俺是大哥啊。俺爹走的時候，俺答應過，弟妹的事都是俺的事。'],
          ['aniu', '俺從來沒想過俺自己要什麼。俺只會扛東西。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '大家偷偷湊了一樣東西', aff: 68, need: { money: 300 },
        lines: [['narr', '你出了頭一份，夥計們你一把我一把地湊：阿蓮的私房錢，鐵山的酒錢，連青苗都捧來一把不知哪裡撿的銅板。'], ['narr', '錢袋放在阿牛面前。他愣愣地看著，嘴巴張了半天。'],
          ['aniu', '這、這俺不能收！俺娘說，不能拿別人的——'], ['lian', '不是「別人」的。是客棧的人，給客棧的人。'],
          ['shan', '算借你的！往後從你月俸裡慢慢扣。但有一條——飯給俺照五碗吃！'],
          ['narr', '阿牛抱著錢袋，「哇」的一聲哭了出來，哭得比他吃飯的聲音還響。'], ['aniu', '俺、俺一定還！俺這輩子都還不完也要還！']],
        reward: { aff: 6, rep: 40 } },
      { hint: '問問他：你自己想要什麼', aff: 80, need: { item: { flour: 3, veg: 2 } },
        lines: [['narr', '二弟進了縣學，阿牛又恢復了一頓五碗。一天打烊後，你照他頭一回來的樣子，下了一碗兩文錢的陽春麵給他。'],
          ['player', '弟妹的事都安頓了。那你自己呢，想要什麼？'], ['aniu', '俺？俺……俺沒想過。'],
          ['narr', '他捧著碗想了很久，臉慢慢紅了。'], ['aniu', '俺想……學煮這碗麵。'],
          ['aniu', '俺第一次來客棧那天，身上只有兩文錢。阿蓮姊給俺下了一碗麵，還偷偷多臥了一個蛋。俺這輩子沒吃過那麼好吃的東西。'],
          ['aniu', '俺想有一天，也能煮一碗那樣的麵，給跟俺那時候一樣的人吃。'],
          ['narr', '阿蓮手把手教了他三天。第一碗，鹹得發苦。第七碗，麵糊了。第二十碗端出來，湯清、麵韌、蔥花碧綠。'],
          ['lian', '……及格了。蛋要臥在麵底下，這樣客人吃到最後才會發現。'], ['aniu', '嘿嘿……俺會了！這是俺第一次，不是扛東西，是做東西！'],
          ['narr', '從那以後，每逢有衣衫破舊的人在客棧門口張望，阿牛就會默默下一碗麵端出去——麵底下，總臥著一個蛋。']],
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
    '以前在別的飯鋪洗碗，沒人問我會不會做菜。這裡的灶台，是少掌櫃讓給我的。',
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
    '書上說「治大國若烹小鮮」。在下看阿蓮姑娘煎魚，方知此言不虛——不可亂翻。',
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
    '俺年輕時候也想過娶媳婦。後來走鏢，就不敢想了——怕人家等門。',
    '酒是好東西。可是一個人喝，越喝越涼。',
    '俺娘說，吃飯的時候不許嘆氣。所以俺的氣，都留到喝酒的時候嘆。',
    { t: '這天熱得，俺想把井水整桶澆頭上。', season: 1 },
    { t: '入冬了，鏢路上最難熬的就是這時候。俺給大夥兒的門窗都糊了新紙。', season: 3 },
    { t: '過節嘛，酒管夠！小掌櫃，今天不許攔俺。', fest: true },
    { t: '下雨天，舊傷就犯酸。沒事，俺扛得住。', rain: true },
    { t: '小掌櫃，俺是個粗人，不會說話。就一句——你在的地方，俺就守著。', aff: [85, 100] },
  ],
  jiu: [
    '那桌書生盯著我看了半個時辰，菜都涼了。你該謝我，他們多點了兩壺茶暖手。',
    '人間的胭脂越做越好了。五百年前，只有紅的和更紅的。',
    '小掌櫃，你身上有灶火的味道。……別躲，是誇你。',
    '道士的符？呵，那個{小道姑|小道士}的符，我拿來當書籤。',
    '我見過三個朝代的月亮。老實說，還是今晚的最圓——因為酒好。',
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
    { t: '春日陽氣生發，正是修行的好時候。貧道決定——從明天開始。', season: 0 },
    { t: '中元前後陰氣重，少掌櫃夜裡少出門。要出門，把貧道帶上，貧道……站你後面。', season: 2 },
    { t: '天寒地凍，道袍不擋風。貧道在裡頭多穿了兩件，師父看不見。', season: 3 },
    { t: '過節要祭祖，貧道替客棧寫了疏文。字……比符端正些。', fest: true },
    { t: '少掌櫃，貧道昨夜卜了一卦，問姻緣。卦象說「近在眼前」。……貧道道行淺，不知準不準。', aff: [85, 100] },
  ],
  jinling: [
    '今天的火候差了半息。……沒人吃得出來？我吃得出來！',
    '哼，阿蓮的湯是不錯。我只是剛好路過灶台，剛好喝了三碗。',
    '金鼎樓的碗是官窯的。這裡的碗缺了口——可是缺口的那只，盛的飯好像比較香。奇怪。',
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
    { t: '過節的點心要做一百二十個。你來幫忙包——包醜的自己吃。', fest: true },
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
    '我的藥方字太醜，藥鋪掌櫃說像鬼畫符。玄塵聽了很高興，說總算有人跟他一樣。',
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
  wanderer: ['刀口上舔血的日子過久了，聞到飯香都覺得不真實。', '掌櫃的，你們那位擦桌子的大漢，下盤很穩，是練家子吧。', '江湖上的客棧十間有九間是黑店。你這間，是第十間。', '這把劍跟了我十年，今晚頭一回離手——擱在你們櫃檯，我放心。', '我欠過一個人一頓飯，找了他三年。找到的時候，墳頭草都高了。', '夜裡若聽見屋頂有腳步聲，不必慌，多半是同道路過。', '好酒。趕明日的路，夠了。'],
  taoist: ['貧道觀此地，後院有一股生氣，三百年不散，奇哉。', '修行之人餐風飲露……不過貴店的素麵，偶爾破例無妨。', '掌櫃可信命？貧道不信。貧道只信吃飽了才有力氣改命。', '貴店門口那道符畫得歪歪扭扭，卻真有靈。畫符的人，心是正的。', '山中無甲子。貧道下山才知道，米價又漲了。', '夜半子時，莫照鏡子。……說笑的，早些安歇。', '近來東南方妖氣浮動，掌櫃的夜裡出門，多帶個人。'],
  merchant: ['這一趟的貨壓了我半副身家，夜裡總睡不踏實。你們的安神茶不錯。', '掌櫃的，我走南闖北，看店先看茅房。你們這兒乾淨，生意差不了。', '京城現在時興吃辣，你們可以多備些川味。', '做買賣的人，最想吃的反而是一碗不要錢的家常飯。可惜回不去。', '你那帳房先生的算盤打得真利索，借我用三天，我出雙倍工錢？……說笑、說笑。', '上回在別的客棧丟了一匹綢。你這兒的夥計，眼神都正。', '路上聽說有支沙海駝隊要來，香料的價怕是要跌。'],
  lady: ['窗外那棵桃樹真好看。開花的時候，一定更美吧。', '我是偷偷跑出來的……掌櫃的可別告訴別人。', '你們的廚娘手真巧，那朵蘿蔔雕的花，我都捨不得吃。', '家裡給我說了一門親，我連那人的面都沒見過。……不說了，這甜湯真好喝。', '夜裡有點怕，可以把走廊的燈留著嗎？', '我想學做菜。在家裡，他們連灶房都不讓我進。', '這裡的月亮，跟我家後花園的是同一個呢。'],
  official: ['本官一路行來，問民間疾苦，聽到最多的是一個「餓」字。', '你們這兒的米是今年的新米。看來桃溪鎮收成不差。', '衙門的公文堆積如山，倒不如在貴店聽一夜雨。', '那位捕快行止有度，是個難得的公門中人。', '本官為官二十載，赴過無數的宴。最難忘的，還是老母親煮的一碗麵。', '貴店收留的夥計，各有來歷吧？掌櫃放心，本官只吃飯，不問案。', '此地民風淳厚。回京之後，本官自會如實上奏。'],
  critic: ['這道湯，火候過了半刻。不過……罷了，瑕不掩瑜。', '老夫年輕時也想當廚子，可惜舌頭太刁，手太笨。', '天下的館子，老夫只記兩種：想再來的，和不想再提的。', '好廚子做菜，是做給人吃的；匠人做菜，是做給自己看的。', '你們那位廚娘的刀工有來歷。老夫不問，但老夫吃得出來。', '盤子邊上的油星，擦了。很好，講究就在這些地方。', '老夫寫食評三十年，得罪的人能坐滿你這大堂。'],
  immortal: ['這棵桃樹下埋著一個很老的願望。它還在，很好。', '小友，你灶裡的火，比許多洞府的丹爐還旺。', '我上回路過此地，這裡還是個賣麵的草棚子。……是多久以前了？', '成仙之後，舌頭就鈍了。難得在你這兒，又嚐出了鹹淡。', '屋樑上有位老朋友的氣息。替我向那位八條尾巴的問聲好。', '凡人總求長生。可我見過的長生之人，都羨慕你們一頓飯的工夫。', '今夜的星象有些亂。天門那邊，怕是又不安分了。'],
  traveler: ['我的家鄉在很北的地方，這時節已經下雪了。', '一路上遇到的客棧，有的只給冷飯。你這兒連洗腳水都是熱的。', '我在找一個人。找到了，就回家。', '鞋底磨穿了，你們鎮上哪裡有修鞋的？', '出門在外才知道，家裡那口破鍋有多好。', '你們的夥計笑起來，不像是裝的。這很難得。', '明天又要趕路了。下回路過，還住你這兒。'],
});

// 住客台詞：交談前確保追加的台詞已併入（無頭測試也適用）
(function () {
  if (typeof State === 'undefined' || !State.lodgerTalk) return;
  const lt0 = State.lodgerTalk;
  State.lodgerTalk = function () { MateQuest.mergeChat(); return lt0.apply(this, arguments); };
})();
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(MATE_QUESTS);
