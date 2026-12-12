// ============================================================
//  v42：戰敗的演出與戰鬥結算
//   ・原本綜合體力一耗盡就直接跳「狼狽而歸」，中間還可能先冒出成就、收集之類的通知。
//   ・現在先演一段戰敗：畫面一閃、隊伍一個個倒地、畫面暗下來、打出「力竭敗退」。
//     演完跳「戰鬥結算」：敵方剩多少體力、每個人打了多少傷害、擊倒、回復、承受、閃避，
//     受到的傷害是誰打的。按「繼續」才照原本的流程回客棧。
//   ・戰敗那一刻起，通知（小提示、支線卡、得到東西的大圖、成就）先收著，
//     等「狼狽而歸」的視窗出來之後才一個個跳。
//   ・戰鬥中的統計記在 r.battle.st42；無頭模擬不記、不演。
//  （載入順序：… → v42note → v42fall，要包在所有 Explore.draw／hitEnemy 外層）
// ============================================================
const Fall42 = {
  hold: 0, held: [], achv: false, noLose: false,
  cur: null,          // 正在演的戰敗：{ t0, r, b, done }
  actor: null,        // 正在出手的隊員
  src: null,          // 正在出手的敵人（名字）
  T: { fall0: 0.12, gap: 0.16, fall: 0.42, dim0: 0.3, dim1: 1.15, banner: 0.95, end: 2.8, skip: 0.6 },
  now() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; },
  live() { return typeof Explore !== 'undefined' && !Explore.headless && typeof document !== 'undefined'; },
  add(o, k, n) { if (!k || !n) return; o[k] = (o[k] || 0) + n; },
  // 這一場的統計
  st(b) {
    if (!b || !Fall42.live()) return null;
    if (!b.st42) {
      const r = Explore.run;
      b.st42 = { pool0: r ? Math.max(0, r.pool) : 0, dealt: {}, kills: {}, crit: {}, heal: {}, healOther: 0, hitOn: {}, dodge: {}, src: {}, potions: 0 };
    }
    return b.st42;
  },
  cur42() { const r = Explore.run; return r && r.battle ? Fall42.st(r.battle) : null; },

  // ---------- 通知先收著 ----------
  gate(fn, self, args) {
    if (!Fall42.hold) return false;
    Fall42.held.push([fn, self, args]);
    return true;
  },
  release() {
    Fall42.hold = 0; Fall42.wait = false; clearTimeout(Fall42.relT);
    const L = Fall42.held; Fall42.held = [];
    L.forEach(([fn, self, args], i) => setTimeout(() => { try { fn.apply(self, args); } catch (e) { console.error(e); } }, i * 220));
    if (Fall42.achv) { Fall42.achv = false; setTimeout(() => { try { if (typeof Achv !== 'undefined' && Achv.check) Achv.check(); } catch (e) { } }, L.length * 220 + 100); }
  },

  // ---------- 戰敗演出 ----------
  start(r, b, go) {
    Fall42.hold++;
    Fall42.cur = { t0: Fall42.now(), r, b, go, done: false };
    b.fallen42 = true; b.actor = null;
    Explore.anim.lunge = null; Explore.anim.windup = null;
    Explore.shake = Math.max(Explore.shake || 0, 0.6);
    try { Explore.emit('lose', {}); } catch (e) { }
    Explore.log(r.arena ? '腳下一軟，再也撐不住了……' : r.party.length > 1 ? '最後一個人也倒下了……' : '生命見底，再也撐不住了……', 'bad');
    try { Explore.render(); } catch (e) { }
    // 擋住畫面上的按鈕；點一下可以直接看結算
    const blk = document.createElement('div');
    blk.id = 'fall42';
    blk.addEventListener('click', () => { const c = Fall42.cur; if (c && Fall42.now() - c.t0 > Fall42.T.skip) Fall42.next(); });
    document.body.appendChild(blk);
    Fall42.timer = setTimeout(Fall42.next, Fall42.T.end * 1000);
  },
  next() {
    const c = Fall42.cur;
    if (!c || c.done) return;
    c.done = true;
    clearTimeout(Fall42.timer);
    const blk = document.getElementById('fall42'); if (blk) blk.remove();
    UI.modal(Fall42.reportHTML(c.r, c.b), [{ text: '繼續 ▶', cls: 'primary', fn: () => Fall42.finish() }], { noClose: true, wide: true, cls: 'bt42-box' });
  },
  finish() {
    const c = Fall42.cur; Fall42.cur = null;
    if (!c) return;
    // 收著的通知等「狼狽而歸」（比武是對手的那段話）跳出來之後再放
    Fall42.wait = true;
    clearTimeout(Fall42.relT);
    Fall42.relT = setTimeout(Fall42.release, 4000);   // 萬一什麼都沒跳出來
    Fall42.noLose = true;
    try { c.go(); } catch (e) { console.error(e); } finally { Fall42.noLose = false; }
  },
  // 戰敗之後第一個跳出來的視窗或對話
  shown() {
    if (!Fall42.wait || Fall42.cur) return;
    Fall42.wait = false;
    clearTimeout(Fall42.relT);
    Fall42.relT = setTimeout(Fall42.release, 700);
  },
  // 0～1 的緩動
  ease(t) { t = Math.max(0, Math.min(1, t)); return t * t; },
  prog() { const c = Fall42.cur; return c ? Fall42.now() - c.t0 : 0; },
  // 倒地的角度（0：站著｜1：躺平）
  fallOf(i) {
    const T = Fall42.T, t = Fall42.prog() - (T.fall0 + i * T.gap);
    if (t <= 0) return 0;
    const k = t / T.fall;
    if (k < 1) return Fall42.ease(k);
    const bounce = Math.max(0, 1 - (k - 1) * 3);   // 落地後彈一下
    return 1 - Math.sin(Math.min(1, (k - 1) * 3) * Math.PI) * 0.08 * bounce;
  },
  // 畫在原本的戰鬥畫面上面
  overlay(g, r) {
    const T = Fall42.T, t = Fall42.prog();
    const W = 320, H = 180;
    // 一閃
    if (t < 0.3) { g.fillStyle = `rgba(200,20,20,${0.42 * (1 - t / 0.3)})`; g.fillRect(0, 0, W, H); }
    // 倒地揚起的塵土
    r.party.forEach((id, i) => {
      const land = T.fall0 + i * T.gap + T.fall, dt = t - land;
      if (dt < 0 || dt > 0.5) return;
      const x = Explore.px(i) - 18, y = 166, a = 1 - dt / 0.5;
      g.fillStyle = `rgba(200,190,170,${0.7 * a})`;
      for (let k = 0; k < 6; k++) { const dx = (k - 2.5) * (6 + dt * 30), dy = -dt * 14 * (1 + (k % 2)); g.fillRect(Math.round(x + dx), Math.round(y + dy), 2, 2); }
    });
    // 暗下來
    const dk = Math.max(0, Math.min(1, (t - T.dim0) / (T.dim1 - T.dim0)));
    if (dk > 0) { g.fillStyle = `rgba(18,6,6,${0.55 * dk})`; g.fillRect(0, 0, W, H); }
    // 字幕
    const bt = t - T.banner;
    if (bt > 0) {
      const k = Math.min(1, bt / 0.25), y0 = 70, h = 40;
      const wBand = Math.round(W * k);
      g.fillStyle = 'rgba(12,4,4,0.86)';
      g.fillRect(0, y0, wBand, h);
      g.fillStyle = '#8a1a18';
      g.fillRect(0, y0, wBand, 2); g.fillRect(0, y0 + h - 2, wBand, 2);
      // 墨跡的毛邊
      g.fillStyle = 'rgba(12,4,4,0.86)';
      for (let x = 0; x < wBand; x += 6) { const n = (x * 7919) % 5; g.fillRect(x, y0 - n, 4, n); g.fillRect(x + 2, y0 + h, 3, (x * 104729) % 4); }
      const text = r.arena ? '比武落敗' : '力竭敗退';
      const shown = Math.min(text.length, Math.floor(Math.max(0, bt - 0.15) / 0.09) + 1);
      g.save();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold 22px Cubic11, "Microsoft JhengHei", serif';
      const s = text.slice(0, shown).split('').join(' ');
      const full = text.split('').join(' ');
      const tw = g.measureText(full).width, x0 = W / 2 - tw / 2;
      g.textAlign = 'left';
      g.fillStyle = '#2a0806'; g.fillText(s, x0 + 2, y0 + 19);
      g.fillStyle = '#f0d080'; g.fillText(s, x0, y0 + 17);
      if (bt > 0.6) {
        g.textAlign = 'center';
        g.font = '9px Cubic11, "Microsoft JhengHei", serif';
        g.fillStyle = `rgba(232,200,176,${Math.min(1, (bt - 0.6) / 0.3)})`;
        g.fillText(r.arena ? '這一場輸了' : r.party.length > 1 ? '全員倒下' : '生命耗盡', W / 2, y0 + 33);
      }
      g.restore();
    }
  },

  // ---------- 戰鬥結算 ----------
  reportHTML(r, b) {
    const s = b.st42 || Fall42.st(b) || {};
    const N = (o, id) => Math.round((o || {})[id] || 0);
    const party = r.party.slice();
    const total = party.reduce((a, id) => a + N(s.dealt, id), 0);
    const max = Math.max(1, ...party.map(id => N(s.dealt, id)));
    const esc = (t) => (typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t));
    // 敵方
    const foes = [b, ...(b.adds || [])].filter(x => x && !x.fled);
    const foeRows = foes.map(x => {
      const left = Math.max(0, Math.ceil(x.hp)), pct = x.hpMax ? Math.max(0, Math.min(100, left / x.hpMax * 100)) : 0;
      return `<div class="bt42-foe ${left <= 0 ? 'ko' : ''}"><span class="bt42-fn">${esc(x.name)}${x === b && b.boss ? '<i>頭目</i>' : ''}</span>
        <span class="bt42-hp"><i style="width:${pct.toFixed(1)}%"></i></span><small>${left <= 0 ? '倒下' : `${left} / ${x.hpMax}`}</small></div>`;
    }).join('');
    // 我方
    const memRows = party.map(id => {
      const d = N(s.dealt, id), share = total ? Math.round(d / total * 100) : 0;
      const chips = [['擊倒', N(s.kills, id)], ['會心', N(s.crit, id)], ['回復', N(s.heal, id)], ['承受', N(s.hitOn, id)], ['閃避', N(s.dodge, id)]]
        .filter(([, v]) => v > 0).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('');
      const pic = typeof portraitURL === 'function' && typeof LOOKS !== 'undefined' && LOOKS[id] ? `<img class="pt small" src="${portraitURL(LOOKS[id], 2)}" alt="">` : '';
      return `<div class="bt42-m">${pic}<div class="bt42-mb">
        <div class="bt42-l1"><b>${esc(State.name(id))}</b><span class="bt42-dmg">傷害 <b>${d}</b>${total ? `<small>${share}%</small>` : ''}</span></div>
        <div class="bt42-bar"><i style="width:${(d / max * 100).toFixed(1)}%"></i></div>
        <div class="bt42-chips">${chips || '<span class="dim">沒有出手的紀錄</span>'}</div></div></div>`;
    }).join('');
    // 受到的傷害
    const healAll = Object.values(s.heal || {}).reduce((a, v) => a + v, 0) + (s.healOther || 0);
    const lost = Math.max(0, Math.round((s.pool0 || 0) + healAll - Math.max(0, r.pool)));
    const src = Object.entries(s.src || {}).map(([k, v]) => [k, Math.round(v)]).filter(([, v]) => v > 0);
    const known = src.reduce((a, [, v]) => a + v, 0);
    if (lost - known > 0) src.push(['其他', lost - known]);
    const taken = Math.max(lost, known);   // 最後一擊打穿的部分也算進去
    src.sort((a, c) => c[1] - a[1]);
    const smax = Math.max(1, ...src.map(([, v]) => v));
    const srcRows = src.map(([k, v]) => `<div class="bt42-src"><span>${esc(k)}</span><span class="bt42-bar foe"><i style="width:${(v / smax * 100).toFixed(1)}%"></i></span><b>${v}</b></div>`).join('')
      || '<p class="dim">沒有紀錄</p>';
    const head = [`撐了 ${b.round || 1} 回合`, s.potions ? `用藥 ${s.potions} 次` : '', healAll ? `回復 ${Math.round(healAll)}` : ''].filter(Boolean).join('・');
    return `<h2>戰鬥結算</h2>
      <div class="bt42-res"><b>${r.arena ? '比武落敗' : '敗北'}</b><span>${head}</span></div>
      <h3>敵方</h3><div class="bt42-foes">${foeRows}</div>
      <h3>我方出手<small>共 ${total}</small></h3><div class="bt42-ms">${memRows}</div>
      <h3>受到的傷害<small>共 ${taken}</small></h3><div class="bt42-srcs">${srcRows}</div>`;
  },
};

