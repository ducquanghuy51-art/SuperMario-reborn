import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GameResultDialog } from '../src/ui/GameChrome';

test('result dialog presents the reason, three stats and both actions', () => {
  const html = renderToStaticMarkup(createElement(GameResultDialog, {
    reason: 'Hết thời gian',
    stats: [{ label: 'Điểm', value: 120 }, { label: 'Màn', value: 3 }, { label: 'Combo', value: '×2' }],
    onRestart: () => {}, onNew: () => {},
  }));
  for (const text of ['Kết thúc ván', 'Hết thời gian', 'Điểm', '120', 'Màn', 'Combo', 'Chơi lại', 'Ván mới']) {
    assert.ok(html.includes(text), text);
  }
  assert.ok(html.includes('role="dialog"'));
});
