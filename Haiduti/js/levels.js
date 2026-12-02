// Хайдути - кампанията: 5 глави по 5 нива. Редът y на обект = редът на повърхността, на която стъпва.
'use strict';
(function () {
  const H = (typeof window !== 'undefined' ? window : globalThis).H;

  class LB {
    constructor(cols, rows, theme, seed) {
      this.cols = cols; this.rows = rows; this.theme = theme; this.seed = seed || 1;
      this.m = new Array(cols * rows).fill('.');
      this.ents = []; this.decor = []; this.secrets = []; this.hints = []; this.trigs = [];
    }
    set(x, y, ch) { if (x >= 0 && y >= 0 && x < this.cols && y < this.rows) this.m[y * this.cols + x] = ch; }
    get(x, y) { return x >= 0 && y >= 0 && x < this.cols && y < this.rows ? this.m[y * this.cols + x] : '.'; }
    fill(x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, ch); return this; }
    ground(x0, x1, top, ch) { return this.fill(x0, top, x1, this.rows - 1, ch || '#'); }
    clear(x0, y0, x1, y1) { return this.fill(x0, y0, x1, y1, '.'); }
    plat(x0, x1, y, ch) { for (let x = x0; x <= x1; x++) this.set(x, y, ch || '='); return this; }
    water(x0, x1, y) { this.clear(x0, y - 3, x1, this.rows - 1); return this.fill(x0, y, x1, this.rows - 1, '~'); }
    pit(x0, x1, y) { return this.clear(x0, y, x1, this.rows - 1); }
    e(type, x, y, p) { this.ents.push(Object.assign({ type, x, y }, p || {})); return this; }
    d(t, x, gy, p) { this.decor.push(Object.assign({ t, x, gy }, p || {})); return this; }
    hint(x, text, p) { this.hints.push(Object.assign({ x, text }, p || {})); return this; }
    // сюжетен тригер: задача, субтитри, разговор, флаг, събитие (виж story.js)
    trig(x, p) { this.trigs.push(Object.assign({ x }, p || {})); return this; }
    secret(x, y, w, h, mat, p) { this.fill(x, y, x + w - 1, y + h - 1, 'X'); this.secrets.push(Object.assign({ x, y, w, h, mat }, p || {})); return this; }
    // къща: приземен етаж (фон), чардак (еднопосочен) и било на покрива (еднопосочно)
    // floors 3: висока къща - покривът е 3 реда по-високо, а на третия етаж може да има балкон (balcony)
    house(x, gy, w, o) {
      o = o || {};
      const fl = o.floors || 2;
      this.d('house', x, gy, Object.assign({ w, floors: fl }, o));
      if (fl >= 2) {
        if (o.chardak) this.plat(o.chardak[0], o.chardak[1], gy - 3, 'T');
        if (fl >= 3 && o.balcony) this.plat(o.balcony[0], o.balcony[1], gy - 6, 'T');
        this.plat(x, x + w - 1, gy - 8 - (fl - 2) * 3, 'T');
      } else this.plat(x, x + w - 1, gy - 5, 'T');
      return this;
    }
    stall(x, gy, w, o) { this.d('stall', x, gy, Object.assign({ w }, o || {})); this.plat(x, x + w - 1, gy - 4, 'T'); return this; }
    tent(x, gy, w) { this.d('tent', x, gy, { w }); this.plat(x, x + w - 1, gy - 4, 'T'); return this; }
    build(def) {
      return Object.assign({ cols: this.cols, rows: this.rows, theme: this.theme, seed: this.seed, m: this.m.slice(), ents: this.ents, decor: this.decor, secrets: this.secrets, hints: this.hints, trigs: this.trigs }, def);
    }
  }
  H.LB = LB;

  // ================= ГЛАВИТЕ =================
  const CH = (H.CAMPAIGN = [
    { name: 'Селото под прохода', music: 'village' },
    { name: 'Буковата гора', music: 'forest' },
    { name: 'Каменната клисура', music: 'monastery' },
    { name: 'Белият проход', music: 'mountain' },
    { name: 'Крепостта в прохода', music: 'fortress' },
  ]);
  const def = (L, ch, n, name, goal, extra) => L.build(Object.assign({ chapter: ch, num: n, code: ch + 1 + '.' + n, chapterName: CH[ch].name, name, goal, music: CH[ch].music }, extra || {}));

  // арена за финален бос в края на нивото: стена с отворена порта отляво (спуска се при боя) и стена отдясно.
  // x0 = първата колона вътре; арената е 40 колони = точно един екран.
  function bossArena(L, x0, G, wall, top) {
    L.fill(x0 - 2, top, x0 - 1, G - 4, wall);
    L.fill(x0 - 2, G - 3, x0 - 1, G - 1, 'b');
    L.e('gate', x0 - 1, G, { h: 3, id: 'arena', open: true });
    L.fill(x0 + 40, 0, L.cols - 1, G - 1, wall);
    L.e('hearth', x0 + 1, G, { arena: true });
    return { x0, x1: x0 + 39, trigger: x0 + 2, gy: G };
  }
  // арена за минибос в средата на нивото: w колони, отзад отворена порта, отпред затворена (вдига се след победата)
  function miniArena(L, x0, G, wall, kind, o) {
    o = o || {};
    const w = o.w || 28, top = o.top !== undefined ? o.top : Math.max(0, G - 12);
    L.fill(x0 - 2, top, x0 - 1, G - 4, wall); L.fill(x0 - 2, G - 3, x0 - 1, G - 1, 'b');
    L.e('gate', x0 - 1, G, { h: 3, id: 'arena', open: true });
    L.fill(x0 + w, 0, x0 + w + 1, G - 4, wall); L.fill(x0 + w, G - 3, x0 + w + 1, G - 1, 'b');
    L.e('gate', x0 + w, G, { h: 3, id: 'mini' });
    L.e('hearth', x0 + 1, G, { arena: true });
    L.e('stones', x0 + 4, G, { refill: true });
    if (o.ammo) L.e('ammo', x0 + w - 3, G, { refill: true });
    L.e('boss', o.bx || x0 + w - 7, o.by || G, Object.assign({ kind }, o.boss || {}));
    return { x0, x1: x0 + w - 1, trigger: x0 + 2, gy: G, mini: true };
  }
  // скала за топчията в дясната част на арената (топчето е отляво на скалата); зад нея остава място до портата
  function gunnerRock(L, A, G) {
    L.fill(A.x1 - 16, G - 2, A.x1 - 14, G - 1, 'R');
    L.fill(A.x1 - 12, G - 4, A.x1 - 3, G - 1, 'R');
    return { bx: A.x1 - 6, by: G - 4, cx: A.x1 - 8 };
  }
  const pines = (L, xs, G) => { for (const x of xs) L.d('pine', x, G, { h: 70 + ((x * 13) % 40) }); };
  const beeches = (L, xs, G) => { for (const x of xs) L.d('beech', x, G, { trunk: 12 + (x % 5) }); };

  // ================= ГЛАВА 1: СЕЛОТО ПОД ПРОХОДА =================
  // реплики: who = спрайт за портрета, name = името над репликата
  const S = (who, text, name) => ({ who, text, name });
  const RADA = (t) => S('rada', t), STOYAN = (t) => S('stoyan', t), SAVA = (t) => S('sava', t, 'Сава');
  // арена за финален бос с порта напред: след победата нивото продължава (after: 'open')
  function finalArena(L, x0, G, wall, kind, o) {
    const A = miniArena(L, x0, G, wall, kind, Object.assign({ w: 40 }, o));
    A.after = 'open'; A.final = true;
    return A;
  }
  // награда зад арената на минибоса (по избор): провизии и жълтици
  function bossReward(L, x, G) {
    L.e('heart', x + 1, G); L.e('coin', x + 3, G); L.e('coin', x + 4, G); L.e('coin', x + 5, G); L.e('stones', x + 6, G);
  }

  // 1.1 Каменната чешма: Стоян се прибира насред нападение. Осем разбойници в четири части на селото (брояч по id),
  // резето зад чешмата се вдига при 8/8, в двора чака Бранко Пепелта (кратка сцена), после Рада и стълбата към покривите.
  function l11() {
    const L = new LB(256, 26, 'village', 111), G = 22;
    L.ground(0, 255, G);
    // разбойниците в първото ниво не отвръщат веднага след удар (нормална трудност)
    const B = (id, bandit, x, range, leash, dir, extra) => L.e('patrol', x, G, Object.assign({ kind: 'bashi', id, bandit, range, leash, dir, calm: true }, extra || {}));
    // ---- Входът: нисък каменен зид, родната порта с асмата, едното крило е паднало ----
    L.fill(0, 20, 3, 21, 'S');
    L.e('start', 1, 20);
    L.house(10, G, 9, { door: 2, chimneyAt: 0.3, shutters: '#3e5a3a' });
    L.d('wreck', 5, G, { kind: 'homeGate', w: 4 });
    L.d('wreck', 9, G, { kind: 'wing', w: 2, ox: 2 });
    L.d('debris', 7, G, { w: 2 });
    L.hint(1, '← → или A / D - движение. Space - скок');
    // селянката изпуска стомната и бяга към двора на Рада; друг селянин вика хората през пролуката в оградата
    L.e('prop', 12, G, { kind: 'jug', id: 'jug' });
    L.e('npc', 13, G, { spr: 'villageWoman', id: 'jugW', dir: -1 });
    L.d('wreck', 16, G, { kind: 'pickets', w: 6, gap: 2 });
    L.e('npc', 18, G, { spr: 'villager', id: 'callV', dir: 1, anim: 'cheer', keepAnim: true });
    L.trig(4, { after: 200, breakJug: 'jug', gone: 'jugW', task: 'Разчисти селото от разбойниците',
      runners: [{ spr: 'villageWoman', x: 13, y: G, to: 19, hide: true, spd: 2.3 }, { spr: 'oldman', x: 33, y: G, to: 19, hide: true, spd: 1.7 }, { spr: 'villageWoman', x: 37, y: G, to: 19, hide: true, spd: 2.1 }],
      say: ['callV', 'Насам, хора! През пролуката в оградата!', 220],
      sub: [S('villageWoman', 'Стояне! При Рада сме. Не минавай през плевнята, гори!', 'Селянката'), STOYAN('Прибирайте се зад зида. Аз ще разчистя улицата.')] });
    L.trig(21, { anim: ['callV', 'idle'] });
    // ---- 1. При асмата: разбойник зад съборената ограда (място за отстъпление отляво) ----
    L.house(24, G, 11, { door: 8, chimneyAt: 0.6, torn: true, burnt: true, holeAt: 0.3 });
    L.d('debris', 23, G, { w: 4 }); L.d('debris', 30, G, { w: 3 }); L.d('scorch', 28, G, { w: 3 });
    L.d('wreck', 26, G, { kind: 'shutter', ox: 3 }); L.d('wreck', 31, G, { kind: 'shutter', ox: 8, col: '#3e5a3a' });
    L.d('wreck', 22, G, { kind: 'fence', w: 3 });
    B('b1', 'entry', 30, [26, 34], [21, 37], 1);
    L.trig(16, { face: 'b1' });
    L.hint(15, 'Q - удар със сабята. Удари и отстъпи, преди да замахне', { near: 4 });
    // ---- 2. Калдъръмената улица: до обърнатата каруца и под навеса; сигналът ги разделя, ниският зид минава над тях ----
    L.house(50, G, 12, { door: 3, chimneyAt: 0.4, shutters: '#5a3a2a', torn: true, burnt: true, holeAt: 0.66 });
    L.d('backwall', 40, G, { w: 24, h: 3 }); L.plat(40, 63, 19, 'T');
    L.d('wreck', 55, G, { kind: 'shutter', ox: 2, col: '#5a3a2a' });
    L.d('wreck', 46, G, { kind: 'cartOver' });
    L.d('debris', 51, G, { w: 6 }); L.d('scorch', 56, G, { w: 2 });
    L.e('heart', 60, 19);
    B('b2', 'street', 52, [43, 57], [39, 61], -1);
    L.stall(66, G, 7);
    B('b3', 'street', 69, [64, 74], [61, 80], 1, { st0: 60 });
    L.d('backwall', 75, G, { w: 11, h: 3 }); L.plat(75, 85, 19, 'T');
    L.e('hearth', 39, G); L.e('stones', 41, G);
    L.hint(37, 'F - хайдушки сигнал: най-близкият разбойник идва да провери', { near: 3 });
    L.hint(41, 'По ниския зид минаваш над тях и скачаш зад гърба им', { near: 2 });
    // горящата плевня: покривът пари (Селянката предупреди)
    L.d('wreck', 87, G, { kind: 'barn', w: 9 }); L.plat(87, 95, 18, 'T');
    L.d('debris', 85, G, { w: 3 }); L.d('debris', 95, G, { w: 2 }); L.d('scorch', 91, G, { w: 4 });
    // ---- 3. Задните дворове: огнище, проход към дърварника с пазач, чардак, кръгът на двора, пролуката зад асмата ----
    L.e('hearth', 98, G);
    L.house(100, G, 10, { chardak: [101, 108], door: 1, chimneyAt: 0.7, shutters: '#3e5a3a' });
    L.d('backwall', 113, G, { w: 5, h: 6 });
    L.fill(111, 16, 112, 18, 'S'); L.fill(111, 19, 112, 21, 'b');
    L.d('tower', 111, G, { top: 16, w: 2, roof: false, slit: false, vines: true });
    B('b4', 'yards', 114, [113, 116], [113, 122], -1);
    L.hint(101, 'Мини през прохода или се качи на чардака и скочи зад пазача', { near: 3 });
    L.d('stall', 118, G, { w: 7, wood: true }); L.plat(118, 124, 18, 'T');
    B('b5', 'yards', 126, [119, 133], [117, 134], 1);
    L.fill(135, 18, 141, 21, 'S');
    L.secret(135, 19, 6, 3, 'S', { vines: true, name: 'пролуката зад асмата' });
    L.d('wreck', 132, G, { kind: 'asma', w: 4, h: 3, front: true });
    L.e('heart', 138, G); L.e('coin', 139, G); L.e('coin', 140, G);
    // ---- 4. Площадът при чешмата: двама до коритото, третият излиза от прохода; стъпала вляво, зид вдясно ----
    L.e('hearth', 143, G);
    L.fill(145, 21, 150, 21, 'S'); L.fill(147, 20, 150, 20, 'S'); L.fill(149, 19, 150, 19, 'S');
    L.e('heart', 150, 19); L.d('scorch', 162, G, { w: 3 }); L.d('debris', 165, G, { w: 3 });
    L.d('fountain', 158, G);
    B('b6', 'square', 155, [152, 158], [151, 160], 1);
    B('b7', 'square', 163, [161, 168], [159, 176], -1, { st0: 40 });
    L.house(168, G, 9, { door: 4, chimneyAt: 0.5, shutters: '#5a3a2a', torn: true });
    B('b8', 'square', 172, [160, 176], [151, 177], -1, { dormant: true });
    L.e('stones', 152, G);
    L.fill(178, 20, 179, 21, 'S');
    L.e('hearth', 183, G, { arena: true, yard: true });
    // резето зад чешмата (порта 'latch'), вдига се при 8/8
    L.d('backwall', 180, G, { w: 6, h: 3 });
    L.fill(186, 10, 187, 18, 'S'); L.fill(186, 19, 187, 21, 'b');
    L.d('tower', 186, G, { top: 10, w: 2 });
    L.e('gate', 187, G, { h: 3, id: 'latch' });
    // ---- Дворът: Бранко чака в другия край, зад него навесът; нисък зид за прескачане ----
    const x0 = 188, x1 = 231;
    L.d('wreck', 189, G, { kind: 'slab', w: 3 });
    L.e('stones', 192, G, { refill: true });
    L.house(193, G, 9, { door: 3, chimneyAt: 0.5, shutters: '#5a3a2a', torn: true });
    L.d('haystack', 205, G); L.d('crates', 214, G, { n: 3 });
    L.fill(209, 21, 210, 21, 'S');
    L.d('stall', 222, G, { w: 7, wood: true });
    L.e('boss', 221, G, { kind: 'branko' });
    L.fill(232, 10, 233, 18, 'S'); L.fill(232, 19, 233, 21, 'b');
    L.d('tower', 232, G, { top: 10, w: 2 });
    L.d('backwall', 234, G, { w: 6, h: 3 });
    L.e('gate', 232, G, { h: 3, id: 'shelter' });
    const A = { x0, x1, gy: G, trigger: 9999, free: true, cine: { at: x0 + 2, enterX: 227 } };
    // ---- Укритието: Рада до стълбата към покривите ----
    L.house(241, G, 12, { door: 5, chimneyAt: 0.6, shutters: '#3e5a3a' });
    L.e('rada', 236, G, { dir: -1 });
    L.e('exit', 240, G, { door: true, look: 'ladder', lh: 8, climb: true, need: 'radaTalk', needMsg: 'Първо говори с Рада' });
    L.trig(234, { x2: 239, ground: true, need: 'freeVillage', flag: 'radaTalk', task: 'Качи се по стълбата към покривите (E)', dialog: [
      RADA('Видях как отведоха Илия, Неда и Димо.'),
      STOYAN('Накъде?'),
      RADA('Към Балкана. Качи се по стълбата. По чардаците ще стигнеш до пазара.'),
    ] });
    L.fill(254, 6, 255, 21, 'S'); L.d('tower', 254, G, { top: 6, w: 2, open: 0, slit: true });
    return def(L, 0, 1, 'Каменната чешма', 'Освободи селото от разбойниците и от Бранко Пепелта', {
      bossArena: A, story: true, task: 'Разчисти селото от разбойниците',
      raid: {
        total: 8, gy: G, squareX: 144,
        sections: { entry: 'при асмата', street: 'на улицата', yards: 'в задните дворове', square: 'на площада при чешмата' },
        fires: [{ x0: 23, x1: 35, y: 16, size: 5 }, { x0: 49, x1: 62, y: 16, size: 5 }, { x0: 87, x1: 95, y: 18, h: 2, size: 6, hurt: true }],
        fountain: [155, 162, G],
        buckets: [{ spr: 'villageWoman', x: 246, y: G, to: 156, face: 160, spd: 2.4 }, { spr: 'villager', x: 248, y: G, to: 162, face: 159, spd: 2.3 }, { spr: 'oldman', x: 250, y: G, to: 165, face: 160, spd: 2 }, { spr: 'villageWoman', x: 247, y: G, to: 152, face: 159, spd: 2.2 }],
        yardTask: 'Мини през портата зад чешмата', radaTask: 'Иди при Рада до стълбата',
      },
      noCoins: [[10, 18, 14], [24, 34, 14], [50, 61, 14], [100, 109, 14], [168, 176, 14], [241, 252, 14], [87, 95, 18], [188, 233]],
    });
  }

  // 1.2 По керемидите: два етажа покриви. Горе - високите къщи (покрив на ред 11) и въжените мостчета между тях;
  // долу - ниските покриви (ред 14) и балконите на третия етаж (ред 16). Пропукани керемиди, комини, стрелец,
  // гълъбарник с тайник; паднеш ли на улицата, сандъците в пряката те връщат горе. Накрая - пазарът.
  function l12() {
    const L = new LB(232, 26, 'village', 112), G = 22, UP = G - 11, LO = G - 8, BAL = G - 6;
    L.ground(0, 231, G);
    const low = (x, w, o) => L.house(x, G, w, Object.assign({ door: 3 }, o || {}));
    const tall = (x, w, o) => L.house(x, G, w, Object.assign({ floors: 3, balcony: [x + 1, x + w - 2], door: 2 }, o || {}));
    const bridge = (x0, x1) => L.plat(x0, x1, UP, '-');
    // сандъци в пряката: от улицата обратно до балкона на високата къща
    const crates = (x) => { L.fill(x, 21, x, 21, 'W'); L.fill(x + 1, 20, x + 1, 21, 'W'); };
    const chimney = (x, row) => { L.fill(x, row - 2, x, row - 1, 'S'); L.d('chimney', x, G, { top: row - 2, base: row }); };
    // ---- 1. Началото: Стоян е на покрива след стълбата; жената от чардака предупреждава ----
    low(0, 12, { chardak: [1, 10], chimneyAt: 0.2 });
    L.e('start', 3, LO);
    L.e('npc', 7, 19, { spr: 'villageWoman', dir: -1 });
    L.trig(4, { after: 200, sub: [S('villageWoman', 'Стояне, през покривите! Керемидите край комините са пропукани.', 'Жената от чардака')] });
    L.hint(6, 'Горе по високите покриви и мостчетата - бързо, но открито', { near: 3 });
    L.hint(11, 'Долу по ниските покриви и балконите - бавно, но скрито', { near: 2 });
    crates(12);
    tall(14, 10, { chimneyAt: 0.75 });
    low(26, 12, { chardak: [27, 36], shutters: '#5a3a2a' });
    chimney(31, LO);
    L.e('patrol', 34, LO, { kind: 'bashi', range: [32, 37], leash: [32, 37], dir: -1 });
    crates(38);
    tall(40, 10, { chimneyAt: 0.3, shutters: '#5a3a2a' });
    bridge(24, 39);
    L.e('stones', 44, BAL);
    // ---- 2. Пропуканите керемиди: ниският покрив поддава, отдолу е чардакът ----
    L.e('patrol', 58, G, { kind: 'bashi', range: [50, 66], leash: [44, 68], dir: 1 });
    low(52, 14, { chardak: [53, 64], chimneyAt: 0.6 });
    L.clear(55, LO, 57, LO); L.clear(61, LO, 63, LO);
    L.e('crumble', 55, LO, { w: 3, look: 'tiles' }); L.e('crumble', 61, LO, { w: 3, look: 'tiles' });
    L.hint(53, 'Пропуканите керемиди поддават - мини бързо или скочи', { near: 2 });
    crates(66);
    tall(68, 10, { chimneyAt: 0.7 });
    bridge(50, 67);
    L.e('patrol', 74, UP, { kind: 'bashi', range: [69, 77], leash: [68, 77], dir: -1 });
    // ---- 3. Широката улица: горе въженото мостче, долу по навесите на сергиите; огнища на двата етажа ----
    L.trig(76, { task: 'Пресечи широката улица: горе по мостчето или долу по навесите' });
    L.hint(76, 'Горе по въженото мостче, долу по навесите на сергиите', { near: 3 });
    L.fill(79, 21, 79, 21, 'W');
    L.stall(80, G, 5); L.stall(87, G, 5);
    L.e('patrol', 85, G, { kind: 'guard', range: [80, 91], leash: [79, 92], dir: 1 });
    L.d('crates', 92, G, { n: 1 });
    tall(94, 12, { chimneyAt: 0.4 });
    bridge(78, 93);
    L.e('hearth', 99, UP); L.e('hearth', 100, BAL);
    // ---- 4. Стрелецът и гълъбарникът: горе стреля по мостчето; гълъбарникът крие провизии ----
    crates(106);
    low(108, 12, { chardak: [109, 118], chimneyAt: 0.8 });
    chimney(113, LO);
    L.e('patrol', 116, LO, { kind: 'bashi', range: [114, 119], leash: [114, 119], dir: -1 });
    crates(120);
    tall(122, 12, { chimneyAt: 0.85, shutters: '#5a3a2a' });
    bridge(106, 121);
    // счупените дъски на мостчето
    L.clear(112, UP, 114, UP); L.e('crumble', 112, UP, { w: 3 });
    L.fill(128, UP - 4, 131, UP - 1, 'S');
    L.d('dovecote', 128, G, { w: 4, top: UP - 4, base: UP });
    L.secret(128, UP - 3, 4, 3, 'S', { glint: 'always', name: 'гълъбарникът' });
    L.e('heart', 129, UP); L.e('coin', 130, UP);
    L.e('patrol', 124, UP, { kind: 'bashi', gun: 2, range: [122, 126], leash: [122, 127], dir: -1, sentry: true });
    L.hint(108, 'Стрелецът горе се прицелва - червената линия значи изстрел', { near: 3 });
    // ---- 5. Последните покриви и слизането към пазара ----
    crates(134);
    low(136, 12, { chardak: [137, 146], chimneyAt: 0.3 });
    L.e('patrol', 143, LO, { kind: 'bashi', range: [138, 147], leash: [136, 147], dir: -1 });
    tall(150, 10, { chimneyAt: 0.6 });
    bridge(134, 149);
    crates(148);
    low(162, 10, { chimneyAt: 0.7 });
    L.stall(173, G, 5);
    L.trig(166, { sub: [STOYAN('Ако Сава още е на пазара, ще знае кой път са хванали.')], task: 'Влез в пазара през платното (E)' });
    L.e('exit', 182, G, { door: true, look: 'cloth' });
    // ---- по избор: дворът на пъдаря ----
    L.hint(186, 'Вдясно е дворът на пъдаря - по избор', { near: 2 });
    L.d('sign', 186, G, { ox: 4 });
    const A = miniArena(L, 192, G, 'S', 'padar');
    L.clear(220, 0, 221, G - 13);
    L.d('tower', 190, G, { top: G - 12, w: 2 }); L.d('tower', 220, G, { top: G - 12, w: 2 });
    bossReward(L, 224, G);
    L.fill(230, 6, 231, 21, 'S'); L.d('tower', 230, G, { top: 6, w: 2, open: 0 });
    return def(L, 0, 2, 'По керемидите', 'Мини по покривите до пазара: горе или долу', { bossArena: A, story: true, task: 'По керемидите към пазара - там е Сава',
      noCoins: [[128, 131], [190, 231]] });
  }

  // 1.3 Пазарът по здрач: навеси и сергии, два пазача с фенери, ниша, количката, Сава
  function l13() {
    const L = new LB(256, 26, 'village', 113), G = 22;
    L.ground(0, 255, G);
    L.e('start', 2, G);
    L.e('prop', 0, G, { kind: 'cloth', w: 2, h: 3, col: '#2a4a7a', col2: '#3a5a8a' });
    // закритият дюкян с огнището
    L.fill(4, 14, 15, 15, 'S'); L.d('konak', 4, 16, { w: 12, top: 14, bottom: 16 });
    L.e('hearth', 9, G);
    L.e('npc', 13, G, { spr: 'villager', dir: 1, say: 'Тихо, синко...' });
    L.e('prop', 5, G, { kind: 'baskets', n: 2 });
    L.trig(10, { sub: [S('villager', 'Остани при платната. Фенерът му стига до средата.', 'Търговецът')] });
    for (const x of [6, 20, 34, 48, 62, 78, 96, 116, 134, 152, 170, 190, 206]) L.d('torch', x, 17);
    // 1. Затварящите сергии: горе по навесите, долу между сергиите
    L.stall(17, G, 6); L.stall(27, G, 6); L.stall(37, G, 6); L.stall(47, G, 6);
    L.e('patrol', 30, G, { kind: 'guard', range: [17, 54], leash: [16, 56], dir: 1, lantern: true });
    L.e('prop', 24, G, { kind: 'baskets', n: 2, fill: '#e0b040' });
    L.trig(16, { task: 'Мини площада: горе по навесите или долу зад пазача' });
    // 2. Двете пресечки: ниша в зида, втори пазач, платното с разпорения шев
    L.stall(57, G, 5);
    L.fill(64, 16, 66, 21, 'S');
    L.stall(68, G, 5);
    L.e('patrol', 72, G, { kind: 'bashi', range: [68, 76], leash: [67, 78], dir: -1, lantern: true });
    L.fill(80, 14, 84, 21, 'S'); L.fill(80, 19, 83, 21, 'b');
    L.hint(78, 'В нишата пазачът не те вижда - изчакай там сигналът да се възстанови', { near: 2 });
    L.stall(75, G, 4);
    L.e('patrol', 98, G, { kind: 'bashi', range: [87, 110], leash: [86, 111], dir: -1, lantern: true });
    L.stall(92, G, 5); L.stall(103, G, 5);
    L.e('prop', 112, G, { kind: 'cloth', w: 2, h: 4, seam: true });
    L.fill(112, 15, 120, 21, 'S'); L.d('konak', 112, G, { w: 9, top: 15, bottom: 22 });
    L.secret(112, 19, 9, 3, 'S', { glint: 'always', name: 'зад платното' });
    L.e('heart', 115, G); L.e('coin', 117, G); L.e('coin', 118, G);
    L.trig(86, { task: 'Пресечи втората пресечка' });
    // 3. Празният площад: количката на търговеца е движеща се площадка
    L.e('mover', 124, G - 1.125, { id: 'cart', w: 3, path: 'line', dx: 22, dy: 0, period: 760, dwell: 110, style: 'cart' });
    L.e('npc', 122, G, { spr: 'villager', follow: 'cart', anim: 'idle', say: 'Хайде, качвай се!' });
    L.house(132, G, 9, { floors: 1, door: 3, shutters: '#4a3a2a' }); L.house(143, G, 9, { floors: 1, door: 5, shutters: '#4a3a2a' });
    L.e('patrol', 150, G, { kind: 'guard', range: [138, 166], leash: [126, 168], dir: -1, lantern: true });
    L.house(156, G, 10, { floors: 1, door: 4, shutters: '#4a3a2a' });
    L.trig(122, { task: 'Качи се на количката към покривите или мини зад нея' });
    L.hint(121, 'Количката е движеща се площадка - от нея стигаш покривите', { near: 2 });
    // 4. Сергията на Сава: той отмества кошовете пред прохода към канала
    L.stall(184, G, 7);
    L.e('npc', 190, G, { spr: 'sava', dir: -1, say: 'Покрай канала, синко.' });
    L.fill(196, 8, 197, 18, 'S'); L.fill(196, 19, 197, 21, 'W');
    L.e('prop', 193, G, { kind: 'baskets', n: 2 });
    L.trig(186, { near: 4, ground: true, flag: 'savaTalk', task: 'Излез покрай канала към воденицата (E)', clear: [196, 19, 197, 21], dialog: [
      SAVA('Преведоха ги през портата. Мостчето при мен е вдигнато.'),
      STOYAN('Покажи ми откъде да стигна до него.'),
      SAVA('Покрай канала. Ето, отмествам кошовете.'),
    ] });
    L.trig(176, { task: 'Намери Сава при изхода на пазара' });
    L.e('exit', 203, G, { door: true, look: 'door', need: 'savaTalk', needMsg: 'Първо говори със Сава' });
    L.hint(205, 'Вдясно е дворът на субашията - по избор', { near: 2 });
    const A = miniArena(L, 212, G, 'S', 'subasha');
    bossReward(L, 242, G);
    return def(L, 0, 3, 'Пазарът по здрач', 'Промъкни се през пазара до Сава', { bossArena: A, story: true, night: true, task: 'Намери Сава на пазара' });
  }

  // 1.4 Старата воденица: дъските над канала, колелото с гредите, подемникът в работилницата, мостчето
  function l14() {
    const L = new LB(248, 26, 'village', 114), G = 22;
    L.ground(0, 247, G);
    L.e('start', 2, G);
    L.d('oak', 3, G, { h: 140, clumps: 24, seed: 7 });
    // 1. Каналът: първата дъска спира до изходния камък
    L.water(10, 57, 24);
    L.e('mover', 10, 21, { w: 3, path: 'line', dx: 12, dy: 0, period: 420, dwell: 150, style: 'plank' });
    L.fill(26, 21, 28, 25, 'R');
    L.e('mover', 29, 21, { w: 3, path: 'line', dx: 10, dy: 0, period: 360, dwell: 100, phase: 0.5, style: 'plank' });
    L.fill(43, 20, 45, 25, 'R');
    L.e('mover', 46, 21, { w: 3, path: 'line', dx: 8, dy: 0, period: 300, dwell: 80, style: 'plank' });
    L.hint(6, 'Дъската спира до камъка - качи се, остани на нея и слез, когато спре', { near: 3 });
    L.trig(5, { task: 'Пресечи канала по дъските' });
    // 2. Колелото: Сава на долната греда, стъпалата на колелото, средната греда и външната площадка
    L.plat(63, 66, 19, 'L');
    L.e('npc', 65, 19, { spr: 'sava', dir: 1, say: 'Гледай стъпалата.' });
    L.trig(60, { sub: [SAVA('Гледай стъпалата. Те се връщат при теб.')], task: 'Изкачи се по колелото на воденицата' });
    L.water(68, 100, 24);
    L.plat(70, 72, 19, 'L');
    for (let i = 0; i < 4; i++) L.e('mover', 82, 14, { w: 3, path: 'circle', r: 6, period: 640, phase: i / 4, style: 'wheel' });
    L.plat(92, 94, 14, 'L'); L.plat(95, 97, 17, 'L');
    L.plat(95, 99, 9, 'L');
    L.hint(88, 'Два къси скока към средната греда или един висок към външната площадка', { near: 4 });
    // 3. Работилницата: лостът пуска подемника, таванът, складът под гредата
    L.fill(100, 6, 160, 7, 'S'); L.fill(101, 8, 159, 21, 'b');
    L.fill(100, 8, 100, 18, 'S'); L.fill(160, 8, 160, 21, 'S'); L.clear(160, 10, 160, 12); L.fill(160, 10, 160, 12, 'b');
    L.d('torch', 103, 16); L.d('torch', 130, 10); L.d('torch', 152, 10);
    L.e('hearth', 104, G);
    L.trig(101, { task: 'Дръпни лоста и се качи с подемника на тавана', pan: [178, 11, 90] });
    L.e('mover', 108, 21, { id: 'lift', w: 3, path: 'line', dx: 0, dy: -8, period: 300, ctrl: 'lift1', back: 300, style: 'lift' });
    L.e('lever', 111, G, { mover: 'lift1', toggle: true });
    L.hint(105, 'Лостът изпраща подемника горе. Скочи на тавана, преди да се върне долу', { near: 3 });
    L.plat(112, 158, 13);
    L.fill(140, 14, 149, 21, 'S');
    L.fill(134, 15, 139, 15, 'S'); L.plat(134, 139, 19);
    L.secret(140, 14, 9, 5, 'S', { glint: 'always', name: 'складът под гредата' });
    L.plat(145, 148, 16);
    L.e('heart', 142, 19); L.e('coin', 143, 19); L.e('coin', 144, 19);
    L.fill(140, 19, 149, 19, 'S'); L.fill(140, 14, 144, 14, 'S'); L.fill(149, 14, 149, 18, 'S');
    // 4. Мостчето: по външната греда до лоста, мостчето над канала
    L.plat(161, 165, 13, 'L'); L.plat(168, 172, 11, 'L');
    L.e('lever', 171, 11, { bridge: 'b1', flag: 'bridgeDown', task: 'Мини по мостчето към селската порта', sub: [SAVA('Димо оправи точно това колело миналата пролет.'), STOYAN('Сега е мой ред да му помогна.')] });
    L.water(176, 189, 24);
    L.e('bridge', 175, G, { id: 'b1', len: 14, dir: 1 });
    L.trig(161, { task: 'Стигни до лоста по външната греда' });
    L.d('gateDecor', 196, G, { w: 4, h: 5 });
    L.e('exit', 197, G, { door: true, look: 'door', need: 'bridgeDown', needMsg: 'Първо спусни мостчето' });
    L.hint(200, 'Вдясно е воденичният двор на Селим - по избор', { near: 2 });
    const A = miniArena(L, 206, G, 'S', 'selim');
    bossReward(L, 236, G);
    return def(L, 0, 4, 'Старата воденица', 'Мини през воденицата и спусни мостчето', { bossArena: A, story: true, task: 'Стигни до Сава при воденицата' });
  }

  // 1.5 Портата към Балкана: външният зид, резето, горната площадка, дворът, харманът с Пехливан Халил, конецът
  function l15() {
    const L = new LB(248, 26, 'village', 115), G = 22;
    L.ground(0, 247, G);
    L.e('start', 2, G);
    // 1. Външният зид: безопасен прозорец, подпорите или под дървената площадка
    L.fill(6, 14, 14, 15, 'S'); L.fill(6, 16, 6, 18, 'S'); L.fill(14, 16, 14, 17, 'S'); L.fill(7, 16, 13, 21, 'b');
    L.d('konak', 6, 16, { w: 9, top: 14, bottom: 16 });
    L.trig(8, { task: 'Мини покрай стражата до ключалката на портата' });
    L.hint(9, 'От прозореца се вижда пазачът. Горе по подпорите или долу под площадката, когато фенерът гледа встрани', { near: 3 });
    L.plat(18, 21, 18); L.plat(22, 25, 14);
    L.plat(28, 44, 17);
    L.e('patrol', 36, 17, { kind: 'guard', range: [29, 43], leash: [28, 44], dir: -1, lantern: true });
    L.plat(44, 45, 13);
    // външният зид; в основата му е тайна ниша, която води до ключалката
    L.fill(46, 10, 58, 21, 'S');
    L.d('merlons', 46, 10, { w: 13 });
    L.secret(46, 19, 13, 3, 'S', { glint: 'always', name: 'нишата в основата на зида' });
    L.e('heart', 50, G); L.e('coin', 53, G); L.e('coin', 55, G);
    // 2. Долната ключалка: часовой, резето в нишата, веригата към горния лост
    L.e('patrol', 74, G, { kind: 'bashi', range: [74, 74], leash: [60, 82], dir: -1, sentry: true, lantern: true });
    L.fill(64, 14, 70, 18, 'S'); L.fill(64, 19, 64, 21, 'S');
    L.e('lever', 67, G, { flag: 'bolt', task: 'Качи се на горната площадка при лоста на портата', sub: [STOYAN('Резето е свободно. Веригата се опъна.')] });
    L.e('prop', 67, 19, { kind: 'chain', x2: 124, y2: 9, flag: 'bolt' });
    L.trig(59, { task: 'Отклони часовоя и освободи резето в нишата (E)' });
    L.e('hearth', 86, G);
    // 3. Горната площадка: две движещи се стъпала, галерията, лостът на портата
    L.e('mover', 94, 20, { w: 3, path: 'line', dx: 0, dy: -6, period: 300, style: 'plank' });
    L.e('mover', 99, 15, { w: 3, path: 'line', dx: 0, dy: -6, period: 300, phase: 0.5, style: 'plank' });
    L.plat(103, 128, 8);
    L.fill(103, 4, 128, 4, 'S');
    L.e('lever', 124, 8, { gate: 'g1', need: 'bolt', needSay: 'Резето долу още държи веригата.', flag: 'gateUp', task: 'Мини през двора към портата' });
    L.trig(92, { task: 'Изкачи се по стъпалата до лоста на портата' });
    // 4. Дворът: портата, пазачът сменя обиколката си, ниският парапет
    L.e('hearth', 132, G);
    L.fill(138, 6, 140, 18, 'S'); L.fill(139, 19, 140, 21, 'b');
    L.d('gateDecor', 137, G, { w: 4, h: 5 });
    L.e('gate', 138, G, { h: 3, id: 'g1' });
    L.e('patrol', 146, G, { kind: 'guard', id: 'yardG', range: [142, 150], leash: [141, 168], dir: -1, lantern: true });
    L.trig(0, { need: 'gateUp', sub: [S('guard', 'Чух колелото. Провери двора!', 'Пазачът')], patrol: { id: 'yardG', range: [152, 166] } });
    L.fill(169, 20, 170, 21, 'S');
    L.e('stones', 172, G);
    // харманът пред прохода: Пехливан Халил (финален бос), след него портата напред се вдига
    L.trig(174, { task: 'Надвий Пехливан Халил на хармана' });
    const A = finalArena(L, 180, G, 'S', 'pehlivan');
    L.d('haystack', 188, G); L.d('haystack', 212, G); L.d('cart', 202, G);
    L.e('stones', 214, G, { refill: true });
    // 5. Първата следа: червеният конец на зида, Рада
    L.fill(228, 14, 247, 21, 'S'); L.d('merlons', 228, 14, { w: 20 });
    L.fill(228, 18, 240, 21, 'b');
    L.e('clue', 226, G, { kind: 'thread', flag: 'thread', task: 'Тръгни по горната пътека към гората', dialog: [STOYAN('Този конец е от пояса на Илия.'), RADA('Следвай го. Ще те чакам в заслона над реката.')] });
    L.e('npc', 233, G, { spr: 'rada', dir: -1, showIf: 'bossDown', say: 'Следвай конеца, Стояне.' });
    L.trig(222, { need: 'bossDown', task: 'Огледай зида при изхода' });
    L.e('exit', 238, G, { need: 'thread', needMsg: 'Огледай зида - нещо червено виси там' });
    return def(L, 0, 5, 'Портата към Балкана', 'Отвори портата и излез към Балкана', { bossArena: A, story: true, task: 'Стигни до портата към Балкана', noCoins: [[103, 128, 4]] });
  }

  // ================= ГЛАВА 2: БУКОВАТА ГОРА =================
  // Ниските маршрути вървят покрай водата, високите през корени и скала. Червените конци стават следа.
  const COAL = (t) => S('coal', t, 'Въглищарят');

  // 2.1 Буковете край потока: шишането, корените, наклонените стволове, разклонението, пътеката над потока
  function l21() {
    const L = new LB(252, 26, 'forest', 221), G = 22;
    L.ground(0, 251, G);
    beeches(L, [5, 44, 100, 150, 196, 228], G);
    L.e('start', 2, G);
    L.e('rifle', 8, G); L.d('fern', 7, G); L.e('stones', 11, G);
    L.hint(2, 'Дядовото шишане е под корените на стария бук', { near: 3 });
    // 1. Ниските корени и проходите под паднали стволове; първият конец на клона
    L.fill(14, 21, 15, 21, 'R'); L.fill(18, 20, 20, 21, 'R');
    L.fill(23, 18, 34, 18, 'R'); L.d('fern', 26, G); L.d('fern', 31, G);
    L.e('prop', 30, 20, { kind: 'thread' });
    L.trig(28, { flag: 'thread1', sub: [STOYAN('Илия. Още си с тях.')], task: 'Следвай конците към поляната' });
    L.fill(38, 20, 40, 21, 'R'); L.fill(44, 17, 54, 17, 'R'); L.fill(42, 19, 43, 21, 'R');
    L.e('stone', 49, G);
    L.hint(22, 'Под ствола се минава приведен - не скачай високо', { near: 2 });
    // 2. Наклонените стволове над дерето: първият е здрав, вторият се накланя; отдолу се връщаш в началото
    L.pit(62, 96, G); L.fill(62, 24, 96, 25, 'R');
    L.d('rock', 62, 26, { w: 40, h: 12 });
    L.plat(62, 72, 19, 'L');
    L.fill(73, 18, 75, 25, 'R');
    L.e('crumble', 76, 18, { w: 10, look: 'log', hold: 40 });
    L.fill(86, 18, 88, 25, 'R');
    L.plat(89, 96, 19, 'L');
    L.hint(60, 'Вторият ствол се накланя под теб - не се бави на него', { near: 2 });
    L.trig(60, { task: 'Мини по стволовете над дерето' });
    // 3. Разклонението: долу по тесните камъни в потока, горе по сухите площадки покрай патрула
    L.water(104, 140, 24);
    for (const x of [108, 112, 116, 120, 124, 128, 132, 136]) L.fill(x, 22, x, 25, 'R');
    L.fill(100, 19, 101, 21, 'R');
    L.plat(102, 108, 16, 'L'); L.plat(112, 118, 15, 'L'); L.plat(122, 128, 16, 'L'); L.plat(132, 139, 15, 'L');
    L.e('patrol', 115, 15, { kind: 'bashi', range: [112, 118], leash: [112, 118], dir: -1, gun: 2, lantern: true });
    L.trig(99, { sub: [STOYAN('Тежки стъпки към поляната. И някой е влачил крак.')], task: 'Избери пътя: долу по камъните или горе по площадките' });
    L.hint(101, 'Долу скоковете са къси, но камъните са тесни. Горе е сухо, но пази патрул', { near: 2 });
    // мястото, където пътищата се събират: паднало дърво, огнище, кухият дънер
    L.fill(141, 20, 150, 21, 'R');
    L.e('hearth', 146, 20);
    L.fill(152, 17, 165, 21, 'R');
    L.secret(152, 19, 14, 3, 'R', { vines: true, glint: 'always', name: 'кухият дънер' });
    L.e('heart', 156, G); L.e('ammo', 159, G); L.e('coin', 162, G);
    // 4. Пътеката над потока: широки корени нагоре и последният процеп
    L.fill(170, 19, 173, 21, 'R'); L.fill(175, 16, 178, 21, 'R'); L.fill(180, 13, 186, 21, 'R');
    L.plat(192, 205, 13, 'L');
    L.d('smoke', 204, 12, { ox: 8 });
    L.trig(169, { task: 'Изкачи се по корените и прескочи процепа' });
    L.e('exit', 199, 13, { h: 3, x2: 205 });
    L.hint(200, 'Долу вдясно е сечището на ловеца Абдула - по избор', { near: 6 });
    const A = miniArena(L, 212, G, 'R', 'avdzhi', { ammo: true });
    L.fill(225, 20, 226, 21, 'R');
    bossReward(L, 242, G);
    return def(L, 1, 1, 'Буковете край потока', 'Следвай конците на Илия към въглищарската поляна', { bossArena: A, story: true, ammoCount: 6, noCoins: [[62, 96, 24]], task: 'Вземи шишането и тръгни по следите' });
  }

  // 2.2 Въглищарската поляна: изглед отгоре, двата патрула с фенери, кошницата, конецът на перилото
  function l22() {
    const L = new LB(258, 26, 'forest', 222), G = 22;
    L.ground(0, 257, G);
    beeches(L, [2, 112, 166, 206], G);
    // 1. Пушекът: горният ръб, въглищарят при първата пещ
    L.fill(0, 14, 12, 21, 'R');
    L.e('start', 2, 14);
    L.trig(3, { pan: [62, 19, 130], task: 'Огледай обиколките на стражата отгоре' });
    L.e('npc', 18, G, { spr: 'coal', dir: -1, say: 'Тихо! Пазачите са навсякъде.' });
    L.e('hearth', 21, G);
    L.trig(15, { sub: [COAL('Заведоха ги надолу към реката. През пещерата ще ги видиш от Орловата скала.')], task: 'Мини покрай пещите, без да те видят' });
    for (const x of [30, 62, 92]) { L.d('rock', x - 2, G, { w: 40, h: 10 }); L.d('smoke', x, G, { ox: 10 }); }
    // 2. Огнищата: два патрула, площадки зад купчините дърва
    L.fill(26, 19, 28, 21, 'W'); L.fill(56, 19, 58, 21, 'W'); L.fill(88, 19, 90, 21, 'W');
    L.plat(32, 38, 17); L.plat(44, 50, 17); L.plat(66, 72, 16); L.plat(80, 86, 16); L.plat(94, 100, 17);
    L.e('patrol', 44, G, { kind: 'bashi', range: [30, 54], leash: [29, 55], dir: 1, lantern: true });
    L.e('patrol', 76, G, { kind: 'bashi', range: [60, 100], leash: [59, 102], dir: -1, gun: 2, lantern: true });
    L.hint(24, 'По фенера се вижда кой от двамата е чул сигнала', { near: 2 });
    // 3. Платформите: кошницата за въглища, конецът на перилото горе
    L.e('mover', 106, 21, { w: 3, path: 'line', dx: 0, dy: -9, period: 420, dwell: 110, style: 'basket' });
    L.trig(103, { task: 'Качи се с кошницата на горните площадки' });
    L.plat(110, 140, 12);
    L.e('prop', 126, 12, { kind: 'thread' });
    L.trig(124, { y: 12, h: 3, flag: 'thread2', sub: [STOYAN('Пак конец. Значи вървя по техния път.')], task: 'Стигни до факлата пред пещерата' });
    L.e('patrol', 124, G, { kind: 'bashi', range: [110, 140], leash: [104, 142], dir: 1 });
    // отместената цепеница: нисък обход под купчината дърва
    L.fill(144, 17, 156, 21, 'W');
    L.secret(144, 19, 13, 3, 'W', { glint: 'always', name: 'под купчината дърва' });
    L.e('heart', 148, G); L.e('coin', 151, G); L.e('ammo', 154, G);
    // 4. Камъкът при пещерата: последната открита площадка в дима
    for (const x of [166, 186]) { L.d('rock', x - 2, G, { w: 36, h: 9 }); L.d('smoke', x, G, { ox: 10 }); }
    L.plat(160, 166, 17); L.plat(172, 178, 16); L.plat(184, 190, 17);
    L.e('patrol', 182, G, { kind: 'bashi', range: [162, 200], leash: [160, 202], dir: -1, lantern: true });
    L.d('torch', 206, 17);
    L.e('exit', 208, G, { door: true, look: 'cave' });
    L.trig(196, { task: 'Влез в пещерата (E)' });
    L.hint(210, 'Вдясно е огнището на въглищаря Кара Хасан - по избор', { near: 2 });
    const A = miniArena(L, 218, G, 'R', 'komurdzhi');
    bossReward(L, 248, G);
    return def(L, 1, 2, 'Въглищарската поляна', 'Мини покрай пещите до пещерата', { bossArena: A, story: true, task: 'Огледай поляната от ръба' });
  }

  // 2.3 Пещерата на ехото: ниски сводове и долна пътека за връщане, падащи камъни, двете галерии, светлина
  function l23() {
    const L = new LB(286, 30, 'forest', 223), G = 22;
    L.ground(0, 285, G);
    L.fill(8, 0, 285, 4, 'R'); L.fill(8, 5, 285, G - 1, 'b');
    L.fill(8, 5, 9, 15, 'R');
    // долната пътека (за връщане при падане): редове 24-26 под главния под
    L.fill(10, 24, 226, 26, 'b');
    L.e('start', 2, G);
    L.trig(3, { task: 'Мини през пещерата към светлината' });
    for (const [x, y] of [[13, 18], [24, 18], [40, 15], [52, 16], [132, 17], [150, 10], [176, 16], [204, 16], [222, 17]]) L.d('torch', x, y);
    // 1. Ниските сводове и пропадания към долната пътека
    L.fill(18, 5, 30, 16, 'R'); L.fill(22, 20, 23, 21, 'R');
    L.clear(34, 22, 37, 23); L.fill(40, 18, 42, 21, 'R'); L.clear(44, 22, 48, 23); L.fill(49, 19, 51, 21, 'R');
    L.clear(31, 22, 32, 23); L.plat(31, 32, 24);
    // процепът в свода с различен цвят: скрита ниша с храна
    L.plat(33, 35, 19); L.plat(31, 32, 16);
    L.secret(26, 13, 5, 3, 'R', { glint: 'always', name: 'процепът в свода' });
    L.e('heart', 27, 16); L.e('coin', 29, 16);
    L.hint(32, 'Факлите светят край местата за стъпване. Ако паднеш, долната пътека те връща', { near: 3 });
    L.trig(33, { sub: [STOYAN('Следващата светлина е ниско. Оттам има стъпка.')] });
    // 2. Каменната зала: падащи камъни между колоните, сигурни островчета под ниски скали
    for (const x of [70, 128]) L.fill(x, 5, x + 1, 21, 'R');
    L.clear(70, 18, 71, 21); L.clear(128, 18, 129, 21);
    for (const [a, b] of [[84, 88], [100, 104], [116, 120]]) L.fill(a, 5, b, 12, 'R');
    L.e('rockfall', 0, 0, { zones: [[73, 83], [89, 99], [105, 115], [121, 127]], y: 5, period: 55, warn: 50 });
    L.hint(72, 'Прахът показва къде ще падне камък. Под ниските скали е сигурно', { near: 2 });
    L.trig(72, { task: 'Пресечи залата между падащите камъни' });
    L.e('hearth', 134, G);
    // 3. Двете галерии: горе през широкия процеп, долу под ниски сводове с движеща се площадка
    L.plat(136, 138, 18); L.plat(140, 142, 14);
    L.plat(143, 159, 11); L.plat(165, 196, 11);
    L.fill(150, 14, 160, 18, 'R');
    L.clear(168, 22, 180, 23); L.fill(168, 24, 180, 26, 'R');
    L.e('mover', 168, 21, { w: 3, path: 'line', dx: 10, dy: 0, period: 360, dwell: 60, style: 'stone' });
    L.fill(182, 14, 196, 18, 'R');
    L.trig(136, { task: 'Горе през процепа или долу под сводовете' });
    // двете галерии се събират
    L.plat(197, 199, 14); L.plat(200, 202, 18);
    L.trig(202, { sub: [STOYAN('Стъпки... някой върви към изхода.')] });
    L.e('patrol', 214, G, { kind: 'bashi', range: [206, 224], leash: [204, 226], dir: -1, lantern: true });
    // 4. Светлина отвън: последният скок над процепа, гласът отдалеч
    L.clear(229, 22, 233, 29);
    L.clear(234, 0, 285, 4); L.clear(234, 5, 285, G - 1);
    L.trig(226, { sub: [S('bashi', 'Към моста! Онези, тримата, вече са отвъд реката.', 'Глас отдалеч')], task: 'Излез от пещерата към Орловата скала (E)' });
    L.e('exit', 238, G, { door: true, look: 'sign' });
    L.hint(240, 'Вдясно, в дълбокото, е пазачът Хамза - по избор', { near: 2 });
    const A = miniArena(L, 248, G, 'R', 'hamza', { top: 6 });
    L.fill(246, 0, 285, 5, 'R');
    bossReward(L, 278, G);
    return def(L, 1, 3, 'Пещерата на ехото', 'Мини през пещерата към Орловата скала', { bossArena: A, story: true, night: true, noCoins: [[10, 226, 27]], task: 'Влез в пещерата' });
  }

  // 2.4 Орловата скала: серпентини, ронливият отвес, двете лица, гледката към четата
  function l24() {
    const L = new LB(200, 44, 'forest', 224), G = 40, TOP = 10;
    L.ground(0, 199, G);
    L.fill(56, TOP, 140, G - 1, 'R');
    L.d('cliffBack', 0, G, { w: 56, h: 32 });
    beeches(L, [2, 48], G);
    L.e('start', 2, G);
    L.trig(3, { pan: [90, TOP, 140], task: 'Изкачи се на Орловата скала' });
    L.trig(4, { sub: [STOYAN('Отгоре ще видя накъде ги водят.')] });
    // 1. Подножието: широки серпентини
    L.plat(10, 28, 36, 'L'); L.plat(2, 20, 32, 'L'); L.plat(14, 32, 28, 'L');
    L.e('hearth', 22, 28);
    L.e('stones', 30, 28);
    // 2-3. Ронливият отвес и двете лица: слънчево (ляво, дълги пролуки) и сенчесто (дясно, къси скокове, патрул)
    L.fill(10, 24, 13, 24, 'R'); L.e('crumble', 5, 21, { w: 3, look: 'slab', hold: 34 }); L.fill(9, 18, 12, 18, 'R'); L.e('crumble', 14, 15, { w: 3, look: 'slab', hold: 34 });
    L.fill(34, 25, 37, 25, 'R'); L.fill(30, 22, 32, 22, 'R'); L.fill(35, 19, 38, 19, 'R');
    L.plat(40, 54, 16, 'L');
    L.e('patrol', 48, 16, { kind: 'bashi', range: [42, 54], leash: [41, 54], dir: -1, gun: 2 });
    L.hint(10, 'Камъчетата под краката издават хлабавата плоча', { near: 3 });
    L.trig(14, { y: 28, h: 3, task: 'Слънчевата страна вляво или сенчестата вдясно' });
    // под върха двете линии се събират
    L.plat(18, 30, 13, 'L'); L.plat(32, 40, 13, 'L'); L.fill(44, 11, 55, 12, 'R');
    // старата греда под последния отвес: прескача една серпентина (засъхналият мъх подсказва)
    L.fill(24, 30, 31, 32, 'R');
    L.secret(24, 29, 8, 3, 'R', { vines: true, glint: 'always', name: 'старата греда' });
    L.e('heart', 27, 32); L.plat(30, 31, 29);
    // 4. Гледка към четата: реката, белият хан, тримата пленници на другия бряг
    L.trig(64, { pan: [176, 32, 170], sub: [STOYAN('Ето ги. Малкият хан е точно пред тях.')], task: 'Слез по задната тераса към заслона на Рада (E)' });
    L.water(141, 168, 38);
    L.fill(169, 34, 199, 39, 'R'); L.house(178, 34, 12, { floors: 1, door: 6, shutters: '#5a5a5a' });
    L.e('npc', 171, 34, { spr: 'comrade2', anim: 'sad', dir: 1 });
    L.e('npc', 173, 34, { spr: 'neda', anim: 'sad', dir: 1 });
    L.e('npc', 175, 34, { spr: 'comrade1', anim: 'sad', dir: 1 });
    L.e('npc', 192, 34, { spr: 'bashi', anim: 'idle', dir: -1 });
    L.e('exit', 80, TOP, { door: true, look: 'sign' });
    L.hint(84, 'Вдясно по върха е гнездото на кумбараджията - по избор', { near: 2 });
    const A = miniArena(L, 92, TOP, 'R', 'kumbaradzhi', { top: 0, ammo: true });
    const gr = gunnerRock(L, A, TOP);
    const b = L.ents.find((e) => e.type === 'boss'); b.x = gr.bx; b.y = gr.by; b.cx = gr.cx;
    bossReward(L, 122, TOP);
    return def(L, 1, 4, 'Орловата скала', 'Изкачи скалата и виж накъде водят четата', { bossArena: A, story: true, noCoins: [[141, 199]], task: 'Изкачи се на Орловата скала' });
  }

  // 2.5 Заслонът на Рада: под задната веранда, дворът, срещата и картата, Кара Мустафа, слизането към реката
  function l25() {
    const L = new LB(244, 26, 'forest', 225), G = 22;
    L.ground(0, 243, G);
    beeches(L, [4, 26, 56, 96, 150], G);
    L.e('start', 2, G);
    // 1. Под задната веранда: два фенера между дърветата
    L.plat(18, 44, 17);
    L.d('hut', 20, G, { w: 8 });
    L.fill(31, 19, 33, 21, 'R');
    L.e('patrol', 22, G, { kind: 'bashi', range: [14, 29], leash: [12, 30], dir: 1, lantern: true });
    L.e('patrol', 40, G, { kind: 'bashi', range: [35, 52], leash: [34, 54], dir: -1, lantern: true, gun: 2 });
    L.trig(6, { task: 'Мини покрай фенерите до заслона' });
    L.hint(8, 'Откъдето свириш, натам отива патрулът: горе се освобождава верандата, долу проходът край камъка', { near: 3 });
    // дъската с листовидна шарка: обход под верандата
    L.fill(46, 18, 54, 21, 'W');
    L.secret(46, 19, 9, 3, 'W', { glint: 'always', name: 'обходът под верандата' });
    L.e('heart', 49, G); L.e('ammo', 52, G);
    L.e('hearth', 58, G);
    // 2. Дворът на заслона: горе дълъг скок през напуканата дъска, долу две ниши
    L.plat(60, 65, 17); L.e('crumble', 66, 17, { w: 4, hold: 30 }); L.plat(70, 78, 17);
    L.fill(68, 14, 71, 21, 'R'); L.fill(68, 19, 70, 21, 'b');
    L.fill(84, 14, 87, 21, 'R'); L.fill(84, 19, 86, 21, 'b');
    L.plat(82, 90, 13);
    L.e('patrol', 78, G, { kind: 'bashi', range: [72, 83], leash: [71, 83], dir: 1, lantern: true });
    L.e('patrol', 96, G, { kind: 'guard', range: [88, 104], leash: [88, 106], dir: -1, lantern: true });
    L.hint(60, 'Горе: скочи през напуканата дъска. Долу: чакай в нишите патрулите да се разминат', { near: 2 });
    // 3. Срещата с Рада вътре в заслона, картата до брода
    L.fill(108, 12, 132, 13, 'W'); L.fill(108, 14, 108, 18, 'W'); L.fill(109, 14, 131, 21, 'b');
    L.d('torch', 114, 16); L.d('torch', 126, 16);
    L.e('rada', 120, G, { dir: -1, say: 'Брода, Стояне. Сала на острова.' });
    L.trig(114, { near: 6, ground: true, flag: 'map', task: 'Излез през задния капак (лост)', toast: 'Рада ти даде карта до брода', dialog: [
      STOYAN('Видях тримата да минават покрай хана.'),
      RADA('Тогава пресечи през брода. Търси сал на острова.'),
      RADA('Но долу при реката пази Кара Мустафа с пушкарите си.'),
      RADA('Аз ще мина по билото. Среща при стражевата кула.'),
    ] });
    L.e('hearth', 128, G);
    // 4. Задният излаз: лостът на капака, скални тераси надолу
    L.fill(132, 14, 132, 18, 'W'); L.fill(132, 19, 132, 21, 'b');
    L.e('door', 132, G, { h: 3, id: 'hatch' });
    L.e('lever', 130, G, { door: 'hatch', need: 'map', needSay: 'Първо Рада.' });
    L.fill(136, 20, 139, 21, 'R'); L.fill(141, 21, 143, 21, 'R');
    L.trig(134, { pan: [216, 22, 90], task: 'Слез към реката' });
    // Кара Мустафа пази слизането (финален бос)
    const A = finalArena(L, 150, G, 'R', 'mustafa', { top: 4, ammo: true });
    L.plat(154, 159, 18, 'L'); L.fill(163, 20, 164, 21, 'R'); L.fill(180, 20, 182, 21, 'R'); L.fill(183, 18, 186, 21, 'R');
    L.d('fern', 156, G); L.d('bush', 168, G, { w: 22 });
    // 5. Слизането към реката: от заслона до първия сух камък
    L.water(196, 232, 24);
    for (const [x, t] of [[199, 21], [204, 22], [209, 21], [214, 22], [219, 21], [224, 21]]) L.fill(x, t, x + 1, 25, 'R');
    L.fill(229, 21, 233, 25, 'R');
    L.e('exit', 229, 21, { h: 3, x2: 233, need: 'map', needMsg: 'Без картата на Рада не намираш брода' });
    return def(L, 1, 5, 'Заслонът на Рада', 'Стигни до Рада и слез към реката', { bossArena: A, story: true, noCoins: [[108, 132, 12]], task: 'Стигни до заслона на Рада' });
  }

  // ================= ГЛАВА 3: КАМЕННАТА КЛИСУРА =================
  // Водата променя местата за стъпване: първо цикълът се чете от сигурен бряг, после се съчетава
  // със сал, вертикални скокове и избор на маршрут под моста. В хана Стоян научава за разсъмването.
  const BOAT = (t) => S('oldman', t, 'Лодкарят');
  const white = (L, x) => L.fill(x, 23, x + 1, 27, 'R');
  const high = (L, a, b) => L.fill(a, 19, b, 27, 'R');

  // 3.1 Бродът с белите камъни: първият камък, ниският ръкав, завоят при тръстиките, островът
  function l31() {
    const L = new LB(250, 28, 'gorge', 331), G = 22;
    L.ground(0, 249, G);
    L.e('start', 2, G);
    L.trig(3, { sub: [STOYAN('Белите камъни ще излязат пак. Ще чакам на високия.')], task: 'Пресечи брода, когато водата спадне' });
    L.hint(5, 'Бялата пяна значи, че водата се вдига. Чакай на високите скали', { near: 3 });
    // 1. Първият камък: къс скок, сухо от двете страни
    L.water(12, 30, 25);
    white(L, 14); L.fill(18, 20, 20, 27, 'R'); white(L, 23); L.fill(27, 20, 29, 27, 'R');
    L.e('tide', 0, 0, { x0: 12, x1: 30, low: 25, high: 22, period: 640 });
    // 2. Ниският ръкав: групи камъни между високи скали
    L.water(36, 108, 25);
    L.e('tide', 0, 0, { x0: 36, x1: 108, low: 25, high: 21, period: 720, phase: 0.2 });
    white(L, 39); white(L, 43); high(L, 47, 50);
    white(L, 56); high(L, 60, 63);
    white(L, 67); white(L, 71); white(L, 75); high(L, 79, 82);
    white(L, 86); white(L, 90); high(L, 94, 97); white(L, 101); white(L, 105);
    L.e('hearth', 95, 19);
    L.hint(46, 'Два къси скока или един дълъг - между групите чакай на високото', { near: 2 });
    // 3. Завоят при тръстиките: долу по ниските камъни, горе по корените и падащата греда
    L.water(114, 150, 25);
    L.e('tide', 0, 0, { x0: 114, x1: 150, low: 25, high: 22, period: 600, phase: 0.5 });
    for (const x of [117, 121, 125, 129, 133, 137, 141, 145]) white(L, x);
    L.fill(112, 19, 113, 21, 'R');
    L.plat(115, 118, 16, 'L'); L.plat(122, 125, 14, 'L'); L.e('crumble', 127, 14, { w: 8, look: 'log', hold: 50 }); L.plat(137, 140, 15, 'L'); L.plat(143, 147, 17, 'L');
    L.trig(109, { task: 'Долу по ниските камъни или горе по корените' });
    // извитият сноп тръстика: скрита пътека до храна върху сухо пънче
    L.fill(152, 17, 158, 21, 'R');
    L.secret(152, 19, 7, 3, 'R', { vines: true, glint: 'always', name: 'пътеката в тръстиката' });
    L.e('heart', 154, G); L.e('coin', 156, G);
    L.d('bush', 150, G, { w: 24 });
    // 4. Чакълестият остров: лодкарят, платът със синия ромб, площадката до сала
    L.water(162, 168, 25); white(L, 165);
    L.e('npc', 188, G, { spr: 'oldman', dir: -1, say: 'Салът те чака.' });
    L.trig(184, { near: 5, ground: true, flag: 'rhomb1', toast: 'Взе парчето плат със синия ромб', task: 'Качи се на дървената площадка до сала', dialog: [
      BOAT('Намерих това закачено в ракитата. Твое ли е?'),
      STOYAN('Шевицата на Неда. Тя е минала оттук.'),
    ] });
    L.plat(194, 199, 20, 'T');
    L.water(200, 203, 25);
    L.e('mover', 200, 22.75, { w: 4, path: 'line', dx: 0, dy: 0, period: 400, style: 'raft' });
    L.e('exit', 194, 20, { h: 2, x2: 199, need: 'rhomb1', needMsg: 'Първо говори с лодкаря' });
    L.hint(196, 'Вдясно на брега е бродарят Мурад - по избор', { near: 3 });
    const A = miniArena(L, 210, G, 'R', 'murad');
    bossReward(L, 240, G);
    return def(L, 2, 1, 'Бродът с белите камъни', 'Пресечи брода до сала на острова', { bossArena: A, story: true, task: 'Пресечи брода' });
  }

  // 3.2 Въженият сал: салът тръгва, щом се качиш; ниският свод; решетката; последният завой с прилива
  function l32() {
    const L = new LB(284, 28, 'gorge', 332), G = 22;
    L.ground(0, 283, G);
    L.water(6, 232, 25);
    L.e('start', 2, G);
    L.trig(3, { task: 'Пресечи реката със сала' });
    L.hint(3, 'Салът тръгва, щом стъпиш на него. С лоста на спирката го викаш обратно', { near: 3 });
    // 1. Качването: кратка учебна отсечка
    L.e('mover', 6, 22.75, { w: 4, path: 'ferry', stops: [6, 22], rider: true, call: 'f1', style: 'raft' });
    L.e('lever', 4, G, { call: 'f1', stop: 0, toggle: true });
    L.fill(27, 20, 30, 27, 'R'); L.e('lever', 29, 20, { call: 'f1', stop: 1, toggle: true });
    // 2. Ниският свод: слез преди скалата, мини отгоре, качи се отсреща
    L.e('mover', 32, 22.75, { w: 4, path: 'ferry', stops: [32, 50, 68], rider: true, call: 'f2', style: 'raft' });
    L.trig(31, { sub: [BOAT('При ниския свод слез на камъка. Салът ще излезе оттатък.')] });
    L.fill(55, 16, 64, 20, 'R');
    L.plat(54, 54, 19, 'L');
    L.e('lever', 56, 16, { call: 'f2', stop: 1, toggle: true }); L.e('lever', 63, 16, { call: 'f2', stop: 2, toggle: true });
    L.plat(65, 66, 19, 'L');
    // 3. Заклещването: решетката, терасите, лостът горе
    L.e('mover', 72, 22.75, { w: 4, path: 'ferry', stops: [72, 96, 126], rider: true, call: 'f3', style: 'raft', block: { at: 1, need: 'grate', say: 'Решетката е спусната. Лостът е горе на скалата.' } });
    L.fill(108, 14, 108, 18, 'R'); L.e('gate', 108, G, { h: 3, id: 'grate' });
    L.plat(100, 102, 19, 'L'); L.plat(103, 106, 16, 'L'); L.plat(104, 111, 13, 'L');
    L.e('hearth', 104, 16);
    L.e('lever', 110, 13, { gate: 'grate', flag: 'grate', task: 'Качи се пак на сала' });
    L.trig(98, { task: 'Отвори решетката с лоста горе на скалата' });
    L.e('lever', 101, 19, { call: 'f3', stop: 1, toggle: true });
    // тесният корниз на втората скала: провизии
    L.fill(112, 9, 118, 13, 'R');
    L.secret(112, 10, 6, 3, 'R', { glint: 'always', name: 'тесният корниз' });
    L.e('heart', 114, 13); L.e('coin', 116, 13);
    // 4. Последният завой: приливът стига ниската страна на сала - прехвърли се на сухото
    L.e('mover', 130, 22.75, { w: 4, path: 'ferry', stops: [130, 154, 178, 202, 226], rider: true, call: 'f4', style: 'raft' });
    L.e('tide', 0, 0, { x0: 128, x1: 232, low: 25, high: 22, period: 620 });
    for (const x of [150, 174, 198, 222]) { L.plat(x, x + 2, 19, 'L'); L.e('lever', x + 1, 19, { call: 'f4', stop: (x - 126) / 24, toggle: true }); }
    L.hint(127, 'Ако пяната стигне сала, прехвърли се на сухото и изчакай', { near: 2 });
    L.trig(128, { task: 'Стигни другия бряг' });
    L.trig(232, { sub: [STOYAN('Ето го брегът. Оттук нагоре.')] });
    L.e('exit', 238, G, { door: true, look: 'sign' });
    L.hint(240, 'Вдясно е сейменът Бекир - по избор', { near: 2 });
    const A = miniArena(L, 248, G, 'R', 'bekir', { ammo: true });
    L.fill(261, 20, 262, 21, 'R');
    bossReward(L, 278, G);
    return def(L, 2, 2, 'Въженият сал', 'Пресечи реката със сала', { bossArena: A, story: true, task: 'Качи се на сала' });
  }

  // 3.3 Зад водопада: струите, сухата вдлъбнатина, вертикалният проход, площадката над пада
  function l33() {
    const L = new LB(200, 34, 'gorge', 333), G = 30;
    L.ground(0, 199, G);
    L.water(14, 120, 32);
    L.d('cliffBack', 14, 32, { w: 107, h: 30 });
    L.d('waterfall', 22, 0, { y0: 2, y1: 32, w: 12 }); L.d('waterfall', 52, 0, { y0: 2, y1: 32, w: 18 }); L.d('waterfall', 77, 0, { y0: 2, y1: 32, w: 10 });
    L.e('start', 2, G);
    L.trig(3, { pan: [130, 6, 110], task: 'Изкачи се зад водопада до керванджийския път' });
    L.hint(6, 'Мокрите ръбове са хлъзгави на вид - светлите площадки са здрави', { near: 3 });
    // 1-2. Брегът и първата струя: тънката идва преди силната
    L.fill(14, 27, 18, 31, 'R');
    L.fill(20, 24, 27, 31, 'R');
    L.e('stream', 23, 0, { y1: 24, w: 2, period: 300 });
    L.fill(29, 22, 32, 31, 'R');
    L.trig(19, { sub: [STOYAN('Тук има сушина. Ще скоча, като отслабне.')] });
    L.hint(20, 'Тънката струя идва преди силната - тогава изчакай', { near: 2 });
    // сухата вдлъбнатина с огнището
    L.fill(34, 22, 40, 31, 'R'); L.fill(34, 16, 40, 17, 'R');
    L.e('hearth', 37, 22);
    // 3. Вертикалният проход: широка тераса, два къси скока, мокър излаз, движеща се площадка
    L.fill(42, 18, 48, 31, 'R');
    L.plat(50, 51, 15, 'L'); L.plat(46, 47, 12, 'L'); L.plat(52, 55, 9, 'L');
    L.e('stream', 53, 0, { y1: 9, w: 3, period: 280, phase: 0.3 });
    L.e('mover', 57, 9, { w: 3, path: 'line', dx: 8, dy: 0, period: 360, dwell: 60, style: 'plank' });
    L.plat(68, 72, 9, 'L');
    L.trig(42, { task: 'Мини по терасите и площадката над пада' });
    // 4. Скалната площадка над пада: последната струя и дълъг скок към перваза
    L.fill(74, 8, 82, 11, 'R');
    L.e('stream', 78, 0, { y1: 8, w: 2, period: 260, phase: 0.6 });
    L.fill(87, 6, 139, 8, 'R'); L.fill(144, 6, 181, 8, 'R'); L.fill(186, 6, 199, 8, 'R'); L.plat(182, 185, 6, 'L');
    // нишата зад струята: прескача една площадка
    L.fill(110, 2, 118, 5, 'R');
    L.secret(110, 3, 9, 3, 'R', { glint: 'always', name: 'нишата зад струята' });
    L.e('heart', 112, 6); L.e('coin', 114, 6); L.e('coin', 116, 6);
    L.e('clue', 130, 6, { kind: 'rhomb', flag: 'rhomb2', sub: [STOYAN('Още един ромб. Видяла е, че може да я последвам.')], task: 'Тръгни по керванджийския път към хана' });
    L.e('exit', 190, 6, { h: 3, x2: 199, need: 'rhomb2', needMsg: 'Огледай пътя - нещо синьо се вее по ракитата' });
    L.hint(138, 'Отдолу при брега е деребеят Шакир - по избор', { near: 2 });
    const A = miniArena(L, 150, G, 'R', 'shakir', { top: 18 });
    L.fill(178, 0, 179, 5, '.'); L.fill(178, 6, 179, 8, 'R');
    bossReward(L, 180, G);
    for (const y of [26, 22, 18, 14, 10]) L.plat(182, 185, y, 'L');
    return def(L, 2, 3, 'Зад водопада', 'Изкачи се зад водопада до пътя за хана', { bossArena: A, story: true, task: 'Изкачи се зад водопада' });
  }

  // 3.4 Керванджийският хан: конюшнята, прозорецът под чардака, стълбата или гредите, ключът и бележката
  function l34() {
    const L = new LB(172, 26, 'gorge', 334), G = 22;
    L.ground(0, 171, G);
    L.e('start', 2, G);
    L.trig(3, { task: 'Влез в хана през конюшнята (E)' });
    // 1. Конюшнята: вратата край яслите, горе по гредите или долу през преградите
    L.fill(8, 12, 40, 13, 'W'); L.fill(9, 14, 39, 21, 'b'); L.fill(8, 14, 8, 18, 'W'); L.fill(8, 19, 8, 21, 'b');
    L.e('door', 8, G, { h: 3 });
    L.fill(40, 17, 40, 18, 'W'); L.fill(40, 14, 40, 16, 'b');
    L.fill(12, 20, 14, 21, 'W'); L.fill(22, 20, 22, 21, 'W'); L.fill(30, 20, 30, 21, 'W');
    L.plat(14, 19, 16, 'L'); L.plat(23, 27, 16, 'L'); L.plat(31, 39, 16, 'L');
    L.e('hearth', 34, 16);
    L.d('haystack', 18, G);
    L.e('patrol', 54, G, { kind: 'guard', range: [44, 66], leash: [42, 68], dir: -1, lantern: true });
    L.trig(10, { task: 'Мини двора: по гредите или долу, когато фенерът се обърне' });
    // горният обход: от прозореца над двора
    L.plat(41, 44, 16, 'L'); L.stall(50, G, 5); L.plat(60, 64, 16, 'L'); L.plat(70, 73, 15, 'L');
    // 2. Стената под чардака: защитен прозорец, разговорът за разсъмването
    L.fill(72, 16, 77, 18, 'R'); L.fill(77, 19, 77, 21, 'R');
    L.trig(73, { x2: 76, y: G, h: 2, flag: 'heard', task: 'Стигни до ключа и бележката на чардака', sub: [S('guard', 'На разсъмване тримата излизат през външната порта на крепостта.', 'Пазачът')] });
    L.house(80, G, 20, { door: 8, chimneyAt: 0.2 });
    L.plat(81, 98, 17, 'T');
    L.e('key', 90, 17, { msg: 'Взе ключа от стражницата на моста!' });
    L.e('clue', 95, 17, { kind: 'note', flag: 'note', task: 'Излез по задния навес към моста', dialog: [
      S('sultan', 'Заповед: на разсъмване пленниците да излязат през външната порта на крепостта.', 'Бележката'),
      STOYAN('Значи трябва да ги намеря тази нощ. Първо мостът.'),
    ] });
    // 3. Кепенците: долу лостът спуска стълбата; горе през покрива
    L.e('lever', 78, G, { flag: 'ladder' });
    L.e('prop', 79, G, { kind: 'ladder', h: 5, showIf: 'ladder' });
    L.trig(0, { need: 'ladder', fill: [79, 20, 80, 20, '='] });
    L.hint(76, 'Лостът спуска стълбата към чардака', { near: 2 });
    // подбитият край на задния навес: пряк път от стряхата
    L.plat(100, 106, 14, 'T'); L.fill(101, 10, 106, 13, 'S');
    L.secret(101, 11, 6, 3, 'S', { glint: 'always', name: 'подбитият край на навеса' });
    L.e('heart', 103, 14); L.e('coin', 105, 14);
    // 4. Изходът към моста: задният навес и стъпалата
    L.stall(104, G, 6);
    L.fill(110, 21, 112, 21, 'R');
    L.e('exit', 118, G, { door: true, look: 'sign', need: ['key', 'note'], needMsg: 'Вземи ключа и бележката от чардака' });
    L.hint(120, 'Вдясно е ханджията Ибиш - по избор', { near: 2 });
    const A = miniArena(L, 128, G, 'S', 'ibish');
    bossReward(L, 158, G);
    return def(L, 2, 4, 'Керванджийският хан', 'Вземи ключа и бележката от хана', { bossArena: A, story: true, task: 'Влез в хана' });
  }

  // 3.5 Каменният мост: горе покрай двата пазача или долу под сводовете, Балабан, стражарницата, първият сняг
  function l35() {
    const L = new LB(214, 28, 'gorge', 335), G = 22;
    L.ground(0, 213, G);
    L.e('start', 2, G);
    L.e('hearth', 10, G);
    L.trig(3, { pan: [72, 14, 120], sub: [STOYAN('Горе са фенерите. Долу е водата.')], task: 'Избери пътя: горе по моста или долу под сводовете' });
    L.fill(4, 10, 8, 21, 'S'); L.fill(4, 18, 8, 21, 'b'); L.d('merlons', 4, 10, { w: 5 });
    // мостът: горе пазачите, долу сводовете и приливите
    L.plat(14, 16, 19); L.plat(17, 19, 16);
    L.fill(22, 12, 121, 13, 'S'); L.d('merlons', 22, 12, { w: 100 });
    L.water(22, 121, 25);
    for (const x of [22, 46, 70, 94]) { L.fill(x, 14, x + 1, 19, 'S'); L.fill(x, 23, x + 1, 27, 'S'); }
    L.fill(120, 14, 121, 19, 'S'); L.fill(120, 23, 121, 27, 'S');
    L.e('tide', 0, 0, { x0: 22, x1: 121, low: 25, high: 22, period: 840 });
    // горе: два пазача се обръщат по различно време, ниша в стената, нисък парапет
    L.e('patrol', 52, 12, { kind: 'guard', range: [52, 52], leash: [24, 68], dir: -1, sentry: true, lantern: true });
    L.e('patrol', 98, 12, { kind: 'guard', range: [98, 98], leash: [74, 118], dir: -1, sentry: true, lantern: true, st0: 160 });
    L.fill(60, 9, 63, 11, 'S'); L.fill(61, 11, 62, 11, 'b');
    L.fill(82, 11, 82, 11, 'S');
    L.hint(20, 'Горе: изсвири от нишата и мини, когато пазачът гледа встрани', { near: 2 });
    // долу: издатини, сухи корнизи, пяната предупреждава
    L.fill(14, 23, 21, 27, 'R'); L.fill(14, 22, 21, 22, '.');
    for (const [a, b, t] of [[25, 28, 23], [31, 34, 23], [37, 41, 19], [44, 45, 23], [49, 52, 23], [55, 58, 23], [61, 66, 19], [74, 77, 23], [80, 83, 23], [86, 91, 19], [98, 101, 23], [104, 107, 23], [110, 114, 19], [117, 118, 23]]) L.fill(a, t, b, 27, 'R');
    L.secret(70, 20, 2, 3, 'S', { glint: 'always', name: 'нишата под средния свод' });
    L.e('heart', 71, 23);
    // връзка от долния към горния път при средната опора (само веднъж: отгоре надолу или обратно)
    L.plat(72, 73, 16); L.clear(72, 12, 73, 13); L.plat(72, 73, 12);
    L.hint(68, 'При средната опора може да смениш пътя', { near: 3 });
    // другият бряг: огнище, Балабан пази моста
    L.plat(122, 124, 16); L.plat(123, 125, 19);
    L.e('hearth', 127, G);
    const A = finalArena(L, 132, G, 'R', 'giant', { top: 4, bx: 158 });
    L.plat(136, 141, 18); L.plat(160, 165, 18);
    L.e('stones', 135, G, { refill: true }); L.e('stones', 167, G, { refill: true });
    // стражарницата: ключът от хана, бавно вдигащата се решетка, един пазач, първият сняг
    L.fill(176, 6, 177, 18, 'S'); L.fill(177, 19, 177, 21, 'b');
    L.e('door', 176, G, { h: 3, need: 'key' });
    L.trig(174, { need: 'bossDown', task: 'Отключи стражарницата с ключа от хана (E)' });
    L.e('lever', 181, G, { gate: 'g2', task: 'Мини под решетката, докато се вдига' });
    L.fill(186, 6, 186, 18, 'S'); L.e('gate', 186, G, { h: 3, id: 'g2' });
    L.e('patrol', 196, G, { kind: 'bashi', range: [190, 204], leash: [188, 206], dir: -1, lantern: true });
    L.trig(178, { snow: true, sub: [STOYAN('Сняг още при боровете. Значи кулата е над мен.')] });
    L.e('exit', 208, G, { need: 'bossDown' });
    return def(L, 2, 5, 'Каменният мост', 'Мини моста и стражарницата към прохода', { bossArena: A, story: true, hasKey: true, task: 'Стигни до моста' });
  }

  // ================= ГЛАВА 4: БЕЛИЯТ ПРОХОД =================
  // Снегът ('N') забавя, ледът ('I') задържа инерцията, вятърът променя скоковете на открито.
  const HUNTER = (t) => S('hunter', t, 'Ловецът');
  const overhang = (L, a, b, G) => L.fill(a, 0, b, G - 5, 'R');

  // 4.1 Снегът над боровете: първият лед, дългият скок, заснежените тераси, последните борове
  function l41() {
    const L = new LB(252, 32, 'mountain', 441), G = 24;
    L.ground(0, 251, G);
    pines(L, [1, 30, 62, 104, 150, 196, 226], G);
    L.e('start', 2, G);
    // 1. През боровете: първият лед на равно, с преспи от двете страни
    L.e('npc', 6, G, { spr: 'hunter', dir: 1, say: 'Внимавай по билото.' });
    L.trig(4, { sub: [HUNTER('Засили се по гладкото. Стъпи на сняг, ако искаш да спреш.')], task: 'Мини през боровете към билото' });
    L.fill(8, 23, 9, 23, 'N'); L.fill(10, G, 26, G, 'I'); L.fill(27, 23, 28, 23, 'N');
    L.hint(9, 'Ледът пази засилката, снегът я спира', { near: 2 });
    // 2. Ледът под корените: засилка по леда, дълъг скок към снега; отдолу площадка за връщане
    L.fill(34, G, 46, G, 'I');
    L.pit(47, 51, G); L.fill(47, 28, 51, 31, 'R'); L.plat(46, 47, 26);
    L.fill(52, G, 58, G, 'N');
    L.hint(33, 'Засили се по леда и скочи - снегът отсреща те спира', { near: 2 });
    // 3. Заснежените тераси: огнището в ловджийския заслон, лед, сняг, тесни стъпала
    L.d('hut', 62, G, { w: 7 }); L.e('hearth', 66, G);
    L.fill(72, 21, 79, 23, 'R'); L.plat(72, 79, 21, 'I');
    L.fill(83, 18, 84, 23, 'R');
    L.fill(87, 16, 93, 23, 'R'); L.plat(87, 93, 16, 'N');
    L.fill(96, 13, 97, 23, 'R');
    L.fill(90, 10, 94, 10, 'I');
    L.fill(100, 9, 108, 23, 'R'); L.plat(100, 108, 9, 'N');
    L.trig(70, { task: 'Изкачи се по терасите: засилка по леда, кратък скок на завоя' });
    // прекъснати стъпки между боровете: снежният улей към малкия запас
    L.secret(112, 24, 2, 4, '#', { name: 'снежният улей' });
    L.secret(112, 27, 12, 3, '#', {});
    L.plat(121, 122, 27); L.secret(121, 24, 2, 3, '#', {});
    L.e('heart', 115, 30); L.e('coin', 117, 30); L.e('ammo', 119, 30);
    // 4. Последните борове: широки площадки с ледени ръбове, вихри по билото
    L.fill(130, 20, 142, 23, 'R'); L.plat(130, 131, 20, 'I'); L.plat(141, 142, 20, 'I'); L.plat(132, 140, 20, 'N');
    L.fill(147, 18, 160, 23, 'R'); L.plat(147, 148, 18, 'I'); L.plat(159, 160, 18, 'I');
    L.e('patrol', 154, 18, { kind: 'bashi', range: [149, 158], leash: [147, 160], dir: -1, gun: 2 });
    L.fill(165, 20, 178, 23, 'R'); L.plat(165, 166, 20, 'I'); L.plat(177, 178, 20, 'I');
    L.e('wind', 0, 0, { x0: 160, x1: 200, dir: 1, period: 300, power: 0.0001 });
    L.trig(180, { sub: [STOYAN('Горе вятърът взема снега направо от земята.')] });
    L.e('exit', 196, G, { door: true, look: 'sign' });
    L.hint(198, 'Вдясно е дервент-агата Осман - по избор', { near: 2 });
    const A = miniArena(L, 206, G, 'R', 'osman');
    bossReward(L, 236, G);
    return def(L, 3, 1, 'Снегът над боровете', 'Мини през заснежените борове към билото', { bossArena: A, story: true, task: 'Мини през боровете' });
  }

  // 4.2 Ветровитият ръб: кърпата на кола, нишите, дългият скок с вятъра, вятър и лед
  function l42() {
    const L = new LB(214, 30, 'mountain', 442), G = 24;
    L.ground(0, 213, G);
    pines(L, [1], G);
    L.e('start', 2, G);
    // 1. Кърпата на кола: виси, развява се, опъната по порива
    L.e('prop', 8, G, { kind: 'flag', wind: 0 });
    L.trig(6, { sub: [STOYAN('Като увисне кърпата, мога да мина.')], task: 'Мини по ръба между поривите' });
    L.e('wind', 0, 0, { x0: 10, x1: 62, dir: -1, period: 400, power: 0.42 });
    L.hint(9, 'Кърпата се развява преди порива. При порив се скрий зад скала', { near: 2 });
    // 2. Пътят между нишите: открити отсечки и скали за завет
    for (const [p0, s0] of [[26, 31], [35, 40], [44, 49], [53, 58]]) { L.pit(p0, p0 + 2, G); L.fill(s0, 21, s0 + 1, 23, 'R'); }
    L.d('hut', 62, G, { w: 6 }); L.e('hearth', 65, G);
    // 3. Дългият скок: горе с попътния порив към далечната тераса, долу повече скокове в завет
    L.e('prop', 70, G, { kind: 'flag', wind: 1 });
    L.e('wind', 0, 0, { x0: 70, x1: 118, dir: 1, period: 360, power: 0.42, phase: 0.4 });
    L.fill(72, 20, 77, 23, 'R');
    L.fill(85, 20, 92, 23, 'R');
    L.trig(71, { sub: [STOYAN('Надясно е. С този порив ще стигна.')], task: 'Скочи с попътния порив или мини долу в завет' });
    L.pit(78, 84, G); L.fill(78, 28, 84, 29, 'R'); L.fill(80, 26, 81, 27, 'R'); L.plat(82, 84, 24);
    L.pit(93, 96, G); L.fill(98, 21, 99, 23, 'R'); L.pit(100, 103, G);
    // последният навес: двата пътя се събират
    L.fill(106, 0, 110, 18, 'R');
    // вятърът оголва корниз зад преспата: площадка в завет с провизии
    L.fill(112, 20, 118, 23, 'R');
    L.secret(114, 21, 5, 3, 'R', { glint: 'always', name: 'корнизът зад преспата' });
    L.e('heart', 115, 24); L.e('coin', 117, 24);
    // 4. Вятър и лед: скок от ледено стъпало в паузата, после попътният порив над втория процеп
    L.e('prop', 121, G, { kind: 'flag', wind: 2 });
    L.e('wind', 0, 0, { x0: 120, x1: 158, dir: -1, period: 380, power: 0.42, alt: true });
    L.fill(124, 22, 128, 23, 'R'); L.plat(124, 128, 22, 'I');
    L.pit(129, 133, G); L.fill(134, 21, 138, 23, 'R'); L.pit(139, 143, G);
    L.e('patrol', 150, G, { kind: 'bashi', range: [146, 156], leash: [145, 157], dir: -1, gun: 2 });
    L.trig(122, { task: 'Скочи от леда в паузата, после с вятъра в гръб' });
    L.e('exit', 160, G, { door: true, look: 'sign' });
    L.hint(162, 'Вдясно е снежният стрелец Юмер - по избор', { near: 2 });
    const A = miniArena(L, 170, G, 'R', 'yumer', { w: 26, ammo: true });
    L.fill(182, 22, 183, 23, 'R');
    bossReward(L, 200, G);
    return def(L, 3, 2, 'Ветровитият ръб', 'Мини по ветровития ръб до висящите мостове', { bossArena: A, story: true, task: 'Мини по ветровития ръб' });
  }

  // 4.3 Висящите мостове: белезите, двете висящи площадки, манивелата, последното залюляване
  function l43() {
    const L = new LB(166, 34, 'mountain', 443), G = 24;
    L.ground(0, 165, G);
    pines(L, [1, 10], G);
    L.e('start', 2, G);
    L.trig(12, { sub: [STOYAN('Двете резки се срещат. Тогава скачам.')], task: 'Мини по висящите мостове' });
    L.hint(14, 'Червените резки се срещат, когато мостчето е най-близо - тогава скачай', { near: 3 });
    L.fill(18, 8, 100, 10, 'R');
    // 1. Първото мостче
    L.pit(21, 34, G);
    L.e('mover', 27, 11, { w: 4, path: 'swing', len: 11, amp: 0.36, period: 340, style: 'bridge', markX: 20.6, markY: 24, markSide: -1 });
    L.fill(35, 22, 39, 33, 'R');
    // 2. Двете висящи площадки; отдолу греди за спасяване и връщане
    L.pit(40, 66, G);
    L.e('mover', 47, 11, { w: 4, path: 'swing', len: 11, amp: 0.36, period: 300, phase: 0.5, style: 'bridge' });
    L.e('mover', 59, 11, { w: 4, path: 'swing', len: 10, amp: 0.36, period: 300, style: 'bridge' });
    L.plat(60, 66, 28, 'L'); L.plat(64, 66, 25, 'L');
    L.hint(42, 'Изчакай втората площадка да се върне в обхват', { near: 2 });
    // различно оцветеното въже: гредите под моста и скривалище в опората
    // 3. Средната опора: огнище, манивелата изтегля последния сегмент
    L.fill(67, 22, 72, 33, 'R');
    L.secret(67, 25, 4, 3, 'R', { glint: 'always', name: 'гредите под моста' });
    L.e('heart', 68, 28); L.e('coin', 70, 28);
    L.e('hearth', 69, 22);
    L.trig(68, { y: 22, h: 3, pan: [150, 14, 110], task: 'Завърти манивелата (E) и мини по сегмента' });
    L.pit(73, 83, G);
    L.e('mover', 80, 22, { id: 'seg', w: 8, path: 'line', dx: -6, dy: 0, period: 300, ctrl: 'seg', style: 'bridge' });
    L.e('lever', 71, 22, { mover: 'seg' });
    L.fill(84, 22, 90, 33, 'R');
    // 4. Последното залюляване: страничен порив и две къси движещи се площадки
    L.pit(91, 105, G);
    L.e('wind', 0, 0, { x0: 88, x1: 108, dir: 1, period: 320, power: 0.3 });
    L.e('mover', 92, 21, { w: 3, path: 'line', dx: 3, dy: 0, period: 200, style: 'plank' });
    L.e('mover', 98, 20, { w: 3, path: 'line', dx: 3, dy: 0, period: 200, phase: 0.5, style: 'plank' });
    L.fill(106, 22, 110, 33, 'R');
    L.d('smoke', 112, G, { ox: 4 });
    L.trig(107, { sub: [STOYAN('Дим в долната ниша. Рада ме е изпреварила.')], task: 'Стигни до стражевата кула' });
    L.e('exit', 116, G, { door: true, look: 'sign' });
    L.hint(118, 'Вдясно е мостовият пазач Яхя - по избор', { near: 2 });
    const A = miniArena(L, 126, G, 'R', 'yahya');
    bossReward(L, 156, G);
    return def(L, 3, 3, 'Висящите мостове', 'Мини висящите мостове до стражевата кула', { bossArena: A, story: true, task: 'Мини по висящите мостове', noCoins: [[18, 100, 8]] });
  }

  // 4.4 Стражевата кула: срещата с Рада, вътрешното изкачване, часовоят, решетката към прохода
  function l44() {
    const L = new LB(190, 38, 'mountain', 444), G = 32;
    L.ground(0, 189, G);
    pines(L, [1, 10], G);
    L.e('start', 2, G);
    // 1. Срещата в нишата под кулата
    L.fill(14, 26, 22, 27, 'R');
    L.d('smoke', 18, G, { ox: 6 });
    L.e('rada', 18, G, { dir: 1, say: 'Склада, Стояне. После килиите.' });
    L.trig(14, { near: 4, ground: true, flag: 'radaTower', task: 'Изкачи се в кулата и вдигни решетката', dialog: [
      STOYAN('На разсъмване ги извеждат през външната порта.'),
      RADA('Влез през склада. Отвориш ли килиите, прати ги в долната галерия.'),
      STOYAN('При теб. Разбрах.'),
    ] });
    // кулата
    L.fill(24, 2, 43, 3, 'S');
    L.fill(24, 4, 25, 28, 'S'); L.fill(24, 29, 25, 31, 'b');
    L.fill(26, 4, 41, 31, 'b');
    L.fill(42, 4, 43, 28, 'S'); L.fill(42, 29, 43, 31, 'b');
    L.e('gate', 42, G, { h: 3, id: 'pc' });
    L.d('torch', 30, 25); L.d('torch', 37, 15);
    // 2. Вътрешното изкачване: нисък скок под гредата, висок до манивелата, подемникът
    L.plat(27, 31, 28); L.fill(27, 24, 31, 24, 'S');
    L.plat(35, 40, 24);
    L.e('mover', 32, 24, { w: 3, path: 'line', dx: 0, dy: -12, period: 420, ctrl: 'towerLift', back: 360, style: 'lift' });
    L.e('lever', 39, 24, { mover: 'towerLift', toggle: true });
    L.hint(27, 'Нисък скок под гредата, после висок до площадката с манивелата', { near: 2 });
    L.trig(33, { y: 28, h: 3, task: 'Завърти манивелата и се качи на подемника' });
    L.plat(35, 41, 12);
    L.e('hearth', 38, 12);
    // 3. Часовоят: прозорец за наблюдение, сигнал от вътрешната ниша или по външната галерия
    L.plat(26, 41, 8);
    L.e('patrol', 30, 8, { kind: 'guard', range: [27, 40], leash: [26, 41], dir: 1, lantern: true });
    L.clear(42, 9, 43, 11); L.fill(42, 9, 43, 11, 'b');
    L.plat(44, 47, 12, 'L'); L.plat(44, 47, 8, 'L');
    L.hint(34, 'Изсвири от нишата или мини по външната галерия, когато фенерът се обърне', { near: 2 });
    // 4. Решетката към прохода: гледка към крепостта и трите светлини
    L.e('lever', 40, 8, { gate: 'pc', flag: 'pcUp', task: 'Слез по външните стъпала към прохода' });
    L.trig(36, { y: 8, h: 3, pan: [160, 20, 120] });
    L.plat(48, 50, 16, 'L'); L.plat(48, 50, 22, 'L'); L.plat(48, 50, 27, 'L');
    // счупената капандура: по-къс път до горното стълбище
    L.fill(44, 4, 50, 7, 'S');
    L.secret(44, 5, 7, 3, 'S', { glint: 'always', name: 'счупената капандура' });
    L.e('heart', 47, 8);
    L.e('exit', 150, G, { door: true, look: 'sign', need: 'pcUp', needMsg: 'Първо вдигни решетката от кулата' });
    L.e('patrol', 80, G, { kind: 'bashi', range: [60, 100], leash: [58, 104], dir: -1, gun: 2 });
    L.hint(152, 'Вдясно е топчията Бейзат - по избор', { near: 2 });
    const A = miniArena(L, 158, G, 'R', 'beyzat', { top: 20 });
    const gr = gunnerRock(L, A, G);
    const b = L.ents.find((e) => e.type === 'boss'); b.x = gr.bx; b.y = gr.by; b.cx = gr.cx;
    return def(L, 3, 4, 'Стражевата кула', 'Срещни Рада и вдигни решетката на кулата', { bossArena: A, story: true, task: 'Стигни до кулата', noCoins: [[24, 50, 2], [44, 50]] });
  }

  // 4.5 Пътят на лавината: първата вълна, трите заслона, двете височини, пътеката до портата, Топчията
  function l45() {
    const L = new LB(292, 30, 'mountain', 445), G = 24;
    L.ground(0, 291, G);
    pines(L, [1], G);
    // 1. Първата вълна: от широкия надвес се вижда цялото кратко преминаване
    overhang(L, 4, 12, G);
    L.e('start', 6, G);
    L.trig(7, { sub: [STOYAN('Първо се рони отгоре. После идва цялата вълна.')], task: 'Мини между надвесите, когато лавината отмине' });
    L.e('avalanche', 0, 0, { x0: 13, x1: 34, dir: 1, period: 460, speed: 4.4 });
    overhang(L, 34, 39, G);
    L.e('hearth', 36, G);
    // 2. Трите заслона: прав, заледен скок, слизане под нисък ръб
    L.e('avalanche', 0, 0, { x0: 40, x1: 110, dir: 1, period: 720, speed: 4.4, phase: 0.3 });
    overhang(L, 52, 56, G);
    L.pit(62, 65, G); L.plat(60, 61, G, 'I'); L.fill(60, G, 61, G, 'I'); L.fill(66, G, 67, G, 'I');
    overhang(L, 70, 74, G);
    L.clear(84, 24, 94, 25); L.fill(84, 26, 94, 29, '#'); L.fill(86, 0, 92, 21, 'R');
    // тесни стъпки над втория надвес: защитен корниз
    L.secret(70, 24, 5, 2, '#', { name: 'защитеният корниз' });
    L.e('heart', 72, 26);
    L.hint(82, 'Третият заслон е долу - слез под ниския ръб', { near: 2 });
    // 3. Двете височини: долу къси прозорци, горе по-дълго и вятърът
    L.e('avalanche', 0, 0, { x0: 112, x1: 180, dir: 1, period: 640, speed: 4.6, gy: G });
    // скални плочи: отдолу пазят от лавината, отгоре по тях минава високият път
    for (const x of [128, 146, 164]) L.fill(x, 16, x + 3, 19, 'R');
    L.plat(114, 124, 16, 'L'); L.plat(135, 142, 16, 'L'); L.plat(153, 160, 16, 'L'); L.plat(171, 179, 16, 'L');
    L.plat(110, 111, 20, 'L'); L.fill(112, 16, 113, 23, 'R'); L.plat(180, 181, 21, 'L');
    L.e('wind', 0, 0, { x0: 112, x1: 182, dir: -1, period: 420, power: 0.25 });
    L.trig(111, { task: 'Долу между свличанията или горе срещу вятъра' });
    L.fill(182, 18, 186, 23, 'R'); L.e('hearth', 184, 18);
    // 4. Пътеката до портата: ледени ръбове и защитени площадки
    L.e('avalanche', 0, 0, { x0: 188, x1: 228, dir: 1, period: 560, speed: 4.4 });
    L.fill(190, 22, 192, 23, 'R'); L.plat(190, 192, 22, 'I');
    overhang(L, 196, 199, G);
    L.fill(204, 22, 206, 23, 'R'); L.plat(204, 206, 22, 'I');
    overhang(L, 210, 213, G);
    L.fill(218, 21, 220, 23, 'R'); L.plat(218, 220, 21, 'I');
    L.trig(224, { sub: [STOYAN('Ето я портата. Небето още е тъмно.')] });
    // Топчията Ибрахим при долната порта
    const A = finalArena(L, 234, G, 'R', 'gunner', { top: 6, bx: 269, by: 20, boss: { cx: 267 } });
    L.plat(242, 246, 21);
    L.fill(259, 22, 261, 23, 'R'); L.fill(263, 20, 270, 23, 'R');
    L.e('ammo', 240, G, { refill: true }); L.e('stones', 252, G, { refill: true });
    // 5. Камък вместо сняг: безопасната ниша пред долната порта
    L.fill(276, 10, 291, 19, 'S'); L.d('gateDecor', 286, G, { w: 4, h: 5 });
    L.e('exit', 280, G, { need: 'bossDown' });
    return def(L, 3, 5, 'Пътят на лавината', 'Слез по пътя на лавината до долната порта', { bossArena: A, story: true, task: 'Мини по пътя на лавината', noCoins: [[276, 291, 10]] });
  }

  // ================= ГЛАВА 5: КРЕПОСТТА В ПРОХОДА =================
  // Самостоятелно проникване, после общо бягство. Килиите, камбаната и мостчето променят пътя на четата.
  const DIMO = (t) => S('comrade1', t, 'Димо'), ILIA = (t) => S('comrade2', t, 'Илия'), NEDA = (t) => S('neda', t, 'Неда');

  // 5.1 Долната порта: нишата под арката, горната галерия, складът с капака и стълбището, Димо
  function l51() {
    const L = new LB(170, 32, 'fortress', 551), G = 26;
    L.ground(0, 169, G);
    // 1. Нишата под арката
    L.fill(4, 12, 14, 17, 'S'); L.d('merlons', 4, 12, { w: 11 });
    L.d('torch', 6, 19); L.d('torch', 13, 19);
    L.e('start', 2, G);
    L.trig(5, { sub: [STOYAN('Капакът над склада. Оттам ще стигна долу.')], task: 'Изсвири от нишата и се качи на площадката над пазача' });
    L.hint(6, 'Сигналът от нишата отклонява пазача - тогава се качи на площадката', { near: 3 });
    L.e('patrol', 30, G, { kind: 'guard', range: [18, 40], leash: [16, 42], dir: -1, lantern: true });
    L.plat(15, 17, 23); L.plat(19, 36, 20);
    L.d('torch', 26, 17);
    // 2. Горната галерия: площадката спира при два излаза
    L.e('mover', 37, 20, { w: 3, path: 'line', dx: 0, dy: -8, period: 360, dwell: 100, style: 'plank' });
    L.plat(41, 50, 20); L.fill(41, 16, 50, 16, 'S');
    L.plat(44, 51, 9, 'T');
    L.hint(36, 'Долу - под ниската греда. Горе - дълъг скок към навеса на склада', { near: 2 });
    // складът: покрив с капак, горният етаж, вдигнатото стълбище, рафтовете, решетката
    L.fill(52, 6, 82, 8, 'S'); L.fill(53, 9, 81, 25, 'b');
    L.fill(52, 9, 52, 16, 'S'); L.fill(52, 17, 52, 19, 'b'); L.fill(52, 20, 52, 25, 'S');
    L.fill(82, 9, 82, 22, 'S'); L.fill(82, 23, 82, 25, 'b');
    L.clear(60, 6, 61, 7); L.plat(60, 61, 8);
    L.fill(53, 13, 81, 13, 'S'); L.fill(70, 13, 72, 13, 'W');
    L.plat(53, 56, 20);
    L.d('torch', 58, 10); L.d('torch', 76, 10); L.d('torch', 66, 20);
    L.e('hearth', 64, 13);
    L.hint(58, '↓ + Space - слизане през капака', { near: 2 });
    L.e('lever', 56, 13, { flag: 'stairs', task: 'Слез между рафтовете до решетката към подземията' });
    L.trig(0, { need: 'stairs', clear: [70, 13, 72, 13], fill: [73, 17, 75, 17, '='] });
    L.trig(0, { need: 'stairs', fill: [76, 21, 78, 21, '='] });
    L.fill(58, 22, 60, 25, 'W'); L.fill(64, 23, 66, 25, 'W'); L.fill(74, 22, 76, 25, 'W');
    L.trig(53, { y: 13, h: 3, task: 'Спусни вътрешното стълбище с механизма (E)' });
    L.e('gate', 82, G, { h: 3, id: 'dg' });
    L.e('lever', 80, G, { gate: 'dg', task: 'Мини по коридора на килиите' });
    // обърнатата дъска: скрити провизии при рафтовете отвъд решетката
    L.fill(86, 24, 87, 25, 'W'); L.fill(88, 21, 96, 25, 'W');
    L.secret(88, 23, 9, 3, 'W', { glint: 'always', name: 'обърнатата дъска' });
    L.e('heart', 90, G); L.e('coin', 93, G); L.e('ammo', 95, G);
    // 4. Коридорът на килиите: Димо зад решетката
    L.fill(84, 14, 125, 19, 'S'); L.fill(84, 20, 125, 25, 'b');
    for (const x of [92, 108, 120]) L.d('torch', x, 21, { ox: 4 });
    L.d('cellBars', 104, G);
    L.e('npc', 105, G, { spr: 'comrade1', anim: 'sad', dir: -1, say: 'Побързай, Стояне.' });
    L.trig(100, { near: 5, ground: true, flag: 'dimoTalk', task: 'Отвори вратата към долната галерия (E)', dialog: [
      DIMO('Стояне? Ти ли свириш така накриво?'),
      STOYAN('Аз съм. Кажи ми къде са другите.'),
      DIMO('Илия и Неда са навътре, в долната галерия. Резетата им се дърпат с лостове.'),
    ] });
    L.fill(112, 14, 113, 22, 'S'); L.fill(113, 23, 113, 25, 'b');
    L.e('exit', 112, G, { door: true, look: 'door', need: 'dimoTalk', needMsg: 'Първо говори с Димо' });
    L.fill(114, 20, 125, 25, '.'); L.fill(114, 14, 125, 19, 'S');
    L.hint(116, 'Вдясно е портарят Зекир - по избор', { near: 2 });
    const A = miniArena(L, 130, G, 'S', 'zekir', { top: 14 });
    bossReward(L, 160, G);
    return def(L, 4, 1, 'Долната порта', 'Промъкни се през склада до килиите', { bossArena: A, story: true, task: 'Влез в крепостта през долната порта', noCoins: [[52, 82, 6], [84, 125, 14]] });
  }

  // 5.2 Трите килии: Рада в долната галерия, резетата на Илия, Неда и Димо, сборът
  function l52() {
    const L = new LB(172, 34, 'fortress', 552), G = 28;
    L.ground(0, 171, G);
    L.fill(0, 0, 127, 5, 'S'); L.fill(0, 6, 127, G - 1, 'b');
    L.e('start', 2, G);
    L.e('hearth', 8, G);
    for (const x of [6, 22, 40, 58, 76, 94, 112]) L.d('torch', x, 22, { ox: 4 });
    L.trig(4, { pan: [70, 26, 130], task: 'Отвори трите килии с лостовете - в който ред искаш' });
    // шкафовете със следи от обувки: скрита стълба към провизии
    L.fill(14, 25, 20, 27, 'W');
    L.secret(14, 25, 7, 3, 'W', { glint: 'always', name: 'стълбата зад рафтовете' });
    L.e('heart', 16, G); L.e('coin', 18, G);
    // килията на Илия: пазачът по долните греди, резето горе
    L.plat(26, 50, 24);
    L.e('patrol', 40, 24, { kind: 'bashi', range: [26, 50], leash: [26, 50], dir: 1, lantern: true });
    L.e('lever', 48, 24, { cell: 'ilia' });
    L.d('cellBars', 52, G);
    L.e('cell', 52, G, { spr: 'comrade2', name: 'Илия', id: 'ilia', lock: true, flag: 'ilia', toX: 64, line: 'Стигнали са ти конците. Почти ми свърши поясът.' });
    L.hint(24, 'Отклони пазача от гредите със сигнал и дръпни резето', { near: 2 });
    // Рада и междинното огнище между галериите
    L.e('rada', 64, G, { dir: 1, say: 'Тук ще ги чакам.' });
    L.e('hearth', 61, G);
    L.trig(58, { sub: [RADA('Тук ще ги чакам. Отвори килиите.')] });
    // килията на Неда: подемната площадка до нишата с лоста
    L.e('mover', 70, 27, { w: 3, path: 'line', dx: 0, dy: -10, period: 380, dwell: 70, style: 'lift' });
    L.fill(74, 11, 79, 13, 'S'); L.plat(74, 78, 17);
    L.e('lever', 77, 17, { cell: 'neda' });
    L.d('cellBars', 84, G);
    L.e('cell', 84, G, { spr: 'neda', name: 'Неда', id: 'neda', lock: true, flag: 'neda', toX: 66, line: 'Видях син ромб на перваза над двора. Оттам има по-къс път.' });
    L.hint(68, 'Скочи от подемника, когато се изравни с нишата на лоста', { near: 2 });
    // килията на Димо: преградата пада на равни интервали, веригата се опъва преди това
    L.fill(96, 6, 96, 24, 'S'); L.e('gate', 96, G, { h: 3, id: 'bar1', cycle: 240 });
    L.e('lever', 100, G, { cell: 'dimo' });
    L.d('cellBars', 108, G);
    L.e('cell', 108, G, { spr: 'comrade1', name: 'Димо', id: 'dimo', lock: true, flag: 'dimo', toX: 68 });
    L.hint(92, 'Веригата се опъва преди преградата да падне - мини в прозореца', { near: 2 });
    // сборът при Рада
    L.trig(60, { near: 6, need: 'allFreed', flag: 'gathered', task: 'Тръгни към кулата на камбаната (E)', dialog: [
      DIMO('Над нас е камбаната. Видях стопора от стълбището.'),
      RADA('Ние ще чакаме под кулата. Стояне, дай ни знак.'),
    ] });
    L.fill(124, 6, 125, 24, 'S'); L.fill(125, 25, 125, 27, 'b');
    L.e('exit', 124, G, { door: true, look: 'door', need: 'gathered', needMsg: 'Първо събери тримата при Рада' });
    L.hint(126, 'Вдясно е тъмничарят Арслан - по избор', { near: 2 });
    const A = miniArena(L, 134, G, 'S', 'arslan', { top: 16 });
    bossReward(L, 164, G);
    return def(L, 4, 2, 'Трите килии', 'Освободи Илия, Неда и Димо', { bossArena: A, story: true, toRada: true, task: 'Отвори трите килии', noCoins: [[0, 127, 5]] });
  }

  // 5.3 Кулата на камбаната: звънът, вътрешните греди и преградите, външната галерия, стопорът
  function l53() {
    const L = new LB(150, 42, 'fortress', 553), G = 38;
    L.ground(0, 149, G);
    // закритата галерия: Рада и тримата чакат
    L.fill(0, 30, 16, 31, 'S'); L.d('torch', 8, 33);
    L.e('rada', 5, G, { dir: 1, say: 'Чакаме знак.', hideIf: 'bellStopped' });
    L.e('npc', 8, G, { spr: 'comrade2', dir: 1, hideIf: 'bellStopped' });
    L.e('npc', 10, G, { spr: 'neda', dir: 1, hideIf: 'bellStopped' });
    L.e('npc', 12, G, { spr: 'comrade1', dir: 1, hideIf: 'bellStopped' });
    L.e('start', 18, G);
    L.trig(18, { sub: [DIMO('Като въжето се опъне, идва следващият удар.')], task: 'Изкачи се до камбаната и спри механизма' });
    // кулата
    L.fill(22, 2, 47, 3, 'S');
    L.fill(22, 4, 23, 34, 'S'); L.fill(22, 35, 23, 37, 'b');
    L.fill(24, 4, 45, 37, 'b');
    L.fill(46, 4, 47, 34, 'S'); L.fill(46, 35, 47, 37, 'b');
    L.fill(29, 6, 29, 30, 'S'); L.fill(29, 15, 29, 17, 'b');
    L.d('belfry', 33, 7, { w: 3 });
    L.e('bell', 34, 7, { auto: 360 });
    L.e('patrol', 36, G, { kind: 'guard', range: [30, 44], leash: [24, 45], dir: -1, lantern: true });
    for (const [x, y] of [[26, 30], [40, 30], [26, 20], [40, 14]]) L.d('torch', x, y);
    // вътрешните греди и двете прегради
    L.plat(24, 28, 34); L.e('gate', 29, 34, { h: 3, id: 'bar1', cycle: 220 });
    L.plat(30, 36, 34); L.plat(38, 45, 30); L.plat(33, 36, 26); L.plat(38, 45, 22);
    L.plat(30, 36, 18); L.e('gate', 29, 18, { h: 3, id: 'bar2', cycle: 260, phase: 0.5 });
    L.e('hearth', 33, 18);
    L.plat(24, 28, 18); L.plat(24, 27, 14);
    L.plat(24, 45, 10);
    L.hint(24, 'Като въжето се опъне, преградата пада - мини в паузата', { near: 3 });
    // външната галерия: прозорец навън, подвижно стъпало, обратно вътре над пазача
    L.clear(46, 27, 47, 29); L.fill(46, 27, 47, 29, 'b'); L.clear(46, 19, 47, 21); L.fill(46, 19, 47, 21, 'b');
    L.plat(48, 50, 30, 'L');
    L.e('mover', 51, 26, { w: 3, path: 'line', dx: 0, dy: -4, period: 220, dwell: 50, style: 'plank' });
    L.plat(48, 50, 22, 'L');
    L.hint(42, 'Навън през прозореца или вътре със сигнал - и двата пътя стигат горе', { near: 2 });
    // тишината: стопорът при камбаната
    L.e('lever', 42, 10, { stopBell: true, flag: 'bellStopped', task: 'Спусни се по страничните греди към горната стена', sub: [RADA('Чухме тишината. Тръгваме.')] });
    L.trig(0, { need: 'bellStopped', runners: [{ spr: 'rada', x: 5, y: G, to: 40 }, { spr: 'comrade2', x: 8, y: G, to: 37 }, { spr: 'neda', x: 10, y: G, to: 34 }, { spr: 'comrade1', x: 12, y: G, to: 31 }] });
    // счупеният ъгъл: външен корниз до стъпка под камбаната (вляво от кулата)
    L.fill(16, 6, 21, 10, 'S');
    L.secret(16, 7, 8, 3, 'S', { glint: 'always', name: 'стъпката под камбаната' });
    L.e('heart', 18, 10); L.e('coin', 20, 10);
    // страничните греди надолу към горната стена
    L.clear(46, 7, 47, 9); L.fill(46, 7, 47, 9, 'b'); L.plat(48, 52, 10, 'L');
    L.plat(53, 56, 14, 'L'); L.plat(55, 58, 18, 'L');
    L.fill(57, 24, 64, 37, 'S'); L.d('merlons', 57, 24, { w: 8 });
    L.plat(57, 58, 21, 'L');
    L.e('exit', 59, 24, { h: 3, x2: 64, need: 'bellStopped', needMsg: 'Камбаната още бие - спри механизма горе' });
    L.hint(62, 'Долу вдясно е камбанарят Исмаил - по избор', { near: 3 });
    const A = miniArena(L, 72, G, 'S', 'ismail', { top: 24 });
    L.fill(82, 35, 83, 37, 'S'); L.d('belfry', 82, 35, { w: 2 }); L.e('bell', 83, 35, { arena: true });
    bossReward(L, 102, G);
    return def(L, 4, 3, 'Кулата на камбаната', 'Спри камбаната, за да мине четата', { bossArena: A, story: true, task: 'Изкачи се в кулата на камбаната', noCoins: [[22, 64, 2], [16, 21, 6], [0, 16, 30]] });
  }

  // 5.4 Горната стена: четата долу в галерията, Илия държи площадката, мостчето, пътят на Неда
  function l54() {
    const L = new LB(200, 32, 'fortress', 554), G = 12;
    L.fill(0, G, 139, 31, 'S'); L.fill(0, 20, 139, 25, 'b');
    L.fill(140, 26, 199, 31, '#');
    L.d('merlons', 0, G, { w: 140 });
    L.e('start', 2, G);
    L.trig(3, { task: 'Стигни лоста на мостчето по бойниците', runners: [{ spr: 'rada', x: 1, y: 26, to: 34, id: 'r1' }, { spr: 'comrade2', x: 0, y: 26, to: 32, id: 'r2' }, { spr: 'neda', x: 0, y: 26, to: 30, id: 'r3' }, { spr: 'comrade1', x: 0, y: 26, to: 28, id: 'r4' }] });
    L.hint(4, 'Долу в галерията Рада води тримата', { near: 3 });
    // две тесни пролуки и часовоят
    L.clear(16, 12, 17, 13); L.clear(26, 12, 27, 13);
    L.e('patrol', 34, G, { kind: 'guard', range: [34, 34], leash: [29, 38], dir: -1, sentry: true, lantern: true });
    // пропастта: горната линия над нея, Илия държи подвижната площадка
    L.pit(40, 54, G); L.fill(40, 26, 54, 31, '.');
    L.plat(41, 43, 14, 'L');
    L.trig(41, { x2: 43, y: 14, h: 2, mover: 'ilia', sub: [ILIA('Държа площадката. Качи се сега!')] });
    L.e('mover', 48, 17, { w: 4, path: 'line', dx: -4, dy: 0, period: 200, ctrl: 'ilia', style: 'plank' });
    L.plat(51, 53, 14, 'L');
    L.plat(55, 58, 11, 'L');
    L.trig(52, { sub: [DIMO('На горната греда е лостът. Същата сглобка като при Сава.')] });
    L.e('lever', 57, 11, { bridge: 'wb', flag: 'bridgeDown', task: 'Мини по горната линия, докато четата пресича' });
    L.e('bridge', 39, 26, { id: 'wb', len: 15, dir: 1 });
    L.trig(0, { need: 'bridgeDown', runners: [{ spr: 'rada', x: 34, y: 26, to: 136 }, { spr: 'comrade2', x: 32, y: 26, to: 134 }, { spr: 'neda', x: 30, y: 26, to: 132 }, { spr: 'comrade1', x: 28, y: 26, to: 130 }], gone: ['r1', 'r2', 'r3', 'r4'] });
    L.fill(55, 12, 139, 12, 'S'); L.fill(55, 13, 58, 19, 'S');
    L.e('hearth', 62, G);
    // счупените бойници; пътят на Неда през чупката в зида
    L.clear(68, 12, 70, 13); L.clear(82, 12, 84, 13);
    L.e('prop', 98, G, { kind: 'rhomb' });
    L.trig(96, { sub: [NEDA('Виж ромба? Оттам излизаме право в двора.')] });
    L.secret(100, 12, 3, 8, 'S', { glint: 'always', name: 'чупката в зида' });
    L.e('patrol', 116, G, { kind: 'guard', range: [112, 122], leash: [108, 126], dir: -1, lantern: true });
    // двете площадки към двора: лявата спира на нивото на двора
    L.trig(124, { sub: [DIMO('Лявата площадка спира точно при двора.')] });
    L.e('mover', 128, 12, { w: 3, path: 'line', dx: 0, dy: 14, period: 400, dwell: 90, style: 'lift' });
    L.e('mover', 132, 12, { w: 3, path: 'line', dx: 0, dy: 9, period: 300, dwell: 60, phase: 0.5, style: 'lift' });
    L.clear(126, 12, 139, 25); L.fill(126, 26, 139, 31, 'S');
    L.e('exit', 146, 26, { door: true, look: 'door', need: 'bridgeDown', needMsg: 'Първо спусни мостчето за четата' });
    L.hint(148, 'Вдясно е тюфекчи-баши Халил - по избор', { near: 2 });
    const A = miniArena(L, 158, 26, 'S', 'tyufekchi', { top: 14, ammo: true });
    L.fill(170, 24, 171, 25, 'S');
    bossReward(L, 188, 26);
    return def(L, 4, 4, 'Горната стена', 'Спусни мостчето за четата и стигни двора', { bossArena: A, story: true, task: 'Мини по горната стена' });
  }

  // 5.5 Дворът на султана: преди изгрев, трите фази с лостовете, султанът, извеждането на четата
  function l55() {
    const L = new LB(176, 34, 'fortress', 555), G = 30;
    L.ground(0, 175, G);
    // преди изгрев: сигурната ниша, дворът, галерията и външната порта една над друга
    L.fill(2, 22, 10, 25, 'S');
    L.e('start', 4, G);
    L.e('sultan', 46, 11);
    L.plat(42, 50, 11, 'T');
    L.trig(5, { pan: [60, 16, 150], flag: 'sultanSeen', sub: [S('sultan', 'Затворете двора. Портата е по моя дума.', 'Султанът')], fill: [44, 26, 45, 29, 'S'], patrol: { id: 'yardG', range: [22, 34] }, task: 'Фаза 1: дръпни първия лост в двора' });
    L.e('hearth', 12, G);
    // фаза 1: долният двор - сигналът, ниските стъпала, първият лост спуска площадката
    L.e('patrol', 30, G, { kind: 'guard', id: 'yardG', range: [18, 40], leash: [16, 40], dir: -1, lantern: true });
    L.plat(30, 32, 28); L.plat(34, 36, 26);
    L.e('lever', 35, 26, { mover: 'p1', flag: 'phase1', task: 'Качи се на площадката към горната галерия' });
    L.e('mover', 40, 29, { w: 3, path: 'line', dx: 0, dy: -12, period: 420, dwell: 100, act: 'p1', style: 'lift' });
    L.fill(44, 18, 45, 25, 'S'); L.fill(44, 26, 45, 29, 'b');
    L.trig(37, { need: 'phase1', sub: [DIMO('Качи се, когато спре. Точно като при воденицата.')] });
    L.hint(16, 'Изсвири - пазачът ще отиде да провери, а ти мини по стъпалата до лоста', { near: 3 });
    // фаза 2: горната галерия - площадката спира на две височини, преградата, вторият лост
    L.fill(43, 6, 104, 7, 'S'); L.fill(43, 8, 104, 16, 'b');
    L.plat(43, 104, 17);
    L.e('hearth', 46, 17);
    L.trig(44, { y: 17, h: 3, task: 'Фаза 2: мини галерията до втория лост' });
    L.e('mover', 54, 17, { w: 3, path: 'line', dx: 0, dy: -6, period: 360, dwell: 110, style: 'lift' });
    L.fill(57, 12, 58, 16, 'S');
    L.plat(59, 63, 11, 'T'); L.fill(66, 8, 68, 10, 'S'); L.plat(66, 68, 11);
    L.fill(80, 8, 80, 13, 'S'); L.e('gate', 80, 17, { h: 3, id: 'bar', cycle: 240 });
    // изместеният сандък: пролука към провизии
    L.fill(86, 14, 91, 16, 'W');
    L.secret(86, 14, 6, 3, 'W', { glint: 'always', name: 'пролуката зад сандъка' });
    L.e('heart', 88, 17); L.e('ammo', 90, 17);
    L.e('lever', 98, 17, { door: 'd2', flag: 'phase2', task: 'Фаза 3: към външната порта' });
    L.fill(104, 8, 105, 13, 'S'); L.fill(104, 14, 105, 16, 'b');
    L.e('door', 104, 17, { h: 3, id: 'd2' });
    L.plat(106, 108, 21); L.plat(109, 111, 25);
    // фаза 3: външната порта - Рада и четата, султанът, последният лост
    L.e('hearth', 113, G);
    L.e('rada', 118, G, { dir: 1, say: 'Готови сме, Стояне.' });
    L.e('npc', 115, G, { spr: 'comrade2', dir: 1, cheta: true });
    L.e('npc', 120, G, { spr: 'neda', dir: 1, cheta: true });
    L.e('npc', 122, G, { spr: 'comrade1', dir: 1, cheta: true });
    const A = bossArena(L, 126, G, 'S', 8);
    L.d('backwall', 126, G, { w: 40, h: 14 });
    L.d('banner', 132, 17, { h: 30 }); L.d('banner', 158, 17, { h: 30 });
    L.plat(128, 133, 26); L.plat(158, 164, 26);
    L.e('stones', 130, G, { refill: true }); L.e('stones', 162, G, { refill: true }); L.e('ammo', 146, G, { refill: true });
    L.e('boss', 148, G, { kind: 'sultan' });
    L.e('lever', 163, 26, { final: true, gate: 'escape' });
    L.clear(166, G - 5, 175, G - 1); L.fill(166, G - 5, 175, G - 1, 'b');
    L.e('gate', 166, G, { h: 5, id: 'escape', big: true });
    L.e('exit', 170, G, { need: 'chetaOut', needMsg: 'Изчакай четата да мине през портата' });
    return def(L, 4, 5, 'Дворът на султана', 'Изведи четата през външната порта', { bossArena: A, story: true, task: 'Огледай двора от нишата', noCoins: [[43, 104, 6]] });
  }

  // епилог: обратно при чешмата, последният конец на асмата
  H.EPILOGUE = function () {
    const L = new LB(64, 26, 'village', 999), G = 22;
    L.ground(0, 63, G);
    L.e('start', 2, G);
    L.d('oak', 4, G, { h: 150, clumps: 26, seed: 4 });
    L.d('fountain', 18, G);
    L.e('prop', 22, G, { kind: 'jug' });
    L.house(44, G, 12, { chardak: [45, 54], door: 9, chimneyAt: 0.3, shutters: '#3e5a3a' });
    L.plat(34, 41, 18, 'L'); L.d('bush', 34, G, { w: 22, berries: true });
    L.e('rada', 26, G, { dir: 1, say: 'У дома сме.' });
    L.e('npc', 29, G, { spr: 'neda', dir: 1, anim: 'cheer', keepAnim: true });
    L.e('npc', 31, G, { spr: 'comrade1', dir: -1, anim: 'clap', keepAnim: true });
    L.e('npc', 38, G, { spr: 'comrade2', dir: -1 });
    L.e('prop', 39, 20, { kind: 'thread', showIf: 'lastThread' });
    L.trig(2, { task: 'Върни се при чешмата' });
    L.trig(34, { near: 3, ground: true, flag: 'lastThread', task: 'Четата е у дома', dialog: [ILIA('Свърши ми конецът.'), STOYAN('Стигна ни.')] });
    L.trig(0, { need: 'lastThread', finish: 160 });
    return L.build({ epilogue: true, story: true, name: 'Обратно при чешмата', goal: 'Четата е у дома', music: 'village' });
  };

  H.LEVEL_DEFS = [l11, l12, l13, l14, l15, l21, l22, l23, l24, l25, l31, l32, l33, l34, l35, l41, l42, l43, l44, l45, l51, l52, l53, l54, l55];
  H.RIFLE_LEVEL = 5; // 2.1: Стоян намира шишането
  H.makeLevelData = (i) => { const d = i === 'epilogue' ? H.EPILOGUE() : H.LEVEL_DEFS[i](); d.index = i; return i === 'epilogue' ? d : withCoins(d); };

  // Жълтици: редици по 3 на места, където Стоян може да стъпи, разпределени равномерно по нивото
  // (без началото и арените на босовете). Изборът е детерминиран по семето на нивото.
  // От глава 2 нататък по същия начин се избират и местата за патрони (ammoSpots).
  // noCoins: [[x0, x1, y]] - участъци без жълтици (ако check_levels.js покаже недостижими).
  function withCoins(d) {
    const cols = d.cols, rows = d.rows, ch = (x, y) => (x < 0 || y < 0 || x >= cols || y >= rows ? '#' : d.m[y * cols + x]);
    const stand = (c) => '#SRWINP=-LT'.includes(c), air = (c) => c === '.' || c === 'b';
    const taken = new Set(d.ents.map((e) => e.x + ',' + e.y)), blocked = new Set();
    for (const e of d.ents) if (e.type === 'door' || e.type === 'gate' || e.type === 'lever' || e.type === 'cell' || e.type === 'bell' || e.type === 'rada' || e.type === 'exit') for (let k = -1; k <= 1; k++) blocked.add(e.x + k);
    const skip = (x, y) => (d.noCoins || []).some(([a, b, yy]) => x >= a && x <= b && (yy === undefined || yy === y));
    const A = d.bossArena;
    const x0 = 7, xEnd = A && !A.mini ? A.x0 - 4 : cols - 3;
    const inArena = (x) => A && A.mini && x >= A.x0 - 3 && x <= A.x1 + 3;
    const ok = (x, y) => x >= x0 && x <= xEnd && !inArena(x) && stand(ch(x, y)) && air(ch(x, y - 1)) && air(ch(x, y - 2)) && air(ch(x, y - 3)) && !blocked.has(x) && !taken.has(x + ',' + y) && !skip(x, y);
    // всички отсечки от поне 3 поредни места
    const runs = [];
    for (let y = 3; y < rows; y++) {
      let x = x0;
      while (x <= xEnd) {
        if (!ok(x, y)) { x++; continue; }
        let e = x; while (e + 1 <= xEnd && ok(e + 1, y)) e++;
        if (e - x >= 2) runs.push({ a: x, b: e, y });
        x = e + 1;
      }
    }
    const want = Math.round(d.coinRows || (xEnd - x0) / 14);
    // собствен малък генератор (проверката на нивата зарежда само physics.js и levels.js)
    let sd = (((d.seed || 1) * 2654435761) >>> 0) || 1;
    const r = () => { sd ^= sd << 13; sd >>>= 0; sd ^= sd >>> 17; sd ^= sd << 5; sd >>>= 0; return sd / 4294967296; };
    const pick = (n, fn) => {
      const seg = (xEnd - x0) / Math.max(1, n);
      for (let i = 0; i < n; i++) {
        const s0 = x0 + i * seg, s1 = s0 + seg, cand = runs.filter((q) => (q.a + q.b) / 2 >= s0 && (q.a + q.b) / 2 < s1);
        if (cand.length) fn(cand[Math.floor(r() * cand.length)]);
      }
    };
    const coins = [];
    pick(want, (q) => {
      const c = Math.round((q.a + q.b) / 2), st = Math.min(Math.max(c - 1, q.a), q.b - 2);
      for (let k = 0; k < 3; k++) coins.push({ type: 'coin', x: st + k, y: q.y });
    });
    d.ents = d.ents.concat(coins);
    if ((d.chapter || 0) >= 1 && !d.ammoSpots) {
      const spots = [], used = new Set(coins.map((c) => c.x + ',' + c.y));
      pick(14, (q) => { for (const x of [q.a, q.b]) if (!used.has(x + ',' + q.y)) { spots.push([x, q.y]); used.add(x + ',' + q.y); return; } });
      d.ammoSpots = spots; d.ammoCount = d.ammoCount || 5;
    }
    return d;
  }

  // карта -> решетка за сблъсъци
  const CODE = { '#': 1, S: 1, R: 1, W: 1, I: 1, N: 1, P: 1, '=': 2, '-': 2, L: 2, T: 2, '~': 3, '%': 4, X: 5 };
  H.compileGrid = function (data) {
    const g = new Uint8Array(data.cols * data.rows);
    for (let i = 0; i < g.length; i++) g[i] = CODE[data.m[i]] || 0;
    return g;
  };
  // хлъзгавите клетки (лед)
  H.compileIce = function (data) {
    let any = false;
    const g = new Uint8Array(data.cols * data.rows);
    for (let i = 0; i < g.length; i++) if (data.m[i] === 'I') { g[i] = 1; any = true; } else if (data.m[i] === 'N') { g[i] = 2; any = true; }
    return any ? g : null;
  };
  // клетки на врата/порта: колона x, редове y-h .. y-1
  H.doorCells = (e) => { const out = []; for (let j = 1; j <= (e.h || 3); j++) out.push([e.x, e.y - j]); return out; };
})();
