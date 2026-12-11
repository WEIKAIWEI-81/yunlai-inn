// ============================================================
//  v32：介面整理
//  ・夥計卡：左（頭像・品級・武器／防具／飾品）中（經營・戰鬥能力）右（好感・技能）下（職位）
//  ・夜晚卡：頭像＋裝備｜能力值｜技能；「愛吃」放在「請吃飯」旁
//  ・專屬道具改成飾品的一種：只有本人能戴，戴上時技能效果多算一級
// ============================================================
const SIG_TRINKET_BOOST = 1;   // 戴上本人的專屬飾品：技能效果 +1 級（可以超過 Lv5）

const Card32 = {
  gears(id, one) {
    if (typeof Martial === 'undefined') return '';
    const w = Martial.gearOf(id), a = typeof Armor !== 'undefined' ? Armor.of(id) : null, t = Martial.accOf(id);
    if (one) return `<button class="c32-eq" data-act="gear32" data-id="${id}" data-tab="weapon">裝備</button>`;
    const b = (tab, lab, d) => `<button class="c32-gear ${d ? 'on' : ''}" data-act="gear32" data-id="${id}" data-tab="${tab}"><i>${lab}</i><span>${d ? U.esc(d.name) : '－'}</span></button>`;
    return `<div class="c32-gears">${b('weapon', '武器', w)}${b('armor', '防具', a)}${b('trinket', '飾品', t)}</div>`;
  },
  fight(id) {
    if (typeof Martial === 'undefined' || !Martial.html) return '';
    return Martial.html(id).replace(/<button class="wpn-btn"[\s\S]*?<\/button>/g, '').replace(/<i class="cb-tag">[^<]*<\/i>/, '');
  },
  // 夜晚卡用：經營、戰鬥各一行數字
  stats(id) {
    const c = G.companions[id];
    const biz = Object.keys(ATTRS).map(k => `<span>${ATTRS[k]} <b>${Caps.disp(c.attr[k])}</b></span>`).join('');
    return `<div class="c32-sline"><i>經營</i>${biz}</div><div class="c32-sline fight">${Card32.fight(id)}</div>`;
  },
  skills(id) {
    const L = Skills.list(id);
    const btn = (s, i) => {
      const ok = Skills.ok(id, s), lv = ok && typeof Soul !== 'undefined' ? Soul.lv(id, s.name) : 0;
      return `<button class="c32-sk ${ok ? '' : 'lock'} ${s.kind}" data-act="sk32" data-id="${id}" data-i="${i}">${ok ? '' : '<i class="c32-lock">鎖</i>'}<b>${U.esc(s.name)}</b>${lv ? `<small>Lv${lv}${Card32.boost(id) ? '<em>+1</em>' : ''}</small>` : ''}</button>`;
    };
    const sw = id === 'player' ? '<button class="c32-sk sw" data-act="pskills">切換技能</button>' : '';
    return `<div class="c32-sks">${L.map(btn).join('')}${sw}</div>`;
  },
  boost(id) { return typeof SigT !== 'undefined' && SigT.on(id) ? SIG_TRINKET_BOOST : 0; },
  skillModal(id, i) {
    const s = Skills.list(id)[i]; if (!s) return;
    const ok = Skills.ok(id, s);
    const lv = ok && typeof Soul !== 'undefined' ? Soul.lv(id, s.name) : 0;
    const up = ok && typeof Soul !== 'undefined' ? Soul.btn(id, s) : '';
    const why = ok ? '' : `<p class="red">${U.esc(Skills.reqText(s))}</p>`;
    const bo = Card32.boost(id) ? `<p class="g">戴著專屬飾品：效果多算一級</p>` : '';
    UI.modal(`<div class="c32-skm"><h2>${typeof SKI47 !== 'undefined' ? SKI47.img(s, id, 44, 'ski47-h') : ''}${U.esc(s.name)} <small>${typeof SKI47 !== 'undefined' ? SKI47.label(s, id).split('・')[0] + '・' : ''}${s.kind === 'active' ? '主動' : '被動'}${lv ? `・Lv${lv}` : ''}</small></h2>
      <p>${s.desc || ''}</p>${why}${bo}<div class="c32-skm-up">${up}</div></div>`, [{ text: '關閉', cls: 'primary' }]);
  },
  staff(id, attrs, jobs) {
    const c = G.companions[id], def = COMPANIONS[id], isP = id === 'player';
    const tired = Ops.fatigue(id) < 1 ? `<small class="red">　手腳慢 ${Math.round((1 - Ops.fatigue(id)) * 100)}%</small>` : '';
    const mq = !isP && typeof MateQuest !== 'undefined' ? MateQuest.btnHTML(id) : '';
    return `<div class="ccard c32">
      <div class="c32-head"><b>${U.esc(State.name(id))}</b><span class="lv">Lv ${State.lv(id)}</span><small>${def.title}</small>${UI.relTag(id)}</div>
      <div class="c32-l">${Ops.pt(id, 5)}${typeof Roster !== 'undefined' ? Roster.badge(id) : ''}${Card32.gears(id)}</div>
      <div class="c32-m">
        ${G.away && G.away[id] > G.day ? `<div class="away">暫時離開客棧（${G.away[id] - G.day} 天後回來）</div>` : ''}
        <div class="stam">體力 ${UI.bar(c.stamina, State.maxSta(id), Ops.staPct(id) < 0.4 ? 'red' : 'green')} ${Math.round(c.stamina)}<small>/${State.maxSta(id)}</small>${tired}</div>
        <div class="c32-box"><i>經營</i><div class="attrs">${attrs}</div><div class="likes">拿手：${UI.specChips(id)}${def.farmer ? '<small class="g">　農活專家</small>' : ''}</div></div>
        <div class="c32-box"><i>戰鬥</i>${Card32.fight(id)}</div>
      </div>
      <div class="c32-r">${isP ? '' : `<div class="c32-aff">${UI.hearts(c.aff, c.affx || 0)}</div>`}${Card32.skills(id)}${mq}</div>
      <div class="c32-j">${jobs}</div>
    </div>`;
  },
  night(id) {
    const c = G.companions[id], def = COMPANIONS[id], isP = id === 'player';
    const away = !State.available(id);
    const zz = !isP && !away && typeof Life !== 'undefined' ? Life.asleep(id) : false;
    const canAct = isP ? !State.nightOver() : State.mateOK(id);
    const maxed = State.lv(id) >= State.maxLv();
    const likes = !isP && def.likes.length ? `<span class="c32-likes">${def.likes.map(t => UI.tagChip(t)).join('')}</span>` : '';
    const sleepTag = !isP && typeof Life !== 'undefined' ? Life.tag(id) : '';
    const btns = away ? '<div class="away">外出中</div>' : `<div class="jobs">
      ${isP ? '' : `<button class="job" data-act="chat" data-id="${id}" ${!canAct || zz ? 'disabled' : ''}>閒聊</button>
      <span class="c32-treat"><button class="job" data-act="treat" data-id="${id}" ${!canAct || zz ? 'disabled' : ''}>請吃飯</button>${likes}</span>`}
      <button class="job" data-act="train" data-id="${id}" ${!canAct || c.stamina < 12 || zz ? 'disabled' : ''}>${isP ? '自修' : '切磋指點'}</button></div>`;
    return `<div class="ccard night c32n ${away ? 'away-card' : ''} ${zz ? 'asleep' : ''}">
      <div class="c32-l">${Ops.pt(id, 5)}${Card32.gears(id, true)}</div>
      <div class="c32-m">
        <div class="cc-head"><b>${U.esc(State.name(id))}</b><span class="lv">Lv ${State.lv(id)}</span><small>${def.title}</small>${UI.relTag(id)}${isP ? '' : UI.hearts(c.aff, c.affx || 0)}${sleepTag}</div>
        <div class="stam">體力 ${UI.bar(c.stamina, State.maxSta(id), c.stamina < 40 ? 'red' : 'green')} ${Math.round(c.stamina)}<small>/${State.maxSta(id)}</small>　經驗 ${UI.bar(maxed ? 1 : (c.exp || 0), maxed ? 1 : State.lvNeed(State.lv(id)), 'gold')}</div>
        <div class="c32-box"><i>能力值</i>${Card32.stats(id)}</div>
        <div class="c32-box"><i>技能</i>${Card32.skills(id)}${!isP && typeof MateQuest !== 'undefined' ? MateQuest.btnHTML(id) : ''}</div>
        ${btns}
      </div></div>`;
  },
};

