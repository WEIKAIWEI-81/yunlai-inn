// 用途：基本資料：初始夥伴、羈絆事件與後日談
// ============================================================
//  雲來客棧 — 遊戲資料（食材、菜譜、客人、夥計、事件…）
// ============================================================

const DAYS_PER_MONTH = 10;
const MONTHS = 12;
const TOTAL_DAYS = DAYS_PER_MONTH * MONTHS;
const OPEN_MIN = 8 * 60;    // 辰時開門
const CLOSE_MIN = 20 * 60;  // 戌時打烊

const TAGS = ['清', '香', '鮮', '辣', '甜', '補', '醇'];
const TAG_COLORS = { '清': '#5a9a7a', '香': '#b8743a', '鮮': '#3a7ab8', '辣': '#c83a2a', '甜': '#d0607a', '補': '#8a5ab0', '醇': '#9a7a2a' };

const ATTRS = { cook: '廚藝', speed: '身法', charm: '口才', str: '體魄' };

const SEASONS = ['春', '夏', '秋', '冬'];

// ---------------- 食材 ----------------
// season: 價格倍率 [春,夏,秋,冬]；null 表示該季市集不賣
const INGREDIENTS = {
  rice:      { name: '白米',   price: 3 },
  glutinous: { name: '糯米',   price: 4 },
  flour:     { name: '麵粉',   price: 3 },
  veg:       { name: '青菜',   price: 2, season: [1, 0.9, 1, 1.6] },
  radish:    { name: '蘿蔔',   price: 2, season: [1.1, 1.4, 0.9, 0.7] },
  lotusroot: { name: '蓮藕',   price: 4, season: [1.3, 0.9, 0.8, 1.2] },
  bamboo:    { name: '竹筍',   price: 5, season: [0.6, 0.9, 1.3, null] },
  mushroom:  { name: '香菇',   price: 5, season: [0.9, 1.2, 0.8, 1.1] },
  tofu:      { name: '豆腐',   price: 3 },
  egg:       { name: '雞蛋',   price: 3 },
  pork:      { name: '豬肉',   price: 8 },
  chicken:   { name: '雞肉',   price: 9 },
  duck:      { name: '鴨肉',   price: 10 },
  beef:      { name: '牛肉',   price: 11 },
  lamb:      { name: '羊肉',   price: 11, season: [1.1, 1.3, 1, 0.85] },
  ham:       { name: '火腿',   price: 14, season: [1, 1.1, 1, 0.85] },
  fish:      { name: '鮮魚',   price: 9, season: [1, 0.9, 1, 1.4] },
  shrimp:    { name: '河蝦',   price: 11, season: [1.1, 0.9, 1, 1.5] },
  crab:      { name: '螃蟹',   price: 16, season: [1.5, 1.3, 0.75, null] },
  chili:     { name: '辣椒',   price: 3, season: [1.3, 0.8, 0.8, 1.3] },
  pepper:    { name: '花椒',   price: 4 },
  cumin:     { name: '孜然',   price: 5 },
  vinegar:   { name: '香醋',   price: 3 },
  sugar:     { name: '糖',     price: 3 },
  sesame:    { name: '芝麻',   price: 4 },
  redbean:   { name: '紅豆',   price: 3 },
  dates:     { name: '紅棗',   price: 5, season: [1.1, 1.2, 0.8, 1] },
  tea:       { name: '茶葉',   price: 6, season: [0.8, 1, 1.1, 1.3] },
  wine:      { name: '米酒',   price: 6 },
  peach:     { name: '仙桃',   price: 8, season: [1.2, 0.7, 1.1, null] },
  honey:     { name: '野蜂蜜', price: 24, rare: true },
  lingzhi:   { name: '靈芝',   price: 70, rare: true },
  lotus:     { name: '雪蓮',   price: 70, rare: true },
  osmanthus: { name: '月桂花', price: 50, rare: true },
  firepepper:{ name: '火鳳椒', price: 55, rare: true },
  spring:    { name: '靈泉水', price: 45, rare: true },
  ginseng:   { name: '千年人參', price: 80, rare: true },
  goldcarp:  { name: '金鱗鯉', price: 60, rare: true },
};

// ---------------- 菜系與菜品種類 ----------------
const CUISINES = {
  '家常': { color: '#8a7a5a', region: '鄉下',   desc: '家常小菜，人人吃得慣' },
  '烈陽': { color: '#c83a2a', region: '烈陽嶺',   desc: '又麻又辣，花椒放得很多' },
  '赤霞': { color: '#d8602a', region: '赤霞谷',   desc: '辣裡帶酸，臘肉最有名' },
  '南溟': { color: '#a07410', region: '南溟',   desc: '點心、燒臘和煲湯，吃的是鮮味' },
  '煙水': { color: '#4a7ab8', region: '煙水澤',   desc: '刀工很細，口味清淡帶一點甜' },
  '鼎嶽': { color: '#8a4a2a', region: '鼎嶽',   desc: '宮裡也吃這一派，湯頭濃，味道厚' },
  '蓬海': { color: '#2a8a8a', region: '蓬海',   desc: '海鮮多，湯也多，帶一點甜' },
  '雲澤': { color: '#3a9a5a', region: '雲澤',   desc: '菜色清爽，常拿酒來入菜' },
  '蒼嶺': { color: '#6a6a2a', region: '蒼嶺',   desc: '山裡的筍和菇，用大火重油煮得很入味' },
  '沙海': { color: '#b0702a', region: '沙海',   desc: '牛羊肉為主，烤的時候撒一把孜然' },
  '仙膳': { color: '#8a5ab0', region: '仙山',   desc: '仙山食材做的珍饈，吃了會長壽' },
};
const CUISINE_ORDER = Object.keys(CUISINES);
const REGIONAL = ['烈陽', '赤霞', '南溟', '煙水', '鼎嶽', '蓬海', '雲澤', '蒼嶺', '沙海'];
const DISH_CATS = ['飯麵', '炒菜', '湯羹', '蒸燉', '燒烤', '點心', '甜品', '茶酒'];

// ---------------- 菜譜 ----------------
// R(id, 名稱, 菜系, 種類, 食材, 售價, 烹飪時間(分), 口味, 階級, 顏色)
// 注意：研發只看「食材種類」，所以每道菜的食材種類組合都不能重複
const R = (id, name, cuisine, cat, ing, price, time, tags, tier, color) => ({ id, name, cuisine, cat, ing, price, time, tags, tier, color });
const RECIPES = [
  // —— 家常 ——
  R('noodle',      '陽春麵',     '家常', '飯麵', { flour: 1, veg: 1 }, 16, 10, ['清'], 1, '#f0e0a0'),
  R('friedrice',   '蛋炒飯',     '家常', '飯麵', { rice: 1, egg: 1 }, 18, 10, ['香'], 1, '#f0d060'),
  R('greens',      '清炒時蔬',   '家常', '炒菜', { veg: 2 }, 14, 8, ['清'], 1, '#60b050'),
  R('tea',         '清茶',       '家常', '茶酒', { tea: 1 }, 10, 4, ['清'], 1, '#a0c060'),
  R('bun',         '鮮肉包',     '家常', '點心', { flour: 1, pork: 1 }, 22, 14, ['香'], 1, '#f4ece0'),
  R('eggcustard',  '蒸水蛋',     '家常', '蒸燉', { egg: 2 }, 15, 8, ['鮮'], 1, '#f8e080'),
  R('tofusoup',    '蛋花豆腐羹', '家常', '湯羹', { tofu: 1, egg: 1 }, 20, 10, ['鮮', '清'], 1, '#f0e8b0'),   // v147：開店就會的湯（2 星 → 1 星）
  R('warmwine',    '溫米酒',     '家常', '茶酒', { wine: 1 }, 12, 4, ['醇'], 1, '#e8d8a0'),
  R('ricecake',    '甜米糕',     '家常', '甜品', { rice: 1, sugar: 1 }, 14, 12, ['甜'], 1, '#f8e8f0'),
  R('vegbun',      '香菇菜包',   '家常', '點心', { flour: 1, mushroom: 1, veg: 1 }, 24, 14, ['香', '清'], 2, '#f0f0e0'),
  R('friedshrimp', '酥炸河蝦',   '家常', '炒菜', { shrimp: 1, flour: 1 }, 42, 14, ['香', '鮮'], 2, '#f0a040'),
  R('radishsoup',  '蘿蔔排骨湯', '家常', '湯羹', { radish: 1, pork: 1 }, 30, 20, ['鮮', '補'], 2, '#e8d8b0'),
  R('datecongee',  '紅棗粥',     '家常', '飯麵', { rice: 1, dates: 1 }, 20, 15, ['甜', '補'], 2, '#e0a0a0'),
  R('datetea',     '紅棗茶',     '家常', '茶酒', { dates: 1, sugar: 1 }, 16, 6, ['甜', '補'], 2, '#c86050'),
  // v13 新菜
  R('mushroomskewer','烤香菇串', '家常', '燒烤', { mushroom: 1 }, 14, 8, ['香'], 1, '#a07040'),
  R('qingtuan',    '艾草青團',   '家常', '點心', { glutinous: 1, veg: 1, redbean: 1 }, 24, 16, ['清', '甜'], 2, '#6aa050'),
  R('qiaoguo',     '七夕巧果',   '家常', '點心', { flour: 1, sugar: 1, sesame: 1 }, 22, 14, ['甜', '香'], 2, '#e8c070'),
  R('chongyangcake','重陽花糕',  '家常', '甜品', { glutinous: 1, dates: 1, sugar: 1 }, 26, 20, ['甜', '補'], 2, '#e8b0a0'),
  R('labacongee',  '臘八粥',     '家常', '飯麵', { rice: 1, glutinous: 1, redbean: 1, dates: 1 }, 28, 30, ['甜', '補'], 2, '#b06a5a'),
  R('homesoup',    '思鄉清湯',   '家常', '湯羹', { radish: 1, mushroom: 1, tofu: 1 }, 40, 25, ['清', '鮮'], 3, '#f0ecd8'),
  // —— 烈陽 ——
  R('mapo',        '麻辣豆腐',   '烈陽', '炒菜', { tofu: 1, chili: 1 }, 26, 12, ['辣', '香'], 2, '#d05030'),   // v147：不再開店就會，改成研發（聽傳聞）；1 星 → 2 星
  R('kungpao',     '椒麻雞丁',   '烈陽', '炒菜', { chicken: 1, chili: 1, veg: 1 }, 40, 15, ['辣', '香'], 2, '#d06030'),
  R('spicychicken','辣子雞',     '烈陽', '炒菜', { chicken: 1, chili: 2 }, 44, 18, ['辣'], 2, '#c03020'),
  R('twicepork',   '回鍋肉',     '烈陽', '炒菜', { pork: 1, chili: 1, veg: 1 }, 34, 14, ['辣', '香'], 2, '#b05030'),
  R('dandan',      '擔擔麵',     '烈陽', '飯麵', { flour: 1, pork: 1, chili: 1 }, 26, 12, ['辣', '香'], 2, '#d07040'),
  R('boiledfish',  '水煮魚',     '烈陽', '炒菜', { fish: 1, chili: 2 }, 58, 22, ['辣', '鮮'], 3, '#d03020'),
  R('couplesbeef', '夫妻肺片',   '烈陽', '炒菜', { beef: 1, chili: 1, pepper: 1 }, 54, 16, ['辣', '香'], 3, '#a03028'),
  R('pepperchicken','口水雞',    '烈陽', '蒸燉', { chicken: 1, pepper: 1 }, 48, 20, ['辣', '鮮'], 3, '#e0b080'),
  R('grillfish',   '烈陽烤魚',   '烈陽', '燒烤', { fish: 1, chili: 1, cumin: 1 }, 56, 24, ['辣', '香'], 3, '#c84a2a'),
  // —— 赤霞 ——
  R('chilipork',   '辣椒炒肉',   '赤霞', '炒菜', { pork: 1, chili: 2 }, 30, 12, ['辣', '香'], 2, '#c84a2a'),
  R('braised',     '紅燒肉',     '赤霞', '蒸燉', { pork: 2, sugar: 1 }, 48, 25, ['香', '甜'], 2, '#a03a20'),
  R('fishhead',    '剁椒魚頭',   '赤霞', '蒸燉', { fish: 1, chili: 1, vinegar: 1 }, 62, 24, ['辣', '鮮'], 3, '#d84028'),
  R('chilibeef',   '小炒黃牛肉', '赤霞', '炒菜', { beef: 1, chili: 1, veg: 1 }, 52, 14, ['辣', '香'], 3, '#a84a2a'),
  R('donganchicken','赤霞子雞',  '赤霞', '炒菜', { chicken: 1, chili: 1, vinegar: 1 }, 48, 18, ['辣', '鮮'], 3, '#e0a060'),
  R('laweimix',    '臘味合蒸',   '赤霞', '蒸燉', { ham: 1, pork: 1 }, 58, 26, ['香', '醇'], 3, '#a04030'),
  // —— 南溟 ——
  R('steamfish',   '清蒸鮮魚',   '南溟', '蒸燉', { fish: 1 }, 36, 18, ['鮮', '清'], 2, '#d8d8c0'),
  R('redbeansoup', '紅豆沙',     '南溟', '甜品', { redbean: 1, sugar: 1 }, 20, 15, ['甜'], 2, '#a04a4a'),
  R('wonton',      '鮮蝦雲吞',   '南溟', '飯麵', { shrimp: 1, flour: 1, pork: 1 }, 52, 18, ['鮮'], 3, '#f8f0e0'),
  R('hargow',      '水晶蝦餃',   '南溟', '點心', { shrimp: 1, flour: 1, bamboo: 1 }, 70, 16, ['鮮'], 4, '#f8f0f0'),
  R('charsiu',     '蜜汁叉燒',   '南溟', '燒烤', { pork: 1, sugar: 1, wine: 1 }, 54, 25, ['香', '甜'], 3, '#c04030'),
  R('roastduck',   '脆皮燒鴨',   '南溟', '燒烤', { duck: 1, sugar: 1 }, 82, 30, ['香', '甜'], 4, '#a05a20'),
  R('lotusleaf',   '荷葉糯米雞', '南溟', '蒸燉', { glutinous: 1, chicken: 1, mushroom: 1 }, 46, 24, ['香', '鮮'], 3, '#80a050'),
  R('slowsoup',    '老火靚湯',   '南溟', '湯羹', { pork: 1, lotusroot: 1, dates: 1 }, 42, 40, ['鮮', '補'], 3, '#d0a070'),
  R('honeysesame', '蜜汁煎堆',   '南溟', '甜品', { honey: 1, glutinous: 1, sesame: 1 }, 64, 16, ['甜', '香'], 3, '#e8b040'),
  R('honeywings',  '蜜汁烤雞翅', '南溟', '燒烤', { chicken: 1, honey: 1 }, 62, 18, ['甜', '香'], 3, '#d88030'),
  R('mooncake',    '五仁月餅',   '南溟', '點心', { flour: 1, sesame: 1, dates: 1, sugar: 1 }, 48, 25, ['甜', '香'], 3, '#d8a050'),
  // —— 煙水 ——
  R('saltduck',    '鹽水鴨',     '煙水', '蒸燉', { duck: 1 }, 38, 25, ['鮮'], 2, '#f0e8d8'),
  R('sweetfish',   '糖醋魚',     '煙水', '炒菜', { fish: 1, sugar: 1 }, 46, 22, ['甜', '鮮'], 2, '#d06040'),
  R('sugarlotus',  '糯米糖藕',   '煙水', '甜品', { lotusroot: 1, glutinous: 1, sugar: 1 }, 34, 30, ['甜'], 2, '#e0a0b0'),
  R('yangzhou',    '煙水炒飯',   '煙水', '飯麵', { rice: 1, egg: 1, shrimp: 1, ham: 1 }, 40, 14, ['香', '鮮'], 3, '#f0d070'),
  R('lionhead',    '清燉獅子頭', '煙水', '蒸燉', { pork: 2, egg: 1, veg: 1 }, 74, 35, ['鮮', '香'], 4, '#d8b090'),
  R('boiledsilk',  '大煮乾絲',   '煙水', '湯羹', { tofu: 1, ham: 1, shrimp: 1 }, 70, 20, ['鮮', '清'], 4, '#f0e0b0'),
  R('crabbun',     '蟹黃湯包',   '煙水', '點心', { crab: 1, flour: 1, pork: 1 }, 96, 22, ['鮮'], 4, '#f8e0b0'),
  R('osmcake',     '桂花糕',     '煙水', '甜品', { osmanthus: 1, flour: 1, sugar: 1 }, 96, 20, ['甜', '香'], 4, '#f8e8a0'),
  // —— 鼎嶽 ——
  R('jianbing',    '煎餅',       '鼎嶽', '飯麵', { flour: 1, egg: 1 }, 16, 8, ['香'], 1, '#e8c070'),
  R('tofubox',     '鍋塌豆腐',   '鼎嶽', '炒菜', { tofu: 1, egg: 1, flour: 1 }, 30, 14, ['香'], 2, '#e8c060'),
  R('sweetsourpork','糖醋里脊',  '鼎嶽', '炒菜', { pork: 1, vinegar: 1, sugar: 1 }, 40, 16, ['甜', '香'], 2, '#d07040'),
  R('dezhouchicken','鼎嶽扒雞',  '鼎嶽', '蒸燉', { chicken: 1, sugar: 1 }, 50, 30, ['香'], 3, '#c08040'),
  R('braisedbeef', '醬牛肉',     '鼎嶽', '蒸燉', { beef: 1, wine: 1 }, 50, 35, ['香', '醇'], 3, '#8a3a2a'),
  R('muttonsoup',  '羊肉湯',     '鼎嶽', '湯羹', { lamb: 1, radish: 1 }, 44, 30, ['鮮', '補'], 3, '#f0e8d8'),
  R('hundredtofu', '百花豆腐',   '鼎嶽', '蒸燉', { tofu: 1, shrimp: 1, egg: 1 }, 76, 20, ['鮮', '香'], 4, '#f8e8c0'),
  R('eightsoup',   '八寶珍湯',   '鼎嶽', '湯羹', { mushroom: 1, chicken: 1, shrimp: 1, bamboo: 1 }, 110, 40, ['鮮', '補'], 4, '#e0a050'),
  // —— 蓬海 ——
  R('porkrice',    '滷肉飯',     '蓬海', '飯麵', { rice: 1, pork: 1 }, 28, 14, ['香'], 2, '#8a5030'),
  R('fishball',    '桃溪魚丸湯',   '蓬海', '湯羹', { fish: 1, flour: 1 }, 30, 16, ['鮮'], 2, '#f0f0e8'),
  R('lizhipork',   '荔枝肉',     '蓬海', '炒菜', { pork: 1, vinegar: 1 }, 36, 16, ['甜', '香'], 2, '#d84a40'),
  R('redwinechicken','紅糟雞',   '蓬海', '蒸燉', { chicken: 1, wine: 1, dates: 1 }, 54, 28, ['醇', '香'], 3, '#c04a3a'),
  R('crabcongee',  '海鮮蟹粥',   '蓬海', '飯麵', { crab: 1, rice: 1 }, 50, 25, ['鮮'], 3, '#f0c090'),
  R('fotiaoqiang', '佛跳牆',     '蓬海', '湯羹', { chicken: 1, duck: 1, ham: 1, mushroom: 1 }, 260, 60, ['鮮', '補', '醇'], 5, '#b07030'),
  R('leicha',      '蓬海擂茶',   '蓬海', '茶酒', { tea: 1, sesame: 1, rice: 1 }, 24, 8, ['香', '補'], 2, '#90a860'),
  R('osmoolong',   '桂花烏龍',   '蓬海', '茶酒', { tea: 1, osmanthus: 1 }, 110, 6, ['清', '甜'], 4, '#d8b040'),
  // —— 雲澤 ——
  R('huangjiu',    '雲澤黃酒',   '雲澤', '茶酒', { wine: 1, dates: 1 }, 28, 4, ['醇', '甜'], 2, '#c89040'),
  R('tangyuan',    '雲澤湯圓',   '雲澤', '甜品', { glutinous: 1, sesame: 1, sugar: 1 }, 26, 14, ['甜'], 2, '#f8f8f0'),
  R('teashrimp',   '茶香蝦仁',   '雲澤', '炒菜', { shrimp: 1, tea: 1 }, 60, 16, ['鮮', '清'], 3, '#f0c0a0'),
  R('drunkchicken','醉雞',       '雲澤', '蒸燉', { chicken: 1, wine: 1 }, 58, 30, ['醇', '香'], 3, '#f0e0c0'),
  R('westlakefish','雲澤醋魚',   '雲澤', '蒸燉', { fish: 1, vinegar: 1, sugar: 1 }, 76, 22, ['甜', '鮮'], 4, '#c87040'),
  R('dongpo',      '醉墨燜肉',     '雲澤', '蒸燉', { pork: 2, wine: 1 }, 80, 40, ['醇', '香'], 4, '#a03a1a'),
  R('yanduxian',   '醃篤鮮',     '雲澤', '湯羹', { pork: 1, ham: 1, bamboo: 1 }, 58, 40, ['鮮'], 3, '#f0e0c0'),
  R('beggarchicken','叫化雞',    '雲澤', '燒烤', { chicken: 1, mushroom: 1, wine: 1 }, 86, 45, ['香', '醇'], 4, '#a07040'),
  R('zongzi',      '鹹肉粽',     '雲澤', '點心', { glutinous: 1, pork: 1, bamboo: 1 }, 30, 30, ['香'], 2, '#7a9a4a'),
  R('nuerhong',    '女兒紅',     '雲澤', '茶酒', { glutinous: 1, wine: 1, sugar: 1 }, 48, 4, ['醇', '甜'], 3, '#b86a30'),
  // —— 蒼嶺 ——
  R('bamboopork',  '春筍燒肉',   '蒼嶺', '蒸燉', { bamboo: 1, pork: 1 }, 38, 18, ['香', '鮮'], 2, '#c08040'),
  R('bamboosoup',  '筍菇清湯',   '蒼嶺', '湯羹', { bamboo: 1, mushroom: 1 }, 26, 16, ['清', '鮮'], 2, '#d8e0a0'),
  R('chickensoup', '香菇雞湯',   '蒼嶺', '湯羹', { chicken: 1, mushroom: 1 }, 42, 28, ['鮮', '補'], 2, '#e8c070'),
  R('hairytofu',   '虎皮毛豆腐', '蒼嶺', '炒菜', { tofu: 1, chili: 1, veg: 1 }, 30, 14, ['香', '辣'], 2, '#d8b060'),
  R('hambamboo',   '火腿燉鮮筍', '蒼嶺', '蒸燉', { ham: 1, bamboo: 1 }, 52, 30, ['鮮', '醇'], 3, '#e0b080'),
  R('fishtofu',    '魚頭豆腐煲', '蒼嶺', '湯羹', { fish: 1, tofu: 1 }, 44, 30, ['鮮', '補'], 3, '#e8e0d0'),
  R('yipinguo',    '蒼嶺一品鍋', '蒼嶺', '蒸燉', { ham: 1, bamboo: 1, tofu: 1, pork: 1 }, 62, 35, ['鮮', '香'], 3, '#c89060'),
  // —— 沙海 ——
  R('naan',        '烤饢',       '沙海', '點心', { flour: 1, sesame: 1 }, 14, 10, ['香'], 1, '#d8a050'),
  R('lambskewer',  '孜然羊肉串', '沙海', '燒烤', { lamb: 1, cumin: 1 }, 36, 12, ['香', '辣'], 2, '#a05a30'),
  R('beefnoodle',  '牛肉拉麵',   '沙海', '飯麵', { beef: 1, flour: 1, radish: 1 }, 32, 14, ['鮮'], 2, '#e8d8b0'),
  R('pilaf',       '手抓飯',     '沙海', '飯麵', { rice: 1, lamb: 1, radish: 1 }, 42, 25, ['香'], 2, '#e0b060'),
  R('cuminbeef',   '孜然牛肉',   '沙海', '炒菜', { beef: 1, cumin: 1 }, 52, 14, ['香', '辣'], 3, '#904020'),
  R('bigplate',    '大盤雞',     '沙海', '炒菜', { chicken: 1, chili: 1, flour: 1 }, 58, 25, ['辣', '香'], 3, '#d08030'),
  R('roastleg',    '烤全羊腿',   '沙海', '燒烤', { lamb: 2, cumin: 1, chili: 1 }, 105, 40, ['香', '辣'], 4, '#8a4a20'),
  R('beefribs',    '炭烤牛肋',   '沙海', '燒烤', { beef: 1, cumin: 1, sesame: 1 }, 60, 26, ['香', '辣'], 3, '#8a4020'),
  // —— 仙膳 ——
  R('peachwine',   '桃花釀',     '仙膳', '茶酒', { wine: 1, peach: 1 }, 42, 6, ['醇', '甜'], 3, '#f0a0b0'),
  R('peachcake',   '蜜桃酥',     '仙膳', '點心', { peach: 1, sugar: 1, flour: 1 }, 38, 16, ['甜'], 3, '#f8b8a0'),
  R('lingzhichicken','靈芝燉雞', '仙膳', '蒸燉', { lingzhi: 1, chicken: 1 }, 160, 45, ['補', '鮮'], 4, '#a04a30'),
  R('lotussoup',   '雪蓮甜羹',   '仙膳', '甜品', { lotus: 1, sugar: 1 }, 150, 35, ['補', '甜'], 4, '#f0f0ff'),
  R('moonwine',    '月桂仙釀',   '仙膳', '茶酒', { osmanthus: 1, wine: 1 }, 130, 10, ['醇', '甜'], 4, '#f8e070'),
  R('phoenixshrimp','火鳳爆蝦',  '仙膳', '炒菜', { firepepper: 1, shrimp: 1 }, 140, 20, ['辣', '鮮'], 4, '#ff6020'),
  R('springtea',   '靈泉仙茗',   '仙膳', '茶酒', { spring: 1, tea: 1 }, 110, 8, ['清', '補'], 4, '#80d0e0'),
  R('honeypeach',  '蜜露蟠桃',   '仙膳', '甜品', { honey: 1, peach: 2 }, 120, 15, ['甜', '補'], 4, '#f8a070'),
  R('springtofu',  '靈泉豆腐',   '仙膳', '蒸燉', { spring: 1, tofu: 1 }, 115, 20, ['清', '鮮'], 4, '#d0f0f8'),
  R('ginsengchicken','人參燉雞', '仙膳', '湯羹', { ginseng: 1, chicken: 1 }, 175, 50, ['補', '鮮'], 4, '#d8b070'),
  R('goldcarpsoup','金鯉羹',     '仙膳', '湯羹', { goldcarp: 1, tofu: 1 }, 150, 30, ['鮮', '補'], 4, '#f0c040'),
  R('dragongate',  '鯉躍龍門',   '仙膳', '炒菜', { goldcarp: 1, sugar: 1, vinegar: 1 }, 180, 30, ['甜', '鮮'], 4, '#f08030'),
  R('phoenixlamb', '火鳳烤羊',   '仙膳', '燒烤', { firepepper: 1, lamb: 1 }, 165, 35, ['辣', '香'], 4, '#e05020'),
  R('lotuscongee', '雪蓮八寶粥', '仙膳', '甜品', { lotus: 1, glutinous: 1, dates: 1, redbean: 1 }, 165, 40, ['甜', '補'], 4, '#f0e8f0'),
  R('starriver',   '星落銀河',   '仙膳', '甜品', { sugar: 1, honey: 1, spring: 1 }, 150, 25, ['甜', '清'], 4, '#c8d0ff'),
  R('cloudfeast',  '雲霧八珍',   '仙膳', '湯羹', { lingzhi: 1, lotus: 1, spring: 1, mushroom: 1 }, 320, 60, ['補', '鮮', '清'], 5, '#ffe0a0'),
  R('hundredbirds','百鳥朝鳳',   '仙膳', '蒸燉', { chicken: 1, duck: 1, ginseng: 1, ham: 1 }, 300, 60, ['鮮', '補', '醇'], 5, '#f0b050'),
  R('peachfeast',  '蟠桃仙宴',   '仙膳', '甜品', { peach: 1, honey: 1, osmanthus: 1, spring: 1 }, 290, 40, ['甜', '補', '清'], 5, '#f8a0a0'),
];
const RECIPE = {};
RECIPES.forEach(r => RECIPE[r.id] = r);
const START_RECIPES = ['noodle', 'friedrice', 'greens', 'tofusoup', 'tea', 'bun'];   // v147：麻辣豆腐換成蛋花豆腐羹

