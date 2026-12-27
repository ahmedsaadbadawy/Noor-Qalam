import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { CaravanTileIcon } from '../components/CaravanTileIcon';
import { playSound } from '../utils/sound';
import {
  CC_GRID_SIZE,
  CC_INITIAL_CARGO,
  CC_INITIAL_DINARS,
  CC_INITIAL_REP,
  CC_MAPS,
  CC_MAX_TURNS,
  CCCell,
  CCContractState,
  CCEnemy,
  CCTool,
  cloneCaravanGrid,
  computeCaravanYields,
  computeEscortAttrition,
  createInitialCaravanGrid,
  hasAdjacentCaravanLink,
  recomputeCaravanNetwork,
  resolveCaravanBattle,
} from '../utils/caravanCommanderRules';

interface TradeChoice {
  labelAr: string;
  labelEn: string;
  costDinars?: number;
  costCargo?: number;
  run: (ctx: {
    isAr: boolean;
    dinars: number;
    cargo: number;
    reputation: number;
    bonusPower: number;
    contract: CCContractState | null;
  }) => {
    text: string;
    dinars: number;
    cargo: number;
    reputation: number;
    bonusPower: number;
    contract: CCContractState | null;
    positive: boolean;
  };
}

interface TradeEncounterDef {
  id: string;
  img: string;
  icon: string;
  badgeAr: string;
  badgeEn: string;
  subAr: string;
  subEn: string;
  titleAr: string;
  titleEn: string;
  storyAr: string;
  storyEn: string;
  choices: TradeChoice[];
}

interface BattleModalState {
  enemy: CCEnemy;
  outcome: 'decisive' | 'hard' | 'retreat';
  yourPower: number;
  enemyPower: number;
  lootItems: Array<{ value: string; unit: string }>;
  fieldStatusText: string;
}

interface EncounterModalState {
  img: string;
  icon: string;
  badge: string;
  subtitle: string;
  title: string;
  story: string;
  choices: TradeChoice[];
  outcomeText: string | null;
  cellCoords: [number, number] | null;
}

const CC_IMAGES = {
  card: '/src/assets/images/caravan_commander_card_1798400766017.jpg',
  bandit: '/src/assets/images/og_battle_raiders_1798395815027.jpg',
  toll: '/src/assets/images/og_battle_legion_1798395812985.jpg',
  beast: '/src/assets/images/og_battle_monster_1798395815257.jpg',
  trap: '/src/assets/images/og_trap_ambush_1798395816193.jpg',
  charity: '/src/assets/images/og_enc_charity_1798395832822.jpg',
  stranger: '/src/assets/images/og_enc_stranger_1798395833030.jpg',
  scales: '/src/assets/images/og_enc_amanah_1798395833551.jpg',
  scholar: '/src/assets/images/khwarizmi_astrolabe_geometry_1798398697586.jpg',
  guild: '/src/assets/images/og_enc_alliance_1798395833730.jpg',
} as const;

