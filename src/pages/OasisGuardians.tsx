import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { OasisTileIcon } from '../components/OasisTileIcon';
import { playSound } from '../utils/sound';
import { DeckState, popRandomDeckId } from '../utils/factDeck';
import {
  OG_GRID_SIZE,
  OG_INITIAL_DINARS,
  OG_INITIAL_MORALE,
  OG_INITIAL_WATER,
  OG_IMAGES,
  OG_MAPS,
  OG_MAX_TURNS,
  OGAllianceState,
  OGCell,
  OGEnemy,
  OGTool,
  cloneGrid,
  computeCampaignYields,
  computeHazardPowerLoss,
  createInitialGrid,
  getBattleHeroImage,
  hasAdjacentConnected,
  recomputeCampaignNetwork,
  resolveBattleOutcome,
} from '../utils/oasisGuardiansRules';

interface EncounterChoice {
  labelAr: string;
  labelEn: string;
  costDinars?: number;
  costWater?: number;
  run: (ctx: {
    isAr: boolean;
    dinars: number;
    water: number;
    morale: number;
    bonusPower: number;
    alliance: OGAllianceState | null;
  }) => {
    text: string;
    dinars: number;
    water: number;
    morale: number;
    bonusPower: number;
    alliance: OGAllianceState | null;
    positive: boolean;
  };
}

interface EncounterDef {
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
  choices: EncounterChoice[];
}

interface BattleLootItem {
  value: string;
  unit: string;
}

interface BattleModalState {
  enemy: OGEnemy;
  outcome: 'decisive' | 'hard' | 'retreat';
  yourPower: number;
  enemyPower: number;
  lootText: string;
  lootItems: BattleLootItem[];
  fieldStatusText: string;
}

interface EncounterModalState {
  img: string;
  icon: string;
  badge: string;
  subtitle: string;
  title: string;
  story: string;
  choices: EncounterChoice[];
  outcomeText: string | null;
  cellCoords: [number, number] | null;
}

