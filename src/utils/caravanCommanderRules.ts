export type CCTool = 'caravanserai' | 'cavalry' | 'fountain' | 'beacon';

export type CCTileType =
  | 'steppe'
  | 'gate'
  | 'mountain'
  | 'tollbar'
  | 'oasis'
  | 'bazaar'
  | 'storm'
  | 'mosque'
  | 'mosque_active'
  | 'trap'
  | 'surprise'
  | 'bandit'
  | 'toll'
  | 'beast'
  | 'caravanserai'
  | 'cavalry'
  | 'fountain'
  | 'beacon'
  | 'liberated';

export type CCEnemyRole = 'bandit' | 'toll' | 'beast';

export interface CCEnemy {
  kind: 'bandit' | 'toll' | 'beast';
  power: number;
  rewardDinars: number;
  rewardPower: number;
  nameAr: string;
  nameEn: string;
  storyWinAr: string;
  storyWinEn: string;
  storyLoseAr: string;
  storyLoseEn: string;
}

export interface CCCell {
  r: number;
  c: number;
  type: CCTileType;
  connected: boolean;
  protected: boolean;
  enemy: CCEnemy | null;
}

export interface CCContractState {
  turnsLeft: number;
  honest: boolean;
  bonus: number;
  breakAt: number;
}

export interface CCMapConfig {
  id: 'merv' | 'marib' | 'cordoba';
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  mountains: [number, number][];
  tollbars: [number, number][];
  oases: [number, number][];
  bazaars: [number, number][];
  storms: [number, number][];
  mosques: [number, number][];
  traps: [number, number][];
  surprises: [number, number][];
  encPool: number[];
  enemies: Array<CCEnemy & { r: number; c: number }>;
}

export const CC_GRID_SIZE = 6;
export const CC_GATE_COORDS: [number, number] = [0, 5];
export const CC_MAX_TURNS = 16;
export const CC_INITIAL_DINARS = 70;
export const CC_INITIAL_CARGO = 12;
export const CC_INITIAL_REP = 80;

