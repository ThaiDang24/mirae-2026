/**
 * MIRAE 2026 – BÌNH CHỌN THÍ SINH YÊU THÍCH TẠI HỘI TRƯỜNG
 * Backend Google Apps Script (Google Sheet riêng, KHÔNG dùng chung với bình chọn Facebook)
 * Đến giờ bình chọn: đổi ô TRANG_THAI trong trang CauHinh thành MO. Hết giờ: DONG.
 */

const SH_CONFIG = 'CauHinh';
const SH_CANDS = 'ThiSinh';
const SH_VOTES = 'PhieuBau';

/** Lấy Google Sheet lưu dữ liệu (tự tạo nếu chưa có) */
function ss_() {
  const active = SpreadsheetApp.getActiveSpreadsheet && SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create('MIRAE 2026 – Bình chọn tại hội trường');
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}

function setup() {
  const ss = ss_();
  const s1 = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');

  let c = ss.getSheetByName(SH_CONFIG) || ss.insertSheet(SH_CONFIG);
  if (c.getLastRow() === 0) {
    c.getRange(1, 1, 7, 3).setValues([
      ['KEY', 'GIÁ TRỊ', 'GHI CHÚ'],
      ['TEN_SU_KIEN', 'MIRAE 2026', 'Tên hiển thị trên đầu trang'],
      ['TIEU_DE', 'Bình chọn Thí sinh được yêu thích nhất', 'Dòng tiêu đề chính'],
      ['PHU_DE', 'Cuộc thi Nữ sinh Thanh lịch · Khoa Cơ bản và Ngoại ngữ Kinh tế', 'Dòng phụ'],
      ['TRANG_THAI', 'CHUA_MO', 'CHUA_MO / MO / DONG'],
      ['KHOA_THIET_BI', 'CO', 'CO = mỗi điện thoại chỉ bầu 1 lần; KHONG = chỉ khóa theo MSV'],
      ['AN_KET_QUA', 'KHONG', 'CO = màn chiếu chỉ hiện tổng số phiếu, giấu điểm từng thí sinh'],
    ]);
    c.getRange('A1:C1').setFontWeight('bold');
    c.setColumnWidth(1, 160); c.setColumnWidth(2, 360); c.setColumnWidth(3, 420);
  }

  let t = ss.getSheetByName(SH_CANDS) || ss.insertSheet(SH_CANDS);
  if (t.getLastRow() === 0) {
    t.getRange(1, 1, 1, 4).setValues([['SBD', 'HỌ TÊN', 'LỚP / MÔ TẢ', 'ẢNH (link Google Drive hoặc link ảnh)']]);
    t.getRange('A1:D1').setFontWeight('bold');
    t.getRange('A:A').setNumberFormat('@');
    const ds = [
      ['01', 'Bùi Thị Diệu Hương', 'Lớp TAKT15B', 'https://drive.google.com/file/d/1zghgYSyqD7G3TDXTFCuQO_0nDgPdmuIF/view'],
      ['02', 'Nguyễn Thùy Dương', 'Lớp TAKT15B', 'https://drive.google.com/file/d/1NUF9egNBdZ97N7Hr5DicrRg6mHE_taSQ/view'],
      ['03', 'Đoàn Thị Trang', 'Lớp TAKT15B', 'https://drive.google.com/file/d/1D-IU6PtG1ZWbZ2gMXhuCUwYgSFILVjiW/view'],
      ['04', 'Nguyễn Thị Trang', 'Lớp TAKT17A', 'https://drive.google.com/file/d/1HaEIdL3QsDNg73_meLbqw2K0vaWApmk9/view'],
      ['05', 'Vũ Quỳnh Chi', 'Lớp TAKT15B', 'https://drive.google.com/file/d/1z7lBrhDjGks63ePB0lr-OCxIcUJVhDBu/view'],
      ['06', 'Cao Thị Duyến', 'Lớp TAKT15B', 'https://drive.google.com/file/d/17yf0wn_OajD_WcjZ88ouFNyKEEd25u_k/view'],
      ['07', 'Lò Lan Anh', 'Lớp TAKT16A', 'https://drive.google.com/file/d/1QwN39CRYUO0snAZRjBQoz-pGTuinCigd/view'],
      ['08', 'Ngô Thị Thủy Hằng', 'Lớp TAKT15B', 'https://drive.google.com/file/d/1gvGDtGgVflzlcCvWvX0zMmgqY9qLBaYA/view'],
      ['09', 'Tiêu Kim Ngân', 'Lớp TAKT16B', 'https://drive.google.com/file/d/18VJUpy6dwDc9I8xI5YH92d6OKiKYw3av/view'],
      ['10', 'Lê Phương Nhi', 'Lớp TAKT16B', 'https://drive.google.com/file/d/1EznhEej1uodXJp_zaL-B_Goq_LY7wXDj/view'],
      ['11', 'Nguyễn Thị Thế Sơn', 'Lớp TAKT16B', 'https://drive.google.com/file/d/1TStbEW3ELF7qkm-uZfqOGf_Wkg3MwuI0/view'],
      ['12', 'Vũ Khánh Linh', 'Lớp TAKT17C', 'https://drive.google.com/file/d/187AVKZhwYhq0rueUV-CzdCuOPeePt3qQ/view'],
      ['13', 'Hứa Mỹ Linh', 'Lớp TAKT17C', 'https://drive.google.com/file/d/1PU__14l4ZyZ_3RgA3ZEseWdUVDBOI4gh/view'],
      ['14', 'Nguyễn Hồng Thắm', 'Lớp TAKT16A', 'https://drive.google.com/file/d/10LbU3KBP2cHpqRZF0EbH0kHDOYxQajlG/view'],
      ['15', 'Hoàng Quỳnh Mai', 'Lớp TAKT16A', 'https://drive.google.com/file/d/17fYiuFcSJLVASaOnfYtFRtv2Sv-129QS/view'],
    ];
    t.getRange(2, 1, ds.length, 4).setValues(ds);
    t.setColumnWidth(2, 220); t.setColumnWidth(4, 420);
  }

  let v = ss.getSheetByName(SH_VOTES) || ss.insertSheet(SH_VOTES);
  if (v.getLastRow() === 0) {
    v.getRange(1, 1, 1, 6).setValues([['THỜI GIAN', 'MSV / SĐT', 'HỌ TÊN NGƯỜI BẦU', 'SBD ĐƯỢC BẦU', 'MÃ THIẾT BỊ', 'TRÌNH DUYỆT']]);
    v.getRange('A1:F1').setFontWeight('bold');
    v.getRange('B:B').setNumberFormat('@');
    v.getRange('D:D').setNumberFormat('@');
    v.setFrozenRows(1);
  }
  if (typeof s1 !== 'undefined' && s1 && ss.getSheets().length > 1) ss.deleteSheet(s1);
  Logger.log('Google Sheet: ' + ss.getUrl());
}

