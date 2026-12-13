/**
 * MIRAE 2026 – VƯỜN SAO (khán giả gửi lời chúc → Cây Sao của 8 thí sinh lớn lên)
 * Bản sao code Apps Script. Sửa ở editor Apps Script rồi triển khai "Phiên bản mới".
 *
 * Sheet do setup() tự tạo, ID lưu trong Script Properties: SHEET_ID
 *   CauHinh  : TRANG_THAI (MO/DONG) | LUOT_MOI_BUOI | LUOT_TS_MOI_BUOI | LUOT_THIET_BI_MOI_BUOI | NGUONG
 *   Vuon     : SBD | Họ tên | Lớp | Mã thí sinh | Tưới | Bón | Bắt sâu | Tổng | Tưới cuối | Bón cuối | Bắt sâu cuối | Lời nhắn | Trang trí
 *   NguoiChoi: Mã | Họ tên | Ngày | Đã dùng hôm nay | Tổng lượt | Thiết bị
 *   NhatKy   : Thời gian | Mã | Họ tên | SBD | Hành động | Số lượt | Thiết bị
 *   LoiChuc  : Thời gian | SBD | Mã | Họ tên | Chế độ (CONG_KHAI/RIENG_TU) | Nội dung | Trạng thái (BTC gõ XOA để ẩn) | Thiết bị
 *   Vuon cột E/F = số lời chúc công khai/riêng tư, H = tổng, I = lúc nhận lời chúc gần nhất.
 */

const TZ = 'Asia/Ho_Chi_Minh';
const THI_SINH = [
  ['01', 'Bùi Thị Diệu Hương', 'TAKT15B'],
  ['02', 'Nguyễn Thùy Dương', 'TAKT15B'],
  ['05', 'Vũ Quỳnh Chi', 'TAKT15B'],
  ['06', 'Cao Thị Duyến', 'TAKT15B'],
  ['07', 'Lò Lan Anh', 'TAKT16A'],
  ['09', 'Tiêu Kim Ngân', 'TAKT16B'],
  ['10', 'Lê Phương Nhi', 'TAKT16B'],
  ['15', 'Hoàng Quỳnh Mai', 'TAKT16A'],
];
const DECOR = ['lantern', 'bench', 'pond', 'lights', 'swing', 'arch', 'guoc', 'moon'];
/** Danh mục cửa hàng (khớp vuon/catalog.js): mã → [vị trí, giá, giai đoạn tối thiểu, 1=trang trí/0=trang phục] */
const CATALOG = {"moon":["skyA",60,0,1],"comet":["skyA",150,3,1],"planet":["skyA",120,2,1],"balloon":["skyB",90,1,1],"kite":["skyB",40,0,1],"whale":["skyB",180,3,1],"rainbow":["skyC",120,2,1],"lights":["garland",30,0,1],"bunting":["garland",30,0,1],"lanterns":["garland",60,1,1],"swing":["backL",70,1,1],"windmill":["backL",110,2,1],"tent":["backL",70,1,1],"telescope":["backL",80,1,1],"bench":["backR",30,0,1],"fountain":["backR",130,2,1],"well":["backR",100,2,1],"fairyhouse":["backR",150,3,1],"gazebo":["backR",160,3,1],"pond":["pond",60,1,1],"lotus":["pond",90,2,1],"arch":["arch",70,1,1],"heartarch":["arch",110,2,1],"lantern":["post",0,0,1],"starlamp":["post",50,1,1],"signpost":["post",40,0,1],"table":["frontL",50,1,1],"picnic":["frontL",40,0,1],"piano":["frontL",170,3,1],"bike":["frontL",80,1,1],"guoc":["frontR",120,2,1],"mailbox":["frontR",30,0,1],"cake":["frontR",60,1,1],"crystal":["frontR",140,3,1],"gift":["frontR",35,0,1],"xmastree":["frontR",90,1,1],"stones":["path",0,0,1],"planks":["path",40,1,1],"petals":["path",45,1,1],"pots":["base",0,0,1],"mushroom":["base",30,0,1],"tulips":["base",30,0,1],"jars":["base",45,1,1],"cat":["pet",80,1,1],"bunny":["pet",80,1,1],"dog":["pet",80,1,1],"chick":["pet",50,0,1],"fox":["pet",120,2,1],"uniform":["outfit",0,0,0],"cardigan":["outfit",0,0,0],"hoodie":["outfit",0,0,0],"sundress":["outfit",0,0,0],"overall":["outfit",0,0,0],"aodai":["outfit",90,1,0],"sailor":["outfit",90,1,0],"hanbok":["outfit",120,1,0],"coat":["outfit",90,1,0],"kimono":["outfit",120,2,0],"gown":["outfit",160,2,0],"stargown":["outfit",220,3,0],"bow":["head",0,0,0],"flowerclip":["head",0,0,0],"starclip":["head",30,0,0],"catears":["head",40,0,0],"bunnyears":["head",40,0,0],"beret":["head",45,0,0],"strawhat":["head",45,0,0],"santa":["head",40,0,0],"headphones":["head",60,1,0],"witch":["head",70,1,0],"tiara":["head",140,2,0],"halo":["head",120,2,0],"crown":["head",200,3,0],"balloonh":["hand",30,0,0],"book":["hand",25,0,0],"bouquet":["hand",40,0,0],"lightstick":["hand",40,0,0],"umbrella":["hand",50,1,0],"wand":["hand",60,1,0],"backpack":["back",40,0,0],"fairywings":["back",110,1,0],"cape":["back",130,2,0],"wings":["back",150,2,0],"birds":["skyD",40,0,1],"ufo":["skyD",120,0,1],"constell":["skyD",60,0,1],"paperstars":["garland",45,0,1],"bookshelf":["backL",70,0,1],"ferris":["backL",180,0,1],"cafe":["backR",120,0,1],"icecream":["backR",100,0,1],"pool":["pond",100,0,1],"candles":["base",35,0,1],"sofa":["frontL",90,0,1],"easel":["frontL",60,0,1],"teddy":["frontR",50,0,1],"radio":["frontR",70,0,1],"aquarium":["frontR",110,0,1],"hamster":["pet",60,0,1],"penguin":["pet",90,0,1],"bg_hills":["bg",0,0,1],"bg_sea":["bg",0,0,1],"bg_mountain":["bg",0,0,1],"bg_clouds":["bg",0,0,1],"bg_forest":["bg",0,0,1],"bg_city":["bg",0,0,1],"bg_flowers":["bg",0,0,1],"bg_castle":["bg",0,0,1],"bg_space":["bg",0,0,1]};
const FREE_EQUIP = { decor: { post: 'lantern', path: 'stones', base: 'pots' }, outfit: 'uniform' };
const STAGE_BONUS = [0, 30, 50, 80, 120];
const START_COINS = 50;
const COIN_PER_NOTE = 10;  // mỗi lời chúc
const DAILY_COINS = 50;    // mỗi ngày mỗi vườn tự nhận
const COL_DAILY = 17;      // cột Q (1-based): ngày đã nhận thưởng gần nhất (yyyyMMdd)
const COL = { coins: 13, owned: 14, equip: 15 }; // 0-based: N, O, P
const KIND = { water: 4, fert: 5, bug: 6 }; // cột (0-based) trong Vuon
const LAST = { water: 8, fert: 9, bug: 10 };

