// 把 js/synth.js、js/v28score.js 和 js/v59bossmusic.js 直接嵌進 music.html，讓它單獨一個檔就能播放
// （檔案預覽不會載入外部的 js，所以要嵌進去）。改了樂譜或引擎之後重跑一次：node tools/build-music.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const p = path.join(root, 'music.html'); let s = fs.readFileSync(p, 'utf8');
const body = ['js/synth.js', 'js/v28score.js', 'js/v59bossmusic.js'].map(f => '<script>\n// ---- ' + f + ' ----\n' + fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script/gi, '<\/script') + '\n</script>').join('\n');
const A = '<!--SYNTH-->', B = '<!--/SYNTH-->';
if (!s.includes(A)) s = s.replace('<script src="js/synth.js"></script>\n<script src="js/v28score.js"></script>', A + '\n' + B);
const i = s.indexOf(A), j = s.indexOf(B);
if (i < 0 || j < 0) throw new Error('music.html 裡找不到嵌入位置');
s = s.slice(0, i + A.length) + '\n' + body + '\n' + s.slice(j);
fs.writeFileSync(p, s); console.log('music.html 已更新', Math.round(s.length / 1024) + ' KB');
