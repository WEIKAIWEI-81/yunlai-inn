// 用途：長清單收起來（冒險隊編隊等）
// ============================================================
//  v39 介面：長清單收起來
//  ・冒險隊編隊：祕境、樓層各一個按鈕，按下才展開選項（只列這一輪到過的祕境、樓層）；拿掉多餘說明
//  ・田園：新鮮食材收進「新鮮食材庫」，按了才看數量；空田按「播種」再挑種子（可一次種滿空田）
//  ・客棧：道具、古玩、法寶改成圖示格，點一下在下面看名稱與效果；經營紀錄移到法寶下面
//  ・裝備視窗：戰鬥能力排成整齊的格子；拿掉說明、個人上限、視窗裡重複的裝備鈕
//  全部是畫面上的包裝，不動遊戲數值；載入時不碰 window／document
// ============================================================
const V39UI = { dvPop: null, sel: null, seedI: 0, seedAll: false, seedOpts: null };

if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  const esc = (s) => (typeof U !== 'undefined' && U.esc ? U.esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const I = (k, n, fb) => (typeof I38 !== 'undefined' && I38.has(k) ? I38.img(k, n) : (fb || ''));
  const uniq = (L) => { const m = new Map(); for (const x of L) m.set(x, (m.get(x) || 0) + 1); return [...m]; };

  // ---------- 冒險隊編隊 ----------
  if (typeof Delve !== 'undefined' && Delve.modal) {
    const dvHTML = (html) => {
      const D = Delve.draft; if (!D) return html;
      const areas = Delve.areas(), fl = Delve.floors(D.area), f = fl[D.fi], A = DUNGEONS[D.area];
      if (!f || !A) return html;
      const P = V39UI.dvPop;
      const pop = P === 'area'
        ? `<div class="v39-pop">${areas.map((a) => `<button class="v39-opt ${a === D.area ? 'on' : ''}" data-act="dvArea" data-a="${a}">${I('ar:' + a, 20)}<span>${DUNGEONS[a].name}</span></button>`).join('')}</div>`
        : P === 'floor'
          ? `<div class="v39-pop">${fl.map((x, i) => x.lair39 ? '' : `<button class="v39-opt ${i === D.fi ? 'on' : ''}" data-act="dvFloor" data-f="${i}"><span>${i + 1}・${x.name}</span><small>Lv ${x.lv}</small></button>`).join('')}</div>`
          : '';
      const pick = `<div class="v39-dvpick">
        <button class="v39-dd ${P === 'area' ? 'open' : ''}" data-act="v39dv" data-p="area">${I('ar:' + D.area, 20)}<span>${A.name}</span><i>▼</i></button>
        <button class="v39-dd ${P === 'floor' ? 'open' : ''}" data-act="v39dv" data-p="floor"><span>第 ${D.fi + 1} 層・${f.name}</span><small>Lv ${f.lv}</small><i>▼</i></button></div>${pop}`;
      return html
        .replace(/<div class="dv-row"><span>祕境：<\/span>[\s\S]*?<\/div>\s*<div class="dv-row"><span>樓層：<\/span>[\s\S]*?<\/div>/, pick)
        .replace(/(<div class="dv-odds">[\s\S]*?)<\/div>/, `$1<span class="v39-sta">每人體力 -${Delve.cost(D.area, D.fi, D.ids)}</span></div>`);
    };
    const md = Layers.below('Delve.modal', 'v39ui', Delve);
    Layers.add('Delve.modal', 'v39ui', function () {
      const m0 = UI.modal;
      UI.modal = function (html) { const a = [].slice.call(arguments); if (typeof html === 'string' && html.includes('data-act="dvArea"')) a[0] = dvHTML(html); return m0.apply(UI, a); };
      try { return md.apply(this, arguments); } finally { UI.modal = m0; }
    }, Delve);
    const od = Layers.below('Delve.openDraft', 'v39ui', Delve);
    Layers.add('Delve.openDraft', 'v39ui', function () { V39UI.dvPop = null; return od.apply(this, arguments); }, Delve);
    // 隊伍列：不再寫「今天不顧店」
    const tb = Layers.below('Delve.tabHTML', 'v39ui', Delve);
    Layers.add('Delve.tabHTML', 'v39ui', function () { return String(tb.apply(this, arguments) || '').replace(/・今天不顧店，打烊時回來/g, ''); }, Delve);
  }

  // ---------- 田園：新鮮食材庫、播種 ----------
  const freshList = () => Object.keys((typeof G !== 'undefined' && G && G.fresh) || {}).filter((k) => INGREDIENTS[k] && State.freshN(k) > 0);
  const freshModal = () => {
    const L = freshList();
    UI.modal(`<h2>新鮮食材庫</h2>${L.length ? `<div class="v39-frl">${L.map((k) => `<div class="v39-fr">${ingImg(k, 24)}<b>${INGREDIENTS[k].name}</b><span>×${State.freshN(k)}</span><small>還新鮮 ${State.freshLeft(k)} 天</small></div>`).join('')}</div>` : '<p class="hint">現在沒有新鮮的自家食材。</p>'}`,
      [{ text: '關閉' }], { cls: 'v39-fr-modal' });
  };
  const seedOk = (c, k) => (c.seedItem ? State.seeds(c.seedItem) > 0 : G.money >= c.seed || State.seeds(k) > 0);   // v136：野生種子不用錢
  const seedModal = (i) => {
    V39UI.seedI = i;
    const opts = (V39UI.seedOpts || []).filter((k) => CROPS[k]);
    const empty = G.farm.filter((p) => !p.crop).length;
    const row = (k) => {
      const c = CROPS[k], cost = c.seedItem ? `${FARM.seedName[c.seedItem]} ${State.seeds(c.seedItem)} 顆` : State.seeds(k) > 0 ? `${FARM.seedName[k]} ${State.seeds(k)} 顆` : `${U.n(c.seed)} 文`;
      return `<button class="v39-seed" data-act="v39plant" data-crop="${k}" ${seedOk(c, k) ? '' : c.seedItem ? 'disabled' : UI.lack({ money: c.seed })}>${ingImg(c.item, 24)}<b>${c.name}</b><small>${cost}・${c.days} 天</small></button>`;
    };
    UI.modal(`<h2>${V39UI.seedAll && empty > 1 ? '空田要種什麼？' : `第 ${i + 1} 塊田要種什麼？`}</h2>
      ${empty > 1 ? `<div class="fchips"><button class="fchip ${V39UI.seedAll ? 'on' : ''}" data-act="v39seedAll">空田全種（${empty} 塊）</button></div>` : ''}
      <div class="v39-seeds">${opts.map(row).join('') || '<p class="hint">這個季節沒有可種的作物</p>'}</div>`, [{ text: '取消' }], { cls: 'v39-seed-modal' });
  };
  const plant = (crop) => {
    const c = CROPS[crop]; if (!c) return;
    const idx = V39UI.seedAll ? G.farm.map((p, j) => (p.crop ? -1 : j)).filter((j) => j >= 0) : [V39UI.seedI];
    let n = 0;
    for (const j of idx) { if (!G.farm[j] || G.farm[j].crop) continue; if (!State.plant(j, crop)) break; n++; }
    UI.closeModal();
    const lack = c.seedItem ? '種子' : '銀兩';   // 野生種子用完會改花銀兩，不夠時一樣說銀兩
    if (n) Act180.done('act_plant');
    if (!n) UI.toast(`${lack}不足`, 'bad');
    else if (n < idx.length) UI.toast(`種了 ${n} 塊，${lack}不夠了`, 'bad');
    UI.renderTop(); UI.renderTabBody();
  };
  if (UI.tabFarm) {
    const tf = Layers.below('UI.tabFarm', 'v39ui', UI);
    Layers.add('UI.tabFarm', 'v39ui', function () {
      let h = String(tf.apply(this, arguments));
      const n = freshList().length;
      h = h.replace(/<div class="fresh-row"><b>新鮮食材<\/b>[\s\S]*?<\/div>/, '')
        .replace('（升級客棧可增加）', '')
        .replace('<button class="btn sm" data-act="harvestAll">', `<span class="v39-top"><button class="btn sm v39-frbtn" data-act="v39fresh">${iconImg('veg', 16)}新鮮食材庫${n ? ` <b>${n}</b>` : ''}</button><button class="btn sm" data-act="harvestAll">`)
        .replace(/(data-act="harvestAll">[^<]*<\/button>(?:<button[^>]*data-act="farmQuick"[^>]*>[^<]*<\/button>)?)/, '$1</span>');   // v136：快速種植也放進同一排
      let opts = null;
      h = h.replace(/<div class="plot-opts">([\s\S]*?)<\/div>/g, (m, inner) => {
        const mi = inner.match(/data-act="plant" data-i="(\d+)"/); if (!mi) return m;
        if (!opts) { opts = []; inner.replace(/data-crop="([^"]+)"/g, (x, k) => { opts.push(k); return x; }); }
        return `<div class="plot-opts v39"><button class="btn sm" data-act="v39seed" data-i="${mi[1]}">播種</button></div>`;
      });
      V39UI.seedOpts = opts || [];
      return h;
    }, UI);
  }

  // ---------- 客棧：道具、古玩、法寶 ----------
  const isSel = (k, id) => !!V39UI.sel && V39UI.sel.k === k && V39UI.sel.id === id;
  const cell = (k, id, icon, tb, n, dim, name) => `<button class="v39-cell tb${tb}${dim ? ' dim' : ''}${isSel(k, id) ? ' on' : ''}" data-act="v39it" data-k="${k}" data-id="${id}" title="${esc(name)}">${icon}${n > 1 ? `<i>${n}</i>` : ''}</button>`;
  const insp = (k) => {
    const s = V39UI.sel; if (!s || s.k !== k) return '';
    if (k === 'tool') {
      const d = TOOLS[s.id]; if (!d || !G.tools.includes(s.id)) return '';
      return `<div class="v39-insp">${UI.toolIcon(s.id, 32)}<div><b>${d.name}</b>${Tier.toolBadge(s.id)}<small>${JOBS[d.job] ? JOBS[d.job].name + '・' : ''}${State.isEquipped(s.id) ? '裝上了' : '沒裝上'}</small><small>${d.desc || ''}</small></div></div>`;
    }
    if (k === 'curio') {
      const i = G.curios.indexOf(s.id), d = CURIOS[s.id]; if (i < 0 || !d) return '';
      return `<div class="v39-insp">${I('c38:' + s.id, 32, iconImg('curio', 32))}<div><b>${d.name}</b>${Tier.curioBadge(s.id)}<small>當鋪收購價 ${U.n(d.value)} 文</small></div><button class="btn sm" data-act="sellCurio" data-i="${i}">變賣</button></div>`;
    }
    if (k === 'fabao') {
      const d = FABAO[s.id]; if (!d || !Fabao.has(s.id)) return '';
      return `<div class="v39-insp${d.legend ? ' lg' : ''}">${I('f38:' + s.id, 32, `<span class="fb-ic">${d.icon}</span>`)}<div><b>${d.name}</b><em>${d.effect}</em><small>${d.desc || ''}</small></div></div>`;
    }
    return '';
  };
  const bagHTML = () => {
    const cnt = (n) => (n ? ` <small>${n} 件</small>` : '');
    // 道具：依職位分列
    const jobs = [...TOOL_JOBS, ...new Set(G.tools.map((t) => TOOLS[t] && TOOLS[t].job).filter((j) => j && !TOOL_JOBS.includes(j)))];
    const tools = jobs.map((j) => {
      const own = uniq(G.tools.filter((t) => TOOLS[t] && TOOLS[t].job === j)); if (!own.length) return '';
      return `<div class="v39-grp"><span class="v39-gl">${JOBS[j] ? JOBS[j].name : j === 'gather' ? '外出' : j}</span><div class="v39-cells">${own.map(([t, n]) => cell('tool', t, UI.toolIcon(t, 24), Tier.tool(t), n, !State.isEquipped(t), TOOLS[t].name)).join('')}</div></div>`;
    }).join('');
    const cur = uniq(G.curios.filter((k) => CURIOS[k]));
    const curios = cur.map(([k, n]) => cell('curio', k, I('c38:' + k, 24, iconImg('curio', 24)), Tier.curio(k), n, false, CURIOS[k].name)).join('');
    const fbL = typeof Fabao !== 'undefined' ? Fabao.list() : [];
    const fabao = fbL.map((k) => cell('fabao', k, I('f38:' + k, 24, `<span class="fb-ic">${FABAO[k].icon}</span>`), FABAO[k].legend ? 5 : 0, 1, false, FABAO[k].name)).join('');
    return `<h3>道具${cnt(G.tools.length)}</h3>${tools ? `<div class="v39-bag">${tools}</div>` : '<p class="hint">還沒有道具</p>'}${insp('tool')}
      <h3 class="mh164">古玩${cnt(G.curios.length)}${State.curioDup().length ? '<span class="mh164-b"><button class="btn sm" data-act="curioDup">賣掉重複的</button></span>' : ''}</h3>${curios ? `<div class="v39-bag"><div class="v39-cells">${curios}</div></div>` : '<p class="hint">還沒有古玩</p>'}${insp('curio')}
      ${typeof Fabao !== 'undefined' ? `<h3>法寶${cnt(fbL.length)}</h3>${fabao ? `<div class="v39-bag"><div class="v39-cells">${fabao}</div></div>` : '<p class="hint">還沒有法寶</p>'}${insp('fabao')}` : ''}`;
  };
  if (UI.tabInn) {
    const ti = Layers.below('UI.tabInn', 'v39ui', UI);
    Layers.add('UI.tabInn', 'v39ui', function () {
      let h = String(ti.apply(this, arguments));
      const a = h.indexOf('<h3>道具'), b = h.indexOf('<h3>經營紀錄');
      if (a < 0 || b < a) return h;
      // v25 的法寶清單接在最後：拿掉，改放到經營紀錄前面
      if (typeof Fabao !== 'undefined') {
        const s = h.indexOf('<h3>法寶', b), mk = '<div class="fb-list">' + Fabao.html() + '</div>', e = s >= 0 ? h.indexOf(mk, s) : -1;
        if (s >= 0 && e >= 0) h = h.slice(0, s) + h.slice(e + mk.length);
      }
      return h.slice(0, a) + bagHTML() + h.slice(b);
    }, UI);
  }

  // ---------- 裝備視窗 ----------
  if (typeof Gear !== 'undefined' && Gear.modal && typeof Martial !== 'undefined') {
    const statGrid = (id) => {
      const b = State.cb(id), w = Martial.gearOf(id), main = Martial.mainStat ? Martial.mainStat(id) : '';
      const cells = Object.keys(CB).map((k) => {
        const v = Martial.gearVal(id, w, k), tip = typeof CB_TIP !== 'undefined' && CB_TIP[k] ? ` title="${esc(CB[k] + '：' + CB_TIP[k])}"` : '';
        return `<div class="v39-st${k === main ? ' main' : ''}"${tip}><span>${CB[k]}</span><b>${Math.round(b[k] || 0)}</b><i class="${v > 0 ? 'g' : v < 0 ? 'red' : ''}">${v ? (v > 0 ? '+' : '') + v : ''}</i></div>`;
      }).join('');
      const qi = typeof Qi !== 'undefined' && Qi.max ? `<div class="v39-st qi"><span>真氣</span><b>${Qi.max(id)}</b><i></i></div>` : '';
      return `<div class="v39-stats">${cells}${qi}</div>`;
    };
    const MK = '@@V39CB@@';
    const gm = Layers.below('Gear.modal', 'v39ui', Gear);
    Layers.add('Gear.modal', 'v39ui', function (id) {
      const m0 = UI.modal, h0 = Martial.html, c0 = typeof Caps !== 'undefined' ? Caps.capHTML : null;
      Martial.html = function () { return MK; };
      if (c0) Caps.capHTML = function () { return ''; };
      UI.modal = function (html) {
        const a = [].slice.call(arguments);
        if (typeof html === 'string' && html.includes(MK)) a[0] = html.replace(new RegExp(`<div class="hint gear-head">${MK}[\\s\\S]*?</div>`), statGrid(id)).split(MK).join('');
        return m0.apply(UI, a);
      };
      try { return gm.apply(this, arguments); } finally { UI.modal = m0; Martial.html = h0; if (c0) Caps.capHTML = c0; }
    }, Gear);
  }

  // ---------- 按鈕 ----------
  UI.onAct(/^(?:v39(?:dv|fresh|seed|seedAll|plant|it)$|dv[A-Z])/, function (a, ds, el, next) {
    ds = ds || {};
    if (a === 'v39dv') { V39UI.dvPop = V39UI.dvPop === ds.p ? null : ds.p; return Delve.modal(); }
    if (/^dv[A-Z]/.test(a)) V39UI.dvPop = null;
    if (a === 'v39fresh') return freshModal();
    if (a === 'v39seed') { V39UI.seedAll = false; return seedModal(+ds.i); }
    if (a === 'v39seedAll') { V39UI.seedAll = !V39UI.seedAll; return seedModal(V39UI.seedI); }
    if (a === 'v39plant') return plant(ds.crop);
    if (a === 'v39it') { V39UI.sel = isSel(ds.k, ds.id) ? null : { k: ds.k, id: ds.id }; return UI.renderTabBody(); }
    return next();
  }, 'v39ui.js');
  // 重複的古玩一次賣掉（每一種留一件），先列出要賣哪幾件
  UI.onAct('curioDup', function () {
    const L = State.curioDup(); if (!L.length) return;
    const v = L.reduce((s, [id, n]) => s + CURIOS[id].value * n, 0);
    UI.confirm(`重複的古玩每一種留一件，其他的賣給當鋪，可以拿到 <b>${U.n(v)}</b> 文。<br>${L.map(([id, n]) => `<span class="nb183">${esc(CURIOS[id].name)} ×${n}</span>`).join('、<wbr>')}`, () => {
      const r = State.sellCurioDup();
      UI.toast(`賣掉 ${r.n} 件，得 ${U.n(r.v)} 文`, 'good');
      UI.renderTop(); UI.renderTabBody();
    }, '賣掉');
  }, 'v39ui.js');
});