// ---------------- 客棧等級 ----------------
// tables: 每張桌的座位數；stone: 升級所需石材；開張要滿幾天在 v115pace.js 的 INN115
// v222（作者 2026-12-28「避免一下就升到最滿玩家喪失目標」）：名聲四級 1500 → 1800、五級 3000 → 3800、六級 4500 → 5500
// v228（作者 2026-12-28「天下名樓改開張滿80日/50000文+食材100+名聲4000(4級也稍做微調)」）：五級 40000 文、石材 60、名聲 3800 → 50000、100、4000（石材在原話裡打成食材）；
//   四級 20000 文、石材 40、名聲 1800 → 25000、50、2000。天數在 v115pace.js 的 INN115
// v245（作者 2026-12-31「也一起調高」）：升級的名聲 150／500／2000／4000／5500 → 180／700／2200／4400／5700，祕境和採集地的名聲也一起調（legends.js、abyss.js、heaven.js、v92gather.js）。
//   算法跟客棧評價一樣（chronicle.js 開頭）：試玩那一輪哪一天達到原本的門檻，就看踢館和包場都達標時同一天會有多少名聲
// v246（作者 2027-01-01「升第三階名聲需求+200 第四階+500 第五階+800 第六階+1200」）：700／2200／4400／5700 → 900／2700／5200／6900，第二級 180 不變
// v163（作者 2026-12-20）：灶台一、二級 1 個，三、四級 2 個，五、六級 3 個（掌勺的人數上限跟著灶台走）
const INN_LEVELS = [
  null,
  { name: '簡陋小店', tables: [2, 2, 2],                   menu: 4, rooms: 2, stoves: 1, plots: 2, cost: 0,     rep: 0,    stone: 0,  roomPrice: 30 },
  { name: '溫馨食肆', tables: [2, 2, 2, 2],                menu: 5, rooms: 3, stoves: 1, plots: 4, cost: 1500,  rep: 180,  stone: 8,  roomPrice: 45 },
  { name: '熱鬧酒家', tables: [4, 2, 2, 4, 2, 2],          menu: 6, rooms: 4, stoves: 2, plots: 4, cost: 5000,  rep: 900,  stone: 20, roomPrice: 60 },
  { name: '大客棧',   tables: [4, 2, 4, 4, 2, 2, 4, 2],    menu: 7, rooms: 6, stoves: 2, plots: 6, cost: 25000, rep: 2700, stone: 50, roomPrice: 80 },
  { name: '天下名樓', tables: [4, 2, 4, 4, 2, 4, 2, 4, 4, 4], menu: 8, rooms: 8, stoves: 3, plots: 6, cost: 50000, rep: 5200, stone: 100, roomPrice: 110 },
  // v20：二周目起才能擴建的第六級（作者 2026-12-22 由三周目提早）；一樓擺不下的桌子放在二樓（畫面可以切換一樓／二樓）
  { name: '雲來仙樓', tables: [4, 2, 4, 4, 2, 4, 2, 4, 4, 4, 4, 4], menu: 9, rooms: 10, stoves: 3, plots: 8, cost: 150000, rep: 6900, stone: 100, roomPrice: 150, cycle: 2 },
];
// v16：店越大要的人手越多——staff：店裡（掌勺、跑堂、櫃檯、雜役）至少要幾個人；waiter／cleaner：這兩個職位最多幾人
Object.assign(INN_LEVELS[1], { staff: 3, waiter: 3, cleaner: 2 });
Object.assign(INN_LEVELS[2], { staff: 4, waiter: 3, cleaner: 2 });
Object.assign(INN_LEVELS[3], { staff: 5, waiter: 4, cleaner: 2 });
Object.assign(INN_LEVELS[4], { staff: 7, waiter: 5, cleaner: 3 });
Object.assign(INN_LEVELS[5], { staff: 9, waiter: 6, cleaner: 3 });
Object.assign(INN_LEVELS[6], { staff: 11, waiter: 7, cleaner: 4 });
const STAFF_JOBS = ['cook', 'waiter', 'desk', 'cleaner'];
const STAFF_SHORT = 0.07;   // 每少一個人，大家手腳慢 7%（最多慢 28%）
// 用石材增建客房（最多兩次）
const ROOM_BUILDS = [{ cost: 600, stone: 15, lv: 2 }, { cost: 1800, stone: 35, lv: 3 }];

// v245：後三階 1200／2500／5000 → 1500／4000／8000，跟著客棧評價的二星、三星、五星走（以前九月初就寫「天下第一」，年底卻只有兩顆星）
const REP_TITLES = [
  [0, '無名小店'], [180, '小有名氣'], [900, '鎮上名店'], [1500, '遠近馳名'], [4000, '名動一方'], [8000, '天下第一'],
];

// ---------------- 裝潢 ----------------
// lodgeSat：住客滿意度加成
// v166（作者 2026-12-20）：升級的錢調貴一點；客棧升到第六級，每一樣裝潢都可以再升一級（up 裡寫 inn: 6 的那一級，客棧六級才看得到、買得到）
//   洗碗台改成 +30%／+60%／+70%，第四級（客棧六級）才是 +100%
// v222（作者 2026-12-28「裝潢都讓他有點升級條件，不要一等就可以把所有升到最高級」）：up 裡的 lv 是客棧要幾級、rep 是要多少名聲才能升到那一級。
//   跟 inn 不同，還沒到也看得到，卡片上寫出還差什麼（DecorLv.lack）。原本就升上去的不降級
//   二級：盆景 2、紅燈籠 2；三級：盆景 3、洗碗台 2；四級：紅燈籠 3、表演台 1、2（2 要名聲）；五級：洗碗台 3、表演台 3；六級：每樣再一級
const DECORS = [
  { id: 'sign',     name: '新招牌',   cost: 300,   lv: 1, desc: '來客 +10%',            guests: 0.10,
    up: [{ inn: 6, cost: 3000, desc: '來客 +14%', guests: 0.14 }] },
  // v159（作者 2026-12-20）：盆景、紅燈籠、表演台可以升級，up 是第 2 級起每一級的總數
  { id: 'plant',    name: '盆景',     cost: 100,   lv: 1, desc: '滿意度 +1',            sat: 1,
    up: [{ lv: 2, cost: 120, desc: '滿意度 +1.5', sat: 1.5 }, { lv: 3, cost: 200, desc: '滿意度 +2', sat: 2 }, { inn: 6, cost: 800, desc: '滿意度 +3', sat: 3 }] },
  // v163（作者 2026-12-20）：洗碗台，洗碗越來越快（Dish163 讀 wash）
  { id: 'sink',     name: '洗碗台',   cost: 300,   lv: 1, desc: '洗碗速度 +30%',        wash: 0.3,
    up: [{ lv: 3, cost: 1200, desc: '洗碗速度 +60%', wash: 0.6 }, { lv: 5, cost: 3000, stone: 10, desc: '洗碗速度 +70%', wash: 0.7 }, { inn: 6, cost: 8000, stone: 20, desc: '洗碗速度 +100%', wash: 1.0 }] },
  // v245（作者 2027-01-01「出菜盤可以依照裝潢購買一起成長，最大 10 個」）：客棧二級起每一級可以多做一個出菜口
  // 2027-01-02（作者「增加經營挑戰性，否則 1～2 個廚師時 5 個基本上就用不完」）：本來 5～10 個，改成 3 個起、最多 8 個；總數看 DecorLv.plates
  { id: 'tray',     name: '出菜盤',   cost: 600,   lv: 2, desc: '出菜口 3 → 4 個',      plates: 1,
    up: [{ lv: 3, cost: 1500, desc: '出菜口 5 個', plates: 2 }, { lv: 4, cost: 4000, desc: '出菜口 6 個', plates: 3 }, { lv: 5, cost: 9000, desc: '出菜口 7 個', plates: 4 }, { inn: 6, cost: 18000, desc: '出菜口 8 個', plates: 5 }] },
  { id: 'lantern',  name: '紅燈籠',   cost: 150,   lv: 1, desc: '來客 +2%',             guests: 0.02,
    up: [{ lv: 2, cost: 250, desc: '來客 +4%，滿意度 +0.5', guests: 0.04, sat: 0.5 }, { lv: 4, cost: 400, desc: '來客 +5%，滿意度 +1', guests: 0.05, sat: 1 }, { inn: 6, cost: 1500, desc: '來客 +7%，滿意度 +1.5', guests: 0.07, sat: 1.5 }] },
  { id: 'stonelamp',name: '石燈籠',   cost: 300,   lv: 2, stone: 8,  desc: '住客滿意 +4',       lodgeSat: 4,
    up: [{ inn: 6, cost: 2000, stone: 12, desc: '住客滿意 +6', lodgeSat: 6 }] },
  { id: 'stonelion',name: '石獅子',   cost: 500,   lv: 2, stone: 12, desc: '來客 +8%',          guests: 0.08,
    up: [{ inn: 6, cost: 3000, stone: 16, desc: '來客 +11%', guests: 0.11 }] },
  { id: 'painting', name: '山水字畫', cost: 800,   lv: 2, desc: '滿意度 +3',            sat: 3,
    up: [{ inn: 6, cost: 4000, desc: '滿意度 +4', sat: 4 }] },
  { id: 'screen',   name: '花鳥屏風', cost: 1200,  lv: 2, desc: '滿意度 +3，有錢的客人多一些',  sat: 3, rich: 0.1,
    up: [{ inn: 6, cost: 5000, desc: '滿意度 +4，有錢的客人多一些', sat: 4, rich: 0.15 }] },
  { id: 'study',    name: '帳房書齋', cost: 1200,  lv: 2, desc: '經營經驗 +15%',        xp: 0.15,
    up: [{ inn: 6, cost: 5000, desc: '經營經驗 +22%', xp: 0.22 }] },
  { id: 'shrine',   name: '祖師爺神龕', cost: 4000, lv: 3, desc: '經營經驗 +20%，滿意度 +1', xp: 0.2, sat: 1,
    up: [{ inn: 6, cost: 12000, desc: '經營經驗 +28%，滿意度 +1.5', xp: 0.28, sat: 1.5 }] },
  { id: 'storyteller', name: '說書台', cost: 3000, lv: 3, desc: '客人耐心 +30%',        patience: 0.3,
    up: [{ inn: 6, cost: 10000, desc: '客人耐心 +42%', patience: 0.42 }] },
  { id: 'vip',      name: '雅座包廂', cost: 5000,  lv: 3, desc: '有錢的客人 +30%，投宿客 +20%，住客滿意 +4', rich: 0.3, lodge: 0.2, lodgeSat: 4,
    up: [{ inn: 6, cost: 16000, desc: '有錢的客人 +40%，投宿客 +28%，住客滿意 +6', rich: 0.4, lodge: 0.28, lodgeSat: 6 }] },
  { id: 'rockery',  name: '假山庭園', cost: 3000,  lv: 3, stone: 30, desc: '滿意度 +3，住客滿意 +5', sat: 3, lodgeSat: 5,
    up: [{ inn: 6, cost: 10000, stone: 40, desc: '滿意度 +4，住客滿意 +7', sat: 4, lodgeSat: 7 }] },
  { id: 'lift',     name: '拉繩吊籃', cost: 12000, lv: 4, stone: 20, desc: '二樓的菜和空盤用吊籃上下，跑堂可以在二樓待命',   // v35：原本升四級就有
    up: [{ inn: 6, cost: 24000, stone: 20, desc: '吊籃上下更快，一次多放兩道菜、兩疊空盤', fast: 1 }] },   // v166：Lift166（inn-06）讀 fast
  { id: 'stage',    name: '表演台',   cost: 6000,  lv: 4, stone: 6,  desc: '來客 +8%，滿意度 +1，表演更好看，可以排 2 個人表演', guests: 0.08, sat: 1, perf: 1.1,   // v159：原本的戲台
    up: [{ lv: 4, rep: 2600, cost: 9000, stone: 8, desc: '來客 +14%，滿意度 +1.5，表演更好看，同一座台子站得下 2 個人', guests: 0.14, sat: 1.5, perf: 1.18 },
         { lv: 5, cost: 12000, stone: 10, desc: '來客 +20%，滿意度 +2，表演更好看，可以排 3 個人表演', guests: 0.2, sat: 2, perf: 1.25 },
         { inn: 6, cost: 24000, stone: 15, desc: '來客 +26%，滿意度 +2.5，表演更好看，可以排 4 個人表演', guests: 0.26, sat: 2.5, perf: 1.32 }] },
  { id: 'hotspring',name: '後院溫泉', cost: 24000, lv: 4, stone: 40, desc: '房價 +50%，投宿客 +20%，住客滿意 +8', roomPrice: 0.5, lodge: 0.2, lodgeSat: 8,
    up: [{ inn: 6, cost: 48000, stone: 40, desc: '房價 +70%，投宿客 +28%，住客滿意 +11', roomPrice: 0.7, lodge: 0.28, lodgeSat: 11 }] },
  { id: 'goldsign', name: '金字招牌', cost: 50000, lv: 5, desc: '來客 +25%，滿意度 +5', guests: 0.25, sat: 5,
    up: [{ inn: 6, cost: 100000, desc: '來客 +32%，滿意度 +7', guests: 0.32, sat: 7 }] },
];
const DECOR = {};
DECORS.forEach(d => DECOR[d.id] = d);
// v159：裝潢等級。G.decor[id] 是 true（舊存檔或不能升級的）或 1、2、3…；舊存檔的 true 當成 v166 以前的最高級（當初付的是整個的錢）
// v166：寫 inn 的那一級要客棧到那個等級才看得到（top：目前客棧等級最多能升到第幾級）
const DecorLv = {
  max(id) { const d = DECOR[id]; return d ? 1 + (d.up ? d.up.length : 0) : 0; },
  old(id) { const d = DECOR[id]; return d ? 1 + (d.up ? d.up.filter(u => !u.inn).length : 0) : 0; },
  top(id) {
    const d = DECOR[id]; if (!d) return 0;
    const inn = typeof G !== 'undefined' && G ? G.innLevel || 1 : 1;
    let n = 1; for (const u of d.up || []) { if (u.inn && inn < u.inn) break; n++; }
    return n;
  },
  lvOf(v, id) { return v === true ? DecorLv.old(id) : Number.isFinite(v) && v > 0 ? Math.min(v, DecorLv.max(id)) : 0; },
  of(id) { return DecorLv.lvOf(G.decor && G.decor[id], id); },
  at(id, n) { const d = DECOR[id]; return !d || n <= 1 ? d : d.up[n - 2]; },
  cur(id) { const n = DecorLv.of(id); return n ? DecorLv.at(id, n) : null; },
  next(id) { const n = DecorLv.of(id); return n < DecorLv.top(id) ? DecorLv.at(id, n + 1) : null; },
  // v222：下一級還差什麼條件（還沒買的就看第一級）。回傳 [{ text 卡片上寫的, why 按鈕按下去說的 }]，空的就是可以買
  lack(id) {
    const d = DECOR[id], n = DecorLv.of(id), nx = n ? DecorLv.next(id) : d, out = [];
    if (!nx) return out;
    const lv = nx.inn || nx.lv || d.lv;
    if (G.innLevel < lv) out.push({ text: `客棧 Lv${lv}`, why: `客棧要先升到 Lv${lv}` });
    if (nx.rep && G.rep < nx.rep) out.push({ text: `名聲 ${U.n(nx.rep)}`, why: `名聲要到 ${U.n(nx.rep)}` });
    return out;
  },
  plates(decor) { const n = DecorLv.lvOf(decor && decor.tray, 'tray'); return 3 + (n ? DecorLv.at('tray', n).plates : 0); },   // 出菜口有幾個：沒做出菜盤是 3 個（營業和畫面都讀這裡）
  perf() { const d = DecorLv.cur('stage'); return (d && d.perf) || 1; },   // 表演台讓表演更好看的倍數
};

