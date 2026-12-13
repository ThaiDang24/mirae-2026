/* Nhân vật chibi tự vẽ (SVG) + trợ lý ngôi sao Mi */
(function () {
'use strict';
let SKIN = '#ffe3d4', SKIN2 = '#f7c9b6';
const SKINS = [['#ffe3d4', '#f7c9b6'], ['#ffd9c0', '#f2c2a4'], ['#f3c4a2', '#e4ac88'], ['#e0a982', '#cf926a'], ['#c98c66', '#b37752']];
const HAIRC = ['#18161c', '#3a2420', '#6e4128', '#a0663a', '#d9b26a', '#8a5a8a', '#c76b8f', '#5a6a9a'];
const HAIRS = ['long', 'wavy', 'bun', 'tied', 'short', 'twin', 'pony'];
const BANGS = ['see', 'mid', 'side', 'full'];

// Đặc điểm từng thí sinh (theo ảnh poster): màu tóc, kiểu tóc, mái, phụ kiện, trang phục
const LOOK = {
  '01': { hair: '#4a2418', tip: '#b0582c', back: 'wavy', bang: 'see', eye: '#4a2a1e', bottom: 'pants' },
  '02': { hair: '#1f1b24', back: 'long', bang: 'see', eye: '#2a1c22', bottom: 'pants', smile: 'big' },
  '05': { hair: '#262028', back: 'long', bang: 'mid', eye: '#2c1e22', bottom: 'pants' },
  '06': { hair: '#3a2420', back: 'bun', bang: 'mid', eye: '#3a2620', bottom: 'jeans' },
  '07': { hair: '#18161c', back: 'long', bang: 'side', eye: '#24181c', bottom: 'skirt' },
  '09': { hair: '#2a1e1c', back: 'tied', bang: 'mid', eye: '#2c201c', bottom: 'jeans', glasses: true },
  '10': { hair: '#2b1a14', back: 'wavy', bang: 'see', eye: '#3a2418', bottom: 'pants' },
  '15': { hair: '#6e4128', back: 'long', bang: 'full', eye: '#4a2c1c', bottom: 'pants' },
};

function shade(hex, k) { // k<1 tối hơn, >1 sáng hơn
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1))));
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

