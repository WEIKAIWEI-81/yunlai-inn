// 用途：函式的分層表：`LAYER_ORDER`（每個被包過的函式由外到內有哪幾層）和 `Layers.add`／`below`／`wrap`／`show`／`check`。最先載入
// layers：函式的「分層表」。取代以前一段程式包一層、順序看誰先載入的寫法。
//
// 以前的寫法（順序由載入先後、load 事件、setTimeout 決定，要把十幾個地方找出來才知道實際怎麼跑）：
//     const w0 = Explore.win;
//     Explore.win = function () { ...; return w0.apply(this, arguments); };
//
// 現在的寫法（順序寫在下面的 LAYER_ORDER，由外到內，一眼看得到）：
//     const w0 = Layers.below('Explore.win', 'v78ko', Explore);         // 「我下面那一層」
//     Layers.add('Explore.win', 'v78ko', function () { ...; return w0.apply(this, arguments); }, Explore);
//
//  ・Layers.add(key, label, fn, obj)：登記一層。key 是「物件.函式」，label 是這一層的名字（通常是段落名稱）。
//    label 要先寫進 LAYER_ORDER[key]，位置就是它在第幾層；沒寫的話主控台會報錯，並當成最外層。
//  ・Layers.below(key, label, obj)：回傳一個函式，呼叫它就是從 label 的下一層繼續往內跑，最裡面是原本的函式。
//    原本沒有這個函式時回傳 undefined（跟以前 const w0 = E.xxx 一樣可以拿來判斷）。
//  ・還沒登記的層會被跳過，所以「某一段比較晚才裝上去」的時間差跟以前一樣。
//  ・還在用舊寫法的包裝照樣能用。它包住的是當時的整個分層函式；在它之後才登記的層會另外排在它外面
//   （也就是說，表裡的順序只在兩個舊寫法包裝之間有效）。Layers.show 會把舊寫法的包裝標出來。
//  ・主控台：Layers.show('Explore.win') 列出這個函式現在每一層（由外到內）；Layers.check() 檢查實際登記的先後有沒有跟表對不上。
//  ・找某一層的程式：node tools/where.js Explore.win

// ---------- Dbg：除錯時才出聲的錯誤紀錄（2026-12-18）----------
// 用途：以前有五百多個空的 catch，出錯時完全沒有聲音。現在都寫成 catch (e) { Dbg.err(e); }。
//  ・平常什麼都不做，遊戲的行為跟空的 catch 一樣。
//  ・網址加 ?debug 才會記下來，並印到主控台（同一句錯誤只印前 5 次）。
//  ・主控台：Dbg.list() 看記了哪些；Dbg.on = true 可以中途打開。
//  ・新寫的 catch 如果真的可以不管，也寫 Dbg.err(e, '段名')，不要留空的。
const Dbg = {
  on: typeof location !== 'undefined' && /[?&]debug\b/.test(location.search || ''),
  log: [], seen: {},
  err(e, where) {
    if (!Dbg.on) return;
    const msg = (where ? where + '：' : '') + (e && e.message ? e.message : String(e));
    const n = Dbg.seen[msg] = (Dbg.seen[msg] || 0) + 1;
    if (Dbg.log.length < 300) Dbg.log.push({ msg, stack: e && e.stack });
    if (n <= 5 && typeof console !== 'undefined') console.warn('[Dbg]', msg, e);
  },
  list() { return Object.keys(Dbg.seen).map(k => Dbg.seen[k] + ' 次　' + k); },
};

