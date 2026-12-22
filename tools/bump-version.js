// 改版本號：index.html 所有 script／link 的 ?v=、window.BUILD、version.json 一次改齊
//   用法：node tools/bump-version.js 42p
//   沒給版本號時只印出目前三個地方的版本，不改檔案。
//   改之前會先跑 tools/check.js（結構檢查），沒過就不改。三個地方對不上時也會列出來。
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const htmlPath = path.join(root, 'index.html'), verPath = path.join(root, 'version.json');
const html = fs.readFileSync(htmlPath, 'utf8');
const tags = [...html.matchAll(/(?:src|href)="[^"]+\?v=([0-9A-Za-z._-]+)"/g)].map(m => m[1]);
const build = (html.match(/window\.BUILD\s*=\s*"([^"]*)"/) || [])[1];
const json = JSON.parse(fs.readFileSync(verPath, 'utf8')).v;
const seen = [...new Set(tags)];
console.log(`現在：標籤 ?v= ${seen.join('、')}（${tags.length} 個）｜window.BUILD ${build}｜version.json ${json}`);
if (seen.length > 1 || seen[0] !== build || build !== json) console.log('注意：三個地方的版本號不一樣');

const next = process.argv[2];
if (!next) process.exit(0);
// 改版本號之前先跑結構檢查（新檔案、舊寫法的包裝、分層表），沒過就不改
{
  const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'check.js')], { encoding: 'utf8' });
  process.stdout.write(r.stdout || '');
  if (r.status !== 0) { console.error('結構檢查沒過，版本號沒有改。先照上面列的修好。'); process.exit(1); }
}
if (!/^[0-9A-Za-z._-]+$/.test(next)) { console.error('版本號只能用英數字、點、底線、減號'); process.exit(1); }
let out = html.replace(/((?:src|href)="[^"]+\?v=)[0-9A-Za-z._-]+(")/g, `$1${next}$2`);
out = out.replace(/(window\.BUILD\s*=\s*")[^"]*(")/, `$1${next}$2`);
out = out.replace(/(id="load182" data-n=")\d+/, `$1${(out.match(/<script src="js\//g) || []).length}`);   // 載入畫面的進度要知道有幾支程式
fs.writeFileSync(htmlPath, out);
fs.writeFileSync(verPath, JSON.stringify({ v: next }));
console.log(`已改成 ${next}：標籤 ${tags.length} 個、window.BUILD、version.json`);
