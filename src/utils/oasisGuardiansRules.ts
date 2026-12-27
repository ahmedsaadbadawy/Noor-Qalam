export type OGTool = 'outpost' | 'guard' | 'well' | 'prayer';

export type OGTileType =
  | 'desert'
  | 'citadel'
  | 'mountain'
  | 'barricade'
  | 'oasis'
  | 'fortress'
  | 'storm'
  | 'prayer'
  | 'prayer_active'
  | 'trap'
  | 'surprise'
  | 'army'
  | 'monster'
  | 'outpost'
  | 'guard'
  | 'well'
  | 'liberated';

export type OGEnemyRole = 'skirmisher' | 'raider' | 'legion' | 'beast';

export interface OGEnemy {
  kind: 'army' | 'monster';
  role: OGEnemyRole;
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

export interface OGCell {
  r: number;
  c: number;
  type: OGTileType;
  connected: boolean;
  protected: boolean;
  enemy: OGEnemy | null;
}

export interface OGAllianceState {
  turnsLeft: number;
  loyal: boolean;
  bonus: number;
  betrayAt: number;
}

export interface OGMapConfig {
  id: 'baghdad' | 'samarkand' | 'sahara';
  nameAr: string;
  nameEn: string;
  mountains: [number, number][];
  barricades: [number, number][];
  oases: [number, number][];
  fortresses: [number, number][];
  storms: [number, number][];
  prayers: [number, number][];
  traps: [number, number][];
  surprises: [number, number][];
  encPool: number[];
  enemies: Array<OGEnemy & { r: number; c: number }>;
}

export const OG_GRID_SIZE = 6;
export const OG_MAX_TURNS = 15;
export const OG_INITIAL_DINARS = 65;
export const OG_INITIAL_WATER = 12;
export const OG_INITIAL_MORALE = 80;

export const OG_IMAGES = {
  card: '/src/assets/images/oasis_guardians_card_1798395813626.jpg',
  battleLegion: '/src/assets/images/og_battle_legion_1798395812985.jpg',
  battleArchers: '/src/assets/images/og_battle_archers_1798395814562.jpg',
  battleRaiders: '/src/assets/images/og_battle_raiders_1798395815027.jpg',
  battleMonster: '/src/assets/images/og_battle_monster_1798395815257.jpg',
  trapAmbush: '/src/assets/images/og_trap_ambush_1798395816193.jpg',
  encCharity: '/src/assets/images/og_enc_charity_1798395832822.jpg',
  encStranger: '/src/assets/images/og_enc_stranger_1798395833030.jpg',
  encAlliance: '/src/assets/images/og_enc_alliance_1798395833730.jpg',
  encAmanah: '/src/assets/images/og_enc_amanah_1798395833551.jpg',
  encForgiveness: '/src/assets/images/og_enc_forgiveness_1798395853711.jpg',
  encMercy: '/src/assets/images/og_enc_mercy_1798395853969.jpg',
  encShura: '/src/assets/images/og_enc_shura_1798395854187.jpg',
  encWaqf: '/src/assets/images/og_enc_waqf_1798395854676.jpg',
} as const;

export const OG_MAPS: OGMapConfig[] = [
  {
    id: 'baghdad',
    nameAr: 'بغداد',
    nameEn: 'Baghdad',
    mountains: [[1, 2], [4, 1]],
    barricades: [[2, 4], [3, 1]],
    oases: [[0, 3], [4, 4]],
    fortresses: [[0, 5], [5, 0], [5, 5]],
    storms: [[2, 2]],
    prayers: [[1, 0], [3, 4]],
    traps: [[1, 3], [4, 2]],
    surprises: [[1, 1], [3, 2], [5, 3]],
    encPool: [0, 1, 2, 6],
    enemies: [
      {
        r: 0, c: 2, kind: 'army', role: 'skirmisher', power: 13, rewardDinars: 15, rewardPower: 2,
        nameAr: 'رماة كمين السراب', nameEn: 'Mirage Archers',
        storyWinAr: 'تقدّم فرسان المعسكر تحت جنح الفجر، فطوّقوا رماة السراب عند التل الرملي وأجبروهم على الاستسلام.',
        storyWinEn: 'Camp riders flanked the Mirage Archers at dawn, forcing their surrender.',
        storyLoseAr: 'أمطرنا رماة السراب بالسهام من فوق الكثبان، فتراجعت الطليعة لإعادة التنظيم.',
        storyLoseEn: 'Mirage Archers rained arrows from the dunes, forcing our vanguard to regroup.',
      },
      {
        r: 2, c: 0, kind: 'monster', role: 'beast', power: 16, rewardDinars: 20, rewardPower: 3,
        nameAr: 'عقرب الكثبان العملاق', nameEn: 'Giant Dune Scorpion',
        storyWinAr: 'انقضّت كتيبة الرماح على درع العقرب الصخري، وتمكنت من تحطيم مخلبه وفتح الطريق نحو الجنوب.',
        storyWinEn: 'Spearmen struck the Giant Dune Scorpion’s shell, shattering its claw and opening the south pass.',
        storyLoseAr: 'أطلق الوحش سحابة غبار خانقة أربكت الصفوف، فتراجعت الكتيبة.',
        storyLoseEn: 'The beast whipped up a blinding dust cloud, forcing a retreat.',
      },
      {
        r: 1, c: 4, kind: 'army', role: 'raider', power: 17, rewardDinars: 22, rewardPower: 3,
        nameAr: 'فرسان الغارة الليلية', nameEn: 'Night Raid Cavalry',
        storyWinAr: 'صدّت رماحنا هجوم فرسان الغارة وشتّتت صفوفهم قبل أن يصلوا إلى خطوط الإمداد.',
        storyWinEn: 'Our spearmen broke the Night Raid Cavalry before they could reach our supply lines.',
        storyLoseAr: 'التفّ فرسان الغارة بسرعة حول جناحنا؛ ارفع قوة الجيش أو ابنِ برج مراقبة.',
        storyLoseEn: 'The raiders outflanked our wing; raise Army Power or build a Watchtower.',
      },
      {
        r: 3, c: 3, kind: 'army', role: 'legion', power: 20, rewardDinars: 25, rewardPower: 3,
        nameAr: 'فيلق الحديد الشرقي', nameEn: 'Eastern Iron Legion',
        storyWinAr: 'في معركة ضارية وسط الكثبان، اخترقت قواتنا قلب فيلق الحديد وكسرت رايتهم.',
        storyWinEn: 'In a fierce clash, our forces pierced the Iron Legion’s center and broke their banner.',
        storyLoseAr: 'تراسّت صفوف فيلق الحديد كالجدار؛ نحتاج لمزيد من القوة والتوازن المعنوي.',
        storyLoseEn: 'The Iron Legion held their shield wall; we need more Power and Morale.',
      },
      {
        r: 4, c: 0, kind: 'army', role: 'skirmisher', power: 19, rewardDinars: 22, rewardPower: 3,
        nameAr: 'كشّافة الوادي الغربي', nameEn: 'West Valley Skirmishers',
        storyWinAr: 'باغتت قواتنا كشّافة الوادي واستولت على خرائطهم ومؤونتهم.',
        storyWinEn: 'Our troops ambushed the West Valley Skirmishers and seized their rations.',
        storyLoseAr: 'انسحبنا أمام وابل النبال؛ عزّز صفوفك قبل العودة.',
        storyLoseEn: 'We withdrew under heavy arrow fire; reinforce before returning.',
      },
      {
        r: 4, c: 5, kind: 'monster', role: 'beast', power: 23, rewardDinars: 30, rewardPower: 4,
        nameAr: 'حارس البوابة الضاري', nameEn: 'Rampart Sand Beast',
        storyWinAr: 'استُدرج الوحش الضاري إلى كمينٍ محكم من السهام المشتعلة قبل بوابة الحصن، فسقط منهكاً.',
        storyWinEn: 'We lured the Sand Beast into a blazing arrow ambush before the fortress gate.',
        storyLoseAr: 'زأر الوحش أمام أسوار الحصن وصدّ طليعتنا. زد قوة الجيش أولاً!',
        storyLoseEn: 'The beast roared before the fortress walls and drove back our vanguard!',
      },
    ],
  },
  {
    id: 'samarkand',
    nameAr: 'سمرقند',
    nameEn: 'Samarkand',
    mountains: [[1, 1], [3, 3]],
    barricades: [[1, 4], [4, 2]],
    oases: [[0, 2], [2, 5], [5, 2]],
    fortresses: [[0, 5], [4, 5], [5, 1]],
    storms: [[2, 2], [3, 4]],
    prayers: [[1, 0], [2, 4]],
    traps: [[1, 3], [4, 0]],
    surprises: [[0, 4], [3, 1], [5, 4]],
    encPool: [1, 2, 3, 4],
    enemies: [
      {
        r: 0, c: 3, kind: 'army', role: 'skirmisher', power: 14, rewardDinars: 18, rewardPower: 2,
        nameAr: 'رماة الممر الشمالي', nameEn: 'Northern Pass Archers',
        storyWinAr: 'التفت فرقة الفرسان حول الممر الشمالي وفاجأت الرماة، ففرّت فلولهم.',
        storyWinEn: 'Our cavalry outflanked the Northern Pass Archers and routed them.',
        storyLoseAr: 'أمطرنا العدو بالسهام من فوق التلال، فانسحبنا بانتظام.',
        storyLoseEn: 'Enemy archers rained arrows from the ridge, forcing an orderly withdrawal.',
      },
      {
        r: 2, c: 1, kind: 'monster', role: 'beast', power: 17, rewardDinars: 22, rewardPower: 3,
        nameAr: 'ذئب العواصف الأسود', nameEn: 'Black Storm Wolf',
        storyWinAr: 'طوّقت كتيبة الحراسة ذئب العواصف بين الصخور وأردته صريعاً.',
        storyWinEn: 'Our guard detachment cornered the Black Storm Wolf among the crags and slew it.',
        storyLoseAr: 'هاجم الذئب بسرعة خاطفة وسط الضباب وأجبر طليعتنا على التراجع.',
        storyLoseEn: 'The wolf struck with lightning speed through the mist and pushed our scouts back.',
      },
      {
        r: 1, c: 5, kind: 'army', role: 'raider', power: 19, rewardDinars: 24, rewardPower: 3,
        nameAr: 'سواري السهوب', nameEn: 'Steppe Raiders',
        storyWinAr: 'أوقفت سواتر الأبراج اندفاع سواري السهوب وانقلب السحر عليهم.',
        storyWinEn: 'Our fortified line halted the Steppe Raiders and shattered their charge.',
        storyLoseAr: 'أغار السواري بسرعة على جناحنا؛ ابنِ برج مراقبة لحماية الجبهة.',
        storyLoseEn: 'Steppe Raiders struck fast; build a Watchtower to guard the flank.',
      },
      {
        r: 3, c: 5, kind: 'army', role: 'legion', power: 22, rewardDinars: 25, rewardPower: 3,
        nameAr: 'حرس القلعة الحمراء', nameEn: 'Red Citadel Guard',
        storyWinAr: 'بعد قتال متلاحم عند مشارف سمرقند، سقطت راية الحرس الأحمر وانفتح الطريق.',
        storyWinEn: 'After close-quarters combat outside Samarkand, the Red Guard fell.',
        storyLoseAr: 'دافع الحرس الأحمر باستماتة؛ ابنِ أبراج مراقبة لتعزيز قوة الهجوم.',
        storyLoseEn: 'The Red Guard defended fiercely; build Watchtowers to strengthen your assault.',
      },
      {
        r: 4, c: 1, kind: 'monster', role: 'beast', power: 20, rewardDinars: 25, rewardPower: 3,
        nameAr: 'تنين الرمال الصخري', nameEn: 'Crag Sand Wyrm',
        storyWinAr: 'دكّت المقاليع جحر التنين الصخري قبل أن ينقضّ على الجنود، وتهاوى الوحش.',
        storyWinEn: 'Siege slings pounded the Wyrm’s lair before it could strike, bringing it down.',
        storyLoseAr: 'هزّ التنين الأرض من تحت أقدام الجنود، فاضطررنا للتراجع.',
        storyLoseEn: 'The Wyrm shook the ground beneath our ranks, forcing a retreat.',
      },
      {
        r: 5, c: 0, kind: 'army', role: 'raider', power: 18, rewardDinars: 20, rewardPower: 3,
        nameAr: 'مغيرو الأطراف', nameEn: 'Border Marauders',
        storyWinAr: 'نجحت الكتيبة في تطهير الطرف الجنوبي من مغيري الأطراف.',
        storyWinEn: 'Our battalion cleared the southern border of Marauders.',
        storyLoseAr: 'تراجع الجنود بعد اشتباكٍ خاطف مع المغيرين.',
        storyLoseEn: 'Troops pulled back after a sharp skirmish with the Marauders.',
      },
    ],
  },
  {
    id: 'sahara',
    nameAr: 'الصحراء',
    nameEn: 'Sahara',
    mountains: [[1, 2], [2, 1], [3, 4]],
    barricades: [[2, 3], [4, 3]],
    oases: [[0, 4], [4, 0], [5, 3]],
    fortresses: [[0, 5], [5, 0], [5, 5]],
    storms: [[1, 4], [3, 1], [4, 4]],
    prayers: [[1, 0], [2, 5]],
    traps: [[1, 3], [3, 2]],
    surprises: [[0, 3], [2, 2], [5, 2]],
    encPool: [0, 2, 5, 7],
    enemies: [
      {
        r: 0, c: 2, kind: 'army', role: 'skirmisher', power: 15, rewardDinars: 20, rewardPower: 2,
        nameAr: 'غزاة الكثبان', nameEn: 'Dune Raiders',
        storyWinAr: 'باغتت قواتنا معسكر الغزاة وقت الظهيرة وشتتت شملهم.',
        storyWinEn: 'Our troops ambushed the Dune Raiders at noon and scattered them.',
        storyLoseAr: 'نصب الغزاة كميناً سريعاً في الرمال العميقة، فتراجعنا بأقل خسائر.',
        storyLoseEn: 'The raiders sprang a swift ambush in deep sand; we pulled back.',
      },
      {
        r: 3, c: 0, kind: 'monster', role: 'beast', power: 19, rewardDinars: 24, rewardPower: 3,
        nameAr: 'أفعى الصحراء الكبرى', nameEn: 'Great Desert Basilisk',
        storyWinAr: 'استخدم الجنود الدروع العاكسة لإرباك الأفعى الكبرى ثم وجّهوا الضربة القاضية.',
        storyWinEn: 'Soldiers used polished shields to dazzle the Great Basilisk before striking.',
        storyLoseAr: 'انزلقت الأفعى بين الكثبان وأفلتت من حصارنا.',
        storyLoseEn: 'The Basilisk slipped through our encirclement.',
      },
      {
        r: 1, c: 5, kind: 'army', role: 'raider', power: 21, rewardDinars: 26, rewardPower: 3,
        nameAr: 'فرسان العاصفة', nameEn: 'Tempest Riders',
        storyWinAr: 'صمدت صفوفنا أمام عاصفة الفرسان وأسرت قادتهم.',
        storyWinEn: 'Our ranks withstood the Tempest Riders and captured their leaders.',
        storyLoseAr: 'ضرب فرسان العاصفة جناحنا بقوة؛ ارفع القوة والروح المعنوية.',
        storyLoseEn: 'Tempest Riders struck hard; boost Army Power and Morale.',
      },
      {
        r: 2, c: 4, kind: 'army', role: 'legion', power: 23, rewardDinars: 30, rewardPower: 4,
        nameAr: 'لواء العاصفة المدرع', nameEn: 'Storm Armored Brigade',
        storyWinAr: 'اقتحمت كتائبنا خط الدفاع المدرع واستولت على خزينة اللواء.',
        storyWinEn: 'Our battalions breached the armored line and captured the brigade treasury.',
        storyLoseAr: 'دروع اللواء صلبة للغاية؛ ارفع قوة جيشك ثم عد لمنازلتهم.',
        storyLoseEn: 'Their armor is too thick; raise Army Power before engaging again.',
      },
      {
        r: 4, c: 1, kind: 'army', role: 'skirmisher', power: 20, rewardDinars: 24, rewardPower: 3,
        nameAr: 'قنّاصة الواحة', nameEn: 'Oasis Sharpshooters',
        storyWinAr: 'تمكّنت قواتنا من الالتفاف على قنّاصة الواحة وتطهير المعبر.',
        storyWinEn: 'Our forces flanked the Oasis Sharpshooters and cleared the pass.',
        storyLoseAr: 'أعاق القنّاصة تقدمنا؛ استعد للالتفاف بقوة أكبر.',
        storyLoseEn: 'Sharpshooters stalled our advance; prepare a stronger push.',
      },
      {
        r: 4, c: 5, kind: 'monster', role: 'beast', power: 25, rewardDinars: 35, rewardPower: 4,
        nameAr: 'عملاق الواحة الحجري', nameEn: 'Stone Oasis Colossus',
        storyWinAr: 'تضافرت سهام الأبراج مع هجوم المشاة لتفكيك مفاصل العملاق الحجري.',
        storyWinEn: 'Tower volleys and infantry charges shattered the Stone Colossus.',
        storyLoseAr: 'ألقى العملاق صخوراً ضخمة أوقفت زحفنا؛ نحتاج لمزيد من القوة.',
        storyLoseEn: 'The Colossus hurled massive boulders that halted our march.',
      },
    ],
  },
];

export function isPassableForLink(type: OGTileType): boolean {
  return (
    type === 'citadel' ||
    type === 'outpost' ||
    type === 'guard' ||
    type === 'well' ||
    type === 'oasis' ||
    type === 'fortress' ||
    type === 'liberated' ||
    type === 'prayer_active'
  );
}

export function getMoralePowerMod(morale: number): number {
  if (morale >= 75) return 2;
  if (morale < 40) return -3;
  return 0;
}

export function createInitialGrid(mapIndex: number): OGCell[][] {
  const safeIndex = Math.max(0, Math.min(OG_MAPS.length - 1, mapIndex));
  const map = OG_MAPS[safeIndex];
  const grid: OGCell[][] = [];
  for (let r = 0; r < OG_GRID_SIZE; r++) {
    const row: OGCell[] = [];
    for (let c = 0; c < OG_GRID_SIZE; c++) {
      row.push({ r, c, type: 'desert', connected: false, protected: false, enemy: null });
    }
    grid.push(row);
  }
  grid[0][0].type = 'citadel';
  map.mountains.forEach(([r, c]) => { grid[r][c].type = 'mountain'; });
  map.barricades.forEach(([r, c]) => { grid[r][c].type = 'barricade'; });
  map.oases.forEach(([r, c]) => { grid[r][c].type = 'oasis'; });
  map.fortresses.forEach(([r, c]) => { grid[r][c].type = 'fortress'; });
  map.storms.forEach(([r, c]) => { grid[r][c].type = 'storm'; });
  map.prayers.forEach(([r, c]) => { grid[r][c].type = 'prayer'; });
  map.traps.forEach(([r, c]) => { grid[r][c].type = 'trap'; });
  map.surprises.forEach(([r, c]) => { grid[r][c].type = 'surprise'; });
  map.enemies.forEach((e) => {
    grid[e.r][e.c].type = e.kind;
    grid[e.r][e.c].enemy = {
      kind: e.kind,
      role: e.role,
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

export function cloneGrid(grid: OGCell[][]): OGCell[][] {
  return grid.map((row) =>
    row.map((cell) => ({
      ...cell,
      enemy: cell.enemy ? { ...cell.enemy } : null,
    }))
  );
}

export function recomputeCampaignNetwork(
  grid: OGCell[][],
  morale: number,
  bonusPower: number,
  alliance: OGAllianceState | null
): { armyPower: number; linkedForts: number } {
  let basePower = 15 + bonusPower + getMoralePowerMod(morale) + (alliance ? alliance.bonus : 0);

  for (let r = 0; r < OG_GRID_SIZE; r++) {
    for (let c = 0; c < OG_GRID_SIZE; c++) {
      grid[r][c].connected = false;
      grid[r][c].protected = false;
      if (grid[r][c].type === 'outpost') basePower += 3;
      if (grid[r][c].type === 'guard') basePower += 2;
    }
  }

  for (let r = 0; r < OG_GRID_SIZE; r++) {
    for (let c = 0; c < OG_GRID_SIZE; c++) {
      if (grid[r][c].type === 'guard' || grid[r][c].type === 'citadel') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < OG_GRID_SIZE && nc >= 0 && nc < OG_GRID_SIZE) {
              grid[nr][nc].protected = true;
            }
          }
        }
      }
    }
  }

  const queue: Array<[number, number]> = [[0, 0]];
  grid[0][0].connected = true;
  const dirs: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length > 0) {
    const [cr, cc] = queue.shift()!;
    for (const [dr, dc] of dirs) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (
        nr >= 0 &&
        nr < OG_GRID_SIZE &&
        nc >= 0 &&
        nc < OG_GRID_SIZE &&
        !grid[nr][nc].connected &&
        isPassableForLink(grid[nr][nc].type)
      ) {
        grid[nr][nc].connected = true;
        queue.push([nr, nc]);
      }
    }
  }

  let linkedForts = 0;
  for (let r = 0; r < OG_GRID_SIZE; r++) {
    for (let c = 0; c < OG_GRID_SIZE; c++) {
      if (grid[r][c].type === 'fortress' && grid[r][c].connected) linkedForts++;
    }
  }

  return { armyPower: Math.max(1, basePower), linkedForts };
}

