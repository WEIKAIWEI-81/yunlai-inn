// 結構檢查：擋住「又多一支檔案」「又用舊寫法包一層」這類會讓程式越來越難維護的改動。
// 每次改完程式都跑一次；tools/bump-version.js 改版本號之前也會自動跑，沒過就不改版本號。
//
//   node tools/check.js            → 檢查，全部通過印「結構檢查通過」，有問題一條一條列出來（exit 1）
//   node tools/check.js --accept   → 把現在的狀態記成新的基準（只有真的需要開新的合併檔，或拿掉舊寫法之後才用）
//
// 檢查的項目：
//   1. js/ 裡的檔案和 index.html 載入的一樣多，沒有忘了載入或多出來的檔案
//   2. 不能有新的檔名。只能是基準裡已經有的檔案；新的合併檔（領域-編號.js）要等同領域前一包超過 600 KB 才能開
//   3. css/ 只有 style.css 和 extra.css
//   4. 每支程式語法正確（跟 node --check 一樣只解析、不執行；在同一個程序裡做，不用每支檔案各開一個 node）
//   5. 不能再用舊寫法換掉既有的函式（X.f = function ...）。要包一層請用 js/layers.js 的 Layers.add
//   6. 分層表（LAYER_ORDER）和實際登記的先後一致，表裡沒有登記不到的名字
//   7. 合併檔的每一段都有「// ===== [段名] 用途 =====」標題；獨立的檔案第一行是「// 用途：」
//   8. index.html 的 ?v=、window.BUILD、version.json 三個版本號一致
//   9. 劇情曲的關鍵句（js/audio-03.js 的 StoryBgm.TURN 和 T）都還在劇情裡，而且同一句沒有寫兩次。改台詞忘了改這裡，那一場就不會換歌
//  10. 劇情 CG 的關鍵句（js/ui-07.js、js/ui-08.js 的 Cg233.T：at、to、cue、need）都還在劇情裡，at 不能有兩場都寫到；img/cg/ 裡有那張圖。改台詞忘了改這裡，那一場就不會換圖
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const root = path.resolve(__dirname, '..');
const BASE = path.join(__dirname, 'check-baseline.json');
const ACCEPT = process.argv.includes('--accept');
const PACK = /^(battle|inn|story|ui|art|audio|sys)-(\d\d)\.js$/;
const LIMIT = 600 * 1024;
const bad = [];
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const loaded = [...html.matchAll(/<script src="js\/([^"?]+\.js)/g)].map((m) => m[1]);
const onDisk = fs.readdirSync(path.join(root, 'js')).filter((f) => f.endsWith('.js'));
const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : null;

