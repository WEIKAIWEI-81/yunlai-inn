// ============================================================
//  v28：程式音樂重新編曲（樂譜與新樂器）
//  ・場景曲不用亂數產生，是一首一首照場景特色手寫的樂譜（全部原創）：
//    每首有自己的速度、調性、主奏樂器、對旋律、伴奏型、鑼鼓與環境音，分成幾個段落循環
//  ・樂器：二胡、嗩吶、揚琴、古琴、笙、編鐘、編磬、雲鑼、塤、排簫、中阮、胡琴群、古琴泛音……
//  ・鑼鼓：拍板、板鼓、堂鼓、大鼓、梆子、木魚、大鑼、小鑼、鐃鈸（悶擊的「才」）；另有菜刀、油鍋、鍋子、算盤、滑哨等環境音
//  ・v28b（依玩家的試聽意見重編）：
//    客棧重寫成六段（主題、二胡、問答、揚琴獨奏、全體），節奏有切分、附點、鑼鼓，不再一路同一個型
//    偃師地宮、雲海天闕、一般戰鬥、天子品評重寫：拿掉西洋鼓組、弦樂、銅管、失真吉他，改用鑼鼓經與民族樂器
//    比武擂台加重鑼鼓與嗩吶；料理對決改成「蹦恰蹦恰」的逗趣曲，有吵架、試菜冷場、滑哨；後山礦坑更低沉；古墓的風聲放慢、退到背景
//    新曲：營業結算、七夕與感情結局、碎裂迴廊、最終頭目與隱藏頭目
//  ・樂譜寫法（簡譜）：1–7 是音階的第幾音（do 由每首的 do 決定），0 是休止；' 高八度、, 低八度；# b 升降
//    一個音預設是八分音符；每多一個 - 多一個八分音符、. 多半個、/ 減半（// 是三十二分音符）；| 分小節
//    音符最後可以加裝飾音：^ 倚音、~ 顫音（撥弦樂器是輪指）、v 從下面滑上來、> 尾音往下甩
//    和弦寫組成音（如 15 = do sol、613 = la do mi），伴奏型是十六格的字串：0–4 是和弦的第幾個音，- 是延長
//    close：和弦疊在最近的位置；伴奏型旗標 c 整個和弦、s 掃弦、b 低音
//  （載入順序：… → bgm → synth → v28score → v33music → v25sfx → ui → main）
// ============================================================

// ---------- 新樂器 ----------
Object.assign(Synth, {
  shaper() {
    if (!Synth._ws) { const n = 1025, c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = Math.tanh((i * 2 / (n - 1) - 1) * 5); Synth._ws = c; }   // 點數要奇數：輸入 0 時輸出剛好是 0，不會漏直流
    const w = Synth.ctx.createWaveShaper(); w.curve = Synth._ws; return w;
  },
  peak(f, q, db, dest) { const b = Synth.ctx.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = f; b.Q.value = q; b.gain.value = db; b.connect(dest); return b; },
  // 一個會慢慢消失的泛音：[倍數, 音量, 長度]
  partials(t, f, list, g, bend) {
    const S = Synth;
    list.forEach(([r, a, d]) => { const pg = S.gn(0, g); pg.gain.setValueAtTime(a, t); pg.gain.exponentialRampToValueAtTime(0.0001, t + d); const x = S.osc('sine', f * r * (bend || 1), t, t + d, pg); if (bend) x.frequency.exponentialRampToValueAtTime(f * r, t + 0.09); });
  },
});