// ---------------- 職業道具 ----------------
// job：裝備在哪個職位；attr：該職位所有夥計的能力加成；treasure：只能從寶物、探索取得
const TOOLS = {
  // —— 掌勺 ——
  apron:      { name: '錦繡圍裙',   job: 'cook', price: 300,  attr: { cook: 5 }, desc: '廚藝 +50' },
  steelknife: { name: '精鋼菜刀',   job: 'cook', price: 400,  attr: { cook: 3 }, speed: 0.10, desc: '廚藝 +30、烹飪速度 +10%' },
  claypot:    { name: '紫砂燉盅',   job: 'cook', price: 500,  cat: { '湯羹': 0.3, '蒸燉': 0.2 }, desc: '湯羹時間 -30%、蒸燉時間 -20%' },
  jadeboard:  { name: '寒玉砧板',   job: 'cook', price: 600,  quality: 5, desc: '料理品質 +5' },
  jadesteamer:{ name: '青玉蒸籠',   job: 'cook', price: 700,  cat: { '點心': 0.35, '蒸燉': 0.15 }, desc: '點心時間 -35%、蒸燉時間 -15%' },
  ironknife:  { name: '玄鐵菜刀',   job: 'cook', price: 1500, attr: { cook: 6 }, speed: 0.20, desc: '廚藝 +60、烹飪速度 +20%' },
  firestove:  { name: '風火爐',     job: 'cook', price: 1600, speed: 0.15, cat: { '燒烤': 0.3 }, desc: '速度 +15%、燒烤時間 -30%' },
  purplewok:  { name: '紫金鍋',     job: 'cook', price: 1800, quality: 8, cat: { '炒菜': 0.2 }, desc: '品質 +8、炒菜時間 -20%' },
  spicebox:   { name: '百味調料盒', job: 'cook', price: 2000, tagBonus: 0.5, desc: '口味對味加成 +50%' },
  cooknote:   { name: '廚神筆記',   job: 'cook', price: 900,  xp: 0.25, attr: { cook: 2 }, desc: '廚藝 +20；掌勺的人經營經驗 +25%' },
  jadeslip:   { name: '傳功玉簡',   job: 'cook', price: 0, treasure: true, xp: 0.5, quality: 4, desc: '品質 +4；掌勺的人經營經驗 +50%' },
  ladle:      { name: '九轉玲瓏勺', job: 'cook', price: 9999, unique: true, attr: { cook: 10 }, quality: 15, speed: 0.15, desc: '廚藝 +100、品質 +15、速度 +15%' },
  meteorknife:{ name: '隕鐵菜刀',   job: 'cook', price: 0, unique: true, attr: { cook: 8 }, quality: 6, speed: 0.10, desc: '廚藝 +80、品質 +6、速度 +10%' },
  tiewok:     { name: '百煉鐵鍋',   job: 'cook', price: 0, unique: true, quality: 8, cat: { '炒菜': 0.25 }, desc: '品質 +8、炒菜時間 -25%' },
  firecore:   { name: '赤炎火心爐', job: 'cook', price: 0, unique: true, speed: 0.25, cat: { '燒烤': 0.3, '炒菜': 0.2 }, desc: '速度 +25%、燒烤時間 -30%、炒菜時間 -20%' },
  generalsaber:{ name: '將軍佩刀',  job: 'cook', price: 0, unique: true, attr: { cook: 12 }, speed: 0.20, quality: 5, desc: '廚藝 +120、速度 +20%、品質 +5' },
  // —— 跑堂 ——
  clothshoes: { name: '千層布鞋',   job: 'waiter', price: 200,  attr: { speed: 5 }, desc: '身法 +50' },
  towel:      { name: '雪白汗巾',   job: 'waiter', price: 300,  attr: { charm: 4 }, tip: 0.1, desc: '口才 +40、小費 +10%' },
  lacquertray:{ name: '漆木托盤',   job: 'waiter', price: 600,  carry: 1, desc: '一次多端 1 道菜' },
  windboots:  { name: '踏風靴',     job: 'waiter', price: 1300, attr: { speed: 10 }, desc: '身法 +100' },
  jadetray:   { name: '白玉托盤',   job: 'waiter', price: 1800, carry: 1, attr: { charm: 4 }, desc: '一次多端 1 道菜、口才 +40' },
  waiterverse:{ name: '跑堂口訣',   job: 'waiter', price: 600, xp: 0.25, attr: { speed: 2 }, desc: '身法 +20；跑堂的人經營經驗 +25%' },
  cloudboots: { name: '流雲履',     job: 'waiter', price: 0, treasure: true, attr: { speed: 15, str: 5 }, desc: '身法 +150、體魄 +50' },
  // —— 櫃檯 ——
  abacus:     { name: '紫檀算盤',   job: 'desk', price: 300,  attr: { charm: 4 }, roomPrice: 0.1, desc: '口才 +40、房價 +10%' },
  bell:       { name: '迎客銅鈴',   job: 'desk', price: 400,  patience: 0.2, desc: '排隊客人耐心 +20%' },
  guestbook:  { name: '燙金帳冊',   job: 'desk', price: 700,  lodge: 0.15, desc: '投宿客 +15%' },
  incense:    { name: '沉香爐',     job: 'desk', price: 1500, attr: { charm: 8 }, sat: 2, desc: '口才 +80、滿意度 +2' },
  jadeseal:   { name: '招財玉印',   job: 'desk', price: 2600, roomPrice: 0.25, tip: 0.1, desc: '房價 +25%、小費 +10%' },
  oldledger:  { name: '老掌櫃帳本', job: 'desk', price: 800,  xp: 0.3, attr: { charm: 2 }, desc: '口才 +20；顧櫃檯的人經營經驗 +30%' },
  foxbell:    { name: '青丘狐仙鈴', job: 'desk', price: 0, unique: true, attr: { charm: 15 }, lodge: 0.25, lodgeSat: 8, desc: '口才 +150、投宿客 +25%、住客滿意 +8' },
  jadefan:    { name: '玉骨摺扇',   job: 'desk', price: 0, treasure: true, attr: { charm: 12 }, lodgeSat: 5, desc: '口才 +120、住客滿意 +5' },
  // —— 雜役 ——
  broom:      { name: '竹掃帚',     job: 'cleaner', price: 150,  attr: { str: 5 }, desc: '體魄 +50' },
  rag:        { name: '細棉抹布',   job: 'cleaner', price: 250,  clean: 0.25, desc: '收桌速度 +25%' },
  bucket:     { name: '樟木水桶',   job: 'cleaner', price: 500,  attr: { str: 4 }, room: 0.3, desc: '體魄 +40、打掃客房速度 +30%' },
  duster:     { name: '雞毛撢子',   job: 'cleaner', price: 700,  sat: 2, lodgeSat: 2, desc: '滿意度 +2、住客滿意 +2' },
  pole:       { name: '勤勞扁擔',   job: 'cleaner', price: 500, xp: 0.3, attr: { str: 2 }, desc: '體魄 +20；做雜役的人經營經驗 +30%' },
  forgehammer: { name: '姜家祖傳鍛錘', job: 'cleaner', price: 0, unique: true, attr: { str: 10 }, room: 0.4, desc: '體魄 +100、打掃客房速度 +40%' },
  dustpearl:  { name: '避塵珠',     job: 'cleaner', price: 0, treasure: true, attr: { str: 8 }, clean: 0.5, room: 0.5, desc: '體魄 +80、收桌和打掃客房速度 +50%' },
  // —— 農活 ——
  hoe:        { name: '鐵鋤頭',     job: 'farm', price: 300,  grow: 0.2, desc: '作物成長 +20%' },
  scarecrow:  { name: '稻草人',     job: 'farm', price: 400,  yield: 1, desc: '收成 +1' },
  gourd:      { name: '竹水瓢',     job: 'farm', price: 500,  grow: 0.15, attr: { str: 3 }, desc: '作物成長 +15%、體魄 +30' },
  jadehoe:    { name: '青玉鋤',     job: 'farm', price: 2400, grow: 0.3, yield: 1, desc: '作物成長 +30%、收成 +1' },
  spiritsoil: { name: '息壤',       job: 'farm', price: 0, treasure: true, grow: 0.5, desc: '作物成長 +50%' },
};
const TOOL_JOBS = ['cook', 'waiter', 'desk', 'cleaner', 'farm'];
const TOOL_ICON = { cook: 'knife', waiter: 'shoe', desk: 'abacus', cleaner: 'broom', farm: 'hoe' };

// ---------------- 職位 ----------------
const JOBS = {
  cook:    { name: '掌勺', attr: 'cook',  stamina: 24, desc: '在灶台做菜' },
  waiter:  { name: '跑堂', attr: 'speed', stamina: 24, max: 3, desc: '上菜、收桌' },
  desk:    { name: '櫃檯', attr: 'charm', stamina: 14, max: 1, desc: '招呼排隊客人、辦理住宿' },
  cleaner: { name: '雜役', attr: 'str',   stamina: 18, max: 2, desc: '擦桌、洗碗、打掃客房' },   // v163：洗碗
  farm:    { name: '農活', attr: 'str',   stamina: 16, max: 2, desc: '照顧田園，作物長得更快' },
  rest:    { name: '休息', attr: null,    stamina: -40, desc: '恢復體力' },
};
const JOB_ORDER = ['cook', 'waiter', 'desk', 'cleaner', 'farm', 'rest'];

// ---------------- 角色外觀 ----------------
// style 可疊加：short long bun twinbuns ponytail topknot hat scholarcap bald foxears flower headband beard sprout
const LOOKS = {
  player: { skin: '#f6d3b3', hair: '#2b2230', style: ['topknot'], cloth: '#4a6a8a', clothS: '#38506a', accent: '#c8a050', pants: '#3a2a20' },
  lian:   { skin: '#f6d3b3', hair: '#3b2a22', style: ['bun', 'flower'], acc: '#f07080', cloth: '#e8dcc0', clothS: '#c8b898', accent: '#b84a3a', pants: '#6a4a3a' },
  qing:   { skin: '#f3cba8', hair: '#2b2230', style: ['ponytail', 'headband'], acc: '#2a8a7a', cloth: '#5aa08a', clothS: '#3a7a6a', accent: '#e0e0d0', pants: '#2a3a3a' },
  mo:     { skin: '#f6d3b3', hair: '#2b2230', style: ['scholarcap'], acc: '#3a3a50', cloth: '#e0e0d4', clothS: '#b0b0a8', accent: '#5a6a8a', pants: '#4a4a5a' },
  miao:   { skin: '#f8e0c0', hair: '#5aa040', style: ['twinbuns', 'sprout'], acc: '#3a8a2a', cloth: '#a8d070', clothS: '#7aa050', accent: '#f0a0b0', pants: '#5a7a3a' },
  shan:   { skin: '#d39a72', hair: '#3b2a22', style: ['headband', 'beard'], acc: '#8a2a2a', cloth: '#8a5a3a', clothS: '#6a4228', accent: '#c8a050', pants: '#3a2a20' },
  jiu:    { skin: '#f8e0d0', hair: '#f0eef8', style: ['long', 'foxears'], acc: '#f0eef8', cloth: '#c84a6a', clothS: '#a03a54', accent: '#f0c060', pants: '#7a2a3a' },
  tie:    { skin: '#f0c8a0', hair: '#5a2a1a', style: ['ponytail', 'headband'], acc: '#e06030', cloth: '#c86a3a', clothS: '#9a4a2a', accent: '#3a3a3a', pants: '#4a3a2a' },
  xuan:   { skin: '#f6d3b3', hair: '#2b2230', style: ['bun'], acc: '#2b2230', cloth: '#4a6ab0', clothS: '#34508a', accent: '#f0e070', pants: '#2a2a3a' },
  uncle:  { skin: '#efc39f', hair: '#c8c4bc', style: ['topknot', 'beard'], cloth: '#7a5a3a', clothS: '#5a4028', accent: '#3a2a20', pants: '#3a2a20' },
  judge:  { skin: '#efc39f', hair: '#e8e4dc', style: ['bald', 'beard'], cloth: '#b8322a', clothS: '#8a2420', accent: '#f0c060', pants: '#3a2a20' },
};

