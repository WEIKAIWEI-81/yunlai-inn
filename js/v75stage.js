// 用途：表演第二招改成加成其他職位
// ============================================================
//  v75：表演系的第二招各有不同效果（原本都是客人耐心、滿意度、小費）
//  ・顧曲「餘音繞樑」：表演時，所有跑堂的人身法 +60
//  ・柳如煙「滿堂彩」：表演時，所有掌勺的人廚藝 +60（全店經營經驗 +8% 照舊）
//  ・紅綃「一舞傾城」：表演時，站櫃檯的人口才 +100
//  ・海若「長明燈」：表演時，所有雜役體魄 +80（戰後回復照舊）
//  ・陸小七「滿堂喝采」：表演時，每天多來幾組客人
//  ・要真的站上表演台才算；技能等級（魄）越高加得越多
// ============================================================
const STAGE75 = {
  boost: {
    guqu:     { skill: '餘音繞樑', job: 'waiter', attr: 'speed', n: 6 },
    ruyan:    { skill: '滿堂彩', job: 'cook', attr: 'cook', n: 6 },
    hongxiao: { skill: '一舞傾城', job: 'desk', attr: 'charm', n: 10 },
    haire:    { skill: '長明燈', job: 'cleaner', attr: 'str', n: 8 },
  },
  crowd: { id: 'xiaoqi', skill: '滿堂喝采', k: 0.1 },   // 多來的客人（佔原本的比例，至少一組）
};

const Stage75 = {
  mul(id, s) { return typeof Soul !== 'undefined' && Soul.lv && typeof SOUL !== 'undefined' ? 1 + SOUL.pas * (Soul.lv(id, s.name) - 1) : 1; },
  // 今天站上表演台的人
  performers() {
    if (typeof G === 'undefined' || !G || !G.companions || typeof Stage === 'undefined' || !Stage.on()) return [];
    const max = SHOW.max(G.innLevel), out = [];
    for (const id of State.joined()) {
      if (out.length >= max) break;
      const c = G.companions[id];
      if (c && c.job === 'perform' && State.available(id) && Stage.can(id)) out.push(id);
    }
    return out;
  },
  // 表演帶給某個職位的加成（能力的內部數字，畫面上 ×10）
  bonus(job) {
    const o = {};
    if (!job || job === 'perform' || job === 'rest') return o;
    for (const id of Stage75.performers()) {
      for (const s of Skills.learned(id)) {
        const b = s.stage75; if (!b || b.job !== job) continue;
        o[b.attr] = (o[b.attr] || 0) + b.n * Stage75.mul(id, s);
      }
    }
    return o;
  },
  // 夥計頁提示用的一句話
  note() {
    const out = [];
    for (const id of Stage75.performers()) for (const s of Skills.learned(id)) {
      if (s.stage75) out.push(`${JOBS[s.stage75.job].name}${ATTRS[s.stage75.attr]} +${Math.round(s.stage75.n * Stage75.mul(id, s) * 10)}`);
      if (s.crowd75) out.push('多來幾組客人');
    }
    return out.join('・');
  },
};
if (typeof window !== 'undefined') { window.STAGE75 = STAGE75; window.Stage75 = Stage75; }

(function () {
  if (typeof CHAR_SKILLS === 'undefined') return;
  const find = (id, nm) => ((CHAR_SKILLS[id] && CHAR_SKILLS[id].skills) || []).find(s => s.name === nm);
  // 換上新效果，原本的耐心、滿意度、小費拿掉
  for (const id in STAGE75.boost) {
    const B = STAGE75.boost[id], s = find(id, B.skill); if (!s) continue;
    delete s.show;
    s.stage75 = { job: B.job, attr: B.attr, n: B.n };
  }
  { const C = STAGE75.crowd, s = find(C.id, C.skill); if (s) { delete s.show; s.crowd75 = C.k; } }

  // 魄升級：這幾招也算數值型
  if (typeof Soul !== 'undefined' && Soul.scalable) {
    const sc0 = Layers.below('Soul.scalable', 'v75stage', Soul);
    Layers.add('Soul.scalable', 'v75stage', function (s) { return !!(s && (s.stage75 || s.crowd75)) || sc0.apply(this, arguments); }, Soul);
  }

  // 能力加成：表演中的人帶給其他職位
  if (typeof State !== 'undefined' && State.effAttr) {
    const ea0 = Layers.below('State.effAttr', 'v75stage', State);
    Layers.add('State.effAttr', 'v75stage', function (id, job) {
      const a = ea0.apply(this, arguments);
      try { const b = Stage75.bonus(job); for (const k in b) if (a[k] != null) a[k] += b[k]; } catch (e) { Dbg.err(e); }
      return a;
    }, State);
  }

  // 營業：陸小七表演時多來幾組客人
  if (typeof Sim !== 'undefined' && Sim.init) {
    const in0 = Layers.below('Sim.init', 'v75stage', Sim);
    Layers.add('Sim.init', 'v75stage', function () {
      const out = in0.apply(this, arguments);
      try {
        let k = 0;
        for (const w of this.perfs || []) for (const s of Skills.learned(w.id)) if (s.crowd75) k += s.crowd75 * Stage75.mul(w.id, s);
        if (k > 0 && !this.bq && Array.isArray(this.arrivals) && this.sampleArrival) {   // 包場那天不接散客，不加人
          const n = Math.max(1, Math.round((this.expected || 0) * k));
          for (let i = 0; i < n; i++) this.arrivals.push({ t: this.sampleArrival(OPEN_MIN, CLOSE_MIN - 30) });
          this.arrivals.sort((a, b) => a.t - b.t);
          this.expected = (this.expected || 0) + n;
          this.log(`🎭 街上的人圍過來看熱鬧，今天會多來 ${n} 組客人。`, 'sys');
        }
      } catch (e) { if (typeof console !== 'undefined') console.warn('v75 crowd', e); }
      return out;
    }, Sim);
  }

  // 夥計頁的表演提示多一句加成
  if (typeof Stage !== 'undefined' && Stage.hint) {
    const h0 = Layers.below('Stage.hint', 'v75stage', Stage);
    Layers.add('Stage.hint', 'v75stage', function () {
      const h = h0.apply(this, arguments);
      let n = ''; try { n = Stage75.note(); } catch (e) { Dbg.err(e); }
      return h && n ? h.replace('。</p>', `；${n}。</p>`) : h;
    }, Stage);
  }
})();
