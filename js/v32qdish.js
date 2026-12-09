// ============================================================
//  v32：夥伴支線裡「帶食材」的步驟改成「請吃一道特別的菜」
//  key＝「夥伴 id.步驟序號」（MATE_QUESTS[id].steps 的索引，從 0 起算）；ing 與原本的 need.item 完全一樣
// ============================================================
const QUEST_DISHES = {
  // ---- v25quests.js ----
  'lian.1':      { name: '千絲豆腐',   ing: { tofu: 4 },                serve: '清湯裡的豆腐絲散成一朵白菊，最外圈斷了三根。' },
  'lian.3':      { name: '林家千絲羹', ing: { tofu: 2 },                serve: '用那把缺口的刀切的豆腐羹，一千根絲，一根都沒斷。' },
  'mo.1':        { name: '開倉粥',     ing: { rice: 6 },                serve: '一大鍋白粥抬到門口，一人一碗，最後一碗留給白墨。' },
  'shan.2':      { name: '平安酒',     ing: { wine: 2 },                serve: '兩碗溫好的米酒擺上石桌，一碗給鐵山，一碗給那少年。' },
  'jiu.1':       { name: '月桂溫酒',   ing: { wine: 3, osmanthus: 1 },  serve: '月桂花泡過的米酒，溫好了端上屋頂。' },
  'xuan.2':      { name: '清茶泡飯',   ing: { tea: 2, rice: 2 },        serve: '兩碗清茶泡飯，一碗擺在墳前，一碗玄塵自己吃。' },
  'jinling.1':   { name: '焦底糖粥',   ing: { rice: 4, sugar: 3 },      serve: '一鍋白糖粥，鍋底焦了一層。金鈴先刮的是鍋底。' },
  'shenyan.1':   { name: '辣子擀麵',   ing: { flour: 4, chili: 2 },     serve: '三碗手擀麵，第三碗多加了兩勺辣油。' },
  'aishan.2':    { name: '沙海羊腿',   ing: { lamb: 3, cumin: 2 },      serve: '整隻烤羊腿抹滿孜然，請鎮上年過六十的老人來吃。' },
  'baizhi.1':    { name: '參棗湯',     ing: { dates: 3, ginseng: 1 },   serve: '燉好的參棗湯，一碗給孩子，一碗塞進白芷手裡。' },
  'baizhi.3':    { name: '靈芝夜茶',   ing: { lingzhi: 1 },             serve: '一壺靈芝茶，擱在白芷寫書的硯台旁邊。' },
  'moyu.2':      { name: '雪夜溫酒',   ing: { wine: 2 },                serve: '兩壺溫酒，陪墨羽在雪地裡守一整夜。' },
  'aniu.3':      { name: '兩文陽春麵', ing: { flour: 3, veg: 2 },       serve: '照阿牛頭一回來的樣子，下一碗兩文錢的陽春麵。' },
  // ---- v25questsb.js ----
  'sunpo.1':     { name: '聽雨軒焙茶', ing: { tea: 4 },                 serve: '照聽雨軒「三揀三焙」的法子焙的茶，頭一杯給婆婆。' },
  'qiushui.1':   { name: '船頭烤魚',   ing: { fish: 3 },                serve: '三尾魚在船頭烤得焦香，一路分給沿岸人家。' },
  'laohuai.1':   { name: '溫蜜水',     ing: { honey: 2 },               serve: '一碗溫蜜水。槐伯喝了半碗，剩下的抹在樹上。' },
  'xiefu.1':     { name: '無譜蛋餅',   ing: { egg: 3, flour: 3 },       serve: '一塊有點焦的歪蛋餅，哪本食譜上都找不到。' },
  'lubu.1':      { name: '并州肉餅',   ing: { pork: 3, flour: 3 },      serve: '又厚又硬的并州肉餅，第一塊呂布掰了一半給赤兔。' },
  'haire.1':     { name: '岸上魚湯',   ing: { fish: 2, tofu: 2 },       serve: '鮮魚燉豆腐，湯熬得奶白。海若守著鍋，一步都不肯走。' },
  'tiangu.1':    { name: '蜜熬紅豆',   ing: { honey: 3 },               serve: '野蜂蜜分三回下，紅豆熬到自己起沙。' },
  'hailao.1':    { name: '七碗湯',     ing: { fish: 3, chili: 2 },      serve: '一大鍋辣魚湯，紅得嚇人。先盛七碗，擺在空位上。' },
  'zhongwan.1':  { name: '三日酒釀',   ing: { rice: 5 },                serve: '一碗甜酒釀，米粒軟爛，帶一點酒香。' },
  // ---- v26quests.js（MQ26_STEPS 接在後面的步驟） ----
  'qing.4':      { name: '山門年酒',   ing: { wine: 3 },                serve: '三罈年酒用紅繩紮好。師父嘴上不喝，除夕總會偷喝一杯。' },
  'jiu.4':       { name: '雪蓮月酒',   ing: { lotus: 3, wine: 3 },      serve: '三壺雪蓮酒擺上屋頂，對著後山多放一只杯子。' },
  'xuan.4':      { name: '靈芝齋湯',   ing: { lingzhi: 2 },             serve: '靈芝熬的齋湯，先在荒山上供一碗，剩下的帶回來喝。' },
  'jinling.4':   { name: '金鈴糖人',   ing: { sugar: 6, honey: 3 },     serve: '舊模子印的小糖人擺滿一案板。金鈴吃了兩塊就膩了。' },
  'shenyan.4':   { name: '團圓酒',     ing: { wine: 2 },                serve: '靠窗一桌，三副碗筷，兩壺酒。兩個空位先斟滿。' },
  'aishan.4':    { name: '送行烤羊',   ing: { lamb: 4, cumin: 4 },      serve: '炭火上的烤羊抹滿孜然，駝隊的兄弟一人一大塊。' },
  'baizhi.4':    { name: '參芝湯',     ing: { ginseng: 2, lingzhi: 2 }, serve: '照師父那張半截方子熬了七天。第一碗敬師父，第二碗白芷自己喝。' },
  'sunpo.3':     { name: '雲來茶餅',   ing: { tea: 10 },                serve: '新茶壓成餅之前，先沏一壺給婆婆嚐。' },
  'lubu.3':      { name: '無雙牛肉',   ing: { beef: 6, wine: 6 },       serve: '一桌牛肉配六罈酒擺在馬廄前，呂布吃給赤兔看。' },
  'haire.3':     { name: '歸人魚湯',   ing: { fish: 6, shrimp: 4 },     serve: '一大鍋魚蝦湯，一碗一碗擺在後院，對著東邊。' },
  'tiangu.3':    { name: '不賣紅豆沙', ing: { redbean: 8, sugar: 6 },   serve: '從黃昏熬到半夜的紅豆沙。這一鍋不賣。' },
  'zhongwan.3':  { name: '除夕桂花茶', ing: { tea: 8, osmanthus: 4 },   serve: '一壺桂花茶。鍾晚捧著杯子，很慢很慢地喝完。' },
  // ---- v29rivals.js ----
  'huiming.1':   { name: '素東坡肉',   ing: { tofu: 4, mushroom: 4 },   serve: '豆腐壓了一夜、炸了三遍，再用香菇汁煨成的素東坡肉。' },
  'xueshou.1':   { name: '雪白雞粥',   ing: { rice: 4, chicken: 3 },    serve: '一鍋雞粥，雪白的，一點紅都沒有。' },
};
