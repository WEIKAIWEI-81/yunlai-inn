// 介面第 1 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v32ui、v33ui、v33party

;
// ===== [v32ui.js] 夥計卡與介面整理 =====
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
      ${isP ? '' : `<button class="job${G.chattedToday[id] ? ' c159-done' : ''}" data-act="chat" data-id="${id}" ${!canAct || zz || G.chattedToday[id] ? 'disabled' : ''}>${G.chattedToday[id] ? '聊過了' : '閒聊'}</button>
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
  const own0 = Layers.below('Sig.has', 'v32ui', Sig);
  Sig.owned = function (id) { return own0.apply(this, arguments); };
  Layers.add('Sig.has', 'v32ui', function (id) { return own0.apply(this, arguments) && SigT.on(id); }, Sig);
  Sig.rowHTML = function () { return ''; };
  const give0 = Layers.below('Sig.give', 'v32ui', Sig);
  Layers.add('Sig.give', 'v32ui', function (id, quiet) {
    const nm = give0.apply(this, arguments);
    if (nm && G) {
      SigT.fix(G);
      const c = G.companions[id];
      if (c && !c.acc) c.acc = SigT.key(id);
    }
    return nm;
  }, Sig);
  // 飾品的文字
  const st0 = Layers.below('Gear.statText', 'v32ui', Gear);
  Layers.add('Gear.statText', 'v32ui', function (t) {
    if (t && t.sig) return `${Sig.statText(SIGNATURE[t.sig])}・技能效果 +${SIG_TRINKET_BOOST} 級（${State.name(t.sig)}專屬）`;
    return st0.apply(this, arguments);
  }, Gear);
  const ic0 = Layers.below('Gear.icon', 'v32ui', Gear);
  Layers.add('Gear.icon', 'v32ui', function (t) { return t && t.sig && typeof ItemIcon !== 'undefined' ? ItemIcon.img('sig:' + t.sig, 22) : ic0.apply(this, arguments); }, Gear);
  // 只有本人能戴
  const eq0 = Layers.below('Gear.equip', 'v32ui', Gear);
  Layers.add('Gear.equip', 'v32ui', function (id, t) { const d = TRINKETS[t]; if (d && d.only && !d.only.includes(id)) return false; return eq0.apply(this, arguments); }, Gear);
  const gm0 = Layers.below('Gear.modal', 'v32ui', Gear);
  Layers.add('Gear.modal', 'v32ui', function (id) {
    const L = G.trinkets;
    G.trinkets = (L || []).filter(t => !TRINKETS[t] || !TRINKETS[t].only || TRINKETS[t].only.includes(id));
    try { return gm0.apply(this, arguments); } finally { G.trinkets = L; }
  }, Gear);
  // 技能效果多算一級
  if (typeof Soul !== 'undefined') {
    const v0 = Layers.below('Soul.view', 'v32ui', Soul);
    Layers.add('Soul.view', 'v32ui', function (id, s) {
      if (!s || !SigT.on(id)) return v0.apply(this, arguments);
      const L = Soul.lv(id, s.name) + SIG_TRINKET_BOOST;
      const box = Soul._c['#' + id] || (Soul._c['#' + id] = {});
      const hit = box[s.name];
      if (hit && hit.L === L && hit.base === s) return hit.obj;
      const obj = Soul.scale(s, L);
      box[s.name] = { L, base: s, obj };
      return obj;
    }, Soul);
  }
  // 存檔、周目
  const mg0 = Layers.below('State.migrate', 'v32ui', State);
  if (mg0) Layers.add('State.migrate', 'v32ui', function (g) {
    const out = mg0.apply(this, arguments), gg = g || G;
    SigT.fix(gg);
    if (gg && !gg.v32sig) {   // 舊存檔：本來就生效的專屬道具，沒戴飾品的人直接戴上
      gg.v32sig = 1;
      for (const id in (gg.sig || {})) { const c = gg.companions && gg.companions[id]; if (c && !c.acc) c.acc = SigT.key(id); }
    }
    return out;
  }, State);
  if (typeof Cycle !== 'undefined') {
    Cycle.onRecord(function (r) {
      if (r && r.carry) {
        r.carry.sig = Object.keys(SIGNATURE).filter(id => SigT.owned(id));
        if (r.carry.trinkets) r.carry.trinkets = r.carry.trinkets.filter(t => !/^sig_/.test(t));
      }
    }, 'v32ui.js');
    Cycle.onApply(function (g, rec) { SigT.fix(g); }, 'v32ui.js');
  }
})();

// ---------- 介面掛鉤 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  UI.onAct(['gear32', 'sk32', 'skUp'], function (a, ds, el, next) {
    if (a === 'gear32') { Gear.modal(ds.id, ds.tab); return; }
    if (a === 'sk32') { Card32.skillModal(ds.id, +ds.i); return; }
    if (a === 'skUp' && el && el.closest && el.closest('.c32-skm')) {
      const s = Skills.list(ds.id).findIndex(x => x.name === ds.name);
      const out = next();
      if (s >= 0 && !(ds.id === 'player' && UI.playerSkills && document.querySelector('.psk44-modal'))) Card32.skillModal(ds.id, s);
      return out;
    }
    return next();
  }, 'v32ui.js');
  // 劇情頁：拿掉說明、評價表；專屬支線與共同支線併進「支線」
  if (UI.tabStory) {
    const ts0 = Layers.below('UI.tabStory', 'v32ui', UI);
    Layers.add('UI.tabStory', 'v32ui', function () {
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
    }, UI);
  }
  // 探索：進度與此地資源移到畫面上方
  if (typeof Explore !== 'undefined' && Explore.render) {
    const er0 = Layers.below('Explore.render', 'v32ui', Explore);
    Layers.add('Explore.render', 'v32ui', function () {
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
      } catch (e) { Dbg.err(e); }
      return out;
    }, Explore);
  }
  // 空的 title 會在某些瀏覽器顯示成「[No Title]」
  const clean = (root) => { if (root && root.querySelectorAll) root.querySelectorAll('[title=""]').forEach(e => e.removeAttribute('title')); };
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.getAttribute('title') === '') n.removeAttribute('title'); clean(n); } })
    .observe(document.body, { childList: true, subtree: true });
});

;
// ===== [v33ui.js] 介面第二輪：性別標記、手機提示、探索進度 =====
// ============================================================
//  v33：介面第二輪（性別標記、手機提示、探索畫面上的進度、卡片排版）
// ============================================================
// 性別：FLIP_IDS 的四位跟主角相反
const SEX33 = {
  f: ['lian', 'miao', 'jiu', 'tie', 'jinling', 'ruyan', 'yaoguang', 'baizhi', 'sunpo', 'haire', 'tiangu', 'zhongwan', 'hongxiao', 'qiushui'],
  m: ['shan', 'aishan', 'yan', 'xiefu', 'lubu', 'moyu', 'aniu', 'mohui', 'hailao', 'guqu', 'xiaoqi', 'laohuai', 'huiming', 'xueshou', 'shiguang'],
};
const Sex33 = {
  of(id) {
    const pf = typeof G !== 'undefined' && G && G.gender === 'f';
    if (id === 'player') return pf ? 'f' : 'm';
    if (typeof FLIP_IDS !== 'undefined' && FLIP_IDS.includes(id)) return pf ? 'm' : 'f';
    return SEX33.f.includes(id) ? 'f' : SEX33.m.includes(id) ? 'm' : '';
  },
  // 名字後面的小記號
  tag(id) { const s = Sex33.of(id); return s ? `<i class="sex33 ${s}" title="${s === 'f' ? '女' : '男'}">${s === 'f' ? '♀' : '♂'}</i>` : ''; },
};

// ---------- 能力值：經營、戰鬥都用同一種對齊的格子（字｜條｜數字） ----------
const Stat33 = {
  cell(lab, val, frac, cls, tip, up) {
    return `<div class="st33"${tip ? ` title="${tip}"` : ''}><span>${lab}</span><span class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, frac * 100))}%"></i></span><b class="${up ? 'g' : ''}">${val}</b></div>`;
  },
  biz(id) {
    const c = G.companions[id];
    const jb = typeof TOOL_JOBS !== 'undefined' && TOOL_JOBS.includes(c.job) ? State.jobTools(c.job).attr : {};
    return `<div class="st33g">${Object.keys(ATTRS).map(k => {
      const add = jb[k] || 0, v = c.attr[k] + add;
      const tip = `${ATTRS[k]}：本身 ${Caps.disp(c.attr[k])}${add ? `・職業道具 +${Caps.disp(add)}` : ''}・上限 ${Caps.of(id, k)}${BizGrow.tip(id, k) ? '・' + BizGrow.tip(id, k) : ''}`;
      return Stat33.cell(ATTRS[k], Caps.disp(v), v / 100, 'biz33', tip, add > 0);
    }).join('')}</div>`;
  },
  fight(id) {
    if (typeof Martial === 'undefined' || typeof CB === 'undefined') return '';
    const base = State.cb(id), e = Martial.eff999(id);
    return `<div class="st33g">${Object.keys(CB).map(k => {
      const v = Math.round(e[k]), b = Math.round(base[k]), add = v - b;
      const tip = `${CB[k]}：${typeof CB_TIP !== 'undefined' ? CB_TIP[k] + '。' : ''}本身 ${b}${add ? `・裝備 ${add > 0 ? '+' : ''}${add}` : ''}・上限 ${Martial.cap(id, k)}`;
      return Stat33.cell(CB[k], v, v / 999, 'cb33', tip, add > 0);
    }).join('')}</div>`;
  },
  // 體力、真氣並排
  vitals(id, exp) {
    const c = G.companions[id], mx = State.maxSta(id), low = c.stamina / mx < 0.4;
    const qi = typeof Qi !== 'undefined' ? Qi.max(id) : 0;
    const row = (lab, bar, num, tip) => `<span class="v33l"${tip ? ` title="${tip}"` : ''}>${lab}</span>${bar}<b>${num}</b>`;
    let h = row('體力', UI.bar(c.stamina, mx, low ? 'red' : 'green'), `${Math.round(c.stamina)}<small>/${mx}</small>`)
      + (qi ? row('真氣', UI.bar(1, 1, 'qi33'), qi, '施放主動技能要用真氣，每場戰鬥從滿的開始') : '');
    if (exp) {
      const maxed = State.lv(id) >= State.maxLv();
      h += row('經驗', UI.bar(maxed ? 1 : (c.exp || 0), maxed ? 1 : State.lvNeed(State.lv(id)), 'gold'), maxed ? '滿' : `${Math.floor((c.exp || 0) / State.lvNeed(State.lv(id)) * 100)}%`);
    }
    if (typeof HP48 !== 'undefined') {   // v48：戰鬥體力（看等級和體魄；太累的時候出門會變少）
      const hm = HP48.max(id), hs = HP48.start(id);
      const tip = HP48.tip ? HP48.tip(id) : '生命';
      const pill = typeof Pill48 !== 'undefined' && Pill48.any() ? `<button class="c48-pill" data-act="pill48" data-id="${id}">服丹</button>` : '';
      h += `<span class="v48row" title="${tip}"><span class="v33l">生命</span>${UI.bar(hs, hm, hs < hm ? 'red' : 'hp48')}<b>${hs < hm ? `${hs}<small>/${hm}</small>` : hm}</b>${pill}</span>`;
    }
    return `<div class="vit33">${h}</div>`;
  },
};

