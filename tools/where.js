// 找程式：給一個名字，列出它在哪裡定義、被哪些地方換掉（包一層）、哪些地方改它的內容。
// 不用開遊戲，直接掃 index.html 載入的檔案，照載入順序列出，後面的蓋前面的。
//
//   node tools/where.js Explore.win        → 這個函式的定義和每一層包裝（檔案:行號，由內到外）
//   node tools/where.js SK97               → 這個全域在哪裡宣告、哪些檔案改它的欄位
//   node tools/where.js 半夜出診            → 找文字（遊戲裡看到的字、註解都算）
//   node tools/where.js --section v104guest → 合併檔裡某一段（原本的檔名）在哪個檔案第幾行到第幾行
//   node tools/where.js --sections          → 每個合併檔裡有哪幾段
//   node tools/where.js --files             → 檔案索引：每支檔案、每一段的用途（從程式裡的「// 用途：」和段落標題讀出來）
//   node tools/where.js --files 關鍵字       → 只列用途或名字裡有這個關鍵字的
//   node tools/where.js Explore.win --full  → 把原本的函式和每一層的完整程式照執行順序印出來（由外到內），不用一個一個檔案打開
//
// 純讀取，不改任何檔案。
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="(js\/[^"?]+\.js)/g)].map((m) => m[1]);
const args = process.argv.slice(2);
if (!args.length) { console.log('用法：node tools/where.js 名字｜文字｜--section 段名｜--sections'); process.exit(0); }
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const src = {}; for (const f of files) src[f] = fs.readFileSync(path.join(root, f), 'utf8').split('\n');

// 合併檔裡的段落標記：// ===== 段名（原本的檔名）=====
const SEC = /^\/\/ =====+ \[([^\]]+)\]/;
function sections(f) {
  const out = []; const L = src[f];
  for (let i = 0; i < L.length; i++) { const m = L[i].match(SEC); if (m) { if (out.length) out[out.length - 1].to = i; out.push({ name: m[1], from: i + 1, to: L.length }); } }
  return out;
}
const secOf = (f, line) => { const s = sections(f).filter((x) => line >= x.from && line <= x.to).pop(); return s ? `〔${s.name}〕` : ''; };
const show = (f, i) => `  ${f}:${i + 1} ${secOf(f, i + 1)}  ${src[f][i].trim().slice(0, 110)}`;