// ---------- 專屬道具 → 專屬飾品 ----------
const SigT = {
  key(id) { return 'sig_' + id; },
  owned(id) { return !!(typeof G !== 'undefined' && G && G.sig && G.sig[id]); },
  on(id) { const c = typeof G !== 'undefined' && G && G.companions[id]; return !!(c && c.acc === SigT.key(id) && SigT.owned(id)); },
  // 存檔整理：有專屬道具 → 背包裡剛好一件對應的飾品
  fix(g) {
    if (!g) return;
    g.trinkets = (g.trinkets || []).filter(t => !/^sig_/.test(t));
    for (const id in (g.sig || {})) if (g.sig[id] && SIGNATURE[id]) g.trinkets.push(SigT.key(id));
    for (const id in (g.companions || {})) {
      const c = g.companions[id];
      if (c && c.acc && /^sig_/.test(c.acc) && (c.acc !== SigT.key(id) || !(g.sig && g.sig[id]))) delete c.acc;
    }
  },
};
(function () {
  if (typeof SIGNATURE === 'undefined' || typeof TRINKETS === 'undefined' || typeof Sig === 'undefined') return;
  for (const id in SIGNATURE) {
    const d = SIGNATURE[id];
    TRINKETS[SigT.key(id)] = { id: SigT.key(id), name: d.name, tier: d.tier, only: [id], sig: id, lore: d.lore };
  }
  // 能力只在本人戴著時生效（v26 的掛鉤都用 Sig.has 判斷）
  const own0 = Sig.has;
  Sig.owned = function (id) { return own0.apply(this, arguments); };
  Sig.has = function (id) { return own0.apply(this, arguments) && SigT.on(id); };
  Sig.rowHTML = function () { return ''; };
  const give0 = Sig.give;
  Sig.give = function (id, quiet) {
    const nm = give0.apply(this, arguments);
    if (nm && G) {
      SigT.fix(G);
      const c = G.companions[id];
      if (c && !c.acc) c.acc = SigT.key(id);
    }
    return nm;
  };
  // 飾品的文字
  const st0 = Gear.statText;
  Gear.statText = function (t) {
    if (t && t.sig) return `${Sig.statText(SIGNATURE[t.sig])}・技能效果 +${SIG_TRINKET_BOOST} 級（${State.name(t.sig)}專屬）`;
    return st0.apply(this, arguments);
  };
  const ic0 = Gear.icon;
  Gear.icon = function (t) { return t && t.sig && typeof ItemIcon !== 'undefined' ? ItemIcon.img('sig:' + t.sig, 22) : ic0.apply(this, arguments); };
  // 只有本人能戴
  const eq0 = Gear.equip;
  Gear.equip = function (id, t) { const d = TRINKETS[t]; if (d && d.only && !d.only.includes(id)) return false; return eq0.apply(this, arguments); };
  const gm0 = Gear.modal;
  Gear.modal = function (id) {
    const L = G.trinkets;
    G.trinkets = (L || []).filter(t => !TRINKETS[t] || !TRINKETS[t].only || TRINKETS[t].only.includes(id));
    try { return gm0.apply(this, arguments); } finally { G.trinkets = L; }
  };
  // 技能效果多算一級
  if (typeof Soul !== 'undefined') {
    const v0 = Soul.view;
    Soul.view = function (id, s) {
      if (!s || !SigT.on(id)) return v0.apply(this, arguments);
      const L = Soul.lv(id, s.name) + SIG_TRINKET_BOOST;
      const box = Soul._c['#' + id] || (Soul._c['#' + id] = {});
      const hit = box[s.name];
      if (hit && hit.L === L && hit.base === s) return hit.obj;
      const obj = Soul.scale(s, L);
      box[s.name] = { L, base: s, obj };
      return obj;
    };
  }
  // 存檔、周目
  const mg0 = State.migrate;
  if (mg0) State.migrate = function (g) {
    const out = mg0.apply(this, arguments), gg = g || G;
    SigT.fix(gg);
    if (gg && !gg.v32sig) {   // 舊存檔：本來就生效的專屬道具，沒戴飾品的人直接戴上
      gg.v32sig = 1;
      for (const id in (gg.sig || {})) { const c = gg.companions && gg.companions[id]; if (c && !c.acc) c.acc = SigT.key(id); }
    }
    return out;
  };
  if (typeof Cycle !== 'undefined') {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry) {
        r.carry.sig = Object.keys(SIGNATURE).filter(id => SigT.owned(id));
        if (r.carry.trinkets) r.carry.trinkets = r.carry.trinkets.filter(t => !/^sig_/.test(t));
        try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { }
      }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g) { const out = ap0.apply(this, arguments); SigT.fix(g); return out; };
  }
})();