const ENCOUNTERS: TradeEncounterDef[] = [
  {
    id: 'honest_scales',
    img: CC_IMAGES.scales,
    icon: 'balance',
    badgeAr: 'اختبار أمانة',
    badgeEn: 'Fair Scales',
    subAr: 'العدل في الكيل والميزان',
    subEn: 'Equity in Weight & Trade',
    titleAr: 'صفقة حريرٍ بأوزانٍ مائلة',
    titleEn: 'Silk Deal with Tilted Scales',
    storyAr:
      'عرض سمسارٌ غريبٌ أن يبيعكم حمولات حريرٍ ثمينة، لكنه همس بأن الميزان يميل لصالح القافلة على حساب البائع الضعيف. أتُقيم القسط أم تغضّ الطرف؟',
    storyEn:
      'A broker offers precious silk bales at a hidden profit because his scales are tilted against a weary merchant. Will you uphold fair measure or look away?',
    choices: [
      {
        labelAr: 'تصحيح الميزان وإعطاء البائع حقه كاملاً (-6 دنانير)',
        labelEn: 'Correct the Scales & Pay Fairly (-6 Dinars)',
        costDinars: 6,
        run: (c) => ({
          text: c.isAr
            ? 'انبهر التجار بصدق القافلة، فأقبلت الخانات على معاملتكم (+18 ديناراً، +20% سمعة، +2 قوة حراسة).'
            : 'Merchants praised your integrity and flocked to trade (+18 Dinars, +20% Reputation, +2 Escort Power).',
          dinars: c.dinars - 6 + 18,
          cargo: c.cargo,
          reputation: Math.min(100, c.reputation + 20),
          bonusPower: c.bonusPower + 2,
          contract: c.contract,
          positive: true,
        }),
      },
      {
        labelAr: 'قبول الصفقة الناقصة دون تدخّل',
        labelEn: 'Accept the Skewed Deal Quietly',
        run: (c) => ({
          text: c.isAr
            ? 'ربحتم مالاً عاجلاً لكن شاع الخبر في الأسواق فتراجعت ثقة التجار (+12 ديناراً، -15% سمعة).'
            : 'Quick coin gained, but whispers hurt caravan trust (+12 Dinars, -15% Reputation).',
          dinars: c.dinars + 12,
          cargo: c.cargo,
          reputation: Math.max(0, c.reputation - 15),
          bonusPower: c.bonusPower,
          contract: c.contract,
          positive: false,
        }),
      },
    ],
  },
  {
    id: 'suspicious_guide',
    img: CC_IMAGES.stranger,
    icon: 'person_search',
    badgeAr: 'مفترق طرق',
    badgeEn: 'Roadside Choice',
    subAr: 'الدليل المجهول',
    subEn: 'The Veiled Path-Guide',
    titleAr: 'مسافرٌ ملثّم يعرض طريقاً مختصراً',
    titleEn: 'A Veiled Guide Offers a Shortcut',
    storyAr:
      'أوقف القافلة مسافرٌ غريبُ الملامح يعرض اختصاراً جبلياً إلى قافلة بهاراتٍ منسية، لكن الحرس يشكون في نواياه. ماذا تقرر؟',
    storyEn:
      'A veiled traveler offers a mountain shortcut toward stranded spice wagons, yet escorts suspect an ambush. What will you do?',
    choices: [
      {
        labelAr: 'السير معه بحذر ومكافأته (-5 دنانير)',
        labelEn: 'Follow Cautiously (-5 Dinars)',
        costDinars: 5,
        run: (c) => {
          if (Math.random() < 0.52) {
            return {
              text: c.isAr
                ? 'أرشدكم بصدقٍ إلى ركاب بهارات ومياه صافية (+22 ديناراً، +2 مؤونة، +10% سمعة).'
                : 'He guided you honestly to fresh water and spice chests (+22 Dinars, +2 Cargo, +10% Reputation).',
              dinars: c.dinars - 5 + 22,
              cargo: c.cargo + 2,
              reputation: Math.min(100, c.reputation + 10),
              bonusPower: c.bonusPower,
              contract: c.contract,
              positive: true,
            };
          }
          const loss = computeEscortAttrition(10, c.reputation, 0.42);
          return {
            text: c.isAr
              ? `مكيدة! استدرجكم إلى كمين لصوصٍ وفرّ (-10 دنانير، -1 مؤونة، -${loss} قوة حراسة، -10% سمعة).`
              : `Trap! He lured escorts into an ambush (-10 Dinars, -1 Cargo, -${loss} Escort Power, -10% Reputation).`,
            dinars: Math.max(0, c.dinars - 5 - 10),
            cargo: Math.max(0, c.cargo - 1),
            reputation: Math.max(0, c.reputation - 10),
            bonusPower: Math.max(-14, c.bonusPower - loss),
            contract: c.contract,
            positive: false,
          };
        },
      },
      {
        labelAr: 'توقيفه ومواجهته فوراً درءاً للكمين',
        labelEn: 'Confront & Detain Him Now',
        run: (c) => {
          if (Math.random() < 0.65) {
            return {
              text: c.isAr
                ? 'حزمٌ صائب! كشفتم متواطئاً مع قُطّاع الطرق ومنعتم كميناً مؤكداً (+14 ديناراً، +10% سمعة).'
                : 'Decisive action! You foiled a brigand scout and prevented a raid (+14 Dinars, +10% Reputation).',
              dinars: c.dinars + 14,
              cargo: c.cargo,
              reputation: Math.min(100, c.reputation + 10),
              bonusPower: c.bonusPower,
              contract: c.contract,
              positive: true,
            };
          }
          const loss = computeEscortAttrition(6, c.reputation, 0.35);
          return {
            text: c.isAr
              ? `كان دليلاً بريئاً يخشى اللصوص؛ خفّ التوتر لكن أُنهك الحرس (-${loss} قوة، -6% سمعة).`
              : `He turned out harmless; minor scuffle tired escorts (-${loss} Power, -6% Reputation).`,
            dinars: c.dinars,
            cargo: c.cargo,
            reputation: Math.max(0, c.reputation - 6),
            bonusPower: Math.max(-14, c.bonusPower - loss),
            contract: c.contract,
            positive: false,
          };
        },
      },
      {
        labelAr: 'شكره ومتابعة الطريق الرئيسي بأمان (0 دنانير)',
        labelEn: 'Decline & Keep Main Road (0 Dinars)',
        run: (c) => ({
          text: c.isAr
            ? 'آثرتم السلامة وبقيت القافلة على الطريق المأمون (+4% سمعة).'
            : 'Safety first — the caravan kept smoothly along the main track (+4% Reputation).',
          dinars: c.dinars,
          cargo: c.cargo,
          reputation: Math.min(100, c.reputation + 4),
          bonusPower: c.bonusPower,
          contract: c.contract,
          positive: true,
        }),
      },
    ],
  },
  {
    id: 'scholar_escort',
    img: CC_IMAGES.scholar,
    icon: 'menu_book',
    badgeAr: 'حماية العلم',
    badgeEn: 'Scholar Escort',
    subAr: 'قافلة الكتب والأسطرلاب',
    subEn: 'Books & Astrolabe Convoy',
    titleAr: 'طلّاب علمٍ تقطّعت بهم السبل',
    titleEn: 'Stranded Scholars with Manuscripts',
    storyAr:
      'التقيتم بركبٍ من العلماء والرحّالة يحملون مخطوطاتٍ وآلاتٍ فلكيةً وقد نفد ماؤهم وزادهم. أيرافقهم حرسكم ويُقاسموهم المؤونة؟',
    storyEn:
      'You meet traveling scholars safeguarding precious astrolabes and manuscripts with empty waterskins. Will you share rations and escort them?',
    choices: [
      {
        labelAr: 'مقاسمتهم الزاد وحمايتهم حتى السوق (-1 مؤونة)',
        labelEn: 'Share Cargo & Escort (-1 Cargo)',
        costCargo: 1,
        run: (c) => ({
          text: c.isAr
            ? 'كافأوكم بخرائط فلكية دقيقةٍ اختصرت المسير وأشعلت همّة الحرس (+3 قوة حراسة، +18% سمعة).'
            : 'They gifted accurate star-charts that guided escorts (+3 Escort Power, +18% Reputation).',
          dinars: c.dinars,
          cargo: c.cargo - 1,
          reputation: Math.min(100, c.reputation + 18),
          bonusPower: c.bonusPower + 3,
          contract: c.contract,
          positive: true,
        }),
      },
      {
        labelAr: 'إمدادهم بدنانير للطريق (-8 دنانير)',
        labelEn: 'Gift Travel Coins (-8 Dinars)',
        costDinars: 8,
        run: (c) => ({
          text: c.isAr
            ? 'دعوا للقافلة بالبركة وذكروا فضلكم في كل خان (+16% سمعة، +1 قوة حراسة).'
            : 'They praised your generosity across every inn (+16% Reputation, +1 Escort Power).',
          dinars: c.dinars - 8,
          cargo: c.cargo,
          reputation: Math.min(100, c.reputation + 16),
          bonusPower: c.bonusPower + 1,
          contract: c.contract,
          positive: true,
        }),
      },
    ],
  },
  {
    id: 'guild_pact',
    img: CC_IMAGES.guild,
    icon: 'handshake',
    badgeAr: 'ميثاق تجاري',
    badgeEn: 'Guild Pact',
    subAr: 'حلف القوافل العابر',
    subEn: 'Caravan Guild Contract',
    titleAr: 'قافلةٌ مجاورة تعرض عهد حماية',
    titleEn: 'Neighboring Guild Proposes Pact',
    storyAr:
      'يعرض زعيم قافلةٍ مجاورة توقيع ميثاق حمايةٍ لمدّة 3 أدوار مقابل 12 ديناراً لردع قطاع الطرق. هل تعقدون الميثاق؟',
    storyEn:
      'A rival guild offers a 3-turn shared guard contract for 12 Dinars. Yet desert pacts can hold steady or falter!',
    choices: [
      {
        labelAr: 'إبرام عقد المرافقة (-12 ديناراً)',
        labelEn: 'Sign Escort Contract (-12 Dinars)',
        costDinars: 12,
        run: (c) => ({
          text: c.isAr
            ? 'انضمّ خيّالة المرافقة (+5 قوة حراسة لـ 3 أدوار) لمؤازرة القافلة!'
            : 'Guild outriders joined your flanks (+5 Escort Power for 3 turns)!',
          dinars: c.dinars - 12,
          cargo: c.cargo,
          reputation: c.reputation,
          bonusPower: c.bonusPower,
          contract: {
            turnsLeft: 3,
            honest: Math.random() < 0.65,
            bonus: 5,
            breakAt: Math.floor(Math.random() * 3),
          },
          positive: true,
        }),
      },
      {
        labelAr: 'الاعتماد على حرسنا الذاتي (مجاناً)',
        labelEn: 'Rely on Our Own Escort (Free)',
        run: (c) => ({
          text: c.isAr
            ? 'رفعت الثقة بالنفس معنويات التجار والحرس (+8% سمعة).'
            : 'Self-reliance lifted merchant confidence (+8% Reputation).',
          dinars: c.dinars,
          cargo: c.cargo,
          reputation: Math.min(100, c.reputation + 8),
          bonusPower: c.bonusPower,
          contract: c.contract,
          positive: true,
        }),
      },
    ],
  },
  {
    id: 'pilgrim_charity',
    img: CC_IMAGES.charity,
    icon: 'volunteer_activism',
    badgeAr: 'بركة الصدقة',
    badgeEn: 'Roadside Charity',
    subAr: 'سقاية عابر السبيل',
    subEn: 'Aiding Weary Wayfarers',
    titleAr: 'أسرةٌ منقطعة عند أطراف الدرب',
    titleEn: 'Weary Wayfarers by the Trail',
    storyAr: 'ركبٌ فقيرٌ أضاع راحلته ويناشد القافلة بشربة ماء أو دراهم تعينه على العودة لدياره.',
    storyEn: 'Stranded travelers ask for water or travel coins to reach safety.',
    choices: [
      {
        labelAr: 'بذل العون والكرم (-8 دنانير)',
        labelEn: 'Give Generous Aid (-8 Dinars)',
        costDinars: 8,
        run: (c) => ({
          text: c.isAr
            ? 'طابت النفوس بصدقة الخفاء وشاعت أخبار كرمكم في الأسواق (+18% سمعة، +2 قوة حراسة).'
            : 'Generosity echoed across the bazaars (+18% Reputation, +2 Escort Power).',
          dinars: c.dinars - 8,
          cargo: c.cargo,
          reputation: Math.min(100, c.reputation + 18),
          bonusPower: c.bonusPower + 2,
          contract: c.contract,
          positive: true,
        }),
      },
      {
        labelAr: 'الاعتذار بلطف والدعاء لهم (0 دنانير)',
        labelEn: 'Kind Word & Move On (0 Dinars)',
        run: (c) => ({
          text: c.isAr
            ? 'تقبّلوا اعتذاركم بكلمةٍ طيبة، واستمر سير القافلة (+3% سمعة).'
            : 'A gracious word brought peace as the caravan rode on (+3% Reputation).',
          dinars: c.dinars,
          cargo: c.cargo,
          reputation: Math.min(100, c.reputation + 3),
          bonusPower: c.bonusPower,
          contract: c.contract,
          positive: true,
        }),
      },
    ],
  },
];

const PROGRESS_KEY = 'caravan_commander_progress_v1';

