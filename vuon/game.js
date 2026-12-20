/* Vườn Sao MIRAE 2026 – game chăm vườn của 8 thí sinh */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const CFG = window.GAME_CONFIG || {};
const VC = window.VOTE_CONFIG || {};
const API = (CFG.API_URL || '').trim();
const MOCK = API.indexOf('http') !== 0;

/* ---------- dữ liệu thí sinh ---------- */
const TS = {
  '01': { name: 'Bùi Thị Diệu Hương', lop: 'TAKT15B', hue: 335, hair: '#3a1a12', longHair: true, bottom: 'pants', w: 420, h: 397 },
  '02': { name: 'Nguyễn Thùy Dương', lop: 'TAKT15B', hue: 275, hair: '#1c1a1d', longHair: true, bottom: 'pants', w: 420, h: 387 },
  '05': { name: 'Vũ Quỳnh Chi', lop: 'TAKT15B', hue: 200, hair: '#241c20', longHair: true, bottom: 'pants', w: 420, h: 399 },
  '06': { name: 'Cao Thị Duyến', lop: 'TAKT15B', hue: 20, hair: '#4a2a22', longHair: false, bottom: 'jeans', w: 420, h: 362 },
  '07': { name: 'Lò Lan Anh', lop: 'TAKT16A', hue: 255, hair: '#181619', longHair: true, bottom: 'skirt', w: 420, h: 374 },
  '09': { name: 'Tiêu Kim Ngân', lop: 'TAKT16B', hue: 160, hair: '#231a18', longHair: false, bottom: 'jeans', w: 420, h: 358 },
  '10': { name: 'Lê Phương Nhi', lop: 'TAKT16B', hue: 315, hair: '#2a1712', longHair: true, bottom: 'pants', w: 420, h: 438 },
  '15': { name: 'Hoàng Quỳnh Mai', lop: 'TAKT16A', hue: 42, hair: '#5a3220', longHair: true, bottom: 'pants', w: 420, h: 412 },
};
const ORDER = ['01', '02', '05', '06', '07', '09', '10', '15'];
const STAGES = ['Hạt sao', 'Nảy mầm', 'Cây non', 'Ra nụ sao', 'Kết quả sao'];
const STAGE_IC = ['🌰', '🌱', '🌿', '✨', '⭐'];
const DECOR = [
  ['lantern', '🏮', 'Đèn lồng', 1], ['pots', '🪴', 'Chậu hoa', 1], ['stones', '🪨', 'Lối đá', 1],
  ['bench', '🪑', 'Ghế đá', 2], ['pond', '💠', 'Hồ sao', 2], ['lights', '✨', 'Dây đèn', 2], ['mushroom', '🍄', 'Nấm phát sáng', 2],
  ['table', '☕', 'Bàn trà', 3], ['swing', '🎠', 'Xích đu', 3], ['arch', '🌺', 'Cổng hoa', 3], ['telescope', '🔭', 'Kính thiên văn', 3],
  ['guoc', '👠', 'Guốc pha lê', 4], ['moon', '🌙', 'Trăng', 4],
];
const MIN = 60000;

/* ---------- trạng thái ---------- */
let S = null;               // state từ server
let route = '';             // '' | sbd
let me = load('vs_me') || null;         // {id,name}
let tsCode = load('vs_code') || '';     // mã thí sinh
let tsInfo = null;          // {sbd,name,msg,deco}
let left = null, limit = null;
const DEVICE = load('vs_dev') || (() => { const d = 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); save('vs_dev', d); return d; })();
let queue = [], qTimer = 0, sending = false;

function load(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function toast(t, ms) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => e.classList.remove('on'), ms || 2600); }


/* ---------- buổi trong ngày ---------- */
function slotInfo(now) {
  const d = new Date(now), h = (d.getUTCHours() + 7) % 24;
  let code = 'T', name = 'tối', next = 'sáng mai (từ 5:00)', base = now;
  if (h >= 5 && h < 12) { code = 'S'; name = 'sáng'; next = 'chiều (từ 12:00)'; }
  else if (h >= 12 && h < 18) { code = 'C'; name = 'chiều'; next = 'tối (từ 18:00)'; }
  
  const v = new Date(base + 7 * 3600000);
  return { key: v.getUTCFullYear() + '' + (v.getUTCMonth() + 1) + '' + v.getUTCDate(), name: 'hôm nay', next: 'ngày mai' };
}
let slotSrv = null;
function slotName() { return (slotSrv && slotSrv.name) || (S && S.slot) || slotInfo(Date.now()).name; }
function nextName() { return (slotSrv && slotSrv.next) || (S && S.next) || slotInfo(Date.now()).next; }

/* ---------- API (thật hoặc chế độ thử) ---------- */
function mockDB() {
  let db = load('vs_mock');
  if (!db) {
    db = { gardens: {}, players: {}, status: 'MO', notes: [{ t: Date.now() - 30 * MIN, s: '05', w: 'Nguyễn Minh Anh', p: 0, x: 'Chúc Chi thi thật tốt, toả sáng trên sân khấu nha! 💜', k: 'heart', c: 1 }, { t: Date.now() - 50 * MIN, s: '05', w: 'Trần Hà', p: 0, x: 'Cố lên Chi ơi, cả lớp ủng hộ cậu!', k: 'cloud', c: 2 }, { t: Date.now() - 70 * MIN, s: '05', w: 'Lê Tuấn', p: 1, x: 'Bí mật cổ vũ cậu nè, cố lên!', k: 'mail', c: 4 }] };
    ORDER.forEach((s, i) => db.gardens[s] = { sbd: s, name: TS[s].name, lop: TS[s].lop, water: 0, fert: 0, bug: 0, total: [5, 28, 70, 150, 300, 12, 95, 210][i], lastW: Date.now() - [20, 50, 30, 10, 60, 0, 240, 25][i] * MIN, lastF: Date.now() - [99, 10, 99, 99, 15, 99, 99, 99][i] * MIN, lastB: Date.now() - [10, 100, 30, 50, 20, 0, 140, 5][i] * MIN, msg: i === 2 ? 'Cảm ơn mọi người đã ghé vườn của Chi nha! 💜' : '', coins: [40, 75, 160, 230, 520, 30, 140, 300][i], owned: [[], ['kite'], ['moon', 'bench', 'cat'], ['bunting', 'swing', 'fountain', 'hoodie', 'bow'], ['planet', 'lanterns', 'windmill', 'gazebo', 'lotus', 'heartarch', 'starlamp', 'piano', 'xmastree', 'fox', 'stargown', 'crown', 'wand', 'wings', 'jars', 'petals'], [], ['tent', 'bike', 'aodai', 'flowerclip'], ['balloon', 'well', 'tulips', 'picnic', 'cake', 'dog', 'hanbok', 'beret', 'bouquet']][i], equip: [null, { decor: { skyB: 'kite' } }, { decor: { skyA: 'moon', backR: 'bench', pet: 'cat' } }, { decor: { garland: 'bunting', backL: 'swing', backR: 'fountain' }, outfit: 'hoodie', head: 'bow' }, { decor: { skyA: 'planet', garland: 'lanterns', backL: 'windmill', backR: 'gazebo', pond: 'lotus', arch: 'heartarch', post: 'starlamp', frontL: 'piano', frontR: 'xmastree', pet: 'fox', base: 'jars', path: 'petals' }, outfit: 'stargown', head: 'crown', hand: 'wand', back: 'wings' }, null, { decor: { backL: 'tent', frontL: 'bike' }, outfit: 'aodai', head: 'flowerclip' }, { decor: { skyB: 'balloon', backR: 'well', base: 'tulips', frontL: 'picnic', frontR: 'cake', pet: 'dog' }, outfit: 'hanbok', head: 'beret', hand: 'bouquet' }][i], code: 'MR' + s + 'AB' });
    save('vs_mock', db);
  }
  return db;
}
function mockCall(p) {
  const db = mockDB(), now = Date.now(), sl = slotInfo(now), day = sl.key;
  const thresholds = [15, 40, 90, 160];
  const hangOf = sb => (db.notes || []).filter(n => n.s === sb).slice(0, 36).map(n => [n.k || 'note', n.c || 0, n.p, n.pt || '']);
  const stateOut = () => ({ ok: true, status: db.status, title: 'Vườn Sao MIRAE', limits: { audience: 10, contestant: 0 }, slot: sl.name, next: sl.next, thresholds, gardens: ORDER.map(s => { const g = Object.assign({}, db.gardens[s]); delete g.code; g.hang = hangOf(s); return g; }), totalAll: ORDER.reduce((a, s) => a + db.gardens[s].total, 0), feed: (db.log || [{ t: now - 3 * MIN, who: 'Minh Anh', sbd: '07', acts: 'pub' }, { t: now - 12 * MIN, who: '', sbd: '15', acts: 'priv' }, { t: now - 40 * MIN, who: 'Tuấn', sbd: '02', acts: 'pub' }]).slice(0, 8), now });
  if (p.action === 'state') return stateOut();
  if (p.action === 'me') { const pl = db.players[p.id]; const lim = 10; const used = pl && pl.day === day ? pl.used : 0; return { ok: true, used, left: lim - used, limit: lim, slot: sl.name, next: sl.next }; }
  if (p.action === 'login' || p.action === 'decor' || p.action === 'buy' || p.action === 'equip' || (p.action === 'care' && p.code)) {
    const g = ORDER.map(s => db.gardens[s]).find(x => x.code === String(p.code || '').toUpperCase());
    if (!g) return { ok: false, code: 'BAD_CODE' };
    if (p.action === 'login') return { ok: true, sbd: g.sbd, name: g.name, msg: g.msg };
    if (p.action === 'decor') { g.msg = String(p.msg || '').slice(0, 140); save('vs_mock', db); return { ok: true }; }
    if (p.action === 'buy') { const it = window.SHOP.by[p.id]; if (!it) return { ok: false, code: 'BAD_ITEM' }; g.owned = g.owned || []; if (g.owned.indexOf(it.id) >= 0 || it.price === 0) return { ok: false, code: 'OWNED' }; if (stageOf(g.total).st < it.st) return { ok: false, code: 'LOCKED' }; if ((g.coins || 0) < it.price) return { ok: false, code: 'NO_COINS' }; g.coins -= it.price; g.owned.push(it.id); const e = g.equip || {}; e.decor = e.decor || {}; if (it.kind === 'decor') e.decor[it.slot] = it.id; else e[it.slot] = it.id; g.equip = e; save('vs_mock', db); return { ok: true, coins: g.coins, owned: g.owned, equip: g.equip }; }
    if (p.action === 'equip') { g.equip = p.equip; save('vs_mock', db); return { ok: true, equip: g.equip }; }
    p.id = 'TS' + g.sbd;
  }
  if (p.action === 'notes') { const L = (db.notes || []).filter(n => n.s === p.sbd && !n.x0); const mine = p.code && db.gardens[p.sbd] && db.gardens[p.sbd].code === String(p.code).toUpperCase(); const pub = L.filter(n => !n.p).map(n => ({ t: n.t, who: n.w, text: n.x, k: n.k || 'note', c: n.c || 0, pt: n.pt || '' })); const o = { ok: true, sbd: p.sbd, pub, pubCount: pub.length, privCount: L.length - pub.length }; if (mine) o.priv = L.filter(n => n.p).map(n => ({ t: n.t, text: n.x, k: n.k || 'note', c: n.c || 0, pt: n.pt || '' })); return o; }
  if (p.action === 'note') {
    if (db.status !== 'MO') return { ok: false, code: 'CLOSED' };
    const pl = db.players[p.id] || { day, used: 0 }; if (pl.day !== day) { pl.day = day; pl.used = 0; }
    if (pl.used >= 10) return { ok: false, code: 'NO_TURNS', left: 0, slot: sl.name, next: sl.next };
    const g = db.gardens[p.sbd], st0 = stageOf(g.total).st; g.total++; g.lastW = now; g.coins = (g.coins || 0) + 10;
    const bonus = 0;
    pl.used++; db.players[p.id] = pl; db.notes = [{ t: now, s: p.sbd, w: p.name, p: p.mode === 'priv' ? 1 : 0, x: p.text, k: p.k, c: p.c, pt: p.pt }].concat(db.notes || []);
    db.log = [{ t: now, who: p.mode === 'priv' ? '' : String(p.name).split(' ').pop(), sbd: p.sbd, acts: p.mode === 'priv' ? 'priv' : 'pub' }].concat(db.log || []).slice(0, 10); save('vs_mock', db);
    return { ok: true, left: 10 - pl.used, limit: 10, slot: sl.name, next: sl.next, bonus, text: p.text, mode: p.mode === 'priv' ? 'priv' : 'pub', garden: { sbd: g.sbd, total: g.total, lastW: now, coins: g.coins }, now };
  }
  if (p.action === 'care') {
    if (db.status !== 'MO') return { ok: false, code: 'CLOSED' };
    const lim = p.id.indexOf('TS') === 0 ? 3 : 1;
    const pl = db.players[p.id] || { day, used: 0 }; if (pl.day !== day) { pl.day = day; pl.used = 0; }
    const n = Math.min(p.acts.length, lim - pl.used); if (n <= 0) return { ok: false, code: 'NO_TURNS', left: 0, slot: sl.name, next: sl.next };
    const g = db.gardens[p.sbd];
    const st0 = stageOf(g.total).st;
    p.acts.slice(0, n).forEach(a => { g[a] += 1; g.total += 1; g.coins = (g.coins || 0) + 1; if (a === 'water') g.lastW = now; if (a === 'fert') g.lastF = now; if (a === 'bug') g.lastB = now; });
    let bonus = 0; for (let k = st0 + 1; k <= stageOf(g.total).st; k++) bonus += [0, 30, 50, 80, 120][k]; g.coins += bonus;
    pl.used += n; db.players[p.id] = pl; db.log = [{ t: now, who: String(p.name || 'Bạn').split(' ').pop(), sbd: p.sbd, acts: p.acts.slice(0, n).join(',') }].concat(db.log || []).slice(0, 10); save('vs_mock', db);
    return { ok: true, done: n, left: lim - pl.used, limit: lim, slot: sl.name, next: sl.next, bonus, garden: Object.assign({}, g, { code: undefined }), now };
  }
  return { ok: false, code: 'BAD_REQ' };
}
async function api(p, post) {
  if (MOCK) { await new Promise(r => setTimeout(r, 250)); return mockCall(JSON.parse(JSON.stringify(p))); }
  let url = API, opt = {};
  if (post) opt = { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p) };
  else url += '?' + new URLSearchParams(p).toString();
  for (let i = 0; i < 6; i++) {
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch(url, Object.assign({ signal: ctl.signal, redirect: 'follow' }, opt));
      clearTimeout(to);
      const j = await r.json();
      if (j && j.code === 'BUSY') throw new Error('busy');
      return j;
    } catch (e) { await new Promise(r => setTimeout(r, 600 * Math.pow(1.7, i) + Math.random() * 500)); }
  }
  return { ok: false, code: 'NET' };
}

/* ---------- tính giai đoạn ---------- */
function stageOf(total) {
  return { st: 4, p: 1, lo: 0, hi: null, extra: 1 }; // cây luôn hoàn chỉnh – lời chúc hiện thành note treo trên cây
  const t = (S && S.thresholds && S.thresholds.length) ? S.thresholds : [15, 40, 90, 160];
  let st = 0; while (st < t.length && total >= t[st]) st++;
  const lo = st === 0 ? 0 : t[st - 1], hi = st < t.length ? t[st] : null;
  const p = hi ? (total - lo) / (hi - lo) : Math.min(1, (total - lo) / Math.max(40, lo * .5));
  return { st, p: Math.max(0, Math.min(1, p)), lo, hi, extra: hi ? 0 : Math.min(1, (total - lo) / Math.max(40, lo)) };
}
function lastNote(g) { return Math.max(g.lastW || 0, g.lastF || 0, g.lastB || 0); }
function condition(g, now) {
  // không còn tưới/bón/bắt sâu: cây lấp lánh một lúc sau khi nhận lời chúc
  const l = lastNote(g), fed = !!(l && now - l < 40 * MIN);
  return { wet: false, dry: false, fed, bugs: 0 };
}

/* ---------- vẽ khu vườn (SVG) ---------- */
function hsl(h, s, l, a) { return a == null ? `hsl(${h} ${s}% ${l}%)` : `hsl(${h} ${s}% ${l}% / ${a})`; }
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

function plantSVG(g, hue, cond, big) {
  const { st, p, extra } = stageOf(g.total);
  const x = 262, y = 380, sc = (.86 + .14 * p) * 1.22;
  const leaf = hsl(hue > 180 && hue < 300 ? 150 : 140, 55, cond.dry ? 34 : 42), leaf2 = hsl(150, 60, cond.dry ? 44 : 55);
  const fl = hsl(hue, 90, 72), fl2 = hsl(hue, 95, 86);
  let s = '';
  // đất
  s += `<ellipse cx="${x}" cy="${y + 4}" rx="46" ry="12" fill="${cond.wet ? '#3a2350' : '#6a4a6e'}"/>`;
  s += `<ellipse cx="${x}" cy="${y + 1}" rx="36" ry="7" fill="${cond.wet ? '#4b2d66' : '#87628a'}"/>`;
  if (cond.wet) s += `<ellipse cx="${x - 14}" cy="${y + 3}" rx="9" ry="2.4" fill="#bfefff" opacity=".7" class="glow"/>`;
  let body = '';
  if (st === 0) {
    body += `<ellipse cx="${x}" cy="${y - 4}" rx="9" ry="7" fill="#c89a6a"/><ellipse cx="${x - 3}" cy="${y - 6}" rx="3" ry="2" fill="#f2d2a6"/>`;
    body += `<circle cx="${x}" cy="${y - 6}" r="16" fill="${fl}" opacity=".18" class="glow"/>`;
    if (p > .4) body += `<path d="M${x} ${y - 10} q2 -8 7 -10" stroke="${leaf2}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else if (st === 1) {
    body += `<path d="M${x} ${y} C${x} ${y - 20} ${x + 2} ${y - 30} ${x} ${y - 40}" stroke="${leaf}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    body += `<path d="M${x} ${y - 36} c-18 -10 -30 -2 -32 6 c14 6 26 2 32 -6z" fill="${leaf2}"/><path d="M${x} ${y - 38} c16 -14 30 -8 33 0 c-12 8 -26 6 -33 0z" fill="${leaf}"/>`;
  } else {
    const H = st === 2 ? 95 : st === 3 ? 140 : 175;
    body += `<path d="M${x} ${y} C${x - 6} ${y - H * .35} ${x + 8} ${y - H * .65} ${x} ${y - H}" stroke="#6b4a3a" stroke-width="${st === 2 ? 7 : 11}" fill="none" stroke-linecap="round"/>`;
    const R = rnd(+g.sbd * 97 + 7);
    const nLeaf = st === 2 ? 7 : 0;
    for (let i = 0; i < nLeaf; i++) {
      const t = .25 + i / nLeaf * .75, ly = y - H * t, side = i % 2 ? 1 : -1, len = 26 + R() * 10;
      body += `<path d="M${x} ${ly} c${side * len * .5} -14 ${side * len} -10 ${side * len} 0 c${-side * len * .4} 8 ${-side * len * .8} 6 ${-side * len} 0z" fill="${i % 3 ? leaf : leaf2}"/>`;
    }
    if (st >= 3) {
      const cy = y - H + 10, rw = st === 3 ? 62 : 82, rh = st === 3 ? 52 : 66;
      const blobs = [[0, 0, 1], [-.55, .25, .7], [.55, .25, .72], [-.3, -.4, .65], [.35, -.38, .66], [0, .45, .7]];
      body += blobs.map(([bx, by, br], i) => `<ellipse cx="${x + bx * rw}" cy="${cy + by * rh}" rx="${rw * .62 * br}" ry="${rh * .62 * br}" fill="${i % 2 ? leaf : leaf2}"/>`).join('');
      const nF = st === 3 ? 9 : 14 + Math.round(extra * 12);
      for (let i = 0; i < nF; i++) {
        const a = R() * 6.283, rr = Math.sqrt(R()), fx = x + Math.cos(a) * rw * .8 * rr, fy = cy + Math.sin(a) * rh * .8 * rr;
        if (st === 3) body += `<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="5" fill="${fl}"/><circle cx="${(fx - 1.5).toFixed(1)}" cy="${(fy - 1.5).toFixed(1)}" r="2" fill="${fl2}"/>`;
        else body += star5(fx, fy, 8 + R() * 4, fl, fl2, i);
      }
      if (st === 4) body += `<ellipse cx="${x}" cy="${cy}" rx="${rw * 1.25}" ry="${rh * 1.2}" fill="${fl}" opacity=".16" class="glow"/>`;
    }
  }
  s += `<g class="${cond.dry ? 'droop' : 'sway'}"><g transform="translate(${x} ${y}) scale(${sc.toFixed(3)}) translate(${-x} ${-y})">${body}</g></g>`;
  // sâu
  for (let i = 0; i < cond.bugs; i++) {
    const bx = x + [-30, 26, -8][i], by = y - [40, 70, 100][i] * (st >= 3 ? 1.2 : st === 2 ? .8 : .45);
    s += `<g class="wig nos"><ellipse cx="${bx}" cy="${by}" rx="8" ry="6.5" fill="#e8344c"/><path d="M${bx} ${by - 6.5} v13" stroke="#2a0a14" stroke-width="1.4"/><circle cx="${bx - 3.5}" cy="${by - 1}" r="1.6" fill="#2a0a14"/><circle cx="${bx + 3.5}" cy="${by + 2}" r="1.6" fill="#2a0a14"/><circle cx="${bx}" cy="${by - 7.5}" r="3" fill="#2a0a14"/></g>`;
  }
  // bón phân: lấp lánh
  if (cond.fed) for (let i = 0; i < 8; i++) { const a = i * .785; s += `<path class="tw" style="animation-delay:-${(i * .3).toFixed(1)}s" d="${sparkPath(x + Math.cos(a) * 60, y - 70 + Math.sin(a) * 50, 5)}" fill="#ffe7a3"/>`; }
  return s;
}
function star5(cx, cy, r, c1, c2, i, cls) {
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .48 : r; d += (k ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
  return `<path d="${d}Z" fill="${c1}" stroke="${c2}" stroke-width="${(r * .22).toFixed(1)}" stroke-linejoin="round"${cls ? ` class="${cls}" style="animation-delay:-${(i * .37 % 2.2).toFixed(2)}s"` : ''}/>`;
}
function sparkPath(x, y, r) { return `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`; }

/* ---------- giấy note: hình dạng & màu ---------- */
const PAPER_K = ['note', 'heart', 'star', 'cloud', 'flower', 'circle', 'tag', 'mail', 'moon', 'leaf'];
const PAPER_NAME = { note: 'Giấy note', heart: 'Trái tim', star: 'Ngôi sao', cloud: 'Đám mây', flower: 'Bông hoa', circle: 'Tròn', tag: 'Thẻ treo', mail: 'Phong thư', moon: 'Trăng', leaf: 'Chiếc lá' };
const PAPER_C = ['#fff3a8', '#ffd0e6', '#cfeaff', '#d6ffd8', '#e6d6ff', '#ffe0c2'];
const PAPER_C2 = ['#f0c94a', '#f08cbc', '#79b8ef', '#6fcf86', '#a98cf0', '#f2a56b'];
/* vẽ 1 tờ giấy (tâm 0,0, cỡ ~r) */
const PAPER_PAT = ['', 'dots', 'stripe', 'grid', 'heart', 'star', 'wave'];
const PAT_NAME = { '': 'Trơn', dots: 'Chấm bi', stripe: 'Kẻ sọc', grid: 'Ô caro', heart: 'Trái tim', star: 'Ngôi sao', wave: 'Gợn sóng' };
function paperGeo(k, r, at, e, sw) {
  if (k === 'heart') return `<path d="M0 ${r * .9}C${-r * 1.3} ${r * .1} ${-r * 1.05} ${-r * 1.05} 0 ${-r * .45}C${r * 1.05} ${-r * 1.05} ${r * 1.3} ${r * .1} 0 ${r * .9}Z" ${at}/>`;
  if (k === 'star') { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r * 1.05; p += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(1) + ' ' + (Math.sin(a) * q).toFixed(1); } return `<path d="${p}Z" ${at}/>`; }
  if (k === 'cloud') return `<path d="M${-r * .9} ${r * .5}A${r * .42} ${r * .42} 0 0 1 ${-r * .7} ${-r * .15}A${r * .5} ${r * .5} 0 0 1 ${r * .05} ${-r * .55}A${r * .45} ${r * .45} 0 0 1 ${r * .8} ${-r * .05}A${r * .35} ${r * .35} 0 0 1 ${r * .85} ${r * .5}Z" ${at}/>`;
  if (k === 'flower') { let d = ''; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; d += `<circle cx="${(Math.cos(a) * r * .55).toFixed(1)}" cy="${(Math.sin(a) * r * .55).toFixed(1)}" r="${(r * .5).toFixed(1)}" ${at}/>`; } return d; }
  if (k === 'circle') return `<circle r="${r * .95}" ${at}/>`;
  if (k === 'tag') return `<path d="M${-r * .7} ${-r * .55}L${r * .2} ${-r * .95}L${r * .95} ${-r * .2}L${r * .55} ${r * .7}L${-r * .5} ${r * .95}Z" ${at}/>`;
  if (k === 'mail') return `<rect x="${-r}" y="${-r * .65}" width="${r * 2}" height="${r * 1.3}" rx="${r * .15}" ${at}/>`;
  if (k === 'moon') return `<path d="M${r * .35} ${-r * .95}A${r} ${r} 0 1 0 ${r * .35} ${r * .95}A${r * .78} ${r * .78} 0 1 1 ${r * .35} ${-r * .95}Z" ${at}/>`;
  if (k === 'leaf') return `<path d="M0 ${-r}C${r * .95} ${-r * .4} ${r * .8} ${r * .6} 0 ${r}C${-r * .8} ${r * .6} ${-r * .95} ${-r * .4} 0 ${-r}Z" ${at}/>`;
  return `<path d="M${-r * .9} ${-r * .9}H${r * .9}V${r * .45}L${r * .45} ${r * .9}H${-r * .9}Z" ${at}/>`;
}
/* vẽ 1 tờ giấy (tâm 0,0, cỡ ~r), pat = hoa văn */
function paperShape(k, c, r, priv, pat) {
  const f = PAPER_C[c] || PAPER_C[0], e = PAPER_C2[c] || PAPER_C2[0], sw = (r * .12).toFixed(1);
  let d = paperGeo(k, r, `fill="${f}" stroke="${e}" stroke-width="${sw}" stroke-linejoin="round"`);
  if (pat && PAPER_PAT.indexOf(pat) > 0) d += paperGeo(k, r, `fill="url(#pt-${pat})"`);
  if (k === 'flower') d += `<circle r="${(r * .38).toFixed(1)}" fill="#fff8d0" stroke="${e}" stroke-width="${sw}"/>`;
  else if (k === 'circle') d += `<circle r="${r * .72}" fill="none" stroke="${e}" stroke-width="${(r * .06).toFixed(1)}" stroke-dasharray="${(r * .18).toFixed(1)} ${(r * .14).toFixed(1)}"/>`;
  else if (k === 'tag') d += `<circle cx="${r * .3}" cy="${-r * .4}" r="${(r * .14).toFixed(1)}" fill="#fff"/>`;
  else if (k === 'mail') d += `<path d="M${-r} ${-r * .6}L0 ${r * .15}L${r} ${-r * .6}" fill="none" stroke="${e}" stroke-width="${sw}"/>`;
  else if (k === 'leaf') d += `<path d="M0 ${-r * .7}V${r * .8}" stroke="${e}" stroke-width="${(r * .08).toFixed(1)}"/>`;
  else if (k === 'note' || !k) d += `<path d="M${r * .9} ${r * .45}H${r * .45}V${r * .9}" fill="${e}" opacity=".55"/>`;
  if (priv) d += `<circle cx="${r * .45}" cy="${r * .45}" r="${(r * .3).toFixed(1)}" fill="#d9465f" stroke="#fff" stroke-width="${(r * .08).toFixed(1)}"/>`;
  return d;
}
function paperIcon(k, c, sz, pat) { return `<svg viewBox="-14 -14 28 28" width="${sz || 26}" height="${sz || 26}">${paperShape(k, c, 11, 0, pat)}</svg>`; }

