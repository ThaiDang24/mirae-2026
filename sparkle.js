// Hiệu ứng lấp lánh: sao 4 cánh nhấp nháy trôi nhẹ + bụi kim tuyến + pháo sáng khi bình chọn xong
(function(){
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
  document.addEventListener('DOMContentLoaded', () => document.body.prepend(cv));
  const ctx = cv.getContext('2d');
  const COLORS = ['255,255,255','251,227,255','231,184,255','255,143,200','255,226,160'];
  let W = 0, H = 0, dpr = 1, stars = [], bursts = [];

  function resize(){
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, (W * H) / 9000));
    stars = Array.from({length: n}, () => mk(true));
  }
  function mk(any){
    const big = Math.random() < 0.18;
    return {
      x: Math.random() * W, y: any ? Math.random() * H : H + 10,
      r: big ? 3 + Math.random() * 4 : 0.6 + Math.random() * 1.6,
      big, c: COLORS[(Math.random() * COLORS.length) | 0],
      ph: Math.random() * Math.PI * 2, sp: 0.6 + Math.random() * 1.8,
      vy: -(0.05 + Math.random() * 0.25), vx: (Math.random() - 0.5) * 0.12,
    };
  }
  function star4(x, y, r, a, c){
    ctx.save(); ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3);
    g.addColorStop(0, `rgba(${c},${a * 0.55})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(${c},${a})`;
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.4); ctx.quadraticCurveTo(r * 0.22, -r * 0.22, r * 2.4, 0);
    ctx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r * 2.4); ctx.quadraticCurveTo(-r * 0.22, r * 0.22, -r * 2.4, 0);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r * 2.4); ctx.fill();
    ctx.restore();
  }
  function frame(t){
    ctx.clearRect(0, 0, W, H);
    const s = t / 1000;
    for (let i = 0; i < stars.length; i++) {
      const p = stars[i];
      p.x += p.vx; p.y += p.vy;
      if (p.y < -10 || p.x < -10 || p.x > W + 10) stars[i] = mk(false);
      const a = Math.max(0, Math.sin(s * p.sp + p.ph));
      if (p.big) star4(p.x, p.y, p.r * (0.6 + a * 0.4), a * 0.9, p.c);
      else { ctx.fillStyle = `rgba(${p.c},${0.15 + a * 0.7})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; b.life -= 1;
      b.x += b.vx; b.y += b.vy; b.vy += 0.06; b.vx *= 0.985;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      star4(b.x, b.y, b.r, Math.min(1, b.life / 40), b.c);
    }
    requestAnimationFrame(frame);
  }
  window.sparkleBurst = function(x, y, n){
    if (reduce) return;
    x = x ?? W / 2; y = y ?? H / 2.6;
    for (let i = 0; i < (n || 70); i++) {
      const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 6;
      bursts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 1.5 + Math.random() * 3.5, life: 60 + Math.random() * 50, c: COLORS[(Math.random() * COLORS.length) | 0]});
    }
  };
  addEventListener('resize', resize);
  resize();
  if (!reduce) requestAnimationFrame(frame);
  else { // tĩnh: vẽ 1 lần
    stars.forEach(p => { ctx.fillStyle = `rgba(${p.c},.5)`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); });
  }
})();
