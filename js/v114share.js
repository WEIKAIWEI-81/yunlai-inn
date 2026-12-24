// 用途：經營手札分享：分享碼（Pack.zip＋base64url＋校驗碼）、分享連結 `#share=`、分享圖（canvas），別人的手札只能看，不寫存檔。chronicle.js 的手札視窗多兩個鈕
// ============================================================
//  v114：經營手札分享（2026-12-16）
//  ・手札視窗多一個「分享手札」：產生分享碼（手札＋這一輪的概況，壓縮後轉成網址能用的字）
//    可以複製分享碼、複製分享連結（網址後面帶 #share=分享碼），也可以畫成一張分享圖（下載或長按存圖）
//  ・手札視窗也有「看別人的手札」：貼上分享碼或分享連結就能打開
//  ・打開分享連結時（標題畫面或遊戲中）直接跳出那份手札
//  ・別人的手札只能看：只拿來畫畫面，不會寫進 G、存檔或 localStorage，也不能拿來讀檔或繼承
//  ・分享碼帶校驗碼，抄錯、少貼一段時會說「分享碼不完整或抄錯了」，不會打開壞掉的內容
//  ・壓縮用 cycle.js 的 Pack.zip（LZW），再把每個字的 15 位元重新切成 base64url
// ============================================================
const Share114 = {
  PRE: 'YLJ1',
  MAX_CODE: 800000,          // 太長的不收（正常一整輪的手札遠小於這個長度）
  MAX_JSON: 4000000,
  TRIM_AT: 60000,            // 分享碼超過這個長度時，夜探的逐行經過改成只留標題，免得連結太長
  A: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',
  viewing: null,

  // ---------- 編碼 ----------
  sum(s) {   // FNV-1a 32 位元，轉成 base36
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  },
  toB64(z) {
    const A = Share114.A; let out = '', acc = 0, nb = 0;
    for (let i = 0; i < z.length; i++) {
      acc = (acc << 15) | ((z.charCodeAt(i) - 32) & 0x7fff); nb += 15;
      while (nb >= 6) { nb -= 6; out += A[(acc >> nb) & 63]; }
      acc &= (1 << nb) - 1;
    }
    if (nb) out += A[(acc << (6 - nb)) & 63];
    return out;
  },
  fromB64(s) {
    const A = Share114.A; let out = [], acc = 0, nb = 0;
    for (let i = 0; i < s.length; i++) {
      const v = A.indexOf(s[i]); if (v < 0) return null;
      acc = (acc << 6) | v; nb += 6;
      if (nb >= 15) { nb -= 15; out.push(String.fromCharCode(((acc >> nb) & 0x7fff) + 32)); acc &= (1 << nb) - 1; }
    }
    return out.join('');
  },
  encode(obj) {
    const p = Share114.toB64(Pack.zip(JSON.stringify(obj)));
    return `${Share114.PRE}.${Share114.sum(p)}.${p}`;
  },
  // 回傳 { ok: true, data } 或 { ok: false, why }
  decode(text) {
    const bad = { ok: false, why: '分享碼不完整或抄錯了。請重新複製一次完整的分享碼或連結。' };
    let s = String(text == null ? '' : text).trim();
    const m = s.match(/[#&?]share=([^&\s]+)/); if (m) s = m[1];
    try { s = decodeURIComponent(s); } catch (e) { Dbg.err(e); }
    s = s.replace(/\s+/g, '');
    if (!s) return { ok: false, why: '請先貼上分享碼或分享連結。' };
    if (s.length > Share114.MAX_CODE) return { ok: false, why: '這段分享碼太長了，打不開。' };
    const parts = s.split('.');
    if (parts.length !== 3 || parts[0] !== Share114.PRE) return { ok: false, why: '這不是雲來客棧的手札分享碼。' };
    if (Share114.sum(parts[2]) !== parts[1]) return bad;
    let json = null;
    try {
      const z = Share114.fromB64(parts[2]); if (!z) return bad;
      json = Pack.unzip(z);
    } catch (e) { return bad; }
    if (!json || json.length > Share114.MAX_JSON || json[0] !== '{') return bad;
    let d = null;
    try { d = JSON.parse(json); } catch (e) { return bad; }
    if (!Share114.valid(d)) return bad;
    return { ok: true, data: d };
  },
  valid(d) {
    if (!d || typeof d !== 'object' || d.v !== 1 || !d.days || typeof d.days !== 'object' || Array.isArray(d.days)) return false;
    for (const k in d.days) { if (!/^\d{1,4}$/.test(k) || !Array.isArray(d.days[k])) return false; }
    return true;
  },

  // ---------- 打包這一輪的手札（只讀 G，不改） ----------
  snapshot(trim) {
    const D = (G.journal && G.journal.days) || {}, days = {};
    for (const k in D) {
      if (!Array.isArray(D[k]) || !D[k].length) continue;
      days[k] = D[k].map(e => {
        const o = {};
        if (e.x) { o.x = 1; o.i = e.i; o.t = e.t; o.l = trim ? [] : (e.l || []).slice(); if (trim) o.n = (e.l || []).length; return o; }
        if (e.k) { o.k = e.k; o.i = e.i; o.m = Object.assign({}, e.m); o.c = e.c || 0; return o; }
        o.i = e.i; o.t = e.t; return o;
      });
    }
    let ev = null; try { ev = Chronicle.evaluate(); } catch (e) { Dbg.err(e); }
    let T = { biz: 0, rest: 0, ex: 0, ch: 0 }; try { T = Journal.totals(); } catch (e) { Dbg.err(e); }
    const party = [];
    try { for (const id of State.joined()) party.push([State.name(id), State.lv(id)]); } catch (e) { Dbg.err(e); }
    const duel = {};
    for (let m = 1; m <= 12; m++) { const r = G.duelResults && G.duelResults[m]; if (r) duel[m] = r === 'win' ? 1 : r === 'draw' ? 2 : 0; }
    const st = G.stats || {};
    let inn = ''; try { inn = INN_LEVELS[G.innLevel].name; } catch (e) { Dbg.err(e); }
    const now = new Date();
    return {
      v: 1, n: G.playerName || '', c: G.cycle || 1, d: G.day || 0,
      at: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
      rk: ev ? ev.rank.name : '', rs: ev ? ev.rank.stars : 0, inn, il: G.innLevel || 1, rep: Math.round(G.rep || 0), mo: Math.round(G.money || 0),
      dw: st.duelsWon || 0, dl: st.duelsLost || 0, dd: st.duelsDrawn || 0, bq: (typeof Chronicle !== 'undefined' ? Chronicle.banquetWins() : 0),
      t: T, p: party, du: duel, tr: trim ? 1 : 0, days,
    };
  },
  make() {
    let code = Share114.encode(Share114.snapshot(false));
    if (code.length > Share114.TRIM_AT) code = Share114.encode(Share114.snapshot(true));
    return code;
  },
  link(code) {
    let base = '';
    try { base = String(location.href).split('#')[0]; } catch (e) { Dbg.err(e); }
    return `${base}#share=${code}`;
  },

  // ---------- 畫面 ----------
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t == null ? '' : t)) : String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  num(x) { x = Number(x); return Number.isFinite(x) ? Math.round(x) : 0; },
  stars(n) { n = Math.max(0, Math.min(5, Share114.num(n))); return '★'.repeat(n) + '☆'.repeat(5 - n); },
  entryText(e) {
    const kv = (m, one) => Object.entries(m && typeof m === 'object' ? m : {}).map(([n, k]) => one && Share114.num(k) <= 1 ? String(n) : `${n}×${Share114.num(k)}`).join('、');
    if (e.k === 'buy') return `採買：${kv(e.m)}${e.c ? `（共 ${Share114.num(e.c)} 文）` : ''}`;
    if (e.k === 'plant') return `田園播種：${kv(e.m, true)}${e.c ? `（種子 ${Share114.num(e.c)} 文）` : ''}`;
    if (e.k === 'harvest') return `田園收成：${kv(e.m)}`;
    return String(e.t == null ? '' : e.t);
  },
  dateOf(d) {
    try { return State.dateStr(d); } catch (e) { return ''; }
  },
  head(d) {
    const E = Share114.esc, N = Share114.num, T = d.t || {};
    const party = (Array.isArray(d.p) ? d.p : []).slice(0, 40).map(x => `<span>${E(x && x[0])}<small>Lv ${N(x && x[1])}</small></span>`).join('');
    const duel = [];
    for (let m = 1; m <= 12; m++) { const r = d.du ? d.du[m] : undefined; duel.push(`<i class="${r === 1 ? 'w' : r === 0 ? 'l' : r === 2 ? 'd' : ''}" title="${CN_NUM[m]}月">${r === 1 ? '勝' : r === 0 ? '敗' : r === 2 ? '平' : '－'}</i>`); }
    return `<div class="sh114-card">
      <div class="sh114-t"><b>${E(d.n || '無名掌櫃')}</b> 的經營手札<small>第 ${N(d.c) || 1} 周目・記到第 ${N(d.d) + 1} 天${d.at ? `・${E(d.at)} 分享` : ''}</small></div>
      ${d.rk ? `<div class="sh114-rk">${Share114.stars(d.rs)} ${E(d.rk)}</div>` : ''}
      <div class="sh114-st"><span>客棧<b>${E(d.inn || '')}</b></span><span>名聲<b>${N(d.rep)}</b></span><span>銀兩<b>${N(d.mo)}</b></span>
        <span>營業<b>${N(T.biz)} 天</b></span><span>公休<b>${N(T.rest)} 天</b></span><span>夜探<b>${N(T.ex)} 次</b></span>
        <span>踢館<b>${N(d.dw)} 勝 ${N(d.dl)} 敗${d.dd > 0 ? ` ${N(d.dd)} 平` : ''}</b></span><span>包場成功<b>${N(d.bq)} 次</b></span></div>
      <div class="sh114-du"><em>踢館</em>${duel.join('')}</div>
      ${party ? `<div class="sh114-pt"><em>夥伴</em>${party}</div>` : ''}
    </div>`;
  },
  html(d) {
    const E = Share114.esc, D = d.days || {};
    const li = (e) => {
      if (!e || typeof e !== 'object') return '';
      if (e.x) {
        const L = Array.isArray(e.l) ? e.l : [];
        const n = L.length || Share114.num(e.n);
        return L.length
          ? `<li class="jx"><details><summary><i>${E(e.i)}</i>${E(e.t)} <small>（${L.length} 則，點開看經過）</small></summary><ul>${L.map(t => `<li>${E(t)}</li>`).join('')}</ul></details></li>`
          : `<li class="jx"><i>${E(e.i)}</i>${E(e.t)}${n ? ` <small>（${n} 則經過沒有放進分享碼）</small>` : ''}</li>`;
      }
      return `<li><i>${E(e.i)}</i>${E(Share114.entryText(e))}</li>`;
    };
    const DPM = typeof DAYS_PER_MONTH !== 'undefined' ? DAYS_PER_MONTH : 10;
    const keys = Object.keys(D).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
    let body = '';
    for (let m = 1; m <= 12; m++) {
      const ds = keys.filter(k => k >= (m - 1) * DPM && k < m * DPM && D[k].length);
      if (!ds.length) continue;
      body += `<details class="jm"><summary>${CN_NUM[m]}月 <small>（${ds.length} 天有記錄）</small></summary>${ds.map(k => {
        let fest = null; try { fest = State.festival(k); } catch (e) { Dbg.err(e); }
        return `<div class="jd"><b class="jd-date">第 ${k + 1} 天・${E(Share114.dateOf(k))}${fest ? `・${E(fest.name)}` : ''}</b><ul>${D[k].slice(0, 200).map(li).join('')}</ul></div>`;
      }).join('')}</details>`;
    }
    return `<h2>📜 別人的經營手札</h2><p class="hint">這是別人分享的手札，只能看，不會影響你的存檔。</p>
      ${Share114.head(d)}${d.tr ? '<p class="hint sh114-note">手札太長，夜探的逐行經過沒有放進分享碼。</p>' : ''}
      <div class="journal sh114-j">${body || '<p class="hint">這份手札還沒有記錄</p>'}</div>`;
  },
  show(d) {
    Share114.viewing = d;
    UI.modal(Share114.html(d), [{ text: '產生這份的分享圖', fn: () => Share114.imageUI(d) }, { text: '闔上', cls: 'primary' }], { wide: true, cls: 'sh114-modal' });
  },

  // ---------- 分享、匯入的視窗 ----------
  openShare() {
    if (typeof Journal === 'undefined' || !Journal.ok()) return;
    let code = '';
    try { code = Share114.make(); } catch (e) { UI.toast('產生分享碼失敗了', 'bad'); return; }
    Share114.code = code;
    const len = code.length;
    UI.modal(`<h2>分享手札</h2>
      <p class="hint">把分享碼或連結傳給別人，對方在手札裡按「看別人的手札」貼上，或直接打開連結，就能看到你這一輪怎麼經營的。對方只能看，不會動到任何人的存檔。</p>
      <textarea class="sh114-code" readonly rows="4">${Share114.esc(code)}</textarea>
      <p class="hint sh114-len">分享碼長度 ${len} 字${len > Share114.TRIM_AT ? '（太長了，夜探的逐行經過已經省略）' : ''}</p>
      <div class="sh114-btns"><button class="btn" data-act="sh114" data-k="code">複製分享碼</button><button class="btn" data-act="sh114" data-k="link">複製分享連結</button><button class="btn" data-act="sh114" data-k="img">產生分享圖</button></div>`,
    [{ text: '返回手札', fn: () => Journal.open() }, { text: '闔上', cls: 'primary' }], { cls: 'sh114-modal' });
  },
  openImport() {
    UI.modal(`<h2>看別人的手札</h2>
      <p class="hint">貼上別人給你的分享碼或分享連結。只會打開來看，不會影響你的存檔。</p>
      <textarea class="sh114-in" rows="4" placeholder="把分享碼或連結貼在這裡"></textarea>
      <p class="sh114-why bad"></p>
      <div class="sh114-btns"><button class="btn primary" data-act="sh114" data-k="read">打開</button></div>`,
    [{ text: '返回手札', fn: () => Journal.open() }, { text: '闔上' }], { cls: 'sh114-modal' });
  },
  read() {
    const ta = document.querySelector('#modal .sh114-in'), why = document.querySelector('#modal .sh114-why');
    const r = Share114.decode(ta ? ta.value : '');
    if (!r.ok) { if (why) why.textContent = r.why; return; }
    Share114.show(r.data);
  },
  copy(text, okMsg) {
    const done = () => UI.toast(okMsg, 'good');
    const fallback = () => {
      try {
        const t = document.createElement('textarea');
        t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.left = '-9999px';
        document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
        const ok = document.execCommand('copy'); t.remove();
        if (ok) done(); else UI.toast('沒辦法自動複製，請長按上面的分享碼自己複製。', 'bad');
      } catch (e) { UI.toast('沒辦法自動複製，請長按上面的分享碼自己複製。', 'bad'); }
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    } catch (e) { fallback(); }
  },

  // ---------- 分享圖 ----------
  font(px, bold) {
    let fam = '"Cubic11", sans-serif';
    try { const f = getComputedStyle(document.body).fontFamily; if (f) fam = f; } catch (e) { Dbg.err(e); }
    return `${bold ? 'bold ' : ''}${px}px ${fam}`;
  },
  // 從手札挑出重要的事（夥伴加入、客棧升級、劇情抉擇），最多 n 件
  picks(d, n) {
    const out = [], D = d.days || {};
    const keys = Object.keys(D).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
    for (const k of keys) for (const e of D[k] || []) {
      if (e && !e.x && !e.k && ['🤝', '🏮', '💭'].includes(e.i)) out.push(`第 ${k + 1} 天　${String(e.t || '')}`);
    }
    return out.length > n ? out.slice(out.length - n) : out;
  },
  draw(d) {
    const W = 720, N = Share114.num, T = d.t || {};
    const party = (Array.isArray(d.p) ? d.p : []).slice(0, 24);
    const ev = Share114.picks(d, 14);
    const H = 330 + Math.ceil(party.length / 4) * 30 + ev.length * 26 + 70;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    c.save();
    try {
      c.fillStyle = '#3a2414'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#f8ecd0'; c.fillRect(12, 12, W - 24, H - 24);
      c.strokeStyle = '#c9a24a'; c.lineWidth = 3; c.strokeRect(18, 18, W - 36, H - 36);
      c.textBaseline = 'top'; c.fillStyle = '#5a2a14';
      c.font = Share114.font(30, true); c.fillText('雲來客棧・經營手札', 40, 36);
      c.font = Share114.font(18); c.fillStyle = '#3a2a20';
      c.fillText(`${String(d.n || '無名掌櫃')}　第 ${N(d.c) || 1} 周目・記到第 ${N(d.d) + 1} 天${d.at ? '・' + d.at : ''}`, 40, 80);
      let y = 112;
      if (d.rk) { c.font = Share114.font(24, true); c.fillStyle = '#a0301c'; c.fillText(`${Share114.stars(d.rs)}  ${d.rk}`, 40, y); y += 40; }
      c.font = Share114.font(17); c.fillStyle = '#3a2a20';
      const cells = [['客棧', d.inn || ''], ['名聲', N(d.rep)], ['銀兩', N(d.mo)], ['營業', `${N(T.biz)} 天`], ['公休', `${N(T.rest)} 天`], ['夜探', `${N(T.ex)} 次`], ['踢館', `${N(d.dw)} 勝 ${N(d.dl)} 敗${d.dd > 0 ? ` ${N(d.dd)} 平` : ''}`], ['包場成功', `${N(d.bq)} 次`]];
      cells.forEach(([k, v], i) => { const x = 40 + (i % 4) * 162, yy = y + Math.floor(i / 4) * 30; c.fillStyle = '#8a6a40'; c.fillText(k, x, yy); c.fillStyle = '#3a2a20'; c.fillText(String(v), x + c.measureText(k).width + 8, yy); });
      y += 70;
      c.fillStyle = '#8a6a40'; c.fillText('踢館', 40, y);
      for (let m = 1; m <= 12; m++) {
        const r = d.du ? d.du[m] : undefined, x = 90 + (m - 1) * 48;
        c.fillStyle = r === 1 ? '#3a7a3a' : r === 0 ? '#a0301c' : r === 2 ? '#8a6a30' : '#c8b890'; c.fillRect(x, y - 2, 40, 24);
        c.fillStyle = '#fff'; c.font = Share114.font(14); c.fillText(`${m}月${r === 1 ? '勝' : r === 0 ? '敗' : r === 2 ? '平' : ''}`, x + 3, y + 3);
      }
      y += 40; c.font = Share114.font(17);
      if (party.length) {
        c.fillStyle = '#8a6a40'; c.fillText('夥伴', 40, y); y += 28; c.fillStyle = '#3a2a20';
        party.forEach((p, i) => { c.fillText(`${String(p && p[0])} Lv ${N(p && p[1])}`, 40 + (i % 4) * 162, y + Math.floor(i / 4) * 30); });
        y += Math.ceil(party.length / 4) * 30 + 10;
      }
      if (ev.length) {
        c.fillStyle = '#8a6a40'; c.fillText('這一輪的大事', 40, y); y += 28; c.fillStyle = '#3a2a20'; c.font = Share114.font(15);
        for (const t of ev) { let s = t; while (s.length > 4 && c.measureText(s).width > W - 90) s = s.slice(0, -2); if (s !== t) s += '…'; c.fillText(s, 40, y); y += 26; }
      }
      c.font = Share114.font(13); c.fillStyle = '#8a6a40'; c.fillText('完整手札請用分享碼或分享連結打開', 40, H - 50);
    } finally { c.restore(); }
    return cv;
  },
  imageUI(d) {
    let url = '';
    try { url = Share114.draw(d || Share114.snapshot(true)).toDataURL('image/png'); } catch (e) { UI.toast('分享圖畫不出來', 'bad'); return; }
    UI.modal(`<h2>分享圖</h2><p class="hint">電腦可以按下載；手機長按圖片存到相簿。</p>
      <img class="sh114-img" src="${url}" alt="經營手札分享圖">
      <div class="sh114-btns"><a class="btn" href="${url}" download="雲來客棧-經營手札.png">下載圖片</a></div>`,
    [{ text: '闔上', cls: 'primary' }], { cls: 'sh114-modal' });
  },

  // ---------- 開啟分享連結 ----------
  fromHash(live) {
    let h = '';
    try { h = String(location.hash || ''); } catch (e) { Dbg.err(e); }
    if (!/^#share=/.test(h)) return;
    const r = Share114.decode(h);
    try { history.replaceState(null, '', String(location.href).split('#')[0]); } catch (e) { Dbg.err(e); }
    if (typeof UI === 'undefined' || !UI.modal) return;
    // 遊戲進行中貼的：正在等玩家選的視窗（營業事件、打烊結算）被蓋掉的話，那一天會走不下去
    if (live && Game.phase !== 'title' && (UI.dlg || document.querySelector('#modal.show, #overlay.show'))) return UI.toast('先把眼前的事情做完，再貼一次連結');
    if (!r.ok) { UI.modal(`<h2>手札分享</h2><p>${Share114.esc(r.why)}</p>`, [{ text: '知道了', cls: 'primary' }]); return; }
    Share114.show(r.data);
  },
};
if (typeof window !== 'undefined') window.Share114 = Share114;

(function () {
  if (typeof UI === 'undefined' || !UI.onAct) return;
  UI.onAct('sh114', function (a, ds, el, next) {
    const k = ds && ds.k;
    if (k === 'code') return Share114.copy(Share114.code || '', '分享碼複製好了');
    if (k === 'link') return Share114.copy(Share114.link(Share114.code || ''), '分享連結複製好了');
    if (k === 'img') return Share114.imageUI(null);
    if (k === 'read') return Share114.read();
    if (k === 'share') return Share114.openShare();
    if (k === 'import') return Share114.openImport();
    return next();
  }, 'v114share.js');
  if (typeof window !== 'undefined' && window.addEventListener) {
    Boot.onLoad(() => setTimeout(() => { try { Share114.fromHash(); } catch (e) { Dbg.err(e); } }, 600));
    window.addEventListener('hashchange', () => { try { Share114.fromHash(true); } catch (e) { Dbg.err(e); } });
  }
})();