/* ---------- tiện ích ---------- */
function ss_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')); }
function sh_(n) { return ss_().getSheetByName(n); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
/** Lượt tính theo ngày (giờ Việt Nam, làm mới lúc 0:00). */
function slot_() {
  return { key: Utilities.formatDate(new Date(), TZ, 'yyyyMMdd'), name: 'hôm nay', next: 'ngày mai' };
}
function today_() { return slot_().key; }
function key_(s) { return String(s || '').replace(/^'/, '').trim(); }
function sbd_(s) { s = key_(s).replace(/\D/g, ''); return s.length === 1 ? '0' + s : s; }

function config_() {
  const c = CacheService.getScriptCache(), hit = c.get('cfg');
  if (hit) return JSON.parse(hit);
  const v = sh_('CauHinh').getDataRange().getValues(), o = {};
  v.forEach(r => { if (r[0]) o[String(r[0]).trim()] = String(r[1]).trim(); });
  const cfg = {
    status: (o.TRANG_THAI || 'MO').toUpperCase(),
    audience: +o.LUOT_MOI_NGAY || 10,
    contestant: 0,
    device: +o.LUOT_THIET_BI_MOI_NGAY || 30,
    thresholds: String(o.NGUONG || '15,40,90,160').split(',').map(x => +x.trim()).filter(x => x > 0),
    title: o.TIEU_DE || 'Vườn Sao MIRAE',
  };
  c.put('cfg', JSON.stringify(cfg), 20);
  return cfg;
}

function gardens_(withCode) {
  const v = sh_('Vuon').getRange(1, 1, Math.max(2, sh_('Vuon').getLastRow()), 16).getValues().slice(1);
  return v.filter(r => r[0] !== '').map((r, i) => {
    let deco = null, owned = [], equip = null;
    try { deco = r[12] ? JSON.parse(r[12]) : null; } catch (e) { deco = null; }
    try { owned = r[COL.owned] ? JSON.parse(r[COL.owned]) : []; } catch (e) { owned = []; }
    try { equip = r[COL.equip] ? JSON.parse(r[COL.equip]) : null; } catch (e) { equip = null; }
    const g = {
      row: i + 2, sbd: sbd_(r[0]), name: r[1], lop: r[2],
      water: +r[4] || 0, fert: +r[5] || 0, bug: +r[6] || 0, total: +r[7] || 0,
      lastW: +r[8] || 0, lastF: +r[9] || 0, lastB: +r[10] || 0,
      msg: String(r[11] || ''), deco: deco,
      coins: r[COL.coins] === '' ? START_COINS : (+r[COL.coins] || 0), owned: owned, equip: equip,
    };
    if (withCode) g.code = key_(r[3]);
    return g;
  });
}

function state_() {
  const c = CacheService.getScriptCache(), hit = c.get('state');
  if (hit) return JSON.parse(hit);
  try { daily_(); } catch (e) {}
  const cfg = config_();
  let notes = []; try { notes = allNotes_(); } catch (e) { notes = []; }
  const gs = gardens_(false).map(g => { delete g.row; g.hang = notes.filter(x => x.s === g.sbd).slice(-36).reverse().map(x => [x.k, x.c, x.p, x.pt]); return g; });
  const sl = slot_();
  let feed = [];
  try {
    const nk = sh_('NhatKy'), last = nk.getLastRow();
    if (last > 1) { const k = Math.min(8, last - 1); feed = nk.getRange(last - k + 1, 1, k, 5).getValues().reverse().map(r => ({ t: new Date(r[0]).getTime(), who: String(r[4]) === 'priv' ? '' : String(r[2] || '').trim().split(/\s+/).pop(), sbd: sbd_(r[3]), acts: String(r[4] || '') })); }
  } catch (e) { feed = []; }
  const o = { ok: true, status: cfg.status, title: cfg.title, limits: { audience: cfg.audience, contestant: cfg.contestant }, slot: sl.name, next: sl.next, feed: feed,
    thresholds: cfg.thresholds, gardens: gs, totalAll: gs.reduce((a, g) => a + g.total, 0), now: Date.now() };
  c.put('state', JSON.stringify(o), 5);
  return o;
}

/* ---------- thưởng xu hằng ngày: mỗi vườn tự nhận DAILY_COINS mỗi ngày (cộng bù nếu vài ngày không ai mở web) ---------- */
function dayNum_(key) { const k = String(key || '').replace(/^'/, ''); if (!/^\d{8}$/.test(k)) return 0; return Math.floor(Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)) / 86400000); }
function daily_() {
  const today = Utilities.formatDate(new Date(), TZ, 'yyyyMMdd'), c = CacheService.getScriptCache();
  if (c.get('daily') === today) return;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return;
  try {
    const vs = sh_('Vuon'), n = vs.getLastRow() - 1; if (n < 1) return;
    if (!vs.getRange(1, COL_DAILY).getValue()) vs.getRange(1, COL_DAILY).setValue('Ngày nhận thưởng');
    const coins = vs.getRange(2, COL.coins + 1, n, 1).getValues(), days = vs.getRange(2, COL_DAILY, n, 1).getValues(), t = dayNum_(today);
    let changed = false;
    for (let i = 0; i < n; i++) {
      const last = dayNum_(days[i][0]), add = last ? Math.max(0, t - last) : 1;
      if (add > 0) { coins[i][0] = (coins[i][0] === '' ? START_COINS : +coins[i][0] || 0) + add * DAILY_COINS; days[i][0] = "'" + today; changed = true; }
    }
    if (changed) { vs.getRange(2, COL.coins + 1, n, 1).setValues(coins); vs.getRange(2, COL_DAILY, n, 1).setValues(days); c.remove('state'); }
    c.put('daily', today, 21600);
  } finally { lock.releaseLock(); }
}

/* ---------- người chơi ---------- */
function findPlayer_(sheet, id) {
  const c = CacheService.getScriptCache(), k = 'p:' + id, hit = c.get(k);
  if (hit) {
    const r = +hit;
    if (key_(sheet.getRange(r, 1).getValue()) === id) return r;
  }
  const f = sheet.getRange('A:A').createTextFinder("'" + id).matchEntireCell(true).findNext()
        || sheet.getRange('A:A').createTextFinder(id).matchEntireCell(true).findNext();
  if (f) { c.put(k, String(f.getRow()), 21600); return f.getRow(); }
  return 0;
}

function playerInfo_(id, isTS) {
  const cfg = config_(), lim = isTS ? cfg.contestant : cfg.audience;
  const sh = sh_('NguoiChoi'), r = findPlayer_(sh, id);
  const sl = slot_();
  if (!r) return { used: 0, left: lim, limit: lim, slot: sl.name, next: sl.next };
  const v = sh.getRange(r, 1, 1, 6).getValues()[0];
  const used = key_(v[2]) === sl.key ? (+v[3] || 0) : 0;
  return { used: used, left: Math.max(0, lim - used), limit: lim, slot: sl.name, next: sl.next };
}

function checkId_(id) {
  id = key_(id).replace(/\s/g, '');
  if (/^TS\d{2}$/.test(id)) return id;
  if (/^\d{8,11}$/.test(id)) return id; // MSV hoặc SĐT
  return '';
}

/* ---------- HTTP ---------- */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.action === 'state') return json_(state_());
    if (p.action === 'notes') return json_(notes_(p.sbd, p.code));
    if (p.action === 'me') {
      const id = checkId_(p.id);
      if (!id) return json_({ ok: false, code: 'BAD_ID' });
      return json_(Object.assign({ ok: true }, playerInfo_(id, id.indexOf('TS') === 0)));
    }
    return json_({ ok: true, app: 'vuon-sao-mirae' });
  } catch (err) {
    return json_({ ok: false, code: 'BUSY', msg: String(err) });
  }
}

function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, code: 'BAD_REQ' }); }
  try {
    if (b.action === 'note') return json_(note_(b));
    if (b.action === 'login') return json_(login_(b));
    if (b.action === 'decor') return json_(decor_(b));
    if (b.action === 'buy') return json_(buy_(b));
    if (b.action === 'equip') return json_(equip_(b));
    return json_({ ok: false, code: 'BAD_REQ' });
  } catch (err) {
    return json_({ ok: false, code: 'BUSY', msg: String(err) });
  }
}

