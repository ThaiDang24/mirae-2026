// Trang trí dùng chung (trang khán giả + màn chiếu):
//  - dây sao treo lủng lẳng ở đầu trang  (<div data-garland></div>)
//  - đốm sáng bokeh trôi chậm ở nền
//  - cành nguyệt quế vàng: MIRAE_DECO.laurel(flip) -> chuỗi SVG
//  - đường kẻ hoa văn: <div class="orn-div"><i></i><b></b><i></i></div>
(function(){
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = `
  .garland{position:absolute;left:0;right:0;top:0;height:0;pointer-events:none;z-index:0}
  .garland .str{position:absolute;top:0;width:1px;background:linear-gradient(180deg,rgba(243,212,138,0),rgba(243,212,138,.75));transform-origin:50% 0;animation:sway var(--s,4s) ease-in-out infinite alternate;animation-delay:var(--dl,0s)}
  .garland .str::after{content:'';position:absolute;left:50%;bottom:0;width:var(--z,12px);height:var(--z,12px);translate:-50% 50%;
    background:radial-gradient(circle,#fff 0 18%,#f3d48a 45%,#e7b8ff 100%);clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);
    filter:drop-shadow(0 0 6px rgba(243,212,138,.9));animation:twk 2.4s ease-in-out infinite;animation-delay:var(--dl,0s)}
  .garland .str.dot::after{clip-path:circle(30%);background:radial-gradient(circle,#fff,#ffb3dd)}
  @keyframes sway{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
  @keyframes twk{50%{opacity:.55;scale:.8}}
  .bokeh{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
  .bokeh i{position:absolute;border-radius:50%;opacity:0;background:radial-gradient(circle,rgba(var(--c),.55),rgba(var(--c),0) 70%);animation:bk var(--t,18s) linear infinite;animation-delay:var(--dl,0s)}
  @keyframes bk{0%{opacity:0;transform:translateY(0)}15%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(-40vh)}}
  .orn-div{display:flex;align-items:center;justify-content:center;gap:10px;margin:2px auto 12px;width:min(78%,420px)}
  .orn-div i{flex:1;height:1px;background:linear-gradient(90deg,transparent,#f3d48a)}
  .orn-div i:last-child{background:linear-gradient(270deg,transparent,#f3d48a)}
  .orn-div b{width:9px;height:9px;rotate:45deg;background:linear-gradient(135deg,#fff6d8,#f3d48a);box-shadow:0 0 10px rgba(243,212,138,.9),-14px 14px 0 -2px rgba(243,212,138,.7),14px -14px 0 -2px rgba(243,212,138,.7)}
  .laurel{display:block;width:auto;flex:none;filter:drop-shadow(0 0 6px rgba(243,212,138,.45))}
  .laurel.r{transform:scaleX(-1)}
  @media (prefers-reduced-motion: reduce){.garland .str,.garland .str::after,.bokeh i{animation:none!important}.bokeh i{opacity:.6}}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // cành nguyệt quế: thân cong + lá dọc theo thân
  let lid = 0;
  function laurel(flip, h){
    const id = 'lg' + (++lid);
    let leaves = '';
    const P = t => { // đường cong bậc 2 từ (40,100) qua (2,60) tới (22,6)
      const a = [40,100], b = [0,58], c = [24,6], u = 1 - t;
      return [u*u*a[0] + 2*u*t*b[0] + t*t*c[0], u*u*a[1] + 2*u*t*b[1] + t*t*c[1],
              2*u*(b[0]-a[0]) + 2*t*(c[0]-b[0]), 2*u*(b[1]-a[1]) + 2*t*(c[1]-b[1])];
    };
    // lá hình giọt nước, mọc xen kẽ hai bên thân, nhỏ dần về ngọn
    const leaf = 'M0 0 C4 -5 13 -6 19 0 C13 6 4 5 0 0Z';
    for (let k = 0; k < 8; k++) {
      const t = 0.06 + k * 0.118, [x, y, dx, dy] = P(t), ang = Math.atan2(dy, dx) * 180 / Math.PI, sc = (1.05 - k * 0.06).toFixed(2);
      leaves += `<path d="${leaf}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang - 50).toFixed(0)}) scale(${sc})"/>`;
      leaves += `<path d="${leaf}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang + 50).toFixed(0)}) scale(${sc})" opacity=".85"/>`;
    }
    const [tx, ty] = P(1);
    return `<svg class="laurel${flip ? ' r' : ''}" viewBox="-14 -12 66 118" style="height:${h || 44}px" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c99a45"/><stop offset=".5" stop-color="#f3d48a"/><stop offset="1" stop-color="#fff3cf"/></linearGradient></defs>
      <path d="M40 100 Q0 58 24 6" fill="none" stroke="url(#${id})" stroke-width="2.4" stroke-linecap="round"/><g fill="url(#${id})">${leaves}<circle cx="${tx}" cy="${ty}" r="3"/></g></svg>`;
  }

  function garland(box){
    const n = Math.max(5, Math.min(11, Math.round(box.clientWidth / 70)));
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      const x = 4 + (92 * (i + 0.5) / n) + (Math.random() - .5) * 4;
      // ngắn ở hai mép (chỗ logo & trạng thái), dài dần vào giữa
      const mid = 1 - Math.abs(x - 50) / 50;
      const len = (box.dataset.max ? +box.dataset.max : 60) * (0.3 + mid * 0.7) * (0.7 + Math.random() * 0.3);
      s.className = 'str' + (i % 3 === 1 ? ' dot' : '');
      s.style.cssText = `left:${x.toFixed(1)}%;height:${len.toFixed(0)}px;--s:${(3 + Math.random() * 2.5).toFixed(1)}s;--dl:-${(Math.random() * 4).toFixed(1)}s;--z:${(i % 3 === 1 ? 8 : 10 + Math.random() * 6).toFixed(0)}px`;
      box.appendChild(s);
    }
  }
  function bokeh(){
    const b = document.createElement('div'); b.className = 'bokeh'; b.setAttribute('aria-hidden', 'true');
    const cols = ['243,212,138', '255,143,200', '231,184,255', '142,232,245'];
    const n = innerWidth < 700 ? 9 : 14;
    for (let i = 0; i < n; i++) {
      const o = document.createElement('i'), sz = 30 + Math.random() * 90;
      o.style.cssText = `width:${sz}px;height:${sz}px;left:${(Math.random() * 100).toFixed(1)}%;top:${(30 + Math.random() * 80).toFixed(1)}%;--c:${cols[i % cols.length]};--t:${(16 + Math.random() * 14).toFixed(0)}s;--dl:-${(Math.random() * 25).toFixed(1)}s`;
      b.appendChild(o);
    }
    document.body.prepend(b);
  }
  function init(){
    document.querySelectorAll('[data-garland]').forEach(g => { g.classList.add('garland'); g.setAttribute('aria-hidden', 'true'); garland(g); });
    document.querySelectorAll('[data-laurel]').forEach(e => { e.outerHTML = laurel(e.dataset.laurel === 'r', +e.dataset.h || 44); });
    if (!reduce) bokeh();
  }
  window.MIRAE_DECO = { laurel };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
