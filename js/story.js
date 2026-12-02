// Хайдути - сюжетът в нивата: тригери (задача, субтитри, разговори, събития), прочетени реплики отделно
// от сюжетните подцели, сюжетни предмети (конец, ромб, бележка, карта), рушащи се дъски, предмети в
// сцената, фенери на патрулите, изход с условие. Зарежда се след mechanics.js.
'use strict';
(function () {
  const H = window.H, T = 16, PH = 38;
  const sfx = (n, o) => H.sfx && H.sfx(n, o);
  const P = H.Game.prototype, R = Math.round;

  // ---------- начало и общи помощници ----------
  P.initStory = function () {
    const lv = this.lv;
    this.subs = []; this.seen = new Set(); this.task = null; this.taskT = 0;
    this.trigs = (lv.trigs || []).map((t, i) => Object.assign({ id: 't' + i }, t));
    if (lv.story) this.flags.radaAuto = true; // в сюжетните нива Рада говори само чрез тригерите
    if (lv.task) this.setTask(lv.task, true);
    this.initRaid();
  };
  // всички изброени флагове (сюжетни подцели) са изпълнени
  P.has = function (need) { return !need || [].concat(need).every((f) => this.flags[f]); };
  P.setTask = function (text, silent) { if (this.task === text) return; this.task = text; this.taskT = 0; if (!silent) sfx('blip'); };
  // кратки реплики по време на ход: субтитри, управлението остава активно
  P.queueSubs = function (lines, key) {
    if (key) { if (this.seen.has(key)) return; this.seen.add(key); }
    let d = 0;
    for (const l of lines) {
      const s = { who: l.who, name: l.name || NAMES[l.who] || '', text: H.keyText(l.text), t: Math.max(130, l.text.length * 4), age: 0 };
      this.later(d, () => { this.subs.push(s); sfx('blip', { who: l.who }); });
      d += s.t;
    }
  };
  const NAMES = { stoyan: 'Стоян', rada: 'Рада', sava: 'Сава', guard: 'Пазачът', bashi: 'Башибозук', sultan: 'Султанът' };
  H.STORY_NAMES = NAMES;

  // ---------- тригери от данните на нивото ----------
  // { x, x2?, near?, y?, h?, ground?, need?, not?, task?, sub?: [...], dialog?: [...], flag?, toast?, pan?: [x, y, t],
  //   whistle?: id на NPC, clear?: [x0, y0, x1, y1], patrol?: { id, range }, gone?: id, cheer?: id }
  P.updateStory = function () {
    const p = this.player, b = p.b, feet = b.y + PH;
    for (const t of this.trigs) {
      if (t.done || p.dead || (t.after && this.frame < t.after)) continue;
      if (!this.has(t.need) || (t.not && this.flags[t.not])) continue;
      if (t.near !== undefined ? Math.abs(p.cx - (t.x * T + 8)) > t.near * T : p.cx < t.x * T) continue;
      if (t.x2 !== undefined && p.cx > (t.x2 + 1) * T) continue;
      if (t.y !== undefined && (feet > t.y * T + 4 || feet < (t.y - (t.h || 2)) * T)) continue;
      if (t.ground && !b.onGround) continue;
      if (t.dialog && this.dialog) continue;
      t.done = true;
      this.fireTrig(t);
    }
    if (this.subs.length) { const s = this.subs[0]; if (++s.age > s.t) this.subs.shift(); }
    if (this.climb) this.updateClimb();
    // първият сняг след моста
    if (this.flags.snowFx && this.frame % 2 === 0) this.particles.push({ x: this.cam.x + Math.random() * (H.VW + 80), y: this.cam.y - 4, vx: -0.5 + Math.random() * 0.3, vy: 0.5 + Math.random() * 0.6, life: 420, max: 420, type: 'snow', big: Math.random() < 0.25 });
    if (this.taskT < 999) this.taskT++;
    if (this.raid) this.updateRaid();
  };
  P.fireTrig = function (t) {
    const after = () => this.trigEffects(t);
    // разговорът се чете веднъж в опита; след огнище се пропуска, а събитието му пак се случва
    if (t.dialog && !this.seen.has(t.id)) { this.seen.add(t.id); this.startDialog(t.dialog, after); return; }
    if (t.sub) this.queueSubs(t.sub, t.id);
    after();
  };
  P.trigEffects = function (t) {
    const lv = this.lv;
    if (t.flag) for (const f of [].concat(t.flag)) this.flags[f] = true;
    if (t.task) this.setTask(t.task);
    if (t.toast) this.toast(t.toast, 240);
    if (t.pan) this.panTo(t.pan[0] * T + 8, t.pan[1] * T, t.pan[2] || 110);
    if (t.whistle) this.npcWhistle(t.whistle);
    if (t.fill) { const [x0, y0, x1, y1, ch] = t.fill; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) lv.setTile(x, y, ch === '=' || !ch ? 2 : 1); sfx('door'); }
    if (t.snow) this.flags.snowFx = true;
    if (t.clear) { const [x0, y0, x1, y1] = t.clear; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) lv.setTile(x, y, 0); this.dust((x0 + x1 + 1) * 8, (y1 + 1) * T, 10); sfx('door'); }
    if (t.patrol) { const g = this.patrols.find((q) => q.e.id === t.patrol.id); if (g && !g.down) { g.r0 = t.patrol.range[0] * T; g.r1 = (t.patrol.range[1] + 1) * T - g.w; g.l0 = Math.min(g.l0, g.r0); g.l1 = Math.max(g.l1, g.r1); g.home = H.clamp(g.home, g.r0, g.r1); if (g.ranges0) { g.ranges0 = [g.r0, g.r1, g.l0, g.l1]; g.home0 = g.home; } } }
    if (t.gone) for (const id of [].concat(t.gone)) { const e = this.ents.find((q) => q.id === id); if (e) e.gone = true; }
    if (t.runners) for (const r of t.runners) this.ents.push({ type: 'runner', id: r.id, spr: r.spr, px: r.x * T + 8, py: r.y * T, ft: 0, dir: r.to < r.x ? -1 : 1, spd: r.spd || 2, stopX: r.to !== undefined ? r.to * T + 8 : undefined, hide: r.hide, bucket: r.bucket, stopAnim: r.stopAnim });
    if (t.face) for (const id of [].concat(t.face)) { const g = this.patrols.find((q) => q.e.id === id); if (g && !g.down) g.hear(this, this.player.cx); }
    if (t.say) { const n = this.ents.find((q) => q.id === t.say[0]); if (n) this.say(n, t.say[1], t.say[2] || 160); }
    if (t.anim) { const n = this.ents.find((q) => q.id === t.anim[0]); if (n) { n.anim = t.anim[1]; n.ft = 0; n.keepAnim = true; } }
    if (t.breakJug) {
      const j = this.ents.find((q) => q.id === t.breakJug);
      if (j && !j.broken) { j.broken = true; sfx('shatter'); for (let i = 0; i < 8; i++) this.particles.push({ x: j.px, y: j.py - 6, vx: (Math.random() - 0.5) * 2.4, vy: -1.5 - Math.random() * 1.5, life: 30, max: 30, type: 'spark', g: 0.2, col: i & 1 ? '#b0603a' : '#8ab8e8' }); }
    }
    if (t.mover) for (const m of this.movers || []) if (m.ctrl === t.mover) { m.target = 1; m.backT = 0; }
    if (t.finish && !this.done) this.later(t.finish, () => { if (!this.done) this.finish(); });
    if (t.cheer) { const e = this.ents.find((q) => q.id === t.cheer); if (e) { e.anim = 'cheer'; e.ft = 0; } }
  };
  // NPC свири, за да отклони най-близкия патрул (Рада в 1.1)
  P.npcWhistle = function (id) {
    const n = this.ents.find((e) => e.id === id);
    if (!n) return;
    sfx('whistle'); n.anim = 'wave'; n.ft = 0;
    for (let i = 0; i < 4; i++) this.later(i * 5, () => this.particles.push({ x: n.px + (Math.random() - 0.5) * 6, y: n.py - 54, vx: (Math.random() - 0.5) * 0.6, vy: -0.7 - Math.random() * 0.4, life: 60, max: 60, type: 'note' }));
    this.particles.push({ x: n.px, y: n.py - 40, life: 40, max: 40, type: 'ring' });
    let best = null, bd = 680;
    for (const g of this.patrols) { if (g.down) continue; const d = Math.abs(g.cx - n.px); if (d < bd) { bd = d; best = g; } }
    if (best) best.hear(this, n.px);
  };

  // ---------- изход: зона с височина, условие, или врата с E ----------
  P.atExit = function (ex) {
    const p = this.player, feet = p.b.y + PH;
    if (ex.door || p.cx < ex.px) return false;
    if (ex.h !== undefined && (feet > ex.y * T + 4 || feet < (ex.y - ex.h) * T)) return false;
    if (ex.need && !this.has(ex.need)) { this.exitWarn(ex); return false; }
    return true;
  };
  P.exitWarn = function (ex) { if ((this.exitWarnT || 0) < this.frame) { this.exitWarnT = this.frame + 240; this.toast(ex.needMsg || 'Още не е време да тръгваш.', 200); sfx('deny'); } };
  const interact0 = P.interact;
  P.interact = function () {
    const p = this.player, ex = this.ents.find((e) => e.type === 'exit' && e.door);
    if (ex && Math.abs(p.cx - (ex.px + 8)) < 22 && Math.abs(p.b.y + PH - ex.y * T) < 20) {
      if (!this.has(ex.need)) { this.exitWarn(ex); return; }
      p.actT = 16;
      if (ex.climb) { this.startClimb(ex); return; }
      if (!this.done) this.finish();
      return;
    }
    return interact0.call(this);
  };

  // ---------- нови обекти ----------
  const spawn0 = P.spawn;
  P.spawn = function (e) {
    if (e.type === 'clue' || e.type === 'prop' || e.type === 'crumble') {
      const o = Object.assign({}, e);
      o.px = e.x * T + 8; o.py = e.y * T; o.t = 0;
      if (e.type === 'crumble') { o.w = e.w || 3; o.state = 'ok'; o.back = 0; for (let i = 0; i < o.w; i++) this.lv.setTile(e.x + i, e.y, 2); }
      this.ents.push(o);
      return o;
    }
    return spawn0.call(this, e);
  };
  const update0 = P.updateEnt;
  P.updateEnt = function (e) {
    if (e.showIf && !this.flags[e.showIf]) return;
    if (e.hideIf && this.flags[e.hideIf]) return;
    const p = this.player;
    switch (e.type) {
      case 'clue': {
        e.t++;
        if (e.taken) return;
        if (Math.abs(p.cx - e.px) < 14 && p.b.y < e.py && p.b.y + PH > e.py - 18) {
          e.taken = true; e.gone = true;
          if (e.flag) this.flags[e.flag] = true;
          sfx('secret'); this.sparkle(e.px, e.py - 8, 12, e.kind === 'thread' ? '#ff6a5a' : e.kind === 'rhomb' ? '#7ab0ff' : '#f2e4a0');
          if (e.msg) this.toast(e.msg, 240);
          if (e.dialog) this.startDialog(e.dialog, () => { if (e.task) this.setTask(e.task); });
          else { if (e.sub) this.queueSubs(e.sub); if (e.task) this.setTask(e.task); }
        }
        return;
      }
      case 'prop': e.t++; if (e.kind === 'chain' && e.flag) e.tight = !!this.flags[e.flag]; if (e.kind === 'flag') { const w = (this.winds || [])[e.wind || 0]; if (w) { e.state = w.state; e.dir = w.dir; } } return;
      case 'crumble': {
        e.t++;
        const on = p.b.onGround && Math.abs(p.b.y + PH - e.y * T) < 2 && p.b.x + 12 > e.x * T && p.b.x < (e.x + e.w) * T;
        if (e.state === 'ok' && on) { e.state = 'shake'; e.st = 0; sfx('creak'); }
        if (e.state === 'shake') {
          if (++e.st % 14 === 0) sfx('creak');
          if (e.st > (e.hold || 46)) {
            e.state = 'down'; e.back = 420; sfx('crack'); this.shake = Math.max(this.shake, 3);
            for (let i = 0; i < e.w; i++) this.lv.setTile(e.x + i, e.y, 0);
            for (let i = 0; i < 10; i++) this.particles.push({ x: (e.x + Math.random() * e.w) * T, y: e.y * T + 2, vx: (Math.random() - 0.5) * 1.4, vy: Math.random() * 0.6, life: 50, max: 50, type: 'spark', g: 0.2, col: i & 1 ? '#7a5232' : '#5a3a22' });
          }
        }
        if (e.state === 'down' && --e.back <= 0) {
          const over = p.b.x + 12 > e.x * T && p.b.x < (e.x + e.w) * T && Math.abs(p.b.y + PH - e.y * T) < 40;
          if (!over) { e.state = 'ok'; for (let i = 0; i < e.w; i++) this.lv.setTile(e.x + i, e.y, 2); } else e.back = 30;
        }
        return;
      }
      case 'gate':
        if (e.cycle) {
          const u = ((this.frame / e.cycle) + (e.phase || 0)) % 1;
          e.warn = u > 0.42 && u < 0.5;
          e.target = u < 0.5 ? 1 : 0;
          e.speed = e.speed || 0.05;
          if (e.warn && this.frame % 12 === 0) sfx('chain', { soft: true });
          // ако решетката падне върху Стоян, го изтласква встрани и боли
          if (e.raise < 0.5 && e.cleared === false && !p.dead) {
            const x0 = e.x * T, top = (e.y - (e.h || 3)) * T, bot = e.y * T;
            if (p.b.x + 12 > x0 && p.b.x < x0 + T && p.b.y + PH > top && p.b.y < bot) { p.b.x = p.cx < x0 + 8 ? x0 - 12 : x0 + T; this.hurtPlayer(x0 + 8, 'решетката'); }
          }
        }
        break;
      case 'rada': if (this.lv.story) { e.ft++; e.dir = p.cx < e.px ? -1 : 1; return; } break;
      case 'npc':
        if (e.anim === 'wave' && e.ft > 90 && !e.keepAnim) e.anim = e.anim0 || 'idle';
        // търговецът бута количката си (движеща се площадка със същия id)
        if (e.follow) { const m = (this.movers || []).find((q) => q.id === e.follow); if (m) { const tx = m.px - 8 + (m.mvx < 0 ? m.pw + 16 : 0); e.dir = m.mvx < 0 ? -1 : 1; e.anim = Math.abs(m.mvx) > 0.05 ? 'run' : 'idle'; e.px = tx; } }
        break;
    }
    return update0.call(this, e);
  };
  const openCell0 = P.openCell;
  P.openCell = function (c) {
    openCell0.call(this, c);
    if (c.line) { this.speech = this.speech.filter((s) => s.who !== c); this.say(c, c.line, 200); }
    if (c.flag) this.flags[c.flag] = true;
    if (this.freed >= this.cellsTotal) this.flags.allFreed = true;
    if (c.toX !== undefined) this.later(90, () => { c.out = 300; this.ents.push({ type: 'runner', spr: c.spr, px: c.px, py: c.py, ft: 0, dir: c.toX * T < c.px ? -1 : 1, spd: 2, stopX: c.toX * T + 8 }); });
  };
  const talkRada0 = P.talkRada;
  P.talkRada = function (r) {
    if (this.lv.story) { if (r.say) this.say(r, r.say, 150); return; }
    return talkRada0.call(this, r);
  };
  // при връщане до огнище опасните цикли започват от безопасната си фаза, а рушащите се дъски се връщат
  const respawn0 = P.respawn;
  P.respawn = function (full) {
    respawn0.call(this, full);
    for (const w of this.tides || []) { w.t = 0; w.warned = false; }
    for (const w of this.winds || []) w.t = 0;
    for (const a of this.avalanches || []) a.t = 0;
    for (const e of this.ents) if (e.type === 'crumble' && e.state !== 'ok') { e.state = 'ok'; for (let i = 0; i < e.w; i++) this.lv.setTile(e.x + i, e.y, 2); }
    this.subs = [];
    if (this.raid) this.respawnRaid();
  };

  // ---------- рисуване ----------
  const draw0 = P.drawEnt;
  P.drawEnt = function (ctx, cam, e, layer) {
    if (e.showIf && !this.flags[e.showIf]) return;
    if (e.hideIf && this.flags[e.hideIf]) return;
    const X = (v) => R(v - cam.x), Y = (v) => R(v - cam.y);
    switch (e.type) {
      case 'clue': if (layer === 1 && !e.taken) drawClue(ctx, X(e.px), Y(e.py - 6 + Math.sin(this.time * 3) * 1.5), e.kind, this.frame); return;
      case 'prop': if (layer === (e.front ? 2 : 0)) drawProp(ctx, X(e.x * T), Y(e.y * T), e, this.time); return;
      case 'crumble': {
        if (layer !== 0) return;
        if (e.look === 'tiles') { drawLooseTiles(ctx, X, Y, e, this.frame); return; }
        if (e.state === 'down') return;
        const sh = e.state === 'shake' ? ((e.st >> 1) & 1 ? 1 : -1) : 0, sag = e.state === 'shake' ? Math.min(3, e.st / 12) : 0;
        if (e.look === 'log' || e.look === 'slab') {
          // накланящ се ствол или ронлива каменна плоча
          const tilt = e.state === 'shake' ? Math.min(6, e.st / 6) : 0, wd = e.w * T;
          for (let i = 0; i < wd; i++) {
            const x = X(e.x * T + i) + sh, y = Y(e.y * T) + R((i / wd - 0.5) * tilt);
            if (e.look === 'log') { ctx.fillStyle = '#1b1310'; ctx.fillRect(x, y - 1, 1, 9); ctx.fillStyle = i % 9 < 2 ? '#5a3a22' : '#7a5232'; ctx.fillRect(x, y, 1, 7); ctx.fillStyle = '#9a6c44'; ctx.fillRect(x, y, 1, 2); }
            else { ctx.fillStyle = '#1b1310'; ctx.fillRect(x, y - 1, 1, 8); ctx.fillStyle = i % 11 < 1 ? '#4a4e54' : '#7b8086'; ctx.fillRect(x, y, 1, 6); ctx.fillStyle = '#a2a6aa'; ctx.fillRect(x, y, 1, 1); }
          }
          if (e.state === 'shake' && this.frame % 4 === 0) this.particles.push({ x: e.x * T + Math.random() * wd, y: e.y * T + 6, vx: 0, vy: 1, life: 20, max: 20, type: 'dust' });
          return;
        }
        for (let i = 0; i < e.w; i++) {
          const x = X((e.x + i) * T) + sh, y = Y(e.y * T) + R(Math.sin(((i + 0.5) / e.w) * Math.PI) * sag);
          ctx.fillStyle = '#1b1310'; ctx.fillRect(x, y, T, 6);
          ctx.fillStyle = '#8a6040'; ctx.fillRect(x + 1, y + 1, T - 2, 4);
          ctx.fillStyle = '#b08a5a'; ctx.fillRect(x + 1, y + 1, T - 2, 1);
          // пукнатини: видим знак, че дъската е хлабава
          ctx.fillStyle = '#3a2416'; ctx.fillRect(x + 5 + (i % 2) * 4, y + 2, 1, 3); ctx.fillRect(x + 6 + (i % 2) * 4, y + 3, 2, 1);
        }
        return;
      }
      case 'gate':
        if (layer === 2 && e.cycle) {
          // опъната верига над решетката: следващото падане идва
          const x = X(e.x * T + 8), y = Y((e.y - (e.h || 3)) * T);
          ctx.fillStyle = e.warn ? (this.frame % 8 < 4 ? '#ff6a4a' : '#c9a24a') : '#6a6a74';
          for (let j = 0; j < 40; j += 3) ctx.fillRect(x - 1 + (e.warn ? 0 : R(Math.sin(j * 0.3) * 2)), y - 40 + j, 2, 2);
        }
        break;
      case 'exit':
        if (layer === 1 && e.door) { drawExitDoor(ctx, X(e.px), Y(e.y * T), e, this.time); return; }
        if (layer === 1 && e.h !== undefined) { const a = H.ICON.arrow; ctx.save(); ctx.translate(X(e.px + 8), Y(e.y * T - 52 + Math.sin(this.time * 4) * 2)); ctx.rotate(-Math.PI / 2); ctx.drawImage(a.c, -a.w / 2, -a.h / 2); ctx.restore(); return; }
        break;
    }
    return draw0.call(this, ctx, cam, e, layer);
  };
  // пропукани керемиди по билото: огъват се и падат, остава тъмна дупка в покрива
  function drawLooseTiles(ctx, X, Y, e, frame) {
    const w = e.w * T, x0 = X(e.x * T), y0 = Y(e.y * T);
    if (e.state === 'down') {
      ctx.fillStyle = '#1a0e0a'; ctx.fillRect(x0 + 1, y0 - 1, w - 2, 12);
      ctx.fillStyle = '#3a2418'; for (let i = 3; i < w - 2; i += 6) ctx.fillRect(x0 + i, y0 - 1, 2, 12);
      ctx.fillStyle = '#a8402a'; for (let i = 0; i < w; i += 5) ctx.fillRect(x0 + i, y0 + 10 + (i % 2), 3, 2);
      return;
    }
    const sh = e.state === 'shake' ? ((e.st >> 1) & 1 ? 1 : -1) : 0, sag = e.state === 'shake' ? Math.min(3, e.st / 12) : 0;
    for (let i = 0; i < w; i += 6) {
      const x = x0 + i + sh, y = y0 - 1 + R(Math.sin(((i + 3) / w) * Math.PI) * sag) + ((i / 6) % 2);
      ctx.fillStyle = '#2e120c'; ctx.fillRect(x, y, 6, 6);
      ctx.fillStyle = (i / 6) % 3 === 1 ? '#a8402a' : '#cc5a36'; ctx.fillRect(x, y, 5, 5);
      ctx.fillStyle = '#e88050'; ctx.fillRect(x, y, 5, 1);
    }
    // пукнатини: видимият знак, че керемидите са хлабави
    ctx.fillStyle = '#2e120c'; for (let i = 4; i < w; i += 11) { ctx.fillRect(x0 + i + sh, y0 + 1, 1, 3); ctx.fillRect(x0 + i + 1 + sh, y0 + 3, 2, 1); }
    if (e.state === 'shake' && frame % 6 === 0) { ctx.fillStyle = '#cc5a36'; ctx.fillRect(x0 + ((frame * 7) % w), y0 + 6 + (frame % 4), 2, 2); }
  }
  function drawClue(ctx, x, y, kind, frame) {
    if (kind === 'thread') {
      // късче червен пояс
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 5, y - 3, 11, 6);
      for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 3 ? '#d42a2a' : '#ff7a6e'; ctx.fillRect(x - 4 + i, y - 1 + ((i >> 1) & 1), 1, 2); }
    } else if (kind === 'rhomb') {
      // бяло платно с пришит син ромб (шевицата на Неда)
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 6, y - 6, 13, 11); ctx.fillStyle = '#efe8d8'; ctx.fillRect(x - 5, y - 5, 11, 9);
      ctx.fillStyle = '#2a4a9a'; for (let k = 0; k < 4; k++) { ctx.fillRect(x - k, y - 4 + k, k * 2 + 1, 1); ctx.fillRect(x - k, y + 2 - k, k * 2 + 1, 1); }
      ctx.fillStyle = '#c0302a'; ctx.fillRect(x, y - 1, 1, 1);
    } else if (kind === 'note') {
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 6, y - 5, 12, 10); ctx.fillStyle = '#ece2c8'; ctx.fillRect(x - 5, y - 4, 10, 8);
      ctx.fillStyle = '#8a7a5a'; ctx.fillRect(x - 3, y - 2, 6, 1); ctx.fillRect(x - 3, y, 5, 1); ctx.fillStyle = '#b8322a'; ctx.fillRect(x + 1, y + 1, 3, 3);
    } else {
      // навита карта
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 7, y - 4, 14, 8); ctx.fillStyle = '#e4d2aa'; ctx.fillRect(x - 6, y - 3, 12, 6);
      ctx.fillStyle = '#a8885a'; ctx.fillRect(x - 6, y - 3, 2, 6); ctx.fillRect(x + 4, y - 3, 2, 6); ctx.fillStyle = '#c0302a'; ctx.fillRect(x - 1, y - 3, 2, 6);
    }
    if (frame % 60 < 6) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 3, y - 4, 1, 1); }
  }
  // предмети в сцената, нарисувани с код (лесно заменими)
  function drawProp(ctx, x, y, e, time) {
    const k = e.kind;
    if (k === 'jug' && e.broken) {
      ctx.fillStyle = '#5a8ac0'; ctx.fillRect(x - 1, y - 1, 20, 1); ctx.fillStyle = '#8ab8e8'; ctx.fillRect(x + 3, y - 1, 7, 1);
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x + 2, y - 4, 6, 4); ctx.fillRect(x + 10, y - 3, 5, 3);
      ctx.fillStyle = '#b0603a'; ctx.fillRect(x + 3, y - 3, 4, 2); ctx.fillRect(x + 11, y - 2, 3, 1); ctx.fillStyle = '#d08050'; ctx.fillRect(x + 3, y - 3, 1, 1);
    } else if (k === 'jug') {
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x + 4, y - 12, 9, 12); ctx.fillStyle = '#b0603a'; ctx.fillRect(x + 5, y - 10, 7, 9); ctx.fillStyle = '#d08050'; ctx.fillRect(x + 6, y - 9, 2, 6);
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x + 6, y - 14, 5, 3); ctx.fillStyle = '#b0603a'; ctx.fillRect(x + 7, y - 13, 3, 2); ctx.fillRect(x + 12, y - 9, 2, 4);
    } else if (k === 'laundry') {
      // простряно пране между два кола
      const w = (e.w || 4) * T;
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(x, y - 40, 2, 40); ctx.fillRect(x + w - 2, y - 40, 2, 40);
      for (let i = 0; i < w; i++) { ctx.fillStyle = '#c9a86a'; ctx.fillRect(x + i, y - 38 + R(Math.sin((i / w) * Math.PI) * 4), 1, 1); }
      const cols = ['#efe8d8', '#c0302a', '#2a4a7a', '#e8d070', '#efe8d8'];
      for (let i = 0; i < Math.floor(w / 14); i++) {
        const cx = x + 6 + i * 14, cy = y - 37 + R(Math.sin(((cx - x) / w) * Math.PI) * 4), sw = R(Math.sin(time * 2 + i) * 1.5);
        ctx.fillStyle = '#1b1310'; ctx.fillRect(cx - 1 + sw, cy, 10, 14); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(cx + sw, cy + 1, 8, 12);
      }
    } else if (k === 'baskets') {
      for (let i = 0; i < (e.n || 2); i++) { const bx = x + i * 13; ctx.fillStyle = '#1b1310'; ctx.fillRect(bx, y - 11, 12, 11); ctx.fillStyle = '#a8803a'; ctx.fillRect(bx + 1, y - 10, 10, 9); ctx.fillStyle = '#7a5a26'; for (let j = 0; j < 3; j++) ctx.fillRect(bx + 1, y - 9 + j * 3, 10, 1); ctx.fillStyle = e.fill || '#c0302a'; ctx.fillRect(bx + 2, y - 12, 8, 2); }
    } else if (k === 'ladder') {
      const h = (e.h || 4) * T;
      ctx.fillStyle = '#3a2416'; ctx.fillRect(x + 2, y - h, 2, h); ctx.fillRect(x + 12, y - h, 2, h);
      ctx.fillStyle = '#8a6040'; for (let j = 4; j < h; j += 7) ctx.fillRect(x + 2, y - j, 12, 2);
    } else if (k === 'cloth') {
      // окачено платно; e.seam - липсващ долен шев (подсказка за тайна)
      const w = (e.w || 2) * T, h = (e.h || 3) * T;
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - 1, y - h - 2, w + 2, 2);
      for (let i = 0; i < w; i++) { const wav = R(Math.sin(time * 1.5 + i * 0.3) * 1); ctx.fillStyle = (i >> 2) % 2 ? (e.col || '#8a2a22') : (e.col2 || '#a8382a'); ctx.fillRect(x + i, y - h, 1, h - 2 + wav - (e.seam && i > w * 0.3 && i < w * 0.7 ? 6 : 0)); }
      ctx.fillStyle = '#e0b040'; for (let i = 2; i < w; i += 6) ctx.fillRect(x + i, y - h + 4, 2, 2);
    } else if (k === 'chain') {
      // верига от лоста към механизма: отпусната, докато флагът не е вдигнат
      const x1 = (e.x2 - e.x) * T, y1 = (e.y2 - e.y) * T, taut = e.tight, n = Math.ceil(Math.hypot(x1, y1) / 3);
      for (let i = 0; i <= n; i++) { const t = i / n, sag = taut ? 0 : Math.sin(t * Math.PI) * 14; ctx.fillStyle = i % 2 ? '#6a6a74' : '#3a3a42'; ctx.fillRect(x + 8 + R(x1 * t), y + R(y1 * t + sag), 2, 2); }
    } else if (k === 'flag') {
      ctx.fillStyle = '#3a2416'; ctx.fillRect(x + 7, y - 40, 2, 40);
      const st = e.state || 'calm', d = e.dir || 1, cols = ['#c0302a', '#efe8d8'];
      for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) {
        let px, py;
        if (st === 'gust') { px = x + 8 + d * (i + 1); py = y - 39 + j + R(Math.sin(time * 18 + i * 0.7) * 1); }
        else if (st === 'warn') { px = x + 8 + d * R(i * 0.7); py = y - 39 + j + R(i * 0.4) + R(Math.sin(time * 9 + i) * 1.5); }
        else { px = x + 9 + R(j * 0.3); py = y - 39 + i; if (i > 10) continue; }
        ctx.fillStyle = (i + j) % 6 < 3 ? cols[0] : cols[1]; ctx.fillRect(px, py, 1, 1);
      }
    } else if (k === 'rhomb') {
      // синият ромб на Неда върху перваза
      ctx.fillStyle = '#efe8d8'; ctx.fillRect(x + 3, y - 12, 11, 9);
      ctx.fillStyle = '#2a4a9a'; for (let q = 0; q < 4; q++) { ctx.fillRect(x + 8 - q, y - 11 + q, q * 2 + 1, 1); ctx.fillRect(x + 8 - q, y - 5 - q, q * 2 + 1, 1); }
    } else if (k === 'thread') {
      // червен конец, вързан за клон или камък
      ctx.fillStyle = '#d42a2a'; for (let i = 0; i < 10; i++) ctx.fillRect(x + 6 + R(Math.sin(time * 3 + i * 0.6) * (i / 4)), y - 14 + i, 1, 1);
      ctx.fillStyle = '#ff7a6e'; ctx.fillRect(x + 5, y - 15, 3, 2);
    }
  }
  H.drawProp = drawProp;
  function drawExitDoor(ctx, x, y, e, time) {
    if (e.look === 'ladder') { drawProp(ctx, x, y, { kind: 'ladder', h: e.lh || 4 }, time); }
    else if (e.look === 'cave') {
      // тъмен вход на пещера с факла
      ctx.fillStyle = '#1b1310'; for (let j = 0; j < 46; j++) { const hw = R(Math.sqrt(Math.max(0, 1 - ((46 - j) / 46) ** 2)) * 14); ctx.fillRect(x + 8 - hw - 2, y - j, hw * 2 + 4, 1); }
      ctx.fillStyle = '#08060a'; for (let j = 0; j < 44; j++) { const hw = R(Math.sqrt(Math.max(0, 1 - ((44 - j) / 44) ** 2)) * 12); ctx.fillRect(x + 8 - hw, y - j, hw * 2, 1); }
      H.drawFlame(ctx, x + 24, y - 34, 3, time, x);
    }
    else if (e.look === 'sign') { ctx.fillStyle = '#5a3a22'; ctx.fillRect(x + 7, y - 30, 3, 30); ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 2, y - 32, 22, 10); ctx.fillStyle = '#9a6c44'; ctx.fillRect(x - 1, y - 31, 20, 8); }
    else if (e.look === 'cloth') { drawProp(ctx, x - 8, y, { kind: 'cloth', w: 2, h: 3, col: '#2a4a7a', col2: '#3a5a8a' }, time); }
    else {
      ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 2, y - 44, 20, 44); ctx.fillStyle = '#5a3a22'; ctx.fillRect(x, y - 42, 16, 42);
      ctx.fillStyle = '#7a5232'; ctx.fillRect(x + 2, y - 40, 5, 40); ctx.fillRect(x + 9, y - 40, 5, 40); ctx.fillStyle = '#e0b040'; ctx.fillRect(x + 12, y - 22, 2, 2);
    }
    // стрелка над входа (над стълбата - над горния ѝ край; докато Стоян се катери, я няма)
    if (e.climbing) return;
    const a = H.ICON.arrow, ay = e.look === 'ladder' ? y - (e.lh || 4) * T - 16 : y - 60;
    ctx.drawImage(a.c, x + 8 - a.w / 2, ay + R(Math.sin(time * 4) * 2));
  }
  // фенер в ръката на патрула и по-светъл конус: показва накъде гледа
  const cone0 = H.Patrol.prototype.drawCone;
  H.Patrol.prototype.drawCone = function (ctx, cam) {
    cone0.call(this, ctx, cam);
    if (!this.e.lantern || this.down || this.state === 'stun') return;
    const ex = R(this.cx - cam.x), ey = R(this.y + 20 - cam.y), d = this.dir;
    ctx.fillStyle = 'rgba(255,214,120,0.10)';
    for (let i = 6; i < 110; i += 2) { const hh = R(4 + i * 0.22); ctx.fillRect(ex + d * i, ey - hh, 2, hh * 2); }
    ctx.fillStyle = '#1b1310'; ctx.fillRect(ex + d * 8 - 2, ey - 4, 5, 7); ctx.fillStyle = this.st % 20 < 10 ? '#ffe08a' : '#ffc850'; ctx.fillRect(ex + d * 8 - 1, ey - 3, 3, 5);
  };

  // ---------- изкачване по стълба (изход) ----------
  // Стоян застава пред стълбата, катери се с тласъци в ритъма на стъпалата (анимация climb),
  // а горе прехвърля крак и стъпва на покрива
  P.startClimb = function (ex) {
    if (this.climb || this.done) return;
    const p = this.player, roof = (ex.y - (ex.lh || 4)) * T;
    this.climb = { x: ex.px + 8, y: p.b.y, top: roof - PH + 10, roof, phase: 'up', t: 0 };
    p.climbAnim = 'climb'; p.climbY = 0; p.dir = 1; ex.climbing = true;
    this.cutscene = true; this.subs = []; sfx('step');
  };
  P.updateClimb = function () {
    const c = this.climb, p = this.player, b = p.b;
    c.t++; b.vx = 0; b.vy = 0;
    if (c.phase === 'up') {
      b.x = H.approach(b.x, c.x - b.w / 2, 1.5); p.dir = 1;
      // всяко стъпало (7 px) е един тласък: бързо нагоре, после кратко задържане
      const ph = (p.climbY % 7) / 7, v = 0.55 + 1.5 * Math.sin(Math.PI * Math.min(1, ph + 0.08));
      const before = Math.floor(p.climbY / 7);
      c.y = Math.max(c.top, c.y - v); p.climbY += v; b.y = c.y;
      if (Math.floor(p.climbY / 7) !== before) { sfx('step'); if (before % 2) sfx('creak', { soft: true }); }
      if (c.y <= c.top) { c.phase = 'over'; c.t = 0; p.climbAnim = 'run'; }
    } else {
      // прехвърля се на покрива
      p.runT = (p.runT || 0) + 0.6;
      b.y = H.approach(b.y, c.roof - PH, 1.2); b.x = H.approach(b.x, c.x + 10, 0.9);
      if (c.t > 26) { p.climbAnim = 'idle'; if (!this.done) this.finish(); }
    }
  };

  // ---------- 1.1: нападението над селото ----------
  // Разбойниците се броят по id (lv.raid.total, раздел в bandit); резето зад чешмата (порта 'latch') се вдига при всички.
  // Спящият разбойник (dormant) излиза от прохода, щом започне сблъсъкът на площада. Бранко се представя с кратка сцена
  // (lv.bossArena.cine): камерата тръгва от текущия кадър, задържа двамата, после управлението се връща.
  const ALERT = { alert: 1, chase: 1, attack: 1, hurt: 1, gloat: 1, search: 1, aim: 1 };
  const ease = (k) => k * k * (3 - 2 * k);
  P.initRaid = function () {
    const L = this.lv.raid;
    if (!L) return;
    this.raid = { down: new Set(), pop: 0, warnT: 0, smoke: 1, smokeTo: 1, libT: -1, cardOut: 0 };
    this.raidDorm = [];
    for (const g of this.patrols.slice()) if (g.e.dormant) { this.raidDorm.push(g); this.patrols.splice(this.patrols.indexOf(g), 1); }
    const B = this.boss, A = this.lv.bossArena;
    if (B && A && A.cine) { B.home0 = B.home; B.homeY0 = B.homeY; B.x = A.cine.enterX * T + 8 - B.w / 2; B.setState('enter'); B.hidden = true; B.dir = -1; }
  };
  P.latch = function () { return this.ents.find((e) => e.type === 'gate' && e.id === 'latch'); };
  // кои раздели още имат разбойници
  P.raidLeft = function () {
    const L = this.lv.raid, left = {};
    for (const e of this.lv.ents) if (e.type === 'patrol' && e.bandit && !this.raid.down.has(e.id)) left[e.bandit] = (left[e.bandit] || 0) + 1;
    return Object.keys(left).map((k) => L.sections[k] + ' (' + left[k] + ')').join(', ');
  };
  P.onKill = function (g) {
    const R = this.raid, L = this.lv.raid;
    if (!R || !g.e.bandit || R.down.has(g.e.id)) return;
    R.down.add(g.e.id); R.pop = 50;
    if (R.down.size >= L.total) this.allBandits();
    else if (!this.lv.ents.some((e) => e.type === 'patrol' && e.bandit === g.e.bandit && !R.down.has(e.id))) this.toast('Чисто ' + L.sections[g.e.bandit], 150);
  };
  P.allBandits = function () {
    if (this.flags.allBandits) return;
    this.flags.allBandits = true;
    const L = this.lv.raid, gate = this.latch(), h = this.ents.find((e) => e.type === 'hearth' && e.yard);
    if (h) this.lightHearth(h, true);
    this.later(40, () => {
      if (gate) { gate.target = 1; gate.speed = 0.03; sfx('gate'); this.panTo(gate.x * T + 8, gate.y * T - 30, 100); }
      this.toast('Разбойници ' + L.total + '/' + L.total + '! Резето зад чешмата се вдигна', 260);
      this.setTask(L.yardTask || 'Мини през портата зад чешмата');
    });
  };
  P.updateRaid = function () {
    const R = this.raid, L = this.lv.raid, p = this.player;
    if (R.pop > 0) R.pop--;
    if (R.cardOut > 0) R.cardOut--;
    if (R.libT >= 0) R.libT++;
    R.smoke = H.approach(R.smoke, R.smokeTo, 0.0025);
    // спящият разбойник излиза от прохода, щом започне сблъсъкът на площада (или ако другите двама вече са паднали)
    if (this.raidDorm.length && p.cx > L.squareX * T && !p.dead) {
      const sq = this.patrols.filter((g) => g.e.bandit === 'square' && !g.e.dormant);
      if (sq.some((g) => !g.down && (ALERT[g.state] || g.hp < g.maxHp)) || sq.every((g) => g.down)) {
        for (const g of this.raidDorm.splice(0)) {
          if (g.down) continue;
          this.patrols.push(g); g.x = g.home; g.dir = H.sign(p.cx - g.cx) || -1;
          g.setState('alert'); g.meter = 1; g.lastSeenX = p.cx; g.pop('!', 60);
          this.say(g, 'Ето го! Дръжте го!', 90); sfx('alert');
        }
      }
    }
    // резето: ако още има разбойници, казва в кой раздел са
    const gate = this.latch();
    if (gate && !this.flags.allBandits && !p.dead && Math.abs(p.cx - (gate.x * T + 8)) < 44 && this.frame > R.warnT) {
      R.warnT = this.frame + 320; sfx('deny');
      // подсказката идва веднага: по-старите съобщения отстъпват
      this.toasts = this.toasts.filter((q) => q.age > 0).map((q) => Object.assign(q, { t: Math.min(q.t, q.age + 12) }));
      this.toast('Резето не поддава. Още разбойници: ' + this.raidLeft(), 300);
    }
    // горящата плевня пари
    if (R.smoke > 0.5) for (const f of L.fires) if (f.hurt && !p.dead && p.inv <= 0) {
      const x0 = f.x0 * T, x1 = (f.x1 + 1) * T, y0 = (f.y - (f.h || 2)) * T, y1 = f.y * T + 4;
      if (p.b.x + p.b.w > x0 && p.b.x < x1 && p.b.y + PH > y0 && p.b.y < y1) this.hurtPlayer(p.cx + (p.b.vx >= 0 ? 8 : -8), 'огъня в плевнята');
    }
    // искри от огъня
    if (this.frame % 4 === 0) for (const f of L.fires) {
      if (Math.random() > R.smoke * 0.6 || (f.x1 + 1) * T < this.cam.x - 40 || f.x0 * T > this.cam.x + H.VW + 40) continue;
      this.particles.push({ x: (f.x0 + Math.random() * (f.x1 - f.x0 + 1)) * T, y: f.y * T - 6, vx: (Math.random() - 0.5) * 0.5, vy: -0.5 - Math.random() * 0.7, life: 46, max: 46, type: 'ember' });
    }
    // селяните с ведрата гасят огъня при чешмата
    for (const e of this.ents) if (e.type === 'runner' && e.bucket && e.cheer && (this.frame + (e.seed || (e.seed = 1 + ((Math.random() * 40) | 0)))) % 48 === 0) {
      sfx('splash', { soft: true });
      for (let i = 0; i < 7; i++) this.particles.push({ x: e.px + e.dir * 10, y: e.py - 22, vx: e.dir * (0.8 + Math.random() * 1.3), vy: -1.6 - Math.random(), life: 34, max: 34, type: 'spark', g: 0.15, col: i & 1 ? '#8ab8e8' : '#c8e0f8' });
    }
    this.updateCine();
  };

  // ---------- представянето на Бранко ----------
  P.updateCine = function () {
    const A = this.lv.bossArena, B = this.boss, p = this.player;
    if (!A || !A.cine || !B || B.down) return;
    let C = this.cine;
    if (!C) {
      // веднъж в опита: Стоян е минал прага и стъпва на безопасната площадка
      if (this.bossFight || !this.flags.allBandits || p.dead || this.dialog) return;
      if (p.cx < A.cine.at * T || !p.b.onGround) return;
      C = this.startCine(!!this.cineSeen);
    }
    C.t++;
    const k = ease(Math.min(1, C.t / C.move));
    if (C.walk) {
      // Бранко излиза иззад навеса
      B.alpha = Math.min(1, C.t / 14); B.cineWalk = true; B.dir = -1;
      const nx = C.bx0 + (B.home0 - C.bx0) * k;
      B.walkT += Math.abs(nx - B.x); B.x = nx;
      if (C.t >= C.move) { B.cineWalk = false; C.walk = false; }
    }
    if (C.t === C.move) {
      C.card = true;
      if (!C.quick) this.queueSubs([{ who: 'branko', name: B.def.name, text: B.def.line }]);
      if (H.fadeToMusic) H.fadeToMusic('boss', C.quick ? 0.6 : 1); else if (H.playMusic) H.playMusic('boss');
    }
    if (C.t >= C.end) this.endCine();
  };
  P.startCine = function (quick) {
    const A = this.lv.bossArena, B = this.boss, p = this.player, c = this.cam;
    this.cineSeen = true; this.cutscene = true; p.b.vx = 0;
    // чист кадър: старите реплики и съобщения се махат
    this.subs = []; this.toasts = []; this.speech = [];
    this.bossFight = { done: false };
    const gate = this.latch();
    if (gate) { gate.target = 0; gate.speed = 0.05; }
    const bx = quick ? B.home0 : A.cine.enterX * T + 8 - B.w / 2;
    B.x = bx; B.y = B.homeY0; B.hidden = false; B.alpha = quick ? 1 : 0; B.dir = -1; B.setState('enter');
    // кадър с двамата: средата между Стоян и мястото на Бранко
    const mid = (p.cx + B.home0 + B.w / 2) / 2;
    // в границите на двора, за да не прескача камерата, когато боят започне
    const lo = A.x0 * T - 16, hi = Math.max(lo, (A.x1 + 1) * T - H.VW + 16);
    const tx = H.clamp(H.clamp(mid - H.VW / 2, lo, hi), 0, this.lv.maxCamX), ty = H.clamp(p.b.y + PH - H.VH * 0.62, 0, this.lv.maxCamY);
    this.cine = { t: 0, quick, move: quick ? 24 : 48, end: quick ? 54 : 108, fx: c.x, fy: c.y, tx, ty, bx0: bx, walk: !quick, card: false };
    return this.cine;
  };
  P.endCine = function () {
    const B = this.boss, C = this.cine;
    this.cine = null; this.cutscene = false; this.camEase = 45; this.raid.cardOut = 24;
    B.alpha = 1; B.cineWalk = false; B.home = B.x; B.homeY = B.y;
    // около 0,7 секунди, преди да започне да се готви за първата атака
    B.toIdle(42);
    if (!C.quick) this.toast(B.def.tip, 320);
  };
  // камерата: плавно от текущия кадър към двора; после плавно обратно към следенето (без да излиза от двора)
  const updateCamera0 = P.updateCamera;
  P.updateCamera = function (snap) {
    const C = this.cine, c = this.cam;
    if (C && !snap) { const k = ease(Math.min(1, C.t / C.move)); c.x = C.fx + (C.tx - C.fx) * k; c.y = C.fy + (C.ty - C.fy) * k; return; }
    const ox = c.x, oy = c.y;
    updateCamera0.call(this, snap);
    if (snap) { this.camEase = 0; return; }
    if (this.camEase > 0) { this.camEase--; const k = 0.3 + 0.7 * (1 - this.camEase / 45); c.x = ox + (c.x - ox) * k; c.y = oy + (c.y - oy) * k; }
  };
  P.respawnRaid = function () {
    // спящият разбойник се връща в прохода
    for (const g of this.patrols.slice()) if (g.e.dormant && !g.down) { this.patrols.splice(this.patrols.indexOf(g), 1); this.raidDorm.push(g); g.x = g.home; }
    const A = this.lv.bossArena, B = this.boss;
    if (!B || !A || !A.cine || B.down) return;
    // Бранко чака в другия край на двора с пълен живот; сцената ще е по-кратка
    this.bossFight = null; this.cine = null; this.cutscene = false; this.camEase = 0;
    B.hp = B.maxHp; B.phase = 1; B.combo = false; B.vx = 0; B.vy = 0; B.kb = 0; B.flash = 0; B.ground = true; B.icon = null; B.alpha = 1; B.cineWalk = false;
    B.home = B.home0; B.homeY = B.homeY0; B.y = B.homeY0; B.dir = -1;
    if (this.cineSeen) { B.x = B.home0; B.hidden = false; B.setState('wait'); }
    else { B.x = A.cine.enterX * T + 8 - B.w / 2; B.hidden = true; B.setState('enter'); }
    const gate = this.latch();
    if (gate && this.flags.allBandits) { gate.target = 1; gate.speed = 0.05; }
    this.snapCamera();
  };
  // ---------- освобождаването ----------
  P.liberate = function () {
    const L = this.lv.raid, B = this.boss;
    this.flags.freeVillage = true;
    this.raid.libT = 0; this.raid.smokeTo = 0.1;
    sfx('secret');
    this.setTask(L.radaTask || 'Иди при Рада до стълбата');
    if (B) this.say(B, 'Пощада... селото е ваше.', 150);
    const latch = this.latch();
    if (latch) { latch.target = 1; latch.speed = 0.03; }
    const sh = this.ents.find((e) => e.type === 'gate' && e.id === 'shelter'), rada = this.ents.find((e) => e.type === 'rada');
    // Рада отваря портата на укритието; хората излизат с ведра към чешмата
    this.later(60, () => { if (sh) { sh.target = 1; sh.speed = 0.02; sfx('gate'); this.panTo(sh.x * T + 40, sh.y * T - 20, 110); } if (rada) { rada.anim = 'wave'; rada.ft = 0; } });
    this.later(200, () => { if (rada) rada.anim = 'idle'; });
    (L.buckets || []).forEach((r, i) => this.later(130 + i * 24, () => this.ents.push({ type: 'runner', spr: r.spr, px: r.x * T + 8, py: r.y * T, ft: 0, dir: r.to < r.x ? -1 : 1, spd: r.spd || 1.9, stopX: r.to * T + 8, bucket: true, stopAnim: 'idle', faceX: r.face !== undefined ? r.face * T : undefined })));
    this.later(420, () => { this.flags.fireOut = true; if (H.fadeToMusic) H.fadeToMusic(this.lv.music, 2); });
  };

  // ---------- огън и дим зад героите ----------
  P.drawBackFx = function (ctx, cam) {
    const S = this.raid;
    if (!S) return;
    const L = this.lv.raid, VW = H.VW, k = S.smoke, t = this.time, fk = 0.35 + 0.65 * k;
    // горящите стрехи (и плевнята)
    for (const f of L.fires) {
      const x0 = f.x0 * T, x1 = (f.x1 + 1) * T, y = f.y * T;
      if (x1 < cam.x - 30 || x0 > cam.x + VW + 30) continue;
      for (let x = x0 + 4; x < x1; x += 9) {
        const s = (f.size || 5) * fk * (0.8 + 0.3 * Math.sin(x * 0.7));
        drawFire(ctx, x - cam.x, y - cam.y + 1, s * 2.6, s * 0.8, t, x);
        if (!f.hurt && (x >> 3) % 3 === 0) drawFire(ctx, x + 4 - cam.x, y - 13 - cam.y, s * 1.8, s * 0.6, t, x + 7);
      }
    }
    // отблясък на огъня по стените
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const f of L.fires) {
      const cx = ((f.x0 + f.x1 + 1) / 2) * T - cam.x, cy = f.y * T - cam.y, rr = (f.x1 - f.x0 + 1) * T * 0.75;
      if (cx + rr < 0 || cx - rr > VW) continue;
      const fl = 0.85 + 0.15 * Math.sin(t * 9 + f.x0) * Math.sin(t * 5.3 + f.x1), g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
      g.addColorStop(0, 'rgba(255,140,50,' + (0.2 * fk * fl).toFixed(3) + ')'); g.addColorStop(0.6, 'rgba(255,110,40,' + (0.07 * fk * fl).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,100,30,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    }
    ctx.restore();
    // дим: стълбове над огъня, облак над чешмата и пелена над улицата (прозрачни, героите остават ясни)
    const puff = (x, y, r, a) => { if (a > 0.01 && x + r > cam.x && x - r < cam.x + VW) H.drawPuff(ctx, x - cam.x, y - cam.y, r, a); };
    for (const f of L.fires) for (let j = 0; j < 6; j++) {
      const ph = (t * 0.16 + j / 6 + f.x0 * 0.13) % 1, cx = ((f.x0 + f.x1 + 1) / 2) * T;
      puff(cx + ph * 46 + Math.sin(t + j) * 4, f.y * T - 10 - ph * 150, 5 + ph * 12, (1 - ph) * 0.5 * fk);
    }
    if (L.fountain) {
      const [a, b, gy] = L.fountain;
      for (let j = 0; j < 9; j++) { const ph = (t * 0.1 + j / 9) % 1; puff((a + (b - a) * ((j * 0.37) % 1)) * T + ph * 30, gy * T - 30 - ph * 110, 8 + ph * 8, (1 - ph) * 0.45 * k); }
    }
    const W = this.lv.cols * T, gy = (L.gy || 22) * T;
    for (let i = 0; i < 46; i++) {
      const x = (i * 233 + t * (8 + (i % 3) * 3)) % W, y = gy - 34 - (i % 4) * 24 + Math.sin(t * 0.5 + i) * 4;
      puff(x, y, 10 + (i % 3) * 3, 0.16 * (0.3 + 0.7 * k));
    }
    ctx.globalAlpha = 1;
  };
  // меко пикселно кълбо дим: няколко размера, светло отгоре, тъмно отдолу, пунктиран ръб
  let PUFFS = null;
  H.drawPuff = function (ctx, x, y, r, a) {
    if (!PUFFS) PUFFS = [3, 5, 8, 12, 16].map((rr) => {
      const s = rr * 2 + 2, c = H.canvas(s, s), q = c.getContext('2d');
      for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) {
        const dx = (xx + 0.5 - s / 2) / rr, dy = (yy + 0.5 - s / 2) / rr, d2 = dx * dx + dy * dy;
        if (d2 > 1 || (d2 > 0.62 && H.bayer(xx, yy) < (d2 - 0.62) / 0.38)) continue;
        const l = -dx * 0.45 - dy * 0.75 + (H.hash2(xx >> 1, yy >> 1, rr) - 0.5) * 0.35;
        q.fillStyle = l > 0.3 ? '#b4aea6' : l > -0.15 ? '#8a847c' : '#625c56'; q.fillRect(xx, yy, 1, 1);
      }
      return c;
    });
    const spr = PUFFS[r < 4 ? 0 : r < 6.5 ? 1 : r < 10 ? 2 : r < 14 ? 3 : 4];
    ctx.globalAlpha = Math.min(1, a); ctx.drawImage(spr, R(x - spr.width / 2), R(y - spr.height / 2)); ctx.globalAlpha = 1;
  };

  // език пламък: външен червено-оранжев, вътре жълт, в основата светъл
  function drawFire(ctx, x, y, h, w, t, seed) {
    const f = h * (0.75 + 0.2 * Math.sin(t * 11 + seed) + 0.08 * Math.sin(t * 23 + seed * 3));
    for (let j = 0; j < f; j++) {
      const k = j / f, ww = Math.max(1, R(w * (1 - k * k) * (0.85 + 0.15 * Math.sin(t * 17 + j + seed))));
      const sx = R(x + Math.sin(t * 7 + seed + j * 0.3) * k * 2.5), sy = R(y - j);
      ctx.fillStyle = k > 0.78 ? '#8a1a10' : '#e0461a'; ctx.fillRect(sx - ww, sy, ww * 2, 1);
      if (k < 0.72) { const w2 = Math.max(1, R(ww * 0.6)); ctx.fillStyle = '#ff9a2a'; ctx.fillRect(sx - w2, sy, w2 * 2, 1); }
      if (k < 0.42) { const w3 = Math.max(1, R(ww * 0.3)); ctx.fillStyle = '#ffe27a'; ctx.fillRect(sx - w3, sy, w3 * 2, 1); }
    }
  }

  // ---------- брояч, надпис с името и освобождаването ----------
  P.drawRaidUI = function (u) {
    const R = this.raid, L = this.lv.raid;
    const n = R.down.size, all = n >= L.total, x = this.player.hasRifle ? 660 : 506, y = 20;
    const o = { size: 26, color: R.pop > 0 && (R.pop >> 2) % 2 ? '#ffd86a' : all ? '#a8e07a' : '#f6ecd2', outline: '#2a1a10', ow: 3, font: H.FONT_SERIF };
    const label = 'Разбойници · ' + n + '/' + L.total, tx = H.text(label, o);
    u.fillStyle = 'rgba(20,14,8,0.55)'; u.fillRect(x - 8, y - 2, tx.tw + 22, 40);
    u.fillStyle = all ? '#a8e07a' : '#c0302a'; u.fillRect(x - 8, y - 2, 3, 40);
    H.drawText(u, label, x + 4, y + 2, o);
    const plate = (a, title, sub, big) => {
      u.globalAlpha = Math.max(0, Math.min(1, a));
      const y0 = 236, w = 620, x0 = 640 - w / 2;
      u.fillStyle = 'rgba(14,8,6,0.84)'; u.fillRect(x0, y0, w, sub ? 96 : 76);
      u.fillStyle = '#c9a24a'; u.fillRect(x0, y0, w, 2); u.fillRect(x0, y0 + (sub ? 94 : 74), w, 2);
      H.drawText(u, title, 640, y0 + 12, { size: big || 44, color: '#f2d27a', outline: '#2a1a10', ow: 3, align: 'center', font: H.FONT_SERIF });
      if (sub) H.drawText(u, sub, 640, y0 + 64, { size: 20, color: '#d8c8a8', outline: '#2a1a10', ow: 2, align: 'center' });
      u.globalAlpha = 1;
    };
    // името на Бранко по време на сцената
    const C = this.cine, B = this.boss;
    if (B && C && C.card) plate((C.t - C.move) / 10, B.def.name, B.def.title);
    else if (B && R.cardOut > 0) plate(R.cardOut / 24, B.def.name, B.def.title);
    if (R.libT >= 0 && R.libT < 260) plate(Math.min(R.libT / 15, (260 - R.libT) / 30), L.freeText || 'Селото е освободено', '', 46);
  };

  // ---------- интерфейс: текуща задача и субтитри ----------
  P.drawStoryUI = function (u) {
    if (this.task) {
      const o = { size: 20, color: '#f6ecd2', outline: '#2a1a10', ow: 2 }, task = H.keyText(this.task), t = H.text(task, o), a = Math.min(1, this.taskT / 20);
      u.globalAlpha = 0.6 + 0.4 * a;
      u.fillStyle = 'rgba(14,10,6,0.72)'; u.fillRect(16, 62, t.tw + 46, 32);
      u.fillStyle = this.taskT < 90 && (this.taskT >> 3) % 2 ? '#ffd86a' : '#c9a24a'; u.fillRect(16, 62, 4, 32);
      H.drawText(u, '▸', 26, 66, { size: 20, color: '#e8b84a', outline: '#2a1a10', ow: 2 });
      H.drawText(u, task, 44, 66, o);
      u.globalAlpha = 1;
    }
    if (this.subs.length && !this.dialog) {
      const s = this.subs[0], a = Math.min(1, s.age / 8, (s.t - s.age) / 12);
      const on = { size: 22, color: '#e8b84a', outline: '#2a1a10', ow: 2, font: H.FONT_SERIF }, ot = { size: 22, color: '#ffffff', outline: '#2a1a10', ow: 2 };
      const nm = s.name ? s.name + ': ' : '', wn = nm ? H.text(nm, on).tw : 0, lines = wrap(s.text, 860 - wn, ot);
      const w = Math.min(980, wn + Math.max(...lines.map((l) => H.text(l, ot).tw)) + 36), h = lines.length * 30 + 14, x = 640 - w / 2, y = 152;
      u.globalAlpha = Math.max(0, a);
      u.fillStyle = 'rgba(10,8,6,0.8)'; u.fillRect(x, y, w, h);
      if (nm) H.drawText(u, nm, x + 18, y + 8, on);
      lines.forEach((l, i) => H.drawText(u, l, x + 18 + wn, y + 8 + i * 30, ot));
      u.globalAlpha = 1;
    }
    if (this.raid) this.drawRaidUI(u);
  };
  function wrap(text, maxW, o) {
    const words = text.split(' '), out = [];
    let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (H.text(t, o).tw > maxW && cur) { out.push(cur); cur = wd; } else cur = t; }
    if (cur) out.push(cur);
    return out;
  }
})();