/* ---------- lời chúc ---------- */
const NOTE_MAX = 200;
const BAD_WORDS = ['lồn', 'buồi', 'cặc', 'địt', 'đụ', 'đéo', 'đ m', 'đm', 'dm', 'dmm', 'đmm', 'đcm', 'dcm', 'vcl', 'vkl', 'vl', 'cl', 'clm', 'cc', 'ngu', 'óc chó', 'chó chết', 'đồ chó', 'con chó', 'mặt dày', 'xấu xí', 'xấu như', 'con điên', 'thằng điên', 'đĩ', 'cave', 'phò', 'fuck', 'shit', 'bitch'];
function badWord_(t) {
  const s = ' ' + String(t).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ';
  return BAD_WORDS.some(w => s.indexOf(' ' + w + ' ') >= 0);
}
function cleanNote_(t) { return String(t || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX); }
function hidden_(v) { v = String(v || '').trim().toUpperCase(); return v === 'XOA' || v === 'XÓA' || v === 'AN' || v === 'ẨN'; }

const PAPER_K = ['note', 'heart', 'star', 'cloud', 'flower', 'circle', 'tag', 'mail', 'moon', 'leaf'];
const PAPER_PAT = ['dots', 'stripe', 'grid', 'heart', 'star', 'wave'];
function paper_(k, c, pt) { k = PAPER_K.indexOf(String(k)) >= 0 ? String(k) : 'note'; c = Math.max(0, Math.min(5, Math.floor(+c || 0))); pt = PAPER_PAT.indexOf(String(pt)) >= 0 ? String(pt) : ''; return k + ':' + c + (pt ? ':' + pt : ''); }
/** Toàn bộ lời chúc đang hiện (bỏ dòng BTC đánh XOA), cache 10 s. */
function allNotes_() {
  const c = CacheService.getScriptCache(), hit = c.get('notes');
  if (hit) return JSON.parse(hit);
  const sh = sh_('LoiChuc'), n = sh ? sh.getLastRow() - 1 : 0;
  const v = n > 0 ? sh.getRange(2, 1, n, 9).getValues() : [];
  const all = v.filter(r => r[5] !== '' && !hidden_(r[6])).map(r => { const pk = String(r[8] || 'note:0').split(':'); return { t: new Date(r[0]).getTime(), s: sbd_(r[1]), w: String(r[3] || '').trim(), p: String(r[4]) === 'RIENG_TU' ? 1 : 0, x: String(r[5]), k: pk[0] || 'note', c: +pk[1] || 0, pt: pk[2] || '' }; });
  try { c.put('notes', JSON.stringify(all), 10); } catch (e) {}
  return all;
}
/** Lời chúc của 1 vườn: công khai cho mọi người; riêng tư chỉ trả về khi có đúng mã thí sinh của vườn đó. */
function notes_(sbdIn, code) {
  const sbd = sbd_(sbdIn), all = allNotes_();
  const mine = all.filter(x => x.s === sbd);
  const pub = mine.filter(x => !x.p).reverse().slice(0, 80).map(x => ({ t: x.t, who: x.w, text: x.x, k: x.k, c: x.c, pt: x.pt }));
  const out = { ok: true, sbd: sbd, pub: pub, pubCount: mine.length - mine.filter(x => x.p).length, privCount: mine.filter(x => x.p).length };
  if (code) {
    const g = gardens_(true).find(x => x.code && x.code === key_(code));
    if (g && g.sbd === sbd) out.priv = mine.filter(x => x.p).reverse().slice(0, 200).map(x => ({ t: x.t, text: x.x, k: x.k, c: x.c, pt: x.pt }));
  }
  return out;
}

