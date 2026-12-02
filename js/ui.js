// Хайдути - интерфейс: шевици, бутони, менюта, карта, диалози, сензорни бутони
'use strict';
(function () {
  const H = window.H, C = H.col;
  const CREAM = '#f6ecd2', INK = '#2a1a10', GOLD = '#e8b84a', RED = '#c0302a';

  // ---------- шевица ----------
  let ROSE = null;
  function rosette() {
    if (ROSE) return ROSE;
    const rows = [
      '......r......',
      '.....rRr.....',
      '..r..rWr..r..',
      '.rRr.rRr.rRr.',
      '..rRrrWrrRr..',
      '...rrWRWrr...',
      'rRWRWRgRWRWRr',
      '...rrWRWrr...',
      '..rRrrWrrRr..',
      '.rRr.rRr.rRr.',
      '..r..rWr..r..',
      '.....rRr.....',
      '......r......',
    ];
    const pb = new H.PB(15, 15);
    pb.stamp(rows, { r: C('#c0302a'), R: C('#7a1a1a'), W: C('#f2e8d0'), g: C('#e8b84a') }, 1, 1);
    pb.outline(C('#2a0c08'));
    ROSE = pb.toCanvas();
    return ROSE;
  }
  H.drawShevitsa = function (u, cx, y, half, z) {
    z = z || 3;
    const r = rosette(), rw = r.width * z;
    u.imageSmoothingEnabled = false;
    u.drawImage(r, Math.round(cx - rw / 2), Math.round(y - rw / 2), rw, rw);
    const yy = Math.round(y);
    for (let x = rw / 2 + 4; x < half; x += z * 2) {
      for (const s of [-1, 1]) {
        const px = Math.round(cx + s * x);
        u.fillStyle = INK; u.fillRect(px - 1, yy - z - 1, z * 2 + 2, z * 2 + 2);
        u.fillStyle = (Math.floor(x / (z * 2)) % 3 === 0) ? RED : '#f2e8d0';
        u.fillRect(px, yy - z, z * 2 - 1, z);
        u.fillStyle = '#f2e8d0'; u.fillRect(px, yy, z * 2 - 1, z - 1);
      }
    }
    // стрелички в края
    for (const s of [-1, 1]) {
      const ex = Math.round(cx + s * half);
      u.fillStyle = INK; u.fillRect(ex - 2 * z - 2, yy - 2 * z - 2, 4 * z + 4, 4 * z + 4);
      u.fillStyle = RED; u.fillRect(ex - 2 * z, yy - z, 4 * z, 2 * z); u.fillRect(ex - z, yy - 2 * z, 2 * z, 4 * z);
      u.fillStyle = '#f2e8d0'; u.fillRect(ex - z / 2, yy - z / 2, z, z);
    }
  };
  // ---------- бутони и панели ----------
  H.drawPanel = function (u, x, y, w, h, o) {
    o = o || {};
    u.fillStyle = INK; u.fillRect(x - 6, y - 6, w + 12, h + 12);
    u.fillStyle = o.gold === false ? '#5a3a22' : '#c9a24a'; u.fillRect(x - 3, y - 3, w + 6, h + 6);
    u.fillStyle = o.fill || 'rgba(28,20,12,0.94)'; u.fillRect(x, y, w, h);
    u.fillStyle = 'rgba(255,255,255,0.05)'; u.fillRect(x, y, w, 3);
    // ъглови ромбчета
    for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { u.fillStyle = INK; u.fillRect(cx - 7, cy - 7, 14, 14); u.fillStyle = RED; u.fillRect(cx - 4, cy - 4, 8, 8); u.fillStyle = '#f2e8d0'; u.fillRect(cx - 1, cy - 1, 2, 2); }
  };
  H.drawButton = function (u, b, sel, time) {
    const { x, y, w, h } = b;
    u.fillStyle = INK; u.fillRect(x - 5, y - 5, w + 10, h + 10);
    u.fillStyle = sel ? '#f6d470' : '#b08a3e'; u.fillRect(x - 2, y - 2, w + 4, h + 4);
    u.fillStyle = sel ? '#8a5a1a' : '#3a2412'; u.fillRect(x, y, w, h);
    if (sel) {
      u.fillStyle = '#e8b23a'; u.fillRect(x + 3, y + 3, w - 6, h - 6);
      u.fillStyle = '#f2c95a'; u.fillRect(x + 3, y + 3, w - 6, Math.round((h - 6) * 0.45));
      u.fillStyle = 'rgba(120,70,10,0.25)'; for (let i = 0; i < 4; i++) u.fillRect(x + 10 + i * (w / 4), y + h * 0.62 + (i & 1) * 6, w / 6, 2);
    } else {
      u.fillStyle = '#5a3620'; u.fillRect(x + 3, y + 3, w - 6, h - 6);
      u.fillStyle = '#6a4228'; u.fillRect(x + 3, y + 3, w - 6, Math.round((h - 6) * 0.4));
      u.fillStyle = 'rgba(30,16,6,0.35)'; for (let i = 0; i < 5; i++) u.fillRect(x + 14 + i * (w / 5), y + 12 + (i % 3) * 14, w / 7, 2);
    }
    // гвоздейчета
    for (const cx of [x + 12, x + w - 14]) { u.fillStyle = INK; u.fillRect(cx - 1, y + h / 2 - 4, 7, 7); u.fillStyle = sel ? '#fff0b0' : '#c9a24a'; u.fillRect(cx, y + h / 2 - 3, 4, 4); }
    const size = b.size || Math.min(40, Math.round(h * 0.5));
    const o = sel ? { size, color: '#3a1e08', outline: '#f8e4a0', ow: 2, font: H.FONT_SERIF } : { size, color: CREAM, outline: INK, ow: 3, font: H.FONT_SERIF };
    const label = typeof b.label === 'function' ? b.label() : b.label;
    H.drawText(u, label, x + w / 2, y + h / 2 - size * 0.62, Object.assign({ align: 'center' }, o));
    if (b.value) {
      const v = b.value();
      H.drawText(u, v, x + w - 34, y + h / 2 - size * 0.55, Object.assign({ align: 'right' }, o, { size: Math.round(size * 0.85) }));
    }
  };
  H.drawToast = function (u, text, cx, y) {
    text = H.keyText(text);
    const o = { size: 26, color: CREAM, outline: INK, ow: 2 };
    const t = H.text(text, o), w = t.tw + 70, h = 50, x = Math.round(cx - w / 2);
    u.fillStyle = 'rgba(20,14,8,0.86)'; u.fillRect(x, y, w, h);
    u.fillStyle = '#c9a24a'; u.fillRect(x, y, w, 2); u.fillRect(x, y + h - 2, w, 2);
    for (const ex of [x + 16, x + w - 16]) { u.fillStyle = RED; u.fillRect(ex - 6, y + h / 2 - 2, 12, 4); u.fillRect(ex - 2, y + h / 2 - 6, 4, 12); u.fillStyle = '#f2e8d0'; u.fillRect(ex - 1, y + h / 2 - 1, 2, 2); }
    u.drawImage(t.c, Math.round(cx - t.tw / 2 - t.ow - 1), y + 10 - t.ow);
  };
  const NAMES = { stoyan: 'Стоян', rada: 'Рада', sultan: 'Султанът', monk: 'Отец Сергий', pehlivan: 'Пехливан Халил', mustafa: 'Кара Мустафа', giant: 'Балабан', gunner: 'Топчията Ибрахим', aga: 'Еничарският ага' };
  const BACKS = { sultan: '#2a2f6a', rada: '#6a1a2a', monk: '#3a3036', pehlivan: '#5a3a22', mustafa: '#4a1414', giant: '#3a2a22', gunner: '#26406a', aga: '#7a1a1e' };
  H.drawDialog = function (u, D) {
    const line = D.lines[D.i], x = 90, y = 500, w = 1100, h = 190;
    H.drawPanel(u, x, y, w, h);
    // портрет
    const pr = H.portrait(line.who === 'stoyan' ? 'stoyan' : line.who);
    u.fillStyle = '#3a2a1a'; u.fillRect(x + 22, y + 26, 132, 132);
    u.fillStyle = BACKS[line.who] || (line.name ? '#4a2a1e' : '#2f4b2b'); u.fillRect(x + 26, y + 30, 124, 124);
    u.imageSmoothingEnabled = false; u.drawImage(pr, x + 32, y + 36, 112, 112);
    // име
    const nm = line.name || NAMES[line.who] || '';
    const nt = H.text(nm, { size: 26, color: '#3a1e08', font: H.FONT_SERIF });
    u.fillStyle = INK; u.fillRect(x + 172, y - 22, nt.tw + 36, 40);
    u.fillStyle = GOLD; u.fillRect(x + 175, y - 19, nt.tw + 30, 34);
    u.drawImage(nt.c, x + 190 - nt.ow - 1, y - 16);
    // текст
    const o = { size: 27, color: CREAM, outline: INK, ow: 2 };
    if (!D.wrapped || D.wrappedFor !== D.i) { D.wrapped = H.wrap(line.text, w - 230, o); D.wrappedFor = D.i; }
    let left = Math.floor(D.chars), yy = y + 30;
    for (const ln of D.wrapped) {
      if (left <= 0) break;
      const part = ln.slice(0, left);
      const t = H.text(ln, o);
      const pw = Math.ceil(H.measure(part, o)) + t.ow + 2;
      u.drawImage(t.c, 0, 0, Math.min(t.w, pw), t.h, x + 178 - t.ow - 1, yy - t.ow, Math.min(t.w, pw), t.h);
      left -= ln.length + 1; yy += 40;
    }
    if (D.chars >= line.text.length && Math.floor(Date.now() / 400) % 2) {
      H.drawText(u, H.touchMode ? 'докосни ▸' : 'E / Space ▸', x + w - 24, y + h - 40, { size: 20, color: GOLD, outline: INK, ow: 2, align: 'right' });
    }
  };
  H.drawLevelCard = function (u, lv) {
    const cx = 640, y = 210;
    u.fillStyle = 'rgba(14,10,6,0.7)'; u.fillRect(0, y - 20, 1280, 230);
    H.drawShevitsa(u, cx, y + 12, 300, 3);
    H.drawText(u, lv.epilogue ? 'Епилог' : lv.code ? 'Глава ' + (lv.chapter + 1) + ': ' + lv.chapterName + ', ниво ' + lv.code : 'Ниво ' + (lv.index + 1), cx, y + 36, { size: 30, color: GOLD, outline: INK, ow: 3, align: 'center', font: H.FONT_SERIF });
    H.drawText(u, lv.name, cx, y + 78, { size: 62, color: CREAM, outline: INK, ow: 4, shadow: true, align: 'center', font: H.FONT_SERIF });
    H.drawText(u, lv.goal, cx, y + 160, { size: 26, color: '#e8dcc0', outline: INK, ow: 2, align: 'center' });
  };

  // ---------- сцена на главното меню (640x360) ----------
  H.buildMenuScene = function () {
    const L = new H.LB(40, 23, 'village', 900), G = 20;
    L.ground(0, 39, G);
    L.house(14, G, 11, { chardak: [16, 21], door: 8, chimneyAt: 0.7, rug: true });
    L.d('fountain', 26, G);
    L.d('oak', 1, G, { h: 200, clumps: 34, seed: 12, trunk: 22 });
    L.d('bush', 22, G, { w: 20, berries: true });
    L.fill(31, 18, 39, 19, 'R'); L.fill(33, 17, 38, 17, 'R');
    const data = L.build({});
    data.index = -1; data.g = H.compileGrid(data); data.pw = 640; data.ph = 368;
    data.waterRuns = [];
    const art = H.buildLevelArt(data);
    const layers = H.buildParallax('village', 260, 8);
    return {
      data, art, layers,
      draw(ctx, time, noCast) {
        for (const Ly of layers) {
          let sx = 150 * Ly.f;
          if (Ly.drift) sx = (sx + time * Ly.drift) % (Ly.w - 640);
          ctx.drawImage(Ly.c, Math.floor(sx), Math.round(8 * Ly.f), 640, 360, 0, 0, 640, 360);
        }
        ctx.drawImage(art.back, 0, 8, 640, 360, 0, 0, 640, 360);
        H.drawWater(ctx, data, { x: 0, y: 8 }, time);
        const f = (s, a, i, d, x, y) => ctx.drawImage(H.frame(H.S[s], a, i, d), x, y);
        const k = Math.floor(time * 2.5);
        if (!noCast) {
          f('villageWoman', 'idle', k, 1, 384, 252);
          f('oldman', 'idle', k + 1, 1, 236, 252);
          f('villager', 'clap', Math.floor(time * 4), -1, 294, 252);
          f('rada', 'idle', k + 2, -1, 312, 204);
        }
        ctx.drawImage(art.front, 0, 8, 640, 360, 0, 0, 640, 360);
        // Стоян, голям, на скалата
        if (!noCast) {
          const img = H.frame(H.S.stoyan, 'idle', Math.floor(time * 2.2), -1);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, 0, 0, 48, 64, 500, 84, 144, 192);
        }
        // дим от комина
        for (let i = 0; i < 6; i++) { const ph = (time * 0.25 + i / 6) % 1; ctx.globalAlpha = (1 - ph) * 0.3; ctx.fillStyle = '#e8e0d8'; const r = 1 + ph * 5; const s = data.smoke && data.smoke[0]; if (s) ctx.fillRect(Math.round(s.x + ph * 12 - r), Math.round(s.y - 8 - ph * 60 - r), Math.round(r * 2), Math.round(r * 2)); }
        ctx.globalAlpha = 1;
      },
    };
  };

  // ---------- картата: отделна страница за всяка глава, фонът е според темата на главата ----------
  // петте места на страницата (в пиксели на света 640x360); надписите им са отдолу
  const SLOT = [[92, 148], [206, 184], [320, 144], [434, 184], [548, 148]];
  H.MAP_NODES = H.LEVEL_DEFS.map((f) => {
    const d = f(), be = d.ents.find((e) => e.type === 'boss'), B = be && H.BOSSES && H.BOSSES[be.kind];
    const [x, y] = SLOT[(d.num || 1) - 1];
    return { x, y, name: d.name, code: d.code, chapter: d.chapter, num: d.num, boss: d.num === 5, theme: d.theme, goal: d.goal, bossName: B ? B.name : '', bossMini: !!(B && B.mini) };
  });
  H.chapterFirst = (ch) => H.MAP_NODES.findIndex((n) => n.chapter === ch);
  // кои елементи на страницата се докосват (в пиксели на интерфейса 1280x720)
  H.MAP_UI = {
    tabs: [0, 1, 2, 3, 4].map((i) => ({ x: 640 + (i - 2) * 104, y: 118, r: 26 })),
    prev: { x: 34, y: 330, r: 28 }, next: { x: 1246, y: 330, r: 28 },
  };
  // земя, пътека и предмети според темата
  const LOOK = {
    village: { ground: ['#3a6a2e', '#4f8a3a', '#6fa84a'], path: ['#6a4a2a', '#c8a070', '#e6c898'] },
    forest: { ground: ['#24401e', '#34582a', '#4c7a36'], path: ['#4a3420', '#8a6440', '#a88058'] },
    gorge: { ground: ['#6a6458', '#8a8474', '#b4ae9c'], path: ['#5a5446', '#d2c8ae', '#ece4cc'] },
    mountain: { ground: ['#9aaac0', '#d8e2ee', '#f4f8fc'], path: ['#7a8aa4', '#b8c6da', '#e2eaf4'] },
    fortress: { ground: ['#26242c', '#3a3842', '#4e4b58'], path: ['#1e1c22', '#6a6672', '#8a8694'] },
  };
  const pathPts = () => {
    const pts = [[-10, 166]].concat(SLOT).concat([[650, 166]]), out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2);
      for (let k = 0; k < n; k++) { const t = k / n, s = t * t * (3 - 2 * t); out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * s + 10, i]); }
    }
    return out;
  };
  const chapterArt = {};
  H.buildChapterArt = function (ch) {
    if (chapterArt[ch]) return chapterArt[ch];
    const theme = H.MAP_NODES[H.chapterFirst(ch)].theme, look = LOOK[theme] || LOOK.village;
    const cv = H.canvas(640, 360), c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    const SHIFT = 80;
    for (const L of H.buildParallax(theme, 240, 0)) c.drawImage(L.c, Math.floor(120 * L.f), SHIFT, 640, L.h - SHIFT, 0, 0, 640, L.h - SHIFT);
    const pb = new H.PB(640, 360), r = H.rng(300 + ch), g = look.ground.map(C), pc = look.path.map(C);
    const gy = (x) => 226 + Math.round(Math.sin(x / 70 + ch) * 4 + Math.sin(x / 23) * 2);
    // земята долу (под нея е панелът със сведенията)
    for (let x = 0; x < 640; x++) for (let y = gy(x); y < 360; y++) pb.set(x, y, g[y < gy(x) + 2 ? 2 : H.bayer(x, y) < 0.18 ? 0 : 1]);
    if (theme === 'gorge') {
      // реката през долината, пътят минава по брега
      const w = [C('#164a48'), C('#2a7a70'), C('#8fd4c8'), C('#e2f6f0')];
      for (let x = 0; x < 640; x++) { const top = 212 + Math.round(Math.sin(x / 50) * 3); for (let y = top; y < top + 18; y++) pb.set(x, y, w[y === top ? 3 : y < top + 3 ? 2 : (x + y) % 9 === 0 ? 2 : 1]); for (let y = top + 18; y < top + 20; y++) pb.set(x, y, w[0]); }
      for (let i = 0; i < 18; i++) { const x = r.int(10, 630), y = 218 + r.int(0, 8); pb.disc(x, y, 2, C('#d8d2c0')); pb.set(x - 1, y - 1, C('#f4f0e4')); }
    }
    if (theme === 'forest') for (const x of [8, 26, 604, 622]) {
      // букови стволове отстрани
      for (let y = 0; y < 360; y++) for (let i = 0; i < 8; i++) pb.set(x + i, y, C(i === 0 ? '#5a5c56' : i > 5 ? '#9c9e94' : H.hash2(x + i, y >> 2, 7) < 0.1 ? '#babcb0' : '#7c7e76'));
      for (let i = 0; i < 26; i++) pb.disc(x + r.int(-24, 30), r.int(0, 70), r.int(8, 15), C(['#3e6e36', '#518644', '#6ea04e'][i % 3]));
    }
    if (theme === 'fortress') {
      // крепостната стена отдолу
      const st = [C('#2d2b34'), C('#45424e'), C('#585463')];
      for (let y = 218; y < 360; y++) for (let x = 0; x < 640; x++) { const row = Math.floor((y - 218) / 8), bx = (x + (row % 2) * 12) % 24; pb.set(x, y, bx === 0 || (y - 218) % 8 === 0 ? st[0] : st[H.hash2(Math.floor((x + (row % 2) * 12) / 24), row, 3) < 0.4 ? 2 : 1]); }
      for (let x = 0; x < 640; x += 24) for (let y = 208; y < 218; y++) for (let i = 0; i < 14; i++) pb.set(x + i, y, (y === 208 || i === 0) ? st[0] : st[2]);
    }
    if (theme === 'village') for (let i = 0; i < 6; i++) {
      // плет покрай пътя
      const x0 = r.int(0, 600);
      for (let k = 0; k < 30; k += 5) { const x = x0 + k, y = gy(x) + 4; for (let j = 0; j < 9; j++) pb.set(x, y - j, C('#6a4a2a')); }
      for (let k = 0; k < 30; k++) { const x = x0 + k, y = gy(x) + 4; pb.set(x, y - 6, C('#8a6440')); pb.set(x, y - 3, C('#8a6440')); }
    }
    // пътят през петте места
    for (const [x, y] of pathPts()) { pb.disc(x, y, 4.2, pc[0]); }
    for (const [x, y] of pathPts()) { pb.disc(x, y, 3.2, pc[1]); }
    for (const [x, y] of pathPts()) if ((Math.floor(x) + Math.floor(y)) % 7 === 0) pb.set(x, y - 1, pc[2]);
    c.drawImage(pb.toCanvas(), 0, 0);
    // тъмна рамка
    c.fillStyle = 'rgba(10,8,6,0.35)'; c.fillRect(0, 0, 640, 4); c.fillRect(0, 356, 640, 4); c.fillRect(0, 0, 4, 360); c.fillRect(636, 0, 4, 360);
    chapterArt[ch] = cv;
    return cv;
  };
  // знакът на главата в мястото: къща, дърво, вълни, връх, кула
  function nodeIcon(ctx, ch, x, y, open) {
    const ink = '#2a1a10', c = open ? '#a03020' : '#6a5e50';
    ctx.fillStyle = c;
    if (ch === 0) { ctx.fillRect(x - 5, y, 10, 5); for (let k = 0; k < 5; k++) ctx.fillRect(x - 6 + k, y - 1 - k, 12 - k * 2, 1); ctx.fillStyle = ink; ctx.fillRect(x - 1, y + 2, 2, 3); }
    else if (ch === 1) { ctx.fillStyle = open ? '#3e6a2e' : c; ctx.fillRect(x - 5, y - 6, 10, 7); ctx.fillRect(x - 3, y - 8, 6, 2); ctx.fillStyle = ink; ctx.fillRect(x - 1, y + 1, 2, 5); }
    else if (ch === 2) { ctx.fillStyle = open ? '#2a6a7a' : c; for (let k = -5; k < 5; k++) { ctx.fillRect(x + k, y - 3 + (k & 1), 1, 2); ctx.fillRect(x + k, y + 2 + (k & 1), 1, 2); } }
    else if (ch === 3) { ctx.fillStyle = open ? '#4a5a7a' : c; for (let k = 0; k < 7; k++) ctx.fillRect(x - k, y - 4 + k, k * 2 + 1, 1); ctx.fillStyle = '#ffffff'; for (let k = 0; k < 3; k++) ctx.fillRect(x - k, y - 4 + k, k * 2 + 1, 1); }
    else { ctx.fillRect(x - 5, y - 4, 10, 10); ctx.fillRect(x - 5, y - 7, 3, 3); ctx.fillRect(x + 2, y - 7, 3, 3); ctx.fillStyle = ink; ctx.fillRect(x - 1, y + 2, 3, 4); }
  }
  // страницата в света (640x360): фон, пройденият път, местата, калпакът над избраното
  H.drawChapterPage = function (ctx, ch, progress, sel, time) {
    ctx.drawImage(H.buildChapterArt(ch), 0, 0);
    const first = H.chapterFirst(ch), theme = H.MAP_NODES[first].theme;
    // пройденото: златни стъпки по пътя
    for (const [x, y, seg] of pathPts()) {
      const gi = first + seg - 1;
      if (seg === 0 ? first < progress : gi + 1 < progress) if ((Math.floor(x) >> 1) % 4 === 0) { ctx.fillStyle = '#f2c95a'; ctx.fillRect(Math.round(x), Math.round(y) - 1, 2, 2); }
    }
    // сняг, листа, пръски
    if (theme === 'mountain') for (let i = 0; i < 60; i++) { const x = (i * 97 + time * (8 + (i % 5) * 3)) % 660 - 10, y = (i * 53 + time * (18 + (i % 4) * 6)) % 370 - 5; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    if (theme === 'forest') for (let i = 0; i < 14; i++) { const x = (i * 131 + time * 10 + Math.sin(time + i) * 12) % 660 - 10, y = (i * 71 + time * 14) % 370 - 5; ctx.fillStyle = i % 2 ? '#c9a83a' : '#8ab44a'; ctx.fillRect(Math.round(x), Math.round(y), 2, 1); }
    if (theme === 'gorge') for (let i = 0; i < 20; i++) { const x = (i * 67 + time * 20) % 640, y = 216 + (i * 7) % 12; ctx.fillStyle = 'rgba(232,246,244,0.8)'; ctx.fillRect(Math.round(x), y, 3, 1); }
    if (theme === 'fortress') for (let i = 0; i < 10; i++) { const k = (time * 0.4 + i * 0.1) % 1, x = 40 + i * 62 + Math.sin(time * 2 + i) * 4, y = 206 - k * 60; ctx.globalAlpha = 1 - k; ctx.fillStyle = k < 0.5 ? '#ffd060' : '#ff8a2a'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); ctx.globalAlpha = 1; }
    // местата
    for (let i = first; i < first + 5; i++) {
      const n = H.MAP_NODES[i], open = i < progress, done = !!(H.progress.stats && H.progress.stats[i]), s = n.boss ? 13 : 11, x = n.x, y = n.y, on = i === sel;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - s, y + s + 1, s * 2 + 2, 3);
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x - s - 2, y - s - 2, s * 2 + 4, s * 2 + 4);
      ctx.fillStyle = n.boss && open ? '#a03020' : '#5a3a22'; ctx.fillRect(x - s - 1, y - s - 1, s * 2 + 2, s * 2 + 2);
      ctx.fillStyle = !open ? '#8a8070' : on ? (Math.sin(time * 6) > 0 ? '#ffd86a' : '#f2c95a') : '#ecdcb6'; ctx.fillRect(x - s + 1, y - s + 1, s * 2 - 2, s * 2 - 2);
      nodeIcon(ctx, ch, x, y, open);
      // финален бос: корона над мястото
      if (n.boss) { ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 7, y - s - 9, 15, 6); ctx.fillStyle = open ? '#e0b848' : '#8a7a5a'; ctx.fillRect(x - 6, y - s - 7, 13, 3); ctx.fillRect(x - 6, y - s - 10, 2, 3); ctx.fillRect(x - 1, y - s - 11, 3, 4); ctx.fillRect(x + 5, y - s - 10, 2, 3); }
      // минато ниво: зелена отметка
      if (done) { ctx.fillStyle = '#1b1310'; ctx.fillRect(x + s - 5, y - s - 4, 10, 9); ctx.fillStyle = '#5aa83a'; ctx.fillRect(x + s - 4, y - s - 3, 8, 7); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + s - 3, y - s, 2, 2); ctx.fillRect(x + s - 1, y - s + 1, 1, 2); ctx.fillRect(x + s, y - s - 1, 1, 2); ctx.fillRect(x + s + 1, y - s - 2, 1, 2); }
      if (!open) { ctx.fillStyle = '#1b1310'; ctx.fillRect(x + s - 6, y + s - 6, 10, 9); ctx.fillStyle = '#c9a24a'; ctx.fillRect(x + s - 5, y + s - 3, 8, 5); ctx.fillStyle = '#1b1310'; ctx.fillRect(x + s - 4, y + s - 8, 6, 2); ctx.fillRect(x + s - 4, y + s - 6, 1, 3); ctx.fillRect(x + s + 1, y + s - 6, 1, 3); }
    }
    // малкият Стоян стои до избраното място и върви по пътя до следващото
    drawMapHero(ctx, ch, sel, time);
  };

  // ---------- малкият Стоян на картата ----------
  // пикселна фигурка 16x25 в мащаба на картата: калпак, мустак, бяла риза, зелен елек, червен пояс,
  // навои и сабя. Кадри: стоене (дишане) и вървене (4 кадъра); обърнатите се правят веднъж.
  let HERO_SPR = null;
  function heroSprites() {
    if (HERO_SPR) return HERO_SPR;
    const K = C('#1b1310'), Hh = C('#2c2525'), Hl = C('#4a3e3a'), S = C('#e8b088'), Sd = C('#b8805a'), M = C('#17110f');
    const W = C('#efe8d8'), Wd = C('#c9bfab'), V = C('#2f4b2b'), Vd = C('#1e321c'), Vl = C('#46693d'), G = C('#c9a24a');
    const R = C('#b8322a'), Rd = C('#7d1d1a'), Tr = C('#4d3023'), Td = C('#33201a'), L = C('#e8e2d2'), Lc = C('#231a16'), B = C('#8c5a33'), Bd = C('#5c381f');
    const frame = (legA, legB, armSwing, bob) => {
      const pb = new H.PB(16, 25), y = (v) => v + 1 + bob;
      // сабята в ножницата отзад
      pb.set(3, y(13), G); pb.set(2, y(14), Td); pb.set(2, y(15), Td); pb.set(1, y(16), Td); pb.set(1, y(17), Td);
      // задната ръка
      pb.rect(4 - armSwing, y(9), 2, 4, Wd); pb.set(4 - armSwing, y(13), Sd); pb.set(5 - armSwing, y(13), Sd);
      // краката: навои, връзки и цървули
      const leg = (lx, lift, back) => {
        pb.rect(lx, y(17) - lift, 2, 4, back ? Wd : L); if (!back) pb.set(lx + 1, y(19) - lift, Lc);
        pb.rect(lx, y(21) - lift, 3, 1, back ? Bd : B);
      };
      leg(5 + legB, legB < 0 ? 1 : 0, true);
      // потури, пояс с опашка, риза, елек със сърма
      pb.rect(5, y(15), 6, 3, Tr); pb.hline(5, 10, y(17), Td); pb.set(8, y(16), Td);
      pb.rect(5, y(13), 6, 2, R); pb.hline(5, 10, y(14), Rd); pb.set(4, y(14), R); pb.set(4, y(15), Rd);
      pb.rect(6, y(9), 4, 4, W); pb.vline(6, y(10), y(12), Wd);
      pb.rect(5, y(9), 1, 4, V); pb.rect(10, y(9), 1, 4, V); pb.set(5, y(9), Vl); pb.set(10, y(9), Vl); pb.set(6, y(12), G); pb.set(9, y(12), G); pb.set(5, y(12), Vd);
      leg(8 + legA, legA > 0 ? 1 : 0, false);
      // предната ръка
      pb.rect(10 + armSwing, y(9), 2, 4, W); pb.set(11 + armSwing, y(10), Wd); pb.rect(10 + armSwing, y(13), 2, 1, S);
      // глава, мустак, калпак
      pb.rect(7, y(8), 2, 1, Sd);
      pb.rect(6, y(4), 5, 4, S); pb.vline(6, y(5), y(7), Sd); pb.set(11, y(6), S); pb.set(9, y(5), M);
      pb.hline(8, 11, y(7), M); pb.set(12, y(6), M); pb.set(7, y(7), Sd);
      pb.rect(5, y(1), 6, 3, Hh); pb.hline(6, 10, y(0), Hh); pb.set(11, y(1), Hh); pb.hline(7, 9, y(1), Hl); pb.hline(5, 10, y(3), K); pb.set(5, y(4), Hh);
      pb.outline(K);
      return pb;
    };
    const mk = (pb) => ({ r: pb.toCanvas(), l: pb.flipX().toCanvas() });
    HERO_SPR = {
      idle: [mk(frame(0, 0, 0, 0)), mk(frame(0, 0, 0, 1))],
      walk: [mk(frame(1, -1, 1, 0)), mk(frame(0, 0, 0, -1)), mk(frame(-1, 1, -1, 0)), mk(frame(0, 0, 0, -1))],
    };
    return HERO_SPR;
  }
  // мястото по пътя (индекс в точките на пътя) за всяко ниво
  let PATH = null, NODE_I = null;
  const hero = { ch: -1, i: 0, dir: 1, walked: 0, last: 0, dust: [] };
  function drawMapHero(ctx, ch, sel, time) {
    const n = H.MAP_NODES[sel];
    if (!n || n.chapter !== ch) { hero.ch = -1; return; }
    if (!PATH) { PATH = pathPts(); NODE_I = [0, 1, 2, 3, 4].map((k) => PATH.findIndex((q) => q[2] === k + 1)); }
    const k = sel - H.chapterFirst(ch), ni = NODE_I[k], STEP = 11;
    const dt = Math.min(0.05, Math.max(0, time - hero.last)); hero.last = time;
    // нова страница: застава веднага пред мястото
    if (hero.ch !== ch) { hero.ch = ch; hero.i = ni - STEP; hero.dir = 1; hero.dust = []; }
    // спира пред мястото откъм страната, от която идва
    const target = Math.abs(hero.i - (ni + STEP)) < 1 ? ni + STEP : hero.i <= ni ? ni - STEP : ni + STEP, d = target - hero.i;
    let moving = false;
    if (Math.abs(d) > 0.5) {
      const v = Math.max(70, Math.abs(d) * 4) * dt, mv = Math.sign(d) * Math.min(Math.abs(d), v);
      hero.i += mv; hero.walked += Math.abs(mv) * 2; hero.dir = Math.sign(d); moving = true;
      if ((hero.walked | 0) % 10 < 2 && hero.dust.length < 8) { const p = PATH[Math.round(hero.i)]; hero.dust.push({ x: p[0] - hero.dir * 4, y: p[1], t: 0 }); }
    } else hero.i = target;
    const p = PATH[H.clamp(Math.round(hero.i), 0, PATH.length - 1)], x = Math.round(p[0]), y = Math.round(p[1]);
    // прах изпод краката
    for (const q of hero.dust) { q.t += dt; ctx.globalAlpha = Math.max(0, 0.6 - q.t * 1.5); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(Math.round(q.x - q.t * 8 * hero.dir), Math.round(q.y - 1 - q.t * 6), 2, 1); }
    ctx.globalAlpha = 1; hero.dust = hero.dust.filter((q) => q.t < 0.4);
    // сянка и фигурката
    ctx.fillStyle = 'rgba(20,12,6,0.35)'; ctx.fillRect(x - 5, y, 11, 2); ctx.fillRect(x - 3, y + 2, 7, 1);
    const S = heroSprites(), fr = moving ? S.walk[Math.floor(hero.walked / 6) % 4] : S.idle[Math.floor(time * 1.6) % 2];
    ctx.drawImage(hero.dir > 0 ? fr.r : fr.l, x - 8, y - 24);
  }
  // надписите на страницата (1280x720): глава, раздели, имената на нивата, стрелки, сведения за избраното
  // глави, които още се разработват: само първата е отворена (с ?all в адреса се отварят всички за проба)
  H.OPEN_CHAPTERS = 1;
  H.chapterOpen = (ch) => H.devAll || ch < H.OPEN_CHAPTERS;
  H.openCount = () => (H.devAll ? H.progress.unlocked : Math.min(H.progress.unlocked, H.chapterFirst(H.OPEN_CHAPTERS)));
  H.drawChapterUI = function (u, ch, progress, sel, time) {
    const CH = H.CAMPAIGN, first = H.chapterFirst(ch);
    u.fillStyle = 'rgba(10,8,6,0.6)'; u.fillRect(0, 0, 1280, 156);
    u.fillStyle = '#c9a24a'; u.fillRect(0, 156, 1280, 2);
    H.drawText(u, 'Глава ' + (ch + 1) + ': ' + CH[ch].name, 640, 12, { size: 46, color: '#f3e3bd', outline: INK, ow: 4, shadow: true, align: 'center', font: H.FONT_SERIF });
    // разделите на главите: номер, колко нива са минати
    H.MAP_UI.tabs.forEach((t, i) => {
      const f = H.chapterFirst(i), open = f < progress, cur = i === ch;
      let cnt = 0; for (let k = f; k < f + 5; k++) if (H.progress.stats && H.progress.stats[k]) cnt++;
      if (i < 4) { u.fillStyle = H.chapterFirst(i + 1) < progress ? GOLD : '#6a5e50'; u.fillRect(t.x + t.r, t.y - 2, 104 - t.r * 2, 4); }
      u.fillStyle = INK; u.beginPath(); u.arc(t.x, t.y, t.r + 3, 0, Math.PI * 2); u.fill();
      u.fillStyle = cur ? GOLD : open ? '#ecdcb6' : '#7a6e5e'; u.beginPath(); u.arc(t.x, t.y, t.r, 0, Math.PI * 2); u.fill();
      H.drawText(u, String(i + 1), t.x, t.y - 17, { size: 28, color: cur ? '#3a1e08' : open ? '#5a3a22' : '#4a4038', align: 'center', font: H.FONT_SERIF });
      if (open) H.drawText(u, cnt + '/5', t.x, t.y + 26, { size: 15, color: cnt === 5 ? '#9ad86a' : '#d8ccb0', outline: INK, ow: 2, align: 'center' });
      else if (!H.chapterOpen(i)) {
        // в разработка: катинарче и „скоро“
        const lx = t.x + t.r - 10, ly = t.y + t.r - 12;
        u.fillStyle = INK; u.fillRect(lx - 9, ly - 3, 20, 17); u.fillStyle = '#c9a24a'; u.fillRect(lx - 7, ly, 16, 12);
        u.fillStyle = INK; u.fillRect(lx - 4, ly - 9, 10, 3); u.fillRect(lx - 4, ly - 7, 3, 7); u.fillRect(lx + 3, ly - 7, 3, 7); u.fillRect(lx, ly + 4, 2, 4);
        H.drawText(u, 'скоро', t.x, t.y + 26, { size: 15, color: '#d8ccb0', outline: INK, ow: 2, align: 'center' });
      }
    });
    // стрелки към съседните глави
    const arrow = (b, txt, ok) => {
      u.globalAlpha = ok ? 0.9 : 0.35;
      u.fillStyle = INK; u.beginPath(); u.arc(b.x, b.y, b.r, 0, Math.PI * 2); u.fill();
      u.strokeStyle = ok ? GOLD : CREAM; u.lineWidth = 3; u.beginPath(); u.arc(b.x, b.y, b.r - 4, 0, Math.PI * 2); u.stroke();
      H.drawText(u, txt, b.x, b.y - 18, { size: 28, color: ok ? GOLD : CREAM, align: 'center' });
      u.globalAlpha = 1;
    };
    arrow(H.MAP_UI.prev, '◀', ch > 0);
    arrow(H.MAP_UI.next, '▶', ch < 4 && H.chapterFirst(ch + 1) < progress);
    // имената под местата
    for (let i = first; i < first + 5; i++) {
      const n = H.MAP_NODES[i], open = i < progress, on = i === sel, cx = n.x * 2, y = n.y * 2 + (n.boss ? 34 : 30);
      const o1 = { size: 21, color: on ? '#ffd86a' : open ? GOLD : '#a09480', font: H.FONT_SERIF, align: 'center' }, o2 = { size: 18, color: on ? '#ffffff' : open ? CREAM : '#a09480', align: 'center' };
      const w = Math.max(H.text(n.code, o1).tw, H.text(n.name, o2).tw) + 20;
      u.fillStyle = on ? 'rgba(40,24,10,0.88)' : 'rgba(14,10,6,0.72)'; u.fillRect(cx - w / 2, y - 2, w, 52);
      if (on) { u.fillStyle = GOLD; u.fillRect(cx - w / 2, y - 2, w, 2); u.fillRect(cx - w / 2, y + 48, w, 2); }
      H.drawText(u, n.code, cx, y, o1);
      H.drawText(u, n.name, cx, y + 26, o2);
    }
    // сведения за избраното ниво
    const n = H.MAP_NODES[sel], st = H.progress.stats && H.progress.stats[sel];
    u.fillStyle = 'rgba(10,8,6,0.78)'; u.fillRect(0, 470, 1280, 250);
    u.fillStyle = '#c9a24a'; u.fillRect(0, 470, 1280, 2);
    H.drawText(u, 'Ниво ' + n.code + ': ' + n.name, 640, 482, { size: 34, color: CREAM, outline: INK, ow: 3, align: 'center', font: H.FONT_SERIF });
    H.drawText(u, n.goal, 640, 526, { size: 22, color: '#e8dcc0', outline: INK, ow: 2, align: 'center' });
    const bossLine = n.bossName ? (n.boss ? 'Финален бос: ' : n.bossMini ? 'Минибос: ' : 'Бос: ') + n.bossName : '';
    const stLine = st ? 'Най-много жълтици ' + (st.coins || 0) + ', тайни пътеки ' + st.secrets + '/' + st.secretsTotal : 'Още не е минато';
    H.drawText(u, bossLine + (bossLine ? '   ·   ' : '') + stLine, 640, 562, { size: 20, color: n.boss ? '#ff9a6a' : GOLD, outline: INK, ow: 2, align: 'center' });
    H.drawText(u, H.touchMode ? 'Докосни място, после Тръгни' : '◀ ▶ ниво   ▲ ▼ глава', 1236, 640, { size: 20, color: '#d8ccb0', outline: INK, ow: 2, align: 'right' });
  };

  // ---------- сензорни бутони ----------
  H.TOUCH = [
    { id: 'left', x: 120, y: 612, r: 74, icon: '◀' },
    { id: 'right', x: 290, y: 612, r: 74, icon: '▶' },
    { id: 'jump', x: 1160, y: 610, r: 82, icon: '▲' },
    { id: 'attack', x: 1000, y: 640, r: 58, icon: 'saber' },
    { id: 'throw', x: 1050, y: 480, r: 50, icon: 'stones' },
    { id: 'interact', x: 880, y: 660, r: 46, icon: 'E' },
    { id: 'whistle', x: 1180, y: 440, r: 46, icon: '♪' },
    { id: 'down', x: 205, y: 486, r: 44, icon: '▼' },
    { id: 'shoot', x: 900, y: 530, r: 46, icon: 'rifle', need: 'rifle' },
    { id: 'pause', x: 1226, y: 56, r: 36, icon: 'II' },
  ];
  // подсказките на телефон говорят за бутоните на екрана
  H.keyText = function (s) {
    if (!s) return s;
    if (H.tr) s = H.tr(s);
    if (!H.touchMode) return s;
    if (H.lang === 'en' && H.keyTextEn) return H.keyTextEn(s);
    return s.replace('Q е сабята, R хвърля камък', 'бутонът със сабята сече, а бутонът с камъните хвърля')
      .replace('G - изстрел', 'Бутонът с пушката - изстрел')
      .replace('Q - удар със сабя. R - хвърляне на камък', 'Сабята на екрана сече, бутонът с камъните хвърля')
      .replace('Q - удар със сабята', 'Бутонът със сабята - удар')
      .replace('← → или A / D', '◀ ▶').replace(/↓ \+ Space/g, '▼ + ▲').replace(/Space/g, '▲').replace('Кратко натискане', 'Кратко докосване')
      .replace(/\(F\)/g, '(♪)').replace(/ с F\b/g, ' с бутона ♪').replace(/^F - /, '♪ - ').replace(/Натисни E/g, 'Докосни E').replace('(E)', '(бутона E)').replace(/натисни E/g, 'докосни E');
  };
  // кой сензорен бутон се вижда сега (бутонът за пушката - само щом Стоян я има)
  H.touchVisible = (b) => !b.need || (b.need === 'rifle' && H.app && H.app.game && H.app.game.player.hasRifle);
  H.drawTouch = function (u, held, stones, ammo) {
    const pic = (ic, b, z) => u.drawImage(ic.c, b.x - (ic.w * z) / 2, b.y - (ic.h * z) / 2, ic.w * z, ic.h * z);
    for (const b of H.TOUCH) {
      if (!H.touchVisible(b)) continue;
      const on = held[b.id];
      u.globalAlpha = on ? 0.62 : 0.38;
      u.fillStyle = INK; u.beginPath(); u.arc(b.x, b.y, b.r, 0, Math.PI * 2); u.fill();
      u.globalAlpha = on ? 0.9 : 0.6;
      u.strokeStyle = on ? GOLD : CREAM; u.lineWidth = 4; u.beginPath(); u.arc(b.x, b.y, b.r - 4, 0, Math.PI * 2); u.stroke();
      u.globalAlpha = on ? 1 : 0.8;
      if (b.id === 'whistle') pic(H.ICON.whistle, b, 5);
      else if (b.id === 'attack') pic(H.ICON.saber, b, 5);
      else if (b.id === 'shoot') {
        u.globalAlpha = ammo ? (on ? 1 : 0.8) : 0.35; pic(H.ICON.rifle, b, 3.4);
        H.drawText(u, String(ammo || 0), b.x + b.r * 0.5, b.y + b.r * 0.15, { size: 22, color: CREAM, outline: INK, ow: 2, align: 'center' });
      }
      else if (b.id === 'throw') {
        u.globalAlpha = stones ? (on ? 1 : 0.8) : 0.35; pic(H.ICON.stones, b, 5);
        H.drawText(u, String(stones || 0), b.x + b.r * 0.55, b.y + b.r * 0.1, { size: 24, color: CREAM, outline: INK, ow: 2, align: 'center' });
      } else H.drawText(u, b.icon, b.x, b.y - b.r * 0.42, { size: Math.round(b.r * 0.7), color: CREAM, outline: INK, ow: 2, align: 'center' });
      u.globalAlpha = 1;
    }
  };

  // ---------- кадри на клавиши (за екрана "Управление") ----------
  H.drawKey = function (u, label, x, y) {
    const o = { size: 24, color: INK };
    const t = H.text(label, o), w = Math.max(44, t.tw + 24), h = 44;
    u.fillStyle = INK; u.fillRect(x - 3, y - 3, w + 6, h + 9);
    u.fillStyle = '#c8b898'; u.fillRect(x, y + 4, w, h);
    u.fillStyle = '#f2e8d0'; u.fillRect(x, y, w, h - 2);
    u.drawImage(t.c, Math.round(x + w / 2 - t.tw / 2 - t.ow - 1), y + 8);
    return w;
  };
})();