/* ---------------- Gọi từ trang web (google.script.run) ---------------- */
function apiInfo() { return getInfo_(); }
function apiResults() { return getResults_(); }
function apiCheck(device) { return checkVoted_(String(device || '')); }
function apiVote(body) { return vote_(body || {}); }

/* ---------------- HTTP ---------------- */

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!p.action) {
    const file = p.page === 'manchieu' ? 'ManChieu' : 'Index';
    const url = ScriptApp.getService().getUrl();
    const html = HtmlService.createHtmlOutputFromFile(file).getContent().split('__EXEC_URL__').join(url);
    return HtmlService.createHtmlOutput(html)
      .setTitle(file === 'Index' ? 'MIRAE 2026 – Bình chọn thí sinh yêu thích' : 'MIRAE 2026 – Màn chiếu bình chọn')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  const action = p.action;
  try {
    if (action === 'info') { const o = Object.assign({}, getInfoCached_()); if (p.device) o.voted = votedFast_(String(p.device)); return json_(o); }
    if (action === 'results') return json_(getResultsCached_());
    if (action === 'check') return json_(votedFast_(e.parameter.device || ''));
    return json_({ ok: false, error: 'Hành động không hợp lệ' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.action === 'vote') return json_(vote_(body));
    return json_({ ok: false, error: 'Hành động không hợp lệ' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- Data ---------------- */

function getConfig_() {
  const sh = ss_().getSheetByName(SH_CONFIG);
  const rows = sh.getDataRange().getValues();
  const cfg = {};
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0]) cfg[String(rows[i][0]).trim()] = String(rows[i][1]).trim();
  }
  return cfg;
}

function getCandidates_() {
  const sh = ss_().getSheetByName(SH_CANDS);
  const rows = sh.getDataRange().getValues();
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const sbd = String(rows[i][0]).trim();
    if (!sbd) continue;
    out.push({
      sbd: sbd,
      name: String(rows[i][1]).trim(),
      desc: String(rows[i][2]).trim(),
      photo: toImageUrl_(String(rows[i][3]).trim()),
    });
  }
  return out;
}

/** Đổi link Google Drive thành link ảnh hiển thị được trên web */
function toImageUrl_(link) {
  if (!link) return '';
  const m = link.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || link.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  if (m && link.indexOf('drive.google.com') !== -1) {
    return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w800';
  }
  return /^https:\/\//.test(link) ? link : '';
}

function getInfo_() {
  const cfg = getConfig_();
  return {
    ok: true,
    event: cfg.TEN_SU_KIEN || '',
    title: cfg.TIEU_DE || 'Bình chọn Thí sinh được yêu thích nhất',
    subtitle: cfg.PHU_DE || '',
    status: (cfg.TRANG_THAI || 'CHUA_MO').toUpperCase(),
    round: PropertiesService.getScriptProperties().getProperty('VONG') || '1',
    candidates: getCandidates_(),
  };
}

function getResults_() {
  const info = getInfo_();
  const cfg = getConfig_();
  const hide = (cfg.AN_KET_QUA || 'KHONG').toUpperCase() === 'CO';
  const sh = ss_().getSheetByName(SH_VOTES);
  const last = sh.getLastRow();
  const counts = {};
  const keyMap = {};
  info.candidates.forEach(c => { counts[c.sbd] = 0; keyMap[sbdKey_(c.sbd)] = c.sbd; });
  let total = 0;
  if (last > 1) {
    const col = sh.getRange(2, 4, last - 1, 1).getValues();
    col.forEach(r => {
      const s = sbdKey_(r[0]);
      if (s in keyMap) { counts[keyMap[s]]++; total++; }
    });
  }
  info.total = total;
  info.hidden = hide;
  info.candidates = info.candidates.map(c => Object.assign({}, c, { votes: hide ? null : counts[c.sbd] }));
  return info;
}

function checkVoted_(device) {
  if (!device) return { ok: true, voted: false };
  const sh = ss_().getSheetByName(SH_VOTES);
  const last = sh.getLastRow();
  if (last < 2) return { ok: true, voted: false };
  const rows = sh.getRange(2, 4, last - 1, 2).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][1]) === device) { const k = sbdKey_(rows[i][0]); const c = getCandidates_().find(x => sbdKey_(x.sbd) === k); return { ok: true, voted: true, sbd: c ? c.sbd : String(rows[i][0]) }; }
  }
  return { ok: true, voted: false };
}