// ---------------- 夥計 ----------------
const COMPANIONS = {
  player: {
    name: '你', title: '少掌櫃', lv: 1, attr: { cook: 22, speed: 30, charm: 36, str: 30 }, salary: 0, likes: [], spec: { cu: ['家常'], cat: ['飯麵'] },
    bio: '雲來客棧的少掌櫃，叔父遠行前把整間客棧託付給你。',
  },
  lian: {
    name: '阿蓮', title: '廚娘', lv: 1, attr: { cook: 46, speed: 24, charm: 30, str: 24 }, salary: 60, likes: ['甜', '鮮'], spec: { cu: ['鼎嶽'], cat: ['湯羹'] },
    bio: '客棧的廚娘，出身沒落的御廚世家，刀工了得。平常說話細聲細氣的，可是一聊到做菜，就能從切蔥一路講到收汁，停都停不下來。',
    chat: ['今天的高湯熬了三個時辰，少掌櫃要不要先嚐一口？', '刀要快，心要靜。我爹以前都是這麼念我的。', '剛剛那桌客人把湯喝得一滴都不剩，阿蓮看了好高興喔。', '少掌櫃，桃花開的時候，我想試試做桃花糕。', '火候差一點點，味道就跑掉了喔。別催阿蓮嘛。'],
  },
  qing: {
    name: '蘇嵐', title: '劍修', lv: 4, attr: { cook: 12, speed: 48, charm: 30, str: 40 }, salary: 40, likes: ['辣', '香'], spec: { cu: ['烈陽'], cat: ['燒烤'] },
    bio: '青嵐劍派下山歷練的弟子，打破了雲伯的花瓶賠不起，只好留下來跑堂抵債。性子急、腳程快，最愛吃辣。',
    chat: ['跑堂也是修行！今天我又快了半步。', '今天的菜能不能再多放點辣？一點點就好！', '師父只教我怎麼把劍拿穩，又沒教過我怎麼端盤子！', '有人鬧事？在哪？交給我就對了！', '我欠的錢……到底還剩多少啊？'],
  },
  mo: {
    name: '白墨', title: '書生', lv: 1, attr: { cook: 14, speed: 24, charm: 50, str: 16 }, salary: 70, likes: ['清', '醇'], spec: { cu: ['雲澤'], cat: ['茶酒'] },
    bio: '考了好幾次都沒考上的書生，寫得一手好字，也打得一手好算盤。滿嘴之乎者也，心腸倒是很軟。',
    chat: ['孔夫子說「食不厭精」，飯菜就是要做得講究。在下來了客棧，才知道這句話有道理。', '今天的帳一文不差。在下又對了兩遍，還是一文不差。', '那位商人的茶錢……在下先替他記在帳上了。', '有一壺清茶、一本閒書，在下這輩子就很滿足了。', '掌櫃的，招牌上的字，要不要讓在下重寫？'],
  },
  miao: {
    name: '青苗', title: '草木精', lv: 11, attr: { cook: 20, speed: 32, charm: 40, str: 34 }, salary: 20, likes: ['甜', '清'], farmer: true, spec: { cu: ['蒼嶺'], cat: ['甜品'] },
    bio: '在後院老桃樹下化形的草木精靈，看起來像個孩子，其實已經三百歲了。種什麼就長什麼。',
    chat: ['青菜說今天的水很好喝喔！', '人類為什麼要圍著桌子吃飯呀？', '我在桃樹下睡了三百年，從來沒有這麼吵過。明天也會這麼吵嗎？', '辣椒好凶！它咬我舌頭！嗯，再給我一個。', '雨水是甜的，你知道嗎？'],
  },
  shan: {
    name: '鐵山', title: '退隱鏢師', lv: 6, attr: { cook: 30, speed: 20, charm: 20, str: 62 }, salary: 80, likes: ['醇', '香'], spec: { cu: ['沙海'], cat: ['蒸燉'] },
    bio: '走了半輩子鏢，金盆洗手以後想找個地方落腳。一身蠻力，擦起桌子卻連桌腳縫都不放過。',
    chat: ['當年走鏢的時候，一碗熱酒就能救一條命。', '桌子俺擦了三遍，連個指印都沒有！', '誰敢在這裡撒野？先問問俺這雙拳頭。', '小掌櫃，酒窖裡的米酒是不是又少了？……不是俺喝的。', '這裡的日子踏實。夜裡睡覺，刀不用再放在枕頭底下了。'],
  },
  jiu: {
    name: '胡九娘', title: '狐仙', lv: 37, attr: { cook: 40, speed: 40, charm: 72, str: 20 }, salary: 150, likes: ['甜', '補'], spec: { cu: ['仙膳'], cat: ['點心'] },
    bio: '來歷不明的美艷女子，自稱是下山遊玩的狐仙。哪裡熱鬧就往哪裡坐，酒錢一向記帳。',
    chat: ['仙山上只有雲霧，聞久了嘴巴都沒味道。哪像這裡，灶一開，滿街都是油香。', '小掌櫃，你皺眉頭的樣子，跟奴家以前認識的一個人好像。', '那桌客人？奴家只是對他笑了一下而已。', '五百年了，月亮還是那個月亮。', '給奴家一壺好酒，奴家替你招來一屋子的客人。'],
  },
  tie: {
    name: '姜鐵兒', title: '鑄劍少女', lv: 27, attr: { cook: 28, speed: 30, charm: 26, str: 58 }, salary: 50, likes: ['辣', '香'], spec: { cu: ['赤霞'], cat: ['炒菜'] },
    bio: '鑄劍世家的女兒，為了尋找傳說中的天外隕鐵獨自闖進礦坑，結果被困在地底。掄起大鐵錘來，比拿鍋鏟還順手。',
    chat: ['少掌櫃，這把菜刀我幫你重新開過鋒了！', '打鐵要看火色，炒菜也要看火色。不過炒菜比較容易燒焦就是了。', '天外隕鐵啊，等我找到了，一定要親手打一把神兵！', '這口鍋太薄了，改天我給你打一口新的！', '辣！再辣一點！流汗才痛快！'],
  },
  xuan: {
    name: '玄塵', title: '小道士', lv: 37, attr: { cook: 24, speed: 36, charm: 44, str: 30 }, salary: 40, likes: ['清', '補'], spec: { cu: ['蓬海'], cat: ['湯羹'] },
    bio: '從山上道觀偷溜下山捉妖的小道士，道行不深、膽子不小，在亂葬崗被屍群困了三天三夜。嘴饞，最怕師父的戒尺。',
    chat: ['師父說下山不可以貪口腹之慾。這碗湯……咳，湯應該不算吧？', '少掌櫃，你印堂發亮，近日必有好事！要不要算一卦？', '畫符最講究心靜。……誰在熬湯？', '那晚在亂葬崗，要不是你們，我就成了殭屍的宵夜了。', '今天的帳？我用卦算算……啊，算錯了。'],
  },
};
const COMPANION_ORDER = ['player', 'lian', 'qing', 'mo', 'miao', 'shan', 'jiu', 'tie', 'xuan'];

// ---------------- 客人類型 ----------------
const GUEST_TYPES = {
  farmer:   { name: '樵夫',   budget: [14, 30],  likes: ['香', '辣'], patience: 85, lodge: 0.0,  weight: 3,   minRep: 0, homes: { '家常': 6, '赤霞': 1, '蒼嶺': 1 },
              look: { hair: ['#2b2230', '#3b2a22'], style: [['hat'], ['short']], cloth: ['#8a7a5a', '#6a6a4a'], acc: '#c8a868' } },
  kid:      { name: '村童',   budget: [8, 20],   likes: ['甜'], patience: 50, lodge: 0.0,  weight: 1.2, minRep: 0, maxParty: 2, homes: { '家常': 1 },
              look: { hair: ['#2b2230'], style: [['twinbuns'], ['bun']], cloth: ['#e07050', '#5a90c0'], acc: '#2b2230' } },
  scholar:  { name: '書生',   budget: [18, 45],  likes: ['清', '甜'], patience: 70, lodge: 0.2,  weight: 2.5, minRep: 0, homes: { '雲澤': 2, '煙水': 2, '蒼嶺': 1, '蓬海': 1, '家常': 1 },
              look: { hair: ['#2b2230'], style: [['scholarcap'], ['topknot']], cloth: ['#d8d8cc', '#a8c0d0'], acc: '#3a3a50' } },
  wanderer: { name: '俠客',   budget: [30, 70],  likes: ['辣', '醇'], patience: 60, lodge: 0.35, weight: 2,   minRep: 0, homes: { '烈陽': 2, '赤霞': 2, '沙海': 2, '鼎嶽': 1 },
              look: { hair: ['#2b2230', '#5a3a28'], style: [['hat'], ['ponytail', 'headband']], cloth: ['#3a3a3a', '#5a3a3a', '#3a4a5a'], acc: '#b8a070' } },
  taoist:   { name: '道士',   budget: [30, 80],  likes: ['清', '補'], patience: 75, lodge: 0.3,  weight: 1.2, minRep: 100, homes: { '蒼嶺': 1, '雲澤': 1, '家常': 1, '仙膳': 1 },
              look: { hair: ['#2b2230', '#c8c4bc'], style: [['bun'], ['bun', 'beard']], cloth: ['#5a6aa0', '#e0d8c0'], acc: '#2b2230' } },
  merchant: { name: '商賈',   budget: [50, 130], likes: ['鮮', '醇'], patience: 45, lodge: 0.5,  weight: 1.5, minRep: 150, rich: true, homes: { '南溟': 2, '蓬海': 2, '煙水': 1, '雲澤': 1, '沙海': 1 },
              look: { hair: ['#2b2230'], style: [['scholarcap', 'beard'], ['topknot']], cloth: ['#a07a2a', '#7a3a2a'], acc: '#3a2a20' } },
  lady:     { name: '千金',   budget: [70, 180], likes: ['甜', '鮮'], patience: 40, lodge: 0.4,  weight: 1,   minRep: 400, rich: true, homes: { '煙水': 2, '雲澤': 2, '南溟': 1 },
              look: { hair: ['#2b2230', '#3b2a22'], style: [['long', 'flower'], ['bun', 'flower']], cloth: ['#e080a0', '#a080c0', '#f0c0c0'], acc: '#f0d060' } },
  official: { name: '官老爺', budget: [100, 250],likes: ['鮮', '補', '醇'], patience: 35, lodge: 0.6, weight: 0.6, minRep: 1000, rich: true, homes: { '鼎嶽': 3, '煙水': 2 },
              look: { hair: ['#2b2230'], style: [['scholarcap', 'beard']], cloth: ['#3a5a8a', '#8a2a2a'], acc: '#1a1a2a' } },
  traveler: { name: '旅人',   budget: [24, 64],  likes: ['香', '鮮'], patience: 65, lodge: 0.55, weight: 1.6, minRep: 30,
              look: { hair: ['#2b2230', '#3b2a22', '#5a3a28'], style: [['hat'], ['topknot'], ['short']], cloth: ['#6a5a7a', '#5a6a5a', '#8a6a4a'], acc: '#a08050' } },
  critic:   { name: '美食家', budget: [80, 200], likes: ['鮮', '香'], patience: 50, lodge: 0.2,  weight: 0.15, minRep: 150, critic: true,
              look: { hair: ['#9a9490'], style: [['topknot', 'beard']], cloth: ['#4a2a4a'], acc: '#2b2230' } },
  immortal: { name: '仙客',   budget: [200, 500],likes: ['補', '清'], patience: 60, lodge: 0.3,  weight: 0.15, minRep: 1500, immortal: true, homes: { '仙膳': 1 },
              look: { hair: ['#f0f0f8'], style: [['long'], ['bun', 'beard']], cloth: ['#e8f0ff'], acc: '#a0c0e0' } },
};
const SKIN_TONES = ['#f6d3b3', '#efc39f', '#e3b08a', '#d39a72'];

// ---------------- 田園作物 ----------------
// seasons: 可種植的季節索引
// v19：收成量提高；新增雪蓮、火鳳椒（要青苗）與迴光果（二周目，種子只從精英妖物身上掉，長得慢、收得少）
//   seedItem：種子不用買，要用 G.seeds 裡的種子；slow：農活加成只算一半；fixed：收成不吃體魄與道具加成
const CROPS = {
  veg:        { name: '青菜',   seed: 2,  days: 2,  yield: [6, 9], item: 'veg',        seasons: [0, 1, 2] },
  chili:      { name: '辣椒',   seed: 3,  days: 3,  yield: [6, 9], item: 'chili',      seasons: [1, 2] },
  mushroom:   { name: '香菇',   seed: 4,  days: 3,  yield: [5, 8], item: 'mushroom',   seasons: [0, 2, 3] },
  tea:        { name: '茶樹',   seed: 5,  days: 4,  yield: [5, 8], item: 'tea',        seasons: [0, 1] },
  peach:      { name: '桃樹',   seed: 8,  days: 5,  yield: [5, 8], item: 'peach',      seasons: [0, 1] },
  lingzhi:    { name: '靈芝',   seed: 45, days: 7,  yield: [2, 3], item: 'lingzhi',    seasons: [0, 1, 2, 3], needFarmer: true },
  osmanthus:  { name: '月桂',   seed: 40, days: 6,  yield: [2, 3], item: 'osmanthus',  seasons: [2], needFarmer: true },
  firepepper: { name: '火鳳椒', seed: 45, days: 6,  yield: [1, 2], item: 'firepepper', seasons: [1], needFarmer: true },
  lotus:      { name: '雪蓮',   seed: 50, days: 8,  yield: [1, 2], item: 'lotus',      seasons: [3], needFarmer: true },
  huiguang:   { name: '迴光果', seed: 0,  days: 16, yield: [1, 2], item: 'huiguang',   seasons: [0, 1, 2, 3], seedItem: 'huiguang', slow: true, fixed: true, ng: true },
};
// v19：自家種的食材收成後「新鮮」幾天：用到新鮮食材的菜售價 +25%、品質 +8，料理踢館每道 +12 分
const FARM = {
  freshDays: 5, freshPrice: 1.25, freshQ: 8, freshDuel: 12,
  seedName: { huiguang: '迴光果種子',
    // v136：野外撿得到的種子（只有長在野地的稀有作物才有）。種下去不用花錢，青苗、白芷的條件照舊
    lingzhi: '靈芝菌種', osmanthus: '月桂苗', firepepper: '火鳳椒種子', lotus: '雪蓮種子', ginseng: '人參種子',
    h_shouwu: '何首烏種子', h_tianma: '天麻種子', h_qiye: '七葉一枝花種子', h_changpu: '九節菖蒲種子' },
  // v136：哪裡撿得到野生種子（外出地點、祕境的 id）；outing 是外出回來時撿到一顆的機率，mob／elite 是祕境裡打倒妖物時
  wildAt: { mist: ['lingzhi', 'osmanthus', 'h_tianma'], fire: ['firepepper'], snow: ['lotus', 'h_tianma'], cave: ['lingzhi', 'osmanthus', 'lotus', 'h_qiye'],
    north: ['ginseng'], creek: ['h_changpu'], fox: ['lingzhi', 'h_qiye'], tomb: ['h_shouwu'], quarry: ['firepepper'], sword: ['lotus'] },
  wildChance: { outing: 0.25, mob: 0.04, elite: 0.2 },
  seedDrop: { elite: 0.25, jing: 0.35 },   // 二周目：精英妖物掉迴光果種子（鏡淵的精英機率較高）；頭目不掉
  eliteSpawn: { ng: 0.10, jing: 0.10 },    // v100：二周目以後 5% → 10%（鏡淵本來就是 10%）。二周目：祕境裡遇到的妖物有這個機率是「★精英」（一周目只有寶箱怪和劇情戰才有精英）
};

// ---------------- 外出探索 ----------------
// loot: [食材, 最少, 最多, 機率]
const LOCATIONS = [
  { id: 'bamboo', name: '後山竹林', days: 1, req: 0,  month: 1, desc: '就在鎮子後面，到處都是春筍和香菇。',
    loot: [['bamboo', 2, 4, 1], ['mushroom', 1, 3, 0.8], ['honey', 1, 1, 0.2]] },
  { id: 'creek',  name: '桃溪下游', days: 1, req: 0,  month: 1, desc: '溪水很清，魚和蝦都很肥。',
    loot: [['fish', 2, 4, 1], ['shrimp', 1, 3, 0.8], ['spring', 1, 1, 0.12]] },
  { id: 'mist',   name: '雲霧嶺',   days: 2, req: 35, month: 2, desc: '山上整年都是霧，傳說長著靈芝。',
    loot: [['lingzhi', 1, 2, 0.5], ['honey', 1, 2, 0.5], ['osmanthus', 1, 1, 0.25]], tools: ['steelknife', 'jadeboard', 'towel', 'bell'], toolChance: 0.18 },
  { id: 'fire',   name: '赤焰谷',   days: 3, req: 45, month: 4, desc: '谷裡熱得像火爐，只長得出辣椒和火鳳椒。',
    loot: [['firepepper', 1, 3, 0.65], ['chili', 3, 6, 1]], tools: ['firestove', 'ironknife', 'windboots'], toolChance: 0.18 },
  { id: 'snow',   name: '雪頂峰',   days: 3, req: 50, month: 7, desc: '山頂終年積雪，長著雪蓮，也有靈泉。',
    loot: [['lotus', 1, 2, 0.6], ['spring', 1, 2, 0.5]], tools: ['jadesteamer', 'purplewok', 'incense', 'dustpearl'], toolChance: 0.2 },
  { id: 'cave',   name: '仙人洞府', days: 4, req: 60, month: 1, repReq: 1400, desc: '以前仙人住過的地方，少見的食材很多，還可能撿到寶物。',
    loot: [['lingzhi', 1, 2, 0.6], ['lotus', 1, 2, 0.6], ['osmanthus', 1, 2, 0.6], ['spring', 1, 3, 0.7]], tools: ['spicebox', 'cloudboots', 'jadefan', 'spiritsoil'], toolChance: 0.3 },
];

// ---------------- 節慶 ----------------
const FESTIVALS = {
  '1-5':  { name: '元宵節',   mult: 1.6, likes: ['甜'] },
  '3-3':  { name: '上巳踏青', mult: 1.3, likes: ['清'] },
  '5-5':  { name: '端午節',   mult: 1.6, likes: ['香'] },
  '7-7':  { name: '七夕',     mult: 1.5, likes: ['甜'] },
  '8-10': { name: '中秋節',   mult: 1.8, likes: ['甜', '醇'] },
  '9-9':  { name: '重陽節',   mult: 1.4, likes: ['醇', '補'] },
  '12-8': { name: '臘八節',   mult: 1.4, likes: ['補'] },
};
const SEASON_LIKES = [['清'], ['清', '甜'], ['香'], ['補', '辣', '醇']];

const WEATHERS = {
  sunny:  { name: '晴', mult: 1.05, lodge: 0 },
  cloudy: { name: '陰', mult: 1.0,  lodge: 0 },
  rain:   { name: '雨', mult: 0.8,  lodge: 0.15 },
  snow:   { name: '雪', mult: 0.75, lodge: 0.2 },
};
const WEATHER_TABLE = [
  [['sunny', 50], ['cloudy', 30], ['rain', 20]],
  [['sunny', 55], ['cloudy', 15], ['rain', 30]],
  [['sunny', 60], ['cloudy', 30], ['rain', 10]],
  [['sunny', 40], ['cloudy', 30], ['snow', 30]],
];

