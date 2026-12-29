import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/config.js';
import '../js/storage.js';

const { createStorage } = globalThis.UT;
const fake = (initial) => {
  let v = initial ?? null;
  return { getItem: () => v, setItem: (_, x) => { v = x; } };
};

test('自己ベストは難易度別で、上回ったときだけ更新', () => {
  const b = fake();
  const s = createStorage(b);
  assert.equal(s.recordScore('easy', 0), false);
  assert.equal(s.recordScore('easy', 10), true);
  assert.equal(s.recordScore('easy', 10), false);
  assert.equal(s.recordScore('easy', 9), false);
  assert.equal(createStorage(b).data.best.easy, 10);
  assert.equal(createStorage(b).data.best.hell, 0);
});

test('設定が残る', () => {
  const b = fake();
  createStorage(b).setSetting('background', 'toilet');
  createStorage(b).setSetting('costume', 'king');
  assert.equal(createStorage(b).data.settings.background, 'toilet');
  assert.equal(createStorage(b).data.settings.costume, 'king');
});

test('壊れたデータや未知の値は初期値に戻す', () => {
  for (const raw of ['{oops', 'null', '[]', '{"best":{"easy":"x"},"settings":{"background":"moon","costume":"toString","special":1}}']) {
    const { data } = createStorage(fake(raw));
    assert.equal(data.best.easy, 0);
    assert.deepEqual(data.settings, { background: 'ground', costume: 'classic', special: 'gold', muted: false });
  }
});

test('保存できない環境でも動く', () => {
  const bad = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  for (const b of [bad, null]) assert.equal(createStorage(b).recordScore('easy', 3), true);
});