/* Cây Sao: quả là những ngôi sao */
function plantSVG(g, hue, cond) {
  const { st, p, extra } = stageOf(g.total);
  const x = 262, y = 384, sc = (.86 + .14 * p) * 1.15;
  const dry = cond.dry;
  const lf = dry ? '#5f9f88' : '#2fd6a8', lf2 = dry ? '#7ab39c' : '#7ff5cf', can = dry ? '#3f7f74' : '#15a88f', can2 = dry ? '#4f9584' : '#2fcfae';
  const fr = '#ffd95a', fr2 = '#fff6c8', frH = hsl(hue, 100, 78), bud = '#fff2c2';
  let s = '';
  s += `<ellipse cx="${x}" cy="${y + 4}" rx="48" ry="12" fill="${cond.wet ? '#3a2350' : '#6a4a6e'}"/>`;
  s += `<ellipse cx="${x}" cy="${y + 1}" rx="38" ry="7" fill="${cond.wet ? '#4b2d66' : '#87628a'}"/>`;
  if (cond.wet) s += `<ellipse cx="${x - 16}" cy="${y + 3}" rx="10" ry="2.4" fill="#bfefff" opacity=".7" class="glow"/>`;
  let b = '';
  if (st === 0) {
    b += `<circle cx="${x}" cy="${y - 4}" r="20" fill="${fr}" opacity=".22" class="glow"/>` + star5(x, y - 4, 9, bud, fr, 0);
    if (p > .45) b += `<path d="M${x} ${y - 12} q1 -9 7 -12" stroke="${lf2}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else if (st === 1) {
    b += `<path d="M${x} ${y} C${x - 2} ${y - 18} ${x + 3} ${y - 30} ${x} ${y - 44}" stroke="${lf}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    b += `<path d="M${x} ${y - 30} c-18 -10 -30 -2 -32 6 c14 6 26 2 32 -6z" fill="${lf2}"/><path d="M${x} ${y - 34} c16 -14 30 -8 33 0 c-12 8 -26 6 -33 0z" fill="${lf}"/>`;
    b += `<circle cx="${x}" cy="${y - 48}" r="12" fill="${fr}" opacity=".25" class="glow"/>` + star5(x, y - 48, 7, bud, fr, 1);
  } else {
    const H = st === 2 ? 100 : st === 3 ? 140 : 172;
    b += `<path d="M${x - (st === 2 ? 4 : 9)} ${y} C${x - 8} ${y - H * .4} ${x + 8} ${y - H * .65} ${x} ${y - H}" stroke="#7a5640" stroke-width="${st === 2 ? 8 : 14}" fill="none" stroke-linecap="round"/>`;
    if (st >= 3) b += `<path d="M${x + 2} ${y - H * .5} q24 -14 34 -34 M${x - 2} ${y - H * .62} q-22 -10 -32 -30" stroke="#7a5640" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    const R = rnd(+g.sbd * 97 + 7);
    if (st === 2) {
      for (let i = 0; i < 8; i++) {
        const t = .2 + i / 8 * .8, ly = y - H * t, side = i % 2 ? 1 : -1, len = 28 + R() * 10;
        b += `<path d="M${x} ${ly} c${side * len * .5} -16 ${side * len} -12 ${side * len} 0 c${-side * len * .4} 9 ${-side * len * .8} 7 ${-side * len} 0z" fill="${i % 3 ? lf : lf2}"/>`;
      }
      [[-18, -.55], [20, -.75], [0, -1.04]].forEach(([dx, t], i) => b += star5(x + dx, y + H * t, 5.5, bud, '#f3d48a', i));
    } else {
      const cy = y - H + 12, rw = st === 3 ? 66 : 86, rh = st === 3 ? 54 : 66;
      const blobs = [[0, 0, 1], [-.6, .25, .72], [.6, .25, .74], [-.32, -.42, .68], [.36, -.4, .7], [0, .48, .7]];
      b += blobs.map(([bx, by, br], i) => `<ellipse cx="${x + bx * rw}" cy="${cy + by * rh}" rx="${rw * .62 * br}" ry="${rh * .62 * br}" fill="${i % 2 ? can : can2}"/>`).join('');
      b += `<ellipse cx="${x - rw * .3}" cy="${cy - rh * .3}" rx="${rw * .35}" ry="${rh * .2}" fill="#c8fff0" opacity=".55"/>`;
      
      // lời chúc treo trên cây (mới nhất trước), thiếu thì thêm vài quả sao cho cây không trống
      const H2 = (g.hang || []).slice(0, 36), RP = rnd(+g.sbd * 131 + 3), spots = [];
      for (let i = 0; i < H2.length; i++) { let fx, fy, ok = false; for (let tr = 0; tr < 14 && !ok; tr++) { const a = RP() * 6.283, rr = .25 + Math.sqrt(RP()) * .68; fx = x + Math.cos(a) * rw * rr; fy = cy + Math.sin(a) * rh * rr * .9 + 8; ok = spots.every(q => Math.hypot(q[0] - fx, q[1] - fy) > 19); } spots.push([fx, fy]);
        const h = H2[i], len = 7 + RP() * 9, rot = (RP() - .5) * 26, cls = i === 0 && g._newNote ? ' hnew' : '';
        b += `<g class="hng${cls}"><path d="M${fx.toFixed(1)} ${(fy - 6).toFixed(1)}V${(fy + len).toFixed(1)}" stroke="#fff6c8" stroke-width="1.1" opacity=".9"/><g transform="translate(${fx.toFixed(1)} ${(fy + len + 9).toFixed(1)}) rotate(${rot.toFixed(0)})">${paperShape(h[0], h[1], 9.5, h[2], h[3])}</g>${star5(fx, fy - 6, 3.2, '#fff6c8', '#ffd95a', i)}</g>`; }
      const nF = Math.max(0, 8 - H2.length);
      for (let i = 0; i < nF; i++) {
        const a = R() * 6.283, rr = Math.sqrt(R()) * .85, fx = x + Math.cos(a) * rw * rr, fy = cy + Math.sin(a) * rh * rr;
        if (st === 3) b += star5(fx, fy, 6, bud, '#e9c46a', i);
        else {
          const hang = fy > cy + rh * .2, sz = 9 + R() * 4;
          if (hang) b += `<g class="swg" style="animation-delay:-${(R() * 3).toFixed(1)}s;transform-origin:${fx.toFixed(1)}px ${(fy - 12).toFixed(1)}px"><path d="M${fx.toFixed(1)} ${(fy - 12).toFixed(1)} V${(fy + 4).toFixed(1)}" stroke="${fr2}" stroke-width="1.2"/><circle class="nos" cx="${fx.toFixed(1)}" cy="${(fy + 14).toFixed(1)}" r="${sz * 1.6}" fill="${fr}" opacity=".25"/>${star5(fx, fy + 14, sz, i % 3 === 2 ? frH : fr, fr2, i, 'tw2')}</g>`;
          else b += `<circle class="nos" cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="${sz * 1.5}" fill="${fr}" opacity=".22"/>` + star5(fx, fy, sz, i % 3 === 2 ? frH : fr, fr2, i, 'tw2');
        }
      }
    }
  }
  s += `<g class="${dry ? 'droop' : 'sway'}"><g transform="translate(${x} ${y}) scale(${sc.toFixed(3)}) translate(${-x} ${-y})">${b}</g></g>`;
  for (let i = 0; i < cond.bugs; i++) {
    const bx = x + [-30, 28, -6][i], by = y - [44, 74, 104][i] * (st >= 3 ? 1.25 : st === 2 ? .85 : .45);
    s += `<g class="wig nos"><ellipse cx="${bx}" cy="${by}" rx="8" ry="6.5" fill="#e8344c"/><path d="M${bx} ${by - 6.5} v13" stroke="#2a0a14" stroke-width="1.4"/><circle cx="${bx - 3.5}" cy="${by - 1}" r="1.6" fill="#2a0a14"/><circle cx="${bx + 3.5}" cy="${by + 2}" r="1.6" fill="#2a0a14"/><circle cx="${bx}" cy="${by - 7.5}" r="3" fill="#2a0a14"/></g>`;
  }
  if (cond.fed) for (let i = 0; i < 8; i++) { const a = i * .785; s += `<path class="tw nos" style="animation-delay:-${(i * .3).toFixed(1)}s" d="${sparkPath(x + Math.cos(a) * 64, y - 80 + Math.sin(a) * 54, 5)}" fill="#ffe7a3"/>`; }
  return s;
}

/* Nội thất trang trí (theo vị trí đặt) */
function decorSVG(id, hue) {
  const fl = hsl(hue, 90, 74), fl2 = hsl(hue, 80, 62);
  const sp = (x, y, r, c, d) => `<path class="tw" style="animation-delay:-${d || 0}s" d="${sparkPath(x, y, r)}" fill="${c || '#fff'}"/>`;
  switch (id) {
    /* bầu trời */
    case 'moon': return `<g><circle cx="345" cy="150" r="46" fill="#fff3c4" opacity=".12" class="glow"/><circle cx="345" cy="150" r="26" fill="#fff6d8"/><circle cx="356" cy="144" r="24" fill="#22125a" opacity=".55"/></g>`;
    case 'comet': return `<g class="drift"><path d="M300 170 Q340 140 370 118" stroke="#cfe8ff" stroke-width="10" stroke-linecap="round" opacity=".35"/><path d="M310 164 Q340 142 370 118" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><circle cx="372" cy="116" r="9" fill="#fff6d8"/><circle cx="372" cy="116" r="18" fill="#cfe8ff" opacity=".3" class="glow"/></g>`;
    case 'planet': return `<g class="bob2"><circle cx="345" cy="150" r="22" fill="${fl}"/><circle cx="338" cy="143" r="7" fill="#fff" opacity=".35"/><ellipse cx="345" cy="152" rx="38" ry="9" fill="none" stroke="#ffe7a3" stroke-width="4" transform="rotate(-14 345 152)"/></g>`;
    case 'balloon': return `<g class="bob2"><path d="M62 112 C40 112 38 150 62 168 C86 150 84 112 62 112Z" fill="${fl}"/><path d="M62 112 C54 120 54 156 62 168 C70 156 70 120 62 112Z" fill="#fff3c4"/><path d="M54 166 L56 178 M70 166 L68 178" stroke="#7a5640" stroke-width="1.4"/><rect x="54" y="178" width="16" height="11" rx="2" fill="#b07a4a"/></g>`;
    case 'kite': return `<g class="drift"><path d="M70 110 L88 132 L70 160 L52 132Z" fill="${fl}"/><path d="M70 110 V160 M52 132 H88" stroke="#fff" stroke-width="1.5"/><path d="M70 160 q-8 14 4 24 q10 10 0 24" stroke="#fff" stroke-width="1.5" fill="none"/>${[176, 192, 206].map((y, i) => `<path d="M${68 + (i % 2) * 6} ${y} l5 -3 v6z" fill="${i % 2 ? '#ffd6f0' : '#fff3c4'}"/>`).join('')}</g>`;
    case 'whale': return `<g class="drift"><path d="M28 150 Q40 118 84 124 Q112 128 118 146 Q122 152 112 156 Q80 166 44 160 Q30 158 28 150Z" fill="#cfe2ff"/><path d="M28 150 L12 136 L16 156Z" fill="#cfe2ff"/><circle cx="104" cy="140" r="2.6" fill="#2a1440"/><path d="M60 156 q14 4 30 0" stroke="#a9c3f0" stroke-width="2" fill="none"/><path d="M92 120 q-2 -12 6 -16 M96 120 q6 -10 12 -8" stroke="#cfe8ff" stroke-width="2" fill="none"/></g>`;
    case 'rainbow': return `<g opacity=".8">${['#ff9fb4', '#ffd36b', '#fff3a8', '#9fe6c2', '#8ecbff', '#c79bff'].map((c, i) => `<path d="M${30 + i * 7} 330 A${170 - i * 7} ${150 - i * 7} 0 0 1 ${370 - i * 7} 330" stroke="${c}" stroke-width="7" fill="none"/>`).join('')}</g>`;
    case 'lights': { let s = `<path d="M0 116 Q100 162 200 122 Q300 162 400 116" stroke="#6b5a9a" stroke-width="1.6" fill="none"/>`; for (let i = 0; i < 15; i++) { const tx = 14 + i * 26, ty = tx < 200 ? 116 + Math.sin(tx / 200 * Math.PI) * 30 : 122 + Math.sin((tx - 200) / 200 * Math.PI) * 28; s += `<circle cx="${tx}" cy="${ty + 4}" r="4" fill="${['#ffe7a3', fl, '#8ee8f5'][i % 3]}" class="tw" style="animation-delay:-${(i * .27).toFixed(2)}s"/>`; } return s; }
    case 'bunting': { let s = `<path d="M0 116 Q100 162 200 122 Q300 162 400 116" stroke="#6b5a9a" stroke-width="1.6" fill="none"/>`; for (let i = 0; i < 16; i++) { const tx = 6 + i * 25, ty = tx < 200 ? 116 + Math.sin(tx / 200 * Math.PI) * 30 : 122 + Math.sin((tx - 200) / 200 * Math.PI) * 28; s += `<path d="M${tx - 8} ${ty} h16 l-8 16z" fill="${['#ff9fb4', '#fff3a8', '#8ecbff', fl][i % 4]}"/>`; } return s; }
    case 'lanterns': { let s = `<path d="M0 116 Q100 162 200 122 Q300 162 400 116" stroke="#6b5a9a" stroke-width="1.6" fill="none"/>`; for (let i = 0; i < 8; i++) { const tx = 24 + i * 50, ty = tx < 200 ? 116 + Math.sin(tx / 200 * Math.PI) * 30 : 122 + Math.sin((tx - 200) / 200 * Math.PI) * 28; s += `<g class="swg" style="transform-origin:${tx}px ${ty}px;animation-delay:-${i * .4}s"><path d="M${tx} ${ty} v5" stroke="#6b5a9a"/><circle cx="${tx}" cy="${ty + 14}" r="14" fill="#ffb07a" opacity=".22" class="glow"/><ellipse cx="${tx}" cy="${ty + 14}" rx="8" ry="10" fill="#ff7a5a"/><rect x="${tx - 4}" y="${ty + 3}" width="8" height="3" fill="#ffd36b"/></g>`; } return s; }
    /* góc trái */
    case 'swing': return `<g><path d="M14 170 h44" stroke="#8a6ab8" stroke-width="6" stroke-linecap="round"/><path d="M14 170 V372 M58 170 V372" stroke="#8a6ab8" stroke-width="4"/><g class="swg" style="transform-origin:36px 172px"><path d="M24 172 V318 M48 172 V318" stroke="#d9c7ff" stroke-width="1.8"/><rect x="18" y="316" width="36" height="7" rx="3" fill="${fl}"/></g></g>`;
    case 'telescope': return `<g transform="translate(-148 -10)"><path d="M190 328 L176 362 M190 328 L204 362 M190 328 V362" stroke="#b9a6e0" stroke-width="3" stroke-linecap="round"/><g transform="rotate(-28 190 322)"><rect x="166" y="314" width="48" height="14" rx="6" fill="#efe6ff"/><rect x="208" y="312" width="12" height="18" rx="4" fill="${fl}"/><rect x="160" y="317" width="8" height="8" rx="2" fill="#b9a6e0"/></g></g>`;
    case 'windmill': return `<g><path d="M30 372 L36 250 h12 L54 372Z" fill="#efe6ff"/><path d="M36 300 h12 v18 h-12z" fill="${fl2}"/><path d="M34 252 l8 -12 l8 12z" fill="${fl}"/><g class="spin" style="transform-origin:42px 256px">${[0, 1, 2, 3].map(k => `<path d="M42 256 L${42 + Math.cos(k * 1.5708) * 46} ${256 + Math.sin(k * 1.5708) * 46} L${42 + Math.cos(k * 1.5708 + .35) * 40} ${256 + Math.sin(k * 1.5708 + .35) * 40}Z" fill="#fff8fd" stroke="#cbbde8"/>`).join('')}</g><circle cx="42" cy="256" r="4" fill="#8a6ab8"/></g>`;
    case 'tent': return `<g><path d="M6 372 L46 300 L86 372Z" fill="${fl}"/><path d="M46 300 L36 372 h20Z" fill="#2b1a5a" opacity=".7"/><path d="M46 300 L56 372" stroke="#fff" stroke-width="2"/><path d="M46 300 v-10 l10 4 l-10 4" fill="#ffe7a3"/>${sp(70, 330, 4, '#fff3c4', 1)}</g>`;
    /* góc phải */
    case 'bench': return `<g><rect x="294" y="344" width="64" height="6" rx="3" fill="#cbbde8"/><rect x="294" y="358" width="64" height="7" rx="3" fill="#b7a7d8"/><rect x="300" y="365" width="5" height="13" fill="#8e7cb8"/><rect x="347" y="365" width="5" height="13" fill="#8e7cb8"/></g>`;
    case 'fountain': return `<g><ellipse cx="332" cy="370" rx="40" ry="11" fill="#b9a6e0"/><ellipse cx="332" cy="366" rx="34" ry="8" fill="#7fc8f0"/><rect x="327" y="332" width="10" height="34" fill="#efe6ff"/><ellipse cx="332" cy="332" rx="18" ry="5" fill="#efe6ff"/><path d="M332 330 q-14 -26 -24 -2 M332 330 q14 -26 24 -2 M332 330 v-20" stroke="#bfefff" stroke-width="3" fill="none" class="glow"/>${sp(312, 350, 3, '#fff', .3)}${sp(352, 344, 3, '#fff', 1.1)}</g>`;
    case 'well': return `<g><ellipse cx="330" cy="372" rx="26" ry="7" fill="#9a86c8"/><path d="M304 372 v-26 h52 v26" fill="#cbbde8"/><path d="M304 346 h52" stroke="#efe6ff" stroke-width="5"/><path d="M308 346 V302 M352 346 V302" stroke="#8e7cb8" stroke-width="4"/><path d="M298 306 L330 284 L362 306Z" fill="${fl2}"/><circle cx="330" cy="358" r="14" fill="#8ee8f5" opacity=".25" class="glow"/>${sp(330, 330, 4, '#fff3c4', .5)}</g>`;
    case 'fairyhouse': return `<g><rect x="306" y="328" width="48" height="46" rx="8" fill="#fff3dc"/><path d="M296 334 Q330 270 364 334Z" fill="#e2555e"/>${[[312, 316], [330, 300], [346, 318], [322, 326]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="#fff"/>`).join('')}<path d="M322 374 v-18 a8 8 0 0 1 16 0 v18z" fill="#b07a4a"/><circle cx="345" cy="346" r="6" fill="#ffe7a3"/><circle cx="345" cy="346" r="12" fill="#ffe7a3" opacity=".3" class="glow"/></g>`;
    case 'gazebo': return `<g><ellipse cx="330" cy="374" rx="44" ry="8" fill="#b9a6e0"/><path d="M294 374 V318 M366 374 V318 M318 374 V322 M342 374 V322" stroke="#efe6ff" stroke-width="4"/><path d="M284 320 Q330 262 376 320Z" fill="${fl}"/><path d="M284 320 Q330 312 376 320" stroke="#fff" stroke-width="3" fill="none"/><path d="M330 272 v-10" stroke="#efe6ff" stroke-width="3"/>${star5(330, 258, 7, '#ffd95a', '#fff6c8', 1, 'tw2')}</g>`;
    /* hồ */
    case 'pond': return `<g><ellipse cx="62" cy="362" rx="60" ry="14" fill="#2f5ca8"/><ellipse cx="62" cy="360" rx="52" ry="10" fill="#5fa8e6" opacity=".85"/><ellipse cx="40" cy="360" rx="7" ry="3" fill="#7fd6a6"/><circle cx="42" cy="358" r="2.5" fill="#ffd6f0"/>${[52, 78, 96].map((px, i) => `<path class="tw" style="animation-delay:-${i * .7}s" d="${sparkPath(px, 358 + (i % 2) * 3, 3.5)}" fill="#fff"/>`).join('')}</g>`;
    case 'lotus': return `<g><ellipse cx="62" cy="362" rx="60" ry="14" fill="#2f7a8a"/><ellipse cx="62" cy="360" rx="52" ry="10" fill="#5fc0c8" opacity=".85"/>${[[34, 360], [70, 356], [92, 364]].map(([a, b], i) => `<ellipse cx="${a}" cy="${b}" rx="9" ry="3.5" fill="#6fd29a"/><path d="M${a - 5} ${b - 1} q5 -10 10 0 q-5 -4 -10 0z" fill="${i % 2 ? '#ffd6f0' : '#ff9fc4'}"/>`).join('')}</g>`;
    /* quanh cây */
    case 'arch': return `<g><path d="M182 380 V236 a80 80 0 0 1 160 0 V380" stroke="#8a6ab8" stroke-width="7" fill="none"/>${Array.from({ length: 16 }, (_, i) => { const a = Math.PI + i / 15 * Math.PI, cx = 262 + Math.cos(a) * 80, cy = 236 + Math.sin(a) * 80; return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="7" fill="${i % 2 ? fl : '#ffd6f0'}"/>`; }).join('')}${[262, 292, 322, 352].map(yy => `<circle cx="182" cy="${yy}" r="6" fill="${fl}"/><circle cx="342" cy="${yy + 10}" r="6" fill="#ffd6f0"/>`).join('')}</g>`;
    case 'heartarch': return `<g><path d="M262 230 C232 180 172 200 186 260 C194 300 230 330 262 360 C294 330 330 300 338 260 C352 200 292 180 262 230Z" fill="none" stroke="#ff8fc0" stroke-width="8"/>${Array.from({ length: 14 }, (_, i) => { const t = i / 13, a = Math.PI * (1 + t); return `<circle cx="${(262 + Math.cos(a) * 74).toFixed(1)}" cy="${(250 + Math.sin(a) * 50).toFixed(1)}" r="5" fill="${i % 2 ? '#fff' : '#ffd6f0'}"/>`; }).join('')}<path d="M182 380 V262 M342 380 V262" stroke="#ff8fc0" stroke-width="5"/></g>`;
    /* cột đèn */
    case 'lantern': return `<g><path d="M382 372 V286" stroke="#4a3a6a" stroke-width="4"/><path d="M382 288 h-14" stroke="#4a3a6a" stroke-width="3"/><circle cx="366" cy="304" r="24" fill="#ffb07a" opacity=".2" class="glow"/><ellipse cx="366" cy="304" rx="11" ry="14" fill="#ff8a6a"/><path d="M359 296 q7 8 0 16 M373 296 q-7 8 0 16" stroke="#e8664a" stroke-width="1.2" fill="none"/><rect x="361" y="288" width="10" height="4" fill="#c9a24a"/></g>`;
    case 'starlamp': return `<g><path d="M378 374 V278" stroke="#efe6ff" stroke-width="5"/><ellipse cx="378" cy="374" rx="10" ry="3" fill="#cbbde8"/><circle cx="378" cy="268" r="26" fill="#ffe7a3" opacity=".3" class="glow"/>${star5(378, 268, 13, '#ffd95a', '#fff6c8', 2, 'tw2')}</g>`;
    case 'signpost': return `<g><path d="M372 374 V300" stroke="#9a6a4a" stroke-width="5"/><rect x="340" y="296" width="56" height="24" rx="5" fill="#fff8fd" stroke="#9a6a4a" stroke-width="2"/><text x="368" y="313" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="900" font-size="10" fill="#c23b86">Vườn Sao</text></g>`;
    /* gốc cây */
    case 'mushroom': return [[188, 378, .8], [346, 388, .9], [364, 394, .6]].map(([mx, my, k]) => `<g><circle cx="${mx}" cy="${my - 10 * k}" r="${16 * k}" fill="#8ee8f5" opacity=".18" class="glow"/><rect x="${mx - 3 * k}" y="${my - 10 * k}" width="${6 * k}" height="${10 * k}" rx="2" fill="#f2eaff"/><path d="M${mx - 11 * k} ${my - 9 * k} a${11 * k} ${9 * k} 0 0 1 ${22 * k} 0z" fill="#8ee8f5"/><circle cx="${mx - 4 * k}" cy="${my - 13 * k}" r="${1.8 * k}" fill="#fff"/><circle cx="${mx + 4 * k}" cy="${my - 11 * k}" r="${1.4 * k}" fill="#fff"/></g>`).join('');
    case 'pots': return [[204, 406, '#ffd6f0'], [312, 410, fl]].map(([px, py, c]) => `<g><path d="M${px - 11} ${py - 10} h22 l-3 16 h-16z" fill="#c98a6a"/><rect x="${px - 13}" y="${py - 13}" width="26" height="5" rx="2" fill="#e0a07e"/><circle cx="${px - 6}" cy="${py - 18}" r="5" fill="${c}"/><circle cx="${px + 5}" cy="${py - 20}" r="5.5" fill="${c}"/><circle cx="${px}" cy="${py - 25}" r="5" fill="${c}"/><circle cx="${px}" cy="${py - 20}" r="2.2" fill="#fff3b0"/></g>`).join('');
    case 'tulips': return [196, 206, 216, 306, 316, 326].map((tx, i) => `<path d="M${tx} 404 v-14" stroke="#3f9c6a" stroke-width="2"/><path d="M${tx - 5} 390 q0 -10 5 -8 q5 -2 5 8 q-5 4 -10 0z" fill="${['#ff8fc0', '#fff3a8', fl][i % 3]}"/>`).join('');
    case 'jars': return [[200, 404], [318, 408]].map(([jx, jy], i) => `<g><circle cx="${jx}" cy="${jy - 10}" r="16" fill="#fff3b0" opacity=".25" class="glow"/><rect x="${jx - 9}" y="${jy - 20}" width="18" height="20" rx="5" fill="rgba(220,240,255,.55)" stroke="#fff" stroke-width="1.5"/><rect x="${jx - 7}" y="${jy - 24}" width="14" height="5" rx="2" fill="#b07a4a"/>${sp(jx - 3, jy - 12, 2.5, '#fff3b0', i)}${sp(jx + 3, jy - 7, 2, '#fff3b0', i + .7)}</g>`).join('');
    /* lối đi */
    case 'stones': return [[222, 412, 13], [244, 426, 15], [218, 438, 14]].map(([sx, sy, r]) => `<ellipse cx="${sx}" cy="${sy}" rx="${r}" ry="${r * .42}" fill="#b4a3dc"/><ellipse cx="${sx - 2}" cy="${sy - 1}" rx="${r * .6}" ry="${r * .22}" fill="#d6cbf0"/>`).join('');
    case 'planks': return [[214, 408], [226, 420], [216, 432]].map(([px, py]) => `<rect x="${px}" y="${py}" width="38" height="9" rx="3" fill="#c99a6e" transform="rotate(-8 ${px} ${py})"/><path d="M${px + 4} ${py + 4} h30" stroke="#a8784e" stroke-width="1" transform="rotate(-8 ${px} ${py})"/>`).join('');
    case 'petals': return Array.from({ length: 16 }, (_, i) => { const px = 206 + (i * 37 % 60), py = 396 + (i * 23 % 44); return `<ellipse cx="${px}" cy="${py}" rx="4" ry="2.4" fill="${i % 2 ? '#ffd6f0' : '#ff9fc4'}" transform="rotate(${i * 40} ${px} ${py})"/>`; }).join('');
    /* phía trước trái */
    case 'table': return `<g><ellipse cx="40" cy="398" rx="26" ry="7" fill="#efe6ff"/><rect x="37" y="398" width="6" height="22" fill="#b9a6e0"/><ellipse cx="40" cy="421" rx="12" ry="3" fill="#b9a6e0"/><rect x="30" y="388" width="10" height="9" rx="2" fill="#fff"/><path d="M40 390 q4 0 4 3 q0 3 -4 3" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="52" cy="393" r="5" fill="${fl}"/><rect x="72" y="404" width="16" height="6" rx="3" fill="#cbbde8"/><rect x="77" y="410" width="5" height="12" fill="#8e7cb8"/></g>`;
    case 'picnic': return `<g><path d="M6 420 L22 392 H86 L76 420Z" fill="#fff"/>${[0, 1, 2, 3].map(k => `<path d="M${8 + k * 18} 420 L${24 + k * 16} 392" stroke="#ff8fc0" stroke-width="5" opacity=".7"/>`).join('')}<path d="M14 406 H82" stroke="#ff8fc0" stroke-width="5" opacity=".7"/><rect x="50" y="384" width="24" height="16" rx="3" fill="#c99a6e"/><path d="M52 384 q10 -12 20 0" stroke="#a8784e" stroke-width="2.5" fill="none"/><circle cx="32" cy="398" r="5" fill="#ff5a6a"/></g>`;
    case 'piano': return `<g><path d="M8 392 h70 l6 12 h-82z" fill="#2a2440"/><rect x="8" y="382" width="70" height="12" rx="3" fill="#3a3456"/><rect x="12" y="394" width="62" height="6" fill="#fff"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${15 + i * 7.5}" y="394" width="3" height="4" fill="#2a2440"/>`).join('')}<path d="M14 404 v18 M76 404 v18" stroke="#2a2440" stroke-width="3"/><text x="70" y="378" font-size="12" fill="#ffe7a3" class="tw">♪</text></g>`;
    case 'bike': return `<g fill="none" stroke-width="3"><circle cx="22" cy="412" r="11" stroke="#4a3a6a"/><circle cx="72" cy="412" r="11" stroke="#4a3a6a"/><path d="M22 412 L40 392 L62 392 L72 412 M40 392 L50 412 L62 392 M40 392 l-4 -8 h8 M62 392 l2 -10 h8" stroke="${fl2}"/><path d="M64 384 h12 v6 h-12z" fill="#c99a6e" stroke="none"/></g>`;
    /* phía trước phải */
    case 'guoc': return `<g transform="translate(296 14)"><rect x="30" y="378" width="44" height="26" rx="4" fill="#d9ccf5"/><rect x="26" y="372" width="52" height="8" rx="3" fill="#efe6ff"/><ellipse cx="52" cy="360" rx="36" ry="22" fill="#cfe8ff" opacity=".25" class="glow"/><image href="img/guoc.webp" x="24" y="330" width="58" height="46"/></g>`;
    case 'mailbox': return `<g><path d="M350 420 V392" stroke="#9a6a4a" stroke-width="5"/><path d="M332 392 v-16 a12 12 0 0 1 24 0 v16z" fill="${fl}"/><path d="M356 376 v-12 h10 v6 h-10" fill="#e2555e"/><rect x="336" y="380" width="14" height="3" rx="1" fill="#fff"/></g>`;
    case 'cake': return `<g><rect x="326" y="400" width="44" height="18" rx="4" fill="#fff3dc"/><rect x="332" y="386" width="32" height="16" rx="4" fill="#ffd6f0"/><path d="M326 404 q11 6 22 0 q11 6 22 0" stroke="#ff8fc0" stroke-width="3" fill="none"/><rect x="346" y="374" width="4" height="12" fill="#8ecbff"/><ellipse cx="348" cy="371" rx="3" ry="5" fill="#ffd36b" class="glow"/><circle cx="340" cy="388" r="3" fill="#e2394a"/></g>`;
    case 'crystal': return `<g><path d="M332 418 h36 l-6 -10 h-24z" fill="#9a86c8"/><circle cx="350" cy="390" r="30" fill="#c79bff" opacity=".2" class="glow"/><circle cx="350" cy="392" r="18" fill="rgba(200,180,255,.55)" stroke="#fff" stroke-width="2"/><ellipse cx="344" cy="386" rx="5" ry="7" fill="#fff" opacity=".55"/>${sp(356, 396, 4, '#fff3c4', .4)}</g>`;
    case 'gift': return `<g><rect x="328" y="396" width="34" height="24" rx="3" fill="${fl}"/><rect x="326" y="390" width="38" height="8" rx="2" fill="${fl2}"/><path d="M345 390 v30" stroke="#fff3a8" stroke-width="5"/><path d="M345 390 q-14 -14 -16 -2 q8 4 16 2 q14 -14 16 -2 q-8 4 -16 2" fill="#fff3a8"/></g>`;
    case 'xmastree': return `<g><path d="M346 300 L376 350 h-60Z M346 326 L382 384 h-72Z M346 354 L388 412 h-84Z" fill="#2f9a6a"/><rect x="340" y="412" width="12" height="10" fill="#7a5640"/>${star5(346, 298, 9, '#ffd95a', '#fff6c8', 0, 'tw2')}${[[332, 370, '#ff8fc0'], [362, 364, '#fff3a8'], [346, 340, '#8ecbff'], [324, 400, '#ffd36b'], [370, 396, '#ff8fc0'], [348, 386, '#fff']].map(([a, b, c], i) => `<circle cx="${a}" cy="${b}" r="3.5" fill="${c}" class="tw" style="animation-delay:-${i * .3}s"/>`).join('')}</g>`;
    /* --- đồ mới --- */
    case 'birds': return `<g>${[[170, 118, 1], [196, 108, .8], [214, 124, .9], [236, 112, .7]].map(([bx, by, k]) => `<path d="M${bx - 9 * k} ${by} q${4.5 * k} ${-6 * k} ${9 * k} 0 q${4.5 * k} ${-6 * k} ${9 * k} 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
    case 'ufo': return `<g><ellipse cx="205" cy="146" rx="26" ry="26" fill="#bff3ff" opacity=".18" class="glow"/><path d="M190 132 a15 13 0 0 1 30 0z" fill="rgba(200,240,255,.8)" stroke="#fff" stroke-width="1.5"/><ellipse cx="205" cy="134" rx="30" ry="9" fill="${fl2}"/><ellipse cx="205" cy="132" rx="30" ry="6" fill="${fl}"/>${[-18, -6, 6, 18].map(d => `<circle cx="${205 + d}" cy="136" r="2" fill="#fff3a8"/>`).join('')}<path d="M196 142 L186 170 H224 L214 142Z" fill="#fff3a8" opacity=".25"/></g>`;
    case 'constell': { const P = [[166, 120], [186, 108], [208, 116], [226, 102], [240, 124], [214, 134]]; return `<g><path d="M${P.map(p => p.join(' ')).join(' L')}" stroke="#cfe8ff" stroke-width="1.2" fill="none" opacity=".7"/>${P.map(([px, py], i) => sp(px, py, 4 + (i % 2) * 2, i % 2 ? '#fff3a8' : '#fff', i * .3)).join('')}</g>`; }
    case 'paperstars': { let s = `<path d="M0 116 Q100 162 200 122 Q300 162 400 116" stroke="#6b5a9a" stroke-width="1.6" fill="none"/>`; for (let i = 0; i < 10; i++) { const tx = 20 + i * 40, ty = tx < 200 ? 116 + Math.sin(tx / 200 * Math.PI) * 30 : 122 + Math.sin((tx - 200) / 200 * Math.PI) * 30, L = 10 + (i % 3) * 7; s += `<path d="M${tx} ${ty} V${ty + L}" stroke="#fff" stroke-width="1"/>` + star5(tx, ty + L + 6, 6, ['#fff3a8', '#ffd0e6', '#cfeaff', '#d6ffd8'][i % 4], '#fff', i); } return s; }
    case 'bookshelf': return `<g><rect x="14" y="296" width="70" height="78" rx="4" fill="#b98a66"/><rect x="18" y="300" width="62" height="70" fill="#7a5640"/>${[302, 326, 350].map((y, r) => Array.from({ length: 6 }, (_, i) => `<rect x="${21 + i * 10}" y="${y + 2 + (i * r % 3)}" width="8" height="${20 - (i * r % 3)}" rx="1.5" fill="${['#ff8fc0', '#8ecbff', '#fff3a8', '#9fe6c2', '#c79bff', '#ffb07a'][(i + r) % 6]}"/>`).join('') + `<rect x="18" y="${y + 22}" width="62" height="3" fill="#b98a66"/>`).join('')}</g>`;
    case 'ferris': return `<g><path d="M48 372 L22 372 L48 250 L74 372Z" fill="none" stroke="#b9a6e0" stroke-width="4"/><circle cx="48" cy="250" r="54" fill="none" stroke="${fl}" stroke-width="4"/><circle cx="48" cy="250" r="44" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/>${Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283, x2 = 48 + Math.cos(a) * 54, y2 = 250 + Math.sin(a) * 54; return `<path d="M48 250 L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#fff" stroke-width="1.2" opacity=".7"/><rect x="${(x2 - 7).toFixed(1)}" y="${(y2 + 1).toFixed(1)}" width="14" height="11" rx="3" fill="${['#ff8fc0', '#8ecbff', '#fff3a8', '#9fe6c2'][i % 4]}"/>`; }).join('')}<circle cx="48" cy="250" r="6" fill="#fff3a8"/></g>`;
    case 'cafe': return `<g><rect x="292" y="330" width="78" height="44" rx="4" fill="#fff6ee"/><rect x="292" y="350" width="78" height="24" fill="${fl}"/><path d="M286 330 h90 l-6 -22 h-78z" fill="#8a5a3c"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${292 + i * 16} 330 h16 l-2 10 q-6 4 -12 0z" fill="${i % 2 ? '#fff' : fl2}"/>`).join('')}<rect x="304" y="314" width="54" height="13" rx="3" fill="#2b1a3a"/><text x="331" y="324" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="900" font-size="9" fill="#fff3b0">CÀ PHÊ</text><text x="331" y="368" text-anchor="middle" font-size="13">☕🧁</text></g>`;
    case 'icecream': return `<g><circle cx="304" cy="370" r="7" fill="#4a3a6a"/><circle cx="352" cy="370" r="7" fill="#4a3a6a"/><rect x="292" y="330" width="72" height="36" rx="8" fill="#cfeaff"/><rect x="292" y="350" width="72" height="8" fill="${fl}"/><path d="M296 330 Q328 290 360 330Z" fill="#ffd0e6"/><path d="M328 300 V284" stroke="#8a6a50" stroke-width="2"/><path d="M318 286 q10 -14 20 0z" fill="#fff3a8"/><path d="M322 344 l6 14 l6 -14z" fill="#e8b878"/><circle cx="328" cy="341" r="6" fill="#ff9fc4"/><circle cx="346" cy="343" r="5" fill="#9fe6c2"/></g>`;
    case 'pool': return `<g><ellipse cx="62" cy="362" rx="60" ry="14" fill="#5fb8e6"/><ellipse cx="62" cy="360" rx="52" ry="10" fill="#9fe0ff"/><path d="M20 358 q8 -4 16 0 t16 0 t16 0 t16 0" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/><ellipse cx="48" cy="358" rx="12" ry="5" fill="none" stroke="#ff8fc0" stroke-width="5"/><ellipse cx="82" cy="362" rx="9" ry="4" fill="none" stroke="#fff3a8" stroke-width="4"/></g>`;
    case 'candles': return [[196, 404], [208, 410], [316, 408], [328, 402]].map(([cx2, cy2], i) => `<g><circle cx="${cx2}" cy="${cy2 - 16}" r="9" fill="#ffd36b" opacity=".3" class="glow"/><rect x="${cx2 - 3.5}" y="${cy2 - 12}" width="7" height="12" rx="2" fill="${i % 2 ? '#fff6ee' : '#ffd0e6'}"/><path d="M${cx2} ${cy2 - 20} q3 4 0 7 q-3 -3 0 -7z" fill="#ffb03a"/></g>`).join('');
    case 'sofa': return `<g><rect x="8" y="388" width="78" height="26" rx="10" fill="${fl}"/><rect x="14" y="378" width="66" height="18" rx="8" fill="${fl2}"/><rect x="4" y="390" width="14" height="24" rx="6" fill="${fl2}"/><rect x="76" y="390" width="14" height="24" rx="6" fill="${fl2}"/><rect x="12" y="414" width="5" height="7" fill="#7a5640"/><rect x="77" y="414" width="5" height="7" fill="#7a5640"/><rect x="24" y="384" width="18" height="12" rx="4" fill="#fff3a8" transform="rotate(-8 33 390)"/></g>`;
    case 'easel': return `<g><path d="M30 422 L46 360 L62 422 M46 360 V422" stroke="#a8784e" stroke-width="3" fill="none"/><rect x="24" y="366" width="44" height="34" rx="2" fill="#fff" stroke="#a8784e" stroke-width="2"/><circle cx="38" cy="380" r="6" fill="#ffd36b"/><path d="M28 396 Q40 384 52 392 T66 388" stroke="#8ecbff" stroke-width="3" fill="none"/><path d="M28 398 h38" stroke="#9fe6c2" stroke-width="3"/><ellipse cx="78" cy="416" rx="10" ry="5" fill="#e8c9a6"/>${['#ff8fc0', '#8ecbff', '#fff3a8'].map((c, i) => `<circle cx="${74 + i * 4}" cy="415" r="1.8" fill="${c}"/>`).join('')}</g>`;
    case 'teddy': return `<g><circle cx="334" cy="388" r="6" fill="#c98a5a"/><circle cx="356" cy="388" r="6" fill="#c98a5a"/><circle cx="345" cy="396" r="13" fill="#d99a6a"/><ellipse cx="345" cy="412" rx="15" ry="11" fill="#d99a6a"/><ellipse cx="345" cy="400" rx="5" ry="4" fill="#f3d6b8"/><circle cx="340" cy="393" r="1.6" fill="#2a1420"/><circle cx="350" cy="393" r="1.6" fill="#2a1420"/><path d="M341 408 l4 3 l4 -3 l-4 -3z" fill="#ff8fc0"/></g>`;
    case 'radio': return `<g><rect x="328" y="396" width="44" height="24" rx="4" fill="#e8c9a6"/><circle cx="342" cy="408" r="7" fill="#8a5a3c"/><circle cx="342" cy="408" r="3" fill="#5a3a2a"/><rect x="354" y="402" width="12" height="4" rx="1" fill="#fff3a8"/><rect x="354" y="410" width="12" height="4" rx="1" fill="#fff3a8"/><path d="M350 396 L364 380" stroke="#4a3a6a" stroke-width="1.5"/><text x="372" y="388" font-size="10" fill="#fff">♪</text><text x="380" y="378" font-size="8" fill="#ffd0e6">♫</text></g>`;
    case 'aquarium': return `<g><rect x="326" y="388" width="50" height="30" rx="4" fill="rgba(160,220,255,.6)" stroke="#fff" stroke-width="2"/><rect x="326" y="388" width="50" height="6" fill="#cfeaff" opacity=".8"/><path d="M330 418 q6 -12 4 -20 M366 418 q-4 -10 0 -18" stroke="#3fbf8f" stroke-width="2" fill="none"/><path d="M344 404 q6 -5 12 0 q-6 5 -12 0z M356 404 l4 -3 v6z" fill="#ffb03a"/><path d="M338 412 q4 -3 8 0 q-4 3 -8 0z" fill="#ff8fc0"/><circle cx="360" cy="396" r="1.5" fill="#fff"/><rect x="322" y="418" width="58" height="4" rx="2" fill="#a8784e"/></g>`;
    case 'hamster': return `<g class="petb"><ellipse cx="196" cy="428" rx="11" ry="3" fill="#12052e" opacity=".3"/><ellipse cx="196" cy="418" rx="12" ry="10" fill="#f3c48a"/><ellipse cx="196" cy="422" rx="8" ry="6" fill="#fff6e6"/><circle cx="188" cy="410" r="3" fill="#f3c48a"/><circle cx="204" cy="410" r="3" fill="#f3c48a"/><circle cx="192" cy="416" r="1.4" fill="#2a1420"/><circle cx="200" cy="416" r="1.4" fill="#2a1420"/><circle cx="196" cy="419" r="1" fill="#ff8fc0"/></g>`;
    case 'penguin': return `<g class="petb"><ellipse cx="196" cy="428" rx="12" ry="3" fill="#12052e" opacity=".3"/><ellipse cx="196" cy="414" rx="12" ry="15" fill="#2b2d4c"/><ellipse cx="196" cy="418" rx="8" ry="10" fill="#fff"/><circle cx="192" cy="406" r="1.6" fill="#fff"/><circle cx="200" cy="406" r="1.6" fill="#fff"/><circle cx="192" cy="406" r=".8" fill="#2a1420"/><circle cx="200" cy="406" r=".8" fill="#2a1420"/><path d="M193 410 l3 3 l3 -3z" fill="#ffb03a"/><path d="M189 428 h6 M197 428 h6" stroke="#ffb03a" stroke-width="2.5"/><path d="M184 412 q-4 8 0 12 M208 412 q4 8 0 12" stroke="#2b2d4c" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    /* thú cưng */
    case 'cat': return `<g class="petb"><ellipse cx="196" cy="428" rx="14" ry="4" fill="#12052e" opacity=".3"/><ellipse cx="196" cy="418" rx="13" ry="9" fill="#f6b56b"/><circle cx="186" cy="408" r="9" fill="#f6b56b"/><path d="M179 403 l2 -9 l6 6z M193 403 l-2 -9 l-6 6z" fill="#f6b56b"/><circle cx="183" cy="408" r="1.6" fill="#2a1420"/><circle cx="189" cy="408" r="1.6" fill="#2a1420"/><path d="M209 416 q10 -4 6 -14" stroke="#f6b56b" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="186" cy="411" r="1" fill="#ff8fa0"/></g>`;
    case 'bunny': return `<g class="petb"><ellipse cx="196" cy="428" rx="13" ry="4" fill="#12052e" opacity=".3"/><ellipse cx="196" cy="418" rx="12" ry="10" fill="#fff"/><circle cx="188" cy="406" r="8" fill="#fff"/><path d="M184 400 q-4 -16 2 -16 q4 0 2 16z M190 400 q2 -16 7 -14 q3 2 -3 15z" fill="#fff" stroke="#ffd6e6" stroke-width="1.5"/><circle cx="186" cy="406" r="1.5" fill="#2a1420"/><circle cx="208" cy="420" r="3.5" fill="#fff"/><circle cx="190" cy="409" r="1" fill="#ff8fa0"/></g>`;
    case 'dog': return `<g class="petb"><ellipse cx="196" cy="428" rx="14" ry="4" fill="#12052e" opacity=".3"/><ellipse cx="198" cy="418" rx="13" ry="9" fill="#e9c08a"/><circle cx="186" cy="408" r="9" fill="#e9c08a"/><ellipse cx="179" cy="408" rx="4" ry="7" fill="#a8784e"/><ellipse cx="193" cy="408" rx="4" ry="7" fill="#a8784e"/><circle cx="184" cy="407" r="1.6" fill="#2a1420"/><circle cx="189" cy="407" r="1.6" fill="#2a1420"/><circle cx="186.5" cy="411" r="1.8" fill="#2a1420"/><path d="M211 414 q6 -6 4 -10" stroke="#e9c08a" stroke-width="4" fill="none" stroke-linecap="round" class="wig"/></g>`;
    case 'chick': return `<g class="petb"><ellipse cx="194" cy="428" rx="10" ry="3" fill="#12052e" opacity=".3"/><circle cx="194" cy="416" r="10" fill="#ffe066"/><circle cx="190" cy="413" r="1.5" fill="#2a1420"/><path d="M184 416 l-5 2 l5 2z" fill="#ff9a3a"/><path d="M200 414 q6 -2 4 4" fill="#ffd23a"/><path d="M194 406 q2 -6 5 -3" stroke="#ffd23a" stroke-width="2" fill="none"/></g>`;
    case 'fox': return `<g class="petb"><ellipse cx="196" cy="428" rx="15" ry="4" fill="#12052e" opacity=".3"/><path d="M206 422 q22 -2 14 -22 q-4 10 -14 12z" fill="#f08a3a"/><path d="M220 400 q-2 6 -6 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse cx="198" cy="418" rx="12" ry="9" fill="#f08a3a"/><path d="M178 410 l2 -12 l6 6 l6 -6 l2 12 q-8 8 -16 0z" fill="#f08a3a"/><path d="M181 410 q5 6 10 0 q-5 -2 -10 0z" fill="#fff"/><circle cx="183" cy="406" r="1.4" fill="#2a1420"/><circle cx="189" cy="406" r="1.4" fill="#2a1420"/></g>`;
  }
  return '';
}
const SLOT_ORDER_BACK = ['garland', 'backL', 'backR', 'pond', 'arch'];
const SLOT_ORDER_FRONT = ['post', 'base', 'path', 'frontL', 'frontR', 'pet'];
function equipOf(g, opts) {
  const e = (opts && opts.equip) || g.equip || {};
  const dec = Object.assign({}, window.SHOP.FREE.decor, e.decor || {});
  Object.keys(dec).forEach(k => { if (!dec[k]) delete dec[k]; });
  return { decor: dec, outfit: e.outfit || 'uniform', head: e.head || '', hand: e.hand || '', back: e.back || '', bg: e.bg || '', pos: e.pos || {}, look: e.look || {} };
}