/* ----- tóc phía sau ----- */
function backHair(L, U) {
  const c = L.hair, fill = L.tip ? `url(#ht${U})` : c;
  switch (L.back) {
    case 'long': return `<path d="M-50 -122 C-56 -160 -30 -176 0 -176 C30 -176 56 -160 50 -122 L54 -52 C54 -40 40 -38 30 -42 L-30 -42 C-40 -38 -54 -40 -54 -52Z" fill="${fill}"/>`;
    case 'wavy': return `<path d="M-50 -122 C-56 -160 -30 -176 0 -176 C30 -176 56 -160 50 -122 C56 -104 48 -94 56 -80 C64 -66 52 -58 58 -46 C60 -36 46 -32 38 -38 L-38 -38 C-46 -32 -60 -36 -58 -46 C-52 -58 -64 -66 -56 -80 C-48 -94 -56 -104 -50 -122Z" fill="${fill}"/>`;
    case 'bun': return `<circle cx="0" cy="-172" r="17" fill="${c}"/><path d="M-6 -186 q6 -6 12 0" stroke="${shade(c, 1.35)}" stroke-width="2" fill="none"/><path d="M-47 -122 C-52 -158 -28 -172 0 -172 C28 -172 52 -158 47 -122 L46 -100 L-46 -100Z" fill="${c}"/>`;
    case 'short': return `<path d="M-48 -122 C-54 -160 -28 -174 0 -174 C28 -174 54 -160 48 -122 L50 -86 C50 -78 40 -76 34 -80 L-34 -80 C-40 -76 -50 -78 -50 -86Z" fill="${fill}"/>`;
    case 'twin': return `<path d="M-47 -122 C-52 -158 -28 -172 0 -172 C28 -172 52 -158 47 -122 L46 -100 L-46 -100Z" fill="${c}"/><path d="M-44 -132 C-74 -128 -70 -84 -62 -56 C-58 -48 -50 -50 -50 -60 C-54 -86 -50 -110 -40 -120Z" fill="${c}"/><path d="M44 -132 C74 -128 70 -84 62 -56 C58 -48 50 -50 50 -60 C54 -86 50 -110 40 -120Z" fill="${c}"/><circle cx="-46" cy="-128" r="5" fill="#ff8fc0"/><circle cx="46" cy="-128" r="5" fill="#ff8fc0"/>`;
    case 'pony': return `<path d="M-47 -122 C-52 -158 -28 -172 0 -172 C28 -172 52 -158 47 -122 L46 -100 L-46 -100Z" fill="${c}"/><path d="M14 -170 C46 -184 66 -150 56 -110 C52 -92 56 -76 48 -66 C44 -90 40 -120 22 -150Z" fill="${shade(c, .9)}"/><circle cx="20" cy="-168" r="5" fill="#ff8fc0"/>`;
    case 'tied': return `<path d="M-47 -122 C-52 -158 -28 -172 0 -172 C28 -172 52 -158 47 -122 L46 -96 L-46 -96Z" fill="${c}"/><path d="M30 -150 C58 -150 62 -112 50 -88 C46 -100 44 -120 30 -132Z" fill="${shade(c, .85)}"/>`;
  }
  return '';
}
/* ----- mái / tóc phía trước ----- */
function frontHair(L) {
  const c = L.hair, hi = shade(c, 1.45);
  let s = '';
  // phần đỉnh đầu
  s += `<path d="M-44 -118 C-48 -156 -24 -168 0 -168 C24 -168 48 -156 44 -118 C40 -132 30 -142 0 -144 C-30 -142 -40 -132 -44 -118Z" fill="${c}"/>`;
  switch (L.bang) {
    case 'full': s += `<path d="M-42 -118 C-40 -146 -20 -152 0 -152 C20 -152 40 -146 42 -118 Q39 -110 36 -121 Q29 -106 22 -121 Q15 -105 8 -121 Q0 -105 -8 -121 Q-15 -105 -22 -121 Q-29 -106 -36 -121 Q-39 -110 -42 -118Z" fill="${c}"/>`; break;
    case 'see': s += `<path d="M-42 -118 C-40 -146 -20 -152 0 -152 C20 -152 40 -146 42 -118 C38 -126 33 -127 29 -120 Q25 -134 18 -116 Q12 -136 5 -119 Q-1 -136 -8 -118 Q-14 -134 -20 -116 Q-26 -130 -31 -120 C-35 -127 -40 -126 -42 -118Z" fill="${c}"/>`; break;
    case 'mid': s += `<path d="M0 -150 C-20 -150 -40 -140 -44 -112 C-36 -124 -24 -130 -10 -132 C-4 -138 -2 -144 0 -150Z M0 -150 C20 -150 40 -140 44 -112 C36 -124 24 -130 10 -132 C4 -138 2 -144 0 -150Z" fill="${c}"/>`; break;
    case 'side': s += `<path d="M-44 -116 C-44 -148 -16 -154 4 -152 C26 -150 44 -140 44 -118 C38 -128 26 -132 14 -130 C2 -128 -14 -124 -26 -112 C-30 -118 -36 -122 -44 -116Z" fill="${c}"/>`; break;
  }
  // tóc mai hai bên
  if (L.back === 'long' || L.back === 'wavy') s += `<path d="M-44 -120 C-50 -100 -48 -80 -44 -64 C-40 -80 -38 -98 -36 -116Z M44 -120 C50 -100 48 -80 44 -64 C40 -80 38 -98 36 -116Z" fill="${c}"/>`;
  else s += `<path d="M-43 -118 C-46 -104 -44 -94 -40 -86 C-38 -98 -38 -108 -36 -116Z M43 -118 C46 -104 44 -94 40 -86 C38 -98 38 -108 36 -116Z" fill="${c}"/>`;
  s += `<path d="M-26 -156 C-14 -162 6 -162 18 -158" stroke="${hi}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".3"/>`;
  return s;
}
/* ----- mắt, miệng theo biểu cảm ----- */
function eyes(L, ex) {
  const ec = L.eye; let s = '';
  const one = (x, mir) => {
    switch (ex) {
      case 'happy': return `<path d="M${x - 8} -108 q8 -10 16 0" stroke="${ec}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
      case 'sleepy': return `<path d="M${x - 8} -107 q8 5 16 0" stroke="${ec}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      case 'wink': return mir ? `<path d="M${x - 8} -108 q8 -9 16 0" stroke="${ec}" stroke-width="3.2" fill="none" stroke-linecap="round"/>` : null;
      case 'star': { let d = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4 : 9.5; d += (k ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(1) + ' ' + (-109 + Math.sin(a) * r).toFixed(1); } return `<path d="${d}Z" fill="#ffd15c" stroke="#e8a21e" stroke-width="1.2" stroke-linejoin="round"/>`; }
      case 'surprised': return `<ellipse cx="${x}" cy="-109" rx="7" ry="8.5" fill="#fff" stroke="${ec}" stroke-width="2"/><circle cx="${x}" cy="-109" r="3.6" fill="${ec}"/>`;
    }
    return null;
  };
  [[-15, 0], [15, 1]].forEach(([x, mir]) => {
    const o = one(x, mir);
    if (o) { s += o; return; }
    // mắt chấm kiểu giấy cắt
    const sad = ex === 'sad';
    s += `<ellipse cx="${x}" cy="-108" rx="5.4" ry="${sad ? 5.6 : 6.8}" fill="#24141e"/>`;
    s += `<circle cx="${x - 1.8}" cy="-110.5" r="1.8" fill="#fff"/>`;
  });
  // lông mày
  if (['sad', 'determined', 'surprised'].indexOf(ex) < 0) return s;
  const by = ex === 'sad' ? -127 : ex === 'surprised' ? -131 : -128;
  const tilt = ex === 'sad' ? 3 : ex === 'determined' ? -3 : 0;
  s += `<path d="M-21 ${by + tilt} q6 -3 12 ${-tilt}" stroke="${shade(L.hair, 1.2)}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>`;
  s += `<path d="M9 ${by - tilt} q6 -3 12 ${tilt}" stroke="${shade(L.hair, 1.2)}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>`;
  if (ex === 'sad') s += `<path d="M21 -100 q3 6 0 9 q-3 -3 0 -9z" fill="#9fe0ff"/>`;
  return s;
}
function mouth(L, ex) {
  switch (ex) {
    case 'happy': case 'star': return `<path d="M-8 -93 q8 10 16 0 q-8 3 -16 0z" fill="#d2556a"/><path d="M-4 -89 q4 3 8 0" stroke="#ff9db0" stroke-width="2" fill="none"/>`;
    case 'surprised': return `<ellipse cx="0" cy="-90" rx="4.4" ry="5.4" fill="#c84a60"/>`;
    case 'sad': return `<path d="M-6 -88 q6 -6 12 0" stroke="#b9485c" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    case 'sleepy': return `<ellipse cx="0" cy="-90" rx="3" ry="2.4" fill="#c84a60"/>`;
    case 'determined': return `<path d="M-6 -91 h12" stroke="#b9485c" stroke-width="2.6" stroke-linecap="round"/>`;
    case 'wink': return `<path d="M-6 -92 q6 6 12 0" stroke="#b9485c" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M3 -90 q3 4 5 0" fill="#ff8aa0"/>`;
  }
  return L.smile === 'big' ? `<path d="M-7 -93 q7 8 14 0z" fill="#c84a60"/>` : `<path d="M-6 -92 q6 5 12 0" stroke="#24141e" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
}
/* ----- tay theo tư thế + dụng cụ ----- */
function arm(x1, y1, x2, y2, c) { return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c || '#f5f2fb'}" stroke-width="13" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="#e2dcef" stroke-width="13" stroke-linecap="round" opacity=".25"/><circle cx="${x2}" cy="${y2}" r="6.5" fill="${SKIN}"/>`; }
function tool(kind, x, y) {
  if (kind === 'water') return `<g transform="translate(${x} ${y}) rotate(-20)"><path d="M-13 -9 h24 v20 a5 5 0 0 1 -5 5 h-14 a5 5 0 0 1 -5 -5z" fill="#8ee8f5" stroke="#3aa9c4" stroke-width="1.8"/><path d="M11 -2 l20 -13" stroke="#3aa9c4" stroke-width="4.5" stroke-linecap="round"/><circle cx="33" cy="-16" r="3.2" fill="#3aa9c4"/><path d="M-13 -3 q-11 6 0 13" stroke="#3aa9c4" stroke-width="3" fill="none"/></g>`;
  if (kind === 'fert') return `<g transform="translate(${x} ${y})"><path d="M-14 -16 h28 l4 30 h-36z" fill="#f6d27a" stroke="#c4952e" stroke-width="1.8"/><path d="M-14 -16 q14 -8 28 0" fill="#fff1c4" stroke="#c4952e" stroke-width="1.5"/><path d="M0 -4 l2.4 5 5.4 .6 -4 3.6 1.2 5.4 -5 -2.8 -5 2.8 1.2 -5.4 -4 -3.6 5.4 -.6z" fill="#fff"/></g>`;
  if (kind === 'bug') return `<g transform="translate(${x} ${y}) rotate(18)"><path d="M0 0 v-48" stroke="#b07a4a" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="0" cy="-60" rx="15" ry="13" fill="rgba(255,255,255,.3)" stroke="#fff" stroke-width="2.4"/><path d="M-13 -56 q13 16 26 0" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/></g>`;
  return '';
}
function body(L, pose) {
  let s = '';
  // chân
  if (L.bottom === 'skirt') {
    s += `<rect x="-14" y="-28" width="10" height="24" rx="5" fill="${SKIN}"/><rect x="4" y="-28" width="10" height="24" rx="5" fill="${SKIN}"/>`;
    s += `<path d="M-24 -40 h48 l6 16 h-60z" fill="#1d1622"/><path d="M-10 -40 l-2 16 M8 -40 l2 16" stroke="#3a3044" stroke-width="1.4"/>`;
  } else {
    const c = L.bottom === 'jeans' ? '#86a3cf' : '#efebf4', c2 = L.bottom === 'jeans' ? '#6a88b6' : '#d4cddf';
    s += `<path d="M-21 -42 h42 l-2 38 h-16 l-3 -26 l-3 26 h-16z" fill="${c}"/><path d="M0 -38 v10" stroke="${c2}" stroke-width="1.8"/>`;
  }
  s += `<ellipse cx="-10" cy="-3" rx="10" ry="5.5" fill="#fff" stroke="#d9d2e6" stroke-width="1.2"/><ellipse cx="10" cy="-3" rx="10" ry="5.5" fill="#fff" stroke="#d9d2e6" stroke-width="1.2"/>`;
  // áo sơ mi trắng
  s += `<rect x="-6" y="-84" width="12" height="10" fill="${SKIN2}"/>`;
  s += `<path d="M-24 -76 Q0 -82 24 -76 L27 -40 Q0 -36 -27 -40Z" fill="#f7f4fc"/>`;
  s += `<path d="M0 -76 v36" stroke="#ddd6ea" stroke-width="1.6"/><circle cx="0" cy="-62" r="1.5" fill="#cfc6e0"/><circle cx="0" cy="-52" r="1.5" fill="#cfc6e0"/>`;
  s += `<path d="M-12 -80 L0 -70 L-3 -82Z M12 -80 L0 -70 L3 -82Z" fill="#fff" stroke="#d7cfe6" stroke-width="1.3" stroke-linejoin="round"/>`;
  return s;
}
function arms(pose, c, hand) {
  const A = (a, b, x, y) => arm(a, b, x, y, c);
  switch (pose) {
    case 'water': return A(-22, -72, -30, -48) + tool('water', 34, -52) + A(22, -72, 30, -52);
    case 'fert': return tool('fert', 0, -48) + A(-22, -72, -14, -48) + A(22, -72, 14, -48);
    case 'bug': return A(-22, -72, -30, -48) + A(22, -72, 38, -96) + tool('bug', 38, -96);
    case 'cheer': return A(-22, -72, -40, -118) + A(22, -72, 40, -118);
    case 'wave': return A(-22, -72, -30, -48) + `<g class="wave">${A(22, -72, 42, -116)}</g>`;
  }
  return A(-22, -72, -30, -48) + A(22, -72, 30, -48);
}
/* ===== Trang phục & phụ kiện ===== */
const SLEEVE = { uniform: '#f7f4fc', cardigan: '#e9d3b4', hoodie: '#c9b2f2', sundress: '#ffe9a8', overall: '#f7f4fc', aodai: '#f6a9cc', sailor: '#ffffff', hanbok: '#ffc2d9', coat: '#e2555e', kimono: '#e2555e', gown: '#d9c2ff', stargown: '#2e2470' };
function legs(c, c2) { return `<path d="M-21 -42 h42 l-2 38 h-16 l-3 -26 l-3 26 h-16z" fill="${c}"/><path d="M0 -38 v10" stroke="${c2}" stroke-width="1.8"/>`; }
function skinLegs(y) { return `<rect x="-14" y="${y}" width="10" height="${-4 - y}" rx="5" fill="${SKIN}"/><rect x="4" y="${y}" width="10" height="${-4 - y}" rx="5" fill="${SKIN}"/>`; }
function shoes(c) { c = c || '#fff'; return `<ellipse cx="-10" cy="-3" rx="10" ry="5.5" fill="${c}" stroke="#d9d2e6" stroke-width="1.2"/><ellipse cx="10" cy="-3" rx="10" ry="5.5" fill="${c}" stroke="#d9d2e6" stroke-width="1.2"/>`; }
const NECKf = () => `<rect x="-6" y="-84" width="12" height="10" fill="${SKIN2}"/>`;
function shirt(c) { return `<path d="M-24 -76 Q0 -82 24 -76 L27 -40 Q0 -36 -27 -40Z" fill="${c || '#f7f4fc'}"/>`; }
function collar() { return `<path d="M-12 -80 L0 -70 L-3 -82Z M12 -80 L0 -70 L3 -82Z" fill="#fff" stroke="#d7cfe6" stroke-width="1.3" stroke-linejoin="round"/>`; }
function bottomOf(L) {
  if (L.bottom === 'skirt') return skinLegs(-28) + `<path d="M-24 -40 h48 l6 16 h-60z" fill="#1d1622"/>`;
  return L.bottom === 'jeans' ? legs('#86a3cf', '#6a88b6') : legs('#efebf4', '#d4cddf');
}
function outfitSVG(L, id) {
  const tw = (x, y, r, c) => `<path class="tw" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c || '#fff'}"/>`;
  switch (id) {
    case 'cardigan': return bottomOf(L) + shoes() + NECKf() + shirt() + `<path d="M-24 -76 Q-12 -79 -6 -78 L-8 -38 Q-18 -38 -27 -40Z M24 -76 Q12 -79 6 -78 L8 -38 Q18 -38 27 -40Z" fill="#e9d3b4"/><circle cx="-8" cy="-60" r="1.6" fill="#a8845a"/><circle cx="-8" cy="-50" r="1.6" fill="#a8845a"/>` + collar();
    case 'hoodie': return bottomOf(L) + shoes() + NECKf() + `<path d="M-20 -82 q20 -10 40 0 l-4 6 q-16 -6 -32 0z" fill="#b39ae6"/><path d="M-25 -76 Q0 -82 25 -76 L28 -38 Q0 -34 -28 -38Z" fill="#c9b2f2"/><path d="M-12 -56 h24 v10 h-24z" fill="#b39ae6"/><path d="M-4 -76 v12 M4 -76 v12" stroke="#fff" stroke-width="1.6"/>`;
    case 'sundress': return skinLegs(-20) + shoes('#ffd6e6') + NECKf() + `<path d="M-20 -80 Q0 -84 20 -80 L22 -58 L34 -18 Q0 -12 -34 -18 L-22 -58Z" fill="#ffe9a8"/>` + [[-14, -36], [10, -30], [-4, -48], [18, -44], [-22, -26], [2, -22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#ff9fc4"/><circle cx="${x}" cy="${y}" r="1.2" fill="#fff"/>`).join('') + `<path d="M-14 -80 v-6 M14 -80 v-6" stroke="#ffd36b" stroke-width="3"/>`;
    case 'overall': return legs('#7d9fd6', '#5f80b8') + shoes() + NECKf() + shirt() + collar() + `<path d="M-14 -66 h28 v26 h-28z" fill="#7d9fd6"/><path d="M-14 -66 L-20 -78 M14 -66 L20 -78" stroke="#7d9fd6" stroke-width="5"/><circle cx="-11" cy="-63" r="2" fill="#ffd36b"/><circle cx="11" cy="-63" r="2" fill="#ffd36b"/><rect x="-6" y="-58" width="12" height="8" rx="2" fill="#6a8bc4"/>`;
    case 'aodai': return legs('#ffffff', '#e6e0ef') + shoes('#fff3c4') + NECKf() + `<path d="M-22 -78 Q0 -84 22 -78 L26 -46 L20 -14 L6 -14 L4 -44 L-4 -44 L-6 -14 L-20 -14 L-26 -46Z" fill="#f6a9cc"/><path d="M-7 -84 h14 v6 h-14z" fill="#f6a9cc"/><path d="M0 -78 l12 10" stroke="#e37fae" stroke-width="2"/>` + [[-14, -30], [14, -34], [-12, -56], [12, -60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff3c4"/>`).join('');
    case 'sailor': return skinLegs(-26) + shoes('#2b2d5c') + NECKf() + `<path d="M-24 -76 Q0 -82 24 -76 L26 -46 Q0 -42 -26 -46Z" fill="#fff"/><path d="M-22 -80 L0 -60 L22 -80 L26 -72 L0 -54 L-26 -72Z" fill="#2b3a7a"/><path d="M-6 -60 l6 6 l6 -6 l-6 12z" fill="#e2555e"/><path d="M-26 -46 h52 l6 20 h-64z" fill="#2b3a7a"/><path d="M-14 -46 l-3 20 M0 -46 v20 M14 -46 l3 20" stroke="#1f2b5e" stroke-width="1.4"/>`;
    case 'hanbok': return shoes('#fff') + NECKf() + `<path d="M-36 -2 Q-30 -40 -18 -62 h36 Q30 -40 36 -2Z" fill="#8ee8f5"/><path d="M-30 -10 Q0 -6 30 -10" stroke="#6fcfe0" stroke-width="2" fill="none"/><path d="M-22 -80 Q0 -84 22 -80 L20 -62 h-40z" fill="#ffc2d9"/><path d="M-10 -80 L4 -64" stroke="#fff" stroke-width="3"/><path d="M2 -66 q-6 18 -2 26 M2 -66 q8 16 6 26" stroke="#e2555e" stroke-width="3" fill="none"/>`;
    case 'coat': return legs('#3a3448', '#2a2436') + `<ellipse cx="-10" cy="-4" rx="10" ry="7" fill="#7a4a2a"/><ellipse cx="10" cy="-4" rx="10" ry="7" fill="#7a4a2a"/>` + NECKf() + `<path d="M-26 -78 Q0 -84 26 -78 L30 -22 Q0 -18 -30 -22Z" fill="#e2555e"/><path d="M-24 -82 q24 -8 48 0 q-4 8 -24 10 q-20 -2 -24 -10z" fill="#fff"/><path d="M0 -72 v50" stroke="#c43d47" stroke-width="2"/><circle cx="-5" cy="-58" r="2" fill="#fff3c4"/><circle cx="-5" cy="-44" r="2" fill="#fff3c4"/><path d="M-30 -24 h60" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    case 'kimono': return shoes('#fff') + NECKf() + `<path d="M-26 -78 Q0 -84 26 -78 L28 -4 Q0 0 -28 -4Z" fill="#e2555e"/><path d="M-10 -82 L10 -50 M10 -82 L-6 -58" stroke="#fff" stroke-width="4"/><rect x="-27" y="-56" width="54" height="12" fill="#ffd36b"/><path d="M-6 -56 l6 6 l6 -6 v12 l-6 -6 l-6 6z" fill="#e8a21e"/>` + [[-16, -30], [14, -22], [-10, -14], [18, -38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#ffd6e6"/>`).join('');
    case 'gown': return `<ellipse cx="-8" cy="-3" rx="9" ry="5" fill="#fff3c4"/><ellipse cx="10" cy="-3" rx="9" ry="5" fill="#fff3c4"/>` + NECKf() + `<path d="M-46 -4 Q-40 -40 -16 -60 h32 Q40 -40 46 -4 Q0 4 -46 -4Z" fill="#d9c2ff"/><path d="M-40 -14 Q-10 -24 0 -8 Q10 -24 40 -14" stroke="#c4a6f5" stroke-width="3" fill="none"/><path d="M-20 -80 Q0 -84 20 -80 L16 -58 h-32z" fill="#e8d9ff"/><path d="M-6 -60 h12 l-6 8z" fill="#ff9fc4"/>` + tw(-24, -24, 4) + tw(22, -30, 3.5) + tw(4, -16, 3);
    case 'stargown': return `<ellipse cx="-8" cy="-3" rx="9" ry="5" fill="#cfe8ff"/><ellipse cx="10" cy="-3" rx="9" ry="5" fill="#cfe8ff"/>` + NECKf() + `<path d="M-48 -4 Q-40 -42 -16 -62 h32 Q40 -42 48 -4 Q0 4 -48 -4Z" fill="#2e2470"/><path d="M-48 -4 Q0 4 48 -4 Q0 -10 -48 -4Z" fill="#4a3aa0"/><path d="M-20 -80 Q0 -84 20 -80 L16 -60 h-32z" fill="#3a2e88"/>` + [[-30, -16, 4, '#ffe7a3'], [26, -22, 3.6, '#fff'], [-8, -30, 3, '#cfe8ff'], [12, -40, 3, '#ffe7a3'], [-18, -46, 2.6, '#fff'], [34, -10, 3, '#cfe8ff'], [0, -12, 3.4, '#fff']].map(a => tw(...a)).join('');
  }
  return bottomOf(L) + shoes() + NECKf() + shirt() + `<path d="M0 -76 v36" stroke="#ddd6ea" stroke-width="1.6"/><circle cx="0" cy="-62" r="1.5" fill="#cfc6e0"/><circle cx="0" cy="-52" r="1.5" fill="#cfc6e0"/>` + collar();
}
function headSVG(id) {
  switch (id) {
    case 'bow': return `<g transform="translate(30 -158) rotate(18)"><path d="M0 0 L-16 -9 Q-20 0 -16 9Z M0 0 L16 -9 Q20 0 16 9Z" fill="#ff8fc0" stroke="#e86aa3" stroke-width="1.4"/><circle r="4.5" fill="#e86aa3"/></g>`;
    case 'flowerclip': return `<g transform="translate(-32 -152)">${[0, 1, 2, 3, 4].map(k => { const a = k * 1.2566; return `<circle cx="${(Math.cos(a) * 6).toFixed(1)}" cy="${(Math.sin(a) * 6).toFixed(1)}" r="5" fill="#fff3a8"/>`; }).join('')}<circle r="3.6" fill="#ffb347"/></g>`;
    case 'starclip': return `<path d="M-30 -164 l3 6.5 7 .8 -5.3 4.8 1.5 7 -6.2 -3.6 -6.2 3.6 1.5 -7 -5.3 -4.8 7 -.8z" fill="#ffd95a" stroke="#e8a21e" stroke-width="1.2" stroke-linejoin="round"/>`;
    case 'catears': return `<path d="M-38 -150 L-30 -182 L-12 -162Z M38 -150 L30 -182 L12 -162Z" fill="#2a2430"/><path d="M-32 -156 L-29 -172 L-20 -162Z M32 -156 L29 -172 L20 -162Z" fill="#ff9fb4"/>`;
    case 'bunnyears': return `<path d="M-22 -160 C-34 -200 -18 -214 -12 -196 C-8 -184 -10 -170 -12 -162Z M22 -160 C34 -200 18 -214 12 -196 C8 -184 10 -170 12 -162Z" fill="#fff" stroke="#e6dff0" stroke-width="1.5"/><path d="M-19 -166 C-26 -194 -18 -202 -15 -192 C-13 -184 -14 -172 -15 -166Z M19 -166 C26 -194 18 -202 15 -192 C13 -184 14 -172 15 -166Z" fill="#ffc2d4"/>`;
    case 'beret': return `<path d="M-46 -146 Q-40 -178 4 -178 Q44 -176 40 -150 Q0 -158 -46 -146Z" fill="#e2555e"/><circle cx="2" cy="-180" r="4" fill="#c43d47"/>`;
    case 'strawhat': return `<ellipse cx="0" cy="-150" rx="64" ry="14" fill="#f1d38a" stroke="#d4ae5c" stroke-width="1.5"/><path d="M-34 -152 Q-32 -184 0 -184 Q32 -184 34 -152Z" fill="#f6dc96"/><path d="M-33 -158 Q0 -150 33 -158 v6 Q0 -144 -33 -152z" fill="#ff8fc0"/>`;
    case 'santa': return `<path d="M-42 -150 Q-30 -196 10 -192 Q36 -186 46 -160 Q2 -168 -42 -150Z" fill="#e2394a"/><path d="M10 -192 Q46 -190 52 -170" stroke="#e2394a" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="54" cy="-166" r="8" fill="#fff"/><path d="M-46 -148 Q2 -168 48 -158" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/>`;
    case 'headphones': return `<path d="M-44 -116 Q-48 -176 0 -176 Q48 -176 44 -116" stroke="#8a6ad8" stroke-width="7" fill="none"/><rect x="-54" y="-128" width="16" height="26" rx="7" fill="#b39ae6"/><rect x="38" y="-128" width="16" height="26" rx="7" fill="#b39ae6"/><circle cx="-46" cy="-115" r="4" fill="#ffd95a"/><circle cx="46" cy="-115" r="4" fill="#ffd95a"/>`;
    case 'witch': return `<ellipse cx="0" cy="-152" rx="58" ry="12" fill="#3a2a6a"/><path d="M-30 -154 L6 -222 Q12 -214 30 -154Z" fill="#4a3488"/><path d="M-29 -162 Q0 -156 29 -162 l1 8 Q0 -148 -30 -154z" fill="#ffd95a"/><path d="M8 -196 l2 4 4.4 .5 -3.3 3 1 4.4 -4 -2.3 -4 2.3 1 -4.4 -3.3 -3 4.4 -.5z" fill="#ffe7a3"/>`;
    case 'tiara': return `<path d="M-26 -160 L-18 -176 L-8 -164 L0 -182 L8 -164 L18 -176 L26 -160 Q0 -154 -26 -160Z" fill="#dfe8ff" stroke="#a9b8e8" stroke-width="1.5"/><circle cx="0" cy="-168" r="3.6" fill="#ff8fc0"/><circle cx="-14" cy="-164" r="2.4" fill="#8ee8f5"/><circle cx="14" cy="-164" r="2.4" fill="#8ee8f5"/>`;
    case 'halo': return `<ellipse cx="0" cy="-190" rx="30" ry="8" fill="none" stroke="#ffe7a3" stroke-width="10" opacity=".35" class="glow"/><ellipse cx="0" cy="-190" rx="30" ry="8" fill="none" stroke="#ffd95a" stroke-width="4.5"/>`;
    case 'crown': return `<ellipse cx="0" cy="-176" rx="40" ry="16" fill="#ffe7a3" opacity=".3" class="glow"/><path d="M-30 -158 L-34 -188 L-17 -172 L0 -196 L17 -172 L34 -188 L30 -158 Q0 -152 -30 -158Z" fill="#ffd95a" stroke="#e8a21e" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-172" r="5" fill="#c79bff"/><circle cx="-18" cy="-164" r="3.4" fill="#ff8fc0"/><circle cx="18" cy="-164" r="3.4" fill="#8ee8f5"/><circle cx="0" cy="-198" r="3.5" fill="#fff6c8"/>`;
  }
  return '';
}
function handSVG(id, x, y) {
  switch (id) {
    case 'balloonh': return `<path d="M${x} ${y} Q${x - 10} ${y - 40} ${x - 6} ${y - 84}" stroke="#fff" stroke-width="1.4" fill="none"/><ellipse cx="${x - 6}" cy="${y - 100}" rx="15" ry="18" fill="#ff8fc0"/><ellipse cx="${x - 11}" cy="${y - 106}" rx="4" ry="6" fill="#fff" opacity=".6"/><path d="M${x - 9} ${y - 82} h6 l-3 4z" fill="#ff8fc0"/>`;
    case 'book': return `<g transform="translate(${x} ${y + 2}) rotate(-12)"><rect x="-10" y="-14" width="20" height="26" rx="2" fill="#8f73cc"/><rect x="-7" y="-11" width="14" height="20" rx="1" fill="#efe6ff"/><path d="M-4 -4 h8 M-4 0 h8" stroke="#8f73cc" stroke-width="1.4"/></g>`;
    case 'bouquet': return `<g transform="translate(${x} ${y})"><path d="M-6 -6 L0 12 L6 -6Z" fill="#c9e8d6"/>${[[-7, -12, '#ff8fc0'], [6, -13, '#fff3a8'], [0, -19, '#c79bff'], [-3, -8, '#fff'], [8, -6, '#ff8fc0']].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="5.5" fill="${c}"/>`).join('')}</g>`;
    case 'lightstick': return `<g transform="translate(${x} ${y}) rotate(-20)"><rect x="-2.5" y="-6" width="5" height="22" rx="2" fill="#efe6ff"/><circle cx="0" cy="-14" r="14" fill="#c79bff" opacity=".3" class="glow"/><path d="M0 -24 l2.8 6 6.5 .7 -4.9 4.4 1.4 6.4 -5.8 -3.4 -5.8 3.4 1.4 -6.4 -4.9 -4.4 6.5 -.7z" fill="#e3c6ff" stroke="#fff" stroke-width="1.2"/></g>`;
    case 'umbrella': return `<path d="M${x} ${y} V${y - 70}" stroke="#7a5aa8" stroke-width="2.4"/><path d="M${x - 40} ${y - 66} Q${x} ${y - 110} ${x + 40} ${y - 66} Q${x + 30} ${y - 72} ${x + 20} ${y - 66} Q${x + 10} ${y - 72} ${x} ${y - 66} Q${x - 10} ${y - 72} ${x - 20} ${y - 66} Q${x - 30} ${y - 72} ${x - 40} ${y - 66}Z" fill="#ffb3e6" stroke="#e86aa3" stroke-width="1.5"/><path d="M${x} ${y} q0 6 6 6" stroke="#7a5aa8" stroke-width="2.4" fill="none"/>`;
    case 'wand': return `<g transform="translate(${x} ${y}) rotate(-25)"><path d="M0 8 V-26" stroke="#f3d48a" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-34" r="14" fill="#ffe7a3" opacity=".35" class="glow"/><path d="M0 -44 l3 6.4 7 .8 -5.2 4.8 1.4 7 -6.2 -3.6 -6.2 3.6 1.4 -7 -5.2 -4.8 7 -.8z" fill="#ffd95a" stroke="#fff6c8" stroke-width="1.2"/></g>`;
  }
  return '';
}
function backSVG(id) {
  switch (id) {
    case 'backpack': return `<rect x="-26" y="-80" width="52" height="40" rx="12" fill="#ff9fc4"/><rect x="-18" y="-60" width="36" height="16" rx="6" fill="#ffc2d9"/>`;
    case 'fairywings': return `<g opacity=".85" class="flap"><path d="M-8 -70 C-50 -110 -78 -70 -44 -56 C-70 -40 -46 -20 -10 -50Z" fill="#cfe8ff" stroke="#fff" stroke-width="2"/><path d="M8 -70 C50 -110 78 -70 44 -56 C70 -40 46 -20 10 -50Z" fill="#cfe8ff" stroke="#fff" stroke-width="2"/></g>`;
    case 'wings': return `<g class="flap"><path d="M-10 -72 C-40 -96 -76 -92 -82 -70 C-70 -72 -64 -64 -72 -54 C-60 -56 -54 -48 -60 -40 C-40 -40 -22 -50 -10 -58Z" fill="#fff" stroke="#e6dff0" stroke-width="2"/><path d="M10 -72 C40 -96 76 -92 82 -70 C70 -72 64 -64 72 -54 C60 -56 54 -48 60 -40 C40 -40 22 -50 10 -58Z" fill="#fff" stroke="#e6dff0" stroke-width="2"/></g>`;
    case 'cape': return `<path d="M-22 -80 Q0 -84 22 -80 L36 -8 Q0 0 -36 -8Z" fill="#3a2e88"/><path d="M-36 -8 Q0 0 36 -8" stroke="#ffd95a" stroke-width="3" fill="none"/>${[[-20, -30], [16, -20], [0, -46]].map(([a, b]) => `<path class="tw" d="M${a} ${b - 4}Q${a} ${b} ${a + 4} ${b}Q${a} ${b} ${a} ${b + 4}Q${a} ${b} ${a - 4} ${b}Q${a} ${b} ${a} ${b - 4}Z" fill="#ffe7a3"/>`).join('')}`;
  }
  return '';
}

/** Vẽ nhân vật: chân tại (0,0), cao ~190. */
function chibi(sbd, ex, pose, U, wear) {
  wear = wear || {};
  let L = LOOK[sbd] || LOOK['05'];
  const lk = wear.look || {};
  if (lk && (lk.hair != null || lk.hc != null || lk.bang != null || lk.skin != null)) {
    L = Object.assign({}, L);
    if (lk.hair != null && HAIRS[lk.hair]) L.back = HAIRS[lk.hair];
    if (lk.bang != null && BANGS[lk.bang]) L.bang = BANGS[lk.bang];
    if (lk.hc != null && HAIRC[lk.hc]) { L.hair = HAIRC[lk.hc]; delete L.tip; }
  }
  const sk = SKINS[lk.skin] || SKINS[0]; SKIN = sk[0]; SKIN2 = sk[1];
  try { return chibiDraw(L, ex, pose, U, wear); } finally { SKIN = SKINS[0][0]; SKIN2 = SKINS[0][1]; }
}
function chibiDraw(L, ex, pose, U, wear) {
  const of = wear.outfit || 'uniform', sc = SLEEVE[of] || '#f7f4fc';
  ex = ex || 'normal'; pose = pose || 'idle';
  let s = '';
  if (L.tip) s += `<defs><linearGradient id="ht${U}" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${L.hair}"/><stop offset="1" stop-color="${L.tip}"/></linearGradient></defs>`;
  s += `<ellipse cx="0" cy="0" rx="34" ry="6.5" fill="#0a0420" opacity=".35"/>`;
  s += backSVG(wear.back);
  s += backHair(L, U);
  s += outfitSVG(L, of);
  if (wear.back === 'backpack') s += `<path d="M-16 -78 L-14 -42 M16 -78 L14 -42" stroke="#ff9fc4" stroke-width="5" stroke-linecap="round"/>`;
  const armsUp = pose === 'cheer' || pose === 'wave' || pose === 'bug';
  if (!armsUp) s += arms(pose, sc, wear.hand);
  // đầu
  s += `<ellipse cx="-41" cy="-110" rx="7" ry="9" fill="${SKIN2}"/><ellipse cx="41" cy="-110" rx="7" ry="9" fill="${SKIN2}"/>`;
  s += `<path d="M-41 -118 C-41 -150 -22 -158 0 -158 C22 -158 41 -150 41 -118 C41 -94 26 -78 0 -78 C-26 -78 -41 -94 -41 -118Z" fill="${SKIN}"/>`;
  s += `<circle cx="-25" cy="-96" r="6.5" fill="#ff9fb4" opacity="${ex === 'shy' || ex === 'happy' || ex === 'star' ? .8 : .5}"/><circle cx="25" cy="-96" r="6.5" fill="#ff9fb4" opacity="${ex === 'shy' || ex === 'happy' || ex === 'star' ? .8 : .5}"/>`;
  s += eyes(L, ex === 'shy' ? 'happy' : ex);
  s += mouth(L, ex === 'shy' ? 'wink' : ex);
  s += frontHair(L);
  if (L.glasses) s += `<g fill="rgba(255,255,255,.12)" stroke="#2a2430" stroke-width="2.4"><circle cx="-15" cy="-108" r="12.5"/><circle cx="15" cy="-108" r="12.5"/></g><path d="M-2.5 -110 q2.5 -3 5 0" stroke="#2a2430" stroke-width="2.2" fill="none"/><path d="M-27 -110 l-13 -3 M27 -110 l13 -3" stroke="#2a2430" stroke-width="2"/>`;
  s += headSVG(wear.head);
  if (armsUp) s += arms(pose, sc, wear.hand);
  if (wear.hand && ['idle', 'wave', 'bug'].indexOf(pose) >= 0) s += handSVG(wear.hand, -30, -48);
  if (ex === 'sweat') s += `<path d="M34 -140 q5 8 0 12 q-5 -4 0 -12z" fill="#9fe0ff"/>`;
  return s;
}

/** Trợ lý ngôi sao Mi. */
function mi(ex, uid) {
  ex = ex || 'happy'; const G = 'miG' + (uid || (mi._n = (mi._n || 0) + 1));
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 23 : 46; d += (k ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r + 4).toFixed(1); }
  let s = `<defs><linearGradient id="${G}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".55" stop-color="#ffd15c"/><stop offset="1" stop-color="#ff9ccf"/></linearGradient></defs>`;
  s += `<circle cx="0" cy="4" r="52" fill="#ffe7a3" opacity=".25"/>`;
  s += `<path d="${d}Z" fill="url(#${G})" stroke="url(#${G})" stroke-width="14" stroke-linejoin="round"/>`;
  s += `<path d="${d}Z" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity=".7"/>`;
  s += `<path d="M-18 -16 q6 -10 16 -12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>`;
  if (ex === 'wink') s += `<ellipse cx="-11" cy="4" rx="4.6" ry="6" fill="#4a2a3a"/><circle cx="-12.5" cy="1.5" r="1.8" fill="#fff"/><path d="M6 4 q5 -5 10 0" stroke="#4a2a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  else if (ex === 'think') s += `<ellipse cx="-11" cy="4" rx="4.6" ry="6" fill="#4a2a3a"/><ellipse cx="11" cy="4" rx="4.6" ry="6" fill="#4a2a3a"/><circle cx="-12.5" cy="1.5" r="1.8" fill="#fff"/><circle cx="9.5" cy="1.5" r="1.8" fill="#fff"/>`;
  else s += `<ellipse cx="-11" cy="4" rx="4.2" ry="5.4" fill="#2a1420"/><ellipse cx="11" cy="4" rx="4.2" ry="5.4" fill="#2a1420"/><circle cx="-12.4" cy="2" r="1.5" fill="#fff"/><circle cx="9.6" cy="2" r="1.5" fill="#fff"/>`;
  s += `<ellipse cx="-19" cy="14" rx="6" ry="3.5" fill="#ff7fa8" opacity=".55"/><ellipse cx="19" cy="14" rx="6" ry="3.5" fill="#ff7fa8" opacity=".55"/>`;
  s += ex === 'think' ? `<path d="M-4 17 h8" stroke="#4a2a3a" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M-6 13 q6 8 12 0z" fill="#d2556a"/>`;
  return s;
}

window.CHIBI = { chibi, mi, LOOK, SKINS, HAIRC, HAIRS, BANGS };
})();
