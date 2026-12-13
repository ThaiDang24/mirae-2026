/* Nhân vật chibi tự vẽ (SVG) + trợ lý ngôi sao Mi */
(function () {
'use strict';
const SKIN = '#ffe3d4', SKIN2 = '#f7c9b6';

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
function arm(x1, y1, x2, y2) { return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#f5f2fb" stroke-width="13" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="#e2dcef" stroke-width="13" stroke-linecap="round" opacity=".25"/><circle cx="${x2}" cy="${y2}" r="6.5" fill="${SKIN}"/>`; }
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
function arms(pose) {
  switch (pose) {
    case 'water': return arm(-22, -72, -30, -48) + tool('water', 34, -52) + arm(22, -72, 30, -52);
    case 'fert': return tool('fert', 0, -48) + arm(-22, -72, -14, -48) + arm(22, -72, 14, -48);
    case 'bug': return arm(-22, -72, -30, -48) + arm(22, -72, 38, -96) + tool('bug', 38, -96);
    case 'cheer': return arm(-22, -72, -40, -118) + arm(22, -72, 40, -118);
    case 'wave': return arm(-22, -72, -30, -48) + `<g class="wave">${arm(22, -72, 42, -116)}</g>`;
  }
  return arm(-22, -72, -30, -48) + arm(22, -72, 30, -48);
}

/** Vẽ nhân vật: chân tại (0,0), cao ~190. */
function chibi(sbd, ex, pose, U) {
  const L = LOOK[sbd] || LOOK['05'];
  ex = ex || 'normal'; pose = pose || 'idle';
  let s = '';
  if (L.tip) s += `<defs><linearGradient id="ht${U}" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${L.hair}"/><stop offset="1" stop-color="${L.tip}"/></linearGradient></defs>`;
  s += `<ellipse cx="0" cy="0" rx="34" ry="6.5" fill="#0a0420" opacity=".35"/>`;
  s += backHair(L, U);
  s += body(L, pose);
  const armsUp = pose === 'cheer' || pose === 'wave' || pose === 'bug';
  if (!armsUp) s += arms(pose);
  // đầu
  s += `<ellipse cx="-41" cy="-110" rx="7" ry="9" fill="${SKIN2}"/><ellipse cx="41" cy="-110" rx="7" ry="9" fill="${SKIN2}"/>`;
  s += `<path d="M-41 -118 C-41 -150 -22 -158 0 -158 C22 -158 41 -150 41 -118 C41 -94 26 -78 0 -78 C-26 -78 -41 -94 -41 -118Z" fill="${SKIN}"/>`;
  s += `<circle cx="-25" cy="-96" r="6.5" fill="#ff9fb4" opacity="${ex === 'shy' || ex === 'happy' || ex === 'star' ? .8 : .5}"/><circle cx="25" cy="-96" r="6.5" fill="#ff9fb4" opacity="${ex === 'shy' || ex === 'happy' || ex === 'star' ? .8 : .5}"/>`;
  s += eyes(L, ex === 'shy' ? 'happy' : ex);
  s += mouth(L, ex === 'shy' ? 'wink' : ex);
  s += frontHair(L);
  if (L.glasses) s += `<g fill="rgba(255,255,255,.12)" stroke="#2a2430" stroke-width="2.4"><circle cx="-15" cy="-108" r="12.5"/><circle cx="15" cy="-108" r="12.5"/></g><path d="M-2.5 -110 q2.5 -3 5 0" stroke="#2a2430" stroke-width="2.2" fill="none"/><path d="M-27 -110 l-13 -3 M27 -110 l13 -3" stroke="#2a2430" stroke-width="2"/>`;
  if (armsUp) s += arms(pose);
  if (ex === 'sweat') s += `<path d="M34 -140 q5 8 0 12 q-5 -4 0 -12z" fill="#9fe0ff"/>`;
  return s;
}

/** Trợ lý ngôi sao Mi. */
function mi(ex) {
  ex = ex || 'happy';
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 23 : 46; d += (k ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r + 4).toFixed(1); }
  let s = `<defs><linearGradient id="miG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".55" stop-color="#ffd15c"/><stop offset="1" stop-color="#ff9ccf"/></linearGradient></defs>`;
  s += `<circle cx="0" cy="4" r="52" fill="#ffe7a3" opacity=".25"/>`;
  s += `<path d="${d}Z" fill="url(#miG)" stroke="url(#miG)" stroke-width="14" stroke-linejoin="round"/>`;
  s += `<path d="${d}Z" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity=".7"/>`;
  s += `<path d="M-18 -16 q6 -10 16 -12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>`;
  if (ex === 'wink') s += `<ellipse cx="-11" cy="4" rx="4.6" ry="6" fill="#4a2a3a"/><circle cx="-12.5" cy="1.5" r="1.8" fill="#fff"/><path d="M6 4 q5 -5 10 0" stroke="#4a2a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  else if (ex === 'think') s += `<ellipse cx="-11" cy="4" rx="4.6" ry="6" fill="#4a2a3a"/><ellipse cx="11" cy="4" rx="4.6" ry="6" fill="#4a2a3a"/><circle cx="-12.5" cy="1.5" r="1.8" fill="#fff"/><circle cx="9.5" cy="1.5" r="1.8" fill="#fff"/>`;
  else s += `<ellipse cx="-11" cy="4" rx="4.2" ry="5.4" fill="#2a1420"/><ellipse cx="11" cy="4" rx="4.2" ry="5.4" fill="#2a1420"/><circle cx="-12.4" cy="2" r="1.5" fill="#fff"/><circle cx="9.6" cy="2" r="1.5" fill="#fff"/>`;
  s += `<ellipse cx="-19" cy="14" rx="6" ry="3.5" fill="#ff7fa8" opacity=".55"/><ellipse cx="19" cy="14" rx="6" ry="3.5" fill="#ff7fa8" opacity=".55"/>`;
  s += ex === 'think' ? `<path d="M-4 17 h8" stroke="#4a2a3a" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M-6 13 q6 8 12 0z" fill="#d2556a"/>`;
  return s;
}

window.CHIBI = { chibi, mi, LOOK };
})();