export const CC_MAPS: CCMapConfig[] = [
  {
    id: 'merv',
    nameAr: 'طريق الحرير — مرو',
    nameEn: 'Silk Road · Merv',
    subtitleAr: 'قوافل خراسان ومعابر الحرير الذهبية',
    subtitleEn: 'Khorasan Caravans & Golden Silk Passes',
    mountains: [[1, 3], [4, 4]],
    tollbars: [[2, 1], [3, 4]],
    oases: [[0, 2], [4, 1]],
    bazaars: [[0, 0], [5, 0], [5, 5]],
    storms: [[2, 3]],
    mosques: [[1, 5], [3, 1]],
    traps: [[1, 2], [4, 3]],
    surprises: [[1, 4], [3, 3], [5, 2]],
    encPool: [0, 1, 2, 3],
    enemies: [
      {
        r: 0, c: 3, kind: 'bandit', power: 13, rewardDinars: 18, rewardPower: 2,
        nameAr: 'لصوص ممر الرمال', nameEn: 'Sand-Pass Brigands',
        storyWinAr: 'طوّق فرسان القافلة لصوص الممر عند التلال، فاستُعيدت حمولات الحرير وانفتح الدرب نحو السوق الشرقي.',
        storyWinEn: 'Caravan escorts flanked the Sand-Pass Brigands, recovering silk bales and opening the eastern market route.',
        storyLoseAr: 'أطلق اللصوص سهامهم من الكثبان العليا، فانسحب الحرس بانتظام لتعزيز الصفوف.',
        storyLoseEn: 'Brigands fired from high dunes, forcing the escort to regroup cleanly.',
      },
      {
        r: 2, c: 5, kind: 'beast', power: 15, rewardDinars: 20, rewardPower: 3,
        nameAr: 'نمر السهوب الرمادي', nameEn: 'Grey Steppe Lynx',
        storyWinAr: 'أضاء الحراس المشاعل وشكلوا حلقة رماحٍ أحكمت الخناق على الوحش حتى فرّ من الدرب الجنوبي.',
        storyWinEn: 'Escorts raised torches and locked spears to drive the Steppe Lynx off the southern trail.',
        storyLoseAr: 'باغت النمر الطليعة وسط العشب الطويل؛ عزّز رباط الفرسان قبل معاودة الكرة.',
        storyLoseEn: 'The lynx ambushed scouts in tall grass; strengthen your Cavalry Escort before retrying.',
      },
      {
        r: 1, c: 1, kind: 'toll', power: 17, rewardDinars: 24, rewardPower: 3,
        nameAr: 'جُباة المكس الجائر', nameEn: 'Corrupt Toll Wardens',
        storyWinAr: 'رفض قادة القوافل الإتاوة الظالمة ودكّوا الحاجز، فهلّل التجار وفتحوا مخازنهم للشكر.',
        storyWinEn: 'Commanders refused the unjust toll and cleared the post; merchants cheered and opened stores.',
        storyLoseAr: 'تحصّن الجُباة خلف بوابة ضيقة؛ ارفع قوة الحراسة أو شيّد مرصد قافلة.',
        storyLoseEn: 'Wardens held a narrow gate; raise Escort Power or build a Route Beacon.',
      },
      {
        r: 3, c: 2, kind: 'bandit', power: 20, rewardDinars: 26, rewardPower: 3,
        nameAr: 'عصابة خيول العاصفة', nameEn: 'Storm-Steed Raiders',
        storyWinAr: 'في التحامٍ خاطفٍ عند مفترق الخانات، شتّت فرساننا شمل الغزاة وحموا الصناديق.',
        storyWinEn: 'In a swift clash at the caravanserai crossroads, our riders routed the raiders.',
        storyLoseAr: 'ناور الغزاة بسرعة عبر الكثبان؛ نحتاج لقوة حراسة أعلى وسمعة متماسكة.',
        storyLoseEn: 'Raiders maneuvered fast; boost Escort Power and Reputation first.',
      },
      {
        r: 4, c: 5, kind: 'toll', power: 19, rewardDinars: 24, rewardPower: 3,
        nameAr: 'حرس المعبر الغربي', nameEn: 'West Crossing Enforcers',
        storyWinAr: 'انتزع الحراس خرائط العبور المختصرة وأمّنوا الدرب حتى السوق الكبرى الجنوبية.',
        storyWinEn: 'Escorts seized shortcut maps and secured the lane to the southern grand bazaar.',
        storyLoseAr: 'تراجع الحراس أمام سواتر العبور؛ جهّز رباطاً إضافياً ثم عد.',
        storyLoseEn: 'Escorts pulled back from the crossing barriers; reinforce Cavalry first.',
      },
      {
        r: 4, c: 0, kind: 'beast', power: 23, rewardDinars: 32, rewardPower: 4,
        nameAr: 'وحش وادي الفيروز', nameEn: 'Turquoise Gorge Wyrm',
        storyWinAr: 'أطبق فرسان الميمنة والميسرة على الوحش عند مشارف السوق الكبرى فأمن أهل مرو.',
        storyWinEn: 'Flanking riders drove the Gorge Wyrm away from the gates of Merv Grand Bazaar.',
        storyLoseAr: 'سدّ الوحش مضيق السوق بزئيرٍ مدوٍّ؛ ارفع قوة الحراسة والسمعة قبل المواجهة.',
        storyLoseEn: 'The Wyrm blocked the bazaar canyon; strengthen Escort Power first.',
      },
    ],
  },
  {
    id: 'marib',
    nameAr: 'درب البخور — مأرب',
    nameEn: 'Incense Trail · Marib',
    subtitleAr: 'قوافل اللبان والعطور عبر الوديان الجنوبية',
    subtitleEn: 'Frankincense & Myrrh Through Southern Valleys',
    mountains: [[1, 4], [3, 2]],
    tollbars: [[1, 1], [4, 3]],
    oases: [[0, 3], [2, 0], [5, 3]],
    bazaars: [[0, 0], [4, 0], [5, 4]],
    storms: [[2, 3], [3, 1]],
    mosques: [[1, 5], [2, 1]],
    traps: [[1, 2], [4, 5]],
    surprises: [[0, 1], [3, 4], [5, 1]],
    encPool: [1, 2, 3, 4],
    enemies: [
      {
        r: 0, c: 2, kind: 'bandit', power: 14, rewardDinars: 18, rewardPower: 2,
        nameAr: 'نهابو الوديان', nameEn: 'Valley Prowlers',
        storyWinAr: 'استدرج الكشّافة النهابين إلى مضيق صخري وسلبوهم أسلحتهم دون خسارة تذكر.',
        storyWinEn: 'Scouts lured the prowlers into a narrow crag and disarmed them cleanly.',
        storyLoseAr: 'أمطر النهابون القافلة بالحجارة من الجروف؛ أعد التنظيم.',
        storyLoseEn: 'Prowlers hurled stones from cliffs; regroup before pushing.',
      },
      {
        r: 2, c: 4, kind: 'beast', power: 17, rewardDinars: 22, rewardPower: 3,
        nameAr: 'عقاب البادية الضاري', nameEn: 'Dune Roc Talon',
        storyWinAr: 'نصبت الحامية شباك النحاس وصدّت انقضاض العقاب، فأمنت قوافل اللبان.',
        storyWinEn: 'Guards raised brass nets to repel the Roc and safeguard the incense chests.',
        storyLoseAr: 'أربك انقضاض العقاب الدواب؛ ابنِ مرصداً لحماية الممر.',
        storyLoseEn: 'The swooping Roc spooked the camels; build a Route Beacon nearby.',
      },
      {
        r: 1, c: 0, kind: 'toll', power: 19, rewardDinars: 25, rewardPower: 3,
        nameAr: 'حاجز وادي سبأ', nameEn: 'Saba Gorge Extortioners',
        storyWinAr: 'كسرت حراسة القافلة أقفال الحاجز وأعادت الحق لأصحاب القوافل.',
        storyWinEn: 'Escorts broke the illegal toll gate and restored free passage.',
        storyLoseAr: 'استخدم الجُباة دروعاً خشبية ثقيلة؛ ادعم الحراسة برباط فرسان.',
        storyLoseEn: 'Wardens held heavy timber shields; bring more Cavalry Escorts.',
      },
      {
        r: 3, c: 0, kind: 'bandit', power: 22, rewardDinars: 28, rewardPower: 3,
        nameAr: 'غزاة ممر مأرب', nameEn: 'Marib Pass Marauders',
        storyWinAr: 'حسم فرسان القافلة المعركة عند بقايا السد القديم وحرّروا طريق السوق.',
        storyWinEn: 'Riders won a decisive skirmish near the ancient dam and cleared the bazaar road.',
        storyLoseAr: 'دفاع الغزاة مستميت؛ لا تهجم قبل تشييد مرصدٍ وخانات تجارية.',
        storyLoseEn: 'Fierce defenders; build a Beacon and Caravanserais first.',
      },
      {
        r: 4, c: 4, kind: 'beast', power: 20, rewardDinars: 26, rewardPower: 3,
        nameAr: 'صلّ الصخور الأحمر', nameEn: 'Crimson Crag Basilisk',
        storyWinAr: 'أربك لمعان النحاس أفعى الصخور، فتقدّم الفرسان وفتحوا المعبر.',
        storyWinEn: 'Polished brass mirrors dazzled the Basilisk, letting escorts pass.',
        storyLoseAr: 'أعاق فحيح الوحش تقدم الدواب؛ تراجع الحرس مؤقتاً.',
        storyLoseEn: 'The Basilisk halted the camels; guard retreated temporarily.',
      },
      {
        r: 5, c: 5, kind: 'toll', power: 18, rewardDinars: 22, rewardPower: 3,
        nameAr: 'محتكرو المرفأ البرّي', nameEn: 'Inland Port Monopolists',
        storyWinAr: 'أزال فرسانكم الاحتكار وعاد البيع العادل والميزان القسط في مأرب.',
        storyWinEn: 'Escorts ended the blockade and restored fair trade scales.',
        storyLoseAr: 'اشتباك سريع عند الأسوار؛ استعد ثم عد بهجوم أقوى.',
        storyLoseEn: 'Sharp clash at the gates; reinforce and attack again.',
      },
    ],
  },
  {
    id: 'cordoba',
    nameAr: 'طريق الأندلس — قرطبة',
    nameEn: 'Andalusian Route · Cordoba',
    subtitleAr: 'قوافل المخطوطات والزيتون عبر الجبال الخضراء',
    subtitleEn: 'Manuscript & Olive-Oil Caravans Across Sierra Passes',
    mountains: [[1, 3], [2, 4], [3, 1]],
    tollbars: [[2, 2], [4, 2]],
    oases: [[0, 1], [4, 5], [5, 2]],
    bazaars: [[0, 0], [5, 0], [5, 5]],
    storms: [[1, 1], [3, 4], [4, 1]],
    mosques: [[1, 5], [2, 0]],
    traps: [[1, 2], [3, 3]],
    surprises: [[0, 2], [2, 3], [5, 3]],
    encPool: [0, 2, 3, 4],
    enemies: [
      {
        r: 0, c: 3, kind: 'bandit', power: 15, rewardDinars: 20, rewardPower: 2,
        nameAr: 'مغيرو جبل العروس', nameEn: 'Sierra Slope Brigands',
        storyWinAr: 'شتّت فرساننا مغيري الجبل واستعادوا صناديق المخطوطات سالمة.',
        storyWinEn: 'Our riders scattered the ridge brigands and saved the manuscript chests.',
        storyLoseAr: 'أعاق الضباب الكثيف الرؤية عند السفح؛ انسحبت الطليعة بأقل خسائر.',
        storyLoseEn: 'Thick mountain mist hampered scouts; vanguard withdrew safely.',
      },
      {
        r: 3, c: 5, kind: 'beast', power: 19, rewardDinars: 25, rewardPower: 3,
        nameAr: 'ذئب الوادي الجبلي', nameEn: 'Highland Dire Wolf',
        storyWinAr: 'حمت أبواق القافلة ومشاعل الحراس القطيع حتى انسحب الذئب في الغابات.',
        storyWinEn: 'Horns and torches drove the Highland Wolf deep back into the woods.',
        storyLoseAr: 'تسلّل الذئب خلف العربات؛ ارفع قوة الحراسة.',
        storyLoseEn: 'The wolf slipped past the wagons; bolster Escort Power.',
      },
      {
        r: 1, c: 0, kind: 'toll', power: 21, rewardDinars: 27, rewardPower: 3,
        nameAr: 'قُطّاع جسر الوادي', nameEn: 'River Bridge Blockaders',
        storyWinAr: 'اندفع فرسان القافلة عبر الجسر وطهّروه من الجُباة المتغطرسين.',
        storyWinEn: 'Riders charged across the stone bridge and cleared the extortioners.',
        storyLoseAr: 'صمد الجُباة على طرف الجسر؛ ارفع السمعة وقوة الفرسان.',
        storyLoseEn: 'Blockaders held the bridgehead; raise Reputation and Cavalry.',
      },
      {
        r: 2, c: 1, kind: 'bandit', power: 23, rewardDinars: 30, rewardPower: 4,
        nameAr: 'كتيبة السيف الأسود', nameEn: 'Black Blade Raiders',
        storyWinAr: 'اخترقت قواتنا كمين الكتيبة واستولت على غنائم ضخمة للمسافرين.',
        storyWinEn: 'Our escort broke through their ambush and recovered rich caravan stores.',
        storyLoseAr: 'دروعهم متينة؛ شيّد مزيداً من الرباطات قبل منازلتهم.',
        storyLoseEn: 'Heavy armor held; recruit more escorts before challenging them.',
      },
      {
        r: 4, c: 4, kind: 'toll', power: 20, rewardDinars: 25, rewardPower: 3,
        nameAr: 'مراصد الكمين الغربي', nameEn: 'Western Toll Watch',
        storyWinAr: 'تفكّكت حواجزهم تحت ضغط فرسان الأندلس وانفتح الممر إلى قرطبة.',
        storyWinEn: 'Their barriers crumbled before our riders, opening the road to Cordoba.',
        storyLoseAr: 'استماتوا عند التلّ؛ جهّز حملة أقوى.',
        storyLoseEn: 'They held the hill; return with stronger force.',
      },
      {
        r: 4, c: 0, kind: 'beast', power: 25, rewardDinars: 35, rewardPower: 4,
        nameAr: 'ثور الوادي الهائج', nameEn: 'Sierra Iron Aurochs',
        storyWinAr: 'تعاونت أبراج المراقبة مع الفرسان لتطويق الوحش وإبعاده عن بوابة قرطبة.',
        storyWinEn: 'Beacons and cavalry corralled the Iron Aurochs away from Cordoba Bazaar.',
        storyLoseAr: 'هزّ الوحش مداخل السوق؛ ارفع قوة الحراسة والسمعة أولاً.',
        storyLoseEn: 'The beast blocked the bazaar gate; boost Escort Power and Reputation.',
      },
    ],
  },
];

