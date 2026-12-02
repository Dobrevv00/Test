// Хайдути - звук: синтезирани ефекти и народна музика (кавал, гайда, тъпан) с WebAudio
'use strict';
(function () {
  const H = window.H;
  const A = (H.Audio = { ctx: null, cur: null, seq: null, duck: 1 });
  const MAN = window.HAIDUTI_ASSETS || {};
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  H.initAudio = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = (A.ctx = new AC());
    A.master = c.createGain(); A.master.connect(c.destination);
    A.music = c.createGain(); A.music.connect(A.master);
    A.fx = c.createGain(); A.fx.connect(A.master);
    // лек ехо-ефект за кавала
    A.echo = c.createDelay(1); A.echo.delayTime.value = 0.23;
    A.echoG = c.createGain(); A.echoG.gain.value = 0.22;
    A.echo.connect(A.echoG); A.echoG.connect(A.echo); A.echoG.connect(A.music);
    // шум за ефектите
    const len = c.sampleRate;
    A.noise = c.createBuffer(1, len, c.sampleRate);
    const d = A.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    H.applyVolumes();
    if (A.want) { const w = A.want; A.want = null; H.playMusic(w); }
  };
  H.applyVolumes = function () {
    if (!A.ctx) return;
    const s = H.settings;
    const t = A.ctx.currentTime;
    A.master.gain.setTargetAtTime(s.sound ? 1 : 0, t, 0.02);
    A.music.gain.setTargetAtTime((s.music / 10) * 0.42 * A.duck, t, 0.05);
    A.fx.gain.setTargetAtTime((s.sfx / 10) * 0.7, t, 0.02);
    if (A.el) A.el.volume = s.sound ? (s.music / 10) * 0.8 * A.duck : 0;
  };
  // плавен преход към друга мелодия: старата затихва, новата се усилва (sec = цялото времетраене)
  H.fadeToMusic = function (name, sec) {
    if (!A.ctx || A.cur === name || !H.settings.sound || A.el) { H.playMusic(name); return; }
    const c = A.ctx, g = A.music.gain, t = c.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + sec / 2);
    setTimeout(() => {
      H.playMusic(name);
      const t2 = c.currentTime, full = (H.settings.music / 10) * 0.42 * A.duck;
      g.cancelScheduledValues(t2); g.setValueAtTime(0.0001, t2); g.linearRampToValueAtTime(full, t2 + sec / 2);
    }, sec * 500);
  };
  H.musicDuck = function (on) { A.duck = on ? 0.35 : 1; H.applyVolumes(); };

  // ---------- примитиви ----------
  function env(g, t, a, peak, dec, sus, rel, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(sus * peak, t + a, dec);
    g.gain.setTargetAtTime(0.0001, t + dur, rel);
  }
  function tone(o) {
    const c = A.ctx, t = o.t || c.currentTime, osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.slide || o.dur));
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = o.vibAmt || 6; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + o.dur + 0.3); }
    env(g, t, o.a || 0.005, o.v || 0.3, o.d || 0.08, o.s === undefined ? 0.5 : o.s, o.r || 0.05, o.dur);
    let node = osc;
    if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); node = f; }
    node.connect(g); g.connect(o.dest || A.fx);
    if (o.echo) g.connect(A.echo);
    osc.start(t); osc.stop(t + o.dur + (o.r || 0.05) * 6 + 0.05);
  }
  function noise(o) {
    const c = A.ctx, t = o.t || c.currentTime, src = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    src.buffer = A.noise; src.loop = true;
    f.type = o.ft || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.dur); f.Q.value = o.q || 1;
    env(g, t, o.a || 0.002, o.v || 0.3, o.d || 0.05, o.s || 0, o.r || 0.03, o.dur);
    src.connect(f); f.connect(g); g.connect(o.dest || A.fx);
    src.start(t, Math.random()); src.stop(t + o.dur + 0.3);
  }

  // вик на човек: назъбена вълна през формантите на гласна, гласът пада надолу и леко трепери
  const VOWELS = {
    a: [[780, 7, 1], [1240, 9, 0.55], [2600, 12, 0.22]],
    o: [[520, 7, 1], [880, 9, 0.5], [2500, 12, 0.18]],
    y: [[620, 7, 1], [1320, 9, 0.45], [2450, 12, 0.18]],
  };
  function voice(o) {
    const c = A.ctx, t = o.t || c.currentTime, dur = o.dur || 0.26, v = o.v || 0.3;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(o.f, t);
    osc.frequency.exponentialRampToValueAtTime(o.to || o.f * 0.7, t + dur);
    const lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 22; lg.gain.value = o.f * 0.035; lfo.connect(lg); lg.connect(osc.frequency);
    env(g, t, 0.012, v, 0.07, 0.55, 0.06, dur);
    for (const [ff, q, k] of VOWELS[o.vowel] || VOWELS.a) {
      const bp = c.createBiquadFilter(), kg = c.createGain();
      bp.type = 'bandpass'; bp.frequency.setValueAtTime(ff, t); bp.Q.value = q; kg.gain.value = k * 2.2;
      osc.connect(bp); bp.connect(kg); kg.connect(g);
    }
    g.connect(o.dest || A.fx);
    osc.start(t); lfo.start(t); osc.stop(t + dur + 0.4); lfo.stop(t + dur + 0.4);
    // дъх в началото на вика
    noise({ t, f: 1800, q: 0.8, dur: 0.05, v: v * 0.35 });
  }

  // камбана: нехармонични обертонове с дълго затихване
  function bellTone(t, v, dest) {
    [[294, 1], [588 * 1.19, 0.45], [294 * 2.98, 0.3], [294 * 4.1, 0.18]].forEach(([f, k]) => tone({ f, t, dur: 0.05, type: 'sine', v: v * k, a: 0.003, d: 1.2, s: 0.0001, r: 1.6, dest }));
    noise({ t, f: 2500, q: 2, dur: 0.03, v: v * 0.4, dest });
  }
  // ---------- ефекти ----------
  const FX = {
    jump: () => tone({ f: 260, to: 520, dur: 0.11, type: 'square', v: 0.12, lp: 2200, s: 0.4 }),
    land: (o) => noise({ f: 300, ft: 'lowpass', dur: 0.06, v: 0.25 * ((o && o.v) || 0.6) }),
    step: () => noise({ f: 900, ft: 'bandpass', q: 2, dur: 0.025, v: 0.05 }),
    collect: () => { tone({ f: 880, dur: 0.06, type: 'triangle', v: 0.22 }); tone({ f: 1320, dur: 0.12, type: 'triangle', v: 0.2, t: A.ctx.currentTime + 0.06 }); },
    heart: () => { [523, 659, 784, 1046].forEach((f, i) => tone({ f, dur: 0.08, type: 'triangle', v: 0.2, t: A.ctx.currentTime + i * 0.06 })); },
    // жълтица: кратък звън в два тона
    coin: () => { const t = A.ctx.currentTime; tone({ f: 1319, dur: 0.05, type: 'square', v: 0.07, lp: 4000, t }); tone({ f: 1976, dur: 0.12, type: 'triangle', v: 0.13, t: t + 0.05 }); },
    whistle: () => {
      // хайдушко изсвирване: нагоре, после спускане
      const t = A.ctx.currentTime;
      tone({ f: 1250, to: 2350, slide: 0.16, dur: 0.22, type: 'sine', v: 0.22, a: 0.02, vib: 7, vibAmt: 25, t });
      tone({ f: 2350, to: 1500, slide: 0.32, dur: 0.38, type: 'sine', v: 0.2, a: 0.01, vib: 6, vibAmt: 30, t: t + 0.24 });
      noise({ f: 2400, q: 3, dur: 0.6, v: 0.04, t });
    },
    hurt: () => { tone({ f: 330, to: 110, dur: 0.25, type: 'square', v: 0.18, lp: 1500 }); noise({ f: 600, dur: 0.12, v: 0.15 }); },
    alert: () => { const t = A.ctx.currentTime; tone({ f: 740, dur: 0.07, type: 'square', v: 0.16, lp: 3000, t }); tone({ f: 988, dur: 0.16, type: 'square', v: 0.16, lp: 3000, t: t + 0.08 }); },
    hear: () => { const t = A.ctx.currentTime; tone({ f: 523, dur: 0.08, type: 'triangle', v: 0.16, t }); tone({ f: 659, to: 600, dur: 0.18, type: 'triangle', v: 0.14, t: t + 0.1 }); },
    checkpoint: () => { noise({ f: 400, to: 2000, ft: 'bandpass', dur: 0.4, v: 0.18 }); [392, 523, 659].forEach((f, i) => tone({ f, dur: 0.2, type: 'triangle', v: 0.16, t: A.ctx.currentTime + 0.1 + i * 0.09, echo: true })); },
    lever: () => { noise({ f: 1800, q: 4, dur: 0.05, v: 0.3 }); tone({ f: 120, to: 70, dur: 0.15, type: 'square', v: 0.2, lp: 600, t: A.ctx.currentTime + 0.04 }); },
    door: () => { noise({ f: 500, to: 900, q: 6, dur: 0.35, v: 0.12 }); tone({ f: 90, dur: 0.12, type: 'square', v: 0.12, lp: 400, t: A.ctx.currentTime + 0.3 }); },
    gate: () => { noise({ f: 180, ft: 'lowpass', dur: 0.7, v: 0.3, s: 0.6 }); tone({ f: 60, to: 45, dur: 0.6, type: 'sawtooth', v: 0.12, lp: 300 }); },
    chain: () => noise({ f: 3000, q: 8, dur: 0.03, v: 0.06 }),
    splash: () => noise({ f: 1200, to: 300, dur: 0.35, v: 0.25 }),
    secret: () => { [587, 740, 880, 1175].forEach((f, i) => tone({ f, dur: 0.12, type: 'triangle', v: 0.16, t: A.ctx.currentTime + i * 0.08, echo: true })); },
    deny: () => tone({ f: 180, dur: 0.1, type: 'square', v: 0.1, lp: 900 }),
    // пушки
    gunshot: () => { const t = A.ctx.currentTime; noise({ f: 5200, ft: 'highpass', dur: 0.05, v: 0.45, t }); noise({ f: 900, ft: 'lowpass', dur: 0.35, v: 0.55, d: 0.12, t }); tone({ f: 110, to: 38, slide: 0.25, dur: 0.3, type: 'sine', v: 0.55, t }); noise({ f: 300, ft: 'lowpass', dur: 0.9, v: 0.12, s: 0.3, t: t + 0.05 }); },
    egunshot: () => { const t = A.ctx.currentTime; noise({ f: 3800, ft: 'highpass', dur: 0.04, v: 0.3, t }); noise({ f: 700, ft: 'lowpass', dur: 0.3, v: 0.4, t }); tone({ f: 90, to: 40, slide: 0.2, dur: 0.25, type: 'sine', v: 0.4, t }); },
    cock: () => { const t = A.ctx.currentTime; noise({ f: 3500, q: 6, dur: 0.02, v: 0.16, t }); noise({ f: 2400, q: 6, dur: 0.025, v: 0.14, t: t + 0.06 }); },
    reload: () => { const t = A.ctx.currentTime; noise({ f: 1800, q: 4, dur: 0.04, v: 0.14, t }); noise({ f: 2600, q: 5, dur: 0.03, v: 0.14, t: t + 0.12 }); tone({ f: 900, dur: 0.03, type: 'square', v: 0.04, lp: 2500, t: t + 0.12 }); },
    dryfire: () => noise({ f: 2800, q: 7, dur: 0.03, v: 0.18 }),
    ammo: () => { const t = A.ctx.currentTime; noise({ f: 1600, q: 1, dur: 0.08, v: 0.12, t }); noise({ f: 3000, q: 5, dur: 0.03, v: 0.12, t: t + 0.08 }); },
    // бой
    saberSwing: () => { noise({ f: 2200, to: 5200, ft: 'bandpass', q: 2.5, dur: 0.14, v: 0.17 }); tone({ f: 3200, to: 2400, dur: 0.06, type: 'sine', v: 0.03 }); },
    saberHit: () => { noise({ f: 1400, ft: 'bandpass', q: 1.2, dur: 0.09, v: 0.32 }); tone({ f: 170, to: 80, slide: 0.08, dur: 0.1, type: 'sine', v: 0.35 }); tone({ f: 2900, dur: 0.05, type: 'triangle', v: 0.06 }); },
    swing: () => noise({ f: 900, to: 2400, ft: 'bandpass', q: 1.5, dur: 0.12, v: 0.16 }),
    punch: () => { tone({ f: 150, to: 60, slide: 0.1, dur: 0.12, type: 'sine', v: 0.45 }); noise({ f: 700, ft: 'lowpass', dur: 0.08, v: 0.3 }); },
    throw: () => noise({ f: 1500, to: 600, ft: 'bandpass', q: 2, dur: 0.18, v: 0.14 }),
    clack: () => { noise({ f: 2800, q: 6, dur: 0.04, v: 0.25 }); tone({ f: 1200, dur: 0.03, type: 'square', v: 0.06, lp: 3000 }); },
    pickStone: () => { const t = A.ctx.currentTime; noise({ f: 2600, q: 5, dur: 0.03, v: 0.18, t }); noise({ f: 2200, q: 5, dur: 0.03, v: 0.15, t: t + 0.07 }); },
    enemyHurt: () => { tone({ f: 210, to: 140, dur: 0.14, type: 'square', v: 0.12, lp: 1200 }); noise({ f: 500, dur: 0.06, v: 0.12 }); },
    enemyDown: () => { const t = A.ctx.currentTime; tone({ f: 260, to: 90, slide: 0.35, dur: 0.4, type: 'square', v: 0.12, lp: 1000, t }); noise({ f: 250, ft: 'lowpass', dur: 0.15, v: 0.35, t: t + 0.35 }); },
    bell: (o) => bellTone(A.ctx.currentTime, o && o.soft ? 0.12 : 0.34, A.fx),
    crack: () => { const t = A.ctx.currentTime; noise({ f: 3200, q: 8, dur: 0.04, v: 0.14, t }); noise({ f: 2600, q: 8, dur: 0.04, v: 0.12, t: t + 0.09 }); },
    shatter: () => { noise({ f: 4200, ft: 'highpass', dur: 0.22, v: 0.22 }); [2100, 2700, 3300].forEach((f, i) => tone({ f, dur: 0.06, type: 'triangle', v: 0.06, t: A.ctx.currentTime + i * 0.03 })); },
    roar: () => { tone({ f: 120, to: 78, slide: 0.6, dur: 0.6, type: 'sawtooth', v: 0.22, lp: 700 }); noise({ f: 400, ft: 'lowpass', dur: 0.5, v: 0.18, s: 0.5 }); },
    crash: () => { noise({ f: 320, ft: 'lowpass', dur: 0.45, v: 0.5 }); tone({ f: 90, to: 40, slide: 0.3, dur: 0.35, type: 'sine', v: 0.5 }); },
    quake: () => { tone({ f: 62, to: 34, slide: 0.8, dur: 0.8, type: 'sine', v: 0.5 }); noise({ f: 220, ft: 'lowpass', dur: 0.8, v: 0.35, s: 0.5 }); },
    bossHit: () => { tone({ f: 130, to: 60, slide: 0.12, dur: 0.14, type: 'sine', v: 0.5 }); noise({ f: 600, ft: 'lowpass', dur: 0.1, v: 0.3 }); tone({ f: 240, dur: 0.05, type: 'square', v: 0.07, lp: 1500 }); },
    block: () => { tone({ f: 1800, dur: 0.08, type: 'square', v: 0.08, lp: 5000 }); tone({ f: 2650, dur: 0.12, type: 'triangle', v: 0.1 }); },
    // босовете: оръдие, взрив, фитил, срутване, пъшкане
    cannon: () => { const t = A.ctx.currentTime; noise({ f: 2600, ft: 'highpass', dur: 0.06, v: 0.4, t }); noise({ f: 600, ft: 'lowpass', dur: 0.9, v: 0.65, d: 0.3, s: 0.2, t }); tone({ f: 72, to: 28, slide: 0.6, dur: 0.6, type: 'sine', v: 0.75, t }); noise({ f: 220, ft: 'lowpass', dur: 1.4, v: 0.18, s: 0.4, t: t + 0.1 }); },
    boom: () => { const t = A.ctx.currentTime; noise({ f: 1100, to: 180, ft: 'lowpass', dur: 0.75, v: 0.6, d: 0.25, s: 0.3, t }); tone({ f: 95, to: 32, slide: 0.5, dur: 0.5, type: 'sine', v: 0.6, t }); noise({ f: 3200, q: 2, dur: 0.12, v: 0.12, t: t + 0.05 }); },
    fuse: () => noise({ f: 4200, q: 3, dur: 0.35, v: 0.07, s: 0.6 }),
    rumble: () => { const t = A.ctx.currentTime; noise({ f: 180, ft: 'lowpass', dur: 1.1, v: 0.32, s: 0.6, t }); tone({ f: 48, to: 40, dur: 0.9, type: 'sine', v: 0.3, t }); },
    wind: (o) => noise({ f: 420, to: 1300, ft: 'bandpass', q: 0.7, dur: o && o.soft ? 0.7 : 1.5, v: o && o.soft ? 0.07 : 0.18, a: 0.35, s: 0.7, r: 0.5 }),
    // вик при удар: p = височина на гласа (башибозук ~165, страж ~140, бос ~110, Стоян ~200); long = поваляне
    cry: (o) => {
      o = o || {};
      const p = (o.p || 165) * (0.92 + Math.random() * 0.16), vw = 'aoy'[Math.floor(Math.random() * 3)];
      if (o.thud) noise({ f: 260, ft: 'lowpass', dur: 0.08, v: 0.32 });
      voice({ f: p * (o.long ? 1.35 : 1.25), to: p * (o.long ? 0.55 : 0.78), dur: o.long ? 0.62 : 0.22, v: o.long ? 0.34 : 0.3, vowel: o.long ? 'a' : vw });
    },
    // скърцане на хлабава дъска
    creak: () => { tone({ f: 170 + Math.random() * 40, to: 120, dur: 0.22, type: 'sawtooth', v: 0.05, lp: 800, vib: 28, vibAmt: 18 }); noise({ f: 900, q: 4, dur: 0.12, v: 0.05 }); },
    grunt: () => tone({ f: 120, to: 78, slide: 0.2, dur: 0.22, type: 'sawtooth', v: 0.14, lp: 600 }),
    slash: () => noise({ f: 3200, to: 1200, ft: 'bandpass', q: 3, dur: 0.16, v: 0.16 }),
    thrust: () => { noise({ f: 1400, to: 3000, ft: 'bandpass', q: 3, dur: 0.12, v: 0.15 }); tone({ f: 300, dur: 0.05, type: 'square', v: 0.05, lp: 1500 }); },
    select: () => tone({ f: 660, dur: 0.04, type: 'triangle', v: 0.14 }),
    move: () => tone({ f: 440, dur: 0.03, type: 'triangle', v: 0.08 }),
    blip: (o) => tone({ f: o && o.who === 'sultan' ? 140 : o && o.who === 'rada' ? 520 : 300, dur: 0.03, type: 'square', v: 0.05, lp: 1800 }),
    clear: () => { [587, 740, 880, 1175, 880, 1175].forEach((f, i) => tone({ f, dur: 0.14, type: 'triangle', v: 0.18, t: A.ctx.currentTime + i * 0.1, echo: true })); },
    lose: () => { [440, 415, 392, 330].forEach((f, i) => tone({ f, dur: 0.22, type: 'triangle', v: 0.18, t: A.ctx.currentTime + i * 0.2 })); },
  };
  const elCache = {};
  H.sfx = function (name, o) {
    if (!A.ctx || !H.settings.sound) return;
    if (MAN.sfx && MAN.sfx[name]) {
      const src = MAN.sfx[name];
      const a = (elCache[name] = elCache[name] || new Audio(src)).cloneNode();
      a.volume = (H.settings.sfx / 10) * 0.8; a.play().catch(() => {});
      return;
    }
    const f = FX[name];
    if (f) try { f(o); } catch (e) { /* звукът не е критичен */ }
  };

  // ---------- музика ----------
  // n: [midi, осмини]; 0 = пауза
  const TRACKS = {
    menu: { e: 0.3, drone: [50, 57], mel: [[74, 4], [72, 2], [69, 2], [67, 2], [69, 2], [62, 4], [65, 2], [67, 2], [69, 3], [67, 1], [65, 2], [64, 2], [62, 6], [0, 2],
      [69, 2], [72, 2], [74, 4], [76, 2], [74, 2], [72, 3], [69, 1], [67, 2], [65, 2], [64, 2], [65, 1], [64, 1], [62, 8]], drums: null, bar: 8 },
    village: { e: 0.15, drone: [50], bar: 7, groups: [0, 2, 4],
      mel: [[69, 2], [74, 2], [78, 3], [76, 2], [78, 2], [79, 3], [78, 2], [76, 2], [74, 3], [76, 1], [78, 1], [76, 2], [72, 3],
        [69, 2], [74, 2], [78, 3], [81, 2], [79, 2], [78, 3], [79, 1], [78, 1], [76, 2], [72, 3], [74, 2], [69, 2], [74, 3],
        [81, 2], [81, 2], [83, 3], [81, 2], [79, 2], [78, 3], [79, 2], [78, 2], [76, 3], [78, 1], [76, 1], [74, 2], [76, 3],
        [81, 2], [81, 2], [83, 3], [84, 2], [83, 2], [81, 3], [79, 1], [78, 1], [76, 2], [72, 3], [74, 4], [0, 3]],
      bass: [50, 55, 50, 48, 50, 55, 48, 50, 50, 50, 55, 50, 50, 48, 48, 50],
      drums: { kick: [0, 4], tek: [2, 5, 6] } },
    forest: { e: 0.27, drone: [45, 52], bar: 4,
      mel: [[76, 4], [74, 2], [72, 2], [71, 4], [69, 4], [72, 2], [74, 2], [76, 3], [74, 1], [72, 2], [71, 2], [69, 4],
        [81, 4], [79, 2], [78, 2], [76, 4], [74, 2], [76, 2], [72, 2], [71, 2], [69, 2], [71, 2], [67, 2], [71, 2], [69, 4]],
      bass: [45, 45, 43, 45, 45, 43, 45, 45, 45, 43, 45, 50, 45, 43, 43, 45], drums: { kick: [0], tek: [] }, soft: true },
    fortress: { e: 0.135, drone: [50], bar: 9, groups: [0, 2, 4, 6],
      mel: [[62, 2], [63, 2], [66, 2], [67, 3], [69, 2], [67, 2], [66, 2], [63, 3], [62, 2], [66, 2], [69, 2], [70, 3], [69, 2], [67, 2], [66, 2], [62, 3],
        [69, 2], [70, 2], [72, 2], [74, 3], [72, 2], [70, 2], [69, 2], [67, 3], [66, 2], [67, 2], [69, 2], [70, 1], [69, 2], [67, 2], [66, 2], [63, 2], [62, 3]],
      bass: [50, 50, 50, 50, 55, 55, 50, 50], drums: { kick: [0, 6], tek: [2, 4, 7, 8] } },
    boss: { e: 0.112, drone: [50, 57], bar: 9, groups: [0, 2, 4, 6], ref: 'fortress', drums: { kick: [0, 4, 6], tek: [2, 3, 7, 8] } },
    mountain: { e: 0.26, drone: [52, 59], bar: 4, soft: true,
      mel: [[76, 4], [74, 2], [71, 2], [72, 4], [71, 2], [69, 2], [67, 4], [69, 2], [71, 2], [64, 6], [0, 2],
        [71, 2], [74, 2], [76, 4], [79, 2], [78, 2], [76, 4], [74, 2], [72, 2], [71, 2], [69, 2], [71, 8]],
      bass: [52, 52, 48, 50, 52, 48, 50, 52], drums: { kick: [0], tek: [] } },
    monastery: { e: 0.34, drone: [50, 57], bar: 4, soft: true, bell: true,
      mel: [[62, 4], [64, 2], [65, 2], [67, 4], [65, 2], [64, 2], [62, 6], [0, 2], [69, 4], [67, 2], [65, 2], [67, 4], [64, 4], [62, 8]],
      bass: [50, 50, 48, 50], drums: null },
    camp: { e: 0.13, drone: [45], bar: 9, groups: [0, 2, 4, 6],
      mel: [[69, 2], [70, 2], [73, 2], [74, 3], [76, 2], [74, 2], [73, 2], [70, 3], [69, 2], [73, 2], [76, 2], [77, 3], [76, 2], [74, 2], [73, 2], [69, 3],
        [76, 2], [77, 2], [79, 2], [81, 3], [79, 2], [77, 2], [76, 2], [74, 3], [73, 2], [74, 2], [76, 2], [77, 1], [76, 2], [74, 2], [73, 2], [70, 2], [69, 3]],
      bass: [45, 45, 45, 45, 50, 50, 45, 45], drums: { kick: [0, 6], tek: [2, 4, 7, 8] } },
    victory: { e: 0.14, drone: [50, 57], bar: 7, groups: [0, 2, 4],
      mel: [[74, 2], [78, 2], [81, 3], [81, 2], [83, 2], [81, 3], [79, 2], [78, 2], [76, 3], [74, 2], [76, 2], [78, 3],
        [79, 2], [78, 2], [76, 3], [74, 2], [76, 2], [78, 3], [76, 1], [74, 1], [73, 2], [71, 3], [74, 7]],
      bass: [50, 50, 55, 50, 55, 50, 45, 50], drums: { kick: [0, 4], tek: [2, 3, 5, 6] } },
  };
  function build(name) {
    let T = TRACKS[name];
    if (T.ref) T = Object.assign({}, TRACKS[T.ref], T);
    const ev = [];
    let at = 0;
    for (const [m, d] of T.mel) { if (m) ev.push({ at, d, k: 'mel', m }); at += d; }
    const L = Math.ceil(at / T.bar) * T.bar;
    const bars = L / T.bar;
    for (let b = 0; b < bars; b++) {
      const root = T.bass ? T.bass[b % T.bass.length] : T.drone[0];
      if (T.bass) for (const gs of T.groups || [0]) ev.push({ at: b * T.bar + gs, d: 1, k: 'bass', m: root - 12 + (gs === (T.groups || [0])[(T.groups || [0]).length - 1] ? 7 : 0) });
      if (T.drums) { for (const k of T.drums.kick) ev.push({ at: b * T.bar + k, k: 'kick' }); for (const k of T.drums.tek) ev.push({ at: b * T.bar + k, k: 'tek' }); }
    }
    if (T.bell) ev.push({ at: 0, k: 'bell' });
    ev.sort((a, b) => a.at - b.at);
    return { T, ev, L };
  }
  function play(e, t, T) {
    const dur = (e.d || 1) * T.e;
    if (e.k === 'mel') {
      const f = mtof(e.m);
      tone({ f, t, dur: dur * 0.92, type: 'triangle', v: T.soft ? 0.16 : 0.2, a: 0.03, d: 0.2, s: 0.75, r: 0.06, vib: 5.5, vibAmt: f * 0.008, dest: A.music, echo: true, lp: 3200 });
      tone({ f: f * 2, t, dur: dur * 0.9, type: 'sine', v: 0.04, a: 0.04, s: 0.6, dest: A.music });
      noise({ t, f: f * 2, q: 4, dur: dur * 0.6, v: 0.025, s: 0.4, dest: A.music });
      if (dur > T.e * 1.5 && !T.soft) tone({ f: f * Math.pow(2, 2 / 12), t, dur: 0.035, type: 'triangle', v: 0.12, dest: A.music });
    } else if (e.k === 'bass') {
      tone({ f: mtof(e.m), t, dur: 0.18, type: 'sawtooth', v: T.soft ? 0.06 : 0.1, a: 0.003, d: 0.06, s: 0.2, lp: 900, dest: A.music });
    } else if (e.k === 'kick') {
      tone({ f: 130, to: 42, slide: 0.12, t, dur: 0.16, type: 'sine', v: T.soft ? 0.25 : 0.45, a: 0.002, s: 0.1, dest: A.music });
      noise({ t, f: 200, ft: 'lowpass', dur: 0.05, v: 0.12, dest: A.music });
    } else if (e.k === 'tek') {
      noise({ t, f: 3500, ft: 'highpass', dur: 0.035, v: 0.09, dest: A.music });
    } else if (e.k === 'bell') {
      bellTone(t, 0.1, A.music);
    }
  }
  function droneStart(T) {
    const c = A.ctx, g = c.createGain(), f = c.createBiquadFilter(), oscs = [];
    f.type = 'lowpass'; f.frequency.value = T.soft ? 500 : 750;
    g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.linearRampToValueAtTime(T.soft ? 0.05 : 0.07, c.currentTime + 1.2);
    for (const m of T.drone) for (const det of [-4, 4]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m - 12); o.detune.value = det; o.connect(f); o.start(); oscs.push(o); }
    f.connect(g); g.connect(A.music);
    return { g, oscs };
  }
  function stopSeq() {
    if (A.seq) {
      clearInterval(A.seq.iv);
      const d = A.seq.drone, c = A.ctx;
      if (d) { d.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.3); setTimeout(() => d.oscs.forEach((o) => { try { o.stop(); } catch (e) { /* вече спрян */ } }), 1500); }
      A.seq = null;
    }
    if (A.el) { A.el.pause(); A.el = null; }
  }
  H.playMusic = function (name) {
    if (!A.ctx) { A.want = name; return; }
    if (A.cur === name) return;
    A.cur = name;
    stopSeq();
    if (!name) return;
    if (MAN.music && MAN.music[name]) {
      A.el = new Audio(MAN.music[name]); A.el.loop = true; H.applyVolumes(); A.el.play().catch(() => {});
      return;
    }
    const B = build(name), c = A.ctx;
    const s = (A.seq = { B, i: 0, start: c.currentTime + 0.15, drone: droneStart(B.T) });
    s.iv = setInterval(() => {
      const now = c.currentTime;
      while (true) {
        if (s.i >= B.ev.length) { s.i = 0; s.start += B.L * B.T.e; }
        const e = B.ev[s.i], t = s.start + e.at * B.T.e;
        if (t > now + 0.25) break;
        if (t > now - 0.05) play(e, t, B.T);
        s.i++;
      }
    }, 60);
  };
  H.stopMusic = () => { A.cur = null; stopSeq(); };
})();
