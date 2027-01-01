// 系統第 1 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v28cycle、v29ios

;
// ===== [v28cycle.js] 多周目：上一輪去過的祕境一開始就開 =====
// ============================================================
//  v28 多周目：
//  1. 上一輪去過的祕境，這一輪不用再等月份、地圖、傳聞（v245：但客棧等級和名聲要先做到 AreaMemo.AGAIN 那麼多，見下面）
//     ——但樓層要重新走：縮地符只認「這一輪」到過的樓層，沒走到的一樣飛不過去
//  2. 上一輪加入過的踢館勁敵（甜姑、海老大），這一輪踢館打完不論輸贏都會上門
//  3. 數值：讓全蒐集最快能在三周目完成（二、三周目的頭目略為下修，三月的料理踢館略為下修）
//  記錄：G.areaSeen（這一輪去過）、G.areaPrev（以前去過，繼承自 carry.areas）
// ============================================================
const AreaMemo = {
  bossArea: null,
  // v245（作者 2027-01-01「第二周目起，祕境進入新增額外限制，除了後山礦坑跟桃溪」）：二周目起，這一輪的客棧要幾級、名聲要多少才進得去。
  //   礦坑、桃溪河畔不列在這裡，照舊一開始就能去。這一輪已經開放過的不會再關上（舊存檔、名聲後來掉了都一樣）
  AGAIN: { tomb: [2, 300], fox: [3, 1400], mech: [3, 2000], sword: [4, 2900], star: [4, 3500], hulao: [4, 4100], guixu: [4, 4300], xia: [5, 5200], jing: [5, 5500], yunque: [5, 6000] },
  // 這個祕境這一輪要不要看上面那張表：[客棧等級, 名聲] 或 null
  again(id) {
    const r = AreaMemo.AGAIN[id];
    if (!r || typeof G === 'undefined' || !G || !(typeof Cycle !== 'undefined' && Cycle.n && Cycle.n() >= 2)) return null;
    return (G.areaSeen && G.areaSeen[id]) || (G.story && G.story.mapOpen && G.story.mapOpen['area:' + id] != null) ? null : r;
  },
  // 列在外出頁的條件（legends 的 Secrets.conds 用）；base 是這個祕境原本的條件。去過的地方把數字寫清楚，沒去過的照原本的寫法
  conds(id, base) {
    const r = AreaMemo.again(id); if (!r) return base;
    const been = AreaMemo.prev(id);
    const inn = { text: `客棧 Lv${r[0]}`, short: been ? `客棧 Lv${r[0]}（現在 Lv${G.innLevel}）` : '客棧還不夠大', ok: () => G.innLevel >= r[0] };
    const rep = { text: `名聲 ${r[1]}`, short: been ? `名聲 ${r[1]}（現在 ${Math.floor(G.rep)}）` : '名聲還不夠響亮', ok: () => G.rep >= r[1] };
    return been ? [{ text: '上一輪去過，路還記得', ok: () => true }, inn, rep] : [...base.filter(c => !/^名聲/.test(c.text)), inn, rep];
  },
  // 還差什麼（一句話）；都夠了回傳空字串。荒山古墓沒有傳聞和條件表，直接用這一句
  lack(id) {
    const miss = AreaMemo.conds(id, []).filter(c => !c.ok());
    return miss.length ? '要' + miss.map(c => c.short).join('、') : '';
  },
  // 頭目 → 所在祕境（舊存檔沒有 carry.areas 時，用「以前打倒過的頭目」推回去）
  map() {
    if (AreaMemo.bossArea) return AreaMemo.bossArea;
    const m = {};
    if (typeof EX_EVENTS !== 'undefined') for (const k in EX_EVENTS) {
      const b = EX_EVENTS[k] && EX_EVENTS[k].boss; if (!b || !/^boss_/.test(k)) continue;
      const fid = k.slice(5);
      for (const a in DUNGEONS) if ((DUNGEONS[a].floors || []).some(f => f.id === fid)) m[b] = a;
    }
    return (AreaMemo.bossArea = m);
  },
  ng() { return typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng(); },
  prev(id) {
    if (typeof G === 'undefined' || !G || !AreaMemo.ng()) return false;
    if (G.areaPrev && G.areaPrev[id]) return true;
    const C = (typeof Cycle !== 'undefined' && Cycle.carry && Cycle.carry()) || {};
    if ((C.areas || []).includes(id)) return true;
    const M = AreaMemo.map();
    return (C.bosses || []).some(b => M[b] === id);
  },
  // 這一輪能不能直接開：以前去過，這個祕境本來就屬於這個周目，客棧和名聲也夠了
  open(id) {
    const a = DUNGEONS[id]; if (!a || a.town || a.hide245) return false;
    const n = typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1;
    if ((a.c3 && n < 3) || (a.ng && n < 2)) return false;
    return AreaMemo.prev(id) && !AreaMemo.lack(id);
  },
  all() { return [...new Set([...Object.keys((G && G.areaPrev) || {}), ...Object.keys((G && G.areaSeen) || {})])]; },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const u0 = Layers.below('Explore.unlocked', 'v28cycle', Explore);
  Layers.add('Explore.unlocked', 'v28cycle', function (id) { return AreaMemo.open(id) ? { ok: true, memo: true } : u0.apply(this, arguments); }, Explore);
  if (typeof Secrets !== 'undefined') {
    const c0 = Layers.below('Secrets.check', 'v28cycle', Secrets);
    Layers.add('Secrets.check', 'v28cycle', function (kind, id) { return kind === 'area' && AreaMemo.open(id) ? { ok: true, memo: true } : c0.apply(this, arguments); }, Secrets);
  }
  const b0 = Layers.below('Explore.begin', 'v28cycle', Explore);
  Layers.add('Explore.begin', 'v28cycle', function (areaId) {
    const out = b0.apply(this, arguments);
    if (out !== false && G && Explore.run && Explore.run.areaId === areaId && DUNGEONS[areaId] && !DUNGEONS[areaId].town) { G.areaSeen = G.areaSeen || {}; G.areaSeen[areaId] = true; }
    return out;
  }, Explore);
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    Cycle.onRecord(function (r) {
      if (r && r.carry) {
        const C0 = (Cycle.carry && Cycle.carry()) || {}, M = AreaMemo.map();
        r.carry.areas = [...new Set([...(C0.areas || []), ...AreaMemo.all(), ...(r.carry.bosses || []).map(b => M[b]).filter(Boolean)])];
      }
    }, 'v28cycle.js');
    Cycle.onApply(function (g, rec) {
      if (g) { g.areaPrev = {}; g.areaSeen = {}; for (const id of ((rec && rec.carry && rec.carry.areas) || [])) g.areaPrev[id] = true; }
    }, 'v28cycle.js');
  }
  // 地點說明：提醒樓層要重走
  for (const k in DUNGEONS) {
    const a = DUNGEONS[k]; if (a.town) continue;
    const d = Object.getOwnPropertyDescriptor(a, 'desc'); if (!d) continue;
    const get = d.get ? d.get.bind(a) : () => d.value;
    Object.defineProperty(a, 'desc', { configurable: true, enumerable: true, get() {
      const s = get();
      try { if (typeof G !== 'undefined' && G && AreaMemo.open(k) && !((G.dungeon.reach || {})[k] > 1)) return s + '<br><span class="climate">【舊地重遊】上一輪來過，路還記得。樓層要重新走，縮地符也只能到這一輪走過的樓層。</span>'; if (typeof G !== 'undefined' && G && AreaMemo.again(k) && AreaMemo.prev(k)) return s + '<br><span class="climate">【舊地重遊】上一輪來過，路還記得。這一輪要先把客棧的生意做起來，家裡有人顧著，才走得開。</span>'; } catch (e) { Dbg.err(e); }
      return s;
    } });
  }
})();

