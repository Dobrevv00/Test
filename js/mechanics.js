// Хайдути - механики на кампанията: движещи се платформи (сал, воденично колело, висящи мостове,
// асансьор), прииждаща вода, пориви на вятъра, лавини, подвижни мостове, ключ, лостове с връзки,
// камбана с механизъм и разговорите с Рада. Зарежда се след game.js.
'use strict';
(function () {
  const H = window.H, T = 16, PW = 12, PH = 38;
  const sfx = (n, o) => H.sfx && H.sfx(n, o);
  const TAU = Math.PI * 2, R = Math.round;
  const P = H.Game.prototype;

  // ---------- движещи се платформи ----------
  // ent: { type: 'mover', x, y (плочки), w (плочки), path: 'line' | 'circle' | 'swing', period (кадри), phase (0..1),
  //        line: dx, dy (плочки, отиване и връщане); circle: r (плочки, центърът е x, y); swing: len, amp (котва x, y);
  //        style: 'plank' | 'raft' | 'wheel' | 'bridge' | 'lift' | 'stone'; act: id (стои, докато лост не я пусне); once: стига до края и спира }
  // докъде е стигнала площадката по правата (0..1): плавен ход, по желание спира в краищата
  function moverK(m, t) {
    if (m.ctrl) return m.k || 0;
    const dw = m.dwell || 0;
    if (!dw) return (1 - Math.cos((t / m.period + (m.phase || 0)) * TAU)) / 2;
    const half = m.period / 2, cyc = m.period + 2 * dw, sm = (s) => s * s * (3 - 2 * s);
    let u = (((t + (m.phase || 0) * cyc) % cyc) + cyc) % cyc;
    if (u < dw) return 0; u -= dw;
    if (u < half) return sm(u / half); u -= half;
    if (u < dw) return 1; u -= dw;
    return 1 - sm(u / half);
  }
  function moverPos(m, t) {
    const ph = (t / m.period + (m.phase || 0)) * TAU;
    if (m.path === 'ferry') return [m.fx !== undefined ? m.fx : m.stops[0] * T, m.y * T];
    if (m.path === 'circle') return [m.x * T + 8 + Math.cos(ph) * m.r * T - m.pw / 2, m.y * T + 8 + Math.sin(ph) * m.r * T];
    if (m.path === 'swing') { const a = (m.amp || 0.5) * Math.sin(ph); return [m.x * T + 8 + Math.sin(a) * m.len * T - m.pw / 2, m.y * T + Math.cos(a) * m.len * T]; }
    const k = moverK(m, t);
    return [m.x * T + (m.dx || 0) * T * k, m.y * T + (m.dy || 0) * T * k];
  }
  H.moverPos = moverPos;

  P.spawnMech = function (o) {
    switch (o.type) {
      case 'mover': {
        o.pw = (o.w || 3) * T; o.period = o.period || 240; o.t = 0; o.on = !o.act; o.k = o.k0 || 0; o.target = o.k;
        if (o.path === 'ferry') { o.fx = o.stops[0] * T; o.si = 0; o.dirS = 1; o.wait = 0; o.x = o.stops[0]; o.dx = o.stops[o.stops.length - 1] - o.stops[0]; }
        const [px, py] = moverPos(o, 0);
        o.px = px; o.py = py; o.mvx = 0; o.mvy = 0; o.body = { x: px, y: py, w: o.pw, dy: 0 };
        (this.movers = this.movers || []).push(o);
        this.lv.movers = this.movers.map((m) => m.body);
        break;
      }
      // прииждаща вода между колони x0..x1: ниско ниво low, високо high (редове)
      case 'tide': o.t = 0; o.period = o.period || 600; o.level = o.low * T; (this.tides = this.tides || []).push(o); break;
      // пориви на вятъра в колони x0..x1, посока dir
      case 'wind': o.t = 0; o.period = o.period || 420; o.power = o.power || 0.42; (this.winds = this.winds || []).push(o); break;
      // лавина: вълна сняг през колони x0..x1 в посока dir
      case 'stream': o.t = 0; o.period = o.period || 300; o.w = o.w || 2; (this.streams = this.streams || []).push(o); break;
      // ронливи камъни от тавана: в зоните [[x0, x1], ...] на всеки period кадъра пада камък, прахът предупреждава
      case 'rockfall': o.t = 0; o.period = o.period || 70; o.seed = o.seed || 7; (this.rockfalls = this.rockfalls || []).push(o); break;
      case 'avalanche': o.t = 0; o.period = o.period || 520; o.speed = o.speed || 4.2; (this.avalanches = this.avalanches || []).push(o); break;
      // подвижен мост: ос при плочка x, ред y, дължина len, накъде пада dir; спуска се с лост { bridge: id }
      case 'bridge': o.a = 0; o.down = false; o.dir = o.dir || 1; (this.bridges = this.bridges || []).push(o); break;
    }
    return o;
  };

  // в началото на нивото
  P.initMech = function () {
    const lv = this.lv;
    if (lv.hasKey) this.flags.key = true;
    this.movers = this.movers || []; this.tides = this.tides || []; this.winds = this.winds || []; this.avalanches = this.avalanches || []; this.bridges = this.bridges || [];
    this.lv.movers = this.movers.map((m) => m.body);
  };

  // преди хода на героя: платформите се движат и носят героя, вятърът го бута
  P.updateMechPre = function () {
    const p = this.player, b = p.b, lv = this.lv;
    if (this.movers.length) {
      const ride = b.onGround && b.mover ? b.mover : null;
      for (const m of this.movers) {
        if (m.path === 'ferry') {
          // салът стои на спирката, докато Стоян не се качи (или изтече чакането), после тръгва към следващата
          const goal = m.stops[m.si] * T;
          if (Math.abs(m.fx - goal) < 0.01) {
            m.fx = goal; m.wait++;
            const riding = p.b.onGround && p.b.mover === m.body && !p.dead;
            if (m.rider ? riding && m.wait > 30 : m.wait > (m.waitT || 150)) {
              let nt = m.si + m.dirS;
              if (nt < 0 || nt >= m.stops.length) { m.dirS = -m.dirS; nt = m.si + m.dirS; }
              const blocked = m.block && !this.flags[m.block.need] && ((m.si === m.block.at && nt > m.si) || (m.si === m.block.at + 1 && nt < m.si));
              if (!blocked) { m.si = nt; m.wait = 0; sfx('chain', { soft: true }); }
              else if (riding && m.wait === 31) this.say(this.player, m.block.say || 'Решетката е спусната...', 90);
            }
          } else m.fx += H.clamp(goal - m.fx, -(m.speed || 0.8), m.speed || 0.8);
        } else if (m.ctrl) {
          // управлявана площадка: отива до другия край при лост, по желание се връща след m.back кадъра
          if (m.k !== m.target) { m.k = H.approach(m.k, m.target, 2 / m.period); if (m.k === m.target) { sfx('chain'); if (m.target === 1 && m.back) m.backT = m.back; } }
          else if (m.backT > 0 && --m.backT === 0) { m.target = 0; sfx('chain'); }
        } else if (!m.on || (m.once && m.t >= m.period / 2)) { m.mvx = 0; m.mvy = 0; m.body.dy = 0; continue; }
        m.t++;
        const [px, py] = moverPos(m, m.t);
        m.mvx = px - m.px; m.mvy = py - m.py; m.px = px; m.py = py;
        m.body.x = px; m.body.y = py; m.body.dy = m.mvy;
        if (m.once && m.t >= m.period / 2) { sfx('chain'); this.shake = 3; }
      }
      if (ride && !p.dead) {
        const m = this.movers.find((q) => q.body === ride);
        if (m) {
          const ox = b.x, oy = b.y;
          b.x += m.mvx; if (!H.bodyFree(b, lv)) b.x = ox;
          b.y += m.mvy; if (!H.bodyFree(b, lv)) b.y = oy;
        }
      }
    }
    // вятър: тласък във въздуха (и малко на земята), освен в ниша откъм вятъра
    b.wind = 0;
    for (const w of this.winds) {
      w.t++;
      const u = ((w.t / w.period) + (w.phase || 0)) % 1;
      w.state = u < 0.5 ? 'calm' : u < 0.62 ? 'warn' : u < 0.92 ? 'gust' : 'calm';
      if (w.state === 'warn' && w.prev !== 'warn') { sfx('wind', { soft: true }); if (w.alt) w.dir = -w.dir; }
      if (w.state === 'gust' && w.prev !== 'gust') { sfx('wind'); if (!this.flags.windHint) { this.flags.windHint = true; this.toast('Порив! Скрий се в ниша или скочи с вятъра в гръб', 220); } }
      w.prev = w.state;
      const inside = p.cx > w.x0 * T && p.cx < (w.x1 + 1) * T;
      if (w.state === 'gust' && inside && !p.dead && !this.sheltered(w.dir)) b.wind = w.dir * (b.onGround ? w.power * 0.5 : w.power);
      if ((w.state === 'gust' || w.state === 'warn') && inside && this.frame % (w.state === 'gust' ? 1 : 4) === 0) {
        const cam = this.cam, sx = w.dir > 0 ? cam.x - 10 : cam.x + H.VW + 10;
        this.particles.push({ x: sx, y: cam.y + Math.random() * H.VH, vx: w.dir * (w.state === 'gust' ? 9 + Math.random() * 4 : 4), vy: 0.4 + Math.random() * 0.6, life: 90, max: 90, type: 'streak', dir: w.dir });
      }
    }
  };
  // героят е в завет: има плътна клетка откъм вятъра на височината на тялото или над главата
  P.sheltered = function (dir) {
    const p = this.player, lv = this.lv, tx = Math.floor(p.cx / T), ty = Math.floor((p.b.y + PH / 2) / T);
    for (let k = 1; k <= 2; k++) if (lv.tile(tx - dir * k, ty) === 1 || lv.tile(tx - dir * k, ty - 1) === 1) return true;
    return false;
  };
  // под надвес: плътна клетка до 5 реда над главата
  P.underCover = function () {
    const p = this.player, lv = this.lv, tx = Math.floor(p.cx / T), ty = Math.floor(p.b.y / T);
    for (let k = 1; k <= 5; k++) if (lv.tile(tx, ty - k) === 1) return true;
    return false;
  };

  // след хода на героя: вода, лавини, мостове, камбани
  P.updateMechPost = function () {
    const p = this.player, b = p.b;
    for (const s of this.streams || []) {
      s.t++;
      const u = ((s.t / s.period) + (s.phase || 0)) % 1;
      s.state = u < 0.45 ? 'off' : u < 0.62 ? 'thin' : u < 0.92 ? 'strong' : 'off';
      if (s.state === 'strong' && s.prev !== 'strong') sfx('splash');
      s.prev = s.state;
      const x0 = s.x * T, x1 = (s.x + s.w) * T, y0 = s.y * T, y1 = s.y1 * T;
      if (s.state === 'strong' && !p.dead && b.x + 12 > x0 && b.x < x1 && b.y + PH > y0 && b.y < y1) {
        b.vx = (s.dir || 1) * 3.4; b.vy = Math.max(b.vy, 4.5); b.onGround = false; b.lock = 10;
        if (this.frame % 6 === 0) this.particles.push({ x: p.cx, y: b.y + 10, vx: (Math.random() - 0.5) * 2, vy: -1, life: 24, max: 24, type: 'drop', g: 0.2 });
      }
      if (s.state === 'strong' && this.frame % 3 === 0) this.particles.push({ x: x0 + Math.random() * (x1 - x0), y: y1 - 2, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 2, life: 22, max: 22, type: 'drop', g: 0.2 });
    }
    for (const r of this.rockfalls || []) {
      if (++r.t % r.period) continue;
      // само ако Стоян е наблизо (камъните падат там, където се чува ехото)
      if (Math.abs(p.cx - ((r.zones[0][0] + r.zones[r.zones.length - 1][1]) * T) / 2) > (r.zones[r.zones.length - 1][1] - r.zones[0][0]) * 8 + 300) continue;
      r.seed = (r.seed * 1103515245 + 12345) & 0x7fffffff;
      const z = r.zones[r.seed % r.zones.length], x = (z[0] + ((r.seed >> 8) % 1000) / 1000 * (z[1] - z[0] + 1)) * T;
      this.eshots.push({ kind: 'rock', x, y: r.y * T + 4, gy: this.surfaceBelow(x, r.y * T + T), vy: 0, warn: r.warn || 46, life: 600 });
    }
    // прииждаща вода: дълго ниско, предупреждение с пяна, покачване, задържане, спадане
    for (const w of this.tides) {
      w.t++;
      const u = ((w.t / w.period) + (w.phase || 0)) % 1, lo = w.low * T, hi = w.high * T;
      const k = u < 0.45 ? 0 : u < 0.55 ? (u - 0.45) / 0.1 : u < 0.85 ? 1 : u < 0.95 ? 1 - (u - 0.85) / 0.1 : 0;
      w.level = lo + (hi - lo) * (k * k * (3 - 2 * k));
      w.warn = u > 0.32 && u < 0.45;
      if (w.warn && this.frame % 4 === 0) this.particles.push({ x: (w.x0 + Math.random() * (w.x1 - w.x0 + 1)) * T, y: w.level - 1, vx: (Math.random() - 0.5) * 0.6, vy: -0.4, life: 30, max: 30, type: 'spark', g: 0.03, col: '#ffffff' });
      if (u > 0.44 && u < 0.45 && w.t % w.period !== 0 && !w.warned) { w.warned = true; if (!this.flags.tideHint) { this.flags.tideHint = true; this.toast('Бялата пяна значи, че водата се вдига - качи се на по-висок камък', 240); } }
      if (u > 0.95) w.warned = false;
      if (!p.dead && p.inv <= 0 && p.cx > w.x0 * T && p.cx < (w.x1 + 1) * T && b.y + PH > w.level + 5 && b.y + PH < lo + T * 2) {
        this.splash(p.cx, w.level);
        return this.playerFell('река');
      }
    }
    // лавини
    for (const a of this.avalanches) {
      a.t++;
      const span = (a.x1 - a.x0 + 1) * T, travel = span / a.speed, warn = 110, c = (a.t + (a.phase || 0) * a.period) % a.period;
      const startQuiet = a.period - travel - warn;
      if (c < startQuiet) { a.state = 'quiet'; a.front = null; continue; }
      if (c < startQuiet + warn) {
        if (a.state !== 'warn') { sfx('rumble'); if (!this.flags.avaHint) { this.flags.avaHint = true; this.toast('Тътен! Лавина - скрий се под скален надвес', 220); } }
        a.state = 'warn'; this.shake = Math.max(this.shake, 1.5);
        if (this.frame % 3 === 0) this.particles.push({ x: this.cam.x + Math.random() * H.VW, y: this.cam.y + 2, vx: -a.dir * 0.3, vy: 1 + Math.random(), life: 80, max: 80, type: 'snow' });
        continue;
      }
      if (a.state !== 'wave') sfx('rumble');
      a.state = 'wave';
      const k = (c - startQuiet - warn) / travel;
      a.front = a.dir < 0 ? (a.x1 + 1) * T - k * span : a.x0 * T + k * span;
      if (this.frame % 2 === 0) this.particles.push({ x: a.front + a.dir * Math.random() * 8, y: this.surfaceAt(a.front) - Math.random() * 30, vx: a.dir * (2 + Math.random() * 2), vy: -Math.random() * 1.5, life: 40, max: 40, type: 'snow' });
      const d = (p.cx - a.front) * a.dir;
      // високо над пътеката (gy) вълната не стига
      if (!p.dead && p.inv <= 0 && d > -50 && d < 14 && !this.underCover() && !(a.gy && b.y + PH < (a.gy - 4) * T)) {
        this.hurtPlayer(a.front - a.dir * 30, 'лавината');
        if (!p.dead) { b.vx = a.dir * 4.5; b.vy = -4; }
      }
    }
    // подвижни мостове
    for (const br of this.bridges) {
      if (!br.down || br.a >= 1) continue;
      br.a = Math.min(1, br.a + 1 / 50);
      if (br.a >= 1) {
        sfx('crash'); this.shake = 5;
        for (let i = 0; i < br.len; i++) this.lv.setTile(br.x + br.dir * (i + 1), br.y, 2);
      }
    }
    // камбани, които бият сами, докато механизмът не ги спре
    for (const e of this.ents) {
      if (e.type !== 'bell' || !e.auto || e.stopped) continue;
      e.autoT = (e.autoT || 0) + 1;
      if (e.autoT >= e.auto) { e.autoT = 0; this.autoRing(e); }
    }
  };
  P.surfaceAt = function (x) {
    const tx = Math.floor(x / T);
    for (let ty = Math.max(0, Math.floor(this.player.b.y / T) - 4); ty < this.lv.rows; ty++) { const t = this.lv.tile(tx, ty); if (t === 1 || t === 2) return ty * T; }
    return this.lv.ph;
  };
  P.autoRing = function (b) {
    b.swing = 1; sfx('bell'); this.shake = Math.max(this.shake, 2);
    for (let i = 0; i < 3; i++) this.later(i * 14, () => this.particles.push({ x: b.px, y: b.py - 26, life: 50, max: 50, type: 'ring' }));
    for (const g of this.patrols) if (!g.down && Math.hypot(g.cx - b.px, g.y + g.h / 2 - b.py) < 380) g.hear(this, b.px);
    if (this.boss && this.bossFight && !this.bossFight.done && this.boss.onBell) this.boss.onBell(this);
  };

  // лост с допълнителни връзки: мост, килия, платформа, камбана, врата
  P.leverExtra = function (l) {
    if (l.bridge) {
      const br = this.bridges.find((q) => q.id === l.bridge);
      if (br && !br.down) { br.down = true; sfx('chain'); this.panTo((br.x + br.dir * br.len / 2) * T, br.y * T - 30, 70); this.toast('Мостчето се спуска!', 160); }
    }
    if (l.cell) { const c = this.ents.find((e) => e.type === 'cell' && e.id === l.cell); if (c && !c.open) this.openCell(c); }
    if (l.mover) for (const m of this.movers) {
      if (m.act === l.mover) { m.on = true; sfx('chain'); }
      if (m.ctrl === l.mover) { m.target = m.target ? 0 : 1; m.backT = 0; sfx('chain'); }
    }
    // викане на сала до тази спирка
    if (l.call) for (const m of this.movers) if (m.call === l.call && l.stop !== undefined) { m.si = l.stop; m.wait = 0; sfx('chain'); this.say(this.player, 'Салът идва.', 70); }
    if (l.stopBell) { for (const e of this.ents) if (e.type === 'bell') e.stopped = true; this.toast('Механизмът спря камбаната - четата може да мине под кулата', 240); }
    if (l.door) { const d = this.ents.find((e) => e.type === 'door' && e.id === l.door); if (d && !d.open) { d.open = true; sfx('door'); for (const [x, y] of H.doorCells(d)) this.lv.setTile(x, y, 0); } }
    if (l.final) this.finalExit(l);
  };
  // последният лост: Рада извежда четата, Стоян излиза последен
  P.finalExit = function () {
    const ex = this.ents.find((e) => e.type === 'exit'), r = this.ents.find((e) => e.type === 'rada');
    const sx = (r ? r.px : this.player.cx) - 40, team = this.lv.story ? ['rada', 'comrade2', 'neda', 'comrade1'] : ['rada', 'comrade1', 'comrade2', 'comrade3'];
    team.forEach((s, i) => this.later(50 + i * 22, () => this.ents.push({ type: 'runner', spr: s, px: sx - i * 14, py: this.lv.bossArena.gy * T, ft: 0, dir: 1, spd: 2.2 })));
    if (r) r.gone = true;
    for (const e of this.ents) if (e.cheta) e.gone = true;
    if (this.lv.story) {
      this.queueSubs([{ who: 'rada', text: 'Илия, поеми отпред. Неда, с Димо. Стояне, чакаме те отвън.' }]);
      // спасението се отчита, когато четиримата минат през портата
      this.later(300, () => { this.flags.chetaOut = true; this.setTask('Излез последен през портата'); });
    }
    this.toast('Рада извежда четата! Излез последен през портата', 260);
  };

  // ---------- ключ ----------
  P.updateKey = function (e) {
    if (e.taken) return;
    const p = this.player;
    if (Math.abs(p.cx - e.px) < 12 && p.b.y < e.py && p.b.y + PH > e.py - 14) {
      e.taken = true; e.gone = true; this.flags.key = true;
      sfx('heart'); this.sparkle(e.px, e.py - 6, 10, '#f2e4a0');
      this.toast(e.msg || 'Взе ключа!', 220);
    }
  };

  // ---------- разговорите с Рада ----------
  const RADA = {
    '1.1': [
      { who: 'rada', text: 'Стояне! Слава богу, че дойде. Башибозуците хванаха момчетата от четата и ги откараха към крепостта в прохода.' },
      { who: 'stoyan', text: 'Тогава отивам за тях. Още тази нощ.' },
      { who: 'rada', text: 'Чуй ме първо. Зад асмата има пролука в зида - старото ни скривалище. Вземи каквото има вътре.' },
      { who: 'rada', text: 'А ако те дебне патрул - изсвири с F. Най-близкият ще тръгне да провери откъде е звукът, а ти мини зад гърба му.' },
      { who: 'rada', text: 'Q е сабята, R хвърля камък. Удар в гръб брои двойно. Тръгвам по следите на четата - ще се видим в гората.' },
      { who: 'stoyan', text: 'Пази се, Радо.' },
    ],
    '2.5': [
      { who: 'rada', text: 'Стояне! Тук съм, в заслона. Видях ги - водят момчетата през реката, към Каменната клисура.' },
      { who: 'rada', text: 'Ето ти карта до брода. Пътеката надолу минава край белите камъни.' },
      { who: 'stoyan', text: 'А ти?' },
      { who: 'rada', text: 'Ще вървя след теб по горния път. Но внимавай - долу пази Кара Мустафа с пушкарите си.' },
    ],
    '5.2': [
      { who: 'rada', text: 'Стояне, тук ще ги чакам, в долната галерия. Никой няма да ни види.' },
      { who: 'rada', text: 'Килиите се отварят с лостове - два са в горната галерия, един в долната. Щом ги отвориш, момчетата ще дойдат при мен.' },
    ],
    '5.5': [
      { who: 'rada', text: 'Всички са тук, Стояне. Отвори портата - аз ще изведа четата.' },
      { who: 'stoyan', text: 'Вървете. Аз излизам последен.' },
    ],
  };
  const talk0 = P.talkRada;
  P.talkRada = function (r) {
    const lines = r.talk && RADA[r.talk];
    if (!lines) return talk0.call(this, r);
    const first = !this.flags.radaTalked;
    this.flags.radaTalked = true;
    this.startDialog(first ? lines : [lines[lines.length - 1]], () => {
      if (first && r.talk === '1.1') { const s = this.lv.secretList.find((q) => q.glint === 'rada'); if (s) { this.panTo(s.x * T + 8, s.y * T + 20, 110); this.toast('Рада ти показа тайното скривалище', 200); } }
    });
  };

  // ---------- рисуване ----------
  const wood = ['#3a2416', '#5a3a22', '#7a5232', '#9a6c44'];
  function plank(ctx, x, y, w, style, frame) {
    if (style === 'raft') {
      for (let i = 0; i < w; i += 5) { ctx.fillStyle = '#1b1310'; ctx.fillRect(x + i, y, 5, 7); ctx.fillStyle = i % 10 ? '#7a5232' : '#8a6040'; ctx.fillRect(x + i + 1, y + 1, 3, 5); ctx.fillStyle = '#a87a4a'; ctx.fillRect(x + i + 1, y + 1, 3, 1); }
      ctx.fillStyle = '#c9a86a'; ctx.fillRect(x + 3, y + 3, w - 6, 1);
      ctx.fillStyle = 'rgba(232,246,244,0.7)'; ctx.fillRect(x - 3 + (frame >> 3) % 3, y + 6, 3, 1); ctx.fillRect(x + w + 1 - (frame >> 3) % 3, y + 6, 3, 1);
      return;
    }
    if (style === 'basket') {
      // кошница за въглища на въже
      ctx.fillStyle = '#3a2a1e'; for (let yy = y - 90; yy < y; yy += 3) { ctx.fillRect(x + 3, yy, 1, 2); ctx.fillRect(x + w - 4, yy, 1, 2); }
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x, y, w, 12); ctx.fillStyle = '#8a6a3a'; ctx.fillRect(x + 1, y + 1, w - 2, 10);
      ctx.fillStyle = '#6a4a26'; for (let j = 3; j < 11; j += 3) ctx.fillRect(x + 1, y + j, w - 2, 1); ctx.fillStyle = '#2a2624'; ctx.fillRect(x + 2, y - 2, w - 4, 3);
      return;
    }
    if (style === 'cart') {
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x, y, w, 9); ctx.fillStyle = '#8a6040'; ctx.fillRect(x + 1, y + 1, w - 2, 7); ctx.fillStyle = '#b08a5a'; ctx.fillRect(x + 1, y + 1, w - 2, 1);
      ctx.fillStyle = '#5a3a22'; for (let i = 6; i < w - 2; i += 8) ctx.fillRect(x + i, y + 2, 1, 6);
      for (const wx of [x + 7, x + w - 8]) { const r = (frame >> 2) % 4; ctx.fillStyle = '#1b1310'; ctx.fillRect(wx - 5, y + 7, 11, 11); ctx.fillStyle = '#6a4426'; ctx.fillRect(wx - 4, y + 8, 9, 9); ctx.fillStyle = '#2a1a10'; ctx.fillRect(wx - (r & 1 ? 0 : 3), y + 12 - (r & 1 ? 3 : 0), r & 1 ? 1 : 7, r & 1 ? 7 : 1); }
      return;
    }
    if (style === 'stone') { ctx.fillStyle = '#1b1310'; ctx.fillRect(x, y, w, 7); ctx.fillStyle = '#8c867a'; ctx.fillRect(x + 1, y + 1, w - 2, 5); ctx.fillStyle = '#b4ae9e'; ctx.fillRect(x + 1, y + 1, w - 2, 1); ctx.fillStyle = '#5c5850'; ctx.fillRect(x + 1, y + 5, w - 2, 1); return; }
    if (style === 'lift') { ctx.fillStyle = '#1b1310'; ctx.fillRect(x, y, w, 6); ctx.fillStyle = '#4a4a52'; ctx.fillRect(x + 1, y + 1, w - 2, 4); ctx.fillStyle = '#7a7a84'; ctx.fillRect(x + 1, y + 1, w - 2, 1); for (let i = 3; i < w - 2; i += 6) { ctx.fillStyle = '#2a2a30'; ctx.fillRect(x + i, y + 2, 1, 2); } return; }
    // дъска
    ctx.fillStyle = '#1b1310'; ctx.fillRect(x, y, w, 6);
    ctx.fillStyle = wood[2]; ctx.fillRect(x + 1, y + 1, w - 2, 4);
    ctx.fillStyle = wood[3]; ctx.fillRect(x + 1, y + 1, w - 2, 1);
    ctx.fillStyle = wood[1]; for (let i = 6; i < w - 2; i += 8) ctx.fillRect(x + i, y + 1, 1, 4);
  }
  P.drawMech = function (ctx, cam, layer) {
    const X = (v) => R(v - cam.x), Y = (v) => R(v - cam.y), VW = H.VW;
    if (layer === 0) {
      // воденично колело: обръч и спици зад стъпалата
      const wheels = new Set();
      for (const m of this.movers) if (m.path === 'circle' && m.style === 'wheel' && !wheels.has(m.x + ',' + m.y)) {
        wheels.add(m.x + ',' + m.y);
        const cx = X(m.x * T + 8), cy = Y(m.y * T + 8), r = m.r * T, rot = (m.t / m.period + (m.phase || 0)) * TAU;
        if (cx < -r - 20 || cx > VW + r + 20) continue;
        for (let i = 0; i < 8; i++) { const a = rot + (i * TAU) / 8; for (let s = 0; s < r; s += 2) { ctx.fillStyle = s % 4 ? '#5a3a22' : '#3a2416'; ctx.fillRect(R(cx + Math.cos(a) * s) - 1, R(cy + Math.sin(a) * s) - 1, 2, 2); } }
        for (let a = 0; a < TAU; a += 0.03) { ctx.fillStyle = '#1b1310'; ctx.fillRect(R(cx + Math.cos(a) * r) - 2, R(cy + Math.sin(a) * r) - 2, 4, 4); }
        for (let a = 0; a < TAU; a += 0.03) { ctx.fillStyle = '#7a5232'; ctx.fillRect(R(cx + Math.cos(a) * r) - 1, R(cy + Math.sin(a) * r) - 1, 2, 2); }
        ctx.fillStyle = '#1b1310'; ctx.fillRect(cx - 4, cy - 4, 8, 8); ctx.fillStyle = '#6a6a74'; ctx.fillRect(cx - 3, cy - 3, 6, 6);
        // вода, която пада от лопатките
        for (let i = 0; i < 6; i++) { const a = rot * 0.5 + i; ctx.fillStyle = 'rgba(159,210,216,0.6)'; ctx.fillRect(R(cx + r * 0.9) - (i & 1), R(cy - r * 0.3 + ((this.frame * 2 + i * 9) % 40)), 1, 3); }
      }
      for (const m of this.movers) {
        const x = X(m.px), y = Y(m.py);
        if (x < -m.pw - 40 || x > VW + 40) continue;
        // белези: на мостчето и на неподвижния ръб (markX); съвпадат, когато разстоянието е най-малко
        if (m.markX !== undefined) { const mx = X(m.markX * T), my = Y(m.markY * T); ctx.fillStyle = '#c0302a'; ctx.fillRect(mx - 1, my - 6, 3, 6); ctx.fillRect(m.markSide < 0 ? x : x + m.pw - 3, y - 6, 3, 6); }
        // въжета на висящото мостче
        if (m.path === 'swing') {
          const ax = X(m.x * T + 8), ay = Y(m.y * T), n = Math.ceil(Math.hypot(x - ax, y - ay));
          for (let i = 0; i <= n; i++) { const yy = R(ay + (y - ay) * i / n); ctx.fillStyle = i % 4 ? '#a8865a' : '#6a4a2a'; ctx.fillRect(R(ax - 3 + (x + 2 - ax + 3) * i / n), yy, 1, 1); ctx.fillRect(R(ax + 3 + (x + m.pw - 3 - ax - 3) * i / n), yy, 1, 1); }
          ctx.fillStyle = '#1b1310'; ctx.fillRect(ax - 5, ay - 2, 11, 4); ctx.fillStyle = '#5a3a22'; ctx.fillRect(ax - 4, ay - 1, 9, 2);
        }
        // въжето на сала: опънато над реката, салът виси на него с макара
        if (m.style === 'raft') {
          const rx0 = X(m.x * T - 8), rx1 = X((m.x + (m.dx || 0)) * T + m.pw + 8), ry = Y(m.y * T - 46);
          ctx.fillStyle = '#5a3a22'; for (let xx = Math.max(0, rx0); xx <= Math.min(VW, rx1); xx++) { const k = (xx - rx0) / Math.max(1, rx1 - rx0); ctx.fillRect(xx, R(ry + Math.sin(k * Math.PI) * 5), 1, 1); }
          const k = (x + m.pw / 2 - rx0) / Math.max(1, rx1 - rx0), ty = R(ry + Math.sin(k * Math.PI) * 5);
          ctx.fillStyle = '#c9a86a'; for (let yy = ty; yy < y; yy += 2) { ctx.fillRect(x + 3, yy, 1, 1); ctx.fillRect(x + m.pw - 4, yy, 1, 1); }
          ctx.fillStyle = '#1b1310'; ctx.fillRect(R(x + m.pw / 2) - 3, ty - 2, 6, 5); ctx.fillStyle = '#6a6a74'; ctx.fillRect(R(x + m.pw / 2) - 2, ty - 1, 4, 3);
        }
        // вериги на асансьора
        if (m.style === 'lift') { ctx.fillStyle = '#4a4a52'; for (let yy = y - 120; yy < y; yy += 3) { ctx.fillRect(x + 2, yy, 1, 2); ctx.fillRect(x + m.pw - 3, yy, 1, 2); } }
        if (m.style === 'wheel') { ctx.fillStyle = '#1b1310'; ctx.fillRect(x, y, m.pw, 5); ctx.fillStyle = '#8a6040'; ctx.fillRect(x + 1, y + 1, m.pw - 2, 3); ctx.fillStyle = '#b08a5a'; ctx.fillRect(x + 1, y + 1, m.pw - 2, 1); continue; }
        plank(ctx, x, y, m.pw, m.style === 'bridge' ? 'plank' : m.style, this.frame);
      }
      // подвижни мостове: въртят се около оста
      for (const br of this.bridges) {
        const ax = X(br.x * T + (br.dir > 0 ? T : 0)), ay = Y(br.y * T), len = br.len * T, ang = (1 - br.a) * Math.PI / 2;
        if (ax < -len - 20 || ax > VW + len + 20) continue;
        const ex = ax + br.dir * Math.cos(ang) * len, ey = ay - Math.sin(ang) * len;
        const n = Math.ceil(len / 2);
        for (let i = 0; i <= n; i++) { const px = R(ax + (ex - ax) * i / n), py = R(ay + (ey - ay) * i / n); ctx.fillStyle = '#1b1310'; ctx.fillRect(px - 1, py - 1, 3, 7); ctx.fillStyle = (i >> 2) % 2 ? '#7a5232' : '#8a6040'; ctx.fillRect(px, py, 1, 5); }
        // вериги към стената
        ctx.fillStyle = '#4a4a52'; for (let i = 0; i < 20; i++) ctx.fillRect(R(ex + (ax - br.dir * 4 - ex) * i / 20), R(ey + (ay - 40 - ey) * i / 20), 1, 1);
      }
    } else {
      // водни струи от водопада
      for (const s of this.streams || []) {
        if (s.state === 'off') continue;
        const x = X(s.x * T), y0 = Y(s.y * T), y1 = Y(s.y1 * T), w = s.w * T;
        if (x > VW || x + w < 0) continue;
        if (s.state === 'thin') { ctx.fillStyle = 'rgba(200,236,240,0.65)'; for (let y = y0; y < y1; y += 2) ctx.fillRect(x + w / 2 - 1 + ((y >> 3) & 1), y, 2, 2); continue; }
        for (let y = y0; y < y1; y++) for (let i = 0; i < w; i += 2) { const n = ((y + this.frame * 3 + i * 7) % 13); ctx.fillStyle = n < 3 ? '#ffffff' : n < 8 ? 'rgba(180,226,232,0.85)' : 'rgba(120,190,200,0.75)'; ctx.fillRect(x + i, y, 2, 1); }
        ctx.fillStyle = '#ffffff'; for (let i = -4; i < w + 4; i += 3) ctx.fillRect(x + i, y1 - 2 - ((i + this.frame) % 3), 2, 2);
      }
      // прииждаща вода (пред героя)
      for (const w of this.tides) {
        const x0 = X(w.x0 * T), x1 = X((w.x1 + 1) * T), y = Y(w.level), yb = Y(w.low * T + T);
        if (x1 < 0 || x0 > VW || yb <= y) continue;
        ctx.fillStyle = 'rgba(45,106,122,0.72)'; ctx.fillRect(x0, y + 2, x1 - x0, yb - y);
        for (let x = Math.max(0, x0); x < Math.min(VW, x1); x++) {
          const wv = Math.sin((x + cam.x) * 0.2 + this.time * 4);
          ctx.fillStyle = w.warn ? '#ffffff' : wv > 0.6 ? '#e8f6f4' : '#9fd2d8'; ctx.fillRect(x, y + (wv > 0 ? 0 : 1), 1, 2);
        }
      }
      // лавина: стена от сняг, която се търкаля по склона
      for (const a of this.avalanches) {
        if (a.state !== 'wave' || a.front === null) continue;
        const fx = X(a.front);
        if (fx < -120 || fx > VW + 120) continue;
        for (let i = 0; i < 90; i += 3) {
          const wx = a.front - a.dir * i, gy = Y(this.surfaceAt(wx)), hh = Math.max(4, 46 - i * 0.45) * (0.8 + 0.2 * Math.sin(i + this.time * 9));
          for (let j = 0; j < hh; j += 3) { ctx.fillStyle = (i + j + this.frame) % 9 < 3 ? '#c8d6e8' : '#f4f8fc'; ctx.fillRect(X(wx) - 2 + ((j * 7) % 5), gy - j - 3, 4, 3); }
        }
      }
    }
  };
  // частица от вятъра (рисува се от game.js чрез типа 'streak')
  H.drawStreak = function (ctx, q, x, y) { const a = Math.min(1, (q.life / q.max) * 1.6); ctx.fillStyle = 'rgba(250,252,255,' + (0.75 * a).toFixed(2) + ')'; ctx.fillRect(Math.min(x, x - 16 * q.dir), y, 16, 1); ctx.fillStyle = 'rgba(250,252,255,' + (0.35 * a).toFixed(2) + ')'; ctx.fillRect(Math.min(x - 16 * q.dir, x - 26 * q.dir), y + 1, 10, 1); };
})();