// ---------- 睡覺時間：夜9-朝5 ----------
const Clock33 = {
  h(h) { h = ((h % 24) + 24) % 24; return h >= 5 && h < 12 ? '朝' + h : h >= 12 && h < 18 ? '午' + (h === 12 ? 12 : h - 12) : '夜' + (h > 12 ? h - 12 : h === 0 ? 12 : h); },
  span(L) { return `${Clock33.h(L.sleep[0])}-${Clock33.h(L.sleep[1])}`; },
};

(function () {
  // 名字旁不再重複職業（「廚娘」和「家常主廚」只留稱號）
  if (typeof Roster !== 'undefined' && Roster.badge) {
    Roster.badge = function (id) {
      const r = Roster.rarity(id), sc = typeof Skills !== 'undefined' ? Skills.school(id) : null;
      return `<div class="mate-tags">${r ? `<span class="rar ${r.cls}">${r.name}</span>` : ''}${sc ? `<span class="school ${sc}">${SCHOOL_NAME[sc]}</span>` : ''}</div>`;
    };
  }
  if (typeof Life !== 'undefined') {
    Life.tag = function (id) {
      const L = Life.of(id); if (!L) return '';
      const moon = typeof ItemIcon !== 'undefined' ? ItemIcon.img('moon:3', 14, 'zz33i') : '';
      const tip = U.esc((L.why || '') + (L.sleep ? `（${Life.hh(L.sleep[0])} 睡，${Life.hh(L.sleep[1])} 醒）` : ''));
      if (!L.sleep) return `<span class="zz33 none" title="${tip}">${moon}不睡</span>`;
      return `<span class="zz33 ${Life.asleep(id) ? 'on' : ''}" title="${tip}">${moon}${Clock33.span(L)}</span>`;
    };
  }
  if (typeof Card32 === 'undefined') return;
  const kindIcon = (s, id) => typeof SKI47 !== 'undefined' ? SKI47.img(s, id, 20) : typeof ItemIcon === 'undefined' ? '' : s.kind === 'active'
    ? `<img class="pxicon sk33i" src="${ItemIcon.url('bolt:4', 2)}" alt="主動" title="主動技能">`
    : `<img class="pxicon sk33i" src="${ItemIcon.url('shield:2', 2)}" alt="被動" title="被動技能">`;
  Card32.skills = function (id) {
    const L = Skills.list(id);
    const btn = (s, i) => {
      const ok = Skills.ok(id, s), lv = ok && typeof Soul !== 'undefined' ? Soul.lv(id, s.name) : 0;
      return `<button class="c32-sk ${ok ? '' : 'lock'} ${s.kind}" data-act="sk32" data-id="${id}" data-i="${i}" title="${s.kind === 'active' ? '主動' : '被動'}：${U.esc(s.desc || '')}">${kindIcon(s, id)}<b>${U.esc(s.name)}</b>${lv ? `<small>Lv${lv}${Card32.boost(id) ? '<em>+1</em>' : ''}</small>` : ''}${ok ? '' : '<i class="c32-lock">鎖</i>'}</button>`;
    };
    const sw = id === 'player' ? '<button class="c32-sk sw" data-act="pskills">切換技能</button>' : '';
    // v149（2026-12-19 使用者要求）：少掌櫃學會就有用、不用放進格子的技能（姜家鍛法這種）另外一排，虛線框、標「常駐」
    const al = id === 'player' ? Skills.alwaysOn() : [];
    const alH = al.length ? `<div class="c32-always"><i>常駐</i>${al.map((s) => `<span class="c32-al" title="學會就有用，不用放進技能格：${U.esc(s.desc || '')}">${kindIcon(s, id)}<b>${U.esc(s.name)}</b></span>`).join('')}</div>` : '';
    return `<div class="c32-sks">${L.map(btn).join('')}${sw}</div>${alH}`;
  };
  const sexTag = (id) => Sex33.tag(id);
  Card32.staff = function (id, attrs, jobs) {
    const c = G.companions[id], def = COMPANIONS[id], isP = id === 'player';
    const tired = Ops.fatigue(id) < 1 ? `<small class="red">手腳慢 ${Math.round((1 - Ops.fatigue(id)) * 100)}%</small>` : '';
    const mq = !isP && typeof MateQuest !== 'undefined' ? MateQuest.btnHTML(id) : '';
    return `<div class="ccard c32">
      <div class="c32-head"><b>${U.esc(State.name(id))}</b>${sexTag(id)}<span class="lv">Lv ${State.lv(id)}</span><small>${def.title}</small>${UI.relTag(id)}${tired}${c.job === 'rest' ? '' : Tired115.tag(id, true)}</div>
      <div class="c32-l">${Ops.pt(id, 5)}${typeof Roster !== 'undefined' ? Roster.badge(id) : ''}${Card32.gears(id)}</div>
      <div class="c32-m">
        ${G.away && G.away[id] > G.day ? `<div class="away">暫時離開客棧（${G.away[id] - G.day} 天後回來）</div>` : ''}
        ${Stat33.vitals(id)}
        <div class="c32-box"><i>經營</i>${Stat33.biz(id)}<div class="likes">拿手：${UI.specChips(id)}${def.farmer ? '<small class="g">　農活專家</small>' : ''}</div></div>
        <div class="c32-box"><i>戰鬥</i>${Stat33.fight(id)}</div>
      </div>
      <div class="c32-r">${isP ? '' : `<div class="c32-aff">${UI.hearts(c.aff, c.affx || 0)}</div>`}${Card32.skills(id)}${mq}</div>
      <div class="c32-j">${jobs}</div>
    </div>`;
  };
  Card32.night = function (id) {
    const c = G.companions[id], def = COMPANIONS[id], isP = id === 'player';
    const away = !State.available(id);
    const zz = !isP && !away && typeof Life !== 'undefined' ? Life.asleep(id) : false;
    const canAct = isP ? !State.nightOver() : zz ? (Life.waitMin ? Life.waitMin(id) > 0 : false) : State.mateOK(id);   // 晚醒的夥伴：可以等他醒
    const sleepTag = !isP && typeof Life !== 'undefined' ? Life.tag(id) : '';
    const btns = away ? '<div class="away">外出中</div>' : `<div class="jobs">
      ${isP ? '' : `<button class="job${G.chattedToday[id] ? ' c159-done' : ''}" data-act="chat" data-id="${id}" ${!canAct || G.chattedToday[id] ? 'disabled' : ''}>${G.chattedToday[id] ? '聊過了' : '閒聊'}</button><button class="job" data-act="treat" data-id="${id}" ${!canAct ? 'disabled' : ''}>請吃飯</button>`}
      <button class="job" data-act="train" data-id="${id}" ${!canAct || c.stamina < 12 ? 'disabled' : ''}>${isP ? '自修' : '切磋指點'}</button></div>`;
    return `<div class="ccard night c32n ${away ? 'away-card' : ''} ${zz ? 'asleep' : ''}">
      <div class="c32-l">${Ops.pt(id, 5)}${Card32.gears(id, true)}</div>
      <div class="c32-m">
        <div class="cc-head"><b>${U.esc(State.name(id))}</b>${sexTag(id)}<span class="lv">Lv ${State.lv(id)}</span><small>${def.title}</small>${UI.relTag(id)}${isP ? '' : UI.hearts(c.aff, c.affx || 0)}${sleepTag}</div>
        ${Stat33.vitals(id, true)}
        <div class="c32-box"><i>經營</i>${Stat33.biz(id)}</div>
        <div class="c32-box"><i>戰鬥</i>${Stat33.fight(id)}</div>
        <div class="c32-box"><i>技能</i>${Card32.skills(id)}${!isP && typeof MateQuest !== 'undefined' ? MateQuest.btnHTML(id) : ''}</div>
        ${btns}
      </div></div>`;
  };
})();