function sbdKey_(s) {
  return String(s == null ? '' : s).trim().replace(/^0+(?=.)/, '');
}

function normId_(s) {
  return String(s || '').toUpperCase().replace(/\s+/g, '');
}

function vote_(body) {
  const cfg = getConfig_();
  const status = (cfg.TRANG_THAI || 'CHUA_MO').toUpperCase();
  if (status !== 'MO') {
    return { ok: false, code: 'CLOSED', error: status === 'DONG' ? 'Cổng bình chọn đã đóng.' : 'Cổng bình chọn chưa mở.' };
  }

  const msv = normId_(body.msv);
  const name = String(body.name || '').trim().slice(0, 80);
  const sbd = String(body.sbd || '').trim();
  const device = String(body.device || '').slice(0, 64);
  const ua = String(body.ua || '').slice(0, 200);

  if (!/^[A-Z0-9]{6,12}$/.test(msv)) return { ok: false, code: 'BAD_ID', error: 'Mã sinh viên / SĐT không hợp lệ (6–12 ký tự chữ hoặc số).' };
  if (name.length < 2) return { ok: false, code: 'BAD_NAME', error: 'Vui lòng nhập họ tên.' };
  if (!getCandidates_().some(c => c.sbd === sbd)) return { ok: false, code: 'BAD_SBD', error: 'Thí sinh không hợp lệ.' };

  const lockDevice = (cfg.KHOA_THIET_BI || 'CO').toUpperCase() === 'CO';
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, code: 'BUSY', error: 'Hệ thống đang đông, vui lòng bấm gửi lại sau vài giây.' };
  try {
    const sh = ss_().getSheetByName(SH_VOTES);
    const last = sh.getLastRow();
    if (last > 1) {
      const rows = sh.getRange(2, 2, last - 1, 4).getValues(); // B..E
      for (let i = 0; i < rows.length; i++) {
        if (normId_(rows[i][0]) === msv || normId_(rows[i][0]) === msv.replace(/^0+/, '')) {
          return { ok: false, code: 'DUP_ID', error: 'Mã ' + msv + ' đã bình chọn rồi. Mỗi người chỉ được 1 phiếu.' };
        }
        if (lockDevice && device && String(rows[i][3]) === device) {
          return { ok: false, code: 'DUP_DEVICE', error: 'Thiết bị này đã được dùng để bình chọn. Mỗi người chỉ được 1 phiếu.' };
        }
      }
    }
    sh.appendRow([new Date(), "'" + msv, name, "'" + sbd, "'" + device, ua]);
    SpreadsheetApp.flush();
    if (device) CacheService.getScriptCache().put(devKey_(device), sbd, 21600);
  } finally {
    lock.releaseLock();
  }
  return { ok: true, sbd: sbd };
}