// ---------------- 踢館挑戰者 ----------------
const CHALLENGERS = [
  { name: '王麻子', title: '路邊攤霸主', power: 44, look: { skin: '#e3b08a', hair: '#2b2230', style: ['headband'], acc: '#e0e0d0', cloth: '#8a7a5a', clothS: '#6a5a3a', accent: '#3a2a20', pants: '#3a2a20' },
    intro: '聽說這裡換了個毛頭小子當家？讓我王麻子來試試你們的斤兩！', winLine: '哼，算你們有兩下子。方子拿去，看不懂別來問我！', loseLine: '哈！回去再練個十年吧！',
    reward: { recipe: 'porkrice', money: 100, rep: 30 } },
  { name: '甜姑', title: '糖水鋪老闆娘', power: 58, look: { skin: '#f6d3b3', hair: '#5a3a28', style: ['bun', 'flower'], acc: '#f0a0c0', cloth: '#f0b0c0', clothS: '#d090a0', accent: '#ffffff', pants: '#a06070' },
    intro: '世上最好吃的就是甜的！你們的菜，甜得過我的糖水嗎？', winLine: '哎呀，輸了輸了！改天來喝糖水，算我的。', loseLine: '嘻嘻，下次多放點糖吧！',
    reward: { recipe: 'redbeansoup', money: 150, rep: 35 } },
  { name: '鐵鍋李', title: '煙水炒鍋王', power: 72, look: { skin: '#d39a72', hair: '#2b2230', style: ['short'], cloth: '#3a3a3a', clothS: '#2a2a2a', accent: '#c83a2a', pants: '#2a2a2a' },
    intro: '一口鐵鍋闖江湖，今天特地來討教！', winLine: '好火候！李某佩服。', loseLine: '鍋還沒燒透就下菜，哪來的鍋氣！',
    reward: { recipe: 'kungpao', money: 200, rep: 40, tool: 'steelknife' } },
  { name: '醉武公', title: '酒中老饕', power: 82, look: { skin: '#efc39f', hair: '#e8e4dc', style: ['bun', 'beard'], cloth: '#7a6a9a', clothS: '#5a4a7a', accent: '#c8a050', pants: '#3a2a3a' },
    intro: '嗝……天下的酒樓，老夫是一家一家喝過來的。今天輪到你們了。', winLine: '妙啊！為了這道菜，老夫得再乾一大碗！', loseLine: '平平無奇，平平無奇……嗝。',
    reward: { recipe: 'nuerhong', money: 250, rep: 45 } },
  { name: '辣妹子', title: '炎嶺火鍋傳人', power: 92, look: { skin: '#f3cba8', hair: '#2b2230', style: ['twinbuns'], cloth: '#c83a2a', clothS: '#a02a1a', accent: '#f0c060', pants: '#3a2a20' },
    intro: '不辣不歡！你們敢跟我比辣嗎？', winLine: '夠勁！姑奶奶服了！', loseLine: '這也叫辣？回去多吃兩年辣椒吧！',
    reward: { recipe: 'boiledfish', money: 300, rep: 50 } },
  { name: '慧明禪師', title: '素齋大師', power: 98, look: { skin: '#efc39f', hair: '#efc39f', style: ['bald'], cloth: '#d8a040', clothS: '#b88030', accent: '#8a2a2a', pants: '#5a3a20' },
    intro: '阿彌陀佛。貧僧聽說施主的廚藝很好，特地來切磋。', winLine: '善哉。施主做菜用心，貧僧吃得出來。', loseLine: '施主今天心浮氣躁，貧僧從菜裡就嚐得出來。',
    reward: { recipe: 'bamboosoup', money: 300, rep: 55, tool: 'jadeboard' } },
  { name: '海老大', title: '東海船家', power: 112, look: { skin: '#d39a72', hair: '#3b2a22', style: ['headband', 'beard'], acc: '#3a6aa0', cloth: '#3a6aa0', clothS: '#2a4a80', accent: '#f0f0f0', pants: '#2a3a5a' },
    intro: '哈哈哈！海裡的鮮，你們山裡人懂嗎？', winLine: '好！這鮮味連東海都比不上！', loseLine: '鮮味不夠，回家多吃點魚吧！',
    reward: { recipe: 'teashrimp', money: 400, rep: 60 } },
  { name: '御膳房總管', title: '宮廷御廚', power: 118, look: { skin: '#f6d3b3', hair: '#9a9490', style: ['scholarcap'], acc: '#8a2a2a', cloth: '#d0a030', clothS: '#a88020', accent: '#8a2a2a', pants: '#5a3a20' },
    intro: '咱家奉命微服尋訪民間名廚，你們可別讓咱家失望。', winLine: '民間居然有這種手藝……咱家記下了。', loseLine: '粗茶淡飯，上不了檯面。',
    reward: { recipe: 'eightsoup', money: 500, rep: 70, tool: 'purplewok' } },
  { name: '月下狐娘', title: '妖市名廚', power: 132, look: { skin: '#f8e0d0', hair: '#e0a040', style: ['long', 'foxears'], acc: '#e0a040', cloth: '#5a3a8a', clothS: '#3a2a6a', accent: '#f0c060', pants: '#3a2a4a' },
    intro: '人間的廚子？呵呵，讓妖市的手藝給你們開開眼。', winLine: '人類……真有意思。', loseLine: '果然，人類的舌頭太遲鈍了。',
    reward: { recipe: 'osmcake', money: 500, rep: 80 } },
  { name: '血手廚魔', title: '魔教御廚', power: 142, look: { skin: '#e8d0c8', hair: '#8a1a1a', style: ['long', 'headband'], acc: '#1a1a1a', cloth: '#2a1a2a', clothS: '#1a0a1a', accent: '#c82a2a', pants: '#1a1a1a' },
    intro: '本座的菜，吃過的人都說好。因為說不好的都回不去了。', winLine: '……本座竟會輸？有趣，有趣！', loseLine: '螻蟻終究是螻蟻。',
    reward: { recipe: 'phoenixshrimp', money: 700, rep: 90, tool: 'firestove' } },
  { name: '天廚子', title: '天下第二名廚', power: 135, look: { skin: '#efc39f', hair: '#2b2230', style: ['topknot'], cloth: '#f0f0f0', clothS: '#c8c8c8', accent: '#3a3a3a', pants: '#3a3a3a' },
    intro: '天下第一名廚的位子，空著沒人坐。今天我來看看，你們坐不坐得住。', winLine: '後生可畏。天下第一那把椅子，你們摸到椅背了。', loseLine: '還差得遠。',
    reward: { recipe: 'lotussoup', money: 900, rep: 110, tool: 'spicebox' } },
  { name: '雲中食仙', title: '傳說中的食仙', power: 150, look: { skin: '#f8f0e8', hair: '#f0f0f8', style: ['long', 'beard'], cloth: '#e8f0ff', clothS: '#b8c8e0', accent: '#a0c0e0', pants: '#8a9ab0' },
    intro: '一年前有人託我來看看這間客棧。你們這一年學了些什麼，端上來讓我嚐嚐。', winLine: '好！好！好一個「客似雲來」！', loseLine: '火候還欠一點。心意嘛，我嚐到了。',
    reward: { recipe: 'cloudfeast', money: 1500, rep: 200, tool: 'ladle' } },
];

// ---------------- 營業中隨機事件 ----------------
// 回傳 { title, text, who, choices:[{text, req?, fn}] }，fn 回傳結果文字
const BUSINESS_EVENTS = [
  {
    id: 'drunk', weight: 3,
    make: (ctx) => ({
      title: '醉漢鬧事', who: null,
      text: '一個醉醺醺的大漢把桌子拍得碗碟亂跳，扯著嗓子罵人。鄰桌的客人端起碗，往牆邊挪。',
      choices: [
        { text: '請力氣大的夥計「請」他出去', req: () => ctx.bestFloor('str') >= 45, reqText: '需要在場夥計體魄 ≥ 450',
          fn: () => { const w = ctx.bestFloorWorker('str'); ctx.rep(4); return `${w}拎起醉漢的後領，客客氣氣地說了聲「慢走」，就把人「送」出了門。客人們拍桌叫好！（名聲 +4）`; } },
        { text: '送上一碗醒酒湯（-15 文）', fn: () => { ctx.money(-15); return '醉漢咕嚕咕嚕把湯喝完，本來還想再罵，罵到一半就趴在桌上打起呼來。'; } },
        { text: '不理他', fn: () => { ctx.allSat(-10); return '醉漢罵了快一炷香，才搖搖晃晃地走了出去。客人都低著頭扒飯，吃得很掃興。（在座客人滿意度 -10）'; } },
      ],
    }),
  },
  {
    id: 'peddler', weight: 2,
    make: (ctx) => {
      const rares = ['honey', 'lingzhi', 'lotus', 'osmanthus', 'firepepper', 'spring'];
      const id = rares[Math.floor(Math.random() * rares.length)];
      const n = 2, cost = Math.round(INGREDIENTS[id].price * 1.1) * n;
      return {
        title: '行腳商人', text: `一位行腳商人抖掉一身塵土，掀開包袱：「掌櫃的，上好的${INGREDIENTS[id].name}，兩份只要 ${U.n(cost)} 文！」`,
        choices: [
          { text: `買下（-${U.n(cost)} 文）`, req: () => ctx.G.money >= cost, reqText: '銀兩不足',
            fn: () => { ctx.money(-cost); ctx.G.stock[id] = (ctx.G.stock[id] || 0) + n; return `買到了 ${INGREDIENTS[id].name} ×${n}。`; } },
          { text: '婉拒', fn: () => '商人把包袱重新綁好，往下一家去了。' },
        ],
      };
    },
  },
  {
    id: 'storyteller', weight: 2,
    make: (ctx) => ({
      title: '說書先生', text: '一位說書先生走進門來，手裡拿著一塊醒木：「掌櫃的，讓老朽在這裡說一段書，怎麼樣？只收三十文茶錢，保證客人聽得捨不得走。」',
      choices: [
        { text: '請他說書（-30 文）', req: () => ctx.G.money >= 30, reqText: '銀兩不足',
          fn: () => { ctx.money(-30); ctx.boost(); return '醒木一拍，滿堂喝彩！連路過的人都擠在門邊聽。今天接下來的客人會更多，也會更有耐心。'; } },
        { text: '小店地方小，下次吧', fn: () => '說書先生拱拱手，收起醒木走了。' },
      ],
    }),
  },
  {
    id: 'special', weight: 2, cond: () => Object.keys(G.recipes).length > G.menu.length + 1,   // v245：會做的幾乎都在菜單上的頭幾天不出現
    make: (ctx) => {
      const tag = TAGS[Math.floor(Math.random() * TAGS.length)];
      const r = ctx.findCookable(tag);
      return {
        title: '特別點單', text: `一位客人把菜單翻過來又翻過去，朝你招手：「有沒有什麼${tag}味的菜？這上面的我都吃膩了。」`,
        choices: [
          { text: r ? `破例做一道「${r.name}」` : '破例做一道（沒有合適的菜或食材）', req: () => !!r, reqText: `需要會做、有食材、菜單上沒有的「${tag}」味菜`,
            fn: () => { ctx.consume(r); ctx.rep(6); ctx.money(r.price); return `客人連盤底的湯汁都拿去拌飯了：「特地為我做的，果然不一樣！」（+${U.n(r.price)} 文，名聲 +6）`; } },
          { text: '抱歉，只供應菜單上的菜', fn: () => { ctx.rep(-1); return '客人「喔」了一聲，把菜單蓋在桌上，看起來有點失望。（名聲 -1）'; } },
        ],
      };
    },
  },
  {
    id: 'cat', weight: 1.5,
    cond: () => State.free('fish') + State.free('pork') + State.free('chicken') > 0,
    make: (ctx) => ({
      title: '野貓偷食', text: '一隻花貓竄進廚房，叼起一塊肉就往外跑！',
      choices: [
        { text: '派腳程快的夥計去追', req: () => ctx.bestFloor('speed') >= 42, reqText: '需要在場夥計身法 ≥ 420',
          fn: () => { const w = ctx.bestFloorWorker('speed'); return `${w}一個箭步追了出去，從貓嘴裡把肉搶了回來，順手在貓頭上揉了一把。`; } },
        { text: '算了，隨牠去吧', fn: () => { const lost = ctx.loseMeat(); return `被叼走了 ${lost}。`; } },
      ],
    }),
  },
  {
    id: 'critic', weight: 1, cond: (ctx) => ctx.G.rep >= 100,
    make: (ctx) => ({
      title: '神祕客人', text: State.available('lian') ? '阿蓮壓低聲音：「少掌櫃，聽說今天有位美食家在鎮上試菜，誰也不知道長什麼樣子……說不定會來我們店裡喔。」'
        : '鄰桌的大叔湊過來小聲說：「掌櫃的，聽說今天有位美食家到處試菜，沒人認得他。說不定就坐到你們店裡來了。」',
      choices: [{ text: '大家打起精神！', fn: () => { ctx.spawnCritic(); return '美食家說的一句話，全鎮的人都會聽。人要是真的來了，可要好好招待。'; } }],
    }),
  },
  {
    id: 'brawl', weight: 1.5,
    make: (ctx) => ({
      title: '江湖恩怨', text: '兩名俠客一言不合，拔劍就要在店裡動手！',
      choices: [
        { text: '上前好言勸解', req: () => ctx.bestFloor('charm') >= 45, reqText: '需要在場夥計口才 ≥ 450',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.rep(5); return `${w}勸了幾句，兩個人就先後把劍收了起來。沒過多久，他們已經坐在同一桌喝酒了。（名聲 +5）`; } },
        { text: '以武服人', req: () => ctx.bestFloor('str') >= 55, reqText: '需要在場夥計體魄 ≥ 550',
          fn: () => { const w = ctx.bestFloorWorker('str'); ctx.rep(3); return `${w}空手把兩把劍都奪了下來，放在桌上。全店的客人都看得目瞪口呆。（名聲 +3）`; } },
        { text: '躲到櫃檯後面', fn: () => { ctx.rep(-4); ctx.dirtyAll(); return '等你從櫃檯後面探出頭來，桌子已經翻了好幾張，那兩個人也走了……（名聲 -4，桌子全髒了）'; } },
      ],
    }),
  },
  {
    id: 'regular', weight: 1.5, cond: (ctx) => ctx.G.rep >= 50,
    make: (ctx) => ({
      title: '熟客捧場', text: '隔壁布莊的劉掌櫃帶著一群朋友來捧場：「這家我常來，菜好，人也好！都坐，都坐！」',
      choices: [{ text: '多謝捧場！', fn: () => { ctx.rep(3); ctx.spawnParty(3); return '劉掌櫃逢人就誇，連店裡的筷子都誇到了。（名聲 +3）'; } }],
    }),
  },
  {
    id: 'thief', weight: 1,
    make: (ctx) => ({
      title: '可疑人影', text: '有個賊眉鼠眼的傢伙在櫃檯附近晃來晃去，眼睛一直往錢匣那邊看。',
      choices: [
        { text: '讓夥計盯緊他', req: () => ctx.bestFloor('speed') >= 50 || ctx.hasDesk(), reqText: '需要櫃檯有人，或在場夥計身法 ≥ 500',
          fn: () => '那個人左閃右躲，可是站到哪裡都有人盯著，只好摸摸鼻子走了。' },
        { text: '應該是我多心了', fn: () => { const n = Math.min(ctx.G.money, Math.round(ctx.G.money * 0.05) + 10); ctx.money(-n); return `打烊時發現錢匣少了 ${U.n(n)} 文……`; } },
      ],
    }),
  },
];

// ---------------- 劇情事件 ----------------
// 對話格式： [說話者id, 文字]；說話者可為 companion id、'uncle'、'narr'（旁白）、或 {name, look}
const STORY = {
  prologue: [
    ['narr', '桃溪鎮口有間老客棧，叫「雲來客棧」。你在這裡長大。'],
    ['uncle', '{P}，叔父臨時要出一趟遠門。'],
    ['player', '啥？出遠門？去哪兒？'],
    ['uncle', '這事一時半會兒說不清。叔父得去找一位故人，順道了結一樁二十年前的舊事。這一走嘛，少說也要一年。'],
    ['uncle', '我不在，雲來客棧就交給你顧著了。這一年裡，你要是能讓客棧名揚四方——'],
    ['uncle', '等我回來，這塊招牌就是你的。'],
    ['uncle', '灶上有阿蓮替你掌勺，櫃子裡還壓著五百文錢，你省著點花。'],
    ['uncle', '我每四個月會寄一封信回來報平安，別瞎操心。有什麼事，信裡再說。'],
    ['player', '等等，那位故人到底是誰？話別說一半啊！'],
    ['narr', '叔父背起行囊，頭也不回地走了。老客棧冷冷清清的，剩下你、幾張空桌子和一塊寫著「客似雲來」的舊匾額。'],
    // v171（2026-12-21 作者：叔父說完話以後，阿蓮和蘇嵐一起從二樓走下來，走到雲生旁邊說話）：
    //   以前阿蓮一開始就在旁邊、蘇嵐從門口進來；演出在 ui-06 的 PLAY140（when：樓上就傳來「匡啷」一聲）
    //   story-07 的 v52return（阿蓮、蘇嵐這一輪隔天早上才上門）從「樓上就傳來」這一句切掉
    ['narr', '叔父前腳才出門，樓上就傳來「匡啷」一聲，接著是一陣吵嚷。'],
    ['narr', '阿蓮拉著一個背著劍的{姑娘|少年}，從樓上走了下來。'],
    ['narr', '櫃檯上鋪了一塊布，布上是碎成好幾片的青花瓶。那{姑娘|少年}把懷裡和袖子都掏了一遍，只掏出一小把銅錢。'],
    ['qing', '什麼？三百文？我……我身上只有三十文錢！'],
    ['lian', '少掌櫃，這位{姑娘|公子}剛剛在樓上……把雲伯最寶貝的花瓶打碎了。聽說那個值三百文錢呢。'],
    ['qing', '我叫蘇嵐，是青嵐劍派下山歷練的弟子！這錢我一定會還的！'],
    ['qing', '要、要不這樣，我留下來幹活抵債！我跑得可快了！'],
    ['player', '行吧，眼下正好缺個夥計。{妳|你}先留下來跑堂，樓上的東西別再碰了。'],
    ['lian', '雲伯不在，灶上還有阿蓮呢。少掌櫃，別擔心喔。'],
    ['narr', '你招的第一位夥計，就這樣上了工。工錢還沒領，先欠著一筆帳。'],
  ],
  tutorial: [
    ['narr', '【經營】每天早上，先挑好今天要賣的菜色，再買食材、排夥計。'],
    ['narr', '準備好了就點「開門營業」，等客人上門。做菜、上菜、收桌，夥計們自己會忙。遇到突發狀況的時候，才需要你這個掌櫃出面。'],
    ['narr', '客人吃得滿意，名聲就會上升；吃得不滿意，名聲就會下降。'],
    ['narr', '還剩一百二十天。到了十二月初十，叔父就會回來。'],
    ['narr', '這一年就看你的了！'],
  ],
  join_mo: [
    ['narr', '二月初一。一個面黃肌瘦的書生倒在客棧門口。'],
    ['mo', '在、在下白墨……三天沒吃東西了……'],
    ['lian', '快，先喝碗熱湯！'],
    ['mo', '……活過來了。大恩不言謝！在下身無長物，只會讀書寫字、打打算盤。'],
    ['mo', '要是掌櫃不嫌棄，在下願意留下來管帳，月俸給多少都行！'],
    ['narr', '白墨加入了！'],
  ],
  join_miao: [
    ['narr', '三月初一。春雨過後，後院那棵老桃樹下，冒出了一個綠油油的小傢伙。'],
    ['miao', '哈啊——睡得好飽。是你們在樹下種菜的吧？好香喔。'],
    ['player', '你、你是……？'],
    ['miao', '我是青苗！在這棵桃樹下睡了三百年，被你們吵醒的！你們在玩什麼？我也要！'],
    ['miao', '種菜交給我吧！我種什麼都長得很快喔。'],
    ['narr', '青苗加入了！'],
  ],
  join_shan: [
    ['narr', '一個漢子推門進來，肩膀把門框塞得滿滿的。他往櫃檯上放了一把舊刀。'],
    ['shan', '俺叫鐵山，以前是走鏢的，如今金盆洗手了。'],
    ['shan', '聽說雲來客棧最近名聲不錯，缺不缺個幹粗活的？俺力氣大，不怕累。'],
    ['narr', '鐵山加入了！'],
  ],
  join_jiu: [
    ['narr', '入夜以後，一陣香風吹了進來，燭火跟著矮了一下。一位美艷的女子靠在門邊，身後有一條白色的尾巴一閃就不見了。'],
    ['jiu', '呵呵，這就是最近名聲很響的雲來客棧？隔著一條街，奴家就聽見裡面在吵了。'],
    ['jiu', '奴家胡九娘，山上下來遊玩的……狐仙。小掌櫃，收留奴家一陣子怎麼樣？'],
    ['jiu', '放心，不白吃你的，也不白住。招呼客人嘛，奴家比你在行。'],
    ['narr', '胡九娘加入了！'],
  ],
  letter1: [
    ['narr', '四月初一，叔父捎來了一封信。'],
    ['uncle', '「{P}，見字如面。叔父一路往西走，在不少酒樓吃過飯，貴的很多，好吃的沒幾家。」'],
    ['uncle', '「聽說客棧現在的名聲是『{REP}』，{COMMENT}」'],
    ['uncle', '「照顧好阿蓮他們。叔父一切安好，勿念。」'],
  ],
  letter2: [
    ['narr', '八月初一，叔父又捎來一封信。'],
    ['uncle', '「{P}，我要找的人見到了。舊事嘛，也了結了大半。」'],
    ['uncle', '「客棧名聲「{REP}」，{COMMENT}」'],
    ['uncle', '「年底我就回去。我託了食仙老友，十二月替我來嚐嚐你的手藝。他自己不方便下山，說會派個人來。好好準備，別給我丟臉。」'],
  ],
  finalDuel: [
    ['narr', '十二月初九，一位白衣老者踩著雪走來。衣角讓風掀著，鞋面上一片雪也沒沾。'],
  ],
};