export function isCaravanLinkPassable(type: CCTileType): boolean {
  return (
    type === 'gate' ||
    type === 'caravanserai' ||
    type === 'cavalry' ||
    type === 'fountain' ||
    type === 'beacon' ||
    type === 'oasis' ||
    type === 'bazaar' ||
    type === 'liberated' ||
    type === 'mosque_active'
  );
}

export function getRepPowerMod(rep: number): number {
  if (rep >= 75) return 2;
  if (rep < 40) return -3;
  return 0;
}

export function createInitialCaravanGrid(mapIndex: number): CCCell[][] {
  const safeIndex = Math.max(0, Math.min(CC_MAPS.length - 1, mapIndex));
  const map = CC_MAPS[safeIndex];
  const grid: CCCell[][] = [];
  for (let r = 0; r < CC_GRID_SIZE; r++) {
    const row: CCCell[] = [];
    for (let c = 0; c < CC_GRID_SIZE; c++) {
      row.push({ r, c, type: 'steppe', connected: false, protected: false, enemy: null });
    }
    grid.push(row);
  }
  const [gr, gc] = CC_GATE_COORDS;
  grid[gr][gc].type = 'gate';
  map.mountains.forEach(([r, c]) => { grid[r][c].type = 'mountain'; });
  map.tollbars.forEach(([r, c]) => { grid[r][c].type = 'tollbar'; });
  map.oases.forEach(([r, c]) => { grid[r][c].type = 'oasis'; });
  map.bazaars.forEach(([r, c]) => { grid[r][c].type = 'bazaar'; });
  map.storms.forEach(([r, c]) => { grid[r][c].type = 'storm'; });
  map.mosques.forEach(([r, c]) => { grid[r][c].type = 'mosque'; });
  map.traps.forEach(([r, c]) => { grid[r][c].type = 'trap'; });
  map.surprises.forEach(([r, c]) => { grid[r][c].type = 'surprise'; });
  map.enemies.forEach((e) => {
    grid[e.r][e.c].type = e.kind;
    grid[e.r][e.c].enemy = {
      kind: e.kind,
      power: e.power,
      rewardDinars: e.rewardDinars,
      rewardPower: e.rewardPower,
      nameAr: e.nameAr,
      nameEn: e.nameEn,
      storyWinAr: e.storyWinAr,
      storyWinEn: e.storyWinEn,
      storyLoseAr: e.storyLoseAr,
      storyLoseEn: e.storyLoseEn,
    };
  });
  return grid;
}

