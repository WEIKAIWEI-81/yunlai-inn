// ============================================================
//  v42：支線進度的提示
//   原本用畫面最上方的小提示，一下就消失，常常沒看到。
//   改成畫面下方的一張卷軸卡：寫著哪一條支線、走到第幾步，停留久一點，點一下就收起。
//   有對話框的時候貼在對話框上面；好幾張一起來就一張接一張。
// ============================================================
const Note42 = {
  q: [], cur: null, timer: 0,
  STAY: 5200,
  // o：{ head, title, n, total, sub, done }
  show(o) {
    if (typeof document === 'undefined' || !document.body) return;
    Note42.q.push(o);
    if (!Note42.cur) Note42.next();
  },
  html(o) {
    const pips = o.total ? `<span class="qn42-pips">${Array.from({ length: o.total }, (_, i) => `<i class="${i < o.n ? 'on' : ''}"></i>`).join('')}<em>${o.n}/${o.total}</em></span>` : '';
    return `<div class="qn42-ic">📜</div><div class="qn42-b"><small>${o.head}</small><b>${o.title}</b>${pips}${o.sub ? `<span class="qn42-sub">${o.sub}</span>` : ''}</div>`;
  },
  place(d) {
    const dlg = document.getElementById('dialog');
    const open = dlg && getComputedStyle(dlg).display !== 'none' && dlg.offsetHeight > 0;
    d.style.bottom = open ? (dlg.offsetHeight + 8) + 'px' : '';
  },
  next() {
    const o = Note42.q.shift();
    if (!o) { Note42.cur = null; return; }
    const d = document.createElement('div');
    d.className = 'qn42' + (o.done ? ' done' : '');
    d.innerHTML = Note42.html(o);
    d.title = '點一下收起';
    Note42.place(d);
    document.body.appendChild(d);
    Note42.cur = d;
    if (typeof Sfx !== 'undefined' && Sfx.play) { try { Sfx.play(o.done ? 'levelup' : 'reveal'); } catch (e) { /* 沒有音效就算了 */ } }
    const close = () => {
      if (Note42.cur !== d) return;
      clearTimeout(Note42.timer);
      d.classList.add('out');
      setTimeout(() => { d.remove(); Note42.cur = null; Note42.next(); }, 320);
    };
    d.addEventListener('click', close);
    Note42.timer = setTimeout(close, Note42.STAY);
  },
  // 各支線用的寫法
  mate(id, title, n, total) { Note42.show({ head: '專屬支線', title: `${State.name(id)}・${title}`, n, total }); },
  mateDone(id, title) { Note42.show({ head: '專屬支線完成', title: `${State.name(id)}・${title}`, sub: '夥伴卡上多了「身世」', done: true }); },
  mateTask(id, title) { Note42.show({ head: '專屬支線', title: `${State.name(id)}・${title}`, sub: `事情辦妥了，夜裡找${State.name(id)}聊聊` }); },
  ens(name, n, total) { Note42.show({ head: '共同支線', title: name, n, total }); },
  ensDone(name) { Note42.show({ head: '共同支線完成', title: name, done: true }); },
  ensTalk(name) { Note42.show({ head: '共同支線', title: name, sub: '今晚的事，回去之後找他們聊聊' }); },
};
