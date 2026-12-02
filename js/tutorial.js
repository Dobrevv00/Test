// Хайдути - туториял: осем страници с жива сценка вляво и обяснения вдясно (контроли и механики).
// На телефон вместо клавишите се показват сензорните бутони. Зарежда се след ui.js, преди main.js.
'use strict';
(function () {
  const H = window.H, R = Math.round;
  const CREAM = '#f6ecd2', INK = '#2a1a10', GOLD = '#e8b84a';
  const SW = 300, SH = 170, GY = 140; // сцената (в пиксели на света, рисува се двойно по-голяма); GY = земята
  let cv = null, sc = null;

  // ---------- помощници за сцената ----------
  const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
  const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const arc = (k, h) => -Math.sin(Math.PI * Math.max(0, Math.min(1, k))) * h;
  function sprite(name, anim, fi, dir, x, foot, alpha) {
    if (!H.S[name] && H.ensureSprite) H.ensureSprite(name);
    const S = H.S[name]; if (!S) return null;
    const fo = H.frameObj(S, anim, fi), ox = R(x - (dir > 0 ? 23 : 24)), oy = R(foot - 60);
    if (alpha !== undefined) sc.globalAlpha = alpha;
    sc.drawImage(dir > 0 ? fo.r : fo.l, ox, oy);
    if (fo.hand) {
      const hx = dir > 0 ? ox + fo.hand.x : ox + 47 - fo.hand.x, hy = oy + fo.hand.y;
      if (fo.hand.mode === 'rifle') H.drawRifleLine(sc, hx - dir * 12, hy + 2, hx + dir * 16, hy - 1);
      else if (name === 'stoyan') H.drawSaber(sc, hx, hy, fo.hand.mode, dir);
      else H.drawKilij(sc, hx, hy, fo.hand.mode, dir);
    }
    sc.globalAlpha = 1;
    return fo;
  }
  // повален противник: лежи на земята
  function fallen(name, dir, x, foot, alpha) {
    sc.save(); sc.globalAlpha = alpha === undefined ? 1 : alpha; sc.translate(R(x), R(foot));
    sc.rotate(dir > 0 ? -Math.PI / 2 : Math.PI / 2);
    sc.drawImage(H.frame(H.S[name], 'hurt', 0, dir), dir > 0 ? -13 : -35, -35);
    sc.restore();
  }
  const icon = (ic, x, y, z) => sc.drawImage(H.ICON[ic].c, R(x - (H.ICON[ic].w * (z || 1)) / 2), R(y - H.ICON[ic].h * (z || 1)), H.ICON[ic].w * (z || 1), H.ICON[ic].h * (z || 1));
  function hearts(n, max, x, y) { for (let i = 0; i < max; i++) { sc.fillStyle = '#1b1310'; sc.fillRect(R(x - max * 3 + i * 6), y, 5, 4); sc.fillStyle = i < n ? '#d42a2a' : '#5a3a3a'; sc.fillRect(R(x - max * 3 + i * 6) + 1, y + 1, 3, 2); } }
  function stars(x, y, t) { for (let i = 0; i < 3; i++) { const a = t * 8 + (i * Math.PI * 2) / 3; icon('star', x + Math.cos(a) * 8, y + Math.sin(a) * 3 + 2); } }
  function block(x0, x1, top, bottom) {
    for (let y = top; y < (bottom || GY); y++) for (let x = x0; x < x1; x++) { const row = (y - top) >> 3, bx = (x - x0 + (row & 1) * 6) % 12; sc.fillStyle = bx === 0 || (y - top) % 8 === 0 ? '#4a453e' : ((x >> 3) + row) % 3 ? '#8c867a' : '#a7a194'; sc.fillRect(x, y, 1, 1); }
    sc.fillStyle = '#24170f'; sc.fillRect(x0, top, x1 - x0, 1); sc.fillStyle = '#5f9a3e'; for (let x = x0; x < x1; x += 3) sc.fillRect(x, top - 1, 2, 1);
  }
  function awning(x0, x1, top) {
    for (const px of [x0 + 3, x1 - 6]) { sc.fillStyle = '#1b1310'; sc.fillRect(px - 1, top + 4, 5, GY - top - 4); sc.fillStyle = '#7a5232'; sc.fillRect(px, top + 4, 3, GY - top - 4); sc.fillStyle = '#9a6c44'; sc.fillRect(px, top + 4, 1, GY - top - 4); }
    for (const [px, d] of [[x0 + 6, 1], [x1 - 7, -1]]) for (let k = 0; k < 9; k++) { sc.fillStyle = '#5a3a22'; sc.fillRect(px + d * k, top + 5 + k, 2, 1); }
    sc.fillStyle = '#1b1310'; sc.fillRect(x0 - 1, top - 1, x1 - x0 + 2, 7);
    sc.fillStyle = '#7a4e2c'; sc.fillRect(x0, top, x1 - x0, 5); sc.fillStyle = '#c48a52'; sc.fillRect(x0, top, x1 - x0, 1); sc.fillStyle = '#a06a3a'; sc.fillRect(x0, top + 1, x1 - x0, 1);
    sc.fillStyle = '#4a2e1a'; for (let x = x0 + 9; x < x1; x += 11) sc.fillRect(x, top + 1, 1, 4);
  }
  function crate(x, top) { sc.fillStyle = '#1b1310'; sc.fillRect(x, top, 16, 16); sc.fillStyle = '#7a5232'; sc.fillRect(x + 1, top + 1, 14, 14); sc.fillStyle = '#5a3a22'; sc.fillRect(x + 1, top + 7, 14, 2); sc.fillRect(x + 7, top + 1, 2, 14); }
  function backdrop(t, night) {
    const g = sc.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, night ? '#1e2448' : '#5a78b0'); g.addColorStop(1, night ? '#4a3a5a' : '#f0c8a0');
    sc.fillStyle = g; sc.fillRect(0, 0, SW, SH);
    sc.fillStyle = night ? '#2e3458' : '#8a9cc4';
    for (const [x, h, w] of [[20, 60, 70], [110, 82, 90], [210, 66, 80], [290, 74, 70]]) { sc.beginPath(); sc.moveTo(x - w, GY - 20); sc.lineTo(x, GY - 20 - h); sc.lineTo(x + w, GY - 20); sc.fill(); }
    sc.fillStyle = night ? '#e8ecf4' : '#f4f6fa';
    for (const [x, h, w] of [[110, 82, 90], [290, 74, 70]]) { sc.beginPath(); sc.moveTo(x - w * 0.22, GY - 20 - h * 0.78); sc.lineTo(x, GY - 20 - h); sc.lineTo(x + w * 0.22, GY - 20 - h * 0.78); sc.fill(); }
    sc.fillStyle = night ? '#1e3a28' : '#3e6a34'; sc.fillRect(0, GY - 22, SW, 22);
    for (let x = 0; x < SW; x += 7) { sc.fillStyle = (x * 7) % 3 ? '#4f8a3a' : '#2f5a2a'; sc.fillRect(x, GY - 24 - ((x * 13) % 5), 6, 6); }
    // калдъръм
    for (let y = GY; y < SH; y++) for (let x = 0; x < SW; x++) { const row = (y - GY) >> 2, bx = (x + (row & 1) * 4) % 9; sc.fillStyle = y === GY ? '#24170f' : bx === 0 || (y - GY) % 4 === 0 ? '#4a453e' : ((x >> 3) + row) % 4 ? '#8f897d' : '#aaa498'; sc.fillRect(x, y, 1, 1); }
  }

  // ---------- сцените (t = секунди от началото на страницата) ----------
  const SCENES = [
    // 1. движение: тичане, нисък скок над сандъка, висок скок на навеса, ↓ + Space - през дъските долу
    (t) => {
      t %= 5.2; backdrop(t);
      crate(104, GY - 16); awning(196, 262, GY - 48);
      let x, foot = GY, anim = 'run';
      if (t < 1.6) { x = lerp(30, 160, t / 1.6); const hop = seg(t, 0.75, 1.15); foot = GY + arc(hop, 22); if (t > 0.75 && t < 1.15) anim = t < 0.95 ? 'jump' : 'fall'; }
      else if (t < 2.2) { const k = seg(t, 1.6, 2.2); x = lerp(160, 222, k); foot = lerp(GY, GY - 48, k) + arc(k, 26); anim = k < 0.55 ? 'jump' : 'fall'; }
      else if (t < 3.1) { x = 222; foot = GY - 48; anim = 'idle'; }
      else if (t < 3.5) { const k = seg(t, 3.1, 3.5); x = 222; foot = lerp(GY - 48, GY, k * k); anim = 'fall'; }
      else x = lerp(222, 330, seg(t, 3.5, 4.7));
      sprite('stoyan', anim, Math.floor(t * 12), 1, x, foot);
      // дъските трепват, когато Стоян минава през тях
      if (t > 3.1 && t < 3.3) { sc.fillStyle = '#e0a868'; for (let i = 0; i < 5; i++) sc.fillRect(208 + i * 7, GY - 49 - (i & 1), 3, 1); }
    },
    // 2. сабя: удар в гръб, разбойникът замахва (трепери), Стоян отстъпва и удря след замаха
    (t) => {
      t %= 5.4; backdrop(t);
      const sx = t < 1.5 ? lerp(40, 168, t / 1.5) : t < 2.6 ? 168 : t < 3.0 ? lerp(168, 140, seg(t, 2.6, 2.9)) : t < 3.3 ? lerp(140, 168, seg(t, 3.0, 3.25)) : 168;
      const sab = (t > 1.5 && t < 1.85) || (t > 3.3 && t < 3.65), sabK = t > 3.3 ? seg(t, 3.3, 3.65) : seg(t, 1.5, 1.85);
      sprite('stoyan', sab ? 'saber' : t < 1.5 || (t > 2.6 && t < 3.3) ? 'run' : 'idle', sab ? Math.min(2, Math.floor(sabK * 3)) : Math.floor(t * 12), 1, sx, GY);
      if (t > 3.65) { fallen('bashi', -1, 200, GY, Math.min(1, (5.4 - t) * 2)); icon('coin', 206, GY - 4); return; }
      const hurt = (t > 1.7 && t < 2.1) || (t > 3.45 && t < 3.65), wind = t > 2.4 && t < 2.75, swing = t > 2.75 && t < 3.0;
      const shake = wind && Math.floor(t * 30) % 2 ? 1 : 0, dir = t < 1.7 ? 1 : -1;
      sprite('bashi', hurt ? 'hurt' : wind || swing ? 'attack' : t < 1.7 ? 'idle' : 'alert', swing ? 1 : 0, dir, 200 + shake, GY);
      if (hurt) stars(200, GY - 46, t);
      hearts(t < 1.7 ? 4 : 2, 4, 200, GY - 54);
      if (t > 2.0 && t < 2.6) icon('emark', 200, GY - 56);
    },
    // 3. камък и шишане
    (t) => {
      t %= 5; backdrop(t);
      const thr = t > 0.3 && t < 0.75, sh = t > 2.2 && t < 2.7;
      sprite('stoyan', thr ? 'throw' : sh ? 'shoot' : 'idle', thr ? (t < 0.5 ? 0 : 1) : sh ? (t < 2.35 ? 0 : 1) : Math.floor(t * 4), 1, 50, GY);
      if (t > 0.5 && t < 1.15) { const k = seg(t, 0.5, 1.15); icon('stone', lerp(62, 226, k), lerp(GY - 30, GY - 24, k) + arc(k, 26) + 4); }
      if (t > 2.35 && t < 2.6) { const k = seg(t, 2.35, 2.6), bx = R(lerp(72, 226, k)); sc.fillStyle = 'rgba(255,230,160,0.4)'; sc.fillRect(bx - 12, GY - 33, 12, 1); sc.fillStyle = '#fff4c0'; sc.fillRect(bx - 3, GY - 33, 4, 1); }
      if (t > 2.3 && t < 2.42) { sc.fillStyle = '#fff6c8'; sc.fillRect(74, GY - 35, 4, 5); sc.fillStyle = '#ff8a2a'; sc.fillRect(78, GY - 33, 3, 1); }
      if (t > 2.6) { fallen('bashi', -1, 230, GY, Math.min(1, (5 - t) * 2)); return; }
      const hurt = (t > 1.15 && t < 1.6) || (t > 2.55 && t < 2.6);
      sprite('bashi', hurt ? 'hurt' : 'idle', Math.floor(t * 3), -1, 230, GY);
      if (t > 1.15 && t < 2.1) stars(230, GY - 46, t);
      hearts(t < 1.15 ? 4 : 3, 4, 230, GY - 54);
    },
    // 4. промъкване: патрул с конус, сигнал от зида, патрулът отива да провери, Стоян слиза зад него
    (t) => {
      t %= 6; backdrop(t, true);
      block(10, 62, GY - 48);
      let px = 190, pdir = 1, panim = 'walk';
      if (t < 1.6) { px = lerp(150, 230, t / 1.6); pdir = 1; }
      else if (t < 2.1) { px = 230; pdir = 1; panim = 'look'; }
      else if (t < 3.8) { px = lerp(230, 96, seg(t, 2.1, 3.8)); pdir = -1; }
      else { px = 96; pdir = -1; panim = 'look'; }
      // конусът на погледа
      sc.fillStyle = 'rgba(255,240,180,0.14)'; for (let i = 4; i < 90; i += 2) { const hh = R(3 + i * 0.14); sc.fillRect(R(px + pdir * i), GY - 31 - hh + 6, 2, hh * 2); }
      sprite('bashi', panim, Math.floor(t * 6), pdir, px, GY);
      if (t > 1.9 && t < 2.6) icon('ear', px, GY - 50); if (t > 3.8) icon('qmark', px, GY - 50);
      // Стоян: свири от зида, после скача долу зад патрула и се промъква надясно
      const whistle = t > 1.2 && t < 1.9, drop = seg(t, 3.9, 4.4);
      const sx = t < 3.9 ? 36 : lerp(36, 130, drop) + (t > 4.4 ? (t - 4.4) * 60 : 0), foot = t < 3.9 ? GY - 48 : t < 4.4 ? lerp(GY - 48, GY, drop) + arc(drop, 14) : GY;
      sprite('stoyan', whistle ? 'whistle' : t > 3.9 && t < 4.4 ? 'fall' : t > 4.4 ? 'run' : 'idle', Math.floor(t * 10), 1, Math.min(sx, 280), foot);
      if (whistle) for (let i = 0; i < 3; i++) { const k = ((t - 1.2) * 1.4 + i / 3) % 1; icon('note', 44 + k * 14 + i * 4, GY - 96 - k * 18); }
    },
    // 5. противниците: прицел (червена линия), изстрел, скок над куршума; втори скача на зида след Стоян
    (t) => {
      t %= 5.4; backdrop(t);
      block(170, 230, GY - 48);
      const aim = t > 0.2 && t < 1.0, jump = seg(t, 0.85, 1.35);
      sprite('bashi', aim ? 'aim' : 'idle', 0, -1, 270, GY);
      if (t > 0.55 && t < 1.0 && Math.floor(t * 16) % 2) { sc.fillStyle = 'rgba(255,90,60,0.75)'; for (let i = 20; i < 160; i += 6) sc.fillRect(270 - 18 - i, GY - 30, 2, 1); }
      if (t > 1.0 && t < 1.6) {
        const bx = R(lerp(250, 20, seg(t, 1.0, 1.6))), by = GY - 30;
        for (let i = 2; i <= 16; i++) { sc.fillStyle = 'rgba(255,' + (90 + i * 7) + ',50,' + ((1 - i / 17) * 0.7).toFixed(2) + ')'; sc.fillRect(bx + i, by - (i < 8 ? 1 : 0), 1, i < 8 ? 3 : 1); }
        sc.fillStyle = 'rgba(255,150,60,0.35)'; sc.fillRect(bx - 3, by - 3, 7, 7); sc.fillStyle = '#1b1310'; sc.fillRect(bx - 2, by - 1, 5, 3); sc.fillRect(bx - 1, by - 2, 3, 5); sc.fillStyle = '#7a808c'; sc.fillRect(bx - 1, by - 1, 3, 3); sc.fillStyle = '#ffffff'; sc.fillRect(bx, by - 1, 1, 1);
      }
      const sfoot = t < 0.85 ? GY : t < 1.35 ? GY + arc(jump, 34) : t < 2.3 ? GY : t < 2.8 ? lerp(GY, GY - 48, seg(t, 2.3, 2.8)) + arc(seg(t, 2.3, 2.8), 22) : GY - 48;
      const sxx = t < 2.3 ? 110 : lerp(110, 196, seg(t, 2.3, 2.8));
      sprite('stoyan', (t > 0.85 && t < 1.35) || (t > 2.3 && t < 2.8) ? 'jump' : t > 2.8 ? 'idle' : 'idle', Math.floor(t * 4), 1, sxx, sfoot);
      // вторият разбойник вика и скача на зида след него
      const cj = seg(t, 3.3, 3.85), cx = t < 3.3 ? lerp(60, 150, seg(t, 2.4, 3.3)) : lerp(150, 182, cj), cf = t < 3.3 ? GY : lerp(GY, GY - 48, cj) + arc(cj, 24);
      if (t > 2.4) sprite('bashi', t > 3.3 && t < 3.85 ? 'alert' : t > 3.85 ? 'attack' : 'run', t > 4.3 ? 1 : 0, 1, cx, cf);
      if (t > 2.4 && t < 3.3) icon('emark', cx, GY - 50);
    },
    // 6. огнище, жълтици и сърце
    (t) => {
      t %= 4.6; backdrop(t);
      const x = lerp(30, 206, t / 3.2);
      for (const [cx, at] of [[80, 0.9], [100, 1.25], [120, 1.6]]) if (t < at) icon('coin', cx, GY - 8 + R(Math.sin(t * 5 + cx) * 1.5)); else if (t < at + 0.35) { sc.fillStyle = '#fff6c0'; sc.fillRect(cx - 1, R(GY - 18 - (t - at) * 30), 2, 2); }
      if (t < 2.36) icon('heart', 160, GY - 6 + R(Math.sin(t * 4) * 1.5));
      // огнището: камъни и пламък, щом Стоян стигне до него
      const lit = t > 3.0;
      sc.fillStyle = '#5a5650'; for (let i = -3; i <= 3; i++) sc.fillRect(236 + i * 4, GY - 4, 3, 4);
      sc.fillStyle = '#3a2418'; sc.fillRect(226, GY - 6, 20, 2);
      if (lit) { H.drawFlame(sc, 236, GY - 6, 6, t, 236); const g = sc.createRadialGradient(236, GY - 10, 0, 236, GY - 10, 40); g.addColorStop(0, 'rgba(255,170,70,0.35)'); g.addColorStop(1, 'rgba(255,140,40,0)'); sc.fillStyle = g; sc.fillRect(196, GY - 50, 80, 60); }
      sprite('stoyan', t > 3.2 ? 'cheer' : 'run', Math.floor(t * 12), 1, t > 3.2 ? 206 : x, GY);
    },
    // 7. лост, порта и стълба (катерене)
    (t) => {
      t %= 7; backdrop(t);
      // лостът
      const on = t > 0.9;
      sc.fillStyle = '#3a3a40'; sc.fillRect(54, GY - 4, 10, 4);
      sc.save(); sc.translate(59, GY - 3); sc.rotate(on ? 0.7 : -0.7); sc.fillStyle = '#5a3a22'; sc.fillRect(-1, -14, 3, 14); sc.fillStyle = '#c9a24a'; sc.fillRect(-2, -16, 5, 4); sc.restore();
      // портата се вдига
      const raise = seg(t, 1.0, 2.0);
      block(124, 152, GY - 72, GY - 40); sc.fillStyle = '#2a2a30';
      const gb = R(GY - raise * 36);
      for (let x = 128; x < 150; x += 4) sc.fillRect(x, GY - 40, 2, gb - (GY - 40));
      if (gb > GY - 38) sc.fillRect(127, gb - 2, 24, 2);
      // стената и стълбата
      block(250, 300, GY - 64);
      sc.fillStyle = '#3a2416'; sc.fillRect(238, GY - 70, 2, 70); sc.fillRect(248, GY - 70, 2, 70);
      sc.fillStyle = '#8a6040'; for (let j = 4; j < 70; j += 7) sc.fillRect(238, GY - j, 12, 2);
      // Стоян: дърпа лоста, минава под портата, катери се, стъпва горе
      let anim = 'idle', x = 64, foot = GY, fi = 0;
      if (t < 0.9) { anim = 'interact'; }
      else if (t < 2.1) { anim = 'idle'; fi = Math.floor(t * 4); }
      else if (t < 3.6) { anim = 'run'; x = lerp(64, 244, seg(t, 2.1, 3.6)); fi = Math.floor(t * 12); }
      else if (t < 5.6) { anim = 'climb'; x = 244; const k = seg(t, 3.6, 5.6); foot = lerp(GY, GY - 60, k); fi = Math.floor((k * 60) / 7); }
      else { anim = 'idle'; x = lerp(244, 266, seg(t, 5.6, 5.9)); foot = GY - 64; }
      sprite('stoyan', anim, fi, 1, x, foot);
    },
    // 8. бос: вдига оръжие (знак), Стоян отстъпва, замахът минава покрай него, Стоян удря
    (t) => {
      t %= 5.2; backdrop(t);
      const raise = t > 0.6 && t < 1.2, swing = t > 1.2 && t < 1.5;
      const back = seg(t, 0.75, 1.1), inn = seg(t, 1.8, 2.15), hit = t > 2.15 && t < 2.5;
      const sx = t < 0.75 ? 160 : t < 1.8 ? lerp(160, 112, back) : lerp(112, 168, inn);
      sprite('stoyan', hit ? 'saber' : (t > 0.75 && t < 1.1) || (t > 1.8 && t < 2.15) ? 'run' : 'idle', hit ? Math.min(2, Math.floor(seg(t, 2.15, 2.5) * 3)) : Math.floor(t * 10), 1, sx, GY);
      const hurt = t > 2.3 && t < 2.7;
      const fo = sprite('branko', raise || swing ? 'slash' : hurt ? 'dazed' : 'guard', swing ? 1 : raise ? 0 : Math.floor(t * 4), -1, 214 + (raise && Math.floor(t * 30) % 2 ? 1 : 0), GY);
      if (!fo) sprite('sultan', raise || swing ? 'slash' : 'guard', swing ? 1 : 0, -1, 214, GY);
      if (raise) icon('emark', 214, GY - 62);
      // сърцата на боса
      const hp = t > 2.3 ? 8 : 10;
      for (let i = 0; i < 10; i++) { sc.fillStyle = '#1b1310'; sc.fillRect(100 + i * 10, 152, 8, 7); sc.fillStyle = i < hp ? '#d42a2a' : '#5a3a3a'; sc.fillRect(101 + i * 10, 153, 6, 5); }
    },
  ];
  // { row: кой ред от обясненията свети, prompt: { x, y, keys, touch } - бутоните над героя (в пиксели на сценката) }
  const PR = (x, y, keys, touch) => ({ x, y, keys, touch });
  const INFO = [
    (t) => { t %= 5.2;
      if (t > 0.72 && t < 1.15) return { row: 1 };
      if (t > 1.42 && t < 2.2) return { row: 1, prompt: t < 1.8 ? PR(150, GY - 80, [['Space']], ['jump']) : null };
      if (t >= 2.2 && t < 3.5) return { row: 2, prompt: t > 2.4 && t < 3.2 ? PR(222, GY - 128, [['↓', 'Space']], ['down', 'jump']) : null };
      return { row: 0 }; },
    (t) => { t %= 5.4;
      if (t > 1.3 && t < 2.1) return { row: 1, prompt: t < 1.8 ? PR(168, GY - 90, [['Q']], ['attack']) : null };
      if (t > 2.35 && t < 3.0) return { row: 2 };
      if (t > 3.1 && t < 3.75) return { row: 3, prompt: t < 3.6 ? PR(168, GY - 90, [['Q']], ['attack']) : null };
      return null; },
    (t) => { t %= 5;
      if (t > 0.1 && t < 1.2) return { row: 0, prompt: t < 0.75 ? PR(50, GY - 80, [['R']], ['throw']) : null };
      if (t > 1.95 && t < 2.8) return { row: 1, prompt: t < 2.6 ? PR(50, GY - 80, [['G']], ['shoot']) : null };
      return null; },
    (t) => { t %= 6;
      if (t > 1.0 && t < 1.95) return { row: 0, prompt: PR(22, GY - 128, [['F']], ['whistle']) };
      if (t < 1.0 || (t > 2.1 && t < 3.85)) return { row: 1 };
      if (t >= 3.85 && t < 5.2) return { row: 2 };
      return null; },
    (t) => { t %= 5.4;
      if (t > 0.3 && t < 1.5) return { row: 2 };
      if (t > 2.4 && t < 3.3) return { row: 0 };
      if (t >= 3.3 && t < 4.7) return { row: 1 };
      return null; },
    (t) => { t %= 4.6;
      if (t > 0.8 && t < 1.95) return { row: 2 };
      if (t > 2.15 && t < 2.75) return { row: 1 };
      if (t > 2.95) return { row: 0 };
      return null; },
    (t) => { t %= 7;
      if (t < 0.95) return { row: 0, prompt: PR(64, GY - 80, [['E']], ['interact']) };
      if (t < 2.1) return { row: 1 };
      if (t > 3.3 && t < 5.7) return { row: 0, prompt: t < 3.8 ? PR(244, GY - 96, [['E']], ['interact']) : null };
      return null; },
    (t) => { t %= 5.2;
      if (t > 0.45 && t < 0.9) return { row: 0 };
      if (t >= 0.9 && t < 1.7) return { row: 1 };
      if (t > 1.9 && t < 2.7) return { row: 2 };
      return null; },
  ];

  // ---------- страниците ----------
  // keys: клавиши (масив от масиви и разделители 'или'); touch: сензорни бутони; text: обяснението
  const PAGES = [
    { title: 'Движение и скок', rows: [
      { keys: [['←', '→'], 'или', ['A', 'D']], touch: ['left', 'right'], text: 'Тичане' },
      { keys: [['Space']], touch: ['jump'], text: 'Скок, задръж за по-високо' },
      { keys: [['↓', 'Space']], touch: ['down', 'jump'], text: 'Слизане през дъски' },
      { text: 'Покривите са път над патрулите' },
    ] },
    { title: 'Сабя и бой', rows: [
      { keys: [['Q'], 'или', ['J']], touch: ['attack'], text: 'Удар със сабята' },
      { text: 'В гръб - двойна щета' },
      { text: 'Вдигне ли оръжие - отстъпи' },
      { text: 'Удряй след замаха му' },
    ] },
    { title: 'Камъни и шишане', rows: [
      { keys: [['R'], 'или', ['K']], touch: ['throw'], text: 'Хвърляне на камък' },
      { keys: [['G'], 'или', ['L']], touch: ['shoot'], text: 'Изстрел (от ниво 2.1)' },
      { text: 'Събирай камъни и патрони' },
    ] },
    { title: 'Промъкване и сигнал', rows: [
      { keys: [['F']], touch: ['whistle'], text: 'Сигнал - примамва патрул' },
      { text: 'Патрулът вижда само напред' },
      { text: 'Мини зад гърба му' },
    ] },
    { title: 'Противниците', rows: [
      { text: 'Викат другарите си' },
      { text: 'Гонят те и нагоре, и надолу' },
      { text: 'Червена линия - изстрел, скочи!' },
      { text: 'Изгубят ли те, се връщат' },
    ] },
    { title: 'Огнища, сърца и жълтици', rows: [
      { text: 'Огнище - тук продължаваш' },
      { text: 'Сърцето лекува' },
      { text: '50 жълтици - нов живот' },
      { text: 'Търси тайни пътеки' },
    ] },
    { title: 'Места и предмети', rows: [
      { keys: [['E']], touch: ['interact'], text: 'Врати, лостове, стълби' },
      { text: 'Лостът вдига порти' },
      { text: 'Ключът отваря врати' },
      { text: 'Хлабавите дъски падат' },
    ] },
    { title: 'Босове', rows: [
      { text: 'Гледай знака преди атака' },
      { text: 'Отстъпи или прескочи' },
      { text: 'Удряй, докато се съвзема' },
      { text: 'Огнище пред арената' },
    ] },
  ];
  H.TUTORIAL = PAGES;

  // кръгъл сензорен бутон, като на екрана в играта
  function touchIcon(u, id, x, y) {
    const r = 23, cx = x + r, cy = y + r - 1, b = H.TOUCH.find((q) => q.id === id) || { icon: '?' };
    u.fillStyle = 'rgba(42,26,16,0.85)'; u.beginPath(); u.arc(cx, cy, r, 0, Math.PI * 2); u.fill();
    u.strokeStyle = CREAM; u.lineWidth = 3; u.beginPath(); u.arc(cx, cy, r - 3, 0, Math.PI * 2); u.stroke();
    const pic = (ic, z) => u.drawImage(H.ICON[ic].c, R(cx - (H.ICON[ic].w * z) / 2), R(cy - (H.ICON[ic].h * z) / 2), H.ICON[ic].w * z, H.ICON[ic].h * z);
    if (id === 'attack') pic('saber', 2.4); else if (id === 'throw') pic('stones', 2.4); else if (id === 'shoot') pic('rifle', 1.7); else if (id === 'whistle') pic('whistle', 2.4);
    else H.drawText(u, b.icon, cx, cy - 13, { size: 22, color: CREAM, outline: INK, ow: 2, align: 'center' });
    return r * 2;
  }

  // бутоните над героя: клавиши (или сензорни бутони) с „+“ между тях, леко подскачат
  function drawPrompt(u, pr, X0, Y0, t, touch) {
    const items = [];
    if (touch && pr.touch) pr.touch.forEach((id, i) => { if (i) items.push('+'); items.push({ id, w: 46 }); });
    else pr.keys.forEach((combo) => combo.forEach((k, i) => { if (i) items.push('+'); items.push({ key: k, w: Math.max(44, H.text(k, { size: 24, color: INK }).tw + 24) }); }));
    const tw = items.reduce((a, it) => a + (it === '+' ? 28 : it.w), 0) + (items.length - 1) * 4;
    const py = Y0 + pr.y * 2 + R(Math.sin(t * 7) * 2);
    let px = R(Math.max(X0 + 10, Math.min(X0 + SW * 2 - tw - 10, X0 + pr.x * 2 - tw / 2)));
    u.fillStyle = 'rgba(20,13,8,0.78)'; u.fillRect(px - 9, py - 9, tw + 18, 68);
    u.fillStyle = GOLD; u.fillRect(px - 9, py - 9, tw + 18, 3); u.fillRect(px - 9, py + 56, tw + 18, 3);
    // малка стрелка надолу към героя
    u.fillStyle = 'rgba(20,13,8,0.78)'; const ax = R(Math.max(px, Math.min(px + tw, X0 + pr.x * 2)));
    for (let i = 0; i < 8; i++) u.fillRect(ax - 8 + i, py + 59 + i, 16 - i * 2, 1);
    for (const it of items) {
      if (it === '+') { H.drawText(u, '+', px + 7, py + 7, { size: 26, color: GOLD, outline: INK, ow: 2 }); px += 32; continue; }
      if (it.id) touchIcon(u, it.id, px, py); else H.drawKey(u, it.key, px, py);
      px += it.w + 4;
    }
  }

  // ---------- рисуване на страницата (1280x720) ----------
  H.drawTutorial = function (u, page, t) {
    const P = PAGES[page], touch = H.touchMode;
    if (!cv) { cv = H.canvas(SW, SH); sc = cv.getContext('2d'); sc.imageSmoothingEnabled = false; }
    H.drawPanel(u, 60, 30, 1160, 566);
    // заглавие
    H.drawShevitsa(u, 640, 52, 230, 3);
    H.drawText(u, P.title, 640, 66, { size: 46, color: '#f3e3bd', outline: INK, ow: 4, shadow: true, align: 'center', font: H.FONT_SERIF });
    H.drawText(u, 'Туториял ' + (page + 1) + '/' + PAGES.length, 1196, 44, { size: 20, color: GOLD, outline: INK, ow: 2, align: 'right' });
    // сцената
    try { SCENES[page](t); } catch (e) { sc.fillStyle = '#14200f'; sc.fillRect(0, 0, SW, SH); }
    let info = null;
    try { info = INFO[page] ? INFO[page](t) : null; } catch (e) { info = null; }
    const X0 = 92, Y0 = 136;
    u.fillStyle = INK; u.fillRect(X0 - 8, Y0 - 8, SW * 2 + 16, SH * 2 + 16);
    u.fillStyle = '#c9a24a'; u.fillRect(X0 - 4, Y0 - 4, SW * 2 + 8, SH * 2 + 8);
    u.imageSmoothingEnabled = false; u.drawImage(cv, X0, Y0, SW * 2, SH * 2);
    // бутоните над героя в момента на действието (комбинация: ↓ + Space)
    if (info && info.prompt) drawPrompt(u, info.prompt, X0, Y0, t, touch);
    // точки на страниците под сцената
    for (let i = 0; i < PAGES.length; i++) { const x = X0 + SW - (PAGES.length - 1) * 14 + i * 28, y = Y0 + SH * 2 + 26; u.fillStyle = INK; u.fillRect(x - 7, y - 7, 14, 14); u.fillStyle = i === page ? GOLD : '#6a5a40'; u.fillRect(x - 5, y - 5, 10, 10); if (i === page) { u.fillStyle = '#fff0b0'; u.fillRect(x - 2, y - 2, 4, 4); } }
    // обясненията: по няколко думи; редът на текущото действие в сценката свети
    const tx = 736, maxW = 1196 - tx, o = { size: 27, color: CREAM, outline: INK, ow: 2 }, oOn = { size: 27, color: '#ffe39a', outline: INK, ow: 2 };
    let y = 150;
    P.rows.forEach((r, ri) => {
      const keyed = !!(r.keys || r.touch), on = !!info && info.row === ri;
      const lines = H.wrap(H.keyText(r.text), maxW - (keyed ? 0 : 26), o), rh = (keyed ? 54 : 0) + lines.length * 34;
      if (on) { u.fillStyle = 'rgba(232,184,74,0.17)'; u.fillRect(tx - 14, y - 8, maxW + 28, rh + 10); u.fillStyle = GOLD; u.fillRect(tx - 14, y - 8, 4, rh + 10); }
      let x = tx;
      if (keyed) {
        if (touch && r.touch) for (const id of r.touch) x += touchIcon(u, id, x, y) + 8;
        else for (const k of r.keys) {
          if (typeof k === 'string') { H.drawText(u, k, x + 2, y + 10, { size: 20, color: '#d8ccb0', outline: INK, ow: 2 }); x += 44; }
          else for (const key of k) x += H.drawKey(u, key, x, y) + 8;
        }
        y += 54;
      } else {
        u.fillStyle = INK; u.fillRect(x, y + 11, 12, 12); u.fillStyle = on ? GOLD : '#c0302a'; u.fillRect(x + 2, y + 13, 8, 8); u.fillStyle = '#f2e8d0'; u.fillRect(x + 5, y + 16, 2, 2);
      }
      lines.forEach((l, i) => H.drawText(u, l, tx + (keyed ? 0 : 26), y + i * 34, on ? oOn : o));
      y += lines.length * 34 + 26;
    });
  };
})();