function note_(b) {
  const cfg = config_();
  if (cfg.status !== 'MO') return { ok: false, code: 'CLOSED' };
  const sbd = sbd_(b.sbd), id = checkId_(b.id), name = String(b.name || '').trim().slice(0, 60);
  if (!id || id.indexOf('TS') === 0) return { ok: false, code: 'BAD_ID' };
  if (name.length < 2) return { ok: false, code: 'BAD_NAME' };
  const text = cleanNote_(b.text), priv = b.mode === 'priv';
  if (text.length < 3) return { ok: false, code: 'SHORT' };
  if (badWord_(text)) return { ok: false, code: 'BAD_WORD' };
  const device = String(b.device || '').slice(0, 40);

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, code: 'BUSY' };
  try {
    const c = CacheService.getScriptCache(), day = today_(), sl = slot_();
    if (device) {
      const dk = 'd:' + day + ':' + device;
      if (+(c.get(dk) || 0) >= cfg.device) return { ok: false, code: 'DEVICE_LIMIT', left: 0, slot: sl.name, next: sl.next };
    }
    const lim = cfg.audience, ps = sh_('NguoiChoi');
    let r = findPlayer_(ps, id), used = 0, totalP = 0;
    if (r) { const v = ps.getRange(r, 1, 1, 6).getValues()[0]; used = key_(v[2]) === day ? (+v[3] || 0) : 0; totalP = +v[4] || 0; }
    if (used >= lim) return { ok: false, code: 'NO_TURNS', left: 0, slot: sl.name, next: sl.next };

    const vs = sh_('Vuon'), g = gardens_(false).find(x => x.sbd === sbd);
    if (!g) return { ok: false, code: 'BAD_SBD' };
    const row = vs.getRange(g.row, 1, 1, 11).getValues()[0], now = Date.now();
    const before = +row[7] || 0;
    if (priv) row[5] = (+row[5] || 0) + 1; else row[4] = (+row[4] || 0) + 1;
    row[7] = before + 1; row[8] = now;
    vs.getRange(g.row, 5, 1, 5).setValues([row.slice(4, 9)]);
    const bonus = 0, coins = (g.coins || 0) + COIN_PER_NOTE;
    vs.getRange(g.row, COL.coins + 1).setValue(coins);

    const prow = ["'" + id, name, "'" + day, used + 1, totalP + 1, "'" + device];
    if (r) ps.getRange(r, 1, 1, 6).setValues([prow]);
    else { ps.appendRow(prow); c.put('p:' + id, String(ps.getLastRow()), 21600); }
    sh_('LoiChuc').appendRow([new Date(), "'" + sbd, "'" + id, name, priv ? 'RIENG_TU' : 'CONG_KHAI', text, '', "'" + device, paper_(b.k, b.c, b.pt)]);
    sh_('NhatKy').appendRow([new Date(), "'" + id, name, "'" + sbd, priv ? 'priv' : 'pub', 1, "'" + device]);
    if (device) { const dk = 'd:' + day + ':' + device; c.put(dk, String((+(c.get(dk) || 0)) + 1), 21600); }
    c.removeAll(['state', 'notes']);
    return { ok: true, left: lim - used - 1, limit: lim, slot: sl.name, next: sl.next, bonus: bonus, text: text, mode: priv ? 'priv' : 'pub',
      garden: { sbd: sbd, water: +row[4], fert: +row[5], total: row[7], lastW: now, coins: coins }, now: now };
  } finally { lock.releaseLock(); }
}