/* Biểu cảm mặc định theo tình trạng vườn */
function moodOf(g, now) {
  const c = condition(g, now), st = stageOf(g.total).st;
  if (c.bugs >= 3) return ['surprised', 'idle'];
  if (c.dry) return ['sad', 'idle'];
  const last = Math.max(g.lastW || 0, g.lastF || 0, g.lastB || 0);
  if (st > 0 && last && now - last > 8 * 60 * MIN) return ['sleepy', 'idle'];
  const lx = g.equip && g.equip.look && g.equip.look.ex;
  return [lx || 'happy', 'idle'];
}

function paperLayer(d, fill, dy) { return `<path d="${d}" fill="#12052e" opacity=".45" transform="translate(0 ${dy || 4})"/><path d="${d}" fill="${fill}"/>`; }
function cloud(x, y, k, fill) {
  const d = `M${x - 40 * k} ${y} a${18 * k} ${18 * k} 0 0 1 ${22 * k} ${-16 * k} a${22 * k} ${22 * k} 0 0 1 ${40 * k} ${-6 * k} a${16 * k} ${16 * k} 0 0 1 ${26 * k} ${12 * k} a${12 * k} ${12 * k} 0 0 1 ${2 * k} ${22 * k} h${-90 * k}z`;
  return paperLayer(d, fill, 3);
}
function frontGrass(R, hue, gc) {
  gc = gc || ['#2f8f7a', '#45b393'];
  let s = '', d1 = 'M0 440', d2 = 'M0 440';
  for (let x = 0; x <= 400; x += 9) { const h = 10 + R() * 14; d1 += ` L${x} ${440 - h * .4} L${x + 4.5} ${440 - h} L${x + 9} ${440 - h * .4}`; }
  d1 += ' L400 440Z';
  for (let x = -4; x <= 404; x += 13) { const h = 6 + R() * 10; d2 += ` L${x} ${440 - h * .3} L${x + 6.5} ${440 - h} L${x + 13} ${440 - h * .3}`; }
  d2 += ' L404 440Z';
  s += paperLayer(d1, gc[0], 3) + paperLayer(d2, gc[1], 2);
  const cols = ['#ffd6f0', '#fff3c4', '#cfe8ff', hsl(hue, 90, 78)];
  for (let i = 0; i < 9; i++) {
    const fx = 14 + i * 46 + R() * 16, fy = 428 + R() * 8, c = cols[i % 4];
    s += `<g><circle cx="${fx}" cy="${fy + 2}" r="6.5" fill="#12052e" opacity=".35"/>${[0, 1, 2, 3, 4].map(k => { const a = k * 1.2566; return `<circle cx="${(fx + Math.cos(a) * 3.6).toFixed(1)}" cy="${(fy + Math.sin(a) * 3.6).toFixed(1)}" r="3.4" fill="${c}"/>`; }).join('')}<circle cx="${fx}" cy="${fy}" r="2" fill="#ffcf5a"/></g>`;
  }
  return s;
}

/* Bóng giấy & viền trắng không dùng filter SVG (nhẹ máy hơn) */
function paper(x, dy) { return `<g class="shd" transform="translate(0 ${dy || 3})">${x}</g>${x}`; }
function outlined(x) { return `<g class="shd" transform="translate(0 4)">${x}</g><g class="sil">${x}</g>${x}`; }

