// ============================================================
//  v33：帶誰出門——夥伴選擇視窗改版
//  ・上方一列：這趟的隊伍（頭像＋體力條、空位）與綜合體力
//  ・補血、戰法、縮地符、藥品、少掌櫃技能收進「出發設定」
//  ・夥伴卡只留：頭像、名字、等級、體力、三項戰鬥數值、主要技能
//  原本的 data-act／op（pick、healAt、warp、tactic、pskills）與出發、返回照用
// ============================================================
const P33 = {
  open: false,          // 「出發設定」展開與否（重畫時保留）
  SLEEP_BLOCK: false,   // 睡著的夥伴：目前規則照樣能帶，只標「睡了」；改成 true 就不能選
  asleep(id) { return typeof Life !== 'undefined' && Life.asleep ? !!Life.asleep(id) : false; },
  // 能不能被選上（跟原本一樣：體力 15 以上）
  ok(id) { return G.companions[id].stamina >= 15 && !(P33.SLEEP_BLOCK && P33.asleep(id)); },
  // 主要技能：先挑學會的主動技，再來學會的任何一招
  mainSkill(id) {
    const L = typeof Skills !== 'undefined' ? Skills.list(id) || [] : [];
    const ok = L.filter(s => Skills.ok(id, s));
    return ok.find(s => s.kind === 'active') || ok[0] || null;
  },
  // 卡片提示：全部技能
  skillTip(id) {
    const L = typeof Skills !== 'undefined' ? Skills.list(id) || [] : [];
    return L.map(s => `${s.name}${Skills.ok(id, s) ? '' : '（未學會）'}：${String(s.desc || '').replace(/<[^>]*>/g, '')}`).join('\n');
  },
  // 武力／靈力／防禦（含兵器、飾品、防具）
  stats(id) {
    if (typeof Martial === 'undefined' || typeof CB === 'undefined') return '';
    const e = Martial.eff999 ? Martial.eff999(id) : State.cb(id), m = Martial.mainStat ? Martial.mainStat(id) : 'wu';
    const S = { wu: '武', ling: '靈', def: '防' };
    return Object.keys(S).map(k => `<span class="${k === m ? 'main' : ''}" title="${CB[k]}">${S[k]} <b>${Math.round(e[k] || 0)}</b></span>`).join('');
  },
  // 夥伴任務正好要來這裡
  quest(id, areaId) {
    if (typeof MQTask === 'undefined' || !MQTask.live || !MQTask.live(id)) return '';
    const t = MQTask.cur(id);
    if (!t || !((t.type === 'area' || t.type === 'visit') && t.area === areaId) && !(t.type === 'hunt' && !t.tag)) return '';
    return `<i class="p33-q" title="${U.esc(MQTask.goal(id, t))}">任務</i>`;
  },
  // 地點的風土、舊地重遊：只留【名稱】與效果，全文放提示
  notes(a) {
    const out = [];
    String(a.desc || '').replace(/<span class="climate">([\s\S]*?)<\/span>/g, (m, t) => {
      const plain = t.replace(/<[^>]*>/g, '').trim();
      const nm = plain.match(/^【[^】]*】/), fx = plain.match(/（([^（）]*)）$/);
      out.push(`<span class="p33-note" title="${U.esc(plain)}">${nm ? nm[0] : plain}${fx && fx[1] ? fx[1] : ''}</span>`);
      return m;
    });
    return out.length ? `<div class="p33-notes">${out.join('')}</div>` : '';
  },
  sumText() {
    const potN = POTION_ORDER.reduce((s, k) => s + (G.potions[k] || 0), 0);
    const tac = TACTICS[G.tactic] ? G.tactic : 'balanced';
    const w = Explore.sel && Explore.sel.warp;
    return `補血 ${Math.round((G.healAt || 0.5) * 100)}%・${TACTICS[tac].name}・藥品 ${potN}${w ? `・直達第 ${w + 1} 層` : ''}`;
  },
  // 換戰法時原本只改按鈕，不重畫：摘要也跟著改
  syncSum() {
    if (typeof document === 'undefined') return;
    const el = document.querySelector('#modal .p33 .p33-sum');
    if (el) el.textContent = P33.sumText();
  },
};