// ============================================================
//  掛上去
// ============================================================
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const wrap = (obj, k, mk) => { const f0 = obj && obj[k]; if (typeof f0 === 'function') obj[k] = mk(f0); };

  // —— 開打時記下綜合體力 ——
  wrap(E, 'startBattle', (f0) => function () {
    const out = f0.apply(this, arguments);
    const r = E.run; if (r && r.battle) { r.battle.st42 = null; Fall42.st(r.battle); }
    return out;
  });
  // —— 隊員出手 ——
  wrap(E, 'memberDo', (f0) => function (id, plan) {
    const s = Fall42.cur42();
    if (s && plan && plan.kind === 'potion') s.potions++;
    const a0 = Fall42.actor; Fall42.actor = id;
    try { return f0.apply(this, arguments); } finally { Fall42.actor = a0; }
  });
  // —— 打在敵人身上 ——
  wrap(E, 'hitEnemy', (f0) => function (raw, crit, id) {
    const r = E.run, b = r && r.battle, s = b && Fall42.st(b);
    const h0 = b ? b.hp : 0;
    const out = f0.apply(this, arguments);
    if (s && b) {
      const d = h0 - b.hp, who = id || Fall42.actor;
      if (d > 0 && who) { Fall42.add(s.dealt, who, d); if (crit) Fall42.add(s.crit, who, 1); if (h0 > 0 && b.hp <= 0) Fall42.add(s.kills, who, 1); }
    }
    return out;
  });
  wrap(E, 'hitAdd', (f0) => function (a, raw, crit, id) {
    const r = E.run, b = r && r.battle, s = b && Fall42.st(b);
    const h0 = a ? a.hp : 0;
    const out = f0.apply(this, arguments);
    if (s && a) {
      const d = h0 - a.hp, who = id || Fall42.actor;
      if (d > 0 && who) { Fall42.add(s.dealt, who, d); if (crit) Fall42.add(s.crit, who, 1); if (h0 > 0 && a.hp <= 0) Fall42.add(s.kills, who, 1); }
    }
    return out;
  });
  // —— 回復 ——
  wrap(E, 'heal', (f0) => function () {
    const n = f0.apply(this, arguments), s = Fall42.cur42();
    if (s && n > 0) { if (Fall42.actor) Fall42.add(s.heal, Fall42.actor, n); else s.healOther += n; }
    return n;
  });
  // —— 敵人出手 ——
  wrap(E, 'enemyMain', (f0) => function () {
    const r = E.run, b = r && r.battle, s0 = Fall42.src; Fall42.src = b ? b.name : null;
    try { return f0.apply(this, arguments); } finally { Fall42.src = s0; }
  });
  wrap(E, 'addAttack', (f0) => function (a) {
    const s0 = Fall42.src; Fall42.src = a ? a.name : null;
    try { return f0.apply(this, arguments); } finally { Fall42.src = s0; }
  });
  // —— 誰挨了打（跳出來的紅字）——
  const HURT = { '#ff5050': 1, '#ff7050': 1, '#ff8080': 'back', '#a060e0': 'ail' };
  wrap(E, 'float', (f0) => function (id, text, color) {
    const s = Fall42.cur42(), k = HURT[String(color).toLowerCase()];
    if (s && k && typeof text === 'string' && text[0] === '-') {
      const n = parseInt(text.slice(1), 10), r = E.run;
      if (n > 0 && r && r.party.includes(id)) {
        Fall42.add(s.hitOn, id, n);
        Fall42.add(s.src, k === 'back' ? '反震回來的傷害' : k === 'ail' ? '身上的異狀' : (Fall42.src || '其他'), n);
      }
    }
    return f0.apply(this, arguments);
  });
  wrap(E, 'dodged', (f0) => function (target) {
    const out = f0.apply(this, arguments), s = Fall42.cur42();
    if (s && out) Fall42.add(s.dodge, target, 1);
    return out;
  });
  if (typeof Bag39 !== 'undefined') wrap(Bag39, 'use', (f0) => function () {
    const r = E.run, b = r && r.battle, out = f0.apply(this, arguments);
    if (out && b) { const s = Fall42.st(b); if (s) s.potions++; }
    return out;
  });

  // —— 戰敗：先演、再結算、再回客棧 ——
  wrap(E, 'defeat', (f0) => function () {
    const r = E.run, b = r && r.battle;
    if (!Fall42.live() || !r || !b || r.over) return f0.apply(this, arguments);
    if (b.fallen42 || Fall42.cur) return;   // 已經在演了：排在後面的出手又判一次戰敗，不理它
    const self = this, args = arguments;
    Fall42.st(b);
    Fall42.start(r, b, () => f0.apply(self, args));
  });
  // 演出的時候戰鬥不再往下走（已經排好的出手也取消）
  for (const k of ['turnStep', 'round', 'roundEnd', 'memberAct', 'memberDo', 'enemyTurn', 'enemyMain', 'enemyHit', 'addAttack']) wrap(E, k, (f0) => function () {
    const r = E.run, b = r && r.battle;
    if (b && b.fallen42) return;
    return f0.apply(this, arguments);
  });
  // 原本的戰敗再發一次「輸了」的音效：演出時已經放過了
  wrap(E, 'emit', (f0) => function (ev) {
    if (ev === 'lose' && Fall42.noLose) return;
    return f0.apply(this, arguments);
  });

  // —— 畫面：隊伍倒地、暗下來、字幕 ——
  wrap(E, 'draw', (f0) => function (g) {
    const c = Fall42.cur, r = E.run;
    if (!c || !g || !r || r !== c.r || typeof getCharSprite !== 'function' || typeof LOOKS === 'undefined') return f0.apply(this, arguments);
    const who = new Map();
    r.party.forEach((id, i) => who.set(LOOKS[id], i));
    const map = new Map();
    const gc0 = getCharSprite, own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
    getCharSprite = function (look) {   // eslint-disable-line no-global-assign
      const spr = gc0.apply(this, arguments);
      if (who.has(look) && spr) { map.set(spr.idle, who.get(look)); map.set(spr.walk, who.get(look)); if (spr.walk2) map.set(spr.walk2, who.get(look)); }   // 走路有兩張圖（v43）
      return spr;
    };
    g.drawImage = function (img) {
      if (map.has(img) && arguments.length >= 9) {
        const k = Fall42.fallOf(map.get(img));
        if (k > 0) {
          const [, sx, sy, sw, sh, dx, dy, dw, dh] = arguments;
          g.save();
          g.translate(Math.round(dx), Math.round(dy + dh));
          g.rotate(-k * Math.PI / 2);
          di0.call(g, img, sx, sy, sw, sh, 0, -dh, dw, dh);
          g.restore();
          return;
        }
      }
      return di0.apply(this, arguments);
    };
    try { f0.apply(this, arguments); }
    finally {
      getCharSprite = gc0;   // eslint-disable-line no-global-assign
      if (own) g.drawImage = di0; else delete g.drawImage;
    }
    Fall42.overlay(g, r);
  });

  // ============================================================
  //  通知先收著
  // ============================================================
  if (typeof UI !== 'undefined') for (const k of ['modal', 'dialog']) wrap(UI, k, (f0) => function () { const out = f0.apply(this, arguments); Fall42.shown(); return out; });
  if (typeof UI !== 'undefined' && UI.toast) wrap(UI, 'toast', (f0) => function () { if (Fall42.gate(f0, this, arguments)) return; return f0.apply(this, arguments); });
  if (typeof Note42 !== 'undefined') wrap(Note42, 'show', (f0) => function () { if (Fall42.gate(f0, this, arguments)) return; return f0.apply(this, arguments); });
  if (typeof Fanfare !== 'undefined') wrap(Fanfare, 'show', (f0) => function () { if (Fall42.gate(f0, this, arguments)) return; return f0.apply(this, arguments); });
  if (typeof Achv !== 'undefined') wrap(Achv, 'check', (f0) => function () { if (Fall42.hold) { Fall42.achv = true; return; } return f0.apply(this, arguments); });
})();
