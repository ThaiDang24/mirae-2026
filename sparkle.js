// Hiệu ứng nền: sao 4 cánh lấp lánh + bụi kim tuyến trôi nhẹ
// API: sparkleBurst(x,y,n) – pháo sáng sao · heartBurst(x,y,n) – tim bay lên
//      confettiRain(n) – mưa giấy kim tuyến từ trên xuống · celebrate() – combo cho lúc bầu xong
(function(){
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30';
  const bg = document.createElement('canvas');
  bg.setAttribute('aria-hidden', 'true');
  bg.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
  const mount = () => { document.body.prepend(bg); document.body.appendChild(cv); };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  const ctx = cv.getContext('2d'), bctx = bg.getContext('2d');
  const COLORS = ['255,255,255','251,227,255','231,184,255','255,143,200','243,212,138','142,232,245'];
  const CONF = ['#f3d48a','#ff8fc8','#e7b8ff','#8ee8f5','#ffffff','#f4a6e6'];
  let W = 0, H = 0, dpr = 1, stars = [], fx = [], running = false, bgOn = !reduce;

  function resize(){
    // điện thoại: giới hạn độ phân giải canvas để đỡ tốn pin
    dpr = Math.min(innerWidth < 700 ? 1.5 : 2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    [cv, bg].forEach(c => { c.width = W * dpr; c.height = H * dpr; });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(55, (W * H) / 17000));
    stars = Array.from({length: n}, () => mk(true));
  }
  function mk(any){
    const big = Math.random() < 0.12;
    return {
      x: Math.random() * W, y: any ? Math.random() * H : H + 10,
      r: big ? 2.5 + Math.random() * 3.5 : 0.6 + Math.random() * 1.5,
      big, c: COLORS[(Math.random() * COLORS.length) | 0],
      ph: Math.random() * Math.PI * 2, sp: 0.6 + Math.random() * 1.8,
      vy: -(0.05 + Math.random() * 0.22), vx: (Math.random() - 0.5) * 0.12,
    };
  }
  function star4(c2, x, y, r, a, c, rot){
    c2.save(); c2.translate(x, y); if (rot) c2.rotate(rot);
    const g = c2.createRadialGradient(0, 0, 0, 0, 0, r * 3);
    g.addColorStop(0, `rgba(${c},${a * 0.5})`); g.addColorStop(1, `rgba(${c},0)`);
    c2.fillStyle = g; c2.beginPath(); c2.arc(0, 0, r * 3, 0, Math.PI * 2); c2.fill();
    c2.fillStyle = `rgba(${c},${a})`;
    c2.beginPath();
    c2.moveTo(0, -r * 2.4); c2.quadraticCurveTo(r * 0.22, -r * 0.22, r * 2.4, 0);
    c2.quadraticCurveTo(r * 0.22, r * 0.22, 0, r * 2.4); c2.quadraticCurveTo(-r * 0.22, r * 0.22, -r * 2.4, 0);
    c2.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r * 2.4); c2.fill();
    c2.restore();
  }
  function heart(x, y, s, a, c, rot){
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
    ctx.globalAlpha = a; ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, 3.5);
    ctx.bezierCurveTo(-6, -1.5, -3.5, -7, 0, -3.6);
    ctx.bezierCurveTo(3.5, -7, 6, -1.5, 0, 3.5);
    ctx.fill(); ctx.restore();
  }

  function drawBg(t){
    bctx.clearRect(0, 0, W, H);
    const s = t / 1000;
    for (let i = 0; i < stars.length; i++) {
      const p = stars[i];
      p.x += p.vx; p.y += p.vy;
      if (p.y < -10 || p.x < -10 || p.x > W + 10) stars[i] = mk(false);
      const a = Math.max(0, Math.sin(s * p.sp + p.ph));
      if (p.big) star4(bctx, p.x, p.y, p.r * (0.6 + a * 0.4), a * 0.9, p.c);
      else { bctx.fillStyle = `rgba(${p.c},${0.15 + a * 0.7})`; bctx.beginPath(); bctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); bctx.fill(); }
    }
  }
  function drawFx(){
    ctx.clearRect(0, 0, W, H);
    for (let i = fx.length - 1; i >= 0; i--) {
      const b = fx[i]; b.life -= 1;
      if (b.life <= 0 || b.y > H + 40) { fx.splice(i, 1); continue; }
      const a = Math.min(1, b.life / 35);
      if (b.k === 'star') {
        b.x += b.vx; b.y += b.vy; b.vy += 0.06; b.vx *= 0.985;
        star4(ctx, b.x, b.y, b.r, a, b.c, b.rot += b.vr);
      } else if (b.k === 'heart') {
        b.x += b.vx + Math.sin(b.life / 9 + b.ph) * 0.6; b.y += b.vy; b.vy *= 0.99;
        heart(b.x, b.y, b.s, a, b.c, Math.sin(b.life / 12 + b.ph) * 0.3);
      } else { // giấy kim tuyến: lật & bay lượn
        b.x += b.vx + Math.sin(b.y / 40 + b.ph) * 0.8; b.y += b.vy; b.vy = Math.min(b.vy + 0.05, 3.2); b.vx *= 0.99;
        b.rot += b.vr; b.flip += 0.12;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.scale(1, Math.cos(b.flip));
        ctx.globalAlpha = a; ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      }
    }
  }
  function frame(t){
    if (document.hidden) { running = false; return; }
    if (bgOn) drawBg(t);
    if (fx.length) drawFx(); else if (cv._dirty) { ctx.clearRect(0, 0, W, H); }
    cv._dirty = fx.length > 0;
    requestAnimationFrame(frame);
  }
  function start(){ if (!running) { running = true; requestAnimationFrame(frame); } }
  const cap = () => fx.length < 650; // giới hạn hạt để máy yếu không giật

  window.sparkleBurst = function(x, y, n){
    if (reduce) return;
    x = x ?? W / 2; y = y ?? H / 2.6;
    for (let i = 0; i < (n || 70) && cap(); i++) {
      const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 6;
      fx.push({k:'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 1.4 + Math.random() * 3.2, life: 55 + Math.random() * 50, c: COLORS[(Math.random() * COLORS.length) | 0], rot: 0, vr: (Math.random() - .5) * .2});
    }
    start();
  };
  window.heartBurst = function(x, y, n){
    if (reduce) return;
    for (let i = 0; i < (n || 12) && cap(); i++) {
      fx.push({k:'heart', x: x + (Math.random() - .5) * 40, y: y + (Math.random() - .5) * 20, vx: (Math.random() - .5) * 1.4, vy: -(1.2 + Math.random() * 2.2), s: 1.4 + Math.random() * 1.8, life: 60 + Math.random() * 50, ph: Math.random() * 6, c: CONF[(Math.random() * 3) | 0 ? 1 : 0]});
    }
    start();
  };
  window.confettiRain = function(n, fromX){
    if (reduce) return;
    for (let i = 0; i < (n || 160) && cap(); i++) {
      const side = fromX != null;
      fx.push({k:'conf', x: side ? fromX : Math.random() * W, y: side ? H * 0.75 : -20 - Math.random() * H * 0.5,
        vx: side ? (fromX < W / 2 ? 1 : -1) * (3 + Math.random() * 6) : (Math.random() - .5) * 2,
        vy: side ? -(8 + Math.random() * 8) : 1 + Math.random() * 2,
        w: 5 + Math.random() * 6, h: 8 + Math.random() * 8, rot: Math.random() * 6, vr: (Math.random() - .5) * .25, flip: Math.random() * 6, ph: Math.random() * 6,
        life: 260 + Math.random() * 120, c: CONF[(Math.random() * CONF.length) | 0]});
    }
    start();
  };
  window.celebrate = function(){
    if (reduce) return;
    sparkleBurst(W / 2, H / 3, 110);
    setTimeout(() => { confettiRain(70, -10); confettiRain(70, W + 10); }, 180);
    setTimeout(() => heartBurst(W / 2, H * 0.6, 18), 450);
    setTimeout(() => confettiRain(90), 700);
  };
  // màn chiếu có thể tắt nền canvas nếu muốn
  window.sparkleBackground = on => { bgOn = !!on && !reduce; if (!bgOn) bctx.clearRect(0, 0, W, H); };

  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  resize();
  if (!reduce) start();
  else stars.forEach(p => { bctx.fillStyle = `rgba(${p.c},.5)`; bctx.beginPath(); bctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); bctx.fill(); });
})();
