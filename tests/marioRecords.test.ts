import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMarioRecord, readMarioRecords } from '../src/game/marioRecords';

const entry = (score: number) => ({ score, level: 1, coins: 2, won: true, date: '2026-12-26T12:00:00.000Z' });

test('records reject malformed storage and keep the ten highest scores', () => {
  assert.deepEqual(readMarioRecords(null), []);
  assert.deepEqual(readMarioRecords([{ ...entry(0), won: false }]), []);
  const records = readMarioRecords([null, { score: -1 }, ...Array.from({ length: 12 }, (_, i) => entry(i))]);
  assert.equal(records.length, 10);
  assert.equal(records[0].score, 11);
  assert.equal(records[9].score, 2);
  assert.equal(addMarioRecord(records, entry(50))[0].score, 50);
});
