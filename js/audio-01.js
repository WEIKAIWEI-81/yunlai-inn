// 聲音第 1 包：原本的 6 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：bgm、synth、v28score、v33music、v58bgm、v59bossmusic

;
// ===== [bgm.js] 場景換曲、mp3播放與音量鈕 =====
// ============================================================
//  v22：背景音樂
//  ・依場景自動換曲：客棧、夜裡出門的每座祕境、一般戰鬥、頭目戰、戰鬥系踢館（擂台）、經營系踢館、十二月天子品評
//  ・換曲時淡出淡入；祕境的曲子打完架會從剛才停下的地方接著放，戰鬥曲每一場從頭開始
//  ・頂端列最右邊有喇叭（靜音）和音量滑桿；標題畫面在右上角。設定存在瀏覽器裡
//  ・音樂檔放在 index.html 旁邊的 BGM 資料夾；找不到檔案就安靜地跳過，不影響遊戲
//  （載入順序：… → summit → bgm → ui → main）
// ============================================================

const BGM_DIR = 'BGM/';
const BGM_TRACKS = {
  inn: '雲來客棧',
  market: '桃溪夜市', river: '桃溪河畔',
  quarry: '後山礦坑', tomb: '荒山古墓', fox: '狐仙古林', mech: '偃師地宮', sword: '孤峰劍冢',
  xia: '流霞仙島', guixu: '歸墟海眼', jing: '鏡淵', yunque: '雲海天闕',
  battle: '一般戰鬥', boss: 'BOSS 戰',
  arena: '客棧前院・比武擂台（戰鬥系踢館）',
  cook: '經營系踢館・料理對決',
  emperor: '御膳房總管・天子品評（十二月決賽）',
};
// 沒有專屬曲子的祕境，借用氣氛最接近的
const BGM_AREA_ALIAS = { star: 'yunque', hulao: 'sword', arena: 'arena' };
const BGM_RESTART = ['battle', 'boss', 'arena', 'cook', 'emperor'];   // 每次進場都從頭放
const BGM_FADE = 1200;   // 淡出淡入（毫秒）；v128 起只當預設值，實際長度看下面
// v128（2026-12-17 使用者決定）：換曲時先把舊曲淡出、再淡入新曲（接著放的曲子也一樣），不再兩首疊在一起
const BGM_FADE_OUT = 900, BGM_FADE_IN = 1500;   // 一般換曲：淡出、淡入（毫秒）
const BGM_FADE_QUICK = [450, 800];               // 換到戰鬥曲：快一點，免得開打很久才聽到
const BGM_FIGHT = /^(battle\d*|boss|finalboss|elite86|b_.+)$/;   // 戰鬥類的曲子
const BGM_AFTER = 1000;                          // v128：打完仗先停 1 秒，再換回祕境的曲子
const BGM_FAST = 1.1;    // v122（2026-12-16 使用者決定）：頭目進入第二階段以後，mp3 放快一點（音高不變）；在 BGM.update 裡調

const BGM = {
  vol: 0.5, muted: false,
  soft: 1,            // 音樂暫時退到後面幾成（一錘一錘打鐵的時候 0.3，inn-06 的 Hand234.hush）
  cur: null,          // 現在該放的曲子（場景）
  ev: null, evDay: null,   // 踢館、天子品評進行中
  audio: {}, missing: {}, fades: [], custom: {},
  wait: null,         // v128：等舊曲淡出完才開始放的新曲 { key, t }
  after: null,        // v128：打完仗停 1 秒 { run, key, t, tm }
  ready: false, unlocked: false, hidden: false, ui: null,

  load() {
    try { const s = JSON.parse(localStorage.getItem('yunlai_bgm') || 'null'); if (s) { BGM.vol = Math.max(0, Math.min(1, +s.vol)); if (isNaN(BGM.vol)) BGM.vol = 0.5; BGM.muted = !!s.muted; BGM.preferSyn = !!s.syn; } } catch (e) { Dbg.err(e); }
  },
  // v42c：連 MIDI 的選擇、音效開關一起存
  save() { try { localStorage.setItem('yunlai_bgm', JSON.stringify({ vol: BGM.vol, muted: BGM.muted, syn: !!BGM.preferSyn, sfx: Sfx.on })); } catch (e) { Dbg.err(e); } },
  // v28：這首要放程式合成的音樂嗎？（沒有 mp3，或玩家按了 🎹 指定要聽程式音樂）
  syn(key) { return BGM.preferSyn ? (typeof Synth !== 'undefined' && !!Synth.ok()) : !!(BGM.missing[key] && !BGM.custom[key]); },
  level() { return BGM.muted ? 0 : BGM.vol * BGM.vol * BGM.soft; },   // 平方：滑桿低段比較好調

  // ---------- 現在是什麼場景 ----------
  scene() {
    if (typeof Game === 'undefined' || typeof G === 'undefined' || !G) return 'inn';
    if (BGM.ev) {
      if (BGM.evDay !== G.day) BGM.ev = null;   // 保險：隔天還沒收掉就自己收
      else return BGM.ev;
    }
    const r = typeof Explore !== 'undefined' ? Explore.run : null;
    if (r && Game.phase === 'explore') {
      if (r.arena) return 'arena';
      if (r.battle && !r.over) return r.battle.boss ? 'boss' : 'battle';
      const a = BGM_AREA_ALIAS[r.areaId] || r.areaId;
      return BGM_TRACKS[a] ? a : 'inn';
    }
    return 'inn';
  },

  // ---------- 播放 ----------
  el(key) {
    if (BGM.audio[key]) return BGM.audio[key];
    // iOS：全部曲子共用一個播放器（sys-01.js 的 IOS29.player）。v128：檔案合併後 v29ios 比這支早載入、原本的替換沒裝上，改在這裡接
    const ios = typeof IOS29 !== 'undefined' && IOS29.is && !!IOS29.player && typeof Audio !== 'undefined';
    const a = ios ? IOS29.player(key) : new Audio();
    if (!ios) { a.loop = true; a.preload = 'auto'; a.volume = 0; }
    a.addEventListener('error', () => { if (a.dropped || (BGM.custom[key] && a.src === BGM.custom[key])) return; BGM.missing[key] = true; BGM.paint(); if (BGM.cur === key) BGM.play(key); });
    if (!ios) a.src = BGM.custom[key] || (BGM_DIR + encodeURIComponent(BGM_TRACKS[key]) + '.mp3');
    return (BGM.audio[key] = a);
  },
  fadeTo(a, to, done, ms) {
    BGM.fades = BGM.fades.filter(f => f.a !== a);
    BGM.fades.push({ a, from: a.volume, to, t0: performance.now(), done, ms: ms || BGM_FADE });
    if (!BGM.timer) BGM.timer = setInterval(BGM.tick, 40);
  },
  tick() {
    const now = performance.now();
    for (const f of BGM.fades.slice()) {
      const k = Math.min(1, (now - f.t0) / (f.ms || BGM_FADE));
      const e = f.to > f.from ? k * k : k;   // v128：淡入前段慢慢起來，聽起來比較順
      f.a.volume = Math.max(0, Math.min(1, f.from + (f.to - f.from) * e));
      if (k >= 1) { BGM.fades.splice(BGM.fades.indexOf(f), 1); if (f.done) f.done(); }
    }
    if (!BGM.fades.length) { clearInterval(BGM.timer); BGM.timer = null; }
  },
  // 其他曲子淡出；回傳還要多久才全部淡完（毫秒），新曲等這麼久再開始
  stopAll(except, ms) {
    let left = 0;
    const now = performance.now();
    for (const k in BGM.audio) {
      const a = BGM.audio[k];
      if (k === except || a.paused) continue;
      const f = BGM.fades.find(x => x.a === a && x.to === 0);
      if (!f) BGM.fadeTo(a, 0, () => { if (BGM.cur !== k || BGM.hidden) a.pause(); if (BGM.cur !== k) BGM.drop(k); }, ms || BGM_FADE_OUT);
      const g = f || BGM.fades.find(x => x.a === a && x.to === 0);   // 已經在淡出的不重來，照原本的進度
      if (g && a.volume > 0.001) left = Math.max(left, g.ms - (now - g.t0));
    }
    return Math.max(0, left);
  },
  // 每次都從頭放的曲子（戰鬥、頭目、踢館）停了就放掉，不一直佔著記憶體；客棧和祕境的曲子要接著放，留著
  drop(k) {
    const a = BGM.audio[k];
    if (!a || !a.paused || !BGM_RESTART.includes(k) || typeof a.removeAttribute !== 'function') return;
    delete BGM.audio[k];
    a.dropped = true;
    try { a.removeAttribute('src'); a.load(); } catch (e) { Dbg.err(e); }
  },
  play(key) {
    const syn = typeof Synth !== 'undefined';
    if (BGM.silent()) { BGM.halt(); return; }   // 靜音：真的停下來，不要在背後無聲地放（手機上省電）
    const quick = BGM_FIGHT.test(String(key));
    if (BGM.wait && BGM.wait.key !== key) { clearTimeout(BGM.wait.t); BGM.wait = null; }   // 快速連換：還沒開始的那首取消
    if (BGM.syn(key)) {   // 沒有 mp3（或玩家指定）：改放程式合成的音樂
      BGM.stopAll(null, quick ? BGM_FADE_QUICK[0] : BGM_FADE_OUT);
      if (syn && BGM.unlocked && !BGM.hidden) Synth.play(key);
      return;
    }
    if (syn) Synth.stop();
    const a = BGM.el(key);
    const left = BGM.stopAll(key, quick ? BGM_FADE_QUICK[0] : BGM_FADE_OUT);
    if (!BGM.unlocked || BGM.hidden) return;
    a.muted = BGM.muted;
    const inMs = quick ? BGM_FADE_QUICK[1] : BGM_FADE_IN;
    if (!a.paused) { BGM.fadeTo(a, BGM.level(), null, inMs); return; }   // 還在放（例如正要淡出又換回來）：從現在的音量淡回去
    if (BGM.wait) return;   // 已經排好了，等舊曲淡完（update 每 0.4 秒、點一下畫面都會再叫一次）
    // v128：舊曲淡完才開始；真的出聲（play 成功）才開始算淡入，免得載入的時間把淡入吃掉
    const start = () => {
      BGM.wait = null;
      if (BGM.cur !== key || BGM.hidden || !BGM.unlocked || BGM.silent() || !a.paused) return;
      if (BGM_RESTART.includes(key)) { try { a.currentTime = 0; } catch (e) { Dbg.err(e); } }
      a.volume = 0;
      const go = () => { if (BGM.cur === key && !a.paused) BGM.fadeTo(a, BGM.level(), null, inMs); };
      const p = a.play();
      if (p && p.then) p.then(go, err => { if (err && err.name === 'NotAllowedError') BGM.unlocked = false; });
      else go();
    };
    if (left > 0) BGM.wait = { key, t: setTimeout(start, left + 20) };
    else start();
  },
  silent() { return BGM.muted || BGM.vol === 0; },
  // 全部停下：mp3 暫停、合成器不再排音符
  halt() {
    if (BGM.wait) { clearTimeout(BGM.wait.t); BGM.wait = null; }
    for (const k in BGM.audio) { const a = BGM.audio[k]; BGM.fades = BGM.fades.filter(f => f.a !== a); if (!a.paused) a.pause(); }
    if (typeof Synth !== 'undefined') Synth.stop();
  },
  update() {
    if (!BGM.ready) return;
    let s = BGM.scene();
    // v128：打完仗（打贏、打輸、撤出）先停 1 秒，再換回祕境的曲子；這 1 秒內又開打就直接接戰鬥曲
    {
      const r = typeof Explore !== 'undefined' ? Explore.run : null, fight = (k) => !!k && BGM_FIGHT.test(String(k));
      if (fight(BGM.cur) && !fight(s) && r && typeof Game !== 'undefined' && Game.phase === 'explore') {
        const now = performance.now();
        if (!BGM.after || BGM.after.run !== r || BGM.after.key !== BGM.cur) {
          if (BGM.after) clearTimeout(BGM.after.tm);
          BGM.after = { run: r, key: BGM.cur, t: now, tm: setTimeout(() => BGM.update(), BGM_AFTER + 20) };
        }
        if (now - BGM.after.t < BGM_AFTER) s = BGM.cur;
      } else if (BGM.after) { clearTimeout(BGM.after.tm); BGM.after = null; }
    }
    if (s !== BGM.cur) { BGM.cur = s; BGM.play(s); }
    else if (BGM.silent()) BGM.halt();
    else if (BGM.unlocked && !BGM.hidden && BGM.syn(s)) { if (typeof Synth !== 'undefined' && Synth.cur !== s) BGM.play(s); }
    else if (BGM.unlocked && !BGM.hidden && !BGM.missing[s] && !BGM.preferSyn) {
      const a = BGM.audio[s];
      if (!a || a.paused) BGM.play(s);   // 剛解鎖、或是被瀏覽器暫停了
    }
    // v122：現在放的 mp3 要多快：頭目變身進到第二階段以後 BGM_FAST 倍，其他時候 1 倍（只管 mp3，程式合成的音樂不變）
    // （寫在這裡、不另外開 BGM 的函式：v66replay 會把 BGM 身上每個函式都包一層，新函式會被結構檢查擋下）
    {
      const a = BGM.cur && BGM.audio[BGM.cur], r = typeof Explore !== 'undefined' ? Explore.run : null, b = r && r.battle;
      const v = b && b.boss && !r.over && b.ph113 && b.ph113.n >= 2 ? BGM_FAST : 1;
      if (a && a.playbackRate !== v) { try { a.playbackRate = v; } catch (e) { Dbg.err(e); } }
    }
    BGM.mount();
  },
  setVol(v) {
    BGM.vol = Math.max(0, Math.min(1, v)); if (BGM.vol > 0) BGM.muted = false;
    const a = BGM.cur && BGM.audio[BGM.cur];
    if (a && !a.paused) { BGM.fades = BGM.fades.filter(f => f.a !== a); a.volume = BGM.level(); }
    if (typeof Synth !== 'undefined') Synth.vol();
    BGM.save(); BGM.paint();
  },
  unlock() {
    if (BGM.unlocked) return;
    BGM.unlocked = true;
    BGM.cur = null; BGM.update();
  },

  // ---------- 控制鈕：遊戲中放在頂端列最右邊；標題畫面放在右上角 ----------
  build() {
    const w = document.createElement('div');
    w.className = 'tb-item tb-bgm';
    // v42c：拿掉音量拉桿和 🎹，改成一顆按鈕：靜音 → MP3 → MIDI（程式合成）→ 靜音
    w.innerHTML = '<button type="button" class="bgm-btn bgm-mode" aria-label="音樂"></button><button type="button" class="bgm-load" title="從電腦選音樂檔（BGM 資料夾裡的 mp3）">🎵 載入音樂</button><input type="file" class="bgm-file" accept="audio/*,.mp3" multiple hidden>';
    const btn = w.querySelector('.bgm-btn'), load = w.querySelector('.bgm-load'), file = w.querySelector('.bgm-file');
    load.addEventListener('click', (e) => { e.stopPropagation(); file.click(); });
    file.addEventListener('change', () => { BGM.addFiles(file.files); file.value = ''; });
    btn.addEventListener('click', (e) => { e.stopPropagation(); BGM.cycle(); });
    BGM.ui = { w, btn, load };
    BGM.paint();
    return w;
  },
  // 現在是哪一種：off／mp3／syn
  mode() {
    if (BGM.muted || BGM.vol === 0) return 'off';
    return (BGM.preferSyn || (BGM.missing[BGM.cur || 'inn'] && !BGM.custom[BGM.cur || 'inn'])) ? 'syn' : 'mp3';
  },
  cycle() {
    const m = BGM.mode(), k = BGM.cur || 'inn';
    const hasMp3 = !BGM.missing[k] || !!BGM.custom[k], hasSyn = typeof Synth !== 'undefined';
    const next = m === 'off' ? (hasMp3 ? 'mp3' : hasSyn ? 'syn' : 'off') : m === 'mp3' ? (hasSyn ? 'syn' : 'off') : 'off';
    if (next === 'off') BGM.muted = true;
    else { BGM.muted = false; if (BGM.vol < 0.05) BGM.vol = 0.5; BGM.preferSyn = next === 'syn'; }
    for (const key in BGM.audio) BGM.audio[key].muted = BGM.muted;   // iOS 不能調音量，至少要能靜音
    BGM.unlock();
    if (BGM.cur) BGM.play(BGM.cur);   // 換成靜音就真的停下；換回來在點擊當下就開始放
    if (typeof Synth !== 'undefined') Synth.vol();
    BGM.save(); BGM.paint();
  },
  paint() {
    const u = BGM.ui; if (!u) return;
    const k = BGM.cur || 'inn', allGone = !!BGM.missing[k] && !BGM.custom[k];
    const m = BGM.mode();
    u.btn.textContent = m === 'off' ? '🔇 靜音' : m === 'syn' ? '🎹 MIDI' : '🎵 MP3';
    const nx = m === 'off' ? (allGone ? 'MIDI' : 'MP3') : m === 'mp3' ? 'MIDI' : '靜音';
    u.btn.title = `音樂：${m === 'off' ? '靜音' : m === 'syn' ? 'MIDI（程式合成）' : 'MP3'}（點一下換成${nx}）`;
    u.btn.dataset.mode = m;
    u.w.classList.toggle('off', m === 'off');
    u.load.hidden = !allGone;
  },
  mount() {
    if (typeof document === 'undefined') return;
    const w = BGM.ui ? BGM.ui.w : BGM.build();
    const top = document.getElementById('topbar');
    const inGame = top && [...top.children].some(c => c !== w);
    const host = inGame ? top : document.body;
    if (w.parentNode !== host || (inGame && top.lastElementChild !== w)) host.appendChild(w);
    w.classList.toggle('float', !inGame);
  },

  // ---------- 線上版：玩家從自己的電腦選音樂檔，存在這個瀏覽器裡（不會上傳） ----------
  db(fn) {
    if (typeof indexedDB === 'undefined') return;
    const rq = indexedDB.open('yunlai_bgm_files', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('tracks');
    rq.onsuccess = () => { try { fn(rq.result); } catch (e) { Dbg.err(e); } };
  },
  useBlob(key, blob) {
    if (BGM.custom[key]) URL.revokeObjectURL(BGM.custom[key]);
    BGM.custom[key] = URL.createObjectURL(blob);
    delete BGM.missing[key];
    const a = BGM.audio[key];
    if (a) { a.pause(); delete BGM.audio[key]; }
    if (typeof IOS29 !== 'undefined' && IOS29.cur === key) IOS29.cur = null;   // iOS 全部曲子共用一個播放器：讓它重新讀這一首，不然還停在載不到的那個網址
  },
  restore(done) {
    let fin = false; const end = () => { if (!fin) { fin = true; done(); } };
    setTimeout(end, 1500);
    BGM.db(db => {
      const st = db.transaction('tracks').objectStore('tracks'), rq = st.openCursor();
      rq.onsuccess = () => { const c = rq.result; if (c) { if (BGM_TRACKS[c.key]) BGM.useBlob(c.key, c.value); c.continue(); } else end(); };
      rq.onerror = end;
    });
    if (typeof indexedDB === 'undefined') end();
  },
  addFiles(list) {
    const byName = {}; for (const k in BGM_TRACKS) byName[BGM_TRACKS[k]] = k;
    const got = [];
    for (const f of list) {
      const nm = f.name.replace(/\.[^.]+$/, '').normalize('NFC');
      const key = byName[nm]; if (!key) continue;
      BGM.useBlob(key, f); got.push(key);
      BGM.db(db => db.transaction('tracks', 'readwrite').objectStore('tracks').put(f, key));
    }
    if (typeof UI !== 'undefined' && UI.toast) UI.toast(got.length ? `🎵 載入了 ${got.length} 首音樂` : '找不到可以用的音樂檔（請選 BGM 資料夾裡的 mp3）', got.length ? 'good' : '');
    BGM.unlock(); BGM.cur = null; BGM.update(); BGM.paint();
  },

  init() {
    if (typeof document === 'undefined' || typeof Audio === 'undefined') return;
    BGM.load();
    BGM.restore(() => { BGM.ready = true; BGM.cur = null; BGM.update(); });
    BGM.began = true;   // 從這裡開始，頂端列重畫之後會把控制鈕放回去（包 UI.renderTop 的那一層在 v100bgm.js）
    // 瀏覽器規定：要先點一下畫面才能出聲
    const go = () => { BGM.unlock(); };
    ['pointerdown', 'keydown', 'touchstart'].forEach(t => window.addEventListener(t, go, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => {
      BGM.hidden = document.hidden;
      if (BGM.hidden) { if (BGM.wait) { clearTimeout(BGM.wait.t); BGM.wait = null; } for (const k in BGM.audio) BGM.audio[k].pause(); if (typeof Synth !== 'undefined') Synth.suspend(); }
      else { if (typeof Synth !== 'undefined') Synth.resume(); BGM.cur = null; BGM.update(); }
    });
    setInterval(BGM.update, 400);
    BGM.update();
  },
};

// 經營系踢館、天子品評：從推門那一刻開始換曲，結算完換回來；戰鬥系踢館先放擂台曲
(function () {
  if (typeof Duel === 'undefined' || !Duel.start) return;
  const s0 = Layers.below('Duel.start', 'bgm', Duel);
  Layers.add('Duel.start', 'bgm', function (onDone, sp) {
    if (typeof G !== 'undefined' && G) {
      const m = State.month();
      const emperor = !sp && Duel.isEmperor(m);   // v133：跟 Duel.start 用同一個判斷
      const ch = sp || (emperor ? EMPEROR : CHALLENGERS[m - 1]);
      const fight = !sp && ch && ch.fight && typeof Arena !== 'undefined';
      BGM.ev = fight ? 'arena' : emperor ? 'emperor' : 'cook'; BGM.evDay = G.day;
      BGM.update();
    }
    return s0.call(this, function () { BGM.ev = null; BGM.update(); return onDone && onDone.apply(this, arguments); }, sp);
  }, Duel);
})();
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', BGM.init); else setTimeout(BGM.init, 0);
}

;
// ===== [synth.js] WebAudio合成音樂與基本音效 =====
// ============================================================
//  v24：程式合成的背景音樂與音效（全部原創，瀏覽器即時合成，不需要任何音樂檔）
//  ・十七首場景曲：v28 起改成手寫的樂譜（js/v28score.js），這裡是合成引擎、基本樂器與音效
//    基本樂器：古箏、琵琶、笛子、簫、鐘、方波主旋律、墊音、木魚、大鼓、鑼……（其餘在 v28score.js）
//  ・找不到 mp3（例如線上版）時自動改放程式音樂；玩家用「載入音樂」選了 mp3 就放 mp3
//  ・音效：點擊、開門營業、出招、會心、受傷、回復、升級、學會技能、遇敵、頭目、勝利、撤退、拾取、成就……
//  ・音量、靜音跟背景音樂共用同一組控制
//  ・v28b：整體音色收柔（音樂的高頻壓低、殘響濾暗、琵琶古箏鈸改成比較圓的聲音）；
//    樂譜多了裝飾音（倚音、顫音、滑音）、三十二分音符、掃弦、輪指；音樂的殘響改成跟著音量走（靜音時不會只剩回音）
//  （載入順序：… → bgm → synth → v28score → v25sfx → ui → main）
// ============================================================

const Synth = {
  ctx: null, out: null, music: null, sfxBus: null, verb: null, noise: null, noises: null, waves: null, curves: null,
  cur: null, track: null, pos: {}, timer: null, songs: {}, last: {},

  ok() { return typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext) && !(typeof Explore !== 'undefined' && Explore.headless); },
  level() { return typeof BGM !== 'undefined' ? BGM.level() : 0.25; },
  init() {
    if (Synth.ctx || !Synth.ok()) return !!Synth.ctx;
    try {
      Synth.build(new (window.AudioContext || window.webkitAudioContext)());
      Synth.vol();
    } catch (e) { Synth.ctx = null; }
    return !!Synth.ctx;
  },
  // 接線：音樂 → 柔化 → 總線 → 壓縮 → 喇叭；音效直接進總線。dest 給離線算圖用（試聽室、測試）
  build(C, dest) {
    Synth.ctx = C; Synth.uiBus = null;
    const comp = C.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    // v180：最後一道保護。壓縮器擋不住一瞬間的重擊，音量開大又疊很多聲音時會超過喇叭的上限、變成破音；超過八成的部分改成圓滑地收住，八成以下完全不變
    const half = C.createGain(), safe = C.createWaveShaper(), cv = new Float32Array(4097);
    for (let i = 0; i < cv.length; i++) { const x = (i / 2048 - 1) * 2, a = Math.abs(x); cv[i] = a <= 0.8 ? x : Math.sign(x) * (0.8 + 0.19 * Math.tanh((a - 0.8) / 0.19)); }
    half.gain.value = 0.5; safe.curve = cv; comp.connect(half); half.connect(safe); safe.connect(dest || C.destination);
    Synth.out = C.createGain(); Synth.out.connect(comp);
    const shelf = C.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 3600; shelf.gain.value = -7; shelf.connect(Synth.out);   // v28b：高頻壓低，耳朵不刺
    const top = C.createBiquadFilter(); top.type = 'lowpass'; top.frequency.value = 8500; top.Q.value = 0.5; top.connect(shelf);
    Synth.music = C.createGain(); Synth.music.connect(top);
    Synth.sfxBus = C.createGain(); Synth.sfxBus.connect(Synth.out);
    // 雜訊組：白（通用）、粉紅（風火水氣息破空）、棕（雷地鳴重擊低頻）、劈啪（火星碎粒甲殼）、細砂（流砂水霧）、抖動（喉嚨粗糙感與火焰搖曳）
    const sr = C.sampleRate;
    const mkBuf = (sec, fn, targetRms) => {
      const b = C.createBuffer(1, Math.floor(sr * sec), sr), x = b.getChannelData(0);
      fn(x, sr);
      let sq = 0, pk = 0;
      for (let i = 0; i < x.length; i++) { sq += x[i] * x[i]; const a = Math.abs(x[i]); if (a > pk) pk = a; }
      const rms = Math.sqrt(sq / Math.max(1, x.length));
      if (targetRms && rms > 1e-5) {
        const k = targetRms / rms;
        for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k) * 0.94;
      } else if (pk > 0.001) {
        const k = 0.92 / pk;
        for (let i = 0; i < x.length; i++) x[i] *= k;
      }
      return b;
    };
    const nb = C.createBuffer(1, sr * 2, sr), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const pink = mkBuf(3, (x) => {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < x.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520; b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.0168980;
        x[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362; b6 = w * 0.115926;
      }
    }, 0.42);
    const brown = mkBuf(3, (x) => {
      let y = 0, dc = 0;
      for (let i = 0; i < x.length; i++) {
        y = 0.986 * y + (Math.random() * 2 - 1) * 0.14;
        dc = 0.996 * dc + 0.004 * y;
        x[i] = y - dc;
      }
    }, 0.42);
    const crackle = mkBuf(2, (x, r) => {
      const n = Math.floor(r * 2), pops = 260;
      for (let p = 0; p < pops; p++) {
        const idx = Math.floor(Math.random() * (n - 96)), amp = (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.pow(Math.random(), 1.8) * 0.72);
        const dec = 0.76 + Math.random() * 0.18, len = Math.min(90, n - idx);
        let e = amp;
        for (let k = 0; k < len; k++) { x[idx + k] += e * (k === 0 ? 1 : (Math.random() * 0.65 + 0.35)); e *= dec; }
      }
    }, 0.28);
    const grain = mkBuf(2, (x, r) => {
      const n = Math.floor(r * 2), cnt = 1650;
      for (let p = 0; p < cnt; p++) {
        const idx = Math.floor(Math.random() * (n - 36)), amp = (Math.random() < 0.5 ? -1 : 1) * (0.2 + Math.random() * 0.8);
        const dec = 0.6 + Math.random() * 0.28, len = Math.min(32, n - idx);
        let e = amp;
        for (let k = 0; k < len; k++) { x[idx + k] += e; e *= -dec; }
      }
    }, 0.34);
    const jitter = mkBuf(2, (x, r) => {
      const aLp = Math.min(0.95, (2 * Math.PI * 75) / r), aHp = Math.min(0.95, (2 * Math.PI * 14) / r);
      let l1 = 0, l2 = 0, hp = 0;
      for (let i = 0; i < x.length; i++) {
        const w = Math.random() * 2 - 1;
        l1 += aLp * (w - l1); l2 += aLp * (l1 - l2);
        hp += aHp * (l2 - hp);
        x[i] = l2 - hp;
      }
    });
    Synth.noise = nb;
    Synth.noises = { white: nb, pink, brown, crackle, grain, jitter };
    // 生物聲帶／樂器波形（取代刺耳的純鋸齒波與方波）
    const mkWave = (N, fn) => {
      const re = new Float32Array(N + 1), im = new Float32Array(N + 1);
      for (let k = 1; k <= N; k++) { const [a, ph] = fn(k); re[k] = a * Math.cos(ph || 0); im[k] = a * Math.sin(ph || 0); }
      return C.createPeriodicWave(re, im);
    };
    Synth.waves = {
      glottal: mkWave(32, k => [Math.pow(k, -1.62) * (k === 2 ? 0.92 : 1), k * 0.35]),
      rasp: mkWave(40, k => [Math.pow(k, -1.22) * (k % 2 ? 1.14 : 0.84), k * 0.58]),
      reed: mkWave(28, k => [Math.pow(k, -1.08) * (0.72 + 0.32 * Math.sin(k * 0.85)), k * 0.42]),
      hollow: mkWave(18, k => [(k % 2 ? 1 : 0.2) * Math.pow(k, -1.78), 0]),
    };
    // 非線性飽和曲線（讓吼聲有喉嚨肉感、重擊有厚實壓迫、金屬有清脆咬合）
    const mkCurve = (fn) => { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i * 2) / (n - 1) - 1; c[i] = fn(x); } return c; };
    Synth.curves = {
      soft: mkCurve(x => Math.tanh(1.9 * x + 0.12 * x * x) / Math.tanh(2.02)),
      fierce: mkCurve(x => Math.tanh(4.6 * x + 0.35 * x * x) / Math.tanh(4.95)),
      metal: mkCurve(x => Math.tanh(2.4 * x + 0.22 * Math.sin(4.2 * x)) / Math.tanh(2.62)),
    };
    // 殘響：加入早期反射與高頻隨時間自然衰減（空氣吸收），空間感更立體真實
    const len = Math.floor(sr * 2.2), ir = C.createBuffer(2, len, sr);
    const er = [[0.011, 0.55, 0.25], [0.019, 0.22, 0.48], [0.031, 0.36, 0.18], [0.047, 0.14, 0.32], [0.068, 0.24, 0.2]];
    for (let ch = 0; ch < 2; ch++) {
      const x = ir.getChannelData(ch);
      for (const [sec, l, r] of er) {
        const idx = Math.floor(sec * sr);
        if (idx < len) x[idx] += (ch === 0 ? l : r) * (Math.random() * 0.2 + 0.9);
      }
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const u = i / len, env = Math.pow(1 - u, 2.9);
        const w = (Math.random() * 2 - 1) * env;
        const a = 0.72 * (1 - u * 0.78) + 0.08;
        lp += a * (w - lp);
        x[i] += lp * 0.65;
      }
    }
    const room = (to, wet) => { const g = C.createGain(), cv = C.createConvolver(), lp = C.createBiquadFilter(); g.gain.value = wet; cv.buffer = ir; lp.type = 'lowpass'; lp.frequency.value = 4400; g.connect(cv); cv.connect(lp); lp.connect(to); return g; };
    Synth.verb = room(Synth.sfxBus, 0.95);   // v180：音效的回音也跟著音效音量走（原本直接接總線，音效關小或關掉時回音照樣大聲）；0.95 是預設音量下跟原本差不多大聲
    Synth.mverb = room(Synth.music, 0.28);
    return C;
  },
  vol() {
    if (!Synth.ctx || !Synth.music) return;
    const L = Synth.level(), t = Synth.ctx.currentTime;
    Synth.music.gain.setTargetAtTime(L * 0.8, t, 0.05);
    Synth.sfxBus.gain.setTargetAtTime(Math.min(1, L * 1.1 + (L > 0 ? 0.05 : 0)), t, 0.05);
  },
  // v180：iOS 接電話、切到別的 App 之後狀態會變成 interrupted，也要叫醒
  resume() { const c = Synth.ctx; if (c && c.state !== 'running' && c.state !== 'closed') { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } },
  suspend() { if (Synth.ctx && Synth.ctx.state === 'running') Synth.ctx.suspend().catch(() => {}); },

  // ---------- 樂器 ----------
  hz(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  // v209：音比「起音加衰減」還短的時候，衰減走到一半就收掉。原本會先平平響著、結束那一刻突然掉下去、後面又冒出一小聲（箏、琵琶、揚琴聽起來像電子琴就是這個原因）
  env(g, t, a, peak, dec, sus, rel, end) {
    const p = g.gain, lo = (x) => Math.max(0.0001, x);
    a = Math.min(a, Math.max(0.002, (end - t) * 0.6));
    p.setValueAtTime(0.0001, t);
    p.linearRampToValueAtTime(peak, t + a);
    if (end < t + a + dec) p.exponentialRampToValueAtTime(lo(peak * Math.pow(sus, (end - t - a) / dec)), end);
    else { p.exponentialRampToValueAtTime(lo(peak * sus), t + a + dec); p.setValueAtTime(lo(peak * sus), end); }
    p.exponentialRampToValueAtTime(0.0001, end + rel);
  },
  // v209：撥弦樂器的一條弦。先算好一段「撥一下、自己慢慢停下來」的波形，之後每次彈同一個音直接放，比三個振盪器省，也比較像真的弦：
  //   高的泛音先消失、低音留比較久、撥的位置和琴身的共鳴都在裡面。每個音做兩份，輪著用，連彈同一個音才不會一模一樣
  //   t60 中音停下來要幾秒、br 指甲或琴槌的亮度（0～1）、damp 弦的悶度、pos 撥在弦的哪裡、len 留多長、two 兩條弦一起響（揚琴）、body 琴身共鳴 [頻率, Q, 量]
  STRING: {
    zheng: { t60: 3.0, br: 0.55, damp: 0.24, pos: 0.12, len: 2.6, body: [[230, 1.4, 0.5], [560, 1.8, 0.35]] },
    pipa: { t60: 1.15, br: 0.72, damp: 0.3, pos: 0.2, len: 1.3, body: [[420, 2, 0.6], [1050, 2.4, 0.4]] },
    yangqin: { t60: 1.9, br: 0.5, damp: 0.2, pos: 0.08, len: 1.9, two: 1.0022, body: [[300, 1.6, 0.4], [900, 2, 0.25]] },
    guqin: { t60: 4.6, br: 0.3, damp: 0.36, pos: 0.22, len: 3.4, body: [[150, 1.6, 0.6], [340, 2, 0.4]] },
    ruan: { t60: 1.7, br: 0.42, damp: 0.42, pos: 0.26, len: 1.8, body: [[190, 1.8, 0.7], [420, 2, 0.4]] },
  },
  strings: {}, strN: 0,
  // 放在裡面一層（str、lap）：這些只給合成引擎自己用
  str: {
  make(kind, m) {
    const S = Synth, k = kind + ':' + m, L = S.strings[k] || (S.strings[k] = { b: [], n: 0 });
    const i = L.n++ % 2; L.at = ++S.strN;
    if (L.b[i]) return L.b[i];
    // 太久沒用的先丟掉，免得手機記憶體一直長
    const ks = Object.keys(S.strings); if (ks.length > 150) ks.sort((a, b) => S.strings[a].at - S.strings[b].at).slice(0, 40).forEach((x) => delete S.strings[x]);
    return (L.b[i] = S.str.buf(S.STRING[kind], m, 77 + m * 31 + i * 1013));
  },
  buf(D, m, seed) {
    const S = Synth, sr = 24000, n = Math.floor(sr * D.len), out = new Float32Array(n), R = S.rng(seed); for (let i = 0; i < 9; i++) R();
    const one = (f, v, pos) => {
      // 弦來回一趟要幾格；繞一圈的濾波會多花一點時間，先扣掉，零頭用全通濾波補，音才準
      const w = 2 * Math.PI * f / sr, d = D.damp * Math.min(1, 460 / f + 0.08), per = sr / f, lag = Math.atan2(d * Math.sin(w), 1 - d + d * Math.cos(w)) / w;
      let N = Math.floor(per - lag - 0.3), fr = per - lag - N; const ap = (1 - fr) / (1 + fr);
      const t60 = Math.min(D.len * 1.5, D.t60 * Math.pow(2, (60 - m) / 26)), g0 = Math.pow(10, -3 * per / sr / t60) / Math.sqrt((1 - d) * (1 - d) + d * d + 2 * d * (1 - d) * Math.cos(w)), g = Math.min(0.99995, g0);
      const x = new Float32Array(N), y = new Float32Array(N), br = Math.min(0.95, D.br * (0.75 + f / 1600) + 0.06); let lp = 0, lp2 = 0, mean = 0;
      for (let r = 0; r < 2; r++) for (let i = 0; i < N; i++) { lp += br * ((R() * 2 - 1) - lp); lp2 += br * (lp - lp2); x[i] = lp2; }
      const p = Math.max(1, Math.round(N * pos)); for (let i = 0; i < N; i++) { y[i] = x[i] - x[(i - p + N) % N]; mean += y[i]; }
      let e = 0; for (let i = 0; i < N; i++) { y[i] -= mean / N; e += y[i] * y[i]; } const k = v / Math.sqrt(e / N + 1e-9);
      let j = 0, prev = 0, ax = 0, ay = 0;
      for (let i = 0; i < n; i++) { const c = y[j]; out[i] += c * k; const z = g * ((1 - d) * c + d * prev); prev = c; ay = ap * z + ax - ap * ay; ax = z; y[j] = ay; if (++j >= N) j = 0; }
    };
    const f0 = S.hz(m); one(f0, D.two ? 0.72 : 1, D.pos); if (D.two) one(f0 * D.two, 0.6, D.pos * 1.3);
    // 琴身：幾個共鳴，讓聲音有木箱的樣子
    const dry = out.slice();
    for (const [f, q, a] of D.body) { const w = 2 * Math.PI * f / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const x = dry[i], y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] += y * a * 2; } }
    // 每個音調到一樣大聲（看前 0.12 秒），頭尾收乾淨
    let e = 0; const h = Math.floor(sr * 0.12); for (let i = 0; i < h; i++) e += out[i] * out[i]; const k = 0.24 * Math.pow(2, (m - 60) / 60) / Math.sqrt(e / h + 1e-9), nf = Math.floor(sr * 0.25);
    for (let i = 0; i < n; i++) { let v = out[i] * k * Math.min(1, i / 14); if (n - i < nf) v *= (n - i) / nf; out[i] = v; }
    const b = S.ctx.createBuffer(1, n, sr); b.getChannelData(0).set(out); return b;
  },
  // 彈一個音：hold 秒以後手按住弦，聲音很快收掉。lp 琴音整體的亮度；bend 剛撥下去弦比較緊，音會高一點點再回來
  pluck(kind, t, m, dur, hold, v, g, o, bend) {
    const S = Synth, C = S.ctx, b = S.str.make(kind, m), s = C.createBufferSource(), e = C.createGain(), end = t + Math.min(hold, b.duration - 0.05);
    s.buffer = b; s.connect(e); e.connect(g); e.gain.setValueAtTime(v, t); e.gain.setValueAtTime(v, end); e.gain.setTargetAtTime(0, end, 0.07);
    if (!S.orn([[{ frequency: s.playbackRate }, 1]], t, 1, dur, o) && bend) { s.playbackRate.setValueAtTime(bend, t); s.playbackRate.exponentialRampToValueAtTime(1, t + 0.06); }
    s.start(t); s.stop(Math.min(end + 0.5, t + b.duration)); return s;
  },
  },
  osc(type, f, t, stop, dest, detune) {
    const o = Synth.ctx.createOscillator();
    if (Synth.waves && Synth.waves[type]) o.setPeriodicWave(Synth.waves[type]);
    else o.type = type || 'sine';
    o.frequency.setValueAtTime(Math.max(10, f), t);
    if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(stop + 0.05); return o;
  },
  // 每個音的出口；wet 是送進殘響的量。曲子的音會送進那首曲子自己的殘響線（dest._wet），跟著淡出和音量
  bus(dest, wet) {
    const g = Synth.ctx.createGain(); g.connect(dest);
    if (wet) { const s = Synth.ctx.createGain(); s.gain.value = wet; g.connect(s); s.connect((dest && dest._wet) || Synth.verb); }
    return g;
  },
  noiseSrc(t, dur, dest, rate, kind) {
    const buf = (kind && Synth.noises && Synth.noises[kind]) || Synth.noise;
    const s = Synth.ctx.createBufferSource(); s.buffer = buf; s.loop = true; if (rate) s.playbackRate.value = rate;   // 循環：長一點的風聲、浪聲不會斷掉
    s.connect(dest); s.start(t, Math.random() * Math.max(0.1, buf.duration - 0.1)); s.stop(t + dur + 0.05); return s;
  },
  drive(kind, dest) {
    const ws = Synth.ctx.createWaveShaper();
    ws.curve = (Synth.curves && Synth.curves[kind]) || (Synth.curves && Synth.curves.soft) || null;
    ws.oversample = 'none';
    ws.connect(dest); return ws;
  },
  // 用低頻隨機抖動取代工整正弦 LFO，讓喉嚨粗糙度、顫音與火焰搖曳更接近自然生物
  jitter(param, t, dur, amount, rate) {
    if (!Synth.noises || !Synth.noises.jitter || !amount) return null;
    const g = Synth.ctx.createGain(); g.gain.setValueAtTime(amount, t); g.connect(param);
    return Synth.noiseSrc(t, dur, g, rate || 1, 'jitter');
  },
  filt(type, f, q, dest) { const b = Synth.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; b.connect(dest); return b; },
  gn(val, dest) { const g = Synth.ctx.createGain(); g.gain.value = val; g.connect(dest); return g; },
  vib(oscs, t, stop, rate, depth, delay) {
    const C = Synth.ctx, l = C.createOscillator(), lg = C.createGain();
    l.frequency.value = rate; lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + delay * 0.5); lg.gain.linearRampToValueAtTime(depth, t + delay + 0.12);
    l.connect(lg); oscs.forEach(o => lg.connect(o.frequency)); l.start(t); l.stop(stop + 0.05);
  },
  // 一聲很短的敲擊：正弦波從 f0 滑到 f1
  blip(t, f0, f1, dur, v, dest, type) {
    const S = Synth, g = S.gn(0, dest); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const o = S.osc(type || 'sine', f0, t, t + dur, g); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
  },
  // 一陣雜訊：type 濾波、起音 a、長度 dur
  puff(t, type, f, q, a, dur, v, dest, rate) {
    const S = Synth, g = S.gn(0, dest); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const b = S.filt(type, f, q, g); S.noiseSrc(t, dur, b, rate); return b;
  },
  // 裝飾音（樂譜音符後面的記號）：^ 倚音（從上一個音點進來）、~ 顫音、v 從下面滑上來、> 尾巴往下掉
  // list 是 [振盪器, 倍數]；o.up / o.dn 是五聲音階裡上一個音、下一個音差幾個半音
  orn(list, t, f, dur, o) {
    if (!o || !o.k) return false;
    const k = o.k, U = Math.pow(2, o.up / 12), D = Math.pow(2, -o.dn / 12), end = t + dur;
    for (const [x, r] of list) {
      const F = f * r, p = x.frequency; let c = t;
      p.cancelScheduledValues(t);
      if (k.includes('v')) { c = t + Math.min(0.16, dur * 0.4); p.setValueAtTime(F * D, t); p.exponentialRampToValueAtTime(F, c); }
      else if (k.includes('^')) { c = t + 0.07; p.setValueAtTime(F * U, t); p.setValueAtTime(F * U, t + 0.045); p.exponentialRampToValueAtTime(F, c); }
      else p.setValueAtTime(F, t);
      if (k.includes('~')) {
        let i = 0, tt = Math.max(c, t + 0.06);
        for (; tt < end - 0.08; tt += 0.064, i++) p.setValueAtTime(i % 2 ? F : F * U, tt);
        p.setValueAtTime(F, Math.max(c, tt));
      } else if (k.includes('>')) { const s = Math.max(c + 0.02, end - Math.min(0.24, dur * 0.4)); p.setValueAtTime(F, s); p.exponentialRampToValueAtTime(F * D * D, end + 0.06); }
    }
    return true;
  },

  inst: {
    // 古箏：撥弦，亮音很快收掉
    zheng(t, m, dur, v, dest, o) {
      const S = Synth, g = S.bus(dest, 0.35);
      S.str.pluck('zheng', t, m, dur, Math.min(Math.max(dur * 1.5, 0.55), 2.3), 0.72 * v, g, o, 1.007);
    },
    // 琵琶：比古箏更脆、更短（v28b：改成三角波為主，加一點指甲撥弦聲，不再像電子聲）
    pipa(t, m, dur, v, dest, o) {
      const S = Synth, g = S.bus(dest, 0.25);
      S.str.pluck('pipa', t, m, dur, Math.min(Math.max(dur * 1.2, 0.16), 1.1), 0.62 * v, g, o, 1.004);
      S.puff(t, 'bandpass', 2000, 1.2, 0.001, 0.016, 0.045 * v, g);
    },
    // 笛子：明亮的氣音，帶顫音
    dizi(t, m, dur, v, dest, o) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.4), end = t + dur * 0.95;
      S.env(g, t, 0.04, 0.2 * v, 0.1, 0.8, 0.12, end);
      const o1 = S.osc('sine', f, t, end + 0.15, g), o2 = S.osc('triangle', f, t, end + 0.15, S.gn(0.8, g));
      const lfo = S.ctx.createOscillator(), lg = S.ctx.createGain(); lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.008, t + Math.min(0.3, dur));
      lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency); lfo.start(t); lfo.stop(end + 0.2);
      S.orn([[o1, 1], [o2, 1]], t, f, dur, o);
      const ng = S.ctx.createGain(); ng.gain.setValueAtTime(0.025 * v, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      S.noiseSrc(t, 0.12, S.filt('bandpass', f * 2, 3, ng)); ng.connect(g);
    },
    // 簫：低沉、柔和
    xiao(t, m, dur, v, dest, o) {
      const S = Synth, f = S.hz(m - 12), g = S.bus(dest, 0.5), end = t + dur * 0.95;
      S.env(g, t, 0.12, 0.24 * v, 0.2, 0.75, 0.25, end);
      const o1 = S.osc('sine', f, t, end + 0.3, g);
      const lfo = S.ctx.createOscillator(), lg = S.ctx.createGain(); lfo.frequency.value = 4.5; lg.gain.value = f * 0.006;
      lfo.connect(lg); lg.connect(o1.frequency); lfo.start(t); lfo.stop(end + 0.3);
      S.orn([[o1, 1]], t, f, dur, o);
      const ng = S.ctx.createGain(); ng.gain.value = 0.02 * v; S.noiseSrc(t, dur, S.filt('bandpass', f * 3, 2, ng)); ng.connect(g);
    },
    // 鐘、鈴：真實銅鈴泛音比例（帶微小雙音拍頻＋敲擊瞬態）
    bell(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m + 12), g = S.bus(dest, 0.58), end = t + 0.05;
      S.env(g, t, 0.002, 0.14 * v, 1.85, 0.01, 0.35, end + 1.85);
      [[1, 1, 2.2, 0], [1.003, 0.5, 2.0, 0], [2.0, 0.42, 1.3, 0], [2.756, 0.32, 0.9, 0], [5.404, 0.14, 0.32, 0]].forEach(([r, a, d0]) => {
        S.osc('sine', f * r, t, t + d0, S.gn(a, g));
      });
      S.puff(t, 'bandpass', Math.min(7000, f * 3.8), 6, 0.0008, 0.014, 0.055 * v, g);
    },
    // 戰鬥主旋律：方波
    lead(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.15), lp = S.filt('lowpass', 2600, 3, g), end = t + dur * 0.9;
      S.env(g, t, 0.01, 0.13 * v, 0.1, 0.7, 0.06, end);
      S.osc('square', f, t, end + 0.1, lp); S.osc('sawtooth', f, t, end + 0.1, lp, 7);
    },
    pad(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.6), lp = S.filt('lowpass', 900, 0.5, g), end = t + dur;
      S.env(g, t, 0.5, 0.06 * v, 0.3, 0.8, 0.6, end);
      S.osc('sawtooth', f, t, end + 0.7, lp, -8); S.osc('sawtooth', f, t, end + 0.7, lp, 8);
    },
    bassPluck(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest), end = t + Math.min(dur, 0.8);
      S.env(g, t, 0.005, 0.3 * v, 0.4, 0.3, 0.1, end);
      S.osc('triangle', f, t, end + 0.15, g);
    },
    bassDrone(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.2), end = t + dur;
      S.env(g, t, 0.3, 0.16 * v, 0.2, 0.9, 0.4, end);
      S.osc('sine', f, t, end + 0.5, g); S.osc('triangle', f * 2, t, end + 0.5, g, 3);
    },
    bassSynth(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest), lp = S.filt('lowpass', 600, 1, g), end = t + dur * 0.85;
      lp.frequency.setValueAtTime(1000, t); lp.frequency.exponentialRampToValueAtTime(320, t + 0.15);
      S.env(g, t, 0.005, 0.22 * v, 0.15, 0.5, 0.05, end);
      S.osc('sawtooth', f, t, end + 0.1, lp);
    },
    // ---- 打擊樂 ----
    kick(t, v, dest) {
      const S = Synth, g = S.bus(dest); g.gain.setValueAtTime(0.7 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      const o = S.osc('sine', 130, t, t + 0.32, g); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    },
    snare(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.15); g.gain.setValueAtTime(0.32 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      S.noiseSrc(t, 0.18, S.filt('bandpass', 1900, 0.8, g));
      const g2 = S.bus(dest); g2.gain.setValueAtTime(0.18 * v, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); S.osc('triangle', 190, t, t + 0.1, g2);
    },
    hat(t, v, dest) {
      const S = Synth, g = S.bus(dest); g.gain.setValueAtTime(0.06 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      S.noiseSrc(t, 0.05, S.filt('bandpass', 6000, 0.9, g));
    },
    wood(t, v, dest, hi) {
      const S = Synth, g = S.bus(dest, 0.2), f0 = hi ? 1180 : 780;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24 * v, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
      const o = S.osc('sine', f0 * 1.04, t, t + 0.075, g); o.frequency.exponentialRampToValueAtTime(f0, t + 0.025);
      S.osc('sine', f0 * 2.22, t, t + 0.026, S.gn(0.32, g));
      S.puff(t, 'bandpass', f0 * 1.6, 8, 0.0008, 0.016, 0.22 * v, g);
    },
    taiko(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.34), dr = S.drive('soft', g);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.72 * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      const o = S.osc('sine', 108, t, t + 0.68, dr); o.frequency.exponentialRampToValueAtTime(52, t + 0.28);
      const o2 = S.osc('triangle', 168, t, t + 0.24, S.gn(0.26, dr)); o2.frequency.exponentialRampToValueAtTime(112, t + 0.18);
      const g2 = S.bus(dest, 0.18); g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(0.24 * v, t + 0.0015); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      S.noiseSrc(t, 0.15, S.filt('bandpass', 520, 0.9, g2), 1, 'pink');
      S.puff(t, 'bandpass', 1800, 1.8, 0.001, 0.02, 0.16 * v, dest);
    },
    // 鈸（鐃鈸）：銅片拍頻泛音＋粉紅雜訊洗音，自然不刺耳
    cymbal(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.38); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.115 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);
      S.noiseSrc(t, 0.95, S.filt('highpass', 1100, 0.6, S.filt('bandpass', 3100, 0.65, g)), 1, 'pink');
      [523, 531, 838, 1247, 1660, 2390].forEach((f, i) => S.blip(t, f, f * 0.992, 0.68 - i * 0.08, 0.026 * v / (1 + i * 0.45), g));
    },
    gong(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.72), dr = S.drive('soft', g);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.34 * v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
      [[96, 0.55], [97.4, 0.42], [146.5, 0.36], [195.8, 0.28], [261, 0.2], [352, 0.14], [488, 0.08]].forEach(([f, a]) => {
        const o = S.osc('sine', f, t, t + 3.7, S.gn(a, dr)); o.frequency.exponentialRampToValueAtTime(f * 0.985, t + 3.2);
      });
      const g2 = S.bus(dest, 0.45); g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(0.14 * v, t + 0.04); g2.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      S.noiseSrc(t, 1.45, S.filt('bandpass', 620, 1.1, g2), 1, 'pink');
    },
  },

  // ---------- 作曲：把 v28score.js 的樂譜展開成一格一格（十六分音符）的事件 ----------
  rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; },
  warn: [],
  compose(key) {
    if (Synth.songs[key]) return Synth.songs[key];
    const T = typeof SYN_TRACKS !== 'undefined' && SYN_TRACKS[key]; if (!T) return null;
    const SEMI = [0, 2, 4, 5, 7, 9, 11], u = T.u || 2, ev = [], VEL = { x: 0.8, X: 1, o: 0.45 };
    const UP = [2, 2, 3, 2, 2, 3, 1], DN = [3, 2, 2, 1, 3, 2, 2];   // 五聲音階裡，往上、往下最近的音差幾個半音（裝飾音用）
    const TREM = { pipa: 1, yangqin: 1, zheng: 1, ruan: 1 };            // 撥弦、擊弦樂器的 ~ 是輪指（快速反覆），不是顫音
    const sp = 60 / (T.bpm || 100) / 4, tq = Math.max(0.25, Math.round(0.066 / sp * 4) / 4);   // 輪指大約每 66 毫秒一下
    const cnt = (s, c) => s.split(c).length - 1;
    const pitch = (acc, d, marks) => T.do + SEMI[d - 1] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + 12 * (cnt(marks, "'") - cnt(marks, ','));
    // 和弦：第一個音放在 do 下面，其餘往上疊（close：疊在最近的位置，像古箏那樣的五度、八度）
    const chord = (s) => { const tones = []; s.replace(/([#b]?)([1-7])/g, (_, a, d) => { let m = pitch(a, +d, ''); const pv = tones[tones.length - 1]; if (!tones.length) { while (m >= T.do) m -= 12; } else { while (m <= pv) m += 12; if (T.close) while (m - 12 > pv) m -= 12; } tones.push(m); }); return tones; };
    const tone = (c, i) => c[i % c.length] + 12 * Math.floor(i / c.length);
    const put = (at, e) => { e.step = at.s + Math.floor(at.o); const fr = at.o - Math.floor(at.o); if (fr > 0.001) e.fr = fr; ev.push(e); };   // 不在格子上的音（三十二分音符、掃弦）記下小數
    let bar0 = 0; const secs = [];
    const tag = (from, p) => { for (let i = from; i < ev.length; i++) if (!ev[i].p) ev[i].p = p; };   // v209：這個音屬於哪一個聲部（旋律 m0、伴奏 a0、鑼鼓 d），每一輪換配器時要用
    (T.S || []).forEach((sec, si) => {
      const chs = sec.ch.trim().split(/\s+/).map(chord), n = chs.length, s0 = bar0 * 16;
      const me = { at: s0, m: (sec.m || []).map((x, i) => ({ p: 'm' + i, inst: x[0] })), a: (sec.a || []).map((x, i) => ({ p: 'a' + i, low: x[4] === 'b' })) }; secs.push(me);
      // 旋律聲部
      (sec.m || []).forEach(([inst, v, oct, str, det], mi) => { const e0 = ev.length; str.split('|').forEach((bs, b) => {
        if (b >= n || !bs.trim()) return;
        let off = 0;
        for (const tok of bs.trim().split(/\s+/)) {
          const mt = /^([#b]?)([0-7])([',]*)([-./]*)([~^v>]*)$/.exec(tok);
          if (!mt) { Synth.warn.push(key + ' 段' + si + ' 第' + (b + 1) + '小節 ' + inst + '：看不懂「' + tok + '」'); continue; }
          let len = 1; for (const c of mt[4]) len = c === '/' ? len * 0.5 : c === '-' ? len + 1 : len + 0.5;
          len *= u;
          if (mt[2] !== '0' && off < 16) {
            const d = +mt[2], k = mt[5], m = pitch(mt[1], d, mt[3]) + 12 * oct + (det || 0), vel = v * (off % 8 === 0 ? 1 : off % 4 === 0 ? 0.93 : 0.85);
            if (k.includes('~') && TREM[inst]) { for (let q = 0; q < len - 0.01; q += tq) put({ s: s0 + b * 16, o: off + q }, { inst, m, len: tq, v: vel * (q ? 0.62 + 0.1 * ((q / tq) % 2) : 1) }); }
            else put({ s: s0 + b * 16, o: off }, { inst, m, len, v: vel, o: k ? { k, up: UP[d - 1], dn: DN[d - 1] } : null });
          }
          off += len;
        }
        if (Math.abs(off - 16) > 0.001) Synth.warn.push(key + ' 段' + si + ' 第' + (b + 1) + '小節 ' + inst + '：長度 ' + off + '（應該是 16）');
      }); tag(e0, 'm' + mi); });
      // 伴奏型（s：掃弦，和弦音一根一根很快地撥下去，最上面再加高八度）
      (sec.a || []).forEach(([inst, v, oct, pats, flag], ai) => {
        const P = pats.split('|'), e0 = ev.length;
        for (let b = 0; b < n; b++) {
          const p = P[b % P.length], c = chs[b];
          for (let s = 0; s < 16; s++) {
            const ch = p[s]; if (!ch || ch === '-') continue;
            let len = 1; while (s + len < 16 && p[s + len] === '-') len++;
            const step = s0 + b * 16 + s;
            if (flag === 'c') c.forEach(m => ev.push({ step, inst, m: m + 12 * oct, len, v }));
            else if (flag === 's') c.concat([tone(c, c.length)]).forEach((m, i) => put({ s: step, o: i * 0.12 }, { inst, m: m + 12 * oct, len, v: v * (1 - i * 0.07) * (s % 4 ? 0.85 : 1) }));
            else if (flag === 'b') { let r = c[0]; while (r >= 48) r -= 12; while (r < 36) r += 12; ev.push({ step, inst, m: r + (tone(c, +ch) - c[0]) + 12 * oct, len, v: v * (s % 8 ? 0.8 : 1) }); }
            else ev.push({ step, inst, m: tone(c, +ch) + 12 * oct, len, v: v * (s % 4 ? 0.85 : 1) });
          }
        }
        tag(e0, 'a' + ai);
      });
      // 鼓組（最後一小節換上過門）
      const d0 = ev.length;
      for (let b = 0; b < n; b++) {
        const D = (sec.f && b === n - 1) ? Object.assign({}, sec.d, sec.f) : (sec.d || {});
        for (const k in D) { const P = D[k].split('|'), p = P[b % P.length]; for (let s = 0; s < 16; s++) if (VEL[p[s]]) ev.push({ step: s0 + b * 16 + s, inst: k, d: 1, v: VEL[p[s]] }); }
      }
      tag(d0, 'd');
      (sec.hit || []).forEach(k => ev.push({ step: s0, inst: k, d: 1, v: k === 'gong' ? 0.5 : 0.9 }));   // 鑼本身很響，收一點
      bar0 += n;
    });
    // 環境音：整首平均撒開，位置帶一點亂數（每次都一樣）
    const total = bar0 * 16, R = Synth.rng(total + (T.bpm || 0));
    for (const [k, c, v] of T.fx || []) for (let i = 0; i < c; i++) ev.push({ step: Math.floor((i + R() * 0.8) * total / c), inst: k, d: 1, v });
    const steps = Array.from({ length: total }, () => []);
    for (const e of ev) { if (!Synth.inst[e.inst]) { Synth.warn.push(key + '：沒有「' + e.inst + '」這個樂器'); continue; } steps[e.step % total].push(e); }
    return (Synth.songs[key] = { T, steps, bars: bar0, secs, at: Object.fromEntries(secs.map((x, i) => [x.at, i])) });
  },
  // 演奏一個音。v209：真人不會每一下都剛好打在拍子上、一樣大力，所以時間差幾毫秒、輕重差一點；mix 是這一段這一輪的配器（下面的 mix）
  playEv(e, T, t, sp, dest, mix) {
    if (mix && mix.off[e.p]) return;
    const w = mix && mix.swap[e.p], f = Synth.inst[w ? w[0] : e.inst]; if (!f) return;
    const r = Math.random, tt = t + (r() - 0.4) * (e.d ? 0.007 : 0.014), v = e.v * (0.9 + r() * 0.2) * (w ? w[1] : 1);
    return e.d ? f(tt, v, dest) : f(tt, e.m + (w ? w[2] || 0 : 0), e.len * sp, v, dest, e.o);
  },
  // v209：曲子第一輪照樂譜演奏；之後每一段都換一點樣子，免得一直聽到一模一樣的東西——
  //  旋律偶爾換一樣樂器（撥弦換撥弦、吹拉換吹拉，大小補到差不多）、伴奏抽掉一兩個聲部、鑼鼓歇一下，偶爾只剩主奏和低音；
  //  場景曲每一輪中間停幾秒，讓耳朵休息，有時跳過一段。戰鬥曲不停也不跳，只稍微換配器
  SWAP: {
    dizi: [['paixiao', 1.1], ['erhu', 0.85]], paixiao: [['dizi', 0.85], ['erhu', 0.75]], erhu: [['dizi', 1.1], ['xun', 1.1]], xun: [['paixiao', 1.1], ['erhu', 0.85]], xiao: [['xun', 0.8, -12], ['paixiao', 0.85, -12]],
    zheng: [['yangqin', 1.2], ['pipa', 1.15]], pipa: [['yangqin', 1.05], ['ruan', 1.15]], yangqin: [['zheng', 0.78], ['pipa', 0.95]], guqin: [['ruan', 1], ['zheng', 0.68]], suona: [['erhu', 0.62]],
  },
  laps: {}, ALT: {},
  lap: {
  enter(tr, i) {
    const S = Synth, r = Math.random, L = tr.song.secs;
    if (i === 0 && tr.went) { S.laps[tr.key] = (S.laps[tr.key] || 0) + 1; if (tr.calm) tr.next += 1.8 + r() * 3.4; }
    const again = tr.went || S.laps[tr.key]; tr.went = true;
    if (again && tr.calm && L.length > 2 && i > 0 && i < L.length - 1 && !tr.hop && r() < 0.2) { tr.hop = true; i++; tr.step = L[i].at; } else tr.hop = false;
    tr.mix = S.laps[tr.key] ? S.lap.mix(L[i], tr.calm) : null;
  },
  mix(sec, calm) {
    const off = {}, swap = {}, r = Math.random, solo = calm && sec.m.length > 0 && r() < 0.18;
    sec.a.forEach((x) => { if (!x.low && (solo || r() < (calm ? 0.3 : 0.15))) off[x.p] = 1; });
    if (solo || (calm && r() < 0.3)) off.d = 1;
    sec.m.forEach((x) => { const c = Synth.SWAP[x.inst]; if (c && r() < (calm ? 0.35 : 0.2)) swap[x.p] = c[Math.floor(r() * c.length)]; });
    return { off, swap };
  },
  // 同一首場景曲在不同的地方、時候有不同的編法（見 audio-03 的 v209曲目）
  alt(key) { const f = Synth.ALT[key], k = f && f(); return k && typeof SYN_TRACKS !== 'undefined' && SYN_TRACKS[k] ? k : key; },
  },

  // ---------- 播放：排程器 ----------
  play(key) {
    if (typeof SYN_TRACKS === 'undefined') return;
    if (!SYN_TRACKS[key]) key = 'inn';
    if (!Synth.init()) return;
    Synth.resume();
    const use = Synth.lap.alt(key);
    if (Synth.cur === key && Synth.track && Synth.track.key === use) return;
    const C = Synth.ctx, t = C.currentTime;
    // v128：舊曲先淡出，新曲等一下才淡入（戰鬥曲快一點）
    const quick = typeof BGM_FIGHT !== 'undefined' && BGM_FIGHT.test(String(key));
    let t1 = t;
    if (Synth.track) { const old = Synth.track; Synth.pos[old.key] = old.step; Synth.fadeOut(old.g, t, quick ? 0.12 : 0.22); t1 = t + (quick ? 0.35 : 0.75); }
    const tIn = t1 + (quick ? 0.6 : 1.3);
    const song = Synth.compose(use); if (!song || !song.steps.length) return;
    const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.setValueAtTime(0.0001, t1); g.gain.linearRampToValueAtTime(song.T.gain || 1, tIn); g.connect(Synth.music);
    // 這首曲子自己的殘響線：跟著淡入淡出（Synth.mverb 在音量之後，靜音時回音也一起靜音）
    const rv = Synth.mverb || Synth.verb;
    g._wet = C.createGain(); g._wet.gain.setValueAtTime(0.0001, t); g._wet.gain.setValueAtTime(0.0001, t1); g._wet.gain.linearRampToValueAtTime(song.T.gain || 1, tIn); g._wet.connect(rv);
    if (song.T.wet) { const w = C.createGain(); w.gain.value = song.T.wet; g.connect(w); w.connect(rv); g._w = w; }   // 這首多加的殘響（坑道、墓室、深海）
    const restart = typeof BGM_RESTART !== 'undefined' && BGM_RESTART.includes(key);
    if (restart) Synth.laps[use] = (Synth.laps[use] ?? -1) + 1;   // 每次從頭放的曲子（戰鬥），第二次開始就換配器
    Synth.track = { key: use, song, g, step: restart ? 0 : (Synth.pos[use] || 0) % song.steps.length, next: t1 + 0.12, calm: !quick && !/^(arena|cook|emperor|settle)$/.test(key) };
    Synth.cur = key;
    if (!Synth.timer) Synth.timer = setInterval(Synth.tick, 25);
  },
  stop() {
    if (Synth.timer) { clearInterval(Synth.timer); Synth.timer = null; }   // 沒有曲子在放，排程器也停下（play 會再開）
    if (!Synth.track || !Synth.ctx) { Synth.cur = null; return; }
    const old = Synth.track, t = Synth.ctx.currentTime;
    Synth.pos[old.key] = old.step;
    Synth.fadeOut(old.g, t, 0.3);
    Synth.track = null; Synth.cur = null;
  },
  fadeOut(g, t, k) {
    // 還在淡入就又換曲：先把還沒走完的淡入取消，不然舊曲會繼續升到滿音量，跟新曲疊在一起
    [g, g._wet].forEach(x => { if (!x) return; const a = x.gain, v = a.value; a.cancelScheduledValues(t); a.setValueAtTime(v, t); a.setTargetAtTime(0.0001, t, k); });
    setTimeout(() => { try { g.disconnect(); if (g._wet) g._wet.disconnect(); if (g._w) g._w.disconnect(); } catch (e) { Dbg.err(e); } }, 1500);
  },
  tick() {
    const tr = Synth.track; if (!tr || !Synth.ctx) return;
    const C = Synth.ctx, T = tr.song.T, sp = 60 / T.bpm / 4;
    if (tr.next < C.currentTime - 0.5) tr.next = C.currentTime + 0.05;   // 分頁在背景太久：跳過
    while (tr.next < C.currentTime + 0.15) {
      const i = tr.song.at[tr.step];
      if (i != null) { if (tr.went && Synth.lap.alt(Synth.cur) !== tr.key) { Synth.play(Synth.cur); return; } Synth.lap.enter(tr, i); }
      const swing = (T.swing && tr.step % 2) ? sp * T.swing : 0;
      for (const e of tr.song.steps[tr.step]) { try { Synth.playEv(e, T, tr.next + swing + (e.fr ? e.fr * sp : 0), sp, tr.g, tr.mix); } catch (err) { Dbg.err(err); } }
      tr.step = (tr.step + 1) % tr.song.steps.length;
      tr.next += sp;
    }
  },

  // ---------- 音效 ----------
// v209：這裡原本有二十幾個手寫的舊音效，都換成音效庫（audio-02、audio-03 的 Sfx.lib）的新版本了，這裡只負責照名字找
  // dl 晚幾秒、v 另外再大或再小幾倍；第二個參數是文字（'log'）的時候是記錄文字觸發的，外層（audio-02）看完就用不到了
  sfx(name, dl, v) {
    const k = Sfx.lib[name] ? name : SFX_ALIAS[name];
    if (k) Sfx.play(k, typeof dl === 'number' ? dl : 0, v);
  },
};

// ---------- 音效掛鉤 ----------
(function () {
  if (typeof Explore !== 'undefined' && Explore.log && !Explore.log._syn) {
    const l0 = Layers.below('Explore.log', 'synth', Explore);
    Layers.add('Explore.log', 'synth', function (text, cls) {
      const out = l0.apply(this, arguments);
      if (!Explore.headless && typeof text === 'string' && !Act180.log(text, cls)) {   // v209：先看有沒有專屬的聲音（audio-03 的 Act180.LOG、RES）
        let s = null;
        if (/升到了 Lv/.test(text)) s = 'levelup';
        else if (/習得新技能/.test(text)) s = 'learn';
        else if (cls === 'floor') s = 'floor';
        else if (/【頭目戰】|【踢館・比武】/.test(text)) s = 'boss';
        else if (/擋住了去/.test(text)) s = 'encounter';
        else if (/擊退了/.test(text) && cls === 'good') s = 'win';
        else if (/倒下了！/.test(text)) s = 'kill';
        else if (/蓄力/.test(text)) s = 'charge';
        else if (/(?:生命|體力)耗盡|大家都倒下了|最後一個人也倒下了|再也撐不住了/.test(text)) s = 'lose';
        else if (cls === 'hurt') s = 'hurt';
        else if (/回復/.test(text) && cls === 'good') s = 'heal';
        else if (cls === 'skill') s = /會心/.test(text) ? 'crit' : 'skill';
        else if (/造成 \d+ 點傷害/.test(text)) s = /會心/.test(text) ? 'crit' : 'hit';
        else if (cls === 'loot') s = 'pickup';
        else if (cls === 'event') s = 'event';
        else if (cls === 'bad') s = 'bad';
        if (s) Synth.sfx(s, 'log');   // v25：'log' = 靠記錄文字判斷的備援（v25sfx.js 收到 Explore.emit 後會停用戰鬥類的）
      }
      return out;
    }, Explore);
    Explore.log._syn = true;
  }
  if (typeof Achv !== 'undefined' && Achv.give) {
    const g0 = Layers.below('Achv.give', 'synth', Achv);
    Layers.add('Achv.give', 'synth', function () { const ok = g0.apply(this, arguments); if (ok) Act180.done('achv'); return ok; }, Achv);
  }
})();
// 瀏覽器規定：要在點擊當下建立／喚醒音訊
if (typeof window !== 'undefined') ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { if (Synth.init()) { Synth.resume(); Synth.vol(); } }, { capture: true, passive: true }));
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  const t0 = Layers.below('UI.toast', 'synth', UI);
  Layers.add('UI.toast', 'synth', function (msg, cls) {
    const out = t0.apply(this, arguments);
    // v209：晚一步才響。同一件事已經有自己的聲音（打鐵、搗藥、銅錢……）就不再加「叮」，兩聲疊在一起聽不清楚
    if (cls === 'good' || cls === 'bad') setTimeout(() => { if (Act180.free(cls === 'bad')) Synth.sfx(cls === 'bad' ? 'deny' : 'chime'); }, 0);
    return out;
  }, UI);
  const clickSfx = (a) => {
    Synth.actSounded = true;
    const n = Act180.BTN[a];   // v180：有自己聲音的按鈕（audio-03）
    if (n && !/^ui_/.test(n)) Act180.done(n); else Synth.sfx(n || 'tick');
  };
  UI.onAct(null, function (a, _ds, _el, next) { clickSfx(a); return next(); }, 'synth.js');
  // 外層的掛鉤先處理掉、沒有傳到這一層的按鈕（配藥、寶珠、服丹、選單格……）也要有點擊聲：
  // 點擊一開始先歸零，按鈕處理完以後還沒響過就補響
  let cash = null;
  window.addEventListener('click', () => { Synth.actSounded = false; cash = G && G.money; }, true);
  window.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-act]') : null, a = el && !el.disabled && el.dataset.act;
    if (a && !Synth.actSounded) clickSfx(a);
    // v209：按完以後錢變了就是銅錢聲。原本只有買食材、賣古玩有，買菜譜、珍稀食材、兵器、丹藥都沒有；錢不夠沒買成的也不會響
    if (a && G && Number.isFinite(cash) && G.money !== cash && !/^(open|sleep|continue|startNamed)$/.test(a) && Act180.free()) Act180.done('coin');
  });
});