Object.assign(Synth.inst, {
  // 二胡：帶鼻音的弓弦，音頭從下面滑上來，慢慢揉出顫音（v28b：拿掉方波，鼻音收一點）
  erhu(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.45), end = t + Math.max(0.1, dur * 0.96);
    const lp = S.filt('lowpass', 2300, 0.6, S.peak(1000, 1, 5, g));
    S.env(g, t, Math.min(0.07, dur * 0.3), 0.2 * v, 0.15, 0.85, 0.14, end);
    const o1 = S.osc('sawtooth', f, t, end + 0.2, lp), o2 = S.osc('triangle', f, t, end + 0.2, S.gn(0.6, lp), 5);
    if (!S.orn([[o1, 1], [o2, 1]], t, f, dur, o)) [o1, o2].forEach(x => { x.frequency.setValueAtTime(f * 0.966, t); x.frequency.exponentialRampToValueAtTime(f, t + 0.07); });
    if (dur > 0.25) S.vib([o1, o2], t, end + 0.2, 5.8, f * 0.011, Math.min(0.3, dur * 0.4));
  },
  // 嗩吶：喜慶的簧片聲（v28b：改成濾過的鋸齒波加一個鼻音峰，亮但不刺；加入生物簧片波更自然）
  suona(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.3), end = t + Math.max(0.06, dur * 0.92);
    const hp = S.filt('highpass', 380, 0.5, S.filt('lowpass', 2400, 0.65, S.peak(1250, 1.2, 5.2, g)));
    S.env(g, t, 0.03, 0.19 * v, 0.08, 0.84, 0.08, end);
    const wt = (S.waves && S.waves.reed) ? 'reed' : 'sawtooth';
    const o1 = S.osc(wt, f, t, end + 0.12, hp), o2 = S.osc('sawtooth', f, t, end + 0.12, S.gn(0.42, hp), 6);
    if (!S.orn([[o1, 1], [o2, 1]], t, f, dur, o)) [o1, o2].forEach(x => { x.frequency.setValueAtTime(f * 0.975, t); x.frequency.exponentialRampToValueAtTime(f, t + 0.04); });
    if (dur > 0.2) S.vib([o1, o2], t, end + 0.1, 6.2, f * 0.01, Math.min(0.18, dur * 0.3));
  },
  // 揚琴：竹槌敲鋼弦，清脆帶一點金屬尾音
  yangqin(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.4), end = t + Math.min(Math.max(dur, 0.25), 1.1);
    S.env(g, t, 0.002, 0.3 * v, 0.5, 0.12, 0.2, end);
    const a = S.osc('triangle', f, t, end + 0.25, g), b = S.osc('sine', f * 2, t, end + 0.25, S.gn(0.45, g), 5), c = S.osc('sine', f * 4.02, t, t + 0.12, S.gn(0.1, g));
    S.orn([[a, 1], [b, 2], [c, 4.02]], t, f, dur, o);
    S.puff(t, 'bandpass', 3200, 1, 0.001, 0.018, 0.04 * v, g);
  },
  // 古琴：低沉的撥弦，餘韻很長，尾巴帶一點吟猱
  guqin(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.5), end = t + Math.min(Math.max(dur, 0.6), 2.6);
    const lp = S.filt('lowpass', 1500, 1, g); lp.frequency.setValueAtTime(1700, t); lp.frequency.exponentialRampToValueAtTime(420, t + 0.9);
    S.env(g, t, 0.004, 0.32 * v, 1.4, 0.2, 0.5, end);
    const a = S.osc('triangle', f, t, end + 0.6, lp), b = S.osc('sawtooth', f, t, end + 0.6, S.gn(0.3, lp));
    if (!S.orn([[a, 1], [b, 1]], t, f, dur, o)) [a, b].forEach(x => { x.frequency.setValueAtTime(f * 1.02, t); x.frequency.exponentialRampToValueAtTime(f, t + 0.09); });
    if (dur > 0.5) S.vib([a, b], t, end + 0.6, 4.2, f * 0.009, 0.35);
  },
  // 古琴泛音：輕觸琴弦的空靈聲
  fan(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    S.osc('sine', f, t, t + 2.2, g); S.osc('sine', f * 2, t, t + 0.8, S.gn(0.12, g)); S.osc('triangle', f, t, t + 0.3, S.gn(0.15, g));
  },
  // 笙：像小風琴的和聲
  sheng(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.35), end = t + Math.max(0.08, dur * 0.95), lp = S.filt('lowpass', 1700, 0.7, g);
    S.env(g, t, Math.min(0.06, dur * 0.3), 0.045 * v, 0.1, 0.9, 0.12, end);
    S.osc('square', f, t, end + 0.15, lp); S.osc('sine', f * 2, t, end + 0.15, S.gn(0.5, lp), 4); S.osc('sine', f, t, end + 0.15, S.gn(0.6, g), -3);
  },
  // 塤：陶土吹的，又低又空，帶一點氣聲
  xun(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.5), end = t + dur * 0.95;
    S.env(g, t, Math.min(0.1, dur * 0.3), 0.27 * v, 0.2, 0.8, 0.25, end);
    const a = S.osc('sine', f, t, end + 0.3, g), b = S.osc('sine', f * 2, t, end + 0.3, S.gn(0.1, g)), c = S.osc('triangle', f, t, end + 0.3, S.gn(0.15, g));
    S.vib([a, c], t, end + 0.3, 4.4, f * 0.007, 0.3);
    S.orn([[a, 1], [b, 2], [c, 1]], t, f, dur, o);
    S.noiseSrc(t, dur, S.filt('bandpass', f * 2.2, 1.4, S.gn(0.1 * v, g)));
  },
  // 排簫：一排竹管，氣聲比簫多、音色比簫亮
  paixiao(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.5), end = t + dur * 0.95;
    S.env(g, t, Math.min(0.06, dur * 0.3), 0.22 * v, 0.15, 0.8, 0.2, end);
    const a = S.osc('sine', f, t, end + 0.25, g), b = S.osc('triangle', f, t, end + 0.25, S.gn(0.3, g));
    S.vib([a, b], t, end + 0.25, 5, f * 0.005, 0.35);
    S.orn([[a, 1], [b, 1]], t, f, dur, o);
    S.noiseSrc(t, dur, S.filt('bandpass', f * 1.5, 1.2, S.gn(0.22 * v, g)));
    S.puff(t, 'bandpass', f * 3, 2, 0.005, 0.06, 0.04 * v, g);
  },
  // 胡琴群：好幾把二胡一起拉的長音，民樂團裡代替西洋弦樂
  huqin(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.5), end = t + Math.max(0.12, dur * 0.97);
    const lp = S.filt('lowpass', 1700, 0.6, S.peak(950, 1, 4, g));
    S.env(g, t, Math.min(0.25, dur * 0.35), 0.06 * v, 0.2, 0.9, 0.3, end);
    const os = [-9, 0, 8].map(d => S.osc('sawtooth', f, t, end + 0.35, lp, d));
    S.vib(os, t, end + 0.35, 5.2, f * 0.007, 0.25);
    S.orn(os.map(x => [x, 1]), t, f, dur, o);
  },
  // 阮：圓圓的撥弦，彈低音和節奏
  ruan(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.12), lp = S.filt('lowpass', 1200, 0.8, g);
    lp.frequency.setValueAtTime(Math.min(2200, f * 10), t); lp.frequency.exponentialRampToValueAtTime(Math.max(250, f * 2), t + 0.35);
    const end = t + Math.min(Math.max(dur, 0.15), 0.9);
    S.env(g, t, 0.003, 0.34 * v, 0.5, 0.25, 0.12, end);
    const a = S.osc('triangle', f, t, end + 0.15, lp), b = S.osc('sawtooth', f, t, end + 0.15, S.gn(0.4, lp), -4);
    S.orn([[a, 1], [b, 1]], t, f, dur, o);
  },
  // 編鐘：青銅鐘，一口鐘同時有兩個音（差小三度），尾音很長
  bianzhong(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.65);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.28 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
    S.partials(t, f, [[1, 1, 3.4], [1.19, 0.35, 1.6], [2, 0.45, 2.2], [2.76, 0.25, 1.2], [4.1, 0.1, 0.5]], g);
    S.blip(t, f * 0.5, f * 0.45, 0.12, 0.08 * v, g);
  },
  // 編磬：石頭做的磬，比鐘短、比較木
  qing(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.55);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24 * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    S.partials(t, f, [[1, 1, 1.5], [2.32, 0.3, 0.6], [4.25, 0.1, 0.22]], g);
    S.puff(t, 'lowpass', 1400, 1, 0.001, 0.04, 0.12 * v, g);
  },
  // 雲鑼：一架有音高的小鑼，音頭會往上翹一點，像星星
  yunluo(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
    S.partials(t, f, [[1, 1, 1.7], [2.02, 0.22, 0.7], [2.93, 0.1, 0.35]], g, 0.985);
  },
  // 鋼片琴、水晶：很乾淨的高音
  celesta(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22 * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    S.osc('sine', f, t, t + 1.1, g); S.osc('sine', f * 3, t, t + 0.4, S.gn(0.12, g)); S.osc('sine', f * 4.2, t, t + 0.1, S.gn(0.05, g));
  },
  // 音樂盒：比鋼片琴更短、更脆，帶一點撥簧的雜音
  mbox(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.55);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32 * v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    S.osc('sine', f, t, t + 0.85, g); S.osc('sine', f * 2, t, t + 0.5, S.gn(0.25, g), -6); S.osc('sine', f * 5.3, t, t + 0.05, S.gn(0.07, g));
    S.puff(t, 'bandpass', 3000, 2, 0.001, 0.015, 0.025 * v, g);
  },
  // 合唱：「啊——」的史詩人聲墊音（用生物聲帶波＋三聲部微失諧＋氣息，宏大不刺耳）
  choir(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.65), end = t + dur, mix = S.ctx.createGain();
    S.env(g, t, Math.min(0.42, dur * 0.32), 0.36 * v, 0.28, 0.86, 0.52, end);
    [[620, 4.8, 1.05], [1080, 5.8, 0.62], [2550, 7.2, 0.2]].forEach(([fq, q, a]) => mix.connect(S.filt('bandpass', fq, q, S.gn(a, g))));
    const wtype = (S.waves && S.waves.glottal) ? 'glottal' : 'sawtooth';
    const os = [-11, 0, 11].map(d => S.osc(wtype, f, t, end + 0.6, mix, d));
    S.vib(os, t, end + 0.6, 4.8, f * 0.006, 0.28);
    if (S.noiseSrc) S.noiseSrc(t, dur + 0.3, S.gn(0.08, mix), 1, 'pink');
  },
  // 史詩號角（法國號／古戰角混合）：渾厚飽和銅管起音＋溫暖低八度托底
  horn(t, m, dur, v, dest, o) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.48), end = t + Math.max(0.12, dur * 0.96);
    const body = S.drive ? S.drive('soft', g) : g;
    const lp = S.filt('lowpass', 360, 1.2, S.peak(720, 1.1, 4, body));
    lp.frequency.setValueAtTime(Math.max(240, f * 1.4), t);
    lp.frequency.exponentialRampToValueAtTime(Math.min(2600, f * 7.2), t + Math.min(0.16, dur * 0.34));
    lp.frequency.exponentialRampToValueAtTime(Math.min(1450, f * 4.0), end);
    S.env(g, t, Math.min(0.075, dur * 0.26), 0.24 * v, 0.18, 0.86, 0.22, end);
    const o1 = S.osc((S.waves && S.waves.reed) ? 'reed' : 'sawtooth', f, t, end + 0.28, lp, -6);
    const o2 = S.osc('sawtooth', f, t, end + 0.28, S.gn(0.5, lp), 6);
    const o3 = S.osc('triangle', f * 0.5, t, end + 0.28, S.gn(0.3, lp));
    S.orn([[o1, 1], [o2, 1], [o3, 0.5]], t, f, dur, o);
    if (dur > 0.35) S.vib([o1, o2], t, end + 0.25, 4.6, f * 0.0055, 0.22);
  },
  // 弦樂：長音
  strings(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.5), end = t + dur, lp = S.filt('lowpass', 1700, 0.5, g);
    S.env(g, t, Math.min(0.3, dur * 0.4), 0.055 * v, 0.2, 0.9, 0.35, end);
    [-10, 0, 9].forEach(d => S.osc('sawtooth', f, t, end + 0.4, lp, d));
  },
  // 弦樂：短促的頓音
  stacc(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.3), end = t + 0.09, lp = S.filt('lowpass', 1800, 0.6, g);
    S.env(g, t, 0.012, 0.13 * v, 0.06, 0.6, 0.09, end);
    [-9, 8].forEach(d => S.osc('sawtooth', f, t, end + 0.12, lp, d));
  },
  // 低音銅管：音頭慢慢張開
  brass(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.35), end = t + Math.max(0.1, dur * 0.92), lp = S.filt('lowpass', 400, 1.5, g);
    lp.frequency.setValueAtTime(320, t); lp.frequency.linearRampToValueAtTime(1300, t + Math.min(0.14, dur * 0.5)); lp.frequency.exponentialRampToValueAtTime(700, end);
    S.env(g, t, 0.04, 0.16 * v, 0.2, 0.8, 0.1, end);
    S.osc('sawtooth', f, t, end + 0.15, lp, -5); S.osc('sawtooth', f, t, end + 0.15, lp, 5);
  },
  // 失真吉他（v28b 起曲子裡不用了，留著給舊的呼叫）
  eguitar(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.12), end = t + Math.max(0.07, dur * 0.8);
    const lp = S.filt('lowpass', 1800, 0.8, g), ws = S.shaper(); ws.connect(lp);
    const pre = S.gn(0.9, ws);
    g.gain.value = 0; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1 * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.04 * v, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.04);
    S.osc('sawtooth', f, t, end + 0.06, pre); S.osc('sawtooth', f * 1.498, t, end + 0.06, S.gn(0.7, pre));
  },
  // 低頻：感覺得到、不太聽得見的那種
  sub(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest), end = t + dur;
    S.env(g, t, Math.min(0.6, dur * 0.4), 0.15 * v, 0.2, 0.9, 0.5, end);
    S.osc('sine', f, t, end + 0.6, g); S.osc('triangle', f, t, end + 0.6, S.gn(0.25, g), 6);
  },
  // 倒放的撥弦：聲音由小變大，然後突然收掉
  rev(t, m, dur, v, dest) {
    const S = Synth, f = S.hz(m), g = S.bus(dest, 0.7), end = t + dur, lp = S.filt('lowpass', 600, 1, g);
    lp.frequency.setValueAtTime(500, t); lp.frequency.exponentialRampToValueAtTime(2600, end);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2 * v, end); g.gain.linearRampToValueAtTime(0.0001, end + 0.03);
    S.osc('sawtooth', f, t, end + 0.05, lp); S.osc('triangle', f * 2, t, end + 0.05, lp, 5);
  },

  // ---- 鑼鼓 ----
  woodHi(t, v, dest) { Synth.inst.wood(t, v * 0.8, dest, true); },
  clap(t, v, dest) { const S = Synth, g = S.bus(dest, 0.2); S.puff(t, 'bandpass', 2100, 3, 0.001, 0.035, 0.3 * v, g); S.blip(t, 1150, 1050, 0.04, 0.14 * v, g); },                        // 拍板
  bangu(t, v, dest) { const S = Synth, g = S.bus(dest, 0.12); S.blip(t, 1020, 780, 0.05, 0.2 * v, g); S.puff(t, 'bandpass', 2500, 2, 0.001, 0.03, 0.12 * v, g); },                      // 板鼓
  tanggu(t, v, dest) { const S = Synth, g = S.bus(dest, 0.2); S.blip(t, 270, 175, 0.22, 0.36 * v, g); S.blip(t, 430, 300, 0.06, 0.08 * v, g); S.puff(t, 'bandpass', 1100, 0.9, 0.001, 0.045, 0.14 * v, g); },                         // 堂鼓
  bangzi(t, v, dest) { const S = Synth, g = S.bus(dest, 0.12); S.blip(t, 1480, 1420, 0.045, 0.16 * v, g); S.puff(t, 'bandpass', 1800, 4, 0.001, 0.02, 0.1 * v, g); },                 // 梆子
  sgong(t, v, dest) { const S = Synth, g = S.bus(dest, 0.35); [1, 1.48, 2.31].forEach((r, i) => S.blip(t, 520 * r, 700 * r, 0.42 / (1 + i * 0.5), 0.1 * v / (1 + i), g)); },               // 小鑼（「台」）：音會往上翹
  nao(t, v, dest) {   // 鐃鈸悶擊（鑼鼓經的「才」）
    const S = Synth, g = S.bus(dest, 0.25); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11 * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    S.noiseSrc(t, 0.18, S.filt('bandpass', 2400, 0.7, g)); [560, 905].forEach(f => S.blip(t, f, f, 0.12, 0.025 * v, g));
  },
  luo(t, v, dest) {   // 大鑼（「倉」）：音往下沉，比 gong 短，打在節奏裡不會糊
    const S = Synth, g = S.bus(dest, 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    [[1, 1], [1.47, 0.5], [2.05, 0.35], [2.9, 0.18]].forEach(([r, a]) => { const x = S.osc('sine', 190 * r, t, t + 1.3, S.gn(a, g)); x.frequency.exponentialRampToValueAtTime(150 * r, t + 0.9); });
    S.puff(t, 'bandpass', 700, 1, 0.003, 0.25, 0.25 * v, g);
  },
  tick(t, v, dest) { const S = Synth, g = S.bus(dest, 0.1); S.blip(t, 2000, 1800, 0.014, 0.08 * v, g); S.puff(t, 'bandpass', 3000, 1, 0.001, 0.012, 0.035 * v, g); },                   // 機關、漏刻的滴答
  anvil(t, v, dest) { const S = Synth, g = S.bus(dest, 0.7); [[1, 0.3], [1.5, 0.2], [2.76, 0.12]].forEach(([r, d]) => S.blip(t, 1100 * r, 1100 * r, d, 0.045 * v, g)); S.puff(t, 'bandpass', 2500, 1, 0.001, 0.02, 0.06 * v, g); },   // 鐵鎚敲石頭
  drip(t, v, dest) { const S = Synth, g = S.bus(dest, 1.2), f = 1300 + Math.random() * 1100; S.blip(t, f, f * 0.55, 0.07, 0.1 * v, g); S.blip(t + 0.09, f * 1.3, f * 0.9, 0.05, 0.045 * v, g); },   // 水滴
  sizzle(t, v, dest) { const S = Synth, g = S.bus(dest, 0.1); S.puff(t, 'bandpass', 3800, 0.5, 0.03, 0.24, 0.08 * v, g); },                                                               // 油鍋
  chop(t, v, dest) { const S = Synth, g = S.bus(dest, 0.12); S.blip(t, 310, 140, 0.05, 0.3 * v, g); S.puff(t, 'bandpass', 1300, 2, 0.001, 0.03, 0.16 * v, g); },                         // 菜刀剁砧板
  pot(t, v, dest) { const S = Synth, g = S.bus(dest, 0.25); S.blip(t, 540, 520, 0.38, 0.16 * v, g); S.blip(t, 1290, 1270, 0.16, 0.05 * v, g); S.puff(t, 'lowpass', 1800, 1, 0.001, 0.03, 0.1 * v, g); },   // 敲鍋子
  abacus(t, v, dest) { const S = Synth, g = S.bus(dest, 0.1); S.blip(t, 2300, 2200, 0.018, 0.09 * v, g); S.blip(t + 0.035, 1900, 1850, 0.016, 0.07 * v, g); S.puff(t, 'bandpass', 2800, 2, 0.001, 0.015, 0.05 * v, g); },   // 算盤「噠噠」
  slideup(t, v, dest) { const S = Synth, g = S.bus(dest, 0.25); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * v, t + 0.04); g.gain.setValueAtTime(0.09 * v, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42); const o = S.osc('sine', 520, t, t + 0.45, g); o.frequency.exponentialRampToValueAtTime(1400, t + 0.36); S.vib([o], t, t + 0.45, 9, 20, 0.05); },   // 滑哨往上
  slidedn(t, v, dest) { const S = Synth, g = S.bus(dest, 0.25); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * v, t + 0.04); g.gain.setValueAtTime(0.09 * v, t + 0.34); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48); const o = S.osc('sine', 1400, t, t + 0.5, g); o.frequency.exponentialRampToValueAtTime(420, t + 0.42); S.vib([o], t, t + 0.5, 9, 20, 0.05); },   // 滑哨往下
  boing(t, v, dest) { const S = Synth, g = S.bus(dest, 0.2); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); const o = S.osc('sine', 140, t, t + 0.58, g); o.frequency.exponentialRampToValueAtTime(420, t + 0.1); o.frequency.exponentialRampToValueAtTime(210, t + 0.5); S.vib([o], t, t + 0.58, 16, 35, 0.02); },   // 「咚～嗡」
  frame(t, v, dest) { const S = Synth, g = S.bus(dest, 0.25); S.blip(t, 125, 74, 0.28, 0.42 * v, g); S.puff(t, 'lowpass', 500, 1, 0.002, 0.06, 0.08 * v, g); },                          // 手鼓
  shimmer(t, v, dest) { const S = Synth, g = S.bus(dest, 0.9), k = 1 + Math.random() * 0.03; [1760, 2637, 3520].forEach((f, i) => S.blip(t + i * 0.012, f * k, f * k, 1.6 - i * 0.3, 0.018 * v, g)); },   // 劍鳴
  chime(t, v, dest) { const S = Synth, g = S.bus(dest, 0.9), f = [1047, 1175, 1319, 1568, 1760, 2093][Math.floor(Math.random() * 6)]; S.blip(t, f, f, 1.5, 0.045 * v, g); S.blip(t, f * 2.76, f * 2.76, 0.4, 0.01 * v, g); },   // 風鈴、狐火
  crack(t, v, dest) { const S = Synth, g = S.bus(dest, 0.8); S.puff(t, 'bandpass', 2600, 0.8, 0.001, 0.045, 0.1 * v, g); S.blip(t + 0.01, 2093, 2060, 0.28, 0.025 * v, g); S.blip(t + 0.03, 2794, 2760, 0.2, 0.018 * v, g); },   // 鏡子裂開
  sand(t, v, dest) {   // 流砂：細密顆粒流砂
    const S = Synth, g = S.bus(dest, 0.5), b = S.filt('bandpass', 2800, 0.9, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.065 * v, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    S.noiseSrc(t, 2.5, b, 0.72, 'grain');
  },
  thunder(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.55), b = S.filt('lowpass', 185, 0.7, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.55 * v, t + 0.08); g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    S.noiseSrc(t, 3.2, b, 0.65, 'brown');
  },
  // 風：緩慢低頻山風（粉紅雜訊更自然柔和）
  wind(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.32), b = S.filt('lowpass', 320, 0.75, g);
    b.frequency.setValueAtTime(250, t); b.frequency.linearRampToValueAtTime(640, t + 4.5); b.frequency.linearRampToValueAtTime(280, t + 9.5);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * v, t + 4); g.gain.linearRampToValueAtTime(0.0001, t + 9.8);
    S.noiseSrc(t, 10, b, 0.9, 'pink');
  },
  wave(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.24), b = S.filt('lowpass', 300, 0.55, g);
    b.frequency.setValueAtTime(260, t); b.frequency.linearRampToValueAtTime(1250, t + 2.4); b.frequency.linearRampToValueAtTime(240, t + 5.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.17 * v, t + 2.4); g.gain.linearRampToValueAtTime(0.0001, t + 5.8);
    S.noiseSrc(t, 5.9, b, 1, 'pink');
  },
  cricket(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.2), f = 3400 + Math.random() * 400; g.gain.setValueAtTime(0, t);
    for (let i = 0; i < 9; i++) { g.gain.setValueAtTime(0.016 * v, t + i * 0.045); g.gain.setValueAtTime(0, t + i * 0.045 + 0.022); }
    S.osc('sine', f, t, t + 0.45, g);
  },
  creak(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.55), b = S.filt('bandpass', 580, 12, g);
    b.frequency.setValueAtTime(480, t); b.frequency.linearRampToValueAtTime(840, t + 0.5); b.frequency.linearRampToValueAtTime(540, t + 1.1);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24 * v, t + 0.22); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
    const o = S.osc((S.waves && S.waves.rasp) ? 'rasp' : 'sawtooth', 44, t, t + 1.2, b); o.frequency.linearRampToValueAtTime(62, t + 0.55); o.frequency.linearRampToValueAtTime(42, t + 1.15);
  },
  whale(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.9), lp = S.filt('lowpass', 520, 0.8, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.15 * v, t + 0.9); g.gain.linearRampToValueAtTime(0.1 * v, t + 2.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
    const wt = (S.waves && S.waves.glottal) ? 'glottal' : 'sine';
    const o = S.osc(wt, 152, t, t + 4.1, lp); o.frequency.exponentialRampToValueAtTime(106, t + 1.6); o.frequency.exponentialRampToValueAtTime(132, t + 3.8);
    S.vib([o], t, t + 4.1, 2.8, 2.5, 0.4);
  },
  crowd(t, v, dest) {
    const S = Synth, g = S.bus(dest, 0.25), b = S.filt('bandpass', 950, 0.7, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.08 * v, t + 1.2); g.gain.linearRampToValueAtTime(0.06 * v, t + 2.4); g.gain.linearRampToValueAtTime(0.0001, t + 3.6);
    S.noiseSrc(t, 3.7, b, 0.8);
  },
});

