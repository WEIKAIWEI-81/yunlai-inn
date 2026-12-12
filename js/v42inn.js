// ============================================================
//  v42c：夜晚的客棧畫面
//  ・今晚找他閒聊會有特別的事（夥伴卡「閒聊」鈕上有 ✦ 的人），頭上亮一個 ✦ 泡泡
//  ・有人來訪時，來訪的人站在門口，頭上有「來訪」泡泡
//  ・點畫面上的人（或泡泡），右邊／下面的夜晚頁會捲到他的卡片並閃一下；停在「劇情」分頁時先切回「夜晚」
//  （載入順序：… → v42aff → v42inn）
// ============================================================

const Inn42 = {
  DOOR: { x: 34, y: 162, dx: 14 },
  sig: '',
  layer() {
    let l = document.getElementById('inn42');
    if (!l) {
      const wrap = document.getElementById('stage-wrap'); if (!wrap) return null;
      l = document.createElement('div'); l.id = 'inn42'; wrap.appendChild(l);
    }
    return l;
  },
  on() {
    if (typeof Game === 'undefined' || Game.phase !== 'night' || typeof G === 'undefined' || !G) return false;
    if (typeof Explore !== 'undefined' && Explore.run) return false;
    if (typeof UI !== 'undefined' && UI.floor2 && State.has2F && State.has2F()) return false;
    return true;
  },
  mark(id) {
    if (!id || id === 'player' || typeof MateQuest === 'undefined' || !MateQuest.mark) return null;
    try { return MateQuest.mark(id); } catch (e) { return null; }
  },
  name(id) { try { return State.name(id); } catch (e) { return COMPANIONS[id] ? COMPANIONS[id].name : ''; } },
  // 畫面上每個人：一個點得到的框，必要時加一個泡泡（位置用百分比，畫面縮放時不用重算）
  rebuild() {
    const l = Inn42.layer(); if (!l || !Inn42.on()) return;
    const list = (Game.idleWorkers || []).filter(e => e && e.id && !e.moving && e.x < SCENE.F2);
    const sig = list.map(e => [e.id, Math.round(e.x), Math.round(e.y), e.visitor ? 'v' : Inn42.mark(e.id) ? 'm' : ''].join(':')).join('|');
    if (sig === Inn42.sig && l.childElementCount) return;
    Inn42.sig = sig;
    const pct = (v, n) => (v / n * 100).toFixed(2) + '%';
    l.innerHTML = list.map(e => {
      const vis = !!e.visitor, rid = vis ? e.id.slice(2) : e.id, m = vis ? null : Inn42.mark(e.id);
      const nm = U.esc(Inn42.name(rid));
      const tip = vis ? `${nm}來訪` : m ? `${nm}（今晚找${typeof Sex33 !== 'undefined' && Sex33.of(rid) === 'f' ? '她' : '他'}閒聊會有特別的事）` : nm;   // v55：女性角色用「她」
      const box = `<button class="p42" data-act="inn42" data-id="${e.id}" title="${tip}" aria-label="${tip}" style="left:${pct(e.x, 320)};top:${pct(e.y + 1, 180)}"></button>`;
      const bub = vis ? `<button class="m42 vis" data-act="inn42" data-id="${e.id}" title="${tip}" style="left:${pct(e.x, 320)};top:${pct(e.y - 19, 180)}">來訪</button>`
        : m ? `<button class="m42" data-act="inn42" data-id="${e.id}" title="${tip}" style="left:${pct(e.x, 320)};top:${pct(e.y - 19, 180)}">✦</button>` : '';
      return box + bub;
    }).join('');
  },
  // 每一格畫面：圖層對齊畫布、該藏就藏
  sync() {
    const l = Inn42.layer(); if (!l) return;
    if (!Inn42.on()) { if (l.style.display !== 'none') l.style.display = 'none'; return; }
    const cv = document.getElementById('scene'); if (!cv) return;
    if (l.style.display === 'none') { l.style.display = ''; Inn42.sig = ''; Inn42.rebuild(); }
    const box = [cv.offsetLeft, cv.offsetTop, cv.offsetWidth, cv.offsetHeight];
    const k = box.join(',');
    if (l.dataset.box !== k) {
      l.dataset.box = k;
      l.style.left = box[0] + 'px'; l.style.top = box[1] + 'px'; l.style.width = box[2] + 'px'; l.style.height = box[3] + 'px';
      l.style.fontSize = Math.max(10, Math.min(15, box[2] / 34)) + 'px';
    }
  },
  // 捲到他的卡片
  jump(eid) {
    if (!eid || typeof Game === 'undefined' || Game.phase !== 'night') return;
    if (typeof Night42 !== 'undefined' && Night42.tab === 'story') Night42.pick('night');
    const vis = eid.indexOf('v:') === 0, id = vis ? eid.slice(2) : eid;
    const q = (a) => document.querySelector(`#panel .night-panel [data-act="${a}"][data-id="${id}"]`);
    const b = vis ? q('visitorTalk') : (q('chat') || q('train'));
    const card = b && b.closest('.ccard, .lcard');
    if (!card) { UI.toast(`${Inn42.name(id)}現在不方便`); return; }
    card.scrollIntoView({ block: 'center' });
    card.classList.remove('hl42'); void card.offsetWidth; card.classList.add('hl42');
    clearTimeout(Inn42._hl); Inn42._hl = setTimeout(() => card.classList.remove('hl42'), 1800);
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const install = () => {
    if (typeof Game === 'undefined' || !Game.refreshIdle || Game.refreshIdle._i42) return;
    // 來訪的人站在門口
    const ri0 = Game.refreshIdle;
    Game.refreshIdle = function () {
      const out = ri0.apply(this, arguments);
      try {
        if (this.phase === 'night' && G && Array.isArray(this.idleWorkers)) {
          this.idleWorkers = this.idleWorkers.filter(e => !(e && e.visitor));
          const vs = (G.visitors || []).filter(v => v && !G.companions[v.id] && LOOKS[v.id]);
          vs.forEach((v, i) => this.idleWorkers.push({ id: 'v:' + v.id, look: LOOKS[v.id], x: Inn42.DOOR.x + i * Inn42.DOOR.dx, y: Inn42.DOOR.y, moving: false, phase: Math.random() * 10, visitor: true }));
        }
        Inn42.rebuild();
      } catch (e) { }
      return out;
    };
    Game.refreshIdle._i42 = true;
    if (typeof UI !== 'undefined') {
      const ss0 = UI.syncSpeech;
      UI.syncSpeech = function () { const out = ss0.apply(this, arguments); try { Inn42.sync(); } catch (e) { } return out; };
      const act0 = UI.act;
      UI.act = function (a, ds) {
        if (a === 'inn42') { Inn42.jump(ds.id); return; }
        return act0.apply(this, arguments);
      };
    }
  };
  window.addEventListener('load', () => setTimeout(install, 0));
})();
