// 程式碼地圖：掃描 index.html 載入的全部 JS，列出每個檔案的大小、定義的全域、改寫了哪些既有函式、
// 最深的巢狀層數與過長的函式。純讀取，不改任何檔案。
//
//   node tools/code-map.js            → 印出摘要
//   node tools/code-map.js --json F   → 另外把完整結果寫成 JSON 檔 F
//   node tools/code-map.js --md F     → 把「檔案索引」表寫成 Markdown 檔 F（給 ARCHITECTURE.md 用）
//
// 巢狀層數只算程式區塊（if／for／function 的大括號），不算物件、陣列字面值，所以資料檔不會被算成很深。
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const order = [...html.matchAll(/<script src="(js\/[^"?]+\.js)/g)].map(m => m[1]);
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };

// ---- 把字串、註解、正規表示式換成空白（保留換行），樣板字串的 ${} 內容保留為程式 ----
function strip(src) {
  const out = src.split('');
  const blank = (a, b) => { for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' '; };
  let i = 0, prev = '';          // prev：上一個有意義的字元或字（判斷 / 是除號還是正規表示式）
  const tpl = [];                 // 樣板字串的 ${ 深度堆疊
  let depth = 0;
  const regexPrev = /[(,=:[!&|?{};+\-*%<>~^]$|^(return|typeof|case|do|else|in|of|void|delete|new|yield|await)$|^$/;
  function readTemplate() {       // i 指在 ` 或 } 之後，讀到 ` 結束或 ${ 進入程式
    const s = i;
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { blank(s, i); i++; prev = 'x'; return; }
      if (c === '$' && src[i + 1] === '{') { blank(s, i); i += 2; tpl.push(depth); depth++; prev = '{'; return; }
      i++;
    }
    blank(s, i);
  }
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { const e = src.indexOf('\n', i); const end = e < 0 ? src.length : e; blank(i, end); i = end; continue; }
    if (c === '/' && n === '*') { const e = src.indexOf('*/', i + 2); const end = e < 0 ? src.length : e + 2; blank(i, end); i = end; continue; }
    if (c === '"' || c === "'") {
      const s = i; i++;
      while (i < src.length && src[i] !== c && src[i] !== '\n') { if (src[i] === '\\') i++; i++; }
      i++; blank(s + 1, i - 1); prev = 'x'; continue;
    }
    if (c === '`') { i++; readTemplate(); continue; }
    if (c === '/' && regexPrev.test(prev)) {
      const s = i; i++; let cls = false;
      while (i < src.length && src[i] !== '\n') {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false;
        else if (src[i] === '/' && !cls) break;
        i++;
      }
      i++; while (/[a-z]/i.test(src[i] || '')) i++;
      blank(s + 1, i); prev = 'x'; continue;
    }
    if (c === '{') { depth++; prev = '{'; i++; continue; }
    if (c === '}') {
      if (tpl.length && tpl[tpl.length - 1] === depth - 1) { depth--; tpl.pop(); i++; readTemplate(); continue; }
      depth--; prev = '}'; i++; continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (/[\w$]/.test(c)) { let s = i; while (/[\w$]/.test(src[i] || '')) i++; prev = src.slice(s, i); continue; }
    prev = c; i++;
  }
  return out.join('');
}

// ---- 程式區塊巢狀：{ 前面是 ) => else try finally do 或陳述句開頭 → 程式區塊，否則當物件 ----
function blockDepths(code) {
  const stack = [];               // true = 程式區塊, false = 物件
  let cur = 0, max = 0, maxLine = 0, line = 1, prevTok = '';
  const lineMax = [];
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    if (c === '\n') { line++; continue; }
    if (/\s/.test(c)) continue;
    if (c === '{') {
      const isBlock = /^(\)|=>|else|try|finally|do|\{|\}|;|)$/.test(prevTok) || /^(class|extends)$/.test(prevTok) || (/^[\w$]+$/.test(prevTok) && /class\s+[\w$]+(\s+extends\s+[\w$.]+)?\s*$/.test(code.slice(Math.max(0, i - 80), i)));
      stack.push(isBlock); if (isBlock) { cur++; if (cur > max) { max = cur; maxLine = line; } }
      lineMax[line] = Math.max(lineMax[line] || 0, cur);
      prevTok = '{'; continue;
    }
    if (c === '}') { const b = stack.pop(); if (b) cur--; prevTok = '}'; continue; }
    if (c === '=' && code[i + 1] === '>') { prevTok = '=>'; i++; continue; }
    if (/[\w$]/.test(c)) { let s = i; while (/[\w$]/.test(code[i + 1] || '')) i++; prevTok = code.slice(s, i + 1); continue; }
    prevTok = c;
    lineMax[line] = Math.max(lineMax[line] || 0, cur);
  }
  return { max, maxLine, lineMax };
}

