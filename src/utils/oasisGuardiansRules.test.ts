import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  OG_MAPS,
  OG_GRID_SIZE,
  createInitialGrid,
  recomputeCampaignNetwork,
  hasAdjacentConnected,
  computeCampaignYields,
  getMoralePowerMod,
  computeHazardPowerLoss,
  resolveBattleOutcome,
} from './oasisGuardiansRules';

describe('Oasis Guardians rules', () => {
  it('initializes all 3 campaign maps with valid 6x6 bounds and 3 fortresses', () => {
    assert.equal(OG_MAPS.length, 3);
    OG_MAPS.forEach((map, idx) => {
      const grid = createInitialGrid(idx);
      assert.equal(grid.length, OG_GRID_SIZE);
      assert.equal(grid[0][0].type, 'citadel');
      let forts = 0;
      for (const row of grid) {
        assert.equal(row.length, OG_GRID_SIZE);
        for (const cell of row) {
          if (cell.type === 'fortress') forts++;
        }
      }
      assert.equal(forts, 3);
    });
  });

  it('computes BFS connectivity, Watchtower 3x3 protection, and morale modifiers', () => {
    assert.equal(getMoralePowerMod(80), 2);
    assert.equal(getMoralePowerMod(60), 0);
    assert.equal(getMoralePowerMod(30), -3);

    const grid = createInitialGrid(0);
    const initial = recomputeCampaignNetwork(grid, 80, 0, null);
    assert.equal(initial.armyPower, 17);
    assert.equal(initial.linkedForts, 0);
    assert.equal(grid[0][0].connected, true);
    assert.equal(grid[1][1].protected, true);
    assert.equal(hasAdjacentConnected(grid, 0, 1), true);
    assert.equal(hasAdjacentConnected(grid, 5, 5), false);

    grid[0][1].type = 'guard';
    const withGuard = recomputeCampaignNetwork(grid, 80, 0, {
      turnsLeft: 2,
      loyal: true,
      bonus: 5,
      betrayAt: 0,
    });
    assert.equal(withGuard.armyPower, 24);
    assert.equal(grid[1][2].protected, true);
  });

  it('computes turn yields from connected outposts, wells, oases, forts, and prayer tents', () => {
    const grid = createInitialGrid(0);
    grid[0][1].type = 'outpost';
    grid[0][2].type = 'well';
    grid[1][0].type = 'prayer_active';
    recomputeCampaignNetwork(grid, 80, 0, null);

    const yields = computeCampaignYields(grid);
    // base dinars 10 + outpost 10 = 20; oasis(0,3) +2 + well(0,2) +2 - 1 upkeep = 3; prayer +4
    assert.equal(yields.dinars, 20);
    assert.equal(yields.water, 3);
    assert.equal(yields.morale, 4);
  });

  it('reduces military power attrition as morale increases', () => {
    const lowMoraleLoss = computeHazardPowerLoss(20, 15, 0.35);
    const midMoraleLoss = computeHazardPowerLoss(20, 60, 0.35);
    const highMoraleLoss = computeHazardPowerLoss(20, 95, 0.35);
    assert.ok(lowMoraleLoss > midMoraleLoss);
    assert.ok(midMoraleLoss > highMoraleLoss);
    assert.ok(highMoraleLoss >= 1);
  });

  it('resolves decisive, hard-fought, and retreat battle outcomes with morale-scaled army attrition', () => {
    const enemy = OG_MAPS[0].enemies[0]; // power 13, reward 15 dinars
    const decisive = resolveBattleOutcome(17, enemy, 65, 12, 80);
    assert.equal(decisive.outcome, 'decisive');
    assert.equal(decisive.dinarDelta, 15);
    assert.equal(decisive.waterDelta, 0);
    assert.ok(decisive.moraleDelta < 0);
    assert.ok(decisive.bonusPowerDelta < 0);
    assert.ok(decisive.moraleMitigationPct > 40);
    assert.equal(decisive.remainingEnemyPower, 0);

    const decisiveLowMorale = resolveBattleOutcome(17, enemy, 65, 12, 10);
    assert.ok(decisiveLowMorale.bonusPowerDelta < decisive.bonusPowerDelta);

    const strongEnemy = { ...enemy, power: 20 };
    const hard = resolveBattleOutcome(17, strongEnemy, 65, 12, 80);
    assert.equal(hard.outcome, 'hard');
    assert.equal(hard.remainingEnemyPower, 0);
    assert.ok(hard.waterDelta < 0);
    assert.ok(hard.bonusPowerDelta < 0);

    const hugeEnemy = { ...enemy, power: 30 };
    const retreat = resolveBattleOutcome(15, hugeEnemy, 65, 12, 50);
    assert.equal(retreat.outcome, 'retreat');
    assert.equal(retreat.remainingEnemyPower, 15);
    assert.ok(retreat.waterDelta < 0 && retreat.moraleDelta < 0 && retreat.bonusPowerDelta < 0);
    assert.ok(retreat.bonusPowerDelta < hard.bonusPowerDelta);
    assert.ok(hard.bonusPowerDelta < decisive.bonusPowerDelta);
  });
});