function loadWonRoutes(): string[] {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const CaravanCommander: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isAr = lang === 'ar';

  const [mapIndex, setMapIndex] = useState(0);
  const [selectedTool, setSelectedTool] = useState<CCTool>('caravanserai');
  const [turn, setTurn] = useState(1);
  const [dinars, setDinars] = useState(CC_INITIAL_DINARS);
  const [cargo, setCargo] = useState(CC_INITIAL_CARGO);
  const [reputation, setReputation] = useState(CC_INITIAL_REP);
  const [bonusPower, setBonusPower] = useState(0);
  const [contract, setContract] = useState<CCContractState | null>(null);
  const [encounterIdx, setEncounterIdx] = useState(0);
  const [wonMaps, setWonMaps] = useState<string[]>(loadWonRoutes);
  const [lastXpAward, setLastXpAward] = useState(0);

  const [grid, setGrid] = useState<CCCell[][]>(() => {
    const g = createInitialCaravanGrid(0);
    recomputeCaravanNetwork(g, CC_INITIAL_REP, 0, null);
    return g;
  });

  const [logs, setLogs] = useState<string[]>(() => [
    isAr
      ? 'انطلقت القافلة من البوابة الرئيسية! مدّ شبكة الخانات لتحرير الأسواق الكبرى الثلاثة.'
      : 'Caravan departed the Main Gate! Link Caravanserais to open all 3 Grand Bazaars.',
  ]);
  const [inspectedCoords, setInspectedCoords] = useState<[number, number] | null>(null);
  const [result, setResult] = useState<'win' | 'lose' | null>(null);
  const [battleModal, setBattleModal] = useState<BattleModalState | null>(null);
  const [encounterModal, setEncounterModal] = useState<EncounterModalState | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  const networkStats = useMemo(() => {
    const copy = cloneCaravanGrid(grid);
    return recomputeCaravanNetwork(copy, reputation, bonusPower, contract);
  }, [contract, bonusPower, grid, reputation]);

  const escortPower = networkStats.escortPower;
  const connectedBazaars = networkStats.connectedBazaars;
  const yields = useMemo(() => computeCaravanYields(grid), [grid]);

  const pushLog = useCallback((msg: string) => {
    setLogs((prev) => [msg, ...prev].slice(0, 14));
  }, []);

  const resetCampaign = useCallback(
    (targetMapIndex: number, currentIsAr = isAr) => {
      const fresh = createInitialCaravanGrid(targetMapIndex);
      recomputeCaravanNetwork(fresh, CC_INITIAL_REP, 0, null);
      setMapIndex(targetMapIndex);
      setGrid(fresh);
      setTurn(1);
      setDinars(CC_INITIAL_DINARS);
      setCargo(CC_INITIAL_CARGO);
      setReputation(CC_INITIAL_REP);
      setBonusPower(0);
      setContract(null);
      setEncounterIdx(0);
      setLastXpAward(0);
      setResult(null);
      setBattleModal(null);
      setEncounterModal(null);
      setInspectedCoords(null);
      setLogs([
        currentIsAr
          ? 'انطلقت القافلة من البوابة الرئيسية! مدّ شبكة الخانات لتحرير الأسواق الكبرى الثلاثة.'
          : 'Caravan departed the Main Gate! Link Caravanserais to open all 3 Grand Bazaars.',
      ]);
    },
    [isAr]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && helpOpen) setHelpOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [helpOpen]);

  const triggerVictory = useCallback(
    (nextMapIdx: number) => {
      const mapId = CC_MAPS[nextMapIdx].id;
      const isFirst = !wonMaps.includes(mapId);
      const xpGain = isFirst ? 120 : 60;
      if (isFirst) {
        const updated = [...wonMaps, mapId];
        setWonMaps(updated);
        try {
          localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
      }
      addXp(xpGain);
      setLastXpAward(xpGain);
      playSound('success');
      setResult('win');
    },
    [addXp, wonMaps]
  );

  const checkVictory = useCallback(
    (targetGrid: CCCell[][], nextRep: number, nextBonus: number, nextContract: CCContractState | null) => {
      const copy = cloneCaravanGrid(targetGrid);
      const { connectedBazaars: bazaars } = recomputeCaravanNetwork(copy, nextRep, nextBonus, nextContract);
      if (bazaars >= 3) {
        triggerVictory(mapIndex);
        return true;
      }
      return false;
    },
    [mapIndex, triggerVictory]
  );

  const commitGrid = useCallback(
    (nextGrid: CCCell[][], nextRep: number, nextBonus: number, nextContract: CCContractState | null) => {
      recomputeCaravanNetwork(nextGrid, nextRep, nextBonus, nextContract);
      setGrid(nextGrid);
      return nextGrid;
    },
    []
  );

  const openSurprise = (cell: CCCell) => {
    const pool = CC_MAPS[mapIndex].encPool;
    const enc = ENCOUNTERS[pool[encounterIdx % pool.length]];
    setEncounterIdx((p) => p + 1);
    playSound('chime');
    setEncounterModal({
      img: enc.img,
      icon: enc.icon,
      badge: isAr ? enc.badgeAr : enc.badgeEn,
      subtitle: isAr ? enc.subAr : enc.subEn,
      title: isAr ? enc.titleAr : enc.titleEn,
      story: isAr ? enc.storyAr : enc.storyEn,
      choices: enc.choices,
      outcomeText: null,
      cellCoords: [cell.r, cell.c],
    });
  };

  const getInspectorText = (cell: CCCell | null): string => {
    if (!cell) {
      return isAr
        ? 'اضغط أو مرّر على أي خانة لمعرفة قوة الخصم أو العائق أو تكلفة البناء.'
        : 'Tap or hover any tile to inspect bandits, hazards, or build costs.';
    }
    if (cell.type === 'gate') {
      return isAr
        ? 'بوابة القافلة — نقطة انطلاق القوافل وحماية 3×3 حولها.'
        : 'Caravan Gate — Dispatch hub protecting its 3×3 vicinity.';
    }
    if (cell.type === 'bazaar') {
      return cell.connected
        ? isAr ? 'سوق كبرى متصلة! تدر +10 دنانير كل دور.' : 'Connected Grand Bazaar! Yields +10 Dinars/turn.'
        : isAr ? 'سوق كبرى محاصرة — مدّ طريق القافلة نحوها لفتحها.' : 'Distant Grand Bazaar — Extend your route to reach it.';
    }
    if (cell.type === 'mosque') {
      return isAr
        ? 'مسجد القوافل — اضغط عند الاقتراب (+22% سمعة، +2 قوة، +4%/دور).'
        : 'Wayfarer Mosque — Visit when adjacent (+22% Reputation, +2 Power, +4%/turn).';
    }
    if (cell.type === 'mosque_active') {
      return isAr
        ? 'مسجد متصل — يبارك القافلة بـ +4% سمعة كل دور.'
        : 'Active Wayfarer Mosque — Restores +4% Reputation each turn.';
    }
    if (cell.type === 'surprise') {
      return isAr
        ? 'ركبٌ عابر — اضغط عند الاقتراب لموقف تجاري أو اختبار أمانة.'
        : 'Roadside Event — Tap when adjacent for a trade or integrity choice.';
    }
    if (cell.type === 'trap' && cell.protected) {
      return isAr
        ? 'كمين مكشوف! مرصد القافلة يحمي الخانة — اضغط لتفكيكه (+6 دنانير).'
        : 'Exposed Ambush! Protected by Route Beacon — tap to clear (+6 Dinars).';
    }
    if ((cell.type === 'bandit' || cell.type === 'toll' || cell.type === 'beast') && cell.enemy) {
      const eName = isAr ? cell.enemy.nameAr : cell.enemy.nameEn;
      return isAr
        ? `${eName} (القوة: ${cell.enemy.power}) — يُغير على الجوار عند إنهاء الدور! اضغط لمنازلته.`
        : `${eName} (Power: ${cell.enemy.power}) — Raids adjacent route on End Turn! Tap to engage.`;
    }
    if (cell.type === 'caravanserai') {
      return isAr
        ? 'خان تجاري — يربط الدرب ويزيد +2 قوة حراسة و+12 دينار/دور.'
        : 'Caravanserai — Links route, +2 Escort Power & +12 Dinars/turn.';
    }
    if (cell.type === 'cavalry') {
      return isAr
        ? 'رباط فرسان — +4 قوة حراسة لدحر قُطّاع الطرق والوحوش.'
        : 'Cavalry Escort — Grants +4 Escort Power to break tough enemies.';
    }
    if (cell.type === 'fountain' || cell.type === 'oasis') {
      return isAr
        ? 'ساقية / واحة — تدر +2 مؤونة كل دور عند اتصالها بالشبكة.'
        : 'Fountain / Oasis — Yields +2 Cargo Supplies/turn when linked.';
    }
    if (cell.type === 'beacon') {
      return isAr
        ? 'مرصد قافلة — +2 قوة ويحمي مربع 3×3 من الغارات والأفخاخ والعواصف.'
        : 'Route Beacon — +2 Power, protects 3×3 from raids, traps & storms.';
    }
    if (cell.type === 'mountain') {
      return isAr ? 'قمة وعرة — عائق طبيعي لا يُبنى عليه.' : 'Steep Ridge — Impassable natural obstacle.';
    }
    if (cell.type === 'tollbar') {
      return isAr ? 'بوابة جباية — أزلها بـ 10 دنانير عند الاقتراب منها.' : 'Toll Gate — Clear for 10 Dinars when adjacent.';
    }
    if (cell.type === 'storm') {
      return isAr
        ? 'عاصفة غبار! استخدم «مرصد قافلة» (18 د) لتبديدها.'
        : 'Dust Storm! Build a Route Beacon (18 D) to dispel it.';
    }
    if (cell.type === 'liberated') {
      return isAr ? 'ممر آمن — طريق محرّر يربط القوافل.' : 'Secured Pass — Open trade corridor.';
    }
    if (hasAdjacentCaravanLink(grid, cell.r, cell.c)) {
      const label =
        selectedTool === 'caravanserai'
          ? isAr ? 'خان تجاري (20 د)' : 'Caravanserai (20 D)'
          : selectedTool === 'cavalry'
            ? isAr ? 'رباط فرسان (25 د + 1 م)' : 'Cavalry Escort (25 D + 1 C)'
            : selectedTool === 'fountain'
              ? isAr ? 'ساقية سبيل (15 د)' : 'Oasis Fountain (15 D)'
              : isAr ? 'مرصد قافلة (18 د)' : 'Route Beacon (18 D)';
      return `${isAr ? 'خانة متاحة (+) — اضغط لبناء: ' : 'Buildable (+) — Tap to construct: '}${label}`;
    }
    return isAr
      ? 'سهل بعيد — وسّع شبكة القوافل نحو هذه الخانة أولاً.'
      : 'Distant steppe — Extend your caravan network closer first.';
  };

  const handleTileClick = (r: number, c: number) => {
    setInspectedCoords([r, c]);
    if (result || battleModal || encounterModal) return;

    const nextGrid = cloneCaravanGrid(grid);
    const cell = nextGrid[r][c];
    const isAdj = hasAdjacentCaravanLink(nextGrid, r, c);

    if (cell.type === 'oasis') {
      playSound('click');
      pushLog(isAr ? 'واحة طبيعية تدر +2 مؤونة عند اتصالها بالدرب.' : 'Natural Oasis yields +2 Cargo when connected.');
      return;
    }

    if (cell.type === 'mosque') {
      if (!isAdj) {
        playSound('error');
        pushLog(isAr ? 'مدّ طريق القافلة إلى جوار المسجد أولاً!' : 'Extend your route next to the Mosque first!');
        return;
      }
      cell.type = 'mosque_active';
      const nextRep = Math.min(100, reputation + 22);
      const nextBonus = bonusPower + 2;
      setReputation(nextRep);
      setBonusPower(nextBonus);
      commitGrid(nextGrid, nextRep, nextBonus, contract);
      playSound('save');
      pushLog(isAr ? 'استراح الركب في مسجد الطريق (+22% سمعة، +2 قوة، +4%/دور).' : 'Caravan prayed at Wayfarer Mosque (+22% Rep, +2 Power, +4%/turn).');
      checkVictory(nextGrid, nextRep, nextBonus, contract);
      return;
    }

    if (cell.type === 'surprise') {
      if (!isAdj) {
        playSound('error');
        pushLog(isAr ? 'اقترب بشبكة القافلة أولاً!' : 'Extend your route closer first!');
        return;
      }
      openSurprise(cell);
      return;
    }

    if (cell.type === 'trap') {
      if (!isAdj) {
        playSound('error');
        pushLog(isAr ? 'اقترب بشبكة القافلة أولاً!' : 'Extend your route closer first!');
        return;
      }
      if (cell.protected) {
        cell.type = 'liberated';
        setDinars((d) => d + 6);
        commitGrid(nextGrid, reputation, bonusPower, contract);
        playSound('coin');
        pushLog(isAr ? 'رصد مرصد القافلة كميناً وفكّكه بأمان (+6 دنانير)!' : 'Route Beacon exposed & cleared an ambush (+6 Dinars)!');
        checkVictory(nextGrid, reputation, bonusPower, contract);
      } else {
        const loss = computeEscortAttrition(10, reputation, 0.45);
        const nextCargo = Math.max(0, cargo - 1);
        const nextRep = Math.max(0, reputation - 12);
        const nextBonus = Math.max(-14, bonusPower - loss);
        cell.type = 'steppe';
        setCargo(nextCargo);
        setReputation(nextRep);
        setBonusPower(nextBonus);
        commitGrid(nextGrid, nextRep, nextBonus, contract);
        playSound('hit');
        pushLog(
          isAr
            ? `انقضّ كمين خفي على المؤخرة! (-1 مؤونة، -${loss} قوة حراسة، -12% سمعة)`
            : `Hidden ambush hit the convoy! (-1 Cargo, -${loss} Escort Power, -12% Reputation)`
        );
        setEncounterModal({
          img: CC_IMAGES.trap,
          icon: 'warning',
          badge: isAr ? 'كمين طرق!' : 'Road Ambush!',
          subtitle: isAr ? 'أفخاخ قطاع الطرق' : 'Hidden Bandit Trap',
          title: isAr ? 'كمين لصوص خارج نطاق المرصد!' : 'Ambush Outside Beacon Coverage!',
          story: isAr
            ? 'كانت هذه الخانة تخفي كميناً معادياً دون حماية مرصد! السمعة العالية تحدّ من حجم الخسارة في الحرس.'
            : 'An unguarded ambush struck the caravan. High Reputation cushions escort casualties.',
          choices: [],
          outcomeText: isAr
            ? `الخسائر: -1 مؤونة، -${loss} قوة حراسة، -12% سمعة`
            : `Losses: -1 Cargo, -${loss} Escort Power, -12% Reputation`,
          cellCoords: null,
        });
      }
      return;
    }

    if ((cell.type === 'bandit' || cell.type === 'toll' || cell.type === 'beast') && cell.enemy) {
      if (!isAdj) {
        playSound('error');
        pushLog(isAr ? 'اقترب بشبكة القافلة لمواجهة الخصم!' : 'Bring your route adjacent to engage!');
        return;
      }
      const snapshot = { ...cell.enemy };
      const outcomeRes = resolveCaravanBattle(escortPower, snapshot, dinars, cargo, reputation);
      const nextDinars = Math.max(0, dinars + outcomeRes.dinarDelta);
      const nextCargo = Math.max(0, cargo + outcomeRes.cargoDelta);
      const nextRep = Math.max(0, reputation + outcomeRes.repDelta);
      const nextBonus = Math.max(-14, bonusPower + outcomeRes.bonusPowerDelta);
      const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
      const uD = isAr ? 'د' : 'D';
      const uC = isAr ? 'م' : 'C';
      const uP = isAr ? 'ق' : 'P';

      let lootItems: Array<{ value: string; unit: string }> = [];
      let fieldStatusText = '';
      if (outcomeRes.outcome === 'decisive') {
        cell.type = 'liberated';
        cell.enemy = null;
        lootItems = [
          { value: fmt(outcomeRes.dinarDelta), unit: uD },
          { value: fmt(outcomeRes.bonusPowerDelta), unit: uP },
        ];
        fieldStatusText = isAr
          ? `انتصار حاسم! خسر الحرس ${Math.abs(outcomeRes.bonusPowerDelta)} قوة (تخفيف السمعة ${outcomeRes.repMitigationPct}%).`
          : `Decisive win! Escort lost ${Math.abs(outcomeRes.bonusPowerDelta)} Power (Rep reduced loss ${outcomeRes.repMitigationPct}%).`;
        playSound('match');
        pushLog(`${isAr ? 'فتح الممر ضد ' : 'Cleared '}${isAr ? snapshot.nameAr : snapshot.nameEn}`);
      } else if (outcomeRes.outcome === 'hard') {
        cell.type = 'liberated';
        cell.enemy = null;
        lootItems = [
          ...(outcomeRes.dinarDelta < 0 ? [{ value: fmt(outcomeRes.dinarDelta), unit: uD }] : []),
          { value: fmt(outcomeRes.cargoDelta), unit: uC },
          { value: fmt(outcomeRes.bonusPowerDelta), unit: uP },
        ];
        fieldStatusText = isAr
          ? `نصر صعب! فقدتم ${Math.abs(outcomeRes.bonusPowerDelta)} قوة حراسة (تخفيف السمعة ${outcomeRes.repMitigationPct}%).`
          : `Hard win! Lost ${Math.abs(outcomeRes.bonusPowerDelta)} Power (Rep cushioned ${outcomeRes.repMitigationPct}%).`;
        playSound('dash');
        pushLog(`${isAr ? 'تغلب صعب على ' : 'Hard win vs '}${isAr ? snapshot.nameAr : snapshot.nameEn}`);
      } else {
        cell.enemy.power = outcomeRes.remainingEnemyPower;
        lootItems = [
          { value: fmt(outcomeRes.cargoDelta), unit: uC },
          { value: fmt(outcomeRes.bonusPowerDelta), unit: uP },
        ];
        fieldStatusText = isAr
          ? `انسحاب تكتيكي! ضعُف العدو إلى ${outcomeRes.remainingEnemyPower} قوة.`
          : `Retreated cleanly! Enemy weakened to ${outcomeRes.remainingEnemyPower} Power.`;
        playSound('hit');
        pushLog(`${isAr ? 'تراجع أمام ' : 'Retreated vs '}${isAr ? snapshot.nameAr : snapshot.nameEn}`);
      }

      setDinars(nextDinars);
      setCargo(nextCargo);
      setReputation(nextRep);
      setBonusPower(nextBonus);
      commitGrid(nextGrid, nextRep, nextBonus, contract);
      setBattleModal({
        enemy: snapshot,
        outcome: outcomeRes.outcome,
        yourPower: escortPower,
        enemyPower: snapshot.power,
        lootItems,
        fieldStatusText,
      });
      return;
    }

    if (cell.type === 'tollbar') {
      if (!isAdj) {
        playSound('error');
        pushLog(isAr ? 'اقترب من بوابة الجباية لهدمها!' : 'Extend your route adjacent to clear the Toll Gate!');
        return;
      }
      if (dinars < 10) {
        playSound('error');
        pushLog(isAr ? 'تحتاج 10 دنانير لإزالة بوابة الجباية.' : 'Need 10 Dinars to clear Toll Gate.');
        return;
      }
      cell.type = 'steppe';
      setDinars((d) => d - 10);
      commitGrid(nextGrid, reputation, bonusPower, contract);
      playSound('dash');
      pushLog(isAr ? 'أُزيل حاجز الجباية (-10 دنانير).' : 'Toll Gate cleared (-10 Dinars).');
      return;
    }

    if (cell.type === 'storm') {
      if (!isAdj) {
        playSound('error');
        pushLog(isAr ? 'مدّ طريقك إلى جوار العاصفة أولاً!' : 'Move your route next to the Storm first!');
        return;
      }
      if (selectedTool !== 'beacon') {
        playSound('error');
        pushLog(isAr ? 'اختر «مرصد قافلة» لتبديد العاصفة!' : 'Select Route Beacon to clear the Dust Storm!');
        return;
      }
      if (dinars < 18) {
        playSound('error');
        pushLog(isAr ? 'تحتاج 18 ديناراً لبناء مرصد القافلة.' : 'Need 18 Dinars for Route Beacon.');
        return;
      }
      cell.type = 'beacon';
      setDinars((d) => d - 18);
      commitGrid(nextGrid, reputation, bonusPower, contract);
      playSound('save');
      pushLog(isAr ? 'بدّد مرصد القافلة العاصفة وحمى المربع!' : 'Route Beacon dispelled the storm and guarded 3×3!');
      checkVictory(nextGrid, reputation, bonusPower, contract);
      return;
    }

    if (cell.type !== 'steppe') {
      playSound('click');
      pushLog(getInspectorText(cell));
      return;
    }

    if (!isAdj) {
      playSound('error');
      pushLog(isAr ? 'البناء متاح فقط على الخانات المجاورة (+)!' : 'You can only build on adjacent (+) tiles!');
      return;
    }

    const costs: Record<CCTool, { d: number; c: number; ar: string; en: string }> = {
      caravanserai: { d: 20, c: 0, ar: 'خان تجاري', en: 'Caravanserai' },
      cavalry: { d: 25, c: 1, ar: 'رباط فرسان', en: 'Cavalry Escort' },
      fountain: { d: 15, c: 0, ar: 'ساقية سبيل', en: 'Oasis Fountain' },
      beacon: { d: 18, c: 0, ar: 'مرصد قافلة', en: 'Route Beacon' },
    };

    const spec = costs[selectedTool];
    if (dinars < spec.d || cargo < spec.c) {
      playSound('error');
      pushLog(isAr ? `الموارد غير كافية لبناء ${spec.ar}.` : `Not enough resources for ${spec.en}.`);
      return;
    }

    cell.type = selectedTool;
    setDinars((d) => d - spec.d);
    setCargo((c0) => c0 - spec.c);
    commitGrid(nextGrid, reputation, bonusPower, contract);
    playSound('save');
    pushLog(`${isAr ? 'تم تشييد ' : 'Constructed '}${isAr ? spec.ar : spec.en}`);
    checkVictory(nextGrid, reputation, bonusPower, contract);
  };

  const handleEndTurn = () => {
    if (result || battleModal || encounterModal) return;

    const nextGrid = cloneCaravanGrid(grid);
    recomputeCaravanNetwork(nextGrid, reputation, bonusPower, contract);
    const turnYields = computeCaravanYields(nextGrid);

    let nextDinars = Math.max(0, dinars + turnYields.dinars);
    let nextCargo = cargo + turnYields.cargo;
    let nextRep = Math.min(100, reputation + turnYields.rep);
    let nextBonus = bonusPower;
    let nextContract: CCContractState | null = contract ? { ...contract } : null;

    if (nextContract) {
      nextContract.turnsLeft -= 1;
      if (!nextContract.honest && nextContract.turnsLeft === nextContract.breakAt) {
        const penalty = computeEscortAttrition(9, nextRep, 0.45);
        nextBonus = Math.max(-14, nextBonus - penalty);
        nextRep = Math.max(0, nextRep - 12);
        nextContract = null;
        pushLog(
          isAr
            ? `نقض الحليف عهده! (-${penalty} قوة حراسة، -12% سمعة)`
            : `Contract broken by rival guild! (-${penalty} Power, -12% Reputation)`
        );
      } else if (nextContract.turnsLeft <= 0) {
        nextContract = null;
        pushLog(isAr ? 'انتهى ميثاق المرافقة بسلام ووفاء.' : 'Guild escort contract concluded honorably.');
      }
    }

    // Check unguarded raids from adjacent bandits/tolls/beasts
    let raided = false;
    for (let r = 0; r < CC_GRID_SIZE; r++) {
      for (let c = 0; c < CC_GRID_SIZE; c++) {
        const cell = nextGrid[r][c];
        if ((cell.type === 'bandit' || cell.type === 'toll' || cell.type === 'beast') && cell.enemy) {
          if (hasAdjacentCaravanLink(nextGrid, r, c) && !cell.protected) {
            raided = true;
            const loss = computeEscortAttrition(cell.enemy.power, nextRep, 0.25);
            nextDinars = Math.max(0, nextDinars - 8);
            nextRep = Math.max(0, nextRep - 6);
            nextBonus = Math.max(-14, nextBonus - loss);
            pushLog(
              isAr
                ? `أغار ${cell.enemy.nameAr} على قافلتك غير المحمية! (-8 د، -${loss} قوة)`
                : `${cell.enemy.nameEn} raided your unguarded route! (-8 D, -${loss} Power)`
            );
          }
        }
      }
    }

    const nextTurn = turn + 1;
    setTurn(nextTurn);
    setDinars(nextDinars);
    setCargo(nextCargo);
    setReputation(nextRep);
    setBonusPower(nextBonus);
    setContract(nextContract);
    commitGrid(nextGrid, nextRep, nextBonus, nextContract);

    if (nextCargo <= 0 || nextTurn > CC_MAX_TURNS) {
      playSound('error');
      setResult('lose');
      return;
    }

    if (!raided) {
      playSound('coin');
      pushLog(
        isAr
          ? `الدور ${nextTurn}: +${turnYields.dinars} دنانير، ${turnYields.cargo >= 0 ? `+${turnYields.cargo}` : turnYields.cargo} مؤونة.`
          : `Turn ${nextTurn}: +${turnYields.dinars} Dinars, ${turnYields.cargo >= 0 ? `+${turnYields.cargo}` : turnYields.cargo} Cargo.`
      );
    }
  };

  const handleChoice = (choice: TradeChoice) => {
    const out = choice.run({ isAr, dinars, cargo, reputation, bonusPower, contract });
    setDinars(out.dinars);
    setCargo(out.cargo);
    setReputation(out.reputation);
    setBonusPower(out.bonusPower);
    setContract(out.contract);
    playSound(out.positive ? 'save' : 'hit');
    pushLog(out.text);

    if (encounterModal?.cellCoords) {
      const [er, ec] = encounterModal.cellCoords;
      const nextGrid = cloneCaravanGrid(grid);
      nextGrid[er][ec].type = 'liberated';
      commitGrid(nextGrid, out.reputation, out.bonusPower, out.contract);
    }

    setEncounterModal((prev) => (prev ? { ...prev, choices: [], outcomeText: out.text } : null));
  };

  const tools: Array<{
    id: CCTool;
    icon: string;
    titleAr: string;
    titleEn: string;
    descAr: string;
    descEn: string;
    costAr: string;
    costEn: string;
    iconWrap: string;
    costColor: string;
  }> = [
    {
      id: 'caravanserai',
      icon: 'account_balance',
      titleAr: 'خان تجاري',
      titleEn: 'Caravanserai',
      descAr: '+2 قوة و+12 دينار/دور',
      descEn: '+2 Power & +12 D/turn',
      costAr: '20 د',
      costEn: '20 D',
      iconWrap: 'bg-light-primary text-white',
      costColor: 'text-light-secondary',
    },
    {
      id: 'cavalry',
      icon: 'shield',
      titleAr: 'رباط فرسان',
      titleEn: 'Cavalry Escort',
      descAr: '+4 قوة حراسة لدحر الخصوم',
      descEn: '+4 Escort Power',
      costAr: '25 د + 1 م',
      costEn: '25 D + 1 C',
      iconWrap: 'bg-light-tertiary text-white',
      costColor: 'text-light-primary',
    },
    {
      id: 'fountain',
      icon: 'water_drop',
      titleAr: 'ساقية سبيل',
      titleEn: 'Oasis Fountain',
      descAr: '+2 مؤونة/دور و+4% سمعة/دور',
      descEn: '+2 Cargo/turn & +4% Rep',
      costAr: '15 د',
      costEn: '15 D',
      iconWrap: 'bg-light-secondary-container text-light-on-secondary-container',
      costColor: 'text-light-primary',
    },
    {
      id: 'beacon',
      icon: 'wb_sunny',
      titleAr: 'مرصد قافلة',
      titleEn: 'Route Beacon',
      descAr: '+2 قوة ويحمي 3×3 ويُزيل العواصف',
      descEn: '+2 Power, guards 3×3, clears storm',
      costAr: '18 د',
      costEn: '18 D',
      iconWrap: 'bg-amber-600 text-white',
      costColor: 'text-light-secondary',
    },
  ];

  const inspectedCell = inspectedCoords ? grid[inspectedCoords[0]]?.[inspectedCoords[1]] ?? null : null;

  return (
    <div
      className="min-h-screen bg-light-background text-light-on-background flex flex-col"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/60">
        <div className="max-w-6xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => { playSound('click'); navigate('/'); }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-light-surface-container hover:bg-light-surface-container-high border border-light-outline-variant text-xs font-bold cursor-pointer shrink-0"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={16} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0F595C] to-[#C99A3B] text-white flex items-center justify-center shadow-sm shrink-0">
              <Icon name="explore" size={19} />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-sm sm:text-base text-light-primary leading-tight truncate">
                {isAr ? 'قادة القوافل' : 'Caravan Commander'}
              </h1>
              <p className="text-[11px] text-light-on-surface-variant truncate">
                {isAr ? CC_MAPS[mapIndex].subtitleAr : CC_MAPS[mapIndex].subtitleEn}
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5 bg-light-surface-container p-1 rounded-xl border border-light-outline-variant/60">
            {CC_MAPS.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => { playSound('click'); resetCampaign(idx); }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  mapIndex === idx
                    ? 'bg-light-primary text-white shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {isAr ? m.nameAr.split('—')[1]?.trim() || m.nameAr : m.nameEn.split('·')[1]?.trim() || m.nameEn}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => { playSound('click'); setHelpOpen(true); }}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-light-secondary-container text-light-on-secondary-container border border-accent text-xs font-bold cursor-pointer"
            >
              <Icon name="help" size={15} />
              <span>{isAr ? 'كيف تلعب؟' : 'Guide'}</span>
            </button>
            <button
              type="button"
              onClick={() => { playSound('click'); resetCampaign(mapIndex); }}
              aria-label={isAr ? 'إعادة الجولة' : 'Reset Route'}
              className="hidden sm:flex w-8 h-8 rounded-lg border border-light-outline-variant bg-white hover:bg-light-surface-container items-center justify-center cursor-pointer"
            >
              <Icon name="restart_alt" size={17} />
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? (isAr ? 'كتم' : 'Mute') : (isAr ? 'صوت' : 'Audio')}
              className="hidden md:flex w-8 h-8 rounded-lg border border-light-outline-variant bg-white hover:bg-light-surface-container items-center justify-center cursor-pointer"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="px-2.5 h-8 rounded-lg border border-light-outline-variant bg-white hover:bg-light-surface-container text-xs font-bold cursor-pointer"
            >
              {isAr ? 'EN' : 'عربي'}
            </button>

            <MobileMenuDropdown
              ariaLabel={isAr ? 'خيارات المسار' : 'Route Options'}
              buttonClassName="border-light-outline-variant bg-white text-light-primary"
              panelClassName="bg-light-surface border-accent text-light-on-surface"
            >
              {(close) => (
                <div className="space-y-2.5 text-xs">
                  <div className="grid grid-cols-3 gap-1.5">
                    {CC_MAPS.map((m, idx) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => { resetCampaign(idx); close(); }}
                        className={`py-2 px-1 rounded-lg font-bold border ${
                          mapIndex === idx
                            ? 'bg-light-primary text-white border-light-primary'
                            : 'bg-white border-light-outline-variant'
                        }`}
                      >
                        {isAr ? m.nameAr.split('—')[1]?.trim() || m.nameAr : m.nameEn.split('·')[1]?.trim() || m.nameEn}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => { setHelpOpen(true); close(); }}
                    className="w-full py-2 px-3 rounded-lg bg-light-secondary-container text-light-on-secondary-container border border-accent font-bold flex items-center justify-between"
                  >
                    <span>{isAr ? 'كيف تلعب؟' : 'How to Play'}</span>
                    <Icon name="help" size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={toggleSound}
                    className="w-full py-2 px-3 rounded-lg border border-light-outline-variant bg-white font-bold flex items-center justify-between"
                  >
                    <span>{isAr ? 'الصوت' : 'Sound'}</span>
                    <span>{soundEnabled ? (isAr ? 'مفعّل' : 'On') : (isAr ? 'مكتوم' : 'Off')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { resetCampaign(mapIndex); close(); }}
                    className="w-full py-2 rounded-lg bg-light-primary text-white font-bold"
                  >
                    {isAr ? 'إعادة المسار' : 'Reset Route'}
                  </button>
                </div>
              )}
            </MobileMenuDropdown>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-5 flex flex-col gap-3 sm:gap-4">
        {/* HUD Row */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[11px] font-semibold text-light-on-surface-variant block">{isAr ? 'الدنانير' : 'Dinars'}</span>
              <span className="font-mono text-lg sm:text-xl text-light-secondary font-bold tabular-nums">{Math.round(dinars)}</span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <Icon name="coins" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[11px] font-semibold text-light-on-surface-variant block">{isAr ? 'المؤونة' : 'Cargo'}</span>
              <span className="font-mono text-lg sm:text-xl text-light-primary font-bold tabular-nums">{Math.round(cargo)}</span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-light-primary/10 text-light-primary flex items-center justify-center">
              <Icon name="layers" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[11px] font-semibold text-light-on-surface-variant block">{isAr ? 'قوة الحراسة' : 'Escort'}</span>
              <span className="font-mono text-lg sm:text-xl text-light-tertiary font-bold tabular-nums">{Math.round(escortPower)}</span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-light-tertiary/10 text-light-tertiary flex items-center justify-center">
              <Icon name="shield" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[11px] font-semibold text-light-on-surface-variant block">{isAr ? 'السمعة' : 'Reputation'}</span>
              <span className={`font-mono text-lg sm:text-xl font-bold tabular-nums ${reputation < 40 ? 'text-light-error' : reputation >= 75 ? 'text-light-primary' : 'text-light-secondary'}`}>
                {Math.round(reputation)}%
              </span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <Icon name="verified" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[11px] font-semibold text-light-on-surface-variant block">{isAr ? 'الأسواق' : 'Bazaars'}</span>
              <span dir="ltr" className="font-mono text-lg sm:text-xl text-light-primary font-bold tabular-nums">{connectedBazaars} / 3</span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-light-primary/10 text-light-primary flex items-center justify-center">
              <Icon name="account_balance" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[11px] font-semibold text-light-on-surface-variant block">{isAr ? 'الأدوار' : 'Turn'}</span>
              <span dir="ltr" className="font-mono text-lg sm:text-xl text-light-on-surface font-bold tabular-nums">{Math.min(turn, CC_MAX_TURNS)} / {CC_MAX_TURNS}</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-light-primary/10 text-light-primary">
              {result === 'win' ? (isAr ? 'انتصار' : 'Won') : result === 'lose' ? (isAr ? 'هزيمة' : 'Lost') : (isAr ? 'نشط' : 'Live')}
            </span>
          </div>
        </section>

        {/* Active Guild Contract Banner */}
        {contract && (
          <div className="rounded-xl bg-light-tertiary/10 border border-light-tertiary/30 px-3.5 py-2 flex items-center justify-between text-xs font-bold text-light-tertiary">
            <span className="flex items-center gap-2">
              <Icon name="handshake" size={16} />
              {isAr ? `عقد حراسة نشط (+${contract.bonus} قوة)` : `Guild Escort Contract (+${contract.bonus} Power)`}
            </span>
            <span className="font-mono">{isAr ? `${contract.turnsLeft} أدوار` : `${contract.turnsLeft} turns`}</span>
          </div>
        )}

        {/* Workspace Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* 6x6 Map */}
          <div className="lg:col-span-8 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3 sm:p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-light-primary">
                  {isAr ? `${CC_MAPS[mapIndex].nameAr} (6×6)` : `${CC_MAPS[mapIndex].nameEn} (6×6)`}
                </h2>
                <span className="text-[11px] sm:text-xs text-light-on-surface-variant">
                  {isAr ? 'ابدأ من بوابة القافلة ومدّ الدرب عبر (+) لتوصيل الأسواق الثلاثة' : 'Start from Caravan Gate and expand through (+) to link all 3 Bazaars'}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-2.5 text-[11px] font-semibold text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-light-primary" />{isAr ? 'القافلة' : 'Route'}</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-accent" />{isAr ? 'سوق/حدث' : 'Bazaar/Event'}</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-light-error" />{isAr ? 'خصم/كمين' : 'Threat'}</span>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5 aspect-square sm:aspect-[6/5]">
              {grid.flat().map((cell) => {
                const displayType = cell.type === 'trap' && !cell.protected ? 'steppe' : cell.type;
                const adj = displayType === 'steppe' ? hasAdjacentCaravanLink(grid, cell.r, cell.c) : false;
                const enemyAdj =
                  displayType === 'bandit' || displayType === 'toll' || displayType === 'beast'
                    ? hasAdjacentCaravanLink(grid, cell.r, cell.c)
                    : false;
                const isInspected = inspectedCoords !== null && inspectedCoords[0] === cell.r && inspectedCoords[1] === cell.c;

                let cls = 'rounded-lg sm:rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all p-0.5 sm:p-1 relative overflow-hidden cursor-pointer select-none min-w-0 ';
                let label = '';

                if (displayType === 'gate') {
                  cls += 'bg-light-primary text-white border-accent shadow-md';
                  label = isAr ? 'البوابة' : 'Gate';
                } else if (displayType === 'bazaar') {
                  cls += cell.connected
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-accent shadow-md ring-2 ring-accent/40'
                    : 'bg-light-surface-container-low text-light-secondary border-accent border-dashed';
                  label = isAr ? 'سوق' : 'Bazaar';
                } else if (displayType === 'mosque' || displayType === 'mosque_active') {
                  cls += cell.connected
                    ? 'bg-light-primary-container text-light-on-primary-container border-accent shadow-sm'
                    : 'bg-light-surface-container-low text-light-primary border-light-primary/50 hover:border-accent';
                  label = isAr ? 'مسجد' : 'Mosque';
                } else if (displayType === 'surprise') {
                  cls += hasAdjacentCaravanLink(grid, cell.r, cell.c)
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-accent shadow-sm hover:scale-[1.03]'
                    : 'bg-light-secondary-container/50 text-light-on-secondary-container border-accent/60';
                  label = isAr ? 'حدث' : 'Event';
                } else if (displayType === 'trap') {
                  cls += 'bg-light-error-container/50 text-light-error border-light-error/50 border-dashed';
                  label = isAr ? 'كمين' : 'Trap';
                } else if ((displayType === 'bandit' || displayType === 'toll' || displayType === 'beast') && cell.enemy) {
                  cls += enemyAdj
                    ? 'bg-light-error-container text-light-error border-light-error shadow-sm hover:scale-[1.03] ring-2 ring-light-error/30'
                    : 'bg-light-error-container/60 text-light-error border-light-error/50';
                  const shortKind = displayType === 'bandit' ? (isAr ? 'لصوص' : 'Raid') : displayType === 'toll' ? (isAr ? 'جباة' : 'Toll') : (isAr ? 'وحش' : 'Beast');
                  label = `${shortKind} ${cell.enemy.power}`;
                } else if (displayType === 'liberated') {
                  cls += 'bg-light-primary-container text-light-on-primary-container border-accent/70 shadow-sm';
                  label = isAr ? 'آمن' : 'Safe';
                } else if (displayType === 'caravanserai') {
                  cls += cell.connected ? 'bg-light-primary-container text-light-on-primary-container border-accent shadow-sm' : 'bg-light-surface-container text-light-primary border-light-outline-variant';
                  label = isAr ? 'خان' : 'Inn';
                } else if (displayType === 'cavalry') {
                  cls += 'bg-light-tertiary text-white border-accent/70 shadow-sm';
                  label = isAr ? 'فرسان' : 'Guard';
                } else if (displayType === 'fountain' || displayType === 'oasis') {
                  cls += cell.connected ? 'bg-light-primary/20 text-light-primary border-light-primary shadow-sm' : 'bg-light-surface-container-low text-light-primary border-light-primary/30';
                  label = displayType === 'oasis' ? (isAr ? 'واحة' : 'Oasis') : (isAr ? 'ساقية' : 'Well');
                } else if (displayType === 'beacon') {
                  cls += 'bg-amber-700 text-white border-accent shadow-sm';
                  label = isAr ? 'مرصد' : 'Beacon';
                } else if (displayType === 'mountain') {
                  cls += 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant opacity-80 cursor-not-allowed';
                } else if (displayType === 'tollbar') {
                  cls += 'bg-light-surface-container text-light-secondary border-light-secondary/50 hover:border-accent';
                  label = isAr ? 'حاجز' : 'Gate';
                } else if (displayType === 'storm') {
                  cls += 'bg-light-error-container text-light-error border-light-error shadow-sm';
                  label = isAr ? 'عاصفة' : 'Storm';
                } else {
                  cls += adj
                    ? 'bg-white border-light-primary/50 border-dashed hover:border-accent hover:border-solid hover:bg-light-secondary-container/25 hover:scale-[1.03] text-light-primary'
                    : 'bg-light-surface-container-low border-light-outline-variant/75 text-light-on-surface-variant/60';
                  if (adj) label = isAr ? 'متاح' : 'Build';
                }

                if (isInspected) cls += ' ring-2 ring-accent';

                return (
                  <button
                    key={`${cell.r}-${cell.c}`}
                    type="button"
                    onMouseEnter={() => setInspectedCoords([cell.r, cell.c])}
                    onClick={() => handleTileClick(cell.r, cell.c)}
                    className={cls}
                    aria-label={`${label || displayType} (${cell.r + 1},${cell.c + 1})`}
                  >
                    {displayType === 'bazaar' && cell.connected && (
                      <span className="absolute top-0.5 end-0.5 text-light-primary"><Icon name="check_circle" size={12} filled /></span>
                    )}
                    {cell.protected && displayType !== 'mountain' && displayType !== 'gate' && displayType !== 'beacon' && (
                      <span className="absolute top-0.5 start-0.5 text-light-tertiary opacity-90"><Icon name="verified_user" size={11} /></span>
                    )}
                    <CaravanTileIcon
                      type={displayType}
                      connected={cell.connected}
                      adjacent={adj}
                      className="w-6 h-6 sm:w-9 sm:h-9 md:w-10 md:h-10 shrink-0"
                    />
                    {label && (
                      <span className="text-[9px] sm:text-[11px] font-bold leading-tight whitespace-nowrap max-w-full truncate">
                        {label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2.5 flex items-start sm:items-center gap-2 text-xs sm:text-sm text-light-on-surface-variant">
              <Icon name="info" size={17} className="text-light-primary shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-snug">{getInspectorText(inspectedCell)}</span>
            </div>
          </div>

          {/* Commands & Log */}
          <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 sm:p-4 shadow-sm flex flex-col gap-2.5">
              <h3 className="font-display font-bold text-base text-light-primary">
                {isAr ? 'أوامر القافلة والتجارة' : 'Caravan Commands'}
              </h3>

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {tools.map((tool) => {
                  const active = selectedTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => { playSound('click'); setSelectedTool(tool.id); }}
                      className={`w-full p-2.5 rounded-xl border-2 text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'border-light-primary bg-light-primary/10'
                          : 'border-light-outline-variant bg-light-surface-container-low hover:border-accent'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                        <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 ${tool.iconWrap}`}>
                          <Icon name={tool.icon} size={16} />
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-light-on-surface truncate">{isAr ? tool.titleAr : tool.titleEn}</span>
                          <span className="text-[10px] sm:text-[11px] text-light-on-surface-variant leading-tight line-clamp-2">{isAr ? tool.descAr : tool.descEn}</span>
                        </div>
                      </div>
                      <span className={`font-mono text-[10px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap ${tool.costColor}`}>
                        {isAr ? tool.costAr : tool.costEn}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleEndTurn}
                disabled={Boolean(result)}
                className="w-full py-2.5 mt-1 rounded-xl bg-light-primary text-white text-xs sm:text-sm font-bold hover:bg-light-primary-container flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer"
              >
                <Icon name={isAr ? 'skip_previous' : 'skip_next'} size={18} />
                <span>{isAr ? 'إنهاء الدور وجمع الأرباح' : 'End Turn & Collect Trade'}</span>
              </button>
            </div>

            <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 sm:p-4 shadow-sm flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-light-primary">{isAr ? 'سجل القافلة' : 'Caravan Log'}</h3>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-light-on-surface-variant">
                  <span dir="ltr" className="font-mono">{yields.dinars >= 0 ? `+${yields.dinars}` : yields.dinars}</span>
                  <span>{isAr ? 'د' : 'D'}</span>
                  <span>/</span>
                  <span dir="ltr" className="font-mono">{yields.cargo >= 0 ? `+${yields.cargo}` : yields.cargo}</span>
                  <span>{isAr ? 'م' : 'C'}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto text-xs">
                {logs.map((entry, idx) => (
                  <div key={`${idx}-${entry.slice(0, 12)}`} className={`px-2.5 py-2 rounded-lg leading-snug ${idx === 0 ? 'bg-light-secondary-container/40 text-light-on-surface font-semibold' : 'bg-light-surface-container-low text-light-on-surface-variant'}`}>
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Battle Modal */}
      {battleModal && (
        <div className="fixed inset-0 z-50 bg-light-primary/85 flex items-center justify-center p-4">
          <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-light-surface border-2 border-accent flex flex-col shadow-2xl">
            <div className="w-full h-36 sm:h-44 overflow-hidden border-b border-accent/50 shrink-0">
              <img
                src={CC_IMAGES[battleModal.enemy.kind]}
                alt={isAr ? battleModal.enemy.nameAr : battleModal.enemy.nameEn}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="font-display font-bold text-lg sm:text-xl text-light-primary">
                  {isAr ? battleModal.enemy.nameAr : battleModal.enemy.nameEn}
                </h2>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-light-secondary-container text-light-on-secondary-container border border-accent">
                  {battleModal.outcome === 'decisive' ? (isAr ? 'نصر حاسم' : 'Decisive Win') : battleModal.outcome === 'hard' ? (isAr ? 'نصر صعب' : 'Hard Win') : (isAr ? 'تراجع' : 'Retreat')}
                </span>
              </div>
              <p className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3 text-xs sm:text-sm leading-relaxed">
                {battleModal.outcome === 'retreat' ? (isAr ? battleModal.enemy.storyLoseAr : battleModal.enemy.storyLoseEn) : (isAr ? battleModal.enemy.storyWinAr : battleModal.enemy.storyWinEn)}
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-white border border-light-outline-variant p-2">
                  <span className="block text-light-on-surface-variant">{isAr ? 'الحراسة' : 'Escort'}</span>
                  <span className="font-mono text-base font-bold text-light-tertiary">{battleModal.yourPower}</span>
                </div>
                <div className="rounded-xl bg-white border border-light-outline-variant p-2">
                  <span className="block text-light-on-surface-variant">{isAr ? 'الخصم' : 'Threat'}</span>
                  <span className="font-mono text-base font-bold text-light-error">{battleModal.enemyPower}</span>
                </div>
                <div className="rounded-xl bg-white border border-light-outline-variant p-2">
                  <span className="block text-light-on-surface-variant">{isAr ? 'النتيجة' : 'Delta'}</span>
                  <span className="font-mono font-bold text-light-primary">
                    {battleModal.lootItems.map((it) => `${it.value} ${it.unit}`).join(' · ')}
                  </span>
                </div>
              </div>
              <div className="rounded-lg bg-light-primary/10 text-light-primary px-3 py-2 text-xs font-semibold text-center">
                {battleModal.fieldStatusText}
              </div>
              <button
                type="button"
                onClick={() => { setBattleModal(null); checkVictory(grid, reputation, bonusPower, contract); }}
                className="w-full py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold cursor-pointer"
              >
                {isAr ? 'متابعة المسير' : 'Continue Route'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Encounter Modal */}
      {encounterModal && (
        <div className="fixed inset-0 z-50 bg-light-primary/85 flex items-center justify-center p-4">
          <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-light-surface border-2 border-accent flex flex-col shadow-2xl">
            <div className="w-full h-36 sm:h-44 overflow-hidden border-b border-accent/50 shrink-0">
              <img src={encounterModal.img} alt={encounterModal.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-lg sm:text-xl text-light-primary">{encounterModal.title}</h2>
                <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-accent text-xs font-bold shrink-0">{encounterModal.badge}</span>
              </div>
              <p className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3 text-xs sm:text-sm leading-relaxed">{encounterModal.story}</p>
              {encounterModal.outcomeText && (
                <div className="rounded-xl bg-light-primary/10 border border-light-primary/30 p-3 text-center text-xs sm:text-sm text-light-primary font-bold">
                  {encounterModal.outcomeText}
                </div>
              )}
              {encounterModal.choices.length > 0 && (
                <div className="flex flex-col gap-2">
                  {encounterModal.choices.map((ch, idx) => {
                    const affordable = (ch.costDinars ? dinars >= ch.costDinars : true) && (ch.costCargo ? cargo >= ch.costCargo : true);
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!affordable}
                        onClick={() => handleChoice(ch)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-start text-xs sm:text-sm font-bold ${
                          affordable
                            ? 'border-light-primary/30 bg-white hover:border-accent text-light-on-surface cursor-pointer'
                            : 'border-light-outline-variant bg-light-surface-container text-light-on-surface-variant opacity-55 cursor-not-allowed'
                        }`}
                      >
                        {isAr ? ch.labelAr : ch.labelEn}
                      </button>
                    );
                  })}
                </div>
              )}
              {encounterModal.outcomeText && (
                <button
                  type="button"
                  onClick={() => { setEncounterModal(null); checkVictory(grid, reputation, bonusPower, contract); }}
                  className="w-full py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold cursor-pointer"
                >
                  {isAr ? 'متابعة المسير' : 'Continue Route'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-light-primary/85 flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-light-surface border-2 border-accent p-5 sm:p-6 flex flex-col gap-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-light-primary">{isAr ? 'كيف تقود القافلة؟' : 'How to Lead the Caravan'}</h2>
              <button type="button" onClick={() => setHelpOpen(false)} aria-label={isAr ? 'إغلاق' : 'Close'} className="w-8 h-8 rounded-lg bg-light-surface-container flex items-center justify-center cursor-pointer">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="space-y-2 text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
              <p>{isAr ? 'الهدف: انطلق من بوابة القافلة وصل إلى الأسواق الكبرى الثلاثة خلال 16 دوراً.' : 'Goal: Expand from Caravan Gate and link all 3 Grand Bazaars within 16 turns.'}</p>
              <p>{isAr ? 'الخانات والمراصد: شيّد الخانات للدخل، والفرسان للقتال، والسواقي للمؤونة، والمراصد لحماية مربع 3×3 وتبديد العواصف.' : 'Builds: Caravanserais yield dinars, Cavalry adds power, Fountains replenish cargo, Beacons guard 3×3 and clear storms.'}</p>
              <p>{isAr ? 'السمعة والأمانة: العدل في الميزان وصدق العهد يرفعان السمعة ويقللان خسائر الحراسة في المعارك والأفخاخ.' : 'Reputation: Fair dealing lifts Reputation, substantially reducing escort losses in battles and traps.'}</p>
            </div>
            <button type="button" onClick={() => setHelpOpen(false)} className="w-full py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold cursor-pointer">
              {isAr ? 'فهمت، لنبدأ!' : 'Got it, launch route!'}
            </button>
          </div>
        </div>
      )}

      {/* Win/Lose Modal */}
      {result && (
        <div className="fixed inset-0 z-50 bg-light-primary/85 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-light-surface border-2 border-accent p-5 sm:p-6 text-center flex flex-col items-center gap-3.5 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-accent">
              <img src={CC_IMAGES.card} alt={isAr ? 'قادة القوافل' : 'Caravan Commander'} className="w-full h-full object-cover" />
            </div>
            <h2 className="font-display font-bold text-2xl text-light-primary">
              {result === 'win' ? (isAr ? 'تواصلت الأسواق الكبرى!' : 'Trade Network Connected!') : (isAr ? 'توقفت القافلة!' : 'Caravan Stalled!')}
            </h2>
            <p className="text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
              {result === 'win'
                ? isAr
                  ? `نجحت في ربط الأسواق الثلاثة بأمان وسمعة مشرّفة!${lastXpAward > 0 ? ` (+${lastXpAward} نقطة خبرة)` : ''}`
                  : `You connected all 3 Grand Bazaars safely!${lastXpAward > 0 ? ` (+${lastXpAward} XP)` : ''}`
                : isAr
                  ? 'نفدت المؤونة أو انتهت الأدوار قبل ربط الأسواق الثلاثة.'
                  : 'Cargo ran out or turns expired before connecting all 3 Bazaars.'}
            </p>
            <button
              type="button"
              onClick={() => resetCampaign(mapIndex)}
              className="w-full py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold cursor-pointer"
            >
              {isAr ? 'قافلة جديدة' : 'Start New Caravan'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