// 好感事件：每位夥計 30 / 60 / 90
// 蘇嵐羈絆二的後半段（作者 2026-12-22）：師兄什麼都沒說，當晚在後院教了一套劍法就走，蘇嵐因此學會流雲劍式。隔天早上的桂花糖在 story-11 的 v185
const QING_BROTHER_NIGHT = [
  ['narr', '師兄看著{她|他}，沒有再勸。一碗茶喝到見底，他才站起來，自己往後院走去。'],
  ['qing', '師兄？{你}要去哪裡？'],
  ['narr', '後院裡，師兄拔出劍，把一套劍法從頭到尾練了一遍，每一招都故意放得很慢。劍走得很輕，劍尖掃過的地方，地上的{季:花瓣|葉子|落葉|雪}也跟著動了一下。'],
  ['narr', '練完一遍，他把劍收回鞘裡，退到旁邊，把院子中間讓了出來。'],
  ['qing', '……{你}要教我？'],
  ['narr', '師兄沒有回答，只是看著{她|他}。蘇嵐拔出劍，照著練了一遍。只要有哪裡練錯，師兄的劍鞘就會伸過來，在{她|他}的手腕上輕輕撥一下。'],
  ['narr', '兩個人都不開口，就這樣練了一遍又一遍，月亮從牆的東邊走到了西邊。'],
  ['narr', '最後一遍，蘇嵐一劍掃過去，滿院子的{季:花瓣|葉子|落葉|雪}都跟著飄了起來。'],
  ['narr', '劍停住了，{季:花瓣|葉子|落葉|雪}還在半空中轉。有一些落在師兄的肩膀上，他沒有去拍。'],
  ['narr', '師兄點了點頭。'],
  ['qing', '成了！{P}，你看到了嗎？我再練一遍給你看！'],
  ['player', '看到了。連牆邊那口水缸都差點被{妳|你}掀翻。'],
  ['narr', '等{她|他}練完回過頭，後門開著，師兄已經走了。'],
  ['qing', '……連再見都不說一聲。'],
  ['qing', '這套叫「流雲劍式」，是師兄最拿手的劍法。以前我一直求他教我，他每次都說還不到時候。'],
  ['player', '那現在是到時候了。'],
  ['qing', '……嗯。'],
];

const BOND_EVENTS = {
  lian: [
    { lines: [['narr', '晚市剛收，廚房裡還留著一盞油燈。阿蓮站在砧板前，正把一塊嫩豆腐片成細絲，專心得連氣都不敢喘。'],
      ['lian', '啊，少掌櫃……阿蓮吵到你休息了嗎？灶台還沒擦，我等一下就擦乾淨。'],
      ['lian', '我想趁手還熱著，多練兩刀。……我家以前是做御膳的。後來爺爺承辦的一桌壽宴出了事，一大家子……就這樣散了。'],
      ['lian', '那時候我就想好了，總有一天，要把家裡的拿手菜再端回桌上，讓大家嚐嚐看。'],
      ['player', '那就從雲來客棧這口灶開始。妳明天想先端哪一道？'],
      ['lian', '嗯！阿蓮今晚就好好想一想，明天早點起來做給大家吃！'],], reward: { attr: ['cook', 3] } },
    { lines: [['lian', '少掌櫃，這是我家傳下來的食譜。因為被火燒過，就只剩下這半本了。'],
      ['lian', '我照著剩下的那幾頁，試著做了一道「百花豆腐」。你……要不要嚐嚐看？'],
      ['narr', '豆腐一放進嘴裡就化開了，蝦仁很鮮甜，還帶著一股蛋香。等你停下筷子的時候，盤子已經空了大半。'],
      ['player', '好吃。燒掉的那半本，我們一道一道慢慢試，總有一天能全部試回來。'],
      ['lian', '爺爺……您的菜又有人愛吃了喔。'],
      // v159：殘譜為什麼能當證據，在這裡先交代（林家沉冤・證據一）
      ['narr', '阿蓮把食譜翻到中間一頁。紙邊燒得焦黑，不過字還看得清楚，上面是那年壽宴的菜單。最後一道湯的旁邊，有爺爺親手寫的用料。'],
      ['lian', '當年出事的，就是這一碗湯。官府說湯裡有毒，可是少掌櫃你看，爺爺用的是老母雞、紅棗、黨參和枸杞，全是溫補的東西，沒有一樣會害人。'],
      ['lian', '阿蓮從小看爺爺做菜，他連薑片放幾片都要寫下來。那碗湯裡要是多了別的東西，一定不是爺爺放的。'],
      ['player', '這一頁妳要收好。哪天要替妳爺爺討公道，它說不定用得上。'],
      ['lian', '嗯，阿蓮會把它夾在最裡面。'],], reward: { recipe: 'hundredtofu', attr: ['cook', 3], spec: '煙水' } },
    { lines: [['lian', '少掌櫃，你吃飯有個習慣喔。最喜歡的那道菜，你都會留到最後才動筷子。'],
      ['lian', '所以阿蓮每天收碗的時候，都會先看你最後吃的是哪一盤。'],
      ['lian', '……今天的，阿蓮記住了。明天那一盤，阿蓮做兩份給你。'],], reward: { attr: ['cook', 8] } },
  ],
  qing: [
    { lines: [['narr', '夜裡，屋頂上傳來揮劍的聲音。你爬上去一看，原來是蘇嵐在練劍。'],
      ['qing', '{P}？你也還沒睡？'],
      ['qing', '那個……我跟你說實話好了。什麼下山歷練，都是騙人的啦。我是比武輸了，覺得沒臉待在山上，才跑下來的。'],
      ['qing', '結果沒想到，跑堂比練劍還難！腳步要快，手要穩，還要記住哪一桌點了什麼。'],
      ['qing', '可是你看我剛才那一劍，是不是比以前快？……快一點點也算變強嘛！'], ['player', '有，真的快了。這陣子{妳|你}端著盤子跑來跑去，都沒有白跑。'],], reward: { attr: ['speed', 3] } },
    { lines: [['narr', '一名青衣劍客找上門來，對你拱了拱手。他是蘇嵐的師兄，來帶{她|他}回山的。'],
      ['qing', '師兄，我現在還不能走。我……我欠客棧的債，還沒有還完。'],
      ['player', '{妳|你}那筆債，不是早就還清了嗎？'],
      ['qing', '你、{P}！你怎麼當著師兄的面說出來！'],
      ['qing', '好啦！我就是喜歡這裡，不想走，行了吧！'],
      ...QING_BROTHER_NIGHT,], reward: { attr: ['speed', 5], spec: '赤霞', flag: 'qingBro' },
      // 第二輪起蘇嵐是自己上門的，沒有打破花瓶，也沒有欠債
      alt: [{ when: () => R52Alt.early('qing'), lines: [['narr', '一名青衣劍客找上門來，對你拱了拱手。他是蘇嵐的師兄，來帶{她|他}回山的。'],
        ['qing', '師兄，我現在還不能走。我……我只是路過，口渴了進來喝茶，茶還沒喝完。'],
        ['player', '{妳|你}那碗茶，從一月喝到現在了。'],
        ['qing', '你、{P}！你怎麼當著師兄的面說出來！'],
        ['qing', '好啦！我就是喜歡這裡，不想走，行了吧！'],
        ...QING_BROTHER_NIGHT] }] },
    { lines: [['qing', '{P}，你先去睡。今晚的門我來守。'],
      ['narr', '打烊以後，蘇嵐搬了張板凳坐在大門裡面，把劍橫放在膝蓋上。白天有幾個醉漢來鬧事，{她|他}怕他們半夜又摸回來。'],
      ['qing', '師父說，劍修要先想清楚自己想守護什麼，劍才會穩。我以前聽了就忘。現在我知道了，我要守護的就是這間客棧。'],
      ['qing', '以後誰敢來踢館，都得先過我這一關！'],
      ['narr', '那一夜沒有人來。天剛亮，{她|他}抱著劍靠在門板上睡著了。你替{她|他}蓋了一條毯子。'],], reward: { attr: ['str', 5], rep: 50 } },
  ],
  mo: [
    { lines: [['narr', '白墨提著毛筆，把今天的菜單重新寫了一遍。寫到最後，有個字歪了一點點，{她|他}乾脆把整張換掉，再從頭寫起。'],
      ['mo', '菜做得好，菜名也得寫得好看。客人都是先看到字，才動筷子的。字要是寫得醜，菜還沒端上來，味道就先淡了三分。'],
      ['mo', '別的本事在下不敢誇口，不過這一手字倒還拿得出去。'],], reward: { attr: ['charm', 3] } },
    { lines: [['mo', '掌櫃可知道，在下當年考了三次，為什麼三次都落榜？'],
      ['mo', '在下寫的文章，講的都是賑災的糧食怎麼被地方官吏一層一層貪掉。第三次的考官看完，當場就把卷子撕了。'],
      ['mo', '在下並不後悔。只是有時候撥著算盤，還是會想，在下讀了這麼多年的書，究竟是為了什麼。'],
      ['player', '這個問題我答不上來。不過在這裡，是{妳|你}的算盤讓大家都有飯吃。'],
      ['mo', '……掌櫃，剛才那句能不能再說一次？在下想抄在帳本的第一頁。哪天又想不通了，翻開來就看得到。'],], reward: { attr: ['charm', 4], spec: '蓬海' } },
    { lines: [['mo', '在下決定了，往後不再去考了。'],
      ['mo', '客棧的帳本，比聖賢書好看。誰欠了幾文錢、誰半夜偷吃了幾塊糕，全都寫在上面。'],
      ['mo', '在下為客棧寫了一首詩，就寫在帳本的扉頁上。至於把自己的詩掛出去給人看，在下現在還不敢。'],
      ['narr', '「雲來雲去皆是客，一飯一茶總關情。」從那天起，你每次翻開帳本，都會先看到這兩行字。'],], reward: { rep: 120 } },
  ],
  miao: [
    { lines: [['miao', '吶吶，人類為什麼要圍著桌子一起吃飯呀？'],
      ['player', '因為一起吃比較好吃。'],
      ['miao', '是這樣嗎？那、那我也要一起吃！'],
      ['narr', '那天晚上，青苗吃了人生——不，樹生第一碗陽春麵。'],], reward: { attr: ['str', 3] } },
    { lines: [['miao', '這個給你！是我用三百年的靈氣養出來的喔。'],
      ['narr', '青苗遞來兩朵靈芝，還在微微發亮。'],
      ['miao', '你們請我吃麵，我請你們吃靈芝！'],], reward: { items: { lingzhi: 2 }, attr: ['str', 3], spec: '南溟' } },
    { lines: [['narr', '後院的老桃樹，一夜之間開滿了花。'],
      ['miao', '它活了三百年，還是第一次開花喔。它說大家都在這裡，它也要湊熱鬧！'],
      ['miao', '我也好開心。吶，我也想一直待在這裡，可以嗎？'],
      ['player', '可以啊。妳想待多久就待多久，結了桃子記得分我一顆。'],
      ['narr', '那一個晚上，整棵樹的仙桃都熟了。'],], reward: { items: { peach: 10, spring: 2 } } },
  ],
  shan: [
    { lines: [['shan', '小掌櫃，喝一杯？'],
      ['shan', '俺當年走鏢的時候，丟了一個兄弟。'],
      ['shan', '從那以後，路遠的鏢俺再也不敢接了。'],
      ['shan', '還是客棧好。客人吃飽了走，過兩天又會自己回來。'],
      ['narr', '他把杯裡的酒喝完，杯子倒扣在桌上，沒有再往下說。你也就沒有問。'],], reward: { attr: ['str', 3] } },
    { lines: [['shan', '來，俺教你一道俺老家的菜！'],
      ['narr', '鐵山把一整隻雞泡進米酒裡，泡透了再放進蒸籠去蒸。蒸籠蓋被熱氣頂得一跳一跳的，整間灶房都是酒香。'],
      ['shan', '這道菜叫醉雞！俺那兄弟最愛吃這個。'],], reward: { recipe: 'drunkchicken', attr: ['cook', 4], spec: '雲澤' } },
    { lines: [['shan', '小掌櫃，這把刀給你。'],
      ['narr', '那是一把又黑又沉的玄鐵刀，刀身上刻著「平安」兩個字。'],
      ['shan', '這是俺走鏢的時候用的。往後用不著了，你拿去當菜刀吧。'],
      ['shan', '這把刀砍了半輩子山賊，往後就砍排骨！好使！'],], reward: { tool: 'ironknife' } },
  ],
  jiu: [
    { lines: [['narr', '屋頂上，胡九娘一個人對著月亮喝酒。'],
      ['jiu', '五百年了，月亮還是那個月亮。底下的人嘛，換了一批又一批。'],
      ['jiu', '小掌櫃，你們人類一輩子就那麼幾十年，還天天起得那麼早、忙到那麼晚，是圖什麼呢？'],
      ['player', '就是因為只有幾十年，才捨不得睡懶覺啊。'],
      ['jiu', '……呵，奴家以前認識一個人，你說得跟那個人一模一樣。'],], reward: { attr: ['charm', 3] } },
    { lines: [['jiu', '奴家在等一個人。'],
      ['jiu', '二十年前，他在這間客棧請奴家吃了一碗麵。那時候奴家傷得很重，連人形都變不出來。'],
      ['jiu', '他說：「吃飽了，就不疼了。」'],
      ['jiu', '就是你叔父。二十年前，他還在這間客棧的灶房掌勺。說來也巧，他端碗遞麵的樣子，跟五百年前請奴家吃麵的那個人，簡直是一個模子刻出來的。'],], reward: { attr: ['cook', 4], spec: '南溟' } },
    { lines: [['jiu', '小掌櫃，有件事，奴家想了好些日子。'],
      ['jiu', '奴家等的那個人還在外頭跑，要到年底才會回來。不過這間客棧一直開著，灶房煮出來的麵，也還是當年那個味道。'],
      ['jiu', '你們這裡是吵了一點，奴家倒捨不得走了。'],
      ['player', '那就別走了。妳的酒錢我繼續記在帳上。'],
      ['narr', '胡九娘從袖子裡拿出一束月桂花，隨手插進空酒壺。樓上樓下全是桂花香。'], ['jiu', '這個就當是房錢。先說好，奴家要住很久的。'],], reward: { items: { osmanthus: 3 }, rep: 150 } },
  ],
  tie: [
    { lines: [['narr', '後院叮叮噹噹響個不停。姜鐵兒架起了小火爐，正在敲打一塊鐵胚，火星濺到鞋面上也不管。'],
      ['tie', '少掌櫃，吵到你了？我睡不著，手又癢，就起來敲兩下。'],
      ['tie', '我爹是鑄劍師，打了一輩子的劍，就最後那一把沒打完。他說，那把劍還缺一塊天外隕鐵。'],
      ['tie', '所以我就跑進礦坑裡找嘛……結果差一點就回不來了。'],
      ['player', '隕鐵我們陪妳一起找。以後別再一個人往礦坑裡鑽了。'],
      ['tie', '真的？說好了喔！'],], reward: { attr: ['str', 3] } },
    { lines: [['tie', '少掌櫃，你看！'],
      ['narr', '她遞過來一口鍋，重得你手腕往下一沉。用指節敲一下，鍋子就嗡嗡地響，要用手按住才會停。'],
      ['tie', '這口鍋是照打劍的法子打的，捶了上千次！炒菜絕對不會黏鍋！'],
      ['tie', '我爹要是知道我拿鑄劍的手藝來打鍋，八成要氣得跳腳。不過鍋子也是鐵嘛，又沒差多少。'],], reward: { tool: 'tiewok', attr: ['cook', 4], spec: '烈陽' } },
    { lines: [['narr', '姜鐵兒把一個布包放在桌上，退開一步，腳尖在地上蹭來蹭去，難得這麼安靜。布包裡是一把舊鍋鏟，斷成了兩截。'],
      ['tie', '這是你叔父留下來的那一把。三天前我看它的柄歪了，想幫它敲直，結果一錘下去就斷了。'],
      ['tie', '阿蓮姊問我鍋鏟去哪裡了，我說拿去磨了。……我騙了她三天。'],
      ['tie', '以前在家裡打壞東西，我都趁我爹沒看到，丟進爐子裡熔掉。這一把要是熔掉，就真的沒有了。我不想騙你們。'], ['player', '妳肯跟我說就好，我沒有生氣。'],
      ['player', '接得回去嗎？'],
      ['tie', '接得回去！就是接起來的地方，會留下一道疤。'],
      ['player', '有疤就有疤，留著吧。等叔父回來，我跟他說是妳接的。阿蓮那邊，我陪妳一起去說。'],
      ['narr', '鍋鏟掛回了灶房原來的位置。那天晚上，她把客棧所有的菜刀也拿出來磨了一遍，沙沙的聲音響到三更，每一把都磨得能削鐵如泥。'],], reward: { attr: ['str', 6], rep: 60 } },
  ],
  xuan: [
    { lines: [['narr', '夜裡，玄塵坐在屋頂上對著月亮畫符。'],
      ['xuan', '少掌櫃也睡不著？貧道在給師父寫信。'],
      ['xuan', '說是信，其實是一道傳音符。貧道畫了十幾張，沒有一張是正的。'],
      ['xuan', '整個道觀就數貧道最笨，師兄弟從小笑到大。貧道就想，下山捉個妖怪回去，看他們還笑不笑！'],
      ['player', '亂葬崗那三天三夜，可是{妳|你}自己撐過來的。真正笨的人，第一個晚上就撐不過去了。'],
      ['xuan', '……少掌櫃，你人真好。'],], reward: { attr: ['charm', 3] } },
    { lines: [['xuan', '少掌櫃，貧道今天熬了一鍋湯，是師父教的。'],
      ['xuan', '師父說，修道要先修心，修心要先修胃。餓著肚子打坐，滿腦子都是包子，心是靜不下來的！'],
      ['narr', '湯色清得看得見碗底的花紋，喝進嘴裡卻鮮得不得了。你本來想誇{她|他}兩句，話才說到一半，就先去添了第二碗。'],
      ['xuan', '嘿嘿，這可是我們道觀不外傳的祕方！'],], reward: { attr: ['cook', 5], spec: '南溟' } },
    { lines: [['xuan', '師父回信了。'],
      ['xuan', '他說：「山下的妖，不比山上少。{妳|你}既然找到了落腳的地方，那就留下吧。不過經還是要照抄。」'],
      ['xuan', '所以……貧道要正式拜託少掌櫃，收留貧道！'],
      ['narr', '從那天起，客棧門口那道歪歪扭扭的鎮宅符，玄塵每天早上都會去按一按，怕它掉下來。據說真的很靈，連野貓經過都要繞兩步。'],], reward: { attr: ['charm', 5], rep: 60 } },
  ],
};

// 結局後日談
const EPILOGUES = {
  lian: '阿蓮最近在重寫家傳的食譜。菜都還沒抄完，扉頁就先寫好了：「獻給雲來客棧」。以後，說不定天下的廚子都要來跟她借這一本去抄。',
  qing: '蘇嵐看樣子是不會回山上去了。照{她|他}的說法，以後雲來客棧就有一位「護店劍仙」了，看誰還敢在店裡鬧事。',
  mo: '再過些年，白墨的帳本說不定會變成桃溪鎮的傳說。{她|他}大概還是會寫詩，寫誰又打破了碗，誰又賒了酒錢。',
  miao: '照青苗的打算，後院會變成一片四季常青的菜園。老桃樹要是肯年年開花，結出來的仙桃，大概連外地人都會趕著車來買吧。',
  shan: '鐵山說想在後院收幾個徒弟，教他們拳腳，也教他們做醉雞。真收了，後院怕是比大堂還吵。',
  jiu: '胡九娘大概還是會每晚在屋頂上喝酒賞月。只是往後，屋瓦上該擺兩只杯子了，另一只給陪她看月亮的人。',
  tie: '姜鐵兒說，她要用最好的一塊鐵打一口鍋，當雲來客棧的鎮店之寶。她天天拿著尺去量灶口，八成是認真的。',
  xuan: '玄塵哪天回山，免不了要被師父罰抄一百遍經書。抄完那天，{她|他}多半又會溜下山，嘴上說要「降妖除魔」，人已經坐在飯桌邊了。',
};