// ---------- 手機也看得到提示（title）：點一下文字就跳出；按鈕要長按 ----------
const Tip33 = {
  el: null, timer: 0,
  show(target, text) {
    if (!text) return;
    let d = Tip33.el;
    if (!d) { d = Tip33.el = document.createElement('div'); d.id = 'tip33'; document.body.appendChild(d); }
    d.textContent = text; d.hidden = false;
    const r = target.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    d.style.left = '0px'; d.style.top = '0px';
    const w = d.offsetWidth, h = d.offsetHeight;
    let x = Math.round(r.left + r.width / 2 - w / 2), y = Math.round(r.top - h - 6);
    if (y < 4) y = Math.round(r.bottom + 6);
    x = Math.max(4, Math.min(vw - w - 4, x));
    d.style.left = x + 'px'; d.style.top = y + 'px';
    clearTimeout(Tip33.timer); Tip33.timer = setTimeout(Tip33.hide, Math.min(6000, 1800 + text.length * 80));
  },
  hide() { if (Tip33.el) Tip33.el.hidden = true; },
  textOf(el) { return el.getAttribute('title') || el.getAttribute('data-tip') || ''; },
  clicky(el) { return !!el.closest('button, a, input, select, textarea, label, [data-act]'); },
};
if (typeof window !== 'undefined' && typeof document !== 'undefined') Boot.onLoad(() => {
  let press = null, eat = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    Tip33.hide();
    const el = e.target.closest && e.target.closest('[title],[data-tip]');
    if (!el || !Tip33.textOf(el)) return;
    if (!Tip33.clicky(el)) { Tip33.show(el, Tip33.textOf(el)); return; }
    // 按鈕：長按才顯示，放開後不算點擊
    const x = e.clientX, y = e.clientY;
    press = { el, x, y, t: setTimeout(() => { Tip33.show(el, Tip33.textOf(el)); eat = el; press = null; }, 480) };
  }, true);
  const cancel = (e) => { if (press && (!e || e.type !== 'pointermove' || Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10)) { clearTimeout(press.t); press = null; } };
  document.addEventListener('pointermove', cancel, true);
  document.addEventListener('pointerup', () => { if (press) { clearTimeout(press.t); press = null; } }, true);
  document.addEventListener('pointercancel', () => cancel(), true);
  document.addEventListener('click', (e) => { if (eat && (e.target === eat || eat.contains(e.target))) { e.preventDefault(); e.stopPropagation(); } eat = null; }, true);
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('[title],[data-tip]') && matchMedia('(pointer: coarse)').matches) e.preventDefault(); }, true);
  window.addEventListener('scroll', Tip33.hide, true);
});