// 用途：段落標題那一行；標題被截短（有「…」）時，下一行的「// 用途：」是完整版。獨立檔案看第一行的「// 用途：」
const purposeOf = (f, sec) => {
  const L = src[f];
  if (!sec) return (L[0] || '').startsWith('// 用途：') ? L[0].slice(6) : '';
  const head = (L[sec.from - 1].match(/\] (.*?) =====+\s*$/) || [])[1] || '';
  return (L[sec.from] || '').startsWith('// 用途：') ? L[sec.from].slice(6) : head;
};
const FULL = args.includes('--full');
if (FULL) args.splice(args.indexOf('--full'), 1);
if (args[0] === '--files') {
  const kw = args[1];
  const hit = (name, text) => !kw || name.includes(kw) || text.includes(kw);
  for (const f of files) {
    const secs = sections(f), kb = Math.round(fs.statSync(path.join(root, f)).size / 1024);
    if (!secs.length) { const t = purposeOf(f); if (hit(f, t)) console.log(`${f}（${kb} KB）${kw ? t : t.slice(0, 120)}`); continue; }
    const rows = secs.filter((x) => hit(x.name, purposeOf(f, x)));
    if (!rows.length) continue;
    console.log(`${f}（${kb} KB，${secs.length} 段）`);
    for (const x of rows) { const t = purposeOf(f, x); console.log(`   ${x.name.replace(/\.js$/, '')} 第 ${x.from}～${x.to} 行　${kw ? t : t.slice(0, 100)}`); }
  }
  process.exit(0);
}
// 從第 i 行開始的一整個函式或敘述：同一行就結束的只印那一行，否則印到縮排一樣的結尾那一行
const block = (f, i) => {
  const L = src[f], ind = L[i].match(/^\s*/)[0];
  const bal = (t) => { let n = 0; for (const c of t.replace(/(['"`])(?:\\.|(?!\1).)*\1/g, '')) { if ('({['.includes(c)) n++; else if (')}]'.includes(c)) n--; } return n; };
  let n = bal(L[i]), j = i;
  while (n > 0 && j + 1 < L.length && j - i < 400) { j++; n += bal(L[j]); if (n <= 0 && L[j].startsWith(ind) && !/^\s/.test(L[j].slice(ind.length))) break; }
  return L.slice(i, j + 1).map((l, k) => `${String(i + 1 + k).padStart(6)}  ${l}`).join('\n');
};
if (args[0] === '--sections') {
  for (const f of files) { const s = sections(f); if (s.length) console.log(`${f}（${s.length} 段）\n   ` + s.map((x) => `${x.name}:${x.from}`).join('  ')); }
  process.exit(0);
}
if (args[0] === '--section') {
  const want = (args[1] || '').replace(/\.js$/, '');
  for (const f of files) for (const s of sections(f)) if (s.name.replace(/\.js$/, '') === want) console.log(`${f} 第 ${s.from}～${s.to} 行\n用途：${purposeOf(f, s)}`);
  for (const f of files) if (path.basename(f, '.js') === want) console.log(`${f}（獨立的檔案）`);
  process.exit(0);
}

const q = args.join(' ');
const m = q.match(/^([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?$/);
if (!m) {   // 不是識別字：當成文字找
  let n = 0;
  for (const f of files) src[f].forEach((l, i) => { if (l.includes(q) && n++ < 80) console.log(show(f, i)); });
  console.log(n ? `共 ${n} 處${n > 80 ? '（只列前 80）' : ''}` : '找不到');
  process.exit(0);
}
const [, obj, key] = m;
const hits = { def: [], wrap: [], set: [], use: 0 };
if (key) {
  // 物件上的方法或欄位：定義（物件字面值裡的 key(...) 或 key: ）、整個換掉（Obj.key = ）、別名（E.key = ，E 是 Explore 的別名）
  const alias = obj === 'Explore' ? '(?:Explore|E)' : esc(obj);
  const reAssign = new RegExp(`(?:^|[^\\w$.])${alias}\\.${esc(key)}\\s*=[^=]`);
  const reSave = new RegExp(`=\\s*${alias}\\.${esc(key)}\\s*[;,]`);
  const reDef = new RegExp(`^\\s{0,4}(?:async\\s+)?${esc(key)}\\s*(?:\\(|:\\s*(?:async\\s+)?(?:function|\\())`);
  // 物件字面值從哪裡開始：宣告，或 Object.assign(物件, {（可以縮在別的函式裡，前面也可以有 if (…)）；到縮排一樣的 } 為止
  const reDecl = new RegExp(`^(\\s*)(?:(?:const|let|var)\\s+${esc(obj)}\\s*=|(?:if \\(.*\\) )?Object\\.assign\\(${alias}\\s*,)`);
  for (const f of files) {
    let inObj = null;
    src[f].forEach((l, i) => {
      const d = l.match(reDecl); if (d) inObj = d[1]; else if (inObj != null && l.startsWith(inObj + '}') && /^}\)?;?\s*$/.test(l.slice(inObj.length))) inObj = null;
      if (inObj != null && reDef.test(l)) hits.def.push(show(f, i));
      if (f !== 'js/layers.js' && reAssign.test(l)) hits.wrap.push(show(f, i));
      else if (reSave.test(l)) hits.set.push(show(f, i));
      if (l.includes(obj + '.' + key)) hits.use++;
    });
  }
  console.log(`${obj}.${key}`);
  const late = !hits.def.length && hits.wrap.length > 0;   // 物件字面值裡沒有：第一次指定的那一個就是原本的函式
  if (late) hits.def.push(hits.wrap.shift());
  console.log(hits.def.length ? `定義${late ? '（在物件外面指定的）' : ''}：\n` + hits.def.join('\n') : '定義：沒有在物件字面值裡找到（可能是後來才加上去的，看下面第一筆）');
  if (hits.wrap.length) console.log(`用舊寫法換掉 ${hits.wrap.length} 次（不在分層表裡；照載入順序，越下面越外層；load 事件或 setTimeout 裡裝的實際順序用 tools/patch-trace.js 確認）：\n` + hits.wrap.join('\n'));
  // 分層表（js/layers.js 的 LAYER_ORDER）：由外到內列出每一層在哪裡
  let order = null;
  try { const L = fs.readFileSync(path.join(root, 'js/layers.js'), 'utf8').match(/const LAYER_ORDER = (\{[\s\S]*?\});\r?\n\/\* LAYER_ORDER:END/); order = L && (0, eval)('(' + L[1] + ')')[obj + '.' + key]; } catch (e) { }
  if (order) {
    console.log(`分層表（由外到內，最下面接原本的函式；順序寫在 js/layers.js）：`);
    for (const label of order) {
      const base = label.replace(/#\d+$/, ''), out = [];
      for (const f of files) src[f].forEach((l, i) => {
        if (f === 'js/layers.js') return;
        if (l.includes(`Layers.add('${obj}.${key}', '${label}'`)) out.push(show(f, i));
        else if (l.includes(`'${base}'`) && /Layers\.wrap(Any)?\(/.test(l)) {
          // 共用小工具包的：列出小工具那一行，再列同一段裡提到這個函式名字的地方
          out.push(show(f, i) + '   ← 共用的包裝');
          for (let j = Math.max(0, i - 4); j < i; j++) if (src[f][j].includes(`'${key}'`)) out.push('  ' + show(f, j));   // 迴圈寫法：名字列在前面幾行
          for (let j = i + 1; j < src[f].length && !/^\/\/ =====+ \[/.test(src[f][j]); j++) if (src[f][j].includes(`'${key}'`)) out.push('  ' + show(f, j));
        }
      });
      console.log(`  ${label}` + (out.length ? '\n' + out.map((x) => '    ' + x.trim()).join('\n') : '    （找不到登記的地方）'));
      if (FULL) for (const x of out) { const m = x.match(/(js\/[\w.-]+\.js):(\d+)/); if (m) console.log(block(m[1], +m[2] - 1)); }
    }
  }
  if (FULL) for (const x of hits.def.concat(hits.wrap)) { const m = x.match(/(js\/[\w.-]+\.js):(\d+)/); if (m) console.log(`\n── ${m[1]}:${m[2]}（${hits.def.includes(x) ? '原本的函式' : '舊寫法換掉的'}）\n` + block(m[1], +m[2] - 1)); }
  console.log(`整個專案提到 ${hits.use} 次`);
} else {
  const reDecl = new RegExp(`^(?:const|let|var|function|class)\\s+${esc(obj)}\\b|\\bwindow\\.${esc(obj)}\\s*=[^=]`);
  const reMut = new RegExp(`(?:^|[^\\w$.])${esc(obj)}(?:\\.[\\w$]+|\\[[^\\]]+\\])+\\s*(?:[-+*/]?=[^=]|\\.push\\()|Object\\.assign\\(${esc(obj)}\\b`);
  const byFile = {};
  for (const f of files) src[f].forEach((l, i) => {
    if (reDecl.test(l)) hits.def.push(show(f, i));
    else if (reMut.test(l)) { (byFile[f] = byFile[f] || []).push(i); }
    if (new RegExp(`(?:^|[^\\w$.])${esc(obj)}\\b`).test(l)) hits.use++;
  });
  console.log(obj);
  console.log(hits.def.length ? '宣告：\n' + hits.def.join('\n') : '宣告：找不到（可能是區域變數）');
  const fl = Object.keys(byFile);
  if (fl.length) {
    console.log(`改它內容的地方（${fl.length} 個檔案）：`);
    for (const f of fl) { const a = byFile[f]; console.log(a.slice(0, 4).map((i) => show(f, i)).join('\n') + (a.length > 4 ? `\n  ${f} 還有 ${a.length - 4} 處` : '')); }
  }
  console.log(`整個專案提到 ${hits.use} 行`);
}
