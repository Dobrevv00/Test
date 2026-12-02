// Проверка на английския превод: кои текстове на кирилица в js/ нямат превод в js/lang_en.js.
// Пускане: node tools/check_lang.js   (новите текстове се добавят в js/lang_en.js: "български": "English")
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'js');
const ctx = { window: { H: {} } }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dir, 'lang_en.js'), 'utf8'), ctx);
const EN = ctx.window.H.EN, cyr = /[Ѐ-ӿ]/;
const skip = new Set(['lang.js', 'lang_en.js', 'overrides.js']);
let missing = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js') && !skip.has(x))) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  let i = 0;
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1, s = '';
      while (j < src.length && src[j] !== c) { if (src[j] === '\\') { s += src[j + 1]; j += 2; continue; } s += src[j]; j++; }
      // частите със залепени интервали са парчета от съставни текстове (превеждат се по шаблони в lang.js)
      if (cyr.test(s) && EN[s] === undefined && s.trim() === s) { console.log(f + ': ' + s); missing++; }
      i = j + 1; continue;
    }
    if (c === '/' && /[(=,:\[!&|?;]\s*$/.test(src.slice(Math.max(0, i - 3), i))) { let j = i + 1; while (j < src.length && src[j] !== '/' && src[j] !== '\n') { if (src[j] === '\\') j++; j++; } i = j + 1; continue; }
    i++;
  }
}
console.log(missing ? 'Без превод: ' + missing : 'Всички текстове имат превод.');
process.exit(missing ? 1 : 0);