// ---------- 探索畫面左上角：體力、探索進度、此地資源（畫在畫布上） ----------
const Hud33 = {
  PAL: { k: '#1a1010', y: '#ffd848', Y: '#fff4a0', w: '#9a6a3a', r: '#e04848', g: '#8a8a98', G: '#b8b8c4', o: '#f0c040' },
  ICON: {
    sta: ['...kkk', '..kyyk', '.kyyk.', 'kyyyyk', 'kkkyyk', '..kyk.', '.kyk..', '.kk...'],
    flag: ['kk...', 'kwrr.', 'kwrrr', 'kwrr.', 'kw...', 'kw...', 'kk...'],
    ore: ['.kkkk.', 'kGgoGk', 'kgGggk', 'kggGok', '.kkkk.'],
  },
  icon(g, x, y, rows) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = row[i]; if (c !== '.') { g.fillStyle = Hud33.PAL[c]; g.fillRect(x + i, y + j, 1, 1); } } }); },
  draw(g, r, t) {
    // 體力；v59：每個人頭上已經有自己的生命條（js/v42hp.js），左上角就不再畫一排，進度和資源往上補位
    const pw = 60, pct = Math.max(0, r.pool / r.pool0);
    const own = !!(r.hp && typeof HP42 !== 'undefined'), dy = own ? -10 : 0;
    if (!own) {
    Hud33.icon(g, 4, 2, Hud33.ICON.sta);
    g.fillStyle = '#1a1010'; g.fillRect(11, 4, pw + 2, 6);
    g.fillStyle = '#3a2020'; g.fillRect(12, 5, pw, 4);
    g.fillStyle = pct < 0.3 ? '#e04040' : '#60c050'; g.fillRect(12, 5, Math.round(pw * pct), 4);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(12, 5, Math.round(pw * pct), 1);
    drawMiniText(g, Math.max(0, Math.round(r.pool)) + '', 12 + pw + 4, 4, '#f0f0e0');
    }
    // 打鬥中、城鎮裡不顯示進度
    const f = Explore.floorDef(r);
    if (r.battle || r.over || !f || !f.nodes || r.area.town) return;
    const spec = f.special ? Object.keys(f.special).map(Number) : [];
    const n = Math.max(f.nodes, r.nodes);
    Hud33.icon(g, 5, 13 + dy, Hud33.ICON.flag);
    for (let i = 0; i < n; i++) {
      const k = i + 1, done = k <= r.nodes, sp = spec.includes(k), x = 12 + i * 7, y = 14 + dy;
      if (sp) {   // 特別的地點：菱形
        const col = done ? '#f0c040' : (Math.floor(t * 3) % 2 ? '#ff90c0' : '#d05090');
        g.fillStyle = '#1a1010'; g.fillRect(x + 1, y - 1, 3, 7); g.fillRect(x, y, 5, 5);
        g.fillStyle = col; g.fillRect(x + 2, y, 1, 5); g.fillRect(x + 1, y + 1, 3, 3);
      } else {
        g.fillStyle = '#1a1010'; g.fillRect(x, y, 5, 5);
        g.fillStyle = done ? '#f0d080' : '#4a3e52'; g.fillRect(x + 1, y + 1, 3, 3);
      }
    }
    // 此地資源（越搜越少）
    const y0 = Explore.yieldNow(r), on = EX_YIELD.slice(0, 5).filter(w => y0 >= w - 0.001).length;
    Hud33.icon(g, 5, 23 + dy, Hud33.ICON.ore);
    for (let i = 0; i < 5; i++) {
      const x = 12 + i * 6, y = 23 + dy;
      g.fillStyle = '#1a1010'; g.fillRect(x, y, 5, 5);
      g.fillStyle = i < on ? (on <= 1 ? '#e08040' : '#60c050') : '#2e3a2e'; g.fillRect(x + 1, y + 1, 3, 3);
    }
  },
};