// 1
for (const f of onDisk) if (!loaded.includes(f)) bad.push(`js/${f} 沒有在 index.html 載入（不用的檔案請刪掉）`);
for (const f of loaded) if (!onDisk.includes(f)) bad.push(`index.html 載入了不存在的 js/${f}`);
// 2
if (base) for (const f of onDisk) {
  if (base.files.includes(f)) continue;
  const m = f.match(PACK);
  if (!m) { bad.push(`新檔案 js/${f}：不要開新檔。新功能加進所屬領域最後一包的最後面（見 CLAUDE.md 第三節）`); continue; }
  const prev = `${m[1]}-${String(+m[2] - 1).padStart(2, '0')}.js`;
  if (!onDisk.includes(prev)) bad.push(`js/${f}：編號跳號了，前一包 ${prev} 不存在`);
  else if (fs.statSync(path.join(root, 'js', prev)).size < LIMIT) bad.push(`js/${f}：前一包 ${prev} 還沒超過 600 KB，請把新的段落加在 ${prev} 最後面`);
}
// 3
for (const f of fs.readdirSync(path.join(root, 'css'))) if (f.endsWith('.css') && f !== 'style.css' && f !== 'extra.css') bad.push(`css/${f}：樣式請加進 css/extra.css，不要開新的樣式表`);
// 4
for (const f of onDisk) { try { new vm.Script(fs.readFileSync(path.join(root, 'js', f), 'utf8'), { filename: 'js/' + f }); } catch (e) { bad.push(`js/${f} 語法錯誤：` + String(e.stack).split('\n').slice(0, 5).join(' ').slice(0, 200)); } }
// 7
for (const f of onDisk) {
  const s = fs.readFileSync(path.join(root, 'js', f), 'utf8');
  if (PACK.test(f)) { if (!/^;?\s*\/\/ =====+ \[[^\]]+\] .+ =====+/m.test(s.slice(0, 400))) bad.push(`js/${f}：開頭沒有段落標題「// ===== [段名] 用途 =====」`); }
  else if (!s.startsWith('// 用途：')) bad.push(`js/${f}：第一行要是「// 用途：這支檔案做什麼」`);
}
// 8
{
  const vs = new Set([...html.matchAll(/\?v=([\w.]+)/g)].map((m) => m[1]));
  const build = (html.match(/window\.BUILD\s*=\s*['"]([^'"]+)/) || [])[1];
  let ver = null; try { ver = JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8')).v; } catch (e) { }
  if (vs.size !== 1 || !vs.has(build) || (ver && ver !== build)) bad.push(`版本號沒對上：?v= ${[...vs].join(',')}｜window.BUILD ${build}｜version.json ${ver}（用 node tools/bump-version.js 版本號 一次改齊）`);
}
// 9
{
  const src = {}; for (const f of onDisk) src[f] = fs.readFileSync(path.join(root, 'js', f), 'utf8');
  const s = src['audio-03.js'] || '', a = s.indexOf('\n  TURN: ['), b = s.indexOf('\nif (typeof window', a);
  if (a < 0 || b < 0) bad.push('js/audio-03.js：找不到 StoryBgm 的 TURN 和 T，關鍵句沒辦法檢查');
  else {
    const tb = s.slice(a, b), rest = Object.keys(src).map((f) => (f === 'audio-03.js' ? s.slice(0, a) + s.slice(b) : src[f])).join('\n'), seen = new Set();
    for (const m of tb.matchAll(/^ +\[?'([^']+)',/gm)) {
      if (seen.has(m[1])) bad.push(`劇情曲的關鍵句寫了兩次：「${m[1]}」（js/audio-03.js 的 StoryBgm）`);
      seen.add(m[1]);
      if (!rest.includes(m[1])) bad.push(`劇情曲的關鍵句在劇情裡找不到了：「${m[1]}」。台詞改過的話，js/audio-03.js 的 StoryBgm 也要一起改`);
    }
    if (seen.size < 40) bad.push(`js/audio-03.js：StoryBgm 的關鍵句只讀到 ${seen.size} 句，寫法是不是變了`);
  }
}
// 10
{
  const s = fs.readFileSync(path.join(root, 'js', 'ui-07.js'), 'utf8'), a = s.indexOf('const Cg233 = {'), b = s.indexOf('\n  cur: null', a);
  if (a < 0 || b < 0) bad.push('js/ui-07.js：找不到 Cg233 的 T，劇情 CG 的關鍵句沒辦法檢查');
  else {
    const T = vm.runInNewContext('({' + s.slice(s.indexOf('  T: {', a), b) + '})', { SUNPO_TEA: [] }).T;
    // 出遊和七夕的表在 ui-08.js 最後面
    const u8 = fs.readFileSync(path.join(root, 'js', 'ui-08.js'), 'utf8').replace(/\r/g, ''), c8 = u8.match(/\nObject\.assign\(Cg233\.T, \{\n([\s\S]*?)\n\}\);/);
    if (c8) Object.assign(T, vm.runInNewContext('({' + c8[1] + '})', { ENDS237: vm.runInNewContext((u8.match(/\nconst ENDS237 = (\[.*\]);/) || [])[1] || '[]') })); else bad.push('js/ui-08.js：找不到出遊、七夕和結局的 Cg233.T');
    const lines = onDisk.filter((f) => !/^(audio|art|ui)-/.test(f)).map((f) => fs.readFileSync(path.join(root, 'js', f), 'utf8')).join('\n').split('\n');
    // ^ 開頭的是「從這幾個字開始的那一句」；swap(…) 那幾行是把同一句換個說法，不算另一個地方。臘月初八（laba）和海若上門（meet_haire）本來就有兩種寫法，同一張圖
    const n = (w, one) => lines.reduce((k, l) => k + (!(one && l.includes('swap(')) && l.includes(w[0] === '^' ? "'" + w.slice(1) : w) ? 1 : 0), 0);
    for (const k in T) {
      const D = T[k], all = [D.at, ...(D.need ? [D.need] : []), ...[].concat(D.to || []), ...(D.cue || []).map((c) => c[0])];
      for (const w of all) if (!n(w)) bad.push(`劇情 CG「${k}」的關鍵句在劇情裡找不到了：「${w}」。台詞改過的話，${c8 && c8[1].includes('\n  ' + k + ': ') || c8 && c8[1].startsWith('  ' + k + ': ') ? 'js/ui-08.js' : 'js/ui-07.js'} 的 Cg233.T 也要一起改`);
      if (n(D.at, 1) > 1 && !['laba', 'meet_haire'].includes(k)) bad.push(`劇情 CG「${k}」的 at 有兩個地方都寫到：「${D.at}」，別的劇情也會跳出這張圖`);
      if (!['', '-f', '-m'].some((x) => fs.existsSync(path.join(root, 'img', 'cg', k + x + '.png')))) bad.push(`img/cg/ 裡沒有「${k}」這張圖`);
    }
    // 季節版：寫了 cold 的要有 -w；寫了 sea: 1 的還要有 -s、-u。分男女主角的圖兩張都要（名字-f-w.png、名字-m-w.png）
    const has = (x) => fs.existsSync(path.join(root, 'img', 'cg', x + '.png'));
    const need = (k, tail, what) => { for (const x of has(k + '-f') ? ['-f', '-m'] : ['']) if (!has(k + x + tail)) bad.push(`img/cg/ 裡沒有「${k}」${what}的那張圖（${k}${x}${tail}.png）`); };
    const art = fs.readdirSync(path.join(root, 'js')).filter((f) => /^art-(09|[1-9]\d)\.js$/.test(f)).map((f) => fs.readFileSync(path.join(root, 'js', f), 'utf8').replace(/\r/g, '')).join('\n');
    for (const m of art.matchAll(/^  CG\.(\w+)\.cold = /gm)) need(m[1], '-w', '冬天');
    for (const m of art.matchAll(/^  CG\.(\w+) = \{(?:(?!^  CG\.)[\s\S])*?^    sea: 1,/gm)) { need(m[1], '-s', '春天'); need(m[1], '-u', '夏天'); need(m[1], '-w', '冬天'); }
  }
}
// 5、6：實際載入一次遊戲來看（跟 tools/verify.js 同一套）
let st = null;
if (!bad.some((b) => b.includes('語法錯誤'))) {
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'verify.js'), '--structure'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  try { st = JSON.parse(r.stdout); } catch (e) { bad.push('載入遊戲失敗：' + String(r.stderr || r.stdout).slice(0, 300)); }
}
if (st) {
  if (!/一致/.test(st.check)) bad.push('分層表和實際登記的先後對不上：\n' + st.check);
  if (st.miss.length) bad.push('分層表裡有名字，但程式裡沒有登記這一層（拿掉那一層時表也要刪）：' + st.miss.join('、'));
  if (base) {
    for (const k in st.repl) {
      const n = st.repl[k].length, was = base.oldWraps[k] || 0;
      if (n > was) bad.push(`${k} 被用舊寫法換掉（${st.repl[k].slice(was).join('、') || st.repl[k].join('、')}）。請改用 Layers.below／Layers.add，並把名字加進 js/layers.js 的 LAYER_ORDER`);
    }
    const errs = st.loadErrs.filter((e) => !(base.loadErrs || []).includes(e));
    if (errs.length) bad.push('載入時多了錯誤：' + errs.join('；'));
  }
}

if (ACCEPT || !base) {
  const oldWraps = {}; if (st) for (const k in st.repl) oldWraps[k] = st.repl[k].length;
  fs.writeFileSync(BASE, JSON.stringify({ note: '由 node tools/check.js --accept 產生，不要手改', files: onDisk.sort(), oldWraps, loadErrs: st ? st.loadErrs : [] }, null, 1));
  console.log(`已記下基準：${onDisk.length} 支檔案、舊寫法 ${Object.values(oldWraps).reduce((a, b) => a + b, 0)} 處`);
  if (!base) process.exit(0);
}
if (bad.length && !ACCEPT) { console.log(`結構檢查沒過，${bad.length} 個問題：`); for (const b of bad) console.log(' - ' + b); process.exit(1); }
// 提醒（不算沒過）：某個領域的最後一包快到 600 KB 了，下一個大功能要準備開新的一包
if (!ACCEPT) {
  const last = {};
  for (const f of onDisk) { const m = f.match(/^(battle|inn|story|ui|art|audio|sys)-(\d+)\.js$/); if (m && (!last[m[1]] || +m[2] > +last[m[1]].n)) last[m[1]] = { n: m[2], f }; }
  for (const k of Object.keys(last)) { const kb = Math.round(fs.statSync(path.join(root, 'js', last[k].f)).size / 1024); if (kb >= 500) console.log(`提醒：js/${last[k].f} 已經 ${kb} KB，超過 600 KB 之後新的段落要開 ${k}-${String(+last[k].n + 1).padStart(2, '0')}.js`); }
}
if (!ACCEPT) console.log(`結構檢查通過（${onDisk.length} 支程式、2 支樣式表、分層表 ${st ? st.check.match(/\d+/)[0] : '?'} 個函式）`);
