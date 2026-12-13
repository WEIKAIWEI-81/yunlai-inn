// ============================================================
//  v78：比武要把對面全部打倒才算贏
//  ・以前是主將倒下就算贏，同伴不用打。現在主將先倒下的話，比武繼續，要等同伴也全部退下才算贏。
//  ・打頭目不變（頭目倒下，小兵就散了）。
//  ・倒下的主將躺在擂台上：不再出手、不再回血或修甲，也不會再被當成目標；群體攻擊只打還站著的人。
//  ・纏鬥三十回合時，用對面所有人剩下的生命來比。
//  ARENA_KO_ALL = false 可以關掉（測試工具比較新舊規則用）。
// ============================================================
var ARENA_KO_ALL = true;

(function () {
  if (typeof Explore === 'undefined' || typeof Arena === 'undefined') return;
  const E = Explore;
  const on = (r) => ARENA_KO_ALL && r && r.arena;
  const mainOut = (r, b) => on(r) && b && b.hp <= 0;   // 主將已經倒下
  const standing = (b) => E.liveAdds(b);

  // 主將倒下、同伴還站著：記下來，說一句
  function down(r, b) {
    if (r.down78) return;
    r.down78 = true;
    b.hp = 0; b.charging = false; b.stun = false; b.weak = undefined;
    if (b.psn65) b.psn65 = null;
    E.emit('ko', {});
    const names = standing(b).map(a => a.name).join('、');
    E.log(`${b.name}撐不住，退到了擂台邊。${names}還站在場上，比武還沒結束！`, 'good');
  }

  // ---------- 勝負：主將倒下但同伴還在，接著打 ----------
  const w0 = E.win;
  E.win = function () {
    const r = E.run, b = r && r.battle;
    if (on(r) && b && !r.over && b.hp <= 0 && standing(b).length) {
      down(r, b);
      if (r.pool <= 0) { r.pool = 0; return E.defeat(); }
      if (E.sync(r)) return E.turnStep();
      E.render();
      return E.beat(() => E.turnStep(), E.pace('add'));
    }
    return w0.apply(this, arguments);
  };
  // 回合結束的中毒：毒倒主將時同伴還在，也是接著打
  if (typeof Res65 !== 'undefined' && Res65.tick) {
    const t0 = Res65.tick;
    Res65.tick = function (b, r) {
      const out = t0.apply(this, arguments);
      if (!on(r) || !b || b.hp > 0) return out;
      if (standing(b).length) { down(r, b); return false; }
      return true;
    };
  }

  // ---------- 倒下的主將不再出手 ----------
  const em0 = E.enemyMain;
  E.enemyMain = function () {
    const r = E.run, b = r && r.battle;
    if (mainOut(r, b)) { b.actor = null; return false; }
    return em0.apply(this, arguments);
  };
  // 回合結束：倒下的主將不再回血、修甲、越打越凶
  const re0 = E.roundEnd;
  E.roundEnd = function () {
    const r = E.run, b = r && r.battle;
    if (!mainOut(r, b)) return re0.apply(this, arguments);
    const mech = b.mech, boss = b.boss;
    b.mech = null; b.boss = false;
    try { return re0.apply(this, arguments); } finally { b.mech = mech; b.boss = boss; }
  };

  // ---------- 目標：只打還站著的人 ----------
  const tg0 = E.target;
  E.target = function (b) {
    const r = E.run;
    if (mainOut(r, b)) { const L = standing(b); if (L.length) return L.reduce((x, y) => (y.hp < x.hp ? y : x)); }
    return tg0.apply(this, arguments);
  };
  const am0 = E.aimMain;
  E.aimMain = function (plan, b) {
    if (mainOut(E.run, b)) return false;
    return am0.apply(this, arguments);
  };
  // 群體攻擊掃到躺著的主將：不算傷害，戰報裡也不寫他
  const he0 = E.hitEnemy;
  E.hitEnemy = function () {
    const r = E.run, b = r && r.battle;
    if (mainOut(r, b)) return 0;
    return he0.apply(this, arguments);
  };
  const md0 = E.memberDo;
  E.memberDo = function () {
    const r = E.run, b = r && r.battle;
    if (!mainOut(r, b)) return md0.apply(this, arguments);
    const n0 = r.log.length, nm = b.name;
    const out = md0.apply(this, arguments);
    for (let i = Math.max(0, n0 - 1); i < r.log.length; i++) {
      const L = r.log[i]; if (!L || typeof L.text !== 'string') continue;
      L.text = L.text.split(`${nm} 0、`).join('').split(`、${nm} 0`).join('');
    }
    return out;
  };
  // 同伴全倒時那句「身邊沒有幫手了」，主將已經倒下就不說
  const ad0 = E.addDown;
  E.addDown = function () {
    const r = E.run, b = r && r.battle;
    const n0 = r ? r.log.length : 0;
    const out = ad0.apply(this, arguments);
    if (mainOut(r, b) && r.log.length > n0) {
      const L = r.log[r.log.length - 1];
      if (L && /身邊已經沒有幫手了/.test(L.text)) r.log.pop();
    }
    return out;
  };

  // ---------- 纏鬥三十回合：比對面所有人剩下的生命 ----------
  const rd0 = Arena.render;
  Arena.render = function () {
    const r = E.run;
    if (on(r) && !r.battle && !r.over && Arena.b) {
      const b = Arena.b, all = [b, ...(b.adds || [])];
      const left = all.reduce((s, x) => s + Math.max(0, x.hp), 0) / Math.max(1, all.reduce((s, x) => s + x.hpMax, 0));
      const won = left < Math.max(0, r.pool) / r.pool0;
      E.log(`時間到了，街坊們比了比雙方剩下的力氣，${won ? '客棧這邊略勝一籌' : `${b.name}那邊略勝一籌`}。`, 'dim');
      return Arena.end(won);
    }
    return rd0.apply(this, arguments);
  };

  // ---------- 畫面：倒下的主將躺在原地 ----------
  const dr0 = E.draw;
  E.draw = function (g) {
    const r = E.run;
    if (!(on(r) && r.down78) || !g || typeof getCharSprite !== 'function') return dr0.apply(this, arguments);
    const b = r.battle || Arena.b, d = b && typeof ENEMIES !== 'undefined' ? ENEMIES[b.id] : null, look = d && d.look;
    if (!look) return dr0.apply(this, arguments);
    const imgs = new Set();
    let lie = true;
    const gc0 = getCharSprite, own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage, da0 = E.drawAdds;
    getCharSprite = function (lk) {   // eslint-disable-line no-global-assign
      const spr = gc0.apply(this, arguments);
      if (lie && lk === look && spr) { imgs.add(spr.idle); imgs.add(spr.walk); if (spr.walk2) imgs.add(spr.walk2); }
      return spr;
    };
    // 同伴可能和主將長得一樣（幻身），畫同伴的時候不要動
    E.drawAdds = function () { lie = false; try { return da0.apply(this, arguments); } finally { lie = true; } };
    g.drawImage = function (img) {
      if (lie && imgs.has(img) && arguments.length >= 9) {
        const [, sx, sy, sw, sh, dx, dy, dw, dh] = arguments;
        g.save();
        g.globalAlpha *= 0.75;
        g.translate(Math.round(dx + 6), Math.round(dy + dh));
        g.rotate(-Math.PI / 2);
        di0.call(g, img, sx, sy, sw, sh, 0, 0, dw, dh);
        g.restore();
        return;
      }
      return di0.apply(this, arguments);
    };
    try { return dr0.apply(this, arguments); }
    finally { getCharSprite = gc0; E.drawAdds = da0; if (own) g.drawImage = di0; else delete g.drawImage; }   // eslint-disable-line no-global-assign
  };
})();
