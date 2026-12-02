// Хайдути - игровата сесия: ниво, герой, патрули, предмети, камера, рисуване на света и HUD
'use strict';
(function () {
  const H = window.H, T = 16, PW = 12, PH = 38;
  H.MAXHP = 5; // сърца на Стоян
  H.MAXSTONES = 6; // най-много камъни в торбата
  H.MAXAMMO = 10; // най-много патрони за шишането
  H.START_LIVES = 2; // животи в началото на играта
  H.COINS_PER_LIFE = 50; // жълтици за бонус живот
  const sfx = (n, o) => H.sfx && H.sfx(n, o);
  const CX = (b) => b.x + b.w / 2;

  // ================= НИВО =================
  class Level {
    constructor(index) {
      const data = H.makeLevelData(index);
      Object.assign(this, data);
      this.index = index;
      this.g = H.compileGrid(data);
      this.pw = this.cols * T; this.ph = this.rows * T;
      this.waterRuns = [];
      for (let y = 0; y < this.rows; y++) {
        let x = 0;
        while (x < this.cols) {
          if (this.m[y * this.cols + x] === '~' && (y === 0 || this.m[(y - 1) * this.cols + x] !== '~')) {
            let e = x; while (e + 1 < this.cols && this.m[y * this.cols + e + 1] === '~') e++;
            this.waterRuns.push({ x0: x, x1: e, y }); x = e + 1;
          } else x++;
        }
      }
      const art = H.buildLevelArt(this);
      this.back = art.back; this.front = art.front;
      this.ice = H.compileIce(data);
      this.secretList = art.secrets.map((s) => Object.assign(s, { alpha: 1, found: false }));
      this.maxCamX = Math.max(0, this.pw - H.VW); this.maxCamY = Math.max(0, this.ph - H.VH);
      this.layers = H.buildParallax(this.theme, this.maxCamX, this.maxCamY);
    }
    tile(tx, ty) { return H.tileAt(this, tx, ty); }
    setTile(tx, ty, v) { if (tx >= 0 && ty >= 0 && tx < this.cols && ty < this.rows) this.g[ty * this.cols + tx] = v; }
  }
  H.Level = Level;

  // ================= ГЕРОЙ =================
  class Player {
    constructor(x, y) {
      this.b = H.makeBody(x, y, PW, PH);
      this.dir = 1; this.anim = 'idle'; this.ft = 0; this.hp = H.MAXHP; this.inv = 0;
      this.whistleCD = 0; this.whistleT = 0; this.actT = 0; this.hurtT = 0; this.dead = false; this.deadT = 0; this.runT = 0;
      this.stones = 0; this.punchT = 0; this.punchCD = 0; this.punchHits = null; this.throwT = 0; this.throwCD = 0; this.thrown = true; this.noStoneT = 0;
      // шишане: намира се във второто ниво и остава
      this.hasRifle = false; this.ammo = 0; this.shootT = 0; this.reloadT = 0; this.fired = true; this.noAmmoT = 0;
    }
    get cx() { return this.b.x + PW / 2; }
    get cy() { return this.b.y + PH / 2; }
    update(G) {
      const I = H.Input, b = this.b, ctrl = G.canControl();
      if (this.dead) { this.deadT++; b.vx = 0; H.stepBody(b, {}, G.lv); this.anim = 'hurt'; return; }
      const inp = ctrl ? { left: I.down('left'), right: I.down('right'), down: I.down('down'), jumpPressed: I.hit('jump'), jumpHeld: I.down('jump') } : {};
      if (G.forceWalk) { inp.right = G.forceWalk > 0; inp.left = G.forceWalk < 0; }
      const wasGround = b.onGround, prevX = b.x;
      H.stepBody(b, inp, G.lv);
      G.blockPlayer(this, prevX);
      if (b.jumped) { sfx('jump'); G.dust(this.cx, b.y + PH, 4); }
      if (b.landed && b.landed > 4) { sfx('land', { v: Math.min(1, b.landed / 7) }); G.dust(this.cx, b.y + PH, b.landed > 6 ? 7 : 4); }
      if (inp.left && !inp.right) this.dir = -1; else if (inp.right && !inp.left) this.dir = 1;
      if (ctrl && I.hit('whistle')) G.whistle();
      if (ctrl && I.hit('interact')) G.interact();
      // сабя и камъни
      if (ctrl && I.hit('attack') && this.punchCD <= 0 && this.throwT <= 0) { this.punchT = 18; this.punchCD = 24; this.punchHits = new Set(); sfx('saberSwing'); }
      if (ctrl && I.hit('throw') && this.throwCD <= 0 && this.punchT <= 0) {
        if (this.stones > 0) { this.throwT = 18; this.throwCD = 22; this.thrown = false; }
        else if (this.noStoneT <= 0) { G.say(this, 'Нямам камъни.', 70); sfx('deny'); this.noStoneT = 90; }
      }
      if (this.punchT > 0) { const k = 18 - this.punchT; if (k >= 5 && k <= 10) G.punchHit(this); }
      if (this.throwT > 0 && !this.thrown && 18 - this.throwT >= 6) { this.thrown = true; this.stones--; G.throwStone(this); }
      // изстрел с шишането: прицелване 9 кадъра, изстрел, после пълнене
      if (ctrl && I.hit('shoot') && this.shootT <= 0 && this.punchT <= 0 && this.throwT <= 0) {
        if (!this.hasRifle) { if (this.noAmmoT <= 0) { G.say(this, 'Нямам пушка.', 60); this.noAmmoT = 90; } }
        else if (this.reloadT > 0) { sfx('deny'); if (this.noAmmoT <= 0) { G.say(this, 'Още пълня...', 50); this.noAmmoT = 60; } }
        else if (this.ammo <= 0) { sfx('dryfire'); if (this.noAmmoT <= 0) { G.say(this, 'Нямам патрони!', 70); this.noAmmoT = 90; } }
        else { this.shootT = 26; this.fired = false; if (b.onGround) b.lock = 16; sfx('cock'); }
      }
      if (this.shootT > 0 && !this.fired && 26 - this.shootT >= 9) { this.fired = true; this.ammo--; this.reloadT = 80; G.fireRifle(this); }
      // опасности
      const x0 = Math.floor((b.x + 2) / T), x1 = Math.floor((b.x + PW - 3) / T);
      const yW = Math.floor((b.y + PH - 6) / T), y0 = Math.floor((b.y + 6) / T), y1 = Math.floor((b.y + PH - 1) / T);
      let water = false, thorn = false;
      for (let tx = x0; tx <= x1; tx++) {
        if (G.lv.tile(tx, yW) === 3) water = true;
        for (let ty = y0; ty <= y1; ty++) if (G.lv.tile(tx, ty) === 4 && (b.y + PH) > ty * T + 7) thorn = true;
      }
      if (water) { G.splash(this.cx, Math.floor((b.y + PH) / T) * T); return G.playerFell('река'); }
      if (b.y > G.lv.ph + 20) return G.playerFell('пропаст');
      if (thorn) G.hurtPlayer(this.cx - this.dir * 10, 'трънаците');
      // таймери
      if (this.inv > 0) this.inv--;
      if (this.whistleCD > 0) this.whistleCD--;
      if (this.whistleT > 0) this.whistleT--;
      if (this.actT > 0) this.actT--;
      if (this.hurtT > 0) this.hurtT--;
      if (this.punchT > 0) this.punchT--;
      if (this.punchCD > 0) this.punchCD--;
      if (this.throwT > 0) this.throwT--;
      if (this.throwCD > 0) this.throwCD--;
      if (this.noStoneT > 0) this.noStoneT--;
      if (this.shootT > 0) this.shootT--;
      if (this.noAmmoT > 0) this.noAmmoT--;
      if (this.reloadT > 0 && --this.reloadT === 0 && this.ammo > 0) sfx('reload');
      // анимация
      this.ft++;
      let a = 'idle';
      if (this.climbAnim) a = this.climbAnim;
      else if (this.hurtT > 0) a = 'hurt';
      else if (this.shootT > 0) a = 'shoot';
      else if (this.punchT > 0) a = 'saber';
      else if (this.throwT > 0) a = 'throw';
      else if (!b.onGround) a = b.vy < 0 ? 'jump' : 'fall';
      else if (this.whistleT > 0) a = 'whistle';
      else if (this.actT > 0) a = 'interact';
      else if (Math.abs(b.vx) > 0.3) a = 'run';
      else if (G.cheer) a = 'cheer';
      if (a !== this.anim) { this.anim = a; this.ft = 0; }
      if (a === 'run') { this.runT += Math.abs(b.vx) / H.PHYS.runMax; if (this.runT > 2 && wasGround && Math.floor(this.runT / 4) % 2 === 0 && this.ft % 16 === 0) sfx('step'); }
    }
    frameIndex() {
      if (this.anim === 'shoot') { const k = 26 - this.shootT; return k >= 9 && k < 15 ? 1 : 0; }
      if (this.anim === 'saber') { const k = 18 - this.punchT; return k < 5 ? 0 : k < 12 ? 1 : 2; }
      if (this.anim === 'throw') return 18 - this.throwT < 6 ? 0 : 1;
      if (this.anim === 'climb') return Math.floor((this.climbY || 0) / 7) % 4;
      if (this.anim === 'run') return Math.floor(this.runT / 4.2);
      if (this.anim === 'idle') return Math.floor(this.ft / 22);
      return Math.floor(this.ft / 10);
    }
    draw(ctx, cam) {
      if (this.inv > 0 && !this.dead && Math.floor(this.inv / 4) % 2 === 0) return;
      const fo = H.frameObj(H.S.stoyan, this.anim, this.frameIndex());
      const ox = Math.round(this.b.x + PW / 2 - (this.dir > 0 ? 23 : 24) - cam.x), oy = Math.round(this.b.y + PH - 60 - cam.y);
      // шишането на гърба (зад тялото)
      if (this.hasRifle && this.anim !== 'shoot') H.drawRifleBack(ctx, ox, oy, this.dir);
      ctx.drawImage(this.dir > 0 ? fo.r : fo.l, ox, oy);
      if (fo.hand && fo.hand.mode === 'rifle') {
        const hx = this.dir > 0 ? ox + fo.hand.x : ox + 47 - fo.hand.x, hy = oy + fo.hand.y;
        H.drawRifleLine(ctx, hx - this.dir * 12, hy + 2, hx + this.dir * 16, hy - 1);
      } else if (fo.hand) {
        const hx = this.dir > 0 ? ox + fo.hand.x : ox + 47 - fo.hand.x, hy = oy + fo.hand.y, k = 18 - this.punchT;
        // следа от посичането: светъл полумесец пред Стоян
        if (this.anim === 'saber' && k >= 5 && k <= 9) {
          const cx = hx - this.dir * 8, a0 = -1.25, a1 = 0.95, fade = 1 - (k - 5) / 5;
          for (let a = a0; a <= a1; a += 0.05) {
            const r = 20, px = Math.round(cx + this.dir * Math.cos(a) * r), py = Math.round(hy + Math.sin(a) * r);
            ctx.globalAlpha = fade * (0.35 + 0.65 * (a - a0) / (a1 - a0));
            ctx.fillStyle = '#ffffff'; ctx.fillRect(px, py, 1, 2);
            ctx.fillStyle = '#bfe0ff'; ctx.fillRect(px - this.dir, py, 1, 2);
          }
          ctx.globalAlpha = 1;
        }
        H.drawSaber(ctx, hx, hy, fo.hand.mode, this.dir);
      }
    }
  }

  // ================= ПАТРУЛ =================
  // hp = сърца; reach = докъде стига ударът му от центъра; wind = замах преди удара (кадри)
  const PK = {
    bashi: { walk: 0.72, chase: 2.0, range: 150, spr: 'bashi', name: 'башибозук', hp: 4, reach: 34, wind: 18, rec: 26 },
    guard: { walk: 0.58, chase: 1.8, range: 172, spr: 'guard', name: 'страж', hp: 5, reach: 46, wind: 22, rec: 28 },
  };
  const AWARE = (H.AWARE = { alert: 1, chase: 1, attack: 1, hurt: 1, gloat: 1, search: 1, flee: 1, aim: 1 });
  const AIM_T = 36; // прицелване на противник с пушка, преди да стреля
  class Patrol {
    constructor(e, G) {
      this.e = e; this.kind = e.kind || 'bashi'; this.k = PK[this.kind];
      this.w = 14; this.h = 40;
      this.x = e.x * T + 1; this.y = e.y * T - this.h; this.home = this.x;
      this.dir = e.dir || -1; this.dir0 = this.dir;
      const r = e.range || [e.x - 6, e.x + 6], l = e.leash || r;
      this.r0 = r[0] * T; this.r1 = (r[1] + 1) * T - this.w;
      this.l0 = Math.min(l[0], r[0]) * T; this.l1 = (Math.max(l[1], r[1]) + 1) * T - this.w;
      this.sentry = !!e.sentry; this.state = 'patrol'; this.st = e.st0 || 0; this.meter = 0; this.ft = 0; this.anim = 'idle';
      this.speedMul = e.speedMul || 1; this.icon = null; this.iconT = 0; this.seenT = 0; this.lastSeenX = 0; this.target = 0; this.walkT = 0;
      this.turnT = 0; this.say = null;
      this.maxHp = e.hp || this.k.hp; this.hp = this.maxHp; this.flash = 0; this.kb = 0; this.down = false; this.dead = false; this.atkHit = false;
      // пушка с ограничени патрони (само при gun > 0)
      this.gunMax = e.gun || 0; this.gun = this.gunMax; this.gunCD = 0;
    }
    get cx() { return this.x + this.w / 2; }
    setState(s) { this.state = s; this.st = 0; }
    pop(icon, t) { this.icon = icon; this.iconT = t || 60; }
    // удар по противника: в гръб (когато не подозира) удря двойно
    damage(G, n, fromX, src) {
      if (this.down) return;
      const sneak = !AWARE[this.state];
      const away = this.cx < fromX ? -1 : 1;
      // стражът с копието отбива всеки втори удар на сабята отпред
      if (this.kind === 'guard' && src === 'blade' && !sneak && this.state !== 'attack' && (this.blockN = (this.blockN || 0) + 1) % 2 === 0) {
        sfx('block'); G.sparkle(this.cx - away * 6, this.y + 16, 5, '#e8e8f0'); G.say(this, 'Блок!', 50);
        this.dir = -away; this.quick = true; this.setState('attack'); this.atkHit = false;
        return 'block';
      }
      if (sneak) n *= 2;
      this.hp = Math.max(0, this.hp - n); this.flash = 14;
      this.kb = away * 1.8;
      G.stars(this.cx - away * 4, this.y + 10, sneak ? 8 : 5);
      // сабя и куршум: противникът извиква и от него хвърчи кръв
      const wound = src === 'blade' || src === 'bullet', voice = this.kind === 'guard' ? 140 : 165;
      if (wound) G.bleed(this.cx + away * 2, this.y + 16, away, src === 'bullet' || sneak ? 20 : 13);
      if (sneak) G.say(this, 'Ох! Изотзад!', 80);
      if (this.hp <= 0) {
        this.down = true; this.icon = null; this.setState('down'); this.kb = away * 2;
        sfx('enemyDown'); if (wound) sfx('cry', { p: voice, long: true }); G.defeated++;
        if (G.onKill) G.onKill(this);
        // поваленият противник изпуска жълтици
        G.dropCoins(this.cx, this.y + this.h - 8, this.kind === 'guard' ? 3 : 2);
        G.say(this, this.kind === 'guard' ? 'Аман...' : 'Пощада!', 90);
        return;
      }
      if (wound) sfx('cry', { p: voice }); else sfx('enemyHurt');
      // спокойният противник, ударен по време на замаха, довършва удара (не може да се удря безразборно)
      if (this.e.calm && this.state === 'attack' && this.st < (this.quick ? 12 : this.k.wind)) { this.kb = 0; return; }
      this.setState('hurt'); this.dir = -away; this.lastSeenX = fromX; this.meter = 1; this.pop('!', 40);
    }
    // изтласкване назад, без да пада от ръбове
    push(G, dx) {
      const d = H.sign(dx), nx = this.x + dx, lead = d > 0 ? nx + this.w : nx;
      if (H.wallAhead(G.lv, lead, this.y + 2, this.y + this.h)) return false;
      if (!H.groundAhead(G.lv, d > 0 ? nx + this.w - 2 : nx + 2, this.y + this.h, d)) return false;
      this.x = nx; return true;
    }
    // ход към x; връща false, ако е блокиран
    step(G, tx, sp) {
      const d = H.sign(tx - this.x);
      if (!d) return false;
      this.dir = d;
      const nx = this.x + d * Math.min(sp, Math.abs(tx - this.x));
      const lead = d > 0 ? nx + this.w : nx;
      if (H.wallAhead(G.lv, lead, this.y + 2, this.y + this.h)) return false;
      if (!H.groundAhead(G.lv, d > 0 ? nx + this.w - 2 : nx + 2, this.y + this.h, d)) return false;
      if (nx < this.l0 - 0.01 || nx > this.l1 + 0.01) return false;
      this.x = nx; this.walkT += sp;
      return true;
    }
    canSee(G) {
      const p = G.player;
      if (p.dead || G.state !== 'play') return false;
      const ex = this.cx, ey = this.y + 9, px = p.cx;
      const dx = px - ex;
      if (dx * this.dir < -6) return false;
      let range = this.k.range;
      if (this.state === 'look') range = 72;
      if (this.state === 'chase' || this.state === 'search') range += 40;
      if (Math.abs(dx) > range) return false;
      // по височина вижда малко нагоре и надолу; когато гони, следи и по-високо и по-ниско
      const dy = p.cy - (this.y + this.h / 2);
      if (Math.abs(dy) > (this.state === 'chase' || this.state === 'search' ? 72 : 40)) return false;
      return H.lineOfSight(G.lv, ex, ey, px, p.b.y + 12) || H.lineOfSight(G.lv, ex, ey, px, p.cy + 8);
    }
    hear(G, sx) {
      if (this.down || AWARE[this.state] || this.state === 'stun') return false;
      this.target = H.clamp(sx - this.w / 2, this.l0, this.l1);
      this.setState('hear'); this.pop('ear', 50); this.dir = H.sign(sx - this.cx) || this.dir;
      sfx('hear');
      return true;
    }
    update(G) {
      this.ft++; this.st++;
      if (this.iconT > 0) this.iconT--; else this.icon = null;
      if (this.flash > 0) this.flash--;
      if (this.kb) { if (!this.push(G, this.kb)) this.kb = 0; this.kb *= 0.78; if (Math.abs(this.kb) < 0.2) this.kb = 0; }
      if (this.gunCD > 0) this.gunCD--;
      if (this.state === 'down') { this.anim = 'hurt'; if (this.st > 170) this.dead = true; return; }
      if (G.frozen) { this.anim = 'idle'; return; }
      const p = G.player, sees = this.state !== 'stun' && this.canSee(G);
      const sp = this.k.walk * this.speedMul, csp = this.k.chase * this.speedMul;
      const pdx = p.cx - this.cx, pdy = p.cy - (this.y + this.h / 2);
      // подозрение
      if (sees && !AWARE[this.state]) {
        const near = Math.abs(p.cx - this.cx) < 60 ? 2.2 : 1;
        this.meter = Math.min(1, this.meter + near / 26);
        this.dir = H.sign(p.cx - this.cx) || this.dir;
        if (this.meter >= 1) { this.setState('alert'); this.pop('!', 70); sfx('alert'); G.say(this, this.kind === 'guard' ? 'Стой!' : 'Хайдутин!'); this.lastSeenX = p.cx; }
      } else if (!AWARE[this.state]) this.meter = Math.max(0, this.meter - 1 / 50);
      if (this.meter > 0.08 && !AWARE[this.state] && !this.icon) this.icon = 'q';
      if (this.meter <= 0.05 && this.icon === 'q') this.icon = null;
      const suspicious = this.meter > 0.1 && sees && !AWARE[this.state];
      let moving = false;
      switch (this.state) {
        case 'patrol': {
          if (suspicious) break;
          if (this.sentry) {
            if (this.st > 240) { this.dir = -this.dir; this.setState('sentryTurn'); }
            break;
          }
          const tx = this.dir > 0 ? this.r1 : this.r0;
          moving = this.step(G, tx, sp);
          if (!moving || Math.abs(this.x - tx) < 0.5) this.setState('turn');
          break;
        }
        case 'sentryTurn':
          if (this.st > 110) { this.dir = this.dir0; this.setState('patrol'); }
          break;
        case 'turn':
          if (this.st === 40) this.dir = -this.dir;
          if (this.st > 70) this.setState('patrol');
          break;
        case 'alert':
          if (this.st > 26) { this.setState('chase'); this.seenT = 0; }
          break;
        case 'chase': {
          if (sees || (Math.abs(pdx) < 60 && Math.abs(pdy) < 30 && !p.dead)) { this.lastSeenX = p.cx; this.seenT = 0; } else this.seenT++;
          // достатъчно близо - замахва
          if (!p.dead && Math.abs(pdx) < this.k.reach - 2 && Math.abs(pdy) < 26) { this.dir = H.sign(pdx) || this.dir; this.setState('attack'); this.atkHit = false; break; }
          // по-далеч, но на прицел - стреля, докато има патрони
          if (this.gun > 0 && this.gunCD <= 0 && sees && Math.abs(pdx) > 64 && Math.abs(pdx) < 240 && Math.abs(pdy) < 30) { this.dir = H.sign(pdx) || this.dir; this.setState('aim'); this.pop('!', AIM_T); sfx('cock'); break; }
          moving = this.step(G, this.lastSeenX - this.w / 2, csp);
          if (this.seenT > 80 || (!moving && !sees && this.st > 30)) { this.setState('search'); this.pop('q', 90); }
          break;
        }
        case 'aim':
          if (this.st >= AIM_T) {
            G.enemyFire(this);
            this.gun--; this.gunCD = 150; this.setState('chase'); this.seenT = 0;
            if (this.gun === 0) G.say(this, 'Свършиха ми патроните!', 100);
          }
          break;
        case 'hurt':
          // кратко залитане, после бърз ответен удар, ако Стоян е наблизо (спокойният залита по-дълго и не бърза)
          if (this.st > (this.e.calm ? 14 : 10)) {
            this.lastSeenX = p.cx; this.seenT = 0;
            if (!this.e.calm && !p.dead && Math.abs(pdx) < this.k.reach + 14 && Math.abs(pdy) < 26) { this.dir = H.sign(pdx) || this.dir; this.quick = true; this.setState('attack'); this.atkHit = false; }
            else this.setState('chase');
          }
          break;
        case 'attack': {
          const W = this.quick ? 12 : this.k.wind;
          if (this.quick && this.st < W && Math.abs(pdx) > 18) this.push(G, this.dir * 1.1);
          if (this.st === W) sfx(this.kind === 'guard' ? 'thrust' : 'slash');
          // ударът стига от центъра напред до reach
          if (this.st >= W && this.st <= W + 6 && !this.atkHit && !p.dead && p.inv <= 0) {
            const a = this.dir > 0 ? this.cx : this.cx - this.k.reach, bx = this.dir > 0 ? this.cx + this.k.reach : this.cx;
            const b = p.b;
            if (b.x + PW > a && b.x < bx && b.y + PH > this.y + 6 && b.y < this.y + 34) {
              this.atkHit = true;
              G.hurtPlayer(this.cx, this.k.name);
              G.say(this, this.kind === 'guard' ? 'Предай се!' : 'Ха!', 70);
            }
          }
          if (this.st > W + this.k.rec) { this.setState('chase'); this.seenT = 0; this.quick = false; }
          break;
        }
        case 'search':
          if (this.st % 45 === 0) this.dir = -this.dir;
          if (this.st > 120) { this.setState('return'); this.meter = 0; }
          break;
        case 'gloat':
          if (this.st > 70) this.setState('return');
          break;
        case 'hear':
          if (this.st > 26) this.setState('investigate');
          break;
        case 'investigate':
          moving = this.step(G, this.target, sp * 1.6);
          if (!moving || Math.abs(this.x - this.target) < 1) { this.setState('look'); this.pop('q', 200); this.lookDir = this.dir; }
          break;
        case 'look':
          // гледа най-вече към мястото, откъдето е дошъл звукът
          if (this.st < 90) this.dir = this.lookDir;
          else this.dir = Math.floor((this.st - 90) / 55) % 2 ? this.lookDir : -this.lookDir;
          if (this.st > 230) { this.setState('return'); G.say(this, 'Хм... нищо.'); }
          break;
        case 'return': {
          const tx = this.sentry ? this.home : H.clamp(this.x, this.r0, this.r1);
          if (Math.abs(this.x - tx) < 1 || (!this.sentry && this.x >= this.r0 && this.x <= this.r1)) { this.setState('patrol'); if (this.sentry) this.dir = this.dir0; break; }
          moving = this.step(G, tx, sp);
          if (!moving) this.setState('patrol');
          break;
        }
        case 'stun':
          if (this.st % 50 === 0) this.dir = -this.dir;
          break;
        case 'flee':
          // бяга от бойното поле и изчезва
          moving = this.step(G, this.fleeX, csp * 1.2);
          if (!moving || this.st > 240) this.dead = true;
          break;
      }
      if (this.state === 'flee') { this.anim = 'run'; return; }
      // ако Стоян се блъсне в нищо неподозиращ патрул, той веднага го забелязва
      if (this.state !== 'stun' && !AWARE[this.state] && !p.dead) {
        const b = p.b;
        if (b.x < this.x + this.w + 1 && b.x + PW > this.x - 1 && b.y + 4 < this.y + this.h && b.y + PH > this.y + 12) {
          this.dir = H.sign(pdx) || this.dir; this.meter = 1; this.lastSeenX = p.cx;
          this.setState('alert'); this.pop('!', 70); sfx('alert'); G.say(this, this.kind === 'guard' ? 'Стой!' : 'Хайдутин!');
        }
      }
      // анимация
      let a = 'idle';
      if (this.state === 'attack') a = 'attack';
      else if (this.state === 'hurt') a = 'hurt';
      else if (this.state === 'aim') a = 'aim';
      else if (this.state === 'alert') a = 'alert';
      else if (this.state === 'chase' && moving) a = 'run';
      else if (moving) a = 'walk';
      else if (this.state === 'look' || this.state === 'search' || this.state === 'hear' || this.state === 'stun' || suspicious) a = 'look';
      if (a !== this.anim) { this.anim = a; this.ft = 0; }
    }
    draw(ctx, cam) {
      if (this.state === 'down') {
        // повален: лежи на земята, после изчезва
        const img = H.frame(H.S[this.k.spr], 'hurt', 0, this.dir), fade = H.clamp((170 - this.st) / 40, 0, 1);
        ctx.save(); ctx.globalAlpha = fade;
        ctx.translate(Math.round(this.cx - cam.x), Math.round(this.y + this.h - cam.y));
        ctx.rotate(this.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
        ctx.drawImage(img, this.dir > 0 ? -13 : -35, -35);
        ctx.restore();
        if (this.st < 130) for (let i = 0; i < 3; i++) { const a = this.st * 0.12 + (i * Math.PI * 2) / 3, s = H.ICON.star; ctx.drawImage(s.c, Math.round(this.cx - cam.x + Math.cos(a) * 9 - s.w / 2 - this.dir * 14), Math.round(this.y + this.h - 18 - cam.y + Math.sin(a) * 3)); }
        return;
      }
      if (this.flash > 0 && this.flash % 4 < 2) return;
      let fi = this.anim === 'walk' || this.anim === 'run' ? Math.floor(this.walkT / (this.anim === 'run' ? 9 : 4.5)) : Math.floor(this.ft / 24);
      const W = this.quick ? 12 : this.k.wind;
      if (this.anim === 'attack') fi = this.st < W ? 0 : 1;
      const hop = this.state === 'alert' && this.st < 10 ? -Math.round(Math.sin((this.st / 10) * Math.PI) * 4) : 0;
      const shake = this.state === 'attack' && this.st < W && this.st > W - 8 ? (this.st & 1) : 0;
      const fo = H.frameObj(H.S[this.k.spr], this.anim, fi);
      const ox = Math.round(this.cx - (this.dir > 0 ? 23 : 24) - cam.x + shake), oy = Math.round(this.y + this.h - 60 - cam.y + hop);
      // пушката на гърба или в ръцете
      if (this.gunMax && this.anim !== 'aim') H.drawRifleBack(ctx, ox, oy, this.dir);
      ctx.drawImage(this.dir > 0 ? fo.r : fo.l, ox, oy);
      if (this.anim === 'aim' && fo.hand) {
        const hx = this.dir > 0 ? ox + fo.hand.x : ox + 47 - fo.hand.x, hy = oy + fo.hand.y;
        H.drawRifleLine(ctx, hx - this.dir * 12, hy + 2, hx + this.dir * 16, hy - 1);
        // пунктир на прицела в последните кадри
        if (this.st > AIM_T - 18 && this.st % 4 < 2) { ctx.fillStyle = 'rgba(255,90,60,0.55)'; for (let i = 20; i < 90; i += 6) ctx.fillRect(hx + this.dir * i, hy - 1, 2, 1); }
      }
    }
    // сърцата над главата
    drawHearts(ctx, cam) {
      if (this.down) return;
      const f = H.ICON.miniHeart, e = H.ICON.miniHeartEmpty, gap = f.w - 1, w = this.maxHp * gap + 1;
      const x0 = Math.round(this.cx - w / 2 - cam.x), y = Math.round(this.y - 19 - cam.y);
      for (let i = 0; i < this.maxHp; i++) ctx.drawImage(i < this.hp ? f.c : e.c, x0 + i * gap, y);
    }
    drawIcon(ctx, cam, time) {
      if (!this.icon || this.down) return;
      const I = H.ICON, icon = this.icon === '!' ? I.emark : this.icon === 'ear' ? I.ear : I.qmark;
      const bob = Math.round(Math.sin(time * 6) * 1);
      const x = Math.round(this.cx - icon.w / 2 - cam.x), y = Math.round(this.y - 34 - cam.y + bob);
      ctx.drawImage(icon.c, x, y);
      if (this.icon === 'q' && this.meter > 0.05) {
        // ивица на подозрението
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(x - 1, y + icon.h + 1, icon.w + 2, 3);
        ctx.fillStyle = this.meter > 0.6 ? '#e8522a' : '#f2c94a'; ctx.fillRect(x, y + icon.h + 2, Math.round(icon.w * this.meter), 1);
      }
    }
    // конус на погледа (едва видим)
    drawCone(ctx, cam) {
      if (this.state === 'stun') return;
      const ex = Math.round(this.cx - cam.x), ey = Math.round(this.y + 9 - cam.y);
      const range = this.state === 'look' ? 72 : this.k.range;
      ctx.fillStyle = this.state === 'chase' || this.state === 'alert' ? 'rgba(255,80,40,0.10)' : 'rgba(255,240,180,0.07)';
      for (let i = 4; i < range; i += 2) { const hh = Math.round(3 + i * 0.14); ctx.fillRect(ex + this.dir * i, ey - hh + 6, 2, hh * 2); }
    }
  }
  H.Patrol = Patrol;


  // ================= ИГРАТА =================
  class Game {
    constructor(index, carry) {
      this.index = index;
      this.lv = new Level(index);
      const lv = this.lv;
      this.carry = carry || {};
      this.particles = []; this.speech = []; this.toasts = []; this.ents = []; this.patrols = [];
      this.time = 0; this.frame = 0; this.shake = 0; this.flags = {};
      this.secretsFound = 0; this.freed = 0; this.coinsGot = 0;
      this.state = 'intro'; this.stateT = 0; this.dialog = null; this.frozen = false; this.cheer = false;
      this.hintsShown = new Set(); this.arena = null; this.timers = []; this.shots = []; this.defeated = 0; this.eshots = []; this.waves = []; this.blasts = []; this.forceWalk = 0; this.camPan = null;
      const st = lv.ents.find((e) => e.type === 'start');
      this.player = new Player(st.x * T + 2, st.y * T - PH);
      this.checkpoint = { x: this.player.b.x, y: this.player.b.y };
      this.cam = { x: 0, y: 0 };
      for (const e of lv.ents) this.spawn(e);
      this.initMech();
      this.initStory();
      // патрони на случайни места: всяко минаване избира други от проверените позиции
      if (lv.ammoSpots) {
        const pool = lv.ammoSpots.slice();
        for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
        for (const [x, y] of pool.slice(0, lv.ammoCount || 5)) this.spawn({ type: 'ammo', x, y });
      }
      // шишането остава у Стоян след второто ниво
      if (lv.index > H.RIFLE_LEVEL || (H.progress && H.progress.rifle && lv.index >= H.RIFLE_LEVEL && !lv.ents.some((e) => e.type === 'rifle'))) { this.player.hasRifle = true; this.player.ammo = 4; }
      this.coinsTotal = this.ents.filter((e) => e.type === 'coin').length;
      this.cellsTotal = this.ents.filter((e) => e.type === 'cell').length;
      this.secretsTotal = lv.secretList.filter((s) => s.name).length;
      this.snapCamera();
      this.introT = 0;
    }
    spawn(e) {
      const lv = this.lv;
      const o = Object.assign({}, e);
      switch (e.type) {
        case 'patrol': { const p = new Patrol(e, this); this.patrols.push(p); return p; }
        case 'heart': o.taken = false; o.px = e.x * T + 8; o.py = e.y * T - (e.float ? 10 : 2); o.ph = Math.random() * 6; break;
        case 'coin': o.taken = false; o.px = e.px !== undefined ? e.px : e.x * T + 8; o.py = e.py !== undefined ? e.py : e.y * T - (e.float ? 10 : 1); o.ph = e.drop ? Math.random() * 6 : (e.x || 0) * 0.7; break;
        case 'stone': case 'stones': case 'ammo': case 'rifle': o.taken = false; o.px = e.x * T + 8; o.py = e.y * T; o.back = 0; break;
        case 'hearth': o.lit = false; o.burning = lv.theme === 'camp'; o.px = e.x * T + 8; o.py = e.y * T; break;
        case 'door': o.open = false; o.anim = 0; for (const [x, y] of H.doorCells(e)) lv.setTile(x, y, 1); break;
        case 'gate': o.raise = e.open ? 1 : 0; o.target = o.raise; o.cleared = !!e.open; if (!e.open) for (const [x, y] of H.doorCells(e)) lv.setTile(x, y, 1); break;
        case 'monk': o.ft = 0; o.said = false; o.px = e.x * T + 8; o.py = e.y * T; o.dir = e.dir || 1; break;
        case 'icicle': o.ox = e.x * T + 8; o.oy = e.y * T; o.px = o.ox; o.py = o.oy; o.st = 'hang'; o.t = 0; o.vy = 0; break;
        case 'bell': o.px = e.x * T + 8; o.py = e.y * T; o.cd = 0; o.swing = 0; break;
        case 'boss': this.boss = H.makeBoss(e, this); return null;
        case 'lever': o.on = false; o.anim = 0; o.px = e.x * T + 8; o.py = e.y * T; break;
        case 'cell': o.open = false; o.anim = 0; o.px = e.x * T + 15; o.py = e.y * T; o.ft = 0; o.out = 0; break;
        case 'npc': case 'rada': o.ft = Math.floor(Math.random() * 40); o.said = false; o.px = e.x * T + 8; o.py = e.y * T; o.dir = e.dir || 1; break;
        case 'sultan': o.px = e.x * T + 8; o.py = e.y * T; o.anim = 'idle'; o.ft = 0; o.dir = -1; this.sultan = o; break;
        case 'exit': o.px = e.x * T; break;
        case 'key': o.taken = false; o.px = e.x * T + 8; o.py = e.y * T - 2; o.ph = 0; break;
        case 'mover': case 'tide': case 'wind': case 'avalanche': case 'bridge': case 'rockfall': case 'stream': return this.spawnMech(o);
      }
      this.ents.push(o);
      return o;
    }
    canControl() { return this.state === 'play' && !this.dialog && !this.player.dead && !this.cutscene && !this.forceWalk; }
    // ---------- събития ----------
    toast(text, t) { this.toasts.push({ text, t: t || 260, age: 0 }); }
    later(frames, fn) { this.timers.push({ t: frames, fn }); }
    say(who, text, t) {
      this.speech = this.speech.filter((s) => s.who !== who);
      this.speech.push({ who, text, t: t || 120 });
    }
    dust(x, y, n) { for (let i = 0; i < n; i++) this.particles.push({ x: x + (Math.random() - 0.5) * 8, y: y - 1, vx: (Math.random() - 0.5) * 1.2, vy: -Math.random() * 0.6, life: 20 + Math.random() * 12, max: 32, type: 'dust' }); }
    sparkle(x, y, n, col) { for (let i = 0; i < n; i++) this.particles.push({ x, y, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 2.2 - 0.4, life: 26 + Math.random() * 14, max: 40, type: 'spark', g: 0.08, col: col || '#f2cf5a' }); }
    shatter(e) {
      e.st = 'gone'; e.t = 0; sfx('shatter');
      for (let i = 0; i < 10; i++) this.particles.push({ x: e.px, y: e.py + 10, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2.5, life: 30, max: 30, type: 'spark', g: 0.15, col: '#cfeaff' });
    }
    bleed(x, y, dir, n) {
      for (let i = 0; i < n; i++) {
        const sp = 0.5 + Math.random() * 2.6;
        const r = Math.random(), s = r < 0.3 ? 3 : r < 0.75 ? 2 : 1;
        this.particles.push({ x: x + (Math.random() - 0.5) * 4, y: y + (Math.random() - 0.5) * 8, vx: dir * sp + (Math.random() - 0.5) * 0.9, vy: -Math.random() * 2.8 - 0.3, life: 70 + Math.random() * 30, max: 100, type: 'blood', g: 0.17, s });
      }
    }
    bloodLand(q) {
      const tx = Math.floor(q.x / T), ty = Math.floor(q.y / T), t = this.lv.tile(tx, ty);
      if (t === 3) { q.life = 0; return; }
      const falling = q.vy > 0;
      if (t === 1 || (t === 2 && falling && q.y - q.vy <= ty * T + 1)) {
        if (falling && this.lv.tile(tx, ty - 1) !== 1) q.y = ty * T;
        q.stuck = true; q.vx = 0; q.vy = 0; q.g = 0; q.life = q.max = 150 + Math.random() * 90;
      }
    }
    stars(x, y, n) { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; this.particles.push({ x, y, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.2 - 0.6, life: 22, max: 22, type: 'spark', g: 0.05, col: '#ffe08a' }); } }
    // ---------- жълтици и животи ----------
    // жълтиците, изпуснати от повален противник или бос, подскачат и падат на земята
    dropCoins(x, y, n) {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (n > 1 ? (i / (n - 1) - 0.5) * 1.6 : 0);
        this.spawn({ type: 'coin', px: x, py: y, x: 0, y: 0, drop: true, vx: Math.cos(a) * 1.6 + (Math.random() - 0.5) * 0.4, vy: Math.sin(a) * 3.6 - Math.random() });
      }
      sfx('ammo');
    }
    // 50 жълтици дават бонус живот; броят се пази между нивата (H.progress)
    addCoins(n, x, y) {
      const P = H.progress;
      P.coins = (P.coins || 0) + n; this.coinsGot += n;
      sfx('coin'); if (x !== undefined) this.sparkle(x, y, 4, '#ffe08a');
      while (P.coins >= H.COINS_PER_LIFE) {
        P.coins -= H.COINS_PER_LIFE; P.lives = (P.lives || 0) + 1;
        sfx('heart'); this.sparkle(this.player.cx, this.player.b.y + 6, 14, '#ffe08a');
        this.toast(H.COINS_PER_LIFE + ' жълтици - бонус живот! Животи: ' + P.lives, 240);
        this.say(this.player, 'Ха! Още един живот!', 90);
      }
      H.store.set('progress', P);
    }
    // противниците са плътни: Стоян не може да мине през тях, освен отгоре
    blockPlayer(p, prevX) {
      const b = p.b;
      const list = this.boss && !this.boss.down ? this.patrols.concat([this.boss]) : this.patrols;
      for (const g of list) {
        if (g.down || g.state === 'stun') continue;
        if (b.x + PW <= g.x + 2 || b.x >= g.x + g.w - 2) continue;
        if (b.y + PH <= g.y + 12 || b.y >= g.y + g.h) continue;
        const fromLeft = prevX + PW / 2 < g.cx;
        const nx = fromLeft ? g.x + 2 - PW : g.x + g.w - 2;
        const ox = b.x; b.x = nx;
        if (!H.bodyFree(b, this.lv)) { b.x = prevX; if (!H.bodyFree(b, this.lv)) b.x = ox; }
        b.vx = 0;
      }
    }
    // активните кадри на сабята
    punchHit(p) {
      const reach = 36, a = p.dir > 0 ? p.cx + 4 : p.cx - reach, b = p.dir > 0 ? p.cx + reach : p.cx - 4;
      const list = this.boss && !this.boss.down ? this.patrols.concat([this.boss]) : this.patrols;
      for (const g of list) {
        if (g.down || p.punchHits.has(g)) continue;
        if (g.x < b && g.x + g.w > a && g.y < p.b.y + 30 && g.y + g.h > p.b.y + 4) {
          p.punchHits.add(g);
          if (g.damage(this, 1, p.cx, 'blade') !== 'block') { sfx('saberHit'); this.shake = 4; this.sparkle(g.cx - p.dir * 4, p.b.y + 16, 4, '#ffffff'); }
        }
      }
    }
    // изстрел на Стоян: куршумът тръгва от дулото, гърмежът вдига стражите наоколо
    fireRifle(p) {
      const fo = H.frameObj(H.S.stoyan, 'shoot', 1), h = fo.hand || { x: 37, y: 31 };
      const hx = p.dir > 0 ? p.b.x + PW / 2 - 23 + h.x : p.b.x + PW / 2 - 24 + 47 - h.x, hy = p.b.y + PH - 60 + h.y;
      const mx = hx + p.dir * 17, my = hy - 1;
      // куршумът тръгва от тялото, за да удря и от упор; пламъкът е на дулото
      this.shots.push({ x: p.cx + p.dir * 4, y: my, vx: p.dir * 9, vy: 0, life: 58, bullet: true });
      this.muzzle(mx, my, p.dir);
      sfx('gunshot'); this.shake = 5;
      if (p.b.onGround) p.b.vx -= p.dir * 1.4;
      this.gunNoise(p.cx, null);
    }
    enemyFire(g) {
      const fo = H.frameObj(H.S[g.k.spr], 'aim', 0), h = fo.hand || { x: 37, y: 31 };
      const hx = g.dir > 0 ? g.cx - 23 + h.x : g.cx - 24 + 47 - h.x, hy = g.y + g.h - 60 + h.y;
      const mx = hx + g.dir * 17, my = hy - 1;
      this.eshots.push({ x: g.cx + g.dir * 4, y: my, vx: g.dir * 7, vy: 0, life: 74, bullet: true });
      this.muzzle(mx, my, g.dir);
      sfx('egunshot'); this.shake = 3;
      this.gunNoise(g.cx, g);
    }
    muzzle(x, y, dir) {
      this.particles.push({ x: x + dir * 2, y, life: 5, max: 5, type: 'flash', dir });
      for (let i = 0; i < 5; i++) this.particles.push({ x: x + dir * (2 + i * 2), y: y + (Math.random() - 0.5) * 3, vx: dir * (0.3 + Math.random() * 0.4), vy: -0.2 - Math.random() * 0.2, life: 50, max: 50, type: 'smoke' });
    }
    // гърмежът се чува: стражите, които не са нащрек, идват да проверят
    gunNoise(x, from) {
      for (const g of this.patrols) {
        if (g === from || g.down || AWARE[g.state] || g.state === 'stun') continue;
        if (Math.abs(g.cx - x) < 320) g.hear(this, x);
      }
    }
    throwStone(p) {
      this.shots.push({ x: p.cx + p.dir * 8, y: p.b.y + 12, vx: p.dir * 5.2 + p.b.vx * 0.3, vy: -1.4, life: 150, rot: 0 });
      sfx('throw');
    }
    updateShots() {
      for (const s of this.shots) {
        if (!s.bullet) { s.vy = Math.min(s.vy + 0.12, 7); s.rot += s.vx * 0.2; }
        s.x += s.vx; s.y += s.vy; s.life--;
        const t = this.lv.tile(Math.floor(s.x / T), Math.floor(s.y / T));
        if (t === 1) { s.life = 0; this.dust(s.x, s.y, 5); this.sparkle(s.x, s.y, 3, s.bullet ? '#ffe08a' : '#b4aea2'); sfx('clack'); continue; }
        if (t === 3) { s.life = 0; this.splash(s.x, s.y); continue; }
        const targets = this.boss && !this.boss.down ? this.patrols.concat([this.boss]) : this.patrols;
        for (const g of targets) {
          if (g.down) continue;
          if (s.x > g.x - 2 && s.x < g.x + g.w + 2 && s.y > g.y - 6 && s.y < g.y + g.h) {
            s.life = 0;
            if (s.bullet) { g.damage(this, 2, s.x - s.vx * 4, 'bullet'); sfx('saberHit'); this.sparkle(s.x, s.y, 5, '#ffe08a'); }
            else { g.damage(this, 1, s.x - s.vx * 4, 'stone'); sfx('punch'); }
            this.shake = 3;
            break;
          }
        }
        if (s.x < 0 || s.x > this.lv.pw || s.y > this.lv.ph) s.life = 0;
      }
      this.shots = this.shots.filter((s) => s.life > 0);
    }
    splash(x, y) { for (let i = 0; i < 14; i++) this.particles.push({ x: x + (Math.random() - 0.5) * 10, y, vx: (Math.random() - 0.5) * 2.5, vy: -Math.random() * 3 - 1, life: 30, max: 30, type: 'drop', g: 0.2 }); sfx('splash'); }
    hurtPlayer(fromX, what) {
      const p = this.player;
      if (p.inv > 0 || p.dead || this.state !== 'play') return;
      p.hp--; p.inv = 72; p.hurtT = 20; this.shake = 8; p.punchT = 0; p.throwT = 0; if (!p.fired) { p.shootT = 0; p.fired = true; }
      const d = p.cx < fromX ? -1 : 1;
      p.b.vx = d * 3.2; p.b.vy = -3.6; p.b.lock = 18; p.b.onGround = false; p.b.jumping = false;
      sfx('cry', { p: 200, thud: true, long: p.hp <= 0 });
      this.bleed(p.cx + d * 2, p.b.y + 14, d, p.hp <= 0 ? 22 : 13);
      this.sparkle(p.cx, p.b.y + 10, 6, '#e84a3a');
      if (p.hp <= 0) this.killPlayer(what);
    }
    playerFell(where) {
      const p = this.player;
      if (p.dead) return;
      p.hp--; this.shake = 6; sfx('hurt');
      if (p.hp <= 0) { this.killPlayer(where); return; }
      this.toast(where === 'река' ? 'Падна в реката! Връщаш се при огнището' : 'Падна! Връщаш се при огнището', 180);
      this.respawn(false);
    }
    killPlayer(why) {
      const p = this.player;
      p.dead = true; p.deadT = 0; p.hp = 0;
      sfx('lose'); H.musicDuck && H.musicDuck(true);
      this.deathWhy = why;
      this.later(78, () => { if (H.app.game === this && p.dead) H.app.gameOver(this); });
    }
    respawn(full) {
      const p = this.player;
      p.b.x = this.checkpoint.x; p.b.y = this.checkpoint.y; p.b.vx = 0; p.b.vy = 0; p.b.lock = 0;
      p.dead = false; p.inv = 90; p.hurtT = 0; p.whistleCD = 0;
      if (full) p.hp = H.MAXHP;
      this.speech = []; this.shots = []; p.punchT = 0; p.throwT = 0; p.shootT = 0; p.fired = true; p.reloadT = 0;
      // патрулите се връщат по местата си (поваленият остава повален)
      this.patrols = this.patrols.filter((g) => !g.bossAdd);
      for (const g of this.patrols) { if (g.down) continue; g.x = g.home; g.dir = g.dir0; g.setState('patrol'); g.meter = 0; g.icon = null; g.hp = g.maxHp; g.kb = 0; g.flash = 0; }
      if (this.arena && this.arena.phase > 0 && !this.arena.done && !this.bossFight) this.resetArenaGuards();
      // в битката с боса: той се връща в началото на текущата си фаза
      this.eshots = []; this.waves = []; this.blasts = [];
      if (this.bossFight && !this.bossFight.done && this.boss && this.boss.state !== 'wait') this.boss.reset(this);
      this.snapCamera();
      H.musicDuck && H.musicDuck(false);
    }
    whistle() {
      const p = this.player;
      if (p.whistleCD > 0) { sfx('deny'); return; }
      p.whistleCD = 300; p.whistleT = 34;
      sfx('whistle');
      for (let i = 0; i < 4; i++) this.later(i * 5, () => this.particles.push({ x: p.cx + p.dir * 6, y: p.b.y + 4, vx: p.dir * 0.4 + (Math.random() - 0.5) * 0.6, vy: -0.7 - Math.random() * 0.4, life: 60, max: 60, type: 'note' }));
      this.particles.push({ x: p.cx, y: p.b.y + 10, life: 40, max: 40, type: 'ring' });
      let best = null, bd = 340;
      for (const g of this.patrols) {
        if (AWARE[g.state] || g.state === 'stun' || g.down || g.dead) continue;
        const d = Math.hypot(g.cx - p.cx, (g.y + g.h / 2) - p.cy);
        if (d < bd) { bd = d; best = g; }
      }
      if (best) best.hear(this, p.cx);
      if (!this.flags.whistled) { this.flags.whistled = true; }
    }
    interact() {
      const p = this.player, px = p.cx, py = p.b.y + PH;
      let best = null, bd = 30;
      for (const e of this.ents) {
        let d = 99;
        if (e.type === 'door' && !e.open) { const ex = e.x * T + 8; if (py > (e.y - e.h) * T && p.b.y < e.y * T) d = Math.abs(ex - px) - 6; }
        else if (e.type === 'lever') { if (Math.abs(py - e.py) < 20) d = Math.abs(e.px - px); }
        else if (e.type === 'cell' && !e.open) { if (Math.abs(py - e.py) < 20) d = Math.abs(e.px - px); }
        else if ((e.type === 'rada' || e.type === 'npc' || e.type === 'monk') && Math.abs(py - e.py) < 30) d = Math.abs(e.px - px) + 4;
        else if (e.type === 'bell' && Math.abs(py - e.py) < 44) d = Math.abs(e.px - px);
        if (d < bd) { bd = d; best = e; }
      }
      if (!best) return;
      p.actT = 16;
      if (best.type === 'door') this.openDoor(best);
      else if (best.type === 'lever') this.pullLever(best);
      else if (best.type === 'cell') { if (best.lock) { this.say(this.player, 'Заключено. Лостът е някъде в галерията.', 110); sfx('deny'); } else this.openCell(best); }
      else if (best.type === 'rada') this.talkRada(best);
      else if (best.type === 'monk') this.talkMonk(best);
      else if (best.type === 'bell') this.ringBell(best);
      else if (best.type === 'npc' && best.say) this.say(best, best.say, 150);
    }
    openDoor(d) {
      if (d.need === 'comrades' && this.freed < this.cellsTotal) {
        this.say(this.player, 'Не тръгвам без момчетата!', 140); sfx('deny');
        this.toast('Освободи всички от четата (' + this.freed + '/' + this.cellsTotal + ')', 200);
        return;
      }
      if (d.need === 'key' && !this.flags.key) {
        this.say(this.player, 'Заключено. Трябва ми ключ.', 120); sfx('deny');
        return;
      }
      d.open = true; sfx('door');
      for (const [x, y] of H.doorCells(d)) this.lv.setTile(x, y, 0);
    }
    pullLever(l) {
      if (l.on && !l.toggle) { sfx('deny'); return; }
      if (l.final && !(this.bossFight && this.bossFight.done)) { this.say(this.player, 'Първо султанът...', 80); sfx('deny'); return; }
      // лост, който чака друга подцел (напр. освободено резе); лост с превключване (напр. посока на площадка)
      if (l.need && !this.has(l.need)) { this.say(this.player, l.needSay || 'Не помръдва. Нещо още го държи.', 110); sfx('deny'); return; }
      if (l.toggle && l.on) { l.on = false; sfx('lever'); this.leverExtra(l); return; }
      if (l.flag) for (const f of [].concat(l.flag)) this.flags[f] = true;
      if (l.task) this.setTask(l.task);
      if (l.sub) this.queueSubs(l.sub, 'lever' + l.x + ',' + l.y);
      if (l.phase) {
        if (!this.arena || this.arena.phase !== l.phase || this.arena.busy) { this.say(this.player, 'Още не...', 80); sfx('deny'); return; }
      }
      l.on = true; sfx('lever'); this.shake = 4;
      if (l.gate) {
        const g = this.ents.find((e) => e.type === 'gate' && e.id === l.gate);
        if (g) { g.target = 1; this.panTo(g.x * T + 8, g.y * T - 40, 80); this.toast('Портата се вдига!', 160); }
      }
      if (l.phase) this.arenaLever(l.phase);
      this.leverExtra(l);
    }
    openCell(c) {
      c.open = true; c.ft = 0; sfx('door'); this.freed++;
      const lines = { comrade1: 'Стояне! Знаех си, че ще дойдеш!', comrade2: 'Свободни сме, братя!', comrade3: 'Ех, юнак... да вървим!' };
      this.say(c, lines[c.spr] || 'Благодаря!', 160);
      this.toast('Освободен: ' + (c.name || 'другар') + ' (' + this.freed + '/' + this.cellsTotal + ')', 200);
      this.sparkle(c.px, c.py - 30, 10);
      if (this.lv.toRada) this.later(110, () => { this.sparkle(c.px, c.py - 30, 12, '#f2e4a0'); this.say(this.player, 'Към Рада, в долната галерия!', 120); });
      if (this.freed === this.cellsTotal) this.later(70, () => this.toast(this.lv.toRada ? 'Четата е на свобода! Момчетата отиват при Рада' : 'Четата е на свобода! Сега към двора на крепостта', 240));
    }
    talkMonk(m) {
      const first = !this.flags.monkTalked;
      this.flags.monkTalked = true; this.flags.monkAuto = true;
      this.startDialog(first ? [
        { who: 'monk', text: 'Стояне, синко! Хората на султана превзеха манастира и търсят четата ви.' },
        { who: 'stoyan', text: 'Къде е самият султан, отче?' },
        { who: 'monk', text: 'Разположил е стана си отвъд манастира, под върха. За да стигнеш дотам, трябва да минеш през двора.' },
        { who: 'monk', text: 'Качи се до камбаната и я удари с E. Всички стражи наоколо ще хукнат към кулата - тогава мини.' },
        { who: 'monk', text: 'А под черквата има стара крипта. Влез през стената откъм двора - монасите са скрили там храна.' },
        { who: 'stoyan', text: 'Благодаря, отче. Пазете се.' },
      ] : [{ who: 'monk', text: 'Камбаната е на кулата в двора, синко. И не забравяй криптата под черквата.' }]);
    }
    ringBell(b) {
      if (b.cd > 0) { this.say(this.player, 'Камбаната още бие...', 60); sfx('deny'); return; }
      b.cd = b.arena ? 360 : 600; b.swing = 1; sfx('bell'); this.shake = 3;
      if (this.boss && this.bossFight && !this.bossFight.done && this.boss.onBell) this.boss.onBell(this);
      for (let i = 0; i < 3; i++) this.later(i * 14, () => this.particles.push({ x: b.px, y: b.py - 26, life: 50, max: 50, type: 'ring' }));
      let n = 0;
      for (const g of this.patrols) {
        if (g.down || AWARE[g.state]) continue;
        if (Math.hypot(g.cx - b.px, (g.y + g.h / 2) - b.py) < 420 && g.hear(this, b.px)) n++;
      }
      if (!this.flags.bellHint) { this.flags.bellHint = true; this.toast(n ? 'Камбаната вдигна всички стражи наоколо - мини, докато оглеждат!' : 'Камбаната бие, но наоколо няма стражи', 220); }
    }
    talkRada(r) {
      const first = !this.flags.radaTalked;
      const lines = first ? [
        { who: 'rada', text: 'Стояне! Слава богу, че дойде. Башибозуците хванаха момчетата от четата и ги откараха в крепостта в прохода.' },
        { who: 'stoyan', text: 'Тогава отивам за тях. Още тази нощ.' },
        { who: 'rada', text: 'Чуй ме първо. До чешмата, в подпорната стена, един камък е кух. Зад него е старото ни скривалище - вземи жълтиците.' },
        { who: 'rada', text: 'При изхода на селото пази патрул. Качи се нависоко и изсвири с F. Най-близкият патрул ще тръгне да провери откъде е звукът.' },
        { who: 'rada', text: 'Докато оглежда, мини зад гърба му. Сигналът се възстановява след няколко секунди. И гледай да не те види отпред!' },
        { who: 'rada', text: 'А ако се стигне до бой - Q е сабята, R хвърля камък. Събирай камъни по пътя. Удар в гръб брои двойно.' },
        { who: 'stoyan', text: 'Разбрах, Радо. Чакай ни с четата.' },
      ] : [{ who: 'rada', text: 'Скривалището е в подпорната стена до чешмата. И помни - сигнал с F, после зад гърба на патрула.' }];
      this.startDialog(lines, () => {
        if (first) { this.flags.radaTalked = true; const s = this.lv.secretList.find((q) => q.glint === 'rada'); if (s) { this.panTo(s.x * T + 8, s.y * T + 20, 110); this.toast('Рада ти показа тайното скривалище', 200); } }
      });
    }
    startDialog(lines, onEnd) { this.dialog = { lines: lines.map((l) => Object.assign({}, l, { text: H.keyText(l.text) })), i: 0, chars: 0, onEnd }; sfx('blip'); }
    panTo(x, y, t) { this.camPan = { x: x - H.VW / 2, y: y - H.VH * 0.55, t, max: t }; }
    drawBullet(ctx, s, cam) {
      const x = Math.round(s.x - cam.x), y = Math.round(s.y - cam.y), d = H.sign(s.vx);
      ctx.fillStyle = 'rgba(255,230,160,0.35)'; ctx.fillRect(x - d * 9, y, d > 0 ? 9 : -9, 1);
      ctx.fillStyle = '#fff4c0'; ctx.fillRect(x - d * 3, y, d > 0 ? 4 : -4, 1);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1);
    }
    // ---------- финалът ----------
    startArena() {
      const A = this.lv.arena;
      this.arena = { phase: 0, t: 0, busy: true, done: false };
      const hearth = this.ents.find((e) => e.type === 'hearth' && e.arena);
      if (hearth) this.lightHearth(hearth, true);
      const door = this.ents.find((e) => e.type === 'door' && e.need === 'comrades');
      if (door) { door.open = false; for (const [x, y] of H.doorCells(door)) this.lv.setTile(x, y, 1); sfx('gate'); }
      H.playMusic && H.playMusic('boss');
      this.sultan.anim = 'point';
      this.startDialog([
        { who: 'sultan', text: 'Хайдутин в моята крепост?! Как смееш!' },
        { who: 'stoyan', text: 'Четата е свободна, султане. Остава само портата.' },
        { who: 'sultan', text: 'Портата се вдига само с трите лоста в двора. Стражи! Не го пускайте до тях!' },
      ], () => { this.arena.busy = false; this.arenaPhase(1); });
    }
    arenaPhase(n) {
      const A = this.arena;
      A.phase = n; A.t = 0;
      this.spawnPhaseGuards(n, true);
      const tips = { 1: 'Дръпни първия лост в двора (E)', 2: 'Вторият лост е на лявата галерия', 3: 'Последният лост е горе вдясно' };
      this.toast(tips[n], 220);
    }
    phaseGuards(n) {
      const list = [{ kind: 'guard', x: 160, y: 26, range: [140, 165], dir: 1 }];
      if (n >= 2) list.push({ kind: 'bashi', x: 165, y: 26, range: [138, 166], dir: -1, gun: 2 });
      if (n >= 3) list.push({ kind: 'guard', x: 161, y: 22, range: [158, 164], dir: -1 });
      if (n >= 3) list.forEach((g) => { if (g.y === 26) g.speedMul = 1.2; });
      return list;
    }
    spawnPhaseGuards(n, announce) {
      this.patrols = this.patrols.filter((g) => !g.arena);
      for (const def of this.phaseGuards(n)) {
        const g = new Patrol(Object.assign({ type: 'patrol' }, def), this);
        g.arena = true; this.patrols.push(g);
        if (announce) g.pop('!', 50);
      }
    }
    resetArenaGuards() { this.spawnPhaseGuards(this.arena.phase, false); }
    arenaLever(n) {
      const A = this.arena, gate = this.ents.find((e) => e.type === 'gate' && e.id === 'escape');
      // третият лост пуска Балабан; портата се отваря чак след него
      if (n === 3 && this.lv.bossArena && !this.bossFight) { this.giantEntrance(gate); return; }
      gate.target = n / 3; this.shake = 6; sfx('gate');
      if (n < 3) {
        A.busy = true;
        const lines = { 1: 'Пуснете башибозуците!', 2: 'Глупаци! Хванете го!' };
        this.sultan.anim = 'rage'; this.sultan.ft = 0;
        this.say(this.sultan, lines[n], 150);
        this.later(72, () => { if (this.arena === A) { A.busy = false; this.sultan.anim = 'point'; this.arenaPhase(n + 1); } });
      } else {
        A.done = true; this.frozen = true;
        for (const g of this.patrols) { if (g.down) continue; g.setState('stun'); g.pop('q', 999); }
        this.sultan.anim = 'rage';
        this.say(this.sultan, 'Не-е-е! Ще ви намеря в планината!', 200);
        this.panTo(gate.x * T, gate.y * T - 40, 90);
        this.toast('Портата е отворена! Бягай навън!', 260);
        H.playMusic && H.playMusic('fortress');
        ['comrade1', 'comrade2', 'comrade3'].forEach((s, i) => this.later(54 + i * 21, () => this.ents.push({ type: 'runner', spr: s, px: 129 * T + 4, py: 26 * T, ft: 0, dir: 1, spd: 2.1 })));
      }
    }
    lightHearth(h, silent) {
      if (h.lit) { this.checkpoint = { x: h.px - PW / 2, y: h.py - PH }; return; }
      h.lit = true; this.checkpoint = { x: h.px - PW / 2, y: h.py - PH };
      this.player.hp = H.MAXHP;
      sfx('checkpoint');
      this.sparkle(h.px, h.py - 8, 12, '#ffb84a');
      if (!silent) this.toast('Огнището пламна - тук ще се връщаш', 200);
    }
    // ---------- стъпка ----------
    update() {
      this.frame++; this.time += H.DT; this.stateT++;
      for (const tm of this.timers.slice()) if (--tm.t <= 0) { this.timers.splice(this.timers.indexOf(tm), 1); tm.fn(); }
      const p = this.player, I = H.Input, lv = this.lv;
      if (this.state === 'intro') { if (this.stateT > 50) { this.state = 'play'; this.stateT = 0; } }
      if (this.dialog) this.updateDialog();
      if (!this.dialog) this.updateMechPre();
      p.update(this);
      if (!this.dialog) this.updateMechPost();
      if (!this.dialog) this.updateStory();
      if (!this.dialog) { for (const g of this.patrols) g.update(this); this.patrols = this.patrols.filter((g) => !g.dead); this.updateShots(); }
      // обекти
      for (const e of this.ents) this.updateEnt(e);
      this.ents = this.ents.filter((e) => !e.gone);
      // тайни пътеки
      for (const s of lv.secretList) {
        const inside = p.b.x + PW > s.x * T && p.b.x < (s.x + s.w) * T && p.b.y + PH > s.y * T && p.b.y < (s.y + s.h) * T;
        if (inside && !s.found) {
          s.found = true;
          for (const q of lv.secretList) if (Math.abs(q.x - s.x) < 40 && q.y === s.y) q.found = true;
          if (s.name || lv.secretList.some((q) => q.found && q.name && !q.counted)) {
            const named = s.name ? s : lv.secretList.find((q) => q.found && q.name && !q.counted);
            if (named && !named.counted) { named.counted = true; this.secretsFound++; sfx('secret'); this.toast('Тайна пътека: ' + named.name + '!', 220); }
          }
        }
        s.alpha = H.approach(s.alpha, s.found ? 0.12 : 1, 0.05);
        if (!s.found && s.glint && (s.glint === 'always' || (s.glint === 'rada' && this.flags.radaTalked)) && this.frame % 70 === 0) this.sparkle(s.x * T + 8 + (Math.random() - 0.5) * 10, s.y * T + 8 + Math.random() * s.h * 12, 3, '#fff2b0');
      }
      // подсказки
      for (const h of lv.hints) {
        if (this.hintsShown.has(h)) continue;
        const hx = h.x * T;
        if (h.near ? Math.abs(p.cx - hx) < h.near * T : p.cx >= hx) {
          this.hintsShown.add(h);
          // по-старите подсказки отстъпват място на новата
          this.toasts = this.toasts.filter((t) => !(t.hint && t.age === 0));
          for (const t of this.toasts) if (t.hint) t.t = Math.min(t.t, t.age + 20);
          this.toasts.push({ text: h.text, t: 300, age: 0, hint: true });
        }
      }
      // финал
      if (lv.arena && !this.arena && p.cx > lv.arena.trigger * T && this.freed >= 3) this.startArena();
      // битката със султана
      if (lv.bossArena && !this.bossFight && p.cx > lv.bossArena.trigger * T && !p.dead) this.startBoss();
      if (this.boss && !this.dialog) this.boss.update(this);
      if (!this.dialog) this.updateEnemyShots();
      // изход
      const ex = this.ents.find((e) => e.type === 'exit');
      if (ex && !this.done && !p.dead && this.atExit(ex)) this.finish();
      // частици
      for (const q of this.particles) {
        q.life--; q.x += q.vx || 0; q.y += q.vy || 0; if (q.g) q.vy += q.g;
        if (q.type === 'smoke') { q.vx += (Math.random() - 0.48) * 0.04; }
        else if (q.type === 'blood' && !q.stuck) this.bloodLand(q);
      }
      this.particles = this.particles.filter((q) => q.life > 0);
      if (this.particles.length > 400) this.particles.splice(0, this.particles.length - 400);
      // дим от комини и огнища
      if (this.frame % 9 === 0) {
        for (const s of lv.smoke || []) if (Math.abs(s.x - this.cam.x - H.VW / 2) < H.VW) this.particles.push({ x: s.x + Math.random() * 3, y: s.y, vx: 0.15, vy: -0.35 - Math.random() * 0.2, life: 110, max: 110, type: 'smoke' });
      }
      if (lv.theme === 'mountain') for (let i = 0; i < 2; i++) this.particles.push({ x: this.cam.x + Math.random() * (H.VW + 80), y: this.cam.y - 4, vx: -0.5 + Math.random() * 0.3, vy: 0.5 + Math.random() * 0.6, life: 420, max: 420, type: 'snow', big: Math.random() < 0.25 });
      if (lv.theme === 'forest' && this.frame % 25 === 0) this.particles.push({ x: this.cam.x + Math.random() * H.VW, y: this.cam.y - 4, vx: -0.3 + Math.random() * 0.2, vy: 0.4 + Math.random() * 0.3, life: 400, max: 400, type: 'leaf', col: Math.random() < 0.5 ? '#c9a83a' : '#8ab44a' });
      // съобщения
      for (const t of this.toasts) t.age++;
      if (this.toasts.length && this.toasts[0].age > this.toasts[0].t) this.toasts.shift();
      if (this.toasts.length > 3) this.toasts.splice(0, this.toasts.length - 3);
      for (const s of this.speech) s.t--;
      this.speech = this.speech.filter((s) => s.t > 0);
      if (this.shake > 0) this.shake--;
      this.updateCamera();
    }
    updateEnt(e) {
      const p = this.player, px = p.cx, pb = p.b;
      switch (e.type) {
        case 'stone': case 'stones': {
          if (e.taken) { if (e.refill && --e.back <= 0) e.taken = false; break; }
          if (Math.abs(px - e.px) < 12 && pb.y < e.py && pb.y + PH > e.py - 10) {
            if (p.stones >= H.MAXSTONES) { if (!e.warned) { e.warned = true; this.say(p, 'Торбата е пълна с камъни.', 80); } break; }
            p.stones = Math.min(H.MAXSTONES, p.stones + (e.type === 'stones' ? 3 : 1));
            sfx('pickStone'); this.dust(e.px, e.py, 3);
            e.taken = true; e.warned = false;
            if (e.refill) e.back = 900; else e.gone = true;
            if (!this.flags.stoneHint) { this.flags.stoneHint = true; this.toast(H.touchMode ? 'Камък! Хвърли го с бутона с камъка' : 'Камък! Хвърли го с R', 200); }
          }
          break;
        }
        case 'rifle': case 'ammo': {
          if (e.taken) { if (e.refill && --e.back <= 0) e.taken = false; break; }
          if (Math.abs(px - e.px) < 14 && pb.y < e.py && pb.y + PH > e.py - 10) {
            if (e.type === 'rifle') {
              p.hasRifle = true; p.ammo = Math.max(p.ammo, 4);
              if (H.progress) { H.progress.rifle = true; H.store.set('progress', H.progress); }
              sfx('reload'); this.sparkle(e.px, e.py - 6, 12);
              this.say(p, 'Шишането на дядо ми! Сега вече ще си поговорим.', 160);
              this.toast(H.touchMode ? 'Намери шишане! Бутонът с пушката стреля. Патроните са малко - събирай ги' : 'Намери шишане! G - изстрел. Патроните са малко - събирай ги', 320);
            } else {
              if (p.ammo >= H.MAXAMMO) { if (!e.warned) { e.warned = true; this.say(p, 'Паласките са пълни.', 70); } break; }
              p.ammo = Math.min(H.MAXAMMO, p.ammo + 2); sfx('ammo'); this.sparkle(e.px, e.py - 4, 5, '#f2e4c0');
              if (!p.hasRifle && !this.flags.ammoHint) { this.flags.ammoHint = true; this.say(p, 'Патрони... трябва ми пушка.', 90); }
            }
            e.taken = true; e.warned = false;
            if (e.refill) e.back = 900; else e.gone = true;
          }
          break;
        }
        case 'coin': {
          if (e.taken) break;
          if (e.drop) {
            // изпусната жълтица: подскача и пада до земята или дъската
            e.vy = Math.min(e.vy + 0.25, 5); e.dt = (e.dt || 0) + 1;
            const nx = e.px + e.vx;
            if (this.lv.tile(Math.floor(nx / T), Math.floor((e.py - 3) / T)) === 1) e.vx = -e.vx * 0.5; else e.px = nx;
            const ny = e.py + e.vy, t = this.lv.tile(Math.floor(e.px / T), Math.floor(ny / T));
            if (e.vy > 0 && (t === 1 || (t === 2 && Math.floor(e.py / T) < Math.floor(ny / T)))) {
              e.py = Math.floor(ny / T) * T - 1;
              if (e.vy > 1.6) { e.vy = -e.vy * 0.35; e.vx *= 0.6; } else { e.drop = false; e.vy = 0; e.vx = 0; }
            } else e.py = ny;
            if (e.py > this.lv.ph) e.gone = true;
            if (e.dt < 18) break;
          }
          if (Math.abs(px - e.px) < 10 && pb.y < e.py && pb.y + PH > e.py - 12) {
            e.taken = true; e.gone = true;
            this.addCoins(1, e.px, e.py - 5);
          }
          break;
        }
        case 'heart': {
          if (e.taken) break;
          if (Math.abs(px - e.px) < 12 && pb.y < e.py && pb.y + PH > e.py - 14) {
            if (p.hp >= H.MAXHP) { if (!e.warned) { e.warned = true; this.say(p, 'Сърцето ми е пълно.', 80); } break; }
            p.hp++; sfx('heart'); this.sparkle(e.px, e.py - 6, 10, '#ff6a5a');
            e.taken = true; e.gone = true;
          }
          break;
        }
        case 'hearth': {
          if (!e.arena && Math.abs(px - e.px) < 18 && Math.abs(pb.y + PH - e.py) < 24 && !p.dead) this.lightHearth(e);
          if ((e.lit || e.burning) && this.frame % 7 === 0) this.particles.push({ x: e.px + (Math.random() - 0.5) * 6, y: e.py - 14, vx: (Math.random() - 0.5) * 0.3, vy: -0.6 - Math.random() * 0.4, life: 40, max: 40, type: 'ember' });
          if (this.frame % 13 === 0) this.particles.push({ x: e.px + 2, y: e.py - 22, vx: 0.1, vy: -0.3, life: 90, max: 90, type: 'smoke' });
          break;
        }
        case 'door': e.anim = H.approach(e.anim, e.open ? 1 : 0, 0.07); break;
        case 'gate': {
          const before = e.raise;
          e.raise = H.approach(e.raise, e.target, e.speed || 0.012);
          if (e.raise !== before && this.frame % 6 === 0) sfx('chain');
          const open = e.raise >= 0.98 || (e.raise >= 0.6 && e.target >= 1);
          if (open && !e.cleared) { e.cleared = true; for (const [x, y] of H.doorCells(e)) this.lv.setTile(x, y, 0); }
          // спускаща се порта отново става плътна
          if (e.cleared && e.target < e.raise && e.raise < 0.5) { e.cleared = false; for (const [x, y] of H.doorCells(e)) this.lv.setTile(x, y, 1); }
          break;
        }
        case 'lever': e.anim = H.approach(e.anim, e.on ? 1 : 0, 0.15); break;
        case 'cell': {
          e.ft++;
          e.anim = H.approach(e.anim, e.open ? 1 : 0, 0.05);
          if (e.open && e.ft > 90) { e.out = Math.min(e.out + 1.6, 300); }
          break;
        }
        case 'monk': {
          e.ft++; e.dir = px < e.px ? -1 : 1;
          if (!this.flags.monkAuto && !this.dialog && Math.abs(px - e.px) < 80) this.talkMonk(e);
          break;
        }
        case 'bell': {
          if (e.cd > 0) e.cd--;
          e.swing = e.swing > 0 ? e.swing * 0.985 : 0;
          if (e.swing > 0 && this.frame % 40 === 0 && e.swing > 0.3) sfx('bell', { soft: true });
          break;
        }
        case 'icicle': {
          e.t++;
          if (e.st === 'hang') {
            if (Math.abs(px - e.ox) < 20 && pb.y > e.oy && pb.y - e.oy < 220 && !p.dead) { e.st = 'shake'; e.t = 0; sfx('crack'); }
          } else if (e.st === 'shake') {
            if (e.t > 22) { e.st = 'fall'; e.t = 0; e.vy = 0; }
          } else if (e.st === 'fall') {
            e.vy = Math.min(e.vy + 0.38, 8); e.py += e.vy;
            const tip = e.py + 14;
            // удря Стоян или противник
            if (p.inv <= 0 && !p.dead && Math.abs(px - e.px) < 9 && tip > pb.y && e.py < pb.y + PH) { this.hurtPlayer(e.px, 'висулката'); this.shatter(e); break; }
            for (const g of this.patrols) if (!g.down && Math.abs(g.cx - e.px) < 10 && tip > g.y && e.py < g.y + g.h) { g.damage(this, 2, e.px); this.shatter(e); break; }
            if (e.st === 'fall' && (this.lv.tile(Math.floor(e.px / T), Math.floor(tip / T)) === 1 || tip > this.lv.ph)) this.shatter(e);
          } else if (e.st === 'gone' && e.t > 360) { e.st = 'hang'; e.py = e.oy; e.t = 0; }
          break;
        }
        case 'npc': case 'rada': {
          e.ft++;
          if (!e.said && e.say && Math.abs(px - e.px) < 56 && Math.abs(pb.y + PH - e.py) < 60) { e.said = true; this.say(e, e.say, 150); }
          if (e.type === 'rada') {
            e.dir = px < e.px ? -1 : 1;
            if (!this.flags.radaTalked && !this.dialog && Math.abs(px - e.px) < 90 && !this.flags.radaAuto) { this.flags.radaAuto = true; this.talkRada(e); }
          }
          break;
        }
        case 'sultan': e.ft++; break;
        case 'key': this.updateKey(e); break;
        case 'runner':
          e.ft++;
          if (e.stopX && (e.dir < 0 ? e.px <= e.stopX : e.px >= e.stopX)) { e.px = e.stopX; e.cheer = true; if (e.hide) e.gone = true; if (e.faceX !== undefined) e.dir = e.faceX < e.px ? -1 : 1; }
          else { e.px += e.spd * (e.dir || 1); if (e.px > (this.lv.cols + 2) * T || e.px < -40) e.gone = true; }
          break;
      }
    }
    updateDialog() {
      const D = this.dialog, I = H.Input, line = D.lines[D.i];
      const before = Math.floor(D.chars);
      D.chars = Math.min(line.text.length, D.chars + 1.1);
      if (Math.floor(D.chars) !== before && Math.floor(D.chars) % 3 === 0) sfx('blip', { who: line.who });
      if (I.hit('confirm') || I.hit('interact') || I.hit('jump') || H.uiTap) {
        H.uiTap = false;
        if (D.chars < line.text.length) D.chars = line.text.length;
        else {
          D.i++; D.chars = 0;
          if (D.i >= D.lines.length) { const cb = D.onEnd; this.dialog = null; if (cb) cb(); }
        }
      }
    }
    finish() {
      this.done = true;
      this.cheer = true; this.forceWalk = 0;
      sfx('clear');
      this.later(78, () => H.app.levelComplete(this));
    }
    snapCamera() { this.updateCamera(true); }
    updateCamera(snap) {
      const p = this.player, lv = this.lv, c = this.cam;
      c.look = H.lerp(c.look || 0, p.dir * 46, 0.04);
      let tx = p.cx - H.VW / 2 + c.look;
      let ty = p.b.y + PH - H.VH * 0.62;
      let minX = 0, maxX = lv.maxCamX;
      if (this.arena && !this.arena.done) { minX = maxX = lv.arena.x0 * T; tx = minX; }
      if (this.bossFight && !this.bossFight.done && !lv.bossArena.free) { const A = lv.bossArena; minX = maxX = H.clamp(((A.x0 + A.x1 + 1) / 2) * T - H.VW / 2, 0, lv.maxCamX); tx = minX; }
      // свободна камера в двора: следва Стоян, но не излиза от двора
      else if (this.bossFight && !this.bossFight.done) { const A = lv.bossArena; minX = A.x0 * T - 16; maxX = Math.max(minX, (A.x1 + 1) * T - H.VW + 16); }
      if (this.camPan) { tx = this.camPan.x; ty = this.camPan.y; this.camPan.t--; if (this.camPan.t <= 0) this.camPan = null; }
      tx = H.clamp(tx, minX, maxX); ty = H.clamp(ty, 0, lv.maxCamY);
      if (snap) { c.x = tx; c.y = ty; return; }
      c.x += (tx - c.x) * (this.camPan ? 0.06 : 0.12);
      c.y += (ty - c.y) * 0.08;
      c.x = H.clamp(c.x, minX, maxX); c.y = H.clamp(c.y, 0, lv.maxCamY);
    }
    // ---------- рисуване на света (640x360) ----------
    draw(ctx) {
      const lv = this.lv, sh = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 0.6 : 0;
      const cam = { x: Math.round(this.cam.x + sh), y: Math.round(this.cam.y + sh * 0.5) };
      this.rcam = cam;
      const VW = H.VW, VH = H.VH;
      for (const L of lv.layers) {
        let sx = cam.x * L.f, sy = cam.y * L.f;
        if (L.drift) {
          sx = (sx + this.time * L.drift) % L.w;
          ctx.drawImage(L.c, Math.floor(sx), Math.floor(sy), Math.min(VW, L.w - Math.floor(sx)), VH, 0, 0, Math.min(VW, L.w - Math.floor(sx)), VH);
          if (L.w - Math.floor(sx) < VW) ctx.drawImage(L.c, 0, Math.floor(sy), VW - (L.w - Math.floor(sx)), VH, L.w - Math.floor(sx), 0, VW - (L.w - Math.floor(sx)), VH);
        } else ctx.drawImage(L.c, Math.floor(sx), Math.floor(sy), VW, VH, 0, 0, VW, VH);
        if (L.rays) this.drawRays(ctx);
      }
      ctx.drawImage(lv.back, cam.x, cam.y, VW, VH, 0, 0, VW, VH);
      H.drawWater(ctx, lv, cam, this.time);
      for (const t of lv.torches || []) if (t.x > cam.x - 20 && t.x < cam.x + VW + 20) H.drawFlame(ctx, t.x - cam.x, t.y - cam.y, 3, this.time, t.x);
      if (this.drawBackFx) this.drawBackFx(ctx, cam);
      // обекти отзад
      this.drawMech(ctx, cam, 0);
      for (const e of this.ents) this.drawEnt(ctx, cam, e, 0);
      for (const g of this.patrols) g.drawCone(ctx, cam);
      for (const e of this.ents) this.drawEnt(ctx, cam, e, 1);
      for (const g of this.patrols) g.draw(ctx, cam);
      if (this.boss) this.boss.draw(ctx, cam, this);
      this.drawEnemyShots(ctx, cam);
      this.player.draw(ctx, cam);
      for (const e of this.ents) this.drawEnt(ctx, cam, e, 2);
      this.drawMech(ctx, cam, 1);
      ctx.drawImage(lv.front, cam.x, cam.y, VW, VH, 0, 0, VW, VH);
      for (const s of lv.secretList) if (s.alpha > 0.01) { ctx.globalAlpha = s.alpha; ctx.drawImage(s.cover, s.x * T - cam.x, s.y * T - cam.y); ctx.globalAlpha = 1; }
      for (const s of this.shots) { if (s.bullet) { this.drawBullet(ctx, s, cam); continue; } const ic = H.ICON.stone; ctx.drawImage(ic.c, Math.round(s.x - ic.w / 2 - cam.x), Math.round(s.y - ic.h / 2 - cam.y)); }
      this.drawParticles(ctx, cam);
      if (this.drawBossMarks) this.drawBossMarks(ctx, cam);
      for (const g of this.patrols) g.drawHearts(ctx, cam);
      for (const g of this.patrols) g.drawIcon(ctx, cam, this.time);
      if (lv.night || H.THEMES[lv.theme].light === 'night') this.drawNight(ctx, cam);
      // стрелка над активния лост
      if (this.arena && !this.arena.done && !this.arena.busy) {
        const l = this.ents.find((e) => e.type === 'lever' && e.phase === this.arena.phase);
        if (l) { const a = H.ICON.arrow; ctx.drawImage(a.c, Math.round(l.px - a.w / 2 - cam.x), Math.round(l.py - 40 - cam.y + Math.sin(this.time * 6) * 3)); }
      }
    }
    drawRays(ctx) {
      ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#fff6c0';
      for (let i = 0; i < 5; i++) { const x = ((i * 173 - this.cam.x * 0.62) % 900 + 900) % 900 - 130; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 150, H.VH); ctx.lineTo(x + 90, H.VH); ctx.fill(); }
      ctx.restore();
    }
    drawNight(ctx, cam) {
      if (!this.nightC) { this.nightC = H.canvas(H.VW, H.VH); this.nightX = this.nightC.getContext('2d'); }
      const n = this.nightX;
      n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, H.VW, H.VH);
      n.fillStyle = 'rgba(8,10,36,0.42)'; n.fillRect(0, 0, H.VW, H.VH);
      n.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r, a) => { if (!isFinite(x) || !isFinite(y)) return; const g = n.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); n.fillStyle = g; n.fillRect(x - r, y - r, r * 2, r * 2); };
      const fl = 1 + Math.sin(this.time * 13) * 0.04;
      for (const t of this.lv.torches || []) if (t.x > cam.x - 90 && t.x < cam.x + H.VW + 90) hole(t.x - cam.x, t.y - cam.y, 70 * fl, 0.95);
      for (const e of this.ents) if (e.type === 'hearth' && (e.lit || e.burning)) hole(e.px - cam.x, e.py - 10 - cam.y, 80 * fl, 1);
      hole(this.player.cx - cam.x, this.player.cy - cam.y, 54, 0.7);
      for (const g of this.patrols) if (g.e.lantern && !g.down) hole(g.cx + g.dir * 14 - cam.x, g.y + 20 - cam.y, 64 * fl, 0.9);
      ctx.drawImage(this.nightC, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const t of this.lv.torches || []) if (t.x > cam.x - 60 && t.x < cam.x + H.VW + 60) { const g = ctx.createRadialGradient(t.x - cam.x, t.y - cam.y, 0, t.x - cam.x, t.y - cam.y, 44 * fl); g.addColorStop(0, 'rgba(255,150,60,0.22)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(t.x - cam.x - 50, t.y - cam.y - 50, 100, 100); }
      ctx.restore();
    }
    drawParticles(ctx, cam) {
      for (const q of this.particles) {
        const x = Math.round(q.x - cam.x), y = Math.round(q.y - cam.y), k = q.life / q.max;
        if (x < -20 || x > H.VW + 20 || y < -20 || y > H.VH + 20) continue;
        switch (q.type) {
          case 'dust': ctx.fillStyle = k > 0.5 ? '#d8c8a8' : '#b8a888'; ctx.fillRect(x, y, k > 0.6 ? 2 : 1, k > 0.6 ? 2 : 1); break;
          case 'spark': ctx.fillStyle = k > 0.5 ? '#fff6c0' : q.col; ctx.fillRect(x, y, 1, 1); if (k > 0.7) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); } break;
          case 'drop': ctx.fillStyle = k > 0.5 ? '#e8f6f4' : '#8fcfd4'; ctx.fillRect(x, y, 1, 2); break;
          case 'ember': ctx.fillStyle = k > 0.6 ? '#ffe08a' : k > 0.3 ? '#ff9a3a' : '#a83a1a'; ctx.fillRect(x, y, 1, 1); break;
          case 'smoke': { const r = Math.round((1 - k) * 5) + 1; if (H.drawPuff && this.lv.theme !== 'fortress') { H.drawPuff(ctx, x, y, r + 1, k * 0.5); break; } ctx.globalAlpha = k * 0.35; ctx.fillStyle = this.lv.theme === 'fortress' ? '#7a7a90' : '#d8d0c8'; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; break; }
          case 'note': { const n = H.ICON.note; ctx.globalAlpha = Math.min(1, k * 2); ctx.drawImage(n.c, x - 3, y - 3 + Math.round(Math.sin(q.life * 0.2) * 1)); ctx.globalAlpha = 1; break; }
          case 'ring': { const r = Math.round((1 - k) * 60) + 6; ctx.strokeStyle = `rgba(255,230,150,${k * 0.7})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + 0.5, y + 0.5, r, 0, Math.PI * 2); ctx.stroke(); break; }
          case 'flash': { ctx.fillStyle = k > 0.5 ? '#fff6c8' : '#ffb040'; const s = k > 0.6 ? 3 : 2; ctx.fillRect(x - 1, y - s + 1, s + 2, s * 2 - 1); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x + q.dir * (s + 1), y, 2, 1); break; }
          case 'leaf': ctx.fillStyle = q.col; ctx.fillRect(x + Math.round(Math.sin(q.life * 0.05) * 3), y, 2, 1); break;
          case 'blood':
            if (q.stuck) { ctx.globalAlpha = Math.min(1, k * 2.5); ctx.fillStyle = '#6e0c10'; ctx.fillRect(x - (q.s > 1 ? 1 : 0), y - 1, q.s + 1, q.s > 2 ? 2 : 1); ctx.globalAlpha = 1; }
            else { ctx.fillStyle = '#5a0a0e'; ctx.fillRect(x, y, q.s, q.s); if (q.s > 1) { ctx.fillStyle = k > 0.7 ? '#f0303a' : '#c01820'; ctx.fillRect(x, y, q.s - 1, q.s - 1); } else { ctx.fillStyle = '#d0202a'; ctx.fillRect(x, y, 1, 1); } }
            break;
          case 'snow': ctx.fillStyle = k > 0.3 ? '#f4f8fc' : '#c8d6e8'; ctx.fillRect(x + Math.round(Math.sin(q.life * 0.04) * 2), y, q.big ? 2 : 1, q.big ? 2 : 1); break;
          case 'streak': H.drawStreak(ctx, q, x, y); break;
        }
      }
    }
    // слой 0 = фон, 1 = средно, 2 = пред героя
    drawEnt(ctx, cam, e, layer) {
      const sx = (v) => Math.round(v - cam.x), sy = (v) => Math.round(v - cam.y);
      switch (e.type) {
        case 'hearth': if (layer !== 0) break; drawHearth(ctx, sx(e.px), sy(e.py), e.lit || e.burning, this.time, e.px); break;
        case 'icicle': {
          if (layer !== 2 || e.st === 'gone') break;
          const sh = e.st === 'shake' ? ((e.t >> 1) & 1 ? 1 : -1) : 0, x = sx(e.px) + sh, y = sy(e.py);
          for (let j = 0; j < 14; j++) { const hw = Math.max(0, Math.round((14 - j) / 5)); ctx.fillStyle = '#1a2030'; ctx.fillRect(x - hw - 1, y + j, hw * 2 + 3, 1); ctx.fillStyle = j < 4 ? '#e8f6ff' : '#a8d4ee'; ctx.fillRect(x - hw, y + j, hw * 2 + 1, 1); }
          ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y + 1, 1, 6);
          break;
        }
        case 'bell': {
          if (layer !== 0) break;
          const ang = e.swing ? Math.sin(this.time * 9) * 0.5 * e.swing : 0, bx = sx(e.px), by = sy(e.py - 30);
          ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
          ctx.fillStyle = '#2a1a0a'; ctx.fillRect(-6, 1, 13, 12); ctx.fillRect(-7, 10, 15, 4);
          ctx.fillStyle = '#b8862a'; ctx.fillRect(-5, 2, 11, 10); ctx.fillRect(-6, 10, 13, 3);
          ctx.fillStyle = '#e8c060'; ctx.fillRect(-3, 3, 2, 8); ctx.fillStyle = '#7a5418'; ctx.fillRect(3, 3, 2, 9);
          ctx.fillStyle = '#4a3a2a'; ctx.fillRect(-1, 12, 3, 3); ctx.fillRect(0, -2, 1, 3);
          ctx.restore();
          if (e.cd <= 0 && Math.abs(this.player.cx - e.px) < 60 && Math.abs(this.player.b.y + PH - e.py) < 50 && this.frame % 60 < 40) { const ic = H.ICON.arrow; ctx.drawImage(ic.c, bx - ic.w / 2, by - 16); }
          break;
        }
        case 'door': if (layer !== 0) break; drawDoor(ctx, sx(e.x * T), sy((e.y - e.h) * T), e.h * T, e.anim, this.lv.theme); break;
        case 'gate': if (layer !== 2) break; drawGate(ctx, sx(e.x * T), sy((e.y - e.h) * T), e.h * T, e.raise, e.big); break;
        case 'lever': if (layer !== 0) break; drawLever(ctx, sx(e.px), sy(e.py), e.anim, e.phase && (!this.arena || this.arena.phase < e.phase) && !e.on); break;
        case 'cell': {
          if (layer !== 0) break;
          if (e.out < 260) {
            const run = e.open && e.ft > 90;
            const img = H.frame(H.S[e.spr], run ? 'run' : e.open ? 'cheer' : 'sad', Math.floor(e.ft / (run ? 5 : 20)), run ? -1 : 1);
            ctx.globalAlpha = H.clamp(1 - e.out / 260, 0, 1);
            ctx.drawImage(img, sx(e.px - 23 - e.out), sy(e.py - 60));
            ctx.globalAlpha = 1;
          }
          drawBars(ctx, sx(e.x * T), sy(e.py), e.anim);
          break;
        }
        case 'rifle': {
          if (layer !== 1 || e.taken) break;
          const bob = Math.round(Math.sin(this.time * 3) * 1);
          H.drawRifleLine(ctx, sx(e.px - 15), sy(e.py - 4 + bob), sx(e.px + 15), sy(e.py - 6 + bob));
          if (this.frame % 50 < 6) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(sx(e.px + 6), sy(e.py - 8 + bob), 1, 1); ctx.fillRect(sx(e.px + 5), sy(e.py - 7 + bob), 3, 1); }
          break;
        }
        case 'ammo': {
          if (layer !== 1 || e.taken) break;
          const ic = H.ICON.ammo, bob = Math.round(Math.sin(this.time * 3 + e.x) * 1);
          ctx.drawImage(ic.c, sx(e.px - ic.w / 2), sy(e.py - ic.h - 1 + bob));
          if ((this.frame + e.x * 11) % 90 < 5) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(sx(e.px + 1), sy(e.py - ic.h + bob), 1, 1); }
          break;
        }
        case 'stone': case 'stones': {
          if (layer !== 1 || e.taken) break;
          const ic = e.type === 'stones' ? H.ICON.stones : H.ICON.stone;
          ctx.drawImage(ic.c, sx(e.px - ic.w / 2), sy(e.py - ic.h + 1));
          if ((this.frame + e.x * 7) % 120 < 5) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(sx(e.px - 1), sy(e.py - ic.h + 2), 1, 1); }
          break;
        }
        case 'coin': {
          if (layer !== 1 || e.taken) break;
          // въртене: отпред, наклонена, тясна, в профил и обратно
          const I = H.ICON, frames = [I.coin, I.coin1, I.coin2, I.coin3, I.coin2, I.coin1];
          const ic = frames[Math.floor(this.time * 9 + e.ph) % 6], bob = e.drop ? 0 : Math.round(Math.sin(this.time * 3 + e.ph) * 1);
          ctx.drawImage(ic.c, sx(e.px - ic.w / 2), sy(e.py - ic.h + bob));
          if (ic === I.coin && (this.frame + Math.round(e.ph * 13)) % 70 < 5) { ctx.fillStyle = '#ffffff'; ctx.fillRect(sx(e.px - 2), sy(e.py - ic.h + 2 + bob), 1, 1); }
          break;
        }
        case 'heart': {
          if (layer !== 1 || e.taken) break;
          const ic = H.ICON.heart, bob = Math.round(Math.sin(this.time * 3 + e.ph) * 1.5);
          ctx.drawImage(ic.c, sx(e.px - ic.w / 2), sy(e.py - ic.h + bob));
          if ((this.frame + e.ph * 10) % 90 < 6) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(sx(e.px + 3), sy(e.py - ic.h + 2 + bob), 1, 1); }
          break;
        }
        case 'npc': case 'rada': case 'monk': {
          if (layer !== 1) break;
          const spr = H.S[e.type === 'rada' ? 'rada' : e.type === 'monk' ? 'monk' : e.spr];
          let anim = e.anim || 'idle';
          if (e.type === 'rada' && this.dialog && this.dialog.lines[this.dialog.i].who === 'rada') anim = 'wave';
          if (e.type === 'rada' && this.camPan && this.flags.radaTalked) anim = 'point';
          if (e.type === 'monk' && this.dialog && this.dialog.lines[this.dialog.i].who === 'monk') anim = 'point';
          const img = H.frame(spr, anim, Math.floor(e.ft / (anim === 'clap' ? 14 : 24)), e.dir);
          ctx.drawImage(img, sx(e.px - (e.dir > 0 ? 23 : 24)), sy(e.py - 60));
          break;
        }
        case 'sultan': {
          if (layer !== 1) break;
          const img = H.frame(H.S.sultan, e.anim, Math.floor(e.ft / (e.anim === 'rage' ? 10 : 26)), e.dir);
          ctx.drawImage(img, sx(e.px - 24), sy(e.py - 60));
          break;
        }
        case 'runner': {
          if (layer !== 1) break;
          ctx.drawImage(H.frame(H.S[e.spr], e.cheer ? (e.stopAnim || 'cheer') : 'run', Math.floor(e.ft / (e.cheer ? 14 : 4.5)), e.dir || 1), sx(e.px - 23), sy(e.py - 60));
          if (e.bucket) { const bx = sx(e.px + (e.dir || 1) * 8 - 3), by = sy(e.py - 23); ctx.fillStyle = '#2a1a10'; ctx.fillRect(bx, by, 7, 7); ctx.fillStyle = '#7a5232'; ctx.fillRect(bx + 1, by + 1, 5, 5); ctx.fillStyle = '#9aa0aa'; ctx.fillRect(bx, by + 3, 7, 1); if (!e.cheer) { ctx.fillStyle = '#6a9ad0'; ctx.fillRect(bx + 1, by + 1, 5, 1); } }
          break;
        }
        case 'key': {
          if (layer !== 1 || e.taken) break;
          const ic = H.ICON.gkey, bob = Math.round(Math.sin(this.time * 3) * 1.5);
          ctx.drawImage(ic.c, sx(e.px - ic.w / 2), sy(e.py - ic.h - 4 + bob));
          if (this.frame % 50 < 6) { ctx.fillStyle = '#ffffff'; ctx.fillRect(sx(e.px - 3), sy(e.py - ic.h - 3 + bob), 1, 1); }
          break;
        }
        case 'exit': {
          if (layer !== 1) break;
          if (this.lv.arena) break;
          const a = H.ICON.arrow, x = sx(e.px + 8), y = sy(e.y * T - 52 + Math.sin(this.time * 4) * 2);
          ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); ctx.drawImage(a.c, -a.w / 2, -a.h / 2); ctx.restore();
          break;
        }
      }
    }
    // ---------- интерфейс в играта (1280x720) ----------
    drawUI(u) {
      const p = this.player, I = H.ICON, Z = 3;
      const big = (ic, x, y, z) => { u.drawImage(ic.c, x, y, ic.w * (z || Z), ic.h * (z || Z)); };
      const num = { size: 28, color: '#f6ecd2', outline: '#2a1a10', ow: 3, font: H.FONT_SERIF };
      // сърца
      for (let i = 0; i < H.MAXHP; i++) big(i < p.hp ? I.heart : I.heartEmpty, 24 + i * 34, 20);
      // жълтици (до сърцата; всеки 50 дават бонус живот)
      big(I.coin, 206, 22);
      H.drawText(u, '× ' + (H.progress.coins || 0), 240, 22, num);
      // камъни
      big(I.stone, 326, 24, 4);
      H.drawText(u, '× ' + p.stones, 358, 22, Object.assign({}, num, { color: p.stones ? '#f6ecd2' : '#9a8e7a' }));
      // сигнал
      const wx = 424, wy = 16;
      u.fillStyle = 'rgba(20,14,8,0.55)'; u.fillRect(wx - 4, wy - 2, 44, 40);
      big(I.whistle, wx + 2, wy + 6, 4);
      if (p.whistleCD > 0) { const k = p.whistleCD / 300; u.fillStyle = 'rgba(10,8,6,0.62)'; u.fillRect(wx - 4, wy - 2, 44, Math.round(40 * k)); }
      else if (this.frame % 60 < 30 && this.patrols.some((g) => Math.abs(g.cx - p.cx) < 300 && g.state === 'patrol')) { u.strokeStyle = '#f2cf5a'; u.lineWidth = 2; u.strokeRect(wx - 3, wy - 1, 42, 38); }
      H.drawText(u, H.touchMode ? '' : 'F', wx + 44, 22, { size: 20, color: '#f2cf5a', outline: '#2a1a10', ow: 2 });
      if (this.flags.key) big(I.gkey, (p.hasRifle ? 660 : 506) + (this.cellsTotal ? 200 : 0), 26);
      if (this.cellsTotal) {
        const kx = p.hasRifle ? 660 : 506;
        big(I.kalpak, kx, 20);
        H.drawText(u, 'Чета ' + this.freed + '/' + this.cellsTotal, kx + 32, 22, { size: 26, color: '#f6ecd2', outline: '#2a1a10', ow: 3, font: H.FONT_SERIF });
      }
      // шишане и патрони
      if (p.hasRifle) {
        const rx = 504, ry = 22;
        big(I.rifle, rx, ry, 3);
        if (p.reloadT > 0) { u.fillStyle = 'rgba(10,8,6,0.6)'; u.fillRect(rx, ry, Math.round(I.rifle.w * 3 * (p.reloadT / 80)), I.rifle.h * 3); }
        H.drawText(u, '× ' + p.ammo, rx + 62, 22, Object.assign({}, num, { color: p.ammo ? '#f6ecd2' : '#9a8e7a' }));
        if (!H.touchMode) H.drawText(u, 'G', rx + 118, 22, { size: 20, color: '#f2cf5a', outline: '#2a1a10', ow: 2 });
      }
      // животи (горе вдясно, преди бутона за пауза на телефон)
      const lives = H.progress.lives || 0;
      big(I.kalpak, 1092, 20);
      H.drawText(u, '× ' + lives, 1124, 22, Object.assign({}, num, { color: lives > 1 ? '#f6ecd2' : '#ff8a6a' }));
      // говор над героите
      const cam = this.rcam || this.cam;
      for (const s of this.speech) {
        const who = s.who, wx2 = who.cx !== undefined ? who.cx : who.px, wy2 = who.b ? who.b.y - 18 : who.y !== undefined && who.h ? who.y - 38 : who.py - 64;
        drawBubble(u, (wx2 - cam.x) * 2, (wy2 - cam.y) * 2, s.text, Math.min(1, s.t / 15));
      }
      // текуща задача и субтитри
      this.drawStoryUI(u);
      // съобщения
      if (this.toasts.length) {
        const t = this.toasts[0], a = Math.min(1, t.age / 12, (t.t - t.age) / 20);
        u.globalAlpha = Math.max(0, a);
        H.drawToast(u, t.text, 640, this.task ? 98 : 84);
        u.globalAlpha = 1;
      }
      // сърцата на боса
      if (this.bossFight && this.boss && !this.bossFight.done && this.boss.state !== 'wait' && this.boss.state !== 'enter') {
        const B = this.boss, n = B.maxHp, gap = 22, w = n * gap, x0 = Math.round(640 - w / 2), y0 = 650;
        u.fillStyle = 'rgba(20,10,8,0.78)'; u.fillRect(x0 - 16, y0 - 40, w + 30, 70);
        u.fillStyle = '#c9a24a'; u.fillRect(x0 - 16, y0 - 40, w + 30, 2); u.fillRect(x0 - 16, y0 + 28, w + 30, 2);
        H.drawText(u, B.def.name, 640, y0 - 36, { size: 24, color: '#f2d27a', outline: '#2a1a10', ow: 2, align: 'center', font: H.FONT_SERIF });
        for (let i = 0; i < n; i++) big(i < B.hp ? I.heart : I.heartEmpty, x0 + i * gap, y0, 2);
        // деления между фазите
        u.fillStyle = '#c9a24a'; for (const k of B.def.phases) if (k > 0) u.fillRect(x0 + k * gap - 3, y0 - 2, 2, 20);
      }
      // карта на диалога
      if (this.dialog) H.drawDialog(u, this.dialog);
      // начален надпис на нивото
      this.introT = Math.max(this.introT, this.frame);
      if (this.introT < 260) {
        const a = Math.min(1, this.introT / 15, (260 - this.introT) / 30);
        u.globalAlpha = Math.max(0, a);
        H.drawLevelCard(u, this.lv);
        u.globalAlpha = 1;
      }
    }
  }
  H.Game = Game;

  // ---------- малки рисунки ----------
  function drawHearth(ctx, x, y, lit, time, seed) {
    // камъни
    const st = ['#5a5650', '#7a766e', '#9a968c'];
    for (let i = -3; i <= 3; i++) { ctx.fillStyle = st[(i + 9) % 3]; ctx.fillRect(x + i * 3 - 1, y - 3 - (Math.abs(i) < 2 ? 0 : 0), 3, 3); }
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x - 6, y - 5, 12, 2);
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - 7, y - 6, 5, 2); ctx.fillRect(x + 2, y - 6, 5, 2);
    // триножник и котле
    ctx.fillStyle = '#2a2420';
    for (let j = 0; j < 22; j++) { ctx.fillRect(x - 10 + Math.round(j * 0.45), y - 1 - j, 1, 1); ctx.fillRect(x + 10 - Math.round(j * 0.45), y - 1 - j, 1, 1); }
    ctx.fillRect(x, y - 24, 1, 8);
    ctx.fillStyle = '#1e1a1a'; ctx.fillRect(x - 4, y - 16, 9, 6); ctx.fillRect(x - 3, y - 10, 7, 1);
    ctx.fillStyle = '#3a3434'; ctx.fillRect(x - 4, y - 16, 9, 1);
    if (lit) H.drawFlame(ctx, x, y - 6, 4, time, seed);
    else { ctx.fillStyle = '#7a2a1a'; ctx.fillRect(x - 3, y - 6, 2, 1); ctx.fillStyle = '#c44a1a'; ctx.fillRect(x + 1, y - 6, 1, 1); }
  }
  function drawDoor(ctx, x, y, h, open, theme) {
    const w = 16;
    if (open >= 0.99) { ctx.fillStyle = '#1a120c'; ctx.fillRect(x + 1, y, 3, h); ctx.fillStyle = '#6b4426'; ctx.fillRect(x, y, 2, h); return; }
    const ww = Math.max(2, Math.round(w * (1 - open)));
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#7a4e2c'; ctx.fillRect(x, y, ww, h);
    ctx.fillStyle = '#5a3a20'; for (let i = 3; i < ww; i += 4) ctx.fillRect(x + i, y, 1, h);
    ctx.fillStyle = '#9a6a3e'; ctx.fillRect(x, y, ww, 1);
    ctx.fillStyle = '#2a2a2e'; ctx.fillRect(x, y + 6, ww, 2); ctx.fillRect(x, y + h - 10, ww, 2);
    if (ww > 8) { ctx.fillStyle = '#c9a24a'; ctx.fillRect(x + ww - 5, y + Math.round(h / 2) - 2, 3, 3); ctx.fillStyle = '#1a120c'; ctx.fillRect(x + ww - 4, y + Math.round(h / 2) - 1, 1, 1); }
    ctx.fillStyle = '#1a120c'; ctx.fillRect(x, y, 1, h); ctx.fillRect(x + ww - 1, y, 1, h);
  }
  function drawGate(ctx, x, y, h, raise, big) {
    const off = Math.round(raise * (h - 6));
    ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y - 2, 24, h + 2); ctx.clip();
    if (big) {
      const yy = y - off;
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(x, yy, 16, h);
      ctx.fillStyle = '#3e2814'; for (let i = 2; i < 16; i += 4) ctx.fillRect(x + i, yy, 1, h);
      ctx.fillStyle = '#2a2a30'; for (let j = 8; j < h; j += 18) ctx.fillRect(x, yy + j, 16, 3);
      ctx.fillStyle = '#7a7a84'; for (let j = 8; j < h; j += 18) for (let i = 2; i < 16; i += 5) ctx.fillRect(x + i, yy + j + 1, 1, 1);
    } else {
      const yy = y - off;
      ctx.fillStyle = '#2e2e36';
      for (let i = 1; i < 16; i += 5) ctx.fillRect(x + i, yy, 2, h);
      for (let j = 4; j < h; j += 9) ctx.fillRect(x, yy + j, 16, 2);
      ctx.fillStyle = '#6a6a76'; for (let i = 1; i < 16; i += 5) ctx.fillRect(x + i, yy, 1, h);
      ctx.fillStyle = '#9a9aa6'; for (let i = 1; i < 16; i += 5) ctx.fillRect(x + i, yy + h - 3, 2, 3);
    }
    ctx.restore();
    // вериги
    ctx.fillStyle = '#7a7a84';
    for (let j = 0; j < off; j += 3) { ctx.fillRect(x + 2, y - 1 + j - off + 2, 1, 2); ctx.fillRect(x + 13, y - 1 + j - off + 2, 1, 2); }
  }
  function drawLever(ctx, x, y, a, locked) {
    ctx.fillStyle = '#3a3a42'; ctx.fillRect(x - 6, y - 4, 12, 4); ctx.fillStyle = '#5a5a66'; ctx.fillRect(x - 6, y - 4, 12, 1);
    const ang = -0.8 + a * 1.6, len = 13;
    const ex = x + Math.sin(ang) * len, ey = y - 3 - Math.cos(ang) * len;
    ctx.fillStyle = '#2a2a2e';
    for (let i = 0; i <= len; i++) ctx.fillRect(Math.round(x + Math.sin(ang) * i), Math.round(y - 3 - Math.cos(ang) * i), 2, 1);
    ctx.fillStyle = locked ? '#5a5a5a' : '#b8322a'; ctx.fillRect(Math.round(ex) - 2, Math.round(ey) - 2, 5, 4);
    ctx.fillStyle = locked ? '#8a8a8a' : '#e8604a'; ctx.fillRect(Math.round(ex) - 2, Math.round(ey) - 2, 5, 1);
    if (locked) { ctx.fillStyle = '#8a8a94'; for (let i = -6; i < 7; i += 2) ctx.fillRect(x + i, y - 8 + (i & 2 ? 1 : 0), 1, 1); }
  }
  function drawBars(ctx, x, y, open) {
    const h = 38, off = Math.round(open * (h - 4));
    ctx.save(); ctx.beginPath(); ctx.rect(x, y - h - 2, 30, h + 2); ctx.clip();
    ctx.fillStyle = '#3a3a44';
    for (let i = 2; i < 30; i += 5) ctx.fillRect(x + i, y - h - off, 2, h);
    ctx.fillRect(x, y - h + 8 - off, 30, 2); ctx.fillRect(x, y - 10 - off, 30, 2);
    ctx.fillStyle = '#7a7a88'; for (let i = 2; i < 30; i += 5) ctx.fillRect(x + i, y - h - off, 1, h);
    ctx.restore();
  }
  // мехурче с реплика (в UI координати)
  function drawBubble(u, x, y, text, a) {
    const o = { size: 22, color: '#2a1a10', font: H.FONT_SANS };
    const t = H.text(text, o), w = t.tw + 24, h = 38;
    let bx = Math.round(H.clamp(x - w / 2, 8, H.UW - w - 8)), by = Math.round(y - h - 10);
    if (by < 4) by = 4;
    u.globalAlpha = a;
    u.fillStyle = '#2a1a10'; u.fillRect(bx - 3, by - 3, w + 6, h + 6);
    u.fillStyle = '#f6ecd2'; u.fillRect(bx, by, w, h);
    u.fillStyle = '#c0302a'; u.fillRect(bx, by, w, 3);
    const tx = Math.round(H.clamp(x, bx + 10, bx + w - 10));
    u.fillStyle = '#2a1a10'; u.fillRect(tx - 6, by + h + 3, 12, 3); u.fillRect(tx - 3, by + h + 6, 6, 3);
    u.fillStyle = '#f6ecd2'; u.fillRect(tx - 3, by + h, 6, 4); u.fillRect(tx - 1, by + h + 3, 3, 3);
    u.drawImage(t.c, bx + 12 - t.ow - 1, by + 6 - t.ow);
    u.globalAlpha = 1;
  }
  H.drawBubble = drawBubble;
})();