export function cloneCaravanGrid(grid: CCCell[][]): CCCell[][] {
  return grid.map((row) =>
    row.map((cell) => ({
      ...cell,
      enemy: cell.enemy ? { ...cell.enemy } : null,
    }))
  );
}

export function recomputeCaravanNetwork(
  grid: CCCell[][],
  reputation: number,
  bonusPower: number,
  contract: CCContractState | null
): { escortPower: number; connectedBazaars: number } {
  let power = 15 + bonusPower + getRepPowerMod(reputation) + (contract ? contract.bonus : 0);

  for (let r = 0; r < CC_GRID_SIZE; r++) {
    for (let c = 0; c < CC_GRID_SIZE; c++) {
      grid[r][c].connected = false;
      grid[r][c].protected = false;
      if (grid[r][c].type === 'caravanserai') power += 2;
      if (grid[r][c].type === 'cavalry') power += 4;
      if (grid[r][c].type === 'beacon') power += 2;
    }
  }

  for (let r = 0; r < CC_GRID_SIZE; r++) {
    for (let c = 0; c < CC_GRID_SIZE; c++) {
      if (grid[r][c].type === 'beacon' || grid[r][c].type === 'gate') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < CC_GRID_SIZE && nc >= 0 && nc < CC_GRID_SIZE) {
              grid[nr][nc].protected = true;
            }
          }
        }
      }
    }
  }

  const [gr, gc] = CC_GATE_COORDS;
  const queue: Array<[number, number]> = [[gr, gc]];
  grid[gr][gc].connected = true;
  const dirs: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length > 0) {
    const [cr, cc] = queue.shift()!;
    for (const [dr, dc] of dirs) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (
        nr >= 0 &&
        nr < CC_GRID_SIZE &&
        nc >= 0 &&
        nc < CC_GRID_SIZE &&
        !grid[nr][nc].connected &&
        isCaravanLinkPassable(grid[nr][nc].type)
      ) {
        grid[nr][nc].connected = true;
        queue.push([nr, nc]);
      }
    }
  }

  let connectedBazaars = 0;
  for (let r = 0; r < CC_GRID_SIZE; r++) {
    for (let c = 0; c < CC_GRID_SIZE; c++) {
      if (grid[r][c].type === 'bazaar' && grid[r][c].connected) connectedBazaars++;
    }
  }

  return { escortPower: Math.max(1, power), connectedBazaars };
}

