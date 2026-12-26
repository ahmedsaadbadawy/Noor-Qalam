import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  stripChoiceXpHint,
  resolveAdventureChoices,
  applyAdventureOutcome,
} from './alMizanRules.ts';

describe('alMizanRules', () => {
  it('strips inline XP hints from Arabic and English choice labels', () => {
    assert.equal(
      stripChoiceXpHint('قدّم الحساب الفلكي الدقيق (+300 XP)'),
      'قدّم الحساب الفلكي الدقيق'
    );
    assert.equal(
      stripChoiceXpHint('Present Astronomical Proof (+300 XP)'),
      'Present Astronomical Proof'
    );
    assert.equal(
      stripChoiceXpHint('Safe Option (-120 xp)'),
      'Safe Option'
    );
    assert.equal(stripChoiceXpHint('No hint here'), 'No hint here');
  });

  it('turns the weaker choice into an actual XP loss and streak reset without spoiling labels', () => {
    const raw = [
      { labelAr: 'قدّم الدليل (+300 XP)', labelEn: 'Give Proof (+300 XP)', xp: 300, streak: 1 },
      { labelAr: 'خمّن النتيجة (+150 XP)', labelEn: 'Guess Result (+150 XP)', xp: 150, streak: 0 },
    ];
    const prepared = resolveAdventureChoices(raw, 0);
    assert.equal(prepared.length, 2);

    const right = prepared.find((c) => c.isCorrect)!;
    const wrong = prepared.find((c) => !c.isCorrect)!;

    assert.equal(right.labelAr, 'قدّم الدليل');
    assert.equal(right.labelEn, 'Give Proof');
    assert.equal(right.xpDelta, 300);
    assert.equal(right.resetsStreak, false);

    assert.equal(wrong.labelAr, 'خمّن النتيجة');
    assert.equal(wrong.labelEn, 'Guess Result');
    assert.ok(wrong.xpDelta < 0, 'wrong choice must penalize XP');
    assert.equal(wrong.xpDelta, -90);
    assert.equal(wrong.resetsStreak, true);
  });

  it('flips choice display order for odd seeds so position does not reveal the answer', () => {
    const raw = [
      { labelAr: 'صح (+300 XP)', labelEn: 'Right (+300 XP)', xp: 300, streak: 1 },
      { labelAr: 'خطأ (+150 XP)', labelEn: 'Wrong (+150 XP)', xp: 150, streak: 0 },
    ];
    const evenOrder = resolveAdventureChoices(raw, 2);
    const oddOrder = resolveAdventureChoices(raw, 3);

    assert.equal(evenOrder[0].isCorrect, true);
    assert.equal(oddOrder[0].isCorrect, false);
  });

  it('applies losses safely without letting score drop below zero', () => {
    const raw = [
      { labelAr: 'صح (+300 XP)', labelEn: 'Right (+300 XP)', xp: 300, streak: 1 },
      { labelAr: 'خطأ (+200 XP)', labelEn: 'Wrong (+200 XP)', xp: 200, streak: 0 },
    ];
    const choices = resolveAdventureChoices(raw, 0);
    const right = choices.find((c) => c.isCorrect)!;
    const wrong = choices.find((c) => !c.isCorrect)!;

    const winRes = applyAdventureOutcome({ score: 100, streak: 2 }, right);
    assert.equal(winRes.nextScore, 400);
    assert.equal(winRes.nextStreak, 3);

    const loseRes = applyAdventureOutcome({ score: 50, streak: 4 }, wrong);
    assert.equal(loseRes.nextScore, 0);
    assert.equal(loseRes.nextStreak, 0);
    assert.equal(loseRes.xpDelta, -120);
  });
});