;
// ===== [v28score.js] 手寫場景樂譜與國樂樂器 =====
// ============================================================
//  v28：程式音樂重新編曲（樂譜與新樂器）
//  ・場景曲不用亂數產生，是一首一首照場景特色手寫的樂譜（全部原創）：
//    每首有自己的速度、調性、主奏樂器、對旋律、伴奏型、鑼鼓與環境音，分成幾個段落循環
//  ・樂器：二胡、嗩吶、揚琴、古琴、笙、編鐘、編磬、雲鑼、塤、排簫、中阮、胡琴群、古琴泛音……
//  ・鑼鼓：拍板、板鼓、堂鼓、大鼓、梆子、木魚、大鑼、小鑼、鐃鈸（悶擊的「才」）；另有菜刀、油鍋、鍋子、算盤、滑哨等環境音
//  ・v28b（依玩家的試聽意見重編）：
//    客棧重寫成六段（主題、二胡、問答、揚琴獨奏、全體），節奏有切分、附點、鑼鼓，不再一路同一個型
//    偃師地宮、雲海天闕、一般戰鬥、天子品評重寫：拿掉西洋鼓組、弦樂、銅管、失真吉他，改用鑼鼓經與民族樂器
//    比武擂台加重鑼鼓與嗩吶；料理對決改成「蹦恰蹦恰」的逗趣曲，有吵架、試菜冷場、滑哨；後山礦坑更低沉；古墓的風聲放慢、退到背景
//    新曲：營業結算、七夕與感情結局、碎裂迴廊、最終頭目與隱藏頭目
//  ・樂譜寫法（簡譜）：1–7 是音階的第幾音（do 由每首的 do 決定），0 是休止；' 高八度、, 低八度；# b 升降
//    一個音預設是八分音符；每多一個 - 多一個八分音符、. 多半個、/ 減半（// 是三十二分音符）；| 分小節
//    音符最後可以加裝飾音：^ 倚音、~ 顫音（撥弦樂器是輪指）、v 從下面滑上來、> 尾音往下甩
//    和弦寫組成音（如 15 = do sol、613 = la do mi），伴奏型是十六格的字串：0–4 是和弦的第幾個音，- 是延長
//    close：和弦疊在最近的位置；伴奏型旗標 c 整個和弦、s 掃弦、b 低音
//  （載入順序：… → bgm → synth → v28score → v33music → v25sfx → ui → main）
// ============================================================

// ---------- 新樂器 ----------
Object.assign(Synth, {
  shaper() {
    if (!Synth._ws) { const n = 1025, c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = Math.tanh((i * 2 / (n - 1) - 1) * 5); Synth._ws = c; }   // 點數要奇數：輸入 0 時輸出剛好是 0，不會漏直流
    const w = Synth.ctx.createWaveShaper(); w.curve = Synth._ws; return w;
  },
  peak(f, q, db, dest) { const b = Synth.ctx.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = f; b.Q.value = q; b.gain.value = db; b.connect(dest); return b; },
  // 一個會慢慢消失的泛音：[倍數, 音量, 長度]
  partials(t, f, list, g, bend) {
    const S = Synth;
    list.forEach(([r, a, d]) => { const pg = S.gn(0, g); pg.gain.setValueAtTime(a, t); pg.gain.exponentialRampToValueAtTime(0.0001, t + d); const x = S.osc('sine', f * r * (bend || 1), t, t + d, pg); if (bend) x.frequency.exponentialRampToValueAtTime(f * r, t + 0.09); });
  },
});