/** Chạy 1 lần (13/12 tối): sửa tên thí sinh 06 thành Cao Thị Duyến. */
function capNhatTenDuyen() {
  const vs = sh_('Vuon'), v = vs.getRange(2, 1, vs.getLastRow() - 1, 2).getValues();
  v.forEach((r, i) => { if (sbd_(r[0]) === '06') vs.getRange(i + 2, 2).setValue('Cao Thị Duyến'); });
  CacheService.getScriptCache().removeAll(['cfg', 'state', 'notes']);
}

/** Chạy 1 lần: chuyển sang 10 lời chúc / ngày, thêm cột Kiểu giấy trong LoiChuc. */
function capNhatLuotNgay() {
  const cf = sh_('CauHinh'), v = cf.getDataRange().getValues();
  const map = { LUOT_MOI_BUOI: ['LUOT_MOI_NGAY', 10, 'Số lời chúc 1 khán giả được gửi mỗi ngày (làm mới lúc 0:00)'], LUOT_THIET_BI_MOI_BUOI: ['LUOT_THIET_BI_MOI_NGAY', 30, 'Tối đa lời chúc mỗi ngày trên 1 điện thoại'], LUOT_TS_MOI_BUOI: ['(khong dung)', '', ''], NGUONG: ['(khong dung)', '', 'Cây luôn hoàn chỉnh, không còn giai đoạn'] };
  v.forEach((r, i) => { const m = map[String(r[0]).trim()]; if (m) cf.getRange(i + 1, 1, 1, 3).setValues([m]); });
  sh_('LoiChuc').getRange(1, 9).setValue('Kiểu giấy');
  CacheService.getScriptCache().removeAll(['cfg', 'state', 'notes']);
}

