// Хайдути - светът: материали, терен, сгради, фонове на слоеве и анимирани елементи
'use strict';
(function () {
  const H = window.H, C = H.col, T = 16;
  const P4 = (arr) => arr.map(C); // палитра от 4 стъпки: тъмно, основа, светло, отблясък

  // ---------- теми ----------
  const TH = (H.THEMES = {
    village: {
      outline: '#24170f',
      cobble: { mortar: '#4a453e', stones: [P4(['#6f6a60', '#8f897d', '#aaa498', '#c9c3b5']), P4(['#776f62', '#978d7c', '#b2a894', '#cfc5b0']), P4(['#686460', '#86827c', '#a19d96', '#bdb9b1'])], rowH: [4, 6], w: [5, 9], round: 2.2 },
      wall: { mortar: '#3e3933', stones: [P4(['#6c675d', '#8c867a', '#a7a194', '#c4beb0']), P4(['#73695a', '#958974', '#b0a48c', '#cbbfa6']), P4(['#5f5c58', '#7c7974', '#97948e', '#b2afa8'])], rowH: [7, 11], w: [9, 17], round: 2.6 },
      fence: { mortar: '#3a352f', stones: [P4(['#6e695f', '#8f897d', '#aca69a', '#c9c3b6']), P4(['#7a6f5e', '#9b8f79', '#b7ab93', '#d0c4ab']), P4(['#63605a', '#827e77', '#9e9a93', '#b9b5ad'])], rowH: [5, 7], w: [7, 13], round: 3.2 },
      earth: ['#4a3122', '#5e4029', '#72513a', '#86654a'],
      rock: ['#4e4a46', '#66625a', '#7e7a70', '#969288', '#b0aca2'],
      back: { mortar: '#2a2420', stones: [P4(['#3d3833', '#4b4640', '#57524b', '#625d55'])], rowH: [6, 9], w: [9, 15], round: 2.6 },
      grass: ['#2f5a2a', '#447a34', '#5f9a3e', '#86b85a'], moss: ['#4f7a30', '#6f9a3e', '#8fb24e'],
      flowers: ['#e86aa0', '#f4f0e8', '#f2c94a', '#c94a6a'],
      water: ['#1f4a5e', '#2d6a7a', '#4a92a0', '#9fd2d8', '#e8f6f4'],
      light: 'sunset',
    },
    forest: {
      outline: '#1a1610',
      cobble: { mortar: '#3a2a1e', stones: [P4(['#4a3a2a', '#5e4a36', '#735c44', '#8a7254'])], rowH: [4, 6], w: [5, 9], round: 2.2 },
      wall: { mortar: '#2c2620', stones: [P4(['#5c6064', '#767b80', '#8f9499', '#a9aeb2']), P4(['#585a52', '#72746a', '#8a8c82', '#a3a59a'])], rowH: [8, 13], w: [12, 22], round: 2.4 },
      fence: { mortar: '#2c2620', stones: [P4(['#5c6064', '#767b80', '#8f9499', '#a9aeb2']), P4(['#585a52', '#72746a', '#8a8c82', '#a3a59a'])], rowH: [6, 9], w: [9, 16], round: 2.8 },
      rock: ['#4a4e54', '#62676d', '#7b8086', '#959a9f', '#b2b6ba'],
      earth: ['#3a2a1e', '#4a3627', '#5c4532', '#6e5440'],
      back: { mortar: '#141210', stones: [P4(['#26282a', '#303336', '#3a3d40', '#45484b'])], rowH: [8, 13], w: [12, 22], round: 2.4 },
      grass: ['#2a5226', '#3f7a2e', '#5f9a3e', '#8cc45a'], moss: ['#3f6a2a', '#5a8a34', '#7aa848'],
      flowers: ['#f4f0e8', '#f2d04a', '#a87ad8', '#e86a8a'],
      water: ['#173e4a', '#24606a', '#3f8a94', '#8fcfd4', '#e2f6f2'],
      light: 'day',
    },
    fortress: {
      outline: '#100e14',
      cobble: { mortar: '#26242c', stones: [P4(['#3e3b46', '#504c58', '#625e6a', '#77737e']), P4(['#433f48', '#56515b', '#69646e', '#7d7882'])], rowH: [5, 7], w: [10, 16], round: 5 },
      wall: { mortar: '#24222a', stones: [P4(['#45424e', '#585463', '#6c6877', '#827e8c']), P4(['#4a4550', '#5e5864', '#726c78', '#88828e']), P4(['#403e48', '#52505c', '#66636f', '#7b7884'])], rowH: [8, 8], w: [14, 24], round: 7 },
      fence: { mortar: '#24222a', stones: [P4(['#45424e', '#585463', '#6c6877', '#827e8c']), P4(['#4a4550', '#5e5864', '#726c78', '#88828e'])], rowH: [8, 8], w: [12, 20], round: 7 },
      earth: ['#24222a', '#302d36', '#3c3842', '#48444e'],
      back: { mortar: '#15141a', stones: [P4(['#25232b', '#2d2b34', '#35333d', '#3e3b46'])], rowH: [8, 8], w: [14, 24], round: 7 },
      grass: ['#1e3a2a', '#2a4e34', '#3a6a40', '#4e8450'], moss: ['#2a4a30', '#3a5e3a', '#4a7244'],
      flowers: ['#c8c0d8', '#8a7ab8', '#d8b04a', '#a84a5a'],
      water: ['#101e30', '#1a3048', '#2a4a68', '#6a8ab0', '#c8d8f0'],
      light: 'night',
    },
    mountain: {
      outline: '#1a2030', top: 'earth', deep: 'rock',
      cobble: { mortar: '#2c2a2c', stones: [P4(['#4a4a50', '#5e5e66', '#76767e', '#8e8e96'])], rowH: [4, 6], w: [5, 9], round: 2.2 },
      wall: { mortar: '#262a34', stones: [P4(['#4e5666', '#646e80', '#7c8698', '#96a0b0']), P4(['#4a5060', '#5e6676', '#767e8e', '#8e96a6'])], rowH: [8, 12], w: [12, 20], round: 2.6 },
      fence: { mortar: '#262a34', stones: [P4(['#4e5666', '#646e80', '#7c8698', '#96a0b0'])], rowH: [6, 9], w: [9, 15], round: 2.8 },
      rock: ['#3e4656', '#525c6e', '#687284', '#808a9c', '#9ea8b8'],
      earth: ['#38302c', '#463c36', '#544842', '#62564e'],
      back: { mortar: '#14161e', stones: [P4(['#262a36', '#2e3340', '#363c4a', '#404656'])], rowH: [8, 12], w: [12, 20], round: 2.4 },
      grass: ['#4a4a32', '#5e5e40', '#76764e', '#90905e'], moss: ['#44523e', '#56664e', '#6a7a60'],
      flowers: ['#e8eef6', '#c8d4e8', '#a8b8d8', '#f0d8e8'],
      water: ['#1a3048', '#2a4a66', '#4a7090', '#a8cce4', '#eef8ff'],
      light: 'day', snow: true,
    },
    monastery: {
      outline: '#2a1c14', top: 'cobble', deep: 'wall',
      cobble: { mortar: '#5a4c3c', stones: [P4(['#8a7c66', '#a6967c', '#c0b094', '#d6c8aa']), P4(['#847662', '#a09078', '#baaa8e', '#d0c2a4'])], rowH: [5, 7], w: [10, 18], round: 4 },
      wall: { mortar: '#6a5c4c', stones: [P4(['#a8987e', '#c4b496', '#dacbae', '#ece0c6']), P4(['#9a8a72', '#b6a68a', '#cebea2', '#e2d4ba'])], rowH: [7, 10], w: [12, 20], round: 3.4 },
      fence: { mortar: '#6a5c4c', stones: [P4(['#a8987e', '#c4b496', '#dacbae', '#ece0c6']), P4(['#9a8a72', '#b6a68a', '#cebea2', '#e2d4ba'])], rowH: [7, 10], w: [12, 20], round: 3.4 },
      rock: ['#5a5248', '#706658', '#887c6c', '#a09482', '#b8ac98'],
      earth: ['#4a3626', '#5c4430', '#6e543c', '#80644a'],
      back: { mortar: '#2a2018', stones: [P4(['#3e3428', '#4a3e30', '#564a3a', '#625444'])], rowH: [7, 10], w: [12, 20], round: 3 },
      grass: ['#2f5a2a', '#447a34', '#5f9a3e', '#86b85a'], moss: ['#4f7a30', '#6f9a3e', '#8fb24e'],
      flowers: ['#e86aa0', '#f4f0e8', '#f2c94a', '#c94a6a'],
      water: ['#1f4a5e', '#2d6a7a', '#4a92a0', '#9fd2d8', '#e8f6f4'],
      light: 'sunset',
    },
    camp: {
      outline: '#0e0c12', top: 'earth', deep: 'rock',
      cobble: { mortar: '#1e1a1c', stones: [P4(['#3a3436', '#4a4446', '#5a5456', '#6a6466'])], rowH: [4, 6], w: [5, 9], round: 2.2 },
      wall: { mortar: '#1c1a20', stones: [P4(['#3a3842', '#4c4956', '#5e5b68', '#726f7c'])], rowH: [8, 12], w: [12, 20], round: 2.6 },
      fence: { mortar: '#1c1a20', stones: [P4(['#3a3842', '#4c4956', '#5e5b68', '#726f7c'])], rowH: [6, 9], w: [9, 15], round: 2.8 },
      rock: ['#2c2a32', '#3a3842', '#4a4854', '#5c5a66', '#6e6c78'],
      earth: ['#2a2220', '#352b28', '#403430', '#4c3e38'],
      back: { mortar: '#100e10', stones: [P4(['#201c1e', '#282426', '#302b2e', '#383336'])], rowH: [8, 12], w: [12, 20], round: 2.4 },
      grass: ['#1e3026', '#2a3e30', '#3a503c', '#4c644a'], moss: ['#2a3a2e', '#3a4a3a', '#4a5a46'],
      flowers: ['#a89aba', '#7a6a9a', '#c8a050', '#8a4a5a'],
      water: ['#101e30', '#1a3048', '#2a4a68', '#6a8ab0', '#c8d8f0'],
      light: 'night',
    },
  });
  // Каменната клисура: светъл варовик, зеленикава река, трева по ръбовете
  TH.gorge = {
    outline: '#22201a', top: 'earth', deep: 'rock',
    cobble: { mortar: '#4a453c', stones: [P4(['#8a8476', '#a49e8e', '#bcb6a4', '#d4cebc'])], rowH: [4, 6], w: [5, 9], round: 2.2 },
    wall: { mortar: '#4a453c', stones: [P4(['#8e887a', '#aaa494', '#c4bead', '#dcd6c4']), P4(['#857f70', '#a09a8a', '#b9b3a2', '#d0caba'])], rowH: [8, 13], w: [12, 22], round: 2.4 },
    fence: { mortar: '#4a453c', stones: [P4(['#8e887a', '#aaa494', '#c4bead', '#dcd6c4']), P4(['#857f70', '#a09a8a', '#b9b3a2', '#d0caba'])], rowH: [6, 9], w: [9, 16], round: 2.8 },
    rock: ['#6a6458', '#8a8474', '#a8a290', '#c4beab', '#dcd7c6'],
    earth: ['#4a3a28', '#5c4832', '#6e583e', '#80684c'],
    back: { mortar: '#26221c', stones: [P4(['#3e3a32', '#4a463c', '#565146', '#625d51'])], rowH: [8, 13], w: [12, 22], round: 2.4 },
    grass: ['#2e5426', '#447a30', '#62983c', '#8cc058'], moss: ['#4a6e2e', '#628a3a', '#7ea64a'],
    flowers: ['#f4f0e8', '#f2d04a', '#d86a8a', '#a87ad8'],
    water: ['#164a48', '#226a64', '#3a928a', '#8fd4c8', '#e2f6f0'],
    light: 'day',
  };
  // какво стои най-отгоре и по-надолу при '#'
  TH.village.top = 'cobble'; TH.village.deep = 'wall';
  TH.forest.top = 'earth'; TH.forest.deep = 'forest';
  TH.fortress.top = 'cobble'; TH.fortress.deep = 'wall';

  // ---------- текстури ----------
  function splitSum(total, a, b, r) {
    const out = []; let rem = total;
    while (rem > 0) { let h = r.int(a, b); if (rem - h < a) h = rem; out.push(h); rem -= h; }
    return out;
  }
  function stoneTex(W, Hh, seed, o) {
    const pb = new H.PB(W, Hh), r = H.rng(seed);
    pb.rect(0, 0, W, Hh, C(o.mortar));
    const setW = (x, y, c) => { pb.d[(((y % Hh) + Hh) % Hh) * W + (((x % W) + W) % W)] = c; };
    let y = 0;
    for (const rh of splitSum(Hh, o.rowH[0], o.rowH[1], r)) {
      let x = r.int(0, W - 1);
      for (const sw of splitSum(W, o.w[0], o.w[1], r)) {
        const pal = r.pick(o.stones), iw = sw - 1, ih = rh - 1, p = o.round, cx = (iw - 1) / 2, cy = (ih - 1) / 2;
        const tint = r() < 0.15 ? -1 : r() < 0.12 ? 1 : 0;
        for (let j = 0; j < ih; j++)
          for (let i = 0; i < iw; i++) {
            const nx = (i - cx) / (iw / 2 + 0.2), ny = (j - cy) / (ih / 2 + 0.2);
            const d = Math.pow(Math.abs(nx), p) + Math.pow(Math.abs(ny), p);
            if (d > 1) continue;
            const e = Math.min(1, d * 1.4 + 0.15);
            let L = 0.52 - ny * 0.5 * e + nx * 0.12 * e + (H.hash2(x + i, y + j, seed) - 0.5) * 0.28;
            let idx = L < 0.24 ? 0 : L < 0.56 ? 1 : L < 0.8 ? 2 : 3;
            idx = H.clamp(idx + tint, 0, 3);
            setW(x + i, y + j, pal[idx]);
          }
        x += sw;
      }
      y += rh;
    }
    return pb;
  }
  // безшевен шум
  function seamless(W, Hh, fn) { return (x, y) => { const u = x / W, v = y / Hh; return fn(x, y) * (1 - u) * (1 - v) + fn(x - W, y) * u * (1 - v) + fn(x, y - Hh) * (1 - u) * v + fn(x - W, y - Hh) * u * v; }; }
  function earthTex(W, Hh, seed, cols, pebbles) {
    const pb = new H.PB(W, Hh), r = H.rng(seed), pal = cols.map(C);
    const n = seamless(W, Hh, (x, y) => H.fbm2(x / 14, y / 9, seed, 3));
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const v = n(x, y) + (H.bayer(x, y) - 0.5) * 0.14;
      pb.d[y * W + x] = pal[v < 0.38 ? 0 : v < 0.52 ? 1 : v < 0.64 ? 2 : 3];
    }
    if (pebbles) for (let i = 0; i < (W * Hh) / 90; i++) {
      const x = r.int(0, W - 1), y = r.int(0, Hh - 1), pc = P4(r.pick(pebbles));
      const s = r.int(1, 2);
      for (let j = 0; j <= s; j++) for (let k = 0; k <= s + 1; k++) pb.set((x + k) % W, (y + j) % Hh, pc[j === 0 ? 2 : j === s ? 0 : 1]);
    }
    return pb;
  }
  function rockTex(W, Hh, seed, cols) {
    const pb = new H.PB(W, Hh), r = H.rng(seed), pal = cols.map(C);
    const n = seamless(W, Hh, (x, y) => H.fbm2(x / 22, y / 12, seed, 4));
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      let v = n(x, y) + Math.sin(y * 0.45 + n(x, y) * 6) * 0.06 + (H.bayer(x, y) - 0.5) * 0.1;
      pb.d[y * W + x] = pal[H.clamp(Math.floor((v - 0.2) * 7), 0, pal.length - 1)];
    }
    // пукнатини
    for (let i = 0; i < 14; i++) {
      let x = r.int(0, W - 1), y = r.int(0, Hh - 1);
      const len = r.int(6, 18);
      for (let k = 0; k < len; k++) {
        pb.d[((y % Hh + Hh) % Hh) * W + ((x % W + W) % W)] = pal[0];
        pb.d[((y % Hh + Hh) % Hh) * W + (((x + 1) % W + W) % W)] = pal[Math.min(pal.length - 1, 3)];
        y += r() < 0.7 ? 1 : 0; x += r() < 0.33 ? -1 : r() < 0.5 ? 1 : 0;
      }
    }
    return pb;
  }

  // ---------- готови текстури за ниво ----------
  function themeTex(themeName) {
    const t = TH[themeName];
    if (t._tex) return t._tex;
    const X = {};
    X.cobble = stoneTex(128, 32, 11, t.cobble);
    X.wall = stoneTex(128, 96, 23, t.wall);
    X.fence = stoneTex(128, 64, 37, t.fence);
    X.back = stoneTex(128, 96, 41, t.back);
    X.earth = earthTex(128, 64, 53, t.earth, [['#4a453e', '#6a645a', '#857e72', '#a09888']]);
    if (t.rock) X.rock = rockTex(128, 128, 67, t.rock);
    else X.rock = X.wall;
    // лед: студени отблясъци и пукнатини
    X.ice = (() => {
      const pb = new H.PB(64, 64), c = P4(['#5e98c0', '#8cc0e0', '#b8dcf0', '#e6f6ff']);
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
        const v = 0.45 + Math.sin((x + y) * 0.22) * 0.12 + (H.noise2(x / 9, y / 9, 3) - 0.5) * 0.5 + (H.bayer(x, y) - 0.5) * 0.15;
        pb.d[y * 64 + x] = c[v > 0.72 ? 3 : v > 0.5 ? 2 : v > 0.3 ? 1 : 0];
      }
      const r = H.rng(8);
      for (let i = 0; i < 6; i++) { let x = r.int(0, 63), y = r.int(0, 63); for (let k = 0; k < 10; k++) { pb.set(x & 63, y & 63, c[0]); x += r() < 0.5 ? 1 : -1; y += 1; } }
      return pb;
    })();
    // дълбок сняг: меки бели преспи със синкави сенки
    X.snow = (() => {
      const pb = new H.PB(64, 64), c = P4(['#a8b8d0', '#cdd8e6', '#e6eef6', '#ffffff']);
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = 0.6 + (H.noise2(x / 12, y / 8, 9) - 0.5) * 0.6 + (H.bayer(x, y) - 0.5) * 0.12 - (y % 16) / 80; pb.d[y * 64 + x] = c[v > 0.78 ? 3 : v > 0.56 ? 2 : v > 0.36 ? 1 : 0]; }
      return pb;
    })();
    // палисада: вертикални колове
    X.stakes = (() => {
      const pb = new H.PB(16, 16), c = P4(['#2e1c10', '#4a2e1a', '#6a4426', '#8a5c34']);
      for (let x = 0; x < 16; x++) { const k = x % 6; for (let y = 0; y < 16; y++) pb.d[y * 16 + x] = k === 5 ? c[0] : k === 0 ? c[1] : k === 1 ? c[3] : (H.hash2(x, y >> 1, 4) < 0.15 ? c[1] : c[2]); }
      for (let x = 0; x < 16; x += 6) for (let y = 4; y < 16; y += 7) pb.set(x + 2, y, c[0]);
      return pb;
    })();
    t._tex = X;
    return X;
  }

  // ---------- рисуване на терена ----------
  // lv: { cols, rows, g (колизии), m (материал: символи), theme }
  H.buildLevelArt = function (lv) {
    const t = TH[lv.theme], X = themeTex(lv.theme);
    const W = lv.cols * T, Hh = lv.rows * T;
    const back = new H.PB(W, Hh), front = new H.PB(W, Hh);
    // материал на тайните клетки (рисуват се като истинска стена, после се изрязват като капак)
    const xMat = {};
    for (const s of lv.secrets || []) for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) xMat[(s.y + j) * lv.cols + s.x + i] = s.mat || 'S';
    const raw = (tx, ty) => (tx < 0 || ty < 0 || tx >= lv.cols || ty >= lv.rows ? (ty >= lv.rows ? '#' : '.') : lv.m[ty * lv.cols + tx]);
    const M = (tx, ty) => { const ch = raw(tx, ty); return ch === 'X' ? xMat[ty * lv.cols + tx] || 'S' : ch; };
    const isSolidCh = (ch) => ch === '#' || ch === 'S' || ch === 'R' || ch === 'W' || ch === 'I' || ch === 'N' || ch === 'P';
    const copyTile = (pb, tex, tx, ty) => {
      const px = tx * T, py = ty * T;
      for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) pb.d[(py + j) * W + px + i] = tex.d[((py + j) % tex.h) * tex.w + ((px + i) % tex.w)];
    };
    // 1) задни стени (мазета, пещери, вътрешни стени)
    for (let ty = 0; ty < lv.rows; ty++) for (let tx = 0; tx < lv.cols; tx++) if (raw(tx, ty) === 'b') copyTile(back, X.back, tx, ty);
    // 2) задни декори и сгради (фасадите върху плътни клетки се рисуват след терена)
    const POST = { konak: 1, arch: 1, church: 1, debris: 1, scorch: 1, tower: 1, chimney: 1, dovecote: 1 };
    for (const d of lv.decor || []) if (!d.front && !POST[d.t] && H.DECOR[d.t]) H.DECOR[d.t](back, d, lv, t);
    // 3) терен
    const depthAbove = (tx, ty) => { let d = 0; while (d < 6 && isSolidCh(M(tx, ty - d - 1)) && M(tx, ty - d - 1) === M(tx, ty)) d++; return d; };
    for (let ty = 0; ty < lv.rows; ty++) for (let tx = 0; tx < lv.cols; tx++) {
      const ch = M(tx, ty);
      if (!isSolidCh(ch)) continue;
      let tex = X.wall;
      if (ch === '#') {
        const d = depthAbove(tx, ty);
        tex = d === 0 ? (t.top === 'earth' ? X.earth : X.cobble) : t.deep === 'forest' ? (d < 2 ? X.earth : X.rock) : t.deep === 'rock' ? (d < 1 ? X.earth : X.rock) : X.wall;
      }
      else if (ch === 'S') tex = X.fence;
      else if (ch === 'R') tex = X.rock;
      else if (ch === 'I') tex = X.ice;
      else if (ch === 'N') tex = X.snow;
      else if (ch === 'P') tex = X.stakes;
      else if (ch === 'W') { drawCrate(back, tx * T, ty * T); continue; }
      copyTile(back, tex, tx, ty);
      // заострени колове на палисадата
      if (ch === 'P' && !isSolidCh(M(tx, ty - 1))) for (let i = 0; i < T; i++) { const k = i % 6, h = k < 3 ? k * 2 : (5 - k) * 2; for (let j = 1; j <= h; j++) back.set(tx * T + i, ty * T - j, X.stakes.d[(j % 8) * X.stakes.w + (i % X.stakes.w)]); }
      // мъх и лишеи по скалите в гората
      if (lv.theme === 'forest' && ch === 'R' && H.hash2(tx, ty, 404) < 0.16) {
        const mc = t.moss.map(C), cx = tx * T + 8, cy = ty * T + 8, rr = 3 + H.hash2(tx, ty, 405) * 5;
        for (let y = Math.floor(cy - rr); y <= cy + rr; y++) for (let x = Math.floor(cx - rr * 1.4); x <= cx + rr * 1.4; x++) {
          const dx = (x - cx) / 1.4, dy = y - cy, n = H.hash2(x, y, 406);
          if (dx * dx + dy * dy < rr * rr * (0.6 + n * 0.5)) back.set(x, y, mc[n < 0.3 ? 0 : n < 0.75 ? 1 : 2]);
        }
      }
    }
    // 4) ръбове: контур, светлина отгоре, трева
    const oc = C(t.outline), r = H.rng(lv.seed || 5);
    const solidAt = (tx, ty) => isSolidCh(M(tx, ty));
    for (let ty = 0; ty < lv.rows; ty++) for (let tx = 0; tx < lv.cols; tx++) {
      const ch = M(tx, ty);
      if (!isSolidCh(ch) || ch === 'W') continue;
      const px = tx * T, py = ty * T;
      const up = !solidAt(tx, ty - 1), dn = !solidAt(tx, ty + 1), lf = !solidAt(tx - 1, ty), rt = !solidAt(tx + 1, ty);
      if (up) for (let i = 0; i < T; i++) { back.set(px + i, py, oc); back.set(px + i, py + 1, H.u32shade(back.get(px + i, py + 1), 0.28)); }
      if (lf) for (let j = 0; j < T; j++) { back.set(px, py + j, oc); back.set(px + 1, py + j, H.u32shade(back.get(px + 1, py + j), -0.2)); }
      if (rt) for (let j = 0; j < T; j++) { back.set(px + T - 1, py + j, oc); back.set(px + T - 2, py + j, H.u32shade(back.get(px + T - 2, py + j), -0.25)); }
      if (dn) for (let i = 0; i < T; i++) { back.set(px + i, py + T - 1, oc); back.set(px + i, py + T - 2, H.u32shade(back.get(px + i, py + T - 2), -0.3)); }
      if (up && lf) { back.set(px, py, 0); back.set(px + 1, py, oc); back.set(px, py + 1, oc); }
      if (up && rt) { back.set(px + T - 1, py, 0); back.set(px + T - 2, py, oc); back.set(px + T - 1, py + 1, oc); }
      if (up) topDecor(back, front, px, py, ch, lv, t, r, lf, rt);
      else if (t.light !== 'night' && !t.snow && (lf || rt) && r() < 0.08) hangVine(back, lf ? px + 1 : px + T - 3, py, t, r);
    }
    for (const d of lv.decor || []) if (POST[d.t] && H.DECOR[d.t]) H.DECOR[d.t](back, d, lv, t);
    // 5) еднопосочни платформи, мостове, трупи, тръни, вода
    drawPlatforms(back, front, lv, t, r);
    // сняг по всички горни ръбове (покриви, скали, борове, дъски)
    if (t.snow) snowPass(back);
    // 6) предни декори
    for (const d of lv.decor || []) if (d.front && H.DECOR[d.t]) H.DECOR[d.t](front, d, lv, t);
    // 7) тайни капаци: изрязват се от готовата стена, а отдолу остава проходът
    const secrets = [], dark = C('#0e0b08');
    for (const s of lv.secrets || []) {
      const pb = new H.PB(s.w * T, s.h * T);
      for (let y = 0; y < pb.h; y++) for (let x = 0; x < pb.w; x++) pb.d[y * pb.w + x] = back.d[(s.y * T + y) * W + s.x * T + x];
      const open = (tx, ty) => !solidAt(tx, ty);
      for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
        const tx = s.x + i, ty = s.y + j, px = i * T, py = j * T;
        if (s.vines && (open(tx - 1, ty) || open(tx + 1, ty))) for (let k = 0; k < T; k += 2) { const len = 8 + Math.floor(H.hash2(tx * T + k, ty, 9) * 10); for (let q = 0; q < len; q++) pb.set(px + k + ((q >> 2) & 1), py + q, C(t.grass[(k + q) % 3 === 0 ? 3 : (k >> 1) % 2 ? 1 : 2])); }
        // вътрешността на прохода
        copyTile(back, X.back, tx, ty);
        const X0 = tx * T, Y0 = ty * T, inX = (a, b) => raw(a, b) === 'X';
        if (!inX(tx, ty - 1) && solidAt(tx, ty - 1)) for (let k = 0; k < T; k++) { back.set(X0 + k, Y0, dark); back.set(X0 + k, Y0 + 1, dark); back.set(X0 + k, Y0 + 2, H.u32shade(back.get(X0 + k, Y0 + 2), -0.4)); }
        if (!inX(tx - 1, ty) && solidAt(tx - 1, ty)) for (let k = 0; k < T; k++) back.set(X0, Y0 + k, dark);
        if (!inX(tx + 1, ty) && solidAt(tx + 1, ty)) for (let k = 0; k < T; k++) back.set(X0 + T - 1, Y0 + k, dark);
      }
      s.cover = pb.toCanvas();
      secrets.push(s);
    }
    return { back: back.toCanvas(), front: front.toCanvas(), secrets };
  };

  function topDecor(back, front, px, py, ch, lv, t, r, lf, rt) {
    const g = t.grass.map(C), m = t.moss.map(C), fl = t.flowers.map(C);
    if (lv.theme === 'forest' && ch !== 'S') {
      // тревна ивица
      for (let i = 0; i < T; i++) {
        const d = 2 + Math.round(H.hash2(px + i, py, 4) * 2);
        for (let j = 0; j < d; j++) back.set(px + i, py + 1 + j, g[j === 0 ? 3 : j === 1 ? 2 : 1]);
        back.set(px + i, py + 1 + d, g[0]);
        if (ch === 'R' && H.hash2(px + i, py, 8) < 0.35) { back.set(px + i, py + 2 + d, m[0]); }
      }
      for (let i = 0; i < T; i += 1) if (H.hash2(px + i, py, 6) < 0.45) {
        const h = 1 + Math.floor(H.hash2(px + i, py, 7) * 4);
        for (let j = 1; j <= h; j++) front.set(px + i + (j > 2 && i & 1 ? 1 : 0), py - j + 1, g[j === h ? 3 : 2]);
      }
      if (r() < 0.12) { const fx = px + r.int(2, 13); front.set(fx, py - 3, fl[r.int(0, fl.length - 1)]); front.set(fx, py - 2, g[1]); }
      return;
    }
    if (lv.theme === 'fortress' || lv.theme === 'camp') {
      if (r() < 0.12) { const fx = px + r.int(1, 13); front.set(fx, py - 1, g[2]); front.set(fx + 1, py - 2, g[3]); front.set(fx - 1, py - 1, g[1]); }
      return;
    }
    // село: мъх по оградите, трева по краищата на улицата
    if (ch === 'S' || ch === 'R') {
      for (let i = 0; i < T; i++) {
        const d = H.hash2(px + i, py, 12) < 0.6 ? 1 + Math.round(H.hash2(px + i, py, 13) * 2) : 0;
        for (let j = 0; j < d; j++) back.set(px + i, py + 1 + j, m[2 - Math.min(2, j)]);
        if (H.hash2(px + i, py, 14) < 0.3) { const h = 1 + Math.floor(H.hash2(px + i, py, 15) * 3); for (let j = 1; j <= h; j++) front.set(px + i, py - j + 1, g[j === h ? 3 : 2]); }
      }
      if (r() < 0.25) { const fx = px + r.int(2, 13), c = fl[r.int(0, fl.length - 1)]; front.set(fx, py - 2, c); front.set(fx - 1, py - 3, c); front.set(fx + 1, py - 3, c); front.set(fx, py - 4, c); front.set(fx, py - 3, C('#f2d04a')); front.set(fx, py - 1, g[1]); }
    } else if (lf || rt || r() < 0.18) {
      for (let i = 0; i < T; i++) if (H.hash2(px + i, py, 16) < (((lf && i < 6) || (rt && i > 9)) ? 0.7 : 0.25)) {
        const h = 1 + Math.floor(H.hash2(px + i, py, 17) * 3);
        for (let j = 1; j <= h; j++) front.set(px + i, py - j + 1, g[j === h ? 3 : 2]);
      }
    }
  }
  function snowPass(pb) {
    const w = pb.w, h = pb.h, d = pb.d, s1 = C('#f6faff'), s2 = C('#dde8f4'), s3 = C('#b4c6dc');
    for (let x = 0; x < w; x++) {
      for (let y = 1; y < h; y++) {
        if (!d[y * w + x] || d[(y - 1) * w + x]) continue;
        const n = H.hash2(x >> 1, y, 61), th = 1 + Math.floor(n * 3);
        if (y > 1 && n > 0.45) d[(y - 1) * w + x] = s1;
        for (let k = 0; k < th && y + k < h; k++) if (d[(y + k) * w + x]) d[(y + k) * w + x] = k === th - 1 ? s3 : k === 0 ? s1 : s2;
      }
    }
  }
  function hangVine(pb, x, y, t, r) {
    const g = t.grass.map(C), len = r.int(5, 14);
    for (let j = 0; j < len; j++) { pb.set(x + ((j >> 2) & 1), y + j, g[j % 3 === 0 ? 3 : 1]); if (j % 4 === 2) pb.set(x + 2, y + j, g[2]); }
  }
  function drawCrate(pb, x, y) {
    const w1 = C('#8a5a32'), w2 = C('#6b4426'), w3 = C('#a8743f'), dk = C('#3a2414');
    pb.rect(x, y, T, T, w1);
    for (let j = 3; j < T; j += 4) pb.hline(x + 1, x + T - 2, y + j, w2);
    pb.rect(x, y, T, 2, w3); pb.rect(x, y, 2, T, w3); pb.rect(x + T - 2, y, 2, T, w2); pb.rect(x, y + T - 2, T, 2, w2);
    pb.line(x + 2, y + T - 3, x + T - 3, y + 2, w3); pb.line(x + 3, y + T - 3, x + T - 3, y + 3, w2);
    pb.rect(x, y, T, 1, dk); pb.rect(x, y + T - 1, T, 1, dk); pb.rect(x, y, 1, T, dk); pb.rect(x + T - 1, y, 1, T, dk);
    pb.set(x + 2, y + 2, dk); pb.set(x + T - 3, y + 2, dk); pb.set(x + 2, y + T - 3, dk); pb.set(x + T - 3, y + T - 3, dk);
  }

  function drawPlatforms(back, front, lv, t, r) {
    const M = (tx, ty) => (tx < 0 || ty < 0 || tx >= lv.cols || ty >= lv.rows ? '.' : lv.m[ty * lv.cols + tx]);
    const wd = P4(['#4a2e1a', '#7a4e2c', '#a06a3a', '#c48a52']), dk = C('#2e1c10');
    const wtr = t.water.map(C);
    for (let ty = 0; ty < lv.rows; ty++) {
      let tx = 0;
      while (tx < lv.cols) {
        const ch = M(tx, ty);
        if (ch !== '=' && ch !== '-' && ch !== 'L') { tx++; continue; }
        let e = tx; while (M(e + 1, ty) === ch) e++;
        const x0 = tx * T, x1 = (e + 1) * T, y = ty * T;
        if (ch === '=') {
          back.rect(x0, y, x1 - x0, 6, wd[1]);
          back.hline(x0, x1 - 1, y, wd[3]); back.hline(x0, x1 - 1, y + 1, wd[2]);
          back.hline(x0, x1 - 1, y + 5, wd[0]); back.hline(x0, x1 - 1, y + 6, dk);
          for (let x = x0 + 3; x < x1; x += 7 + ((x * 13) % 5)) back.set(x, y + 3, wd[0]);
          for (let x = x0; x < x1; x += 16) back.vline(x, y + 2, y + 4, wd[0]);
          back.set(x0, y, dk); back.set(x1 - 1, y, dk); back.vline(x0, y, y + 6, dk); back.vline(x1 - 1, y, y + 6, dk);
          // подпори
          const brace = (bx, dir) => { for (let k = 0; k < 7; k++) { back.set(bx + dir * k, y + 7 + k, wd[1]); back.set(bx + dir * k, y + 8 + k, wd[0]); } };
          if (!lv.noBraces) { brace(x0 + 3, 1); if (e > tx) brace(x1 - 4, -1); }
        } else if (ch === '-') {
          // мостче: дъски, колчета и въже
          for (let x = x0; x < x1; x++) {
            const k = Math.floor(x / 4) % 3, c = k === 0 ? wd[2] : k === 1 ? wd[1] : wd[3];
            back.vline(x, y, y + 4, c); back.set(x, y + 5, wd[0]); back.set(x, y + 6, dk);
            if (x % 4 === 3) back.vline(x, y + 1, y + 4, wd[0]);
          }
          back.hline(x0, x1 - 1, y, wd[3]);
          for (let x = x0 + 2; x < x1; x += 32) { back.rect(x, y - 13, 2, 13, wd[1]); back.vline(x, y - 13, y - 1, wd[2]); back.set(x, y - 14, dk); back.set(x + 1, y - 14, dk); }
          const rope = C('#c9a86a');
          for (let x = x0 + 2; x < x1 - 2; x++) { const ph = ((x - x0 - 2) % 32) / 32; back.set(x, y - 12 + Math.round(Math.sin(ph * Math.PI) * 3), rope); }
          // висящи дъски на скъсаните краища
          if (M(tx - 1, ty) === '.') { back.rect(x0 - 2, y + 2, 3, 8, wd[1]); back.vline(x0 - 2, y + 2, y + 9, wd[0]); }
          if (M(e + 1, ty) === '.') { back.rect(x1 - 1, y + 2, 3, 9, wd[1]); back.vline(x1 + 1, y + 2, y + 10, wd[0]); }
        } else if (ch === 'L') {
          // паднал ствол
          const bark = P4(['#3e2a1c', '#5a3e28', '#765236', '#94704c']);
          for (let x = x0; x < x1; x++) for (let j = 0; j < 11; j++) {
            const v = j / 10, n = H.hash2(x >> 1, j, 21);
            let c = v < 0.15 ? bark[3] : v < 0.4 ? bark[2] : v < 0.8 ? bark[1] : bark[0];
            if (n < 0.12) c = bark[0];
            back.set(x, y + j, c);
          }
          back.hline(x0, x1 - 1, y, dk); back.hline(x0, x1 - 1, y + 11, dk);
          for (let x = x0; x < x1; x++) if (H.hash2(x, y, 22) < 0.4) back.set(x, y + 1, C(t.moss[1]));
          const ring = (cx) => { back.ellipse(cx, y + 5.5, 3, 5.5, C('#b08a5a')); back.ellipse(cx, y + 5.5, 1.6, 3.2, C('#8a6a42')); back.set(cx, y + 5, C('#5a3e28')); };
          ring(x0 + 1); ring(x1 - 2);
          for (let x = x0 + 8; x < x1 - 8; x += 22) { back.line(x, y, x + 3, y - 4, bark[1]); back.set(x + 4, y - 5, C(t.grass[3])); back.set(x + 3, y - 5, C(t.grass[2])); }
        }
        tx = e + 1;
      }
    }
    // тръни
    for (let ty = 0; ty < lv.rows; ty++) for (let tx = 0; tx < lv.cols; tx++) if (M(tx, ty) === '%') {
      const x = tx * T, y = ty * T, st = [C('#2a3a1a'), C('#3e5226'), C('#5a3a2a')], th = C('#c9c0a0'), be = [C('#7a1a2a'), C('#1a1020'), C('#b02a3a')];
      for (let k = 0; k < 7; k++) {
        let px = x + r.int(0, 15), py = y + T - 1;
        const h = r.int(6, 13), dir = r() < 0.5 ? -1 : 1;
        for (let j = 0; j < h; j++) { front.set(px, py - j, st[j % 3 === 2 ? 2 : 0]); if (j % 3 === 1) { front.set(px + dir, py - j, th); } if (r() < 0.3) px += dir; }
        if (r() < 0.6) front.set(px, py - h, be[r.int(0, 2)]);
      }
      for (let i = 0; i < T; i++) for (let j = 0; j < 5; j++) if (H.hash2(x + i, y + j, 31) < 0.55) back.set(x + i, y + T - 1 - j, st[H.hash2(x + i, j, 32) < 0.5 ? 0 : 1]);
    }
    // вода под повърхността (повърхността се анимира)
    for (let ty = 0; ty < lv.rows; ty++) for (let tx = 0; tx < lv.cols; tx++) if (M(tx, ty) === '~') {
      const surf = M(tx, ty - 1) !== '~';
      for (let j = surf ? 3 : 0; j < T; j++) for (let i = 0; i < T; i++) {
        const x = tx * T + i, y = ty * T + j, depth = (ty * T + j) - (surf ? ty * T : 0);
        const v = H.clamp(0.75 - (surf ? j : j + 16) / 40, 0, 1) + (H.bayer(x, y) - 0.5) * 0.25 + Math.sin(x * 0.2 + y * 0.5) * 0.04;
        back.set(x, y, wtr[v > 0.6 ? 2 : v > 0.35 ? 1 : 0]);
      }
    }
  }

  // ---------- декори (сгради, предмети) ----------
  const D = (H.DECOR = {});
  const wood = () => P4(['#3a2416', '#5a3a22', '#7a5232', '#9a6c44']);
  const plaster = (light) => (light === 'night' ? P4(['#6a6680', '#8a86a0', '#a6a2ba', '#bdb9cc']) : light === 'day' ? P4(['#c8bea6', '#e0d6c0', '#f0e8d6', '#fbf6ea']) : P4(['#c6b597', '#e2d2b4', '#f0e2c6', '#fbefd8']));
  // керемиди: лице на покрива x0..x1 горе, X0..X1 долу
  function roofFace(pb, x0, x1, X0, X1, y0, y1, light) {
    const tl = light === 'night' ? P4(['#4a2228', '#6a3036', '#8a4046', '#a85458']) : P4(['#7a2a1a', '#a8402a', '#cc5a36', '#e88050']);
    const dk = C('#2e120c');
    for (let y = y0; y < y1; y++) {
      const v = (y - y0) / (y1 - y0), xa = Math.round(H.lerp(x0, X0, v)), xb = Math.round(H.lerp(x1, X1, v));
      const row = Math.floor((y - y0) / 4), ry = (y - y0) % 4;
      for (let x = xa; x <= xb; x++) {
        const tx = x + (row & 1) * 3, k = ((tx % 6) + 6) % 6, tileId = Math.floor(tx / 6) * 31 + row * 17;
        const var1 = H.hash2(tileId, row, 41);
        let c;
        if (ry === 3) c = k < 1 ? dk : tl[0];
        else if (ry === 0) c = k < 2 ? tl[3] : k < 5 ? tl[2] : tl[1];
        else if (ry === 1) c = k < 1 ? tl[2] : k < 5 ? tl[1] : tl[0];
        else c = k < 4 ? tl[1] : tl[0];
        if (var1 < 0.12 && ry < 3) c = H.u32shade(c, -0.15);
        else if (var1 > 0.92 && ry < 3) c = H.u32shade(c, 0.1);
        if (var1 > 0.97 && ry === 0) c = C('#6a7a3a');
        pb.set(x, y, c);
      }
      pb.set(xa, y, dk); pb.set(xb, y, dk);
    }
    // било
    for (let x = x0 - 1; x <= x1 + 1; x++) { pb.set(x, y0 - 1, tl[1]); pb.set(x, y0 - 2, (x >> 2) & 1 ? tl[2] : tl[1]); pb.set(x, y0 - 3, dk); pb.set(x, y0, tl[0]); }
    for (let x = X0; x <= X1; x++) pb.set(x, y1, dk);
  }
  function window1(pb, x, y, w, h, light, shutters) {
    const wd = wood(), glass = light === 'night' ? C('#e8a850') : C('#2e3e52'), gl = light === 'night' ? C('#ffd890') : C('#8fa8c2');
    pb.rect(x - 1, y - 1, w + 2, h + 2, wd[0]);
    pb.rect(x, y, w, h, glass);
    pb.vline(x + (w >> 1), y, y + h - 1, wd[1]); pb.hline(x, x + w - 1, y + (h >> 1), wd[1]);
    pb.set(x + 1, y + 1, gl); pb.set(x + (w >> 1) + 1, y + (h >> 1) + 1, gl);
    pb.rect(x - 1, y + h + 1, w + 2, 2, wd[2]); pb.hline(x - 1, x + w, y + h + 3, wd[0]);
    if (shutters) { const sc = C(shutters); pb.rect(x - 5, y - 1, 3, h + 2, sc); pb.rect(x + w + 2, y - 1, 3, h + 2, sc); pb.vline(x - 4, y, y + h - 1, H.u32shade(sc, -0.3)); pb.vline(x + w + 3, y, y + h - 1, H.u32shade(sc, -0.3)); }
  }
  // опожарена къща: сажди над прозорците, огън вътре, дупка в покрива с овъглени греди, опушени керемиди
  function burnHouse(pb, d, ux0, ux1, uy0, ry0, ry1) {
    const dark = (x, y, f) => { const c = pb.get(x, y); if (c) pb.set(x, y, H.u32shade(c, -f)); }, hole = C('#1a0e0a');
    for (let xx = ux0 + 14; xx < ux1 - 16; xx += 30) {
      if (d.chardak && xx + 12 > d.chardak[0] * T && xx < (d.chardak[1] + 1) * T) continue;
      const wy = uy0 + 12;
      // огън зад прозореца
      for (let j = 0; j < 14; j++) for (let i = 0; i < 10; i++) { const k = j / 13; pb.set(xx + i, wy + j, C(k > 0.7 ? '#ffd27a' : k > 0.4 ? '#ff9a3a' : (i + j) & 1 ? '#c84a1a' : '#e0661e')); }
      pb.vline(xx + 5, wy, wy + 13, C('#2a140c')); pb.hline(xx, xx + 9, wy + 7, C('#2a140c'));
      // сажди нагоре към стряхата
      for (let j = 1; j < 14; j++) { const k = 1 - j / 14; for (let i = -2; i < 13; i++) if (H.hash2(xx + i, wy - j, 71) < k * 0.95) dark(xx + i + ((j >> 2) % 2), wy - j, 0.28 + k * 0.4); }
    }
    // дупка в покрива: тъмно отвътре, овъглени ребра, ръбът тлее
    const hx = Math.round(ux0 + (ux1 - ux0) * (d.holeAt || 0.32)), hw = d.holeW || 26, y0 = ry0 + 6, y1 = ry1 - 5;
    // първо опушените керемиди около дупката и по стряхата
    for (let y = ry0; y < ry1 + 5; y++) for (let xx = hx - hw - 22; xx < hx + hw + 22; xx++) {
      const dd = Math.abs(xx - hx) / (hw + 22);
      if (H.hash2(xx >> 1, y >> 1, 74) > dd) dark(xx, y, 0.45 * (1 - dd));
    }
    for (let y = y0; y < y1; y++) {
      const k = (y - y0) / (y1 - y0), half = (hw / 2) * (0.55 + 0.45 * Math.sin(k * Math.PI)) + (H.hash2(hx, y, 72) - 0.5) * 4;
      const a = Math.round(hx - half), b = Math.round(hx + half);
      for (let xx = a; xx <= b; xx++) pb.set(xx, y, hole);
      pb.set(a - 1, y, C(H.hash2(y, 1, 73) < 0.5 ? '#e0461a' : '#ff9a2a')); pb.set(b + 1, y, C(H.hash2(y, 2, 73) < 0.5 ? '#c03a10' : '#ff8a2a'));
    }
    for (let i = -2; i <= 2; i++) pb.line(hx + i * 6, y0 + 1, hx + i * 6 + 3, y1 - 1, C('#3a2418'));
    pb.hline(hx - hw / 2 + 2, hx + hw / 2 - 2, Math.round((y0 + y1) / 2), C('#4a2a1a'));
  }
  // пукнатини по мазилката под прозорците на разбита къща
  function crackHouse(pb, d, ux0, ux1, uy0) {
    const c = C('#7a6e5e');
    for (let xx = ux0 + 14, n = 0; xx < ux1 - 16; xx += 30, n++) {
      if (d.chardak && xx + 12 > d.chardak[0] * T && xx < (d.chardak[1] + 1) * T) continue;
      let px = xx + (n & 1 ? 10 : -1), py = uy0 + 30;
      for (let s = 0; s < 9; s++) { pb.set(px, py, c); py++; if (H.hash2(xx, s, 75) < 0.5) px += n & 1 ? 1 : -1; }
    }
  }
  // прозорец с изтръгнат капак: счупено стъкло, единият капак виси накриво
  function tornWindow(pb, x, y, w, h, shutters, seed) {
    const wd = wood(), sc = C(shutters), dk = C('#141012');
    pb.rect(x - 1, y - 1, w + 2, h + 2, wd[0]);
    pb.rect(x, y, w, h, dk);
    for (let i = 0; i < 4; i++) pb.set(x + 1 + ((seed + i * 3) % (w - 2)), y + 1 + ((seed * 7 + i * 5) % (h - 2)), C('#5a6a80'));
    pb.line(x, y + 2, x + 4, y + 6, C('#8fa8c2')); pb.line(x + w - 1, y + 1, x + w - 4, y + 5, C('#8fa8c2'));
    pb.rect(x - 1, y + h + 1, w + 2, 2, wd[2]); pb.hline(x - 1, x + w, y + h + 3, wd[0]);
    // единият капак е на една панта и виси накриво
    for (let j = 0; j < h; j++) { const o = Math.round(j * 0.45); pb.rect(x + w + 2 + o, y + j, 3, 1, sc); pb.set(x + w + 4 + o, y + j, H.u32shade(sc, -0.3)); }
  }
  function flowerBox(pb, x, y, w) {
    const wd = wood();
    pb.rect(x, y, w, 3, wd[1]); pb.hline(x, x + w - 1, y, wd[2]); pb.hline(x, x + w - 1, y + 3, wd[0]);
    const lf = [C('#2f5a2a'), C('#4a7a34')], fl = [C('#d42a3a'), C('#ff5a5a'), C('#e86aa0')];
    for (let i = 0; i < w; i++) { pb.set(x + i, y - 1, lf[i & 1]); if (i % 2 === 0) pb.set(x + i, y - 2, lf[1]); if (i % 3 === 1) { pb.set(x + i, y - 3, fl[i % 3]); pb.set(x + i, y - 2, fl[0]); } }
  }
  function rug(pb, x, y, w, h) {
    const red = C('#a8242a'), dr = C('#6e1418'), wh = C('#efe4cc'), bk = C('#24161a'), yl = C('#d9a83a');
    pb.rect(x, y, w, h, red);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.abs(((i + 2) % 6) - 3), dy = Math.abs(((j + 1) % 6) - 3);
      if (dx + dy === 2) pb.set(x + i, y + j, wh);
      else if (dx + dy === 0) pb.set(x + i, y + j, bk);
      if (j === 1 || j === h - 2) pb.set(x + i, y + j, i & 1 ? yl : dr);
    }
    pb.vline(x, y, y + h - 1, dr); pb.vline(x + w - 1, y, y + h - 1, dr);
    for (let i = 0; i < w; i += 2) pb.set(x + i, y + h, wh);
  }
  // възрожденска къща. d: {x (плочка), gy (ред на земята), w (плочки), floors, chardak:[от,до], door, light}
  D.house = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, w = d.w * T, fl = d.floors || 2;
    const L = t.light, pl = plaster(L), wd = wood(), dk = C('#1e140c');
    const stoneT = themeTex(lv.theme).fence;
    const g1 = gy - 48;
    // каменен приземен етаж
    for (let y = g1; y < gy; y++) for (let xx = x; xx < x + w; xx++) pb.set(xx, y, stoneT.d[(y % stoneT.h) * stoneT.w + (xx % stoneT.w)]);
    pb.vline(x, g1, gy - 1, dk); pb.vline(x + w - 1, g1, gy - 1, dk);
    // ъглови камъни и мъх в основата
    for (let y = g1 + 2, k = 0; y < gy - 4; y += 7, k++) for (const left of [true, false]) {
      const ww = k & 1 ? 9 : 6, xq = left ? x + 1 : x + w - 1 - ww;
      pb.rect(xq, y, ww, 6, C('#b4ae9f')); pb.hline(xq, xq + ww - 1, y, C('#d2ccbd')); pb.hline(xq, xq + ww - 1, y + 5, C('#6a655c')); pb.vline(left ? xq + ww - 1 : xq, y, y + 5, C('#6a655c'));
    }
    for (let xx = x + 1; xx < x + w - 1; xx++) { const n = H.hash2(xx, gy, 57); if (n < 0.55) pb.set(xx, gy - 1, C(t.moss[1])); if (n < 0.18) pb.set(xx, gy - 2, C(t.moss[2] || t.moss[1])); }
    // врата с арка
    const dx = x + (d.door !== undefined ? d.door * T : w - 40);
    pb.rect(dx - 2, gy - 30, 18, 30, C('#8a8478'));
    pb.rect(dx, gy - 27, 14, 27, wd[1]);
    pb.ellipse(dx + 7, gy - 27, 7, 4, wd[1]);
    for (let i = 0; i < 14; i += 3) pb.vline(dx + i, gy - 28, gy - 1, wd[0]);
    pb.vline(dx + 7, gy - 30, gy - 1, dk);
    pb.set(dx + 5, gy - 14, C('#c9a24a')); pb.set(dx + 9, gy - 14, C('#c9a24a'));
    // прозорче с решетка
    const wx = x + (d.door !== undefined && d.door * T < w / 2 ? w - 26 : 12);
    pb.rect(wx, gy - 34, 10, 10, C('#1e1a1a')); for (let i = 1; i < 10; i += 3) pb.vline(wx + i, gy - 34, gy - 25, C('#5a5a5a'));
    pb.rect(wx - 1, gy - 24, 12, 2, C('#a8a294'));
    if (fl >= 2) {
      // горните етажи (до два): бели, с греди между етажите; на втория може да има чардак, на третия - балкон
      const ov = fl >= 3 ? 6 : 4, ux0 = x - ov, ux1 = x + w + ov, uy0 = g1 - 48 * (fl - 1);
      for (let y = uy0; y < g1; y++) for (let xx = ux0; xx < ux1; xx++) {
        const n = H.hash2(xx >> 1, y >> 1, 51);
        pb.set(xx, y, y < uy0 + 3 ? pl[0] : n < 0.08 ? pl[1] : n > 0.93 ? pl[3] : pl[2]);
      }
      // сянка под стряхата
      for (let j = 3; j < 8; j++) for (let xx = ux0; xx < ux1; xx++) if (j < 6 || H.bayer(xx, j) < 0.5) pb.set(xx, uy0 + j, H.u32shade(pb.get(xx, uy0 + j), -0.16 + (j - 3) * 0.03));
      // гредоред и кобилици под всеки етаж
      for (let f = 0; f < fl - 1; f++) {
        const by = g1 - 48 * f;
        pb.rect(ux0 - 1, by - 4, ux1 - ux0 + 2, 5, wd[1]); pb.hline(ux0 - 1, ux1, by - 4, wd[2]); pb.hline(ux0 - 1, ux1, by, dk);
        for (let xx = ux0 + 2; xx < ux1 - 2; xx += 8) { pb.rect(xx, by + 1, 3, 3, wd[1]); pb.set(xx, by + 3, dk); }
      }
      const hh = g1 - uy0 - 4;
      for (let xx = ux0; xx <= ux1 - 3; xx += Math.max(32, Math.floor((ux1 - ux0 - 3) / Math.max(1, Math.round((ux1 - ux0) / 40))))) {
        pb.rect(xx, uy0, 3, hh, wd[1]); pb.vline(xx, uy0, uy0 + hh - 1, wd[2]);
      }
      pb.rect(ux1 - 3, uy0, 3, hh, wd[1]);
      // кръстосани подпори на всеки етаж
      for (let f = 0; f < fl - 1; f++) { const top = g1 - 48 * (f + 1); for (let xx = ux0 + 8; xx < ux1 - 24; xx += 64) { pb.line(xx, top + 43, xx + 14, top + 18, wd[1]); pb.line(xx + 1, top + 43, xx + 15, top + 18, wd[0]); } }
      // прозорци на всеки етаж (без мястото на чардака и балкона)
      for (let f = 0; f < fl - 1; f++) {
        const top = g1 - 48 * (f + 1), skip = f === 0 ? d.chardak : f === 1 ? d.balcony : null;
        for (let xx = ux0 + 14; xx < ux1 - 16; xx += 30) {
          if (skip && xx + 12 > skip[0] * T && xx < (skip[1] + 1) * T) continue;
          if (d.torn) tornWindow(pb, xx, top + 12, 10, 14, d.shutters || '#3e5a3a', xx); else window1(pb, xx, top + 12, 10, 14, L, d.shutters || '#3e5a3a');
          flowerBox(pb, xx - 2, top + 30, 14);
        }
      }
      // чардак (втори етаж) и балкон (трети етаж): врата, под, парапет, колони, подпори
      const porch = (c, top, fy) => {
        const cx0 = c[0] * T, cx1 = (c[1] + 1) * T;
        pb.rect(cx0, top + 4, cx1 - cx0, fy - top - 4, pl[0]);
        pb.rect(cx0 + 8, top + 10, 14, fy - top - 10, wd[0]); pb.rect(cx0 + 10, top + 12, 10, fy - top - 12, C('#2a1a12'));
        pb.rect(cx0 - 2, fy - 2, cx1 - cx0 + 4, 4, wd[2]); pb.hline(cx0 - 2, cx1 + 1, fy - 2, wd[3]); pb.hline(cx0 - 2, cx1 + 1, fy + 2, dk);
        pb.rect(cx0 - 2, fy - 18, cx1 - cx0 + 4, 3, wd[2]); pb.hline(cx0 - 2, cx1 + 1, fy - 18, wd[3]); pb.hline(cx0 - 2, cx1 + 1, fy - 15, wd[0]);
        for (let xx = cx0; xx < cx1; xx += 4) { pb.rect(xx, fy - 15, 2, 13, wd[1]); pb.vline(xx, fy - 15, fy - 3, wd[2]); }
        pb.rect(cx0 - 2, top - 2, 3, fy - top, wd[1]); pb.rect(cx1 - 1, top - 2, 3, fy - top, wd[1]);
        if (d.rug !== false) rug(pb, cx0 + Math.round((cx1 - cx0) * 0.45), fy - 19, 18, 22);
        flowerBox(pb, cx0 + 2, fy - 20, 10);
        for (const bx of [cx0 + 2, cx1 - 6]) for (let k = 0; k < 10; k++) { pb.set(bx + (bx < cx0 + 10 ? k * 0.4 : -k * 0.4), fy + 2 + k, wd[1]); pb.set(bx + 1 + (bx < cx0 + 10 ? k * 0.4 : -k * 0.4), fy + 2 + k, wd[0]); }
      };
      if (d.chardak) porch(d.chardak, g1 - 48, g1);
      if (d.balcony && fl >= 3) porch(d.balcony, g1 - 96, g1 - 48);
      // стряха и покрив
      const ry1 = uy0, ry0 = uy0 - 32;
      pb.rect(ux0 - 10, ry1 - 1, ux1 - ux0 + 20, 3, wd[0]);
      for (let xx = ux0 - 8; xx < ux1 + 8; xx += 4) { pb.rect(xx, ry1 + 2, 2, 3, wd[1]); pb.set(xx, ry1 + 4, dk); }
      roofFace(pb, ux0 - 2, ux1 + 2, ux0 - 12, ux1 + 12, ry0 + 3, ry1 - 1, L);
      // комин
      if (d.chimney !== false) {
        const chx = ux0 + Math.round((ux1 - ux0) * (d.chimneyAt || 0.75));
        pb.rect(chx, ry0 - 14, 9, 20, pl[2]); pb.vline(chx, ry0 - 14, ry0 + 5, pl[0]); pb.vline(chx + 8, ry0 - 14, ry0 + 5, dk);
        pb.rect(chx - 2, ry0 - 17, 13, 3, C('#a8402a')); pb.hline(chx - 2, chx + 10, ry0 - 18, C('#cc5a36')); pb.hline(chx - 2, chx + 10, ry0 - 14, dk);
        lv.smoke = lv.smoke || []; lv.smoke.push({ x: chx + 4, y: ry0 - 18 });
      }
      if (d.burnt) burnHouse(pb, d, ux0, ux1, uy0, ry0, ry1);
      if (d.torn) crackHouse(pb, d, ux0, ux1, uy0, g1);
    } else {
      const ry1 = g1, ry0 = g1 - 32;
      pb.rect(x - 10, ry1 - 1, w + 20, 3, wd[0]);
      roofFace(pb, x - 2, x + w + 2, x - 12, x + w + 12, ry0 + 3, ry1 - 1, L);
    }
  };
  // бор (снегът по клоните идва от общия снежен слой)
  D.pine = function (pb, d, lv, t) {
    const x = d.x * T + 8, gy = d.gy * T, h = d.h || 80, g = P4(['#16302a', '#1e3e34', '#2a5040', '#3a644e']);
    pb.rect(x - 2, gy - 12, 4, 12, C('#3a2a1e')); pb.vline(x - 2, gy - 12, gy - 1, C('#2a1c12'));
    const tiers = Math.round(h / 16);
    for (let i = 0; i < tiers; i++) {
      const top = gy - 10 - (i + 1) * (h / tiers) - 6, bot = top + h / tiers + 10, half = (tiers - i) * 3.4 + 4;
      for (let y = Math.floor(top); y < bot; y++) {
        const k = (y - top) / (bot - top), wv = half * k;
        for (let xx = Math.round(x - wv); xx <= Math.round(x + wv); xx++) {
          const side = (xx - x) / Math.max(1, wv);
          let c = side > 0.35 ? g[2] : side < -0.4 ? g[0] : g[1];
          if (y > bot - 3) c = g[0];
          if (H.hash2(xx, y, 71) < 0.08) c = g[3];
          pb.set(xx, y, c);
        }
      }
    }
  };
  D.cypress = function (pb, d) {
    const x = d.x * T + 8, gy = d.gy * T, h = d.h || 90, g = P4(['#1a3424', '#24442e', '#30583a', '#46704a']);
    pb.rect(x - 1, gy - 8, 3, 8, C('#3a2a1e'));
    for (let y = gy - h; y < gy - 6; y++) {
      const k = (y - (gy - h)) / h, wv = Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.62) * 7 + 1;
      for (let xx = Math.round(x - wv); xx <= Math.round(x + wv); xx++) {
        const n = H.hash2(xx, y >> 1, 72), side = (xx - x) / wv;
        pb.set(xx, y, side > 0.4 ? g[2] : side < -0.4 ? g[0] : n < 0.15 ? g[3] : g[1]);
      }
    }
  };
  // каменна хижа със заснежен покрив от дъски
  D.hut = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, w = (d.w || 6) * T, tex = themeTex(lv.theme).fence, wd = wood();
    for (let y = gy - 40; y < gy; y++) for (let xx = x; xx < x + w; xx++) pb.set(xx, y, H.u32shade(tex.d[(y % tex.h) * tex.w + (xx % tex.w)], -0.12));
    pb.rect(x + 10, gy - 24, 12, 24, wd[0]); pb.rect(x + 12, gy - 22, 8, 22, wd[1]);
    pb.rect(x + w - 26, gy - 30, 12, 10, C('#f0b050')); pb.vline(x + w - 20, gy - 30, gy - 21, wd[0]); pb.rect(x + w - 27, gy - 31, 14, 1, wd[0]);
    pb.poly([[x - 8, gy - 40], [x + w / 2, gy - 62], [x + w + 8, gy - 40]], wd[1]);
    for (let i = 0; i < 6; i++) pb.line(x - 6 + i * 2, gy - 40, x + w / 2, gy - 60 + i, wd[2]);
    pb.line(x - 8, gy - 40, x + w + 8, gy - 40, wd[0]);
    pb.rect(x + w - 18, gy - 70, 6, 14, tex.d[0]);
    lv.smoke = lv.smoke || []; lv.smoke.push({ x: x + w - 15, y: gy - 72 });
  };
  // двор с аркади (рилски ивици: червено, бяло, черно)
  D.arcade = function (pb, d, lv, t) {
    const x0 = d.x * T, gy = d.gy * T, w = d.w * T, h = (d.h || 12) * T, top = gy - h, pl = plaster(t.light);
    const red = C('#a8402e'), wh = C('#f2e8d4'), bk = C('#2a2220'), dark = C('#3a2c22'), gold = C('#d0a648');
    for (let y = top; y < gy; y++) for (let x = x0; x < x0 + w; x++) { const n = H.hash2(x >> 1, y >> 1, 74); pb.set(x, y, n < 0.07 ? pl[1] : n > 0.94 ? pl[3] : pl[2]); }
    const floor = (yb, ah, step, aw) => {
      for (let ax = x0 + 6; ax + aw < x0 + w - 4; ax += step) {
        const cx = ax + aw / 2, r = aw / 2, yt = yb - ah;
        pb.rect(ax, yt + r, aw, ah - r, dark);
        pb.ellipse(cx, yt + r, r, r, dark);
        // стенопис в някои арки
        if (H.hash2(ax, yb, 75) < 0.35) { pb.disc(cx, yt + r + 4, 3, gold); pb.rect(cx - 3, yt + r + 7, 7, 10, H.hash2(ax, 1, 76) < 0.5 ? C('#7a2a2a') : C('#2a4a7a')); pb.disc(cx, yt + r + 4, 2, C('#e0b08a')); }
        for (let a = 0; a <= Math.PI; a += 0.05) {
          const k = Math.floor((a / Math.PI) * 9);
          for (let q = 0; q < 3; q++) pb.set(cx + Math.cos(a) * (r + q), yt + r - Math.sin(a) * (r + q), k % 3 === 0 ? red : k % 3 === 1 ? wh : bk);
        }
        pb.rect(ax - 3, yt + r, 3, ah - r, wh); pb.vline(ax - 1, yt + r, yb - 1, C('#c8bca8'));
      }
    };
    floor(gy, 44, 34, 24);
    floor(gy - 52, 36, 28, 20);
    pb.rect(x0, gy - 52, w, 4, C('#6a4426')); pb.hline(x0, x0 + w - 1, gy - 52, C('#8a5c34'));
    roofFace(pb, x0 + 2, x0 + w - 2, x0 - 6, x0 + w + 6, top - 20, top - 1, t.light);
  };
  // камбанария над кулата
  D.belfry = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, w = (d.w || 3) * T, wd = wood();
    pb.rect(x + 1, gy - 30, 3, 30, wd[1]); pb.rect(x + w - 4, gy - 30, 3, 30, wd[1]);
    pb.rect(x - 2, gy - 32, w + 4, 3, wd[0]);
    roofFace(pb, x + w / 2 - 2, x + w / 2 + 2, x - 6, x + w + 6, gy - 46, gy - 32, t.light);
    pb.vline(x + w / 2, gy - 54, gy - 47, C('#d0a648')); pb.hline(x + w / 2 - 3, x + w / 2 + 3, gy - 52, C('#d0a648'));
  };
  // черква: фасада с ивици и стенописи, куполи отгоре
  D.church = function (pb, d, lv, t) {
    const x0 = d.x * T, w = d.w * T, top = d.top * T, gy = d.gy * T, red = C('#a8402e'), wh = C('#efe4cc'), gold = C('#d0a648'), dark = C('#2a2220');
    for (let y = top; y < gy; y++) {
      const band = Math.floor((y - top) / 6) % 4;
      for (let x = x0; x < x0 + w; x++) {
        const n = H.hash2(x >> 2, y >> 1, 77);
        let c = band === 1 ? red : wh;
        if (n < 0.06) c = H.u32shade(c, -0.12);
        pb.set(x, y, c);
      }
    }
    pb.rect(x0, top, w, 2, dark); pb.rect(x0, top, 2, gy - top, dark); pb.rect(x0 + w - 2, top, 2, gy - top, dark);
    // прозорци и стенописи
    for (const [ry, shift] of [[top, 0], [top + 64, 24]]) for (let x = x0 + 24 + shift; x < x0 + w - 30; x += 48) {
      pb.rect(x, ry + 22, 12, 24, dark); pb.ellipse(x + 6, ry + 22, 6, 6, dark); pb.set(x + 3, ry + 30, C('#f0b050')); pb.set(x + 8, ry + 34, C('#f0b050'));
      for (let a = 0; a <= Math.PI; a += 0.1) pb.set(x + 6 + Math.cos(a) * 8, ry + 22 - Math.sin(a) * 8, red);
      const fx = x + 22, robe = H.hash2(x, ry, 78) < 0.5 ? C('#8a2a2a') : C('#2a5a3a');
      pb.rect(fx, ry + 18, 18, 30, C('#2a3a6a')); pb.rect(fx + 1, ry + 19, 16, 28, C('#3a5a8a'));
      pb.disc(fx + 9, ry + 26, 5, gold); pb.disc(fx + 9, ry + 26, 3, C('#e0b08a')); pb.rect(fx + 5, ry + 31, 9, 15, robe); pb.vline(fx + 9, ry + 32, ry + 45, gold);
    }
    // куполи над покрива
    const dome = (cx, r, hh) => {
      pb.rect(cx - r + 2, top - hh, (r - 2) * 2, hh, wh); pb.rect(cx - r + 2, top - hh, 2, hh, C('#c8bca8'));
      for (let i = 0; i < 4; i++) pb.rect(cx - r + 6 + i * ((r * 2 - 12) / 3), top - hh + 4, 2, hh - 8, dark);
      for (let yy = 0; yy < r; yy++) { const ww = Math.sqrt(r * r - yy * yy); pb.hline(Math.round(cx - ww), Math.round(cx + ww), top - hh - yy, yy < r * 0.3 ? C('#4a5a6e') : C('#5e7084')); }
      pb.vline(cx, top - hh - r - 9, top - hh - r, gold); pb.hline(cx - 3, cx + 3, top - hh - r - 6, gold);
    };
    dome(x0 + w / 2, 18, 22); dome(x0 + w * 0.2, 11, 12); dome(x0 + w * 0.8, 11, 12);
  };
  // османска шатра (билото е еднопосочна платформа)
  D.tent = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, w = d.w * T, top = gy - 64, night = t.light === 'night';
    const cw = night ? C('#b8b0a8') : C('#efe6d4'), cs = night ? C('#8a8078') : C('#c8bca4'), red = night ? C('#7a1c1e') : C('#a8282a'), gold = C('#c9a24a'), dk = C('#100c0c');
    for (let y = top + 18; y < gy; y++) for (let xx = x - 2; xx < x + w + 2; xx++) { const k = Math.floor((xx - x) / 6) % 2; pb.set(xx, y, k ? red : xx - x < 6 ? cs : cw); }
    pb.poly([[x + 4, top], [x + w - 4, top], [x + w + 8, top + 18], [x - 8, top + 18]], red);
    pb.poly([[x + 4, top], [x + 12, top], [x + 2, top + 18], [x - 8, top + 18]], H.u32shade(red, -0.25));
    pb.hline(x + 4, x + w - 5, top, gold);
    for (let xx = x - 8; xx < x + w + 8; xx += 6) { pb.ellipse(xx + 3, top + 19, 3, 3, red); pb.set(xx + 3, top + 21, gold); }
    pb.poly([[x + w / 2 - 8, gy], [x + w / 2, top + 26], [x + w / 2 + 8, gy]], dk);
    pb.vline(x + w / 2, top - 8, top - 1, C('#5a3a22')); pb.disc(x + w / 2, top - 9, 2, gold);
    pb.line(x - 8, top + 18, x - 14, gy - 1, C('#8a7a5a')); pb.line(x + w + 8, top + 18, x + w + 14, gy - 1, C('#8a7a5a'));
  };
  // голямата шатра на султана
  D.sultanTent = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, w = d.w * T, top = gy - 118;
    const red = C('#8a1a1e'), redL = C('#a82a2a'), gold = C('#d9b040'), goldD = C('#a07a2a'), dk = C('#140a0a'), car = C('#5a1a2a');
    for (let y = top + 34; y < gy; y++) for (let xx = x; xx < x + w; xx++) {
      const k = (xx - x) % 22, n = (y - top) % 18;
      let c = k < 2 ? gold : red;
      if (k > 8 && k < 13 && n > 6 && n < 11) c = goldD;
      pb.set(xx, y, c);
    }
    pb.poly([[x + 20, top + 4], [x + w - 20, top + 4], [x + w + 12, top + 34], [x - 12, top + 34]], redL);
    for (let i = 0; i < 6; i++) pb.line(x + 20 + i * ((w - 40) / 5), top + 4, x - 12 + i * ((w + 24) / 5), top + 34, gold);
    for (let xx = x - 12; xx < x + w + 12; xx += 8) { pb.ellipse(xx + 4, top + 35, 4, 4, red); pb.set(xx + 4, top + 38, gold); }
    // вход със завеси
    const cx = x + w / 2;
    pb.rect(cx - 22, gy - 66, 44, 66, dk);
    pb.rect(cx - 20, gy - 6, 40, 6, car); for (let xx = cx - 18; xx < cx + 18; xx += 4) pb.set(xx, gy - 4, gold);
    pb.poly([[cx - 22, gy - 66], [cx - 6, gy - 66], [cx - 22, gy - 10]], redL);
    pb.poly([[cx + 22, gy - 66], [cx + 6, gy - 66], [cx + 22, gy - 10]], redL);
    pb.hline(cx - 22, cx + 22, gy - 67, gold);
    for (const fx of [x + 20, x + w - 20, cx]) { pb.vline(fx, top - 14, top + 3, C('#5a3a22')); pb.disc(fx, top - 16, 3, gold); pb.set(fx, top - 21, gold); pb.set(fx, top - 20, gold); }
  };
  // скала във фона (зад водопад)
  D.cliffBack = function (pb, d, lv, t) {
    const tex = themeTex(lv.theme).rock, x0 = d.x * T, w = d.w * T, y1 = d.gy * T, y0 = y1 - d.h * T, oc = C(t.outline);
    for (let y = y0; y < y1; y++) {
      const k = (y - y0) / (y1 - y0);
      const xa = x0 + Math.round((1 - k) * 6 + H.fbm1(y / 9, 5) * 8), xb = x0 + w - Math.round((1 - k) * 4 + H.fbm1(y / 9, 6) * 8);
      for (let x = xa; x < xb; x++) pb.set(x, y, H.u32shade(tex.d[(y % tex.h) * tex.w + (x % tex.w)], -0.12));
      pb.set(xa, y, oc); pb.set(xb - 1, y, oc);
    }
    for (let x = x0 + 8; x < x0 + w - 8; x++) { pb.set(x, y0, oc); if (H.hash2(x, y0, 5) < 0.6) { pb.set(x, y0 - 1, C(t.grass[2])); pb.set(x, y0 + 1, C(t.moss[1])); } }
  };
  // навес на пазара с чушки и чесън
  D.stall = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, w = d.w * T, wd = wood(), dk = C('#1e140c');
    const top = gy - 64;
    pb.rect(x + 2, top + 12, 4, gy - top - 12, wd[1]); pb.vline(x + 2, top + 12, gy - 1, wd[2]);
    pb.rect(x + w - 6, top + 12, 4, gy - top - 12, wd[1]); pb.vline(x + w - 6, top + 12, gy - 1, wd[2]);
    pb.rect(x, top + 12, w, 3, wd[0]);
    roofFace(pb, x + 2, x + w - 2, x - 6, x + w + 6, top + 3, top + 12, t.light);
    if (d.wood) {
      // навес за дърва: наредени цепеници
      for (let row = 0; row < 3; row++) for (let i = 0; i < (w - 16) / 7; i++) {
        const cx = x + 11 + i * 7 + (row & 1) * 3, cy = gy - 4 - row * 7;
        pb.disc(cx, cy, 3.4, wd[1]); pb.disc(cx, cy, 2.2, C('#b08a5a')); pb.set(cx, cy, wd[0]);
      }
      return;
    }
    // тезгях
    pb.rect(x + 6, gy - 20, w - 12, 4, wd[2]); pb.hline(x + 6, x + w - 7, gy - 20, wd[3]);
    pb.rect(x + 8, gy - 16, w - 16, 16, wd[1]); for (let xx = x + 10; xx < x + w - 8; xx += 5) pb.vline(xx, gy - 16, gy - 1, wd[0]);
    // чушки и чесън
    const red = [C('#c42a1a'), C('#e84a2a'), C('#8a1a10')], gar = [C('#efe8d8'), C('#cfc6b4')];
    for (let s = 0; s < 3; s++) {
      const sx = x + 14 + s * 9;
      pb.vline(sx, top + 15, top + 17, C('#6a5a3a'));
      for (let j = 0; j < 7; j++) { pb.set(sx - 1, top + 18 + j * 2, red[j % 3]); pb.set(sx, top + 18 + j * 2, red[(j + 1) % 3]); pb.set(sx + 1, top + 19 + j * 2, red[0]); pb.set(sx, top + 19 + j * 2, red[2]); }
    }
    for (let s = 0; s < 2; s++) {
      const sx = x + w - 22 + s * 8;
      pb.vline(sx, top + 15, top + 17, C('#6a5a3a'));
      for (let j = 0; j < 4; j++) { pb.disc(sx + (j & 1 ? 1 : -1), top + 20 + j * 3, 1.8, gar[0]); pb.set(sx + (j & 1 ? 1 : -1), top + 21 + j * 3, gar[1]); }
    }
    // плодове на тезгяха
    for (let i = 0; i < (w - 20) / 4; i++) { const c = [C('#d4a020'), C('#c42a1a'), C('#5a8a2a')][i % 3]; pb.disc(x + 11 + i * 4, gy - 22, 1.8, c); }
    if (d.barrel !== false) barrel(pb, x + w + 2, gy - 14);
  };
  function barrel(pb, x, y) {
    const wd = wood(), hoop = C('#3a3a3a');
    for (let j = 0; j < 14; j++) { const bulge = Math.round(Math.sin((j / 13) * Math.PI) * 1.5); pb.hline(x - bulge, x + 10 + bulge, y + j, j < 2 ? wd[3] : wd[1]); pb.set(x - bulge, y + j, wd[0]); pb.set(x + 10 + bulge, y + j, wd[0]); pb.set(x + 3, y + j, wd[2]); pb.set(x + 7, y + j, wd[0]); }
    pb.hline(x - 1, x + 11, y + 3, hoop); pb.hline(x - 1, x + 11, y + 10, hoop);
  }
  D.barrel = (pb, d) => barrel(pb, d.x * T + (d.ox || 0), d.gy * T - 14);
  // каменна чешма
  D.fountain = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, w = 44, h = 54;
    const st = P4(['#6a655c', '#8c867a', '#aaa498', '#c8c2b4']), dk = C('#2a2420');
    pb.rect(x, gy - h, w, h, st[1]);
    for (let y = gy - h; y < gy; y += 6) for (let xx = x + ((y / 6) & 1) * 5; xx < x + w; xx += 11) { pb.hline(xx, xx + 9, y, st[2]); pb.set(xx + 10, y + 1, st[0]); pb.hline(xx, xx + 10, y + 5, st[0]); }
    pb.rect(x - 3, gy - h - 4, w + 6, 5, st[2]); pb.hline(x - 3, x + w + 2, gy - h - 4, st[3]); pb.hline(x - 3, x + w + 2, gy - h, st[0]);
    pb.poly([[x + 2, gy - h - 4], [x + w / 2, gy - h - 14], [x + w - 2, gy - h - 4]], st[2]);
    pb.line(x + 2, gy - h - 4, x + w / 2, gy - h - 14, st[3]);
    // ниша
    pb.rect(x + 10, gy - 40, 24, 28, C('#3e3a34'));
    pb.ellipse(x + 22, gy - 40, 12, 10, C('#3e3a34'));
    for (let a = 0; a <= Math.PI; a += 0.08) pb.set(x + 22 + Math.cos(a) * 13, gy - 40 - Math.sin(a) * 11, st[3]);
    // плоча
    pb.rect(x + 14, gy - h + 3, 16, 6, st[3]); pb.hline(x + 16, x + 27, gy - h + 5, st[0]); pb.hline(x + 17, x + 25, gy - h + 7, st[0]);
    // чучур
    pb.rect(x + 20, gy - 30, 5, 3, C('#8a7a5a')); pb.rect(x + 23, gy - 29, 3, 2, C('#b09a6a'));
    // корито
    pb.rect(x - 2, gy - 12, w + 4, 12, st[2]); pb.hline(x - 2, x + w + 1, gy - 12, st[3]); pb.rect(x + 1, gy - 10, w - 2, 4, C(t.water[1])); pb.hline(x + 1, x + w - 2, gy - 10, C(t.water[3]));
    pb.hline(x - 2, x + w + 1, gy - 1, dk);
    lv.spouts = lv.spouts || []; lv.spouts.push({ x: x + 25, y: gy - 28, to: gy - 10 });
  };
  // голям дъб
  D.oak = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, r = H.rng(d.seed || 3);
    const bark = P4(['#2e2016', '#4a3424', '#644830', '#7e6044']);
    const leaves = d.night ? P4(['#142a1e', '#1e3a28', '#2a4e34', '#3a6440']) : P4(['#24482a', '#36662e', '#5a9238', '#8cc050']);
    const sun = C('#c8d860');
    // ствол
    const tw = d.trunk || 20, th = d.h || 150;
    for (let y = gy - th; y < gy; y++) {
      const flare = y > gy - 14 ? (y - (gy - 14)) * 0.6 : 0, wv = tw / 2 + flare, cxx = x + Math.sin(y * 0.03) * 3;
      for (let xx = Math.round(cxx - wv); xx <= Math.round(cxx + wv); xx++) {
        const v = (xx - (cxx - wv)) / (2 * wv), n = H.hash2(xx, y >> 2, 61);
        pb.set(xx, y, v < 0.2 ? bark[0] : v > 0.75 ? bark[2 + (n > 0.7 ? 1 : 0)] : n < 0.25 ? bark[0] : bark[1]);
      }
    }
    // клони
    const branch = (x0, y0, x1, y1, w) => { pb.capsule(x0, y0, x1, y1, w, bark[1], w * 0.6); pb.capsule(x0 + 1, y0 - 1, x1 + 1, y1 - 1, w * 0.4, bark[2]); };
    branch(x, gy - th + 30, x + 60, gy - th - 6, 4); branch(x, gy - th + 40, x - 40, gy - th + 4, 3.5); branch(x + 2, gy - th + 10, x + 20, gy - th - 30, 3);
    // корона
    const cl = [];
    for (let i = 0; i < (d.clumps || 26); i++) cl.push([x + r.range(-70, 110), gy - th + r.range(-60, 20), r.range(12, 24)]);
    for (const c of cl) pb.disc(c[0] + 2, c[1] + 3, c[2], leaves[0]);
    for (const c of cl) for (let yy = Math.floor(c[1] - c[2]); yy <= c[1] + c[2]; yy++) for (let xx = Math.floor(c[0] - c[2]); xx <= c[0] + c[2]; xx++) {
      const dx = xx + 0.5 - c[0], dy = yy + 0.5 - c[1], dd = dx * dx + dy * dy;
      if (dd > c[2] * c[2]) continue;
      const L = 0.5 + (dx * 0.4 - dy * 0.7) / c[2] * 0.5 + (H.hash2(xx >> 1, yy >> 1, 63) - 0.5) * 0.5;
      pb.set(xx, yy, L > 0.85 ? (d.night ? leaves[3] : sun) : L > 0.62 ? leaves[3] : L > 0.4 ? leaves[2] : L > 0.2 ? leaves[1] : leaves[0]);
    }
  };
  // бук
  D.beech = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, tw = d.trunk || 12, bark = P4(['#5a5c56', '#7c7e76', '#9c9e94', '#babcb0']);
    for (let y = 0; y < gy; y++) {
      const flare = y > gy - 10 ? (y - (gy - 10)) * 0.7 : 0, wv = tw / 2 + flare;
      for (let xx = Math.round(x - wv); xx <= Math.round(x + wv); xx++) {
        const v = (xx - (x - wv)) / (2 * wv), n = H.hash2(xx, y >> 3, 71 + d.x);
        let c = v < 0.18 ? bark[0] : v < 0.55 ? bark[1] : v < 0.85 ? bark[2] : bark[1];
        if (n < 0.1 && v > 0.3) c = bark[3];
        if (H.hash2(xx >> 1, y, 72) < 0.02) c = bark[0];
        pb.set(xx, y, c);
      }
      if (y % 40 === 17 && y < gy - 60) { const dir = (y / 40) & 1 ? 1 : -1; pb.capsule(x, y, x + dir * 22, y - 18, 2, bark[1], 1); }
    }
  };
  // папрат, храсти (може и отпред)
  D.bush = function (pb, d, lv, t) {
    const x = d.x * T + (d.ox || 0), gy = d.gy * T, r = H.rng(d.x * 7 + 1), g = t.grass.map(C), w = d.w || 24;
    for (let i = 0; i < w / 3; i++) {
      const cx = x + r.range(0, w), cy = gy - r.range(3, 10), rr = r.range(4, 8);
      for (let yy = Math.floor(cy - rr); yy <= cy + rr; yy++) for (let xx = Math.floor(cx - rr); xx <= cx + rr; xx++) {
        const dx = xx - cx, dy = yy - cy;
        if (dx * dx + dy * dy > rr * rr || yy >= gy) continue;
        const L = 0.5 + (dx * 0.3 - dy * 0.8) / rr * 0.5 + (H.hash2(xx, yy, 81) - 0.5) * 0.5;
        pb.set(xx, yy, g[L > 0.8 ? 3 : L > 0.55 ? 2 : L > 0.3 ? 1 : 0]);
      }
    }
    if (d.berries) for (let i = 0; i < 6; i++) pb.set(x + r.range(2, w - 2), gy - r.range(4, 12), C('#c42a2a'));
  };
  D.fern = function (pb, d, lv, t) {
    const x = d.x * T + (d.ox || 0), gy = d.gy * T, g = t.grass.map(C);
    for (let k = -3; k <= 3; k++) { const len = 10 + (3 - Math.abs(k)) * 3; for (let i = 0; i < len; i++) { const xx = x + k * i * 0.45, yy = gy - i + (i * i) / (len * 1.4) * Math.abs(k) * 0.5; pb.set(xx, yy, g[i > len - 3 ? 3 : 2]); if (i % 2) { pb.set(xx - 1, yy + 1, g[1]); pb.set(xx + 1, yy + 1, g[1]); } } }
  };
  D.rock = function (pb, d, lv, t) {
    const x = d.x * T + (d.ox || 0), gy = d.gy * T, w = d.w || 22, h = d.h || 14, st = (lv.theme === 'fortress' ? P4(['#3a3842', '#4e4b58', '#625f6c', '#787482']) : P4(['#5c5a56', '#7a7872', '#9a978f', '#b8b5ac']));
    for (let yy = gy - h; yy < gy; yy++) for (let xx = x; xx < x + w; xx++) {
      const nx = (xx - x - w / 2) / (w / 2), ny = (yy - gy + h) / h;
      if (nx * nx + (1 - ny) * (1 - ny) * 1.1 > 1.05) continue;
      const L = 0.55 - (1 - ny) * -0.3 + nx * 0.2 + (H.hash2(xx >> 1, yy >> 1, 91) - 0.5) * 0.4 - ny * 0.4;
      pb.set(xx, yy, st[L > 0.62 ? 3 : L > 0.42 ? 2 : L > 0.22 ? 1 : 0]);
    }
    for (let xx = x + 3; xx < x + w - 3; xx++) if (H.hash2(xx, gy, 92) < 0.4) pb.set(xx, gy - h + 1 + Math.round(Math.abs(xx - x - w / 2) / (w / 2) * 3), C(t.moss[1]));
  };
  // каменна стена отзад (декор)
  D.backwall = function (pb, d, lv, t) {
    const tex = themeTex(lv.theme).fence, x0 = d.x * T, y0 = (d.gy - d.h) * T, w = d.w * T, h = d.h * T;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) pb.set(x, y, H.u32shade(tex.d[(y % tex.h) * tex.w + (x % tex.w)], -0.18));
    pb.hline(x0, x0 + w - 1, y0, C(t.outline));
    for (let x = x0; x < x0 + w; x++) if (H.hash2(x, y0, 93) < 0.5) pb.set(x, y0 - 1, C(t.moss[1]));
  };
  // кръчма: маса и пейка (стариците са отделни герои)
  D.table = function (pb, d) {
    const x = d.x * T + (d.ox || 0), gy = d.gy * T, wd = wood();
    pb.rect(x, gy - 13, 30, 3, wd[2]); pb.hline(x, x + 29, gy - 13, wd[3]); pb.rect(x + 3, gy - 10, 2, 10, wd[1]); pb.rect(x + 25, gy - 10, 2, 10, wd[1]);
    pb.rect(x + 8, gy - 17, 4, 4, C('#8a4a2a')); pb.set(x + 9, gy - 18, C('#5a2a1a')); pb.rect(x + 18, gy - 16, 3, 3, C('#c9a86a'));
  };
  // табела
  D.sign = function (pb, d, lv, t) {
    const x = d.x * T + (d.ox || 0), gy = d.gy * T, wd = wood();
    pb.rect(x + 6, gy - 26, 3, 26, wd[1]); pb.vline(x + 6, gy - 26, gy - 1, wd[2]);
    pb.poly([[x - 4, gy - 28], [x + 18, gy - 28], [x + 23, gy - 23], [x + 18, gy - 18], [x - 4, gy - 18]], wd[2]);
    pb.hline(x - 4, x + 18, gy - 28, wd[3]); pb.hline(x - 4, x + 18, gy - 18, wd[0]);
    pb.hline(x, x + 14, gy - 23, wd[0]); pb.set(x + 15, gy - 24, wd[0]); pb.set(x + 15, gy - 22, wd[0]);
  };
  // голяма сграда-конак (плътните клетки са в картата, тук е фасадата)
  D.konak = function (pb, d, lv, t) {
    const x = d.x * T, w = d.w * T, y0 = d.top * T, y1 = d.bottom * T, pl = plaster(t.light), wd = wood(), dk = C('#1e140c');
    for (let y = y0; y < y1; y++) for (let xx = x; xx < x + w; xx++) { const n = H.hash2(xx >> 1, y >> 1, 95); pb.set(xx, y, n < 0.08 ? pl[1] : n > 0.93 ? pl[3] : pl[2]); }
    for (let y = y0 + 40; y < y1; y += 48) { pb.rect(x, y, w, 5, wd[1]); pb.hline(x, x + w - 1, y, wd[2]); pb.hline(x, x + w - 1, y + 4, dk); }
    for (let xx = x; xx < x + w; xx += 36) { pb.rect(xx, y0, 3, y1 - y0, wd[1]); pb.vline(xx, y0, y1 - 1, wd[2]); }
    for (let y = y0 + 10; y < y1 - 30; y += 48) for (let xx = x + 12; xx < x + w - 14; xx += 36) { window1(pb, xx, y, 10, 14, t.light, '#5a3a2a'); flowerBox(pb, xx - 2, y + 18, 14); }
    roofFace(pb, x + 4, x + w - 4, x - 10, x + w + 10, y0 - 22, y0 - 1, t.light);
  };
  // арка над пасажа
  D.arch = function (pb, d, lv, t) {
    const x = d.x * T, w = d.w * T, y = d.y * T, st = P4(['#6a655c', '#8c867a', '#aaa498', '#c8c2b4']);
    for (let i = 0; i < w; i++) { const k = i / (w - 1), a = Math.sin(k * Math.PI) * 10; for (let j = 0; j < 6; j++) pb.set(x + i, y + 10 - a + j - 4 + 4, j === 0 ? st[3] : j === 5 ? st[0] : st[(i >> 2) & 1 ? 1 : 2]); }
  };
  // крепостни декори
  D.merlons = function (pb, d, lv, t) {
    const tex = themeTex(lv.theme).wall, y = d.gy * T;
    for (let x = d.x * T; x < (d.x + d.w) * T; x += 16) for (let yy = y - 10; yy < y; yy++) for (let xx = x; xx < x + 10; xx++) pb.set(xx, yy, xx === x || yy === y - 10 ? C(t.outline) : H.u32shade(tex.d[(yy & 127) % tex.h * tex.w + (xx & 127)], -0.05));
  };
  D.banner = function (pb, d) {
    const x = d.x * T + (d.ox || 0), y = (d.y !== undefined ? d.y : d.gy) * T, h = d.h || 30, red = C('#8a1a1e'), rd = C('#5e1014'), gold = C('#c9a24a');
    pb.rect(x - 2, y - 2, 16, 2, C('#4a3020'));
    if (d.pole) { pb.rect(x - 4, y - 8, 2, d.pole * T - y + 8, C('#5a3a22')); pb.vline(x - 4, y - 8, d.pole * T - 1, C('#7a5232')); pb.disc(x - 3, y - 10, 2, C('#c9a24a')); }
    for (let j = 0; j < h; j++) { const wv = j > h - 8 ? (j - (h - 8)) : 0; for (let i = wv >> 1; i < 12 - (wv >> 1); i++) pb.set(x + i, y + j, i < 2 ? rd : red); }
    pb.vline(x + 1, y, y + h - 9, gold); pb.vline(x + 10, y, y + h - 9, gold);
    pb.disc(x + 6, y + 10, 3, gold); pb.disc(x + 7, y + 9, 2.4, red);
  };
  D.slit = function (pb, d) { const x = d.x * T + (d.ox || 6), y = (d.y !== undefined ? d.y : d.gy) * T; pb.rect(x, y, 3, 12, C('#0c0a10')); pb.rect(x - 1, y + 4, 5, 3, C('#0c0a10')); };
  D.cellBars = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, w = 30, h = 40;
    pb.rect(x, gy - h, w, h, C('#14121a'));
    pb.rect(x - 3, gy - h - 4, w + 6, 4, C('#5a5664')); pb.rect(x - 3, gy - h, 3, h, C('#4a4652')); pb.rect(x + w, gy - h, 3, h, C('#4a4652'));
    pb.rect(x + 2, gy - 8, w - 4, 8, C('#2a2620')); for (let i = 4; i < w - 4; i += 5) pb.set(x + i, gy - 6, C('#4a4030'));
  };
  D.kiosk = function (pb, d, lv, t) {
    const x = d.x * T, w = d.w * T, y = d.y * T, wd = wood(), gold = C('#c9a24a'), blue = C('#2a4a8a'), wh = C('#d8d4e0'), dk = C('#100e14');
    // колони и арки
    pb.rect(x, y, w, 4, wd[2]); pb.hline(x, x + w - 1, y, gold);
    for (let xx = x + 4; xx < x + w - 4; xx += 22) { pb.rect(xx, y - 40, 4, 40, wh); pb.vline(xx, y - 40, y - 1, C('#a8a4b4')); }
    for (let xx = x + 8; xx < x + w - 8; xx += 22) for (let a = 0; a <= Math.PI; a += 0.06) pb.set(xx + 9 + Math.cos(a) * 9, y - 32 - Math.sin(a) * 8, gold);
    pb.rect(x - 4, y - 46, w + 8, 6, blue); for (let xx = x - 4; xx < x + w + 4; xx += 4) { pb.set(xx, y - 44, wh); pb.set(xx + 2, y - 43, gold); }
    pb.poly([[x - 12, y - 46], [x + w / 2, y - 72], [x + w + 12, y - 46]], C('#6a1a22'));
    pb.line(x - 12, y - 46, x + w / 2, y - 72, gold); pb.line(x + w + 12, y - 46, x + w / 2, y - 72, gold);
    pb.vline(x + w / 2, y - 80, y - 72, gold); pb.disc(x + w / 2, y - 82, 2, gold);
    // парапет
    for (let xx = x; xx < x + w; xx += 4) pb.rect(xx, y - 10, 2, 10, wd[1]);
    pb.rect(x, y - 12, w, 2, gold);
    pb.rect(x, y + 4, w, 3, dk);
  };
  D.torchHolder = function (pb, d) { const x = d.x * T + 7, y = (d.y !== undefined ? d.y : d.gy) * T + 6; pb.rect(x - 1, y + 6, 4, 2, C('#3a3a40')); pb.rect(x, y, 2, 7, C('#5a3a22')); lvTorch(d); };
  function lvTorch(d) { /* пламъкът е анимиран от играта */ }
  D.crates = function (pb, d) { for (let i = 0; i < (d.n || 2); i++) drawCrate(pb, d.x * T + i * 16 + (d.ox || 0), d.gy * T - 16); if (d.n > 2) drawCrate(pb, d.x * T + 8 + (d.ox || 0), d.gy * T - 32); };
  D.cart = function (pb, d) {
    const x = d.x * T, gy = d.gy * T, wd = wood(), dk = C('#1e140c');
    pb.rect(x, gy - 18, 36, 8, wd[1]); pb.hline(x, x + 35, gy - 18, wd[3]); pb.hline(x, x + 35, gy - 11, wd[0]);
    for (const wx of [x + 8, x + 28]) { pb.disc(wx, gy - 7, 7, wd[0]); pb.disc(wx, gy - 7, 5.5, wd[2]); pb.disc(wx, gy - 7, 4, 0); pb.disc(wx, gy - 7, 4, C('#00000000') || 0); pb.disc(wx, gy - 7, 1.5, dk); for (let a = 0; a < 6; a++) pb.line(wx, gy - 7, wx + Math.cos(a) * 5, gy - 7 + Math.sin(a) * 5, wd[1]); }
    pb.line(x + 36, gy - 14, x + 52, gy - 6, wd[1]);
    for (let i = 0; i < 4; i++) pb.ellipse(x + 6 + i * 8, gy - 22, 5, 4, C(['#d8c49a', '#c9b68a'][i & 1]));
  };
  D.haystack = function (pb, d) {
    const x = d.x * T, gy = d.gy * T, hc = P4(['#8a6a2a', '#b08a3a', '#d2ac52', '#ead070']);
    for (let y = gy - 40; y < gy; y++) { const k = (y - (gy - 40)) / 40, w = Math.sqrt(k) * 22; for (let xx = Math.round(x - w); xx <= Math.round(x + w); xx++) { const L = 0.5 + (xx - x) / 30 - (H.hash2(xx, y >> 1, 97) - 0.5) * 0.6; pb.set(xx, y, hc[L > 0.85 ? 3 : L > 0.55 ? 2 : L > 0.25 ? 1 : 0]); } }
    pb.vline(x, gy - 48, gy - 38, C('#5a3a22'));
  };
  D.waterfall = function (pb, d, lv) { lv.falls = lv.falls || []; lv.falls.push({ x: d.x * T + (d.ox || 0), y0: d.y0 * T, y1: d.y1 * T, w: d.w || 10 }); };
  D.smoke = function (pb, d, lv) { lv.smoke = lv.smoke || []; lv.smoke.push({ x: d.x * T + (d.ox || 0), y: (d.y !== undefined ? d.y : d.gy) * T }); };
  D.torch = function (pb, d, lv) { const x = d.x * T + (d.ox || 8), y = (d.y !== undefined ? d.y : d.gy) * T + (d.oy || 4); pb.rect(x - 1, y + 7, 4, 2, C('#3a3a40')); pb.rect(x, y + 2, 2, 7, C('#5a3a22')); lv.torches = lv.torches || []; lv.torches.push({ x: x + 1, y: y + 1 }); };
  D.stairsDecor = function (pb, d, lv, t) { /* стъпалата са в картата */ };
  D.gateDecor = function (pb, d, lv, t) {
    const x = d.x * T, gy = d.gy * T, w = (d.w || 4) * T, h = (d.h || 5) * T, wd = wood(), iron = C('#2a2a30');
    pb.rect(x, gy - h, w, h, wd[1]);
    for (let xx = x; xx < x + w; xx += 5) { pb.vline(xx, gy - h, gy - 1, wd[0]); pb.vline(xx + 2, gy - h, gy - 1, wd[2]); }
    for (let y = gy - h + 8; y < gy; y += 22) { pb.rect(x, y, w, 3, iron); for (let xx = x + 3; xx < x + w; xx += 6) pb.set(xx, y + 1, C('#6a6a72')); }
    pb.vline(x + w / 2, gy - h, gy - 1, C('#140c08'));
    for (let a = 0; a <= Math.PI; a += 0.04) { pb.set(x + w / 2 + Math.cos(a) * (w / 2 + 2), gy - h - Math.sin(a) * 12, C('#6c6877')); pb.set(x + w / 2 + Math.cos(a) * (w / 2 + 3), gy - h - Math.sin(a) * 13, C('#827e8c')); }
  };

  // развалини от нападението: kind = homeGate (порта с асма), wing (паднало крило), fence (съборена ограда),
  // pickets (ограда с пролука), cartOver (обърната каруца), shutter (откъснат капак), barn (плевня), slab (плоча на прага)
  D.wreck = function (pb, d, lv, t) {
    const x = d.x * T + (d.ox || 0), gy = d.gy * T, wd = wood(), dk = C('#1e140c'), iron = C('#2a2a30');
    const st = P4(['#6a655c', '#8c867a', '#aaa498', '#c8c2b4']);
    const plank = (x0, y0, x1, y1, w, c) => { for (let k = 0; k < w; k++) pb.line(x0, y0 + k, x1, y1 + k, k === 0 ? wd[3] : k === w - 1 ? wd[0] : c || wd[1]); };
    // асма: греда, листа, висящи ластари и гроздове
    const asmaCanopy = (x0, x1, y, seed) => {
      pb.rect(x0, y, x1 - x0, 3, wd[1]); pb.hline(x0, x1 - 1, y, wd[3]);
      const lf = P4(['#1e3a1e', '#2f5a2a', '#4a7a34', '#6a9a44']), r = H.rng(seed * 13 + 5), w = x1 - x0;
      for (let i = 0; i < Math.round(w / 3); i++) {
        const cx = x0 + 2 + r.range(0, w - 4), cy = y - 2 + r.range(-6, 6), rr = r.range(3, 6);
        for (let yy = cy - rr; yy <= cy + rr; yy++) for (let xx = cx - rr; xx <= cx + rr; xx++) { const dx = xx - cx, dy = yy - cy; if (dx * dx + dy * dy <= rr * rr) pb.set(xx, yy, lf[(dy < -1 ? 3 : dy < 1 ? 2 : 1) - (H.hash2(xx, yy, 33) < 0.25 ? 1 : 0)]); }
      }
      for (let i = 0; i < Math.round(w / 12); i++) { const vx = x0 + 4 + r.range(0, w - 8), len = r.range(8, 22); for (let q = 0; q < len; q++) pb.set(vx + ((q >> 2) & 1), y + 4 + q, lf[q % 3 === 0 ? 2 : 1]); }
      for (let i = 0; i < Math.round(w / 18); i++) { const gx = x0 + 6 + r.range(0, w - 12), gy2 = y + 6 + r.range(0, 4); for (let j = 0; j < 4; j++) for (let k = 0; k <= 3 - j; k++) pb.set(gx + k - ((3 - j) >> 1), gy2 + j, C(j === 0 ? '#7a3a8a' : (k + j) & 1 ? '#5a2a6a' : '#8a4aa0')); }
    };
    switch (d.kind) {
      case 'homeGate': {
        // каменни стълбове, лявото крило още стои, отгоре асмата с гроздове
        const w = (d.w || 4) * T, h = 60;
        for (const px of [x - 6, x + w - 2]) { for (let y = gy - h - 6; y < gy; y++) for (let xx = px; xx < px + 8; xx++) pb.set(xx, y, st[(H.hash2(xx >> 2, y >> 2, 31) * 3) | 0]); pb.vline(px, gy - h - 6, gy - 1, dk); pb.vline(px + 7, gy - h - 6, gy - 1, dk); pb.rect(px - 1, gy - h - 8, 10, 3, st[3]); }
        pb.rect(x + 2, gy - h + 4, w - 4, h - 4, C('#2a2018'));
        const lw = Math.round(w / 2) - 2;
        pb.rect(x + 2, gy - h + 4, lw, h - 4, wd[1]);
        for (let xx = x + 2; xx < x + 2 + lw; xx += 5) { pb.vline(xx, gy - h + 4, gy - 1, wd[0]); pb.vline(xx + 2, gy - h + 4, gy - 1, wd[2]); }
        for (const yy of [gy - h + 12, gy - 14]) { pb.rect(x + 2, yy, lw, 3, iron); pb.set(x + 4, yy + 1, C('#6a6a72')); }
        // асмата над портата
        asmaCanopy(x - 14, x + w + 14, gy - h - 12, d.x);
        break;
      }
      case 'asma': {
        // асма на два кола пред зида (зад нея може да има пролука)
        const w = (d.w || 4) * T, top = gy - (d.h || 3) * T - 4;
        for (const px of [x + 2, x + w - 5]) { pb.rect(px, top, 3, gy - top, wd[1]); pb.vline(px, top, gy - 1, wd[2]); }
        asmaCanopy(x - 6, x + w + 6, top, d.x);
        // лозата се спуска по коловете
        const lf = P4(['#1e3a1e', '#2f5a2a', '#4a7a34', '#6a9a44']);
        for (const px of [x + 2, x + w - 5]) for (let y = top; y < gy - 2; y += 3) { pb.set(px - 1 + ((y >> 2) & 1) * 4, y, lf[2]); pb.set(px + ((y >> 3) & 1) * 3, y + 1, lf[1]); }
        break;
      }
      case 'wing': {
        // паднало крило на портата: лежи накриво върху калдъръма, единият край е на камък
        const w = (d.w || 2) * T;
        pb.disc(x + w - 6, gy - 2, 3, st[1]); pb.set(x + w - 7, gy - 4, st[3]);
        for (let i = 0; i < w; i++) {
          const lift = Math.round(Math.max(0, i - w * 0.5) * 0.16), y0 = gy - 7 - lift;
          for (let j = 0; j < 6; j++) pb.set(x + i, y0 + j, j === 0 ? wd[3] : j === 5 ? wd[0] : i % 7 === 0 ? wd[0] : H.hash2(x + i, j, 61) < 0.14 ? wd[2] : wd[1]);
          pb.set(x + i, y0 + 6, dk);
          // железни обкови и нитове
          if (i % 13 === 4 || i % 13 === 5) for (let j = 0; j < 6; j++) pb.set(x + i, y0 + j, j === 2 ? C('#6a6a72') : iron);
        }
        // пантата с изкривения шип
        pb.rect(x - 3, gy - 6, 4, 3, iron); pb.set(x - 4, gy - 7, iron); pb.set(x - 5, gy - 8, C('#6a6a72'));
        // отчупеният край: трески
        const ex = x + w, ey = gy - 7 - Math.round(w * 0.5 * 0.16);
        for (let j = 0; j < 6; j++) { const len = [3, 1, 4, 2, 5, 1][j]; pb.hline(ex, ex + len - 1, ey + j, j & 1 ? wd[2] : wd[3]); }
        for (let i = 0; i < 6; i++) { const sx = x + 4 + ((i * 23) % (w + 8)), sy = gy - 1 - (i & 1); pb.line(sx, sy, sx + 3, sy - (i % 3 === 0 ? 1 : 0), i & 1 ? wd[3] : wd[2]); }
        break;
      }
      case 'fence': {
        // съборена дървена ограда: строшен кол, наклонен кол, скъсана греда, колове и трески по земята
        const w = (d.w || 3) * T;
        pb.rect(x, gy - 24, 4, 24, wd[1]); pb.vline(x, gy - 24, gy - 1, wd[2]); pb.vline(x + 3, gy - 24, gy - 1, wd[0]);
        for (let i = 0; i < 4; i++) pb.vline(x + i, gy - 25 - [2, 0, 3, 1][i], gy - 25, wd[3]);
        // наклоненият кол
        for (let k = 0; k < 20; k++) { const px = x + w - 6 + Math.round(k * 0.45), py = gy - 1 - k; pb.hline(px, px + 2, py, k > 17 ? wd[3] : wd[1]); pb.set(px + 3, py, wd[0]); }
        // скъсаната напречна греда виси от кола към земята
        plank(x + 4, gy - 17, x + w - 10, gy - 3, 3);
        for (let j = 0; j < 3; j++) pb.set(x + w - 9 + j, gy - 3 + (j & 1), wd[3]);
        // колове със заострени върхове на земята
        for (let i = 0; i < Math.floor(w / 7); i++) {
          const px = x + 7 + i * 7, py = gy - 2 - (i % 2);
          pb.hline(px, px + 8, py, wd[1]); pb.hline(px, px + 8, py + 1, wd[0]); pb.set(px + 9, py, wd[2]); pb.set(px + 10, py + 1, wd[0]);
        }
        for (let i = 0; i < 5; i++) { const sx = x + 3 + ((i * 19) % w); pb.line(sx, gy - 1, sx + 2, gy - 2, wd[3]); }
        break;
      }
      case 'pickets': {
        // ограда с пролука по средата (оттам селяните се прибират в двора)
        const w = (d.w || 6) * T, g0 = x + (d.gap || 2) * T, g1 = g0 + 2 * T;
        pb.rect(x, gy - 17, w, 2, wd[0]); pb.rect(x, gy - 8, w, 2, wd[0]);
        for (let xx = x; xx < x + w; xx += 6) {
          if (xx > g0 - 3 && xx < g1) continue;
          pb.rect(xx, gy - 26, 4, 26, wd[1]); pb.vline(xx, gy - 26, gy - 1, wd[2]); pb.set(xx + 1, gy - 27, wd[1]); pb.set(xx + 2, gy - 27, wd[1]);
        }
        pb.rect(g0 - 1, gy - 28, 2, 28, wd[0]);
        plank(g0 + 4, gy - 3, g0 + 14, gy - 2, 2);
        pb.rect(g0 + 1, gy - 26, g1 - g0 - 2, 26 - 1, C('#2a2018'));
        break;
      }
      case 'cartOver': {
        // каруцата лежи на една страна: дъното към улицата, колелото стърчи нагоре, разсипано сено
        pb.rect(x, gy - 22, 30, 20, wd[1]); pb.rect(x, gy - 22, 30, 2, wd[3]); pb.hline(x, x + 29, gy - 3, dk);
        for (let xx = x + 4; xx < x + 30; xx += 7) pb.vline(xx, gy - 21, gy - 3, wd[0]);
        pb.line(x + 30, gy - 4, x + 46, gy - 2, wd[1]); pb.line(x + 30, gy - 5, x + 46, gy - 3, wd[0]);
        for (const [wx, wy] of [[x + 6, gy - 28], [x + 26, gy - 8]]) { pb.disc(wx, wy, 7, wd[0]); pb.disc(wx, wy, 5.5, wd[2]); pb.disc(wx, wy, 1.6, dk); for (let a = 0; a < 6; a++) pb.line(wx, wy, wx + Math.cos(a) * 5, wy + Math.sin(a) * 5, wd[1]); }
        const hc = P4(['#8a6a2a', '#b08a3a', '#d2ac52', '#ead070']);
        for (let i = 0; i < 40; i++) { const hx = x - 12 + ((i * 37) % 22), hy = gy - 1 - ((i * 13) % 4); pb.set(hx, hy, hc[i % 4]); }
        // откаченото колело лежи на калдъръма
        pb.ellipse(x + 58, gy - 3, 8, 3, wd[0]); pb.ellipse(x + 58, gy - 3, 6, 2, wd[2]); pb.ellipse(x + 58, gy - 3, 2, 1, dk);
        // чували с жито, единият разпран
        const sk = P4(['#6a5a3a', '#8a7a52', '#b09e72', '#cdbd92']);
        for (const [sx, s] of [[x - 18, 0], [x - 9, 1]]) {
          pb.ellipse(sx, gy - 6, 6, 6, sk[1]); pb.ellipse(sx - 1, gy - 8, 4, 3, sk[2]); pb.hline(sx - 5, sx + 5, gy - 1, sk[0]);
          pb.rect(sx - 1, gy - 13, 3, 2, sk[0]); pb.set(sx, gy - 14, C('#8a5a2a'));
          if (s) for (let i = 0; i < 8; i++) pb.set(sx + 6 + i, gy - 1 - (i % 2), C(i & 1 ? '#d8b860' : '#b8983a'));
        }
        // строшена дъска от каросерията
        plank(x + 32, gy - 9, x + 44, gy - 3, 2);
        break;
      }
      case 'shutter': {
        // откъснат капак под прозореца
        const sc = C(d.col || '#3e5a3a');
        for (let j = 0; j < 4; j++) pb.hline(x, x + 12, gy - 4 + j, j === 0 ? H.u32shade(sc, 0.2) : sc);
        pb.vline(x + 4, gy - 4, gy - 1, H.u32shade(sc, -0.3)); pb.vline(x + 8, gy - 4, gy - 1, H.u32shade(sc, -0.3)); pb.hline(x, x + 12, gy - 1, dk);
        break;
      }
      case 'barn': {
        // плевня: дъсчена задна стена, сено вътре, сламен покрив с овъглени петна
        const w = (d.w || 9) * T, top = gy - 64, hc = P4(['#6a4a1e', '#8a6a2a', '#b08a3a', '#d2ac52']), ch = C('#2a1e16');
        for (let y = top + 12; y < gy; y++) for (let xx = x + 2; xx < x + w - 2; xx++) pb.set(xx, y, (xx >> 2) % 3 === 0 ? wd[0] : H.hash2(xx >> 2, y >> 3, 41) < 0.2 ? ch : wd[1]);
        for (const px of [x + 2, x + w - 6]) { pb.rect(px, top + 10, 4, gy - top - 10, wd[2]); pb.vline(px, top + 10, gy - 1, wd[3]); }
        for (let y = gy - 26; y < gy; y++) { const k = (y - (gy - 26)) / 26; for (let xx = x + 10; xx < x + w - 12; xx++) if (H.hash2(xx, y >> 1, 43) < 0.35 + k * 0.6) pb.set(xx, y, hc[(H.hash2(xx >> 1, y, 44) * 4) | 0]); }
        for (let y = top; y < top + 12; y++) { const k = (y - top) / 12; for (let xx = Math.round(x - 6 + (1 - k) * 8); xx < Math.round(x + w + 6 - (1 - k) * 8); xx++) pb.set(xx, y, H.hash2(xx >> 2, y >> 1, 45) < 0.3 ? ch : hc[(H.hash2(xx, y, 46) * 3 + 1) | 0]); }
        pb.hline(x - 6, x + w + 5, top + 12, dk);
        // изгорелите места в покрива: дупки с ребрата на покрива и тлеещ ръб
        for (const k of [0.28, 0.7]) {
          const hx = Math.round(x + w * k);
          for (let y = top + 2; y < top + 12; y++) { const half = 5 + ((y * 7) % 3); for (let xx = hx - half; xx <= hx + half; xx++) pb.set(xx, y, C('#1a0e0a')); pb.set(hx - half - 1, y, C('#e0661e')); pb.set(hx + half + 1, y, C('#c03a10')); }
          for (const rx of [hx - 3, hx + 2]) pb.vline(rx, top + 2, top + 11, C('#3a2418'));
        }
        // овъглени върхове на стълбовете и паднала греда вътре
        for (const px of [x + 2, x + w - 6]) for (let y = top + 10; y < top + 22; y++) for (let i = 0; i < 4; i++) if (H.hash2(px + i, y, 47) < 0.7 - (y - top - 10) / 18) pb.set(px + i, y, ch);
        for (let k = 0; k < 3; k++) pb.line(x + 16, top + 18 + k, x + w - 22, gy - 10 + k, k === 0 ? wd[2] : k === 2 ? ch : wd[0]);
        // тлеещи въглени в сеното
        for (let i = 0; i < 14; i++) { const ex = x + 12 + ((i * 37) % (w - 26)), ey = gy - 3 - ((i * 11) % 18); pb.set(ex, ey, C(i % 3 ? '#ff8a2a' : '#ffd27a')); if (i % 2) pb.set(ex + 1, ey, C('#c03a10')); }
        break;
      }
      case 'slab': {
        // равна каменна плоча на прага (безопасната площадка)
        const w = (d.w || 3) * T;
        pb.rect(x, gy - 2, w, 2, st[3]); pb.hline(x, x + w - 1, gy - 3, st[2]);
        for (let xx = x + 8; xx < x + w; xx += 12) pb.vline(xx, gy - 3, gy - 1, st[0]);
        break;
      }
    }
  };

  // отломки по калдъръма: парчета керемиди, трески, камъчета и пепел (d.w плочки)
  D.debris = function (pb, d) {
    const x0 = d.x * T + (d.ox || 0), gy = d.gy * T, w = (d.w || 2) * T, r = H.rng(d.x * 31 + 7), wd = wood();
    const tile = [C('#a8402a'), C('#cc5a36'), C('#7a2a1a')], ash = [C('#3a3634'), C('#5a5652'), C('#2a2624')];
    for (let i = 0; i < w / 4; i++) {
      const x = Math.round(x0 + r.range(0, w)), kind = r();
      if (kind < 0.4) { const c = tile[(r() * 3) | 0]; pb.rect(x, gy - 2, 3, 2, c); pb.set(x + 3, gy - 1, tile[2]); pb.set(x, gy - 3, r() < 0.5 ? tile[1] : c); }
      else if (kind < 0.62) { const dir = r() < 0.5 ? 1 : -1; pb.line(x, gy - 1, x + 4 * dir, gy - 2 - (r() < 0.3 ? 1 : 0), wd[r() < 0.5 ? 2 : 3]); }
      else if (kind < 0.8) { pb.rect(x, gy - 2, 2, 2, C('#8c867a')); pb.set(x, gy - 2, C('#c8c2b4')); }
      else { pb.set(x, gy - 1, ash[(r() * 3) | 0]); pb.set(x + 1, gy - 1, ash[0]); }
    }
  };
  // опушено петно на калдъръма (след пожара)
  D.scorch = function (pb, d) {
    const cx = d.x * T + (d.ox || 0), gy = d.gy * T, rx = (d.w || 2) * 8, r = H.rng(d.x * 17 + 3);
    for (let y = gy - 2; y < gy + 6; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - gy - 1) / 5, q = dx * dx + dy * dy;
      if (q < 1 && H.hash2(x >> 1, y, 77) > q * 0.9) { const c = pb.get(x, y); if (c) pb.set(x, y, H.u32shade(c, -0.5 * (1 - q * 0.6))); }
    }
    for (let i = 0; i < rx / 3; i++) pb.set(cx + r.range(-rx * 0.7, rx * 0.7), gy - 1 + r.range(0, 4), C(r() < 0.3 ? '#ff8a2a' : '#4a4644'));
  };
  // комин на покрива (върху плътните клетки S): мазан, с тухлен венец и капак; от него излиза дим
  D.chimney = function (pb, d, lv, t) {
    const x = d.x * T, top = d.top * T, base = d.base * T, pl = plaster(t.light), dk = C('#1e140c');
    pb.rect(x, top, T, base - top, pl[2]);
    for (let y = top; y < base; y++) { pb.set(x, y, pl[0]); pb.set(x + T - 1, y, dk); if (H.hash2(x, y, 81) < 0.12) pb.set(x + 3 + ((y * 7) % 9), y, pl[1]); }
    for (let y = top + 4; y < base; y += 6) for (let xx = x + 1; xx < x + T - 1; xx++) if (H.hash2(xx >> 2, y, 82) < 0.25) pb.set(xx, y, pl[1]);
    pb.rect(x - 2, top - 3, T + 4, 4, C('#a8402a')); pb.hline(x - 2, x + T + 1, top - 4, C('#cc5a36')); pb.hline(x - 2, x + T + 1, top + 1, dk);
    pb.rect(x + 3, top - 7, T - 6, 4, C('#7a2a1a')); pb.hline(x + 2, x + T - 3, top - 8, C('#cc5a36'));
    pb.rect(x + 5, top - 4, T - 10, 2, C('#14100c'));
    lv.smoke = lv.smoke || []; lv.smoke.push({ x: x + T / 2, y: top - 8 });
  };
  // гълъбарник на покрива (върху плътните клетки S): дъсчена кутия, покривче, дупки, кацнали гълъби
  D.dovecote = function (pb, d, lv, t) {
    const x = d.x * T, w = (d.w || 4) * T, top = d.top * T, base = d.base * T, wd = wood(), dk = C('#1e140c');
    for (let y = top; y < base; y++) for (let xx = x; xx < x + w; xx++) pb.set(xx, y, (xx - x) % 6 === 0 ? wd[0] : H.hash2(xx >> 1, y >> 3, 83) < 0.15 ? wd[2] : wd[1]);
    pb.vline(x, top, base - 1, dk); pb.vline(x + w - 1, top, base - 1, dk);
    roofFace(pb, x + w / 2 - 3, x + w / 2 + 3, x - 6, x + w + 6, top - 16, top + 1, t.light);
    const wh = [C('#f2f0ea'), C('#c8c8d0'), C('#8a8a96')];
    for (let i = 0; i < 3; i++) {
      const hx = x + 10 + i * Math.floor((w - 20) / 2), hy = top + 14;
      pb.disc(hx, hy, 4, C('#14100c')); pb.rect(hx - 5, hy + 5, 10, 2, wd[2]);
      if (i !== 1) { pb.rect(hx - 2, hy + 1, 4, 3, wh[1]); pb.set(hx - 1, hy, wh[0]); pb.set(hx + 2, hy + 1, C('#e8a040')); }
    }
    for (const [px, py] of [[x + 6, top - 12], [x + w - 12, top - 10]]) { pb.rect(px, py, 5, 3, wh[0]); pb.set(px + 5, py, wh[1]); pb.set(px - 1, py + 1, wh[2]); pb.set(px + 4, py - 1, wh[1]); pb.set(px + 5, py - 1, C('#e8a040')); }
    for (let y = top + 24; y < base; y += 10) pb.hline(x + 2, x + w - 3, y, wd[0]);
  };
  // кула над порта (върху плътните клетки S): керемиден покрив с връх, корниз, арка над отвора, мазгала
  D.tower = function (pb, d, lv, t) {
    const x = d.x * T, w = (d.w || 2) * T, top = d.top * T, gy = d.gy * T, cx = x + w / 2, st = P4(['#5a554c', '#8c867a', '#aaa498', '#c8c2b4']);
    // корниз
    pb.rect(x - 3, top, w + 6, 4, st[2]); pb.hline(x - 3, x + w + 2, top, st[3]); pb.hline(x - 3, x + w + 2, top + 4, st[0]);
    if (d.roof !== false) {
      roofFace(pb, cx - 2, cx + 2, x - 8, x + w + 8, top - 20, top + 1, t.light);
      pb.vline(cx, top - 28, top - 20, C('#3a3a40')); pb.disc(cx, top - 29, 2, C('#c9a24a'));
    }
    // мазгала
    if (d.slit !== false) { const sy = top + 22; pb.rect(cx - 1, sy, 3, 12, C('#0c0a10')); pb.rect(cx - 3, sy + 4, 7, 3, C('#0c0a10')); pb.vline(cx - 2, sy, sy + 12, st[3]); }
    // арка над отвора: клинести камъни
    const oh = (d.open === undefined ? 3 : d.open) * T, oy = gy - oh, R = w / 2 + 3;
    if (oh) for (let a = 0; a <= Math.PI; a += 0.05) {
      const k = Math.floor(a / (Math.PI / 7));
      for (let rr = R - 1; rr < R + 5; rr++) pb.set(cx + Math.cos(a) * rr, oy + 2 - Math.sin(a) * rr * 0.5, rr === R + 4 ? st[0] : k & 1 ? st[2] : st[3]);
    }
    if (oh) { pb.rect(cx - 2, oy - R * 0.5 - 4, 5, 6, st[3]); pb.hline(cx - 2, cx + 2, oy - R * 0.5 + 1, st[0]); }
    if (d.vines) { const lf = P4(['#1e3a1e', '#2f5a2a', '#4a7a34', '#6a9a44']); for (let q = 0; q < 26; q++) pb.set(x + w - 2 + ((q >> 2) & 1), top + 4 + q, lf[q % 3 === 0 ? 2 : 1]); }
  };

  // ---------- фонове на слоеве ----------
  function skyLayer(w, h, stops, seed, stars) {
    const pb = new H.PB(w, h), cols = stops.map((s) => H.rgbOf(s[1]));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const v = y / h + (H.bayer(x, y) - 0.5) * 0.045;
        let i = 0; while (i < stops.length - 2 && v > stops[i + 1][0]) i++;
        const a = stops[i], b = stops[i + 1], k = H.clamp((v - a[0]) / (b[0] - a[0]), 0, 1);
        const kk = Math.round(k * 5) / 5; // ивици
        const c0 = cols[i], c1 = cols[i + 1];
        pb.d[y * w + x] = H.u32(H.lerp(c0[0], c1[0], kk), H.lerp(c0[1], c1[1], kk), H.lerp(c0[2], c1[2], kk));
      }
    }
    if (stars) { const r = H.rng(seed); for (let i = 0; i < (w * h) / 300; i++) { const x = r.int(0, w - 1), y = r.int(0, Math.floor(h * 0.7)); pb.set(x, y, r() < 0.2 ? C('#ffffff') : C('#9aa6d0')); } }
    return pb;
  }
  function cloud(pb, x, y, s, cols, r) {
    const blobs = [];
    const n = 4 + Math.floor(s * 3);
    for (let i = 0; i < n; i++) blobs.push([x + r.range(-1, 1) * s * 18, y + r.range(-0.4, 0.3) * s * 8, r.range(5, 11) * s]);
    blobs.push([x, y + s * 4, 12 * s]);
    for (const b of blobs) for (let yy = Math.floor(b[1] - b[2]); yy <= b[1] + b[2] * 0.6; yy++) for (let xx = Math.floor(b[0] - b[2] * 1.3); xx <= b[0] + b[2] * 1.3; xx++) {
      const dx = (xx - b[0]) / 1.3, dy = yy - b[1];
      if (dx * dx + dy * dy > b[2] * b[2]) continue;
      const L = 0.55 - dy / b[2] * 0.45 + dx / b[2] * 0.15 + (H.bayer(xx, yy) - 0.5) * 0.25;
      const c = cols[L > 0.78 ? 0 : L > 0.5 ? 1 : L > 0.28 ? 2 : 3];
      const ww = pb.w; pb.d[(((yy % pb.h) + pb.h) % pb.h) * ww + (((xx % ww) + ww) % ww)] = c;
    }
  }
  function ridgeLayer(w, h, o) {
    const pb = new H.PB(w, h), cols = o.cols.map(C), haze = o.haze ? C(o.haze) : 0;
    const ry = new Float32Array(w + 4);
    for (let x = 0; x < w + 4; x++) {
      const xx = x + o.seed * 1000;
      let n = H.fbm1(xx / o.scale, o.seed, 5);
      if (o.peaky) n = Math.pow(n, 1.6) * 1.4;
      ry[x] = o.base - n * o.amp;
    }
    for (let x = 0; x < w; x++) {
      const top = Math.round(ry[x + 2]), slope = (ry[x + 4] - ry[x]) / 4;
      for (let y = Math.max(0, top); y < h; y++) {
        const depth = y - top;
        const gully = H.fbm1((x + depth * (slope > 0 ? -0.6 : 0.6)) / (o.scale * 0.08), o.seed + 5, 3);
        let L = 0.5 + slope * (o.lightDir || 1) * 1.6 + (gully - 0.5) * 0.9 * Math.min(1, depth / 10) + (H.bayer(x, y) - 0.5) * 0.18;
        let c = cols[L > 0.68 ? 0 : L > 0.42 ? 1 : 2];
        if (o.snow && y < o.snow && depth < 22 && L > 0.4 && gully > 0.42) c = C(o.snowCol || '#e4ecf4');
        if (haze && y > o.hazeFrom) { const k = H.clamp((y - o.hazeFrom) / (h - o.hazeFrom), 0, 1); if (H.bayer(x, y) < k * 0.9) c = haze; }
        pb.d[y * w + x] = c;
      }
      if (o.trees) {
        // назъбен силует от дървета
        for (let k = 0; k < 3; k++) if (H.hash2(x, k, o.seed) < 0.33) pb.set(x, top - 1 - k, cols[1]);
      }
    }
    return pb;
  }
  // планински върхове с гръбнак: огряна и сенчеста страна, сняг и улеи
  function peaksLayer(w, h, o) {
    const pb = new H.PB(w, h), r = H.rng(o.seed), cols = o.cols.map(C), snow = C(o.snowCol || '#e4ecf4'), snowS = C(o.snowShade || '#b8c4dc');
    const haze = o.haze ? C(o.haze) : 0, peaks = [];
    for (let x = -80; x < w + 80; x += r.int(38, 86)) peaks.push({ x, y: o.base - o.amp * r.range(0.45, 1), sl: r.range(1.1, 1.7), sr: r.range(1.1, 1.7), sk: r.range(-0.25, 0.25), s: r.int(1, 999) });
    peaks.sort((a, b) => a.y - b.y);
    const ld = o.lightDir || 1;
    for (const p of peaks) {
      for (let y = Math.max(0, Math.floor(p.y)); y < h; y++) {
        const d = y - p.y, xl = p.x - d * p.sl, xr = p.x + d * p.sr;
        const spine = p.x + d * p.sk + Math.sin(d * 0.09 + p.s) * 2.5;
        for (let x = Math.max(0, Math.floor(xl)); x <= Math.min(w - 1, Math.ceil(xr)); x++) {
          const side = (x - spine) * ld; // >0 огряна страна
          const rel = (x - spine) / Math.max(1, d);
          const streak = H.noise1(rel * 9 + p.s, p.s) + H.noise1(d / 14 + rel * 3, p.s + 3) * 0.4;
          let L = (side > 0 ? 0.72 : 0.3) + (streak - 0.7) * 0.5 + (H.bayer(x, y) - 0.5) * 0.12;
          let c = cols[L > 0.62 ? 0 : L > 0.36 ? 1 : 2];
          if (o.snow && d < (o.snowDepth || 26) * (0.55 + streak * 0.6)) c = side > 0 ? snow : snowS;
          if (haze && y > o.hazeFrom) { const k = H.clamp((y - o.hazeFrom) / (h - o.hazeFrom), 0, 1); if (H.bayer(x, y) < k * 0.9) c = haze; }
          pb.d[y * w + x] = c;
        }
      }
    }
    return pb;
  }
  function forestHills(w, h, o) {
    const pb = new H.PB(w, h), cols = o.cols.map(C), r = H.rng(o.seed);
    const ry = (x) => o.base - H.fbm1((x + o.seed * 777) / o.scale, o.seed, 4) * o.amp;
    for (let x = 0; x < w; x++) for (let y = Math.round(ry(x)); y < h; y++) pb.d[y * w + x] = cols[1];
    // корони на дървета
    for (let i = 0; i < (w * (h - o.base + o.amp)) / 22; i++) {
      const x = r.range(0, w), top = ry(x), y = top + r.range(-2, h - top) * Math.pow(r(), 1.5), rr = r.range(2.5, o.crown || 5);
      for (let yy = Math.floor(y - rr); yy <= y + rr; yy++) for (let xx = Math.floor(x - rr); xx <= x + rr; xx++) {
        const dx = xx - x, dy = yy - y; if (dx * dx + dy * dy > rr * rr || yy < 0 || yy >= h || xx < 0 || xx >= w) continue;
        const L = 0.5 + (dx * (o.lightDir || 1) * 0.5 - dy * 0.7) / rr * 0.5 + (H.bayer(xx, yy) - 0.5) * 0.3;
        pb.d[yy * w + xx] = cols[L > 0.78 ? 3 : L > 0.5 ? 0 : L > 0.25 ? 1 : 2];
      }
    }
    if (o.haze) { const hz = C(o.haze); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (pb.d[y * w + x] && y > o.hazeFrom && H.bayer(x, y) < ((y - o.hazeFrom) / (h - o.hazeFrom)) * 0.7) pb.d[y * w + x] = hz; }
    return pb;
  }
  // плътна шума с неравен долен ръб (горски покрив)
  function canopy(pb, w, base, amp, lf, seed, ld) {
    const edge = (x) => base + (H.fbm1(x / 30, seed, 3) - 0.5) * amp * 2;
    for (let x = 0; x < w; x++) {
      const yb = edge(x);
      for (let y = 0; y < yb && y < pb.h; y++) {
        const n = H.fbm2(x / 9, y / 7, seed, 2), depth = (yb - y) / 18;
        let L = 0.25 + n * 0.6 + Math.min(0.3, 0.3 - depth * 0.1) + (H.bayer(x, y) - 0.5) * 0.22;
        if (y > yb - 3) L -= 0.25;
        pb.set(x, y, lf[L > 0.8 ? 3 : L > 0.58 ? 2 : L > 0.36 ? 1 : 0]);
      }
    }
    // висящи кичури листа под ръба
    const r = H.rng(seed);
    for (let i = 0; i < w / 9; i++) {
      const x = r.range(0, w), y = edge(x) + r.range(-2, 6), rr = r.range(3, 7);
      for (let yy = Math.floor(y - rr); yy < y + rr; yy++) for (let xx = Math.floor(x - rr); xx < x + rr; xx++) {
        const dx = xx - x, dy = yy - y; if (dx * dx + dy * dy >= rr * rr) continue;
        const L = 0.5 + (dx * (ld || 1) * 0.3 - dy * 0.7) / rr * 0.5 + (H.bayer(xx, yy) - 0.5) * 0.3;
        pb.set(xx, yy, lf[L > 0.78 ? 3 : L > 0.5 ? 2 : L > 0.25 ? 1 : 0]);
      }
    }
  }
  function church(pb, x, y, night) {
    const wall = night ? C('#8a86a0') : C('#f0e4cc'), sh = night ? C('#5a5670') : C('#c8b898'), roof = night ? C('#5a2a30') : C('#b04a2a'), dk = C('#2a1a14');
    pb.rect(x, y - 16, 26, 16, wall); pb.rect(x, y - 16, 6, 16, sh);
    pb.poly([[x - 2, y - 16], [x + 13, y - 24], [x + 28, y - 16]], roof);
    pb.rect(x + 18, y - 34, 9, 34, wall); pb.rect(x + 18, y - 34, 3, 34, sh);
    pb.poly([[x + 17, y - 34], [x + 22.5, y - 42], [x + 28, y - 34]], roof);
    pb.vline(x + 22, y - 48, y - 42, C('#d9b040')); pb.hline(x + 20, x + 24, y - 46, C('#d9b040'));
    pb.rect(x + 21, y - 30, 3, 5, dk); pb.rect(x + 8, y - 10, 3, 5, dk); pb.rect(x + 14, y - 10, 3, 5, dk);
    if (night) { pb.set(x + 9, y - 8, C('#f0b050')); pb.set(x + 15, y - 8, C('#f0b050')); }
  }
  function tinyHouse(pb, x, y, s, night, r) {
    const wall = night ? C('#7a7690') : r() < 0.5 ? C('#f0e4cc') : C('#e6d6b8'), sh = night ? C('#55516a') : C('#c4b090'), roof = night ? C('#4a2228') : r() < 0.5 ? C('#b04a2a') : C('#c45a32'), dk = C('#3a2418');
    const w = Math.round(12 * s), hh = Math.round(9 * s);
    pb.rect(x, y - hh, w, hh, wall); pb.rect(x, y - hh, 2, hh, sh);
    pb.poly([[x - 2, y - hh], [x + 1, y - hh - 5 * s], [x + w - 1, y - hh - 5 * s], [x + w + 2, y - hh]], roof);
    pb.hline(x - 2, x + w + 1, y - hh, dk);
    for (let i = 0; i < Math.floor(w / 5); i++) pb.rect(x + 2 + i * 5, y - hh + 3, 2, 2, night && r() < 0.6 ? C('#f2b450') : dk);
  }
  function fortressSil(pb, x, y, s, night) {
    const c1 = C('#2a2e4a'), c2 = C('#353a5a'), lit = C('#f0b050');
    pb.rect(x, y - 30 * s, 120 * s, 30 * s, c1);
    for (let i = 0; i < 120 * s; i += 6 * s) pb.rect(x + i, y - 34 * s, 3 * s, 4 * s, c1);
    for (const tx of [0, 50, 105]) { pb.rect(x + tx * s, y - 52 * s, 16 * s, 52 * s, c2); for (let i = 0; i < 16 * s; i += 5 * s) pb.rect(x + tx * s + i, y - 56 * s, 3 * s, 4 * s, c2); pb.set(x + tx * s + 7 * s, y - 40 * s, lit); pb.set(x + tx * s + 7 * s, y - 39 * s, lit); }
    for (let i = 0; i < 8; i++) pb.set(x + (10 + i * 13) * s, y - 14 * s, lit);
  }

  // слоеве за тема; vw = ширина на изгледа, maxX/maxY = най-далечна позиция на камерата
  H.buildParallax = function (theme, maxX, maxY) {
    const out = [], VW = H.VW, VH = H.VH;
    const mk = (f, fn, opt) => {
      const w = Math.ceil(VW + maxX * f) + 4, h = Math.ceil(VH + maxY * f) + 2, oy = Math.round(maxY * f);
      const pb = fn(w, h, oy);
      out.push(Object.assign({ c: pb.toCanvas(), f, w, h }, opt || {}));
    };
    if (theme === 'village') {
      mk(0, (w, h) => {
        const pb = skyLayer(w, h, [[0, '#4a68a6'], [0.25, '#7484bc'], [0.45, '#c68ea4'], [0.62, '#eba486'], [0.8, '#f6cc90'], [1, '#f8dca4']], 1);
        pb.disc(492, 118, 18, C('#f9d89a')); pb.disc(492, 118, 14, C('#fff0c0')); pb.disc(492, 118, 11, C('#fffae0'));
        return pb;
      });
      mk(0.04, (w, h, oy) => { const pb = new H.PB(w, h), r = H.rng(7), cols = P4(['#fff0d8', '#f6c0a4', '#c993ac', '#8a7aa8']).map((c) => c); for (let i = 0; i < w / 90; i++) cloud(pb, r.range(0, w), oy + r.range(30, 120), r.range(0.7, 1.4), [cols[0], cols[1], cols[2], cols[3]], r); return pb; }, { drift: 3 });
      mk(0.1, (w, h, oy) => peaksLayer(w, h, { seed: 3, base: oy + 236, amp: 130, cols: ['#8ea6cf', '#6a84b4', '#536c9c'], snow: true, snowDepth: 24, snowShade: '#b4bedc', haze: '#a8b4d4', hazeFrom: oy + 196, lightDir: 1 }));
      mk(0.2, (w, h, oy) => ridgeLayer(w, h, { seed: 9, base: oy + 262, amp: 80, scale: 110, cols: ['#5f8a8e', '#4a7078', '#3a5a66'], haze: '#8aa2b4', hazeFrom: oy + 230, trees: true }));
      mk(0.34, (w, h, oy) => { const pb = forestHills(w, h, { seed: 5, base: oy + 284, amp: 56, scale: 90, cols: ['#4f8a3e', '#3a6e36', '#2a5230', '#7aae4e'], crown: 5, haze: '#7a9a7a', hazeFrom: oy + 270 }); church(pb, Math.round(w * 0.32), oy + 232, false); church(pb, Math.round(w * 0.78), oy + 242, false); return pb; });
      mk(0.55, (w, h, oy) => {
        const pb = new H.PB(w, h), r = H.rng(13);
        for (let x = 0; x < w; x += r.int(22, 46)) { const y = oy + 300 - Math.round(H.fbm1(x / 120, 4) * 40); for (let k = 0; k < 2; k++) tinyHouse(pb, x + k * 16 + r.int(-3, 3), y - k * 6, r.range(1, 1.4), false, r); }
        const g = P4(['#2a5230', '#3a6e36', '#5a9238', '#86b85a']);
        for (let i = 0; i < w / 14; i++) { const x = r.range(0, w), y = oy + 306 - H.fbm1(x / 120, 4) * 40 + r.range(-10, 12), rr = r.range(5, 10); for (let yy = Math.floor(y - rr); yy < y + rr; yy++) for (let xx = Math.floor(x - rr); xx < x + rr; xx++) { const dx = xx - x, dy = yy - y; if (dx * dx + dy * dy < rr * rr) { const L = 0.5 + (dx * 0.4 - dy * 0.7) / rr * 0.5 + (H.bayer(xx, yy) - 0.5) * 0.3; pb.set(xx, yy, g[L > 0.75 ? 3 : L > 0.5 ? 2 : L > 0.25 ? 1 : 0]); } } }
        for (let x = 0; x < w; x++) { const y = oy + 306 - Math.round(H.fbm1(x / 120, 4) * 40) + 10; for (let yy = y; yy < h; yy++) pb.set(x, yy, g[yy < y + 2 ? 2 : 1]); }
        return pb;
      });
    } else if (theme === 'forest') {
      mk(0, (w, h) => skyLayer(w, h, [[0, '#5c94cc'], [0.35, '#86b4dc'], [0.6, '#bcd8e0'], [1, '#e0ecd0']], 2));
      mk(0.04, (w, h, oy) => { const pb = new H.PB(w, h), r = H.rng(17), cols = P4(['#ffffff', '#e8f0f4', '#b8cce0', '#8aa6c8']); for (let i = 0; i < w / 120; i++) cloud(pb, r.range(0, w), oy + r.range(20, 90), r.range(0.6, 1.2), cols, r); return pb; }, { drift: 2 });
      mk(0.1, (w, h, oy) => peaksLayer(w, h, { seed: 21, base: oy + 226, amp: 120, cols: ['#a2bada', '#80a0c8', '#6886b2'], snow: true, snowDepth: 22, snowShade: '#c4d0e4', haze: '#c0d2e2', hazeFrom: oy + 186, lightDir: -1 }));
      mk(0.2, (w, h, oy) => forestHills(w, h, { seed: 22, base: oy + 250, amp: 70, scale: 100, cols: ['#5a8a6a', '#4a7660', '#3a6254', '#7aa878'], crown: 4, haze: '#a8c4b8', hazeFrom: oy + 220, lightDir: -1 }));
      // далечни букове
      mk(0.38, (w, h, oy) => {
        const pb = new H.PB(w, h), r = H.rng(23), tr = P4(['#6e8674', '#82998a', '#97ab9a', '#aabca8']), lf = P4(['#6a965a', '#7caa62', '#94bc6c', '#b2d07e']);
        for (let x = r.int(0, 20); x < w; x += r.int(36, 72)) { const tw = r.int(3, 5); for (let y = 30; y < h; y++) for (let i = 0; i < tw; i++) pb.set(x + i, y, tr[i === 0 ? 0 : i === tw - 1 ? 2 : 1]); }
        canopy(pb, w, oy * 0 + 64, 26, lf, 25, -1);
        const g = P4(['#4a7642', '#5a8a4c', '#70a058', '#88b468']);
        for (let x = 0; x < w; x++) { const y = oy + 300 - Math.round(H.fbm1(x / 80, 24) * 30); for (let yy = y; yy < h; yy++) pb.set(x, yy, g[yy < y + 2 ? 3 : (H.bayer(x, yy) < 0.3 ? 2 : 1)]); }
        return pb;
      });
      mk(0.62, (w, h, oy) => {
        const pb = new H.PB(w, h), r = H.rng(29), tr = P4(['#4a5a4a', '#5e6e5c', '#748470', '#8a9a84']), lf = P4(['#3e6e36', '#518644', '#6ea04e', '#90be5e']);
        for (let x = 20; x < w; x += r.int(110, 190)) { const tw = r.int(8, 12); for (let y = 20; y < h; y++) for (let i = 0; i < tw; i++) { const n = H.hash2(x + i, y >> 3, 30); pb.set(x + i, y, n < 0.07 ? tr[3] : tr[i < 2 ? 0 : i > tw - 3 ? 2 : 1]); } }
        canopy(pb, w, 40, 22, lf, 31, -1);
        return pb;
      }, { rays: true });
    } else if (theme === 'gorge') {
      // клисурата: ясно небе, далечни върхове, светли варовикови стени на каньона
      mk(0, (w, h) => skyLayer(w, h, [[0, '#4e8ac8'], [0.4, '#7eaad6'], [0.7, '#b8d2dc'], [1, '#e2ead2']], 7));
      mk(0.04, (w, h, oy) => { const pb = new H.PB(w, h), r = H.rng(81), cols = P4(['#ffffff', '#eef2f4', '#c4d2e0', '#94aac4']); for (let i = 0; i < w / 110; i++) cloud(pb, r.range(0, w), oy + r.range(20, 90), r.range(0.6, 1.2), cols, r); return pb; }, { drift: 2 });
      mk(0.1, (w, h, oy) => peaksLayer(w, h, { seed: 82, base: oy + 230, amp: 120, cols: ['#a4b6d2', '#8298be', '#6a7ea8'], snow: true, snowDepth: 22, snowShade: '#c4d0e4', haze: '#c4d2e2', hazeFrom: oy + 190, lightDir: 1 }));
      mk(0.22, (w, h, oy) => ridgeLayer(w, h, { seed: 83, base: oy + 262, amp: 120, scale: 70, peaky: true, cols: ['#c8c0aa', '#a8a08a', '#8a836e'], haze: '#c8ccc0', hazeFrom: oy + 230, lightDir: 1 }));
      mk(0.4, (w, h, oy) => forestHills(w, h, { seed: 84, base: oy + 296, amp: 44, scale: 80, cols: ['#4e7e48', '#3e6a3e', '#2e5634', '#6e9e5a'], crown: 4, lightDir: 1 }));
    } else if (theme === 'mountain') {
      // мрачно зимно небе, близки заснежени върхове, борови била
      mk(0, (w, h) => skyLayer(w, h, [[0, '#6c7e98'], [0.4, '#8e9eb4'], [0.75, '#bcc8d6'], [1, '#dce2ea']], 4));
      mk(0.04, (w, h, oy) => { const pb = new H.PB(w, h), r = H.rng(51), cols = P4(['#f2f4f8', '#d6dce6', '#aab4c4', '#8a96aa']); for (let i = 0; i < w / 70; i++) cloud(pb, r.range(0, w), oy + r.range(20, 100), r.range(0.9, 1.6), cols, r); return pb; }, { drift: 5 });
      mk(0.1, (w, h, oy) => peaksLayer(w, h, { seed: 52, base: oy + 250, amp: 170, cols: ['#a6b2c4', '#8492aa', '#6a7890'], snow: true, snowDepth: 70, snowCol: '#f4f8fc', snowShade: '#c4d0e0', haze: '#c8d2de', hazeFrom: oy + 210, lightDir: 1 }));
      mk(0.22, (w, h, oy) => peaksLayer(w, h, { seed: 53, base: oy + 280, amp: 110, cols: ['#7a889e', '#5e6c84', '#4a566c'], snow: true, snowDepth: 40, snowCol: '#eef4fa', snowShade: '#b4c2d4', haze: '#a8b4c4', hazeFrom: oy + 250, lightDir: 1 }));
      mk(0.42, (w, h, oy) => {
        const pb = new H.PB(w, h), r = H.rng(54), g = P4(['#1e3430', '#28423c', '#36564c', '#e8eef6']);
        const ry = (x) => oy + 290 - H.fbm1(x / 70, 55, 3) * 46;
        for (let x = 0; x < w; x++) for (let y = Math.round(ry(x)); y < h; y++) pb.set(x, y, y < ry(x) + 2 ? g[3] : (H.bayer(x, y) < 0.15 ? g[3] : g[1]));
        for (let i = 0; i < w / 5; i++) {
          const x = r.range(0, w), base = ry(x) + r.range(2, 30), hh = r.range(14, 30);
          for (let y = 0; y < hh; y++) { const ww = (y / hh) * hh * 0.28; for (let xx = Math.round(x - ww); xx <= Math.round(x + ww); xx++) pb.set(xx, Math.round(base - hh + y), y % 6 < 2 && xx < x ? g[3] : xx > x ? g[2] : g[0]); }
        }
        return pb;
      });
    } else if (theme === 'monastery') {
      // топъл следобед в Рила
      mk(0, (w, h) => {
        const pb = skyLayer(w, h, [[0, '#4f7eb8'], [0.4, '#86a8cc'], [0.7, '#e2cca4'], [1, '#f4dcae']], 5);
        pb.disc(110, 150, 16, C('#f9d89a')); pb.disc(110, 150, 12, C('#fff0c0'));
        return pb;
      });
      mk(0.04, (w, h, oy) => { const pb = new H.PB(w, h), r = H.rng(61), cols = P4(['#fff4e0', '#f4d4b0', '#cfa8a0', '#9a8aa8']); for (let i = 0; i < w / 110; i++) cloud(pb, r.range(0, w), oy + r.range(30, 110), r.range(0.7, 1.3), cols, r); return pb; }, { drift: 3 });
      mk(0.1, (w, h, oy) => peaksLayer(w, h, { seed: 62, base: oy + 236, amp: 140, cols: ['#a0b2d0', '#7c90b6', '#62769c'], snow: true, snowDepth: 34, haze: '#c0c8d8', hazeFrom: oy + 200, lightDir: -1 }));
      mk(0.22, (w, h, oy) => forestHills(w, h, { seed: 63, base: oy + 262, amp: 70, scale: 100, cols: ['#4e7e58', '#3e684a', '#2e523c', '#6e9e66'], crown: 4, haze: '#98b0a0', hazeFrom: oy + 240, lightDir: -1 }));
      mk(0.4, (w, h, oy) => { const pb = forestHills(w, h, { seed: 64, base: oy + 292, amp: 40, scale: 80, cols: ['#3e6e36', '#2e5a2e', '#224626', '#5e8e48'], crown: 5, lightDir: -1 }); for (let i = 0; i < 4; i++) church(pb, Math.round(w * (0.15 + i * 0.24)), oy + 268 - (i % 2) * 10, false); return pb; });
    } else if (theme === 'camp') {
      // нощ над стана, огньовете осветяват хоризонта
      mk(0, (w, h) => {
        const pb = skyLayer(w, h, [[0, '#0e1028'], [0.4, '#1e1c3c'], [0.7, '#3a2a40'], [1, '#6a3a30']], 6, true);
        pb.disc(520, 64, 10, C('#3a3a5a')); pb.disc(520, 64, 8, C('#e8e0c4')); pb.disc(523, 62, 7, C('#2a2840'));
        return pb;
      });
      mk(0.1, (w, h, oy) => peaksLayer(w, h, { seed: 71, base: oy + 240, amp: 140, cols: ['#3a3e60', '#2c2e4c', '#20223a'], snow: true, snowDepth: 22, snowCol: '#8a8eac', snowShade: '#5a5e80', haze: '#3a2e40', hazeFrom: oy + 206, lightDir: -1 }));
      mk(0.24, (w, h, oy) => {
        const pb = forestHills(w, h, { seed: 72, base: oy + 286, amp: 40, scale: 90, cols: ['#2a2430', '#221e28', '#1a1620', '#3a3040'], crown: 4, lightDir: -1 });
        const r = H.rng(73), lit = C('#f0a040'), tc = C('#3a2c34'), tl = C('#4a3a40');
        for (let i = 0; i < w / 16; i++) { const x = r.range(0, w), y = oy + 286 - H.fbm1((x + 72 * 777) / 90, 72, 4) * 40 + r.range(4, 30), s = r.range(4, 8); pb.poly([[x - s, y], [x, y - s * 1.3], [x + s, y]], r() < 0.5 ? tc : tl); if (r() < 0.6) { pb.set(x, y - 1, lit); pb.set(x, y - 2, lit); } }
        return pb;
      });
    } else {
      mk(0, (w, h) => {
        const pb = skyLayer(w, h, [[0, '#0c1230'], [0.35, '#18224a'], [0.65, '#2c3462'], [1, '#4a4874']], 3, true);
        pb.disc(150, 70, 16, C('#3a4270')); pb.disc(150, 70, 13, C('#e8e4cc')); pb.disc(146, 67, 13, C('#f6f2dc')); pb.set(152, 74, C('#cfcab0')); pb.set(145, 72, C('#d8d4bc')); pb.set(151, 64, C('#d8d4bc'));
        return pb;
      });
      mk(0.04, (w, h, oy) => { const pb = new H.PB(w, h), r = H.rng(31), cols = P4(['#5a6090', '#454a78', '#363a62', '#2a2e52']); for (let i = 0; i < w / 140; i++) cloud(pb, r.range(0, w), oy + r.range(40, 110), r.range(0.6, 1.1), cols, r); return pb; }, { drift: 2 });
      mk(0.1, (w, h, oy) => peaksLayer(w, h, { seed: 41, base: oy + 240, amp: 140, cols: ['#3e4a76', '#2e385e', '#232a4a'], snow: true, snowDepth: 22, snowCol: '#8e98bc', snowShade: '#5e6890', haze: '#323a62', hazeFrom: oy + 206, lightDir: -1 }));
      mk(0.22, (w, h, oy) => { const pb = ridgeLayer(w, h, { seed: 43, base: oy + 268, amp: 90, scale: 80, peaky: true, cols: ['#2c3456', '#232a48', '#1a203a'], lightDir: -1 }); fortressSil(pb, Math.round(w * 0.55), oy + 238, 1, true); return pb; });
      mk(0.42, (w, h, oy) => forestHills(w, h, { seed: 44, base: oy + 296, amp: 50, scale: 70, cols: ['#1e3a34', '#18302c', '#122420', '#2a4a40'], crown: 4, lightDir: -1 }));
    }
    // собствени фонове от manifest.js
    const man = (window.HAIDUTI_ASSETS || {}).backgrounds || {};
    if (man[theme] && H.customLayers && H.customLayers[theme]) return H.customLayers[theme];
    return out;
  };

  // ---------- анимирани неща в нивото ----------
  H.drawWater = function (ctx, lv, cam, time) {
    const t = TH[lv.theme], wc = t.water;
    for (const run of lv.waterRuns) {
      if (run.x1 * T < cam.x - 16 || run.x0 * T > cam.x + H.VW + 16) continue;
      const y = run.y * T - Math.round(cam.y);
      for (let x = run.x0 * T; x < (run.x1 + 1) * T; x++) {
        const sx = x - Math.round(cam.x);
        if (sx < -1 || sx > H.VW) continue;
        const wv = Math.sin(x * 0.18 + time * 3) + Math.sin(x * 0.07 - time * 2);
        const yy = y + (wv > 1 ? 0 : 1);
        ctx.fillStyle = wc[2]; ctx.fillRect(sx, yy, 1, 4 - (wv > 1 ? 0 : 1));
        if (wv > 0.9) { ctx.fillStyle = wc[4]; ctx.fillRect(sx, yy, 1, 1); }
        else if (((x + Math.floor(time * 12)) % 9) === 0) { ctx.fillStyle = wc[3]; ctx.fillRect(sx, yy + 1, 1, 1); }
      }
    }
    for (const f of lv.falls || []) {
      const sx = f.x - Math.round(cam.x), sy = f.y0 - Math.round(cam.y);
      if (sx < -20 || sx > H.VW + 20) continue;
      const h = f.y1 - f.y0;
      for (let i = 0; i < f.w; i++) for (let j = 0; j < h; j++) {
        const k = (j + Math.floor(time * 60) + i * 7) % 12;
        ctx.fillStyle = k < 2 ? wc[4] : k < 6 ? wc[3] : wc[2];
        ctx.fillRect(sx + i, sy + j, 1, 1);
      }
      for (let i = -3; i < f.w + 3; i++) { const k = (i + Math.floor(time * 20)) % 4; ctx.fillStyle = k ? wc[4] : wc[3]; ctx.fillRect(sx + i, sy + h - 2 - (k & 1), 1, 2); }
    }
    for (const s of lv.spouts || []) {
      const sx = s.x - Math.round(cam.x), sy = s.y - Math.round(cam.y);
      if (sx < -10 || sx > H.VW + 10) continue;
      for (let j = 0; j < s.to - s.y; j++) { const k = (j + Math.floor(time * 30)) % 5; ctx.fillStyle = k === 0 ? wc[4] : wc[3]; ctx.fillRect(sx + (j < 3 ? j >> 1 : 1), sy + j, 2, 1); }
      ctx.fillStyle = wc[4]; ctx.fillRect(sx - 1 + (Math.floor(time * 8) % 3), sy + (s.to - s.y) - 1, 3, 1);
    }
  };
  // пламък (огнище, факла)
  H.drawFlame = function (ctx, x, y, size, time, seed) {
    const cols = ['#fff4c0', '#ffd24a', '#ff9a2a', '#e0461a', '#8a1a10'];
    const n = Math.round(size * 6);
    for (let i = 0; i < n; i++) {
      const ph = time * 9 + i * 1.7 + seed;
      const h = (Math.sin(ph) * 0.5 + 0.5) * size * 0.6 + size * (0.5 + 0.5 * Math.sin(i * 2.1 + seed));
      const dx = Math.round((i / (n - 1) - 0.5) * size * 1.2);
      const hh = Math.round(h * (1 - Math.abs(dx) / (size * 0.8)));
      for (let j = 0; j < hh; j++) {
        const k = j / Math.max(1, hh);
        ctx.fillStyle = cols[k < 0.25 ? 1 : k < 0.5 ? 2 : k < 0.8 ? 3 : 4];
        if (j < 2 && Math.abs(dx) < size * 0.3) ctx.fillStyle = cols[0];
        ctx.fillRect(Math.round(x + dx + Math.sin(ph + j * 0.4) * (k * 1.5)), Math.round(y - j), 1, 1);
      }
    }
  };
})();