// ---------- 上一輪加入過的踢館勁敵：打完就來 ----------
(function () {
  if (typeof Rivals === 'undefined' || !Rivals.check) return;
  const c0 = Layers.below('Rivals.check', 'v28cycle', Rivals);
  Layers.add('Rivals.check', 'v28cycle', function () {
    const fix = [];
    try {
      if (G && G.duelResults && AreaMemo.ng()) {
        const met = ((Cycle.carry && Cycle.carry()) || {}).met || [];
        const all = Cycle.n() >= 3;   // 三周目起：打過就來，不論輸贏
        for (const r of RIVALS) if ((all || met.includes(r.id)) && G.duelResults[r.m] && G.duelResults[r.m] !== 'win' && !G.companions[r.id]) { fix.push([r.m, G.duelResults[r.m]]); G.duelResults[r.m] = 'win'; }
      }
    } catch (e) { Dbg.err(e); }
    let out;
    try { out = c0.apply(this, arguments); } finally { for (const [m, v] of fix) G.duelResults[m] = v; }
    // 三周目起：比武輸了，對手也會留下還沒學過的那道菜
    try {
      if (G && G.duelResults && Cycle.n() >= 3) for (let m = 1; m <= 12; m++) {
        const ch = CHALLENGERS[m - 1], rc = ch && ch.reward && ch.reward.recipe;
        if (rc && G.duelResults[m] === 'lose' && !G.recipes[rc] && State.learn(rc)) {
          if (typeof Journal !== 'undefined') Journal.add('📜', `${ch.name}託人送來「${RECIPE[rc].name}」的做法：「下回練好了再比。」`);
          if (typeof UI !== 'undefined' && UI.toast && !(typeof Explore !== 'undefined' && Explore.headless)) UI.toast(`${ch.name}託人送來菜譜「${RECIPE[rc].name}」`);
        }
      }
    } catch (e) { Dbg.err(e); }
    return out;
  }, Rivals);
})();