// ============================================================
//  夜間外出
// ============================================================
// attr：主要影響收穫的能力；event：遇到事件的機率

// 古玩：可以拿到當鋪變賣
const CURIOS = {
  oldcoin:   { name: '前朝古錢', value: 90 },
  sword:     { name: '鏽蝕斷劍', value: 140 },
  jadepend:  { name: '古玉佩',   value: 200 },
  statue:    { name: '石雕佛像', value: 220 },
  bronze:    { name: '青銅鏡',   value: 280 },
  inkstone:  { name: '端硯',     value: 320 },
  hairpin:   { name: '金步搖',   value: 380 },
  scrollart: { name: '名家殘卷', value: 450 },
  vase:      { name: '青花瓷瓶', value: 560 },
  foxjade:   { name: '狐尾玉墜', value: 900, rare: true },
  pearl:     { name: '夜明珠',   value: 1300, rare: true },
  crystal:   { name: '水晶簇',   value: 360 },
  meteor:    { name: '天外隕鐵', value: 800, unique: true },
  tiger:     { name: '將軍虎符', value: 3000, unique: true },
};

// 外出時夥計的閒話
const OUTING_TALK = {
  player: ['夜風好涼。'],
  lian: ['夜裡出來走走真好。再走一圈，好不好？', '少掌櫃，下次想做什麼菜，我們邊走邊想吧。', '小時候，我爹也常常在夜裡帶我去市集挑食材。'],
  qing: ['夜路就交給我！有什麼風吹草動，我第一個衝上去。', '今晚好安靜……啊，我不是在發呆！', '少掌櫃，你走慢一點嘛。我、我才不是怕黑！'],
  mo: ['夜裡漫步，正好吟詩一首……咳，在下獻醜了。', '掌櫃摸黑還走得這麼快，在下、在下佩服。', '古人說「秉燭夜遊」……掌櫃，在下忘了帶蠟燭。'],
  miao: ['噓，草在講悄悄話喔！', '嘿嘿，我們是偷偷溜出來的！小聲一點！', '風說前面有好東西！'],
  shan: ['俺走鏢那些年，最常趕的就是夜路。', '小掌櫃跟緊了，有俺在，誰也別想動你。', '夜裡的山反倒比白天太平，山賊也是要睡覺的。'],
  jiu: ['夜裡才是奴家的時間呀，小掌櫃。', '呵呵，跟緊一點，別被狐狸叼走了。', '五百年前，這條路上也有個人陪奴家走過。'],
  tie: ['走！我扛著錘子呢，什麼妖怪都一錘敲扁！', '這附近的石頭成色不錯……啊，我是說，小心腳下！', '跟著我，掉下來的石頭我幫你擋。'],
  xuan: ['妖氣……不，好像是肉包的香味。', '少掌櫃別怕，貧道的符很靈的！……大概。', '師父要是知道我半夜溜出來，又要罰我抄經了。'],
};

// 夜間外出事件：ctx 由 State.outingCtx() 提供，fn 回傳結果文字
const NIGHT_EVENTS = [
  { id: 'rockfall', spots: ['quarry'], weight: 2, make: (x) => { const P = x.run.party, st = (id) => (G.companions[id] && G.companions[id].attr.str) || 0;
    const big = P.slice().sort((a, b) => st(b) - st(a))[0], who = State.name(big);   // 去頂的是隊伍裡體魄最高的那一位
    return {
    title: '落石', text: '你們正在搬石頭的時候，頭頂上轟的一聲，一塊大石朝你們滾了下來！',
    choices: [
      { text: big === 'player' ? '自己上前頂住它' : `讓${who}頂住它`, req: () => x.attr('str') >= 25, reqText: '需要體魄 ≥ 250',
        fn: () => { x.stone(6); if (big !== 'player') x.affTo(big, 3); const me = big === 'player' ? '你' : who;
          const how = big === 'miao' ? `${me}兩隻手往地上一拍，石縫裡鑽出十幾條粗藤，把大石纏在半空中，慢慢放了下來。`
            : ['lian', 'mo', 'tiangu', 'hongxiao', 'ruyan', 'xiaoqi', 'baizhi'].includes(big) ? `${me}搶過撬石頭的長木槓，往石頭底下一塞、用力一壓。大石歪了歪，擦著你們滾進旁邊的土溝裡。`
              : `${me}大喝一聲，用肩膀迎上去，硬生生把大石頂住了。`;
          return `${how}低頭一看，這還是一塊上好的石料，你們就順手搬走了！（石材 +6${big === 'player' ? '' : '，好感 +3'}）`; } },
      { text: '快閃開！', fn: () => { if (x.attr('speed') >= 25) return '你們趕緊往旁邊一滾，大石從鞋跟後面擦過去，轟隆隆地滾遠了。好險！'; x.stamina(-15); return `你們連滾帶爬地躲開，${x.name}的手臂還是被碎石擦掉了一塊皮。（體力 -15）`; } },
      { text: `「這裡交給${x.name}了！」（自己先跑）`, req: () => !!x.run.mate, reqText: '需要同伴', fn: () => { x.aff(-4); if (x.attr('speed') >= 25) return `你拔腿就跑。${x.name}翻身躲開大石，拍著滿身的土追了上來：「……這筆帳，先記著了。」（好感 -4）`; x.stamina(-15); return `你拔腿就跑。${x.name}來不及躲，被碎石擦傷了。接下來這一路上，你問了三句話，對方一句也沒有回。（體力 -15，好感 -4）`; } },
    ] }; } },
  { id: 'mason', spots: ['quarry'], weight: 1.5, make: (x) => ({
    title: '月下石匠', text: '一位白髮石匠正就著一盞燈籠的光雕刻石獅，看見你們來了，就舉起鑿子跟你們招了招手。',
    choices: [
      { text: '幫老人家搬石頭（體力 -10）', fn: () => { x.stamina(-10); x.stone(5); return '你們幫忙把石頭搬過來疊好。老石匠很高興，把用剩的石料全推了過來：「拿去，都拿去。」（石材 +5）'; } },
      { text: '請教他雕刻的訣竅', fn: () => `你們從怎麼下刀，聊到石獅的鬃毛要怎麼刻，聊到月亮都偏西了。臨走的時候，老石匠送了你們一件小玩意。（獲得「${x.curio('statue')}」）` },
    ] }) },
  { id: 'ghost', spots: ['ruins'], weight: 2, make: (x) => ({
    title: '祠堂幽魂', text: '路邊有一間舊祠堂，門板掉了一扇，裡面黑漆漆的。有個女子在裡面哭，哭聲一下子近，一下子遠。',
    choices: [
      { text: '上前問個究竟', req: () => x.attr('charm') >= 40 || x.with('jiu'), reqText: '需要口才 ≥ 400',
        fn: () => { const r = x.dish(4); if (r) return `原來她是前朝宮裡的廚娘，死的時候最放不下的，就是一道「${r}」。她把要放的東西一樣一樣唸給你們聽，唸完朝你們行了個禮，身影就散在月光裡了。（${Cookbook.memo(r)}）`; x.rep(5); return '原來是個迷了路的廚娘魂魄。你們陪她說了好一陣子的話，她總算不哭了，笑著朝你們擺擺手，身影就散了。（名聲 +5）'; } },
      { text: '拔腿就跑', fn: () => { x.aff(2); return `你們一口氣跑出老遠才停下來，${x.name}笑得喘不過氣：「剛剛你跑得比誰都快！」（好感 +2）`; } },
      { text: `把${x.name}推到前面去`, req: () => !!x.run.mate, reqText: '需要同伴', fn: () => { x.aff(-5); return `${x.name}被推得差點跌倒，回頭瞪你：「怎麼不自己去？」哭聲一下子停了，連草叢裡的蟲都不叫了。你們只好摸黑離開。（好感 -5）`; } },
    ] }) },
  { id: 'trap', spots: ['ruins'], weight: 2, make: (x) => ({
    title: '機關', text: `${x.name}腳下的地磚忽然往下一沉，牆裡傳來咯啦咯啦的聲音，是機關動了！`,
    choices: [
      { text: '往前撲！', req: () => x.attr('speed') >= 45, reqText: '需要身法 ≥ 450',
        fn: () => `${x.name}一個翻滾躲過箭雨，居然撞開了一間暗室！（獲得 ${x.treasure()}）` },
      { text: '原地趴下', fn: () => { x.stamina(-20); return `箭貼著你們的後背飛過去，釘了滿牆。你們灰頭土臉地爬起來，拍掉身上的灰。（${x.name}體力 -20）`; } },
    ] }) },
  { id: 'robbers', spots: ['ruins'], weight: 1.5, make: (x) => ({
    title: '盜墓賊', text: '前面有幾條人影圍成一圈，拿著鏟子不知道在挖什麼，連燈都不敢點。是盜墓賊！',
    choices: [
      { text: '上前喝止', req: () => x.attr('str') >= 40, reqText: '需要體魄 ≥ 400',
        fn: () => { x.rep(6); return `${x.name}三拳兩腳就把盜墓賊打得連滾帶爬，鏟子和布袋丟了一地，人全跑光了。布袋裡還有東西。（獲得 ${x.treasure()}，名聲 +6）`; } },
      x.with('shenyan') ? { text: '讓沈硯出面', fn: () => { x.rep(3); return '沈硯繞到後面堵住路，亮出腰牌。盜墓賊看到捕快，腿都軟了，一個都沒跑掉。（名聲 +3）'; } } :   // v245：捕快就在隊伍裡
      { text: '悄悄去報官', fn: () => { x.rep(3); return '你們悄悄退開，去找了官差過來，把盜墓賊逮了個正著。官差還問了你們是哪一家客棧的人。（名聲 +3）'; } },
      { text: '當作沒看見', fn: () => '多一事不如少一事，你們裝作沒看見，從旁邊繞了過去。' },
    ] }) },
  { id: 'curiostall', spots: ['market'], weight: 2, make: (x) => ({
    title: '古董攤', text: '攤主左右看了看，神祕兮兮地從布底下摸出一只古瓶：「祖傳的寶貝，只要 120 文！」',
    choices: [
      { text: '買下（-120 文）', req: () => x.G.money >= 120, reqText: '銀兩不足',
        fn: () => { x.money(-120); if (Math.random() < 0.6) return `你們拿到漁燈底下翻來覆去地看，居然是真貨！（獲得「${x.curio()}」）`; return '你們拿到漁燈底下一看，瓶底印著「桃溪窯，去年製」……被騙了。'; } },
      { text: `讓${x.name}殺價`, req: () => x.attr('charm') >= 25 && x.G.money >= 60, reqText: '需要口才 ≥ 250（與 60 文）',
        fn: () => { x.money(-60); if (Math.random() < 0.75) return `${x.name}嫌完瓶口又嫌瓶底，價錢一路掉到 60 文，你們就買了下來。（獲得「${x.curio()}」）`; return `${x.name}費了一番口舌，總算把價錢砍到 60 文，可惜瓶子還是假的。`; } },
      { text: '不買', fn: () => '攤主撇撇嘴，把古瓶收了回去。' },
    ] }) },
  { id: 'raredeal', spots: ['market'], weight: 2, make: (x) => {
    const id = x.randRare(), cost = Math.round(INGREDIENTS[id].price * 0.6) * 2;
    return {
      title: '商隊便宜賣', text: `一支遠方來的商隊正在便宜賣剩下的貨：「上好的${INGREDIENTS[id].name}，兩份只要 ${U.n(cost)} 文！」`,
      choices: [
        { text: `買下（-${U.n(cost)} 文）`, req: () => x.G.money >= cost, reqText: '銀兩不足', fn: () => { x.money(-cost); x.item(id, 2); return `買到了 ${INGREDIENTS[id].name} ×2。`; } },
        { text: '不需要', fn: () => '商隊收拾貨物，往下一個鎮子去了。' },
      ],
    };
  } },
  { id: 'streetcook', spots: ['market'], weight: 2.5, make: (x) => ({
    title: '夜市名攤', text: '一家小攤前面大排長龍，拿到碗的人等不及找位子，蹲在路邊就吃了起來。',
    choices: [
      { text: '排隊嚐嚐（-20 文）', req: () => x.G.money >= 20, reqText: '銀兩不足',
        fn: () => {
          x.money(-20);
          if (x.attr('cook') >= 25 || x.who === 'player') { const r = x.dish(3, U.pick(REGIONAL)); if (r) return `${x.name}嚐了一口就拍桌子叫好，一邊逛一邊唸著裡面放了什麼。夜市還沒逛完，「${r}」要用的材料就一樣一樣猜出來了！（${Cookbook.memo(r)}）`; }
          const t = x.rumor(); return t ? `你們兩碗吃下肚，老闆的話也多了，還跟你們透露了一道配方：「${t}」` : '你們吃得鼻尖冒汗，碗底都刮得乾乾淨淨，真過癮！';
        } },
      { text: '下次吧', fn: () => '人太多了，改天再來。' },
    ] }) },
  { id: 'acrobat', spots: ['market'], weight: 1.5, cond: () => !/rain|snow/.test(World.wx('market')), make: (x) => ({
    title: '街頭雜耍', text: '噴火、頂碗、走鋼索……雜耍班子每表演完一樣，人群裡就是一陣叫好。',
    choices: [
      { text: '打賞（-10 文）', req: () => x.G.money >= 10, reqText: '銀兩不足', fn: () => { x.money(-10); x.aff(4); return `雜耍班子都在收繩索了，${x.name}還站在原地，伸長了脖子往棚子裡看，捨不得走。（好感 +4）`; } },
      { text: '看完就走', fn: () => { x.aff(2); return '走出好一段路了，你們還在爭那個走鋼索的剛才到底有沒有晃。（好感 +2）'; } },
      { text: '「頂碗而已，我也會。」', req: () => !!x.run.mate, reqText: '需要同伴', fn: () => { x.aff(-3); return `你借了三個碗往頭上疊，第二個就摔破了。雜耍班子把你們轟了出來，${x.name}後來一路上都假裝不認識你。（好感 -3）`; } },
    ] }) },
  { id: 'booking', spots: ['market'], weight: 2, make: (x) => ({
    title: '尋找住處的旅人', text: '一群旅人滿身塵土，拉著路人打聽哪裡有乾淨的客棧。',
    choices: [
      { text: `讓${x.name}去招攬`, req: () => x.attr('charm') >= 25, reqText: '需要口才 ≥ 250',
        fn: () => { x.booking(2); return `${x.name}把雲來客棧的招牌、飯菜、被褥全都誇了一遍，旅人們商量了一下，說明天就來投宿！（明天投宿旅客 +2）`; } },
      { text: '遞上客棧的名帖', fn: () => { x.booking(1); return '有個人把名帖收進懷裡，說明天會來看看。（明天投宿旅客 +1）'; } },
    ] }) },
  { id: 'riverlantern', spots: ['river'], weight: 2, cond: () => !/rain|snow/.test(World.wx('river')), make: (x) => ({
    title: '放河燈', text: '溪邊有人在放河燈。河燈一盞接一盞順著水漂過去，拐過彎就看不見了。',
    choices: [
      { text: '一起放一盞', fn: () => { x.aff(6); return `你們各自寫下心願，把河燈放進水裡。你問${x.name}寫了什麼，對方趕緊轉過頭，假裝在數水上的燈。（好感 +6）`; } },
      { text: '「漂到下游還不是要人去撈。」', req: () => !!x.run.mate, reqText: '需要同伴', fn: () => { x.aff(-4); return `${x.name}看了你一眼，沒有接話，自己蹲到水邊放了一盞。（好感 -4）`; } },
    ] }) },
  { id: 'drowning', spots: ['river'], weight: 1.5, make: (x) => ({
    title: '落水孩童', text: '「救命啊！」溪水裡有個孩子，水面上只看得到兩隻手在拚命拍水！',
    choices: [
      { text: `讓${x.name}下水救人`, req: () => x.attr('speed') >= 25 || x.attr('str') >= 25, reqText: '需要身法 ≥ 250 或體魄 ≥ 250',
        fn: () => { x.rep(12); x.money(80); x.aff(3); if (x.who === 'shan') return '鐵山站在岸邊，臉一下子就白了。他咬著牙，閉上眼睛，一步一步走進水裡，把孩子舉得高高的走回岸上。孩子的爹娘趕了過來，一個抱著孩子哭，一個硬把 80 文塞到你們手裡。鐵山坐在石頭上，兩條腿抖了好久才停。（名聲 +12、80 文、好感 +3）'; return `${x.name}鞋都沒脫就跳進溪裡，把孩子托上了岸。孩子的爹娘趕了過來，一個抱著孩子哭，一個硬把 80 文塞到你們手裡，推都推不掉。（名聲 +12、80 文、好感 +3）`; } },
      { text: '大聲呼救', fn: () => { x.rep(3); return '附近的漁夫聽見喊聲，趕過來伸出竹篙，把孩子救了起來。（名聲 +3）'; } },
    ] }) },
  { id: 'goldglint', spots: ['river'], weight: 1.5, make: (x) => ({
    title: '水中金光', text: '一道金色的影子貼著水面竄了過去。',
    choices: [
      { text: '撲上去抓！', req: () => x.attr('speed') >= 25, reqText: '需要身法 ≥ 250', fn: () => { x.item('goldcarp', 1); return `${x.name}被水花濺了一臉，兩隻手緊緊抓著一條金燦燦的鯉魚！（金鱗鯉 ×1）`; } },
      { text: '撒網試試', fn: () => { if (Math.random() < 0.35) { x.item('goldcarp', 1); return '網子一收，裡面真的有一條金鱗鯉！（金鱗鯉 ×1）'; } x.item('fish', 2); return '金光一閃就不見了，把網子收起來一看，裡面只有兩條普通的魚。（鮮魚 ×2）'; } },
    ] }) },
  { id: 'foxmarket', spots: ['foxwood'], weight: 2, make: (x) => ({
    title: '妖市', text: '樹林裡亮起一團團狐火，一盞接一盞，排成了一條街。原來是只在夜裡開張的妖市。',
    choices: [
      { text: '用 10 塊石材交換仙材', req: () => x.G.stone >= 10, reqText: '需要石材 10',
        fn: () => { x.stone(-10); const id = x.randRare(); x.item(id, 2); return `狸貓掌櫃把石材一塊一塊拿起來敲，聽過聲音，確定都是好石頭，才換給你們 ${INGREDIENTS[id].name} ×2。`; } },
      { text: '用一件古玩交換寶物', req: () => x.G.curios.length > 0, reqText: '需要一件古玩',
        fn: () => { const old = x.payCurio(); return `你們用「${old}」換到了 ${x.tool()}！`; } },
      { text: '只是看看', fn: () => { x.aff(2); return '攤子上有賣露水的，也有把自己的尾巴當秤桿用的。你們從街頭逛到街尾，什麼也沒買，倒是看得很開心。（好感 +2）'; } },
      { text: '「狐狸開的店，東西能是真的？」', req: () => !!x.run.mate, reqText: '需要同伴', fn: () => { x.aff(-3); return '話才出口，整條妖市的狐火全都朝你們轉了過來。你們一路被盯著走出那條街，背後涼颼颼的。（好感 -3）'; } },
    ] }) },
  { id: 'foxtrial', spots: ['foxwood'], weight: 1.5, make: (x) => ({
    title: '白狐的謎題', text: '一隻白狐蹲在路中央，尾巴一橫，攔住去路：「答對我的謎題，就送你們一樣好東西。」',
    choices: [
      { text: `讓${x.name}回答`, req: () => x.attr('charm') >= 45 || x.with('jiu'), reqText: '需要口才 ≥ 450',
        fn: () => (x.with('jiu') ? '白狐一見到胡九娘，趕緊趴低身子讓開路，還叼來一件寶物：「原來是九娘娘……這個請收下。」' : `白狐問一題，${x.name}就答一題，沒有一題答不出來。白狐很滿意，甩了甩尾巴，從身後叼出一件寶物放在地上。`) + `（獲得 ${Math.random() < 0.5 ? x.tool() : '「' + x.curio(null, true) + '」'}）` },
      { text: '繞道而行', fn: () => '白狐哼了一聲，尾巴一甩，鑽進霧裡不見了。' },
    ] }) },
  { id: 'lostspirit', spots: ['foxwood'], weight: 1.5, make: (x) => ({
    title: '迷路的小妖', text: '一隻小狸貓精坐在路邊抹眼淚，哭得連尾巴上的毛都濕了：「我找不到回家的路了……」',
    choices: [
      { text: '送牠回家（體力 -10）', fn: () => { x.stamina(-10); x.aff(3); const id = x.randRare(); x.item(id, 1); return `小狸貓遠遠看見自己家的燈，就一路跑了過去。牠的家人迎出來，捧著謝禮要你們收下。（${INGREDIENTS[id].name} ×1，好感 +3）`; } },
      { text: '給牠一顆包子', fn: () => { x.aff(2); return '小狸貓咬了一口包子就不哭了，說牠想起來家在哪個方向了，一蹦一跳地跑走了。（好感 +2）'; } },
      { text: '「哭什麼，自己的家自己找。」', req: () => !!x.run.mate, reqText: '需要同伴', fn: () => { x.aff(-4); return `小狸貓哭得更大聲了，一路哭著走進樹林裡。${x.name}瞪了你一眼：「牠才多大？你怎麼跟牠說這種話！」（好感 -4）`; } },
    ] }) },
];

