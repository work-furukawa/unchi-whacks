// ゲームのルール。DOM や音には触れず、起きたことをイベントで返す。
globalThis.UT = globalThis.UT || {};

UT.createGame = function createGame({ difficulty, random = Math.random }) {
  const { config } = UT;
  const level = config.difficulties[difficulty];
  const STEP_MS = 20;

  const nextSpawnDelay = () => level.spawnMs * (0.7 + random() * 0.6);
  const state = {
    timeLeft: config.playTimeMs,
    score: 0,
    counts: { normal: 0, special: 0 },
    over: false,
    // kind: null なら空。remaining: 引っ込むまで / cooldown: 次に使えるまで
    holes: Array.from({ length: level.holes }, () => ({ kind: null, remaining: 0, cooldown: 0 })),
  };
  let spawnIn = 300;
  let lastHole = -1;
  let specialSeen = false;
  const { from, to } = config.specialGuarantee;
  const guaranteeAt = config.playTimeMs * (1 - (from + random() * (to - from))); // 残り時間で表す

  function clearHole(hole) {
    hole.kind = null;
    hole.cooldown = config.holeCooldownMs;
  }

  function spawn(events) {
    if (state.holes.filter((h) => h.kind).length >= level.maxUp) return;
    let free = state.holes.map((_, i) => i).filter((i) => !state.holes[i].kind && state.holes[i].cooldown <= 0);
    // 同じ穴が続くと単調なので、他に空きがあれば避ける
    if (free.length > 1) free = free.filter((i) => i !== lastHole);
    if (!free.length) return;
    const index = free[Math.floor(random() * free.length)];
    const guaranteed = !specialSeen && state.timeLeft <= guaranteeAt;
    const kind = guaranteed || random() < config.specialChance ? 'special' : 'normal';
    if (kind === 'special') specialSeen = true;
    const hole = state.holes[index];
    hole.kind = kind;
    hole.remaining = level.stayMs * (kind === 'special' ? config.specialStayRatio : 1);
    lastHole = index;
    events.push({ type: 'spawn', hole: index, kind });
  }

  function step(dt, events) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft === 0) {
      state.over = true;
      events.push({ type: 'end' });
      return;
    }
    state.holes.forEach((hole, index) => {
      if (!hole.kind) {
        hole.cooldown -= dt;
        return;
      }
      hole.remaining -= dt;
      if (hole.remaining <= 0) {
        const { kind } = hole;
        clearHole(hole);
        events.push({ type: 'hide', hole: index, kind });
      }
    });
    spawnIn -= dt;
    if (spawnIn <= 0) {
      spawn(events);
      spawnIn = nextSpawnDelay();
    }
  }

  return {
    state,
    tick(ms) {
      const events = [];
      for (let left = ms; left > 0 && !state.over; left -= STEP_MS) step(Math.min(left, STEP_MS), events);
      return events;
    },
    hit(index) {
      const hole = state.holes[index];
      if (state.over || !hole || !hole.kind) return null;
      const { kind } = hole;
      const points = config.points[kind];
      clearHole(hole);
      state.score += points;
      state.counts[kind] += 1;
      return { type: 'hit', hole: index, kind, points };
    },
  };
};
