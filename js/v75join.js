// ============================================================
//  v75：夥伴加入時跳出介紹卡（跟得到道具一樣的大框）
//  ・「XXX 成為夥伴了！」＋頭像、稱號、品級、系別、職責、簡介
//  ・現在的經營能力、戰鬥能力、生命，和一加入就會的技能
//  ・遊戲進行中才跳；開新局、讀檔、換周目時一起回來的人不跳
//  ・同一個人一輪只跳一次；跟加入時的對話一起出現時，等對話說完才跳
//  ・v84：開場就在店裡的阿蓮、蘇嵐，開場對話說完也各跳一張，教學說完就出現（阿蓮本來就是客棧的廚娘，寫「留下來掌勺了」）
// ============================================================
const Join75 = {
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t == null ? '' : t)) : String(t == null ? '' : t); },
  tx(t) { return typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(String(t || ''), 'narr') : String(t || ''); },
  // 經營能力（面板數字）
  biz(id) {
    const a = State.effAttr(id) || {}, out = [];
    for (const k of ['cook', 'speed', 'charm', 'str', 'art']) if (a[k] != null) out.push([ATTRS[k] || k, Math.round(a[k] * 10)]);
    return out;
  },
  // 戰鬥能力（面板數字）
  fight(id) {
    const out = [];
    try { const e = Martial.eff999(id); for (const k in CB) if (e[k] != null) out.push([CB[k], Math.round(e[k])]); } catch (e) { }
    try { out.push(['生命', typeof HP48 !== 'undefined' ? HP48.max(id) : State.maxSta(id)]); } catch (e) { }
    return out;
  },
  grid(rows) { return `<div class="jn75-grid">${rows.map(([k, v]) => `<span><i>${Join75.esc(k)}</i><b>${v}</b></span>`).join('')}</div>`; },
  skills(id) {
    let L = []; try { L = Skills.learned(id); } catch (e) { }
    if (!L.length) return '<p class="jn75-none">還沒有學會技能</p>';
    return `<div class="jn75-sk">${L.map(s => {
      let im = ''; try { im = typeof SKI47 !== 'undefined' && SKI47.img ? SKI47.img(s, id, 26) : ''; } catch (e) { }
      return `<span title="${Join75.esc(Join75.tx(s.desc))}">${im}<b>${Join75.esc(s.name)}</b><small>${s.kind === 'active' ? '主動' : '被動'}</small></span>`;
    }).join('')}</div>`;
  },
  html(id) {
    return `<div class="jn75">
      <div class="jn75-h">經營能力</div>${Join75.grid(Join75.biz(id))}
      <div class="jn75-h">戰鬥能力</div>${Join75.grid(Join75.fight(id))}
      <div class="jn75-h">一加入就會的技能</div>${Join75.skills(id)}
    </div>`;
  },
  show(id, title, onClose) {
    const d = COMPANIONS[id];
    if (!d || id === 'player' || typeof Fanfare === 'undefined') { if (onClose) onClose(); return; }
    const name = State.name(id);
    let lv = 1; try { lv = State.lv(id); } catch (e) { }
    Fanfare.once(`join75:${id}`, {
      kind: 'mate', who: id, title: title || `${name} 成為夥伴了！`, name, icon: '',
      sub: `${d.title || ''}　Lv ${lv}`, desc: d.bio || '', mate75: id,
    }, onClose);
  },
  // v84：開場對話說完，店裡原本就有的阿蓮、蘇嵐也跳卡（作者 2026-12-13）。卡片排進佇列，有對話在跑就等對話說完
  // 二周目以後兩人改成一月初一早上上門（v52return），加入時照一般的卡跳，這裡找不到人就不跳
  starters() {
    if (typeof Fanfare === 'undefined' || !Fanfare.live() || typeof G === 'undefined' || !G || !G.companions) return;
    for (const id of ['lian', 'qing']) if (G.companions[id]) Join75.show(id, id === 'lian' ? `${State.name('lian')} 留下來掌勺了！` : null);
  },
};
if (typeof window !== 'undefined') window.Join75 = Join75;

(function () {
  if (typeof Fanfare === 'undefined' || typeof State === 'undefined') return;
  Fanfare.KIND.mate = { label: '新夥伴', icon: '' };
  // 卡片畫好以後，補上品級標籤、能力和技能
  const pump0 = Fanfare.pump;
  Fanfare.pump = function () {
    const out = pump0.apply(this, arguments);
    try {
      const it = Fanfare.cur, id = it && it.o && it.o.mate75;
      const card = id && document.querySelector('#fanfare .ff-card');
      if (card && !card.querySelector('.jn75')) {
        const sub = card.querySelector('.ff-sub');
        if (sub && typeof Roster !== 'undefined' && Roster.badge) sub.insertAdjacentHTML('afterend', Roster.badge(id));
        const more = card.querySelector('.ff-more');
        if (more) more.insertAdjacentHTML('beforebegin', Join75.html(id)); else card.insertAdjacentHTML('beforeend', Join75.html(id));
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('join75', e); }
    return out;
  };
  // 加入的那一刻：先把人加進去，等這一輪的事情都算完（技能、能力、繼承）再跳
  const install = () => {
    if (State.addCompanion._jn75) return;
    const add0 = State.addCompanion;
    State.addCompanion = function (g, id) {
      const had = !!(g && g.companions && g.companions[id]);
      const out = add0.apply(this, arguments);
      try {
        if (!had && g && typeof G !== 'undefined' && g === G && id !== 'player' && G.companions[id] && Fanfare.live()) setTimeout(() => { if (G && G.companions[id]) Join75.show(id); }, 0);
      } catch (e) { }
      return out;
    };
    State.addCompanion._jn75 = true;
  };
  install();   // 跳卡排在 setTimeout 之後，其他檔案包在裡面或外面都一樣
})();
