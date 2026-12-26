import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../src/game/levels';

test('worlds have unique IDs and reachable goal coordinates', () => {
  assert.equal(CANVAS_WIDTH / CANVAS_HEIGHT, 2);
  assert.equal(new Set(LEVELS.map((level) => level.id)).size, LEVELS.length);
  for (const level of LEVELS) {
    assert.ok(level.goalCol > 0 && level.goalCol < level.totalCols);
    assert.ok(level.pitCols.every(([start, end]) => start >= 0 && end >= start && end < level.totalCols));
  }
});
