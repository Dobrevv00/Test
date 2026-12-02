// Хайдути - подмяна на временните спрайтове и фонове с готови PNG файлове от assets/manifest.js
'use strict';
(function () {
  const H = window.H, MAN = window.HAIDUTI_ASSETS || {};
  const loaded = {};
  // зарежда картинките рано; при грешка остава рисуваната с код версия
  function load(src, cb) {
    const img = new Image();
    img.onload = () => cb(img);
    img.onerror = () => console.warn('Хайдути: липсва файл ' + src + ' - ползвам временната рисунка.');
    img.src = src;
  }
  for (const name in MAN.sprites || {}) load(MAN.sprites[name].src, (img) => { loaded[name] = img; if (H.S) H.applySpriteOverrides(); });
  // лист: редове = анимации (по реда в manifest.anims), колони = кадри, 48x64 на кадър
  H.applySpriteOverrides = function () {
    for (const name in loaded) {
      const img = loaded[name], def = MAN.sprites[name], spr = H.S[name];
      if (!spr) continue;
      const fw = def.frameW || H.SPR.FW, fh = def.frameH || H.SPR.FH, anims = def.anims || Object.keys(spr);
      anims.forEach((a, row) => {
        if (!spr[a]) return;
        spr[a] = spr[a].map((f, col) => {
          if ((col + 1) * fw > img.width || (row + 1) * fh > img.height) return f;
          const r = H.canvas(H.SPR.FW, H.SPR.FH), l = H.canvas(H.SPR.FW, H.SPR.FH);
          const rx = r.getContext('2d'); rx.imageSmoothingEnabled = false;
          rx.drawImage(img, col * fw, row * fh, fw, fh, 0, 0, H.SPR.FW, H.SPR.FH);
          const lx = l.getContext('2d'); lx.translate(H.SPR.FW, 0); lx.scale(-1, 1); lx.drawImage(r, 0, 0);
          return { r, l, pb: f.pb };
        });
      });
    }
  };
  // фонове: [{src, parallax}] за тема (village, forest, fortress)
  H.customLayers = {};
  for (const theme in MAN.backgrounds || {}) {
    const list = MAN.backgrounds[theme], out = [];
    let left = list.length;
    list.forEach((L, i) => load(L.src, (img) => { out[i] = { c: img, f: L.parallax || 0, w: img.width, h: img.height, drift: L.drift || 0 }; if (--left === 0) H.customLayers[theme] = out; }));
  }
})();
