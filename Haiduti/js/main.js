// Хайдути - главен цикъл, сцени, менюта и вход от мишка/докосване
'use strict';
(function () {
  const H = window.H, I = H.Input;
  const CREAM = '#f6ecd2', INK = '#2a1a10', GOLD = '#e8b84a';
  H.settings = Object.assign({ sound: true, music: 6, sfx: 8, touch: 'auto', lang: 'bg' }, H.store.get('settings', {}));
  if (H.setLang) H.setLang(H.settings.lang);
  H.progress = Object.assign({ unlocked: 1, stats: {}, lives: H.START_LIVES, coins: 0 }, H.store.get('progress', {}));
  if (!(H.progress.lives > 0)) H.progress.lives = H.START_LIVES;
  // кампанията с 25 нива: старият напредък (6 нива) започва отначало, жълтиците и животите остават
  if (H.progress.v !== 2) Object.assign(H.progress, { v: 2, unlocked: 1, stats: {}, rifle: false, won: false });
  const saveSettings = () => H.store.set('settings', H.settings);
  const saveProgress = () => H.store.set('progress', H.progress);

  const canvas = document.getElementById('game');
  const u = canvas.getContext('2d');
  const world = H.canvas(H.VW, H.VH), w = world.getContext('2d');
  u.imageSmoothingEnabled = false; w.imageSmoothingEnabled = false;
  H.touchMode = H.settings.touch === 'on' || (H.settings.touch === 'auto' && window.matchMedia && matchMedia('(pointer: coarse)').matches);

  const App = (H.app = { scene: 'boot', game: null, sel: 0, items: [], time: 0, mapSel: 0, back: 'menu', hover: -1 });

  // ---------- екрани ----------
  const btn = (label, x, y, wd, h, act, extra) => Object.assign({ label, x, y, w: wd, h, act }, extra || {});
  const SCREENS = {
    lang: () => [
      btn('', 280, 360, 340, 100, () => chooseLang('bg'), { langLabel: 'Български', flag: 'bg' }),
      btn('', 660, 360, 340, 100, () => chooseLang('en'), { langLabel: 'English', flag: 'en' }),
    ],
    menu: () => [
      btn('Играй', 80, 300, 400, 76, () => App.go('map', { mapSel: Math.min(H.openCount(), H.LEVEL_DEFS.length) - 1 })),
      btn('Туториял', 80, 390, 400, 76, () => openTutorial('menu')),
      btn('Управление', 80, 480, 400, 76, () => App.go('controls', { back: 'menu' })),
      btn('Настройки', 80, 570, 400, 76, () => App.go('settings', { back: 'menu' })),
    ],
    // туториял: страници с жива сценка (tutorial.js); ◀ ▶ сменят страницата
    tutorial: () => [
      btn('◀', 92, 618, 150, 70, () => tutPage(-1), { size: 34 }),
      btn('Затвори', 520, 618, 240, 70, () => App.go(App.back)),
      btn(() => (App.tutPage >= H.TUTORIAL.length - 1 ? 'Готово' : '▶'), 1008, 618, 180, 70, () => tutPage(1), { size: 32 }),
    ],
    controls: () => [btn('Назад', 440, 626, 400, 66, () => App.go(App.back))],
    settings: () => {
      const s = H.settings, y0 = 160, step = 72;
      const vol = (k) => ({ value: () => '◀ ' + '■'.repeat(s[k]) + '□'.repeat(10 - s[k]) + ' ▶', left: () => { s[k] = Math.max(0, s[k] - 1); H.applyVolumes(); saveSettings(); H.sfx('move'); }, right: () => { s[k] = Math.min(10, s[k] + 1); H.applyVolumes(); saveSettings(); H.sfx('move'); } });
      const tog = (get, set) => ({ value: get, left: set, right: set });
      return [
        btn('Звук', 300, y0, 680, 64, () => { s.sound = !s.sound; H.applyVolumes(); saveSettings(); H.sfx('select'); }, Object.assign(tog(() => (s.sound ? 'Вкл.' : 'Изкл.'), () => { s.sound = !s.sound; H.applyVolumes(); saveSettings(); H.sfx('select'); }), { align: 'left', size: 32 })),
        btn('Музика', 300, y0 + step, 680, 64, null, Object.assign(vol('music'), { align: 'left', size: 32 })),
        btn('Ефекти', 300, y0 + step * 2, 680, 64, null, Object.assign(vol('sfx'), { align: 'left', size: 32 })),
        btn('Цял екран', 300, y0 + step * 3, 680, 64, () => toggleFull(), Object.assign(tog(() => (document.fullscreenElement ? 'Вкл.' : 'Изкл.'), () => toggleFull()), { align: 'left', size: 32 })),
        btn('Сензорни бутони', 300, y0 + step * 4, 680, 64, () => cycleTouch(1), Object.assign(tog(() => ({ auto: 'Авто', on: 'Вкл.', off: 'Изкл.' })[s.touch], () => cycleTouch(1)), { align: 'left', size: 32 })),
        btn('Език', 300, y0 + step * 5, 680, 64, () => toggleLang(), Object.assign(tog(() => (H.lang === 'en' ? 'English' : 'Български'), () => toggleLang()), { align: 'left', size: 32 })),
        btn('Назад', 440, y0 + step * 6 + 16, 400, 66, () => App.go(App.back)),
      ];
    },
    map: () => [
      btn('Тръгни', 440, 610, 400, 76, () => App.startLevel(App.mapSel)),
      btn('Назад', 60, 622, 230, 60, () => App.go('menu')),
    ],
    pause: () => [
      btn('Продължи', 440, 232, 400, 64, () => App.go('play')),
      btn('Започни нивото отначало', 390, 312, 500, 64, () => App.startLevel(App.game.index), { size: 30 }),
      btn('Туториял', 440, 392, 400, 64, () => openTutorial('pause')),
      btn('Настройки', 440, 472, 400, 64, () => App.go('settings', { back: 'pause' })),
      btn('Главно меню', 440, 552, 400, 64, () => App.toMenu()),
    ],
    // изгубен живот: продължава от последното огнище
    gameover: () => [
      btn('Продължи', 440, 400, 400, 80, () => { App.game.respawn(true); App.go('play'); H.playMusic((App.game.arena && !App.game.arena.done) || (App.game.bossFight && !App.game.bossFight.done) ? 'boss' : App.game.lv.music); }),
      btn('Главно меню', 440, 504, 400, 72, () => App.toMenu()),
    ],
    // без животи: играта приключва и започва отначало от първото ниво
    theend: () => [
      btn('Нова игра', 440, 440, 400, 80, () => App.startLevel(0)),
      btn('Главно меню', 440, 544, 400, 72, () => App.toMenu()),
    ],
    levelclear: () => [btn('Към картата', 440, 520, 400, 76, () => App.go('map', { mapSel: Math.min(App.cleared + 1, H.openCount() - 1, H.LEVEL_DEFS.length - 1) }))],
    victory: () => [
      btn('Играй отново', 200, 636, 380, 64, () => App.go('map', { mapSel: 0 })),
      btn('Главно меню', 700, 636, 380, 64, () => App.toMenu()),
    ],
  };
  // език: избор в началото и смяна от настройките
  function chooseLang(l) { H.setLang(l); saveSettings(); App.go('menu'); }
  function toggleLang() { H.setLang(H.lang === 'en' ? 'bg' : 'en'); saveSettings(); H.sfx('select'); }
  function openTutorial(back) { App.tutPage = 0; App.tutT = App.time; App.go('tutorial', { back }); App.sel = 2; }
  function tutPage(d) {
    const n = H.TUTORIAL.length, p = App.tutPage + d;
    if (p >= n) { App.go(App.back); return; }
    if (p < 0) { H.sfx('deny'); return; }
    App.tutPage = p; App.tutT = App.time; H.sfx('move');
  }
  function toggleFull() {
    try {
      const pr = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (pr && pr.catch) pr.catch(() => { /* браузърът или рамката не позволява */ });
    } catch (e) { /* браузърът не позволява */ }
    H.sfx('select');
  }
  function cycleTouch() {
    const order = ['auto', 'on', 'off'], s = H.settings;
    s.touch = order[(order.indexOf(s.touch) + 1) % 3]; saveSettings();
    H.touchMode = s.touch === 'on' || (s.touch === 'auto' && App.lastPointer === 'touch');
    H.sfx('select');
  }
  App.go = function (scene, o) {
    o = o || {};
    if (o.back) App.back = o.back;
    if (o.mapSel !== undefined) App.mapSel = o.mapSel;
    const from = App.scene;
    App.scene = scene; App.items = SCREENS[scene] ? SCREENS[scene]() : []; App.sel = 0; App.sceneT = 0;
    I.clear();
    if (scene === 'menu' || scene === 'map') H.playMusic('menu');
    if (scene === 'victory') H.playMusic('victory');
    if (scene === 'play' && from === 'pause') H.musicDuck(false);
    if (scene === 'pause') H.musicDuck(true);
    if (scene !== 'play' && scene !== 'pause') H.sfx('select');
  };
  App.toMenu = function () { App.game = null; H.musicDuck(false); App.go('menu'); };
  App.startLevel = function (i) {
    App.scene = 'loading'; App.loadingLevel = i; App.items = [];
    H.musicDuck(false);
    render();
    setTimeout(() => {
      App.game = new H.Game(i);
      App.scene = 'play'; I.clear();
      H.playMusic(App.game.lv.music);
    }, 40);
  };
  App.levelComplete = function (g) {
    const i = g.index;
    if (i === 'epilogue') { App.go('victory'); return; }
    const st = H.progress.stats[i] || {};
    H.progress.stats[i] = { coins: Math.max(st.coins || 0, g.coinsGot), secrets: Math.max(st.secrets || 0, g.secretsFound), secretsTotal: g.secretsTotal };
    H.progress.unlocked = Math.max(H.progress.unlocked, Math.min(H.LEVEL_DEFS.length, i + 2));
    saveProgress();
    H.progress.stats[i].defeated = Math.max(st.defeated || 0, g.defeated);
    // сюжетни предмети, които остават за следващите нива (ключът от хана)
    if (g.flags.key) H.progress.key = true;
    saveProgress();
    App.cleared = i; App.clearStats = { secrets: g.secretsFound, secretsTotal: g.secretsTotal, defeated: g.defeated, coins: g.coinsGot };
    if (i === 'epilogue') { App.go('victory'); return; }
    // след 5.5: кратък епилог при чешмата, после победата
    if (i >= H.LEVEL_DEFS.length - 1) { H.progress.won = true; saveProgress(); App.startLevel('epilogue'); return; }
    else App.go('levelclear');
  };
  // Смърт: губи се един живот. Ако не остане нито един, играта приключва - започва се отначало
  // от първото ниво с H.START_LIVES живота и без жълтици (рекордите по нивата остават).
  App.gameOver = function () {
    const P = H.progress;
    P.lives = Math.max(0, (P.lives || 0) - 1);
    H.playMusic(null);
    if (P.lives > 0) { saveProgress(); App.go('gameover'); return; }
    App.endInfo = { level: App.game ? App.game.index : 0 };
    P.unlocked = 1; P.rifle = false; P.lives = H.START_LIVES; P.coins = 0;
    saveProgress();
    App.go('theend');
  };
  const livesText = (n) => (n === 1 ? '1 живот' : n + ' живота');

  // ---------- обновяване ----------
  function menuInput() {
    const items = App.items;
    if (!items.length) return;
    // туториял: ◀ ▶ сменят страницата, ↑ ↓ избират бутона
    if (App.scene === 'tutorial') {
      if (I.hit('left')) tutPage(-1);
      if (I.hit('right')) tutPage(1);
      if (I.hit('down') || I.hit('up')) { App.sel = (App.sel + (I.hit('down') ? 1 : 2)) % items.length; H.sfx('move'); }
      if (I.hit('confirm') && items[App.sel] && items[App.sel].act) { H.sfx('select'); items[App.sel].act(); return; }
      if (I.hit('back')) App.go(App.back);
      return;
    }
    if (App.scene === 'lang') {
      if (I.hit('left') || I.hit('right') || I.hit('up') || I.hit('down')) { App.sel = 1 - App.sel; H.sfx('move'); }
      if (I.hit('confirm') && items[App.sel].act) { H.sfx('select'); items[App.sel].act(); }
      return;
    }
    if ((I.hit('down') && App.scene !== 'map') || (App.scene !== 'map' && App.scene !== 'victory' && I.hit('right') && !items[App.sel].right)) { App.sel = (App.sel + 1) % items.length; H.sfx('move'); }
    if (I.hit('up') && App.scene !== 'map') { App.sel = (App.sel + items.length - 1) % items.length; H.sfx('move'); }
    if (App.scene === 'victory' && (I.hit('left') || I.hit('right'))) { App.sel = 1 - App.sel; H.sfx('move'); }
    const it = items[App.sel];
    if (App.scene === 'map') {
      if (I.hit('left')) { App.mapSel = Math.max(0, App.mapSel - 1); H.sfx('move'); }
      if (I.hit('right')) { if (App.mapSel + 1 < H.openCount()) { App.mapSel++; H.sfx('move'); } else H.sfx('deny'); }
      if (I.hit('up')) mapChapter(H.MAP_NODES[App.mapSel].chapter - 1);
      if (I.hit('down')) mapChapter(H.MAP_NODES[App.mapSel].chapter + 1);
    } else {
      if (I.hit('left') && it.left) it.left();
      if (I.hit('right') && it.right) it.right();
    }
    if (I.hit('confirm') && it.act) { H.sfx('select'); it.act(); return; }
    if (I.hit('back')) {
      if (App.scene === 'pause') App.go('play');
      else if (App.scene === 'controls' || App.scene === 'settings') App.go(App.back);
      else if (App.scene === 'map') App.go('menu');
    }
  }
  // страница на друга глава: избира последното отключено ниво в нея
  function mapChapter(ch) {
    const f = H.chapterFirst(ch);
    if (ch < 0 || ch >= H.CAMPAIGN.length || f >= H.openCount()) { H.sfx('deny'); return; }
    App.mapSel = Math.min(f + 4, H.openCount() - 1); H.sfx('move');
  }
  function update() {
    App.time += H.DT; App.sceneT = (App.sceneT || 0) + 1;
    const s = App.scene;
    if (s === 'play') {
      const g = App.game;
      if (I.hit('pause') && !g.done) { App.go('pause'); return; }
      g.update();
      return;
    }
    if (s === 'boot' || s === 'loading') return;
    if (s === 'gameover' || s === 'theend' || s === 'levelclear' || s === 'pause') { if (App.game) { App.game.time += H.DT; for (const t of App.game.toasts) t.age = Math.min(t.age, t.t - 1); } }
    menuInput();
  }

  // ---------- рисуване ----------
  let menuScene = null;
  function overlay(a) { u.fillStyle = `rgba(10,8,6,${a})`; u.fillRect(0, 0, 1280, 720); }
  function drawItems() { App.items.forEach((b, i) => { if (b.align === 'left') drawRow(b, i === App.sel); else H.drawButton(u, b, i === App.sel, App.time); }); }
  function drawRow(b, sel) {
    H.drawButton(u, Object.assign({}, b, { label: '', value: null }), sel, App.time);
    const o = sel ? { size: b.size, color: '#3a1e08', outline: '#f8e4a0', ow: 2, font: H.FONT_SERIF } : { size: b.size, color: CREAM, outline: INK, ow: 3, font: H.FONT_SERIF };
    H.drawText(u, b.label, b.x + 40, b.y + b.h / 2 - b.size * 0.62, o);
    H.drawText(u, b.value(), b.x + b.w - 36, b.y + b.h / 2 - b.size * 0.58, Object.assign({ align: 'right' }, o, { font: H.FONT_SANS, size: b.size - 4 }));
  }
  // табелка с версията (долу вдясно в менюто, под паузата)
  function drawVersion(xr, y) {
    const o = { size: 20, color: CREAM, outline: INK, ow: 2 }, t = H.text(H.versionText(), o);
    u.fillStyle = 'rgba(14,10,6,0.7)'; u.fillRect(xr - t.tw - 24, y - 6, t.tw + 24, 34);
    u.fillStyle = '#c9a24a'; u.fillRect(xr - t.tw - 24, y - 6, 3, 34);
    H.drawText(u, H.versionText(), xr - 10, y, Object.assign({ align: 'right' }, o));
  }
  function titleText(str, y, size) { H.drawText(u, str, 640, y, { size: size || 64, color: '#f3e3bd', outline: INK, ow: 5, shadow: true, align: 'center', font: H.FONT_SERIF }); }
  function render() {
    const s = App.scene;
    w.imageSmoothingEnabled = false; u.imageSmoothingEnabled = false;
    // светът
    if (App.game && (s === 'play' || s === 'pause' || s === 'gameover' || s === 'theend' || s === 'levelclear' || ((s === 'settings' || s === 'tutorial') && App.back === 'pause'))) App.game.draw(w);
    else if (s === 'map') H.drawChapterPage(w, H.MAP_NODES[App.mapSel].chapter, H.openCount(), App.mapSel, App.time);
    else if (menuScene) menuScene.draw(w, App.time, s === 'victory');
    else { w.fillStyle = '#14200f'; w.fillRect(0, 0, H.VW, H.VH); }
    if (s === 'victory' && menuScene) drawVictoryCast();
    u.drawImage(world, 0, 0, H.UW, H.UH);
    // интерфейсът
    if (s === 'boot' || s === 'loading') {
      overlay(s === 'boot' ? 0.9 : 0.6);
      titleText('ХАЙДУТИ', 250, 96);
      H.drawText(u, H.versionText(), 640, 352, { size: 22, color: GOLD, outline: INK, ow: 2, align: 'center' });
      H.drawText(u, s === 'boot' ? 'Зареждане...' : (H.MAP_NODES[App.loadingLevel] ? 'Ниво ' + H.MAP_NODES[App.loadingLevel].code : 'Епилог') + ' - зареждане...', 640, 400, { size: 30, color: CREAM, outline: INK, ow: 2, align: 'center' });
      return;
    }
    if (s === 'play') {
      App.game.drawUI(u);
      if (H.touchMode) H.drawTouch(u, touchHeld, App.game.player.stones, App.game.player.ammo);
    } else if (s === 'menu') {
      drawMenuPanel();
      drawItems();
      H.drawText(u, H.touchMode ? 'Докосни бутон, за да започнеш' : '↑ ↓ и Enter, или мишката', 280, 668, { size: 20, color: '#d8ccb0', outline: INK, ow: 2, align: 'center' });
      drawVersion(1262, 684);
    } else if (s === 'controls') {
      overlay(0.55); H.drawPanel(u, 150, 60, 980, 540);
      titleText('Управление', 84, 54);
      const rows = [
        [['←', '→'], 'или', ['A', 'D'], 'Движение'],
        [['Space'], '', [], 'Скок - кратко за нисък, задръж за висок'],
        [['↓', 'Space'], '', [], 'Слизане от дъски и навеси'],
        [['Q'], 'или', ['J'], 'Удар със сабя (в гръб удря двойно)'],
        [['R'], 'или', ['K'], 'Хвърляне на камък'],
        [['G'], 'или', ['L'], 'Изстрел с шишането (от ниво 2.1)'],
        [['E'], '', [], 'Врати, лостове, килии, разговор'],
        [['F'], '', [], 'Сигнал - примамва най-близкия патрул'],
        [['Esc'], '', [], 'Пауза'],
      ];
      let y = 132;
      for (const r of rows) {
        let x = 200;
        for (const k of r[0]) x += H.drawKey(u, k, x, y) + 10;
        if (r[1]) { H.drawText(u, r[1], x + 4, y + 8, { size: 22, color: '#d8ccb0', outline: INK, ow: 2 }); x += 50; }
        for (const k of r[2]) x += H.drawKey(u, k, x, y) + 10;
        H.drawText(u, r[3], 520, y + 6, { size: 27, color: CREAM, outline: INK, ow: 2 });
        y += 47;
      }
      H.drawText(u, 'Телефон: бутоните на екрана позволяват ход и скок едновременно.', 640, 562, { size: 22, color: GOLD, outline: INK, ow: 2, align: 'center' });
      drawItems();
    } else if (s === 'lang') {
      overlay(0.62);
      H.drawShevitsa(u, 640, 150, 320, 3);
      titleText(H.lang === 'en' ? 'HAIDUTI' : 'ХАЙДУТИ', 180, 96);
      H.drawText(u, 'Избери език  ·  Choose language', 640, 300, { size: 30, color: GOLD, outline: INK, ow: 3, align: 'center', font: H.FONT_SERIF });
      drawItems();
      App.items.forEach((b, i) => {
        const sel = i === App.sel;
        drawFlag(b.flag, b.x + 26, b.y + 26);
        H.drawText(u, b.langLabel, b.x + 114, b.y + 30, sel ? { size: 34, color: '#3a1e08', outline: '#f8e4a0', ow: 2, font: H.FONT_SERIF } : { size: 34, color: CREAM, outline: INK, ow: 3, font: H.FONT_SERIF });
      });
      H.drawText(u, H.touchMode ? 'Докосни  ·  Tap' : '← →  Enter', 640, 500, { size: 22, color: '#d8ccb0', outline: INK, ow: 2, align: 'center' });
      drawVersion(1262, 684);
    } else if (s === 'tutorial') {
      overlay(0.6);
      H.drawTutorial(u, App.tutPage || 0, App.time - (App.tutT || 0));
      drawItems();
      H.drawText(u, H.touchMode ? 'Докосни ▶ за следващата страница' : '◀ ▶ страници   Esc - затвори', 1196, 694, { size: 18, color: '#d8ccb0', outline: INK, ow: 2, align: 'right' });
    } else if (s === 'settings') {
      overlay(0.55); H.drawPanel(u, 250, 70, 780, 610);
      titleText('Настройки', 92, 54);
      drawItems();
    } else if (s === 'map') {
      H.drawChapterUI(u, H.MAP_NODES[App.mapSel].chapter, H.openCount(), App.mapSel, App.time);
      drawItems();
    } else if (s === 'pause') {
      App.game.drawUI(u);
      overlay(0.55); H.drawPanel(u, 340, 124, 600, 520);
      titleText('Пауза', 140, 56);
      drawItems();
      drawVersion(640 + H.text(H.versionText(), { size: 20 }).tw / 2 + 12, 644);
    } else if (s === 'gameover') {
      overlay(0.62);
      H.drawShevitsa(u, 640, 200, 320, 3);
      titleText('Хванаха те!', 228, 76);
      H.drawText(u, 'Остават ти ' + livesText(H.progress.lives) + '.', 640, 318, { size: 34, color: GOLD, outline: INK, ow: 3, align: 'center', font: H.FONT_SERIF });
      H.drawText(u, 'Огнището още гори - продължаваш от последното запалено огнище.', 640, 362, { size: 24, color: CREAM, outline: INK, ow: 2, align: 'center' });
      drawItems();
    } else if (s === 'theend') {
      overlay(0.78);
      H.drawShevitsa(u, 640, 170, 340, 3);
      titleText('Край на играта', 198, 76);
      H.drawText(u, 'Стоян няма повече животи. Четата ще трябва да тръгне отначало.', 640, 300, { size: 28, color: CREAM, outline: INK, ow: 2, align: 'center' });
      H.drawText(u, 'Стигна до ниво ' + H.MAP_NODES[App.endInfo ? App.endInfo.level : 0].code + ': ' + H.MAP_NODES[App.endInfo ? App.endInfo.level : 0].name, 640, 348, { size: 26, color: GOLD, outline: INK, ow: 2, align: 'center' });
      H.drawText(u, 'Събирай жълтици - всеки ' + H.COINS_PER_LIFE + ' дават бонус живот.', 640, 390, { size: 22, color: '#d8ccb0', outline: INK, ow: 2, align: 'center' });
      drawItems();
    } else if (s === 'levelclear') {
      overlay(0.5); H.drawPanel(u, 290, 150, 700, 460);
      H.drawShevitsa(u, 640, 196, 280, 3);
      titleText('Нивото е преминато!', 222, 56);
      const c = App.clearStats, lvName = H.MAP_NODES[App.cleared].code + '  ' + H.MAP_NODES[App.cleared].name;
      H.drawText(u, lvName, 640, 306, { size: 32, color: GOLD, outline: INK, ow: 3, align: 'center', font: H.FONT_SERIF });
      H.drawText(u, 'Събрани жълтици: ' + (c.coins || 0), 640, 364, { size: 30, color: CREAM, outline: INK, ow: 2, align: 'center' });
      H.drawText(u, 'Тайни пътеки: ' + c.secrets + ' от ' + c.secretsTotal + '   ·   Повалени: ' + c.defeated, 640, 410, { size: 30, color: CREAM, outline: INK, ow: 2, align: 'center' });
      const nx = H.MAP_NODES[App.cleared + 1], newCh = nx.chapter !== H.MAP_NODES[App.cleared].chapter;
      H.drawText(u, newCh ? (H.chapterOpen(nx.chapter) ? 'Глава ' + (nx.chapter + 1) + ' е отключена: ' + H.CAMPAIGN[nx.chapter].name : 'Глава ' + (nx.chapter + 1) + ' е в разработка - очаквай скоро') : 'Следва: ' + nx.code + '  ' + nx.name, 640, 462, { size: 24, color: '#d8ccb0', outline: INK, ow: 2, align: 'center' });
      drawItems();
    } else if (s === 'victory') {
      u.fillStyle = 'rgba(10,8,6,0.5)'; u.fillRect(0, 0, 1280, 250);
      H.drawShevitsa(u, 640, 40, 360, 3);
      titleText('ПОБЕДА!', 62, 92);
      H.drawText(u, 'Четата е свободна, а султанът бяга от Балкана. Край каменната чешма всички са отново у дома.', 640, 172, { size: 28, color: CREAM, outline: INK, ow: 2, align: 'center' });
      let sk = 0, se = 0, set = 0, df = 0;
      for (const k in H.progress.stats) { const q = H.progress.stats[k]; sk += q.coins || 0; se += q.secrets; set += q.secretsTotal; df += q.defeated || 0; }
      H.drawText(u, 'Жълтици ' + sk + '   ·   Тайни пътеки ' + se + '/' + set + '   ·   Повалени ' + df, 640, 214, { size: 24, color: GOLD, outline: INK, ow: 2, align: 'center' });
      drawItems();
    }
  }
  // знаменца на екрана за езика
  function drawFlag(l, x, y) {
    const w = 72, h = 48;
    u.fillStyle = INK; u.fillRect(x - 4, y - 4, w + 8, h + 8);
    if (l === 'bg') { u.fillStyle = '#ffffff'; u.fillRect(x, y, w, 16); u.fillStyle = '#00966e'; u.fillRect(x, y + 16, w, 16); u.fillStyle = '#d62612'; u.fillRect(x, y + 32, w, 16); return; }
    u.fillStyle = '#012169'; u.fillRect(x, y, w, h);
    u.save(); u.beginPath(); u.rect(x, y, w, h); u.clip();
    u.strokeStyle = '#ffffff'; u.lineWidth = 10; u.beginPath(); u.moveTo(x, y); u.lineTo(x + w, y + h); u.moveTo(x + w, y); u.lineTo(x, y + h); u.stroke();
    u.strokeStyle = '#c8102e'; u.lineWidth = 4; u.beginPath(); u.moveTo(x, y); u.lineTo(x + w, y + h); u.moveTo(x + w, y); u.lineTo(x, y + h); u.stroke();
    u.restore();
    u.fillStyle = '#ffffff'; u.fillRect(x + w / 2 - 8, y, 16, h); u.fillRect(x, y + h / 2 - 8, w, 16);
    u.fillStyle = '#c8102e'; u.fillRect(x + w / 2 - 5, y, 10, h); u.fillRect(x, y + h / 2 - 5, w, 10);
  }
  function drawMenuPanel() {
    // тъмна зелена шума отляво, като в концепта
    const g = u.createLinearGradient(0, 0, 620, 0);
    g.addColorStop(0, 'rgba(14,24,10,0.96)'); g.addColorStop(0.75, 'rgba(18,30,12,0.9)'); g.addColorStop(1, 'rgba(18,30,12,0)');
    u.fillStyle = g; u.fillRect(0, 0, 620, 720);
    if (!App.leaves) {
      const pb = new H.PB(80, 360), r = H.rng(5), cols = ['#1e3a1a', '#2a4e22', '#3e6a2e', '#5a8a3a'].map(H.col);
      for (let i = 0; i < 160; i++) { const x = r.range(0, 60), y = r.range(0, 360), rr = r.range(2, 5); for (let yy = -rr; yy <= rr; yy++) for (let xx = -rr; xx <= rr; xx++) if (xx * xx + yy * yy <= rr * rr) pb.set(x + xx, y + yy, cols[H.clamp(Math.floor((0.5 + (xx - yy) / (rr * 2)) * 4 + r.range(-0.6, 0.6)), 0, 3)]); }
      App.leaves = pb.toCanvas();
    }
    u.drawImage(App.leaves, 0, 0, 80, 360, 470, 0, 160, 720);
    H.drawShevitsa(u, 280, 96, 200, 3);
    H.drawText(u, 'ХАЙДУТИ', 280, 128, { size: 86, color: '#f3e3bd', outline: INK, ow: 6, shadow: true, align: 'center', font: H.FONT_SERIF });
    H.drawShevitsa(u, 280, 270, 200, 3);
  }
  function drawVictoryCast() {
    const f = (s, a, i, d, x, y, z) => w.drawImage(H.frame(H.S[s], a, i, d), 0, 0, 48, 64, x, y, 48 * z, 64 * z);
    const k = Math.floor(App.time * 3);
    w.fillStyle = 'rgba(255,220,160,0.12)'; w.fillRect(0, 0, H.VW, H.VH);
    f('comrade1', 'cheer', k, 1, 150, 192, 2);
    f('comrade3', 'cheer', k + 1, 1, 214, 192, 2);
    f('stoyan', 'cheer', k, 1, 282, 172, 2.3);
    f('comrade2', 'cheer', k + 1, -1, 380, 192, 2);
    f('rada', 'wave', k, -1, 446, 192, 2);
    for (let i = 0; i < 40; i++) { const t = (App.time * 0.3 + i * 0.137) % 1, x = (i * 97 + Math.sin(App.time + i) * 20) % 640, y = t * 380 - 10; w.fillStyle = ['#d42a3a', '#f2c94a', '#f4f0e8', '#e86aa0'][i % 4]; w.fillRect(Math.round(x), Math.round(y), 2, 2); }
  }

  // ---------- мишка и докосване ----------
  const touchHeld = {}, pointers = new Map();
  const toUI = (e) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * H.UW, y: ((e.clientY - r.top) / r.height) * H.UH }; };
  const hitItem = (p) => App.items.findIndex((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  function touchButtonAt(p) { for (const b of H.TOUCH) { if (!H.touchVisible(b)) continue; const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < b.r * (b.id === 'left' || b.id === 'right' ? 1.2 : 1.12)) return b.id; } return null; }
  function refreshTouch() {
    const now = {};
    for (const id of pointers.values()) if (id) now[id] = true;
    for (const b of H.TOUCH) {
      if (b.id === 'pause') continue;
      const v = !!now[b.id];
      if (v !== !!touchHeld[b.id]) I.setVirt(b.id, v);
      touchHeld[b.id] = v;
    }
  }
  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus(); H.initAudio();
    App.lastPointer = e.pointerType;
    if (e.pointerType === 'touch' && H.settings.touch === 'auto') H.touchMode = true;
    if (e.pointerType === 'mouse' && H.settings.touch === 'auto') H.touchMode = false;
    const p = toUI(e);
    if (App.scene === 'play') {
      if (App.game.dialog) { H.uiTap = true; }
      if (H.touchMode) {
        const id = touchButtonAt(p);
        if (id === 'pause') { App.go('pause'); return; }
        pointers.set(e.pointerId, id); refreshTouch();
        try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* няма значение */ }
      }
      e.preventDefault();
      return;
    }
    if (App.scene === 'map') {
      const ch = H.MAP_NODES[App.mapSel].chapter, U = H.MAP_UI, near = (b, k) => Math.hypot(p.x - b.x, p.y - b.y) < b.r * (k || 1.25);
      const tab = U.tabs.findIndex((t) => near(t, 1.3));
      if (tab >= 0) { if (tab !== ch) mapChapter(tab); return; }
      if (near(U.prev)) { mapChapter(ch - 1); return; }
      if (near(U.next)) { mapChapter(ch + 1); return; }
      // място на страницата или надписът под него
      let n = -1;
      H.MAP_NODES.forEach((m, i) => { if (m.chapter === ch && Math.abs(p.x - m.x * 2) < 70 && p.y > m.y * 2 - 36 && p.y < m.y * 2 + 90) n = i; });
      if (n >= 0) { if (n < H.openCount()) { if (App.mapSel === n) App.startLevel(n); else { App.mapSel = n; H.sfx('move'); } } else H.sfx('deny'); return; }
    }
    const i = hitItem(p);
    if (i >= 0) {
      const b = App.items[i];
      App.sel = i;
      if (b.left && b.right && b.align === 'left' && !b.act) { if (p.x < b.x + b.w * 0.72) b.left(); else b.right(); return; }
      if (b.act) { H.sfx('select'); b.act(); }
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = toUI(e);
    if (App.scene === 'play' && H.touchMode && pointers.has(e.pointerId)) {
      const id = touchButtonAt(p);
      const prev = pointers.get(e.pointerId);
      // плъзгане между ляво и дясно
      if (id !== prev && (id === 'left' || id === 'right' || id === null) && (prev === 'left' || prev === 'right' || prev === null)) { pointers.set(e.pointerId, id); refreshTouch(); }
      return;
    }
    if (e.pointerType === 'mouse') { const i = hitItem(p); if (i >= 0 && i !== App.sel) { App.sel = i; } canvas.style.cursor = i >= 0 ? 'pointer' : 'default'; }
  });
  const up = (e) => { if (pointers.has(e.pointerId)) { pointers.delete(e.pointerId); refreshTouch(); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('lostpointercapture', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  H.onAnyInput = () => { H.initAudio(); if (H.settings.touch === 'auto' && App.lastPointer !== 'touch') H.touchMode = false; };
  window.addEventListener('keydown', () => { if (H.settings.touch === 'auto') { App.lastPointer = 'keys'; H.touchMode = false; } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && App.scene === 'play' && !App.game.done) App.go('pause'); });

  // ---------- размер ----------
  function resize() {
    // мястото е съдържанието на #wrap (без отстъпите за изрязванията на телефона)
    let aw = window.innerWidth, ah = window.innerHeight;
    const wrap = document.getElementById('wrap');
    if (wrap) {
      const cs = getComputedStyle(wrap), r = wrap.getBoundingClientRect();
      aw = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      ah = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    }
    const s = Math.max(0.1, Math.min(aw / H.UW, ah / H.UH));
    canvas.style.width = Math.floor(H.UW * s) + 'px';
    canvas.style.height = Math.floor(H.UH * s) + 'px';
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- цикъл ----------
  let acc = 0, last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now; acc += dt;
    let n = 0;
    while (acc >= H.DT && n < 5) { I.step(); update(); acc -= H.DT; n++; }
    if (n === 5) acc = 0;
    try { render(); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }

  // ---------- старт ----------
  // при обновяване на публикуваната версия отворената игра продължава от същото ниво
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) { try { hot.snapshot(() => ({ lvl: App.game ? App.game.index : -1 })); } catch (e) { /* няма значение */ } }
  function boot(data) {
    const resume = data && data.lvl >= 0 ? data.lvl : -1;
    render();
    setTimeout(() => {
      H.buildSprites();
      menuScene = H.buildMenuScene();
      // иконата на играта - главата на Стоян: в раздела на браузъра и на началния екран на телефона
      try {
        const add = (rel, size) => { const l = document.createElement('link'); l.rel = rel; l.setAttribute('sizes', size + 'x' + size); l.type = 'image/png'; l.href = H.gameIcon(size).toDataURL('image/png'); document.head.appendChild(l); };
        add('icon', 32); add('icon', 192); add('apple-touch-icon', 180);
        for (const [n, v] of [['application-name', 'Хайдути'], ['apple-mobile-web-app-title', 'Хайдути'], ['apple-mobile-web-app-capable', 'yes'], ['mobile-web-app-capable', 'yes']]) {
          if (document.querySelector('meta[name="' + n + '"]')) continue;
          const m = document.createElement('meta'); m.name = n; m.content = v; document.head.appendChild(m);
        }
      } catch (e) { /* без иконка */ }
      // бърз старт за проверка: index.html?level=2 (по желание &x=40 за плочка)
      const q = new URLSearchParams(location.search), lvq = parseInt(q.get('level'), 10);
      if (q.get('lang')) H.setLang(q.get('lang'));
      if (resume >= 0) App.startLevel(resume);
      else if (q.get('level') === 'epilogue') App.startLevel('epilogue');
      else if (lvq >= 1 && lvq <= H.LEVEL_DEFS.length) {
        App.startLevel(lvq - 1);
        const xq = parseInt(q.get('x'), 10);
        if (xq > 0) setTimeout(() => { if (App.game) { const p = App.game.player; p.b.x = xq * 16; p.b.y = 0; App.game.flags.radaAuto = q.has('nodialog'); App.game.snapCamera(); } }, 120);
      } else if (q.has('map')) {
        // преглед на страница от картата: ?map=глава (по желание &all - всички нива отключени, без запис)
        const ch = H.clamp((parseInt(q.get('map'), 10) || 1) - 1, 0, H.CAMPAIGN.length - 1);
        if (q.has('all')) { H.progress.unlocked = H.LEVEL_DEFS.length; H.devAll = true; }
        App.go('map', { mapSel: Math.min(H.chapterFirst(ch) + 4, H.openCount() - 1) });
      } else if (q.get('lang')) App.go('menu');
      else { App.go('lang'); App.sel = H.lang === 'en' ? 1 : 0; }
      requestAnimationFrame(frame);
    }, 30);
  }
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});

  // ---------- кука за автоматични тестове ----------
  window.__haiduti = {
    H, App,
    start: (i) => App.startLevel(i),
    step(n, keys) { for (let k = 0; k < (n || 1); k++) { if (keys) for (const a in keys) I.held[a] = keys[a]; I.step(); update(); } render(); },
    press(a) { I.pressQ[a] = true; I.held[a] = true; },
    release(a) { I.held[a] = false; I.relQ[a] = true; },
    tp(tx, ty) { const p = App.game.player; p.b.x = tx * 16 + 2; p.b.y = ty * 16 - 38; p.b.vx = 0; p.b.vy = 0; App.game.snapCamera(); },
    state() { const g = App.game; if (!g) return { scene: App.scene }; const p = g.player; return { scene: App.scene, lvl: g.index, x: +(p.b.x / 16).toFixed(2), y: +((p.b.y + 38) / 16).toFixed(2), hp: p.hp, coins: g.coinsGot, ground: p.b.onGround, cp: [Math.round(g.checkpoint.x / 16), Math.round((g.checkpoint.y + 38) / 16)], freed: g.freed, arena: g.arena && { phase: g.arena.phase, done: g.arena.done }, dialog: !!g.dialog, patrols: g.patrols.map((q) => ({ x: +(q.x / 16).toFixed(1), st: q.state })) }; },
  };
})();
