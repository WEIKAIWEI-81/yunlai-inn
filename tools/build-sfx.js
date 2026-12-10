// 把 js/synth.js、js/v38fx.js、js/v25sfx.js、js/v41voice.js 直接嵌進 sfx.html，讓它單獨一個檔就能試聽
// 改了音效或妖物叫聲之後重跑一次：node tools/build-sfx.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const p = path.join(root, 'sfx.html'); let s = fs.readFileSync(p, 'utf8');
const files = ['js/synth.js', 'js/v38fx.js', 'js/v25sfx.js', 'js/v41voice.js'];
const body = files.map(f => '<script>\n// ---- ' + f + ' ----\n' + fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script/gi, '<\\/script') + '\n</script>').join('\n');
const A = '<!--SFX_ENGINE-->', B = '<!--/SFX_ENGINE-->';
const i = s.indexOf(A), j = s.indexOf(B);
if (i < 0 || j < 0) throw new Error('sfx.html 裡找不到嵌入位置');
s = s.slice(0, i + A.length) + '\n' + body + '\n' + s.slice(j);
fs.writeFileSync(p, s, 'utf8');
console.log('sfx.html 已更新', Math.round(s.length / 1024) + ' KB');