const ENCOUNTERS: EncounterDef[] = [
  {
    id: 'charity_test',
    img: OG_IMAGES.encCharity,
    icon: 'volunteer_activism',
    badgeAr: 'اختبار إيمان',
    badgeEn: 'Faith Test',
    subAr: 'المحتاج واختبار الصدقة',
    subEn: 'Charity & Sincerity Test',
    titleAr: 'محتاجٌ على قارعة الطريق',
    titleEn: 'A Needy Traveler by the Road',
    storyAr:
      'اعترض طريقَ جيشكم رجلٌ فقيرٌ رثّ الثياب يطلب الصدقة والعون. قد يفتح الله لك ببركة دعائه، أو ينضمّ من أهله مقاتلون، أو يُختبر إخلاصك بردٍّ قاسٍ لا تتوقعه!',
    storyEn:
      'A destitute traveler asks for charity by the roadside. Helping may bring answered prayers, loyal volunteers, or test your sincerity with an unexpected reaction.',
    choices: [
      {
        labelAr: 'إعطاؤه صدقةً طيبة (-8 دنانير)',
        labelEn: 'Give Generous Charity (-8 Dinars)',
        costDinars: 8,
        run: (c) => {
          let dinars = c.dinars - 8;
          let water = c.water;
          let morale = c.morale;
          let bonusPower = c.bonusPower;
          const roll = Math.random();
          if (roll < 0.3) {
            bonusPower += 3;
            morale = Math.min(100, morale + 20);
            return {
              text: c.isAr
                ? 'رفع يديه ودعا للجيش دعوةً صادقةً! (+3 قوة جيش، +20% روح معنوية).'
                : 'He raised his hands in sincere supplication — morale and strength surged! (+3 Army Power, +20% Morale).',
              dinars, water, morale, bonusPower, alliance: c.alliance, positive: true,
            };
          }
          if (roll < 0.55) {
            bonusPower += 4;
            water += 1;
            return {
              text: c.isAr
                ? 'تأثّر أبناؤه بكرمكم فانضمّوا لصفوفكم حاملين مؤونةً إضافية (+4 قوة جيش، +1 زاد).'
                : 'Moved by your generosity, his sons joined your ranks with extra rations (+4 Army Power, +1 Supply).',
              dinars, water, morale, bonusPower, alliance: c.alliance, positive: true,
            };
          }
          if (roll < 0.75) {
            morale = Math.min(100, morale + 10);
            return {
              text: c.isAr
                ? 'أخذ الصدقة ومضى بهدوء — السكينة ملأت القلوب (+10% روح معنوية).'
                : 'He took the charity quietly — peace fills the ranks (+10% Morale).',
              dinars, water, morale, bonusPower, alliance: c.alliance, positive: true,
            };
          }
          morale = Math.max(0, morale - 5);
          return {
            text: c.isAr
              ? 'نظر إلى الصدقة بازدراء وقال: «هذا فقط؟!» ثم انصرف! تكدّر بعض الجند، لكن الأجر عند الله (-5% روح معنوية).'
              : 'He scoffed scornfully and walked away! Troops felt dismayed, yet your intention stands (-5% Morale).',
            dinars, water, morale, bonusPower, alliance: c.alliance, positive: false,
          };
        },
      },
      {
        labelAr: 'مقاسمته جزءاً من زاد الجيش (-1 زاد)',
        labelEn: 'Share Army Rations (-1 Supply)',
        costWater: 1,
        run: (c) => {
          const water = c.water - 1;
          let morale = c.morale;
          let bonusPower = c.bonusPower;
          if (Math.random() < 0.6) {
            bonusPower += 1;
            morale = Math.min(100, morale + 15);
            return {
              text: c.isAr
                ? 'شكرَكم ودعا لكم بالفتح المبين (+1 قوة جيش، +15% روح معنوية).'
                : 'He thanked you warmly and prayed for victory (+1 Army Power, +15% Morale).',
              dinars: c.dinars, water, morale, bonusPower, alliance: c.alliance, positive: true,
            };
          }
          morale = Math.min(100, morale + 6);
          return {
            text: c.isAr
              ? 'أكل حتى شبع وانصرف صامتاً؛ احتسبتم الأجر عند الله (+6% روح معنوية).'
              : 'He ate his fill and left in silence; reward is with God (+6% Morale).',
            dinars: c.dinars, water, morale, bonusPower, alliance: c.alliance, positive: true,
          };
        },
      },
      {
        labelAr: 'الاعتذار بلطف والدعاء له (0 دنانير)',
        labelEn: 'Decline Gently & Wish Well (0 Dinars)',
        run: (c) => ({
          text: c.isAr
            ? 'ردّ جميلٌ خيرٌ من منٍّ وأذى؛ واصل الجيش مسيره (+3% روح معنوية).'
            : 'A kind word is better than harshness; the army marched on (+3% Morale).',
          dinars: c.dinars,
          water: c.water,
          morale: Math.min(100, c.morale + 3),
          bonusPower: c.bonusPower,
          alliance: c.alliance,
          positive: true,
        }),
      },
    ],
  },
  {
    id: 'trust_stranger',
    img: OG_IMAGES.encStranger,
    icon: 'person_search',
    badgeAr: 'اختبار ثقة',
    badgeEn: 'Trust Test',
    subAr: 'الوثوق بالغريب',
    subEn: 'Trusting a Stranger',
    titleAr: 'دليلٌ غريبٌ يعرض خدماته',
    titleEn: 'A Mysterious Guide Offers Help',
    storyAr:
      'اعترض طريقَ السرية غريبٌ ملثّم يعرض إرشادكم إلى ثغرةٍ سرية ومخازن مؤونة، لكن نظراته تثير الريبة! هل تمشي وراءه وتسمع كلامه، أم تقاتله فوراً، أم تتجاهله وتمضي؟',
    storyEn:
      'A veiled stranger offers to guide your army to hidden caches, yet his gaze feels suspicious! Will you follow and listen, fight him immediately, or ignore him and march on?',
    choices: [
      {
        labelAr: 'السير وراءه وسماع كلامه (-5 دنانير ضيافة)',
        labelEn: 'Follow & Listen to Him (-5 Dinars)',
        costDinars: 5,
        run: (c) => {
          let dinars = c.dinars - 5;
          let water = c.water;
          let morale = c.morale;
          let bonusPower = c.bonusPower;
          if (Math.random() < 0.5) {
            dinars += 22;
            water += 2;
            bonusPower += 2;
            morale = Math.min(100, morale + 8);
            return {
              text: c.isAr
                ? 'صدق الغريب! دلّكم على قافلة إمدادٍ ومختصر آمن (+22 ديناراً، +2 زاد، +2 قوة جيش، +8% معنوية).'
                : 'He spoke the truth! He guided you to a hidden supply cache (+22 Dinars, +2 Supplies, +2 Power, +8% Morale).',
              dinars, water, morale, bonusPower, alliance: c.alliance, positive: true,
            };
          }
          const loss = computeHazardPowerLoss(10, morale, 0.45);
          dinars = Math.max(0, dinars - 12);
          water = Math.max(0, water - 1);
          morale = Math.max(0, morale - 12);
          bonusPower = Math.max(-14, bonusPower - loss);
          return {
            text: c.isAr
              ? `خيانة وغدر! استدرجكم الغريب إلى كمينٍ ثم سرق جزءاً من الخزينة (-12 ديناراً، -1 زاد، -${loss} قوة جيش، -12% معنوية)!`
              : `Betrayal! He led your vanguard into an ambush and stole supplies (-12 Dinars, -1 Supply, -${loss} Power, -12% Morale)!`,
            dinars, water, morale, bonusPower, alliance: c.alliance, positive: false,
          };
        },
      },
      {
        labelAr: 'مقاتلته فوراً درءاً للغدر (اشتباك استباقي)',
        labelEn: 'Fight Him Immediately (Preemptive Strike)',
        run: (c) => {
          if (Math.random() < 0.62) {
            return {
              text: c.isAr
                ? 'ضربة استباقية موفّقة! كان يتآمر بكمينٍ غادر، فتجنبتم مصيبةً كبرى وغنمتم (+12 ديناراً، +10% معنوية).'
                : 'Smart strike! He was plotting an ambush — you avoided a disaster and recovered supplies (+12 Dinars, +10% Morale).',
              dinars: c.dinars + 12,
              water: c.water,
              morale: Math.min(100, c.morale + 10),
              bonusPower: c.bonusPower,
              alliance: c.alliance,
              positive: true,
            };
          }
          const loss = computeHazardPowerLoss(6, c.morale, 0.4);
          return {
            text: c.isAr
              ? `تبين أنه كشافٌ متهور؛ انتهى الاشتباك سريعاً لكنه كلّف (-${loss} قوة جيش، -6% معنوية).`
              : `He was only a wary scout; the skirmish ended quickly (-${loss} Power, -6% Morale).`,
            dinars: c.dinars,
            water: c.water,
            morale: Math.max(0, c.morale - 6),
            bonusPower: Math.max(-14, c.bonusPower - loss),
            alliance: c.alliance,
            positive: false,
          };
        },
      },
      {
        labelAr: 'تجاهله وتركه في حاله (0 دنانير)',
        labelEn: 'Ignore Him & Move On (0 Dinars)',
        run: (c) => ({
          text: c.isAr
            ? 'تجاهلتم الغريب وواصلتم مسيركم بحذر تام دون مخاطرة (+4% روح معنوية).'
            : 'You left the stranger alone and marched on cautiously (+4% Morale).',
          dinars: c.dinars,
          water: c.water,
          morale: Math.min(100, c.morale + 4),
          bonusPower: c.bonusPower,
          alliance: c.alliance,
          positive: true,
        }),
      },
    ],
  },
  {
    id: 'alliance_pact',
    img: OG_IMAGES.encAlliance,
    icon: 'handshake',
    badgeAr: 'عهد وتحالف',
    badgeEn: 'Alliance Pact',
    subAr: 'إنشاء تحالف عسكري',
    subEn: 'Forging an Alliance',
    titleAr: 'مبعوث عشيرةٍ مجاورةٍ يطلب التحالف',
    titleEn: 'Envoy Proposes a Military Alliance',
    storyAr:
      'وصل مبعوثٌ يحمل ختماً شمعياً ويعرض تحالفاً يمدّكم بمقاتلين لمدة 3 أدوار مقابل 12 ديناراً. لكن احذر: قد يفي الحليف بعهده ويمدّك، أو يخونك خلال 3 حركات!',
    storyEn:
      'An envoy offers a 3-turn military pact for 12 Dinars. Beware: allies may honor the pact — or betray you within 3 turns!',
    choices: [
      {
        labelAr: 'إبرام التحالف (-12 ديناراً)',
        labelEn: 'Seal Alliance (-12 Dinars)',
        costDinars: 12,
        run: (c) => ({
          text: c.isAr
            ? 'تم توقيع ميثاق التحالف! انضمت سرية حليفة (+5 قوة جيش) وستظهر نواياهم خلال 3 أدوار.'
            : 'Alliance sealed! Allied riders joined (+5 Army Power). Their loyalty will be tested over the next 3 turns.',
          dinars: c.dinars - 12,
          water: c.water,
          morale: c.morale,
          bonusPower: c.bonusPower,
          alliance: {
            turnsLeft: 3,
            loyal: Math.random() < 0.55,
            bonus: 5,
            betrayAt: Math.floor(Math.random() * 3),
          },
          positive: true,
        }),
      },
      {
        labelAr: 'الاكتفاء بعهد سلمٍ وحسن جوار (مجاناً)',
        labelEn: 'Sign Simple Non-Aggression Pact (Free)',
        run: (c) => ({
          text: c.isAr
            ? 'أمنتم جانبهم بالكلمة الطيبة دون مخاطرة (+8% روح معنوية).'
            : 'Secured peaceful borders without risking betrayal (+8% Morale).',
          dinars: c.dinars,
          water: c.water,
          morale: Math.min(100, c.morale + 8),
          bonusPower: c.bonusPower,
          alliance: c.alliance,
          positive: true,
        }),
      },
    ],
  },
  {
    id: 'trust_amanah',
    img: OG_IMAGES.encAmanah,
    icon: 'balance',
    badgeAr: 'اختبار أمانة',
    badgeEn: 'Integrity Test',
    subAr: 'أداء الأمانة',
    subEn: 'Honoring the Trust',
    titleAr: 'صندوق ذهبٍ مفقودٌ لقافلةٍ تجارية',
    titleEn: 'Lost Merchant Gold Chest',
    storyAr:
      'عثر الكشافة على صندوقٍ مختومٍ سقط من قافلةٍ تاجرةٍ غادرت الواحة. الخزينة تحتاج للمال، فهل تردّ الأمانة إلى أهلها أم تحتفظ بها للجيش؟',
    storyEn:
      'Scouts found a sealed gold chest dropped by a merchant caravan. Your treasury needs funds — will you return the trust or keep it?',
    choices: [
      {
        labelAr: 'ردّ الأمانة كاملةً لأصحابها (مجاناً)',
        labelEn: 'Return the Full Chest to Owners (Free)',
        run: (c) => {
          if (Math.random() < 0.65) {
            return {
              text: c.isAr
                ? 'انبهر التجار بأمانتكم وكافأوكم بهديةٍ سخيةٍ ودعاء (+18 ديناراً، +18% روح معنوية).'
                : 'Amazed by your integrity, merchants rewarded your camp (+18 Dinars, +18% Morale).',
              dinars: c.dinars + 18,
              water: c.water,
              morale: Math.min(100, c.morale + 18),
              bonusPower: c.bonusPower,
              alliance: c.alliance,
              positive: true,
            };
          }
          return {
            text: c.isAr
              ? 'أخذ التجار مالهم وشهدوا بعدلكم؛ ارتفعت هيبة الجيش (+2 قوة جيش، +20% روح معنوية).'
              : 'Your justice spread across the oasis, inspiring the troops (+2 Army Power, +20% Morale).',
            dinars: c.dinars,
            water: c.water,
            morale: Math.min(100, c.morale + 20),
            bonusPower: c.bonusPower + 2,
            alliance: c.alliance,
            positive: true,
          };
        },
      },
      {
        labelAr: 'ضمّ الصندوق لخزينة الحرب',
        labelEn: 'Seize Gold for War Chest',
        run: (c) => ({
          text: c.isAr
            ? 'امتلأت الخزينة، لكن الجنود همسوا بعدم الرضا عن أخذ مال الغير (+15 ديناراً، -12% روح معنوية).'
            : 'Treasury grew, but soldiers murmured over taking lost property (+15 Dinars, -12% Morale).',
          dinars: c.dinars + 15,
          water: c.water,
          morale: Math.max(0, c.morale - 12),
          bonusPower: c.bonusPower,
          alliance: c.alliance,
          positive: false,
        }),
      },
    ],
  },
  {
    id: 'forgiveness_test',
    img: OG_IMAGES.encForgiveness,
    icon: 'favorite',
    badgeAr: 'اختبار خلق',
    badgeEn: 'Mercy Test',
    subAr: 'العفو عند المقدرة',
    subEn: 'Forgiveness in Strength',
    titleAr: 'أسيرٌ تائبٌ يطلب العفو',
    titleEn: 'A Repentant Captive Asks Mercy',
    storyAr:
      'أُلقي القبض على كشّافٍ معادٍ تائهٍ يطلب العفو مؤكداً أنه أُكره على القتال. العفو عند المقدرة من شيم الكرام، فما قرارك؟',
    storyEn:
      'A lost enemy scout is captured, begging for mercy and claiming he was forced to fight. Will you pardon him?',
    choices: [
      {
        labelAr: 'العفو عنه وإطلاق سراحه لوجه الله',
        labelEn: 'Pardon & Release Him Freely',
        run: (c) => {
          if (Math.random() < 0.6) {
            return {
              text: c.isAr
                ? 'عاهدكم على الصدق وكشف لكم مسالك العدو ثم انضمّ إليكم (+3 قوة جيش، +15% روح معنوية)!'
                : 'Touched by your mercy, he revealed enemy paths and joined you (+3 Army Power, +15% Morale)!',
              dinars: c.dinars,
              water: c.water,
              morale: Math.min(100, c.morale + 15),
              bonusPower: c.bonusPower + 3,
              alliance: c.alliance,
              positive: true,
            };
          }
          return {
            text: c.isAr
              ? 'انطلق حراً يدعو لكم؛ فازداد الجند ثقةً بعدل قيادتهم (+12% روح معنوية).'
              : 'He departed praying for you; troops admire your justice (+12% Morale).',
            dinars: c.dinars,
            water: c.water,
            morale: Math.min(100, c.morale + 12),
            bonusPower: c.bonusPower,
            alliance: c.alliance,
            positive: true,
          };
        },
      },
      {
        labelAr: 'مبادلته بمؤونةٍ وفدية',
        labelEn: 'Ransom for Gold & Supplies',
        run: (c) => ({
          text: c.isAr
            ? 'تمت المبادلة بنجاح (+12 ديناراً، +1 زاد، -5% روح معنوية).'
            : 'Ransom exchange completed (+12 Dinars, +1 Supply, -5% Morale).',
          dinars: c.dinars + 12,
          water: c.water + 1,
          morale: Math.max(0, c.morale - 5),
          bonusPower: c.bonusPower,
          alliance: c.alliance,
          positive: false,
        }),
      },
    ],
  },
  {
    id: 'mercy_animal',
    img: OG_IMAGES.encMercy,
    icon: 'water_drop',
    badgeAr: 'اختبار رحمة',
    badgeEn: 'Compassion Test',
    subAr: 'الرفق بالحيوان وإغاثة الكبد الرطبة',
    subEn: 'Mercy to Living Creatures',
    titleAr: 'إبلٌ وخيولٌ عطشى في الهجير',
    titleEn: 'Thirsty Mounts in the Scorching Heat',
    storyAr:
      'اشتدّ الحرّ على دوابّ القافلة وهي تحمل الأثقال. سقيها سيستهلك من زاد الماء، فهل تؤثر الرحمة أم تسرع بالمسير؟',
    storyEn:
      'The desert heat drains the pack animals. Watering them costs supplies — will you show mercy or push on?',
    choices: [
      {
        labelAr: 'سقي الدوابّ وإراحتها (-1 زاد)',
        labelEn: 'Water & Rest the Mounts (-1 Supply)',
        costWater: 1,
        run: (c) => ({
          text: c.isAr
            ? '«في كل كبدٍ رطبةٍ أجر» (متفق عليه) — استعادت الدواب نشاطها وبارك الله في المسير (+2 قوة جيش، +18% روح معنوية).'
            : 'Your compassion restored the mounts’ strength and blessed the march (+2 Army Power, +18% Morale).',
          dinars: c.dinars,
          water: c.water - 1,
          morale: Math.min(100, c.morale + 18),
          bonusPower: c.bonusPower + 2,
          alliance: c.alliance,
          positive: true,
        }),
      },
      {
        labelAr: 'توفير الماء ومواصلة السير سريعاً',
        labelEn: 'Save Water & March On',
        run: (c) => ({
          text: c.isAr
            ? 'أُنهكت الدواب وشعر الجند بالضيق (-6% روح معنوية).'
            : 'The mounts grew weary and morale dipped (-6% Morale).',
          dinars: c.dinars,
          water: c.water,
          morale: Math.max(0, c.morale - 6),
          bonusPower: c.bonusPower,
          alliance: c.alliance,
          positive: false,
        }),
      },
    ],
  },
  {
    id: 'shura_council',
    img: OG_IMAGES.encShura,
    icon: 'mosque',
    badgeAr: 'شورى وذكر',
    badgeEn: 'Shura & Faith',
    subAr: 'الشورى والاستخارة',
    subEn: 'Shura & Spiritual Counsel',
    titleAr: 'مجلس الشورى وذكر الله',
    titleEn: 'Council of Shura & Remembrance',
    storyAr: 'اجتمع قادة السرايا في حلقة ذكرٍ وشورى قبل اقتحام الحصون لتوحيد الكلمة ورفع المعنويات.',
    storyEn: 'Company commanders gather for Shura counsel and remembrance before the fortress assault to unify ranks.',
    choices: [
      {
        labelAr: 'تغليب الشورى وتنظيم الصفوف (مجاناً)',
        labelEn: 'Hold Shura & Unify Ranks (Free)',
        run: (c) => ({
          text: c.isAr
            ? 'اجتمعت القلوب على كلمةٍ واحدة (+2 قوة جيش، +20% روح معنوية).'
            : 'Hearts and ranks united in purpose (+2 Army Power, +20% Morale).',
          dinars: c.dinars,
          water: c.water,
          morale: Math.min(100, c.morale + 20),
          bonusPower: c.bonusPower + 2,
          alliance: c.alliance,
          positive: true,
        }),
      },
      {
        labelAr: 'تجهيز سرية استطلاع وتوكل (-6 دنانير)',
        labelEn: 'Equip Recon Detachment (-6 Dinars)',
        costDinars: 6,
        run: (c) => ({
          text: c.isAr
            ? 'عادت السرية بمعلوماتٍ ثمينة ومؤونة (+4 قوة جيش، +1 زاد).'
            : 'Scouts returned with vital intel and rations (+4 Army Power, +1 Supply).',
          dinars: c.dinars - 6,
          water: c.water + 1,
          morale: c.morale,
          bonusPower: c.bonusPower + 4,
          alliance: c.alliance,
          positive: true,
        }),
      },
    ],
  },
  {
    id: 'waqf_endowment',
    img: OG_IMAGES.encWaqf,
    icon: 'auto_awesome',
    badgeAr: 'وقف خيري',
    badgeEn: 'Waqf Endowment',
    subAr: 'الوقف الخيري للمرابطين',
    subEn: 'Waqf Endowment',
    titleAr: 'مبادرة وقف المرابطين',
    titleEn: 'Garrison Waqf Initiative',
    storyAr: 'عرض أهل الواحة المساهمة بوقفٍ خيري؛ فهل تخصّصه للفقراء والمرابطين أم لتأمين طرق القوافل؟',
    storyEn: 'Oasis elders offer a charitable Waqf; will you dedicate it to the needy & garrison or to caravan roads?',
    choices: [
      {
        labelAr: 'تخصيصه للفقراء والمرابطين (-12 ديناراً)',
        labelEn: 'Dedicate to Needy & Garrison (-12 Dinars)',
        costDinars: 12,
        run: (c) => {
          if (Math.random() < 0.65) {
            return {
              text: c.isAr
                ? 'بارك الله في الوقف فتطوّع فرسانٌ جدد (+4 قوة جيش، +25% روح معنوية).'
                : 'The Waqf flourished and new riders volunteered (+4 Army Power, +25% Morale).',
              dinars: c.dinars - 12,
              water: c.water,
              morale: Math.min(100, c.morale + 25),
              bonusPower: c.bonusPower + 4,
              alliance: c.alliance,
              positive: true,
            };
          }
          return {
            text: c.isAr
              ? 'نال الفقراء حاجتهم ودعوا لكم بالثبات (+18% روح معنوية).'
              : 'The needy were fed and prayed for your steadfastness (+18% Morale).',
            dinars: c.dinars - 12,
            water: c.water,
            morale: Math.min(100, c.morale + 18),
            bonusPower: c.bonusPower,
            alliance: c.alliance,
            positive: true,
          };
        },
      },
      {
        labelAr: 'شكرهم وتوجيهه لحماية القوافل',
        labelEn: 'Direct Toward Caravan Safety',
        run: (c) => ({
          text: c.isAr
            ? 'نشطت التجارة الآمنة ووصلت مساهمة للمعسكر (+10 دنانير، +8% روح معنوية).'
            : 'Safe trade resumed and boosted camp funds (+10 Dinars, +8% Morale).',
          dinars: c.dinars + 10,
          water: c.water,
          morale: Math.min(100, c.morale + 8),
          bonusPower: c.bonusPower,
          alliance: c.alliance,
          positive: true,
        }),
      },
    ],
  },
];

