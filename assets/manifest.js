// Хайдути - собствени изображения и звуци.
// По подразбиране всичко се рисува и озвучава с код. Когато имате готов файл,
// сложете го в assets/ и го опишете тук. Вижте assets/README.md за подробности.
window.HAIDUTI_ASSETS = {
  // Листове със спрайтове (48x64 px на кадър, редовете са анимациите в реда от tools/sprites.html)
  // Пример: stoyan: { src: 'assets/sprites/stoyan.png', anims: ['idle', 'run', 'jump', 'fall', 'whistle', 'hurt', 'interact', 'cheer', 'saber', 'throw'] },
  sprites: {},
  // Фонове на нивата по слоеве (най-далечният първи). Пример:
  // village: [{ src: 'assets/bg/village-sky.png', parallax: 0.05 }, { src: 'assets/bg/village-hills.png', parallax: 0.35 }],
  backgrounds: {},
  // Музика по сцени (menu, village, forest, fortress, boss, victory). Пример: village: 'assets/audio/village.mp3'
  music: {},
  // Звукови ефекти (jump, land, collect, whistle, hurt, alert, hear, checkpoint, lever, door, gate, select, saberSwing, saberHit, throw, block...). Пример: jump: 'assets/audio/jump.wav'
  sfx: {},
};