Object.assign(Synth.inst, {
  // 二胡：帶鼻音的弓弦，音頭從下面滑上來，慢慢揉出顫音（v28b：拿掉方波，鼻音收一點）
  erhu(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.45), end = t + Math.max(0.1, dur * 0.96);
    const lp = S.filt('lowpass', 2300, 0.6, S.peak(1000, 1, 5, g));
    S.env(g, t, Math.min(0.07, dur * 0.3), 0.2 * v, 0.15, 0.85, 0.14, end);
    const o1 = S.osc('sawtooth', f, t, end + 0.2, lp), o2 = S.osc('triangle', f, t, end + 0.2, S.gn(0.6, lp), 5);
    if (!S.orn([[o1, 1], [o2, 1]], t, f, dur, o)) [o1, o2].forEach(x => { x.frequency.setValueAtTime(f * 0.966, t); x.frequency.exponentialRampToValueAtTime(f, t + 0.07); });
    if (dur > 0.25) S.vib([o1, o2], t, end + 0.2, 5.8, f * 0.011, Math.min(0.3, dur * 0.4));
  },
  // 嗩吶：喜慶的簧片聲（v28b：改成濾過的鋸齒波加一個鼻音峰，亮但不刺；加入生物簧片波更自然）
  suona(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.3), end = t + Math.max(0.06, dur * 0.92);
    const hp = S.filt('highpass', 380, 0.5, S.filt('lowpass', 2400, 0.65, S.peak(1250, 1.2, 5.2, g)));
    S.env(g, t, 0.03, 0.19 * v, 0.08, 0.84, 0.08, end);
    const wt = (S.waves && S.waves.reed) ? 'reed' : 'sawtooth';
    const o1 = S.osc(wt, f, t, end + 0.12, hp), o2 = S.osc('sawtooth', f, t, end + 0.12, S.gn(0.42, hp), 6);
    if (!S.orn([[o1, 1], [o2, 1]], t, f, dur, o)) [o1, o2].forEach(x => { x.frequency.setValueAtTime(f * 0.975, t); x.frequency.exponentialRampToValueAtTime(f, t + 0.04); });
    if (dur > 0.2) S.vib([o1, o2], t, end + 0.1, 6.2, f * 0.01, Math.min(0.18, dur * 0.3));
  },
  // 揚琴：竹槌敲鋼弦，清脆帶一點金屬尾音
  yangqin(t, m, dur, v, dest, o) {
    const S = Synth, g = S.bus(dest, 0.4);
    S.str.pluck('yangqin', t, m, dur, Math.min(Math.max(dur * 1.4, 0.4), 1.6), 0.5 * v, g, o);
    S.puff(t, 'bandpass', 2600, 1, 0.001, 0.014, 0.03 * v, g);
  },
  // 古琴：低沉的撥弦，餘韻很長，尾巴帶一點吟猱
  guqin(t, m, dur, v, dest, o) {
    const S = Synth, g = S.bus(dest, 0.5), hold = Math.min(Math.max(dur * 1.3, 1), 3.2), s = S.str.pluck('guqin', t, m, dur, hold, 0.6 * v, g, o, 1.014);
    if (dur > 0.5) S.vib([{ frequency: s.playbackRate }], t, t + hold, 4.2, 0.0075, 0.4);   // 左手在弦上輕輕揉
  },
  // 古琴泛音：輕觸琴弦的空靈聲
  fan(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    S.osc('sine', f, t, t + 2.2, g); S.osc('sine', f * 2, t, t + 0.8, S.gn(0.12, g)); S.osc('triangle', f, t, t + 0.3, S.gn(0.15, g));
  },
  // 笙：像小風琴的和聲
  sheng(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.35), end = t + Math.max(0.08, dur * 0.95), lp = S.filt('lowpass', 1700, 0.7, g);
    S.env(g, t, Math.min(0.06, dur * 0.3), 0.045 * v, 0.1, 0.9, 0.12, end);
    S.osc('square', f, t, end + 0.15, lp); S.osc('sine', f * 2, t, end + 0.15, S.gn(0.5, lp), 4); S.osc('sine', f, t, end + 0.15, S.gn(0.6, g), -3);
  },
  // 塤：陶土吹的，又低又空，帶一點氣聲
  xun(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.5), end = t + dur * 0.95;
    S.env(g, t, Math.min(0.1, dur * 0.3), 0.27 * v, 0.2, 0.8, 0.25, end);
    const a = S.osc('sine', f, t, end + 0.3, g), b = S.osc('sine', f * 2, t, end + 0.3, S.gn(0.1, g)), c = S.osc('triangle', f, t, end + 0.3, S.gn(0.15, g));
    S.vib([a, c], t, end + 0.3, 4.4, f * 0.007, 0.3);
    S.orn([[a, 1], [b, 2], [c, 1]], t, f, dur, o);
    S.noiseSrc(t, dur, S.filt('bandpass', f * 2.2, 1.4, S.gn(0.1 * v, g)));
  },
  // 排簫：一排竹管，氣聲比簫多、音色比簫亮
  paixiao(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.5), end = t + dur * 0.95;
    S.env(g, t, Math.min(0.06, dur * 0.3), 0.22 * v, 0.15, 0.8, 0.2, end);
    const a = S.osc('sine', f, t, end + 0.25, g), b = S.osc('triangle', f, t, end + 0.25, S.gn(0.3, g));
    S.vib([a, b], t, end + 0.25, 5, f * 0.005, 0.35);
    S.orn([[a, 1], [b, 1]], t, f, dur, o);
    S.noiseSrc(t, dur, S.filt('bandpass', f * 1.5, 1.2, S.gn(0.22 * v, g)));
    S.puff(t, 'bandpass', f * 3, 2, 0.005, 0.06, 0.04 * v, g);
  },
  // 胡琴群：好幾把二胡一起拉的長音，民樂團裡代替西洋弦樂
  huqin(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.5), end = t + Math.max(0.12, dur * 0.97);
    const lp = S.filt('lowpass', 1700, 0.6, S.peak(950, 1, 4, g));
    S.env(g, t, Math.min(0.25, dur * 0.35), 0.06 * v, 0.2, 0.9, 0.3, end);
    const os = [-9, 0, 8].map(d => S.osc('sawtooth', f, t, end + 0.35, lp, d));
    S.vib(os, t, end + 0.35, 5.2, f * 0.007, 0.25);
    S.orn(os.map(x => [x, 1]), t, f, dur, o);
  },
  // 阮：圓圓的撥弦，彈低音和節奏
  ruan(t, m, dur, v, dest, o) {
    const S = Synth, g = S.bus(dest, 0.12);
    S.str.pluck('ruan', t, m, dur, Math.min(Math.max(dur * 1.1, 0.2), 1.2), 0.62 * v, g, o, 1.005);
  },
  // 編鐘：青銅鐘，一口鐘同時有兩個音（差小三度），尾音很長
  bianzhong(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.65);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.28 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
    S.partials(t, f, [[1, 1, 3.4], [1.19, 0.35, 1.6], [2, 0.45, 2.2], [2.76, 0.25, 1.2], [4.1, 0.1, 0.5]], g);
    S.blip(t, f * 0.5, f * 0.45, 0.12, 0.08 * v, g);
  },
  // 編磬：石頭做的磬，比鐘短、比較木
  qing(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.55);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24 * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    S.partials(t, f, [[1, 1, 1.5], [2.32, 0.3, 0.6], [4.25, 0.1, 0.22]], g);
    S.puff(t, 'lowpass', 1400, 1, 0.001, 0.04, 0.12 * v, g);
  },
  // 雲鑼：一架有音高的小鑼，音頭會往上翹一點，像星星
  yunluo(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
    S.partials(t, f, [[1, 1, 1.7], [2.02, 0.22, 0.7], [2.93, 0.1, 0.35]], g, 0.985);
  },
  // 鋼片琴、水晶：很乾淨的高音
  celesta(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22 * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    S.osc('sine', f, t, t + 1.1, g); S.osc('sine', f * 3, t, t + 0.4, S.gn(0.12, g)); S.osc('sine', f * 4.2, t, t + 0.1, S.gn(0.05, g));
  },
  // 音樂盒：比鋼片琴更短、更脆，帶一點撥簧的雜音
  mbox(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.55);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32 * v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    S.osc('sine', f, t, t + 0.85, g); S.osc('sine', f * 2, t, t + 0.5, S.gn(0.25, g), -6); S.osc('sine', f * 5.3, t, t + 0.05, S.gn(0.07, g));
    S.puff(t, 'bandpass', 3000, 2, 0.001, 0.015, 0.025 * v, g);
  },
  // 合唱：「啊——」的史詩人聲墊音（用生物聲帶波＋三聲部微失諧＋氣息，宏大不刺耳）
  choir(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.65), end = t + dur, mix = S.ctx.createGain();
    S.env(g, t, Math.min(0.42, dur * 0.32), 0.36 * v, 0.28, 0.86, 0.52, end);
    [[620, 4.8, 1.05], [1080, 5.8, 0.62], [2550, 7.2, 0.2]].forEach(([fq, q, a]) => mix.connect(S.filt('bandpass', fq, q, S.gn(a, g))));
    const wtype = (S.waves && S.waves.glottal) ? 'glottal' : 'sawtooth';
    const os = [-11, 0, 11].map(d => S.osc(wtype, f, t, end + 0.6, mix, d));
    S.vib(os, t, end + 0.6, 4.8, f * 0.006, 0.28);
    if (S.noiseSrc) S.noiseSrc(t, dur + 0.3, S.gn(0.08, mix), 1, 'pink');
  },
  // 史詩號角（法國號／古戰角混合）：渾厚飽和銅管起音＋溫暖低八度托底
  horn(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.48), end = t + Math.max(0.12, dur * 0.96);
    const body = S.drive ? S.drive('soft', g) : g;
    const lp = S.filt('lowpass', 360, 1.2, S.peak(720, 1.1, 4, body));
    lp.frequency.setValueAtTime(Math.max(240, f * 1.4), t);
    lp.frequency.exponentialRampToValueAtTime(Math.min(2600, f * 7.2), t + Math.min(0.16, dur * 0.34));
    lp.frequency.exponentialRampToValueAtTime(Math.min(1450, f * 4.0), end);
    S.env(g, t, Math.min(0.075, dur * 0.26), 0.24 * v, 0.18, 0.86, 0.22, end);
    const o1 = S.osc((S.waves && S.waves.reed) ? 'reed' : 'sawtooth', f, t, end + 0.28, lp, -6);
    const o2 = S.osc('sawtooth', f, t, end + 0.28, S.gn(0.5, lp), 6);
    const o3 = S.osc('triangle', f * 0.5, t, end + 0.28, S.gn(0.3, lp));
    S.orn([[o1, 1], [o2, 1], [o3, 0.5]], t, f, dur, o);
    if (dur > 0.35) S.vib([o1, o2], t, end + 0.25, 4.6, f * 0.0055, 0.22);
  },
  // 弦樂：長音
  strings(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.5), end = t + dur, lp = S.filt('lowpass', 1700, 0.5, g);
    S.env(g, t, Math.min(0.3, dur * 0.4), 0.055 * v, 0.2, 0.9, 0.35, end);
    [-10, 0, 9].forEach(d => S.osc('sawtooth', f, t, end + 0.4, lp, d));
  },
  // 弦樂：短促的頓音
  stacc(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.3), end = t + 0.09, lp = S.filt('lowpass', 1800, 0.6, g);
    S.env(g, t, 0.012, 0.13 * v, 0.06, 0.6, 0.09, end);
    [-9, 8].forEach(d => S.osc('sawtooth', f, t, end + 0.12, lp, d));
  },
  // 低音銅管：音頭慢慢張開
  brass(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.35), end = t + Math.max(0.1, dur * 0.92), lp = S.filt('lowpass', 400, 1.5, g);
    lp.frequency.setValueAtTime(320, t); lp.frequency.linearRampToValueAtTime(1300, t + Math.min(0.14, dur * 0.5)); lp.frequency.exponentialRampToValueAtTime(700, end);
    S.env(g, t, 0.04, 0.16 * v, 0.2, 0.8, 0.1, end);
    S.osc('sawtooth', f, t, end + 0.15, lp, -5); S.osc('sawtooth', f, t, end + 0.15, lp, 5);
  },
  // 失真吉他（v28b 起曲子裡不用了，留著給舊的呼叫）
  eguitar(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.12), end = t + Math.max(0.07, dur * 0.8);
    const lp = S.filt('lowpass', 1800, 0.8, g), ws = S.shaper(); ws.connect(lp);
    const pre = S.gn(0.9, ws);
    g.gain.value = 0; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1 * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.04 * v, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.04);
    S.osc('sawtooth', f, t, end + 0.06, pre); S.osc('sawtooth', f * 1.498, t, end + 0.06, S.gn(0.7, pre));
  },
  // 低頻：感覺得到、不太聽得見的那種
  sub(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest), end = t + dur;
    S.env(g, t, Math.min(0.6, dur * 0.4), 0.15 * v, 0.2, 0.9, 0.5, end);
    S.osc('sine', f, t, end + 0.6, g); S.osc('triangle', f, t, end + 0.6, S.gn(0.25, g), 6);
  },
  // 倒放的撥弦：聲音由小變大，然後突然收掉
  rev(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.7), end = t + dur, lp = S.filt('lowpass', 600, 1, g);
    lp.frequency.setValueAtTime(500, t); lp.frequency.exponentialRampToValueAtTime(2600, end);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2 * v, end); g.gain.linearRampToValueAtTime(0.0001, end + 0.03);
    S.osc('sawtooth', f, t, end + 0.05, lp); S.osc('triangle', f * 2, t, end + 0.05, lp, 5);
  },

  // ---- 鑼鼓 ----
  woodHi(t, v, dest) { Synth.inst.wood(t, v * 0.8, dest, true); },
  clap(t, v, dest) { const S = Synth, g = S.bus(dest, 0.2); S.puff(t, 'bandpass', 2100, 3, 0.001, 0.035, 0.3 * v, g); S.blip(t, 1150, 1050, 0.04, 0.14 * v, g); },                        // 拍板
  bangu(t, v, dest) { const S = Synth, g = S.bus(dest, 0.12); S.blip(t, 1020, 780, 0.05, 0.2 * v, g); S.puff(t, 'bandpass', 2500, 2, 0.001, 0.03, 0.12 * v, g); },                      // 板鼓
  tanggu(t, v, dest) { const S = Synth, g = S.bus(dest, 0.2); S.blip(t, 270, 175, 0.22, 0.36 * v, g); S.blip(t, 430, 300, 0.06, 0.08 * v, g); S.puff(t, 'bandpass', 1100, 0.9, 0.001, 0.045, 0.14 * v, g); },                         // 堂鼓
  bangzi(t, v, dest) { const S = Synth, g = S.bus(dest, 0.12); S.blip(t, 1480, 1420, 0.045, 0.16 * v, g); S.puff(t, 'bandpass', 1800, 4, 0.001, 0.02, 0.1 * v, g); },                 // 梆子
  sgong(t, v, dest) { const S = Synth, g = S.bus(dest, 0.35); [1, 1.48, 2.31].forEach((r, i) => S.blip(t, 520 * r, 700 * r, 0.42 / (1 + i * 0.5), 0.1 * v / (1 + i), g)); },               // 小鑼（「台」）：音會往上翹
  nao(t, v, dest) {   // 鐃鈸悶擊（鑼鼓經的「才」）
    const S = Synth, g = S.bus(dest, 0.25); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11 * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    S.noiseSrc(t, 0.18, S.filt('bandpass', 2400, 0.7, g)); [560, 905].forEach(f => S.blip(t, f, f, 0.12, 0.025 * v, g));
  },
  luo(t, v, dest) {   // 大鑼（「倉」）：音往下沉，比 gong 短，打在節奏裡不會糊
    const S = Synth, g = S.bus(dest, 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    [[1, 1], [1.47, 0.5], [2.05, 0.35], [2.9, 0.18]].forEach(([r, a]) => { const x = S.osc('sine', 190 * r, t, t + 1.3, S.gn(a, g)); x.frequency.exponentialRampToValueAtTime(150 * r, t + 0.9); });
    S.puff(t, 'bandpass', 700, 1, 0.003, 0.25, 0.25 * v, g);
  },
  tick(t, v, dest) { const S = Synth, g = S.bus(dest, 0.1); S.blip(t, 2000, 1800, 0.014, 0.08 * v, g); S.puff(t, 'bandpass', 3000, 1, 0.001, 0.012, 0.035 * v, g); },                   // 機關、漏刻的滴答
  anvil(t, v, dest) { const S = Synth, g = S.bus(dest, 0.7); [[1, 0.3], [1.5, 0.2], [2.76, 0.12]].forEach(([r, d]) => S.blip(t, 1100 * r, 1100 * r, d, 0.045 * v, g)); S.puff(t, 'bandpass', 2500, 1, 0.001, 0.02, 0.06 * v, g); },   // 鐵錘敲石頭
  drip(t, v, dest) { const S = Synth, g = S.bus(dest, 1.2), f = 1300 + Math.random() * 1100; S.blip(t, f, f * 0.55, 0.07, 0.1 * v, g); S.blip(t + 0.09, f * 1.3, f * 0.9, 0.05, 0.045 * v, g); },   // 水滴
  sizzle(t, v, dest) { const S = Synth, g = S.bus(dest, 0.1); S.puff(t, 'bandpass', 3800, 0.5, 0.03, 0.24, 0.08 * v, g); },                                                               // 油鍋
  chop(t, v, dest) { const S = Synth, g = S.bus(dest, 0.12); S.blip(t, 310, 140, 0.05, 0.3 * v, g); S.puff(t, 'bandpass', 1300, 2, 0.001, 0.03, 0.16 * v, g); },                         // 菜刀剁砧板
  pot(t, v, dest) { const S = Synth, g = S.bus(dest, 0.25); S.blip(t, 540, 520, 0.38, 0.16 * v, g); S.blip(t, 1290, 1270, 0.16, 0.05 * v, g); S.puff(t, 'lowpass', 1800, 1, 0.001, 0.03, 0.1 * v, g); },   // 敲鍋子
  abacus(t, v, dest) { const S = Synth, g = S.bus(dest, 0.1); S.blip(t, 2300, 2200, 0.018, 0.09 * v, g); S.blip(t + 0.035, 1900, 1850, 0.016, 0.07 * v, g); S.puff(t, 'bandpass', 2800, 2, 0.001, 0.015, 0.05 * v, g); },   // 算盤「噠噠」
  slideup(t, v, dest) { const S = Synth, g = S.bus(dest, 0.25); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * v, t + 0.04); g.gain.setValueAtTime(0.09 * v, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42); const o = S.osc('sine', 520, t, t + 0.45, g); o.frequency.exponentialRampToValueAtTime(1400, t + 0.36); S.vib([o], t, t + 0.45, 9, 20, 0.05); },   // 滑哨往上
  slidedn(t, v, dest) { const S = Synth, g = S.bus(dest, 0.25); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * v, t + 0.04); g.gain.setValueAtTime(0.09 * v, t + 0.34); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48); const o = S.osc('sine', 1400, t, t + 0.5, g); o.frequency.exponentialRampToValueAtTime(420, t + 0.42); S.vib([o], t, t + 0.5, 9, 20, 0.05); },   // 滑哨往下
  boing(t, v, dest) { const S = Synth, g = S.bus(dest, 0.2); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); const o = S.osc('sine', 140, t, t + 0.58, g); o.frequency.exponentialRampToValueAtTime(420, t + 0.1); o.frequency.exponentialRampToValueAtTime(210, t + 0.5); S.vib([o], t, t + 0.58, 16, 35, 0.02); },   // 「咚～嗡」
  frame(t, v, dest) { const S = Synth, g = S.bus(dest, 0.25); S.blip(t, 125, 74, 0.28, 0.42 * v, g); S.puff(t, 'lowpass', 500, 1, 0.002, 0.06, 0.08 * v, g); },                          // 手鼓
  shimmer(t, v, dest) { const S = Synth, g = S.bus(dest, 0.9), k = 1 + Math.random() * 0.03; [1760, 2637, 3520].forEach((f, i) => S.blip(t + i * 0.012, f * k, f * k, 1.6 - i * 0.3, 0.018 * v, g)); },   // 劍鳴
  chime(t, v, dest) { const S = Synth, g = S.bus(dest, 0.9), f = [1047, 1175, 1319, 1568, 1760, 2093][Math.floor(Math.random() * 6)]; S.blip(t, f, f, 1.5, 0.045 * v, g); S.blip(t, f * 2.76, f * 2.76, 0.4, 0.01 * v, g); },   // 風鈴、狐火
  crack(t, v, dest) { const S = Synth, g = S.bus(dest, 0.8); S.puff(t, 'bandpass', 2600, 0.8, 0.001, 0.045, 0.1 * v, g); S.blip(t + 0.01, 2093, 2060, 0.28, 0.025 * v, g); S.blip(t + 0.03, 2794, 2760, 0.2, 0.018 * v, g); },   // 鏡子裂開
  sand(t, v, dest) {   // 流砂：細密顆粒流砂
    const S = Synth, g = S.bus(dest, 0.5), b = S.filt('bandpass', 2800, 0.9, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.065 * v, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    S.noiseSrc(t, 2.5, b, 0.72, 'grain');
  },
  thunder(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.55), b = S.filt('lowpass', 185, 0.7, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.55 * v, t + 0.08); g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    S.noiseSrc(t, 3.2, b, 0.65, 'brown');
  },
  // 風：緩慢低頻山風（粉紅雜訊更自然柔和）
  wind(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.32), b = S.filt('lowpass', 320, 0.75, g);
    b.frequency.setValueAtTime(250, t); b.frequency.linearRampToValueAtTime(640, t + 4.5); b.frequency.linearRampToValueAtTime(280, t + 9.5);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * v, t + 4); g.gain.linearRampToValueAtTime(0.0001, t + 9.8);
    S.noiseSrc(t, 10, b, 0.9, 'pink');
  },
  wave(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.24), b = S.filt('lowpass', 300, 0.55, g);
    b.frequency.setValueAtTime(260, t); b.frequency.linearRampToValueAtTime(1250, t + 2.4); b.frequency.linearRampToValueAtTime(240, t + 5.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.17 * v, t + 2.4); g.gain.linearRampToValueAtTime(0.0001, t + 5.8);
    S.noiseSrc(t, 5.9, b, 1, 'pink');
  },
  cricket(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.2), f = 3400 + Math.random() * 400; g.gain.setValueAtTime(0, t);
    for (let i = 0; i < 9; i++) { g.gain.setValueAtTime(0.016 * v, t + i * 0.045); g.gain.setValueAtTime(0, t + i * 0.045 + 0.022); }
    S.osc('sine', f, t, t + 0.45, g);
  },
  creak(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.55), b = S.filt('bandpass', 580, 12, g);
    b.frequency.setValueAtTime(480, t); b.frequency.linearRampToValueAtTime(840, t + 0.5); b.frequency.linearRampToValueAtTime(540, t + 1.1);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24 * v, t + 0.22); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
    const o = S.osc((S.waves && S.waves.rasp) ? 'rasp' : 'sawtooth', 44, t, t + 1.2, b); o.frequency.linearRampToValueAtTime(62, t + 0.55); o.frequency.linearRampToValueAtTime(42, t + 1.15);
  },
  whale(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.9), lp = S.filt('lowpass', 520, 0.8, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.15 * v, t + 0.9); g.gain.linearRampToValueAtTime(0.1 * v, t + 2.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
    const wt = (S.waves && S.waves.glottal) ? 'glottal' : 'sine';
    const o = S.osc(wt, 152, t, t + 4.1, lp); o.frequency.exponentialRampToValueAtTime(106, t + 1.6); o.frequency.exponentialRampToValueAtTime(132, t + 3.8);
    S.vib([o], t, t + 4.1, 2.8, 2.5, 0.4);
  },
  crowd(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.25), b = S.filt('bandpass', 950, 0.7, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.08 * v, t + 1.2); g.gain.linearRampToValueAtTime(0.06 * v, t + 2.4); g.gain.linearRampToValueAtTime(0.0001, t + 3.6);
    S.noiseSrc(t, 3.7, b, 0.8);
  },
});