/* Ngày / đêm theo giờ Việt Nam (có thể thử bằng ?time=day|dawn|dusk|night) */
/* 4 mùa thay cho ngày/đêm: Xuân (trời hồng, hoa đào rơi), Hạ (trời xanh, nắng), Thu (hoàng hôn, lá phong), Đông (đêm cực quang, tuyết) */
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const SEASON_NAME = { spring: 'Xuân', summer: 'Hạ', autumn: 'Thu', winter: 'Đông' }, SEASON_IC = { spring: '🌸', summer: '☀️', autumn: '🍁', winter: '❄️' };
const SEASON_PD = { spring: 'dawn', summer: 'day', autumn: 'dusk', winter: 'night' };
function season(now) {
  const q = (location.search.match(/season=(\w+)/) || [])[1]; if (SEASONS.indexOf(q) >= 0) return q;
  const t = (location.search.match(/time=(\w+)/) || [])[1]; if (t) { const m = { dawn: 'spring', day: 'summer', dusk: 'autumn', night: 'winter' }[t]; if (m) return m; }
  const ov = load('vs_season'); if (SEASONS.indexOf(ov) >= 0) return ov;
  const mo = new Date((now || Date.now()) + 7 * 3600000).getUTCMonth() + 1;
  return mo <= 2 || mo === 12 ? 'winter' : mo <= 5 ? 'spring' : mo <= 8 ? 'summer' : 'autumn';
}
function period(now) { return SEASON_PD[season(now)]; }
const SKY = {
  night: { sky: ['#0f0836', '#2a1a72', '#4a32a0'], hills: ['#8f8ad0', '#b4b0e8', '#d8d6f6', '#eeeeff'], path: '#ffffff', cloud: ['#6d58b8', '#7d68c4'], grass: ['#c9d4f2', '#eef2ff'] },
  dawn: { sky: ['#8fb0f0', '#f6c6e4', '#fff0f6'], hills: ['#f3b6d6', '#a8dcb8', '#8fd0a6', '#79c497'], path: '#fff3f8', cloud: ['#ffffff', '#ffe8f2'], grass: ['#4fae7e', '#76c99a'] },
  day: { sky: ['#6fc0f0', '#a8dcf8', '#e6f6ff'], hills: ['#b7a6ea', '#9fd6c2', '#82c7a8', '#6cba98'], path: '#fff3dc', cloud: ['#ffffff', '#f4f0ff'], grass: ['#3f9c84', '#5cbf9c'] },
  dusk: { sky: ['#4a3a8c', '#d9849a', '#ffcf8a'], hills: ['#b35a46', '#cf7a44', '#e09a52', '#c98a3e'], path: '#ffe6c8', cloud: ['#ffc8b4', '#ffe2c0'], grass: ['#b0702e', '#d8a048'] },
};
function skySVG(p, R, U, hue) {
  const P = SKY[p] || SKY.night;
  let s = `<defs><linearGradient id="sk${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset=".6" stop-color="${P.sky[1]}"/><stop offset="1" stop-color="${P.sky[2]}"/></linearGradient>
    <radialGradient id="sun${U}"><stop offset="0" stop-color="#fff8d6"/><stop offset=".45" stop-color="#ffe9a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>
    <linearGradient id="au${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ee8f5" stop-opacity="0"/><stop offset=".7" stop-color="#8ee8f5" stop-opacity=".5"/><stop offset="1" stop-color="#d9c2ff" stop-opacity="0"/></linearGradient>
    <linearGradient id="au2${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79bff" stop-opacity="0"/><stop offset=".7" stop-color="#e3a6ff" stop-opacity=".45"/><stop offset="1" stop-color="#ffd6f0" stop-opacity="0"/></linearGradient></defs>`;
  s += `<rect width="400" height="440" fill="url(#sk${U})"/>`;
  const nStars = p === 'night' ? 34 : p === 'day' ? 0 : 12;
  for (let i = 0; i < nStars; i++) s += `<circle cx="${(R() * 400).toFixed(0)}" cy="${(80 + R() * 200).toFixed(0)}" r="${(R() * 1.5 + .5).toFixed(1)}" fill="#fff" class="tw" style="animation-delay:-${(R() * 2.2).toFixed(2)}s"/>`;
  const nSpark = p === 'night' ? 9 : p === 'day' ? 6 : 7;
  for (let i = 0; i < nSpark; i++) { const x = 10 + R() * 380, y = 90 + R() * 190; s += `<path class="tw" style="animation-delay:-${(R() * 2.2).toFixed(2)}s;animation-duration:${(1.8 + R() * 1.6).toFixed(1)}s" d="${sparkPath(x, y, 4 + R() * 4)}" fill="${p === 'day' ? '#ffffff' : ['#fff', '#ffe7a3', '#cfe8ff'][i % 3]}"/>`; }
  if (p === 'night') {
    s += `<g class="aur"><path d="M-20 150 C60 110 120 190 200 140 C280 95 330 170 420 128 L420 230 C330 270 280 200 200 244 C120 290 60 210 -20 250Z" fill="url(#au${U})"/><path d="M-20 190 C80 160 140 220 230 186 C300 160 350 210 420 182 L420 260 C340 290 300 240 230 268 C140 300 80 250 -20 280Z" fill="url(#au2${U})" class="aur2"/></g>`;
    s += `<g class="shoot" style="animation-delay:-${(R() * 9).toFixed(1)}s"><path d="M0 0 l-46 18" stroke="url(#au${U})" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="0" r="2.4" fill="#fff"/></g>`;
    s += `<g><circle cx="52" cy="118" r="20" fill="#fff6d8" opacity=".14" class="glow"/><circle cx="52" cy="118" r="11" fill="#fff6d8"/><circle cx="57" cy="115" r="10" fill="${P.sky[0]}" opacity=".7"/></g>`;
  } else {
    const sx = p === 'day' ? 330 : p === 'dawn' ? 70 : 330, sy = p === 'day' ? 130 : 262, sr = p === 'day' ? 22 : 28;
    s += `<circle cx="${sx}" cy="${sy}" r="${sr * 3}" fill="url(#sun${U})" class="glow"/>`;
    s += `<g class="spin" style="transform-origin:${sx}px ${sy}px">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${(sx + Math.cos(a) * (sr + 6)).toFixed(1)} ${(sy + Math.sin(a) * (sr + 6)).toFixed(1)} L${(sx + Math.cos(a + .13) * (sr + 18)).toFixed(1)} ${(sy + Math.sin(a + .13) * (sr + 18)).toFixed(1)} L${(sx + Math.cos(a - .13) * (sr + 18)).toFixed(1)} ${(sy + Math.sin(a - .13) * (sr + 18)).toFixed(1)}Z" fill="${p === 'day' ? '#ffe28a' : '#ffc48a'}"/>`; }).join('')}</g>`;
    s += `<circle cx="${sx}" cy="${sy + 3}" r="${sr}" fill="#12052e" opacity=".25"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="${p === 'day' ? '#ffe066' : '#ffb36b'}"/><circle cx="${sx - sr * .3}" cy="${sy - sr * .3}" r="${sr * .35}" fill="#fff6c4" opacity=".7"/>`;
    if (p === 'day') for (let i = 0; i < 3; i++) { const bx = 120 + i * 34 + R() * 20, by = 140 + R() * 30; s += `<path class="bird" style="animation-delay:-${(R() * 4).toFixed(1)}s" d="M${bx} ${by} q5 -5 9 0 q4 -5 9 0" stroke="#4a3a7a" stroke-width="1.8" fill="none" stroke-linecap="round"/>`; }
    if (p === 'day') s += `<path d="M20 330 A180 180 0 0 1 380 330" stroke="#ffd6f0" stroke-width="6" fill="none" opacity=".35"/><path d="M28 330 A172 172 0 0 1 372 330" stroke="#fff3c4" stroke-width="6" fill="none" opacity=".35"/><path d="M36 330 A164 164 0 0 1 364 330" stroke="#cfe8ff" stroke-width="6" fill="none" opacity=".35"/>`;
  }
  s += `<g class="drift">${cloud(70 + R() * 40, 200 + R() * 20, .9, P.cloud[0])}</g><g class="drift2">${cloud(250 + R() * 60, 170 + R() * 20, .7, P.cloud[1])}</g>`;
  if (p !== 'night') s += cloud(170 + R() * 40, 130 + R() * 14, .5, P.cloud[1]);
  return s;
}
/* ---------- phông nền vườn (miễn phí, thí sinh tự chọn): thay dãy đồi phía sau ---------- */
function bgSVG(id, P, pd, R) {
  const se = { dawn: 'spring', day: 'summer', dusk: 'autumn', night: 'winter' }[pd] || 'summer', snow = se === 'winter', night = pd === 'night';
  let s = '';
  if (id === 'sea') {
    s += `<rect x="0" y="268" width="400" height="90" fill="${night ? '#3a4fa8' : '#5fb6ec'}"/><rect x="0" y="268" width="400" height="22" fill="${night ? '#5a6fc8' : '#9fdcff'}" opacity=".7"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M${(R() * 380).toFixed(0)} ${(290 + R() * 50).toFixed(0)} q8 -5 16 0 q8 -5 16 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`;
    s += `<path d="M150 272 h100" stroke="#fff6c8" stroke-width="5" opacity=".6"/><path d="M170 282 h60 M185 292 h30" stroke="#fff6c8" stroke-width="4" opacity=".45"/>`;
    s += paperLayer('M300 272 Q330 246 362 272Z', night ? '#6a5fb8' : '#7cc48f', 3) + paperLayer('M40 300 h40 l-6 10 h-28z M60 300 v-38 l20 30z', '#fff', 2);
    s += paperLayer('M352 272 L358 214 L370 214 L376 272Z', '#fff', 3) + `<path d="M354 254 h20 M356 236 h16" stroke="#ff7aa8" stroke-width="6"/><rect x="356" y="204" width="16" height="10" fill="#fff3b0"/>`;
    s += paperLayer('M0 336 Q100 322 200 334 T400 330 V440 H0z', snow ? '#eef2ff' : '#f6deb0', 3) + paperLayer('M0 362 Q200 348 400 366 V440 H0z', snow ? '#ffffff' : '#f0cf94', 3);
    return { back: s, ground: snow ? ['#f4f6ff', '#ffffff'] : ['#f2d6a2', '#ecc888'] };
  }
  if (id === 'mountain') {
    s += paperLayer('M-10 300 L70 190 L130 270 L200 160 L280 262 L340 200 L410 290 V440 H-10z', night ? '#5a4f9a' : '#9a8ad8', 4);
    [[70, 190], [200, 160], [340, 200]].forEach(([x, y]) => s += `<path d="M${x - 18} ${y + 24} L${x} ${y} L${x + 18} ${y + 24} L${x + 8} ${y + 18} L${x} ${y + 26} L${x - 8} ${y + 18}Z" fill="#fff"/>`);
    s += paperLayer('M-10 320 L60 250 L120 300 L180 240 L250 305 L320 255 L410 320 V440 H-10z', night ? '#6a64b0' : '#7cbf9a', 4);
    for (let i = 0; i < 10; i++) { const x = 10 + i * 40 + R() * 10, y = 318 + R() * 10; s += `<path d="M${x - 9} ${y} L${x} ${y - 26} L${x + 9} ${y}Z" fill="${snow ? '#e8f0ff' : '#3f8f6a'}"/>`; }
    return { back: s };
  }
  if (id === 'clouds') {
    for (let i = 0; i < 8; i++) s += cloud(20 + i * 52 + R() * 10, 300 + (i % 2) * 14, 1.1 + R() * .4, i % 2 ? '#ffffff' : (night ? '#c9c2f0' : '#f4eeff'));
    s += paperLayer('M60 230 q30 -16 60 0 q-10 18 -30 22 q-20 -4 -30 -22z', '#a6e0bb', 3) + paperLayer('M290 210 q34 -18 70 0 q-14 20 -36 24 q-22 -4 -34 -24z', '#a6e0bb', 3);
    s += `<path d="M90 214 v-20 l12 8 l12 -8 v20z" fill="#fff"/><path d="M325 192 v-28 l8 -10 l8 10 v28z" fill="#ffd0e6"/>`;
    return { back: s, ground: night ? ['#d8d2f6', '#efeaff'] : ['#f4eeff', '#ffffff'] };
  }
  if (id === 'forest') {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const x = -10 + i * 50 + (row % 2) * 25 + R() * 10, y = 300 + row * 18, hh = 60 - row * 10 + R() * 14, c = snow ? ['#cfd8f2', '#dfe6fb', '#eef2ff'][row] : se === 'autumn' ? ['#b8603e', '#d8874a', '#e6a65a'][row] : ['#2f7f6a', '#3f9c7a', '#56b48c'][row]; s += `<path d="M${x - 20} ${y} L${x} ${y - hh} L${x + 20} ${y}Z" fill="${c}"/>` + (snow ? `<path d="M${x - 7} ${y - hh + 18} L${x} ${y - hh} L${x + 7} ${y - hh + 18}Z" fill="#fff"/>` : ''); }
    return { back: paperLayer('M0 300 H400 V440 H0z', snow ? '#b8c2ea' : '#2f6f5f', 3) + s };
  }
  if (id === 'city') {
    let b = '';
    const lit = night || se === 'autumn';
    [[0, 60, 46], [44, 90, 40], [80, 52, 34], [112, 110, 44], [152, 70, 38], [186, 130, 30], [214, 84, 46], [256, 104, 40], [292, 64, 44], [332, 96, 36], [364, 70, 40]].forEach(([x, hh, w], i) => {
      b += `<rect x="${x}" y="${330 - hh}" width="${w}" height="${hh + 20}" fill="${night ? ['#3a2f7a', '#4a3a8a', '#2f2668'][i % 3] : ['#b9a6e0', '#a594d6', '#c9b8ec'][i % 3]}"/>`;
      for (let yy = 336 - hh; yy < 320; yy += 12) for (let xx = x + 6; xx < x + w - 6; xx += 10) if (R() < .65) b += `<rect x="${xx}" y="${yy}" width="5" height="6" fill="${lit ? '#ffe7a3' : '#e8f2ff'}" opacity="${lit ? .9 : .6}"/>`;
    });
    b += `<path d="M196 200 v-18 M196 182 l-4 8 h8z" stroke="#fff" stroke-width="2" fill="#ff8fc0"/>`;
    return { back: paperLayer('M0 330 H400 V440 H0z', night ? '#2a2060' : '#8f7fcc', 3) + b };
  }
  if (id === 'flowers') {
    s += paperLayer('M0 300 Q100 260 200 292 T400 280 V440 H0z', snow ? '#e8ecff' : '#8fd0a6', 4);
    const FC = snow ? ['#ffffff', '#dfe6fb', '#e8dcff'] : se === 'autumn' ? ['#f08a3a', '#ffd84a', '#e8622e'] : ['#ff8fc0', '#ffd84a', '#c79bff', '#ffffff'];
    for (let band = 0; band < 5; band++) { const y0 = 296 + band * 12; s += `<path d="M0 ${y0 + 6} Q200 ${y0 - 8} 400 ${y0 + 4} V${y0 + 14} Q200 ${y0 + 4} 0 ${y0 + 16}Z" fill="${FC[band % FC.length]}" opacity=".85"/>`; }
    for (let i = 0; i < 40; i++) s += `<circle cx="${(R() * 400).toFixed(0)}" cy="${(292 + R() * 60).toFixed(0)}" r="2.4" fill="#fff" opacity=".8"/>`;
    s += paperLayer('M300 292 L306 240 L318 240 L324 292Z', '#fff4e6', 3) + `<path d="M312 240 v-30" stroke="#fff" stroke-width="2"/>` + [0, 1, 2, 3].map(i => `<path transform="rotate(${15 + i * 90} 312 214)" d="M312 214 L308 186 L316 186Z" fill="#fff"/>`).join('');
    return { back: s };
  }
  if (id === 'castle') {
    s += paperLayer('M0 320 Q120 260 220 290 T400 300 V440 H0z', snow ? '#dfe5fb' : '#9fd6c2', 4);
    let c = '<rect x="150" y="210" width="100" height="90" fill="#fff4fb"/>';
    [[140, 180, 22], [250, 180, 22], [188, 150, 24]].forEach(([x, y, w]) => c += `<rect x="${x}" y="${y}" width="${w}" height="${300 - y}" fill="#ffe6f4"/><path d="M${x - 4} ${y} L${x + w / 2} ${y - 34} L${x + w + 4} ${y}Z" fill="${snow ? '#ffffff' : '#c79bff'}"/><path d="M${x + w / 2} ${y - 34} v-12" stroke="#5a4a7a" stroke-width="1.5"/><path d="M${x + w / 2} ${y - 46} l10 4 l-10 4z" fill="#ff8fc0"/><rect x="${x + w / 2 - 3}" y="${y + 14}" width="6" height="10" rx="3" fill="${night ? '#ffe7a3' : '#a594d6'}"/>`);
    c += `<path d="M186 300 v-30 a14 14 0 0 1 28 0 v30z" fill="#8a6ac0"/>`;
    return { back: s + paperLayer('M140 300 H260 V310 H140z', '#fff', 2) + c };
  }
  if (id === 'space') {
    s += `<rect x="0" y="0" width="400" height="330" fill="#0c0628" opacity=".82"/>`;
    for (let i = 0; i < 50; i++) s += `<circle cx="${(R() * 400).toFixed(0)}" cy="${(80 + R() * 240).toFixed(0)}" r="${(R() * 1.4 + .4).toFixed(1)}" fill="#fff" opacity="${(.5 + R() * .5).toFixed(2)}"/>`;
    s += `<ellipse cx="200" cy="200" rx="160" ry="34" fill="#c79bff" opacity=".18" transform="rotate(-18 200 200)"/><ellipse cx="200" cy="200" rx="100" ry="16" fill="#ffd6f0" opacity=".2" transform="rotate(-18 200 200)"/>`;
    s += `<circle cx="320" cy="150" r="26" fill="#ffb36b"/><ellipse cx="320" cy="150" rx="44" ry="9" fill="none" stroke="#ffe7a3" stroke-width="4" transform="rotate(-16 320 150)"/><circle cx="70" cy="230" r="14" fill="#8ecbff"/><circle cx="66" cy="226" r="4" fill="#fff" opacity=".5"/>`;
    s += paperLayer('M0 320 Q100 290 200 310 T400 300 V440 H0z', '#b8acdf', 4);
    for (let i = 0; i < 7; i++) s += `<ellipse cx="${(R() * 400).toFixed(0)}" cy="${(318 + R() * 20).toFixed(0)}" rx="${(6 + R() * 10).toFixed(0)}" ry="3" fill="#9488c8"/>`;
    return { back: s, ground: ['#c9c2e6', '#e2dcf6'] };
  }
  return null;
}
function sceneSVG(g, opts) {
  opts = opts || {};
  const t = TS[g.sbd], hue = t.hue, now = (S && S.now ? S.now + (Date.now() - S._recv) : Date.now());
  const cond = condition(g, now), { st } = stageOf(g.total);
  const R = rnd(+g.sbd * 31 + 3), U = (opts.big ? 'G' : 'h') + g.sbd, pd = period(now), P = SKY[pd] || SKY.night;
  let s = `<svg${opts.noChar ? ' class="scn"' : ''} viewBox="${opts.prev === 'full' ? '0 80 400 360' : opts.prev === 'top' ? '0 82 400 270' : opts.prev ? '0 170 400 270' : opts.big ? '0 80 400 360' : '0 100 400 340'}"${opts.prev === 'top' ? ' preserveAspectRatio="xMidYMin slice"' : opts.prev === 'full' ? ' preserveAspectRatio="xMidYMid slice"' : opts.prev ? ' preserveAspectRatio="xMidYMax slice"' : ''} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Khu vườn của ${esc(t.name)}">`;
  s += `<defs><filter id="pp${U}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="1.6" flood-color="#12052e" flood-opacity=".55"/></filter>
    <filter id="ol${U}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="o"/><feDropShadow in="o" dx="0" dy="3" stdDeviation="2" flood-color="#12052e" flood-opacity=".6" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="th${U}"><stop offset="0" stop-color="${hsl(hue, 100, 82)}" stop-opacity=".85"/><stop offset=".5" stop-color="${hsl(hue, 95, 72)}" stop-opacity=".35"/><stop offset="1" stop-color="${hsl(hue, 95, 72)}" stop-opacity="0"/></radialGradient></defs>`;
  s += skySVG(pd, R, U, hue);
  const EQ0 = equipOf(g, opts), POS = EQ0.pos || {};
  const DS = (k, id) => { const p = POS[k]; return `<g data-slot="${k}"${p ? ` transform="translate(${+p[0] || 0} ${+p[1] || 0})"` : ''}>${decorSVG(id, hue)}</g>`; };
  if (EQ0.decor.skyC) s += DS('skyC', EQ0.decor.skyC);
  const BG = EQ0.bg ? bgSVG(EQ0.bg.replace(/^bg_/, ""), P, pd, rnd(+g.sbd * 7 + 11)) : null;
  if (BG) s += BG.back;
  else { s += paperLayer('M0 300 Q80 252 160 286 T320 270 T400 282 V440 H0z', P.hills[0], 4); s += paperLayer('M0 330 Q100 302 200 324 T400 318 V440 H0z', P.hills[1], 4); }
  s += paperLayer('M0 352 Q200 332 400 352 V440 H0z', BG && BG.ground ? BG.ground[0] : P.hills[2], 4);
  s += paperLayer('M0 380 Q200 366 400 384 V440 H0z', BG && BG.ground ? BG.ground[1] : P.hills[3], 3);
  s += paperLayer('M200 440 Q238 414 246 388 h24 Q276 414 262 440z', P.path, 2);
  const EQ = equipOf(g, opts), DE = EQ.decor;
  ['skyA', 'skyB', 'skyD'].forEach(k => { if (DE[k]) s += DS(k, DE[k]); });
  { let b = ''; SLOT_ORDER_BACK.forEach(k => { if (DE[k] && k !== 'garland') b += DS(k, DE[k]); }); s += paper(b); }
  if (DE.garland) s += DS('garland', DE.garland);
  // quầng sáng sau Cây Sao
  const H = [30, 70, 110, 150, 185][st], cyT = 384 - H * 1.1;
  s += `<ellipse cx="262" cy="${cyT}" rx="${60 + st * 22}" ry="${56 + st * 20}" fill="url(#th${U})" class="glow"/>`;
  s += outlined(plantSVG(g, hue, cond));
  if (st >= 2) { s += `<g class="orbit" style="transform-origin:262px ${cyT}px">`; for (let i = 0; i < 4 + st; i++) { const a = i / (4 + st) * 6.283, rx = 44 + st * 18, ry = 30 + st * 12; s += `<path class="tw" style="animation-delay:-${(i * .4).toFixed(1)}s" d="${sparkPath(262 + Math.cos(a) * rx, cyT + Math.sin(a) * ry, 3.5 + (i % 3))}" fill="${['#fff', '#ffe7a3', hsl(hue, 100, 88)][i % 3]}"/>`; } s += `</g>`; }
  let [ex, pose] = opts.ex ? [opts.ex, opts.pose || 'idle'] : moodOf(g, now);
  if (!opts.big && ex === 'surprised') ex = 'normal';
  if (!opts.noChar) s += `<g id="charWrap" transform="translate(122 418)"><g class="bob">${window.CHIBI.chibi(g.sbd, ex, pose, U, EQ)}</g></g>`;
  { let f = ''; SLOT_ORDER_FRONT.forEach(k => { if (DE[k]) f += DS(k, DE[k]); }); s += paper(f); }
  s += frontGrass(rnd(+g.sbd * 13 + 5), hue, P.grass);
  const nf = (pd === 'day' ? 2 : 4) + st * (pd === 'day' ? 1 : 3);
  for (let i = 0; i < nf; i++) { const fx = (30 + R() * 340).toFixed(0), fy = (170 + R() * 220).toFixed(0); s += `<g class="fly" style="animation-delay:-${(R() * 6).toFixed(1)}s;animation-duration:${(5 + R() * 4).toFixed(1)}s"><g class="tw" style="animation-delay:-${(R() * 2).toFixed(1)}s"><circle cx="${fx}" cy="${fy}" r="6" fill="${pd === 'day' ? '#ffffff' : '#fff3b0'}" opacity=".3"/><circle cx="${fx}" cy="${fy}" r="2.2" fill="#fff8d0"/></g></g>`; }
  if (!opts.noChar) s += `<g id="fxl"></g>`;
  s += `</svg>`;
  if (opts.noChar) s += `<div class="charbox" id="charBox"><svg viewBox="-80 -235 160 245">${window.CHIBI.chibi(g.sbd, ex, pose, U + 'c', EQ)}</svg></div><svg class="fxov" viewBox="0 80 400 360"><g id="fxl"></g></svg>`;
  return s;
}