// ---------- 介面掛鉤 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  const act0 = UI.act;
  UI.act = function (a, ds, el) {
    if (a === 'gear32') { Gear.modal(ds.id, ds.tab); return; }
    if (a === 'sk32') { Card32.skillModal(ds.id, +ds.i); return; }
    if (a === 'skUp' && el && el.closest && el.closest('.c32-skm')) {
      const s = Skills.list(ds.id).findIndex(x => x.name === ds.name);
      const out = act0.apply(this, arguments);
      if (s >= 0 && !(ds.id === 'player' && UI.playerSkills && document.querySelector('.modal .pskills'))) Card32.skillModal(ds.id, s);
      return out;
    }
    return act0.apply(this, arguments);
  };
  // 劇情頁：拿掉說明、評價表；專屬支線與共同支線併進「支線」
  if (UI.tabStory) {
    const ts0 = UI.tabStory;
    UI.tabStory = function () {
      let h = ts0.apply(this, arguments);
      if (typeof h !== 'string') return h;
      h = h.replace(/<p class="hint">主線影響年底的結局[^<]*<\/p>/, '')
        .replace(/<details class="ranks-peek">[\s\S]*?<\/details>/, '')
        .replace(/<div class="collect collect2 locked">[\s\S]*?<\/div>/, '')
        .replace(/<h3>夥伴的專屬支線[\s\S]*?<\/h3>/, '').replace(/<h3>共同支線[\s\S]*?<\/h3>/, '');
      // 按鈕旁的小字：只留數字，放進按鈕裡
      h = h.replace(/(<button class="btn" data-act="bestiary">[^<]*)<\/button><small>已收集 (\d+)／(\d+)[^<]*<\/small>/, '$1 <small>$2/$3</small></button>')
        .replace(/(<button class="btn" data-act="journal">[^<]*)<\/button><small>[\s\S]*?<\/small>/, '$1</button>')
        .replace(/(<button class="btn" data-act="gallery">[^<]*)<\/button><small>已解鎖 (\d+)／(\d+)[^<]*<\/small>/, '$1 <small>$2/$3</small></button>');
      // 「還有 N 段故事尚未開始」移到支線最後
      const side = h.indexOf('<h3>支線'), love = h.indexOf('<h3>感情線');
      if (side >= 0 && love > side) {
        let mid = h.slice(side, love);
        const more = mid.match(/<p class="q-more">[^<]*<\/p>/);
        if (more) mid = mid.replace(more[0], '') + more[0];
        h = h.slice(0, side) + mid + h.slice(love);
      }
      return h;
    };
  }
  // 探索：進度與此地資源移到畫面上方
  if (typeof Explore !== 'undefined' && Explore.render) {
    const er0 = Explore.render;
    Explore.render = function () {
      const out = er0.apply(this, arguments);
      try {
        const p = document.getElementById('panel'), wrap = document.getElementById('stage-wrap');
        if (p && wrap) {
          let hud = document.getElementById('ex-hud');
          if (!hud) { hud = document.createElement('div'); hud.id = 'ex-hud'; wrap.appendChild(hud); }
          const nodes = p.querySelector('.ex-nodes'), res = p.querySelector('.ex-res');
          if (nodes) nodes.remove(); if (res) res.remove();   // v33：改畫在畫布左上角（Hud33）
          hud.hidden = true;
        }
      } catch (e) { }
      return out;
    };
  }
  // 空的 title 會在某些瀏覽器顯示成「[No Title]」
  const clean = (root) => { if (root && root.querySelectorAll) root.querySelectorAll('[title=""]').forEach(e => e.removeAttribute('title')); };
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.getAttribute('title') === '') n.removeAttribute('title'); clean(n); } })
    .observe(document.body, { childList: true, subtree: true });
});