export function hasAdjacentConnected(grid: OGCell[][], r: number, c: number): boolean {
  const dirs: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < OG_GRID_SIZE && nc >= 0 && nc < OG_GRID_SIZE && grid[nr][nc].connected) {
      return true;
    }
  }
  return false;
}

export function computeCampaignYields(grid: OGCell[][]): {
  dinars: number;
  water: number;
  morale: number;
} {
  let dYield = 10;
  let wYield = 0;
  let mYield = 0;
  for (let r = 0; r < OG_GRID_SIZE; r++) {
    for (let c = 0; c < OG_GRID_SIZE; c++) {
      const cell = grid[r][c];
      if (!cell.connected) continue;
      if (cell.type === 'outpost') dYield += 10;
      if (cell.type === 'well' || cell.type === 'oasis') wYield += 2;
      if (cell.type === 'fortress') dYield += 8;
      if (cell.type === 'prayer_active') mYield += 4;
    }
  }
  return { dinars: dYield, water: wYield - 1, morale: mYield };
}

export interface OGBattleResult {
  outcome: 'decisive' | 'hard' | 'retreat';
  dinarDelta: number;
  waterDelta: number;
  moraleDelta: number;
  bonusPowerDelta: number;
  remainingEnemyPower: number;
  moraleMitigationPct: number;
}