/* ---------- hòn đảo Vườn Sao (trang chính) ---------- */
const ISLE_G = { night: ['#24686a', '#2f857c', '#45a58f'], dawn: ['#3f8f84', '#56aa94', '#77c3a8'], day: ['#4fa886', '#6cc29e', '#92d8b6'], dusk: ['#3a7e7c', '#4f9a8c', '#6cb39e'] };
function shortName(n) { return n.length <= 15 ? n : n.split(' ').slice(-2).join(' '); }
/* Thế giới đảo: rộng 1000. Vòng 8 vườn quanh Tháp Sao ở trên, khu vui chơi chung ở dưới */
const IW = { cx: 500, cy: 430, icy: 700, rx: 520, ry: 480, gx: 336, gy: 196 };
const PLACES = [
  { id: 'park', x: 215, y: 800, name: '🌳 Công viên Sao', spots: [[-50, 6], [30, 14], [-10, 26]], lines: ['Ngồi ghế đá hóng gió nè 🍃', 'Công viên mát ghê!', 'Ai chơi trốn tìm hông? 🙈', 'Chụp ảnh với cây này nha 📸'] },
  { id: 'fountain', x: 500, y: 838, name: '⛲ Đài phun nước', spots: [[-82, 4], [70, 6], [-30, 34], [24, 36]], lines: ['Ước gì mình toả sáng đêm Chung kết ✨', 'Thả đồng xu ước nguyện nào 🪙', 'Nước mát quá trời!', 'Cùng chụp ảnh ở đây nha 📸'] },
  { id: 'food', x: 785, y: 800, name: '🧋 Quán Trà Sữa Sao', spots: [[-60, 16], [26, 22], [-16, 34]], lines: ['Cho mình 1 trà sữa trân châu! 🧋', 'Bánh ở đây ngon xỉu 🍰', 'Mình mời cậu nha! 💕', 'Ăn xong lại có sức tập luyện!'] },
  { id: 'stage', x: 262, y: 1018, from: 'park', name: '🎤 Sân khấu MIRAE', spots: [[-40, -6], [24, -4], [-8, 22]], lines: ['Tập catwalk chút nào! 💃', 'Hát một bài nha 🎶', 'Đêm Chung kết sẽ lung linh lắm!', 'Tạo dáng thử nè 📸'] },
  { id: 'ferris', x: 500, y: 1062, from: 'fountain', name: '🎡 Vòng quay Ngôi Sao', spots: [[-78, 10], [64, 12], [-22, 30]], lines: ['Lên vòng quay ngắm đảo nào! 🎡', 'Từ trên cao nhìn đẹp ghê ✨', 'Hơi sợ độ cao xíu 🙈', 'Chụp ảnh từ trên cao nha!'] },
  { id: 'lake', x: 738, y: 1018, from: 'food', name: '🦢 Hồ Thiên Nga', spots: [[-84, 8], [-40, 30], [56, 34]], lines: ['Đạp vịt thiên nga không? 🦢', 'Nước hồ trong veo luôn!', 'Ngắm hoàng hôn ở đây xinh xỉu', 'Thả thuyền giấy ước nguyện 💌'] },
];
/* cảnh quan theo mùa: cây, luống hoa, đèn, ghế đá, cối xay gió, hải đăng (không đi tới được, chỉ để ngắm) */
function treeArt(x, y, k, se, R) {
  const sh = (d) => `<g class="shd" transform="translate(0 4)">${d}</g>${d}`;
  if (se === 'winter') { let d = `<rect x="${x - 3 * k}" y="${y - 12 * k}" width="${6 * k}" height="${14 * k}" fill="#7a5640"/>`; [[0, 40, 26], [-8, 28, 20], [-16, 16, 14]].forEach(([dy, w, hh], i) => { d += `<path d="M${x - w * k} ${y - 8 * k + dy * k - 20 * k} L${x} ${y - 8 * k + dy * k - 20 * k - hh * 2 * k} L${x + w * k} ${y - 8 * k + dy * k - 20 * k}Z" fill="#3f8f7a"/><path d="M${x - w * .7 * k} ${y - 8 * k + dy * k - 24 * k} L${x} ${y - 8 * k + dy * k - 20 * k - hh * 2 * k} L${x + w * .7 * k} ${y - 8 * k + dy * k - 24 * k} Q${x} ${y - 8 * k + dy * k - 30 * k} ${x - w * .7 * k} ${y - 8 * k + dy * k - 24 * k}Z" fill="#fff"/>`; }); return sh(d); }
  const C = { spring: ['#ffc2dc', '#ffd6e8', '#ff9fc4'], summer: ['#3fbf8f', '#56d1a0', '#2fae80'], autumn: ['#f08a3a', '#e8622e', '#f4b43c'] }[se], c = C[Math.floor(R() * 3)];
  let d = `<rect x="${x - 4 * k}" y="${y - 22 * k}" width="${8 * k}" height="${24 * k}" rx="3" fill="#8a5a3c"/><circle cx="${x}" cy="${y - 38 * k}" r="${24 * k}" fill="${c}"/><circle cx="${x - 14 * k}" cy="${y - 28 * k}" r="${15 * k}" fill="${c}"/><circle cx="${x + 15 * k}" cy="${y - 27 * k}" r="${16 * k}" fill="${c}"/><circle cx="${x - 7 * k}" cy="${y - 46 * k}" r="${8 * k}" fill="#fff" opacity=".35"/>`;
  if (se === 'spring') for (let i = 0; i < 5; i++) d += `<circle cx="${(x + (R() - .5) * 40 * k).toFixed(1)}" cy="${(y - 30 * k + (R() - .5) * 30 * k).toFixed(1)}" r="${2.4 * k}" fill="#fff"/>`;
  return sh(d);
}
function flowerBed(x, y, se, R) {
  const base = se === 'winter' ? '#f4f6ff' : se === 'autumn' ? '#c9934a' : '#7cc89a';
  let d = `<ellipse cx="${x}" cy="${y}" rx="44" ry="16" fill="${base}"/><ellipse cx="${x}" cy="${y - 2}" rx="40" ry="13" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-dasharray="4 5"/>`;
  const FC = { spring: ['#ff9fc4', '#fff3a8', '#ffd0e6', '#ffffff'], summer: ['#ff8fc0', '#ffd84a', '#8ecbff', '#c79bff'], autumn: ['#f08a3a', '#ffd84a', '#c0603e', '#f4b43c'], winter: ['#cfe8ff', '#ffffff', '#e3d6ff', '#ffffff'] }[se];
  for (let i = 0; i < 12; i++) { const a = R() * 6.283, r = Math.sqrt(R()); d += `<circle cx="${(x + Math.cos(a) * 34 * r).toFixed(1)}" cy="${(y - 2 + Math.sin(a) * 10 * r).toFixed(1)}" r="${se === 'winter' ? 3.6 : 3.2}" fill="${FC[i % 4]}"/>`; }
  return d;
}
function lampArt(x, y, day) { return `<g class="shd" transform="translate(0 3)"><path d="M${x} ${y} V${y - 40}" stroke="#000" stroke-width="3"/></g><path d="M${x} ${y} V${y - 40}" stroke="#5a4a7a" stroke-width="3"/><circle cx="${x}" cy="${y - 44}" r="${day ? 5 : 13}" fill="#fff3b0" opacity="${day ? .9 : .35}"/><circle cx="${x}" cy="${y - 44}" r="5" fill="#fff8d6"/>`; }
function benchArt(x, y) { return `<g class="shd" transform="translate(0 3)"><rect x="${x - 18}" y="${y - 14}" width="36" height="12" rx="3" fill="#000"/></g><rect x="${x - 18}" y="${y - 6}" width="36" height="5" rx="2.5" fill="#d9c4a6"/><rect x="${x - 18}" y="${y - 16}" width="36" height="5" rx="2.5" fill="#e8d6ba"/><rect x="${x - 15}" y="${y - 2}" width="3" height="8" fill="#8a6a50"/><rect x="${x + 12}" y="${y - 2}" width="3" height="8" fill="#8a6a50"/>`; }
function windmillArt(x, y, se) {
  const snow = se === 'winter';
  let d = `<path d="M${x - 26} ${y} L${x - 16} ${y - 90} L${x + 16} ${y - 90} L${x + 26} ${y}Z" fill="#fff4e6"/><path d="M${x - 20} ${y - 94} L${x} ${y - 116} L${x + 20} ${y - 94}Z" fill="${snow ? '#ffffff' : '#e2557e'}"/><rect x="${x - 7}" y="${y - 26}" width="14" height="26" rx="7" fill="#8a5a3c"/><circle cx="${x}" cy="${y - 60}" r="6" fill="#8ecbff" stroke="#fff" stroke-width="2"/>`;
  for (let i = 0; i < 4; i++) d += `<g transform="rotate(${20 + i * 90} ${x} ${y - 94})"><path d="M${x} ${y - 94} L${x - 8} ${y - 160} L${x + 8} ${y - 160}Z" fill="#fff" stroke="#d9c4e8" stroke-width="2"/><path d="M${x - 5} ${y - 120} H${x + 5} M${x - 6} ${y - 140} H${x + 6}" stroke="#d9c4e8" stroke-width="1.5"/></g>`;
  return `<g class="shd" transform="translate(0 5)"><path d="M${x - 26} ${y} L${x - 16} ${y - 90} L${x + 16} ${y - 90} L${x + 26} ${y}Z" fill="#000"/></g>` + d + `<circle cx="${x}" cy="${y - 94}" r="6" fill="#5a4a7a"/>`;
}
function lighthouseArt(x, y, day) {
  let d = `<g class="shd" transform="translate(0 5)"><path d="M${x - 20} ${y} L${x - 12} ${y - 110} L${x + 12} ${y - 110} L${x + 20} ${y}Z" fill="#000"/></g>`;
  d += `<path d="M${x - 20} ${y} L${x - 12} ${y - 110} L${x + 12} ${y - 110} L${x + 20} ${y}Z" fill="#fff"/>`;
  [0, 1, 2].forEach(i => d += `<path d="M${x - 19 + i * 2.6} ${y - 14 - i * 32} L${x - 17 + i * 2.6} ${y - 30 - i * 32} L${x + 17 - i * 2.6} ${y - 30 - i * 32} L${x + 19 - i * 2.6} ${y - 14 - i * 32}Z" fill="#ff7aa8"/>`);
  d += `<rect x="${x - 16}" y="${y - 118}" width="32" height="8" rx="2" fill="#5a4a7a"/><rect x="${x - 10}" y="${y - 136}" width="20" height="18" rx="3" fill="#fff3b0"/><path d="M${x - 13} ${y - 136} L${x} ${y - 152} L${x + 13} ${y - 136}Z" fill="#e2557e"/>`;
  if (!day) d += `<path d="M${x} ${y - 127} L${x - 120} ${y - 150} L${x - 120} ${y - 104}Z" fill="#fff3b0" opacity=".18"/><circle cx="${x}" cy="${y - 127}" r="20" fill="#fff3b0" opacity=".35"/>`;
  return d;
}
function sceneryItems(se, day) {
  const R = rnd(77), it = [];
  const trees = [[96, 616, .9], [148, 652, .75], [900, 612, .85], [846, 650, .7], [120, 900, 1], [176, 948, .8], [880, 900, .95], [826, 950, .8], [378, 940, .8], [622, 940, .8], [340, 1120, .85], [660, 1120, .85], [430, 1150, .65], [570, 1150, .65], [395, 720, .6], [605, 720, .6]];
  trees.forEach(([x, y, k]) => it.push({ y, html: treeArt(x, y, k, se, R) }));
  [[500, 952], [300, 900], [700, 900], [500, 1160]].forEach(([x, y]) => it.push({ y, html: flowerBed(x, y, se, R) }));
  [[360, 780], [640, 780], [372, 980], [628, 980], [500, 930]].forEach(([x, y]) => it.push({ y, html: lampArt(x, y, day) }));
  [[440, 760], [560, 760], [130, 1000], [870, 1000]].forEach(([x, y]) => it.push({ y, html: benchArt(x, y) }));
  it.push({ y: 720, html: windmillArt(70, 720, se) });
  it.push({ y: 730, html: lighthouseArt(935, 730, day) });
  return it;
}
const PAIR_LINES = ['Cùng cố gắng nha! 💪', 'Gặp cậu vui ghê! 💕', 'Hôm nay tập tới đâu rồi?', 'Chung kết cùng toả sáng nhé ✨', 'Cậu xinh quá đi! 🥰', 'Đi chơi tiếp không? 🎈'];
function placeSVG(p, day) {
  const x = p.x, y = p.y, pc = (d, f) => `<g class="shd" transform="translate(0 4)">${d}</g>${d}`;
  let s = '';
  if (p.id === 'park') {
    s += `<ellipse cx="${x}" cy="${y + 6}" rx="118" ry="52" fill="${day ? '#b4ecc4' : '#5fc29a'}"/><ellipse cx="${x}" cy="${y + 6}" rx="118" ry="52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="6 8"/>`;
    s += `<path d="M${x - 118} ${y + 10} Q${x} ${y + 30} ${x + 118} ${y + 4}" stroke="#fff3dc" stroke-width="14" fill="none" stroke-linecap="round" opacity=".9"/>`;
    const tree = (tx, ty, k, c) => pc(`<rect x="${tx - 4 * k}" y="${ty - 22 * k}" width="${8 * k}" height="${24 * k}" rx="3" fill="#8a5a3c"/><circle cx="${tx}" cy="${ty - 38 * k}" r="${24 * k}" fill="${c}"/><circle cx="${tx - 14 * k}" cy="${ty - 28 * k}" r="${15 * k}" fill="${c}"/><circle cx="${tx + 15 * k}" cy="${ty - 27 * k}" r="${16 * k}" fill="${c}"/><circle cx="${tx - 7 * k}" cy="${ty - 46 * k}" r="${8 * k}" fill="#fff" opacity=".35"/>`);
    s += tree(x - 78, y - 8, 1.1, '#3fbf8f') + tree(x + 84, y - 12, 1, '#56d1a0');
    for (let i = 0; i < 10; i++) { const a = i * 2.39, r = 30 + (i * 17 % 60); s += `<circle cx="${(x + Math.cos(a) * r * 1.4).toFixed(0)}" cy="${(y + 14 + Math.sin(a) * r * .45).toFixed(0)}" r="3.2" fill="${['#ff9fc4', '#fff3a8', '#cfe8ff', '#e3c4ff'][i % 4]}"/>`; }
    const bench = (bx, by) => pc(`<rect x="${bx}" y="${by}" width="44" height="6" rx="3" fill="#d9c4a6"/><rect x="${bx}" y="${by - 12}" width="44" height="6" rx="3" fill="#e8d6ba"/><rect x="${bx + 4}" y="${by + 5}" width="4" height="10" fill="#8a6a50"/><rect x="${bx + 36}" y="${by + 5}" width="4" height="10" fill="#8a6a50"/>`);
    s += bench(x - 30, y - 2) + bench(x + 20, y + 24);
    s += pc(`<path d="M${x + 44} ${y - 4} V${y - 52}" stroke="#5a4a7a" stroke-width="4"/><circle cx="${x + 44}" cy="${y - 56}" r="${day ? 6 : 16}" fill="#fff3b0" opacity="${day ? .9 : .35}"/><circle cx="${x + 44}" cy="${y - 56}" r="6" fill="#fff8d6"/>`);
    s += tree(x - 6, y - 26, .8, '#2fae80');
  } else if (p.id === 'fountain') {
    s += `<ellipse cx="${x}" cy="${y + 4}" rx="128" ry="58" fill="#efe4ff"/><ellipse cx="${x}" cy="${y + 4}" rx="128" ry="58" fill="none" stroke="#fff" stroke-width="3"/>`;
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; s += `<path d="M${x} ${y + 4} L${(x + Math.cos(a) * 128).toFixed(1)} ${(y + 4 + Math.sin(a) * 58).toFixed(1)}" stroke="#d6c6f2" stroke-width="1.5"/>`; }
    s += `<ellipse cx="${x}" cy="${y + 10}" rx="72" ry="30" fill="#9a86c8"/><path d="M${x - 70} ${y} A70 28 0 0 0 ${x + 70} ${y} L${x + 70} ${y + 12} A70 28 0 0 1 ${x - 70} ${y + 12}Z" fill="#cbbde8"/><ellipse cx="${x}" cy="${y}" rx="70" ry="28" fill="#e4dafa"/><ellipse cx="${x}" cy="${y + 1}" rx="60" ry="22" fill="${day ? '#7fd3ff' : '#4fa8e6'}"/><ellipse cx="${x - 18}" cy="${y - 4}" rx="20" ry="5" fill="#fff" opacity=".45"/>`;
    s += `<rect x="${x - 7}" y="${y - 44}" width="14" height="44" rx="4" fill="#f4eeff"/><ellipse cx="${x}" cy="${y - 44}" rx="26" ry="8" fill="#e4dafa"/><ellipse cx="${x}" cy="${y - 46}" rx="21" ry="5" fill="${day ? '#9fe0ff' : '#6fc0f0'}"/>`;
    [[-1, 1], [1, 1], [-1, .6], [1, .6]].forEach(([d, k]) => s += `<path d="M${x} ${y - 52} Q${x + d * 30 * k} ${y - 90 * k} ${x + d * 52 * k} ${y - 6}" stroke="#d8f4ff" stroke-width="3.2" fill="none" opacity=".85"/>`);
    s += `<path d="M${x} ${y - 50} V${y - 84}" stroke="#eafaff" stroke-width="4" stroke-linecap="round"/>` + star5(x, y - 92, 8, '#fff6c8', '#ffd95a', 0);
    for (let i = 0; i < 7; i++) s += `<circle cx="${x - 50 + i * 16}" cy="${y + 4 + (i % 2) * 6}" r="2" fill="#fff" opacity=".8"/>`;
  } else if (p.id === 'food') {
    s += `<ellipse cx="${x}" cy="${y + 8}" rx="120" ry="50" fill="${day ? '#ffe9d6' : '#e8c9b8'}"/><ellipse cx="${x}" cy="${y + 8}" rx="120" ry="50" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5"/>`;
    let k = `<rect x="${x - 46}" y="${y - 52}" width="92" height="50" rx="6" fill="#fff6ee"/><rect x="${x - 46}" y="${y - 22}" width="92" height="20" fill="#ffd0e6"/><rect x="${x - 38}" y="${y - 46}" width="76" height="20" rx="3" fill="#5a3a8a"/><text x="${x}" y="${y - 32}" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="900" font-size="11" fill="#fff3b0">TRÀ SỮA SAO</text>`;
    for (let i = 0; i < 6; i++) k += `<path d="M${x - 54 + i * 18} ${y - 56} h18 l-2 16 q-7 6 -14 0z" fill="${i % 2 ? '#fff' : '#ff8fc0'}"/>`;
    k += `<path d="M${x - 56} ${y - 56} H${x + 56}" stroke="#e2557e" stroke-width="4" stroke-linecap="round"/><rect x="${x - 50}" y="${y - 84}" width="100" height="28" rx="5" fill="#ff8fc0"/><text x="${x}" y="${y - 65}" text-anchor="middle" font-size="16">🧋🍰🍦</text>`;
    s += pc(k);
    const tbl = (tx, ty, c) => pc(`<path d="M${tx} ${ty - 34} V${ty}" stroke="#8a6a50" stroke-width="2.5"/><path d="M${tx - 22} ${ty - 30} Q${tx} ${ty - 48} ${tx + 22} ${ty - 30}Z" fill="${c}"/><ellipse cx="${tx}" cy="${ty}" rx="16" ry="5" fill="#fff"/><circle cx="${tx - 20}" cy="${ty + 6}" r="5" fill="#f3d48a"/><circle cx="${tx + 20}" cy="${ty + 6}" r="5" fill="#f3d48a"/>`);
    s += tbl(x - 86, y + 18, '#8ecbff') + tbl(x + 86, y + 16, '#c79bff');
  }
  if (p.id === 'stage') {
    s += `<ellipse cx="${x}" cy="${y + 8}" rx="122" ry="50" fill="#efe4ff"/><ellipse cx="${x}" cy="${y + 8}" rx="122" ry="50" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 7"/>`;
    let k = `<path d="M${x - 80} ${y - 6} h160 v14 h-160z" fill="#7a5fd0"/><ellipse cx="${x}" cy="${y - 6}" rx="80" ry="16" fill="#c9b2ff"/><ellipse cx="${x}" cy="${y - 8}" rx="72" ry="12" fill="#f4eeff"/>`;
    k += `<path d="M${x - 78} ${y - 8} V${y - 92} Q${x} ${y - 128} ${x + 78} ${y - 92} V${y - 8}" fill="none" stroke="#f3d48a" stroke-width="7"/>`;
    k += `<path d="M${x - 74} ${y - 90} Q${x - 50} ${y - 60} ${x - 60} ${y - 12} L${x - 74} ${y - 12}Z" fill="#e2557e"/><path d="M${x + 74} ${y - 90} Q${x + 50} ${y - 60} ${x + 60} ${y - 12} L${x + 74} ${y - 12}Z" fill="#e2557e"/>`;
    k += `<path d="M${x - 74} ${y - 92} Q${x} ${y - 70} ${x + 74} ${y - 92} Q${x} ${y - 122} ${x - 74} ${y - 92}Z" fill="#ff8fc0"/>` + star5(x, y - 112, 11, '#ffd95a', '#fff6c8', 0);
    k += `<path d="M${x} ${y - 10} V${y - 44}" stroke="#4a3a6a" stroke-width="2.5"/><ellipse cx="${x}" cy="${y - 47}" rx="4" ry="5.5" fill="#4a3a6a"/>`;
    k += `<path d="M${x - 50} ${y - 80} L${x - 24} ${y - 10} L${x - 4} ${y - 10}Z" fill="#fff3b0" opacity="${day ? .25 : .45}"/><path d="M${x + 50} ${y - 80} L${x + 24} ${y - 10} L${x + 4} ${y - 10}Z" fill="#fff3b0" opacity="${day ? .25 : .45}"/>`;
    s += pc(k);
    for (let i = 0; i < 6; i++) s += `<circle cx="${x - 60 + i * 24}" cy="${y + 24 + (i % 2) * 6}" r="5" fill="${['#ff9fc4', '#8ecbff', '#fff3a8'][i % 3]}"/>`;
  } else if (p.id === 'ferris') {
    s += `<ellipse cx="${x}" cy="${y + 8}" rx="118" ry="46" fill="#ffe9f6"/><ellipse cx="${x}" cy="${y + 8}" rx="118" ry="46" fill="none" stroke="#fff" stroke-width="2.5"/>`;
    const wy = y - 92, R0 = 70;
    let k = `<path d="M${x - 40} ${y} L${x} ${wy} L${x + 40} ${y}" stroke="#b9a6e0" stroke-width="7" fill="none" stroke-linejoin="round"/><circle cx="${x}" cy="${wy}" r="${R0}" fill="none" stroke="#f3d48a" stroke-width="5"/><circle cx="${x}" cy="${wy}" r="${R0 - 12}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>`;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, x2 = x + Math.cos(a) * R0, y2 = wy + Math.sin(a) * R0; k += `<path d="M${x} ${wy} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#fff" stroke-width="1.6" opacity=".8"/>`; k += `<rect x="${(x2 - 9).toFixed(1)}" y="${(y2 + 2).toFixed(1)}" width="18" height="14" rx="4" fill="${['#ff8fc0', '#8ecbff', '#fff3a8', '#9fe6c2', '#c79bff'][i % 5]}" stroke="#fff" stroke-width="1.5"/>`; }
    k += `<circle cx="${x}" cy="${wy}" r="9" fill="#fff3a8" stroke="#f3d48a" stroke-width="3"/>` + star5(x, wy, 5, '#ffd95a', '#fff', 1);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; k += `<circle cx="${(x + Math.cos(a) * (R0 + 1)).toFixed(1)}" cy="${(wy + Math.sin(a) * (R0 + 1)).toFixed(1)}" r="2.4" fill="#fff8d6"/>`; }
    s += pc(k);
    s += `<rect x="${x - 24}" y="${y - 6}" width="48" height="16" rx="4" fill="#7a5fd0"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="10" font-weight="900" fill="#fff3b0" font-family="Be Vietnam Pro,sans-serif">VÉ</text>`;
  } else if (p.id === 'lake') {
    const wc = season() === 'winter' ? ['#cfe6ff', '#e8f4ff'] : day ? ['#6fc8f5', '#9fe0ff'] : ['#4fa8e6', '#7fc8f2'];
    s += `<ellipse cx="${x}" cy="${y + 10}" rx="124" ry="52" fill="#b8d8c8"/><ellipse cx="${x}" cy="${y + 8}" rx="112" ry="44" fill="${wc[0]}"/><ellipse cx="${x - 20}" cy="${y + 2}" rx="70" ry="22" fill="${wc[1]}" opacity=".6"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${x - 70 + i * 32} ${y + 14 + (i % 2) * 10} q6 -4 12 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>`;
    [[x - 70, y + 20], [x + 66, y + 24], [x + 84, y - 4]].forEach(([lx, ly]) => s += `<ellipse cx="${lx}" cy="${ly}" rx="10" ry="4.5" fill="#4fbf8f"/><circle cx="${lx + 3}" cy="${ly - 2}" r="2.6" fill="#ffb3d6"/>`);
    let k = `<path d="M${x + 10} ${y + 4} q22 10 44 0 l-4 10 q-18 6 -36 0z" fill="#fff"/><path d="M${x + 16} ${y + 4} q2 -26 14 -30 q10 -2 8 10 q-2 6 -8 6" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${x + 38} ${y - 16} l7 2 l-7 3z" fill="#ffb03a"/><circle cx="${x + 34}" cy="${y - 19}" r="1.5" fill="#2a1420"/><path d="M${x + 24} ${y} q10 -10 22 -4" stroke="#ffd0e6" stroke-width="5" fill="none"/>`;
    k += `<path d="M${x - 120} ${y - 4} h70 v8 h-70z" fill="#c9a07a"/>${[0, 1, 2, 3].map(i => `<rect x="${x - 116 + i * 20}" y="${y + 4}" width="4" height="12" fill="#8a6a50"/>`).join('')}`;
    s += pc(k);
    for (let i = 0; i < 4; i++) s += `<path d="M${x + 96 + i * 5} ${y + 24} q-2 -18 2 -30" stroke="#5fa86a" stroke-width="2.4" fill="none"/><ellipse cx="${x + 98 + i * 5}" cy="${y - 4}" rx="2.2" ry="5" fill="#8a5a3c"/>`;
  }
  s += `<g><rect x="${x - 66}" y="${y + 44}" width="132" height="24" rx="12" fill="#12052e" opacity=".3"/><rect x="${x - 66}" y="${y + 41}" width="132" height="24" rx="12" fill="#fffdfb"/><text x="${x}" y="${y + 58}" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="900" font-size="12.5" fill="#2b1450">${p.name}</text></g>`;
  return `<g class="place" data-p="${p.id}">${s}</g>`;
}
function gardenPos(i, n) { const a = -Math.PI / 2 + (i + .5) * Math.PI * 2 / n; return { x: IW.cx + Math.cos(a) * IW.gx, y: IW.cy + 4 + Math.sin(a) * IW.gy }; }
function islandSVG() {
  const now = S.now + (Date.now() - S._recv), pd = period(now), P = SKY[pd] || SKY.night;
  const R = rnd(2026), cx = IW.cx, cy = IW.cy, icy = IW.icy, IRX = IW.rx, IRY = IW.ry, day = pd === 'day' || pd === 'dawn';
  const SE = season(now), GR = { spring: ['#e2f8e6', '#a6e0bb', '#6cc095'], summer: ['#c4f0d8', '#86d3ae', '#4fae8c'], autumn: ['#f8e0a8', '#e0b266', '#bb843f'], winter: ['#ffffff', '#e2e8fc', '#b6c0ec'] }[SE];
  let s = `<svg class="isl-base" viewBox="-20 40 1040 1260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hòn đảo Vườn Sao MIRAE">`;
  s += `<defs>
    <radialGradient id="iglow"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd95a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd95a" stop-opacity="0"/></radialGradient>
    <radialGradient id="iunder"><stop offset="0" stop-color="#d9a6ff" stop-opacity=".6"/><stop offset="1" stop-color="#c79bff" stop-opacity="0"/></radialGradient>
    <radialGradient id="iback" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${day ? '#fff6ff' : '#b88cff'}" stop-opacity="${day ? .55 : .5}"/><stop offset=".6" stop-color="#ff9ccf" stop-opacity=".12"/><stop offset="1" stop-color="#ff9ccf" stop-opacity="0"/></radialGradient>
    <radialGradient id="itop" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="${GR[0]}"/><stop offset=".55" stop-color="${GR[1]}"/><stop offset="1" stop-color="${GR[2]}"/></radialGradient>
    <linearGradient id="iside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b7ff0"/><stop offset=".5" stop-color="#6a4fc4"/><stop offset="1" stop-color="#34237e"/></linearGradient>
    <linearGradient id="iside2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <linearGradient id="ipath" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e6"/><stop offset="1" stop-color="#f3d9ff"/></linearGradient>
    <linearGradient id="ipet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6f0"/><stop offset=".6" stop-color="#d9a6ff"/><stop offset="1" stop-color="#9a6ae0"/></linearGradient>
    <linearGradient id="ipet2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffc2e6"/></linearGradient>
    <radialGradient id="ifade" cx="50%" cy="52%" r="60%"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="imask"><rect x="-20" width="1040" height="1320" fill="url(#ifade)"/></mask></defs>`;
  s += `<g mask="url(#imask)"><g transform="translate(-20 0) scale(2.6 3)">${skySVG(pd, R, 'I', 300)}</g></g>`;
  s += `<ellipse cx="${cx}" cy="${icy + 30}" rx="680" ry="580" fill="url(#iback)"/>`;
  s += `<ellipse cx="${cx}" cy="${icy + 470}" rx="380" ry="100" fill="url(#iunder)"/>`;
  // các tầng đảo xếp chồng (kiểu bánh kem)
  const disc = (ty, rx, ry, h, k) => {
    const side = `M${cx - rx} ${ty} A${rx} ${ry} 0 0 0 ${cx + rx} ${ty} L${cx + rx} ${ty + h} A${rx} ${ry} 0 0 1 ${cx - rx} ${ty + h}Z`;
    let d = `<path d="${side}" fill="url(#iside)"/><path d="${side}" fill="url(#iside2)"/>`;
    d += `<path d="M${cx - rx + 2} ${ty + h * .5} A${rx} ${ry} 0 0 0 ${cx + rx - 2} ${ty + h * .5}" stroke="#c9b2ff" stroke-opacity=".35" stroke-width="2" fill="none"/>`;
    for (let i = 0; i < k; i++) { const t = (i + .5) / k, a = Math.PI * t, x = cx - Math.cos(a) * rx * .97, y = ty + Math.sin(a) * ry + h * (.35 + (i % 2) * .3); d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="#ffe7a3" opacity=".25"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="#fff6d8"/>`; }
    return d;
  };
  s += disc(icy + 250, 290, 150, 46, 8) + `<ellipse cx="${cx}" cy="${icy + 250}" rx="290" ry="150" fill="#7a5fd0"/>`;
  s += disc(icy + 125, 420, 290, 50, 11) + `<ellipse cx="${cx}" cy="${icy + 125}" rx="420" ry="290" fill="#8a6ee0"/>`;
  s += disc(icy, IRX, IRY, 56, 16);
  // pha lê treo dưới đảo
  [[-210, 1150, '#8ee8f5', 30], [-90, 1206, '#e3a6ff', 38], [50, 1216, '#ffd6f0', 34], [190, 1160, '#8ee8f5', 28], [120, 1190, '#fff3c4', 22], [-150, 1184, '#c9b2ff', 24]].forEach(([dx, y, c, h]) => {
    s += `<circle cx="${cx + dx}" cy="${y + h * .4}" r="${h * .9}" fill="${c}" opacity=".22"/><path d="M${cx + dx - 9} ${y - 10} L${cx + dx + 9} ${y - 10} L${cx + dx} ${y + h}Z" fill="${c}"/><path d="M${cx + dx - 9} ${y - 10} L${cx + dx} ${y - 10} L${cx + dx} ${y + h}Z" fill="#fff" opacity=".45"/>`;
  });
  s += `<g opacity=".95">${cloud(150, 1200, 1.9, P.cloud[0])}${cloud(860, 1170, 1.6, P.cloud[1])}${cloud(500, 1260, 2.1, P.cloud[0])}</g>`;
  // mặt đảo
  s += `<ellipse cx="${cx}" cy="${icy}" rx="${IRX}" ry="${IRY}" fill="url(#itop)"/>`;
  s += `<ellipse cx="${cx}" cy="${icy}" rx="${IRX - 4}" ry="${IRY - 4}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`;
  s += `<ellipse cx="${cx}" cy="${cy - 6}" rx="330" ry="205" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="10"/>`;
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283, x = cx + Math.cos(a) * (IRX - 12), y = icy + Math.sin(a) * (IRY - 10); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="#fff3b0" opacity=".22"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="${['#fff6d8', '#ffd6f0', '#cfe8ff'][i % 3]}"/>`; }
  for (let i = 0; i < 90; i++) { const a = R() * 6.283, r = Math.sqrt(R()), x = cx + Math.cos(a) * (IRX - 50) * r, y = icy + Math.sin(a) * (IRY - 40) * r; s += i % 5 ? `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q2 -7 4 0 M${(x + 5).toFixed(0)} ${y.toFixed(0)} q2 -5 4 0" stroke="#fff" stroke-opacity=".3" stroke-width="1.5" fill="none"/>` : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="3" fill="${['#ffd6f0', '#fff3a8', '#cfe8ff'][i % 3]}"/>`; }
  // vị trí 8 khu vườn
  const gs = S.gardens.filter(g => TS[g.sbd]);
  const pos = gs.map((g, i) => Object.assign({ g }, gardenPos(i, gs.length)));
  PLACES.forEach(p => { const f = p.from ? PLACES.find(q => q.id === p.from) : null, ax = f ? f.x : cx, ay = f ? f.y + 30 : cy + 30; s += `<path d="M${ax} ${ay} Q${(ax + p.x) / 2} ${(ay + p.y) / 2 + 30} ${p.x} ${p.y}" stroke="#fff3c4" stroke-opacity=".3" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M${ax} ${ay} Q${(ax + p.x) / 2} ${(ay + p.y) / 2 + 30} ${p.x} ${p.y}" stroke="#fff8e6" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="2 16" opacity=".9"/>`; });
  // lối đi phát sáng
  pos.forEach(p => s += `<path d="M${cx} ${cy} L${p.x.toFixed(1)} ${p.y.toFixed(1)}" stroke="#fff3c4" stroke-opacity=".25" stroke-width="30" stroke-linecap="round"/><path d="M${cx} ${cy} L${p.x.toFixed(1)} ${p.y.toFixed(1)}" stroke="#3a2a8a" stroke-opacity=".25" stroke-width="18" stroke-linecap="round" transform="translate(0 3)"/><path d="M${cx} ${cy} L${p.x.toFixed(1)} ${p.y.toFixed(1)}" stroke="url(#ipath)" stroke-width="16" stroke-linecap="round"/><path d="M${cx} ${cy} L${p.x.toFixed(1)} ${p.y.toFixed(1)}" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 14" stroke-linecap="round" opacity=".9"/>`);
  // đài sen pha lê ở giữa (Tháp Sao)
  let lotus = `<ellipse cx="${cx}" cy="${cy + 8}" rx="96" ry="44" fill="#3a2a8a" opacity=".35"/>`;
  lotus += `<path d="M${cx - 88} ${cy} A88 40 0 0 0 ${cx + 88} ${cy} L${cx + 88} ${cy + 14} A88 40 0 0 1 ${cx - 88} ${cy + 14}Z" fill="url(#iside)"/><ellipse cx="${cx}" cy="${cy}" rx="88" ry="40" fill="#efe6ff"/><ellipse cx="${cx}" cy="${cy}" rx="88" ry="40" fill="none" stroke="#fff" stroke-width="2.5"/>`;
  const petal = (a, len, w, fill, dy) => `<path transform="translate(${cx} ${cy - 10 + (dy || 0)}) rotate(${a})" d="M0 0 C${-w} ${-len * .35} ${-w * .6} ${-len * .85} 0 ${-len} C${w * .6} ${-len * .85} ${w} ${-len * .35} 0 0Z" fill="${fill}" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/>`;
  [-80, -56, -32, 32, 56, 80].forEach(a => lotus += petal(a, 64, 26, 'url(#ipet)'));
  [-44, -14, 14, 44].forEach(a => lotus += petal(a, 74, 22, 'url(#ipet)'));
  [-22, 0, 22].forEach(a => lotus += petal(a, 58, 18, 'url(#ipet2)', -4));
  lotus += `<ellipse cx="${cx}" cy="${cy - 118}" rx="90" ry="90" fill="url(#iglow)"/>`;
  lotus += `<path d="M${cx} ${cy - 58} l-16 -26 l16 -44 l16 44z" fill="#cfe8ff" opacity=".85"/><path d="M${cx} ${cy - 58} l-16 -26 l16 -44z" fill="#fff" opacity=".6"/>`;
  lotus += star5(cx, cy - 136, 30, '#ffd95a', '#fff6c8', 0) + `<path d="M${cx - 11} ${cy - 148} q5 -7 11 -8" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".8"/>`;
  lotus += `<g transform="translate(${cx - 86} ${cy - 54}) scale(.34)">${window.CHIBI.mi('happy')}</g>`;
  lotus += `<rect x="${cx - 70}" y="${cy + 25}" width="140" height="30" rx="15" fill="#3a2a8a" opacity=".35"/><rect x="${cx - 70}" y="${cy + 22}" width="140" height="30" rx="15" fill="#fffdfb"/><text x="${cx}" y="${cy + 42}" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="900" font-size="15" fill="#2b1450">✦ Tháp Sao MIRAE</text>`;
  const center = `<g id="isMi" style="cursor:pointer">${lotus}</g>`;
  const items = pos.map(p => ({ y: p.y, html: plotSVG(p, now) })).concat([{ y: cy, html: center }], PLACES.map(p => ({ y: p.y, html: placeSVG(p, day) })), sceneryItems(SE, day)).sort((a, b) => a.y - b.y);
  s += items.map(i => i.html).join('');
  s += `</svg>`;
  return s;
}

function plotSVG(p, now) {
  const g = p.g, t = TS[g.sbd], hue = t.hue, cond = condition(g, now), { st } = stageOf(g.total);
  const x = p.x, y = p.y, k = .33;
  let s = `<g class="plot" data-s="${g.sbd}" tabindex="0" role="button" aria-label="Vào vườn của ${esc(t.name)}">`;
  s += `<ellipse class="hl" cx="${x}" cy="${y}" rx="90" ry="54" fill="none" stroke="#f3d48a" stroke-width="4"/>`;
  s += `<ellipse cx="${x}" cy="${y + 16}" rx="84" ry="46" fill="#2a1a6a" opacity=".3"/><path d="M${x - 78} ${y} A78 44 0 0 0 ${x + 78} ${y} L${x + 78} ${y + 12} A78 44 0 0 1 ${x - 78} ${y + 12}Z" fill="${hsl(hue, 45, 58)}"/><path d="M${x - 78} ${y} A78 44 0 0 0 ${x + 78} ${y} L${x + 78} ${y + 12} A78 44 0 0 1 ${x - 78} ${y + 12}Z" fill="url(#iside2)"/>`;
  s += `<ellipse cx="${x}" cy="${y}" rx="78" ry="44" fill="${hsl(hue, 55, 80)}"/><ellipse cx="${x - 8}" cy="${y - 6}" rx="58" ry="30" fill="${hsl(hue, 70, 90)}"/><ellipse cx="${x}" cy="${y}" rx="77" ry="43" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5"/>`;
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; s += `<rect x="${(x + Math.cos(a) * 78 - 2.5).toFixed(1)}" y="${(y + Math.sin(a) * 44 - 12).toFixed(1)}" width="5" height="13" rx="2" fill="#fff8fd" stroke="#12052e" stroke-opacity=".25"/>`; }
  s += `<ellipse cx="${x + 22}" cy="${y - 40}" rx="${26 + st * 7}" ry="${24 + st * 7}" fill="${hsl(hue, 95, 75)}" opacity=".3" class="glow"/>`;
  s += `<g transform="translate(${(x + 22 - 262 * k).toFixed(1)} ${(y + 4 - 384 * k).toFixed(1)}) scale(${k})">${outlined(plantSVG(Object.assign({}, g, { hang: (g.hang || []).slice(0, 8), _newNote: 0 }), hue, cond))}</g>`;
  s += `<g><rect x="${x - 82}" y="${y + 27}" width="164" height="42" rx="8" fill="#12052e" opacity=".35"/><rect x="${x - 82}" y="${y + 24}" width="164" height="42" rx="8" fill="#fff8fd"/><text x="${x}" y="${y + 42}" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="900" font-size="16.5" fill="#2b1450">${esc(shortName(t.name))}</text><text x="${x}" y="${y + 59}" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="12.5" fill="#c23b86">SBD ${g.sbd} · 💌 ${g.total} lời chúc</text></g>`;
  s += `<ellipse cx="${x}" cy="${y - 10}" rx="96" ry="84" fill="transparent"/>`;
  s += `</g>`;
  return s;
}


function statusTag(g, now, cond, st) {
  const recent = Math.max(g.lastW || 0, g.lastF || 0, g.lastB || 0);
  let t = null;
  if (recent && now - recent < 30 * MIN) t = ['💌 Vừa nhận lời chúc', '#ffe6f2', '#b0287a'];
  else if (!g.total) t = ['🌟 Chờ lời chúc', '#f1e8ff', '#5a3a9a'];
  if (!t) return null;
  return { t: t[0], bg: t[1], fg: t[2], w: t[0].length * 7.2 + 22 };
}
/* ---------- chuyển động trên đảo: nhân vật đi dạo, pháo hoa, camera ---------- */
const WALK_LINES = ['Đi đọc lời chúc nè! 💌', 'Ghé Tháp Sao chơi~', 'Mi ơi, chào cậu!', 'Hôm nay vui ghê ✨', 'Sang vườn bạn chơi!', 'Cây mình lớn nhanh lắm!', 'Ai ghé vườn mình hông?', 'Đi hái quả sao nè ⭐'];
const WK = {}; let isoRAF = 0, camVB = null, camAnim = null, tourT = 0, fwNext = 0, FW = [], TAGS = [], camDirty = true;
const CAM_FULL = [-20, 40, 1040, 1260];
function islandKey() { const now = S.now + (Date.now() - S._recv); return period(now) + '|' + S.gardens.map(g => { const c = condition(g, now); return [g.sbd, g.total, (g.hang || []).length, c.fed, JSON.stringify(g.equip || '')].join(','); }).join(';'); }
/* Lớp HTML cho nhân vật & nhãn: trình duyệt chỉ dịch chuyển (GPU), không phải vẽ lại cả đảo */
function islandLayersHTML() {
  const now = S.now + (Date.now() - S._recv);
  const gs = S.gardens.filter(g => TS[g.sbd]);
  let h = '<div class="isl-walk">';
  gs.forEach((g, i) => {
    const { x, y } = gardenPos(i, gs.length);
    const cond = condition(g, now), { st } = stageOf(g.total), tg = statusTag(g, now, cond, st);
    if (tg) h += `<div class="itag" data-x="${(x + 22).toFixed(1)}" data-y="${(y - 150).toFixed(1)}"><span style="background:${tg.bg};color:${tg.fg};animation-delay:-${(i * .4).toFixed(1)}s">${tg.t}</span></div>`;
    const [ex] = moodOf(g, now);
    h += `<div class="wkr" data-s="${g.sbd}" data-x="${(x - 38).toFixed(1)}" data-y="${(y + 12).toFixed(1)}"><div class="wkb"><svg class="wks" viewBox="-80 -235 160 245">${window.CHIBI.chibi(g.sbd, ex === 'surprised' ? 'normal' : ex, 'idle', 'P' + g.sbd, equipOf(g))}</svg></div><div class="wbub"></div></div>`;
  });
  return h + '</div>';
}
/* hạt sáng, sao băng, pháo hoa: một canvas, dùng ảnh mẫu vẽ sẵn */
let IFX = null; const SPR = {};
function sprite(c) {
  if (SPR[c]) return SPR[c];
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(.25, `rgba(${c},.8)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  return SPR[c] = cv;
}
/* ban ngày: mây trôi + tia nắng xoay; mọi lúc: lấp lánh (ảnh mẫu vẽ sẵn, rất nhẹ) */
let CSPR = null, RSPR = null, GLSPR = null;
function cloudSprite() { if (CSPR) return CSPR; const c = document.createElement('canvas'); c.width = 180; c.height = 80; const x = c.getContext('2d'); x.fillStyle = 'rgba(255,255,255,.95)'; [[50, 50, 26], [82, 38, 32], [118, 46, 26], [140, 56, 18], [30, 60, 16]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 6.3); x.fill(); }); x.fillRect(30, 50, 115, 24); x.fillStyle = 'rgba(210,225,255,.55)'; x.fillRect(30, 66, 115, 8); return CSPR = c; }
function raySprite() { if (RSPR) return RSPR; const c = document.createElement('canvas'); c.width = c.height = 360; const x = c.getContext('2d'), g = x.createRadialGradient(180, 180, 10, 180, 180, 180); g.addColorStop(0, 'rgba(255,248,200,.9)'); g.addColorStop(1, 'rgba(255,248,200,0)'); x.fillStyle = g; x.translate(180, 180); for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(-14, -180); x.lineTo(14, -180); x.closePath(); x.fill(); } return RSPR = c; }
function glintSprite() { if (GLSPR) return GLSPR; const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.translate(20, 20); x.beginPath(); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.moveTo(0, 0); x.quadraticCurveTo(2, -2, 0, -19); x.quadraticCurveTo(-2, -2, 0, 0); } x.fill(); const g = x.createRadialGradient(0, 0, 0, 0, 0, 8); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-8, -8, 16, 16); return GLSPR = c; }
const FSPR = {};
function fallSprite(kind, c) {
  const key = kind + c; if (FSPR[key]) return FSPR[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = 48; const x = cv.getContext('2d'); x.translate(24, 24);
  if (kind === 'petal') { x.fillStyle = ['#ffc2dc', '#ffd6e8', '#ffb0cf'][c]; x.beginPath(); x.moveTo(0, -18); x.bezierCurveTo(16, -12, 14, 12, 0, 18); x.bezierCurveTo(-14, 12, -16, -12, 0, -18); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-4, -4, 4, 8, -.4, 0, 6.3); x.fill(); }
  else if (kind === 'leaf') { x.fillStyle = ['#ff8a3d', '#e2552e', '#f2b134'][c]; x.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .62, r = i % 2 ? 13 : 20; x.lineTo(Math.cos(a) * r, Math.sin(a) * r + 4); x.lineTo(Math.cos(a + .31) * 8, Math.sin(a + .31) * 8 + 4); } x.lineTo(0, 14); x.closePath(); x.fill(); x.strokeStyle = 'rgba(120,50,20,.6)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, 20); x.lineTo(0, -10); x.stroke(); }
  else if (kind === 'snow') { const g = x.createRadialGradient(0, 0, 0, 0, 0, 22); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 22, 0, 6.3); x.fill(); }
  else { x.fillStyle = ['#ffd0ec', '#cfe8ff', '#fff3a8'][c]; [[-1, 1], [1, 1]].forEach(([sx]) => { x.beginPath(); x.ellipse(sx * 9, -4, 10, 13, sx * .5, 0, 6.3); x.fill(); x.beginPath(); x.ellipse(sx * 7, 9, 7, 8, sx * .3, 0, 6.3); x.fill(); }); x.fillStyle = '#4a3a6a'; x.fillRect(-1.5, -12, 3, 24); }
  return FSPR[key] = cv;
}
function skyFx(x, w, h, now, dt, st, sun, cy0, ra) {
  const t = now / 1000, pd = period(S ? S.now + (Date.now() - S._recv) : Date.now()), day = pd === 'day' || pd === 'dawn';
  if (day) {
    const rs = Math.min(w, h) * .55; x.save(); x.globalAlpha = (ra || .28) + .06 * Math.sin(t * .8); x.translate(w * sun[0], h * sun[1]); x.rotate(t * .06); x.drawImage(raySprite(), -rs, -rs, rs * 2, rs * 2); x.restore();
    if (!st.cl) st.cl = Array.from({ length: 4 }, (_, i) => ({ x: Math.random() * w, y: h * ((cy0 || .06) + i * (cy0 ? .025 : .07) + Math.random() * .03), s: .45 + Math.random() * .5, v: 6 + Math.random() * 10 }));
    for (const c of st.cl) { c.x += c.v * dt; const cw = 180 * c.s * Math.max(.6, w / 900); if (c.x > w + 20) c.x = -cw - 20; x.globalAlpha = .55 + c.s * .3; x.drawImage(cloudSprite(), c.x, c.y, cw, cw * .44); }
  }
  // hạt rơi theo mùa: hoa đào (xuân), lá phong (thu), tuyết (đông), bướm nhỏ (hạ)
  const se = season(), kind = { spring: 'petal', autumn: 'leaf', winter: 'snow', summer: 'fly' }[se];
  if (!st.fall || st.fall.kind !== kind) { const n = kind === 'snow' ? 46 : kind === 'fly' ? 8 : 26; st.fall = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, v: .4 + Math.random() * .8, ph: Math.random() * 6.3, r: Math.random() * 6.3, z: .6 + Math.random() * .8, c: Math.floor(Math.random() * 3) })); st.fall.kind = kind; }
  const sc = Math.max(.7, Math.min(1.6, w / 700));
  for (const p of st.fall) {
    if (kind === 'fly') { p.x += Math.cos(t * .7 + p.ph) * 30 * dt; p.y += Math.sin(t * 1.3 + p.ph * 2) * 22 * dt; if (p.x < -20) p.x = w + 10; if (p.x > w + 20) p.x = -10; if (p.y < h * .2) p.y = h * .2; if (p.y > h * .9) p.y = h * .9; }
    else { const sp = kind === 'snow' ? 26 : 34; p.y += (sp + 22 * p.v) * dt * sc; p.x += (Math.sin(t * (kind === 'snow' ? .8 : 1.4) + p.ph) * (kind === 'snow' ? 10 : 22) + (kind === 'snow' ? 0 : 8)) * dt * sc; p.r += (kind === 'snow' ? 0 : 1.6 * p.v) * dt; if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w; } if (p.x > w + 14) p.x = -10; }
    const z = (kind === 'snow' ? 7 : kind === 'fly' ? 16 : 13) * p.z * sc;
    x.save(); x.globalAlpha = kind === 'snow' ? .9 : kind === 'fly' ? .95 : .85; x.translate(p.x, p.y);
    if (kind === 'fly') x.scale(Math.abs(Math.sin(t * 9 + p.ph)) * .7 + .3, 1); else x.rotate(p.r);
    x.drawImage(fallSprite(kind, p.c), -z / 2, -z / 2, z, z); x.restore();
  }
  // lấp lánh: ngôi sao 4 cánh loé lên rồi tắt
  st.gl = st.gl || []; if (now > (st.nextGl || 0)) { st.nextGl = now + (day ? 260 : 160) + Math.random() * 220; st.gl.push({ x: w * (.1 + Math.random() * .8), y: h * (.15 + Math.random() * .7), t0: now, z: 8 + Math.random() * 12 }); }
  st.gl = st.gl.filter(g => { const q = (now - g.t0) / 900; if (q >= 1) return false; const a = Math.sin(q * Math.PI); x.globalAlpha = a * (day ? .8 : 1); const z = g.z * (.5 + a * .7); x.drawImage(glintSprite(), g.x - z / 2, g.y - z / 2, z, z); return true; });
  x.globalAlpha = 1;
}
function mote(w, h, any) { return { x: Math.random() * w, y: any ? Math.random() * h : h + 10, r: .8 + Math.random() * 2.2, vy: 8 + Math.random() * 22, ph: Math.random() * 6.3, sp: 1 + Math.random() * 2, c: ['255,243,176', '255,214,240', '207,232,255', '231,200,255'][Math.floor(Math.random() * 4)], k: Math.random() < .2 }; }
function islFxInit() {
  const isl = $('island'); if (!isl) return;
  let c = isl.querySelector('.isl-fx');
  if (!c) { c = document.createElement('canvas'); c.className = 'isl-fx'; isl.insertBefore(c, $('popcard')); }
  const r = isl.getBoundingClientRect(), d = Math.min(1, devicePixelRatio || 1);
  isl.style.setProperty('--k', (r.width / 800).toFixed(4));
  if (!IFX || IFX.w !== r.width || IFX.h !== r.height) {
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
    const N = Math.round(Math.min(46, r.width / 15));
    IFX = { c, x, w: r.width, h: r.height, p: Array.from({ length: N }, () => mote(r.width, r.height, true)), sh: [], nextSh: 0 };
    camDirty = true;
  }
}
function starPath(x, p, r) { x.beginPath(); x.moveTo(p.x, p.y - r); x.quadraticCurveTo(p.x, p.y, p.x + r, p.y); x.quadraticCurveTo(p.x, p.y, p.x, p.y + r); x.quadraticCurveTo(p.x, p.y, p.x - r, p.y); x.quadraticCurveTo(p.x, p.y, p.x, p.y - r); x.fill(); }
function islFx(now, dt) {
  if (!IFX) return; const { x, w, h } = IFX; x.clearRect(0, 0, w, h);
  skyFx(x, w, h, now, dt, IFX, [.9, .06], .01, .16);
  const night = period(S ? S.now + (Date.now() - S._recv) : Date.now()) !== 'day', t = now / 1000;
  for (const p of IFX.p) {
    p.y -= p.vy * dt; p.x += Math.sin(t * p.sp + p.ph) * .25;
    if (p.y < -10) Object.assign(p, mote(w, h, false));
    const a = (.35 + .65 * Math.pow(Math.max(0, Math.sin(t * p.sp * 1.6 + p.ph)), 2)) * (night ? 1 : .8);
    x.globalAlpha = a;
    if (p.k) { x.fillStyle = `rgb(${p.c})`; starPath(x, p, p.r * 2.6); }
    else { const s = p.r * 8; x.drawImage(sprite(p.c), p.x - s / 2, p.y - s / 2, s, s); }
  }
  if (night && now > IFX.nextSh) { IFX.nextSh = now + 3500 + Math.random() * 5000; IFX.sh.push({ x: w * (.3 + Math.random() * .7), y: h * Math.random() * .3, t0: now }); }
  IFX.sh = IFX.sh.filter(s => { const k = (now - s.t0) / 900; if (k > 1) return false; const sx = s.x - k * 220, sy = s.y + k * 110; x.globalAlpha = 1 - k; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + 50, sy - 25); x.stroke(); x.globalAlpha = (1 - k) * .4; x.beginPath(); x.moveTo(sx + 50, sy - 25); x.lineTo(sx + 90, sy - 45); x.stroke(); return true; });
  // pháo hoa, tim (toạ độ đảo → toạ độ màn hình)
  const C = camVB || CAM_FULL, k = w / C[2];
  HEARTS = HEARTS.filter(hh => { const q = (now - hh.t0 - hh.d) / 1600; if (q >= 1) return false; if (q < 0) return true; const X = (hh.x + hh.vx * q - C[0]) * k, Y = (hh.y - q * 70 - C[1]) * k, z = (14 + q * 6) * Math.max(.6, k); x.globalAlpha = q < .2 ? q * 5 : 1 - (q - .2) / .8; x.drawImage(heartSprite(), X - z / 2, Y - z / 2, z, z); return true; });
  FW = FW.filter(f => { const q = (now - f.t0) / 1400; if (q >= 1) return false; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = 10 + q * 70, X = (f.x + Math.cos(a) * r - C[0]) * k, Y = (f.y + Math.sin(a) * r + q * q * 30 - C[1]) * k, s = (i % 2 ? 9 : 6) * Math.max(.6, k); x.globalAlpha = 1 - q; x.drawImage(sprite(i % 3 ? f.c : '255,255,255'), X - s / 2, Y - s / 2, s, s); } return true; });
  x.globalAlpha = 1;
}
function islandInit() {
  islFxInit();
  const isl = $('island'), base = isl.querySelector('.isl-base'); if (!base) return;
  if (camVB && !camAnim) base.setAttribute('viewBox', camVB.join(' '));
  isl.querySelectorAll('.wkr').forEach(el => {
    const sb = el.dataset.s, hx = +el.dataset.x, hy = +el.dataset.y;
    const w = WK[sb] || (WK[sb] = { st: 'home', t0: performance.now(), wait: 2000 + Math.random() * 7000, x: hx, y: hy });
    w.hx = hx; w.hy = hy; w.el = el; w.b = el.querySelector('.wbub'); w.k = el.querySelector('.wkb'); w.s = el.querySelector('.wks'); w.flip = 0; w.walk = 0;
    if (w.st === 'home') { w.x = hx; w.y = hy; }
  });
  TAGS = [...isl.querySelectorAll('.itag')].map(e => ({ e, x: +e.dataset.x, y: +e.dataset.y }));
  camDirty = true;
  if (!isoRAF) isoRAF = requestAnimationFrame(isoLoop);
}
function place(e, x, y, C, k, s) { e.style.transform = `translate3d(${((x - C[0]) * k).toFixed(1)}px,${((y - C[1]) * k).toFixed(1)}px,0) scale(${s.toFixed(3)})`; }
function isoLoop(now) {
  isoRAF = 0;
  const dtI = Math.min(.05, (now - (isoLoop._t || now)) / 1000); isoLoop._t = now;
  if (route || !$('island') || document.hidden || document.body.classList.contains('paused')) return;
  const isl = $('island'), base = isl.querySelector('.isl-base'); if (!base || !IFX) { isoRAF = requestAnimationFrame(isoLoop); return; }
  // camera: trong lúc bay dùng transform (GPU), xong mới đổi viewBox cho nét
  if (camAnim) {
    const p = Math.min(1, (now - camAnim.t0) / camAnim.d), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    camVB = camAnim.a.map((v, i) => v + (camAnim.b[i] - v) * e);
    const V0 = camAnim.a, C = camVB, kk = IFX.w / C[2];
    if (KIOSK) base.setAttribute('viewBox', C.map(v => v.toFixed(1)).join(' ')); // màn chiếu: đổi viewBox từng khung để không lộ vùng trống
    else base.style.transform = `translate3d(${((V0[0] - C[0]) * kk).toFixed(1)}px,${((V0[1] - C[1]) * kk).toFixed(1)}px,0) scale(${(V0[2] / C[2]).toFixed(4)})`;
    camDirty = true;
    if (p >= 1) { base.setAttribute('viewBox', camVB.map(v => v.toFixed(1)).join(' ')); base.style.transform = ''; const cb = camAnim.cb; camAnim = null; if (cb) cb(); }
  } else if (tourT && now > tourT) tourStep();
  const C = camVB || CAM_FULL, k = IFX.w / C[2], sc = k / (IFX.w / 800);
  const ids = Object.keys(WK);
  ids.forEach(sb => {
    const w = WK[sb]; if (!w.el || !w.el.isConnected) return;
    const el = now - w.t0; let moved = camDirty;
    if (w.st === 'home' && el > w.wait && !w.hold) {
      const other = ids[(ids.indexOf(sb) + (Math.random() < .5 ? 1 : ids.length - 1)) % ids.length], r = Math.random();
      w.toTower = false; w.place = null;
      if (r < .55) { const pl = PLACES[Math.floor(Math.random() * PLACES.length)], taken = ids.filter(o => o !== sb && WK[o].place === pl.id).map(o => WK[o].spot); let si = pl.spots.findIndex((_, j) => taken.indexOf(j) < 0); if (si < 0) si = 0; const sp = pl.spots[si]; w.place = pl.id; w.spot = si; w.tx = pl.x - 38 + sp[0]; w.ty = pl.y + 12 + sp[1]; }
      else if (r < .8 || !WK[other]) { const a = Math.random() * 6.283; w.toTower = true; w.tx = IW.cx - 38 + Math.cos(a) * 80; w.ty = IW.cy + 20 + Math.abs(Math.sin(a)) * 30 + 8; }
      else { w.tx = WK[other].hx + 50; w.ty = WK[other].hy - 6; }
      w.sx = w.x; w.sy = w.y; w.st = 'go'; w.t0 = now; w.dur = Math.hypot(w.tx - w.sx, w.ty - w.sy) / 55 * 1000;
      updWS(sb); say(w, Math.random() < .6 ? WALK_LINES[Math.floor(Math.random() * WALK_LINES.length)] : '');
    } else if (w.st === 'go' || w.st === 'back') {
      const p = Math.min(1, el / w.dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      w.x = w.sx + (w.tx - w.sx) * e; w.y = w.sy + (w.ty - w.sy) * e; moved = true;
      const flip = w.tx < w.sx ? 1 : 0;
      if (flip !== w.flip) { w.flip = flip; w.s.style.transform = flip ? 'scaleX(-1)' : ''; }
      if (!w.walk) { w.walk = 1; w.k.classList.add('walking'); }
      if (p >= 1) { if (w.st === 'go') { w.st = 'stay'; w.t0 = now; w.wait = (w.place ? 4500 : 1800) + Math.random() * 3000; arrive(sb, w, now); } else { w.st = 'home'; w.t0 = now; w.wait = 5000 + Math.random() * 9000; if (w.flip) { w.flip = 0; w.s.style.transform = ''; } } w.walk = 0; w.k.classList.remove('walking'); updWS(sb); }
    } else if (w.st === 'stay' && el > w.wait) {
      w.sx = w.x; w.sy = w.y; w.tx = w.hx; w.ty = w.hy; w.st = 'back'; w.place = null; setTimeout(() => updWS(sb)); w.t0 = now; w.dur = Math.hypot(w.tx - w.sx, w.ty - w.sy) / 55 * 1000;
    }
    if (moved) place(w.el, w.x, w.y, C, k, sc);
    if (w.sayUntil && now > w.sayUntil) { w.b.classList.remove('on'); w.sayUntil = 0; }
  });
  if (camDirty) TAGS.forEach(t => place(t.e, t.x, t.y, C, k, sc));
  camDirty = false;
  const pd = period(S ? S.now + (Date.now() - S._recv) : Date.now());
  if (now > fwNext) { fwNext = now + (pd === 'day' ? 6000 : 2400) + Math.random() * 3000; firework(330 + Math.random() * 340, 160 + Math.random() * 90); }
  isoLoop._fx = (isoLoop._fx || 0) + dtI; if ((isoLoop._n = (isoLoop._n || 0) + 1) % 2 === 0) { islFx(now, isoLoop._fx); isoLoop._fx = 0; }
  isoRAF = requestAnimationFrame(isoLoop);
}
/* tới khu vui chơi: nói câu riêng của khu, gặp bạn thì trò chuyện + thả tim */
function arrive(sb, w, now) {
  const pl = w.place && PLACES.find(p => p.id === w.place);
  if (!pl) return;
  const mates = Object.keys(WK).filter(o => o !== sb && WK[o].place === pl.id && WK[o].st === 'stay');
  if (mates.length) {
    const m = WK[mates[0]]; say(w, pick(PAIR_LINES)); setTimeout(() => say(m, pick(PAIR_LINES)), 900);
    heartsAt(w.x + 38, w.y - 70); setTimeout(() => heartsAt(m.x + 38, m.y - 70), 900);
    m.wait = Math.max(m.wait, now - m.t0 + 3500);
  } else if (Math.random() < .8) say(w, pick(pl.lines));
}
let HEARTS = [];
function heartsAt(x, y, n) { const t0 = performance.now(); for (let i = 0; i < (n || 5); i++) HEARTS.push({ x: x + (Math.random() - .5) * 30, y, vx: (Math.random() - .5) * 18, d: i * 90, t0, c: ['255,143,192', '255,214,240', '255,231,163'][i % 3] }); }
let HSPR = null;
function heartSprite() { if (HSPR) return HSPR; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#ff8fc0'; x.beginPath(); x.moveTo(16, 28); x.bezierCurveTo(-6, 14, 4, -2, 16, 9); x.bezierCurveTo(28, -2, 38, 14, 16, 28); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(10, 10, 3, 0, 6.3); x.fill(); return HSPR = c; }
/* điều khiển khi quay video (?film=1) */
if (/[?&]film=1/.test(location.search)) window.VS_FILM = {
  cam: (b, d) => { tourT = 0; camTo(b, d || 1200); },
  full: d => { tourT = 0; camTo(CAM_FULL, d || 900); },
  walk(sb, pid, si) { const w = WK[sb], pl = PLACES.find(p => p.id === pid); if (!w || !pl) return; const sp = pl.spots[si || 0]; w.place = pid; w.spot = si || 0; w.toTower = false; w.sx = w.x; w.sy = w.y; w.tx = pl.x - 38 + sp[0]; w.ty = pl.y + 12 + sp[1]; w.st = 'go'; w.t0 = performance.now(); w.dur = Math.hypot(w.tx - w.sx, w.ty - w.sy) / 90 * 1000; updWS(sb); },
  hold(on) { Object.values(WK).forEach(w => { if (w.st === 'home') { w.t0 = performance.now(); w.wait = on ? 1e9 : 2000 + Math.random() * 4000; } }); },
  say: (sb, t) => WK[sb] && say(WK[sb], t), hearts: sb => WK[sb] && heartsAt(WK[sb].x + 38, WK[sb].y - 80, 7), places: PLACES,
};
function updWS(sb) { const e = document.querySelector(`.ws[data-s="${sb}"]`); if (e) e.textContent = walkStatus(sb); }
function say(w, text) { if (!text || !w.b) return; w.b.textContent = text; w.b.classList.add('on'); w.sayUntil = performance.now() + 2600; }
function firework(x, y) { const cols = ['255,231,163', '255,159,196', '142,232,245', '199,155,255']; FW.push({ x, y, c: cols[Math.floor(Math.random() * cols.length)], t0: performance.now() }); }
function camTo(b, d, cb) {
  const base = $('island') && $('island').querySelector('.isl-base');
  let a = camVB || CAM_FULL;
  if (camAnim && base) { base.setAttribute('viewBox', a.map(v => v.toFixed(1)).join(' ')); base.style.transform = ''; }
  camAnim = { a: a.slice(), b, d: d || 900, t0: performance.now(), cb };
  if (!isoRAF) isoRAF = requestAnimationFrame(isoLoop);
}
let tourIdx = 0;
/* màn chiếu: giữ khung hình cùng tỉ lệ toàn cảnh để đảo không co giãn */
function kbox(b) { if (!KIOSK) return b; const asp = CAM_FULL[2] / CAM_FULL[3], w = b[2] * 1.12, h = w / asp, cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2; return [cx - w / 2, cy - h / 2, w, h]; }
function tourStep() {
  if (KIOSK && tourIdx > 0 && tourIdx % 12 === 0 && !tourStep._full) { tourStep._full = 1; camTo(CAM_FULL, 1800, () => { tourT = performance.now() + 6000; }); tourT = 0; return; }
  tourStep._full = 0;
  const ids = Object.keys(WK); if (!ids.length) return;
  if (tourIdx % 3 === 2) { const pl = PLACES[Math.floor(tourIdx / 3) % PLACES.length]; tourIdx++; camTo(kbox([pl.x - 210, pl.y - 230, 420, 372]), 1600, () => { tourT = performance.now() + 2400; }); tourT = 0; return; }
  const w = WK[ids[tourIdx % ids.length]]; tourIdx++;
  camTo(kbox([w.hx + 38 - 190, w.hy - 168, 380, 337]), 1600, () => { tourT = performance.now() + 2200; });
  tourT = 0;
  say(w, pick(LINES.hi));
}
function camMode(m) {
  window.SOUND && SOUND.play('click');
  document.querySelectorAll('#seg .cambtn[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  if (m === 'tour') { tourIdx = 0; tourStep(); } else { tourT = 0; camTo(CAM_FULL, 900); }
}

/* ---------- giao diện ---------- */
function setStatus() {
  const el = $('status'), tx = $('statusText');
  if (!S) { tx.textContent = MOCK ? 'Chế độ thử' : 'Đang tải…'; return; }
  const on = S.status === 'MO';
  el.classList.toggle('off', !on);
  tx.textContent = (MOCK ? 'Thử · ' : '') + (on ? 'Vườn đang mở' : 'Vườn tạm đóng');
}
function meBar() {
  const b = $('meBox'); if (!b) return;
  let h = '';
  if (me) {
    h += `<div class="who"><div class="wav">🏡</div><div class="wtx"><div class="wl">Cư dân MIRAE</div><div class="wn">${esc(me.name)}</div></div><button class="btnlink" id="outMe">Đăng xuất</button></div>`;
    h += left != null ? `<div class="meline">💌 Còn <b>${left}</b>/${limit} lời chúc hôm nay${left === 0 ? ' · hẹn bạn ngày mai' : ''}</div>` : `<div class="meline">💌 Mỗi ngày bạn gửi được ${(S && S.limits && S.limits.audience) || 10} lời chúc</div>`;
  } else h += `<div class="meline">Trở thành cư dân MIRAE để gửi lời chúc tới các thí sinh – mỗi ngày ${(S && S.limits && S.limits.audience) || 10} lời chúc.</div><button class="btn sm" id="joinMe" style="width:100%;margin-top:8px">🏡 Trở thành cư dân</button>`;
  b.innerHTML = h;
  const t = $('tsCard');
  if (t) {
    t.innerHTML = tsInfo ? `<div class="who"><div class="wav">🌟</div><div class="wtx"><div class="wl">Thí sinh</div><div class="wn">${esc(tsInfo.name)}</div></div><button class="btnlink" id="outTS">Đăng xuất</button></div><button class="btn sm ghost" id="goMine" style="width:100%;margin-top:8px">Vào vườn của tôi →</button>`
      : `<div class="meline">Thí sinh đăng nhập bằng mã vườn BTC gửi để đọc lời chúc riêng tư, trang trí vườn và tạo dáng nhân vật.</div><button class="btn sm ghost" id="tsIn" style="width:100%;margin-top:8px">🌟 Đăng nhập thí sinh</button>`;
  }
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f; };
  on('outMe', logoutMe); on('joinMe', () => openJoin()); on('outTS', () => { logoutTS(); toast('Đã đăng xuất thí sinh'); }); on('tsIn', openTS); on('goMine', () => tsInfo && go(tsInfo.sbd));
  if ($('totalTxt') && S) $('totalTxt').textContent = `${S.totalAll.toLocaleString('vi-VN')} lời chúc`;
}
function logoutMe() { me = null; left = null; limit = null; save('vs_me', null); meBar(); if (route) renderGarden(true); toast('Đã đăng xuất cư dân'); }
function avatarSVG(g) { return `<svg viewBox="-56 -196 112 112">${window.CHIBI.chibi(g.sbd, 'happy', 'idle', 'A' + g.sbd, equipOf(g))}</svg>`; }
function walkStatus(sb) {
  const w = WK[sb]; if (!w) return 'Đang ở vườn';
  if (w.st === 'go') { const pl = w.place && PLACES.find(p => p.id === w.place); return pl ? 'Đang tới ' + pl.name.replace(/^\S+\s/, '') : w.toTower ? 'Đang đi tới Tháp Sao' : 'Đang sang vườn bạn'; }
  if (w.st === 'stay') { const pl = w.place && PLACES.find(p => p.id === w.place); return pl ? 'Đang ở ' + pl.name.replace(/^\S+\s/, '') : w.toTower ? 'Đang chơi ở Tháp Sao' : 'Đang thăm vườn bạn'; }
  if (w.st === 'back') return 'Đang về vườn';
  return 'Đang ở vườn';
}
function renderMembers() {
  const m = $('members'); if (!m || !S) return;
  const now = S.now + (Date.now() - S._recv);
  m.innerHTML = S.gardens.filter(g => TS[g.sbd]).map(g => { const { st } = stageOf(g.total), c = condition(g, now); const icon = '💌';
    return `<div class="mem${focusS === g.sbd ? ' on' : ''}" data-s="${g.sbd}"><div class="av">${avatarSVG(g)}</div><div><div class="nm2">${esc(shortName(TS[g.sbd].name))}</div><div class="ln"><span class="ws" data-s="${g.sbd}">${walkStatus(g.sbd)}</span> · <b>${icon} ${g.total}</b></div></div></div>`; }).join('');
}
function renderSide() {
  if (!S) return;
  const gs = S.gardens.filter(g => TS[g.sbd]);
  if ($('progress')) $('progress').innerHTML = gs.map(g => { const mx = Math.max(1, ...gs.map(q => q.total)); const pct = Math.round(g.total / mx * 100); return `<div class="prog"><span class="pn">${esc(shortName(TS[g.sbd].name))}</span><span class="pbar"><i style="width:${pct}%;background:${hsl(TS[g.sbd].hue, 85, 72)}"></i></span><span class="pv">💌 ${g.total}</span></div>`; }).join('');
  const f = S.feed || [];
  $('feed').innerHTML = f.length ? `<div class="feed">${f.slice(0, 7).map(x => { const t = TS[x.sbd], nm = t ? esc(shortName(t.name)) : x.sbd, pv = x.acts === 'priv'; if (x.acts !== 'pub' && !pv) return `<div class="fi"><span>🌱</span><span><b>${esc(x.who)}</b> ghé vườn ${nm}</span><span class="tm">${ago(x.t)}</span></div>`; return `<div class="fi"><span>${pv ? '🔒' : '💌'}</span><span>${pv ? 'Một người giấu tên gửi lời chúc riêng cho' : `<b>${esc(x.who)}</b> gửi lời chúc cho`} ${nm}</span><span class="tm">${ago(x.t)}</span></div>`; }).join('')}</div>` : '<div class="meline" style="color:#8a80a8">Chưa có hoạt động nào – gửi lời chúc đầu tiên nhé! 💌</div>';
  meBar();
}
function ago(t) { const d = Math.max(0, (S.now + (Date.now() - S._recv) - t) / 60000); return d < 1 ? 'vừa xong' : d < 60 ? Math.floor(d) + ' phút' : d < 1440 ? Math.floor(d / 60) + ' giờ' : Math.floor(d / 1440) + ' ngày'; }
let focusS = '';
function focusGarden(sb) {
  const w = WK[sb], g = gardenOf(sb); if (!g) return;
  window.SOUND && SOUND.play('pop'); focusS = sb; tourT = 0; document.querySelectorAll('#seg .cambtn[data-m]').forEach(b => b.classList.remove('on'));
  Object.values(WK).forEach(x => x.hold = false);
  if (w) { w.hold = true; if (w.st !== 'home') { w.sx = w.x; w.sy = w.y; w.tx = w.hx; w.ty = w.hy; w.st = 'back'; w.t0 = performance.now(); w.dur = Math.max(400, Math.hypot(w.tx - w.sx, w.ty - w.sy) / 120 * 1000); } camTo([w.hx + 38 - 240, w.hy - 220, 480, 426], 700); setTimeout(() => say(w, pick(LINES.hi)), 400); }
  const { st, p, hi } = stageOf(g.total), t = TS[sb];
  $('popcard').innerHTML = `<div class="pt">${esc(t.name)}</div><div class="ps">SBD ${sb} · Lớp ${t.lop} · ⭐ ${g.coins || 0} xu</div><div class="pb"><i style="width:${hi ? Math.round(p * 100) : 100}%"></i></div><div class="ps">💌 ${g.total} lời chúc treo trên Cây Sao${g.msg ? ' · 💌 ' + esc(g.msg.slice(0, 50)) : ''}</div><div class="row2"><button class="cl">Đóng</button><button class="wv">👋 Vẫy chào</button><button class="go">Vào vườn gửi lời chúc →</button></div>`;
  $('popcard').classList.add('on');
  $('popcard').querySelector('.go').onclick = () => { camTo([w ? w.hx + 38 - 130 : 270, w ? w.hy - 120 : 360, 260, 234], 450, () => { go(sb); camVB = null; }); };
  $('popcard').querySelector('.cl').onclick = unfocus;
  $('popcard').querySelector('.wv').onclick = () => { if (!w) return; window.SOUND && SOUND.play('pop'); say(w, pick(['Chào cậu nha! 👋', 'Hihi, cảm ơn đã ghé thăm 💕', 'Nhớ gửi lời chúc cho mình nhé! 💌', 'Hôm nay vui ghê ✨', 'Yêu cậu 3000! 🥰'])); heartsAt(w.x + 38, w.y - 80, 7); w.k.classList.remove('jump'); void w.k.offsetWidth; w.k.classList.add('jump'); };
  renderMembers();
}
function unfocus() { Object.values(WK).forEach(x => x.hold = false); focusS = ''; $('popcard').classList.remove('on'); camMode('full'); renderMembers(); }
function renderHub() {
  if (!S) return;
  const isl = $('island');
  if (isl) { const k = islandKey(); if (k !== renderHub._k || !isl.querySelector('.isl-svg svg')) { renderHub._k = k; isl.querySelector('.isl-svg').innerHTML = islandSVG() + islandLayersHTML(); } islandInit(); }
  if (isl && !isl._b) {
    isl._b = 1;
    isl.addEventListener('click', e => { if (e.target.closest('#popcard')) return; const p = e.target.closest('.plot') || e.target.closest('.wkr'); if (p) { if (focusS === p.dataset.s) return $('popcard').querySelector('.go').click(); return focusGarden(p.dataset.s); } if (e.target.closest('#isMi')) return $('miBtn').click(); if (focusS) unfocus(); });
    isl.addEventListener('keydown', e => { const p = e.target.closest && e.target.closest('.plot'); if (p && e.key === 'Enter') focusGarden(p.dataset.s); });
    $('members').addEventListener('click', e => { const m = e.target.closest('.mem'); if (!m) return; if (focusS === m.dataset.s) return $('popcard').querySelector('.go').click(); focusGarden(m.dataset.s); if (innerWidth < 1100) $('island').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  }
  renderMembers(); renderSide();
}
function gardenOf(sbd) { return S && S.gardens.find(g => g.sbd === sbd); }
let lastAct = 'water';
function renderGarden(keepScene) {
  const g = gardenOf(route); if (!g) return;
  const t = TS[g.sbd], { st, p, hi } = stageOf(g.total), now = S.now + (Date.now() - S._recv), cond = condition(g, now);
  if (!keepScene) { $('scene').innerHTML = sceneSVG(g, { big: true, act: lastAct, noChar: true }); gardenFx(); }
  $('gName').textContent = t.name;
  $('gSub').innerHTML = `SBD <b style="color:#c23b86">${g.sbd}</b> · Lớp ${esc(t.lop)} · 💌 <b>${g.total}</b> lời chúc`;
  $('gBar').style.width = (hi ? p * 100 : 100).toFixed(1) + '%';
  $('gBarNote').textContent = `💌 ${g.total} lời chúc · mỗi lời chúc là một mẩu note treo lên Cây Sao ✨`;
  $('gNeed').textContent = !g.total ? '🌟 Cây đang chờ lời chúc đầu tiên' : cond.fed ? '✨ Cây vừa nhận lời chúc, đang lấp lánh!' : '';
  $('turns').innerHTML = left == null ? `<span>Mỗi ngày bạn được gửi ${(S && S.limits && S.limits.audience) || 10} lời chúc</span>` : left > 0 ? `<span>Còn <b style="color:var(--gold)">${left}</b>/${limit || 10} lời chúc hôm nay</span>` : `<span>Bạn đã gửi hết lời chúc hôm nay – hẹn bạn ngày mai nhé! 🌙</span>`;
  const closed = S.status !== 'MO';
  $('noteBtn').disabled = closed || left === 0;
  renderNotes();
  $('gMsg').innerHTML = g.msg ? `<div class="msg">${esc(g.msg)}</div>` : '';
  const mine = tsInfo && tsInfo.sbd === g.sbd;
  $('tsBox').style.display = mine ? 'block' : 'none';
  $('tsLink').textContent = tsInfo ? `Đăng xuất thí sinh (${tsInfo.name})` : 'Bạn là thí sinh? Đăng nhập khu vườn';
  if (mine && document.activeElement !== $('tsMsg')) $('tsMsg').value = tsInfo.msg != null ? tsInfo.msg : (g.msg || '');
  $('gCoins').innerHTML = `⭐ Xu của vườn: <b>${g.coins || 0}</b><small style="display:block;font-size:11.5px;opacity:.75;font-weight:700">+10 xu mỗi lời chúc · +50 xu mỗi ngày</small>`;
}

/* hạt sáng trong vườn */
let GFX = null;
function gardenFx() {
  const sc = $('scene'); if (!sc) return;
  if (!GFX) { const c = document.createElement('canvas'); c.className = 'isl-fx'; GFX = { c, x: c.getContext('2d'), p: [], w: 0 }; }
  sc.appendChild(GFX.c);
  const r = sc.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1);
  if (GFX.w !== r.width) { GFX.w = r.width; GFX.h = r.height; GFX.c.width = r.width * d; GFX.c.height = r.height * d; GFX.x.setTransform(d, 0, 0, d, 0, 0); GFX.p = Array.from({ length: 26 }, () => mote(r.width, r.height, true)); }
  if (!GFX.raf) { const loop = now => { GFX.raf = 0; if (!route || document.hidden || document.body.classList.contains('paused')) return; if (now - (GFX.t || 0) < 30) { GFX.raf = requestAnimationFrame(loop); return; } const dt = Math.min(.05, (now - (GFX.t || now)) / 1000); GFX.t = now; const { x, w, h } = GFX; x.clearRect(0, 0, w, h); skyFx(x, w, h, now, dt, GFX, [.86, .16], 0, .16);
    for (const p of GFX.p) { p.y -= p.vy * dt * .7; p.x += Math.sin(now / 1000 * p.sp + p.ph) * .3; if (p.y < -10) Object.assign(p, mote(w, h, false)); const a = .3 + .7 * Math.pow(Math.max(0, Math.sin(now / 1000 * p.sp * 1.6 + p.ph)), 2); x.globalAlpha = a; if (p.k) { x.fillStyle = `rgb(${p.c})`; starPath(x, p, p.r * 2.4); } else { const z = p.r * 8; x.drawImage(sprite(p.c), p.x - z / 2, p.y - z / 2, z, z); } } x.globalAlpha = 1;
    GFX.raf = requestAnimationFrame(loop); }; GFX.raf = requestAnimationFrame(loop); }
}

/* ---------- cửa hàng & tủ đồ ---------- */
let shopTab = 'decor', shopPrevEq = null, shopSel = '';
function tsPreview() { return shopPrevEq && $('mShop').classList.contains('on') ? { equip: shopPrevEq } : null; }
function cloneEq(g) { const e = equipOf(g); return { decor: Object.assign({}, e.decor), outfit: e.outfit, head: e.head, hand: e.hand, back: e.back, bg: e.bg, pos: JSON.parse(JSON.stringify(e.pos || {})), look: Object.assign({}, e.look) }; }
function isOn(eq, it) { return it.kind === 'decor' ? eq.decor[it.slot] === it.id : eq[it.slot] === it.id; }
function setOn(eq, it, on) {
  if (it.kind === 'decor') { if (on) eq.decor[it.slot] = it.id; else eq.decor[it.slot] = ''; }
  else eq[it.slot] = on ? it.id : (it.slot === 'outfit' ? 'uniform' : '');
}
/* sắp xếp vị trí đồ trang trí: kéo thả trên khung xem trước */
function renderArrange(g) {
  const DE = shopPrevEq.decor, list = Object.keys(DE).filter(k => DE[k] && window.SHOP.by[DE[k]]);
  $('shopList').innerHTML = `<div class="arrhint">🖐️ Kéo các món đồ trong khung phía trên để đổi vị trí. Xong bấm <b>Lưu vị trí</b>.</div><div class="arrlist">${list.map(k => `<span class="arrchip">${window.SHOP.by[DE[k]].ic} ${esc(window.SHOP.by[DE[k]].name)}</span>`).join('')}</div><div class="row"><button class="btn ghost" id="arrReset">Đặt lại như cũ</button><button class="btn" id="arrSave">💾 Lưu vị trí</button></div>`;
  $('arrReset').onclick = () => { shopPrevEq.pos = {}; renderShop(); };
  $('arrSave').onclick = async () => {
    const r = await api({ action: 'equip', code: tsCode, equip: shopPrevEq }, true);
    if (!r.ok) return toast('Chưa lưu được, thử lại nhé');
    g.equip = r.equip || shopPrevEq; window.SOUND && SOUND.play('buy'); toast('Đã lưu vị trí đồ trang trí ✨'); renderGarden();
  };
  const svg = $('shopPrev').querySelector('svg'); if (!svg) return;
  let drag = null;
  svg.style.touchAction = 'none';
  svg.addEventListener('pointerdown', e => {
    const gEl = e.target.closest('[data-slot]'); if (!gEl) return;
    const k = gEl.dataset.slot, m = svg.getScreenCTM().inverse(), p0 = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), o = (shopPrevEq.pos[k] || [0, 0]).slice();
    drag = { k, m, p0, o, els: svg.querySelectorAll(`[data-slot="${k}"]`) }; svg.setPointerCapture(e.pointerId); drag.els.forEach(el => el.classList.add('dragging')); e.preventDefault();
  });
  svg.addEventListener('pointermove', e => {
    if (!drag) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(drag.m);
    const dx = Math.max(-140, Math.min(140, drag.o[0] + p.x - drag.p0.x)), dy = Math.max(-90, Math.min(90, drag.o[1] + p.y - drag.p0.y));
    shopPrevEq.pos[drag.k] = [Math.round(dx), Math.round(dy)];
    drag.els.forEach(el => el.setAttribute('transform', `translate(${Math.round(dx)} ${Math.round(dy)})`));
  });
  const end = () => { if (drag) { drag.els.forEach(el => el.classList.remove('dragging')); drag = null; window.SOUND && SOUND.play('pop'); } };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
}
/* tạo dáng nhân vật: da, tóc, mái, màu tóc, biểu cảm, trang phục miễn phí */
const LOOK_OPTS = {
  skin: { t: 'Màu da' }, hair: { t: 'Kiểu tóc', n: ['Dài thẳng', 'Xoăn sóng', 'Búi tròn', 'Buộc lệch', 'Ngắn bob', 'Hai bím', 'Đuôi ngựa'] },
  bang: { t: 'Tóc mái', n: ['Mái thưa', 'Mái giữa', 'Mái lệch', 'Mái dày'] }, hc: { t: 'Màu tóc' },
  ex: { t: 'Biểu cảm', v: ['happy', 'normal', 'wink', 'star', 'shy', 'determined', 'sleepy'], n: ['Cười tươi', 'Dịu dàng', 'Nháy mắt', 'Mắt sao', 'Ngại ngùng', 'Quyết tâm', 'Buồn ngủ'] },
};
let lookEq = null;
function openLook() {
  const g = gardenOf(tsInfo && tsInfo.sbd); if (!g) return;
  lookEq = cloneEq(g); renderLook(); $('mLook').classList.add('on');
}
function renderLook() {
  const g = gardenOf(tsInfo.sbd), L = lookEq.look, C = window.CHIBI, cur = (k, i) => (L[k] != null ? L[k] : -1) === i;
  $('lookPrev').innerHTML = `<svg viewBox="-80 -235 160 245">${C.chibi(g.sbd, L.ex || 'happy', 'wave', 'LK', lookEq)}</svg>`;
  let h = `<div class="lrow"><b>${LOOK_OPTS.skin.t}</b><div class="lops">${C.SKINS.map((c, i) => `<button class="ldot${cur('skin', i) || (L.skin == null && !i) ? ' on' : ''}" data-k="skin" data-v="${i}" style="background:${c[0]}"></button>`).join('')}</div></div>`;
  h += `<div class="lrow"><b>${LOOK_OPTS.hair.t}</b><div class="lops">${LOOK_OPTS.hair.n.map((n, i) => `<button class="lbt${cur('hair', i) ? ' on' : ''}" data-k="hair" data-v="${i}">${n}</button>`).join('')}</div></div>`;
  h += `<div class="lrow"><b>${LOOK_OPTS.bang.t}</b><div class="lops">${LOOK_OPTS.bang.n.map((n, i) => `<button class="lbt${cur('bang', i) ? ' on' : ''}" data-k="bang" data-v="${i}">${n}</button>`).join('')}</div></div>`;
  h += `<div class="lrow"><b>${LOOK_OPTS.hc.t}</b><div class="lops">${C.HAIRC.map((c, i) => `<button class="ldot${cur('hc', i) ? ' on' : ''}" data-k="hc" data-v="${i}" style="background:${c}"></button>`).join('')}</div></div>`;
  h += `<div class="lrow"><b>${LOOK_OPTS.ex.t}</b><div class="lops">${LOOK_OPTS.ex.v.map((v, i) => `<button class="lbt${(L.ex || 'happy') === v ? ' on' : ''}" data-k="ex" data-v="${v}">${LOOK_OPTS.ex.n[i]}</button>`).join('')}</div></div>`;
  const free = window.SHOP.all.filter(i => i.kind === 'wear' && i.slot === 'outfit' && (i.price === 0 || (g.owned || []).indexOf(i.id) >= 0));
  h += `<div class="lrow"><b>Trang phục có sẵn</b><div class="lops">${free.map(i => `<button class="lbt${lookEq.outfit === i.id ? ' on' : ''}" data-k="outfit" data-v="${i.id}">${i.ic} ${esc(i.name)}</button>`).join('')}</div></div>`;
  $('lookOpts').innerHTML = h;
}
function openShop() {
  const g = gardenOf(tsInfo && tsInfo.sbd); if (!g) return;
  shopPrevEq = cloneEq(g); shopSel = '';
  $('mShop').classList.add('on'); renderShop();
}
function renderShop() {
  const g = gardenOf(tsInfo.sbd); if (!g) return;
  const { st } = stageOf(g.total), owned = g.owned || [], eq = cloneEq(g);
  $('shopCoins').textContent = '⭐ ' + (g.coins || 0) + ' xu';
  const selIt = shopSel && window.SHOP.by[shopSel];
  const pv = shopTab === 'arrange' || shopTab === 'bg' ? 'full' : selIt && /^sky|garland/.test(selIt.slot) ? 'top' : true;
  $('shopPrev').classList.toggle('arr', shopTab === 'arrange');
  $('shopPrev').innerHTML = sceneSVG(g, { big: true, prev: pv, equip: shopPrevEq, ex: 'happy' });
  if (shopTab === 'arrange') { renderArrange(g); return; }
  const items = window.SHOP.all.filter(i => i.kind === shopTab);
  const slots = []; items.forEach(i => { if (slots.indexOf(i.slot) < 0) slots.push(i.slot); });
  $('shopList').innerHTML = slots.map(sl => `<div class="slothd">${window.SHOP.SLOT_NAME[sl]}</div><div class="items">` + items.filter(i => i.slot === sl).map(i => {
    const own = i.price === 0 || owned.indexOf(i.id) >= 0, on = isOn(eq, i), lock = !own && i.st > st;
    const tag = on ? 'Đang dùng' : own ? 'Dùng' : lock ? `🔒 ${STAGES[i.st]}` : `⭐ ${i.price}`;
    return `<button class="item${own ? ' own' : ''}${on ? ' on' : ''}${lock ? ' lock' : ''}${shopSel === i.id ? ' sel' : ''}" data-id="${i.id}"><div class="e">${i.ic}</div><div class="n">${esc(i.name)}</div><span class="p">${tag}</span></button>`;
  }).join('') + `</div>`).join('');
}
async function shopClick(id) {
  const g = gardenOf(tsInfo.sbd), it = window.SHOP.by[id]; if (!g || !it) return;
  const { st } = stageOf(g.total), owned = g.owned || [], own = it.price === 0 || owned.indexOf(id) >= 0;
  const eq = cloneEq(g);
  if (shopSel !== id) { // lần chạm đầu: xem thử
    shopSel = id; shopPrevEq = cloneEq(g); setOn(shopPrevEq, it, true); renderShop(); window.SOUND && SOUND.play('click');
    if (it.kind === 'bg') toast(isOn(eq, it) ? 'Đang dùng phông nền này' : `Xem thử phông ${it.name} – chạm lần nữa để dùng (miễn phí)`, 2200);
    else if (!own) toast(it.st > st ? `Món này mở khi cây ${STAGES[it.st].toLowerCase()} – đang xem thử thôi nha` : `Xem thử ${it.name} – chạm lần nữa để mua (⭐ ${it.price})`, 2600);
    else if (!isOn(eq, it)) toast('Chạm lần nữa để dùng món này', 1800); else toast('Chạm lần nữa để cất món này', 1800);
    return;
  }
  if (!own) {
    if (it.st > st) { toast(`Cần cây ${STAGES[it.st].toLowerCase()} mới mua được nha 🌱`); return; }
    if ((g.coins || 0) < it.price) { toast(`Chưa đủ xu – cần ⭐ ${it.price}, vườn đang có ⭐ ${g.coins || 0}`); return; }
    const r = await api({ action: 'buy', code: tsCode, id }, true);
    if (!r.ok) { toast(r.code === 'NO_COINS' ? 'Chưa đủ xu ⭐' : r.code === 'LOCKED' ? 'Món này chưa mở khoá' : 'Chưa mua được, thử lại nhé'); return; }
    g.coins = r.coins; g.owned = r.owned; g.equip = r.equip;
    window.SOUND && SOUND.play('buy'); toast(`🎉 Đã mua ${it.name}!`); burst(innerWidth / 2, innerHeight * .35, 50);
  } else {
    setOn(eq, it, !isOn(eq, it));
    g.equip = eq; window.SOUND && SOUND.play('pop');
    const r = await api({ action: 'equip', code: tsCode, equip: eq }, true);
    if (!r.ok) toast('Chưa lưu được, thử lại nhé'); else if (r.equip) g.equip = r.equip;
  }
  shopSel = ''; shopPrevEq = cloneEq(g); renderShop(); renderGarden();
}
$('shopList').addEventListener('click', e => { const b = e.target.closest('.item'); if (b) shopClick(b.dataset.id); });
document.querySelectorAll('#mShop .tab').forEach(t => t.onclick = () => { document.querySelectorAll('#mShop .tab').forEach(x => x.classList.toggle('on', x === t)); shopTab = t.dataset.t; renderShop(); });
$('shopOpen').onclick = openShop;
$('lookOpen').onclick = openLook;
$('lookOpts').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; const k = b.dataset.k, v = b.dataset.v; if (k === 'outfit') lookEq.outfit = v; else if (k === 'ex') lookEq.look.ex = v; else lookEq.look[k] = +v; window.SOUND && SOUND.play('click'); renderLook(); });
$('lookReset').onclick = () => { lookEq.look = {}; renderLook(); };
$('lookSave').onclick = async () => {
  const g = gardenOf(tsInfo.sbd); $('lookSave').disabled = true;
  const r = await api({ action: 'equip', code: tsCode, equip: lookEq }, true); $('lookSave').disabled = false;
  if (!r.ok) return toast('Chưa lưu được, thử lại nhé');
  g.equip = r.equip || lookEq; $('mLook').classList.remove('on'); window.SOUND && SOUND.play('up'); toast('Nhân vật mới xinh quá! ✨'); burst(innerWidth / 2, innerHeight * .4, 50); renderGarden(); react('up', 2200); renderHub._k = '';
};
$('mShop').addEventListener('click', e => { if (e.target === $('mShop') || e.target.closest('[data-close]')) { shopPrevEq = null; renderGarden(); } });

/* ---------- phản ứng của nhân vật ---------- */
const LINES = {
  hi: ['Chào bạn! Ghé vườn mình chơi nha 💜', 'Hôm nay bạn khoẻ không? 🌙', 'Gửi mình một lời chúc nhé! 💌', 'Vui quá, có khách tới vườn! ✨'],
  note: ['Cảm ơn bạn nhiều lắm! 💌', 'Đọc mà vui ghê á 🥹', 'Mình sẽ cố gắng hết sức! ✨', 'Lời chúc dễ thương quá trời!', 'Thêm một ngôi sao nữa nè ⭐'],
  water: ['Mát quá đi! 💧', 'Cảm ơn bạn nha!', 'Cây uống no nước rồi nè!', 'Tưới thêm chút nữa hông? 😆'],
  fert: ['Cây sắp lớn vù vù! ✨', 'Lấp lánh quá trời!', 'Thêm chút năng lượng sao nè!', 'Woaa, cây vui lắm luôn!'],
  bug: ['Bắt được rồi! Bái bai bọ 🐞', 'Lá sạch bong luôn!', 'Hiệp sĩ bắt sâu đây rồi!', 'Hú hồn, cảm ơn bạn nha!'],
  tap: ['Hihi, nhột quá! 🙈', 'Bạn thích mình hả? 💕', 'Ghé thăm vườn mình thường xuyên nha!', 'Hôm nay trời đẹp ghê!'],
  up: ['Yeahh! Cây lớn rồi!! 🌟', 'Bạn giỏi quá đi mất! 🎉', 'Nhìn kìa, cây đổi dáng rồi!'],
  dry: ['Cây khát nước quá… tưới giúp mình nhé 🥺'], bugs: ['Ơ có sâu kìa! Bắt giúp mình với 😳'],
  sleepy: ['Oáp… lâu rồi chưa ai ghé… 😴'], none: ['Hôm nay bạn gửi đủ lời chúc rồi, mai ghé mình tiếp nha 🌙'], own: ['Vườn của mình đó, đẹp hông? 😊'],
};
const EX = { note: ['star', 'cheer'], water: ['happy', 'water'], fert: ['star', 'fert'], bug: ['determined', 'bug'], tap: ['shy', 'wave'], up: ['star', 'cheer'], hi: ['happy', 'wave'], none: ['wink', 'idle'] };
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
let reactT = 0, bubT = 0;
function setChar(ex, pose) {
  const w = $('charBox'); if (!w || !route) return;
  const gg = gardenOf(route);
  w.innerHTML = `<svg viewBox="-80 -235 160 245">${window.CHIBI.chibi(route, ex, pose, 'G' + route + 'c', gg ? equipOf(gg, tsPreview()) : null)}</svg>`;
}
function bubble(text, ms) {
  let b = $('bubble');
  if (!b) { b = document.createElement('div'); b.id = 'bubble'; b.className = 'bubble'; $('scene').appendChild(b); }
  b.textContent = text; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  clearTimeout(bubT); bubT = setTimeout(() => b.classList.remove('on'), ms || 2600);
}
function react(kind, ms) {
  const g = gardenOf(route); if (!g) return;
  const now = S.now + (Date.now() - S._recv);
  const [ex, pose] = EX[kind] || moodOf(g, now);
  setChar(ex, pose);
  if (LINES[kind]) bubble(pick(LINES[kind]), (ms || 1800) + 900);
  clearTimeout(reactT);
  reactT = setTimeout(() => { const m = moodOf(gardenOf(route) || g, S.now + (Date.now() - S._recv)); setChar(m[0], m[1]); }, ms || 1800);
}
function greet() {
  const g = gardenOf(route); if (!g) return;
  const now = S.now + (Date.now() - S._recv), c = condition(g, now), m = moodOf(g, now);
  if (tsInfo && tsInfo.sbd === route) { react('hi', 2200); bubble(pick(LINES.own), 3000); return; }
  if (m[0] === 'sleepy') { bubble(pick(LINES.sleepy), 3000); return; }
  react('hi', 2200);
}
$('scene').addEventListener('click', e => { if (e.target.closest && e.target.closest('#charBox')) { window.SOUND && SOUND.play('pop'); react('tap', 1600); } });

/* ---------- điều hướng ---------- */
function go(sbd) { location.hash = sbd ? '#/v/' + sbd : '#/'; }
function onRoute() {
  const m = location.hash.match(/#\/v\/(\d{2})/);
  route = m && TS[m[1]] ? m[1] : '';
  $('hub').style.display = route ? 'none' : 'block'; document.body.classList.toggle('hubv', !route);
  $('garden').style.display = route ? 'block' : 'none';
  if (route) { if (!NOTES[route] || Date.now() - NOTES[route]._at > 8000) loadNotes(route); renderGarden(); window.scrollTo(0, 0); const gd = $('garden'); gd.classList.remove('enter'); void gd.offsetWidth; gd.classList.add('enter'); setTimeout(greet, 550); } else { renderHub(); const hb = $('hub'); hb.classList.remove('enter'); void hb.offsetWidth; hb.classList.add('enter'); }
}
$('back').onclick = () => go('');

/* ---------- lời chúc ---------- */
const NOTES = {};   // sbd → {pub:[], pubCount, privCount, priv?, _total, _at}
const NOTE_MAX = 200;
const BAD_WORDS = ['lồn', 'buồi', 'cặc', 'địt', 'đụ', 'đéo', 'đ m', 'đm', 'dm', 'dmm', 'đmm', 'đcm', 'dcm', 'vcl', 'vkl', 'vl', 'cl', 'clm', 'cc', 'ngu', 'óc chó', 'chó chết', 'đồ chó', 'con chó', 'mặt dày', 'xấu xí', 'xấu như', 'con điên', 'thằng điên', 'đĩ', 'cave', 'phò', 'fuck', 'shit', 'bitch'];
function badWord(t) { const s = ' ' + String(t).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ') + ' '; return BAD_WORDS.some(w => s.indexOf(' ' + w + ' ') >= 0); }
async function loadNotes(sbd) {
  const p = { action: 'notes', sbd };
  if (tsInfo && tsInfo.sbd === sbd && tsCode) p.code = tsCode;
  const r = await api(p, false);
  if (!r || !r.ok) return;
  const g = gardenOf(sbd);
  r._total = g ? g.total : 0; r._at = Date.now();
  NOTES[sbd] = r;
  if (route === sbd) renderNotes();
}
const NOTE_BG = ['#fff6b8', '#ffe1ef', '#dff3ff', '#e7ffe4', '#efe4ff'];
function noteCard(n, i, priv) {
  const rot = ((i * 37) % 7 - 3) * .8, c = n.c != null ? n.c : (i * 3 + (n.text || '').length) % 6, bg = PAPER_C[c] || NOTE_BG[0], k = n.k || 'note';
  return `<div class="note k-${k}${n.pt ? ' pt-' + n.pt : ''}" style="--r:${rot}deg;background-color:${bg};--e:${PAPER_C2[c]}"><span class="nsh">${paperIcon(k, c, 30, n.pt)}</span><div class="nt">${esc(n.text)}</div><div class="nw">${priv ? '🔒 Ẩn danh' : '— ' + esc(n.who || 'Khán giả')} · ${ago(n.t)}</div></div>`;
}
function renderNotes() {
  const box = $('gNotes'); if (!box) return;
  const N = NOTES[route], g = gardenOf(route);
  if (!N) { box.innerHTML = '<div class="nhd">💌 Lời chúc</div><div class="nempty">Đang tải lời chúc…</div>'; return; }
  const mine = tsInfo && tsInfo.sbd === route;
  let h = `<div class="nhd">💌 Lời chúc <span>${N.pubCount} công khai · ${N.privCount} riêng tư</span></div>`;
  if (mine && N.priv && N.priv.length) h += `<div class="nsub">🔒 Lời chúc riêng tư gửi bạn (chỉ bạn đọc được)</div><div class="notes">${N.priv.map((n, i) => noteCard(n, i, true)).join('')}</div>`;
  else if (!mine && N.privCount) h += `<div class="nempty">🔒 Có ${N.privCount} lời chúc riêng tư – chỉ ${esc(shortName(TS[route].name))} đọc được</div>`;
  if (N.pub.length) h += (mine ? '<div class="nsub">🌍 Công khai</div>' : '') + `<div class="notes">${N.pub.map((n, i) => noteCard(n, i, false)).join('')}</div>`;
  else if (!N.privCount) h += `<div class="nempty">Chưa có lời chúc nào – hãy là người đầu tiên gửi lời chúc cho ${esc(shortName(TS[route].name))} nhé! 🌟</div>`;
  box.innerHTML = h;
}
let noteMode = 'pub', PP = load('vs_paper') || { k: 'heart', c: 1 };
function renderPaper() {
  $('nShapes').innerHTML = PAPER_K.map(k => `<button type="button" class="psh${PP.k === k ? ' on' : ''}" data-k="${k}" title="${PAPER_NAME[k]}">${paperIcon(k, PP.c, 34, PP.p)}</button>`).join('');
  $('nPats').innerHTML = PAPER_PAT.map(p => `<button type="button" class="ppt${(PP.p || '') === p ? ' on' : ''}" data-p="${p}">${paperIcon(PP.k, PP.c, 26, p)}<span>${PAT_NAME[p]}</span></button>`).join('');
  $('nColors').innerHTML = PAPER_C.map((c, i) => `<button type="button" class="pco${PP.c === i ? ' on' : ''}" data-c="${i}" style="background:${c};border-color:${PAPER_C2[i]}" aria-label="Màu ${i + 1}"></button>`).join('');
  $('nText').style.backgroundColor = PAPER_C[PP.c]; $('nText').className = PP.p ? 'pt-' + PP.p : ''; $('nPaperName').textContent = PAPER_NAME[PP.k] + (PP.p ? ' · ' + PAT_NAME[PP.p] : '');
}
function openNote() {
  if (!S || S.status !== 'MO') { toast('Vườn đang tạm đóng 🌙'); return; }
  if (!me) { openJoin('note'); return; }
  if (left != null && left <= 0) { react('none', 1800); toast('Bạn đã gửi hết lời chúc hôm nay – quay lại ngày mai nhé! 🌙', 3200); return; }
  const t = TS[route];
  $('nTo').textContent = t.name; $('nErr').textContent = ''; $('nWho').textContent = me.name;
  setMode(noteMode); updCount(); renderPaper();
  $('mNote').classList.add('on'); setTimeout(() => $('nText').focus(), 60);
}
function setMode(m) { noteMode = m; document.querySelectorAll('.nmode').forEach(b => b.classList.toggle('on', b.dataset.m === m)); }
function updCount() { $('nCount').textContent = `${$('nText').value.length}/${NOTE_MAX}`; }
$('noteBtn').onclick = () => { window.SOUND && SOUND.play('click'); openNote(); };
document.querySelectorAll('.nmode').forEach(b => b.onclick = () => setMode(b.dataset.m));
$('nShapes').onclick = e => { const b = e.target.closest('.psh'); if (!b) return; PP.k = b.dataset.k; save('vs_paper', paper); renderPaper(); window.SOUND && SOUND.play('click'); };
$('nPats').onclick = e => { const b = e.target.closest('.ppt'); if (!b) return; PP.p = b.dataset.p; save('vs_paper', PP); renderPaper(); window.SOUND && SOUND.play('click'); };
$('nColors').onclick = e => { const b = e.target.closest('.pco'); if (!b) return; PP.c = +b.dataset.c; save('vs_paper', paper); renderPaper(); window.SOUND && SOUND.play('click'); };
$('nText').addEventListener('input', () => { updCount(); $('nErr').textContent = ''; });
$('nSend').onclick = async () => {
  const text = $('nText').value.replace(/\s+/g, ' ').trim();
  if (text.length < 3) { $('nErr').textContent = 'Viết thêm vài chữ nữa nha ✍️'; return; }
  if (badWord(text)) { $('nErr').textContent = 'Lời chúc có từ chưa phù hợp, bạn sửa lại giúp Mi nhé 🙏'; return; }
  const g = gardenOf(route); if (!g) return;
  $('nSend').disabled = true; $('nSend').textContent = 'Đang gửi…';
  const r = await api({ action: 'note', sbd: g.sbd, text, mode: noteMode, k: PP.k, c: PP.c, pt: PP.p || '', id: me.id, name: me.name, device: DEVICE }, true);
  $('nSend').disabled = false; $('nSend').textContent = 'Gửi lời chúc 💌';
  if (!r.ok) {
    const m = { SHORT: 'Viết thêm vài chữ nữa nha ✍️', BAD_WORD: 'Lời chúc có từ chưa phù hợp, bạn sửa lại giúp Mi nhé 🙏', CLOSED: 'Vườn đang tạm đóng 🌙' }[r.code];
    if (r.code === 'NO_TURNS' || r.code === 'DEVICE_LIMIT') { left = 0; if (r.slot) slotSrv = { name: r.slot, next: r.next }; $('mNote').classList.remove('on'); toast('Bạn đã gửi hết lời chúc hôm nay – quay lại ngày mai nhé! 🌙', 3200); renderGarden(true); meBar(); return; }
    if (r.code === 'BAD_ID' || r.code === 'BAD_NAME') { $('mNote').classList.remove('on'); me = null; save('vs_me', null); openJoin('note'); return; }
    if (r.code === 'CLOSED') S.status = 'DONG';
    $('nErr').textContent = m || 'Mạng hơi chậm, lời chúc chưa gửi được – thử lại nhé'; return;
  }
  $('mNote').classList.remove('on'); $('nText').value = '';
  left = r.left; limit = r.limit; if (r.slot) slotSrv = { name: r.slot, next: r.next };
  const prevSt = stageOf(g.total).st;
  Object.assign(g, r.garden); S.totalAll++;
  g.hang = [[PP.k, PP.c, r.mode === 'priv' ? 1 : 0, PP.p || '']].concat(g.hang || []).slice(0, 36); g._newNote = 1; setTimeout(() => { g._newNote = 0; }, 1500);
  const N = NOTES[g.sbd];
  if (N) { if (r.mode === 'priv') N.privCount++; else { N.pubCount++; N.pub.unshift({ t: r.now || Date.now(), who: me.name, text: r.text, k: PP.k, c: PP.c, pt: PP.p || '' }); } N._total = g.total; }
  const newSt = stageOf(g.total).st;
  lastAct = 'fert'; renderGarden(); animCare('fert');
  window.SOUND && SOUND.play('sparkle'); setTimeout(() => window.SOUND && SOUND.play('coin'), 650);
  if (newSt > prevSt) { window.SOUND && SOUND.play('up'); react('up', 2600); setTimeout(() => { toast(`🎉 Cây đã ${STAGES[newSt].toLowerCase()}!`, 3200); burst(innerWidth / 2, innerHeight * .4, 70); }, 500); }
  else { react('note', 2200); toast(r.mode === 'priv' ? '🔒 Đã gửi lời chúc riêng tư 💌' : '💌 Đã gửi lời chúc!', 2400); }
  if (r.bonus) setTimeout(() => toast(`🎁 Vườn nhận thưởng +${r.bonus} ⭐ vì cây lớn!`, 3200), 1800);
  setStatus(); meBar();
};

/* hoạt ảnh khi chăm */
function animCare(kind) {
  const svg = $('scene').querySelector('svg'); if (!svg) return;
  const L = $('scene').querySelector('#fxl') || svg, NS = 'http://www.w3.org/2000/svg';
  const n = kind === 'bug' ? 1 : 14, t0 = performance.now();
  const parts = [];
  for (let i = 0; i < n; i++) {
    const el = document.createElementNS(NS, kind === 'water' ? 'ellipse' : 'path');
    if (kind === 'water') { el.setAttribute('rx', 2.4); el.setAttribute('ry', 3.6); el.setAttribute('fill', '#bff3ff'); }
    else if (kind === 'fert') { el.setAttribute('d', sparkPath(0, 0, 4 + Math.random() * 3)); el.setAttribute('fill', ['#ffe7a3', '#fff', '#f4a6e6'][i % 3]); }
    else { el.setAttribute('d', 'M-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0'); el.setAttribute('fill', 'none'); el.setAttribute('stroke', '#fff'); el.setAttribute('stroke-width', 3); }
    L.appendChild(el); parts.push({ el, d: i * 40, vx: (Math.random() - .3) * 1.4, sp: .8 + Math.random() * .5 });
  }
  const sx = 190, sy = 340, tx = 262, ty = kind === 'bug' ? 290 : 345;
  function step(now) {
    const t = now - t0; let alive = false;
    parts.forEach(p => {
      const u = Math.max(0, (t - p.d) / (900 * p.sp)); if (u < 1) alive = true;
      if (u <= 0 || u >= 1) { p.el.setAttribute('opacity', 0); return; }
      let x, y;
      if (kind === 'water') { x = sx + (tx - sx) * u + p.vx * 20 * u; y = sy - 30 * Math.sin(u * Math.PI) + 40 * u * u; }
      else if (kind === 'fert') { x = tx + p.vx * 60 * u; y = 360 - 120 * u; }
      else { x = tx - 30 + 60 * u; y = ty - 20 * Math.sin(u * 6.28); }
      p.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${kind === 'bug' ? ' scale(' + (1 - u * .4).toFixed(2) + ')' : ''}`);
      p.el.setAttribute('opacity', (1 - u * u).toFixed(2));
    });
    if (alive) requestAnimationFrame(step); else parts.forEach(p => p.el.remove());
  }
  requestAnimationFrame(step);
  { const c = document.createElement('div'); c.className = 'coinfly'; c.textContent = '+10 ⭐'; c.style.left = '58%'; c.style.top = '42%'; $('scene').appendChild(c); setTimeout(() => c.remove(), 1300); }
  const r = svg.getBoundingClientRect();
  setTimeout(() => burst(r.left + r.width * .62, r.top + r.height * .7, kind === 'fert' ? 26 : 12), kind === 'water' ? 700 : 200);
}

