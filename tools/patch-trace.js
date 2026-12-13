// 包覆順序追蹤：產生 _trace.html（index.html 的複本，多了追蹤碼），在瀏覽器打開後，
// 每次有檔案把既有函式換掉（X.f = function…），都會記下是哪個檔案第幾行、第幾個換的。
// 這就是執行時真正的包覆順序（load 事件、setTimeout 裡才裝上的也算進去）。
//
//   node tools/patch-trace.js          → 寫出 _trace.html（.gitignore 已排除，不會被部署）
//   在本機伺服器打開 /_trace.html，等標題畫面出來，在主控台執行：
//     __traceReport()        → 被換過 2 次以上的函式，由內到外列出
//     __traceReport('UI.act')→ 只看一個
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="(js\/[^"?]+\.js)[^"]*"><\/script>/g)];

// 要追蹤的物件：各檔案頂層宣告、名字大寫開頭的 const／let／var
const names = new Set();
for (const m of scripts) {
  const src = fs.readFileSync(path.join(root, m[1]), 'utf8');
  for (const mm of src.matchAll(/^(?:const|let|var)\s+([A-Z][\w$]*)\s*=\s*\{/gm)) names.add(mm[1]);
  for (const mm of src.matchAll(/window\.([A-Z][\w$]*)\s*=\s*\{/g)) names.add(mm[1]);
}

const boot = `<script>
(function () {
  var NAMES = ${JSON.stringify([...names])};
  var log = window.__trace = {}, done = new WeakMap();
  function where() {
    var st = String(new Error().stack || '').split('\\n');
    for (var i = 3; i < st.length; i++) { var m = st[i].match(/js\\/([\\w.-]+\\.js)[^:]*:(\\d+)/); if (m) return m[1] + ':' + m[2]; }
    return '?';
  }
  function trace(obj, objName, k) {
    var seen = done.get(obj); if (!seen) done.set(obj, seen = {});
    if (seen[k]) return; seen[k] = 1;
    var d = Object.getOwnPropertyDescriptor(obj, k); if (!d || !d.configurable || d.get || d.set) return;
    var cur = obj[k], key = objName + '.' + k;
    Object.defineProperty(obj, k, { configurable: true, enumerable: d.enumerable,
      get: function () { return cur; },
      set: function (v) { if (typeof v === 'function' && v !== cur) (log[key] = log[key] || []).push(where()); cur = v; } });
  }
  window.__traceScan = function () {
    NAMES.forEach(function (n) {
      var o; try { o = Function('return typeof ' + n + " !== 'undefined' ? " + n + ' : null')(); } catch (e) { o = null; }
      if (!o || (typeof o !== 'object' && typeof o !== 'function')) return;
      Object.keys(o).forEach(function (k) { try { if (typeof o[k] === 'function') trace(o, n, k); } catch (e) { } });
    });
  };
  window.__traceReport = function (only) {
    var out = {};
    Object.keys(log).sort(function (a, b) { return log[b].length - log[a].length; }).forEach(function (k) {
      if (only ? k === only : log[k].length >= 2) out[k] = log[k].slice();
    });
    return out;
  };
})();
</script>`;

html = html.replace(/<script>\s*\/\/ 版本檢查[\s\S]*?<\/script>/, '');   // 不要自動跳去新版網址
let first = true;
html = html.replace(/(<script src="js\/[^"]+"><\/script>)/g, (m) => {
  const pre = first ? boot : ''; first = false;
  return pre + m + '<script>__traceScan()</script>';
});
fs.writeFileSync(path.join(root, '_trace.html'), html);
console.log(`寫好 _trace.html：追蹤 ${names.size} 個物件。用本機伺服器打開 /_trace.html，再在主控台執行 __traceReport()`);
