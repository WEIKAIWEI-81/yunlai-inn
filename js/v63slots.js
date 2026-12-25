// 用途：五格存檔
// ============================================================
//  v63：五格存檔
//  ・第一格是自動存檔：就是原本的主存檔、通關紀錄、上一輪的抉擇，存放的位置沒變（舊存檔直接就是第一格）
//  ・第二～五格是手動存檔：準備時間、或晚上沒有外出時可以存；任何時候都可以讀
//    在主畫面「存到這格」＝把第一格複製過去（例如走完一輪、還沒開始下一輪時先留一份）
//  ・讀取手動存檔：把那一份換到第一格接著玩，之後的自動存檔都存在第一格
//    遊戲中讀檔會重新整理頁面再接著玩（不留下前一份進度的任何東西）
//  ・每格顯示：存檔時間、第幾天與日期、夥計人數，還有掌櫃名字、周目、客棧、銀兩、名聲、遊戲時間
//  ・手動存檔放在 yunlai_slotN_v1：跟著雲端存檔一起走（一個帳號五格）
//    後悔寶物的回溯點不放進手動存檔（太大，只留在這台裝置）；讀回同一場遊戲時，存檔那天以前的回溯點照樣能用
//  ・真結局選「重新開始」只刪第一格，手動存檔不動
//  ・v106：手動存檔寫好本機之後，有登入雲端就交給 Save106.upload：上傳、讀回確認，確定存到雲端才說存好了
//    第一格多一顆「立即存檔」（data-act="sv106now"，在 v106save.js 處理），可以隨時把現在的進度存起來並傳上雲端
//  （載入順序：放在最後）
// ============================================================
const Slot63 = {
  N: 5,
  GO: 'slot63go',   // sessionStorage：遊戲中讀檔，重新整理後接著玩
  key(n) { return `yunlai_slot${n}_v1`; },
  // 一場遊戲的資料（第一格）：主存檔、通關紀錄、上一輪的抉擇
  runKeys() {
    return [typeof SAVE_KEY !== 'undefined' ? SAVE_KEY : 'yunlai_inn_save_v1', typeof CLEAR_KEY !== 'undefined' ? CLEAR_KEY : 'yunlai_inn_clear_v1', typeof SAGA_KEY !== 'undefined' ? SAGA_KEY : 'yunlai_saga_v1'];
  },
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  json(s) { if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } },

  // ---------- 讀出一格 ----------
  read(n) {
    if (n === 1) {
      const [sk, ck, gk] = Slot63.runKeys();
      const save = Slot63.json(Slot63.get(sk)), clear = Slot63.json(Slot63.get(ck)), saga = Slot63.get(gk);
      if (!save && !clear) return null;
      let play = 0;
      try { const p = typeof Play42 !== 'undefined' ? Play42.live() : null; if (p && save && p.rid === save.rid42) play = p.ms || 0; } catch (e) { Dbg.err(e); }
      return { n: 1, t: (save && save.savedAt) || 0, save, clear, saga, play };
    }
    const o = Slot63.json(Slot63.get(Slot63.key(n)));
    if (!o || (!o.save && !o.clear)) return null;
    o.n = n;
    return o;
  },
  info(s) {
    if (!s) return null;
    const g = s.save, r = s.clear, o = { t: s.t || 0 };
    if (g) {
      o.name = g.playerName || '';
      o.gender = g.gender === 'f' ? 'f' : 'm';
      o.cycle = g.cycle || 1;
      o.day = g.day || 0;
      o.night = g.savedPhase === 'night';
      o.staff = Object.keys(g.companions || {}).filter(id => id !== 'player').length;
      o.inn = (typeof INN_LEVELS !== 'undefined' && INN_LEVELS[g.innLevel] && INN_LEVELS[g.innLevel].name) || '';
      o.money = Math.round(g.money || 0);
      o.rep = Math.round(g.rep || 0);
      o.play = Math.max(g.playMs || 0, s.play || 0);
      o.newer = typeof SAVE_VER !== 'undefined' && g.ver > SAVE_VER;
    } else if (r) {
      o.cleared = r.cycle || 1;
      o.name = r.name || '';
      o.gender = r.gender === 'f' ? 'f' : 'm';
      o.rank = r.rank || '';
      o.stars = r.stars || 0;
    }
    return o;
  },

  // ---------- 現在能不能存 ----------
  // 回傳空字串＝可以存；'title'＝在主畫面（把第一格複製過去）；其他＝不能存的原因
  why() {
    if (typeof Game === 'undefined') return '現在不能存檔。';
    const ph = Game.phase;
    if (ph === 'title') return 'title';
    if (typeof G === 'undefined' || !G || G.day == null) return '現在不能存檔。';
    if (ph !== 'prep' && ph !== 'night') return '營業、結算或劇情進行中不能存檔，等開店前或晚上再存。';
    if (typeof Explore !== 'undefined' && Explore.run) return '外出途中不能存檔，回到客棧再存。';
    const d = document.getElementById('dialog');
    if ((d && d.classList.contains('show')) || UI.telling()) return '對話進行中不能存檔。';   // v200：當天的劇情已經全部記成演過，兩段中間存下來，還沒演的就不會再演了
    const ov = document.getElementById('overlay');
    if (ov && ov.classList.contains('show')) return '這個畫面不能存檔。';
    return '';
  },

  // ---------- 畫面 ----------
  when(t) {
    const d = new Date(t), p = (x) => String(x).padStart(2, '0');
    const y = d.getFullYear() !== new Date().getFullYear() ? `${d.getFullYear()}/` : '';
    return `${y}${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  },
  face(o) {
    try { if (typeof portraitURL !== 'undefined' && typeof PLAYER_LOOKS !== 'undefined') return `<img class="sv63-pt" src="${portraitURL(PLAYER_LOOKS[o.gender], 3)}" alt="">`; } catch (e) { Dbg.err(e); }
    return '<span class="sv63-pt"></span>';
  },
  card(n, why, has1) {
    const s = Slot63.read(n), o = Slot63.info(s), auto = n === 1;
    const no = `<div class="sv63-no"><b>${n}</b><small>${auto ? '自動' : '手動'}</small></div>`;
    let body;
    if (!o) body = `<div class="sv63-info"><span class="sv63-none">${auto ? '還沒有存檔' : '空白'}</span></div>`;
    else if (o.cleared) body = `${Slot63.face(o)}<div class="sv63-info">
        <div class="sv63-l1"><b>${U.esc(o.name)}</b><span>第 ${o.cleared} 周目已走完</span></div>
        <div class="sv63-l2">${U.esc(o.rank)} ${'★'.repeat(Math.min(5, o.stars))}</div>
        <div class="sv63-l3">可以開始第 ${o.cleared + 1} 周目</div></div>`;
    else body = `${Slot63.face(o)}<div class="sv63-info">
        <div class="sv63-l1"><b>${U.esc(o.name)}</b><span>第 ${o.cycle} 周目</span>${o.inn ? `<span>${U.esc(o.inn)}</span>` : ''}</div>
        <div class="sv63-l2"><b>第 ${o.day + 1} 天</b><span>${State.dateStr(o.day)}・${o.night ? '晚上' : '早上'}</span></div>
        <div class="sv63-l3"><span>夥計 ${o.staff} 人</span><span>${o.money.toLocaleString()} 文</span><span>名聲 ${o.rep.toLocaleString()}</span></div>
        <div class="sv63-l4">${o.t ? `<span>存檔時間 ${Slot63.when(o.t)}</span>` : ''}${o.play && typeof Play42 !== 'undefined' ? `<span>遊戲時間 ${Play42.fmt(o.play)}</span>` : ''}</div></div>`;
    const btn = (act, text, ok, cls) => `<button class="btn sm ${cls || ''}" data-act="${act}" data-n="${n}" ${ok ? '' : 'disabled'}>${text}</button>`;
    const title = why === 'title';
    const b = [];
    if (auto && !title && typeof Save106 !== 'undefined') b.push(btn('sv106now', '立即存檔', !why, 'primary'));
    if (!auto) b.push(btn('sv63save', title ? '複製第一格' : '存到這格', title ? has1 : !why));
    if (o) b.push(btn('sv63load', '讀取', !(o.cleared && auto) && !o.newer));
    if (!auto && o) b.push(btn('sv63del', '刪除', true));
    return `<div class="sv63-slot ${auto ? 'auto' : ''} ${o ? '' : 'empty'}">${no}${body}<div class="sv63-btns">${b.join('')}</div></div>`;
  },
  html() {
    const why = Slot63.why(), has1 = why === 'title' && !!Slot63.read(1);
    const note = why === 'title' ? '<p class="hint">在主畫面按「複製第一格」，會把第一格的存檔複製到那一格。</p>'
      : why ? `<p class="hint red">${why}</p>` : '';
    return `<div class="sv63"><h3>存檔</h3>
      <p class="hint">第一格是自動存檔，第二到第五格要自己按才會更新。讀取第二到第五格時，會換到第一格接著玩。</p>${note}
      <div class="sv63-list">${Array.from({ length: Slot63.N }, (_, i) => Slot63.card(i + 1, why, has1)).join('')}</div></div>`;
  },
  open() {
    const m = document.getElementById('modal');
    if (m && m.classList.contains('show') && !m.querySelector('.sv63, .s43')) { UI.toast('請先關閉目前的視窗，再打開存檔'); return; }
    UI.modal(Slot63.html(), [{ text: '關閉' }], { cls: 's43-modal sv63-modal' });
  },
  // 確認視窗：取消就回到存檔列表
  ask(text, yesText, fn) {
    UI.modal(`<div class="sv63-ask">${text}</div>`, [{ text: '取消', fn: () => setTimeout(() => Slot63.open(), 0) }, { text: yesText, cls: 'primary', fn }], { cls: 's43-modal sv63-modal' });
  },
  after(msg) {
    if (typeof Cloud54 !== 'undefined' && Cloud54.poke) Cloud54.poke();
    setTimeout(() => { Slot63.open(); if (msg) UI.toast(msg, 'good'); }, 0);
  },

  // ---------- 寫入一格（空間不夠時先刪最舊的回溯點再試） ----------
  lost: false,   // v208：上一次 put 失敗是因為寫了沒有留住（不是空間不夠）
  put(k, v) {
    Slot63.lost = false;
    for (let i = 0; i < 60; i++) {
      try { localStorage.setItem(k, v); Slot63.lost = !State.kept(k, v); return !Slot63.lost; }   // v208：讀回來比對
      catch (e) { if (!(typeof Regret !== 'undefined' && Regret.trim && Regret.trim())) break; }
    }
    return false;
  },
  // 第一格目前的內容，組成一格手動存檔的文字（遊戲中先把現在的進度存進第一格）
  pack(why) {
    const [sk, ck, gk] = Slot63.runKeys();
    let save;
    if (!why) {
      if (Game.phase === 'night') G.savedPhase = 'night';
      try {
        G.savedAt = Date.now();
        save = JSON.stringify(G);
        if (State.write(G) && typeof Cloud54 !== 'undefined' && Cloud54.poke) Cloud54.poke();
      } finally { delete G.savedPhase; }
    } else save = Slot63.get(sk);
    if (save && !Slot63.json(save)) save = null;
    let clear = Slot63.get(ck); if (clear && !Slot63.json(clear)) clear = null;
    const saga = Slot63.get(gk);
    if (!save && !clear) return null;
    const t = Date.now();
    return `{"v":1,"t":${t},"save":${save || 'null'},"clear":${clear || 'null'},"saga":${JSON.stringify(saga == null ? null : saga)}}`;
  },
  save(n) {
    if (!(n >= 2 && n <= Slot63.N)) return;
    const why = Slot63.why();
    if (why && why !== 'title') { UI.toast(why, 'bad'); return; }
    const go = () => {
      const s = Slot63.pack(why), k = Slot63.key(n);
      if (!s) { UI.toast('第一格沒有存檔可以複製', 'bad'); return; }
      if (!Slot63.put(k, s)) { UI.toast(Slot63.lost ? State.LOST : '存檔失敗了，瀏覽器的儲存空間不夠。可以刪掉用不到的存檔，空出一些位置。', 'bad'); return Slot63.after(); }
      // v106：有登入雲端就等雲端確認存好了才說存好
      if (typeof Save106 !== 'undefined' && Save106.upload) return Save106.upload(`第 ${n} 格`, () => setTimeout(() => Slot63.open(), 0), async () => State.kept(k, s) && await Store210.sure(k));
      Slot63.after(`已存到第 ${n} 格`);
    };
    const old = Slot63.info(Slot63.read(n));
    if (!old) return go();
    Slot63.ask(`<p>第 ${n} 格已經有存檔了，要蓋過去嗎？</p>${Slot63.brief(old)}<p class="red">原本的存檔會不見。</p>`, '蓋過去', go);
  },
  brief(o) {
    if (!o) return '';
    const s = o.cleared ? `${U.esc(o.name)}・第 ${o.cleared} 周目已走完` : `${U.esc(o.name)}・第 ${o.cycle} 周目・第 ${o.day + 1} 天（${State.dateStr(o.day)}・${o.night ? '晚上' : '早上'}）`;
    return `<p class="sv63-brief">${s}${o.t ? `<small>存檔時間 ${Slot63.when(o.t)}</small>` : ''}</p>`;
  },
  del(n) {
    if (!(n >= 2 && n <= Slot63.N)) return;
    const o = Slot63.info(Slot63.read(n));
    if (!o) return;
    Slot63.ask(`<p>要刪除第 ${n} 格的存檔嗎？</p>${Slot63.brief(o)}<p class="red">刪除後無法復原。</p>`, '刪除', () => {
      try { localStorage.removeItem(Slot63.key(n)); } catch (e) { Dbg.err(e); }
      Slot63.after(`已刪除第 ${n} 格`);
    });
  },

  // ---------- 讀取 ----------
  load(n) {
    const s = Slot63.read(n), o = Slot63.info(s);
    if (!o) return;
    if (o.newer) { UI.toast('這份存檔是用比較新的版本存的，請重新整理頁面更新到最新版再讀', 'bad'); return; }
    const title = typeof Game !== 'undefined' && Game.phase === 'title';
    if (n === 1) {
      if (title) { UI.closeModal(); return Game.continueGame(); }
      return Slot63.ask('<p>要讀取第一格的自動存檔嗎？</p>' + Slot63.brief(o) + '<p class="red">上次自動存檔之後的進度會不見。</p>', '讀取', () => Slot63.reload(1));
    }
    const cur = Slot63.info(Slot63.read(1));
    Slot63.ask(`<p>要讀取第 ${n} 格嗎？</p>${Slot63.brief(o)}${cur ? `<p class="red">第一格的自動存檔會換成這一份${title ? '' : '，目前還沒存的進度也會不見'}。</p>` : ''}`, '讀取', () => {
      const old = {}; for (const k of Slot63.runKeys().concat(SNAP_KEY)) { const v = Slot63.get(k); if (v != null) old[k] = v; }
      if (!Slot63.swap(s)) return Slot63.after();
      if (!title) return Slot63.reload(n, old);
      UI.closeModal();
      if (s.save) { Game.continueGame(); UI.toast(`已讀取第 ${n} 格`, 'good'); }
      else { Game.showTitle(); UI.toast(`已讀取第 ${n} 格，可以開始第 ${o.cleared + 1} 周目`, 'good'); }
      if (typeof Cloud54 !== 'undefined' && Cloud54.poke) Cloud54.poke();
    });
  },
  // 把一格換到第一格。換到一半空間不夠就整組還原
  swap(s) {
    const [sk, ck, gk] = Slot63.runKeys(), keys = {};
    if (s.save) keys[sk] = JSON.stringify(s.save);
    if (s.clear) keys[ck] = JSON.stringify(s.clear);
    if (s.saga != null) keys[gk] = String(s.saga);
    let ok = false;
    for (let i = 0; i < 20 && !ok; i++) {
      ok = State.swapStore(keys, [sk, ck, gk]);
      if (!ok && !(typeof Regret !== 'undefined' && Regret.trim && Regret.trim())) break;
    }
    if (!ok) { UI.toast('讀取失敗了，瀏覽器的儲存空間不夠。目前的進度沒有變動。', 'bad'); return false; }
    // 回溯點：同一場遊戲只留存檔那天以前的；別場遊戲的回溯點本來就不會被用到
    try {
      const sn = typeof SNAP_KEY !== 'undefined' ? SNAP_KEY : 'yunlai_inn_snaps_v1';
      const st = Slot63.json(Slot63.get(sn));
      if (st && st.days && s.save && st.run && st.run === s.save.runId) {
        let cut = false;
        for (const d of Object.keys(st.days)) if (+d > (s.save.day || 0)) { delete st.days[d]; cut = true; }
        if (cut) localStorage.setItem(sn, JSON.stringify(st));
      }
      if (typeof Regret !== 'undefined') Regret.st = null;
    } catch (e) { Dbg.err(e); }
    return true;
  },
  // 遊戲中讀檔：重新整理頁面後接著玩。old：換掉以前第一格的內容（換不過去、玩家決定不讀了就放回去）
  reload(n, old) {
    try { sessionStorage.setItem(Slot63.GO, String(n)); } catch (e) { Dbg.err(e); }
    // 重新整理之前，遊戲別再把舊的進度寫回去（遊玩時間每 10 秒會存一次）
    State.freeze();
    const held = typeof Cloud54 !== 'undefined' && Cloud54.hold;
    if (typeof Cloud54 !== 'undefined') Cloud54.hold = true;
    State.leave(() => location.reload(), { text: '正在讀取存檔……', back: '先不讀了，接著玩', stay: () => Slot63.stay(old, held) });
  },
  // v208：重新整理失敗，玩家留在原本這一頁：第一格放回原本的，再把現在的進度存起來
  stay(old, held) {
    try { sessionStorage.removeItem(Slot63.GO); } catch (e) { Dbg.err(e); }
    if (old && Object.keys(old).length) State.swapStore(old, Slot63.runKeys().concat(SNAP_KEY));
    if (typeof Regret !== 'undefined') Regret.st = null;
    if (typeof Cloud54 !== 'undefined') Cloud54.hold = !!held;
    if (!Slot63.why() && typeof Save106 !== 'undefined') Save106.write();
    if (typeof Cloud54 !== 'undefined' && Cloud54.poke) Cloud54.poke();
  },
  resume() {
    let n = null; try { n = sessionStorage.getItem(Slot63.GO); sessionStorage.removeItem(Slot63.GO); } catch (e) { Dbg.err(e); }
    if (!n || typeof Game === 'undefined' || Game.phase !== 'title') return;
    if (n === 'cloud') { if (State.hasSave()) Cloud54.gate(() => Game.continueGame(), true); return; }   // v205：在標題按了「繼續遊戲」，等到雲端比較新的那份換進來
    if (State.hasSave()) { Game.continueGame(); if (Game.phase !== 'title') UI.toast(n === '1' ? '已讀取第一格的自動存檔' : `已讀取第 ${n} 格`, 'good'); }
    else UI.toast(`已讀取第 ${n} 格`, 'good');
  },
  any() { for (let n = 1; n <= Slot63.N; n++) if (Slot63.read(n)) return true; return false; },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // 第一格的存檔時間：每次寫主存檔都記下來
  if (typeof State !== 'undefined' && State.write) {
    const w0 = Layers.below('State.write', 'v63slots', State);
    Layers.add('State.write', 'v63slots', function (g) { try { if (g && typeof g === 'object') g.savedAt = Date.now(); } catch (e) { Dbg.err(e); } return w0.apply(this, arguments); }, State);
  }

  // 主畫面：「繼續遊戲」下面多一顆「讀取存檔」
  if (typeof Game !== 'undefined' && Game.showTitle) {
    const t0 = Layers.below('Game.showTitle', 'v63slots', Game);
    Layers.add('Game.showTitle', 'v63slots', function () {
      const r = t0.apply(this, arguments);
      try {
        const c = document.querySelector('#overlay .title-btns [data-act="continue"]');
        if (c && !document.querySelector('#overlay [data-act="sv63open"]')) c.insertAdjacentHTML('afterend', `<button class="btn big" data-act="sv63open" ${Slot63.any() ? '' : 'disabled'}>讀取存檔</button>`);
      } catch (e) { Dbg.err(e); }
      return r;
    }, Game);
    // 開新遊戲的提醒
    const an0 = Layers.below('Game.askName', 'v63slots', Game);
    if (an0) Layers.add('Game.askName', 'v63slots', function () {
      const r = an0.apply(this, arguments);
      try { const h = document.querySelector('#modal .modal-body .hint.red'); if (h && /覆蓋原本的存檔/.test(h.textContent)) { const o = Slot63.info(Slot63.read(1)); h.textContent = `開始新遊戲會覆蓋第一格的自動存檔${o && !o.cleared ? `（第 ${o.cycle} 周目第 ${o.day + 1} 天）` : ''}，第二到第五格不會動。`; } } catch (e) { Dbg.err(e); }
      return r;
    }, Game);
  }

  // 雲端存檔選進度時：卡片上多寫有幾格手動存檔
  if (typeof Cloud54 !== 'undefined' && Cloud54.infoOf && Cloud54.card) {
    const i0 = Layers.below('Cloud54.infoOf', 'v63slots', Cloud54);
    Layers.add('Cloud54.infoOf', 'v63slots', function (keys) {
      const o = i0.apply(this, arguments);
      try { o.slots = Object.keys(keys || {}).filter(k => /^yunlai_slot[2-9]_v1$/.test(k)).length; } catch (e) { Dbg.err(e); }
      return o;
    }, Cloud54);
    const c0 = Layers.below('Cloud54.card', 'v63slots', Cloud54);
    Layers.add('Cloud54.card', 'v63slots', function (o) {
      const h = c0.apply(this, arguments);
      return o && o.slots ? h.replace(/(<small>|<\/div>$)/, `<span>手動存檔 ${o.slots} 格</span>$1`) : h;
    }, Cloud54);
  }

  UI.onAct(['sv63open', 'sv63save', 'sv63load', 'sv63del'], function (a, ds, _el, next) {
    switch (a) {
      case 'sv63open': return Cloud54.gate(() => Slot63.open());   // v205：標題畫面先等跟雲端比對完
      case 'sv63save': return Slot63.save(+ds.n);
      case 'sv63load': return Slot63.load(+ds.n);
      case 'sv63del': return Slot63.del(+ds.n);
    }
    return next();
  }, 'v63slots.js');

  // 頂端列：「設定」左邊放一顆「存檔」；標題畫面不放（那裡已有「讀取存檔」）
  const mount = () => {
    if (typeof BGM === 'undefined' || !BGM.ui || !BGM.ui.w) return;
    const w = BGM.ui.w, set = w.querySelector('.set43-btn');
    let b = w.querySelector('.sv63-btn');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button'; b.className = 'sv63-btn'; b.textContent = '存檔'; b.setAttribute('aria-label', '存檔');
      b.addEventListener('click', (e) => { e.stopPropagation(); if (BGM.unlock) BGM.unlock(); Synth.sfx('tick'); Slot63.open(); });
    }
    if (set && b.nextSibling !== set) w.insertBefore(b, set);
    else if (!set && !b.parentNode) w.appendChild(b);
    b.style.display = typeof Game !== 'undefined' && Game.phase === 'title' ? 'none' : '';
  };
  if (typeof UI !== 'undefined' && UI.renderTop) {
    const rt0 = Layers.below('UI.renderTop', 'v63slots', UI);
    Layers.add('UI.renderTop', 'v63slots', function () { const out = rt0.apply(this, arguments); try { mount(); } catch (e) { Dbg.err(e); } return out; }, UI);
  }
  if (typeof Game !== 'undefined' && Game.showTitle) {
    const st0 = Layers.below('Game.showTitle', 'v63slots#2', Game);
    Layers.add('Game.showTitle', 'v63slots#2', function () { const out = st0.apply(this, arguments); try { mount(); } catch (e) { Dbg.err(e); } return out; }, Game);
  }

  const boot = () => {
    try { mount(); } catch (e) { Dbg.err(e); }
    setTimeout(() => { try { mount(); } catch (e) { Dbg.err(e); } }, 600);
    // 其他檔案的包裝（晚上存檔接回晚上等）在載入後 30 毫秒才掛好，等它們掛完再接著玩
    setTimeout(() => Store210.ready.then(() => { try { Slot63.resume(); } catch (e) { console.error(e); } }), 250);   // v210：兩份存檔比完再接著玩
  };
  if (document.readyState === 'complete') boot(); else Boot.onLoad(boot);
})();