/* ---------- người chơi / thí sinh ---------- */
let pendingKind = null;
function openJoin(kind) {
  pendingKind = kind || null;
  $('jId').value = me ? me.id : ''; $('jName').value = me ? me.name : ''; $('jErr').textContent = '';
  $('mJoin').classList.add('on'); setTimeout(() => $('jId').focus(), 60);
}
$('jOk').onclick = async () => {
  const id = $('jId').value.replace(/\s/g, ''), name = $('jName').value.trim().replace(/\s+/g, ' ');
  if (!/^\d{8,11}$/.test(id)) { $('jErr').textContent = 'Mã sinh viên / SĐT gồm 8–11 chữ số.'; return; }
  if (name.length < 2) { $('jErr').textContent = 'Bạn nhập họ tên giúp mình nhé.'; return; }
  me = { id, name }; save('vs_me', me);
  $('mJoin').classList.remove('on');
  const r = await api({ action: 'me', id }, false);
  if (r.ok) { left = r.left; limit = r.limit; }
  meBar(); if (route) renderGarden(true);
  toast(`Chào mừng cư dân ${name.split(' ').pop()} tới MIRAE! 🏡`);
  if (pendingKind && route) { pendingKind = null; openNote(); }
};
function openTS() { $('tCode').value = ''; $('tErr').textContent = ''; $('mTS').classList.add('on'); setTimeout(() => $('tCode').focus(), 60); }
$('tsLink').onclick = () => { if (tsInfo) { logoutTS(); toast('Đã đăng xuất thí sinh'); } else openTS(); };
$('tOk').onclick = async () => {
  const code = $('tCode').value.trim().toUpperCase();
  if (code.length < 4) { $('tErr').textContent = 'Nhập mã khu vườn BTC gửi bạn.'; return; }
  $('tOk').disabled = true;
  const r = await api({ action: 'login', code }, true);
  $('tOk').disabled = false;
  if (!r.ok) { $('tErr').textContent = r.code === 'BAD_CODE' ? 'Mã không đúng, kiểm tra lại giúp mình nhé.' : 'Mạng chậm, thử lại nhé.'; return; }
  tsCode = code; save('vs_code', code);
  tsInfo = { sbd: r.sbd, name: r.name, msg: r.msg, deco: r.deco };
  $('mTS').classList.remove('on');
  toast(`Chào ${r.name}! Đây là khu vườn của bạn 🌟`);
  if (route !== r.sbd) go(r.sbd); else renderGarden();
  NOTES[r.sbd] = null; loadNotes(r.sbd);
  meBar();
};
function logoutTS() { const sb = tsInfo && tsInfo.sbd; tsCode = ''; tsInfo = null; save('vs_code', null); if (sb && NOTES[sb]) { delete NOTES[sb].priv; } meBar(); if (route) renderGarden(true); }
$('tsSave').onclick = async () => {
  $('tsSave').disabled = true;
  const msg = $('tsMsg').value.trim();
  const r = await api({ action: 'decor', code: tsCode, msg }, true);
  $('tsSave').disabled = false;
  if (r.ok) { const g = gardenOf(tsInfo.sbd); if (g) g.msg = msg; tsInfo.msg = msg; renderGarden(); toast('Đã lưu lời nhắn ✨'); burst(innerWidth / 2, innerHeight / 2, 40); }
  else toast(r.code === 'BAD_CODE' ? 'Mã thí sinh không đúng' : 'Chưa lưu được, thử lại nhé');
};
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.modal').classList.remove('on'));
document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) m.classList.remove('on'); }));
['jId', 'jName'].forEach(id => $(id).addEventListener('keydown', e => { if (e.key === 'Enter') $('jOk').click(); }));
$('tCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('tOk').click(); });


/* ---------- trợ lý Mi ---------- */
const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
function thr() { return (S && S.thresholds) || [15, 40, 90, 160]; }
function lim() { return (S && S.limits) || { audience: 10, contestant: 0 }; }
const FAQ = [
  { q: 'Chơi thế nào?', k: ['choi', 'cach', 'huong dan', 'lam sao', 'bat dau'], a: () => 'Bạn chọn một khu vườn ở trang chính, bấm ✍️ Viết lời chúc và gửi vài lời cổ vũ thí sinh. Mỗi lời chúc là một ngôi sao treo lên Cây Sao, giúp cây lớn lên. Lần đầu, Mi sẽ hỏi mã sinh viên (khách mời nhập số điện thoại) và họ tên của bạn nha!' },
  { q: 'Mỗi ngày được mấy lượt?', k: ['luot', 'bao nhieu', 'may lan', 'gioi han', 'buoi'], a: () => `Mỗi ngày bạn được gửi ${lim().audience} lời chúc, gửi cho một hay nhiều thí sinh tuỳ bạn. Sang ngày mới (sau 0:00) lượt sẽ được làm mới 🌙` },
  { q: 'Lời chúc hiện ở đâu?', k: ['hien', 'o dau', 'cay sao', 'note', 'giay', 'hinh', 'treo'], a: () => 'Mỗi lời chúc thành một mẩu giấy note treo lên Cây Sao của thí sinh – bạn tự chọn hình (trái tim, ngôi sao, đám mây, phong thư…) và màu giấy. Lời chúc công khai còn hiện ở bảng lời chúc bên dưới vườn.' },
  { q: 'Xu sao dùng để làm gì?', k: ['xu', 'tien', 'mua', 'cua hang', 'shop', 'trang tri', 'noi that', 'trang phuc', 'quan ao', 'do'], a: () => 'Mỗi lời chúc tặng khu vườn 10 ⭐ xu, và mỗi ngày vườn còn tự nhận thêm 50 ⭐. Thí sinh dùng xu trong 🛍️ Cửa hàng để mua đồ trang trí vườn (khinh khí cầu, đài phun nước, nhà nấm, thú cưng…) và trang phục cho nhân vật (áo dài, hanbok, váy công chúa, vương miện…).' },
  { q: 'Công khai hay riêng tư?', k: ['cong khai', 'rieng tu', 'an danh', 'giau ten', 'ai doc', 'ai xem', 'bi mat'], a: () => 'Khi viết bạn chọn: 🌍 Công khai – ai vào vườn cũng đọc được, kèm tên bạn; hoặc 🔒 Riêng tư – ẩn danh, chỉ thí sinh đó (đăng nhập bằng mã) đọc được. Lời chúc thiếu lịch sự sẽ bị BTC xoá nha.' },
  { q: 'Có tính điểm cuộc thi không?', k: ['diem', 'tinh', 'giai', 'xep hang', 'binh chon', 'thang'], a: () => 'Không nha! Vườn Sao chỉ là mini game cho vui, không tính vào điểm hay kết quả cuộc thi MIRAE 2026. Bình chọn chính thức làm riêng ở Chung kết 💜' },
  { q: 'Thí sinh đăng nhập sao?', k: ['thi sinh', 'ma', 'dang nhap', 'loi nhan'], a: () => 'Mỗi thí sinh nhận một mã khu vườn riêng từ BTC. Vào vườn của mình, bấm "Bạn là thí sinh? Đăng nhập khu vườn" ở cuối, nhập mã là đọc được cả lời chúc riêng tư, viết lời nhắn và mua đồ trang trí.' },
  { q: 'Đổi người chơi?', k: ['doi', 'nham', 'sai', 'ten', 'msv', 'so dien thoai'], a: () => 'Ở trang chính, bấm "Đổi người chơi" cạnh tên bạn để nhập lại mã sinh viên/SĐT và họ tên nha.' },
  { q: 'Liên hệ BTC', k: ['lien he', 'btc', 'ban to chuc', 'loi', 'bug', 'khong vao', 'ho tro'], a: () => 'Nếu gặp lỗi hay có thắc mắc khác, bạn nhắn fanpage Khoa Cơ bản và Ngoại ngữ Kinh tế – APD để BTC MIRAE 2026 hỗ trợ nhé!' },
  { q: 'Mi là ai?', k: ['mi la ai', 'ban la ai', 'ten gi', 'mi'], a: () => 'Mình là Mi – ngôi sao nhỏ trông coi Vườn Sao MIRAE ✨ Có gì thắc mắc về game cứ hỏi Mi nha!' },
];
function miAnswer(q) {
  const n = norm(q); let best = null, sc = 0;
  FAQ.forEach(f => { let v = 0; f.k.forEach(k => { if (n.indexOf(k) >= 0) v += k.length; }); if (v > sc) { sc = v; best = f; } });
  if (/^(hi|hello|chao|xin chao|alo)/.test(n)) return 'Chào bạn! Mi đây ✨ Bạn muốn hỏi gì về Vườn Sao nè?';
  if (/cam on|thank/.test(n)) return 'Không có chi! Gửi thật nhiều lời chúc nha 💜';
  return best ? best.a() : 'Hmm, Mi chưa hiểu câu này lắm 😅 Bạn thử chọn một câu hỏi bên dưới nha!';
}
function miSay(t, who) { const d = document.createElement('div'); d.className = 'mm ' + (who || 'bot'); d.textContent = t; $('miLog').appendChild(d); $('miLog').scrollTop = 1e6; }
$('miSvg').innerHTML = window.CHIBI.mi('happy'); $('miSvg2').innerHTML = window.CHIBI.mi('wink');
$('miChips').innerHTML = FAQ.slice(0, 8).map((f, i) => `<button type="button" data-i="${i}">${f.q}</button>`).join('');
$('miChips').onclick = e => { const b = e.target.closest('button'); if (!b) return; const f = FAQ[+b.dataset.i]; miSay(f.q, 'me'); setTimeout(() => { window.SOUND && SOUND.play('sparkle'); miSay(f.a()); }, 350); };
$('miBtn').onclick = () => {
  const p = $('miPanel'), on = !p.classList.contains('on'); p.classList.toggle('on', on); $('miTip').classList.remove('on');
  if (on && window.SOUND) SOUND.say('audio/mi-hello.mp3?v=1');
  if (on && !$('miLog').children.length) miSay('Xin chào! Mình là Mi – trợ lý ảo của Vườn Sao MIRAE 2026 ✨ Mình có thể giúp gì cho bạn nè?');
  if (on) setTimeout(() => $('miIn').focus(), 100);
};
$('miClose').onclick = () => $('miPanel').classList.remove('on');
document.querySelectorAll('.cambtn[data-m]').forEach(b => b.onclick = () => { if (focusS) { focusS = ''; $('popcard').classList.remove('on'); renderMembers(); } camMode(b.dataset.m); });
$('pauseBtn').onclick = () => { const p = document.body.classList.toggle('paused'); $('pauseBtn').textContent = p ? 'Tiếp tục' : 'Tạm dừng'; $('pauseBtn').classList.toggle('on', p); if (!p && !isoRAF) isoRAF = requestAnimationFrame(isoLoop); };
function dnLabel() { const v = load('vs_season'), se = season(); $('dnBtn').textContent = `${SEASON_IC[se]} Mùa ${SEASON_NAME[se].toLowerCase()}${SEASONS.indexOf(v) < 0 ? ' · tự động' : ''}`; }
$('dnBtn').onclick = () => {
  const v = load('vs_season'), i = SEASONS.indexOf(v), n = i < 0 ? SEASONS[(SEASONS.indexOf(season()) + 1) % 4] : i === 3 ? null : SEASONS[i + 1];
  save('vs_season', n); save('vs_time', null); dnLabel(); renderHub._k = ''; renderHub(); if (route) { refresh._k = ''; renderGarden(true); }
  toast(n ? `${SEASON_IC[n]} Chuyển sang mùa ${SEASON_NAME[n].toLowerCase()}` : `${SEASON_IC[season()]} Mùa theo lịch thật`);
};
dnLabel();
function sndLabel() { const b = $('sndBtn'); if (b) { const o = window.SOUND && SOUND.isOn(); b.textContent = o ? '🎵' : '🔇'; b.title = o ? 'Tắt nhạc & âm thanh' : 'Bật nhạc & âm thanh'; b.classList.toggle('off', !o); } }
if ($('sndBtn')) { $('sndBtn').onclick = () => { SOUND.setOn(!SOUND.isOn()); sndLabel(); toast(SOUND.isOn() ? '🎵 Đã bật nhạc nền' : '🔇 Đã tắt âm thanh', 1600); }; sndLabel(); }
$('miForm').onsubmit = e => { e.preventDefault(); const q = $('miIn').value.trim(); if (!q) return; $('miIn').value = ''; miSay(q, 'me'); $('miSvg2').innerHTML = window.CHIBI.mi('think'); setTimeout(() => { window.SOUND && SOUND.play('sparkle'); miSay(miAnswer(q)); $('miSvg2').innerHTML = window.CHIBI.mi('wink'); }, 450); };
function miTip(t, ms) { const e = $('miTip'); e.textContent = t; e.classList.add('on'); clearTimeout(miTip._t); miTip._t = setTimeout(() => e.classList.remove('on'), ms || 5000); }
if (!load('vs_seenMi')) { setTimeout(() => miTip('Hi! Mình là Mi ✨ Có gì thắc mắc cứ chạm vào mình nha!', 6000), 1500); save('vs_seenMi', 1); }


/* ---------- mép giấy xé ---------- */
function tornAll(root) {
  (root || document).querySelectorAll('.torn').forEach((el, i) => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    const amp = +(el.dataset.a || 4), seed = (el.dataset.seed = el.dataset.seed || String(7 + i * 13 + Math.floor(Math.random() * 999)));
    const r = rnd(+seed), st = 12, p = [];
    for (let x = 0; x <= w; x += st) p.push([x, r() * amp]);
    for (let y = 0; y <= h; y += st) p.push([w - r() * amp * .6, y]);
    for (let x = w; x >= 0; x -= st) p.push([x, h - r() * amp]);
    for (let y = h; y >= 0; y -= st) p.push([r() * amp * .6, y]);
    el.style.clipPath = 'polygon(' + p.map(q => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',') + ')';
  });
}
addEventListener('resize', () => { IFX = null; if (!route && S) islFxInit(); clearTimeout(tornAll._t); tornAll._t = setTimeout(() => tornAll(), 150); });

