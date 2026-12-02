// Хайдути - ядро: математика, шум, цветове, пикселен буфер, текст, вход, съхранение
'use strict';
(function () {
  const H = (window.H = window.H || {});
  H.VW = 640; H.VH = 360; // вътрешна резолюция на света (16:9)
  H.UW = 1280; H.UH = 720; // резолюция на интерфейса (2x)
  H.T = 16; H.DT = 1 / 60;
  // версия на играта: всяка промяна вдига номера с 0.01 и се записва в CHANGELOG.md
  H.STAGE = 'Алфа'; H.VERSION = '0.29';
  H.versionText = () => H.STAGE + ' ' + H.VERSION;

  H.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  H.lerp = (a, b, t) => a + (b - a) * t;
  H.approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
  H.sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
  H.ease = (t) => t * t * (3 - 2 * t);

  // --- детерминиран случаен генератор ---
  H.rng = function (seed) {
    let s = (seed >>> 0) || 0x9e3779b9;
    const f = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    f.int = (a, b) => a + Math.floor(f() * (b - a + 1));
    f.range = (a, b) => a + f() * (b - a);
    f.pick = (arr) => arr[Math.floor(f() * arr.length)];
    f.chance = (p) => f() < p;
    return f;
  };
  H.hash2 = (x, y, s) => {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 7, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  H.noise1 = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return H.lerp(H.hash2(i, 0, s), H.hash2(i + 1, 0, s), u); };
  H.fbm1 = (x, s, oct) => { let a = 0, amp = 0.5, fr = 1, n = 0; for (let i = 0; i < (oct || 4); i++) { a += amp * H.noise1(x * fr, s + i * 31); n += amp; amp *= 0.5; fr *= 2; } return a / n; };
  H.noise2 = (x, y, s) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = H.hash2(ix, iy, s), b = H.hash2(ix + 1, iy, s), c = H.hash2(ix, iy + 1, s), d = H.hash2(ix + 1, iy + 1, s);
    return H.lerp(H.lerp(a, b, ux), H.lerp(c, d, ux), uy);
  };
  H.fbm2 = (x, y, s, oct) => { let a = 0, amp = 0.5, fr = 1, n = 0; for (let i = 0; i < (oct || 3); i++) { a += amp * H.noise2(x * fr, y * fr, s + i * 57); n += amp; amp *= 0.5; fr *= 2; } return a / n; };
  // Байер 4x4 за пикселно преливане
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  H.bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  // --- цветове ---
  const cache = new Map();
  H.rgbOf = (hex) => [parseInt(hex.substr(1, 2), 16), parseInt(hex.substr(3, 2), 16), parseInt(hex.substr(5, 2), 16)];
  H.col = function (hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const [r, g, b] = H.rgbOf(hex);
    const a = hex.length > 7 ? parseInt(hex.substr(7, 2), 16) : 255;
    v = ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
    cache.set(hex, v);
    return v;
  };
  H.hex = (r, g, b) => '#' + [r, g, b].map((v) => H.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  H.mix = (h1, h2, t) => { const a = H.rgbOf(h1), b = H.rgbOf(h2); return H.hex(H.lerp(a[0], b[0], t), H.lerp(a[1], b[1], t), H.lerp(a[2], b[2], t)); };
  H.shade = (hex, f) => (f >= 0 ? H.mix(hex, '#ffffff', f) : H.mix(hex, '#000000', -f));
  H.u32 = (r, g, b, a) => ((((a === undefined ? 255 : a) << 24) | (b << 16) | (g << 8) | r) >>> 0);
  H.u32mix = (c1, c2, t) => {
    const r = H.lerp(c1 & 255, c2 & 255, t), g = H.lerp((c1 >>> 8) & 255, (c2 >>> 8) & 255, t), b = H.lerp((c1 >>> 16) & 255, (c2 >>> 16) & 255, t);
    return H.u32(r | 0, g | 0, b | 0, 255);
  };

  // --- пикселен буфер ---
  class PB {
    constructor(w, h) { this.w = w | 0; this.h = h | 0; this.d = new Uint32Array(this.w * this.h); }
    set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
    get(x, y) { x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
    setIf(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x]) this.d[y * this.w + x] = c; }
    rect(x, y, w, h, c) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
      if (x1 <= x0) return;
      for (let j = y0; j < y1; j++) this.d.fill(c, j * this.w + x0, j * this.w + x1);
    }
    hline(x0, x1, y, c) { this.rect(Math.min(x0, x1), y, Math.abs(x1 - x0) + 1, 1, c); }
    vline(x, y0, y1, c) { this.rect(x, Math.min(y0, y1), 1, Math.abs(y1 - y0) + 1, c); }
    disc(cx, cy, r, c) {
      const r2 = r * r;
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
          if (dx * dx + dy * dy <= r2) this.set(x, y, c);
        }
    }
    ellipse(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) this.set(x, y, c);
        }
    }
    // плътна "капсула" между две точки, с изтъняване r1 -> r2
    capsule(x1, y1, x2, y2, r1, c, r2) {
      if (r2 === undefined) r2 = r1;
      const R = Math.max(r1, r2), vx = x2 - x1, vy = y2 - y1, L2 = vx * vx + vy * vy || 1;
      for (let y = Math.floor(Math.min(y1, y2) - R); y <= Math.ceil(Math.max(y1, y2) + R); y++)
        for (let x = Math.floor(Math.min(x1, x2) - R); x <= Math.ceil(Math.max(x1, x2) + R); x++) {
          const px = x + 0.5 - x1, py = y + 0.5 - y1;
          const t = H.clamp((px * vx + py * vy) / L2, 0, 1);
          const dx = px - vx * t, dy = py - vy * t, r = r1 + (r2 - r1) * t;
          if (dx * dx + dy * dy <= r * r) this.set(x, y, c);
        }
    }
    line(x0, y0, x1, y1, c) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        this.set(x0, y0, c);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    }
    poly(pts, c) {
      let miny = Infinity, maxy = -Infinity;
      for (const p of pts) { miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); }
      for (let y = Math.floor(miny); y <= Math.ceil(maxy); y++) {
        const yc = y + 0.5, xs = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + ((yc - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
        xs.sort((p, q) => p - q);
        for (let i = 0; i + 1 < xs.length; i += 2) {
          const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
          if (xb > xa) this.rect(xa, y, xb - xa, 1, c);
        }
      }
    }
    // шаблон от редове с букви; pal: {буква: u32}
    stamp(rows, pal, ox, oy, flip) {
      for (let y = 0; y < rows.length; y++) {
        const r = rows[y];
        for (let x = 0; x < r.length; x++) {
          const ch = r[x];
          if (ch === '.' || ch === ' ') continue;
          const c = pal[ch];
          if (c === undefined) continue;
          this.set(flip ? ox + r.length - 1 - x : ox + x, oy + y, c);
        }
      }
    }
    blit(src, ox, oy, flip, alphaOnly) {
      ox = Math.round(ox); oy = Math.round(oy);
      for (let y = 0; y < src.h; y++) {
        const ty = oy + y;
        if (ty < 0 || ty >= this.h) continue;
        for (let x = 0; x < src.w; x++) {
          const c = src.d[y * src.w + x];
          if (!c) continue;
          const tx = flip ? ox + src.w - 1 - x : ox + x;
          if (tx < 0 || tx >= this.w) continue;
          if (alphaOnly && !this.d[ty * this.w + tx]) continue;
          this.d[ty * this.w + tx] = c;
        }
      }
    }
    // контур около непрозрачните пиксели
    outline(c, diag) {
      const w = this.w, h = this.h, s = this.d, out = new Uint32Array(s);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          if (s[y * w + x]) continue;
          let n = (x > 0 && s[y * w + x - 1]) || (x < w - 1 && s[y * w + x + 1]) || (y > 0 && s[(y - 1) * w + x]) || (y < h - 1 && s[(y + 1) * w + x]);
          if (!n && diag) n = (x > 0 && y > 0 && s[(y - 1) * w + x - 1]) || (x < w - 1 && y > 0 && s[(y - 1) * w + x + 1]) || (x > 0 && y < h - 1 && s[(y + 1) * w + x - 1]) || (x < w - 1 && y < h - 1 && s[(y + 1) * w + x + 1]);
          if (n) out[y * w + x] = c;
        }
      this.d = out;
      return this;
    }
    // затъмнява пиксели, които са по ръба (за обем)
    rim(dx, dy, fn) {
      const w = this.w, h = this.h, s = this.d, out = new Uint32Array(s);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const c = s[y * w + x];
          if (!c) continue;
          const nx = x + dx, ny = y + dy;
          const nb = nx >= 0 && ny >= 0 && nx < w && ny < h ? s[ny * w + nx] : 0;
          if (!nb) out[y * w + x] = fn(c);
        }
      this.d = out;
      return this;
    }
    clone() { const p = new PB(this.w, this.h); p.d.set(this.d); return p; }
    flipX() { const p = new PB(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) p.d[y * this.w + (this.w - 1 - x)] = this.d[y * this.w + x]; return p; }
    toCanvas() {
      const cv = document.createElement('canvas');
      cv.width = this.w; cv.height = this.h;
      const ctx = cv.getContext('2d');
      const id = ctx.createImageData(this.w, this.h);
      new Uint32Array(id.data.buffer).set(this.d);
      ctx.putImageData(id, 0, 0);
      return cv;
    }
  }
  H.PB = PB;
  // осветляване / затъмняване на u32
  H.u32shade = (c, f) => {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    if (f >= 0) return H.u32(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f);
    return H.u32(r * (1 + f), g * (1 + f), b * (1 + f));
  };

  H.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // --- текст: системен шрифт, прагово изрязан, за да е пикселно чист ---
  H.FONT_SERIF = 'Georgia, Cambria, "Times New Roman", "Noto Serif", serif';
  H.FONT_SANS = '"Trebuchet MS", Verdana, "Segoe UI", "Noto Sans", Arial, sans-serif';
  const tcache = new Map();
  const mctx = H.canvas(4, 4).getContext('2d');
  H.fontStr = (o) => `${o.weight || 'bold'} ${o.size || 20}px ${o.font || H.FONT_SANS}`;
  H.measure = (str, o) => { mctx.font = H.fontStr(o); return mctx.measureText(str).width; };
  H.text = function (str, o) {
    if (H.tr) str = H.tr(str);
    o = o || {};
    const key = str + '|' + (o.size || 20) + (o.font || '') + (o.weight || '') + (o.color || '') + (o.outline || '') + (o.ow || 0) + (o.shadow || '') + (o.thresh || '');
    let t = tcache.get(key);
    if (t) return t;
    const size = o.size || 20, ow = o.outline ? (o.ow || 2) : 0, sh = o.shadow ? 2 : 0;
    mctx.font = H.fontStr(o);
    const tw = Math.ceil(mctx.measureText(str).width) + 2;
    const w = tw + ow * 2 + sh + 2, h = Math.ceil(size * 1.35) + ow * 2 + sh;
    const cv = H.canvas(w, h), ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.font = H.fontStr(o); ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff';
    const base = Math.round(size * 1.02) + ow;
    ctx.fillText(str, ow + 1, base);
    const id = ctx.getImageData(0, 0, w, h), d = id.data, th = o.thresh || 110;
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) mask[i] = d[i * 4 + 3] > th ? 1 : 0;
    const out = new Uint32Array(w * h);
    const fc = H.col(o.color || '#ffffff');
    if (ow) {
      const oc = H.col(o.outline);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          if (!mask[y * w + x]) continue;
          for (let j = -ow; j <= ow + sh; j++)
            for (let i = -ow; i <= ow; i++) {
              const xx = x + i, yy = y + j;
              if (xx >= 0 && yy >= 0 && xx < w && yy < h) out[yy * w + xx] = oc;
            }
        }
    }
    for (let i = 0; i < w * h; i++) if (mask[i]) out[i] = fc;
    new Uint32Array(d.buffer).set(out);
    ctx.putImageData(id, 0, 0);
    t = { c: cv, w, h, tw, base, ow };
    if (tcache.size > 600) tcache.clear();
    tcache.set(key, t);
    return t;
  };
  // рисува текст: align 'left' | 'center' | 'right', y = горен ръб
  H.drawText = function (ctx, str, x, y, o) {
    const t = H.text(str, o);
    let dx = x - t.ow - 1;
    if (o.align === 'center') dx = x - Math.round(t.tw / 2) - t.ow - 1;
    else if (o.align === 'right') dx = x - t.tw - t.ow - 1;
    ctx.drawImage(t.c, Math.round(dx), Math.round(y - t.ow));
    return t;
  };
  H.wrap = function (str, maxW, o) {
    if (H.tr) str = H.tr(str);
    mctx.font = H.fontStr(o);
    const words = str.split(' '), lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (mctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  };

  // --- съхранение (localStorage може да липсва) ---
  H.store = {
    get(k, def) { try { const v = localStorage.getItem('haiduti.' + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('haiduti.' + k, JSON.stringify(v)); } catch (e) { /* няма място */ } },
  };

  // --- вход: клавиатура, геймпад, сензорни бутони ---
  const BIND = {
    left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
    jump: ['Space', 'KeyW', 'ArrowUp'], interact: ['KeyE'], whistle: ['KeyF'], pause: ['Escape', 'KeyP'],
    attack: ['KeyQ', 'KeyJ'], throw: ['KeyR', 'KeyK'], shoot: ['KeyG', 'KeyL'],
    confirm: ['Enter', 'NumpadEnter', 'Space', 'KeyE'], back: ['Escape', 'Backspace'],
  };
  const codeToActs = {};
  for (const a in BIND) for (const c of BIND[a]) (codeToActs[c] = codeToActs[c] || []).push(a);
  const I = (H.Input = {
    held: {}, virt: {}, pad: {}, pressQ: {}, relQ: {}, pressed: {}, released: {}, anyQ: false, any: false, lastDevice: 'keys',
    down(a) { return !!(this.held[a] || this.virt[a] || this.pad[a]); },
    hit(a) { return !!this.pressed[a]; },
    up(a) { return !!this.released[a]; },
    press(a) { if (!this.down(a)) this.pressQ[a] = true; this.anyQ = true; },
    release(a) { this.relQ[a] = true; },
    setVirt(a, v) { if (v && !this.down(a)) { this.pressQ[a] = true; this.anyQ = true; } if (!v && this.virt[a] && !this.held[a] && !this.pad[a]) this.relQ[a] = true; this.virt[a] = v; },
    // извиква се в началото на всяка стъпка на симулацията
    step() {
      this.pollPad();
      this.pressed = this.pressQ; this.released = this.relQ; this.any = this.anyQ;
      this.pressQ = {}; this.relQ = {}; this.anyQ = false;
    },
    clear() { this.held = {}; this.virt = {}; this.pressQ = {}; this.relQ = {}; this.pressed = {}; this.released = {}; },
    pollPad() {
      if (!navigator.getGamepads) return;
      let gp = null;
      try { for (const g of navigator.getGamepads()) if (g && g.connected) { gp = g; break; } } catch (e) { return; }
      const prev = this.pad, now = {};
      if (gp) {
        const b = (i) => gp.buttons[i] && gp.buttons[i].pressed, ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
        now.left = b(14) || ax < -0.4; now.right = b(15) || ax > 0.4; now.up = b(12) || ay < -0.5; now.down = b(13) || ay > 0.5;
        // A скок, B удар, X камък, Y взаимодействие, LB/RB сигнал
        now.jump = b(0); now.confirm = b(0); now.attack = b(1); now.throw = b(2); now.interact = b(3); now.whistle = b(4) || b(5); now.shoot = b(6) || b(7); now.pause = b(9); now.back = b(1);
      }
      for (const a in BIND) {
        if (now[a] && !prev[a]) { if (!this.held[a] && !this.virt[a]) this.pressQ[a] = true; this.anyQ = true; this.lastDevice = 'pad'; }
        if (!now[a] && prev[a] && !this.held[a] && !this.virt[a]) this.relQ[a] = true;
      }
      this.pad = now;
    },
  });
  window.addEventListener('keydown', (e) => {
    const acts = codeToActs[e.code];
    if (acts) {
      e.preventDefault();
      if (!e.repeat) for (const a of acts) { if (!I.down(a)) I.pressQ[a] = true; I.held[a] = true; }
    }
    if (!e.repeat) { I.anyQ = true; I.lastDevice = 'keys'; }
    if (H.onAnyInput) H.onAnyInput();
  });
  window.addEventListener('keyup', (e) => {
    const acts = codeToActs[e.code];
    if (acts) for (const a of acts) {
      // ако друг клавиш за същото действие е още натиснат, не пускаме
      const still = BIND[a].some((c) => c !== e.code && I._codes[c]);
      if (!still) { I.held[a] = false; if (!I.virt[a] && !I.pad[a]) I.relQ[a] = true; }
    }
    I._codes[e.code] = false;
  });
  I._codes = {};
  window.addEventListener('keydown', (e) => { I._codes[e.code] = true; }, true);
  window.addEventListener('blur', () => { I.held = {}; I._codes = {}; });
})();