/** Chạy 1 lần: tạo trang LoiChuc, đổi tên cột trong Vuon / CauHinh cho phần lời chúc. */
function capNhatLoiChuc() {
  const ss = ss_();
  let sh = ss.getSheetByName('LoiChuc');
  if (!sh) {
    sh = ss.insertSheet('LoiChuc');
    sh.getRange(1, 1, 1, 8).setValues([['Thời gian', 'SBD', 'Mã (MSV/SĐT)', 'Họ tên', 'Chế độ', 'Nội dung', 'Trạng thái (gõ XOA để ẩn)', 'Thiết bị']]);
    sh.setFrozenRows(1); sh.setColumnWidth(6, 420); sh.setColumnWidth(7, 170);
    sh.getRange('G2:G').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['XOA'], true).setAllowInvalid(true).build());
  }
  sh_('Vuon').getRange(1, 5, 1, 7).setValues([['Lời chúc công khai', 'Lời chúc riêng tư', '(không dùng)', 'Tổng lời chúc', 'Lời chúc gần nhất', '(không dùng)', '(không dùng)']]);
  const cf = sh_('CauHinh'), v = cf.getDataRange().getValues();
  const note = { LUOT_MOI_BUOI: 'Số lời chúc 1 khán giả được gửi mỗi buổi (sáng 5–12h, chiều 12–18h, tối 18–5h)', LUOT_TS_MOI_BUOI: '(không dùng – thí sinh không gửi lời chúc)', NGUONG: 'Tổng lời chúc để lên giai đoạn: Nảy mầm, Cây non, Ra nụ sao, Kết quả sao' };
  v.forEach((r, i) => { const k = String(r[0]).trim(); if (note[k]) cf.getRange(i + 1, 3).setValue(note[k]); });
  CacheService.getScriptCache().removeAll(['cfg', 'state', 'notes']);
}

function login_(b) {
  const g = gardens_(true).find(x => x.code && x.code === key_(b.code));
  if (!g) return { ok: false, code: 'BAD_CODE' };
  return { ok: true, sbd: g.sbd, name: g.name, msg: g.msg, deco: g.deco, info: playerInfo_('TS' + g.sbd, true) };
}

function decor_(b) {
  const g = gardens_(true).find(x => x.code && x.code === key_(b.code));
  if (!g) return { ok: false, code: 'BAD_CODE' };
  const msg = String(b.msg || '').replace(/[<>]/g, '').slice(0, 140);
  let deco = null;
  if (Array.isArray(b.deco)) deco = b.deco.filter(x => DECOR.indexOf(x) >= 0);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, code: 'BUSY' };
  try {
    sh_('Vuon').getRange(g.row, 12).setValue(msg);
    CacheService.getScriptCache().remove('state');
  } finally { lock.releaseLock(); }
  return { ok: true };
}

