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
      const tip = `${ATTRS[k]}：本身 ${Caps.disp(c.attr[k])}${add ? `・職業道具 +${Caps.disp(add)}` : ''}・上限 ${Caps.of(id, k)}`;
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
      const tip = HP48.tip ? HP48.tip(id) : '戰鬥體力：戰鬥裡挨打扣的是這一條。等級和體魄越高越多；體力不到六成時出門，戰鬥體力會跟著變少';
      const pill = typeof Pill48 !== 'undefined' && Pill48.any() ? `<button class="c48-pill" data-act="pill48" data-id="${id}">服丹</button>` : '';
      h += `<span class="v48row" title="${tip}"><span class="v33l">戰鬥體力</span>${UI.bar(hs, hm, hs < hm ? 'red' : 'hp48')}<b>${hs < hm ? `${hs}<small>/${hm}</small>` : hm}</b>${pill}</span>`;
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
    return `<div class="c32-sks">${L.map(btn).join('')}${sw}</div>`;
  };
  const sexTag = (id) => Sex33.tag(id);
  Card32.staff = function (id, attrs, jobs) {
    const c = G.companions[id], def = COMPANIONS[id], isP = id === 'player';
    const tired = Ops.fatigue(id) < 1 ? `<small class="red">手腳慢 ${Math.round((1 - Ops.fatigue(id)) * 100)}%</small>` : '';
    const mq = !isP && typeof MateQuest !== 'undefined' ? MateQuest.btnHTML(id) : '';
    return `<div class="ccard c32">
      <div class="c32-head"><b>${U.esc(State.name(id))}</b>${sexTag(id)}<span class="lv">Lv ${State.lv(id)}</span><small>${def.title}</small>${UI.relTag(id)}${tired}</div>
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
      ${isP ? '' : `<button class="job" data-act="chat" data-id="${id}" ${!canAct ? 'disabled' : ''}>閒聊</button><button class="job" data-act="treat" data-id="${id}" ${!canAct ? 'disabled' : ''}>請吃飯</button>`}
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
if (typeof window !== 'undefined' && typeof document !== 'undefined') window.addEventListener('load', () => {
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
    // 體力
    const pw = 60, pct = Math.max(0, r.pool / r.pool0);
    Hud33.icon(g, 4, 2, Hud33.ICON.sta);
    if (r.hp && typeof HP42 !== 'undefined') {
      // v43：每個人一小條，不再只看全隊加起來的總數
      const ids = HP42.ids(r), n = Math.max(1, ids.length), sw = Math.max(14, Math.floor((pw + 20 - (n - 1) * 3) / n));
      ids.forEach((id, i) => {
        const x = 12 + i * (sw + 3), m = r.hpMax[id] || 1, dn = HP42.down(r, id), p = dn ? 0 : Math.max(0, Math.min(1, (r.hp[id] || 0) / m));
        g.fillStyle = dn ? '#802020' : '#1a1010'; g.fillRect(x - 1, 4, sw + 2, 6);
        g.fillStyle = '#3a2020'; g.fillRect(x, 5, sw, 4);
        g.fillStyle = p < 0.3 ? '#e04040' : '#60c050'; g.fillRect(x, 5, Math.round(sw * p), 4);
        g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, 5, Math.round(sw * p), 1);
      });
    } else {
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
    Hud33.icon(g, 5, 13, Hud33.ICON.flag);
    for (let i = 0; i < n; i++) {
      const k = i + 1, done = k <= r.nodes, sp = spec.includes(k), x = 12 + i * 7, y = 14;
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
    Hud33.icon(g, 5, 23, Hud33.ICON.ore);
    for (let i = 0; i < 5; i++) {
      const x = 12 + i * 6, y = 23;
      g.fillStyle = '#1a1010'; g.fillRect(x, y, 5, 5);
      g.fillStyle = i < on ? (on <= 1 ? '#e08040' : '#60c050') : '#2e3a2e'; g.fillRect(x + 1, y + 1, 3, 3);
    }
  },
};