;
// ===== [v33party.js] 出門帶誰的夥伴選擇視窗 =====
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
    const heal = HEAL_AT_OPTS.map(v => `<button class="fchip ${G.healAt === v ? 'on' : ''}" data-act="ex" data-op="healAt" data-v="${v}" title="有人的生命低於 ${Math.round(v * 100)}% 時自動補血">${Math.round(v * 100)}%</button>`).join('');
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
          ${typeof HP48 !== 'undefined' ? `<span class="p33-sta p48-hp"><em>生命</em><small>${HP48.start(id) < HP48.max(id) ? `<b class="red">${HP48.start(id)}</b>/${HP48.max(id)}` : HP48.max(id)}</small></span>` : ''}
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
      ${Rest166.chip(ids)}<div class="p33-list">${Rest166.ids(ids, sel, () => Explore.openMates(areaId)).map(card).join('') || `<p class="hint">${Rest166.on ? '沒有在休息的夥伴' : '沒有能同行的夥伴'}</p>`}</div></div>`,
      [{ text: '返回', fn: () => Explore.openAreas() }, { text: `出發 ▶（${sel.length ? sel.map(id => State.name(id)).join('、') : '獨自'}${warpTo ? `・直達第 ${warpTo + 1} 層` : ''}）`, cls: 'primary', disabled: low, fn: () => Explore.begin(areaId, sel, warpTo) }],
      { wide: true, cls: 'p33-box' + (again ? ' p33-again' : '') });
    if (typeof document === 'undefined') return;
    const body = document.querySelector('#modal .modal-body');
    if (body && again) body.scrollTop = top;
    const d = document.querySelector('#modal .p33-set');
    if (d) d.addEventListener('toggle', () => { P33.open = d.open; });
  };

  // 換戰法：同步「出發設定」的摘要
  const act0 = Layers.below('Explore.act', 'v33party', Explore);
  Layers.add('Explore.act', 'v33party', function (op) {
    const out = act0.apply(this, arguments);
    if (op === 'tactic') P33.syncSum();
    return out;
  }, Explore);
}