/* ---- Nút điều khiển nhanh: chọn hàm rồi bấm Chạy ---- */
function moCong() { ss_().getSheetByName(SH_CONFIG).getRange('B5').setValue('MO'); xoaCache_(); }
function dongCong() { ss_().getSheetByName(SH_CONFIG).getRange('B5').setValue('DONG'); xoaCache_(); }
/** Xoá hết phiếu + mọi điện thoại được bầu lại từ đầu + đưa cổng về CHUA_MO */
function xoaHetPhieu() {
  const v = ss_().getSheetByName(SH_VOTES);
  if (v.getLastRow() > 1) v.deleteRows(2, v.getLastRow() - 1);
  PropertiesService.getScriptProperties().setProperty('VONG', String(Date.now()));
  ss_().getSheetByName(SH_CONFIG).getRange('B5').setValue('CHUA_MO');
  xoaCache_();
}

/* ---------------- Cache chịu tải (300+ người cùng lúc) ---------------- */
function getInfoCached_() {
  const c = CacheService.getScriptCache(); const s = c.get('info');
  if (s) return JSON.parse(s);
  const o = getInfo_(); c.put('info', JSON.stringify(o), 8); return o;
}
function getResultsCached_() {
  const c = CacheService.getScriptCache(); const s = c.get('res');
  if (s) return JSON.parse(s);
  const o = getResults_(); c.put('res', JSON.stringify(o), 3); return o;
}
function devKey_(device) {
  const c = CacheService.getScriptCache(); let r = c.get('round');
  if (!r) { r = PropertiesService.getScriptProperties().getProperty('VONG') || '1'; c.put('round', r, 600); }
  return 'd:' + r + ':' + String(device).slice(0, 64);
}
/** Kiểm tra nhanh thiết bị đã bầu chưa (chỉ để hiển thị; chống trùng thật vẫn kiểm tra trên Sheet khi gửi phiếu) */
function votedFast_(device) {
  if (!device) return { ok: true, voted: false };
  const v = CacheService.getScriptCache().get(devKey_(device));
  return v ? { ok: true, voted: true, sbd: v } : { ok: true, voted: false };
}
function xoaCache_() { CacheService.getScriptCache().removeAll(['info', 'res', 'round']); }

/** Tạo/làm mới tab TongHop: số phiếu từng thí sinh (tự cập nhật bằng công thức) */
function taoTabTongHop() {
  const ss = ss_();
  ss.getSheets().forEach(function (s) {
    if (/^(Trang tính|Sheet)\s*\d*$/.test(s.getName()) && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s);
  });
  const t = ss.getSheetByName('TongHop') || ss.insertSheet('TongHop');
  t.clear();
  t.getRange('A1:E1').setValues([['SBD', 'Họ tên', 'Số phiếu', 'Xếp hạng', 'Tỷ lệ']])
    .setFontWeight('bold').setBackground('#f3d48a').setHorizontalAlignment('center');
  t.getRange('A2').setFormula('=FILTER(ThiSinh!A2:B;ThiSinh!A2:A<>"")');
  const f = [];
  for (let r = 2; r <= 21; r++) {
    f.push([
      '=IF(A' + r + '="";"";SUMPRODUCT(TO_TEXT(PhieuBau!$D$2:$D)=TO_TEXT(A' + r + ')))',
      '=IF(A' + r + '="";"";RANK(C' + r + ';$C$2:$C$21))',
      '=IF(OR(A' + r + '="";$C$23=0);"";C' + r + '/$C$23)'
    ]);
  }
  t.getRange('C2:E21').setFormulas(f);
  t.getRange('E2:E21').setNumberFormat('0.0%');
  t.getRange('A23:C23').setValues([['TỔNG', '', '']]).setFontWeight('bold');
  t.getRange('C23').setFormula('=SUM(C2:C21)');
  t.getRange('A25').setValue('Tab này tự cập nhật theo trang PhieuBau. Không sửa tay các ô công thức.').setFontStyle('italic').setFontColor('#777777');
  t.getRange('A2:A21').setNumberFormat('@').setHorizontalAlignment('center');
  t.getRange('C2:E23').setHorizontalAlignment('center');
  t.setFrozenRows(1);
  t.setColumnWidth(1, 60); t.setColumnWidth(2, 200); t.setColumnWidths(3, 3, 100);
  ss.setActiveSheet(t); ss.moveActiveSheet(1);
}
