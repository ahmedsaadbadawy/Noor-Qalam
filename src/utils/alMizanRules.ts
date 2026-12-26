export interface RawAdventureChoice {
  labelAr: string;
  labelEn: string;
  xp: number;
  streak: number;
}

export interface PreparedAdventureChoice {
  id: number;
  labelAr: string;
  labelEn: string;
  xpDelta: number;
  streakGain: number;
  isCorrect: boolean;
  resetsStreak: boolean;
}

export interface AdventureOutcome {
  isCorrect: boolean;
  xpDelta: number;
  streakGain: number;
  resetsStreak: boolean;
  nextScore: number;
  nextStreak: number;
}

/**
 * Strips inline XP hints like "(+300 XP)" or "(-150 XP)" so rewards are
 * never revealed before the player commits to a decision.
 */
export function stripChoiceXpHint(label: string): string {
  return label
    .replace(/\s*\([+-]?\s*\d+\s*XP\)\s*/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Prepares sudden-decision choices:
 * - Hides XP hints from button labels.
 * - Marks the best option as a gain (+XP, streak bonus).
 * - Converts weaker/wrong options into real losses (-XP penalty, streak reset).
 * - Deterministically varies display order using `seed` so players cannot
 *   always pick the first button.
 */
export function resolveAdventureChoices(
  choices: readonly RawAdventureChoice[],
  seed: number
): PreparedAdventureChoice[] {
  if (choices.length === 0) return [];

  const maxXp = Math.max(...choices.map((c) => c.xp));
  const prepared: PreparedAdventureChoice[] = choices.map((ch, idx) => {
    const isCorrect = ch.xp === maxXp && ch.xp > 0;
    if (isCorrect) {
      return {
        id: idx,
        labelAr: stripChoiceXpHint(ch.labelAr),
        labelEn: stripChoiceXpHint(ch.labelEn),
        xpDelta: Math.abs(ch.xp),
        streakGain: Math.max(1, ch.streak),
        isCorrect: true,
        resetsStreak: false,
      };
    }

    const penalty = -Math.max(80, Math.round(Math.abs(ch.xp) * 0.6));
    return {
      id: idx,
      labelAr: stripChoiceXpHint(ch.labelAr),
      labelEn: stripChoiceXpHint(ch.labelEn),
      xpDelta: penalty,
      streakGain: 0,
      isCorrect: false,
      resetsStreak: true,
    };
  });

  if (prepared.length === 2 && Math.abs(Math.trunc(seed)) % 2 === 1) {
    return [prepared[1], prepared[0]];
  }
  return prepared;
}

/**
 * Applies a chosen adventure outcome while clamping score safely at >= 0.
 */
export function applyAdventureOutcome(
  current: { score: number; streak: number },
  choice: PreparedAdventureChoice
): AdventureOutcome {
  const nextScore = Math.max(0, current.score + choice.xpDelta);
  const nextStreak = choice.resetsStreak ? 0 : current.streak + choice.streakGain;

  return {
    isCorrect: choice.isCorrect,
    xpDelta: choice.xpDelta,
    streakGain: choice.streakGain,
    resetsStreak: choice.resetsStreak,
    nextScore,
    nextStreak,
  };
}