/**
 * Computes military power attrition from an enemy, trap, raid, or storm.
 * Higher morale significantly reduces army power loss.
 */
export function computeHazardPowerLoss(
  hazardPower: number,
  moraleBefore: number,
  severity = 0.3
): number {
  const safeMorale = Math.max(0, Math.min(100, moraleBefore));
  const moraleFactor = Math.max(0.28, 1 - safeMorale / 140);
  return Math.max(1, Math.round(Math.max(1, hazardPower) * severity * moraleFactor));
}

export function getMoraleMitigationPct(moraleBefore: number): number {
  const safeMorale = Math.max(0, Math.min(100, moraleBefore));
  const moraleFactor = Math.max(0.28, 1 - safeMorale / 140);
  return Math.round((1 - moraleFactor) * 100);
}

export function resolveBattleOutcome(
  yourPower: number,
  enemy: OGEnemy,
  dinars: number,
  water: number,
  moraleBefore: number
): OGBattleResult {
  const gap = enemy.power - yourPower;
  const moraleSave = Math.floor(moraleBefore / 25);
  const moraleMitigationPct = getMoraleMitigationPct(moraleBefore);

  if (gap <= 0) {
    const waterCost = moraleBefore >= 75 || gap <= -4 ? 0 : 1;
    const moraleFatigue = Math.max(4, Math.round(12 * (1 - Math.min(100, moraleBefore) / 180)));
    const powerLoss = computeHazardPowerLoss(enemy.power, moraleBefore, 0.28);
    return {
      outcome: 'decisive',
      dinarDelta: enemy.rewardDinars,
      waterDelta: waterCost === 0 ? 0 : -waterCost,
      moraleDelta: -moraleFatigue,
      bonusPowerDelta: -powerLoss,
      remainingEnemyPower: 0,
      moraleMitigationPct,
    };
  }

  const hardDinars = Math.max(0, gap * 2 - moraleSave * 2);
  const hardWater = Math.max(1, Math.ceil(gap / 3) - (moraleBefore >= 75 ? 1 : 0));
  const hardMorale = Math.max(8, 8 + gap * 2 - moraleSave * 2);
  const hardPowerLoss = Math.max(
    computeHazardPowerLoss(enemy.power, moraleBefore, 0.28) + 1,
    computeHazardPowerLoss(enemy.power, moraleBefore, 0.45)
  );

  if (gap <= 6 && dinars >= hardDinars && water >= hardWater) {
    return {
      outcome: 'hard',
      dinarDelta: -hardDinars,
      waterDelta: -hardWater,
      moraleDelta: -hardMorale,
      bonusPowerDelta: -hardPowerLoss,
      remainingEnemyPower: 0,
      moraleMitigationPct,
    };
  }

  const wLoss = Math.max(1, Math.ceil(gap / 4) - (moraleBefore >= 75 ? 1 : 0));
  const mLoss = Math.max(12, 10 + Math.min(14, gap) - moraleSave * 2);
  const retreatPowerLoss = Math.max(
    hardPowerLoss + 1,
    computeHazardPowerLoss(enemy.power, moraleBefore, 0.58)
  );
  return {
    outcome: 'retreat',
    dinarDelta: 0,
    waterDelta: -wLoss,
    moraleDelta: -mLoss,
    bonusPowerDelta: -retreatPowerLoss,
    remainingEnemyPower: Math.max(4, gap),
    moraleMitigationPct,
  };
}

export function getBattleHeroImage(enemy: OGEnemy): string {
  if (enemy.kind === 'monster') return OG_IMAGES.battleMonster;
  if (enemy.role === 'skirmisher') return OG_IMAGES.battleArchers;
  if (enemy.role === 'raider') return OG_IMAGES.battleRaiders;
  return OG_IMAGES.battleLegion;
}
