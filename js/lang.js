// Хайдути - езикът на играта: български (текстът в кода) или английски (речникът H.EN в lang_en.js).
// H.tr(текст) връща превода на целия текст; съставните текстове с числа се превеждат по шаблони.
// Зарежда се веднага след core.js.
'use strict';
(function () {
  const H = window.H;
  H.lang = 'bg';
  const CYR = /[Ѐ-ӿ]/;
  const t = (s) => H.tr(s);
  // съставни текстове: [шаблон, превод]
  const PATTERNS = [
    [/^Ниво (\S+) - зареждане\.\.\.$/, (m) => 'Level ' + m[1] + ' - loading...'],
    [/^Ниво (\S+): (.+)$/, (m) => 'Level ' + m[1] + ': ' + t(m[2])],
    [/^Ниво (\S+)$/, (m) => 'Level ' + m[1]],
    [/^Глава (\d+): (.+), ниво (\S+)$/, (m) => 'Chapter ' + m[1] + ': ' + t(m[2]) + ', level ' + m[3]],
    [/^Глава (\d+) е отключена: (.+)$/, (m) => 'Chapter ' + m[1] + ' is unlocked: ' + t(m[2])],
    [/^Глава (\d+) е в разработка - очаквай скоро$/, (m) => 'Chapter ' + m[1] + ' is in development - coming soon'],
    [/^Глава (\d+): (.+)$/, (m) => 'Chapter ' + m[1] + ': ' + t(m[2])],
    [/^Остават ти (\d+) живот(а?)\.$/, (m) => 'You have ' + m[1] + (m[1] === '1' ? ' life' : ' lives') + ' left.'],
    [/^Стигна до ниво (\S+): (.+)$/, (m) => 'You reached level ' + m[1] + ': ' + t(m[2])],
    [/^Събирай жълтици - всеки (\d+) дават бонус живот\.$/, (m) => 'Collect coins - every ' + m[1] + ' give a bonus life.'],
    [/^Събрани жълтици: (\d+)$/, (m) => 'Coins collected: ' + m[1]],
    [/^Тайни пътеки: (\d+) от (\d+)   ·   Повалени: (\d+)$/, (m) => 'Secret paths: ' + m[1] + ' of ' + m[2] + '   ·   Defeated: ' + m[3]],
    [/^Следва: (\S+)  (.+)$/, (m) => 'Next: ' + m[1] + '  ' + t(m[2])],
    [/^Жълтици (\d+)   ·   Тайни пътеки (\d+)\/(\d+)   ·   Повалени (\d+)$/, (m) => 'Coins ' + m[1] + '   ·   Secret paths ' + m[2] + '/' + m[3] + '   ·   Defeated ' + m[4]],
    [/^(Финален бос|Минибос|Бос): (.+?)(   ·   (.+))?$/, (m) => ({ 'Финален бос': 'Final boss', 'Минибос': 'Mini-boss', 'Бос': 'Boss' })[m[1]] + ': ' + t(m[2]) + (m[4] ? '   ·   ' + t(m[4]) : '')],
    [/^Най-много жълтици (\d+), тайни пътеки (\d+)\/(\d+)$/, (m) => 'Best: ' + m[1] + ' coins, secret paths ' + m[2] + '/' + m[3]],
    [/^Чисто (.+)$/, (m) => 'All clear ' + t(m[1])],
    [/^Разбойници (\d+)\/(\d+)! Резето зад чешмата се вдигна$/, (m) => 'Bandits ' + m[1] + '/' + m[2] + '! The latch behind the fountain is up'],
    [/^Резето не поддава\. Още разбойници: (.+)$/, (m) => 'The latch will not budge. Bandits left: ' + m[1].split(', ').map((p) => p.replace(/^(.+) \((\d+)\)$/, (a, s, n) => t(s) + ' (' + n + ')')).join(', ')],
    [/^Разбойници · (\d+)\/(\d+)$/, (m) => 'Bandits · ' + m[1] + '/' + m[2]],
    [/^Туториял (\d+)\/(\d+)$/, (m) => 'Tutorial ' + m[1] + '/' + m[2]],
    [/^(\d+) жълтици - бонус живот! Животи: (\d+)$/, (m) => m[1] + ' coins - bonus life! Lives: ' + m[2]],
    [/^Тайна пътека: (.+)!$/, (m) => 'Secret path: ' + t(m[1]) + '!'],
    [/^Освободен: (.+)$/, (m) => 'Freed: ' + t(m[1])],
    [/^Освободи всички от четата \((.+)\)$/, (m) => 'Free the whole band (' + m[1] + ')'],
    [/^Чета (\d+)\/(\d+)$/, (m) => 'Band ' + m[1] + '/' + m[2]],
    [/^Алфа (.+)$/, (m) => 'Alpha ' + m[1]],
    [/^(\d+\.\d+)  (.+)$/, (m) => m[1] + '  ' + t(m[2])],
    [/^(.+): $/, (m) => { const v = t(m[1]); return v !== m[1] ? v + ': ' : null; }],
    [/^(.+?) \((\d+)\)$/, (m) => (H.EN && H.EN[m[1]] ? H.EN[m[1]] + ' (' + m[2] + ')' : null)],
  ];
  H.tr = function (s) {
    if (H.lang !== 'en' || typeof s !== 'string' || !CYR.test(s)) return s;
    const d = H.EN || {}, r = d[s];
    if (r !== undefined) return r;
    for (const [re, fn] of PATTERNS) { const m = s.match(re); if (m) { const v = fn(m); if (v) return v; } }
    return s;
  };
  // подсказки на телефон (английски): клавишите стават бутоните на екрана
  H.keyTextEn = (s) => s.replace('Q is the sword, R throws a stone', 'the sword button strikes, the stones button throws')
    .replace('G - shoot', 'Rifle button - shoot')
    .replace('Q - sword strike. R - throw a stone', 'The on-screen sword strikes, the stones button throws')
    .replace(/^Q - sword strike/, 'Sword button - strike')
    .replace('← → or A / D', '◀ ▶').replace(/↓ \+ Space/g, '▼ + ▲').replace(/Space/g, '▲').replace('a short press', 'a short tap').replace('Short press', 'Short tap')
    .replace(/\(F\)/g, '(♪)').replace(/ with F\b/g, ' with the ♪ button').replace(/^F - /, '♪ - ').replace(/press E/g, 'tap E').replace(/Press E/g, 'Tap E').replace('(E)', '(the E button)');
  H.setLang = function (l) { H.lang = l === 'en' ? 'en' : 'bg'; if (H.settings) H.settings.lang = H.lang; if (typeof document !== 'undefined') { document.documentElement.lang = H.lang; const r = document.getElementById('rotate'); if (r) r.innerHTML = '<span>⟳</span>' + (H.lang === 'en' ? 'Turn your phone sideways to play.' : 'Завърти телефона хоризонтално, за да играеш.'); } };
})();
