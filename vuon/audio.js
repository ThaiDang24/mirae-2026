/* Âm thanh Vườn Sao: nhạc nền hộp nhạc tự sinh + hiệu ứng (Web Audio, không cần file) */
(function () {
  let ctx = null, master = null, musicBus = null, sfxBus = null, verb = null, timer = 0, step = 0, nextT = 0;
  let on = true;
  try { on = localStorage.getItem('vs_sound') !== '0'; } catch (e) {}
  const BPM = 76, SPB = 60 / BPM / 2; // nốt móc đơn
  // tiến trình hợp âm: C – Am – F – G (giọng Đô trưởng, ngũ cung)
  const CH = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
  const MEL = [[72, 76, 79, 76, 74, 72, 74, 76], [69, 72, 76, 74, 72, 69, 67, 69], [65, 69, 72, 76, 74, 72, 69, 72], [67, 71, 74, 79, 76, 74, 71, 74]];
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(ctx.destination);
    // hồi âm nhẹ
    verb = ctx.createConvolver();
    const len = ctx.sampleRate * 2.4, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = .35; verb.connect(wet); wet.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = .16; musicBus.connect(master); musicBus.connect(verb);
    sfxBus = ctx.createGain(); sfxBus.gain.value = .5; sfxBus.connect(master); sfxBus.connect(verb);
    return ctx;
  }
  function tone(bus, f, t, dur, type, vol, attack) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (attack || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .05);
    return o;
  }
  function bell(bus, m, t, vol) { // tiếng hộp nhạc
    const f = mtof(m);
    tone(bus, f, t, 1.6, 'sine', vol);
    tone(bus, f * 2, t, .7, 'sine', vol * .35);
    tone(bus, f * 3.01, t, .35, 'triangle', vol * .12);
  }
  function pad(m, t, dur) {
    const f = mtof(m), o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 900;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .8); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(lp); lp.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + .1);
  }
  function schedule() {
    if (!ctx) return;
    if (nextT < ctx.currentTime - .2) nextT = ctx.currentTime + .05; // vừa quay lại từ nền: không dồn nốt
    while (nextT < ctx.currentTime + .4) {
      const bar = Math.floor(step / 8) % 4, beat = step % 8;
      if (beat === 0) CH[bar].forEach(m => pad(m - 12, nextT, SPB * 8));
      if (beat === 0 || beat === 4) bell(musicBus, CH[bar][0] - 12, nextT, .12);
      const mel = MEL[bar][beat];
      if (mel && (beat % 2 === 0 || Math.random() < .55)) bell(musicBus, mel, nextT + (Math.random() * .012), .16);
      if (Math.random() < .08) bell(musicBus, mel + 12, nextT + SPB / 2, .05);
      nextT += SPB; step++;
    }
  }
  function startMusic() {
    if (!init() || timer) return;
    if (ctx.state === 'suspended') ctx.resume();
    nextT = ctx.currentTime + .1; timer = setInterval(schedule, 120);
  }
  function noise(dur) {
    const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b; return s;
  }
  const SFX = {
    water() { // tiếng nước chảy + giọt nước
      const t = ctx.currentTime, n = noise(1), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = .8;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t + .08); g.gain.linearRampToValueAtTime(.12, t + .5); g.gain.linearRampToValueAtTime(0, t + .95);
      n.connect(bp); bp.connect(g); g.connect(sfxBus); n.start(t);
      [0.15, .32, .48, .66, .8].forEach((d, i) => { const o = ctx.createOscillator(), gg = ctx.createGain(), f0 = 900 + Math.random() * 700; o.frequency.setValueAtTime(f0, t + d); o.frequency.exponentialRampToValueAtTime(f0 * 2.2, t + d + .06); gg.gain.setValueAtTime(.12, t + d); gg.gain.exponentialRampToValueAtTime(.001, t + d + .09); o.connect(gg); gg.connect(sfxBus); o.start(t + d); o.stop(t + d + .1); });
    },
    fert() { // rắc lấp lánh
      const t = ctx.currentTime;
      [84, 88, 91, 96, 100, 103].forEach((m, i) => bell(sfxBus, m, t + i * .06, .1));
      const n = noise(.5), hp = ctx.createBiquadFilter(), g = ctx.createGain(); hp.type = 'highpass'; hp.frequency.value = 6000;
      g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .45); n.connect(hp); hp.connect(g); g.connect(sfxBus); n.start(t);
    },
    bug() { // vụt vợt + bụp
      const t = ctx.currentTime, n = noise(.3), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = 'bandpass'; bp.frequency.setValueAtTime(600, t); bp.frequency.exponentialRampToValueAtTime(3000, t + .2); bp.Q.value = 2;
      g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); n.connect(bp); bp.connect(g); g.connect(sfxBus); n.start(t);
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.frequency.setValueAtTime(520, t + .22); o.frequency.exponentialRampToValueAtTime(180, t + .34);
      gg.gain.setValueAtTime(.22, t + .22); gg.gain.exponentialRampToValueAtTime(.001, t + .36); o.connect(gg); gg.connect(sfxBus); o.start(t + .22); o.stop(t + .4);
      bell(sfxBus, 88, t + .38, .07);
    },
    coin() { const t = ctx.currentTime; bell(sfxBus, 88, t, .14); bell(sfxBus, 95, t + .08, .14); },
    buy() { const t = ctx.currentTime; [76, 81, 85, 88, 93].forEach((m, i) => bell(sfxBus, m, t + i * .07, .14)); },
    up() { const t = ctx.currentTime; [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => bell(sfxBus, m, t + i * .09, .16)); [60, 64, 67, 72].forEach(m => tone(sfxBus, mtof(m), t + .55, 1.4, 'triangle', .05, .05)); },
    click() { const t = ctx.currentTime; tone(sfxBus, 1400, t, .06, 'sine', .07); },
    pop() { const t = ctx.currentTime; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(380, t); o.frequency.exponentialRampToValueAtTime(900, t + .08); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + .14); },
    sparkle() { const t = ctx.currentTime; bell(sfxBus, 96 + Math.floor(Math.random() * 5), t, .05); },
  };
  function play(name) { if (!on) return; if (!init()) return; if (ctx.state === 'suspended') ctx.resume(); try { SFX[name] && SFX[name](); } catch (e) {} }
  function setOn(v) {
    on = v; try { localStorage.setItem('vs_sound', v ? '1' : '0'); } catch (e) {}
    if (v) { startMusic(); master && master.gain.setTargetAtTime(1, ctx.currentTime, .2); }
    else if (master) master.gain.setTargetAtTime(0, ctx.currentTime, .15);
  }
  // nhạc chỉ được phép chạy sau lần chạm đầu tiên của người dùng
  const kick = () => { if (on) startMusic(); window.removeEventListener('pointerdown', kick); window.removeEventListener('keydown', kick); };
  window.addEventListener('pointerdown', kick); window.addEventListener('keydown', kick);
  // Safari iOS: thoát app rồi quay lại thì AudioContext bị 'suspended'/'interrupted' → bật lại, nếu trình duyệt chặn thì chờ lần chạm kế tiếp
  let waitTap = false;
  function revive() {
    if (!ctx || !on || document.hidden) return;
    if (ctx.state !== 'running') ctx.resume().then(() => { if (ctx.state !== 'running') armTap(); }).catch(armTap);
    if (!timer) startMusic();
  }
  function armTap() { if (waitTap) return; waitTap = true; const f = () => { waitTap = false; window.removeEventListener('pointerdown', f, true); window.removeEventListener('touchend', f, true); if (ctx && on) ctx.resume(); }; window.addEventListener('pointerdown', f, true); window.addEventListener('touchend', f, true); }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else setTimeout(revive, 60); });
  window.addEventListener('pageshow', () => setTimeout(revive, 60));
  window.addEventListener('focus', () => setTimeout(revive, 60));
  setInterval(() => { if (ctx && on && !document.hidden && ctx.state !== 'running') revive(); }, 3000);
  // giọng nói (file mp3): phát qua Web Audio, nhạc nền nhỏ lại trong lúc nói
  const VO = {};
  async function say(url) {
    if (!on || !init()) return;
    if (ctx.state !== 'running') { try { await ctx.resume(); } catch (e) {} }
    try {
      if (!VO[url]) VO[url] = fetch(url).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)));
      const buf = await VO[url]; if (say.src) { try { say.src.stop(); } catch (e) {} }
      const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 1.1; s.buffer = buf; s.connect(g); g.connect(master); s.start(); say.src = s;
      const t = ctx.currentTime; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setTargetAtTime(.04, t, .15); musicBus.gain.setTargetAtTime(.16, t + buf.duration, .4);
    } catch (e) {}
  }
  window.SOUND = { play, setOn, say, isOn: () => on };
})();
