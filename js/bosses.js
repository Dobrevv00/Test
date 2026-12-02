// Хайдути - босовете в края на нивата: обща основа, шестимата босове, снарядите им и ходът на битката
'use strict';
(function () {
  const H = window.H, T = 16, PW = 12, PH = 38;
  const sfx = (n, o) => H.sfx && H.sfx(n, o);
  const R = Math.round;

  // ================= ОПИСАНИЯ =================
  // phases: при колко сърца започват втората и третата фаза; summons: подкрепления (x е отстъп от левия край на арената)
  H.BOSSES = {
    pehlivan: {
      name: 'Пехливан Халил', spr: 'pehlivan', hp: 12, phases: [8, 4], w: 22, h: 46, after: 'finish',
      intro: [
        { who: 'pehlivan', text: 'Ей, хайдутино! Аз съм Пехливан Халил. Никой досега не ме е тръшвал на хармана!' },
        { who: 'stoyan', text: 'Пусни ме да мина, Халиле. Бързам за прохода.' },
        { who: 'pehlivan', text: 'Ще минеш, ако ме надвиеш! Ела, ще те вдигна над главата си като чувал с жито!' },
      ],
      tip: 'Пехливанът се хвърля да те хване - отскочи и удряй, докато се задъхва',
      roar: ['Сега ще видиш истинска борба!', 'Стига игри! Момче, помагай!'],
      outro: [
        { who: 'pehlivan', text: 'Ох... Яка ти е ръката, хайдутино. Пехливан Халил е тръшнат.' },
        { who: 'stoyan', text: 'Стани и си върви у дома, Халиле. И остави селото на мира.' },
      ],
      summons: { 3: [{ kind: 'bashi', x: 1 }] },
    },
    mustafa: {
      name: 'Кара Мустафа', spr: 'mustafa', hp: 14, phases: [9, 4], w: 18, h: 46, after: 'finish',
      intro: [
        { who: 'mustafa', text: 'Хайдутино! Аз съм Кара Мустафа. Чух, че си намерил шишането на дядо си.' },
        { who: 'stoyan', text: 'Намерих го. И пазя по един куршум за всеки разбойник в тая гора.' },
        { who: 'mustafa', text: 'Ха! Моите пушки са три, а барутът ми е цял чувал. Да видим кой стреля по-бързо!' },
      ],
      tip: 'Скачай над куршумите и се крий зад скалата. Удряй Мустафа, докато пълни пушката',
      roar: ['Момчета, при мен! Пушките напред!', 'Сега ще видиш как стреля Кара Мустафа!'],
      outro: [
        { who: 'mustafa', text: 'Стига, стига! Свърши ми барутът... и късметът.' },
        { who: 'stoyan', text: 'Хвърли пушките и се махай от гората, Мустафа. Тук вече е хайдушко.' },
      ],
      summons: { 2: [{ kind: 'bashi', x: 1, gun: 2 }], 3: [{ kind: 'bashi', x: 6 }] },
    },
    giant: {
      name: 'Балабан', spr: 'giant', hp: 16, phases: [11, 5], w: 34, h: 88, scale: 2, kb: 0, after: 'escape',
      intro: [
        { who: 'sultan', text: 'Балабане! Излез, че тоя хайдутин ми разтуря крепостта!' },
        { who: 'giant', text: 'Балабан излезе. Балабан ще го смачка. И ще хвърля скали!' },
        { who: 'stoyan', text: 'Голям си, Балабане. Ама скалата пада тежко, когато се изплъзне от ръцете.' },
      ],
      tip: 'Хвърли камък, докато Балабан вдига скалата - ще я изпусне на главата си',
      roar: ['Балабан се ядоса! Скали отгоре!', 'Балабан ще събори цялата крепост!'],
      outro: [
        { who: 'giant', text: 'Ох... главата на Балабан... Балабан ще поспи малко...' },
        { who: 'sultan', text: 'Безделници! Всички сте безделници! Пазете портата!' },
      ],
      summons: {},
    },
    gunner: {
      name: 'Топчията Ибрахим', spr: 'gunner', hp: 14, phases: [9, 4], w: 18, h: 46, after: 'finish', ledge: true,
      intro: [
        { who: 'gunner', text: 'Стой! Тук пази Топчията Ибрахим. Моето оръдие е събаряло крепостни стени!' },
        { who: 'stoyan', text: 'А аз минавам през стени, топчийо. Махни се от пътя.' },
        { who: 'gunner', text: 'Тогава гледай небето, хайдутино - отгоре идва гюлето!' },
      ],
      tip: 'Бягай от червения знак - там пада гюлето. Качи се горе и удряй топчията, докато пълни оръдието',
      roar: ['Картеч! Ще те пометя с картеч!', 'Кумбарите! Дайте ми кумбарите!'],
      outro: [
        { who: 'gunner', text: 'Аман... ушите ми бучат. Минавай, хайдутино, оръдието ми изстина.' },
        { who: 'stoyan', text: 'Оставям ти го - да пазиш селата от вълците, а не от нас.' },
      ],
      summons: { 2: [{ kind: 'bashi', x: 1, gun: 2 }], 3: [{ kind: 'guard', x: 3 }] },
    },
    aga: {
      name: 'Еничарският ага', spr: 'aga', hp: 15, phases: [10, 5], w: 18, h: 48, after: 'finish',
      intro: [
        { who: 'aga', text: 'Хайдутино! Пред теб е агата на еничарите. Никой не е минавал през моя щит.' },
        { who: 'stoyan', text: 'Щитът ти е здрав, аго. А ушите?' },
        { who: 'aga', text: 'Какво общо имат ушите? Стига приказки - ела при копието ми!' },
      ],
      tip: 'Щитът спира всичко отпред. Удари камбаната с E или го удряй в гръб',
      roar: ['Еничари! При агата!', 'Стига! Ще те пронижа, хайдутино!'],
      outro: [
        { who: 'aga', text: 'Щитът ми падна... Ти не си обикновен хайдутин, Стояне.' },
        { who: 'stoyan', text: 'Кажи на султана, че идваме. Цялата чета.' },
      ],
      summons: { 2: [{ kind: 'guard', x: 1 }], 3: [{ kind: 'bashi', x: 2, gun: 2 }] },
    },
    sultan: {
      name: 'Султанът', spr: 'sultan', hp: 18, phases: [12, 6], w: 22, h: 50, after: 'victory',
      intro: [
        { who: 'sultan', text: 'Хайдутино! Мислеше, че ще се скриеш от мен в планината?' },
        { who: 'stoyan', text: 'Не се крия, султане. Дойдох да те изпратя обратно.' },
        { who: 'sultan', text: 'Тогава ела! Ятаганът ми ще реши кой е господар на Балкана!' },
      ],
      tip: 'Удряй султана, когато е замаян - след засилване към стената',
      roar: ['Стража! Башибозуци, при мен!', 'Стига игра! Всички срещу него!'],
      outro: [
        { who: 'sultan', text: 'Стига! Пощада, хайдутино... ятаганът ми е в праха.' },
        { who: 'stoyan', text: 'Върви си, султане. И кажи в Цариград, че Балканът има стопани.' },
        { who: 'sultan', text: 'Тръгвам... и няма да стъпя повече в тези планини.' },
      ],
      summons: { 2: [{ kind: 'bashi', x: 1, gun: 2 }], 3: [{ kind: 'guard', x: 37 }] },
    },
  };

  // ================= МИНИБОСОВЕ =================
  // Всеки пази порта в средата на нивото. Ползват похватите на големите босове (cls), но с по-малко сърца.
  const MINI = (cls, spr, name, hp, intro, tip, roar, outro, extra) => Object.assign({
    cls, spr, name, hp, phases: [Math.ceil(hp / 2), 0], w: 18, h: 46, after: 'open', mini: true,
    intro: [{ who: spr, name, text: intro[0] }, { who: 'stoyan', text: intro[1] }], tip, roar: [roar], outro: [{ who: spr, name, text: outro }], summons: {},
  }, extra || {});
  const GI = { w: 26, h: 66, scale: 1.5, kb: 0 };
  Object.assign(H.BOSSES, {
    birnik: MINI('pehlivan', 'birnik', 'Бирникът Хасан', 6, ['Ей, ти! Данъкът за чешмата не е платен. Плащай с жълтици или с кокали!', 'Водата е на селото, Хасане. Махни се от пътя.'], 'Хасан се хвърля към теб - отскочи встрани и удряй, докато се задъхва', 'Сега ще ти взема и калпака!', 'Добре де, добре... чешмата е ваша.'),
    padar: MINI('mustafa', 'padar', 'Пъдарят Рамадан', 6, ['Кой тропа по керемидите?! Пъдарят Рамадан никого не пуска по покривите!', 'Само минавам, пъдарю. Покривите са по-тихи от улицата.'], 'Скачай над куршумите и го удряй, докато пълни пищова', 'Барут! Още барут!', 'Ох... слизам аз от тия покриви.'),
    subasha: MINI('sultan', 'subasha', 'Субашията Дурхан', 7, ['Пазарът е затворен, хайдутино! Субашията пази реда тук по здрач.', 'Твоят ред е робство, Дурхане. Отмести се.'], 'Отскочи, когато се засилва - щом се блъсне в стената, е замаян', 'Стража! Към пазара!', 'Ятаганът ми... падна в калта.', { w: 22, h: 50 }),
    selim: MINI('giant', 'selim', 'Дебелият Селим', 7, ['Селим пази воденицата. Селим мята воденични камъни!', 'Тогава ще ти върна някой, Селиме.'], 'Хвърли камък, докато Селим вдига скалата - ще я изпусне на главата си', 'Селим се ядоса!', 'Селим... ще поседне малко.', GI),
    avdzhi: MINI('mustafa', 'avdzhi', 'Ловецът Абдула', 7, ['Чух те отдалеч, хайдутино. Ловецът Абдула не изпуска плячка.', 'Днес плячката отвръща, Абдула.'], 'Скачай над куршумите. Удряй Абдула, докато пълни пушката', 'Ще те подгоня като сърна!', 'Стига... гората е твоя, хайдутино.'),
    komurdzhi: MINI('giant', 'komurdzhi', 'Въглищарят Кара Хасан', 7, ['Кой гази в моите огнища?! Кара Хасан ще те зарови в пепелта!', 'Пепелта ще остане за теб, Хасане.'], 'Хвърли камък, докато вдига скалата, и бягай от падащите камъни', 'Ще стане горещо!', 'Пепел... само пепел ми остана.', GI),
    hamza: MINI('aga', 'hamza', 'Пещерният пазач Хамза', 7, ['Ехото те издаде, хайдутино. Хамза пази пещерата с щит и копие.', 'А аз ще мина откъм гърба ти, Хамзо.'], 'Щитът спира всичко отпред - удряй в гръб или докато вади копието', 'Не минаваш!', 'Щитът ми... тежи като скала.'),
    kumbaradzhi: MINI('gunner', 'kumbaradzhi', 'Кумбараджията Рамадан', 7, ['От скалата виждам всичко, хайдутино. И всичко стига кумбарата ми!', 'Значи ще дойда горе при теб.'], 'Бягай от червения знак и се качи на скалата, докато пълни топчето', 'Кумбарите!', 'Аман... фитилът ми свърши.', { ledge: true }),
    murad: MINI('pehlivan', 'murad', 'Бродарят Мурад', 8, ['Бродът е мой! Който мине през белите камъни, плаща на Мурад.', 'Аз плащам с удари, Мураде.'], 'Мурад се хвърля да те хване - отскочи и удряй, докато се задъхва', 'Във водата ще те хвърля!', 'Мокър съм до кости... мини.'),
    bekir: MINI('mustafa', 'bekir', 'Сейменът Бекир', 8, ['Салът е на сеймените! Слизай, или ще те свалим с куршум.', 'Опитай, Бекире.'], 'Скачай над куршумите. Удряй Бекир, докато пълни пушката', 'Момчета, огън!', 'Свършиха ми куршумите... и смелостта.'),
    shakir: MINI('sultan', 'shakir', 'Деребеят Шакир', 8, ['Зад водопада никой не идва жив, хайдутино. Деребеят Шакир е господар тук.', 'Господарите се сменят, Шакире.'], 'Отскочи от засилването - след удара в стената е замаян', 'Кинжалите!', 'Водопадът ще ме отнесе...', { w: 22, h: 50 }),
    ibish: MINI('giant', 'ibish', 'Ханджията Ибиш', 8, ['Хайдутин в моя хан?! Ибиш ще те изхвърли заедно с бъчвите!', 'Бъчвите летят и назад, Ибише.'], 'Хвърли камък, докато вдига скалата, и пази главата си', 'Ибиш ще разруши хана!', 'Ключът... ключът е горе. Само ме остави.', GI),
    osman: MINI('aga', 'osman', 'Дервент-агата Осман', 8, ['Проходът е затворен, хайдутино. Дервент-агата пази боровете.', 'Боровете са наши, Османе.'], 'Удряй в гръб или докато вади заседналото копие', 'Копията!', 'Студено ми е... мини.'),
    yumer: MINI('mustafa', 'yumer', 'Снежният стрелец Юмер', 8, ['Вятърът носи куршумите ми чак до теб, хайдутино!', 'А мен ме носи до теб, Юмере.'], 'Скачай над куршумите и удряй Юмер, докато пълни', 'Огън по ръба!', 'Пръстите ми замръзнаха...'),
    yahya: MINI('pehlivan', 'yahya', 'Мостовият пазач Яхя', 9, ['Яхя пази мостовете. Ще те хвърля в пропастта като торба!', 'Пропастта е дълбока, Яхя. Внимавай ти.'], 'Яхя се хвърля да те хване - отскочи и удряй, докато се задъхва', 'Сега ще полетиш!', 'Пропастта... не, не, мини.'),
    beyzat: MINI('gunner', 'beyzat', 'Кулият топчия Бейзат', 9, ['От кулата стрелям по всеки, който се качи по пътеката!', 'Тогава ще се кача при топа ти, Бейзате.'], 'Бягай от знака и удряй Бейзат, докато пълни топчето', 'Картеч!', 'Топът ми изстина... и аз с него.', { ledge: true }),
    zekir: MINI('sultan', 'zekir', 'Портарят Зекир', 9, ['Долната порта е под моя ятаган, хайдутино.', 'А аз съм дошъл за ключовете ти, Зекире.'], 'Отскочи от засилването - след удара в стената е замаян', 'Стража! При портата!', 'Ключовете... вземи ги.', { w: 22, h: 50 }),
    arslan: MINI('giant', 'arslan', 'Тъмничарят Арслан', 9, ['Арслан пази килиите. Никой не излиза оттук!', 'Днес излизат всички, Арслане.'], 'Хвърли камък, докато вдига скалата', 'Арслан ще срути тъмницата!', 'Арслан... не може да стане.', GI),
    ismail: MINI('aga', 'ismail', 'Камбанарят Исмаил', 9, ['Камбаната е моя, хайдутино! И щитът ми е от бронз като нея.', 'Тогава нека камбаната те оглуши, Исмаиле.'], 'Удари камбаната (E) - оглушава го. После го удряй', 'Не ме доближавай!', 'Ушите ми... звънят...'),
    tyufekchi: MINI('mustafa', 'tyufekchi', 'Тюфекчи-баши Халил', 9, ['Горната стена е пълна с моите пушки, хайдутино!', 'А моето шишане е едно, Халиле. Стига ми.'], 'Скачай над куршумите. Удряй, докато пълни', 'Всички пушки срещу него!', 'Стига... свалям пушката.'),
  });
  // 1.1 - Бранко Пепелта, предводителят на разбойниците в селото (представя се с кратка сцена, без разговор)
  H.BOSSES.branko = {
    cls: 'branko', spr: 'branko', name: 'Бранко Пепелта', title: 'предводителят на разбойниците', hp: 10, phases: [5, 0], w: 22, h: 50, after: 'liberate',
    line: 'Търсиш другарите си, Стояне? Попитай пепелта.',
    tip: 'Вдигне ли сабята - отстъпи. Сниши ли се - скачай. Удряй след атаката',
    intro: [], roar: ['Стига игри! Сега ще видиш пепел!'], outro: [], summons: {},
  };
  // 3.5 - Балабан на Каменния мост; 5.5 - султанът пред последния лост
  Object.assign(H.BOSSES.giant, {
    after: 'finish',
    intro: [
      { who: 'giant', text: 'Балабан пази Каменния мост. Никой не минава по моста на Балабан!' },
      { who: 'stoyan', text: 'Ще мина, Балабане. Отвъд моста ме чака четата.' },
      { who: 'giant', text: 'Тогава Балабан ще хвърля скали. Големи скали!' },
    ],
    outro: [
      { who: 'giant', text: 'Ох... главата на Балабан... Балабан ще поспи под моста...' },
      { who: 'stoyan', text: 'Спи, Балабане. Мостът вече е свободен.' },
    ],
  });
  H.BOSSES.sultan.after = 'lever';
  H.BOSSES.sultan.intro = [
    { who: 'sultan', text: 'Хайдутино! Стигна чак до моя двор?' },
    { who: 'stoyan', text: 'Четата е свободна, султане. Остава само портата.' },
    { who: 'sultan', text: 'Последният лост е зад гърба ми. До него ще минеш само през ятагана ми!' },
  ];
  H.BOSSES.sultan.outro = [
    { who: 'sultan', text: 'Стига! Пощада, хайдутино... ятаганът ми е в праха.' },
    { who: 'stoyan', text: 'Върви си, султане. И кажи в Цариград, че Балканът има стопани.' },
    { who: 'rada', text: 'Стояне! Последният лост - дърпай, ние сме готови!' },
  ];

  // ================= ОБЩА ОСНОВА =================
  const VOICE = { giant: 92, pehlivan: 112, sultan: 122, aga: 126, mustafa: 128, gunner: 132 };
  class Boss {
    constructor(e, G, def) {
      this.def = def; this.kind = e.kind || 'sultan'; this.scale = def.scale || 1;
      this.w = def.w; this.h = def.h;
      this.x = e.x * T + 8 - this.w / 2; this.y = e.y * T - this.h;
      this.home = this.x; this.homeY = this.y; this.vx = 0; this.vy = 0; this.ground = true;
      this.dir = -1; this.maxHp = def.hp; this.hp = def.hp; this.phase = 1;
      this.state = 'wait'; this.st = 0; this.ft = 0; this.walkT = 0; this.moving = false;
      this.flash = 0; this.blockN = 0; this.atkHit = false; this.cool = 60; this.seq = 0; this.kb = 0;
      this.down = false; this.dead = false; this.icon = null; this.extra = 0;
    }
    get cx() { return this.x + this.w / 2; }
    get foot() { return this.y + this.h; }
    setState(s) { this.state = s; this.st = 0; this.atkHit = false; }
    toIdle(c) { this.setState('idle'); this.cool = c === undefined ? this.coolFor() : c; this.icon = null; }
    coolFor() { return 50; }
    isOpen() { return false; }
    guard() { return false; }
    phaseFor(hp) { const p = this.def.phases; return hp > p[0] ? 1 : hp > p[1] ? 2 : 3; }
    phaseHp(ph) { return ph === 1 ? this.maxHp : this.def.phases[ph - 2]; }
    fighting() { return this.state !== 'wait' && this.state !== 'roar' && this.state !== 'enter' && this.state !== 'defeated'; }
    // ход встрани: стени и краищата на арената спират
    push(G, dx) {
      const d = H.sign(dx), nx = this.x + dx, lead = d > 0 ? nx + this.w : nx;
      if (H.wallAhead(G.lv, lead, this.y + 2, this.foot - 3)) return false;
      if (this.def.ledge && this.ground && !H.groundAhead(G.lv, d > 0 ? nx + this.w - 2 : nx + 2, this.foot, d)) return false;
      const A = G.lv.bossArena, a = A.x0 * T + 1, b = (A.x1 + 1) * T - this.w - 1;
      if (nx < a || nx > b) { this.x = H.clamp(nx, a, b); return false; }
      this.x = nx; return true;
    }
    floorAt(G, y) {
      const ty = Math.floor(y / T);
      for (let x = this.x + 3; x < this.x + this.w - 2; x += 4) if (H.tileAt(G.lv, Math.floor(x / T), ty) === 1) return ty;
      return H.tileAt(G.lv, Math.floor((this.x + this.w - 3) / T), ty) === 1 ? ty : -1;
    }
    // тежест: скокове и падане от ръбове (босовете стъпват само на плътна земя)
    physics(G) {
      if (this.ground && this.vy >= 0 && this.floorAt(G, this.foot + 0.5) >= 0) { this.vy = 0; return; }
      this.ground = false;
      this.vy = Math.min(this.vy + (this.grav || 0.35), 9);
      if (this.vx) this.push(G, this.vx);
      const ny = this.y + this.vy;
      if (this.vy > 0) {
        const ty = this.floorAt(G, ny + this.h);
        if (ty >= 0 && this.foot <= ty * T + 1) {
          this.y = ty * T - this.h; this.vy = 0; this.vx = 0; this.ground = true;
          if (this.onLand) this.onLand(G);
          return;
        }
      }
      this.y = ny;
      if (this.y > G.lv.ph) { this.y = this.homeY; this.x = this.home; this.vy = 0; this.ground = true; }
    }
    jump(vy, vx) { this.vy = vy; this.vx = vx; this.ground = false; }
    // Стоян не може да излезе от арената, докато трае боят
    keepIn(G, p) {
      const A = G.lv.bossArena, a = A.x0 * T, b = (A.x1 + 1) * T - PW;
      if (p.b.x < a) { p.b.x = a; if (p.b.vx < 0) p.b.vx = 0; } else if (p.b.x > b) { p.b.x = b; if (p.b.vx > 0) p.b.vx = 0; }
    }
    update(G) {
      this.ft++; this.st++;
      if (this.flash > 0) this.flash--;
      if (this.kb) { if (!this.push(G, this.kb)) this.kb = 0; this.kb *= 0.8; if (Math.abs(this.kb) < 0.2) this.kb = 0; }
      this.physics(G);
      this.moving = false;
      const p = G.player;
      if (G.bossFight && !G.bossFight.done) this.keepIn(G, p);
      switch (this.state) {
        case 'wait': this.dir = H.sign(p.cx - this.cx) || this.dir; return;
        case 'enter': return;
        case 'roar': if (this.st === 40) G.summon(this.phase, true); if (this.st > 80) this.toIdle(40); return;
        case 'defeated': return;
      }
      this.think(G, p, p.cx - this.cx);
    }
    damage(G, n, fromX, src) {
      if (this.down || !this.fighting()) return 'block';
      if (this.guard(G, n, fromX, src)) return 'block';
      const away = this.cx < fromX ? -1 : 1, ex = this.extra; this.extra = 0;
      this.hp = Math.max(0, this.hp - n - ex); this.flash = 12; G.shake = Math.max(G.shake, 4);
      sfx('bossHit'); G.stars(this.cx, this.y + 14 * this.scale, 6);
      // сабя и куршум: босът извиква и от него хвърчи кръв (гласът е по-нисък при по-едрите)
      if (src === 'blade' || src === 'bullet') {
        G.bleed(this.cx + away * 2, this.y + 14 * this.scale, away, src === 'bullet' ? 22 : 15);
        sfx('cry', { p: (VOICE[this.def.cls || this.kind] || 125) * (this.scale > 1 ? 0.85 : 1), long: this.hp <= 0 });
      }
      const kb = this.def.kb === undefined ? 1.2 : this.def.kb;
      if (!this.isOpen() && this.ground && kb) this.kb = away * kb;
      if (this.hp <= 0) { this.defeat(G); return; }
      if (this.hit) this.hit(G, n, fromX, src);
      const np = this.phaseFor(this.hp);
      if (np > this.phase) {
        this.phase = np; this.icon = null; this.vx = 0; this.setState('roar');
        G.say(this, this.def.roar[np - 2], 130); sfx('roar');
      } else if (this.state === 'idle' && this.cool > 22) this.cool = 22;
    }
    blockHit(G, fromX, line) {
      sfx('block'); G.sparkle(this.cx + (fromX < this.cx ? -1 : 1) * (this.w / 2 + 2), this.y + 18 * this.scale, 6, '#f2e8c8');
      if (line && (this.blockSay = (this.blockSay || 0) + 1) % 2 === 1) G.say(this, line, 50);
      return true;
    }
    defeat(G) {
      this.down = true; this.vx = 0; this.kb = 0; this.setState('defeated'); this.icon = null;
      sfx('enemyDown'); G.shake = 10;
      G.bossDefeated();
    }
    reset(G) {
      if (this.state === 'enter' || this.down) return;
      this.hp = this.phaseHp(this.phase);
      this.x = this.home; this.y = this.homeY; this.vx = 0; this.vy = 0; this.ground = true; this.kb = 0; this.flash = 0;
      this.toIdle(90);
      if (this.onReset) this.onReset(G);
      G.summon(this.phase, false);
    }
    // удар по Стоян в правоъгълник; kx, ky = отхвърляне
    strike(G, x0, x1, y0, y1, what, kx, ky) {
      const p = G.player;
      if (this.atkHit || p.dead || p.inv > 0) return false;
      if (p.b.x + PW > x0 && p.b.x < x1 && p.b.y + PH > y0 && p.b.y < y1) {
        this.atkHit = true; G.hurtPlayer(this.cx, what);
        if (kx !== undefined && !p.dead) { p.b.vx = kx; p.b.vy = ky; }
        return true;
      }
      return false;
    }
    front(reach, back) { return this.dir > 0 ? [this.cx - (back || 0), this.cx + reach] : [this.cx - reach, this.cx + (back || 0)]; }
    walkTo(G, tx, sp) {
      const d = H.sign(tx - this.cx);
      if (!d || Math.abs(tx - this.cx) < sp) return false;
      this.dir = d; this.moving = this.push(G, d * sp); if (this.moving) this.walkT += sp;
      return this.moving;
    }
    // ръката в кадъра (x, y на екрана)
    handAt(anim, fi, cam) {
      const fo = H.frameObj(H.S[this.def.spr], anim, fi), h = fo.hand || { x: 37, y: 31 }, s = this.scale;
      const ox = this.cx - (this.dir > 0 ? 23 : 24) * s, oy = this.foot - 60 * s;
      return { x: this.dir > 0 ? ox + h.x * s : ox + (47 - h.x) * s, y: oy + h.y * s };
    }
    draw(ctx, cam, G) {
      if (this.drawStatic) this.drawStatic(ctx, cam, G);
      if (this.flash > 0 && this.flash % 4 < 2) return;
      const [anim, fi] = this.pose(G), s = this.scale;
      const fo = H.frameObj(H.S[this.def.spr], anim, fi);
      const shake = this.shaking && this.st % 4 < 2 ? 1 : 0;
      const ox = R(this.cx - (this.dir > 0 ? 23 : 24) * s - cam.x) + shake, oy = R(this.foot - 60 * s - cam.y);
      if (this.drawBack) this.drawBack(ctx, ox, oy, cam, G, anim);
      const img = this.dir > 0 ? fo.r : fo.l;
      if (s === 1) ctx.drawImage(img, ox, oy); else ctx.drawImage(img, ox, oy, 48 * s, 64 * s);
      if (fo.hand && this.drawHand) this.drawHand(ctx, this.dir > 0 ? ox + fo.hand.x * s : ox + (47 - fo.hand.x) * s, oy + fo.hand.y * s, fo.hand.mode, G);
      if (this.drawFront) this.drawFront(ctx, ox, oy, cam, G, anim);
      if (this.state === 'dazed' || this.state === 'deaf') for (let i = 0; i < 3; i++) { const a = this.st * 0.15 + (i * Math.PI * 2) / 3, st = H.ICON.star; ctx.drawImage(st.c, R(this.cx - cam.x + Math.cos(a) * 10 * s - 2), R(this.y - 10 - cam.y + Math.sin(a) * 3)); }
      if (this.icon && G.frame % 20 < 14) { const ic = H.ICON.emark; ctx.drawImage(ic.c, R(this.cx - ic.w / 2 - cam.x), R(this.y - 26 - cam.y)); }
    }
  }

  // ================= СУЛТАНЪТ (ниво 6) =================
  // Фаза 1: удар с ятаган и засилване. Фаза 2: + кинжали и башибозук с пушка. Фаза 3: по-бърз, + ударна вълна и страж.
  class Sultan extends Boss {
    speed() { return [0, 0.8, 1.0, 1.3][this.phase]; }
    coolFor() { return [0, 70, 55, 38][this.phase]; }
    slashWind() { return this.phase === 3 ? 18 : 24; }
    isOpen() { const s = this.state; return s === 'dazed' || s === 'slamRec' || s === 'slash' || s === 'throw'; }
    guard(G, n, fromX, src) {
      if (this.state === 'charge') { sfx('block'); G.sparkle(this.cx, this.y + 20, 5, '#f2e8c8'); return true; }
      if (src === 'blade' && !this.isOpen() && ++this.blockN % 2 === 0) {
        sfx('block'); G.sparkle(this.cx - this.dir * 2, this.y + 18, 6, '#f2e8c8'); G.say(this, 'Ха! Слабо!', 50);
        return true;
      }
      return false;
    }
    choose(G, adx, pdy) {
      const p = G.player;
      if (adx < 60 && Math.abs(pdy) < 40) { this.setState('slash'); return; }
      const seqs = { 1: ['charge', 'walk', 'charge', 'walk'], 2: ['throw', 'charge', 'throw', 'walk'], 3: ['slam', 'charge', 'throw', 'slam', 'charge'] };
      const list = seqs[this.phase], a = list[this.seq++ % list.length];
      this.dir = H.sign(p.cx - this.cx) || this.dir;
      if (a === 'walk') { this.cool = 40; return; }
      if (a === 'charge') { if (adx < 56) this.setState('slash'); else { this.setState('chargePrep'); this.icon = '!'; } return; }
      if (a === 'throw') { this.setState('throw'); return; }
      if (a === 'slam') { this.setState('slamPrep'); this.icon = '!'; }
    }
    think(G, p, pdx) {
      const adx = Math.abs(pdx), pdy = p.cy - (this.y + this.h / 2);
      switch (this.state) {
        case 'idle':
          this.dir = H.sign(pdx) || this.dir;
          if (this.cool > 0) this.cool--;
          if (adx > 64 && !p.dead) { this.moving = this.push(G, this.dir * this.speed()); if (this.moving) this.walkT += this.speed(); }
          if (this.cool <= 0 && !p.dead) this.choose(G, adx, pdy);
          break;
        case 'slash': {
          const W = this.slashWind();
          if (this.st === W) sfx('slash');
          if (this.st >= W && this.st <= W + 6) { const [a, b] = this.front(60); this.strike(G, a, b, this.y + 2, this.y + 46, 'султана'); }
          if (this.st > W + 30) this.toIdle();
          break;
        }
        case 'chargePrep':
          if (this.st === 1) { sfx('roar'); G.say(this, 'Ааа!', 50); }
          if (this.st % 6 === 0) G.dust(this.cx - this.dir * 8, this.foot, 3);
          if (this.st > (this.phase === 3 ? 30 : 42)) { this.setState('charge'); this.icon = null; }
          break;
        case 'charge': {
          const sp = this.phase === 3 ? 5.2 : 4.6;
          if (!this.push(G, this.dir * sp)) {
            // удари се в стената - замаян е
            G.shake = 12; sfx('crash'); G.stars(this.cx + this.dir * 10, this.y + 12, 10);
            this.setState('dazed'); G.say(this, 'Ох... главата ми...', 90);
            break;
          }
          this.moving = true; this.walkT += sp;
          if (this.st % 4 === 0) G.dust(this.cx - this.dir * 6, this.foot, 2);
          this.strike(G, this.x + 2, this.x + this.w - 2, this.y + 8, this.foot, 'султана', this.dir * 5, -4.5);
          break;
        }
        case 'dazed': if (this.st > (this.phase === 3 ? 100 : 130)) this.toIdle(30); break;
        case 'throw':
          if (this.st === 24) { this.dir = H.sign(pdx) || this.dir; G.throwDaggers(this); sfx('throw'); }
          if (this.st > 54) this.toIdle();
          break;
        case 'slamPrep':
          if (this.st > 32) {
            G.shake = 10; sfx('quake'); this.icon = null;
            G.waves.push({ x: this.cx - 14, y: this.foot, dir: -1, life: 220 }, { x: this.cx + 14, y: this.foot, dir: 1, life: 220 });
            this.setState('slamRec');
          }
          break;
        case 'slamRec': if (this.st > 44) this.toIdle(); break;
      }
    }
    pose() {
      const s = this.state;
      this.shaking = s === 'chargePrep' || s === 'slamPrep';
      if (s === 'idle') return this.moving ? ['walk', Math.floor(this.walkT / 7)] : ['guard', Math.floor(this.ft / 14)];
      if (s === 'slash') return ['slash', this.st < this.slashWind() ? 0 : 1];
      if (s === 'chargePrep' || s === 'slamPrep' || s === 'roar') return ['roarK', Math.floor(this.ft / 14)];
      if (s === 'charge') return ['charge', Math.floor(this.walkT / 10)];
      if (s === 'dazed') return ['dazed', Math.floor(this.ft / 14)];
      if (s === 'throw') return ['throw', this.st < 24 ? 0 : 1];
      if (s === 'defeated') return ['kneel', 0];
      return ['guard', Math.floor(this.ft / 14)];
    }
    drawHand(ctx, hx, hy, mode) { H.drawKilij(ctx, hx, hy, mode, this.dir); }
  }

  // ================= БРАНКО ПЕПЕЛТА (1.1) - предводителят на разбойниците =================
  // Фаза 1: широк замах отблизо (вдига сабята преди него) и бързо настъпление отдалеч (спира и се снишава преди него).
  // Фаза 2 (половин живот и по-малко): настъплението завършва с широк замах; след цялата поредица има по-дълъг прозорец.
  class Branko extends Boss {
    speed() { return this.phase >= 2 ? 0.95 : 0.75; }
    coolFor() { return this.phase >= 2 ? 44 : 56; }
    isOpen() { const s = this.state; return s === 'recover' || s === 'tired' || s === 'stun'; }
    choose(G, adx) {
      this.dir = H.sign(G.player.cx - this.cx) || this.dir;
      this.setState(adx < 60 ? 'raise' : 'crouch');
    }
    think(G, p, pdx) {
      const adx = Math.abs(pdx), ph2 = this.phase >= 2;
      switch (this.state) {
        case 'idle': {
          this.dir = H.sign(pdx) || this.dir;
          if (this.cool > 0) this.cool--;
          if (adx > 70 && !p.dead && this.ground) {
            const sp = this.speed();
            this.moving = this.push(G, this.dir * sp);
            if (this.moving) this.walkT += sp;
            // ниският зид в двора се прескача
            else if (!H.wallAhead(G.lv, this.dir > 0 ? this.x + this.w + 3 : this.x - 3, this.y + 2, this.foot - 20)) this.jump(-5.6, this.dir * 1.5);
          }
          if (this.cool <= 0 && !p.dead && this.ground) this.choose(G, adx);
          break;
        }
        case 'raise':
          // вдигнатата сабя: подготовка за широкия замах
          if (this.st === 1) sfx('swing');
          // след настъплението се обръща: същият знак (вдигната сабя), малко по-дълъг
          if (this.st >= (this.combo ? 24 : ph2 ? 24 : 26)) this.setState('swing');
          break;
        case 'swing':
          if (this.st === 1) sfx('slash');
          if (this.st <= 7) { const [a, b] = this.front(56, 10); this.strike(G, a, b, this.y + 4, this.foot, 'сабята на Бранко', this.dir * 4.5, -4); }
          if (this.st > 10) { const long = this.combo; this.combo = false; this.setState(long ? 'tired' : 'recover'); }
          break;
        case 'crouch':
          // спира и снишава стойката: идва настъпление
          if (this.st % 6 === 0) G.dust(this.cx - this.dir * 8, this.foot, 2);
          if (this.st >= (ph2 ? 26 : 32)) { this.setState('dash'); this.dashFrom = this.cx; sfx('roar'); }
          break;
        case 'dash': {
          const sp = ph2 ? 4.6 : 4.2, moved = this.push(G, this.dir * sp);
          this.moving = true; this.walkT += sp;
          if (this.st % 4 === 0) G.dust(this.cx - this.dir * 6, this.foot, 2);
          this.strike(G, this.x, this.x + this.w, this.y + 8, this.foot, 'настъплението на Бранко', this.dir * 5, -4.5);
          if (!moved) { G.shake = 8; sfx('crash'); G.stars(this.cx + this.dir * 10, this.y + 12, 8); G.say(this, 'Проклет зид!', 70); this.combo = false; this.setState('stun'); break; }
          const past = (p.cx - this.cx) * this.dir < -36, far = Math.abs(this.cx - this.dashFrom) > 250;
          if (past || far) {
            if (ph2) { this.combo = true; this.dir = H.sign(p.cx - this.cx) || this.dir; this.setState('raise'); }
            else this.setState('recover');
          }
          break;
        }
        // прозорци за ответен удар
        case 'recover': if (this.st > (ph2 ? 44 : 50)) this.toIdle(); break;
        case 'tired': if (this.st > 84) this.toIdle(); break;
        case 'stun': if (this.st > 90) this.toIdle(24); break;
      }
    }
    pose() {
      const s = this.state;
      this.shaking = s === 'crouch';
      if (s === 'enter') return this.cineWalk ? ['walk', Math.floor(this.walkT / 7)] : ['guard', Math.floor(this.ft / 14)];
      if (s === 'wait' || s === 'idle') return !this.ground ? ['charge', 0] : this.moving ? ['walk', Math.floor(this.walkT / 7)] : ['guard', Math.floor(this.ft / 14)];
      if (s === 'raise') return ['slash', 0];
      if (s === 'swing') return ['slash', 1];
      if (s === 'crouch') return ['charge', 0];
      if (s === 'dash') return ['charge', Math.floor(this.walkT / 10)];
      if (s === 'stun') return ['dazed', Math.floor(this.ft / 14)];
      if (s === 'tired' || s === 'recover') return ['guard', 0];
      if (s === 'roar') return ['roarK', Math.floor(this.ft / 14)];
      if (s === 'defeated') return ['kneel', 0];
      return ['guard', Math.floor(this.ft / 20)];
    }
    // скрит зад навеса до сцената, после излиза (прозрачност при излизането)
    draw(ctx, cam, G) {
      if (this.hidden) return;
      const a = this.alpha === undefined ? 1 : this.alpha;
      if (a < 1) ctx.globalAlpha = Math.max(0, a);
      super.draw(ctx, cam, G);
      ctx.globalAlpha = 1;
    }
    drawHand(ctx, hx, hy, mode) { H.drawKilij(ctx, hx, hy, mode, this.dir); }
  }

  // ================= ПЕХЛИВАН ХАЛИЛ (ниво 1) - бие се с ръце =================
  // Юмруци отблизо, хвърляне за хватка (ако хване Стоян, го мята зад себе си), скок с ударна вълна.
  class Pehlivan extends Boss {
    speed() { return [0, 0.9, 1.1, 1.45][this.phase]; }
    coolFor() { return [0, 60, 46, 32][this.phase]; }
    jabWind() { return this.phase === 3 ? 12 : 16; }
    isOpen() { const s = this.state; return s === 'tired' || s === 'dazed' || s === 'land' || (s === 'jab' && this.st > this.jabWind() + 5); }
    guard(G, n, fromX, src) {
      if (this.state === 'lunge' || this.state === 'grab') return this.blockHit(G, fromX);
      if (src === 'blade' && !this.isOpen() && ++this.blockN % 2 === 0) return this.blockHit(G, fromX, this.blockN % 4 ? 'Гъделичкаш ме!' : 'Ха! Още!');
      return false;
    }
    choose(G, adx, pdy) {
      if (adx < 46 && Math.abs(pdy) < 40) { this.setState('jab'); this.combo = this.phase >= 2 ? 1 : 0; return; }
      const seqs = { 1: ['lunge', 'walk', 'lunge'], 2: ['lunge', 'stomp', 'walk', 'lunge'], 3: ['stomp', 'lunge', 'stomp', 'lunge'] };
      const list = seqs[this.phase], a = list[this.seq++ % list.length];
      if (a === 'walk') { this.cool = 40; return; }
      if (a === 'lunge') { this.setState('lungePrep'); this.icon = '!'; G.say(this, 'Ела тук!', 50); return; }
      this.setState('stompPrep'); this.icon = '!';
    }
    think(G, p, pdx) {
      const adx = Math.abs(pdx), pdy = p.cy - (this.y + this.h / 2);
      switch (this.state) {
        case 'idle':
          this.dir = H.sign(pdx) || this.dir;
          if (this.cool > 0) this.cool--;
          if (adx > 40 && !p.dead) { const sp = this.speed(); this.moving = this.push(G, this.dir * sp); if (this.moving) this.walkT += sp; }
          if (this.cool <= 0 && !p.dead) this.choose(G, adx, pdy);
          break;
        case 'jab': {
          const W = this.jabWind();
          if (this.st === W) sfx('swing');
          if (this.st >= W && this.st <= W + 4) { const [a, b] = this.front(36); if (this.strike(G, a, b, this.y + 6, this.y + 34, 'юмрука на пехливана', this.dir * 4, -3.5)) sfx('punch'); }
          if (this.st > W + 24) { if (this.combo > 0 && adx < 54) { this.combo--; this.dir = H.sign(pdx) || this.dir; this.setState('jab'); } else this.toIdle(); }
          break;
        }
        case 'lungePrep':
          this.dir = H.sign(pdx) || this.dir;
          if (this.st % 6 === 0) G.dust(this.cx - this.dir * 8, this.foot, 2);
          if (this.st > [0, 38, 32, 26][this.phase]) { this.icon = null; this.setState('lunge'); sfx('swing'); }
          break;
        case 'lunge': {
          const sp = [0, 3.6, 3.9, 4.4][this.phase];
          if (!this.push(G, this.dir * sp)) {
            G.shake = 10; sfx('crash'); G.stars(this.cx + this.dir * 10, this.y + 10, 10);
            this.setState('dazed'); G.say(this, 'Ох... стената...', 80);
            break;
          }
          this.moving = true; this.walkT += sp;
          if (this.st % 4 === 0) G.dust(this.cx - this.dir * 6, this.foot, 2);
          // хваща само Стоян на земята - скокът над него спасява
          if (!p.dead && p.inv <= 0 && p.b.onGround && p.b.x + PW > this.x - 3 && p.b.x < this.x + this.w + 3 && p.b.y + PH > this.y + 6 && p.b.y < this.foot) {
            this.setState('grab'); sfx('punch'); G.say(this, 'Хванах те!', 60);
            break;
          }
          if (this.st > 46) { this.setState('tired'); G.say(this, 'Уф... пуф...', 70); }
          break;
        }
        case 'grab': {
          // Стоян е вдигнат над главата, после е мятан зад гърба
          if (this.st < 30) { p.b.x = this.cx - PW / 2; p.b.y = this.y - PH + 4; p.b.vx = 0; p.b.vy = 0; p.b.lock = 4; }
          if (this.st === 30) {
            sfx('throw'); G.shake = 6;
            p.b.x = this.cx - PW / 2 - this.dir * 8;
            G.hurtPlayer(this.cx + this.dir * 30, 'хватката на пехливана');
            if (!p.dead) { p.b.vx = -this.dir * 4.2; p.b.vy = -5; }
          }
          if (this.st > 56) { this.dir = H.sign(pdx) || this.dir; this.toIdle(30); G.say(this, 'Хоп! Във въздуха!', 70); }
          break;
        }
        case 'tired': if (this.st > [0, 96, 84, 64][this.phase]) this.toIdle(20); break;
        case 'dazed': if (this.st > 110) this.toIdle(30); break;
        case 'stompPrep':
          this.dir = H.sign(pdx) || this.dir;
          if (this.st > 26) { this.icon = null; this.jump(-6.4, H.clamp(pdx / 44, -2.4, 2.4)); this.setState('stomp'); sfx('jump'); }
          break;
        case 'land': if (this.st > 46) this.toIdle(); break;
      }
    }
    onLand(G) {
      if (this.state !== 'stomp') return;
      G.shake = 10; sfx('quake'); G.dust(this.cx, this.foot, 10);
      G.waves.push({ x: this.cx - 12, y: this.foot, dir: -1, life: 150 }, { x: this.cx + 12, y: this.foot, dir: 1, life: 150 });
      this.setState('land');
    }
    pose() {
      const s = this.state;
      this.shaking = s === 'lungePrep' || s === 'stompPrep';
      switch (s) {
        case 'idle': return this.moving ? ['walk', Math.floor(this.walkT / 5)] : ['idle', Math.floor(this.ft / 16)];
        case 'jab': return ['jab', this.st < this.jabWind() ? 0 : this.st < this.jabWind() + 12 ? 1 : 0];
        case 'lungePrep': return ['lunge', 0];
        case 'lunge': return ['lunge', 1];
        case 'grab': return ['grab', 0];
        case 'tired': return ['tired', Math.floor(this.st / 18)];
        case 'dazed': return ['dazed', Math.floor(this.st / 14)];
        case 'stompPrep': case 'land': return ['land', 0];
        case 'stomp': return ['jump', 0];
        case 'roar': return ['roar', Math.floor(this.st / 10)];
        case 'defeated': return ['kneel', 0];
      }
      return ['idle', Math.floor(this.ft / 16)];
    }
  }

  // ================= КАРА МУСТАФА (ниво 2) - пушки =================
  // Държи разстояние, стреля с пушката (прицел), с двата пищова, рита отблизо и прескача на другия край.
  // Докато пълни пушката, е беззащитен.
  class Mustafa extends Boss {
    speed() { return [0, 1.2, 1.4, 1.7][this.phase]; }
    coolFor() { return [0, 44, 36, 26][this.phase]; }
    aimTime() { return this.phase === 3 ? 30 : 42; }
    isOpen() { return this.state === 'reload' || this.state === 'hurt'; }
    hit(G) {
      // изстрел или камък по време на прицелването го събаря от мерника
      if (this.state === 'aim' || this.state === 'pistols') { this.setState('hurt'); G.say(this, 'Ах! Мерникът ми!', 60); }
    }
    choose(G, adx) {
      if (adx < 34) { this.setState('kick'); return; }
      if (adx < 72) { this.leap(G); return; }
      const list = { 1: ['aim', 'aim', 'leap'], 2: ['aim', 'pistols', 'leap', 'pistols'], 3: ['pistols', 'aim', 'pistols', 'leap', 'aim'] }[this.phase];
      const a = list[this.seq++ % list.length];
      if (a === 'aim') { this.setState('aim'); sfx('cock'); }
      else if (a === 'pistols') { this.setState('pistols'); sfx('cock'); }
      else this.leap(G);
    }
    // скок към другия край на арената (често над главата на Стоян)
    leap(G) {
      const A = G.lv.bossArena, mid = ((A.x0 + A.x1 + 1) * T) / 2;
      const target = this.cx < mid ? (A.x1 - 2) * T : (A.x0 + 4) * T;
      this.jump(-7.4, H.clamp((target - this.cx) / 46, -4.6, 4.6));
      this.dir = H.sign(this.vx) || this.dir; this.setState('leap'); sfx('jump');
    }
    onLand(G) { if (this.state === 'leap') { G.dust(this.cx, this.foot, 6); this.dir = H.sign(G.player.cx - this.cx) || this.dir; this.toIdle(22); } }
    // куршум към гърдите на Стоян, под ограничен наклон
    shoot(G, mx, my, speed) {
      const p = G.player, dx = p.cx - this.cx, dy = p.b.y + 16 - my;
      const k = H.clamp(dy / Math.max(30, Math.abs(dx)), -0.55, 0.55), vx = (this.dir * speed) / Math.sqrt(1 + k * k);
      G.eshots.push({ kind: 'bullet', bullet: true, x: this.cx + this.dir * 4, y: my, vx, vy: k * Math.abs(vx), life: 110 });
      G.muzzle(mx, my, this.dir); sfx('egunshot'); G.shake = Math.max(G.shake, 3);
      return k;
    }
    think(G, p, pdx) {
      const adx = Math.abs(pdx);
      switch (this.state) {
        case 'idle': {
          if (!this.ground) break;
          this.dir = H.sign(pdx) || this.dir;
          if (this.cool > 0) this.cool--;
          if (adx < 80 && !p.dead) {
            // отстъпва назад, за да има място за стрелба
            const sp = this.speed(), away = -H.sign(pdx) || 1;
            this.moving = this.push(G, away * sp);
            if (this.moving) { this.walkT += sp; this.runAway = away; }
            if (!this.moving && this.cool <= 18) { this.choose(G, adx); break; }
          } else if (adx > 230 && !p.dead) this.walkTo(G, p.cx, this.speed() * 0.8);
          if (this.cool <= 0 && !p.dead) this.choose(G, adx);
          break;
        }
        case 'aim': {
          this.dir = H.sign(pdx) || this.dir;
          const h = this.handAt('aim', 0);
          this.aimK = H.clamp((p.b.y + 16 - h.y) / Math.max(30, adx), -0.55, 0.55);
          if (this.st >= this.aimTime()) {
            this.shoot(G, h.x + this.dir * 17, h.y - 1, 7.6);
            this.reloadT = [0, 84, 72, 58][this.phase]; this.setState('reload'); sfx('reload');
            G.say(this, this.seq % 2 ? 'Барут... шомпол...' : 'Чакай, чакай!', 60);
          }
          break;
        }
        case 'pistols':
          this.dir = H.sign(pdx) || this.dir;
          if (this.st === 16 || this.st === 30) this.shoot(G, this.cx + this.dir * 22, this.foot - 30, 7);
          if (this.st > 44) { this.reloadT = 50; this.setState('reload'); sfx('reload'); }
          break;
        case 'reload': if (this.st > this.reloadT) this.toIdle(12); break;
        case 'hurt': if (this.st > 26) this.toIdle(16); break;
        case 'kick': {
          if (this.st === 10) sfx('swing');
          if (this.st >= 10 && this.st <= 15) { const [a, b] = this.front(32); if (this.strike(G, a, b, this.y + 16, this.foot, 'ритника на Мустафа', this.dir * 5, -4)) sfx('punch'); }
          if (this.st > 32) this.toIdle(0);
          break;
        }
      }
    }
    pose() {
      const s = this.state;
      this.shaking = false;
      switch (s) {
        case 'idle': return this.moving ? ['run', Math.floor(this.walkT / 8)] : ['idle', Math.floor(this.ft / 16)];
        case 'aim': return ['aim', 0];
        case 'pistols': return ['pistols', this.st < 16 ? 0 : this.st < 30 ? 1 : 0];
        case 'reload': return ['reload', Math.floor(this.st / 12)];
        case 'kick': return ['kick', this.st < 10 ? 0 : 1];
        case 'leap': return ['jump', 0];
        case 'hurt': return ['hurt', 0];
        case 'roar': return ['roar', Math.floor(this.st / 10)];
        case 'defeated': return ['kneel', 0];
      }
      return ['idle', Math.floor(this.ft / 16)];
    }
    drawBack(ctx, ox, oy, cam, G, anim) { if (anim !== 'aim' && anim !== 'reload' && anim !== 'kneel') H.drawRifleBack(ctx, ox, oy, this.dir); }
    drawHand(ctx, hx, hy, mode, G) {
      const d = this.dir;
      if (mode === 'rifle') {
        const k = this.aimK || 0;
        H.drawRifleLine(ctx, hx - d * 12, R(hy + 2 - k * 12), hx + d * 16, R(hy - 1 + k * 16));
        if (this.state === 'aim' && this.st > this.aimTime() - 18 && this.st % 4 < 2) { ctx.fillStyle = 'rgba(255,90,60,0.55)'; for (let i = 20; i < 110; i += 6) ctx.fillRect(hx + d * i, R(hy - 1 + k * i), 2, 1); }
      } else if (mode === 'ram') {
        // пушката права пред него, шомполът влиза в дулото
        const bx = R(this.cx - cam(G).x) + d * 8, by = R(this.foot - cam(G).y);
        H.drawRifleLine(ctx, bx, by - 2, bx + d, by - 36);
        stick(ctx, bx + d, by - 30, hx, hy - 4, '#8a909a', null);
      }
    }
  }
  const cam = (G) => G.rcam || G.cam;

  // ================= БАЛАБАН (ниво 3) - камъни =================
  // Грамаден. Вдига скала и я мята по дъга; удря земята и от стените падат камъни; замахва отблизо.
  // Камък или куршум, докато държи скалата над главата си, я събаря върху него.
  class Giant extends Boss {
    speed() { return [0, 0.45, 0.6, 0.8][this.phase]; }
    coolFor() { return [0, 70, 54, 40][this.phase]; }
    liftTime() { return this.phase === 3 ? 40 : 54; }
    isOpen() { const s = this.state; return s === 'dazed' || s === 'poundRec' || s === 'hurl' || (s === 'sweep' && this.st > 30); }
    guard(G, n, fromX, src) {
      if (this.state === 'lift' && this.st > 10 && (src === 'stone' || src === 'bullet')) {
        // скалата пада върху собствената му глава
        this.extra = 2; this.dropped = true;
        G.shake = 12; sfx('crash');
        for (let i = 0; i < 12; i++) G.particles.push({ x: this.cx + (Math.random() - 0.5) * 20, y: this.y + 4, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 3, life: 34, max: 34, type: 'spark', g: 0.18, col: i & 1 ? '#8e897e' : '#6e6a62' });
        return false;
      }
      if (src === 'blade' && !this.isOpen() && ++this.blockN % 2 === 0) return this.blockHit(G, fromX, 'Хе-хе... гъдел!');
      return false;
    }
    hit(G) {
      if (this.dropped) { this.dropped = false; this.setState('dazed'); G.say(this, 'Ау! Главата на Балабан!', 90); }
    }
    choose(G, adx, pdy) {
      if (adx < 56 && Math.abs(pdy) < 70) { this.setState('sweep'); return; }
      const list = { 1: ['lift', 'walk', 'lift'], 2: ['lift', 'pound', 'lift', 'walk'], 3: ['pound', 'lift', 'pound', 'lift'] }[this.phase];
      const a = list[this.seq++ % list.length];
      if (a === 'walk') { this.cool = 50; return; }
      if (a === 'lift') { this.setState('lift'); sfx('grunt'); return; }
      this.setState('pound'); this.icon = '!';
    }
    think(G, p, pdx) {
      const adx = Math.abs(pdx), pdy = p.cy - (this.y + this.h / 2);
      switch (this.state) {
        case 'idle': {
          if (!this.ground) break;
          this.dir = H.sign(pdx) || this.dir;
          if (this.cool > 0) this.cool--;
          if (adx > 50 && !p.dead) {
            const sp = this.speed();
            this.moving = this.push(G, this.dir * sp);
            if (this.moving) { this.walkT += sp; if (this.ft % 36 === 0) { G.shake = Math.max(G.shake, 2); sfx('land', { v: 1 }); } }
            else {
              // ниска пречка - прекрачва я със скок
              const lead = this.dir > 0 ? this.x + this.w + 2 : this.x - 2;
              if (!H.wallAhead(G.lv, lead, this.y + 2, this.foot - 3 * T - 2) && H.wallAhead(G.lv, lead, this.foot - 3 * T, this.foot - 2)) { this.jump(-6.6, this.dir * 1.6); this.setState('hop'); }
            }
          }
          if (this.cool <= 0 && !p.dead && this.state === 'idle') this.choose(G, adx, pdy);
          break;
        }
        case 'lift':
          this.dir = H.sign(pdx) || this.dir;
          if (this.st >= this.liftTime()) { this.setState('hurl'); }
          break;
        case 'hurl':
          if (this.st === 4) { G.throwBoulder(this, p); sfx('throw'); }
          if (this.st > 34) this.toIdle();
          break;
        case 'pound':
          if (this.st === 30) {
            this.icon = null; G.shake = 14; sfx('quake'); sfx('rumble'); G.dust(this.cx, this.foot, 14);
            G.dropRocks(this, [0, 3, 4, 6][this.phase]);
            this.setState('poundRec');
          }
          break;
        case 'poundRec': if (this.st > 58) this.toIdle(); break;
        case 'sweep': {
          const W = 22;
          if (this.st === W) sfx('swing');
          if (this.st >= W && this.st <= W + 5) { const [a, b] = this.front(58); if (this.strike(G, a, b, this.y + 20, this.foot, 'юмрука на Балабан', this.dir * 6, -5)) sfx('punch'); }
          if (this.st > 50) this.toIdle();
          break;
        }
        case 'dazed': if (this.st > (this.phase === 3 ? 100 : 130)) this.toIdle(30); break;
      }
    }
    onLand(G) {
      G.shake = Math.max(G.shake, this.state === 'enter' ? 16 : 7); sfx(this.state === 'enter' ? 'quake' : 'crash'); G.dust(this.cx, this.foot, 12);
      const p = G.player;
      // приземяване върху Стоян
      if (!p.dead && p.inv <= 0 && p.b.x + PW > this.x && p.b.x < this.x + this.w && p.b.y + PH > this.y + 20 && p.b.y < this.foot) { G.hurtPlayer(this.cx, 'Балабан'); p.b.vx = (p.cx < this.cx ? -1 : 1) * 5; p.b.vy = -4; }
      if (this.state === 'enter') { this.home = this.x; this.homeY = this.y; this.setState('wait'); G.startBoss(); }
      else if (this.state === 'hop') this.toIdle(this.cool);
    }
    pose() {
      const s = this.state;
      this.shaking = s === 'pound' && this.st > 14;
      switch (s) {
        case 'idle': return this.moving ? ['walk', Math.floor(this.walkT / 3)] : ['idle', Math.floor(this.ft / 20)];
        case 'lift': return ['lift', this.st < 16 ? 0 : 1];
        case 'hurl': return this.st < 26 ? ['hurl', 0] : ['idle', 0];
        case 'pound': return ['pound', 0];
        case 'poundRec': return ['pound', 1];
        case 'sweep': return ['sweep', this.st < 22 ? 0 : 1];
        case 'dazed': return ['dazed', Math.floor(this.st / 16)];
        case 'enter': case 'hop': return ['roar', 0];
        case 'roar': return ['roar', Math.floor(this.st / 12)];
        case 'defeated': return ['kneel', 0];
      }
      return ['idle', Math.floor(this.ft / 20)];
    }
  }

  // ================= ТОПЧИЯТА ИБРАХИМ (ниво 4) - оръдие =================
  // Стои при бронзовото оръдие на скалата. Гюлето пада там, където свети червеният знак.
  // След всеки изстрел пълни оръдието - тогава е беззащитен. Фаза 2: картеч отблизо. Фаза 3: и кумбари.
  class Gunner extends Boss {
    constructor(e, G, def) {
      super(e, G, def);
      this.dir = -1;
      this.cannon = { x: (e.cx || e.x - 4) * T + 8, y: e.y * T, dir: -1, recoil: 0 };
    }
    coolFor() { return [0, 50, 40, 30][this.phase]; }
    muzzle() { const c = this.cannon; return { x: c.x + (18 - c.recoil) * c.dir, y: c.y - 12 }; }
    isOpen() { return this.state === 'reload' || this.state === 'hurt' || this.state === 'cover'; }
    guard(G, n, fromX, src) {
      if (src === 'blade' && !this.isOpen() && ++this.blockN % 2 === 0) return this.blockHit(G, fromX, 'Ха! Шомполът е от желязо!');
      return false;
    }
    hit(G) {
      // ударен по време на прицелването - фитилът угасва
      if (this.state === 'aim' || this.state === 'grape') { this.target = null; this.setState('hurt'); G.say(this, 'Фитилът угасна!', 60); }
    }
    onReset() { this.target = null; this.cannon.recoil = 0; }
    choose(G, p) {
      const m = this.muzzle(), dx = m.x - p.cx, adx = Math.abs(p.cx - this.cx), onTop = p.b.y + PH <= this.foot + 4;
      if (onTop && adx < 50) { this.dir = H.sign(p.cx - this.cx) || this.dir; this.setState('swing'); return; }
      if (dx > 0 && !onTop) {
        // Стоян е пред оръдието, долу
        if (dx > 64 && (this.phase < 3 || this.seq++ % 3 !== 2)) { this.dir = -1; this.setState('aim'); this.target = { x: p.cx, y: G.surfaceBelow(p.cx, p.b.y + PH - 4) }; sfx('fuse'); return; }
        if (this.phase >= 2 && dx > 30 && dx < 190) { this.dir = -1; this.setState('grape'); sfx('fuse'); return; }
      }
      if (this.phase >= 3 || (onTop && adx >= 50)) { this.dir = H.sign(p.cx - this.cx) || this.dir; this.setState('throw'); return; }
      this.cool = 40;
      if (this.seq++ % 3 === 0) G.say(this, 'Качи се горе, ако смееш!', 70);
    }
    think(G, p, pdx) {
      const c = this.cannon;
      if (c.recoil > 0) c.recoil = Math.max(0, c.recoil - 0.35);
      switch (this.state) {
        case 'idle': {
          if (this.cool > 0) this.cool--;
          const onTop = p.b.y + PH <= this.foot + 4;
          this.dir = onTop || p.cx > this.cx ? H.sign(pdx) || this.dir : -1;
          if (Math.abs(this.x - this.home) > 2) { this.moving = this.push(G, H.sign(this.home - this.x) * 0.7); if (this.moving) this.walkT += 0.7; }
          if (this.cool <= 0 && !p.dead) this.choose(G, p);
          break;
        }
        case 'aim': {
          const AT = this.phase === 3 ? 40 : 52;
          // знакът следва Стоян, после спира
          if (this.st < AT - 18) this.target = { x: p.cx, y: G.surfaceBelow(p.cx, p.b.y + PH - 4) };
          if (this.st % 5 === 0) G.sparkle(c.x - c.dir * 12, c.y - 16, 1, '#ffb040');
          if (this.st >= AT) { this.fireCannon(G); this.setState('cover'); }
          break;
        }
        case 'cover': if (this.st > 16) { this.reloadT = [0, 108, 90, 72][this.phase]; this.setState('reload'); G.say(this, 'Гюле... барут... тапа...', 80); } break;
        case 'reload':
          if (this.st % 24 === 12) sfx('clack');
          if (this.st > this.reloadT) this.toIdle(16);
          break;
        case 'grape':
          if (this.st >= 30) {
            const m = this.muzzle();
            for (let i = 0; i < 6; i++) G.eshots.push({ kind: 'grape', x: m.x, y: m.y, vx: c.dir * (5 + Math.random() * 1.6), vy: 0.1 + i * 0.36 + Math.random() * 0.2, life: 52 });
            this.cannonFx(G, 6); this.reloadT = 66; this.setState('cover');
          }
          break;
        case 'swing': {
          const W = this.phase === 3 ? 14 : 18;
          if (this.st === W) sfx('swing');
          if (this.st >= W && this.st <= W + 5) { const [a, b] = this.front(46); if (this.strike(G, a, b, this.y, this.foot, 'шомпола на топчията', this.dir * 5, -4.5)) sfx('punch'); }
          if (this.st > W + 26) this.toIdle();
          break;
        }
        case 'throw':
          if (this.st === 18) G.throwBomb(this, p);
          if (this.st > 40) this.toIdle();
          break;
        case 'hurt': if (this.st > 26) this.toIdle(20); break;
      }
    }
    cannonFx(G, recoil) {
      const m = this.muzzle(), c = this.cannon;
      c.recoil = recoil; sfx('cannon'); G.shake = Math.max(G.shake, 9);
      G.particles.push({ x: m.x, y: m.y, life: 7, max: 7, type: 'flash', dir: c.dir });
      for (let i = 0; i < 12; i++) G.particles.push({ x: m.x + c.dir * (2 + i * 2), y: m.y + (Math.random() - 0.5) * 6, vx: c.dir * (0.5 + Math.random() * 0.8), vy: -0.3 - Math.random() * 0.4, life: 70, max: 70, type: 'smoke' });
    }
    fireCannon(G) {
      const m = this.muzzle(), t = this.target || { x: G.player.cx, y: G.lv.bossArena.gy * T };
      const fl = H.clamp(Math.abs(t.x - m.x) / 3.4, 34, 70), v = G.lob(m.x, m.y, t.x, t.y, fl, 0.2);
      G.eshots.push({ kind: 'ball', x: m.x, y: m.y, vx: v.vx, vy: v.vy, tx: t.x, ty: t.y, life: 240 });
      this.cannonFx(G, 7); this.target = null;
    }
    pose() {
      const s = this.state;
      this.shaking = false;
      switch (s) {
        case 'idle': return this.moving ? ['walk', Math.floor(this.walkT / 4)] : ['idle', Math.floor(this.ft / 18)];
        case 'aim': case 'grape': return ['light', 0];
        case 'cover': return ['cover', Math.floor(this.st / 6)];
        case 'reload': return ['work', Math.floor(this.st / 12)];
        case 'swing': return ['swing', this.st < (this.phase === 3 ? 14 : 18) ? 0 : 1];
        case 'throw': return ['throw', this.st < 18 ? 0 : 1];
        case 'hurt': return ['dazed', Math.floor(this.st / 10)];
        case 'roar': return ['roar', Math.floor(this.st / 10)];
        case 'defeated': return ['kneel', 0];
      }
      return ['idle', Math.floor(this.ft / 18)];
    }
    drawStatic(ctx, cm, G) { drawCannon(ctx, R(this.cannon.x - cm.x), R(this.cannon.y - cm.y), this.cannon.dir, this.cannon.recoil, G.frame); }
    drawHand(ctx, hx, hy, mode, G) {
      const d = this.dir;
      if (mode === 'rodUp') rod(ctx, hx, hy + 10, hx + d, hy - 22);
      else if (mode === 'rodFwd') {
        // шомполът влиза в дулото: от ръката до устието на цевта
        const m = this.muzzle(), c = cam(G), pump = this.st % 24 < 12 ? 3 : 0;
        rod(ctx, hx - d * 4, hy - 1, R(m.x - c.x) - d * (2 - pump), R(m.y - c.y));
      }
      else if (mode === 'rodBack') rod(ctx, hx + d * 2, hy + 6, hx - d * 12, hy - 22);
      else if (mode === 'rodSwing') rod(ctx, hx - d * 4, hy - 2, hx + d * 30, hy + 6);
      else if (mode === 'match') {
        stick(ctx, hx, hy, hx + d * 7, hy - 7, '#5a3a22', null);
        ctx.fillStyle = G.frame % 6 < 3 ? '#ffd060' : '#ff8a2a'; ctx.fillRect(hx + d * 7 - 1, hy - 9, 2, 2);
      }
    }
  }

  // ================= ЕНИЧАРСКИЯТ АГА (ниво 5) - щит и копие =================
  // Щитът спира всичко отпред. Уязвим е в гръб, когато вади заседналото копие, когато хвърля копия
  // и когато камбаната го оглуши.
  class Aga extends Boss {
    speed() { return [0, 0.7, 0.9, 1.15][this.phase]; }
    coolFor() { return [0, 50, 40, 30][this.phase]; }
    isOpen() { const s = this.state; return s === 'pull' || s === 'stuck' || s === 'deaf' || s === 'dazed' || (s === 'throw' && this.st >= 16); }
    shieldUp() { const s = this.state; return !this.isOpen() && s !== 'defeated' && s !== 'throw'; }
    guard(G, n, fromX, src) {
      if (this.isOpen()) return false;
      if ((fromX - this.cx) * this.dir <= 0) return false; // в гръб
      const lines = ['Щитът ми е от Дамаск!', 'Ха! Не минава!', 'Опитай пак, хайдутино!'];
      return this.blockHit(G, fromX, lines[this.blockN++ % 3]);
    }
    onBell(G) {
      if (this.down || !this.fighting()) return;
      this.icon = null; this.vx = 0; this.setState('deaf');
      G.say(this, 'Ушите ми! Проклета камбана!', 110); sfx('roar');
    }
    choose(G, adx, pdy) {
      if (adx < 72 && Math.abs(pdy) < 40) { this.setState('prep'); this.icon = '!'; return; }
      if (this.phase >= 2 && adx > 100 && this.seq++ % 2 === 0) { this.setState('throw'); this.javs = this.phase === 3 ? 3 : 1; return; }
      if (this.phase === 3 && adx > 90) { this.setState('bashPrep'); this.icon = '!'; return; }
      this.cool = 30;
    }
    stuck(G) {
      G.shake = 5; sfx('clack'); G.sparkle(this.cx + this.dir * 30, this.y + 22, 6, '#dfe3ea');
      this.setState('stuck'); G.say(this, 'Копието заседна!', 80);
    }
    think(G, p, pdx) {
      const adx = Math.abs(pdx), pdy = p.cy - (this.y + this.h / 2);
      switch (this.state) {
        case 'idle':
          this.dir = H.sign(pdx) || this.dir;
          if (this.cool > 0) this.cool--;
          if (adx > 46 && !p.dead) { const sp = this.speed(); this.moving = this.push(G, this.dir * sp); if (this.moving) this.walkT += sp; }
          if (this.cool <= 0 && !p.dead) this.choose(G, adx, pdy);
          break;
        case 'prep': if (this.st > (this.phase === 3 ? 16 : 22)) { this.icon = null; this.setState('thrust'); sfx('thrust'); } break;
        case 'thrust': {
          const moved = this.push(G, this.dir * 3.6), [a, b] = this.front(50);
          this.strike(G, a, b, this.y + 12, this.y + 34, 'копието на агата', this.dir * 4.5, -3.5);
          if (!moved) { this.stuck(G); break; }
          if (this.st > 14) this.setState('pull');
          break;
        }
        case 'pull': if (this.st > (this.phase === 3 ? 36 : 48)) this.toIdle(); break;
        case 'stuck': if (this.st > 110) this.toIdle(20); break;
        case 'throw': {
          if (this.st >= 16 && this.st < 16 + this.javs * 10 && (this.st - 16) % 10 === 0) { this.dir = H.sign(pdx) || this.dir; G.throwJavelin(this, p, (this.st - 16) / 10); sfx('throw'); }
          if (this.st > 22 + this.javs * 10) this.toIdle();
          break;
        }
        case 'bashPrep':
          this.dir = H.sign(pdx) || this.dir;
          if (this.st % 6 === 0) G.dust(this.cx - this.dir * 8, this.foot, 2);
          if (this.st > 26) { this.icon = null; this.setState('bash'); G.say(this, 'Щитът напред!', 50); }
          break;
        case 'bash': {
          if (!this.push(G, this.dir * 4.4)) { G.shake = 12; sfx('crash'); G.stars(this.cx + this.dir * 10, this.y + 12, 10); this.setState('dazed'); G.say(this, 'Ох... стената...', 80); break; }
          this.moving = true; this.walkT += 4.4;
          if (this.st % 4 === 0) G.dust(this.cx - this.dir * 6, this.foot, 2);
          this.strike(G, this.x - 4, this.x + this.w + 4, this.y + 8, this.foot, 'щита на агата', this.dir * 5, -4);
          if (this.st > 50) this.toIdle();
          break;
        }
        case 'deaf': if (this.st > [0, 170, 150, 130][this.phase]) this.toIdle(20); break;
        case 'dazed': if (this.st > 120) this.toIdle(30); break;
      }
    }
    pose() {
      const s = this.state;
      this.shaking = s === 'prep' || s === 'bashPrep';
      switch (s) {
        case 'idle': return this.moving ? ['walk', Math.floor(this.walkT / 4)] : ['idle', Math.floor(this.ft / 18)];
        case 'bash': return ['walk', Math.floor(this.walkT / 8)];
        case 'bashPrep': return ['idle', 0];
        case 'prep': return ['prep', 0];
        case 'thrust': return ['thrust', 0];
        case 'pull': case 'stuck': return ['pull', Math.floor(this.st / 10)];
        case 'throw': return ['throw', this.st < 16 ? 0 : 1];
        case 'deaf': return ['deaf', Math.floor(this.st / 8)];
        case 'dazed': return ['dazed', Math.floor(this.st / 14)];
        case 'roar': return ['roar', Math.floor(this.st / 10)];
        case 'defeated': return ['kneel', 0];
      }
      return ['idle', Math.floor(this.ft / 18)];
    }
    drawHand(ctx, hx, hy, mode) {
      const d = this.dir;
      if (mode === 'spearBack') spear(ctx, hx - d * 20, hy, hx + d * 8, hy);
      else if (mode === 'spearFwd') spear(ctx, hx - d * 10, hy, hx + d * 26, hy);
      else if (mode === 'spearLow') spear(ctx, hx - d * 6, hy - 2, hx + d * 24, hy + 9);
      else if (mode === 'jav') spear(ctx, hx - d * 12, hy + 4, hx + d * 12, hy - 6);
    }
    drawFront(ctx, ox, oy, cm, G, anim) {
      const d = this.dir, fx = (x) => (d > 0 ? ox + x : ox + 47 - x);
      if (anim === 'kneel') { shield(ctx, fx(36), oy + 57, true); return; }
      if (this.shieldUp()) shield(ctx, fx(31), oy + 37, false);
      else shield(ctx, fx(17), oy + 46, true);
    }
  }

  // ================= РИСУВАНЕ НА ОРЪЖИЯТА =================
  function line(x0, y0, x1, y1) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)), pts = [];
    for (let i = 0; i <= n; i++) pts.push([R(x0 + ((x1 - x0) * i) / n), R(y0 + ((y1 - y0) * i) / n)]);
    return pts;
  }
  // тънка пръчка с контур; end = цвят на края (или null)
  function stick(ctx, x0, y0, x1, y1, col, end) {
    const pts = line(x0, y0, x1, y1);
    ctx.fillStyle = '#1b1310'; for (const [x, y] of pts) ctx.fillRect(x - 1, y - 1, 3, 3);
    ctx.fillStyle = col; for (const [x, y] of pts) ctx.fillRect(x, y, 1, 1);
    if (end) { const [x, y] = pts[pts.length - 1]; ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 2, y - 2, 5, 5); ctx.fillStyle = end; ctx.fillRect(x - 1, y - 1, 3, 3); }
  }
  // шомпол с вълнена глава
  function rod(ctx, x0, y0, x1, y1) { stick(ctx, x0, y0, x1, y1, '#7a5232', '#4a4440'); }
  // копие: дръжка, стоманен връх при (x1, y1) и червен пискюл
  function spear(ctx, x0, y0, x1, y1) {
    stick(ctx, x0, y0, x1, y1, '#6b4426', null);
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const head = line(x1, y1, x1 + ux * 5, y1 + uy * 5);
    ctx.fillStyle = '#1b1310'; for (const [x, y] of head) ctx.fillRect(x - 1, y - 2, 3, 4);
    ctx.fillStyle = '#dfe3ea'; for (const [x, y] of head) ctx.fillRect(x, y - 1, 1, 2);
    ctx.fillStyle = '#b8322a'; ctx.fillRect(R(x1 - ux * 2), R(y1 - uy * 2) + 1, 2, 2);
  }
  // кръгъл щит (калкан); x, y = центърът
  function shield(ctx, x, y, low) {
    const rx = low ? 5 : 4, ry = 8;
    for (let dy = -ry - 1; dy <= ry + 1; dy++) for (let dx = -rx - 1; dx <= rx + 1; dx++) {
      const d = (dx * dx) / ((rx + 0.5) * (rx + 0.5)) + (dy * dy) / ((ry + 0.5) * (ry + 0.5));
      const o = (dx * dx) / ((rx + 1.5) * (rx + 1.5)) + (dy * dy) / ((ry + 1.5) * (ry + 1.5));
      let c = null;
      if (d <= 1) c = d > 0.62 ? '#d9b040' : d > 0.3 ? '#8a1f22' : d > 0.1 ? '#c9a24a' : '#f6dc84';
      else if (o <= 1) c = '#1b1310';
      if (c) { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, 1, 1); }
    }
    ctx.fillStyle = '#fff2c0'; ctx.fillRect(x - 1, y - ry + 2, 1, 2);
  }
  // бронзово оръдие на лафет; x, y = земята под колелото, dir = накъде гледа дулото
  function drawCannon(ctx, x, y, dir, recoil, frame) {
    const rc = R(recoil), fr = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(dir > 0 ? x + dx - rc : x - dx - w + rc, y + dy, w, h); };
    // лафет и опашка
    fr(-27, -6, 12, 4, '#1b1310'); fr(-26, -5, 10, 2, '#5a3a22');
    fr(-19, -11, 28, 7, '#1b1310'); fr(-18, -10, 26, 5, '#5a3a22'); fr(-18, -10, 26, 1, '#7a5232');
    // цевта
    fr(-17, -17, 37, 10, '#1b1310');
    fr(-15, -16, 33, 8, '#b0782a'); fr(-15, -16, 33, 2, '#e0b060'); fr(-15, -10, 33, 2, '#7a4e1a');
    fr(-18, -15, 3, 6, '#b0782a'); fr(-19, -14, 1, 4, '#7a4e1a');
    fr(-6, -16, 2, 8, '#e8c070'); fr(7, -16, 2, 8, '#e8c070');
    fr(15, -17, 4, 10, '#c9902a'); fr(15, -17, 4, 1, '#f0d080'); fr(18, -15, 1, 6, '#140c08');
    // колело
    const wx = x - rc * dir, wy = y - 7;
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const r = Math.hypot(dx, dy);
      let c = null;
      if (r <= 6.6) {
        if (r > 5.1) c = '#3a2616';
        else if (r < 1.6) c = '#c9a24a';
        else { const a = Math.atan2(dy, dx) + (recoil * 0.2) * dir, k = Math.abs(Math.sin(a * 3)); c = k < 0.3 ? '#7a5232' : null; }
      } else if (r <= 7.6) c = '#1b1310';
      if (c) { ctx.fillStyle = c; ctx.fillRect(wx + dx, wy + dy, 1, 1); }
    }
  }
  H.drawCannon = drawCannon;

  const CLASSES = { branko: Branko, pehlivan: Pehlivan, mustafa: Mustafa, giant: Giant, gunner: Gunner, aga: Aga, sultan: Sultan };
  H.makeBoss = function (e, G) {
    const kind = e.kind || 'sultan', def = H.BOSSES[kind];
    if (H.ensureSprite) H.ensureSprite(def.spr);
    return new CLASSES[def.cls || kind](Object.assign({}, e, { kind }), G, def);
  };

  // ================= БИТКАТА (методи на играта) =================
  Object.assign(H.Game.prototype, {
    startBoss() {
      const B = this.boss, D = B.def;
      this.bossFight = { done: false };
      const gate = this.ents.find((e) => e.type === 'gate' && e.id === 'arena');
      if (gate) { gate.target = 0; sfx('gate'); }
      const hearth = this.ents.find((e) => e.type === 'hearth' && e.arena);
      if (hearth) this.lightHearth(hearth, true);
      H.playMusic && H.playMusic('boss');
      this.startDialog(D.intro, () => { B.home = B.x; B.homeY = B.y; B.toIdle(50); this.toast(H.keyText ? H.keyText(D.tip) : D.tip, 340); });
    },
    // третият лост в крепостта: портата засяда, а от стената скача Балабан
    giantEntrance(gate) {
      const A = this.arena;
      gate.target = 0.8; this.shake = 6; sfx('gate'); A.busy = true;
      // боят започва веднага: при падане стражите на двора не се връщат
      this.bossFight = { done: false };
      for (const g of this.patrols) if (g.arena && !g.down) { g.setState('flee'); g.fleeX = 129 * T + 4; g.say = null; }
      this.sultan.anim = 'rage'; this.sultan.ft = 0;
      this.say(this.sultan, 'Портата заяде? Балабане! Излез!', 150);
      this.later(80, () => {
        const BA = this.lv.bossArena;
        this.boss = H.makeBoss({ x: BA.giantX || 153, y: BA.gy, kind: 'giant' }, this);
        this.boss.y = this.cam.y - this.boss.h - 20; this.boss.ground = false; this.boss.vy = 2; this.boss.setState('enter');
        sfx('roar');
      });
    },
    // подкрепления по фази според описанието на боса
    summon(phase, announce) {
      const A = this.lv.bossArena, D = this.boss.def;
      this.patrols = this.patrols.filter((g) => !g.bossAdd);
      const defs = [];
      for (let k = 2; k <= phase; k++) for (const s of (D.summons && D.summons[k]) || []) defs.push(s);
      for (const d of defs) {
        const g = new H.Patrol({ type: 'patrol', kind: d.kind, x: A.x0 + d.x, y: A.gy, range: [A.x0, A.x1], leash: [A.x0, A.x1], dir: d.x < 20 ? 1 : -1, gun: d.gun }, this);
        g.bossAdd = true; g.setState('alert'); g.meter = 1; g.lastSeenX = this.player.cx; g.pop('!', 60);
        this.patrols.push(g);
      }
      if (announce && defs.length) sfx('alert');
    },
    bossDefeated() {
      const A = this.lv.bossArena, D = Object.assign({}, this.boss.def, A.after ? { after: A.after } : {});
      this.flags.bossDown = true;
      this.eshots = []; this.waves = []; this.blasts = [];
      for (const g of this.patrols) if (g.bossAdd && !g.down) { g.setState('flee'); g.fleeX = g.cx < (A.x0 + A.x1) * 8 ? A.x0 * T : A.x1 * T; g.say = null; this.say(g, 'Бягайте!', 80); }
      // победеният бос изсипва кесия с жълтици
      const B = this.boss; this.dropCoins(B.cx, B.y + B.h * 0.4, D.mini ? 6 : 12);
      H.playMusic && H.playMusic(D.mini ? this.lv.music : 'victory');
      const run = (f) => (D.outro && D.outro.length ? this.startDialog(D.outro, f) : f());
      this.later(70, () => run(() => {
        this.bossFight.done = true;
        if (D.after === 'victory') {
          this.cheer = true;
          ['comrade1', 'comrade2', 'comrade3'].forEach((s, i) => this.later(i * 18, () => this.ents.push({ type: 'runner', spr: s, px: A.x0 * T + 8, py: A.gy * T, ft: 0, dir: 1, spd: 2.1, stopX: (A.x0 + 6 + i * 4) * T })));
          this.later(150, () => this.finish());
        } else if (D.after === 'open') {
          // минибосът е победен: портите на арената се вдигат и пътят продължава
          for (const g of this.ents) if (g.type === 'gate' && (g.id === 'mini' || g.id === 'arena')) g.target = 1;
          sfx('gate'); this.toast('Портата напред се вдига!', 180);
        } else if (D.after === 'lever') {
          const l = this.ents.find((e) => e.type === 'lever' && e.final);
          if (l) this.panTo(l.px, l.py - 30, 80);
          this.toast(H.keyText('Дръпни последния лост (E)!'), 260);
        } else if (D.after === 'liberate') {
          if (this.liberate) this.liberate();
        } else if (D.after === 'escape') {
          this.arena.busy = false; this.arenaLever(3);
        } else {
          this.cheer = true; this.toast('Пътят е свободен!', 200);
          this.later(110, () => this.finish());
        }
      }));
    },
    // първият ред с плътна земя или дъска под (x, y)
    surfaceBelow(x, y) {
      const tx = Math.floor(x / T);
      for (let ty = Math.max(0, Math.floor(y / T)); ty < this.lv.rows; ty++) { const t = this.lv.tile(tx, ty); if (t === 1 || t === 2) return ty * T; }
      return this.lv.ph;
    },
    // начална скорост, за да падне снарядът в (tx, ty) след t кадъра
    lob(x, y, tx, ty, t, g) { return { vx: (tx - x) / t, vy: (ty - y) / t - (g * (t + 1)) / 2 }; },
    throwDaggers(B) {
      const p = this.player, dir = H.sign(p.cx - B.cx) || B.dir, dist = Math.abs(p.cx - B.cx);
      const base = H.clamp(dist / 40, 2, 4.6);
      [-0.8, 0, 0.8].forEach((k, i) => this.eshots.push({ x: B.cx + dir * 8, y: B.y + 14, vx: dir * (base + k), vy: -3.4 + i * 0.5, life: 240, stuck: false }));
    },
    throwBoulder(B, p) {
      const x = B.cx + B.dir * 8, y = B.y + 4, tx = p.cx + p.b.vx * 10, ty = this.surfaceBelow(tx, p.b.y + PH - 4);
      const t = H.clamp(Math.abs(tx - x) / 3.2, 30, 70), v = this.lob(x, y, tx, ty - 6, t, 0.22);
      this.eshots.push({ kind: 'boulder', x, y, vx: v.vx, vy: v.vy, rot: 0, life: 260 });
    },
    // падащи камъни след удара на Балабан: първият е над Стоян
    dropRocks(B, n) {
      const A = this.lv.bossArena, xs = [];
      xs.push(H.clamp(this.player.cx + (Math.random() - 0.5) * 10, (A.x0 + 1) * T, A.x1 * T));
      for (let k = 0; xs.length < n && k < 60; k++) {
        const x = (A.x0 + 1) * T + Math.random() * (A.x1 - A.x0 - 1) * T;
        if (xs.every((q) => Math.abs(q - x) > 34) && Math.abs(x - B.cx) > 30) xs.push(x);
      }
      xs.forEach((x, i) => this.eshots.push({ kind: 'rock', x, y: this.cam.y - 12, gy: this.surfaceBelow(x, this.cam.y), vy: 0, warn: 40 + i * 8, life: 600 }));
    },
    throwBomb(B, p) {
      const h = B.handAt('throw', 1), tx = p.cx, ty = this.surfaceBelow(tx, p.b.y + PH - 4);
      const t = H.clamp(Math.abs(tx - h.x) / 3, 26, 56), v = this.lob(h.x, h.y, tx, ty - 3, t, 0.22);
      this.eshots.push({ kind: 'bomb', x: h.x, y: h.y, vx: v.vx, vy: v.vy, fuse: 64 + t, life: 400 });
      sfx('throw'); sfx('fuse');
    },
    throwJavelin(B, p, i) {
      const x = B.cx + B.dir * 6, y = B.y + 12, off = [0, -30, 30][i] || 0, tx = p.cx + off, ty = p.b.y + PH - 10;
      const t = H.clamp(Math.abs(tx - x) / 4, 24, 52), v = this.lob(x, y, tx, ty, t, 0.16);
      this.eshots.push({ kind: 'jav', x, y, vx: v.vx, vy: v.vy, life: 240 });
    },
    // разпръснатите скали оставят камък за хвърляне (най-много три наведнъж)
    looseStone(x, surfY) {
      const tx = Math.floor(x / T), ty = Math.round(surfY / T), lv = this.lv;
      if (this.ents.filter((e) => e.loose && !e.taken).length >= 3) return;
      if (lv.tile(tx, ty - 1) !== 0 || (lv.tile(tx, ty) !== 1 && lv.tile(tx, ty) !== 2)) return;
      const o = this.spawn({ type: 'stone', x: tx, y: ty }); o.loose = true;
    },
    smash(x, y, big) {
      sfx(big ? 'crash' : 'shatter'); this.shake = Math.max(this.shake, big ? 6 : 3); this.dust(x, y, big ? 8 : 4);
      for (let i = 0; i < (big ? 12 : 7); i++) this.particles.push({ x: x + (Math.random() - 0.5) * 8, y: y - 4, vx: (Math.random() - 0.5) * 3.4, vy: -Math.random() * 3 - 0.5, life: 32, max: 32, type: 'spark', g: 0.18, col: i & 1 ? '#8e897e' : '#5e5a52' });
    },
    // взрив: гюле или кумбара
    blast(x, y, r, what) {
      this.blasts.push({ x, y, r, t: 0 });
      sfx('boom'); this.shake = Math.max(this.shake, 12);
      for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 2.6; this.particles.push({ x, y: y - 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6, life: 30, max: 30, type: 'spark', g: 0.12, col: i & 1 ? '#ffb040' : '#ffe08a' }); }
      for (let i = 0; i < 8; i++) this.particles.push({ x: x + (Math.random() - 0.5) * r, y: y - Math.random() * r * 0.6, vx: (Math.random() - 0.5) * 0.6, vy: -0.4 - Math.random() * 0.5, life: 80, max: 80, type: 'smoke' });
      this.dust(x, y, 8);
      const p = this.player;
      if (!p.dead && p.inv <= 0 && Math.hypot(p.cx - x, p.b.y + PH / 2 - y) < r + 10) this.hurtPlayer(x, what);
      for (const g of this.patrols) if (!g.down && Math.hypot(g.cx - x, g.y + g.h / 2 - y) < r + 8) g.damage(this, 2, x);
    },
    updateEnemyShots() {
      const p = this.player, lv = this.lv, tile = (x, y) => lv.tile(Math.floor(x / T), Math.floor(y / T));
      const onP = (s, pad, top) => !p.dead && p.inv <= 0 && s.x > p.b.x - pad && s.x < p.b.x + PW + pad && s.y > p.b.y - (top || 0) && s.y < p.b.y + PH + pad;
      for (const s of this.eshots) {
        s.life--;
        if (s.stuck) continue;
        const k = s.kind || (s.bullet ? 'bullet' : 'dagger');
        if (k === 'bullet' || k === 'grape') {
          // куршум или картеч: право напред, спира в стена
          if (k === 'grape') s.vy += 0.07;
          s.x += s.vx; s.y += s.vy || 0;
          if (k === 'bullet' && (s.life & 3) === 0) this.particles.push({ x: s.x - s.vx * 2, y: s.y, vx: 0, vy: -0.12, life: 22, max: 22, type: 'smoke' });
          if (tile(s.x, s.y) === 1) { s.life = 0; this.sparkle(s.x, s.y, 3, '#ffe08a'); continue; }
          if (!p.dead && p.inv <= 0 && s.x > p.b.x - 1 && s.x < p.b.x + PW + 1 && s.y > p.b.y + 2 && s.y < p.b.y + PH) { this.hurtPlayer(s.x - s.vx * 3, k === 'grape' ? 'картеча' : 'куршума'); s.life = 0; }
          if (s.x < 0 || s.x > lv.pw || s.y > lv.ph) s.life = 0;
          continue;
        }
        if (k === 'ball') {
          s.vy += 0.2; s.x += s.vx; s.y += s.vy;
          if (this.frame % 2 === 0) this.particles.push({ x: s.x, y: s.y, vx: 0, vy: -0.2, life: 22, max: 22, type: 'smoke' });
          if (tile(s.x, s.y) === 1 || (s.vy > 0 && s.y >= s.ty) || onP(s, 2)) { this.blast(s.x, Math.min(s.y, s.ty), 30, 'гюлето'); s.life = 0; }
          continue;
        }
        if (k === 'bomb') {
          s.fuse--;
          if (!s.rest) {
            s.vy = Math.min(s.vy + 0.22, 7);
            if (tile(s.x + s.vx, s.y) === 1) s.vx = -s.vx * 0.5; else s.x += s.vx;
            const ny = s.y + s.vy;
            if (s.vy > 0 && tile(s.x, ny + 3) === 1) {
              s.y = Math.floor((ny + 3) / T) * T - 3; s.vy = -s.vy * 0.4; s.vx *= 0.6; sfx('clack');
              if (Math.abs(s.vy) < 1.1) { s.rest = true; s.vy = 0; }
            } else s.y = ny;
          }
          if (this.frame % 3 === 0) this.particles.push({ x: s.x + 1, y: s.y - 4, vx: (Math.random() - 0.5) * 0.6, vy: -0.6, life: 10, max: 10, type: 'spark', col: '#ffd060' });
          if (s.fuse <= 0) { this.blast(s.x, s.y, 28, 'кумбарата'); s.life = 0; }
          if (s.y > lv.ph) s.life = 0;
          continue;
        }
        if (k === 'boulder') {
          s.vy = Math.min(s.vy + 0.22, 8); s.x += s.vx; s.y += s.vy; s.rot += s.vx * 0.09;
          if (onP(s, 6, 6)) { this.hurtPlayer(s.x - s.vx * 3, 'скалата'); this.smash(s.x, s.y, true); s.life = 0; continue; }
          const t = tile(s.x, s.y + 6);
          if (t === 1 || (t === 2 && s.vy > 0 && (s.y + 6) % T < 8)) {
            const sy = Math.floor((s.y + 6) / T) * T;
            this.smash(s.x, sy, true); this.looseStone(s.x, sy); s.life = 0; continue;
          }
          if (s.x < 0 || s.x > lv.pw || s.y > lv.ph) s.life = 0;
          continue;
        }
        if (k === 'rock') {
          if (s.warn > 0) {
            s.warn--;
            if (s.warn % 6 === 0) this.particles.push({ x: s.x + (Math.random() - 0.5) * 8, y: s.y + 4, vx: 0, vy: 1.2, life: 26, max: 26, type: 'spark', g: 0.12, col: '#8a8478' });
            continue;
          }
          s.vy = Math.min(s.vy + 0.32, 9); s.y += s.vy;
          if (onP(s, 5, 4)) { this.hurtPlayer(s.x, 'падащия камък'); this.smash(s.x, s.y, false); s.life = 0; continue; }
          if (s.y + 6 >= s.gy) { this.smash(s.x, s.gy, false); if (Math.random() < 0.4) this.looseStone(s.x, s.gy); s.life = 0; }
          continue;
        }
        // кинжал или копие: по дъга, забива се в стената
        const jav = k === 'jav';
        s.vy = Math.min(s.vy + (jav ? 0.16 : 0.15), 7); s.x += s.vx; s.y += s.vy;
        if (tile(s.x, s.y) === 1) { s.stuck = true; s.life = Math.min(s.life, jav ? 70 : 40); sfx('clack'); continue; }
        if (!p.dead && p.inv <= 0 && s.x > p.b.x - 2 && s.x < p.b.x + PW + 2 && s.y > p.b.y && s.y < p.b.y + PH) { this.hurtPlayer(s.x - s.vx * 3, jav ? 'копието' : 'кинжала'); s.life = 0; }
        if (s.x < 0 || s.x > lv.pw || s.y > lv.ph) s.life = 0;
      }
      this.eshots = this.eshots.filter((s) => s.life > 0);
      for (const w of this.waves) {
        w.life--; w.x += w.dir * 3.4;
        if (H.wallAhead(lv, w.x + w.dir * 4, w.y - 12, w.y)) w.life = 0;
        if (this.frame % 3 === 0) this.dust(w.x, w.y, 2);
        if (!p.dead && p.inv <= 0 && Math.abs(p.cx - w.x) < 9 && p.b.y + PH > w.y - 12) this.hurtPlayer(w.x - w.dir * 10, 'ударната вълна');
      }
      this.waves = this.waves.filter((w) => w.life > 0);
      for (const b of this.blasts) b.t++;
      this.blasts = this.blasts.filter((b) => b.t < 26);
    },
    // знаците, където ще падне гюлето (над всичко останало)
    drawBossMarks(ctx, cam) {
      const B = this.boss;
      if (B && B.target && B.state === 'aim') drawMark(ctx, R(B.target.x - cam.x), R(B.target.y - cam.y), this.frame);
      for (const s of this.eshots) if (s.kind === 'ball') drawMark(ctx, R(s.tx - cam.x), R(s.ty - cam.y), this.frame);
    },
    drawEnemyShots(ctx, cam) {
      const X = (x) => R(x - cam.x), Y = (y) => R(y - cam.y);
      for (const s of this.eshots) {
        const k = s.kind || (s.bullet ? 'bullet' : 'dagger'), x = X(s.x), y = Y(s.y);
        if (k === 'bullet') { drawSlug(ctx, x, y, s.vx, s.vy || 0); continue; }
        if (k === 'grape') { ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = '#9aa0aa'; ctx.fillRect(x, y, 1, 1); continue; }
        if (k === 'ball') {
          disc(ctx, x, y, 3.6, '#1b1310'); disc(ctx, x, y, 2.6, '#3a3a42'); ctx.fillStyle = '#8a8a96'; ctx.fillRect(x - 1, y - 2, 1, 1);
          continue;
        }
        if (k === 'bomb') {
          disc(ctx, x, y, 3.4, '#1b1310'); disc(ctx, x, y, 2.4, '#2e2c34'); ctx.fillStyle = '#6a6870'; ctx.fillRect(x - 1, y - 2, 1, 1);
          ctx.fillStyle = '#c9a24a'; ctx.fillRect(x + 1, y - 4, 1, 2); ctx.fillStyle = s.fuse < 30 && this.frame % 6 < 3 ? '#ff4a2a' : '#ffd060'; ctx.fillRect(x + 1, y - 5, 1, 1);
          continue;
        }
        if (k === 'boulder') { boulder(ctx, x, y, 7, s.rot); continue; }
        if (k === 'rock') {
          if (s.warn > 0) {
            // сянка и пукнатина: тук пада камък
            const gy = Y(s.gy), w = R(4 + (1 - s.warn / 60) * 6);
            ctx.fillStyle = 'rgba(20,12,8,0.45)'; ctx.fillRect(x - w, gy - 2, w * 2 + 1, 2);
            if (this.frame % 10 < 6) { ctx.fillStyle = '#e8402a'; ctx.fillRect(x, gy - 9, 1, 4); ctx.fillRect(x, gy - 4, 1, 1); }
            continue;
          }
          boulder(ctx, x, y, 5, s.y * 0.05);
          continue;
        }
        // кинжал или копие
        const jav = k === 'jav', a = s.stuck ? 1.2 * H.sign(s.vx || 1) * (jav ? 0.5 : 1) : Math.atan2(s.vy, s.vx), dx = Math.cos(a), dy = Math.sin(a);
        const n0 = jav ? -10 : -3, n1 = jav ? 5 : 4;
        ctx.fillStyle = '#1b1310';
        for (let i = n0; i <= n1; i++) ctx.fillRect(R(x - dx * i) - 1, R(y - dy * i) - 1, 3, 3);
        for (let i = n0; i <= n1; i++) { ctx.fillStyle = jav ? (i < -1 ? '#dfe3ea' : i === -1 ? '#b8322a' : '#6b4426') : i < -1 ? '#e0b848' : '#dfe3ea'; ctx.fillRect(R(x - dx * i), R(y - dy * i), 1, 1); }
      }
      for (const w of this.waves) {
        const x = X(w.x), y = Y(w.y);
        for (let j = 0; j < 14; j++) for (let i = -3; i <= 3; i++) {
          if (H.hash2(i + (this.frame >> 1), j, 9) < 0.55 - j * 0.03) { ctx.fillStyle = j < 4 ? '#e8d8b0' : j < 9 ? '#b0946a' : '#7a6448'; ctx.fillRect(x + i, y - j, 1, 1); }
        }
      }
      // взривове
      for (const b of this.blasts) {
        const k = b.t / 26, r = b.r * (0.35 + k * 0.75), x = X(b.x), y = Y(b.y) - R(r * 0.4);
        ctx.globalAlpha = Math.max(0, 1 - k);
        disc(ctx, x, y, r, k < 0.3 ? '#fff2c0' : k < 0.6 ? '#ffb040' : '#8a4a2a');
        if (k < 0.5) disc(ctx, x, y + 2, r * 0.55, '#ffe08a');
        ctx.globalAlpha = 1;
      }
    },
  });
  function disc(ctx, x, y, r, col) {
    ctx.fillStyle = col;
    const rr = Math.ceil(r);
    for (let dy = -rr; dy <= rr; dy++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))); if (w > 0 || Math.abs(dy) < r) ctx.fillRect(x - w, y + dy, w * 2 + 1, 1); }
  }
  function boulder(ctx, x, y, r, rot) {
    disc(ctx, x, y, r + 1, '#1b1310'); disc(ctx, x, y, r, '#6e6a62'); disc(ctx, x - 1, y - 1, r * 0.6, '#8e897e');
    ctx.fillStyle = '#4e4a44';
    for (let i = 0; i < 3; i++) { const a = rot + i * 2.1; ctx.fillRect(R(x + Math.cos(a) * r * 0.5), R(y + Math.sin(a) * r * 0.5), 2, 1); }
  }
  // куршумът на противника: оловно топче с тъмен контур и отблясък, нажежен преден ръб,
  // оранжево сияние и огнена следа (различен от жълтия куршум на Стоян и се вижда отдалеч)
  function drawSlug(ctx, x, y, vx, vy) {
    const d = H.sign(vx) || 1, k = vx ? vy / Math.abs(vx) : 0;
    for (let i = 2; i <= 18; i++) {
      const a = 1 - i / 19, yy = R(y - k * i);
      ctx.fillStyle = 'rgba(255,' + (90 + i * 7) + ',50,' + (a * 0.7).toFixed(2) + ')';
      ctx.fillRect(x - d * i, yy - (i < 9 ? 1 : 0), 1, i < 9 ? 3 : 1);
    }
    ctx.fillStyle = 'rgba(255,150,60,0.32)'; ctx.fillRect(x - 4, y - 1, 9, 3); ctx.fillRect(x - 1, y - 4, 3, 9); ctx.fillRect(x - 3, y - 3, 7, 7);
    ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 2, y - 1, 5, 3); ctx.fillRect(x - 1, y - 2, 3, 5);
    ctx.fillStyle = '#7a808c'; ctx.fillRect(x - 1, y - 1, 3, 3);
    ctx.fillStyle = '#c8ccd6'; ctx.fillRect(x - 1, y - 1, 2, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - (d > 0 ? 1 : -1), y - 1, 1, 1);
    ctx.fillStyle = '#ffb060'; ctx.fillRect(x + d, y, 1, 1); ctx.fillStyle = '#ff6a2a'; ctx.fillRect(x + d * 2, y, 1, 1);
  }
  // червен знак на земята
  function drawMark(ctx, x, y, frame) {
    if (frame % 12 >= 8) return;
    ctx.fillStyle = '#1b1310'; for (let i = -4; i <= 4; i++) { ctx.fillRect(x + i - 1, y - 6 + i - 1, 3, 3); ctx.fillRect(x + i - 1, y - 6 - i - 1, 3, 3); }
    ctx.fillStyle = '#e8402a'; for (let i = -4; i <= 4; i++) { ctx.fillRect(x + i, y - 6 + i, 1, 1); ctx.fillRect(x + i, y - 6 - i, 1, 1); }
    ctx.fillStyle = 'rgba(232,64,42,0.35)'; ctx.fillRect(x - 12, y - 2, 25, 2);
  }
})();
