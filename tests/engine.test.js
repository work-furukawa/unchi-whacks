import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/config.js';
import '../js/engine.js';

const { config, createGame } = globalThis.UT;
const mid = () => 0.5; // 通常うんち・平均間隔

function untilSpawn(game) {
  for (let t = 0; t < 5000; t += 10) {
    const e = game.tick(10).find((x) => x.type === 'spawn');
    if (e) return e;
  }
  throw new Error('no spawn');
}

test('穴の数と、難易度が上がるほど速いこと', () => {
  const d = Object.values(config.difficulties);
  assert.deepEqual(d.map((x) => x.holes), [5, 5, 6, 7, 8]);
  for (let i = 1; i < d.length; i++) {
    assert.ok(d[i].stayMs < d[i - 1].stayMs);
    assert.ok(d[i].spawnMs < d[i - 1].spawnMs);
  }
});

test('通常は1点、連打しても1回だけ', () => {
  const g = createGame({ difficulty: 'easy', random: mid });
  const { hole, kind } = untilSpawn(g);
  assert.equal(kind, 'normal');
  assert.equal(g.hit(hole).points, 1);
  assert.equal(g.hit(hole), null);
  assert.equal(g.state.score, 1);
});

test('特殊は5点で、通常より早く引っ込む', () => {
  const stay = (random) => {
    const g = createGame({ difficulty: 'easy', random });
    const { hole } = untilSpawn(g);
    let t = 0;
    while (!g.tick(10).some((e) => e.type === 'hide' && e.hole === hole)) t += 10;
    return t;
  };
  assert.ok(stay(() => 0) < stay(mid));
  const g = createGame({ difficulty: 'easy', random: () => 0 });
  const e = untilSpawn(g);
  assert.equal(e.kind, 'special');
  assert.equal(g.hit(e.hole).points, 5);
});

test('空の穴や範囲外を叩いても何も起きない', () => {
  const g = createGame({ difficulty: 'easy', random: mid });
  assert.equal(g.hit(0), null);
  assert.equal(g.hit(99), null);
  assert.equal(g.state.score, 0);
});

test('引っ込んだあとは得点にならない', () => {
  const g = createGame({ difficulty: 'easy', random: mid });
  const { hole } = untilSpawn(g);
  while (!g.tick(10).some((e) => e.type === 'hide' && e.hole === hole));
  assert.equal(g.hit(hole), null);
});

test('大きな dt でも30秒で一度だけ終わり、その後は得点できない', () => {
  const g = createGame({ difficulty: 'hell', random: mid });
  const events = g.tick(120000);
  assert.equal(events.filter((e) => e.type === 'end').length, 1);
  assert.equal(events.at(-1).type, 'end');
  assert.equal(g.state.timeLeft, 0);
  assert.deepEqual(g.tick(1000), []);
  for (let i = 0; i < 8; i++) assert.equal(g.hit(i), null);
});

test('全難易度: 同時出現数を守り、全部の穴を使う', () => {
  for (const [name, d] of Object.entries(config.difficulties)) {
    const used = new Set();
    for (let run = 0; run < 5; run++) {
      const g = createGame({ difficulty: name });
      while (!g.state.over) {
        for (const e of g.tick(16)) if (e.type === 'spawn') used.add(e.hole);
        assert.ok(g.state.holes.filter((h) => h.kind).length <= d.maxUp);
      }
    }
    assert.equal(used.size, d.holes);
  }
});

test('抽選で一度も当たらなくても、特殊が必ず1回は叩ける時間を残して出る', () => {
  for (const name of Object.keys(config.difficulties)) {
    // 0.999 は抽選に外れ続け、保証の時刻も最も遅くなる値
    for (const random of [mid, () => 0.999]) {
      const g = createGame({ difficulty: name, random });
      let specials = 0;
      while (!g.state.over) {
        for (const e of g.tick(16)) {
          if (e.type !== 'spawn' || e.kind !== 'special') continue;
          specials += 1;
          assert.ok(g.state.timeLeft > 1000);
        }
      }
      assert.equal(specials, 1);
    }
  }
});
