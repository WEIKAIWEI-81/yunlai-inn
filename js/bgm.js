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
const BGM_FADE = 1200;   // 淡出淡入（毫秒）

const BGM = {
  vol: 0.5, muted: false,
  cur: null,          // 現在該放的曲子（場景）
  ev: null, evDay: null,   // 踢館、天子品評進行中
  audio: {}, missing: {}, fades: [], custom: {},
  ready: false, unlocked: false, hidden: false, ui: null,

  load() {
    try { const s = JSON.parse(localStorage.getItem('yunlai_bgm') || 'null'); if (s) { BGM.vol = Math.max(0, Math.min(1, +s.vol)); if (isNaN(BGM.vol)) BGM.vol = 0.5; BGM.muted = !!s.muted; BGM.preferSyn = !!s.syn; } } catch (e) {}
  },
  save() { try { localStorage.setItem('yunlai_bgm', JSON.stringify({ vol: BGM.vol, muted: BGM.muted, syn: BGM.preferSyn })); } catch (e) {} },
  // v28：這首要放程式合成的音樂嗎？（沒有 mp3，或玩家按了 🎹 指定要聽程式音樂）
  syn(key) { return BGM.preferSyn ? (typeof Synth !== 'undefined' && !!Synth.ok()) : !!(BGM.missing[key] && !BGM.custom[key]); },
  level() { return BGM.muted ? 0 : BGM.vol * BGM.vol; },   // 平方：滑桿低段比較好調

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
    const a = new Audio();
    a.loop = true; a.preload = 'auto'; a.volume = 0;
    a.addEventListener('error', () => { if (a.dropped || (BGM.custom[key] && a.src === BGM.custom[key])) return; BGM.missing[key] = true; BGM.paint(); if (BGM.cur === key) BGM.play(key); });
    a.src = BGM.custom[key] || (BGM_DIR + encodeURIComponent(BGM_TRACKS[key]) + '.mp3');
    return (BGM.audio[key] = a);
  },
  fadeTo(a, to, done) {
    BGM.fades = BGM.fades.filter(f => f.a !== a);
    BGM.fades.push({ a, from: a.volume, to, t0: performance.now(), done });
    if (!BGM.timer) BGM.timer = setInterval(BGM.tick, 40);
  },
  tick() {
    const now = performance.now();
    for (const f of BGM.fades.slice()) {
      const k = Math.min(1, (now - f.t0) / BGM_FADE);
      f.a.volume = Math.max(0, Math.min(1, f.from + (f.to - f.from) * k));
      if (k >= 1) { BGM.fades.splice(BGM.fades.indexOf(f), 1); if (f.done) f.done(); }
    }
    if (!BGM.fades.length) { clearInterval(BGM.timer); BGM.timer = null; }
  },
  stopAll(except) {
    for (const k in BGM.audio) {
      const a = BGM.audio[k];
      if (k === except || a.paused) continue;
      BGM.fadeTo(a, 0, () => { if (BGM.cur !== k || BGM.hidden) a.pause(); if (BGM.cur !== k) BGM.drop(k); });
    }
  },
  // 每次都從頭放的曲子（戰鬥、頭目、踢館）停了就放掉，不一直佔著記憶體；客棧和祕境的曲子要接著放，留著
  drop(k) {
    const a = BGM.audio[k];
    if (!a || !a.paused || !BGM_RESTART.includes(k) || typeof a.removeAttribute !== 'function') return;
    delete BGM.audio[k];
    a.dropped = true;
    try { a.removeAttribute('src'); a.load(); } catch (e) { }
  },
  play(key) {
    const syn = typeof Synth !== 'undefined';
    if (BGM.silent()) { BGM.halt(); return; }   // 靜音：真的停下來，不要在背後無聲地放（手機上省電）
    if (BGM.syn(key)) {   // 沒有 mp3（或玩家指定）：改放程式合成的音樂
      BGM.stopAll();
      if (syn && BGM.unlocked && !BGM.hidden) Synth.play(key);
      return;
    }
    if (syn) Synth.stop();
    const a = BGM.el(key);
    BGM.stopAll(key);
    if (!BGM.unlocked || BGM.hidden) return;
    a.muted = BGM.muted;
    if (a.paused) {
      if (BGM_RESTART.includes(key)) { try { a.currentTime = 0; } catch (e) {} }
      a.volume = 0;
      const p = a.play();
      if (p && p.catch) p.catch(err => { if (err && err.name === 'NotAllowedError') BGM.unlocked = false; });
    }
    BGM.fadeTo(a, BGM.level());
  },
  silent() { return BGM.muted || BGM.vol === 0; },
  // 全部停下：mp3 暫停、合成器不再排音符
  halt() {
    for (const k in BGM.audio) { const a = BGM.audio[k]; BGM.fades = BGM.fades.filter(f => f.a !== a); if (!a.paused) a.pause(); }
    if (typeof Synth !== 'undefined') Synth.stop();
  },
  update() {
    if (!BGM.ready) return;
    const s = BGM.scene();
    if (s !== BGM.cur) { BGM.cur = s; BGM.play(s); }
    else if (BGM.silent()) BGM.halt();
    else if (BGM.unlocked && !BGM.hidden && BGM.syn(s)) { if (typeof Synth !== 'undefined' && Synth.cur !== s) BGM.play(s); }
    else if (BGM.unlocked && !BGM.hidden && !BGM.missing[s] && !BGM.preferSyn) {
      const a = BGM.audio[s];
      if (!a || a.paused) BGM.play(s);   // 剛解鎖、或是被瀏覽器暫停了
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
  toggle() {
    BGM.muted = !BGM.muted;
    if (!BGM.muted && BGM.vol === 0) BGM.vol = 0.5;
    for (const k in BGM.audio) BGM.audio[k].muted = BGM.muted;   // iOS 不能調音量，至少要能靜音
    BGM.unlock();
    if (BGM.cur) BGM.play(BGM.cur);   // 在點擊當下就停／放（iOS 要在點擊裡才能開始放）
    if (typeof Synth !== 'undefined') Synth.vol();
    BGM.save(); BGM.paint();
  },
  // v28：mp3 和程式合成的音樂之間切換
  toggleSyn() {
    BGM.preferSyn = !BGM.preferSyn;
    BGM.unlock(); BGM.save();
    if (BGM.cur) BGM.play(BGM.cur);
    BGM.paint();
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
    rq.onsuccess = () => { try { fn(rq.result); } catch (e) { } };
  },
  useBlob(key, blob) {
    if (BGM.custom[key]) URL.revokeObjectURL(BGM.custom[key]);
    BGM.custom[key] = URL.createObjectURL(blob);
    delete BGM.missing[key];
    const a = BGM.audio[key];
    if (a) { a.pause(); delete BGM.audio[key]; }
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
    if (typeof UI !== 'undefined' && UI.toast) UI.toast(got.length ? `🎵 載入了 ${got.length} 首音樂` : '沒有認得的音樂檔（請選 BGM 資料夾裡的 mp3）', got.length ? 'good' : '');
    BGM.unlock(); BGM.cur = null; BGM.update(); BGM.paint();
  },

  init() {
    if (typeof document === 'undefined' || typeof Audio === 'undefined') return;
    BGM.load();
    BGM.restore(() => { BGM.ready = true; BGM.cur = null; BGM.update(); });
    // 頂端列重畫之後把控制鈕放回去（ui.js 在這支檔案之後才載入，所以等到這裡再包）
    if (typeof UI !== 'undefined' && UI.renderTop && !UI.renderTop._bgm) {
      const r0 = UI.renderTop;
      UI.renderTop = function () { const out = r0.apply(this, arguments); BGM.mount(); return out; };
      UI.renderTop._bgm = true;
    }
    // 瀏覽器規定：要先點一下畫面才能出聲
    const go = () => { BGM.unlock(); };
    ['pointerdown', 'keydown', 'touchstart'].forEach(t => window.addEventListener(t, go, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => {
      BGM.hidden = document.hidden;
      if (BGM.hidden) { for (const k in BGM.audio) BGM.audio[k].pause(); if (typeof Synth !== 'undefined') Synth.suspend(); }
      else { if (typeof Synth !== 'undefined') Synth.resume(); BGM.cur = null; BGM.update(); }
    });
    setInterval(BGM.update, 400);
    BGM.update();
  },
};

// 經營系踢館、天子品評：從推門那一刻開始換曲，結算完換回來；戰鬥系踢館先放擂台曲
(function () {
  if (typeof Duel === 'undefined' || !Duel.start) return;
  const s0 = Duel.start;
  Duel.start = function (onDone, sp) {
    if (typeof G !== 'undefined' && G) {
      const m = State.month();
      const emperor = !sp && m === 12 && G.innLevel >= EMPEROR.minInn;
      const ch = sp || (emperor ? EMPEROR : CHALLENGERS[m - 1]);
      const fight = !sp && ch && ch.fight && typeof Arena !== 'undefined';
      BGM.ev = fight ? 'arena' : emperor ? 'emperor' : 'cook'; BGM.evDay = G.day;
      BGM.update();
    }
    return s0.call(this, function () { BGM.ev = null; BGM.update(); return onDone && onDone.apply(this, arguments); }, sp);
  };
})();
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', BGM.init); else setTimeout(BGM.init, 0);
}