// ---------- 數值 ----------
(function () {
  // 每一行用自己的記號：同一隻在兩行都有時，兩次削弱都要算（共用記號的話第二行會被跳過）
  const mul = (id, k, v, tag) => { const e = ENEMIES[id], f = '_v28' + k + tag; if (e && !e[f]) { e[f] = true; e[k] = +(((e[k] || 1) * v).toFixed(3)); } };
  if (typeof C3_BOSSES !== 'undefined') for (const id of C3_BOSSES) { mul(id, 'hp', 0.88, 'a'); mul(id, 'atk', 0.95, 'a'); }
  for (const id of ['wuxiang', 'deepwhale', 'tianshu', 'ferrylord']) { mul(id, 'hp', 0.9, 'b'); mul(id, 'atk', 0.93, 'b'); }
  for (const id of ['guiao', 'qianhui']) { mul(id, 'hp', 0.85, 'c'); mul(id, 'atk', 0.94, 'c'); }
})();


// ---------- 擂台的名聲跨周目累計 ----------
(function () {
  if (typeof Skills === 'undefined' || !Skills.arenaWins) return;
  const aw0 = Layers.below('Skills.arenaWins', 'v28cycle', Skills);
  // 前幾輪累計的勝場記在 G.arenaWinsPrev（G.arenaPrev 是 v25arena 記「上一場的出賽名單」用的陣列，不能共用）
  const prevWins = () => {
    if (!G) return 0;
    if (typeof G.arenaPrev === 'number' || typeof G.arenaPrev === 'string') { const n = parseInt(G.arenaPrev, 10); if (!(G.arenaWinsPrev > 0)) G.arenaWinsPrev = n > 0 ? n : 0; G.arenaPrev = []; }   // 舊存檔
    return G.arenaWinsPrev > 0 ? G.arenaWinsPrev : 0;
  };
  Layers.add('Skills.arenaWins', 'v28cycle', function () { return aw0.call(Skills) + prevWins(); }, Skills);
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    Cycle.onRecord(function (r) {
      if (r && r.carry) { r.carry.arenaWins = Skills.arenaWins(); }
    }, 'v28cycle.js');
    Cycle.onApply(function (g, rec) {
      if (g) { const n = parseInt(rec && rec.carry && rec.carry.arenaWins, 10); g.arenaWinsPrev = n > 0 ? n : 0; g.arenaPrev = []; }
    }, 'v28cycle.js');
  }
})();