/* ---------- tải dữ liệu ---------- */
const KIOSK = /[?&]kiosk=1/.test(location.search);
if (KIOSK) document.body.classList.add('kiosk');
function kioskPost() {
  if (!KIOSK || !S || window.parent === window) return;
  const f = (S.feed || []).filter(x => x.acts === 'pub' || x.acts === 'priv').slice(0, 6).map(x => { const t = TS[x.sbd], nm = t ? shortName(t.name) : x.sbd, pv = x.acts === 'priv'; return { ic: pv ? '🔒' : '💌', who: pv ? 'Một người giấu tên' : x.who, to: nm, ago: ago(x.t) }; });
  const top = (S.gardens || []).map(g => ({ sbd: g.sbd, name: TS[g.sbd] ? TS[g.sbd].name : g.sbd, total: g.total || 0 }));
  try { window.parent.postMessage({ vs: 'state', totalAll: S.totalAll || 0, feed: f, gardens: top }, '*'); } catch (e) {}
}
async function refresh(first) {
  if (sending || queue.length) return;
  const r = await api({ action: 'state' }, false);
  if (!r || !r.ok) { if (first) $('island').querySelector('.isl-svg').innerHTML = '<p class="sub" style="text-align:center;padding:40px">📶 Không tải được khu vườn. Kiểm tra mạng rồi tải lại trang nhé.</p>'; return; }
  r._recv = Date.now();
  const oldSlot = S && S.slot;
  S = r;
  if (oldSlot && r.slot && oldSlot !== r.slot) { slotSrv = null; const id = me && me.id; if (id) api({ action: 'me', id }, false).then(m => { if (m.ok) { left = m.left; limit = m.limit; meBar(); if (route) renderGarden(true); } }); }
  if (r.title && r.title !== 'Vườn Sao MIRAE') $('title').textContent = r.title;
  setStatus();
  if (route) renderGarden(true); else renderHub();
  kioskPost();
  // cập nhật cảnh khi trạng thái hiển thị thay đổi (giai đoạn/bọ/khát)
  if (route) { const g = gardenOf(route), key = sceneKey(g); if (key !== refresh._k) { refresh._k = key; renderGarden(); } if (g && NOTES[route] && NOTES[route]._total !== g.total) loadNotes(route); }
}
function sceneKey(g) { if (!g) return ''; const c = condition(g, S.now); return [season(S.now), g.total, JSON.stringify((g.hang || [])[0] || ''), c.bugs, c.dry, c.wet, c.fed, JSON.stringify(g.deco)].join('|'); }
async function init() {
  setStatus();
  if (tsCode) { const r = await api({ action: 'login', code: tsCode }, true); if (r.ok) { tsInfo = { sbd: r.sbd, name: r.name, msg: r.msg, deco: r.deco }; } else if (r.code === 'BAD_CODE') logoutTS(); }
  await refresh(true);
  if (me) { const r = await api({ action: 'me', id: me.id }, false); if (r.ok) { left = r.left; limit = r.limit; } }
  if (KIOSK && location.hash) location.hash = '';
  onRoute(); meBar(); tornAll();
  if (KIOSK) { tourT = 0; camVB = CAM_FULL.slice(); camDirty = true; } // màn chiếu: luôn hiện toàn cảnh cả hòn đảo
  const poll = () => setTimeout(async () => { if (!document.hidden) await refresh(); poll(); }, ((CFG.POLL_SECONDS || 12) * (0.75 + Math.random() * .5)) * 1000);
  poll();
}
window.addEventListener('hashchange', onRoute);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