// 五聲音階整體移 k 級（k = -1：宮調的旋律變成羽調，同一段旋律聽起來變成小調）
function synShift(s, k) {
  const P = [1, 2, 3, 5, 6];
  return s.replace(/([#b]?)([1-7])([',]*)/g, (all, acc, d, mk) => {
    const i = P.indexOf(+d); if (i < 0 || acc) return all;
    let oc = (mk.match(/'/g) || []).length - (mk.match(/,/g) || []).length, j = i + k;
    while (j < 0) { j += 5; oc--; } while (j > 4) { j -= 5; oc++; }
    return P[j] + (oc > 0 ? "'".repeat(oc) : ','.repeat(-oc));
  });
}

// ---------- 樂譜 ----------
// 每首：bpm 速度、do 是簡譜 1 的音高（MIDI）、swing 搖擺、wet 整首多加的殘響、gain 整首音量、close 和弦疊法、S 是依序演奏的段落
// 段落：ch 每小節一個和弦；m 旋律聲部 [樂器, 音量, 八度, 樂譜, 微調音高]；a 伴奏 [樂器, 音量, 八度, 型, 'c' 整個和弦／'s' 掃弦／'b' 低音]
//       d 鑼鼓（x 普通、X 重、o 輕）；f 段落最後一小節換上的過門；hit 段落第一拍敲一下；fx 環境音 [名稱, 整首出現幾次, 音量]
// 客棧的主題（碎裂迴廊、最終頭目、鏡淵都會引用它）
const SYN_INN_A = "5 5/ 6/ 1'-^ 6 5 3 5|6/ 5/ 3/ 5/ 6 1' 5---|5 5/ 6/ 1'- 2' 3' 2'^ 1'|2'/ 3'/ 2'/ 1'/ 6 1' 2'---~|3'- 2'/ 3'/ 5' 3' 2' 1' 6|5 6 1' 2' 6-^ 5-|3/ 5/ 6/ 1'/ 5 3 2/ 3/ 2/ 1/ 6, 1|2- 3/ 2/ 1/ 6,/ 1---";
const SYN_INN_M = synShift(SYN_INN_A, -1);
const SYN_IA = SYN_INN_A.split('|'), SYN_IM = SYN_INN_M.split('|');
const SYN_SETTLE_A = "3 5 6 1' 6 5 3-|2 3 5 3 2 1 2-|3 5 6 1' 2' 1' 6 5|6-v 5 6 5---|1' 6 1' 2' 3'- 2' 1'|6 5 6 1' 5---v|3 5 3 2 1- 6, 1|2-- 3 1---";
const SYN_LOVE_A = "3-- 5 6- 5 3|2--- 3 2 1 6,|1-- 2 3- 5 3|2-------|3-- 5 6- 1' 6|5--- 3 5 6 1'|2'-- 1' 6- 5 3|5-------";
const SYN_FB_INTRO = "6--- 1'- 3'-|2'--- 1'- 6-|4'--- 3'- 2'-|3'--- #5'- 3'-|6'--- 3'- 1'-|4'--- 2'- 6-|b7--- 2'- 4'-|3'-- 3'/ #5'/ 7'---";
const SYN_FB_A = "6--v 1' 3'- 2' 1'|6-- 3 6---|4'-- 3' 2'- 1' 6|5---~ 2'- 7-|2'--v 4' 6'- 4' 2'|3'-- 1' 6---|4'- 3' 2' 1'- 2' 4'|3'-- #5' 7'---";
const SYN_FB_A_H = "|0--- 6- 1'-||0--- 5- 7-||0--- 6- 3'-||0--- 3'- #5'-";
const SYN_FB_B = "2'/ 4'/ 2'/ 1'/ 6 1' 2'- 4'-|6'/ 4'/ 2'/ 1'/ 6 2' 4'---|3'/ 2'/ 1'/ 6/ 3 6 1'- 3'-|6'/ 3'/ 2'/ 1'/ 6 1' 3'---|4'/ 6'/ 4'/ 2'/ 1' 2' 4'- 6'-|b7'/ 5'/ 4'/ 2'/ b7 2' 4'---|3'/ #5'/ 7'/ #5'/ 3'/ #5'/ 7'/ #5'/ 3''- 7'-|#5'/ #5'/ #5'/ #5'/ 7'/ 7'/ 7'/ 7'/ 3''---~";
const SYN_FB_B2 = "6'---v 4'- 2'-|4'-- 2' 1'---|3'---v 2'- 1'-|6---~ 3'---|4'---v 6'- 4'-|b7'--- 5'- 4'-|3'--- #5'---|7'---~ 3''--->";
const SYN_FB_DESPAIR = [SYN_IM[0], SYN_IM[1], SYN_IM[2], "3- 2 1 3- #5-", "6---v 1'- 2'-", "4'--- 3'- 2'-", "5'--- 3'- 2' 3'", "5'- 6'- 7'---~"].join('|');
const SYN_FB_HOPE = "1''---v 5'- 3'-|2''-- 1'' 7'- 5'-|6'---v 3'- 1'-|3'-- 5' 6'---|4'-- 6' 1''- 6' 5'|5'-- 3' 1'---|2'-- 4' 6'- 1'' 6'|5'---~ 5'- 6' 7'";
const SYN_FB_HOPE_H = "1'--- 3'- 5'-|5'--- 2'- 7-|6--- 1'- 3'-|3'--- 6---|4'--- 2'- 6-|1'--- 5---|2'--- 4'- 6'-|5'--- 5'---";
const SYN_FB_CODA = "1''---~ 5'- 3'-|1''--- 6'- 4'-|5'--- 7'- 2''-|3''---~ #5'--->";
const SYN_BT_A = "6,v 6,/ 1/ 3 6,/ 1/ 2-^ 3-|5/ 3/ 2/ 3/ 6,- 6,/ 1/ 2/ 3/ 6,-|3 3/ 5/ 6 3/ 5/ 6-^ 1'-|2'/ 1'/ 6/ 5/ 6- 5/ 3/ 2/ 3/ 6,-|6v 6/ 1'/ 3' 2'/ 1'/ 6-^ 5-|3'/ 2'/ 1'/ 2'/ 3'- 5'/ 3'/ 2'/ 1'/ 6-|1'- 6/ 5/ 3/ 5/ 6- 3 5|6---~ 6,/ 1/ 2/ 3/ 5/ 3/ 2/ 1/";
const SYN_BT_B = "5- 6 1' 2'- 3' 5'|3'--- 2'/ 3'/ 2'/ 1'/ 6 5|6- 1' 2' 3'- 5' 6'|5'---~ 3'/ 5'/ 3'/ 2'/ 1' 2'|3'- 2' 1' 6- 1' 2'|3'/ 2'/ 1'/ 6/ 5/ 6/ 1'/ 2'/ 3'---|2'- 1' 6 5- 3 5|6---~ 0---";
const SYN_AR_E = "6-v 6 1' 2'-^ 1' 6|5 6 1' 2' 3'--->|||1'- 1' 2' 3'-^ 2' 1'|6 1' 2' 1' 6---|2'- 2' 3' 5'-^ 3' 2'|3'- 2' 1' 6---";
const SYN_AR_D = "||5'- 3' 2' 3'-^ 2' 1'|2' 3' 2' 1' 5---~|||0--- 5'/ 3'/ 2'/ 3'/ 5'-|6'- 5' 3' 6'---";
const SYN_CK_A = "1 0 3 0 5- 3 5|6 5 3 5 1'-> 0-|2 0 3 0 5- 6 5|3/ 2/ 1/ 2/ 3 5 2- 0-|1' 0 6 0 5- 6 1'|2'/ 1'/ 6/ 1'/ 2' 3' 5'-> 0-|3'/ 2'/ 1'/ 6/ 5/ 6/ 1'/ 2'/ 3' 2' 1' 6|5 0 5v 0 1- 0-";
const SYN_CK_D = "|0----- 5'/ 6'/ 5'||0----- 3'/ 5'/ 6'||0----- 6'/ 5'/ 3'||0----- 1'' 0";
const SYN_EM_A = "1'--v 2' 3'- 5'-|5'-- 3' 2'---|6--v 1' 2'- 3'-|3'-- 2' 1'- 5-|4'-- 6' 5'- 3' 1'|3'-- 2' 1'---|2'-- 3' 5'- 6' 1''|5'---~ 2'- 5'-";
const SYN_EM_B = "5- 6 1' 3'- 2' 1'|6---~ 5- 3-|4- 6 1' 2'- 1' 6|5---~ 0- 5 6|3'- 2' 1' 2'- 1' 6|1'-- 6 5- 3-|2- 3 5 6- 1' 2'|5'---~ 2'- 0-";
const SYN_EM_C = "6-v 1' 2' 3'- 2' 1'|6- 5 3 6---|2'-v 3' 5' 6'- 5' 3'|2'---~ 1'- 6-|4'- 3' 2' 1'- 2' 3'|5'--- 3'/ 2'/ 1'/ 2'/ 3'-|6'- 5' 3' 2'- 1' 6|2'- 3'- 5'---~";
const SYN_EM_CODA = "1''---~ 5'- 3'-|4'-- 6' 5'- 3'-|2'-- 3' 5'- 2'-|1'-------~";
const SYN_YQ_A = "5- 6 1' 2'--^ 3'|3'---~ 2'- 1' 6|6- 1' 2' 3'- 5' 3'|2'---~ 2'- 1' 2'|3'- 5' 6' 5'--^ 3'|2'---v 1'- 6-|5- 6 1' 2'- 3' 2'|1'-------";
const SYN_TRACKS = {
  // 雲來客棧：D 宮調，六段輪流——引子、笛子主題、二胡（附點與切分）、笛子與二胡問答、揚琴獨奏跑堂、全體齊奏。
  // 鑼鼓經：拍板、梆子、堂鼓、小鑼「台」，句尾大鑼「倉 才 倉 才 倉」。熱鬧、喜氣、耐聽
  inn: { bpm: 116, do: 62, close: 1, wet: 0.04, S: [
    { ch: '15 15',
      m: [['yangqin', 0.8, 0, "1/ 2/ 3/ 5/ 6/ 1'/ 2'/ 3'/ 5'-~ 0-|0-------"]],
      a: [['ruan', 0.8, 0, '----------------|0-------1---0---', 'b']],
      d: { bangu: 'o---o---o-o-oooo|x-x-x-x---------', sgong: '----------------|x---x---x-------' } },
    { ch: '15 15 15 52 63 15 63 15',
      m: [['dizi', 0.85, 0, SYN_INN_A]],
      a: [['yangqin', 0.32, 1, '0-21-2-10-21-2-1|0-2-1-2-3-2-1-2-'], ['ruan', 0.8, 0, '0---1---0-0-1---', 'b'], ['sheng', 0.3, 1, 'x-------x-------', 'c']],
      d: { clap: 'x-------x-------', bangzi: '--o---o---o---o-', tanggu: 'o-----o---o-----', sgong: '----------------|------------x---' },
      f: { sgong: '--------x---x-x-', bangu: '--------o-o-x-x-' } },
    { ch: '52 63 15 52 63 15 26 52',
      m: [['erhu', 0.85, 0, "5.v 6/ 5 3 2. 3/ 5-|6. 1'/ 6 5 3- 0 2/ 3/|5. 6/ 1' 6 5 3 2 3|5---> 0 5/ 6/ 1' 2'|3'.v 5'/ 3' 2' 1'- 6-|1'. 2'/ 1' 6 5- 3 5|6 5 6 1' 2'/ 3'/ 2'/ 1'/ 6 1'|5--- 3 5 6 1'"]],
      a: [['pipa', 0.4, 1, '--x---x---x-x-x-', 's'], ['yangqin', 0.28, 1, '0-------2-1-----'], ['ruan', 0.8, 0, '0-----0-1---0---', 'b']],
      d: { frame: 'x--o--x-x--o--x-', clap: 'x-------x-------', bangzi: '----o-------o---' },
      f: { sgong: '--------x---x-x-', nao: '------------x---' } },
    { ch: '15 15 52 52 63 63 26 15',
      m: [['dizi', 0.85, 0, "1'/ 2'/ 3'/ 5'/ 3' 2'^ 1'- 6 1'|2'- 1'/ 6/ 5/ 6/ 1'-~ 0-|||6/ 1'/ 2'/ 3'/ 2' 1' 6- 5 6|1'- 6/ 5/ 3/ 5/ 6-~ 0-|2'/ 3'/ 2'/ 1'/ 6 1' 2'/ 1'/ 6/ 5/ 3 5|6/ 5/ 3/ 2/ 1- 1/ 2/ 3/ 5/ 1'-"],
          ['erhu', 0.85, 0, "||5/ 6/ 5/ 3/ 2 3 5- 6 5|3- 2/ 3/ 5/ 6/ 5-> 0-|||2'/ 3'/ 2'/ 1'/ 6 1' 2'/ 1'/ 6/ 5/ 3 5|6/ 5/ 3/ 2/ 1- 1/ 2/ 3/ 5/ 1'-"],
          ['pipa', 0.5, -1, "||5/ 6/ 5/ 3/ 2 3 5- 6 5|3- 2/ 3/ 5/ 6/ 5- 0-||||"]],
      a: [['yangqin', 0.28, 1, '0-2-1-2-0-2-1-2-'], ['ruan', 0.8, 0, '0---1---0---1-0-', 'b']],
      d: { clap: 'x-------x-------', bangzi: '--o---o---o---o-', tanggu: 'o-------o-o-----', sgong: '----------------|------------x---|----------------|----------------',
           luo: '----------------|----------------|----------------|--------x---x---', nao: '----------------|----------------|----------------|----------x---x-' } },
    { ch: '15 26 63 15 15 26 52 15',
      m: [['yangqin', 0.8, 0, "5/ 6/ 1'/ 6/ 5/ 3/ 5/ 6/ 1'/ 2'/ 1'/ 6/ 5-|6/ 1'/ 2'/ 1'/ 6/ 5/ 6/ 1'/ 2'/ 3'/ 2'/ 1'/ 2'-|3'/ 2'/ 3'/ 5'/ 3'/ 2'/ 1'/ 2'/ 3'- 6-|5/ 3/ 5/ 6/ 1'/ 6/ 5/ 3/ 2- 1-|5/ 6/ 1'/ 6/ 5/ 3/ 5/ 6/ 1'/ 2'/ 3'/ 5'/ 3'-|2'/ 3'/ 2'/ 1'/ 6/ 1'/ 2'/ 3'/ 2'/ 1'/ 6/ 5/ 6-|5/ 6/ 5/ 3/ 2/ 3/ 5/ 6/ 5/ 3/ 2/ 3/ 5-|1'/ 6/ 5/ 6/ 1'/ 2'/ 3'/ 2'/ 1'-~ 0-"],
          ['zheng', 0.42, 0, "5---v 6---|2'---v 1'---|3'--- 6---|5--- 1'---|5---v 6---|2'---v 3'---|5'--- 2'---|1'-------"],
          ['dizi', 0.55, 0, "|||0--- 0 5'/ 6'/ 5'-^||||0--- 0 3'/ 5'/ 6'-^"]],
      a: [['sheng', 0.32, 1, 'x-------x-------', 'c'], ['ruan', 0.75, 0, '0-------1-------', 'b']],
      d: { wood: 'x---o---x---o---', bangzi: '--o---o---o---o-' },
      f: { bangu: '--------oooox-x-', sgong: '------------x---' } },
    { ch: '15 15 15 52 63 15 63 15', hit: ['cymbal'],
      m: [['dizi', 0.72, 0, SYN_INN_A], ['suona', 0.36, 0, SYN_INN_A], ['erhu', 0.45, -1, SYN_INN_A]],
      a: [['yangqin', 0.3, 1, '0-21-2-10-21-2-1|0-2-1-2-3-2-1-2-'], ['pipa', 0.32, 1, '--x---x---x---x-', 's'], ['ruan', 0.85, 0, '0---1---0-0-1---', 'b'], ['sheng', 0.3, 1, 'x-------x-------', 'c']],
      d: { clap: 'x-------x-------', bangzi: '--o---o---o---o-', tanggu: 'x-----x---x---o-', nao: '----o-------o---', sgong: '----------------|------------x---' },
      f: { luo: 'x---x---x-------', nao: 'x-x-x-x-x-------', bangu: 'x-x-x-x-x-------', tanggu: 'x---x---x-------' } },
  ] },

  // 桃溪夜市：G 宮調，嗩吶和笛子對唱、琵琶掃弦、拍板小鑼。後半轉到羽調，帶一點「會遇到什麼奇人」的神秘
  market: { bpm: 112, do: 67, fx: [['crowd', 8, 1]], S: [
    { ch: '135 135 461 572 135 613 246 572', hit: ['cymbal'],
      m: [['suona', 0.56, 0, "5 5 6 5 3 5 6 1'|6 5 3 5 6---|||1' 1' 2' 1' 6 1' 6 5|3 5 6 1' 6---|5/ 6/ 5/ 3/ 2 3 5- 6-|5 3 2 3 5---"],
          ['dizi', 0.8, 0, "||1' 6 1' 2' 3'- 2' 1'|2' 1' 6 1' 2'---|||3'- 2'- 1'- 2'-|3' 2' 1' 6 5---"]],
      a: [['pipa', 0.48, 1, '0-2-3-2-1-2-3-2-'], ['ruan', 0.85, 0, '0---2---0---2---', 'b']],
      d: { clap: 'x-x-o-xxx-x-o-xx', sgong: '----x-------x---', frame: 'x-------x-------' }, f: { sgong: '----x-----x-x-x-', cymbal: '------------x---' } },
    { ch: '613 613 461 461 246 246 572 572',
      m: [['pipa', 0.9, 0, "6 6 3' 2' 1' 2' 1' 6|5 6 1' 6 3---|6 1' 6 5 6- 1'-|2' 1' 6 5 6---|2 3 5 6 5 6 1' 2'|3' 2' 1' 6 2'---|5/ 5/ 6/ 5/ 3 5 6 1' 2' 3'|5'- 5'/ 5'/ 5' 5'- 0-"],
          ['suona', 0.46, 0, "|||||||5- 5/ 5/ 5 5- 0-"]],
      a: [['yangqin', 0.4, 1, '0-2-1-2-3-2-1-2-'], ['sheng', 0.45, 1, 'x-------x-------', 'c'], ['ruan', 0.85, 0, '0-----0-2---0---', 'b']],
      d: { clap: 'x---o-x-x---o-xx', woodHi: '--x---x---x---x-', frame: 'x-------x-------' }, f: { sgong: 'x---x---x-x-x-x-', frame: 'x---x---x-x-x-x-' } },
  ] },

  // 桃溪河畔：降 A 宮調，古箏主旋律、簫的對旋律、二胡的長歎，水聲蟲鳴，沒有鼓。溫柔、有一點心動
  river: { bpm: 68, do: 68, swing: 0.06, wet: 0.14, fx: [['wave', 5, 0.7], ['cricket', 16, 1]], S: [
    { ch: '135 613 461 135 461 135 246 572',
      m: [['zheng', 0.85, 0, "3- 5 6 5---|6 5 3 2 3---|1- 2 3 6,- 1-|2 3 2 1 5,---|6,- 1 2 3- 5-|6 5 3 5 3---|2- 3 5 6- 5 3|2--- 0---"],
          ['xiao', 0.55, 1, "||||1'-------|5-------|6-------|5-------"]],
      a: [['zheng', 0.3, 0, '0---2---3---2---'], ['sheng', 0.24, 1, 'x---------------', 'c'], ['guqin', 0.42, -1, '0-------2-------']] },
    { ch: '613 461 135 572 461 135 572 135',
      m: [['erhu', 0.85, 0, "6-- 1' 6- 5-|6--- 0 5 6 1'|5-- 6 5- 3-|2------ 0|1'-- 2' 1'- 6-|5--- 0 3 5 6|5- 3- 2- 3 2|1-------"],
          ['xiao', 0.42, 1, "||||||7-------|1'-------"]],
      a: [['zheng', 0.4, 1, '0123----3---2---|0-1-2---3-------'], ['huqin', 0.3, 0, 'x---------------', 'c'], ['guqin', 0.44, -1, '0-------2-------']] },
  ] },

  // 後山礦坑：A 羽調，古琴在坑道裡稀疏地迴響、鐵鎚、滴水、石磬；後半二胡低吟、塤在更低的地方跟著，大鼓像遠處的心跳（v28b：更低、更慢、更沉）
  quarry: { bpm: 72, do: 57, wet: 0.32, fx: [['drip', 16, 1]], S: [
    { ch: '613 613 461 461 613 613 572 613',
      m: [['guqin', 0.95, 0, "6,- 3- 2 3 0-|0--- 6- 5 3|6--- 1'- 6-|5 3 5 6 3---|6,- 3- 5 6 0-|0--- 1'- 6 5|5-- 3 2- 5,-|6,-------"]],
      a: [['qing', 0.3, 1, '----------------|--------3---2-1-'], ['erhu', 0.3, -1, '0---------------'], ['sub', 0.8, 0, '0---------------', 'b']],
      d: { anvil: '------x---------|--------------o-', taiko: 'o-------o-------|o---------------' } },
    { ch: '246 246 613 613 461 572 613 613',
      m: [['erhu', 0.9, 0, "2--- 3- 6-|6--- 2---|1'-- 6 5- 3-|6-------|1'--- 6- 1'-|2'--- 7- 5-|6-- 5 3- 5-|6-------"],
          ['xun', 0.45, -1, "2--- 3- 6-|6--- 2---|1'-- 6 5- 3-|6-------|1'--- 6- 1'-|2'--- 7- 5-|6-- 5 3- 5-|6-------"]],
      a: [['zheng', 0.4, 0, '0-------2---3---'], ['qing', 0.3, 1, '------------3---|----------------'], ['sub', 0.9, 0, '0---------------', 'b'], ['huqin', 0.32, 0, 'x---------------', 'c']],
      d: { anvil: '----------x-----|----------------', taiko: 'x-------x-o-----|x-------x---o-x-' } },
  ] },

  // 荒山古墓：D 小調，簫、走音似的二胡滑音、編鐘慢慢敲、遠處的木魚，風聲很慢、退在背景。陰森裡帶著將軍陵的肅穆
  tomb: { bpm: 66, do: 65, wet: 0.3, fx: [['wind', 4, 0.7]], S: [
    { ch: '613 613 246 613 461 246 3#57 613',
      m: [['xiao', 0.9, 0, "6--- 1'- 7-|6------ 0|2'--- 1'- 6-|7-- 1' 6---|1'--- 6- 4-|2-- 4 6---|#5--- 7- 3'-|6-------"]],
      a: [['guqin', 0.5, -1, '0-----------2---|----------------'], ['bianzhong', 0.6, 0, '0---------------|----------------|----------------|----------------'], ['choir', 0.28, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']],
      d: { wood: '----------------|------o---------' } },
    { ch: '246 613 461 3#57 246 613 3#57 613',
      m: [['erhu', 0.7, 0, "2'-- b3' 2'---|1'-- 7 6---|4--- b7- 6-|#5------ 0", 0.18],
          ['xiao', 0.9, 0, "||||2'--- 4'- 2'-|1'-- 2' 6---|7--- #5- 7-|6-------"]],
      a: [['guqin', 0.55, -1, '0-------2-------|0-----------3---'], ['bianzhong', 0.6, 0, '----------------|----------------|----------------|0---------------'], ['choir', 0.3, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']],
      d: { wood: '----------------|----------o-----', taiko: 'o---------------|----------------|----------------|----------------' } },
  ] },

  // 狐仙古林：E 羽調，飄渺的笛子、古箏刮奏、鋼片琴和風鈴像一團團狐火；後半笛子一蹦一跳，帶一點狐狸的俏皮
  fox: { bpm: 84, do: 67, swing: 0.08, wet: 0.2, fx: [['chime', 14, 1]], S: [
    { ch: '613 613 572 572 461 461 572 613',
      m: [['dizi', 0.8, 0, "6- 1' 2' 3'- 2' 1'|2' 1' 6 5 6---|5- 6 1' 2'- 1' 6|5 6 5 3 2---|6- 1' 2' 3'- 5'-|3' 2' 1' 2' 1'---|2' 3' 2' 1' 6- 5-|6------ 0"]],
      a: [['zheng', 0.45, 1, '0123------------|--------2---1---'], ['celesta', 0.4, 2, '------3-----2---'], ['sheng', 0.45, 1, 'x---------------', 'c'], ['bassPluck', 0.7, 0, '0---------0-----', 'b']],
      d: { frame: 'x-----o---x-----', woodHi: '------------o---' } },
    { ch: '461 572 613 613 461 572 357 613',
      m: [['dizi', 0.8, 0, "1' 0 6 0 1' 2' 1' 6|2' 0 7 0 2' 3' 2' 7|3' 0 1' 0 3' 5' 3' 2'|3'--- 0---|1' 0 6 0 1' 2' 1' 6|2' 0 7 0 2' 3' 5' 3'|3'- 2'- 7- 5-|6-------"],
          ['celesta', 0.5, 1, "0 1' 0 6 0---|0 2' 0 7 0---|0 3' 0 1' 0---|0--- 3' 5' 3' 6'|0 1' 0 6 0---|0 2' 0 7 0---||"]],
      a: [['zheng', 0.4, 1, '0---2---3---2---'], ['sheng', 0.45, 1, 'x---------------', 'c'], ['bassPluck', 0.7, 0, '0-----0-2-------', 'b']],
      d: { frame: 'x-----o-x---o---', woodHi: '----o-------o---', clap: '--------------o-' } },
  ] },

  // 偃師地宮：F 調的商調（以 G 為主），大鑼開門；揚琴三三二的齒輪節奏、木魚咬著梆子（三對四）、擒縱的滴答聲，塤吹古老的旋律；
  // 後半編磬（石頭的鐘）敲旋律、琵琶三音一組在四拍裡打轉，最後所有機關一起轉、笛子顫音往上
  mech: { bpm: 100, do: 65, close: 1, wet: 0.1, S: [
    { ch: '26 26 15 26 26 15 52 26', hit: ['luo'],
      m: [['xun', 0.9, 0, "2-- 3 2- 6,-|1-- 2 6,---|5-- 6 5- 3-|2-------|2-- 3 5- 6-|1'-- 6 5---|6- 5 3 2- 1-|2-------"]],
      a: [['yangqin', 0.3, 1, '0--1--2-0--1--2-|0--1--2-1--2--3-'], ['sheng', 0.3, 1, 'x---------------', 'c'], ['ruan', 0.75, 0, '0-------0-----1-', 'b']],
      d: { wood: 'x--x--x-x--x--x-', bangzi: '----x-------x---', tick: 'o-o-o-o-o-o-o-o-' },
      f: { sgong: '------------x---' } },
    { ch: '52 52 26 26 15 15 52 26',
      m: [['qing', 0.85, 0, "5- 6 5 3- 2-|5- 6 1' 6---|2'- 1' 6 5- 6-|2'-------|1'- 2' 1' 6- 5-|1'- 6 5 3---|5- 3 2 1- 2-|2-------"],
          ['erhu', 0.42, 0, "2-------|3-------|6-------|5-------|5-------|3-------|2-------|6,-------"]],
      a: [['pipa', 0.24, 0, '0120120120120121'], ['ruan', 0.75, 0, '0-------0-----1-', 'b'], ['sheng', 0.28, 1, 'x---------------', 'c']],
      d: { wood: 'x--x--x-x--x--x-', bangzi: '----x-------x---', tick: 'o-o-o-o-o-o-o-o-' },
      f: { wood: 'x--x--x-x-x-xxxx', sgong: 'x-----------x---' } },
    { ch: '26 15 52 26', hit: ['luo'],
      m: [['dizi', 0.75, 0, "2'---~ 3'---~|5'---~ 3'- 2'-|1'- 2' 1' 6- 5-|2'-------~"]],
      a: [['yangqin', 0.3, 1, '0-1-2-1-0-1-2-1-'], ['pipa', 0.22, 0, '0120120120120121'], ['ruan', 0.8, 0, '0---0---0---1---', 'b'], ['sheng', 0.3, 1, 'x---------------', 'c']],
      d: { tanggu: 'x--x--x-x--x--x-', wood: 'x--x--x-x--x--x-', tick: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---' },
      f: { luo: 'x-------x---x---', tanggu: 'x-x-x-x-xxxxxxxx' } },
  ] },

  // 孤峰劍冢：C 羽調，古琴獨白、簫在遠處應答、風雪與劍鳴；後半簫領著弦樂湧上來，蒼涼裡有一股傲氣
  sword: { bpm: 72, do: 63, wet: 0.25, fx: [['wind', 5, 0.9], ['shimmer', 9, 1]], S: [
    { ch: '613 613 461 572 613 357 461 613',
      m: [['guqin', 0.95, -1, "6- 3- 2 3 5-|6--- 0---|1'- 6- 5 6 3-|2--- 5,---|6,- 3- 5 6 1'-|7- 5- 3---|1'- 6- 4- 6-|6,-------"],
          ['xiao', 0.6, 1, "|0--- 3'- 2' 1'||0--- 2'- 1' 7||0--- 5- 7-||0- 3' 2' 1'- 6-"]],
      a: [['sub', 0.6, 0, '0---------------', 'b'], ['strings', 0.35, 0, 'x---------------', 'c']],
      d: { taiko: 'o---------------|----------------|----------------|----------------' } },
    { ch: '135 572 613 613 461 572 613 613',
      m: [['xiao', 0.92, 1, "5-- 1' 3'---|2'-- 1' 7- 5-|6-- 1' 3'- 2' 1'|6-------|1'-- 2' 1'- 6-|7-- 1' 2'---|3'- 2' 1' 6- 5-|6-------"],
          ['erhu', 0.52, 0, "||||1'-- 2' 1'- 6-|7-- 1' 2'---|3'- 2' 1' 6- 5-|6-------"]],
      a: [['guqin', 0.6, -1, '0-------2-------|0-----2-3-------'], ['strings', 0.72, 0, 'x---------------', 'c'], ['horn', 0.34, -1, '0---------------|----------------'], ['sub', 0.68, 0, '0---------------', 'b']],
      d: { taiko: 'x---------------|----------o-----' }, f: { taiko: 'x-------o---o-o-' } },
  ] },

  // 流霞仙島：F 宮調，笛子和古箏的二重奏、豎琴似的刮奏、海浪、無詞的合唱、鈴。明亮悠遠、仙氣飄飄
  xia: { bpm: 88, do: 65, swing: 0.06, wet: 0.18, fx: [['wave', 6, 1], ['chime', 8, 0.7]], S: [
    { ch: '135 613 461 572 135 613 246 572',
      m: [['dizi', 0.8, 0, "5- 6 1' 2'- 1' 6|1'- 6 5 3---|6- 1' 2' 3'- 2' 1'|2'--- 5---|3'- 2' 1' 2'- 1' 6|1'- 6 5 6---|2'- 1' 6 5- 6 1'|2'------ 0"],
          ['zheng', 0.7, 0, "|0--- 3/ 5/ 6/ 1'/ 3'-||0--- 5/ 6/ 1'/ 2'/ 5'-||0--- 6/ 1'/ 2'/ 3'/ 6'-||0- 5/ 6/ 1'/ 2'/ 3'/ 2'/ 1'/ 6/ 5-"]],
      a: [['zheng', 0.35, 1, '0123------------|----------------'], ['choir', 0.5, 1, 'x---------------', 'c'], ['celesta', 0.35, 2, '------3-------2-'], ['bassPluck', 0.7, 0, '0-------2-------', 'b']],
      d: { frame: 'x-------o-----o-' } },
    { ch: '461 572 357 613 461 572 135 135',
      m: [['zheng', 0.9, 0, "6- 1'- 2' 1' 6 5|5- 2'- 7 2' 5'-|3'- 5'- 3' 2' 7-|6-- 1' 3'---|6- 1'- 2' 1' 6 1'|2'- 5'- 3' 2' 1' 2'|1'-- 5 3- 5-|1'------ 0"],
          ['dizi', 0.5, 0, "1'-------|2'-------|5'-------|3'-------|1'-------|2'-------|3'--- 5'---|5'-------"]],
      a: [['yangqin', 0.3, 1, '0-1-2-1-3-1-2-1-'], ['choir', 0.55, 1, 'x---------------', 'c'], ['celesta', 0.35, 2, '--3-------2-----'], ['bassPluck', 0.7, 0, '0-------2---0---', 'b']],
      d: { frame: 'x-----o-x-----o-', woodHi: '------------o---' } },
  ] },

  // 歸墟海眼：降 B 小調，極低的長音、像漩渦一樣打轉的弦樂、悶在水裡的鐘、船板、鯨鳴，二胡在上面哭
  guixu: { bpm: 70, do: 61, wet: 0.35, fx: [['whale', 4, 1], ['creak', 6, 0.8], ['wave', 4, 0.6]], S: [
    { ch: '613 613 461 461 246 246 3#57 613',
      m: [['erhu', 0.85, 0, "||1'--- 6- 4-|6-- 5 4---|2'--- 1'- 6-|4-- 6 2'---|3'-- 2' 7- #5-|6-------"]],
      a: [['stacc', 0.55, 1, '0-1-2-3-2-1-2-1-'], ['sub', 0.9, 0, '0---------------', 'b'], ['choir', 0.34, 0, 'x---------------', 'c'], ['bianzhong', 0.4, 0, '--------0-------|----------------']],
      d: { taiko: 'x---------------|--------o-------' } },
    { ch: '461 572 613 613',
      m: [['erhu', 0.9, 0, "1'- 4'- 6'---|5'-- 4' 2'- 7-|1'-- 2' 3'- 1'-|6------ 0"]],
      a: [['stacc', 0.6, 1, '0-1-2-3-2-1-2-1-'], ['sub', 0.9, 0, '0---------------', 'b'], ['strings', 0.6, 0, 'x---------------', 'c'], ['bianzhong', 0.4, 0, '0---------------|----------------']],
      d: { taiko: 'x-------o-------|x-----o-x-------' } },
    { ch: '246 3#57 613 613',
      m: [['erhu', 0.9, 0, "2'-- 4' 6'- 4'-|3'--- #5- 7-|6-- 7 1'- 3'-|6-------"]],
      a: [['stacc', 0.6, 1, '0-1-2-3-2-1-2-1-'], ['pipa', 0.3, 1, '3333333333333333|3333333333333333|2222222222222222|----------------'], ['sub', 0.9, 0, '0---------------', 'b'], ['strings', 0.6, 0, 'x---------------', 'c']],
      d: { taiko: 'x-------o-------|x-----o-x---o-o-' }, hit: ['gong'] },
  ] },

  // 鏡淵：升 F 小調，音樂盒彈著「變了調的客棧旋律」，倒放的撥弦、微微走音的二胡、鏡子裂開的聲音。懷念、後悔、失真
  jing: { bpm: 76, do: 69, wet: 0.3, gain: 1.2, fx: [['crack', 9, 1], ['chime', 6, 0.5]], S: [
    { ch: '613 613 461 613 135 135 246 613',
      m: [['mbox', 0.9, 0, SYN_INN_M]],
      a: [['rev', 0.6, 1, '0-------2-------|--------3-------'], ['huqin', 0.28, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']] },
    { ch: '461 572 613 613 461 3#57 613 613',
      m: [['erhu', 0.8, -1, "1'--- 6---|7--- 5- 2'-|1'-- 7 6---|3------ 0|4--- 6- 1'-|7--- #5---|6-------|", -0.3],
          ['mbox', 0.7, 0, "|0----- 3' 2'||0- 2 3 5 3 2-||0---- 7 #5 3||0--- 2 3 5 3"]],
      a: [['rev', 0.6, 1, '--------0-------|0-------1-------'], ['celesta', 0.3, 2, '----------3-----|----------------'], ['huqin', 0.32, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']] },
  ] },

  // 雲海天闕：D 宮調。古箏刮奏開雲、雲鑼像星星；笛子吹很長的仙樂（倚音、顫音），排簫與笙、編鐘的莊重長句；
  // 最後嗩吶、笛子、胡琴群一起唱主題，大鑼、雲鑼、堂鼓全上；古琴與編鐘收尾。神聖、宏大、純粹的中國味
  yunque: { bpm: 76, do: 62, close: 1, wet: 0.22, fx: [['wind', 3, 0.45], ['thunder', 2, 0.35]], S: [
    { ch: '15 15 26 15',
      m: [['zheng', 0.7, 0, "1// 2// 3// 5// 6// 1'// 2'// 3'// 5'--- 0-|5'// 3'// 2'// 1'// 6// 5// 3// 2// 1--- 0-|2// 3// 5// 6// 1'// 2'// 3'// 5'// 6'--- 0-|0-------"],
          ['yunluo', 0.32, 0, "0--- 5' 3' 2' 1'|0--- 6 1' 2' 3'|0--- 6' 5' 3' 2'|1'- 2'- 3'- 5'-"]],
      a: [['guqin', 0.5, -1, '0---------------'], ['bianzhong', 0.45, 0, '0---------------|----------------'], ['sheng', 0.25, 1, 'x---------------', 'c']] },
    { ch: '15 63 26 52 15 26 52 15',
      m: [['dizi', 0.85, 0, SYN_YQ_A]],
      a: [['zheng', 0.25, 1, '0-1-2-3-4-3-2-1-'], ['sheng', 0.3, 1, 'x---------------', 'c'], ['bianzhong', 0.4, 0, '0---------------|----------------'], ['guqin', 0.35, -1, '0-------1-------']],
      d: { taiko: 'o---------------|----------------' } },
    { ch: '63 26 15 52 63 26 52 15',
      m: [['paixiao', 0.8, 0, "6--- 5- 3-|2--- 3- 5-|6--- 1'- 2'-|3'-------|2'--- 1'- 6-|5--- 3- 2-|3--- 5- 6-|1'-------"]],
      a: [['bianzhong', 0.4, 0, '0---------------'], ['sheng', 0.4, 1, 'x-------x-------', 'c'], ['huqin', 0.3, 1, 'x---------------', 'c'], ['yunluo', 0.3, 1, '----0---2---1---']],
      d: { taiko: 'x---------------|--------o-------' },
      f: { taiko: 'x-------x---x-x-', luo: '------------x---' } },
    { ch: '15 63 26 52 15 26 52 15', hit: ['luo', 'cymbal'],
      m: [['suona', 0.38, 0, SYN_YQ_A], ['dizi', 0.56, 0, SYN_YQ_A], ['huqin', 0.38, -1, SYN_YQ_A], ['horn', 0.4, -1, SYN_YQ_A]],
      a: [['zheng', 0.25, 1, '0-1-2-3-4-3-2-1-'], ['choir', 0.45, 1, 'x---------------', 'c'], ['sheng', 0.28, 1, 'x-------x-------', 'c'], ['bianzhong', 0.4, 0, '0-------2-------'], ['ruan', 0.7, 0, '0-------1-------', 'b'], ['yunluo', 0.25, 1, '------0-------1-']],
      d: { taiko: 'x-------x-------', tanggu: '----x-------x-x-', cymbal: 'x---------------|----------------|----------------|----------------' },
      f: { taiko: 'x---x---x-x-x-x-', luo: 'x-----------x---' } },
    { ch: '52 26 15 15', hit: ['luo'],
      m: [['guqin', 0.95, -1, "5- 1'- 2'---|6- 2'- 3'---|1'- 2'- 3'- 5'-|1'-------"], ['bianzhong', 0.7, 0, "|||5--- 1'---"]],
      a: [['sheng', 0.25, 1, 'x---------------', 'c'], ['sub', 0.5, 0, '0---------------', 'b']] },
  ] },

  // 一般戰鬥：G 調的羽調（以 E 為主）。板鼓急催開場；二胡主題、琵琶十六分音符的輪奏（像《十面埋伏》那種緊）、笛子往上衝、
  // 最後嗩吶和二胡一起唱。鑼鼓經取代西洋鼓組：堂鼓、大鼓、板鼓、鐃鈸、大鑼。緊湊熱血、不刺耳
  battle: { bpm: 152, do: 67, close: 1, gain: 0.85, S: [
    { ch: '63 63',
      m: [['pipa', 0.7, 0, "6,-------~|6,--- 0---"]],
      a: [['ruan', 0.8, 0, '----------------|0---0---0-------', 'b']],
      d: { bangu: 'o-o-o-o-oooooooo|x-x-x-x-x-------', luo: '----------------|x---x---x-------', nao: '----------------|--x---x---------', tanggu: 'o---o---o-o-o-o-|x---x---x-------' } },
    { ch: '63 63 36 63 63 15 26 63', hit: ['cymbal'],
      m: [['erhu', 0.95, 0, SYN_BT_A]],
      a: [['pipa', 0.26, 0, '0012001200120012|0012001200210012'], ['ruan', 0.85, 0, '0-0-0-0-0-0-1-0-', 'b'], ['huqin', 0.28, 0, 'x-------x-------', 'c']],
      d: { tanggu: 'x-x-x-x-x-x-x-x-', taiko: 'x-------x-------', nao: '----x-------x---', bangu: '------o-------oo' },
      f: { luo: '--------x---x---', nao: '----x-----x---x-', bangu: '--------oooox-x-' } },
    { ch: '15 15 26 52 63 15 52 63',
      m: [['dizi', 0.85, 0, SYN_BT_B], ['erhu', 0.45, 0, "5-------|3'-------|6-------|5-------|6-------|1'-------|2'-------|6-------"]],
      a: [['yangqin', 0.28, 1, '0-1-2-1-0-1-2-1-'], ['ruan', 0.85, 0, '0-0-0-0-0-0-1-0-', 'b']],
      d: { tanggu: 'x--x--x-x--x--x-', taiko: 'x-------x-------', nao: '----x-------x---', bangu: '--o---o---o---o-' },
      f: { luo: 'x-------x---x---', bangu: '----oooox-x-x-x-' } },
    { ch: '63 63 36 63 63 15 26 63', hit: ['luo', 'cymbal'],
      m: [['suona', 0.5, 0, SYN_BT_A], ['erhu', 0.6, 0, SYN_BT_A], ['huqin', 0.32, -1, SYN_BT_A]],
      a: [['pipa', 0.26, 0, '0012001200120012|0012001200210012'], ['ruan', 0.85, 0, '0-0-0-0-0-0-1-0-', 'b']],
      d: { taiko: 'x---x---x---x---', tanggu: 'x-x-x-x-x-x-x-x-', nao: '----x-------x---', bangu: '--o---o---o---oo', sgong: '----------------|------------x---' },
      f: { luo: 'x---x---x---x---', nao: '--x---x---x---x-' } },
  ] },

  // BOSS 戰：C 小調，鑼、戰號與中阮悶音開場，嗩吶主題、琵琶與二胡急奏，最後合唱、號角與太鼓全部壓上來
  boss: { bpm: 160, do: 63, close: 1, gain: 0.86, S: [
    { ch: '613 613 b724 3#57', hit: ['gong', 'taiko'],
      a: [['ruan', 0.65, 1, '0-000-000-000-00', 'b'], ['choir', 0.76, 0, 'x---------------', 'c'], ['horn', 0.56, 0, '0---------------'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { taiko: 'x-----x---x---x-|x--x--x--x--x-x-', tanggu: 'x-------x-------' }, f: { taiko: 'x-x-x-x-xxxxxxxx', nao: '--------x-x-xxxx' } },
    { ch: '613 613 461 572 613 613 b724 3#57', hit: ['cymbal'],
      m: [['suona', 0.62, 0, "6--- 3'- 2' 1'|7- 1'- 6---|1'--- 4'- 3' 1'|2'- 3'- 2'- 7-|6--- 3'- 5' 3'|6'--- 5'- 3'-|4'-- 2' b7- 4'-|3'-- #5' 7'---"],
          ['erhu', 0.42, -1, "6--- 3'- 2' 1'|7- 1'- 6---|1'--- 4'- 3' 1'|2'- 3'- 2'- 7-|6--- 3'- 5' 3'|6'--- 5'- 3'-|4'-- 2' b7- 4'-|3'-- #5' 7'---"]],
      a: [['ruan', 0.6, 1, '0-000-000-000-00', 'b'], ['stacc', 0.44, 0, '0-000-000-000-00'], ['pipa', 0.4, 1, 'x--x--x--x--x-x-', 's'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { tanggu: 'x---x---x---x---', nao: '----x-------x---', bangu: 'o-o-o-o-o-o-o-o-', taiko: 'x--x--x--x--x-x-' }, f: { nao: '----x---x-x-xxxx' } },
    { ch: '246 246 613 613 461 461 3#57 3#57', hit: ['cymbal'],
      m: [['pipa', 0.9, 0, "2/ 2/ 4/ 6/ 2'/ 6/ 4/ 6/ 2/ 2/ 4/ 6/ 2'/ 4'/ 2'/ 6/|2/ 2/ 4/ 6/ 2'/ 6/ 4/ 6/ 1'- 2'-|6,/ 6,/ 1/ 3/ 6/ 3/ 1/ 3/ 6,/ 6,/ 1/ 3/ 6/ 1'/ 6/ 3/|6,/ 6,/ 1/ 3/ 6/ 3/ 1/ 3/ 5- 6-|4/ 4/ 6/ 1'/ 4'/ 1'/ 6/ 1'/ 4/ 4/ 6/ 1'/ 4'/ 6'/ 4'/ 1'/|4/ 4/ 6/ 1'/ 4'/ 1'/ 6/ 1'/ 3'- 4'-|3/ 3/ #5/ 7/ 3'/ 7/ #5/ 7/ 3/ 3/ #5/ 7/ 3'/ #5'/ 3'/ 7/|3'/ 3'/ 3'/ 3'/ #5'/ #5'/ #5'/ #5'/ 7'- 7'-"],
          ['erhu', 0.8, -1, "2'-------|4'--- 2'---|1'-------|3'--- 1'---|4'-------|1'--- 4'---|3'-------|7'-------"]],
      a: [['ruan', 0.55, 1, '0---0---0-0-0---', 'b'], ['huqin', 0.55, 0, '0---------------'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { tanggu: 'x-----x-x-----x-', nao: '----x-------x---', bangu: 'o---o---o---o---', taiko: 'x-------x-------' }, f: { nao: 'x-x-x-x-xxxxxxxx', taiko: 'x-x-x-x-x-x-x-x-' } },
    { ch: '613 572 461 3#57 613 572 b724 3#57', hit: ['gong', 'cymbal'],
      m: [['suona', 0.66, 0, "3'- 6'- 5' 3' 2' 1'|2'- 5'- 3' 2' 1' 7|1'- 4'- 3' 1' 6 1'|7--- #5- 7-|3'- 6'- 5' 3' 5' 6'|7'- 5'- 3' 2' 3' 5'|4'-- 4' 4'- 2'-|3'- 3' 3' #5'- 7'-"],
          ['horn', 0.55, -1, "3'- 6'- 5' 3' 2' 1'|2'- 5'- 3' 2' 1' 7|1'- 4'- 3' 1' 6 1'|7--- #5- 7-|3'- 6'- 5' 3' 5' 6'|7'- 5'- 3' 2' 3' 5'|4'-- 4' 4'- 2'-|3'- 3' 3' #5'- 7'-"]],
      a: [['choir', 0.88, 0, 'x---------------', 'c'], ['stacc', 0.42, 0, '0-000-000-000-00'], ['huqin', 0.42, 1, 'x---------------', 'c'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { tanggu: 'x---x---x---x---', nao: '----x-------x---', bangu: 'o-o-o-o-o-o-o-o-', taiko: 'x--x--x--x--x-x-' }, f: { nao: '----x---xxxxxxxx', taiko: 'x-x-x-x-xxxxxxxx' } },
  ] },

  // 比武擂台：F 調的羽調（以 D 為主）。一通鼓開場、嗩吶喊一聲「上台」；二胡和笛子兩句兩句地較量（倚音、滑音），
  // 琵琶的快速動機，板鼓、堂鼓、鐃鈸、大鑼。當眾比武的熱血與自尊
  arena: { bpm: 138, do: 65, close: 1, gain: 0.85, fx: [['crowd', 5, 0.9]], S: [
    { ch: '63 63',
      m: [['suona', 0.55, 0, "|6---v 5/ 6/ 5/ 3/ 6-"]],
      a: [['ruan', 0.9, 0, '----------------|0---0---0-0-0---', 'b']],
      d: { taiko: 'o-o-o-o-x-x-xxxx|X---X---X-X-X---', bangu: 'oooooooooooooooo|x---x---x-x-x---', luo: '----------------|x-------x-------' } },
    { ch: '63 63 52 52 15 63 26 63', hit: ['luo'],
      m: [['erhu', 1, 0, SYN_AR_E], ['dizi', 0.85, 0, SYN_AR_D]],
      a: [['pipa', 0.36, 1, '--x---x---x-x-x-', 's'], ['ruan', 0.9, 0, '0-0-0-0-0-0-1-0-', 'b']],
      d: { tanggu: 'x-----x-x-------|x-----x-x---o-o-', bangu: 'x-oox-o-x-oox-o-', nao: '----x-------x---' },
      f: { luo: '--------x---x---', tanggu: 'x-----x-x-x-xxxx' } },
    { ch: '15 52 63 15 15 52 52 63', hit: ['cymbal'],
      m: [['pipa', 0.95, 0, "1'/ 1'/ 6/ 1'/ 2'- 1'/ 1'/ 6/ 1'/ 3'-|2'/ 2'/ 6/ 2'/ 3'- 2'/ 2'/ 6/ 2'/ 5'-|3'/ 3'/ 1'/ 3'/ 5'- 3'/ 3'/ 1'/ 3'/ 6'-|6' 5' 3' 2' 1' 2' 3' 1'|1'/ 1'/ 6/ 1'/ 2'- 1'/ 1'/ 6/ 1'/ 3'-|2'/ 2'/ 6/ 2'/ 3'- 2'/ 2'/ 6/ 2'/ 5'-|6/ 6/ 5/ 6/ 2'- 3' 2' 1' 5|6- 6 6 6---"],
          ['erhu', 0.6, 0, "1'-------|2'-------|3'-------||1'-------|2'-------|5-------|6-------"]],
      a: [['yangqin', 0.26, 1, '0-1-2-1-0-1-2-1-'], ['ruan', 0.9, 0, '0-0-0-0-0-0-1-0-', 'b']],
      d: { taiko: 'x--x--x-x-------|x--x--x-x---o-o-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---', tanggu: '--x-------x-----' },
      f: { luo: 'x---x---x-x-x---', bangu: 'x---x---x-x-xxxx' } },
  ] },

  // 料理對決：D 宮調，逗趣惡搞。鍋子「噹噹噹」、滑哨一飄、嗩吶「哈哈哈」地笑；「蹦—恰、蹦—恰」的伴奏上嗩吶一蹦一跳、笛子插嘴；
  // 中段笛子和二胡吵架（菜刀剁得更兇）；試菜時大鑼一聲、全場冷掉只剩滴答，然後「咚～」、滑哨、小鑼「台！」；最後全體再來一次
  cook: { bpm: 132, do: 62, close: 1, gain: 0.95, S: [
    { ch: '15 15',
      m: [['suona', 0.5, 0, "|5'/ 5'/ 6'/ 5'/ 3'-> 1'/ 2'/ 1'/ 6/ 5->"]],
      a: [['ruan', 0.85, 0, '----------------|0-------1-------', 'b']],
      d: { pot: 'x---x---x-------|----------------', slideup: '------------x---|----------------', bangzi: '----------------|x---x---x---x---' } },
    { ch: '15 15 52 52 15 26 63 15', hit: ['sgong'],
      m: [['suona', 0.52, 0, SYN_CK_A], ['dizi', 0.6, 0, SYN_CK_D]],
      a: [['ruan', 0.85, 0, '0-------1-------', 'b'], ['pipa', 0.4, 1, '----x-------x---', 's']],
      d: { chop: 'x-------x-------', bangzi: '--o---o---o---o-', sizzle: '----------------|--------x-------' },
      f: { sgong: '--------x-x-x---', pot: '------------x---' } },
    { ch: '63 63 26 26 52 52 15 15',
      m: [['dizi', 0.75, 0, "6'/ 5'/ 6'/ 5'/ 3'/ 5'/ 6'/ 1''/ 6'- 0-||6'/ 5'/ 3'/ 5'/ 6'- 1''- 0-||5'/ 3'/ 5'/ 6'/ 5'/ 3'/ 2'/ 3'/ 5'- 0-||1'/ 2'/ 3'/ 5'/ 6'/ 5'/ 3'/ 2'/ 1' 2' 3' 5'|6' 5' 6' 1'' 5'-- 0"],
          ['erhu', 0.85, 0, "|3-v 2 1 6,-> 0-||2-v 3 2 1- 6,->||5-v 3 2 3- 0-|1/ 2/ 3/ 5/ 6/ 5/ 3/ 2/ 1 2 3 5|6 5 6 1' 5-- 0"]],
      a: [['ruan', 0.8, 0, '0---1---0---1---', 'b'], ['pipa', 0.3, 1, '----x-------x---', 's']],
      d: { bangzi: 'x---x---x---x---', wood: '--o---o---o---o-', chop: '----------------|x-x-x-x---------' },
      f: { pot: 'x---x---x-------', slidedn: '------------x---' } },
    { ch: '63 52 63 63', hit: ['luo'],
      m: [['erhu', 0.5, 0, "6,-------|5,-------|6,-------|0-------"]],
      a: [['sub', 0.6, 0, '0---------------|0---------------|0---------------|----------------', 'b']],
      d: { tick: 'x---x---x---x---|x---x---x---x---|x-x-x-x-x-x-x-x-|----------------', tanggu: '----------------|x-------x-------|x---x---x-x-x-x-|----------------',
           bangu: '----------------|----------------|oooooooooooooooo|----------------', boing: '----------------|----------------|----------------|x---------------',
           slideup: '----------------|----------------|----------------|--------x-------', sgong: '----------------|----------------|----------------|------------x---' } },
    { ch: '15 15 52 52 15 26 63 15', hit: ['cymbal'],
      m: [['suona', 0.55, 0, SYN_CK_A], ['dizi', 0.45, 0, SYN_CK_A], ['erhu', 0.4, -1, SYN_CK_A], ['yangqin', 0.45, 0, SYN_CK_D]],
      a: [['ruan', 0.9, 0, '0-------1-------', 'b'], ['pipa', 0.42, 1, '----x-------x---', 's'], ['yangqin', 0.22, 1, '--2---1---2---1-']],
      d: { chop: 'x-------x-------', bangzi: '--o---o---o---o-', sizzle: '----x-----------|------------x---', pot: '----------------|------------x---|----------------|--------x---x---' },
      f: { luo: 'x---x---x-------', sgong: '--x---x---------', slidedn: '------------x---' } },
  ] },

  // 天子品評：降 E 大調，雍容華貴的皇家大典（32 小節、五段）——
  // ① 金殿宣旨（戰號與笛子開道、古箏刮奏、編鐘點拍）→ ② 雅樂呈膳（笛子排簫雅韻、古箏笙磬）
  // → ③ 御前較藝（小調二胡蓄勢、琵琶揚琴堂鼓推進，屏息待評）→ ④ 金殿大典與盛世尾奏（滿編合唱、號角、古箏、編鐘與鑼鼓齊鳴）
  emperor: { bpm: 104, do: 63, close: 1, wet: 0.16, gain: 0.9, S: [
    // ① 金殿宣旨（4 小節）
    { ch: '135 461 572 135', hit: ['gong', 'cymbal'],
      m: [['horn', 0.72, 0, "1'-- 1'/ 1'/ 1'- 5-|4'-- 3'/ 2'/ 1'- 6-|5'-- 3' 2'- 5-|1'---~ 1'- 0-"],
          ['dizi', 0.56, 0, "5'-- 5'/ 5'/ 5'- 3'-|6'-- 5'/ 4'/ 3'- 1'-|2''-- 1'' 5'- 2'-|1''---~ 5'- 0-"],
          ['zheng', 0.65, 0, "1// 2// 3// 5// 6// 1'// 2'// 3'// 5'--- 0-|||5// 6// 1'// 2'// 3'// 5'// 6'// 1''// 1''--- 0-"],
          ['bianzhong', 0.52, 0, "1-------|4,-------|5,-------|1-------"]],
      a: [['sheng', 0.34, 1, 'x---------------', 'c'], ['choir', 0.45, 0, 'x---------------', 'c'], ['ruan', 0.72, 0, '0-------2-------', 'b']],
      d: { taiko: 'X-------x-------|X-------x-------|x---x---x---x---|X-------x-x-x---', luo: '----------------|----------------|----------------|x---------------' } },
    // ② 雅樂呈膳（8 小節）：清雅高貴的宮廷雅樂，編鐘只敲在重拍不混濁
    { ch: '135 613 461 572 357 613 246 572', hit: ['wood'],
      m: [['dizi', 0.78, 0, SYN_EM_B],
          ['paixiao', 0.46, 0, "|0--- 1'- 6-||0--- 2'- 5-||0--- 3'- 1'-||0--- 5'- 2'-"]],
      a: [['zheng', 0.32, 1, '0-1-2-3-4-3-2-1-'], ['sheng', 0.32, 1, 'x-------x-------', 'c'], ['guqin', 0.48, -1, '0-------1-------'],
          ['bianzhong', 0.34, 0, '0---------------|----------------'], ['qing', 0.28, 1, '------------2---|----------------']],
      d: { taiko: 'o---------------|----------------', wood: 'x-------o-------' },
      f: { taiko: 'o-------o---x-x-', bangu: '--------o-o-x-x-' } },
    // ③ 御前較藝・屏息待評（8 小節）：小調凝重緊張，層層推進等天子落箸
    { ch: '613 613 246 246 461 135 246 572', hit: ['luo'],
      m: [['erhu', 0.88, 0, SYN_EM_C]],
      a: [['yangqin', 0.26, 1, '0-1-2-1-3-2-1-2-'], ['pipa', 0.32, 1, '--x---x---x---x-', 's'], ['huqin', 0.34, 0, 'x---------------', 'c'], ['ruan', 0.82, 0, '0---1---0-0-1---', 'b'], ['bianzhong', 0.32, 0, '0---------------|----------------']],
      d: { tanggu: 'x---x---x---x---|x---x---x-x-x-x-', bangu: '--o---o---o---oo', nao: '----x-------x---' },
      f: { tanggu: 'x-x-x-x-xxxxxxxx', luo: '--------x---x---', cymbal: '------------x---' } },
    // ④ 天子賜宴・金殿大典（8 小節）：華貴堂皇的宮廷高潮
    { ch: '135 572 613 357 461 135 246 572', hit: ['gong', 'cymbal'],
      m: [['dizi', 0.6, 0, SYN_EM_A], ['erhu', 0.56, -1, SYN_EM_A], ['horn', 0.58, -1, SYN_EM_A], ['suona', 0.26, 0, SYN_EM_A]],
      a: [['choir', 0.66, 0, 'x---------------', 'c'], ['zheng', 0.34, 1, 'x-------x-------', 's'], ['sheng', 0.3, 1, 'x-------x-------', 'c'],
          ['bianzhong', 0.36, 0, '0---------------|----------------'], ['yunluo', 0.26, 2, '----0-------1---'], ['ruan', 0.84, 0, '0---1---0---1---', 'b']],
      d: { taiko: 'X---x---x---x---|X---x---x--x-x--', tanggu: '--x---x---x---x-', bangu: '--o---o---o---oo', nao: '----x-------x---', sgong: '----------------|------------x---' },
      f: { luo: '--------x---x---', taiko: 'x---x---x-x-xxxx', nao: '----x---x-x-x---' } },
    // ⑤ 盛世餘韻・尾奏（4 小節）
    { ch: '135 461 572 135', hit: ['luo', 'cymbal'],
      m: [['dizi', 0.62, 0, SYN_EM_CODA], ['horn', 0.65, -1, SYN_EM_CODA], ['erhu', 0.45, -1, SYN_EM_CODA], ['bianzhong', 0.48, 0, "1-------|4,-------|5,-------|1-------"]],
      a: [['choir', 0.72, 0, 'x---------------', 'c'], ['zheng', 0.34, 1, 'x-------x-------', 's'], ['sheng', 0.3, 1, 'x---------------', 'c'], ['ruan', 0.82, 0, '0---1---0---1---', 'b']],
      d: { taiko: 'X---x---x---x---|X---x---x---x---|X---x---x-x-x-x-|X---x---x-------', nao: '----x-------x---|----x-------x---|--x---x---x---x-|x---x---x-------', luo: '----------------|----------------|----------------|x---x---x-------' } },
  ] },

  // 營業結算：G 宮調，收工了。古箏慢慢唱、簫拉長音；琵琶俏皮的短句後面總有算盤「噠噠」接話，偶爾雲鑼叮一聲；最後笛子唱回來
  settle: { bpm: 92, do: 67, close: 1, swing: 0.05, wet: 0.06, S: [
    { ch: '15 52 15 26 15 15 63 15',
      m: [['zheng', 0.8, 0, SYN_SETTLE_A], ['xiao', 0.4, 1, "1'-------|2'-------|3'-------|6-------|1'-------|1'-------|6-------|1'-------"]],
      a: [['yangqin', 0.24, 1, '0---2---1---2---'], ['ruan', 0.7, 0, '0-------1-------', 'b']],
      d: { abacus: '--x-x-----x-x---', wood: 'o-------o-------' } },
    { ch: '63 63 15 15 26 26 52 52',
      m: [['pipa', 0.85, 0, "6/ 6/ 1' 6 5 3/ 5/ 6 0-|6/ 6/ 1' 6 5 3/ 2/ 3 0-|5/ 5/ 6 5 3 2/ 3/ 5 0-|1'/ 2'/ 1'/ 6/ 5 3 5---|2'/ 2'/ 3' 2' 1' 6/ 1'/ 2' 0-|3'/ 2'/ 1'/ 6/ 1' 2' 6---|5/ 5/ 6 5 3 2/ 3/ 5 6-|5--- 0---"],
          ['yunluo', 0.35, 0, "|||0----- 5' 1''||||0----- 5' 1''"]],
      a: [['ruan', 0.75, 0, '0---1---0---1---', 'b'], ['sheng', 0.25, 1, 'x---------------', 'c']],
      d: { abacus: '------------x-x-|------------x-x-|------------x-x-|----------------', wood: 'o---o---o---o---' } },
    { ch: '15 52 15 26 15 15 63 15',
      m: [['dizi', 0.62, 0, SYN_SETTLE_A]],
      a: [['zheng', 0.3, 1, '0-1-2-3-2-1-0---'], ['ruan', 0.7, 0, '0-------1-------', 'b'], ['sheng', 0.25, 1, 'x---------------', 'c']],
      d: { abacus: '--x-x-------x---', wood: 'o-------o-------' }, f: { wood: 'o---o---x-------' } },
  ] },

  // 七夕與感情結局：F 宮調，夏夜。古箏刮奏、雲鑼像星星一顆一顆亮；簫唱主題，二胡接著說心裡話、簫在句尾回應；
  // 最後二胡唱主題、簫拉長音陪著，手鼓輕輕像心跳；古箏刮奏下來收在主音
  love: { bpm: 66, do: 65, close: 1, wet: 0.14, gain: 1.15, fx: [['cricket', 10, 0.5], ['chime', 8, 0.45]], S: [
    { ch: '15 15',
      m: [['zheng', 0.7, 0, "1// 2// 3// 5// 6// 1'// 2'// 3'// 5'--- 0-|0-------"], ['yunluo', 0.32, 0, "|5' 3' 2' 1' 6 5 3 2"]],
      a: [['sheng', 0.28, 1, 'x---------------', 'c']] },
    { ch: '15 52 15 52 63 15 26 15',
      m: [['xiao', 0.9, 1, SYN_LOVE_A]],
      a: [['zheng', 0.28, 1, '0-1-2-1-3-------|0-1-2-3-2-------'], ['guqin', 0.4, 0, '0-------1-------'], ['sheng', 0.22, 1, 'x---------------', 'c']] },
    { ch: '63 26 15 52 63 26 15 52',
      m: [['erhu', 0.82, 0, "6--v 1' 6- 5 3|2-- 3 5---|1'-- 2' 1'- 6 5|5---> 0---|1'--v 2' 3'- 2' 1'|6-- 1' 2'---|3'- 2' 1' 6- 5 6|5-------"],
          ['xiao', 0.42, 1, "|0--- 0 6 5 3||0--- 0 2 3 5||0--- 0 1' 6 5||0--- 1' 6 5 3"]],
      a: [['zheng', 0.28, 1, '0-1-2-3-4-------'], ['guqin', 0.4, 0, '0-------1-------'], ['huqin', 0.25, 1, 'x---------------', 'c']] },
    { ch: '15 52 15 52 63 15 26 15',
      m: [['erhu', 0.8, 0, SYN_LOVE_A], ['xiao', 0.45, 1, "5-------|6-------|5-------|5-------|1'-------|1'-------|2'--- 1'---|1'-------"], ['yunluo', 0.28, 1, "0--- 5---|||0--- 3---|0--- 5---|||"]],
      a: [['zheng', 0.3, 1, '0-1-2-3-4-3-2-1-'], ['guqin', 0.42, 0, '0-------1-------'], ['huqin', 0.32, 1, 'x---------------', 'c']],
      d: { frame: 'o-------o-------' } },
    { ch: '52 15',
      m: [['zheng', 0.6, 0, "5'// 3'// 2'// 1'// 6// 5// 3// 2// 1--- 0-|0-------"], ['xiao', 0.5, 1, "|1-------"], ['yunluo', 0.3, 0, "|0--- 5' 3' 1''-"]],
      a: [['sheng', 0.25, 1, 'x---------------', 'c']] },
  ] },

  // 碎裂迴廊：E 調的羽調，時間碎掉的長廊。客棧的主題往下移一級變成小調，簫先吹、古琴晚一小節、泛音再晚一小節——三個時空的同一個早晨疊在一起；
  // 二胡的哀歌、編鐘像鐘點、漏刻的水滴越滴越急；最後客棧的主題原樣出現，卻像跳針一樣一直回到第一句，裂開，再從頭
  shatter: { bpm: 60, do: 64, close: 1, wet: 0.3, fx: [['sand', 9, 1], ['crack', 3, 0.45]], S: [
    { ch: '63 63 63 26 63 63 63 26',
      m: [['xiao', 0.85, 1, [SYN_IM[0], SYN_IM[1], '', '', SYN_IM[2], SYN_IM[3], '', ''].join('|')],
          ['guqin', 0.7, -1, ['', SYN_IM[0], SYN_IM[1], '', '', SYN_IM[2], SYN_IM[3], ''].join('|')],
          ['fan', 0.38, 0, ['', '', SYN_IM[0], SYN_IM[1], '', '', SYN_IM[2], SYN_IM[3]].join('|')]],
      a: [['sub', 0.5, 0, '0---------------', 'b'], ['huqin', 0.24, 0, 'x---------------', 'c'], ['rev', 0.45, 1, '----------------|----------------|----------------|--------0-------']],
      d: { drip: 'o-------o-------' } },
    { ch: '63 63 52 63 63 15 63 63',
      m: [['erhu', 0.8, 0, "6---v 1'- 2' 1'|6--- 5- 3-|5--v 6 5- 3 2|3-------|6--v 1' 2'- 3' 2'|1'--- 6- 5-|3- 5- 6- 1'-|6------->"],
          ['fan', 0.35, 0, "|0--- 0- 3' 2'||0--- 0- 6 5||0--- 0- 1' 6||0--- 0- 3 6"]],
      a: [['guqin', 0.4, 0, '0-------1-------'], ['bianzhong', 0.42, 0, '0---------------|----------------'], ['sub', 0.5, 0, '0---------------', 'b'], ['huqin', 0.24, 0, 'x---------------', 'c']],
      d: { drip: 'o---o---o---o---' } },
    { ch: '15 15 15 52 15 15 15 15',
      m: [['fan', 0.55, 0, [SYN_IA[0], SYN_IA[1], SYN_IA[2], SYN_IA[3], SYN_IA[0], SYN_IA[1], SYN_IA[0], "5 5/ 6/ 1'-^ 0---"].join('|')],
          ['xiao', 0.35, 1, ['', SYN_IA[0], SYN_IA[1], SYN_IA[2], '', SYN_IA[0], '', SYN_IA[0]].join('|')]],
      a: [['huqin', 0.22, 0, 'x---------------', 'c'], ['sub', 0.45, 0, '0---------------', 'b'], ['rev', 0.45, 1, '----------------|--------0-------']],
      d: { drip: 'o-------o-------' }, f: { crack: '--------x-------' } },
  ] },

  // 最終頭目與隱藏頭目：B 小調 ⇄ D 大調，六大樂章（共 52 小節）——
  // ① 宿命降臨（編鐘、戰號、暗黑合唱與加速漏刻）→ ② 絕境死戰（嗩吶二胡主旋律、疾奏弦樂與琵琶）
  // → ③ 萬劫不復（琵琶狂潮、那不勒斯 bII 絕望悲鳴）→ ④ 絕望深淵（鼓聲驟停，殘破小調客棧主題獨泣，再於黑暗中緩緩燃起微光）
  // → ⑤ 破曉燃燈（轉進 D 大調振奮戰歌，號角合唱齊鳴）→ ⑥ 雲來客棧・打破沙漏（客棧主題化作史詩戰歌全編制爆發與終章尾奏）
  finalboss: { bpm: 148, do: 62, close: 1, wet: 0.16, gain: 0.88, fx: [['sand', 4, 0.35], ['thunder', 2, 0.45]], S: [
    // ① 宿命降臨（8 小節）：青銅巨鐘、史詩戰號、低沉合唱、漏刻步步逼近
    { ch: '613 613 461 3#57 613 461 b724 3#57', hit: ['gong', 'taiko'],
      m: [['bianzhong', 0.72, 0, "6,-------|6,-------|4,-------|3,-------|6,-------|4,-------|b7,-------|3,--- 3,---"],
          ['horn', 0.78, 0, SYN_FB_INTRO],
          ['huqin', 0.5, 0, "||||6'--- 3'- 1'-|4'--- 2'- 6-|b7--- 2'- 4'-|3'-- 3'/ #5'/ 7'---"]],
      a: [['choir', 0.82, 0, 'x---------------', 'c'], ['strings', 0.55, 0, 'x---------------', 'c'], ['sub', 0.78, 0, '0---------------', 'b']],
      d: { tick: 'x---x---x---x---|x---x---x---x---|x-x-x-x-x-x-x-x-|x-x-x-x-xxxxxxxx', taiko: 'X---------------|X-------x-------|X-------x---x---|X---x---x-x-x-x-', tanggu: '----------------|----------------|x-------x-------|x---x---x-x-x-x-' },
      f: { luo: '--------x---x---', taiko: 'x-x-x-x-xxxxxxxx', bangu: '--------xxxxxxxx', cymbal: '------------x---' } },
    // ② 絕境死戰（8 小節）：嗩吶與二胡悲壯主題、戰號應和、弦樂頓音與琵琶疾奏
    { ch: '613 613 461 572 246 613 461 3#57', hit: ['luo', 'cymbal'],
      m: [['suona', 0.6, 0, SYN_FB_A], ['erhu', 0.52, -1, SYN_FB_A], ['horn', 0.65, -1, SYN_FB_A_H]],
      a: [['stacc', 0.52, 0, '0-000-000-000-00'], ['pipa', 0.28, 0, '0012001200120012|0012001200120021'], ['ruan', 0.82, 0, '0-0-0-0-0-0-1-0-', 'b'], ['choir', 0.52, 0, 'x---------------', 'c']],
      d: { taiko: 'X-----x-x-----x-|X--x--x-x--x--x-', tanggu: 'x--x--x-x--x--x-', nao: '----x-------x---', bangu: 'o-o-o-o-o-o-o-oo' },
      f: { luo: '--------x---x---', taiko: 'x-x-x-x-xxxxxxxx', nao: '----x---x-x-xxxx' } },
    // ③ 萬劫不復（8 小節）：琵琶十六分音符風暴、二胡撕裂高音、那不勒斯 bII 絕望壓迫
    { ch: '246 246 613 613 461 b724 3#57 3#57', hit: ['cymbal'],
      m: [['pipa', 0.78, 0, SYN_FB_B], ['erhu', 0.82, 0, SYN_FB_B2], ['huqin', 0.42, -1, SYN_FB_B2], ['horn', 0.58, -1, "||||4'-------|b7'-------|3'--- #5'---|7'--- 3''---"]],
      a: [['stacc', 0.48, 0, '0-0-0-0-0-0-0-0-'], ['choir', 0.68, 0, 'x---------------', 'c'], ['ruan', 0.85, 0, '0-0-0-0-0-0-0-0-', 'b'], ['bianzhong', 0.42, 0, '0---------------|----------------']],
      d: { taiko: 'X-------x-------|X--x--x-x--x--x-', tanggu: 'x--x--x-x--x--x-', nao: '----x-------x---', tick: 'o-o-o-o-o-o-o-o-' },
      f: { luo: 'x---x---x---x---', taiko: 'x-x-x-x-xxxxxxxx', bangu: 'xxxxxxxxxxxxxxxx', crack: '--------------x-' } },
    // ④ 絕望深淵・殘憶（8 小節）：鼓聲驟斷，獨奏二胡與幽簫哭唱殘破小調客棧主題；後半心跳鼓與人聲合唱自黑暗中重新燃起
    { ch: '613 461 246 3#57 613 461 572 572', hit: ['gong'],
      m: [['erhu', 0.85, 0, SYN_FB_DESPAIR],
          ['xiao', 0.48, 1, [SYN_IM[0], SYN_IM[1], SYN_IM[2], "3- 2 1 3- #5-", "", "", "", ""].join('|')],
          ['horn', 0.58, -1, "||||6--- 1'- 2'-|4'--- 3'- 2'-|5'--- 3'- 2'-|5'--- 7'---"]],
      a: [['guqin', 0.52, -1, '0-------1-------'], ['fan', 0.34, 1, '0---------------|--------2-------|0---------------|----------------'], ['sub', 0.68, 0, '0---------------', 'b'],
          ['choir', 0.62, 0, '----------------|----------------|----------------|----------------|x---------------|x---------------|x---------------|x---------------', 'c'],
          ['strings', 0.48, 0, '----------------|----------------|----------------|----------------|x---------------|x---------------|x---------------|x---------------', 'c']],
      d: { tick: 'o-------o-------|o-------o-------|o---o---o---o---|o-o-o-o-o-o-o-o-',
           taiko: '----------------|----------------|----------------|----------------|o-------o-------|x-------x-------|x---x---x---x---|x-x-x-x-xxxxxxxx' },
      f: { luo: '------------x---', cymbal: '------------x---', bangu: '--------xxxxxxxx' } },
    // ⑤ 破曉燃燈・不屈戰歌（8 小節）：轉入 D 大調振奮聖詠，笛子、二胡、戰號、合唱與古箏拔地而起
    { ch: '135 572 613 357 461 135 246 572', hit: ['gong', 'cymbal'],
      m: [['dizi', 0.65, 0, SYN_FB_HOPE], ['erhu', 0.72, -1, SYN_FB_HOPE], ['horn', 0.68, -1, SYN_FB_HOPE_H]],
      a: [['choir', 0.78, 0, 'x---------------', 'c'], ['strings', 0.58, 0, 'x---------------', 'c'], ['zheng', 0.36, 1, 'x-------x-------', 's'], ['yangqin', 0.24, 1, '0-1-2-1-0-1-2-1-'], ['ruan', 0.82, 0, '0-0-0-0-0-0-1-0-', 'b'], ['bianzhong', 0.38, 0, '0---------------|----------------']],
      d: { taiko: 'X---x---X---x---|X---x---X--x-x--', tanggu: 'x-----x-x---x-x-', nao: '----x-------x---', bangu: '--o---o---o---oo' },
      f: { luo: '--------x---x---', taiko: 'x-x-x-x-xxxxxxxx', bangu: '--------xxxxxxxx' } },
    // ⑥ 雲來客棧・打破沙漏（8 小節主題戰歌＋4 小節史詩終章）：客棧主題化作全編制史詩凱歌
    { ch: '135 135 461 572 613 135 461 572', hit: ['luo', 'cymbal'],
      m: [['suona', 0.52, 0, SYN_INN_A], ['dizi', 0.56, 0, SYN_INN_A], ['erhu', 0.5, -1, SYN_INN_A], ['horn', 0.52, -1, SYN_INN_A]],
      a: [['choir', 0.85, 0, 'x---------------', 'c'], ['strings', 0.55, 1, 'x---------------', 'c'], ['pipa', 0.36, 1, 'x---x---x---x-x-', 's'], ['zheng', 0.34, 1, 'x-------x-------', 's'], ['ruan', 0.88, 0, '0-0-1-0-0-0-1-0-', 'b'], ['bianzhong', 0.36, 0, '0---------------|----------------']],
      d: { taiko: 'X---x---X---x---|X--x--x-X--x-x--', tanggu: '--x---x---x-x-x-', nao: '----x-------x---', bangu: 'x-oox-o-x-oox-oo', sgong: '----------------|------------x---' },
      f: { luo: 'x---x---x---x---', nao: 'x-x-x-x-x-x-x-x-', taiko: 'x---x---x---xxxx' } },
    // 終章尾奏（4 小節）：最高峰齊鳴，最後落回屬和弦 F# 強勢銜接回宿命開場
    { ch: '135 461 572 3#57', hit: ['gong', 'cymbal'],
      m: [['suona', 0.55, 0, SYN_FB_CODA], ['dizi', 0.55, 0, SYN_FB_CODA], ['horn', 0.72, -1, SYN_FB_CODA], ['bianzhong', 0.65, 0, "1-------|4,-------|5,-------|3,-------"]],
      a: [['choir', 0.92, 0, 'x---------------', 'c'], ['strings', 0.62, 0, 'x---------------', 'c'], ['stacc', 0.45, 0, '0-000-000-000-00'], ['ruan', 0.9, 0, '0-0-0-0-0-0-0-0-', 'b']],
      d: { taiko: 'X---x---X---x---|X---x---X---x---|X--x--x-X--x--x-|X---x---xxxxxxxx', tanggu: 'x---x---x---x---|x---x---x---x---|x-x-x-x-x-x-x-x-|xxxxxxxxxxxxxxxx', nao: '----x-------x---|----x-------x---|--x---x---x---x-|x-x-x-x-xxxxxxxx', luo: 'x---------------|x---------------|x-------x-------|x---x---x-------' } },
  ] },
};

// 比較短的幾首：把某一段再奏一次（配器加厚），循環聽起來不會太快繞回來
SYN_TRACKS.market.S.push(Object.assign({}, SYN_TRACKS.market.S[0], {
  a: [['pipa', 0.48, 1, '0-2-3-2-1-2-3-2-'], ['yangqin', 0.34, 2, '--3---2---3-2-1-'], ['sheng', 0.46, 1, 'x-------x-------', 'c'], ['ruan', 0.85, 0, '0---2---0-0-2---', 'b']],
  d: { clap: 'x-x-o-xxx-x-o-xx', sgong: '----x-------x---', frame: 'x-------x-----x-', woodHi: '--o---o---o---o-' },
}));
SYN_TRACKS.arena.S.push(Object.assign({}, SYN_TRACKS.arena.S[1], {
  hit: ['luo', 'cymbal'],
  m: SYN_TRACKS.arena.S[1].m.concat([['suona', 0.34, 0, SYN_AR_E]]),
  a: [['pipa', 0.36, 1, '--x---x---x-x-x-', 's'], ['yangqin', 0.24, 1, '0-1-2-1-0-1-2-1-'], ['ruan', 0.9, 0, '0-0-0-0-0-0-1-0-', 'b']],
  d: { taiko: 'x-------x-------', tanggu: 'x-----x-x-------|x-----x-x---o-o-', bangu: 'x-oox-o-x-oox-oo', nao: '----x-------x---' },
  f: { luo: 'x---x---x-x-x---', bangu: 'x---x---x-x-xxxx' },
}));
