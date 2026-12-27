import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CC_GATE_COORDS,
  CC_GRID_SIZE,
  CC_MAPS,
  cloneCaravanGrid,
  computeCaravanYields,
  computeEscortAttrition,
  createInitialCaravanGrid,
  getRepMitigationPct,
  hasAdjacentCaravanLink,
  recomputeCaravanNetwork,
  resolveCaravanBattle,
} from './caravanCommanderRules';

test('All 3 Caravan Commander corridor grids initialize 6x6 with 3 bazaars and Gate at (0,5)', () => {
  for (let i = 0; i < CC_MAPS.length; i++) {
    const grid = createInitialCaravanGrid(i);
    assert.equal(grid.length, CC_GRID_SIZE);
    for (const row of grid) assert.equal(row.length, CC_GRID_SIZE);

    const [gr, gc] = CC_GATE_COORDS;
    assert.equal(grid[gr][gc].type, 'gate');

    const { connectedBazaars, escortPower } = recomputeCaravanNetwork(grid, 80, 0, null);
    assert.equal(connectedBazaars, 0);
    assert.ok(escortPower >= 15);

    const bazaarCount = grid.flat().filter((c) => c.type === 'bazaar').length;
    assert.equal(bazaarCount, 3);
  }
});

test('Building adjacent Caravanserai & Route Beacon extends link, increases power, and protects 3x3 zone', () => {
  const grid = createInitialCaravanGrid(0);
  recomputeCaravanNetwork(grid, 80, 0, null);
  assert.equal(hasAdjacentCaravanLink(grid, 0, 4), true);
  assert.equal(hasAdjacentCaravanLink(grid, 2, 2), false);

  grid[0][4].type = 'caravanserai';
  grid[1][4].type = 'beacon';
  const net = recomputeCaravanNetwork(grid, 80, 0, null);
  assert.equal(grid[0][4].connected, true);
  assert.equal(grid[1][4].connected, true);
  assert.equal(grid[2][3].protected, true);
  assert.equal(grid[2][4].protected, true);
  // 15 base + 2 rep (>=75) + 2 caravanserai + 2 beacon = 21
  assert.equal(net.escortPower, 21);

  const yields = computeCaravanYields(grid);
  assert.equal(yields.dinars, 22); // 10 base + 12 caravanserai
});

test('Higher caravan reputation mitigates battle attrition', () => {
  const lossLow = computeEscortAttrition(20, 20, 0.35);
  const lossHigh = computeEscortAttrition(20, 95, 0.35);
  assert.ok(lossHigh < lossLow);
  assert.ok(getRepMitigationPct(95) > getRepMitigationPct(20));
});

test('Decisive, hard, and retreat outcomes resolve accurately', () => {
  const enemy = CC_MAPS[0].enemies[0]; // power 13, rewardDinars 18

  const win = resolveCaravanBattle(20, enemy, 50, 10, 80);
  assert.equal(win.outcome, 'decisive');
  assert.equal(win.dinarDelta, 18);
  assert.ok(win.bonusPowerDelta < 0);

  const hard = resolveCaravanBattle(10, enemy, 50, 10, 75);
  assert.equal(hard.outcome, 'hard');
  assert.equal(hard.remainingEnemyPower, 0);

  const retreat = resolveCaravanBattle(4, enemy, 50, 10, 50);
  assert.equal(retreat.outcome, 'retreat');
  assert.ok(retreat.remainingEnemyPower >= 4);

  const gridCopy = cloneCaravanGrid(createInitialCaravanGrid(0));
  assert.equal(gridCopy[0][5].type, 'gate');
});