function stageNow_(g) { const t = config_().thresholds; let k = 0; while (k < t.length && g.total >= t[k]) k++; return k; }
function cleanEquip_(e, owned) {
  e = e || {}; const out = { decor: {}, outfit: 'uniform', head: '', hand: '', back: '' };
  const ok = id => CATALOG[id] && (CATALOG[id][1] === 0 || owned.indexOf(id) >= 0);
  Object.keys(e.decor || {}).forEach(sl => { const id = e.decor[sl]; if (id === '') out.decor[sl] = ''; else if (ok(id) && CATALOG[id][0] === sl && CATALOG[id][3] === 1) out.decor[sl] = id; });
  ['outfit', 'head', 'hand', 'back'].forEach(sl => { const id = e[sl]; if (id && ok(id) && CATALOG[id][0] === sl) out[sl] = id; });
  if (e.bg && CATALOG[e.bg] && CATALOG[e.bg][0] === 'bg') out.bg = e.bg;
  // vị trí đồ trang trí (lệch so với chỗ mặc định)
  const pos = {}; Object.keys(e.pos || {}).forEach(sl => { const p = e.pos[sl]; if (/^[a-zA-Z]{2,10}$/.test(sl) && Array.isArray(p)) { const x = Math.max(-140, Math.min(140, Math.round(+p[0] || 0))), y = Math.max(-90, Math.min(90, Math.round(+p[1] || 0))); if (x || y) pos[sl] = [x, y]; } });
  if (Object.keys(pos).length) out.pos = pos;
  // tạo dáng nhân vật
  const L = e.look || {}, lk = {}, num = (v, n) => { v = Math.floor(+v); return v >= 0 && v < n ? v : null; };
  [['skin', 5], ['hair', 7], ['bang', 4], ['hc', 8]].forEach(([k, n]) => { if (L[k] != null) { const v = num(L[k], n); if (v != null) lk[k] = v; } });
  if (['happy', 'normal', 'wink', 'star', 'shy', 'determined', 'sleepy'].indexOf(L.ex) >= 0) lk.ex = L.ex;
  if (Object.keys(lk).length) out.look = lk;
  return out;
}
function buy_(b) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, code: 'BUSY' };
  try {
    const g = gardens_(true).find(x => x.code && x.code === key_(b.code));
    if (!g) return { ok: false, code: 'BAD_CODE' };
    const it = CATALOG[String(b.id || '')];
    if (!it) return { ok: false, code: 'BAD_ITEM' };
    if (it[1] === 0 || g.owned.indexOf(b.id) >= 0) return { ok: false, code: 'OWNED' };
    if (g.coins < it[1]) return { ok: false, code: 'NO_COINS' };
    const owned = g.owned.concat([b.id]), coins = g.coins - it[1];
    const e = cleanEquip_(g.equip || FREE_EQUIP, owned);
    if (it[3] === 1) e.decor[it[0]] = b.id; else e[it[0]] = b.id;
    sh_('Vuon').getRange(g.row, COL.coins + 1, 1, 3).setValues([[coins, JSON.stringify(owned), JSON.stringify(e)]]);
    CacheService.getScriptCache().remove('state');
    return { ok: true, coins: coins, owned: owned, equip: e };
  } finally { lock.releaseLock(); }
}
function equip_(b) {
  const g = gardens_(true).find(x => x.code && x.code === key_(b.code));
  if (!g) return { ok: false, code: 'BAD_CODE' };
  const e = cleanEquip_(b.equip, g.owned);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, code: 'BUSY' };
  try {
    sh_('Vuon').getRange(g.row, COL.equip + 1).setValue(JSON.stringify(e));
    CacheService.getScriptCache().remove('state');
  } finally { lock.releaseLock(); }
  return { ok: true, equip: e };
}

/** Chạy 1 lần: thêm cột Xu / Đồ đã mua / Trang bị cho cửa hàng. */
function capNhatCuaHang() {
  const vs = sh_('Vuon'), n = vs.getLastRow() - 1;
  vs.getRange(1, 14, 1, 3).setValues([['Xu', 'Đồ đã mua', 'Trang bị']]);
  if (n > 0) {
    const tot = vs.getRange(2, 8, n, 1).getValues();
    vs.getRange(2, 14, n, 3).setValues(tot.map(t => [START_COINS + (+t[0] || 0), '[]', JSON.stringify(FREE_EQUIP)]));
  }
  CacheService.getScriptCache().removeAll(['cfg', 'state']);
}

/* ---------- hàm điều khiển (chọn hàm rồi bấm Chạy) ---------- */
function moGame() { setCfg_('TRANG_THAI', 'MO'); }
function dongGame() { setCfg_('TRANG_THAI', 'DONG'); }
function setCfg_(k, val) {
  const s = sh_('CauHinh'), v = s.getDataRange().getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]).trim() === k) { s.getRange(i + 1, 2).setValue(val); break; }
  CacheService.getScriptCache().removeAll(['cfg', 'state']);
}

