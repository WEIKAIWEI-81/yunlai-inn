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
  const sc0 = BGM.scene;
  BGM.held = null;   // 對話中指定的曲子（七夕、告白、感情結局）
  BGM.hold = function (key) { BGM.held = key || null; BGM.update(); };
  BGM.scene = function () {
    if (BGM.held) return BGM.held;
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
  };
})();

// 對話：某一句帶著 .bgm 就換曲子；對話結束時放掉
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined' || !UI.renderDialog) return;
  const rd0 = UI.renderDialog;
  UI.renderDialog = function () {
    try { const d = UI.dlg, l = d && d.lines[d.i]; if (l && l.bgm !== undefined) { d.bgm = true; BGM.hold(l.bgm); } } catch (e) { }
    return rd0.apply(this, arguments);
  };
  const dn0 = UI.dialogNext;
  UI.dialogNext = function () {
    const d = UI.dlg, last = d && d.i + 1 >= d.lines.length && d.bgm;
    if (last) BGM.hold(null);
    return dn0.apply(this, arguments);
  };
  const mark = (lines, key) => { if (Array.isArray(lines) && lines[0]) lines[0].bgm = key; return lines; };
  // 告白
  if (typeof Story !== 'undefined' && Story.heartEvent) {
    const he0 = Story.heartEvent;
    Story.heartEvent = function () { const out = he0.apply(this, arguments); if (out && out.lines) mark(out.lines, 'love'); return out; };
  }
  // 感情結局
  if (typeof Endings !== 'undefined' && Endings.evaluate) {
    const ev0 = Endings.evaluate;
    Endings.evaluate = function () {
      const out = ev0.apply(this, arguments);
      try {
        if (out && out.heart && typeof ENDING !== 'undefined' && ENDING[out.heart]) {
          const head = `——　${Endings.label(ENDING[out.heart])}　——`;
          const l = out.lines.find(x => x[0] === 'narr' && x[1] === head);
          if (l) l.bgm = 'love';
        }
      } catch (e) { }
      return out;
    };
  }
  // 七夕：Love32 在夜晚開始時播
  if (typeof Love32 !== 'undefined' && Love32.tonight) {
    const tn0 = Love32.tonight;
    Love32.tonight = function () {
      const L = tn0.apply(this, arguments);
      if (L && typeof QIXI !== 'undefined' && G && G.partner && L.lines === QIXI[G.partner]) { L.lines = L.lines.map(x => x.slice()); mark(L.lines, 'love'); }
      return L;
    };
  }
});
