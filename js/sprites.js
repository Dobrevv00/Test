// Хайдути - временни пикселни спрайтове на героите (рисувани с код, лесно заменими с PNG)
'use strict';
(function () {
  const H = window.H;
  const C = H.col;
  const FW = 48, FH = 64; // размер на кадъра
  H.SPR = { FW, FH, FOOT: FH - 4 }; // FOOT = ред на земята (краката стъпват над него)
  const OUTLINE = C('#1b1310');

  // ---------- палитри ----------
  const SKIN = { s: '#e6a87c', S: '#bf7d56', l: '#f6caa2', b: '#e2836a' };
  const SKIN_D = { s: '#d4946a', S: '#a86846', l: '#e8b48a', b: '#cf7458' };
  function pal(o) { const r = {}; for (const k in o) r[k] = Array.isArray(o[k]) ? o[k].map(C) : C(o[k]); return r; }

  // ---------- глава (гледа надясно), fx,fy = горен ляв ъгъл на лицето 9x9 ----------
  function head(pb, fx, fy, sp, po) {
    const sk = sp.skin, set = (x, y, c) => pb.set(fx + x, fy + y, c);
    const hair = sp.hair, eye = C('#140c0c'), white = C('#f4efe6');
    // лице
    for (let y = 0; y < 9; y++) {
      const x0 = y === 8 ? 2 : 0, x1 = y === 8 ? 7 : 8;
      for (let x = x0; x <= x1; x++) set(x, y, sk.s);
    }
    for (let y = 0; y < 8; y++) set(0, y, sk.S);
    set(1, 7, sk.S); set(2, 8, sk.S); set(1, 6, sk.S);
    set(6, 1, sk.l); set(7, 1, sk.l); set(8, 2, sk.l);
    // ухо
    set(2, 3, sk.S); set(2, 4, sk.S); set(1, 4, sk.S); set(2, 5, sk.S); set(3, 4, sk.b);
    // коса отзад
    if (sp.hairBack !== false) { for (let y = 0; y < 6; y++) set(-1, y, hair); for (let y = 0; y < 4; y++) set(0, y, hair); set(1, 0, hair); set(1, 1, hair); }
    // очи
    if (po.blink) { set(4, 4, eye); set(7, 4, eye); set(8, 4, eye); }
    else {
      set(4, 3, eye); set(4, 4, eye);
      set(6, 3, white); set(7, 3, eye); set(7, 4, eye);
      if (sp.lashes) { set(8, 2, eye); set(5, 2, eye); }
    }
    // вежди
    const bc = sp.brow || hair;
    if (sp.brows === 'heavy') { set(3, 2, bc); set(4, 2, bc); set(6, 2, bc); set(7, 2, bc); set(8, 1, bc); set(7, 1, bc); }
    else if (sp.brows === 'angry') { set(3, 1, bc); set(4, 2, bc); set(6, 2, bc); set(7, 1, bc); set(8, 1, bc); }
    else if (sp.brows === 'thin') { set(4, 2, bc); set(7, 2, bc); }
    // нос
    const nose = sp.nose || 'big';
    if (nose === 'big') { set(9, 3, sk.s); set(9, 4, sk.s); set(9, 5, sk.s); set(10, 5, sk.s); set(10, 6, sk.S); set(9, 6, sk.S); set(8, 6, sk.S); }
    else { set(9, 4, sk.s); set(9, 5, sk.S); }
    // руменина
    set(6, 6, sk.b);
    // уста
    const dark = C('#5a1e18');
    if (po.mouth === 'o') { set(8, 7, dark); set(8, 8, dark); set(7, 8, sk.S); }
    else if (po.mouth === 'open') { set(7, 8, dark); set(8, 8, dark); set(8, 7, dark); }
    else if (sp.lips) { set(7, 7, C(sp.lips)); set(8, 7, C(sp.lips)); }
    // брада
    if (sp.beard === 'gray') {
      const g = C('#c9c4bb'), gs = C('#9a958c'), gl = C('#ebe8e1');
      for (let y = 5; y <= 12; y++) {
        const x0 = y < 9 ? 1 : 2 + (y - 9), x1 = y < 10 ? 9 : 9 - (y - 10);
        for (let x = x0; x <= x1; x++) if (!(y < 7 && x > 3 && x < 9)) set(x, y, (x + y) % 3 === 0 ? gs : g);
      }
      set(5, 9, gl); set(6, 10, gl); set(4, 8, gl);
    } else if (sp.beard === 'full') {
      // гъста черна брада (Кара Мустафа)
      const g = hair, gs = H.u32shade(hair, -0.3), gl = H.u32shade(hair, 0.45);
      for (let y = 5; y <= 12; y++) {
        const x0 = y < 9 ? 1 : 2 + (y - 9), x1 = y < 10 ? 9 : 9 - (y - 10);
        for (let x = x0; x <= x1; x++) if (!(y < 7 && x > 3 && x < 9)) set(x, y, (x + y) % 3 === 0 ? gs : g);
      }
      set(5, 9, gl); set(7, 10, gl); set(4, 11, gl);
    } else if (sp.beard === 'short') {
      for (let x = 2; x <= 8; x++) set(x, 8, hair);
      for (let x = 3; x <= 7; x++) set(x, 9, hair);
      set(1, 7, hair);
    } else if (sp.beard === 'stubble') {
      const st = H.u32mix(sk.s, hair, 0.35);
      for (let x = 2; x <= 7; x++) if ((x & 1) === 0) set(x, 8, st);
      set(1, 6, st); set(1, 7, st);
    }
    // мустаци
    const mc = sp.stacheCol || hair, ml = sp.stacheHi || H.u32shade(mc, 0.25);
    if (sp.stache === 'curl') {
      for (let x = 5; x <= 9; x++) set(x, 6, mc);
      for (let x = 3; x <= 10; x++) set(x, 7, mc);
      set(10, 6, mc); set(11, 6, mc); set(11, 5, mc); set(11, 4, mc); set(10, 4, mc);
      set(2, 7, mc); set(1, 6, mc); set(1, 5, mc); set(1, 4, mc); set(2, 4, mc);
      set(6, 6, ml); set(8, 6, ml); set(11, 5, ml);
      if (po.mouth === 'o') { set(8, 8, dark); set(9, 8, dark); }
    } else if (sp.stache === 'droop') {
      for (let x = 4; x <= 9; x++) set(x, 6, mc);
      set(3, 7, mc); set(4, 7, mc); set(9, 7, mc); set(3, 8, mc); set(9, 8, mc);
      set(6, 6, ml);
    } else if (sp.stache === 'gray') {
      const g = C('#dedad2');
      for (let x = 3; x <= 10; x++) set(x, 6, g);
      set(2, 7, g); set(10, 7, g); set(11, 6, g); set(1, 6, g);
    } else if (sp.stache === 'small') {
      for (let x = 6; x <= 9; x++) set(x, 6, mc);
    } else if (sp.stache === 'bar') {
      // дебели пехливански мустаци с увиснали краища
      for (let x = 3; x <= 10; x++) { set(x, 6, mc); set(x, 7, mc); }
      set(2, 7, mc); set(2, 8, mc); set(1, 9, mc); set(11, 7, mc); set(11, 8, mc); set(11, 9, mc);
      set(5, 6, ml); set(8, 6, ml);
      if (po.mouth === 'o' || po.mouth === 'open') { set(8, 8, dark); set(9, 8, dark); }
    }
    // шапка / забрадка
    headwear(pb, fx, fy, sp, po);
  }

  function headwear(pb, fx, fy, sp, po) {
    const set = (x, y, c) => pb.set(fx + x, fy + y, c);
    const hw = sp.hat;
    if (hw === 'kalpak' || hw === 'kalpakBrown' || hw === 'kalpakWhite') {
      const cols = hw === 'kalpak' ? ['#1b1616', '#2c2525', '#453a38', '#5a4d49'] : hw === 'kalpakBrown' ? ['#3d2a1e', '#523828', '#6e4c36', '#8a6448'] : ['#d8d0c0', '#bdb3a0', '#ebe5d8', '#f7f3ea'];
      const k = cols.map(C);
      const prof = [3.2, 4.7, 5.4, 5.8, 6, 6, 5.9, 5.7, 5.5];
      for (let r = 0; r < prof.length; r++) {
        const yy = -8 + r, cxh = 4.2 + (r < 4 ? 0.6 : 0.2);
        for (let x = -2; x <= 11; x++) {
          const fz = (H.hash2(x, r, 77) - 0.5) * 1.3;
          if (Math.abs(x + 0.5 - cxh) > prof[r] + (r < 9 ? fz : 0)) continue;
          const hsh = H.hash2(x, r, 91);
          let c = k[0];
          if (hsh > 0.55) c = k[1];
          if (hsh > 0.82) c = k[2];
          if (x > cxh + 1 && r < 6 && hsh > 0.45) c = k[2];
          if (x > cxh + 2 && r < 4 && hsh > 0.7) c = k[3];
          set(x, yy, c);
        }
      }
    } else if (hw === 'fez') {
      const red = C('#b42a22'), rd = C('#7a1a16'), rl = C('#d8493a'), tas = C('#15151f');
      for (let r = 0; r < 7; r++) {
        const yy = -6 + r, x0 = 2 - (r > 3 ? 1 : 0), x1 = 7 + (r > 2 ? 1 : 0);
        for (let x = x0; x <= x1; x++) set(x, yy, x === x0 ? rd : x >= x1 - 1 && r < 5 ? rl : red);
      }
      for (let x = 2; x <= 7; x++) set(x, -6, rl);
      set(4, -7, tas); set(3, -7, tas); set(2, -6, tas); set(1, -5, tas); set(0, -4, tas); set(0, -3, tas); set(-1, -3, tas); set(0, -2, tas);
    } else if (hw === 'bald' || hw === 'topknot') {
      // бръсната глава (лъщи от зехтина); при перчема - черна опашка отзад
      const sk = sp.skin;
      for (let x = 0; x <= 8; x++) { set(x, -1, sk.s); set(x, -2, sk.s); }
      for (let x = 1; x <= 7; x++) set(x, -3, sk.s);
      for (let y = -2; y <= 3; y++) set(0, y, sk.S);
      set(-1, 0, sk.S); set(-1, 1, sk.S); set(-1, 2, sk.S);
      set(5, -3, sk.l); set(6, -3, sk.l); set(6, -2, sk.l); set(7, -2, sk.l);
      if (hw === 'topknot') {
        const hr = sp.hair, hl = H.u32shade(sp.hair, 0.3), sw = po.sway || 0;
        for (let x = 1; x <= 3; x++) { set(x, -4, hr); set(x, -5, hr); }
        set(2, -6, hr); set(1, -6, hl); set(3, -4, hl);
        for (let y = -4; y <= 4; y++) set(y < 0 ? 0 : -1 + (y > 2 ? sw : 0), y, hr);
        set(-1, -3, hr); set(-2, 3 + 1, hr); set(-2 + sw, 5, hr);
      }
    } else if (hw === 'bork') {
      // еничарски бьорк: висока бяла шапка, гънка отзад до раменете, златна кания за перо отпред
      const w1 = C('#efe8da'), w2 = C('#cfc6b4'), w3 = C('#fffaf0'), gd = C('#d9b040'), gdD = C('#a07a2a'), red = C('#b0202a');
      for (let r = 0; r < 12; r++) { const yy = -12 + r; for (let x = 1; x <= 7; x++) set(x, yy, x <= 2 ? w2 : x >= 6 && r < 8 ? w3 : w1); }
      for (let x = 2; x <= 6; x++) set(x, -13, w1);
      // гънката пада назад
      const sw = po.sway || 0;
      for (let y = -12; y <= 6; y++) { const xx = y < -6 ? 0 : -1 + (y > 2 ? sw : 0); set(xx, y, y & 1 ? w2 : w1); set(xx - 1, y, w2); }
      // златна лента и кания
      for (let x = -1; x <= 8; x++) { set(x, -1, gd); set(x, -2, x & 1 ? gdD : gd); }
      for (let y = -9; y <= -3; y++) { set(6, y, gd); set(7, y, y & 1 ? gdD : gd); }
      set(7, -10, red); set(8, -11, red); set(8, -12, w3); set(6, -10, gd);
    } else if (hw === 'kulah') {
      // топчийски кюлах: висока кафява шапка, наклонена назад, с месингова значка
      const k1 = C('#5a3a28'), k2 = C('#3e2618'), k3 = C('#7a5238'), br = C('#d9b040');
      for (let r = 0; r < 11; r++) {
        const yy = -r - 1, back = Math.round(r * 0.35), x0 = -1 + back + Math.floor(r / 4), x1 = 8 - Math.floor(r * 0.45);
        for (let x = x0; x <= x1; x++) set(x, yy, x <= x0 + 1 ? k2 : x >= x1 - 1 && r < 8 ? k3 : k1);
      }
      for (let x = -1; x <= 9; x++) set(x, -1, k2);
      set(5, -4, br); set(6, -4, br); set(5, -5, br); set(6, -5, C('#f2d27a'));
    } else if (hw === 'wrap') {
      const wc = sp.wrapCols || ['#a8382a', '#6e2018', '#cf5a44', '#c99a3a'];
      const r1 = C(wc[0]), r2 = C(wc[1]), r3 = C(wc[2]), oc = C(wc[3]);
      for (let r = 0; r < 7; r++) {
        const yy = -5 + r, x0 = r === 0 ? 1 : -1, x1 = r === 0 ? 7 : 9;
        for (let x = x0; x <= x1; x++) {
          let c = r1;
          if ((x + r * 2) % 5 === 0) c = r3;
          if (x <= x0 + 1) c = r2;
          if (r === 4) c = (x & 1) ? oc : r1;
          set(x, yy, c);
        }
      }
      const sw = po.sway || 0;
      set(-2, 0, r2); set(-2, 1, r1); set(-3 + sw, 2, r1); set(-3 + sw, 3, r2); set(-3 + sw, 4, r1);
    } else if (hw === 'turban') {
      const t1 = C('#efe6d0'), t2 = C('#c9bc9e'), t3 = C('#fffaf0'), red = C('#b0202a'), gold = C('#d9b040'), cap = C('#8a1f22');
      // червено кюлахче отгоре
      for (let x = 2; x <= 7; x++) for (let y = -14; y <= -11; y++) set(x, y, cap);
      pb.ellipse(fx + 4.5, fy - 5, 8, 6.8, t1);
      for (let i = 0; i < 5; i++) {
        const yy = -10 + i * 3;
        for (let x = -3; x <= 12; x++) {
          const v = Math.round(yy + (x - 4) * 0.35);
          if (pb.get(fx + x, fy + v) === t1) set(x, v, t2);
        }
      }
      for (let x = 5; x <= 10; x++) if (pb.get(fx + x, fy - 9) === t1) set(x, -9, t3);
      set(8, -5, red); set(8, -4, red); set(7, -5, gold); set(9, -5, gold); set(8, -6, gold); set(8, -3, gold);
      set(8, -7, gold); set(8, -8, t3); set(9, -9, t3); set(9, -10, gold); set(10, -11, t3); set(10, -12, gold); set(11, -13, t3);
    } else if (hw === 'kamilavka') {
      // монашеска камилавка с було отзад
      const k = C('#141214'), kl = C('#2e2a2e');
      for (let r = 0; r < 7; r++) for (let x = r < 1 ? 0 : 1; x <= (r < 1 ? 8 : 7); x++) set(x, -7 + r, x === 6 ? kl : k);
      for (let y = -6; y <= 7; y++) { set(-1, y, k); set(-2, y + 1, k); if (y > 0) set(0, y, k); }
    } else if (hw === 'hair') {
      const hr = sp.hair, hl = H.u32shade(sp.hair, 0.2);
      for (let x = -1; x <= 8; x++) { set(x, -2, hr); set(x, -1, hr); if (x < 7) set(x, 0, hr); }
      for (let x = 1; x <= 7; x++) set(x, -3, (x & 1) ? hl : hr);
      set(8, 0, hr); set(7, 1, hr);
    } else if (hw === 'scarf') {
      const sc = sp.scarfCols || ['#7a1f2b', '#561520', '#9a3040', '#e8c050'];
      const w1 = C(sc[0]), w2 = C(sc[1]), w3 = C(sc[2]), dot = C(sc[3]), hr = C('#1e1412');
      for (let r = 0; r < 9; r++) {
        const yy = -4 + r, x0 = r < 2 ? 1 : -1, x1 = r < 2 ? 8 : r < 5 ? 5 : 3;
        for (let x = x0; x <= x1; x++) {
          let c = w1;
          if (x === x0) c = w2;
          if (r < 2 && x > 5) c = w3;
          if ((x * 3 + r * 5) % 7 === 0) c = dot;
          set(x, yy, c);
        }
      }
      for (let x = 2; x <= 7; x++) set(x, -5, x === 2 ? w2 : w1);
      // възел и краища
      set(-2, 4, w2); set(-2, 5, w1); set(-3, 6, w1); set(-3, 7, w2); set(-2, 7, w1);
      // къдрици отпред
      set(8, 0, hr); set(8, 1, hr); set(7, 0, hr); set(6, 0, hr); set(3, 2, hr);
    } else if (hw === 'cap') {
      const c1 = C('#2b2422'), c2 = C('#453a36');
      for (let r = 0; r < 4; r++) for (let x = 0; x <= 8; x++) set(x, -3 + r, r === 0 && (x < 1 || x > 7) ? 0 : x > 5 ? c2 : c1);
    } else if (hw === 'band') {
      const hr = sp.hair;
      for (let x = 0; x <= 8; x++) { set(x, -2, hr); set(x, -1, hr); }
      for (let x = 1; x <= 7; x++) set(x, -3, hr);
      for (let x = 0; x <= 8; x++) set(x, 0, C('#b8322a'));
      set(-1, 1, C('#b8322a')); set(-2, 2, C('#8e2420'));
    }
  }

  // ---------- крайници ----------
  function legPts(hx, hy, a1, a2, L1, L2) {
    const kx = hx + Math.sin(a1) * L1, ky = hy + Math.cos(a1) * L1;
    return { kx, ky, ax: kx + Math.sin(a2) * L2, ay: ky + Math.cos(a2) * L2 };
  }
  function foot(pb, ax, ay, c1, c2, tip) {
    ax = Math.round(ax); ay = Math.round(ay);
    pb.rect(ax - 1, ay, 4, 2, c1);
    pb.rect(ax - 1, ay + 2, 5, 1, c2);
    pb.set(ax + 3, ay + 1, c1);
    if (tip) pb.set(ax + 4, ay + 1, c1);
  }
  function drawLeg(pb, hx, hy, ang, sp, back) {
    const p = legPts(hx, hy, ang[0], ang[1], sp.thigh || 7, sp.shin || 7);
    const k = (c) => (back ? H.u32shade(c, -0.22) : c);
    if (sp.legs === 'wraps') {
      pb.capsule(p.kx, p.ky, p.ax, p.ay, 1.7, k(sp.c.wrap));
      const lc = k(sp.c.lace);
      for (let i = 1; i <= 3; i++) {
        const t = i / 4, x = p.kx + (p.ax - p.kx) * t, y = p.ky + (p.ay - p.ky) * t;
        pb.set(x - 1, y, lc); pb.set(x, y + 0.6, lc); pb.set(x + 1, y + 1.2, lc);
      }
      foot(pb, p.ax, p.ay, k(sp.c.shoe), k(sp.c.shoeD), true);
    } else if (sp.legs === 'boots') {
      pb.capsule(p.kx, p.ky, p.ax, p.ay, 1.9, k(sp.c.boot));
      foot(pb, p.ax, p.ay, k(sp.c.boot), k(sp.c.bootD), false);
      pb.set(p.kx + 1, p.ky + 1, k(H.u32shade(sp.c.boot, 0.25)));
    } else {
      pb.capsule(p.kx, p.ky, p.ax, p.ay, 1.3, k(sp.c.stock));
      foot(pb, p.ax, p.ay, k(sp.c.shoe), k(sp.c.shoeD), false);
    }
    if (sp.trousers !== 'skirt') {
      pb.capsule(hx, hy, p.kx, p.ky, sp.baggy ? 3.4 : 2.5, k(sp.c.tr), sp.baggy ? 2.3 : 2.0);
      if (sp.baggy) pb.capsule(hx - 1, hy + 1, p.kx - 0.5, p.ky, 1.2, k(sp.c.trD), 0.8);
    }
    return p;
  }
  function drawArm(pb, sx, sy, ang, sp, back) {
    const L1 = sp.upper || 6, L2 = sp.fore || 5;
    const ex = sx + Math.sin(ang[0]) * L1, ey = sy + Math.cos(ang[0]) * L1;
    const wx = ex + Math.sin(ang[1]) * L2, wy = ey + Math.cos(ang[1]) * L2;
    const k = (c) => (back ? H.u32shade(c, -0.2) : c);
    const r1 = sp.sleeve1 || 2.2, r2 = sp.sleeve2 || 1.9, sd = k(H.u32shade(sp.c.sleeve, -0.28));
    // сянка по ръба, за да се отделя ръкавът от тялото
    pb.capsule(sx, sy, ex, ey, r1 + 0.6, sd, r2 + 0.6);
    pb.capsule(ex, ey, wx, wy, r2 + 0.6, sd, 2.0);
    pb.capsule(sx - 0.3, sy - 0.4, ex - 0.3, ey - 0.4, r1, k(sp.c.sleeve), r2);
    pb.capsule(ex - 0.3, ey - 0.4, wx - 0.3, wy - 0.4, r2, k(sp.c.sleeve), 1.5);
    if (sp.cuff) pb.capsule(wx - Math.sin(ang[1]) * 1.2, wy - Math.cos(ang[1]) * 1.2, wx, wy, 1.6, k(sp.c.cuff));
    const hx = wx + Math.sin(ang[1]) * 1.3, hy = wy + Math.cos(ang[1]) * 1.3;
    pb.disc(hx, hy, 1.5, k(sp.skin.s));
    pb.set(hx + 0.5, hy + 0.5, k(sp.skin.S));
    return { hx, hy, ex, ey };
  }

  // ---------- мъжка фигура ----------
  function drawMan(sp, po) {
    const pb = new H.PB(FW, FH);
    const B = FH - 4, cx = FW / 2 - 1 + (po.dx || 0);
    const bob = po.bob || 0, lean = po.lean || 0;
    const hipY = B - 17 + (po.hipDy || 0), top = B - 31 + bob + (sp.tall ? -1 : 0);
    const shY = top + 2;
    const W = sp.wide || 0;
    // задна ръка, оръжие отзад
    if (sp.cape) drawCape(pb, cx + lean, top, B, sp, po);
    const armBk = drawArm(pb, cx - 2 + lean, shY, po.armB || [0.1, 0.1], sp, true);
    if (po.pistol2) pistol(pb, Math.round(armBk.hx), Math.round(armBk.hy), true);
    if (sp.weapon === 'yatagan') {
      const yb = C('#3a2418'), br = C('#c9a24a'), bone = C('#e6dcc4');
      const sx0 = cx - 4, sy0 = hipY - 2;
      for (let i = 0; i < 11; i++) { const x = sx0 - i * 0.55, y = sy0 + i * 0.9 + (i > 7 ? (i - 7) * -0.4 : 0); pb.rect(x, y, 2, 1, yb); }
      pb.set(sx0 - 6, sy0 + 9, br); pb.set(sx0 - 5, sy0 + 10, br);
      pb.set(sx0 + 1, sy0 - 1, bone); pb.set(sx0 + 2, sy0 - 2, bone); pb.set(sx0 + 2, sy0, bone); pb.set(sx0 + 3, sy0 - 3, bone); pb.set(sx0 + 3, sy0 + 1, bone);
    }
    if (sp.weapon === 'saber') {
      // ножница на сабята: виси от пояса назад и надолу; дръжката се вижда, само когато сабята е вътре
      const sc = C('#2a1a12'), scL = C('#4a3020'), br = C('#c9a24a'), grip = C('#3a2418');
      const sx0 = cx - 3 + lean * 0.5, sy0 = hipY - 3;
      for (let i = 0; i < 15; i++) { const x = sx0 - i * 0.75, y = sy0 + i * 0.72 + (i > 10 ? (i - 10) * -0.35 : 0); pb.rect(x, y, 2, 1, i % 5 === 4 ? br : sc); pb.set(x + 1, y - 1, scL); }
      pb.set(sx0 - 11, sy0 + 9, br); pb.set(sx0 - 12, sy0 + 9, br);
      if (!po.saber) { pb.set(sx0 + 1, sy0 - 1, br); pb.set(sx0 + 2, sy0 - 2, grip); pb.set(sx0 + 3, sy0 - 3, grip); pb.set(sx0 + 4, sy0 - 4, br); pb.set(sx0 + 2, sy0, br); }
    }
    // задни крака
    const backLegFirst = po.legB || [0, 0];
    drawLeg(pb, cx - 1.5 + lean * 0.5, hipY, backLegFirst, sp, true);
    // торс
    const tx0 = cx - 5 - W + lean, tw = 11 + W * 2, th = hipY - 3 - top;
    const shirt = sp.c.shirt, shirtD = sp.c.shirtD;
    pb.rect(tx0 + 1, top, tw - 2, th + 1, shirt);
    pb.rect(tx0, top + 1, tw, th, shirt);
    pb.rect(tx0, top + 1, 2, th, shirtD);
    if (sp.bareChest) {
      // голи гърди: сянка под гръдните мускули, пъп и отблясъци от зехтина
      const sk = sp.skin, x1 = tx0 + tw - 1;
      pb.hline(x1 - 6, x1 - 1, top + 5, sk.S); pb.set(x1 - 4, top + 4, sk.S); pb.set(x1 - 1, top + 4, sk.b);
      pb.vline(x1 - 3, top + 6, top + 10, sk.S); pb.set(x1 - 2, top + 10, sk.S);
      pb.set(x1 - 5, top + 2, sk.l); pb.set(x1 - 4, top + 2, sk.l); pb.set(x1 - 1, top + 7, sk.l); pb.set(x1 - 5, top + 8, sk.l);
    }
    if (sp.vest) {
      const v = sp.c.vest, vd = sp.c.vestD, vl = sp.c.vestL, trim = sp.c.trim;
      pb.rect(tx0, top + 1, 7 + W, th, v);
      pb.rect(tx0, top + 1, 2, th, vd);
      pb.rect(tx0 + tw - 2, top + 2, 2, th - 1, v);
      pb.rect(tx0 + tw - 2, top + 2, 1, th - 1, vl);
      if (trim) {
        pb.vline(tx0 + 6 + W, top + 1, top + th, trim);
        pb.vline(tx0 + tw - 2, top + 3, top + th, trim);
        pb.set(tx0 + 3, top + 4, trim); pb.set(tx0 + 2, top + 5, trim); pb.set(tx0 + 3, top + 6, trim); pb.set(tx0 + 4, top + 7, trim);
      }
      if (sp.jacket) { pb.rect(tx0 + 5 + W, top + 1, tw - 8 - W, th, shirt); for (let y = top + 3; y < top + th; y += 2) pb.hline(tx0 + 6 + W, tx0 + tw - 4, y, sp.c.trim); }
    }
    // яка с шевица
    if (sp.c.emb) { pb.set(tx0 + tw - 4, top, sp.c.emb); pb.set(tx0 + tw - 5, top + 1, sp.c.emb); pb.set(tx0 + tw - 3, top + 1, sp.c.emb); pb.set(tx0 + tw - 4, top + 2, sp.c.emb); }
    // пояс
    const sy = hipY - 4;
    pb.rect(tx0 - 1, sy, tw + 2, 5, sp.c.sash);
    pb.hline(tx0 - 1, tx0 + tw, sy + 1, sp.c.sashL);
    pb.hline(tx0 - 1, tx0 + tw, sy + 3, sp.c.sashD);
    pb.rect(tx0 - 1, sy, 2, 5, sp.c.sashD);
    if (sp.sashTail) {
      const sw = po.sway || 0;
      pb.rect(tx0 - 2 + sw, sy + 2, 3, 7, sp.c.sash);
      pb.vline(tx0 - 2 + sw, sy + 2, sy + 8, sp.c.sashD);
      for (let i = 0; i < 3; i++) pb.set(tx0 - 2 + sw + i, sy + 9 + (i & 1), sp.c.sashD);
    }
    if (sp.c.whistle) { pb.rect(tx0 + tw - 3, sy - 1, 1, 4, sp.c.whistle); pb.set(tx0 + tw - 3, sy - 2, H.u32shade(sp.c.whistle, 0.35)); }
    if (sp.satchel) { const sc = C('#7a4e2c'), sd = C('#553519'); pb.rect(tx0 - 2, sy + 3, 5, 5, sc); pb.hline(tx0 - 2, tx0 + 2, sy + 3, sd); pb.line(tx0 + 2, sy, tx0 + tw - 2, top + 1, sd); }
    if (sp.bandolier) {
      // кръстосани паласки с патрони
      const st = sp.c.strap, br = sp.c.brass;
      pb.line(tx0 + 1, top + 1, tx0 + tw - 2, sy - 1, st); pb.line(tx0 + tw - 2, top + 1, tx0 + 1, sy - 1, st);
      for (let i = 1; i < 8; i += 2) { pb.set(tx0 + 1 + Math.round((tw - 3) * i / 8), top + 1 + Math.round((sy - 2 - top) * i / 8), br); pb.set(tx0 + tw - 2 - Math.round((tw - 3) * i / 8), top + 1 + Math.round((sy - 2 - top) * i / 8), br); }
    }
    if (sp.pistols) {
      // два пищова, затъкнати в пояса
      const wd = C('#5a3a22'), br = C('#d9b040');
      for (const px of [tx0 + tw - 3, tx0 + 3]) { pb.rect(px, sy - 3, 2, 4, wd); pb.set(px, sy - 4, br); pb.set(px + 1, sy - 4, br); pb.set(px - 1, sy - 2, wd); }
    }
    // предни крака
    drawLeg(pb, cx + 1.5 + lean * 0.5, hipY, po.legA || [0, 0], sp, false);
    if (sp.apron) {
      // кожена престилка на топчията (над краката)
      const ap = sp.c.apron, apD = sp.c.apronD, y0 = top + 3, y1 = hipY + 8;
      pb.poly([[tx0 + 3, y0], [tx0 + tw - 1, y0], [tx0 + tw + 1, y1], [tx0 + 1, y1]], ap);
      pb.line(tx0 + 3, y0, tx0 + 1, y1, apD); pb.hline(tx0 + 1, tx0 + tw + 1, y1, apD);
      for (let y = y0 + 2; y < y1; y += 3) pb.set(tx0 + tw, y + 1, apD);
      pb.line(tx0 + 4, y0, tx0 + 6, top, apD); pb.rect(tx0 + 6, sy + 1, 4, 3, apD);
    }
    // врат и глава
    const fx = cx - 4 + lean + (po.headDx || 0), fy = top - 10 + (po.headDy || 0);
    pb.rect(fx + 3, top - 2, 4, 3, sp.skin.S);
    head(pb, fx, fy, sp, po);
    if (sp.earring) { pb.set(fx + 2, fy + 6, C('#e0b848')); pb.set(fx + 2, fy + 7, C('#a07a2a')); }
    if (sp.soot) { const s1 = C('#3a2a22'); pb.set(fx + 5, fy + 5, s1); pb.set(fx + 3, fy + 7, s1); pb.set(fx + 7, fy + 1, s1); }
    // предна ръка (с копие)
    const arm = drawArm(pb, cx + 2 + lean, shY, po.armA || [-0.1, -0.1], sp, false);
    const hx = Math.round(arm.hx), hy = Math.round(arm.hy);
    const steel = C('#d4d8de'), steelD = C('#7d838c'), shaft = C('#6b4426');
    if (sp.weapon === 'spear' && po.spear) {
      // копие, хванато хоризонтално: назад (замах) или напред (мушкане)
      const x0 = po.spear === 'thrust' ? hx - 6 : hx - 18, x1 = po.spear === 'thrust' ? hx + 22 : hx + 10;
      pb.hline(x0, x1, hy, shaft);
      pb.rect(x1 + 1, hy - 1, 3, 3, steel); pb.set(x1 + 4, hy, steel); pb.set(x1 + 5, hy, steel); pb.set(x1 + 1, hy + 1, steelD);
      pb.set(x1, hy - 1, C('#b8322a')); pb.set(x1 - 1, hy + 1, C('#b8322a'));
      pb.disc(hx, hy, 1.5, sp.skin.s);
    } else if (sp.weapon === 'spear' && !po.noSpear) {
      pb.vline(hx + 1, hy - 26, hy + 12, shaft);
      pb.rect(hx, hy - 30, 3, 4, C('#c7ccd4')); pb.set(hx + 1, hy - 32, C('#c7ccd4')); pb.set(hx + 1, hy - 31, C('#c7ccd4')); pb.set(hx, hy - 27, steelD);
      pb.set(hx + 1, hy - 25, C('#b8322a')); pb.set(hx + 2, hy - 24, C('#b8322a'));
      pb.disc(hx + 1, hy, 1.4, sp.skin.s);
    }
    if (po.blade) {
      // ятаган в ръка: вдигнат (замах) или напред (удар)
      const bone = C('#e6dcc4');
      pb.set(hx, hy, bone); pb.set(hx - 1, hy + 1, bone); pb.set(hx + 1, hy + 1, bone);
      const pts = po.blade === 'up'
        ? [[0, -1], [0, -2], [0, -3], [-1, -4], [-1, -5], [-1, -6], [-1, -7], [-2, -8], [-2, -9], [-2, -10], [-2, -11], [-1, -12], [-1, -13]]
        : [[2, 0], [3, 0], [4, 0], [5, 0], [6, 1], [7, 1], [8, 1], [9, 1], [10, 2], [11, 2], [12, 2], [13, 1], [14, 1], [15, 0]];
      for (const [dx, dy] of pts) {
        const ox = po.blade === 'up' ? 1 : 0, oy = po.blade === 'up' ? 0 : -1;
        pb.set(hx + dx, hy + dy, steel); pb.set(hx + dx + ox, hy + dy + oy, C('#f4f6f8')); pb.set(hx + dx - ox, hy + dy - oy, steelD);
      }
      pb.disc(hx, hy, 1.4, sp.skin.s);
    }
    if (po.stone) { pb.disc(hx, hy - 1, 2, C('#8a8478')); pb.set(hx - 1, hy - 2, C('#b4aea2')); }
    if (po.fist) pb.disc(arm.hx, arm.hy, 1.8, sp.skin.s);
    // сабя в ръка: острието се дорисува в играта, за да не се реже от ръба на кадъра
    if (po.saber) { pb.hand = { x: hx, y: hy, mode: po.saber }; pb.disc(hx, hy, 1.6, sp.skin.s); pb.set(hx, hy, C('#3a2418')); }
    if (po.rifle) { pb.hand = { x: hx, y: hy, mode: 'rifle' }; pb.disc(hx, hy, 1.5, sp.skin.s); }
    if (po.pistol) pistol(pb, hx, hy, false);
    if (po.bomb) { pb.disc(hx, hy - 2, 2.4, C('#1e1c20')); pb.set(hx - 1, hy - 3, C('#5a5860')); pb.set(hx + 1, hy - 5, C('#c9a24a')); pb.set(hx + 2, hy - 6, C('#ffd060')); }
    if (po.boulder) {
      // скала в ръцете: ниско (вдигане) или над главата
      const bx = hx - 1, by = po.boulder === 'up' ? hy - 6 : hy + 1, st = [C('#4e4a44'), C('#6e6a62'), C('#8e897e'), C('#aca69a')];
      for (let y = -6; y <= 6; y++) for (let x = -7; x <= 7; x++) {
        const d = (x * x) / 49 + (y * y) / 36;
        if (d > 1) continue;
        const L = 0.5 - x * 0.04 - y * 0.06 + (H.hash2(x + 9, y + 9, 41) - 0.5) * 0.3;
        pb.set(bx + x, by + y, st[L > 0.72 ? 3 : L > 0.5 ? 2 : L > 0.3 ? 1 : 0]);
      }
      pb.line(bx - 2, by - 3, bx + 1, by + 1, st[0]); pb.line(bx + 1, by + 1, bx + 4, by + 2, st[0]);
      pb.disc(hx - 6, by + 2, 1.6, sp.skin.s); pb.disc(hx + 4, by + 3, 1.6, sp.skin.s);
    }
    // дълъг предмет в ръка (шомпол, копие за хвърляне, фитил) - дорисува се в играта
    if (po.hold) { pb.hand = { x: hx, y: hy, mode: po.hold }; pb.disc(hx, hy, 1.6, sp.skin.s); }
    return pb;
  }
  // пищов в ръка, насочен напред
  function pistol(pb, hx, hy, back) {
    const mt = C(back ? '#5a5e66' : '#8a909a'), wd = C(back ? '#3a2616' : '#5a3a22'), br = C('#d9b040');
    pb.rect(hx + 1, hy - 2, 7, 2, mt); pb.set(hx + 8, hy - 2, C('#2a2a30'));
    pb.rect(hx - 1, hy - 1, 3, 3, wd); pb.set(hx - 2, hy + 1, wd); pb.set(hx + 1, hy - 1, br);
  }

  function drawCape(pb, cx, top, B, sp, po) {
    const c1 = sp.c.cape, c2 = sp.c.capeD, g = sp.c.capeTrim, sw = po.sway || 0;
    pb.poly([[cx - 4, top], [cx + 2, top], [cx + 1, B - 2], [cx - 10 + sw, B - 1]], c1);
    pb.poly([[cx - 4, top + 2], [cx - 2, top + 2], [cx - 6 + sw, B - 2], [cx - 9 + sw, B - 2]], c2);
    pb.line(cx - 10 + sw, B - 1, cx + 1, B - 2, g);
  }

  // ---------- Рада ----------
  function drawWoman(sp, po) {
    const pb = new H.PB(FW, FH);
    const B = FH - 4, cx = FW / 2 - 1 + (po.dx || 0), bob = po.bob || 0, lean = po.lean || 0;
    const hipY = B - 18, top = B - 30 + bob, shY = top + 2;
    drawArm(pb, cx - 2 + lean, shY, po.armB || [0.1, 0.1], sp, true);
    const lg = sp; // крака под полата
    drawLeg(pb, cx - 1.5, hipY + 3, po.legB || [0, 0], { ...lg, thigh: 6, shin: 5 }, true);
    drawLeg(pb, cx + 1.5, hipY + 3, po.legA || [0, 0], { ...lg, thigh: 6, shin: 5 }, false);
    // пола
    const sk = sp.c.skirt, skD = sp.c.skirtD, hem = sp.c.hem;
    const sx = po.sway || 0;
    pb.poly([[cx - 6 + lean, hipY - 4], [cx + 6 + lean, hipY - 4], [cx + 8 + sx, B - 7], [cx - 8 + sx, B - 7]], sk);
    pb.poly([[cx - 6 + lean, hipY - 4], [cx - 3 + lean, hipY - 4], [cx - 5 + sx, B - 7], [cx - 8 + sx, B - 7]], skD);
    pb.hline(cx - 8 + sx, cx + 8 + sx, B - 7, hem); pb.hline(cx - 8 + sx, cx + 8 + sx, B - 8, sp.c.emb2);
    for (let x = cx - 8 + sx; x <= cx + 8 + sx; x += 2) pb.set(x, B - 6, hem);
    // престилка
    const ap = sp.c.apron, apE = sp.c.emb;
    pb.poly([[cx + 0 + lean, hipY - 4], [cx + 6 + lean, hipY - 4], [cx + 7 + sx, B - 9], [cx + 1 + sx, B - 9]], ap);
    for (let x = cx + 1 + sx; x <= cx + 7 + sx; x++) { pb.set(x, B - 10, apE); if ((x & 1) === 0) pb.set(x, B - 11, apE); }
    pb.set(cx + 4 + sx, B - 13, apE); pb.set(cx + 3 + sx, B - 14, apE); pb.set(cx + 5 + sx, B - 14, apE);
    // торс
    const tx0 = cx - 5 + lean;
    pb.rect(tx0 + 1, top, 9, hipY - top - 3, sp.c.shirt);
    pb.rect(tx0, top + 1, 11, hipY - top - 4, sp.c.shirt);
    pb.rect(tx0, top + 1, 5, hipY - top - 4, sp.c.vest);
    pb.rect(tx0 + 8, top + 2, 3, hipY - top - 5, sp.c.vest);
    pb.vline(tx0 + 5, top + 1, hipY - 4, sp.c.trim); pb.vline(tx0 + 8, top + 2, hipY - 4, sp.c.trim);
    pb.set(tx0 + 6, top + 1, sp.c.emb); pb.set(tx0 + 7, top + 2, sp.c.emb);
    // колан и кесия
    pb.rect(tx0 - 1, hipY - 5, 13, 2, sp.c.belt);
    pb.set(tx0 + 7, hipY - 5, C('#d9b04a'));
    pb.rect(tx0 - 1, hipY - 3, 4, 4, C('#7a4e2c')); pb.set(tx0, hipY - 3, C('#553519'));
    // глава
    const fx = cx - 4 + lean, fy = top - 10;
    pb.rect(fx + 3, top - 2, 4, 3, sp.skin.S);
    head(pb, fx, fy, sp, po);
    pb.set(fx + 2, fy + 6, C('#e0b040'));
    drawArm(pb, cx + 2 + lean, shY, po.armA || [-0.1, -0.1], sp, false);
    return pb;
  }

  // ---------- султанът ----------
  // кривият позлатен ятаган (килидж) на султана
  function kilij(pb, hx, hy, mode) {
    const steel = C('#dfe3ea'), steelD = C('#8a909a'), hi = C('#ffffff'), gold = C('#e0b848'), goldD = C('#a07a2a');
    let pts;
    if (mode === 'up') pts = [[-1, -2], [-2, -4], [-3, -6], [-4, -8], [-5, -10], [-6, -12], [-7, -14], [-7, -16], [-8, -18], [-8, -20], [-7, -22]];
    else if (mode === 'fwd') pts = [[2, 0], [4, 0], [6, 0], [8, 1], [10, 1], [12, 1], [14, 2], [16, 2], [18, 2], [20, 1], [22, 0]];
    else if (mode === 'down') pts = [[1, 2], [1, 4], [2, 6], [2, 8], [3, 10], [3, 12], [4, 14]];
    else if (mode === 'ground') { pts = []; for (let i = 0; i < 20; i++) pts.push([i - 2, 0]); hy = FH - 5; hx = hx + 4; }
    else pts = [[2, 1], [4, 2], [6, 3], [8, 4], [10, 4], [12, 5], [14, 5], [16, 5], [18, 4]];
    pts.forEach(([dx, dy], i) => { pb.set(hx + dx, hy + dy, steel); pb.set(hx + dx, hy + dy + 1, i > pts.length - 4 ? steel : steelD); if (i % 3 === 1) pb.set(hx + dx, hy + dy - 1, hi); });
    pb.rect(hx - 1, hy - 1, 3, 3, gold); pb.set(hx - 2, hy, goldD); pb.set(hx + 2, hy, goldD);
    if (mode !== 'ground') pb.set(hx - (mode === 'fwd' ? 3 : 1), hy + (mode === 'up' ? 2 : 1), gold);
  }
  function drawSultan(sp, po) {
    const pb = new H.PB(FW, FH);
    const B = FH - 4, cx = FW / 2 - 1, bob = po.bob || 0, lean = po.lean || 0, kn = po.kneel ? 9 : 0;
    const top = B - 33 + bob + kn, shY = top + 2, sw = po.sway || 0, wide = po.kneel ? 3 : 0;
    if (sp.c.cape) drawCape(pb, cx + lean, top + 1, B, sp, po);
    drawArm(pb, cx - 3 + lean, shY, po.armB || [0.15, 0.1], sp, true);
    // крака (ботуши под кафтана)
    const boot = C('#7a2a1e'), gold = sp.c.trim;
    if (!po.kneel) {
      pb.rect(cx - 4, B - 4, 4, 3, boot); pb.rect(cx + 1 + (po.step || 0), B - 4, 5, 3, boot);
      pb.rect(cx - 4, B - 1, 5, 1, gold); pb.rect(cx + 1 + (po.step || 0), B - 1, 6, 1, gold); pb.set(cx + 6 + (po.step || 0), B - 2, gold);
    }
    // кафтан
    const k1 = sp.c.kaftan, k2 = sp.c.kaftanD, k3 = sp.c.kaftanL;
    const bot = po.kneel ? B : B - 3;
    pb.poly([[cx - 6 + lean, top], [cx + 6 + lean, top], [cx + 9 + sw + wide, bot], [cx - 9 + sw - wide, bot]], k1);
    pb.poly([[cx - 6 + lean, top], [cx - 3 + lean, top], [cx - 6 + sw - wide, bot], [cx - 9 + sw - wide, bot]], k2);
    // шарка (арабески)
    if (sp.pattern !== false) for (let y = top + 3; y < B - 4; y += 4)
      for (let x = cx - 6; x < cx + 8; x += 4) { const xx = x + ((y >> 2) & 1) * 2 + Math.round(((y - top) / (B - top)) * sw); if (pb.get(xx, y) === k1) { pb.set(xx, y, k3); pb.set(xx + 1, y + 1, k3); } }
    // златен кант
    pb.line(cx + 2 + lean, top, cx + 4 + sw, bot, gold);
    pb.line(cx + 3 + lean, top, cx + 5 + sw, bot, H.u32shade(gold, -0.3));
    pb.hline(cx - 9 + sw - wide, cx + 9 + sw + wide, bot, gold);
    pb.hline(cx - 8 + sw - wide, cx + 8 + sw + wide, bot - 1, H.u32shade(gold, -0.25));
    // колан
    pb.rect(cx - 7 + lean, top + 11, 14, 3, sp.c.belt);
    pb.rect(cx + 1 + lean, top + 11, 3, 3, gold); if (sp.pattern !== false) pb.set(cx + 2 + lean, top + 12, C('#c0202a'));
    // глава
    const fx = cx - 4 + lean + (po.headDx || 0), fy = top - 10;
    head(pb, fx, fy, sp, po);
    if (po.kilij === 'ground') kilij(pb, cx + 2, 0, 'ground');
    const arm = drawArm(pb, cx + 2 + lean, shY, po.armA || [-0.1, 0.1], sp, false);
    pb.set(cx + 2 + lean + Math.sin((po.armA || [0, 0])[0]) * 6, shY + 1, gold);
    // вдигнатият ятаган се побира в кадъра; дългото острие напред се дорисува в играта
    if (po.kilij === 'up') kilij(pb, Math.round(arm.hx), Math.round(arm.hy), 'up');
    else if (po.kilij && po.kilij !== 'ground') { pb.hand = { x: Math.round(arm.hx), y: Math.round(arm.hy), mode: po.kilij }; pb.rect(Math.round(arm.hx) - 1, Math.round(arm.hy) - 1, 3, 3, C('#e0b848')); }
    if (po.dagger) { pb.line(arm.hx - 1, arm.hy, arm.hx - 6, arm.hy - 3, C('#dfe3ea')); pb.set(arm.hx, arm.hy, C('#e0b848')); }
    return pb;
  }

  // ---------- описания на героите ----------
  const SPEC = {};
  SPEC.stoyan = {
    kind: 'man', skin: pal(SKIN), hair: C('#17110f'), hat: 'kalpak', stache: 'curl', brows: 'heavy', nose: 'big', beard: 'stubble',
    legs: 'wraps', baggy: true, vest: true, sashTail: true, weapon: 'saber',
    c: pal({ shirt: '#efe8d8', shirtD: '#c9bfab', sleeve: '#efe8d8', vest: '#2f4b2b', vestD: '#1e321c', vestL: '#46693d', trim: '#c9a24a', emb: '#c0302a',
      sash: '#b8322a', sashD: '#7d1d1a', sashL: '#d9533f', whistle: '#d9b04a', tr: '#4d3023', trD: '#33201a', wrap: '#e8e2d2', lace: '#231a16', shoe: '#8c5a33', shoeD: '#5c381f' }),
  };
  SPEC.bashi = {
    kind: 'man', skin: pal(SKIN_D), hair: C('#1a1210'), hat: 'wrap', stache: 'droop', brows: 'angry', beard: 'stubble',
    legs: 'boots', baggy: true, vest: true, weapon: 'yatagan', satchel: true,
    c: pal({ shirt: '#cdbb94', shirtD: '#a8946c', sleeve: '#cdbb94', vest: '#57582a', vestD: '#3b3c1a', vestL: '#71733a', trim: '#b39a4a',
      sash: '#c9963a', sashD: '#93682a', sashL: '#e3b65a', tr: '#5a3a26', trD: '#3e271a', boot: '#3e281c', bootD: '#26180f' }),
  };
  SPEC.guard = {
    kind: 'man', skin: pal(SKIN_D), hair: C('#1a1210'), hat: 'fez', stache: 'droop', brows: 'angry', beard: 'short',
    legs: 'boots', baggy: true, vest: true, jacket: true, weapon: 'spear', cuff: true,
    c: pal({ shirt: '#2f3d70', shirtD: '#1f2a52', sleeve: '#2f3d70', cuff: '#b8322a', vest: '#2a3666', vestD: '#1a2348', vestL: '#3e4f8a', trim: '#c9a24a',
      sash: '#b8322a', sashD: '#7d1d1a', sashL: '#d9533f', tr: '#8e3a2c', trD: '#62261c', boot: '#2a1d16', bootD: '#160e0a' }),
  };
  SPEC.rada = {
    kind: 'woman', skin: pal({ s: '#eab08a', S: '#c4835e', l: '#f8d2ae', b: '#e88a78' }), hair: C('#1e1412'), hairBack: false, hat: 'scarf', brows: 'thin', nose: 'small', lashes: true, lips: '#b0383a',
    legs: 'stock', trousers: 'skirt',
    c: pal({ shirt: '#f1ebde', sleeve: '#f1ebde', vest: '#231a1f', trim: '#c0302a', emb: '#c0302a', emb2: '#c0302a', skirt: '#2f5a3a', skirtD: '#1f3f28', hem: '#efe8d8',
      apron: '#2a3360', belt: '#5a2a1e', stock: '#efe8d8', shoe: '#6b4426', shoeD: '#4a2e1a' }),
  };
  SPEC.sultan = {
    kind: 'sultan', skin: pal(SKIN), hair: C('#9a958c'), hat: 'turban', stache: 'gray', brows: 'angry', beard: 'gray', nose: 'big', hairBack: false,
    sleeve1: 2.8, sleeve2: 2.6, upper: 6, fore: 6,
    c: pal({ sleeve: '#2a2f6a', kaftan: '#2a2f6a', kaftanD: '#1a1e48', kaftanL: '#c9a24a', trim: '#d9b040', belt: '#8a1f22', cape: '#8a1f22', capeD: '#5e1418', capeTrim: '#d9b040' }),
  };
  SPEC.monk = {
    kind: 'sultan', skin: pal(SKIN), hair: C('#8a857c'), hat: 'kamilavka', stache: 'gray', brows: 'thin', beard: 'gray', nose: 'big', hairBack: false, pattern: false,
    sleeve1: 2.6, sleeve2: 2.4, upper: 6, fore: 5,
    c: pal({ sleeve: '#1e1a1e', kaftan: '#1e1a1e', kaftanD: '#121014', kaftanL: '#2e2a2e', trim: '#3a343a', belt: '#2a2428' }),
  };
  const comrade = (o) => ({
    kind: 'man', skin: pal(o.dark ? SKIN_D : SKIN), hair: C(o.hair || '#17110f'), hat: o.hat, stache: o.stache || 'curl', brows: 'heavy', nose: 'big', beard: o.beard,
    legs: 'wraps', baggy: true, vest: true, sashTail: true, stacheCol: o.stacheCol ? C(o.stacheCol) : undefined,
    c: pal({ shirt: '#ece4d2', shirtD: '#c4baa4', sleeve: '#ece4d2', vest: o.vest, vestD: H.shade(o.vest, -0.35), vestL: H.shade(o.vest, 0.18), trim: o.trim || '#c9a24a', emb: '#c0302a',
      sash: o.sash, sashD: H.shade(o.sash, -0.35), sashL: H.shade(o.sash, 0.2), tr: o.tr || '#4d3023', trD: H.shade(o.tr || '#4d3023', -0.3), wrap: '#e8e2d2', lace: '#231a16', shoe: '#8c5a33', shoeD: '#5c381f' }),
  });
  SPEC.comrade1 = comrade({ hat: 'kalpakBrown', vest: '#8a2a22', sash: '#2a4a7a', beard: 'stubble' });
  SPEC.comrade2 = comrade({ hat: 'band', vest: '#5a3a26', sash: '#b8322a', stache: 'small', hair: '#3a2418' });
  SPEC.comrade3 = comrade({ hat: 'kalpak', vest: '#2a4a6a', sash: '#c99a3a', stache: 'gray', stacheCol: '#dedad2', tr: '#3a3a3a' });
  SPEC.oldman = comrade({ hat: 'cap', vest: '#7a5a3a', sash: '#5a3a5a', stache: 'gray', beard: 'gray', tr: '#2a2420', hair: '#9a958c' });
  // Неда - пленничката от четата; въглищарят
  SPEC.neda = { ...SPEC.rada, hat: 'scarf', scarfCols: ['#2a4a9a', '#1a326a', '#4a6ac0', '#efe8d8'], c: pal({ shirt: '#f1ebde', sleeve: '#f1ebde', vest: '#2a3a6a', trim: '#e0b040', emb: '#2a4a9a', emb2: '#c0302a', skirt: '#5a2a4a', skirtD: '#3e1a32', hem: '#efe8d8', apron: '#2a4a9a', belt: '#c0302a', stock: '#efe8d8', shoe: '#6b4426', shoeD: '#4a2e1a' }) };
  SPEC.coal = comrade({ hat: 'band', vest: '#2a2624', sash: '#5a3a22', stache: 'droop', tr: '#2a2420', dark: true, hair: '#1a1210' });
  SPEC.hunter = comrade({ hat: 'kalpakBrown', vest: '#6a4a2a', sash: '#3a5a2a', stache: 'droop', beard: 'short', tr: '#4a3a2a', hair: '#2a1a12' });
  SPEC.sava = comrade({ hat: 'cap', vest: '#c8bca4', sash: '#6a4a2a', stache: 'gray', beard: 'gray', tr: '#4a3a2a', hair: '#9a958c' });
  SPEC.villager = comrade({ hat: 'hair', vest: '#6a4a2a', sash: '#2a4a7a', stache: 'droop', tr: '#3a2a22', dark: true, hair: '#2a1a12' });
  SPEC.villageWoman = { ...SPEC.rada, hat: 'scarf', scarfCols: ['#efe8d8', '#c9bfab', '#ffffff', '#c0302a'], c: pal({ shirt: '#f1ebde', sleeve: '#f1ebde', vest: '#7a2a22', trim: '#e0b040', emb: '#c0302a', emb2: '#2a4a7a', skirt: '#a8322a', skirtD: '#7a2018', hem: '#efe8d8', apron: '#2a2a2a', belt: '#2a4a7a', stock: '#efe8d8', shoe: '#6b4426', shoeD: '#4a2e1a' }) };

  // ---------- босовете ----------
  // groundAll: всички пози стъпват на земята, освен изброените в air
  const PEH = { s: '#c8875a', S: '#9a5f3a', l: '#eab486', b: '#c06850' };
  SPEC.pehlivan = {
    kind: 'man', skin: pal(PEH), hair: C('#141010'), hairBack: false, hat: 'bald', stache: 'bar', brows: 'heavy', nose: 'big',
    legs: 'stock', bareChest: true, wide: 2, sleeve1: 2.9, sleeve2: 2.6, upper: 6, fore: 6, groundAll: true, air: { jump: 1 },
    c: pal({ shirt: PEH.s, shirtD: PEH.S, sleeve: PEH.s, sash: '#2a1c14', sashD: '#140c08', sashL: '#4a3424', tr: '#2a1c14', trD: '#140c08', stock: PEH.s, shoe: PEH.S, shoeD: '#7a4a2c' }),
  };
  SPEC.mustafa = {
    kind: 'man', skin: pal(SKIN_D), hair: C('#0e0a0a'), hat: 'wrap', wrapCols: ['#2a262e', '#141216', '#46404e', '#a8382a'], stache: 'droop', brows: 'angry', beard: 'full',
    legs: 'boots', baggy: true, vest: true, bandolier: true, pistols: true, groundAll: true, air: { jump: 1 },
    c: pal({ shirt: '#d8ccb0', shirtD: '#b0a488', sleeve: '#d8ccb0', vest: '#8e1f1f', vestD: '#5e1212', vestL: '#b03030', trim: '#d9b040',
      sash: '#2a262e', sashD: '#141216', sashL: '#46404e', tr: '#2e2a40', trD: '#1e1a2c', boot: '#2a1d16', bootD: '#160e0a', strap: '#5a3a22', brass: '#e0c060' }),
  };
  const GIA = { s: '#b07650', S: '#84522f', l: '#d09a70', b: '#a85a44' };
  SPEC.giant = {
    kind: 'man', skin: pal(GIA), hair: C('#141010'), hairBack: false, hat: 'topknot', stache: 'droop', brows: 'heavy', beard: 'short', nose: 'big', earring: true,
    legs: 'boots', baggy: true, vest: true, bareChest: true, wide: 3, thigh: 6, shin: 5, sleeve1: 3.3, sleeve2: 3.0, upper: 6, fore: 6, cuff: true, groundAll: true,
    c: pal({ shirt: GIA.s, shirtD: GIA.S, sleeve: GIA.s, cuff: '#6a707a', vest: '#4a3022', vestD: '#2e1c12', vestL: '#6a4630', trim: '#9aa0aa',
      sash: '#6a2418', sashD: '#4a160e', sashL: '#8a3424', tr: '#5a2a22', trD: '#3e1c16', boot: '#2a1d16', bootD: '#160e0a' }),
  };
  SPEC.gunner = {
    kind: 'man', skin: pal(SKIN), hair: C('#7a3a1a'), hat: 'kulah', stache: 'droop', stacheCol: C('#8a3a1a'), brows: 'heavy', beard: 'stubble', soot: true,
    legs: 'boots', baggy: true, apron: true, cuff: true, groundAll: true,
    c: pal({ shirt: '#3a5a8a', shirtD: '#26406a', sleeve: '#3a5a8a', cuff: '#c9a24a', apron: '#6a4426', apronD: '#4a2e18', sash: '#b8322a', sashD: '#7d1d1a', sashL: '#d9533f',
      tr: '#5a4a3a', trD: '#3e3228', boot: '#2a1d16', bootD: '#160e0a' }),
  };
  SPEC.aga = {
    kind: 'man', skin: pal(SKIN_D), hair: C('#141010'), hat: 'bork', stache: 'droop', brows: 'angry', beard: 'stubble', nose: 'big',
    legs: 'boots', baggy: true, vest: true, jacket: true, cuff: true, weapon: 'spear', tall: true, groundAll: true,
    c: pal({ shirt: '#a8282a', shirtD: '#7a1a1e', sleeve: '#a8282a', cuff: '#d9b040', vest: '#2a3a6a', vestD: '#1a2448', vestL: '#3e5090', trim: '#d9b040',
      sash: '#d9b040', sashD: '#a07a2a', sashL: '#f2d27a', tr: '#e8e2d2', trD: '#c4bca8', boot: '#c99a3a', bootD: '#8a6420' }),
  };

  // ---------- пози ----------
  // ъгли: 0 = надолу, + = напред (по посоката на погледа)
  const RUN = [
    { a: [0.65, 0.35], b: [-0.55, -1.15], bob: 0 },
    { a: [0.4, 0.05], b: [-0.3, -1.35], bob: 1 },
    { a: [0.05, -0.05], b: [0.25, -0.95], bob: 1 },
    { a: [-0.35, -0.5], b: [0.6, -0.15], bob: 0 },
  ];
  function runPose(i, amp, armAmp) {
    const k = RUN[i % 4], sw = i >= 4;
    const A = sw ? k.b : k.a, Bq = sw ? k.a : k.b;
    const s = (v) => [v[0] * amp, v[1] * amp];
    const ph = (i / 8) * Math.PI * 2;
    const arm = Math.sin(ph) * armAmp;
    return { legA: s(A), legB: s(Bq), armA: [-arm, -arm + 0.9], armB: [arm, arm + 0.9], bob: k.bob, lean: 1, sway: k.bob ? -1 : 0 };
  }
  function walkPose(i) {
    const ph = (i / 8) * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph);
    return { legA: [0.38 * s, 0.38 * s - 0.25 * Math.max(0, -c)], legB: [-0.38 * s, -0.38 * s - 0.25 * Math.max(0, c)], armA: [-0.3 * s, -0.3 * s + 0.4], armB: [0.3 * s, 0.3 * s + 0.4], bob: Math.abs(s) > 0.7 ? 0 : 1 };
  }
  const ANIMS = {
    stoyan: {
      idle: [0, 1, 2, 3].map((i) => ({ legA: [0.12, 0.1], legB: [-0.12, -0.1], armA: [-0.65, 1.0], armB: [0.35, -1.1], bob: i === 1 || i === 2 ? 1 : 0, blink: i === 3 })),
      run: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => runPose(i, 1, 0.75)),
      jump: [{ legA: [1.0, -0.2], legB: [-0.3, -1.1], armA: [2.4, 2.9], armB: [-1.0, -0.6], bob: 0 }],
      fall: [{ legA: [0.35, 0.15], legB: [-0.25, -0.35], armA: [1.9, 2.3], armB: [-1.5, -1.2], bob: 0 }],
      whistle: [0, 1].map((i) => ({ legA: [0.12, 0.1], legB: [-0.12, -0.1], armA: [0.75, 3.05], armB: [0.35, -1.1], mouth: 'o', bob: i })),
      hurt: [{ legA: [0.4, 0.6], legB: [-0.3, -0.1], armA: [2.6, 3.0], armB: [-2.4, -2.8], lean: -1, mouth: 'open', blink: true }],
      interact: [{ legA: [0.2, 0.1], legB: [-0.15, -0.1], armA: [1.45, 1.6], armB: [0.2, 0.3], lean: 1 }],
      cheer: [0, 1].map((i) => ({ legA: [0.15, 0.1], legB: [-0.15, -0.1], armA: [2.2, i ? 2.55 : 2.75], armB: [-2.3, -2.7], fist: true, bob: i, mouth: 'open' })),
      // сабя: замах назад, посичане напред, довършване надолу
      saber: [
        { legA: [0.35, 0.25], legB: [-0.35, -0.3], armA: [-1.7, -2.6], armB: [0.9, 1.6], saber: 'up', lean: -1 },
        { legA: [0.5, 0.3], legB: [-0.45, -0.35], armA: [1.5, 1.55], armB: [-0.5, 0.4], saber: 'fwd', lean: 2, mouth: 'open' },
        { legA: [0.45, 0.3], legB: [-0.4, -0.3], armA: [0.9, 0.6], armB: [-0.3, 0.5], saber: 'low', lean: 1 },
      ],
      // шишане: прицелване и откат
      shoot: [
        { legA: [0.35, 0.2], legB: [-0.35, -0.3], armA: [1.45, 1.6], armB: [1.05, 1.85], rifle: 'aim' },
        { legA: [0.3, 0.2], legB: [-0.4, -0.3], armA: [1.35, 1.5], armB: [0.95, 1.8], rifle: 'aim', lean: -1, blink: true },
      ],
      // хвърляне на камък: ръката назад с камъка, после напред
      throw: [
        { legA: [0.3, 0.2], legB: [-0.35, -0.3], armA: [-1.5, -2.1], armB: [0.8, 1.4], stone: true, lean: -1 },
        { legA: [0.45, 0.3], legB: [-0.4, -0.3], armA: [1.9, 1.6], armB: [-0.6, 0.2], lean: 2, mouth: 'open' },
      ],
    },
    bashi: {
      aim: [{ legA: [0.35, 0.2], legB: [-0.35, -0.3], armA: [1.45, 1.6], armB: [1.05, 1.85], rifle: 'aim', lean: 0 }],
      attack: [
        { legA: [0.3, 0.2], legB: [-0.35, -0.3], armA: [2.7, 3.05], armB: [-0.5, 0.3], blade: 'up', lean: -1, mouth: 'open' },
        { legA: [0.5, 0.35], legB: [-0.45, -0.35], armA: [1.5, 1.6], armB: [-0.7, 0.1], blade: 'fwd', lean: 2, mouth: 'open' },
      ],
      hurt: [{ legA: [0.4, 0.6], legB: [-0.3, -0.1], armA: [2.2, 2.6], armB: [-2.0, -2.4], lean: -2, mouth: 'open', blink: true }],
      idle: [0, 1].map((i) => ({ legA: [0.15, 0.1], legB: [-0.15, -0.1], armA: [0.2, 0.5], armB: [0.0, 0.2], bob: i, lean: 1 })),
      walk: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Object.assign(walkPose(i), { lean: 1 })),
      run: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => runPose(i, 0.95, 0.7)),
      look: [0, 1].map((i) => ({ legA: [0.15, 0.1], legB: [-0.15, -0.1], armA: [1.1, 2.95], armB: [0.1, 0.3], bob: i, lean: 1, headDy: 0 })),
      alert: [{ legA: [0.35, 0.4], legB: [-0.35, -0.2], armA: [2.2, 2.6], armB: [-1.6, -1.9], mouth: 'open', lean: -1 }],
    },
    guard: {
      idle: [0, 1].map((i) => ({ legA: [0.1, 0.05], legB: [-0.1, -0.05], armA: [0.15, 0.9], armB: [0.0, 0.2], bob: i })),
      walk: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const p = walkPose(i); p.armA = [0.15, 0.9]; return p; }),
      run: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const p = runPose(i, 0.9, 0.5); p.armA = [0.5, 1.3]; return p; }),
      look: [0, 1].map((i) => ({ legA: [0.1, 0.05], legB: [-0.1, -0.05], armA: [0.15, 0.9], armB: [1.1, 2.95], bob: i })),
      alert: [{ legA: [0.3, 0.3], legB: [-0.3, -0.2], armA: [0.6, 1.6], armB: [-1.4, -1.8], mouth: 'open', lean: -1 }],
      attack: [
        { legA: [0.3, 0.2], legB: [-0.35, -0.3], armA: [0.2, 1.57], armB: [0.6, 1.5], spear: 'back', lean: -1 },
        { legA: [0.55, 0.35], legB: [-0.5, -0.4], armA: [1.2, 1.57], armB: [0.9, 1.57], spear: 'thrust', lean: 2, mouth: 'open' },
      ],
      hurt: [{ legA: [0.4, 0.6], legB: [-0.3, -0.1], armA: [2.2, 2.6], armB: [-2.0, -2.4], lean: -2, mouth: 'open', blink: true, noSpear: true }],
    },
    rada: {
      idle: [0, 1, 2, 3].map((i) => ({ legA: [0.05, 0.05], legB: [-0.05, -0.05], armA: [0.1, 1.2], armB: [-0.1, 0.9], bob: i === 1 || i === 2 ? 1 : 0, blink: i === 3 })),
      wave: [0, 1].map((i) => ({ legA: [0.05, 0.05], legB: [-0.05, -0.05], armA: [2.6, i ? 2.4 : 3.0], armB: [-0.1, 0.9], mouth: 'open' })),
      point: [{ legA: [0.05, 0.05], legB: [-0.05, -0.05], armA: [1.6, 1.55], armB: [-0.1, 0.9] }],
      sad: [0, 1].map((i) => ({ legA: [0.05, 0.05], legB: [-0.05, -0.05], armA: [0.35, 1.3], armB: [0.3, 1.25], bob: i, blink: i === 1 })),
      cheer: [0, 1].map((i) => ({ legA: [0.1, 0.05], legB: [-0.1, -0.05], armA: [2.3, i ? 2.6 : 2.8], armB: [-2.3, -2.7], bob: i, mouth: 'open' })),
      run: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => runPose(i, 0.7, 0.7)),
    },
    sultan: {
      idle: [0, 1].map((i) => ({ armA: [0.3, 1.2], armB: [0.2, 0.9], bob: i })),
      point: [0, 1].map((i) => ({ armA: [1.55, 1.6], armB: [0.2, 0.9], mouth: 'open', bob: i, lean: 1 })),
      rage: [0, 1].map((i) => ({ armA: [2.7, i ? 2.9 : 2.4], armB: [-2.5, i ? -2.8 : -2.3], mouth: 'open', bob: i, step: i ? 1 : 0 })),
      // битката: с ятаган в ръка
      guard: [0, 1].map((i) => ({ armA: [0.9, 1.3], armB: [0.2, 0.9], kilij: 'low', bob: i })),
      walk: [0, 1, 2, 3].map((i) => ({ armA: [0.8, 1.2], armB: [0.3, 0.9], kilij: 'low', step: [0, 1, 2, 1][i], sway: [0, -1, 0, 1][i], bob: i & 1 })),
      slash: [
        { armA: [-2.6, -2.9], armB: [0.6, 1.4], kilij: 'up', lean: -1, mouth: 'open' },
        { armA: [1.4, 1.7], armB: [-0.4, 0.2], kilij: 'fwd', lean: 2, mouth: 'open', sway: -2 },
      ],
      throw: [
        { armA: [-1.8, -2.4], armB: [0.8, 1.4], dagger: true, lean: -1 },
        { armA: [1.6, 1.4], armB: [-0.4, 0.2], lean: 1, mouth: 'open' },
      ],
      charge: [0, 1].map((i) => ({ armA: [1.5, 1.5], armB: [-0.8, -0.4], kilij: 'fwd', lean: 2, sway: i ? -3 : -2, step: i ? 2 : 0, mouth: 'open' })),
      roarK: [0, 1].map((i) => ({ armA: [2.8, i ? 3.0 : 2.6], armB: [-2.4, i ? -2.7 : -2.2], kilij: 'up', mouth: 'open', bob: i, step: i ? 1 : 0 })),
      dazed: [0, 1].map((i) => ({ armA: [0.3, 0.2], armB: [0.1, 0.1], kilij: 'down', headDx: i ? 1 : -1, blink: true, mouth: 'open', sway: i ? 1 : -1 })),
      hurtB: [{ armA: [2.0, 2.4], armB: [-1.6, -2.0], kilij: 'up', lean: -2, blink: true, mouth: 'open' }],
      kneel: [{ armA: [0.5, 0.7], armB: [0.3, 0.5], kneel: true, kilij: 'ground', mouth: 'open' }],
    },
    monk: {
      idle: [0, 1].map((i) => ({ armA: [0.4, 1.4], armB: [0.2, 1.0], bob: i })),
      point: [{ armA: [1.6, 1.6], armB: [0.2, 1.0] }],
    },
    comrade: {
      idle: [0, 1].map((i) => ({ legA: [0.12, 0.1], legB: [-0.12, -0.1], armA: [0.1, 0.3], armB: [-0.05, 0.2], bob: i })),
      sad: [0, 1].map((i) => ({ legA: [0.05, 0.05], legB: [-0.05, -0.05], armA: [0.35, 1.3], armB: [0.3, 1.25], bob: i, headDy: 1, blink: i === 1 })),
      cheer: [0, 1].map((i) => ({ legA: [0.15, 0.1], legB: [-0.15, -0.1], armA: [2.2, i ? 2.55 : 2.75], armB: [-2.3, -2.7], fist: true, bob: i, mouth: 'open' })),
      run: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => runPose(i, 1, 0.75)),
      clap: [0, 1].map((i) => ({ legA: [0.12, 0.1], legB: [-0.12, -0.1], armA: [1.2, i ? 1.9 : 1.5], armB: [1.0, i ? 1.7 : 1.2], mouth: i ? 'open' : '', bob: i })),
    },
    // ---------- босовете ----------
    pehlivan: {
      idle: [0, 1].map((i) => ({ legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [1.0, 2.5], armB: [0.7, 2.3], fist: true, bob: i, lean: 1 })),
      walk: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Object.assign(walkPose(i), { armA: [1.0, 2.5], armB: [0.7, 2.3], fist: true, lean: 1 })),
      jab: [
        { legA: [0.35, 0.25], legB: [-0.4, -0.3], armA: [-0.4, 1.6], armB: [0.8, 2.4], fist: true, lean: -1 },
        { legA: [0.55, 0.35], legB: [-0.5, -0.4], armA: [1.55, 1.55], armB: [0.4, 2.2], fist: true, lean: 2, mouth: 'open' },
      ],
      lunge: [
        { legA: [0.9, -0.2], legB: [0.55, -0.45], armA: [1.9, 1.3], armB: [-1.3, -0.9], lean: 1, mouth: 'open' },
        { legA: [0.7, 0.4], legB: [-0.7, -0.6], armA: [1.6, 1.4], armB: [1.3, 1.2], lean: 3, mouth: 'open' },
      ],
      grab: [{ legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [2.1, 2.5], armB: [1.9, 2.3], lean: -1, mouth: 'open' }],
      tired: [0, 1].map((i) => ({ legA: [0.5, 0.0], legB: [0.2, -0.3], armA: [0.7, 0.3], armB: [0.5, 0.2], lean: 2, headDy: 1, mouth: 'open', bob: i + 1, blink: i === 1 })),
      dazed: [0, 1].map((i) => ({ legA: [0.2, 0.1], legB: [-0.2, -0.1], armA: [0.3, 0.2], armB: [0.1, 0.1], headDx: i ? 1 : -1, blink: true, mouth: 'open', bob: i })),
      jump: [{ legA: [1.1, -0.1], legB: [0.6, -0.6], armA: [2.0, 2.6], armB: [-2.0, -2.5], fist: true, mouth: 'open' }],
      land: [{ legA: [0.9, -0.2], legB: [0.55, -0.45], armA: [1.2, 0.6], armB: [-0.8, -0.4], fist: true, lean: 1, bob: 2 }],
      roar: [0, 1].map((i) => ({ legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [2.2, i ? 2.55 : 2.75], armB: [-2.3, -2.7], fist: true, mouth: 'open', bob: i })),
      hurt: [{ legA: [0.4, 0.6], legB: [-0.3, -0.1], armA: [2.2, 2.6], armB: [-2.0, -2.4], lean: -2, mouth: 'open', blink: true }],
      kneel: [{ legA: [1.3, -0.1], legB: [-0.1, -1.5], armA: [0.6, 0.4], armB: [0.3, 0.2], lean: 1, headDy: 1, blink: true, mouth: 'open', bob: 1 }],
    },
    mustafa: {
      idle: [0, 1].map((i) => ({ legA: [0.15, 0.1], legB: [-0.15, -0.1], armA: [0.3, 1.3], armB: [0.1, 0.3], bob: i, lean: 1 })),
      walk: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Object.assign(walkPose(i), { lean: 1 })),
      run: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => runPose(i, 0.95, 0.7)),
      aim: [{ legA: [0.35, 0.2], legB: [-0.35, -0.3], armA: [1.45, 1.6], armB: [1.05, 1.85], rifle: 'aim' }],
      pistols: [0, 1].map((i) => ({ legA: [0.4, 0.25], legB: [-0.4, -0.3], armA: [1.55, 1.55], armB: [1.35, 1.45], pistol: true, pistol2: true, lean: i ? -1 : 1, mouth: 'open' })),
      reload: [0, 1].map((i) => ({ legA: [0.15, 0.1], legB: [-0.15, -0.1], armA: [i ? 2.5 : 2.1, i ? 3.1 : 2.8], armB: [0.7, 1.9], hold: 'ram', bob: i, headDy: 1 })),
      kick: [
        { legA: [0.9, 0.6], legB: [-0.2, -0.2], armA: [0.6, 1.5], armB: [-0.8, -0.4], lean: -1 },
        { legA: [1.55, 1.55], legB: [-0.25, -0.2], armA: [-0.6, -0.2], armB: [-1.0, -0.5], lean: -2, mouth: 'open' },
      ],
      jump: [{ legA: [1.0, -0.2], legB: [-0.3, -1.1], armA: [2.2, 2.6], armB: [-1.0, -0.6] }],
      dazed: [0, 1].map((i) => ({ legA: [0.2, 0.1], legB: [-0.2, -0.1], armA: [0.3, 0.2], armB: [0.1, 0.1], headDx: i ? 1 : -1, blink: true, mouth: 'open', bob: i })),
      roar: [0, 1].map((i) => ({ legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [2.6, i ? 3.0 : 2.7], armB: [-2.4, i ? -2.9 : -2.6], pistol: true, mouth: 'open', bob: i })),
      hurt: [{ legA: [0.4, 0.6], legB: [-0.3, -0.1], armA: [2.2, 2.6], armB: [-2.0, -2.4], lean: -2, mouth: 'open', blink: true }],
      kneel: [{ legA: [1.3, -0.1], legB: [-0.1, -1.5], armA: [0.6, 0.4], armB: [0.3, 0.2], lean: 1, headDy: 1, blink: true, mouth: 'open', bob: 1 }],
    },
    giant: {
      idle: [0, 1].map((i) => ({ legA: [0.22, 0.1], legB: [-0.22, -0.1], armA: [0.35, 0.55], armB: [0.2, 0.3], fist: true, bob: i, lean: 1 })),
      walk: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const p = walkPose(i); p.armA = [0.35 + p.armA[0] * 0.5, 0.6 + p.armA[0] * 0.5]; return Object.assign(p, { fist: true, lean: 1 }); }),
      lift: [
        { legA: [0.9, -0.2], legB: [0.55, -0.45], armA: [0.9, 0.5], armB: [0.8, 0.4], boulder: 'low', lean: 2 },
        { legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [2.9, 3.1], armB: [2.8, 3.1], boulder: 'up', mouth: 'open', lean: -1 },
      ],
      hurl: [{ legA: [0.5, 0.35], legB: [-0.5, -0.4], armA: [1.8, 1.6], armB: [1.6, 1.5], lean: 2, mouth: 'open' }],
      pound: [
        { legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [2.8, 3.1], armB: [2.6, 3.0], fist: true, mouth: 'open', lean: -1 },
        { legA: [0.9, -0.2], legB: [0.55, -0.45], armA: [1.2, 0.5], armB: [1.0, 0.4], fist: true, lean: 3, mouth: 'open' },
      ],
      sweep: [
        { legA: [0.3, 0.2], legB: [-0.35, -0.3], armA: [-1.6, -1.2], armB: [0.8, 1.2], fist: true, lean: -1 },
        { legA: [0.5, 0.3], legB: [-0.45, -0.35], armA: [1.6, 1.8], armB: [-0.6, 0.2], fist: true, lean: 2, mouth: 'open' },
      ],
      dazed: [0, 1].map((i) => ({ legA: [0.2, 0.1], legB: [-0.2, -0.1], armA: [0.3, 0.2], armB: [0.1, 0.1], headDx: i ? 1 : -1, blink: true, mouth: 'open', bob: i })),
      roar: [0, 1].map((i) => ({ legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [2.2, i ? 2.55 : 2.75], armB: [-2.3, -2.7], fist: true, mouth: 'open', bob: i })),
      hurt: [{ legA: [0.4, 0.6], legB: [-0.3, -0.1], armA: [2.2, 2.6], armB: [-2.0, -2.4], lean: -2, mouth: 'open', blink: true }],
      kneel: [{ legA: [1.3, -0.1], legB: [-0.1, -1.5], armA: [0.6, 0.4], armB: [0.3, 0.2], lean: 1, headDy: 1, blink: true, mouth: 'open', bob: 1 }],
    },
    gunner: {
      idle: [0, 1].map((i) => ({ legA: [0.12, 0.1], legB: [-0.12, -0.1], armA: [0.5, 1.6], armB: [0.1, 0.3], hold: 'rodUp', bob: i })),
      walk: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Object.assign(walkPose(i), { armA: [0.5, 1.6], hold: 'rodUp' })),
      work: [0, 1].map((i) => ({ legA: [0.35, 0.2], legB: [-0.35, -0.3], armA: [1.5, i ? 1.55 : 1.4], armB: [1.2, 1.4], hold: 'rodFwd', lean: i ? 2 : 0 })),
      light: [{ legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [1.2, 0.9], armB: [-0.5, -0.2], hold: 'match', lean: 1 }],
      cover: [0, 1].map((i) => ({ legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [2.3, 3.6], armB: [-2.2, -3.5], mouth: 'open', blink: true, lean: -1, bob: i })),
      swing: [
        { legA: [0.3, 0.2], legB: [-0.35, -0.3], armA: [-2.2, -2.6], armB: [-1.6, -2.0], hold: 'rodBack', lean: -1 },
        { legA: [0.5, 0.35], legB: [-0.45, -0.35], armA: [1.4, 1.5], armB: [1.1, 1.3], hold: 'rodSwing', lean: 2, mouth: 'open' },
      ],
      throw: [
        { legA: [0.3, 0.2], legB: [-0.35, -0.3], armA: [-1.5, -2.1], armB: [0.8, 1.4], bomb: true, lean: -1 },
        { legA: [0.45, 0.3], legB: [-0.4, -0.3], armA: [1.9, 1.6], armB: [-0.6, 0.2], lean: 2, mouth: 'open' },
      ],
      dazed: [0, 1].map((i) => ({ legA: [0.2, 0.1], legB: [-0.2, -0.1], armA: [0.3, 0.2], armB: [0.1, 0.1], headDx: i ? 1 : -1, blink: true, mouth: 'open', bob: i })),
      roar: [0, 1].map((i) => ({ legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [2.6, i ? 3.0 : 2.7], armB: [-2.4, i ? -2.9 : -2.6], hold: 'rodUp', mouth: 'open', bob: i })),
      hurt: [{ legA: [0.4, 0.6], legB: [-0.3, -0.1], armA: [2.2, 2.6], armB: [-2.0, -2.4], lean: -2, mouth: 'open', blink: true }],
      kneel: [{ legA: [1.3, -0.1], legB: [-0.1, -1.5], armA: [0.6, 0.4], armB: [0.3, 0.2], lean: 1, headDy: 1, blink: true, mouth: 'open', bob: 1 }],
    },
    aga: {
      idle: [0, 1].map((i) => ({ legA: [0.15, 0.1], legB: [-0.15, -0.1], armA: [0.15, 0.9], armB: [0.9, 1.5], bob: i })),
      walk: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Object.assign(walkPose(i), { armA: [0.15, 0.9], armB: [0.9, 1.5] })),
      prep: [{ legA: [0.3, 0.2], legB: [-0.35, -0.3], armA: [0.2, 1.57], armB: [0.9, 1.5], noSpear: true, hold: 'spearBack', lean: -1 }],
      thrust: [{ legA: [0.55, 0.35], legB: [-0.5, -0.4], armA: [1.2, 1.57], armB: [0.9, 1.5], noSpear: true, hold: 'spearFwd', lean: 2, mouth: 'open' }],
      pull: [0, 1].map((i) => ({ legA: [0.4, 0.3], legB: [-0.4, -0.3], armA: [1.3, 1.4], armB: [0.2, 0.4], noSpear: true, hold: 'spearLow', lean: i ? -2 : -1, mouth: 'open' })),
      throw: [
        { legA: [0.3, 0.2], legB: [-0.35, -0.3], armA: [-1.8, -2.4], armB: [0.6, 1.0], noSpear: true, hold: 'jav', lean: -1 },
        { legA: [0.45, 0.3], legB: [-0.4, -0.3], armA: [1.6, 1.4], armB: [0.2, 0.5], noSpear: true, lean: 2, mouth: 'open' },
      ],
      deaf: [0, 1].map((i) => ({ legA: [0.2, 0.1], legB: [-0.2, -0.1], armA: [2.3, 3.6], armB: [-2.2, -3.5], noSpear: true, mouth: 'open', blink: true, headDx: i ? 1 : -1, bob: i })),
      dazed: [0, 1].map((i) => ({ legA: [0.2, 0.1], legB: [-0.2, -0.1], armA: [0.3, 0.2], armB: [0.1, 0.1], noSpear: true, headDx: i ? 1 : -1, blink: true, mouth: 'open', bob: i })),
      roar: [0, 1].map((i) => ({ legA: [0.3, 0.2], legB: [-0.3, -0.25], armA: [0.6, 1.6], armB: [-2.4, i ? -2.9 : -2.6], mouth: 'open', bob: i })),
      hurt: [{ legA: [0.4, 0.6], legB: [-0.3, -0.1], armA: [2.2, 2.6], armB: [-2.0, -2.4], lean: -2, mouth: 'open', blink: true, noSpear: true }],
      kneel: [{ legA: [1.3, -0.1], legB: [-0.1, -1.5], armA: [0.6, 0.4], armB: [0.3, 0.2], lean: 1, headDy: 1, blink: true, mouth: 'open', bob: 1, noSpear: true }],
    },
  };
  ANIMS.villager = ANIMS.comrade;
  ANIMS.oldman = ANIMS.comrade;
  ANIMS.villageWoman = ANIMS.rada;

  const GROUND_FIX = { idle: 1, run: 1, walk: 1, look: 1, whistle: 1, interact: 1, cheer: 1, wave: 1, point: 1, sad: 1, clap: 1, rage: 1, saber: 1, throw: 1, attack: 1, shoot: 1, aim: 1 };

  function render(name, specName, animSet) {
    const sp = SPEC[specName], set = ANIMS[animSet || specName], out = {};
    for (const a in set) {
      out[a] = set[a].map((po) => {
        let pb = sp.kind === 'woman' ? drawWoman(sp, po) : sp.kind === 'sultan' ? drawSultan(sp, po) : drawMan(sp, po);
        if (GROUND_FIX[a] || (sp.groundAll && !(sp.air && sp.air[a]))) {
          // свали фигурата така, че най-ниският пиксел да е на земята
          let low = -1;
          for (let y = FH - 1; y >= 0 && low < 0; y--) for (let x = 0; x < FW; x++) if (pb.d[y * FW + x]) { low = y; break; }
          const shift = FH - 5 - low;
          if (low >= 0 && shift !== 0) { const q = new H.PB(FW, FH); q.blit(pb, 0, shift); if (pb.hand) q.hand = Object.assign({}, pb.hand, { y: pb.hand.y + shift }); pb = q; }
        }
        const hand = pb.hand;
        pb.outline(OUTLINE);
        return { r: pb.toCanvas(), l: pb.flipX().toCanvas(), pb, hand };
      });
    }
    return out;
  }

  // ---------- Стоян в гръб, по стълба (4 кадъра) ----------
  // Вижда се изотзад: калпакът, тилът, гърбът на зеления елек, червеният пояс с опашка, потурите,
  // навоите и цървулите; сабята виси на хълбока. Едната ръка посяга към горното стъпало, другата
  // държи по-долу, кракът от същата страна е вдигнат на стъпалото; после се сменят.
  function backClimbFrames() {
    const K = OUTLINE, sk = pal(SKIN), hair = C('#17110f');
    const fur = [C('#1b1616'), C('#2c2525'), C('#453a38'), C('#5a4d49')];
    const W = C('#efe8d8'), Wd = C('#c9bfab'), V = C('#2f4b2b'), Vd = C('#1e321c'), Vl = C('#46693d'), G = C('#c9a24a');
    const R = C('#b8322a'), Rd = C('#7d1d1a'), Rl = C('#d9533f'), Tr = C('#4d3023'), Td = C('#33201a'), L = C('#e8e2d2'), Lc = C('#231a16'), Bt = C('#8c5a33'), Bd = C('#5c381f');
    // ll/rl: колко е вдигнат левият/десният крак; lh/rh: височина на лявата/дясната ръка (по-малко = по-горе)
    const frame = (ll, rl, lh, rh, bob) => {
      const pb = new H.PB(FW, FH), cx = 24, y = (v) => v + bob;
      // сабята в ножницата на левия хълбок (зад тялото)
      pb.line(15, y(35), 9, y(49), Td); pb.line(16, y(35), 10, y(49), Bd); pb.rect(14, y(33), 3, 3, G);
      // краката: потури до коляното, навои с връзки, цървули
      const leg = (x0, lift) => {
        const foot = 60 - lift, knee = y(46) - Math.round(lift * 0.7);
        pb.rect(x0, y(40), 5, knee - y(40) + 1, Tr); pb.vline(x0, y(40), knee, Td);
        for (let yy = knee; yy < foot - 3; yy++) { pb.hline(x0 + 1, x0 + 3, yy, L); if ((yy + x0) % 3 === 0) pb.set(x0 + 1 + ((yy >> 1) % 3), yy, Lc); }
        pb.rect(x0, foot - 3, 5, 3, Bt); pb.hline(x0, x0 + 4, foot - 1, Bd);
      };
      leg(18, ll); leg(25, rl);
      // потурите (широки) и поясът с опашка
      pb.rect(17, y(36), 14, 6, Tr); pb.vline(24, y(37), y(41), Td); pb.hline(17, 30, y(41), Td);
      pb.rect(16, y(33), 16, 4, R); pb.hline(16, 31, y(33), Rl); pb.hline(16, 31, y(36), Rd);
      pb.rect(28, y(36), 3, 7, R); pb.vline(30, y(36), y(42), Rd); pb.set(28, y(43), Rd); pb.set(30, y(43), Rd);
      // гърбът: риза отстрани, зелен елек със сърма и шев по средата
      pb.rect(16, y(19), 16, 15, W); pb.vline(16, y(19), y(33), Wd);
      pb.rect(17, y(19), 14, 14, V); pb.vline(24, y(20), y(32), Vd); pb.vline(17, y(19), y(32), Vl);
      pb.hline(17, 30, y(32), G); pb.vline(17, y(19), y(32), G); pb.vline(30, y(19), y(32), G);
      for (let yy = y(22); yy < y(31); yy += 3) { pb.set(21, yy, Vl); pb.set(27, yy + 1, Vl); }
      // вратът, тилът и ушите
      pb.rect(22, y(16), 4, 3, sk.S);
      pb.rect(19, y(9), 10, 8, hair); pb.hline(20, 27, y(16), hair); pb.set(18, y(12), sk.s); pb.set(18, y(13), sk.S); pb.set(29, y(12), sk.s); pb.set(29, y(13), sk.S);
      // калпакът отзад: рунтав, малко наклонен
      for (let yy = 2; yy < 11; yy++) for (let xx = 18; xx < 30; xx++) {
        if ((yy === 2 && (xx < 20 || xx > 27)) || (yy === 3 && (xx < 19 || xx > 28))) continue;
        pb.set(xx, y(yy), fur[H.hash2(xx >> 1, yy, 7) < 0.25 ? 2 : H.hash2(xx, yy, 8) < 0.15 ? 3 : 1]);
      }
      pb.hline(18, 29, y(10), fur[0]);
      // ръцете: от раменете до стъпалата (ръкави от бяла риза, длани)
      const arm = (sx, hx, hy, out) => {
        const ex = sx + out * 3, ey = Math.round((y(21) + hy) / 2) + 1;
        pb.capsule(sx, y(21), ex, ey, 1.8, W); pb.capsule(ex, ey, hx, hy + 2, 1.6, W);
        pb.line(sx + out, y(22), ex + out, ey, Wd);
        pb.rect(hx - 1, hy - 1, 3, 3, sk.s); pb.set(hx - 1, hy - 1, sk.l);
      };
      arm(17, 16, lh, -1); arm(30, 31, rh, 1);
      pb.outline(K);
      return { r: pb.toCanvas(), l: pb.flipX().toCanvas(), pb, hand: null };
    };
    return [frame(6, 0, 3, 15, 0), frame(3, 1, 8, 11, 1), frame(0, 6, 15, 3, 0), frame(1, 3, 11, 8, 1)];
  }

  // ---------- дребни спрайтове (иконки, предмети) ----------
  function stampPB(rows, palette, outline) {
    const w = Math.max(...rows.map((r) => r.length)), pb = new H.PB(w + 2, rows.length + 2);
    const p = {}; for (const k in palette) p[k] = C(palette[k]);
    pb.stamp(rows, p, 1, 1);
    if (outline) pb.outline(C(outline));
    return pb;
  }
  function makeIcons() {
    const I = {};
    I.heart = stampPB(['.rr...rr.', 'rRWr.rRrr', 'rWRrrrrrr', 'rRrrrrrrr', '.rrrrrrd.', '..rrrrd..', '...rdd...', '....d....'], { r: '#d42a2a', R: '#ff7a6e', W: '#ffe0d8', d: '#9a1a1a' }, '#2a0c0c');
    I.heartEmpty = stampPB(['.dd...dd.', 'd..d.d..d', 'd...d...d', 'd.......d', '.d.....d.', '..d...d..', '...d.d...', '....d....'], { d: '#5a2a2a' }, '#1a0a0a');
    I.note = stampPB(['..XXXX', '..X..X', '..X..X', '..X..X', 'XXX.XX', 'XXX.XX'], { X: '#f2cf5a' }, '#3a2410');
    I.whistle = stampPB(['.....gg', '....gGg', 'ggggGg.', 'gGGGgg.', 'gddgg..', '.dd....'], { g: '#d9b04a', G: '#f6dd84', d: '#8a6a2a' }, '#2a1a08');
    I.kalpak = stampPB(['..kkk..', '.kKkkk.', 'kkkkKkk', 'kKkkkkk', 'kkkkkKk', '.kkkkk.'], { k: '#2a2424', K: '#5a4d49' }, '#0e0a0a');
    I.sparkle = stampPB(['..y..', '..Y..', 'yYWYy', '..Y..', '..y..'], { y: '#f2c94a', Y: '#fff0a0', W: '#ffffff' });
    I.qmark = stampPB(['.wwwww.', 'wwqqqww', 'wqwwwqw', 'wwwwqqw', 'wwwqwww', 'wwwqwww', 'wwwwwww', '.wwqww.', '..www..', '...w...'], { w: '#f7f1e0', q: '#c9902a' }, '#2a1a10');
    I.emark = stampPB(['.wwwww.', 'wwwrwww', 'wwwrwww', 'wwwrwww', 'wwwrwww', 'wwwwwww', 'wwwrwww', '.wwwww.', '..www..', '...w...'], { w: '#fff4e8', r: '#d42a2a' }, '#3a0e0a');
    I.ear = stampPB(['.wwwww.', 'ww.n.ww', 'w.nnn.w', 'w.n.n.w', 'ww...ww', '.wwwww.', '..www..', '...w...'], { w: '#f7f1e0', n: '#3a6ac0' }, '#1a1a30');
    I.arrow = stampPB(['..yy..', '..yy..', '..yy..', 'yyyyyy', '.yyyy.', '..yy..'], { y: '#f2cf5a' }, '#3a2410');
    I.key = stampPB(['.ee...', 'e..eee', '.ee.e.'], { e: '#e8d8b0' }, '#2a1a10');
    I.gkey = stampPB(['.yYy.......', 'Y...yyyyyyy', 'y...ydddydy', '.ydd.....d.'], { y: '#e8b830', Y: '#fff0a0', d: '#a87818' }, '#3a2408');
    I.stone = stampPB(['.lLl.', 'lLggd', 'gggdd', '.ddd.'], { l: '#b4aea2', L: '#d2ccc0', g: '#8a8478', d: '#5e5a52' }, '#221c16');
    I.stones = stampPB(['...lLl...', '..lLggd..', '.lLlgdd..', 'lLggdlLl.', 'gggddLggd', '.ddd.gddd'], { l: '#b4aea2', L: '#d2ccc0', g: '#8a8478', d: '#5e5a52' }, '#221c16');
    I.miniHeart = stampPB(['r.r', 'rrr', '.r.'], { r: '#e8403a' }, '#2a0c0c');
    I.miniHeartEmpty = stampPB(['d.d', 'ddd', '.d.'], { d: '#5a3434' }, '#1a0a0a');
    I.fist = stampPB(['.sss.', 'sSsSs', 'sssss', 'sssss', '.ssd.', '.dd..'], { s: '#e6a87c', S: '#bf7d56', d: '#efe8d8' }, '#2a1a10');
    I.ammo = stampPB(['.wWww.', 'wWwWww', 'wwwwww', 'rrrrrr', 'wwwwwd', '.dddd.'], { w: '#ece2c8', W: '#fff8e6', r: '#b8322a', d: '#b4a684' }, '#2a1a10');
    I.rifle = stampPB(['................s.', 'ddd....bb......s..', 'dddDDDiiiiiiiiiii.', 'dddDD.i.b.........', 'dd................'], { d: '#7a4e2c', D: '#5a3820', i: '#3a3a42', b: '#c9a24a', s: '#9aa0aa' }, '#1b1310');
    I.saber = stampPB(['.........w', '........wl', '.......wl.', '......wl..', '.....wl...', '....wl....', '..bwl.....', '.bgb......', 'bg........', 'g.........'], { w: '#eef2f6', l: '#8a909a', b: '#c9a24a', g: '#3a2418' }, '#1b1310');
    I.star = stampPB(['.y.', 'yYy', '.y.'], { y: '#f2c94a', Y: '#fff6c0' });
    // жълтица: четири кадъра за въртене (отпред, наклонена, тясна, в профил)
    const gold = { y: '#e8b830', Y: '#fff0a0', d: '#a87818', o: '#c99a20' };
    I.coin = stampPB(['..yyy..', '.yYYYd.', 'yYyoyyd', 'yYoooyd', 'yYyoyyd', '.yyyyd.', '..ddd..'], gold, '#3a2408');
    I.coin1 = stampPB(['.yyy.', 'yYYyd', 'yYoyd', 'yYood', 'yYoyd', 'yyyyd', '.ddd.'], gold, '#3a2408');
    I.coin2 = stampPB(['.y.', 'yYd', 'yYd', 'yYd', 'yYd', 'yYd', '.d.'], gold, '#3a2408');
    I.coin3 = stampPB(['y', 'Y', 'Y', 'Y', 'Y', 'y', 'd'], gold, '#3a2408');
    for (const k in I) { I[k] = { c: I[k].toCanvas(), w: I[k].w, h: I[k].h, pb: I[k] }; }
    return I;
  }

  // ---------- зареждане ----------
  H.buildSprites = function () {
    const S = (H.S = {});
    S.stoyan = render('stoyan', 'stoyan');
    S.stoyan.climb = backClimbFrames();
    S.bashi = render('bashi', 'bashi');
    S.guard = render('guard', 'guard');
    S.rada = render('rada', 'rada');
    S.sultan = render('sultan', 'sultan');
    S.monk = render('monk', 'monk');
    S.comrade1 = render('comrade1', 'comrade1', 'comrade');
    S.comrade2 = render('comrade2', 'comrade2', 'comrade');
    S.comrade3 = render('comrade3', 'comrade3', 'comrade');
    S.oldman = render('oldman', 'oldman', 'comrade');
    S.villager = render('villager', 'villager', 'comrade');
    S.sava = render('sava', 'sava', 'comrade');
    S.neda = render('neda', 'neda', 'rada');
    S.coal = render('coal', 'coal', 'comrade');
    S.hunter = render('hunter', 'hunter', 'comrade');
    S.villageWoman = render('villageWoman', 'villageWoman', 'rada');
    for (const b of ['pehlivan', 'mustafa', 'giant', 'gunner', 'aga']) S[b] = render(b, b);
    H.ICON = makeIcons();
    H.applySpriteOverrides && H.applySpriteOverrides();
  };

  // ---------- минибосове: варианти на големите босове (други дрехи и шапки), рисуват се при нужда ----------
  const VAR = {
    birnik: ['pehlivan', { hat: 'fez', c: { tr: '#3a4a7a', trD: '#26325a', sash: '#c99a3a', sashD: '#93682a', sashL: '#e3b65a' } }],
    murad: ['pehlivan', { hat: 'band', stache: 'droop', c: { tr: '#2a5a6a', trD: '#1a3e4a', sash: '#b8322a', sashD: '#7d1d1a', sashL: '#d9533f' } }],
    yahya: ['pehlivan', { hat: 'kalpakWhite', beard: 'short', c: { tr: '#5a3a5a', trD: '#3e263e', sash: '#e8e2d2', sashD: '#c4bca8', sashL: '#ffffff' } }],
    padar: ['mustafa', { hat: 'cap', beard: 'stubble', c: { vest: '#3e5a2a', vestD: '#2a3e1a', vestL: '#5a7a3a', tr: '#4a3a2a', trD: '#2e241a' } }],
    avdzhi: ['mustafa', { hat: 'kalpakBrown', beard: 'short', c: { vest: '#6a4a2a', vestD: '#4a3018', vestL: '#8a6440', sash: '#3a5a2a', sashD: '#26401a', sashL: '#5a7a3a' } }],
    bekir: ['mustafa', { hat: 'fez', c: { vest: '#2a3a6a', vestD: '#1a2448', vestL: '#3e5090', tr: '#8e3a2c', trD: '#62261c' } }],
    yumer: ['mustafa', { hat: 'kalpakWhite', c: { vest: '#e8e2d2', vestD: '#b4ac9a', vestL: '#ffffff', shirt: '#5a6a8a', shirtD: '#3e4a66', sleeve: '#5a6a8a' } }],
    tyufekchi: ['mustafa', { hat: 'bork', beard: 'short', c: { vest: '#7a1a4a', vestD: '#520e30', vestL: '#9a2a62', tr: '#2a2a3a', trD: '#1a1a26' } }],
    selim: ['giant', { hat: 'kulah', c: { vest: '#e8e2d2', vestD: '#b4ac9a', vestL: '#ffffff', sash: '#3a5a8a', sashD: '#26406a', sashL: '#5a7aaa', tr: '#6a5a4a', trD: '#4a3e32' } }],
    komurdzhi: ['giant', { hat: 'wrap', skin: { s: '#8a6a52', S: '#6a4e3a', l: '#a8866a', b: '#7a5444' }, c: { vest: '#2a2624', vestD: '#161412', vestL: '#3e3a36', tr: '#2e2a28', trD: '#1a1816', shirt: '#8a6a52', shirtD: '#6a4e3a', sleeve: '#8a6a52' } }],
    ibish: ['giant', { hat: 'fez', c: { vest: '#8a2a22', vestD: '#5e1a14', vestL: '#aa3a2e', sash: '#d9b040', sashD: '#a07a2a', sashL: '#f2d27a' } }],
    arslan: ['giant', { hat: 'bald', c: { vest: '#3a3a44', vestD: '#24242c', vestL: '#54545e', cuff: '#2a2a30', trim: '#6a6a74', sash: '#4a1a1a', sashD: '#2e0e0e', sashL: '#6a2a2a' } }],
    hamza: ['aga', { hat: 'wrap', c: { shirt: '#4a5a3a', shirtD: '#34402a', sleeve: '#4a5a3a', vest: '#3a2a1e', vestD: '#241a12', vestL: '#5a4230', tr: '#5a4a3a', trD: '#3e3228', boot: '#3e281c', bootD: '#26180f' } }],
    osman: ['aga', { hat: 'kalpakWhite', c: { shirt: '#2a4a6a', shirtD: '#1a3048', sleeve: '#2a4a6a', vest: '#e8e2d2', vestD: '#b4ac9a', vestL: '#ffffff' } }],
    ismail: ['aga', { hat: 'fez', c: { shirt: '#6a4a8a', shirtD: '#4a3066', sleeve: '#6a4a8a', vest: '#2a2a2a', vestD: '#161616', vestL: '#3e3e3e', sash: '#c97a3a', sashD: '#93542a', sashL: '#e39a5a' } }],
    kumbaradzhi: ['gunner', { hat: 'wrap', c: { shirt: '#6a3a2a', shirtD: '#4a261a', sleeve: '#6a3a2a', apron: '#3a3a3a', apronD: '#242424' } }],
    beyzat: ['gunner', { hat: 'kalpakWhite', c: { shirt: '#2a5a4a', shirtD: '#1a3e32', sleeve: '#2a5a4a', sash: '#d9b040', sashD: '#a07a2a', sashL: '#f2d27a' } }],
    subasha: ['sultan', { hat: 'fez', c: { sleeve: '#2a5a3a', kaftan: '#2a5a3a', kaftanD: '#1a3e26', kaftanL: '#c9a24a', cape: '#4a3a22', capeD: '#2e2414' } }],
    shakir: ['sultan', { hat: 'wrap', stache: 'droop', beard: 'full', hair: '#1a1210', c: { sleeve: '#5a2a1a', kaftan: '#5a2a1a', kaftanD: '#3e1a10', kaftanL: '#d9b040', cape: '#1e2a3a', capeD: '#121a26' } }],
    branko: ['sultan', { hat: 'kalpak', stache: 'droop', beard: 'full', hair: '#1a1210', c: { sleeve: '#3a2e28', kaftan: '#3a2e28', kaftanD: '#241c18', kaftanL: '#8a8a8a', trim: '#9a9a9a', belt: '#6a1a1a', cape: '#5a5a5e', capeD: '#3a3a3e', capeTrim: '#a8a8a8' } }],
    zekir: ['sultan', { hat: 'kulah', stache: 'droop', beard: 'short', hair: '#2a1a12', c: { sleeve: '#3a3a4a', kaftan: '#3a3a4a', kaftanD: '#26262e', kaftanL: '#9aa0aa', cape: '#6a1a1a', capeD: '#4a0e0e', capeTrim: '#9aa0aa' } }],
  };
  H.ensureSprite = function (name) {
    if (H.S[name]) return H.S[name];
    const v = VAR[name];
    if (!v) return null;
    const [base, o] = v, b = SPEC[base];
    SPEC[name] = Object.assign({}, b, o, {
      c: Object.assign({}, b.c, pal(o.c || {})), skin: o.skin ? pal(o.skin) : b.skin, hair: o.hair ? C(o.hair) : b.hair,
    });
    H.S[name] = render(name, name, base);
    return H.S[name];
  };
  // кадър: спрайт, анимация, индекс, посока (1 надясно, -1 наляво)
  H.frame = (spr, anim, i, dir) => {
    const a = spr[anim] || spr.idle;
    const f = a[((i % a.length) + a.length) % a.length];
    return dir < 0 ? f.l : f.r;
  };
  H.frameObj = (spr, anim, i) => { const a = spr[anim] || spr.idle; return a[((i % a.length) + a.length) % a.length]; };
  // острието на султанския ятаган, рисувано от ръката (x, y на екрана), dir = посока
  H.drawKilij = function (ctx, x, y, mode, dir) {
    const pts0 = mode === 'fwd' ? [[2, 0], [4, 0], [6, 0], [8, 1], [10, 1], [12, 1], [14, 2], [16, 2], [18, 2], [20, 1], [22, 0], [23, -1]]
      : mode === 'down' ? [[1, 2], [1, 4], [2, 6], [2, 8], [3, 10], [3, 12], [4, 14], [5, 15]]
        : [[2, 1], [4, 2], [6, 3], [8, 4], [10, 4], [12, 5], [14, 5], [16, 5], [18, 4], [19, 3]];
    const pts = dense(pts0);
    ctx.fillStyle = '#1b1310';
    for (const [dx, dy] of pts) ctx.fillRect(x + dx * dir - 1, y + dy - 1, 3, 3);
    pts.forEach(([dx, dy], i) => {
      ctx.fillStyle = '#dfe3ea'; ctx.fillRect(x + dx * dir, y + dy, 1, 1);
      ctx.fillStyle = i > pts.length - 4 ? '#dfe3ea' : '#8a909a'; ctx.fillRect(x + dx * dir, y + dy + 1, 1, 1);
      if (i % 4 === 1) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + dx * dir, y + dy, 1, 1); }
    });
    ctx.fillStyle = '#e0b848'; ctx.fillRect(x - 1, y - 1, 3, 3);
  };
  // точки на острието без празнини между тях
  const dense = (pts) => { const out = []; pts.forEach((q, i) => { if (i) { const p = pts[i - 1]; out.push([Math.round((p[0] + q[0]) / 2), Math.round((p[1] + q[1]) / 2)]); } out.push(q); }); return out; };
  // шишане (кремъклийка) от (x0, y0) приклада до (x1, y1) дулото
  H.drawRifleLine = function (ctx, x0, y0, x1, y1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), pts = [];
    for (let i = 0; i <= n; i++) pts.push([Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)]);
    const stockEnd = Math.round(n * 0.36);
    ctx.fillStyle = '#1b1310';
    pts.forEach(([x, y], i) => { const t = i <= stockEnd ? 2 : 1; ctx.fillRect(x - 1, y - 1, 2 + t, 2 + t); });
    pts.forEach(([x, y], i) => {
      if (i <= stockEnd) { ctx.fillStyle = i < 3 ? '#5a3820' : '#7a4e2c'; ctx.fillRect(x, y, 2, 2); ctx.fillStyle = '#9a6a3e'; ctx.fillRect(x, y, 1, 1); }
      else { ctx.fillStyle = '#3a3a42'; ctx.fillRect(x, y, 1, 1); }
    });
    const at = (k) => pts[Math.min(pts.length - 1, Math.round(n * k))];
    ctx.fillStyle = '#c9a24a'; for (const k of [0.55, 0.78]) { const [x, y] = at(k); ctx.fillRect(x, y, 1, 1); }
    const [lx, ly] = at(0.4); ctx.fillStyle = '#5a5a64'; ctx.fillRect(lx - 1, ly - 2, 2, 2);
  };
  // шишането, преметнато на гърба: (ox, oy) = горният ляв ъгъл на кадъра на екрана
  H.drawRifleBack = function (ctx, ox, oy, dir) {
    const fx = (x) => (dir > 0 ? ox + x : ox + 47 - x);
    H.drawRifleLine(ctx, fx(27), oy + 45, fx(13), oy + 13);
  };
  // хайдушката сабя на Стоян, от ръката (x, y на екрана); mode: up, fwd, low
  H.drawSaber = function (ctx, x, y, mode, dir) {
    const pts = dense(mode === 'up' ? [[-1, -2], [-1, -4], [-2, -6], [-2, -8], [-3, -10], [-3, -12], [-4, -14], [-4, -16], [-3, -18]]
      : mode === 'low' ? [[2, 2], [4, 3], [6, 4], [8, 5], [10, 6], [12, 6], [14, 6], [16, 5]]
        : [[2, 0], [4, 0], [6, 0], [8, 1], [10, 1], [12, 1], [14, 1], [16, 0], [18, -1]]);
    ctx.fillStyle = '#1b1310';
    for (const [dx, dy] of pts) ctx.fillRect(x + dx * dir - 1, y + dy - 1, 3, 3);
    pts.forEach(([dx, dy], i) => {
      ctx.fillStyle = i % 4 === 1 ? '#ffffff' : '#d4dae2'; ctx.fillRect(x + dx * dir, y + dy, 1, 1);
    });
    // дръжка и предпазител
    ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 2, y - 2, 5, 5);
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(x - 1, y - 1, 3, 3);
    ctx.fillStyle = '#3a2418'; ctx.fillRect(x - (mode === 'up' ? 0 : dir), y + (mode === 'up' ? 1 : 0), 1, 1);
  };
  // портрет (главата, увеличена) за диалозите
  H.portrait = function (name) {
    H._portraits = H._portraits || {};
    if (H._portraits[name]) return H._portraits[name];
    const spr = H.S[name];
    const src = spr.idle[0].pb;
    let minY = FH, minX = FW, maxX = 0;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (src.d[y * FW + x]) { if (y < minY) minY = y; if (x < minX) minX = x; if (x > maxX) maxX = x; }
    const cv = H.canvas(28, 28), ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const cxm = Math.round((minX + maxX) / 2);
    ctx.drawImage(spr.idle[0].r, cxm - 14, minY - 1, 28, 28, 0, 0, 28, 28);
    H._portraits[name] = cv;
    return cv;
  };
  // иконата на играта: главата на Стоян (калпак и засукан мустак) на червен фон със златен кант.
  // Главата се увеличава само цяло число пъти, за да останат пикселите чисти.
  H.gameIcon = function (size) {
    const c = H.canvas(size, size), x = c.getContext('2d');
    // изрязване 28x28, центрирано по калпака и лицето (а не по цялата фигура с ножницата)
    const fr = H.S.stoyan.idle[0], src = fr.pb, head = H.canvas(28, 28);
    let top = FH, mnx = FW, mxx = 0;
    for (let yy = 0; yy < FH && top === FH; yy++) for (let xx = 0; xx < FW; xx++) if (src.d[yy * FW + xx]) { top = yy; break; }
    for (let yy = top; yy < top + 18; yy++) for (let xx = 0; xx < FW; xx++) if (src.d[yy * FW + xx]) { if (xx < mnx) mnx = xx; if (xx > mxx) mxx = xx; }
    const hx = head.getContext('2d'); hx.imageSmoothingEnabled = false;
    hx.drawImage(fr.r, Math.round((mnx + mxx) / 2) - 14, top - 1, 28, 28, 0, 0, 28, 28);
    const rr = (px, py, w, h, r) => { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); };
    const r = size * 0.2, b = Math.max(1, Math.round(size * 0.04)), big = size >= 64;
    x.fillStyle = '#4a100e'; rr(0, 0, size, size, r); x.fill();
    const g = x.createLinearGradient(0, 0, 0, size); g.addColorStop(0, '#d4473c'); g.addColorStop(1, '#8a201b');
    x.fillStyle = g; rr(b, b, size - 2 * b, size - 2 * b, Math.max(1, r - b)); x.fill();
    if (big) { x.strokeStyle = '#e0b848'; x.lineWidth = Math.max(2, Math.round(size * 0.022)); rr(b * 2.6, b * 2.6, size - 5.2 * b, size - 5.2 * b, Math.max(1, r - b * 2)); x.stroke(); }
    x.imageSmoothingEnabled = false;
    const k = Math.max(1, Math.floor((size * (big ? 0.78 : 0.95)) / 28)), hw = 28 * k;
    x.drawImage(head, Math.round((size - hw) / 2), Math.round((size - hw) / 2 + (big ? size * 0.02 : 1)), hw, hw);
    return c;
  };
})();