// ---------- 多周目：料理踢館輸了，沒學過的那道菜也拿得到 ----------
// 二周目：平手、惜敗（對手九成二以上）就給；三周目起：輸了也給。
(function () {
  if (typeof Duel === 'undefined' || !Duel.settle) return;
  const s0 = Layers.below('Duel.settle', 'v28cycle', Duel);
  Layers.add('Duel.settle', 'v28cycle', function () {
    const res = s0.apply(this, arguments);
    try {
      const rw = this.ch && this.ch.reward, n = Cycle.n ? Cycle.n() : 1;
      if (res && !res.won && !this.sp && rw && rw.recipe && !G.recipes[rw.recipe] && (n >= 3 || (n >= 2 && (res.close || res.draw))) && State.learn(rw.recipe)) {
        const nm = RECIPE[rw.recipe].name;
        res.pity = nm;
        if (typeof Journal !== 'undefined') Journal.add('📜', `${this.ch.name}臨走留下了「${nm}」的做法：「${res.draw ? '沒分出高下，下回再比' : '下回練好了再比'}。」`);
      }
    } catch (e) { Dbg.err(e); }
    return res;
  }, Duel);
  const f0 = Layers.below('Duel.finish', 'v28cycle', Duel);
  Layers.add('Duel.finish', 'v28cycle', function () {
    const d0 = typeof UI !== 'undefined' && UI.dialog, self = this;
    if (d0) UI.dialog = function (lines, cb) {
      UI.dialog = d0;
      const res = self.result;
      if (res && res.pity && Array.isArray(lines)) lines.push(['narr', `${self.ch.name}臨走之前把一張方子壓在碗底，說：「${res.draw ? '今天沒分出高下' : '等你們練好了'}，下回再比。」學會了菜譜「${res.pity}」。`]);
      return d0.call(UI, lines, cb);
    };
    try { return f0.apply(this, arguments); } finally { if (d0 && UI.dialog !== d0) UI.dialog = d0; }
  }, Duel);
})();

// ---------- 多周目：上一輪相處過的蘇嵐，比較容易留下 ----------
(function () {
  if (typeof Story === 'undefined' || !Story.qingDecide) return;
  const q0 = Layers.below('Story.qingDecide', 'v28cycle', Story);
  Layers.add('Story.qingDecide', 'v28cycle', function () {
    const c = G.companions.qing; let back = null;
    try { if (AreaMemo.ng() && c && Story.f('qingTalk') === 'stay' && c.aff >= 35 && c.aff < QING_STAY_AFF) { back = c.aff; c.aff = QING_STAY_AFF; } } catch (e) { Dbg.err(e); }
    const out = q0.apply(this, arguments);
    if (back != null && c) c.aff = Math.max(back, c.aff - (QING_STAY_AFF - back));
    return out;
  }, Story);
})();

// ---------- 三周目的比武、雷羽鳳卵 ----------
(function () {
  if (typeof ARENA_TUNE !== 'undefined' && !ARENA_TUNE._v28) {
    ARENA_TUNE._v28 = true;
    for (const m in ARENA_TUNE) { const T = ARENA_TUNE[m]; if (T && T.c3) { T.c3 = Object.assign({}, T.c3, { atk: +(T.c3.atk * 0.88).toFixed(3), hp: +((T.c3.hp || 1) * 0.92).toFixed(3) }); } }
  }
  if (ENEMIES.thunderroc && ENEMIES.thunderroc.drop && ENEMIES.thunderroc.drop[0] === 'thunderegg') ENEMIES.thunderroc.drop = ['thunderegg', 0.3];
})();

