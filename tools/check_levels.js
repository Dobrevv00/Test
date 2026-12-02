// Проверка на нивата с истинската физика: достижим ли е изходът, кои предмети и жълтици не се стигат.
// Пускане: node tools/check_levels.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { console, Math, Uint8Array, Float32Array, Array, Object };
ctx.globalThis = ctx; ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['physics.js', 'levels.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx, { filename: f });
const H = ctx.H, T = 16, PW = 12, PH = 38, P = H.PHYS;

function check(i) {
  const data = H.makeLevelData(i);
  const lv = { cols: data.cols, rows: data.rows, g: H.compileGrid(data), ice: H.compileIce(data) };
  // движещите се платформи (по целия им път) и спуснатите мостове се броят за дъски
  const plank = (tx, ty) => { if (tx >= 0 && ty >= 0 && tx < lv.cols && ty < lv.rows && (lv.g[ty * lv.cols + tx] === 0 || lv.g[ty * lv.cols + tx] === 3)) lv.g[ty * lv.cols + tx] = 2; };
  for (const e of data.ents) {
    if (e.type === 'mover') {
      const pw = (e.w || 3) * T, per = e.period || 240;
      for (let k = 0; k < 96; k++) {
        const ph = (k / 96 + (e.phase || 0)) * Math.PI * 2;
        let x, y;
        if (e.path === 'circle') { x = e.x * T + 8 + Math.cos(ph) * e.r * T - pw / 2; y = e.y * T + 8 + Math.sin(ph) * e.r * T; }
        else if (e.path === 'swing') { const a = (e.amp || 0.5) * Math.sin(ph); x = e.x * T + 8 + Math.sin(a) * e.len * T - pw / 2; y = e.y * T + Math.cos(a) * e.len * T; }
        else if (e.path === 'ferry') { const s = e.stops, q = k / 95; x = (s[0] + (s[s.length - 1] - s[0]) * q) * T; y = e.y * T; }
        else { const q = (1 - Math.cos(ph)) / 2; x = e.x * T + (e.dx || 0) * T * q; y = e.y * T + (e.dy || 0) * T * q; }
        const ty = Math.round(y / T);
        for (let tx = Math.floor(x / T); tx <= Math.floor((x + pw - 1) / T); tx++) plank(tx, ty);
      }
    }
    if (e.type === 'bridge') for (let i = 0; i < e.len; i++) plank(e.x + (e.dir || 1) * (i + 1), e.y);
    if (e.type === 'crumble') for (let i = 0; i < (e.w || 3); i++) plank(e.x + i, e.y);
  }
  // тригерите, които махат препятствия (напр. кошовете на Сава), се смятат за изпълнени
  // тригерите, които добавят дъски (напр. спусната стълба), също
  for (const t of data.trigs || []) if (t.fill) { const [x0, y0, x1, y1, ch] = t.fill; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) lv.g[y * lv.cols + x] = ch === '=' || !ch ? 2 : 1; }
  for (const t of data.trigs || []) if (t.clear) { const [x0, y0, x1, y1] = t.clear; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) lv.g[y * lv.cols + x] = 0; }
  const start = data.ents.find((e) => e.type === 'start');
  const exit = data.ents.find((e) => e.type === 'exit') || { x: data.bossArena.trigger };
  // всички възможни места за патрони също трябва да се стигат
  const ents = data.ents.concat((data.ammoSpots || []).map(([x, y]) => ({ type: 'ammo', x, y })));
  const items = ents.filter((e) => ['heart', 'stone', 'stones', 'hearth', 'lever', 'cell', 'door', 'bell', 'monk', 'rifle', 'ammo', 'coin', 'key', 'rada', 'clue'].includes(e.type)).map((e) => ({ e, x: e.x * T, y: e.y * T - (e.float ? 8 : 0) - 14, w: 16, h: 14, hit: false }));
  const hazard = (b) => {
    if (b.y > lv.rows * T) return true;
    const x0 = Math.floor((b.x + 2) / T), x1 = Math.floor((b.x + b.w - 3) / T), y0 = Math.floor((b.y + 4) / T), y1 = Math.floor((b.y + b.h - 2) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { const t = H.tileAt(lv, tx, ty); if (t === 3 || t === 4) return true; }
    return false;
  };
  const touch = (b) => { for (const it of items) if (!it.hit && b.x < it.x + it.w + 6 && b.x + b.w > it.x - 6 && b.y < it.y + it.h && b.y + b.h > it.y) it.hit = true; };
  const key = (b) => Math.round(b.x / 6) + ',' + Math.round(b.y);
  const seen = new Set(), queue = [];
  const add = (b) => { const k = key(b); if (!seen.has(k)) { seen.add(k); queue.push({ x: b.x, y: b.y }); } };
  const b0 = H.makeBody(start.x * T + 2, start.y * T - PH, PW, PH);
  // уталожи на земята
  for (let k = 0; k < 60; k++) H.stepBody(b0, {}, lv);
  add(b0);
  const sims = [];
  for (const dir of [-1, 0, 1]) for (const hold of [0, 2, 6, 11, 16, 40]) for (const v0 of [0, 1]) sims.push({ dir, hold, v0, delay: 0 });
  for (const dir of [-1, 1]) for (const delay of [6, 12, 18]) sims.push({ dir, hold: 40, v0: 0, delay });
  let steps = 0;
  while (queue.length) {
    const s = queue.shift();
    for (const sm of sims) {
      const b = H.makeBody(s.x, s.y, PW, PH);
      b.onGround = true; b.coy = P.coyote;
      if (sm.v0) b.vx = sm.dir * P.runMax;
      for (let f = 0; f < 160; f++) {
        const d = f < sm.delay ? 0 : sm.dir;
        const inp = { left: d < 0, right: d > 0, jumpPressed: sm.hold > 0 && f === 0, jumpHeld: sm.hold > 0 && f < sm.hold };
        H.stepBody(b, inp, lv); steps++;
        if (hazard(b)) break;
        touch(b);
        if (b.onGround && (f > 2 || sm.hold === 0)) {
          add(b);
          if (sm.hold > 0 || f > 30) break;
        }
      }
    }
  }
  // изходът може да е зона (x2, h) или врата с E: стига да се застане при нея
  const ex = exit.x * T, ex2 = exit.x2 !== undefined ? (exit.x2 + 1) * T : exit.door ? ex + 24 : Infinity;
  const reachedExit = [...seen].some((k) => { const [qx, qy] = k.split(',').map(Number), x = qx * 6, feet = qy + PH; if (x + PW < ex || x > ex2) return false; if (exit.h !== undefined && (feet > exit.y * T + 4 || feet < (exit.y - exit.h) * T)) return false; if (exit.door && Math.abs(feet - exit.y * T) > 20) return false; return true; });
  const missing = items.filter((it) => !it.hit).map((it) => it.e.type + '@' + it.e.x + ',' + it.e.y);
  console.log(`Ниво ${data.code} (${data.name}): изход ${reachedExit ? 'ДОСТИЖИМ' : 'НЕДОСТИЖИМ'}; позиции ${seen.size}; стъпки ${steps}`);
  if (missing.length) console.log('  недостижими: ' + missing.join(' '));
  if (process.argv.includes('--map')) {
    for (let y = 0; y < lv.rows; y++) { let row = ''; for (let x = 0; x < lv.cols; x++) row += data.m[y * lv.cols + x]; console.log(row); }
  }
  return reachedExit && !missing.length;
}
let ok = true;
for (let i = 0; i < H.LEVEL_DEFS.length; i++) ok = check(i) && ok;
process.exit(ok ? 0 : 1);