// ============================================================
//  住客
// ============================================================
const SURNAMES = '趙錢孫李周吳鄭王馮陳褚衛蔣沈韓楊朱秦許何呂施張孔曹嚴華金魏陶姜柳葉蘇方林'.split('');
const LODGER_TITLE = {
  farmer: s => `${s}大哥`, kid: s => `${s}小弟`, scholar: s => `${s}書生`, wanderer: s => `${s}大俠`, taoist: s => `${s}道長`,
  merchant: s => `${s}老闆`, lady: s => `${s}家小姐`, official: s => `${s}大人`, critic: s => `美食家${s}老`,
  immortal: s => `${s}仙翁`, traveler: s => `旅人${s}三`,
};
const LODGER_LINES = {
  farmer: ['俺來鎮上賣柴，賣到天黑了回不去，只好住一晚。', '這張床太軟了，俺睡慣了硬木板，怕會睡不著……', '你們煮的飯，比俺婆娘煮的還香。這句話可別跟她說。'],
  kid: ['我第一次住客棧！樓上可以跑嗎？'],
  scholar: ['在下進京趕考，路過貴寶地。身上的盤纏要省著用，今晚吃一碗素麵就夠了。', '貴店的燈真亮。我家書房那一盞，為了省油，都不敢點得太亮。', '十年寒窗……但願這回能金榜題名。'],
  wanderer: ['跑江湖的人，難得能睡到一張乾淨的床。', '掌櫃的，這附近不太平，夜裡門窗記得關好。', '你們這裡的酒很合我的口味！明天幫我裝一壺，我要帶著上路。'],
  taoist: ['貧道雲遊四方，看過的店家不少，就數貴店的氣運最旺。', '貧道今晚要打坐。掌櫃要是聽樓上一點聲音都沒有，不用擔心，也不用來敲門。', '貧道昨晚看了星象，貴店這幾天會有貴客上門。'],
  merchant: ['做生意最要緊的就是誠信。剛才那壺茶你少算了我一文錢，喏，拿著。', '我這趟貨要運到京城去，今晚先在你們這裡歇歇腳。', '掌櫃的，你這店要是開在京城，生意肯定更好！'],
  lady: ['這裡的被褥好軟，比家裡的還舒服呢。', '小女子第一次自己出遠門……掌櫃的，房門的門閂牢不牢呀？', '掌櫃的，鎮上有什麼好玩的地方嗎？'],
  official: ['本官微服出巡，掌櫃不必拘禮。', '本官走了這一路，就數你們這一頓吃得最飽。', '我一進門，夥計就先倒了一碗熱茶給我，都還沒問我要不要住呢。'],
  critic: ['老夫吃遍天下，挑剔慣了，掌櫃別見怪。', '那道菜的蔥花是現切的。光是這一點，就值得多坐一會兒。', '明天一早，我還要再嚐嚐你們的早點。'],
  immortal: ['山中方七日，世上已千年。……掌櫃的，現在一碗麵要幾文錢了？', '小友，你知道這間客棧的名字是誰取的嗎？', '吃飽睡好，比什麼仙丹都有用。'],
  traveler: ['走了一整天，腳都快斷了。有床可以躺真是太好了。', '問我從哪裡來？很遠的地方。要去的地方更遠呢。', '掌櫃的，你們炒的菜，鹹淡跟我娘炒的一樣。'],
};

// 住客交談事件：ctx 由 State.lodgerCtx() 提供
// v247：只有小姐會說的事（公子和丫鬟不說）：這一輪還沒遇過 id，這一位也沒說過 other
const LADY_ONCE = (x, id, other) => !('lodge:' + id in (x.G.evDay || {})) && !(x.l.events || []).includes(other) && !(x.l.look && (x.l.look.g === 'm' || x.l.look.n === '丫鬟'));
const LODGER_EVENTS = [
  { id: 'loan', types: ['scholar'], weight: 3, cond: (x) => !(x.l.look && (x.l.look.g === 'f' || (x.l.look.fig && x.l.look.fig.outfit === 'kid'))), make: (x) => ({
    title: '落難書生', text: `${x.l.name}把空錢袋翻過來給你看，臉紅到了脖子：「不瞞您說，在下的盤纏被扒手偷走了……能不能借在下 100 文進京趕考？等在下考中了，一定加倍奉還！」`,
    choices: [
      { text: '借錢給對方（-100 文）', req: () => x.G.money >= 100, reqText: '銀兩不足',
        fn: () => {
          x.money(-100);
          if (Math.random() < 0.75) x.later(U.randInt(5, 7), { money: 300, rep: 25, text: `${x.l.name}考中了！派人送來 300 文，還有一塊題著「慧眼識人」的匾額。（名聲 +25）` });
          else x.later(7, { text: `${x.l.name}一直沒有消息……也許落榜了吧。` });
          x.sat(10);
          return '書生接過錢，深深鞠了一躬，說以後一定會回來報答。';
        } },
      { text: '婉拒', fn: () => '書生把空錢袋塞回懷裡，說明早再想想辦法。' },
    ] }) },
  { id: 'hideout', types: ['wanderer'], weight: 3, make: (x) => ({
    title: '仇家追殺', text: `${x.l.name}看了看窗外，才壓低聲音：「有仇家在追殺我。掌櫃的，能不能讓我再多住兩晚，躲過這陣風頭？房錢照付。」`,
    choices: [
      { text: '收留對方（多住兩晚）', fn: () => {
        const paid = x.extend(2);
        // v32：謝禮在他真的退房那天早上才給（以前固定兩天後，人還沒走就說「臨走前」）
        if (Math.random() < 0.65) x.later(x.l.nights, { tool: true, text: `${x.l.name}今天早上退房，臨走前在櫃檯上放了一件寶物，說是謝禮。` });
        else x.later(1, { money: -60, text: '半夜仇家找上門來，砸壞了幾張椅子。修補桌椅花了 60 文。' });
        return `${x.l.name}抱拳道：「大恩不言謝！」（多收房錢 ${U.n(paid)} 文；連同原本的，還會再住 ${x.l.nights} 晚）`;
      } },
      { text: '小店不想惹麻煩', fn: () => { x.sat(-10); return '俠客點點頭，把劍背好，說明天一早就走。'; } },
    ] }) },
  { id: 'invest', types: ['merchant'], weight: 3, make: (x) => ({
    title: '合夥生意', text: `${x.l.name}搓著手說：「掌櫃的，我手上有一批南洋香料，你出 300 文跟我合夥，十天以後連本帶利還你 650 文！」`,
    choices: [
      { text: '出錢合夥（-300 文）', req: () => x.G.money >= 300, reqText: '銀兩不足',
        fn: () => { x.money(-300); if (Math.random() < 0.7) x.later(10, { money: 650, text: `${x.l.name}照約定送回了 650 文！` }); else x.later(10, { text: `${x.l.name}的商船遇上了風浪……出的錢全部賠光了。` }); return '你們擊掌為誓，生意就這麼說定了。'; } },
      { text: '先出 100 文試試看', req: () => x.G.money >= 100, reqText: '銀兩不足',
        fn: () => { x.money(-100); if (Math.random() < 0.75) x.later(10, { money: 210, text: `${x.l.name}送回了 210 文。` }); else x.later(10, { text: `${x.l.name}的生意賠了，100 文也拿不回來了。` }); return '商人把錢收進袖子裡，笑著說：「掌櫃的果然謹慎。」'; } },
      { text: '不了，謝謝', fn: () => '商人把手收回袖子裡：「那真是可惜了。」' },
    ] }) },
  // v247（作者 2027-01-02）：逃婚和早市一輪各只遇到一次（看 G.evDay 有沒有記過），同一位小姐也只會說其中一件
  { id: 'runaway', types: ['lady'], weight: 3, cond: (x) => LADY_ONCE(x, 'runaway', 'morning247'), make: (x) => ({
    title: '逃婚的千金', text: `${x.l.name}絞著手帕，眼眶紅紅的：「家裡要把我嫁給一個連面都沒見過的人……能不能讓我在這裡多躲幾天？」`,
    choices: [
      { text: '讓對方安心住下（多住兩晚）', fn: () => { const paid = x.extend(2); x.sat(15); x.later(3, { money: 400, rep: 15, text: `${x.l.name}的家人找來了。一家人關起門談了半個時辰，出來的時候，家裡的人答應不再逼婚，還送上 400 文答謝。（名聲 +15）` }); return `她擦了擦眼淚，又哭又笑：「謝謝掌櫃！」（多收房錢 ${U.n(paid)} 文）`; } },
      { text: '勸對方回家好好談', req: () => x.playerAttr('charm') >= 45, reqText: '需要你的口才 ≥ 450',
        fn: () => { x.rep(8); return `你泡了三壺茶陪著聊，${x.l.name}才擦擦臉，說還是回家跟父母把話講清楚。（名聲 +8）`; } },
    ] }) },
  { id: 'morning247', types: ['lady'], weight: 3, cond: (x) => LADY_ONCE(x, 'morning247', 'runaway'), make: (x) => ({
    title: '想看早市', text: `${x.l.name}趴在櫃檯邊，看你寫明天要買的菜：「我們家的菜也是每天早上從市場買回來的，可是我一次都沒有去過。明天你去買菜，能不能帶我一起去？」`,
    choices: [
      { text: '好，天沒亮就要出門', fn: () => { x.sat(10); x.later(1, { item: ['fish', 2], rep: 5, text: `天還沒亮，${x.l.name}已經在門口等了。到了魚攤，她蹲在木盆前面看，被魚尾巴甩了一臉水，最後自己挑了兩條，一路提回來。（鮮魚 ×2、名聲 +5）` }); return `${x.l.name}馬上問你，明天要穿哪一雙鞋。`; } },
      { text: '把路畫給她，讓她自己去', fn: () => { x.sat(6); x.later(1, { rep: 3, text: `${x.l.name}一早自己去了市場，提了一塊豆腐回來，路上碎了一半。（名聲 +3）` }); return '你把路畫在紙上，哪一攤的豆腐最新鮮也寫了。她摺好收進袖子裡。'; } },
      { text: '早上的市場又濕又滑，還是別去了', fn: () => '她「喔」了一聲，把你那張單子拿起來，從頭又看了一遍。' },
    ] }) },
  { id: 'talisman', types: ['taoist'], weight: 3, make: (x) => ({
    title: '道長的符籙', text: `${x.l.name}${x.l.look && (x.l.look.style || []).includes('beard') ? '摸著鬍鬚' : '往門口看了一眼'}：「貧道看貴店的氣運，還能再添三分。80 文香油錢，貧道替你畫一道招財符，如何？」`,
    choices: [
      { text: '請道長畫符（-80 文）', req: () => x.G.money >= 80, reqText: '銀兩不足', fn: () => { x.money(-80); x.buff('guests', 0.12, 5); return '符籙往門楣上一貼，硃砂畫的紋路亮了一下。說也奇怪，路過的人都忍不住往店裡多看一眼。（五天內來客 +12%）'; } },
      { text: '心領了', fn: () => '道長把拂塵搭回手臂上：「緣分還沒到，那就不強求了。」' },
    ] }) },
  { id: 'inspection', types: ['official'], weight: 3, make: (x) => {
    const r = x.bestDish(3);
    return {
      title: '想吃宵夜的客人', text: `${x.l.name}摸著肚子笑：「${x.l.look && x.l.look.t ? '我' : '本官'}有點餓了。貴店有什麼拿手好菜，端一道來當宵夜吧！」`,
      choices: [
        { text: r ? `端上「${r.name}」` : '端上拿手好菜（需要三星以上的菜與食材）', req: () => !!r, reqText: '沒有可做的三星以上菜色',
          fn: () => { x.cook(r); const rep = 8 + r.tier * 4, m = r.price * 2; x.rep(rep); x.money(m); x.sat(15); return `${x.l.name}埋頭吃完，放下筷子才喊出聲：「好一道${r.name}！」（名聲 +${rep}、賞錢 ${U.n(m)} 文）`; } },
        { text: '端上一碗陽春麵', fn: () => { x.sat(5); x.rep(2); return `${x.l.name}連湯都喝完了：「晚上吃這樣一碗麵，清清爽爽的，剛剛好。」（名聲 +2）`; } },
      ],
    };
  } },
  { id: 'critictaste', types: ['critic'], weight: 3, make: (x) => {
    const r = x.bestDish(1, '家常');
    return {
      title: '美食家的考題', text: `美食家放下茶杯：「山珍海味${x.l.look && x.l.look.g === 'f' ? '我' : '老夫'}早就吃膩了。你們用最普通的食材做一道菜來，這樣才看得出真本事。」`,
      choices: [
        { text: r ? `端上「${r.name}」` : '端上家常菜（需要家常菜與食材）', req: () => !!r, reqText: '沒有可做的家常菜',
          fn: () => { x.cook(r); const m = G.recipes[r.id].mastery; if (m >= 30) { x.rep(20); x.sat(20); return `美食家把整盤都吃完了才開口：「這道${r.name}，跟小時候家裡煮的一模一樣。」（名聲 +20）`; } x.rep(6); return `美食家又夾了一口：「火候還差一點，不過看得出來煮的人很用心。」（名聲 +6；家常菜熟練度 30 以上評價更高）`; } },
        { text: '老實說還差得遠', fn: () => { x.rep(4); return '美食家哈哈大笑：「肯說實話的廚子可不多！好，那就等你們練好了再說。」（名聲 +4）'; } },
      ],
    };
  } },
  { id: 'immortalgift', types: ['immortal'], weight: 3, make: (x) => ({
    title: '仙人的饋贈', text: `${x.l.name}笑著說：「小友待客很真心。打擾了你們一晚，這份小禮就收下吧。」`,
    choices: [
      { text: '收下仙果', fn: () => { const id = x.randRare(); x.item(id, 2); return `獲得 ${INGREDIENTS[id].name} ×2。`; } },
      { text: '請仙人指點廚藝', fn: () => { const r = x.recipe(5, '仙膳'); if (r) return `仙人用手指蘸了酒，在桌上寫下一道仙膳的做法。酒都乾了，字還在發亮。（學會「${r}」）`; x.rep(10); return '仙人笑著說：「你會的已經夠多了，我沒有別的可以教你啦。」（名聲 +10）'; } },
    ] }) },
  { id: 'treasuremap', types: ['traveler', 'wanderer'], weight: 2, cond: (x) => !x.G.flags.map, make: (x) => ({
    title: '藏寶圖', text: `${x.l.name}從懷裡掏出一張泛黃的地圖：「這是我在荒山古墓附近撿的，便宜賣你，80 文。」`,
    choices: [
      { text: '買下（-80 文）', req: () => x.G.money >= 80, reqText: '銀兩不足', fn: () => { x.money(-80); x.G.flags.map = true; x.G.flags.ruinsHint = true; return '有了這張圖，下次夜探「荒山古墓」一定能找到寶物！'; } },
      { text: '不感興趣', fn: () => '旅人把地圖照原樣折好，收了回去。' },
    ] }) },
  { id: 'mason', types: ['farmer', 'traveler'], weight: 2, make: (x) => ({
    title: '石匠的好意', text: `${x.l.name}攤開一雙長滿老繭的手：「我以前是石匠，後山那邊有片好石料。給我 30 文工錢，我幫你們搬些回來。」`,
    choices: [
      { text: '雇他（-30 文）', req: () => x.G.money >= 30, reqText: '銀兩不足', fn: () => { x.money(-30); x.later(1, { stone: 8, text: `一早門口多了一堆疊得整整齊齊的石材，是${x.l.name}搬回來的。（石材 +8）` }); return `${x.l.name}把工錢收好：「天一亮我就上山，搬回來就放在門口。」`; } },
      { text: '謝謝，不用了', fn: () => `「好，哪天要用石料，再叫我一聲。」${x.l.name}把手收回袖子裡。` },
    ] }) },
  { id: 'homesick', types: null, weight: 2, cond: (x) => x.l.home !== '家常', make: (x) => {
    const r = x.bestDish(1, x.l.home);
    const region = CUISINES[x.l.home].region;
    return {
      title: '思鄉', text: `${x.l.name}趴在窗邊發呆：「好久沒吃到${region}的菜了……」`,
      choices: [
        { text: r ? `做一道「${r.name}」` : `做一道${x.l.home}（沒有可做的菜）`, req: () => !!r, reqText: `需要會做且有食材的${x.l.home}`,
          fn: () => { x.cook(r); x.sat(25); x.rep(5); return `${x.l.name}才吃了一口，鼻子就酸了：「就是這個味道！」（名聲 +5、住客滿意大增）`; } },
        { text: '陪對方聊聊家鄉', fn: () => { x.sat(10); return `${x.l.name}一說起${region}就停不下來，說到後來，心情也好多了。`; } },
      ],
    };
  } },
  { id: 'ghoststory', types: null, weight: 1, cond: (x) => !x.G.flags.ruinsHint, make: (x) => ({
    title: '古墓傳說', text: `${x.l.name}把燈調暗了才開口，說起鎮外荒山古墓的事。聽說墓裡埋著前朝將軍的寶物，晚上還有人看見鬼火……`,
    choices: [
      { text: '聽完這個故事', fn: () => { x.G.flags.ruinsHint = true; x.sat(5); const no = AreaMemo.lack('tomb'); return no ? `（荒山古墓${no}，才去得了）` : '（夜間探索時，可以前往「荒山古墓」探險了）'; } },
    ] }) },
];

// v30：好感滿 100 之後，多出來的情誼另外記在 affx（上限 300），讓「五顆心」之間也看得出差別
const Aff = {
  max: 300, step: 40,     // 每 40 點情誼，一顆心變成金色
  add(c, n) {
    if (!c || !(n === n)) return;
    const t = (c.aff || 0) + n;
    c.aff = Math.max(0, Math.min(100, t));
    if (t > 100) c.affx = Math.min(Aff.max, (c.affx || 0) + (t - 100));
    else if (n < 0 && c.affx) c.affx = 0;
  },
};
