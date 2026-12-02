// Хайдути - умът на противниците: когато видят Стоян, го гонят със същата физика като него
// (скачат на зидове и платформи, прескачат дупки, слизат от ръбове и през дъски, но не скачат в
// пропаст, вода или тръни), помнят го известно време, вдигат тревога към близките, отскачат от
// удара със сабя, тръгват да проверят, ако видят паднал другар, а ако не го стигнат - се връщат.
// Зарежда се след game.js.
'use strict';
(function () {
  const H = window.H, T = 16, PH = 38;
  const sfx = (n, o) => H.sfx && H.sfx(n, o);
  const P = H.Patrol.prototype, AWARE = H.AWARE;
  AWARE.dodge = 1;
  // състояния, в които се движи със собствена физика
  const FREE = { chase: 1, return: 1, dodge: 1 };
  const SOLID = 1, ONEWAY = 2, WATER = 3, THORN = 4;
  const tile = (lv, x, y) => H.tileAt(lv, x, y);
  const stand = (lv, c, r) => { const t = tile(lv, c, r); return t === SOLID || t === ONEWAY; };
  const open = (lv, c, r) => { const t = tile(lv, c, r); return t !== SOLID && t !== WATER && t !== THORN; };
  // място, където може да застане: опора отдолу и три свободни клетки над нея
  const spot = (lv, c, r) => stand(lv, c, r) && open(lv, c, r - 1) && open(lv, c, r - 2) && open(lv, c, r - 3);
  // безопасно ли е да слезе от ръба в колона c: под нея (до 10 реда) има опора, а не вода, тръни или пропаст
  const safeDrop = (lv, c, r0) => {
    for (let r = r0; r < Math.min(lv.rows, r0 + 10); r++) { const t = tile(lv, c, r); if (t === SOLID || t === ONEWAY) return true; if (t === WATER || t === THORN) return false; }
    return false;
  };

  function init(g) {
    if (g.home0 !== undefined) return;
    g.home0 = g.home; g.homeY0 = g.y; g.ranges0 = [g.r0, g.r1, g.l0, g.l1];
    g.mem = 0; g.jumpCD = 0; g.jumpHold = 0; g.stuckT = 0; g.dodgeCD = 0; g.lastSeenY = g.y + g.h; g.sawBody = new Set();
  }
  P.body = function () {
    if (!this.b) this.b = H.makeBody(this.x, this.y, this.w, this.h);
    const b = this.b;
    if (Math.abs(b.x - this.x) > 0.01 || Math.abs(b.y - this.y) > 0.01) { b.x = this.x; b.y = this.y; }
    return b;
  };
  // физическа стъпка със скоростта на противника
  P.physStep = function (G, inp, speed) {
    const b = this.body(), PP = H.PHYS, rm = PP.runMax;
    PP.runMax = speed; H.stepBody(b, inp, G.lv); PP.runMax = rm;
    this.x = b.x; this.y = b.y; this.air = !b.onGround;
    // падна във вода, тръни или извън картата
    const lv = G.lv, c0 = Math.floor((b.x + 2) / T), c1 = Math.floor((b.x + b.w - 3) / T), r = Math.floor((b.y + b.h - 2) / T);
    let bad = b.y > lv.ph;
    for (let c = c0; c <= c1 && !bad; c++) { const t = tile(lv, c, r); if (t === WATER || t === THORN) bad = true; }
    if (bad && !this.down) { this.hp = 1; this.damage(G, 9, this.cx + this.dir, 'fall'); }
    return b;
  };

  // ---------- придвижване към цел (tx = център, ty = ред на краката в пиксели) ----------
  P.navigate = function (G, inp, tx, ty) {
    const b = this.body(), lv = G.lv, foot = b.y + b.h, dx = tx - (b.x + b.w / 2), dy = ty - foot;
    const dir = Math.abs(dx) > 6 ? Math.sign(dx) : 0;
    if (dir) { inp.left = dir < 0; inp.right = dir > 0; this.dir = dir; }
    if (b.onGround) {
      const fr = Math.round(foot / T), d = dir || this.dir, ax = d > 0 ? b.x + b.w + 2 : b.x - 2, c = Math.floor(ax / T), here = Math.floor((b.x + b.w / 2) / T);
      let jump = false, drop = false, stop = false;
      if (dir && H.wallAhead(lv, ax, b.y + 2, foot - 2)) {
        // стена: ако е до 4 реда, я прескача
        for (let h = 1; h <= 4 && !jump; h++) if (spot(lv, c, fr - h)) jump = true;
        if (!jump) stop = true;
      } else if (dir && !stand(lv, c, fr)) {
        // дупка или ръб: целта е долу - слиза; иначе търси къде да се приземи отсреща
        if (dy > 20 && safeDrop(lv, c, fr)) drop = true;
        else {
          for (let k = 1; k <= 5 && !jump; k++) for (let r = fr - 2; r <= fr + 1 && !jump; r++) if (spot(lv, c + d * k, r)) jump = true;
          if (!jump) { if (safeDrop(lv, c, fr) && dy > -8) drop = true; else stop = true; }
        }
      }
      // целта е горе: качва се на платформата пред себе си (или право нагоре, ако е над него)
      if (!jump && dy < -20 && Math.abs(dx) < 110) {
        for (let k = 0; k <= 3 && !jump; k++) for (let r = fr - 1; r >= fr - 4 && !jump; r--) {
          const cc = here + d * k;
          if (spot(lv, cc, r) && open(lv, here, fr - 3) && open(lv, here, r - 2)) jump = true;
        }
        if (!jump && Math.abs(dx) < 24) jump = true;
      }
      // целта е долу под дъската: минава през нея
      if (dy > 24 && b.onOneWay && Math.abs(dx) < 56) { inp.down = true; inp.jumpPressed = true; jump = false; }
      if (stop && !drop) { inp.left = false; inp.right = false; }
      if (jump && this.jumpCD <= 0) { inp.jumpPressed = true; this.jumpHold = 14; this.jumpCD = 24; }
    }
    if (this.jumpHold > 0) { inp.jumpHeld = true; this.jumpHold--; }
    if (this.jumpCD > 0) this.jumpCD--;
    // заседнал: не напредва, макар че иска
    if ((inp.left || inp.right) && Math.abs(b.x - (this.lastNavX || 0)) < 0.15) this.stuckT++; else this.stuckT = 0;
    this.lastNavX = b.x;
  };

  // ---------- тревога: вика близките на помощ ----------
  P.raiseAlarm = function (G) {
    const p = G.player, foot = this.y + this.h;
    G.say(this, this.kind === 'guard' ? 'Стой! Насам, момчета!' : 'Хайдутин! Насам!', 90);
    for (const g of G.patrols) {
      if (g === this || g.down || AWARE[g.state] || g.state === 'stun' || g.bossAdd !== this.bossAdd) continue;
      if (Math.abs(g.cx - this.cx) > 210 || Math.abs(g.y + g.h - foot) > 96) continue;
      G.later(10 + Math.floor(Math.random() * 18), () => {
        if (g.down || AWARE[g.state] || p.dead) return;
        init(g); g.dir = H.sign(p.cx - g.cx) || g.dir; g.meter = 1; g.lastSeenX = p.cx; g.lastSeenY = p.b.y + PH; g.mem = 200;
        g.setState('alert'); g.pop('!', 60); sfx('alert'); G.say(g, 'Идвам!', 60);
      });
    }
  };

  // ---------- гонене, връщане, отскок ----------
  P.updateFree = function (G) {
    this.ft++; this.st++;
    if (this.iconT > 0) this.iconT--; else this.icon = null;
    if (this.flash > 0) this.flash--;
    if (this.gunCD > 0) this.gunCD--;
    const p = G.player, b = this.body(), sees = this.canSee(G);
    const inp = { left: false, right: false, down: false, jumpPressed: false, jumpHeld: false };
    let speed = this.k.chase * this.speedMul;
    if (this.kb) { b.vx = this.kb; b.lock = 6; this.kb = 0; }
    if (this.state === 'return' && sees && !p.dead) {
      this.meter = Math.min(1, this.meter + (Math.abs(p.cx - this.cx) < 60 ? 2.2 : 1) / 26); this.dir = H.sign(p.cx - this.cx) || this.dir; this.icon = 'q';
      if (this.meter >= 1) { this.setState('alert'); this.pop('!', 70); sfx('alert'); this.lastSeenX = p.cx; this.lastSeenY = p.b.y + PH; return; }
    } else if (this.state === 'return') this.meter = Math.max(0, this.meter - 1 / 50);
    switch (this.state) {
      case 'chase': {
        const pdx = p.cx - this.cx, pfoot = p.b.y + PH;
        if (sees) { this.seenT = 0; this.mem = 300; } else { this.seenT++; if (this.mem > 0) this.mem--; }
        // знае къде е Стоян: видял го е наскоро и е наблизо - тича право към него (и нагоре, и надолу)
        const track = !p.dead && (sees || (this.mem > 0 && Math.abs(pdx) < 320 && Math.abs(pfoot - (this.y + this.h)) < 170));
        if (track) { this.lastSeenX = p.cx; this.lastSeenY = pfoot; }
        if (b.onGround && !p.dead && Math.abs(pdx) < this.k.reach - 2 && Math.abs(p.cy - (this.y + this.h / 2)) < 26) { this.dir = H.sign(pdx) || this.dir; b.vx = 0; this.setState('attack'); this.atkHit = false; break; }
        if (b.onGround && this.gun > 0 && this.gunCD <= 0 && sees && Math.abs(pdx) > 64 && Math.abs(pdx) < 240 && Math.abs(p.cy - (this.y + this.h / 2)) < 30) { this.dir = H.sign(pdx) || this.dir; b.vx = 0; this.setState('aim'); this.pop('!', 36); sfx('cock'); break; }
        // твърде далеч от поста си: спира и оглежда
        if (Math.abs(this.x - this.home0) > 44 * T) { this.setState('search'); this.pop('q', 90); break; }
        // не се трупат един зад друг: ако друг е по-близо до Стоян от същата страна, чака зад него
        let tx = this.lastSeenX;
        for (const g of G.patrols) if (g !== this && !g.down && g.state !== 'flee' && Math.abs(g.y - this.y) < 8 && H.sign(p.cx - g.cx) === H.sign(pdx) && Math.abs(p.cx - g.cx) < Math.abs(pdx) && Math.abs(g.cx - this.cx) < 22) tx = this.cx;
        this.navigate(G, inp, tx, this.lastSeenY);
        if (!track && ((Math.abs(this.cx - this.lastSeenX) < 10 && Math.abs(this.y + this.h - this.lastSeenY) < 24) || this.stuckT > 90 || this.seenT > 400)) { this.setState('search'); this.pop('q', 90); }
        break;
      }
      case 'return': {
        speed = this.k.walk * this.speedMul * 1.3;
        this.navigate(G, inp, this.home0 + this.w / 2, this.homeY0 + this.h);
        const home = Math.abs(this.x - this.home0) < 3 && Math.abs(this.y - this.homeY0) < 3 && b.onGround;
        if (home) { [this.r0, this.r1, this.l0, this.l1] = this.ranges0; this.home = this.home0; this.setState('patrol'); }
        else if (b.onGround && (this.st > 900 || this.stuckT > 200)) {
          // не може да се върне: пази тук, на мястото, където е
          const c = Math.floor(this.cx / T), r = Math.round((this.y + this.h) / T);
          let a = c, z = c;
          while (a > c - 4 && stand(G.lv, a - 1, r) && open(G.lv, a - 1, r - 1) && open(G.lv, a - 1, r - 2)) a--;
          while (z < c + 4 && stand(G.lv, z + 1, r) && open(G.lv, z + 1, r - 1) && open(G.lv, z + 1, r - 2)) z++;
          this.r0 = a * T; this.r1 = (z + 1) * T - this.w; this.l0 = this.r0; this.l1 = this.r1; this.home = this.x;
          this.setState('patrol');
        }
        break;
      }
      case 'dodge':
        // отскок назад от сабята
        if (this.st > 16 && b.onGround) { this.setState('chase'); this.seenT = 0; }
        break;
    }
    if (FREE[this.state] || this.air) this.physStep(G, inp, speed);
    // анимация
    let a = 'idle';
    if (this.state === 'attack') a = 'attack';
    else if (this.state === 'aim') a = 'aim';
    else if (this.air || this.state === 'dodge') a = 'alert';
    else if (Math.abs(b.vx) > 0.1) a = this.state === 'chase' ? 'run' : 'walk';
    if (Math.abs(b.vx) > 0.1) this.walkT += Math.abs(b.vx);
    if (a !== this.anim) { this.anim = a; this.ft = 0; }
  };

  const update0 = P.update;
  P.update = function (G) {
    init(this);
    const prev = this.state, p = G.player;
    if (this.state === 'down') {
      // повален във въздуха: пада до земята
      if (this.air) { const b = this.body(); b.vx = 0; this.physStep(G, {}, 0); }
      return update0.call(this, G);
    }
    if (G.frozen) return update0.call(this, G);
    if (FREE[this.state]) this.updateFree(G);
    else {
      update0.call(this, G);
      // ударен или замахва във въздуха: пада, а не виси
      if (this.air && !FREE[this.state]) this.physStep(G, {}, 0);
    }
    if (this.down) return;
    if (!AWARE[prev] && prev !== 'stun' && this.state === 'alert') {
      this.lastSeenY = p.b.y + PH; this.mem = 300;
      if (!this.alarmed) { this.alarmed = true; this.raiseAlarm(G); }
    }
    if (this.state === 'return' && prev !== 'return') this.alarmed = false;
    if (this.dodgeCD > 0) this.dodgeCD--;
    // отскок: Стоян тъкмо замахва със сабята към него
    const recovering = this.state === 'attack' && this.st > (this.quick ? 12 : this.k.wind) + 6;
    if ((this.state === 'chase' || this.state === 'alert' || recovering) && !this.air && p.punchT === 17 && this.dodgeCD <= 0 && H.sign(this.cx - p.cx) === p.dir && Math.abs(this.cx - p.cx) < 52 && Math.abs(p.cy - (this.y + this.h / 2)) < 26) {
      this.dodgeCD = 140;
      if (Math.random() < (this.kind === 'guard' ? 0.15 : this.e.calm ? 0.2 : 0.28)) {
        const b = this.body(); b.vx = H.sign(this.cx - p.cx) * 3.2; b.vy = -2.2; b.lock = 10; b.onGround = false; this.air = true;
        this.quick = false; this.setState('dodge'); sfx('jump');
      }
    }
    // видял паднал другар: тръгва да провери
    if ((this.state === 'patrol' || this.state === 'turn' || this.state === 'sentryTurn') && G.frame % 10 === 0) {
      for (const g of G.patrols) {
        if (g === this || !g.down || g.state !== 'down' || g.st > 150 || this.sawBody.has(g)) continue;
        const dx = g.cx - this.cx;
        if (dx * this.dir < 0 || Math.abs(dx) > this.k.range || Math.abs(g.y - this.y) > 40) continue;
        if (!H.lineOfSight(G.lv, this.cx, this.y + 9, g.cx, g.y + g.h - 6)) continue;
        this.sawBody.add(g);
        if (this.hear(G, g.cx)) { G.say(this, 'Какво?! Някой е повалил нашия!', 110); this.pop('!', 60); }
        break;
      }
    }
  };

  // при връщане до огнище противниците застават по постовете си (и на своята височина)
  const respawn0 = H.Game.prototype.respawn;
  H.Game.prototype.respawn = function (full) {
    respawn0.call(this, full);
    for (const g of this.patrols) {
      if (g.down || g.home0 === undefined) continue;
      g.x = g.home0; g.y = g.homeY0; g.home = g.home0; [g.r0, g.r1, g.l0, g.l1] = g.ranges0;
      g.b = null; g.air = false; g.mem = 0; g.alarmed = false; g.jumpHold = 0; g.stuckT = 0; g.sawBody = new Set();
    }
  };
})();
