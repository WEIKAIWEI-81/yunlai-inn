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
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // 把 WebAudio 算成「播放媒體」：iPhone 側邊的靜音鍵撥下去也聽得到
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }

  // 手指放開、點擊也算「點了一下」
  const again = () => {
    try { if (typeof Synth !== 'undefined' && Synth.init && Synth.init()) { Synth.resume(); Synth.vol(); } } catch (e) { }
    try {
      if (typeof BGM !== 'undefined' && BGM.ready) {
        if (!BGM.unlocked) BGM.unlock();
        else if (!BGM.hidden && BGM.cur && !BGM.syn(BGM.cur)) { const a = BGM.audio[BGM.cur]; if (!a || a.paused) BGM.play(BGM.cur); }
      }
    } catch (e) { }
  };
  ['touchend', 'click', 'pointerup'].forEach(t => window.addEventListener(t, again, { capture: true, passive: true }));

  // iOS：每個 <audio> 都要各自在點擊當下啟動，而且音量不能用程式調。改成全部曲子共用一個播放器
  if (IOS29.is && typeof BGM !== 'undefined' && typeof Audio !== 'undefined') {
    const real = IOS29.real = new Audio();
    real.loop = true; real.preload = 'auto'; real.setAttribute('playsinline', '');
    const errs = {};
    real.addEventListener('error', () => { const k = IOS29.cur; if (k && errs[k]) errs[k](); });
    BGM.el = function (key) {
      if (BGM.audio[key]) return BGM.audio[key];
      const url = () => BGM.custom[key] || (BGM_DIR + encodeURIComponent(BGM_TRACKS[key]) + '.mp3');
      const p = {
        key, loop: true, _vol: 0, _muted: false,
        get src() { return url(); }, set src(v) { },
        get paused() { return IOS29.cur !== key || real.paused; },
        get volume() { return this._vol; },
        // iOS 調不了音量：音量歸零就當成靜音
        set volume(v) { this._vol = v; if (IOS29.cur === key) real.muted = this._muted || v <= 0.001 && !BGM.fades.some(f => f.a === p && f.to > 0); },
        get muted() { return this._muted; },
        set muted(v) { this._muted = !!v; if (IOS29.cur === key) real.muted = !!v; },
        get currentTime() { return IOS29.cur === key ? real.currentTime : 0; },
        set currentTime(v) { if (IOS29.cur === key) { try { real.currentTime = v; } catch (e) { } } else p._restart = true; },
        addEventListener(t, fn) { if (t === 'error') errs[key] = fn; },
        play() {
          if (IOS29.cur !== key || !real.src) {
            IOS29.cur = key; real.src = url();
            p._restart = false;
          }
          real.muted = p._muted;
          return real.play();
        },
        pause() { if (IOS29.cur === key) real.pause(); },
      };
      return (BGM.audio[key] = p);
    };
  }

  // ---------- 全螢幕 ----------
  const css = document.createElement('style');
  css.textContent = `
    @supports (padding: env(safe-area-inset-top)) {
      html.pwa29 body { padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); box-sizing: border-box; }
    }
    html.pwa29, html.pwa29 body { overscroll-behavior: none; -webkit-touch-callout: none; }
    .fs29-tip { position: fixed; left: 8px; right: 8px; bottom: calc(8px + env(safe-area-inset-bottom, 0px)); z-index: 9999; background: #2a1a12; color: #f4e4c0; border: 2px solid #c8a050; border-radius: 8px; padding: 10px 40px 10px 12px; font-size: 14px; line-height: 1.5; box-shadow: 0 4px 16px rgba(0,0,0,.5); }
    .fs29-tip b { color: #ffd870; }
    .fs29-tip button { position: absolute; top: 4px; right: 4px; width: 32px; height: 32px; border: 0; background: none; color: #f4e4c0; font-size: 20px; }
    .fs29-btn { position: fixed; right: 6px; bottom: calc(6px + env(safe-area-inset-bottom, 0px)); z-index: 9998; width: 36px; height: 36px; border-radius: 8px; border: 2px solid #c8a050; background: rgba(42,26,18,.85); color: #f4e4c0; font-size: 18px; line-height: 1; }
  `;
  document.head.appendChild(css);
  if (IOS29.standalone()) document.documentElement.classList.add('pwa29');

  const ready = () => {
    const el = document.documentElement, touch = navigator.maxTouchPoints > 0;
    const canFs = !!(el.requestFullscreen || el.webkitRequestFullscreen) && !(IOS29.is && /iPhone|iPod/.test(navigator.userAgent));
    // 支援網頁全螢幕的裝置（Android、iPad、電腦）：右下角一顆按鈕
    if (canFs && touch && !IOS29.standalone()) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fs29-btn'; b.textContent = '⛶'; b.setAttribute('aria-label', '全螢幕');
      b.addEventListener('click', () => {
        const d = document, on = d.fullscreenElement || d.webkitFullscreenElement;
        try { if (on) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (e) { }
      });
      document.body.appendChild(b);
    }
    // iPhone／iPad 的 Safari：提示加入主畫面（只提示一次）
    let seen = false; try { seen = localStorage.getItem('inn_fs_tip') === '1'; } catch (e) { }
    if (IOS29.is && !IOS29.standalone() && !seen) {
      const t = document.createElement('div');
      t.className = 'fs29-tip';
      t.innerHTML = '想要<b>全螢幕</b>遊玩：點 Safari 下方的<b>分享</b>按鈕 → <b>加入主畫面</b>，再從主畫面的圖示開啟。<br><small>主畫面版的存檔和 Safari 裡的是分開的。</small><button type="button" aria-label="關閉">×</button>';
      t.querySelector('button').addEventListener('click', () => { t.remove(); try { localStorage.setItem('inn_fs_tip', '1'); } catch (e) { } });
      document.body.appendChild(t);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