/** Chạy 1 lần: chuyển cấu hình sang lượt theo buổi. */
function capNhatCauHinh() {
  const s = sh_('CauHinh');
  s.getRange(4, 1, 4, 3).setValues([
    ['LUOT_MOI_BUOI', 1, 'Số lượt chăm của 1 khán giả trong mỗi buổi (sáng 5–12h, chiều 12–18h, tối 18–5h)'],
    ['LUOT_TS_MOI_BUOI', 3, 'Số lượt chăm của thí sinh trong mỗi buổi'],
    ['LUOT_THIET_BI_MOI_BUOI', 3, 'Tối đa lượt mỗi buổi trên 1 điện thoại (chống dùng nhiều MSV)'],
    ['NGUONG', "'15,40,90,160", 'Tổng lượt chăm để lên giai đoạn: Nảy mầm, Cây non, Ra nụ sao, Kết quả sao'],
  ]);
  sh_('NguoiChoi').getRange('C1:D1').setValues([['Buổi', 'Đã dùng buổi này']]);
  CacheService.getScriptCache().removeAll(['cfg', 'state']);
}

/** Xoá toàn bộ lời chúc & lượt, đưa 8 vườn về hạt giống, xu về mức khởi đầu, xoá đồ đã mua (giữ mã thí sinh, lời nhắn). */
function xoaHetLuotCham() {
  const vs = sh_('Vuon'), n = vs.getLastRow() - 1;
  if (n > 0) {
    vs.getRange(2, 5, n, 7).setValues(Array.from({ length: n }, () => [0, 0, 0, 0, '', '', '']));
    vs.getRange(2, 14, n, 3).setValues(Array.from({ length: n }, () => [START_COINS, '[]', JSON.stringify(FREE_EQUIP)]));
  }
  ['NguoiChoi', 'NhatKy', 'LoiChuc'].forEach(t => { const s = sh_(t); if (s && s.getLastRow() > 1) s.deleteRows(2, s.getLastRow() - 1); });
  CacheService.getScriptCache().removeAll(['cfg', 'state', 'notes']);
}

/** Chỉ chạy 1 lần: tạo Sheet + các trang + 8 vườn + mã thí sinh ngẫu nhiên. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('SHEET_ID')) throw new Error('Đã setup rồi');
  const ss = SpreadsheetApp.create('MIRAE 2026 – Vườn Sao (game)');
  props.setProperty('SHEET_ID', ss.getId());
  const cfg = ss.getSheets()[0]; cfg.setName('CauHinh');
  cfg.getRange(1, 1, 7, 3).setValues([
    ['Khoá', 'Giá trị', 'Ghi chú'],
    ['TIEU_DE', 'Vườn Sao MIRAE', 'Tên game hiện trên trang'],
    ['TRANG_THAI', 'MO', 'MO = đang chơi, DONG = tạm dừng'],
    ['LUOT_MOI_BUOI', 1, 'Số lượt chăm của 1 khán giả trong mỗi buổi (sáng 5–12h, chiều 12–18h, tối 18–5h)'],
    ['LUOT_TS_MOI_BUOI', 3, 'Số lượt chăm của thí sinh trong mỗi buổi'],
    ['LUOT_THIET_BI_MOI_BUOI', 3, 'Tối đa lượt mỗi buổi trên 1 điện thoại (chống dùng nhiều MSV)'],
    ["NGUONG", "'15,40,90,160", 'Tổng lượt chăm để lên giai đoạn: Nảy mầm, Cây non, Ra nụ sao, Kết quả sao'],
  ]);
  cfg.setColumnWidths(1, 3, 220);
  const v = ss.insertSheet('Vuon');
  v.getRange(1, 1, 1, 13).setValues([['SBD', 'Họ tên', 'Lớp', 'Mã thí sinh', 'Tưới', 'Bón', 'Bắt sâu', 'Tổng', 'Tưới cuối', 'Bón cuối', 'Bắt sâu cuối', 'Lời nhắn', 'Trang trí']]);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rows = THI_SINH.map(t => {
    let code = 'MR'; for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return ["'" + t[0], t[1], t[2], code, 0, 0, 0, 0, '', '', '', '', ''];
  });
  v.getRange(2, 1, rows.length, 13).setValues(rows);
  ss.insertSheet('NguoiChoi').getRange(1, 1, 1, 6).setValues([['Mã (MSV/SĐT)', 'Họ tên', 'Ngày', 'Đã dùng hôm nay', 'Tổng lượt', 'Thiết bị']]);
  ss.insertSheet('NhatKy').getRange(1, 1, 1, 7).setValues([['Thời gian', 'Mã', 'Họ tên', 'SBD', 'Hành động', 'Số lượt', 'Thiết bị']]);
  ss.getSheets().forEach(s => s.setFrozenRows(1));
  Logger.log('Sheet: ' + ss.getUrl());
}