// 五聲音階整體移 k 級（k = -1：宮調的旋律變成羽調，同一段旋律聽起來變成小調）
function synShift(s, k) {
  const P = [1, 2, 3, 5, 6];
  return s.replace(/([#b]?)([1-7])([',]*)/g, (all, acc, d, mk) => {
    const i = P.indexOf(+d); if (i < 0 || acc) return all;
    let oc = (mk.match(/'/g) || []).length - (mk.match(/,/g) || []).length, j = i + k;
    while (j < 0) { j += 5; oc--; } while (j > 4) { j -= 5; oc++; }
    return P[j] + (oc > 0 ? "'".repeat(oc) : ','.repeat(-oc));
  });
}

// ---------- 樂譜 ----------
// 每首：bpm 速度、do 是簡譜 1 的音高（MIDI）、swing 搖擺、wet 整首多加的殘響、gain 整首音量、close 和弦疊法、S 是依序演奏的段落
// 段落：ch 每小節一個和弦；m 旋律聲部 [樂器, 音量, 八度, 樂譜, 微調音高]；a 伴奏 [樂器, 音量, 八度, 型, 'c' 整個和弦／'s' 掃弦／'b' 低音]
//       d 鑼鼓（x 普通、X 重、o 輕）；f 段落最後一小節換上的過門；hit 段落第一拍敲一下；fx 環境音 [名稱, 整首出現幾次, 音量]
// 客棧的主題（碎裂迴廊、最終頭目、鏡淵都會引用它）
const SYN_INN_A = "5 5/ 6/ 1'-^ 6 5 3 5|6/ 5/ 3/ 5/ 6 1' 5---|5 5/ 6/ 1'- 2' 3' 2'^ 1'|2'/ 3'/ 2'/ 1'/ 6 1' 2'---~|3'- 2'/ 3'/ 5' 3' 2' 1' 6|5 6 1' 2' 6-^ 5-|3/ 5/ 6/ 1'/ 5 3 2/ 3/ 2/ 1/ 6, 1|2- 3/ 2/ 1/ 6,/ 1---";
const SYN_INN_M = synShift(SYN_INN_A, -1);
const SYN_IA = SYN_INN_A.split('|'), SYN_IM = SYN_INN_M.split('|');
const SYN_SETTLE_A = "3 5 6 1' 6 5 3-|2 3 5 3 2 1 2-|3 5 6 1' 2' 1' 6 5|6-v 5 6 5---|1' 6 1' 2' 3'- 2' 1'|6 5 6 1' 5---v|3 5 3 2 1- 6, 1|2-- 3 1---";
const SYN_LOVE_A = "3-- 5 6- 5 3|2--- 3 2 1 6,|1-- 2 3- 5 3|2-------|3-- 5 6- 1' 6|5--- 3 5 6 1'|2'-- 1' 6- 5 3|5-------";
const SYN_FB_INTRO = "6--- 1'- 3'-|2'--- 1'- 6-|4'--- 3'- 2'-|3'--- #5'- 3'-|6'--- 3'- 1'-|4'--- 2'- 6-|b7--- 2'- 4'-|3'-- 3'/ #5'/ 7'---";
const SYN_FB_A = "6--v 1' 3'- 2' 1'|6-- 3 6---|4'-- 3' 2'- 1' 6|5---~ 2'- 7-|2'--v 4' 6'- 4' 2'|3'-- 1' 6---|4'- 3' 2' 1'- 2' 4'|3'-- #5' 7'---";
const SYN_FB_A_H = "|0--- 6- 1'-||0--- 5- 7-||0--- 6- 3'-||0--- 3'- #5'-";
const SYN_FB_B = "2'/ 4'/ 2'/ 1'/ 6 1' 2'- 4'-|6'/ 4'/ 2'/ 1'/ 6 2' 4'---|3'/ 2'/ 1'/ 6/ 3 6 1'- 3'-|6'/ 3'/ 2'/ 1'/ 6 1' 3'---|4'/ 6'/ 4'/ 2'/ 1' 2' 4'- 6'-|b7'/ 5'/ 4'/ 2'/ b7 2' 4'---|3'/ #5'/ 7'/ #5'/ 3'/ #5'/ 7'/ #5'/ 3''- 7'-|#5'/ #5'/ #5'/ #5'/ 7'/ 7'/ 7'/ 7'/ 3''---~";
const SYN_FB_B2 = "6'---v 4'- 2'-|4'-- 2' 1'---|3'---v 2'- 1'-|6---~ 3'---|4'---v 6'- 4'-|b7'--- 5'- 4'-|3'--- #5'---|7'---~ 3''--->";
const SYN_FB_DESPAIR = [SYN_IM[0], SYN_IM[1], SYN_IM[2], "3- 2 1 3- #5-", "6---v 1'- 2'-", "4'--- 3'- 2'-", "5'--- 3'- 2' 3'", "5'- 6'- 7'---~"].join('|');
const SYN_FB_HOPE = "1''---v 5'- 3'-|2''-- 1'' 7'- 5'-|6'---v 3'- 1'-|3'-- 5' 6'---|4'-- 6' 1''- 6' 5'|5'-- 3' 1'---|2'-- 4' 6'- 1'' 6'|5'---~ 5'- 6' 7'";
const SYN_FB_HOPE_H = "1'--- 3'- 5'-|5'--- 2'- 7-|6--- 1'- 3'-|3'--- 6---|4'--- 2'- 6-|1'--- 5---|2'--- 4'- 6'-|5'--- 5'---";
const SYN_FB_CODA = "1''---~ 5'- 3'-|1''--- 6'- 4'-|5'--- 7'- 2''-|3''---~ #5'--->";
const SYN_BT_A = "6,v 6,/ 1/ 3 6,/ 1/ 2-^ 3-|5/ 3/ 2/ 3/ 6,- 6,/ 1/ 2/ 3/ 6,-|3 3/ 5/ 6 3/ 5/ 6-^ 1'-|2'/ 1'/ 6/ 5/ 6- 5/ 3/ 2/ 3/ 6,-|6v 6/ 1'/ 3' 2'/ 1'/ 6-^ 5-|3'/ 2'/ 1'/ 2'/ 3'- 5'/ 3'/ 2'/ 1'/ 6-|1'- 6/ 5/ 3/ 5/ 6- 3 5|6---~ 6,/ 1/ 2/ 3/ 5/ 3/ 2/ 1/";
const SYN_BT_B = "5- 6 1' 2'- 3' 5'|3'--- 2'/ 3'/ 2'/ 1'/ 6 5|6- 1' 2' 3'- 5' 6'|5'---~ 3'/ 5'/ 3'/ 2'/ 1' 2'|3'- 2' 1' 6- 1' 2'|3'/ 2'/ 1'/ 6/ 5/ 6/ 1'/ 2'/ 3'---|2'- 1' 6 5- 3 5|6---~ 0---";
const SYN_AR_E = "6-v 6 1' 2'-^ 1' 6|5 6 1' 2' 3'--->|||1'- 1' 2' 3'-^ 2' 1'|6 1' 2' 1' 6---|2'- 2' 3' 5'-^ 3' 2'|3'- 2' 1' 6---";
const SYN_AR_D = "||5'- 3' 2' 3'-^ 2' 1'|2' 3' 2' 1' 5---~|||0--- 5'/ 3'/ 2'/ 3'/ 5'-|6'- 5' 3' 6'---";
const SYN_CK_A = "1 0 3 0 5- 3 5|6 5 3 5 1'-> 0-|2 0 3 0 5- 6 5|3/ 2/ 1/ 2/ 3 5 2- 0-|1' 0 6 0 5- 6 1'|2'/ 1'/ 6/ 1'/ 2' 3' 5'-> 0-|3'/ 2'/ 1'/ 6/ 5/ 6/ 1'/ 2'/ 3' 2' 1' 6|5 0 5v 0 1- 0-";
const SYN_CK_D = "|0----- 5'/ 6'/ 5'||0----- 3'/ 5'/ 6'||0----- 6'/ 5'/ 3'||0----- 1'' 0";
const SYN_EM_A = "1'--v 2' 3'- 5'-|5'-- 3' 2'---|6--v 1' 2'- 3'-|3'-- 2' 1'- 5-|4'-- 6' 5'- 3' 1'|3'-- 2' 1'---|2'-- 3' 5'- 6' 1''|5'---~ 2'- 5'-";
const SYN_EM_B = "5- 6 1' 3'- 2' 1'|6---~ 5- 3-|4- 6 1' 2'- 1' 6|5---~ 0- 5 6|3'- 2' 1' 2'- 1' 6|1'-- 6 5- 3-|2- 3 5 6- 1' 2'|5'---~ 2'- 0-";
const SYN_EM_C = "6-v 1' 2' 3'- 2' 1'|6- 5 3 6---|2'-v 3' 5' 6'- 5' 3'|2'---~ 1'- 6-|4'- 3' 2' 1'- 2' 3'|5'--- 3'/ 2'/ 1'/ 2'/ 3'-|6'- 5' 3' 2'- 1' 6|2'- 3'- 5'---~";
const SYN_EM_CODA = "1''---~ 5'- 3'-|4'-- 6' 5'- 3'-|2'-- 3' 5'- 2'-|1'-------~";
const SYN_YQ_A = "5- 6 1' 2'--^ 3'|3'---~ 2'- 1' 6|6- 1' 2' 3'- 5' 3'|2'---~ 2'- 1' 2'|3'- 5' 6' 5'--^ 3'|2'---v 1'- 6-|5- 6 1' 2'- 3' 2'|1'-------";
const SYN_TRACKS = {
  // 雲來客棧：D 宮調，六段輪流——引子、笛子主題、二胡（附點與切分）、笛子與二胡問答、揚琴獨奏跑堂、全體齊奏。
  // 鑼鼓經：拍板、梆子、堂鼓、小鑼「台」，句尾大鑼「倉 才 倉 才 倉」。熱鬧、喜氣、耐聽
  inn: { bpm: 116, do: 62, close: 1, wet: 0.04, S: [
    { ch: '15 15',
      m: [['yangqin', 0.8, 0, "1/ 2/ 3/ 5/ 6/ 1'/ 2'/ 3'/ 5'-~ 0-|0-------"]],
      a: [['ruan', 0.8, 0, '----------------|0-------1---0---', 'b']],
      d: { bangu: 'o---o---o-o-oooo|x-x-x-x---------', sgong: '----------------|x---x---x-------' } },
    { ch: '15 15 15 52 63 15 63 15',
      m: [['dizi', 0.85, 0, SYN_INN_A]],
      a: [['yangqin', 0.32, 1, '0-21-2-10-21-2-1|0-2-1-2-3-2-1-2-'], ['ruan', 0.8, 0, '0---1---0-0-1---', 'b'], ['sheng', 0.3, 1, 'x-------x-------', 'c']],
      d: { clap: 'x-------x-------', bangzi: '--o---o---o---o-', tanggu: 'o-----o---o-----', sgong: '----------------|------------x---' },
      f: { sgong: '--------x---x-x-', bangu: '--------o-o-x-x-' } },
    { ch: '52 63 15 52 63 15 26 52',
      m: [['erhu', 0.85, 0, "5.v 6/ 5 3 2. 3/ 5-|6. 1'/ 6 5 3- 0 2/ 3/|5. 6/ 1' 6 5 3 2 3|5---> 0 5/ 6/ 1' 2'|3'.v 5'/ 3' 2' 1'- 6-|1'. 2'/ 1' 6 5- 3 5|6 5 6 1' 2'/ 3'/ 2'/ 1'/ 6 1'|5--- 3 5 6 1'"]],
      a: [['pipa', 0.4, 1, '--x---x---x-x-x-', 's'], ['yangqin', 0.28, 1, '0-------2-1-----'], ['ruan', 0.8, 0, '0-----0-1---0---', 'b']],
      d: { frame: 'x--o--x-x--o--x-', clap: 'x-------x-------', bangzi: '----o-------o---' },
      f: { sgong: '--------x---x-x-', nao: '------------x---' } },
    { ch: '15 15 52 52 63 63 26 15',
      m: [['dizi', 0.85, 0, "1'/ 2'/ 3'/ 5'/ 3' 2'^ 1'- 6 1'|2'- 1'/ 6/ 5/ 6/ 1'-~ 0-|||6/ 1'/ 2'/ 3'/ 2' 1' 6- 5 6|1'- 6/ 5/ 3/ 5/ 6-~ 0-|2'/ 3'/ 2'/ 1'/ 6 1' 2'/ 1'/ 6/ 5/ 3 5|6/ 5/ 3/ 2/ 1- 1/ 2/ 3/ 5/ 1'-"],
          ['erhu', 0.85, 0, "||5/ 6/ 5/ 3/ 2 3 5- 6 5|3- 2/ 3/ 5/ 6/ 5-> 0-|||2'/ 3'/ 2'/ 1'/ 6 1' 2'/ 1'/ 6/ 5/ 3 5|6/ 5/ 3/ 2/ 1- 1/ 2/ 3/ 5/ 1'-"],
          ['pipa', 0.5, -1, "||5/ 6/ 5/ 3/ 2 3 5- 6 5|3- 2/ 3/ 5/ 6/ 5- 0-||||"]],
      a: [['yangqin', 0.28, 1, '0-2-1-2-0-2-1-2-'], ['ruan', 0.8, 0, '0---1---0---1-0-', 'b']],
      d: { clap: 'x-------x-------', bangzi: '--o---o---o---o-', tanggu: 'o-------o-o-----', sgong: '----------------|------------x---|----------------|----------------',
           luo: '----------------|----------------|----------------|--------x---x---', nao: '----------------|----------------|----------------|----------x---x-' } },
    { ch: '15 26 63 15 15 26 52 15',
      m: [['yangqin', 0.8, 0, "5/ 6/ 1'/ 6/ 5/ 3/ 5/ 6/ 1'/ 2'/ 1'/ 6/ 5-|6/ 1'/ 2'/ 1'/ 6/ 5/ 6/ 1'/ 2'/ 3'/ 2'/ 1'/ 2'-|3'/ 2'/ 3'/ 5'/ 3'/ 2'/ 1'/ 2'/ 3'- 6-|5/ 3/ 5/ 6/ 1'/ 6/ 5/ 3/ 2- 1-|5/ 6/ 1'/ 6/ 5/ 3/ 5/ 6/ 1'/ 2'/ 3'/ 5'/ 3'-|2'/ 3'/ 2'/ 1'/ 6/ 1'/ 2'/ 3'/ 2'/ 1'/ 6/ 5/ 6-|5/ 6/ 5/ 3/ 2/ 3/ 5/ 6/ 5/ 3/ 2/ 3/ 5-|1'/ 6/ 5/ 6/ 1'/ 2'/ 3'/ 2'/ 1'-~ 0-"],
          ['zheng', 0.42, 0, "5---v 6---|2'---v 1'---|3'--- 6---|5--- 1'---|5---v 6---|2'---v 3'---|5'--- 2'---|1'-------"],
          ['dizi', 0.55, 0, "|||0--- 0 5'/ 6'/ 5'-^||||0--- 0 3'/ 5'/ 6'-^"]],
      a: [['sheng', 0.32, 1, 'x-------x-------', 'c'], ['ruan', 0.75, 0, '0-------1-------', 'b']],
      d: { wood: 'x---o---x---o---', bangzi: '--o---o---o---o-' },
      f: { bangu: '--------oooox-x-', sgong: '------------x---' } },
    { ch: '15 15 15 52 63 15 63 15', hit: ['cymbal'],
      m: [['dizi', 0.72, 0, SYN_INN_A], ['suona', 0.36, 0, SYN_INN_A], ['erhu', 0.45, -1, SYN_INN_A]],
      a: [['yangqin', 0.3, 1, '0-21-2-10-21-2-1|0-2-1-2-3-2-1-2-'], ['pipa', 0.32, 1, '--x---x---x---x-', 's'], ['ruan', 0.85, 0, '0---1---0-0-1---', 'b'], ['sheng', 0.3, 1, 'x-------x-------', 'c']],
      d: { clap: 'x-------x-------', bangzi: '--o---o---o---o-', tanggu: 'x-----x---x---o-', nao: '----o-------o---', sgong: '----------------|------------x---' },
      f: { luo: 'x---x---x-------', nao: 'x-x-x-x-x-------', bangu: 'x-x-x-x-x-------', tanggu: 'x---x---x-------' } },
  ] },

  // 桃溪夜市：G 宮調，嗩吶和笛子對唱、琵琶掃弦、拍板小鑼。後半轉到羽調，帶一點「會遇到什麼奇人」的神秘
  market: { bpm: 112, do: 67, fx: [['crowd', 8, 1]], S: [
    { ch: '135 135 461 572 135 613 246 572', hit: ['cymbal'],
      m: [['suona', 0.56, 0, "5 5 6 5 3 5 6 1'|6 5 3 5 6---|||1' 1' 2' 1' 6 1' 6 5|3 5 6 1' 6---|5/ 6/ 5/ 3/ 2 3 5- 6-|5 3 2 3 5---"],
          ['dizi', 0.8, 0, "||1' 6 1' 2' 3'- 2' 1'|2' 1' 6 1' 2'---|||3'- 2'- 1'- 2'-|3' 2' 1' 6 5---"]],
      a: [['pipa', 0.48, 1, '0-2-3-2-1-2-3-2-'], ['ruan', 0.85, 0, '0---2---0---2---', 'b']],
      d: { clap: 'x-x-o-xxx-x-o-xx', sgong: '----x-------x---', frame: 'x-------x-------' }, f: { sgong: '----x-----x-x-x-', cymbal: '------------x---' } },
    { ch: '613 613 461 461 246 246 572 572',
      m: [['pipa', 0.9, 0, "6 6 3' 2' 1' 2' 1' 6|5 6 1' 6 3---|6 1' 6 5 6- 1'-|2' 1' 6 5 6---|2 3 5 6 5 6 1' 2'|3' 2' 1' 6 2'---|5/ 5/ 6/ 5/ 3 5 6 1' 2' 3'|5'- 5'/ 5'/ 5' 5'- 0-"],
          ['suona', 0.46, 0, "|||||||5- 5/ 5/ 5 5- 0-"]],
      a: [['yangqin', 0.4, 1, '0-2-1-2-3-2-1-2-'], ['sheng', 0.45, 1, 'x-------x-------', 'c'], ['ruan', 0.85, 0, '0-----0-2---0---', 'b']],
      d: { clap: 'x---o-x-x---o-xx', woodHi: '--x---x---x---x-', frame: 'x-------x-------' }, f: { sgong: 'x---x---x-x-x-x-', frame: 'x---x---x-x-x-x-' } },
  ] },

  // 桃溪河畔：降 A 宮調，古箏主旋律、簫的對旋律、二胡的長歎，水聲蟲鳴，沒有鼓。溫柔、有一點心動
  river: { bpm: 68, do: 68, swing: 0.06, wet: 0.14, fx: [['wave', 5, 0.7], ['cricket', 16, 1]], S: [
    { ch: '135 613 461 135 461 135 246 572',
      m: [['zheng', 0.85, 0, "3- 5 6 5---|6 5 3 2 3---|1- 2 3 6,- 1-|2 3 2 1 5,---|6,- 1 2 3- 5-|6 5 3 5 3---|2- 3 5 6- 5 3|2--- 0---"],
          ['xiao', 0.55, 1, "||||1'-------|5-------|6-------|5-------"]],
      a: [['zheng', 0.3, 0, '0---2---3---2---'], ['sheng', 0.24, 1, 'x---------------', 'c'], ['guqin', 0.42, -1, '0-------2-------']] },
    { ch: '613 461 135 572 461 135 572 135',
      m: [['erhu', 0.85, 0, "6-- 1' 6- 5-|6--- 0 5 6 1'|5-- 6 5- 3-|2------ 0|1'-- 2' 1'- 6-|5--- 0 3 5 6|5- 3- 2- 3 2|1-------"],
          ['xiao', 0.42, 1, "||||||7-------|1'-------"]],
      a: [['zheng', 0.4, 1, '0123----3---2---|0-1-2---3-------'], ['huqin', 0.3, 0, 'x---------------', 'c'], ['guqin', 0.44, -1, '0-------2-------']] },
  ] },

  // 後山礦坑：A 羽調，古琴在坑道裡稀疏地迴響、鐵錘、滴水、石磬；後半二胡低吟、塤在更低的地方跟著，大鼓像遠處的心跳（v28b：更低、更慢、更沉）
  quarry: { bpm: 72, do: 57, wet: 0.32, fx: [['drip', 16, 1]], S: [
    { ch: '613 613 461 461 613 613 572 613',
      m: [['guqin', 0.95, 0, "6,- 3- 2 3 0-|0--- 6- 5 3|6--- 1'- 6-|5 3 5 6 3---|6,- 3- 5 6 0-|0--- 1'- 6 5|5-- 3 2- 5,-|6,-------"]],
      a: [['qing', 0.3, 1, '----------------|--------3---2-1-'], ['erhu', 0.3, -1, '0---------------'], ['sub', 0.8, 0, '0---------------', 'b']],
      d: { anvil: '------x---------|--------------o-', taiko: 'o-------o-------|o---------------' } },
    { ch: '246 246 613 613 461 572 613 613',
      m: [['erhu', 0.9, 0, "2--- 3- 6-|6--- 2---|1'-- 6 5- 3-|6-------|1'--- 6- 1'-|2'--- 7- 5-|6-- 5 3- 5-|6-------"],
          ['xun', 0.45, -1, "2--- 3- 6-|6--- 2---|1'-- 6 5- 3-|6-------|1'--- 6- 1'-|2'--- 7- 5-|6-- 5 3- 5-|6-------"]],
      a: [['zheng', 0.4, 0, '0-------2---3---'], ['qing', 0.3, 1, '------------3---|----------------'], ['sub', 0.9, 0, '0---------------', 'b'], ['huqin', 0.32, 0, 'x---------------', 'c']],
      d: { anvil: '----------x-----|----------------', taiko: 'x-------x-o-----|x-------x---o-x-' } },
  ] },

  // 荒山古墓：D 小調，簫、走音似的二胡滑音、編鐘慢慢敲、遠處的木魚，風聲很慢、退在背景。陰森裡帶著將軍陵的肅穆
  tomb: { bpm: 66, do: 65, wet: 0.3, fx: [['wind', 4, 0.7]], S: [
    { ch: '613 613 246 613 461 246 3#57 613',
      m: [['xiao', 0.9, 0, "6--- 1'- 7-|6------ 0|2'--- 1'- 6-|7-- 1' 6---|1'--- 6- 4-|2-- 4 6---|#5--- 7- 3'-|6-------"]],
      a: [['guqin', 0.5, -1, '0-----------2---|----------------'], ['bianzhong', 0.6, 0, '0---------------|----------------|----------------|----------------'], ['choir', 0.28, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']],
      d: { wood: '----------------|------o---------' } },
    { ch: '246 613 461 3#57 246 613 3#57 613',
      m: [['erhu', 0.7, 0, "2'-- b3' 2'---|1'-- 7 6---|4--- b7- 6-|#5------ 0", 0.18],
          ['xiao', 0.9, 0, "||||2'--- 4'- 2'-|1'-- 2' 6---|7--- #5- 7-|6-------"]],
      a: [['guqin', 0.55, -1, '0-------2-------|0-----------3---'], ['bianzhong', 0.6, 0, '----------------|----------------|----------------|0---------------'], ['choir', 0.3, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']],
      d: { wood: '----------------|----------o-----', taiko: 'o---------------|----------------|----------------|----------------' } },
  ] },

  // 狐仙古林：E 羽調，飄渺的笛子、古箏刮奏、鋼片琴和風鈴像一團團狐火；後半笛子一蹦一跳，帶一點狐狸的俏皮
  fox: { bpm: 84, do: 67, swing: 0.08, wet: 0.2, fx: [['chime', 14, 1]], S: [
    { ch: '613 613 572 572 461 461 572 613',
      m: [['dizi', 0.8, 0, "6- 1' 2' 3'- 2' 1'|2' 1' 6 5 6---|5- 6 1' 2'- 1' 6|5 6 5 3 2---|6- 1' 2' 3'- 5'-|3' 2' 1' 2' 1'---|2' 3' 2' 1' 6- 5-|6------ 0"]],
      a: [['zheng', 0.45, 1, '0123------------|--------2---1---'], ['celesta', 0.4, 2, '------3-----2---'], ['sheng', 0.45, 1, 'x---------------', 'c'], ['bassPluck', 0.7, 0, '0---------0-----', 'b']],
      d: { frame: 'x-----o---x-----', woodHi: '------------o---' } },
    { ch: '461 572 613 613 461 572 357 613',
      m: [['dizi', 0.8, 0, "1' 0 6 0 1' 2' 1' 6|2' 0 7 0 2' 3' 2' 7|3' 0 1' 0 3' 5' 3' 2'|3'--- 0---|1' 0 6 0 1' 2' 1' 6|2' 0 7 0 2' 3' 5' 3'|3'- 2'- 7- 5-|6-------"],
          ['celesta', 0.5, 1, "0 1' 0 6 0---|0 2' 0 7 0---|0 3' 0 1' 0---|0--- 3' 5' 3' 6'|0 1' 0 6 0---|0 2' 0 7 0---||"]],
      a: [['zheng', 0.4, 1, '0---2---3---2---'], ['sheng', 0.45, 1, 'x---------------', 'c'], ['bassPluck', 0.7, 0, '0-----0-2-------', 'b']],
      d: { frame: 'x-----o-x---o---', woodHi: '----o-------o---', clap: '--------------o-' } },
  ] },

  // 偃師地宮：F 調的商調（以 G 為主），大鑼開門；揚琴三三二的齒輪節奏、木魚咬著梆子（三對四）、擒縱的滴答聲，塤吹古老的旋律；
  // 後半編磬（石頭的鐘）敲旋律、琵琶三音一組在四拍裡打轉，最後所有機關一起轉、笛子顫音往上
  mech: { bpm: 100, do: 65, close: 1, wet: 0.1, S: [
    { ch: '26 26 15 26 26 15 52 26', hit: ['luo'],
      m: [['xun', 0.9, 0, "2-- 3 2- 6,-|1-- 2 6,---|5-- 6 5- 3-|2-------|2-- 3 5- 6-|1'-- 6 5---|6- 5 3 2- 1-|2-------"]],
      a: [['yangqin', 0.3, 1, '0--1--2-0--1--2-|0--1--2-1--2--3-'], ['sheng', 0.3, 1, 'x---------------', 'c'], ['ruan', 0.75, 0, '0-------0-----1-', 'b']],
      d: { wood: 'x--x--x-x--x--x-', bangzi: '----x-------x---', tick: 'o-o-o-o-o-o-o-o-' },
      f: { sgong: '------------x---' } },
    { ch: '52 52 26 26 15 15 52 26',
      m: [['qing', 0.85, 0, "5- 6 5 3- 2-|5- 6 1' 6---|2'- 1' 6 5- 6-|2'-------|1'- 2' 1' 6- 5-|1'- 6 5 3---|5- 3 2 1- 2-|2-------"],
          ['erhu', 0.42, 0, "2-------|3-------|6-------|5-------|5-------|3-------|2-------|6,-------"]],
      a: [['pipa', 0.24, 0, '0120120120120121'], ['ruan', 0.75, 0, '0-------0-----1-', 'b'], ['sheng', 0.28, 1, 'x---------------', 'c']],
      d: { wood: 'x--x--x-x--x--x-', bangzi: '----x-------x---', tick: 'o-o-o-o-o-o-o-o-' },
      f: { wood: 'x--x--x-x-x-xxxx', sgong: 'x-----------x---' } },
    { ch: '26 15 52 26', hit: ['luo'],
      m: [['dizi', 0.75, 0, "2'---~ 3'---~|5'---~ 3'- 2'-|1'- 2' 1' 6- 5-|2'-------~"]],
      a: [['yangqin', 0.3, 1, '0-1-2-1-0-1-2-1-'], ['pipa', 0.22, 0, '0120120120120121'], ['ruan', 0.8, 0, '0---0---0---1---', 'b'], ['sheng', 0.3, 1, 'x---------------', 'c']],
      d: { tanggu: 'x--x--x-x--x--x-', wood: 'x--x--x-x--x--x-', tick: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
      f: { luo: 'x-------x---x---', tanggu: 'x-x-x-x-xxxxxxxx' } },
  ] },

  // 孤峰劍冢：C 羽調，古琴獨白、簫在遠處應答、風雪與劍鳴；後半簫領著弦樂湧上來，蒼涼裡有一股傲氣
  sword: { bpm: 72, do: 63, wet: 0.25, fx: [['wind', 5, 0.9], ['shimmer', 9, 1]], S: [
    { ch: '613 613 461 572 613 357 461 613',
      m: [['guqin', 0.95, -1, "6- 3- 2 3 5-|6--- 0---|1'- 6- 5 6 3-|2--- 5,---|6,- 3- 5 6 1'-|7- 5- 3---|1'- 6- 4- 6-|6,-------"],
          ['xiao', 0.6, 1, "|0--- 3'- 2' 1'||0--- 2'- 1' 7||0--- 5- 7-||0- 3' 2' 1'- 6-"]],
      a: [['sub', 0.6, 0, '0---------------', 'b'], ['strings', 0.35, 0, 'x---------------', 'c']],
      d: { taiko: 'o---------------|----------------|----------------|----------------' } },
    { ch: '135 572 613 613 461 572 613 613',
      m: [['xiao', 0.92, 1, "5-- 1' 3'---|2'-- 1' 7- 5-|6-- 1' 3'- 2' 1'|6-------|1'-- 2' 1'- 6-|7-- 1' 2'---|3'- 2' 1' 6- 5-|6-------"],
          ['erhu', 0.52, 0, "||||1'-- 2' 1'- 6-|7-- 1' 2'---|3'- 2' 1' 6- 5-|6-------"]],
      a: [['guqin', 0.6, -1, '0-------2-------|0-----2-3-------'], ['strings', 0.72, 0, 'x---------------', 'c'], ['horn', 0.34, -1, '0---------------|----------------'], ['sub', 0.68, 0, '0---------------', 'b']],
      d: { taiko: 'x---------------|----------o-----' }, f: { taiko: 'x-------o---o-o-' } },
  ] },

  // 流霞仙島：F 宮調，笛子和古箏的二重奏、豎琴似的刮奏、海浪、無詞的合唱、鈴。明亮悠遠、仙氣飄飄
  xia: { bpm: 88, do: 65, swing: 0.06, wet: 0.18, fx: [['wave', 6, 1], ['chime', 8, 0.7]], S: [
    { ch: '135 613 461 572 135 613 246 572',
      m: [['dizi', 0.8, 0, "5- 6 1' 2'- 1' 6|1'- 6 5 3---|6- 1' 2' 3'- 2' 1'|2'--- 5---|3'- 2' 1' 2'- 1' 6|1'- 6 5 6---|2'- 1' 6 5- 6 1'|2'------ 0"],
          ['zheng', 0.7, 0, "|0--- 3/ 5/ 6/ 1'/ 3'-||0--- 5/ 6/ 1'/ 2'/ 5'-||0--- 6/ 1'/ 2'/ 3'/ 6'-||0- 5/ 6/ 1'/ 2'/ 3'/ 2'/ 1'/ 6/ 5-"]],
      a: [['zheng', 0.35, 1, '0123------------|----------------'], ['choir', 0.5, 1, 'x---------------', 'c'], ['celesta', 0.35, 2, '------3-------2-'], ['bassPluck', 0.7, 0, '0-------2-------', 'b']],
      d: { frame: 'x-------o-----o-' } },
    { ch: '461 572 357 613 461 572 135 135',
      m: [['zheng', 0.9, 0, "6- 1'- 2' 1' 6 5|5- 2'- 7 2' 5'-|3'- 5'- 3' 2' 7-|6-- 1' 3'---|6- 1'- 2' 1' 6 1'|2'- 5'- 3' 2' 1' 2'|1'-- 5 3- 5-|1'------ 0"],
          ['dizi', 0.5, 0, "1'-------|2'-------|5'-------|3'-------|1'-------|2'-------|3'--- 5'---|5'-------"]],
      a: [['yangqin', 0.3, 1, '0-1-2-1-3-1-2-1-'], ['choir', 0.55, 1, 'x---------------', 'c'], ['celesta', 0.35, 2, '--3-------2-----'], ['bassPluck', 0.7, 0, '0-------2---0---', 'b']],
      d: { frame: 'x-----o-x-----o-', woodHi: '------------o---' } },
  ] },

  // 歸墟海眼：降 B 小調，極低的長音、像漩渦一樣打轉的弦樂、悶在水裡的鐘、船板、鯨鳴，二胡在上面哭
  guixu: { bpm: 70, do: 61, wet: 0.35, fx: [['whale', 4, 1], ['creak', 6, 0.8], ['wave', 4, 0.6]], S: [
    { ch: '613 613 461 461 246 246 3#57 613',
      m: [['erhu', 0.85, 0, "||1'--- 6- 4-|6-- 5 4---|2'--- 1'- 6-|4-- 6 2'---|3'-- 2' 7- #5-|6-------"]],
      a: [['stacc', 0.55, 1, '0-1-2-3-2-1-2-1-'], ['sub', 0.9, 0, '0---------------', 'b'], ['choir', 0.34, 0, 'x---------------', 'c'], ['bianzhong', 0.4, 0, '--------0-------|----------------']],
      d: { taiko: 'x---------------|--------o-------' } },
    { ch: '461 572 613 613',
      m: [['erhu', 0.9, 0, "1'- 4'- 6'---|5'-- 4' 2'- 7-|1'-- 2' 3'- 1'-|6------ 0"]],
      a: [['stacc', 0.6, 1, '0-1-2-3-2-1-2-1-'], ['sub', 0.9, 0, '0---------------', 'b'], ['strings', 0.6, 0, 'x---------------', 'c'], ['bianzhong', 0.4, 0, '0---------------|----------------']],
      d: { taiko: 'x-------o-------|x-----o-x-------' } },
    { ch: '246 3#57 613 613',
      m: [['erhu', 0.9, 0, "2'-- 4' 6'- 4'-|3'--- #5- 7-|6-- 7 1'- 3'-|6-------"]],
      a: [['stacc', 0.6, 1, '0-1-2-3-2-1-2-1-'], ['pipa', 0.3, 1, '3333333333333333|3333333333333333|2222222222222222|----------------'], ['sub', 0.9, 0, '0---------------', 'b'], ['strings', 0.6, 0, 'x---------------', 'c']],
      d: { taiko: 'x-------o-------|x-----o-x---o-o-' }, hit: ['gong'] },
  ] },

  // 鏡淵：升 F 小調，音樂盒彈著「變了調的客棧旋律」，倒放的撥弦、微微走音的二胡、鏡子裂開的聲音。懷念、後悔、失真
  jing: { bpm: 76, do: 69, wet: 0.3, gain: 1.2, fx: [['crack', 9, 1], ['chime', 6, 0.5]], S: [
    { ch: '613 613 461 613 135 135 246 613',
      m: [['mbox', 0.9, 0, SYN_INN_M]],
      a: [['rev', 0.6, 1, '0-------2-------|--------3-------'], ['huqin', 0.28, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']] },
    { ch: '461 572 613 613 461 3#57 613 613',
      m: [['erhu', 0.8, -1, "1'--- 6---|7--- 5- 2'-|1'-- 7 6---|3------ 0|4--- 6- 1'-|7--- #5---|6-------|", -0.3],
          ['mbox', 0.7, 0, "|0----- 3' 2'||0- 2 3 5 3 2-||0---- 7 #5 3||0--- 2 3 5 3"]],
      a: [['rev', 0.6, 1, '--------0-------|0-------1-------'], ['celesta', 0.3, 2, '----------3-----|----------------'], ['huqin', 0.32, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']] },
  ] },

  // 雲海天闕：D 宮調。古箏刮奏開雲、雲鑼像星星；笛子吹很長的仙樂（倚音、顫音），排簫與笙、編鐘的莊重長句；
  // 最後嗩吶、笛子、胡琴群一起唱主題，大鑼、雲鑼、堂鼓全上；古琴與編鐘收尾。神聖、宏大、純粹的中國味
  yunque: { bpm: 76, do: 62, close: 1, wet: 0.22, fx: [['wind', 3, 0.45], ['thunder', 2, 0.35]], S: [
    { ch: '15 15 26 15',
      m: [['zheng', 0.7, 0, "1// 2// 3// 5// 6// 1'// 2'// 3'// 5'--- 0-|5'// 3'// 2'// 1'// 6// 5// 3// 2// 1--- 0-|2// 3// 5// 6// 1'// 2'// 3'// 5'// 6'--- 0-|0-------"],
          ['yunluo', 0.32, 0, "0--- 5' 3' 2' 1'|0--- 6 1' 2' 3'|0--- 6' 5' 3' 2'|1'- 2'- 3'- 5'-"]],
      a: [['guqin', 0.5, -1, '0---------------'], ['bianzhong', 0.45, 0, '0---------------|----------------'], ['sheng', 0.25, 1, 'x---------------', 'c']] },
    { ch: '15 63 26 52 15 26 52 15',
      m: [['dizi', 0.85, 0, SYN_YQ_A]],
      a: [['zheng', 0.25, 1, '0-1-2-3-4-3-2-1-'], ['sheng', 0.3, 1, 'x---------------', 'c'], ['bianzhong', 0.4, 0, '0---------------|----------------'], ['guqin', 0.35, -1, '0-------1-------']],
      d: { taiko: 'o---------------|----------------' } },
    { ch: '63 26 15 52 63 26 52 15',
      m: [['paixiao', 0.8, 0, "6--- 5- 3-|2--- 3- 5-|6--- 1'- 2'-|3'-------|2'--- 1'- 6-|5--- 3- 2-|3--- 5- 6-|1'-------"]],
      a: [['bianzhong', 0.4, 0, '0---------------'], ['sheng', 0.4, 1, 'x-------x-------', 'c'], ['huqin', 0.3, 1, 'x---------------', 'c'], ['yunluo', 0.3, 1, '----0---2---1---']],
      d: { taiko: 'x---------------|--------o-------' },
      f: { taiko: 'x-------x---x-x-', luo: '------------x---' } },
    { ch: '15 63 26 52 15 26 52 15', hit: ['luo', 'cymbal'],
      m: [['suona', 0.38, 0, SYN_YQ_A], ['dizi', 0.56, 0, SYN_YQ_A], ['huqin', 0.38, -1, SYN_YQ_A], ['horn', 0.4, -1, SYN_YQ_A]],
      a: [['zheng', 0.25, 1, '0-1-2-3-4-3-2-1-'], ['choir', 0.45, 1, 'x---------------', 'c'], ['sheng', 0.28, 1, 'x-------x-------', 'c'], ['bianzhong', 0.4, 0, '0-------2-------'], ['ruan', 0.7, 0, '0-------1-------', 'b'], ['yunluo', 0.25, 1, '------0-------1-']],
      d: { taiko: 'x-------x-------', tanggu: '----x-------x-x-', cymbal: 'x---------------|----------------|----------------|----------------' },
      f: { taiko: 'x---x---x-x-x-x-', luo: 'x-----------x---' } },
    { ch: '52 26 15 15', hit: ['luo'],
      m: [['guqin', 0.95, -1, "5- 1'- 2'---|6- 2'- 3'---|1'- 2'- 3'- 5'-|1'-------"], ['bianzhong', 0.7, 0, "|||5--- 1'---"]],
      a: [['sheng', 0.25, 1, 'x---------------', 'c'], ['sub', 0.5, 0, '0---------------', 'b']] },
  ] },

  // 一般戰鬥：G 調的羽調（以 E 為主）。板鼓急催開場；二胡主題、琵琶十六分音符的輪奏（像《十面埋伏》那種緊）、笛子往上衝、
  // 最後嗩吶和二胡一起唱。鑼鼓經取代西洋鼓組：堂鼓、大鼓、板鼓、鐃鈸、大鑼。緊湊熱血、不刺耳
  battle: { bpm: 152, do: 67, close: 1, gain: 0.85, S: [
    { ch: '63 63',
      m: [['pipa', 0.7, 0, "6,-------~|6,--- 0---"]],
      a: [['ruan', 0.8, 0, '----------------|0---0---0-------', 'b']],
      d: { bangu: 'o-o-o-o-oooooooo|x-x-x-x-x-------', luo: '----------------|x---x---x-------', nao: '----------------|--x---x---------', tanggu: 'o---o---o-o-o-o-|x---x---x-------' } },
    { ch: '63 63 36 63 63 15 26 63', hit: ['cymbal'],
      m: [['erhu', 0.95, 0, SYN_BT_A]],
      a: [['pipa', 0.26, 0, '0012001200120012|0012001200210012'], ['ruan', 0.85, 0, '0-0-0-0-0-0-1-0-', 'b'], ['huqin', 0.28, 0, 'x-------x-------', 'c']],
      d: { tanggu: 'x-x-x-x-x-x-x-x-', taiko: 'x-------x-------', nao: '----x-------x---', bangu: '------o-------oo' },
      f: { luo: '--------x---x---', nao: '----x-----x---x-', bangu: '--------oooox-x-' } },
    { ch: '15 15 26 52 63 15 52 63',
      m: [['dizi', 0.85, 0, SYN_BT_B], ['erhu', 0.45, 0, "5-------|3'-------|6-------|5-------|6-------|1'-------|2'-------|6-------"]],
      a: [['yangqin', 0.28, 1, '0-1-2-1-0-1-2-1-'], ['ruan', 0.85, 0, '0-0-0-0-0-0-1-0-', 'b']],
      d: { tanggu: 'x--x--x-x--x--x-', taiko: 'x-------x-------', nao: '----x-------x---', bangu: '--o---o---o---o-' },
      f: { luo: 'x-------x---x---', bangu: '----oooox-x-x-x-' } },
    { ch: '63 63 36 63 63 15 26 63', hit: ['luo', 'cymbal'],
      m: [['suona', 0.5, 0, SYN_BT_A], ['erhu', 0.6, 0, SYN_BT_A], ['huqin', 0.32, -1, SYN_BT_A]],
      a: [['pipa', 0.26, 0, '0012001200120012|0012001200210012'], ['ruan', 0.85, 0, '0-0-0-0-0-0-1-0-', 'b']],
      d: { taiko: 'x---x---x---x---', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', bangu: '--o---o---o---oo', sgong: '----------------|------------x---' },
      f: { luo: 'x---x---x---x---', nao: '--x---x---x---x-' } },
  ] },

  // BOSS 戰：C 小調，鑼、戰號與中阮悶音開場，嗩吶主題、琵琶與二胡急奏，最後合唱、號角與太鼓全部壓上來
  boss: { bpm: 160, do: 63, close: 1, gain: 0.86, S: [
    { ch: '613 613 b724 3#57', hit: ['gong', 'taiko'],
      a: [['ruan', 0.65, 1, '0-000-000-000-00', 'b'], ['choir', 0.76, 0, 'x---------------', 'c'], ['horn', 0.56, 0, '0---------------'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { taiko: 'x-----x---x---x-|x--x--x--x--x-x-', tanggu: 'x-------x-------' }, f: { taiko: 'x-x-x-x-xxxxxxxx', nao: '--------x-x-xxxx' } },
    { ch: '613 613 461 572 613 613 b724 3#57', hit: ['cymbal'],
      m: [['suona', 0.62, 0, "6--- 3'- 2' 1'|7- 1'- 6---|1'--- 4'- 3' 1'|2'- 3'- 2'- 7-|6--- 3'- 5' 3'|6'--- 5'- 3'-|4'-- 2' b7- 4'-|3'-- #5' 7'---"],
          ['erhu', 0.42, -1, "6--- 3'- 2' 1'|7- 1'- 6---|1'--- 4'- 3' 1'|2'- 3'- 2'- 7-|6--- 3'- 5' 3'|6'--- 5'- 3'-|4'-- 2' b7- 4'-|3'-- #5' 7'---"]],
      a: [['ruan', 0.6, 1, '0-000-000-000-00', 'b'], ['stacc', 0.44, 0, '0-000-000-000-00'], ['pipa', 0.4, 1, 'x--x--x--x--x-x-', 's'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { tanggu: 'x---x---x---x---', nao: '----x-------x---', bangu: 'o-o-o-o-o-o-o-o-', taiko: 'x--x--x--x--x-x-' }, f: { nao: '----x---x-x-xxxx' } },
    { ch: '246 246 613 613 461 461 3#57 3#57', hit: ['cymbal'],
      m: [['pipa', 0.9, 0, "2/ 2/ 4/ 6/ 2'/ 6/ 4/ 6/ 2/ 2/ 4/ 6/ 2'/ 4'/ 2'/ 6/|2/ 2/ 4/ 6/ 2'/ 6/ 4/ 6/ 1'- 2'-|6,/ 6,/ 1/ 3/ 6/ 3/ 1/ 3/ 6,/ 6,/ 1/ 3/ 6/ 1'/ 6/ 3/|6,/ 6,/ 1/ 3/ 6/ 3/ 1/ 3/ 5- 6-|4/ 4/ 6/ 1'/ 4'/ 1'/ 6/ 1'/ 4/ 4/ 6/ 1'/ 4'/ 6'/ 4'/ 1'/|4/ 4/ 6/ 1'/ 4'/ 1'/ 6/ 1'/ 3'- 4'-|3/ 3/ #5/ 7/ 3'/ 7/ #5/ 7/ 3/ 3/ #5/ 7/ 3'/ #5'/ 3'/ 7/|3'/ 3'/ 3'/ 3'/ #5'/ #5'/ #5'/ #5'/ 7'- 7'-"],
          ['erhu', 0.8, -1, "2'-------|4'--- 2'---|1'-------|3'--- 1'---|4'-------|1'--- 4'---|3'-------|7'-------"]],
      a: [['ruan', 0.55, 1, '0---0---0-0-0---', 'b'], ['huqin', 0.55, 0, '0---------------'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { tanggu: 'x-----x-x-----x-', nao: '----x-------x---', bangu: 'o---o---o---o---', taiko: 'x-------x-------' }, f: { nao: 'x-x-x-x-xxxxxxxx', taiko: 'x-x-x-x-x-x-x-x-' } },
    { ch: '613 572 461 3#57 613 572 b724 3#57', hit: ['gong', 'cymbal'],
      m: [['suona', 0.66, 0, "3'- 6'- 5' 3' 2' 1'|2'- 5'- 3' 2' 1' 7|1'- 4'- 3' 1' 6 1'|7--- #5- 7-|3'- 6'- 5' 3' 5' 6'|7'- 5'- 3' 2' 3' 5'|4'-- 4' 4'- 2'-|3'- 3' 3' #5'- 7'-"],
          ['horn', 0.55, -1, "3'- 6'- 5' 3' 2' 1'|2'- 5'- 3' 2' 1' 7|1'- 4'- 3' 1' 6 1'|7--- #5- 7-|3'- 6'- 5' 3' 5' 6'|7'- 5'- 3' 2' 3' 5'|4'-- 4' 4'- 2'-|3'- 3' 3' #5'- 7'-"]],
      a: [['choir', 0.88, 0, 'x---------------', 'c'], ['stacc', 0.42, 0, '0-000-000-000-00'], ['huqin', 0.42, 1, 'x---------------', 'c'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { tanggu: 'x---x---x---x---', nao: '----x-------x---', bangu: 'o-o-o-o-o-o-o-o-', taiko: 'x--x--x--x--x-x-' }, f: { nao: '----x---xxxxxxxx', taiko: 'x-x-x-x-xxxxxxxx' } },
  ] },

  // 比武擂台：F 調的羽調（以 D 為主）。一通鼓開場、嗩吶喊一聲「上台」；二胡和笛子兩句兩句地較量（倚音、滑音），
  // 琵琶的快速動機，板鼓、堂鼓、鐃鈸、大鑼。當眾比武的熱血與自尊
  arena: { bpm: 138, do: 65, close: 1, gain: 0.85, fx: [['crowd', 5, 0.9]], S: [
    { ch: '63 63',
      m: [['suona', 0.55, 0, "|6---v 5/ 6/ 5/ 3/ 6-"]],
      a: [['ruan', 0.9, 0, '----------------|0---0---0-0-0---', 'b']],
      d: { taiko: 'o-o-o-o-x-x-xxxx|X---X---X-X-X---', bangu: 'oooooooooooooooo|x---x---x-x-x---', luo: '----------------|x-------x-------' } },
    { ch: '63 63 52 52 15 63 26 63', hit: ['luo'],
      m: [['erhu', 1, 0, SYN_AR_E], ['dizi', 0.85, 0, SYN_AR_D]],
      a: [['pipa', 0.36, 1, '--x---x---x-x-x-', 's'], ['ruan', 0.9, 0, '0-0-0-0-0-0-1-0-', 'b']],
      d: { tanggu: 'x-----x-x-------|x-----x-x---o-o-', bangu: 'x-oox-o-x-oox-o-', nao: '----x-------x---' },
      f: { luo: '--------x---x---', tanggu: 'x-----x-x-x-xxxx' } },
    { ch: '15 52 63 15 15 52 52 63', hit: ['cymbal'],
      m: [['pipa', 0.95, 0, "1'/ 1'/ 6/ 1'/ 2'- 1'/ 1'/ 6/ 1'/ 3'-|2'/ 2'/ 6/ 2'/ 3'- 2'/ 2'/ 6/ 2'/ 5'-|3'/ 3'/ 1'/ 3'/ 5'- 3'/ 3'/ 1'/ 3'/ 6'-|6' 5' 3' 2' 1' 2' 3' 1'|1'/ 1'/ 6/ 1'/ 2'- 1'/ 1'/ 6/ 1'/ 3'-|2'/ 2'/ 6/ 2'/ 3'- 2'/ 2'/ 6/ 2'/ 5'-|6/ 6/ 5/ 6/ 2'- 3' 2' 1' 5|6- 6 6 6---"],
          ['erhu', 0.6, 0, "1'-------|2'-------|3'-------||1'-------|2'-------|5-------|6-------"]],
      a: [['yangqin', 0.26, 1, '0-1-2-1-0-1-2-1-'], ['ruan', 0.9, 0, '0-0-0-0-0-0-1-0-', 'b']],
      d: { taiko: 'x--x--x-x-------|x--x--x-x---o-o-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---', tanggu: '--x-------x-----' },
      f: { luo: 'x---x---x-x-x---', bangu: 'x---x---x-x-xxxx' } },
  ] },

  // 料理對決：D 宮調，逗趣惡搞。鍋子「噹噹噹」、滑哨一飄、嗩吶「哈哈哈」地笑；「蹦—恰、蹦—恰」的伴奏上嗩吶一蹦一跳、笛子插嘴；
  // 中段笛子和二胡吵架（菜刀剁得更兇）；試菜時大鑼一聲、全場冷掉只剩滴答，然後「咚～」、滑哨、小鑼「台！」；最後全體再來一次
  cook: { bpm: 132, do: 62, close: 1, gain: 0.95, S: [
    { ch: '15 15',
      m: [['suona', 0.5, 0, "|5'/ 5'/ 6'/ 5'/ 3'-> 1'/ 2'/ 1'/ 6/ 5->"]],
      a: [['ruan', 0.85, 0, '----------------|0-------1-------', 'b']],
      d: { pot: 'x---x---x-------|----------------', slideup: '------------x---|----------------', bangzi: '----------------|x---x---x---x---' } },
    { ch: '15 15 52 52 15 26 63 15', hit: ['sgong'],
      m: [['suona', 0.52, 0, SYN_CK_A], ['dizi', 0.6, 0, SYN_CK_D]],
      a: [['ruan', 0.85, 0, '0-------1-------', 'b'], ['pipa', 0.4, 1, '----x-------x---', 's']],
      d: { chop: 'x-------x-------', bangzi: '--o---o---o---o-', sizzle: '----------------|--------x-------' },
      f: { sgong: '--------x-x-x---', pot: '------------x---' } },
    { ch: '63 63 26 26 52 52 15 15',
      m: [['dizi', 0.75, 0, "6'/ 5'/ 6'/ 5'/ 3'/ 5'/ 6'/ 1''/ 6'- 0-||6'/ 5'/ 3'/ 5'/ 6'- 1''- 0-||5'/ 3'/ 5'/ 6'/ 5'/ 3'/ 2'/ 3'/ 5'- 0-||1'/ 2'/ 3'/ 5'/ 6'/ 5'/ 3'/ 2'/ 1' 2' 3' 5'|6' 5' 6' 1'' 5'-- 0"],
          ['erhu', 0.85, 0, "|3-v 2 1 6,-> 0-||2-v 3 2 1- 6,->||5-v 3 2 3- 0-|1/ 2/ 3/ 5/ 6/ 5/ 3/ 2/ 1 2 3 5|6 5 6 1' 5-- 0"]],
      a: [['ruan', 0.8, 0, '0---1---0---1---', 'b'], ['pipa', 0.3, 1, '----x-------x---', 's']],
      d: { bangzi: 'x---x---x---x---', wood: '--o---o---o---o-', chop: '----------------|x-x-x-x---------' },
      f: { pot: 'x---x---x-------', slidedn: '------------x---' } },
    { ch: '63 52 63 63', hit: ['luo'],
      m: [['erhu', 0.5, 0, "6,-------|5,-------|6,-------|0-------"]],
      a: [['sub', 0.6, 0, '0---------------|0---------------|0---------------|----------------', 'b']],
      d: { tick: 'x---x---x---x---|x---x---x---x---|x-x-x-x-x-x-x-x-|----------------', tanggu: '----------------|x-------x-------|x---x---x-x-x-x-|----------------',
           bangu: '----------------|----------------|oooooooooooooooo|----------------', boing: '----------------|----------------|----------------|x---------------',
           slideup: '----------------|----------------|----------------|--------x-------', sgong: '----------------|----------------|----------------|------------x---' } },
    { ch: '15 15 52 52 15 26 63 15', hit: ['cymbal'],
      m: [['suona', 0.55, 0, SYN_CK_A], ['dizi', 0.45, 0, SYN_CK_A], ['erhu', 0.4, -1, SYN_CK_A], ['yangqin', 0.45, 0, SYN_CK_D]],
      a: [['ruan', 0.9, 0, '0-------1-------', 'b'], ['pipa', 0.42, 1, '----x-------x---', 's'], ['yangqin', 0.22, 1, '--2---1---2---1-']],
      d: { chop: 'x-------x-------', bangzi: '--o---o---o---o-', sizzle: '----x-----------|------------x---', pot: '----------------|------------x---|----------------|--------x---x---' },
      f: { luo: 'x---x---x-------', sgong: '--x---x---------', slidedn: '------------x---' } },
  ] },

  // 天子品評：降 E 大調，雍容華貴的皇家大典（32 小節、五段）——
  // ① 金殿宣旨（戰號與笛子開道、古箏刮奏、編鐘點拍）→ ② 雅樂呈膳（笛子排簫雅韻、古箏笙磬）
  // → ③ 御前較藝（小調二胡蓄勢、琵琶揚琴堂鼓推進，屏息待評）→ ④ 金殿大典與盛世尾奏（滿編合唱、號角、古箏、編鐘與鑼鼓齊鳴）
  emperor: { bpm: 104, do: 63, close: 1, wet: 0.16, gain: 0.9, S: [
    // ① 金殿宣旨（4 小節）
    { ch: '135 461 572 135', hit: ['gong', 'cymbal'],
      m: [['horn', 0.72, 0, "1'-- 1'/ 1'/ 1'- 5-|4'-- 3'/ 2'/ 1'- 6-|5'-- 3' 2'- 5-|1'---~ 1'- 0-"],
          ['dizi', 0.56, 0, "5'-- 5'/ 5'/ 5'- 3'-|6'-- 5'/ 4'/ 3'- 1'-|2''-- 1'' 5'- 2'-|1''---~ 5'- 0-"],
          ['zheng', 0.65, 0, "1// 2// 3// 5// 6// 1'// 2'// 3'// 5'--- 0-|||5// 6// 1'// 2'// 3'// 5'// 6'// 1''// 1''--- 0-"],
          ['bianzhong', 0.52, 0, "1-------|4,-------|5,-------|1-------"]],
      a: [['sheng', 0.34, 1, 'x---------------', 'c'], ['choir', 0.45, 0, 'x---------------', 'c'], ['ruan', 0.72, 0, '0-------2-------', 'b']],
      d: { taiko: 'X-------x-------|X-------x-------|x---x---x---x---|X-------x-x-x---', luo: '----------------|----------------|----------------|x---------------' } },
    // ② 雅樂呈膳（8 小節）：清雅高貴的宮廷雅樂，編鐘只敲在重拍不混濁
    { ch: '135 613 461 572 357 613 246 572', hit: ['wood'],
      m: [['dizi', 0.78, 0, SYN_EM_B],
          ['paixiao', 0.46, 0, "|0--- 1'- 6-||0--- 2'- 5-||0--- 3'- 1'-||0--- 5'- 2'-"]],
      a: [['zheng', 0.32, 1, '0-1-2-3-4-3-2-1-'], ['sheng', 0.32, 1, 'x-------x-------', 'c'], ['guqin', 0.48, -1, '0-------1-------'],
          ['bianzhong', 0.34, 0, '0---------------|----------------'], ['qing', 0.28, 1, '------------2---|----------------']],
      d: { taiko: 'o---------------|----------------', wood: 'x-------o-------' },
      f: { taiko: 'o-------o---x-x-', bangu: '--------o-o-x-x-' } },
    // ③ 御前較藝・屏息待評（8 小節）：小調凝重緊張，層層推進等天子落箸
    { ch: '613 613 246 246 461 135 246 572', hit: ['luo'],
      m: [['erhu', 0.88, 0, SYN_EM_C]],
      a: [['yangqin', 0.26, 1, '0-1-2-1-3-2-1-2-'], ['pipa', 0.32, 1, '--x---x---x---x-', 's'], ['huqin', 0.34, 0, 'x---------------', 'c'], ['ruan', 0.82, 0, '0---1---0-0-1---', 'b'], ['bianzhong', 0.32, 0, '0---------------|----------------']],
      d: { tanggu: 'x---x---x---x---|x---x---x-x-x-x-', bangu: '--o---o---o---oo', nao: '----x-------x---' },
      f: { tanggu: 'x-x-x-x-xxxxxxxx', luo: '--------x---x---', cymbal: '------------x---' } },
    // ④ 天子賜宴・金殿大典（8 小節）：華貴堂皇的宮廷高潮
    { ch: '135 572 613 357 461 135 246 572', hit: ['gong', 'cymbal'],
      m: [['dizi', 0.6, 0, SYN_EM_A], ['erhu', 0.56, -1, SYN_EM_A], ['horn', 0.58, -1, SYN_EM_A], ['suona', 0.26, 0, SYN_EM_A]],
      a: [['choir', 0.66, 0, 'x---------------', 'c'], ['zheng', 0.34, 1, 'x-------x-------', 's'], ['sheng', 0.3, 1, 'x-------x-------', 'c'],
          ['bianzhong', 0.36, 0, '0---------------|----------------'], ['yunluo', 0.26, 2, '----0-------1---'], ['ruan', 0.84, 0, '0---1---0---1---', 'b']],
      d: { taiko: 'X---x---x---x---|X---x---x--x-x--', tanggu: '--x---x---x---x-', bangu: '--o---o---o---oo', nao: '----x-------x---', sgong: '----------------|------------x---' },
      f: { luo: '--------x---x---', taiko: 'x---x---x-x-xxxx', nao: '----x---x-x-x---' } },
    // ⑤ 盛世餘韻・尾奏（4 小節）
    { ch: '135 461 572 135', hit: ['luo', 'cymbal'],
      m: [['dizi', 0.62, 0, SYN_EM_CODA], ['horn', 0.65, -1, SYN_EM_CODA], ['erhu', 0.45, -1, SYN_EM_CODA], ['bianzhong', 0.48, 0, "1-------|4,-------|5,-------|1-------"]],
      a: [['choir', 0.72, 0, 'x---------------', 'c'], ['zheng', 0.34, 1, 'x-------x-------', 's'], ['sheng', 0.3, 1, 'x---------------', 'c'], ['ruan', 0.82, 0, '0---1---0---1---', 'b']],
      d: { taiko: 'X---x---x---x---|X---x---x---x---|X---x---x-x-x-x-|X---x---x-------', nao: '----x-------x---|----x-------x---|--x---x---x---x-|x---x---x-------', luo: '----------------|----------------|----------------|x---x---x-------' } },
  ] },

  // 營業結算：G 宮調，收工了。古箏慢慢唱、簫拉長音；琵琶俏皮的短句後面總有算盤「噠噠」接話，偶爾雲鑼叮一聲；最後笛子唱回來
  settle: { bpm: 92, do: 67, close: 1, swing: 0.05, wet: 0.06, S: [
    { ch: '15 52 15 26 15 15 63 15',
      m: [['zheng', 0.8, 0, SYN_SETTLE_A], ['xiao', 0.4, 1, "1'-------|2'-------|3'-------|6-------|1'-------|1'-------|6-------|1'-------"]],
      a: [['yangqin', 0.24, 1, '0---2---1---2---'], ['ruan', 0.7, 0, '0-------1-------', 'b']],
      d: { abacus: '--x-x-----x-x---', wood: 'o-------o-------' } },
    { ch: '63 63 15 15 26 26 52 52',
      m: [['pipa', 0.85, 0, "6/ 6/ 1' 6 5 3/ 5/ 6 0-|6/ 6/ 1' 6 5 3/ 2/ 3 0-|5/ 5/ 6 5 3 2/ 3/ 5 0-|1'/ 2'/ 1'/ 6/ 5 3 5---|2'/ 2'/ 3' 2' 1' 6/ 1'/ 2' 0-|3'/ 2'/ 1'/ 6/ 1' 2' 6---|5/ 5/ 6 5 3 2/ 3/ 5 6-|5--- 0---"],
          ['yunluo', 0.35, 0, "|||0----- 5' 1''||||0----- 5' 1''"]],
      a: [['ruan', 0.75, 0, '0---1---0---1---', 'b'], ['sheng', 0.25, 1, 'x---------------', 'c']],
      d: { abacus: '------------x-x-|------------x-x-|------------x-x-|----------------', wood: 'o---o---o---o---' } },
    { ch: '15 52 15 26 15 15 63 15',
      m: [['dizi', 0.62, 0, SYN_SETTLE_A]],
      a: [['zheng', 0.3, 1, '0-1-2-3-2-1-0---'], ['ruan', 0.7, 0, '0-------1-------', 'b'], ['sheng', 0.25, 1, 'x---------------', 'c']],
      d: { abacus: '--x-x-------x---', wood: 'o-------o-------' }, f: { wood: 'o---o---x-------' } },
  ] },

  // 七夕與感情結局：F 宮調，夏夜。古箏刮奏、雲鑼像星星一顆一顆亮；簫唱主題，二胡接著說心裡話、簫在句尾回應；
  // 最後二胡唱主題、簫拉長音陪著，手鼓輕輕像心跳；古箏刮奏下來收在主音
  love: { bpm: 66, do: 65, close: 1, wet: 0.14, gain: 1.15, fx: [['cricket', 10, 0.5], ['chime', 8, 0.45]], S: [
    { ch: '15 15',
      m: [['zheng', 0.7, 0, "1// 2// 3// 5// 6// 1'// 2'// 3'// 5'--- 0-|0-------"], ['yunluo', 0.32, 0, "|5' 3' 2' 1' 6 5 3 2"]],
      a: [['sheng', 0.28, 1, 'x---------------', 'c']] },
    { ch: '15 52 15 52 63 15 26 15',
      m: [['xiao', 0.9, 1, SYN_LOVE_A]],
      a: [['zheng', 0.28, 1, '0-1-2-1-3-------|0-1-2-3-2-------'], ['guqin', 0.4, 0, '0-------1-------'], ['sheng', 0.22, 1, 'x---------------', 'c']] },
    { ch: '63 26 15 52 63 26 15 52',
      m: [['erhu', 0.82, 0, "6--v 1' 6- 5 3|2-- 3 5---|1'-- 2' 1'- 6 5|5---> 0---|1'--v 2' 3'- 2' 1'|6-- 1' 2'---|3'- 2' 1' 6- 5 6|5-------"],
          ['xiao', 0.42, 1, "|0--- 0 6 5 3||0--- 0 2 3 5||0--- 0 1' 6 5||0--- 1' 6 5 3"]],
      a: [['zheng', 0.28, 1, '0-1-2-3-4-------'], ['guqin', 0.4, 0, '0-------1-------'], ['huqin', 0.25, 1, 'x---------------', 'c']] },
    { ch: '15 52 15 52 63 15 26 15',
      m: [['erhu', 0.8, 0, SYN_LOVE_A], ['xiao', 0.45, 1, "5-------|6-------|5-------|5-------|1'-------|1'-------|2'--- 1'---|1'-------"], ['yunluo', 0.28, 1, "0--- 5---|||0--- 3---|0--- 5---|||"]],
      a: [['zheng', 0.3, 1, '0-1-2-3-4-3-2-1-'], ['guqin', 0.42, 0, '0-------1-------'], ['huqin', 0.32, 1, 'x---------------', 'c']],
      d: { frame: 'o-------o-------' } },
    { ch: '52 15',
      m: [['zheng', 0.6, 0, "5'// 3'// 2'// 1'// 6// 5// 3// 2// 1--- 0-|0-------"], ['xiao', 0.5, 1, "|1-------"], ['yunluo', 0.3, 0, "|0--- 5' 3' 1''-"]],
      a: [['sheng', 0.25, 1, 'x---------------', 'c']] },
  ] },

  // 碎裂迴廊：E 調的羽調，時間碎掉的長廊。客棧的主題往下移一級變成小調，簫先吹、古琴晚一小節、泛音再晚一小節——三個時空的同一個早晨疊在一起；
  // 二胡的哀歌、編鐘像鐘點、漏刻的水滴越滴越急；最後客棧的主題原樣出現，卻像跳針一樣一直回到第一句，裂開，再從頭
  shatter: { bpm: 60, do: 64, close: 1, wet: 0.3, fx: [['sand', 9, 1], ['crack', 3, 0.45]], S: [
    { ch: '63 63 63 26 63 63 63 26',
      m: [['xiao', 0.85, 1, [SYN_IM[0], SYN_IM[1], '', '', SYN_IM[2], SYN_IM[3], '', ''].join('|')],
          ['guqin', 0.7, -1, ['', SYN_IM[0], SYN_IM[1], '', '', SYN_IM[2], SYN_IM[3], ''].join('|')],
          ['fan', 0.38, 0, ['', '', SYN_IM[0], SYN_IM[1], '', '', SYN_IM[2], SYN_IM[3]].join('|')]],
      a: [['sub', 0.5, 0, '0---------------', 'b'], ['huqin', 0.24, 0, 'x---------------', 'c'], ['rev', 0.45, 1, '----------------|----------------|----------------|--------0-------']],
      d: { drip: 'o-------o-------' } },
    { ch: '63 63 52 63 63 15 63 63',
      m: [['erhu', 0.8, 0, "6---v 1'- 2' 1'|6--- 5- 3-|5--v 6 5- 3 2|3-------|6--v 1' 2'- 3' 2'|1'--- 6- 5-|3- 5- 6- 1'-|6------->"],
          ['fan', 0.35, 0, "|0--- 0- 3' 2'||0--- 0- 6 5||0--- 0- 1' 6||0--- 0- 3 6"]],
      a: [['guqin', 0.4, 0, '0-------1-------'], ['bianzhong', 0.42, 0, '0---------------|----------------'], ['sub', 0.5, 0, '0---------------', 'b'], ['huqin', 0.24, 0, 'x---------------', 'c']],
      d: { drip: 'o---o---o---o---' } },
    { ch: '15 15 15 52 15 15 15 15',
      m: [['fan', 0.55, 0, [SYN_IA[0], SYN_IA[1], SYN_IA[2], SYN_IA[3], SYN_IA[0], SYN_IA[1], SYN_IA[0], "5 5/ 6/ 1'-^ 0---"].join('|')],
          ['xiao', 0.35, 1, ['', SYN_IA[0], SYN_IA[1], SYN_IA[2], '', SYN_IA[0], '', SYN_IA[0]].join('|')]],
      a: [['huqin', 0.22, 0, 'x---------------', 'c'], ['sub', 0.45, 0, '0---------------', 'b'], ['rev', 0.45, 1, '----------------|--------0-------']],
      d: { drip: 'o-------o-------' }, f: { crack: '--------x-------' } },
  ] },

  // 最終頭目與隱藏頭目：B 小調 ⇄ D 大調，六大樂章（共 52 小節）——
  // ① 宿命降臨（編鐘、戰號、暗黑合唱與加速漏刻）→ ② 絕境死戰（嗩吶二胡主旋律、疾奏弦樂與琵琶）
  // → ③ 萬劫不復（琵琶狂潮、那不勒斯 bII 絕望悲鳴）→ ④ 絕望深淵（鼓聲驟停，殘破小調客棧主題獨泣，再於黑暗中緩緩燃起微光）
  // → ⑤ 破曉燃燈（轉進 D 大調振奮戰歌，號角合唱齊鳴）→ ⑥ 雲來客棧・打破沙漏（客棧主題化作史詩戰歌全編制爆發與終章尾奏）
  finalboss: { bpm: 148, do: 62, close: 1, wet: 0.16, gain: 0.88, fx: [['sand', 4, 0.35], ['thunder', 2, 0.45]], S: [
    // ① 宿命降臨（8 小節）：青銅巨鐘、史詩戰號、低沉合唱、漏刻步步逼近
    { ch: '613 613 461 3#57 613 461 b724 3#57', hit: ['gong', 'taiko'],
      m: [['bianzhong', 0.72, 0, "6,-------|6,-------|4,-------|3,-------|6,-------|4,-------|b7,-------|3,--- 3,---"],
          ['horn', 0.78, 0, SYN_FB_INTRO],
          ['huqin', 0.5, 0, "||||6'--- 3'- 1'-|4'--- 2'- 6-|b7--- 2'- 4'-|3'-- 3'/ #5'/ 7'---"]],
      a: [['choir', 0.82, 0, 'x---------------', 'c'], ['strings', 0.55, 0, 'x---------------', 'c'], ['sub', 0.78, 0, '0---------------', 'b']],
      d: { tick: 'x---x---x---x---|x---x---x---x---|x-x-x-x-x-x-x-x-|x-x-x-x-xxxxxxxx', taiko: 'X---------------|X-------x-------|X-------x---x---|X---x---x-x-x-x-', tanggu: '----------------|----------------|x-------x-------|x---x---x-x-x-x-' },
      f: { luo: '--------x---x---', taiko: 'x-x-x-x-xxxxxxxx', bangu: '--------xxxxxxxx', cymbal: '------------x---' } },
    // ② 絕境死戰（8 小節）：嗩吶與二胡悲壯主題、戰號應和、弦樂頓音與琵琶疾奏
    { ch: '613 613 461 572 246 613 461 3#57', hit: ['luo', 'cymbal'],
      m: [['suona', 0.6, 0, SYN_FB_A], ['erhu', 0.52, -1, SYN_FB_A], ['horn', 0.65, -1, SYN_FB_A_H]],
      a: [['stacc', 0.52, 0, '0-000-000-000-00'], ['pipa', 0.28, 0, '0012001200120012|0012001200120021'], ['ruan', 0.82, 0, '0-0-0-0-0-0-1-0-', 'b'], ['choir', 0.52, 0, 'x---------------', 'c']],
      d: { taiko: 'X-----x-x-----x-|X--x--x-x--x--x-', tanggu: 'x--x--x-x--x--x-', nao: '----x-------x---', bangu: 'o-o-o-o-o-o-o-oo' },
      f: { luo: '--------x---x---', taiko: 'x-x-x-x-xxxxxxxx', nao: '----x---x-x-xxxx' } },
    // ③ 萬劫不復（8 小節）：琵琶十六分音符風暴、二胡撕裂高音、那不勒斯 bII 絕望壓迫
    { ch: '246 246 613 613 461 b724 3#57 3#57', hit: ['cymbal'],
      m: [['pipa', 0.78, 0, SYN_FB_B], ['erhu', 0.82, 0, SYN_FB_B2], ['huqin', 0.42, -1, SYN_FB_B2], ['horn', 0.58, -1, "||||4'-------|b7'-------|3'--- #5'---|7'--- 3''---"]],
      a: [['stacc', 0.48, 0, '0-0-0-0-0-0-0-0-'], ['choir', 0.68, 0, 'x---------------', 'c'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b'], ['bianzhong', 0.42, 0, '0---------------|----------------']],
      d: { taiko: 'X-------x-------|X--x--x-x--x--x-', tanggu: 'x--x--x-x--x--x-', nao: '----x-------x---', tick: 'o-o-o-o-o-o-o-o-' },
      f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx', bangu: 'xxxxxxxxxxxxxxxx', crack: '--------------x-' } },
    // ④ 絕望深淵・殘憶（8 小節）：鼓聲驟斷，獨奏二胡與幽簫哭唱殘破小調客棧主題；後半心跳鼓與人聲合唱自黑暗中重新燃起
    { ch: '613 461 246 3#57 613 461 572 572', hit: ['gong'],
      m: [['erhu', 0.85, 0, SYN_FB_DESPAIR],
          ['xiao', 0.48, 1, [SYN_IM[0], SYN_IM[1], SYN_IM[2], "3- 2 1 3- #5-", "", "", "", ""].join('|')],
          ['horn', 0.58, -1, "||||6--- 1'- 2'-|4'--- 3'- 2'-|5'--- 3'- 2'-|5'--- 7'---"]],
      a: [['guqin', 0.52, -1, '0-------1-------'], ['fan', 0.34, 1, '0---------------|--------2-------|0---------------|----------------'], ['sub', 0.68, 0, '0---------------', 'b'],
          ['choir', 0.62, 0, '----------------|----------------|----------------|----------------|x---------------|x---------------|x---------------|x---------------', 'c'],
          ['strings', 0.48, 0, '----------------|----------------|----------------|----------------|x---------------|x---------------|x---------------|x---------------', 'c']],
      d: { tick: 'o-------o-------|o-------o-------|o---o---o---o---|o-o-o-o-o-o-o-o-',
           taiko: '----------------|----------------|----------------|----------------|o-------o-------|x-------x-------|x---x---x---x---|x-x-x-x-xxxxxxxx' },
      f: { luo: '------------x---', cymbal: '------------x---', bangu: '--------xxxxxxxx' } },
    // ⑤ 破曉燃燈・不屈戰歌（8 小節）：轉入 D 大調振奮聖詠，笛子、二胡、戰號、合唱與古箏拔地而起
    { ch: '135 572 613 357 461 135 246 572', hit: ['gong', 'cymbal'],
      m: [['dizi', 0.65, 0, SYN_FB_HOPE], ['erhu', 0.72, -1, SYN_FB_HOPE], ['horn', 0.68, -1, SYN_FB_HOPE_H]],
      a: [['choir', 0.78, 0, 'x---------------', 'c'], ['strings', 0.58, 0, 'x---------------', 'c'], ['zheng', 0.36, 1, 'x-------x-------', 's'], ['yangqin', 0.24, 1, '0-1-2-1-0-1-2-1-'], ['ruan', 0.82, 0, '0-0-0-0-0-0-1-0-', 'b'], ['bianzhong', 0.38, 0, '0---------------|----------------']],
      d: { taiko: 'X---x---X---x---|X---x---X--x-x--', tanggu: 'x-----x-x---x-x-', nao: '----x-------x---', bangu: '--o---o---o---oo' },
      f: { luo: '--------x---x---', taiko: 'x-x-x-x-xxxxxxxx', bangu: '--------xxxxxxxx' } },
    // ⑥ 雲來客棧・打破沙漏（8 小節主題戰歌＋4 小節史詩終章）：客棧主題化作全編制史詩凱歌
    { ch: '135 135 461 572 613 135 461 572', hit: ['luo', 'cymbal'],
      m: [['suona', 0.52, 0, SYN_INN_A], ['dizi', 0.56, 0, SYN_INN_A], ['erhu', 0.5, -1, SYN_INN_A], ['horn', 0.52, -1, SYN_INN_A]],
      a: [['choir', 0.85, 0, 'x---------------', 'c'], ['strings', 0.55, 1, 'x---------------', 'c'], ['pipa', 0.36, 1, 'x---x---x---x-x-', 's'], ['zheng', 0.34, 1, 'x-------x-------', 's'], ['ruan', 0.88, 0, '0-0-1-0-0-0-1-0-', 'b'], ['bianzhong', 0.36, 0, '0---------------|----------------']],
      d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: '--x---x---x-x-x-', nao: '----x-------x---', bangu: 'x-oox-o-x-oox-oo', sgong: '----------------|------------x---' },
      f: { luo: 'x---x---x---x---', nao: 'x-x-x-x-x-x-x-x-', taiko: 'x---x---x---xxxx' } },
    // 終章尾奏（4 小節）：最高峰齊鳴，最後落回屬和弦 F# 強勢銜接回宿命開場
    { ch: '135 461 572 3#57', hit: ['gong', 'cymbal'],
      m: [['suona', 0.55, 0, SYN_FB_CODA], ['dizi', 0.55, 0, SYN_FB_CODA], ['horn', 0.72, -1, SYN_FB_CODA], ['bianzhong', 0.65, 0, "1-------|4,-------|5,-------|3,-------"]],
      a: [['choir', 0.92, 0, 'x---------------', 'c'], ['strings', 0.62, 0, 'x---------------', 'c'], ['stacc', 0.45, 0, '0-000-000-000-00'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { taiko: 'X---x---X---x---|X---x---X---x---|X--x--x-X--x--x-|X---x---xxxxxxxx', tanggu: 'x---x---x---x---|x---x---x---x---|x-x-x-x-x-x-x-x-|xxxxxxxxxxxxxxxx', nao: '----x-------x---|----x-------x---|--x---x---x---x-|x-x-x-x-xxxxxxxx', luo: 'x---------------|x---------------|x-------x-------|x---x---x-------' } },
  ] },
};

// 比較短的幾首：把某一段再奏一次（配器加厚），循環聽起來不會太快繞回來
SYN_TRACKS.market.S.push(Object.assign({}, SYN_TRACKS.market.S[0], {
  a: [['pipa', 0.48, 1, '0-2-3-2-1-2-3-2-'], ['yangqin', 0.34, 2, '--3---2---3-2-1-'], ['sheng', 0.46, 1, 'x-------x-------', 'c'], ['ruan', 0.85, 0, '0---2---0-0-2---', 'b']],
  d: { clap: 'x-x-o-xxx-x-o-xx', sgong: '----x-------x---', frame: 'x-------x-----x-', woodHi: '--o---o---o---o-' },
}));
SYN_TRACKS.arena.S.push(Object.assign({}, SYN_TRACKS.arena.S[1], {
  hit: ['luo', 'cymbal'],
  m: SYN_TRACKS.arena.S[1].m.concat([['suona', 0.34, 0, SYN_AR_E]]),
  a: [['pipa', 0.36, 1, '--x---x---x-x-x-', 's'], ['yangqin', 0.24, 1, '0-1-2-1-0-1-2-1-'], ['ruan', 0.9, 0, '0-0-0-0-0-0-1-0-', 'b']],
  d: { taiko: 'x-------x-------', tanggu: 'x-----x-x-------|x-----x-x---o-o-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
  f: { luo: 'x---x---x-x-x---', bangu: 'x---x---x-x-xxxx' },
}));

;
// ===== [v33music.js] 迴廊、終頭目、結算、感情四首曲 =====
// ============================================================
//  v33：新的四首音樂
//  ・碎裂迴廊（不打架時）・最終頭目與隱藏頭目・營業結算・七夕、告白、感情結局
// ============================================================
Object.assign(BGM_TRACKS, { shatter: '破碎迴廊', finalboss: '最終BOSS與隱藏BOSS', settle: '結算音樂', love: '七夕與感情結局用' });
BGM_RESTART.push('finalboss', 'settle', 'love');
// 沒有 mp3 時，程式音樂借用氣氛最近的
if (typeof SYN_TRACKS !== 'undefined') {
  const alias = { shatter: 'jing', finalboss: 'boss', settle: 'inn', love: 'river' };
  for (const k in alias) if (!SYN_TRACKS[k] && SYN_TRACKS[alias[k]]) SYN_TRACKS[k] = SYN_TRACKS[alias[k]];
}
(function () {
  const sc0 = Layers.below('BGM.scene', 'v33music', BGM);
  BGM.held = null;   // 對話中指定的曲子（七夕、告白、感情結局）
  BGM.hold = function (key) { BGM.held = key || null; BGM.update(); };
  Layers.add('BGM.scene', 'v33music', function () {
    if (BGM.held && !(BGM.held === StoryBgm.key && StoryBgm.no())) return BGM.held;   // v221：劇情曲還沒收，就已經開打、開始比試的，直接換成那邊的曲子
    if (typeof Game === 'undefined' || typeof G === 'undefined' || !G) return sc0.apply(this, arguments);
    if (BGM.ev && BGM.evDay === G.day) return sc0.apply(this, arguments);
    const r = typeof Explore !== 'undefined' ? Explore.run : null;
    if (r && Game.phase === 'explore' && !r.arena) {
      const b = r.battle;
      if (b && !r.over && b.boss && ((b.d && b.d.fin) || (typeof HIDDEN_BOSSES !== 'undefined' && HIDDEN_BOSSES.includes(b.id)))) return 'finalboss';
      if (!(b && !r.over) && r.areaId === 'jie') return 'shatter';
    }
    if (Game.phase === 'evening') return 'settle';
    return sc0.apply(this, arguments);
  }, BGM);
})();

// 對話：某一句帶著 .bgm 就換曲子；對話結束時放掉
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined' || !UI.renderDialog) return;
  const rd0 = Layers.below('UI.renderDialog', 'v33music', UI);
  Layers.add('UI.renderDialog', 'v33music', function () {
    try { const d = UI.dlg, l = d && d.lines[d.i]; if (l && l.bgm !== undefined) { d.bgm = true; BGM.hold(l.bgm); } else StoryBgm.line(d); } catch (e) { Dbg.err(e); }
    return rd0.apply(this, arguments);
  }, UI);
  const dn0 = Layers.below('UI.dialogNext', 'v33music', UI);
  Layers.add('UI.dialogNext', 'v33music', function () {
    const d = UI.dlg, last = d && d.i + 1 >= d.lines.length && d.bgm && !d.lines[d.i].keepBgm;   // keepBgm：下一段接著放同一首（ui-06 的 Play140.trip）
    if (last) BGM.hold(null);
    return dn0.apply(this, arguments);
  }, UI);
  const mark = (lines, key) => { if (Array.isArray(lines) && lines[0]) lines[0].bgm = key; return lines; };
  // 告白
  if (typeof Story !== 'undefined' && Story.heartEvent) {
    const he0 = Layers.below('Story.heartEvent', 'v33music', Story);
    Layers.add('Story.heartEvent', 'v33music', function () { const out = he0.apply(this, arguments); if (out && out.lines) { mark(out.lines, 'love'); if (out.lines[0]) out.lines[0].heart233 = true; } return out; }, Story);   // heart233：告白的時候旁人先藏起來（ui-06 的 Play140.lone）
  }
  // 感情結局
  if (typeof Endings !== 'undefined' && Endings.evaluate) {
    const ev0 = Layers.below('Endings.evaluate', 'v33music', Endings);
    Layers.add('Endings.evaluate', 'v33music', function () {
      const out = ev0.apply(this, arguments);
      try {
        if (out && out.heart && typeof ENDING !== 'undefined' && ENDING[out.heart]) {
          const head = `——　${Endings.label(ENDING[out.heart])}　——`;
          const l = out.lines.find(x => x[0] === 'narr' && x[1] === head);
          if (l && !(out.heart === 'h_shiguang' && G.partner !== 'shiguang')) l.bgm = 'love';   // v238：拾光不是戀人的那一年，照平常的客棧音樂
        }
      } catch (e) { Dbg.err(e); }
      return out;
    }, Endings);
  }
  // 七夕：Love32 在夜晚開始時播
  if (typeof Love32 !== 'undefined' && Love32.tonight) {
    const tn0 = Layers.below('Love32.tonight', 'v33music', Love32);
    Layers.add('Love32.tonight', 'v33music', function () {
      const L = tn0.apply(this, arguments);
      if (L && L.qixi) { L.lines = L.lines.map(x => x.slice()); mark(L.lines, 'love'); }   // v198：哪一種七夕夜都算
      return L;
    }, Love32);
  }
});

;
// ===== [v58bgm.js] 頭目專屬曲與一般戰鬥分級 =====
// ============================================================
//  v58：每隻頭目一首自己的戰鬥曲，一般戰鬥分三級
//  ・27 隻頭目（含隱藏頭目、最終主線的砂衛、司歲、蝕歲龍）各放 BGM 資料夾裡跟牠同名的曲子
//  ・一般戰鬥依祕境分三級：
//      低級（桃溪、後山礦坑、荒山古墓、狐仙古林）　　　　　　　　→ 一般戰鬥
//      中級（偃師地宮、孤峰劍冢、摘星台、虎牢古關、流霞仙島）　　→ BOSS 戰
//      高級（歸墟海眼、鏡淵、三周目深層、雲海天闕、碎裂迴廊）　　→ 最終BOSS與隱藏BOSS
//  ・MIDI（程式合成）模式照舊：一般戰鬥放戰鬥曲，頭目放頭目曲，最終與隱藏頭目放最終頭目曲
//  ・以後新增的頭目還沒有曲子時，照舊放頭目曲
//  （載入順序：… → bgm → synth → v28score → v33music → v58bgm → …）
// ============================================================

// 頭目 id → BGM 資料夾裡的檔名（不含 .mp3）
const BGM_BOSS = {
  // 一周目、二周目
  lavagolem: '熔岩石魔', zombieking: '殭屍王', blackfox: '玄尾妖狐',
  colossus: '偃甲巨像', swordsoul: '無名劍魄', skywolf: '天狼星獸', halberdsoul: '畫戟戰魂',
  xiadragon: '流霞蛟王', yandemon: '劍心魔',
  // 二周目隱藏祕境
  guiao: '玄溟巨鰲', qianhui: '千悔魘',
  // 三周目深層、雲海天闕
  emberwyrm: '燼心地龍', ferrylord: '冥河擺渡人', frostfox: '霜尾狐后', tianshu: '萬機天樞',   // frostfox 是玄霜木后（v119 改名），曲子檔名沿用舊名
  skyblade: '天劍遺鋒', meteorhound: '隕星天狗', wargeneral: '破陣鬼將', luanbird: '九霄鸞鳥',
  deepwhale: '沉淵古鯨', wuxiang: '無相鏡主', bellsoul: '雷閣舊主',
  // 最終主線
  shazuo: '砂衛・昨日', shaci: '砂衛・此刻', shalai: '砂衛・來日', sisui: '司歲', shisuilong: '蝕歲龍',
};
// 祕境 → 一般戰鬥的等級（沒列到的算低級；三周目的深層一律算高級）
const BGM_TIER = {
  market: 1, river: 1, quarry: 1, tomb: 1, fox: 1,
  mech: 2, sword: 2, star: 2, hulao: 2, xia: 2,
  guixu: 3, jing: 3, yunque: 3, jie: 3,
};
const BGM_TIER_KEY = { 1: 'battle', 2: 'battle2', 3: 'battle3' };

Object.assign(BGM_TRACKS, { battle2: 'BOSS 戰', battle3: '最終BOSS與隱藏BOSS' });
for (const id in BGM_BOSS) BGM_TRACKS['b_' + id] = BGM_BOSS[id];
BGM_RESTART.push('battle2', 'battle3', ...Object.keys(BGM_BOSS).map(id => 'b_' + id));

// MIDI 模式：一般戰鬥三級都放戰鬥曲；頭目放頭目曲，最終與隱藏頭目放最終頭目曲
if (typeof SYN_TRACKS !== 'undefined') {
  const hid = typeof HIDDEN_BOSSES !== 'undefined' ? HIDDEN_BOSSES : [];
  const fin = ['shazuo', 'shaci', 'shalai', 'sisui', 'shisuilong'];
  if (!SYN_TRACKS.battle2) SYN_TRACKS.battle2 = SYN_TRACKS.battle;
  if (!SYN_TRACKS.battle3) SYN_TRACKS.battle3 = SYN_TRACKS.battle;
  for (const id in BGM_BOSS) {
    const k = 'b_' + id, alias = (hid.includes(id) || fin.includes(id)) && SYN_TRACKS.finalboss ? 'finalboss' : 'boss';
    if (!SYN_TRACKS[k] && SYN_TRACKS[alias]) SYN_TRACKS[k] = SYN_TRACKS[alias];
  }
}

const BGM58 = {
  // 現在這場一般戰鬥是第幾級
  tier(r) {
    if (typeof DEEP !== 'undefined' && r.area && r.area.floors && Object.values(DEEP).includes(r.area.floors[r.fi])) return 3;
    return BGM_TIER[r.areaId] || 1;
  },
};

(function () {
  const sc0 = Layers.below('BGM.scene', 'v58bgm', BGM);
  Layers.add('BGM.scene', 'v58bgm', function () {
    const s = sc0.apply(this, arguments);
    if (s !== 'battle' && s !== 'boss' && s !== 'finalboss') return s;   // 對話指定、踢館、擂台、祕境曲都不動
    const r = typeof Explore !== 'undefined' ? Explore.run : null, b = r && r.battle;
    if (!b || r.over || r.arena) return s;
    if (b.boss) return BGM_BOSS[b.id] ? 'b_' + b.id : s;
    return BGM_TIER_KEY[BGM58.tier(r)] || s;
  }, BGM);
})();

;
// ===== [v59bossmusic.js] 頭目合成曲樂譜與新樂器 =====
// ============================================================
//  v59：全 27 隻 BOSS 專屬仙俠史詩戰鬥曲（程式合成 / MIDI 模式）
//  ・涵蓋第一周目(9)、二周目隱藏(2)、三周目深層與雲海天闕(11)、破碎迴廊最終線(5)
//  ・每首皆具專屬調性、速度、配器、2 小節極短炸裂前搖、高張力絕望與激昂樂段，以及首尾呼應無縫循環
//  ・新增五項史詩頭目專用合成樂器：低音銅管轟鳴(braam)、馬頭琴(matouqin)、戰排鼓(paigu)、
//    利劍錚鳴(blade)、深淵男聲合唱(darkChoir)
//  （載入順序：… → bgm → synth → v28score → v33music → v58bgm → v59bossmusic → …）
// ============================================================

(function () {
  if (typeof Synth === 'undefined' || typeof SYN_TRACKS === 'undefined') return;

  // ---------- 史詩頭目戰專用擴充樂器 ----------
  Object.assign(Synth.inst, {
    // 滅世低銅管轟鳴（Braam / Apocalyptic Low Brass）：飽和低頻壓迫與絕望神威
    braam(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m - 12), g = S.bus(dest, 0.52), end = t + Math.max(0.18, dur * 0.96);
      const dr = S.drive ? S.drive('fierce', g) : g;
      const lp = S.filt('lowpass', 240, 1.3, S.peak(480, 1.0, 4.5, dr));
      lp.frequency.setValueAtTime(Math.max(140, f * 1.6), t);
      lp.frequency.exponentialRampToValueAtTime(Math.min(1800, f * 8.5), t + Math.min(0.14, dur * 0.28));
      lp.frequency.exponentialRampToValueAtTime(Math.max(220, f * 2.8), end);
      S.env(g, t, Math.min(0.055, dur * 0.18), 0.25 * v, 0.22, 0.84, 0.26, end);
      S.osc('sawtooth', f, t, end + 0.3, lp, -8);
      S.osc('sawtooth', f, t, end + 0.3, lp, 8);
      S.osc('triangle', f * 0.5, t, end + 0.3, S.gn(0.55, lp));
      S.osc('sawtooth', f * 1.498, t, end + 0.3, S.gn(0.28, lp), 4);
    },
    // 馬頭琴：蒼涼粗獷的塞外弓弦，低沉厚重帶強烈揉弦，適合戰將、孤狼、亡靈鐵騎
    matouqin(t, m, dur, v, dest, o) {
      const S = Synth, f = S.hz(m - 12), g = S.bus(dest, 0.48), end = t + Math.max(0.12, dur * 0.96);
      const dr = S.drive ? S.drive('soft', g) : g;
      const lp = S.filt('lowpass', 1850, 0.75, S.peak(680, 1.3, 5.5, dr));
      S.env(g, t, Math.min(0.08, dur * 0.28), 0.24 * v, 0.16, 0.86, 0.18, end);
      const wt = (S.waves && S.waves.rasp) ? 'rasp' : 'sawtooth';
      const o1 = S.osc(wt, f, t, end + 0.22, lp, -4);
      const o2 = S.osc('sawtooth', f, t, end + 0.22, S.gn(0.5, lp), 5);
      if (!S.orn([[o1, 1], [o2, 1]], t, f, dur, o)) {
        [o1, o2].forEach(x => { x.frequency.setValueAtTime(f * 0.94, t); x.frequency.exponentialRampToValueAtTime(f, t + 0.085); });
      }
      if (dur > 0.22) S.vib([o1, o2], t, end + 0.2, 5.2, f * 0.015, Math.min(0.24, dur * 0.32));
    },
    // 深淵男聲合唱（Dark Choir）：低沉莊嚴、壓迫感極強的無詞低頻聖詠
    darkChoir(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m - 12), g = S.bus(dest, 0.68), end = t + dur, mix = S.ctx.createGain();
      S.env(g, t, Math.min(0.32, dur * 0.28), 0.42 * v, 0.25, 0.88, 0.48, end);
      [[390, 4.2, 1.15], [780, 5.2, 0.65], [1650, 6.5, 0.18]].forEach(([fq, q, a]) => mix.connect(S.filt('bandpass', fq, q, S.gn(a, g))));
      const wt = (S.waves && S.waves.glottal) ? 'glottal' : 'sawtooth';
      const os = [-13, 0, 13].map(d => S.osc(wt, f, t, end + 0.55, mix, d));
      S.vib(os, t, end + 0.55, 4.2, f * 0.0055, 0.22);
      if (S.noiseSrc) S.noiseSrc(t, dur + 0.25, S.gn(0.06, mix), 0.85, 'pink');
    },
    // 戰排鼓（Paigu）：高張力連擊戰鼓，介於堂鼓與大鼓之間，帶微音高起伏
    paigu(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.24), dr = S.drive ? S.drive('soft', g) : g;
      const f0 = [185, 220, 250, 165][(Math.floor(t * 17) & 3)];
      S.blip(t, f0 * 1.45, f0 * 0.82, 0.24, 0.48 * v, dr);
      S.puff(t, 'bandpass', 1450, 1.1, 0.001, 0.038, 0.18 * v, g);
    },
    // 利劍錚鳴（Blade）：拔劍與劍鋒交擊的冷冽金屬清鳴
    blade(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.62);
      const base = 1520 + (Math.floor(t * 13) % 3) * 180;
      [[1, 0.46, 0.65], [1.47, 0.32, 0.48], [2.23, 0.22, 0.34], [3.11, 0.12, 0.22]].forEach(([r, a, d]) => {
        S.blip(t, base * r, base * r * 0.992, d, 0.095 * a * v, g);
      });
      S.puff(t, 'bandpass', 3600, 1.8, 0.002, 0.09, 0.14 * v, g);
    },
  });

  // 輔助：引用既有雲來客棧主題（若可用）
  const IM = (typeof SYN_IM !== 'undefined') ? SYN_IM : [
    "3 3/ 5/ 6-^ 5 3 2 3", "5/ 3/ 2/ 3/ 5 6 3---",
    "3 3/ 5/ 6- 1' 2' 1'^ 6", "1'/ 2'/ 1'/ 6/ 5 6 1'---~",
    "2'- 1'/ 2'/ 3' 2' 1' 6 5", "3 5 6 1' 5-^ 3-",
    "2/ 3/ 5/ 6/ 3 2 1/ 2/ 1/ 6,/ 5, 6,", "1- 2/ 1/ 6,/ 5,/ 6,---",
  ];
  const IA = (typeof SYN_IA !== 'undefined') ? SYN_IA : [
    "5 5/ 6/ 1'-^ 6 5 3 5", "6/ 5/ 3/ 5/ 6 1' 5---",
    "5 5/ 6/ 1'- 2' 3' 2'^ 1'", "2'/ 3'/ 2'/ 1'/ 6 1' 2'---~",
    "3'- 2'/ 3'/ 5' 3' 2' 1' 6", "5 6 1' 2' 6-^ 5-",
    "3/ 5/ 6/ 1'/ 5 3 2/ 3/ 2/ 1/ 6, 1", "2- 3/ 2/ 1/ 6,/ 1---",
  ];

  // ============================================================
  //  27 隻 BOSS 專屬史詩樂譜（鍵名對應 v58bgm.js 的 'b_' + id）
  //  結構：2 小節極速炸裂前搖 → 8 小節主攻激昂段 → 8 小節絕望壓迫變奏 → 8 小節巔峰終局並重現開頭動機無縫循環
  //  （司歲與蝕歲龍升級為 34 小節五樂章終極史詩）
  // ============================================================

  // 1. 熔岩石魔 (lavagolem) — C# 小調，152 BPM，末日熔岩巨神碾壓
  const M_LAVA_A = "6---v 1'- 3'-|2'- 1' 7 1' 6--|4'---v 3'- 2' 1'|7---~ #5- 3-|6-- 1' 3'- 5' 3'|6'---~ 4'- 2'-|b7--- 4'- 2'-|3'-- #5' 7'---";
  const M_LAVA_B = "6/ 6/ 1'/ 3'/ 6/ 6/ 1'/ 3'/ 2'- 1'-|6/ 6/ 1'/ 3'/ 6/ 6/ 1'/ 3'/ 7- 6-|4/ 4/ 6/ 1'/ 4/ 4/ 6/ 1'/ 3'- 2'-|3/ 3/ #5/ 7/ 3'/ 7/ #5/ 7/ 3'- #5'-|6/ 6/ 1'/ 3'/ 6'/ 3'/ 1'/ 3'/ 4'- 2'-|b7/ b7/ 2'/ 4'/ b7'/ 4'/ 2'/ 4'/ 2'- 4'-|3'/ 3'/ #5'/ 7'/ 3''/ 7'/ #5'/ 7'/ 3''- 7'-|#5'/ #5'/ 7'/ 7'/ 3''---~ 0-";
  const M_LAVA_C = "6'---v 3'- 1'-|2'-- 1' 7- 6-|4'---v 6'- 4' 3'|3'---~ #5'- 7'-|6'--- 5'- 3'-|4'--- 2'- b7-|3'-- #5' 7'- 3''-|#5'- 7'- 6'---~";

  // 2. 殭屍王 (zombieking) — D 小調，142 BPM，古陵陰森鬼祟＋亡將沙場殺氣
  const M_ZOMB_A = "6--v #5 6- 1'-|b7-- 6 #5---|6--v 1' 2'- #4'-|3'---~ #5'- 3'-|6'--v #5' 6'- 4'-|2'-- 1' b7- 6-|#5-- 6 7- #5-|6--- 3'- #5'-";
  const M_ZOMB_B = "6, 6,/ #5,/ 6, 1 2- b7,-|6, 6,/ #5,/ 6, 3 2- 1-|4 4/ 3/ 4 6 #5- 6-|3 3/ #5/ 7 3'- 7 #5-|6 6/ #5/ 6 1' 4'- 2'-|b7 b7/ 6/ b7 2' 4'- 2'-|3' 3'/ 2'/ 1' #5 7- 3'-|6'---~ #5'--->";
  const M_ZOMB_C = "6'---v #5'- 6'-|b7'--- 6'- 4'-|3'--- #5'- 7'-|6'-- 3' 1'- 6-|4'--- 2'- b7-|#5--- 7- 3'-|6'-- #5' 6'- 3'-|6'--- #5'--->";

  // 3. 玄尾妖狐 (blackfox) — F 小調，152 BPM，妖嬈魅惑災厄狂舞
  const M_FOX_A = "6/ 1'/ 3'/ 2'/ 1' 6 7-^ 6-|3'/ 2'/ 1'/ 7/ 6 #5 6---|1'/ 2'/ 3'/ 4'/ 3' 2' 1'-^ 6-|7/ 1'/ 7/ #5/ 3 #5 7---|6/ 1'/ 3'/ 5'/ 6' 5' 3'--^ 2'|1'/ 2'/ 1'/ 6/ 4 6 4'---|3'/ 2'/ 1'/ 7/ 6 #5 7- 3'-|6'-----~ 3'/ 2'/ 1'/ 7/";
  const M_FOX_B = "4'---v 6'- 4' 3'|2'---~ 1'- 6-|3'---v 5'- 3' 2'|1'--- 7- #5-|b7'---v 4'- 2'-|6'--- 3'- 1'-|7-- #5 3'- 7'-|#5'---~ 3''--->";
  const M_FOX_C = "6'--v 5' 3'- 2' 1'|7- 1'- 6---|4'--v 3' 2'- 1' 6|3'---~ #5'- 7'-|6'/ 5'/ 3'/ 2'/ 1'/ 2'/ 3'/ 5'/ 6'- 3'-|4'/ 3'/ 2'/ 1'/ b7/ 1'/ 2'/ 4'/ 2'- 4'-|3'- #5'- 7'- 3''-|6''---~ #5'--->";

  // 4. 偃甲巨像 (colossus) — C 小調，138 BPM，重裝青銅機械巨神碾壓
  const M_COL_A = "6-- 6/ 6/ 1'- 3'-|6-- 6/ 6/ 2'- 1'-|4-- 4/ 4/ 6- 1'-|3-- 3/ 3/ #5- 7-|6-- 6/ 6/ 3'- 5'-|4'-- 4'/ 4'/ 2'- 6-|b7-- b7/ b7/ 4'- 2'-|3'-- 3'/ 3'/ #5'- 7'-";
  const M_COL_B = "6/ 3'/ 6/ 3'/ 1'/ 3'/ 2'/ 3'/ 6/ 3'/ 1'/ 3'/ 2'-|6/ 3'/ 6/ 3'/ 1'/ 3'/ 7/ 3'/ 6- 3-|4/ 1'/ 4/ 1'/ 6/ 1'/ 2'/ 1'/ 4/ 1'/ 6/ 1'/ 3'-|3/ 7/ 3/ 7/ #5/ 7/ 1'/ 7/ 3'- 7-|6/ 6'/ 3'/ 6'/ 4'/ 6'/ 2'/ 6'/ 6'- 3'-|b7/ 4'/ 2'/ 4'/ 4'/ 2'/ b7/ 2'/ 4'- 2'-|3'/ 7'/ #5'/ 7'/ 3''/ 7'/ #5'/ 7'/ 3''- 7'-|3''--- #5'---";
  const M_COL_C = "6'--- 3'- 1'-|6--- 2'- 1'-|4'--- 6'- 4'-|3'--- #5'- 7'-|6'-- 5' 3'- 1'-|4'-- 2' b7- 4'-|3'-- #5' 7'- 3''-|6''--- #5'---";

  // 5. 無名劍魄 (swordsoul) — E 小調，150 BPM，極致悽涼悲壯絕世劍決
  const M_SWD_A = "3'--v 2' 1'- 6-|5--v 6 3---|1'--v 2' 3'- 5'-|6'---~ 3'- 2'-|4'--v 3' 2'- 1' 6|3'-- 2' 1'- 6-|2'--v 1' 7- #5-|6---~ 3'--->";
  const M_SWD_B = "6'/ 3'/ 2'/ 1'/ 6/ 1'/ 2'/ 3'/ 6'- 3'-|5'/ 3'/ 2'/ 1'/ 5/ 6/ 1'/ 2'/ 3'- 5'-|4'/ 2'/ 1'/ 6/ 4/ 6/ 1'/ 2'/ 4'- 6'-|3'/ 2'/ 1'/ 7/ #5/ 7/ 1'/ 3'/ #5'- 7'-|6'/ 5'/ 3'/ 2'/ 1'/ 2'/ 3'/ 5'/ 6'- 1''-|4'/ 3'/ 2'/ 1'/ b7/ 1'/ 2'/ 4'/ 4'- 2'-|3'/ 2'/ 1'/ 7/ #5/ 7/ 3'/ #5'/ 7'- 3''-|6''---~ 3''--->";
  const M_SWD_C = "6'---v 5'- 3'-|2'---~ 1'- 6-|4'---v 3'- 2' 1'|3'---~ #5'- 7'-|6'--v 1'' 7'- 5'-|4'-- 6' 3'- 1'-|2'-- 4' #5'- 7'-|6'---~ 3'--->";

  // 6. 天狼星獸 (skywolf) — G 小調，168 BPM，極速星穹嗜血狂獵
  const M_WOLF_A = "6/ 6/ 1'/ 3'/ 6'-- 3'/ 2'/ 1'-|6/ 6/ 1'/ 3'/ 5'-- 3'/ 2'/ 6-|4/ 4/ 6/ 1'/ 4'-- 2'/ 1'/ 6-|3/ 3/ #5/ 7/ 3'-- 7/ #5/ 3-|6/ 1'/ 3'/ 5'/ 6'-- 5'/ 3'/ 2'-|4/ 6/ 1'/ 2'/ 4'-- 2'/ 1'/ b7-|3/ #5/ 7/ 3'/ #5'- 7'- 3''-|6''- 3''- 6'---~";
  const M_WOLF_B = "6'---v 3'- 2' 1'|6---~ 3'- 5'-|4'---v 2'- 1' 6|3'--- #5'- 7'-|6'---v 1''- 7' 6'|b7'--- 4'- 2'-|3''--- #5'- 7'-|3''---~ 6''--->";
  const M_WOLF_C = "6'/ 3'/ 6'/ 3'/ 5'/ 3'/ 2'/ 1'/ 6'- 3'-|4'/ 2'/ 4'/ 2'/ 3'/ 2'/ 1'/ 6/ 4'- 2'-|3'/ 1'/ 3'/ 1'/ 2'/ 1'/ 7/ #5/ 3'- 7'-|6'/ 3'/ 6'/ 3'/ 5'- 3'- 6'-|b7'/ 4'/ b7'/ 4'/ 6'- 4'- 2'-|3''/ 7'/ #5'/ 7'/ 3''- #5'- 7'-|6''--- 3''- 1''-|7'--- #5'--->";

  // 7. 畫戟戰魂 (halberdsoul) — B 小調，162 BPM，霸絕天下無雙血戰
  const M_HALB_A = "6- 6/ 6/ 3'-- 2' 1'|6- 6/ 6/ 5'-- 3' 2'|4'- 4'/ 4'/ 6'-- 4' 3'|3'- 3'/ 3'/ #5'-- 7'-|6'- 6'/ 6'/ 1''-- 7' 6'|5'- 5'/ 5'/ 3'-- 2' 1'|b7- b7/ b7/ 4'-- 2'-|3'-- #5' 7'---~";
  const M_HALB_B = "6/ 6/ 1'/ 6/ 3'/ 6/ 2'/ 1'/ 6- 3-|6/ 6/ 1'/ 6/ 5'/ 6/ 3'/ 2'/ 6- 1'-|4/ 4/ 6/ 4/ 2'/ 4/ 1'/ 6/ 4- 6-|3/ 3/ #5/ 3/ 7/ 3/ 3'/ 7/ #5- 7-|6/ 6/ 3'/ 6/ 6'/ 6/ 5'/ 3'/ 6'- 3'-|b7/ b7/ 2'/ b7/ 4'/ b7/ 2'/ 4'/ b7'- 4'-|3'/ 3'/ #5'/ 3'/ 7'/ 3'/ 3''/ 7'/ #5'- 7'-|3''---~ 3''--->";
  const M_HALB_C = "6'---v 3'- 5'-|6'---~ 1''- 7'-|4'---v 6'- 4' 2'|3'--- #5'- 7'-|6'-- 5' 3'- 6'-|b7'-- 4' 2'- 4'-|3'-- #5' 7'- 3''-|6''---~ #5'--->";

  // 8. 流霞蛟王 (xiadragon) — F# 小調，148 BPM，驚濤滅世神蛟天災
  const M_XIA_A = "3'--v 5' 6'- 5' 3'|2'-- 1' 6---|1'--v 3' 5'- 6' 5'|3'---~ 2'- 1'-|4'--v 6' 5'- 3' 2'|1'-- 6 3'---|b7-- 2' 4'- 2'-|3'---~ #5'- 7'-";
  const M_XIA_B = "6// 1'// 2'// 3'// 5'// 6'// 1''// 2''// 3''--- 6'-|5'// 3'// 2'// 1'// 6// 5// 3// 2// 1'--- 6-|4// 6// 1'// 2'// 3'// 4'// 6'// 1''// 6'--- 4'-|3'// 2'// 1'// 7// #5// 3// #5// 7// 3'--- 7-|6// 1'// 3'// 5'// 6'// 1''// 3''// 5''// 6''--- 3''-|4'// 2'// 1'// b7// 6// 4// 2// 4// b7'--- 4'-|3'// #5'// 7'// 3''// #5''---- 7'-|3''---~ #5'--->";
  const M_XIA_C = "6'---v 1''- 7' 6'|5'---~ 3'- 2'-|4'---v 6'- 5' 3'|3'--- #5'- 7'-|6'--v 5' 3'- 1'-|4'-- 2' b7- 4'-|3'-- #5' 7'- 3''-|6''---~ 3''--->";

  // 9. 劍心魔 (yandemon) — A 小調，172 BPM，暴雪絕壁撕心裂肺狂劍死鬥
  const M_YAN_A = "6'/ 3'/ 2'/ 1'/ 6'-- 3'/ 2'/ 1'-|7/ 1'/ 2'/ 3'/ #5'-- 3'/ 2'/ 7-|6'/ 5'/ 4'/ 3'/ 2'-- 4'/ 3'/ 2'-|3'/ 2'/ 1'/ 7/ #5'- 3'- 7-|6'/ 1''/ 7'/ 6'/ 5'-- 3'/ 2'/ 1'-|4'/ 6'/ 5'/ 4'/ 2'-- 1'/ b7/ 6-|3'/ #5'/ 7'/ 3''/ #5'- 7'- 3''-|6''-----~ 3''/ 2''/ 1''/ 7'/";
  const M_YAN_B = "6'---v 1''- 7' 6'|5'---~ 3'- 1'-|4'---v 2'- 6-|3'--- #5'- 7'-|6'--v 5' 4'- 3' 2'|1'-- 6 b7- 4'-|3'--- #5'- 7'-|3''---~ 6''--->";
  const M_YAN_C = "6'--- 3'- 2' 1'|7-- 1' #5- 3-|4'--- 6'- 4' 2'|3'---~ #5'- 7'-|6'-- 1'' 7'- 6' 5'|4'-- 2' b7- 4'-|3'-- #5' 7'- 3''-|6''---~ #5'--->";

  // 10. 玄溟巨鰲 (guiao) — C 小調，132 BPM，深海巨物壓迫滅頂漩渦
  const M_AO_A = "6,- 1- 3- 2 1|6,--- 3,---|4,- 6,- 1- 6, 4,|3,--- #5,---|6,- 3- 4- 2-|b7,--- 4- 2-|3--- #5- 7-|6--- #5---";
  const M_AO_B = "6 1' 2' 3' 2' 1' 6 3|6 1' 2' 3' 4' 3' 2' 1'|4 6 1' 2' 1' 6 4 1|3 #5 7 1' 7 #5 3 7|6 1' 3' 4' 3' 1' 6 3|b7 2' 4' 2' b7 4 2' 4'|3' #5' 7' #5' 3' 7 #5 3|6'---~ #5'--->";
  const M_AO_C = "6'---v 4'- 3' 1'|6---~ 3'- 2'-|4'---v 2'- b7-|3'--- #5'- 7'-|6'--- 5'- 3'-|4'--- b7'- 4'-|3'--- #5'- 7'-|6'---~ #5'--->";

  // 11. 千悔魘 (qianhui) — Eb 小調，146 BPM，碎鏡瘋狂噩夢時光倒流
  const M_QIAN_A = "6'--v #4' 3'- 2' 1'|7- 1'- #5---|6'--v 4' 3'- 1' 6|b7---~ 2'- 4'-|6'--v #4' 5'- 3'-|4'-- 2' 1'- 6-|3'-- #5' 7'- #4'-|6'---~ #5'--->";
  const M_QIAN_B = "6/ #4'/ 3'/ 1'/ 6/ #4'/ 3'/ 1'/ 7- #5-|6/ 4'/ 3'/ 1'/ 6/ 4'/ 3'/ 1'/ b7- 4'-|2'/ 6'/ #4'/ 2'/ 1'/ 6/ 4'/ 2'/ 3'- #5'-|7/ 3'/ #5'/ 7'/ 3''/ 7'/ #5'/ 3'/ 6'- 3'-|6'/ 4'/ 2'/ b7/ 4'/ 2'/ b7/ 4/ b7'- 4'-|3'/ #5'/ 7'/ #4''/ 3''- 7'- #5'-|6''--- #4''- 3''-|#5'---~ 7'--->";
  const M_QIAN_C = "6'---v 4'- 3' 2'|#4'---~ 3'- 1'-|b7'---v 4'- 2'-|3'--- #5'- 7'-|6'-- #4' 3'- 1'-|4'-- 2' b7- 4'-|3'-- #5' 7'- 3''-|6''---~ #5'--->";

  // 12. 燼心地龍 (emberwyrm) — Bb 小調，148 BPM，地核焚天太古龍威
  const M_WYRM_A = "6, 6, 1- 3- 2 1|6, 6, b7,- 6,---|4 4 6- 1'- 6 4|3 3 #5- 7---|6 6 3'- 4'- 2'-|b7 b7 4'- 2'---|3' 3' #5'- 7'- 3''-|6''--- #5'--->";
  const M_WYRM_B = "6/ 6/ 1'/ 3'/ 4'-- 2'/ 1'/ 6-|6/ 6/ 1'/ 3'/ 6'-- 4'/ 3'/ 2'-|4/ 4/ 6/ 1'/ 4'-- 6'/ 4'/ 2'-|3/ 3/ #5/ 7/ 3'-- #5'/ 7'/ 3''-|6'/ 4'/ 3'/ 1'/ 6'-- 4'/ 3'/ 2'-|b7/ 2'/ 4'/ b7'/ 4'-- 2'/ b7/ 4-|3'/ #5'/ 7'/ 3''/ #5'- 7'- 3''-|6''---~ #5'--->";
  const M_WYRM_C = "6'---v 3'- 4' 2'|6'---~ 1''- 7'-|4'---v 6'- 4' 2'|3'--- #5'- 7'-|6'-- 4' 3'- 1'-|b7'-- 4' 2'- 4'-|3'-- #5' 7'- 3''-|6''---~ #5'--->";

  // 13. 冥河擺渡人 (ferrylord) — C# 小調，134 BPM，黃泉死神幽冥巨濤
  const M_FERRY_A = "6--v 1'- 7- 6|3'---~ 2'- 1'-|4'---v 3'- 2' 1'|#5---~ 7- 3'-|6'---v 4'- 3' 2'|1'--- 6- 4-|b7--- 2'- 4'-|3'---~ #5'--->";
  const M_FERRY_B = "6/ 1'/ 7/ 6/ #5/ 6/ 7/ 1'/ 3'- 1'-|6/ 1'/ 7/ 6/ 4/ 6/ 1'/ 2'/ 4'- 2'-|3/ #5/ 7/ 1'/ 2'/ 1'/ 7/ #5/ 3'- 7-|6/ 1'/ 3'/ 4'/ 3'/ 1'/ 6/ 3/ 6'- 3'-|4'/ 2'/ 1'/ 6/ 4/ 6/ 1'/ 4'/ 2'- b7-|3'/ #5'/ 7'/ 1''/ 7'/ #5'/ 3'/ 7/ 3''- #5'-|6''--- 4''- 3''-|#5'---~ 7'--->";
  const M_FERRY_C = "6'---v 3'- 2' 1'|4'---~ 2'- 6-|3'---v #5'- 7'-|6'-- 3' 1'- 6-|b7'--- 4'- 2'-|3''--- #5'- 7'-|6''-- 4'' 3''- 1''-|7'--- #5'--->";

  // 14. 玄霜木后（舊名霜尾狐后） (frostfox) — G# 小調，154 BPM，冰霜神罰冷酷皇威
  const M_FROST_A = "6'--v 5' 3'- 2' 1'|2'-- 3' 6---|4'--v 3' 2'- 1' 6|7-- 1' #5---|6'--v 1'' 7'- 5' 3'|4'-- 6' 2'---|3'-- #5' 7'- 3''-|6''---~ 3''--->";
  const M_FROST_B = "6'/ 1''/ 7'/ 5'/ 3'/ 5'/ 6'/ 1''/ 6'- 3'-|4'/ 6'/ 5'/ 3'/ 2'/ 3'/ 4'/ 6'/ 4'- 2'-|3'/ 5'/ 4'/ 2'/ 1'/ 2'/ 3'/ 5'/ 3'- 7-|6/ 1'/ 3'/ 5'/ 6'/ 5'/ 3'/ 1'/ 6'- 3'-|b7'/ 4'/ 2'/ b7/ 2'/ 4'/ b7'/ 4'/ 4'- 2'-|3'/ #5'/ 7'/ 3''/ #5''/ 3''/ 7'/ #5'/ 3''- 7'-|6''/ 5''/ 3''/ 2''/ 1''--- 6'-|7'---~ #5'--->";
  const M_FROST_C = "6''---v 5''- 3''-|4''---~ 2''- 1''-|3''---v 7'- #5'-|6''--- 3''- 1''-|4''-- 3'' 2''- b7'-|3''-- #5'' 7''- 3''-|6''-- 3'' 1''- 6'-|7'--- #5'--->";

  // 15. 萬機天樞 (tianshu) — D 小調，154 BPM，神造巨械萬輪轟鳴
  const M_TIAN_A = "6/ 1'/ 3'/ 6/ 2'/ 3'/ 1'/ 6/ 3'- 2'-|6/ 1'/ 3'/ 6/ 4'/ 3'/ 2'/ 1'/ 6- 3-|4/ 6/ 1'/ 4/ 2'/ 1'/ 6/ 4/ 4'- 2'-|3/ #5/ 7/ 3/ 1'/ 7/ #5/ 3/ 3'- 7-|6/ 3'/ 6'/ 3'/ 5'/ 3'/ 2'/ 1'/ 6'- 3'-|b7/ 2'/ 4'/ b7/ 4'/ 2'/ b7/ 4/ b7'- 4'-|3'/ #5'/ 7'/ 3'/ 3''/ 7'/ #5'/ 3'/ 3''- 7'-|6''- 3''- #5'---";
  const M_TIAN_B = "6'---v 3'- 2' 1'|4'--- 6'- 4'-|3'--- #5'- 7'-|6'--- 1''- 7'-|b7'--- 4'- 2'-|6'--- 3'- 1'-|3''--- #5'- 7'-|6''---~ 3''--->";
  const M_TIAN_C = "6'-- 6'/ 3'/ 6'- 5' 3'|4'-- 4'/ 2'/ 4'- 2' 1'|3'-- 3'/ #5'/ 7'- 3''-|6''-- 3'' 1''- 6'-|b7'-- b7'/ 4'/ 2''- 4'-|3''-- 3''/ #5''/ 7'- 3''-|6''--- 3''- 1''-|#5'--- 7'---";

  // 16. 天劍遺鋒 (skyblade) — F 小調，166 BPM，萬劍天劫肅殺狂飆
  const M_SKYB_A = "6'/ 6'/ 5'/ 3'/ 6'-- 3'/ 2'/ 1'-|2'/ 3'/ 5'/ 6'/ 3'-- 2'/ 1'/ 6-|4'/ 4'/ 3'/ 2'/ 4'-- 6'/ 4'/ 2'-|3'/ 3'/ #5'/ 7'/ 3''-- 7'/ #5'/ 3'-|6'/ 1''/ 7'/ 6'/ 5'-- 6'/ 5'/ 3'-|4'/ 6'/ 5'/ 4'/ 2'-- 4'/ 2'/ b7-|3'/ #5'/ 7'/ 3''/ #5''- 3''- 7'-|6''-----~ 3''/ 2''/ 1''/ 7'/";
  const M_SKYB_B = "6'---v 1''- 7' 5'|6'---~ 3'- 2'-|4'---v 6'- 4' 3'|3'--- #5'- 7'-|6'--v 5' 3'- 1' 6|b7'-- 4' 2'- 4'-|3''--- #5'- 7'-|6''---~ 3''--->";
  const M_SKYB_C = "6''/ 3''/ 2''/ 1''/ 6'- 3'- 1'-|4''/ 2''/ 1''/ 6'/ 4'- 2'- 6-|3''/ 7'/ #5'/ 3'/ 7'- 3''- #5'-|6''- 5''- 3''- 1''-|b7''/ 4''/ 2''/ b7'/ 4'- 2'- 4'-|3''/ #5''/ 7''/ 3''/ #5'- 7'- 3''-|6''--- 3''- 1''-|7'---~ #5'--->";

  // 17. 隕星天狗 (meteorhound) — E 小調，168 BPM，蝕月滅世星火崩天
  const M_MET_A = "6 6/ #4/ 6- 1'- b7-|6 6/ #4/ 3'- 2'- 1'-|4' 4'/ 3'/ 2'- b7- 4'-|3' 3'/ #5'/ 7'--- 3'-|6' 6'/ #4'/ 6'- 4'- 2'-|b7' b7'/ 4'/ 2'- 4'- b7-|3'' 3''/ #5'/ 7'- 3''- #5'-|6''---~ #5'--->";
  const M_MET_B = "6/ #4/ 6/ 1'/ 3'/ 1'/ 6/ #4/ 6'- 3'-|b7/ 2'/ 4'/ b7'/ 4'/ 2'/ b7/ 4/ 4'- 2'-|3/ #5/ 7/ 3'/ #5'/ 3'/ 7/ #5/ 3''- 7'-|6/ 1'/ 3'/ 6'/ #4'/ 3'/ 1'/ 6/ 6'- 3'-|4'/ 6'/ 4'/ 2'/ b7/ 2'/ 4'/ b7'/ 2''- 4'-|3''/ 7'/ #5'/ 3'/ #5'/ 7'/ 3''/ #5''/ 3''- 7'-|6''--- #4''- 3''-|#5'---~ 7'--->";
  const M_MET_C = "6''---v #4''- 3''-|b7''--- 4''- 2''-|3''--- #5'- 7'-|6''--- 3''- 1''-|4''-- 2'' b7'- 4'-|3''-- #5'' 7'- 3''-|6''-- 3'' 1''- 6'-|#5'--- 7'--->";

  // 18. 破陣鬼將 (wargeneral) — C 小調，158 BPM，萬骨鐵騎催魂戰鼓
  const M_WAR_A = "6, 6,/ 6,/ 6, 1 3- 2-|6, 6,/ 6,/ 6, 3 5- 3-|4 4/ 4/ 4 6 1'- 6-|3 3/ 3/ 3 #5 7- 3'-|6 6/ 6/ 6 3' 6'- 5'-|4' 4'/ 4'/ 4' 2' b7- 4'-|3' 3'/ 3'/ 3' #5' 7'- 3''-|6''--- #5'--->";
  const M_WAR_B = "6'---v 5'- 3' 2'|6'---~ 3'- 1'-|4'---v 6'- 4' 2'|3'--- #5'- 7'-|6'--v 1'' 7'- 6' 5'|b7'--- 4'- 2'-|3''--- #5'- 7'-|6''---~ 3''--->";
  const M_WAR_C = "6' 6'/ 6'/ 6' 5' 3'- 2'-|1' 1'/ 1'/ 1' 6 3'- 1'-|4' 4'/ 4'/ 4' 6' 4'- 2'-|3' 3'/ 3'/ 3' #5' 7'- 3''-|6''-- 5'' 3''- 1''-|b7'-- 4'' 2''- 4'-|3''-- #5'' 7'- 3''-|6''---~ #5'--->";

  // 19. 九霄鸞鳥 (luanbird) — A 小調⇄C 大調，158 BPM，神火焚天九霄神威（主奏琵琶致敬顧曲）
  const M_LUAN_A = "1''/ 5'/ 3'/ 5'/ 1''-- 6'/ 5'/ 3'-|2''/ 7'/ 5'/ 7'/ 2''-- 1''/ 7'/ 5'-|6'/ 3'/ 1'/ 3'/ 6'-- 5'/ 3'/ 2'-|3''/ 7'/ #5'/ 7'/ 3''- #5'- 7'-|1''/ 6'/ 4'/ 6'/ 1''-- 6'/ 5'/ 3'-|5'/ 3'/ 1'/ 3'/ 5'-- 6'/ 1''/ 2''-|3''/ 2''/ 1''/ 7'/ 6'- 3''- 7'-|6''---~ #5'--->";
  const M_LUAN_B = "6'---v 1''- 7' 6'|5'---~ 3'- 2'-|4'---v 6'- 1'' 6'|5'---~ 3'- 5'-|6'---v 3''- 2'' 1''|b7'--- 4'- 2'-|3''--- #5'- 7'-|3''---~ 6''--->";
  const M_LUAN_C = "1''---v 5'- 3'-|2''-- 1'' 7'- 5'-|6'---v 3'- 1'-|4'-- 6' 1''- 6' 5'|3''---v 2''- 1''-|6'-- 1'' 5'- 3'-|2'-- 4' #5'- 7'-|6''---~ #5'--->";

  // 20. 沉淵古鯨 (deepwhale) — B 小調，126 BPM，深淵滅頂巨獸狂壓
  const M_WHALE_A = "6,--- 1- 3-|6,--- 2- 1-|4,--- 6,- 4,-|3,--- #5,- 7,-|6,--- 3- 4-|b7,--- 2- 4-|3--- #5- 7-|6--- #5---";
  const M_WHALE_B = "6--v 1'- 3'- 2'|6-- 3- 6--|4'--v 2'- 1'- 6|3'-- #5- 7--|6'--v 4'- 3'- 1'|b7-- 2'- 4'--|3'-- #5'- 7'--|6'---~ #5'--->";
  const M_WHALE_C = "6'---v 3'- 1'-|4'--- 2'- 6-|b7'--- 4'- 2'-|3'--- #5'- 7'-|6'-- 4' 3'- 1'-|b7'-- 4' 2'- 4'-|3'-- #5' 7'- 3''-|6''--- #5'--->";

  // 21. 無相鏡主 (wuxiang) — F# 小調，144 BPM，高維虛無神異冷冽爆發
  const M_WUX_A = "6'- 0 3'/ 2'/ 1'- 6-|#4'- 0 3'/ 2'/ 1'- 7-|6'- 0 4'/ 3'/ 2'- 1'-|3'- 0 #5'/ 7'/ 3''- 7'-|6''- 0 5'/ 3'/ 2'- 1'-|b7'- 0 4'/ 2'/ b7- 4'-|3''- 0 #5'/ 7'/ 3''- 7'-|6''--- #5'--->";
  const M_WUX_B = "6'/ 3'/ 1'/ 6/ 6'/ 3'/ 1'/ 6/ #4'- 3'-|7'/ 3'/ #5/ 7/ 7'/ 3'/ #5/ 7/ 3''- 7'-|6'/ 4'/ 2'/ 6/ 6'/ 4'/ 2'/ 6/ 4'- 2'-|b7'/ 4'/ 2'/ b7/ b7'/ 4'/ 2'/ b7/ 4'- 2'-|6''/ 3''/ 1''/ 6'/ 6''/ 3''/ 1''/ 6'/ 5''- 3''-|4''/ 2''/ 6'/ 4'/ 3''/ 7'/ #5'/ 3'/ 7'- 3''-|6''--- #4''- 3''-|#5'--- 7'--->";
  const M_WUX_C = "6''---v 3''- 1''-|#4''---~ 3''- 2''-|4''---v 2''- b7'-|3''--- #5''- 7'-|6''-- 3'' 1''- 6'-|4''-- 2'' b7'- 4'-|3''-- #5'' 7'- 3''-|6''--- #5'--->";

  // 22. 雷閣舊主 (bellsoul) — G 小調，156 BPM，天劫雷罰萬鼓轟頂
  const M_LEI_A = "6' 6'/ 6'/ 3'- 5'- 6'-|4' 4'/ 4'/ 2'- 1'- 6-|3' 3'/ 3'/ #5'- 7'- 3''-|6''--- 3''- 1''-|b7' b7'/ b7'/ 4'- 2'- 4'-|6' 6'/ 6'/ 3'- 1'- 6-|3'' 3''/ #5'/ 7'- 3''- 7'-|6''---~ #5'--->";
  const M_LEI_B = "6/ 3'/ 6'/ 3'/ 5'/ 3'/ 6'/ 3'/ 6'- 3'-|4/ 2'/ 4'/ 2'/ 6'/ 2'/ 4'/ 2'/ 4'- 2'-|3/ 7/ 3'/ 7/ #5'/ 7/ 3'/ 7/ 3'- 7-|6/ 3'/ 6'/ 3'/ 1''/ 3'/ 7'/ 3'/ 6'- 3'-|b7/ 4'/ b7'/ 4'/ 2''/ 4'/ b7'/ 4'/ 4'- 2'-|3'/ #5'/ 7'/ 3''/ #5''/ 3''/ 7'/ #5'/ 3''- 7'-|6''--- 5''- 3''-|#5'---~ 7'--->";
  const M_LEI_C = "6''---v 3''- 5''-|6''---~ 1'''- 7''-|4''---v 6''- 4'' 2''|3''--- #5''- 7'-|6''-- 5'' 3''- 1''-|b7''-- 4'' 2''- 4'-|3''-- #5'' 7'- 3''-|6''---~ #5'--->";

  // 23. 砂衛・昨日 (shazuo) — D 小調，148 BPM，時砂逆捲宿命困局
  const M_ZUO_A = "3'--v 2' 1'- 6-|1'-- 2' 3'---|4'--v 3' 2'- 1'-|3'-- #5' 7'---|6'--v 5' 3'- 2' 1'|4'-- 2' 1'- 6-|b7-- 2' 4'- 2'-|3'-- #5' 7'--->";
  const M_ZUO_B = "1'/ 2'/ 3'/ 6'/ 3'/ 2'/ 1'/ 6/ 3'- 1'-|6/ 1'/ 2'/ 3'/ 2'/ 1'/ 6/ 3/ 6- 3-|4'/ 3'/ 2'/ 1'/ 6/ 1'/ 2'/ 4'/ 6'- 4'-|3'/ 2'/ 1'/ 7/ #5/ 7/ 1'/ 3'/ 7'- #5'-|6'/ 5'/ 3'/ 2'/ 1'/ 2'/ 3'/ 5'/ 6'- 3'-|4'/ 2'/ b7/ 2'/ 4'/ 2'/ b7/ 4/ b7'- 4'-|3'/ #5'/ 7'/ 3''/ 7'/ #5'/ 3'/ 7/ 3''- #5'-|6''---~ 3''--->";
  const M_ZUO_C = "6'---v 3'- 2' 1'|4'---~ 2'- 6-|3'---v #5'- 7'-|6'-- 3' 1'- 6-|b7'--- 4'- 2'-|3''--- #5'- 7'-|6''-- 3'' 2''- 1''-|7'--- #5'--->";

  // 24. 砂衛・此刻 (shaci) — F 小調，140 BPM，時間絞殺死刑鐘擺
  const M_CI_A = "6'- 0- 6'- 3'-|6'- 0- 4'- 2'-|3'- 0- #5'- 7'-|6'- 0- 1''- 7'-|4'- 0- 6'- 4'-|b7'- 0- 4'- 2'-|3''- 0- #5'- 7'-|6''--- #5'--->";
  const M_CI_B = "6'/ 0/ 6'/ 0/ 3'/ 2'/ 1'/ 6/ 6'- 3'-|4'/ 0/ 4'/ 0/ 2'/ 1'/ 6/ 4/ 4'- 2'-|3'/ 0/ 3'/ 0/ #5'/ 7'/ 3''/ 7'/ #5'- 7'-|6'/ 0/ 6'/ 0/ 1''/ 7'/ 6'/ 3'/ 6'- 3'-|b7'/ 0/ b7'/ 0/ 4'/ 2'/ b7/ 4/ 4'- 2'-|3''/ 0/ 3''/ 0/ #5''/ 3''/ 7'/ #5'/ 3''- 7'-|6''--- 3''- 1''-|#5'--- 7'--->";
  const M_CI_C = "6''---v 3''- 1''-|4''--- 6''- 4''-|3''--- #5''- 7'-|6''--- 1'''- 7''-|b7''-- 4'' 2''- 4'-|3''-- #5'' 7'- 3''-|6''-- 3'' 1''- 6'-|#5'--- 7'--->";

  // 25. 砂衛・來日 (shalai) — C# 小調，142 BPM，砂海滅頂無盡重壓
  const M_LAI_A = "6--v 1'- 2'- 1'|6-- 3- 6--|4'--v 3'- 2'- 1'|3'-- #5- 7--|6'--v 4'- 2'- 1'|b7-- 4'- 2'--|3'-- #5'- 7'--|6'---~ #5'--->";
  const M_LAI_B = "6/ 1'/ 2'/ 1'/ 6/ 3/ 6/ 1'/ 2'- 1'-|6/ 1'/ 2'/ 1'/ 6/ 3/ 2/ 3/ 6- 3-|4/ 6/ 1'/ 6/ 4/ 1/ 4/ 6/ 2'- 1'-|3/ #5/ 7/ #5/ 3/ 7,/ 3/ #5/ 3'- 7-|6/ 3'/ 4'/ 3'/ 6/ 1'/ 3'/ 4'/ 6'- 4'-|b7/ 2'/ 4'/ 2'/ b7/ 4/ b7/ 2'/ 4'- 2'-|3'/ #5'/ 7'/ #5'/ 3'/ 7/ 3'/ #5'/ 3''- 7'-|6''---~ #5'--->";
  const M_LAI_C = "6'---v 4'- 3' 2'|6'---~ 1''- 7'-|4'---v 6'- 4' 2'|3'--- #5'- 7'-|b7'--- 4'- 2'-|3''--- #5'- 7'-|6''-- 4'' 3''- 1''-|7'--- #5'--->";

  // 26. 司歲 (sisui) — B 小調，156 BPM，千載神罰反抗輪迴終極五樂章（34 小節）
  const M_SISUI_A = "6'---v 3'- 2' 1'|6---~ 1'- 3'-|4'---v 6'- 4' 2'|3'---~ #5'- 7'-|6'--v 1'' 7'- 6' 5'|4'-- 2' b7- 4'-|3'-- #5' 7'- 3''-|6''---~ #5'--->";
  const M_SISUI_B = "6/ 1'/ 3'/ 6'/ 3'/ 1'/ 6/ 3/ 6'- 3'-|4/ 6/ 1'/ 4'/ 1'/ 6/ 4/ 1/ 4'- 2'-|b7/ 2'/ 4'/ b7'/ 4'/ 2'/ b7/ 4/ 4'- 2'-|3/ #5/ 7/ 3'/ #5'/ 3'/ 7/ #5/ 3''- 7'-|6'/ 5'/ 3'/ 2'/ 1'/ 2'/ 3'/ 5'/ 6'- 1''-|4'/ 3'/ 2'/ 1'/ b7/ 1'/ 2'/ 4'/ 4'- 2'-|3'/ #5'/ 7'/ 3''/ #5''- 3''- 7'-|6''---~ 3''--->";
  const M_SISUI_INN = [IM[0], IM[1], IM[2], "3- 2 1 3- #5-", "6---v 1'- 3'-", "4'--- 6'- 4'-", "b7--- 4'- 2'-", "3'-- #5' 7'---~"].join('|');
  const M_SISUI_C = "6''---v 5''- 3''-|4''---~ 2''- 1''-|3''---v #5''- 7'-|6''-- 3'' 1''- 6'-|4''---v 6''- 4'' 2''|b7''--- 4''- 2''-|3''-- #5'' 7'- 3''-|6''---~ #5'--->";

  // 27. 蝕歲龍 (shisuilong) — D 小調⇄F 大調，164 BPM，吞天滅世超越輪迴終極五樂章（34 小節）
  const M_LONG_A = "6'--v 3' 6'- 1'' 7'|6'---~ 4'- 2'-|b7'--v 4' 2'- 4' b7'|3''---~ #5'- 7'-|6'--v 5' 4'- 3' 2'|1'-- 6 4'- 2'-|3''-- #5'' 7'- 3''-|6''-----~ 3''/ 2''/ 1''/ 7'/";
  const M_LONG_B = "6'/ 3'/ 2'/ 1'/ 6/ 1'/ 2'/ 3'/ 6'- 3'-|4'/ 2'/ 1'/ 6/ 4/ 6/ 1'/ 2'/ 4'- 6'-|b7'/ 4'/ 2'/ b7/ 4/ b7/ 2'/ 4'/ b7'- 4'-|3''/ 7'/ #5'/ 3'/ #5/ 3'/ #5'/ 7'/ 3''- #5'-|6''/ 5''/ 3''/ 2''/ 1''/ 2''/ 3''/ 5''/ 6''- 3''-|4''/ 3''/ 2''/ 1''/ b7'/ 1''/ 2''/ 4''/ 4''- 2''-|3''/ #5''/ 7''/ 3''/ #5''- 7'- 3''-|6''---~ #5'--->";
  const M_LONG_HOPE = [IA[0], IA[1], IA[2], IA[3], IA[4], IA[5], "4'-- 6' 1''- 6' 5'", "3''---~ #5'--->"].join('|');
  const M_LONG_C = "6''---v 1'''- 7'' 6''|5''---~ 3''- 2''-|4''---v 6''- 4'' 2''|3''--- #5''- 7'-|b7''---v 4''- 2''-|6''--- 3''- 1''-|3''-- #5'' 7'- 3''-|6''---~ #5'--->";

  Object.assign(SYN_TRACKS, {
    // 1. 熔岩石魔
    b_lavagolem: { bpm: 152, do: 64, close: 1, wet: 0.14, gain: 0.9, fx: [['thunder', 2, 0.45]], S: [
      { ch: '613 3#57', hit: ['gong', 'taiko'],
        m: [['braam', 0.9, 0, "6-------|3--- #5---"], ['suona', 0.65, 0, "6--- 3'- 1'-|3'-- #5' 7'---"]],
        a: [['darkChoir', 0.78, 0, 'x---------------', 'c'], ['ruan', 0.9, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X---X---X---X---|X-X-X-X-xxxxxxxx', luo: 'x---------------|--------x---x---' } },
      { ch: '613 613 461 3#57 613 461 b724 3#57', hit: ['luo', 'cymbal'],
        m: [['suona', 0.68, 0, M_LAVA_A], ['horn', 0.62, -1, M_LAVA_A]],
        a: [['braam', 0.65, 0, '0---------------|----------------', 'b'], ['stacc', 0.55, 0, '0-000-000-000-00'], ['pipa', 0.42, 1, 'x--x--x--x--x-x-', 's'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', paigu: '--o---o---o---oo' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx', nao: '----x---x-x-xxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['cymbal'],
        m: [['pipa', 0.88, 0, M_LAVA_B], ['braam', 0.72, 0, "6-------|6-------|4-------|3-------|6-------|b7-------|3--- #5---|7--- 3'---"]],
        a: [['darkChoir', 0.85, 0, 'x---------------', 'c'], ['huqin', 0.5, 0, 'x---------------', 'c'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-o-x-o-x-o-x-oo', nao: '----x-------x---', anvil: '--------x-------' },
        f: { taiko: 'xxxxxxxxxxxxxxxx', luo: 'x---x---x---x---' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'cymbal'],
        m: [['suona', 0.7, 0, M_LAVA_C], ['erhu', 0.58, 0, M_LAVA_C], ['horn', 0.68, -1, M_LAVA_C]],
        a: [['darkChoir', 0.92, 0, 'x---------------', 'c'], ['braam', 0.75, 0, '0-------0-------', 'b'], ['stacc', 0.52, 0, '0-000-000-000-00'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', paigu: 'o-x-o-x-o-x-o-xx', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 2. 殭屍王
    b_zombieking: { bpm: 142, do: 65, close: 1, wet: 0.22, gain: 0.9, fx: [['wind', 3, 0.55], ['creak', 3, 0.45]], S: [
      { ch: '613 3#57', hit: ['gong', 'taiko'],
        m: [['erhu', 0.88, 0, "6'--v #5' 6'- 1''-|3'- #5'- 7'--->"], ['braam', 0.85, 0, "6-------|3-------"]],
        a: [['darkChoir', 0.85, 0, 'x---------------', 'c'], ['sub', 0.8, 0, '0---------------', 'b']],
        d: { taiko: 'X-------X-------|X---X---xxxxxxxx', wood: 'x-x-o-x-x-x-o-xx', bangzi: '--o---o---o---oo' } },
      { ch: '613 3#57 61#4 3#57 613 b724 3#57 613', hit: ['luo'],
        m: [['erhu', 0.86, 0, M_ZOMB_A], ['xiao', 0.52, 1, M_ZOMB_A]],
        a: [['darkChoir', 0.78, 0, 'x---------------', 'c'], ['stacc', 0.48, 0, '0-000-000-000-00'], ['ruan', 0.88, 0, '0---0-0-0---0-0-', 'b']],
        d: { taiko: 'X-----x-X-----x-', wood: 'x-o-x-o-x-o-x-o-', bangzi: '----x-------x---', tanggu: 'x---x---x---x---' },
        f: { taiko: 'X---X---xxxxxxxx', luo: '--------x---x---' } },
      { ch: '613 613 461 3#57 613 b724 3#57 613', hit: ['gong'],
        m: [['matouqin', 0.88, 1, M_ZOMB_B], ['bianzhong', 0.55, 0, "6,-------|6,-------|4,-------|3,-------|6,-------|b7,-------|3,-------|6,-------"]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.7, 0, '0---------------|----------------', 'b'], ['ruan', 0.88, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', wood: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', paigu: '--o---o---o---oo' },
        f: { taiko: 'x-x-x-x-xxxxxxxx', bangu: 'xxxxxxxxxxxxxxxx' } },
      { ch: '613 b724 3#57 613 461 3#57 613 3#57', hit: ['gong', 'cymbal'],
        m: [['erhu', 0.84, 0, M_ZOMB_C], ['matouqin', 0.72, 1, M_ZOMB_C], ['horn', 0.6, -1, M_ZOMB_C]],
        a: [['darkChoir', 0.94, 0, 'x---------------', 'c'], ['braam', 0.75, 0, '0-------0-------', 'b'], ['stacc', 0.5, 0, '0-000-000-000-00'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', wood: 'x-o-x-o-x-o-x-oo', nao: '----x-------x---', luo: 'x---------------|----------------' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 3. 玄尾妖狐
    b_blackfox: { bpm: 152, do: 68, close: 1, wet: 0.18, gain: 0.88, fx: [['chime', 8, 0.55]], S: [
      { ch: '613 3#57', hit: ['cymbal', 'blade'],
        m: [['dizi', 0.82, 0, "6'/ 1''/ 3''/ 2''/ 1'' 6' 7'-^ 6'-|3''-- #5'' 7''--->"], ['yunluo', 0.5, 1, "6'- 3'- 1'- 6-|#5'- 7'- 3''---"]],
        a: [['choir', 0.72, 0, 'x---------------', 'c'], ['ruan', 0.85, 0, '0--0--0-0--0--0-', 'b']],
        d: { frame: 'X--x--x-X--x--x-', taiko: 'X-------X---xxxx', bangu: 'o-o-x-o-o-o-xxxx' } },
      { ch: '613 613 461 3#57 613 461 3#57 613', hit: ['luo'],
        m: [['dizi', 0.82, 0, M_FOX_A], ['pipa', 0.6, -1, M_FOX_A]],
        a: [['zheng', 0.42, 1, '0-2-3-2-1-2-3-2-'], ['stacc', 0.46, 0, '0--0--0-0--0--0-'], ['ruan', 0.88, 0, '0--0--0-0-0-1-0-', 'b']],
        d: { frame: 'X--x--x-X--x--x-', taiko: 'X-----x-X-----x-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
        f: { taiko: 'x-x-x-x-xxxxxxxx', sgong: '--------x-x-x-x-' } },
      { ch: '461 246 613 3#57 b724 613 3#57 3#57', hit: ['cymbal'],
        m: [['erhu', 0.86, 0, M_FOX_B], ['yunluo', 0.42, 1, "4'--- 6'---|2'--- 1'---|3'--- 5'---|1'--- #5---|b7'--- 4'---|6'--- 3'---|7--- 3'---|#5'--- 3''---"]],
        a: [['choir', 0.85, 0, 'x---------------', 'c'], ['pipa', 0.45, 1, '0012001200120012'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---', frame: 'x-x-x-x-x-x-x-x-', paigu: '--o---o---o---oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'cymbal'],
        m: [['dizi', 0.78, 0, M_FOX_C], ['erhu', 0.65, -1, M_FOX_C], ['horn', 0.56, -1, M_FOX_C]],
        a: [['choir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.65, 0, '0---------------|----------------', 'b'], ['zheng', 0.45, 1, 'x--x--x--x--x-x-', 's'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', frame: 'X--x--x-X--x-x--', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
        f: { blade: 'x---x---x-------', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 4. 偃甲巨像
    b_colossus: { bpm: 138, do: 63, close: 1, wet: 0.14, gain: 0.9, fx: [['tick', 12, 0.5]], S: [
      { ch: '613 3#57', hit: ['anvil', 'gong'],
        m: [['braam', 0.9, 0, "6--- 6---|3--- #5---"], ['yangqin', 0.78, 0, "6/ 6/ 3'/ 6/ 6/ 6/ 3'/ 6/ 1'- 3'-|3/ 3/ #5'/ 3/ 7/ 7/ 3''/ 7/ #5'- 7'-"]],
        a: [['darkChoir', 0.75, 0, 'x---------------', 'c'], ['ruan', 0.9, 0, '0--0--0-0--0--0-', 'b']],
        d: { anvil: 'x--x--x-x--x--x-', taiko: 'X--X--X-X--X--X-', bangzi: 'x-x-x-x-x-x-x-x-' } },
      { ch: '613 613 461 3#57 613 461 b724 3#57', hit: ['anvil', 'luo'],
        m: [['horn', 0.78, 0, M_COL_A], ['yangqin', 0.66, 1, M_COL_A]],
        a: [['braam', 0.7, 0, '0-----0-0-------', 'b'], ['stacc', 0.52, 0, '0--0--0-0--0--0-'], ['ruan', 0.9, 0, '0--0--0-0--0--0-', 'b']],
        d: { taiko: 'X--X--x-X--X--x-', anvil: '---x-------x----', bangzi: 'x-o-x-o-x-o-x-o-', tanggu: 'x-----x-x-----x-' },
        f: { anvil: 'x-x-x-x-x-x-x-x-', taiko: 'X--X--X-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['anvil', 'cymbal'],
        m: [['yangqin', 0.85, 0, M_COL_B], ['bianzhong', 0.62, 0, "6,-------|6,-------|4,-------|3,-------|6,-------|b7,-------|3,-------|3,--- 3,---"]],
        a: [['darkChoir', 0.82, 0, 'x---------------', 'c'], ['stacc', 0.5, 0, '0-0-0-0-0-0-0-0-'], ['ruan', 0.9, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X---x---X---x---', anvil: 'x-------x---x---', tick: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'anvil'],
        m: [['horn', 0.78, 0, M_COL_C], ['suona', 0.58, 0, M_COL_C], ['yangqin', 0.52, 1, M_COL_C]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.78, 0, '0--0--0-0-------', 'b'], ['stacc', 0.54, 0, '0--0--0-0--0--0-'], ['ruan', 0.92, 0, '0--0--0-0-0-0-0-', 'b']],
        d: { taiko: 'X--X--x-X--X--x-', anvil: 'x--x--x-x--x--x-', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { anvil: 'x-x-x-x-x-x-x-x-', taiko: 'X---X---xxxxxxxx', luo: 'x---x---x-------' } },
    ] },

    // 5. 無名劍魄
    b_swordsoul: { bpm: 150, do: 67, close: 1, wet: 0.2, gain: 0.88, fx: [['shimmer', 6, 0.5], ['wind', 3, 0.45]], S: [
      { ch: '613 3#57', hit: ['blade', 'gong'],
        m: [['erhu', 0.9, 0, "3'--v 2' 1'- 6-|7---~ #5'--->"], ['zheng', 0.78, 0, "6// 1'// 2'// 3'// 6'// 1''// 3''// 6''// 3''--- 0-|0-------"]],
        a: [['choir', 0.76, 0, 'x---------------', 'c'], ['ruan', 0.85, 0, '0-000-000-000-00', 'b']],
        d: { blade: 'x---------------|--------x-------', taiko: 'X-------X-------|X---X---xxxxxxxx' } },
      { ch: '613 572 461 613 461 613 246 3#57', hit: ['blade', 'cymbal'],
        m: [['erhu', 0.92, 0, M_SWD_A], ['xiao', 0.48, 1, M_SWD_A]],
        a: [['zheng', 0.48, 1, '0-1-2-3-2-1-0-2-'], ['huqin', 0.46, 0, 'x---------------', 'c'], ['ruan', 0.88, 0, '0-0-0-0-0-0-1-0-', 'b']],
        d: { taiko: 'X-----x-X-----x-', tanggu: 'x--x--x-x--x--x-', bangu: 'o-o-o-o-o-o-o-oo', nao: '----x-------x---' },
        f: { blade: '--------x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 572 461 3#57 613 b724 3#57 613', hit: ['blade', 'luo'],
        m: [['zheng', 0.88, 0, M_SWD_B], ['erhu', 0.72, -1, "6'-------|5'-------|4'-------|3'--- #5'---|6'-------|b7'-------|3''--- 7'---|6''-------"]],
        a: [['choir', 0.85, 0, 'x---------------', 'c'], ['stacc', 0.52, 0, '0-000-000-000-00'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---', paigu: 'x-o-x-o-x-o-x-oo', blade: 'x---------------|----------------|x---------------|----------------', nao: '----x-------x---' },
        f: { blade: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 572 461 3#57 613 461 246 3#57', hit: ['gong', 'blade'],
        m: [['erhu', 0.92, 0, M_SWD_C], ['horn', 0.62, -1, M_SWD_C], ['zheng', 0.55, 1, M_SWD_C]],
        a: [['choir', 0.92, 0, 'x---------------', 'c'], ['braam', 0.68, 0, '0---------------|----------------', 'b'], ['strings', 0.55, 0, 'x---------------', 'c'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
        f: { blade: 'x---x---x-------', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 6. 天狼星獸
    b_skywolf: { bpm: 168, do: 70, close: 1, wet: 0.16, gain: 0.88, fx: [['chime', 8, 0.45]], S: [
      { ch: '613 3#57', hit: ['gong', 'taiko'],
        m: [['matouqin', 0.9, 1, "6'---v 3'- 1'-|3''---~ #5'--->"], ['pipa', 0.8, 0, "6/ 6/ 1'/ 3'/ 6'/ 3'/ 1'/ 3'/ 6'- 3'-|3/ 3/ #5/ 7/ 3'/ 7/ #5/ 7/ 3'- 7'-"]],
        a: [['darkChoir', 0.72, 0, 'x---------------', 'c'], ['ruan', 0.9, 0, '0-000-000-000-00', 'b']],
        d: { paigu: 'x-x-x-x-x-x-x-x-|xxxxxxxxxxxxxxxx', taiko: 'X---X---X---X---|X-X-X-X-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 613', hit: ['cymbal'],
        m: [['pipa', 0.88, 0, M_WOLF_A], ['matouqin', 0.66, 1, "6'-------|6'--- 5'---|4'-------|3'--- #5'---|6'-------|b7'-------|3''--- 7'---|6''-------"]],
        a: [['stacc', 0.54, 0, '0-000-000-000-00'], ['yunluo', 0.34, 1, '0---2---3---2---'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-o-x-x-x-o-x-xx', bangu: 'o-o-o-o-o-o-o-oo', nao: '----x-------x---' },
        f: { paigu: 'xxxxxxxxxxxxxxxx', taiko: 'X---X---xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['luo'],
        m: [['matouqin', 0.9, 1, M_WOLF_B], ['erhu', 0.72, 0, M_WOLF_B]],
        a: [['choir', 0.84, 0, 'x---------------', 'c'], ['braam', 0.7, 0, '0---------------|----------------', 'b'], ['zheng', 0.44, 1, '0012001200120012'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X---x---X---x---', paigu: 'x-x-x-x-x-x-x-x-', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['gong', 'cymbal'],
        m: [['pipa', 0.82, 0, M_WOLF_C], ['matouqin', 0.78, 1, M_WOLF_C], ['horn', 0.62, -1, M_WOLF_C]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.72, 0, '0-------0-------', 'b'], ['stacc', 0.54, 0, '0-000-000-000-00'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-x-x-x-x-x-x-xx', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 7. 畫戟戰魂
    b_halberdsoul: { bpm: 162, do: 62, close: 1, wet: 0.14, gain: 0.9, fx: [['thunder', 2, 0.4]], S: [
      { ch: '613 3#57', hit: ['gong', 'luo'],
        m: [['suona', 0.78, 0, "6'- 6'/ 6'/ 3''-- 2'' 1''|3''-- #5'' 7''---~"], ['horn', 0.72, -1, "6------- |3--- #5---".replace(' |', '|')]],
        a: [['darkChoir', 0.82, 0, 'x---------------', 'c'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', luo: 'x-------x-------|x---x---x-------' } },
      { ch: '613 613 461 3#57 613 572 b724 3#57', hit: ['luo', 'cymbal'],
        m: [['suona', 0.72, 0, M_HALB_A], ['horn', 0.66, -1, M_HALB_A]],
        a: [['stacc', 0.54, 0, '0-000-000-000-00'], ['pipa', 0.46, 1, 'x-xxx-xxx-xxx-xx', 's'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', tanggu: 'x---x---x---x---', nao: '----x-------x---', bangu: 'o-o-o-o-o-o-o-oo' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['cymbal'],
        m: [['pipa', 0.88, 0, M_HALB_B], ['matouqin', 0.74, 1, "6'-------|6'--- 3'---|4'-------|3'--- #5'---|6'-------|b7'-------|3''--- 7'---|3''-------"]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.72, 0, '0---------------|----------------', 'b'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', paigu: 'x-o-x-o-x-o-x-oo', nao: '----x-------x---', sgong: '----------------|------------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'xxxxxxxxxxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'cymbal'],
        m: [['suona', 0.74, 0, M_HALB_C], ['matouqin', 0.66, 1, M_HALB_C], ['horn', 0.72, -1, M_HALB_C]],
        a: [['darkChoir', 0.94, 0, 'x---------------', 'c'], ['braam', 0.78, 0, '0-------0-------', 'b'], ['stacc', 0.54, 0, '0-000-000-000-00'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', luo: 'x---------------|----------------' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 8. 流霞蛟王
    b_xiadragon: { bpm: 148, do: 69, close: 1, wet: 0.22, gain: 0.88, fx: [['wave', 5, 0.75]], S: [
      { ch: '613 3#57', hit: ['gong', 'cymbal'],
        m: [['zheng', 0.88, 0, "6// 1'// 2'// 3'// 5'// 6'// 1''// 2''// 3''--- 6'-|3''-- #5'' 7''--->"], ['dizi', 0.78, 0, "3'--v 5' 6'- 5' 3'|3''---~ #5'--->"]],
        a: [['choir', 0.8, 0, 'x---------------', 'c'], ['braam', 0.72, 0, '0---------------', 'b']],
        d: { taiko: 'X-------X-------|X---X---xxxxxxxx', luo: 'x---------------|--------x-------' } },
      { ch: '613 572 461 613 461 613 b724 3#57', hit: ['luo'],
        m: [['dizi', 0.84, 0, M_XIA_A], ['horn', 0.62, -1, M_XIA_A]],
        a: [['zheng', 0.52, 1, 'x-------x-------', 's'], ['strings', 0.54, 0, 'x---------------', 'c'], ['ruan', 0.88, 0, '0-0-0-0-0-0-1-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-----x-x---x-x-', nao: '----x-------x---' },
        f: { luo: '--------x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 572 461 3#57 613 b724 3#57 3#57', hit: ['cymbal'],
        m: [['zheng', 0.9, 0, M_XIA_B], ['erhu', 0.76, -1, "3''-------|5'-------|4'-------|3'--- #5'---|6'-------|b7'-------|3''--- 7'---|3''-------"]],
        a: [['choir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.7, 0, '0---------------|----------------', 'b'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-o-x-o-x-o-x-oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 572 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'cymbal'],
        m: [['dizi', 0.8, 0, M_XIA_C], ['erhu', 0.68, -1, M_XIA_C], ['horn', 0.7, -1, M_XIA_C]],
        a: [['choir', 0.94, 0, 'x---------------', 'c'], ['zheng', 0.54, 1, 'x---x---x---x---', 's'], ['braam', 0.72, 0, '0-------0-------', 'b'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', luo: 'x---------------|----------------' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 9. 劍心魔
    b_yandemon: { bpm: 172, do: 60, close: 1, wet: 0.18, gain: 0.9, fx: [['wind', 3, 0.55], ['shimmer', 8, 0.55]], S: [
      { ch: '613 3#57', hit: ['blade', 'gong'],
        m: [['erhu', 0.92, 0, "6'/ 3'/ 2'/ 1'/ 6'-- 3'/ 2'/ 1'-|7/ 1'/ 2'/ 3'/ #5'---~ 7'-"], ['pipa', 0.8, 0, "6'/ 3'/ 2'/ 1'/ 6'--- 3'-|3'/ #5'/ 7'/ 3''/ #5'--- 7'-"]],
        a: [['darkChoir', 0.78, 0, 'x---------------', 'c'], ['ruan', 0.9, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-X-X-X-X-X-X-X-|X-X-X-X-xxxxxxxx', blade: 'x-------x-------|x---x---x-------' } },
      { ch: '613 3#57 246 3#57 613 b724 3#57 613', hit: ['blade', 'cymbal'],
        m: [['erhu', 0.92, 0, M_YAN_A], ['pipa', 0.72, 0, M_YAN_A]],
        a: [['stacc', 0.56, 0, '0-000-000-000-00'], ['huqin', 0.48, -1, 'x---------------', 'c'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X-x-X-x-X-x-X-x-', tanggu: 'x-x-x-x-x-x-x-x-', bangu: 'o-o-o-o-o-o-o-oo', nao: '----x-------x---' },
        f: { blade: 'x---x---x---x---', taiko: 'xxxxxxxxxxxxxxxx' } },
      { ch: '613 572 461 3#57 613 b724 3#57 3#57', hit: ['luo'],
        m: [['erhu', 0.94, 0, M_YAN_B], ['guqin', 0.62, -1, "6-------|5-------|4-------|3--- #5---|6-------|b7-------|3--- 7---|6-------"]],
        a: [['choir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.72, 0, '0---------------|----------------', 'b'], ['pipa', 0.48, 1, '0012001200120012'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-x-X-x-X-x-X-x-', paigu: 'x-x-x-x-x-x-x-x-', blade: 'x---------------|----------------|x---------------|----------------' },
        f: { blade: 'x-x-x-x-x-x-x-x-', taiko: 'X---X---xxxxxxxx' } },
      { ch: '613 3#57 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'blade'],
        m: [['erhu', 0.92, 0, M_YAN_C], ['horn', 0.68, -1, M_YAN_C], ['pipa', 0.6, 0, M_YAN_C]],
        a: [['darkChoir', 0.94, 0, 'x---------------', 'c'], ['braam', 0.76, 0, '0-------0-------', 'b'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['ruan', 0.94, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X-x-X-x-X-x-X-x-', tanggu: 'x-x-x-x-x-x-x-x-', paigu: 'x-o-x-o-x-o-x-xx', nao: '----x-------x---' },
        f: { blade: 'x---x---x---x---', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 10. 玄溟巨鰲
    b_guiao: { bpm: 132, do: 63, close: 1, wet: 0.28, gain: 0.92, fx: [['wave', 6, 0.85], ['thunder', 2, 0.5]], S: [
      { ch: '613 3#57', hit: ['gong', 'taiko'],
        m: [['braam', 0.95, 0, "6-------|3--- #5---"], ['xiao', 0.72, 1, "6'---v 3'- 1'-|3'---~ #5'--->"]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['sub', 0.9, 0, '0---------------', 'b']],
        d: { taiko: 'X-----X---X-----|X--X--X--X--xxxx', luo: 'x---------------|--------x-------' } },
      { ch: '613 613 461 3#57 613 b724 3#57 613', hit: ['gong'],
        m: [['braam', 0.84, 0, M_AO_A], ['xiao', 0.7, 1, M_AO_A]],
        a: [['darkChoir', 0.86, 0, 'x---------------', 'c'], ['stacc', 0.54, 0, '0-1-2-0-1-2-0-2-'], ['sub', 0.92, 0, '0---------------', 'b']],
        d: { taiko: 'X--x--X--x--X-x-', tanggu: 'x-o-x-x-o-x-x-o-', nao: '------x-------x-' },
        f: { luo: 'x-------x---x---', taiko: 'X--X--X-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 613', hit: ['luo'],
        m: [['huqin', 0.82, 0, M_AO_B], ['erhu', 0.72, 0, M_AO_B]],
        a: [['darkChoir', 0.9, 0, 'x---------------', 'c'], ['braam', 0.82, 0, '0---------------|----------------', 'b'], ['ruan', 0.9, 0, '0-1-2-0-1-2-0-1-', 'b']],
        d: { taiko: 'X--x--X--x--X-x-', paigu: 'x-o-x-x-o-x-x-oo', luo: 'x---------------|----------------|x---------------|----------------' },
        f: { taiko: 'x-x-x-x-xxxxxxxx', luo: 'x---x---x---x---' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'cymbal'],
        m: [['horn', 0.82, 0, M_AO_C], ['erhu', 0.78, 0, M_AO_C], ['xiao', 0.58, 1, M_AO_C]],
        a: [['darkChoir', 0.95, 0, 'x---------------', 'c'], ['braam', 0.88, 0, '0-------0-------', 'b'], ['strings', 0.62, 0, 'x---------------', 'c'], ['sub', 0.92, 0, '0---------------', 'b']],
        d: { taiko: 'X--x--X--x--X-x-', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', luo: 'x---------------|----------------' },
        f: { gong: 'x---------------', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 11. 千悔魘
    b_qianhui: { bpm: 146, do: 66, close: 1, wet: 0.28, gain: 0.88, fx: [['crack', 8, 0.65]], S: [
      { ch: '61#4 3#57', hit: ['crack', 'gong'],
        m: [['erhu', 0.9, 0, "6'--v #4' 3'- 1'-|3'- #5'- 7'--->"], ['celesta', 0.65, 1, "6'/ #4'/ 3'/ 1'/ 6'--- 3'-|#5'/ 7'/ 3''/ 7'/ #5'--- 7'-"]],
        a: [['darkChoir', 0.82, 0, 'x---------------', 'c'], ['rev', 0.65, 1, '--------0-------']],
        d: { crack: 'x-------x-------|x---x---x-------', taiko: 'X-------X-------|X---X---xxxxxxxx' } },
      { ch: '61#4 3#57 613 b724 61#4 461 3#57 613', hit: ['crack', 'luo'],
        m: [['erhu', 0.9, 0, M_QIAN_A], ['celesta', 0.48, 1, M_QIAN_A]],
        a: [['rev', 0.56, 1, '--------0-------|------------2---'], ['stacc', 0.52, 0, '0--0-0--0-0-0---'], ['darkChoir', 0.78, 0, 'x---------------', 'c'], ['ruan', 0.88, 0, '0--0-0--0--0-0--', 'b']],
        d: { taiko: 'X----x--X--x----', bangu: 'x-o-x-o-o-x-x-o-', crack: '------------|----x-------x---'.replace('------------|', '----------------|'), nao: '----x-------x---' },
        f: { crack: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '61#4 613 246 3#57 b724 3#57 61#4 3#57', hit: ['cymbal', 'crack'],
        m: [['zheng', 0.84, 0, M_QIAN_B], ['erhu', 0.78, -1, "6'-------|6'--- 4'---|2'-------|3'--- #5'---|b7'-------|3''--- 7'---|6''--- #4''---|#5'-------"]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.72, 0, '0---------------|----------------', 'b'], ['rev', 0.58, 1, '--------0-------'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X--x--x-', paigu: 'x-o-x-o-x-o-x-oo', crack: 'x---------------|----------------|x---------------|----------------' },
        f: { crack: 'x-x-x-x-x-x-x-x-', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 61#4 b724 3#57 61#4 b724 3#57 3#57', hit: ['gong', 'crack'],
        m: [['erhu', 0.92, 0, M_QIAN_C], ['horn', 0.66, -1, M_QIAN_C], ['celesta', 0.46, 1, M_QIAN_C]],
        a: [['darkChoir', 0.94, 0, 'x---------------', 'c'], ['braam', 0.76, 0, '0-------0-------', 'b'], ['stacc', 0.54, 0, '0-000-000-000-00'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { crack: 'x---x---x---x---', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 12. 燼心地龍
    b_emberwyrm: { bpm: 148, do: 61, close: 1, wet: 0.18, gain: 0.92, fx: [['thunder', 4, 0.55]], S: [
      { ch: '613 3#57', hit: ['gong', 'thunder'],
        m: [['braam', 0.96, 0, "6--- 6---|3--- #5---"], ['suona', 0.72, 0, "6'---v 4'- 3'-|3''---~ #5'--->"]],
        a: [['darkChoir', 0.86, 0, 'x---------------', 'c'], ['sub', 0.92, 0, '0-0-----0-0-----', 'b']],
        d: { taiko: 'X-X-----X-X-----|X-X-X-X-xxxxxxxx', luo: 'x---------------|--------x-------' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['luo', 'cymbal'],
        m: [['braam', 0.8, 0, M_WYRM_A], ['suona', 0.68, 0, M_WYRM_A]],
        a: [['darkChoir', 0.82, 0, 'x---------------', 'c'], ['stacc', 0.54, 0, '0-0-000-0-0-000-'], ['sub', 0.9, 0, '0-0-----0-0-----', 'b'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X-X---x-X-X---x-', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', paigu: '--o---o---o---oo' },
        f: { luo: 'x---x---x---x---', taiko: 'X-X-X-X-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['cymbal'],
        m: [['pipa', 0.9, 0, M_WYRM_B], ['horn', 0.72, -1, "6'-------|6'--- 4'---|4'-------|3'--- #5'---|6'-------|b7'-------|3''--- 7'---|6''-------"]],
        a: [['darkChoir', 0.9, 0, 'x---------------', 'c'], ['braam', 0.82, 0, '0-0-----0-0-----', 'b'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-X-x-x-X-X-x-x-', paigu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { thunder: 'x---------------', taiko: 'xxxxxxxxxxxxxxxx', luo: 'x---x---x---x---' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'cymbal'],
        m: [['suona', 0.74, 0, M_WYRM_C], ['erhu', 0.66, 0, M_WYRM_C], ['horn', 0.74, -1, M_WYRM_C]],
        a: [['darkChoir', 0.96, 0, 'x---------------', 'c'], ['braam', 0.88, 0, '0-0-----0-0-----', 'b'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X-X---x-X-X---x-|X-X-x-x-X-X-x-xx', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 13. 冥河擺渡人
    b_ferrylord: { bpm: 134, do: 64, close: 1, wet: 0.28, gain: 0.9, fx: [['wave', 4, 0.65], ['wind', 3, 0.5]], S: [
      { ch: '613 3#57', hit: ['gong', 'taiko'],
        m: [['bianzhong', 0.85, 0, "6,-------|3,-------"], ['erhu', 0.86, 0, "6'---v 1''- 7' 6'|3''---~ #5'--->"]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.8, 0, '0---------------', 'b']],
        d: { wood: 'x---o---x---o---|x-x-x-x-x-x-x-x-', taiko: 'X-------X-------|X---X---xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 461 b724 3#57', hit: ['luo'],
        m: [['erhu', 0.9, 0, M_FERRY_A], ['xiao', 0.62, 1, M_FERRY_A]],
        a: [['bianzhong', 0.48, 0, '0---------------|----------------'], ['darkChoir', 0.84, 0, 'x---------------', 'c'], ['stacc', 0.48, 0, '0--0--0-0--0--0-'], ['sub', 0.88, 0, '0---------------', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', wood: 'x-o-x-o-x-o-x-o-', tanggu: 'x-----x-x-----x-', nao: '----x-------x---' },
        f: { luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
      { ch: '613 461 3#57 613 461 3#57 613 3#57', hit: ['cymbal'],
        m: [['xiao', 0.74, 1, M_FERRY_B], ['matouqin', 0.8, 1, M_FERRY_B]],
        a: [['darkChoir', 0.9, 0, 'x---------------', 'c'], ['braam', 0.78, 0, '0---------------|----------------', 'b'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---', wood: 'x-x-x-x-x-x-x-x-', paigu: '--o---o---o---oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['gong', 'cymbal'],
        m: [['erhu', 0.9, 0, M_FERRY_C], ['horn', 0.7, -1, M_FERRY_C], ['bianzhong', 0.56, 0, "6,-------|4,-------|3,-------|6,-------|b7,-------|3,-------|6,-------|3,-------"]],
        a: [['darkChoir', 0.96, 0, 'x---------------', 'c'], ['braam', 0.82, 0, '0-------0-------', 'b'], ['strings', 0.58, 0, 'x---------------', 'c'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', wood: 'x-x-x-x-x-x-x-xx', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { gong: 'x---------------', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 14. 玄霜木后
    b_frostfox: { bpm: 154, do: 71, close: 1, wet: 0.22, gain: 0.88, fx: [['wind', 3, 0.5], ['chime', 8, 0.5]], S: [
      { ch: '613 3#57', hit: ['cymbal', 'crack'],
        m: [['yangqin', 0.88, 0, "6'/ 1''/ 3''/ 5''/ 6''- 3''- 1''-|3''/ #5''/ 7''/ 3''/ #5'--- 7'-"], ['dizi', 0.8, 0, "6'--v 5' 3'- 1'-|3''---~ #5'--->"]],
        a: [['choir', 0.8, 0, 'x---------------', 'c'], ['ruan', 0.88, 0, '0-000-000-000-00', 'b']],
        d: { tanggu: 'x-x-x-x-x-x-x-x-|xxxxxxxxxxxxxxxx', taiko: 'X-------X-------|X---X---xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 461 3#57 613', hit: ['luo'],
        m: [['dizi', 0.84, 0, M_FROST_A], ['celesta', 0.45, 1, M_FROST_A]],
        a: [['yangqin', 0.48, 1, '0-1-2-3-4-3-2-1-'], ['stacc', 0.5, 0, '0-000-000-000-00'], ['choir', 0.72, 0, 'x---------------', 'c'], ['ruan', 0.88, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---', tanggu: 'x-x-x-x-x-x-x-x-', bangu: 'o-o-o-o-o-o-o-oo', nao: '----x-------x---' },
        f: { taiko: 'x-x-x-x-xxxxxxxx', crack: '--------x---x---' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['cymbal'],
        m: [['yangqin', 0.88, 0, M_FROST_B], ['erhu', 0.78, -1, "6'-------|4'-------|3'--- #5'---|6'-------|b7'-------|3''--- 7'---|6''-------|#5'-------"]],
        a: [['choir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.68, 0, '0---------------|----------------', 'b'], ['zheng', 0.44, 1, 'x---x---x---x---', 's'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', tanggu: 'x-x-x-x-x-x-x-x-', paigu: '--o---o---o---oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['gong', 'cymbal'],
        m: [['dizi', 0.82, 0, M_FROST_C], ['erhu', 0.7, -1, M_FROST_C], ['horn', 0.64, -1, M_FROST_C]],
        a: [['choir', 0.94, 0, 'x---------------', 'c'], ['yangqin', 0.48, 1, '0012001200120012'], ['braam', 0.72, 0, '0-------0-------', 'b'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
        f: { crack: 'x---x---x-------', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 15. 萬機天樞
    b_tianshu: { bpm: 154, do: 65, close: 1, wet: 0.16, gain: 0.9, fx: [['tick', 16, 0.55]], S: [
      { ch: '613 3#57', hit: ['anvil', 'gong'],
        m: [['bianzhong', 0.82, 0, "6,-------|3,--- #5,---"], ['yangqin', 0.82, 0, "6/ 1'/ 3'/ 6/ 2'/ 3'/ 1'/ 6/ 3'- 2'-|3/ #5/ 7/ 3/ 3'/ 7/ #5/ 3/ 3'- 7'-"]],
        a: [['darkChoir', 0.8, 0, 'x---------------', 'c'], ['braam', 0.84, 0, '0---------------', 'b']],
        d: { anvil: 'x--x--x-x--x--x-', tick: 'xxxxxxxxxxxxxxxx', taiko: 'X---X---X---X---|X-X-X-X-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['anvil', 'luo'],
        m: [['yangqin', 0.86, 0, M_TIAN_A], ['pipa', 0.62, -1, M_TIAN_A]],
        a: [['braam', 0.72, 0, '0-----0-0-------', 'b'], ['stacc', 0.54, 0, '0-0-0-0-0-0-0-0-'], ['ruan', 0.9, 0, '0--0--0-0--0--0-', 'b']],
        d: { taiko: 'X--X--x-X--X--x-', anvil: 'x-------x---x---', tick: 'x-x-x-x-x-x-x-x-', bangzi: '--o---o---o---oo' },
        f: { anvil: 'x-x-x-x-x-x-x-x-', taiko: 'X--X--X-xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 613 3#57 3#57', hit: ['gong'],
        m: [['horn', 0.82, 0, M_TIAN_B], ['erhu', 0.76, 0, M_TIAN_B], ['bianzhong', 0.58, 0, "6,-------|4,-------|3,-------|6,-------|b7,-------|6,-------|3,-------|3,-------"]],
        a: [['choir', 0.9, 0, 'x---------------', 'c'], ['yangqin', 0.44, 1, '0012001200120012'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---', paigu: 'x-o-x-o-x-o-x-oo', tick: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['gong', 'anvil'],
        m: [['horn', 0.78, 0, M_TIAN_C], ['yangqin', 0.68, 1, M_TIAN_C], ['suona', 0.58, 0, M_TIAN_C]],
        a: [['darkChoir', 0.92, 0, 'x---------------', 'c'], ['braam', 0.8, 0, '0-------0-------', 'b'], ['stacc', 0.54, 0, '0--0--0-0--0--0-'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--X--x-X--X--x-', anvil: 'x--x--x-x--x--x-', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { anvil: 'x-x-x-x-x-x-x-x-', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 16. 天劍遺鋒
    b_skyblade: { bpm: 166, do: 68, close: 1, wet: 0.18, gain: 0.9, fx: [['shimmer', 10, 0.55]], S: [
      { ch: '613 3#57', hit: ['blade', 'gong'],
        m: [['zheng', 0.88, 0, "6'/ 6'/ 5'/ 3'/ 6'-- 3'/ 2'/ 1'-|3'/ 3'/ #5'/ 7'/ 3''---~ 7'-"], ['erhu', 0.82, 0, "6'---v 3'- 1'-|3''---~ #5'--->"]],
        a: [['choir', 0.82, 0, 'x---------------', 'c'], ['ruan', 0.9, 0, '0-000-000-000-00', 'b']],
        d: { blade: 'x---x---x---x---|x-x-x-x-x-x-x-x-', taiko: 'X---X---X---X---|X-X-X-X-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 613', hit: ['blade', 'cymbal'],
        m: [['zheng', 0.88, 0, M_SKYB_A], ['pipa', 0.72, 0, M_SKYB_A]],
        a: [['stacc', 0.56, 0, '0-000-000-000-00'], ['braam', 0.68, 0, '0---------------|----------------', 'b'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-x-x-x-x-x-x-x-', blade: 'x---------------|--------x-------', nao: '----x-------x---' },
        f: { blade: 'x-x-x-x-x-x-x-x-', taiko: 'xxxxxxxxxxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['luo'],
        m: [['erhu', 0.92, 0, M_SKYB_B], ['horn', 0.72, -1, M_SKYB_B]],
        a: [['choir', 0.9, 0, 'x---------------', 'c'], ['zheng', 0.48, 1, '0012001200120012'], ['braam', 0.76, 0, '0-------0-------', 'b'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X---x---X---x---', tanggu: 'x-x-x-x-x-x-x-x-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['gong', 'blade'],
        m: [['zheng', 0.82, 0, M_SKYB_C], ['erhu', 0.8, 0, M_SKYB_C], ['suona', 0.6, 0, M_SKYB_C]],
        a: [['choir', 0.95, 0, 'x---------------', 'c'], ['braam', 0.8, 0, '0-------0-------', 'b'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['ruan', 0.94, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-x-x-x-x-x-x-xx', blade: 'x-------x-------|----------------', nao: '----x-------x---' },
        f: { blade: 'x---x---x---x---', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 17. 隕星天狗
    b_meteorhound: { bpm: 168, do: 67, close: 1, wet: 0.18, gain: 0.92, fx: [['thunder', 5, 0.65]], S: [
      { ch: '61#4 3#57', hit: ['thunder', 'gong'],
        m: [['suona', 0.8, 0, "6' 6'/ #4'/ 6'- 1''- b7'-|3''---~ #5'--->"], ['braam', 0.95, 0, "6--- #4---|3--- #5---"]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-X-X-X-X-X-X-X-|X-X-X-X-xxxxxxxx', luo: 'x-------x-------|x---x---x-------' } },
      { ch: '61#4 61#4 b724 3#57 61#4 b724 3#57 3#57', hit: ['luo', 'cymbal'],
        m: [['suona', 0.76, 0, M_MET_A], ['matouqin', 0.72, 1, M_MET_A]],
        a: [['braam', 0.8, 0, '0-------0-------', 'b'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['yunluo', 0.36, 1, '0-2-3-2-1-2-3-2-'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', thunder: 'x---------------|----------------|----------------|----------------' },
        f: { luo: 'x---x---x---x---', taiko: 'xxxxxxxxxxxxxxxx' } },
      { ch: '61#4 b724 3#57 61#4 b724 3#57 61#4 3#57', hit: ['cymbal'],
        m: [['pipa', 0.9, 0, M_MET_B], ['erhu', 0.78, 0, "6'--- #4'---|b7'--- 4'---|3''--- 7'---|6'--- #4'---|4'--- b7'---|3''--- #5'---|6''--- #4''---|#5'-------"]],
        a: [['darkChoir', 0.92, 0, 'x---------------', 'c'], ['braam', 0.82, 0, '0---------------|----------------', 'b'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-x-X-x-X-x-X-x-', paigu: 'x-x-x-x-x-x-x-xx', nao: '----x-------x---' },
        f: { thunder: 'x---------------', taiko: 'X---X---xxxxxxxx', luo: 'x---x---x---x---' } },
      { ch: '61#4 b724 3#57 613 b724 3#57 613 3#57', hit: ['gong', 'thunder'],
        m: [['suona', 0.76, 0, M_MET_C], ['matouqin', 0.74, 1, M_MET_C], ['horn', 0.72, -1, M_MET_C]],
        a: [['darkChoir', 0.96, 0, 'x---------------', 'c'], ['braam', 0.88, 0, '0-------0-------', 'b'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['ruan', 0.94, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X-x-X-x-X-x-X-x-', tanggu: 'x-x-x-x-x-x-x-x-', paigu: 'x-x-x-x-x-x-x-xx', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 18. 破陣鬼將
    b_wargeneral: { bpm: 158, do: 63, close: 1, wet: 0.16, gain: 0.92, fx: [['thunder', 2, 0.45]], S: [
      { ch: '613 3#57', hit: ['gong', 'luo'],
        m: [['horn', 0.84, 0, "6 6/ 6/ 6 1' 3'- 2'-|3'-- #5' 7'---~"], ['braam', 0.92, 0, "6-------|3--- #5---"]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', tanggu: 'x-x-x-x-x-x-x-x-|xxxxxxxxxxxxxxxx', luo: 'x-------x-------|x---x---x-------' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['luo', 'cymbal'],
        m: [['matouqin', 0.88, 1, M_WAR_A], ['suona', 0.68, 0, M_WAR_A]],
        a: [['darkChoir', 0.84, 0, 'x---------------', 'c'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', tanggu: 'x-x-x-x-x-x-x-x-', paigu: '--x---x---x---xx', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'xxxxxxxxxxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['gong'],
        m: [['erhu', 0.88, 0, M_WAR_B], ['horn', 0.78, -1, M_WAR_B]],
        a: [['darkChoir', 0.92, 0, 'x---------------', 'c'], ['braam', 0.84, 0, '0-------0-------', 'b'], ['pipa', 0.46, 1, 'x-xxx-xxx-xxx-xx', 's'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', paigu: 'x-x-x-x-x-x-x-x-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'cymbal'],
        m: [['suona', 0.76, 0, M_WAR_C], ['matouqin', 0.74, 1, M_WAR_C], ['horn', 0.74, -1, M_WAR_C]],
        a: [['darkChoir', 0.96, 0, 'x---------------', 'c'], ['braam', 0.88, 0, '0-------0-------', 'b'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['ruan', 0.94, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', tanggu: 'x-x-x-x-x-x-x-x-', paigu: 'x-x-x-x-x-x-x-xx', nao: '----x-------x---', luo: 'x---------------|----------------' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 19. 九霄鸞鳥
    b_luanbird: { bpm: 158, do: 60, close: 1, wet: 0.2, gain: 0.9, fx: [['chime', 8, 0.5]], S: [
      { ch: '135 3#57', hit: ['gong', 'cymbal'],
        m: [['pipa', 0.92, 0, "1''/ 5'/ 3'/ 5'/ 1''-- 6'/ 5'/ 3'-|3''/ 7'/ #5'/ 7'/ 3''---~ 7'-"], ['bianzhong', 0.68, 0, "1-------|3-------"]],
        a: [['choir', 0.86, 0, 'x---------------', 'c'], ['zheng', 0.52, 1, 'x---x---x---x---', 's'], ['ruan', 0.9, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X---X---X---X---|X-X-X-X-xxxxxxxx', luo: 'x---------------|--------x-------' } },
      { ch: '135 572 613 3#57 461 135 246 3#57', hit: ['luo', 'cymbal'],
        m: [['pipa', 0.92, 0, M_LUAN_A], ['dizi', 0.76, 0, M_LUAN_A]],
        a: [['choir', 0.84, 0, 'x---------------', 'c'], ['zheng', 0.48, 1, 'x-------x-------', 's'], ['stacc', 0.52, 0, '0-000-000-000-00'], ['ruan', 0.9, 0, '0-0-0-0-0-0-1-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', paigu: '--o---o---o---oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 572 461 572 613 b724 3#57 3#57', hit: ['gong'],
        m: [['erhu', 0.9, 0, M_LUAN_B], ['dizi', 0.72, 0, M_LUAN_B], ['horn', 0.72, -1, M_LUAN_B]],
        a: [['choir', 0.92, 0, 'x---------------', 'c'], ['braam', 0.76, 0, '0---------------|----------------', 'b'], ['bianzhong', 0.48, 0, '0---------------|----------------'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', tanggu: 'x-x-x-x-x-x-x-x-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '135 572 613 461 3#57 613 246 3#57', hit: ['gong', 'cymbal'],
        m: [['pipa', 0.86, 0, M_LUAN_C], ['dizi', 0.8, 0, M_LUAN_C], ['horn', 0.76, -1, M_LUAN_C], ['suona', 0.54, 0, M_LUAN_C]],
        a: [['choir', 0.96, 0, 'x---------------', 'c'], ['zheng', 0.52, 1, 'x---x---x---x---', 's'], ['braam', 0.76, 0, '0-------0-------', 'b'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', paigu: 'x-o-x-o-x-o-x-xx', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 20. 沉淵古鯨
    b_deepwhale: { bpm: 126, do: 62, close: 1, wet: 0.34, gain: 0.94, fx: [['whale', 5, 0.85], ['wave', 4, 0.7]], S: [
      { ch: '613 3#57', hit: ['gong', 'whale'],
        m: [['braam', 0.98, 0, "6,-------|3,--- #5,---"], ['xiao', 0.76, 1, "6'---v 3'- 1'-|3'---~ #5'--->"]],
        a: [['darkChoir', 0.92, 0, 'x---------------', 'c'], ['sub', 0.96, 0, '0---------------', 'b']],
        d: { taiko: 'X-------X-------|X---X---xxxxxxxx', luo: 'x---------------|--------x-------' } },
      { ch: '613 613 461 3#57 613 b724 3#57 613', hit: ['gong'],
        m: [['braam', 0.9, 0, M_WHALE_A], ['xiao', 0.72, 1, M_WHALE_A]],
        a: [['darkChoir', 0.9, 0, 'x---------------', 'c'], ['strings', 0.62, -1, 'x---------------', 'c'], ['sub', 0.96, 0, '0---------------', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-------x---x---', luo: 'x---------------|----------------|x---------------|----------------' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['luo', 'whale'],
        m: [['matouqin', 0.9, 1, M_WHALE_B], ['erhu', 0.8, 0, M_WHALE_B]],
        a: [['darkChoir', 0.94, 0, 'x---------------', 'c'], ['braam', 0.88, 0, '0-------0-------', 'b'], ['stacc', 0.54, 0, '0-000-000-000-00'], ['sub', 0.94, 0, '0---------------', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-o-x-o-x-o-x-oo', nao: '----x-------x---' },
        f: { gong: 'x---------------', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 461 b724 3#57 613 b724 3#57 3#57', hit: ['gong', 'cymbal'],
        m: [['horn', 0.86, 0, M_WHALE_C], ['erhu', 0.82, 0, M_WHALE_C], ['xiao', 0.62, 1, M_WHALE_C]],
        a: [['darkChoir', 0.98, 0, 'x---------------', 'c'], ['braam', 0.92, 0, '0-------0-------', 'b'], ['strings', 0.65, 0, 'x---------------', 'c'], ['sub', 0.96, 0, '0---------------', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', luo: 'x---------------|----------------' },
        f: { gong: 'x---------------', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 21. 無相鏡主
    b_wuxiang: { bpm: 144, do: 69, close: 1, wet: 0.28, gain: 0.88, fx: [['crack', 6, 0.55], ['chime', 6, 0.45]], S: [
      { ch: '61#4 3#57', hit: ['crack', 'gong'],
        m: [['guqin', 0.92, 0, "6'- 0 3'/ 2'/ 1'- 6-|3'- #5'- 7'--->"], ['celesta', 0.72, 1, "6'- 0- #4'- 3'-|3''- 0- #5'- 7'-"]],
        a: [['choir', 0.82, 0, 'x---------------', 'c'], ['rev', 0.62, 1, '--------0-------']],
        d: { crack: 'x-------x-------|x---x---x-------', taiko: 'X-------X-------|X---X---xxxxxxxx' } },
      { ch: '613 61#4 461 3#57 613 b724 3#57 3#57', hit: ['crack', 'luo'],
        m: [['guqin', 0.88, 0, M_WUX_A], ['celesta', 0.56, 1, M_WUX_A]],
        a: [['stacc', 0.6, 0, '0---0-0-0---0-0-'], ['choir', 0.8, 0, 'x---------------', 'c'], ['rev', 0.52, 1, '------------|----0-----------'.replace('------------|', '----------------|')], ['ruan', 0.88, 0, '0---0-0-0---0-0-', 'b']],
        d: { taiko: 'X---x-x-X---x-x-', tanggu: 'x---x---x---x---', bangzi: '--o---o---o---oo', nao: '----x-------x---' },
        f: { crack: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx' } },
      { ch: '61#4 3#57 461 b724 613 461 61#4 3#57', hit: ['cymbal'],
        m: [['pipa', 0.86, 0, M_WUX_B], ['erhu', 0.82, -1, "6'--- #4'---|7'--- 3''---|6'--- 4'---|b7'--- 4'---|6''--- 5''---|4''--- 3''---|6''--- #4''---|#5'-------"]],
        a: [['choir', 0.9, 0, 'x---------------', 'c'], ['braam', 0.74, 0, '0---------------|----------------', 'b'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-o-x-o-x-o-x-oo', crack: 'x---------------|----------------|x---------------|----------------' },
        f: { crack: 'x-x-x-x-x-x-x-x-', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 61#4 b724 3#57 613 b724 3#57 3#57', hit: ['gong', 'crack'],
        m: [['erhu', 0.88, 0, M_WUX_C], ['horn', 0.72, -1, M_WUX_C], ['celesta', 0.54, 1, M_WUX_C]],
        a: [['choir', 0.94, 0, 'x---------------', 'c'], ['braam', 0.8, 0, '0-------0-------', 'b'], ['stacc', 0.58, 0, '0-000-000-000-00'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { crack: 'x---x---x---x---', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 22. 雷閣舊主
    b_bellsoul: { bpm: 156, do: 70, close: 1, wet: 0.22, gain: 0.92, fx: [['thunder', 5, 0.65]], S: [
      { ch: '613 3#57', hit: ['thunder', 'gong'],
        m: [['bianzhong', 0.88, 0, "6,-------|3,--- #5,---"], ['horn', 0.82, -1, "6' 6'/ 6'/ 3'- 5'- 6'-|3''---~ #5'--->"]],
        a: [['choir', 0.86, 0, 'x---------------', 'c'], ['braam', 0.86, 0, '0---------------', 'b']],
        d: { paigu: 'x-x-x-x-x-x-x-x-|xxxxxxxxxxxxxxxx', taiko: 'X---X---X---X---|X-X-X-X-xxxxxxxx', luo: 'x---------------|--------x-------' } },
      { ch: '613 461 3#57 613 b724 613 3#57 3#57', hit: ['luo', 'cymbal'],
        m: [['horn', 0.78, -1, M_LEI_A], ['erhu', 0.82, 0, M_LEI_A]],
        a: [['bianzhong', 0.52, 0, '0---------------|----------------'], ['stacc', 0.54, 0, '0-000-000-000-00'], ['choir', 0.82, 0, 'x---------------', 'c'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', paigu: 'x-o-x-x-x-o-x-xx', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { thunder: 'x---------------', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['cymbal'],
        m: [['pipa', 0.9, 0, M_LEI_B], ['bianzhong', 0.58, 0, "6,-------|4,-------|3,-------|6,-------|b7,-------|3,-------|6,-------|3,-------"]],
        a: [['darkChoir', 0.9, 0, 'x---------------', 'c'], ['braam', 0.82, 0, '0---------------|----------------', 'b'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', thunder: 'x---------------|----------------|----------------|----------------' },
        f: { luo: 'x---x---x---x---', taiko: 'xxxxxxxxxxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['gong', 'thunder'],
        m: [['erhu', 0.86, 0, M_LEI_C], ['suona', 0.68, 0, M_LEI_C], ['horn', 0.78, -1, M_LEI_C]],
        a: [['choir', 0.95, 0, 'x---------------', 'c'], ['braam', 0.86, 0, '0-------0-------', 'b'], ['bianzhong', 0.52, 0, '0---------------|----------------'], ['ruan', 0.94, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', paigu: 'x-x-x-x-x-x-x-xx', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 23. 砂衛・昨日
    b_shazuo: { bpm: 148, do: 65, close: 1, wet: 0.22, gain: 0.9, fx: [['sand', 6, 0.75]], S: [
      { ch: '613 3#57', hit: ['gong', 'sand'],
        m: [['erhu', 0.9, 0, "3'--v 2' 1'- 6-|3'- #5'- 7'--->"], ['rev', 0.72, 1, "6-------|3-------"]],
        a: [['darkChoir', 0.84, 0, 'x---------------', 'c'], ['braam', 0.8, 0, '0---------------', 'b']],
        d: { taiko: 'X---X---X---X---|X-X-X-X-xxxxxxxx', tick: 'x-x-x-x-x-x-x-x-' } },
      { ch: '613 613 461 3#57 613 461 b724 3#57', hit: ['luo'],
        m: [['erhu', 0.9, 0, M_ZUO_A], ['zheng', 0.64, 0, M_ZUO_A]],
        a: [['rev', 0.56, 1, '--------0-------|------------2---'], ['stacc', 0.52, 0, '0-000-000-000-00'], ['darkChoir', 0.8, 0, 'x---------------', 'c'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', tick: 'o-o-o-o-o-o-o-oo', nao: '----x-------x---' },
        f: { luo: '--------x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 613', hit: ['cymbal'],
        m: [['zheng', 0.88, 0, M_ZUO_B], ['horn', 0.72, -1, "6'-------|6'--- 3'---|4'-------|3'--- #5'---|6'-------|b7'-------|3''--- 7'---|6''-------"]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['braam', 0.78, 0, '0---------------|----------------', 'b'], ['ruan', 0.9, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-o-x-o-x-o-x-oo', tick: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['gong', 'cymbal'],
        m: [['erhu', 0.9, 0, M_ZUO_C], ['horn', 0.74, -1, M_ZUO_C], ['zheng', 0.56, 1, M_ZUO_C]],
        a: [['darkChoir', 0.94, 0, 'x---------------', 'c'], ['braam', 0.82, 0, '0-------0-------', 'b'], ['stacc', 0.54, 0, '0-000-000-000-00'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { sand: 'x---------------', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
    ] },

    // 24. 砂衛・此刻
    b_shaci: { bpm: 140, do: 68, close: 1, wet: 0.24, gain: 0.9, fx: [['sand', 4, 0.55], ['crack', 4, 0.45]], S: [
      { ch: '613 3#57', hit: ['gong', 'tick'],
        m: [['braam', 0.92, 0, "6- 0- 6- 0-|3- 0- #5---"], ['pipa', 0.84, 0, "6'- 0- 6'- 3'-|3''- 0- #5'- 7'-"]],
        a: [['darkChoir', 0.84, 0, 'x---------------', 'c'], ['celesta', 0.46, 1, '0---2---0---2---']],
        d: { tick: 'X---X---X---X---|X-X-X-X-xxxxxxxx', taiko: 'X-------X-------|X---X---xxxxxxxx' } },
      { ch: '613 461 3#57 613 461 b724 3#57 3#57', hit: ['luo'],
        m: [['pipa', 0.86, 0, M_CI_A], ['horn', 0.76, -1, M_CI_A]],
        a: [['stacc', 0.58, 0, '0---0---0---0-0-'], ['darkChoir', 0.82, 0, 'x---------------', 'c'], ['celesta', 0.42, 1, '0-------2-------'], ['ruan', 0.9, 0, '0---0---0-0-0---', 'b']],
        d: { tick: 'X---X---X---X---', taiko: 'X-------X---x---', bangzi: '----x-------x---', nao: '----x-------x---' },
        f: { tick: 'xxxxxxxxxxxxxxxx', taiko: 'X---X---xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['cymbal'],
        m: [['pipa', 0.9, 0, M_CI_B], ['erhu', 0.82, 0, "6'-------|4'-------|3'--- #5'---|6'-------|b7'-------|3''--- 7'---|6''-------|#5'-------"]],
        a: [['darkChoir', 0.9, 0, 'x---------------', 'c'], ['braam', 0.8, 0, '0-------0-------', 'b'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { tick: 'X-x-X-x-X-x-X-x-', taiko: 'X--x--x-X--x--x-', paigu: 'x-o-x-o-x-o-x-oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      { ch: '613 461 3#57 613 b724 3#57 613 3#57', hit: ['gong', 'cymbal'],
        m: [['erhu', 0.88, 0, M_CI_C], ['horn', 0.78, -1, M_CI_C], ['pipa', 0.64, 0, M_CI_C]],
        a: [['darkChoir', 0.94, 0, 'x---------------', 'c'], ['braam', 0.84, 0, '0-------0-------', 'b'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { tick: 'X---X---X---X---|X-x-X-x-X-x-X-xx', taiko: 'X---x---X---x---|X--x--x-X--x-x--', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 25. 砂衛・來日
    b_shalai: { bpm: 142, do: 64, close: 1, wet: 0.24, gain: 0.92, fx: [['sand', 7, 0.85]], S: [
      { ch: '613 3#57', hit: ['gong', 'sand'],
        m: [['braam', 0.94, 0, "6-------|3--- #5---"], ['xiao', 0.76, 1, "6'---v 1''- 2'' 1''|3''---~ #5'--->"]],
        a: [['darkChoir', 0.88, 0, 'x---------------', 'c'], ['sub', 0.92, 0, '0---------------', 'b']],
        d: { taiko: 'X---X---X---X---|X-X-X-X-xxxxxxxx', luo: 'x---------------|--------x-------' } },
      { ch: '613 613 461 3#57 613 b724 3#57 613', hit: ['luo'],
        m: [['xiao', 0.78, 1, M_LAI_A], ['matouqin', 0.82, 1, M_LAI_A]],
        a: [['darkChoir', 0.86, 0, 'x---------------', 'c'], ['braam', 0.76, 0, '0---------------|----------------', 'b'], ['strings', 0.58, -1, 'x---------------', 'c'], ['sub', 0.92, 0, '0---------------', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { sand: 'x---------------', luo: '--------x---x---', taiko: 'X---X---xxxxxxxx' } },
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['cymbal'],
        m: [['huqin', 0.84, 0, M_LAI_B], ['erhu', 0.82, 0, M_LAI_B]],
        a: [['darkChoir', 0.92, 0, 'x---------------', 'c'], ['braam', 0.84, 0, '0-------0-------', 'b'], ['stacc', 0.54, 0, '0-000-000-000-00'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'xxxxxxxxxxxxxxxx' } },
      { ch: '613 613 461 3#57 b724 3#57 613 3#57', hit: ['gong', 'sand'],
        m: [['horn', 0.84, 0, M_LAI_C], ['erhu', 0.82, 0, M_LAI_C], ['xiao', 0.62, 1, M_LAI_C]],
        a: [['darkChoir', 0.96, 0, 'x---------------', 'c'], ['braam', 0.88, 0, '0-------0-------', 'b'], ['strings', 0.62, 0, 'x---------------', 'c'], ['sub', 0.94, 0, '0---------------', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', paigu: 'x-o-x-o-x-o-x-xx', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 26. 司歲（34 小節・五樂章終極宿命史詩）
    b_sisui: { bpm: 156, do: 62, close: 1, wet: 0.22, gain: 0.92, fx: [['sand', 5, 0.55], ['thunder', 2, 0.45]], S: [
      // ① 2 小節千載編鐘炸裂開場
      { ch: '613 3#57', hit: ['gong', 'taiko'],
        m: [['bianzhong', 0.92, 0, "6,-------|3,--- #5,---"], ['horn', 0.86, 0, "6'---v 3'- 1'-|3''---~ #5'--->"], ['braam', 0.92, 0, "6-------|3--- #5---"]],
        a: [['darkChoir', 0.9, 0, 'x---------------', 'c'], ['choir', 0.72, 0, 'x---------------', 'c']],
        d: { tick: 'x-x-x-x-x-x-x-x-|xxxxxxxxxxxxxxxx', taiko: 'X---X---X---X---|X-X-X-X-xxxxxxxx', luo: 'x---------------|--------x-------' } },
      // ② 8 小節：輪迴審判主旋律
      { ch: '613 613 461 3#57 613 b724 3#57 3#57', hit: ['luo', 'cymbal'],
        m: [['erhu', 0.92, 0, M_SISUI_A], ['horn', 0.76, -1, M_SISUI_A], ['guqin', 0.56, -1, "6-------|6-------|4-------|3--- #5---|6-------|b7-------|3--- 7---|6-------"]],
        a: [['choir', 0.88, 0, 'x---------------', 'c'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['braam', 0.76, 0, '0---------------|----------------', 'b'], ['ruan', 0.92, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: 'x-x-x-x-x-x-x-x-', tick: 'o-o-o-o-o-o-o-oo', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      // ③ 8 小節：期滿翻轉・時砂狂飆
      { ch: '613 461 b724 3#57 613 b724 3#57 3#57', hit: ['cymbal'],
        m: [['pipa', 0.9, 0, M_SISUI_B], ['bianzhong', 0.62, 0, "6,-------|4,-------|b7,-------|3,-------|6,-------|b7,-------|3,-------|3,-------"]],
        a: [['darkChoir', 0.92, 0, 'x---------------', 'c'], ['braam', 0.84, 0, '0-------0-------', 'b'], ['strings', 0.6, 0, 'x---------------', 'c'], ['ruan', 0.92, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X--x--x-X--x--x-', paigu: 'x-x-x-x-x-x-x-x-', tick: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'xxxxxxxxxxxxxxxx', crack: '--------------x-' } },
      // ④ 8 小節：千輪殘憶・客棧小調悲壯對決（不停鼓，維持高張力絕望感！）
      { ch: '613 613 613 3#57 613 461 b724 3#57', hit: ['gong'],
        m: [['erhu', 0.92, 0, M_SISUI_INN], ['xiao', 0.62, 1, M_SISUI_INN], ['horn', 0.7, -1, "||||6--- 1'- 3'-|4'--- 6'- 4'-|b7--- 4'- 2'-|3'-- #5' 7'---"]],
        a: [['darkChoir', 0.9, 0, 'x---------------', 'c'], ['choir', 0.78, 0, 'x---------------', 'c'], ['guqin', 0.56, -1, '0-------1-------'], ['sub', 0.9, 0, '0---------------', 'b']],
        d: { tick: 'x---x---x---x---|x-x-x-x-x-x-x-x-', taiko: 'X-------X-------|X---x---X---x---|X--x--x-X--x--x-|X-x-X-x-xxxxxxxx' },
        f: { luo: 'x---x---x---x---', cymbal: '------------x---' } },
      // ⑤ 8 小節：反抗天命・終極神罰最高潮，尾拍直扣開場編鐘
      { ch: '613 461 3#57 613 461 b724 3#57 3#57', hit: ['gong', 'cymbal'],
        m: [['erhu', 0.9, 0, M_SISUI_C], ['suona', 0.68, 0, M_SISUI_C], ['horn', 0.82, -1, M_SISUI_C], ['bianzhong', 0.62, 0, "6,-------|4,-------|3,-------|6,-------|4,-------|b7,-------|3,-------|3,--- #5,---"]],
        a: [['choir', 0.94, 0, 'x---------------', 'c'], ['darkChoir', 0.92, 0, 'x---------------', 'c'], ['braam', 0.88, 0, '0-------0-------', 'b'], ['stacc', 0.56, 0, '0-000-000-000-00'], ['ruan', 0.94, 0, '0-0-0-0-0-0-0-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', paigu: 'x-x-x-x-x-x-x-xx', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', luo: 'x---------------|----------------' },
        f: { luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },

    // 27. 蝕歲龍（34 小節・真最終五樂章滅世龍戰）
    b_shisuilong: { bpm: 164, do: 65, close: 1, wet: 0.22, gain: 0.94, fx: [['thunder', 4, 0.6], ['sand', 5, 0.6]], S: [
      // ① 2 小節滅世巨龍炸裂開場
      { ch: '613 3#57', hit: ['gong', 'thunder'],
        m: [['braam', 0.98, 0, "6-------|3--- #5---"], ['suona', 0.78, 0, "6'--v 3' 6'- 1'' 7'|3''---~ #5'--->"], ['erhu', 0.84, 0, "6'--v 3' 6'- 1'' 7'|3''---~ #5'--->"]],
        a: [['darkChoir', 0.94, 0, 'x---------------', 'c'], ['choir', 0.84, 0, 'x---------------', 'c'], ['ruan', 0.94, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-X-X-X-X-X-X-X-|X-X-X-X-xxxxxxxx', paigu: 'x-x-x-x-x-x-x-x-|xxxxxxxxxxxxxxxx', luo: 'x-------x-------|x---x---x-------' } },
      // ② 8 小節：吞歲古龍・狂飆主戰段
      { ch: '613 461 b724 3#57 613 461 3#57 613', hit: ['luo', 'cymbal'],
        m: [['erhu', 0.92, 0, M_LONG_A], ['suona', 0.72, 0, M_LONG_A], ['horn', 0.78, -1, M_LONG_A]],
        a: [['darkChoir', 0.9, 0, 'x---------------', 'c'], ['braam', 0.84, 0, '0-------0-------', 'b'], ['stacc', 0.58, 0, '0-000-000-000-00'], ['ruan', 0.94, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', paigu: 'x-x-x-x-x-x-x-x-', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'xxxxxxxxxxxxxxxx' } },
      // ③ 8 小節：舊日砂息・琵琶古箏二胡三重風暴
      { ch: '613 461 b724 3#57 613 b724 3#57 3#57', hit: ['cymbal', 'thunder'],
        m: [['pipa', 0.92, 0, M_LONG_B], ['zheng', 0.76, 0, M_LONG_B], ['matouqin', 0.74, 1, "6'-------|4'-------|b7'-------|3''--- #5'---|6''-------|4''-------|3''--- 7'---|6''-------"]],
        a: [['darkChoir', 0.94, 0, 'x---------------', 'c'], ['braam', 0.88, 0, '0-------0-------', 'b'], ['ruan', 0.94, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-x-X-x-X-x-X-x-', paigu: 'x-x-x-x-x-x-x-xx', nao: '----x-------x---', luo: 'x---------------|----------------|x---------------|----------------' },
        f: { thunder: 'x---------------', luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx' } },
      // ④ 8 小節：萬輪不滅・雲來客棧化作破局凱歌與巨龍抗衡
      { ch: '135 135 461 572 613 135 461 3#57', hit: ['gong', 'cymbal'],
        m: [['dizi', 0.82, 0, M_LONG_HOPE], ['erhu', 0.84, 0, M_LONG_HOPE], ['horn', 0.8, -1, M_LONG_HOPE], ['suona', 0.62, 0, M_LONG_HOPE]],
        a: [['choir', 0.96, 0, 'x---------------', 'c'], ['strings', 0.64, 0, 'x---------------', 'c'], ['zheng', 0.54, 1, 'x---x---x---x---', 's'], ['ruan', 0.94, 0, '0-0-0-0-0-0-1-0-', 'b']],
        d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', paigu: 'x-o-x-o-x-o-x-xx', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
        f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx' } },
      // ⑤ 8 小節：萬象終焉・最高潮雙合唱滅世決戰，強勢炸回開場龍吼
      { ch: '613 572 461 3#57 b724 613 3#57 3#57', hit: ['gong', 'thunder'],
        m: [['erhu', 0.92, 0, M_LONG_C], ['suona', 0.78, 0, M_LONG_C], ['horn', 0.86, -1, M_LONG_C], ['bianzhong', 0.64, 0, "6,-------|5,-------|4,-------|3,-------|b7,-------|6,-------|3,-------|3,--- #5,---"]],
        a: [['choir', 0.96, 0, 'x---------------', 'c'], ['darkChoir', 0.96, 0, 'x---------------', 'c'], ['braam', 0.94, 0, '0-------0-------', 'b'], ['stacc', 0.58, 0, '0-000-000-000-00'], ['ruan', 0.94, 0, '0-000-000-000-00', 'b']],
        d: { taiko: 'X-xxX-xxX-xxX-xx', paigu: 'x-x-x-x-x-x-x-xx', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', luo: 'x---------------|----------------' },
        f: { gong: 'x---------------', luo: 'x---x---x---x---', taiko: 'X---X---xxxxxxxx', cymbal: '------------x---' } },
    ] },
  });
})();
