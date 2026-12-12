// ============================================================
//  v64 夜晚住客名單：每位住客旁邊一句觀察，暗示今晚聊下去大概會有什麼
//  ・結果在 State.lodgerKind 先擲好（交談時照這個結果走），這裡只挑一句對應的話
//  ・只講看到的樣子，不講會得到什麼
// ============================================================
const HINT64 = {
  recipe: ['吃飯時嚼得特別慢', '往灶房那邊看了好幾眼', '袖口沾著一點油漬', '手指上有燙傷的舊疤'],
  rumor: ['說話時常壓低聲音', '鞋上沾著外地的泥', '時不時望向窗外', '桌上攤著一張舊地圖'],
  event: ['眉頭一直沒鬆開', '在房裡走來走去', '好幾次想開口又停住', '一直盯著門口'],
  gift: ['包袱塞得鼓鼓的', '行李比別人多一件', '摸了摸懷裡的東西', '對夥計笑得很客氣'],
  chat: ['打了好幾個呵欠', '一個人安靜坐著', '看起來有點累', '揉著發酸的腿'],
};
const Hint64 = {
  text(l) {
    if (!l || l.talked || typeof State === 'undefined' || !State.lodgerKind) return '';
    let k = null;
    try { k = State.lodgerKind(l); } catch (e) { return ''; }
    const pool = HINT64[k];
    if (!pool) return '';
    return pool[((l.id || 0) * 31 + ((G && G.day) || 0) * 7) % pool.length];
  },
  html(l) {
    const t = Hint64.text(l);
    return t ? `<div class="lh64">${U.esc(t)}</div>` : '';
  },
};