// ---- 找函式與長度 ----
function functions(code) {
  const res = [];
  const pats = [
    /function\s*([\w$]*)\s*\(/g,
    /([\w$][\w$.]*)\s*[:=]\s*(?:async\s*)?\(([^()]|\([^()]*\))*\)\s*=>\s*\{/g,
    /^[ \t]*(?:async\s+)?([\w$]+)\s*\(([^()]|\([^()]*\))*\)\s*\{/gm,
  ];
  const seen = new Set();
  for (const re of pats) {
    let m;
    while ((m = re.exec(code))) {
      const name = m[1] || '(匿名)';
      if (/^(if|for|while|switch|catch|with|return|function)$/.test(name)) continue;
      let b = code.indexOf('{', m.index + m[0].length - 1);
      if (re !== pats[0]) b = m.index + m[0].length - 1;
      else { // 跳過參數列
        let p = code.indexOf('(', m.index), d = 0, k = p;
        for (; k < code.length; k++) { if (code[k] === '(') d++; else if (code[k] === ')') { d--; if (!d) break; } }
        b = code.indexOf('{', k);
      }
      if (b < 0 || seen.has(b)) continue; seen.add(b);
      let d = 0, k = b;
      for (; k < code.length; k++) { if (code[k] === '{') d++; else if (code[k] === '}') { d--; if (!d) break; } }
      const l0 = code.slice(0, m.index).split('\n').length, l1 = code.slice(0, k).split('\n').length;
      // 名字：X.y = function 的情況往前找
      let nm = name;
      if (re === pats[0] && !m[1]) { const pre = code.slice(Math.max(0, m.index - 60), m.index).match(/([\w$][\w$.]*)\s*[:=]\s*(?:async\s*)?$/); if (pre) nm = pre[1]; }
      // 整個檔案外層的 (function(){ ... })() 包裝不算函式
      if (nm === '(匿名)' && /\(\s*$/.test(code.slice(Math.max(0, m.index - 3), m.index)) && code.slice(0, m.index).replace(/\s/g, '').length < 3) continue;
      if (nm === '(匿名)' && l1 - l0 > 0.6 * code.split('\n').length) continue;
      res.push({ name: nm, line: l0, len: l1 - l0 + 1 });
    }
  }
  return res;
}

function header(src) {
  const lines = src.split('\n');
  const out = [];
  for (const l of lines.slice(0, 12)) {
    const t = l.trim();
    if (!t) { if (out.length) break; continue; }
    if (t.startsWith('//')) out.push(t.replace(/^\/\/\s?/, ''));
    else if (t.startsWith('/*') || t.startsWith('*')) out.push(t.replace(/^\/?\*+\/?\s?/, '').replace(/\*\/$/, ''));
    else if (/^\(function|^'use strict'|^"use strict"/.test(t)) { if (out.length) break; continue; }
    else break;
  }
  return out.filter(Boolean).join(' ').slice(0, 160);
}

const files = [], defs = {}, chains = {};
order.forEach((f, idx) => {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  const code = strip(src);
  const bd = blockDepths(code);
  const fns = functions(code);
  // 全域：頂層 const/let/var/function/class、window.X =、行首裸指定 X =
  const globals = new Set();
  let d = 0; const lines = code.split('\n');
  lines.forEach(l => {
    if (d === 0) {
      let m = l.match(/^\s*(?:const|let|var)\s+([\w$]+)/) || l.match(/^\s*(?:async\s+)?function\s*\*?\s*([\w$]+)/) || l.match(/^\s*class\s+([\w$]+)/) || l.match(/^([A-Za-z_$][\w$]*)\s*=[^=>]/);
      if (m) globals.add(m[1]);
    }
    for (const ch of l) { if (ch === '{') d++; else if (ch === '}') d--; }
  });
  for (const m of code.matchAll(/\bwindow\.([A-Za-z_$][\w$]*)\s*=[^=]/g)) globals.add(m[1]);
  // 改寫：X.y = function / 箭頭函式，而 X.y 在前面的檔案已經定義過
  const patches = new Set(), own = new Set();
  for (const m of code.matchAll(/(^|[^\w.$])([A-Z][\w$]*(?:\.[\w$]+)+)\s*=\s*(?=function\b|async\b|\([^)]*\)\s*=>|[\w$]+\s*=>)/g)) {
    const k = m[2];
    (chains[k] = chains[k] || []);
    if (!chains[k].includes(f)) chains[k].push(f);
    if (defs[k] !== undefined && defs[k] !== f) patches.add(k); else { own.add(k); if (defs[k] === undefined) defs[k] = f; }
  }
  // 物件字面值裡的方法也算定義：const X = { a(){}, b: function(){} }
  for (const m of code.matchAll(/(?:const|let|var|window\.)\s*([A-Z][\w$]*)\s*=\s*\{/g)) {
    const start = m.index + m[0].length - 1; let dd = 0, k = start;
    for (; k < code.length; k++) { if (code[k] === '{') dd++; else if (code[k] === '}') { dd--; if (!dd) break; } }
    const body = code.slice(start + 1, k);
    let depth = 0, tok = '';
    for (let j = 0; j < body.length; j++) {
      const c = body[j];
      if (c === '{' || c === '(' || c === '[') depth++; else if (c === '}' || c === ')' || c === ']') depth--;
      if (depth === 0) { const mm = body.slice(j).match(/^[\s,]*([A-Za-z_$][\w$]*)\s*(?:\(|:\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>|[\w$]+\s*=>))/); if (mm && (j === 0 || /[,{\s]/.test(body[j - 1]))) { const key = m[1] + '.' + mm[1]; if (defs[key] === undefined) defs[key] = f; (chains[key] = chains[key] || []); if (!chains[key].includes(f)) chains[key].unshift(f); } }
    }
  }
  const deep = [];
  bd.lineMax.forEach((v, ln) => { if (v >= 7) deep.push(ln); });
  files.push({
    idx: idx + 1, file: f.replace(/^js\//, ''), kb: +(Buffer.byteLength(src) / 1024).toFixed(1), lines: src.split('\n').length,
    header: header(src), globals: [...globals], patches: [...patches], maxDepth: bd.max, maxDepthLine: bd.maxLine,
    deepLines: deep.length, longFns: fns.filter(x => x.len >= 120).sort((a, b) => b.len - a.len),
    longestFn: fns.sort((a, b) => b.len - a.len)[0] || null,
  });
});

const chainList = Object.entries(chains).filter(([, v]) => v.length >= 3).sort((a, b) => b[1].length - a[1].length);
const result = { generated: new Date().toISOString().slice(0, 10), files, chains: Object.fromEntries(chainList) };

// ---- 摘要 ----
const totalKB = files.reduce((s, f) => s + f.kb, 0);
console.log(`檔案 ${files.length} 個，共 ${(totalKB / 1024).toFixed(2)} MB，${files.reduce((s, f) => s + f.lines, 0)} 行`);
console.log('\n被三個以上檔案改寫的函式（前 25）：');
chainList.slice(0, 25).forEach(([k, v]) => console.log(`  ${String(v.length).padStart(3)}  ${k}`));
console.log('\n巢狀最深的檔案（程式區塊層數 ≥ 8）：');
files.filter(f => f.maxDepth >= 8).sort((a, b) => b.maxDepth - a.maxDepth).forEach(f => console.log(`  ${f.maxDepth} 層  ${f.file}:${f.maxDepthLine}  （≥7 層的行數 ${f.deepLines}）`));
console.log('\n超過 200 行的函式：');
files.flatMap(f => f.longFns.filter(x => x.len >= 200).map(x => ({ ...x, file: f.file }))).sort((a, b) => b.len - a.len).slice(0, 30).forEach(x => console.log(`  ${String(x.len).padStart(4)} 行  ${x.file}:${x.line}  ${x.name}`));

if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(result, null, 1));
if (opt('--md')) {
  const rows = files.map(f => `| ${f.idx} | ${f.file} | ${f.kb} | ${f.globals.slice(0, 6).join('、')}${f.globals.length > 6 ? '…' : ''} | ${f.patches.slice(0, 5).join('、')}${f.patches.length > 5 ? `…（共 ${f.patches.length}）` : ''} | ${f.maxDepth} |`);
  fs.writeFileSync(opt('--md'), ['| # | 檔案 | KB | 定義的全域 | 改寫的既有函式 | 最深層數 |', '|---|---|---|---|---|---|', ...rows].join('\n') + '\n');
}