const PROGRESS_KEY = 'oasis_guardians_progress';

function loadWonMaps(): string[] {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const OasisGuardians: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isAr = lang === 'ar';

  const [mapIndex, setMapIndex] = useState(0);
  const [selectedTool, setSelectedTool] = useState<OGTool>('outpost');
  const [turn, setTurn] = useState(1);
  const [dinars, setDinars] = useState(OG_INITIAL_DINARS);
  const [water, setWater] = useState(OG_INITIAL_WATER);
  const [morale, setMorale] = useState(OG_INITIAL_MORALE);
  const [bonusPower, setBonusPower] = useState(0);
  const [alliance, setAlliance] = useState<OGAllianceState | null>(null);
  const encDeckMemRef = useRef<DeckState>({ remaining: [], lastId: null });
  const [wonMaps, setWonMaps] = useState<string[]>(loadWonMaps);
  const [lastXpAward, setLastXpAward] = useState(0);

  const [grid, setGrid] = useState<OGCell[][]>(() => {
    const g = createInitialGrid(0);
    recomputeCampaignNetwork(g, OG_INITIAL_MORALE, 0, null);
    return g;
  });

  const [logs, setLogs] = useState<string[]>(() => [
    isAr
      ? 'انطلقت الحملة من المعسكر الرئيسي. جهّز جيشك وحافظ على توازنك المعنوي!'
      : 'Campaign launched from the Main Camp. Build your army and keep morale high!',
  ]);
  const [inspectedCoords, setInspectedCoords] = useState<[number, number] | null>(null);
  const [result, setResult] = useState<'win' | 'lose' | null>(null);
  const [battleModal, setBattleModal] = useState<BattleModalState | null>(null);
  const [encounterModal, setEncounterModal] = useState<EncounterModalState | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const urls = Object.values(OG_IMAGES).filter((src) => src.endsWith('.webp'));
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, []);

  const networkStats = useMemo(() => {
    const copy = cloneGrid(grid);
    return recomputeCampaignNetwork(copy, morale, bonusPower, alliance);
  }, [alliance, bonusPower, grid, morale]);

  const armyPower = networkStats.armyPower;
  const linkedForts = networkStats.linkedForts;

  const yields = useMemo(() => computeCampaignYields(grid), [grid]);

  const pushLog = useCallback((msg: string) => {
    setLogs((prev) => [msg, ...prev].slice(0, 14));
  }, []);

  const resetCampaign = useCallback(
    (targetMapIndex: number, currentIsAr = isAr) => {
      const fresh = createInitialGrid(targetMapIndex);
      recomputeCampaignNetwork(fresh, OG_INITIAL_MORALE, 0, null);
      setMapIndex(targetMapIndex);
      setGrid(fresh);
      setTurn(1);
      setDinars(OG_INITIAL_DINARS);
      setWater(OG_INITIAL_WATER);
      setMorale(OG_INITIAL_MORALE);
      setBonusPower(0);
      setAlliance(null);
      setLastXpAward(0);
      setResult(null);
      setBattleModal(null);
      setEncounterModal(null);
      setInspectedCoords(null);
      setLogs([
        currentIsAr
          ? 'انطلقت الحملة من المعسكر الرئيسي. جهّز جيشك وحافظ على توازنك المعنوي!'
          : 'Campaign launched from the Main Camp. Build your army and keep morale high!',
      ]);
    },
    [isAr]
  );

  // Escape closes help modal cleanly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && helpOpen) setHelpOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [helpOpen]);

  const triggerVictory = useCallback(
    (nextMapIdx: number) => {
      const mapId = OG_MAPS[nextMapIdx].id;
      const isFirstClear = !wonMaps.includes(mapId);
      const xpGain = isFirstClear ? 120 : 60;
      if (isFirstClear) {
        const updated = [...wonMaps, mapId];
        setWonMaps(updated);
        try {
          localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
        } catch {
          // ignore storage quota errors
        }
      }
      addXp(xpGain);
      setLastXpAward(xpGain);
      playSound('success');
      setResult('win');
    },
    [addXp, wonMaps]
  );

  const checkAndHandleVictory = useCallback(
    (targetGrid: OGCell[][], nextMorale: number, nextBonus: number, nextAlliance: OGAllianceState | null) => {
      const copy = cloneGrid(targetGrid);
      const { linkedForts: forts } = recomputeCampaignNetwork(copy, nextMorale, nextBonus, nextAlliance);
      if (forts >= 3) {
        triggerVictory(mapIndex);
        return true;
      }
      return false;
    },
    [mapIndex, triggerVictory]
  );

  const commitGrid = useCallback(
    (nextGrid: OGCell[][], nextMorale: number, nextBonus: number, nextAlliance: OGAllianceState | null) => {
      recomputeCampaignNetwork(nextGrid, nextMorale, nextBonus, nextAlliance);
      setGrid(nextGrid);
      return nextGrid;
    },
    []
  );

  const getInspectorText = useCallback(
    (cell: OGCell | null): string => {
      if (!cell) {
        return isAr
          ? 'اضغط أو مرّر على أي خانة لمعرفة قوة العدو أو العائق أو تكلفة البناء.'
          : 'Tap or hover any tile to inspect enemy strength, obstacles, or build cost.';
      }
      if (cell.type === 'citadel') {
        return isAr
          ? 'المعسكر الرئيسي — قاعدة قيادة جيشك. انطلق منه لتحرير الحصون الثلاثة.'
          : 'Main Camp — Your army headquarters. Advance from here to liberate all 3 Fortresses.';
      }
      if (cell.type === 'fortress') {
        return cell.connected
          ? isAr
            ? 'حصن محرر! يدر +8 دنانير إضافية كل دور.'
            : 'Fortress Liberated! Yields +8 Dinars/turn.'
          : isAr
            ? 'حصن محاصر — قاتل الأعداء ومدّ جبهتك للوصول إليه وتحريره.'
            : 'Besieged Fortress — Fight enemies & extend your frontline to liberate it.';
      }
      if (cell.type === 'prayer') {
        return isAr
          ? 'مسجد الواحة — اضغط عند الاقتراب لإقامة الصلاة (+25% روح معنوية، +2 قوة، +4%/دور).'
          : 'Oasis Mosque — Visit when adjacent to pray (+25% Morale, +2 Power, +4%/turn).';
      }
      if (cell.type === 'prayer_active') {
        return isAr
          ? 'مصلى متصل — يمنح الجيش سكينةً وتوازناً (+4% روح معنوية كل دور).'
          : 'Active Prayer Sanctuary — Restores +4% Morale every turn.';
      }
      if (cell.type === 'surprise') {
        return isAr
          ? 'مفاجأة في الطريق — اضغط عند الاقتراب لمواجهة حدث روحي أو تحالف.'
          : 'Roadside Surprise — Tap when adjacent for a spiritual encounter or alliance.';
      }
      if (cell.type === 'trap' && cell.protected) {
        return isAr
          ? 'فخ معادٍ مكشوف! برج المراقبة يحمي الخانة — اضغط لتفكيكه (+5 دنانير).'
          : 'Enemy Trap spotted! Protected by Watchtower — tap to disarm (+5 Dinars).';
      }
      if ((cell.type === 'army' || cell.type === 'monster') && cell.enemy) {
        const eName = isAr ? cell.enemy.nameAr : cell.enemy.nameEn;
        return isAr
          ? `${eName} (القوة: ${cell.enemy.power}) — يشن غارةً عند إنهاء الدور إذا جاور جبهتك! اضغط لمقاتلته.`
          : `${eName} (Power: ${cell.enemy.power}) — Raids your adjacent frontline on End Turn! Tap to battle.`;
      }
      if (cell.type === 'liberated') {
        return isAr
          ? 'أرض محررة — ممر آمن مفتوح لتقدم قواتك.'
          : 'Liberated Ground — Safe passage open for your troops.';
      }
      if (cell.type === 'outpost') {
        return isAr
          ? 'ثكنة إمداد — تمنح +3 قوة جيش وتدر +10 دنانير كل دور.'
          : 'Supply Outpost — Grants +3 Army Power & yields +10 Dinars/turn.';
      }
      if (cell.type === 'guard') {
        return isAr
          ? 'برج مراقبة — +2 قوة، يحمي 3×3 من الغارات والأفخاخ والعواصف.'
          : 'Watchtower — +2 Power, guards 3×3 from raids, traps & storms.';
      }
      if (cell.type === 'well') {
        return isAr
          ? 'بئر المعسكر — يربط الجبهة ويدر +2 زاد كل دور.'
          : 'Camp Well — Links frontline & yields +2 Supplies/turn.';
      }
      if (cell.type === 'oasis') {
        return isAr
          ? 'واحة طبيعية — تدر +2 زاد مجاناً عند ربطها بالجبهة.'
          : 'Natural Oasis — Free linked hub yielding +2 Supplies/turn when connected.';
      }
      if (cell.type === 'mountain') {
        return isAr
          ? 'سلسلة جبال وعرة — عائق طبيعي لا يمكن عبوره.'
          : 'Rugged Mountains — Impassable obstacle.';
      }
      if (cell.type === 'barricade') {
        return isAr
          ? 'متراس حجري معادٍ — يمكن هدمه بـ 10 دنانير عند الاقتراب منه.'
          : 'Enemy Stone Barricade — Demolish for 10 Dinars when adjacent.';
      }
      if (cell.type === 'storm') {
        return isAr
          ? 'عاصفة رملية! اختر «برج مراقبة» (20 دينار + 1 زاد) لإزالتها.'
          : 'Sandstorm! Select Watchtower (20 Dinars + 1 Supply) to clear it.';
      }
      if (hasAdjacentConnected(grid, cell.r, cell.c)) {
        const toolName =
          selectedTool === 'outpost'
            ? isAr ? 'ثكنة إمداد (25 دينار)' : 'Supply Outpost (25 Dinars)'
            : selectedTool === 'guard'
              ? isAr ? 'برج مراقبة (20 دينار + 1 زاد)' : 'Watchtower (20 Dinars + 1 Supply)'
              : selectedTool === 'prayer'
                ? isAr ? 'مصلى ميداني (15 دينار)' : 'Field Prayer Tent (15 Dinars)'
                : isAr ? 'بئر المعسكر (15 دينار)' : 'Camp Well (15 Dinars)';
        return `${isAr ? 'خانة متاحة (+) — اضغط لبناء: ' : 'Buildable tile (+) — Tap to build: '}${toolName}`;
      }
      return isAr
        ? 'صحراء بعيدة — تقدّم بجبهتك أولاً لتصل إلى جوار هذه الخانة.'
        : 'Distant desert — Advance your frontline closer to reach this tile.';
    },
    [grid, isAr, selectedTool]
  );

  const inspectedCell = inspectedCoords ? grid[inspectedCoords[0]]?.[inspectedCoords[1]] ?? null : null;

  const openSurpriseEncounter = (cell: OGCell) => {
    const pool = OG_MAPS[mapIndex].encPool;
    const poolIds = pool.map((idx) => ENCOUNTERS[idx]?.id).filter((id): id is string => Boolean(id));
    const chosenId = popRandomDeckId(poolIds, `og_enc_session_deck_${mapIndex}_v1`, encDeckMemRef.current);
    const enc = ENCOUNTERS.find((e) => e.id === chosenId) ?? ENCOUNTERS[pool[0]];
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

  const handleTileClick = (r: number, c: number) => {
    setInspectedCoords([r, c]);
    if (result || battleModal || encounterModal) return;

    const nextGrid = cloneGrid(grid);
    const cell = nextGrid[r][c];
    const isAdj = hasAdjacentConnected(nextGrid, r, c);

    if (cell.type === 'oasis') {
      playSound('click');
      pushLog(isAr ? 'واحة طبيعية متصلة تدر +2 زاد كل دور!' : 'Natural Oasis linked — yields +2 Supplies/turn!');
      return;
    }

    if (cell.type === 'prayer') {
      if (!isAdj) {
        playSound('error');
        pushLog(
          isAr
            ? 'اقترب بجبهتك أولاً! يجب أن تكون الخانة مجاورة لأرضك المتصلة.'
            : 'Advance your frontline first! Tile must be adjacent to your connected territory.'
        );
        return;
      }
      cell.type = 'prayer_active';
      const nextMorale = Math.min(100, morale + 25);
      const nextBonus = bonusPower + 2;
      setMorale(nextMorale);
      setBonusPower(nextBonus);
      commitGrid(nextGrid, nextMorale, nextBonus, alliance);
      playSound('save');
      pushLog(
        isAr
          ? 'أقام الجنود الصلاة في المسجد! (+25% روح معنوية، +2 توازن جيش، +4%/دور)'
          : 'Troops gathered for prayer at the Mosque! (+25% Morale, +2 Army Balance, +4%/turn)'
      );
      checkAndHandleVictory(nextGrid, nextMorale, nextBonus, alliance);
      return;
    }

    if (cell.type === 'prayer_active') {
      playSound('click');
      pushLog(
        isAr
          ? 'المسجد متصل بجبهتك بالفعل ويمنح +4% روح معنوية كل دور.'
          : 'Mosque is already connected and restores +4% Morale each turn.'
      );
      return;
    }

    if (cell.type === 'surprise') {
      if (!isAdj) {
        playSound('error');
        pushLog(
          isAr
            ? 'اقترب بجبهتك أولاً! يجب أن تكون الخانة مجاورة لأرضك المتصلة.'
            : 'Advance your frontline first! Tile must be adjacent to your connected territory.'
        );
        return;
      }
      openSurpriseEncounter(cell);
      return;
    }

    if (cell.type === 'trap') {
      if (!isAdj) {
        playSound('error');
        pushLog(
          isAr
            ? 'اقترب بجبهتك أولاً! يجب أن تكون الخانة مجاورة لأرضك المتصلة.'
            : 'Advance your frontline first! Tile must be adjacent to your connected territory.'
        );
        return;
      }
      if (cell.protected) {
        cell.type = 'liberated';
        setDinars((d) => d + 5);
        commitGrid(nextGrid, morale, bonusPower, alliance);
        playSound('coin');
        pushLog(
          isAr
            ? 'رصد برج المراقبة فخاً معادياً وفكّكه بأمان (+5 دنانير)!'
            : 'Watchtower spotted and disarmed an enemy trap safely (+5 Dinars)!'
        );
        checkAndHandleVictory(nextGrid, morale, bonusPower, alliance);
      } else {
        const trapPowerLoss = computeHazardPowerLoss(10, morale, 0.45);
        const nextWater = Math.max(0, water - 1);
        const nextMorale = Math.max(0, morale - 12);
        const nextBonus = Math.max(-14, bonusPower - trapPowerLoss);
        cell.type = 'desert';
        setWater(nextWater);
        setMorale(nextMorale);
        setBonusPower(nextBonus);
        commitGrid(nextGrid, nextMorale, nextBonus, alliance);
        playSound('hit');
        pushLog(
          isAr
            ? `انفجر كمين رملي تحت أقدام الطليعة! (-1 زاد، -${trapPowerLoss} قوة جيش، -12% روح معنوية)`
            : `A hidden sand trap sprang on your vanguard! (-1 Supply, -${trapPowerLoss} Army Power, -12% Morale)`
        );
        setEncounterModal({
          img: OG_IMAGES.trapAmbush,
          icon: 'warning',
          badge: isAr ? 'كمين مفاجئ!' : 'Surprise Trap!',
          subtitle: isAr ? 'أفخاخ الصحراء الخفية' : 'Hidden Desert Trap',
          title: isAr ? 'انفجار كمينٍ رملي تحت الطليعة!' : 'Hidden Sand Trap Sprung!',
          story: isAr
            ? 'كانت هذه الرمال تخفي فخاً معادياً دون تغطية برج مراقبة! قلّصت الروح المعنوية المرتفعة حجم الاستنزاف في القوة العسكرية.'
            : 'This desert tile concealed an enemy trap outside Watchtower range! Higher morale helps cushion your military power losses.',
          choices: [],
          outcomeText: isAr
            ? `الخسائر: -1 زاد، -${trapPowerLoss} قوة جيش، -12% روح معنوية`
            : `Losses: -1 Supply, -${trapPowerLoss} Army Power, -12% Morale`,
          cellCoords: null,
        });
      }
      return;
    }

    if ((cell.type === 'army' || cell.type === 'monster') && cell.enemy) {
      if (!isAdj) {
        playSound('error');
        pushLog(
          isAr
            ? 'اقترب بجبهتك أولاً! يجب أن تكون الخانة مجاورة لأرضك المتصلة.'
            : 'Advance your frontline first! Tile must be adjacent to your connected territory.'
        );
        return;
      }
      const enemySnapshot = { ...cell.enemy };
      const outcomeRes = resolveBattleOutcome(armyPower, enemySnapshot, dinars, water, morale);
      const nextDinars = Math.max(0, dinars + outcomeRes.dinarDelta);
      const nextWater = Math.max(0, water + outcomeRes.waterDelta);
      const nextMorale = Math.max(0, morale + outcomeRes.moraleDelta);
      const nextBonus = Math.max(-14, bonusPower + outcomeRes.bonusPowerDelta);
      const gap = enemySnapshot.power - armyPower;
      const eName = isAr ? enemySnapshot.nameAr : enemySnapshot.nameEn;

      let lootText = '';
      let lootItems: BattleLootItem[] = [];
      let fieldStatusText = '';
      const fmtSigned = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
      const unitG = isAr ? 'د' : 'G';
      const unitW = isAr ? 'م' : 'W';
      const unitP = isAr ? 'ق' : 'P';

      if (outcomeRes.outcome === 'decisive') {
        cell.type = 'liberated';
        cell.enemy = null;
        lootItems = [
          { value: fmtSigned(outcomeRes.dinarDelta), unit: unitG },
          { value: fmtSigned(outcomeRes.bonusPowerDelta), unit: unitP },
        ];
        lootText = lootItems.map((it) => `\u2066${it.value}\u2069 ${it.unit}`).join(' · ');
        fieldStatusText = isAr
          ? outcomeRes.waterDelta === 0
            ? `نصرٌ حاسم! طُرحت قوة العدو (\u2066${enemySnapshot.power}\u2069) وخسرت \u2066${Math.abs(outcomeRes.bonusPowerDelta)}\u2069 قوة جيش (الروح المعنوية خفّضت الاستنزاف \u2066${outcomeRes.moraleMitigationPct}%\u2069).`
            : `نصرٌ حاسم! خسائر المعركة: \u2066${outcomeRes.bonusPowerDelta}\u2069 قوة (تخفيف معنوية \u2066${outcomeRes.moraleMitigationPct}%\u2069) و\u2066${outcomeRes.waterDelta}\u2069 زاد.`
          : outcomeRes.waterDelta === 0
            ? `Decisive victory! Enemy (${enemySnapshot.power}) subtracted — lost ${Math.abs(outcomeRes.bonusPowerDelta)} Power (Morale reduced attrition by ${outcomeRes.moraleMitigationPct}%).`
            : `Sector cleared! Lost ${Math.abs(outcomeRes.bonusPowerDelta)} Power (Morale mitigated ${outcomeRes.moraleMitigationPct}%), ${outcomeRes.waterDelta} Supply.`;
        playSound('match');
        pushLog(`${isAr ? 'انتصار حاسم على ' : 'Decisive win vs '}${eName} (${lootText})`);
      } else if (outcomeRes.outcome === 'hard') {
        cell.type = 'liberated';
        cell.enemy = null;
        lootItems = [
          ...(outcomeRes.dinarDelta < 0 ? [{ value: fmtSigned(outcomeRes.dinarDelta), unit: unitG }] : []),
          { value: fmtSigned(outcomeRes.waterDelta), unit: unitW },
          { value: fmtSigned(outcomeRes.bonusPowerDelta), unit: unitP },
        ];
        lootText = lootItems.map((it) => `\u2066${it.value}\u2069 ${it.unit}`).join(' · ');
        fieldStatusText = isAr
          ? `نصر صعب! فارق القوة (\u2066${gap}\u2069) — خسرت \u2066${Math.abs(outcomeRes.bonusPowerDelta)}\u2069 قوة جيش (خفّضت المعنوية الاستنزاف \u2066${outcomeRes.moraleMitigationPct}%\u2069)!`
          : `Hard win! Gap (${gap}) — lost ${Math.abs(outcomeRes.bonusPowerDelta)} Power (Morale mitigated ${outcomeRes.moraleMitigationPct}%)!`;
        playSound('dash');
        pushLog(`${isAr ? 'نصر صعب على ' : 'Hard win vs '}${eName} (${lootText})`);
      } else {
        cell.enemy.power = outcomeRes.remainingEnemyPower;
        lootItems = [
          { value: fmtSigned(outcomeRes.bonusPowerDelta), unit: unitP },
          { value: fmtSigned(outcomeRes.waterDelta), unit: unitW },
          { value: `${fmtSigned(outcomeRes.moraleDelta)}%`, unit: isAr ? 'معنوية' : 'Morale' },
        ];
        lootText = lootItems.map((it) => `\u2066${it.value}\u2069 ${it.unit}`).join(' · ');
        fieldStatusText = isAr
          ? `طُرحت قوتك (\u2066${armyPower}\u2069) من قوة العدو (\u2066${enemySnapshot.power}\u2069) فتبقّى \u2066${outcomeRes.remainingEnemyPower}\u2069، وخسر الجيش \u2066${Math.abs(outcomeRes.bonusPowerDelta)}\u2069 قوة (تخفيف معنوية \u2066${outcomeRes.moraleMitigationPct}%\u2069)!`
          : `Your Power (${armyPower}) struck Enemy (${enemySnapshot.power}), leaving ${outcomeRes.remainingEnemyPower}, while your army lost ${Math.abs(outcomeRes.bonusPowerDelta)} Power (${outcomeRes.moraleMitigationPct}% morale mitigation)!`;
        playSound('hit');
        pushLog(
          `${isAr ? 'اشتباك مع ' : 'Clashed with '}${eName} (${lootText}${isAr ? ' · تبقّت قوته ' : ' · left at '}${outcomeRes.remainingEnemyPower})`
        );
      }

      setDinars(nextDinars);
      setWater(nextWater);
      setMorale(nextMorale);
      setBonusPower(nextBonus);
      commitGrid(nextGrid, nextMorale, nextBonus, alliance);
      setBattleModal({
        enemy: enemySnapshot,
        outcome: outcomeRes.outcome,
        yourPower: armyPower,
        enemyPower: enemySnapshot.power,
        lootText,
        lootItems,
        fieldStatusText,
      });
      return;
    }

    if (cell.type === 'barricade') {
      if (!isAdj) {
        playSound('error');
        pushLog(
          isAr
            ? 'اقترب بجبهتك أولاً! يجب أن تكون الخانة مجاورة لأرضك المتصلة.'
            : 'Advance your frontline first! Tile must be adjacent to your connected territory.'
        );
        return;
      }
      if (dinars < 10) {
        playSound('error');
        pushLog(isAr ? 'الموارد غير كافية لهذا الأمر!' : 'Not enough resources for this action!');
        return;
      }
      setDinars((d) => d - 10);
      cell.type = 'desert';
      commitGrid(nextGrid, morale, bonusPower, alliance);
      playSound('dash');
      pushLog(
        isAr
          ? 'تم تدمير المتراس الحجري (-10 دنانير) وفتح الممر للقوات!'
          : 'Stone Barricade demolished (-10 Dinars)! Path is open.'
      );
      return;
    }

    if (cell.type !== 'desert' && cell.type !== 'storm') return;

    if (!isAdj) {
      playSound('error');
      pushLog(
        isAr
          ? 'اقترب بجبهتك أولاً! يجب أن تكون الخانة مجاورة لأرضك المتصلة.'
          : 'Advance your frontline first! Tile must be adjacent to your connected territory.'
      );
      return;
    }

    if (cell.type === 'storm' && selectedTool !== 'guard') {
      playSound('error');
      pushLog(
        isAr
          ? 'عاصفة رملية تعيق التقدم! اختر «برج مراقبة» لإزالتها.'
          : 'Sandstorm blocks advance! Select Watchtower to clear it.'
      );
      return;
    }

    let nextDinars = dinars;
    let nextWater = water;
    let nextMorale = morale;

    if (selectedTool === 'outpost') {
      if (dinars < 25) {
        playSound('error');
        pushLog(isAr ? 'الموارد غير كافية لهذا الأمر!' : 'Not enough resources for this action!');
        return;
      }
      nextDinars -= 25;
      cell.type = 'outpost';
      playSound('click');
    } else if (selectedTool === 'guard') {
      if (dinars < 20 || water < 1) {
        playSound('error');
        pushLog(isAr ? 'الموارد غير كافية لهذا الأمر!' : 'Not enough resources for this action!');
        return;
      }
      const wasStorm = cell.type === 'storm';
      nextDinars -= 20;
      nextWater -= 1;
      cell.type = 'guard';
      let clearedAny = wasStorm;
      const dirs: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < OG_GRID_SIZE && nc >= 0 && nc < OG_GRID_SIZE && nextGrid[nr][nc].type === 'storm') {
          nextGrid[nr][nc].type = 'desert';
          clearedAny = true;
        }
      }
      playSound('save');
      if (clearedAny) {
        pushLog(
          isAr
            ? 'أزال برج المراقبة العاصفة الرملية وحمى الجبهة!'
            : 'Watchtower cleared the sandstorm and fortified the sector!'
        );
      }
    } else if (selectedTool === 'well') {
      if (dinars < 15) {
        playSound('error');
        pushLog(isAr ? 'الموارد غير كافية لهذا الأمر!' : 'Not enough resources for this action!');
        return;
      }
      nextDinars -= 15;
      cell.type = 'well';
      playSound('click');
    } else if (selectedTool === 'prayer') {
      if (dinars < 15) {
        playSound('error');
        pushLog(isAr ? 'الموارد غير كافية لهذا الأمر!' : 'Not enough resources for this action!');
        return;
      }
      nextDinars -= 15;
      cell.type = 'prayer_active';
      nextMorale = Math.min(100, morale + 20);
      playSound('save');
      pushLog(
        isAr
          ? 'أُقيم مصلى ميداني (+20% روح معنوية، +4%/دور)!'
          : 'Field Prayer Tent built (+20% Morale, +4%/turn)!'
      );
    }

    setDinars(nextDinars);
    setWater(nextWater);
    setMorale(nextMorale);
    commitGrid(nextGrid, nextMorale, bonusPower, alliance);
    checkAndHandleVictory(nextGrid, nextMorale, bonusPower, alliance);
  };

  const handleEncounterChoice = (choice: EncounterChoice) => {
    if (!encounterModal) return;
    const outcome = choice.run({ isAr, dinars, water, morale, bonusPower, alliance });
    setDinars(outcome.dinars);
    setWater(outcome.water);
    setMorale(outcome.morale);
    setBonusPower(outcome.bonusPower);
    setAlliance(outcome.alliance);
    playSound(outcome.positive ? 'coin' : 'hit');
    pushLog(outcome.text);

    const nextGrid = cloneGrid(grid);
    if (encounterModal.cellCoords) {
      const [er, ec] = encounterModal.cellCoords;
      nextGrid[er][ec].type = 'liberated';
    }
    commitGrid(nextGrid, outcome.morale, outcome.bonusPower, outcome.alliance);
    setEncounterModal((prev) =>
      prev
        ? {
            ...prev,
            choices: [],
            outcomeText: outcome.text,
          }
        : null
    );
  };

  const handleEndTurn = () => {
    if (result || battleModal || encounterModal) return;
    const y = computeCampaignYields(grid);
    let nextDinars = dinars + y.dinars;
    let nextWater = water + y.water;
    let nextMorale = Math.min(100, morale + y.morale);
    let nextBonus = bonusPower;
    let nextAlliance = alliance ? { ...alliance } : null;
    const nextTurn = turn + 1;
    const nextGrid = cloneGrid(grid);
    const newLogs: string[] = [];

    if (nextAlliance) {
      nextAlliance.turnsLeft -= 1;
      if (
        !nextAlliance.loyal &&
        (nextAlliance.turnsLeft === nextAlliance.betrayAt || nextAlliance.turnsLeft <= 0)
      ) {
        nextDinars = Math.max(0, nextDinars - 10);
        nextMorale = Math.max(0, nextMorale - 15);
        newLogs.push(
          isAr
            ? 'خيانة الحليف! غدر بكم الحليف المتقلّب وانسحب بمقاتليه (-5 قوة، -10 دنانير، -15% روح معنوية)!'
            : 'Alliance Betrayal! Your ally broke the pact and withdrew (-5 Power, -10 Dinars, -15% Morale)!'
        );
        nextAlliance = null;
      } else if (nextAlliance.loyal && nextAlliance.turnsLeft <= 0) {
        nextDinars += 15;
        nextWater += 2;
        newLogs.push(
          isAr
            ? 'وفّى الحليف بعهده بعد 3 أدوار وأرسل إمدادات (+15 ديناراً، +2 زاد)!'
            : 'Your loyal ally honored the 3-turn pact and sent supplies (+15 Dinars, +2 Supplies)!'
        );
        nextAlliance = null;
      } else {
        newLogs.push(
          isAr
            ? `التحالف صامد (${nextAlliance.turnsLeft} أدوار متبقية للعهد).`
            : `Alliance active (${nextAlliance.turnsLeft} turns remaining).`
        );
      }
    }

    const dirs: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let raidCount = 0;
    for (let r = 0; r < OG_GRID_SIZE; r++) {
      for (let c = 0; c < OG_GRID_SIZE; c++) {
        const cell = nextGrid[r][c];
        if ((cell.type === 'army' || cell.type === 'monster') && cell.enemy) {
          let adjConn: OGCell | null = null;
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < OG_GRID_SIZE && nc >= 0 && nc < OG_GRID_SIZE && nextGrid[nr][nc].connected) {
              adjConn = nextGrid[nr][nc];
              break;
            }
          }
          if (adjConn && raidCount < 2) {
            raidCount++;
            const eName = isAr ? cell.enemy.nameAr : cell.enemy.nameEn;
            if (adjConn.protected) {
              nextMorale = Math.max(0, nextMorale - 3);
              newLogs.push(
                isAr
                  ? `صدّ برج المراقبة غارة «${eName}» (-3% روح معنوية).`
                  : `Watchtower repelled raid by ${eName} (-3% Morale).`
              );
            } else {
              const dLoss = cell.enemy.role === 'raider' ? 6 : 3;
              const pLoss = computeHazardPowerLoss(cell.enemy.power, nextMorale, cell.enemy.role === 'legion' || cell.enemy.role === 'beast' ? 0.28 : 0.2);
              nextDinars = Math.max(0, nextDinars - dLoss);
              nextMorale = Math.max(0, nextMorale - 8);
              nextBonus = Math.max(-14, nextBonus - pLoss);
              if (cell.enemy.role === 'beast') nextWater = Math.max(0, nextWater - 1);
              newLogs.push(
                isAr
                  ? `شنّ «${eName}» غارةً على جبهتك! (-${dLoss} دينار، -${pLoss} قوة جيش، -8% روح معنوية)`
                  : `${eName} raided your frontline! (-${dLoss} Dinars, -${pLoss} Army Power, -8% Morale)`
              );
            }
          }
        }
      }
    }

    const stormTargets: Array<[number, number]> = [];
    for (let r = 0; r < OG_GRID_SIZE; r++) {
      for (let c = 0; c < OG_GRID_SIZE; c++) {
        if (nextGrid[r][c].type === 'storm') {
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (
              nr >= 0 &&
              nr < OG_GRID_SIZE &&
              nc >= 0 &&
              nc < OG_GRID_SIZE &&
              nextGrid[nr][nc].type === 'desert' &&
              !nextGrid[nr][nc].protected
            ) {
              stormTargets.push([nr, nc]);
            }
          }
        }
      }
    }
    if (stormTargets.length > 0 && nextTurn % 2 === 0) {
      const [sr, sc] = stormTargets[Math.floor(Math.random() * stormTargets.length)];
      nextGrid[sr][sc].type = 'storm';
      const stormLoss = computeHazardPowerLoss(8, nextMorale, 0.35);
      nextBonus = Math.max(-14, nextBonus - stormLoss);
      nextMorale = Math.max(0, nextMorale - 4);
      newLogs.push(
        isAr
          ? `زحفت عاصفة رملية وأرهقت الصفوف (-${stormLoss} قوة جيش، -4% معنوية)!`
          : `A sandstorm struck an unprotected sector (-${stormLoss} Army Power, -4% Morale)!`
      );
    }

    setDinars(nextDinars);
    setWater(nextWater);
    setMorale(nextMorale);
    setBonusPower(nextBonus);
    setAlliance(nextAlliance);
    setTurn(nextTurn);
    commitGrid(nextGrid, nextMorale, nextBonus, nextAlliance);
    if (newLogs.length > 0) {
      setLogs((prev) => [...newLogs.reverse(), ...prev].slice(0, 14));
    }

    playSound(raidCount > 0 ? 'hit' : 'click');

    const wonNow = checkAndHandleVictory(nextGrid, nextMorale, nextBonus, nextAlliance);
    if (!wonNow) {
      if (nextWater < 0 || nextTurn > OG_MAX_TURNS) {
        playSound('error');
        setResult('lose');
      } else if (nextTurn >= 2 && Math.random() < 0.38) {
        const turnIds = ENCOUNTERS.map((e) => e.id);
        const chosenId = popRandomDeckId(turnIds, 'og_turn_enc_session_deck_v1', encDeckMemRef.current);
        const randEnc = ENCOUNTERS.find((e) => e.id === chosenId) ?? ENCOUNTERS[0];
        playSound('chime');
        setEncounterModal({
          img: randEnc.img,
          icon: randEnc.icon,
          badge: isAr ? randEnc.badgeAr : randEnc.badgeEn,
          subtitle: isAr ? randEnc.subAr : randEnc.subEn,
          title: isAr ? randEnc.titleAr : randEnc.titleEn,
          story: isAr ? randEnc.storyAr : randEnc.storyEn,
          choices: randEnc.choices,
          outcomeText: null,
          cellCoords: null,
        });
      }
    }
  };

  const tools: Array<{
    id: OGTool;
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
      id: 'outpost',
      icon: 'flag',
      titleAr: 'ثكنة إمداد',
      titleEn: 'Supply Outpost',
      descAr: '+3 قوة و +10 دنانير/دور',
      descEn: '+3 Power & +10 D/turn',
      costAr: '25 د',
      costEn: '25 G',
      iconWrap: 'bg-light-primary text-white',
      costColor: 'text-light-secondary',
    },
    {
      id: 'guard',
      icon: 'shield',
      titleAr: 'برج مراقبة',
      titleEn: 'Watchtower',
      descAr: '+2 قوة ويحمي 3×3',
      descEn: '+2 Power & guards 3×3',
      costAr: '20 د + 1 م',
      costEn: '20G + 1W',
      iconWrap: 'bg-light-tertiary text-white',
      costColor: 'text-light-primary',
    },
    {
      id: 'well',
      icon: 'water_drop',
      titleAr: 'بئر المعسكر',
      titleEn: 'Camp Well',
      descAr: 'يمد الطريق و +2 زاد/دور',
      descEn: 'Links & +2 Water/turn',
      costAr: '15 د',
      costEn: '15 G',
      iconWrap: 'bg-light-secondary-container text-light-on-secondary-container',
      costColor: 'text-light-secondary',
    },
    {
      id: 'prayer',
      icon: 'mosque',
      titleAr: 'مصلى ميداني',
      titleEn: 'Prayer Tent',
      descAr: '+20% معنوية و +4%/دور',
      descEn: '+20% Morale & +4%/turn',
      costAr: '15 د',
      costEn: '15 G',
      iconWrap: 'bg-light-primary/15 text-light-primary',
      costColor: 'text-light-primary',
    },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      {/* Sticky Strategy Header — clean on mobile, tablet, and desktop */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => {
              playSound('click');
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface text-xs font-bold hover:border-accent transition-colors cursor-pointer shrink-0"
          >
            <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
            <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
          </button>
          <div className="w-9 h-9 rounded-xl bg-light-primary text-light-secondary-container flex items-center justify-center border border-accent shadow-sm shrink-0">
            <Icon name="shield" size={19} />
          </div>
          <div className="flex flex-col leading-tight min-w-0">
            <h1 className="font-display font-bold text-base sm:text-lg text-light-primary truncate">
              {isAr ? 'حراس الواحة — الحملة العسكرية' : 'Oasis Guardians — Military Campaign'}
            </h1>
            <span className="hidden lg:block text-xs text-light-on-surface-variant truncate">
              {isAr
                ? 'قاتل الجيوش والوحوش وحرّر الحصون الثلاثة انطلاقاً من المعسكر الرئيسي'
                : 'Battle hostile armies & desert beasts to liberate all 3 Fortresses from the Main Camp'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Desktop Campaign Selector */}
          <div
            className="hidden lg:flex items-center gap-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant p-1"
            role="group"
            aria-label={isAr ? 'اختيار الجبهة' : 'Scenario selector'}
          >
            {OG_MAPS.map((m, idx) => {
              const cleared = wonMaps.includes(m.id);
              const active = mapIndex === idx;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    playSound('click');
                    resetCampaign(idx);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                    active
                      ? 'bg-light-primary text-white'
                      : 'text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  <span>{isAr ? m.nameAr : m.nameEn}</span>
                  {cleared && <Icon name="check_circle" size={13} className={active ? 'text-accent' : 'text-success'} />}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              playSound('click');
              setHelpOpen(true);
            }}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-light-secondary-container text-light-on-secondary-container border border-accent text-xs font-bold hover:opacity-95 cursor-pointer"
          >
            <Icon name="help" size={15} />
            <span>{isAr ? 'كيف تلعب؟' : 'How to Play'}</span>
          </button>

          <button
            onClick={() => {
              playSound('click');
              resetCampaign(mapIndex);
            }}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-xs font-bold text-light-on-surface hover:border-accent cursor-pointer"
          >
            <Icon name="restart_alt" size={15} />
            <span>{isAr ? 'إعادة' : 'Reset'}</span>
          </button>

          <button
            onClick={toggleSound}
            aria-label={soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute') : isAr ? 'تشغيل الصوت' : 'Unmute'}
            className="hidden lg:flex w-9 h-9 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-primary items-center justify-center hover:border-accent cursor-pointer"
          >
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={16} />
          </button>

          <button
            onClick={() => {
              playSound('click');
              toggleLang();
            }}
            className="px-2.5 h-9 rounded-lg bg-light-primary text-white text-xs font-bold cursor-pointer"
          >
            {isAr ? 'EN' : 'عربي'}
          </button>

          {/* Compact Dropdown for Phone & Tablet */}
          <div className="lg:hidden">
            <MobileMenuDropdown
              alwaysVisible
              dir={isAr ? 'rtl' : 'ltr'}
              ariaLabel={isAr ? 'إعدادات الحملة' : 'Campaign Settings'}
              buttonClassName="bg-light-surface-container-low border-light-outline-variant text-light-primary"
              panelClassName="bg-light-surface border-light-outline-variant text-light-on-surface"
            >
              {(close) => (
                <div className="space-y-2.5 text-xs">
                  <div className="space-y-1.5">
                    <span className="font-bold text-light-on-surface-variant block px-1">
                      {isAr ? 'الجبهة العسكرية' : 'Campaign Front'}
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {OG_MAPS.map((m, idx) => (
                        <button
                          key={m.id}
                          onClick={() => {
                            playSound('click');
                            resetCampaign(idx);
                            close();
                          }}
                          className={`py-2 rounded-lg font-bold border transition-colors ${
                            mapIndex === idx
                              ? 'bg-light-primary text-white border-light-primary'
                              : 'bg-white border-light-outline-variant text-light-on-surface'
                          }`}
                        >
                          {isAr ? m.nameAr : m.nameEn}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setHelpOpen(true);
                      close();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-light-secondary-container text-light-on-secondary-container border border-accent font-bold"
                  >
                    <span>{isAr ? 'كيف تلعب؟' : 'How to Play'}</span>
                    <Icon name="help" size={16} />
                  </button>

                  <button
                    onClick={toggleSound}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-light-outline-variant bg-white font-bold"
                  >
                    <span>{isAr ? 'الصوت' : 'Audio'}</span>
                    <span>{soundEnabled ? (isAr ? 'مفعّل' : 'On') : isAr ? 'مكتوم' : 'Off'}</span>
                  </button>

                  <button
                    onClick={() => {
                      resetCampaign(mapIndex);
                      close();
                    }}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-light-primary text-white font-bold"
                  >
                    <Icon name="restart_alt" size={15} />
                    {isAr ? 'إعادة الحملة' : 'Reset Campaign'}
                  </button>
                </div>
              )}
            </MobileMenuDropdown>
          </div>
        </div>
      </header>

      {/* Main Strategy Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-5 flex flex-col gap-3 sm:gap-4">
        {/* Resource & Military HUD Row */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-[11px] font-semibold text-light-on-surface-variant truncate">
                {isAr ? 'الدنانير الذهبية' : 'Gold Dinars'}
              </span>
              <span className="font-mono text-lg sm:text-xl text-light-secondary font-bold tabular-nums">
                {Math.round(dinars)}
              </span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <Icon name="coins" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-[11px] font-semibold text-light-on-surface-variant truncate">
                {isAr ? 'الماء والزاد' : 'Supplies'}
              </span>
              <span className="font-mono text-lg sm:text-xl text-light-primary font-bold tabular-nums">
                {Math.round(water)}
              </span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-light-primary/10 text-light-primary flex items-center justify-center shrink-0">
              <Icon name="water_drop" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-[11px] font-semibold text-light-on-surface-variant truncate">
                {isAr ? 'قوة الجيش' : 'Army Power'}
              </span>
              <span className="font-mono text-lg sm:text-xl text-light-tertiary font-bold tabular-nums">
                {Math.round(armyPower)}
              </span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-light-tertiary/10 text-light-tertiary flex items-center justify-center shrink-0">
              <Icon name="bolt" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-[11px] font-semibold text-light-on-surface-variant truncate">
                {isAr ? 'الروح المعنوية' : 'Morale'}
              </span>
              <span
                className={`font-mono text-lg sm:text-xl font-bold tabular-nums ${
                  morale < 40
                    ? 'text-light-error'
                    : morale >= 75
                      ? 'text-light-primary'
                      : 'text-light-secondary'
                }`}
              >
                {Math.round(morale)}%
              </span>
            </div>
            <span
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                morale < 40
                  ? 'bg-light-error-container text-light-error'
                  : morale >= 75
                    ? 'bg-light-primary/10 text-light-primary'
                    : 'bg-light-secondary-container text-light-on-secondary-container'
              }`}
            >
              <Icon name="mosque" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm">
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-[11px] font-semibold text-light-on-surface-variant truncate">
                {isAr ? 'الحصون المحررة' : 'Fortresses'}
              </span>
              <span
                dir="ltr"
                className="font-mono text-lg sm:text-xl text-light-primary font-bold tabular-nums w-fit"
              >
                {linkedForts} / 3
              </span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-light-primary/10 text-light-primary flex items-center justify-center shrink-0">
              <Icon name="account_balance" size={18} />
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 flex items-center justify-between shadow-sm gap-1">
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-[11px] font-semibold text-light-on-surface-variant truncate">
                {isAr ? 'الدور الحالي' : 'Turn'}
              </span>
              <span
                dir="ltr"
                className="font-mono text-lg sm:text-xl text-light-on-surface font-bold tabular-nums w-fit"
              >
                {Math.min(turn, OG_MAX_TURNS)} / {OG_MAX_TURNS}
              </span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                result === 'win'
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : result === 'lose'
                    ? 'bg-light-error-container text-light-error'
                    : 'bg-light-primary/10 text-light-primary'
              }`}
            >
              {result === 'win'
                ? isAr ? 'انتصار' : 'Won'
                : result === 'lose'
                  ? isAr ? 'هزيمة' : 'Lost'
                  : isAr ? 'نشط' : 'Live'}
            </span>
          </div>
        </section>

        {/* 3-Step Quick Guide (desktop/tablet) */}
        <section className="hidden md:flex rounded-xl bg-light-secondary-container/35 border border-accent/60 px-4 py-2.5 items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-full bg-light-primary text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <span className="font-semibold">
              {isAr ? 'ابنِ ثكنات وأبراجاً ومصليات لرفع القوة والتوازن' : 'Build Outposts, Towers & Prayer Tents'}
            </span>
          </div>
          <Icon name={isAr ? 'arrow_back' : 'arrow_forward'} size={15} className="text-light-on-surface-variant shrink-0" />
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-full bg-light-primary text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <span className="font-semibold">
              {isAr ? 'قاتل الأعداء واحذر الغارات والأفخاخ واستجب للمفاجآت' : 'Battle foes, guard against raids & traps'}
            </span>
          </div>
          <Icon name={isAr ? 'arrow_back' : 'arrow_forward'} size={15} className="text-light-on-surface-variant shrink-0" />
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-accent font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <span className="font-semibold">
              {isAr ? 'حرّر الحصون الثلاثة قبل انتهاء 15 دوراً' : 'Free all 3 Fortresses within 15 turns'}
            </span>
          </div>
        </section>

        {/* Active Alliance Banner */}
        {alliance && (
          <div className="rounded-xl bg-light-tertiary/10 border border-light-tertiary/30 px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-bold text-light-tertiary">
            <div className="flex items-center gap-2">
              <Icon name="verified" size={16} />
              <span>
                {isAr
                  ? `تحالف نشط (+${alliance.bonus} قوة جيش)`
                  : `Active Alliance (+${alliance.bonus} Army Power)`}
              </span>
            </div>
            <span className="font-mono tabular-nums">
              {isAr ? `${alliance.turnsLeft} أدوار متبقية` : `${alliance.turnsLeft} turns left`}
            </span>
          </div>
        )}

        {/* Responsive Workspace: phone stacked, portrait tablet wide map + tool bar, desktop 8/4 split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
          {/* 6x6 Map Board */}
          <div className="lg:col-span-8 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3 sm:p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex flex-col">
                <h2 className="font-display font-bold text-base sm:text-lg text-light-primary">
                  {isAr
                    ? `خريطة العمليات — ${OG_MAPS[mapIndex].nameAr} (6×6)`
                    : `Tactical Map — ${OG_MAPS[mapIndex].nameEn} (6×6)`}
                </h2>
                <span className="text-[11px] sm:text-xs text-light-on-surface-variant">
                  {isAr
                    ? 'انطلق من المعسكر ووسّع جبهتك عبر الخانات المتاحة (+)'
                    : 'Advance from the Main Camp through buildable (+) tiles'}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-2.5 text-[11px] font-semibold text-light-on-surface-variant flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-light-primary inline-block" />
                  {isAr ? 'جبهتنا' : 'Frontline'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent inline-block" />
                  {isAr ? 'حصن/مفاجأة' : 'Fort/Event'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-light-error inline-block" />
                  {isAr ? 'عدو/فخ' : 'Enemy/Trap'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-light-tertiary inline-block" />
                  {isAr ? 'محمي' : 'Guarded'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5 aspect-square sm:aspect-[6/5]">
              {grid.flat().map((cell) => {
                const displayType = cell.type === 'trap' && !cell.protected ? 'desert' : cell.type;
                const adj = displayType === 'desert' ? hasAdjacentConnected(grid, cell.r, cell.c) : false;
                const enemyAdj =
                  displayType === 'army' || displayType === 'monster'
                    ? hasAdjacentConnected(grid, cell.r, cell.c)
                    : false;
                const isInspected =
                  inspectedCoords !== null && inspectedCoords[0] === cell.r && inspectedCoords[1] === cell.c;

                let cls =
                  'rounded-lg sm:rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all p-0.5 sm:p-1 relative overflow-hidden cursor-pointer select-none min-w-0 ';
                let label = '';
                let labelMobile = '';

                if (displayType === 'citadel') {
                  cls += 'bg-light-primary text-white border-accent shadow-md';
                  label = isAr ? 'المعسكر' : 'Camp';
                  labelMobile = isAr ? 'معسكر' : 'Camp';
                } else if (displayType === 'fortress') {
                  cls += cell.connected
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-accent shadow-md ring-2 ring-accent/40'
                    : 'bg-light-surface-container-low text-light-secondary border-accent border-dashed';
                  label = isAr ? 'حصن' : 'Fort';
                } else if (displayType === 'prayer' || displayType === 'prayer_active') {
                  cls += cell.connected
                    ? 'bg-light-primary-container text-light-on-primary-container border-accent shadow-sm'
                    : 'bg-light-surface-container-low text-light-primary border-light-primary/50 hover:border-accent';
                  label = isAr ? 'مصلى' : 'Mosque';
                } else if (displayType === 'surprise') {
                  cls += hasAdjacentConnected(grid, cell.r, cell.c)
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-accent shadow-sm hover:scale-[1.03]'
                    : 'bg-light-secondary-container/50 text-light-on-secondary-container border-accent/60';
                  label = isAr ? 'مفاجأة' : 'Event';
                } else if (displayType === 'trap') {
                  cls += 'bg-light-error-container/50 text-light-error border-light-error/50 border-dashed';
                  label = isAr ? 'فخ' : 'Trap';
                } else if ((displayType === 'army' || displayType === 'monster') && cell.enemy) {
                  cls += enemyAdj
                    ? 'bg-light-error-container text-light-error border-light-error shadow-sm hover:scale-[1.03] ring-2 ring-light-error/30'
                    : 'bg-light-error-container/60 text-light-error border-light-error/50';
                  const roleLabel =
                    displayType === 'monster'
                      ? isAr ? 'وحش' : 'Beast'
                      : cell.enemy.role === 'skirmisher'
                        ? isAr ? 'رماة' : 'Bow'
                        : cell.enemy.role === 'raider'
                          ? isAr ? 'فرسان' : 'Ride'
                          : isAr ? 'فيلق' : 'Leg';
                  const roleLabelMobile =
                    displayType === 'monster'
                      ? isAr ? 'وحش' : 'Bst'
                      : cell.enemy.role === 'skirmisher'
                        ? isAr ? 'رماة' : 'Bow'
                        : cell.enemy.role === 'raider'
                          ? isAr ? 'خيل' : 'Cav'
                          : isAr ? 'فيلق' : 'Leg';
                  label = `${roleLabel} ${cell.enemy.power}`;
                  labelMobile = `${roleLabelMobile} ${cell.enemy.power}`;
                } else if (displayType === 'liberated') {
                  cls += 'bg-light-primary-container text-light-on-primary-container border-accent/70 shadow-sm';
                  label = isAr ? 'محررة' : 'Free';
                } else if (displayType === 'outpost') {
                  cls += cell.connected
                    ? 'bg-light-primary-container text-light-on-primary-container border-accent shadow-sm'
                    : 'bg-light-surface-container text-light-primary border-light-outline-variant';
                  label = isAr ? 'ثكنة' : 'Post';
                } else if (displayType === 'guard') {
                  cls += 'bg-light-tertiary text-white border-accent/70 shadow-sm';
                  label = isAr ? 'برج' : 'Tower';
                } else if (displayType === 'well') {
                  cls += cell.connected
                    ? 'bg-light-primary/15 text-light-primary border-light-primary shadow-sm'
                    : 'bg-light-surface-container text-light-primary border-light-outline-variant';
                  label = isAr ? 'بئر' : 'Well';
                } else if (displayType === 'oasis') {
                  cls += cell.connected
                    ? 'bg-light-primary/20 text-light-primary border-light-primary shadow-sm'
                    : 'bg-light-surface-container-low text-light-primary border-light-primary/30';
                  label = isAr ? 'واحة' : 'Oasis';
                } else if (displayType === 'mountain') {
                  cls += 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant opacity-80 cursor-not-allowed';
                } else if (displayType === 'barricade') {
                  cls += 'bg-light-surface-container text-light-secondary border-light-secondary/50 hover:border-accent';
                  label = isAr ? 'متراس' : 'Wall';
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

                const isDarkTile =
                  (displayType === 'outpost' && cell.connected) ||
                  displayType === 'liberated' ||
                  ((displayType === 'prayer' || displayType === 'prayer_active') && cell.connected);

                return (
                  <button
                    key={`${cell.r}-${cell.c}`}
                    type="button"
                    onMouseEnter={() => setInspectedCoords([cell.r, cell.c])}
                    onClick={() => handleTileClick(cell.r, cell.c)}
                    className={cls}
                    aria-label={`${label || displayType} (${cell.r + 1},${cell.c + 1})`}
                  >
                    {displayType === 'fortress' && cell.connected && (
                      <span className="absolute top-0.5 end-0.5 text-light-primary">
                        <Icon name="check_circle" size={12} filled />
                      </span>
                    )}
                    {cell.protected && displayType !== 'mountain' && displayType !== 'citadel' && displayType !== 'guard' && (
                      <span
                        className={`absolute top-0.5 start-0.5 ${
                          isDarkTile ? 'text-accent drop-shadow-sm' : 'text-light-tertiary opacity-90'
                        }`}
                      >
                        <Icon name="verified_user" size={11} />
                      </span>
                    )}
                    <OasisTileIcon
                      type={displayType}
                      connected={cell.connected}
                      adjacent={adj}
                      role={cell.enemy ? cell.enemy.role : null}
                      className="w-6 h-6 sm:w-9 sm:h-9 md:w-10 md:h-10 shrink-0"
                    />
                    {label && (
                      <span className="text-[9px] sm:text-[11px] font-bold leading-tight whitespace-nowrap max-w-full tracking-tight sm:tracking-normal">
                        {labelMobile ? (
                          <>
                            <span className="sm:hidden">{labelMobile}</span>
                            <span className="hidden sm:inline">{label}</span>
                          </>
                        ) : (
                          label
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Live Tile Inspector */}
            <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2.5 flex items-start sm:items-center gap-2 text-xs sm:text-sm text-light-on-surface-variant">
              <Icon name="info" size={17} className="text-light-primary shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-snug">{getInspectorText(inspectedCell)}</span>
            </div>
          </div>

          {/* Command Tools & Campaign Log Column */}
          <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
            {/* Build Tools */}
            <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 sm:p-4 shadow-sm flex flex-col gap-2.5">
              <h3 className="font-display font-bold text-base text-light-primary">
                {isAr ? 'أوامر المعسكر والتسليح' : 'Camp & War Commands'}
              </h3>

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {tools.map((tool) => {
                  const active = selectedTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setSelectedTool(tool.id);
                      }}
                      className={`w-full p-2.5 rounded-xl border-2 text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'border-light-primary bg-light-primary/10'
                          : 'border-light-outline-variant bg-light-surface-container-low hover:border-accent'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5 sm:contents">
                          <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 ${tool.iconWrap}`}>
                            <Icon name={tool.icon} size={16} />
                          </span>
                          <span className={`sm:hidden font-mono text-[10px] font-bold whitespace-nowrap px-1.5 py-0.5 rounded-md bg-white/80 border border-light-outline-variant/60 ${tool.costColor}`}>
                            {isAr ? tool.costAr : tool.costEn}
                          </span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-light-on-surface truncate">
                            {isAr ? tool.titleAr : tool.titleEn}
                          </span>
                          <span className="text-[10px] sm:text-[11px] text-light-on-surface-variant leading-tight line-clamp-2">
                            {isAr ? tool.descAr : tool.descEn}
                          </span>
                        </div>
                      </div>
                      <span className={`hidden sm:inline font-mono text-[11px] font-bold shrink-0 whitespace-nowrap ${tool.costColor}`}>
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
                <span>{isAr ? 'إنهاء الدور وجمع الإمدادات' : 'End Turn & Collect Supplies'}</span>
              </button>
            </div>

            {/* Tactical Event Log */}
            <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 sm:p-4 shadow-sm flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-light-primary">
                  {isAr ? 'سجل المعارك والحملة' : 'Battle & Campaign Log'}
                </h3>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-light-on-surface-variant whitespace-nowrap">
                  <span className="inline-flex items-center gap-0.5">
                    <span dir="ltr" className="font-mono">
                      {yields.dinars >= 0 ? `+${yields.dinars}` : yields.dinars}
                    </span>
                    <span>{isAr ? 'د' : 'G'}</span>
                  </span>
                  <span className="text-light-outline">/</span>
                  <span className="inline-flex items-center gap-0.5">
                    <span dir="ltr" className="font-mono">
                      {yields.water >= 0 ? `+${yields.water}` : yields.water}
                    </span>
                    <span>{isAr ? 'م' : 'W'}</span>
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto text-xs">
                {logs.map((entry, idx) => (
                  <div
                    key={`${idx}-${entry.slice(0, 12)}`}
                    className={`px-2.5 py-2 rounded-lg leading-snug ${
                      idx === 0
                        ? 'bg-light-secondary-container/40 text-light-on-surface font-semibold'
                        : 'bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Battle Report Card Modal */}
      {battleModal && (
        <div className="fixed inset-0 z-50 bg-light-primary/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-light-surface border-2 border-accent flex flex-col shadow-2xl">
            <div className="w-full h-36 sm:h-48 bg-light-surface-container-low border-b border-accent/50 overflow-hidden shrink-0">
              {(() => {
                const heroSrc = getBattleHeroImage(battleModal.enemy);
                if (failedImages[heroSrc]) {
                  return (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-primary/90 to-[#3a1f1b] text-accent">
                      <OasisTileIcon type={battleModal.enemy.kind} role={battleModal.enemy.role} className="w-16 h-16" />
                      <span className="font-display font-bold text-base text-white">
                        {isAr ? battleModal.enemy.nameAr : battleModal.enemy.nameEn}
                      </span>
                    </div>
                  );
                }
                return (
                  <img
                    key={heroSrc}
                    src={heroSrc}
                    alt={isAr ? battleModal.enemy.nameAr : battleModal.enemy.nameEn}
                    width={720}
                    height={402}
                    loading="eager"
                    decoding="async"
                    onError={() => setFailedImages((prev) => (prev[heroSrc] ? prev : { ...prev, [heroSrc]: true }))}
                    className="w-full h-full object-cover"
                  />
                );
              })()}
            </div>
            <div className="p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2.5 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-light-error-container text-light-error border border-light-error/40 flex items-center justify-center shrink-0">
                    <OasisTileIcon type={battleModal.enemy.kind} role={battleModal.enemy.role} className="w-8 h-8" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-semibold text-light-on-surface-variant">
                      {battleModal.enemy.kind === 'army'
                        ? isAr ? 'اشتباك مع جيش معادٍ' : 'Hostile Army Clash'
                        : isAr ? 'مواجهة وحش صحراوي' : 'Desert Monster Encounter'}
                    </span>
                    <h2 className="font-display font-bold text-lg sm:text-xl text-light-primary truncate">
                      {isAr ? battleModal.enemy.nameAr : battleModal.enemy.nameEn}
                    </h2>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 border ${
                    battleModal.outcome === 'decisive'
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-accent'
                      : battleModal.outcome === 'hard'
                        ? 'bg-light-primary/15 text-light-primary border-light-primary'
                        : 'bg-light-error-container text-light-error border-light-error'
                  }`}
                >
                  {battleModal.outcome === 'decisive'
                    ? isAr ? 'نصر حاسم' : 'Decisive Win'
                    : battleModal.outcome === 'hard'
                      ? isAr ? 'نصر صعب' : 'Hard-Fought Win'
                      : isAr ? 'تراجع تكتيكي' : 'Tactical Retreat'}
                </span>
              </div>

              <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3.5 text-xs sm:text-sm leading-relaxed">
                {battleModal.outcome === 'retreat'
                  ? isAr ? battleModal.enemy.storyLoseAr : battleModal.enemy.storyLoseEn
                  : isAr ? battleModal.enemy.storyWinAr : battleModal.enemy.storyWinEn}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-white border border-light-outline-variant p-2.5 text-center">
                  <span className="text-[11px] text-light-on-surface-variant block">
                    {isAr ? 'قوة جيشك' : 'Your Power'}
                  </span>
                  <span className="font-mono text-lg text-light-tertiary font-bold tabular-nums">
                    {battleModal.yourPower}
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-light-outline-variant p-2.5 text-center">
                  <span className="text-[11px] text-light-on-surface-variant block">
                    {isAr ? 'قوة العدو' : 'Enemy Power'}
                  </span>
                  <span className="font-mono text-lg text-light-error font-bold tabular-nums">
                    {battleModal.enemyPower}
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-light-outline-variant p-2.5 text-center">
                  <span className="text-[11px] text-light-on-surface-variant block">
                    {isAr ? 'المكاسب/الخسائر' : 'Outcome'}
                  </span>
                  <div className="flex items-center justify-center flex-wrap gap-x-1.5 gap-y-0.5 text-xs text-light-primary font-bold tabular-nums">
                    {battleModal.lootItems.map((item, idx) => (
                      <React.Fragment key={idx}>
                        {idx > 0 && <span className="text-light-on-surface-variant/60">·</span>}
                        <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
                          <span dir="ltr" className="font-mono">{item.value}</span>
                          {item.unit && <span>{item.unit}</span>}
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              <div
                className={`rounded-lg px-3 py-2 text-xs font-semibold text-center ${
                  battleModal.outcome === 'retreat'
                    ? 'bg-light-error-container text-light-error'
                    : 'bg-light-primary/10 text-light-primary'
                }`}
              >
                {battleModal.fieldStatusText}
              </div>

              <button
                type="button"
                onClick={() => {
                  setBattleModal(null);
                  checkAndHandleVictory(grid, morale, bonusPower, alliance);
                }}
                className="w-full py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-container cursor-pointer"
              >
                {isAr ? 'متابعة الحملة' : 'Continue Campaign'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Spiritual Encounter & Trap Modal */}
      {encounterModal && (
        <div className="fixed inset-0 z-50 bg-light-primary/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-light-surface border-2 border-accent flex flex-col shadow-2xl">
            <div className="w-full h-36 sm:h-44 bg-light-surface-container-low border-b border-accent/50 overflow-hidden shrink-0">
              {failedImages[encounterModal.img] ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-primary to-light-primary-container text-accent">
                  <Icon name={encounterModal.icon} size={44} />
                  <span className="font-display font-bold text-base text-white px-4 text-center">
                    {encounterModal.title}
                  </span>
                </div>
              ) : (
                <img
                  key={encounterModal.img}
                  src={encounterModal.img}
                  alt={encounterModal.title}
                  width={720}
                  height={402}
                  loading="eager"
                  decoding="async"
                  onError={() =>
                    setFailedImages((prev) =>
                      prev[encounterModal.img] ? prev : { ...prev, [encounterModal.img]: true }
                    )
                  }
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2.5 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-light-secondary-container text-light-on-secondary-container border border-accent flex items-center justify-center shrink-0">
                    <Icon name={encounterModal.icon} size={22} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-bold text-light-secondary">
                      {encounterModal.subtitle}
                    </span>
                    <h2 className="font-display font-bold text-lg sm:text-xl text-light-primary truncate">
                      {encounterModal.title}
                    </h2>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-accent text-xs font-bold shrink-0">
                  {encounterModal.badge}
                </span>
              </div>

              <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3.5 text-xs sm:text-sm leading-relaxed">
                {encounterModal.story}
              </div>

              {encounterModal.outcomeText && (
                <div className="rounded-xl bg-light-primary/10 border border-light-primary/30 p-3 text-center text-xs sm:text-sm text-light-primary font-bold">
                  {encounterModal.outcomeText}
                </div>
              )}

              {encounterModal.choices.length > 0 && (
                <div className="flex flex-col gap-2">
                  {encounterModal.choices.map((ch, idx) => {
                    const affordable =
                      (ch.costDinars ? dinars >= ch.costDinars : true) &&
                      (ch.costWater ? water >= ch.costWater : true);
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!affordable}
                        onClick={() => handleEncounterChoice(ch)}
                        className={`w-full px-3.5 py-3 rounded-xl border-2 text-start text-xs sm:text-sm font-bold transition-colors ${
                          affordable
                            ? 'border-light-primary/30 bg-white hover:border-accent hover:bg-light-secondary-container/25 text-light-on-surface cursor-pointer'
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
                  onClick={() => {
                    setEncounterModal(null);
                    checkAndHandleVictory(grid, morale, bonusPower, alliance);
                  }}
                  className="w-full py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-container cursor-pointer"
                >
                  {isAr ? 'متابعة الحملة' : 'Continue Campaign'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* How to Play Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-light-primary/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-light-surface border-2 border-accent p-5 sm:p-6 flex flex-col gap-3.5 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-xl text-light-primary">
                {isAr ? 'كيف تقود الحملة العسكرية؟' : 'How to Lead the Campaign'}
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-8 h-8 rounded-lg bg-light-surface-container flex items-center justify-center cursor-pointer"
                aria-label={isAr ? 'إغلاق' : 'Close'}
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="space-y-2.5 text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
              <p>
                {isAr
                  ? 'الهدف: انطلق من المعسكر الرئيسي وحرّر الحصون الثلاثة قبل انتهاء 15 دوراً أو نفاد الزاد.'
                  : 'Goal: Advance from the Main Camp and liberate all 3 Fortresses before 15 turns or Supplies run out.'}
              </p>
              <p>
                {isAr
                  ? 'الجيوش والغارات: الأعداء متنوعون (رماة، فرسان، فيالق، وحوش) ويشنّون غارات عند إنهاء الدور إذا جاوروا جبهتك! ابنِ برج مراقبة لصدّ الغارات.'
                  : 'Armies & Raids: Enemies (Archers, Raiders, Legions, Beasts) raid your adjacent frontline on End Turn! Build Watchtowers to repel raids.'}
              </p>
              <p>
                {isAr
                  ? 'الصلاة والروح المعنوية: تنخفض المعنويات مع الغارات والأفخاخ (وتضعف القوة تحت 40%). زُر المساجد أو ابنِ مصلى ميدانياً لاستعادة السكينة.'
                  : 'Prayer & Morale: Morale drops from raids & traps (weakening Power below 40%). Visit Mosques or build Prayer Tents to restore balance.'}
              </p>
              <p>
                {isAr
                  ? 'الأفخاخ والمعارك: كل معركة أو فخ تُنقص من القوة العسكرية؛ استخدم غنائم الدنانير لبناء الثكنات والأبراج واستعادة قوتك، بينما تفكّك الأبراج الأفخاخ داخل نطاق 3×3 بأمان.'
                  : 'Battles & Traps: Every battle or triggered trap reduces Army Power; spend looted dinars on Outposts & Watchtowers to rebuild strength, while Watchtowers safely disarm traps in 3×3 range.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="w-full py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold cursor-pointer"
            >
              {isAr ? 'فهمت، لنبدأ الحملة!' : 'Got it, launch campaign!'}
            </button>
          </div>
        </div>
      )}

      {/* Victory / Defeat Modal */}
      {result && (
        <div className="fixed inset-0 z-50 bg-light-primary/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-md w-full rounded-2xl bg-light-surface border-2 border-accent p-5 sm:p-6 text-center flex flex-col items-center gap-3.5 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-light-primary text-light-secondary-container flex items-center justify-center border border-accent">
              <Icon name={result === 'win' ? 'emoji_events' : 'cyclone'} size={30} />
            </div>
            <h2 className="font-display font-bold text-2xl text-light-primary">
              {result === 'win'
                ? isAr ? 'نصر عسكري باهر!' : 'Decisive Military Victory!'
                : isAr ? 'تعذّر إتمام الحملة' : 'Campaign Failed'}
            </h2>
            <p className="text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
              {result === 'win'
                ? isAr
                  ? `نجحت قواتك في تحرير الحصون الثلاثة ودحر الجيوش والوحوش!${lastXpAward > 0 ? ` (+${lastXpAward} نقطة خبرة)` : ''}`
                  : `Your forces defeated the hostile armies and liberated all 3 Fortresses!${lastXpAward > 0 ? ` (+${lastXpAward} XP)` : ''}`
                : isAr
                  ? 'نفد الزاد أو انتهت الأدوار قبل تحرير الحصون الثلاثة.'
                  : 'Supplies ran dry or turns expired before liberating all 3 Fortresses.'}
            </p>
            <button
              type="button"
              onClick={() => resetCampaign(mapIndex)}
              className="w-full py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-container cursor-pointer"
            >
              {isAr ? 'العب حملة جديدة' : 'Start New Campaign'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
