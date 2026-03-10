import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roll, parseNotation } from '../dice-roller.js';

test('parseNotation: valid dice notation', () => {
  assert.deepEqual(parseNotation('2d6'), { count: 2, sides: 6, modifier: 0 });
  assert.deepEqual(parseNotation('1d20+5'), { count: 1, sides: 20, modifier: 5 });
  assert.deepEqual(parseNotation('3d8-2'), { count: 3, sides: 8, modifier: -2 });
  assert.deepEqual(parseNotation('1d4'), { count: 1, sides: 4, modifier: 0 });
});

test('parseNotation: invalid notation throws', () => {
  assert.throws(() => parseNotation('invalid'), /Invalid dice notation/);
  assert.throws(() => parseNotation('d20'), /Invalid dice notation/);
  assert.throws(() => parseNotation('2d'), /Invalid dice notation/);
});

test('roll: basic roll with seed (deterministic)', () => {
  const result = roll('2d6+4', { seed: 'test123' });
  
  assert.equal(result.notation, '2d6+4');
  assert.equal(result.rolls.length, 2);
  assert.equal(result.modifier, 4);
  
  // With the same seed, rolls should be deterministic
  const result2 = roll('2d6+4', { seed: 'test123' });
  assert.deepEqual(result.rolls, result2.rolls);
  assert.equal(result.total, result2.total);
});

test('roll: results are within valid range', () => {
  const result = roll('3d6+2', { seed: 'range-test' });
  
  assert.equal(result.rolls.length, 3);
  result.rolls.forEach(r => {
    assert.ok(r >= 1 && r <= 6, `Roll ${r} out of range for d6`);
  });
  
  assert.ok(result.total >= 5 && result.total <= 20, 'Total out of expected range');
});

test('roll: advantage takes higher', () => {
  const result = roll('1d20+3', { seed: 'advantage-test', advantage: true });
  
  assert.equal(result.rolls.length, 2, 'Advantage should roll twice');
  const higher = Math.max(result.rolls[0], result.rolls[1]);
  assert.equal(result.total, higher + 3, 'Advantage should take higher roll');
});

test('roll: disadvantage takes lower', () => {
  const result = roll('1d20+3', { seed: 'disadvantage-test', disadvantage: true });
  
  assert.equal(result.rolls.length, 2, 'Disadvantage should roll twice');
  const lower = Math.min(result.rolls[0], result.rolls[1]);
  assert.equal(result.total, lower + 3, 'Disadvantage should take lower roll');
});

test('roll: d20 boundary values', () => {
  // Run many rolls to check distribution (no roll outside 1-20)
  for (let i = 0; i < 100; i++) {
    const result = roll('1d20', { seed: `boundary-${i}` });
    assert.ok(result.rolls[0] >= 1 && result.rolls[0] <= 20, 
      `d20 roll ${result.rolls[0]} out of bounds`);
  }
});

test('roll: negative modifier', () => {
  const result = roll('2d6-3', { seed: 'negative-mod' });
  
  assert.equal(result.modifier, -3);
  const expectedTotal = result.rolls.reduce((a, b) => a + b, 0) - 3;
  assert.equal(result.total, expectedTotal);
});
