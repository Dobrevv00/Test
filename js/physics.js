// Хайдути - физика на движението и сблъсъци с решетката (без DOM, ползва се и от тестовете)
'use strict';
(function () {
  const H = (typeof window !== 'undefined' ? window : globalThis).H || ((typeof window !== 'undefined' ? window : globalThis).H = {});
  const T = 16;
  H.approach = H.approach || ((v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t)));
  H.sign = H.sign || ((v) => (v > 0 ? 1 : v < 0 ? -1 : 0));
  H.clamp = H.clamp || ((v, a, b) => (v < a ? a : v > b ? b : v));
  // видове клетки
  H.TL = { EMPTY: 0, SOLID: 1, ONEWAY: 2, WATER: 3, THORN: 4, SECRET: 5 };
  const SOLID = 1, ONEWAY = 2;

  // Настройки на скока: кратко натискане ~2 плочки, задържане ~4,4 плочки
  H.PHYS = {
    runMax: 2.25, accG: 0.36, decG: 0.55, accA: 0.26, decA: 0.1,
    jumpV: 6.3, gHold: 0.27, g: 0.62, cut: 2.2, maxFall: 7.5,
    coyote: 6, buffer: 7,
  };

  H.makeBody = (x, y, w, h) => ({ x, y, w, h, vx: 0, vy: 0, onGround: false, onOneWay: false, coy: 0, jbuf: 0, jumping: false, dropT: 0, lock: 0, hitWall: 0, bonk: false, landed: false, jumped: false });

  // lv: { cols, rows, g: Uint8Array }
  H.tileAt = (lv, tx, ty) => {
    if (tx < 0 || tx >= lv.cols) return SOLID; // стени по краищата
    if (ty < 0 || ty >= lv.rows) return 0;
    return lv.g[ty * lv.cols + tx];
  };

  function moveX(b, lv) {
    b.hitWall = 0;
    b.x += b.vx;
    const y0 = Math.floor(b.y / T), y1 = Math.floor((b.y + b.h - 0.01) / T);
    if (b.vx > 0) {
      const tx = Math.floor((b.x + b.w - 0.01) / T);
      for (let ty = y0; ty <= y1; ty++) if (H.tileAt(lv, tx, ty) === SOLID) { b.x = tx * T - b.w; b.vx = 0; b.hitWall = 1; break; }
    } else if (b.vx < 0) {
      const tx = Math.floor(b.x / T);
      for (let ty = y0; ty <= y1; ty++) if (H.tileAt(lv, tx, ty) === SOLID) { b.x = (tx + 1) * T; b.vx = 0; b.hitWall = -1; break; }
    }
  }
  function moveY(b, lv) {
    const prevBottom = b.y + b.h;
    const wasGround = b.onGround;
    b.y += b.vy;
    b.onGround = false; b.onOneWay = false; b.bonk = false; b.landed = false; b.onIce = false; b.onSnow = false; b.mover = null;
    const x0 = Math.floor(b.x / T), x1 = Math.floor((b.x + b.w - 0.01) / T);
    if (b.vy >= 0) {
      const bottom = b.y + b.h, ty = Math.floor(bottom / T);
      let land = 0;
      for (let tx = x0; tx <= x1; tx++) {
        const t = H.tileAt(lv, tx, ty);
        if (t === SOLID) { land = 1; const v = lv.ice && tx >= 0 && tx < lv.cols ? lv.ice[ty * lv.cols + tx] : 0; if (v === 1) b.onIce = true; else { b.onIce = false; b.onSnow = v === 2; break; } continue; }
        if (t === ONEWAY && b.dropT <= 0 && prevBottom <= ty * T + 0.5) land = 2;
      }
      // движещи се платформи (еднопосочни): lv.movers = [{x, y, w, dy}] в пиксели, y = горният ръб
      let mv = null;
      if (lv.movers && b.dropT <= 0) for (const m of lv.movers) {
        if (b.x + b.w <= m.x + 1 || b.x >= m.x + m.w - 1) continue;
        if (prevBottom <= m.y + 2 + Math.abs(m.dy || 0) && bottom >= m.y && (!mv || m.y < mv.y)) mv = m;
      }
      if (mv && (!land || mv.y < ty * T)) {
        b.y = mv.y - b.h;
        if (!wasGround) b.landed = b.vy;
        b.vy = 0; b.onGround = true; b.onOneWay = true; b.onIce = false; b.mover = mv;
      } else if (land) {
        b.y = ty * T - b.h;
        if (!wasGround) b.landed = b.vy;
        b.vy = 0; b.onGround = true; b.onOneWay = land === 2;
      }
    } else {
      const ty = Math.floor(b.y / T);
      for (let tx = x0; tx <= x1; tx++)
        if (H.tileAt(lv, tx, ty) === SOLID) { b.y = (ty + 1) * T; b.vy = 0; b.bonk = true; b.jumping = false; break; }
    }
  }
  // дали тялото може да стои на това място без да се застъпва с плътна клетка
  H.bodyFree = (b, lv) => {
    const x0 = Math.floor(b.x / T), x1 = Math.floor((b.x + b.w - 0.01) / T), y0 = Math.floor(b.y / T), y1 = Math.floor((b.y + b.h - 0.01) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (H.tileAt(lv, tx, ty) === SOLID) return false;
    return true;
  };

  // една стъпка (1/60 s). inp: {left,right,down,jumpPressed,jumpHeld}
  H.stepBody = function (b, inp, lv) {
    const P = H.PHYS;
    b.jumped = false;
    let dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (b.lock > 0) { b.lock--; dir = 0; }
    let acc;
    if (b.onGround && b.onIce) acc = dir ? (H.sign(b.vx) === -dir ? 0.1 : 0.12) : 0.025; // хлъзгав лед
    else if (b.onGround) acc = dir ? (H.sign(b.vx) === -dir ? P.decG + P.accG : P.accG) : P.decG;
    else acc = dir ? P.accA : P.decA;
    // вятър (b.wind): измества желаната скорост; по-силен във въздуха
    const rm = b.onGround && b.onSnow ? P.runMax * 0.6 : P.runMax; // дълбокият сняг забавя
    if (b.lock <= 0) b.vx = H.approach(b.vx, dir * rm + (b.wind || 0) * 5, b.wind ? Math.max(acc, Math.abs(b.wind) * 0.5) : acc);
    else b.vx = H.approach(b.vx, 0, 0.08);

    if (inp.jumpPressed) b.jbuf = P.buffer; else if (b.jbuf > 0) b.jbuf--;
    if (b.onGround) b.coy = P.coyote; else if (b.coy > 0) b.coy--;
    if (b.dropT > 0) b.dropT--;
    if (b.jbuf > 0 && b.coy > 0 && b.lock <= 0) {
      if (inp.down && b.onOneWay) {
        b.dropT = 12; b.jbuf = 0; b.coy = 0; b.onGround = false;
      } else {
        b.vy = -P.jumpV; b.jbuf = 0; b.coy = 0; b.jumping = true; b.onGround = false; b.jumped = true;
      }
    }
    let g = P.g;
    if (b.jumped) b.jumpT = 0; else b.jumpT = (b.jumpT || 0) + 1;
    if (b.jumping && b.vy < 0) {
      // поне 4 кадъра като задържан, за да не е скокът твърде нисък при много кратко натискане
      if (inp.jumpHeld || b.jumpT < 4) g = P.gHold;
      else if (b.vy < -P.cut) b.vy = -P.cut;
    }
    b.vy = Math.min(b.vy + g, P.maxFall);
    if (b.vy >= 0) b.jumping = false;
    moveX(b, lv);
    moveY(b, lv);
    if (b.x < 0) { b.x = 0; b.vx = 0; }
    if (b.x + b.w > lv.cols * T) { b.x = lv.cols * T - b.w; b.vx = 0; }
  };

  // движение на противник: само хоризонтално, не пада от ръбове
  H.groundAhead = (lv, x, footY, dir) => {
    const tx = Math.floor(x / T), ty = Math.floor((footY + 1) / T);
    const t = H.tileAt(lv, tx, ty);
    return t === SOLID || t === ONEWAY;
  };
  H.wallAhead = (lv, x, top, bottom) => {
    const tx = Math.floor(x / T);
    for (let ty = Math.floor(top / T); ty <= Math.floor((bottom - 0.01) / T); ty++) if (H.tileAt(lv, tx, ty) === SOLID) return true;
    return false;
  };
  // линия на видимост между две точки (стъпка 4px)
  H.lineOfSight = (lv, x0, y0, x1, y1) => {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 4);
    for (let i = 1; i < n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (H.tileAt(lv, Math.floor(x / T), Math.floor(y / T)) === SOLID) return false;
    }
    return true;
  };
})();