// ---------- Boot：載入完成後要做的事，收成一張照順序跑的清單（2026-12-18）----------
// 用途：以前有一百多處各自寫 window.addEventListener('load', fn)，先後只能靠猜。現在都寫 Boot.onLoad(fn)。
//  ・順序跟以前一樣，就是登記的先後（也就是 index.html 的載入順序）。這支檔案最先載入，所以 Boot 排在最前面。
//  ・一步出錯不會擋住後面的步驟（跟瀏覽器原本的做法一樣），錯誤照樣印到主控台。
//  ・網頁已經載入完才登記的不會跑（跟以前一樣）。
//  ・主控台：Boot.show() 列出每一步是哪支檔案登記的、照什麼順序。
const Boot = {
  steps: [], done: false,
  onLoad(fn, label) {
    const cs = typeof document !== 'undefined' && document.currentScript;
    Boot.steps.push({ fn, from: label || (cs && cs.src ? cs.src.replace(/^.*\//, '').replace(/\?.*$/, '') : '') });
  },
  run(ev) {
    const list = Boot.steps.slice();
    Boot.done = true;
    for (const s of list) {
      try { s.fn.call(this, ev); }
      catch (e) { if (typeof console !== 'undefined') console.error(e); }
    }
  },
  show() { return Boot.steps.map((s, i) => (i + 1) + '. ' + s.from + '　' + (s.fn.name || String(s.fn).slice(0, 60).replace(/\s+/g, ' '))); },
};
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', Boot.run);

// 每個函式的分層，由外到內（最上面那一層最先跑，最下面接原本的函式）。
// 這張表由工具從實際的包裝順序產生；要加新的一層，把名字插進想要的位置。
/* LAYER_ORDER:BEGIN */
const LAYER_ORDER = {
  'Achv.check': ['v66replay/wrap', 'v42fall/wrap'],
  'Achv.give': ['v66replay/wrap', 'synth'],
  'Aff.add': ['v42aff', 'v32core'],
  'Arena.addAct': ['v79res#2', 'v79res'],
  'Arena.def': ['v79res'],
  'Arena.end': ['v79finish', 'v25arena', 'rivals', 'chronicle/after'],
  'Arena.finish': ['v79finish'],
  'Arena.pDef': ['v79res'],
  'Arena.partners': ['v31duel', 'v29rivals'],
  'Arena.pickUI': ['v79res'],
  'Arena.render': ['v78ko'],
  'Arena.tune': ['v31duel'],
  'Armor.give': ['v111gear'],
  'Armor.icon': ['v100ui', 'v31armor', 'v56ui'],   // v31armor 整個換掉，不往下叫，所以 v56ui 這一層實際上不會跑
  'Armor.pick': ['v111gear/pick', 'v105gear', 'v52loot/pick'],
  'Armor.statText': ['v105gear/note', 'v56ui', 'v48gear/stat'],
  'Armory.bossTier': ['v52loot'],
  'Armory.drop': ['v105gear', 'v72boss', 'v56exp', 'v52loot', 'v48gear', 'v31armor', 'v25stats'],
  'Armory.give': ['v111gear'],
  'Armory.icon': ['v100ui', 'v56ui'],
  'Armory.pick': ['v111gear/pick', 'v105gear', 'v52loot/pick'],
  'Armory.statText': ['v105gear/note', 'v56ui', 'v48gear/stat'],
  'Armory.tierFor': ['v52loot'],
  'BGM.build': ['v25sfx'],
  'BGM.drop': ['v100bgm'],
  'BGM.mount': ['v25sfx'],
  'BGM.scene': ['v87entry', 'v86elite', 'v42night', 'v58bgm', 'v33music'],
  'Bag39.items': ['v102out', 'v100pot', 'v48gear'],
  'Bag39.potStats': ['v48gear'],
  'Bag39.use': ['v66replay/wrap', 'v48gear', 'v42hp', 'v42fall/wrap'],
  'Bag39.why': ['v48gear', 'v42hp'],
  'Banquet.settle': ['chronicle/after'],
  'Bestiary.card': ['v86elite'],
  'Bestiary.detail': ['v97var', 'v66replay/wrap', 'v42aff', 'v39dish', 'v103ui', 'v102out', 'v86elite', 'v65bal', 'v56ui'],
  'Bestiary.dmgBonus': ['tales'],
  'Bestiary.dropIcon': ['v105gear', 'v101key'],
  'Bestiary.dropList': ['v56exp', 'v52loot'],
  'Bestiary.html': ['v112dex', 'v86elite'],
  'Bestiary.ids': ['v86elite', 'v30final/sync', 'heaven'],
  'Bestiary.kill': ['v171after', 'v132pity', 'v105gear', 'v101key', 'v97var', 'v86elite', 'v42chest'],
  'Bestiary.line': ['v55talk', 'arena'],
  'Bestiary.open': ['v66replay/wrap', 'v112dex'],
  'Bestiary.pick': ['v66replay/wrap'],
  'Bestiary.seen': ['arena'],
  'Bestiary.where': ['v89deep', 'v73deep', 'v30final/sync', 'heaven/sync'],
  'Brew.inflict': ['v68skill', 'v39mfx'],
  'Brew.listHTML': ['v49ui'],
  'Brew.src': ['v92gather'],
  'Brew.stLine': ['v38icons'],
  'Brew.tick': ['v39mfx'],
  'Brew.use': ['v66replay/wrap'],
  'Caps.capHTML': ['v26core'],
  'Caps.of': ['v26core'],
  'Chat32.pick': ['v35order'],
  'Chest42.notify': ['v66replay/wrap'],
  'Cloud54.card': ['v63slots'],
  'Cloud54.infoOf': ['v63slots'],
  'Collect.html': ['honors'],
  'Collect.items': ['v85keep', 'summit', 'achieve', 'heaven'],
  'Collect.sideDone': ['v85keep'],
  'Collect.sides': ['achieve'],
  'Combo.of': ['v45love'],
  'Combo.text': ['v71combo'],
  'Cookbook.text': ['v30fix', 'honors', 'summit', 'abyss'],
  'Cycle.carry': ['v65bal'],
  'Cycle.grow': ['v25stats/after', 'martial'],
  'Cycle.summaryHTML': ['v101key', 'v85keep', 'v39bal', 'tiers'],
  'Delve.cost': ['v44rebal'],
  'Delve.isHealer': ['v68skill'],
  'Delve.modal': ['v39ui', 'v37team'],
  'Delve.odds': ['v44rebal'],
  'Delve.openDraft': ['v39dish', 'v39ui'],
  'Delve.resolve': ['v111forge', 'v44rebal', 'v39dish', 'v37team', 'v25balance'],
  'Delve.scavenge': ['v37team'],
  'Delve.send': ['v37team'],
  'Delve.tabHTML': ['v39ui', 'v37team'],
  'Dish39.ask': ['v52travel'],
  'Dish39.canCook': ['v100feast'],
  'Duel.chefs': ['v52retalt'],
  'Duel.finish': ['v28cycle'],
  'Duel.finishSpecial': ['v30final', 'v25cook', 'chronicle/after'],
  'Duel.intel': ['v44rebal'],
  'Duel.oppDishes': ['v100feast'],
  'Duel.power': ['v114bal'],
  'Duel.settle': ['v100feast', 'v28cycle', 'v25cook', 'rivals', 'chronicle/after'],
  'Duel.setup': ['v25cook'],
  'Duel.showFinal': ['v25sfx'],
  'Duel.skipShow': ['v25sfx'],
  'Duel.start': ['v52retalt', 'bgm', 'v31duel'],
  'EL56.k': ['v79res'],
  'EL56.monEl': ['v97var', 'v79res'],
  'EL56.replan': ['v79res'],
  'EL56.res': ['v97var', 'v79res'],
  'Elite100.setup': ['v117tune'],
  'Elite86.card': ['v101key'],
  'Elite86.chance': ['v100pot'],
  'Elite86.detail': ['v101key'],
  'Elite86.dropList': ['v105gear', 'v101key'],
  'Endings.card': ['honors'],
  'Endings.evaluate': ['v33music', 'v52saga', 'v25saga', 'achieve'],
  'Endings.html': ['achieve'],
  'Endings.label': ['honors'],
  'Endings.mateIds': ['bellkeeper'],
  'Ens.play': ['v108phase', 'v100quest'],
  'Ens.ready': ['v108phase'],
  'Entry87.paint': ['v93lava'],
  'Exp56.section': ['v65bal'],
  'Explore.act': ['v66replay/wrap', 'v37brew', 'v33party'],
  'Explore.addAttack': ['v66replay/wrap', 'v113phase/shift', 'v105gear/foe', 'v69fourth', 'v68skill', 'v56elem', 'v42skill', 'v42fall/wrap#2', 'v42fall/wrap', 'v41voice', 'v39mfx', 'v37brew', 'v25arena'],
  'Explore.addDown': ['v79finish', 'v78ko', 'v70skill', 'v69fourth', 'v55boss', 'v41voice', 'v25balance', 'v25arena'],
  'Explore.aimMain': ['v78ko'],
  'Explore.ambient': ['v55env'],
  'Explore.areaEvents': ['v30final/sync', 'heaven/sync'],
  'Explore.atk': ['v39dish/fx'],
  'Explore.beat': ['v113phase', 'v39mfx'],
  'Explore.begin': ['v100bgm', 'v100pot', 'v44rebal', 'v39dish', 'v37team', 'v30final', 'v28cycle', 'v27quests', 'heaven/sync', 'chronicle'],
  'Explore.bgFor': ['v98arena', 'v45amb', 'v25art'],
  'Explore.bossFloor': ['heaven/sync'],
  'Explore.bossTipHTML': ['v113phase', 'v97var', 'v74fx', 'v72boss'],
  'Explore.buildOrder': ['v66replay/wrap', 'v72boss', 'v70skill', 'v25arena'],
  'Explore.burst': ['v66replay/vis'],
  'Explore.callout': ['v66replay/vis'],
  'Explore.cast': ['v66replay/vis', 'v74fx', 'v25sfx', 'v39pose', 'v38fx', 'v25battle'],
  'Explore.close': ['v66replay/wrap', 'v30final'],
  'Explore.dangerLv': ['v86elite'],
  'Explore.decide': ['chronicle/after'],
  'Explore.deeperState': ['v109path', 'v101key', 'v73deep', 'v30final/sync', 'heaven/sync'],
  'Explore.defeat': ['v66replay/wrap', 'v42fall/wrap', 'arena'],
  'Explore.descend': ['v180far', 'v30final/sync'],
  'Explore.dodgeOf': ['v69fourth', 'v44rebal', 'v39dish'],
  'Explore.dodged': ['v66replay/wrap', 'v105gear', 'v72boss', 'v69fourth', 'v44move', 'v42hp', 'v42fall/wrap', 'v39mfx'],
  'Explore.draw': ['v110pick', 'v87entry', 'v79finish', 'v42hp', 'v148pxfx', 'v159actor', 'v113fx', 'v85stance', 'v78ko', 'v62bar', 'v55env', 'v52travel', 'v42fall/wrap', 'v43char', 'v39mfx', 'v39pose', 'v26world', 'v25battle'],
  'Explore.drawAdds': ['v79res', 'v25arena'],
  'Explore.drawFx': ['v87entry', 'v44move', 'v113fx', 'v98fx/kill', 'v74fx', 'v60combatfx', 'v39mfx'],
  'Explore.drawPart': ['v98arena', 'v55env'],
  'Explore.encRate': ['v100pot'],
  'Explore.encounter': ['v132pity', 'v101key', 'v100bgm/now', 'v100elite', 'v87entry', 'v86elite'],
  'Explore.enemyHit': ['v66replay/wrap', 'v105gear/foe', 'v100elite', 'v79res', 'v68skill', 'v56elem/hitBy', 'v42skill', 'v42hp', 'v42fall/wrap', 'v41voice', 'v39mfx', 'v37brew'],
  'Explore.enemyMain': ['v66replay/wrap', 'v148pxfx', 'v113phase/shift', 'v105gear', 'v78ko', 'v72boss', 'v69fourth', 'v55boss', 'v42skill', 'v42fall/wrap#2', 'v42fall/wrap', 'v39mfx'],
  'Explore.enemySprite': ['v113fx', 'v86elite', 'v57boss', 'v43mon'],
  'Explore.enemyTurn': ['v66replay/wrap', 'v42fall/wrap'],
  'Explore.enter': ['v109path', 'v123trace', 'v52return', 'v52travel', 'v39dish', 'v25party', 'heaven/sync', 'chronicle/after'],
  'Explore.event': ['v55win', 'v42talk', 'v52saga'],
  'Explore.explore': ['v110bag', 'v109path', 'v123trace', 'v45love', 'v39dish', 'v30final/sync'],
  'Explore.finish': ['v66replay/wrap', 'v100pot', 'v39dish', 'v32core', 'chronicle/after'],
  'Explore.float': ['v66replay/vis', 'v42fall/wrap'],
  'Explore.floatEnemy': ['v66replay/vis', 'v57boss'],
  'Explore.foeName': ['v86elite'],
  'Explore.fx': ['v71combo', 'v69fourth', 'v39dish', 'v37team', 'v37brew'],
  'Explore.gPotion': ['v100pot'],
  'Explore.giveExp': ['v44rebal', 'v39dish', 'v37team', 'v25balance', 'v25battle'],
  'Explore.heal': ['v42fall/wrap', 'v37team'],
  'Explore.hitAdd': ['v66replay/wrap', 'v105gear/hit', 'v79res', 'v69fourth', 'v56elem', 'v44move', 'v42fall/wrap', 'v41voice', 'v37team', 'v37brew', 'v25arena'],
  'Explore.hitEnemy': ['v66replay/wrap', 'v186knack', 'v105gear/hit', 'v100elite', 'v97var', 'v80sfx', 'v78ko', 'v79res', 'v72boss/kill', 'v69fourth', 'v56elem', 'v44move', 'v42fall/wrap', 'v41voice', 'v39mfx', 'v37team', 'v37brew', 'v25arena'],
  'Explore.hitSpark': ['v66replay/vis'],
  'Explore.impact': ['v66replay/vis', 'v113phase', 'v80sfx'],
  'Explore.ingDrop': ['v111forge'],
  'Explore.later': ['v113phase'],
  'Explore.log': ['v42aff', 'v80sfx', 'v74fx', 'v72boss', 'v56elem', 'v42skill', 'v42hp/log', 'v25sfx', 'v39mfx', 'synth', 'v25ops'],
  'Explore.lvSpec': ['v100elite', 'v97boss', 'v72boss', 'v39bal', 'v26world'],
  'Explore.mag': ['v39dish/fx'],
  'Explore.maxMates': ['v30final'],
  'Explore.mechStatus': ['v113phase', 'v97var', 'v74fx', 'v72boss'],
  'Explore.memberAct': ['v66replay/wrap', 'v105gear', 'v68skill', 'v42fall/wrap', 'v38fx'],
  'Explore.memberDo': ['v66replay/wrap', 'v186knack', 'v166heart', 'v105gear', 'v78ko', 'v72boss', 'v69fourth', 'v68skill', 'v56elem', 'v42hp', 'v42fall/wrap#2', 'v42fall/wrap', 'v38fx', 'v37team', 'v37brew', 'v25arena'],
  'Explore.minionsFor': ['v55boss'],
  'Explore.mitigate': ['v105gear', 'v69fourth', 'v68skill', 'v56elem', 'v42hp', 'v37team', 'v37brew', 'v31armor'],
  'Explore.mkFoe': ['v72boss'],
  'Explore.mon': ['v66replay/vis', 'v87entry', 'v41voice'],
  'Explore.monFlying': ['v39floors'],
  'Explore.moveCost': ['v39dish', 'v37team', 'v26world'],
  'Explore.ngElite': ['v132pity', 'v101key'],
  'Explore.openAreas': ['v30final/sync', 'heaven/sync'],
  'Explore.openMates': ['v44rebal', 'v100pot', 'v39dish', 'v37team'],
  'Explore.orderHTML': ['v38icons'],
  'Explore.pace': ['v148pxfx', 'v38fx'],
  'Explore.partyHTML': ['v55win', 'v69fourth', 'v68skill', 'v42hp', 'v37team', 'v37brew'],
  'Explore.passiveAuras': ['v99hp', 'v66replay/vis', 'v117tune', 'v102tune', 'v101boss', 'v100elite', 'v97var', 'v97boss', 'v86elite', 'v84mob', 'v72boss', 'v71combo', 'v69fourth', 'v56mob', 'v25balance', 'v25arena'],
  'Explore.qiCost': ['v105gear'],
  'Explore.qiPotHTML': ['v39bag', 'v39dish', 'v37brew'],
  'Explore.recruit': ['v100quest', 'v52return'],
  'Explore.render': ['v110pick', 'v66replay/wrap', 'v66replay/vis', 'v43ui', 'v44rebal', 'v39dish', 'v32ui', 'v25ops', 'v86elite', 'v79res', 'v65bal', 'v56ui', 'v49ui', 'v30final', 'arena'],
  'Explore.round': ['v66replay/wrap', 'v105gear', 'v42fall/wrap', 'v41voice'],
  'Explore.roundEnd': ['v66replay/wrap#2', 'v66replay/wrap', 'v113phase', 'v105gear', 'v97var', 'v78ko', 'v72boss', 'v71combo', 'v69fourth', 'v68skill', 'v42fall/wrap', 'v39mfx', 'v37brew'],
  'Explore.say': ['v55win', 'v52saga'],
  'Explore.scavenge': ['v111forge', 'v39dish', 'v37team', 'v26world'],
  'Explore.showEvent': ['v55win', 'v42talk', 'chronicle', 'v100quest'],
  'Explore.skillOf': ['v113phase', 'v72boss'],
  'Explore.spawnFx': ['v66replay/vis', 'v55env'],
  'Explore.startBattle': ['v66replay/wrap', 'v134retry', 'v100bgm/now', 'v97var', 'v87entry', 'v86elite', 'v72boss', 'v55boss', 'v42fall/wrap'],
  'Explore.tacticHTML': ['v39bag', 'v37brew'],
  'Explore.target': ['v78ko'],
  'Explore.tick': ['v25battle'],
  'Explore.turnStep': ['v66replay/wrap', 'v42fall/wrap'],
  'Explore.unlocked': ['v30final', 'v28cycle', 'heaven/sync'],
  'Explore.update': ['v87entry', 'v79finish', 'v25battle'],
  'Explore.updateFx': ['v148pxfx', 'v38fx'],
  'Explore.useQiPotion': ['v66replay/wrap'],
  'Explore.wallFloat': ['v66replay/vis'],
  'Explore.wardFlash': ['v66replay/vis'],
  'Explore.win': ['v113phase', 'v66replay/wrap', 'v79finish', 'v55win', 'v78ko', 'v69fourth', 'v52saga', 'v39orb', 'v37brew', 'v27quests', 'v26quests', 'v25balance#2', 'v25balance', 'chronicle/after', 'arena'],
  'Explore.windup': ['v66replay/vis', 'v74fx', 'v38fx'],
  'Fabao.give': ['v102out'],
  'Fall42.reportHTML': ['v55sum'],
  'Fanfare.pump': ['v75join'],
  'Fanfare.show': ['v55win', 'v47skill', 'v38icons', 'v42fall/wrap'],
  'Final.badHTML': ['v42time/wrap'],
  'Final.endLines': ['v52saga', 'v35order'],
  'Final.ending': ['v52saga'],
  'Final.finish': ['v52saga'],
  'Final.haunt': ['v85keep'],
  'Final.joinLines': ['v52saga'],
  'Final.joinWhenFree': ['v52saga'],
  'Final.open': ['v52saga'],
  'Final.questHTML': ['v52saga'],
  'Final.reportHTML': ['v42time/wrap'],
  'Final.spareHTML': ['v42time/wrap'],
  'Final.steps': ['v176shiguang', 'v85keep', 'v39hint', 'v52saga'],
  'Final.sync': ['v52boss', 'v52saga'],
  'Final.wipe': ['v42time/wrap'],
  'Forge.make': ['v171after'],
  'Game.askName': ['v63slots'],
  'Game.beginDay': ['v46bond', 'v85keep', 'v52saga', 'v30final'],
  'Game.continueGame': ['v43ui'],
  'Game.endBusiness': ['v27quests', 'v25party', 'chronicle', 'v171after'],
  'Game.ending': ['v85keep', 'v52saga'],
  'Game.newGame': ['v52return'],
  'Game.openBusiness': ['v52events', 'v43ui'],
  'Game.refreshIdle': ['v42inn', 'v55title#2', 'v32anim', 'v55title'],
  'Game.restDay': ['v42aff/raw', 'v25party', 'chronicle'],
  'Game.showEnding': ['v52saga', 'v42time/wrap'],
  'Game.showTitle': ['v30final', 'v63slots#2', 'v63slots', 'v55title', 'v54cloud'],
  'Game.toNight': ['v155eve', 'v52return', 'v52events', 'v43ui', 'v32core', 'v30final', 'v106save'],
  'Gear.equip': ['v32ui'],
  'Gear.give': ['v111gear', 'v31armor'],
  'Gear.icon': ['v32ui'],
  'Gear.modal': ['v39ui', 'v32ui'],
  'Gear.order': ['v105gear', 'v31armor'],
  'Gear.pick': ['v111gear/pick', 'v105gear', 'v52loot/pick', 'v25arena'],
  'Gear.statText': ['v105gear/note', 'v48gear/stat', 'v32ui'],
  'Gender.apply': ['flip'],
  'HP42.barHTML': ['v49ui', 'v48hp'],
  'HP42.healOne': ['v105gear', 'v55win'],
  'HP42.healSplit': ['v55win'],
  'HP42.hurt': ['v105gear', 'v55win'],
  'HP42.hurtSplit': ['v55win'],
  'HP42.knock': ['v69fourth'],
  'HP42.pick': ['v105gear'],
  'HP42.rise': ['v70skill'],
  'HP48.max': ['v69fourth'],
  'Hearts.duel': ['v30final', 'v25cook'],
  'Hearts.duelToday': ['v30final', 'v25cook'],
  'Hearts.gate': ['cycle'],
  'Hearts.on': ['v46bond'],
  'Hearts.over': ['v45pact'],
  'Hearts.ready': ['v46bond'],
  'Heaven.sync': ['v103tomb', 'v97boss', 'v89deep', 'v39dish'],
  'I38.qd': ['v50dishicon'],
  'ItemIcon.canvas': ['v51icons', 'v38icons', 'v27art', 'v32icons'],
  'ItemIcon.spec': ['v31armor'],
  'KEY101.give': ['v109path'],
  'Kid.def': ['v31money'],
  'Kid.trade': ['v31money'],
  'Kid.trinkets': ['v30fix'],
  'LV72.map': ['v99quarry'],
  'Legends.schedule': ['v52return'],
  'Legends.talk': ['v46bond', 'v42aff', 'summit', 'stage', 'bellkeeper', 'abyss', 'cycle', 'hearts', 'isle'],
  'Loot52.lines': ['v111forge', 'v72boss'],
  'Loot52.pool': ['v111gear', 'v105gear'],
  'Love32.tonight': ['v33music'],
  'MSK42.mk': ['v100elite'],
  'MSK42.of': ['v100elite', 'v55boss'],
  'MSK42.row': ['v113phase', 'v97var', 'v74fx', 'v72boss'],
  'MSK42.sweep': ['v100elite'],
  'Martial.eff999': ['v69fourth', 'v31armor', 'v26quests'],
  'Martial.gearVal': ['v31armor'],
  'Mask.faced': ['v108join'],
  'Mask.known': ['v52saga'],
  'MateQuest.advance': ['v32core', 'v26quests'],
  'MateQuest.btnHTML': ['v39hint', 'v26quests', 'v30bonds'],
  'MateQuest.confess': ['v108phase/mark', 'v45pact'],
  'MateQuest.confessReady': ['v45pact'],
  'MateQuest.decorate': ['v26quests'],
  'MateQuest.mark': ['v108skill', 'v108phase', 'v171after', 'v100quest', 'v45pact'],
  'MateQuest.needText': ['v32core'],
  'MateQuest.play': ['v108phase/mark', 'v100quest'],
  'MateQuest.showStory': ['v30bonds'],
  'MateQuest.stepOK': ['v27quests'],
  'MateQuest.teach': ['v108phase'],
  'Menu42.cell': ['v100feast', 'v49ui'],
  'Menu42.detail': ['v100feast', 'v49ui'],
  'Menu42.show': ['v100feast'],
  'Mfx39.mechFx': ['v41voice'],
  'MonArt.flying': ['v39floors'],
  'MonArt.poseSprite': ['v86elite'],
  'MonArt.sprite': ['v62aura', 'v61dex', 'v58boss', 'v43mon', 'v26art'],   // v43mon 整個換掉，不往下叫，所以 v26art 這一層實際上不會跑
  'Night42.decorate': ['v44b/fold', 'v42talk'],
  'Night42.refresh': ['v44b/fold', 'v42talk'],
  'Note42.show': ['v42aff', 'v42fall/wrap'],
  'Oddity.find': ['v39dish'],
  'Ops.potionKeys': ['v100pot'],
  'Ops.potionShopHTML': ['v100pot'],
  'Order35.lines': ['v76bond'],
  'P33.sumText': ['v39dish', 'v100pot'],
  'POSE39_MOTIONS._swing': ['v43char'],
  'Pill48.any': ['v100pot', 'v56exp'],
  'Pill48.modal': ['v100pot', 'v56exp'],
  'PoShop.html': ['v39orb', 'v101cash', 'v65shop'],
  'Pose39.body': ['v85stance'],
  'Pose39.ops': ['v85stance'],
  'Pose39.paint': ['v85stance'],
  'Pose39.state': ['v42hp', 'v85stance'],
  'Pot100.carryable': ['v102out'],
  'Qi.max': ['v26quests'],
  'R52.stay': ['v100quest'],
  'Regret.give': ['v55win'],
  'Regret.snap': ['v66replay/wrap'],
  'Res65.afterSkill': ['v80sfx', 'v79res', 'v74fx'],
  'Res65.stun': ['v97var'],
  'Res65.tick': ['v113phase', 'v78ko', 'v74fx', 'v72boss'],
  'Rivals.check': ['v52return', 'v29rivals', 'v28cycle'],
  'Rivals.note': ['v29rivals'],
  'SK70.party': ['v71combo'],
  'SKI47.canvas': ['v56ui'],
  'SKI47.cats': ['v70skill', 'v69fourth'],
  'SKI47.img': ['v56ui'],
  'SKI47.label': ['v56ui'],
  'Saga.choose': ['v52saga'],
  'Saga.endingLines': ['v52saga'],
  'Saga.finaleLines': ['v52saga'],
  'Saga.nails': ['v26quests'],
  'Secrets.check': ['v28cycle'],
  'Secrets.giveRumor': ['v109path', 'v92gather', 'heaven', 'cycle'],
  'Secrets.hear': ['v92gather', 'v73deep', 'heaven', 'cycle'],
  'Secrets.items': ['abyss'],
  'Secrets.lockedHTML': ['v92gather', 'cycle'],
  'Secrets.newlyOpen': ['heaven/sync'],
  'Secrets.onExpedition': ['cycle'],
  'Set43.html': ['v54cloud'],
  'Set43.open': ['v54cloud'],
  'Sfx.onEmit': ['v80sfx', 'v41voice'],
  'Sig.give': ['v32ui'],
  'Sig.has': ['v32ui'],
  'Sig.rowHTML': ['v30bonds'],
  'Sim.draw': ['v140stage', 'v45view', 'v44b', 'v55title', 'v50dishicon', 'v30final'],
  'Sim.drawBubble': ['v51icons'],
  'Sim.drawEntity': ['v140stage', 'v44b', 'v55title', 'v25ops', 'v32anim', 'v25party'],
  'Sim.init': ['v75stage', 'v70skill', 'v52events', 'v44rebal', 'v25party', 'stage'],
  'Sim.makeGuestLook': ['v45view'],
  'Sim.payAndLeave': ['v25party', 'stage'],
  'Sim.remove': ['v45view'],
  'Sim.seatPos': ['v35inn'],
  'Sim.spawnParty': ['v45view', 'v35inn'],
  'Sim.speak': ['v25ops'],
  'Sim.step': ['v52events', 'stage'],
  'Sim.update': ['v30final'],
  'Skills.arenaWins': ['v28cycle'],
  'Skills.bizVal': ['v37team'],
  'Skills.fresh': ['v25ops'],
  'Skills.html': ['v47skill', 'v25quests', 'martial', 'roster'],
  'Skills.list': ['soul'],
  'Skills.newAt': ['v25ops'],
  'Skills.ok': ['v76bond', 'cycle'],
  'Skills.pCan': ['cycle'],
  'Skills.playerNew': ['v25ops'],
  'Skills.setPlayer': ['chronicle/after'],
  'Skills.sweep': ['v44rebal', 'v42hp'],
  'Soul.btn': ['v30fix'],
  'Soul.canUp': ['v31money', 'v30fix'],
  'Soul.drop': ['v55win', 'v72boss'],
  'Soul.gainText': ['v69fourth', 'v68skill', 'stage'],
  'Soul.lv': ['v52bell'],
  'Soul.scalable': ['v75stage'],
  'Soul.scale': ['v69fourth', 'v68skill', 'v42hp', 'stage'],
  'Soul.up': ['v31money'],
  'Soul.view': ['v45love', 'v32ui'],
  'Stage.hint': ['v75stage', 'v25party'],
  'State.addCompanion': ['v46bond', 'v42aff/raw', 'v75join', 'v25stats/after', 'stage', 'cycle', 'chronicle/after'],   // v160：v65bal（晚加入至少 75 級）拿掉了
  'State.advanceDay': ['v29rivals', 'v115pace', 'v100feast', 'v100pot', 'v37brew', 'v32core', 'v30bonds', 'v25balance', 'v25party', 'v25stats/after', 'roster'],
  'State.applyWork': ['v115pace', 'v42aff/raw', 'v25ops', 'v25stats/after'],
  'State.available': ['v25party'],
  'State.bizXpMul': ['v56exp'],
  'State.buildRoom': ['chronicle/after'],
  'State.buy': ['chronicle/after'],
  'State.dayStart': ['v25balance', 'v25party', 'v25stats', 'v25stats/after'],
  'State.effAttr': ['v75stage', 'v26quests'],
  'State.gainExp': ['v55win', 'v25balance', 'v25stats/after'],
  'State.harvest': ['v44rebal', 'v37brew', 'v25party', 'chronicle/after'],
  'State.jobMax': ['stage'],
  'State.learn': ['v100feast', 'v25ops', 'chronicle/after'],
  'State.load': ['v100quest', 'v100feast', 'v100pot', 'v65bal', 'cycle'],
  'State.lodgerTalk': ['v39dish', 'v25quests', 'v25cook'],
  'State.lvNeed': ['v31levels', 'v25balance', 'summit'],
  'State.makeRumor': ['v39dish', 'v32core'],
  'State.migrate': ['v111gear', 'v39floors', 'v38herb', 'v32ui', 'v32core', 'v31armor', 'v26core', 'v25stats/after', 'ascend'],
  'State.newGame': ['v89deep', 'v45teach', 'v44rebal', 'v39floors', 'v31armor', 'cycle'],
  'State.outEnd': ['v102out'],
  'State.plant': ['v37brew', 'chronicle/after'],
  'State.rareIds': ['v38herb', 'isle'],
  'State.removeLodger': ['hearts'],
  'State.research': ['v111forge', 'v37brew', 'cookbook', 'chronicle/after'],   // cookbook 整個換掉，不往下叫，所以 chronicle/after（手札記一筆研發）實際上不會跑
  'State.resolveExpedition': ['v111forge', 'v92gather', 'v37team', 'v26world', 'chronicle/after'],
  'State.rollMarket': ['v39shop', 'v38herb', 'v25cook', 'warp', 'cycle', 'cookbook'],
  'State.save': ['v66replay/wrap', 'v43ui', 'v54cloud', 'cycle'],
  'State.sellCurio': ['chronicle/after'],
  'State.sendExpedition': ['v171after', 'v37team', 'chronicle/after'],
  'State.setJob': ['stage'],
  'State.specMatch': ['v25cook'],
  'State.write': ['v66replay/wrap', 'v106save', 'v63slots'],
  'Story.epilogue': ['v35order'],
  'Story.heartEvent': ['v46bond', 'v33music', 'v45pact', 'v32core', 'cycle', 'hearts'],
  'Story.learnRandom': ['cookbook'],
  'Story.qingDecide': ['v28cycle'],
  'Story.today': ['v42talk', 'v100quest', 'v52retalt', 'v52saga', 'v52return', 'v39bag'],
  'Story.unlockNotes': ['v73deep', 'chronicle/after'],
  'Story.unlocked': ['v111forge'],
  'Synth.sfx': ['v87entry', 'v25sfx'],
  'Tales.onBegin': ['v52travel'],
  'Tier.keptHTML': ['v25stats', 'martial'],
  'Travel52.floorKey': ['v89deep'],
  'UI.act': ['v66replay/wrap'],
  'UI.autoJobs': ['stage'],
  'UI.buyDecor': ['chronicle/ui'],
  'UI.buyPotion': ['chronicle/ui'],
  'UI.buyRare': ['chronicle/ui'],
  'UI.buyTool': ['chronicle/ui'],
  'UI.checkBond': ['v108phase', 'v45teach', 'v25stats/clamp', 'v76bond'],
  'UI.choiceEvent': ['v42talk'],
  'UI.closeModal': ['v46duel', 'v25arena'],
  'UI.dialog': ['v140play', 'v42talk', 'v42fall/wrap'],
  'UI.dialogChain': ['v140play', 'v100quest'],
  'UI.dialogNext': ['v140play', 'v33music', 'v30lovers'],
  'UI.doTrain': ['v32core', 'v32core/asleep', 'v25stats/clamp', 'chronicle/ui'],
  'UI.doTreat': ['v32core/asleep', 'chronicle/ui'],
  'UI.modal': ['v66replay/vis', 'v55win', 'v42aff', 'v25arena', 'v25ops', 'honors', 'v42fall/wrap'],
  'UI.moreQuests': ['v30final'],
  'UI.nightChat': ['v108skill', 'v32core/asleep', 'v27quests', 'v26quests', 'v25quests', 'chronicle/ui', 'v171after'],
  'UI.nightTrain': ['v32core/asleep'],
  'UI.nightTreat': ['v43ui', 'v32core/asleep'],
  'UI.potionIcon': ['v38icons'],
  'UI.renderBusiness': ['v25ops/refresh'],
  'UI.renderDialog': ['v140play', 'v42talk', 'v42aff', 'v33music', 'v30lovers'],
  'UI.renderFeedPrep': ['v30final', 'v25cook', 'v25ops/refresh'],
  'UI.renderNight': ['v46bond', 'v107visit', 'v65barter', 'v42talk/check', 'v42night', 'v32anim', 'v25balance', 'v25saga', 'v25quests', 'v25party', 'v25ops/refresh', 'v25stats/clamp', 'rivals'],
  'UI.renderPrep': ['v42talk/check', 'v31duel', 'v25ops/refresh', 'v25stats/clamp'],
  'UI.renderTabBody': ['v44b', 'v42talk', 'v42night', 'honors'],
  'UI.renderTop': ['v66replay/vis', 'v43ui', 'v42top', 'v30final', 'v25balance', 'achieve', 'stage', 'heaven', 'v63slots'],
  'UI.showBusinessEvent': ['chronicle'],
  'UI.showSummary': ['v39dish', 'v25party', 'v115pace'],
  'UI.syncSpeech': ['v42inn'],
  'UI.tabExplore': ['v25party', 'v92gather'],
  'VFX.baiwei': ['v148pxfx'],
  'VFX.fanjiang': ['v148pxfx'],
  'VFX.liaoyuan': ['v148pxfx'],
  'VFX.qixing': ['v148pxfx'],
  'VFX.wuming': ['v148pxfx'],
  'VFX.xinghe': ['v148pxfx'],
  'UI.tabFarm': ['v39ui'],
  'UI.tabInn': ['v39ui', 'v25balance', 'v115pace'],
  'UI.tabMarket': ['v43ui', 'v39shop', 'v31armor', 'v25cook', 'v25stats', 'martial'],
  'UI.tabMenu': ['v44b', 'v44rebal', 'v42menu', 'v49ui'],
  'UI.tabResearch': ['v111forge', 'v37brew'],
  'UI.tabStaff': ['v25stats/clamp'],
  'UI.tabStory': ['v32ui', 'v26quests', 'v25quests'],
  'UI.talkLodger': ['chronicle/ui'],
  'UI.talkVisitor': ['chronicle/ui'],
  'UI.toast': ['v66replay/vis', 'v42aff', 'synth', 'honors', 'v42fall/wrap'],
  'UI.toggleMenu': ['v100feast'],
  'UI.unlockPopup': ['honors'],
  'UI.updateBusinessHUD': ['v25ops'],
  'UI.upgradeInn': ['chronicle/ui'],
  'Veil.text': ['honors'],
  'Voice41.say': ['v94death'],
  'Warp.bossOf': ['v30final/sync', 'heaven/sync'],
  'Warp.buy': ['v30final/sync', 'heaven/sync'],
  'Warp.check': ['v101key', 'v30final/sync', 'heaven/sync'],
  'Warp.floors': ['v30final/sync', 'heaven/sync'],
  'Warp.give': ['v30final/sync', 'heaven/sync'],
  'Warp.n': ['v30final/sync', 'heaven/sync'],
  'Warp.use': ['v30final/sync', 'heaven/sync'],
  'Win55.diff': ['v111forge'],
};
/* LAYER_ORDER:END */

const Layers = {
  keys: {},     // key → { stages: [{ disp, base, fns: { label: fn }, list, next }], where: { label: stage }, seq: [label...], ver }
  order(key) { return LAYER_ORDER[key] || (LAYER_ORDER[key] = []); },
  // 最上面那一段分層；obj 上的函式如果不是它（第一次，或中間被舊寫法包過），就從現在的函式往上再開一段
  stage(key, obj) {
    const name = key.slice(key.indexOf('.') + 1);
    const K = Layers.keys[key] || (Layers.keys[key] = { stages: [], where: {}, seq: [], ver: 0 });
    const top = K.stages[K.stages.length - 1];
    if (top && obj[name] === top.disp) return top;
    const st = { base: obj[name], fns: {}, list: [], next: {} };
    st.disp = function () {
      const fn = st.list[0];
      return fn ? fn.apply(this, arguments) : (st.base ? st.base.apply(this, arguments) : undefined);
    };
    st.disp._layers = key;
    K.stages.push(st);
    obj[name] = st.disp;
    return st;
  },
  // 照表把每一段已登記的層排好：list 是由外到內的函式，next[label] 是 label 下面那一層在 list 的位置
  rebuild(key) {
    const K = Layers.keys[key], o = Layers.order(key);
    for (const st of K.stages) {
      st.list = []; st.next = {};
      for (const l of o) { if (st.fns[l]) st.list.push(st.fns[l]); st.next[l] = st.list.length; }
    }
    K.ver++;
  },
  add(key, label, fn, obj) {
    const o = Layers.order(key);
    if (o.indexOf(label) < 0) {
      if (typeof console !== 'undefined') console.error('Layers：' + key + ' 的分層表裡沒有「' + label + '」，先當成最外層。請加進 js/layers.js 的 LAYER_ORDER');
      o.unshift(label);
    }
    const st = Layers.stage(key, obj), K = Layers.keys[key];
    st.fns[label] = fn;
    K.where[label] = st;
    K.seq.push(label);
    Layers.rebuild(key);
    return fn;
  },
  below(key, label, obj) {
    const name = key.slice(key.indexOf('.') + 1);
    if (typeof obj[name] !== 'function') return undefined;
    const st0 = Layers.stage(key, obj), K = Layers.keys[key];
    let ver = -1, st = st0, i = 0;
    return function () {
      if (ver !== K.ver) { st = K.where[label] || st0; i = st.next[label] ?? 0; ver = K.ver; }   // 有新的層登記過才重新查位置
      const fn = st.list[i];
      return fn ? fn.apply(this, arguments) : (st.base ? st.base.apply(this, arguments) : undefined);
    };
  },
  show(key) {
    const K = Layers.keys[key], o = Layers.order(key);
    if (!K) return key + '：沒有分層';
    const out = [];
    for (let s = K.stages.length - 1; s >= 0; s--) {
      const st = K.stages[s];
      for (const l of o) if (st.fns[l]) out.push(l);
      out.push(s > 0 ? '（舊寫法的包裝）' : '（原本的函式）');
    }
    const miss = o.filter((l) => !K.where[l]);
    return out.join('\n') + (miss.length ? '\n還沒登記：' + miss.join('、') : '');
  },
  // 實際登記的先後應該跟表相反（越晚登記越外層）；對不上的列出來
  check() {
    const bad = [];
    for (const key in Layers.keys) {
      const K = Layers.keys[key], o = Layers.order(key), want = o.filter((l) => K.where[l]).reverse(), got = K.seq.filter((l, i) => K.seq.indexOf(l) === i);
      if (want.join('|') !== got.join('|')) bad.push(key + '\n  表：' + want.join(' → ') + '\n  實際：' + got.join(' → '));
    }
    return bad.length ? bad.join('\n') : '分層表和實際登記的先後一致（' + Object.keys(Layers.keys).length + ' 個函式）';
  },
};
// 給「一個小工具一次包好幾個函式」的地方用：mk(下面那一層) 要回傳新的一層。
// 同一段對同一個函式包第二次，名字自動變成 base#2、base#3。
// 表裡沒有這個名字的（例如有自己 setter 的 Explore.emit、表產生之後才多包的函式）照舊寫法直接包上去。
Layers.wrap = function (obj, objName, k, base, mk) {
  if (!obj || typeof obj[k] !== 'function') return false;
  const key = objName + '.' + k, K = Layers.keys[key], o = LAYER_ORDER[key];
  let label = base, n = 1;
  while (K && K.where[label]) label = base + '#' + (++n);
  if (!objName || !o || o.indexOf(label) < 0) { obj[k] = mk(obj[k]); return true; }
  Layers.add(key, label, mk(Layers.below(key, label, obj)), obj);
  return true;
};
// 不知道物件叫什麼名字的共用小工具用：從分層表裡出現過的物件名字找回來
Layers.names = null;
Layers.nameOf = function (obj) {
  if (!Layers.names) { Layers.names = new Map(); Layers.cand = [...new Set(Object.keys(LAYER_ORDER).map((k) => k.slice(0, k.indexOf('.'))))]; }
  if (Layers.names.has(obj)) return Layers.names.get(obj);
  for (const n of Layers.cand) {
    let o; try { o = (0, eval)('typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined'); } catch (e) { o = undefined; }
    if (o && !Layers.names.has(o)) Layers.names.set(o, n);
  }
  return Layers.names.get(obj) || '';
};
Layers.wrapAny = function (obj, k, base, mk) { return Layers.wrap(obj, obj ? Layers.nameOf(obj) : '', k, base, mk); };
