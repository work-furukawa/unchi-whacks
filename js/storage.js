// 自己ベストと設定。保存できない環境ではページを開いている間だけ覚える。
globalThis.UT = globalThis.UT || {};

UT.createStorage = function createStorage(backend) {
  const KEY = 'unchi-tataki:v1';
  const { difficulties, backgrounds, costumes, specials } = UT.config;

  function load() {
    let raw = null;
    try {
      raw = JSON.parse(backend.getItem(KEY));
    } catch {
      // 読めない・壊れている場合は初期値で始める
    }
    const best = {};
    for (const name of Object.keys(difficulties)) {
      const value = raw?.best?.[name];
      best[name] = Number.isInteger(value) && value > 0 ? value : 0;
    }
    const s = raw?.settings ?? {};
    return {
      best,
      settings: {
        background: Object.hasOwn(backgrounds, s.background) ? s.background : 'ground',
        costume: Object.hasOwn(costumes, s.costume) ? s.costume : 'classic',
        special: Object.hasOwn(specials, s.special) ? s.special : 'gold',
        muted: s.muted === true,
      },
    };
  }

  const data = load();
  function save() {
    try {
      backend.setItem(KEY, JSON.stringify(data));
    } catch {
      // プライベートブラウズ等。遊ぶこと自体は続けられる
    }
  }

  return {
    data,
    recordScore(difficulty, score) {
      if (score <= data.best[difficulty]) return false;
      data.best[difficulty] = score;
      save();
      return true;
    },
    setSetting(key, value) {
      data.settings[key] = value;
      save();
    },
  };
};