if (typeof Explore !== 'undefined') {
  Explore.openMates = function (areaId) {
    const a = DUNGEONS[areaId];
    const f0 = a.floors[0];
    const max = Explore.maxMates();
    if (!Explore.sel || Explore.sel.area !== areaId) Explore.sel = { area: areaId, ids: (Explore.sel && Explore.sel.ids) || [] };
    const ids = State.joined().filter(id => id !== 'player' && State.available(id));
    Explore.sel.ids = Explore.sel.ids.filter(id => ids.includes(id) && P33.ok(id)).slice(0, max);
    const sel = Explore.sel.ids;
    const party = ['player', ...sel];
    const pool = Math.round(party.reduce((s, id) => s + G.companions[id].stamina, 0));
    // v17：縮地符——直達這張地圖去過的樓層
    const wf = typeof Warp !== 'undefined' ? Warp.floors(areaId) : [];
    if (!wf.includes(Explore.sel.warp) || !Warp.check(areaId, Explore.sel.warp, party).ok) Explore.sel.warp = 0;
    const warpTo = Explore.sel.warp;
    const low = pool <= Explore.moveCost(a.floors[warpTo] || f0, { party }) + 2;
    const name = (id) => U.esc(State.name(id));
    const sex = (id) => typeof Sex33 !== 'undefined' ? Sex33.tag(id) : '';
    const staBar = (id) => { const c = G.companions[id], mx = Math.max(1, State.maxSta(id)); return UI.bar(c.stamina, mx, c.stamina / mx < 0.4 ? 'red' : 'green'); };

    // —— 隊伍列：少掌櫃＋同行的人＋空位 ——
    const slot = (id) => {
      const st = Math.round(G.companions[id].stamina);
      const inner = `<img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt="">${staBar(id)}`;
      return id === 'player'
        ? `<span class="p33-slot me" title="${name(id)}・體力 ${st}">${inner}</span>`
        : `<button class="p33-slot" data-act="ex" data-op="pick" data-who="${id}" title="${name(id)}・體力 ${st}（取消同行）">${inner}<i class="p33-x">×</i></button>`;
    };
    const empty = '<span class="p33-slot empty"><i></i></span>'.repeat(Math.max(0, max - sel.length));
    const team = `<div class="p33-team"><div class="p33-slots">${party.map(slot).join('')}${empty}</div>
      <div class="p33-pool ${low ? 'low' : ''}">體力合計 <b>${pool}</b>${low ? '<small>體力不足</small>' : ''}</div></div>`;

    // —— 出發設定 ——
    const tac = TACTICS[G.tactic] ? G.tactic : 'balanced';
    const heal = HEAL_AT_OPTS.map(v => `<button class="fchip ${G.healAt === v ? 'on' : ''}" data-act="ex" data-op="healAt" data-v="${v}" title="有人的戰鬥體力低於 ${Math.round(v * 100)}% 時自動補血">${Math.round(v * 100)}%</button>`).join('');
    const tacs = TACTIC_ORDER.map(k => `<button class="fchip ${tac === k ? 'on' : ''}" data-act="ex" data-op="tactic" data-v="${k}" title="${U.esc(TACTICS[k].desc)}">${TACTICS[k].name}</button>`).join('');
    const pots = POTION_ORDER.filter(k => G.potions[k]).map(k => `${POTIONS[k].name}×${G.potions[k]}`).join('、');
    const warpRow = wf.length && typeof Warp49 !== 'undefined' ? Warp49.rowHTML(areaId, warpTo) : wf.length ? `<div class="p33-row"><span class="p33-k" ${Warp.n() ? '' : 'title="行商、妖物掉落、踢館與包場的獎品可以拿到"'}>${WARP.name}<small>×${Warp.n()}</small></span><span class="p33-v">
      <button class="fchip ${warpTo ? '' : 'on'}" data-act="ex" data-op="warp" data-v="0">從第 1 層</button>${wf.map(i => { const c = Warp.check(areaId, i, party); return `<button class="fchip ${warpTo === i ? 'on' : ''}" data-act="ex" data-op="warp" data-v="${i}" ${c.ok ? '' : `disabled title="${U.esc(c.why || '')}"`}>直達第 ${i + 1} 層</button>`; }).join('')}</span></div>` : '';
    const set = `<details class="p33-set" ${P33.open ? 'open' : ''}><summary><b>出發設定</b><span class="p33-sum">${P33.sumText()}</span></summary><div class="p33-rows">
      <div class="p33-row"><span class="p33-k">自動補血</span><span class="p33-v">${heal}</span></div>
      <div class="p33-row"><span class="p33-k">戰法</span><span class="p33-v">${tacs}</span></div>
      <div class="p33-row p33-d ex-tac-desc">${TACTICS[tac].desc}</div>
      ${warpRow}
      <div class="p33-row"><span class="p33-k">藥品</span><span class="p33-v ${pots ? '' : 'p33-none'}" ${pots ? '' : 'title="可到「採買」的藥鋪購買"'}>${pots || '沒有'}</span></div>
      <div class="p33-row"><span class="p33-k">少掌櫃</span><span class="p33-v">${Skills.short('player')}<button class="job sk-sw" data-act="pskills" data-back="mates">切換技能</button></span></div>
    </div></details>`;

    // —— 夥伴卡 ——
    const card = (id) => {
      const c = G.companions[id];
      const on = sel.includes(id);
      const tired = c.stamina < 15, zz = P33.asleep(id);
      const full = !on && max > 1 && sel.length >= max;   // 帶滿了：先取消一位（只能帶一位時，點了直接換人）
      const off = tired || (zz && P33.SLEEP_BLOCK) || full;
      const st = on ? '<i class="p33-st on">同行</i>' : tired ? '<i class="p33-st bad">累了</i>' : zz && P33.SLEEP_BLOCK ? '<i class="p33-st zz">睡了</i>' : full ? '<i class="p33-st">已滿</i>' : '';
      const sk = P33.mainSkill(id), tip = P33.skillTip(id);
      return `<button class="p33-card ex-mate ${on ? 'on' : ''} ${off ? 'off' : ''} ${full && !tired ? 'full' : ''}" data-act="ex" data-op="pick" data-who="${id}" ${off ? 'disabled' : ''} ${tip ? `title="${U.esc(tip)}"` : ''}>
        <img class="pt" src="${portraitURL(LOOKS[id], 4)}" alt="">
        <span class="p33-info">
          <span class="p33-l1"><b>${name(id)}</b>${sex(id)}<span class="lv">Lv ${State.lv(id)}</span>${P33.quest(id, areaId)}${st}</span>
          <span class="p33-sta"><em>體力</em>${staBar(id)}<small>${Math.round(c.stamina)}</small></span>
          ${typeof HP48 !== 'undefined' ? `<span class="p33-sta p48-hp"><em>戰鬥體力</em><small>${HP48.start(id) < HP48.max(id) ? `<b class="red">${HP48.start(id)}</b>/${HP48.max(id)}` : HP48.max(id)}</small></span>` : ''}
          <span class="p33-cb">${P33.stats(id)}</span>
          ${sk ? `<span class="p33-sk ${sk.kind}">${typeof SKI47 !== 'undefined' ? SKI47.img(sk, id, 18) : (sk.kind === 'active' ? '⚔' : '◆')} ${sk.name}</span>` : ''}
        </span></button>`;
    };

    // 重畫同一個視窗時：不重播彈出動畫、保留捲動位置
    const again = typeof document !== 'undefined' && !!document.querySelector('#modal.show .p33');
    const body0 = again ? document.querySelector('#modal .modal-body') : null;
    const top = body0 ? body0.scrollTop : 0;
    UI.modal(`<h2>帶誰去${a.name}？</h2>
      <div class="p33">${P33.notes(a)}${team}${set}
      <div class="p33-list">${ids.map(card).join('') || '<p class="hint">沒有能同行的夥伴</p>'}</div></div>`,
      [{ text: '返回', fn: () => Explore.openAreas() }, { text: `出發 ▶（${sel.length ? sel.map(id => State.name(id)).join('、') : '獨自'}${warpTo ? `・直達第 ${warpTo + 1} 層` : ''}）`, cls: 'primary', disabled: low, fn: () => Explore.begin(areaId, sel, warpTo) }],
      { wide: true, cls: 'p33-box' + (again ? ' p33-again' : '') });
    if (typeof document === 'undefined') return;
    const body = document.querySelector('#modal .modal-body');
    if (body && again) body.scrollTop = top;
    const d = document.querySelector('#modal .p33-set');
    if (d) d.addEventListener('toggle', () => { P33.open = d.open; });
  };

  // 換戰法：同步「出發設定」的摘要
  const act0 = Explore.act;
  Explore.act = function (op) {
    const out = act0.apply(this, arguments);
    if (op === 'tactic') P33.syncSum();
    return out;
  };
}