export function hasAdjacentCaravanLink(grid: CCCell[][], r: number, c: number): boolean {
  const dirs: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < CC_GRID_SIZE && nc >= 0 && nc < CC_GRID_SIZE && grid[nr][nc].connected) {
      return true;
    }
  }
  return false;
}

export function computeCaravanYields(grid: CCCell[][]): {
  dinars: number;
  cargo: number;
  rep: number;
} {
  let dYield = 10;
  let cYield = 0;
  let rYield = 0;
  for (let r = 0; r < CC_GRID_SIZE; r++) {
    for (let c = 0; c < CC_GRID_SIZE; c++) {
      const cell = grid[r][c];
      if (!cell.connected) continue;
      if (cell.type === 'caravanserai') dYield += 12;
      if (cell.type === 'fountain' || cell.type === 'oasis') cYield += 2;
      if (cell.type === 'bazaar') dYield += 10;
      if (cell.type === 'fountain' || cell.type === 'mosque_active') rYield += 4;
    }
  }
  return { dinars: dYield, cargo: cYield - 1, rep: rYield };
}

export interface CCBattleResult {
  outcome: 'decisive' | 'hard' | 'retreat';
  dinarDelta: number;
  cargoDelta: number;
  repDelta: number;
  bonusPowerDelta: number;
  remainingEnemyPower: number;
  repMitigationPct: number;
}