;
// ===== [v29ios.js] 手機（iOS）全螢幕與音樂 =====
// ============================================================
//  v29：手機（特別是 iOS）全螢幕與音樂
//  ・iOS 沒有網頁全螢幕：從 Safari「分享 → 加入主畫面」開啟，就是沒有網址列的全螢幕（manifest.json＋apple-* meta）
//  ・iOS 的聲音：要在手指「放開」的那一下才算數（touchend／click）；mp3 共用一個播放器；靜音鍵不影響
//  （載入順序：… → bgm → synth → v28score → v25sfx → v29ios → ui → main）
// ============================================================
const IOS29 = {
  is: typeof navigator !== 'undefined' && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)),
  standalone() { return typeof window !== 'undefined' && ((window.matchMedia && window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) || window.navigator.standalone === true); },
  real: null, cur: null,
  // ---------- v128：iOS 的背景音樂 ----------
  // ・全部曲子共用一個播放器（BGM.el 在 audio-01.js 呼叫 IOS29.player）。合併檔案以後這支比 audio-01 早載入，
  //   原本「載入時把 BGM.el 換掉」的寫法沒裝上，iOS 變成每首各一個播放器、淡入淡出完全沒作用
  // ・iOS 不能用程式調 <audio> 的音量：接到 WebAudio 的音量節點上（Synth 的 AudioContext），淡入淡出才聽得出來；接不上就照舊（音量歸零當成靜音）
  // ・共用播放器換曲要換檔案，會從頭放：換走時記下位置，換回來再跳過去，跟電腦上一樣接著放（戰鬥曲照舊從頭）
  node: null, gain: null, errs: {},
  ensure() {
    if (IOS29.real) return IOS29.real;
    const real = IOS29.real = new Audio();
    real.loop = true; real.preload = 'auto'; real.setAttribute('playsinline', '');
    real.addEventListener('error', () => { const k = IOS29.cur; if (k && IOS29.errs[k]) IOS29.errs[k](); });
    return real;
  },
  route() {
    if (IOS29.node !== null) return;
    try {
      if (typeof Synth === 'undefined' || !Synth.init || !Synth.init()) return;   // 還沒有 AudioContext：下次再接
      const C = Synth.ctx;
      IOS29.node = C.createMediaElementSource(IOS29.ensure());
      IOS29.gain = C.createGain(); IOS29.gain.gain.value = 0;
      IOS29.node.connect(IOS29.gain); IOS29.gain.connect(C.destination);
    } catch (e) { IOS29.node = false; IOS29.gain = null; }
  },
  level(p) {
    const real = IOS29.ensure();
    if (IOS29.gain) { real.muted = false; try { IOS29.gain.gain.value = p._muted ? 0 : Math.max(0, Math.min(1, p._vol)); } catch (e) { Dbg.err(e); } return; }
    real.muted = p._muted || p._vol <= 0.001 && !(typeof BGM !== 'undefined' && BGM.fades.some(f => f.a === p && f.to > 0));
  },
  player(key) {
    const real = IOS29.ensure();
    const url = () => BGM.custom[key] || (BGM_DIR + encodeURIComponent(BGM_TRACKS[key]) + '.mp3');
    const p = {
      key, loop: true, _vol: 0, _muted: false, _rate: 1, _pos: 0, _restart: false,
      get src() { return url(); }, set src(v) { },
      get paused() { return IOS29.cur !== key || real.paused; },
      get volume() { return this._vol; },
      set volume(v) { this._vol = v; if (IOS29.cur === key) IOS29.level(p); },
      get muted() { return this._muted; },
      set muted(v) { this._muted = !!v; if (IOS29.cur === key) IOS29.level(p); },
      // v122：播放速度（BGM.update 會調，頭目第二階段以後放快一點）；換曲時跟著換
      get playbackRate() { return this._rate; },
      set playbackRate(v) { this._rate = v; if (IOS29.cur === key) { try { real.playbackRate = v; } catch (e) { Dbg.err(e); } } },
      get currentTime() { return IOS29.cur === key ? real.currentTime : this._pos; },
      set currentTime(v) { if (IOS29.cur === key) { try { real.currentTime = v; } catch (e) { Dbg.err(e); } } else { p._pos = v; p._restart = !v; } },
      addEventListener(t, fn) { if (t === 'error') IOS29.errs[key] = fn; },
      play() {
        IOS29.route();
        if (IOS29.cur !== key || !real.src) {
          const o = IOS29.cur && typeof BGM !== 'undefined' && BGM.audio[IOS29.cur];
          if (o && o !== p) { try { o._pos = real.currentTime || 0; } catch (e) { Dbg.err(e); } }
          IOS29.cur = key; real.src = url();
          const at = p._restart ? 0 : (p._pos || 0); p._restart = false;
          if (at > 0) real.addEventListener('loadedmetadata', () => { if (IOS29.cur === key) { try { real.currentTime = at; } catch (e) { Dbg.err(e); } } }, { once: true });
        }
        IOS29.level(p);
        try { if (real.playbackRate !== p._rate) real.playbackRate = p._rate; } catch (e) { Dbg.err(e); }
        return real.play();
      },
      pause() { if (IOS29.cur === key) { try { p._pos = real.currentTime || 0; } catch (e) { Dbg.err(e); } real.pause(); } },
    };
    return p;
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // 把 WebAudio 算成「播放媒體」：iPhone 側邊的靜音鍵撥下去也聽得到
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { Dbg.err(e); }

  // 手指放開、點擊也算「點了一下」
  const again = () => {
    try { if (typeof Synth !== 'undefined' && Synth.init && Synth.init()) { Synth.resume(); Synth.vol(); } } catch (e) { Dbg.err(e); }
    try {
      if (typeof BGM !== 'undefined' && BGM.ready) {
        if (!BGM.unlocked) BGM.unlock();
        else if (!BGM.hidden && BGM.cur && !BGM.syn(BGM.cur)) { const a = BGM.audio[BGM.cur]; if (!a || a.paused) BGM.play(BGM.cur); }
      }
    } catch (e) { Dbg.err(e); }
  };
  ['touchend', 'click', 'pointerup'].forEach(t => window.addEventListener(t, again, { capture: true, passive: true }));

  // iOS 的 mp3：全部曲子共用一個播放器，v128 起寫在上面的 IOS29.player，由 BGM.el 接上

  // ---------- 全螢幕 ----------
  const css = document.createElement('style');
  css.textContent = `
    /* v114：從主畫面開啟時，body 原本也讓出一次安全區；v42m 之後 #app 已經讓過了，兩邊加起來上面多出一整排空白。
       安全區只留 css/v42m.css 那一份（#app、狀態列遮罩、貼邊的按鈕） */
    html.pwa29, html.pwa29 body { overscroll-behavior: none; -webkit-touch-callout: none; }
    .fs29-tip { position: fixed; left: 8px; right: 8px; bottom: calc(8px + env(safe-area-inset-bottom, 0px)); z-index: 9999; background: #2a1a12; color: #f4e4c0; border: 2px solid #c8a050; border-radius: 8px; padding: 10px 40px 10px 12px; font-size: 14px; line-height: 1.5; box-shadow: 0 4px 16px rgba(0,0,0,.5); }
    .fs29-tip b { color: #ffd870; }
    .fs29-tip button { position: absolute; top: 4px; right: 4px; width: 32px; height: 32px; border: 0; background: none; color: #f4e4c0; font-size: 20px; }
    .fs29-btn { position: fixed; right: 6px; bottom: calc(6px + env(safe-area-inset-bottom, 0px)); z-index: 9998; width: 36px; height: 36px; border-radius: 8px; border: 2px solid #c8a050; background: rgba(42,26,18,.85); color: #f4e4c0; font-size: 18px; line-height: 1; }
  `;
  document.head.appendChild(css);
  if (IOS29.standalone()) document.documentElement.classList.add('pwa29');

  // v183：全螢幕的開關也放進「設定」（ui-03 的 Set43）。右下角這顆在遊戲中會蓋住「開門營業」「進入夜晚」，只留在標題畫面（css 的 v183ui）
  IOS29.canFs = () => {
    const el = document.documentElement;
    return !!(el.requestFullscreen || el.webkitRequestFullscreen) && !(IOS29.is && /iPhone|iPod/.test(navigator.userAgent)) && !IOS29.standalone();
  };
  IOS29.fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  IOS29.fsToggle = () => {
    const d = document, el = d.documentElement;
    try {
      const q = IOS29.fsOn() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      if (q && q.catch) q.catch((e) => Dbg.err(e, '全螢幕'));   // 瀏覽器不准時是用 promise 回報的
    } catch (e) { Dbg.err(e); }
  };

  const ready = () => {
    const touch = navigator.maxTouchPoints > 0;
    // 支援網頁全螢幕的裝置（Android、iPad、電腦）：右下角一顆按鈕
    if (IOS29.canFs() && touch) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fs29-btn'; b.textContent = '⛶'; b.setAttribute('aria-label', '全螢幕');
      b.addEventListener('click', IOS29.fsToggle);
      document.body.appendChild(b);
    }
    // iPhone／iPad 的 Safari：提示加入主畫面（只提示一次）
    let seen = false; try { seen = localStorage.getItem('inn_fs_tip') === '1'; } catch (e) { Dbg.err(e); }
    if (IOS29.is && !IOS29.standalone() && !seen) {
      const t = document.createElement('div');
      t.className = 'fs29-tip';
      t.innerHTML = '想要<b>全螢幕</b>遊玩：點 Safari 下方的<b>分享</b>按鈕 → <b>加入主畫面</b>，再從主畫面的圖示開啟。<br><small>主畫面版的存檔和 Safari 裡的是分開的。</small><button type="button" aria-label="關閉">×</button>';
      t.querySelector('button').addEventListener('click', () => { t.remove(); try { localStorage.setItem('inn_fs_tip', '1'); } catch (e) { Dbg.err(e); } });
      document.body.appendChild(t);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