/* ---------- logo ---------- */
function keyBlack(url, el, show) {
  const im = new Image(); im.crossOrigin = 'anonymous';
  im.onload = () => {
    try {
      const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
      const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, cv.width, cv.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2]); if (m < 22) p[i + 3] = 0; else if (m < 60) p[i + 3] = Math.round(p[i + 3] * (m - 22) / 38); }
      x.putImageData(d, 0, 0);
      let x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
      for (let y = 0; y < cv.height; y++) for (let xx = 0; xx < cv.width; xx++) if (p[(y * cv.width + xx) * 4 + 3] > 24) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 > x0 && y1 > y0) { const w = x1 - x0 + 5, h = y1 - y0 + 5, c2 = document.createElement('canvas'); c2.width = w; c2.height = h; c2.getContext('2d').drawImage(cv, x0 - 2, y0 - 2, w, h, 0, 0, w, h); el.src = c2.toDataURL('image/png'); }
      else el.src = cv.toDataURL('image/png');
    } catch (e) { el.src = url; }
    show();
  };
  im.onerror = () => { el.src = url; show(); };
  im.src = url;
}
if (VC.LOGO_KHOA && $('logoKhoa')) keyBlack(VC.LOGO_KHOA, $('logoKhoa'), () => { $('logoKhoa').style.display = 'block'; });
if (VC.LOGO) keyBlack(VC.LOGO, $('logo'), () => $('logo').style.visibility = 'visible');

/* ---------- cực quang + lấp lánh nền ---------- */
const BANDS = [{ y: .28, amp: .1, f: 1.6, sp: .13, ph: 0, h: .55, c: [150, 120, 255], a: .8 }, { y: .42, amp: .08, f: 2.3, sp: -.1, ph: 2, h: .45, c: [110, 200, 255], a: .7 }, { y: .2, amp: .07, f: 1.1, sp: .08, ph: 4, h: .4, c: [200, 130, 255], a: .6 }];
const fx = $('fx'), fc = fx.getContext('2d'); let P = [], B = [];
function sizeFx() { const d = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; fc.setTransform(d, 0, 0, d, 0, 0); P = Array.from({ length: 0 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.6 + .4, ph: Math.random() * 6.3, sp: .6 + Math.random() * 1.4, vy: -(4 + Math.random() * 8) })); }
function spark(x, y, r, a, c) { fc.globalAlpha = a; fc.fillStyle = c; fc.beginPath(); fc.moveTo(x, y - r * 2.6); fc.quadraticCurveTo(x, y, x + r * 2.6, y); fc.quadraticCurveTo(x, y, x, y + r * 2.6); fc.quadraticCurveTo(x, y, x - r * 2.6, y); fc.quadraticCurveTo(x, y, x, y - r * 2.6); fc.fill(); }
function burst(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 220; B.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, life: .8 + Math.random() * .7, r: 1.2 + Math.random() * 2.2, c: ['#fff', '#ffe7a3', '#f4a6e6', '#8ee8f5'][i % 4] }); } }
let lt = performance.now();
function loop(now) {
  if (document.hidden || document.body.classList.contains('paused') || now - lt < 32) { requestAnimationFrame(loop); return; }
  if (!B.length) { if (loop._d) { fc.clearRect(0, 0, innerWidth, innerHeight); loop._d = 0; } lt = now; requestAnimationFrame(loop); return; }
  loop._d = 1;
  const dt = Math.min(.05, (now - lt) / 1000); lt = now; const t = now / 1000;
  fc.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of P) { p.y += p.vy * dt; if (p.y < -10) { p.y = innerHeight + 10; p.x = Math.random() * innerWidth; } const a = .25 + .75 * Math.pow(Math.max(0, Math.sin(t * p.sp + p.ph)), 3); spark(p.x, p.y, p.r, a * .8, '#fff'); }
  B = B.filter(b => (b.t += dt) < b.life);
  for (const b of B) { b.vy += 300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; spark(b.x, b.y, b.r, 1 - b.t / b.life, b.c); }
  fc.globalAlpha = 1;
  requestAnimationFrame(loop);
}
sizeFx(); addEventListener('resize', sizeFx); requestAnimationFrame(loop);

init();
})();