export function getRepMitigationPct(repBefore: number): number {
  const safeRep = Math.max(0, Math.min(100, repBefore));
  const factor = Math.max(0.28, 1 - safeRep / 140);
  return Math.round((1 - factor) * 100);
}

export function computeEscortAttrition(
  hazardPower: number,
  repBefore: number,
  severity = 0.3
): number {
  const safeRep = Math.max(0, Math.min(100, repBefore));
  const factor = Math.max(0.28, 1 - safeRep / 140);
  return Math.max(1, Math.round(Math.max(1, hazardPower) * severity * factor));
}

export function resolveCaravanBattle(
  yourPower: number,
  enemy: CCEnemy,
  dinars: number,
  cargo: number,
  repBefore: number
): CCBattleResult {
  const gap = enemy.power - yourPower;
  const repSave = Math.floor(repBefore / 25);
  const repMitigationPct = getRepMitigationPct(repBefore);

  if (gap <= 0) {
    const cargoCost = repBefore >= 75 || gap <= -4 ? 0 : 1;
    const repFatigue = Math.max(4, Math.round(12 * (1 - Math.min(100, repBefore) / 180)));
    const powerLoss = computeEscortAttrition(enemy.power, repBefore, 0.28);
    return {
      outcome: 'decisive',
      dinarDelta: enemy.rewardDinars,
      cargoDelta: cargoCost === 0 ? 0 : -cargoCost,
      repDelta: -repFatigue,
      bonusPowerDelta: -powerLoss,
      remainingEnemyPower: 0,
      repMitigationPct,
    };
  }

  const hardDinars = Math.max(0, gap * 2 - repSave * 2);
  const hardCargo = Math.max(1, Math.ceil(gap / 3) - (repBefore >= 75 ? 1 : 0));
  const hardRep = Math.max(8, 8 + gap * 2 - repSave * 2);
  const hardPowerLoss = Math.max(
    computeEscortAttrition(enemy.power, repBefore, 0.28) + 1,
    computeEscortAttrition(enemy.power, repBefore, 0.45)
  );

  if (gap <= 6 && dinars >= hardDinars && cargo >= hardCargo) {
    return {
      outcome: 'hard',
      dinarDelta: -hardDinars,
      cargoDelta: -hardCargo,
      repDelta: -hardRep,
      bonusPowerDelta: -hardPowerLoss,
      remainingEnemyPower: 0,
      repMitigationPct,
    };
  }

  const cLoss = Math.max(1, Math.ceil(gap / 4) - (repBefore >= 75 ? 1 : 0));
  const rLoss = Math.max(12, 10 + Math.min(14, gap) - repSave * 2);
  const retreatPowerLoss = Math.max(
    hardPowerLoss + 1,
    computeEscortAttrition(enemy.power, repBefore, 0.58)
  );
  return {
    outcome: 'retreat',
    dinarDelta: 0,
    cargoDelta: -cLoss,
    repDelta: -rLoss,
    bonusPowerDelta: -retreatPowerLoss,
    remainingEnemyPower: Math.max(4, gap),
    repMitigationPct,
  };
}
