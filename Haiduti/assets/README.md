# Хайдути - собствени изображения и звуци

Всичко в демото е нарисувано и озвучено с код, затова играта тръгва и без файлове в тази папка.
Когато има готов арт, той се слага тук и се описва в `manifest.js`. Ако някой файл липсва,
играта пише предупреждение в конзолата и продължава с временната рисунка.

## Спрайтове на героите

1. Отворете `tools/sprites.html` през локалния сървър (виж по-долу) или директно в браузъра.
   Там са всички временни листове, увеличени, с бутон **PNG** за сваляне.
2. Използвайте сваления лист като шаблон: един кадър е **48 x 64 px**, краката стъпват на ред 60
   (4 px празно отдолу), героят гледа **надясно**. Обърнатата посока се прави от играта.
3. Редовете са анимациите, колоните са кадрите. Редът на анимациите е показан над всеки лист,
   например за Стоян: `idle (4), run (8), jump (1), fall (1), whistle (2), hurt (1), interact (1), cheer (2), saber (3), throw (2)`,
   а за башибозука: `attack (2), hurt (1), idle (2), walk (8), run (8), look (2), alert (1)`.
4. Запишете файла, например `assets/sprites/stoyan.png`, и добавете в `manifest.js`:

```js
sprites: {
  stoyan: { src: 'assets/sprites/stoyan.png', anims: ['idle', 'run', 'jump', 'fall', 'whistle', 'hurt', 'interact', 'cheer', 'saber', 'throw'] },
},
```

Имената на героите: `stoyan`, `rada`, `bashi` (башибозук), `guard` (страж), `sultan`, `monk`,
`comrade1`, `comrade2`, `comrade3` (четата), `oldman`, `villager`, `villageWoman`.

Може да се подмени само част от кадрите - липсващите остават временни.
Ако кадрите ви са с друг размер, добавете `frameW` и `frameH`; играта ги свежда до 48 x 64.

## Фонове на нивата

Слоевете се подреждат от най-далечния към най-близкия. `parallax` е колко се движи слоят
спрямо камерата (0 = неподвижен, 1 = заедно с терена). Височината трябва да е поне 360 px,
а ширината поне 640 px плюс хода на камерата по това ниво.

```js
backgrounds: {
  village: [
    { src: 'assets/bg/village-sky.png', parallax: 0 },
    { src: 'assets/bg/village-mountains.png', parallax: 0.1 },
    { src: 'assets/bg/village-hills.png', parallax: 0.35 },
  ],
},
```

Темите са `village` (ниво 1), `forest` (ниво 2), `fortress` (ниво 3), `mountain` (ниво 4),
`monastery` (ниво 5) и `camp` (ниво 6).

## Музика и звукови ефекти

```js
music: { menu: 'assets/audio/menu.mp3', village: 'assets/audio/village.mp3', forest: '...', fortress: '...', mountain: '...', monastery: '...', camp: '...', boss: '...', victory: '...' },
sfx: { jump: 'assets/audio/jump.wav', collect: 'assets/audio/collect.wav', whistle: 'assets/audio/whistle.wav' },
```

Ефекти, които играта използва: `jump`, `land`, `step`, `collect`, `heart`, `whistle`, `hurt`,
`alert`, `hear`, `checkpoint`, `lever`, `door`, `gate`, `chain`, `splash`, `secret`, `deny`,
`select`, `move`, `blip`, `clear`, `lose`, а за боя: `saberSwing`, `saberHit`, `punch` (камък в цел), `throw`, `clack`, `pickStone`,
`enemyHurt`, `enemyDown`, `slash`, `thrust`, `block`, `bossHit`, `roar`, `crash`, `quake`, `crack`, `shatter`, `bell`,


## Концепции

В `concepts/` са трите приложени концепта (меню, кадър от ниво, лист с героите) - само за справка,
играта не ги зарежда.
